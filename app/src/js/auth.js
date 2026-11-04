/* auth.js — C4：自建账号（用户名 + 密码，HttpOnly Cookie 会话）
 *
 * 红线：
 * - 密码只在这次请求里出现，绝不写 localStorage、绝不打日志。
 * - 会话令牌由浏览器 Cookie 管理（HttpOnly），前端读不到、也不拼 Authorization 头。
 * - 后端未部署 / 未配置时一律降级为本地模式，不报错、不阻塞应用；只有明确的 401 才算「没登录」。
 */
(function () {
  'use strict';

  /* /api 是平台保留命名空间，本应用的函数入口挂在 /functions/v1/app 下。 */
  var FUNCTION_BASE = '/functions/v1/app';

  var user = null;
  var status = 'local';      /* local | online | offline */
  var service = 'unknown';   /* unknown | ready | absent | unconfigured | offline */
  var subs = [];

  function isFunctionAvailable() {
    return typeof window.fetch === 'function' && typeof window.Response === 'function';
  }

  function emitChange() {
    if (window.App && App.emit) {
      try { App.emit('authChanged', { user: user }); } catch (e) { /* 监听者出错不影响登录态 */ }
    }
    subs.slice().forEach(function (cb) {
      try { cb({ user: user, status: status, service: service }); } catch (e) { /* 同上 */ }
    });
  }

  /* 只拼前缀、加同源凭据；返回原始 Response，供 C6 等模块直接使用。 */
  function authFetch(path, opts) {
    var o = opts || {};
    var url = FUNCTION_BASE + (/^\//.test(path) ? path : '/' + path);
    var headers = {};
    if (o.body !== undefined && typeof o.body !== 'string') headers['content-type'] = 'application/json';
    if (o.headers) {
      Object.keys(o.headers).forEach(function (k) { headers[k] = o.headers[k]; });
    }
    return window.fetch(url, {
      method: o.method || 'GET',
      headers: headers,
      body: o.body !== undefined && typeof o.body !== 'string' ? JSON.stringify(o.body) : o.body,
      credentials: 'same-origin',
      cache: 'no-store'
    });
  }

  /* 统一把响应归成三种情况，避免调用方各自 try/catch：
   *   kind 'json'  —— 后端在、返回 JSON（含 4xx/5xx 的稳定错误码）
   *   kind 'notjson' —— 拿到的不是 JSON（静态托管 404/HTML：后端还没部署）
   *   kind 'network' —— 请求根本没发出去（断网、DNS、服务不可达）
   */
  async function readJson(path, opts) {
    if (!isFunctionAvailable()) return { kind: 'absent' };
    var response;
    try {
      response = await authFetch(path, opts);
    } catch (e) {
      return { kind: 'network' };
    }
    var type = response.headers.get('content-type') || '';
    if (type.indexOf('json') < 0) {
      return { kind: 'notjson', status: response.status };
    }
    var body;
    try {
      body = await response.json();
    } catch (e) {
      return { kind: 'notjson', status: response.status };
    }
    return { kind: 'json', status: response.status, body: body || {} };
  }

  function setStatus(next, nextService) {
    status = next;
    if (nextService) service = nextService;
  }

  /* 网络不可用时不清 user：恢复后 init 会重新确认。 */
  function fromNetworkDown() {
    setStatus('offline', 'offline');
  }

  function applyProbe(result) {
    if (result.kind === 'network') { fromNetworkDown(); return false; }
    if (result.kind === 'absent' || result.kind === 'notjson') {
      user = null;
      setStatus('local', 'absent');
      return false;
    }
    if (result.status === 200 && result.body && result.body.ok === true && result.body.user) {
      user = toUser(result.body.user);
      setStatus('online', 'ready');
      return true;
    }
    if (result.status === 401) {
      user = null;
      setStatus('local', 'ready');
      return false;
    }
    if (result.status === 503 && result.body && result.body.error === 'application_auth_not_configured') {
      user = null;
      setStatus('local', 'unconfigured');
      return false;
    }
    user = null;
    setStatus('local', result.status >= 500 ? 'offline' : 'ready');
    return false;
  }

  function failFrom(result) {
    if (result.kind === 'network') { fromNetworkDown(); return { ok: false, error: 'network_unavailable' }; }
    if (result.kind === 'absent' || result.kind === 'notjson') {
      setStatus('local', 'absent');
      return { ok: false, error: 'service_unavailable' };
    }
    if (result.status >= 200 && result.status < 300 && result.body && result.body.ok === true) {
      return { ok: true, user: result.body.user || null };
    }
    return { ok: false, error: (result.body && result.body.error) || 'service_unavailable', status: result.status };
  }

  function toUser(u) {
    return { id: u.id, username: u.username, createdAt: typeof u.createdAt === 'string' ? u.createdAt : null };
  }

  var Auth = {
    API_BASE: FUNCTION_BASE,

    /* 启动时确认登录态；不要求 C0 在 app.js 里调用。 */
    init: async function () {
      var result = await readJson('/api/me', { method: 'GET' });
      applyProbe(result);
      emitChange();
      return { user: user, status: status, service: service };
    },

    register: async function (username, password) {
      var result = await readJson('/api/register', { method: 'POST', body: { username: username, password: password } });
      var outcome = failFrom(result);
      if (outcome.ok && outcome.user) {
        user = toUser(outcome.user);
        setStatus('online', 'ready');
        emitChange();
      }
      return outcome;
    },

    login: async function (username, password) {
      var result = await readJson('/api/login', { method: 'POST', body: { username: username, password: password } });
      var outcome = failFrom(result);
      if (outcome.ok && outcome.user) {
        user = toUser(outcome.user);
        setStatus('online', 'ready');
        emitChange();
      }
      return outcome;
    },

    /* 退出只清登录态；本地进度与 sync.pending 队列原样保留。 */
    logout: async function () {
      var result = await readJson('/api/logout', { method: 'POST', body: {} });
      var outcome = failFrom(result);
      if (outcome.ok) {
        user = null;
        setStatus('local', service === 'absent' ? 'absent' : 'ready');
        emitChange();
      }
      return outcome;
    },

    user: function () { return user; },
    isLoggedIn: function () { return !!user; },
    status: function () { return status; },
    /* 'ready' 后端可用；'absent' 后端未部署；'unconfigured' 缺 APP_ORIGIN；'offline' 网络不可达。 */
    service: function () { return service; },

    onChange: function (cb) {
      subs.push(cb);
      return function () {
        var i = subs.indexOf(cb);
        if (i >= 0) subs.splice(i, 1);
      };
    },

    fetch: function (path, opts) { return authFetch(path, opts); },
    json: readJson,

    errorMessage: function (code) {
      var MAP = {
        invalid_username: '用户名要 3–20 位，用字母或数字开头，可含数字、下划线、短横线',
        invalid_password: '密码长度要 8–64 个字符',
        username_taken: '这个用户名已经有人用了，换一个',
        invalid_credentials: '账号或密码不对',
        rate_limited: '尝试太频繁，请过一会儿再试',
        login_required: '请先登录',
        network_unavailable: '网络不可用，进度已存在本机，联网后会自动同步',
        service_unavailable: '服务端暂时不可用，进度已存在本机',
        application_auth_not_configured: '服务端还没配置完成（站点来源未填），暂时不能登录',
        version_conflict: '云端进度有新版本，已按最新内容合并',
        state_corrupt: '云端存档读取失败，请先导出本机备份再联系处理',
        invalid_state: '保存失败：学习数据格式不对，已保留本机进度',
        invalid_input: '提交的内容不符合要求，请检查后重试',
        payload_too_large: '这次提交的内容过大，已保留本机进度',
        logout_unconfirmed: '退出结果未确认，请稍后重试',
        idempotency_conflict: '这条报错记录内容不一致，已保留在本机',
        report_unconfirmed: '报错提交结果未确认，会在下次同步时重试',
        origin_forbidden: '请求来源不被允许，请刷新页面后重试',
        not_found: '接口不存在，请确认站点已发布后端',
        method_not_allowed: '接口方法不对',
        registration_unconfirmed: '注册结果未确认，请稍后在登录里重试',
        session_unavailable: '会话创建失败，请稍后重试',
        limiter_busy: '服务繁忙，请稍后再试',
        limiter_unavailable: '限流服务不可用，请稍后再试',
        database_unavailable: '服务端数据库不可用，进度已存在本机',
        service_unavailable_default: '操作没有成功，请稍后重试'
      };
      return MAP[code] || MAP.service_unavailable_default;
    }
  };

  window.Auth = Auth;

  /* 网络恢复后重新确认登录态（不等用户手动刷新）。 */
  window.addEventListener('online', function () {
    if (status === 'offline') Auth.init();
  });

  Auth.init();
})();
