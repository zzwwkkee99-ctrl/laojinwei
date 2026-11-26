import test from 'node:test';
import assert from 'node:assert/strict';
import {
  applyNoShowStrike,
  calculateRefundClawback,
  calculateTeahouseCancelRefund,
  checkComplianceCopy,
  computeTwoTierCommissions,
  resolveMemberTier,
  splitStoredValueSpend,
  validateStoredValueRecharge,
} from './rules';

test('member recharge grants zero growth value and enforces ¥5,000 single-purpose prepaid cap', () => {
  const ok = validateStoredValueRecharge(100000, 15000, 100000, 15000);
  assert.equal(ok.ok, true);
  assert.equal(ok.growthDelta, 0);

  const overCap = validateStoredValueRecharge(450000, 30000, 50000, 6000);
  assert.equal(overCap.ok, false);
  assert.equal(overCap.growthDelta, 0);
});

test('stored-value spend splits proportionally between principal and bonus', () => {
  // ¥1000 principal + ¥150 bonus, spend ¥230 -> principal = 200, bonus = 30
  const split = splitStoredValueSpend(100000, 15000, 23000);
  assert.equal(split.ok, true);
  assert.equal(split.deductPrincipal, 20000);
  assert.equal(split.deductBonus, 3000);
});

test('refund clawback downgrades tier and records negative points if points were already spent', () => {
  assert.equal(resolveMemberTier(520).level, 2);
  const res = calculateRefundClawback(520, 30, 10000); // Refund ¥100 -> -100 growth & -100 pts
  assert.equal(res.nextGrowth, 420);
  assert.equal(res.nextLevel, 1);
  assert.equal(res.nextPoints, -70);
  assert.equal(res.negativePointsRecorded, true);
});

test('teahouse cancel refund enforces >2h 100% refund vs <=2h 50% retention and 3-strike 7d freeze', () => {
  const early = calculateTeahouseCancelRefund(12000, 180);
  assert.equal(early.refundCents, 12000);
  assert.equal(early.retainedCents, 0);

  const late = calculateTeahouseCancelRefund(12000, 60);
  assert.equal(late.refundCents, 6000);
  assert.equal(late.retainedCents, 6000);

  const strike3 = applyNoShowStrike(2, Date.UTC(2026, 10, 25, 10, 0, 0));
  assert.equal(strike3.nextNoShows, 3);
  assert.equal(strike3.triggeredFreeze, true);
  assert.ok(strike3.frozenUntilIso);
});

test('two-tier distribution strictly enforces max depth 2 and blocks self-purchase commission', () => {
  const selfBuy = computeTwoTierCommissions({
    buyerId: 'u-a',
    tier1AmbassadorId: 'u-a',
    tier2AmbassadorId: 'u-root',
    commissionableBaseCents: 29800,
    directRate: 0.15,
  });
  assert.equal(selfBuy.length, 0);

  const normal = computeTwoTierCommissions({
    buyerId: 'u-buyer',
    tier1AmbassadorId: 'u-tier1',
    tier2AmbassadorId: 'u-tier2',
    commissionableBaseCents: 20000,
    directRate: 0.15,
  });
  assert.equal(normal.length, 2);
  assert.equal(normal[0].amountCents, 3000); // 15%
  assert.equal(normal[1].amountCents, 600); // 3%
});

test('compliance filter blocks medical efficacy claims and MLM buzzwords', () => {
  const bad = checkComplianceCopy('老津卫花茶能够降三高、助眠治病，还能躺赚日入过千');
  assert.equal(bad.ok, false);
  assert.ok(bad.matchedTerms.includes('降三高'));
  assert.ok(bad.matchedTerms.includes('躺赚'));

  const good = checkComplianceCopy('张津生非遗拼配技艺，九窨二提，花香入骨、浓香杀口');
  assert.equal(good.ok, true);
});
