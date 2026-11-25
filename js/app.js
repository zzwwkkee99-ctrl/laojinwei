/**
 * 天津「老津衛」茉莉花茶品牌微信小程序产品设计方案 · 门户主控脚本
 * 负责：模块容错挂载、左侧章节目录与 Scrollspy、视图模式切换、打印导出、抽屉菜单与回到顶部。
 * 约束：兼容 file:// 直接打开，纯本地脚本顺序加载，不使用异步网络请求或 ES Module。
 */
(function () {
  'use strict';

  var MODULE_ORDER = ['architecture', 'features', 'mockups', 'boundaries', 'operations'];
  var CHAPTER_LABELS = {
    architecture: '第 01 篇',
    features: '第 02 篇',
    mockups: '第 03 篇',
    boundaries: '第 04 篇',
    operations: '第 05 篇'
  };

  var appState = {
    booted: false,
    viewMode: 'full',
    activeSectionId: 'section-overview',
    activeSubAnchorId: '',
    lastAutoExpandedSection: '',
    scrollTargets: [],
    navLinkMap: {},
    subLinkMap: {},
    navItemMap: {},
    scrollTicking: false
  };

  function escapeHtml(str) {
    if (str == null) return '';
    return String(str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function getHeaderOffset() {
    var header = document.getElementById('ljw-header');
    return (header ? header.offsetHeight : 70) + 18;
  }

  function scrollToElementById(targetId) {
    if (!targetId) return;
    var el = document.getElementById(targetId);
    if (!el) return;
    var top = el.getBoundingClientRect().top + window.pageYOffset - getHeaderOffset();
    window.scrollTo({
      top: Math.max(0, top),
      behavior: 'smooth'
    });
  }

  function closeMobileDrawer() {
    var sidebar = document.getElementById('ljw-sidebar');
    var backdrop = document.getElementById('ljw-drawer-backdrop');
    var menuBtn = document.getElementById('ljw-mobile-menu-btn');
    if (sidebar) sidebar.classList.remove('is-open');
    if (backdrop) {
      backdrop.classList.remove('is-open');
      backdrop.setAttribute('aria-hidden', 'true');
    }
    if (menuBtn) menuBtn.setAttribute('aria-expanded', 'false');
  }

  function openMobileDrawer() {
    var sidebar = document.getElementById('ljw-sidebar');
    var backdrop = document.getElementById('ljw-drawer-backdrop');
    var menuBtn = document.getElementById('ljw-mobile-menu-btn');
    if (sidebar) sidebar.classList.add('is-open');
    if (backdrop) {
      backdrop.classList.add('is-open');
      backdrop.setAttribute('aria-hidden', 'false');
    }
    if (menuBtn) menuBtn.setAttribute('aria-expanded', 'true');
  }

  /**
   * 视图模式切换：full（完整评审模式） vs ops（运营宣讲模式）
   */
  function setViewMode(mode) {
    var normalized = mode === 'ops' ? 'ops' : 'full';
    appState.viewMode = normalized;
    document.body.setAttribute('data-view-mode', normalized);

    var buttons = document.querySelectorAll('#ljw-mode-switcher .ljw-mode-btn');
    for (var i = 0; i < buttons.length; i++) {
      var btn = buttons[i];
      var isMatch = btn.getAttribute('data-mode') === normalized;
      btn.classList.toggle('is-active', isMatch);
      btn.setAttribute('aria-pressed', isMatch ? 'true' : 'false');
    }

    // 在 body 上派发可冒泡事件，使监听 body、document 或 window 的模块均能收到通知
    var evt = new CustomEvent('ljw:modechange', {
      detail: { mode: normalized },
      bubbles: true,
      composed: true
    });
    document.body.dispatchEvent(evt);
  }

  /**
   * 构建标准章节头部 HTML
   */
  function createSectionHeaderEl(key, index, mod) {
    var header = document.createElement('header');
    header.className = 'ljw-section-header';

    var chapterTag = CHAPTER_LABELS[key] || ('第 0' + (index + 1) + ' 篇');
    var badgeLabel = mod.navLabel || mod.title || key;

    var kickerRow = document.createElement('div');
    kickerRow.className = 'ljw-section-kicker-row';
    kickerRow.innerHTML =
      '<span class="ljw-section-chapter-pill">' +
      '<span>' + escapeHtml(chapterTag) + '</span>' +
      '<span>·</span>' +
      '<span>' + escapeHtml(badgeLabel) + '</span>' +
      '</span>';
    header.appendChild(kickerRow);

    var titleEl = document.createElement('h2');
    titleEl.className = 'ljw-section-title';
    titleEl.textContent = mod.title || badgeLabel;
    header.appendChild(titleEl);

    if (mod.subtitle) {
      var subEl = document.createElement('p');
      subEl.className = 'ljw-section-subtitle';
      subEl.textContent = mod.subtitle;
      header.appendChild(subEl);
    }

    if (Array.isArray(mod.subAnchors) && mod.subAnchors.length > 0) {
      var quickNav = document.createElement('div');
      quickNav.className = 'ljw-section-quicknav';
      quickNav.setAttribute('aria-label', '本篇小节快捷跳转');

      for (var i = 0; i < mod.subAnchors.length; i++) {
        var anchor = mod.subAnchors[i];
        if (!anchor || !anchor.id) continue;
        var pill = document.createElement('a');
        pill.className = 'ljw-section-anchor-pill';
        pill.href = '#' + anchor.id;
        pill.setAttribute('data-scroll-target', anchor.id);
        pill.textContent = anchor.label || anchor.id;
        quickNav.appendChild(pill);
      }

      if (quickNav.children.length > 0) {
        header.appendChild(quickNav);
      }
    }

    return header;
  }

  /**
   * 容错遍历并挂载已注册的 5 大章节模块
   */
  function mountModules() {
    var rootEl = document.getElementById('ljw-sections-root');
    if (!rootEl) return [];

    var registry = window.LJW_MODULES || {};
    var loadedModules = [];

    for (var i = 0; i < MODULE_ORDER.length; i++) {
      var key = MODULE_ORDER[i];
      var mod = registry[key];

      if (!mod || typeof mod !== 'object') {
        continue;
      }

      var sectionId = 'section-' + key;
      var sectionEl = document.createElement('section');
      sectionEl.id = sectionId;
      sectionEl.className = 'ljw-section';
      sectionEl.setAttribute('data-module', key);

      var headerEl = createSectionHeaderEl(key, i, mod);
      sectionEl.appendChild(headerEl);

      var bodyEl = document.createElement('div');
      bodyEl.className = 'ljw-section-body';

      try {
        var html = typeof mod.render === 'function' ? mod.render() : '';
        bodyEl.innerHTML = html || '';
      } catch (renderErr) {
        bodyEl.innerHTML =
          '<div class="ljw-callout ljw-callout--crimson">' +
          '<strong>模块渲染异常（' + escapeHtml(key) + '）：</strong>' +
          escapeHtml(renderErr && renderErr.message ? renderErr.message : String(renderErr)) +
          '</div>';
      }

      sectionEl.appendChild(bodyEl);
      rootEl.appendChild(sectionEl);

      if (typeof mod.init === 'function') {
        try {
          mod.init(sectionEl);
        } catch (initErr) {
          var warnBox = document.createElement('div');
          warnBox.className = 'ljw-callout ljw-callout--crimson';
          warnBox.style.marginTop = '12px';
          warnBox.textContent =
            '交互初始化提示（' + key + '）：' +
            (initErr && initErr.message ? initErr.message : String(initErr));
          bodyEl.appendChild(warnBox);
        }
      }

      loadedModules.push({
        key: key,
        index: i,
        sectionId: sectionId,
        mod: mod
      });
    }

    return loadedModules;
  }

  /**
   * 构建左侧固定章节导航目录（含子锚点折叠与滚动目标收集）
   */
  function buildSidebarNav(loadedModules) {
    var navEl = document.getElementById('ljw-toc-nav');
    if (!navEl) return;

    navEl.innerHTML = '';
    appState.scrollTargets = [];
    appState.navLinkMap = {};
    appState.subLinkMap = {};
    appState.navItemMap = {};

    var overviewLabel = document.createElement('div');
    overviewLabel.className = 'ljw-toc-group-label';
    overviewLabel.textContent = '方案总览';
    navEl.appendChild(overviewLabel);

    // 00 开篇执行摘要入口
    var overviewItem = createNavItem({
      targetId: 'section-overview',
      indexText: '总',
      label: '品牌数字底座与执行摘要',
      subAnchors: [],
      expanded: false
    });
    navEl.appendChild(overviewItem);
    appState.scrollTargets.push({ id: 'section-overview', sectionId: 'section-overview', type: 'section' });

    if (loadedModules.length > 0) {
      var chaptersLabel = document.createElement('div');
      chaptersLabel.className = 'ljw-toc-group-label';
      chaptersLabel.style.marginTop = '8px';
      chaptersLabel.textContent = '五大核心设计篇章';
      navEl.appendChild(chaptersLabel);
    }

    for (var i = 0; i < loadedModules.length; i++) {
      var item = loadedModules[i];
      var subAnchors = Array.isArray(item.mod.subAnchors) ? item.mod.subAnchors : [];
      var navItem = createNavItem({
        targetId: item.sectionId,
        indexText: '0' + (item.index + 1),
        label: item.mod.navLabel || item.mod.title || item.key,
        subAnchors: subAnchors,
        expanded: i === 0
      });
      navEl.appendChild(navItem);

      appState.scrollTargets.push({
        id: item.sectionId,
        sectionId: item.sectionId,
        type: 'section'
      });

      for (var j = 0; j < subAnchors.length; j++) {
        var sub = subAnchors[j];
        if (sub && sub.id) {
          appState.scrollTargets.push({
            id: sub.id,
            sectionId: item.sectionId,
            type: 'sub'
          });
        }
      }
    }
  }

  function createNavItem(opts) {
    var wrapper = document.createElement('div');
    wrapper.className = 'ljw-nav-item' + (opts.expanded ? ' is-expanded' : '');
    wrapper.setAttribute('data-section-target', opts.targetId);
    appState.navItemMap[opts.targetId] = wrapper;

    var row = document.createElement('div');
    row.className = 'ljw-nav-row';

    var link = document.createElement('a');
    link.className = 'ljw-nav-link';
    link.href = '#' + opts.targetId;
    link.setAttribute('data-scroll-target', opts.targetId);

    var indexBadge = document.createElement('span');
    indexBadge.className = 'ljw-nav-index';
    indexBadge.textContent = opts.indexText;

    var textSpan = document.createElement('span');
    textSpan.className = 'ljw-nav-text';
    textSpan.textContent = opts.label;

    link.appendChild(indexBadge);
    link.appendChild(textSpan);
    row.appendChild(link);
    appState.navLinkMap[opts.targetId] = link;

    var hasSubs = opts.subAnchors && opts.subAnchors.length > 0;
    if (hasSubs) {
      var toggleBtn = document.createElement('button');
      toggleBtn.type = 'button';
      toggleBtn.className = 'ljw-nav-toggle';
      toggleBtn.setAttribute('aria-label', '展开或收起' + opts.label + '子目录');
      toggleBtn.setAttribute('aria-expanded', opts.expanded ? 'true' : 'false');
      toggleBtn.innerHTML =
        '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' +
        '<polyline points="9 18 15 12 9 6"></polyline>' +
        '</svg>';

      toggleBtn.addEventListener('click', function (e) {
        e.preventDefault();
        e.stopPropagation();
        var isExpanded = wrapper.classList.toggle('is-expanded');
        toggleBtn.setAttribute('aria-expanded', isExpanded ? 'true' : 'false');
      });

      row.appendChild(toggleBtn);
    }

    wrapper.appendChild(row);

    if (hasSubs) {
      var subList = document.createElement('div');
      subList.className = 'ljw-nav-sublist';

      for (var i = 0; i < opts.subAnchors.length; i++) {
        var sub = opts.subAnchors[i];
        if (!sub || !sub.id) continue;
        var subLink = document.createElement('a');
        subLink.className = 'ljw-nav-sublink';
        subLink.href = '#' + sub.id;
        subLink.setAttribute('data-scroll-target', sub.id);
        subLink.setAttribute('data-parent-section', opts.targetId);
        subLink.textContent = sub.label || sub.id;
        subList.appendChild(subLink);
        appState.subLinkMap[sub.id] = subLink;
      }

      wrapper.appendChild(subList);
    }

    return wrapper;
  }

  /**
   * 更新导航目录的高亮与当前章节自动展开
   */
  function applyActiveNav(activeSectionId, activeSubId) {
    if (appState.activeSectionId !== activeSectionId) {
      appState.activeSectionId = activeSectionId;
    }
    appState.activeSubAnchorId = activeSubId || '';

    var sectionKeys = Object.keys(appState.navLinkMap);
    for (var i = 0; i < sectionKeys.length; i++) {
      var secId = sectionKeys[i];
      var isSecActive = secId === activeSectionId;
      appState.navLinkMap[secId].classList.toggle('is-active', isSecActive);
    }

    var subKeys = Object.keys(appState.subLinkMap);
    for (var j = 0; j < subKeys.length; j++) {
      var subId = subKeys[j];
      appState.subLinkMap[subId].classList.toggle('is-active', subId === activeSubId);
    }

    // 滚动进入新篇章时自动展开对应子目录
    if (activeSectionId && appState.lastAutoExpandedSection !== activeSectionId) {
      appState.lastAutoExpandedSection = activeSectionId;
      var navItem = appState.navItemMap[activeSectionId];
      if (navItem && navItem.querySelector('.ljw-nav-sublist')) {
        navItem.classList.add('is-expanded');
        var toggle = navItem.querySelector('.ljw-nav-toggle');
        if (toggle) toggle.setAttribute('aria-expanded', 'true');
      }
    }
  }

  /**
   * 基于视口阅读基准线的精确 Scrollspy 计算（兼容超长章节）
   */
  function evaluateScrollSpy() {
    var readingLine = getHeaderOffset() + 44;
    var activeSection = 'section-overview';
    var activeSub = '';

    var sectionCandidates = [];
    var subCandidates = [];

    for (var i = 0; i < appState.scrollTargets.length; i++) {
      var item = appState.scrollTargets[i];
      var el = document.getElementById(item.id);
      if (!el) continue;
      var rect = el.getBoundingClientRect();
      // 跳过隐藏元素
      if (rect.height === 0 && rect.width === 0) continue;

      if (item.type === 'section') {
        sectionCandidates.push({ id: item.id, top: rect.top, bottom: rect.bottom });
      } else {
        subCandidates.push({ id: item.id, sectionId: item.sectionId, top: rect.top });
      }
    }

    for (var s = 0; s < sectionCandidates.length; s++) {
      if (sectionCandidates[s].top <= readingLine) {
        activeSection = sectionCandidates[s].id;
      }
    }

    for (var k = 0; k < subCandidates.length; k++) {
      var sub = subCandidates[k];
      if (sub.sectionId === activeSection && sub.top <= readingLine + 24) {
        activeSub = sub.id;
      }
    }

    // 页面滚动接近最底部时激活最后一个可见章节
    var docHeight = document.documentElement.scrollHeight;
    var winBottom = window.pageYOffset + window.innerHeight;
    if (docHeight - winBottom < 32 && sectionCandidates.length > 0) {
      activeSection = sectionCandidates[sectionCandidates.length - 1].id;
    }

    applyActiveNav(activeSection, activeSub);
    updateBackToTopVisibility();
  }

  function requestScrollSync() {
    if (appState.scrollTicking) return;
    appState.scrollTicking = true;
    window.requestAnimationFrame(function () {
      appState.scrollTicking = false;
      evaluateScrollSpy();
    });
  }

  function setupScrollSpy() {
    // 1. 绑定 IntersectionObserver 协助唤醒检测
    if (typeof window.IntersectionObserver === 'function') {
      var observer = new IntersectionObserver(
        function () {
          requestScrollSync();
        },
        {
          root: null,
          rootMargin: '-88px 0px -55% 0px',
          threshold: [0, 0.1]
        }
      );

      for (var i = 0; i < appState.scrollTargets.length; i++) {
        var el = document.getElementById(appState.scrollTargets[i].id);
        if (el) observer.observe(el);
      }
    }

    // 2. 轻量 scroll/resize 同步，确保长章节内小节高亮精确无漂移
    window.addEventListener('scroll', requestScrollSync, { passive: true });
    window.addEventListener('resize', function () {
      if (window.innerWidth >= 1024) {
        closeMobileDrawer();
      }
      requestScrollSync();
    }, { passive: true });

    evaluateScrollSpy();
  }

  function updateBackToTopVisibility() {
    var btn = document.getElementById('ljw-back-to-top');
    if (!btn) return;
    var shouldShow = (window.pageYOffset || document.documentElement.scrollTop || 0) > 360;
    btn.classList.toggle('is-visible', shouldShow);
  }

  function bindGlobalControls() {
    // 视图模式切换
    var modeSwitcher = document.getElementById('ljw-mode-switcher');
    if (modeSwitcher) {
      modeSwitcher.addEventListener('click', function (e) {
        var btn = e.target.closest('.ljw-mode-btn');
        if (!btn) return;
        var mode = btn.getAttribute('data-mode');
        setViewMode(mode);
        // 切换模式后重新计算一次滚动高亮（因 .ljw-tech-detail 显隐会改变高度）
        window.requestAnimationFrame(evaluateScrollSpy);
      });
    }

    // 打印 / 导出 PDF
    var printBtn = document.getElementById('ljw-print-btn');
    if (printBtn) {
      printBtn.addEventListener('click', function () {
        window.print();
      });
    }

    // 回到顶部
    var topBtn = document.getElementById('ljw-back-to-top');
    if (topBtn) {
      topBtn.addEventListener('click', function () {
        window.scrollTo({ top: 0, behavior: 'smooth' });
      });
    }

    // 移动端抽屉目录开关
    var menuBtn = document.getElementById('ljw-mobile-menu-btn');
    var closeBtn = document.getElementById('ljw-drawer-close-btn');
    var backdrop = document.getElementById('ljw-drawer-backdrop');

    if (menuBtn) {
      menuBtn.addEventListener('click', function () {
        var sidebar = document.getElementById('ljw-sidebar');
        if (sidebar && sidebar.classList.contains('is-open')) {
          closeMobileDrawer();
        } else {
          openMobileDrawer();
        }
      });
    }
    if (closeBtn) closeBtn.addEventListener('click', closeMobileDrawer);
    if (backdrop) backdrop.addEventListener('click', closeMobileDrawer);

    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape') {
        closeMobileDrawer();
      }
    });

    // 统一接管目录与快捷锚点的平滑滚动
    document.addEventListener('click', function (e) {
      var anchorLink = e.target.closest('a[data-scroll-target], .ljw-brand-lockup');
      if (!anchorLink) return;

      var targetId = anchorLink.getAttribute('data-scroll-target');
      if (!targetId) {
        var href = anchorLink.getAttribute('href') || '';
        if (href.indexOf('#') === 0) {
          targetId = href.slice(1);
        }
      }
      if (!targetId) return;

      var targetEl = document.getElementById(targetId);
      if (!targetEl) return;

      e.preventDefault();

      // 若点击的是父章节，展开其子目录
      var navItem = appState.navItemMap[targetId];
      if (navItem && navItem.querySelector('.ljw-nav-sublist')) {
        navItem.classList.add('is-expanded');
        var toggle = navItem.querySelector('.ljw-nav-toggle');
        if (toggle) toggle.setAttribute('aria-expanded', 'true');
      }

      scrollToElementById(targetId);
      closeMobileDrawer();
    });
  }

  function bootstrap() {
    if (appState.booted) return;
    appState.booted = true;

    // 保持初始模式与 body[data-view-mode] 同步
    var initialMode = document.body.getAttribute('data-view-mode') || 'full';
    appState.viewMode = initialMode === 'ops' ? 'ops' : 'full';
    document.body.setAttribute('data-view-mode', appState.viewMode);

    var loadedModules = mountModules();
    buildSidebarNav(loadedModules);
    bindGlobalControls();
    setupScrollSpy();

    // 暴露轻量全局控制接口
    window.LJW_APP = {
      setViewMode: setViewMode,
      getViewMode: function () {
        return appState.viewMode;
      },
      scrollToId: scrollToElementById,
      getLoadedModules: function () {
        return loadedModules.map(function (item) {
          return item.key;
        });
      }
    };
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', bootstrap);
  } else {
    bootstrap();
  }
})();
