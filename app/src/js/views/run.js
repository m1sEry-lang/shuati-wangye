/* views/run.js — C5：无尽模式（抽题/生命/计时/连击/特殊房间/结算） */
(function () {
  'use strict';

  var LETTERS = ['A', 'B', 'C', 'D', 'E', 'F'];
  var START_LIVES = 3;
  var MAX_LIVES = 5;
  var SLOT_MAX = 3;
  var EASY = 60000, MID = 75000, HARD = 90000, HARD_ROOM = 120000, SPEED_ROOM = 45000;

  var LIVE = null;
  var rootEl = null;
  var offTopbar = null;
  var intro = { carried: [] };
  var runToken = 0;

  function nowISO() { return new Date().toISOString(); }

  function el(tag, cls, text) {
    var e = document.createElement(tag);
    if (cls) e.className = cls;
    if (text !== undefined && text !== null) e.textContent = String(text);
    return e;
  }

  function button(label, cls, onClick) {
    var b = el('button', cls);
    b.type = 'button';
    b.textContent = label;
    if (onClick) b.addEventListener('click', onClick);
    return b;
  }

  function clear(node) { if (node) node.innerHTML = ''; }

  function clamp(n, a, b) { return Math.max(a, Math.min(b, n)); }

  function lettersOf(s) {
    return String(s === undefined || s === null ? '' : s)
      .toUpperCase().replace(/[^A-Z]/g, '').split('').sort().join('');
  }

  function normText(s) {
    return String(s === undefined || s === null ? '' : s)
      .replace(/　/g, ' ').trim().toLowerCase().replace(/\s+/g, '');
  }

  function fmtTime(ms) {
    var sec = Math.max(0, Math.ceil(ms / 1000));
    var m = Math.floor(sec / 60);
    var s = sec % 60;
    return (m < 10 ? '0' : '') + m + ':' + (s < 10 ? '0' : '') + s;
  }

  function fmtDuration(ms) {
    var sec = Math.round(ms / 1000);
    var m = Math.floor(sec / 60);
    var s = sec % 60;
    return m + ' 分 ' + (s < 10 ? '0' : '') + s + ' 秒';
  }

  function totalAttempts(state) {
    var n = 0;
    var p = state.progress || {};
    Object.keys(p).forEach(function (qid) { n += Number(p[qid] && p[qid].attempts) || 0; });
    return n;
  }

  function lengthFor(attempts) {
    if (attempts < 100) return 10;
    if (attempts < 250) return 12;
    if (attempts < 400) return 14;
    return 18;
  }

  function lengthHint(n) {
    return n <= 12 ? '约 5–8 分钟' : '约 8–15 分钟';
  }

  function comboMult(c) {
    if (c >= 4) return 2;
    if (c === 3) return 1.5;
    if (c === 2) return 1.2;
    return 1;
  }

  function multiplierText(c) {
    var m = comboMult(c);
    return m === 1 ? '' : ' ×' + m;
  }

  function isChoice(q) { return q.type === 'single' || q.type === 'multi'; }

  function answerable(q) {
    if (!q || Data.isSuspect(q)) return false;
    if (q.type === 'fill') return String(q.answer == null ? '' : q.answer).trim() !== '';
    if (q.type === 'single' || q.type === 'multi') {
      if (!q.answer_letters) return false;
      return Array.isArray(q.options) && q.options.length > 0;
    }
    return false;
  }

  function categoryOf(q) {
    if (q.difficulty <= 2) return 'easy';
    if (q.difficulty === 3) return 'mid';
    return 'hard';
  }

  function difficultyCounts(n) {
    var easy = Math.round(n * 0.3);
    var mid = Math.round(n * 0.5);
    var hard = n - easy - mid;
    if (hard < 0) { mid += hard; hard = 0; }
    return { easy: Math.max(0, easy), mid: Math.max(0, mid), hard: Math.max(0, hard) };
  }

  function mulberry32(seed) {
    var a = seed >>> 0;
    return function () {
      a |= 0; a = (a + 0x6D2B79F5) | 0;
      var t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  function wrongKpSet(state) {
    var out = {};
    Object.keys(state.mistakes || {}).forEach(function (qid) {
      var m = state.mistakes[qid];
      if (m && m.removedAt === null) {
        var q = Data.byId(qid);
        if (q && q.kp) out[q.kp] = true;
      }
    });
    return out;
  }

  function buildWeightFn(state) {
    var bad = wrongKpSet(state);
    return function (q) {
      var k = (state.kp && state.kp[q.kp]) || {};
      var mastery = typeof k.mastery === 'number' ? k.mastery : 0;
      return 1 + (1 - mastery) * 2 + (bad[q.kp] ? 1 : 0);
    };
  }

  function weightedPick(list, used, weightFn, rng) {
    var cands = [];
    for (var i = 0; i < list.length; i++) {
      if (!used[list[i].id]) cands.push(list[i]);
    }
    if (!cands.length) return null;
    var total = 0;
    var ws = [];
    for (var j = 0; j < cands.length; j++) {
      var w = Math.max(0.0001, Number(weightFn(cands[j])) || 0.0001);
      ws.push(w);
      total += w;
    }
    var r = rng() * total;
    for (var k = 0; k < cands.length; k++) {
      r -= ws[k];
      if (r <= 0) return cands[k];
    }
    return cands[cands.length - 1];
  }

  function rollSpecial(state, rng, forced) {
    if (forced === 'none') return null;
    if (forced === 'hard' || forced === 'speed') return forced;
    var rs = state.runStats || {};
    var since = typeof rs.runsSinceSpecial === 'number' ? rs.runsSinceSpecial : 2;
    if (since === 0) return null;
    if (since < 3 && rng() >= 0.25) return null;
    if (rs.lastSpecialType === 'hard') return 'speed';
    if (rs.lastSpecialType === 'speed') return 'hard';
    return rng() < 0.5 ? 'hard' : 'speed';
  }

  function buildQuestions(state, rng, length, specialType) {
    var all = Data.all().filter(answerable);
    var buckets = { easy: [], mid: [], hard: [] };
    all.forEach(function (q) { buckets[categoryOf(q)].push(q); });
    var weightFn = buildWeightFn(state);
    var used = {};

    function draw(cat) {
      var order = cat === 'easy' ? ['easy', 'mid', 'hard']
        : cat === 'mid' ? ['mid', 'easy', 'hard'] : ['hard', 'mid', 'easy'];
      for (var i = 0; i < order.length; i++) {
        var q = weightedPick(buckets[order[i]], used, weightFn, rng);
        if (q) { used[q.id] = true; return q; }
      }
      return null;
    }

    var counts = difficultyCounts(length);
    var nE = counts.easy, nM = counts.mid, nH = counts.hard;
    var hardQ = null;
    var speedQs = [];
    var special = specialType;

    if (special === 'hard') {
      hardQ = draw('hard');
      if (!hardQ) special = null;
      else nH = Math.max(0, nH - 1);
    } else if (special === 'speed') {
      for (var i = 0; i < 3; i++) {
        var sq = draw('easy');
        if (sq) speedQs.push(sq);
      }
      if (speedQs.length < 3) {
        special = null;
        speedQs = [];
      } else {
        var cut = 3;
        var t = Math.min(nE, cut); nE -= t; cut -= t;
        t = Math.min(nM, cut); nM -= t; cut -= t;
        t = Math.min(nH, cut); nH -= t; cut -= t;
      }
    }

    var pool = { easy: [], mid: [], hard: [] };
    var count, q;
    for (count = 0; count < nE; count++) { q = draw('easy'); if (q) pool.easy.push(q); }
    for (count = 0; count < nM; count++) { q = draw('mid'); if (q) pool.mid.push(q); }
    for (count = 0; count < nH; count++) { q = draw('hard'); if (q) pool.hard.push(q); }

    var seq = [];
    var pattern = ['easy', 'mid', 'mid', 'hard'];
    var pi = 0;
    while (pool.easy.length + pool.mid.length + pool.hard.length > 0) {
      var cat = pattern[pi % pattern.length];
      pi++;
      if (!pool[cat].length) {
        var alt = ['mid', 'easy', 'hard'].filter(function (x) { return pool[x].length; })[0];
        if (!alt) break;
        cat = alt;
      }
      seq.push({ q: pool[cat].shift(), room: 'normal' });
    }

    if (special === 'hard' && hardQ) {
      var hp = clamp(Math.round(seq.length * 0.55), 1, seq.length);
      seq.splice(hp, 0, { q: hardQ, room: 'hard' });
    } else if (special === 'speed' && speedQs.length === 3) {
      var sp = clamp(Math.round((seq.length + 3) * 0.35), 0, seq.length);
      var block = speedQs.map(function (sq) { return { q: sq, room: 'speed' }; });
      Array.prototype.splice.apply(seq, [sp, 0].concat(block));
    } else {
      special = null;
    }

    return { list: seq, specialType: special, fullLength: length };
  }

  function preflightImages(list) {
    var checks = [];
    list.forEach(function (entry) {
      var q = entry.q;
      var srcs = (q.images || []).concat(q.option_images || []);
      srcs.forEach(function (src) {
        if (!src) return;
        checks.push(new Promise(function (resolve) {
          var img = new Image();
          var settled = false;
          function done(ok) {
            if (settled) return;
            settled = true;
            resolve({ qid: q.id, ok: ok });
          }
          img.onload = function () { done(true); };
          img.onerror = function () { done(false); };
          img.src = src;
          setTimeout(function () { done(false); }, 2000);
        }));
      });
    });
    if (!checks.length) return Promise.resolve({});
    return Promise.all(checks).then(function (results) {
      var bad = {};
      results.forEach(function (r) { if (!r.ok) bad[r.qid] = true; });
      return bad;
    });
  }

  /* ---------- 计时 ---------- */

  function makeTimer(limitMs, onExpire) {
    return {
      limitMs: limitMs, remainingMs: limitMs, deadline: 0,
      paused: true, expired: false, interval: null, onExpire: onExpire, speed: false
    };
  }

  function tickTimer(t) {
    if (!t || t.paused || t.expired) return;
    var rem = Math.max(0, t.deadline - Date.now());
    t.remainingMs = rem;
    updateTimerText(rem);
    if (rem <= 0) {
      t.expired = true;
      if (t.onExpire) t.onExpire();
    }
  }

  function startTimer(t, ms) {
    if (!t) return;
    if (t.interval) clearInterval(t.interval);
    t.limitMs = ms;
    t.remainingMs = ms;
    t.deadline = Date.now() + ms;
    t.paused = false;
    t.expired = false;
    t.interval = setInterval(function () { tickTimer(t); }, 200);
    tickTimer(t);
  }

  function pauseTimer(t) {
    if (!t || t.paused) return;
    t.remainingMs = Math.max(0, t.deadline - Date.now());
    t.paused = true;
  }

  function resumeTimer(t) {
    if (!t || !t.paused || t.expired) return;
    t.deadline = Date.now() + t.remainingMs;
    t.paused = false;
    tickTimer(t);
  }

  function stopTimer(t) {
    if (t && t.interval) {
      clearInterval(t.interval);
      t.interval = null;
    }
  }

  function updateTimerText(rem) {
    if (!LIVE || !LIVE.dom || !LIVE.dom.timer) return;
    var t = LIVE.dom.timer;
    t.textContent = fmtTime(rem);
    t.classList.toggle('low', rem < 10000);
  }

  /* ---------- 暂停 ---------- */

  function pauseGame(reason) {
    if (!LIVE || LIVE.finished) return;
    LIVE.pauseReasons[reason] = true;
    if (!LIVE.pauseStart) LIVE.pauseStart = Date.now();
    if (LIVE.timer) pauseTimer(LIVE.timer);
  }

  function resumeGame(reason) {
    if (!LIVE || LIVE.finished) return;
    delete LIVE.pauseReasons[reason];
    if (Object.keys(LIVE.pauseReasons).length) return;
    if (LIVE.pauseStart) {
      LIVE.pausedTotal += Date.now() - LIVE.pauseStart;
      LIVE.pauseStart = null;
    }
    if (LIVE.timer) resumeTimer(LIVE.timer);
  }

  function onVisibility() {
    if (!LIVE || !LIVE.active || LIVE.finished) return;
    if (document.hidden) pauseGame('hidden');
    else resumeGame('hidden');
  }

  /* ---------- 抽题入口 ---------- */

  function sanitizeCarried(list) {
    if (!window.Items) return [];
    var avail = {};
    var out = [];
    (list || []).forEach(function (id) {
      var it = Items.get(id);
      if (!it) return;
      if (avail[id] === undefined) avail[id] = Items.count(id);
      if (avail[id] <= 0) return;
      avail[id] -= 1;
      out.push(id);
    });
    var final = [];
    var aux = 0;
    out.forEach(function (id) {
      if (final.length >= SLOT_MAX) return;
      var it = Items.get(id);
      if (it.kind === 'aid') {
        if (aux >= 1) return;
        aux += 1;
      }
      final.push(id);
    });
    return final;
  }

  function countMap(list) {
    var m = {};
    list.forEach(function (id) { m[id] = (m[id] || 0) + 1; });
    return m;
  }

  function beginRun(opts) {
    var o = opts || {};
    var token = ++runToken;
    var state = Store.get();
    var seed = typeof o.seed === 'number' ? (o.seed >>> 0) : ((Date.now() ^ Math.floor(Math.random() * 1e9)) >>> 0);
    var rng = mulberry32(seed);
    var length = o.length ? clamp(Math.floor(o.length), 4, 30) : lengthFor(totalAttempts(state));
    var specialType = rollSpecial(state, rng, o.special);
    var built = buildQuestions(state, rng, length, specialType);

    if (!built.list.length) {
      App.toast('题库里没有可抽的题', 'err');
      return Promise.resolve(false);
    }

    var carried = sanitizeCarried(o.carried || intro.carried.slice());

    return preflightImages(built.list).then(function (bad) {
      if (token !== runToken) return false;
      if (App.currentRoute().name !== 'run' && !o.debug) return false;
      var list = built.list.filter(function (entry) { return !bad[entry.q.id]; });
      var special = built.specialType;
      var speedEntries = list.filter(function (e) { return e.room === 'speed'; });
      var hardEntries = list.filter(function (e) { return e.room === 'hard'; });
      if (speedEntries.length && speedEntries.length !== 3) {
        speedEntries.forEach(function (e) { e.room = 'normal'; });
        special = null;
      }
      if (special === 'hard' && !hardEntries.length) special = null;
      if (special === 'speed' && !speedEntries.length) special = null;
      if (!list.length) {
        App.toast('可抽的题都不见了，请稍后再试', 'err');
        return false;
      }

      var speedStart = -1, speedEnd = -1;
      list.forEach(function (e, i) {
        if (e.room === 'speed') {
          if (speedStart < 0) speedStart = i;
          speedEnd = i;
        }
      });

      LIVE = {
        active: true, finished: false, seed: seed, length: list.length,
        questions: list, index: 0,
        lives: START_LIVES, score: 0, combo: 0, maxCombo: 0,
        correct: 0, answered: 0, answeredFlags: list.map(function () { return false; }),
        carried: carried.slice(), carriedLeft: countMap(carried),
        itemsUsed: 0, usedItems: [], drops: [],
        shieldActive: false, doubleNext: false,
        hintUsed: false, eliminateUsed: false, swapUsed: false, assisted: false,
        locked: false, pendingDeath: false,
        pauseReasons: {}, pausedTotal: 0, pauseStart: null,
        startedAt: Date.now(), questionStart: Date.now(),
        timer: null, dom: null, feedTimer: null,
        special: {
          type: special, bannerShown: false, result: null,
          speedStart: speedStart, speedEnd: speedEnd,
          speedAnswered: 0, speedCorrect: 0, bonus: 0, bonusAwarded: false, perfect: false
        },
        usedIds: {},
        debug: !!o.debug
      };
      list.forEach(function (e) { LIVE.usedIds[e.q.id] = true; });

      if (window.Items) {
        try { Items.ensureSeeded(); } catch (e) { /* 初始道具失败不阻塞 */ }
      }

      if (App.currentRoute().name !== 'run') App.navigate('run');
      if (rootEl && App.currentRoute().name === 'run') drawPlaying();

      if (list.length < (o.length || length)) {
        App.toast('可用题不足，本局为 ' + list.length + ' 题', 'info');
      }
      document.addEventListener('visibilitychange', onVisibility);
      enterQuestion(0);
      return true;
    }).catch(function (e) {
      console.warn('[Run] 开局失败', e);
      App.toast('开局失败，请重试', 'err');
      return false;
    });
  }

  function abortRun() {
    runToken++;
    if (LIVE) {
      stopTimer(LIVE.timer);
      if (LIVE.feedTimer) clearTimeout(LIVE.feedTimer);
    }
    document.removeEventListener('visibilitychange', onVisibility);
    LIVE = null;
  }

  /* ---------- 视图 ---------- */

  function render(root) {
    rootEl = root;
    if (offTopbar) { offTopbar(); offTopbar = null; }
    offTopbar = App.addTopbarAction({
      id: 'run-exit', label: '退出', title: '退出本局', order: 10,
      onClick: exitRun
    });
    if (LIVE && LIVE.active && !LIVE.finished) drawPlaying();
    else renderIntro();
  }

  function exitRun() {
    if (LIVE && LIVE.active && !LIVE.finished) {
      pauseGame('modal');
      App.confirm('退出本局？本局成绩不会记录').then(function (ok) {
        if (ok) {
          abortRun();
          App.navigate('home');
        } else {
          resumeGame('modal');
        }
      });
      return;
    }
    App.navigate('home');
  }

  function int(v) {
    var n = Number(v);
    return isFinite(n) ? Math.max(0, Math.floor(n)) : 0;
  }

  function stat(num, label) {
    var d = el('div', 'stat');
    d.appendChild(el('span', 'stat-num', String(num)));
    d.appendChild(el('span', 'stat-label', label));
    return d;
  }

  function renderIntro() {
    var root = rootEl;
    if (!root) return;
    var state = Store.get();
    var attempts = totalAttempts(state);
    var len = lengthFor(attempts);
    var rs = state.runStats || {};

    root.innerHTML = '';
    var view = el('div', 'view run-view run-intro');

    var hero = el('div', 'card run-hero');
    hero.appendChild(el('div', 'run-hero-title', '无尽模式'));
    hero.appendChild(el('div', 'run-hero-sub', '3 条命，答错扣命；10 题一局，越练越长。'));
    var stats = el('div', 'run-hero-stats');
    stats.appendChild(stat(len, '本局题数'));
    stats.appendChild(stat(int(rs.runs), '已完成局数'));
    stats.appendChild(stat(int(rs.bestScore), '最高分'));
    stats.appendChild(stat(window.Items ? Items.coins() : 0, '学习币'));
    hero.appendChild(stats);
    hero.appendChild(el('div', 'hint', '累计答题 ' + attempts + ' 题 · 本局预计 ' + lengthHint(len)));
    view.appendChild(hero);

    var load = el('div', 'card run-loadout');
    load.appendChild(el('div', 'card-title', '携带道具'));
    load.appendChild(el('div', 'hint', '最多 3 个；辅助型（提示/排除/看解析）最多 1 个。用掉的才会扣库存。'));
    var box = el('div', 'run-loadout-box');
    load.appendChild(box);
    view.appendChild(load);
    drawLoadout(box);

    var startBtn = button('开始一局 · ' + len + ' 题', 'btn btn-primary btn-block run-start', null);
    startBtn.addEventListener('click', function () {
      startBtn.disabled = true;
      startBtn.classList.add('disabled');
      startBtn.textContent = '准备中…';
      beginRun({ carried: intro.carried.slice() }).then(function (ok) {
        if (!ok) {
          startBtn.disabled = false;
          startBtn.classList.remove('disabled');
          startBtn.textContent = '开始一局 · ' + lengthFor(totalAttempts(Store.get())) + ' 题';
        }
      });
    });
    view.appendChild(startBtn);

    var shopRow = el('div', 'run-shop-row');
    shopRow.appendChild(el('span', 'muted', '无道具通关额外 +30 币、+1 普通道具'));
    var shopBtn = button('道具商店', 'btn btn-ghost', function () {
      if (window.Items) Items.openShop();
    });
    shopRow.appendChild(shopBtn);
    view.appendChild(shopRow);

    var rules = el('div', 'card run-rules');
    rules.appendChild(el('div', 'card-title', '规则速览'));
    [
      '计分：基础分 100–180，答得越快速度奖励越高；连击最高 ×2。',
      '特殊房间：难题房（1 题 120 秒，得分 ×1.5）或速通房（3 题共享 45 秒）。每 3 局至少一次，不连续出现。',
      '生命：答错 / 超时扣 1 条命；护盾可抵一次；复活、连胜回血最多加到 5 条命。',
      '掉落：首次完成、第一次就答对、错题连续答对 3 次移出，都会掉道具。',
      '学习记录：用提示/排除后答对按“半掌握”；看解析、答错、超时按错题记录。'
    ].forEach(function (t) {
      rules.appendChild(el('div', 'run-rule-line', t));
    });
    view.appendChild(rules);

    root.appendChild(view);
  }

  function drawLoadout(box) {
    if (!box) return;
    clear(box);
    if (!window.Items) {
      box.appendChild(el('div', 'empty', '道具模块还没加载。'));
      return;
    }
    intro.carried = sanitizeCarried(intro.carried);

    var slots = el('div', 'run-slots');
    for (var i = 0; i < SLOT_MAX; i++) {
      var id = intro.carried[i];
      var slot = el('div', 'run-slot' + (id ? ' filled' : ' empty'));
      if (id) {
        var it = Items.get(id);
        slot.appendChild(el('span', 'run-slot-glyph', it ? it.glyph : '?'));
        slot.appendChild(el('span', 'run-slot-name', it ? it.name : id));
        slot.title = '点击取下';
        slot.addEventListener('click', function (idx) {
          intro.carried.splice(idx, 1);
          drawLoadout(box);
        }.bind(null, i));
      } else {
        slot.appendChild(el('span', 'run-slot-name', '空'));
      }
      slots.appendChild(slot);
    }
    box.appendChild(slots);

    var pick = el('div', 'run-pick-list');
    var any = false;
    Items.catalog().forEach(function (it) {
      var c = Items.count(it.id);
      if (c <= 0) return;
      any = true;
      var row = el('div', 'run-pick-row');
      row.appendChild(el('span', 'item-icon' + (it.kind === 'aid' ? ' aid' : ''), it.glyph));
      var main = el('div', 'run-pick-main');
      var title = el('div', 'run-pick-title');
      title.appendChild(el('span', 'run-pick-name', it.name));
      if (it.kind === 'aid') title.appendChild(el('span', 'item-tag', '辅助'));
      main.appendChild(title);
      main.appendChild(el('div', 'run-pick-desc', it.desc));
      row.appendChild(main);
      var side = el('div', 'run-pick-side');
      side.appendChild(el('span', 'run-pick-count', '×' + c));
      var reason = canAddCarried(it.id);
      var b = button('带上', 'btn run-pick-add', function () {
        var why = canAddCarried(it.id);
        if (why) { App.toast(why, 'info'); return; }
        intro.carried.push(it.id);
        drawLoadout(box);
      });
      if (reason) { b.disabled = true; b.classList.add('disabled'); b.title = reason; }
      side.appendChild(b);
      row.appendChild(side);
      pick.appendChild(row);
    });
    if (!any) pick.appendChild(el('div', 'empty', '库存里还没有道具。商店可以买，答题也会掉。'));
    box.appendChild(pick);
  }

  function canAddCarried(id) {
    if (intro.carried.length >= SLOT_MAX) return '道具槽已满（最多 3 个）';
    var it = Items.get(id);
    if (!it) return '没有这个道具';
    var used = intro.carried.filter(function (x) { return x === id; }).length;
    if (used >= Items.count(id)) return '库存不够';
    if (it.kind === 'aid') {
      var hasAid = intro.carried.some(function (x) {
        var o = Items.get(x);
        return o && o.kind === 'aid';
      });
      if (hasAid) return '辅助型最多带 1 个';
    }
    return '';
  }

  /* ---------- 无尽答题 ---------- */

  function drawPlaying() {
    var root = rootEl;
    if (!root || !LIVE || !LIVE.active) return;
    var entry = LIVE.questions[LIVE.index];
    if (!entry) return;

    root.innerHTML = '';
    var view = el('div', 'view run-view run-playing');

    var hud = el('div', 'run-hud');
    var lives = el('div', 'run-lives');
    var timer = el('div', 'run-timer', '--:--');
    var right = el('div', 'run-hud-right');
    var combo = el('div', 'run-combo');
    var score = el('div', 'run-score');
    right.appendChild(combo);
    right.appendChild(score);
    hud.appendChild(lives);
    hud.appendChild(timer);
    hud.appendChild(right);
    view.appendChild(hud);

    var progRow = el('div', 'run-progress-row');
    var bar = el('div', 'run-progress');
    var fill = el('span');
    bar.appendChild(fill);
    var pos = el('div', 'run-pos');
    progRow.appendChild(bar);
    progRow.appendChild(pos);
    view.appendChild(progRow);

    var banner = el('div', 'run-special-banner hidden');
    view.appendChild(banner);

    var card = el('div', 'card run-q-card');
    var meta = el('div', 'run-q-meta');
    meta.appendChild(el('span', 'badge', entry.q.subject || '未分类'));
    if (entry.q.kp) meta.appendChild(el('span', 'badge mute', entry.q.kp));
    meta.appendChild(el('span', 'badge mute', entry.q.type === 'multi' ? '多选' : entry.q.type === 'fill' ? '填空' : '单选'));
    var stars = '';
    for (var s = 1; s <= 5; s++) stars += s <= entry.q.difficulty ? '★' : '☆';
    meta.appendChild(el('span', 'run-stars', stars));
    if (entry.room === 'hard') meta.appendChild(el('span', 'badge warn', '难题房'));
    if (entry.room === 'speed') meta.appendChild(el('span', 'badge warn', '速通房'));
    card.appendChild(meta);

    if (entry.q.material) {
      var mat = el('div', 'run-material');
      if (entry.q.material_title) mat.appendChild(el('div', 'run-material-title', entry.q.material_title));
      mat.appendChild(el('pre', 'run-material-text', entry.q.material));
      card.appendChild(mat);
    }

    card.appendChild(el('div', 'run-stem', entry.q.stem));

    if (entry.q.images && entry.q.images.length) {
      var imgs = el('div', 'run-imgs');
      entry.q.images.forEach(function (src) { imgs.appendChild(runImage(src)); });
      card.appendChild(imgs);
    }

    var answerHost = el('div', 'run-answer-host');
    card.appendChild(answerHost);

    var hintHost = el('div', 'run-hint-host');
    card.appendChild(hintHost);

    var feedback = el('div', 'run-feedback-host hidden');
    card.appendChild(feedback);

    var submitRow = el('div', 'row run-submit-row');
    var submitBtn = button(entry.q.type === 'fill' ? '提交答案' : '提交', 'btn btn-primary run-submit', submitCurrent);
    submitRow.appendChild(submitBtn);
    submitRow.appendChild(el('span', 'hint', entry.room === 'speed' ? '答错不扣命' : '答错扣 1 条命'));
    card.appendChild(submitRow);
    view.appendChild(card);

    var itemWrap = el('div', 'run-itembar');
    view.appendChild(itemWrap);

    root.appendChild(view);

    LIVE.dom = {
      timer: timer, lives: lives, combo: combo, score: score, progress: fill, pos: pos,
      banner: banner, opts: null, fill: null, submit: submitBtn,
      feedback: feedback, feedbackHost: card, hintHost: hintHost,
      itemBar: itemWrap, answerHost: answerHost
    };

    buildAnswerArea(answerHost, entry);
    updateHud();
    drawItemBar();
    updateBanner();
    if (LIVE.timer) updateTimerText(LIVE.timer.remainingMs);
  }

  function runImage(src) {
    var img = el('img', 'run-img');
    img.loading = 'lazy';
    img.alt = '题目图片';
    img.src = src;
    img.addEventListener('click', function () {
      var big = el('img', 'run-img-zoom');
      big.src = src;
      big.alt = '题目图片放大';
      App.openModal({ title: '图片（点击空白处关闭）', content: big });
    });
    return img;
  }

  function buildAnswerArea(host, entry) {
    var q = entry.q;
    if (q.type === 'fill') {
      var field = el('div', 'field run-fill-field');
      field.appendChild(el('label', 'field-label', '填写答案（数字/表达式）'));
      var input = el('input', 'run-fill');
      input.type = 'text';
      input.placeholder = '输入后提交';
      input.setAttribute('aria-label', '填空题作答');
      input.addEventListener('keydown', function (e) {
        if (e.key === 'Enter') { e.preventDefault(); submitCurrent(); }
      });
      field.appendChild(input);
      host.appendChild(field);
      LIVE.dom.fill = input;
      input.focus();
      return;
    }

    var grid = el('div', 'run-opts' + (q.type === 'multi' ? ' run-opts-multi' : ''));
    grid.appendChild(el('div', 'hint', q.type === 'multi' ? '多选题：选出全部正确项后提交' : '选一个答案'));
    LIVE.dom.opts = [];
    q.options.forEach(function (text, i) {
      var letter = LETTERS[i] || String(i + 1);
      var opt = el('button', 'run-opt');
      opt.type = 'button';
      opt.dataset.letter = letter;
      opt.appendChild(el('span', 'run-opt-letter', letter));
      var body = el('span', 'run-opt-body');
      if (q.option_images && q.option_images[i]) body.appendChild(runImage(q.option_images[i]));
      if (text != null && String(text) !== letter) body.appendChild(el('span', 'run-opt-text', text));
      opt.appendChild(body);
      opt.addEventListener('click', function () {
        if (LIVE.locked || LIVE.finished) return;
        if (q.type === 'multi') {
          opt.classList.toggle('selected');
        } else {
          LIVE.dom.opts.forEach(function (o) { o.node.classList.remove('selected'); });
          opt.classList.add('selected');
        }
      });
      grid.appendChild(opt);
      LIVE.dom.opts.push({ letter: letter, node: opt });
    });
    host.appendChild(grid);
  }

  function selectedLetters() {
    if (!LIVE || !LIVE.dom || !LIVE.dom.opts) return '';
    return LIVE.dom.opts.filter(function (o) {
      return o.node.classList.contains('selected');
    }).map(function (o) { return o.letter; }).sort().join('');
  }

  function grade(q, picked) {
    if (q.type === 'fill') {
      var val = normText(picked);
      if (!val) return { correct: false, empty: true };
      var ans = String(q.answer == null ? '' : q.answer);
      var right = val === normText(ans);
      if (!right && ans.indexOf('/') >= 0) {
        right = String(picked).replace(/　/g, ' ').trim() === ans.trim();
      }
      return { correct: right };
    }
    if (!picked) return { correct: false, empty: true };
    return { correct: lettersOf(picked) === lettersOf(q.answer_letters) };
  }

  function correctLabel(q) {
    if (q.type === 'fill') return String(q.answer == null ? '' : q.answer);
    return q.answer_letters || String(q.answer || '').replace(/[^A-Za-z]/g, '').toUpperCase() || '—';
  }

  function updateHud() {
    if (!LIVE || !LIVE.dom) return;
    var d = LIVE.dom;
    var hearts = '';
    for (var i = 0; i < MAX_LIVES; i++) hearts += i < LIVE.lives ? '♥' : '♡';
    d.lives.textContent = '生命 ' + LIVE.lives + '　' + hearts;
    d.combo.textContent = '连击 ' + LIVE.combo + multiplierText(LIVE.combo);
    d.score.textContent = LIVE.score + ' 分';
    var answered = LIVE.answeredFlags.filter(Boolean).length;
    d.pos.textContent = '第 ' + Math.min(LIVE.index + 1, LIVE.length) + ' / ' + LIVE.length + ' 题';
    d.progress.style.width = Math.round(answered / LIVE.length * 100) + '%';
  }

  function updateBanner() {
    if (!LIVE || !LIVE.dom || !LIVE.dom.banner) return;
    var entry = LIVE.questions[LIVE.index];
    var b = LIVE.dom.banner;
    if (!entry || entry.room === 'normal' || !LIVE.special.type) {
      b.classList.add('hidden');
      return;
    }
    b.classList.remove('hidden');
    b.textContent = entry.room === 'hard'
      ? '难题房 · 1 题 120 秒 · 得分 ×1.5'
      : '速通房 · 3 题共享 45 秒 · 答错不扣命';
  }

  function drawItemBar() {
    if (!LIVE || !LIVE.dom) return;
    var wrap = LIVE.dom.itemBar;
    if (!wrap) return;
    clear(wrap);
    var ids = Object.keys(LIVE.carriedLeft);
    if (!ids.length) {
      wrap.appendChild(el('span', 'hint', '本局没有携带道具'));
      return;
    }
    ids.forEach(function (id) {
      var left = LIVE.carriedLeft[id];
      if (!left) return;
      var it = window.Items ? Items.get(id) : null;
      if (!it) return;
      var b = button((it.glyph ? it.glyph + ' ' : '') + it.name + ' ×' + left, 'run-item-btn', function () {
        useRunItem(id);
      });
      var reason = itemBlockReason(id);
      if (reason) {
        b.disabled = true;
        b.classList.add('disabled');
        b.title = reason;
      }
      wrap.appendChild(b);
    });
  }

  function currentEntry() { return LIVE ? LIVE.questions[LIVE.index] : null; }

  function itemBlockReason(id) {
    if (!LIVE || LIVE.finished) return '本局已结束';
    if (LIVE.locked) return '本题已结算';
    var entry = currentEntry();
    if (!entry) return '没有题目';
    if (id === 'shield' && LIVE.shieldActive) return '护盾已经开着';
    if (id === 'double' && LIVE.doubleNext) return '本题已经用了双倍';
    if (id === 'heal') {
      if (LIVE.combo < 3) return '连击 ≥3 才能用';
      if (LIVE.lives >= MAX_LIVES) return '生命已满';
    }
    if (id === 'revive') return LIVE.lives > 0 ? '0 命时才能用' : '';
    if (id === 'hint' && LIVE.hintUsed) return '本题已经用过提示';
    if (id === 'eliminate') {
      if (!isChoice(entry.q)) return '填空题不能用';
      if (LIVE.eliminateUsed) return '本题已经排除过';
    }
    if (id === 'swap') {
      if (entry.room !== 'normal') return '特殊房间不能换题';
      if (LIVE.swapUsed) return '本题已经换过';
    }
    return '';
  }

  function showHint(text) {
    if (!LIVE || !LIVE.dom) return;
    clear(LIVE.dom.hintHost);
    LIVE.dom.hintHost.appendChild(el('div', 'notice run-item-hint', text));
  }

  function hintSentence(q) {
    var e = String(q.explanation || '').trim();
    if (!e) return '关键：' + (q.kp_name || q.kp || '本题知识点');
    var stops = '。；;!！?？';
    var cut = -1;
    for (var i = 0; i < e.length && i < 200; i++) {
      if (stops.indexOf(e.charAt(i)) >= 0) { cut = i; break; }
    }
    var first = cut >= 0 ? e.slice(0, cut + 1) : e.slice(0, 80);
    if (first.length > 90) first = first.slice(0, 90) + '…';
    return first;
  }

  function consumeRunItem(id) {
    if (!LIVE || !window.Items) return false;
    var left = LIVE.carriedLeft[id] || 0;
    if (left <= 0 || Items.count(id) <= 0) return false;
    Items.consume(id);
    LIVE.carriedLeft[id] = left - 1;
    LIVE.itemsUsed += 1;
    LIVE.usedItems.push(id);
    App.emit('itemUsed', {
      itemId: id, qid: currentEntry() ? currentEntry().q.id : null, context: 'run'
    });
    updateHud();
    drawItemBar();
    return true;
  }

  function useRunItem(id) {
    if (!LIVE || !LIVE.active || LIVE.finished) return false;
    var reason = itemBlockReason(id);
    if (reason) { App.toast(reason, 'info'); return false; }
    if (!window.Items) return false;
    var left = LIVE.carriedLeft[id] || 0;
    if (left <= 0 || Items.count(id) <= 0) {
      App.toast('这个道具已经用完了', 'info');
      return false;
    }
    var applied = applyRunEffect(id);
    if (!applied) return false;
    return consumeRunItem(id);
  }

  function applyRunEffect(id) {
    var entry = currentEntry();
    if (id === 'shield') {
      LIVE.shieldActive = true;
      App.toast('护盾已开启，下一次扣命会被抵消', 'ok');
      return true;
    }
    if (id === 'extraTime') {
      if (!LIVE.timer) return false;
      LIVE.timer.deadline += 30000;
      LIVE.timer.remainingMs += 30000;
      updateTimerText(LIVE.timer.remainingMs);
      App.toast('加时 30 秒', 'ok');
      return true;
    }
    if (id === 'double') {
      LIVE.doubleNext = true;
      App.toast('本题答对得分 ×2', 'ok');
      return true;
    }
    if (id === 'heal') {
      LIVE.lives = Math.min(MAX_LIVES, LIVE.lives + 1);
      App.toast('生命 +1', 'ok');
      return true;
    }
    if (id === 'revive') {
      if (LIVE.lives > 0) return false;
      LIVE.lives = Math.min(MAX_LIVES, LIVE.lives + 1);
      return true;
    }
    if (id === 'hint') {
      LIVE.hintUsed = true;
      LIVE.assisted = true;
      showHint('提示：' + hintSentence(entry.q));
      return true;
    }
    if (id === 'eliminate') return applyEliminate(entry);
    if (id === 'swap') return applySwap(entry);
    if (id === 'skip') {
      finishAsSkipped('已跳过');
      return true;
    }
    if (id === 'solution') {
      finishAsSolution();
      return true;
    }
    return false;
  }

  function applyEliminate(entry) {
    if (!isChoice(entry.q)) return false;
    var right = lettersOf(entry.q.answer_letters);
    var pool = (LIVE.dom && LIVE.dom.opts ? LIVE.dom.opts : []).filter(function (o) {
      return right.indexOf(o.letter) < 0 && !o.node.classList.contains('eliminated');
    });
    if (pool.length < 2) {
      App.toast('选项里没有两个错误项可排除', 'info');
      return false;
    }
    pool.slice(0, 2).forEach(function (o) {
      o.node.classList.add('eliminated');
      o.node.classList.remove('selected');
      o.node.disabled = true;
    });
    LIVE.eliminateUsed = true;
    LIVE.assisted = true;
    return true;
  }

  function applySwap(entry) {
    if (entry.room !== 'normal') return false;
    var state = Store.get();
    var weightFn = buildWeightFn(state);
    var rng = mulberry32((LIVE.seed ^ (LIVE.index + 1) * 7919) >>> 0);
    var cands = Data.all().filter(function (q) {
      return answerable(q) && !LIVE.usedIds[q.id] && q.difficulty === entry.q.difficulty;
    });
    if (!cands.length) {
      cands = Data.all().filter(function (q) {
        return answerable(q) && !LIVE.usedIds[q.id] && categoryOf(q) === categoryOf(entry.q);
      });
    }
    if (!cands.length) {
      App.toast('没有同难度的题可换了', 'info');
      return false;
    }
    var q = weightedPick(cands, LIVE.usedIds, weightFn, rng);
    if (!q) return false;
    LIVE.usedIds[q.id] = true;
    entry.q = q;
    LIVE.swapUsed = true;
    LIVE.questionStart = Date.now();
    var limit = entry.q.difficulty <= 2 ? EASY : entry.q.difficulty === 3 ? MID : HARD;
    if (LIVE.timer) stopTimer(LIVE.timer);
    LIVE.timer = makeTimer(limit, onTimeout);
    startTimer(LIVE.timer, limit);
    drawPlaying();
    return true;
  }

  function finishAsSkipped(head) {
    var entry = currentEntry();
    if (!entry) return;
    LIVE.locked = true;
    pauseGame('feedback');
    LIVE.combo = 0;
    recordEntry(entry, { correct: false, selected: '', skipped: true });
    markSpeedAnswer(entry, false);
    if (entry.room === 'hard') LIVE.special.result = '跳过';
    updateHud();
    showFeedback({
      kind: 'info', head: head || '已跳过',
      answer: correctLabel(entry.q),
      note: entry.room === 'speed' ? '速通房跳过不扣命' : '跳过不扣命，但这题会记入错题本',
      explanation: entry.q.explanation,
      auto: false
    });
  }

  function finishAsSolution() {
    var entry = currentEntry();
    if (!entry) return;
    LIVE.locked = true;
    pauseGame('feedback');
    LIVE.combo = 0;
    recordEntry(entry, { correct: false, selected: '', viewedSolution: true });
    markSpeedAnswer(entry, false);
    var lost = loseLife();
    if (lost && LIVE.lives <= 0) LIVE.pendingDeath = true;
    if (entry.room === 'hard') LIVE.special.result = '未答对';
    updateHud();
    showFeedback({
      kind: 'bad', head: '已看解析，本题按答错记录',
      answer: correctLabel(entry.q),
      note: lost ? '扣 1 条命' : '护盾抵掉了这次扣命',
      explanation: entry.q.explanation,
      auto: false
    });
  }

  function loseLife() {
    if (LIVE.shieldActive) {
      LIVE.shieldActive = false;
      App.toast('护盾抵掉了这次扣命', 'ok');
      return false;
    }
    LIVE.lives = Math.max(0, LIVE.lives - 1);
    return true;
  }

  function recordEntry(entry, opts) {
    var o = opts || {};
    Store.recordAnswer(entry.q.id, {
      correct: o.correct === true,
      selected: o.selected === undefined ? '' : o.selected,
      elapsedMs: Math.max(0, Date.now() - LIVE.questionStart),
      source: 'run',
      hintLevel: LIVE.assisted ? 1 : 0,
      hintTotal: 0,
      viewedSolution: !!o.viewedSolution,
      skipped: !!o.skipped,
      penalty: o.correct === true && LIVE.assisted ? 'half' : undefined
    });
    LIVE.answered += 1;
    LIVE.answeredFlags[LIVE.index] = true;
  }

  function submitCurrent() {
    if (!LIVE || !LIVE.active || LIVE.finished || LIVE.locked) return;
    var entry = currentEntry();
    if (!entry) return;
    var q = entry.q;
    var picked = q.type === 'fill'
      ? (LIVE.dom && LIVE.dom.fill ? LIVE.dom.fill.value : '')
      : selectedLetters();
    var g = grade(q, picked);
    if (g.empty) {
      App.toast(q.type === 'fill' ? '先填一个答案' : '先选一个选项', 'err');
      return;
    }

    LIVE.locked = true;
    pauseGame('feedback');
    var remaining = LIVE.timer ? LIVE.timer.remainingMs : 0;
    var limit = LIVE.timer ? LIVE.timer.limitMs : 1;
    var correct = g.correct;
    var gained = 0;

    if (correct) {
      LIVE.combo += 1;
      LIVE.maxCombo = Math.max(LIVE.maxCombo, LIVE.combo);
      LIVE.correct += 1;
      gained = scoreFor(entry, remaining, limit);
      LIVE.score += gained;
    } else {
      LIVE.combo = 0;
    }

    recordEntry(entry, { correct: correct, selected: picked, skipped: false });
    markSpeedAnswer(entry, correct);
    if (entry.room === 'hard') LIVE.special.result = correct ? '答对' : '未答对';

    var lost = false;
    if (!correct && entry.room !== 'speed') {
      lost = loseLife();
      if (lost && LIVE.lives <= 0) LIVE.pendingDeath = true;
    }

    lockAnswerArea(entry, correct, picked);
    updateHud();

    showFeedback({
      kind: correct ? 'ok' : 'bad',
      head: correct ? '答对了 +' + gained + ' 分' : '答错了',
      answer: correctLabel(q),
      picked: picked,
      note: correct
        ? (LIVE.assisted ? '用了提示/排除，答题记录按半掌握' : '连击 ' + LIVE.combo + multiplierText(LIVE.combo))
        : (entry.room === 'speed' ? '速通房答错不扣命' : (lost ? '扣 1 条命' : '护盾抵掉了这次扣命')),
      explanation: correct ? '' : q.explanation,
      auto: correct && !LIVE.pendingDeath
    });
  }

  function scoreFor(entry, remaining, limit) {
    var q = entry.q;
    var base = entry.room === 'speed' ? 100 : 100 + 20 * (q.difficulty - 1);
    var mult = comboMult(LIVE.combo);
    var double = LIVE.doubleNext ? 2 : 1;
    var roomMult = entry.room === 'hard' ? 1.5 : 1;
    var speed = 0;
    if (entry.room !== 'speed' && limit > 0) {
      speed = Math.round(base * Math.max(0, remaining) / limit * 0.5);
    }
    LIVE.doubleNext = false;
    return Math.round((base + speed) * mult * double * roomMult);
  }

  function markSpeedAnswer(entry, correct) {
    if (entry.room !== 'speed') return;
    LIVE.special.speedAnswered += 1;
    if (correct) LIVE.special.speedCorrect += 1;
    if (LIVE.index === LIVE.special.speedEnd && !LIVE.special.bonusAwarded) {
      var remSec = Math.max(0, Math.floor((LIVE.timer ? LIVE.timer.remainingMs : 0) / 1000));
      var bonus = remSec * 20;
      LIVE.special.bonus = bonus;
      LIVE.score += bonus;
      LIVE.special.bonusAwarded = true;
      LIVE.special.perfect = LIVE.special.speedAnswered === 3 && LIVE.special.speedCorrect === 3;
      LIVE.special.result = LIVE.special.perfect ? '3/3 全对' : (LIVE.special.speedCorrect + '/3');
      if (bonus > 0) App.toast('速通房剩余时间奖励 +' + bonus, 'ok');
    }
  }

  function lockAnswerArea(entry) {
    if (!LIVE || !LIVE.dom) return;
    if (LIVE.dom.fill) LIVE.dom.fill.disabled = true;
    if (LIVE.dom.opts) {
      LIVE.dom.opts.forEach(function (o) {
        o.node.disabled = true;
        var isRight = lettersOf(entry.q.answer_letters).indexOf(o.letter) >= 0;
        if (o.node.classList.contains('selected')) o.node.classList.add(isRight ? 'right' : 'wrong');
        else if (isRight) o.node.classList.add('should');
      });
    }
    if (LIVE.dom.submit) {
      LIVE.dom.submit.disabled = true;
      LIVE.dom.submit.classList.add('disabled');
    }
  }

  function showFeedback(o) {
    if (!LIVE || !LIVE.dom) return;
    var host = LIVE.dom.feedback;
    clear(host);
    host.classList.remove('hidden');
    var box = el('div', 'run-feedback ' + (o.kind || 'info'));
    box.appendChild(el('div', 'run-feedback-head', o.head));
    if (o.answer) box.appendChild(el('div', 'run-feedback-line', '正确答案：' + o.answer));
    if (o.picked && o.picked !== o.answer) box.appendChild(el('div', 'run-feedback-line muted', '你选的：' + o.picked));
    if (o.note) box.appendChild(el('div', 'run-feedback-line muted', o.note));
    if (o.explanation) box.appendChild(el('div', 'run-feedback-exp', o.explanation));
    var row = el('div', 'row run-feedback-actions');
    var cont = button('继续', 'btn btn-primary', continueRun);
    row.appendChild(cont);
    box.appendChild(row);
    host.appendChild(box);
    if (o.auto) {
      if (LIVE.feedTimer) clearTimeout(LIVE.feedTimer);
      LIVE.feedTimer = setTimeout(function () { continueRun(); }, 1100);
    }
    try { host.scrollIntoView({ block: 'nearest' }); } catch (e) { /* 老浏览器忽略 */ }
  }

  function continueRun() {
    if (!LIVE || !LIVE.active || LIVE.finished) return;
    if (LIVE.feedTimer) { clearTimeout(LIVE.feedTimer); LIVE.feedTimer = null; }
    if (LIVE.pendingDeath) {
      maybeRevive(LIVE.index + 1);
      return;
    }
    var next = LIVE.index + 1;
    if (next >= LIVE.length) { finishRun(true); return; }
    LIVE.locked = false;
    resumeGame('feedback');
    enterQuestion(next);
  }

  function maybeRevive(next) {
    pauseGame('modal');
    var can = window.Items && (LIVE.carriedLeft.revive || 0) > 0 && Items.count('revive') > 0;
    if (!can) {
      finishRun(false);
      return;
    }
    App.openModal({
      title: '生命用完了',
      content: '<div>还带着复活道具，用掉它继续本局？</div>',
      persistent: true,
      actions: [
        {
          label: '结束本局',
          onClick: function () { finishRun(false); }
        },
        {
          label: '用复活 +1 命', primary: true,
          onClick: function () {
            LIVE.pendingDeath = false;
            LIVE.lives = Math.min(MAX_LIVES, LIVE.lives + 1);
            consumeRunItem('revive');
            resumeGame('modal');
            if (next >= LIVE.length) finishRun(true);
            else enterQuestion(next);
          }
        }
      ]
    });
  }

  function enterQuestion(index) {
    if (!LIVE || LIVE.finished) return;
    LIVE.index = index;
    LIVE.locked = false;
    LIVE.assisted = false;
    LIVE.hintUsed = false;
    LIVE.eliminateUsed = false;
    LIVE.swapUsed = false;
    LIVE.doubleNext = false;
    LIVE.questionStart = Date.now();
    if (LIVE.dom && LIVE.dom.hintHost) clear(LIVE.dom.hintHost);

    var entry = LIVE.questions[index];
    drawPlaying();

    if (!entry) return;
    resumeGame('feedback');

    if ((entry.room === 'hard' || entry.room === 'speed') && !LIVE.special.bannerShown) {
      var isRoomStart = entry.room === 'hard' || index === LIVE.special.speedStart;
      if (isRoomStart) { showRoomBanner(entry); return; }
    }
    startQuestionTimer(entry);
  }

  function showRoomBanner(entry) {
    LIVE.special.bannerShown = true;
    pauseGame('modal');
    var isHard = entry.room === 'hard';
    App.openModal({
      title: isHard ? '难题房' : '速通房',
      content: isHard
        ? '<div>1 道综合题，限时 120 秒，答对得分 ×1.5。答错照常扣 1 条命。</div>'
        : '<div>3 道易题连续作答，共用 45 秒。答错不扣命，但会断连击；剩余秒数发奖励。</div>',
      persistent: true,
      actions: [{
        label: '知道了', primary: true,
        onClick: function () {
          resumeGame('modal');
          startQuestionTimer(entry);
        }
      }]
    });
  }

  function startQuestionTimer(entry) {
    if (!LIVE || LIVE.finished) return;
    if (entry.room === 'speed' && LIVE.timer && LIVE.timer.speed && !LIVE.timer.expired) {
      resumeTimer(LIVE.timer);
      updateTimerText(LIVE.timer.remainingMs);
      return;
    }
    var limit = entry.room === 'hard' ? HARD_ROOM
      : entry.room === 'speed' ? SPEED_ROOM
        : entry.q.difficulty <= 2 ? EASY : entry.q.difficulty === 3 ? MID : HARD;
    if (LIVE.timer) stopTimer(LIVE.timer);
    LIVE.timer = makeTimer(limit, onTimeout);
    LIVE.timer.speed = entry.room === 'speed';
    startTimer(LIVE.timer, limit);
  }

  function onTimeout() {
    if (!LIVE || !LIVE.active || LIVE.finished || LIVE.locked) return;
    var entry = currentEntry();
    if (!entry) return;
    LIVE.locked = true;
    pauseGame('feedback');

    if (entry.room === 'speed') {
      handleSpeedTimeout(entry);
      return;
    }

    LIVE.combo = 0;
    recordEntry(entry, { correct: false, selected: '', skipped: true });
    markSpeedAnswer(entry, false);
    var lost = loseLife();
    if (lost && LIVE.lives <= 0) LIVE.pendingDeath = true;
    if (entry.room === 'hard') LIVE.special.result = '未答对';
    updateHud();
    lockAnswerArea(entry, false, '');
    showFeedback({
      kind: 'bad', head: '时间到，按跳过记录',
      answer: correctLabel(entry.q),
      note: lost ? '扣 1 条命' : '护盾抵掉了这次扣命',
      explanation: entry.q.explanation,
      auto: false
    });
  }

  function handleSpeedTimeout(entry) {
    var end = LIVE.special.speedEnd;
    var missed = 0;
    for (var i = LIVE.index; i <= end; i++) {
      if (LIVE.answeredFlags[i]) continue;
      LIVE.index = i;
      recordEntry(LIVE.questions[i], { correct: false, selected: '', skipped: true });
      LIVE.special.speedAnswered += 1;
      missed += 1;
    }
    LIVE.index = end;
    LIVE.special.result = '时间到';
    LIVE.combo = 0;
    updateHud();
    lockAnswerArea(entry, false, '');
    showFeedback({
      kind: 'bad', head: '速通房时间到',
      answer: correctLabel(entry.q),
      note: '没答完的 ' + missed + ' 题按跳过记录，不扣命',
      explanation: entry.q.explanation,
      auto: false
    });
  }

  /* ---------- 结算 ---------- */

  function finishRun(cleared) {
    if (!LIVE || LIVE.finished) return;
    LIVE.finished = true;
    LIVE.active = false;
    LIVE.cleared = !!cleared;
    stopTimer(LIVE.timer);
    if (LIVE.feedTimer) { clearTimeout(LIVE.feedTimer); LIVE.feedTimer = null; }
    document.removeEventListener('visibilitychange', onVisibility);

    var pausedNow = LIVE.pauseStart ? Date.now() - LIVE.pauseStart : 0;
    var elapsedMs = Math.max(0, Date.now() - LIVE.startedAt - LIVE.pausedTotal - pausedNow);
    var noItem = LIVE.itemsUsed === 0;
    var fullLives = LIVE.lives >= START_LIVES;
    var speedPerfect = !!(LIVE.special.type === 'speed' && LIVE.special.perfect);
    var coinsEarned = Math.round(LIVE.score / 50) + LIVE.correct * 2;
    if (cleared && noItem) coinsEarned += 30;

    var bonusItemId = null;
    if (cleared && noItem) {
      var pool = Items.pools.normal;
      bonusItemId = pool[Items.hash('clear:' + LIVE.seed) % pool.length];
    }

    Store.update(function (s) {
      var rs = s.runStats;
      rs.runs = (rs.runs || 0) + 1;
      rs.bestScore = Math.max(rs.bestScore || 0, LIVE.score);
      rs.bestStreak = Math.max(rs.bestStreak || 0, LIVE.maxCombo);
      rs.lastRunAt = nowISO();
      if (cleared && noItem && fullLives) rs.noItemClears = (rs.noItemClears || 0) + 1;
      if (LIVE.special.type) {
        rs.runsSinceSpecial = 0;
        rs.lastSpecialAt = nowISO();
        rs.lastSpecialType = LIVE.special.type;
      } else {
        rs.runsSinceSpecial = Math.min(99, (rs.runsSinceSpecial || 0) + 1);
      }
    });

    if (coinsEarned > 0) Items.addCoins(coinsEarned, { silent: true });
    if (bonusItemId) Items.add(bonusItemId, 1, { silent: true });

    var newly = [];
    if (window.Honor && Honor.evaluate) {
      newly = Honor.evaluate({ speedClear: speedPerfect });
    }

    var drops = LIVE.drops.slice();
    var result = {
      score: LIVE.score,
      correct: LIVE.correct,
      total: LIVE.length,
      answered: LIVE.answered,
      cleared: !!cleared,
      elapsedMs: elapsedMs,
      maxCombo: LIVE.maxCombo,
      lives: LIVE.lives,
      itemsUsed: LIVE.itemsUsed,
      itemNames: LIVE.usedItems.map(function (id) {
        var it = Items.get(id);
        return it ? it.name : id;
      }),
      coins: coinsEarned,
      noItem: noItem,
      fullLives: fullLives,
      bonusItem: bonusItemId ? (Items.get(bonusItemId) || {}).name || bonusItemId : null,
      drops: drops,
      special: {
        type: LIVE.special.type,
        result: LIVE.special.result,
        bonus: LIVE.special.bonus,
        perfect: speedPerfect
      },
      titles: newly.map(function (e) { return e.name; }),
      seed: LIVE.seed,
      at: nowISO()
    };
    LIVE.result = result;

    renderResult(result);
    App.emit('runEnd', { result: result });
  }

  function renderResult(result) {
    var root = rootEl;
    if (!root) return;
    root.innerHTML = '';
    var view = el('div', 'view run-view run-result-view');

    var head = el('div', 'run-result-head');
    head.appendChild(el('div', 'run-result-title', result.cleared ? '本局通关' : '本局结束'));
    head.appendChild(el('div', 'run-result-score', String(result.score)));
    head.appendChild(el('div', 'run-result-score-label', '分'));
    view.appendChild(head);

    var grid = el('div', 'stat-grid run-result-grid');
    grid.appendChild(stat(result.correct + ' / ' + result.total, '答对 / 总题'));
    grid.appendChild(stat(fmtDuration(result.elapsedMs), '用时'));
    grid.appendChild(stat(result.maxCombo, '最高连击'));
    grid.appendChild(stat(result.lives, '剩余生命'));
    grid.appendChild(stat(result.itemsUsed, '用道具'));
    grid.appendChild(stat(result.answered, '已作答'));
    view.appendChild(grid);

    if (result.special && result.special.type) {
      var sp = el('div', 'card run-result-special');
      var name = result.special.type === 'hard' ? '难题房' : '速通房';
      sp.appendChild(el('div', 'card-title', '特殊房间：' + name));
      var line = result.special.result || '未完成';
      if (result.special.bonus) line += ' · 时间奖励 +' + result.special.bonus;
      sp.appendChild(el('div', 'muted', line));
      view.appendChild(sp);
    }

    var reward = el('div', 'card run-result-reward');
    reward.appendChild(el('div', 'card-title', '本局收获'));
    var lines = [];
    lines.push('学习币 +' + result.coins + (result.noItem && result.cleared ? '（含无道具通关 +30）' : ''));
    if (result.bonusItem) lines.push('无道具通关奖励：' + result.bonusItem + ' ×1');
    if (result.drops.length) {
      var counts = {};
      result.drops.forEach(function (n) { counts[n] = (counts[n] || 0) + 1; });
      var dropText = Object.keys(counts).map(function (n) { return n + ' ×' + counts[n]; }).join('、');
      lines.push('掉落：' + dropText);
    }
    if (result.itemNames.length) lines.push('本局用掉：' + result.itemNames.join('、'));
    if (!result.itemNames.length && result.cleared) lines.push('全程没用道具，学习进度全部按完整答对记录');
    lines.forEach(function (t) { reward.appendChild(el('div', 'run-reward-line', t)); });
    view.appendChild(reward);

    var titles = el('div', 'card run-result-titles');
    titles.appendChild(el('div', 'card-title', '称号'));
    if (result.titles.length) {
      result.titles.forEach(function (n) { titles.appendChild(el('div', 'run-title-new', '新解锁：' + n)); });
    }
    var progress = window.Honor && Honor.list ? Honor.list() : [];
    var near = progress.filter(function (t) { return !t.unlockedAt && t.ratio > 0; })
      .sort(function (a, b) { return b.ratio - a.ratio; }).slice(0, 2);
    if (!near.length) {
      titles.appendChild(el('div', 'hint', result.titles.length ? '称号会随答题、连击、打卡慢慢解锁。' : '继续答题就能推进称号。'));
    } else {
      near.forEach(function (t) {
        var row = el('div', 'run-title-progress');
        row.appendChild(el('span', 'run-title-name', t.name));
        row.appendChild(el('span', 'run-title-num', Math.min(t.current, t.target) + ' / ' + t.target));
        titles.appendChild(row);
        var bar = el('div', 'progress run-title-bar');
        var fill = el('span');
        fill.style.width = Math.round(Math.min(1, t.ratio) * 100) + '%';
        bar.appendChild(fill);
        titles.appendChild(bar);
      });
    }
    view.appendChild(titles);

    var actions = el('div', 'run-result-actions');
    var again = button('再来一局', 'btn btn-primary btn-block', function () {
      var carried = [];
      Object.keys(LIVE ? LIVE.carriedLeft : {}).forEach(function (id) {
        var n = LIVE.carriedLeft[id];
        for (var i = 0; i < n; i++) carried.push(id);
      });
      beginRun({ carried: carried });
    });
    actions.appendChild(again);
    var honorBtn = button('看荣誉', 'btn btn-block', function () { App.navigate('honor'); });
    actions.appendChild(honorBtn);
    var homeBtn = button('回首页', 'btn btn-block', function () { App.navigate('home'); });
    actions.appendChild(homeBtn);
    view.appendChild(actions);

    root.appendChild(view);
  }

  /* ---------- 测试用调试接口 ---------- */

  function debugAnswer(correct) {
    if (!LIVE || !LIVE.active || LIVE.locked || LIVE.finished) return false;
    var entry = currentEntry();
    if (!entry) return false;
    var q = entry.q;
    if (q.type === 'fill') {
      if (LIVE.dom && LIVE.dom.fill) LIVE.dom.fill.value = correct ? String(q.answer) : '__debug_wrong__';
    } else if (LIVE.dom && LIVE.dom.opts) {
      var want;
      if (correct) {
        want = lettersOf(q.answer_letters);
      } else if (q.answer_letters.length > 1) {
        want = q.answer_letters.slice(0, -1);
      } else {
        var all = q.options.map(function (_, i) { return LETTERS[i]; }).join('');
        want = '';
        for (var i = 0; i < all.length; i++) {
          if (q.answer_letters.indexOf(all.charAt(i)) < 0) { want = all.charAt(i); break; }
        }
        if (!want) want = q.answer_letters;
      }
      LIVE.dom.opts.forEach(function (o) {
        o.node.classList.toggle('selected', want.indexOf(o.letter) >= 0);
      });
    }
    submitCurrent();
    return true;
  }

  function debugTimeout() {
    if (!LIVE || !LIVE.active || !LIVE.timer) return false;
    LIVE.timer.deadline = Date.now() - 1;
    LIVE.timer.paused = false;
    tickTimer(LIVE.timer);
    return true;
  }

  function debugState() {
    if (!LIVE) return null;
    return {
      active: LIVE.active, finished: LIVE.finished, length: LIVE.length, index: LIVE.index,
      lives: LIVE.lives, score: LIVE.score, combo: LIVE.combo, maxCombo: LIVE.maxCombo,
      correct: LIVE.correct, answered: LIVE.answered, itemsUsed: LIVE.itemsUsed,
      special: LIVE.special, result: LIVE.result || null, seed: LIVE.seed,
      questions: LIVE.questions.map(function (e) {
        return { id: e.q.id, room: e.room, difficulty: e.q.difficulty };
      })
    };
  }

  App.registerView('run', {
    render: render,
    destroy: function () {
      if (offTopbar) { offTopbar(); offTopbar = null; }
      if (LIVE && LIVE.active && !LIVE.finished) abortRun();
      else {
        stopTimer(LIVE && LIVE.timer);
        if (LIVE && LIVE.feedTimer) clearTimeout(LIVE.feedTimer);
      }
      rootEl = null;
    }
  });

  window.Run = {
    start: function (opts) {
      var o = opts || {};
      return beginRun({ carried: o.carried || intro.carried.slice() });
    },
    _debugStart: function (opts) {
      var o = opts || {};
      return beginRun({
        seed: o.seed, length: o.length, special: o.special,
        carried: o.carried || [], debug: true
      });
    },
    _debugAnswer: debugAnswer,
    _debugTimeout: debugTimeout,
    _debugContinue: continueRun,
    _debugUse: function (id) { return useRunItem(id); },
    _debugState: debugState,
    _abort: abortRun,
    state: debugState
  };

  if (window.App) {
    App.addHomeShortcut({
      id: 'run', label: '无尽模式', desc: '10 题一局，越练越长',
      onClick: function () { App.navigate('run'); }, order: 10
    });
    App.on('itemDropped', function (p) {
      if (!LIVE || !LIVE.active || LIVE.finished) return;
      var it = window.Items && Items.get ? Items.get(p.itemId) : null;
      LIVE.drops.push(it ? it.name : p.itemId);
    });
  }
})();
