/* views/home.js — C0：首页（打卡、今日任务、概览） */
(function () {
  'use strict';

  function el(tag, cls, text) {
    var n = document.createElement(tag);
    if (cls) n.className = cls;
    if (text !== undefined && text !== null) n.textContent = String(text);
    return n;
  }

  function statBlock(num, label) {
    var d = el('div', 'stat');
    d.appendChild(el('span', 'stat-num', num));
    d.appendChild(el('span', 'stat-label', label));
    return d;
  }

  function answeredToday(state, today) {
    var n = 0;
    Object.keys(state.progress).forEach(function (qid) {
      var p = state.progress[qid];
      if (p && p.lastAt && String(p.lastAt).slice(0, 10) === today) n++;
    });
    return n;
  }

  function totals(state) {
    var attempts = 0, correct = 0, done = 0;
    Object.keys(state.progress).forEach(function (qid) {
      var p = state.progress[qid];
      if (!p) return;
      attempts += p.attempts || 0;
      correct += p.correct || 0;
      if ((p.attempts || 0) > 0) done++;
    });
    var wrong = 0;
    Object.keys(state.mistakes).forEach(function (qid) {
      var m = state.mistakes[qid];
      if (m && m.removedAt === null) wrong++;
    });
    return { attempts: attempts, correct: correct, done: done, wrong: wrong };
  }

  function checkinStreak(checkins, today) {
    var n = 0;
    var d = new Date(today + 'T00:00:00');
    for (var i = 0; i < 400; i++) {
      var iso = d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
      if (checkins[iso]) { n++; d.setDate(d.getDate() - 1); }
      else break;
    }
    return n;
  }

  /* 有步骤化脚本走 teach-step，没有就退回旧教学页 */
  function goTeach(code) {
    var has = window.TeachSteps && TeachSteps[code];
    App.navigate(has ? 'teachStep' : 'teach', { code: code });
  }

  function render(root) {
    var state = Store.get();
    var plan = Data.plan() || {};
    var today = plan.todayDate || App.todayISO();
    var t = totals(state);
    var streak = checkinStreak(state.plan.checkins || {}, today);
    var checkedToday = !!state.plan.checkins[today];

    root.innerHTML = '';
    var view = el('div', 'view');
    root.appendChild(view);

    /* 打卡卡（自动打卡，只展示状态） */
    var checkCard = el('div', 'card checkin-card' + (checkedToday ? ' did-checkin' : ''));
    var row = el('div', 'row row-between');
    var left = el('div');
    left.appendChild(el('div', 'card-title', checkedToday ? '今天已打卡' : '今天还没开始'));
    left.appendChild(el('div', 'muted', App.fmtDate(today) + ' · 连续打卡 ' + streak + ' 天'));
    row.appendChild(left);
    row.appendChild(el('span', 'badge ' + (checkedToday ? 'ok' : 'mute'), checkedToday ? '已完成' : '待开始'));
    checkCard.appendChild(row);
    if (!checkedToday) checkCard.appendChild(el('div', 'hint', '学完第一道题就会自动打卡，不用手动点。'));
    view.appendChild(checkCard);

    /* 今日任务 */
    var todayDay = plan.today;
    var taskCard = el('div', 'card');
    taskCard.appendChild(el('div', 'card-title', '今日任务'));

    if (!todayDay || !todayDay.kps || !todayDay.kps.length) {
      taskCard.appendChild(el('div', 'empty', '今天没有排任务。可以去题库自由练习，或看看知识点地图。'));
      var freeBtn = el('button', 'btn btn-block', '去题库练题');
      freeBtn.style.marginTop = '10px';
      freeBtn.addEventListener('click', function () { App.navigate('bank'); });
      taskCard.appendChild(freeBtn);
    } else {
      var typeName = todayDay.type === 'review' ? '复习日' : todayDay.type === 'mock' ? '模考日' : '学习日';
      var meta = el('div', 'muted', '第 ' + todayDay.day + ' 天 · ' + typeName + ' · 建议 ' + (todayDay.questionCount || 0) + ' 题');
      taskCard.appendChild(meta);
      if (plan.behindDays > 0) {
        taskCard.appendChild(el('div', 'notice warn', '已落后 ' + plan.behindDays + ' 个学习日，计划已自动顺延未开始的知识点。'));
      }
      var kpList = el('div');
      kpList.style.marginTop = '10px';
      todayDay.kps.forEach(function (m) {
        var b = el('button', 'task-kp');
        var nameBox = el('div');
        nameBox.appendChild(el('div', 'kp-name', m.name));
        var short = m.availableCount < m.targetCount
          ? '题库 ' + m.availableCount + ' / 目标 ' + m.targetCount + ' 题（题库待补）'
          : m.targetCount + ' 题';
        nameBox.appendChild(el('div', 'kp-meta', m.code + ' · ' + short));
        kpList.appendChild(b);
        b.appendChild(nameBox);
        b.appendChild(el('span', 'badge mute', '›'));
        b.addEventListener('click', function () { App.navigate('kpDetail', { code: m.code }); });
      });
      taskCard.appendChild(kpList);

      var doneCount = answeredToday(state, today);
      var target = Math.max(1, todayDay.questionCount || 1);
      var bar = el('div', 'progress');
      var fill = el('span');
      fill.style.width = Math.min(100, Math.round(doneCount / target * 100)) + '%';
      bar.appendChild(fill);
      bar.style.marginTop = '12px';
      taskCard.appendChild(bar);
      taskCard.appendChild(el('div', 'hint', '今天已作答 ' + doneCount + ' / ' + target + ' 题'));

      var startBtn = el('button', 'btn btn-primary btn-block', '开始学习');
      startBtn.style.marginTop = '10px';
      startBtn.addEventListener('click', function () { goTeach(todayDay.kps[0].code); });
      taskCard.appendChild(startBtn);

      var selfBtn = el('button', 'btn btn-block', '自主学习');
      selfBtn.style.marginTop = '8px';
      selfBtn.addEventListener('click', function () { App.navigate('roam'); });
      taskCard.appendChild(selfBtn);
    }
    view.appendChild(taskCard);

    /* 概览 */
    var overCard = el('div', 'card');
    overCard.appendChild(el('div', 'card-title', '数据概览'));
    var grid = el('div', 'stat-grid');
    var rate = t.attempts ? Math.round(t.correct / t.attempts * 100) + '%' : '—';
    grid.appendChild(statBlock(t.done, '已作答题数'));
    grid.appendChild(statBlock(rate, '独立正确率'));
    grid.appendChild(statBlock(t.wrong, '错题本待清'));
    grid.appendChild(statBlock(streak, '连续打卡'));
    overCard.appendChild(grid);
    overCard.appendChild(el('div', 'hint', '正确率只统计“未用提示的答对”，用了提示或看解答的题按半掌握/错题记，不计入分子。'));
    view.appendChild(overCard);

    /* 计划总览空状态兜底 */
    if (plan.backlog && plan.backlog.length) {
      var bl = el('div', 'card');
      bl.appendChild(el('div', 'notice warn', '还有 ' + plan.backlog.length + ' 个知识点排不进 30 天，建议每天加练或自由漫游。'));
      var go = el('button', 'btn btn-block', '看计划');
      go.addEventListener('click', function () { App.navigate('plan'); });
      bl.appendChild(go);
      view.appendChild(bl);
    }
  }

  App.registerView('home', { render: render });
})();
