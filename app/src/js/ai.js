/* ai.js — T15：AI 追问（本机直连 + 双模型卡片堆叠）
   不依赖任何服务器：Key 存在 localStorage，浏览器直接调用模型接口。
   跨模块依赖一律判空。设计依据见 _tasks/T15-AI追问本机直连.md */
(function () {
  'use strict';

  /* ---------- 供应商 ---------- */

  var PROVIDERS = {
    deepseek: {
      name: 'DeepSeek',
      model: 'deepseek-flash',
      /* 快速 = V4.1-Flash；深度 = V4-Pro（官方 2026-11 价格表：输出约 3.4 倍） */
      models: { fast: 'deepseek-flash', deep: 'deepseek-v4-pro' },
      url: 'https://api.deepseek.com/v1/chat/completions'
    }
  };
  var ORDER = ['deepseek'];
  var KEY_PREFIX = 'railway.ai.key.';
  var MODE_STORE = 'railway.ai.mode';

  /* 统一提示出口：独立页（无 App）里降级成自绘提示，主应用行为不变 */
  function toast(msg, kind) {
    if (window.App && typeof App.toast === 'function') return App.toast(msg, kind);
    try {
      var box = document.getElementById('ai-toast');
      if (!box) {
        box = document.createElement('div');
        box.id = 'ai-toast';
        box.style.cssText = 'position:fixed;left:50%;bottom:96px;transform:translateX(-50%);z-index:99999;' +
          'padding:9px 16px;border-radius:10px;font-size:13px;color:#fff;background:rgba(22,32,47,.9);' +
          'transition:opacity .25s;pointer-events:none;max-width:78vw;text-align:center';
        document.body.appendChild(box);
      }
      box.textContent = msg;
      box.style.opacity = '1';
      clearTimeout(box.__t);
      box.__t = setTimeout(function () { box.style.opacity = '0'; }, 2200);
    } catch (e) {}
  }

  function readMode() {
    try { return localStorage.getItem(MODE_STORE) === 'deep' ? 'deep' : 'fast'; } catch (e) { return 'fast'; }
  }
  function modelOf(providerId) {
    var p = PROVIDERS[providerId];
    var m = readMode();
    return (p && p.models && p.models[m]) || (p && p.model) || '';
  }
  var SESSION_STORE = 'railway.ai.sessions';
  var SESSION_MAX = 100;
  var SESSION_BYTES = 1.5 * 1024 * 1024;
  var TIMEOUT_MS = 30000;
  var MAX_QUESTION_CHARS = 300;

  /* 2026-11-29 重写：旧版把模型限死成「只能转述官方解析」，导致问什么都在复述答案。
     新版要求：先回答问题本身；允许用通识与解题方法推理；允许指出解析的问题；禁止编造题目条件。 */
  var SYSTEM_PROMPT = [
    '你是一名行测/公考答疑老师。你的任务是把用户的问题讲明白，而不是复述题干、选项或官方解析。',
    '',
    '怎么答：',
    '1. 先看清用户到底在问什么：问「为什么选 B」就讲 B 为什么对、别的选项为什么不对；问「这一步怎么想」就讲判断路径和依据；问「我错在哪」就针对他选的项分析错因。',
    '2. 可以并且应该用你自己的知识解释：定义、公式、常见题型套路、干扰项设计手法。不要因为解析没写就不讲。',
    '3. 如果你认为官方解析讲得不对、不完整或结论可疑，直接说出来并给出理由。',
    '4. 不要编造题目里没有的条件、数据或出处。需要假设时先说明「假设…」；确实无法判断时直说，不要硬编。',
    '5. 不要复述解析原文，用你自己的话讲。用户已经能看懂解析的话，就不需要问你。',
    '',
    '格式：',
    '- 第一行用一句话直接回答用户的问题，以「结论：」开头（20~40 字，回答的是他的疑问，不是答案字母）。',
    '- 第二行起展开，300 字以内；需要时用小步骤或「A 项 vs B 项」对比。能短则短，别凑字数。'
  ].join('\n');

  /* ---------- 状态 ---------- */

  var st = {
    open: false, closing: false, view: 'chat',
    ctx: null, quote: '', question: '',
    cards: [], front: 0, sending: false, aborts: [],
    session: null, sessions: [], lastFocus: null
  };

  var dom = {
    root: null, ball: null, deck: null, stage: null, cards: [], input: null, send: null,
    hist: null, histList: null, ctxPanel: null
  };

  /* ---------- 小工具 ---------- */

  function el(tag, cls, text) {
    var node = document.createElement(tag);
    if (cls) node.className = cls;
    if (text !== undefined && text !== null) node.textContent = String(text);
    return node;
  }

  function btn(label, cls, onClick) {
    var b = el('button', cls, label);
    b.type = 'button';
    b.addEventListener('click', onClick);
    return b;
  }

  function clear(node) {
    while (node && node.firstChild) node.removeChild(node.firstChild);
  }

  function readStore(key) {
    try { return localStorage.getItem(key) || ''; } catch (e) { return ''; }
  }

  function writeStore(key, value) {
    try { localStorage.setItem(key, value); return true; } catch (e) { return false; }
  }

  function keyOf(id) { return readStore(KEY_PREFIX + id); }

  function readyProviders() {
    return ORDER.filter(function (id) { return !!keyOf(id); });
  }

  function openPossible() { return readyProviders().length > 0; }

  /* ---------- 题目上下文 ---------- */

  function optionText(q) {
    var rows = [];
    var opts = q && Array.isArray(q.options) ? q.options : [];
    opts.forEach(function (o, i) {
      var letter = String.fromCharCode(65 + i);
      var text = '';
      if (typeof o === 'string') text = o;
      else if (o && typeof o === 'object') text = o.text || o.label || o.content || '';
      if (text) rows.push(letter + '. ' + text);
    });
    return rows.join('\n');
  }

  function answerText(q) {
    if (!q) return '';
    var a = q.answer_letters || q.answer || '';
    if (Array.isArray(a)) return a.join('、');
    return String(a);
  }

  function questionBlock(q, quote) {
    var parts = [];
    parts.push('【题目】' + String(q.stem || '').trim());
    var opts = optionText(q);
    if (opts) parts.push('【选项】\n' + opts);
    var ans = answerText(q);
    if (ans) parts.push('【正确答案】' + ans);
    var exp = String(q.explanation || '').trim();
    if (exp) parts.push('【官方解析】' + exp);
    if (q.kp_name) parts.push('【关联知识点】' + q.kp_name + (q.kp ? '（' + q.kp + '）' : ''));
    if (q.defects && q.defects.length) parts.push('【注意】本题被标记为存疑，答案与解析可能不可靠。');
    if (quote) parts.push('【我在看这句】' + quote);
    return parts.join('\n\n');
  }

  function makeContext(q) {
    if (!q || !q.id) return null;
    return { kind: 'question', qid: q.id, label: q.kp_name ? q.id + ' · ' + q.kp_name : q.id, q: q };
  }

  function currentContext(maybeQuestion) {
    var q = maybeQuestion;
    var r = (window.App && typeof App.currentRoute === 'function') ? App.currentRoute() : null;
    /* 例题教学页的 :code 不是题目 ID，靠视图自己报当前例题 */
    if (!q && r && r.name === 'teachStep' && typeof window.TeachStepContext === 'function') {
      q = window.TeachStepContext();
    }
    if (!q && window.Question && typeof Question.current === 'function') q = Question.current();
    if (!q && r && r.params && r.params.id && window.Data) q = Data.byId(r.params.id);
    return makeContext(q);
  }

  /* ---------- 请求 ---------- */

  function httpReason(status) {
    if (status === 401 || status === 403) return 'Key 无效或没有权限（' + status + '）';
    if (status === 429) return '额度或频率超限（429）';
    if (status === 404) return '接口地址不存在（404），该厂商可能不支持这个模型名';
    if (status >= 500) return '服务端异常（' + status + '）';
    return '请求失败（' + status + '）';
  }

  /* 从返回文本里拆出「结论」与「详解」 */
  function splitAnswer(text) {
    var raw = String(text || '').trim();
    if (!raw) return { conclusion: '（空回答）', detail: '' };
    var lines = raw.split(/\r?\n/);
    var ci = -1;
    for (var i = 0; i < lines.length; i++) {
      if (/^\s*(【结论】|结论[:：])/.test(lines[i])) { ci = i; break; }
    }
    if (ci >= 0) {
      var concl = lines[ci].replace(/^\s*(【结论】|结论[:：])\s*/, '').trim();
      var rest = lines.slice(ci + 1).join('\n').trim();
      if (!concl && lines[ci + 1]) { concl = lines[ci + 1].trim(); rest = lines.slice(ci + 2).join('\n').trim(); }
      return { conclusion: concl || '（无结论）', detail: rest };
    }
    var m = raw.match(/^(.{2,60}?)[。！？\n]/);
    if (m) return { conclusion: m[1].trim(), detail: raw.slice(m[0].length).trim() };
    return { conclusion: raw.slice(0, 40), detail: raw.slice(40).trim() };
  }

  /* 判断回答是否只是把官方解析复述了一遍（用于自动重问一次） */
  function normForCompare(s) {
    return String(s || '').replace(/[\s，。；：、！？（）()「」【】"'']/g, '');
  }
  function bigramSet(s) {
    var t = normForCompare(s);
    var set = new Set();
    for (var i = 0; i < t.length - 1; i++) set.add(t.slice(i, i + 2));
    return set;
  }
  function jaccard(a, b) {
    if (!a.size || !b.size) return 0;
    var inter = 0;
    a.forEach(function (x) { if (b.has(x)) inter++; });
    return inter / (a.size + b.size - inter);
  }
  function looksLikeParaphrase(out, q) {
    if (!q) return false;
    var exp = String(q.explanation || '').trim();
    if (exp.length < 40) return false;
    var ans = normForCompare(out.conclusion + out.detail);
    if (ans.length < 30) return false;
    return jaccard(bigramSet(out.detail || out.conclusion), bigramSet(exp)) > 0.72;
  }

  function askOne(providerId, messages, forceModel) {
    var p = PROVIDERS[providerId];
    var key = keyOf(providerId);
    var model = forceModel || modelOf(providerId);
    var ctrl = new AbortController();
    st.aborts.push(ctrl);
    var timer = setTimeout(function () { ctrl.abort(); }, TIMEOUT_MS);

    return fetch(p.url, {
      method: 'POST',
      mode: 'cors',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': 'Bearer ' + key
      },
      body: JSON.stringify({
        model: model,
        messages: messages,
        temperature: 0.5,
        max_tokens: 1500,
        stream: false
      }),
      signal: ctrl.signal
    }).then(function (res) {
      clearTimeout(timer);
      if (!res.ok) {
        var err = new Error(httpReason(res.status));
        err.status = res.status;
        throw err;
      }
      return res.json();
    }).then(function (json) {
      var choice = json && json.choices && json.choices[0];
      var content = choice && choice.message ? choice.message.content : '';
      if (!content) throw new Error('返回内容为空');
      var parts = splitAnswer(content);
      return { conclusion: parts.conclusion, detail: parts.detail };
    }).catch(function (err) {
      clearTimeout(timer);
      /* 深度模型名不可用时自动降级到快速模型，避免开关直接报错 */
      if (err && err.status === 404 && !forceModel && readMode() === 'deep' && p.models && p.models.fast) {
        try { window.__aiModelFallback = (window.__aiModelFallback || 0) + 1; } catch (e) {}
        return askOne(providerId, messages, p.models.fast);
      }
      if (err && err.name === 'AbortError') throw new Error('超时：30 秒没有响应');
      if (err instanceof TypeError) throw new Error('网络不通，或被该厂商的跨域策略拦住');
      throw err;
    });
  }

  function buildMessages(ctx, question) {
    var q = ctx && ctx.q ? ctx.q : null;
    var block = q ? questionBlock(q, st.quote) : ('【我在看】' + st.quote);
    if (ctx && ctx.extra) block += '\n\n' + ctx.extra;
    var user = block + '\n\n【我的疑问】' + question +
      '\n\n【回答要求】针对「我的疑问」作答：不要复述题干、选项或解析原文；用你自己的话解释「为什么」，' +
      '需要时指出其它选项错在哪；解析没讲到的也可以讲。';
    var msgs = [{ role: 'system', content: SYSTEM_PROMPT }];
    if (st.session && Array.isArray(st.session.turns)) {
      st.session.turns.forEach(function (t) {
        if (!t.a) return;
        msgs.push({ role: 'user', content: t.q });
        msgs.push({ role: 'assistant', content: t.a });
      });
    }
    msgs.push({ role: 'user', content: user });
    return msgs;
  }

  /* ---------- 会话存储 ---------- */

  function loadSessions() {
    var raw = readStore(SESSION_STORE);
    if (!raw) return [];
    try {
      var arr = JSON.parse(raw);
      return Array.isArray(arr) ? arr : [];
    } catch (e) { return []; }
  }

  function trimSessions(list) {
    var out = list.slice(0, SESSION_MAX);
    var size = 0;
    var kept = [];
    for (var i = 0; i < out.length; i++) {
      size += JSON.stringify(out[i]).length;
      if (size > SESSION_BYTES && kept.length > 0) break;
      kept.push(out[i]);
    }
    return kept;
  }

  function persistSession() {
    st.sessions = trimSessions(st.sessions);
    var payload = JSON.stringify(st.sessions);
    if (!writeStore(SESSION_STORE, payload)) {
      st.sessions = st.sessions.slice(0, Math.max(1, st.sessions.length - 20));
      writeStore(SESSION_STORE, JSON.stringify(st.sessions));
    }
  }

  function startSession() {
    st.sessions = loadSessions();
    st.session = {
      id: 'S' + Date.now().toString(36),
      qid: st.ctx ? st.ctx.qid : '',
      label: st.ctx ? st.ctx.label : '',
      at: Date.now(),
      first: '',
      turns: []
    };
  }

  function commitSession() {
    if (!st.session) return;
    if (!st.session.turns.length) return;
    var found = false;
    st.sessions.forEach(function (s) {
      if (s.id === st.session.id) { found = true; s.turns = st.session.turns; s.first = st.session.first; }
    });
    if (!found) st.sessions.unshift(st.session);
    persistSession();
  }

  /* ---------- DOM ---------- */

  function buildDom() {
    var root = el('div', 'ai-root');
    dom.root = root;

    var ball = el('button', 'ai-ball');
    ball.type = 'button';
    ball.setAttribute('aria-label', '问 AI');
    ball.appendChild(el('span', 'ai-ball-mark', '?'));
    ball.addEventListener('click', onBallClick);
    dom.ball = ball;
    root.appendChild(ball);

    var deck = el('div', 'ai-deck');
    dom.deck = deck;

    var stage = el('div', 'ai-stage');
    dom.stage = stage;
    deck.appendChild(stage);

    var empty = el('div', 'ai-empty');
    dom.empty = empty;
    stage.appendChild(empty);

    var inputBar = el('div', 'ai-inputbar');
    var input = document.createElement('input');
    input.type = 'text';
    input.className = 'ai-input';
    input.placeholder = '输入你的疑问…';
    input.maxLength = MAX_QUESTION_CHARS;
    input.addEventListener('keydown', function (e) {
      if (e.key === 'Enter' && !e.isComposing) { e.preventDefault(); send(); }
    });
    dom.input = input;
    inputBar.appendChild(input);
    dom.send = btn('发送', 'ai-send', send);
    inputBar.appendChild(dom.send);
    deck.appendChild(inputBar);

    var hist = el('div', 'ai-hist');
    dom.hist = hist;
    deck.appendChild(hist);

    /* 上下文面板：让用户看清 AI 这次到底拿到了哪道题、哪些选项 */
    var ctxp = el('div', 'ai-ctx');
    dom.ctxPanel = ctxp;
    deck.appendChild(ctxp);

    root.appendChild(deck);
    document.body.appendChild(root);

    deck.addEventListener('click', function (e) {
      if (e.target === deck || e.target === dom.stage) close();
    });
  }

  function ballVisible(route) {
    if (!route) return false;
    /* teachStep 是例题教学/同类题巩固页，上下文由视图的 TeachStepContext() 提供 */
    return route.name === 'question' || route.name === 'teach' || route.name === 'kpDetail' ||
      route.name === 'teachStep';
  }

  function syncBall() {
    if (!dom.ball) {
      if (window.App && App.currentRoute && ballVisible(App.currentRoute()) && !st.open) {
        if (!dom.root) buildDom();
      }
    }
    if (!dom.ball) return;
    var route = window.App && App.currentRoute ? App.currentRoute() : null;
    var show = openPossible() && ballVisible(route) && !st.open;
    dom.ball.classList.toggle('show', !!show);
  }

  /* ---------- 卡片 ---------- */

  function cardNode(index) {
    var node = el('div', 'ai-card');
    node.setAttribute('data-idx', String(index));

    var head = el('div', 'ai-card-head');
    head.appendChild(el('span', 'ai-card-who', ''));
    head.appendChild(btn('上下文', 'ai-card-btn', function (e) {
      e.stopPropagation();
      toggleContext();
    }));
    head.appendChild(btn('历史', 'ai-card-btn', function (e) {
      e.stopPropagation();
      toggleHistory();
    }));
    node.appendChild(head);

    var body = el('div', 'ai-card-body', '');
    body.addEventListener('scroll', function () {
      var atEnd = body.scrollTop + body.clientHeight >= body.scrollHeight - 8;
      node.classList.toggle('at-end', atEnd);
    }, { passive: true });
    node.appendChild(body);

    node.addEventListener('click', function () {
      if (index !== st.front) swapTo(index);
    });

    /* 背面卡：从右往左滑也可以切过来 */
    var sx = 0;
    var sy = 0;
    var tracking = false;
    node.addEventListener('touchstart', function (e) {
      if (index === st.front || !e.touches[0]) return;
      sx = e.touches[0].clientX;
      sy = e.touches[0].clientY;
      tracking = true;
    }, { passive: true });
    node.addEventListener('touchmove', function (e) {
      if (!tracking || !e.touches[0]) return;
      var dx = e.touches[0].clientX - sx;
      var dy = e.touches[0].clientY - sy;
      if (dx < -36 && Math.abs(dx) > Math.abs(dy)) {
        tracking = false;
        swapTo(index);
      }
    }, { passive: true });
    node.addEventListener('touchend', function () { tracking = false; }, { passive: true });

    return node;
  }

  function paintCards() {
    if (!dom.deck) return;
    dom.cards.forEach(function (node) { node.remove(); });
    dom.cards = [];
    if (!st.cards.length) { paintEmpty(); return; }

    st.cards.forEach(function (card, idx) {
      var node = cardNode(idx);
      node.classList.toggle('back', idx !== st.front);
      node.classList.toggle('front', idx === st.front);

      node.querySelector('.ai-card-who').textContent = card.name || '';
      var body = node.querySelector('.ai-card-body');
      clear(body);

      if (card.status === 'loading') {
        body.appendChild(el('div', 'ai-loading', '正在作答…'));
      } else if (card.status === 'error') {
        var box = el('div', 'ai-err');
        box.appendChild(el('div', 'ai-err-title', card.name + ' 请求失败'));
        box.appendChild(el('div', 'ai-err-msg', card.error || '未知错误'));
        if (card.single) {
          box.appendChild(el('div', 'ai-err-hint', '请检查 Key 是否有效、余额是否充足。'));
        }
        var acts = el('div', 'ai-err-acts');
        acts.appendChild(btn('重试', 'ai-err-btn', function (e) {
          e.stopPropagation();
          resend();
        }));
        if (st.cards.length > 1) {
          acts.appendChild(btn('只看另一个', 'ai-err-btn', function (e) {
            e.stopPropagation();
            dropCard(idx);
          }));
        }
        box.appendChild(acts);
        body.appendChild(box);
      } else {
        if (card.conclusion) body.appendChild(el('div', 'ai-concl', card.conclusion));
        if (card.detail) body.appendChild(el('div', 'ai-detail', card.detail));
        if (!card.conclusion && !card.detail) body.appendChild(el('div', 'ai-loading', '（空回答）'));
      }

      dom.stage.appendChild(node);
      dom.cards.push(node);
    });

    paintEmpty();
  }

  /* 未提问时的空态卡片：球撑开后应该看到内容，而不是一片空白 */
  function paintEmpty() {
    if (!dom.empty) return;
    if (st.cards.length) {
      dom.empty.classList.remove('show');
      return;
    }
    clear(dom.empty);
    dom.empty.classList.add('show');

    if (st.ctx && st.ctx.label) {
      var lab = el('div', 'ai-empty-label', st.ctx.label);
      if (st.ctx.q) {
        var see = el('button', 'ai-empty-ctx', '看上下文');
        see.type = 'button';
        see.addEventListener('click', function (e) {
          e.stopPropagation();
          toggleContext();
        });
        lab.appendChild(see);
      }
      dom.empty.appendChild(lab);
    }
    dom.empty.appendChild(el('div', 'ai-empty-title', '你有什么疑问？'));
    if (st.quote) dom.empty.appendChild(el('div', 'ai-empty-quote', '「' + st.quote + '」'));

    var quick = el('div', 'ai-empty-quick');
    ['这题为什么选这个？', '这个知识点怎么理解？', '帮我编个记忆口诀'].forEach(function (t) {
      quick.appendChild(btn(t, 'ai-quick', function (e) {
        e.stopPropagation();
        dom.input.value = t;
        send();
      }));
    });
    dom.empty.appendChild(quick);
    /* 首次打开还没有卡片时也要能进历史：有封存的会话就给入口 */
    var saved = loadSessions();
    if (saved.length) {
      dom.empty.appendChild(btn('历史对话（' + saved.length + '）', 'ai-empty-hist', function (e) {
        e.stopPropagation();
        toggleHistory();
      }));
    }
    dom.empty.appendChild(el('div', 'ai-empty-hint', '也可以长按选项或解析里的句子，直接就那一句提问。'));
  }

  function swapTo(index) {
    if (index === st.front) return;
    st.front = index;
    dom.cards.forEach(function (node, i) {
      node.classList.toggle('back', i !== st.front);
      node.classList.toggle('front', i === st.front);
    });
  }

  function dropCard(index) {
    st.cards.splice(index, 1);
    st.front = 0;
    paintCards();
  }

  /* ---------- 历史 ---------- */

  function toggleHistory() {
    if (st.view === 'hist') {
      st.view = 'chat';
      dom.hist.classList.remove('show');
      return;
    }
    st.view = 'hist';
    renderHistory();
    dom.hist.classList.add('show');
    if (dom.ctxPanel) dom.ctxPanel.classList.remove('show');
  }

  /* 上下文面板：展示本次提问实际带上的题目信息 */
  function renderContext() {
    if (!dom.ctxPanel) return;
    clear(dom.ctxPanel);
    var head = el('div', 'ai-ctx-head');
    head.appendChild(el('span', 'ai-ctx-title', '本次提问的上下文'));
    head.appendChild(btn('返回', 'ai-card-btn', function (e) {
      e.stopPropagation();
      dom.ctxPanel.classList.remove('show');
    }));
    dom.ctxPanel.appendChild(head);

    var body = el('div', 'ai-ctx-body');
    var q = st.ctx && st.ctx.q ? st.ctx.q : null;
    if (!q) {
      body.appendChild(el('div', 'ai-ctx-empty', '当前页面没有可用的题目上下文。'));
    } else {
      body.appendChild(el('div', 'ai-ctx-item', '题目：' + (q.stem || '（无题干）')));
      var opts = optionText(q);
      if (opts) body.appendChild(el('div', 'ai-ctx-item', opts));
      var ans = answerText(q);
      if (ans) body.appendChild(el('div', 'ai-ctx-item', '正确答案：' + ans));
      if (q.kp_name) body.appendChild(el('div', 'ai-ctx-item', '知识点：' + q.kp_name));
      if (st.quote) body.appendChild(el('div', 'ai-ctx-item', '我在看：' + st.quote));
      if (st.ctx.extra) body.appendChild(el('div', 'ai-ctx-item', '补充情境：' + st.ctx.extra));
    }
    dom.ctxPanel.appendChild(body);
  }

  function toggleContext() {
    if (!dom.ctxPanel) return;
    if (dom.ctxPanel.classList.contains('show')) {
      dom.ctxPanel.classList.remove('show');
      return;
    }
    if (dom.hist) dom.hist.classList.remove('show');
    st.view = 'chat';
    renderContext();
    dom.ctxPanel.classList.add('show');
  }

  function pad2(n) { return n < 10 ? '0' + n : String(n); }

  function fmtWhen(ts) {
    var d = new Date(ts);
    return d.getFullYear() + '-' + pad2(d.getMonth() + 1) + '-' + pad2(d.getDate()) +
      ' ' + pad2(d.getHours()) + ':' + pad2(d.getMinutes());
  }

  function exportSessions() {
    var list = loadSessions();
    if (!list.length) {
      toast('还没有历史对话', 'err');
      return;
    }
    var out = [];
    out.push('AI 追问对话记录');
    out.push('导出时间：' + fmtWhen(Date.now()));
    out.push('共 ' + list.length + ' 次对话');
    out.push('');
    list.slice().reverse().forEach(function (s) {
      out.push('========================================');
      out.push('[' + fmtWhen(s.at) + '] ' + (s.label || s.qid || ''));
      (s.turns || []).forEach(function (t, i) {
        out.push('');
        out.push('问 ' + (i + 1) + '：' + (t.q || ''));
        var ans = t.answers && Object.keys(t.answers).length ? t.answers : null;
        if (ans) {
          Object.keys(ans).forEach(function (k) {
            out.push('  —— ' + (ans[k].name || k) + ' ——');
            out.push('  ' + (ans[k].c || ''));
            if (ans[k].d) String(ans[k].d).split('\n').forEach(function (line) { out.push('  ' + line); });
          });
        } else if (t.a) {
          String(t.a).split('\n').forEach(function (line) { out.push('  ' + line); });
        }
      });
      out.push('');
    });
    try {
      var blob = new Blob([out.join('\r\n')], { type: 'text/plain;charset=utf-8' });
      var url = URL.createObjectURL(blob);
      var a = document.createElement('a');
      a.href = url;
      a.download = 'AI追问记录-' + fmtWhen(Date.now()).replace(/[: ]/g, '') + '.txt';
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      setTimeout(function () { URL.revokeObjectURL(url); }, 4000);
      toast('已导出', 'ok');
    } catch (e) {
      toast('导出失败：' + (e && e.message ? e.message : '未知错误'), 'err');
    }
  }

  function buildDetail(host, s) {
    clear(host);
    var turns = s.turns || [];
    if (!turns.length) {
      host.appendChild(el('div', 'ai-hist-empty', '这次没有留下问答内容。'));
      return;
    }
    turns.forEach(function (t, i) {
      host.appendChild(el('div', 'ai-hist-q', '问 ' + (i + 1) + '：' + (t.q || '')));
      var ans = t.answers && Object.keys(t.answers).length ? t.answers : null;
      if (ans) {
        Object.keys(ans).forEach(function (k) {
          var a = ans[k];
          var block = el('div', 'ai-hist-a');
          block.appendChild(el('div', 'ai-hist-a-who', a.name || k));
          if (a.c) block.appendChild(el('div', 'ai-hist-a-concl', a.c));
          if (a.d) block.appendChild(el('div', 'ai-hist-a-detail', a.d));
          host.appendChild(block);
        });
      } else if (t.a) {
        host.appendChild(el('div', 'ai-hist-a-detail', t.a));
      }
    });
  }

  function renderHistory() {
    clear(dom.hist);
    var head = el('div', 'ai-hist-head');
    head.appendChild(el('span', 'ai-hist-title', '历史对话'));
    var acts = el('div', 'ai-hist-acts');
    acts.appendChild(btn('导出', 'ai-card-btn', function (e) {
      e.stopPropagation();
      exportSessions();
    }));
    acts.appendChild(btn('返回', 'ai-card-btn', function () {
      st.view = 'chat';
      dom.hist.classList.remove('show');
    }));
    head.appendChild(acts);
    dom.hist.appendChild(head);

    var list = el('div', 'ai-hist-list');
    dom.hist.appendChild(list);

    st.sessions = loadSessions();
    if (!st.sessions.length) {
      list.appendChild(el('div', 'ai-hist-empty', '还没有历史对话。关掉卡片后会自动存一条。'));
      return;
    }
    st.sessions.forEach(function (s) {
      var row = el('div', 'ai-hist-item');

      var top = el('div', 'ai-hist-row');
      top.appendChild(el('div', 'ai-hist-label', s.label || s.qid || '—'));
      top.appendChild(el('div', 'ai-hist-first', s.first || '（无提问）'));
      top.appendChild(el('div', 'ai-hist-when', fmtWhen(s.at)));
      row.appendChild(top);

      var detail = el('div', 'ai-hist-detail');
      var built = false;
      top.addEventListener('click', function () {
        if (!built) { buildDetail(detail, s); built = true; }
        var on = detail.classList.toggle('show');
        row.classList.toggle('open', on);
      });
      row.appendChild(detail);

      row.appendChild(btn('就此重问', 'ai-hist-again', function (e) {
        e.stopPropagation();
        st.view = 'chat';
        dom.hist.classList.remove('show');
        commitSession();
        var q = (s.qid && window.Data) ? Data.byId(s.qid) : null;
        if (q) st.ctx = makeContext(q);
        st.quote = '';
        st.cards = [];
        st.front = 0;
        paintCards();
        startSession();
        try { dom.input.focus(); } catch (err) {}
      }));
      list.appendChild(row);
    });
  }

  /* ---------- 开合 ---------- */

  function anchorOrigin(px, py) {
    var w = window.innerWidth || 390;
    var h = window.innerHeight || 844;
    if (typeof px !== 'number') px = w - 42;
    if (typeof py !== 'number') py = h - 42;
    return Math.round(px) + 'px ' + Math.round(py) + 'px';
  }

  function open(ctx, opts) {
    opts = opts || {};
    /* 面板已开时：同一题忽略；换了题就原地切换上下文，不播关闭动画。
       否则用户在结算回顾里点下一题的「问 AI」会毫无反应。 */
    if (st.open) {
      var next = ctx || currentContext();
      var sameQ = !!(st.ctx && next && st.ctx.q && next.q && st.ctx.q.id === next.q.id);
      if (sameQ) return;
      if (!openPossible()) {
        toast('先去「我的 → AI 追问」填一把 Key', 'err');
        return;
      }
      st.aborts.forEach(function (c) { try { c.abort(); } catch (e) {} });
      st.aborts = [];
      commitSession();
      st.ctx = next;
      st.quote = opts.quote || '';
      st.question = opts.question || '';
      st.cards = [];
      st.front = 0;
      st.sending = false;
      st.view = 'chat';
      if (dom.ctxPanel) dom.ctxPanel.classList.remove('show');
      if (dom.hist) dom.hist.classList.remove('show');
      paintCards();
      return;
    }
    if (!openPossible()) {
      toast('先去「我的 → AI 追问」填一把 Key', 'err');
      return;
    }
    st.ctx = ctx || currentContext();
    st.quote = opts.quote || '';
    st.question = opts.question || '';
    st.cards = [];
    st.front = 0;
    st.sending = false;
    st.view = 'chat';
    st.open = true;
    st.closing = false;

    if (!dom.root) buildDom();
    dom.hist.classList.remove('show');
    if (dom.ctxPanel) dom.ctxPanel.classList.remove('show');
    dom.deck.style.transformOrigin = anchorOrigin(opts.x, opts.y);
    dom.ball.classList.remove('show');
    paintCards();

    requestAnimationFrame(function () {
      dom.deck.classList.add('open');
      dom.root.classList.add('open');
    });

    startSession();
    if (st.question) {
      dom.input.value = st.question;
      send();
    } else {
      dom.input.value = '';
      setTimeout(function () { try { dom.input.focus(); } catch (e) {} }, 340);
    }
  }

  function close() {
    if (!st.open || st.closing) return;
    st.closing = true;
    st.aborts.forEach(function (c) { try { c.abort(); } catch (e) {} });
    st.aborts = [];
    commitSession();
    dom.deck.classList.remove('open');
    dom.deck.classList.add('closing');
    setTimeout(function () {
      dom.deck.classList.remove('closing');
      dom.root.classList.remove('open');
      st.open = false;
      st.closing = false;
      st.cards = [];
      st.sending = false;
      paintCards();
      syncBall();
    }, 190);
  }

  /* ---------- 提问 ---------- */

  function send() {
    if (st.sending) return;
    var text = String(dom.input.value || '').trim();
    if (!text) return;

    var ids = readyProviders().slice(0, 2);
    if (!ids.length) {
      toast('还没有可用的 Key', 'err');
      return;
    }

    st.sending = true;
    if (st.view === 'hist') {
      st.view = 'chat';
      dom.hist.classList.remove('show');
    }

    if (st.session) {
      if (!st.session.first) st.session.first = text.slice(0, 40);
      st.session.turns.push({ q: text, a: '', answers: {} });
    }

    var messages = buildMessages(st.ctx, text);
    try { window.__aiLastMessages = messages; } catch (e) {}

    st.cards = ids.map(function (id) {
      return { providerId: id, name: PROVIDERS[id].name, status: 'loading', conclusion: '', detail: '', error: '' };
    });
    st.front = 0;
    paintCards();
    dom.input.value = '';

    var pending = ids.length;

    ids.forEach(function (id, idx) {
      askOne(id, messages).then(function (out) {
        /* 复述检测：若回答与官方解析高度重合，改用更严格的口径重问一次 */
        if (st.ctx && st.ctx.q && looksLikeParaphrase(out, st.ctx.q)) {
          var stricter = messages.concat([
            { role: 'assistant', content: out.conclusion + '\n' + out.detail },
            { role: 'user', content: '你刚才是把官方解析复述了一遍，没有回答我的问题。请只针对【我的疑问】作答：用你自己的话讲清楚为什么，不许出现解析里的原句，也不要复述题干和选项。' }
          ]);
          try { window.__aiRetried = (window.__aiRetried || 0) + 1; } catch (e) {}
          return askOne(id, stricter).catch(function () { return out; });
        }
        return out;
      }).then(function (out) {
        var card = st.cards[idx];
        if (!card) return;
        card.status = 'ok';
        card.conclusion = out.conclusion;
        card.detail = out.detail;
        if (st.session && st.session.turns.length) {
          var t = st.session.turns[st.session.turns.length - 1];
          if (!t.answers) t.answers = {};
          t.answers[id] = { name: PROVIDERS[id].name, c: out.conclusion, d: out.detail };
          if (!t.a) t.a = out.conclusion + '\n' + out.detail;
        }
      }).catch(function (err) {
        var card = st.cards[idx];
        if (!card) return;
        card.status = 'error';
        card.error = err && err.message ? err.message : '未知错误';
        card.single = ids.length === 1;
      }).then(function () {
        pending -= 1;
        if (st.open) paintCards();
        if (pending <= 0) {
          st.sending = false;
          commitSession();
        }
      });
    });
  }

  function resend() {
    if (st.sending) return;
    var text = '';
    if (st.session && st.session.turns.length) {
      text = st.session.turns[st.session.turns.length - 1].q;
      st.session.turns.pop();
    }
    if (!text) text = String(dom.input.value || '').trim();
    if (!text) return;
    dom.input.value = text;
    st.cards = [];
    st.sending = false;
    send();
  }

  /* ---------- 长按取引用 ---------- */

  var pressTimer = null;

  function pressStart(e) {
    if (!e.target || !e.target.closest) return;
    var node = e.target.closest('.q-opt, .q-stem, .q-explanation');
    if (!node) return;
    var pt = e.touches && e.touches[0] ? e.touches[0] : e;
    var x = pt.clientX;
    var y = pt.clientY;
    pressTimer = setTimeout(function () {
      pressTimer = null;
      var text = String(node.textContent || '').trim().slice(0, 120);
      if (!text) return;
      if (navigator.vibrate) { try { navigator.vibrate(10); } catch (err) {} }
      flyTo(x, y, text);
    }, 500);
  }

  function pressCancel() {
    if (pressTimer) { clearTimeout(pressTimer); pressTimer = null; }
  }

  function flyTo(x, y, text) {
    if (st.open) return;
    if (!dom.root) buildDom();
    if (!openPossible()) {
      toast('先去「我的 → AI 追问」填一把 Key', 'err');
      return;
    }
    dom.ball.classList.add('show');
    var rect = dom.ball.getBoundingClientRect();
    var dx = x - (rect.left + rect.width / 2);
    var dy = y - (rect.top + rect.height / 2);
    dom.ball.style.transition = 'transform .34s cubic-bezier(.3,.8,.3,1)';
    dom.ball.style.transform = 'translate(' + dx + 'px,' + dy + 'px)';
    setTimeout(function () {
      dom.ball.style.transition = '';
      dom.ball.style.transform = '';
      open(null, { x: x, y: y, quote: text });
    }, 350);
  }

  function onBallClick(e) {
    e.stopPropagation();
    open(null, {});
  }

  /* ---------- 注册 ---------- */

  if (window.App && typeof App.addQuestionAction === 'function') {
    App.addQuestionAction({
      id: 'ai', label: '问 AI', order: 90,
      onClick: function (q) { open(makeContext(q), {}); }
    });
  }

  if (window.App && typeof App.onRouteChange === 'function') {
    App.onRouteChange(function () {
      if (st.open) close();
      setTimeout(syncBall, 80);
    });
  }

  document.addEventListener('touchstart', pressStart, { passive: true });
  document.addEventListener('touchend', pressCancel, { passive: true });
  document.addEventListener('touchmove', pressCancel, { passive: true });
  document.addEventListener('mousedown', pressStart);
  document.addEventListener('mouseup', pressCancel);

  window.AI = {
    getMode: readMode,
    setMode: function (m) { try { localStorage.setItem(MODE_STORE, m === 'deep' ? 'deep' : 'fast'); } catch (e) {} return readMode(); },
    openForQuestion: function (q) { open(makeContext(q), {}); },
    openForTeach: function () { open(currentContext(), {}); },
    /* 带情境的追问：extra 会拼在题目块后面（如"我在第几步、选了哪项"），
       question 非空则直接以该问题发起会话 */
    openForStep: function (q, extra, question) {
      var ctx = makeContext(q);
      if (ctx) ctx.extra = String(extra || '');
      open(ctx, { question: question || '' });
    },
    close: close,
    isOpen: function () { return st.open; },
    context: function () { return st.ctx; },
    _state: st
  };

  setTimeout(syncBall, 300);
})();
