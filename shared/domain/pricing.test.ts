import test from 'node:test';
import assert from 'node:assert/strict';
import { calculateOrderPricing } from './pricing';

test('6-step pricing calculates member discount, fullcut coupon, 30% points cap, and free shipping cleanly in integer cents', () => {
  const res = calculateOrderPricing({
    items: [
      {
        productId: 'zhigu',
        name: '直沽香针礼盒',
        unitPriceCents: 29800,
        flashPriceCents: null,
        isFlashSale: false,
        quantity: 1,
        commissionRate: 0.15,
      },
      {
        productId: 'mantianxing',
        name: '满天星高碎',
        unitPriceCents: 5800,
        flashPriceCents: null,
        isFlashSale: false,
        quantity: 1,
        commissionRate: 0.12,
      },
    ],
    memberLevel: 3, // Lv.3 92折
    fulfillment: 'express',
    selectedMainCoupon: {
      id: 'vip299',
      name: '满299减50',
      type: 'fullcut',
      valueCents: 5000,
      discountRate: null,
      minSpendCents: 29900,
      targetProductId: null,
    },
    useFreeShippingCoupon: false,
    usePoints: true,
    availablePoints: 50000, // Huge points balance should still be capped at 30%
  });

  assert.equal(res.originalSubtotalCents, 35600);
  // 29800 * 0.92 = 27416; 5800 * 0.92 = 5336; total = 32752
  assert.equal(res.afterMemberCents, 32752);
  assert.equal(res.couponDiscountCents, 5000);
  assert.equal(res.afterCouponCents, 27752);
  // 30% of 27752 = floor(8325.6) = 8325 cents
  assert.equal(res.maxPointsDiscountCents, 8325);
  assert.equal(res.pointsDiscountCents, 8325);
  assert.equal(res.shippingFeeCents, 0); // >= ¥128 free shipping
  assert.equal(res.finalPayableCents, 27752 - 8325);
  assert.equal(res.floorTriggered, false);
});

test('flash sale items are strictly excluded from member discount, coupons, points, and commission base', () => {
  const res = calculateOrderPricing({
    items: [
      {
        productId: 'qiri',
        name: '一周茶饮7日装',
        unitPriceCents: 6800,
        flashPriceCents: 5800,
        isFlashSale: true,
        quantity: 1,
        commissionRate: 0.12,
      },
    ],
    memberLevel: 4, // 88折 should NOT apply
    fulfillment: 'pickup',
    selectedMainCoupon: {
      id: 'new99',
      name: '满50减20',
      type: 'fullcut',
      valueCents: 2000,
      discountRate: null,
      minSpendCents: 5000,
      targetProductId: null,
    },
    useFreeShippingCoupon: false,
    usePoints: true,
    availablePoints: 5000,
  });

  assert.equal(res.afterFlashCents, 5800);
  assert.equal(res.memberDiscountCents, 0);
  assert.equal(res.couponDiscountCents, 0);
  assert.ok(res.couponRejectReason?.includes('秒杀'));
  assert.equal(res.pointsDiscountCents, 0);
  assert.equal(res.finalPayableCents, 5800);
  assert.equal(res.commissionableBaseCents, 0);
});

test('extreme discount enforces hard ¥0.01 floor to prevent zero-yuan loss', () => {
  const res = calculateOrderPricing({
    items: [
      {
        productId: 'chuantong',
        name: '传统津味高碎',
        unitPriceCents: 3800,
        flashPriceCents: null,
        isFlashSale: false,
        quantity: 1,
        commissionRate: 0.1,
      },
    ],
    memberLevel: 1,
    fulfillment: 'pickup',
    selectedMainCoupon: {
      id: 'huge',
      name: '满1减50',
      type: 'fullcut',
      valueCents: 5000,
      discountRate: null,
      minSpendCents: 100,
      targetProductId: null,
    },
    useFreeShippingCoupon: false,
    usePoints: false,
    availablePoints: 0,
  });

  assert.equal(res.finalPayableCents, 1);
  assert.equal(res.floorTriggered, true);
});

test('auto-recommends optimal coupon between discount and fullcut', () => {
  const res = calculateOrderPricing({
    items: [
      {
        productId: 'zhigu',
        name: '直沽香针礼盒',
        unitPriceCents: 29800,
        flashPriceCents: null,
        isFlashSale: false,
        quantity: 1,
        commissionRate: 0.15,
      },
    ],
    memberLevel: 1,
    fulfillment: 'pickup',
    selectedMainCoupon: {
      id: 'zhigu88',
      name: '直沽香针88折',
      type: 'discount',
      valueCents: 0,
      discountRate: 0.88,
      minSpendCents: 0,
      targetProductId: 'zhigu',
    },
    availableMainCoupons: [
      {
        id: 'zhigu88',
        name: '直沽香针88折',
        type: 'discount',
        valueCents: 0,
        discountRate: 0.88,
        minSpendCents: 0,
        targetProductId: 'zhigu',
      },
      {
        id: 'vip299',
        name: '满250减50',
        type: 'fullcut',
        valueCents: 5000,
        discountRate: null,
        minSpendCents: 25000,
        targetProductId: null,
      },
    ],
    useFreeShippingCoupon: false,
    usePoints: false,
    availablePoints: 0,
  });

  // 298 * 12% = 35.76 vs fullcut 50.00 -> vip299 saves more!
  assert.equal(res.recommendedCouponId, 'vip299');
  assert.equal(res.recommendedCouponSavingCents, 5000);
});
