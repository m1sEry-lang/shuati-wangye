/* views/teach.js — C3：五拍教学（为什么 → 概念 → 例题 → 复述 → 重做 → 变式 → 结算） */
(function () {
  'use strict';

  var LETTERS = ['A', 'B', 'C', 'D', 'E', 'F'];
  var PHASES = [
    { key: 'why', label: '为什么' },
    { key: 'concept', label: '概念' },
    { key: 'example', label: '例题' },
    { key: 'whyCheck', label: '复述' },
    { key: 'redo', label: '重做' },
    { key: 'variant', label: '变式' },
    { key: 'done', label: '结算' }
  ];

  var ctx = null;
  var cardMap = null;

  /* ---------- 小工具 ---------- */

  function el(tag, cls, text) {
    var e = document.createElement(tag);
    if (cls) e.className = cls;
    if (text !== undefined && text !== null) e.textContent = String(text);
    return e;
  }

  function button(label, cls, onClick) {
    var b = el('button', cls || 'btn');
    b.type = 'button';
    b.textContent = label;
    if (onClick) {
      b.addEventListener('click', function () {
        try { onClick(b); } catch (e) {
          console.warn('[teach] 操作出错', e);
          App.toast('操作失败：' + (e && e.message ? e.message : e), 'err');
        }
      });
    }
    return b;
  }

  function clear(host) { if (host) host.innerHTML = ''; }

  function isObj(v) { return v !== null && typeof v === 'object' && !Array.isArray(v); }

  function arr(v) { return Array.isArray(v) ? v : []; }

  function nowISO() { return new Date().toISOString(); }

  function textOr(node, cls, text, fallback) {
    return node.appendChild(el('div', cls, String(text || fallback || '')));
  }

  function fold(summaryText, bodyNode, open, onOpen) {
    var d = el('details', 'teach-fold');
    var s = el('summary', 'teach-fold-btn', summaryText);
    d.appendChild(s);
    var inner = el('div', 'teach-fold-body');
    inner.appendChild(bodyNode);
    d.appendChild(inner);
    if (open) d.open = true;
    if (onOpen) {
      s.addEventListener('click', function () {
        if (d.__opened) return;
        d.__opened = true;
        onOpen();
      });
    }
    return d;
  }

  function foldText(summaryText, text, open, onOpen) {
    return fold(summaryText, el('div', 'teach-fold-text', text), open, onOpen);
  }

  function row() { return el('div', 'row row-wrap teach-row'); }

  /* ---------- 文本判定（教学用宽松匹配） ---------- */

  function halfWidth(s) {
    return String(s === undefined || s === null ? '' : s)
      .replace(/[！-～]/g, function (ch) { return String.fromCharCode(ch.charCodeAt(0) - 0xFEE0); })
      .replace(/　/g, ' ');
  }

  function normLoose(s) {
    return halfWidth(s).toLowerCase()
      .replace(/\s+/g, '')
      .replace(/[，。、；：！？,.;:!?~～()（）「」【】“”"'’·]/g, '');
  }

  function expectedParts(expected) {
    return String(expected || '').split(/[；;，,。]|或|\//)
      .map(function (p) { return p.trim(); })
      .filter(function (p) { return p.length > 0; });
  }

  function looseMatch(userText, expected) {
    var u = normLoose(userText);
    if (!u) return false;
    var parts = expectedParts(expected);
    if (!parts.length) return true; /* 卡里没给参考答案：不拦人 */
    for (var i = 0; i < parts.length; i++) {
      var p = normLoose(parts[i]);
      if (!p) continue;
      if (u === p || p === u) return true;
      if (p.length > 2 && u.length > 2) {
        if (u.indexOf(p) >= 0 || p.indexOf(u) >= 0) return true;
      }
    }
    return false;
  }

  function lettersOf(s) {
    return String(s === undefined || s === null ? '' : s)
      .toUpperCase().replace(/[^A-Z]/g, '').split('').sort().join('');
  }

  function normFill(s) {
    return halfWidth(s).toLowerCase().replace(/\s+/g, '').replace(/[。；;，,]$/g, '');
  }

  /* 撤脚手架重做的判定比教学问答严格：不做数值等价、含 / 的原串比较 */
  function fillMatch(userText, answer) {
    var a = String(answer === undefined || answer === null ? '' : answer);
    var u = String(userText);
    if (a.indexOf('/') >= 0) return u.trim() === a.trim();
    return normFill(u) === normFill(a);
  }

  function fmtDuration(ms) {
    var s = Math.max(0, Math.round((Number(ms) || 0) / 1000));
    var m = Math.floor(s / 60);
    return m > 0 ? (m + ' 分 ' + (s % 60) + ' 秒') : (s + ' 秒');
  }

  /* ---------- 教学卡数据 ---------- */

  function teachRoot() { return window.KP_TEACH; }

  function teachCards() {
    var t = teachRoot();
    if (Array.isArray(t)) return t;
    if (t && Array.isArray(t.cards)) return t.cards;
    return [];
  }

  function caveats() {
    var t = teachRoot();
    return (t && isObj(t.anchor_caveats)) ? t.anchor_caveats : {};
  }

  function cardOf(code) {
    if (!cardMap) {
      cardMap = {};
      teachCards().forEach(function (c) { if (c && c.code) cardMap[c.code] = c; });
    }
    return cardMap[code] || null;
  }

  function exampleOf(card) { return card && isObj(card.worked_example) ? card.worked_example : null; }

  function hintsOf(card) { return arr(exampleOf(card) && exampleOf(card).hints); }

  function exampleQuestion(card) {
    var we = exampleOf(card);
    return we && we.question_id ? Data.byId(we.question_id) : null;
  }

  /* 可作为练习的题：存在、不在 anchor_caveats、不存疑 */
  function practiceUsable(id) {
    if (!id || caveats()[id]) return false;
    var q = Data.byId(id);
    return !!q && !Data.isSuspect(q);
  }

  /* ---------- 学习记录 ---------- */

  function recOf(code) {
    var s = Store.get();
    return s && s.teach && isObj(s.teach[code]) ? s.teach[code] : null;
  }

  function save(extra) {
    if (!ctx) return;
    var patch = extra || {};
    try {
      Store.update(function (s) {
        var r = isObj(s.teach[ctx.code]) ? s.teach[ctx.code] : {};
        Object.keys(patch).forEach(function (k) { r[k] = patch[k]; });
        r.phase = ctx.phase;
        r.step = ctx.step;
        r.hintLevel = ctx.hintLevel;
        r.selfCheck = ctx.selfCheck;
        r.completed = ctx.completed === true;
        r.viewedSolution = ctx.viewedSolution === true;
        r.forced = ctx.forced;
        r.startedAt = ctx.startedAt;
        r.updatedAt = nowISO();
        s.teach[ctx.code] = r;
      });
    } catch (e) {
      App.toast('学习进度没能保存：' + (e && e.message ? e.message : e), 'err');
    }
  }

  function masteryOf(code) {
    var s = Store.get();
    var k = s && s.kp ? s.kp[code] : null;
    return k && typeof k.mastery === 'number' ? k.mastery : 0;
  }

  function newCtx(code, root) {
    return {
      code: code, root: root, card: cardOf(code), kp: Data.kp(code) || null,
      phase: 'why', step: 0, hintLevel: 0, selfCheck: '', completed: false,
      viewedSolution: false, forced: 0, startedAt: nowISO(), redoEnteredAt: Date.now(),
      redoTries: 0, summary: null, masteryDone: [],
      awaitChoice: false, stepWrong: 0, redoLocked: false, ui: {}
    };
  }

  var PHASE_KEYS = PHASES.map(function (p) { return p.key; });

  function applyRec(rec) {
    ctx.phase = PHASE_KEYS.indexOf(rec.phase) >= 0 ? rec.phase : 'why';
    ctx.step = Math.max(0, Number(rec.step) || 0);
    ctx.hintLevel = Math.max(0, Number(rec.hintLevel) || 0);
    ctx.selfCheck = (rec.selfCheck === 'clear' || rec.selfCheck === 'vague') ? rec.selfCheck : '';
    ctx.completed = rec.completed === true;
    ctx.viewedSolution = rec.viewedSolution === true;
    ctx.forced = Math.max(0, Number(rec.forced) || 0);
    ctx.startedAt = typeof rec.startedAt === 'string' ? rec.startedAt : nowISO();
    ctx.redoTries = Math.max(0, Number(rec.redoTries) || 0);
    ctx.summary = isObj(rec.summary) ? rec.summary : null;
    ctx.masteryDone = Array.isArray(rec.masteryDone) ? rec.masteryDone : [];
    ctx.ui.showSolution = rec.viewedSolution === true;
  }

  function phaseIndex(key) {
    for (var i = 0; i < PHASES.length; i++) if (PHASES[i].key === key) return i;
    return 0;
  }

  function gotoPhase(phase, step) {
    ctx.phase = phase;
    ctx.step = (typeof step === 'number') ? step : 0;
    ctx.stepWrong = 0;
    if (phase === 'redo') ctx.redoEnteredAt = Date.now();
    save({});
    draw();
  }

  function elapsedMs() {
    var t = Date.parse(ctx.startedAt);
    if (isNaN(t)) return 0;
    return Math.max(0, Date.now() - t);
  }

  function restart() {
    var code = ctx.code, root = ctx.root;
    try {
      Store.update(function (s) { delete s.teach[code]; });
    } catch (e) { /* 清不掉也继续 */ }
    ctx = newCtx(code, root);
    draw();
    App.toast('已重新开始本次学习', 'ok');
  }

  /* ---------- 渲染 ---------- */

  function buildHead() {
    var card = ctx.card, kp = ctx.kp;
    var head = el('div', 'card teach-head');

    /* 标题、科目、知识点代码压成一行，把纵向空间留给题目 */
    var titleRow = el('div', 'teach-title-row');
    titleRow.appendChild(el('div', 'teach-title', (card && card.name) || (kp && kp.name) || ctx.code));
    titleRow.appendChild(el('span', 'badge', (card && card.subject) || (kp && kp.subject) || '未分类'));
    titleRow.appendChild(el('span', 'badge mute', ctx.code));
    head.appendChild(titleRow);

    if (!card) {
      head.appendChild(el('div', 'notice warn', '简版：完整教学卡待补。这里只给范围和锚题，不伪造五拍步骤。'));
    } else {
      head.appendChild(buildPhaseBar());
    }
    return head;
  }

  /* 当前阶段内部的步数，显示在当前标签上（如「例题 1/3」），不再单占一行 */
  function currentStepSuffix() {
    var card = ctx.card;
    if (!card) return '';
    if (ctx.phase === 'concept') {
      var n = arr(card.concept_steps).length;
      return n ? (Math.min(ctx.step, n - 1) + 1) + '/' + n : '';
    }
    if (ctx.phase === 'example') {
      var m = arr(exampleOf(card) && exampleOf(card).steps).length;
      return m ? (Math.min(ctx.step, m - 1) + 1) + '/' + m : '';
    }
    return '';
  }

  /* 常驻的「这道题」卡片：进教学先看见题目，再看讲解。
     例题阶段本来就会显示题干，那里不重复渲染。 */
  function buildQuestionCard() {
    if (ctx.phase === 'example' || ctx.phase === 'redo') return null;
    var card = ctx.card;
    if (!card) return null;
    var we = exampleOf(card);
    var q = exampleQuestion(card);
    var stem = String((we && we.stem) || (q && q.stem) || '').trim();
    if (!stem) return null;

    var box = el('div', 'card teach-question');
    box.appendChild(el('div', 'card-title', '这道题'));
    box.appendChild(el('div', 'teach-stem teach-qstem', stem));

    var opts = q && Array.isArray(q.options) ? q.options : [];
    if (opts.length) {
      /* 选项默认收起，免得讲解被顶到屏幕外 */
      var fold = el('button', 'tstep-fold');
      fold.type = 'button';
      fold.textContent = ctx.ui.showQOpts ? '收起选项' : '展开选项';
      fold.addEventListener('click', function () {
        ctx.ui.showQOpts = !ctx.ui.showQOpts;
        draw();
      });
      box.appendChild(fold);
      if (ctx.ui.showQOpts) {
        var list = el('div', 'teach-qopts');
        opts.forEach(function (t, i) {
          var row = el('div', 'teach-qopt');
          row.appendChild(el('span', 'teach-qletter', String.fromCharCode(65 + i)));
          row.appendChild(el('span', 'teach-qtext', String(t)));
          list.appendChild(row);
        });
        box.appendChild(list);
      }
    }
    box.appendChild(el('div', 'hint', '先看题，再看下面这一步在讲什么。'));
    return box;
  }

  function stepText() {
    var card = ctx.card;
    if (ctx.phase === 'concept') {
      var n = arr(card.concept_steps).length;
      if (!n) return '这张卡没有概念步';
      return '概念 ' + (Math.min(ctx.step, n - 1) + 1) + '/' + n + ' 步';
    }
    if (ctx.phase === 'example') {
      var we = exampleOf(card) || {};
      var m = arr(we.steps).length;
      var h = arr(we.hints).length;
      var t = m ? '例题 ' + (Math.min(ctx.step, m - 1) + 1) + '/' + m + ' 步' : '例题（这张卡没有拆步）';
      if (h) t += ' · 提示已用 ' + ctx.hintLevel + '/' + h;
      if (ctx.viewedSolution) t += ' · 已看完整解答';
      return t;
    }
    if (ctx.phase === 'whyCheck') return '用自己的话说清为什么';
    if (ctx.phase === 'redo') return '提示与解析已全部收起';
    if (ctx.phase === 'variant') return '换一个同框架的题';
    if (ctx.phase === 'done') return ctx.completed ? '本次已完成' : '结算';
    return '先弄清这个知识点在考什么';
  }

  function buildPhaseBar() {
    var wrap = el('div', 'teach-bar');
    var chips = el('div', 'teach-phases');
    var cur = phaseIndex(ctx.phase);
    PHASES.forEach(function (p, i) {
      var cls = 'teach-phase' + (i < cur ? ' is-done' : i === cur ? ' is-active' : '');
      var txt = (i < cur ? '✓ ' : '') + p.label;
      if (i === cur) {
        var suffix = currentStepSuffix();
        if (suffix) txt += ' ' + suffix;   /* 例：例题 1/3 */
        cls += ' has-step';
      }
      var c = el('span', cls, txt);
      if (i === cur) c.setAttribute('aria-current', 'step');
      chips.appendChild(c);
    });
    wrap.appendChild(chips);

    var bar = el('div', 'progress teach-progress');
    var fill = el('span');
    fill.style.width = Math.round(((cur + 1) / PHASES.length) * 100) + '%';
    bar.appendChild(fill);
    wrap.appendChild(bar);
    return wrap;
  }

  function buildResumeCard() {
    var c = el('div', 'card teach-resume');
    c.appendChild(el('div', 'card-title', '上次学到一半'));
    c.appendChild(el('div', 'muted', '停在：' + phaseLabel(ctx.phase) + '（' + stepText() + '）'));
    var r = row();
    r.appendChild(button('继续上次（' + phaseLabel(ctx.phase) + '）', 'btn btn-primary', function () {
      ctx.awaitChoice = false;
      draw();
    }));
    r.appendChild(button('重新开始', 'btn btn-ghost', function () {
      App.confirm('重新开始会清掉本知识点的教学进度（已做的答题记录保留），确定吗？').then(function (ok) {
        if (ok) restart();
      });
    }));
    c.appendChild(r);
    return c;
  }

  function phaseLabel(key) {
    for (var i = 0; i < PHASES.length; i++) if (PHASES[i].key === key) return PHASES[i].label;
    return key;
  }

  function buildPhase() {
    switch (ctx.phase) {
      case 'concept': return buildConcept();
      case 'example': return buildExample();
      case 'whyCheck': return buildWhyCheck();
      case 'redo': return buildRedo();
      case 'variant': return buildVariant();
      case 'done': return buildDone();
      default: return buildWhy();
    }
  }

  /* ---------- ① 为什么 ---------- */

  function buildWhy() {
    var card = ctx.card;
    var c = el('div', 'card');
    c.appendChild(el('div', 'card-title', '① 为什么：这一步为什么存在'));
    textOr(c, 'teach-why', card.why, '这张卡还没写“为什么”，先看下面的式子。');
    var fs = arr(card.formulas);
    if (fs.length) {
      var ul = el('ul', 'teach-list teach-mono');
      fs.forEach(function (f) { ul.appendChild(el('li', null, String(f))); });
      c.appendChild(fold('要用到的式子（' + fs.length + ' 条）', ul));
    }
    var pre = prereqNode(card);
    if (pre) c.appendChild(pre);
    c.appendChild(el('div', 'hint', '接下来每个小步都会问你一句，答不上来也没关系：答错不扣分，看明白了自己点继续。'));
    var r = row();
    r.appendChild(button('我明白了，继续', 'btn btn-primary', function () { gotoPhase('concept', 0); }));
    c.appendChild(r);
    return c;
  }

  function prereqNode(card) {
    var list = arr(card.prereq).concat(ctx.kp ? arr(ctx.kp.prereq) : []);
    var seen = {};
    var pairs = [];
    list.forEach(function (code) {
      if (!code || code === ctx.code || seen[code]) return;
      seen[code] = true;
      var kp = Data.kp(code);
      pairs.push({ code: code, name: (kp && kp.name) || code });
    });
    if (!pairs.length) return null;
    var box = el('div', 'teach-prereq');
    box.appendChild(el('div', 'teach-prereq-label', '要先会：' + pairs.map(function (p) { return p.name; }).join('、')));
    pairs.slice(0, 4).forEach(function (p) {
      box.appendChild(button('↩ 先补「' + p.name + '」', 'btn btn-ghost btn-sm teach-prereq-btn', function () {
        App.navigate('kpDetail', { code: p.code });
      }));
    });
    return box;
  }

  /* ---------- ② 概念步 ---------- */

  function buildConcept() {
    var steps = arr(ctx.card.concept_steps);
    var c = el('div', 'card');
    c.appendChild(el('div', 'card-title', '② 概念：一步一步问'));
    if (!steps.length) {
      c.appendChild(el('div', 'muted', '这张卡没有概念步，直接进例题。'));
      c.appendChild(button('进入例题', 'btn btn-primary', function () { gotoPhase('example', 0); }));
      return c;
    }
    var i = Math.min(ctx.step, steps.length - 1);
    for (var k = 0; k < i; k++) {
      c.appendChild(el('div', 'teach-passed', '✓ ' + (steps[k].title || ('第 ' + (k + 1) + ' 步'))));
    }
    var s = steps[i] || {};
    c.appendChild(el('div', 'teach-step-title', (i + 1) + '. ' + (s.title || '概念步')));
    if (s.explain) c.appendChild(el('div', 'teach-explain', s.explain));
    c.appendChild(el('div', 'teach-ask', s.ask || '用自己的话回答上面这一步。'));

    var input = el('textarea', 'teach-input');
    input.rows = 2;
    input.placeholder = '写你的想法，回车提交（Shift+回车换行）';
    c.appendChild(input);

    var feedback = el('div', 'teach-feedback');
    c.appendChild(feedback);

    function submit() {
      var val = input.value;
      if (!String(val).trim()) { App.toast('先写一句，哪怕写“不知道”', 'err'); return; }
      var ok = looseMatch(val, s.expected);
      clear(feedback);
      if (!ok) ctx.stepWrong++;
      if (s.expected) feedback.appendChild(el('div', 'teach-expected', '参考：' + s.expected));
      if (s.why) feedback.appendChild(el('div', 'teach-why-line', '为什么：' + s.why));
      feedback.appendChild(el('div', ok ? 'notice teach-ok' : 'notice warn',
        ok ? '对了，继续下一步' : '和参考不一样，再看一遍上面这段，重新输入'));
      if (!ok && ctx.stepWrong >= 2 && fullSolutionText()) {
        feedback.appendChild(foldText('看这一步的讲解', fullSolutionText(), true));
        markViewedSolution();
      }
      clear(acts);
      acts.appendChild(button(ok ? '继续下一步' : '再看一遍，重新输入', 'btn btn-primary', function () {
        if (ok) nextStep();
        else { input.value = ''; ctx.stepWrong = 0; clear(feedback); clear(acts); restoreSubmit(); input.focus(); }
      }));
      acts.appendChild(button('我明白了，继续', 'btn btn-ghost', function () {
        ctx.forced++;
        save({ forced: ctx.forced });
        nextStep();
      }));
      input.disabled = true;
    }

    function restoreSubmit() {
      input.disabled = false;
      acts.appendChild(button('提交', 'btn btn-primary', submit));
    }

    function nextStep() {
      if (i + 1 < steps.length) { ctx.step = i + 1; ctx.stepWrong = 0; save({}); draw(); }
      else gotoPhase('example', 0);
    }

    var acts = row();
    c.appendChild(acts);
    restoreSubmit();
    input.addEventListener('keydown', function (e) {
      if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); if (!input.disabled) submit(); }
    });
    return c;
  }

  /* ---------- ③ 例题拆步 ---------- */

  function fullSolutionText() {
    var we = exampleOf(ctx.card) || {};
    return String(we.full_solution || '');
  }

  function markViewedSolution() {
    if (ctx.viewedSolution) return;
    ctx.viewedSolution = true;
    ctx.ui.showSolution = true;
    save({});
    App.toast('看过完整解答，本次重做按错题记录', 'info');
  }

  function optionsListNode(opts) {
    var box = el('div', 'teach-opts');
    opts.forEach(function (t, i) {
      var line = el('div', 'teach-opt-line');
      line.appendChild(el('span', 'teach-opt-letter', LETTERS[i] || String(i + 1)));
      line.appendChild(el('span', 'teach-opt-text', String(t)));
      box.appendChild(line);
    });
    return box;
  }

  function useHint(source) {
    var hints = hintsOf(ctx.card);
    if (ctx.hintLevel >= hints.length) return false;
    ctx.hintLevel++;
    save({});
    if (ctx.phase === 'example') draw();
    else if (source === 'item') App.toast('已用掉一条提示（第 ' + ctx.hintLevel + '/' + hints.length + ' 条）', 'info');
    return true;
  }

  function hintBoxNode(hints) {
    var box = el('div', 'teach-hint-box');
    box.appendChild(el('div', 'teach-hint-title', '提示阶梯（越给越小，答案还得你自己写）'));
    if (!hints.length) {
      box.appendChild(el('div', 'muted', '这张卡没有分级提示，直接按步骤走。'));
      return box;
    }
    var list = el('div', 'teach-hints');
    for (var i = 0; i < Math.min(ctx.hintLevel, hints.length); i++) {
      list.appendChild(el('div', 'teach-hint-item', '提示 ' + (i + 1) + '：' + String(hints[i])));
    }
    box.appendChild(list);
    if (ctx.hintLevel < hints.length) {
      box.appendChild(button('给一点提示（还有 ' + (hints.length - ctx.hintLevel) + ' 条）', 'btn teach-hint-btn', function () {
        useHint('button');
      }));
    } else {
      box.appendChild(el('div', 'notice warn', '提示已经给完（' + hints.length + ' 条）。最后一步仍要你自己写出来。'));
    }
    return box;
  }

  function buildExample() {
    var card = ctx.card;
    var we = exampleOf(card) || {};
    var steps = arr(we.steps);
    var c = el('div', 'card');
    c.appendChild(el('div', 'card-title', '③ 例题：拆成小步做'));
    var q = exampleQuestion(card);
    c.appendChild(el('div', 'teach-stem', String(we.stem || (q && q.stem) || '这道例题没有题干文本。')));
    if (arr(we.options).length) {
      c.appendChild(el('div', 'hint', '选项只作展示，下面每一步要你亲手写。'));
      c.appendChild(optionsListNode(arr(we.options)));
    }
    if (q && q.images && q.images.length) {
      c.appendChild(el('div', 'hint', '原题带图：点“看原题图”到题目页看。'));
      c.appendChild(button('看原题图', 'btn btn-ghost btn-sm', function () { App.navigate('question', { id: q.id }); }));
    }
    c.appendChild(hintBoxNode(arr(we.hints)));

    var host = el('div', 'teach-example-steps');
    c.appendChild(host);

    if (!steps.length) {
      host.appendChild(el('div', 'muted', '这张卡没有拆步，直接看完整解答再进复述。'));
      if (fullSolutionText()) host.appendChild(foldText('看完整解答（看过就按错题记）', fullSolutionText(), false, function () { markViewedSolution(); draw(); }));
      host.appendChild(button('进入复述', 'btn btn-primary', function () { gotoPhase('whyCheck', 0); }));
      return c;
    }

    var i = Math.min(ctx.step, steps.length - 1);
    for (var k = 0; k < i; k++) {
      host.appendChild(el('div', 'teach-passed', '✓ ' + String((steps[k] && steps[k].ask) || ('第 ' + (k + 1) + ' 步'))));
    }
    var s = steps[i] || {};
    host.appendChild(el('div', 'teach-step-title', '第 ' + (i + 1) + ' 步（共 ' + steps.length + ' 步）'));
    host.appendChild(el('div', 'teach-ask', String(s.ask || '')));

    var input = el('textarea', 'teach-input');
    input.rows = 2;
    input.placeholder = '算出这一小步，回车提交';
    host.appendChild(input);
    var fb = el('div', 'teach-feedback');
    host.appendChild(fb);
    var acts = row();
    host.appendChild(acts);

    function next() {
      if (i + 1 < steps.length) { ctx.step = i + 1; ctx.stepWrong = 0; save({}); draw(); }
      else gotoPhase('whyCheck', 0);
    }

    function submit() {
      if (!String(input.value).trim()) { App.toast('先写出这一步的结果', 'err'); return; }
      var ok = looseMatch(input.value, s.expected);
      clear(fb);
      if (!ok) ctx.stepWrong++;
      if (s.expected) fb.appendChild(el('div', 'teach-expected', '这一步应是：' + s.expected));
      if (s.why) fb.appendChild(el('div', 'teach-why-line', '为什么：' + s.why));
      if (!ok) {
        fb.appendChild(el('div', 'notice warn', '不一样。' + (s.hint ? '先看这一步的提示。' : '再看一遍上面的说明。')));
        if (s.hint) fb.appendChild(el('div', 'teach-hint-item', '这一步的提示：' + String(s.hint)));
        if (ctx.stepWrong >= 2 && fullSolutionText()) {
          fb.appendChild(foldText('看这一步的讲解（看过就按错题记）', fullSolutionText(), true));
          markViewedSolution();
        }
      } else {
        fb.appendChild(el('div', 'notice teach-ok', '对，接着往下走'));
      }
      clear(acts);
      acts.appendChild(button(ok ? '继续下一步' : '再看一遍，重新输入', 'btn btn-primary', function () {
        if (ok) next();
        else { input.value = ''; ctx.stepWrong = 0; clear(fb); clear(acts); restoreSubmit(); input.focus(); }
      }));
      acts.appendChild(button('我明白了，继续', 'btn btn-ghost', function () {
        ctx.forced++;
        save({ forced: ctx.forced });
        next();
      }));
      input.disabled = true;
    }

    function restoreSubmit() {
      input.disabled = false;
      acts.appendChild(button('提交这一步', 'btn btn-primary', submit));
    }

    restoreSubmit();
    input.addEventListener('keydown', function (e) {
      if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); if (!input.disabled) submit(); }
    });

    if (fullSolutionText()) {
      if (ctx.ui.showSolution) {
        c.appendChild(foldText('完整解答（已看过，本次重做按错题记录）', fullSolutionText(), true));
      } else {
        c.appendChild(el('div', 'hint', '下面这条是你主动放弃独立作答的入口：点开就按错题记，别为了省事点它。'));
        c.appendChild(foldText('看完整解答（本次重做按错题记）', fullSolutionText(), false, function () { markViewedSolution(); draw(); }));
      }
    }
    return c;
  }

  /* ---------- ④ 答对后问为什么 ---------- */

  function buildWhyCheck() {
    var card = ctx.card;
    var we = exampleOf(card) || {};
    var c = el('div', 'card');
    c.appendChild(el('div', 'card-title', '④ 复述：为什么这么做'));
    c.appendChild(el('div', 'teach-ask', String(card.why_check || '合上解析，说出这道题为什么这么算。')));

    var input = el('textarea', 'teach-input teach-input-tall');
    input.rows = 4;
    input.placeholder = '两三句话说清思路，写完提交';
    c.appendChild(input);

    var fb = el('div', 'teach-feedback');
    c.appendChild(fb);

    function showRef() {
      clear(fb);
      var sol = fullSolutionText();
      var q = exampleQuestion(card);
      var ref = sol || (q && q.explanation) || '这张卡没有写完整解答。';
      if (ref) {
        var long = ref.length > 120;
        fb.appendChild(long ? foldText('对照参考解答（点开看）', ref) : el('div', 'teach-expected', '参考解答：' + ref));
      }
      fb.appendChild(el('div', 'muted', '自评不会改你的记录，只影响结算的提醒。'));
      var r = row();
      r.appendChild(button('说清了', 'btn btn-primary', function () { finish('clear'); }));
      r.appendChild(button('没底', 'btn', function () { finish('vague'); }));
      fb.appendChild(r);
    }

    function finish(val) {
      ctx.selfCheck = val;
      gotoPhase('redo', 0);
      App.toast(val === 'clear' ? '记下“说清了”' : val === 'vague' ? '记下“没底”，结算时会建议你再走一遍例题' : '进入重做', 'info');
    }

    var acts = row();
    if (ctx.selfCheck) {
      c.appendChild(el('div', 'notice teach-ok', '上次自评：' + (ctx.selfCheck === 'clear' ? '说清了' : '没底')));
      acts.appendChild(button('继续：撤掉脚手架重做', 'btn btn-primary', function () { gotoPhase('redo', 0); }));
    } else {
      acts.appendChild(button('提交并对照参考', 'btn btn-primary', function () {
        if (!String(input.value).trim()) { App.toast('先写两句，写“不知道”也行', 'err'); return; }
        showRef();
        clear(acts);
      }));
      acts.appendChild(button('先跳过', 'btn btn-ghost', function () { finish(''); }));
    }
    c.appendChild(acts);
    return c;
  }

  /* ---------- ⑤ 撤脚手架重做 ---------- */

  function redoTargetLetters(we, q) {
    if (q && (q.type === 'single' || q.type === 'multi') && q.answer_letters) return lettersOf(q.answer_letters);
    return lettersOf(we.answer);
  }

  function isChoiceRedo(we, q) {
    if (arr(we.options).length) return true;
    return !!(q && Data.isChoice(q) && arr(q.options).length);
  }

  function buildRedo() {
    var card = ctx.card;
    var we = exampleOf(card) || {};
    var q = exampleQuestion(card);
    var missing = !q;
    var suspect = !!q && Data.isSuspect(q);
    var scored = !missing && !suspect;
    var kpCode = (q && q.kp) || ctx.code;
    var choice = isChoiceRedo(we, q);
    var opts = arr(we.options).length ? arr(we.options) : (q ? arr(q.options) : []);

    var c = el('div', 'card teach-redo-card');
    c.appendChild(el('div', 'card-title', '⑤ 撤掉脚手架，自己做一遍'));
    c.appendChild(el('div', 'teach-why', String(card.redo_prompt || '合上上面所有提示，把这道题从头到尾做一次。')));
    if (missing) {
      c.appendChild(el('div', 'notice warn', '原题在题库里找不到（' + String(we.question_id || '未标注') + '），本次只练思路、不计分。'));
    } else if (suspect) {
      c.appendChild(el('div', 'notice warn', '原题存疑，本次只练思路、不计分。'));
    }
    c.appendChild(el('div', 'teach-stem', String(we.stem || (q && q.stem) || '')));

    var items = [];
    var fillInput = null;
    if (choice && opts.length) {
      var grid = el('div', 'teach-opts-grid');
      if (q && q.type === 'multi') grid.appendChild(el('div', 'hint', '多选：选出全部正确项再提交，多选或少选都算错。'));
      opts.forEach(function (t, i) {
        var letter = LETTERS[i] || String(i + 1);
        var b = el('button', 'teach-opt');
        b.type = 'button';
        b.appendChild(el('span', 'teach-opt-letter', letter));
        b.appendChild(el('span', 'teach-opt-text', String(t)));
        b.addEventListener('click', function () {
          if (ctx.redoLocked) return;
          if (q && q.type === 'multi') b.classList.toggle('selected');
          else {
            items.forEach(function (o) { o.node.classList.remove('selected'); });
            b.classList.add('selected');
          }
        });
        grid.appendChild(b);
        items.push({ letter: letter, node: b });
      });
      c.appendChild(grid);
    } else {
      fillInput = el('input', 'teach-fill');
      fillInput.type = 'text';
      fillInput.placeholder = '把你的答案写在这里，回车提交';
      var field = el('div', 'field');
      field.appendChild(el('label', 'field-label', '你的答案'));
      field.appendChild(fillInput);
      c.appendChild(field);
    }

    var resultHost = el('div', 'teach-result-host');
    c.appendChild(resultHost);
    var acts = row();
    c.appendChild(acts);

    function pickedNow() {
      if (fillInput) return fillInput.value;
      return items.filter(function (it) { return it.node.classList.contains('selected'); })
        .map(function (it) { return it.letter; }).sort().join('');
    }

    function answer(correct, picked, skipped) {
      var mb = masteryOf(kpCode);
      var res = null;
      var hintTotal = hintsOf(card).length;
      if (scored) {
        res = Store.recordAnswer(we.question_id, {
          correct: correct,
          selected: picked,
          elapsedMs: Math.max(0, Date.now() - ctx.redoEnteredAt),
          source: 'teach',
          hintLevel: ctx.hintLevel,
          hintTotal: hintTotal,
          viewedSolution: ctx.viewedSolution === true,
          skipped: skipped === true,
          penalty: (!correct || ctx.viewedSolution || skipped ||
              (hintTotal > 0 && ctx.hintLevel > 0 && ctx.hintLevel >= hintTotal - 1)) ? 'mistake'
              : (ctx.hintLevel > 0 ? 'half' : 'none')
        });
      }
      var ma = masteryOf(kpCode);
      ctx.summary = {
        at: nowISO(),
        qid: we.question_id || '',
        scored: scored,
        reason: scored ? 'scored' : (missing ? 'missing' : 'suspect'),
        correct: correct,
        skipped: skipped === true,
        picked: picked,
        viewedSolution: ctx.viewedSolution === true,
        hintLevel: ctx.hintLevel,
        hintTotal: hintTotal,
        penalty: res ? res.effectivePenalty : 'none',
        addedMistake: !!(res && res.addedMistake),
        removedMistake: !!(res && res.removedMistake),
        markedHalf: !!(res && res.markedHalf),
        masteryBefore: mb,
        masteryAfter: ma,
        elapsedMs: elapsedMs()
      };
      save({ summary: ctx.summary, redoTries: ctx.redoTries });
      return { res: res, mb: mb, ma: ma };
    }

    function statusText(correct, res) {
      if (!correct) return res.result === 'skip' ? '跳过 → 已进错题本，连对进度归零' : '答错 → 已进错题本，连续答对 3 次才移出';
      if (res.effectivePenalty === 'mistake') return '答案正确，但接近完整提示或看过解答 → 按错题记录，已进错题本';
      if (res.effectivePenalty === 'half') return '答案正确，但提示用得较多 → 按半掌握记录（不进错题本）';
      return '独立答对 → 正常推进' + (res.removedMistake ? '，错题本连对进度 +1' : '');
    }

    function showVerdict(correct, picked, out) {
      clear(resultHost);
      var box = el('div', 'teach-verdict ' + (correct ? 'is-ok' : 'is-bad'));
      box.appendChild(el('div', 'teach-verdict-head',
        (correct ? '✓ 答案对' : '✗ 答案不对') + (scored ? '' : '（本次不计分）')));
      var right = choice
        ? (redoTargetLetters(we, q) || '—')
        : String(((q && q.type === 'fill' && q.answer) ? q.answer : we.answer) || '—');
      box.appendChild(el('div', 'teach-verdict-line', '正确答案：' + right));
      box.appendChild(el('div', 'teach-verdict-line muted', '你的作答：' + (picked || '—')));
      if (scored && out.res) {
        box.appendChild(el('div', 'teach-verdict-status', statusText(correct, out.res)));
        box.appendChild(el('div', 'hint', '掌握度 ' + Math.round(out.mb * 100) + '% → ' + Math.round(out.ma * 100) + '%'));
      } else {
        box.appendChild(el('div', 'teach-verdict-status', '只练思路：不计分、不进错题本、不动掌握度。'));
      }
      if (fullSolutionText()) box.appendChild(foldText('对照解析，看你写在哪一步断了', fullSolutionText()));
      resultHost.appendChild(box);
    }

    function drawActs(mode) {
      clear(acts);
      if (mode === 'before') {
        acts.appendChild(button('提交（主判定只算一次）', 'btn btn-primary', submit));
        acts.appendChild(button('跳过重做', 'btn btn-ghost', skip));
        return;
      }
      if (mode === 'retry') {
        acts.appendChild(button('再试一次（最后一次）', 'btn', function () {
          ctx.redoLocked = false;
          clear(resultHost);
          items.forEach(function (o) { o.node.classList.remove('selected'); });
          if (fillInput) fillInput.value = '';
          drawActs('before');
          if (fillInput) fillInput.focus();
        }));
      }
      acts.appendChild(button('继续：找一道变式', 'btn btn-primary', function () { gotoPhase('variant', 0); }));
    }

    function submit() {
      var picked = pickedNow();
      if (!String(picked).trim()) { App.toast(choice ? '先选一个选项' : '先写一个答案', 'err'); return; }
      var correct = choice
        ? lettersOf(picked) === redoTargetLetters(we, q)
        : fillMatch(picked, (q && q.type === 'fill' && q.answer) ? q.answer : we.answer);
      ctx.redoLocked = true;
      ctx.redoTries++;
      var out = answer(correct, picked, false);
      showVerdict(correct, picked, out);
      drawActs(!correct && ctx.redoTries < 2 ? 'retry' : 'after');
    }

    function skip() {
      App.confirm('跳过会按错题记录，确定吗？').then(function (ok) {
        if (!ok || !ctx) return;
        ctx.redoTries++;
        ctx.redoLocked = true;
        answer(false, '', true);
        gotoPhase('variant', 0);
        App.toast(scored ? '已按“跳过”记进错题本' : '已跳过（原题不计分）', 'info');
      });
    }

    if (fillInput) {
      fillInput.addEventListener('keydown', function (e) {
        if (e.key === 'Enter') { e.preventDefault(); if (!ctx.redoLocked) submit(); }
      });
    }

    drawActs(ctx.redoLocked ? 'after' : 'before');
    return c;
  }

  /* ---------- ⑥ 变式 ---------- */

  function pickVariant() {
    var we = exampleOf(ctx.card) || {};
    var pool = Data.questionsByKP(ctx.code).filter(function (q) {
      return q.id !== we.question_id && practiceUsable(q.id);
    });
    if (!pool.length) return null;
    var s = Store.get();
    function rank(q) {
      var st = Data.statusOf(q);
      var p = s.progress[q.id];
      if (st === 'new' || !p || p.attempts === 0) return 0;
      if (st === 'wrong' || st === 'half') return 1;
      if (st === 'learning') return 2;
      return 3;
    }
    return pool.slice().sort(function (a, b) {
      var d = rank(a) - rank(b);
      return d !== 0 ? d : a.difficulty - b.difficulty;
    })[0];
  }

  function buildVariant() {
    var card = ctx.card;
    var we = exampleOf(card) || {};
    var c = el('div', 'card');
    c.appendChild(el('div', 'card-title', '⑥ 变式：换一个壳，同一副骨'));

    var vids = arr(card.variant_ids).filter(function (id) { return !!id; });
    if (vids.length) {
      vids.forEach(function (id) {
        var q = Data.byId(id);
        var b = button('', 'list-item teach-variant-item');
        b.appendChild(el('span', 'li-label', q ? String(q.stem).slice(0, 46) : id + '（题目缺失）'));
        b.appendChild(el('span', 'li-value', q ? '›' : '缺失'));
        if (q) b.addEventListener('click', function () { leaveToQuestion(id); });
        c.appendChild(b);
      });
    }
    textOr(c, 'teach-guidance', card.variant_guidance, '这张卡没有写变式说明：同知识点找一道没做过的题练手就行。');

    var rec = pickVariant();
    if (rec) {
      var box = el('div', 'teach-reco');
      box.appendChild(el('div', 'teach-reco-label', '给你挑了一道（' + (rec.kp_name || rec.subject) + '，' + rec.difficulty + ' 星）'));
      box.appendChild(el('div', 'teach-reco-stem', String(rec.stem).slice(0, 80)));
      box.appendChild(button('去做这道变式', 'btn btn-primary', function () { leaveToQuestion(rec.id); }));
      c.appendChild(box);
    } else {
      c.appendChild(el('div', 'muted', '这个知识点的题要么存疑、要么就是刚才的例题，先回题库自由练。'));
    }

    var r = row();
    r.appendChild(button('完成本次学习', 'btn btn-primary', function () { finishSession(); }));
    r.appendChild(button('先回知识点', 'btn btn-ghost', function () { App.navigate('kpDetail', { code: ctx.code }); }));
    c.appendChild(r);
    return c;
  }

  function finishSession() {
    ctx.completed = true;
    ctx.phase = 'done';
    ctx.step = 0;
    save({ elapsedMs: elapsedMs() });
    draw();
  }

  function leaveToQuestion(id) {
    ctx.completed = true;
    ctx.phase = 'done';
    save({ elapsedMs: elapsedMs() });
    App.navigate('question', { id: id });
  }

  /* ---------- ⑦ 结算 ---------- */

  function buildDone() {
    var card = ctx.card;
    var sm = ctx.summary;
    var c = el('div', 'card teach-done-card');
    c.appendChild(el('div', 'card-title', sm && sm.skipped ? '⑦ 本次结算（已跳过重做）' : '⑦ 本次结算'));

    var grid = el('div', 'teach-sum');
    grid.appendChild(sumItem(fmtDuration(sm ? sm.elapsedMs : elapsedMs()), '本次用时'));
    grid.appendChild(sumItem(sm ? (sm.hintLevel + '/' + sm.hintTotal) : (ctx.hintLevel + '/' + hintsOf(card).length), '用过提示'));
    grid.appendChild(sumItem((sm ? sm.viewedSolution : ctx.viewedSolution) ? '看过' : '没看', '完整解答'));
    grid.appendChild(sumItem(sm ? (sm.scored ? (sm.correct ? '答对' : (sm.skipped ? '跳过' : '答错')) : '不计分') : '还没判定', '重做结果'));
    c.appendChild(grid);

    if (!sm) {
      c.appendChild(el('div', 'muted', '这次没有提交重做判定，所以没有判分结果。'));
    } else if (!sm.scored) {
      c.appendChild(el('div', 'notice warn', sm.reason === 'missing'
        ? '原题在题库里找不到，本次只练思路、不计分。'
        : '原题存疑，本次只练思路、不计分（进度、错题本、掌握度都没动）。'));
    } else {
      c.appendChild(el('div', 'teach-verdict-status ' + (sm.correct && sm.penalty === 'none' ? 'is-ok' : 'is-bad'),
        sm.correct
          ? (sm.penalty === 'mistake' ? '答案对，但接近完整提示或看过解答 → 按错题记录，已进错题本'
            : sm.penalty === 'half' ? '答案对，但提示用得较多 → 半掌握（不进错题本）'
            : '独立答对 → 正常推进' + (sm.removedMistake ? '，错题本连对进度已 +1' : ''))
          : (sm.skipped ? '跳过重做 → 已进错题本' : '答错 → 已进错题本，连续答对 3 次才移出')));
      var mb = Number(sm.masteryBefore) || 0;
      var ma = Number(sm.masteryAfter) || 0;
      c.appendChild(masteryNode(mb, ma));
    }

    if (ctx.selfCheck === 'vague') {
      c.appendChild(el('div', 'notice warn', '你自己也说没底：建议再走一遍例题，或直接去练这个 KP。'));
    }

    var checks = arr(card.mastery_check);
    if (checks.length) {
      var box = el('div', 'teach-checks');
      box.appendChild(el('div', 'teach-checks-title', '学完该会这些（自己勾）'));
      checks.forEach(function (txt, i) {
        var label = el('label', 'teach-check');
        var cb = el('input');
        cb.type = 'checkbox';
        cb.checked = ctx.masteryDone[i] === true;
        cb.addEventListener('change', function () {
          ctx.masteryDone[i] = cb.checked;
          while (ctx.masteryDone.length < checks.length) ctx.masteryDone.push(false);
          save({ masteryDone: ctx.masteryDone.slice(0, checks.length) });
        });
        label.appendChild(cb);
        label.appendChild(el('span', null, String(txt)));
        box.appendChild(label);
      });
      c.appendChild(box);
    }

    var cm = arr(card.common_mistakes);
    if (cm.length) {
      var ul = el('ul', 'teach-list');
      cm.forEach(function (m) {
        var li = el('li');
        li.appendChild(el('div', null, '坑：' + String((m && m.wrong) || '')));
        if (m && m.fix) li.appendChild(el('div', 'muted', '改法：' + String(m.fix)));
        ul.appendChild(li);
      });
      c.appendChild(fold('常见错误（' + cm.length + ' 条）', ul));
    }

    var nextQ = pickVariant();
    var r = row();
    r.appendChild(button(nextQ ? '再练一题' : '去练这个 KP', 'btn btn-primary', function () {
      if (nextQ) leaveToQuestion(nextQ.id);
      else App.navigate('bank', { query: { kp: ctx.code } });
    }));
    r.appendChild(button('去练这个 KP', 'btn', function () { App.navigate('bank', { query: { kp: ctx.code } }); }));
    r.appendChild(button('回知识点', 'btn btn-ghost', function () { App.navigate('kpDetail', { code: ctx.code }); }));
    r.appendChild(button('重新学一遍', 'btn btn-ghost', function () {
      App.confirm('重新学一遍会清掉本次教学记录（答题记录保留），确定吗？').then(function (ok) {
        if (ok) restart();
      });
    }));
    c.appendChild(r);
    return c;
  }

  function sumItem(value, label) {
    var s = el('div', 'teach-sum-item');
    s.appendChild(el('div', 'teach-sum-num', String(value)));
    s.appendChild(el('div', 'teach-sum-label', label));
    return s;
  }

  function masteryNode(before, after) {
    var box = el('div', 'teach-mastery');
    box.appendChild(el('div', 'teach-mastery-label', '本知识点掌握度 ' + Math.round(before * 100) + '% → ' + Math.round(after * 100) + '%'));
    var bar = el('div', 'progress');
    var fill = el('span');
    fill.style.width = Math.round(after * 100) + '%';
    bar.appendChild(fill);
    box.appendChild(bar);
    box.appendChild(el('div', 'hint', '掌握度只算“没用提示的独立答对”，用了提示或看了解答的会按半掌握/错题记。'));
    return box;
  }

  /* ---------- 简版（无教学卡） ---------- */

  function buildSimple() {
    var kp = ctx.kp || {};
    var c = el('div', 'card');
    c.appendChild(el('div', 'card-title', '范围'));
    textOr(c, 'teach-why', kp.scope, '这个知识点还没有写范围说明。');

    var pre = arr(kp.prereq);
    if (pre.length) {
      var names = pre.map(function (code) { var k = Data.kp(code); return (k && k.name) || code; });
      c.appendChild(el('div', 'teach-prereq-label', '要先会：' + names.join('、')));
    }

    var anchors = Data.anchorsForKP(ctx.code);
    var host = el('div', 'teach-anchors');
    host.appendChild(el('div', 'card-title', '锚题（' + anchors.length + ' 道）'));
    if (!anchors.length) {
      host.appendChild(el('div', 'empty', '这个知识点还没有可用的锚题，先去题库练同 KP 的题。'));
    }
    anchors.forEach(function (q) {
      var b = button('', 'list-item teach-anchor');
      b.appendChild(el('span', 'li-label', String(q.stem).slice(0, 48)));
      var v = el('span', 'li-value');
      v.textContent = (Data.isSuspect(q) ? '存疑 ' : '') + (q.kp_name || q.subject || '');
      b.appendChild(v);
      b.addEventListener('click', function () { App.navigate('question', { id: q.id }); });
      host.appendChild(b);
    });
    c.appendChild(host);

    if (kp.note) c.appendChild(el('div', 'hint', '出题提示：' + String(kp.note)));

    var r = row();
    r.appendChild(button('练这个 KP', 'btn btn-primary', function () {
      App.navigate('bank', { query: { kp: ctx.code } });
    }));
    if (anchors.length) {
      r.appendChild(button('看锚题解析', 'btn', function () {
        App.navigate('question', { id: anchors[0].id });
      }));
    }
    c.appendChild(r);
    return c;
  }

  /* ---------- 底部：道具钩子（C5） ---------- */

  function buildFooter() {
    if (!ctx.card) return el('div', 'teach-foot');
    var foot = el('div', 'teach-foot');
    var we = exampleOf(ctx.card) || {};
    if (window.Items && typeof window.Items.open === 'function') {
      foot.appendChild(button('用道具', 'btn btn-ghost teach-item-btn', function () {
        window.Items.open({
          context: 'teach',
          qid: we.question_id || '',
          onEffect: function (effect) { return applyItemEffect(effect); }
        });
      }));
    }
    foot.appendChild(el('div', 'hint teach-kp-link-row', '题目来源：' + (we.question_id || '未标注') + '　·　知识点：' + ctx.code));
    return foot;
  }

  /* ---------- 主渲染 ---------- */

  function notFound(code) {
    var c = el('div', 'card');
    c.appendChild(el('div', 'card-title', '找不到这个知识点'));
    c.appendChild(el('div', 'muted', '代码：' + String(code || '（空）')));
    c.appendChild(button('回知识点列表', 'btn btn-primary', function () { App.navigate('kp'); }));
    return c;
  }

  function draw() {
    if (!ctx || !ctx.root || !document.body.contains(ctx.root)) return;
    clear(ctx.root);
    var view = el('div', 'view teach-view');
    if (!ctx.card && !ctx.kp) {
      view.appendChild(notFound(ctx.code));
      ctx.root.appendChild(view);
      return;
    }
    view.appendChild(buildHead());
    var questionCard = buildQuestionCard();
    if (questionCard) view.appendChild(questionCard);
    if (ctx.awaitChoice) view.appendChild(buildResumeCard());
    else if (!ctx.card) view.appendChild(buildSimple());
    else view.appendChild(buildPhase());
    view.appendChild(buildFooter());
    ctx.root.appendChild(view);
  }

  /* ---------- 跨模块钩子（C5 道具 / C6 AI 入口） ---------- */

  function applyItemEffect(effect) {
    if (!ctx || !ctx.card) return false;
    if (effect === 'hint') {
      if (ctx.phase !== 'example') {
        App.toast('提示道具只在例题阶段生效', 'info');
        return false;
      }
      var hints = hintsOf(ctx.card);
      if (ctx.hintLevel >= hints.length) {
        App.toast('这张卡的分级提示已经用完了', 'info');
        return false;
      }
      useHint('item');
      return true;
    }
    if (effect === 'solution') {
      if (['why', 'concept', 'done'].indexOf(ctx.phase) >= 0 || !fullSolutionText()) return false;
      markViewedSolution();
      draw();
      return true;
    }
    return false; /* eliminate / extraTime / double 在教学里不适用 */
  }

  window.Teach = {
    current: function () {
      if (!ctx) return null;
      var we = ctx.card ? (exampleOf(ctx.card) || {}) : {};
      return { code: ctx.code, phase: ctx.phase, step: ctx.step, qid: we.question_id || '' };
    },
    applyItemEffect: applyItemEffect,
    state: function () {
      if (!ctx) return null;
      return {
        code: ctx.code, phase: ctx.phase, step: ctx.step, hintLevel: ctx.hintLevel,
        hintTotal: hintsOf(ctx.card).length, viewedSolution: ctx.viewedSolution === true,
        completed: ctx.completed === true, hasCard: !!ctx.card
      };
    }
  };

  /* ---------- 生命周期 ---------- */

  function render(root, params) {
    var code = params && params.code ? String(params.code) : '';
    ctx = null;
    cardMap = null; /* 教学卡可能被 T14 补全，每次进入重取 */
    var card = code ? cardOf(code) : null;
    var kp = code ? (Data.kp(code) || null) : null;
    if (!card && !kp) {
      var v = el('div', 'view teach-view');
      v.appendChild(notFound(code));
      root.appendChild(v);
      return;
    }
    ctx = newCtx(code, root);
    if (card) {
      var rec = recOf(code);
      if (rec) {
        applyRec(rec);
        if (!rec.completed && rec.phase && rec.phase !== 'why') ctx.awaitChoice = true;
      }
      if (ctx.completed) ctx.phase = 'done';
    } else {
      ctx.phase = 'simple';
    }
    draw();
  }

  function destroy() {
    ctx = null;
  }

  App.registerView('teach', { render: render, destroy: destroy });
})();
