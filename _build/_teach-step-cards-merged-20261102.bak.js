/* teach-step.js — 步骤化例题教学（T16）
   流程：先看题 → 开始教学 → 逐步引导（每步作答）→ 答错兜底（一次提示、再次讲解）
        → 走完进入同类题巩固（题目直接亮出来作答，无教学按钮）

   T17 调整：
   1. 例题内容改由 app/src/data/teach-steps.js 提供，按路由 :code 取，不再写死在视图里。
   2. 答错分两级：第一次只给提问式提示（不揭答案），第二次才给这一步的完整思路。
   3. 不做"你错在哪"的诊断——那属于 AI 追问，按钮里直接带上题目、选项和当前步骤。 */
(function () {
  'use strict';

  var DEFAULT_CODE = 'KP-M03';

  var st = {
    lesson: null,
    stage: 'intro',
    step: 0, picked: null, verdict: '', help: '', tries: 0, preAnswer: null, showOpts: false, showTips: false,
    round: [], pIdx: 0, pPicked: null, pVerdict: '', right: 0
  };

  function el(tag, cls, text) {
    var n = document.createElement(tag);
    if (cls) n.className = cls;
    if (text !== undefined && text !== null) n.textContent = String(text);
    return n;
  }

  function letter(i) { return String.fromCharCode(65 + i); }

  function resetAll() {
    st.stage = 'intro'; st.step = 0; st.picked = null; st.verdict = ''; st.help = ''; st.tries = 0;
    st.preAnswer = null; st.showOpts = false; st.showTips = false;
    st.round = []; st.pIdx = 0; st.pPicked = null; st.pVerdict = ''; st.right = 0;
  }

  function ensureLesson(params) {
    var code = params && params.code ? String(params.code) : DEFAULT_CODE;
    var all = window.TeachSteps || {};
    var L = all[code] || null;
    if (st.lesson !== L) {
      st.lesson = L;
      resetAll();
    }
    return L;
  }

  function loadRound() {
    var out = [];
    var ids = (st.lesson && st.lesson.practice) || [];
    ids.forEach(function (id) {
      var q = window.Data ? Data.byId(id) : null;
      if (q && Array.isArray(q.options) && q.options.length) out.push(q);
    });
    return out;
  }

  function answerIndex(q) {
    var a = String(q.answer_letters || q.answer || '').trim().toUpperCase();
    if (/^[A-D]$/.test(a)) return a.charCodeAt(0) - 65;
    var n = Number(a);
    return Number.isFinite(n) ? n : -1;
  }

  /* 例题本身整理成"题"的形状，交给 AI 追问做上下文 */
  function lessonQuestion() {
    var L = st.lesson;
    return {
      id: L.code + '-example',
      stem: L.stem,
      options: L.options.slice(),
      answer_letters: letter(L.answer),
      explanation: L.solution || '',
      kp_name: L.name
    };
  }

  function stepContext(s, pickedIdx) {
    var rows = [];
    rows.push('【我正在看的例题教学】');
    rows.push('【第 ' + (st.step + 1) + ' 步】' + s.title);
    rows.push('【这一步在问】' + s.ask);
    if (pickedIdx !== null && pickedIdx !== undefined && pickedIdx >= 0) {
      rows.push('【我选了】' + letter(pickedIdx) + '. ' + s.choices[pickedIdx]);
    }
    rows.push('【这一步的正确选项】' + letter(s.correct) + '. ' + s.choices[s.correct]);
    return rows.join('\n');
  }

  function askAI(s, pickedIdx) {
    var q = lessonQuestion();
    var extra = stepContext(s, pickedIdx);
    var text = '我这一步错在哪里？';
    if (window.AI && typeof AI.openForStep === 'function') {
      AI.openForStep(q, extra, text);
    } else if (window.AI && typeof AI.openForQuestion === 'function') {
      AI.openForQuestion(q);
    } else {
      App.toast('AI 模块没加载', 'err');
    }
  }

  /* 顶部「公式 · 常见错误」折叠条：默认收起，只占一行 */
  function buildTips(L, root, params) {
    var c = L.card;
    if (!c) return null;
    var formulas = c.formulas || [];
    var mistakes = c.mistakes || [];
    var total = formulas.length + mistakes.length;
    if (!total) return null;

    var box = el('div', 'card tstep-tips');
    var tog = el('button', 'tstep-tips-toggle');
    tog.type = 'button';
    tog.appendChild(el('span', 'tstep-tips-label', '公式 · 常见错误'));
    tog.appendChild(el('span', 'tstep-tips-count', total + ' 条'));
    tog.appendChild(el('span', 'tstep-tips-arrow', st.showTips ? '收起 ▲' : '展开 ▼'));
    tog.addEventListener('click', function () {
      st.showTips = !st.showTips;
      render(root, params);
    });
    box.appendChild(tog);

    if (st.showTips) {
      var body = el('div', 'tstep-tips-body');
      if (formulas.length) {
        body.appendChild(el('div', 'tstep-tips-sec', '常用公式'));
        var wrap = el('div', 'tstep-tips-formulas');
        formulas.forEach(function (t) {
          wrap.appendChild(el('div', 'tstep-tips-formula', String(t)));
        });
        body.appendChild(wrap);
      }
      if (mistakes.length) {
        body.appendChild(el('div', 'tstep-tips-sec', '常见错误'));
        mistakes.forEach(function (m) {
          var row = el('div', 'tstep-tips-mistake');
          row.appendChild(el('div', 'tstep-mistake-wrong', '错法：' + m.wrong));
          if (m.why) row.appendChild(el('div', 'tstep-mistake-why', '为什么错：' + m.why));
          if (m.fix) row.appendChild(el('div', 'tstep-mistake-fix', '怎么改：' + m.fix));
          body.appendChild(row);
        });
      }
      box.appendChild(body);
    }
    return box;
  }

  /* 同类题训练：本知识点里最该练的一道（没做过 > 答错/半掌握 > 学习中），跳过存疑题与本课例题 */
  function pickNextQuestion(L) {
    var pool = (window.Data && typeof Data.questionsByKP === 'function') ? Data.questionsByKP(L.code) : [];
    pool = pool.filter(function (q) {
      if (!q || q.id === L.qid) return false;
      if (q.defects && q.defects.length) return false;
      if (window.Data && typeof Data.isSuspect === 'function' && Data.isSuspect(q)) return false;
      return true;
    });
    if (!pool.length) return null;
    var s = Store.get();
    function rank(q) {
      var st = window.Data && Data.statusOf ? Data.statusOf(q) : 'new';
      var p = s.progress[q.id];
      if (st === 'new' || !p || !p.attempts) return 0;
      if (st === 'wrong' || st === 'half') return 1;
      if (st === 'learning') return 2;
      return 3;
    }
    return pool.slice().sort(function (a, b) {
      var d = rank(a) - rank(b);
      return d !== 0 ? d : (a.difficulty || 1) - (b.difficulty || 1);
    })[0];
  }

  /* 下一个知识点：按 30 天计划的顺序找下一个有脚本的知识点；计划里没有就用 KP 顺序兜底 */
  function nextKpCode(code) {
    var order = [];
    try { order = (window.Data && Data.plan && Data.plan().order) || []; } catch (e) { order = []; }
    if (!order.length) order = (window.KP_DATA || []).map(function (k) { return k.code; });
    var i = order.indexOf(code);
    for (var j = i + 1; j < order.length; j++) {
      if (window.TeachSteps && TeachSteps[order[j]]) return order[j];
    }
    return null;
  }

  function goNextKp(L, params) {
    var next = nextKpCode(L.code);
    if (!next) {
      App.toast('计划里的知识点都学完了', 'info');
      App.navigate('kp');
      return;
    }
    resetAll();
    App.navigate('teachStep', { code: next });
  }

  function render(root, params) {
    var L = ensureLesson(params);

    root.innerHTML = '';
    var view = el('div', 'view');
    root.appendChild(view);

    if (!L) {
      var miss = el('div', 'card');
      miss.appendChild(el('div', 'card-title', '这个知识点还没有教学脚本'));
      miss.appendChild(el('div', 'muted', '步骤化教学还在逐个铺开，目前只有「函数与图象」写好了。'));
      var back = el('button', 'btn btn-block', '回自由漫游');
      back.style.marginTop = '12px';
      back.addEventListener('click', function () { App.navigate('roam'); });
      miss.appendChild(back);
      view.appendChild(miss);
      return;
    }

    var h = el('div', 'tstep-head');
    h.appendChild(el('div', 'tstep-kp', L.name + ' · ' + (st.stage === 'practice' ? '同类题巩固' : '例题教学')));
    var track = el('div', 'tstep-track');
    var total = st.stage === 'practice' ? st.round.length : L.steps.length;
    var now = st.stage === 'practice' ? st.pIdx : st.step;
    for (var i = 0; i < total; i++) {
      track.appendChild(el('span', 'tstep-dot' + (i < now ? ' done' : i === now ? ' now' : '')));
    }
    h.appendChild(track);
    view.appendChild(h);

    if (st.stage === 'end') {
      var fin = el('div', 'card');
      fin.appendChild(el('div', 'card-title', st.round.length ? '这一轮走完了' : '这一课走完了'));
      fin.appendChild(el('div', 'muted', st.round.length
        ? '同类题做对 ' + st.right + ' / ' + st.round.length + ' 道。'
        : '这个知识点还没有配同类题，先回题库按知识点练。'));
      var again = el('button', 'btn btn-block', '再来一次');
      again.style.marginTop = '12px';
      again.addEventListener('click', function () { resetAll(); render(root, params); });
      fin.appendChild(again);

      var drill = el('button', 'btn btn-block', '同类题训练');
      drill.style.marginTop = '8px';
      drill.addEventListener('click', function () {
        var q = pickNextQuestion(L);
        if (q) { App.navigate('question', { id: q.id }); return; }
        App.toast('这个知识点的题都练过了，试试下一个知识点', 'info');
        App.navigate('kp');
      });
      fin.appendChild(drill);

      var nextKp = el('button', 'btn btn-primary btn-block', '下一个知识点');
      nextKp.style.marginTop = '8px';
      nextKp.addEventListener('click', function () { goNextKp(L, params); });
      fin.appendChild(nextKp);
      view.appendChild(fin);
      return;
    }

    if (st.stage === 'practice') { renderPractice(view, root, params); return; }

    var tips = buildTips(L, root, params);
    if (tips) view.appendChild(tips);

    var q = el('div', 'card tstep-q');
    q.appendChild(el('div', 'tstep-qtag', L.code + ' · 例题'));
    q.appendChild(el('div', 'tstep-stem', L.stem));

    if (st.stage === 'intro') {
      /* 引导阶段：选项全展开、可点选 */
      var opts = el('div', 'tstep-opts');
      L.options.forEach(function (text, i) {
        var row = el('button', 'tstep-opt');
        row.type = 'button';
        row.appendChild(el('span', 'tstep-letter', letter(i)));
        row.appendChild(el('span', 'tstep-text', text));
        if (st.preAnswer === i) row.classList.add('picked');
        row.addEventListener('click', function () { st.preAnswer = i; render(root, params); });
        opts.appendChild(row);
      });
      q.appendChild(opts);
    } else {
      /* 教学阶段：选项默认收起，把纵向空间让给下面的讲解 */
      var fold = el('button', 'tstep-fold');
      fold.type = 'button';
      fold.textContent = st.showOpts ? '收起选项' : '展开选项';
      fold.addEventListener('click', function () {
        st.showOpts = !st.showOpts;
        render(root, params);
      });
      q.appendChild(fold);
      if (st.showOpts) {
        var list = el('div', 'tstep-opts tstep-opts-static');
        L.options.forEach(function (text, i) {
          var row = el('div', 'tstep-opt is-static');
          row.appendChild(el('span', 'tstep-letter', letter(i)));
          row.appendChild(el('span', 'tstep-text', text));
          list.appendChild(row);
        });
        q.appendChild(list);
      }
    }
    view.appendChild(q);

    if (st.stage === 'intro') {
      var bar = el('div', 'tstep-actions');
      var submit = el('button', 'btn btn-block',
        st.preAnswer === null ? '提交答案' : '已选 ' + letter(st.preAnswer) + '，提交');
      submit.addEventListener('click', function () {
        App.toast(st.preAnswer === null ? '先选一个答案，也可以直接开始教学' : '已记下你的答案，开始教学', 'info');
      });
      bar.appendChild(submit);
      var start = el('button', 'btn btn-block btn-primary', '开始教学');
      start.style.marginTop = '8px';
      start.addEventListener('click', function () {
        st.stage = 'teach'; st.step = 0; st.picked = null; st.verdict = ''; st.help = ''; st.tries = 0; st.showOpts = false; st.showTips = false;
        render(root, params);
      });
      bar.appendChild(start);
      view.appendChild(bar);
      view.appendChild(el('div', 'hint', '选不选都行。开始教学后，会一步一步告诉你该怎么想。'));
      return;
    }

    var s = L.steps[st.step];
    var card = el('div', 'card tstep-step');
    card.appendChild(el('div', 'tstep-title', s.title));
    card.appendChild(el('div', 'tstep-say', s.say));
    card.appendChild(el('div', 'tstep-ask', s.ask));

    var box = el('div', 'tstep-choices');
    s.choices.forEach(function (text, i) {
      var row = el('button', 'tstep-choice');
      row.type = 'button';
      var mark = el('span', 'tstep-mark', '');
      row.appendChild(el('span', 'tstep-ctext', text));
      row.appendChild(mark);
      if (st.picked === i && st.verdict === 'ok') { row.classList.add('ok'); mark.textContent = '✓'; }
      if (st.picked === i && st.verdict === 'no') { row.classList.add('no'); mark.textContent = '×'; }
      row.addEventListener('click', function () {
        if (st.verdict === 'ok') return;
        st.picked = i;
        if (i === s.correct) {
          st.verdict = 'ok';
          st.help = '';
          render(root, params);
          setTimeout(function () {
            if (st.step + 1 >= L.steps.length) {
              st.round = loadRound();
              st.pIdx = 0; st.pPicked = null; st.pVerdict = ''; st.right = 0;
              st.stage = st.round.length ? 'practice' : 'end';
            } else {
              st.step += 1;
            }
            st.picked = null;
            st.verdict = '';
            st.help = '';
            st.tries = 0;
            render(root, params);
          }, 760);
        } else {
          st.verdict = 'no';
          st.tries += 1;
          st.help = st.tries >= 2 ? 'why' : 'hint';
          render(root, params);
        }
      });
      box.appendChild(row);
    });
    card.appendChild(box);

    if (st.verdict === 'no') {
      var hintMode = st.help === 'hint';
      var help = el('div', 'tstep-help' + (hintMode ? ' hint' : ' why'));
      help.appendChild(el('div', 'tstep-help-title', hintMode ? '再想一想' : '这一步该怎么想'));
      help.appendChild(el('div', 'tstep-help-body', hintMode ? s.hint : s.why));
      var acts = el('div', 'tstep-help-acts');
      var retry = el('button', 'tstep-btn', '再试一次');
      retry.addEventListener('click', function () {
        st.picked = null; st.verdict = ''; st.help = ''; render(root, params);
      });
      acts.appendChild(retry);
      var ask = el('button', 'tstep-btn tstep-btn-primary', '问 AI');
      ask.addEventListener('click', function () { askAI(s, st.picked); });
      acts.appendChild(ask);
      help.appendChild(acts);
      card.appendChild(help);
    }

    if (st.verdict === 'ok') card.appendChild(el('div', 'tstep-ok', '答对了，继续下一步'));
    view.appendChild(card);
  }

  function renderPractice(view, root, params) {
    var q = st.round[st.pIdx];
    if (!q) { st.stage = 'end'; render(root, params); return; }
    var idx = answerIndex(q);

    var card = el('div', 'card tstep-q');
    card.appendChild(el('div', 'tstep-qtag', '同类题 ' + (st.pIdx + 1) + ' / ' + st.round.length));
    card.appendChild(el('div', 'tstep-stem', q.stem));

    var opts = el('div', 'tstep-choices');
    q.options.forEach(function (text, i) {
      var row = el('button', 'tstep-choice');
      row.type = 'button';
      var mark = el('span', 'tstep-mark', '');
      row.appendChild(el('span', 'tstep-ctext', letter(i) + '. ' + text));
      row.appendChild(mark);
      if (st.pPicked === i && st.pVerdict === 'ok') { row.classList.add('ok'); mark.textContent = '✓'; }
      if (st.pPicked === i && st.pVerdict === 'no') { row.classList.add('no'); mark.textContent = '×'; }
      row.addEventListener('click', function () {
        if (st.pVerdict === 'ok') return;
        st.pPicked = i;
        st.pVerdict = i === idx ? 'ok' : 'no';
        if (st.pVerdict === 'ok') st.right += 1;
        render(root, params);
        if (st.pVerdict === 'ok') {
          setTimeout(function () {
            st.pIdx += 1;
            st.pPicked = null;
            st.pVerdict = '';
            if (st.pIdx >= st.round.length) st.stage = 'end';
            render(root, params);
          }, 780);
        }
      });
      opts.appendChild(row);
    });
    card.appendChild(opts);

    if (st.pVerdict === 'no') {
      var help = el('div', 'tstep-help');
      help.appendChild(el('div', 'tstep-help-title', '这题没做对'));
      if (q.explanation) help.appendChild(el('div', 'tstep-help-body', q.explanation));
      var acts = el('div', 'tstep-help-acts');
      var retry = el('button', 'tstep-btn', '再试一次');
      retry.addEventListener('click', function () { st.pPicked = null; st.pVerdict = ''; render(root, params); });
      acts.appendChild(retry);
      var next = el('button', 'tstep-btn tstep-btn-primary', '下一题');
      next.addEventListener('click', function () {
        st.pIdx += 1; st.pPicked = null; st.pVerdict = '';
        if (st.pIdx >= st.round.length) st.stage = 'end';
        render(root, params);
      });
      acts.appendChild(next);
      help.appendChild(acts);
      card.appendChild(help);
    }

    if (st.pVerdict === 'ok') card.appendChild(el('div', 'tstep-ok', '答对了'));
    view.appendChild(card);
  }

  /* 供 AI 悬浮球取当前例题上下文（本视图的路由参数是 :code，不是题目 ID） */
  window.TeachStepContext = function () {
    return st.lesson ? lessonQuestion() : null;
  };

  App.registerView('teachStep', { render: render });
})();
