/* views/me.js — C0：我的（统计、入口、数据导入导出、设置、关于） */
(function () {
  'use strict';

  function el(tag, cls, text) {
    var n = document.createElement(tag);
    if (cls) n.className = cls;
    if (text !== undefined && text !== null) n.textContent = String(text);
    return n;
  }

  function listItem(label, value, onClick) {
    var b = el('button', 'list-item');
    b.appendChild(el('span', 'li-label', label));
    b.appendChild(el('span', 'li-value', value || '›'));
    b.addEventListener('click', onClick);
    return b;
  }

  function subjectRates(state) {
    var agg = {};
    Data.all().forEach(function (q) {
      var p = state.progress[q.id];
      if (!p || !p.attempts) return;
      var s = agg[q.subject] || (agg[q.subject] = { attempts: 0, correct: 0, done: 0 });
      s.attempts += p.attempts;
      s.correct += p.correct;
      s.done++;
    });
    return agg;
  }

  function weakKps(state, limit) {
    var list = [];
    Data.kps().forEach(function (kp) {
      var k = state.kp[kp.code];
      if (!k || !k.attempts) return;
      list.push({ code: kp.code, name: kp.name, mastery: k.mastery || 0, attempts: k.attempts });
    });
    list.sort(function (a, b) { return a.mastery - b.mastery; });
    return list.slice(0, limit);
  }

  function download(json) {
    var d = new Date();
    var name = 'railway-exam-backup-' + d.getFullYear() +
      String(d.getMonth() + 1).padStart(2, '0') + String(d.getDate()).padStart(2, '0') + '.json';
    var blob = new Blob([json], { type: 'application/json' });
    var url = URL.createObjectURL(blob);
    var a = document.createElement('a');
    a.href = url;
    a.download = name;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    setTimeout(function () { URL.revokeObjectURL(url); }, 1500);
    return name;
  }

  function pickFile() {
    return new Promise(function (resolve, reject) {
      var input = document.createElement('input');
      input.type = 'file';
      input.accept = 'application/json,.json';
      input.addEventListener('change', function () {
        var f = input.files && input.files[0];
        if (!f) { reject(new Error('没有选择文件')); return; }
        var fr = new FileReader();
        fr.onerror = function () { reject(new Error('文件读取失败')); };
        fr.onload = function () { resolve(String(fr.result)); };
        fr.readAsText(f, 'utf-8');
      });
      input.click();
    });
  }

  function render(root) {
    var state = Store.get();
    var t = { attempts: 0, correct: 0, done: 0, wrong: 0 };
    Object.keys(state.progress).forEach(function (qid) {
      var p = state.progress[qid];
      if (!p) return;
      t.attempts += p.attempts || 0;
      t.correct += p.correct || 0;
      if ((p.attempts || 0) > 0) t.done++;
    });
    Object.keys(state.mistakes).forEach(function (qid) {
      var m = state.mistakes[qid];
      if (m && m.removedAt === null) t.wrong++;
    });

    var stats = Data.stats();
    var rate = t.attempts ? Math.round(t.correct / t.attempts * 100) + '%' : '—';
    var auth = window.Auth && window.Auth.user ? window.Auth.user() : null;

    root.innerHTML = '';
    var view = el('div', 'view');
    root.appendChild(view);

    /* 概览 */
    var card = el('div', 'card');
    card.appendChild(el('div', 'card-title', '学习数据'));
    var grid = el('div', 'stat-grid');
    [
      [t.done + ' / ' + stats.total, '已作答 / 总题数'],
      [rate, '独立正确率'],
      [String(t.wrong), '错题本待清'],
      [String(stats.answerable), '可计分题']
    ].forEach(function (pair) {
      var d = el('div', 'stat');
      d.appendChild(el('span', 'stat-num', pair[0]));
      d.appendChild(el('span', 'stat-label', pair[1]));
      grid.appendChild(d);
    });
    card.appendChild(grid);
    view.appendChild(card);

    /* 各科目正确率 */
    var subjCard = el('div', 'card');
    subjCard.appendChild(el('div', 'card-title', '各科目正确率'));
    var agg = subjectRates(state);
    var subjects = Data.subjects();
    var hasAny = subjects.some(function (s) { return agg[s]; });
    if (!hasAny) {
      subjCard.appendChild(el('div', 'empty', '还没有作答记录，先去题库做几题吧。'));
    } else {
      subjects.forEach(function (s) {
        var a = agg[s];
        var rowEl = el('div', 'row');
        rowEl.style.marginBottom = '8px';
        var name = el('span', 'muted', s);
        name.style.flex = 'none';
        name.style.width = '76px';
        name.style.fontSize = 'calc(13px * var(--fs, 1))';
        var bar = el('div', 'progress');
        bar.style.flex = '1';
        var fill = el('span');
        var pct = a ? Math.round(a.correct / a.attempts * 100) : 0;
        fill.style.width = (a ? pct : 0) + '%';
        bar.appendChild(fill);
        var val = el('span', 'muted', a ? pct + '% (' + a.done + ')' : '—');
        val.style.flex = 'none';
        val.style.width = '78px';
        val.style.textAlign = 'right';
        val.style.fontSize = 'calc(12px * var(--fs, 1))';
        rowEl.appendChild(name);
        rowEl.appendChild(bar);
        rowEl.appendChild(val);
        subjCard.appendChild(rowEl);
      });
    }
    view.appendChild(subjCard);

    /* 薄弱 KP */
    var weakCard = el('div', 'card');
    weakCard.appendChild(el('div', 'card-title', '薄弱知识点 Top 5'));
    var weak = weakKps(state, 5);
    if (!weak.length) {
      weakCard.appendChild(el('div', 'empty', '作答几题后，这里会列出掌握度最低的知识点。'));
    } else {
      weak.forEach(function (w) {
        var b = el('button', 'list-item');
        b.appendChild(el('span', 'li-label', w.name));
        var badge = el('span', 'li-value');
        badge.textContent = Math.round(w.mastery * 100) + '% · ' + w.attempts + ' 次';
        b.appendChild(badge);
        b.addEventListener('click', function () { App.navigate('kpDetail', { code: w.code }); });
        weakCard.appendChild(b);
      });
    }
    view.appendChild(weakCard);

    /* 入口 */
    var entry = el('div', 'card');
    entry.appendChild(el('div', 'card-title', '功能入口'));
    entry.appendChild(listItem('错题本', t.wrong + ' 题待清', function () { App.navigate('mistakes'); }));
    entry.appendChild(listItem('考试记录', '', function () { window.location.href = 'exam-records.html'; }));
    entry.appendChild(listItem('荣誉与称号', '', function () { App.navigate('honor'); }));
    entry.appendChild(listItem('无尽模式', '', function () { App.navigate('run'); }));
    entry.appendChild(listItem('30 天计划', '', function () { App.navigate('plan'); }));
    view.appendChild(entry);

    /* 报错记录 */
    var repCard = el('div', 'card');
    var reports = Store.getReports();
    repCard.appendChild(el('div', 'card-title', '报错记录（' + reports.length + '）'));
    if (!reports.length) {
      repCard.appendChild(el('div', 'empty', '暂无报错。在题目页点“报错”即可提交问题。'));
    } else {
      reports.slice(0, 8).forEach(function (r) {
        var rowEl = el('div', 'row');
        rowEl.style.padding = '6px 0';
        rowEl.appendChild(el('span', 'badge', r.qid));
        var msg = el('span', 'muted', r.message || '（未填写）');
        msg.style.flex = '1';
        msg.style.overflow = 'hidden';
        msg.style.textOverflow = 'ellipsis';
        msg.style.whiteSpace = 'nowrap';
        rowEl.appendChild(msg);
        rowEl.appendChild(el('span', 'badge ' + (r.synced ? 'ok' : 'mute'), r.synced ? '已同步' : '待同步'));
        repCard.appendChild(rowEl);
      });
      if (reports.length > 8) repCard.appendChild(el('div', 'hint', '仅显示最近 8 条。'));
    }
    view.appendChild(repCard);

    /* 数据 */
    var dataCard = el('div', 'card');
    dataCard.appendChild(el('div', 'card-title', '数据备份'));
    var expBtn = el('button', 'btn btn-block', '导出 JSON 备份');
    expBtn.addEventListener('click', function () {
      try {
        var name = download(Store.exportState());
        App.toast('已导出 ' + name, 'ok');
      } catch (e) {
        App.toast('导出失败：' + e.message, 'err');
      }
    });
    dataCard.appendChild(expBtn);

    var impBtn = el('button', 'btn btn-block', '导入 JSON 备份');
    impBtn.style.marginTop = '8px';
    impBtn.addEventListener('click', function () {
      pickFile().then(function (text) {
        return App.confirm('导入会覆盖当前进度，确定继续吗？建议先导出备份。').then(function (ok) {
          if (!ok) return null;
          Store.importState(text);
          App.toast('导入成功', 'ok');
          render(root);
        });
      }).catch(function (e) {
        if (e && e.message) App.toast(e.message, 'err');
      });
    });
    dataCard.appendChild(impBtn);

    var resetBtn = el('button', 'btn btn-danger btn-block', '清空本地进度');
    resetBtn.style.marginTop = '8px';
    resetBtn.addEventListener('click', function () {
      App.confirm('确定清空所有作答记录、错题本和打卡？此操作不可撤销。').then(function (ok) {
        if (!ok) return;
        var backup = Store.exportState();
        Store.reset();
        App.toast('已清空；如需找回可立即导入刚才的自动备份', 'info');
        try { download(backup); } catch (e) {}
        render(root);
      });
    });
    dataCard.appendChild(resetBtn);
    view.appendChild(dataCard);

    /* 设置 */
    var setCard = el('div', 'card');
    setCard.appendChild(el('div', 'card-title', '设置'));

    var targetField = el('label', 'field');
    targetField.appendChild(el('span', 'field-label', '每日题量目标'));
    var targetInput = document.createElement('input');
    targetInput.type = 'number';
    targetInput.min = '5';
    targetInput.max = '100';
    targetInput.value = state.settings.dailyTarget;
    targetInput.addEventListener('change', function () {
      var v = Math.max(5, Math.min(100, Number(targetInput.value) || 20));
      Store.update(function (s) { s.settings.dailyTarget = v; });
      targetInput.value = v;
      App.toast('每日目标已设为 ' + v + ' 题', 'ok');
    });
    targetField.appendChild(targetInput);
    setCard.appendChild(targetField);

    var expRow = el('div', 'switch-row');
    expRow.appendChild(el('span', '', '答题后显示解析'));
    var expSwitch = el('button', 'switch');
    expSwitch.setAttribute('aria-checked', String(!!state.settings.showExplanation));
    expSwitch.addEventListener('click', function () {
      var next = !(window.Store.get().settings.showExplanation);
      Store.update(function (s) { s.settings.showExplanation = next; });
      expSwitch.setAttribute('aria-checked', String(next));
    });
    expRow.appendChild(expSwitch);
    setCard.appendChild(expRow);

    var themeRow = el('div', 'switch-row');
    themeRow.appendChild(el('span', '', '深色主题'));
    var themeSwitch = el('button', 'switch');
    themeSwitch.setAttribute('aria-checked', String(state.settings.theme === 'dark'));
    themeSwitch.addEventListener('click', function () {
      var next = Store.get().settings.theme === 'dark' ? 'light' : 'dark';
      Store.update(function (s) { s.settings.theme = next; });
      themeSwitch.setAttribute('aria-checked', String(next === 'dark'));
    });
    themeRow.appendChild(themeSwitch);
    setCard.appendChild(themeRow);
    view.appendChild(setCard);

    /* AI 追问（本机直连，无服务器） */
    var AI_LIST = [
      { id: 'deepseek', name: 'DeepSeek', model: 'deepseek-flash', note: '按量计费' }
    ];
    var AI_KEY_PREFIX = 'railway.ai.key.';
    var AI_PROV_STORE = 'railway.ai.provider';
    var AI_MODE_STORE = 'railway.ai.mode';
    var AI_MODES = [
      { id: 'fast', label: '快速 · 便宜', model: 'deepseek-flash', note: '约 0.2~0.4 分/次' },
      { id: 'deep', label: '深度 · 更强', model: 'deepseek-v4-pro', note: '约 0.8~1.6 分/次' }
    ];
    function readAiMode() {
      try { return localStorage.getItem(AI_MODE_STORE) === 'deep' ? 'deep' : 'fast'; } catch (e) { return 'fast'; }
    }

    var aiProv = 'deepseek';
    try {
      var savedProv = localStorage.getItem(AI_PROV_STORE);
      AI_LIST.forEach(function (p) { if (p.id === savedProv) aiProv = p.id; });
    } catch (e) { /* 本机存储不可用时用默认值 */ }

    function readAiKey(id) {
      try { return localStorage.getItem(AI_KEY_PREFIX + id) || ''; } catch (e) { return ''; }
    }

    var aiCard = el('div', 'card');
    aiCard.appendChild(el('div', 'card-title', 'AI 追问'));

    var chipRow = el('div', 'ai-providers');
    var keyLabel = el('span', 'field-label', '');
    var keyInput = document.createElement('input');
    keyInput.type = 'password';
    keyInput.autocomplete = 'off';
    keyInput.spellcheck = false;
    keyInput.placeholder = '粘贴 API Key';

    var modeRow = el('div', 'ai-providers');
    var modeHint = el('div', 'hint', '');
    function paintModes() {
      var mode = readAiMode();
      modeRow.innerHTML = '';
      AI_MODES.forEach(function (m) {
        var b = el('button', 'ai-provider' + (m.id === mode ? ' active' : ''), m.label);
        b.addEventListener('click', function () {
          try { localStorage.setItem(AI_MODE_STORE, m.id); } catch (e) {}
          paintModes();
          paintAi();
          App.toast(m.id === 'deep' ? '已切换：深度模型（更会讲，也更贵）' : '已切换：快速模型', 'ok');
        });
        modeRow.appendChild(b);
      });
      var cur = AI_MODES.filter(function (m) { return m.id === mode; })[0];
      modeHint.textContent = '当前 ' + cur.model + ' · ' + cur.note;
    }

    function paintAi() {
      chipRow.innerHTML = '';
      AI_LIST.forEach(function (p) {
        var b = el('button', 'ai-provider' + (p.id === aiProv ? ' active' : ''), p.name + ' · ' + p.note);
        b.addEventListener('click', function () {
          aiProv = p.id;
          try { localStorage.setItem(AI_PROV_STORE, p.id); } catch (e) {}
          paintAi();
        });
        chipRow.appendChild(b);
      });
      var cur = AI_LIST.filter(function (p) { return p.id === aiProv; })[0];
      keyLabel.textContent = '钥匙 · ' + cur.name;
      keyInput.value = readAiKey(aiProv);
    }
    paintAi();
    paintModes();

    aiCard.appendChild(chipRow);
    aiCard.appendChild(el('div', 'field-label', '模型档位'));
    aiCard.appendChild(modeRow);
    aiCard.appendChild(modeHint);
    var keyField = el('label', 'field');
    keyField.appendChild(keyLabel);
    keyField.appendChild(keyInput);
    aiCard.appendChild(keyField);

    var saveKeyBtn = el('button', 'btn btn-block', '保存钥匙');
    saveKeyBtn.addEventListener('click', function () {
      var raw = String(keyInput.value || '').trim();
      try {
        if (raw) localStorage.setItem(AI_KEY_PREFIX + aiProv, raw);
        else localStorage.removeItem(AI_KEY_PREFIX + aiProv);
      } catch (e) {
        App.toast('保存失败：本机存储不可用', 'err');
        return;
      }
      App.toast(raw ? '已保存到本机' : '已清除', 'ok');
    });
    aiCard.appendChild(saveKeyBtn);
    aiCard.appendChild(el('div', 'hint', '钥匙只存在这台手机上，不上传、不进备份文件。深度模型讲得更细，但输出价格约为快速模型的 3.4 倍。'));
    view.appendChild(aiCard);

    /* 字体大小：只放大文字，按钮和间距不动 */
    var fsCard = el('div', 'card');
    fsCard.appendChild(el('div', 'card-title', '字体大小'));
    fsCard.appendChild(el('div', 'hint', '只放大题干、选项、解析这些文字，按钮和间距不变。中档是小的 1.5 倍，大档是中的 1.5 倍（即小的 2.25 倍）。'));

    var FS_STORE = 'railway.ui.fs';
    function readFs() {
      try { return localStorage.getItem(FS_STORE) || 'sm'; } catch (e) { return 'sm'; }
    }

    var seg = el('div', 'fs-seg');
    var FS_OPTS = [['sm', '小'], ['md', '中'], ['lg', '大']];
    FS_OPTS.forEach(function (pair) {
      var b = el('button', 'fs-seg-btn', pair[1]);
      b.setAttribute('data-v', pair[0]);
      if (pair[0] === readFs()) b.className = 'fs-seg-btn on';
      b.addEventListener('click', function () {
        try { localStorage.setItem(FS_STORE, pair[0]); } catch (e) {}
        document.documentElement.setAttribute('data-fs', pair[0]);
        Array.prototype.forEach.call(seg.children, function (x) {
          x.className = 'fs-seg-btn' + (x.getAttribute('data-v') === pair[0] ? ' on' : '');
        });
        App.toast('字号已切换', 'ok');
      });
      seg.appendChild(b);
    });
    fsCard.appendChild(seg);
    fsCard.appendChild(el('div', 'hint', '切换后立即生效，下次打开也会记住。'));
    view.appendChild(fsCard);

    /* 关于 */
    var about = el('div', 'card');
    about.appendChild(el('div', 'card-title', '关于'));

    /* 版本号取自 sw.js（构建时写入），比写死的 App.version 准；
       旁边给「检查更新」，用来解决"已经发布了但手机上还是旧版" */
    var verLine = el('div', 'muted', '版本 ' + App.version);
    about.appendChild(verLine);
    try {
      fetch('sw.js', { cache: 'no-store' }).then(function (r) { return r.text(); }).then(function (t) {
        var m = /VERSION = '([^']+)'/.exec(t);
        if (m) verLine.textContent = '版本 ' + m[1];
      }).catch(function () {});
    } catch (e) {}

    var updBtn = el('button', 'btn btn-ghost', '检查更新');
    updBtn.style.marginTop = '8px';
    updBtn.addEventListener('click', function () {
      updBtn.textContent = '正在更新…';
      var done = function () { window.location.reload(); };
      if (!window.caches || !caches.keys) { done(); return; }
      caches.keys().then(function (keys) {
        return Promise.all(keys.map(function (k) { return caches.delete(k); }));
      }).then(function () {
        if (navigator.serviceWorker && navigator.serviceWorker.getRegistrations) {
          return navigator.serviceWorker.getRegistrations();
        }
        return [];
      }).then(function (regs) {
        return Promise.all((regs || []).map(function (r) { return r.unregister(); }));
      }).then(done).catch(done);
    });
    about.appendChild(updBtn);

    about.appendChild(el('div', 'muted', '数据来源：真题一 ' + (stats.bySource.exam1 || 0) + ' 题 + 真题二 ' + (stats.bySource.exam2 || 0) + ' 题 + 开源真题库 ' + (stats.bySource.exam4 || 0) + ' 题，共 ' + stats.total + ' 题；' + Data.kps().length + ' 个知识点。'));
    about.appendChild(el('div', 'hint', '免责声明：题目答案与解析经独立复核，仍可能有误；标“存疑”的题不计分。AI 助手只作学习参考，一切以题目解析为准。'));
    view.appendChild(about);
  }

  App.registerView('me', { render: render });
})();
