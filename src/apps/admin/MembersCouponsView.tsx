import React, { useEffect, useMemo, useState } from 'react';
import { Search, ShieldAlert, TicketPlus, X } from 'lucide-react';
import { adminApi, formatYuan, type MemberLedgerEntry } from '@/lib/api';
import { EmptyState, InlineAlert, TableSkeleton } from '@/components/UiStates';
import type { CouponTemplate, UserProfile } from '@shared/domain/types';

const COUPON_TYPE_CN: Record<string, string> = {
  fullcut: '满减券',
  discount: '折扣券',
  shipping: '免邮券',
  space: '雅间抵用券',
  experience: '品茗体验券',
  care: '复购关怀券',
};

export function MembersCouponsView({
  initialTab = 'members',
}: {
  initialTab?: 'members' | 'coupons';
}) {
  const [tab, setTab] = useState<'members' | 'coupons'>(initialTab);
  const [loading, setLoading] = useState(true);
  const [members, setMembers] = useState<UserProfile[]>([]);
  const [memberSearch, setMemberSearch] = useState('');
  const [ledger, setLedger] = useState<MemberLedgerEntry[]>([]);
  const [coupons, setCoupons] = useState<Array<CouponTemplate & { unusedHolders: number }>>([]);

  // New coupon form
  const [cpName, setCpName] = useState('');
  const [cpType, setCpType] = useState<'fullcut' | 'discount' | 'shipping' | 'space'>('fullcut');
  const [cpValueYuan, setCpValueYuan] = useState('30');
  const [cpMinSpendYuan, setCpMinSpendYuan] = useState('199');
  const [cpStock, setCpStock] = useState('200');
  const [feedback, setFeedback] = useState<{ type: 'ok' | 'err'; text: string } | null>(null);

  useEffect(() => {
    setTab(initialTab);
  }, [initialTab]);

  const loadAll = async () => {
    setLoading(true);
    try {
      const [mRes, cRes] = await Promise.all([adminApi.members(), adminApi.coupons()]);
      setMembers(mRes.members);
      setLedger(mRes.ledger);
      setCoupons(cRes.coupons);
    } catch (err) {
      setFeedback({ type: 'err', text: (err as Error).message });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadAll();
  }, []);

  const handleWaiveNoShow = async (userId: string) => {
    setFeedback(null);
    try {
      await adminApi.waiveNoShow(userId);
      setFeedback({ type: 'ok', text: '已豁免该会员爽约计数并解除茶社约座冻结。' });
      await loadAll();
    } catch (err) {
      setFeedback({ type: 'err', text: (err as Error).message });
    }
  };

  const handleCreateCoupon = async (e: React.FormEvent) => {
    e.preventDefault();
    setFeedback(null);
    try {
      await adminApi.createCoupon({
        name: cpName,
        type: cpType,
        valueCents: cpType === 'discount' ? 0 : Math.round(Number(cpValueYuan) * 100),
        discountRate: cpType === 'discount' ? 0.88 : null,
        minSpendCents: Math.round(Number(cpMinSpendYuan) * 100),
        scopeLabel: cpType === 'space' ? '五大道/御品轩雅间可用' : '茶坊正价商品可用',
        condText: cpType === 'discount' ? '正价商品 88 折（与满减互斥）' : `满 ¥${cpMinSpendYuan} 可用`,
        totalStock: Number(cpStock),
      });
      const createdName = cpName;
      setCpName('');
      setFeedback({ type: 'ok', text: `已上架新礼券「${createdName}」，微信端领券中心即时可见。` });
      await loadAll();
    } catch (err) {
      setFeedback({ type: 'err', text: (err as Error).message });
    }
  };

  const handleCircuitBreak = async (
    id: string,
    opts: { voidUnused?: boolean; resume?: boolean },
  ) => {
    setFeedback(null);
    try {
      const res = await adminApi.circuitBreakCoupon(id, opts);
      setFeedback({
        type: 'ok',
        text: opts.resume
          ? '已恢复该批次卡券发放与核销。'
          : `防亏熔断已执行：卡券已停发${
              res.voidedCount > 0
                ? `，并批量作废 ${res.voidedCount} 张未核销持券且推送致歉通知`
                : ''
            }。`,
      });
      await loadAll();
    } catch (err) {
      setFeedback({ type: 'err', text: (err as Error).message });
    }
  };

  const filteredMembers = useMemo(() => {
    const q = memberSearch.trim().toLowerCase();
    if (!q) return members;
    return members.filter(
      (m) =>
        m.name.toLowerCase().includes(q) ||
        m.phone.includes(q) ||
        m.levelName.toLowerCase().includes(q),
    );
  }, [members, memberSearch]);

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="font-heritage text-xl font-bold text-[#162B25]">
            会员资产账本与防亏卡券熔断
          </h2>
          <p className="text-xs text-[#56655F] mt-0.5">
            实付本金/赠金双列核算、爽约冻结人工豁免，以及卡券错配一键紧急停发并批量作废。
          </p>
        </div>

        <div className="flex items-center gap-1 bg-[#E7EAE5] p-1 rounded-xl text-xs font-medium">
          <button
            type="button"
            onClick={() => setTab('members')}
            className={`px-3 py-1.5 rounded-lg ${
              tab === 'members'
                ? 'bg-white text-[#162B25] font-semibold shadow-xs'
                : 'text-[#56655F] hover:text-[#162B25]'
            }`}
          >
            4级会员与复式账本 ({members.length})
          </button>
          <button
            type="button"
            onClick={() => setTab('coupons')}
            className={`px-3 py-1.5 rounded-lg ${
              tab === 'coupons'
                ? 'bg-white text-[#162B25] font-semibold shadow-xs'
                : 'text-[#56655F] hover:text-[#162B25]'
            }`}
          >
            卡券运营与防亏熔断 ({coupons.length})
          </button>
        </div>
      </div>

      {feedback && (
        <InlineAlert
          type={feedback.type}
          text={feedback.text}
          onDismiss={() => setFeedback(null)}
        />
      )}

      {loading && members.length === 0 && coupons.length === 0 ? (
        <TableSkeleton rows={5} cols={6} />
      ) : tab === 'members' ? (
        <div className="space-y-5">
          {/* Member Search Bar */}
          <div className="card-admin rounded-xl p-3.5 flex items-center justify-between gap-3">
            <span className="text-xs font-medium text-[#56655F]">
              共 {filteredMembers.length} 位在册会员
            </span>
            <div className="relative w-full sm:w-64">
              <Search className="w-3.5 h-3.5 text-[#56655F] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="text"
                value={memberSearch}
                onChange={(e) => setMemberSearch(e.target.value)}
                placeholder="搜会员姓名、手机号或等级..."
                className="w-full rounded-lg border border-[#D8DDD7] bg-[#F5F6F4]/60 pl-8 pr-8 py-1.5 text-xs text-[#162B25]"
              />
              {memberSearch && (
                <button
                  type="button"
                  aria-label="清空会员搜索"
                  onClick={() => setMemberSearch('')}
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[#56655F]"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              )}
            </div>
          </div>

          {filteredMembers.length === 0 ? (
            <EmptyState
              title="未找到匹配的会员"
              description="请尝试更换搜索条件。"
              actionLabel="显示全部会员"
              onAction={() => setMemberSearch('')}
            />
          ) : (
            <div className="card-admin rounded-xl overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead className="bg-[#F5F6F4] text-[#56655F] border-b border-[#E3E6E2]">
                    <tr>
                      <th className="px-4 py-3 font-medium">茶客</th>
                      <th className="px-3 py-3 font-medium">等级 / 成长值</th>
                      <th className="px-3 py-3 font-medium text-right">实付本金</th>
                      <th className="px-3 py-3 font-medium text-right">赠金余额</th>
                      <th className="px-3 py-3 font-medium text-right">积分</th>
                      <th className="px-3 py-3 font-medium">爽约 / 冷静期</th>
                      <th className="px-4 py-3 font-medium text-right">管控</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#ECEFEA] tabular-nums">
                    {filteredMembers.map((m) => (
                      <tr key={m.id} className="hover:bg-[#F5F6F4]/60">
                        <td className="px-4 py-3">
                          <div className="font-semibold text-[#162B25]">{m.name}</div>
                          <div className="text-[11px] text-[#56655F] mt-0.5">
                            {m.phone} {m.isAmbassador ? '· 津卫茶使' : ''}
                          </div>
                        </td>
                        <td className="px-3 py-3">
                          <span className="font-semibold text-[#25604D]">
                            Lv.{m.level} {m.levelName}
                          </span>{' '}
                          <span className="text-[#56655F]">({m.growthValue})</span>
                        </td>
                        <td className="px-3 py-3 text-right font-semibold">
                          {formatYuan(m.principalCents)}
                        </td>
                        <td className="px-3 py-3 text-right text-[#A98140] font-medium">
                          {formatYuan(m.bonusCents)}
                        </td>
                        <td className="px-3 py-3 text-right">{m.points}</td>
                        <td className="px-3 py-3">
                          <span className={m.noShowCount > 0 ? 'text-[#A83B2E] font-medium' : ''}>
                            {m.noShowCount} 次
                            {m.bookingFrozenUntil
                              ? ` · 冻至 ${m.bookingFrozenUntil.slice(0, 10)}`
                              : ''}
                          </span>
                        </td>
                        <td className="px-4 py-3 text-right">
                          {m.noShowCount > 0 || m.bookingFrozenUntil ? (
                            <button
                              type="button"
                              onClick={() => handleWaiveNoShow(m.id)}
                              className="px-2.5 py-1.5 rounded-lg border border-[#25604D] text-[#25604D] text-[11px] font-semibold hover:bg-[#EAF2EE] press-tactile"
                            >
                              人工豁免解冻
                            </button>
                          ) : (
                            <span className="text-[#56655F]">正常</span>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* Double-Entry Ledger */}
          <div className="card-admin rounded-xl overflow-hidden">
            <div className="px-4 py-3 border-b border-[#E3E6E2] font-heritage text-sm font-bold text-[#162B25]">
              会员实付本金 / 赠金 / 成长值复式流水
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-[#F5F6F4] text-[#56655F] border-b border-[#E3E6E2]">
                  <tr>
                    <th className="px-4 py-2.5 font-medium">会员</th>
                    <th className="px-3 py-2.5 font-medium">事由</th>
                    <th className="px-3 py-2.5 font-medium text-right">成长值</th>
                    <th className="px-3 py-2.5 font-medium text-right">积分</th>
                    <th className="px-3 py-2.5 font-medium text-right">本金变动</th>
                    <th className="px-4 py-2.5 font-medium text-right">赠金变动</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#ECEFEA] tabular-nums">
                  {ledger.slice(0, 15).map((l) => (
                    <tr key={l.id} className="hover:bg-[#F5F6F4]/60">
                      <td className="px-4 py-2.5 font-semibold text-[#162B25]">{l.userName}</td>
                      <td className="px-3 py-2.5 text-[#56655F] max-w-md truncate">{l.note}</td>
                      <td className="px-3 py-2.5 text-right">{l.growthDelta}</td>
                      <td className="px-3 py-2.5 text-right">{l.pointsDelta}</td>
                      <td className="px-3 py-2.5 text-right">{formatYuan(l.principalDeltaCents)}</td>
                      <td className="px-4 py-2.5 text-right">{formatYuan(l.bonusDeltaCents)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      ) : (
        <div className="space-y-5">
          {/* Create Coupon Form */}
          <form onSubmit={handleCreateCoupon} className="card-admin rounded-xl p-4 space-y-3">
            <div className="flex items-center gap-1.5 text-xs font-semibold text-[#162B25]">
              <TicketPlus className="w-4 h-4 text-[#25604D]" />
              <span>新建定向营销礼券</span>
            </div>
            <div className="grid sm:grid-cols-6 gap-2 text-xs">
              <input
                type="text"
                required
                placeholder="卡券名称（如秋季满199减30）"
                value={cpName}
                onChange={(e) => setCpName(e.target.value)}
                className="sm:col-span-2 rounded-lg border border-[#D8DDD7] bg-white px-3 py-2"
              />
              <select
                value={cpType}
                onChange={(e) =>
                  setCpType(e.target.value as 'fullcut' | 'discount' | 'shipping' | 'space')
                }
                className="rounded-lg border border-[#D8DDD7] bg-white px-2.5 py-2"
              >
                <option value="fullcut">满减券</option>
                <option value="discount">88折券</option>
                <option value="shipping">免邮券</option>
                <option value="space">雅间抵用券</option>
              </select>
              <input
                type="number"
                placeholder="面额(元)"
                value={cpValueYuan}
                onChange={(e) => setCpValueYuan(e.target.value)}
                className="rounded-lg border border-[#D8DDD7] bg-white px-2.5 py-2 font-mono"
              />
              <input
                type="number"
                placeholder="门槛(元)"
                value={cpMinSpendYuan}
                onChange={(e) => setCpMinSpendYuan(e.target.value)}
                className="rounded-lg border border-[#D8DDD7] bg-white px-2.5 py-2 font-mono"
              />
              <button
                type="submit"
                className="rounded-lg bg-[#162B25] text-[#F8F6F1] font-semibold hover:bg-[#25604D] press-tactile"
              >
                发行卡券
              </button>
            </div>
          </form>

          {/* Coupons Table with 1-Click Emergency Stop & Batch Void Circuit Breaker */}
          <div className="card-admin rounded-xl overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-[#F5F6F4] text-[#56655F] border-b border-[#E3E6E2]">
                  <tr>
                    <th className="px-4 py-3 font-medium">卡券模板</th>
                    <th className="px-3 py-3 font-medium">券种 / 门槛</th>
                    <th className="px-3 py-3 font-medium text-right">已领 / 总量</th>
                    <th className="px-3 py-3 font-medium text-right">未核销持券</th>
                    <th className="px-3 py-3 font-medium">状态</th>
                    <th className="px-4 py-3 font-medium text-right">防亏熔断控制</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#ECEFEA] tabular-nums">
                  {coupons.map((cp) => (
                    <tr key={cp.id} className="hover:bg-[#F5F6F4]/60">
                      <td className="px-4 py-3">
                        <div className="font-semibold text-[#162B25]">{cp.name}</div>
                        <div className="text-[11px] text-[#56655F] mt-0.5">{cp.scopeLabel}</div>
                      </td>
                      <td className="px-3 py-3 text-[#56655F]">
                        {COUPON_TYPE_CN[cp.type] || cp.type} · {cp.condText}
                      </td>
                      <td className="px-3 py-3 text-right">
                        {cp.claimedCount} / {cp.totalStock}
                      </td>
                      <td className="px-3 py-3 text-right font-semibold">{cp.unusedHolders} 张</td>
                      <td className="px-3 py-3">
                        <span
                          className={
                            cp.status === 'active'
                              ? 'text-[#25604D] font-semibold'
                              : 'text-[#A83B2E] font-semibold'
                          }
                        >
                          {cp.status === 'active' ? '正常发放' : '已紧急熔断'}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-right">
                        {cp.status === 'active' ? (
                          <button
                            type="button"
                            onClick={() => handleCircuitBreak(cp.id, { voidUnused: true })}
                            className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-[#A83B2E] text-white text-[11px] font-semibold hover:bg-[#8d2f24] press-tactile"
                          >
                            <ShieldAlert className="w-3.5 h-3.5" />
                            <span>一键停发并作废未用券</span>
                          </button>
                        ) : (
                          <button
                            type="button"
                            onClick={() => handleCircuitBreak(cp.id, { resume: true })}
                            className="px-3 py-1.5 rounded-lg border border-[#25604D] text-[#25604D] text-[11px] font-semibold hover:bg-[#EAF2EE] press-tactile"
                          >
                            恢复发放
                          </button>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
