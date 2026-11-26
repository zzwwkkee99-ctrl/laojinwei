import React, { useEffect, useState } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  Clock,
  QrCode,
  ScanLine,
  Store,
  X,
} from 'lucide-react';
import { formatYuan, staffApi, type StaffQueuesPayload } from '@/lib/api';
import { wxBridge } from '@/lib/wxBridge';
import { CardListSkeleton, EmptyState, InlineAlert } from '@/components/UiStates';
import type { UserProfile } from '@shared/domain/types';

interface StaffWorkbenchProps {
  staffUser: UserProfile;
}

export function StaffWorkbench({ staffUser }: StaffWorkbenchProps) {
  const [data, setData] = useState<StaffQueuesPayload | null>(null);
  const [loading, setLoading] = useState(true);
  const [queueTab, setQueueTab] = useState<'pickup' | 'booking' | 'activity' | 'verified'>(
    'pickup',
  );
  const [manualCode, setManualCode] = useState('');
  const [busy, setBusy] = useState(false);
  const [feedback, setFeedback] = useState<{ type: 'ok' | 'err'; text: string } | null>(null);

  const loadQueues = async () => {
    setLoading(true);
    try {
      const res = await staffApi.queues();
      setData(res);
    } catch (err) {
      setFeedback({ type: 'err', text: (err as Error).message });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadQueues();
  }, [staffUser.id]);

  const handleVerify = async (code: string) => {
    const trimmed = code.trim();
    if (!/^\d{6}$/.test(trimmed)) {
      setFeedback({ type: 'err', text: '请输入完整的 6 位数字核销码' });
      return;
    }
    setBusy(true);
    setFeedback(null);
    try {
      wxBridge.scanCode(trimmed);
      const res = await staffApi.verifyCode(trimmed);
      setManualCode('');
      setFeedback({
        type: 'ok',
        text: `核销成功！${res.itemsSummary} · 已自动入账成长值 +${res.growthDelta}、积分 +${res.pointsDelta}${
          res.careCouponGranted ? '，并触发门店复购关怀券发放' : ''
        }。`,
      });
      await loadQueues();
    } catch (err) {
      setFeedback({ type: 'err', text: (err as Error).message });
    } finally {
      setBusy(false);
    }
  };

  const handleMarkReady = async (orderId: string) => {
    setBusy(true);
    setFeedback(null);
    try {
      await staffApi.markPickupReady(orderId);
      setFeedback({
        type: 'ok',
        text: '已确认备货完成，并向顾客推送微信「待取茶」订阅消息。',
      });
      await loadQueues();
    } catch (err) {
      setFeedback({ type: 'err', text: (err as Error).message });
    } finally {
      setBusy(false);
    }
  };

  const handleNoShow = async (bookingId: string) => {
    setBusy(true);
    setFeedback(null);
    try {
      const res = await staffApi.markNoShow(bookingId);
      setFeedback({
        type: 'ok',
        text: res.triggeredFreeze
          ? `已超时 30 分钟释位，顾客累计爽约达 3 次，线上约座资格已自动冻结 7 天。`
          : `已超时释位并记录爽约 ${res.nextNoShows}/3 次，定金按章程不予退还。`,
      });
      await loadQueues();
    } catch (err) {
      setFeedback({ type: 'err', text: (err as Error).message });
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="space-y-4 pb-8">
      {/* Bound Store Isolation Banner */}
      <div className="bg-gradient-to-br from-[#162B25] to-[#0D1A16] text-[#F8F6F1] rounded-2xl p-4 shadow-[0_8px_22px_rgba(22,43,37,0.18)] space-y-2">
        <div className="flex items-center justify-between text-[11px] text-[#DFC799]">
          <span className="inline-flex items-center gap-1.5 font-medium">
            <Store className="w-3.5 h-3.5" /> 微信门店核销端 · 门店严格隔离
          </span>
          <span className="font-medium">{staffUser.name}</span>
        </div>
        <h2 className="font-heritage text-lg font-bold">
          {data?.store.name || (staffUser.storeId === 'wudadao' ? '五大道茶社' : '御品轩旗舰馆')}
        </h2>
        <div className="text-[11px] text-[#D5DDD9] leading-relaxed">
          仅可核销本门店单据，严禁跨门店扫码串货；核销后自动触发会员成长值与复购关怀券。
        </div>
      </div>

      {/* 6-Digit Scan / Manual Verify Console */}
      <div className="card-boutique rounded-2xl p-4 space-y-2.5">
        <div className="flex items-center gap-1.5 text-xs font-semibold text-[#162B25]">
          <ScanLine className="w-4 h-4 text-[#25604D]" />
          <span>一码通用核销（自提 / 雅间 / 活动签到）</span>
        </div>
        <div className="flex items-center gap-2">
          <div className="relative flex-1">
            <input
              type="text"
              maxLength={6}
              placeholder="输入 6 位核销码"
              value={manualCode}
              onChange={(e) => setManualCode(e.target.value.replace(/\D/g, '').slice(0, 6))}
              className="w-full rounded-xl border border-[#E5E0D5] bg-[#FAF8F4] pl-3.5 pr-8 py-2.5 text-sm font-mono tracking-[0.22em] text-[#162B25]"
            />
            {manualCode && (
              <button
                type="button"
                aria-label="清空核销码"
                onClick={() => setManualCode('')}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[#5A6A63] hover:text-[#162B25]"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>
          <button
            type="button"
            disabled={busy || manualCode.length !== 6}
            onClick={() => handleVerify(manualCode)}
            className="min-h-[42px] px-4 rounded-xl bg-[#25604D] text-white text-xs font-semibold hover:bg-[#1e5040] disabled:opacity-40 shrink-0 press-tactile"
          >
            确认核销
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

      {/* 3 Queues + Today's Verified Tabs */}
      <div className="grid grid-cols-4 gap-1 bg-[#ECE7DC] p-1 rounded-xl text-[11px] font-medium">
        {[
          { id: 'pickup' as const, label: `自提(${data?.queues.pickup.length ?? 0})` },
          { id: 'booking' as const, label: `雅间(${data?.queues.booking.length ?? 0})` },
          { id: 'activity' as const, label: `活动(${data?.queues.activity.length ?? 0})` },
          { id: 'verified' as const, label: `已核销(${data?.verifiedToday.length ?? 0})` },
        ].map((t) => (
          <button
            key={t.id}
            type="button"
            onClick={() => setQueueTab(t.id)}
            className={`min-h-[36px] rounded-lg tabular-nums press-tactile ${
              queueTab === t.id
                ? 'bg-white text-[#162B25] font-semibold shadow-xs'
                : 'text-[#5A6A63]'
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {loading && !data ? (
        <CardListSkeleton count={3} />
      ) : (
        <>
          {queueTab === 'pickup' && (
            <div className="space-y-2.5">
              {data?.queues.pickup.length === 0 ? (
                <EmptyState
                  title="暂无待自提取茶单据"
                  description="顾客在本门店下单自提并支付后，待备货与待核销队列将实时显示。"
                />
              ) : (
                data?.queues.pickup.map((item) => (
                  <div key={item.id} className="card-boutique rounded-2xl p-3.5 space-y-2.5">
                    <div className="flex items-center justify-between text-[11px]">
                      <span className="font-mono text-[#5A6A63]">{item.orderNo}</span>
                      <span className="font-semibold text-[#A98140]">
                        {item.status === 'pending_prep' ? '待门店备茶' : '备货完成 · 待提'}
                      </span>
                    </div>
                    <div className="text-xs font-semibold text-[#162B25]">{item.itemsSummary}</div>
                    <div className="flex items-center justify-between text-[11px] text-[#5A6A63]">
                      <span>
                        顾客：{item.userName} ({item.userPhone})
                      </span>
                      <span className="font-mono font-bold text-[#162B25]">
                        码 {item.verifyCode}
                      </span>
                    </div>
                    <div className="flex items-center justify-end gap-2 pt-2.5 border-t border-[#EAE6DC]">
                      {item.status === 'pending_prep' && (
                        <button
                          type="button"
                          disabled={busy}
                          onClick={() => handleMarkReady(item.id)}
                          className="px-3 py-1.5 rounded-lg border border-[#25604D] text-[#25604D] text-xs font-semibold hover:bg-[#EAF2EE] press-tactile"
                        >
                          确认备货完成
                        </button>
                      )}
                      <button
                        type="button"
                        disabled={busy}
                        onClick={() => handleVerify(item.verifyCode)}
                        className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-[#162B25] text-[#F8F6F1] text-xs font-semibold hover:bg-[#25604D] press-tactile"
                      >
                        <QrCode className="w-3.5 h-3.5" />
                        <span>模拟扫码核销</span>
                      </button>
                    </div>
                  </div>
                ))
              )}
            </div>
          )}

          {queueTab === 'booking' && (
            <div className="space-y-2.5">
              {data?.queues.booking.length === 0 ? (
                <EmptyState
                  title="暂无待核销茶社雅间"
                  description="当前门店今日及未来暂无待到店核销的雅间预约。"
                />
              ) : (
                data?.queues.booking.map((bk) => (
                  <div key={bk.id} className="card-boutique rounded-2xl p-3.5 space-y-2.5">
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-heritage font-bold text-[#162B25]">
                        {bk.spaceName}
                      </span>
                      <span className="font-mono text-[#25604D] font-bold">
                        码 {bk.verifyCode}
                      </span>
                    </div>
                    <div className="flex items-center gap-3 text-[11px] text-[#5A6A63]">
                      <span className="inline-flex items-center gap-1 font-mono">
                        <Clock className="w-3 h-3" /> {bk.bookDate} {bk.slotTime}
                      </span>
                      <span>
                        {bk.userName} · {formatYuan(bk.totalCents)}
                      </span>
                    </div>
                    <div className="flex items-center justify-end gap-2 pt-2.5 border-t border-[#EAE6DC]">
                      <button
                        type="button"
                        disabled={busy}
                        onClick={() => handleNoShow(bk.id)}
                        className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-[#A83B2E]/35 text-[#A83B2E] text-[11px] font-medium hover:bg-[#FAEEEC] press-tactile"
                      >
                        <AlertTriangle className="w-3.5 h-3.5" />
                        <span>超时30分释位爽约</span>
                      </button>
                      <button
                        type="button"
                        disabled={busy}
                        onClick={() => handleVerify(bk.verifyCode)}
                        className="px-3 py-1.5 rounded-lg bg-[#162B25] text-[#F8F6F1] text-xs font-semibold hover:bg-[#25604D] press-tactile"
                      >
                        扫码开台核销
                      </button>
                    </div>
                  </div>
                ))
              )}
            </div>
          )}

          {queueTab === 'activity' && (
            <div className="space-y-2.5">
              {data?.queues.activity.length === 0 ? (
                <EmptyState
                  title="暂无待签到文化活动"
                  description="本门店当前无待核销签到的非遗文化活动报名记录。"
                />
              ) : (
                data?.queues.activity.map((ac) => (
                  <div key={ac.id} className="card-boutique rounded-2xl p-3.5 space-y-2.5">
                    <div className="font-heritage text-xs font-bold text-[#162B25]">
                      {ac.activityTitle}
                    </div>
                    <div className="flex items-center justify-between text-[11px] text-[#5A6A63]">
                      <span>
                        {ac.attendeeName}（{ac.companions} 席）· {ac.startTime}
                      </span>
                      <span className="font-mono font-bold text-[#162B25]">
                        码 {ac.verifyCode}
                      </span>
                    </div>
                    <div className="flex justify-end pt-2 border-t border-[#EAE6DC]">
                      <button
                        type="button"
                        disabled={busy}
                        onClick={() => handleVerify(ac.verifyCode)}
                        className="px-3 py-1.5 rounded-lg bg-[#162B25] text-[#F8F6F1] text-xs font-semibold hover:bg-[#25604D] press-tactile"
                      >
                        扫码活动签到
                      </button>
                    </div>
                  </div>
                ))
              )}
            </div>
          )}

          {queueTab === 'verified' && (
            <div className="space-y-2.5">
              {data?.verifiedToday.length === 0 ? (
                <EmptyState
                  title="今日暂无已核销单据"
                  description="完成自提、雅间或活动签到核销后，流水将在此处汇总展示。"
                />
              ) : (
                data?.verifiedToday.map((v) => (
                  <div
                    key={v.id}
                    className="card-boutique rounded-2xl p-3.5 flex items-center justify-between gap-2 text-xs"
                  >
                    <div className="min-w-0">
                      <div className="flex items-center gap-1.5 text-[#25604D] font-semibold">
                        <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
                        <span className="truncate">{v.itemsSummary}</span>
                      </div>
                      <div className="text-[10px] text-[#5A6A63] mt-0.5">
                        {v.userName} · 码 {v.verifyCode} · 核销员 {v.verifiedBy}
                      </div>
                    </div>
                    <span className="font-bold text-[#162B25] tabular-nums shrink-0">
                      {formatYuan(v.payableCents)}
                    </span>
                  </div>
                ))
              )}
            </div>
          )}
        </>
      )}
    </div>
  );
}
