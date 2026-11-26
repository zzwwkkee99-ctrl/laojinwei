import crypto from 'node:crypto';
import { Router } from 'express';
import { db, getTodayDateStr, runInTransaction } from '../db';
import { requireRole } from '../auth';
import { WeChatAdapter, writeAuditLog } from '../wechat-adapter';
import { checkComplianceCopy, MEMBER_TIERS, resolveMemberTier } from '../../shared/domain/rules';
import { mapProductRow, mapUserRow, processOrderRefund, releaseExpiredUnpaidOrders } from '../services/order-lifecycle';
import type { StoreId } from '../../shared/domain/types';

export const adminRouter = Router();

adminRouter.use(requireRole('admin'));

// ============================================================================
// 1. HQ Operations Cockpit Dashboard (GMV, Pickup Ratio, Occupancy, Subsidy Rate)
// ============================================================================
adminRouter.get('/dashboard', (_req, res) => {
  releaseExpiredUnpaidOrders(false);

  const orders = db.prepare('SELECT * FROM orders').all() as Array<Record<string, unknown>>;
  const validOrders = orders.filter((o) => !['cancelled', 'refunded', 'pending_pay'].includes(String(o.status)));

  const totalGmvCents = validOrders.reduce((s, o) => s + Number(o.payable_cents), 0);
  const totalDiscountCents = validOrders.reduce((s, o) => s + Number(o.discount_cents), 0);
  const totalPointsCents = validOrders.reduce((s, o) => s + Number(o.points_used), 0);
  const totalBonusUsedCents = validOrders.reduce((s, o) => s + Number(o.paid_bonus_cents), 0);

  const mallOrders = validOrders.filter((o) => o.order_type === 'mall_express' || o.order_type === 'mall_pickup');
  const pickupOrders = mallOrders.filter((o) => o.order_type === 'mall_pickup');
  const pickupRatio = mallOrders.length > 0 ? Math.round((pickupOrders.length / mallOrders.length) * 100) : 0;

  const subsidyRate =
    totalGmvCents > 0
      ? Number((((totalDiscountCents + totalPointsCents + totalBonusUsedCents) / totalGmvCents) * 100).toFixed(1))
      : 0;

  const today = getTodayDateStr(0);
  const totalSpaces = (db.prepare('SELECT COUNT(*) as c FROM teahouse_spaces WHERE is_room = 1').get() as { c: number }).c;
  const bookedToday = (
    db
      .prepare(`SELECT COUNT(*) as c FROM space_bookings WHERE book_date = ? AND status IN ('booked', 'verified')`)
      .get(today) as { c: number }
  ).c;
  const occupancyRate = totalSpaces > 0 ? Math.min(100, Math.round((bookedToday / (totalSpaces * 4)) * 100)) : 0;

  // 4-tier member distribution
  const customers = db.prepare(`SELECT growth_value, principal_cents FROM users WHERE role = 'customer'`).all() as Array<{
    growth_value: number;
    principal_cents: number;
  }>;
  const tierDist = MEMBER_TIERS.map((t) => ({
    level: `Lv.${t.level} ${t.name}`,
    count: customers.filter((c) => resolveMemberTier(c.growth_value).level === t.level).length,
  }));

  const storedValueCount = customers.filter((c) => c.principal_cents > 0).length;
  const storedValuePenetration = customers.length > 0 ? Math.round((storedValueCount / customers.length) * 100) : 0;

  // Channel breakdown for Recharts
  const channelMix = [
    {
      name: '总仓快递',
      amountYuan: Number(
        (
          validOrders
            .filter((o) => o.order_type === 'mall_express')
            .reduce((s, o) => s + Number(o.payable_cents), 0) / 100
        ).toFixed(2),
      ),
    },
    {
      name: '五大道自提/雅间',
      amountYuan: Number(
        (
          validOrders
            .filter((o) => o.store_id === 'wudadao')
            .reduce((s, o) => s + Number(o.payable_cents), 0) / 100
        ).toFixed(2),
      ),
    },
    {
      name: '御品轩自提/雅间',
      amountYuan: Number(
        (
          validOrders
            .filter((o) => o.store_id === 'yupinxuan')
            .reduce((s, o) => s + Number(o.payable_cents), 0) / 100
        ).toFixed(2),
      ),
    },
  ];

  // Top selling products
  const topProducts = db
    .prepare('SELECT id, name, category_label, sales_count, stock_warehouse, stock_wudadao, stock_yupinxuan FROM products ORDER BY sales_count DESC LIMIT 6')
    .all() as Array<Record<string, unknown>>;

  const pendingPayCount = orders.filter((o) => o.status === 'pending_pay').length;
  const pendingShipCount = orders.filter((o) => o.status === 'pending_ship').length;
  const pendingWithdrawCount = (
    db.prepare(`SELECT COUNT(*) as c FROM withdrawals WHERE status = 'pending'`).get() as { c: number }
  ).c;

  res.json({
    kpis: {
      totalGmvCents,
      validOrderCount: validOrders.length,
      pickupRatio,
      occupancyRate,
      subsidyRate,
      subsidyAlert: subsidyRate > 16,
      storedValuePenetration,
      pendingPayCount,
      pendingShipCount,
      pendingWithdrawCount,
    },
    tierDist,
    channelMix,
    topProducts: topProducts.map((p) => ({
      id: p.id,
      name: p.name,
      categoryLabel: p.category_label,
      salesCount: Number(p.sales_count),
      stockWarehouse: Number(p.stock_warehouse),
      stockWudadao: Number(p.stock_wudadao),
      stockYupinxuan: Number(p.stock_yupinxuan),
    })),
  });
});

