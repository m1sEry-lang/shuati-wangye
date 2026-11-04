/* views/mistakes.js — C3 错题本（#/mistakes） */
(function () {
  'use strict';

  var STREAK_TARGET = 3;
  var TABS = [
    { key: 'wrong', label: '错题' },
    { key: 'half', label: '半掌握' },
    { key: 'removed', label: '已移出' }
  ];
  var SORTS = [
    { key: 'recent', label: '最近出错' },
    { key: 'wrong', label: '错误次数' },
    { key: 'added', label: '加入时间' }
  ];
  var FKEY = 'mistakes:filters';

  var ctx = null;

  /* ---------- 小工具 ---------- */

  function el(tag, cls, text) {
    var n = document.createElement(tag);
    if (cls) n.className = cls;
    if (text !== undefined && text !== null) n.textContent = String(text);
    return n;
  }

  function button(label, cls, onClick) {
    var b = el('button', cls || 'btn');
    b.type = 'button';
    b.textContent = label;
    if (onClick) {
      b.addEventListener('click', function () {
        try { onClick(b); } catch (e) {
          console.warn('[mistakes] 操作出错', e);
          App.toast('操作失败：' + (e && e.message ? e.message : e), 'err');
        }
      });
    }
    return b;
  }

  function clear(host) { if (host) host.innerHTML = ''; }

  function isObj(v) { return v && typeof v === 'object' && !Array.isArray(v); }

  function fold(s) {
    return String(s === undefined || s === null ? '' : s)
      .replace(/[！-～]/g, function (ch) { return String.fromCharCode(ch.charCodeAt(0) - 0xFEE0); })
      .replace(/　/g, ' ')
      .toLowerCase();
  }

  function hasKey(list, key) {
    for (var i = 0; i < list.length; i++) if (list[i].key === key) return true;
    return false;
  }

  function validKey(list, key, dft) {
    return hasKey(list, key) ? key : dft;
  }

  /* ---------- 数据 ---------- */

  function st() { return Store.get(); }

  function hasCard(code) {
    var cards = (typeof KP_TEACH !== 'undefined' && KP_TEACH) ? (KP_TEACH.cards || KP_TEACH) : [];
    if (!Array.isArray(cards)) return false;
    for (var i = 0; i < cards.length; i++) if (cards[i] && cards[i].code === code) return true;
    return false;
  }

  function entryOf(qid, rec, kind) {
    var s = st();
    var q = Data.byId(qid);
    var p = s.progress[qid] || null;
    var code = q && q.kp ? q.kp : '';
    var kp = code ? Data.kp(code) : null;
    return {
      qid: qid,
      q: q || null,
      missing: !q,
      suspect: !!q && Data.isSuspect(q),
      kind: kind,
      rec: rec || null,
      prog: p,
      code: code,
      kpName: (q && q.kp_name) || (kp && kp.name) || (code ? code : '无知识点'),
      subject: (q && q.subject) || (kp && kp.subject) || '未分类',
      stem: q && q.stem ? String(q.stem) : '（题目缺失：' + qid + '）',
      wrongCount: rec && typeof rec.wrongCount === 'number' ? rec.wrongCount : (p ? (p.attempts - p.correct) : 0),
      streak: rec && typeof rec.streak === 'number' ? rec.streak : 0,
      reason: rec ? rec.reason : (p && p.half ? 'half' : ''),
      addedAt: rec ? rec.addedAt : null,
      lastWrongAt: rec ? rec.lastWrongAt : (p ? p.lastAt : null),
      removedAt: rec ? rec.removedAt : null
    };
  }

  function lists() {
    var s = st();
    var wrong = [], half = [], removed = [];
    var m = isObj(s.mistakes) ? s.mistakes : {};
    Object.keys(m).forEach(function (qid) {
      var rec = m[qid];
      if (!isObj(rec)) return;
      if (rec.removedAt) removed.push(entryOf(qid, rec, 'removed'));
      else wrong.push(entryOf(qid, rec, 'wrong'));
    });
    var pr = isObj(s.progress) ? s.progress : {};
    Object.keys(pr).forEach(function (qid) {
      var p = pr[qid];
      if (!isObj(p) || p.half !== true) return;
      if (isObj(m[qid]) && !m[qid].removedAt) return;
      half.push(entryOf(qid, null, 'half'));
    });
    return { wrong: wrong, half: half, removed: removed };
  }

  function timeVal(e, mode) {
    if (mode === 'added') return e.addedAt || e.lastWrongAt || '';
    return e.lastWrongAt || e.addedAt || '';
  }

  function sortList(list, mode) {
    var out = list.slice();
    out.sort(function (a, b) {
      if (mode === 'wrong') {
        if (b.wrongCount !== a.wrongCount) return b.wrongCount - a.wrongCount;
      } else {
        var ta = String(timeVal(a, mode)), tb = String(timeVal(b, mode));
        if (ta !== tb) return ta < tb ? 1 : -1;
      }
      if (a.missing !== b.missing) return a.missing ? 1 : -1;
      return String(a.qid) < String(b.qid) ? -1 : 1;
    });
    return out;
  }

  /* ---------- 筛选状态 ---------- */

  function loadFilters() {
    var f = { tab: 'wrong', kp: 'all', sort: 'recent', q: '' };
    try {
      var raw = window.sessionStorage.getItem(FKEY);
      var r = raw ? JSON.parse(raw) : null;
      if (isObj(r)) {
        f.tab = validKey(TABS, r.tab, f.tab);
        f.sort = validKey(SORTS, r.sort, f.sort);
        f.kp = typeof r.kp === 'string' ? r.kp : 'all';
        f.q = typeof r.q === 'string' ? r.q : '';
      }
    } catch (e) { /* 读不到就用默认 */ }
    return f;
  }

  function saveFilters() {
    if (!ctx) return;
    try { window.sessionStorage.setItem(FKEY, JSON.stringify(ctx.filters)); } catch (e) { /* 忽略 */ }
  }

  /* ---------- 渲染 ---------- */

  function buildStats(counts) {
    var card = el('div', 'card mist-stats');
    var grid = el('div', 'stat-grid');
    [[counts.wrong.length, '待复习错题'],
     [counts.half.length, '半掌握'],
     [counts.removed.length, '已移出']].forEach(function (rowd) {
      var s = el('div', 'stat');
      s.appendChild(el('span', 'stat-num', rowd[0]));
      s.appendChild(el('span', 'stat-label', rowd[1]));
      grid.appendChild(s);
    });
    card.appendChild(grid);
    card.appendChild(el('div', 'hint', '同一道错题连续答对 ' + STREAK_TARGET + ' 次自动移出错题本；● 表示已连对的次数。'));
    return card;
  }

  function buildTabs(counts) {
    var box = el('div', 'mist-tabs');
    TABS.forEach(function (t) {
      var n = counts[t.key].length;
      var b = el('button', 'chip mist-tab' + (ctx.filters.tab === t.key ? ' active' : ''));
      b.type = 'button';
      b.textContent = t.label + ' ' + n;
      b.addEventListener('click', function () {
        ctx.filters.tab = t.key;
        ctx.filters.kp = 'all';
        saveFilters();
        draw();
      });
      box.appendChild(b);
    });
    return box;
  }

  function buildFilterBar(list) {
    var card = el('div', 'card mist-filter');
    var codes = [];
    list.forEach(function (e) { if (e.code && codes.indexOf(e.code) < 0) codes.push(e.code); });
    codes.sort();

    var sel = el('select', 'mist-kp');
    var allOpt = el('option');
    allOpt.value = 'all';
    allOpt.textContent = '全部知识点（' + codes.length + ' 个）';
    sel.appendChild(allOpt);
    codes.forEach(function (c) {
      var o = el('option');
      o.value = c;
      var kp = Data.kp(c);
      o.textContent = (kp && kp.name ? kp.name : c) + ' · ' + c;
      sel.appendChild(o);
    });
    sel.value = codes.indexOf(ctx.filters.kp) >= 0 ? ctx.filters.kp : 'all';
    if (sel.value !== ctx.filters.kp) { ctx.filters.kp = 'all'; }
    ctx.filters.kp = sel.value;
    sel.addEventListener('change', function () {
      ctx.filters.kp = sel.value;
      saveFilters();
      draw();
    });
    var kpField = el('label', 'field');
    kpField.appendChild(el('span', 'field-label', '知识点'));
    kpField.appendChild(sel);
    card.appendChild(kpField);

    var sortSel = el('select', 'mist-sort');
    SORTS.forEach(function (s) {
      var o = el('option');
      o.value = s.key;
      o.textContent = s.label;
      sortSel.appendChild(o);
    });
    sortSel.value = validKey(SORTS, ctx.filters.sort, 'recent');
    ctx.filters.sort = sortSel.value;
    sortSel.addEventListener('change', function () {
      ctx.filters.sort = sortSel.value;
      saveFilters();
      draw();
    });
    var sortField = el('label', 'field');
    sortField.appendChild(el('span', 'field-label', '排序'));
    sortField.appendChild(sortSel);
    card.appendChild(sortField);

    var input = el('input');
    input.type = 'text';
    input.className = 'mist-search';
    input.placeholder = '搜索题干 / 题号';
    input.value = ctx.filters.q;
    input.addEventListener('input', function () {
      ctx.filters.q = input.value;
      saveFilters();
      drawKeepFocus('#view-root .mist-search');
    });
    var searchField = el('label', 'field');
    searchField.appendChild(el('span', 'field-label', '题干搜索'));
    searchField.appendChild(input);
    card.appendChild(searchField);

    if (ctx.filters.kp !== 'all' || ctx.filters.q) {
      card.appendChild(button('重置筛选', 'btn btn-ghost btn-sm', function () {
        ctx.filters.kp = 'all';
        ctx.filters.q = '';
        saveFilters();
        draw();
      }));
    }
    return card;
  }

  function streakDots(streak) {
    var box = el('span', 'mist-streak');
    for (var i = 0; i < STREAK_TARGET; i++) {
      box.appendChild(el('span', 'mist-dot' + (i < streak ? ' on' : ''), i < streak ? '●' : '○'));
    }
    box.appendChild(el('span', 'mist-streak-text', streak + '/' + STREAK_TARGET));
    return box;
  }

  function dateText(iso) {
    if (!iso) return '—';
    try { return App.fmtDate(String(iso).slice(0, 10)); } catch (e) { return String(iso); }
  }

  function buildCardItem(e) {
    var card = el('div', 'card mist-item');
    var head = el('div', 'mist-item-head');
    head.appendChild(el('div', 'mist-stem', e.stem));
    card.appendChild(head);

    var meta = el('div', 'mist-meta');
    meta.appendChild(el('span', 'badge', e.subject));
    meta.appendChild(el('span', 'badge mute', e.kpName + ' · ' + (e.code || '无')));
    if (e.missing) meta.appendChild(el('span', 'badge bad', '题目缺失'));
    if (e.suspect) meta.appendChild(el('span', 'badge warn', '存疑'));
    if (e.kind === 'half') meta.appendChild(el('span', 'badge warn', '半掌握'));
    if (e.q && Data.isChoice(e.q)) meta.appendChild(el('span', 'badge mute', e.q.type === 'multi' ? '多选' : '单选'));
    card.appendChild(meta);

    var facts = el('div', 'mist-facts');
    if (e.kind === 'half') {
      facts.appendChild(el('span', 'mist-fact', '用提示答对（共 ' + (e.prog ? e.prog.attempts : 0) + ' 次尝试）'));
    } else {
      facts.appendChild(el('span', 'mist-fact', '错 ' + e.wrongCount + ' 次'));
    }
    if (e.kind === 'removed') {
      facts.appendChild(el('span', 'mist-fact', '移出：' + dateText(e.removedAt)));
    } else if (e.kind === 'half') {
      facts.appendChild(el('span', 'mist-fact', '独立答对一次就能清掉这个标记'));
    } else {
      facts.appendChild(streakDots(e.streak));
      facts.appendChild(el('span', 'mist-fact', '最近出错：' + dateText(e.lastWrongAt)));
    }
    if (e.rec && e.rec.reason) facts.appendChild(el('span', 'mist-fact', '入本原因：' + reasonText(e.rec.reason)));
    card.appendChild(facts);

    var acts = el('div', 'row row-wrap mist-acts');
    if (!e.missing) {
      acts.appendChild(button(e.kind === 'removed' ? '再做一次' : '重做', 'btn btn-primary btn-sm', function () {
        App.navigate('question', { id: e.qid });
      }));
      acts.appendChild(button('看解析', 'btn btn-sm', function () {
        App.navigate('question', { id: e.qid });
      }));
      if (e.code) {
        acts.appendChild(button(hasCard(e.code) ? '学这个知识点' : '看知识点', 'btn btn-ghost btn-sm', function () {
          App.navigate('teach', { code: e.code });
        }));
      }
    } else {
      card.appendChild(el('div', 'hint', '这道题不在当前题库里（可能题号改过）。导出/导入或等数据更新后它会恢复正常。'));
    }
    card.appendChild(acts);
    return card;
  }

  function reasonText(r) {
    if (r === 'wrong') return '答错';
    if (r === 'solution') return '看了答案';
    if (r === 'skip') return '跳过';
    if (r === 'hint') return '提示用到最后';
    if (r === 'manual') return '手动记录';
    return String(r);
  }

  function emptyText(tab) {
    if (tab === 'wrong') return '还没有错题。去题库练几道，错了会自动进这里。';
    if (tab === 'half') return '没有半掌握题。用提示答对才会计半掌握，独立答对就不计。';
    return '还没有移出的题。连续答对 ' + STREAK_TARGET + ' 次会搬到这里，说明真的会了。';
  }

  function buildList(list, total) {
    var host = el('div', 'mist-list');
    if (!list.length) {
      host.appendChild(el('div', 'empty', total ? '这个筛选条件下没有题，换个知识点或清空搜索。' : emptyText(ctx.filters.tab)));
      if (total) {
        host.appendChild(button('清空筛选', 'btn btn-ghost btn-block', function () {
          ctx.filters.kp = 'all';
          ctx.filters.q = '';
          saveFilters();
          draw();
        }));
      }
      return host;
    }
    if (total !== list.length) {
      host.appendChild(el('div', 'mist-count', '筛出 ' + list.length + ' 题（本页共 ' + total + ' 题）'));
    }
    list.forEach(function (e) { host.appendChild(buildCardItem(e)); });
    return host;
  }

  function visibleList(sorted) {
    var q = fold(ctx.filters.q).replace(/\s+/g, '').trim();
    return sorted.filter(function (e) {
      if (ctx.filters.kp !== 'all' && e.code !== ctx.filters.kp) return false;
      if (q && fold(e.stem).replace(/\s+/g, '').indexOf(q) < 0 && fold(e.qid).indexOf(q) < 0) return false;
      return true;
    });
  }

  function draw() {
    if (!ctx || !ctx.root || !document.body.contains(ctx.root)) return;
    var counts = lists();
    var sorted = {
      wrong: sortList(counts.wrong, ctx.filters.sort),
      half: sortList(counts.half, ctx.filters.sort),
      removed: sortList(counts.removed, ctx.filters.sort)
    };
    var scoped = sorted[ctx.filters.tab];
    var shown = visibleList(scoped);
    clear(ctx.root);
    var view = el('div', 'view mist-view');
    view.appendChild(buildStats(counts));
    view.appendChild(buildTabs(sorted));
    view.appendChild(buildFilterBar(scoped));
    view.appendChild(buildList(shown, scoped.length));
    view.appendChild(el('div', 'hint mist-foot', '错题只由判分规则进出（答错 / 看到最后一步提示 / 看完整解答 / 跳过）。教学页不会直接改错题本。'));
    ctx.root.appendChild(view);
  }

  function drawKeepFocus(sel) {
    var node = document.querySelector(sel);
    var pos = node ? node.selectionStart : null;
    draw();
    var again = document.querySelector(sel);
    if (again) {
      again.focus();
      try { if (pos !== null) again.setSelectionRange(pos, pos); } catch (e) { /* 非文本 input 忽略 */ }
    }
  }

  /* ---------- 生命周期 ---------- */

  function render(root) {
    ctx = { root: root, filters: loadFilters(), off: [] };
    ctx.off.push(Store.subscribe(function () {
      if (ctx && ctx.root && document.body.contains(ctx.root)) draw();
    }));
    draw();
  }

  function destroy() {
    if (ctx && ctx.off) ctx.off.forEach(function (f) { try { f(); } catch (e) { /* 忽略 */ } });
    ctx = null;
  }

  /* ---------- 首页入口 + 移出提醒 ---------- */

  App.addHomeShortcut({
    id: 'mistakes',
    label: '错题本',
    desc: '连续答对 ' + STREAK_TARGET + ' 次移出',
    order: 20,
    onClick: function () { App.navigate('mistakes'); }
  });

  App.on('mistakeRemoved', function () {
    var name = App.currentRoute().name;
    if (name === 'question' || name === 'teach' || name === 'run') return;
    if (name === 'mistakes') App.toast('连对 ' + STREAK_TARGET + ' 次，这题移出错题本了', 'ok');
    else App.toast('错题本：一道题连对 ' + STREAK_TARGET + ' 次已移出', 'ok');
  });

  App.registerView('mistakes', { render: render, destroy: destroy });
})();
