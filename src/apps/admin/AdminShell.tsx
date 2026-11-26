import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Award,
  BarChart3,
  BookOpen,
  CalendarClock,
  ClipboardList,
  FileText,
  LogOut,
  Package,
  ShieldCheck,
  Smartphone,
  Sparkles,
  Ticket,
  Users,
} from 'lucide-react';
import { authApi } from '@/lib/api';
import { LjwSeal } from '@/components/BrandVisuals';
import { AdminAuthGate } from './AdminAuthGate';
import { DashboardView } from './DashboardView';
import { ProductsStockView } from './ProductsStockView';
import { OrdersSpacesView } from './OrdersSpacesView';
import { MembersCouponsView } from './MembersCouponsView';
import { DistributionCmsAuditView } from './DistributionCmsAuditView';

type AdminSection =
  | 'dashboard'
  | 'products'
  | 'orders'
  | 'spaces'
  | 'activities'
  | 'members'
  | 'coupons'
  | 'distribution'
  | 'cms'
  | 'audit';

interface NavGroup {
  group: string;
  items: Array<{
    id: AdminSection;
    label: string;
    icon: React.ComponentType<{ className?: string }>;
  }>;
}

const NAV_GROUPS: NavGroup[] = [
  {
    group: '经营总览',
    items: [{ id: 'dashboard', label: '经营驾驶舱', icon: BarChart3 }],
  },
  {
    group: '商品与履约',
    items: [
      { id: 'products', label: '茶品与三仓库存', icon: Package },
      { id: 'orders', label: '统一订单发货', icon: ClipboardList },
      { id: 'spaces', label: '茶社排期锁房', icon: CalendarClock },
      { id: 'activities', label: '非遗活动成团', icon: Sparkles },
    ],
  },
  {
    group: '会员与营销',
    items: [
      { id: 'members', label: '会员与复式账本', icon: Users },
      { id: 'coupons', label: '卡券防亏熔断', icon: Ticket },
    ],
  },
  {
    group: '分销与合规',
    items: [
      { id: 'distribution', label: '茶使 T+7 分销', icon: Award },
      { id: 'cms', label: '首页非遗 CMS', icon: BookOpen },
      { id: 'audit', label: '操作审计日志', icon: ShieldCheck },
    ],
  },
];

const ALL_NAV_ITEMS = NAV_GROUPS.flatMap((g) => g.items.map((item) => ({ ...item, group: g.group })));

