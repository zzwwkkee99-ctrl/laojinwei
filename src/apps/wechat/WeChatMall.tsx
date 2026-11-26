import React, { useEffect, useMemo, useState } from 'react';
import {
  CheckCircle2,
  Minus,
  Package,
  Plus,
  QrCode,
  Search,
  Share2,
  ShoppingCart,
  Store,
  Truck,
  X,
} from 'lucide-react';
import { formatYuan, wxApi, type WxBootstrapData } from '@/lib/api';
import { getMediaSrc } from '@/lib/media';
import { wxBridge } from '@/lib/wxBridge';
import { FlavorRadarSvg, QrCodeSvg, SunCodePosterModal } from '@/components/BrandVisuals';
import { CardListSkeleton, EmptyState, InlineAlert } from '@/components/UiStates';
import type {
  FulfillmentType,
  OrderRecord,
  PricingBreakdown,
  ProductCategory,
  ProductItem,
  StoreId,
  UserCoupon,
  UserProfile,
} from '@shared/domain/types';

interface WeChatMallProps {
  bootstrap: WxBootstrapData;
  user: UserProfile;
  initialSubView?: 'shop' | 'orders';
  initialFulfillment?: FulfillmentType;
  initialStoreId?: StoreId;
  focusedProduct: ProductItem | null;
  onClearFocusedProduct: () => void;
  onDataMutated: () => Promise<void>;
}

const CATEGORIES: Array<{ id: 'all' | ProductCategory; label: string }> = [
  { id: 'all', label: '全部茶品' },
  { id: 'classic', label: '传统津味' },
  { id: 'gift', label: '礼赠雅集' },
  { id: 'portable', label: '便携冷泡' },
  { id: 'collab', label: '津门文创' },
];

const ORDER_STATUS_LABEL: Record<string, string> = {
  pending_pay: '待支付（15分锁库）',
  pending_ship: '总仓待发货',
  pending_prep: '门店备茶中',
  ready_pickup: '待到店核销',
  shipped: '快递在途',
  verified: '门店已核销',
  completed: '交易已完成',
  cancelled: '已取消释放',
  refunded: '已原路退款',
};

