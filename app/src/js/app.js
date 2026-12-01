/* app.js — C0：路由、view 注册、槽位、modal、toast、事件 */
(function () {
  'use strict';

  /* 尽早加载本地存档：items.js 等后续模块可能在 App.start 前写 Store，先 load 才不会用默认空状态覆盖进度。 */
  if (window.Store && Store.load) Store.load();

  var ROUTES = [
    { name: 'home', pattern: '/home', title: '首页' },
    { name: 'roam', pattern: '/roam', title: '自由漫游' },
    { name: 'bank', pattern: '/bank', title: '题库' },
    { name: 'question', pattern: '/q/:id', title: '题目' },
    { name: 'kp', pattern: '/kp', title: '知识点' },
    { name: 'kpDetail', pattern: '/kp/:code', title: '知识点详情' },
    { name: 'plan', pattern: '/plan', title: '30 天计划' },
    { name: 'me', pattern: '/me', title: '我的' },
    { name: 'teach', pattern: '/teach/:code', title: '教学' },
    { name: 'mistakes', pattern: '/mistakes', title: '错题本' },
    { name: 'teachStep', pattern: '/teach-step/:code', title: '例题教学' },
    { name: 'run', pattern: '/run', title: '无尽模式' },
    { name: 'honor', pattern: '/honor', title: '荣誉' },
    { name: 'account', pattern: '/account', title: '账号与同步' }
  ];

  var NAV = [
    { name: 'home', label: '首页' },
    { name: 'plan', label: '计划' },
    { name: 'run', label: '无尽模式' },
    { name: 'roam', label: '自由漫游' },
    { name: 'me', label: '我的' }
  ];

  var NAV_GROUP = {
    question: 'bank',
    kpDetail: 'kp',
    teach: 'kp',
    mistakes: 'me',
    account: 'me',
    honor: 'me',
    run: 'me'
  };

  var views = {};
  var listeners = {};
  var topbarActions = [];
  var homeShortcuts = [];
  var questionActions = [];
  var fabs = [];
  var routeSubs = [];
  var modalCloseHandlers = [];
  var activeView = null;
  var booted = false;

  function $(sel) { return document.querySelector(sel); }

  function escapeHtml(s) {
    return String(s === null || s === undefined ? '' : s)
      .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;').replace(/'/g, '&#39;');
  }

  function pad2(n) { return String(n).padStart(2, '0'); }

  function todayISO() {
    var d = new Date();
    return d.getFullYear() + '-' + pad2(d.getMonth() + 1) + '-' + pad2(d.getDate());
  }

  var WEEK = ['周日', '周一', '周二', '周三', '周四', '周五', '周六'];

  function fmtDate(iso) {
    if (!iso) return '';
    var m = /^(\d{4})-(\d{2})-(\d{2})/.exec(String(iso));
    if (!m) return String(iso);
    var d = new Date(Number(m[1]), Number(m[2]) - 1, Number(m[3]));
    var y = Number(m[1]) === new Date().getFullYear() ? '' : m[1] + '年';
    return y + Number(m[2]) + '月' + Number(m[3]) + '日 ' + WEEK[d.getDay()];
  }

  /* ---------- 路由解析 ---------- */

  function decodeSafe(s) {
    try { return decodeURIComponent(s); } catch (e) { return s; }
  }

  function splitHash() {
    var raw = String(location.hash || '');
    if (raw.charAt(0) === '#') raw = raw.slice(1);
    if (!raw || raw.charAt(0) !== '/') raw = '/home';
    var qi = raw.indexOf('?');
    var path = qi >= 0 ? raw.slice(0, qi) : raw;
    var queryStr = qi >= 0 ? raw.slice(qi + 1) : '';
    var query = {};
    queryStr.split('&').forEach(function (kv) {
      if (!kv) return;
      var i = kv.indexOf('=');
      var k = i < 0 ? kv : kv.slice(0, i);
      var v = i < 0 ? '' : kv.slice(i + 1);
      query[decodeSafe(k)] = decodeSafe(v.replace(/\+/g, ' '));
    });
    return { path: path, query: query, hash: '#' + raw };
  }

  function matchRoute(path) {
    var segs = path.split('/').filter(function (s) { return s !== ''; });
    for (var i = 0; i < ROUTES.length; i++) {
      var ps = ROUTES[i].pattern.split('/').filter(function (s) { return s !== ''; });
      if (ps.length !== segs.length) continue;
      var params = {};
      var ok = true;
      for (var j = 0; j < ps.length; j++) {
        if (ps[j].charAt(0) === ':') params[ps[j].slice(1)] = decodeSafe(segs[j]);
        else if (ps[j] !== segs[j]) { ok = false; break; }
      }
      if (ok) return { route: ROUTES[i], params: params };
    }
    return null;
  }

  function currentRoute() {
    var p = splitHash();
    var m = matchRoute(p.path);
    if (!m) return { name: 'unknown', params: {}, query: p.query, hash: p.hash, path: p.path };
    return { name: m.route.name, params: m.params, query: p.query, hash: p.hash, path: p.path };
  }

  function findRoute(name) {
    var found = null;
    ROUTES.forEach(function (r) { if (r.name === name) found = r; });
    return found;
  }

  function href(name, params) {
    var route = findRoute(name) || ROUTES[0];
    var p = params || {};
    var path = route.pattern;
    path = path.replace(':id', encodeURIComponent(p.id == null ? '' : p.id));
    path = path.replace(':code', encodeURIComponent(p.code == null ? '' : p.code));
    var q = p.query || p.queries;
    var qs = '';
    if (q && typeof q === 'object') {
      var parts = [];
      Object.keys(q).forEach(function (k) {
        if (q[k] === undefined || q[k] === null || q[k] === '') return;
        parts.push(encodeURIComponent(k) + '=' + encodeURIComponent(q[k]));
      });
      if (parts.length) qs = '?' + parts.join('&');
    }
    return '#' + path + qs;
  }

  function navigate(name, params) {
    var target = href(name, params);
    if (location.hash === target) render();
    else location.hash = target;
  }

  /* ---------- 槽位 ---------- */

  function byOrder(a, b) { return (a.order || 100) - (b.order || 100); }

  function makeButton(label, cls, onClick) {
    var b = document.createElement('button');
    b.type = 'button';
    b.className = cls;
    b.textContent = label;
    b.addEventListener('click', function () { fire(onClick, currentRoute()); });
    return b;
  }

  function renderTopbar(route) {
    var titleEl = $('#topbar-title');
    var actionsEl = $('#topbar-actions');
    if (!titleEl || !actionsEl) return;
    var meta = findRoute(route.name);
    var view = views[route.name];
    titleEl.textContent = (view && view.title) ? view.title : (meta ? meta.title : '铁路备考');
    actionsEl.innerHTML = '';
    topbarActions.slice().sort(byOrder).forEach(function (a) {
      var b = makeButton(a.label, 'btn', a.onClick);
      if (a.title) b.title = a.title;
      actionsEl.appendChild(b);
    });
  }

  function renderHomeShortcuts(route) {
    var el = $('#home-shortcuts');
    if (!el) return;
    el.innerHTML = '';
    var list = route.name === 'home' ? homeShortcuts.slice().sort(byOrder) : [];
    el.classList.toggle('hidden', !list.length);
    list.forEach(function (s) {
      var b = document.createElement('button');
      b.type = 'button';
      b.className = 'home-shortcut';
      var l = document.createElement('span');
      l.className = 'sc-label';
      l.textContent = s.label;
      b.appendChild(l);
      if (s.desc) {
        var d = document.createElement('span');
        d.className = 'sc-desc';
        d.textContent = s.desc;
        b.appendChild(d);
      }
      b.addEventListener('click', function () { fire(s.onClick, route); });
      el.appendChild(b);
    });
  }

  function renderFabs(route) {
    var el = $('#fab-slot');
    if (!el) return;
    el.innerHTML = '';
    fabs.slice().sort(byOrder).forEach(function (f) {
      var show = true;
      if (typeof f.when === 'function') {
        try { show = !!f.when(route); } catch (e) { show = false; }
      }
      if (show) el.appendChild(makeButton(f.label, 'fab', f.onClick));
    });
  }

  function renderNav(route) {
    var nav = $('#bottom-nav');
    if (!nav) return;
    if (!nav.childElementCount) {
      NAV.forEach(function (n) {
        var b = document.createElement('button');
        b.type = 'button';
        b.className = 'bottom-nav-item';
        b.dataset.navName = n.name;
        b.textContent = n.label;
        b.addEventListener('click', function () { navigate(n.name); });
        nav.appendChild(b);
      });
    }
    var activeName = NAV_GROUP[route.name] || route.name;
    if (['bank', 'kp', 'kpDetail', 'teach', 'question'].indexOf(route.name) >= 0) activeName = 'roam';
    Array.prototype.forEach.call(nav.children, function (b) {
      b.classList.toggle('active', b.dataset.navName === activeName);
    });
  }

  function refreshSlots() {
    var route = currentRoute();
    renderTopbar(route);
    renderHomeShortcuts(route);
    renderFabs(route);
    renderNav(route);
  }

  /* ---------- 视图切换 ---------- */

  function placeholderHtml(route) {
    return '<div class="card stub-card">' +
      '<div class="card-title">建设中</div>' +
      '<div class="muted">这个模块还没接上（view：' + escapeHtml(route.name) + '）。</div>' +
      '</div>';
  }

  function renderViewError(root, e) {
    console.error('[App] 视图渲染失败', e);
    root.innerHTML = '<div class="card"><div class="card-title">页面出错了</div>' +
      '<div class="muted">' + escapeHtml(e && e.message ? e.message : String(e)) + '</div></div>';
  }

  function render() {
    var route = currentRoute();
    if (activeView && typeof activeView.destroy === 'function') {
      try { activeView.destroy(); } catch (e) { console.warn('[App] destroy 出错', e); }
    }
    var root = $('#view-root');
    if (!root) return;
    root.innerHTML = '';
    renderTopbar(route);
    renderHomeShortcuts(route);
    renderFabs(route);
    renderNav(route);

    var view = views[route.name];
    activeView = view || null;
    if (!view || typeof view.render !== 'function') {
      root.innerHTML = placeholderHtml(route);
    } else {
      try {
        var r = view.render(root, route.params, route);
        if (r && typeof r.then === 'function') r.catch(function (e) { renderViewError(root, e); });
      } catch (e) {
        renderViewError(root, e);
      }
    }
    window.scrollTo(0, 0);
    emit('routeChanged', route);
    routeSubs.forEach(function (cb) {
      try { cb(route); } catch (e) { console.warn('[App] onRouteChange 出错', e); }
    });
  }

  /* ---------- 注册 API ---------- */

  function addTo(list, item) {
    var it = item || {};
    list.push(it);
    if (booted) refreshSlots();
    return function () {
      var i = list.indexOf(it);
      if (i >= 0) list.splice(i, 1);
      if (booted) refreshSlots();
    };
  }

  function fire(fn, arg) {
    if (typeof fn !== 'function') return;
    try { fn(arg); } catch (e) { console.warn('[App] 回调出错', e); }
  }

  /* ---------- modal / toast ---------- */

  function closeModal() {
    var root = $('#modal-root');
    if (root) root.innerHTML = '';
    document.removeEventListener('keydown', onModalKey);
    var handlers = modalCloseHandlers.slice();
    modalCloseHandlers.length = 0;
    handlers.forEach(function (h) { try { h(); } catch (e) {} });
  }

  function onModalKey(e) {
    if (e.key === 'Escape') {
      e.preventDefault();
      closeModal();
    }
  }

  function openModal(opts) {
    var o = opts || {};
    var root = $('#modal-root');
    if (!root) return null;
    closeModal();
    root.innerHTML = '';

    var backdrop = document.createElement('div');
    backdrop.className = 'modal-backdrop';
    var box = document.createElement('div');
    box.className = 'modal';
    box.setAttribute('role', 'dialog');
    box.setAttribute('aria-modal', 'true');

    if (o.title) {
      var h = document.createElement('h2');
      h.className = 'modal-title';
      h.textContent = o.title;
      box.appendChild(h);
    }

    var body = document.createElement('div');
    body.className = 'modal-body';
    if (o.content instanceof HTMLElement) body.appendChild(o.content);
    else body.innerHTML = String(o.content || '');
    box.appendChild(body);

    var actions = Array.isArray(o.actions) ? o.actions : [];
    if (actions.length) {
      var bar = document.createElement('div');
      bar.className = 'modal-actions';
      actions.forEach(function (a) {
        var b = document.createElement('button');
        b.type = 'button';
        b.className = 'btn ' + (a.primary ? 'btn-primary' : 'btn-ghost');
        b.textContent = a.label;
        b.addEventListener('click', function () {
          var keep = false;
          if (typeof a.onClick === 'function') keep = a.onClick() === true;
          if (!keep) closeModal();
        });
        bar.appendChild(b);
      });
      box.appendChild(bar);
    }

    backdrop.appendChild(box);
    backdrop.addEventListener('click', function (e) {
      if (e.target === backdrop && o.persistent !== true) closeModal();
    });
    root.appendChild(backdrop);
    document.addEventListener('keydown', onModalKey);
    var focusable = box.querySelector('.btn-primary') || box.querySelector('.btn');
    if (focusable) focusable.focus();
    return { close: closeModal, el: box };
  }

  function confirmModal(message) {
    return new Promise(function (resolve) {
      var settled = false;
      function done(v) {
        if (settled) return;
        settled = true;
        resolve(v);
      }
      openModal({
        title: '请确认',
        content: '<div>' + escapeHtml(message) + '</div>',
        actions: [
          { label: '取消', onClick: function () { done(false); } },
          { label: '确定', primary: true, onClick: function () { done(true); } }
        ]
      });
      // 必须在 openModal 之后登记：openModal 会先结算上一个弹窗的关闭回调
      modalCloseHandlers.push(function () { done(false); });
    });
  }

  function toast(msg, type) {
    var root = $('#toast-root');
    if (!root) return;
    var el = document.createElement('div');
    el.className = 'toast' + (type === 'ok' ? ' ok' : type === 'err' ? ' err' : '');
    el.textContent = String(msg === undefined || msg === null ? '' : msg);
    root.appendChild(el);
    while (root.childElementCount > 3) root.removeChild(root.firstChild);
    setTimeout(function () {
      if (el.parentNode) el.parentNode.removeChild(el);
    }, type === 'err' ? 3600 : 2200);
  }

  /* ---------- 主题（深色可选） ---------- */

  var THEME_KEYS = ['--bg', '--card', '--text', '--muted', '--primary', '--primary-soft', '--line',
    '--ok', '--ok-soft', '--bad', '--bad-soft', '--warn', '--warn-soft', '--shadow'];

  var THEME_DARK = {
    '--bg': '#12171f', '--card': '#1b222c', '--text': '#e6ebf2', '--muted': '#93a0b4',
    '--primary': '#4d82c9', '--primary-soft': '#22303f', '--line': '#2b3441',
    '--ok': '#3fa06d', '--ok-soft': '#1c3025', '--bad': '#e0616f', '--bad-soft': '#332024',
    '--warn': '#d69a3f', '--warn-soft': '#332a1c', '--shadow': '0 1px 3px rgba(0,0,0,.5)'
  };

  function applyTheme(mode) {
    var root = document.documentElement;
    THEME_KEYS.forEach(function (k) { root.style.removeProperty(k); });
    if (mode !== 'dark') return;
    Object.keys(THEME_DARK).forEach(function (k) { root.style.setProperty(k, THEME_DARK[k]); });
  }

  function currentTheme() {
    var s = window.Store && Store.get ? Store.get() : null;
    return (s && s.settings && s.settings.theme) || 'light';
  }

  /* ---------- 事件 ---------- */

  function on(name, cb) {
    (listeners[name] || (listeners[name] = [])).push(cb);
    return function () {
      var list = listeners[name];
      var i = list.indexOf(cb);
      if (i >= 0) list.splice(i, 1);
    };
  }

  function emit(name, payload) {
    var list = listeners[name];
    if (!list) return;
    list.slice().forEach(function (cb) {
      try { cb(payload); } catch (e) { console.warn('[App] 监听器出错 ' + name, e); }
    });
  }

  function registerServiceWorker() {
    if (!('serviceWorker' in navigator)) return;
    var secure = location.protocol === 'https:' ||
      location.hostname === 'localhost' || location.hostname === '127.0.0.1';
    if (!secure) return;

    /* updateViaCache:'none' 让浏览器每次都回源取 sw.js，不受 HTTP 缓存影响。
       否则发布新版本后用户可能长期跑旧代码，强刷也未必生效。 */
    navigator.serviceWorker.register('sw.js', { updateViaCache: 'none' }).then(function (reg) {
      try { reg.update().catch(function () {}); } catch (e) {}

      function notifyUpdate() {
        if (document.getElementById('app-update-tip')) return;
        var bar = document.createElement('div');
        bar.id = 'app-update-tip';
        bar.textContent = '有新版本，点此刷新';
        bar.style.cssText = 'position:fixed;left:12px;right:12px;bottom:76px;z-index:9999;' +
          'padding:11px 14px;border-radius:12px;background:#1b3a6b;color:#fff;font-size:13px;' +
          'text-align:center;cursor:pointer;box-shadow:0 6px 20px rgba(15,23,36,.28)';
        bar.addEventListener('click', function () { location.reload(); });
        document.body.appendChild(bar);
      }

      /* 只有"已装过旧版"才提示；首次安装不打扰 */
      if (reg.waiting && navigator.serviceWorker.controller) notifyUpdate();
      reg.addEventListener('updatefound', function () {
        var sw = reg.installing;
        if (!sw) return;
        sw.addEventListener('statechange', function () {
          if (sw.state === 'installed' && navigator.serviceWorker.controller) notifyUpdate();
        });
      });
    }).catch(function (e) {
      console.info('[App] service worker 未注册：' + (e && e.message));
    });

    /* sw.js 用了 skipWaiting + clients.claim，新版本会立刻接管，
       waiting 状态转瞬即逝，靠 updatefound 容易漏。controllerchange 更可靠：
       首次安装不提示，之后再变说明是更新。 */
    var hadController = !!navigator.serviceWorker.controller;
    navigator.serviceWorker.addEventListener('controllerchange', function () {
      if (!hadController) { hadController = true; return; }
      if (document.getElementById('app-update-tip')) return;
      var bar = document.createElement('div');
      bar.id = 'app-update-tip';
      bar.textContent = '有新版本，点此刷新';
      bar.style.cssText = 'position:fixed;left:12px;right:12px;bottom:76px;z-index:9999;' +
        'padding:11px 14px;border-radius:12px;background:#1b3a6b;color:#fff;font-size:13px;' +
        'text-align:center;cursor:pointer;box-shadow:0 6px 20px rgba(15,23,36,.28)';
      bar.addEventListener('click', function () { location.reload(); });
      document.body.appendChild(bar);
    });
  }

  var App = {
    version: 'core-0.1.0',

    start: function () {
      if (window.Store && Store.load) Store.load();
      if (!location.hash || location.hash === '#' || location.hash === '#/') {
        location.replace(location.pathname + location.search + '#/home');
      }
      window.addEventListener('hashchange', render);
      on('stateChanged', function () { applyTheme(currentTheme()); });
      booted = true;
      applyTheme(currentTheme());
      render();
      registerServiceWorker();
    },

    registerView: function (name, def) {
      views[name] = def || {};
      return function () { delete views[name]; };
    },

    navigate: navigate,
    href: href,
    currentRoute: currentRoute,
    rerender: render,
    refreshSlots: refreshSlots,
    routes: ROUTES.slice(),

    addTopbarAction: function (a) { return addTo(topbarActions, a); },
    addHomeShortcut: function (a) { return addTo(homeShortcuts, a); },
    addFab: function (a) { return addTo(fabs, a); },

    addQuestionAction: function (a) {
      var it = a || {};
      questionActions.push(it);
      return function () {
        var i = questionActions.indexOf(it);
        if (i >= 0) questionActions.splice(i, 1);
      };
    },
    getQuestionActions: function () { return questionActions.slice().sort(byOrder); },

    onRouteChange: function (cb) {
      routeSubs.push(cb);
      return function () {
        var i = routeSubs.indexOf(cb);
        if (i >= 0) routeSubs.splice(i, 1);
      };
    },

    on: on,
    off: function (name, cb) {
      var list = listeners[name];
      if (!list) return;
      var i = list.indexOf(cb);
      if (i >= 0) list.splice(i, 1);
    },
    emit: emit,

    toast: toast,
    openModal: openModal,
    closeModal: closeModal,
    confirm: confirmModal,

    escapeHtml: escapeHtml,
    todayISO: todayISO,
    fmtDate: fmtDate
  };

  /* ---------- 横屏提示（T15）：转屏后不自动变宽，点图标才进入宽布局 ---------- */

  var wideTimer = null;

  function mountWideHint() {
    var bar = document.getElementById('wide-hint');
    if (bar) return bar;
    bar = document.createElement('button');
    bar.id = 'wide-hint';
    bar.type = 'button';
    bar.className = 'wide-hint';
    bar.setAttribute('aria-label', '切换到横屏宽布局');
    bar.innerHTML =
      '<svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true">' +
      '<path d="M4 15a8 8 0 0 1 13-6M20 9a8 8 0 0 1-13 6" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>' +
      '<path d="M17 3v6h-6M7 21v-6h6" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>' +
      '</svg>';
    bar.addEventListener('click', function () {
      document.body.classList.add('layout-wide');
      bar.classList.remove('show');
    });
    document.body.appendChild(bar);
    return bar;
  }

  function syncWideHint() {
    var bar = mountWideHint();
    var landscape = window.innerWidth > 600 && window.innerWidth > window.innerHeight;
    if (!landscape) document.body.classList.remove('layout-wide');
    var wide = document.body.classList.contains('layout-wide');
    bar.classList.toggle('show', landscape && !wide);
  }

  window.addEventListener('resize', function () {
    if (wideTimer) clearTimeout(wideTimer);
    wideTimer = setTimeout(syncWideHint, 600);
  });
  window.addEventListener('orientationchange', function () {
    if (wideTimer) clearTimeout(wideTimer);
    wideTimer = setTimeout(syncWideHint, 700);
  });
  setTimeout(syncWideHint, 420);

  window.App = App;
})();
