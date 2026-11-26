import React, { useEffect, useState } from 'react';
import { Calendar, Lock, MapPin, QrCode, Users, X } from 'lucide-react';
import { wxApi } from '@/lib/api';
import { getMediaSrc } from '@/lib/media';
import { QrCodeSvg } from '@/components/BrandVisuals';
import { CardListSkeleton, EmptyState, InlineAlert } from '@/components/UiStates';
import type { ActivityRecord, UserProfile } from '@shared/domain/types';

interface WeChatActivitiesProps {
  user: UserProfile;
  onDataMutated: () => Promise<void>;
}

const IP_TABS = [
  { id: 'all', label: '全部活动' },
  { id: 'tasting', label: '张氏品鉴会' },
  { id: 'craft', label: '茉莉窨制课' },
  { id: 'xiangsheng', label: '相声茶局' },
  { id: 'solar', label: '节气雅集' },
];

export function WeChatActivities({ user, onDataMutated }: WeChatActivitiesProps) {
  const [activities, setActivities] = useState<ActivityRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [tab, setTab] = useState('all');
  const [selectedAct, setSelectedAct] = useState<ActivityRecord | null>(null);
  const [attendeeName, setAttendeeName] = useState(user.name);
  const [attendeePhone, setAttendeePhone] = useState(user.phone);
  const [companions, setCompanions] = useState(1);
  const [submitting, setSubmitting] = useState(false);
  const [feedback, setFeedback] = useState<{ type: 'ok' | 'err'; text: string } | null>(null);
  const [checkinModal, setCheckinModal] = useState<{
    title: string;
    code: string;
    place: string;
  } | null>(null);

  const loadActivities = async () => {
    setLoading(true);
    try {
      const res = await wxApi.listActivities();
      setActivities(res.activities);
    } catch {
      // ignore
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    setAttendeeName(user.name);
    setAttendeePhone(user.phone);
    loadActivities();
  }, [user.id]);

  const handleRegister = async () => {
    if (!selectedAct) return;
    setSubmitting(true);
    setFeedback(null);
    try {
      const res = await wxApi.registerActivity(selectedAct.id, {
        attendeeName,
        attendeePhone,
        companions,
      });
      setSelectedAct(null);
      setFeedback({
        type: 'ok',
        text: `报名占位成功！电子签到码 ${res.verifyCode} 已发放，开场前 24h 若未达最低成团人数将自动流团全退。`,
      });
      await onDataMutated();
      await loadActivities();
    } catch (err) {
      setFeedback({ type: 'err', text: (err as Error).message });
    } finally {
      setSubmitting(false);
    }
  };

  const filtered =
    tab === 'all' ? activities : activities.filter((a) => a.category === tab);

  return (
    <div className="space-y-4 pb-8">
      {/* Salon Hero */}
      <div className="relative rounded-2xl overflow-hidden bg-[#162B25] shadow-[0_6px_20px_rgba(22,43,37,0.14)]">
        <div className="aspect-[16/9] relative">
          <img
            src={getMediaSrc('salon')}
            alt="天津老津衛非遗茉莉花茶手工拼配研习课"
            referrerPolicy="no-referrer"
            className="w-full h-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[#13241F]/92 via-[#13241F]/35 to-transparent" />
          <div className="absolute inset-x-0 bottom-0 p-4 text-[#F8F6F1]">
            <div className="text-[11px] font-medium text-[#DFC799]">
              四大非遗文化 IP · 会员等级分级准入
            </div>
            <h2 className="font-heritage text-lg font-bold mt-0.5">津味非遗茶文化体验局</h2>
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

      {/* IP Category Tabs */}
      <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
        {IP_TABS.map((t) => (
          <button
            key={t.id}
            type="button"
            onClick={() => setTab(t.id)}
            className={`px-3 py-1.5 rounded-lg text-xs whitespace-nowrap shrink-0 border press-tactile ${
              tab === t.id
                ? 'bg-[#162B25] text-[#F8F6F1] border-[#162B25] font-medium'
                : 'bg-white text-[#5A6A63] border-[#E5E0D5]'
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {/* Activity Cards */}
      {loading && activities.length === 0 ? (
        <CardListSkeleton count={3} />
      ) : filtered.length === 0 ? (
        <EmptyState
          title="该类目暂无开放场次"
          description="切换其他文化 IP 类目，探索张氏品鉴会、茉莉窨制课与津味相声茶局。"
          actionLabel="查看全部活动"
          onAction={() => setTab('all')}
        />
      ) : (
        <div className="space-y-3">
          {filtered.map((act) => {
            const pct = Math.min(
              100,
              Math.round((act.seatsBooked / Math.max(1, act.seatsTotal)) * 100),
            );
            const lockedByTier = user.level < act.tierGate;
            const isCancelled = act.status === 'cancelled_auto';
            const reg = act.userRegistration;
            const remaining = Math.max(0, act.seatsTotal - act.seatsBooked);

            return (
              <div key={act.id} className="card-boutique rounded-2xl p-4 space-y-3">
                <div className="flex items-center justify-between text-[11px]">
                  <span className="font-semibold text-[#A98140]">{act.categoryLabel}</span>
                  <span
                    className={`font-medium ${
                      act.status === 'confirmed'
                        ? 'text-[#25604D]'
                        : isCancelled
                          ? 'text-[#A83B2E]'
                          : 'text-[#5A6A63]'
                    }`}
                  >
                    {act.status === 'confirmed'
                      ? '已确认成团'
                      : isCancelled
                        ? '已自动流团退款'
                        : `满 ${act.minGroup} 人成团`}
                  </span>
                </div>

                <div>
                  <div className="font-heritage text-[15px] font-bold text-[#162B25] leading-snug">
                    {act.title}
                  </div>
                  <p className="text-xs text-[#5A6A63] leading-relaxed mt-1">{act.description}</p>
                </div>

                <div className="space-y-1 text-[11px] text-[#5A6A63]">
                  <div className="flex items-center gap-1.5">
                    <Calendar className="w-3.5 h-3.5 text-[#25604D] shrink-0" />
                    <span>{act.startTime}</span>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <MapPin className="w-3.5 h-3.5 text-[#25604D] shrink-0" />
                    <span>{act.placeLabel}</span>
                  </div>
                </div>

                {/* Seat Progress */}
                <div className="space-y-1.5">
                  <div className="flex items-center justify-between text-[11px] tabular-nums">
                    <span className="inline-flex items-center gap-1 text-[#5A6A63]">
                      <Users className="w-3 h-3" /> 已报 {act.seatsBooked}/{act.seatsTotal} 席 · 余{' '}
                      {remaining} 席
                    </span>
                    <span className="text-[#162B25] font-semibold">{act.tierLabel}</span>
                  </div>
                  <div className="h-1.5 rounded-full bg-[#ECE7DC] overflow-hidden">
                    <div
                      className={`h-full rounded-full transition-all ${
                        isCancelled ? 'bg-[#A83B2E]/60' : 'bg-[#25604D]'
                      }`}
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                </div>

                <div className="flex items-center justify-between pt-2.5 border-t border-[#EAE6DC]">
                  <span className="text-sm font-bold text-[#A83B2E] tabular-nums">
                    {act.feeText}
                  </span>

                  {reg ? (
                    <button
                      type="button"
                      onClick={() =>
                        setCheckinModal({
                          title: act.title,
                          code: reg.verifyCode,
                          place: act.placeLabel,
                        })
                      }
                      className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-[#25604D] text-white text-xs font-medium press-tactile"
                    >
                      <QrCode className="w-3.5 h-3.5" />
                      <span>电子签到码 {reg.verifyCode}</span>
                    </button>
                  ) : isCancelled ? (
                    <span className="text-xs text-[#5A6A63]">场次已取消</span>
                  ) : lockedByTier ? (
                    <span className="inline-flex items-center gap-1 text-xs font-medium text-[#A83B2E]">
                      <Lock className="w-3.5 h-3.5" />
                      <span>需 {act.tierLabel}</span>
                    </span>
                  ) : (
                    <button
                      type="button"
                      disabled={act.seatsBooked >= act.seatsTotal}
                      onClick={() => {
                        setCompanions(1);
                        setSelectedAct(act);
                      }}
                      className="px-3.5 py-2 rounded-xl bg-[#162B25] text-[#F8F6F1] text-xs font-semibold hover:bg-[#25604D] disabled:opacity-40 press-tactile"
                    >
                      {act.seatsBooked >= act.seatsTotal ? '席位已满' : '立即报名占位'}
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Registration Modal */}
      {selectedAct && (
        <div className="fixed inset-0 z-50 bg-[#0F1E1A]/60 backdrop-blur-[2px] flex items-end sm:items-center justify-center p-0 sm:p-4">
          <div className="w-full max-w-[390px] bg-[#F8F6F1] rounded-t-3xl sm:rounded-2xl p-4 space-y-3.5 border border-[#E5E0D5] shadow-2xl">
            <div className="w-10 h-1 rounded-full bg-black/15 mx-auto sm:hidden" />
            <div className="flex items-center justify-between border-b border-[#EAE6DC] pb-2.5">
              <h3 className="font-heritage text-sm font-bold text-[#162B25]">
                {selectedAct.title}
              </h3>
              <button
                type="button"
                aria-label="关闭活动报名"
                onClick={() => setSelectedAct(null)}
                className="w-7 h-7 rounded-full bg-white border border-[#E5E0D5] flex items-center justify-center"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="space-y-2.5 text-xs">
              <div>
                <label className="block text-[#5A6A63] mb-1">参会人姓名</label>
                <input
                  type="text"
                  value={attendeeName}
                  onChange={(e) => setAttendeeName(e.target.value)}
                  className="w-full rounded-xl border border-[#E5E0D5] bg-white px-3 py-2.5"
                />
              </div>
              <div>
                <label className="block text-[#5A6A63] mb-1">联系手机号</label>
                <input
                  type="text"
                  value={attendeePhone}
                  onChange={(e) => setAttendeePhone(e.target.value)}
                  className="w-full rounded-xl border border-[#E5E0D5] bg-white px-3 py-2.5"
                />
              </div>
              <div>
                <label className="block text-[#5A6A63] mb-1">
                  占位数（免费特邀场限 1 席，其余最多 4 席）
                </label>
                <select
                  value={companions}
                  disabled={selectedAct.feeCents === 0 && selectedAct.pointsCost === 0}
                  onChange={(e) => setCompanions(Number(e.target.value))}
                  className="w-full rounded-xl border border-[#E5E0D5] bg-white px-3 py-2.5"
                >
                  {[1, 2, 3, 4].map((n) => (
                    <option key={n} value={n}>
                      {n} 席
                    </option>
                  ))}
                </select>
              </div>
            </div>
            <div className="text-[11px] text-[#5A6A63] bg-white border border-[#E5E0D5] rounded-xl p-3 leading-relaxed">
              成团保障：开场前 24 小时人数不足 {selectedAct.minGroup}{' '}
              人系统自动流团，全额原路退还费用/积分并补发致歉券。
            </div>
            <button
              type="button"
              disabled={submitting}
              onClick={handleRegister}
              className="w-full min-h-[46px] rounded-xl bg-[#162B25] text-[#F8F6F1] text-sm font-semibold hover:bg-[#25604D] disabled:opacity-50 press-tactile"
            >
              {submitting ? '正在占位...' : `确认报名（${selectedAct.feeText}）`}
            </button>
          </div>
        </div>
      )}

      {/* Electronic Check-in QR Modal */}
      {checkinModal && (
        <div className="fixed inset-0 z-50 bg-[#0F1E1A]/60 backdrop-blur-[2px] flex items-center justify-center p-4">
          <div className="w-full max-w-[300px] bg-white rounded-2xl p-5 border border-[#E5E0D5] shadow-2xl text-center space-y-3">
            <div className="flex items-center justify-between">
              <span className="font-heritage font-bold text-sm text-[#162B25]">活动电子签到码</span>
              <button
                type="button"
                aria-label="关闭活动签到码"
                onClick={() => setCheckinModal(null)}
                className="w-7 h-7 rounded-full bg-[#F8F6F1] flex items-center justify-center"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="text-xs font-medium text-[#162B25]">{checkinModal.title}</div>
            <div className="flex justify-center">
              <QrCodeSvg code={checkinModal.code} size={144} />
            </div>
            <div className="font-mono text-2xl font-bold tracking-widest text-[#162B25]">
              {checkinModal.code}
            </div>
            <div className="text-[11px] text-[#5A6A63]">{checkinModal.place}</div>
          </div>
        </div>
      )}
    </div>
  );
}
