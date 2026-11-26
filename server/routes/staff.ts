import { Router } from 'express';
import { db, runInTransaction } from '../db';
import { requireRole } from '../auth';
import { WeChatAdapter, writeAuditLog } from '../wechat-adapter';
import { applyNoShowStrike } from '../../shared/domain/rules';
import { finalizeOrderRewardsAndCommissions } from '../services/order-lifecycle';
import type { StoreId } from '../../shared/domain/types';

export const staffRouter = Router();

staffRouter.use(requireRole('staff', 'admin'));

function resolveStaffStoreId(req: { auth?: { role: string; storeId: StoreId | null }; query?: { storeId?: unknown } }): StoreId {
  // Staff are strictly locked to their assigned store; admin can inspect either store
  if (req.auth?.role === 'staff' && req.auth.storeId) {
    return req.auth.storeId;
  }
  return req.query?.storeId === 'yupinxuan' ? 'yupinxuan' : 'wudadao';
}

// Get 3 pending verification queues + today's verified history for the bound store
staffRouter.get('/queues', (req, res) => {
  const storeId = resolveStaffStoreId(req);
  const store = db.prepare('SELECT * FROM stores WHERE id = ?').get(storeId) as Record<string, unknown>;

  const pickupRows = db
    .prepare(
      `SELECT o.*, u.name as user_name, u.phone as user_phone
       FROM orders o JOIN users u ON o.user_id = u.id
       WHERE o.store_id = ? AND o.order_type IN ('mall_pickup', 'points_redeem') AND o.status IN ('pending_prep', 'ready_pickup')
       ORDER BY o.created_at DESC`,
    )
    .all(storeId) as Array<Record<string, unknown>>;

  const bookingRows = db
    .prepare(
      `SELECT sb.*, u.name as user_name, u.phone as user_phone, u.growth_value
       FROM space_bookings sb JOIN users u ON sb.user_id = u.id
       WHERE sb.store_id = ? AND sb.status = 'booked'
       ORDER BY sb.book_date ASC, sb.slot_time ASC`,
    )
    .all(storeId) as Array<Record<string, unknown>>;

  const activityRows = db
    .prepare(
      `SELECT ar.*, a.title as activity_title, a.start_time, o.payable_cents
       FROM activity_registrations ar
       JOIN activities a ON ar.activity_id = a.id
       JOIN orders o ON ar.order_id = o.id
       WHERE a.store_id = ? AND ar.status = 'registered'
       ORDER BY a.start_time ASC`,
    )
    .all(storeId) as Array<Record<string, unknown>>;

  const verifiedRows = db
    .prepare(
      `SELECT o.*, u.name as user_name
       FROM orders o JOIN users u ON o.user_id = u.id
       WHERE o.store_id = ? AND o.status = 'verified'
       ORDER BY o.verified_at DESC LIMIT 30`,
    )
    .all(storeId) as Array<Record<string, unknown>>;

  res.json({
    store: {
      id: store.id,
      name: store.name,
      shortName: store.short_name,
      address: store.address,
    },
    queues: {
      pickup: pickupRows.map((r) => ({
        id: r.id,
        orderNo: r.order_no,
        verifyCode: r.verify_code,
        status: r.status,
        userName: r.user_name,
        userPhone: r.user_phone,
        itemsSummary: r.items_summary,
        payableCents: Number(r.payable_cents),
        createdAt: r.created_at,
      })),
      booking: bookingRows.map((r) => ({
        id: r.id,
        orderId: r.order_id,
        verifyCode: r.verify_code,
        spaceName: r.space_name,
        bookDate: r.book_date,
        slotTime: r.slot_time,
        addons: JSON.parse(String(r.addons_json || '[]')),
        userName: r.user_name,
        userPhone: r.user_phone,
        totalCents: Number(r.total_cents),
        createdAt: r.created_at,
      })),
      activity: activityRows.map((r) => ({
        id: r.id,
        orderId: r.order_id,
        verifyCode: r.verify_code,
        activityTitle: r.activity_title,
        startTime: r.start_time,
        attendeeName: r.attendee_name,
        attendeePhone: r.attendee_phone,
        companions: Number(r.companions),
        payableCents: Number(r.payable_cents),
      })),
    },
    verifiedToday: verifiedRows.map((r) => ({
      id: r.id,
      orderNo: r.order_no,
      orderType: r.order_type,
      verifyCode: r.verify_code,
      userName: r.user_name,
      itemsSummary: r.items_summary,
      payableCents: Number(r.payable_cents),
      verifiedAt: r.verified_at,
      verifiedBy: r.verified_by,
    })),
  });
});