// ============================================================================
// 2. Products & Physically Isolated 3-Warehouse Inventory Management
// ============================================================================
adminRouter.get('/products', (_req, res) => {
  const rows = db.prepare('SELECT * FROM products ORDER BY sales_count DESC').all() as Array<Record<string, unknown>>;
  res.json({ products: rows.map(mapProductRow) });
});

adminRouter.patch('/products/:id', (req, res) => {
  try {
    const id = String(req.params.id);
    const existing = db.prepare('SELECT * FROM products WHERE id = ?').get(id) as Record<string, unknown> | undefined;
    if (!existing) {
      res.status(404).json({ error: '商品不存在' });
      return;
    }

    const {
      priceCents,
      flashPriceCents,
      isFlashSale,
      commissionRate,
      presaleShipDate,
      stockWarehouse,
      stockWudadao,
      stockYupinxuan,
      isActive,
    } = req.body as Partial<{
      priceCents: number;
      flashPriceCents: number | null;
      isFlashSale: boolean;
      commissionRate: number;
      presaleShipDate: string | null;
      stockWarehouse: number;
      stockWudadao: number;
      stockYupinxuan: number;
      isActive: boolean;
    }>;

    const nextPrice = priceCents !== undefined ? Math.max(100, Math.round(Number(priceCents))) : Number(existing.price_cents);
    const nextFlash = flashPriceCents !== undefined ? (flashPriceCents === null ? null : Math.max(100, Math.round(Number(flashPriceCents)))) : (existing.flash_price_cents as number | null);
    const nextIsFlash = isFlashSale !== undefined ? (isFlashSale ? 1 : 0) : Number(existing.is_flash_sale);
    const nextComm = commissionRate !== undefined ? Math.min(0.25, Math.max(0, Number(commissionRate))) : Number(existing.commission_rate);
    const nextPresale = presaleShipDate !== undefined ? (presaleShipDate?.trim() || null) : (existing.presale_ship_date as string | null);
    const nextWh = stockWarehouse !== undefined ? Math.max(0, Math.floor(Number(stockWarehouse))) : Number(existing.stock_warehouse);
    const nextWdd = stockWudadao !== undefined ? Math.max(0, Math.floor(Number(stockWudadao))) : Number(existing.stock_wudadao);
    const nextYpx = stockYupinxuan !== undefined ? Math.max(0, Math.floor(Number(stockYupinxuan))) : Number(existing.stock_yupinxuan);
    const nextActive = isActive !== undefined ? (isActive ? 1 : 0) : Number(existing.is_active);

    db.prepare(
      `UPDATE products
       SET price_cents = ?, member_price_cents = ?, flash_price_cents = ?, is_flash_sale = ?,
           commission_rate = ?, presale_ship_date = ?, stock_warehouse = ?, stock_wudadao = ?, stock_yupinxuan = ?, is_active = ?
       WHERE id = ?`,
    ).run(
      nextPrice,
      Math.round(nextPrice * 0.9),
      nextFlash,
      nextIsFlash,
      nextComm,
      nextPresale,
      nextWh,
      nextWdd,
      nextYpx,
      nextActive,
      id,
    );

    writeAuditLog({
      actorId: req.auth!.userId,
      actorName: req.auth!.name,
      actorRole: req.auth!.role,
      action: 'ADMIN_PRODUCT_UPDATE',
      targetType: 'product',
      targetId: id,
      detail: `调整「${String(existing.name)}」零售价 ¥${(nextPrice / 100).toFixed(2)}，三仓库存(总:${nextWh}/五大道:${nextWdd}/御品轩:${nextYpx})，佣金率 ${(nextComm * 100).toFixed(0)}%`,
    });

    const updated = db.prepare('SELECT * FROM products WHERE id = ?').get(id) as Record<string, unknown>;
    res.json({ ok: true, product: mapProductRow(updated) });
  } catch (err) {
    res.status(400).json({ error: (err as Error).message });
  }
});

