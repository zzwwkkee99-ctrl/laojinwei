import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, ArrowUpRight, BookOpen, LayoutDashboard, Smartphone } from 'lucide-react';
import { LjwSeal } from '@/components/BrandVisuals';
import { authApi, type HealthSummary } from '@/lib/api';
import { getMediaSrc } from '@/lib/media';

export function PortalHome() {
  const [health, setHealth] = useState<HealthSummary | null>(null);

  useEffect(() => {
    authApi
      .health()
      .then(setHealth)
      .catch(() => setHealth(null));
  }, []);

  return (
    <div className="min-h-screen bg-[#F8F6F1] text-[#1A2622] flex flex-col">
      {/* Strict 3-Zone Top Navigation Bar */}
      <header className="sticky top-0 z-30 h-16 bg-[#F8F6F1]/92 backdrop-blur-md border-b border-[#E6E0D4]">
        <div className="max-w-6xl mx-auto h-full px-5 sm:px-6 flex items-center justify-between gap-8">
          <Link
            to="/"
            className="flex items-center gap-2.5 whitespace-nowrap shrink-0"
          >
            <LjwSeal size={30} />
            <span className="font-heritage text-base font-bold tracking-wide text-[#162B25]">
              天津老津衛茉莉花茶
            </span>
          </Link>

          <nav className="hidden md:flex items-center gap-8 text-sm font-medium text-[#56655F]">
            <Link
              to="/wechat"
              className="hover:text-[#162B25] hover:underline underline-offset-8 decoration-[#25604D] whitespace-nowrap shrink-0"
            >
              微信端小程序
            </Link>
            <Link
              to="/admin"
              className="hover:text-[#162B25] hover:underline underline-offset-8 decoration-[#25604D] whitespace-nowrap shrink-0"
            >
              Web 运营后台
            </Link>
            <a
              href="/spec/"
              className="hover:text-[#162B25] hover:underline underline-offset-8 decoration-[#25604D] whitespace-nowrap shrink-0"
            >
              设计方案原稿
            </a>
          </nav>

          <Link
            to="/wechat"
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#162B25] text-[#F8F6F1] text-xs font-semibold hover:bg-[#25604D] press-tactile whitespace-nowrap shrink-0"
          >
            <span>进入微信端</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>
      </header>

      <main className="flex-1">
        {/* Editorial Split Hero */}
        <section className="max-w-6xl mx-auto px-5 sm:px-6 pt-12 pb-14 lg:pt-16 lg:pb-16">
          <div className="grid lg:grid-cols-12 gap-10 lg:gap-12 items-stretch">
            <div className="lg:col-span-6 flex flex-col justify-between space-y-6">
              <div className="space-y-4">
                <div className="text-xs tracking-[0.16em] text-[#A83B2E] font-medium">
                  天津市非遗「茉莉花茶拼配技艺」 · 传承人张津生 · 北方第一香
                </div>
                <h1 className="font-heritage text-3xl sm:text-4xl lg:text-[40px] leading-[1.22] font-bold text-[#162B25] text-balance">
                  津韵茶社三端协同
                  <span className="block text-[#25604D] mt-2 text-2xl sm:text-3xl lg:text-[32px] font-semibold">
                    线上卖茶 · 线下雅座 · 津卫茶使
                  </span>
                </h1>
                <p className="text-sm sm:text-[15px] leading-7 text-[#56655F] max-w-xl">
                  完整落地产品设计方案 V1.0 全量 7 大业务域与三端解耦架构：独立微信端模块内置小程序桥接层与门店核销工作台，Web 运营后台统筹三仓库存、价促防亏熔断与合规两级分销，共享 SQLite 事务型后端引擎。
                </p>

                <div className="flex flex-wrap items-center gap-3 pt-2">
                  <Link
                    to="/wechat"
                    className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-[#162B25] text-[#F8F6F1] text-sm font-medium hover:bg-[#25604D] shadow-sm press-tactile whitespace-nowrap"
                  >
                    <Smartphone className="w-4 h-4" />
                    <span>打开微信端（C端 + 门店核销）</span>
                  </Link>
                  <Link
                    to="/admin"
                    className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-white border border-[#162B25]/20 text-[#162B25] text-sm font-medium hover:bg-[#EFEBE1] press-tactile whitespace-nowrap"
                  >
                    <LayoutDashboard className="w-4 h-4" />
                    <span>进入 Web 运营后台</span>
                  </Link>
                </div>
              </div>

              {/* Clean Hairline Metrics Strip */}
              <div className="pt-6 border-t border-[#E6E0D4] grid grid-cols-3 divide-x divide-[#E6E0D4]">
                <div className="pr-4">
                  <div className="text-xs text-[#56655F]">三仓隔离茶品</div>
                  <div className="text-2xl font-bold text-[#162B25] tabular-nums mt-1">
                    {health ? `${health.productsCount}` : '8'}
                    <span className="text-xs font-normal text-[#56655F] ml-1">款</span>
                  </div>
                </div>
                <div className="px-4">
                  <div className="text-xs text-[#56655F]">全链路实时流水</div>
                  <div className="text-2xl font-bold text-[#162B25] tabular-nums mt-1">
                    {health ? `${health.ordersCount}` : '—'}
                    <span className="text-xs font-normal text-[#56655F] ml-1">笔</span>
                  </div>
                </div>
                <div className="pl-4">
                  <div className="text-xs text-[#56655F]">事务持久化引擎</div>
                  <div className="text-lg font-bold text-[#25604D] font-mono mt-1.5">
                    SQLite WAL
                  </div>
                </div>
              </div>
            </div>

            <div className="lg:col-span-6">
              <div className="relative rounded-2xl overflow-hidden border border-[#162B25]/10 bg-[#162B25] h-full min-h-[290px] shadow-md">
                <img
                  src={getMediaSrc('hero')}
                  alt="天津老津衛茉莉花茶盖碗窨制茶艺"
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/25 to-transparent" />
                <div className="absolute inset-x-0 bottom-0 px-6 py-5 text-[#F8F6F1]">
                  <div className="text-xs text-[#E8D2A4] tracking-wider">
                    五大道茶社 · 御品轩旗舰馆 · 天津总仓
                  </div>
                  <div className="font-heritage text-lg font-semibold mt-1 leading-snug">
                    一端联结线上礼赠与门店品茗，一码核销直通会员复购闭环
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Separated 3-Terminal Architecture Cards */}
        <section className="max-w-6xl mx-auto px-5 sm:px-6 pb-16">
          <div className="flex flex-wrap items-baseline justify-between gap-2 mb-6 pb-3 border-b border-[#E6E0D4]">
            <h2 className="font-heritage text-xl font-bold text-[#162B25]">三端分离系统入口</h2>
            <span className="text-xs text-[#56655F] font-mono">
              /api/v1/wx/* · /api/v1/staff/* · /api/v1/admin/*
            </span>
          </div>

          <div className="grid md:grid-cols-3 gap-6">
            <Link
              to="/wechat"
              className="group card-boutique rounded-2xl p-6 hover:-translate-y-0.5 hover:border-[#25604D]/50 flex flex-col justify-between"
            >
              <div>
                <div className="flex items-center justify-between">
                  <div className="w-10 h-10 rounded-xl bg-[#EAF2EE] text-[#25604D] flex items-center justify-center">
                    <Smartphone className="w-5 h-5" />
                  </div>
                  <span className="text-xs font-mono text-[#56655F]">/wechat</span>
                </div>
                <h3 className="font-heritage text-lg font-bold text-[#162B25] mt-5">
                  微信端 · 小程序与门店核销
                </h3>
                <p className="text-xs leading-6 text-[#56655F] mt-2.5">
                  涵盖品牌首页、全渠道茶坊（6步价促互斥引擎）、双店雅间预约、非遗文化活动、4级会员储值与津卫茶使二级分销；右侧微信桥接沙箱支持一键切换五大道与御品轩核销员。
                </p>
              </div>
              <div className="mt-6 pt-4 border-t border-[#EFEBE1] flex items-center justify-between text-xs font-semibold text-[#25604D] group-hover:text-[#162B25]">
                <span>进入微信端体验</span>
                <ArrowRight className="w-4 h-4 group-hover:translate-x-0.5 transition-transform" />
              </div>
            </Link>

            <Link
              to="/admin"
              className="group card-boutique rounded-2xl p-6 hover:-translate-y-0.5 hover:border-[#25604D]/50 flex flex-col justify-between"
            >
              <div>
                <div className="flex items-center justify-between">
                  <div className="w-10 h-10 rounded-xl bg-[#F7F1E4] text-[#A98140] flex items-center justify-center">
                    <LayoutDashboard className="w-5 h-5" />
                  </div>
                  <span className="text-xs font-mono text-[#56655F]">/admin</span>
                </div>
                <h3 className="font-heritage text-lg font-bold text-[#162B25] mt-5">
                  Web 端 · 总部管理与运营后台
                </h3>
                <p className="text-xs leading-6 text-[#56655F] mt-2.5">
                  桌面级运营中台：经营驾驶舱与补贴率红线监控、三仓独立库存调配、统一订单发货与雅间锁房、活动流团巡检、防亏一键作废熔断、T+7 分销打款与广告法合规 CMS。
                </p>
              </div>
              <div className="mt-6 pt-4 border-t border-[#EFEBE1] flex items-center justify-between text-xs font-semibold text-[#25604D] group-hover:text-[#162B25]">
                <span>登录运营后台</span>
                <ArrowRight className="w-4 h-4 group-hover:translate-x-0.5 transition-transform" />
              </div>
            </Link>

            <a
              href="/spec/"
              className="group card-boutique rounded-2xl p-6 hover:-translate-y-0.5 hover:border-[#A83B2E]/40 flex flex-col justify-between"
            >
              <div>
                <div className="flex items-center justify-between">
                  <div className="w-10 h-10 rounded-xl bg-[#FAEEEC] text-[#A83B2E] flex items-center justify-center">
                    <BookOpen className="w-5 h-5" />
                  </div>
                  <span className="text-xs font-mono text-[#56655F]">/spec/</span>
                </div>
                <h3 className="font-heritage text-lg font-bold text-[#162B25] mt-5">
                  产品设计方案 V1.0 原稿
                </h3>
                <p className="text-xs leading-6 text-[#56655F] mt-2.5">
                  完整保留原有只读静态产品设计方案门户，便于随时对照 7 大业务域能力边界、6 步价格互斥公式、门店 SOP 规范与三期演进路线图进行逐项核对。
                </p>
              </div>
              <div className="mt-6 pt-4 border-t border-[#EFEBE1] flex items-center justify-between text-xs font-semibold text-[#A83B2E] group-hover:text-[#162B25]">
                <span>查阅只读方案文档</span>
                <ArrowUpRight className="w-4 h-4 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform" />
              </div>
            </a>
          </div>
        </section>
      </main>

      <footer className="border-t border-[#E6E0D4] py-6 text-center text-xs text-[#56655F]">
        天津老津衛茉莉花茶 · 非遗茶社 O2O 全链路 MVP · 40+ 非遗拼配配方 · 2018 达沃斯会议用茶 · 天津礼物
      </footer>
    </div>
  );
}
