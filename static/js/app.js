/**
 * GameLand Console Menu - Vanilla JS Application Engine (Framework-Free, Django MVT Ready)
 * Powers both the standalone SPA preview (/index.html) and modular Django MVT pages.
 */
(function () {
  'use strict';

  var STORAGE_KEY = 'gameland_v2_state';
  var THEME_KEY = 'gameland_theme';

  var DATA = window.GAMELAND_DATA || { config: {}, consoles: [], categories: [], games: [] };
  var CONFIG = Object.assign(
    {
      brandName: 'گیم‌لند',
      branchLabel: 'شعبه مرکزی · میز سفارش آنلاین',
      supportPhone: '۰۲۱-۸۸۴۴۲۲۱۱',
      loginBackdropImage: '/static/images/login-backdrop.jpg',
      externalPricePerGb: 1500,
      externalCapacitiesGb: [500, 1000, 2000, 4000],
    },
    DATA.config || {}
  );

  /* =========================================================
     HELPERS: PERSIAN DIGITS, FORMATTING, ESCAPE HTML
     ========================================================= */
  function toPersianDigits(input) {
    var map = ['۰', '۱', '۲', '۳', '۴', '۵', '۶', '۷', '۸', '۹'];
    return String(input == null ? '' : input).replace(/\d/g, function (d) {
      return map[Number(d)];
    });
  }

  function normalizeDigits(input) {
    return String(input || '')
      .replace(/[۰-۹]/g, function (d) {
        return String('۰۱۲۳۴۵۶۷۸۹'.indexOf(d));
      })
      .replace(/[٠-٩]/g, function (d) {
        return String('٠١٢٣٤٥٦٧٨٩'.indexOf(d));
      })
      .replace(/\s+/g, '')
      .trim();
  }

  function formatToman(amount) {
    var num = Math.max(0, Math.round(Number(amount) || 0));
    return toPersianDigits(num.toLocaleString('en-US')) + ' تومان';
  }

  function formatCapacity(gb) {
    var val = Number(gb) || 0;
    if (val >= 1000 && val % 1000 === 0) {
      return toPersianDigits(val / 1000) + ' ترابایت';
    }
    return toPersianDigits(val) + ' گیگابایت';
  }

  function esc(str) {
    return String(str == null ? '' : str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  /* =========================================================
     INLINE ICONSAX-STYLE SVG ICONS (ZERO EXTERNAL DEPS)
     ========================================================= */
  function svgIcon(pathHtml, size) {
    var s = size || 18;
    return (
      '<svg width="' +
      s +
      '" height="' +
      s +
      '" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' +
      pathHtml +
      '</svg>'
    );
  }

  var ICONS = {
    gamepad: function (s) {
      return svgIcon(
        '<path d="M9.57 12.46 6.52 15.51M6.55 12.49l3.05 3.05M13.5 13h.01M16.5 15h.01"/><path d="M9 22h6c5 0 7-2 7-7v-2c0-4-2-6-6-6H8c-4 0-6 2-6 6v2c0 5 2 7 7 7Z"/><path d="M13 7V5a2 2 0 0 0-2-2h-1"/>',
        s
      );
    },
    moon: function (s) {
      return svgIcon('<path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79Z"/>', s);
    },
    sun: function (s) {
      return svgIcon(
        '<circle cx="12" cy="12" r="4.5"/><path d="M12 2v2m0 16v2M4.93 4.93l1.41 1.41m11.32 11.32 1.41 1.41M2 12h2m16 0h2M4.93 19.07l1.41-1.41m11.32-11.32 1.41-1.41"/>',
        s
      );
    },
    user: function (s) {
      return svgIcon('<circle cx="12" cy="8" r="4"/><path d="M20 21a8 8 0 0 0-16 0"/>', s);
    },
    phone: function (s) {
      return svgIcon(
        '<rect x="6" y="2" width="12" height="20" rx="3"/><path d="M11 18h2"/>',
        s
      );
    },
    arrowLeft: function (s) {
      return svgIcon('<path d="m15 18-6-6 6-6"/>', s);
    },
    arrowRight: function (s) {
      return svgIcon('<path d="m9 18 6-6-6-6"/>', s);
    },
    check: function (s) {
      return svgIcon('<path d="M20 6 9 17l-5-5"/>', s);
    },
    cpu: function (s) {
      return svgIcon(
        '<rect x="6" y="6" width="12" height="12" rx="2"/><rect x="9.5" y="9.5" width="5" height="5" rx="1"/><path d="M9 2v4M15 2v4M9 18v4M15 18v4M2 9h4M2 15h4M18 9h4M18 15h4"/>',
        s
      );
    },
    hardDrive: function (s) {
      return svgIcon(
        '<rect x="3" y="4" width="18" height="16" rx="3"/><path d="M3 13h18M7 16.5h.01M10.5 16.5h3"/>',
        s
      );
    },
    search: function (s) {
      return svgIcon('<circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/>', s);
    },
    filter: function (s) {
      return svgIcon('<path d="M4 6h16M7 12h10M10 18h4"/>', s);
    },
    info: function (s) {
      return svgIcon('<circle cx="12" cy="12" r="9"/><path d="M12 16v-4M12 8h.01"/>', s);
    },
    plus: function (s) {
      return svgIcon('<path d="M12 5v14M5 12h14"/>', s);
    },
    cart: function (s) {
      return svgIcon(
        '<circle cx="9" cy="20" r="1.5"/><circle cx="17" cy="20" r="1.5"/><path d="M3 4h2l2.4 10.4a2 2 0 0 0 2 1.6h7.8a2 2 0 0 0 2-1.5L21 7H6"/>',
        s
      );
    },
    printer: function (s) {
      return svgIcon(
        '<path d="M6 9V3h12v6M6 18H4a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-2"/><rect x="6" y="14" width="12" height="7" rx="1"/>',
        s
      );
    },
    copy: function (s) {
      return svgIcon(
        '<rect x="9" y="9" width="11" height="11" rx="2"/><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/>',
        s
      );
    },
    trash: function (s) {
      return svgIcon('<path d="M3 6h18M8 6V4h8v2M6 6l1 14h10l1-14"/>', s);
    },
    close: function (s) {
      return svgIcon('<path d="M18 6 6 18M6 6l12 12"/>', s);
    },
    star: function (s) {
      return svgIcon(
        '<polygon points="12 2 15.1 8.3 22 9.3 17 14.1 18.2 21 12 17.7 5.8 21 7 14.1 2 9.3 8.9 8.3 12 2"/>',
        s
      );
    },
    logout: function (s) {
      return svgIcon('<path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4M16 17l5-5-5-5M21 12H9"/>', s);
    },
  };

  /* =========================================================
     STATE MANAGEMENT
     ========================================================= */
  function createDefaultState() {
    return {
      theme: localStorage.getItem(THEME_KEY) || 'dark',
      customer: null,
      remember: true,
      loginError: '',
      step: 1,
      maxStep: 1,
      selectedConsoleId: null,
      selectedSubModelId: null,
      storage: {
        internalEnabled: true,
        internalCapacityGb: 1000,
        externalEnabled: false,
        externalCapacityGb: 1000,
      },
      selectedGames: {}, // { [gameId]: { internal: boolean, external: boolean } }
      searchQuery: '',
      category: 'all',
      sortMode: 'popular',
      showSortSelect: false,
      activeModalGameId: null,
      modalShotIdx: 0,
      customerNote: '',
      submitting: false,
      confirmation: null,
      copiedReceipt: false,
    };
  }

  function loadState() {
    var base = createDefaultState();
    try {
      var raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        var parsed = JSON.parse(raw);
        if (parsed && typeof parsed === 'object') {
          Object.assign(base, parsed);
          base.storage = Object.assign(
            createDefaultState().storage,
            parsed.storage || {}
          );
          base.selectedGames = parsed.selectedGames || {};
          base.activeModalGameId = null;
          base.submitting = false;
          base.loginError = '';
        }
      }
    } catch (e) {
      // Ignore storage errors
    }
    return base;
  }

  var state = loadState();

  function saveState() {
    try {
      var copy = Object.assign({}, state, {
        activeModalGameId: null,
        submitting: false,
        loginError: '',
      });
      localStorage.setItem(STORAGE_KEY, JSON.stringify(copy));
      localStorage.setItem(THEME_KEY, state.theme);
    } catch (e) {
      // Ignore storage quota errors
    }
  }

  function applyTheme() {
    var root = document.documentElement;
    if (state.theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
    localStorage.setItem(THEME_KEY, state.theme);
  }

  /* =========================================================
     DERIVED SELECTORS & BUSINESS CALCULATIONS
     ========================================================= */
  function getSelectedConsole() {
    return (
      DATA.consoles.find(function (c) {
        return c.id === state.selectedConsoleId;
      }) || null
    );
  }

  function getSelectedSubModel() {
    var c = getSelectedConsole();
    if (!c) return null;
    return (
      (c.subModels || []).find(function (m) {
        return m.id === state.selectedSubModelId;
      }) || null
    );
  }

  function getCompatibleGames() {
    var sub = getSelectedSubModel();
    if (!sub) return [];
    return DATA.games.filter(function (g) {
      return Array.isArray(g.compatibleSubModels) && g.compatibleSubModels.indexOf(sub.id) !== -1;
    });
  }

  function pruneIncompatibleSelections() {
    var sub = getSelectedSubModel();
    if (!sub) {
      state.selectedGames = {};
      return;
    }
    var validIds = {};
    getCompatibleGames().forEach(function (g) {
      validIds[g.id] = true;
    });

    var next = {};
    Object.keys(state.selectedGames).forEach(function (gameId) {
      if (!validIds[gameId]) return;
      var entry = state.selectedGames[gameId] || {};
      var internal = Boolean(state.storage.internalEnabled && entry.internal);
      var external = Boolean(state.storage.externalEnabled && entry.external);
      if (internal || external) {
        next[gameId] = { internal: internal, external: external };
      }
    });
    state.selectedGames = next;
  }

  function getMetrics() {
    var sub = getSelectedSubModel();
    var gamesById = {};
    DATA.games.forEach(function (g) {
      gamesById[g.id] = g;
    });

    var internalGames = [];
    var externalGames = [];
    var internalUsedGb = 0;
    var externalUsedGb = 0;
    var uniqueCount = 0;

    Object.keys(state.selectedGames).forEach(function (id) {
      var game = gamesById[id];
      var sel = state.selectedGames[id];
      if (!game || !sel) return;
      if (sel.internal || sel.external) uniqueCount += 1;
      if (sel.internal && state.storage.internalEnabled) {
        internalGames.push(game);
        internalUsedGb += game.sizeGb;
      }
      if (sel.external && state.storage.externalEnabled) {
        externalGames.push(game);
        externalUsedGb += game.sizeGb;
      }
    });

    var internalCap = state.storage.internalEnabled ? Number(state.storage.internalCapacityGb) || 0 : 0;
    var externalCap = state.storage.externalEnabled ? Number(state.storage.externalCapacityGb) || 0 : 0;

    var internalOver = state.storage.internalEnabled && internalUsedGb > internalCap;
    var externalOver = state.storage.externalEnabled && externalUsedGb > externalCap;

    // Business rule: Internal fee is fixed package rate regardless of how many games installed on internal.
    // External fee is billed strictly per GB installed onto external HDD.
    var internalCost = state.storage.internalEnabled && sub ? Number(sub.internalFixedFee) || 0 : 0;
    var externalCost = state.storage.externalEnabled
      ? externalUsedGb * (Number(CONFIG.externalPricePerGb) || 1500)
      : 0;

    return {
      uniqueCount: uniqueCount,
      internalGames: internalGames,
      externalGames: externalGames,
      internalUsedGb: internalUsedGb,
      externalUsedGb: externalUsedGb,
      internalCapacityGb: internalCap,
      externalCapacityGb: externalCap,
      internalOver: internalOver,
      externalOver: externalOver,
      anyOverCapacity: internalOver || externalOver,
      internalCost: internalCost,
      externalCost: externalCost,
      totalCost: internalCost + externalCost,
      storageReady: Boolean(state.storage.internalEnabled || state.storage.externalEnabled),
    };
  }

  /* =========================================================
     LIVE ANIMATED CANVAS PARTICLES (LOGIN BACKDROP)
     ========================================================= */
  var canvasAnimId = null;

  function stopLiveCanvas() {
    if (canvasAnimId !== null) {
      cancelAnimationFrame(canvasAnimId);
      canvasAnimId = null;
    }
  }

  function startLiveCanvas() {
    stopLiveCanvas();
    var canvas = document.getElementById('live-bg-canvas');
    if (!canvas) return;
    if (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      return;
    }

    var ctx = canvas.getContext('2d');
    if (!ctx) return;

    function resize() {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
    }
    resize();

    var count = window.innerWidth < 640 ? 22 : 38;
    var particles = [];
    for (var i = 0; i < count; i++) {
      particles.push({
        x: Math.random() * canvas.width,
        y: Math.random() * canvas.height,
        vx: (Math.random() - 0.5) * 0.45,
        vy: (Math.random() - 0.5) * 0.45,
        r: Math.random() * 2 + 1,
        hue: Math.random() > 0.5 ? '139, 92, 246' : '56, 189, 248',
      });
    }

    function tick() {
      if (!document.body.contains(canvas) || state.customer) {
        stopLiveCanvas();
        return;
      }
      ctx.clearRect(0, 0, canvas.width, canvas.height);

      for (var i = 0; i < particles.length; i++) {
        var p = particles[i];
        p.x += p.vx;
        p.y += p.vy;
        if (p.x < 0 || p.x > canvas.width) p.vx *= -1;
        if (p.y < 0 || p.y > canvas.height) p.vy *= -1;

        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.fillStyle = 'rgba(' + p.hue + ', 0.72)';
        ctx.fill();

        for (var j = i + 1; j < particles.length; j++) {
          var q = particles[j];
          var dx = p.x - q.x;
          var dy = p.y - q.y;
          var dist = Math.sqrt(dx * dx + dy * dy);
          if (dist < 120) {
            ctx.beginPath();
            ctx.moveTo(p.x, p.y);
            ctx.lineTo(q.x, q.y);
            ctx.strokeStyle = 'rgba(' + p.hue + ', ' + (0.16 * (1 - dist / 120)).toFixed(3) + ')';
            ctx.lineWidth = 1;
            ctx.stroke();
          }
        }
      }

      canvasAnimId = requestAnimationFrame(tick);
    }

    tick();
  }

  /* =========================================================
     RENDERERS FOR STANDALONE SPA (/index.html)
     ========================================================= */
  function renderLoginView() {
    var root = document.getElementById('app-root');
    if (!root) return;

    var isDark = state.theme === 'dark';
    root.innerHTML =
      '<div class="login-screen">' +
      '  <div class="live-bg" aria-hidden="true">' +
      '    <img class="live-bg-img" src="' + esc(CONFIG.loginBackdropImage) + '" alt="" />' +
      '    <div class="live-bg-scrim"></div>' +
      '    <canvas id="live-bg-canvas" class="live-bg-canvas"></canvas>' +
      '  </div>' +
      '  <button type="button" class="login-theme-btn" data-action="toggle-theme">' +
      (isDark ? ICONS.sun(16) + '<span>حالت روشن</span>' : ICONS.moon(16) + '<span>حالت تیره</span>') +
      '  </button>' +
      '  <div class="glass-login-card">' +
      '    <div class="glass-login-glow"></div>' +
      '    <div class="login-brand-badge">' + ICONS.gamepad(28) + '</div>' +
      '    <h1 class="login-title">منوی دیجیتال ' + esc(CONFIG.brandName) + '</h1>' +
      '    <p class="login-subtitle">نام و شماره موبایل خود را وارد کنید تا لیست بازی‌ها بر اساس مدل کنسول شما آماده شود.</p>' +
      '    <form id="login-form" novalidate>' +
      '      <div class="form-field">' +
      '        <label class="form-label" for="login-username">نام کاربری یا نام مشتری</label>' +
      '        <div class="glass-input-wrap">' +
      '          <span class="glass-input-icon">' + ICONS.user(18) + '</span>' +
      '          <input id="login-username" name="username" class="glass-input" type="text" autocomplete="name" placeholder="مثلاً: علی محمدی" required />' +
      '        </div>' +
      '      </div>' +
      '      <div class="form-field">' +
      '        <label class="form-label" for="login-phone">شماره موبایل (۱۱ رقم)</label>' +
      '        <div class="glass-input-wrap">' +
      '          <span class="glass-input-icon">' + ICONS.phone(18) + '</span>' +
      '          <input id="login-phone" name="phone" class="glass-input" type="tel" dir="ltr" inputmode="numeric" maxlength="11" placeholder="09123456789" required />' +
      '        </div>' +
      '      </div>' +
      '      <div class="switch-row">' +
      '        <button type="button" id="remember-switch" class="toggle-switch" role="switch" aria-checked="' +
      (state.remember ? 'true' : 'false') +
      '" data-action="toggle-remember"><span class="toggle-switch-knob"></span></button>' +
      '        <span>ذخیره اطلاعات برای سفارش بعدی</span>' +
      '      </div>' +
      (state.loginError ? '<div class="login-error">' + esc(state.loginError) + '</div>' : '') +
      '      <button type="submit" class="login-submit-btn">' +
      '        <span>ورود به منوی انتخاب بازی</span>' +
      ICONS.arrowLeft(18) +
      '      </button>' +
      '    </form>' +
      '  </div>' +
      '  <div class="login-footer">' + esc(CONFIG.branchLabel) + ' · پشتیبانی: ' + esc(CONFIG.supportPhone) + '</div>' +
      '</div>';

    startLiveCanvas();
  }

  function renderUiverseCyberCard(opts) {
    var trackers = '';
    for (var i = 1; i <= 25; i++) {
      trackers += '<div class="cyber3d-tracker cyber3d-tr-' + i + '"></div>';
    }

    return (
      '<button type="button" class="cyber3d-container ' +
      (!opts.selected && opts.anySelected ? 'is-dimmed' : '') +
      '" data-action="' +
      esc(opts.action) +
      '" aria-pressed="' +
      (opts.selected ? 'true' : 'false') +
      '">' +
      '  <div class="cyber3d-canvas">' +
      trackers +
      '    <div class="cyber3d-card ' +
      (opts.selected ? 'is-selected' : '') +
      '">' +
      '      <div class="cyber3d-glowing-elements">' +
      '        <div class="cyber3d-glow-1"></div>' +
      '        <div class="cyber3d-glow-2"></div>' +
      '        <div class="cyber3d-glow-3"></div>' +
      '      </div>' +
      '      <div class="cyber3d-corner-elements"><span></span><span></span><span></span><span></span></div>' +
      '      <div class="cyber3d-scan-line"></div>' +
      '      <div class="cyber3d-card-content">' +
      '        <div>' +
      '          <div class="card-row-between">' +
      '            <div class="card-row-center">' +
      '              <div class="cyber3d-icon-box">' +
      opts.iconHtml +
      '              </div>' +
      '              <div>' +
      '                <span class="tag-badge ' +
      esc(opts.badgeClass) +
      '">' +
      esc(opts.badgeText) +
      '</span>' +
      '                <h3 class="cyber3d-title">' +
      esc(opts.title) +
      '</h3>' +
      '              </div>' +
      '            </div>' +
      '            <div class="cyber3d-check-circle">' +
      (opts.selected ? ICONS.check(18) : ICONS.plus(16)) +
      '            </div>' +
      '          </div>' +
      '          <p class="cyber3d-desc">' +
      esc(opts.description) +
      '</p>' +
      '        </div>' +
      '        <div class="cyber3d-footer-meta">' +
      '          <span class="price-highlight ' +
      (opts.isExternal ? 'is-sky' : '') +
      '">' +
      esc(opts.priceLabel) +
      '</span>' +
      '          <span class="tag-badge ' +
      (opts.selected ? 'is-emerald' : 'is-primary') +
      '">' +
      (opts.selected ? 'فعال در سفارش ✓' : 'کلیک برای انتخاب') +
      '</span>' +
      '        </div>' +
      '      </div>' +
      '    </div>' +
      '  </div>' +
      '</button>'
    );
  }

  function renderEarwigRadio(opts) {
    return (
      '<button type="button" class="earwig-poda ' +
      (opts.active ? 'is-active' : '') +
      '" data-action="' +
      esc(opts.action) +
      '" data-value="' +
      esc(opts.value) +
      '" aria-pressed="' +
      (opts.active ? 'true' : 'false') +
      '">' +
      '  <div class="earwig-glow"></div>' +
      '  <div class="earwig-darkBorderBg"></div>' +
      '  <div class="earwig-white"></div>' +
      '  <div class="earwig-border"></div>' +
      '  <div class="earwig-main">' +
      '    <div class="earwig-radio-surface">' +
      '      <div>' +
      '        <div style="font-size:13px;font-weight:800">' +
      esc(opts.label) +
      '</div>' +
      (opts.sub ? '<div class="muted-text" style="font-size:11px">' + esc(opts.sub) + '</div>' : '') +
      '      </div>' +
      '      <span class="earwig-radio-dot">' +
      (opts.active ? ICONS.check(14) : '') +
      '</span>' +
      '    </div>' +
      '  </div>' +
      '</button>'
    );
  }

  function renderStep1(consoleObj, subModel) {
    var cardsHtml = DATA.consoles
      .map(function (c) {
        var isSelected = c.id === state.selectedConsoleId;
        return (
          '<button type="button" class="console-card ' +
          (isSelected ? 'is-selected' : '') +
          '" data-action="select-console" data-id="' +
          esc(c.id) +
          '">' +
          '  <div class="console-media">' +
          '    <img src="' +
          esc(c.imageUrl) +
          '" alt="' +
          esc(c.name) +
          '" loading="lazy" />' +
          '    <div class="console-media-scrim"></div>' +
          '    <span class="console-check-badge">' +
          (isSelected ? ICONS.check(18) : ICONS.gamepad(18)) +
          '</span>' +
          '    <div class="console-media-title">' +
          '      <div>' +
          '        <span class="tag-badge is-dark">' +
          esc(c.popularNote) +
          '</span>' +
          '        <h3 style="margin:6px 0 0;font-size:18px;font-weight:800">' +
          esc(c.name) +
          '</h3>' +
          '      </div>' +
          '      <span class="font-display" style="font-size:12px;opacity:.85">' +
          esc(c.englishName) +
          '</span>' +
          '    </div>' +
          '  </div>' +
          '  <div class="console-body">' +
          '    <p style="margin:0;font-size:13px;color:var(--text-muted)">' +
          esc(c.description) +
          '</p>' +
          '    <div class="console-specs">' +
          '      <div class="spec-box"><div class="spec-box-label">خروجی تصویر</div><div class="spec-box-value font-display">' +
          esc(c.maxOutput) +
          '</div></div>' +
          '      <div class="spec-box"><div class="spec-box-label">ساختار حافظه</div><div class="spec-box-value">' +
          esc(c.storageLabel) +
          '</div></div>' +
          '    </div>' +
          '  </div>' +
          '</button>'
        );
      })
      .join('');

    var subModelPanel = '';
    if (consoleObj) {
      var subCards = (consoleObj.subModels || [])
        .map(function (m) {
          var isChosen = subModel && subModel.id === m.id;
          return (
            '<button type="button" class="submodel-card ' +
            (isChosen ? 'is-selected' : '') +
            '" data-action="select-submodel" data-id="' +
            esc(m.id) +
            '">' +
            '  <div>' +
            '    <div class="card-row-between">' +
            '      <span class="tag-badge ' +
            (isChosen ? 'is-emerald' : 'is-primary') +
            '">' +
            esc(m.badge) +
            '</span>' +
            (isChosen ? '<span class="tag-badge is-emerald">انتخاب شده ✓</span>' : '') +
            '    </div>' +
            '    <h4 style="margin:10px 0 4px;font-size:15px;font-weight:800">' +
            esc(m.name) +
            '</h4>' +
            '    <p style="margin:0;font-size:12px;color:var(--text-muted)">' +
            esc(m.description) +
            '</p>' +
            '  </div>' +
            '  <div class="cyber3d-footer-meta">' +
            '    <span class="muted-text">نرخ ثابت حافظه داخلی:</span>' +
            '    <span class="price-highlight">' +
            esc(formatToman(m.internalFixedFee)) +
            '</span>' +
            '  </div>' +
            '</button>'
          );
        })
        .join('');

      subModelPanel =
        '<div id="submodel-section" class="submodel-section">' +
        '  <div class="card-row-between" style="flex-wrap:wrap">' +
        '    <div>' +
        '      <span class="stage-kicker">' +
        ICONS.cpu(15) +
        '<span>انتخاب مدل دقیق ' +
        esc(consoleObj.name) +
        '</span></span>' +
        '      <h3 style="margin:4px 0 0;font-size:18px;font-weight:800">کدام نسخه از ' +
        esc(consoleObj.name) +
        ' را دارید؟</h3>' +
        '    </div>' +
        '    <span class="muted-text">فهرست بازی‌ها و نرخ ثابت داخلی بر اساس زیرمدل تنظیم می‌شود</span>' +
        '  </div>' +
        '  <div class="submodel-grid">' +
        subCards +
        '  </div>' +
        '</div>';
    }

    var miniHud =
      consoleObj && subModel
        ? '<div class="loadout-mini-hud">' +
          '  <img class="loadout-mini-img" src="' +
          esc(consoleObj.imageUrl) +
          '" alt="' +
          esc(consoleObj.name) +
          '" />' +
          '  <div>' +
          '    <div class="muted-text" style="font-size:11px">دستگاه فعال شما</div>' +
          '    <div style="font-size:13px;font-weight:800">' +
          esc(subModel.name) +
          '</div>' +
          '  </div>' +
          '  <span class="tag-badge is-emerald">آماده</span>' +
          '</div>'
        : '<div class="loadout-mini-hud"><span class="muted-text">ابتدا خانواده کنسول و سپس زیرمدل دقیق را انتخاب کنید</span></div>';

    return (
      '<section>' +
      '  <div class="stage-head">' +
      '    <div>' +
      '      <span class="stage-kicker">' +
      ICONS.gamepad(16) +
      '<span>مرحله ۱ از ۴ · انتخاب کنسول و مدل</span></span>' +
      '      <h1 class="stage-title">کنسول و زیرمدل خود را انتخاب کنید</h1>' +
      '      <p class="stage-desc">هر خانواده کنسول شامل زیرمدل‌های اختصاصی است؛ انتخاب مدل دقیق باعث فیلتر شدن بازی‌های کاملاً سازگار با دستگاه شما می‌شود.</p>' +
      '    </div>' +
      miniHud +
      '  </div>' +
      '  <div class="console-grid">' +
      cardsHtml +
      '  </div>' +
      subModelPanel +
      '  <div class="step-nav-footer">' +
      '    <span></span>' +
      '    <button type="button" class="btn-primary" data-action="go-step" data-step="2" ' +
      (subModel ? '' : 'disabled') +
      '>' +
      '      <span>ادامه و انتخاب نوع حافظه</span>' +
      ICONS.arrowLeft(18) +
      '    </button>' +
      '  </div>' +
      '</section>'
    );
  }

  function renderStep2(consoleObj, subModel, metrics) {
    if (!consoleObj || !subModel) {
      return renderStep1(null, null);
    }

    var anySelected = state.storage.internalEnabled || state.storage.externalEnabled;

    var internalCard = renderUiverseCyberCard({
      action: 'toggle-internal',
      selected: state.storage.internalEnabled,
      anySelected: anySelected,
      isExternal: false,
      iconHtml: ICONS.cpu(24),
      badgeClass: 'is-primary',
      badgeText: 'نرخ ثابت پکیج (مهم نیست چند بازی)',
      title: 'حافظه داخلی کنسول (' + subModel.name + ')',
      description:
        'هر تعداد بازی که در ظرفیت حافظه داخلی کنسول جا شود با یک نرخ ثابت نصب می‌شوند و هزینه جداگانه به ازای حجم محاسبه نمی‌شود.',
      priceLabel: 'نرخ ثابت: ' + formatToman(subModel.internalFixedFee),
    });

    var externalCard = renderUiverseCyberCard({
      action: 'toggle-external',
      selected: state.storage.externalEnabled,
      anySelected: anySelected,
      isExternal: true,
      iconHtml: ICONS.hardDrive(24),
      badgeClass: 'is-sky',
      badgeText: 'محاسبه بر حسب حجم بازی (گیگابایت)',
      title: 'هارد اکسترنال (USB 3.0)',
      description:
        'هزینه نصب روی هارد اکسترنال بر اساس جمع حجم بازی‌های انتخابی محاسبه می‌شود. می‌توانید همزمان با حافظه داخلی نیز فعال کنید.',
      priceLabel: 'هر گیگ: ' + formatToman(CONFIG.externalPricePerGb),
    });

    var capacityPanels = '';
    if (state.storage.internalEnabled) {
      var intRadios = (subModel.capacitiesGb || [500, 1000])
        .map(function (cap) {
          return renderEarwigRadio({
            action: 'set-internal-cap',
            value: cap,
            active: Number(state.storage.internalCapacityGb) === Number(cap),
            label: formatCapacity(cap),
            sub: 'نرخ ثابت: ' + formatToman(subModel.internalFixedFee),
          });
        })
        .join('');

      capacityPanels +=
        '<div class="panel-card">' +
        '  <div class="card-row-between" style="flex-wrap:wrap">' +
        '    <div>' +
        '      <span class="tag-badge is-primary">ظرفیت حافظه داخلی کنسول</span>' +
        '      <h3 style="margin:6px 0 0;font-size:16px;font-weight:800">ظرفیت آزاد کنسول ' +
        esc(subModel.name) +
        ' چقدر است؟</h3>' +
        '    </div>' +
        '    <span class="tag-badge is-emerald">نرخ ثابت: ' +
        esc(formatToman(subModel.internalFixedFee)) +
        '</span>' +
        '  </div>' +
        '  <div class="capacity-radio-grid">' +
        intRadios +
        '  </div>' +
        '</div>';
    }

    if (state.storage.externalEnabled) {
      var extRadios = (CONFIG.externalCapacitiesGb || [500, 1000, 2000, 4000])
        .map(function (cap) {
          return renderEarwigRadio({
            action: 'set-external-cap',
            value: cap,
            active: Number(state.storage.externalCapacityGb) === Number(cap),
            label: formatCapacity(cap),
            sub: formatToman(CONFIG.externalPricePerGb) + ' / گیگ',
          });
        })
        .join('');

      capacityPanels +=
        '<div class="panel-card">' +
        '  <div class="card-row-between" style="flex-wrap:wrap">' +
        '    <div>' +
        '      <span class="tag-badge is-sky">ظرفیت هارد اکسترنال</span>' +
        '      <h3 style="margin:6px 0 0;font-size:16px;font-weight:800">ظرفیت آزاد هارد اکسترنال را انتخاب کنید</h3>' +
        '    </div>' +
        '    <span class="tag-badge is-sky">تعرفه: ' +
        esc(formatToman(CONFIG.externalPricePerGb)) +
        ' به ازای هر GB</span>' +
        '  </div>' +
        '  <div class="capacity-radio-grid">' +
        extRadios +
        '  </div>' +
        '</div>';
    }

    var warningHtml = !metrics.storageReady
      ? '<div class="alert-banner is-error">لطفاً حداقل یکی از گزینه‌های «حافظه داخلی کنسول» یا «هارد اکسترنال» را انتخاب کنید.</div>'
      : '';

    return (
      '<section>' +
      '  <div class="stage-head">' +
      '    <div>' +
      '      <span class="stage-kicker">' +
      ICONS.hardDrive(16) +
      '<span>مرحله ۲ از ۴ · انتخاب نوع حافظه و ظرفیت</span></span>' +
      '      <h1 class="stage-title">حافظه داخلی، هارد اکسترنال یا هر دو؟</h1>' +
      '      <p class="stage-desc">می‌توانید فقط یکی یا همزمان هر دو حافظه را انتخاب کنید و برای هرکدام ظرفیت مجزا تعیین نمایید. انتخاب بیش از یک گزینه کاملاً مجاز است.</p>' +
      '    </div>' +
      '    <div class="loadout-mini-hud">' +
      '      <div>' +
      '        <div class="muted-text" style="font-size:11px">وضعیت انتخاب فعلی</div>' +
      '        <div style="font-size:13px;font-weight:800">' +
      (state.storage.internalEnabled && state.storage.externalEnabled
        ? 'هر دو حافظه (داخلی + اکسترنال)'
        : state.storage.internalEnabled
        ? 'فقط حافظه داخلی کنسول'
        : state.storage.externalEnabled
        ? 'فقط هارد اکسترنال'
        : 'حافظه‌ای انتخاب نشده') +
      '        </div>' +
      '      </div>' +
      '    </div>' +
      '  </div>' +
      '  <div class="storage-grid">' +
      internalCard +
      externalCard +
      '  </div>' +
      warningHtml +
      '  <div class="capacity-panels-grid">' +
      capacityPanels +
      '  </div>' +
      '  <div class="step-nav-footer">' +
      '    <button type="button" class="btn-secondary" data-action="go-step" data-step="1">' +
      ICONS.arrowRight(18) +
      '      <span>بازگشت به انتخاب کنسول</span>' +
      '    </button>' +
      '    <button type="button" class="btn-primary" data-action="go-step" data-step="3" ' +
      (metrics.storageReady ? '' : 'disabled') +
      '>' +
      '      <span>ورود به فهرست بازی‌های ' +
      esc(subModel.name) +
      '</span>' +
      ICONS.arrowLeft(18) +
      '    </button>' +
      '  </div>' +
      '</section>'
    );
  }

  function renderStep3(consoleObj, subModel, metrics) {
    if (!consoleObj || !subModel) return renderStep1(null, null);

    var compatible = getCompatibleGames();
    var q = normalizeDigits(state.searchQuery).toLowerCase();

    var filtered = compatible.filter(function (g) {
      var catOk = state.category === 'all' || g.category === state.category;
      if (!catOk) return false;
      if (!q) return true;
      return (
        g.title.toLowerCase().indexOf(q) !== -1 ||
        g.persianTitle.toLowerCase().indexOf(q) !== -1 ||
        g.studio.toLowerCase().indexOf(q) !== -1 ||
        g.categoryLabel.toLowerCase().indexOf(q) !== -1
      );
    });

    filtered.sort(function (a, b) {
      if (state.sortMode === 'size-asc') return a.sizeGb - b.sizeGb;
      if (state.sortMode === 'size-desc') return b.sizeGb - a.sizeGb;
      if (state.sortMode === 'rating') return b.metacritic - a.metacritic;
      return (b.featured ? 1 : 0) - (a.featured ? 1 : 0) || b.rating - a.rating;
    });

    // Dual meters
    var bothEnabled = state.storage.internalEnabled && state.storage.externalEnabled;
    var metersHtml = '';
    if (state.storage.internalEnabled) {
      var pctInt = metrics.internalCapacityGb
        ? Math.min(100, Math.round((metrics.internalUsedGb / metrics.internalCapacityGb) * 100))
        : 0;
      var clsInt = metrics.internalOver ? 'is-over' : pctInt >= 85 ? 'is-warn' : '';
      metersHtml +=
        '<div class="meter-card ' +
        (metrics.internalOver ? 'is-over' : '') +
        '">' +
        '  <div class="card-row-between">' +
        '    <div class="card-row-center">' +
        ICONS.cpu(18) +
        '      <strong>حافظه داخلی کنسول (نرخ ثابت: ' +
        esc(formatToman(metrics.internalCost)) +
        ')</strong>' +
        '    </div>' +
        '    <span class="font-mono-num" style="font-size:12px;font-weight:800">' +
        esc(toPersianDigits(metrics.internalUsedGb)) +
        ' / ' +
        esc(toPersianDigits(metrics.internalCapacityGb)) +
        ' GB (' +
        esc(toPersianDigits(metrics.internalGames.length)) +
        ' بازی)</span>' +
        '  </div>' +
        '  <div class="meter-bar-track"><div class="meter-bar-fill ' +
        clsInt +
        '" style="width:' +
        pctInt +
        '%"></div></div>' +
        (metrics.internalOver
          ? '<div style="margin-top:6px;font-size:11px;font-weight:700;color:var(--rose)">ظرفیت حافظه داخلی پر شده است! یک بازی را حذف یا به هارد منتقل کنید.</div>'
          : '') +
        '</div>';
    }

    if (state.storage.externalEnabled) {
      var pctExt = metrics.externalCapacityGb
        ? Math.min(100, Math.round((metrics.externalUsedGb / metrics.externalCapacityGb) * 100))
        : 0;
      var clsExt = metrics.externalOver ? 'is-over' : pctExt >= 85 ? 'is-warn' : 'is-external';
      metersHtml +=
        '<div class="meter-card ' +
        (metrics.externalOver ? 'is-over' : '') +
        '">' +
        '  <div class="card-row-between">' +
        '    <div class="card-row-center">' +
        ICONS.hardDrive(18) +
        '      <strong>هارد اکسترنال (جمع حجمی: ' +
        esc(formatToman(metrics.externalCost)) +
        ')</strong>' +
        '    </div>' +
        '    <span class="font-mono-num" style="font-size:12px;font-weight:800">' +
        esc(toPersianDigits(metrics.externalUsedGb)) +
        ' / ' +
        esc(toPersianDigits(metrics.externalCapacityGb)) +
        ' GB (' +
        esc(toPersianDigits(metrics.externalGames.length)) +
        ' بازی)</span>' +
        '  </div>' +
        '  <div class="meter-bar-track"><div class="meter-bar-fill ' +
        clsExt +
        '" style="width:' +
        pctExt +
        '%"></div></div>' +
        (metrics.externalOver
          ? '<div style="margin-top:6px;font-size:11px;font-weight:700;color:var(--rose)">ظرفیت هارد اکسترنال از حد مجاز بیشتر است!</div>'
          : '') +
        '</div>';
    }

    var catTabsHtml = DATA.categories
      .map(function (cat) {
        return (
          '<button type="button" class="cat-tab ' +
          (state.category === cat.id ? 'is-active' : '') +
          '" data-action="set-category" data-category="' +
          esc(cat.id) +
          '">' +
          esc(cat.label) +
          '</button>'
        );
      })
      .join('');

    var gamesHtml = '';
    if (filtered.length === 0) {
      gamesHtml =
        '<div class="empty-state">' +
        '  <h3 style="margin:0 0 6px;font-size:16px;font-weight:800">بازی سازگاری با این فیلتر پیدا نشد</h3>' +
        '  <p class="muted-text" style="margin:0 0 16px">عبارت جست‌وجو یا دسته‌بندی را تغییر دهید.</p>' +
        '  <button type="button" class="btn-secondary" data-action="reset-filters">نمایش همه بازی‌های ' +
        esc(subModel.name) +
        '</button>' +
        '</div>';
    } else {
      gamesHtml =
        '<div class="games-grid">' +
        filtered
          .map(function (g) {
            var sel = state.selectedGames[g.id] || { internal: false, external: false };
            var isSelected = Boolean(
              (state.storage.internalEnabled && sel.internal) ||
                (state.storage.externalEnabled && sel.external)
            );
            var priceHint = bothEnabled
              ? 'داخلی: ثابت | هارد: ' + formatToman(g.sizeGb * CONFIG.externalPricePerGb)
              : state.storage.internalEnabled
              ? 'شامل پکیج ثابت داخلی'
              : 'نرخ روی هارد: ' + formatToman(g.sizeGb * CONFIG.externalPricePerGb);

            var targetBar = '';
            if (bothEnabled) {
              targetBar =
                '<div class="target-switcher">' +
                '  <button type="button" class="target-chip ' +
                (sel.internal ? 'is-active-internal' : '') +
                '" data-action="toggle-game-target" data-id="' +
                esc(g.id) +
                '" data-target="internal">' +
                (sel.internal ? '✓ روی کنسول (داخلی)' : '+ نصب روی کنسول') +
                '  </button>' +
                '  <button type="button" class="target-chip ' +
                (sel.external ? 'is-active-external' : '') +
                '" data-action="toggle-game-target" data-id="' +
                esc(g.id) +
                '" data-target="external">' +
                (sel.external ? '✓ روی هارد اکسترنال' : '+ نصب روی هارد') +
                '  </button>' +
                '</div>';
            }

            return (
              '<article class="game-card theme-' +
              esc(g.theme) +
              ' ' +
              (isSelected ? 'is-selected' : '') +
              '">' +
              '  <div>' +
              '    <div class="game-cover-wrap" data-action="open-modal" data-id="' +
              esc(g.id) +
              '">' +
              '      <img src="' +
              esc(g.coverImage) +
              '" alt="' +
              esc(g.persianTitle) +
              '" loading="lazy" />' +
              '      <div class="game-cover-overlay">' +
              '        <span class="tag-badge is-dark">' +
              esc(g.categoryLabel) +
              '</span>' +
              '        <span class="tag-badge is-dark font-mono-num">' +
              esc(toPersianDigits(g.sizeGb)) +
              ' GB</span>' +
              '      </div>' +
              '    </div>' +
              '    <div class="card-row-between">' +
              '      <div>' +
              '        <h3 class="game-title">' +
              esc(g.persianTitle) +
              '</h3>' +
              '        <p class="game-eng-title">' +
              esc(g.title) +
              '</p>' +
              '      </div>' +
              '      <span class="tag-badge is-amber">' +
              ICONS.star(13) +
              '<span>' +
              esc(toPersianDigits(g.metacritic)) +
              '</span></span>' +
              '    </div>' +
              '    <p class="game-desc">' +
              esc(g.shortDescription) +
              '</p>' +
              '  </div>' +
              '  <div>' +
              '    <div class="card-row-between" style="margin-top:12px;font-size:11.5px">' +
              '      <span class="muted-text">' +
              esc(g.players) +
              '</span>' +
              '      <strong style="color:var(--primary)">' +
              esc(priceHint) +
              '</strong>' +
              '    </div>' +
              targetBar +
              '    <div class="game-actions">' +
              '      <button type="button" class="game-select-btn ' +
              (isSelected ? 'is-selected' : '') +
              '" data-action="toggle-game-quick" data-id="' +
              esc(g.id) +
              '">' +
              (isSelected
                ? ICONS.check(16) + '<span>در لیست سفارش</span>'
                : ICONS.plus(16) + '<span>انتخاب بازی</span>') +
              '      </button>' +
              '      <button type="button" class="game-info-btn" data-action="open-modal" data-id="' +
              esc(g.id) +
              '">' +
              ICONS.info(16) +
              '<span>جزئیات</span>' +
              '      </button>' +
              '    </div>' +
              '  </div>' +
              '</article>'
            );
          })
          .join('') +
        '</div>';
    }

    return (
      '<section>' +
      '  <div class="stage-head">' +
      '    <div>' +
      '      <span class="stage-kicker">' +
      ICONS.gamepad(16) +
      '<span>مرحله ۳ از ۴ · کاتالوگ فیلترشده برای ' +
      esc(subModel.name) +
      '</span></span>' +
      '      <h1 class="stage-title">انتخاب بازی‌های سازگار و محل نصب</h1>' +
      '      <p class="stage-desc">' +
      esc(toPersianDigits(compatible.length)) +
      ' بازی تاییدشده برای ' +
      esc(subModel.name) +
      ' نمایش داده شده است. بازی‌های ناسازگار با این کنسول مخفی شده‌اند.</p>' +
      '    </div>' +
      '    <div class="loadout-mini-hud">' +
      '      <div>' +
      '        <div class="muted-text" style="font-size:11px">مجموع مبلغ فعلی</div>' +
      '        <div class="price-highlight">' +
      esc(formatToman(metrics.totalCost)) +
      '</div>' +
      '      </div>' +
      '    </div>' +
      '  </div>' +
      '  <div class="dual-meters-grid ' +
      (bothEnabled ? 'has-two' : '') +
      '">' +
      metersHtml +
      '  </div>' +
      '  <div class="panel-card search-toolbar">' +
      '    <div class="search-row">' +
      '      <div class="earwig-poda" style="flex:1">' +
      '        <div class="earwig-glow"></div>' +
      '        <div class="earwig-darkBorderBg"></div>' +
      '        <div class="earwig-white"></div>' +
      '        <div class="earwig-border"></div>' +
      '        <div class="earwig-main">' +
      '          <input id="game-search-input" class="earwig-input" type="search" placeholder="جست‌وجوی نام بازی، ژانر یا استودیو..." value="' +
      esc(state.searchQuery) +
      '" />' +
      '          <span class="earwig-search-icon">' +
      ICONS.search(18) +
      '</span>' +
      '          <div class="earwig-pink-mask"></div>' +
      '          <button type="button" class="earwig-filter-icon" title="تغییر مرتب‌سازی" data-action="toggle-sort-box">' +
      ICONS.filter(18) +
      '          </button>' +
      '        </div>' +
      '      </div>' +
      (state.showSortSelect
        ? '<select id="game-sort-select" class="sort-select">' +
          '  <option value="popular" ' +
          (state.sortMode === 'popular' ? 'selected' : '') +
          '>محبوب‌ترین‌ها</option>' +
          '  <option value="rating" ' +
          (state.sortMode === 'rating' ? 'selected' : '') +
          '>بالاترین متاکریتیک</option>' +
          '  <option value="size-asc" ' +
          (state.sortMode === 'size-asc' ? 'selected' : '') +
          '>کمترین حجم</option>' +
          '  <option value="size-desc" ' +
          (state.sortMode === 'size-desc' ? 'selected' : '') +
          '>بیشترین حجم</option>' +
          '</select>'
        : '') +
      '    </div>' +
      '    <div class="category-tabs">' +
      catTabsHtml +
      '    </div>' +
      '  </div>' +
      gamesHtml +
      '  <div class="step-nav-footer">' +
      '    <button type="button" class="btn-secondary" data-action="go-step" data-step="2">' +
      ICONS.arrowRight(18) +
      '      <span>ویرایش نوع حافظه و ظرفیت</span>' +
      '    </button>' +
      '    <button type="button" class="btn-primary" data-action="go-step" data-step="4" ' +
      (metrics.uniqueCount === 0 || metrics.anyOverCapacity ? 'disabled' : '') +
      '>' +
      '      <span>بازبینی نهایی و ارسال به صندوق (' +
      esc(toPersianDigits(metrics.uniqueCount)) +
      ' بازی)</span>' +
      ICONS.arrowLeft(18) +
      '    </button>' +
      '  </div>' +
      '</section>'
    );
  }

  function buildQrMatrix(seedStr) {
    var html = '';
    var hash = 0;
    for (var i = 0; i < seedStr.length; i++) {
      hash = (hash * 31 + seedStr.charCodeAt(i)) >>> 0;
    }
    for (var r = 0; r < 7; r++) {
      for (var c = 0; c < 7; c++) {
        var corner = (r < 2 && c < 2) || (r < 2 && c > 4) || (r > 4 && c < 2);
        var bit = ((hash >> ((r * 7 + c) % 24)) & 1) === 1;
        html += '<span class="qr-cell ' + (corner || bit ? '' : 'is-empty') + '"></span>';
      }
    }
    return html;
  }

  function renderStep4(consoleObj, subModel, metrics) {
    if (!consoleObj || !subModel) return renderStep1(null, null);

    if (state.confirmation) {
      var conf = state.confirmation;
      return (
        '<section>' +
        '  <div class="ticket-card">' +
        '    <div class="ticket-header">' +
        '      <div>' +
        '        <span class="tag-badge is-emerald">سفارش با موفقیت به صندوق ارسال شد ✓</span>' +
        '        <h1 style="margin:8px 0 4px;font-size:22px;font-weight:900">قبض سفارش ' +
        esc(CONFIG.brandName) +
        '</h1>' +
        '        <p class="muted-text" style="margin:0">لطفاً کد سفارش یا این صفحه را به صندوقدار نمایش دهید.</p>' +
        '      </div>' +
        '      <div class="qr-grid" aria-hidden="true">' +
        buildQrMatrix(conf.orderCode) +
        '      </div>' +
        '    </div>' +
        '    <div class="ticket-meta-grid">' +
        '      <div class="spec-box"><div class="spec-box-label">کد پیگیری</div><div class="spec-box-value font-mono-num">' +
        esc(conf.orderCode) +
        '</div></div>' +
        '      <div class="spec-box"><div class="spec-box-label">شماره نوبت</div><div class="spec-box-value">' +
        esc(toPersianDigits(conf.queueNumber)) +
        '</div></div>' +
        '      <div class="spec-box"><div class="spec-box-label">کنسول و مدل</div><div class="spec-box-value">' +
        esc(conf.subModelName) +
        '</div></div>' +
        '      <div class="spec-box"><div class="spec-box-label">زمان تقریبی نصب</div><div class="spec-box-value">~ ' +
        esc(toPersianDigits(conf.estimatedMinutes)) +
        ' دقیقه</div></div>' +
        '    </div>' +
        '    <div class="panel-card" style="background:var(--surface-muted)">' +
        '      <div class="summary-line"><span>نام مشتری و تماس</span><strong>' +
        esc(conf.customerName) +
        ' · ' +
        esc(toPersianDigits(conf.customerPhone)) +
        '</strong></div>' +
        (conf.internalCount > 0
          ? '<div class="summary-line"><span>نصب روی حافظه داخلی (' +
            esc(toPersianDigits(conf.internalCount)) +
            ' بازی · ' +
            esc(toPersianDigits(conf.internalUsedGb)) +
            ' GB) — نرخ ثابت</span><strong>' +
            esc(formatToman(conf.internalCost)) +
            '</strong></div>'
          : '') +
        (conf.externalCount > 0
          ? '<div class="summary-line"><span>نصب روی هارد اکسترنال (' +
            esc(toPersianDigits(conf.externalCount)) +
            ' بازی · ' +
            esc(toPersianDigits(conf.externalUsedGb)) +
            ' GB) — نرخ حجمی</span><strong>' +
            esc(formatToman(conf.externalCost)) +
            '</strong></div>'
          : '') +
        '      <div class="summary-total"><span>جمع کل قابل پرداخت در صندوق</span><span class="price-highlight">' +
        esc(formatToman(conf.totalCost)) +
        '</span></div>' +
        '    </div>' +
        '    <div class="ticket-actions no-print">' +
        '      <button type="button" class="btn-primary" data-action="print-ticket">' +
        ICONS.printer(17) +
        '<span>چاپ رسید</span></button>' +
        '      <button type="button" class="btn-secondary" data-action="copy-ticket">' +
        ICONS.copy(17) +
        '<span>' +
        (state.copiedReceipt ? 'کپی شد ✓' : 'کپی خلاصه برای واتساپ / صندوق') +
        '</span></button>' +
        '      <button type="button" class="btn-secondary" data-action="new-order">سفارش جدید</button>' +
        '    </div>' +
        '  </div>' +
        '</section>'
      );
    }

    function renderTargetList(gamesList, targetType) {
      if (gamesList.length === 0) {
        return '<div class="muted-text" style="padding:12px 0">هنوز بازی‌ای برای این حافظه انتخاب نشده است.</div>';
      }
      return (
        '<div class="checkout-items-list">' +
        gamesList
          .map(function (g) {
            return (
              '<div class="checkout-item-row">' +
              '  <div class="card-row-center">' +
              '    <img class="checkout-item-thumb" src="' +
              esc(g.coverImage) +
              '" alt="' +
              esc(g.persianTitle) +
              '" />' +
              '    <div>' +
              '      <div style="font-size:13px;font-weight:800">' +
              esc(g.persianTitle) +
              '</div>' +
              '      <div class="muted-text font-mono-num">' +
              esc(toPersianDigits(g.sizeGb)) +
              ' GB · ' +
              (targetType === 'internal'
                ? 'شامل پکیج ثابت داخلی'
                : formatToman(g.sizeGb * CONFIG.externalPricePerGb)) +
              '</div>' +
              '    </div>' +
              '  </div>' +
              '  <button type="button" class="btn-remove-sm" data-action="remove-game-target" data-id="' +
              esc(g.id) +
              '" data-target="' +
              esc(targetType) +
              '">حذف</button>' +
              '</div>'
            );
          })
          .join('') +
        '</div>'
      );
    }

    var splitPanels = '';
    if (state.storage.internalEnabled) {
      splitPanels +=
        '<div class="panel-card" style="margin-bottom:16px">' +
        '  <h3 class="checkout-section-title">' +
        '    <span>حافظه داخلی کنسول (' +
        esc(subModel.name) +
        ')</span>' +
        '    <span class="tag-badge is-primary">نرخ ثابت: ' +
        esc(formatToman(metrics.internalCost)) +
        '</span>' +
        '  </h3>' +
        renderTargetList(metrics.internalGames, 'internal') +
        '</div>';
    }
    if (state.storage.externalEnabled) {
      splitPanels +=
        '<div class="panel-card" style="margin-bottom:16px">' +
        '  <h3 class="checkout-section-title">' +
        '    <span>هارد اکسترنال USB 3.0</span>' +
        '    <span class="tag-badge is-sky">نرخ حجمی: ' +
        esc(formatToman(metrics.externalCost)) +
        '</span>' +
        '  </h3>' +
        renderTargetList(metrics.externalGames, 'external') +
        '</div>';
    }

    return (
      '<section>' +
      '  <div class="stage-head">' +
      '    <div>' +
      '      <span class="stage-kicker">' +
      ICONS.cart(16) +
      '<span>مرحله ۴ از ۴ · پیش‌فاکتور تفکیک‌شده و ارسال به صندوق</span></span>' +
      '      <h1 class="stage-title">بازبینی نهایی لیست نصب بازی</h1>' +
      '      <p class="stage-desc">جزئیات نصب روی حافظه داخلی (نرخ ثابت) و هارد اکسترنال (نرخ حجمی) به‌صورت جداگانه نمایش داده شده است.</p>' +
      '    </div>' +
      '  </div>' +
      '  <div class="checkout-grid">' +
      '    <div>' +
      splitPanels +
      '      <div class="panel-card">' +
      '        <label for="customer-note" style="display:block;font-size:13px;font-weight:800;margin-bottom:8px">توضیحات برای تکنسین یا صندوق (اختیاری)</label>' +
      '        <textarea id="customer-note" class="note-textarea" placeholder="مثلاً: آپدیت آخرین نسخه بازی فوتبال یا تنظیم دسته دوم...">' +
      esc(state.customerNote) +
      '</textarea>' +
      '      </div>' +
      '    </div>' +
      '    <aside class="panel-card">' +
      '      <h3 class="checkout-section-title"><span>خلاصه مالی سفارش</span></h3>' +
      '      <div class="summary-line"><span>کنسول انتخابی</span><strong>' +
      esc(subModel.name) +
      '</strong></div>' +
      (state.storage.internalEnabled
        ? '<div class="summary-line"><span>پکیج ثابت حافظه داخلی (' +
          esc(toPersianDigits(metrics.internalGames.length)) +
          ' بازی · ' +
          esc(toPersianDigits(metrics.internalUsedGb)) +
          ' GB)</span><strong>' +
          esc(formatToman(metrics.internalCost)) +
          '</strong></div>'
        : '') +
      (state.storage.externalEnabled
        ? '<div class="summary-line"><span>هارد اکسترنال (' +
          esc(toPersianDigits(metrics.externalUsedGb)) +
          ' GB × ' +
          esc(toPersianDigits(CONFIG.externalPricePerGb)) +
          ')</span><strong>' +
          esc(formatToman(metrics.externalCost)) +
          '</strong></div>'
        : '') +
      '      <div class="summary-total"><span>جمع کل قابل پرداخت</span><span class="price-highlight">' +
      esc(formatToman(metrics.totalCost)) +
      '</span></div>' +
      (metrics.anyOverCapacity
        ? '<div class="alert-banner is-error">حجم انتخابی از ظرفیت یکی از حافظه‌ها بیشتر است. لطفاً به مرحله قبل برگردید.</div>'
        : '') +
      '      <button type="button" class="btn-success" style="width:100%;margin-top:16px" data-action="submit-order" ' +
      (metrics.uniqueCount === 0 || metrics.anyOverCapacity || state.submitting ? 'disabled' : '') +
      '>' +
      ICONS.check(18) +
      '        <span>' +
      (state.submitting ? 'در حال ثبت سفارش...' : 'ارسال نهایی سفارش به صندوق') +
      '</span>' +
      '      </button>' +
      '      <button type="button" class="btn-secondary" style="width:100%;margin-top:10px" data-action="go-step" data-step="3">' +
      ICONS.arrowRight(17) +
      '        <span>بازگشت و تغییر بازی‌ها</span>' +
      '      </button>' +
      '    </aside>' +
      '  </div>' +
      '</section>'
    );
  }

  function renderModal() {
    if (!state.activeModalGameId) return '';
    var game = DATA.games.find(function (g) {
      return g.id === state.activeModalGameId;
    });
    if (!game) return '';

    var shots = game.screenshots && game.screenshots.length ? game.screenshots : [{ url: game.coverImage, caption: game.persianTitle }];
    var activeShot = shots[state.modalShotIdx] || shots[0];
    var sel = state.selectedGames[game.id] || { internal: false, external: false };
    var both = state.storage.internalEnabled && state.storage.externalEnabled;

    var thumbsHtml = shots
      .map(function (sh, idx) {
        return (
          '<button type="button" class="modal-thumb-btn ' +
          (idx === state.modalShotIdx ? 'is-active' : '') +
          '" data-action="set-modal-shot" data-index="' +
          idx +
          '"><img src="' +
          esc(sh.url) +
          '" alt="" /></button>'
        );
      })
      .join('');

    var highlightsHtml = (game.highlights || [])
      .map(function (h) {
        return '<span class="tag-badge is-primary">' + esc(h) + '</span>';
      })
      .join('');

    var actionButtons = '';
    if (both) {
      actionButtons =
        '<div style="display:flex;flex-wrap:wrap;gap:8px">' +
        '  <button type="button" class="' +
        (sel.internal ? 'btn-success' : 'btn-secondary') +
        '" data-action="toggle-game-target" data-id="' +
        esc(game.id) +
        '" data-target="internal">' +
        (sel.internal ? '✓ نصب روی کنسول (داخلی)' : '+ افزودن به کنسول') +
        '  </button>' +
        '  <button type="button" class="' +
        (sel.external ? 'btn-primary' : 'btn-secondary') +
        '" data-action="toggle-game-target" data-id="' +
        esc(game.id) +
        '" data-target="external">' +
        (sel.external ? '✓ نصب روی هارد اکسترنال' : '+ افزودن به هارد') +
        '  </button>' +
        '</div>';
    } else {
      var isAdded = Boolean(
        (state.storage.internalEnabled && sel.internal) ||
          (state.storage.externalEnabled && sel.external)
      );
      actionButtons =
        '<button type="button" class="' +
        (isAdded ? 'btn-success' : 'btn-primary') +
        '" data-action="toggle-game-quick" data-id="' +
        esc(game.id) +
        '">' +
        (isAdded ? 'حذف از لیست سفارش' : 'افزودن به لیست سفارش') +
        '</button>';
    }

    return (
      '<div class="modal-backdrop" data-action="close-modal-backdrop">' +
      '  <div class="modal-sheet" role="dialog" aria-modal="true" aria-label="' +
      esc(game.persianTitle) +
      '">' +
      '    <button type="button" class="modal-close-btn" aria-label="بستن" data-action="close-modal">' +
      ICONS.close(20) +
      '    </button>' +
      '    <div class="modal-hero">' +
      '      <img src="' +
      esc(activeShot.url) +
      '" alt="' +
      esc(game.persianTitle) +
      '" />' +
      '      <div class="modal-hero-scrim">' +
      '        <span class="tag-badge is-dark" style="align-self:flex-start">' +
      esc(game.categoryLabel) +
      ' · ' +
      esc(game.studio) +
      '</span>' +
      '        <h2 style="margin:8px 0 2px;font-size:22px;font-weight:900">' +
      esc(game.persianTitle) +
      '</h2>' +
      '        <div style="font-size:12px;opacity:.85">' +
      esc(activeShot.caption || game.title) +
      '</div>' +
      '      </div>' +
      '    </div>' +
      '    <div class="modal-body">' +
      '      <div class="modal-thumbs">' +
      thumbsHtml +
      '      </div>' +
      '      <p style="margin:0;font-size:13.5px;line-height:1.8;color:var(--text)">' +
      esc(game.fullDescription) +
      '</p>' +
      '      <div class="modal-highlights">' +
      highlightsHtml +
      '      </div>' +
      '      <div class="modal-footer-actions">' +
      '        <div>' +
      '          <div class="muted-text">حجم فایل نصبی: <strong class="font-mono-num">' +
      esc(toPersianDigits(game.sizeGb)) +
      ' GB</strong> · امتیاز متاکریتیک: <strong>' +
      esc(toPersianDigits(game.metacritic)) +
      '</strong></div>' +
      '        </div>' +
      actionButtons +
      '      </div>' +
      '    </div>' +
      '  </div>' +
      '</div>'
    );
  }

  function renderAppShell() {
    var root = document.getElementById('app-root');
    if (!root) return;

    stopLiveCanvas();

    var consoleObj = getSelectedConsole();
    var subModel = getSelectedSubModel();
    var metrics = getMetrics();
    var isDark = state.theme === 'dark';

    var stepsMeta = [
      { id: 1, label: '۱. کنسول و مدل' },
      { id: 2, label: '۲. نوع و ظرفیت حافظه' },
      { id: 3, label: '۳. انتخاب بازی‌ها' },
      { id: 4, label: '۴. صندوق و پیش‌فاکتور' },
    ];

    var navLinks = stepsMeta
      .map(function (st) {
        return (
          '<button type="button" class="nav-step-link ' +
          (state.step === st.id ? 'is-active' : '') +
          '" data-action="go-step" data-step="' +
          st.id +
          '" ' +
          (st.id > state.maxStep ? 'disabled' : '') +
          '>' +
          esc(st.label) +
          '</button>'
        );
      })
      .join('');

    var mobileChips = stepsMeta
      .map(function (st) {
        return (
          '<button type="button" class="mobile-step-chip ' +
          (state.step === st.id ? 'is-active' : '') +
          '" data-action="go-step" data-step="' +
          st.id +
          '" ' +
          (st.id > state.maxStep ? 'disabled' : '') +
          '>' +
          esc(st.label) +
          '</button>'
        );
      })
      .join('');

    var stepContent = '';
    if (state.step === 1) stepContent = renderStep1(consoleObj, subModel);
    else if (state.step === 2) stepContent = renderStep2(consoleObj, subModel, metrics);
    else if (state.step === 3) stepContent = renderStep3(consoleObj, subModel, metrics);
    else stepContent = renderStep4(consoleObj, subModel, metrics);

    var missionPct = state.confirmation ? 100 : state.step * 25;

    root.innerHTML =
      '<div class="app-shell">' +
      '  <header class="top-header no-print">' +
      '    <div class="container-max top-header-inner">' +
      '      <button type="button" class="brand-wordmark font-display" data-action="go-step" data-step="1">' +
      esc(CONFIG.brandName) +
      ' <span style="color:var(--primary)">MENU</span>' +
      '      </button>' +
      '      <nav class="header-nav" aria-label="مراحل سفارش">' +
      navLinks +
      '      </nav>' +
      '      <button type="button" class="header-cart-btn" data-action="go-cart">' +
      ICONS.cart(16) +
      '        <span>سبد (' +
      esc(toPersianDigits(metrics.uniqueCount)) +
      ')</span>' +
      '      </button>' +
      '    </div>' +
      '  </header>' +
      '  <div class="mobile-step-strip no-print">' +
      mobileChips +
      '  </div>' +
      '  <div class="hud-toolbar no-print">' +
      '    <div class="container-max hud-toolbar-inner">' +
      '      <div class="hud-customer-meta">' +
      '        <span class="hud-customer-name">' +
      ICONS.user(14) +
      '<span>' +
      esc(state.customer.username) +
      '</span></span>' +
      '        <span class="font-mono-num">(' +
      esc(toPersianDigits(state.customer.phone)) +
      ')</span>' +
      (subModel ? '<span>· ' + esc(subModel.name) + '</span>' : '') +
      '      </div>' +
      '      <div class="hud-controls">' +
      '        <div class="mission-meter">' +
      '          <span class="mission-meter-label">پیشرفت ' +
      esc(toPersianDigits(missionPct)) +
      '%</span>' +
      '          <div class="mission-meter-track"><div class="mission-meter-fill" style="width:' +
      missionPct +
      '%"></div></div>' +
      '        </div>' +
      '        <button type="button" class="toolbar-btn" data-action="toggle-theme">' +
      (isDark ? ICONS.sun(15) + '<span>روشن</span>' : ICONS.moon(15) + '<span>تیره</span>') +
      '        </button>' +
      '        <button type="button" class="toolbar-btn" data-action="logout">' +
      ICONS.logout(15) +
      '<span>خروج</span>' +
      '        </button>' +
      '      </div>' +
      '    </div>' +
      '  </div>' +
      '  <main class="main-content container-max">' +
      stepContent +
      '  </main>' +
      '  <footer class="app-footer no-print">' +
      esc(CONFIG.brandName) +
      ' · ' +
      esc(CONFIG.branchLabel) +
      ' · <a href="/gameland-django-templates.zip" download="gameland-django-templates.zip" style="color:var(--primary);font-weight:700;text-decoration:none">دانلود فایل‌های خام Django MVT (.zip)</a></footer>' +
      '</div>' +
      renderModal();
  }

  function render() {
    applyTheme();
    if (document.body.dataset.djangoMode === 'mvt') {
      initDjangoMvtBindings();
      return;
    }
    if (!state.customer) {
      renderLoginView();
    } else {
      renderAppShell();
    }
  }

  /* =========================================================
     DJANGO MVT MULTI-PAGE BINDINGS (WHEN USED IN /templates/*.html)
     ========================================================= */
  function initDjangoMvtBindings() {
    if (document.getElementById('live-bg-canvas')) {
      startLiveCanvas();
    }
    // Wire theme toggles & capacity radio visual state on Django MVT templates
    document.querySelectorAll('[data-django-radio]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        var group = btn.getAttribute('data-django-radio');
        var val = btn.getAttribute('data-value');
        var targetInput = document.getElementById(group);
        if (targetInput) targetInput.value = val || '';
        document
          .querySelectorAll('[data-django-radio="' + group + '"]')
          .forEach(function (other) {
            other.classList.toggle('is-active', other === btn);
          });
      });
    });
  }

  /* =========================================================
     SPA INTERACTION & FORM HANDLERS
     ========================================================= */
  function goToStep(targetStep) {
    var s = Number(targetStep);
    if (!s || s < 1 || s > 4) return;
    if (s > state.maxStep) return;
    state.step = s;
    saveState();
    render();
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  function submitOrderToCashier() {
    var consoleObj = getSelectedConsole();
    var subModel = getSelectedSubModel();
    var metrics = getMetrics();
    if (!consoleObj || !subModel || metrics.uniqueCount === 0 || metrics.anyOverCapacity) return;

    state.submitting = true;
    render();

    var payload = {
      customer: state.customer,
      console_id: consoleObj.id,
      submodel_id: subModel.id,
      storage: state.storage,
      internal_games: metrics.internalGames.map(function (g) {
        return g.id;
      }),
      external_games: metrics.externalGames.map(function (g) {
        return g.id;
      }),
      note: state.customerNote,
    };

    var endpoint = window.GAMELAND_CONFIG && window.GAMELAND_CONFIG.orderEndpoint;
    var finalize = function (serverResp) {
      var code =
        (serverResp && serverResp.order_code) ||
        'GL-' + Math.floor(10000 + Math.random() * 89999);
      var queue =
        (serverResp && serverResp.queue_number) ||
        Math.floor(10 + Math.random() * 85);
      var totalGb = metrics.internalUsedGb + metrics.externalUsedGb;
      var eta = Math.max(15, Math.round(totalGb * 0.25));

      state.submitting = false;
      state.confirmation = {
        orderCode: code,
        queueNumber: queue,
        estimatedMinutes: eta,
        customerName: state.customer.username,
        customerPhone: state.customer.phone,
        subModelName: subModel.name,
        internalCount: metrics.internalGames.length,
        externalCount: metrics.externalGames.length,
        internalUsedGb: metrics.internalUsedGb,
        externalUsedGb: metrics.externalUsedGb,
        internalCost: metrics.internalCost,
        externalCost: metrics.externalCost,
        totalCost: metrics.totalCost,
      };
      saveState();
      render();
      window.scrollTo({ top: 0, behavior: 'smooth' });
    };

    if (endpoint) {
      var headers = { 'Content-Type': 'application/json' };
      var csrfToken = window.GAMELAND_CONFIG && window.GAMELAND_CONFIG.csrfToken;
      if (csrfToken) {
        headers['X-CSRFToken'] = csrfToken;
      }
      fetch(endpoint, {
        method: 'POST',
        headers: headers,
        body: JSON.stringify(payload),
      })
        .then(function (r) {
          return r.ok ? r.json() : null;
        })
        .then(finalize)
        .catch(function () {
          finalize(null);
        });
    } else {
      setTimeout(function () {
        finalize(null);
      }, 450);
    }
  }

  document.addEventListener('click', function (e) {
    var actionEl = e.target.closest('[data-action]');
    if (!actionEl) return;

    var action = actionEl.getAttribute('data-action');
    var subModel = getSelectedSubModel();

    if (action === 'toggle-theme') {
      state.theme = state.theme === 'dark' ? 'light' : 'dark';
      saveState();
      applyTheme();
      if (document.body.dataset.djangoMode !== 'mvt') render();
      return;
    }

    if (action === 'toggle-remember') {
      state.remember = !state.remember;
      actionEl.setAttribute('aria-checked', state.remember ? 'true' : 'false');
      return;
    }

    if (action === 'logout') {
      localStorage.removeItem(STORAGE_KEY);
      state = createDefaultState();
      render();
      return;
    }

    if (action === 'go-step') {
      var target = Number(actionEl.getAttribute('data-step'));
      if (target === 2 && !subModel) return;
      if (target === 3 && !getMetrics().storageReady) return;
      if (target === 4 && (getMetrics().uniqueCount === 0 || getMetrics().anyOverCapacity)) return;
      state.maxStep = Math.max(state.maxStep, target);
      goToStep(target);
      return;
    }

    if (action === 'go-cart') {
      var m = getMetrics();
      if (m.uniqueCount > 0 && state.maxStep >= 3 && !m.anyOverCapacity) {
        state.maxStep = 4;
        goToStep(4);
      } else if (state.maxStep >= 3) {
        goToStep(3);
      }
      return;
    }

    if (action === 'select-console') {
      var cId = actionEl.getAttribute('data-id');
      var cObj = DATA.consoles.find(function (c) {
        return c.id === cId;
      });
      if (!cObj) return;
      state.selectedConsoleId = cObj.id;
      var firstSub = (cObj.subModels || [])[0] || null;
      state.selectedSubModelId = firstSub ? firstSub.id : null;
      if (firstSub) {
        state.storage.internalCapacityGb = firstSub.defaultCapacityGb;
        state.maxStep = Math.max(state.maxStep, 2);
      }
      pruneIncompatibleSelections();
      saveState();
      render();
      var drawer = document.getElementById('submodel-section');
      if (drawer) drawer.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
      return;
    }

    if (action === 'select-submodel') {
      var smId = actionEl.getAttribute('data-id');
      var parent = getSelectedConsole();
      if (!parent) return;
      var found = (parent.subModels || []).find(function (m) {
        return m.id === smId;
      });
      if (!found) return;
      state.selectedSubModelId = found.id;
      state.storage.internalCapacityGb = found.defaultCapacityGb;
      state.maxStep = Math.max(state.maxStep, 2);
      pruneIncompatibleSelections();
      saveState();
      render();
      return;
    }

    if (action === 'toggle-internal') {
      state.storage.internalEnabled = !state.storage.internalEnabled;
      pruneIncompatibleSelections();
      if (getMetrics().storageReady) state.maxStep = Math.max(state.maxStep, 3);
      saveState();
      render();
      return;
    }

    if (action === 'toggle-external') {
      state.storage.externalEnabled = !state.storage.externalEnabled;
      pruneIncompatibleSelections();
      if (getMetrics().storageReady) state.maxStep = Math.max(state.maxStep, 3);
      saveState();
      render();
      return;
    }

    if (action === 'set-internal-cap') {
      state.storage.internalCapacityGb = Number(actionEl.getAttribute('data-value')) || 500;
      saveState();
      render();
      return;
    }

    if (action === 'set-external-cap') {
      state.storage.externalCapacityGb = Number(actionEl.getAttribute('data-value')) || 1000;
      saveState();
      render();
      return;
    }

    if (action === 'set-category') {
      state.category = actionEl.getAttribute('data-category') || 'all';
      saveState();
      render();
      return;
    }

    if (action === 'toggle-sort-box') {
      state.showSortSelect = !state.showSortSelect;
      render();
      return;
    }

    if (action === 'reset-filters') {
      state.searchQuery = '';
      state.category = 'all';
      render();
      return;
    }

    if (action === 'toggle-game-quick') {
      var gId = actionEl.getAttribute('data-id');
      if (!gId) return;
      var cur = state.selectedGames[gId] || { internal: false, external: false };
      var currentlyActive = Boolean(
        (state.storage.internalEnabled && cur.internal) ||
          (state.storage.externalEnabled && cur.external)
      );
      if (currentlyActive) {
        delete state.selectedGames[gId];
      } else {
        state.selectedGames[gId] = {
          internal: Boolean(state.storage.internalEnabled),
          external: Boolean(!state.storage.internalEnabled && state.storage.externalEnabled),
        };
      }
      if (getMetrics().uniqueCount > 0 && !getMetrics().anyOverCapacity) {
        state.maxStep = Math.max(state.maxStep, 4);
      }
      saveState();
      render();
      return;
    }

    if (action === 'toggle-game-target') {
      var tgId = actionEl.getAttribute('data-id');
      var target = actionEl.getAttribute('data-target');
      if (!tgId || !target) return;
      var entry = Object.assign({ internal: false, external: false }, state.selectedGames[tgId] || {});
      entry[target] = !entry[target];
      if (!entry.internal && !entry.external) {
        delete state.selectedGames[tgId];
      } else {
        state.selectedGames[tgId] = entry;
      }
      if (getMetrics().uniqueCount > 0 && !getMetrics().anyOverCapacity) {
        state.maxStep = Math.max(state.maxStep, 4);
      }
      saveState();
      render();
      return;
    }

    if (action === 'remove-game-target') {
      var rgId = actionEl.getAttribute('data-id');
      var rTarget = actionEl.getAttribute('data-target');
      if (!rgId || !rTarget || !state.selectedGames[rgId]) return;
      state.selectedGames[rgId][rTarget] = false;
      if (!state.selectedGames[rgId].internal && !state.selectedGames[rgId].external) {
        delete state.selectedGames[rgId];
      }
      saveState();
      render();
      return;
    }

    if (action === 'open-modal') {
      state.activeModalGameId = actionEl.getAttribute('data-id');
      state.modalShotIdx = 0;
      render();
      return;
    }

    if (action === 'close-modal') {
      state.activeModalGameId = null;
      render();
      return;
    }

    if (action === 'close-modal-backdrop' && e.target === actionEl) {
      state.activeModalGameId = null;
      render();
      return;
    }

    if (action === 'set-modal-shot') {
      state.modalShotIdx = Number(actionEl.getAttribute('data-index')) || 0;
      render();
      return;
    }

    if (action === 'submit-order') {
      submitOrderToCashier();
      return;
    }

    if (action === 'print-ticket') {
      window.print();
      return;
    }

    if (action === 'copy-ticket' && state.confirmation) {
      var c = state.confirmation;
      var text =
        'سفارش گیم‌لند | کد: ' +
        c.orderCode +
        ' | نوبت: ' +
        c.queueNumber +
        '\nمشتری: ' +
        c.customerName +
        ' (' +
        c.customerPhone +
        ')\nکنسول: ' +
        c.subModelName +
        '\nداخلی: ' +
        c.internalCount +
        ' بازی (' +
        formatToman(c.internalCost) +
        ')\nهارد اکسترنال: ' +
        c.externalCount +
        ' بازی / ' +
        c.externalUsedGb +
        ' GB (' +
        formatToman(c.externalCost) +
        ')\nجمع کل: ' +
        formatToman(c.totalCost);
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(text).then(function () {
          state.copiedReceipt = true;
          render();
        });
      }
      return;
    }

    if (action === 'new-order') {
      var keepCustomer = state.customer;
      var keepTheme = state.theme;
      state = createDefaultState();
      state.customer = keepCustomer;
      state.theme = keepTheme;
      saveState();
      render();
    }
  });

  document.addEventListener('submit', function (e) {
    var form = e.target;
    if (!form || form.id !== 'login-form') return;
    if (document.body.dataset.djangoMode === 'mvt') return;
    e.preventDefault();

    var userEl = document.getElementById('login-username');
    var phoneEl = document.getElementById('login-phone');
    var username = (userEl ? userEl.value : '').trim();
    var phone = normalizeDigits(phoneEl ? phoneEl.value : '');

    if (username.length < 2) {
      state.loginError = 'لطفاً نام یا نام کاربری معتبر (حداقل ۲ حرف) وارد کنید.';
      render();
      return;
    }
    if (!/^09\d{9}$/.test(phone)) {
      state.loginError = 'شماره موبایل باید ۱۱ رقم و با ۰۹ شروع شود (مثلاً 09123456789).';
      render();
      return;
    }

    state.loginError = '';
    state.customer = { username: username, phone: phone };
    state.step = 1;
    state.maxStep = Math.max(state.maxStep, 1);
    saveState();
    render();
  });

  document.addEventListener('input', function (e) {
    var el = e.target;
    if (!el) return;
    if (el.id === 'game-search-input') {
      var cursorPos = el.selectionStart;
      state.searchQuery = el.value;
      saveState();
      render();
      var fresh = document.getElementById('game-search-input');
      if (fresh) {
        fresh.focus();
        try {
          fresh.setSelectionRange(cursorPos, cursorPos);
        } catch (err) {
          // Ignore
        }
      }
    } else if (el.id === 'customer-note') {
      state.customerNote = el.value;
      saveState();
    }
  });

  document.addEventListener('change', function (e) {
    var el = e.target;
    if (el && el.id === 'game-sort-select') {
      state.sortMode = el.value;
      render();
    }
  });

  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && state.activeModalGameId) {
      state.activeModalGameId = null;
      render();
    }
  });

  window.addEventListener('resize', function () {
    if (document.getElementById('live-bg-canvas')) {
      startLiveCanvas();
    }
  });

  // Boot
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', render);
  } else {
    render();
  }
})();