// ============================================================================
// 3. Unified Orders & Express Dispatch + Maintenance
// ============================================================================
adminRouter.get('/orders', (_req, res) => {
  const rows = db
    .prepare(
      `SELECT o.*, u.name as user_name, u.phone as user_phone
       FROM orders o JOIN users u ON o.user_id = u.id
       ORDER BY o.created_at DESC LIMIT 80`,
    )
    .all() as Array<Record<string, unknown>>;

  res.json({
    orders: rows.map((r) => ({
      id: r.id,
      orderNo: r.order_no,
      userId: r.user_id,
      userName: r.user_name,
      userPhone: r.user_phone,
      orderType: r.order_type,
      storeId: r.store_id,
      status: r.status,
      fulfillment: r.fulfillment,
      itemsSummary: r.items_summary,
      originalCents: Number(r.original_cents),
      discountCents: Number(r.discount_cents),
      pointsUsed: Number(r.points_used),
      shippingCents: Number(r.shipping_cents),
      payableCents: Number(r.payable_cents),
      paymentMethod: r.payment_method,
      verifyCode: r.verify_code,
      trackingNo: r.tracking_no,
      shippingAddress: r.shipping_address,
      verifiedAt: r.verified_at,
      verifiedBy: r.verified_by,
      refundCents: Number(r.refund_cents),
      createdAt: r.created_at,
    })),
  });
});

adminRouter.post('/orders/:id/ship', (req, res) => {
  const id = String(req.params.id);
  const trackingNo = String(req.body?.trackingNo || '').trim();
  if (trackingNo.length < 6) {
    res.status(400).json({ error: '请输入有效的快递运单号（至少 6 位）' });
    return;
  }
  const order = db.prepare('SELECT * FROM orders WHERE id = ?').get(id) as Record<string, unknown> | undefined;
  if (!order || order.status !== 'pending_ship') {
    res.status(400).json({ error: '该订单不处于待发货状态' });
    return;
  }

  db.prepare(`UPDATE orders SET status = 'shipped', tracking_no = ? WHERE id = ?`).run(trackingNo, id);
  WeChatAdapter.sendSubscriptionMessage({
    userId: String(order.user_id),
    templateType: 'express_shipped',
    title: '您的老津衛茶品已从天津总仓发出',
    content: `订单 ${String(order.order_no)}（${String(order.items_summary)}）已发货，运单号：${trackingNo}。`,
    targetPath: '/wechat?tab=orders',
  });

  writeAuditLog({
    actorId: req.auth!.userId,
    actorName: req.auth!.name,
    actorRole: req.auth!.role,
    action: 'ADMIN_EXPRESS_SHIP',
    targetType: 'order',
    targetId: id,
    detail: `总仓发货 ${String(order.order_no)}，运单号 ${trackingNo}`,
  });

  res.json({ ok: true, trackingNo });
});

adminRouter.post('/maintenance/release-expired', (req, res) => {
  const forceAll = Boolean(req.body?.forceAll);
  const releasedCount = releaseExpiredUnpaidOrders(forceAll);
  writeAuditLog({
    actorId: req.auth!.userId,
    actorName: req.auth!.name,
    actorRole: req.auth!.role,
    action: 'MAINTENANCE_RELEASE_LOCKS',
    targetType: 'order',
    targetId: 'batch',
    detail: `执行 15 分钟未支付订单库存释放任务，共释放 ${releasedCount} 笔订单`,
  });
  res.json({ ok: true, releasedCount });
});

// ============================================================================
// 4. Teahouse Spaces Schedule, Lock Room, and Manager Special Override
// ============================================================================
adminRouter.get('/spaces/overview', (_req, res) => {
  const spaces = db.prepare('SELECT * FROM teahouse_spaces ORDER BY store_id, is_room DESC').all();
  const bookings = db
    .prepare(
      `SELECT sb.*, u.name as user_name, u.phone as user_phone
       FROM space_bookings sb JOIN users u ON sb.user_id = u.id
       ORDER BY sb.created_at DESC LIMIT 50`,
    )
    .all() as Array<Record<string, unknown>>;
  const locks = db.prepare('SELECT * FROM space_locks ORDER BY book_date ASC').all();

  res.json({
    spaces,
    locks,
    bookings: bookings.map((b) => ({
      id: b.id,
      orderId: b.order_id,
      storeId: b.store_id,
      spaceId: b.space_id,
      spaceName: b.space_name,
      userName: b.user_name,
      userPhone: b.user_phone,
      bookDate: b.book_date,
      slotTime: b.slot_time,
      addons: JSON.parse(String(b.addons_json || '[]')),
      totalCents: Number(b.total_cents),
      verifyCode: b.verify_code,
      status: b.status,
      createdAt: b.created_at,
    })),
  });
});