// Mark a store pickup order as "Prepared / Ready for Pickup" and notify customer via WeChat subscription message
staffRouter.post('/pickup/:orderId/ready', (req, res) => {
  try {
    const storeId = resolveStaffStoreId(req);
    const orderId = String(req.params.orderId);

    const order = db.prepare('SELECT * FROM orders WHERE id = ?').get(orderId) as Record<string, unknown> | undefined;
    if (!order) {
      res.status(404).json({ error: '自提订单不存在' });
      return;
    }
    if (order.store_id !== storeId) {
      res.status(403).json({ error: '禁止跨门店操作其他门店的自提订单' });
      return;
    }
    if (order.status !== 'pending_prep') {
      res.status(400).json({ error: '订单已处于备货完成或已核销状态' });
      return;
    }

    db.prepare(`UPDATE orders SET status = 'ready_pickup' WHERE id = ?`).run(orderId);
    WeChatAdapter.sendSubscriptionMessage({
      userId: String(order.user_id),
      templateType: 'pickup_ready',
      title: '茶品已备妥 · 请凭取茶码到店自提',
      content: `订单 ${String(order.order_no)}（${String(order.items_summary)}）已备货完毕，请凭 6 位取茶码 ${String(order.verify_code)} 到门店吧台核销领取。`,
      targetPath: '/wechat?tab=orders',
    });

    writeAuditLog({
      actorId: req.auth!.userId,
      actorName: req.auth!.name,
      actorRole: req.auth!.role,
      action: 'STAFF_PREP_READY',
      targetType: 'order',
      targetId: orderId,
      detail: `门店(${storeId})确认自提单 ${String(order.order_no)} 备货完成`,
    });

    res.json({ ok: true, status: 'ready_pickup' });
  } catch (err) {
    res.status(400).json({ error: (err as Error).message });
  }
});

// Universal 6-digit code / QR verification across Pickup, Teahouse Booking, and Activity Check-in
staffRouter.post('/verify', (req, res) => {
  try {
    const storeId = resolveStaffStoreId(req);
    const code = String(req.body?.code || '').trim();
    if (!/^\d{6}$/.test(code)) {
      res.status(400).json({ error: '请输入有效的 6 位数字核销码' });
      return;
    }

    const result = runInTransaction(() => {
      const order = db.prepare('SELECT * FROM orders WHERE verify_code = ?').get(code) as
        | Record<string, unknown>
        | undefined;
      if (!order) throw new Error(`未找到核销码 ${code} 对应的有效单据`);
      if (order.store_id !== storeId) {
        throw new Error(`严禁跨门店核销：该单据归属「${order.store_id === 'wudadao' ? '五大道茶社' : '御品轩旗舰馆'}」，请引导至对应门店核销`);
      }
      if (order.status === 'verified' || order.status === 'completed') {
        throw new Error('该核销码已完成核销，请勿重复核销');
      }
      if (order.status === 'refunded' || order.status === 'cancelled') {
        throw new Error('该订单已退款或取消，无法核销');
      }

      const nowIso = new Date().toISOString();
      const orderId = String(order.id);

      db.prepare(`UPDATE orders SET status = 'verified', verified_at = ?, verified_by = ? WHERE id = ?`).run(
        nowIso,
        req.auth!.name,
        orderId,
      );

      if (order.order_type === 'space_booking') {
        db.prepare(`UPDATE space_bookings SET status = 'verified' WHERE order_id = ?`).run(orderId);
      } else if (order.order_type === 'activity') {
        db.prepare(`UPDATE activity_registrations SET status = 'checked_in' WHERE order_id = ?`).run(orderId);
      }

      // Trigger atomic O2O闭环: credit growth value/points, create T+7 frozen commissions, grant care coupon!
      const hook = finalizeOrderRewardsAndCommissions(orderId, true);

      WeChatAdapter.sendSubscriptionMessage({
        userId: String(order.user_id),
        templateType: 'order_verified',
        title: '核销成功 · 会员成长值与关怀券已到账',
        content: `单据 ${String(order.order_no)}（${String(order.items_summary)}）已在门店完成核销。成长值 +${hook.growthDelta}，积分 +${hook.pointsDelta}${hook.careCouponGranted ? '，并获赠复购关怀券 1 张' : ''}。`,
        targetPath: '/wechat?tab=member',
      });

      writeAuditLog({
        actorId: req.auth!.userId,
        actorName: req.auth!.name,
        actorRole: req.auth!.role,
        action: 'STAFF_VERIFY',
        targetType: 'order',
        targetId: orderId,
        detail: `门店(${storeId})扫码核销 ${code}（${String(order.items_summary)}），成长值+${hook.growthDelta}`,
      });

      return {
        orderId,
        orderNo: String(order.order_no),
        orderType: String(order.order_type),
        itemsSummary: String(order.items_summary),
        ...hook,
      };
    });

    res.json({ ok: true, ...result });
  } catch (err) {
    res.status(400).json({ error: (err as Error).message });
  }
});

