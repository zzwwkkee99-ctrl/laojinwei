import React, { useEffect, useState } from 'react';
import { Calculator, Ticket } from 'lucide-react';
import { formatYuan, wxApi, type WxBootstrapData } from '@/lib/api';
import { MEMBER_TIERS } from '@shared/domain/rules';
import { CardListSkeleton, EmptyState, InlineAlert } from '@/components/UiStates';
import type {
  CouponTemplate,
  PricingBreakdown,
  UserCoupon,
  UserProfile,
} from '@shared/domain/types';

interface WeChatCouponsProps {
  bootstrap: WxBootstrapData;
  user: UserProfile;
}

export function WeChatCoupons({ bootstrap, user }: WeChatCouponsProps) {
  const [templates, setTemplates] = useState<CouponTemplate[]>([]);
  const [myCoupons, setMyCoupons] = useState<UserCoupon[]>([]);
  const [loading, setLoading] = useState(true);
  const [feedback, setFeedback] = useState<{ type: 'ok' | 'err'; text: string } | null>(null);

  // Interactive 6-Step Pricing Mutex Calculator state
  const [calcProductId, setCalcProductId] = useState<string>('zhigu');
  const [calcLevel, setCalcLevel] = useState<1 | 2 | 3 | 4>(user.level);
  const [calcCouponTplId, setCalcCouponTplId] = useState<string>('gift300');
  const [calcUsePoints, setCalcUsePoints] = useState<boolean>(true);
  const [calcUseFreeShip, setCalcUseFreeShip] = useState<boolean>(false);
  const [breakdown, setBreakdown] = useState<PricingBreakdown | null>(null);

  const loadCoupons = async () => {
    setLoading(true);
    try {
      const res = await wxApi.listCoupons();
      setTemplates(res.templates);
      setMyCoupons(res.myCoupons);
    } catch {
      // ignore
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadCoupons();
  }, [user.id]);

  useEffect(() => {
    wxApi
      .pricingPreview({
        items: [{ productId: calcProductId, quantity: 1 }],
        fulfillment: 'express',
        overrideLevel: calcLevel,
        overrideCouponId: calcCouponTplId || null,
        useFreeShippingCoupon: calcUseFreeShip,
        usePoints: calcUsePoints,
        overridePoints: 2000,
      })
      .then((res) => setBreakdown(res.breakdown))
      .catch(() => setBreakdown(null));
  }, [calcProductId, calcLevel, calcCouponTplId, calcUsePoints, calcUseFreeShip]);

  const handleClaim = async (templateId: string) => {
    setFeedback(null);
    try {
      const res = await wxApi.claimCoupon(templateId);
      setFeedback({
        type: 'ok',
        text: `已成功领取「${res.name}」，结算时自动适用 6 步互斥规则。`,
      });
      await loadCoupons();
    } catch (err) {
      setFeedback({ type: 'err', text: (err as Error).message });
    }
  };

  const ownedTemplateIds = new Set(
    myCoupons.filter((c) => c.status === 'unused').map((c) => c.templateId),
  );

  return (
    <div className="space-y-4 pb-8">
      <div className="bg-gradient-to-br from-[#162B25] to-[#0E1C18] text-[#F8F6F1] rounded-2xl p-4 shadow-[0_6px_20px_rgba(22,43,37,0.16)] space-y-1.5">
        <div className="text-[11px] font-medium text-[#DFC799]">
          领券中心 · 6 大营销券种 + 实时防亏算价器
        </div>
        <h2 className="font-heritage text-lg font-bold">津韵礼券与互斥试算</h2>
        <p className="text-xs text-[#D5DDD9] leading-relaxed">
          秒杀品不叠加会员折扣/优惠券；满减券与折扣券严格二选一；积分抵现封顶 30%；兜底实付 ¥0.01。
        </p>
      </div>

      {feedback && (
        <InlineAlert
          type={feedback.type}
          text={feedback.text}
          onDismiss={() => setFeedback(null)}
        />
      )}

      {/* 6-Category Coupon Ticket Cards */}
      <section className="space-y-2.5">
        <div className="flex items-center justify-between px-0.5">
          <span className="font-heritage text-sm font-bold text-[#162B25] flex items-center gap-1.5">
            <Ticket className="w-4 h-4 text-[#A83B2E]" /> 可领礼券（{templates.length} 类）
          </span>
          <span className="text-[11px] text-[#5A6A63] tabular-nums">
            可用券：{myCoupons.filter((c) => c.status === 'unused').length} 张
          </span>
        </div>

        {loading && templates.length === 0 ? (
          <CardListSkeleton count={3} />
        ) : templates.length === 0 ? (
          <EmptyState title="暂无可领礼券" description="当前活动券批次已领完，请留意节气上新。" />
        ) : (
          <div className="space-y-2.5">
            {templates.map((tpl) => {
              const hasUnused = ownedTemplateIds.has(tpl.id);
              const stopped = tpl.status !== 'active';
              return (
                <div
                  key={tpl.id}
                  className="card-boutique rounded-2xl overflow-hidden flex items-stretch"
                >
                  {/* Ticket Left Value Stub */}
                  <div className="w-24 bg-[#FAF6EE] border-r border-dashed border-[#DFD5C2] px-2.5 py-3 flex flex-col items-center justify-center text-center shrink-0">
                    <span className="text-base font-bold text-[#A83B2E] tabular-nums leading-tight">
                      {tpl.type === 'discount' && tpl.discountRate
                        ? `${(tpl.discountRate * 10).toFixed(1)}折`
                        : tpl.type === 'shipping'
                          ? '免运费'
                          : tpl.type === 'experience'
                            ? '免费品茗'
                            : formatYuan(tpl.valueCents)}
                    </span>
                    <span className="text-[10px] text-[#5A6A63] mt-1 line-clamp-1">
                      {tpl.scopeLabel}
                    </span>
                  </div>

                  {/* Ticket Right Body */}
                  <div className="flex-1 min-w-0 px-3 py-3 flex items-center justify-between gap-2">
                    <div className="min-w-0">
                      <div className="text-xs font-bold text-[#162B25] truncate">{tpl.name}</div>
                      <div className="text-[11px] text-[#5A6A63] mt-0.5 line-clamp-1">
                        {tpl.condText}
                      </div>
                    </div>

                    {stopped ? (
                      <span className="text-[11px] font-medium text-[#A83B2E] shrink-0">
                        已熔断
                      </span>
                    ) : hasUnused ? (
                      <span className="text-[11px] text-[#25604D] font-semibold shrink-0">
                        已领取
                      </span>
                    ) : (
                      <button
                        type="button"
                        onClick={() => handleClaim(tpl.id)}
                        className="px-3 py-1.5 rounded-lg bg-[#162B25] text-[#F8F6F1] text-xs font-semibold shrink-0 hover:bg-[#25604D] press-tactile"
                      >
                        领取
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </section>

      {/* Interactive 6-Step Pricing Mutex Calculator */}
      <section className="card-boutique rounded-2xl p-4 space-y-3.5">
        <div className="flex items-center gap-1.5 font-heritage text-sm font-bold text-[#162B25]">
          <Calculator className="w-4 h-4 text-[#25604D]" />
          <span>6 步互斥算价交互试算器</span>
        </div>

        <div className="grid grid-cols-2 gap-2.5 text-xs">
          <div>
            <label className="block text-[11px] text-[#5A6A63] mb-1">试算茶品</label>
            <select
              value={calcProductId}
              onChange={(e) => setCalcProductId(e.target.value)}
              className="w-full rounded-xl border border-[#E5E0D5] bg-[#FAF8F4] px-2.5 py-2 text-xs text-[#162B25]"
            >
              {bootstrap.products.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.name} {p.isFlashSale ? '(秒杀互斥)' : ''}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-[11px] text-[#5A6A63] mb-1">模拟会员等级</label>
            <select
              value={calcLevel}
              onChange={(e) => setCalcLevel(Number(e.target.value) as 1 | 2 | 3 | 4)}
              className="w-full rounded-xl border border-[#E5E0D5] bg-[#FAF8F4] px-2.5 py-2 text-xs text-[#162B25]"
            >
              {MEMBER_TIERS.map((t) => (
                <option key={t.level} value={t.level}>
                  Lv.{t.level} {t.name} ({t.discountLabel})
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="text-xs">
          <label className="block text-[11px] text-[#5A6A63] mb-1">
            叠加单张主券（满减 / 折扣严格二选一）
          </label>
          <select
            value={calcCouponTplId}
            onChange={(e) => setCalcCouponTplId(e.target.value)}
            className="w-full rounded-xl border border-[#E5E0D5] bg-[#FAF8F4] px-2.5 py-2 text-xs text-[#162B25]"
          >
            <option value="">不使用主券</option>
            {templates
              .filter((t) => t.type === 'fullcut' || t.type === 'discount')
              .map((t) => (
                <option key={t.id} value={t.id}>
                  {t.name} ({t.condText})
                </option>
              ))}
          </select>
        </div>

        <div className="flex flex-wrap items-center gap-4 text-xs">
          <label className="inline-flex items-center gap-2">
            <input
              type="checkbox"
              checked={calcUsePoints}
              onChange={(e) => setCalcUsePoints(e.target.checked)}
              className="accent-[#25604D] w-4 h-4"
            />
            <span>模拟 2000 积分抵现</span>
          </label>
          <label className="inline-flex items-center gap-2">
            <input
              type="checkbox"
              checked={calcUseFreeShip}
              onChange={(e) => setCalcUseFreeShip(e.target.checked)}
              className="accent-[#25604D] w-4 h-4"
            />
            <span>叠加免邮券</span>
          </label>
        </div>

        {breakdown && (
          <div className="bg-[#FAF8F4] border border-[#EAE6DC] rounded-xl p-3.5 space-y-2 text-xs">
            {breakdown.steps.map((s) => (
              <div key={s.step} className="flex items-start justify-between gap-2">
                <div>
                  <span className="font-medium text-[#162B25]">
                    {s.step}. {s.label}
                  </span>
                  <div className="text-[10px] text-[#5A6A63]">{s.note}</div>
                </div>
                <span
                  className={`font-mono tabular-nums font-semibold shrink-0 ${
                    s.deltaCents < 0 ? 'text-[#25604D]' : 'text-[#162B25]'
                  }`}
                >
                  {s.deltaCents === 0
                    ? '¥0.00'
                    : s.deltaCents < 0
                      ? `-${formatYuan(Math.abs(s.deltaCents))}`
                      : `+${formatYuan(s.deltaCents)}`}
                </span>
              </div>
            ))}
            <div className="pt-2.5 border-t border-[#EAE6DC] flex items-center justify-between font-bold text-[#162B25]">
              <span>确定性引擎终算实付</span>
              <span className="text-base text-[#A83B2E] tabular-nums">
                {formatYuan(breakdown.finalPayableCents)}
              </span>
            </div>
          </div>
        )}
      </section>
    </div>
  );
}