adminRouter.post('/spaces/lock', (req, res) => {
  try {
    const { storeId, spaceId, bookDate, slotTime, reason, unlock } = req.body as {
      storeId: StoreId;
      spaceId: string;
      bookDate: string;
      slotTime: string;
      reason?: string;
      unlock?: boolean;
    };

    if (unlock) {
      db.prepare('DELETE FROM space_locks WHERE store_id = ? AND space_id = ? AND book_date = ? AND slot_time = ?').run(
        storeId,
        spaceId,
        bookDate,
        slotTime,
      );
      writeAuditLog({
        actorId: req.auth!.userId,
        actorName: req.auth!.name,
        actorRole: req.auth!.role,
        action: 'ADMIN_SPACE_UNLOCK',
        targetType: 'space',
        targetId: `${spaceId}|${bookDate}|${slotTime}`,
        detail: `解除门店(${storeId})雅间锁房 ${bookDate} ${slotTime}`,
      });
      res.json({ ok: true, unlocked: true });
      return;
    }

    const booked = db
      .prepare(`SELECT id FROM space_bookings WHERE store_id = ? AND space_id = ? AND book_date = ? AND slot_time = ? AND status IN ('booked', 'verified')`)
      .get(storeId, spaceId, bookDate, slotTime);
    if (booked) {
      res.status(409).json({ error: '该时段已有客人预订，不可直接锁房，请先走门店特批退改流程' });
      return;
    }

    const id = `lk-${crypto.randomBytes(4).toString('hex')}`;
    db.prepare(
      `INSERT OR REPLACE INTO space_locks (id, store_id, space_id, book_date, slot_time, reason, created_at)
       VALUES (?, ?, ?, ?, ?, ?, ?)`,
    ).run(id, storeId, spaceId, bookDate, slotTime, (reason || '临时包场/维护锁房').trim(), new Date().toISOString());

    writeAuditLog({
      actorId: req.auth!.userId,
      actorName: req.auth!.name,
      actorRole: req.auth!.role,
      action: 'ADMIN_SPACE_LOCK',
      targetType: 'space',
      targetId: `${spaceId}|${bookDate}|${slotTime}`,
      detail: `门店(${storeId})锁房 ${bookDate} ${slotTime}（原因：${(reason || '临时包场').trim()}）`,
    });

    res.status(201).json({ ok: true, id });
  } catch (err) {
    res.status(400).json({ error: (err as Error).message });
  }
});

// Manager special full-refund override (exempts 50% penalty, logs audit)
adminRouter.post('/spaces/bookings/:id/override-refund', (req, res) => {
  try {
    const id = String(req.params.id);
    const reason = String(req.body?.reason || '门店特批全额免责退改').trim();
    const booking = db.prepare('SELECT * FROM space_bookings WHERE id = ?').get(id) as Record<string, unknown> | undefined;
    if (!booking || booking.status !== 'booked') {
      res.status(400).json({ error: '仅待核销的预约单支持特批免责退改' });
      return;
    }
    processOrderRefund(String(booking.order_id), Number(booking.total_cents), `店长特批：${reason}`);
    db.prepare(`UPDATE space_bookings SET status = 'cancelled' WHERE id = ?`).run(id);

    writeAuditLog({
      actorId: req.auth!.userId,
      actorName: req.auth!.name,
      actorRole: req.auth!.role,
      action: 'ADMIN_BOOKING_OVERRIDE_REFUND',
      targetType: 'space_booking',
      targetId: id,
      detail: `特批全额免责退款「${String(booking.space_name)}」¥${(Number(booking.total_cents) / 100).toFixed(2)}（原因：${reason}）`,
    });

    res.json({ ok: true });
  } catch (err) {
    res.status(400).json({ error: (err as Error).message });
  }
});

// ============================================================================
// 5. Activities: 24h Auto-Refund Group Check OR Manual Confirm Group
// ============================================================================
adminRouter.get('/activities', (_req, res) => {
  const rows = db.prepare('SELECT * FROM activities ORDER BY start_time ASC').all() as Array<Record<string, unknown>>;
  res.json({
    activities: rows.map((a) => ({
      id: a.id,
      categoryLabel: a.category_label,
      title: a.title,
      storeId: a.store_id,
      placeLabel: a.place_label,
      startTime: a.start_time,
      seatsTotal: Number(a.seats_total),
      seatsBooked: Number(a.seats_booked),
      minGroup: Number(a.min_group),
      tierLabel: a.tier_label,
      feeText: a.fee_text,
      status: a.status,
    })),
  });
});

