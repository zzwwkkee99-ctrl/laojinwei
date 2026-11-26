import React, { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import {
  ArrowLeft,
  Bell,
  Coffee,
  Home,
  LayoutDashboard,
  MapPin,
  QrCode,
  ShoppingBag,
  Sparkles,
  Terminal,
  User,
  Users,
} from 'lucide-react';
import { authApi, wxApi, type WxBootstrapData } from '@/lib/api';
import { subscribeBridgeEvents, wxBridge, type WxBridgeEvent } from '@/lib/wxBridge';
import { LjwSeal } from '@/components/BrandVisuals';
import { CardListSkeleton, EmptyState, InlineAlert } from '@/components/UiStates';
import { WeChatHome } from './WeChatHome';
import { WeChatMall } from './WeChatMall';
import { WeChatTeahouse } from './WeChatTeahouse';
import { WeChatActivities } from './WeChatActivities';
import { WeChatMember } from './WeChatMember';
import { WeChatCoupons } from './WeChatCoupons';
import { WeChatAmbassador } from './WeChatAmbassador';
import { StaffWorkbench } from './StaffWorkbench';
import type {
  FulfillmentType,
  ProductItem,
  StoreId,
  SubscriptionMessage,
  UserProfile,
} from '@shared/domain/types';

type WxTab = 'home' | 'mall' | 'teahouse' | 'activities' | 'member' | 'coupons' | 'ambassador';
type StudioTab = 'identity' | 'messages' | 'bridge';

const PAGE_TITLES: Record<WxTab, string> = {
  home: '老津衛茉莉花茶',
  mall: '全渠道茶坊',
  teahouse: '茶社空间预约',
  activities: '非遗文化局',
  member: '会员中心',
  coupons: '领券与算价',
  ambassador: '津卫茶使中心',
};

export function WeChatShell() {
  const [searchParams, setSearchParams] = useSearchParams();
  const initialTab = (searchParams.get('tab') as WxTab) || 'home';
  const [activeTab, setActiveTab] = useState<WxTab>(
    initialTab in PAGE_TITLES ? initialTab : 'home',
  );
  const [studioTab, setStudioTab] = useState<StudioTab>('identity');
  const [mallSubView, setMallSubView] = useState<'shop' | 'orders'>('shop');
  const [mallFulfillment, setMallFulfillment] = useState<FulfillmentType>('express');
  const [mallStoreId, setMallStoreId] = useState<StoreId>('wudadao');
  const [focusedProduct, setFocusedProduct] = useState<ProductItem | null>(null);

  const [accounts, setAccounts] = useState<UserProfile[]>([]);
  const [activeUser, setActiveUser] = useState<UserProfile | null>(null);
  const [bootstrap, setBootstrap] = useState<WxBootstrapData | null>(null);
  const [messages, setMessages] = useState<SubscriptionMessage[]>([]);
  const [bridgeEvents, setBridgeEvents] = useState<WxBridgeEvent[]>([]);
  const [nearestStoreId, setNearestStoreId] = useState<StoreId>('wudadao');
  const [sceneInput, setSceneInput] = useState('u=u-lin&p=zhigu');
  const [sandboxToast, setSandboxToast] = useState<{ type: 'ok' | 'err'; text: string } | null>(
    null,
  );
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    return subscribeBridgeEvents(setBridgeEvents);
  }, []);

  const refreshAll = async (userOverride?: UserProfile) => {
    const [boot, accRes] = await Promise.all([wxApi.bootstrap(), authApi.sandboxAccounts()]);
    setBootstrap(boot);
    setAccounts(accRes.accounts);
    const current = userOverride ?? activeUser;
    if (current && current.role === 'customer') {
      try {
        const [prof, msgRes] = await Promise.all([wxApi.memberProfile(), wxApi.listMessages()]);
        setActiveUser(prof.user);
        setMessages(msgRes.messages);
      } catch {
        // ignore
      }
    }
  };

  const switchAccount = async (userId: string) => {
    setSandboxToast(null);
    const logged = await wxBridge.login(userId);
    setActiveUser(logged);
    await refreshAll(logged);
    if (logged.role === 'customer') {
      const msgRes = await wxApi.listMessages();
      setMessages(msgRes.messages);
    } else {
      setMessages([]);
    }
  };

  useEffect(() => {
    let mounted = true;
    (async () => {
      try {
        const accRes = await authApi.sandboxAccounts();
        if (!mounted) return;
        setAccounts(accRes.accounts);
        const defaultUser = accRes.accounts.find((a) => a.id === 'u-lin') || accRes.accounts[0];
        if (defaultUser) {
          const logged = await wxBridge.login(defaultUser.id);
          if (!mounted) return;
          setActiveUser(logged);
          const [boot, msgRes] = await Promise.all([wxApi.bootstrap(), wxApi.listMessages()]);
          if (!mounted) return;
          setBootstrap(boot);
          setMessages(msgRes.messages);
        }
      } finally {
        if (mounted) setLoading(false);
      }
    })();
    return () => {
      mounted = false;
    };
  }, []);

  const navigateTab = (rawTab: string) => {
    if (rawTab === 'orders') {
      setActiveTab('mall');
      setMallSubView('orders');
      return;
    }
    const next = (rawTab in PAGE_TITLES ? rawTab : 'home') as WxTab;
    setActiveTab(next);
    if (next === 'mall') setMallSubView('shop');
    setSearchParams({ tab: next }, { replace: true });
  };

  const handleSimulateSunCode = async () => {
    if (!activeUser || activeUser.role !== 'customer') {
      setSandboxToast({
        type: 'err',
        text: '请先切换为普通 C 端顾客账号（如陈思远）再测试扫码锁客。',
      });
      return;
    }
    try {
      const res = await wxApi.bindReferrer(sceneInput);
      setSandboxToast({ type: 'ok', text: res.message });
      if (res.productId && bootstrap) {
        const prod = bootstrap.products.find((p) => p.id === res.productId);
        if (prod) {
          setFocusedProduct(prod);
          setActiveTab('mall');
          setMallSubView('shop');
        }
      }
      await refreshAll();
    } catch (err) {
      setSandboxToast({ type: 'err', text: (err as Error).message });
    }
  };

  const handleToggleLbs = (st: StoreId) => {
    const loc = wxBridge.getLocation(st);
    setNearestStoreId(loc.storeId);
    setSandboxToast({ type: 'ok', text: `LBS 定位已更新：${loc.label}` });
  };

  const unreadCount = messages.filter((m) => !m.isRead).length;
  const customerAccounts = accounts.filter((a) => a.role === 'customer');
  const staffAccounts = accounts.filter((a) => a.role === 'staff');

  return (
    <div className="min-h-screen bg-[#ECE7DC] text-[#1C2824] flex flex-col overflow-x-hidden">
      {/* Slim Top Workspace Switcher (Strict 3-Zone Contract) */}
      <header className="h-14 bg-[#162B25] text-[#F8F6F1] border-b border-white/10 px-4 sm:px-6 flex items-center justify-between gap-4 shrink-0">
        <div className="flex items-center gap-3 min-w-0">
          <Link
            to="/"
            className="inline-flex items-center gap-1.5 text-xs text-[#DFC799] hover:text-white whitespace-nowrap shrink-0"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>三端门户</span>
          </Link>
          <span className="text-white/20 shrink-0">/</span>
          <div className="flex items-center gap-2.5 min-w-0">
            <LjwSeal size={24} />
            <span className="font-heritage text-sm font-semibold tracking-wide truncate">
              老津衛微信端 · 小程序与门店核销
            </span>
          </div>
        </div>

        <div className="flex items-center gap-3 shrink-0">
          <Link
            to="/admin"
            className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg bg-white/10 hover:bg-white/18 text-xs font-medium text-[#F8F6F1] whitespace-nowrap press-tactile"
          >
            <LayoutDashboard className="w-3.5 h-3.5" />
            <span>切换 Web 后台</span>
          </Link>
        </div>
      </header>

      {/* Main Split Workspace: Authentic 394px WeChat Mini Program + Tabbed Bridge Studio */}
      <div className="flex-1 max-w-6xl w-full mx-auto px-0 sm:px-6 py-0 sm:py-7 grid lg:grid-cols-12 gap-7 items-start">
        {/* Left / Center: Authentic WeChat Mini Program Frame */}
        <div className="lg:col-span-5 min-w-0 w-full flex justify-center">
          <div className="w-full sm:w-[394px] sm:rounded-[38px] bg-[#F8F6F1] sm:border-[7px] sm:border-[#142520] sm:shadow-[0_24px_60px_rgba(20,37,32,0.22)] overflow-hidden flex flex-col h-[calc(100vh-56px)] sm:h-[808px] relative">
            {/* Subtle iOS Status Bar (Desktop Preview Frame Only) */}
            <div className="hidden sm:flex items-center justify-between px-6 pt-2.5 pb-1 bg-[#F8F6F1] text-[11px] font-semibold text-[#162B25] select-none shrink-0">
              <span className="tabular-nums tracking-tight">9:41</span>
              <div className="w-20 h-4 rounded-full bg-[#142520]" aria-hidden="true" />
              <div className="flex items-center gap-1.5 text-[10px] font-mono">
                <span>5G</span>
                <span className="w-5 h-2.5 rounded-[3px] border border-[#162B25]/70 p-[1px] inline-flex items-center">
                  <span className="w-3.5 h-full bg-[#162B25] rounded-[1px]" />
                </span>
              </div>
            </div>

            {/* WeChat Native Navigation & Capsule Header */}
            <div className="h-12 px-4 bg-[#F8F6F1]/95 backdrop-blur-sm border-b border-[#E5E0D5] flex items-center justify-between shrink-0">
              <div className="flex items-center gap-1.5 min-w-0">
                {activeUser?.role === 'customer' &&
                  (activeTab === 'coupons' || activeTab === 'ambassador') && (
                    <button
                      type="button"
                      onClick={() => navigateTab('member')}
                      aria-label="返回会员中心"
                      className="w-8 h-8 -ml-1.5 rounded-full flex items-center justify-center text-[#162B25] hover:bg-black/5 press-tactile"
                    >
                      <ArrowLeft className="w-4 h-4" />
                    </button>
                  )}
                <span className="font-heritage text-[15px] font-bold text-[#162B25] tracking-wide truncate">
                  {activeUser?.role === 'staff'
                    ? '老津衛门店核销端'
                    : PAGE_TITLES[activeTab]}
                </span>
              </div>

              {/* Authentic WeChat Capsule */}
              <div
                aria-hidden="true"
                className="flex items-center gap-2.5 px-3 py-1.5 rounded-full border border-[#162B25]/12 bg-white/85 text-[#162B25] shrink-0"
              >
                <span className="flex items-center gap-[2.5px]">
                  <span className="w-1 h-1 rounded-full bg-[#162B25]" />
                  <span className="w-1.5 h-1.5 rounded-full bg-[#162B25]" />
                  <span className="w-1 h-1 rounded-full bg-[#162B25]" />
                </span>
                <span className="w-px h-3 bg-[#162B25]/15" />
                <span className="w-3.5 h-3.5 rounded-full border-[1.75px] border-[#162B25] flex items-center justify-center">
                  <span className="w-1 h-1 rounded-full bg-[#162B25]" />
                </span>
              </div>
            </div>

            {/* Scrollable Mini Program Canvas */}
            <div className="flex-1 overflow-y-auto wx-scroll px-3.5 pt-3.5 bg-[#F8F6F1]">
              {loading || !bootstrap || !activeUser ? (
                <div className="space-y-3 py-2">
                  <div className="aspect-[16/10] w-full rounded-2xl skeleton-shimmer" />
                  <CardListSkeleton count={3} />
                </div>
              ) : activeUser.role === 'staff' ? (
                <StaffWorkbench staffUser={activeUser} />
              ) : (
                <>
                  {activeTab === 'home' && (
                    <WeChatHome
                      bootstrap={bootstrap}
                      nearestStoreId={nearestStoreId}
                      onNavigateTab={navigateTab}
                      onOpenProduct={(prod) => {
                        setFocusedProduct(prod);
                        setActiveTab('mall');
                        setMallSubView('shop');
                      }}
                      onSelectStoreForPickup={(st) => {
                        setMallFulfillment('pickup');
                        setMallStoreId(st);
                        setMallSubView('shop');
                        setActiveTab('mall');
                      }}
                    />
                  )}
                  {activeTab === 'mall' && (
                    <WeChatMall
                      bootstrap={bootstrap}
                      user={activeUser}
                      initialSubView={mallSubView}
                      initialFulfillment={mallFulfillment}
                      initialStoreId={mallStoreId}
                      focusedProduct={focusedProduct}
                      onClearFocusedProduct={() => setFocusedProduct(null)}
                      onDataMutated={() => refreshAll()}
                    />
                  )}
                  {activeTab === 'teahouse' && (
                    <WeChatTeahouse user={activeUser} onDataMutated={() => refreshAll()} />
                  )}
                  {activeTab === 'activities' && (
                    <WeChatActivities user={activeUser} onDataMutated={() => refreshAll()} />
                  )}
                  {activeTab === 'member' && (
                    <WeChatMember
                      user={activeUser}
                      onUserUpdated={(u) => setActiveUser(u)}
                      onOpenAmbassador={() => navigateTab('ambassador')}
                      onOpenCoupons={() => navigateTab('coupons')}
                    />
                  )}
                  {activeTab === 'coupons' && (
                    <WeChatCoupons bootstrap={bootstrap} user={activeUser} />
                  )}
                  {activeTab === 'ambassador' && (
                    <WeChatAmbassador
                      bootstrap={bootstrap}
                      user={activeUser}
                      onUserUpdated={(u) => setActiveUser(u)}
                    />
                  )}
                </>
              )}
            </div>

            {/* Bottom 5-Tab Bar (Frosted Glass, Sticky Height <= 60px) */}
            {activeUser?.role === 'customer' && (
              <nav
                aria-label="小程序底部导航"
                className="bg-white/95 backdrop-blur-md border-t border-[#E5E0D5] pt-1.5 pb-2 sm:pb-2.5 grid grid-cols-5 shrink-0"
              >
                {[
                  { id: 'home' as WxTab, label: '首页', icon: Home },
                  { id: 'mall' as WxTab, label: '买茶', icon: ShoppingBag },
                  { id: 'teahouse' as WxTab, label: '约雅间', icon: Coffee },
                  { id: 'activities' as WxTab, label: '文化局', icon: Sparkles },
                  { id: 'member' as WxTab, label: '我的', icon: User },
                ].map((item) => {
                  const Icon = item.icon;
                  const active =
                    activeTab === item.id ||
                    (item.id === 'member' &&
                      (activeTab === 'coupons' || activeTab === 'ambassador'));
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => navigateTab(item.id)}
                      className={`relative flex flex-col items-center justify-center gap-0.5 min-h-[44px] text-[10px] press-tactile ${
                        active ? 'text-[#25604D] font-semibold' : 'text-[#5A6A63]'
                      }`}
                    >
                      {active && (
                        <span className="absolute -top-1.5 w-5 h-[2px] rounded-full bg-[#25604D]" />
                      )}
                      <Icon className={`w-[18px] h-[18px] ${active ? 'stroke-[2.25]' : 'stroke-[1.75]'}`} />
                      <span>{item.label}</span>
                    </button>
                  );
                })}
              </nav>
            )}

            {/* Subtle iOS Home Bar on Desktop Frame */}
            <div className="hidden sm:flex justify-center pb-1.5 bg-white/95 shrink-0">
              <div className="w-28 h-1 rounded-full bg-[#162B25]/20" aria-hidden="true" />
            </div>
          </div>
        </div>

        {/* Right: Clean Tabbed WeChat Bridge Studio */}
        <aside className="lg:col-span-7 min-w-0 px-4 sm:px-0 pb-10 space-y-4">
          {/* Active Session Summary Strip */}
          <div className="bg-white border border-[#E5E0D5] rounded-2xl p-4 shadow-[0_2px_10px_rgba(22,43,37,0.04)] flex flex-wrap items-center justify-between gap-3">
            <div className="min-w-0">
              <div className="text-[11px] font-medium text-[#5A6A63]">
                微信原生桥接沙箱 · 当前模拟会话
              </div>
              <div className="font-heritage text-base font-bold text-[#162B25] mt-0.5">
                {activeUser
                  ? activeUser.role === 'staff'
                    ? `${activeUser.name}（${activeUser.storeId === 'wudadao' ? '五大道茶社核销员' : '御品轩旗舰馆核销员'}）`
                    : `${activeUser.name} · Lv.${activeUser.level} ${activeUser.levelName}`
                  : '加载中...'}
              </div>
            </div>

            {/* Segmented Studio Switcher */}
            <div className="inline-flex items-center bg-[#F2EFE7] p-1 rounded-xl text-xs font-medium shrink-0">
              {[
                { id: 'identity' as StudioTab, label: '账号与场景', icon: Users },
                {
                  id: 'messages' as StudioTab,
                  label: unreadCount > 0 ? `服务通知 (${unreadCount})` : '服务通知',
                  icon: Bell,
                },
                {
                  id: 'bridge' as StudioTab,
                  label: `桥接日志 (${bridgeEvents.length})`,
                  icon: Terminal,
                },
              ].map((t) => {
                const Icon = t.icon;
                const active = studioTab === t.id;
                return (
                  <button
                    key={t.id}
                    type="button"
                    onClick={() => setStudioTab(t.id)}
                    className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg whitespace-nowrap ${
                      active
                        ? 'bg-white text-[#162B25] shadow-xs font-semibold'
                        : 'text-[#5A6A63] hover:text-[#162B25]'
                    }`}
                  >
                    <Icon className="w-3.5 h-3.5" />
                    <span>{t.label}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {sandboxToast && (
            <InlineAlert
              type={sandboxToast.type}
              text={sandboxToast.text}
              onDismiss={() => setSandboxToast(null)}
            />
          )}

          {/* TAB 1: Accounts, Sun-Code Referral & LBS Simulation */}
          {studioTab === 'identity' && (
            <div className="space-y-4">
              <div className="bg-white border border-[#E5E0D5] rounded-2xl p-5 shadow-[0_2px_10px_rgba(22,43,37,0.04)] space-y-4">
                <div className="flex items-center justify-between">
                  <div>
                    <h2 className="font-heritage text-sm font-bold text-[#162B25]">
                      一键切换登录身份（wx.login 沙箱）
                    </h2>
                    <p className="text-xs text-[#5A6A63] mt-0.5">
                      在 C 端茶客与双店核销员之间自由切换，验证端到端闭环与跨店权限隔离。
                    </p>
                  </div>
                </div>

                <div className="space-y-2">
                  <div className="text-[11px] font-medium text-[#5A6A63]">C 端小程序茶客账号</div>
                  <div className="grid sm:grid-cols-2 gap-2.5">
                    {customerAccounts.map((acc) => {
                      const selected = activeUser?.id === acc.id;
                      return (
                        <button
                          key={acc.id}
                          type="button"
                          onClick={() => switchAccount(acc.id)}
                          className={`text-left px-3.5 py-2.5 rounded-xl border text-xs press-tactile ${
                            selected
                              ? 'border-[#25604D] bg-[#EAF2EE] text-[#162B25]'
                              : 'border-[#E5E0D5] bg-[#FAF8F4] text-[#1C2824] hover:border-[#25604D]/50'
                          }`}
                        >
                          <div className="flex items-center justify-between font-semibold">
                            <span>{acc.name}</span>
                            <span className="text-[11px] text-[#25604D]">
                              Lv.{acc.level} {acc.levelName}
                            </span>
                          </div>
                          <div className="text-[11px] text-[#5A6A63] mt-1 tabular-nums">
                            成长值 {acc.growthValue} · 积分 {acc.points}
                            {acc.isAmbassador ? ' · 津卫茶使' : ''}
                          </div>
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div className="space-y-2 pt-3 border-t border-[#E5E0D5]">
                  <div className="text-[11px] font-medium text-[#5A6A63]">
                    门店微信核销员账号（严格按门店隔离核销权限）
                  </div>
                  <div className="grid sm:grid-cols-2 gap-2.5">
                    {staffAccounts.map((st) => {
                      const selected = activeUser?.id === st.id;
                      return (
                        <button
                          key={st.id}
                          type="button"
                          onClick={() => switchAccount(st.id)}
                          className={`text-left px-3.5 py-2.5 rounded-xl border text-xs press-tactile ${
                            selected
                              ? 'border-[#A98140] bg-[#F7F1E3] text-[#162B25]'
                              : 'border-[#E5E0D5] bg-white text-[#1C2824] hover:border-[#A98140]'
                          }`}
                        >
                          <div className="font-semibold">{st.name}</div>
                          <div className="text-[11px] text-[#5A6A63] mt-0.5">
                            仅限核销：{st.storeId === 'wudadao' ? '五大道茶社' : '御品轩旗舰馆'}
                          </div>
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>

              {/* Sun-Code & LBS Cards */}
              <div className="grid sm:grid-cols-2 gap-4">
                <div className="bg-white border border-[#E5E0D5] rounded-2xl p-4 shadow-[0_2px_10px_rgba(22,43,37,0.04)] space-y-3">
                  <div className="flex items-center gap-2 text-xs font-semibold text-[#162B25]">
                    <QrCode className="w-4 h-4 text-[#A98140]" />
                    <span>模拟扫描津卫茶使太阳码</span>
                  </div>
                  <input
                    type="text"
                    value={sceneInput}
                    onChange={(e) => setSceneInput(e.target.value)}
                    aria-label="太阳码场景参数"
                    className="w-full rounded-lg border border-[#E5E0D5] bg-[#FAF8F4] px-3 py-2 text-xs font-mono text-[#162B25]"
                  />
                  <button
                    type="button"
                    onClick={handleSimulateSunCode}
                    className="w-full min-h-[38px] rounded-lg bg-[#162B25] text-[#F8F6F1] text-xs font-medium hover:bg-[#25604D] press-tactile"
                  >
                    模拟扫码锁客（验证归因/防自佣）
                  </button>
                </div>

                <div className="bg-white border border-[#E5E0D5] rounded-2xl p-4 shadow-[0_2px_10px_rgba(22,43,37,0.04)] space-y-3">
                  <div className="flex items-center gap-2 text-xs font-semibold text-[#162B25]">
                    <MapPin className="w-4 h-4 text-[#25604D]" />
                    <span>LBS 商圈定位模拟</span>
                  </div>
                  <p className="text-[11px] text-[#5A6A63] leading-relaxed">
                    切换当前所在商圈，首页最近门店卡片与自提默认门店将同步更新。
                  </p>
                  <div className="grid grid-cols-2 gap-2">
                    <button
                      type="button"
                      onClick={() => handleToggleLbs('wudadao')}
                      className={`min-h-[38px] rounded-lg text-xs border press-tactile ${
                        nearestStoreId === 'wudadao'
                          ? 'bg-[#EAF2EE] border-[#25604D] text-[#162B25] font-semibold'
                          : 'bg-[#FAF8F4] border-[#E5E0D5] text-[#5A6A63]'
                      }`}
                    >
                      五大道商圈
                    </button>
                    <button
                      type="button"
                      onClick={() => handleToggleLbs('yupinxuan')}
                      className={`min-h-[38px] rounded-lg text-xs border press-tactile ${
                        nearestStoreId === 'yupinxuan'
                          ? 'bg-[#EAF2EE] border-[#25604D] text-[#162B25] font-semibold'
                          : 'bg-[#FAF8F4] border-[#E5E0D5] text-[#5A6A63]'
                      }`}
                    >
                      海河御品轩
                    </button>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* TAB 2: Subscription Message Inbox */}
          {studioTab === 'messages' && (
            <div className="bg-white border border-[#E5E0D5] rounded-2xl p-5 shadow-[0_2px_10px_rgba(22,43,37,0.04)] space-y-3">
              <div className="flex items-center justify-between">
                <div className="text-sm font-heritage font-bold text-[#162B25]">
                  微信服务通知收件箱
                </div>
                {unreadCount > 0 && (
                  <button
                    type="button"
                    onClick={async () => {
                      await wxApi.markMessagesRead();
                      const res = await wxApi.listMessages();
                      setMessages(res.messages);
                    }}
                    className="text-xs font-medium text-[#25604D] hover:underline"
                  >
                    全部标为已读
                  </button>
                )}
              </div>
              {messages.length === 0 ? (
                <EmptyState
                  title={
                    activeUser?.role === 'staff'
                      ? '当前为门店核销员身份'
                      : '暂无微信服务通知'
                  }
                  description={
                    activeUser?.role === 'staff'
                      ? '切换回 C 端茶客账号即可查看下单、核销及复购关怀券触发的实时通知。'
                      : '完成下单、预约、核销或活动报名后，微信订阅消息会实时落库至此。'
                  }
                />
              ) : (
                <div className="divide-y divide-[#E5E0D5] max-h-[460px] overflow-y-auto wx-scroll">
                  {messages.map((m) => (
                    <div key={m.id} className="py-3 text-xs space-y-1">
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-semibold text-[#162B25]">
                          {!m.isRead && <span className="text-[#A83B2E] mr-1">[新]</span>}
                          {m.title}
                        </span>
                        <span className="text-[11px] font-mono text-[#5A6A63] shrink-0">
                          {m.createdAt.slice(5, 19)}
                        </span>
                      </div>
                      <p className="text-[#5A6A63] leading-relaxed">{m.content}</p>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* TAB 3: wxBridge Native API Feed */}
          {studioTab === 'bridge' && (
            <div className="bg-white border border-[#E5E0D5] rounded-2xl p-5 shadow-[0_2px_10px_rgba(22,43,37,0.04)] space-y-3">
              <div>
                <div className="text-sm font-heritage font-bold text-[#162B25]">
                  wxBridge 原生能力桥接流水
                </div>
                <p className="text-xs text-[#5A6A63] mt-0.5">
                  统一封装 wx.login / wx.requestPayment / wx.getLocation / 太阳码分享接口，便于后续无痛迁移原生微信小程序。
                </p>
              </div>
              {bridgeEvents.length === 0 ? (
                <EmptyState
                  title="尚无桥接调用记录"
                  description="在左侧小程序中执行支付、定位或分享太阳码操作后，此处将实时记录调用流水。"
                />
              ) : (
                <div className="divide-y divide-[#E5E0D5] max-h-[460px] overflow-y-auto wx-scroll font-mono text-[11px]">
                  {bridgeEvents.map((ev) => (
                    <div key={ev.id} className="py-2.5 flex items-baseline justify-between gap-3">
                      <div className="min-w-0">
                        <span className="font-semibold text-[#25604D]">{ev.api}</span>
                        <span className="text-[#5A6A63] ml-2">{ev.summary}</span>
                      </div>
                      <span className="text-[#5A6A63] shrink-0 tabular-nums">{ev.timestamp}</span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}
        </aside>
      </div>
    </div>
  );
}
