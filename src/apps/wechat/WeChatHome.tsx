import React, { useState } from 'react';
import {
  ChevronRight,
  Coffee,
  MapPin,
  ShoppingBag,
  Sparkles,
  Store,
  Ticket,
} from 'lucide-react';
import { formatYuan, type WxBootstrapData } from '@/lib/api';
import { getMediaSrc } from '@/lib/media';
import type { ProductItem, StoreId } from '@shared/domain/types';

interface WeChatHomeProps {
  bootstrap: WxBootstrapData;
  nearestStoreId: StoreId;
  onNavigateTab: (tab: string) => void;
  onOpenProduct: (product: ProductItem) => void;
  onSelectStoreForPickup: (storeId: StoreId) => void;
}

export function WeChatHome({
  bootstrap,
  nearestStoreId,
  onNavigateTab,
  onOpenProduct,
  onSelectStoreForPickup,
}: WeChatHomeProps) {
  const [bannerIdx, setBannerIdx] = useState(0);
  const banners = bootstrap.banners;
  const activeBanner = banners[bannerIdx % Math.max(1, banners.length)];
  const nearestStore =
    bootstrap.stores.find((s) => s.id === nearestStoreId) || bootstrap.stores[0];

  return (
    <div className="space-y-5 pb-7">
      {/* Editorial CMS Hero Banner */}
      {activeBanner && (
        <div className="relative rounded-2xl overflow-hidden bg-[#162B25] shadow-[0_6px_22px_rgba(22,43,37,0.14)]">
          <div className="aspect-[16/10] w-full relative">
            <img
              src={getMediaSrc(activeBanner.imageKey)}
              alt={activeBanner.title}
              referrerPolicy="no-referrer"
              className="w-full h-full object-cover"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-[#13241F]/94 via-[#13241F]/38 to-transparent" />
            <div className="absolute inset-x-0 bottom-0 p-4 text-[#F8F6F1]">
              <div className="text-[11px] font-medium tracking-wider text-[#DFC799]">
                {activeBanner.kicker}
              </div>
              <h2 className="font-heritage text-[19px] font-bold leading-snug mt-0.5 text-balance">
                {activeBanner.title}
              </h2>
              <p className="text-xs text-[#E5E0D5] mt-1 line-clamp-1">{activeBanner.subtitle}</p>
              <div className="flex items-center justify-between mt-3">
                <button
                  type="button"
                  onClick={() => onNavigateTab(activeBanner.targetTab || 'mall')}
                  className="inline-flex items-center gap-1 px-3.5 py-1.5 rounded-lg bg-[#A98140] text-[#142520] text-xs font-semibold hover:bg-[#be9652] press-tactile"
                >
                  <span>{activeBanner.ctaLabel}</span>
                  <ChevronRight className="w-3.5 h-3.5" />
                </button>
                {banners.length > 1 && (
                  <div className="flex items-center gap-1.5">
                    {banners.map((b, i) => (
                      <button
                        key={b.id}
                        type="button"
                        aria-label={`切换海报 ${i + 1}`}
                        onClick={() => setBannerIdx(i)}
                        className={`h-1.5 rounded-full transition-all ${
                          i === bannerIdx % banners.length
                            ? 'w-5 bg-[#DFC799]'
                            : 'w-1.5 bg-white/40'
                        }`}
                      />
                    ))}
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* 4 Core Shortcuts (Circular Celadon Medallions, >= 44px touch targets) */}
      <div className="card-boutique rounded-2xl p-3 grid grid-cols-4 gap-1.5">
        {[
          { label: '全渠道买茶', sub: '快递/自提', tab: 'mall', icon: ShoppingBag },
          { label: '约茶社雅间', sub: '2h整间锁位', tab: 'teahouse', icon: Coffee },
          { label: '非遗文化局', sub: '品鉴/相声', tab: 'activities', icon: Sparkles },
          { label: '领券算价', sub: '互斥省钱', tab: 'coupons', icon: Ticket },
        ].map((item) => {
          const Icon = item.icon;
          return (
            <button
              key={item.tab}
              type="button"
              onClick={() => onNavigateTab(item.tab)}
              className="min-h-[72px] rounded-xl px-1 py-1.5 flex flex-col items-center justify-center gap-1.5 hover:bg-[#F8F6F1] press-tactile"
            >
              <span className="w-9 h-9 rounded-full bg-[#EAF2EE] text-[#25604D] flex items-center justify-center">
                <Icon className="w-[18px] h-[18px]" />
              </span>
              <span className="text-[11px] font-semibold text-[#162B25] leading-tight">
                {item.label}
              </span>
              <span className="text-[10px] text-[#5A6A63] leading-none">{item.sub}</span>
            </button>
          );
        })}
      </div>

      {/* LBS Nearest Store Live Card */}
      {nearestStore && (
        <section className="card-boutique rounded-2xl p-4 space-y-3.5">
          <div className="flex items-start justify-between gap-2">
            <div>
              <div className="flex items-center gap-1.5 text-[11px] text-[#25604D] font-semibold">
                <MapPin className="w-3.5 h-3.5" />
                <span>LBS 距您最近 · {nearestStore.distanceKm.toFixed(1)} km</span>
              </div>
              <h3 className="font-heritage text-base font-bold text-[#162B25] mt-1">
                {nearestStore.name}
              </h3>
              <div className="text-[11px] text-[#5A6A63] mt-0.5 leading-relaxed">
                {nearestStore.hours} · 自提约 {nearestStore.pickupWait} · 今日余{' '}
                <span className="font-semibold text-[#162B25] tabular-nums">
                  {nearestStore.roomsLeft ?? 2}
                </span>{' '}
                间雅座
              </div>
            </div>
            <span className="w-8 h-8 rounded-full bg-[#F7F1E3] text-[#A98140] flex items-center justify-center shrink-0">
              <Store className="w-4 h-4" />
            </span>
          </div>

          <div className="grid grid-cols-2 gap-2.5 pt-3 border-t border-[#EAE6DC]">
            <button
              type="button"
              onClick={() => onSelectStoreForPickup(nearestStore.id)}
              className="min-h-[40px] rounded-xl bg-[#EAF2EE] text-[#162B25] text-xs font-semibold hover:bg-[#dce9e2] press-tactile"
            >
              门店现提备茶
            </button>
            <button
              type="button"
              onClick={() => onNavigateTab('teahouse')}
              className="min-h-[40px] rounded-xl bg-[#162B25] text-[#F8F6F1] text-xs font-semibold hover:bg-[#25604D] press-tactile"
            >
              预约今日雅间
            </button>
          </div>
        </section>
      )}

      {/* ICH Heritage Craft Stories */}
      <section className="space-y-3">
        <div className="flex items-baseline justify-between px-0.5">
          <h3 className="font-heritage text-base font-bold text-[#162B25]">非遗拼配工艺志</h3>
          <span className="text-[11px] text-[#5A6A63]">张津生传世 40+ 配方</span>
        </div>
        <div className="space-y-2.5">
          {bootstrap.stories.map((story, idx) => {
            const linked = bootstrap.products.find((p) => p.id === story.linkedProductId);
            return (
              <div
                key={story.id}
                className="card-boutique rounded-2xl p-4 flex flex-col gap-1.5"
              >
                <div className="flex items-center justify-between text-[11px] font-medium">
                  <span className="text-[#A98140] tabular-nums">
                    {String(idx + 1).padStart(2, '0')} · {story.recipeCode}
                  </span>
                  <span className="text-[#5A6A63]">{story.scentBadge}</span>
                </div>
                <div className="font-heritage text-[15px] font-bold text-[#162B25] leading-snug">
                  {story.title}
                </div>
                <p className="text-xs text-[#5A6A63] leading-relaxed">{story.summary}</p>
                {linked && (
                  <button
                    type="button"
                    onClick={() => onOpenProduct(linked)}
                    className="self-start mt-1.5 inline-flex items-center gap-1 text-xs font-semibold text-[#25604D] hover:text-[#162B25] press-tactile"
                  >
                    <span>品鉴同款 · {linked.name}</span>
                    <ChevronRight className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>
            );
          })}
        </div>
      </section>

      {/* Bestseller Tea Grid */}
      <section className="space-y-3">
        <div className="flex items-baseline justify-between px-0.5">
          <h3 className="font-heritage text-base font-bold text-[#162B25]">津门招牌茶荐</h3>
          <button
            type="button"
            onClick={() => onNavigateTab('mall')}
            className="text-xs text-[#25604D] font-semibold inline-flex items-center gap-0.5"
          >
            <span>进入茶坊</span>
            <ChevronRight className="w-3.5 h-3.5" />
          </button>
        </div>
        <div className="grid grid-cols-2 gap-3">
          {bootstrap.products.slice(0, 4).map((p) => (
            <button
              key={p.id}
              type="button"
              onClick={() => onOpenProduct(p)}
              className="group text-left card-boutique rounded-2xl overflow-hidden hover:border-[#25604D]/55 flex flex-col press-tactile"
            >
              <div className="aspect-[4/3] w-full bg-[#ECE7DC] relative overflow-hidden">
                <img
                  src={getMediaSrc(p.imageKey)}
                  alt={p.name}
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover group-hover:scale-[1.03] transition-transform duration-300"
                />
                {p.isFlashSale && (
                  <span className="absolute top-2 left-2 bg-[#A83B2E] text-white text-[10px] font-semibold px-1.5 py-0.5 rounded-md">
                    限时秒杀
                  </span>
                )}
              </div>
              <div className="p-3 flex-1 flex flex-col justify-between gap-2">
                <div>
                  <div className="text-[10px] text-[#5A6A63] truncate">
                    {p.categoryLabel} · {p.spec}
                  </div>
                  <div className="font-heritage text-sm font-bold text-[#162B25] mt-0.5 line-clamp-1">
                    {p.name}
                  </div>
                </div>
                <div className="flex items-baseline justify-between pt-1 border-t border-[#F0ECE2]">
                  <span className="text-sm font-bold text-[#A83B2E] tabular-nums">
                    {formatYuan(
                      p.isFlashSale && p.flashPriceCents ? p.flashPriceCents : p.priceCents,
                    )}
                  </span>
                  <span className="text-[10px] text-[#5A6A63] tabular-nums">
                    已售 {p.salesCount}
                  </span>
                </div>
              </div>
            </button>
          ))}
        </div>
      </section>
    </div>
  );
}