adminRouter.post('/activities/:id/confirm-group', (req, res) => {
  const id = String(req.params.id);
  const act = db.prepare('SELECT * FROM activities WHERE id = ?').get(id) as Record<string, unknown> | undefined;
  if (!act || act.status === 'cancelled_auto') {
    res.status(400).json({ error: '该场活动不存在或已流团' });
    return;
  }
  db.prepare(`UPDATE activities SET status = 'confirmed', min_group = MIN(min_group, seats_booked) WHERE id = ?`).run(id);

  const regs = db
    .prepare(`SELECT user_id FROM activity_registrations WHERE activity_id = ? AND status = 'registered'`)
    .all(id) as Array<{ user_id: string }>;
  for (const r of regs) {
    WeChatAdapter.sendSubscriptionMessage({
      userId: r.user_id,
      templateType: 'activity_confirmed',
      title: `已成团开班 · ${String(act.title)}`,
      content: `您报名的场次已确认如期开班，请于 ${String(act.start_time)} 前往 ${String(act.place_label)} 亮码签到。`,
      targetPath: '/wechat?tab=activities',
    });
  }

  writeAuditLog({
    actorId: req.auth!.userId,
    actorName: req.auth!.name,
    actorRole: req.auth!.role,
    action: 'ADMIN_ACTIVITY_CONFIRM',
    targetType: 'activity',
    targetId: id,
    detail: `人工确认成团「${String(act.title)}」（已报 ${String(act.seats_booked)} 人），拦截自动流团任务`,
  });

  res.json({ ok: true, notified: regs.length });
});

adminRouter.post('/activities/:id/check-group', (req, res) => {
  try {
    const id = String(req.params.id);
    const act = db.prepare('SELECT * FROM activities WHERE id = ?').get(id) as Record<string, unknown> | undefined;
    if (!act) {
      res.status(404).json({ error: '活动不存在' });
      return;
    }
    if (act.status !== 'open') {
      res.status(400).json({ error: '该活动已成团或已流团，无需重复巡检' });
      return;
    }

    if (Number(act.seats_booked) >= Number(act.min_group)) {
      db.prepare(`UPDATE activities SET status = 'confirmed' WHERE id = ?`).run(id);
      res.json({ ok: true, outcome: 'confirmed', message: `已达标（${String(act.seats_booked)}/${String(act.min_group)} 人），已自动确认成团` });
      return;
    }

    // Trigger automatic group-fail cancellation & batch full refund + apology coupon
    const regs = db
      .prepare(`SELECT id, order_id, user_id FROM activity_registrations WHERE activity_id = ? AND status = 'registered'`)
      .all(id) as Array<{ id: string; order_id: string; user_id: string }>;

    for (const r of regs) {
      processOrderRefund(r.order_id, undefined, '开场前24h未达最低成团人数 · 自动流团全额退款');
      db.prepare(`UPDATE activity_registrations SET status = 'cancelled' WHERE id = ?`).run(r.id);
      // Apology coupon
      const exp = new Date(Date.now() + 30 * 86400_000).toISOString();
      db.prepare(
        `INSERT INTO user_coupons (id, template_id, user_id, status, order_id, expires_at, created_at)
         VALUES (?, 'new99', ?, 'unused', NULL, ?, ?)`,
      ).run(`uc-ap-${crypto.randomBytes(4).toString('hex')}`, r.user_id, exp, new Date().toISOString());
    }
    db.prepare(`UPDATE activities SET status = 'cancelled_auto' WHERE id = ?`).run(id);

    writeAuditLog({
      actorId: req.auth!.userId,
      actorName: req.auth!.name,
      actorRole: req.auth!.role,
      action: 'ADMIN_ACTIVITY_AUTO_CANCEL',
      targetType: 'activity',
      targetId: id,
      detail: `巡检未达最低成团数(${String(act.seats_booked)}/${String(act.min_group)})，自动流团并向 ${regs.length} 位用户原路退费及补发致歉券`,
    });

    res.json({
      ok: true,
      outcome: 'cancelled_auto',
      refundedUsers: regs.length,
      message: `未达最低成团人数（${String(act.seats_booked)}/${String(act.min_group)}），已自动流团并全额退款补券`,
    });
  } catch (err) {
    res.status(400).json({ error: (err as Error).message });
  }
});

// ============================================================================
// 6. Members, Double-Entry Ledger & Coupons Emergency Circuit-Breaker
// ============================================================================
adminRouter.get('/members', (_req, res) => {
  const users = (
    db.prepare(`SELECT * FROM users WHERE role = 'customer' ORDER BY growth_value DESC`).all() as Array<Record<string, unknown>>
  ).map(mapUserRow);
  const ledger = db
    .prepare(
      `SELECT ml.*, u.name as user_name
       FROM member_ledger ml JOIN users u ON ml.user_id = u.id
       ORDER BY ml.created_at DESC LIMIT 40`,
    )
    .all() as Array<Record<string, unknown>>;

  res.json({
    members: users,
    ledger: ledger.map((l) => ({
      id: l.id,
      userName: l.user_name,
      entryType: l.entry_type,
      growthDelta: Number(l.growth_delta),
      pointsDelta: Number(l.points_delta),
      principalDeltaCents: Number(l.principal_delta_cents),
      bonusDeltaCents: Number(l.bonus_delta_cents),
      note: l.note,
      createdAt: l.created_at,
    })),
  });
});

