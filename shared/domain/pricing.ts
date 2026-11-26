import type {
  PricingBreakdown,
  PricingCouponInput,
  PricingInput,
  PricingStep,
} from './types';
import { getMemberTierByLevel } from './rules';

export const DEFAULT_FREE_SHIPPING_THRESHOLD_CENTS = 12800; // ¥128.00
export const DEFAULT_BASE_SHIPPING_CENTS = 1000; // ¥10.00
export const POINTS_PER_YUAN = 100; // 100 points = ¥1 (100 cents), so 1 point = 1 cent
export const MAX_POINTS_RATIO = 0.3; // Hard cap: max 30% of post-coupon goods payable
export const MIN_PAYABLE_FLOOR_CENTS = 1; // Hard floor: ¥0.01

/**
 * Evaluate how much a single main coupon (fullcut or discount) saves on eligible (non-flash) goods.
 */
export function evaluateMainCoupon(
  coupon: PricingCouponInput,
  eligibleGoodsCents: number,
  eligibleByProductCents: Record<string, number>,
): { valid: boolean; savingCents: number; reason: string | null } {
  if (coupon.type !== 'fullcut' && coupon.type !== 'discount') {
    return { valid: false, savingCents: 0, reason: '该卡券不适用于商品主优惠通道' };
  }
  if (eligibleGoodsCents <= 0) {
    return { valid: false, savingCents: 0, reason: '限时秒杀/特惠商品不可叠加优惠券' };
  }

  if (coupon.type === 'fullcut') {
    const scopeCents = coupon.targetProductId
      ? eligibleByProductCents[coupon.targetProductId] ?? 0
      : eligibleGoodsCents;
    if (scopeCents < coupon.minSpendCents) {
      const diffYuan = ((coupon.minSpendCents - scopeCents) / 100).toFixed(2);
      return { valid: false, savingCents: 0, reason: `满减门槛未达标，还差 ¥${diffYuan}` };
    }
    return {
      valid: true,
      savingCents: Math.min(scopeCents, coupon.valueCents),
      reason: null,
    };
  }

  // discount coupon (e.g., 0.88 for 直沽香针 88折)
  const targetCents = coupon.targetProductId
    ? eligibleByProductCents[coupon.targetProductId] ?? 0
    : eligibleGoodsCents;

  if (targetCents <= 0) {
    return { valid: false, savingCents: 0, reason: '购物车未包含该单品折扣券适用茶品' };
  }
  if (targetCents < coupon.minSpendCents) {
    return { valid: false, savingCents: 0, reason: '未达到该折扣券使用门槛' };
  }

  const rate = coupon.discountRate ?? 1;
  const discounted = Math.round(targetCents * rate);
  const saving = Math.max(0, targetCents - discounted);
  return { valid: true, savingCents: saving, reason: null };
}

/**
 * 6-Step Deterministic Integer-Cents Pricing Pipeline.
 * Fixed immutable order:
 * 1. Flash/Promo price (flash items excluded from member discount, coupons, points & commission)
 * 2. Member tier discount (Lv.1 100% / Lv.2 95% / Lv.3 92% / Lv.4 88%)
 * 3. Main coupon (strictly max 1 coupon: fullcut XOR discount)
 * 4. Points deduction (100 pts = ¥1, floor-capped at <= 30% of post-coupon eligible goods)
 * 5. Shipping & Free-shipping coupon
 * 6. Hard floor >= ¥0.01 (1 cent)
 */
