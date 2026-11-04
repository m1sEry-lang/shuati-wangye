/* items.js — C5：道具目录、库存、商店、掉落、题目页/教学页道具入口 */
(function () {
  'use strict';

  var CATALOG = {
    shield: {
      id: 'shield', name: '护盾', kind: 'rule', rarity: 'common', price: 40, glyph: '护',
      desc: '抵一次答错：不扣命，连击清零，仍记错题'
    },
    skip: {
      id: 'skip', name: '跳过', kind: 'rule', rarity: 'common', price: 30, glyph: '跳',
      desc: '跳过当前题，不扣命，断连击，记错题'
    },
    extraTime: {
      id: 'extraTime', name: '加时', kind: 'rule', rarity: 'common', price: 35, glyph: '时',
      desc: '当前题/房间 +30 秒'
    },
    double: {
      id: 'double', name: '双倍分', kind: 'rule', rarity: 'rare', price: 80, glyph: '双',
      desc: '本题得分 ×2（答对才生效）'
    },
    swap: {
      id: 'swap', name: '换题', kind: 'rule', rarity: 'rare', price: 70, glyph: '换',
      desc: '换一道同难度未用过的题，计时重置'
    },
    revive: {
      id: 'revive', name: '复活', kind: 'rule', rarity: 'rare', price: 120, glyph: '复',
      desc: '+1 命（上限 5）；0 命时询问是否使用'
    },
    heal: {
      id: 'heal', name: '连胜回血', kind: 'rule', rarity: 'rare', price: 90, glyph: '血',
      desc: '当前连击 ≥3 时 +1 命（上限 5）'
    },
    hint: {
      id: 'hint', name: '一步提示', kind: 'aid', rarity: 'rare', price: 60, glyph: '示',
      desc: '显示题干关键/解析首句，本题 hintLevel+1',
      teachDesc: '例题阶段给下一级提示，hintLevel+1（不扣命）'
    },
    eliminate: {
      id: 'eliminate', name: '排除两项', kind: 'aid', rarity: 'rare', price: 80, glyph: '排',
      desc: '单选/多选去掉 2 个错误项；不足 2 个时不消耗'
    },
    solution: {
      id: 'solution', name: '看解析', kind: 'aid', rarity: 'rare', price: 100, glyph: '解',
      desc: '显示完整解析，按答错记录（扣 1 命；护盾可抵）',
      teachDesc: '显示完整解析，本次重做按错题记录（不扣命）'
    }
  };

  var ORDER = ['shield', 'skip', 'extraTime', 'double', 'swap', 'revive', 'heal', 'hint', 'eliminate', 'solution'];
  var NORMAL_DROPS = ['shield', 'skip', 'extraTime'];
  var RARE_DROPS = ['double', 'swap', 'revive', 'heal'];
  var AID_DROPS = ['hint', 'eliminate', 'solution'];
  var RARITY_TEXT = { common: '普通', rare: '稀有' };
  var KIND_TEXT = { rule: '规则', aid: '辅助' };

  function nowISO() { return new Date().toISOString(); }
  function stateOf() { return (window.Store && Store.get) ? Store.get() : null; }

  function invOf(s) {
    var st = s || stateOf();
    if (!st) return { items: {}, coins: 0, seeded: false, updatedAt: null };
    if (!st.inventory) st.inventory = { items: {}, coins: 0, seeded: false, updatedAt: null };
    if (!st.inventory.items || typeof st.inventory.items !== 'object') st.inventory.items = {};
    return st.inventory;
  }

  function count(id) {
    var inv = invOf();
    return Math.max(0, Number(inv.items[id]) || 0);
  }

  function coins() { return Math.max(0, Number(invOf().coins) || 0); }

  function hash(str) {
    var h = 2166136261;
    var s = String(str == null ? '' : str);
    for (var i = 0; i < s.length; i++) {
      h ^= s.charCodeAt(i);
      h = Math.imul(h, 16777619) >>> 0;
    }
    /* 终混雪崩，避免连续题号在 mod 3/4 时扎堆 */
    h ^= h >>> 16;
    h = Math.imul(h, 2246822507) >>> 0;
    h ^= h >>> 13;
    h = Math.imul(h, 3266489909) >>> 0;
    h ^= h >>> 16;
    return h >>> 0;
  }

  function catalog() {
    return ORDER.map(function (id) { return Object.assign({}, CATALOG[id]); });
  }

  function ensureSeeded() {
    var s = stateOf();
    if (!s || s.inventory.seeded) return false;
    var shield = 0, time = 0;
    Store.update(function (st) {
      st.inventory.items = st.inventory.items || {};
      st.inventory.items.shield = (st.inventory.items.shield || 0) + 1;
      st.inventory.items.extraTime = (st.inventory.items.extraTime || 0) + 1;
      st.inventory.seeded = true;
      st.inventory.updatedAt = nowISO();
      shield = st.inventory.items.shield;
      time = st.inventory.items.extraTime;
    });
    App.emit('inventoryChanged', { id: 'shield', count: shield, delta: 1 });
    App.emit('inventoryChanged', { id: 'extraTime', count: time, delta: 1 });
    App.toast('初始道具：护盾 ×1、加时 ×1', 'ok');
    return true;
  }

  function add(id, n, opts) {
    if (!CATALOG[id]) return false;
    var amount = Number(n);
    if (!amount) amount = 1;
    var next = 0;
    Store.update(function (st) {
      st.inventory.items = st.inventory.items || {};
      st.inventory.items[id] = Math.max(0, (Number(st.inventory.items[id]) || 0) + amount);
      st.inventory.updatedAt = nowISO();
      next = st.inventory.items[id];
    });
    App.emit('inventoryChanged', { id: id, count: next, delta: amount });
    if (!opts || opts.silent !== true) {
      App.toast((amount > 0 ? '获得 ' : '消耗 ') + CATALOG[id].name + (Math.abs(amount) > 1 ? ' ×' + Math.abs(amount) : ''), amount > 0 ? 'ok' : 'info');
    }
    return true;
  }

  function consume(id) {
    if (!CATALOG[id]) return false;
    if (count(id) <= 0) return false;
    var next = 0;
    Store.update(function (st) {
      st.inventory.items[id] = Math.max(0, (Number(st.inventory.items[id]) || 0) - 1);
      st.inventory.updatedAt = nowISO();
      next = st.inventory.items[id];
    });
    App.emit('inventoryChanged', { id: id, count: next, delta: -1 });
    return true;
  }

  function addCoins(n, opts) {
    var amount = Math.round(Number(n) || 0);
    if (!amount) return false;
    var next = 0;
    Store.update(function (st) {
      st.inventory.coins = Math.max(0, (Number(st.inventory.coins) || 0) + amount);
      st.inventory.updatedAt = nowISO();
      next = st.inventory.coins;
    });
    App.emit('inventoryChanged', { id: 'coins', count: next, delta: amount });
    if (!opts || opts.silent !== true) {
      App.toast((amount > 0 ? '获得 ' : '消耗 ') + Math.abs(amount) + ' 学习币', amount > 0 ? 'ok' : 'info');
    }
    return true;
  }

  function buy(id) {
    var it = CATALOG[id];
    if (!it) return false;
    if (coins() < it.price) {
      App.toast('学习币不够，再跑一局无尽模式', 'err');
      return false;
    }
    var nextCount = 0, nextCoins = 0;
    Store.update(function (st) {
      st.inventory.coins = Math.max(0, (Number(st.inventory.coins) || 0) - it.price);
      st.inventory.items = st.inventory.items || {};
      st.inventory.items[id] = (Number(st.inventory.items[id]) || 0) + 1;
      st.inventory.updatedAt = nowISO();
      nextCount = st.inventory.items[id];
      nextCoins = st.inventory.coins;
    });
    App.emit('inventoryChanged', { id: id, count: nextCount, delta: 1 });
    App.emit('inventoryChanged', { id: 'coins', count: nextCoins, delta: -it.price });
    App.toast('买到 ' + it.name + ' ×1', 'ok');
    return true;
  }

  function dropItemFrom(pool, qid) {
    if (!pool.length) return null;
    return pool[hash(qid) % pool.length];
  }

  function grantDrop(pool, qid, label) {
    var itemId = dropItemFrom(pool, qid);
    if (!itemId) return null;
    add(itemId, 1, { silent: true });
    App.toast('掉落：' + CATALOG[itemId].name + ' ×1' + (label ? '（' + label + '）' : ''), 'ok');
    return itemId;
  }

  function onAnswer(payload) {
    if (!payload || !payload.qid) return;
    var qid = String(payload.qid);
    var s = stateOf();
    if (!s) return;
    var p = s.progress[qid];
    if (!p || p.attempts !== 1) return;
    if (s.drops[qid]) return;
    var isTeach = payload.source === 'teach';
    var correct = payload.correct === true;
    var pool = correct && !isTeach ? RARE_DROPS : NORMAL_DROPS;
    var label = correct && !isTeach ? '第一次就答对' : (isTeach ? '例题完成' : '首次完成');
    var itemId = dropItemFrom(pool, qid);
    if (!itemId) return;
    Store.update(function (st) {
      st.drops[qid] = { itemId: itemId, at: nowISO() };
    });
    add(itemId, 1, { silent: true });
    App.emit('itemDropped', { itemId: itemId, qid: qid, reason: 'answer' });
    App.toast('掉落：' + CATALOG[itemId].name + ' ×1（' + label + '）', 'ok');
  }

  function onMistakeRemoved(payload) {
    if (!payload || !payload.qid) return;
    var qid = String(payload.qid);
    var s = stateOf();
    if (!s) return;
    var key = 'mistake:' + qid;
    if (s.drops[key]) return;
    var itemId = dropItemFrom(AID_DROPS, qid);
    if (!itemId) return;
    Store.update(function (st) {
      st.drops[key] = { itemId: itemId, at: nowISO() };
    });
    add(itemId, 1, { silent: true });
    App.emit('itemDropped', { itemId: itemId, qid: qid, reason: 'mistake' });
    App.toast('错题移出奖励：' + CATALOG[itemId].name + ' ×1', 'ok');
  }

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

  function effectOf(id) {
    if (id === 'hint') return 'hint';
    if (id === 'eliminate') return 'eliminate';
    if (id === 'solution') return 'solution';
    return null;
  }

  function conflictInfo(context) {
    if (context === 'question' && window.Question && Question.state) {
      var st = Question.state();
      if (st) return st;
    }
    return null;
  }

  function useItem(id, o) {
    if (!CATALOG[id]) return false;
    if (count(id) <= 0) {
      App.toast('这个道具用完了', 'err');
      return false;
    }
    var effect = effectOf(id);
    var qstate = conflictInfo(o.context);
    if (qstate && (qstate.submitted || qstate.viewed) && (effect === 'hint' || effect === 'eliminate' || effect === 'solution')) {
      App.toast('本题已经作答，道具用不上了', 'info');
      return false;
    }

    if (typeof o.onUse === 'function') {
      var used = false;
      try { used = o.onUse(id) !== false; } catch (e) { console.warn('[Items] onUse 出错', e); }
      if (!used) return false;
      consume(id);
      App.emit('itemUsed', { itemId: id, qid: o.qid || null, context: o.context || '' });
      App.closeModal();
      return true;
    }

    var fn = typeof o.onEffect === 'function' ? o.onEffect : null;
    if (!fn && o.context === 'teach' && window.Teach && Teach.applyItemEffect) fn = Teach.applyItemEffect;
    if (!fn && window.Question && Question.applyItemEffect) fn = Question.applyItemEffect;
    if (!fn || !effect) {
      App.toast('这个页面暂时不能用道具', 'info');
      return false;
    }

    /* 题目页“看解析”由 C1 弹确认框；先关掉道具面板，且之后不能再关，否则会关掉确认框 */
    var keepEffectModal = false;
    if (o.context === 'question' && effect === 'solution') {
      App.closeModal();
      keepEffectModal = true;
    }

    var applied = false;
    try { applied = fn(effect) === true; } catch (e) { console.warn('[Items] 道具效果出错', e); }
    if (!applied) {
      App.toast('当前状态用不上这个道具，没有消耗', 'info');
      return false;
    }
    consume(id);
    App.emit('itemUsed', { itemId: id, qid: o.qid || null, context: o.context || '' });
    if (!keepEffectModal) App.closeModal();
    return true;
  }

  function itemRow(id, o, refresh) {
    var it = CATALOG[id];
    var row = el('div', 'item-row');
    row.dataset.itemId = id;

    var icon = el('span', 'item-icon' + (it.kind === 'aid' ? ' aid' : '') + (it.rarity === 'rare' ? ' rare' : ''), it.glyph);
    row.appendChild(icon);

    var main = el('div', 'item-main');
    var title = el('div', 'item-title');
    title.appendChild(el('span', 'item-name', it.name));
    title.appendChild(el('span', 'item-tag', KIND_TEXT[it.kind] || ''));
    if (it.rarity === 'rare') title.appendChild(el('span', 'item-tag rare', '稀有'));
    main.appendChild(title);
    main.appendChild(el('div', 'item-desc', (o.context === 'teach' && it.teachDesc) ? it.teachDesc : it.desc));
    row.appendChild(main);

    var side = el('div', 'item-side');
    side.appendChild(el('span', 'item-count', '拥有 ' + count(id)));
    var b = button('使用', 'btn btn-primary item-use', function () { useItem(id, o); });
    b.disabled = count(id) <= 0;
    if (b.disabled) b.classList.add('disabled');
    side.appendChild(b);
    row.appendChild(side);
    return row;
  }

  function open(opts) {
    var o = opts || {};
    ensureSeeded();
    if (o.context === 'shop') return openShop(o);

    var allowed = Array.isArray(o.allowed) && o.allowed.length
      ? o.allowed.filter(function (id) { return !!CATALOG[id]; })
      : (o.context === 'teach' ? ['hint', 'solution'] : ['hint', 'eliminate', 'solution']);

    var box = el('div', 'item-modal');
    var head = el('div', 'item-modal-head');
    head.appendChild(el('span', 'item-coins', '学习币 ' + coins()));
    var shopLink = button('去道具商店 ›', 'btn btn-ghost item-shop-link', function () {
      openShop(o);
    });
    head.appendChild(shopLink);
    box.appendChild(head);

    if (!allowed.length) {
      box.appendChild(el('div', 'empty', '还没有可以用在这里的道具。'));
    }
    allowed.forEach(function (id) { box.appendChild(itemRow(id, o)); });

    var note = el('div', 'hint item-note', o.context === 'teach'
      ? '教学页可用：提示、看解析。用提示/看解析会按教学规则记录。'
      : '提示和排除两项会按“半掌握”记录答题；看解析按错题记录。');
    box.appendChild(note);

    App.openModal({
      title: o.title || '道具',
      content: box,
      actions: [{ label: '关闭' }]
    });
    return box;
  }

  function openShop(opts) {
    var o = opts || {};
    ensureSeeded();
    var box = el('div', 'item-modal item-shop');
    var head = el('div', 'item-modal-head');
    head.appendChild(el('span', 'item-coins', '学习币 ' + coins()));
    head.appendChild(el('span', 'hint', '无道具通关额外 +30'));
    box.appendChild(head);

    ORDER.forEach(function (id) {
      var it = CATALOG[id];
      var row = el('div', 'item-row item-shop-row');
      row.appendChild(el('span', 'item-icon' + (it.kind === 'aid' ? ' aid' : '') + (it.rarity === 'rare' ? ' rare' : ''), it.glyph));
      var main = el('div', 'item-main');
      var title = el('div', 'item-title');
      title.appendChild(el('span', 'item-name', it.name));
      title.appendChild(el('span', 'item-tag', KIND_TEXT[it.kind] || ''));
      main.appendChild(title);
      main.appendChild(el('div', 'item-desc', it.desc));
      row.appendChild(main);
      var side = el('div', 'item-side');
      side.appendChild(el('span', 'item-price', it.price + ' 币'));
      side.appendChild(el('span', 'item-count', '拥有 ' + count(id)));
      var b = button('购买', 'btn item-buy', function () {
        if (buy(id)) {
          App.closeModal();
          openShop(o);
        }
      });
      if (coins() < it.price) { b.disabled = true; b.classList.add('disabled'); }
      side.appendChild(b);
      row.appendChild(side);
      box.appendChild(row);
    });

    box.appendChild(el('div', 'hint item-note', '学习币来自无尽模式结算；道具只在无尽模式消耗，主线题目/教学用道具也计入“用过道具”。'));
    App.openModal({
      title: '道具商店',
      content: box,
      actions: [{ label: '关闭' }]
    });
    return box;
  }

  if (window.App) {
    App.on('answer', onAnswer);
    App.on('mistakeRemoved', onMistakeRemoved);
    if (App.addQuestionAction) {
      App.addQuestionAction({
        id: 'items', label: '道具', title: '使用道具（提示 / 排除 / 看解析）',
        onClick: function (q) {
          if (!q || !q.id) return;
          open({ context: 'question', qid: q.id });
        }
      });
    }
    var seedDone = false;
    var seedOnce = function () {
      if (seedDone) return;
      seedDone = true;
      try { ensureSeeded(); } catch (e) { console.warn('[Items] 初始道具发放失败', e); }
    };
    App.on('routeChanged', seedOnce);
    setTimeout(seedOnce, 0);
  }

  window.Items = {
    catalog: catalog,
    get: function (id) { return CATALOG[id] ? Object.assign({}, CATALOG[id]) : null; },
    count: count,
    coins: coins,
    add: add,
    addCoins: addCoins,
    consume: consume,
    buy: buy,
    open: open,
    openShop: openShop,
    ensureSeeded: ensureSeeded,
    hash: hash,
    pools: {
      normal: NORMAL_DROPS.slice(),
      rare: RARE_DROPS.slice(),
      aid: AID_DROPS.slice()
    }
  };
})();
