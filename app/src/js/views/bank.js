/* views/bank.js — C1：题库浏览（筛选 / 搜索 / 分页 / 存疑标注） */
(function () {
  'use strict';

  var SS_FILTERS = 'bank:filters';
  var SS_LIST = 'bank:list';
  var PAGE_SIZE = 50;

  var DIFFS = [
    { v: 'all', label: '全部难度' },
    { v: 'low', label: '1–2 星' },
    { v: 'mid', label: '3 星' },
    { v: 'high', label: '4–5 星' }
  ];
  var STATUSES = [
    { v: 'all', label: '全部状态' },
    { v: 'new', label: '未做' },
    { v: 'wrong', label: '做错' },
    { v: 'mastered', label: '已掌握' },
    { v: 'half', label: '半掌握' }
  ];
  var STATUS_BADGE = {
    new: { label: '未做', cls: 'badge mute' },
    learning: { label: '进行中', cls: 'badge mute' },
    wrong: { label: '错题', cls: 'badge bad' },
    half: { label: '半掌握', cls: 'badge warn' },
    mastered: { label: '已掌握', cls: 'badge ok' }
  };
  var SOURCE_LABEL = { exam1: '真题一', exam2: '真题二', exam3: '2019真题', exam4: '真题四', exam5: '网络题库', bank: '题库', 'bank-extra': '自编补题' };

  var st = emptyFilters();
  var shown = PAGE_SIZE;
  var rows = [];
  var counts = {};
  var totalAll = 0;
  var subs = [];
  var timer = null;
  var n = {};

  function emptyFilters() {
    return { q: '', subject: 'all', kp: 'all', difficulty: 'all', status: 'all' };
  }

  function el(tag, cls, text) {
    var e = document.createElement(tag);
    if (cls) e.className = cls;
    if (text !== undefined && text !== null) e.textContent = String(text);
    return e;
  }

  function button(label, cls, onClick) {
    var b = el('button', cls, label);
    b.type = 'button';
    b.addEventListener('click', onClick);
    return b;
  }

  /* ---------- 筛选条件持久化 ---------- */

  function saveFilters() {
    try {
      window.sessionStorage.setItem(SS_FILTERS, JSON.stringify(st));
    } catch (e) { /* 隐私模式忽略 */ }
  }

  function loadFilters() {
    try {
      var raw = window.sessionStorage.getItem(SS_FILTERS);
      if (!raw) return emptyFilters();
      var o = JSON.parse(raw);
      var d = emptyFilters();
      Object.keys(d).forEach(function (k) {
        if (typeof o[k] === 'string' && o[k] !== '') d[k] = o[k];
      });
      return d;
    } catch (e) {
      return emptyFilters();
    }
  }

  function pickQuery(route) {
    var q = (route && route.query) || {};
    var out = {};
    if (q.kp) out.kp = String(q.kp);
    if (q.subject) out.subject = String(q.subject);
    if (q.status) out.status = String(q.status);
    if (q.difficulty) out.difficulty = normalizeDifficulty(String(q.difficulty));
    if (q.q !== undefined) out.q = String(q.q);
    return out;
  }

  function normalizeDifficulty(v) {
    if (v === '1' || v === '2') return 'low';
    if (v === '3') return 'mid';
    if (v === '4' || v === '5') return 'high';
    return v;
  }

  function applyRoute(route) {
    var fromUrl = pickQuery(route);
    if (Object.keys(fromUrl).length) {
      /* URL 参数是完整的筛选意图，优先于 sessionStorage 里存的筛选 */
      st = emptyFilters();
      st.kp = fromUrl.kp || 'all';
      st.subject = fromUrl.subject || 'all';
      st.status = fromUrl.status || 'all';
      st.difficulty = fromUrl.difficulty || 'all';
      st.q = fromUrl.q || '';
      if (fromUrl.kp) {
        /* ?kp= 表示“看这个知识点的题”，科目/状态会造成冲突 */
        st.subject = 'all';
        st.status = 'all';
      }
    } else {
      st = loadFilters();
    }
    if (st.kp !== 'all' && !Data.kp(st.kp) && window.console) {
      console.info('[bank] URL 里的知识点代码不存在：' + st.kp);
    }
    if (st.subject !== 'all' && Data.subjects().indexOf(st.subject) < 0) st.subject = 'all';
    shown = PAGE_SIZE;
  }

  function syncUrl() {
    var parts = [];
    if (st.kp !== 'all') parts.push('kp=' + encodeURIComponent(st.kp));
    if (st.subject !== 'all') parts.push('subject=' + encodeURIComponent(st.subject));
    if (st.status !== 'all') parts.push('status=' + encodeURIComponent(st.status));
    if (st.difficulty !== 'all') parts.push('difficulty=' + encodeURIComponent(st.difficulty));
    if (st.q) parts.push('q=' + encodeURIComponent(st.q));
    var hash = '#/bank' + (parts.length ? '?' + parts.join('&') : '');
    if (location.hash === hash) return;
    if (history && history.replaceState) {
      try {
        history.replaceState(null, '', location.pathname + location.search + hash);
      } catch (e) { /* file:// 下不允许，忽略 */ }
    } else {
      try { location.hash = hash; } catch (e2) { /* 忽略 */ }
    }
  }

  /* ---------- 计算列表 ---------- */

  function inBand(q, band) {
    if (band === 'low') return q.difficulty <= 2;
    if (band === 'mid') return q.difficulty === 3;
    if (band === 'high') return q.difficulty >= 4;
    return true;
  }

  function compute() {
    var t0 = Date.now();
    totalAll = Data.all().length;
    var base = Data.filter({
      subject: 'all',
      kp: st.kp,
      status: st.status,
      search: st.q
    });
    var banded = st.difficulty === 'all' ? base : base.filter(function (q) { return inBand(q, st.difficulty); });
    counts = {};
    Data.subjects().forEach(function (s) { counts[s] = 0; });
    banded.forEach(function (q) {
      counts[q.subject] = (counts[q.subject] || 0) + 1;
    });
    rows = st.subject === 'all' ? banded : banded.filter(function (q) { return q.subject === st.subject; });
    var ms = Date.now() - t0;
    if (ms > 300 && window.console) console.warn('[bank] 筛选耗时 ' + ms + 'ms');
    return ms;
  }

  function hasFilter() {
    return st.q !== '' || st.subject !== 'all' || st.kp !== 'all' ||
      st.difficulty !== 'all' || st.status !== 'all';
  }

  /* ---------- 渲染 ---------- */

  function renderChips(host, items, activeValue, onPick) {
    host.innerHTML = '';
    items.forEach(function (it) {
      var label = it.label;
      if (it.count !== undefined) label = it.label + ' ' + it.count;
      var c = button(label, 'chip' + (it.v === activeValue ? ' active' : ''), function () {
        onPick(it.v);
      });
      c.dataset.value = it.v;
      host.appendChild(c);
    });
  }

  function buildSkeleton(root) {
    root.innerHTML = '';
    var wrap = el('div', 'view bank-view');

    var head = el('div', 'card bank-head');
    var headRow = el('div', 'row-between');
    n.count = el('div', 'bank-count', '');
    n.reset = button('重置筛选', 'btn btn-ghost bank-reset', function () {
      st = emptyFilters();
      shown = PAGE_SIZE;
      refreshAll();
    });
    headRow.appendChild(n.count);
    headRow.appendChild(n.reset);
    head.appendChild(headRow);

    var search = el('div', 'bank-search');
    n.input = el('input', 'bank-search-input');
    n.input.type = 'text';
    n.input.placeholder = '搜索题干、知识点、选项';
    n.input.setAttribute('aria-label', '搜索题目');
    n.input.autocomplete = 'off';
    n.clear = button('×', 'bank-search-clear', function () {
      st.q = '';
      n.input.value = '';
      shown = PAGE_SIZE;
      refreshAll();
      n.input.focus();
    });
    search.appendChild(n.input);
    search.appendChild(n.clear);
    head.appendChild(search);
    wrap.appendChild(head);

    var panel = el('div', 'card bank-filters');
    n.notice = el('div', 'notice warn bank-notice hidden');
    panel.appendChild(n.notice);

    n.subjectLabel = el('div', 'bank-filter-label', '科目');
    n.subjects = el('div', 'bank-chips');
    panel.appendChild(n.subjectLabel);
    panel.appendChild(n.subjects);

    n.kpLabel = el('div', 'bank-filter-label', '知识点');
    var kpRow = el('div', 'bank-kp-row');
    n.kpSelect = el('select', 'bank-kp-select');
    n.kpSelect.setAttribute('aria-label', '选择知识点');
    kpRow.appendChild(n.kpSelect);
    n.kpChipHost = el('div', 'bank-kp-chip');
    kpRow.appendChild(n.kpChipHost);
    panel.appendChild(n.kpLabel);
    panel.appendChild(kpRow);

    n.diffLabel = el('div', 'bank-filter-label', '难度');
    n.diffs = el('div', 'bank-chips');
    panel.appendChild(n.diffLabel);
    panel.appendChild(n.diffs);

    n.statusLabel = el('div', 'bank-filter-label', '作答状态');
    n.statuses = el('div', 'bank-chips');
    panel.appendChild(n.statusLabel);
    panel.appendChild(n.statuses);
    wrap.appendChild(panel);

    n.list = el('div', 'bank-list');
    wrap.appendChild(n.list);

    n.empty = el('div', 'empty bank-empty hidden');
    wrap.appendChild(n.empty);

    n.more = button('加载更多', 'btn btn-block bank-more', function () {
      shown += PAGE_SIZE;
      paintRows();
    });
    wrap.appendChild(n.more);

    root.appendChild(wrap);

    n.input.addEventListener('input', function () {
      if (timer) clearTimeout(timer);
      var val = n.input.value;
      timer = setTimeout(function () {
        st.q = val;
        shown = PAGE_SIZE;
        refreshAll();
      }, 200);
    });
  }

  function buildKpSelect() {
    var sel = n.kpSelect;
    sel.innerHTML = '';
    var o0 = el('option', null, '全部知识点');
    o0.value = 'all';
    sel.appendChild(o0);
    var kps = Data.kps();
    ['数学类', '行测类'].forEach(function (domain) {
      var g = el('optgroup');
      g.label = domain;
      kps.filter(function (k) { return k.domain === domain; }).forEach(function (k) {
        var opt = el('option', null, k.code + ' ' + k.name);
        opt.value = k.code;
        g.appendChild(opt);
      });
      sel.appendChild(g);
    });
    if (st.kp !== 'all' && !Data.kp(st.kp)) {
      var g2 = el('optgroup');
      g2.label = '未知代码';
      var opt2 = el('option', null, st.kp + '（题库里没有这个知识点）');
      opt2.value = st.kp;
      g2.appendChild(opt2);
      sel.appendChild(g2);
    }
    sel.value = st.kp;
    sel.onchange = function () {
      st.kp = sel.value || 'all';
      if (st.kp !== 'all') {
        st.subject = 'all';
        st.status = 'all';
      }
      shown = PAGE_SIZE;
      refreshAll();
    };
  }

  function paintFilters() {
    var items = [{ v: 'all', label: '全部', count: countAll() }];
    Data.subjects().forEach(function (s) { items.push({ v: s, label: s, count: counts[s] || 0 }); });
    renderChips(n.subjects, items, st.subject, function (v) {
      st.subject = v;
      shown = PAGE_SIZE;
      refreshAll();
    });
    renderChips(n.diffs, DIFFS, st.difficulty, function (v) {
      st.difficulty = v;
      shown = PAGE_SIZE;
      refreshAll();
    });
    renderChips(n.statuses, STATUSES, st.status, function (v) {
      st.status = v;
      shown = PAGE_SIZE;
      refreshAll();
    });

    n.kpChipHost.innerHTML = '';
    if (st.kp !== 'all') {
      var kp = Data.kp(st.kp);
      var chip = el('span', 'badge bank-kp-chip-on');
      chip.appendChild(el('span', null, (kp ? kp.name : st.kp) + ' ×'));
      chip.addEventListener('click', function () {
        st.kp = 'all';
        shown = PAGE_SIZE;
        refreshAll();
      });
      n.kpChipHost.appendChild(chip);
    }
    buildKpSelect();

    if (n.input.value !== st.q) n.input.value = st.q;
    n.clear.classList.toggle('hidden', !st.q);
    n.reset.classList.toggle('hidden', !hasFilter());

    var invalidKp = st.kp !== 'all' && !Data.kp(st.kp);
    n.notice.classList.toggle('hidden', !invalidKp);
    if (invalidKp) n.notice.textContent = '没有找到知识点「' + st.kp + '」，请重置筛选或换一个代码。';
  }

  function countAll() {
    var t = 0;
    Data.subjects().forEach(function (s) { t += (counts[s] || 0); });
    return t;
  }

  function stars(d) {
    var s = '';
    for (var i = 1; i <= 5; i++) s += i <= d ? '★' : '☆';
    return s;
  }

  function makeRow(q, index) {
    var item = el('button', 'bank-item');
    item.type = 'button';
    var status = STATUS_BADGE[Data.statusOf(q)] || STATUS_BADGE.new;

    var stem = el('div', 'bank-item-stem', q.stem.replace(/\s+/g, ' ').trim());
    item.appendChild(stem);

    var meta = el('div', 'bank-item-meta');
    meta.appendChild(el('span', 'badge', q.subject || '未分类'));
    if (q.kp_name || q.kp) meta.appendChild(el('span', 'badge mute', q.kp_name || q.kp));
    meta.appendChild(el('span', 'bank-stars', stars(q.difficulty)));
    meta.appendChild(el('span', status.cls, status.label));
    if (Data.isSuspect(q)) meta.appendChild(el('span', 'badge warn', '存疑'));
    if (q.images.length || q.option_images.length) meta.appendChild(el('span', 'badge mute', '图'));
    if (q.material) meta.appendChild(el('span', 'badge mute', '材料'));
    meta.appendChild(el('span', 'bank-src muted', SOURCE_LABEL[q.source] || q.source || ''));
    item.appendChild(meta);

    item.addEventListener('click', function () {
      openQuestion(index);
    });
    return item;
  }

  function paintRows() {
    n.list.innerHTML = '';
    var frag = document.createDocumentFragment();
    var limit = Math.min(shown, rows.length);
    for (var i = 0; i < limit; i++) frag.appendChild(makeRow(rows[i], i));
    n.list.appendChild(frag);
    n.more.classList.toggle('hidden', limit >= rows.length);
    n.more.textContent = '加载更多（还有 ' + (rows.length - limit) + ' 题）';
    n.empty.classList.toggle('hidden', rows.length > 0);
    if (!rows.length) {
      n.empty.innerHTML = '';
      n.empty.appendChild(el('div', null, '没有符合条件的题目，换个筛选条件试试。'));
      n.empty.appendChild(button('重置筛选', 'btn btn-ghost bank-empty-reset', function () {
        st = emptyFilters();
        shown = PAGE_SIZE;
        refreshAll();
      }));
    }
  }

  function paintCount() {
    n.count.textContent = '共 ' + totalAll + ' 题 / 筛出 ' + rows.length + ' 题';
  }

  function refreshAll() {
    compute();
    paintFilters();
    paintRows();
    paintCount();
    saveFilters();
    syncUrl();
  }

  /* ---------- 打开题目 ---------- */

  function openQuestion(index) {
    var ids = rows.map(function (q) { return q.id; });
    if (!ids.length) return;
    if (index < 0 || index >= ids.length) index = 0;
    try {
      window.sessionStorage.setItem(SS_LIST, JSON.stringify({ ids: ids, index: index }));
    } catch (e) { /* 忽略 */ }
    App.navigate('question', { id: ids[index] });
  }

  /* ---------- 生命周期 ---------- */

  function render(root, params, route) {
    buildSkeleton(root);
    applyRoute(route);
    refreshAll();
    subs.push(Store.subscribe(function () {
      compute();
      paintRows();
      paintCount();
    }));
  }

  function destroy() {
    if (timer) { clearTimeout(timer); timer = null; }
    subs.forEach(function (f) { if (typeof f === 'function') f(); });
    subs = [];
    n = {};
  }

  App.registerView('bank', { render: render, destroy: destroy });

  window.Bank = {
    filters: function () { return Object.assign({}, st); },
    resultIds: function () { return rows.map(function (q) { return q.id; }); }
  };
})();