adminRouter.post('/members/:id/waive-noshow', (req, res) => {
  const id = String(req.params.id);
  db.prepare('UPDATE users SET no_show_count = 0, booking_frozen_until = NULL WHERE id = ?').run(id);
  writeAuditLog({
    actorId: req.auth!.userId,
    actorName: req.auth!.name,
    actorRole: req.auth!.role,
    action: 'ADMIN_WAIVE_NOSHOW',
    targetType: 'user',
    targetId: id,
    detail: `人工豁免用户 ${id} 爽约计数并解除茶社约座冻结`,
  });
  res.json({ ok: true });
});

adminRouter.get('/coupons', (_req, res) => {
  const templates = db.prepare('SELECT * FROM coupon_templates ORDER BY id ASC').all() as Array<Record<string, unknown>>;
  const unusedStats = db
    .prepare(`SELECT template_id, COUNT(*) as cnt FROM user_coupons WHERE status = 'unused' GROUP BY template_id`)
    .all() as Array<{ template_id: string; cnt: number }>;
  const unusedMap = new Map(unusedStats.map((s) => [s.template_id, s.cnt]));

  res.json({
    coupons: templates.map((t) => ({
      id: t.id,
      name: t.name,
      type: t.type,
      valueCents: Number(t.value_cents),
      discountRate: t.discount_rate !== null ? Number(t.discount_rate) : null,
      minSpendCents: Number(t.min_spend_cents),
      targetProductId: t.target_product_id,
      scopeLabel: t.scope_label,
      condText: t.cond_text,
      totalStock: Number(t.total_stock),
      claimedCount: Number(t.claimed_count),
      unusedHolders: unusedMap.get(String(t.id)) ?? 0,
      validDays: Number(t.valid_days),
      status: t.status,
    })),
  });
});

adminRouter.post('/coupons', (req, res) => {
  try {
    const { name, type, valueCents, discountRate, minSpendCents, scopeLabel, condText, totalStock } = req.body as {
      name: string;
      type: string;
      valueCents?: number;
      discountRate?: number | null;
      minSpendCents?: number;
      scopeLabel?: string;
      condText?: string;
      totalStock?: number;
    };
    if (!name || name.trim().length < 2) {
      res.status(400).json({ error: '请输入卡券名称' });
      return;
    }
    const id = `cp-${crypto.randomBytes(3).toString('hex')}`;
    db.prepare(
      `INSERT INTO coupon_templates (id, name, type, value_cents, discount_rate, min_spend_cents, target_product_id, scope_label, cond_text, total_stock, claimed_count, valid_days, status)
       VALUES (?, ?, ?, ?, ?, ?, NULL, ?, ?, ?, 0, 30, 'active')`,
    ).run(
      id,
      name.trim(),
      type || 'fullcut',
      Math.max(0, Math.round(Number(valueCents || 0))),
      discountRate ? Number(discountRate) : null,
      Math.max(0, Math.round(Number(minSpendCents || 0))),
      (scopeLabel || '茶坊全场正价可用').trim(),
      (condText || '运营定向发放').trim(),
      Math.max(1, Math.floor(Number(totalStock || 200))),
    );

    writeAuditLog({
      actorId: req.auth!.userId,
      actorName: req.auth!.name,
      actorRole: req.auth!.role,
      action: 'ADMIN_COUPON_CREATE',
      targetType: 'coupon',
      targetId: id,
      detail: `新建优惠券「${name.trim()}」`,
    });

    res.status(201).json({ ok: true, id });
  } catch (err) {
    res.status(400).json({ error: (err as Error).message });
  }
});

// 1-Click Emergency Stop & Batch Void Unused Coupons (Anti-Loss Circuit Breaker!)
adminRouter.post('/coupons/:id/circuit-break', (req, res) => {
  const id = String(req.params.id);
  const { voidUnused, resume } = req.body as { voidUnused?: boolean; resume?: boolean };

  const tpl = db.prepare('SELECT * FROM coupon_templates WHERE id = ?').get(id) as Record<string, unknown> | undefined;
  if (!tpl) {
    res.status(404).json({ error: '优惠券模板不存在' });
    return;
  }

  if (resume) {
    db.prepare(`UPDATE coupon_templates SET status = 'active' WHERE id = ?`).run(id);
    writeAuditLog({
      actorId: req.auth!.userId,
      actorName: req.auth!.name,
      actorRole: req.auth!.role,
      action: 'ADMIN_COUPON_RESUME',
      targetType: 'coupon',
      targetId: id,
      detail: `恢复发放优惠券「${String(tpl.name)}」`,
    });
    res.json({ ok: true, status: 'active', voidedCount: 0 });
    return;
  }

  const out = runInTransaction(() => {
    db.prepare(`UPDATE coupon_templates SET status = 'stopped' WHERE id = ?`).run(id);
    let voidedCount = 0;
    if (voidUnused) {
      const holders = db
        .prepare(`SELECT id, user_id FROM user_coupons WHERE template_id = ? AND status = 'unused'`)
        .all(id) as Array<{ id: string; user_id: string }>;
      db.prepare(`UPDATE user_coupons SET status = 'voided' WHERE template_id = ? AND status = 'unused'`).run(id);
      voidedCount = holders.length;
      for (const h of holders) {
        WeChatAdapter.sendSubscriptionMessage({
          userId: h.user_id,
          templateType: 'coupon_voided',
          title: '活动卡券勘误与调整通知',
          content: `非常抱歉，「${String(tpl.name)}」因批次配置调整已停止核销，感谢您的理解与支持。`,
          targetPath: '/wechat?tab=coupons',
        });
      }
    }
    return voidedCount;
  });

  writeAuditLog({
    actorId: req.auth!.userId,
    actorName: req.auth!.name,
    actorRole: req.auth!.role,
    action: 'ADMIN_COUPON_CIRCUIT_BREAK',
    targetType: 'coupon',
    targetId: id,
    detail: `紧急停发「${String(tpl.name)}」${voidUnused ? `并批量作废 ${out} 张未核销券` : ''}`,
  });

  res.json({ ok: true, status: 'stopped', voidedCount: out });
});

