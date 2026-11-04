/* views/plan.js — C2：30 天计划页（今日任务、打卡、30 天时间线） */
(function () {
  'use strict';

  var TYPE_LABEL = { learn: '学习日', review: '复习日', mock: '模考日' };
  var STATUS_LABEL = {
    done: '已完成', partial: '没做完', pending: '未开始', rescheduled: '已顺延'
  };
  var STATUS_BADGE = {
    done: 'badge ok', partial: 'badge warn', pending: 'badge mute', rescheduled: 'badge mute'
  };
  var WINDOW = 3;

  var expanded = {};
  var subs = [];
  var ready = false;
  var n = {};

  function el(tag, cls, text) {
    var e = document.createElement(tag);
    if (cls) e.className = cls;
    if (text !== undefined && text !== null) e.appendChild(document.createTextNode(String(text)));
    return e;
  }

  function button(label, cls, onClick) {
    var b = el('button', cls, label);
    b.type = 'button';
    b.addEventListener('click', onClick);
    return b;
  }

  function plan() {
    if (!window.Plan || typeof Plan.build !== 'function') return null;
    var st = (window.Store && Store.get) ? Store.get() : null;
    try {
      return Plan.build(st);
    } catch (e) {
      console.warn('[plan view] Plan.build 失败', e);
      return null;
    }
  }

  function streakDays(checkins, today) {
    var n2 = 0;
    var d = new Date(today + 'T00:00:00');
    if (isNaN(d.getTime())) return 0;
    for (var i = 0; i < 400; i++) {
      var iso = d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
      if (checkins[iso]) { n2++; d.setDate(d.getDate() - 1); } else break;
    }
    return n2;
  }

  function kpChip(m, extra) {
    var seen = extra && extra.seen;
    var cls = 'chip plan-kp-chip' + (seen ? ' done' : '');
    var label = m.code + ' ' + m.name;
    if (m.availableCount < m.targetCount) label += ' · 题库 ' + m.availableCount + '/' + m.targetCount;
    var b = button(label, cls, function () { App.navigate('kpDetail', { code: m.code }); });
    b.title = '看这个知识点的详情';
    return b;
  }

  function kpSeen(p, code) {
    var st = (window.Store && Store.get) ? Store.get() : null;
    var k = st && st.kp && st.kp[code];
    return !!(k && k.seen);
  }

  /* ---------- 今日 ---------- */

  function todayCard(host, p) {
    var state = (window.Store && Store.get) ? Store.get() : null;
    var today = p.todayDate;
    var checkins = (state && state.plan && state.plan.checkins) || {};
    var checked = !!checkins[today];
    var t = p.today;

    var card = el('div', 'card plan-today' + (checked ? ' did' : ''));
    var head = el('div', 'plan-today-head');
    head.appendChild(el('div', 'card-title', checked ? '今天已打卡' : '今天还没开始'));
    head.appendChild(el('div', 'muted', App.fmtDate(today) + ' · 第 ' + (t ? t.day : '—') + ' / ' + p.days.length + ' 天 · ' +
      (t ? TYPE_LABEL[t.type] : '不在计划里') + ' · 连续打卡 ' + streakDays(checkins, today) + ' 天'));
    card.appendChild(head);

    if (!t || !t.kps.length) {
      card.appendChild(el('div', 'empty', t && t.type === 'learn'
        ? '今天没有新知识点（可能都顺延到后面了），可以去题库自由练习。'
        : '今天没有排任务。'));
      card.appendChild(button('去题库练题', 'btn btn-block', function () { App.navigate('bank'); }));
      host.appendChild(card);
      return;
    }

    var list = el('div', 'plan-today-kps');
    t.kps.forEach(function (m) {
      var row = el('div', 'plan-today-kp');
      var box = el('div', 'plan-today-kp-main');
      box.appendChild(el('div', 'plan-today-kp-name', m.name));
      box.appendChild(el('div', 'muted', m.code + ' · ' +
        (m.availableCount < m.targetCount
          ? '题库 ' + m.availableCount + ' / 目标 ' + m.targetCount + ' 题（题库待补）'
          : '目标 ' + m.targetCount + ' 题')));
      row.appendChild(box);
      row.appendChild(el('span', kpSeen(p, m.code) ? 'badge ok' : 'badge mute', kpSeen(p, m.code) ? '已开始' : '未开始'));
      row.appendChild(button('详情', 'btn btn-ghost plan-today-kp-btn', function () {
        App.navigate('kpDetail', { code: m.code });
      }));
      list.appendChild(row);
    });
    card.appendChild(list);

    var bar = el('div', 'progress plan-today-progress');
    var fill = el('span');
    var done = 0;
    t.kps.forEach(function (m) { if (kpSeen(p, m.code)) done++; });
    fill.style.width = Math.round(done / t.kps.length * 100) + '%';
    bar.appendChild(fill);
    card.appendChild(bar);
    card.appendChild(el('div', 'hint', '今天建议 ' + t.questionCount + ' 题 · 知识点进度 ' + done + ' / ' + t.kps.length));

    var btns = el('div', 'row row-wrap plan-today-actions');
    btns.appendChild(button('开始学习', 'btn btn-primary', function () {
      var first = t.kps[0];
      if (t.type === 'review') { App.navigate('bank', { query: { status: 'wrong' } }); return; }
      if (t.type === 'mock') { App.navigate('bank'); return; }
      /* 学习日直接进例题：有步骤化脚本走 teach-step，没有退回旧教学页 */
      var code = first ? first.code : null;
      if (!code) { App.navigate('bank'); return; }
      App.navigate((window.TeachSteps && TeachSteps[code]) ? 'teachStep' : 'teach', { code: code });
    }));
    btns.appendChild(button('去练题', 'btn', function () {
      var first = t.kps[0];
      App.navigate('bank', { query: first ? { kp: first.code } : {} });
    }));
    card.appendChild(btns);
    host.appendChild(card);
  }

  /* ---------- 顶部概览 ---------- */

  function overviewCard(host, p) {
    var state = (window.Store && Store.get) ? Store.get() : null;
    var kpCount = p.order.length;
    var seen = 0, mastered = 0;
    p.order.forEach(function (code) {
      var k = state && state.kp && state.kp[code];
      if (k && k.seen) seen++;
      if (k && typeof k.attempts === 'number' && k.attempts >= 3 && k.correct / k.attempts >= 0.8) mastered++;
    });

    var card = el('div', 'card plan-overview');
    var grid = el('div', 'stat-grid');
    [[kpCount, '知识点'], [seen, '已开始'], [mastered, '已掌握'], [p.days.filter(function (d) { return d.status === 'done'; }).length, '已完成天']].forEach(function (pair) {
      var d = el('div', 'stat');
      d.appendChild(el('span', 'stat-num', pair[0]));
      d.appendChild(el('span', 'stat-label', pair[1]));
      grid.appendChild(d);
    });
    card.appendChild(grid);

    var bar = el('div', 'progress plan-overall');
    var fill = el('span');
    fill.style.width = Math.round(seen / Math.max(1, kpCount) * 100) + '%';
    bar.appendChild(fill);
    card.appendChild(bar);
    card.appendChild(el('div', 'hint', '计划区间 ' + p.startDate + ' → ' + p.endDate +
      (p.overridden ? '（测试日期 ' + p.todayDate + '）' : '')));

    if (p.behindDays > 0) {
      card.appendChild(el('div', 'notice warn', '落后 ' + p.behindDays + ' 个学习日，已自动顺延 ' + p.movedKps + ' 个未开始的知识点。'));
      card.appendChild(button('查看调整', 'btn btn-ghost btn-block plan-show-adjust', function () {
        p.days.forEach(function (d) {
          if (d.status === 'rescheduled' || d.status === 'partial') expanded[d.day] = true;
        });
        paintTimeline();
        var first = document.querySelector('.plan-day.rescheduled');
        if (first && first.scrollIntoView) first.scrollIntoView({ block: 'center' });
      }));
    }
    if (p.backlog.length) {
      card.appendChild(el('div', 'notice bad', '还有 ' + p.backlog.length + ' 个知识点排不进 30 天，建议每天加练或自由漫游。'));
      var bl = el('div', 'row row-wrap plan-backlog');
      p.backlogKps.forEach(function (m) { bl.appendChild(kpChip(m, {})); });
      card.appendChild(bl);
    }
    host.appendChild(card);
  }

  /* ---------- 30 天时间线 ---------- */

  function dayRow(d, p) {
    var todayRow = d.date === p.todayDate;
    var cls = 'plan-day plan-day-' + d.type + ' ' + (d.status === 'done' ? 'is-done ' : '') + (todayRow ? 'is-today ' : '') + (d.status === 'rescheduled' ? 'rescheduled' : '');
    var row = el('div', cls);

    var head = el('button', 'plan-day-head');
    head.type = 'button';
    var left = el('div', 'plan-day-left');
    left.appendChild(el('span', 'plan-day-num', '第 ' + d.day + ' 天'));
    left.appendChild(el('span', 'plan-day-date', App.fmtDate(d.date)));
    left.appendChild(el('span', 'plan-day-type', TYPE_LABEL[d.type]));
    head.appendChild(left);
    var right = el('div', 'plan-day-right');
    right.appendChild(el('span', 'plan-day-count', d.questionCount + ' 题'));
    right.appendChild(el('span', STATUS_BADGE[d.status] || 'badge mute', STATUS_LABEL[d.status] || d.status));
    right.appendChild(el('span', 'plan-day-caret', expanded[d.day] ? '▾' : '▸'));
    head.appendChild(right);
    head.addEventListener('click', function () {
      expanded[d.day] = !expanded[d.day];
      paintTimeline();
    });
    row.appendChild(head);

    if (expanded[d.day]) {
      var body = el('div', 'plan-day-body');
      var lead = d.type === 'review' ? '复习这些（不排新知识点）：'
        : d.type === 'mock' ? '模考范围提示（权重最高的知识点）：'
        : (d.kps.length ? '知识点：' : '今天没有排知识点。');
      body.appendChild(el('div', 'plan-day-lead', lead));
      var chips = el('div', 'row row-wrap');
      d.kps.forEach(function (m) { chips.appendChild(kpChip(m, { seen: kpSeen(p, m.code) })); });
      body.appendChild(chips);
      if (d.type === 'review') {
        body.appendChild(el('div', 'hint', '复习日把本周学过的知识点重做一遍，并优先清错题本。'));
        body.appendChild(button('去错题本', 'btn btn-ghost', function () { App.navigate('mistakes'); }));
      } else if (d.type === 'mock') {
        body.appendChild(el('div', 'hint', '模考日：按真实考试时间做一次整卷，做完在题库里看正确率。'));
      }
      if (d.status === 'rescheduled') {
        body.appendChild(el('div', 'hint', '这一天的部分知识点当时没开始，已经顺延到后面的学习日。'));
      }
      if (d.kps.length && d.type === 'learn') {
        body.appendChild(button('练今天的题', 'btn btn-primary btn-block', function () {
          App.navigate('bank', { query: { kp: d.kps[0].code } });
        }));
      }
      row.appendChild(body);
    }
    return row;
  }

  function defaultExpanded(p) {
    expanded = {};
    var center = p.today ? p.today.day : 1;
    p.days.forEach(function (d) {
      expanded[d.day] = Math.abs(d.day - center) <= WINDOW;
    });
  }

  function paintTimeline() {
    if (!n.timeline) return;
    var p = plan();
    if (!p) return;
    n.timeline.innerHTML = '';
    var weeks = [[1, 7], [8, 14], [15, 21], [22, 28], [29, 30]];
    weeks.forEach(function (span) {
      var days = p.days.filter(function (d) { return d.day >= span[0] && d.day <= span[1]; });
      if (!days.length) return;
      var sec = el('div', 'plan-week');
      sec.appendChild(el('div', 'plan-week-head', '第 ' + (Math.floor(span[0] / 7) + 1) + ' 周 · 第 ' + days[0].day + '–' + days[days.length - 1].day + ' 天'));
      days.forEach(function (d) { sec.appendChild(dayRow(d, p)); });
      n.timeline.appendChild(sec);
    });
    n.toggle.textContent = allOpen(p) ? '全部收起' : '全部展开';
  }

  function allOpen(p) {
    return p.days.every(function (d) { return expanded[d.day]; });
  }

  /* ---------- 渲染 ---------- */

  function render(root) {
    root.innerHTML = '';
    n.root = root;
    var p = plan();
    var view = el('div', 'view plan-view');
    root.appendChild(view);

    if (!p || !p.days.length || !p.order.length) {
      var miss = el('div', 'card');
      miss.appendChild(el('div', 'empty', '数据未就绪：还没读到 42 个知识点，无法排 30 天计划。'));
      view.appendChild(miss);
      return;
    }

    if (!ready) defaultExpanded(p);

    overviewCard(view, p);
    todayCard(view, p);

    var roam = el('div', 'card plan-roam');
    roam.appendChild(el('div', 'card-title', '不想跟计划？'));
    roam.appendChild(el('div', 'muted', '不跟计划，直接按知识点刷。'));
    roam.appendChild(button('自由漫游', 'btn btn-block', function () { App.navigate('kp'); }));
    view.appendChild(roam);

    var listCard = el('div', 'card plan-list-card');
    var head = el('div', 'row row-between plan-list-head');
    head.appendChild(el('div', 'card-title', '30 天完整安排'));
    n.toggle = button('全部展开', 'btn btn-ghost plan-toggle', function () {
      if (allOpen(p)) defaultExpanded(p);
      else { expanded = {}; p.days.forEach(function (d) { expanded[d.day] = true; }); }
      paintTimeline();
    });
    head.appendChild(n.toggle);
    listCard.appendChild(head);
    n.timeline = el('div', 'plan-timeline');
    listCard.appendChild(n.timeline);
    view.appendChild(listCard);

    paintTimeline();
    ready = true;
    if (!subs.length) subs.push(Store.subscribe(repaint));
  }

  function repaint() {
    var route = App.currentRoute();
    if (!route || route.name !== 'plan') return;
    if (!n.root) return;
    var y = window.pageYOffset || 0;
    render(n.root);
    window.scrollTo(0, y);
  }

  function destroy() {
    subs.forEach(function (f) { if (typeof f === 'function') f(); });
    subs = [];
    n = {};
    expanded = {};
    ready = false;
  }

  App.registerView('plan', { render: render, destroy: destroy });

  window.PlanView = {
    expandedDays: function () { return Object.keys(expanded).filter(function (k) { return expanded[k]; }).map(Number); },
    timelineNodes: function () { return document.querySelectorAll('.plan-day').length; }
  };
})();
