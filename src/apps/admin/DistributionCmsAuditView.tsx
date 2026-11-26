import React, { useEffect, useMemo, useState } from 'react';
import { CheckCircle2, FileText, Search, ShieldCheck, X } from 'lucide-react';
import { adminApi, formatYuan } from '@/lib/api';
import { EmptyState, InlineAlert, TableSkeleton } from '@/components/UiStates';
import type { AuditLogEntry, CommissionRecord } from '@shared/domain/types';

export function DistributionCmsAuditView({
  initialTab = 'distribution',
}: {
  initialTab?: 'distribution' | 'cms' | 'audit';
}) {
  const [tab, setTab] = useState<'distribution' | 'cms' | 'audit'>(initialTab);
  const [loading, setLoading] = useState(true);
  const [commissions, setCommissions] = useState<CommissionRecord[]>([]);
  const [withdrawals, setWithdrawals] = useState<
    Array<{
      id: string;
      ambassadorName: string;
      amountCents: number;
      status: string;
      createdAt: string;
      processedAt: string | null;
    }>
  >([]);
  const [banners, setBanners] = useState<Array<Record<string, unknown>>>([]);
  const [stories, setStories] = useState<Array<Record<string, unknown>>>([]);
  const [logs, setLogs] = useState<AuditLogEntry[]>([]);
  const [auditSearch, setAuditSearch] = useState('');

  // New Heritage Story Form (Advertising Law compliance filter)
  const [recipeCode, setRecipeCode] = useState('第 41 号配方');
  const [storyTitle, setStoryTitle] = useState('');
  const [storySummary, setStorySummary] = useState('');
  const [feedback, setFeedback] = useState<{ type: 'ok' | 'err'; text: string } | null>(null);

  useEffect(() => {
    setTab(initialTab);
  }, [initialTab]);

  const loadAll = async () => {
    setLoading(true);
    try {
      const [dRes, cRes, aRes] = await Promise.all([
        adminApi.distribution(),
        adminApi.cms(),
        adminApi.auditLogs(),
      ]);
      setCommissions(dRes.commissions);
      setWithdrawals(dRes.withdrawals);
      setBanners(cRes.banners);
      setStories(cRes.stories);
      setLogs(aRes.logs);
    } catch (err) {
      setFeedback({ type: 'err', text: (err as Error).message });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadAll();
  }, []);

  const handleSettle = async (forceAll: boolean) => {
    setFeedback(null);
    try {
      const res = await adminApi.settleDueCommissions(forceAll);
      setFeedback({
        type: 'ok',
        text: `已执行 T+7 佣金解冻批处理，共解冻 ${res.settledCount} 笔分销佣金并通知津卫茶使。`,
      });
      await loadAll();
    } catch (err) {
      setFeedback({ type: 'err', text: (err as Error).message });
    }
  };

  const handleApproveWithdrawal = async (id: string) => {
    setFeedback(null);
    try {
      await adminApi.approveWithdrawal(id);
      setFeedback({ type: 'ok', text: '已审核打款至微信零钱并写入审计日志。' });
      await loadAll();
    } catch (err) {
      setFeedback({ type: 'err', text: (err as Error).message });
    }
  };

  const handlePublishStory = async (e: React.FormEvent) => {
    e.preventDefault();
    setFeedback(null);
    try {
      await adminApi.createStory({
        recipeCode,
        title: storyTitle,
        subtitle: '天津非遗拼配手札',
        summary: storySummary,
        scentBadge: '北方第一香',
        linkedProductId: 'mantianxing',
      });
      setStoryTitle('');
      setStorySummary('');
      setFeedback({
        type: 'ok',
        text: '非遗配方故事已通过《广告法》合规校验并实时发布至微信首页。',
      });
      await loadAll();
    } catch (err) {
      setFeedback({ type: 'err', text: (err as Error).message });
    }
  };

  const filteredLogs = useMemo(() => {
    const q = auditSearch.trim().toLowerCase();
    if (!q) return logs;
    return logs.filter(
      (lg) =>
        lg.actorName.toLowerCase().includes(q) ||
        lg.action.toLowerCase().includes(q) ||
        lg.detail.toLowerCase().includes(q),
    );
  }, [logs, auditSearch]);

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="font-heritage text-xl font-bold text-[#162B25]">
            分销结算 · 品牌 CMS 合规 · 审计日志
          </h2>
          <p className="text-xs text-[#56655F] mt-0.5">
            合规两级分销 T+7 批处理解冻、广告法/传销违禁词实时拦截，以及全链路不可篡改审计追踪。
          </p>
        </div>

        <div className="flex items-center gap-1 bg-[#E7EAE5] p-1 rounded-xl text-xs font-medium">
          <button
            type="button"
            onClick={() => setTab('distribution')}
            className={`px-3 py-1.5 rounded-lg ${
              tab === 'distribution'
                ? 'bg-white text-[#162B25] font-semibold shadow-xs'
                : 'text-[#56655F] hover:text-[#162B25]'
            }`}
          >
            津卫茶使 T+7 分销
          </button>
          <button
            type="button"
            onClick={() => setTab('cms')}
            className={`px-3 py-1.5 rounded-lg ${
              tab === 'cms'
                ? 'bg-white text-[#162B25] font-semibold shadow-xs'
                : 'text-[#56655F] hover:text-[#162B25]'
            }`}
          >
            首页与非遗 CMS
          </button>
          <button
            type="button"
            onClick={() => setTab('audit')}
            className={`px-3 py-1.5 rounded-lg ${
              tab === 'audit'
                ? 'bg-white text-[#162B25] font-semibold shadow-xs'
                : 'text-[#56655F] hover:text-[#162B25]'
            }`}
          >
            审计日志 ({logs.length})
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

      {loading && commissions.length === 0 && logs.length === 0 ? (
        <TableSkeleton rows={5} cols={5} />
      ) : (
        <>
          {tab === 'distribution' && (
            <div className="space-y-5">
              <div className="card-admin rounded-xl p-4 flex flex-wrap items-center justify-between gap-3">
                <div className="text-xs text-[#56655F]">
                  严守两级分销红线（一级直推 8%–18% · 二级育成 3% · 严禁三级分润与自买自佣）。
                </div>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => handleSettle(false)}
                    className="px-3 py-1.5 rounded-lg border border-[#25604D] text-[#25604D] text-xs font-semibold hover:bg-[#EAF2EE] press-tactile"
                  >
                    解冻已满 T+7 佣金
                  </button>
                  <button
                    type="button"
                    onClick={() => handleSettle(true)}
                    className="px-3 py-1.5 rounded-lg bg-[#162B25] text-[#F8F6F1] text-xs font-semibold hover:bg-[#25604D] press-tactile"
                  >
                    沙箱演练：全部立即解冻
                  </button>
                </div>
              </div>

              {/* Withdrawals Approval Table */}
              <div className="card-admin rounded-xl overflow-hidden">
                <div className="px-4 py-3 border-b border-[#E3E6E2] font-heritage text-sm font-bold text-[#162B25]">
                  津卫茶使提现打款审核（微信商家转账到零钱）
                </div>
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs">
                    <thead className="bg-[#F5F6F4] text-[#56655F] border-b border-[#E3E6E2]">
                      <tr>
                        <th className="px-4 py-2.5 font-medium">提现单号</th>
                        <th className="px-3 py-2.5 font-medium">茶使姓名</th>
                        <th className="px-3 py-2.5 font-medium text-right">提现金额</th>
                        <th className="px-3 py-2.5 font-medium">状态</th>
                        <th className="px-4 py-2.5 font-medium text-right">财务打款</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#ECEFEA] tabular-nums">
                      {withdrawals.length === 0 ? (
                        <tr>
                          <td colSpan={5} className="px-4 py-8 text-center text-[#56655F]">
                            暂无提现申请
                          </td>
                        </tr>
                      ) : (
                        withdrawals.map((w) => (
                          <tr key={w.id} className="hover:bg-[#F5F6F4]/60">
                            <td className="px-4 py-2.5 font-mono">{w.id}</td>
                            <td className="px-3 py-2.5 font-semibold text-[#162B25]">
                              {w.ambassadorName}
                            </td>
                            <td className="px-3 py-2.5 text-right font-semibold">
                              {formatYuan(w.amountCents)}
                            </td>
                            <td className="px-3 py-2.5">
                              <span
                                className={
                                  w.status === 'paid'
                                    ? 'text-[#25604D] font-semibold'
                                    : 'text-[#A98140] font-semibold'
                                }
                              >
                                {w.status === 'paid' ? '已打款到零钱' : '待审核'}
                              </span>
                            </td>
                            <td className="px-4 py-2.5 text-right">
                              {w.status === 'pending' ? (
                                <button
                                  type="button"
                                  onClick={() => handleApproveWithdrawal(w.id)}
                                  className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-[#25604D] text-white text-[11px] font-medium hover:bg-[#1e5040] press-tactile"
                                >
                                  <CheckCircle2 className="w-3.5 h-3.5" />
                                  <span>审核打款</span>
                                </button>
                              ) : (
                                <span className="text-[#56655F]">已完成</span>
                              )}
                            </td>
                          </tr>
                        ))
                      )}
                    </tbody>
                  </table>
                </div>
              </div>

              {/* Commission Ledger */}
              <div className="card-admin rounded-xl overflow-hidden">
                <div className="px-4 py-3 border-b border-[#E3E6E2] font-heritage text-sm font-bold text-[#162B25]">
                  两级分销佣金账本（冻结 / 解冻 / 退款扣回）
                </div>
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs">
                    <thead className="bg-[#F5F6F4] text-[#56655F] border-b border-[#E3E6E2]">
                      <tr>
                        <th className="px-4 py-2.5 font-medium">关联单号</th>
                        <th className="px-3 py-2.5 font-medium">获佣茶使</th>
                        <th className="px-3 py-2.5 font-medium">购茶顾客</th>
                        <th className="px-3 py-2.5 font-medium">层级 / 比例</th>
                        <th className="px-3 py-2.5 font-medium text-right">佣金</th>
                        <th className="px-4 py-2.5 font-medium">状态</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#ECEFEA] tabular-nums">
                      {commissions.map((c) => (
                        <tr key={c.id} className="hover:bg-[#F5F6F4]/60">
                          <td className="px-4 py-2.5 font-mono">{c.orderNo}</td>
                          <td className="px-3 py-2.5 font-semibold text-[#162B25]">
                            {c.ambassadorName}
                          </td>
                          <td className="px-3 py-2.5 text-[#56655F]">{c.buyerName}</td>
                          <td className="px-3 py-2.5">
                            {c.tier === 1 ? '一级直推' : '二级育成'} ({(c.rate * 100).toFixed(0)}%)
                          </td>
                          <td className="px-3 py-2.5 text-right font-semibold">
                            {formatYuan(c.amountCents)}
                          </td>
                          <td className="px-4 py-2.5">
                            <span
                              className={
                                c.status === 'settled'
                                  ? 'text-[#25604D] font-semibold'
                                  : c.status === 'clawback'
                                    ? 'text-[#A83B2E] font-semibold'
                                    : 'text-[#A98140] font-semibold'
                              }
                            >
                              {c.status === 'settled'
                                ? '已解冻'
                                : c.status === 'clawback'
                                  ? '退款扣回'
                                  : 'T+7 冻结'}
                            </span>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}

          {tab === 'cms' && (
            <div className="space-y-5">
              {/* Publish New Heritage Story */}
              <form onSubmit={handlePublishStory} className="card-admin rounded-xl p-5 space-y-3.5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-1.5 text-xs font-semibold text-[#162B25]">
                    <ShieldCheck className="w-4 h-4 text-[#25604D]" />
                    <span>发布非遗拼配工艺志（实时执行《广告法》医疗宣称与传销禁词拦截）</span>
                  </div>
                  <span className="text-[11px] text-[#56655F]">
                    测试禁词：降血压 / 根治 / 静态收益
                  </span>
                </div>
                <div className="grid sm:grid-cols-3 gap-2.5 text-xs">
                  <input
                    type="text"
                    value={recipeCode}
                    onChange={(e) => setRecipeCode(e.target.value)}
                    placeholder="配方编号"
                    className="rounded-lg border border-[#D8DDD7] bg-white px-3 py-2"
                  />
                  <input
                    type="text"
                    required
                    value={storyTitle}
                    onChange={(e) => setStoryTitle(e.target.value)}
                    placeholder="非遗故事标题（如：七窨双瓣横县茉莉秋焙记）"
                    className="sm:col-span-2 rounded-lg border border-[#D8DDD7] bg-white px-3 py-2"
                  />
                </div>
                <textarea
                  rows={2}
                  required
                  value={storySummary}
                  onChange={(e) => setStorySummary(e.target.value)}
                  placeholder="输入正文摘要（若包含医疗疗效或传销词汇，后端将立即拦截发布）"
                  className="w-full rounded-lg border border-[#D8DDD7] bg-white px-3 py-2 text-xs"
                />
                <button
                  type="submit"
                  className="px-4 py-2 rounded-lg bg-[#162B25] text-[#F8F6F1] text-xs font-semibold hover:bg-[#25604D] press-tactile"
                >
                  合规校验并发布至微信首页
                </button>
              </form>

              {/* Existing Banners & Stories Overview */}
              <div className="grid lg:grid-cols-2 gap-4">
                <div className="card-admin rounded-xl p-4 space-y-2.5">
                  <div className="font-heritage text-sm font-bold text-[#162B25]">
                    线上首页轮播海报 ({banners.length})
                  </div>
                  {banners.map((b) => (
                    <div
                      key={String(b.id)}
                      className="border border-[#E3E6E2] bg-[#F5F6F4]/50 rounded-lg p-3 text-xs"
                    >
                      <div className="text-[11px] font-medium text-[#A98140]">
                        {String(b.kicker)}
                      </div>
                      <div className="font-semibold text-[#162B25] mt-0.5">{String(b.title)}</div>
                      <div className="text-[#56655F] mt-0.5">{String(b.subtitle)}</div>
                    </div>
                  ))}
                </div>

                <div className="card-admin rounded-xl p-4 space-y-2.5">
                  <div className="font-heritage text-sm font-bold text-[#162B25]">
                    已发布非遗配方档案 ({stories.length})
                  </div>
                  {stories.map((s) => (
                    <div
                      key={String(s.id)}
                      className="border border-[#E3E6E2] bg-[#F5F6F4]/50 rounded-lg p-3 text-xs"
                    >
                      <div className="flex items-center justify-between text-[11px] font-medium text-[#A98140]">
                        <span>{String(s.recipe_code)}</span>
                        <span className="text-[#56655F]">
                          挂载茶品：{String(s.linked_product_id)}
                        </span>
                      </div>
                      <div className="font-semibold text-[#162B25] mt-0.5">{String(s.title)}</div>
                      <div className="text-[#56655F] mt-0.5">{String(s.summary)}</div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {tab === 'audit' && (
            <div className="space-y-4">
              <div className="card-admin rounded-xl p-3.5 flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-2 font-heritage text-sm font-bold text-[#162B25]">
                  <FileText className="w-4 h-4 text-[#25604D]" />
                  <span>不可篡改操作审计日志（共 {filteredLogs.length} 条）</span>
                </div>
                <div className="relative w-full sm:w-72">
                  <Search className="w-3.5 h-3.5 text-[#56655F] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input
                    type="text"
                    value={auditSearch}
                    onChange={(e) => setAuditSearch(e.target.value)}
                    placeholder="检索操作人、动作代码或变更明细..."
                    className="w-full rounded-lg border border-[#D8DDD7] bg-[#F5F6F4]/60 pl-8 pr-8 py-1.5 text-xs text-[#162B25]"
                  />
                  {auditSearch && (
                    <button
                      type="button"
                      aria-label="清空审计日志搜索"
                      onClick={() => setAuditSearch('')}
                      className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[#56655F]"
                    >
                      <X className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>
              </div>

              {filteredLogs.length === 0 ? (
                <EmptyState
                  title="没有匹配的审计日志"
                  description="请尝试清除搜索词查看全部不可篡改操作记录。"
                  actionLabel="查看全部日志"
                  onAction={() => setAuditSearch('')}
                />
              ) : (
                <div className="card-admin rounded-xl overflow-hidden">
                  <div className="overflow-x-auto">
                    <table className="w-full text-left text-xs">
                      <thead className="bg-[#F5F6F4] text-[#56655F] border-b border-[#E3E6E2]">
                        <tr>
                          <th className="px-4 py-2.5 font-medium">时间</th>
                          <th className="px-3 py-2.5 font-medium">操作人</th>
                          <th className="px-3 py-2.5 font-medium">动作代码</th>
                          <th className="px-4 py-2.5 font-medium">变更明细</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-[#ECEFEA]">
                        {filteredLogs.map((lg) => (
                          <tr key={lg.id} className="hover:bg-[#F5F6F4]/60">
                            <td className="px-4 py-2.5 font-mono text-[11px] text-[#56655F] whitespace-nowrap">
                              {lg.createdAt.replace('T', ' ').slice(0, 19)}
                            </td>
                            <td className="px-3 py-2.5 font-semibold text-[#162B25] whitespace-nowrap">
                              {lg.actorName} ({lg.actorRole})
                            </td>
                            <td className="px-3 py-2.5 font-mono text-[11px] text-[#25604D] whitespace-nowrap">
                              {lg.action}
                            </td>
                            <td className="px-4 py-2.5 text-[#1C2824]">{lg.detail}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              )}
            </div>
          )}
        </>
      )}
    </div>
  );
}
