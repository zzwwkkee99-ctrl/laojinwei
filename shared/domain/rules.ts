import type { MemberTierDef } from './types';

export const MEMBER_TIERS: MemberTierDef[] = [
  {
    level: 1,
    name: '初见茶客',
    minGrowth: 0,
    nextGrowth: 500,
    discountRate: 1.0,
    discountLabel: '原价购茶',
    teahouseDiscount: 1.0,
    theme: 'paper',
    unlockedBenefits: ['signup', 'points', 'care'],
  },
  {
    level: 2,
    name: '津门雅士',
    minGrowth: 500,
    nextGrowth: 2000,
    discountRate: 0.95,
    discountLabel: '95折购茶',
    teahouseDiscount: 0.95,
    theme: 'jade',
    unlockedBenefits: ['signup', 'points', 'care', 'birthday', 'freeship'],
  },
  {
    level: 3,
    name: '窨香知音',
    minGrowth: 2000,
    nextGrowth: 6000,
    discountRate: 0.92,
    discountLabel: '92折购茶',
    teahouseDiscount: 0.9,
    theme: 'ink',
    unlockedBenefits: ['signup', 'points', 'care', 'birthday', 'freeship', 'room90', 'newfirst'],
  },
  {
    level: 4,
    name: '津卫茶主',
    minGrowth: 6000,
    nextGrowth: 6000,
    discountRate: 0.88,
    discountLabel: '88折购茶',
    teahouseDiscount: 0.9,
    theme: 'gold',
    unlockedBenefits: [
      'signup',
      'points',
      'care',
      'birthday',
      'freeship',
      'room90',
      'newfirst',
      'priority',
    ],
  },
];

export const MEMBER_BENEFITS = [
  { id: 'signup', icon: '茶', title: '入会礼券', req: 'Lv.1+', desc: '新人满99减20' },
  { id: 'points', icon: '分', title: '消费攒积分', req: 'Lv.1+', desc: '实付1元=1分' },
  { id: 'care', icon: '品', title: '免费品茗', req: 'Lv.1+', desc: '进店试饮高碎' },
  { id: 'birthday', icon: '寿', title: '生日双倍积分', req: 'Lv.2+', desc: '生辰月2倍积分' },
  { id: 'freeship', icon: '邮', title: '免邮券', req: 'Lv.2+', desc: '每月领1张包邮' },
  { id: 'room90', icon: '雅', title: '茶社9折', req: 'Lv.3+', desc: '雅间茶资9折' },
  { id: 'newfirst', icon: '新', title: '新品优先购', req: 'Lv.3+', desc: '新茶提前48h抢' },
  { id: 'priority', icon: '尊', title: '非遗雅集特邀', req: 'Lv.4', desc: '张津生茶会席位' },
];

export const MAX_STORED_VALUE_CENTS = 500000; // Single-purpose prepaid card cap <= ¥5,000
export const MAX_DISTRIBUTION_DEPTH = 2; // Strictly 2 tiers max (Direct + Team Mgmt)
export const TIER2_MANAGEMENT_RATE = 0.03; // 3% team management award
export const MIN_WITHDRAW_CENTS = 1000; // ¥10.00 minimum withdrawal

export function resolveMemberTier(growthValue: number): MemberTierDef {
  const safe = Math.max(0, Math.floor(growthValue));
  for (let i = MEMBER_TIERS.length - 1; i >= 0; i--) {
    if (safe >= MEMBER_TIERS[i].minGrowth) {
      return MEMBER_TIERS[i];
    }
  }
  return MEMBER_TIERS[0];
}

export function getMemberTierByLevel(level: 1 | 2 | 3 | 4): MemberTierDef {
  return MEMBER_TIERS.find((t) => t.level === level) ?? MEMBER_TIERS[0];
}

/**
 * Compute proportional deduction from principal & bonus stored-value accounts.
 * Preserves the real-paid ratio so growth value & commission ONLY count real principal spent.
 */
