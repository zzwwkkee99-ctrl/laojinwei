import React, { useEffect, useState } from 'react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { AlertTriangle, RefreshCw } from 'lucide-react';
import { adminApi, formatYuan, type AdminDashboardPayload } from '@/lib/api';
import { InlineAlert, TableSkeleton } from '@/components/UiStates';

export function DashboardView() {
  const [data, setData] = useState<AdminDashboardPayload | null>(null);
  const [busy, setBusy] = useState(false);
  const [feedback, setFeedback] = useState<{ type: 'ok' | 'err'; text: string } | null>(null);

  const load = async () => {
    const res = await adminApi.dashboard();
    setData(res);
  };

  useEffect(() => {
    load().catch((err) => setFeedback({ type: 'err', text: (err as Error).message }));
  }, []);

  const handleReleaseLocks = async () => {
    setBusy(true);
    setFeedback(null);
    try {
      const res = await adminApi.releaseExpiredLocks(false);
      setFeedback({
        type: 'ok',
        text: `已执行 15 分钟未支付订单库存释放任务，本次释放 ${res.releasedCount} 笔超时锁库订单。`,
      });
      await load();
    } catch (err) {
      setFeedback({ type: 'err', text: (err as Error).message });
    } finally {
      setBusy(false);
    }
  };

  if (!data) {
    return (
      <div className="space-y-6">
        <div className="grid grid-cols-2 lg:grid-cols-5 gap-4">
          {Array.from({ length: 5 }).map((_, i) => (
            <div key={i} className="card-admin rounded-xl p-4 space-y-2">
              <div className="h-3 w-20 rounded skeleton-shimmer" />
              <div className="h-7 w-28 rounded skeleton-shimmer" />
              <div className="h-3 w-24 rounded skeleton-shimmer" />
            </div>
          ))}
        </div>
        <TableSkeleton rows={5} cols={6} />
      </div>
    );
  }

  const { kpis } = data;

  return (
    <div className="space-y-6">
      {/* Page Title & Action Row */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="font-heritage text-xl font-bold text-[#162B25]">经营驾驶舱与风控总览</h2>
          <p className="text-xs text-[#56655F] mt-0.5">
            全渠道实时汇聚 SQLite 事务流水 · 补贴率风控红线 ≤ 16.0%
          </p>
        </div>
        <button
          type="button"
          disabled={busy}
          onClick={handleReleaseLocks}
          className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-white border border-[#D8DDD7] text-xs font-medium text-[#162B25] hover:border-[#25604D] disabled:opacity-50 press-tactile"
        >
          <RefreshCw className={`w-3.5 h-3.5 text-[#25604D] ${busy ? 'animate-spin' : ''}`} />
          <span>巡检释放 15 分钟未支付锁库</span>
        </button>
      </div>

      {feedback && (
        <InlineAlert
          type={feedback.type}
          text={feedback.text}
          onDismiss={() => setFeedback(null)}
        />
      )}

      {/* 5-KPI Executive Strip */}
      <div className="grid grid-cols-2 lg:grid-cols-5 gap-4">
        <div className="card-admin rounded-xl p-4">
          <div className="text-xs text-[#56655F]">全渠道有效 GMV</div>
          <div className="text-2xl font-bold text-[#162B25] tabular-nums mt-1.5">
            {formatYuan(kpis.totalGmvCents)}
          </div>
          <div className="text-[11px] text-[#56655F] mt-1.5 tabular-nums">
            有效单 {kpis.validOrderCount} 笔 · 待发 {kpis.pendingShipCount}
          </div>
        </div>

        <div className="card-admin rounded-xl p-4">
          <div className="text-xs text-[#56655F]">到店自提占比</div>
          <div className="text-2xl font-bold text-[#25604D] tabular-nums mt-1.5">
            {kpis.pickupRatio}%
          </div>
          <div className="text-[11px] text-[#56655F] mt-1.5">线上引流进店转化</div>
        </div>

        <div className="card-admin rounded-xl p-4">
          <div className="text-xs text-[#56655F]">今日雅间上座率</div>
          <div className="text-2xl font-bold text-[#162B25] tabular-nums mt-1.5">
            {kpis.occupancyRate}%
          </div>
          <div className="text-[11px] text-[#56655F] mt-1.5">五大道 + 御品轩双店</div>
        </div>

        <div
          className={`rounded-xl p-4 border ${
            kpis.subsidyAlert
              ? 'bg-[#FAEEEC] border-[#A83B2E]/50'
              : 'card-admin'
          }`}
        >
          <div className="flex items-center justify-between text-xs text-[#56655F]">
            <span>综合补贴率</span>
            {kpis.subsidyAlert && <AlertTriangle className="w-3.5 h-3.5 text-[#A83B2E]" />}
          </div>
          <div
            className={`text-2xl font-bold tabular-nums mt-1.5 ${
              kpis.subsidyAlert ? 'text-[#A83B2E]' : 'text-[#25604D]'
            }`}
          >
            {kpis.subsidyRate}%
          </div>
          <div
            className={`text-[11px] mt-1.5 font-medium ${
              kpis.subsidyAlert ? 'text-[#A83B2E]' : 'text-[#56655F]'
            }`}
          >
            {kpis.subsidyAlert ? '超出 16% 预警红线' : '健康区间（≤16%）'}
          </div>
        </div>

        <div className="card-admin rounded-xl p-4">
          <div className="text-xs text-[#56655F]">储值会员渗透率</div>
          <div className="text-2xl font-bold text-[#A98140] tabular-nums mt-1.5">
            {kpis.storedValuePenetration}%
          </div>
          <div className="text-[11px] text-[#56655F] mt-1.5 tabular-nums">
            待审提现 {kpis.pendingWithdrawCount} 笔
          </div>
        </div>
      </div>

      {/* Recharts Visualizations */}
      <div className="grid lg:grid-cols-2 gap-5">
        <div className="card-admin rounded-xl p-5">
          <div className="flex items-baseline justify-between mb-4">
            <h3 className="font-heritage text-sm font-bold text-[#162B25]">
              三渠道交易额分布（元）
            </h3>
            <span className="text-[11px] text-[#56655F]">实时口径</span>
          </div>
          <div className="h-60">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={data.channelMix}>
                <CartesianGrid strokeDasharray="3 3" stroke="#E3E6E2" vertical={false} />
                <XAxis dataKey="name" tick={{ fontSize: 12, fill: '#56655F' }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fontSize: 12, fill: '#56655F' }} axisLine={false} tickLine={false} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#FFFFFF',
                    borderColor: '#E3E6E2',
                    borderRadius: 10,
                    fontSize: 12,
                  }}
                />
                <Bar dataKey="amountYuan" name="交易额(元)" fill="#25604D" radius={[6, 6, 0, 0]} maxBarSize={48} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="card-admin rounded-xl p-5">
          <div className="flex items-baseline justify-between mb-4">
            <h3 className="font-heritage text-sm font-bold text-[#162B25]">
              4 级会员结构分布（人）
            </h3>
            <span className="text-[11px] text-[#56655F]">按成长值自动评级</span>
          </div>
          <div className="h-60">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={data.tierDist}>
                <CartesianGrid strokeDasharray="3 3" stroke="#E3E6E2" vertical={false} />
                <XAxis dataKey="level" tick={{ fontSize: 11, fill: '#56655F' }} axisLine={false} tickLine={false} />
                <YAxis allowDecimals={false} tick={{ fontSize: 12, fill: '#56655F' }} axisLine={false} tickLine={false} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#FFFFFF',
                    borderColor: '#E3E6E2',
                    borderRadius: 10,
                    fontSize: 12,
                  }}
                />
                <Bar dataKey="count" name="会员数" fill="#A98140" radius={[6, 6, 0, 0]} maxBarSize={48} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Top Products 3-Warehouse Stock Snapshot */}
      <div className="card-admin rounded-xl overflow-hidden">
        <div className="px-5 py-3.5 border-b border-[#E3E6E2] flex items-center justify-between gap-2">
          <h3 className="font-heritage text-sm font-bold text-[#162B25]">
            热销茶品与三仓独立库存快照
          </h3>
          <span className="text-xs text-[#56655F]">物理隔离：天津总仓 / 五大道 / 御品轩</span>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-[#F5F6F4] text-[#56655F] border-b border-[#E3E6E2]">
              <tr>
                <th className="px-5 py-2.5 font-medium">茶品名称</th>
                <th className="px-4 py-2.5 font-medium">分类</th>
                <th className="px-4 py-2.5 font-medium text-right">累计销量</th>
                <th className="px-4 py-2.5 font-medium text-right">天津总仓</th>
                <th className="px-4 py-2.5 font-medium text-right">五大道茶社</th>
                <th className="px-5 py-2.5 font-medium text-right">御品轩旗舰馆</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#ECEFEA] tabular-nums">
              {data.topProducts.map((p) => (
                <tr key={p.id} className="hover:bg-[#F5F6F4]/70">
                  <td className="px-5 py-3 font-semibold text-[#162B25]">{p.name}</td>
                  <td className="px-4 py-3 text-[#56655F]">{p.categoryLabel}</td>
                  <td className="px-4 py-3 text-right font-semibold text-[#162B25]">
                    {p.salesCount}
                  </td>
                  <td className="px-4 py-3 text-right">
                    <span className={p.stockWarehouse <= 5 ? 'text-[#A83B2E] font-semibold' : ''}>
                      {p.stockWarehouse}
                      {p.stockWarehouse <= 5 ? '（偏低）' : ''}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-right">
                    <span className={p.stockWudadao <= 3 ? 'text-[#A83B2E] font-semibold' : ''}>
                      {p.stockWudadao}
                      {p.stockWudadao <= 3 ? '（偏低）' : ''}
                    </span>
                  </td>
                  <td className="px-5 py-3 text-right">
                    <span className={p.stockYupinxuan <= 3 ? 'text-[#A83B2E] font-semibold' : ''}>
                      {p.stockYupinxuan}
                      {p.stockYupinxuan <= 3 ? '（偏低）' : ''}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
