import crypto from 'node:crypto';
import { Router } from 'express';
import { db, getTodayDateStr, runInTransaction } from '../db';
import { requireRole } from '../auth';
import { WeChatAdapter } from '../wechat-adapter';
import { calculateOrderPricing } from '../../shared/domain/pricing';
import {
  calculateTeahouseCancelRefund,
  MIN_WITHDRAW_CENTS,
  splitStoredValueSpend,
  validateStoredValueRecharge,
} from '../../shared/domain/rules';
import {
  finalizeOrderRewardsAndCommissions,
  getStockColumnForFulfillment,
  mapProductRow,
  mapUserRow,
  processOrderRefund,
  releaseExpiredUnpaidOrders,
} from '../services/order-lifecycle';
import type { FulfillmentType, PricingCouponInput, StoreId } from '../../shared/domain/types';

export const wxRouter = Router();

const FIXED_SLOTS = ['10:00-12:00', '14:00-16:00', '16:30-18:30', '19:00-21:00'];

const SPACE_ADDONS: Record<string, { label: string; priceCents: number }> = {
  snack: { label: '津味传统茶点拼盘 (+¥58)', priceCents: 5800 },
  master: { label: '茶艺师非遗拼配讲解 (+¥88)', priceCents: 8800 },
};

const RECHARGE_TIERS = [
  { id: 'r500', label: '充 ¥500 送 ¥60', principalCents: 50000, bonusCents: 6000, giftCouponId: null },
  { id: 'r1000', label: '充 ¥1000 送 ¥150 + 雅间50元券', principalCents: 100000, bonusCents: 15000, giftCouponId: 'room50' },
  { id: 'r2000', label: '充 ¥2000 送 ¥320 + 雅间50元券', principalCents: 200000, bonusCents: 32000, giftCouponId: 'room50' },
];

const POINTS_GIFTS = [
  { id: 'gift-gaosui', name: '传统高碎 50g 尝鲜装', points: 500, desc: '老味道红纸包 · 门店自提或随单寄送' },
  { id: 'gift-bag', name: '棉.tea 联名津味帆布袋', points: 800, desc: '棉3创意街区限量文创周边' },
  { id: 'gift-cup', name: '免费品茗体验券 × 1', points: 300, desc: '五大道/御品轩大堂免费饮传统高碎1壶' },
];

function getUserOrFail(userId: string) {
  const row = db.prepare('SELECT * FROM users WHERE id = ?').get(userId) as Record<string, unknown> | undefined;
  if (!row) throw new Error('用户档案不存在');
  return mapUserRow(row);
}

// Public bootstrap (Privacy Compliance: guest browsing without forced login!)
wxRouter.get('/bootstrap', (req, res) => {
  releaseExpiredUnpaidOrders(false);
  const stores = db.prepare('SELECT * FROM stores').all() as Array<Record<string, unknown>>;
  const today = getTodayDateStr(0);

  const enrichedStores = stores.map((s) => {
    const spaces = db
      .prepare('SELECT id FROM teahouse_spaces WHERE store_id = ? AND is_room = 1')
      .all(String(s.id)) as Array<{ id: string }>;
    const booked = db
      .prepare(`SELECT COUNT(*) as cnt FROM space_bookings WHERE store_id = ? AND book_date = ? AND status IN ('booked', 'verified')`)
      .get(String(s.id), today) as { cnt: number };
    const totalRoomSlots = spaces.length * FIXED_SLOTS.length;
    const roomsLeft = Math.max(0, Math.min(spaces.length, Math.ceil((totalRoomSlots - booked.cnt) / 2)));
    return {
      id: s.id,
      name: s.name,
      shortName: s.short_name,
      distanceKm: Number(s.distance_km),
      address: s.address,
      hours: s.hours,
      phone: s.phone,
      pickupWait: s.pickup_wait,
      status: s.status,
      roomsLeft,
    };
  });

  const banners = db
    .prepare('SELECT * FROM cms_banners WHERE is_active = 1 ORDER BY sort_order ASC')
    .all() as Array<Record<string, unknown>>;

  const stories = db
    .prepare('SELECT * FROM cms_stories WHERE is_active = 1')
    .all() as Array<Record<string, unknown>>;

  const products = (
    db.prepare('SELECT * FROM products WHERE is_active = 1 ORDER BY sales_count DESC').all() as Array<Record<string, unknown>>
  ).map(mapProductRow);

  res.json({
    stores: enrichedStores,
    banners: banners.map((b) => ({
      id: b.id,
      kicker: b.kicker,
      title: b.title,
      subtitle: b.subtitle,
      ctaLabel: b.cta_label,
      targetTab: b.target_tab,
      imageKey: b.image_key,
      sortOrder: b.sort_order,
      isActive: Boolean(b.is_active),
    })),
    stories: stories.map((st) => ({
      id: st.id,
      recipeCode: st.recipe_code,
      title: st.title,
      subtitle: st.subtitle,
      summary: st.summary,
      scentBadge: st.scent_badge,
      linkedProductId: st.linked_product_id,
      isActive: Boolean(st.is_active),
    })),
    products,
    rechargeTiers: RECHARGE_TIERS,
    pointsGifts: POINTS_GIFTS,
  });
});