export function splitStoredValueSpend(
  principalCents: number,
  bonusCents: number,
  spendCents: number,
): { ok: boolean; deductPrincipal: number; deductBonus: number; error?: string } {
  const total = principalCents + bonusCents;
  if (spendCents <= 0) {
    return { ok: true, deductPrincipal: 0, deductBonus: 0 };
  }
  if (total < spendCents) {
    return { ok: false, deductPrincipal: 0, deductBonus: 0, error: '储值卡余额不足' };
  }
  if (bonusCents === 0) {
    return { ok: true, deductPrincipal: spendCents, deductBonus: 0 };
  }
  if (principalCents === 0) {
    return { ok: true, deductPrincipal: 0, deductBonus: spendCents };
  }
  const deductPrincipal = Math.min(
    principalCents,
    Math.round((spendCents * principalCents) / total),
  );
  const deductBonus = Math.min(bonusCents, spendCents - deductPrincipal);
  const remainder = spendCents - deductPrincipal - deductBonus;
  return {
    ok: true,
    deductPrincipal: deductPrincipal + remainder,
    deductBonus,
  };
}

/**
 * Recharge compliance check:
 * - Balance after recharge must not exceed ¥5,000.
 * - Recharge NEVER grants growthValue immediately (anti-gaming rule).
 */
export function validateStoredValueRecharge(
  currentPrincipalCents: number,
  currentBonusCents: number,
  addPrincipalCents: number,
  addBonusCents: number,
): { ok: boolean; error?: string; growthDelta: 0 } {
  if (addPrincipalCents <= 0) {
    return { ok: false, error: '充值金额必须大于 0', growthDelta: 0 };
  }
  const nextBalance = currentPrincipalCents + currentBonusCents + addPrincipalCents + addBonusCents;
  if (nextBalance > MAX_STORED_VALUE_CENTS) {
    return {
      ok: false,
      error: '依据单用途商业预付卡合规要求，记名储值账户余额上限为 ¥5,000',
      growthDelta: 0,
    };
  }
  return { ok: true, growthDelta: 0 };
}

/**
 * Actual paid spend grants 1 growth & 1 point per ¥1 (100 cents) of real cash + principal spent.
 * Bonus spend never grants growth value.
 */
export function calculateSpendRewards(realPaidCents: number): { growthDelta: number; pointsDelta: number } {
  const yuan = Math.floor(Math.max(0, realPaidCents) / 100);
  return { growthDelta: yuan, pointsDelta: yuan };
}

/**
 * Refund clawback: deducts earned growth & points (allows negative points ledger if already spent).
 */
export function calculateRefundClawback(
  currentGrowth: number,
  currentPoints: number,
  refundRealPaidCents: number,
): { nextGrowth: number; nextPoints: number; nextLevel: 1 | 2 | 3 | 4; negativePointsRecorded: boolean } {
  const clawback = Math.floor(Math.max(0, refundRealPaidCents) / 100);
  const nextGrowth = Math.max(0, currentGrowth - clawback);
  const nextPoints = currentPoints - clawback; // Intentionally allows negative balance per spec
  const nextLevel = resolveMemberTier(nextGrowth).level;
  return {
    nextGrowth,
    nextPoints,
    nextLevel,
    negativePointsRecorded: nextPoints < 0,
  };
}

/**
 * Teahouse cancellation tiered refund rule:
 * - > 2 hours before start: 100% refund
 * - <= 2 hours before start: 50% deposit kept, 50% refunded
 */
export function calculateTeahouseCancelRefund(
  totalPaidCents: number,
  minutesBeforeStart: number,
  managerOverride = false,
): { refundCents: number; retainedCents: number; ruleApplied: string } {
  if (managerOverride) {
    return {
      refundCents: totalPaidCents,
      retainedCents: 0,
      ruleApplied: '门店特批全额免责退改',
    };
  }
  if (minutesBeforeStart >= 120) {
    return {
      refundCents: totalPaidCents,
      retainedCents: 0,
      ruleApplied: '开场前 ≥2 小时自助取消 · 100% 原路全额退款',
    };
  }
  const refundCents = Math.floor(totalPaidCents * 0.5);
  return {
    refundCents,
    retainedCents: totalPaidCents - refundCents,
    ruleApplied: '开场前 2 小时内取消 · 扣除 50% 空房留位损耗',
  };
}

