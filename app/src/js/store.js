/* store.js — C0：状态、持久化、答题/错题规则、导入导出 */
(function () {
  'use strict';

  var STORE_KEY = 'railway_exam_state_v1';
  var STATE_VERSION = 1;
  var PLAN_START = '2026-10-28';

  var DICT_FIELDS = ['progress', 'kp', 'mistakes', 'teach', 'drops'];
  var OBJ_FIELDS = ['profile', 'plan', 'settings', 'inventory', 'titles', 'runStats', 'aiUsage', 'sync'];

  function defaults() {
    return {
      version: STATE_VERSION,
      profile: { nickname: '', createdAt: '' },
      progress: {},
      kp: {},
      plan: { startDate: PLAN_START, checkins: {}, dayStatus: {}, rescheduled: [] },
      mistakes: {},
      teach: {},
      drops: {},
      reports: [],
      settings: { dailyTarget: 20, showExplanation: true, theme: 'light' },
      inventory: { items: {}, coins: 0, seeded: false, updatedAt: null },
      titles: { unlocked: {} },
      runStats: {
        runs: 0, bestScore: 0, bestStreak: 0, noItemClears: 0, lastRunAt: null,
        runsSinceSpecial: 2, lastSpecialAt: null, lastSpecialType: null
      },
      aiUsage: { date: '', count: 0 },
      sync: { pending: false, lastSyncedAt: null, version: 0 }
    };
  }

  function isPlainObject(v) {
    return v !== null && typeof v === 'object' && !Array.isArray(v);
  }

  /* 老 state / 导入的 state 补默认字段，不丢已有内容 */
  function normalize(raw) {
    var d = defaults();
    if (!isPlainObject(raw)) return d;
    var out = {};
    DICT_FIELDS.forEach(function (k) {
      out[k] = isPlainObject(raw[k]) ? raw[k] : {};
    });
    OBJ_FIELDS.forEach(function (k) {
      out[k] = Object.assign({}, d[k], isPlainObject(raw[k]) ? raw[k] : {});
    });
    out.reports = Array.isArray(raw.reports) ? raw.reports.filter(isPlainObject) : [];
    if (!isPlainObject(out.inventory.items)) out.inventory.items = {};
    if (!isPlainObject(out.titles.unlocked)) out.titles.unlocked = {};
    if (!Array.isArray(out.plan.rescheduled)) out.plan.rescheduled = [];
    ['checkins', 'dayStatus'].forEach(function (f) {
      if (!isPlainObject(out.plan[f])) out.plan[f] = {};
    });
    if (!out.plan.startDate) out.plan.startDate = PLAN_START;
    out.version = STATE_VERSION;
    return out;
  }

  function newProgress() {
    return {
      attempts: 0, correct: 0, lastResult: null, lastAt: null,
      status: 'new', streak: 0, half: false, nextReview: null, lastSource: null
    };
  }

  var state = defaults();
  var subs = [];
  var storageWarned = false;

  function warn(msg) {
    if (window.App && App.toast) App.toast(msg, 'err');
    else if (window.console) console.warn('[Store] ' + msg);
  }

  function notify() {
    for (var i = 0; i < subs.length; i++) {
      try { subs[i](state); } catch (e) { /* 订阅者出错不阻断 */ }
    }
  }

  function emit(name, payload) {
    if (window.App && App.emit) {
      try { App.emit(name, payload); } catch (e) { /* 监听者出错不阻断 */ }
    }
  }

  function readStorage() {
    try {
      var raw = window.localStorage.getItem(STORE_KEY);
      if (!raw) return null;
      return normalize(JSON.parse(raw));
    } catch (e) {
      warn('本地进度读取失败，本次使用空进度');
      return null;
    }
  }

  function writeStorage() {
    try {
      window.localStorage.setItem(STORE_KEY, JSON.stringify(state));
      storageWarned = false;
      return true;
    } catch (e) {
      if (!storageWarned) {
        storageWarned = true;
        warn('本地保存失败（可能处于隐私模式或空间已满），本次改动可能不会保留');
      }
      return false;
    }
  }

  function uuid() {
    if (window.crypto && crypto.randomUUID) return crypto.randomUUID();
    return 'r-' + Date.now().toString(36) + '-' + Math.random().toString(36).slice(2, 10);
  }

  function nowISO() { return new Date().toISOString(); }

  function ensureProgress(s, qid) {
    var p = s.progress[qid];
    if (!isPlainObject(p)) p = s.progress[qid] = newProgress();
    if (typeof p.attempts !== 'number') p.attempts = 0;
    if (typeof p.correct !== 'number') p.correct = 0;
    if (typeof p.streak !== 'number') p.streak = 0;
    if (typeof p.half !== 'boolean') p.half = false;
    return p;
  }

  function ensureKp(s, code) {
    var k = s.kp[code];
    if (!isPlainObject(k)) k = s.kp[code] = { seen: false, attempts: 0, correct: 0, mastery: 0, lastAt: null };
    if (typeof k.attempts !== 'number') k.attempts = 0;
    if (typeof k.correct !== 'number') k.correct = 0;
    return k;
  }

  function activeMistake(s, qid) {
    var m = s.mistakes[qid];
    return isPlainObject(m) && m.removedAt === null ? m : null;
  }

  /* 契约第 4 节：优先级 mistake > half > none；答错/跳过/看解答永远是 mistake */
  function effectivePenalty(o) {
    var correct = o.correct === true;
    var hintTotal = Number(o.hintTotal || 0);
    var hintLevel = Number(o.hintLevel || 0);
    var p = o.penalty;

    if (!correct || o.viewedSolution === true || o.skipped === true || p === 'mistake') return 'mistake';
    if (p === 'half') return 'half';
    if (p === 'none') return 'none';
    if (hintTotal > 0 && hintLevel > 0) return hintLevel >= hintTotal - 1 ? 'mistake' : 'half';
    return 'none';
  }

  function refreshStatus(s, qid) {
    var p = s.progress[qid];
    if (!p || p.attempts === 0) return;
    if (!activeMistake(s, qid) && p.attempts >= 3 && p.correct / p.attempts >= 0.8) p.status = 'mastered';
    else p.status = 'learning';
  }

  function applyRecordAnswer(s, qid, o) {
    /* T21：学完一道题就自动打卡，不再需要手动点按钮 */
    var d0 = new Date();
    var todayKey = d0.getFullYear() + '-' + String(d0.getMonth() + 1).padStart(2, '0')
      + '-' + String(d0.getDate()).padStart(2, '0');
    if (!isPlainObject(s.plan)) s.plan = {};
    if (!isPlainObject(s.plan.checkins)) s.plan.checkins = {};
    if (!s.plan.checkins[todayKey]) s.plan.checkins[todayKey] = true;

    var correct = o.correct === true;
    var ep = effectivePenalty(o);
    var p = ensureProgress(s, qid);
    var result = correct ? 'correct' : (o.skipped ? 'skip' : (o.viewedSolution ? 'solution' : 'wrong'));
    var addedMistake = false, removedMistake = false, markedHalf = false;

    p.attempts += 1;
    p.lastResult = result;
    p.lastAt = nowISO();
    p.lastSource = o.source || 'bank';

    var q = (window.Data && Data.byId) ? Data.byId(qid) : null;
    var kpCode = q && q.kp ? q.kp : null;

    if (ep === 'none' && correct) p.correct += 1;

    if (ep === 'mistake') {
      p.streak = 0;
      p.half = false;
      var reason = o.reason || (o.skipped ? 'skip' : (o.viewedSolution ? 'solution' : (correct ? 'hint' : 'wrong')));
      var m = s.mistakes[qid];
      if (activeMistake(s, qid)) {
        m.streak = 0;
        m.wrongCount = (m.wrongCount || 0) + 1;
        m.lastWrongAt = nowISO();
      } else {
        s.mistakes[qid] = {
          addedAt: nowISO(), reason: reason, streak: 0,
          wrongCount: (isPlainObject(m) && m.removedAt !== null) ? (m.wrongCount || 0) + 1 : 1,
          lastWrongAt: nowISO(), removedAt: null
        };
        addedMistake = true;
      }
    } else if (ep === 'half') {
      p.half = true;
      markedHalf = true;
    } else if (correct) {
      p.streak += 1;
      p.half = false;
      var act = activeMistake(s, qid);
      if (act) {
        act.streak = (act.streak || 0) + 1;
        if (act.streak >= 3) { act.removedAt = nowISO(); removedMistake = true; }
      }
    }

    if (kpCode) {
      var k = ensureKp(s, kpCode);
      k.seen = true;
      k.attempts += 1;
      if (ep === 'none' && correct) k.correct += 1;
      k.mastery = (k.correct + 1) / (k.attempts + 2);
      k.lastAt = nowISO();
    }

    refreshStatus(s, qid);
    return {
      correct: correct, addedMistake: addedMistake,
      removedMistake: removedMistake, markedHalf: markedHalf,
      effectivePenalty: ep, result: result
    };
  }

  var Store = {
    STORE_KEY: STORE_KEY,
    STATE_VERSION: STATE_VERSION,

    load: function () {
      var loaded = readStorage();
      state = loaded || defaults();
      if (!state.profile.createdAt) state.profile.createdAt = nowISO();
      return state;
    },

    get: function () { return state; },

    update: function (fn, opts) {
      var next = structuredClone(state);
      fn(next);
      state = next;
      if (!opts || opts.pending !== false) state.sync.pending = true;
      var ok = writeStorage();
      notify();
      emit('stateChanged', state);
      return ok;
    },

    subscribe: function (cb) {
      subs.push(cb);
      return function () {
        var i = subs.indexOf(cb);
        if (i >= 0) subs.splice(i, 1);
      };
    },

    recordAnswer: function (qid, opts) {
      var o = opts || {};
      var result = null;
      Store.update(function (s) { result = applyRecordAnswer(s, qid, o); });
      emit('answer', {
        qid: qid, correct: o.correct === true, source: o.source || 'bank', result: result
      });
      if (result && result.addedMistake) {
        emit('mistakeAdded', { qid: qid, reason: (state.mistakes[qid] || {}).reason });
      }
      if (result && result.removedMistake) emit('mistakeRemoved', { qid: qid });
      return result;
    },

    addMistake: function (qid, reason) {
      var added = false;
      Store.update(function (s) {
        if (activeMistake(s, qid)) return;
        var prev = s.mistakes[qid];
        s.mistakes[qid] = {
          addedAt: nowISO(), reason: reason || 'manual', streak: 0,
          wrongCount: isPlainObject(prev) ? (prev.wrongCount || 0) : 0,
          lastWrongAt: nowISO(), removedAt: null
        };
        added = true;
      });
      if (added) emit('mistakeAdded', { qid: qid, reason: reason || 'manual' });
      return added;
    },

    markHalf: function (qid) {
      Store.update(function (s) { ensureProgress(s, qid).half = true; });
      return true;
    },

    addReport: function (info) {
      var i = info || {};
      var rec = {
        id: uuid(), qid: i.qid || '', message: i.message || '',
        createdAt: nowISO(), synced: false
      };
      Store.update(function (s) { s.reports.push(rec); });
      return rec;
    },

    getReports: function () {
      return state.reports.slice().sort(function (a, b) {
        return String(b.createdAt || '').localeCompare(String(a.createdAt || ''));
      });
    },

    exportState: function () {
      return JSON.stringify(state, null, 2);
    },

    importState: function (json, opts) {
      var parsed;
      try {
        parsed = JSON.parse(json);
      } catch (e) {
        throw new Error('导入失败：不是合法的 JSON');
      }
      if (!isPlainObject(parsed)) throw new Error('导入失败：内容不是对象');
      if (!Number.isInteger(parsed.version) || parsed.version < 1) throw new Error('导入失败：缺少 version 字段');
      if (parsed.version > STATE_VERSION) {
        throw new Error('导入失败：备份版本 v' + parsed.version + ' 比当前 v' + STATE_VERSION + ' 更新');
      }
      ['progress', 'kp', 'plan', 'mistakes', 'settings', 'sync'].forEach(function (k) {
        if (!isPlainObject(parsed[k])) throw new Error('导入失败：缺少或损坏的字段 ' + k);
      });
      var o = opts || {};
      state = normalize(parsed);
      state.sync.pending = o.pending !== false;
      writeStorage();
      notify();
      emit('stateChanged', state);
      return state;
    },

    reset: function () {
      var keepSettings = Object.assign({}, state.settings);
      var keepNickname = state.profile.nickname;
      state = defaults();
      state.settings = keepSettings;
      state.profile.nickname = keepNickname;
      state.profile.createdAt = state.profile.createdAt || nowISO();
      state.sync.pending = true;
      writeStorage();
      notify();
      emit('stateChanged', state);
      return state;
    },

    markDirty: function () {
      Store.update(function () {}, { pending: true });
    },

    clearDirty: function () {
      Store.update(function (s) { s.sync.pending = false; }, { pending: false });
    },

    getSyncMeta: function () {
      return Object.assign({}, state.sync);
    },

    setSyncMeta: function (partial) {
      var p = partial || {};
      Store.update(function (s) { Object.assign(s.sync, p); }, { pending: p.pending === true });
      return Object.assign({}, state.sync);
    }
  };

  window.Store = Store;
})();