// Pricing preview (uses shared deterministic 6-step engine)
wxRouter.post('/pricing/preview', requireRole('customer', 'admin'), (req, res) => {
  try {
    const user = getUserOrFail(req.auth!.userId);
    const {
      items,
      fulfillment,
      mainCouponId,
      useFreeShippingCoupon,
      usePoints,
      overrideLevel,
      overrideCouponId,
      overridePoints,
    } = req.body as {
      items: Array<{ productId: string; quantity: number }>;
      fulfillment: FulfillmentType;
      mainCouponId?: string | null;
      useFreeShippingCoupon?: boolean;
      usePoints?: boolean;
      overrideLevel?: 1 | 2 | 3 | 4;
      overrideCouponId?: string | null;
      overridePoints?: number;
    };

    const resolvedLines = [];
    for (const line of items || []) {
      const pRow = db.prepare('SELECT * FROM products WHERE id = ?').get(line.productId) as
        | Record<string, unknown>
        | undefined;
      if (!pRow) continue;
      const p = mapProductRow(pRow);
      resolvedLines.push({
        productId: p.id,
        name: p.name,
        unitPriceCents: p.priceCents,
        flashPriceCents: p.flashPriceCents,
        isFlashSale: p.isFlashSale,
        quantity: Math.max(1, Math.min(99, Number(line.quantity || 1))),
        commissionRate: p.commissionRate,
      });
    }

    // Load user's unused main coupons (or template for calculator simulation)
    const userCoupons = db
      .prepare(
        `SELECT uc.id, ct.name, ct.type, ct.value_cents, ct.discount_rate, ct.min_spend_cents, ct.target_product_id
         FROM user_coupons uc
         JOIN coupon_templates ct ON uc.template_id = ct.id
         WHERE uc.user_id = ? AND uc.status = 'unused' AND ct.status = 'active'`,
      )
      .all(user.id) as Array<Record<string, unknown>>;

    const availableMainCoupons: PricingCouponInput[] = userCoupons
      .filter((c) => c.type === 'fullcut' || c.type === 'discount')
      .map((c) => ({
        id: String(c.id),
        name: String(c.name),
        type: c.type as PricingCouponInput['type'],
        valueCents: Number(c.value_cents),
        discountRate: c.discount_rate !== null ? Number(c.discount_rate) : null,
        minSpendCents: Number(c.min_spend_cents),
        targetProductId: (c.target_product_id as string | null) ?? null,
      }));

    let selectedMainCoupon: PricingCouponInput | null = null;
    if (mainCouponId) {
      selectedMainCoupon = availableMainCoupons.find((c) => c.id === mainCouponId) ?? null;
    } else if (overrideCouponId) {
      const tpl = db.prepare('SELECT * FROM coupon_templates WHERE id = ?').get(overrideCouponId) as
        | Record<string, unknown>
        | undefined;
      if (tpl) {
        selectedMainCoupon = {
          id: String(tpl.id),
          name: String(tpl.name),
          type: tpl.type as PricingCouponInput['type'],
          valueCents: Number(tpl.value_cents),
          discountRate: tpl.discount_rate !== null ? Number(tpl.discount_rate) : null,
          minSpendCents: Number(tpl.min_spend_cents),
          targetProductId: (tpl.target_product_id as string | null) ?? null,
        };
      }
    }

    const breakdown = calculateOrderPricing({
      items: resolvedLines,
      memberLevel: overrideLevel ?? user.level,
      fulfillment: fulfillment === 'pickup' ? 'pickup' : 'express',
      selectedMainCoupon,
      availableMainCoupons,
      useFreeShippingCoupon: Boolean(useFreeShippingCoupon),
      usePoints: Boolean(usePoints),
      availablePoints: overridePoints !== undefined ? overridePoints : user.points,
    });

    res.json({ breakdown });
  } catch (err) {
    res.status(400).json({ error: (err as Error).message });
  }
});

// Create mall order (15-min atomic stock lock on warehouse OR store pool)
wxRouter.post('/orders', requireRole('customer'), (req, res) => {
  releaseExpiredUnpaidOrders(false);
  try {
    const userId = req.auth!.userId;
    const {
      items,
      fulfillment,
      storeId,
      mainCouponId,
      shippingCouponId,
      usePoints,
      shippingAddress,
    } = req.body as {
      items: Array<{ productId: string; quantity: number }>;
      fulfillment: FulfillmentType;
      storeId?: StoreId | null;
      mainCouponId?: string | null;
      shippingCouponId?: string | null;
      usePoints?: boolean;
      shippingAddress?: string;
    };

    if (!Array.isArray(items) || items.length === 0) {
      res.status(400).json({ error: '购物车为空，请先选择茶品' });
      return;
    }
    if (fulfillment === 'pickup' && storeId !== 'wudadao' && storeId !== 'yupinxuan') {
      res.status(400).json({ error: '到店自提请选择五大道茶社或御品轩旗舰馆' });
      return;
    }
    if (fulfillment === 'express' && (!shippingAddress || shippingAddress.trim().length < 5)) {
      res.status(400).json({ error: '请填写完整的快递收货地址' });
      return;
    }

    const result = runInTransaction(() => {
      const user = getUserOrFail(userId);
      const stockCol = getStockColumnForFulfillment(fulfillment, storeId ?? null);

      const resolvedLines = [];
      for (const line of items) {
        const qty = Math.floor(Number(line.quantity));
        if (qty < 1 || qty > 99) throw new Error('单品单笔限购 1~99 件');
        const pRow = db.prepare('SELECT * FROM products WHERE id = ? AND is_active = 1').get(line.productId) as
          | Record<string, unknown>
          | undefined;
        if (!pRow) throw new Error('所选茶品已下架');
        const p = mapProductRow(pRow);
        const avail =
          stockCol === 'stock_warehouse'
            ? p.stockWarehouse
            : stockCol === 'stock_wudadao'
              ? p.stockWudadao
              : p.stockYupinxuan;
        if (avail < qty) {
          throw new Error(`「${p.name}」在当前${fulfillment === 'express' ? '总仓快递池' : '门店自提池'}库存不足（余 ${avail} 件），严禁跨仓串货`);
        }

        // Atomic stock deduction (15-min lock)
        if (stockCol === 'stock_warehouse') {
          db.prepare('UPDATE products SET stock_warehouse = stock_warehouse - ? WHERE id = ?').run(qty, p.id);
        } else if (stockCol === 'stock_wudadao') {
          db.prepare('UPDATE products SET stock_wudadao = stock_wudadao - ? WHERE id = ?').run(qty, p.id);
        } else {
          db.prepare('UPDATE products SET stock_yupinxuan = stock_yupinxuan - ? WHERE id = ?').run(qty, p.id);
        }

        resolvedLines.push({
          productId: p.id,
          name: p.name,
          unitPriceCents: p.priceCents,
          flashPriceCents: p.flashPriceCents,
          isFlashSale: p.isFlashSale,
          quantity: qty,
          commissionRate: p.commissionRate,
        });
      }

      // Resolve selected coupons belonging strictly to this user
      let selectedMainCoupon: PricingCouponInput | null = null;
      if (mainCouponId) {
        const cRow = db
          .prepare(
            `SELECT uc.id, ct.name, ct.type, ct.value_cents, ct.discount_rate, ct.min_spend_cents, ct.target_product_id
             FROM user_coupons uc JOIN coupon_templates ct ON uc.template_id = ct.id
             WHERE uc.id = ? AND uc.user_id = ? AND uc.status = 'unused' AND ct.status = 'active'`,
          )
          .get(mainCouponId, userId) as Record<string, unknown> | undefined;
        if (cRow) {
          selectedMainCoupon = {
            id: String(cRow.id),
            name: String(cRow.name),
            type: cRow.type as PricingCouponInput['type'],
            valueCents: Number(cRow.value_cents),
            discountRate: cRow.discount_rate !== null ? Number(cRow.discount_rate) : null,
            minSpendCents: Number(cRow.min_spend_cents),
            targetProductId: (cRow.target_product_id as string | null) ?? null,
          };
        }
      }

      let validShippingCouponId: string | null = null;
      if (shippingCouponId) {
        const scRow = db
          .prepare(
            `SELECT uc.id FROM user_coupons uc JOIN coupon_templates ct ON uc.template_id = ct.id
             WHERE uc.id = ? AND uc.user_id = ? AND uc.status = 'unused' AND ct.type = 'shipping' AND ct.status = 'active'`,
          )
          .get(shippingCouponId, userId) as { id: string } | undefined;
        if (scRow) validShippingCouponId = scRow.id;
      }

      const pricing = calculateOrderPricing({
        items: resolvedLines,
        memberLevel: user.level,
        fulfillment,
        selectedMainCoupon,
        useFreeShippingCoupon: Boolean(validShippingCouponId),
        usePoints: Boolean(usePoints),
        availablePoints: user.points,
      });

      const orderId = `ord-${crypto.randomBytes(5).toString('hex')}`;
      const orderNo = WeChatAdapter.generateOrderNo('LJW');
      const nowIso = new Date().toISOString();
      const expiresAt = new Date(Date.now() + 15 * 60_000).toISOString();
      const verifyCode = fulfillment === 'pickup' ? WeChatAdapter.generateVerifyCode() : null;
      const itemsSummary = resolvedLines.map((l) => `${l.name} × ${l.quantity}`).join(' + ');

      db.prepare(
        `INSERT INTO orders (
          id, order_no, user_id, order_type, store_id, status, fulfillment, items_summary,
          original_cents, discount_cents, points_used, shipping_cents, payable_cents,
          commissionable_base_cents, coupon_id, shipping_coupon_id, verify_code, shipping_address,
          expires_at, pricing_snapshot_json, created_at
        ) VALUES (?, ?, ?, ?, ?, 'pending_pay', ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      ).run(
        orderId,
        orderNo,
        userId,
        fulfillment === 'pickup' ? 'mall_pickup' : 'mall_express',
        fulfillment === 'pickup' ? (storeId ?? null) : null,
        fulfillment,
        itemsSummary,
        pricing.originalSubtotalCents,
        pricing.flashDiscountCents + pricing.memberDiscountCents + pricing.couponDiscountCents,
        pricing.pointsUsed,
        pricing.shippingFeeCents,
        pricing.finalPayableCents,
        pricing.commissionableBaseCents,
        pricing.appliedCouponId,
        pricing.shippingDiscountCents > 0 ? validShippingCouponId : null,
        verifyCode,
        fulfillment === 'express' ? shippingAddress!.trim() : null,
        expiresAt,
        JSON.stringify(pricing),
        nowIso,
      );

      for (const l of resolvedLines) {
        db.prepare(
          `INSERT INTO order_items (id, order_id, product_id, product_name, unit_price_cents, quantity, commission_rate, is_flash_sale)
           VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
        ).run(
          `oi-${crypto.randomBytes(4).toString('hex')}`,
          orderId,
          l.productId,
          l.name,
          l.isFlashSale && l.flashPriceCents ? l.flashPriceCents : l.unitPriceCents,
          l.quantity,
          l.commissionRate,
          l.isFlashSale ? 1 : 0,
        );
      }

      if (pricing.appliedCouponId) {
        db.prepare(`UPDATE user_coupons SET status = 'used', order_id = ? WHERE id = ?`).run(orderId, pricing.appliedCouponId);
      }
      if (pricing.shippingDiscountCents > 0 && validShippingCouponId) {
        db.prepare(`UPDATE user_coupons SET status = 'used', order_id = ? WHERE id = ?`).run(orderId, validShippingCouponId);
      }

      return { orderId, orderNo, verifyCode, pricing, expiresAt };
    });

    res.status(201).json(result);
  } catch (err) {
    res.status(400).json({ error: (err as Error).message });
  }
});

