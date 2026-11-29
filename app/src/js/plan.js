/* plan.js — C2：30 天计划排期算法（接口见 APP-CONTRACT 第 6 节，替换 C0 fallback） */
(function () {
  'use strict';

  var START_DATE = '2026-10-28';
  var TOTAL_DAYS = 30;
  var REVIEW_DAYS = [7, 14, 21, 28];
  var MOCK_DAY = 30;
  var MAX_KP_PER_DAY = 2;
  var REVIEW_QUESTIONS = 20;
  var MOCK_QUESTIONS = 30;
  var REVIEW_KP_WINDOW = 6;

  function pad2(n) { return String(n).padStart(2, '0'); }

  function parseISO(iso) {
    var m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(String(iso || ''));
    if (!m) return null;
    return new Date(Date.UTC(Number(m[1]), Number(m[2]) - 1, Number(m[3])));
  }

  function toISO(d) {
    return d.getUTCFullYear() + '-' + pad2(d.getUTCMonth() + 1) + '-' + pad2(d.getUTCDate());
  }

  function addDays(iso, n) {
    var d = parseISO(iso);
    if (!d) return iso;
    d.setUTCDate(d.getUTCDate() + n);
    return toISO(d);
  }

  function diffDays(a, b) {
    var da = parseISO(a), db = parseISO(b);
    if (!da || !db) return 0;
    return Math.round((db - da) / 86400000);
  }

  /* 今天：localStorage 覆盖（任务卡）> window 覆盖（C0 fallback 兼容）> 真实今天 */
  function readOverride() {
    try {
      var v = window.localStorage && window.localStorage.getItem('__todayOverride');
      if (v) return String(v).trim();
    } catch (e) { /* 隐私模式 / file:// 读不到，忽略 */ }
    if (window.__todayOverride) return String(window.__todayOverride);
    return '';
  }

  function todayISO() {
    var ov = readOverride();
    if (parseISO(ov)) return ov;
    if (window.App && App.todayISO) return App.todayISO();
    var d = new Date();
    return toISO(new Date(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate())));
  }

  function dayType(n) {
    if (n === MOCK_DAY) return 'mock';
    return REVIEW_DAYS.indexOf(n) >= 0 ? 'review' : 'learn';
  }

  /* 前置拓扑排序；同层按考试权重降序；环/悬空前缀按权重兜底追加 */
  function orderKps(kps) {
    /* 2026-11-29：铁路专业知识点（plan:false）只进题库与自由漫游，不排进 30 天计划 */
    kps = (kps || []).filter(function (k) { return k && k.plan !== false; });
    var valid = {};
    kps.forEach(function (k) { if (k && k.code) valid[k.code] = true; });
    var pool = {};
    kps.forEach(function (k) { pool[k.code] = k; });

    function prereqOf(k) {
      return (Array.isArray(k.prereq) ? k.prereq : []).filter(function (c) {
        return valid[c] && c !== k.code;
      });
    }
    function weight(k) { return Number(k.weight) || 0; }
    function pick(set) {
      var best = null;
      set.forEach(function (k) { if (!best || weight(k) > weight(best)) best = k; });
      return best;
    }

    var ready = kps.filter(function (k) { return prereqOf(k).length === 0; });
    var pending = kps.filter(function (k) { return prereqOf(k).length > 0; });
    var placed = {}, out = [];

    while (true) {
      var cur = pick(ready.filter(function (k) { return !placed[k.code]; }));
      if (!cur) break;
      placed[cur.code] = true;
      out.push(cur);
      pending.forEach(function (k) {
        if (placed[k.code]) return;
        if (prereqOf(k).every(function (c) { return placed[c]; })) ready.push(k);
      });
    }
    /* 拓扑走不通（成环）时按权重补齐，保证知识点一个不丢 */
    while (pending.length) {
      var rest = pending.filter(function (k) { return !placed[k.code]; });
      if (!rest.length) break;
      var next = pick(rest) || rest[0];
      placed[next.code] = true;
      out.push(next);
    }
    return out;
  }

  /* 知识点分配到学习日：尽量每天 2 个，余下的补到后面的日子 */
  function allocate(learnDayNums, ordered) {
    var byDay = {};
    var caps = {};
    var want2 = Math.max(0, ordered.length - learnDayNums.length);
    learnDayNums.forEach(function (d, i) {
      byDay[d] = [];
      caps[d] = i < want2 ? 2 : 1;
    });
    var ptr = 0;
    learnDayNums.forEach(function (d) {
      while (byDay[d].length < caps[d] && ptr < ordered.length) byDay[d].push(ordered[ptr++].code);
    });
    return { byDay: byDay, left: ordered.slice(ptr).map(function (k) { return k.code; }) };
  }

  /* 追赶：过去学习日里没开始的 KP 顺延；未来学习日按拓扑序重排后重新装填，单日 ≤2 且尽量不空 */
  function reschedule(byDay, learnDayNums, todayNum, started, topoIndex) {
    var moving = [];
    var rescheduledDays = [];
    learnDayNums.forEach(function (d) {
      if (d >= todayNum) return;
      var keep = [];
      byDay[d].forEach(function (c) { (started(c) ? keep : moving).push(c); });
      if (byDay[d].length !== keep.length) rescheduledDays.push(d);
      byDay[d] = keep;
    });
    if (!moving.length) {
      return { backlog: [], rescheduledDays: rescheduledDays, movedCount: 0 };
    }

    var future = learnDayNums.filter(function (d) { return d >= todayNum; });
    var seq = [];
    future.forEach(function (d) {
      (byDay[d] || []).forEach(function (c) { seq.push(c); });
    });
    seq = seq.concat(moving);
    seq.sort(function (a, b) {
      var ia = topoIndex[a] === undefined ? Number.MAX_SAFE_INTEGER : topoIndex[a];
      var ib = topoIndex[b] === undefined ? Number.MAX_SAFE_INTEGER : topoIndex[b];
      return ia - ib;
    });

    future.forEach(function (d) { byDay[d] = []; });
    var ptr = 0;
    var daysLeft = future.length;
    future.forEach(function (d) {
      if (ptr >= seq.length) { daysLeft--; return; }
      var remaining = seq.length - ptr;
      var cap = Math.min(MAX_KP_PER_DAY, Math.max(1, remaining - (daysLeft - 1)));
      while (byDay[d].length < cap && ptr < seq.length) byDay[d].push(seq[ptr++]);
      daysLeft--;
    });

    var placed = {};
    future.forEach(function (d) {
      byDay[d].forEach(function (c) { placed[c] = true; });
    });
    var movedCount = moving.filter(function (c) { return placed[c]; }).length;
    return {
      backlog: seq.slice(ptr),
      rescheduledDays: rescheduledDays,
      movedCount: movedCount
    };
  }

  function kpMeta(code) {
    var kp = (window.Data && Data.kp) ? Data.kp(code) : null;
    var available = (window.Data && Data.questionsByKP)
      ? Data.questionsByKP(code).length
      : Number(kp && kp.question_count) || 0;
    var target = Number(kp && kp.target_count) || Math.max(available, 8);
    return {
      code: code,
      name: (kp && kp.name) || code,
      targetCount: target,
      availableCount: available,
      weight: Number(kp && kp.weight) || 0
    };
  }

  /* 当天题量：每个 KP 取 min(目标, 实际)，至少 1，避免题库不足时排出做不完的任务 */
  function learnQuestionCount(metas) {
    if (!metas.length) return 0;
    var sum = 0;
    metas.forEach(function (m) {
      sum += Math.max(1, Math.min(m.targetCount, m.availableCount || m.targetCount));
    });
    return sum;
  }

  window.Plan = {
    TOTAL_DAYS: TOTAL_DAYS,
    MAX_KP_PER_DAY: MAX_KP_PER_DAY,
    REVIEW_DAYS: REVIEW_DAYS.slice(),
    MOCK_DAY: MOCK_DAY,
    todayISO: todayISO,

    build: function (state) {
      var st = state || (window.Store && Store.get ? Store.get() : null) ||
        { kp: {}, plan: { checkins: {} } };
      var kps = (window.Data && Data.kps) ? Data.kps() : [];
      var today = todayISO();
      var startDate = (st.plan && st.plan.startDate) || START_DATE;
      if (!parseISO(startDate)) startDate = START_DATE;
      if (!parseISO(today)) today = startDate;

      var ordered = orderKps(kps);
      var codes = ordered.map(function (k) { return k.code; });

      var days = [];
      for (var n = 1; n <= TOTAL_DAYS; n++) {
        days.push({
          day: n,
          date: addDays(startDate, n - 1),
          type: dayType(n),
          kps: [],
          questionCount: 0,
          status: 'pending'
        });
      }
      var learnDayNums = days.filter(function (x) { return x.type === 'learn'; })
        .map(function (x) { return x.day; });

      var alloc = allocate(learnDayNums, ordered);
      /* 顺延会掏空过去天，复习日要按“这一周本来要学什么”回顾，先留一份原始分配 */
      var plannedByDay = {};
      learnDayNums.forEach(function (d) { plannedByDay[d] = alloc.byDay[d].slice(); });
      var todayNum = diffDays(startDate, today) + 1;

      function started(code) {
        var k = st.kp && st.kp[code];
        return !!(k && k.seen);
      }

      /* 已开始但先修还没学：不能留在过去日，否则计划顺序会倒置，随未开始的 KP 一起顺延 */
      function anchored(code) {
        if (!started(code)) return false;
        var kp = (window.Data && Data.kp) ? Data.kp(code) : null;
        var pre = (kp && Array.isArray(kp.prereq)) ? kp.prereq : [];
        return pre.every(function (p) {
          return !(window.Data && Data.kp && Data.kp(p)) || started(p);
        });
      }

      var topoIndex = {};
      codes.forEach(function (c, i) { topoIndex[c] = i; });
      var moved = reschedule(alloc.byDay, learnDayNums, todayNum, anchored, topoIndex);
      var backlog = moved.backlog.concat(alloc.left);
      var rescheduledDays = moved.rescheduledDays;

      var byNum = {};
      days.forEach(function (x) { byNum[x.day] = x; });

      days.forEach(function (x) {
        if (x.type === 'learn') {
          x.kps = (alloc.byDay[x.day] || []).map(kpMeta);
          x.questionCount = learnQuestionCount(x.kps);
          return;
        }
        /* 复习日不排新 KP：按时间顺序回顾上一复习日以来的 KP（保持前置顺序） */
        var since = 0;
        REVIEW_DAYS.forEach(function (r) { if (r < x.day && r > since) since = r; });
        var recent = [];
        for (var d = since + 1; d < x.day; d++) {
          (plannedByDay[d] || []).forEach(function (c) {
            if (recent.indexOf(c) < 0) recent.push(c);
          });
        }
        x.kps = recent.slice(-REVIEW_KP_WINDOW).map(kpMeta);
        x.questionCount = REVIEW_QUESTIONS;
      });

      /* 模考日：综合回顾，权重最高的几个 KP 作为提示 */
      var mockKps = codes.map(kpMeta).sort(function (a, b) { return b.weight - a.weight; })
        .slice(0, MAX_KP_PER_DAY);
      byNum[MOCK_DAY].kps = mockKps;
      byNum[MOCK_DAY].questionCount = MOCK_QUESTIONS;

      var checkins = (st.plan && st.plan.checkins) || {};
      var dayStatusOverride = (st.plan && st.plan.dayStatus) || {};

      function learnSeen(x) {
        if (!x.kps.length) return false;
        return x.kps.every(function (m) { return started(m.code); });
      }

      days.forEach(function (x) {
        if (dayStatusOverride[x.day]) { x.status = dayStatusOverride[x.day]; return; }
        if (x.date === today) {
          x.status = x.type === 'learn'
            ? (learnSeen(x) ? 'done' : checkins[x.date] ? 'partial' : 'pending')
            : (checkins[x.date] ? 'partial' : 'pending');
          return;
        }
        if (x.date < today) {
          var done = x.type === 'learn' ? learnSeen(x) : !!checkins[x.date];
          if (done) x.status = 'done';
          else x.status = rescheduledDays.indexOf(x.day) >= 0 ? 'rescheduled' : 'partial';
          return;
        }
        x.status = rescheduledDays.indexOf(x.day) >= 0 ? 'rescheduled' : 'pending';
      });

      var behindDays = days.filter(function (x) {
        return x.date < today && x.type === 'learn' && x.status !== 'done';
      }).length;
      var pendingKps = days.reduce(function (acc, x) {
        if (x.date >= today && x.type === 'learn') {
          x.kps.forEach(function (m) { if (!started(m.code)) acc++; });
        }
        return acc;
      }, 0) + backlog.filter(function (c) { return !started(c); }).length;

      var todayDay = days.filter(function (x) { return x.date === today; })[0] ||
        (today < days[0].date ? days[0] : days[days.length - 1]);

      var backlogDetail = backlog.map(kpMeta);

      return {
        startDate: startDate,
        endDate: days[days.length - 1].date,
        todayDate: today,
        today: todayDay,
        days: days,
        behindDays: behindDays,
        pendingKps: pendingKps,
        movedKps: moved.movedCount,
        rescheduledDays: rescheduledDays,
        backlog: backlog,
        backlogKps: backlogDetail,
        order: codes,
        kpTotal: codes.length,
        learnDays: learnDayNums.length,
        overridden: !!parseISO(readOverride())
      };
    }
  };
})();