export function AdminShell() {
  const [adminName, setAdminName] = useState<string | null>(null);
  const [section, setSection] = useState<AdminSection>('dashboard');

  if (!adminName) {
    return <AdminAuthGate onAuthenticated={setAdminName} />;
  }

  const activeNav = ALL_NAV_ITEMS.find((i) => i.id === section);

  const handleLogout = async () => {
    await authApi.adminLogout();
    setAdminName(null);
  };

  return (
    <div className="min-h-screen bg-[#F5F6F4] text-[#1C2824] flex">
      {/* 248px Executive Dark Forest Sidebar with 4 Grouped Sections */}
      <aside className="w-[248px] bg-[#11201B] text-[#F4F6F4] shrink-0 hidden md:flex flex-col border-r border-white/10">
        <div className="h-[60px] px-5 border-b border-white/10 flex items-center gap-3 shrink-0">
          <LjwSeal size={28} />
          <div className="leading-tight min-w-0">
            <div className="font-heritage text-sm font-bold tracking-wide truncate">
              老津衛 · 总部后台
            </div>
            <div className="text-[10px] text-[#DFC799] tracking-wide">Web 端管理与风控中台</div>
          </div>
        </div>

        <nav className="flex-1 px-3 py-4 space-y-5 overflow-y-auto wx-scroll" aria-label="后台模块导航">
          {NAV_GROUPS.map((grp) => (
            <div key={grp.group} className="space-y-1">
              <div className="px-3 text-[10px] font-semibold tracking-wider text-white/40 uppercase">
                {grp.group}
              </div>
              {grp.items.map((item) => {
                const Icon = item.icon;
                const active = section === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setSection(item.id)}
                    className={`w-full flex items-center gap-2.5 px-3 py-2 rounded-lg text-xs font-medium ${
                      active
                        ? 'bg-[#25604D] text-white shadow-[inset_0_1px_0_rgba(255,255,255,0.12)]'
                        : 'text-[#D7DFDB]/80 hover:bg-white/8 hover:text-white'
                    }`}
                  >
                    <Icon className="w-4 h-4 shrink-0" />
                    <span className="truncate">{item.label}</span>
                  </button>
                );
              })}
            </div>
          ))}
        </nav>

        <div className="p-3 border-t border-white/10 space-y-1.5 text-xs shrink-0">
          <Link
            to="/wechat"
            className="w-full flex items-center gap-2 px-3 py-2 rounded-lg bg-white/8 hover:bg-white/14 text-[#F4F6F4]"
          >
            <Smartphone className="w-4 h-4 text-[#DFC799]" />
            <span>前往微信端验证</span>
          </Link>
          <a
            href="/spec/"
            className="w-full flex items-center gap-2 px-3 py-2 rounded-lg text-[#D7DFDB]/75 hover:bg-white/8 hover:text-white"
          >
            <FileText className="w-4 h-4" />
            <span>设计方案 V1.0 原稿</span>
          </a>
        </div>
      </aside>

      {/* Main Workspace Column */}
      <div className="flex-1 min-w-0 flex flex-col">
        {/* Crisp 60px Single-Row Enterprise Top Bar */}
        <header className="h-[60px] bg-white border-b border-[#E3E6E2] px-5 lg:px-7 flex items-center justify-between gap-4 shrink-0">
          <div className="flex items-center gap-2 text-xs min-w-0">
            <span className="text-[#56655F] hidden sm:inline whitespace-nowrap">
              {activeNav?.group}
            </span>
            <span className="text-[#C8CEC7] hidden sm:inline">/</span>
            <h1 className="font-heritage text-base font-bold text-[#162B25] truncate">
              {activeNav?.label}
            </h1>
          </div>

          <div className="flex items-center gap-4 shrink-0">
            <Link
              to="/"
              className="text-xs text-[#56655F] hover:text-[#162B25] whitespace-nowrap"
            >
              三端门户
            </Link>
            <span className="h-3.5 w-px bg-[#E3E6E2]" aria-hidden="true" />
            <span className="text-xs text-[#162B25] font-medium whitespace-nowrap">
              {adminName}
            </span>
            <button
              type="button"
              onClick={handleLogout}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-[#D8DDD7] bg-white text-xs text-[#56655F] hover:text-[#A83B2E] hover:border-[#A83B2E]/40 whitespace-nowrap press-tactile"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span>退出登录</span>
            </button>
          </div>
        </header>

        {/* Mobile Horizontal Section Nav */}
        <div className="md:hidden bg-white border-b border-[#E3E6E2] px-3 py-2 flex items-center gap-1.5 overflow-x-auto">
          {ALL_NAV_ITEMS.map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => setSection(item.id)}
              className={`px-3 py-1.5 rounded-lg text-xs whitespace-nowrap shrink-0 ${
                section === item.id
                  ? 'bg-[#11201B] text-white font-medium'
                  : 'bg-[#F5F6F4] text-[#56655F]'
              }`}
            >
              {item.label}
            </button>
          ))}
        </div>

        {/* Workspace Canvas */}
        <main className="flex-1 p-5 lg:p-7 max-w-[1360px] w-full mx-auto">
          {section === 'dashboard' && <DashboardView />}
          {section === 'products' && <ProductsStockView />}
          {section === 'orders' && <OrdersSpacesView initialTab="orders" />}
          {section === 'spaces' && <OrdersSpacesView initialTab="spaces" />}
          {section === 'activities' && <OrdersSpacesView initialTab="activities" />}
          {section === 'members' && <MembersCouponsView initialTab="members" />}
          {section === 'coupons' && <MembersCouponsView initialTab="coupons" />}
          {section === 'distribution' && <DistributionCmsAuditView initialTab="distribution" />}
          {section === 'cms' && <DistributionCmsAuditView initialTab="cms" />}
          {section === 'audit' && <DistributionCmsAuditView initialTab="audit" />}
        </main>
      </div>
    </div>
  );
}