// Mark a teahouse booking as >30min No-Show: releases slot, retains deposit, records strike (3 strikes = 7d freeze)
staffRouter.post('/bookings/:bookingId/no-show', (req, res) => {
  try {
    const storeId = resolveStaffStoreId(req);
    const bookingId = String(req.params.bookingId);

    const out = runInTransaction(() => {
      const booking = db.prepare('SELECT * FROM space_bookings WHERE id = ?').get(bookingId) as
        | Record<string, unknown>
        | undefined;
      if (!booking) throw new Error('预约单不存在');
      if (booking.store_id !== storeId) throw new Error('禁止跨门店操作其他门店的雅间预约');
      if (booking.status !== 'booked') throw new Error('当前状态不可标记爽约');

      const userId = String(booking.user_id);
      const user = db.prepare('SELECT no_show_count FROM users WHERE id = ?').get(userId) as { no_show_count: number };
      const strike = applyNoShowStrike(user.no_show_count, Date.now());

      db.prepare(`UPDATE space_bookings SET status = 'no_show' WHERE id = ?`).run(bookingId);
      db.prepare(`UPDATE orders SET status = 'completed', completed_at = ? WHERE id = ?`).run(
        new Date().toISOString(),
        String(booking.order_id),
      );
      db.prepare('UPDATE users SET no_show_count = ?, booking_frozen_until = COALESCE(?, booking_frozen_until) WHERE id = ?').run(
        strike.nextNoShows,
        strike.frozenUntilIso,
        userId,
      );

      WeChatAdapter.sendSubscriptionMessage({
        userId,
        templateType: 'teahouse_noshow',
        title: '茶社预约超时释放与爽约提醒',
        content: strike.triggeredFreeze
          ? `您预约的「${String(booking.space_name)}」超时 30 分钟未核销已自动释位，累计爽约达 3 次，线上约座资格已冻结 7 天。`
          : `您预约的「${String(booking.space_name)}」超时 30 分钟未核销已自动释位，当前爽约记录 ${strike.nextNoShows}/3 次。`,
        targetPath: '/wechat?tab=teahouse',
      });

      writeAuditLog({
        actorId: req.auth!.userId,
        actorName: req.auth!.name,
        actorRole: req.auth!.role,
        action: 'STAFF_NOSHOW_RELEASE',
        targetType: 'space_booking',
        targetId: bookingId,
        detail: `门店(${storeId})超时释位「${String(booking.space_name)}」，用户爽约计数 ${strike.nextNoShows}`,
      });

      return strike;
    });

    res.json({ ok: true, ...out });
  } catch (err) {
    res.status(400).json({ error: (err as Error).message });
  }
});
