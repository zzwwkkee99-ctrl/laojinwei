import React, { useEffect, useState } from 'react';
import { Award, ChevronRight, Coins, Gift, ShieldCheck, Ticket, Wallet } from 'lucide-react';
import {
  formatYuan,
  wxApi,
  type MemberLedgerEntry,
  type PointsGift,
  type RechargeTier,
} from '@/lib/api';
import { MEMBER_BENEFITS, MEMBER_TIERS, resolveMemberTier } from '@shared/domain/rules';
import { EmptyState, InlineAlert } from '@/components/UiStates';
import type { UserProfile } from '@shared/domain/types';

interface WeChatMemberProps {
  user: UserProfile;
  onUserUpdated: (user: UserProfile) => void;
  onOpenAmbassador: () => void;
  onOpenCoupons: () => void;
}

const TIER_CARD_STYLE: Record<string, string> = {
  paper:
    'bg-gradient-to-br from-[#FAF8F2] via-[#F2ECE0] to-[#E6DEC9] text-[#162B25] border-[#D8D0BE]',
  jade: 'bg-gradient-to-br from-[#25604D] via-[#1C4D3D] to-[#13382C] text-[#F8F6F1] border-[#25604D]',
  ink: 'bg-gradient-to-br from-[#192E28] via-[#12221D] to-[#0B1512] text-[#F8F6F1] border-[#243D36]',
  gold: 'bg-gradient-to-br from-[#2B2214] via-[#4F3C1E] to-[#1F170D] text-[#F8F2E4] border-[#A98140]',
};

