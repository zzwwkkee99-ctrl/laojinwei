import crypto from 'node:crypto';
import { db, runInTransaction } from '../db';
import { WeChatAdapter } from '../wechat-adapter';
import {
  calculateRefundClawback,
  calculateSpendRewards,
  computeTwoTierCommissions,
  resolveMemberTier,
} from '../../shared/domain/rules';
import type { ProductItem, StoreId, UserProfile } from '../../shared/domain/types';

export function mapUserRow(row: Record<string, unknown>): UserProfile {
  const growth = Number(row.growth_value ?? 0);
  const tier = resolveMemberTier(growth);
  return {
    id: String(row.id),
    name: String(row.name),
    phone: String(row.phone),
    role: row.role as UserProfile['role'],
    storeId: (row.store_id as StoreId | null) ?? null,
    growthValue: growth,
    level: tier.level,
    levelName: tier.name,
    points: Number(row.points ?? 0),
    principalCents: Number(row.principal_cents ?? 0),
    bonusCents: Number(row.bonus_cents ?? 0),
    noShowCount: Number(row.no_show_count ?? 0),
    bookingFrozenUntil: (row.booking_frozen_until as string | null) ?? null,
    isAmbassador: Boolean(row.is_ambassador),
    referrerId: (row.referrer_id as string | null) ?? null,
    referrerLockedUntil: (row.referrer_locked_until as string | null) ?? null,
    createdAt: String(row.created_at),
  };
}

export function mapProductRow(row: Record<string, unknown>): ProductItem {
  return {
    id: String(row.id),
    name: String(row.name),
    subtitle: String(row.subtitle),
    category: row.category as ProductItem['category'],
    categoryLabel: String(row.category_label),
    priceCents: Number(row.price_cents),
    memberPriceCents: Number(row.member_price_cents),
    flashPriceCents: row.flash_price_cents !== null ? Number(row.flash_price_cents) : null,
    isFlashSale: Boolean(row.is_flash_sale),
    spec: String(row.spec),
    badge: String(row.badge),
    tags: JSON.parse(String(row.tags_json || '[]')),
    salesCount: Number(row.sales_count),
    flavor: JSON.parse(String(row.flavor_json || '{}')),
    scentCount: String(row.scent_count),
    origin: String(row.origin),
    masterNote: String(row.master_note),
    brewingGuide: String(row.brewing_guide),
    commissionRate: Number(row.commission_rate),
    presaleShipDate: (row.presale_ship_date as string | null) ?? null,
    stockWarehouse: Number(row.stock_warehouse),
    stockWudadao: Number(row.stock_wudadao),
    stockYupinxuan: Number(row.stock_yupinxuan),
    isActive: Boolean(row.is_active),
    imageKey: (row.image_key as ProductItem['imageKey']) ?? 'loose',
  };
}

export function getStockColumnForFulfillment(fulfillment: 'express' | 'pickup', storeId?: StoreId | null): string {
  if (fulfillment === 'express') return 'stock_warehouse';
  if (storeId === 'wudadao') return 'stock_wudadao';
  if (storeId === 'yupinxuan') return 'stock_yupinxuan';
  throw new Error('门店自提必须指定有效门店（五大道茶社或御品轩旗舰馆）');
}

/**
 * Releases unpaid orders whose 15-minute stock lock has expired, returning inventory to original warehouse/store pool.
 */