export function calculateOrderPricing(input: PricingInput): PricingBreakdown {
  const freeShipThreshold = input.freeShippingThresholdCents ?? DEFAULT_FREE_SHIPPING_THRESHOLD_CENTS;
  const baseShipping = input.baseShippingCents ?? DEFAULT_BASE_SHIPPING_CENTS;

  let originalSubtotalCents = 0;
  let flashGoodsCents = 0;
  let regularGoodsCents = 0;
  const regularByProductCents: Record<string, number> = {};

  for (const item of input.items) {
    const qty = Math.max(0, Math.floor(item.quantity));
    if (qty === 0) continue;
    const origLine = item.unitPriceCents * qty;
    originalSubtotalCents += origLine;

    if (item.isFlashSale && item.flashPriceCents !== null && item.flashPriceCents < item.unitPriceCents) {
      flashGoodsCents += item.flashPriceCents * qty;
    } else {
      regularGoodsCents += origLine;
      regularByProductCents[item.productId] = (regularByProductCents[item.productId] ?? 0) + origLine;
    }
  }

  if (originalSubtotalCents === 0) {
    return {
      originalSubtotalCents: 0,
      flashDiscountCents: 0,
      afterFlashCents: 0,
      memberDiscountCents: 0,
      afterMemberCents: 0,
      couponDiscountCents: 0,
      appliedCouponId: null,
      appliedCouponName: null,
      couponRejectReason: null,
      recommendedCouponId: null,
      recommendedCouponSavingCents: 0,
      afterCouponCents: 0,
      pointsUsed: 0,
      pointsDiscountCents: 0,
      maxPointsDiscountCents: 0,
      shippingFeeCents: 0,
      shippingDiscountCents: 0,
      finalPayableCents: 0,
      totalSavedCents: 0,
      commissionableBaseCents: 0,
      floorTriggered: false,
      steps: [],
    };
  }

  // Step 1: Flash sale pricing
  const afterFlashCents = flashGoodsCents + regularGoodsCents;
  const flashDiscountCents = originalSubtotalCents - afterFlashCents;

  // Step 2: Member tier discount (only applies to non-flash regular goods)
  const tier = getMemberTierByLevel(input.memberLevel);
  const memberEligibleByProduct: Record<string, number> = {};
  let afterMemberRegularCents = 0;
  for (const [productId, cents] of Object.entries(regularByProductCents)) {
    const discounted = Math.round(cents * tier.discountRate);
    memberEligibleByProduct[productId] = discounted;
    afterMemberRegularCents += discounted;
  }
  const memberDiscountCents = regularGoodsCents - afterMemberRegularCents;
  const afterMemberCents = flashGoodsCents + afterMemberRegularCents;

  // Step 3: Main coupon (fullcut XOR discount, strictly 1 coupon max)
  let couponDiscountCents = 0;
  let appliedCouponId: string | null = null;
  let appliedCouponName: string | null = null;
  let couponRejectReason: string | null = null;

  if (input.selectedMainCoupon) {
    const evalRes = evaluateMainCoupon(
      input.selectedMainCoupon,
      afterMemberRegularCents,
      memberEligibleByProduct,
    );
    if (evalRes.valid) {
      couponDiscountCents = evalRes.savingCents;
      appliedCouponId = input.selectedMainCoupon.id;
      appliedCouponName = input.selectedMainCoupon.name;
    } else {
      couponRejectReason = evalRes.reason;
    }
  }

  // Compute best recommendation across available main coupons
  let recommendedCouponId: string | null = null;
  let recommendedCouponSavingCents = 0;
  if (input.availableMainCoupons && input.availableMainCoupons.length > 0) {
    for (const candidate of input.availableMainCoupons) {
      if (candidate.type !== 'fullcut' && candidate.type !== 'discount') continue;
      const ev = evaluateMainCoupon(candidate, afterMemberRegularCents, memberEligibleByProduct);
      if (ev.valid && ev.savingCents > recommendedCouponSavingCents) {
        recommendedCouponSavingCents = ev.savingCents;
        recommendedCouponId = candidate.id;
      }
    }
  }

  const afterCouponRegularCents = Math.max(0, afterMemberRegularCents - couponDiscountCents);
  const afterCouponCents = flashGoodsCents + afterCouponRegularCents;

  // Step 4: Points deduction (only on regular goods, max 30%, floor to integer cents)
  const maxPointsDiscountCents = Math.floor(afterCouponRegularCents * MAX_POINTS_RATIO);
  const safeAvailablePoints = Math.max(0, Math.floor(input.availablePoints));
  // 100 points = ¥1 = 100 cents => 1 point = 1 cent (floor to whole 100-point or 1-cent granularity)
  // Per spec: 100 积分 = ¥1，向下取整保留到分
  const pointsDiscountCents = input.usePoints
    ? Math.min(safeAvailablePoints, maxPointsDiscountCents)
    : 0;
  const pointsUsed = pointsDiscountCents;

  const goodsPayableAfterPoints = Math.max(0, afterCouponCents - pointsDiscountCents);

  // Step 5: Shipping & Free-shipping coupon
  let shippingFeeCents = 0;
  let shippingDiscountCents = 0;
  if (input.fulfillment === 'express') {
    const rawShipping = goodsPayableAfterPoints >= freeShipThreshold ? 0 : baseShipping;
    if (rawShipping > 0 && input.useFreeShippingCoupon) {
      shippingDiscountCents = rawShipping;
      shippingFeeCents = 0;
    } else {
      shippingFeeCents = rawShipping;
    }
  }

  // Step 6: Hard floor >= ¥0.01 (1 cent)
  const rawPayable = goodsPayableAfterPoints + shippingFeeCents;
  const floorTriggered = rawPayable < MIN_PAYABLE_FLOOR_CENTS;
  const finalPayableCents = floorTriggered ? MIN_PAYABLE_FLOOR_CENTS : rawPayable;

  // Commissionable base: only non-flash goods actually paid (excluding shipping, coupon, points)
  const regularNetCents = Math.max(0, afterCouponRegularCents - pointsDiscountCents);
  const commissionableBaseCents = Math.min(regularNetCents, finalPayableCents);

  const rawShippingBeforeCoupon =
    input.fulfillment === 'express' && goodsPayableAfterPoints < freeShipThreshold ? baseShipping : 0;
  const totalSavedCents = Math.max(
    0,
    originalSubtotalCents + rawShippingBeforeCoupon - finalPayableCents,
  );

  const steps: PricingStep[] = [
    {
      step: 1,
      label: '商品原价 / 限时活动价',
      deltaCents: -flashDiscountCents,
      note: flashDiscountCents > 0 ? '含限时特惠品（不叠会员折/券/积分）' : '按商品标准零售价起算',
    },
    {
      step: 2,
      label: `会员等级折扣（Lv.${tier.level} ${tier.name} · ${tier.discountLabel}）`,
      deltaCents: -memberDiscountCents,
      note: tier.discountRate < 1 ? '仅作用于非秒杀正价茶品' : '初见茶客享原价购茶',
    },
    {
      step: 3,
      label: appliedCouponName ? `主优惠券（${appliedCouponName}）` : '主优惠券（满减/折扣二选一互斥）',
      deltaCents: -couponDiscountCents,
      note: couponRejectReason ?? (appliedCouponName ? '已自动互斥锁定另一类商品券' : '未选用商品券'),
    },
    {
      step: 4,
      label: '积分抵现（上限 30%）',
      deltaCents: -pointsDiscountCents,
      note:
        pointsDiscountCents > 0
          ? `消耗 ${pointsUsed} 积分（本单封顶 ¥${(maxPointsDiscountCents / 100).toFixed(2)}）`
          : `本单最高可用积分抵 ¥${(maxPointsDiscountCents / 100).toFixed(2)}`,
    },
    {
      step: 5,
      label: input.fulfillment === 'pickup' ? '门店自提运费' : '快递运费与免邮券',
      deltaCents: shippingFeeCents,
      note:
        input.fulfillment === 'pickup'
          ? '双店自提吧台免收运费'
          : shippingDiscountCents > 0
            ? '已用免邮券抵扣 ¥10.00 运费'
            : shippingFeeCents === 0
              ? '已达满 ¥128 包邮门槛'
              : '未满 ¥128 需基础运费 ¥10.00',
    },
    {
      step: 6,
      label: '最终实付（¥0.01 资损封底校验）',
      deltaCents: finalPayableCents,
      note: floorTriggered ? '已触发 ¥0.01 最低实付底线保护' : '实付校验通过，前后端口径一致',
    },
  ];

  return {
    originalSubtotalCents,
    flashDiscountCents,
    afterFlashCents,
    memberDiscountCents,
    afterMemberCents,
    couponDiscountCents,
    appliedCouponId,
    appliedCouponName,
    couponRejectReason,
    recommendedCouponId,
    recommendedCouponSavingCents,
    afterCouponCents,
    pointsUsed,
    pointsDiscountCents,
    maxPointsDiscountCents,
    shippingFeeCents,
    shippingDiscountCents,
    finalPayableCents,
    totalSavedCents,
    commissionableBaseCents,
    floorTriggered,
    steps,
  };
}
