import React, { useEffect, useMemo, useState } from 'react';
import { Lock, Search, Truck, Unlock, X } from 'lucide-react';
import { adminApi, formatYuan } from '@/lib/api';
import { EmptyState, InlineAlert, TableSkeleton } from '@/components/UiStates';
import type { OrderRecord, StoreId } from '@shared/domain/types';

const ORDER_FILTERS = [
  { id: 'all', label: '全部订单' },
  { id: 'pending_ship', label: '待发货' },
  { id: 'pickup_wait', label: '待到店核销' },
  { id: 'completed', label: '已完成' },
  { id: 'refunded', label: '已退款/取消' },
] as const;

const ORDER_TYPE_CN: Record<string, string> = {
  mall_express: '总仓快递',
  mall_pickup: '门店自提',
  space_booking: '雅间预约',
  activity: '文化活动',
  points_redeem: '积分兑礼',
};

const ORDER_STATUS_CN: Record<string, string> = {
  pending_pay: '待支付',
  pending_ship: '总仓待发货',
  pending_prep: '门店备茶中',
  ready_pickup: '待到店核销',
  shipped: '快递在途',
  verified: '门店已核销',
  completed: '已完成',
  cancelled: '已取消',
  refunded: '已退款',
};

export function OrdersSpacesView({
  initialTab = 'orders',
}: {
  initialTab?: 'orders' | 'spaces' | 'activities';
}) {
  const [tab, setTab] = useState<'orders' | 'spaces' | 'activities'>(initialTab);
  const [loading, setLoading] = useState(true);
  const [orders, setOrders] = useState<OrderRecord[]>([]);
  const [orderSearch, setOrderSearch] = useState('');
  const [orderFilter, setOrderFilter] = useState<(typeof ORDER_FILTERS)[number]['id']>('all');
  const [trackingInputs, setTrackingInputs] = useState<Record<string, string>>({});

  const [spaces, setSpaces] = useState<Array<Record<string, unknown>>>([]);
  const [locks, setLocks] = useState<Array<Record<string, unknown>>>([]);
  const [bookings, setBookings] = useState<
    Array<{
      id: string;
      storeId: StoreId;
      spaceName: string;
      userName: string;
      bookDate: string;
      slotTime: string;
      totalCents: number;
      verifyCode: string;
      status: string;
    }>
  >([]);

  const [lockStore, setLockStore] = useState<StoreId>('wudadao');
  const [lockSpaceId, setLockSpaceId] = useState('sp-wdd-1');
  const [lockDate, setLockDate] = useState(new Date().toISOString().slice(0, 10));
  const [lockSlot, setLockSlot] = useState('19:00-21:00');
  const [lockReason, setLockReason] = useState('达沃斯嘉宾临时包场');

  const [activities, setActivities] = useState<
    Array<{
      id: string;
      categoryLabel: string;
      title: string;
      placeLabel: string;
      startTime: string;
      seatsTotal: number;
      seatsBooked: number;
      minGroup: number;
      tierLabel: string;
      feeText: string;
      status: string;
    }>
  >([]);

  const [feedback, setFeedback] = useState<{ type: 'ok' | 'err'; text: string } | null>(null);

  useEffect(() => {
    setTab(initialTab);
  }, [initialTab]);

  const loadAll = async () => {
    setLoading(true);
    try {
      const [oRes, sRes, aRes] = await Promise.all([
        adminApi.orders(),
        adminApi.spacesOverview(),
        adminApi.activities(),
      ]);
      setOrders(oRes.orders);
      setSpaces(sRes.spaces);
      setLocks(sRes.locks);
      setBookings(sRes.bookings);
      setActivities(aRes.activities);
    } catch (err) {
      setFeedback({ type: 'err', text: (err as Error).message });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadAll();
  }, []);

  const handleShip = async (orderId: string) => {
    const trackingNo = (trackingInputs[orderId] || `SF${Date.now().toString().slice(-10)}`).trim();
    setFeedback(null);
    try {
      await adminApi.shipOrder(orderId, trackingNo);
      setFeedback({
        type: 'ok',
        text: `已录入顺丰运单 ${trackingNo} 发货，并向顾客推送微信发货通知。`,
      });
      await loadAll();
    } catch (err) {
      setFeedback({ type: 'err', text: (err as Error).message });
    }
  };

  const handleLockSpace = async () => {
    setFeedback(null);
    try {
      await adminApi.toggleSpaceLock({
        storeId: lockStore,
        spaceId: lockSpaceId,
        bookDate: lockDate,
        slotTime: lockSlot,
        reason: lockReason,
      });
      setFeedback({
        type: 'ok',
        text: `已锁定 ${lockDate} ${lockSlot} 雅间时段，微信端已实时置灰不可约。`,
      });
      await loadAll();
    } catch (err) {
      setFeedback({ type: 'err', text: (err as Error).message });
    }
  };

  const handleUnlockSpace = async (lk: Record<string, unknown>) => {
    setFeedback(null);
    try {
      await adminApi.toggleSpaceLock({
        storeId: lk.store_id as StoreId,
        spaceId: String(lk.space_id),
        bookDate: String(lk.book_date),
        slotTime: String(lk.slot_time),
        unlock: true,
      });
      setFeedback({
        type: 'ok',
        text: `已解除锁房 ${String(lk.book_date)} ${String(lk.slot_time)}。`,
      });
      await loadAll();
    } catch (err) {
      setFeedback({ type: 'err', text: (err as Error).message });
    }
  };

  const handleOverrideRefund = async (bookingId: string) => {
    setFeedback(null);
    try {
      await adminApi.overrideBookingRefund(bookingId, '暴雨天气门店特批全额免责退改');
      setFeedback({
        type: 'ok',
        text: '已执行店长特批全额免责退款并写入不可篡改审计日志。',
      });
      await loadAll();
    } catch (err) {
      setFeedback({ type: 'err', text: (err as Error).message });
    }
  };

  const handleConfirmGroup = async (id: string) => {
    setFeedback(null);
    try {
      const res = await adminApi.confirmActivityGroup(id);
      setFeedback({ type: 'ok', text: `已人工确认成团，通知 ${res.notified} 位已报名茶客。` });
      await loadAll();
    } catch (err) {
      setFeedback({ type: 'err', text: (err as Error).message });
    }
  };

  const handleCheckGroup = async (id: string) => {
    setFeedback(null);
    try {
      const res = await adminApi.checkActivityGroup(id);
      setFeedback({ type: 'ok', text: res.message });
      await loadAll();
    } catch (err) {
      setFeedback({ type: 'err', text: (err as Error).message });
    }
  };

  const storeSpaces = spaces.filter((s) => s.store_id === lockStore);

  const filteredOrders = useMemo(() => {
    const q = orderSearch.trim().toLowerCase();
    return orders.filter((o) => {
      if (orderFilter === 'pending_ship' && o.status !== 'pending_ship') return false;
      if (
        orderFilter === 'pickup_wait' &&
        !['pending_prep', 'ready_pickup'].includes(o.status)
      )
        return false;
      if (orderFilter === 'completed' && !['completed', 'verified'].includes(o.status))
        return false;
      if (orderFilter === 'refunded' && !['refunded', 'cancelled'].includes(o.status))
        return false;
      if (!q) return true;
      return (
        o.orderNo.toLowerCase().includes(q) ||
        (o.userName || '').toLowerCase().includes(q) ||
        (o.userPhone || '').includes(q) ||
        o.itemsSummary.toLowerCase().includes(q) ||
        (o.verifyCode || '').includes(q)
      );
    });
  }, [orders, orderFilter, orderSearch]);

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="font-heritage text-xl font-bold text-[#162B25]">
            订单履约 · 茶社排期 · 非遗活动
          </h2>
          <p className="text-xs text-[#56655F] mt-0.5">
            总仓快递发货、门店锁房/店长特批退改，以及活动开场前 24h 自动流团巡检。
          </p>
        </div>

        <div className="flex items-center gap-1 bg-[#E7EAE5] p-1 rounded-xl text-xs font-medium">
          {[
            { id: 'orders' as const, label: `统一订单 (${orders.length})` },
            { id: 'spaces' as const, label: `茶社排期与锁房 (${bookings.length})` },
            { id: 'activities' as const, label: `非遗活动 (${activities.length})` },
          ].map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => setTab(t.id)}
              className={`px-3 py-1.5 rounded-lg ${
                tab === t.id
                  ? 'bg-white text-[#162B25] font-semibold shadow-xs'
                  : 'text-[#56655F] hover:text-[#162B25]'
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>
      </div>

      {feedback && (
        <InlineAlert
          type={feedback.type}
          text={feedback.text}
          onDismiss={() => setFeedback(null)}
        />
      )}

      {tab === 'orders' && (
        <div className="space-y-4">
          {/* Live Order Search & Status Filter Toolbar */}
          <div className="card-admin rounded-xl p-3.5 flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-1.5 flex-wrap">
              {ORDER_FILTERS.map((f) => (
                <button
                  key={f.id}
                  type="button"
                  onClick={() => setOrderFilter(f.id)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-medium ${
                    orderFilter === f.id
                      ? 'bg-[#162B25] text-white'
                      : 'bg-[#F5F6F4] text-[#56655F] hover:text-[#162B25]'
                  }`}
                >
                  {f.label}
                </button>
              ))}
            </div>

            <div className="relative w-full sm:w-64">
              <Search className="w-3.5 h-3.5 text-[#56655F] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="text"
                value={orderSearch}
                onChange={(e) => setOrderSearch(e.target.value)}
                placeholder="搜单号、顾客、核销码..."
                className="w-full rounded-lg border border-[#D8DDD7] bg-[#F5F6F4]/60 pl-8 pr-8 py-1.5 text-xs text-[#162B25]"
              />
              {orderSearch && (
                <button
                  type="button"
                  aria-label="清空订单搜索"
                  onClick={() => setOrderSearch('')}
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[#56655F]"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              )}
            </div>
          </div>

          {loading && orders.length === 0 ? (
            <TableSkeleton rows={6} cols={7} />
          ) : filteredOrders.length === 0 ? (
            <EmptyState
              title="暂无匹配的订单记录"
              description="请切换状态筛选或清空搜索关键词查看全部渠道订单。"
              actionLabel="查看全部订单"
              onAction={() => {
                setOrderFilter('all');
                setOrderSearch('');
              }}
            />
          ) : (
            <div className="card-admin rounded-xl overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead className="bg-[#F5F6F4] text-[#56655F] border-b border-[#E3E6E2]">
                    <tr>
                      <th className="px-4 py-3 font-medium">单号 / 类型</th>
                      <th className="px-3 py-3 font-medium">顾客</th>
                      <th className="px-3 py-3 font-medium">商品 / 服务摘要</th>
                      <th className="px-3 py-3 font-medium text-right">实付</th>
                      <th className="px-3 py-3 font-medium">核销码 / 运单</th>
                      <th className="px-3 py-3 font-medium">状态</th>
                      <th className="px-4 py-3 font-medium text-right">履约操作</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#ECEFEA]">
                    {filteredOrders.map((o) => (
                      <tr key={o.id} className="hover:bg-[#F5F6F4]/60">
                        <td className="px-4 py-3">
                          <div className="font-mono font-semibold text-[#162B25]">{o.orderNo}</div>
                          <div className="text-[11px] text-[#56655F] mt-0.5">
                            {ORDER_TYPE_CN[o.orderType] || o.orderType}
                          </div>
                        </td>
                        <td className="px-3 py-3">
                          <div className="font-medium text-[#162B25]">{o.userName}</div>
                          <div className="text-[11px] text-[#56655F]">{o.userPhone}</div>
                        </td>
                        <td className="px-3 py-3 max-w-[230px] truncate">{o.itemsSummary}</td>
                        <td className="px-3 py-3 text-right font-semibold tabular-nums">
                          {formatYuan(o.payableCents)}
                        </td>
                        <td className="px-3 py-3 font-mono text-[11px] text-[#162B25]">
                          {o.verifyCode || o.trackingNo || '—'}
                        </td>
                        <td className="px-3 py-3">
                          <span
                            className={`font-semibold ${
                              o.status === 'refunded' || o.status === 'cancelled'
                                ? 'text-[#56655F]'
                                : o.status === 'pending_ship'
                                  ? 'text-[#A98140]'
                                  : 'text-[#25604D]'
                            }`}
                          >
                            {ORDER_STATUS_CN[o.status] || o.status}
                          </span>
                        </td>
                        <td className="px-4 py-3 text-right">
                          {o.status === 'pending_ship' ? (
                            <div className="inline-flex items-center gap-1.5">
                              <input
                                type="text"
                                placeholder="顺丰运单号"
                                value={trackingInputs[o.id] || ''}
                                onChange={(e) =>
                                  setTrackingInputs((prev) => ({ ...prev, [o.id]: e.target.value }))
                                }
                                className="w-28 rounded-md border border-[#D8DDD7] bg-white px-2 py-1 text-[11px] font-mono"
                              />
                              <button
                                type="button"
                                onClick={() => handleShip(o.id)}
                                className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-[#162B25] text-white text-[11px] font-medium hover:bg-[#25604D] press-tactile"
                              >
                                <Truck className="w-3 h-3" />
                                <span>发货</span>
                              </button>
                            </div>
                          ) : (
                            <span className="text-[#56655F]">—</span>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </div>
      )}

      {tab === 'spaces' && (
        <div className="space-y-5">
          {/* Manual Room Lock Control */}
          <div className="card-admin rounded-xl p-4 space-y-3">
            <div className="flex items-center gap-1.5 text-xs font-semibold text-[#162B25]">
              <Lock className="w-4 h-4 text-[#A98140]" />
              <span>门店包场 / 维护手动锁房（实时阻断微信端线上约座）</span>
            </div>
            <div className="grid sm:grid-cols-5 gap-2 text-xs">
              <select
                value={lockStore}
                onChange={(e) => {
                  const st = e.target.value as StoreId;
                  setLockStore(st);
                  const first = spaces.find((s) => s.store_id === st);
                  if (first) setLockSpaceId(String(first.id));
                }}
                className="rounded-lg border border-[#D8DDD7] bg-white px-2.5 py-2"
              >
                <option value="wudadao">五大道茶社</option>
                <option value="yupinxuan">御品轩旗舰馆</option>
              </select>
              <select
                value={lockSpaceId}
                onChange={(e) => setLockSpaceId(e.target.value)}
                className="rounded-lg border border-[#D8DDD7] bg-white px-2.5 py-2"
              >
                {storeSpaces.map((s) => (
                  <option key={String(s.id)} value={String(s.id)}>
                    {String(s.name)}
                  </option>
                ))}
              </select>
              <input
                type="date"
                value={lockDate}
                onChange={(e) => setLockDate(e.target.value)}
                className="rounded-lg border border-[#D8DDD7] bg-white px-2.5 py-2 font-mono"
              />
              <select
                value={lockSlot}
                onChange={(e) => setLockSlot(e.target.value)}
                className="rounded-lg border border-[#D8DDD7] bg-white px-2.5 py-2 font-mono"
              >
                {['10:00-12:00', '14:00-16:00', '16:30-18:30', '19:00-21:00'].map((sl) => (
                  <option key={sl} value={sl}>
                    {sl}
                  </option>
                ))}
              </select>
              <button
                type="button"
                onClick={handleLockSpace}
                className="rounded-lg bg-[#162B25] text-[#F8F6F1] font-semibold hover:bg-[#25604D] press-tactile"
              >
                立即锁房
              </button>
            </div>
            <input
              type="text"
              value={lockReason}
              onChange={(e) => setLockReason(e.target.value)}
              placeholder="锁房原因（如临时政务包场/茶具维护）"
              className="w-full rounded-lg border border-[#D8DDD7] bg-[#F5F6F4]/60 px-3 py-2 text-xs"
            />

            {locks.length > 0 && (
              <div className="pt-2.5 border-t border-[#E3E6E2] flex flex-wrap gap-2">
                {locks.map((lk) => (
                  <div
                    key={String(lk.id)}
                    className="inline-flex items-center gap-2 bg-[#FAF5EA] border border-[#A98140]/35 rounded-lg px-3 py-1.5 text-xs"
                  >
                    <span className="font-mono text-[#162B25]">
                      {String(lk.space_id)} · {String(lk.book_date)} {String(lk.slot_time)}
                    </span>
                    <span className="text-[#56655F]">({String(lk.reason)})</span>
                    <button
                      type="button"
                      onClick={() => handleUnlockSpace(lk)}
                      className="text-[#A83B2E] inline-flex items-center gap-0.5 font-semibold hover:underline"
                    >
                      <Unlock className="w-3 h-3" /> 解锁
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Bookings Table */}
          {bookings.length === 0 ? (
            <EmptyState title="暂无茶社雅间预约记录" description="顾客在微信端完成雅间锁位后将实时同步至此。" />
          ) : (
            <div className="card-admin rounded-xl overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead className="bg-[#F5F6F4] text-[#56655F] border-b border-[#E3E6E2]">
                    <tr>
                      <th className="px-4 py-3 font-medium">雅间 / 门店</th>
                      <th className="px-3 py-3 font-medium">日期时段</th>
                      <th className="px-3 py-3 font-medium">茶客</th>
                      <th className="px-3 py-3 font-medium">核销码</th>
                      <th className="px-3 py-3 font-medium text-right">定金总额</th>
                      <th className="px-3 py-3 font-medium">状态</th>
                      <th className="px-4 py-3 font-medium text-right">店长特批</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#ECEFEA]">
                    {bookings.map((b) => (
                      <tr key={b.id} className="hover:bg-[#F5F6F4]/60">
                        <td className="px-4 py-3 font-semibold text-[#162B25]">
                          {b.spaceName} · {b.storeId === 'wudadao' ? '五大道' : '御品轩'}
                        </td>
                        <td className="px-3 py-3 font-mono">
                          {b.bookDate} {b.slotTime}
                        </td>
                        <td className="px-3 py-3">{b.userName}</td>
                        <td className="px-3 py-3 font-mono">{b.verifyCode}</td>
                        <td className="px-3 py-3 text-right tabular-nums font-medium">
                          {formatYuan(b.totalCents)}
                        </td>
                        <td className="px-3 py-3 font-semibold text-[#25604D]">{b.status}</td>
                        <td className="px-4 py-3 text-right">
                          {b.status === 'booked' ? (
                            <button
                              type="button"
                              onClick={() => handleOverrideRefund(b.id)}
                              className="px-2.5 py-1.5 rounded-lg border border-[#A83B2E]/40 text-[#A83B2E] text-[11px] font-medium hover:bg-[#FAEEEC] press-tactile"
                            >
                              特批免责全退
                            </button>
                          ) : (
                            <span className="text-[#56655F]">—</span>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </div>
      )}

      {tab === 'activities' && (
        <div className="card-admin rounded-xl overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-[#F5F6F4] text-[#56655F] border-b border-[#E3E6E2]">
                <tr>
                  <th className="px-4 py-3 font-medium">非遗活动场次</th>
                  <th className="px-3 py-3 font-medium">时间 / 地点</th>
                  <th className="px-3 py-3 font-medium">成团进度</th>
                  <th className="px-3 py-3 font-medium">状态</th>
                  <th className="px-4 py-3 font-medium text-right">成团管控</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#ECEFEA]">
                {activities.map((a) => {
                  const pct = Math.min(
                    100,
                    Math.round((a.seatsBooked / Math.max(1, a.seatsTotal)) * 100),
                  );
                  return (
                    <tr key={a.id} className="hover:bg-[#F5F6F4]/60">
                      <td className="px-4 py-3">
                        <div className="font-semibold text-[#162B25]">{a.title}</div>
                        <div className="text-[11px] text-[#56655F] mt-0.5">
                          {a.categoryLabel} · {a.tierLabel} · {a.feeText}
                        </div>
                      </td>
                      <td className="px-3 py-3 text-[#56655F]">
                        <div>{a.startTime}</div>
                        <div className="text-[11px] mt-0.5">{a.placeLabel}</div>
                      </td>
                      <td className="px-3 py-3 tabular-nums min-w-[140px]">
                        <div className="flex items-center justify-between text-[11px] mb-1">
                          <span className="font-semibold text-[#162B25]">
                            {a.seatsBooked} / {a.seatsTotal}
                          </span>
                          <span className="text-[#56655F]">满 {a.minGroup} 成团</span>
                        </div>
                        <div className="h-1.5 rounded-full bg-[#E3E6E2] overflow-hidden">
                          <div
                            className="h-full bg-[#25604D] rounded-full"
                            style={{ width: `${pct}%` }}
                          />
                        </div>
                      </td>
                      <td className="px-3 py-3 font-semibold text-[#25604D]">{a.status}</td>
                      <td className="px-4 py-3 text-right whitespace-nowrap space-x-2">
                        {a.status === 'open' ? (
                          <>
                            <button
                              type="button"
                              onClick={() => handleConfirmGroup(a.id)}
                              className="px-2.5 py-1.5 rounded-lg bg-[#25604D] text-white text-[11px] font-medium hover:bg-[#1e5040] press-tactile"
                            >
                              人工确认成团
                            </button>
                            <button
                              type="button"
                              onClick={() => handleCheckGroup(a.id)}
                              className="px-2.5 py-1.5 rounded-lg border border-[#A83B2E]/40 text-[#A83B2E] text-[11px] font-medium hover:bg-[#FAEEEC] press-tactile"
                            >
                              24h流团巡检
                            </button>
                          </>
                        ) : (
                          <span className="text-[#56655F]">已定稿</span>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