export function releaseExpiredUnpaidOrders(forceAllPending = false): number {
  const nowIso = new Date().toISOString();
  const rows = (
    forceAllPending
      ? db.prepare(`SELECT id, order_no, user_id, fulfillment, store_id, coupon_id, shipping_coupon_id FROM orders WHERE status = 'pending_pay'`).all()
      : db
          .prepare(
            `SELECT id, order_no, user_id, fulfillment, store_id, coupon_id, shipping_coupon_id
             FROM orders
             WHERE status = 'pending_pay' AND expires_at IS NOT NULL AND expires_at < ?`,
          )
          .all(nowIso)
  ) as Array<Record<string, unknown>>;

  if (rows.length === 0) return 0;

  return runInTransaction(() => {
    let released = 0;
    for (const ord of rows) {
      const orderId = String(ord.id);
      const items = db
        .prepare('SELECT product_id, quantity FROM order_items WHERE order_id = ?')
        .all(orderId) as Array<{ product_id: string; quantity: number }>;

      if (ord.fulfillment === 'express' || ord.fulfillment === 'pickup') {
        const col = getStockColumnForFulfillment(
          ord.fulfillment as 'express' | 'pickup',
          ord.store_id as StoreId | null,
        );
        for (const it of items) {
          if (col === 'stock_warehouse') {
            db.prepare('UPDATE products SET stock_warehouse = stock_warehouse + ? WHERE id = ?').run(it.quantity, it.product_id);
          } else if (col === 'stock_wudadao') {
            db.prepare('UPDATE products SET stock_wudadao = stock_wudadao + ? WHERE id = ?').run(it.quantity, it.product_id);
          } else {
            db.prepare('UPDATE products SET stock_yupinxuan = stock_yupinxuan + ? WHERE id = ?').run(it.quantity, it.product_id);
          }
        }
      }

      if (ord.coupon_id) {
        db.prepare(`UPDATE user_coupons SET status = 'unused', order_id = NULL WHERE id = ? AND status = 'used'`).run(String(ord.coupon_id));
      }
      if (ord.shipping_coupon_id) {
        db.prepare(`UPDATE user_coupons SET status = 'unused', order_id = NULL WHERE id = ? AND status = 'used'`).run(String(ord.shipping_coupon_id));
      }

      db.prepare(`UPDATE orders SET status = 'cancelled' WHERE id = ?`).run(orderId);
      released += 1;
    }
    return released;
  });
}

/**
 * Called atomically inside a transaction when an order is verified (pickup/booking/activity) or completed (express receipt):
 * 1. Credits real-spend growth value & points (strictly excluding bonus spend & shipping)
 * 2. Generates strict 2-tier frozen T+7 commission records for eligible mall orders
 * 3. Grants an O2O care coupon when verified in-store
 */