export function WeChatMember({
  user,
  onUserUpdated,
  onOpenAmbassador,
  onOpenCoupons,
}: WeChatMemberProps) {
  const [rechargeTiers, setRechargeTiers] = useState<RechargeTier[]>([]);
  const [pointsGifts, setPointsGifts] = useState<PointsGift[]>([]);
  const [ledger, setLedger] = useState<MemberLedgerEntry[]>([]);
  const [busy, setBusy] = useState(false);
  const [feedback, setFeedback] = useState<{ type: 'ok' | 'err'; text: string } | null>(null);

  const loadProfile = async () => {
    try {
      const res = await wxApi.memberProfile();
      onUserUpdated(res.user);
      setRechargeTiers(res.rechargeTiers);
      setPointsGifts(res.pointsGifts);
      setLedger(res.ledger);
    } catch {
      // ignore
    }
  };

  useEffect(() => {
    loadProfile();
  }, [user.id]);

  const tier = resolveMemberTier(user.growthValue);
  const nextTier = MEMBER_TIERS.find((t) => t.level === tier.level + 1);
  const pct = nextTier
    ? Math.min(
        100,
        Math.round(
          ((user.growthValue - tier.minGrowth) /
            Math.max(1, nextTier.minGrowth - tier.minGrowth)) *
            100,
        ),
      )
    : 100;

  const handleRecharge = async (tierId: string) => {
    setBusy(true);
    setFeedback(null);
    try {
      const res = await wxApi.recharge(tierId);
      onUserUpdated(res.user);
      setFeedback({
        type: 'ok',
        text: `储值成功！本金与赠金已分账入户（按章程充值瞬时成长值 +0，实际消费时入账）${
          res.giftCouponName ? `，另赠「${res.giftCouponName}」1 张` : ''
        }。`,
      });
      await loadProfile();
    } catch (err) {
      setFeedback({ type: 'err', text: (err as Error).message });
    } finally {
      setBusy(false);
    }
  };

  const handleRedeem = async (giftId: string) => {
    setBusy(true);
    setFeedback(null);
    try {
      const res = await wxApi.redeemGift(giftId, 'wudadao');
      onUserUpdated(res.user);
      setFeedback({
        type: 'ok',
        text: `积分兑礼成功！单号 ${res.orderNo}，五大道门店核销码 ${res.verifyCode}。`,
      });
      await loadProfile();
    } catch (err) {
      setFeedback({ type: 'err', text: (err as Error).message });
    } finally {
      setBusy(false);
    }
  };

  const isLightCard = tier.theme === 'paper';

  return (
    <div className="space-y-4 pb-8">
      {/* 4-Tier Lacquer / Metallic Heritage Member Card */}
      <div
        className={`relative overflow-hidden rounded-2xl p-5 border shadow-[0_10px_28px_rgba(22,43,37,0.16)] ${TIER_CARD_STYLE[tier.theme]}`}
      >
        {/* Subtle Specular Sheen */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-12 -right-12 w-40 h-40 rounded-full bg-white/10 blur-2xl"
        />

        <div className="relative flex items-start justify-between gap-2">
          <div>
            <div className="text-[11px] font-medium tracking-wider opacity-80">
              老津衛 · 津韵会员尊享卡
            </div>
            <div className="font-heritage text-2xl font-bold mt-1 tracking-wide">
              Lv.{tier.level} {tier.name}
            </div>
            <div className="text-xs opacity-85 mt-0.5">
              {user.name} · {tier.discountLabel}
            </div>
          </div>
          <span
            className={`w-10 h-10 rounded-full flex items-center justify-center shrink-0 ${
              isLightCard ? 'bg-[#162B25]/8 text-[#A98140]' : 'bg-white/10 text-[#DFC799]'
            }`}
          >
            <Award className="w-5 h-5" />
          </span>
        </div>

        {/* Growth Value Progress */}
        <div className="relative mt-5 space-y-1.5">
          <div className="flex items-center justify-between text-[11px] tabular-nums">
            <span className="font-medium">成长值 {user.growthValue}</span>
            <span className="opacity-85">
              {nextTier
                ? `距 Lv.${nextTier.level} ${nextTier.name} 还差 ${Math.max(0, nextTier.minGrowth - user.growthValue)}`
                : '已达最高殿堂等级'}
            </span>
          </div>
          <div
            className={`h-1.5 rounded-full overflow-hidden ${
              isLightCard ? 'bg-black/10' : 'bg-white/18'
            }`}
          >
            <div
              className={`h-full rounded-full transition-all ${
                isLightCard ? 'bg-[#25604D]' : 'bg-[#DFC799]'
              }`}
              style={{ width: `${pct}%` }}
            />
          </div>
        </div>

        {/* Double-Entry Stored Value + Points Strip */}
        <div
          className={`relative grid grid-cols-3 gap-2 mt-4 pt-3.5 border-t text-xs ${
            isLightCard ? 'border-black/10' : 'border-white/15'
          }`}
        >
          <div>
            <div className="text-[10px] opacity-75">实付本金</div>
            <div className="font-bold text-sm tabular-nums mt-0.5">
              {formatYuan(user.principalCents)}
            </div>
          </div>
          <div>
            <div className="text-[10px] opacity-75">赠送余额</div>
            <div className="font-bold text-sm tabular-nums mt-0.5">
              {formatYuan(user.bonusCents)}
            </div>
          </div>
          <div>
            <div className="text-[10px] opacity-75">可用积分</div>
            <div className="font-bold text-sm tabular-nums mt-0.5">{user.points} 分</div>
          </div>
        </div>
      </div>

      {/* Quick Portals to Coupons & Ambassador */}
      <div className="grid grid-cols-2 gap-2.5">
        <button
          type="button"
          onClick={onOpenCoupons}
          className="card-boutique rounded-2xl px-3.5 py-3 text-left hover:border-[#25604D]/60 flex items-center justify-between gap-2 press-tactile"
        >
          <div className="min-w-0">
            <div className="flex items-center gap-1.5 text-xs font-semibold text-[#162B25]">
              <Ticket className="w-3.5 h-3.5 text-[#A83B2E] shrink-0" />
              <span className="truncate">领券与算价器</span>
            </div>
            <div className="text-[10px] text-[#5A6A63] mt-0.5">6 大券种 · 互斥试算</div>
          </div>
          <ChevronRight className="w-3.5 h-3.5 text-[#5A6A63] shrink-0" />
        </button>

        <button
          type="button"
          onClick={onOpenAmbassador}
          className="card-boutique rounded-2xl px-3.5 py-3 text-left hover:border-[#A98140]/60 flex items-center justify-between gap-2 press-tactile"
        >
          <div className="min-w-0">
            <div className="flex items-center gap-1.5 text-xs font-semibold text-[#162B25]">
              <Award className="w-3.5 h-3.5 text-[#A98140] shrink-0" />
              <span className="truncate">津卫茶使中心</span>
            </div>
            <div className="text-[10px] text-[#5A6A63] mt-0.5">
              {user.isAmbassador ? '查看佣金与太阳码' : '0门槛合规开通'}
            </div>
          </div>
          <ChevronRight className="w-3.5 h-3.5 text-[#5A6A63] shrink-0" />
        </button>
      </div>

      {feedback && (
        <InlineAlert
          type={feedback.type}
          text={feedback.text}
          onDismiss={() => setFeedback(null)}
        />
      )}

      {/* Unlocked Benefits Grid */}
      <section className="card-boutique rounded-2xl p-4 space-y-3">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-1.5 text-xs font-semibold text-[#162B25]">
            <ShieldCheck className="w-4 h-4 text-[#25604D]" />
            <span>已解锁会员权益</span>
          </div>
          <span className="text-[11px] font-medium text-[#25604D] tabular-nums">
            雅间 {(tier.teahouseDiscount * 10).toFixed(1)} 折
          </span>
        </div>
        <div className="grid grid-cols-2 gap-2 text-[11px]">
          {tier.unlockedBenefits.map((bid) => {
            const def = MEMBER_BENEFITS.find((m) => m.id === bid);
            return (
              <div
                key={bid}
                className="bg-[#FAF8F4] border border-[#EAE6DC] rounded-xl px-3 py-2 text-[#162B25]"
              >
                <div className="font-semibold">{def ? def.title : bid}</div>
                {def && <div className="text-[10px] text-[#5A6A63] mt-0.5">{def.desc}</div>}
              </div>
            );
          })}
        </div>
      </section>

      {/* Tiered Stored Value Recharge */}
      <section className="card-boutique rounded-2xl p-4 space-y-3">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-1.5 text-xs font-semibold text-[#162B25]">
            <Wallet className="w-4 h-4 text-[#A98140]" />
            <span>阶梯储值有礼（封顶 ¥5,000）</span>
          </div>
          <span className="text-[10px] font-medium text-[#A83B2E]">充值不计成长值</span>
        </div>
        <div className="space-y-2">
          {rechargeTiers.map((rt) => (
            <div
              key={rt.id}
              className="flex items-center justify-between gap-2 border border-[#EAE6DC] bg-[#FAF8F4] rounded-xl px-3.5 py-2.5"
            >
              <div className="min-w-0">
                <div className="text-xs font-semibold text-[#162B25]">{rt.label}</div>
                <div className="text-[10px] text-[#5A6A63] mt-0.5 tabular-nums">
                  本金 {formatYuan(rt.principalCents)} + 赠金 {formatYuan(rt.bonusCents)} 分账入户
                </div>
              </div>
              <button
                type="button"
                disabled={busy}
                onClick={() => handleRecharge(rt.id)}
                className="px-3.5 py-2 rounded-lg bg-[#162B25] text-[#F8F6F1] text-xs font-semibold hover:bg-[#25604D] disabled:opacity-40 shrink-0 press-tactile"
              >
                立即储值
              </button>
            </div>
          ))}
        </div>
      </section>

      {/* Points Gift Redemption */}
      <section className="card-boutique rounded-2xl p-4 space-y-3">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-1.5 text-xs font-semibold text-[#162B25]">
            <Gift className="w-4 h-4 text-[#25604D]" />
            <span>积分兑礼</span>
          </div>
          <span className="text-[10px] text-[#5A6A63]">纯积分兑换不产生分销佣金</span>
        </div>
        <div className="space-y-2">
          {pointsGifts.map((g) => (
            <div
              key={g.id}
              className="flex items-center justify-between gap-2 border border-[#EAE6DC] bg-[#FAF8F4] rounded-xl px-3.5 py-2.5"
            >
              <div className="min-w-0">
                <div className="text-xs font-semibold text-[#162B25]">{g.name}</div>
                <div className="text-[10px] text-[#5A6A63] mt-0.5">{g.desc}</div>
              </div>
              <button
                type="button"
                disabled={busy || user.points < g.points}
                onClick={() => handleRedeem(g.id)}
                className="px-3 py-1.5 rounded-lg bg-[#EAF2EE] text-[#162B25] text-xs font-semibold tabular-nums hover:bg-[#dce9e2] disabled:opacity-40 shrink-0 press-tactile"
              >
                {g.points} 分兑
              </button>
            </div>
          ))}
        </div>
      </section>

      {/* Double-Entry Principal / Bonus & Growth Ledger */}
      <section className="card-boutique rounded-2xl p-4 space-y-2.5">
        <div className="flex items-center gap-1.5 text-xs font-semibold text-[#162B25]">
          <Coins className="w-4 h-4 text-[#A98140]" />
          <span>本金 / 赠金 / 成长值复式账本</span>
        </div>
        {ledger.length === 0 ? (
          <EmptyState
            title="暂无账务流水"
            description="完成消费、核销、储值或兑礼后，所有复式账本变动将在此留痕。"
          />
        ) : (
          <div className="divide-y divide-[#EAE6DC]">
            {ledger.slice(0, 8).map((row) => (
              <div key={row.id} className="py-2.5 text-xs space-y-1">
                <div className="font-medium text-[#162B25] line-clamp-1">{row.note}</div>
                <div className="flex flex-wrap items-center gap-2.5 text-[10px] font-mono text-[#5A6A63] tabular-nums">
                  {row.growthDelta !== 0 && (
                    <span className={row.growthDelta > 0 ? 'text-[#25604D] font-semibold' : 'text-[#A83B2E] font-semibold'}>
                      成长值 {row.growthDelta > 0 ? `+${row.growthDelta}` : row.growthDelta}
                    </span>
                  )}
                  {row.pointsDelta !== 0 && (
                    <span>积分 {row.pointsDelta > 0 ? `+${row.pointsDelta}` : row.pointsDelta}</span>
                  )}
                  {row.principalDeltaCents !== 0 && (
                    <span>
                      本金 {row.principalDeltaCents > 0 ? '+' : ''}
                      {formatYuan(row.principalDeltaCents)}
                    </span>
                  )}
                  {row.bonusDeltaCents !== 0 && (
                    <span>
                      赠金 {row.bonusDeltaCents > 0 ? '+' : ''}
                      {formatYuan(row.bonusDeltaCents)}
                    </span>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