export function WeChatMall({
  bootstrap,
  user,
  initialSubView = 'shop',
  initialFulfillment = 'express',
  initialStoreId = 'wudadao',
  focusedProduct,
  onClearFocusedProduct,
  onDataMutated,
}: WeChatMallProps) {
  const [subView, setSubView] = useState<'shop' | 'orders'>(initialSubView);
  const [fulfillment, setFulfillment] = useState<FulfillmentType>(initialFulfillment);
  const [storeId, setStoreId] = useState<StoreId>(initialStoreId);
  const [category, setCategory] = useState<'all' | ProductCategory>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [cart, setCart] = useState<Record<string, number>>({});
  const [pdpProduct, setPdpProduct] = useState<ProductItem | null>(focusedProduct);
  const [checkoutOpen, setCheckoutOpen] = useState(false);

  // Checkout state
  const [myCoupons, setMyCoupons] = useState<UserCoupon[]>([]);
  const [selectedMainCouponId, setSelectedMainCouponId] = useState<string | null>(null);
  const [selectedShippingCouponId, setSelectedShippingCouponId] = useState<string | null>(null);
  const [usePoints, setUsePoints] = useState(false);
  const [paymentMethod, setPaymentMethod] = useState<'wechat' | 'stored_value'>('wechat');
  const [shippingAddress, setShippingAddress] = useState('天津市和平区睦南道 28 号院 2 门 301');
  const [pricing, setPricing] = useState<PricingBreakdown | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [feedback, setFeedback] = useState<{ type: 'ok' | 'err'; text: string } | null>(null);
  const [createdOrderVoucher, setCreatedOrderVoucher] = useState<{
    orderNo: string;
    verifyCode: string | null;
    payableCents: number;
  } | null>(null);

  // Orders & QR modal
  const [orders, setOrders] = useState<OrderRecord[]>([]);
  const [loadingOrders, setLoadingOrders] = useState(false);
  const [qrOrder, setQrOrder] = useState<OrderRecord | null>(null);
  const [posterModal, setPosterModal] = useState<{ product: ProductItem; scene: string } | null>(
    null,
  );

  useEffect(() => {
    setSubView(initialSubView);
  }, [initialSubView]);

  useEffect(() => {
    setFulfillment(initialFulfillment);
    setStoreId(initialStoreId);
  }, [initialFulfillment, initialStoreId]);

  useEffect(() => {
    if (focusedProduct) {
      setPdpProduct(focusedProduct);
    }
  }, [focusedProduct]);

  const loadOrdersAndCoupons = async () => {
    setLoadingOrders(true);
    try {
      const [ordRes, cpRes] = await Promise.all([wxApi.listOrders(), wxApi.listCoupons()]);
      setOrders(ordRes.orders);
      setMyCoupons(cpRes.myCoupons.filter((c) => c.status === 'unused'));
    } catch {
      // ignore if guest
    } finally {
      setLoadingOrders(false);
    }
  };

  useEffect(() => {
    loadOrdersAndCoupons();
  }, [user.id, subView, checkoutOpen]);

  const cartItems = useMemo(() => {
    return Object.entries(cart)
      .filter(([, qty]) => qty > 0)
      .map(([productId, quantity]) => ({
        product: bootstrap.products.find((p) => p.id === productId),
        productId,
        quantity,
      }))
      .filter((x): x is { product: ProductItem; productId: string; quantity: number } =>
        Boolean(x.product),
      );
  }, [cart, bootstrap.products]);

  const totalCartCount = cartItems.reduce((s, i) => s + i.quantity, 0);

  // Live 6-step deterministic pricing preview from backend
  useEffect(() => {
    if (!checkoutOpen || cartItems.length === 0) return;
    wxApi
      .pricingPreview({
        items: cartItems.map((i) => ({ productId: i.productId, quantity: i.quantity })),
        fulfillment,
        mainCouponId: selectedMainCouponId,
        useFreeShippingCoupon: Boolean(selectedShippingCouponId),
        usePoints,
      })
      .then((res) => setPricing(res.breakdown))
      .catch(() => setPricing(null));
  }, [
    checkoutOpen,
    cartItems,
    fulfillment,
    selectedMainCouponId,
    selectedShippingCouponId,
    usePoints,
  ]);

  const getPoolStock = (p: ProductItem) => {
    if (fulfillment === 'express') return p.stockWarehouse;
    return storeId === 'wudadao' ? p.stockWudadao : p.stockYupinxuan;
  };

  const updateQty = (productId: string, delta: number) => {
    setCart((prev) => {
      const next = Math.max(0, (prev[productId] || 0) + delta);
      if (next === 0) {
        const copy = { ...prev };
        delete copy[productId];
        return copy;
      }
      return { ...prev, [productId]: next };
    });
  };

  const handleCheckoutSubmit = async () => {
    if (cartItems.length === 0) return;
    setSubmitting(true);
    setFeedback(null);
    try {
      const created = await wxApi.createOrder({
        items: cartItems.map((i) => ({ productId: i.productId, quantity: i.quantity })),
        fulfillment,
        storeId: fulfillment === 'pickup' ? storeId : null,
        mainCouponId: selectedMainCouponId,
        shippingCouponId: selectedShippingCouponId,
        usePoints,
        shippingAddress: fulfillment === 'express' ? shippingAddress : undefined,
      });

      await wxBridge.requestPayment(created.pricing.finalPayableCents, paymentMethod);
      const paid = await wxApi.payOrder(created.orderId, paymentMethod);

      setCart({});
      setCheckoutOpen(false);
      setCreatedOrderVoucher({
        orderNo: created.orderNo,
        verifyCode: paid.verifyCode,
        payableCents: created.pricing.finalPayableCents,
      });
      setFeedback({
        type: 'ok',
        text: paid.verifyCode
          ? `支付成功！取茶核销码 ${paid.verifyCode} 已生成，可切换右侧门店核销员体验核销。`
          : `快递单 ${created.orderNo} 支付成功，待天津总仓发货。`,
      });
      await onDataMutated();
      await loadOrdersAndCoupons();
    } catch (err) {
      setFeedback({ type: 'err', text: (err as Error).message });
    } finally {
      setSubmitting(false);
    }
  };

  const handleConfirmReceipt = async (orderId: string) => {
    setFeedback(null);
    try {
      const res = await wxApi.confirmReceipt(orderId);
      setFeedback({
        type: 'ok',
        text: `已确认收货！成长值 +${res.growthDelta}，积分 +${res.pointsDelta}。`,
      });
      await onDataMutated();
      await loadOrdersAndCoupons();
    } catch (err) {
      setFeedback({ type: 'err', text: (err as Error).message });
    }
  };

  const handleRefund = async (orderId: string) => {
    setFeedback(null);
    try {
      const res = await wxApi.refundOrder(orderId);
      setFeedback({
        type: 'ok',
        text: `已原路退款 ${formatYuan(res.refundedCents)}（库存、卡券及对应成长值/佣金已原子回滚）。`,
      });
      await onDataMutated();
      await loadOrdersAndCoupons();
    } catch (err) {
      setFeedback({ type: 'err', text: (err as Error).message });
    }
  };

  const mainCoupons = myCoupons.filter((c) => c.type === 'fullcut' || c.type === 'discount');
  const shippingCoupons = myCoupons.filter((c) => c.type === 'shipping');

  const filteredProducts = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return bootstrap.products.filter((p) => {
      if (category !== 'all' && p.category !== category) return false;
      if (!q) return true;
      return (
        p.name.toLowerCase().includes(q) ||
        p.subtitle.toLowerCase().includes(q) ||
        p.spec.toLowerCase().includes(q) ||
        p.scentCount.toLowerCase().includes(q)
      );
    });
  }, [bootstrap.products, category, searchQuery]);

  return (
    <div className="space-y-4 pb-20">
      {/* Sub-view Switcher: Tea Shop vs My Orders */}
      <div className="grid grid-cols-2 bg-[#ECE7DC] p-1 rounded-xl text-xs font-medium">
        <button
          type="button"
          onClick={() => setSubView('shop')}
          className={`min-h-[38px] rounded-lg press-tactile ${
            subView === 'shop'
              ? 'bg-white text-[#162B25] font-semibold shadow-xs'
              : 'text-[#5A6A63]'
          }`}
        >
          全渠道茶坊
        </button>
        <button
          type="button"
          onClick={() => setSubView('orders')}
          className={`min-h-[38px] rounded-lg press-tactile ${
            subView === 'orders'
              ? 'bg-white text-[#162B25] font-semibold shadow-xs'
              : 'text-[#5A6A63]'
          }`}
        >
          我的订单与核销码 ({orders.length})
        </button>
      </div>

      {feedback && (
        <InlineAlert
          type={feedback.type}
          text={feedback.text}
          onDismiss={() => setFeedback(null)}
        />
      )}

      {createdOrderVoucher && (
        <div className="bg-white border border-[#25604D]/40 rounded-2xl p-4 shadow-[0_4px_16px_rgba(37,96,77,0.1)] space-y-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-1.5 text-xs font-semibold text-[#25604D]">
              <CheckCircle2 className="w-4 h-4" />
              <span>下单支付成功 · {createdOrderVoucher.orderNo}</span>
            </div>
            <button
              type="button"
              onClick={() => setCreatedOrderVoucher(null)}
              className="text-xs text-[#5A6A63] hover:text-[#162B25]"
            >
              收起
            </button>
          </div>
          {createdOrderVoucher.verifyCode ? (
            <div className="flex items-center justify-between bg-[#F8F6F1] rounded-xl p-3 border border-[#EAE6DC]">
              <div>
                <div className="text-[11px] text-[#5A6A63]">到店自提取茶 6 位核销码</div>
                <div className="font-mono text-2xl font-bold tracking-widest text-[#162B25] mt-1">
                  {createdOrderVoucher.verifyCode}
                </div>
                <div className="text-[11px] text-[#25604D] mt-1">
                  可切换右侧沙箱至门店核销员立即核销
                </div>
              </div>
              <QrCodeSvg code={createdOrderVoucher.verifyCode} size={74} />
            </div>
          ) : (
            <div className="text-xs text-[#5A6A63]">
              实付 {formatYuan(createdOrderVoucher.payableCents)}，已进入天津总仓待发货队列。
            </div>
          )}
        </div>
      )}

      {subView === 'shop' ? (
        <>
          {/* Fulfillment & Isolated Inventory Selector */}
          <div className="card-boutique rounded-2xl p-3 space-y-2.5">
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => setFulfillment('express')}
                className={`min-h-[48px] rounded-xl border px-3 py-2 text-left press-tactile ${
                  fulfillment === 'express'
                    ? 'border-[#25604D] bg-[#EAF2EE] text-[#162B25]'
                    : 'border-[#EAE6DC] bg-[#FAF8F4] text-[#5A6A63]'
                }`}
              >
                <div className="flex items-center gap-1.5 text-xs font-semibold">
                  <Truck className="w-3.5 h-3.5 text-[#25604D]" />
                  <span>总仓快递</span>
                </div>
                <div className="text-[10px] mt-0.5 opacity-85">满 ¥99 包邮 · 独立总仓库存</div>
              </button>

              <button
                type="button"
                onClick={() => setFulfillment('pickup')}
                className={`min-h-[48px] rounded-xl border px-3 py-2 text-left press-tactile ${
                  fulfillment === 'pickup'
                    ? 'border-[#25604D] bg-[#EAF2EE] text-[#162B25]'
                    : 'border-[#EAE6DC] bg-[#FAF8F4] text-[#5A6A63]'
                }`}
              >
                <div className="flex items-center gap-1.5 text-xs font-semibold">
                  <Store className="w-3.5 h-3.5 text-[#25604D]" />
                  <span>门店自提</span>
                </div>
                <div className="text-[10px] mt-0.5 opacity-85">0 运费 · 严禁跨店串货</div>
              </button>
            </div>

            {fulfillment === 'pickup' && (
              <div className="grid grid-cols-2 gap-2 pt-0.5">
                {bootstrap.stores.map((s) => (
                  <button
                    key={s.id}
                    type="button"
                    onClick={() => setStoreId(s.id)}
                    className={`min-h-[36px] px-2.5 rounded-lg text-xs border press-tactile ${
                      storeId === s.id
                        ? 'bg-[#162B25] text-[#F8F6F1] border-[#162B25] font-medium'
                        : 'bg-[#FAF8F4] text-[#5A6A63] border-[#EAE6DC]'
                    }`}
                  >
                    {s.shortName} · {s.distanceKm.toFixed(1)}km
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Live Tea Search Input */}
          <div className="relative">
            <Search className="w-3.5 h-3.5 text-[#5A6A63] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="搜茶名、窨次或规格（如：芝骨、九窨、礼盒）"
              className="w-full rounded-xl border border-[#E5E0D5] bg-white pl-8 pr-8 py-2 text-xs text-[#162B25] placeholder:text-[#8A9690]"
            />
            {searchQuery && (
              <button
                type="button"
                aria-label="清空搜索"
                onClick={() => setSearchQuery('')}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[#5A6A63] hover:text-[#162B25]"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>

          {/* Category Filter */}
          <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
            {CATEGORIES.map((c) => (
              <button
                key={c.id}
                type="button"
                onClick={() => setCategory(c.id)}
                className={`px-3 py-1.5 rounded-lg text-xs whitespace-nowrap shrink-0 border press-tactile ${
                  category === c.id
                    ? 'bg-[#162B25] text-[#F8F6F1] border-[#162B25] font-medium'
                    : 'bg-white text-[#5A6A63] border-[#E5E0D5]'
                }`}
              >
                {c.label}
              </button>
            ))}
          </div>

          {/* Product List */}
          {filteredProducts.length === 0 ? (
            <EmptyState
              title="未找到匹配的茶品"
              description="请尝试更换搜索关键词，或重置分类查看全部津门茉莉花茶。"
              actionLabel="查看全部茶品"
              onAction={() => {
                setSearchQuery('');
                setCategory('all');
              }}
            />
          ) : (
            <div className="space-y-3">
              {filteredProducts.map((p) => {
                const stock = getPoolStock(p);
                const qty = cart[p.id] || 0;
                const displayPrice =
                  p.isFlashSale && p.flashPriceCents ? p.flashPriceCents : p.priceCents;

                return (
                  <div
                    key={p.id}
                    className="card-boutique rounded-2xl p-3 flex gap-3 hover:border-[#25604D]/40"
                  >
                    <button
                      type="button"
                      onClick={() => setPdpProduct(p)}
                      className="w-24 h-24 rounded-xl overflow-hidden bg-[#ECE7DC] shrink-0 relative"
                    >
                      <img
                        src={getMediaSrc(p.imageKey)}
                        alt={p.name}
                        referrerPolicy="no-referrer"
                        className="w-full h-full object-cover"
                      />
                      {p.isFlashSale && (
                        <span className="absolute top-1.5 left-1.5 bg-[#A83B2E] text-white text-[10px] font-semibold px-1.5 py-0.5 rounded">
                          秒杀
                        </span>
                      )}
                    </button>

                    <div className="flex-1 min-w-0 flex flex-col justify-between">
                      <div>
                        <button
                          type="button"
                          onClick={() => setPdpProduct(p)}
                          className="text-left block w-full"
                        >
                          <div className="font-heritage text-sm font-bold text-[#162B25] truncate">
                            {p.name}
                          </div>
                          <div className="text-[11px] text-[#5A6A63] truncate mt-0.5">
                            {p.spec} · {p.scentCount}
                          </div>
                        </button>
                        <div className="text-[11px] text-[#25604D] mt-1 tabular-nums">
                          {fulfillment === 'express'
                            ? `总仓库存 ${stock} 件`
                            : `${storeId === 'wudadao' ? '五大道' : '御品轩'}可提 ${stock} 件`}
                          {p.presaleShipDate ? ` · 预售 ${p.presaleShipDate} 发` : ''}
                        </div>
                      </div>

                      <div className="flex items-center justify-between mt-2">
                        <div className="flex items-baseline gap-1.5">
                          <span className="text-base font-bold text-[#A83B2E] tabular-nums">
                            {formatYuan(displayPrice)}
                          </span>
                          {p.isFlashSale && p.flashPriceCents && (
                            <span className="text-[11px] text-[#5A6A63] line-through tabular-nums">
                              {formatYuan(p.priceCents)}
                            </span>
                          )}
                        </div>

                        {stock === 0 ? (
                          <span className="text-[11px] font-medium text-[#A83B2E]">
                            当前仓售罄
                          </span>
                        ) : qty > 0 ? (
                          <div className="flex items-center gap-2">
                            <button
                              type="button"
                              aria-label="减少数量"
                              onClick={() => updateQty(p.id, -1)}
                              className="w-7 h-7 rounded-lg border border-[#E5E0D5] bg-[#FAF8F4] flex items-center justify-center text-[#162B25] press-tactile"
                            >
                              <Minus className="w-3.5 h-3.5" />
                            </button>
                            <span className="text-xs font-bold tabular-nums w-4 text-center">
                              {qty}
                            </span>
                            <button
                              type="button"
                              aria-label="增加数量"
                              disabled={qty >= stock}
                              onClick={() => updateQty(p.id, 1)}
                              className="w-7 h-7 rounded-lg bg-[#162B25] text-white flex items-center justify-center disabled:opacity-40 press-tactile"
                            >
                              <Plus className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        ) : (
                          <button
                            type="button"
                            onClick={() => updateQty(p.id, 1)}
                            className="px-3 py-1.5 rounded-lg bg-[#162B25] text-[#F8F6F1] text-xs font-semibold hover:bg-[#25604D] press-tactile"
                          >
                            加茶篮
                          </button>
                        )}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}

          {/* Floating Cart Bar */}
          {totalCartCount > 0 && (
            <div className="sticky bottom-2 z-20 bg-[#162B25] text-[#F8F6F1] rounded-2xl px-4 py-3 flex items-center justify-between shadow-[0_10px_28px_rgba(22,43,37,0.32)]">
              <div className="flex items-center gap-2.5 min-w-0">
                <span className="w-9 h-9 rounded-xl bg-white/10 flex items-center justify-center shrink-0">
                  <ShoppingCart className="w-4 h-4 text-[#DFC799]" />
                </span>
                <div className="min-w-0">
                  <div className="text-xs font-semibold tabular-nums truncate">
                    已选 {totalCartCount} 件茶品 ·{' '}
                    {fulfillment === 'express'
                      ? '总仓快递'
                      : storeId === 'wudadao'
                        ? '五大道自提'
                        : '御品轩自提'}
                  </div>
                  <div className="text-[10px] text-[#DFC799]">
                    结算自动应用 6 步互斥算价引擎
                  </div>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setCheckoutOpen(true)}
                className="px-4 py-2 rounded-xl bg-[#A98140] text-[#142520] text-xs font-bold hover:bg-[#be9652] shrink-0 press-tactile"
              >
                去结算
              </button>
            </div>
          )}
        </>
      ) : (
        /* My Orders & 6-Digit QR Vouchers View */
        <div className="space-y-3">
          {loadingOrders && orders.length === 0 ? (
            <CardListSkeleton count={3} />
          ) : orders.length === 0 ? (
            <EmptyState
              title="暂无订单记录"
              description="去全渠道茶坊挑选心仪的非遗茉莉花茶，体验总仓快递或双店现提核销。"
              actionLabel="去茶坊选茶"
              onAction={() => setSubView('shop')}
            />
          ) : (
            orders.map((ord) => (
              <div key={ord.id} className="card-boutique rounded-2xl p-4 space-y-2.5">
                <div className="flex items-center justify-between text-[11px]">
                  <span className="font-mono text-[#5A6A63]">{ord.orderNo}</span>
                  <span
                    className={`font-semibold ${
                      ord.status === 'refunded' || ord.status === 'cancelled'
                        ? 'text-[#5A6A63]'
                        : 'text-[#25604D]'
                    }`}
                  >
                    {ORDER_STATUS_LABEL[ord.status] || ord.status}
                  </span>
                </div>
                <div className="text-sm font-semibold text-[#162B25]">{ord.itemsSummary}</div>
                <div className="flex items-center justify-between text-xs text-[#5A6A63]">
                  <span className="truncate">
                    {ord.storeId
                      ? ord.storeId === 'wudadao'
                        ? '五大道茶社'
                        : '御品轩旗舰馆'
                      : '天津总仓快递'}
                    {ord.trackingNo ? ` · 运单 ${ord.trackingNo}` : ''}
                  </span>
                  <span className="font-bold text-[#162B25] tabular-nums shrink-0 ml-2">
                    实付 {formatYuan(ord.payableCents)}
                  </span>
                </div>

                <div className="flex flex-wrap items-center justify-end gap-2 pt-2.5 border-t border-[#EAE6DC]">
                  {ord.verifyCode &&
                    !['cancelled', 'refunded', 'verified', 'completed'].includes(ord.status) && (
                      <button
                        type="button"
                        onClick={() => setQrOrder(ord)}
                        className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-[#162B25] text-[#F8F6F1] text-xs font-medium press-tactile"
                      >
                        <QrCode className="w-3.5 h-3.5" />
                        <span>核销码 {ord.verifyCode}</span>
                      </button>
                    )}
                  {(ord.status === 'shipped' || ord.status === 'pending_ship') && (
                    <button
                      type="button"
                      onClick={() => handleConfirmReceipt(ord.id)}
                      className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-[#25604D] text-white text-xs font-medium press-tactile"
                    >
                      <Package className="w-3.5 h-3.5" />
                      <span>确认收货</span>
                    </button>
                  )}
                  {['pending_prep', 'ready_pickup', 'pending_ship', 'shipped', 'completed'].includes(
                    ord.status,
                  ) &&
                    ord.orderType !== 'points_redeem' && (
                      <button
                        type="button"
                        onClick={() => handleRefund(ord.id)}
                        className="px-3 py-1.5 rounded-lg border border-[#A83B2E]/35 text-[#A83B2E] text-xs font-medium hover:bg-[#FAEEEC] press-tactile"
                      >
                        申请退款
                      </button>
                    )}
                </div>
              </div>
            ))
          )}
        </div>
      )}

      {/* Product Detail Drawer (PDP + Flavor Radar + Sticky Bottom CTA) */}
      {pdpProduct && (
        <div className="fixed inset-0 z-50 bg-[#0F1E1A]/60 backdrop-blur-[2px] flex items-end sm:items-center justify-center p-0 sm:p-4">
          <div className="w-full max-w-[420px] max-h-[88vh] bg-[#F8F6F1] rounded-t-3xl sm:rounded-2xl overflow-hidden border border-[#E5E0D5] flex flex-col shadow-2xl">
            <div className="flex-1 overflow-y-auto wx-scroll">
              <div className="relative h-56 bg-[#162B25]">
                <img
                  src={getMediaSrc(pdpProduct.imageKey)}
                  alt={pdpProduct.name}
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover"
                />
                <div className="absolute top-2.5 inset-x-0 flex justify-center sm:hidden pointer-events-none">
                  <span className="w-10 h-1 rounded-full bg-white/50" />
                </div>
                <button
                  type="button"
                  aria-label="关闭茶品详情"
                  onClick={() => {
                    setPdpProduct(null);
                    onClearFocusedProduct();
                  }}
                  className="absolute top-3 right-3 w-8 h-8 rounded-full bg-black/45 backdrop-blur-xs text-white flex items-center justify-center press-tactile"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <div className="p-4 space-y-4">
                <div>
                  <div className="flex items-baseline justify-between">
                    <span className="text-2xl font-bold text-[#A83B2E] tabular-nums">
                      {formatYuan(
                        pdpProduct.isFlashSale && pdpProduct.flashPriceCents
                          ? pdpProduct.flashPriceCents
                          : pdpProduct.priceCents,
                      )}
                    </span>
                    <span className="text-xs text-[#5A6A63]">
                      {pdpProduct.spec} · {pdpProduct.scentCount}
                    </span>
                  </div>
                  <h3 className="font-heritage text-lg font-bold text-[#162B25] mt-1">
                    {pdpProduct.name}
                  </h3>
                  <p className="text-xs text-[#5A6A63] mt-1 leading-relaxed">
                    {pdpProduct.subtitle}
                  </p>
                </div>

                {/* 4-Axis Flavor Radar */}
                <div className="card-boutique rounded-2xl p-3.5">
                  <div className="text-xs font-semibold text-[#162B25] mb-1">
                    茶汤四维风味图谱 · 产地：{pdpProduct.origin}
                  </div>
                  <FlavorRadarSvg flavor={pdpProduct.flavor} />
                  <div className="text-xs text-[#5A6A63] leading-relaxed mt-2 pt-2.5 border-t border-[#EAE6DC]">
                    <strong className="text-[#162B25]">非遗评语：</strong>
                    {pdpProduct.masterNote}
                  </div>
                  <div className="text-xs text-[#5A6A63] leading-relaxed mt-1">
                    <strong className="text-[#162B25]">冲泡建议：</strong>
                    {pdpProduct.brewingGuide}
                  </div>
                </div>

                {/* Isolated 3-Warehouse Stock Readout */}
                <div className="grid grid-cols-3 gap-2 text-center text-xs">
                  {[
                    { label: '总仓快递池', val: pdpProduct.stockWarehouse },
                    { label: '五大道现提', val: pdpProduct.stockWudadao },
                    { label: '御品轩现提', val: pdpProduct.stockYupinxuan },
                  ].map((cell) => (
                    <div key={cell.label} className="card-boutique rounded-xl p-2.5">
                      <div className="text-[10px] text-[#5A6A63]">{cell.label}</div>
                      <div className="font-bold text-[#162B25] tabular-nums mt-0.5">{cell.val}</div>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Sticky Bottom CTA */}
            <div className="p-3.5 bg-white border-t border-[#E5E0D5] flex items-center gap-2.5 shrink-0">
              {user.isAmbassador && pdpProduct.commissionRate > 0 && (
                <button
                  type="button"
                  onClick={() => {
                    const scene = wxBridge.shareSunCode(user.id, pdpProduct.id);
                    setPosterModal({ product: pdpProduct, scene });
                  }}
                  className="min-h-[44px] px-3.5 rounded-xl border border-[#A98140] bg-[#F7F1E3] text-[#162B25] text-xs font-semibold inline-flex items-center gap-1.5 press-tactile"
                >
                  <Share2 className="w-4 h-4 text-[#A98140]" />
                  <span>赚 {(pdpProduct.commissionRate * 100).toFixed(0)}%</span>
                </button>
              )}
              <button
                type="button"
                onClick={() => {
                  updateQty(pdpProduct.id, 1);
                  setPdpProduct(null);
                  onClearFocusedProduct();
                  setCheckoutOpen(true);
                }}
                className="flex-1 min-h-[44px] rounded-xl bg-[#162B25] text-[#F8F6F1] text-sm font-semibold hover:bg-[#25604D] press-tactile"
              >
                加入茶篮并结算
              </button>
            </div>
          </div>
        </div>
      )}

      {/* 6-Step Deterministic Pricing Checkout Drawer */}
      {checkoutOpen && (
        <div className="fixed inset-0 z-50 bg-[#0F1E1A]/60 backdrop-blur-[2px] flex items-end sm:items-center justify-center p-0 sm:p-4">
          <div className="w-full max-w-[420px] max-h-[90vh] bg-[#F8F6F1] rounded-t-3xl sm:rounded-2xl overflow-hidden border border-[#E5E0D5] flex flex-col shadow-2xl">
            <div className="px-4 pt-3 pb-3 bg-white border-b border-[#E5E0D5] shrink-0">
              <div className="w-10 h-1 rounded-full bg-black/15 mx-auto mb-2.5 sm:hidden" />
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="font-heritage text-base font-bold text-[#162B25]">
                    确认订单 · 6 步互斥算价
                  </h3>
                  <div className="text-[11px] text-[#5A6A63]">
                    下单即原子锁库 15 分钟 · 满减券与折扣券严格互斥
                  </div>
                </div>
                <button
                  type="button"
                  aria-label="关闭结算抽屉"
                  onClick={() => setCheckoutOpen(false)}
                  className="w-8 h-8 rounded-full bg-[#F8F6F1] border border-[#E5E0D5] flex items-center justify-center"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            </div>

            <div className="flex-1 overflow-y-auto wx-scroll p-4 space-y-4">
              {/* Fulfillment Summary */}
              {fulfillment === 'express' ? (
                <div className="space-y-1.5">
                  <label className="text-xs font-semibold text-[#162B25]">快递收货地址</label>
                  <input
                    type="text"
                    value={shippingAddress}
                    onChange={(e) => setShippingAddress(e.target.value)}
                    className="w-full rounded-xl border border-[#E5E0D5] bg-white px-3 py-2.5 text-xs text-[#162B25]"
                  />
                </div>
              ) : (
                <div className="card-boutique rounded-xl px-3.5 py-2.5 text-xs text-[#162B25]">
                  自提门店：
                  <strong>{storeId === 'wudadao' ? '五大道茶社' : '御品轩旗舰馆'}</strong>（0
                  运费 · 核销立赠复购关怀券）
                </div>
              )}

              {/* Main Coupon Mutex Selector */}
              <div className="space-y-1.5">
                <div className="text-xs font-semibold text-[#162B25]">
                  主优惠券（满减券 / 折扣券二选一互斥）
                </div>
                <div className="space-y-1.5">
                  <button
                    type="button"
                    onClick={() => setSelectedMainCouponId(null)}
                    className={`w-full text-left px-3 py-2 rounded-xl border text-xs ${
                      selectedMainCouponId === null
                        ? 'border-[#25604D] bg-[#EAF2EE] text-[#162B25] font-semibold'
                        : 'border-[#E5E0D5] bg-white text-[#5A6A63]'
                    }`}
                  >
                    不使用主优惠券
                  </button>
                  {mainCoupons.map((c) => {
                    const selected = selectedMainCouponId === c.id;
                    const mutexDisabled =
                      selectedMainCouponId !== null && selectedMainCouponId !== c.id;
                    return (
                      <button
                        key={c.id}
                        type="button"
                        onClick={() => setSelectedMainCouponId(selected ? null : c.id)}
                        className={`w-full text-left px-3 py-2.5 rounded-xl border text-xs flex items-center justify-between ${
                          selected
                            ? 'border-[#25604D] bg-[#EAF2EE] text-[#162B25]'
                            : mutexDisabled
                              ? 'border-[#E5E0D5] bg-[#ECE7DC]/60 text-[#5A6A63]'
                              : 'border-[#E5E0D5] bg-white text-[#162B25]'
                        }`}
                      >
                        <div>
                          <div className="font-semibold">{c.name}</div>
                          <div className="text-[10px] text-[#5A6A63] mt-0.5">
                            {c.condText}
                            {mutexDisabled ? ' · 与已选券互斥（点击替换）' : ''}
                          </div>
                        </div>
                        <span className="font-bold text-[#A83B2E] tabular-nums">
                          {c.type === 'discount' && c.discountRate
                            ? `${(c.discountRate * 10).toFixed(1)}折`
                            : `-${formatYuan(c.valueCents)}`}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Free Shipping Coupon & Points Toggle */}
              <div className="grid grid-cols-1 gap-2">
                {fulfillment === 'express' && shippingCoupons.length > 0 && (
                  <label className="flex items-center justify-between bg-white border border-[#E5E0D5] rounded-xl px-3.5 py-2.5 text-xs">
                    <span>叠加免邮券（{shippingCoupons[0].name}）</span>
                    <input
                      type="checkbox"
                      checked={Boolean(selectedShippingCouponId)}
                      onChange={(e) =>
                        setSelectedShippingCouponId(e.target.checked ? shippingCoupons[0].id : null)
                      }
                      className="accent-[#25604D] w-4 h-4"
                    />
                  </label>
                )}

                <label className="flex items-center justify-between bg-white border border-[#E5E0D5] rounded-xl px-3.5 py-2.5 text-xs">
                  <span>
                    积分抵现（可用 {Math.max(0, user.points)} 分，100分=¥1，封顶 30%）
                  </span>
                  <input
                    type="checkbox"
                    disabled={user.points < 100}
                    checked={usePoints}
                    onChange={(e) => setUsePoints(e.target.checked)}
                    className="accent-[#25604D] w-4 h-4"
                  />
                </label>
              </div>

              {/* 6-Step Breakdown Preview */}
              {pricing && (
                <div className="card-boutique rounded-2xl p-3.5 space-y-2 text-xs">
                  <div className="flex items-center justify-between font-semibold text-[#162B25] pb-2 border-b border-[#EAE6DC]">
                    <span>6 步结算明细（后端实时验算）</span>
                    <span className="tabular-nums text-[#5A6A63]">
                      原价 {formatYuan(pricing.originalSubtotalCents)}
                    </span>
                  </div>
                  {pricing.steps.map((st) => (
                    <div key={st.step} className="flex items-start justify-between gap-2">
                      <div className="min-w-0">
                        <div className="text-[#162B25]">
                          {st.step}. {st.label}
                        </div>
                        <div className="text-[10px] text-[#5A6A63]">{st.note}</div>
                      </div>
                      <span
                        className={`tabular-nums font-semibold shrink-0 ${
                          st.deltaCents < 0 ? 'text-[#25604D]' : 'text-[#162B25]'
                        }`}
                      >
                        {st.step === 1 && st.deltaCents === 0
                          ? formatYuan(pricing.originalSubtotalCents)
                          : st.deltaCents === 0
                            ? '¥0.00'
                            : st.deltaCents < 0
                              ? `-${formatYuan(Math.abs(st.deltaCents))}`
                              : `+${formatYuan(st.deltaCents)}`}
                      </span>
                    </div>
                  ))}
                  {pricing.couponRejectReason && (
                    <div className="text-[11px] text-[#A83B2E] pt-1">
                      互斥提示：{pricing.couponRejectReason}
                    </div>
                  )}
                  <div className="flex items-center justify-between pt-2.5 border-t border-[#EAE6DC] text-sm font-bold text-[#162B25]">
                    <span>最终实付（最低 ¥0.01 保护）</span>
                    <span className="text-[#A83B2E] tabular-nums">
                      {formatYuan(pricing.finalPayableCents)}
                    </span>
                  </div>
                </div>
              )}

              {/* Payment Method */}
              <div className="grid grid-cols-2 gap-2 text-xs">
                <button
                  type="button"
                  onClick={() => setPaymentMethod('wechat')}
                  className={`min-h-[46px] rounded-xl border px-3 py-2 text-left press-tactile ${
                    paymentMethod === 'wechat'
                      ? 'border-[#25604D] bg-[#EAF2EE] text-[#162B25]'
                      : 'border-[#E5E0D5] bg-white text-[#5A6A63]'
                  }`}
                >
                  <div className="font-semibold">微信支付</div>
                  <div className="text-[10px]">即时收银台扣款</div>
                </button>
                <button
                  type="button"
                  onClick={() => setPaymentMethod('stored_value')}
                  className={`min-h-[46px] rounded-xl border px-3 py-2 text-left press-tactile ${
                    paymentMethod === 'stored_value'
                      ? 'border-[#25604D] bg-[#EAF2EE] text-[#162B25]'
                      : 'border-[#E5E0D5] bg-white text-[#5A6A63]'
                  }`}
                >
                  <div className="font-semibold">储值余额支付</div>
                  <div className="text-[10px] tabular-nums">
                    余 {formatYuan(user.principalCents + user.bonusCents)}
                  </div>
                </button>
              </div>
            </div>

            {/* Sticky Bottom Pay Button */}
            <div className="p-3.5 bg-white border-t border-[#E5E0D5] shrink-0">
              <button
                type="button"
                disabled={submitting || !pricing}
                onClick={handleCheckoutSubmit}
                className="w-full min-h-[46px] rounded-xl bg-[#162B25] text-[#F8F6F1] text-sm font-semibold hover:bg-[#25604D] disabled:opacity-50 press-tactile"
              >
                {submitting
                  ? '正在锁库并调起支付...'
                  : `立即支付 ${pricing ? formatYuan(pricing.finalPayableCents) : ''}`}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* QR Code Voucher Modal */}
      {qrOrder && qrOrder.verifyCode && (
        <div className="fixed inset-0 z-50 bg-[#0F1E1A]/60 backdrop-blur-[2px] flex items-center justify-center p-4">
          <div className="w-full max-w-[320px] bg-white rounded-2xl p-5 border border-[#E5E0D5] shadow-2xl text-center space-y-3">
            <div className="flex items-center justify-between">
              <span className="font-heritage text-base font-bold text-[#162B25]">到店核销凭证</span>
              <button
                type="button"
                aria-label="关闭核销码弹窗"
                onClick={() => setQrOrder(null)}
                className="w-7 h-7 rounded-full bg-[#F8F6F1] flex items-center justify-center"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="text-xs text-[#5A6A63]">{qrOrder.itemsSummary}</div>
            <div className="flex justify-center py-1">
              <QrCodeSvg code={qrOrder.verifyCode} size={152} />
            </div>
            <div className="font-mono text-2xl font-bold tracking-[0.2em] text-[#162B25]">
              {qrOrder.verifyCode}
            </div>
            <div className="text-[11px] text-[#25604D]">
              请向{qrOrder.storeId === 'wudadao' ? '五大道茶社' : '御品轩旗舰馆'}吧台店员出示此码
            </div>
          </div>
        </div>
      )}

      {posterModal && (
        <SunCodePosterModal
          product={posterModal.product}
          ambassadorName={user.name}
          scene={posterModal.scene}
          onClose={() => setPosterModal(null)}
        />
      )}
    </div>
  );
}