// ============================================================================
// 7. Distribution T+7 Settlement & Withdrawal Approval
// ============================================================================
adminRouter.get('/distribution', (_req, res) => {
  const commissions = db
    .prepare(
      `SELECT cr.*, b.name as buyer_name, a.name as ambassador_name
       FROM commission_records cr
       JOIN users b ON cr.buyer_id = b.id
       JOIN users a ON cr.ambassador_id = a.id
       ORDER BY cr.created_at DESC LIMIT 60`,
    )
    .all() as Array<Record<string, unknown>>;

  const withdrawals = db
    .prepare(
      `SELECT w.*, u.name as ambassador_name
       FROM withdrawals w JOIN users u ON w.ambassador_id = u.id
       ORDER BY w.created_at DESC LIMIT 40`,
    )
    .all() as Array<Record<string, unknown>>;

  res.json({
    commissions: commissions.map((c) => ({
      id: c.id,
      orderNo: c.order_no,
      buyerName: c.buyer_name,
      ambassadorName: c.ambassador_name,
      tier: Number(c.tier),
      rate: Number(c.rate),
      baseCents: Number(c.base_cents),
      amountCents: Number(c.amount_cents),
      status: c.status,
      settleAt: c.settle_at,
      createdAt: c.created_at,
    })),
    withdrawals: withdrawals.map((w) => ({
      id: w.id,
      ambassadorName: w.ambassador_name,
      amountCents: Number(w.amount_cents),
      status: w.status,
      createdAt: w.created_at,
      processedAt: w.processed_at,
    })),
  });
});

// Trigger T+7 settlement batch (sandbox option forceAll allows testing full lifecycle immediately)
adminRouter.post('/distribution/settle-due', (req, res) => {
  const forceAll = Boolean(req.body?.forceAll);
  const nowIso = new Date().toISOString();

  const rows = (
    forceAll
      ? db.prepare(`SELECT id, ambassador_id, order_no, amount_cents FROM commission_records WHERE status = 'frozen'`).all()
      : db
          .prepare(`SELECT id, ambassador_id, order_no, amount_cents FROM commission_records WHERE status = 'frozen' AND settle_at <= ?`)
          .all(nowIso)
  ) as Array<{ id: string; ambassador_id: string; order_no: string; amount_cents: number }>;

  runInTransaction(() => {
    for (const r of rows) {
      db.prepare(`UPDATE commission_records SET status = 'settled' WHERE id = ?`).run(r.id);
      WeChatAdapter.sendSubscriptionMessage({
        userId: r.ambassador_id,
        templateType: 'commission_settled',
        title: 'T+7 佣金已解冻 · 可提现至微信零钱',
        content: `订单 ${r.order_no} 已安稳度过 7 天售后期，佣金 ¥${(r.amount_cents / 100).toFixed(2)} 已转入可提现余额。`,
        targetPath: '/wechat?tab=ambassador',
      });
    }
  });

  writeAuditLog({
    actorId: req.auth!.userId,
    actorName: req.auth!.name,
    actorRole: req.auth!.role,
    action: 'ADMIN_DIST_SETTLE_T7',
    targetType: 'commission',
    targetId: 'batch',
    detail: `执行 T+7 佣金解冻批处理，共解冻 ${rows.length} 笔分销佣金`,
  });

  res.json({ ok: true, settledCount: rows.length });
});

