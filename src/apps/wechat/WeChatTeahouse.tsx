import React, { useEffect, useState } from 'react';
import { Calendar, Clock, MapPin, ShieldAlert, X } from 'lucide-react';
import { formatYuan, wxApi, type WxSpacesPayload, type WxSpaceWithSlots } from '@/lib/api';
import { getMediaSrc } from '@/lib/media';
import { wxBridge } from '@/lib/wxBridge';
import { QrCodeSvg } from '@/components/BrandVisuals';
import { CardListSkeleton, EmptyState, InlineAlert } from '@/components/UiStates';
import type { SpaceBookingRecord, StoreId, UserCoupon, UserProfile } from '@shared/domain/types';

interface WeChatTeahouseProps {
  user: UserProfile;
  onDataMutated: () => Promise<void>;
}

export function WeChatTeahouse({ user, onDataMutated }: WeChatTeahouseProps) {
  const [storeId, setStoreId] = useState<StoreId>('wudadao');
  const [selectedDate, setSelectedDate] = useState<string>('');
  const [spacesData, setSpacesData] = useState<WxSpacesPayload | null>(null);
  const [loading, setLoading] = useState(true);
  const [bookings, setBookings] = useState<SpaceBookingRecord[]>([]);
  const [spaceCoupons, setSpaceCoupons] = useState<UserCoupon[]>([]);

  const [bookingModal, setBookingModal] = useState<{
    space: WxSpaceWithSlots;
    slotTime: string;
  } | null>(null);
  const [selectedAddons, setSelectedAddons] = useState<string[]>([]);
  const [selectedCouponId, setSelectedCouponId] = useState<string | null>(null);
  const [paymentMethod, setPaymentMethod] = useState<'wechat' | 'stored_value'>('wechat');
  const [submitting, setSubmitting] = useState(false);
  const [feedback, setFeedback] = useState<{ type: 'ok' | 'err'; text: string } | null>(null);
  const [qrCodeModal, setQrCodeModal] = useState<SpaceBookingRecord | null>(null);

  const loadData = async (targetStore: StoreId, targetDate?: string) => {
    setLoading(true);
    try {
      const sp = await wxApi.listSpaces(targetStore, targetDate || undefined);
      setSpacesData(sp);
      if (!selectedDate) setSelectedDate(sp.date);
      const [bkRes, cpRes] = await Promise.all([wxApi.listBookings(), wxApi.listCoupons()]);
      setBookings(bkRes.bookings);
      setSpaceCoupons(cpRes.myCoupons.filter((c) => c.status === 'unused' && c.type === 'space'));
    } catch {
      // ignore
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData(storeId, selectedDate || undefined);
  }, [storeId, selectedDate, user.id]);

  const toggleAddon = (id: string) => {
    setSelectedAddons((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id],
    );
  };

  const handleConfirmBooking = async () => {
    if (!bookingModal || !spacesData) return;
    setSubmitting(true);
    setFeedback(null);
    try {
      const addonsTotal = selectedAddons.reduce((sum, aid) => {
        const found = spacesData.addons.find((a) => a.id === aid);
        return sum + (found ? found.priceCents : 0);
      }, 0);
      const couponVal =
        selectedCouponId && bookingModal.space.isRoom
          ? spaceCoupons.find((c) => c.id === selectedCouponId)?.valueCents ?? 0
          : 0;
      const estimatedTotal = Math.max(
        1,
        bookingModal.space.depositCents + addonsTotal - couponVal,
      );

      await wxBridge.requestPayment(estimatedTotal, paymentMethod);
      const res = await wxApi.createBooking({
        storeId,
        spaceId: bookingModal.space.id,
        bookDate: spacesData.date,
        slotTime: bookingModal.slotTime,
        addonIds: selectedAddons,
        useSpaceCouponId: selectedCouponId,
        paymentMethod,
      });

      setBookingModal(null);
      setSelectedAddons([]);
      setSelectedCouponId(null);
      setFeedback({
        type: 'ok',
        text: `锁位成功！${res.summary}，核销码 ${res.verifyCode}（到店全额抵扣茶资）。`,
      });
      await onDataMutated();
      await loadData(storeId, spacesData.date);
    } catch (err) {
      setFeedback({ type: 'err', text: (err as Error).message });
    } finally {
      setSubmitting(false);
    }
  };

  const handleCancelBooking = async (bookingId: string, simulateLateWithin2h: boolean) => {
    setFeedback(null);
    try {
      const res = await wxApi.cancelBooking(bookingId, simulateLateWithin2h);
      setFeedback({
        type: 'ok',
        text: `${res.ruleApplied}：已退 ${formatYuan(res.refundCents)}${
          res.penaltyCents > 0 ? `，扣留违约金 ${formatYuan(res.penaltyCents)}` : ''
        }。`,
      });
      await onDataMutated();
      await loadData(storeId, selectedDate);
    } catch (err) {
      setFeedback({ type: 'err', text: (err as Error).message });
    }
  };

  const isFrozen = Boolean(
    user.bookingFrozenUntil && user.bookingFrozenUntil > new Date().toISOString(),
  );

  return (
    <div className="space-y-4 pb-8">
      {/* Teahouse Hero */}
      <div className="relative rounded-2xl overflow-hidden bg-[#162B25] shadow-[0_6px_20px_rgba(22,43,37,0.14)]">
        <div className="aspect-[16/9] relative">
          <img
            src={getMediaSrc('teahouse')}
            alt="五大道民国小洋楼老津衛茶社雅间"
            referrerPolicy="no-referrer"
            className="w-full h-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[#13241F]/92 via-[#13241F]/32 to-transparent" />
          <div className="absolute inset-x-0 bottom-0 p-4 text-[#F8F6F1]">
            <div className="text-[11px] font-medium text-[#DFC799]">
              整间 2 小时固定时段 · 到店定金全额抵扣茶资
            </div>
            <h2 className="font-heritage text-lg font-bold mt-0.5">津韵双店茶社空间预约</h2>
          </div>
        </div>
      </div>

      {isFrozen && (
        <div className="bg-[#FAEEEC] border border-[#A83B2E]/30 rounded-2xl p-3.5 flex items-start gap-2.5 text-xs text-[#8F2E23]">
          <ShieldAlert className="w-4 h-4 shrink-0 mt-0.5 text-[#A83B2E]" />
          <div className="leading-relaxed">
            因累计爽约 3 次，您的线上约座权限正处于 7 天冷静期（解封日期：
            {user.bookingFrozenUntil?.slice(0, 10)}）。可联系总部后台人工豁免。
          </div>
        </div>
      )}

      {feedback && (
        <InlineAlert
          type={feedback.type}
          text={feedback.text}
          onDismiss={() => setFeedback(null)}
        />
      )}

      {/* Dual-Store Selector */}
      <div className="grid grid-cols-2 gap-2.5">
        {[
          { id: 'wudadao' as StoreId, name: '五大道茶社', sub: '大理道民国洋楼' },
          { id: 'yupinxuan' as StoreId, name: '御品轩旗舰馆', sub: '海河畔商务旗舰' },
        ].map((st) => (
          <button
            key={st.id}
            type="button"
            onClick={() => setStoreId(st.id)}
            className={`min-h-[52px] rounded-2xl border px-3.5 py-2.5 text-left press-tactile ${
              storeId === st.id
                ? 'border-[#162B25] bg-[#162B25] text-[#F8F6F1] shadow-xs'
                : 'border-[#E5E0D5] bg-white text-[#162B25]'
            }`}
          >
            <div className="flex items-center gap-1.5 text-xs font-semibold">
              <MapPin
                className={`w-3.5 h-3.5 ${storeId === st.id ? 'text-[#DFC799]' : 'text-[#25604D]'}`}
              />
              <span>{st.name}</span>
            </div>
            <div
              className={`text-[10px] mt-0.5 ${
                storeId === st.id ? 'text-[#DFC799]' : 'text-[#5A6A63]'
              }`}
            >
              {st.sub}
            </div>
          </button>
        ))}
      </div>

      {/* 5-Day Date Strip */}
      {spacesData && (
        <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
          {spacesData.dates.map((d, idx) => (
            <button
              key={d}
              type="button"
              onClick={() => setSelectedDate(d)}
              className={`min-h-[38px] px-3.5 py-1.5 rounded-xl border text-xs whitespace-nowrap shrink-0 tabular-nums press-tactile ${
                spacesData.date === d
                  ? 'bg-[#25604D] text-white border-[#25604D] font-semibold'
                  : 'bg-white text-[#162B25] border-[#E5E0D5]'
              }`}
            >
              {idx === 0 ? '今天 ' : idx === 1 ? '明天 ' : ''}
              {d.slice(5)}
            </button>
          ))}
        </div>
      )}

      {/* Spaces & 2h Fixed Slot Capsules */}
      {loading && !spacesData ? (
        <CardListSkeleton count={3} />
      ) : (
        <div className="space-y-3">
          {spacesData?.spaces.map((sp) => (
            <div key={sp.id} className="card-boutique rounded-2xl p-4 space-y-3">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <div className="font-heritage text-[15px] font-bold text-[#162B25]">
                    {sp.name}
                  </div>
                  <div className="text-[11px] text-[#5A6A63] mt-0.5">
                    {sp.capacity} · {sp.tag} · {sp.feature}
                  </div>
                </div>
                <div className="text-right shrink-0">
                  <div className="text-sm font-bold text-[#A83B2E] tabular-nums">
                    {formatYuan(sp.depositCents)}
                  </div>
                  <div className="text-[10px] text-[#5A6A63]">定金可抵茶资</div>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-2 pt-1">
                {sp.slots.map((sl) => {
                  const avail = sl.status === 'avail' && !isFrozen;
                  return (
                    <button
                      key={sl.time}
                      type="button"
                      disabled={!avail}
                      onClick={() => setBookingModal({ space: sp, slotTime: sl.time })}
                      className={`min-h-[44px] rounded-xl border px-3 py-2 flex items-center justify-between text-xs press-tactile ${
                        avail
                          ? 'border-[#25604D]/35 bg-[#EAF2EE]/75 text-[#162B25] hover:bg-[#EAF2EE]'
                          : sl.status === 'locked'
                            ? 'border-[#A98140]/30 bg-[#F7F1E3] text-[#8A672F] cursor-not-allowed'
                            : 'border-[#E5E0D5] bg-[#F2EFE7] text-[#5A6A63] cursor-not-allowed'
                      }`}
                    >
                      <span className="font-mono text-[11px]">{sl.time}</span>
                      <span className="text-[11px] font-semibold">{sl.label}</span>
                    </button>
                  );
                })}
              </div>
            </div>
          ))}
        </div>
      )}

      {/* My Teahouse Bookings & Tiered Cancel Testing */}
      <section className="space-y-3 pt-3 border-t border-[#E5E0D5]">
        <div className="flex items-baseline justify-between gap-2">
          <h3 className="font-heritage text-sm font-bold text-[#162B25]">我的茶社预约</h3>
          <span className="text-[10px] text-[#5A6A63]">
            开场&gt;2h全退 · ≤2h扣50% · 超时爽约
          </span>
        </div>
        {bookings.length === 0 ? (
          <EmptyState
            title="暂无茶社预约"
            description="点击上方任意绿色可约时段，立即锁定 2 小时雅间或散座。"
          />
        ) : (
          bookings.map((bk) => (
            <div key={bk.id} className="card-boutique rounded-2xl p-3.5 space-y-2.5">
              <div className="flex items-center justify-between text-xs">
                <span className="font-heritage font-bold text-[#162B25]">{bk.spaceName}</span>
                <span
                  className={`font-semibold ${
                    bk.status === 'no_show'
                      ? 'text-[#A83B2E]'
                      : bk.status === 'cancelled'
                        ? 'text-[#5A6A63]'
                        : 'text-[#25604D]'
                  }`}
                >
                  {bk.status === 'booked'
                    ? '待到店核销'
                    : bk.status === 'verified'
                      ? '已核销开台'
                      : bk.status === 'no_show'
                        ? '超时爽约释位'
                        : '已取消退款'}
                </span>
              </div>
              <div className="flex items-center gap-3 text-[11px] text-[#5A6A63]">
                <span className="inline-flex items-center gap-1">
                  <Calendar className="w-3 h-3" /> {bk.bookDate}
                </span>
                <span className="inline-flex items-center gap-1 font-mono">
                  <Clock className="w-3 h-3" /> {bk.slotTime}
                </span>
                <span className="tabular-nums font-bold text-[#162B25] ml-auto">
                  {formatYuan(bk.totalCents)}
                </span>
              </div>
              {bk.addons.length > 0 && (
                <div className="text-[11px] text-[#5A6A63]">加购：{bk.addons.join('、')}</div>
              )}
              {bk.status === 'booked' && (
                <div className="flex flex-wrap items-center justify-end gap-2 pt-2 border-t border-[#EAE6DC]">
                  <button
                    type="button"
                    onClick={() => setQrCodeModal(bk)}
                    className="px-3 py-1.5 rounded-lg bg-[#162B25] text-white text-[11px] font-mono press-tactile"
                  >
                    核销码 {bk.verifyCode}
                  </button>
                  <button
                    type="button"
                    onClick={() => handleCancelBooking(bk.id, false)}
                    className="px-2.5 py-1.5 rounded-lg border border-[#E5E0D5] text-[#162B25] text-[11px] hover:bg-[#FAF8F4] press-tactile"
                  >
                    &gt;2h 全额退订
                  </button>
                  <button
                    type="button"
                    onClick={() => handleCancelBooking(bk.id, true)}
                    className="px-2.5 py-1.5 rounded-lg border border-[#A83B2E]/35 text-[#A83B2E] text-[11px] hover:bg-[#FAEEEC] press-tactile"
                  >
                    模拟≤2h退订(扣50%)
                  </button>
                </div>
              )}
            </div>
          ))
        )}
      </section>

      {/* Booking Confirmation Sheet */}
      {bookingModal && spacesData && (
        <div className="fixed inset-0 z-50 bg-[#0F1E1A]/60 backdrop-blur-[2px] flex items-end sm:items-center justify-center p-0 sm:p-4">
          <div className="w-full max-w-[400px] bg-[#F8F6F1] rounded-t-3xl sm:rounded-2xl p-4 space-y-3.5 border border-[#E5E0D5] shadow-2xl">
            <div className="w-10 h-1 rounded-full bg-black/15 mx-auto sm:hidden" />
            <div className="flex items-center justify-between border-b border-[#EAE6DC] pb-2.5">
              <div>
                <h3 className="font-heritage text-base font-bold text-[#162B25]">
                  确认预约 · {bookingModal.space.name}
                </h3>
                <div className="text-[11px] text-[#5A6A63] font-mono mt-0.5">
                  {spacesData.date} · {bookingModal.slotTime}
                </div>
              </div>
              <button
                type="button"
                aria-label="关闭预约确认"
                onClick={() => setBookingModal(null)}
                className="w-8 h-8 rounded-full bg-white border border-[#E5E0D5] flex items-center justify-center"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="space-y-1.5">
              <div className="text-xs font-semibold text-[#162B25]">随雅间加购茶点 / 非遗讲解</div>
              {spacesData.addons.map((ad) => (
                <label
                  key={ad.id}
                  className="flex items-center justify-between bg-white border border-[#E5E0D5] rounded-xl px-3.5 py-2.5 text-xs"
                >
                  <span>{ad.label}</span>
                  <input
                    type="checkbox"
                    checked={selectedAddons.includes(ad.id)}
                    onChange={() => toggleAddon(ad.id)}
                    className="accent-[#25604D] w-4 h-4"
                  />
                </label>
              ))}
            </div>

            {bookingModal.space.isRoom && spaceCoupons.length > 0 && (
              <div className="space-y-1.5">
                <div className="text-xs font-semibold text-[#162B25]">雅间抵用券</div>
                {spaceCoupons.map((cp) => (
                  <label
                    key={cp.id}
                    className="flex items-center justify-between bg-white border border-[#E5E0D5] rounded-xl px-3.5 py-2.5 text-xs"
                  >
                    <span>
                      {cp.name}（-{formatYuan(cp.valueCents)}）
                    </span>
                    <input
                      type="checkbox"
                      checked={selectedCouponId === cp.id}
                      onChange={(e) => setSelectedCouponId(e.target.checked ? cp.id : null)}
                      className="accent-[#25604D] w-4 h-4"
                    />
                  </label>
                ))}
              </div>
            )}

            <div className="grid grid-cols-2 gap-2 text-xs">
              <button
                type="button"
                onClick={() => setPaymentMethod('wechat')}
                className={`min-h-[42px] rounded-xl border px-3 press-tactile ${
                  paymentMethod === 'wechat'
                    ? 'border-[#25604D] bg-[#EAF2EE] font-semibold text-[#162B25]'
                    : 'border-[#E5E0D5] bg-white text-[#5A6A63]'
                }`}
              >
                微信支付定金
              </button>
              <button
                type="button"
                onClick={() => setPaymentMethod('stored_value')}
                className={`min-h-[42px] rounded-xl border px-3 press-tactile ${
                  paymentMethod === 'stored_value'
                    ? 'border-[#25604D] bg-[#EAF2EE] font-semibold text-[#162B25]'
                    : 'border-[#E5E0D5] bg-white text-[#5A6A63]'
                }`}
              >
                储值余额扣款
              </button>
            </div>

            <button
              type="button"
              disabled={submitting}
              onClick={handleConfirmBooking}
              className="w-full min-h-[46px] rounded-xl bg-[#162B25] text-[#F8F6F1] text-sm font-semibold hover:bg-[#25604D] disabled:opacity-50 press-tactile"
            >
              {submitting ? '正在校验并发锁位...' : '支付定金并锁位'}
            </button>
          </div>
        </div>
      )}

      {qrCodeModal && (
        <div className="fixed inset-0 z-50 bg-[#0F1E1A]/60 backdrop-blur-[2px] flex items-center justify-center p-4">
          <div className="w-full max-w-[300px] bg-white rounded-2xl p-5 border border-[#E5E0D5] shadow-2xl text-center space-y-3">
            <div className="flex items-center justify-between">
              <span className="font-heritage font-bold text-sm text-[#162B25]">雅间核销码</span>
              <button
                type="button"
                aria-label="关闭雅间核销码"
                onClick={() => setQrCodeModal(null)}
                className="w-7 h-7 rounded-full bg-[#F8F6F1] flex items-center justify-center"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="flex justify-center">
              <QrCodeSvg code={qrCodeModal.verifyCode} size={144} />
            </div>
            <div className="font-mono text-2xl font-bold tracking-widest text-[#162B25]">
              {qrCodeModal.verifyCode}
            </div>
            <div className="text-[11px] text-[#5A6A63]">
              {qrCodeModal.spaceName} · {qrCodeModal.bookDate} {qrCodeModal.slotTime}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