// Pay pending order (WeChat sandbox pay OR Stored-Value pro-rata principal/bonus pay)
wxRouter.post('/orders/:id/pay', requireRole('customer'), (req, res) => {
  try {
    const userId = req.auth!.userId;
    const orderId = String(req.params.id);
    const { paymentMethod } = req.body as { paymentMethod: 'wechat' | 'stored_value' };

    const result = runInTransaction(() => {
      const order = db.prepare('SELECT * FROM orders WHERE id = ? AND user_id = ?').get(orderId, userId) as
        | Record<string, unknown>
        | undefined;
      if (!order) throw new Error('订单不存在');
      if (order.status !== 'pending_pay') throw new Error('订单当前状态不可支付');

      const payableCents = Number(order.payable_cents);
      const pointsUsed = Number(order.points_used ?? 0);
      const user = getUserOrFail(userId);

      if (pointsUsed > 0 && user.points < pointsUsed) {
        throw new Error('可用积分不足，请重新结算');
      }

      let paidCashCents = 0;
      let paidPrincipalCents = 0;
      let paidBonusCents = 0;

      if (paymentMethod === 'stored_value') {
        const split = splitStoredValueSpend(user.principalCents, user.bonusCents, payableCents);
        if (!split.ok) throw new Error(split.error ?? '储值余额不足');
        paidPrincipalCents = split.deductPrincipal;
        paidBonusCents = split.deductBonus;
        db.prepare('UPDATE users SET principal_cents = principal_cents - ?, bonus_cents = bonus_cents - ? WHERE id = ?').run(
          paidPrincipalCents,
          paidBonusCents,
          userId,
        );
      } else {
        paidCashCents = payableCents;
      }

      if (pointsUsed > 0) {
        db.prepare('UPDATE users SET points = points - ? WHERE id = ?').run(pointsUsed, userId);
      }

      const nextStatus = order.order_type === 'mall_pickup' ? 'pending_prep' : 'pending_ship';
      db.prepare(
        `UPDATE orders SET status = ?, payment_method = ?, paid_cash_cents = ?, paid_principal_cents = ?, paid_bonus_cents = ?, expires_at = NULL
         WHERE id = ?`,
      ).run(nextStatus, paymentMethod, paidCashCents, paidPrincipalCents, paidBonusCents, orderId);

      // Increment sales count
      const items = db
        .prepare('SELECT product_id, quantity FROM order_items WHERE order_id = ?')
        .all(orderId) as Array<{ product_id: string; quantity: number }>;
      for (const it of items) {
        db.prepare('UPDATE products SET sales_count = sales_count + ? WHERE id = ?').run(it.quantity, it.product_id);
      }

      WeChatAdapter.sendSubscriptionMessage({
        userId,
        templateType: 'order_paid',
        title: order.order_type === 'mall_pickup' ? '自提订单已支付 · 门店备茶中' : '快递订单已支付 · 总仓待发',
        content:
          order.order_type === 'mall_pickup'
            ? `订单 ${String(order.order_no)} 支付成功（¥${(payableCents / 100).toFixed(2)}），您的取茶核销码为 ${String(order.verify_code)}。`
            : `订单 ${String(order.order_no)} 支付成功（¥${(payableCents / 100).toFixed(2)}），天津总仓将尽快安排发货。`,
        targetPath: '/wechat?tab=orders',
      });

      return { status: nextStatus, verifyCode: order.verify_code, paidCashCents, paidPrincipalCents, paidBonusCents };
    });

    res.json(result);
  } catch (err) {
    res.status(400).json({ error: (err as Error).message });
  }
});

// Customer confirms express receipt -> triggers growth value, points & T+7 frozen commissions
wxRouter.post('/orders/:id/confirm-receipt', requireRole('customer'), (req, res) => {
  try {
    const userId = req.auth!.userId;
    const orderId = String(req.params.id);

    const out = runInTransaction(() => {
      const order = db.prepare('SELECT * FROM orders WHERE id = ? AND user_id = ?').get(orderId, userId) as
        | Record<string, unknown>
        | undefined;
      if (!order) throw new Error('订单不存在');
      if (order.status !== 'shipped' && order.status !== 'pending_ship') {
        throw new Error('当前状态不支持确认收货');
      }
      const nowIso = new Date().toISOString();
      db.prepare(`UPDATE orders SET status = 'completed', completed_at = ? WHERE id = ?`).run(nowIso, orderId);
      return finalizeOrderRewardsAndCommissions(orderId, false);
    });

    res.json({ ok: true, ...out });
  } catch (err) {
    res.status(400).json({ error: (err as Error).message });
  }
});