adminRouter.post('/distribution/withdrawals/:id/approve', (req, res) => {
  const id = String(req.params.id);
  const wd = db.prepare('SELECT * FROM withdrawals WHERE id = ?').get(id) as Record<string, unknown> | undefined;
  if (!wd || wd.status !== 'pending') {
    res.status(400).json({ error: '提现单不存在或已处理' });
    return;
  }

  db.prepare(`UPDATE withdrawals SET status = 'paid', processed_at = ? WHERE id = ?`).run(new Date().toISOString(), id);
  WeChatAdapter.sendSubscriptionMessage({
    userId: String(wd.ambassador_id),
    templateType: 'withdraw_paid',
    title: '商家转账到零钱 · 佣金提现已到账',
    content: `您申请的津卫茶使佣金 ¥${(Number(wd.amount_cents) / 100).toFixed(2)} 已通过微信商家转账到零钱发放。`,
    targetPath: '/wechat?tab=ambassador',
  });

  writeAuditLog({
    actorId: req.auth!.userId,
    actorName: req.auth!.name,
    actorRole: req.auth!.role,
    action: 'ADMIN_WITHDRAW_PAID',
    targetType: 'withdrawal',
    targetId: id,
    detail: `审核通过并打款提现单 ${id}（¥${(Number(wd.amount_cents) / 100).toFixed(2)} 至微信零钱）`,
  });

  res.json({ ok: true });
});

// ============================================================================
// 8. CMS Home Decoration & Heritage Stories (with Advertising Law Filter!)
// ============================================================================
adminRouter.get('/cms', (_req, res) => {
  const banners = db.prepare('SELECT * FROM cms_banners ORDER BY sort_order ASC').all();
  const stories = db.prepare('SELECT * FROM cms_stories').all();
  res.json({ banners, stories });
});

adminRouter.put('/cms/banners/:id', (req, res) => {
  const id = String(req.params.id);
  const { kicker, title, subtitle, ctaLabel, targetTab, isActive } = req.body as {
    kicker: string;
    title: string;
    subtitle: string;
    ctaLabel: string;
    targetTab: string;
    isActive: boolean;
  };
  const check = checkComplianceCopy(`${kicker} ${title} ${subtitle} ${ctaLabel}`);
  if (!check.ok) {
    res.status(400).json({ error: `文案命中《广告法》或微信合规禁词：${check.matchedTerms.join('、')}，已拦截发布` });
    return;
  }
  db.prepare(
    'UPDATE cms_banners SET kicker = ?, title = ?, subtitle = ?, cta_label = ?, target_tab = ?, is_active = ? WHERE id = ?',
  ).run(kicker.trim(), title.trim(), subtitle.trim(), ctaLabel.trim(), targetTab, isActive ? 1 : 0, id);

  writeAuditLog({
    actorId: req.auth!.userId,
    actorName: req.auth!.name,
    actorRole: req.auth!.role,
    action: 'ADMIN_CMS_BANNER_UPDATE',
    targetType: 'banner',
    targetId: id,
    detail: `更新首页主视觉海报「${title.trim()}」`,
  });
  res.json({ ok: true });
});

adminRouter.post('/cms/stories', (req, res) => {
  const { recipeCode, title, subtitle, summary, scentBadge, linkedProductId } = req.body as {
    recipeCode: string;
    title: string;
    subtitle: string;
    summary: string;
    scentBadge: string;
    linkedProductId: string;
  };
  if (!title || !summary) {
    res.status(400).json({ error: '请填写非遗故事标题与正文摘要' });
    return;
  }
  const check = checkComplianceCopy(`${title} ${subtitle || ''} ${summary} ${scentBadge || ''}`);
  if (!check.ok) {
    res.status(400).json({
      error: `命中《广告法》违禁词（${check.matchedTerms.join('、')}）：茶叶严禁宣称医疗疗效或涉传销文案，已拦截保存`,
    });
    return;
  }

  const id = `st-${crypto.randomBytes(4).toString('hex')}`;
  db.prepare(
    `INSERT INTO cms_stories (id, recipe_code, title, subtitle, summary, scent_badge, linked_product_id, is_active)
     VALUES (?, ?, ?, ?, ?, ?, ?, 1)`,
  ).run(
    id,
    (recipeCode || '第 40 号配方').trim(),
    title.trim(),
    (subtitle || '老津衛非遗拼配手札').trim(),
    summary.trim(),
    (scentBadge || '北方第一香').trim(),
    linkedProductId || 'mantianxing',
  );

  writeAuditLog({
    actorId: req.auth!.userId,
    actorName: req.auth!.name,
    actorRole: req.auth!.role,
    action: 'ADMIN_CMS_STORY_CREATE',
    targetType: 'story',
    targetId: id,
    detail: `发布非遗配方故事「${title.trim()}」并挂载商品 ${linkedProductId || 'mantianxing'}`,
  });

  res.status(201).json({ ok: true, id });
});

// Immutable Audit Logs
adminRouter.get('/audit-logs', (_req, res) => {
  const logs = db.prepare('SELECT * FROM audit_logs ORDER BY created_at DESC LIMIT 80').all() as Array<Record<string, unknown>>;
  res.json({
    logs: logs.map((l) => ({
      id: l.id,
      actorId: l.actor_id,
      actorName: l.actor_name,
      actorRole: l.actor_role,
      action: l.action,
      targetType: l.target_type,
      targetId: l.target_id,
      detail: l.detail,
      createdAt: l.created_at,
    })),
  });
});
