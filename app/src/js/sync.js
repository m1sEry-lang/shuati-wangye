/* sync.js — C4：离线优先的云端同步 + 报错上报队列
 *
 * 原则：
 * - 未登录：完全不碰云端，状态 local，本地照常保存。
 * - 只有一个进行中的同步；同步期间的新改动记 dirtyAgain，当前完成后补一次。
 * - 409 用服务端内容合并后重试（最多 3 次）；仍冲突就报错并提示导出备份，绝不覆盖本地。
 * - 网络失败/5xx：保留 sync.pending，不无限重试；联网、页面重新可见或手动「同步现在」再试。
 * - 合并结果一律经 Store.importState 落盘，不直接改内存。
 */
(function () {
  'use strict';

  var DEBOUNCE_MS = 2000;
  var MAX_CONFLICT_RETRY = 3;
  var PROGRESS_DEFAULT = {
    attempts: 0, correct: 0, lastResult: null, lastAt: null,
    status: 'new', streak: 0, half: false, nextReview: null, lastSource: null
  };
  var KP_DEFAULT = { seen: false, attempts: 0, correct: 0, mastery: 0, lastAt: null };

  var phase = 'idle';      /* idle | syncing | offline | error | local */
  var lastError = null;
  var inFlight = null;
  var dirtyAgain = false;
  var timer = null;
  var firstSyncDone = false;
  var subs = [];

  /* ---------- 小工具 ---------- */

  function isObj(v) { return v !== null && typeof v === 'object' && !Array.isArray(v); }
  function obj(v) { return isObj(v) ? v : {}; }
  function num(v, fallback) {
    return typeof v === 'number' && Number.isFinite(v) ? v : fallback;
  }
  function timeValue(v) { return typeof v === 'string' ? v : ''; }

  /* ISO 字符串按字典序比较即可（同一格式的 UTC 时间）。空串当最旧。 */
  function newer(a, b) {
    var x = timeValue(a), y = timeValue(b);
    if (!x) return y;
    if (!y) return x;
    return x >= y ? x : y;
  }
  function older(a, b) {
    var x = timeValue(a), y = timeValue(b);
    if (!x) return y;
    if (!y) return x;
    return x <= y ? x : y;
  }
  function newerOf(a, b, field) {
    var x = timeValue(a && a[field]), y = timeValue(b && b[field]);
    if (!y) return true;              /* 只有本地有 → 本地 */
    if (!x) return false;             /* 只有远端有 → 远端 */
    return x >= y;                    /* 平手保留本地 */
  }

  function clone(v) {
    if (typeof structuredClone === 'function') {
      try { return structuredClone(v); } catch (e) { /* 循环引用等：退回 JSON */ }
    }
    try { return JSON.parse(JSON.stringify(v)); } catch (e) { return v; }
  }

  function keysOf(o) { return Object.keys(obj(o)); }

  /* ---------- 合并规则（纯函数，供单测） ---------- */

  function mergeByNewerTime(local, remote, defaults) {
    var out = {};
    var l = obj(local), r = obj(remote);
    keysOf(l).forEach(function (key) {
      out[key] = defaults ? Object.assign({}, defaults, l[key]) : l[key];
    });
    keysOf(r).forEach(function (key) {
      var remoteRec = defaults ? Object.assign({}, defaults, r[key]) : r[key];
      if (!(key in l)) { out[key] = remoteRec; return; }
      if (newerOf(l[key], r[key], 'lastAt')) return;   /* 本地较新或平手 */
      out[key] = remoteRec;
    });
    return out;
  }

  function mergeUnionPreferLocal(local, remote) {
    return Object.assign({}, obj(remote), obj(local));
  }

  /* 错题本：用 removedAt / lastWrongAt / addedAt 里最新的事件决定「活跃还是已移出」，
   * streak 与 wrongCount 取较大值；只有「移出」确实是最新事件时才保留 removedAt，
   * 否则回到活跃（Store 用 removedAt === null 判定活跃，残留的移出时间会把错题藏起来）。 */
  function lastEvent(m) {
    return newer(newer(m.removedAt, m.lastWrongAt), m.addedAt);
  }

  function mergedRemovedAt(a, b) {
    var removed = newer(a.removedAt, b.removedAt);
    var activeAt = newer(a.lastWrongAt, b.lastWrongAt);
    activeAt = newer(activeAt, older(a.addedAt, b.addedAt));
    if (!removed) return null;
    return removed >= activeAt ? removed : null;
  }

  function mergeMistakes(local, remote) {
    var out = {};
    var l = obj(local), r = obj(remote);
    keysOf(l).forEach(function (key) { out[key] = clone(l[key]); });
    keysOf(r).forEach(function (key) {
      if (!(key in l)) out[key] = clone(r[key]);
    });
    keysOf(l).forEach(function (key) {
      if (!(key in r)) return;
      var a = obj(l[key]), b = obj(r[key]);
      var pickBase = lastEvent(a) >= lastEvent(b) ? a : b;
      out[key] = Object.assign({}, clone(pickBase), {
        addedAt: older(a.addedAt, b.addedAt),
        lastWrongAt: newer(a.lastWrongAt, b.lastWrongAt),
        removedAt: mergedRemovedAt(a, b),
        streak: Math.max(num(a.streak, 0), num(b.streak, 0)),
        wrongCount: Math.max(num(a.wrongCount, 0), num(b.wrongCount, 0)),
        reason: pickBase.reason
      });
    });
    return out;
  }

  /* 计划：startDate / dayStatus 本地优先，checkins 与 rescheduled 取并集。 */
  function mergePlan(local, remote) {
    var l = obj(local), r = obj(remote);
    var out = Object.assign({}, r, l);
    out.startDate = timeValue(l.startDate) || timeValue(r.startDate) || '2026-10-28';
    out.checkins = mergeUnionPreferLocal(l.checkins, r.checkins);
    out.dayStatus = mergeUnionPreferLocal(l.dayStatus, r.dayStatus);
    var seen = {};
    out.rescheduled = []
      .concat(Array.isArray(l.rescheduled) ? l.rescheduled : [])
      .concat(Array.isArray(r.rescheduled) ? r.rescheduled : [])
      .filter(function (item) {
        /* 顺延项的具体形状由 C2 决定，可能是数字也可能是对象：按内容去重，不能按 String(item)。 */
        var key;
        try { key = typeof item === 'object' && item !== null ? JSON.stringify(item) : String(item); }
        catch (e) { key = String(item); }
        if (seen[key]) return false;
        seen[key] = true;
        return true;
      });
    return out;
  }

  /* 教学：按 updatedAt 取较新，completed 取或。 */
  function mergeTeach(local, remote) {
    var out = {};
    var l = obj(local), r = obj(remote);
    keysOf(l).forEach(function (key) { out[key] = clone(l[key]); });
    keysOf(r).forEach(function (key) {
      if (!(key in l)) { out[key] = clone(r[key]); return; }
      var a = obj(l[key]), b = obj(r[key]);
      var winner = newerOf(a, b, 'updatedAt') ? a : b;
      var other = winner === a ? b : a;
      out[key] = Object.assign({}, clone(other), clone(winner), {
        completed: !!(a.completed || b.completed)
      });
    });
    return out;
  }

  /* 报错记录：按 id 合并；本地未同步的保留，任一侧已标记同步的算作已同步。 */
  function mergeReports(local, remote) {
    var map = {};
    var order = [];
    function take(list) {
      (Array.isArray(list) ? list : []).forEach(function (item) {
        if (!isObj(item) || typeof item.id !== 'string' || !item.id) return;
        if (map[item.id]) {
          map[item.id] = Object.assign({}, map[item.id], { synced: !!(map[item.id].synced || item.synced) });
          return;
        }
        map[item.id] = Object.assign({}, item);
        order.push(item.id);
      });
    }
    take(remote);
    take(local);
    return order.map(function (id) { return map[id]; })
      .sort(function (a, b) { return String(a.createdAt || '').localeCompare(String(b.createdAt || '')); });
  }

  /* 库存：每件道具取 max、coins 取 max（v1 保守策略，避免重复计数）。 */
  function mergeInventory(local, remote) {
    var l = obj(local), r = obj(remote);
    var out = Object.assign({}, r, l);
    var items = {};
    keysOf(l.items).forEach(function (id) { items[id] = num(l.items[id], 0); });
    keysOf(r.items).forEach(function (id) { items[id] = Math.max(num(items[id], 0), num(r.items[id], 0)); });
    out.items = items;
    out.coins = Math.max(num(l.coins, 0), num(r.coins, 0));
    out.seeded = !!(l.seeded || r.seeded);
    out.updatedAt = newer(l.updatedAt, r.updatedAt) || null;
    return out;
  }

  /* 称号：取并集，保留较早的解锁时间。 */
  function mergeTitles(local, remote) {
    var l = obj(local), r = obj(remote);
    var out = Object.assign({}, r, l);
    var a = obj(l.unlocked), b = obj(r.unlocked);
    var unlocked = {};
    keysOf(a).forEach(function (id) { unlocked[id] = a[id]; });
    keysOf(b).forEach(function (id) {
      if (!(id in a)) { unlocked[id] = b[id]; return; }
      var x = typeof a[id] === 'string' ? a[id] : null;
      var y = typeof b[id] === 'string' ? b[id] : null;
      unlocked[id] = (x && y) ? older(x, y) : (x || y || a[id]);
    });
    out.unlocked = unlocked;
    return out;
  }

  /* 无尽统计：计数取 max，runsSinceSpecial 取 min（保留保底进度）。 */
  function mergeRunStats(local, remote) {
    var l = obj(local), r = obj(remote);
    var out = Object.assign({}, r, l);
    ['runs', 'bestScore', 'bestStreak', 'noItemClears'].forEach(function (field) {
      out[field] = Math.max(num(l[field], 0), num(r[field], 0));
    });
    out.lastRunAt = newer(l.lastRunAt, r.lastRunAt) || null;
    out.lastSpecialAt = newer(l.lastSpecialAt, r.lastSpecialAt) || null;
    if (num(l.runsSinceSpecial, null) === null) out.runsSinceSpecial = num(r.runsSinceSpecial, 0);
    else if (num(r.runsSinceSpecial, null) === null) out.runsSinceSpecial = num(l.runsSinceSpecial, 0);
    else out.runsSinceSpecial = Math.min(num(l.runsSinceSpecial, 0), num(r.runsSinceSpecial, 0));
    out.lastSpecialType = newerOf(l, r, 'lastSpecialAt') ? (l.lastSpecialType || r.lastSpecialType || null)
      : (r.lastSpecialType || l.lastSpecialType || null);
    return out;
  }

  function mergeProfile(local, remote) {
    var l = obj(local), r = obj(remote);
    var out = Object.assign({}, r, l);
    var nickname = typeof l.nickname === 'string' ? l.nickname : '';
    out.nickname = nickname || (typeof r.nickname === 'string' ? r.nickname : '');
    out.createdAt = older(l.createdAt, r.createdAt) || null;
    return out;
  }

  function mergeSync(local, remote) {
    var l = obj(local), r = obj(remote);
    return {
      pending: true,
      lastSyncedAt: newer(l.lastSyncedAt, r.lastSyncedAt) || null,
      /* 调用方会用服务端返回的版本覆盖这里。 */
      version: Math.max(num(l.version, 0), num(r.version, 0))
    };
  }

  /* 两份状态合并。纯函数，不读内存状态、不落盘。 */
  function mergeStates(local, remote) {
    var l = clone(obj(local));
    var r = clone(obj(remote));
    var merged = Object.assign({}, r, l);
    merged.version = 1;
    merged.profile = mergeProfile(l.profile, r.profile);
    merged.progress = mergeByNewerTime(l.progress, r.progress, PROGRESS_DEFAULT);
    merged.kp = mergeByNewerTime(l.kp, r.kp, KP_DEFAULT);
    merged.mistakes = mergeMistakes(l.mistakes, r.mistakes);
    merged.plan = mergePlan(l.plan, r.plan);
    merged.teach = mergeTeach(l.teach, r.teach);
    merged.drops = mergeUnionPreferLocal(l.drops, r.drops);
    merged.reports = mergeReports(l.reports, r.reports);
    /* 设置代表当前设备的选择，本地优先。 */
    merged.settings = Object.assign({}, obj(r.settings), obj(l.settings));
    merged.inventory = mergeInventory(l.inventory, r.inventory);
    merged.titles = mergeTitles(l.titles, r.titles);
    merged.runStats = mergeRunStats(l.runStats, r.runStats);
    /* AI 用量只做展示，服务端限流为准 → 本地优先。 */
    merged.aiUsage = isObj(l.aiUsage) ? l.aiUsage : obj(r.aiUsage);
    merged.sync = mergeSync(l.sync, r.sync);
    return merged;
  }

  /* ---------- 状态与事件 ---------- */

  function currentStatus() {
    if (!window.Auth || !window.Auth.isLoggedIn()) return 'local';
    if (phase === 'syncing') return 'syncing';
    if (phase === 'error') return 'error';
    if (phase === 'offline') return 'offline';
    var s = window.Store && Store.get ? Store.get() : null;
    if (s && s.sync && s.sync.pending) return 'pending';
    return 'idle';
  }

  function setStatus(nextPhase, error) {
    phase = nextPhase;
    lastError = error || null;
    var meta = window.Store && Store.getSyncMeta ? Store.getSyncMeta() : { lastSyncedAt: null, version: 0 };
    var payload = { status: currentStatus(), lastSyncedAt: meta.lastSyncedAt || null, error: lastError };
    if (window.App && App.emit) {
      try { App.emit('syncStatus', payload); } catch (e) { /* 忽略 */ }
    }
    subs.slice().forEach(function (cb) {
      try { cb(payload); } catch (e) { /* 忽略 */ }
    });
  }

  function snapshot(statusValue) {
    var meta = window.Store && Store.getSyncMeta ? Store.getSyncMeta() : { lastSyncedAt: null, version: 0 };
    return {
      status: statusValue || currentStatus(),
      version: num(meta.version, 0),
      lastSyncedAt: meta.lastSyncedAt || null,
      error: lastError
    };
  }

  function isOnline() {
    return typeof navigator === 'undefined' ? true : navigator.onLine !== false;
  }

  function haveAuth() {
    return !!(window.Auth && typeof window.Auth.json === 'function');
  }

  /* ---------- 报错上报队列 ---------- */

  async function flushReports() {
    if (!haveAuth() || !isOnline()) return { sent: 0, remaining: 0, blocked: false };
    /* 后端没部署时不反复打 404。 */
    if (window.Auth.service && window.Auth.service() === 'absent') {
      return { sent: 0, remaining: 0, blocked: false };
    }
    var queued = (window.Store && Store.getReports ? Store.getReports() : [])
      .filter(function (r) { return isObj(r) && r.synced !== true && typeof r.id === 'string' && r.qid; });
    if (!queued.length) return { sent: 0, remaining: 0, blocked: false };

    var done = {};
    var blocked = false;
    for (var i = 0; i < queued.length; i++) {
      var report = queued[i];
      var result = await window.Auth.json('/api/report', {
        method: 'POST',
        body: { id: report.id, questionId: report.qid, message: report.message }
      });
      if (result.kind === 'network' || result.kind === 'absent' || result.kind === 'notjson') {
        blocked = true;
        break;
      }
      if (result.status === 401) { blocked = true; break; }
      if (result.status >= 200 && result.status < 300 && result.body && result.body.ok) done[report.id] = true;
      /* 400/409/413：这条本身不合格，留在队列里，继续尝试后面的条目 */
    }

    var ids = Object.keys(done);
    if (ids.length) {
      Store.update(function (s) {
        s.reports.forEach(function (item) {
          if (isObj(item) && done[item.id]) item.synced = true;
        });
      }, { pending: false });
    }
    return { sent: ids.length, remaining: queued.length - ids.length, blocked: blocked };
  }

  /* ---------- 推 / 拉 / 首次同步 ---------- */

  async function pushOnce() {
    var state = Store.get();
    return window.Auth.json('/api/state', {
      method: 'PUT',
      body: { state: state, baseVersion: num(state.sync.version, 0) }
    });
  }

  async function pushWithRetry() {
    var conflicts = 0;
    while (true) {
      var result = await pushOnce();
      if (result.kind === 'network') { setStatus('offline', 'network_unavailable'); return { ok: false, error: 'network_unavailable' }; }
      if (result.kind === 'absent' || result.kind === 'notjson') {
        setStatus('error', 'service_unavailable');
        return { ok: false, error: 'service_unavailable' };
      }
      var body = result.body || {};
      if (result.status >= 200 && result.status < 300 && body.ok) {
        var stampedAt = body.updatedAt || new Date().toISOString();
        Store.update(function (s) {
          s.sync.version = num(body.version, s.sync.version);
          s.sync.pending = false;
          s.sync.lastSyncedAt = stampedAt;
        }, { pending: false });
        setStatus('idle');
        return { ok: true, version: num(body.version, 0), updatedAt: stampedAt };
      }
      if (result.status === 401) { setStatus('local', 'login_required'); return { ok: false, error: 'login_required' }; }
      if (result.status === 409 && body.error === 'version_conflict') {
        conflicts += 1;
        if (conflicts > MAX_CONFLICT_RETRY) {
          setStatus('error', 'version_conflict');
          return { ok: false, error: 'version_conflict' };
        }
        var merged = mergeStates(Store.get(), obj(body.state));
        merged.sync.version = num(body.version, 0);
        merged.sync.pending = true;
        Store.importState(JSON.stringify(merged), { pending: true });
        continue;
      }
      var code = body.error || 'service_unavailable';
      setStatus('error', code);
      return { ok: false, error: code };
    }
  }

  /* 登录后第一次同步：服务端为空就上传本地；非空就先合并再推。 */
  async function firstSync() {
    var result = await window.Auth.json('/api/state', { method: 'GET' });
    if (result.kind === 'network') { setStatus('offline', 'network_unavailable'); return { ok: false, error: 'network_unavailable' }; }
    if (result.kind === 'absent' || result.kind === 'notjson') { setStatus('error', 'service_unavailable'); return { ok: false, error: 'service_unavailable' }; }
    var body = result.body || {};
    if (result.status === 401) { setStatus('local', 'login_required'); return { ok: false, error: 'login_required' }; }
    if (!(result.status >= 200 && result.status < 300 && body.ok)) {
      var code = body.error || 'service_unavailable';
      setStatus('error', code);
      return { ok: false, error: code };
    }

    if (body.state === null || body.state === undefined) {
      /* 服务端还没有存档：以 baseVersion 0 建行。 */
      Store.update(function (s) { s.sync.version = 0; s.sync.pending = true; }, { pending: true });
      var created = await pushWithRetry();
      if (created.ok) firstSyncDone = true;
      return created;
    }

    var merged = mergeStates(Store.get(), body.state);
    merged.sync.version = num(body.version, 0);
    merged.sync.pending = true;
    Store.importState(JSON.stringify(merged), { pending: true });
    var pushed = await pushWithRetry();
    if (pushed.ok) firstSyncDone = true;
    return pushed;
  }

  /* 强制同步先回拉：另一台设备推了新版本时，本地不能只推旧状态。 */
  async function pullRemote() {
    var result = await window.Auth.json('/api/state', { method: 'GET' });
    if (result.kind === 'network') { setStatus('offline', 'network_unavailable'); return { ok: false, error: 'network_unavailable' }; }
    if (result.kind === 'absent' || result.kind === 'notjson') { setStatus('error', 'service_unavailable'); return { ok: false, error: 'service_unavailable' }; }
    var body = result.body || {};
    if (result.status === 401) { setStatus('local', 'login_required'); return { ok: false, error: 'login_required' }; }
    if (!(result.status >= 200 && result.status < 300 && body.ok)) {
      var code = body.error || 'service_unavailable';
      setStatus('error', code);
      return { ok: false, error: code };
    }
    if (body.state === null || body.state === undefined) return { ok: true, pulled: false };
    var remoteVersion = num(body.version, 0);
    if (remoteVersion <= num(Store.get().sync && Store.get().sync.version, 0)) {
      return { ok: true, pulled: false };
    }
    var merged = mergeStates(Store.get(), body.state);
    merged.sync.version = remoteVersion;
    merged.sync.pending = true;
    Store.importState(JSON.stringify(merged), { pending: true });
    return { ok: true, pulled: true };
  }

  async function runSync(force) {
    await flushReports();
    if (!haveAuth()) { setStatus('local'); return snapshot('local'); }
    if (!window.Auth.isLoggedIn()) { setStatus('local'); return snapshot('local'); }
    if (!isOnline()) { setStatus('offline', 'network_unavailable'); return snapshot('offline'); }

    setStatus('syncing');
    if (!firstSyncDone) {
      await firstSync();
    } else if (force) {
      var pulled = await pullRemote();
      if (!pulled.ok) return snapshot(currentStatus());
      if (Store.get().sync.pending) await pushWithRetry();
      else setStatus('idle');
    } else if (Store.get().sync.pending) {
      await pushWithRetry();
    } else {
      setStatus('idle');
    }
    return snapshot(currentStatus());
  }

  function schedulePush(delay) {
    if (timer) clearTimeout(timer);
    timer = setTimeout(function () {
      timer = null;
      syncNow();
    }, delay === undefined ? DEBOUNCE_MS : delay);
  }

  async function syncNow(opts) {
    if (inFlight) return inFlight;
    var force = !!(opts && opts.force);
    var run = (async function () {
      dirtyAgain = false;
      var first = await runSync(force);
      if (dirtyAgain) {
        dirtyAgain = false;
        return await runSync(false);
      }
      return first;
    })();
    inFlight = run;
    try {
      return await run;
    } finally {
      if (inFlight === run) inFlight = null;
    }
  }

  async function pull() {
    if (!haveAuth()) return { ok: false, error: 'service_unavailable' };
    var result = await window.Auth.json('/api/state', { method: 'GET' });
    if (result.kind !== 'json') return { ok: false, error: 'service_unavailable' };
    if (!(result.status >= 200 && result.status < 300)) {
      return { ok: false, error: (result.body && result.body.error) || 'service_unavailable' };
    }
    return { ok: true, state: result.body.state, version: num(result.body.version, 0), updatedAt: result.body.updatedAt || null };
  }

  async function push() {
    if (!haveAuth()) return { ok: false, error: 'service_unavailable' };
    return pushWithRetry();
  }

  var Sync = {
    init: function () {
      if (!window.App || !window.Store) return;
      Store.subscribe(function () {
        if (!window.Auth || !window.Auth.isLoggedIn()) return;
        var s = window.Store && Store.get ? Store.get() : null;
        // 有真实改动待上传时立即广播一次状态，让顶栏/账号页马上一致显示「待同步」，
        // 不必等到 2 秒防抖真正开始推送才刷新（currentStatus 本就能从 store.pending 推出 pending）。
        if (s && s.sync && s.sync.pending && currentStatus() === 'pending') setStatus('pending');
        if (!isOnline()) return;
        if (inFlight) { dirtyAgain = true; return; }
        schedulePush();
      });
      App.on('authChanged', function (payload) {
        firstSyncDone = false;
        dirtyAgain = false;
        if (payload && payload.user) {
          /* 登录成功：先拉后推。 */
          syncNow({ force: true });
        } else {
          setStatus('local');
        }
      });
      window.addEventListener('online', function () {
        if (window.Auth && window.Auth.isLoggedIn()) syncNow();
      });
      if (typeof document !== 'undefined' && document.addEventListener) {
        document.addEventListener('visibilitychange', function () {
          if (document.visibilityState !== 'visible') return;
          if (!window.Auth || !window.Auth.isLoggedIn()) return;
          if (window.Store.get().sync.pending) syncNow();
        });
      }
      setStatus(window.Auth && window.Auth.isLoggedIn() ? 'idle' : 'local');
    },

    syncNow: syncNow,
    pull: pull,
    push: push,
    mergeStates: mergeStates,
    flushReports: flushReports,

    status: currentStatus,
    lastError: function () { return lastError; },
    onStatus: function (cb) {
      subs.push(cb);
      return function () {
        var i = subs.indexOf(cb);
        if (i >= 0) subs.splice(i, 1);
      };
    },

    /* 供测试重置模块内部状态。 */
    _reset: function () {
      if (timer) { clearTimeout(timer); timer = null; }
      inFlight = null;
      dirtyAgain = false;
      firstSyncDone = false;
      phase = 'idle';
      lastError = null;
      subs.length = 0;
    }
  };

  window.Sync = Sync;
  Sync.init();
})();