export function finalizeOrderRewardsAndCommissions(orderId: string, grantCareCoupon = false): {
  growthDelta: number;
  pointsDelta: number;
  commissionsCreated: number;
  careCouponGranted: boolean;
} {
  const order = db.prepare('SELECT * FROM orders WHERE id = ?').get(orderId) as Record<string, unknown> | undefined;
  if (!order) return { growthDelta: 0, pointsDelta: 0, commissionsCreated: 0, careCouponGranted: false };

  const userId = String(order.user_id);
  const nowIso = new Date().toISOString();

  // Check idempotency: do not double-credit spend rewards for the same order
  const existingLedger = db
    .prepare(`SELECT id FROM member_ledger WHERE order_id = ? AND entry_type = 'spend'`)
    .get(orderId);

  let growthDelta = 0;
  let pointsDelta = 0;

  if (!existingLedger) {
    const realPaidCents = Number(order.paid_cash_cents ?? 0) + Number(order.paid_principal_cents ?? 0);
    const rewards = calculateSpendRewards(realPaidCents);
    growthDelta = rewards.growthDelta;
    pointsDelta = rewards.pointsDelta;

    if (growthDelta > 0 || pointsDelta > 0) {
      db.prepare('UPDATE users SET growth_value = growth_value + ?, points = points + ? WHERE id = ?').run(
        growthDelta,
        pointsDelta,
        userId,
      );
      db.prepare(
        `INSERT INTO member_ledger (id, user_id, order_id, entry_type, growth_delta, points_delta, principal_delta_cents, bonus_delta_cents, note, created_at)
         VALUES (?, ?, ?, 'spend', ?, ?, 0, 0, ?, ?)`,
      ).run(
        `lg-${crypto.randomBytes(5).toString('hex')}`,
        userId,
        orderId,
        growthDelta,
        pointsDelta,
        `订单 ${String(order.order_no)} 履约实付累计成长值 +${growthDelta}、积分 +${pointsDelta}`,
        nowIso,
      );
    }
  }

  // Generate 2-tier commissions for mall orders (idempotent)
  let commissionsCreated = 0;
  const existingComm = db.prepare('SELECT id FROM commission_records WHERE order_id = ?').get(orderId);
  const isMall = order.order_type === 'mall_express' || order.order_type === 'mall_pickup';
  if (!existingComm && isMall) {
    const buyer = db.prepare('SELECT * FROM users WHERE id = ?').get(userId) as Record<string, unknown> | undefined;
    const lockedUntil = buyer?.referrer_locked_until ? String(buyer.referrer_locked_until) : null;
    const isLockValid = !lockedUntil || lockedUntil > nowIso;
    const tier1Id = buyer?.referrer_id && isLockValid ? String(buyer.referrer_id) : null;

    if (tier1Id) {
      const tier1User = db.prepare('SELECT id, is_ambassador, referrer_id FROM users WHERE id = ?').get(tier1Id) as
        | { id: string; is_ambassador: number; referrer_id: string | null }
        | undefined;

      if (tier1User && tier1User.is_ambassador) {
        let tier2Id: string | null = null;
        if (tier1User.referrer_id) {
          const tier2User = db
            .prepare('SELECT id, is_ambassador FROM users WHERE id = ?')
            .get(tier1User.referrer_id) as { id: string; is_ambassador: number } | undefined;
          if (tier2User && tier2User.is_ambassador) {
            tier2Id = tier2User.id;
          }
        }

        // Compute weighted direct commission rate from order_items
        const items = db
          .prepare('SELECT unit_price_cents, quantity, commission_rate, is_flash_sale FROM order_items WHERE order_id = ?')
          .all(orderId) as Array<{ unit_price_cents: number; quantity: number; commission_rate: number; is_flash_sale: number }>;

        let weightedSum = 0;
        let regularTotal = 0;
        for (const it of items) {
          if (it.is_flash_sale) continue;
          const line = it.unit_price_cents * it.quantity;
          regularTotal += line;
          weightedSum += line * it.commission_rate;
        }
        const avgDirectRate = regularTotal > 0 ? weightedSum / regularTotal : 0.12;

        // Commission base = real cash + stored principal (never shipping or bonus)
        const realGoodsPaid = Math.max(
          0,
          Number(order.paid_cash_cents ?? 0) + Number(order.paid_principal_cents ?? 0) - Number(order.shipping_cents ?? 0),
        );
        const commBase = Math.min(Number(order.commissionable_base_cents ?? realGoodsPaid), realGoodsPaid);

        const entries = computeTwoTierCommissions({
          buyerId: userId,
          tier1AmbassadorId: tier1User.id,
          tier2AmbassadorId: tier2Id,
          commissionableBaseCents: commBase,
          directRate: avgDirectRate,
        });

        const settleAt = new Date(Date.now() + 7 * 86400_000).toISOString();
        for (const e of entries) {
          db.prepare(
            `INSERT INTO commission_records (id, order_id, order_no, buyer_id, ambassador_id, tier, rate, base_cents, amount_cents, status, settle_at, created_at)
             VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, 'frozen', ?, ?)`,
          ).run(
            `cm-${crypto.randomBytes(5).toString('hex')}`,
            orderId,
            String(order.order_no),
            userId,
            e.ambassadorId,
            e.tier,
            e.rate,
            commBase,
            e.amountCents,
            settleAt,
            nowIso,
          );
          commissionsCreated += 1;

          WeChatAdapter.sendSubscriptionMessage({
            userId: e.ambassadorId,
            templateType: 'commission_frozen',
            title: e.tier === 1 ? '新增一级直推待结算佣金' : '新增二级团队管理奖',
            content: `茶友订单 ${String(order.order_no)} 已履约，预计佣金 ¥${(e.amountCents / 100).toFixed(2)} 已进入 T+7 冻结观察期。`,
            targetPath: '/wechat?tab=ambassador',
          });
        }
      }
    }
  }

  let careCouponGranted = false;
  if (grantCareCoupon) {
    const careTpl = db.prepare(`SELECT id, valid_days FROM coupon_templates WHERE id = 'new99' AND status = 'active'`).get() as
      | { id: string; valid_days: number }
      | undefined;
    if (careTpl) {
      const exp = new Date(Date.now() + careTpl.valid_days * 86400_000).toISOString();
      db.prepare(
        `INSERT INTO user_coupons (id, template_id, user_id, status, order_id, expires_at, created_at)
         VALUES (?, ?, ?, 'unused', NULL, ?, ?)`,
      ).run(`uc-care-${crypto.randomBytes(4).toString('hex')}`, careTpl.id, userId, exp, nowIso);
      careCouponGranted = true;
    }
  }

  return { growthDelta, pointsDelta, commissionsCreated, careCouponGranted };
}