/**
 * Teahouse no-show strike tracker: 3 strikes trigger 7-day booking freeze.
 */
export function applyNoShowStrike(
  currentNoShows: number,
  nowMs: number,
): { nextNoShows: number; frozenUntilIso: string | null; triggeredFreeze: boolean } {
  const nextNoShows = currentNoShows + 1;
  if (nextNoShows >= 3) {
    const freezeMs = nowMs + 7 * 24 * 60 * 60 * 1000;
    return {
      nextNoShows,
      frozenUntilIso: new Date(freezeMs).toISOString(),
      triggeredFreeze: true,
    };
  }
  return { nextNoShows, frozenUntilIso: null, triggeredFreeze: false };
}

/**
 * Strict 2-tier distribution commission computation.
 * - Never exceeds MAX_DISTRIBUTION_DEPTH = 2.
 * - Self-purchase yields 0 commission.
 * - Commission base = real cash + stored principal (never bonus/shipping/coupons/points).
 */
export function computeTwoTierCommissions(params: {
  buyerId: string;
  tier1AmbassadorId: string | null;
  tier2AmbassadorId: string | null;
  commissionableBaseCents: number;
  directRate: number;
}): Array<{ ambassadorId: string; tier: 1 | 2; rate: number; amountCents: number }> {
  const { buyerId, tier1AmbassadorId, tier2AmbassadorId, commissionableBaseCents, directRate } = params;
  if (commissionableBaseCents <= 0 || !tier1AmbassadorId) return [];
  if (tier1AmbassadorId === buyerId) return []; // Block self-purchase commission

  const safeDirectRate = Math.min(0.25, Math.max(0, directRate));
  const results: Array<{ ambassadorId: string; tier: 1 | 2; rate: number; amountCents: number }> = [];

  const tier1Amount = Math.floor(commissionableBaseCents * safeDirectRate);
  if (tier1Amount > 0) {
    results.push({
      ambassadorId: tier1AmbassadorId,
      tier: 1,
      rate: safeDirectRate,
      amountCents: tier1Amount,
    });
  }

  // Strictly cap at 2 tiers: tier2 gets 3% management award only if distinct from buyer and tier1
  if (
    tier2AmbassadorId &&
    tier2AmbassadorId !== buyerId &&
    tier2AmbassadorId !== tier1AmbassadorId &&
    results.length < MAX_DISTRIBUTION_DEPTH
  ) {
    const tier2Amount = Math.floor(commissionableBaseCents * TIER2_MANAGEMENT_RATE);
    if (tier2Amount > 0) {
      results.push({
        ambassadorId: tier2AmbassadorId,
        tier: 2,
        rate: TIER2_MANAGEMENT_RATE,
        amountCents: tier2Amount,
      });
    }
  }

  return results;
}

/**
 * Advertising Law & WeChat Distribution Compliance Content Filter.
 * Blocks prohibited medical efficacy claims and MLM phrasing.
 */
const PROHIBITED_TERMS = [
  '降三高',
  '抗癌',
  '防癌',
  '治病',
  '疗效',
  '降血压',
  '降血糖',
  '助眠治病',
  '根治',
  '躺赚',
  '暴富',
  '日入过千',
  '多级分销',
  '拉人头',
  '三级分销',
];

export function checkComplianceCopy(text: string): { ok: boolean; matchedTerms: string[] } {
  const matchedTerms = PROHIBITED_TERMS.filter((term) => text.includes(term));
  return { ok: matchedTerms.length === 0, matchedTerms };
}