// Customer requests refund on unverified / within 7d return window
wxRouter.post('/orders/:id/refund', requireRole('customer'), (req, res) => {
  try {
    const userId = req.auth!.userId;
    const orderId = String(req.params.id);
    const order = db.prepare('SELECT * FROM orders WHERE id = ? AND user_id = ?').get(orderId, userId) as
      | Record<string, unknown>
      | undefined;
    if (!order) {
      res.status(404).json({ error: '订单不存在' });
      return;
    }
    if (order.order_type === 'activity' && order.status === 'verified') {
      res.status(400).json({ error: '已现场扫码签到的活动订单不支持在线退款' });
      return;
    }
    if (order.order_type === 'space_booking' && order.status === 'verified') {
      res.status(400).json({ error: '雅间已核销开台，不可线上申请退款' });
      return;
    }
    const result = processOrderRefund(orderId, undefined, '用户自助申请退款');
    res.json({ ok: true, ...result });
  } catch (err) {
    res.status(400).json({ error: (err as Error).message });
  }
});

// List customer orders
wxRouter.get('/orders', requireRole('customer'), (req, res) => {
  releaseExpiredUnpaidOrders(false);
  const userId = req.auth!.userId;
  const rows = db
    .prepare('SELECT * FROM orders WHERE user_id = ? ORDER BY created_at DESC LIMIT 50')
    .all(userId) as Array<Record<string, unknown>>;

  res.json({
    orders: rows.map((r) => ({
      id: r.id,
      orderNo: r.order_no,
      userId: r.user_id,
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
      paidCashCents: Number(r.paid_cash_cents),
      paidPrincipalCents: Number(r.paid_principal_cents),
      paidBonusCents: Number(r.paid_bonus_cents),
      paymentMethod: r.payment_method,
      verifyCode: r.verify_code,
      trackingNo: r.tracking_no,
      shippingAddress: r.shipping_address,
      expiresAt: r.expires_at,
      verifiedAt: r.verified_at,
      completedAt: r.completed_at,
      refundCents: Number(r.refund_cents),
      createdAt: r.created_at,
      pricingSnapshot: r.pricing_snapshot_json ? JSON.parse(String(r.pricing_snapshot_json)) : null,
    })),
  });
});

// ============================================================================
// Domain 3: Teahouse Spaces & Slot Bookings (Unique Slot Lock + Tiered Refund)
// ============================================================================
wxRouter.get('/spaces', (req, res) => {
  const storeId = (req.query.storeId === 'yupinxuan' ? 'yupinxuan' : 'wudadao') as StoreId;
  const date = typeof req.query.date === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(req.query.date)
    ? req.query.date
    : getTodayDateStr(0);

  const spaces = db.prepare('SELECT * FROM teahouse_spaces WHERE store_id = ?').all(storeId) as Array<Record<string, unknown>>;
  const bookings = db
    .prepare(`SELECT space_id, slot_time, id FROM space_bookings WHERE store_id = ? AND book_date = ? AND status IN ('booked', 'verified')`)
    .all(storeId, date) as Array<{ space_id: string; slot_time: string; id: string }>;
  const locks = db
    .prepare('SELECT space_id, slot_time, reason FROM space_locks WHERE store_id = ? AND book_date = ?')
    .all(storeId, date) as Array<{ space_id: string; slot_time: string; reason: string }>;

  const bookedSet = new Set(bookings.map((b) => `${b.space_id}|${b.slot_time}`));
  const lockedMap = new Map(locks.map((l) => [`${l.space_id}|${l.slot_time}`, l.reason]));

  res.json({
    storeId,
    date,
    dates: [0, 1, 2, 3, 4].map((offset) => getTodayDateStr(offset)),
    addons: Object.entries(SPACE_ADDONS).map(([id, v]) => ({ id, ...v })),
    spaces: spaces.map((sp) => ({
      id: sp.id,
      storeId: sp.store_id,
      name: sp.name,
      capacity: sp.capacity,
      depositCents: Number(sp.deposit_cents),
      feature: sp.feature,
      tag: sp.tag,
      isRoom: Boolean(sp.is_room),
      slots: FIXED_SLOTS.map((time) => {
        const key = `${String(sp.id)}|${time}`;
        if (lockedMap.has(key)) {
          return { time, status: 'locked', label: '门店锁房' };
        }
        if (bookedSet.has(key)) {
          return { time, status: 'booked', label: '已约满' };
        }
        return { time, status: 'avail', label: '可约' };
      }),
    })),
  });
});

