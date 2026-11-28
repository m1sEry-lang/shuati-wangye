/* views/honor.js — C5：荣誉页 + 称号引擎（只读 state，解锁只写一次） */
(function () {
  'use strict';

  function el(tag, cls, text) {
    var n = document.createElement(tag);
    if (cls) n.className = cls;
    if (text !== undefined && text !== null) n.textContent = String(text);
    return n;
  }

  function button(label, cls, onClick) {
    var b = el('button', cls);
    b.type = 'button';
    b.textContent = label;
    if (onClick) b.addEventListener('click', onClick);
    return b;
  }

  function nowISO() { return new Date().toISOString(); }

  /* 备份文件可能带入手改过的脏字段，统计入口统一兜底 */
  function int(v) {
    var n = Number(v);
    return isFinite(n) ? Math.max(0, Math.floor(n)) : 0;
  }

  function pct(a, b) {
    if (!b) return '—';
    return Math.round((a / b) * 100) + '%';
  }

  /* ---------- 统计 ---------- */

  function totals(s) {
    var attempts = 0, correct = 0;
    Object.keys(s.progress || {}).forEach(function (qid) {
      var p = s.progress[qid];
      if (!p) return;
      attempts += int(p.attempts);
      correct += int(p.correct);
    });
    return { attempts: attempts, correct: correct };
  }

  function subjectStats(s) {
    var out = {};
    Data.all().forEach(function (q) {
      var p = s.progress[q.id];
      if (!p || !(p.attempts > 0)) return;
      var o = out[q.subject] || (out[q.subject] = { attempts: 0, correct: 0 });
      o.attempts += int(p.attempts);
      o.correct += int(p.correct);
    });
    return out;
  }

  function checkinStreak(checkins, today) {
    var n = 0;
    var d = new Date(today + 'T00:00:00');
    var iso;
    do {
      iso = [
        d.getFullYear(),
        String(d.getMonth() + 1).padStart(2, '0'),
        String(d.getDate()).padStart(2, '0')
      ].join('-');
      if (!checkins[iso]) break;
      n++;
      d.setDate(d.getDate() - 1);
    } while (n < 4000);
    return n;
  }

  function removedMistakes(s) {
    var n = 0;
    Object.keys(s.mistakes || {}).forEach(function (qid) {
      var m = s.mistakes[qid];
      if (m && m.removedAt) n++;
    });
    return n;
  }

  function kpSeen(s) {
    var list = Data.kps();
    var seen = 0;
    list.forEach(function (kp) {
      var k = s.kp && s.kp[kp.code];
      if (k && k.seen) seen++;
    });
    return { seen: seen, total: list.length };
  }

  function kpTotal() {
    var n = Data.kps().length;
    return n > 0 ? n : 40;
  }

  /* ---------- 称号定义（条件只读 state） ---------- */

  var TITLES = [
    {
      code: 'first_run', name: '初入江湖', desc: '完成第 1 局无尽模式',
      target: function () { return 1; },
      value: function (s) { return (s.runStats && s.runStats.runs) || 0; }
    },
    {
      code: 'ten_answers', name: '初出茅庐', desc: '累计答题 10 次',
      target: function () { return 10; },
      value: function (s) { return totals(s).attempts; }
    },
    {
      code: 'hundred_answers', name: '小有心得', desc: '累计答题 100 次',
      target: function () { return 100; },
      value: function (s) { return totals(s).attempts; }
    },
    {
      code: 'five_hundred_answers', name: '百炼成钢', desc: '累计答题 500 次',
      target: function () { return 500; },
      value: function (s) { return totals(s).attempts; }
    },
    {
      code: 'combo_master', name: '连击大师', desc: '单局最高连击达到 8',
      target: function () { return 8; },
      value: function (s) { return (s.runStats && s.runStats.bestStreak) || 0; }
    },
    {
      code: 'no_item_clear', name: '无伤通关', desc: '不用道具且满血通关 1 次',
      target: function () { return 1; },
      value: function (s) { return (s.runStats && s.runStats.noItemClears) || 0; }
    },
    {
      code: 'kp_hunter', name: '知识点猎人', desc: '全部知识点都学过一遍',
      target: kpTotal,
      value: function (s) { return kpSeen(s).seen; }
    },
    {
      code: 'mistake_cleaner', name: '错题清道夫', desc: '从错题本里移出 20 题',
      target: function () { return 20; },
      value: function (s) { return removedMistakes(s); }
    },
    {
      code: 'speed_clear', name: '速通达人', desc: '速通房 3 题全对 1 次',
      target: function () { return 1; },
      value: function (s, ctx) { return ctx && ctx.speedClear ? 1 : 0; }
    },
    {
      code: 'persistent', name: '坚持一周', desc: '连续打卡 7 天',
      target: function () { return 7; },
      value: function (s) {
        var today = window.App && App.todayISO ? App.todayISO() : nowISO().slice(0, 10);
        return checkinStreak((s.plan && s.plan.checkins) || {}, today);
      }
    }
  ];

  function titleState(s, ctx) {
    return TITLES.map(function (t) {
      var target = t.target(s);
      var current = int(t.value(s, ctx || {}));
      var at = s.titles && s.titles.unlocked ? s.titles.unlocked[t.code] || null : null;
      var ratio = at ? 1 : (target > 0 ? Math.min(1, current / target) : 0);
      return {
        code: t.code, name: t.name, desc: t.desc,
        target: target, current: at ? target : Math.min(current, target),
        raw: current, ratio: ratio, unlockedAt: at
      };
    });
  }

  /* 返回本次新解锁的 [{code,name}]；结算/页面渲染均可调用 */
  function evaluate(ctx) {
    var s = Store.get();
    var pending = [];
    TITLES.forEach(function (t) {
      if (s.titles.unlocked && s.titles.unlocked[t.code]) return;
      var target = t.target(s);
      var value = t.value(s, ctx || {});
      if (target > 0 && value >= target) pending.push({ code: t.code, name: t.name });
    });
    if (!pending.length) return [];
    Store.update(function (st) {
      if (!st.titles || !st.titles.unlocked) {
        st.titles = st.titles || {};
        st.titles.unlocked = st.titles.unlocked || {};
      }
      pending.forEach(function (e) {
        if (!st.titles.unlocked[e.code]) st.titles.unlocked[e.code] = nowISO();
      });
    });
    pending.forEach(function (e) {
      App.toast('称号解锁：' + e.name, 'ok');
    });
    return pending;
  }

  function list() {
    return titleState(Store.get(), {});
  }

  /* ---------- 页面 ---------- */

  function statBlock(num, label) {
    var d = el('div', 'stat honor-stat');
    d.appendChild(el('span', 'stat-num', num));
    d.appendChild(el('span', 'stat-label', label));
    return d;
  }

  function renderStats(root, s) {
    var card = el('div', 'card honor-stats');
    card.appendChild(el('div', 'card-title', '总览'));
    var totalsNow = totals(s);
    var rs = s.runStats || {};
    var grid = el('div', 'stat-grid honor-stat-grid');
    grid.appendChild(statBlock(String(int(rs.runs)), '无尽局数'));
    grid.appendChild(statBlock(String(int(rs.bestScore)), '最高分'));
    grid.appendChild(statBlock(String(int(rs.bestStreak)), '最高连击'));
    grid.appendChild(statBlock(String(int(rs.noItemClears)), '无道具通关'));
    grid.appendChild(statBlock(pct(totalsNow.correct, totalsNow.attempts), '总正确率'));
    grid.appendChild(statBlock(String(totalsNow.attempts), '累计答题'));
    card.appendChild(grid);

    var sub = subjectStats(s);
    var names = Object.keys(sub);
    if (names.length) {
      var subCard = el('div', 'card honor-subjects');
      subCard.appendChild(el('div', 'card-title', '各科目正确率'));
      names.forEach(function (name) {
        var o = sub[name];
        var row = el('div', 'honor-subject-row');
        var head = el('div', 'honor-subject-head');
        head.appendChild(el('span', 'honor-subject-name', name));
        head.appendChild(el('span', 'honor-subject-num', pct(o.correct, o.attempts) + '（' + o.correct + '/' + o.attempts + '）'));
        row.appendChild(head);
        var bar = el('div', 'progress honor-subject-bar');
        var fill = el('span');
        fill.style.width = (o.attempts ? Math.round((o.correct / o.attempts) * 100) : 0) + '%';
        bar.appendChild(fill);
        row.appendChild(bar);
        subCard.appendChild(row);
      });
      card.appendChild(subCard);
    }
    root.appendChild(card);
  }

  function renderTitles(root, s, ctx) {
    var card = el('div', 'card honor-titles');
    var head = el('div', 'card-title');
    head.textContent = '称号';
    var all = titleState(s, ctx || {});
    var unlocked = all.filter(function (t) { return t.unlockedAt; }).length;
    var count = el('span', 'muted', '　已解锁 ' + unlocked + ' / ' + all.length);
    head.appendChild(count);
    card.appendChild(head);

    var grid = el('div', 'honor-title-grid');
    all.forEach(function (t) {
      var item = el('div', 'honor-title-card' + (t.unlockedAt ? ' unlocked' : ' locked'));
      item.appendChild(el('div', 'honor-title-name', t.name));
      item.appendChild(el('div', 'honor-title-desc', t.desc));
      var bar = el('div', 'progress honor-title-bar');
      var fill = el('span');
      fill.style.width = Math.round(t.ratio * 100) + '%';
      bar.appendChild(fill);
      item.appendChild(bar);
      var meta = el('div', 'honor-title-meta');
      if (t.unlockedAt) {
        meta.textContent = '获得于 ' + String(t.unlockedAt).slice(0, 10);
      } else {
        meta.textContent = t.current + ' / ' + t.target;
      }
      item.appendChild(meta);
      grid.appendChild(item);
    });
    card.appendChild(grid);
    root.appendChild(card);
  }

  function render(root) {
    var s = Store.get();
    evaluate({});
    s = Store.get();
    root.innerHTML = '';
    var view = el('div', 'view honor-view');

    var hero = el('div', 'card honor-hero');
    hero.appendChild(el('div', 'honor-hero-title', '荣誉与称号'));
    hero.appendChild(el('div', 'honor-hero-sub', '不排名、不社交，只记录自己的积累。'));

    var rs = s.runStats || {};
    if (!rs.runs) {
      var empty = el('div', 'empty honor-empty');
      empty.appendChild(el('div', 'honor-empty-text', '还没有跑过无尽模式，先跑一局吧。'));
      empty.appendChild(button('开始一局', 'btn btn-primary honor-empty-btn', function () {
        App.navigate('run');
      }));
      hero.appendChild(empty);
    } else {
      var actions = el('div', 'row honor-hero-actions');
      actions.appendChild(button('跑一局', 'btn btn-primary', function () { App.navigate('run'); }));
      actions.appendChild(button('道具商店', 'btn', function () {
        if (window.Items && Items.openShop) Items.openShop();
      }));
      hero.appendChild(actions);
    }
    view.appendChild(hero);

    renderStats(view, s);
    renderTitles(view, s, {});
    root.appendChild(view);
  }

  /* ---------- 注册 ---------- */

  if (window.App) {
    App.registerView('honor', { render: render });
    App.addHomeShortcut({
      id: 'honor', label: '荣誉', desc: '称号与统计',
      onClick: function () { App.navigate('honor'); }, order: 30
    });

    var pending = null;
    App.on('stateChanged', function () {
      if (pending) return;
      pending = setTimeout(function () {
        pending = null;
        try { evaluate({}); } catch (e) { console.warn('[honor] 称号检查失败', e); }
      }, 800);
    });
  }

  window.Honor = { evaluate: evaluate, list: list, titles: TITLES };
})();
