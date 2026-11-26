import React, { useEffect, useState } from 'react';
import { Award, Share2, ShieldCheck, Users, Wallet } from 'lucide-react';
import { formatYuan, wxApi, type AmbassadorOverview, type WxBootstrapData } from '@/lib/api';
import { wxBridge } from '@/lib/wxBridge';
import { SunCodePosterModal } from '@/components/BrandVisuals';
import { CardListSkeleton, EmptyState, InlineAlert } from '@/components/UiStates';
import type { ProductItem, UserProfile } from '@shared/domain/types';

interface WeChatAmbassadorProps {
  bootstrap: WxBootstrapData;
  user: UserProfile;
  onUserUpdated: (user: UserProfile) => void;
}

export function WeChatAmbassador({
  bootstrap,
  user,
  onUserUpdated,
}: WeChatAmbassadorProps) {
  const [overview, setOverview] = useState<AmbassadorOverview | null>(null);
  const [loading, setLoading] = useState(true);
  const [agreed, setAgreed] = useState(false);
  const [withdrawYuan, setWithdrawYuan] = useState('20');
  const [busy, setBusy] = useState(false);
  const [feedback, setFeedback] = useState<{ type: 'ok' | 'err'; text: string } | null>(null);
  const [poster, setPoster] = useState<{ product: ProductItem; scene: string } | null>(null);

  const loadOverview = async () => {
    setLoading(true);
    try {
      const res = await wxApi.ambassadorOverview();
      setOverview(res);
    } catch {
      // ignore
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadOverview();
  }, [user.id]);

  const handleJoin = async () => {
    setBusy(true);
    setFeedback(null);
    try {
      const res = await wxApi.joinAmbassador(agreed);
      onUserUpdated(res.user);
      setFeedback({
        type: 'ok',
        text: '恭喜成为老津衛「津卫茶使」，即刻可生成合规太阳码荐茶赚佣。',
      });
      await loadOverview();
    } catch (err) {
      setFeedback({ type: 'err', text: (err as Error).message });
    } finally {
      setBusy(false);
    }
  };

  const handleWithdraw = async () => {
    const cents = Math.round(Number(withdrawYuan) * 100);
    if (!Number.isFinite(cents) || cents < 1000) {
      setFeedback({ type: 'err', text: '单笔最低提现金额为 ¥10.00' });
      return;
    }
    setBusy(true);
    setFeedback(null);
    try {
      await wxApi.withdrawCommission(cents);
      setFeedback({
        type: 'ok',
        text: `已提交 ${formatYuan(cents)} 提现申请，总部审核后将通过微信商家转账到零钱发放。`,
      });
      await loadOverview();
    } catch (err) {
      setFeedback({ type: 'err', text: (err as Error).message });
    } finally {
      setBusy(false);
    }
  };

  const highCommProducts = bootstrap.products.filter((p) => p.commissionRate > 0);

  if (!user.isAmbassador) {
    return (
      <div className="space-y-4 pb-8">
        <div className="bg-gradient-to-br from-[#162B25] to-[#0D1A16] text-[#F8F6F1] rounded-2xl p-5 shadow-[0_8px_24px_rgba(22,43,37,0.18)] space-y-2">
          <div className="text-[11px] font-medium text-[#DFC799]">
            0 入门费 · 严守两级分销红线
          </div>
          <h2 className="font-heritage text-xl font-bold">加入老津衛「津卫茶使」</h2>
          <p className="text-xs text-[#D5DDD9] leading-6">
            无需囤货、不设门槛费，分享老津衛非遗茉莉花茶太阳码，好友首次扫码即锁定 30
            天归因保护期。一级直推享 8%–18% 商品返佣，二级育成享 3%
            管理津贴；严格屏蔽自买自佣与第三级链条，T+7 确认收货后自动解冻提现。
          </p>
        </div>

        {feedback && (
          <InlineAlert
            type={feedback.type}
            text={feedback.text}
            onDismiss={() => setFeedback(null)}
          />
        )}

        <div className="card-boutique rounded-2xl p-4 space-y-3.5 text-xs">
          <div className="flex items-start gap-2.5 text-[#162B25]">
            <ShieldCheck className="w-4 h-4 text-[#25604D] shrink-0 mt-0.5" />
            <div className="leading-relaxed">
              <strong>合规边界承诺：</strong>
              严禁夸大茶叶医疗疗效、严禁诱导拉人头或虚构高额静态收益；若订单 7
              日内发生退款，对应冻结佣金将自动回滚扣回。
            </div>
          </div>
          <label className="flex items-center gap-2.5 pt-3 border-t border-[#EAE6DC]">
            <input
              type="checkbox"
              checked={agreed}
              onChange={(e) => setAgreed(e.target.checked)}
              className="accent-[#25604D] w-4 h-4"
            />
            <span>我已阅读并同意《老津衛津卫茶使合规推广协议》</span>
          </label>
          <button
            type="button"
            disabled={busy}
            onClick={handleJoin}
            className="w-full min-h-[46px] rounded-xl bg-[#162B25] text-[#F8F6F1] text-sm font-semibold hover:bg-[#25604D] disabled:opacity-50 press-tactile"
          >
            {busy ? '开通中...' : '免费开通津卫茶使资格'}
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-4 pb-8">
      {/* Commission Summary Card */}
      <div className="relative overflow-hidden bg-gradient-to-br from-[#162B25] via-[#12241E] to-[#0B1612] text-[#F8F6F1] rounded-2xl p-5 shadow-[0_10px_28px_rgba(22,43,37,0.18)] space-y-4">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-10 -right-10 w-36 h-36 rounded-full bg-[#A98140]/20 blur-2xl"
        />
        <div className="relative flex items-center justify-between">
          <div>
            <div className="text-[11px] font-medium text-[#DFC799]">
              津卫茶使 · 合规二级推广中心
            </div>
            <div className="font-heritage text-lg font-bold mt-0.5">{user.name}</div>
          </div>
          <span className="w-10 h-10 rounded-full bg-white/10 text-[#DFC799] flex items-center justify-center">
            <Award className="w-5 h-5" />
          </span>
        </div>

        <div className="relative grid grid-cols-3 gap-2 pt-3 border-t border-white/15 text-xs">
          <div>
            <div className="text-[10px] opacity-75">可提现余额</div>
            <div className="text-base font-bold text-[#DFC799] tabular-nums mt-0.5">
              {formatYuan(overview?.stats.withdrawableCents ?? 0)}
            </div>
          </div>
          <div>
            <div className="text-[10px] opacity-75">T+7 冻结中</div>
            <div className="text-base font-bold tabular-nums mt-0.5">
              {formatYuan(overview?.stats.frozenCents ?? 0)}
            </div>
          </div>
          <div>
            <div className="text-[10px] opacity-75">累计收益</div>
            <div className="text-base font-bold tabular-nums mt-0.5">
              {formatYuan(overview?.stats.totalEarnedCents ?? 0)}
            </div>
          </div>
        </div>
      </div>

      {feedback && (
        <InlineAlert
          type={feedback.type}
          text={feedback.text}
          onDismiss={() => setFeedback(null)}
        />
      )}

      {/* Withdraw to WeChat Balance */}
      <section className="card-boutique rounded-2xl p-4 space-y-2.5">
        <div className="flex items-center gap-1.5 text-xs font-semibold text-[#162B25]">
          <Wallet className="w-4 h-4 text-[#A98140]" />
          <span>提现至微信零钱（满 ¥10.00 起提）</span>
        </div>
        <div className="flex items-center gap-2">
          <input
            type="number"
            min={10}
            step={1}
            value={withdrawYuan}
            onChange={(e) => setWithdrawYuan(e.target.value)}
            aria-label="提现金额（元）"
            className="flex-1 rounded-xl border border-[#E5E0D5] bg-[#FAF8F4] px-3 py-2.5 text-xs font-mono tabular-nums"
          />
          <button
            type="button"
            disabled={busy || (overview?.stats.withdrawableCents ?? 0) < 1000}
            onClick={handleWithdraw}
            className="min-h-[40px] px-4 rounded-xl bg-[#162B25] text-[#F8F6F1] text-xs font-semibold hover:bg-[#25604D] disabled:opacity-40 press-tactile"
          >
            申请提现
          </button>
        </div>
      </section>

      {/* High Commission Tea Shelf */}
      <section className="card-boutique rounded-2xl p-4 space-y-3">
        <div className="flex items-center justify-between">
          <span className="text-xs font-semibold text-[#162B25]">高佣主推茶架</span>
          <span className="text-[10px] text-[#5A6A63]">一键生成太阳码 · 严禁自买自佣</span>
        </div>
        <div className="space-y-2">
          {highCommProducts.slice(0, 5).map((p) => {
            const estYuan = ((p.priceCents * p.commissionRate) / 100).toFixed(2);
            return (
              <div
                key={p.id}
                className="flex items-center justify-between gap-2 border border-[#EAE6DC] bg-[#FAF8F4] rounded-xl px-3.5 py-2.5"
              >
                <div className="min-w-0">
                  <div className="text-xs font-semibold text-[#162B25] truncate">{p.name}</div>
                  <div className="text-[10px] text-[#5A6A63] mt-0.5 tabular-nums">
                    售价 {formatYuan(p.priceCents)} · 一级 {(p.commissionRate * 100).toFixed(0)}%（预计 ¥{estYuan}）
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    const scene = wxBridge.shareSunCode(user.id, p.id);
                    setPoster({ product: p, scene });
                  }}
                  className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-[#F7F1E3] border border-[#A98140]/60 text-[#162B25] text-[11px] font-semibold shrink-0 hover:bg-[#efe4cc] press-tactile"
                >
                  <Share2 className="w-3.5 h-3.5 text-[#A98140]" />
                  <span>太阳码</span>
                </button>
              </div>
            );
          })}
        </div>
      </section>

      {/* My Tea Friends & 30d Lock Tracker */}
      <section className="card-boutique rounded-2xl p-4 space-y-2.5">
        <div className="flex items-center gap-1.5 text-xs font-semibold text-[#162B25]">
          <Users className="w-4 h-4 text-[#25604D]" />
          <span>我的锁定茶友（{overview?.clients.length ?? 0} 位）</span>
        </div>
        {loading && !overview ? (
          <CardListSkeleton count={2} />
        ) : overview && overview.clients.length > 0 ? (
          <div className="divide-y divide-[#EAE6DC]">
            {overview.clients.map((c) => (
              <div key={c.id} className="py-2.5 flex items-center justify-between text-xs">
                <div>
                  <div className="font-semibold text-[#162B25]">
                    {c.name} {c.isAmbassador ? '· 下级茶使' : ''}
                  </div>
                  <div className="text-[10px] text-[#5A6A63] mt-0.5">{c.lockLabel}</div>
                </div>
                <div className="text-right tabular-nums">
                  <div className="font-bold text-[#25604D]">{formatYuan(c.contribCents)}</div>
                  <div className="text-[10px] text-[#5A6A63]">{c.orderCount} 笔成交</div>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <EmptyState
            title="暂未绑定下级茶友"
            description="可使用右侧沙箱「模拟扫描津卫茶使太阳码」验证 30 天锁客归因。"
          />
        )}
      </section>

      {/* Commission Records */}
      <section className="card-boutique rounded-2xl p-4 space-y-2.5">
        <div className="text-xs font-semibold text-[#162B25]">佣金明细（T+7 解冻 / 退款扣回）</div>
        {overview && overview.commissions.length > 0 ? (
          <div className="divide-y divide-[#EAE6DC]">
            {overview.commissions.map((cr) => (
              <div key={cr.id} className="py-2.5 flex items-center justify-between text-xs">
                <div>
                  <div className="font-semibold text-[#162B25]">
                    {cr.buyerName} · {cr.tier === 1 ? '一级直推' : '二级津贴'} (
                    {(cr.rate * 100).toFixed(0)}%)
                  </div>
                  <div className="text-[10px] font-mono text-[#5A6A63] mt-0.5">{cr.orderNo}</div>
                </div>
                <div className="text-right tabular-nums">
                  <div
                    className={`font-bold ${
                      cr.status === 'clawback'
                        ? 'text-[#A83B2E] line-through'
                        : cr.status === 'settled'
                          ? 'text-[#25604D]'
                          : 'text-[#A98140]'
                    }`}
                  >
                    {formatYuan(cr.amountCents)}
                  </div>
                  <div className="text-[10px] text-[#5A6A63]">
                    {cr.status === 'settled'
                      ? '已解冻'
                      : cr.status === 'clawback'
                        ? '退款扣回'
                        : 'T+7 冻结'}
                  </div>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <EmptyState title="暂无分销佣金流水" description="推广订单成交后将在此展示冻结与解冻明细。" />
        )}
      </section>

      {poster && (
        <SunCodePosterModal
          product={poster.product}
          ambassadorName={user.name}
          scene={poster.scene}
          onClose={() => setPoster(null)}
        />
      )}
    </div>
  );
}