wxRouter.post('/bookings', requireRole('customer'), (req, res) => {
  try {
    const userId = req.auth!.userId;
    const { storeId, spaceId, bookDate, slotTime, addonIds, useSpaceCouponId, paymentMethod } = req.body as {
      storeId: StoreId;
      spaceId: string;
      bookDate: string;
      slotTime: string;
      addonIds?: string[];
      useSpaceCouponId?: string | null;
      paymentMethod?: 'wechat' | 'stored_value';
    };

    if (!FIXED_SLOTS.includes(slotTime)) {
      res.status(400).json({ error: '仅支持整间 2 小时固定时段预约' });
      return;
    }

    const result = runInTransaction(() => {
      const user = getUserOrFail(userId);
      const nowIso = new Date().toISOString();

      if (user.bookingFrozenUntil && user.bookingFrozenUntil > nowIso) {
        throw new Error(`账号因连续爽约 3 次正处于约座冷静期，解封时间：${user.bookingFrozenUntil.slice(0, 10)}`);
      }

      const space = db
        .prepare('SELECT * FROM teahouse_spaces WHERE id = ? AND store_id = ?')
        .get(spaceId, storeId) as Record<string, unknown> | undefined;
      if (!space) throw new Error('所选茶社空间不存在');

      const locked = db
        .prepare('SELECT id FROM space_locks WHERE store_id = ? AND space_id = ? AND book_date = ? AND slot_time = ?')
        .get(storeId, spaceId, bookDate, slotTime);
      if (locked) throw new Error('该时段已被门店包场锁房，请改选其他时段');

      const depositCents = Number(space.deposit_cents);
      const addons: string[] = [];
      let addonsCents = 0;
      for (const aid of addonIds || []) {
        const addon = SPACE_ADDONS[aid];
        if (addon) {
          addons.push(addon.label);
          addonsCents += addon.priceCents;
        }
      }

      let couponDiscount = 0;
      let usedCouponId: string | null = null;
      if (useSpaceCouponId) {
        const sc = db
          .prepare(
            `SELECT uc.id, ct.value_cents, ct.min_spend_cents
             FROM user_coupons uc JOIN coupon_templates ct ON uc.template_id = ct.id
             WHERE uc.id = ? AND uc.user_id = ? AND uc.status = 'unused' AND ct.type = 'space' AND ct.status = 'active'`,
          )
          .get(useSpaceCouponId, userId) as { id: string; value_cents: number; min_spend_cents: number } | undefined;
        if (sc && depositCents >= sc.min_spend_cents && Boolean(space.is_room)) {
          couponDiscount = sc.value_cents;
          usedCouponId = sc.id;
        }
      }

      const totalCents = Math.max(1, depositCents + addonsCents - couponDiscount);
      let paidCashCents = 0;
      let paidPrincipalCents = 0;
      let paidBonusCents = 0;
      const payMethod = paymentMethod === 'stored_value' ? 'stored_value' : 'wechat';

      if (payMethod === 'stored_value') {
        const split = splitStoredValueSpend(user.principalCents, user.bonusCents, totalCents);
        if (!split.ok) throw new Error(split.error ?? '储值余额不足');
        paidPrincipalCents = split.deductPrincipal;
        paidBonusCents = split.deductBonus;
        db.prepare('UPDATE users SET principal_cents = principal_cents - ?, bonus_cents = bonus_cents - ? WHERE id = ?').run(
          paidPrincipalCents,
          paidBonusCents,
          userId,
        );
      } else {
        paidCashCents = totalCents;
      }

      const orderId = `ord-bk-${crypto.randomBytes(4).toString('hex')}`;
      const bookingId = `bk-${crypto.randomBytes(4).toString('hex')}`;
      const orderNo = WeChatAdapter.generateOrderNo('TEA');
      const verifyCode = WeChatAdapter.generateVerifyCode();
      const summary = `${String(space.name)} (${bookDate} ${slotTime})${addons.length ? ' + ' + addons.join(' + ') : ''}`;

      // Unique index idx_space_active_slot guarantees concurrency collision rejection!
      db.prepare(
        `INSERT INTO space_bookings (id, order_id, store_id, space_id, space_name, user_id, book_date, slot_time, addons_json, deposit_cents, addons_cents, total_cents, verify_code, status, created_at)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'booked', ?)`,
      ).run(
        bookingId,
        orderId,
        storeId,
        spaceId,
        String(space.name),
        userId,
        bookDate,
        slotTime,
        JSON.stringify(addons),
        depositCents,
        addonsCents,
        totalCents,
        verifyCode,
        nowIso,
      );

      db.prepare(
        `INSERT INTO orders (
          id, order_no, user_id, order_type, store_id, status, items_summary,
          original_cents, discount_cents, payable_cents, paid_cash_cents, paid_principal_cents, paid_bonus_cents,
          payment_method, coupon_id, verify_code, created_at
        ) VALUES (?, ?, ?, 'space_booking', ?, 'ready_pickup', ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      ).run(
        orderId,
        orderNo,
        userId,
        storeId,
        summary,
        depositCents + addonsCents,
        couponDiscount,
        totalCents,
        paidCashCents,
        paidPrincipalCents,
        paidBonusCents,
        payMethod,
        usedCouponId,
        verifyCode,
        nowIso,
      );

      if (usedCouponId) {
        db.prepare(`UPDATE user_coupons SET status = 'used', order_id = ? WHERE id = ?`).run(orderId, usedCouponId);
      }

      WeChatAdapter.sendSubscriptionMessage({
        userId,
        templateType: 'teahouse_booked',
        title: `雅间预约成功 · ${String(space.name)}`,
        content: `已锁位 ${bookDate} ${slotTime}，核销码 ${verifyCode}（到店可全额抵扣茶资；开场前2小时外退订全退）。`,
        targetPath: '/wechat?tab=orders',
      });

      return { bookingId, orderId, orderNo, verifyCode, totalCents, summary };
    });

    res.status(201).json(result);
  } catch (err) {
    const msg = (err as Error).message;
    if (msg.includes('UNIQUE constraint failed')) {
      res.status(409).json({ error: '手慢了，该雅间时段刚被其他茶客锁定，请改选其他时段' });
      return;
    }
    res.status(400).json({ error: msg });
  }
});

wxRouter.post('/bookings/:id/cancel', requireRole('customer'), (req, res) => {
  try {
    const userId = req.auth!.userId;
    const bookingId = String(req.params.id);
    const { simulateLateWithin2h } = req.body as { simulateLateWithin2h?: boolean };

    const booking = db
      .prepare('SELECT * FROM space_bookings WHERE id = ? AND user_id = ?')
      .get(bookingId, userId) as Record<string, unknown> | undefined;
    if (!booking) {
      res.status(404).json({ error: '预约记录不存在' });
      return;
    }
    if (booking.status !== 'booked') {
      res.status(400).json({ error: '该预约已核销或已取消，无法退改' });
      return;
    }

    const startClock = String(booking.slot_time).split('-')[0];
    const startMs = new Date(`${String(booking.book_date)}T${startClock}:00`).getTime();
    const minutesBeforeStart = simulateLateWithin2h ? 45 : Math.floor((startMs - Date.now()) / 60_000);
    const calc = calculateTeahouseCancelRefund(Number(booking.total_cents), minutesBeforeStart, false);

    processOrderRefund(String(booking.order_id), calc.refundCents, calc.ruleApplied);
    db.prepare(`UPDATE space_bookings SET status = 'cancelled' WHERE id = ?`).run(bookingId);

    res.json({ ok: true, ...calc });
  } catch (err) {
    res.status(400).json({ error: (err as Error).message });
  }
});

wxRouter.get('/bookings', requireRole('customer'), (req, res) => {
  const rows = db
    .prepare('SELECT * FROM space_bookings WHERE user_id = ? ORDER BY created_at DESC LIMIT 30')
    .all(req.auth!.userId) as Array<Record<string, unknown>>;
  res.json({
    bookings: rows.map((b) => ({
      id: b.id,
      orderId: b.order_id,
      storeId: b.store_id,
      spaceId: b.space_id,
      spaceName: b.space_name,
      bookDate: b.book_date,
      slotTime: b.slot_time,
      addons: JSON.parse(String(b.addons_json || '[]')),
      depositCents: Number(b.deposit_cents),
      addonsCents: Number(b.addons_cents),
      totalCents: Number(b.total_cents),
      verifyCode: b.verify_code,
      status: b.status,
      createdAt: b.created_at,
    })),
  });
});

// ============================================================================
// Domain 4: Cultural Heritage Activities
// ============================================================================
wxRouter.get('/activities', (req, res) => {
  const userId = req.auth?.userId ?? null;
  const rows = db.prepare('SELECT * FROM activities ORDER BY start_time ASC').all() as Array<Record<string, unknown>>;
  const regs = userId
    ? (db
        .prepare(`SELECT * FROM activity_registrations WHERE user_id = ? AND status != 'cancelled'`)
        .all(userId) as Array<Record<string, unknown>>)
    : [];
  const regMap = new Map(regs.map((r) => [String(r.activity_id), r]));

  res.json({
    activities: rows.map((a) => {
      const reg = regMap.get(String(a.id));
      return {
        id: a.id,
        category: a.category,
        categoryLabel: a.category_label,
        title: a.title,
        storeId: a.store_id,
        placeLabel: a.place_label,
        startTime: a.start_time,
        seatsTotal: Number(a.seats_total),
        seatsBooked: Number(a.seats_booked),
        minGroup: Number(a.min_group),
        tierGate: Number(a.tier_gate),
        tierLabel: a.tier_label,
        feeCents: Number(a.fee_cents),
        pointsCost: Number(a.points_cost),
        feeText: a.fee_text,
        description: a.description,
        status: a.status,
        userRegistration: reg
          ? {
              id: String(reg.id),
              verifyCode: String(reg.verify_code),
              companions: Number(reg.companions),
              status: String(reg.status),
            }
          : null,
      };
    }),
  });
});

wxRouter.post('/activities/:id/register', requireRole('customer'), (req, res) => {
  try {
    const userId = req.auth!.userId;
    const activityId = String(req.params.id);
    const { attendeeName, attendeePhone, companions } = req.body as {
      attendeeName?: string;
      attendeePhone?: string;
      companions?: number;
    };

    const result = runInTransaction(() => {
      const user = getUserOrFail(userId);
      const act = db.prepare('SELECT * FROM activities WHERE id = ?').get(activityId) as
        | Record<string, unknown>
        | undefined;
      if (!act) throw new Error('活动不存在');
      if (act.status === 'cancelled_auto') throw new Error('该场活动已流团取消');

      const seatsCount = Math.max(1, Math.min(4, Math.floor(Number(companions || 1))));
      if (Number(act.fee_cents) === 0 && Number(act.points_cost) === 0 && seatsCount > 1) {
        throw new Error('免费特邀场次每人限占 1 席');
      }
      if (user.level < Number(act.tier_gate)) {
        throw new Error(`该场活动要求 ${String(act.tier_label)} 准入，您当前为 Lv.${user.level} ${user.levelName}`);
      }
      const existing = db
        .prepare(`SELECT id FROM activity_registrations WHERE activity_id = ? AND user_id = ? AND status != 'cancelled'`)
        .get(activityId, userId);
      if (existing) throw new Error('您已报名该场活动，请勿重复占位');

      const left = Number(act.seats_total) - Number(act.seats_booked);
      if (left < seatsCount) throw new Error(`余位不足（仅余 ${left} 席）`);

      const totalFee = Number(act.fee_cents) * seatsCount;
      const totalPoints = Number(act.points_cost) * seatsCount;
      if (totalPoints > 0 && user.points < totalPoints) {
        throw new Error(`需扣减 ${totalPoints} 积分占位，您当前积分不足`);
      }

      if (totalPoints > 0) {
        db.prepare('UPDATE users SET points = points - ? WHERE id = ?').run(totalPoints, userId);
      }

      db.prepare('UPDATE activities SET seats_booked = seats_booked + ? WHERE id = ?').run(seatsCount, activityId);

      const orderId = `ord-ac-${crypto.randomBytes(4).toString('hex')}`;
      const regId = `reg-${crypto.randomBytes(4).toString('hex')}`;
      const orderNo = WeChatAdapter.generateOrderNo('ACT');
      const verifyCode = WeChatAdapter.generateVerifyCode();
      const nowIso = new Date().toISOString();

      db.prepare(
        `INSERT INTO orders (
          id, order_no, user_id, order_type, store_id, status, items_summary,
          original_cents, points_used, payable_cents, paid_cash_cents, payment_method, verify_code, created_at
        ) VALUES (?, ?, ?, 'activity', ?, 'ready_pickup', ?, ?, ?, ?, ?, ?, ?, ?)`,
      ).run(
        orderId,
        orderNo,
        userId,
        String(act.store_id),
        `${String(act.title)} (${seatsCount}席)`,
        totalFee,
        totalPoints,
        totalFee,
        totalFee,
        totalFee > 0 ? 'wechat' : 'points',
        verifyCode,
        nowIso,
      );

      db.prepare(
        `INSERT INTO activity_registrations (id, activity_id, order_id, user_id, attendee_name, attendee_phone, companions, verify_code, status, created_at)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, 'registered', ?)`,
      ).run(
        regId,
        activityId,
        orderId,
        userId,
        (attendeeName || user.name).trim(),
        (attendeePhone || user.phone).trim(),
        seatsCount,
        verifyCode,
        nowIso,
      );

      WeChatAdapter.sendSubscriptionMessage({
        userId,
        templateType: 'activity_registered',
        title: `活动报名成功 · ${String(act.title)}`,
        content: `已为您锁定 ${seatsCount} 席，电子签到码 ${verifyCode}（地点：${String(act.place_label)}，开场前24h不足${String(act.min_group)}人自动流团全退）。`,
        targetPath: '/wechat?tab=activities',
      });

      return { regId, orderId, verifyCode, totalFee, totalPoints };
    });

    res.status(201).json(result);
  } catch (err) {
    res.status(400).json({ error: (err as Error).message });
  }
});

// ============================================================================
// Domain 5: Member Profile, Recharge (Zero Growth on Recharge!), Points Redeem
// ============================================================================
wxRouter.get('/member/profile', requireRole('customer'), (req, res) => {
  const user = getUserOrFail(req.auth!.userId);
  const ledger = db
    .prepare('SELECT * FROM member_ledger WHERE user_id = ? ORDER BY created_at DESC LIMIT 30')
    .all(user.id) as Array<Record<string, unknown>>;

  res.json({
    user,
    rechargeTiers: RECHARGE_TIERS,
    pointsGifts: POINTS_GIFTS,
    ledger: ledger.map((l) => ({
      id: l.id,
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

wxRouter.post('/member/recharge', requireRole('customer'), (req, res) => {
  try {
    const userId = req.auth!.userId;
    const { tierId } = req.body as { tierId: string };
    const tier = RECHARGE_TIERS.find((t) => t.id === tierId);
    if (!tier) {
      res.status(400).json({ error: '无效储值档位' });
      return;
    }

    const out = runInTransaction(() => {
      const user = getUserOrFail(userId);
      const check = validateStoredValueRecharge(
        user.principalCents,
        user.bonusCents,
        tier.principalCents,
        tier.bonusCents,
      );
      if (!check.ok) throw new Error(check.error);

      const nowIso = new Date().toISOString();
      // STRICT RULE: Recharge NEVER increments growth_value!
      db.prepare('UPDATE users SET principal_cents = principal_cents + ?, bonus_cents = bonus_cents + ? WHERE id = ?').run(
        tier.principalCents,
        tier.bonusCents,
        userId,
      );

      db.prepare(
        `INSERT INTO member_ledger (id, user_id, order_id, entry_type, growth_delta, points_delta, principal_delta_cents, bonus_delta_cents, note, created_at)
         VALUES (?, ?, NULL, 'recharge', 0, 0, ?, ?, ?, ?)`,
      ).run(
        `lg-${crypto.randomBytes(5).toString('hex')}`,
        userId,
        tier.principalCents,
        tier.bonusCents,
        `${tier.label}（实付本金与赠金分账入户；按章程充值瞬时不计成长值，实际消费时入账）`,
        nowIso,
      );

      let giftCouponName: string | null = null;
      if (tier.giftCouponId) {
        const tpl = db.prepare('SELECT id, name, valid_days FROM coupon_templates WHERE id = ?').get(tier.giftCouponId) as
          | { id: string; name: string; valid_days: number }
          | undefined;
        if (tpl) {
          const exp = new Date(Date.now() + tpl.valid_days * 86400_000).toISOString();
          db.prepare(
            `INSERT INTO user_coupons (id, template_id, user_id, status, order_id, expires_at, created_at)
             VALUES (?, ?, ?, 'unused', NULL, ?, ?)`,
          ).run(`uc-rc-${crypto.randomBytes(4).toString('hex')}`, tpl.id, userId, exp, nowIso);
          giftCouponName = tpl.name;
        }
      }

      return { user: getUserOrFail(userId), giftCouponName };
    });

    res.json({ ok: true, ...out });
  } catch (err) {
    res.status(400).json({ error: (err as Error).message });
  }
});

wxRouter.post('/member/redeem', requireRole('customer'), (req, res) => {
  try {
    const userId = req.auth!.userId;
    const { giftId, storeId } = req.body as { giftId: string; storeId?: StoreId };
    const gift = POINTS_GIFTS.find((g) => g.id === giftId);
    if (!gift) {
      res.status(400).json({ error: '无效兑换礼品' });
      return;
    }

    const out = runInTransaction(() => {
      const user = getUserOrFail(userId);
      if (user.points < gift.points) throw new Error(`积分不足，需 ${gift.points} 积分`);

      const nowIso = new Date().toISOString();
      const orderId = `ord-pt-${crypto.randomBytes(4).toString('hex')}`;
      const orderNo = WeChatAdapter.generateOrderNo('PTS');
      const verifyCode = WeChatAdapter.generateVerifyCode();

      db.prepare('UPDATE users SET points = points - ? WHERE id = ?').run(gift.points, userId);
      db.prepare(
        `INSERT INTO orders (id, order_no, user_id, order_type, store_id, status, fulfillment, items_summary, points_used, payable_cents, payment_method, verify_code, created_at)
         VALUES (?, ?, ?, 'points_redeem', ?, 'ready_pickup', 'pickup', ?, ?, 0, 'points', ?, ?)`,
      ).run(orderId, orderNo, userId, storeId ?? 'wudadao', `积分兑换：${gift.name}`, gift.points, verifyCode, nowIso);

      db.prepare(
        `INSERT INTO member_ledger (id, user_id, order_id, entry_type, growth_delta, points_delta, principal_delta_cents, bonus_delta_cents, note, created_at)
         VALUES (?, ?, ?, 'points_redeem', 0, ?, 0, 0, ?, ?)`,
      ).run(
        `lg-${crypto.randomBytes(5).toString('hex')}`,
        userId,
        orderId,
        -gift.points,
        `积分兑换「${gift.name}」（纯积分兑礼不产生分销佣金）`,
        nowIso,
      );

      return { verifyCode, orderNo, user: getUserOrFail(userId) };
    });

    res.json({ ok: true, ...out });
  } catch (err) {
    res.status(400).json({ error: (err as Error).message });
  }
});

// ============================================================================
// Domain 6: Coupons Center & Claim
// ============================================================================
wxRouter.get('/coupons', requireRole('customer'), (req, res) => {
  const userId = req.auth!.userId;
  const templates = db.prepare('SELECT * FROM coupon_templates ORDER BY id ASC').all() as Array<Record<string, unknown>>;
  const mine = db
    .prepare(
      `SELECT uc.id, uc.template_id, uc.user_id, uc.status, uc.expires_at,
              ct.name, ct.type, ct.value_cents, ct.discount_rate, ct.min_spend_cents, ct.target_product_id, ct.scope_label, ct.cond_text
       FROM user_coupons uc
       JOIN coupon_templates ct ON uc.template_id = ct.id
       WHERE uc.user_id = ?
       ORDER BY uc.created_at DESC`,
    )
    .all(userId) as Array<Record<string, unknown>>;

  res.json({
    templates: templates.map((t) => ({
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
      validDays: Number(t.valid_days),
      status: t.status,
    })),
    myCoupons: mine.map((c) => ({
      id: c.id,
      templateId: c.template_id,
      userId: c.user_id,
      name: c.name,
      type: c.type,
      valueCents: Number(c.value_cents),
      discountRate: c.discount_rate !== null ? Number(c.discount_rate) : null,
      minSpendCents: Number(c.min_spend_cents),
      targetProductId: c.target_product_id,
      scopeLabel: c.scope_label,
      condText: c.cond_text,
      status: c.status,
      expiresAt: c.expires_at,
    })),
  });
});

wxRouter.post('/coupons/:templateId/claim', requireRole('customer'), (req, res) => {
  try {
    const userId = req.auth!.userId;
    const templateId = String(req.params.templateId);

    const out = runInTransaction(() => {
      const tpl = db.prepare('SELECT * FROM coupon_templates WHERE id = ?').get(templateId) as
        | Record<string, unknown>
        | undefined;
      if (!tpl) throw new Error('优惠券模板不存在');
      if (tpl.status !== 'active') throw new Error('该批次卡券已停发');
      if (Number(tpl.claimed_count) >= Number(tpl.total_stock)) throw new Error('该优惠券已被领完');

      const already = db
        .prepare(`SELECT id FROM user_coupons WHERE template_id = ? AND user_id = ? AND status = 'unused'`)
        .get(templateId, userId);
      if (already) throw new Error('您账户中已有未使用的同款卡券，快去使用吧');

      const id = `uc-${crypto.randomBytes(5).toString('hex')}`;
      const nowIso = new Date().toISOString();
      const exp = new Date(Date.now() + Number(tpl.valid_days) * 86400_000).toISOString();

      db.prepare('UPDATE coupon_templates SET claimed_count = claimed_count + 1 WHERE id = ?').run(templateId);
      db.prepare(
        `INSERT INTO user_coupons (id, template_id, user_id, status, order_id, expires_at, created_at)
         VALUES (?, ?, ?, 'unused', NULL, ?, ?)`,
      ).run(id, templateId, userId, exp, nowIso);

      return { id, templateId, name: String(tpl.name) };
    });

    res.status(201).json(out);
  } catch (err) {
    res.status(400).json({ error: (err as Error).message });
  }
});

// ============================================================================
// Domain 7: Compliant 2-Tier Ambassador Distribution (津卫茶使)
// ============================================================================
wxRouter.get('/ambassador/overview', requireRole('customer'), (req, res) => {
  const user = getUserOrFail(req.auth!.userId);
  const comms = db
    .prepare(
      `SELECT cr.*, u.name as buyer_name
       FROM commission_records cr
       JOIN users u ON cr.buyer_id = u.id
       WHERE cr.ambassador_id = ?
       ORDER BY cr.created_at DESC`,
    )
    .all(user.id) as Array<Record<string, unknown>>;

  const withdrawals = db
    .prepare('SELECT * FROM withdrawals WHERE ambassador_id = ? ORDER BY created_at DESC')
    .all(user.id) as Array<Record<string, unknown>>;

  const settledSum = comms
    .filter((c) => c.status === 'settled')
    .reduce((acc, c) => acc + Number(c.amount_cents), 0);
  const frozenSum = comms
    .filter((c) => c.status === 'frozen')
    .reduce((acc, c) => acc + Number(c.amount_cents), 0);
  const withdrawnSum = withdrawals
    .filter((w) => w.status === 'pending' || w.status === 'paid')
    .reduce((acc, w) => acc + Number(w.amount_cents), 0);

  const withdrawableCents = Math.max(0, settledSum - withdrawnSum);

  // Direct locked clients (Tier 1) + Tier 2 team members
  const directClients = db
    .prepare('SELECT id, name, referrer_locked_until, is_ambassador FROM users WHERE referrer_id = ?')
    .all(user.id) as Array<Record<string, unknown>>;

  const clients = directClients.map((c) => {
    const stat = db
      .prepare(
        `SELECT COUNT(*) as cnt, COALESCE(SUM(amount_cents), 0) as sum_cents
         FROM commission_records WHERE ambassador_id = ? AND buyer_id = ? AND status != 'clawback'`,
      )
      .get(user.id, String(c.id)) as { cnt: number; sum_cents: number };
    const daysLeft = c.referrer_locked_until
      ? Math.max(0, Math.ceil((new Date(String(c.referrer_locked_until)).getTime() - Date.now()) / 86400_000))
      : 0;
    return {
      id: String(c.id),
      name: String(c.name),
      tier: 1,
      lockLabel: daysLeft > 0 ? `锁客保护期剩余 ${daysLeft} 天` : '保护期已满',
      orderCount: stat.cnt,
      contribCents: stat.sum_cents,
      isAmbassador: Boolean(c.is_ambassador),
    };
  });

  res.json({
    isAmbassador: user.isAmbassador,
    user,
    stats: {
      withdrawableCents,
      frozenCents: frozenSum,
      totalEarnedCents: settledSum + frozenSum,
    },
    clients,
    commissions: comms.map((c) => ({
      id: c.id,
      orderNo: c.order_no,
      buyerName: c.buyer_name,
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
      amountCents: Number(w.amount_cents),
      status: w.status,
      createdAt: w.created_at,
      processedAt: w.processed_at,
    })),
  });
});

// Zero-entry-fee compliance join
wxRouter.post('/ambassador/join', requireRole('customer'), (req, res) => {
  const userId = req.auth!.userId;
  const { agreed } = req.body as { agreed?: boolean };
  if (!agreed) {
    res.status(400).json({ error: '请先阅读并勾选《津卫茶使合规推广协议》' });
    return;
  }
  db.prepare('UPDATE users SET is_ambassador = 1 WHERE id = ?').run(userId);
  res.json({ ok: true, user: getUserOrFail(userId) });
});

// First-touch referral lock via sun-code scene (cannot overwrite active lock, cannot self-bind)
wxRouter.post('/ambassador/bind-referrer', requireRole('customer'), (req, res) => {
  const userId = req.auth!.userId;
  const { scene } = req.body as { scene: string };
  const parsed = WeChatAdapter.decodeSunCodeScene(scene || '');
  if (!parsed.ambassadorId) {
    res.status(400).json({ error: '太阳码参数中未包含推荐茶使编号' });
    return;
  }
  if (parsed.ambassadorId === userId) {
    res.status(400).json({ error: '不可绑定本人为推荐茶使（严防自买自佣）' });
    return;
  }
  const amb = db
    .prepare('SELECT id, name, is_ambassador FROM users WHERE id = ?')
    .get(parsed.ambassadorId) as { id: string; name: string; is_ambassador: number } | undefined;
  if (!amb || !amb.is_ambassador) {
    res.status(404).json({ error: '推荐茶使不存在或未开通推广资格' });
    return;
  }

  const me = getUserOrFail(userId);
  const nowIso = new Date().toISOString();
  if (me.referrerId && me.referrerLockedUntil && me.referrerLockedUntil > nowIso) {
    res.json({
      bound: false,
      message: '当前处于既有茶使锁客保护期内，遵循首次点击归因原则不覆盖推荐关系',
      productId: parsed.productId,
    });
    return;
  }

  const lockUntil = new Date(Date.now() + 30 * 86400_000).toISOString();
  db.prepare('UPDATE users SET referrer_id = ?, referrer_locked_until = ? WHERE id = ?').run(
    amb.id,
    lockUntil,
    userId,
  );
  res.json({
    bound: true,
    message: `已锁定推荐茶使「${amb.name}」（30 天保护期，严格遵循合规两级分销）`,
    productId: parsed.productId,
  });
});

wxRouter.post('/ambassador/withdraw', requireRole('customer'), (req, res) => {
  try {
    const userId = req.auth!.userId;
    const { amountCents } = req.body as { amountCents: number };
    const reqCents = Math.floor(Number(amountCents));
    if (reqCents < MIN_WITHDRAW_CENTS) {
      res.status(400).json({ error: '单笔最低提现门槛为 ¥10.00' });
      return;
    }

    const out = runInTransaction(() => {
      const settled = db
        .prepare(`SELECT COALESCE(SUM(amount_cents), 0) as s FROM commission_records WHERE ambassador_id = ? AND status = 'settled'`)
        .get(userId) as { s: number };
      const used = db
        .prepare(`SELECT COALESCE(SUM(amount_cents), 0) as s FROM withdrawals WHERE ambassador_id = ? AND status IN ('pending', 'paid')`)
        .get(userId) as { s: number };
      const available = Math.max(0, settled.s - used.s);
      if (reqCents > available) {
        throw new Error(`可提现余额不足（当前可提现 ¥${(available / 100).toFixed(2)}，其余在 T+7 观察期内）`);
      }

      const id = `wd-${crypto.randomBytes(5).toString('hex')}`;
      db.prepare(
        `INSERT INTO withdrawals (id, ambassador_id, amount_cents, status, channel, created_at)
         VALUES (?, ?, ?, 'pending', 'wechat_balance', ?)`,
      ).run(id, userId, reqCents, new Date().toISOString());

      return { id, amountCents: reqCents, status: 'pending' };
    });

    res.status(201).json(out);
  } catch (err) {
    res.status(400).json({ error: (err as Error).message });
  }
});

// Subscription messages inbox
wxRouter.get('/messages', requireRole('customer'), (req, res) => {
  const rows = db
    .prepare('SELECT * FROM subscription_messages WHERE user_id = ? ORDER BY created_at DESC LIMIT 30')
    .all(req.auth!.userId) as Array<Record<string, unknown>>;
  res.json({
    messages: rows.map((m) => ({
      id: m.id,
      userId: m.user_id,
      templateType: m.template_type,
      title: m.title,
      content: m.content,
      targetPath: m.target_path,
      isRead: Boolean(m.is_read),
      createdAt: m.created_at,
    })),
  });
});

wxRouter.post('/messages/read-all', requireRole('customer'), (req, res) => {
  db.prepare('UPDATE subscription_messages SET is_read = 1 WHERE user_id = ?').run(req.auth!.userId);
  res.json({ ok: true });
});