/**
 * Refunds an order atomically:
 * - Restores warehouse/store stock if not yet fulfilled
 * - Refunds stored-value principal & bonus proportionally
 * - Claws back earned growth value & points (allowing negative points balance)
 * - Cancels (clawbacks) any frozen T+7 commissions linked to this order
 */
export function processOrderRefund(orderId: string, customRefundCents?: number, note = '订单退款冲正'): {
  refundCents: number;
  clawedBackCommissions: number;
  negativePointsRecorded: boolean;
} {
  return runInTransaction(() => {
    const order = db.prepare('SELECT * FROM orders WHERE id = ?').get(orderId) as Record<string, unknown> | undefined;
    if (!order) throw new Error('订单不存在');
    if (order.status === 'refunded' || order.status === 'cancelled') {
      throw new Error('该订单已退款或已取消');
    }

    const userId = String(order.user_id);
    const totalPaid = Number(order.paid_cash_cents ?? 0) + Number(order.paid_principal_cents ?? 0) + Number(order.paid_bonus_cents ?? 0);
    const refundCents = customRefundCents !== undefined ? Math.min(totalPaid, Math.max(0, customRefundCents)) : totalPaid;
    const nowIso = new Date().toISOString();

    // Restore stock for unshipped/unverified mall orders
    if (
      (order.order_type === 'mall_express' || order.order_type === 'mall_pickup') &&
      ['pending_ship', 'pending_prep', 'ready_pickup'].includes(String(order.status))
    ) {
      const col = getStockColumnForFulfillment(
        order.fulfillment as 'express' | 'pickup',
        order.store_id as StoreId | null,
      );
      const items = db
        .prepare('SELECT product_id, quantity FROM order_items WHERE order_id = ?')
        .all(orderId) as Array<{ product_id: string; quantity: number }>;
      for (const it of items) {
        if (col === 'stock_warehouse') {
          db.prepare('UPDATE products SET stock_warehouse = stock_warehouse + ? WHERE id = ?').run(it.quantity, it.product_id);
        } else if (col === 'stock_wudadao') {
          db.prepare('UPDATE products SET stock_wudadao = stock_wudadao + ? WHERE id = ?').run(it.quantity, it.product_id);
        } else {
          db.prepare('UPDATE products SET stock_yupinxuan = stock_yupinxuan + ? WHERE id = ?').run(it.quantity, it.product_id);
        }
      }
    }

    // Return stored-value principal & bonus proportionally if paid by stored_value
    let refundPrincipal = 0;
    let refundBonus = 0;
    if (order.payment_method === 'stored_value' && totalPaid > 0 && refundCents > 0) {
      const ratio = refundCents / totalPaid;
      refundPrincipal = Math.round(Number(order.paid_principal_cents ?? 0) * ratio);
      refundBonus = Math.max(0, refundCents - refundPrincipal);
      db.prepare('UPDATE users SET principal_cents = principal_cents + ?, bonus_cents = bonus_cents + ? WHERE id = ?').run(
        refundPrincipal,
        refundBonus,
        userId,
      );
    }

    // Return points spent on this order if unverified
    const pointsSpent = Number(order.points_used ?? 0);
    if (pointsSpent > 0 && order.status !== 'verified') {
      db.prepare('UPDATE users SET points = points + ? WHERE id = ?').run(pointsSpent, userId);
    }

    // Return coupon if unshipped/unverified full refund
    if (order.coupon_id && ['pending_ship', 'pending_prep', 'ready_pickup'].includes(String(order.status))) {
      db.prepare(`UPDATE user_coupons SET status = 'unused', order_id = NULL WHERE id = ?`).run(String(order.coupon_id));
    }

    // Clawback growth value & earned points if spend ledger existed
    let negativePointsRecorded = false;
    const spendLedger = db
      .prepare(`SELECT growth_delta, points_delta FROM member_ledger WHERE order_id = ? AND entry_type = 'spend'`)
      .get(orderId) as { growth_delta: number; points_delta: number } | undefined;

    if (spendLedger && spendLedger.growth_delta > 0) {
      const user = db.prepare('SELECT growth_value, points FROM users WHERE id = ?').get(userId) as {
        growth_value: number;
        points: number;
      };
      const realRefundBase =
        order.payment_method === 'stored_value'
          ? refundPrincipal
          : Math.min(refundCents, Number(order.paid_cash_cents ?? 0));
      const claw = calculateRefundClawback(user.growth_value, user.points, realRefundBase);
      negativePointsRecorded = claw.negativePointsRecorded;
      db.prepare('UPDATE users SET growth_value = ?, points = ? WHERE id = ?').run(
        claw.nextGrowth,
        claw.nextPoints,
        userId,
      );
      db.prepare(
        `INSERT INTO member_ledger (id, user_id, order_id, entry_type, growth_delta, points_delta, principal_delta_cents, bonus_delta_cents, note, created_at)
         VALUES (?, ?, ?, 'refund_clawback', ?, ?, ?, ?, ?, ?)`,
      ).run(
        `lg-${crypto.randomBytes(5).toString('hex')}`,
        userId,
        orderId,
        claw.nextGrowth - user.growth_value,
        claw.nextPoints - user.points,
        refundPrincipal,
        refundBonus,
        `${note}（订单 ${String(order.order_no)} 逆向冲正）`,
        nowIso,
      );
    }

    // Clawback any frozen T+7 commissions
    const frozenComms = db
      .prepare(`SELECT id, ambassador_id, amount_cents FROM commission_records WHERE order_id = ? AND status = 'frozen'`)
      .all(orderId) as Array<{ id: string; ambassador_id: string; amount_cents: number }>;

    for (const cm of frozenComms) {
      db.prepare(`UPDATE commission_records SET status = 'clawback' WHERE id = ?`).run(cm.id);
      WeChatAdapter.sendSubscriptionMessage({
        userId: cm.ambassador_id,
        templateType: 'commission_clawback',
        title: '订单售后退款 · 待结算佣金已扣回',
        content: `订单 ${String(order.order_no)} 在 T+7 观察期内发生退款，对应冻结佣金 ¥${(cm.amount_cents / 100).toFixed(2)} 已自动作废。`,
        targetPath: '/wechat?tab=ambassador',
      });
    }

    db.prepare(`UPDATE orders SET status = 'refunded', refund_cents = ? WHERE id = ?`).run(refundCents, orderId);

    WeChatAdapter.sendSubscriptionMessage({
      userId,
      templateType: 'refund_done',
      title: '退款已原路退回通知',
      content: `订单 ${String(order.order_no)} 已退款 ¥${(refundCents / 100).toFixed(2)}（${note}）。`,
      targetPath: '/wechat?tab=orders',
    });

    return { refundCents, clawedBackCommissions: frozenComms.length, negativePointsRecorded };
  });
}
