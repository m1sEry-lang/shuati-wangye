/* data.js — C0：题目/KP 查询、筛选、计划代理 */
(function () {
  'use strict';

  var SUBJECTS = ['数量关系', '数学基础', '资料分析', '图形推理', '言语理解', '常识判断', '判断推理', '物理'];

  var all = null;
  var byId = null;
  var byKp = null;
  var kps = [];

  function src(name) {
    var v = window[name];
    return Array.isArray(v) ? v : [];
  }

  function arr(v) { return Array.isArray(v) ? v : []; }

  /* 原样保留 confidence/defects/tags/answer_letters，只补齐缺失的数组字段 */
  function normalize(q, seen) {
    if (!q || typeof q !== 'object' || typeof q.id !== 'string' || !q.id) return null;
    if (seen[q.id]) return null;
    seen[q.id] = true;
    var out = Object.assign({}, q);
    out.options = arr(q.options);
    out.images = arr(q.images);
    out.option_images = arr(q.option_images);
    out.defects = arr(q.defects);
    out.tags = arr(q.tags);
    out.subject = q.subject || '';
    out.kp = q.kp || '';
    out.kp_name = q.kp_name || '';
    out.type = q.type || 'single';
    out.difficulty = Number(q.difficulty) || 1;
    out.confidence = q.confidence || 'medium';
    out.answer = typeof q.answer === 'string' ? q.answer : String(q.answer === undefined ? '' : q.answer);
    out.answer_letters = typeof q.answer_letters === 'string' ? q.answer_letters : '';
    out.material = q.material == null ? null : q.material;
    out.material_title = q.material_title == null ? null : q.material_title;
    out.stem = typeof q.stem === 'string' ? q.stem : '';
    out.explanation = typeof q.explanation === 'string' ? q.explanation : '';
    return out;
  }

  function build() {
    if (all) return;
    var seen = {};
    var list = [];
    [].concat(src('EXAM1_DATA'), src('EXAM2_DATA'), src('EXAM3_DATA'), src('BANK_DATA'), src('BANK_EXTRA_DATA')).forEach(function (q) {
      var n = normalize(q, seen);
      if (n) list.push(n);
    });
    all = list;
    byId = {};
    byKp = {};
    all.forEach(function (q) {
      byId[q.id] = q;
      if (q.kp) (byKp[q.kp] || (byKp[q.kp] = [])).push(q);
    });
    kps = src('KP_DATA');
  }

  function isChoice(q) { return q.type === 'single' || q.type === 'multi'; }

  /* 契约第 5 节：存疑题 = defects 非空 / low 置信 / 选择题 answer_letters 为空 */
  function isSuspect(q) {
    if (!q) return false;
    if (q.defects && q.defects.length > 0) return true;
    if (q.confidence === 'low') return true;
    if (isChoice(q) && q.answer_letters === '') return true;
    return false;
  }

  function progressOf(qid) {
    var s = window.Store ? Store.get() : null;
    return s && s.progress[qid] ? s.progress[qid] : null;
  }

  function activeMistake(qid) {
    var s = window.Store ? Store.get() : null;
    var m = s && s.mistakes ? s.mistakes[qid] : null;
    return m && m.removedAt === null ? m : null;
  }

  function statusOf(q) {
    var p = progressOf(q.id);
    if (activeMistake(q.id)) return 'wrong';
    if (p && p.status === 'mastered') return 'mastered';
    if (p && p.half) return 'half';
    if (!p || p.attempts === 0) return 'new';
    return 'learning';
  }

  function haystack(q) {
    return [q.id, q.stem, q.kp, q.kp_name, q.subject, q.options.join(' ')].join('\n').toLowerCase();
  }

  var Data = {
    all: function () { build(); return all; },

    byId: function (id) { build(); return byId[id] || null; },

    statusOf: statusOf,
    isSuspect: isSuspect,
    isChoice: isChoice,

    filter: function (crit) {
      build();
      var c = crit || {};
      return all.filter(function (q) {
        if (c.subject && c.subject !== 'all' && q.subject !== c.subject) return false;
        if (c.kp && c.kp !== 'all' && q.kp !== c.kp) return false;
        if (c.source && c.source !== 'all' && q.source !== c.source) return false;
        if (c.type && c.type !== 'all' && q.type !== c.type) return false;
        if (c.difficulty && c.difficulty !== 'all') {
          var want = Number(c.difficulty);
          if (c.difficultyOp === 'lte') { if (q.difficulty > want) return false; }
          else if (q.difficulty !== want) return false;
        }
        if (c.status && c.status !== 'all' && statusOf(q) !== c.status) return false;
        if (c.suspect === true && !isSuspect(q)) return false;
        if (c.suspect === false && isSuspect(q)) return false;
        if (c.search) {
          var t = String(c.search).trim().toLowerCase();
          if (t && haystack(q).indexOf(t) < 0) return false;
        }
        return true;
      });
    },

    kps: function () { build(); return kps; },

    kp: function (code) {
      build();
      for (var i = 0; i < kps.length; i++) if (kps[i].code === code) return kps[i];
      return null;
    },

    questionsByKP: function (code, limit) {
      build();
      var list = byKp[code] || [];
      return typeof limit === 'number' ? list.slice(0, limit) : list.slice();
    },

    anchorsForKP: function (code) {
      build();
      var kp = Data.kp(code);
      var ids = kp && Array.isArray(kp.anchor_ids) ? kp.anchor_ids : [];
      var out = [];
      ids.forEach(function (id) { if (byId[id]) out.push(byId[id]); });
      return out;
    },

    subjects: function () { return SUBJECTS.slice(); },

    plan: function () {
      var state = window.Store ? Store.get() : null;
      if (window.Plan && Plan.build) return Plan.build(state);
      return { startDate: '', days: [], today: null, behindDays: 0, backlog: [], order: [] };
    },

    stats: function () {
      build();
      var s = {
        total: all.length,
        bySubject: {}, byKp: {}, byDifficulty: {}, byConfidence: {},
        byType: {}, bySource: {}, suspect: 0, answerable: 0
      };
      SUBJECTS.forEach(function (k) { s.bySubject[k] = 0; });
      all.forEach(function (q) {
        s.bySubject[q.subject] = (s.bySubject[q.subject] || 0) + 1;
        if (q.kp) s.byKp[q.kp] = (s.byKp[q.kp] || 0) + 1;
        s.byDifficulty[q.difficulty] = (s.byDifficulty[q.difficulty] || 0) + 1;
        s.byConfidence[q.confidence] = (s.byConfidence[q.confidence] || 0) + 1;
        s.byType[q.type] = (s.byType[q.type] || 0) + 1;
        s.bySource[q.source] = (s.bySource[q.source] || 0) + 1;
        if (isSuspect(q)) s.suspect++;
        else s.answerable++;
      });
      return s;
    }
  };

  window.Data = Data;
})();
