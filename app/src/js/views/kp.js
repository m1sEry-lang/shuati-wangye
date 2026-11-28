/* views/kp.js — C2：知识点地图（#/kp）与知识点详情（#/kp/:code） */
(function () {
  'use strict';

  var FILTERS = [
    { v: 'all', label: '全部' },
    { v: 'todo', label: '未开始' },
    { v: 'learning', label: '学习中' },
    { v: 'mastered', label: '已掌握' },
    { v: 'weak', label: '薄弱' }
  ];
  var DETAIL_PREVIEW = 10;

  var filter = 'all';
  var keyword = '';
  var timer = null;
  var subs = [];
  var n = {};

  function el(tag, cls, text) {
    var e = document.createElement(tag);
    if (cls) e.className = cls;
    if (text !== undefined && text !== null) n2(e, text);
    return e;
  }

  function n2(node, text) {
    node.appendChild(document.createTextNode(String(text)));
  }

  function button(label, cls, onClick) {
    var b = el('button', cls, label);
    b.type = 'button';
    b.addEventListener('click', onClick);
    return b;
  }

  function kps() {
    return (window.Data && Data.kps) ? Data.kps() : [];
  }

  /* ---------- 掌握度与状态 ---------- */

  function kpStat(code) {
    var st = (window.Store && Store.get) ? Store.get() : null;
    var k = st && st.kp && st.kp[code];
    var attempts = k && typeof k.attempts === 'number' ? k.attempts : 0;
    var correct = k && typeof k.correct === 'number' ? k.correct : 0;
    var mastery = k && typeof k.mastery === 'number' ? k.mastery : 0;
    return { seen: !!(k && k.seen), attempts: attempts, correct: correct, mastery: mastery };
  }

  function isMastered(s) {
    return s.attempts >= 3 && s.attempts > 0 && s.correct / s.attempts >= 0.8;
  }

  function isWeak(s) {
    return s.attempts > 0 && s.mastery < 0.5 && !isMastered(s);
  }

  function stateOf(s) {
    if (!s.seen || s.attempts === 0) return 'todo';
    if (isMastered(s)) return 'mastered';
    if (isWeak(s)) return 'weak';
    return 'learning';
  }

  var STATE_LABEL = {
    todo: '未开始', learning: '学习中', mastered: '已掌握', weak: '薄弱'
  };

  function levelOf(s) {
    if (!s.seen || s.attempts === 0) return 'l0';
    if (s.mastery >= 0.8) return 'l3';
    if (s.mastery >= 0.5) return 'l2';
    return 'l1';
  }

  /* 掌握度不只靠颜色：条形颜色 + 文字状态同时给出 */
  function masteryBar(host, s) {
    var pct = Math.round(Math.max(0, Math.min(1, s.mastery)) * 100);
    var row = el('div', 'kp-bar-row');
    var bar = el('div', 'kp-bar ' + levelOf(s));
    bar.setAttribute('role', 'progressbar');
    bar.setAttribute('aria-valuenow', String(pct));
    bar.setAttribute('aria-valuemin', '0');
    bar.setAttribute('aria-valuemax', '100');
    var fill = el('span', 'kp-bar-fill');
    fill.style.width = pct + '%';
    bar.appendChild(fill);
    row.appendChild(bar);
    row.appendChild(el('span', 'kp-bar-text', STATE_LABEL[stateOf(s)] + ' · ' + pct + '%'));
    host.appendChild(row);
  }

  function questionCount(code) {
    if (window.Data && Data.questionsByKP) return Data.questionsByKP(code).length;
    var kp = window.Data && Data.kp ? Data.kp(code) : null;
    return Number(kp && kp.question_count) || 0;
  }

  function needBank(kp, available) {
    var target = Number(kp.target_count) || 0;
    return target > 0 && available < target * 0.5;
  }

  /* ---------- 地图 ---------- */

  function matches(kp) {
    var s = kpStat(kp.code);
    if (filter !== 'all' && stateOf(s) !== filter) return false;
    if (keyword) {
      var hay = (kp.code + ' ' + (kp.name || '') + ' ' + (kp.subject || '')).toLowerCase();
      if (hay.indexOf(keyword) < 0) return false;
    }
    return true;
  }

  function kpCard(kp) {
    var s = kpStat(kp.code);
    var available = questionCount(kp.code);
    var card = el('button', 'kp-card ' + levelOf(s));
    card.type = 'button';
    card.addEventListener('click', function () {
      App.navigate('kpDetail', { code: kp.code });
    });

    var head = el('div', 'kp-card-head');
    head.appendChild(el('span', 'kp-card-name', kp.name || kp.code));
    head.appendChild(el('span', 'kp-card-code', kp.code));
    card.appendChild(head);

    card.appendChild(el('div', 'kp-card-sub', kp.subject || '未分类'));

    var badges = el('div', 'kp-card-badges');
    badges.appendChild(el('span', 'kp-count', available + ' / ' + (kp.target_count || '?') + ' 题'));
    if (needBank(kp, available)) badges.appendChild(el('span', 'badge warn', '题库待补'));
    if (kp.teach_ready) badges.appendChild(el('span', 'badge ok', '有教学卡'));
    if (isWeak(s)) badges.appendChild(el('span', 'badge bad', '薄弱'));
    card.appendChild(badges);

    masteryBar(card, s);
    return card;
  }

  function paintGroups() {
    var host = n.groups;
    host.innerHTML = '';
    var list = kps();
    if (!list.length) {
      host.appendChild(el('div', 'empty', '知识点数据未就绪（KP_DATA 为空）。'));
      return;
    }
    var domains = [];
    list.forEach(function (kp) {
      var d = kp.domain || '其他';
      if (domains.indexOf(d) < 0) domains.push(d);
    });
    var shown = 0;
    domains.forEach(function (d) {
      var inGroup = list.filter(function (kp) { return (kp.domain || '其他') === d && matches(kp); });
      if (!inGroup.length) return;
      shown += inGroup.length;
      var sec = el('div', 'kp-group');
      var h = el('div', 'kp-group-head');
      h.appendChild(el('span', 'kp-group-title', d));
      h.appendChild(el('span', 'kp-group-count', inGroup.length + ' 个'));
      sec.appendChild(h);
      var grid = el('div', 'kp-grid');
      inGroup.forEach(function (kp) { grid.appendChild(kpCard(kp)); });
      sec.appendChild(grid);
      host.appendChild(sec);
    });
    if (!shown) {
      host.appendChild(el('div', 'empty', '没有符合条件的知识点。'));
      host.appendChild(button('重置筛选', 'btn btn-block', function () {
        filter = 'all'; keyword = '';
        n.search.value = '';
        paintChips();
        paintGroups();
        paintCount();
      }));
    }
  }

  function paintChips() {
    var host = n.chips;
    host.innerHTML = '';
    FILTERS.forEach(function (f) {
      host.appendChild(button(f.label, 'chip' + (filter === f.v ? ' active' : ''), function () {
        filter = f.v;
        paintChips();
        paintGroups();
        paintCount();
      }));
    });
  }

  function paintCount() {
    var list = kps();
    var hit = list.filter(matches).length;
    n.count.textContent = list.length + ' 个知识点 / 筛出 ' + hit + ' 个';
  }

  function paintStats() {
    var list = kps();
    var seen = 0, mastered = 0, weak = 0;
    list.forEach(function (kp) {
      var s = kpStat(kp.code);
      if (s.seen) seen++;
      if (isMastered(s)) mastered++;
      if (isWeak(s)) weak++;
    });
    var bankTotal = (window.Data && Data.all) ? Data.all().length : 0;
    var answered = 0;
    var st = (window.Store && Store.get) ? Store.get() : null;
    if (st && st.progress) {
      Object.keys(st.progress).forEach(function (qid) {
        var p = st.progress[qid];
        if (p && (p.attempts || 0) > 0) answered++;
      });
    }
    n.stats.innerHTML = '';
    [[list.length, '知识点'], [seen, '已开始'], [mastered, '已掌握'], [weak, '薄弱']].forEach(function (pair) {
      var d = el('div', 'stat');
      d.appendChild(el('span', 'stat-num', pair[0]));
      d.appendChild(el('span', 'stat-label', pair[1]));
      n.stats.appendChild(d);
    });
    n.coverage.textContent = '题库 ' + bankTotal + ' 题 · 已作答 ' + answered + ' 题';
  }

  function renderMap(root) {
    root.innerHTML = '';
    var view = el('div', 'view kp-view');
    root.appendChild(view);

    n.stats = el('div', 'stat-grid kp-stats');
    var overview = el('div', 'card kp-overview');
    n.count = el('div', 'muted');
    n.coverage = el('div', 'hint');
    overview.appendChild(n.count);
    overview.appendChild(n.stats);
    overview.appendChild(n.coverage);
    view.appendChild(overview);

    var searchCard = el('div', 'card');
    searchCard.appendChild(el('div', 'card-title', '搜索知识点'));
    n.search = el('input', 'kp-search');
    n.search.type = 'search';
    n.search.placeholder = '按名称或代码，如 行程 / KP-M13';
    n.search.setAttribute('aria-label', '搜索知识点');
    n.search.addEventListener('input', function () {
      if (timer) clearTimeout(timer);
      timer = setTimeout(function () {
        keyword = String(n.search.value || '').trim().toLowerCase();
        paintGroups();
        paintCount();
      }, 200);
    });
    searchCard.appendChild(n.search);
    n.chips = el('div', 'row row-wrap kp-chips');
    searchCard.appendChild(n.chips);
    view.appendChild(searchCard);

    n.groups = el('div', 'kp-groups');
    view.appendChild(n.groups);

    var roam = el('div', 'card kp-plan-cta');
    roam.appendChild(el('div', 'card-title', '不跟计划？'));
    roam.appendChild(el('div', 'muted', '这里可以按知识点自由刷题；想按考试权重推进，用 30 天计划。'));
    roam.appendChild(button('看 30 天计划', 'btn btn-block', function () {
      App.navigate('plan');
    }));
    view.appendChild(roam);

    paintStats();
    paintChips();
    paintGroups();
    paintCount();
  }

  /* ---------- 详情 ---------- */

  function stemBrief(q) {
    var t = String(q.stem || '').replace(/\s+/g, ' ').trim();
    return t.length > 46 ? t.slice(0, 46) + '…' : (t || '（无题干）');
  }

  function kpRow(q) {
    var row = el('button', 'list-item kp-q-row');
    row.type = 'button';
    var main = el('div', 'kp-q-main');
    var line1 = el('div', 'kp-q-top');
    line1.appendChild(el('span', 'kp-q-id', q.id));
    if (q.kp_name) line1.appendChild(el('span', 'kp-q-kp', q.kp_name));
    main.appendChild(line1);
    main.appendChild(el('div', 'kp-q-stem', stemBrief(q)));
    row.appendChild(main);
    var right = el('div', 'kp-q-side');
    var status = (window.Data && Data.statusOf) ? Data.statusOf(q) : 'new';
    var badgeCls = { new: 'badge mute', learning: 'badge mute', wrong: 'badge bad', half: 'badge warn', mastered: 'badge ok' }[status] || 'badge mute';
    var label = { new: '未做', learning: '进行中', wrong: '错题', half: '半掌握', mastered: '已掌握' }[status] || status;
    right.appendChild(el('span', badgeCls, label));
    if (window.Data && Data.isSuspect && Data.isSuspect(q)) right.appendChild(el('span', 'badge warn', '存疑'));
    row.appendChild(right);
    row.addEventListener('click', function () { App.navigate('question', { id: q.id }); });
    return row;
  }

  function prereqRow(label, codes) {
    if (!codes.length) return null;
    var box = el('div', 'kp-link-row');
    box.appendChild(el('div', 'kp-link-label', label));
    var wrap = el('div', 'row row-wrap');
    codes.forEach(function (c) {
      var kp = window.Data && Data.kp ? Data.kp(c) : null;
      wrap.appendChild(button((kp && kp.name ? kp.name : c) + ' ' + c, 'chip kp-link', function () {
        App.navigate('kpDetail', { code: c });
      }));
    });
    box.appendChild(wrap);
    return box;
  }

  function renderDetail(root, code) {
    root.innerHTML = '';
    var view = el('div', 'view kp-view kp-detail');
    root.appendChild(view);

    var kp = (window.Data && Data.kp) ? Data.kp(code) : null;
    if (!kp) {
      var miss = el('div', 'card');
      miss.appendChild(el('div', 'card-title', '找不到这个知识点'));
      miss.appendChild(el('div', 'muted', '代码 ' + (code || '（空）') + ' 不在现有 ' + Data.kps().length + ' 个知识点里，可能是链接过期或数据未更新。'));
      miss.appendChild(button('返回知识点地图', 'btn btn-block', function () { App.navigate('kp'); }));
      view.appendChild(miss);
      return;
    }

    var s = kpStat(kp.code);
    var available = questionCount(kp.code);
    var target = Number(kp.target_count) || 0;

    var head = el('div', 'card kp-d-head');
    head.appendChild(el('div', 'card-title kp-d-name', kp.name || kp.code));
    head.appendChild(el('div', 'kp-d-meta', [kp.code, kp.domain || '', kp.subject || ''].filter(Boolean).join(' · ')));
    masteryBar(head, s);
    head.appendChild(el('div', 'kp-d-count', '题量 ' + available + ' / 目标 ' + (target || '?') + ' 题' + (needBank(kp, available) ? ' · 题库待补' : '')));
    view.appendChild(head);

    var actions = el('div', 'row row-wrap kp-d-actions');
    actions.appendChild(button('练这个 KP', 'btn btn-primary', function () {
      App.navigate('bank', { query: { kp: kp.code } });
    }));
    actions.appendChild(button('开始学习', 'btn', function () {
      /* 有步骤化脚本就走新教学页，没有才退回旧五拍页 */
      App.navigate((window.TeachSteps && TeachSteps[kp.code]) ? 'teachStep' : 'teach', { code: kp.code });
    }));
    var pre = Array.isArray(kp.prereq) ? kp.prereq : [];
    if (pre.length) {
      actions.appendChild(button('看前置', 'btn btn-ghost', function () {
        App.navigate('kpDetail', { code: pre[0] });
      }));
    }
    view.appendChild(actions);

    var scopeCard = el('div', 'card');
    scopeCard.appendChild(el('div', 'card-title', '范围'));
    scopeCard.appendChild(el('div', 'kp-d-scope', kp.scope || '（该知识点暂无范围说明）'));
    if (kp.note) scopeCard.appendChild(el('div', 'hint', '备注：' + kp.note));
    view.appendChild(scopeCard);

    var linkCard = el('div', 'card');
    linkCard.appendChild(el('div', 'card-title', '依赖关系'));
    var prow = prereqRow('先学这些（前置）', pre);
    if (prow) linkCard.appendChild(prow);
    var later = kps().filter(function (k) {
      return Array.isArray(k.prereq) && k.prereq.indexOf(kp.code) >= 0;
    }).map(function (k) { return k.code; });
    var lrow = prereqRow('后面会用到它的', later);
    if (lrow) linkCard.appendChild(lrow);
    if (!prow && !lrow) linkCard.appendChild(el('div', 'muted', '这个知识点没有前置依赖，也没有别的知识点依赖它。'));
    view.appendChild(linkCard);

    var teachCard = el('div', 'card');
    teachCard.appendChild(el('div', 'card-title', '教学卡'));
    if (kp.teach_ready) {
      teachCard.appendChild(el('div', 'muted', '已有教学卡，可以按五拍流程从概念到变式走一遍。'));
    } else {
      teachCard.appendChild(el('div', 'muted', '教学卡待补：暂时只能用真题和题库里的题直接练。'));
    }
    view.appendChild(teachCard);

    var anchors = (window.Data && Data.anchorsForKP) ? Data.anchorsForKP(kp.code) : [];
    var anchorCard = el('div', 'card');
    anchorCard.appendChild(el('div', 'card-title', '真题锚题'));
    if (anchors.length) {
      anchorCard.appendChild(el('div', 'hint', '这两套卷子里落在该知识点的原题，优先做它们。'));
      anchors.forEach(function (q) { anchorCard.appendChild(kpRow(q)); });
    } else {
      anchorCard.appendChild(el('div', 'empty', '两套真题里没有直接落到这个知识点的原题，靠题库补。'));
    }
    view.appendChild(anchorCard);

    var qs = (window.Data && Data.questionsByKP) ? Data.questionsByKP(kp.code) : [];
    var listCard = el('div', 'card');
    var lt = el('div', 'card-title');
    lt.textContent = '本知识点题目（' + qs.length + '）';
    listCard.appendChild(lt);
    if (!qs.length) {
      listCard.appendChild(el('div', 'empty', '题库还没有这个知识点的题目，已记入待补清单。'));
    } else {
      qs.slice(0, DETAIL_PREVIEW).forEach(function (q) { listCard.appendChild(kpRow(q)); });
      if (qs.length > DETAIL_PREVIEW) {
        listCard.appendChild(button('查看全部 ' + qs.length + ' 题', 'btn btn-block kp-d-more', function () {
          App.navigate('bank', { query: { kp: kp.code } });
        }));
      } else {
        listCard.appendChild(el('div', 'hint', '这个知识点目前就这些题；练完可以去相邻知识点。'));
      }
    }
    view.appendChild(listCard);

    view.appendChild(button('‹ 返回知识点地图', 'btn btn-ghost btn-block kp-d-back', function () {
      App.navigate('kp');
    }));
  }

  /* ---------- 生命周期 ---------- */

  function currentCodes() {
    var route = App.currentRoute();
    return route && route.name;
  }

  function repaint() {
    var root = document.getElementById('view-root');
    if (!root) return;
    var name = currentCodes();
    if (name !== 'kp' && name !== 'kpDetail') return;
    var y = window.pageYOffset || 0;
    if (name === 'kp') renderMap(root); else renderDetail(root, App.currentRoute().params.code);
    window.scrollTo(0, y);
  }

  function render(root, params, route) {
    if (route && route.name === 'kp') renderMap(root);
    else renderDetail(root, params && params.code);
    subs.push(Store.subscribe(function () { repaint(); }));
  }

  function destroy() {
    if (timer) { clearTimeout(timer); timer = null; }
    subs.forEach(function (f) { if (typeof f === 'function') f(); });
    subs = [];
    n = {};
  }

  App.registerView('kp', { render: render, destroy: destroy });
  App.registerView('kpDetail', { render: render, destroy: destroy });

  window.KpMap = {
    filters: function () { return { filter: filter, keyword: keyword }; },
    visible: function () { return kps().filter(matches).map(function (k) { return k.code; }); },
    stats: function (code) { return kpStat(code); }
  };
})();
