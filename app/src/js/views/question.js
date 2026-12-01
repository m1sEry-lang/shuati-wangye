/* views/question.js — C1：题目作答页（判分 / 存疑只读 / 材料 / 图片 / 报错 / 道具钩子） */
(function () {
  'use strict';

  var SS_LIST = 'bank:list';
  var LETTERS = ['A', 'B', 'C', 'D', 'E', 'F'];
  /* 题目来源角标：exam1/2/3 是真题，bank 是自建题库，bank-extra 是补题时自编的 */
  var SOURCE_BADGE = { exam1: '真题', exam2: '真题', exam3: '真题', exam4: '真题', exam5: '模拟', bank: '题库', 'bank-extra': '自编' };

  var ctx = null;
  var offTopbar = null;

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

  function clear(host) { if (host) host.innerHTML = ''; }

  /* ---------- 小工具 ---------- */

  function lettersOf(s) {
    return String(s === undefined || s === null ? '' : s)
      .toUpperCase().replace(/[^A-Z]/g, '').split('').sort().join('');
  }

  function normText(s) {
    return String(s === undefined || s === null ? '' : s)
      .replace(/　/g, ' ').trim().toLowerCase().replace(/\s+/g, '');
  }

  function isSuspect(q) { return Data.isSuspect(q); }

  function progressOf(qid) {
    var s = Store.get();
    return s && s.progress[qid] ? s.progress[qid] : null;
  }

  function inMistakes(qid) {
    var s = Store.get();
    var m = s && s.mistakes ? s.mistakes[qid] : null;
    return !!(m && m.removedAt === null);
  }

  var STATUS_TEXT = {
    new: '未做', learning: '进行中', wrong: '错题', half: '半掌握', mastered: '已掌握'
  };
  var STATUS_CLS = {
    new: 'badge mute', learning: 'badge mute', wrong: 'badge bad',
    half: 'badge warn', mastered: 'badge ok'
  };

  function navIds() {
    try {
      var raw = window.sessionStorage.getItem(SS_LIST);
      if (raw) {
        var o = JSON.parse(raw);
        if (o && Array.isArray(o.ids) && o.ids.length) return o.ids;
      }
    } catch (e) { /* 回退到全量顺序 */ }
    return Data.all().map(function (q) { return q.id; });
  }

  /* ---------- 材料（保留换行 + 简单 Markdown 表格） ---------- */

  function isTableLine(line) {
    return /^\s*\|.*\|\s*$/.test(line);
  }

  function isSeparator(cells) {
    return cells.length > 0 && cells.every(function (c) { return /^:?-{2,}:?$/.test(c.replace(/\s/g, '')); });
  }

  function tableFromLines(lines) {
    var table = el('table', 'bank-table');
    lines.forEach(function (line, ri) {
      var cells = line.trim().replace(/^\|/, '').replace(/\|$/, '').split('|').map(function (c) {
        return c.trim();
      });
      if (isSeparator(cells)) return;
      var tr = el('tr');
      cells.forEach(function (c) {
        var cell = el(ri === 0 ? 'th' : 'td', null, c);
        tr.appendChild(cell);
      });
      table.appendChild(tr);
    });
    return table.childElementCount ? table : null;
  }

  function renderMaterial(host, q) {
    var text = String(q.material || '');
    var lines = text.split('\n');
    if (q.material_title) host.appendChild(el('div', 'q-material-title', q.material_title));
    var para = [];
    var tbl = [];
    function flushPara() {
      if (!para.length) return;
      host.appendChild(el('p', 'q-material-p', para.join('\n')));
      para = [];
    }
    function flushTable() {
      if (!tbl.length) return;
      var t = tableFromLines(tbl);
      if (t) {
        var wrap = el('div', 'q-table-wrap');
        wrap.appendChild(t);
        host.appendChild(wrap);
      }
      tbl = [];
    }
    lines.forEach(function (line) {
      if (isTableLine(line)) { flushPara(); tbl.push(line); }
      else { flushTable(); if (line.trim() === '' && para.length) para.push(''); else if (line.trim() !== '') para.push(line); }
    });
    flushPara();
    flushTable();

    if (text.length > 260 || lines.length > 8) {
      host.classList.add('q-collapsed');
      var toggle = button('展开材料', 'btn btn-ghost q-material-toggle', function () {
        var collapsed = host.classList.toggle('q-collapsed');
        toggle.textContent = collapsed ? '展开材料' : '收起材料';
      });
      host.parentNode.insertBefore(toggle, host.nextSibling);
    }

    /* 材料图：资料分析的数据图表。这类题的材料在原始库里是 <img>，
       导入时只取了文字，图表丢失后题目无法作答，已从源库补回。 */
    (q.material_images || []).forEach(function (src) {
      if (!src) return;
      var wrap = el('div', 'q-material-img');
      renderImage(wrap, src);
      host.appendChild(wrap);
    });
  }

  /* ---------- 图片 ---------- */

  function renderImage(host, src, cls) {
    /* 有 7 道题的 option_images 是部分空串（导入时丢的），空 src 会渲染成破图 */
    if (!src) return;
    var img = el('img', cls || 'q-img');
    img.loading = 'lazy';
    img.alt = '题目图片';
    img.src = src;
    img.addEventListener('error', function () {
      img.classList.add('q-img-broken');
      img.title = '图片加载失败：' + src;
    });
    img.addEventListener('click', function () {
      var big = el('img', 'q-zoom');
      big.src = src;
      big.alt = '题目图片放大';
      App.openModal({ title: '图片（点击空白处关闭）', content: big });
    });
    host.appendChild(img);
  }

  /* ---------- 质量提示 ---------- */

  function renderNotices(host, q) {
    clear(host);
    var suspect = isSuspect(q);
    if (suspect) {
      var parts = [];
      if (q.defects && q.defects.length) parts.push(q.defects.join('；'));
      else if (q.confidence === 'low') parts.push('低置信题，待人工核对');
      else if (Data.isChoice(q) && q.answer_letters === '') parts.push('四个选项均无正确答案');
      var bar = el('div', 'notice warn q-notice');
      bar.textContent = '质检存疑：' + parts.join('；') + '；本题暂不计分，答案/解析仅供参考';
      host.appendChild(bar);
      return;
    }
    if (q.confidence === 'low') {
      host.appendChild(el('div', 'notice warn q-notice', '低置信题，待人工核对'));
    } else if (q.defects && q.defects.length) {
      host.appendChild(el('div', 'notice warn q-notice', '本题存疑：' + q.defects.join('；') + '（答案仍以解析为准）'));
    }
  }

  /* ---------- 选项区 ---------- */

  function optionLetters(q) {
    var count = q.options.length || (q.option_images && q.option_images.length) || 0;
    if (!count && q.type !== 'fill' && q.answer_letters) return LETTERS.slice(0, 4);
    var out = [];
    for (var i = 0; i < count; i++) out.push(LETTERS[i] || String(i + 1));
    return out;
  }

  function isLetterOnlyChoice(q) {
    return q.options.length === 0 && q.images.length > 0 && !!q.answer_letters;
  }

  function buildOptionGrid(q, host) {
    var grid = el('div', 'q-opts' + (q.type === 'multi' ? ' q-opts-multi' : ''));
    var letters = isLetterOnlyChoice(q) ? LETTERS.slice(0, 4) : optionLetters(q);
    var hasImages = !!q.option_images.length;
    if (hasImages) grid.classList.add('q-opts-fig');

    var items = [];
    letters.forEach(function (letter, i) {
      var opt = el('button', 'q-opt');
      opt.type = 'button';
      opt.dataset.letter = letter;
      opt.appendChild(el('span', 'q-opt-letter', letter));
      var body = el('span', 'q-opt-body');
      var imgSrc = hasImages ? q.option_images[i] : null;
      var text = q.options[i] == null ? '' : String(q.options[i]);
      if (imgSrc) renderImage(body, imgSrc, 'q-opt-img');
      if (text && normText(text) !== normText(letter)) body.appendChild(el('span', 'q-opt-text', text));
      opt.appendChild(body);
      if (q.type === 'multi') opt.setAttribute('aria-pressed', 'false');
      grid.appendChild(opt);
      items.push({ letter: letter, node: opt, disabled: false, eliminated: false });
    });

    if (q.options.length === 0 && q.images.length > 0) {
      grid.appendChild(el('div', 'hint q-letter-hint', '选项在图内，请选对应字母'));
    }
    if (q.type === 'multi') {
      grid.insertBefore(el('div', 'hint q-multi-hint', '多选题：选出全部正确项后提交'), grid.firstChild);
    }
    host.appendChild(grid);
    return items;
  }

  /* ---------- 渲染主视图 ---------- */

  function buildView(root, q, index, ids) {
    var suspect = isSuspect(q);
    var view = el('div', 'view q-view');

    /* 头部：返回 / 题号 / 状态 */
    var head = el('div', 'card q-head');
    var back = button('‹ 返回题库', 'btn btn-ghost q-back', function () { App.navigate('bank'); });
    head.appendChild(back);
    var pos = el('div', 'q-pos');
    pos.textContent = index >= 0 ? ('第 ' + (index + 1) + ' / ' + ids.length + ' 题') : '题号 ' + q.id;
    head.appendChild(pos);
    var status = Data.statusOf(q);
    var badge = el('span', STATUS_CLS[status] || 'badge mute', STATUS_TEXT[status] || status);
    head.appendChild(badge);
    view.appendChild(head);

    /* 质量提示 */
    var noticeHost = el('div', 'q-notice-host');
    view.appendChild(noticeHost);
    renderNotices(noticeHost, q);

    /* 题干卡片 */
    var stemCard = el('div', 'card q-stem-card');
    var meta = el('div', 'q-meta');
    meta.appendChild(el('span', 'badge', SOURCE_BADGE[q.source] || '真题'));
    meta.appendChild(el('span', 'badge mute', q.subject || '未分类'));
    if (q.kp_name || q.kp) meta.appendChild(el('span', 'badge mute', (q.kp ? q.kp + ' ' : '') + (q.kp_name || '')));
    var stars = '';
    for (var s = 1; s <= 5; s++) stars += s <= q.difficulty ? '★' : '☆';
    meta.appendChild(el('span', 'q-stars', stars));
    meta.appendChild(el('span', 'badge mute', q.type === 'multi' ? '多选' : q.type === 'fill' ? '填空' : '单选'));
    stemCard.appendChild(meta);

    if (q.material) {
      var mat = el('div', 'q-material');
      stemCard.appendChild(mat);
      renderMaterial(mat, q);
    }

    stemCard.appendChild(el('div', 'q-stem', q.stem));
    if (q.images.length) {
      var imgs = el('div', 'q-imgs');
      q.images.forEach(function (src) { renderImage(imgs, src); });
      stemCard.appendChild(imgs);
    }
    view.appendChild(stemCard);

    /* 题目附加按钮槽（C6 的“问 AI”等） */
    var actionsSlot = el('div', '');
    actionsSlot.id = 'question-actions';
    actionsSlot.className = 'q-actions-slot';
    view.appendChild(actionsSlot);

    /* 作答区 */
    var ansCard = el('div', 'card q-answer-card');
    var answerHost = el('div', 'q-answer-host');
    ansCard.appendChild(answerHost);

    var fillInput = null;
    if (q.type === 'fill') {
      var field = el('div', 'field q-fill-field');
      field.appendChild(el('label', 'field-label', '把你的答案填进去'));
      fillInput = el('input', 'q-fill');
      fillInput.type = 'text';
      fillInput.placeholder = '数值或表达式，回车提交';
      fillInput.setAttribute('aria-label', '填空题作答');
      if (suspect) fillInput.disabled = true;
      field.appendChild(fillInput);
      answerHost.appendChild(field);
    } else {
      ctx.items = buildOptionGrid(q, answerHost);
      if (suspect) ctx.items.forEach(function (it) { it.node.disabled = true; it.node.classList.add('disabled'); });
    }

    var row = el('div', 'row q-submit-row');
    var submitBtn = suspect ? null : button('提交', 'btn btn-primary q-submit', onSubmit);
    var viewSolBtn = button(suspect ? '查看参考答案' : '查看解析',
      'btn btn-ghost q-view-solution', suspect ? onReference : onShowSolution);
    if (submitBtn) row.appendChild(submitBtn);
    row.appendChild(viewSolBtn);
    ansCard.appendChild(row);

    var hintHost = el('div', 'q-hint-host');
    ansCard.appendChild(hintHost);

    var resultHost = el('div', 'q-result-host');
    ansCard.appendChild(resultHost);
    view.appendChild(ansCard);

    /* 上一题 / 下一题 */
    var nav = el('div', 'row-between q-nav');
    var prevIdx = index > 0 ? ids[index - 1] : null;
    var nextIdx = index >= 0 && index < ids.length - 1 ? ids[index + 1] : null;
    var prevBtn = button('上一题', 'btn q-prev', function () {
      if (prevIdx) App.navigate('question', { id: prevIdx });
    });
    var nextBtn = button('下一题', 'btn btn-primary q-next', function () {
      var target = nextIdx || null;
      if (!target) {
        var all = Data.all();
        for (var i = 0; i < all.length; i++) {
          if (all[i].id === q.id && i + 1 < all.length) { target = all[i + 1].id; break; }
        }
      }
      if (target) App.navigate('question', { id: target });
      else App.toast('已经是最后一题了', 'info');
    });
    if (!prevIdx) { prevBtn.disabled = true; prevBtn.classList.add('disabled'); }
    nav.appendChild(prevBtn);
    nav.appendChild(nextBtn);
    view.appendChild(nav);

    root.appendChild(view);

    ctx.q = q;
    ctx.suspect = suspect;
    ctx.fillInput = fillInput;
    ctx.submitBtn = submitBtn;
    ctx.viewSolBtn = viewSolBtn;
    ctx.hintHost = hintHost;
    ctx.resultHost = resultHost;
    ctx.answerHost = answerHost;
    ctx.noticeHost = noticeHost;
    ctx.statusBadge = badge;
    ctx.index = index;
    ctx.ids = ids;

    if (fillInput) {
      fillInput.addEventListener('keydown', function (e) {
        if (e.key === 'Enter') { e.preventDefault(); onSubmit(); }
      });
    }

    ctx.items && ctx.items.forEach(function (it) {
      it.node.addEventListener('click', function () {
        if (ctx.submitted || ctx.suspect || it.disabled) return;
        if (q.type === 'multi') {
          var on = it.node.classList.toggle('selected');
          it.node.setAttribute('aria-pressed', on ? 'true' : 'false');
        } else {
          ctx.items.forEach(function (o) { o.node.classList.remove('selected'); o.node.setAttribute('aria-pressed', 'false'); });
          it.node.classList.add('selected');
        }
      });
    });

    /* 附加按钮区 */
    renderQuestionActions(actionsSlot, q);

    /* 刷新后恢复已答状态（不自动展开解析） */
    var p = progressOf(q.id);
    if (p && p.attempts > 0) {
      var label = { correct: '答对', wrong: '答错', skip: '跳过', solution: '看过解析' }[p.lastResult] || p.lastResult;
      ansCard.insertBefore(el('div', 'hint q-last',
        '上次作答：' + label + '（共 ' + p.attempts + ' 次尝试）'), answerHost);
    }
  }

  function renderQuestionActions(host, q) {
    clear(host);
    var acts = App.getQuestionActions ? App.getQuestionActions() : [];
    if (!acts.length) {
      host.classList.add('hidden');
      return;
    }
    host.classList.remove('hidden');
    acts.forEach(function (a) {
      var b = button(a.label || '附加', 'btn btn-ghost q-extra');
      if (a.id) b.dataset.actionId = a.id;
      if (a.title) b.title = a.title;
      b.addEventListener('click', function () {
        try { if (a.onClick) a.onClick(q); } catch (e) { console.warn('[question] 附加按钮出错', e); }
      });
      host.appendChild(b);
    });
  }

  /* ---------- 作答 ---------- */

  function selectedLetters() {
    if (!ctx.items) return '';
    return ctx.items.filter(function (it) { return it.node.classList.contains('selected'); })
      .map(function (it) { return it.letter; }).sort().join('');
  }

  function grade(q, picked) {
    if (q.type === 'fill') {
      var val = normText(picked);
      if (!val) return { correct: false, empty: true };
      var ans = String(q.answer == null ? '' : q.answer);
      var right = val === normText(ans);
      if (!right && ans.indexOf('/') >= 0) {
        /* 含 / 的答案按原字符串比较，不做等价化简 */
        right = String(picked).replace(/　/g, ' ').trim() === ans.trim();
      }
      return { correct: right };
    }
    if (!picked) return { correct: false, empty: true };
    return { correct: lettersOf(picked) === lettersOf(q.answer_letters) };
  }

  function correctLabel(q) {
    if (q.type === 'fill') return String(q.answer == null ? '' : q.answer);
    var raw = String(q.answer == null ? '' : q.answer).trim();
    var l = q.answer_letters || lettersOf(raw);
    if (!l) return raw || '—';
    if (raw && normText(raw) !== normText(l)) return l + '（原卷写作 ' + raw + '）';
    return l;
  }

  function record(correct, picked, extra) {
    var o = {
      correct: correct,
      selected: picked,
      elapsedMs: Math.max(0, Date.now() - ctx.enteredAt),
      source: 'bank',
      hintLevel: 0,
      hintTotal: 0,
      viewedSolution: !!(extra && extra.viewedSolution),
      skipped: !!(extra && extra.skipped),
      penalty: ctx.assisted ? 'half' : 'none'
    };
    if (extra) Object.keys(extra).forEach(function (k) { if (k !== 'note') o[k] = extra[k]; });
    return Store.recordAnswer(ctx.q.id, o);
  }

  function onSubmit() {
    if (!ctx || ctx.suspect) return;
    if (ctx.busy) return;
    var q = ctx.q;
    var picked = q.type === 'fill' ? ctx.fillInput.value : selectedLetters(q);
    var g = grade(q, picked);
    if (g.empty) {
      App.toast(q.type === 'fill' ? '先填一个答案' : '先选一个选项', 'err');
      return;
    }
    ctx.busy = true;
    ctx.submitBtn.disabled = true;
    ctx.submitBtn.classList.add('disabled');
    var res = record(g.correct, picked);
    ctx.submitted = true;
    ctx.busy = false;
    lockOptions();
    showResult(g.correct, picked, res);
    if (res && res.removedMistake) App.toast('错题本里的这题连对 3 次，移出了', 'ok');
    else if (ctx.assisted && g.correct) App.toast('答案正确，但用了辅助，按半掌握记录', 'info');
    else App.toast(g.correct ? '答对了' : '答错了，看解析再试一次', g.correct ? 'ok' : 'err');
  }

  function lockOptions() {
    if (!ctx.items) return;
    ctx.items.forEach(function (it) {
      it.node.classList.add('locked');
      var isRight = lettersOf(ctx.q.answer_letters).indexOf(it.letter) >= 0;
      if (it.node.classList.contains('selected')) it.node.classList.add(isRight ? 'right' : 'wrong');
      else if (isRight) it.node.classList.add('should');
    });
  }

  function onShowSolution() {
    var q = ctx.q;
    if (ctx.submitted || ctx.viewed) {
      ctx.resultHost.classList.remove('hidden');
      return;
    }
    App.confirm('看解析会按错题记录，确定吗？').then(function (ok) {
      if (!ok || !ctx) return;
      ctx.viewed = true;
      ctx.submitted = true;
      lockOptions();
      var res = record(false, '', { viewedSolution: true });
      showResult(false, '', res, true);
      App.toast('已按“看过解析”记入错题本', 'info');
    });
  }

  function onReference() {
    /* 存疑题：只读参考，不调用 recordAnswer */
    ctx.viewed = true;
    showResult(null, '', null, false, true);
  }

  function showResult(correct, picked, res, viewedSolution, referenceOnly) {
    clear(ctx.resultHost);
    var q = ctx.q;
    var box = el('div', 'q-result');
    if (referenceOnly) box.classList.add('ref');
    else box.classList.add(correct ? 'ok' : 'bad');

    var head = el('div', 'q-result-head');
    if (referenceOnly) head.textContent = '参考答案（存疑题，不计分）';
    else if (viewedSolution) head.textContent = '已按“看过解析”记录';
    else head.textContent = correct ? '答对了' : '答错了';
    box.appendChild(head);

    box.appendChild(el('div', 'q-answer-line', '正确答案：' + (correctLabel(q) || '—')));
    if (picked && q.type !== 'fill') box.appendChild(el('div', 'q-answer-line muted', '你选的：' + picked));
    if (res && res.effectivePenalty === 'half' && correct) {
      box.appendChild(el('div', 'hint', '答案正确，但用了辅助，按半掌握记录（不算完整答对，也不清错题连对）。'));
    }
    if (q.kp_name || q.kp) box.appendChild(el('div', 'q-kp', '知识点：' + (q.kp ? q.kp + ' ' : '') + (q.kp_name || '')));

    var st = (window.Store && Store.get) ? Store.get() : null;
    var autoShow = referenceOnly || viewedSolution ||
      !(st && st.settings && st.settings.showExplanation === false);
    function explanationNode() {
      return el('div', 'q-explanation', q.explanation || '这题还没有解析。');
    }
    if (autoShow) box.appendChild(explanationNode());

    var row = el('div', 'row row-wrap q-result-actions');
    if (referenceOnly) {
      row.appendChild(button('返回题库', 'btn btn-ghost', function () { App.navigate('bank'); }));
    } else {
      if (!autoShow) {
        var expBtn = button('查看解析', 'btn btn-ghost q-exp-toggle', function () {
          box.insertBefore(explanationNode(), row);
          expBtn.remove();
        });
        row.appendChild(expBtn);
      }
      if (!correct && !viewedSolution) {
        row.appendChild(button('再试一次', 'btn', function () {
          ctx.submitted = false;
          ctx.viewed = false;
          ctx.enteredAt = Date.now();
          ctx.items && ctx.items.forEach(function (it) {
            it.node.classList.remove('selected', 'locked', 'right', 'wrong', 'should');
            it.node.setAttribute('aria-pressed', 'false');
          });
          if (ctx.fillInput) { ctx.fillInput.value = ''; ctx.fillInput.focus(); }
          ctx.submitBtn.disabled = false;
          ctx.submitBtn.classList.remove('disabled', 'hidden');
          ctx.viewSolBtn.classList.remove('hidden');
          clear(ctx.resultHost);
        }));
      }
      if (!inMistakes(q.id)) {
        row.appendChild(button('加入错题本', 'btn btn-ghost', function () {
          Store.addMistake(q.id, 'manual');
          App.toast('已加入错题本', 'ok');
          ctx.statusBadge.textContent = STATUS_TEXT.wrong;
          ctx.statusBadge.className = STATUS_CLS.wrong;
          this.disabled = true;
          this.classList.add('disabled');
        }));
      }
      row.appendChild(button('下一题', 'btn btn-primary', function () {
        var next = ctx.index >= 0 && ctx.index < ctx.ids.length - 1 ? ctx.ids[ctx.index + 1] : null;
        if (next) App.navigate('question', { id: next });
        else App.navigate('bank');
      }));
    }
    box.appendChild(row);
    ctx.resultHost.appendChild(box);
    if (!referenceOnly) {
      ctx.submitBtn.classList.add('hidden');
      ctx.viewSolBtn.classList.add('hidden');
    }
    refreshStatusBadge();
  }

  function refreshStatusBadge() {
    if (!ctx || !ctx.statusBadge) return;
    var s = Data.statusOf(ctx.q);
    ctx.statusBadge.textContent = STATUS_TEXT[s] || s;
    ctx.statusBadge.className = STATUS_CLS[s] || 'badge mute';
  }

  /* ---------- 报错 ---------- */

  function openReport() {
    if (!ctx || !ctx.q) return;
    var q = ctx.q;
    var body = el('div', 'q-report');
    var f1 = el('div', 'field');
    f1.appendChild(el('label', 'field-label', '题号'));
    var readonly = el('div', 'q-report-qid', q.id + '　' + (q.kp_name || q.subject || ''));
    f1.appendChild(readonly);
    body.appendChild(f1);

    var f2 = el('div', 'field');
    f2.appendChild(el('label', 'field-label', '问题类型'));
    var sel = el('select');
    ['答案错', '解析错', '图片不清', '题干错', '其他'].forEach(function (t) {
      var o = el('option', null, t);
      o.value = t;
      sel.appendChild(o);
    });
    f2.appendChild(sel);
    body.appendChild(f2);

    var f3 = el('div', 'field');
    f3.appendChild(el('label', 'field-label', '说明'));
    var ta = el('textarea', 'q-report-text');
    ta.rows = 3;
    ta.placeholder = '哪里有问题？（会随题号一起保存）';
    f3.appendChild(ta);
    body.appendChild(f3);

    App.openModal({
      title: '报错',
      content: body,
      persistent: true,
      actions: [
        { label: '取消' },
        {
          label: '提交', primary: true, onClick: function () {
            var msg = String(ta.value || '').trim();
            if (!msg) { App.toast('先写一句问题描述', 'err'); return true; }
            Store.addReport({ qid: q.id, message: sel.value + '：' + msg });
            App.toast('已记录，联网后会上报', 'ok');
          }
        }
      ]
    });
  }

  /* ---------- 道具钩子（C5 调用） ---------- */

  function hintSentence(q) {
    var e = String(q.explanation || '').trim();
    if (!e) return '关键：' + (q.kp_name || q.kp || '本题知识点');
    var stops = '。；;!！?？';
    var cut = -1;
    for (var i = 0; i < e.length && i < 200; i++) {
      if (stops.indexOf(e.charAt(i)) >= 0) { cut = i; break; }
    }
    var first = cut >= 0 ? e.slice(0, cut + 1) : e.slice(0, 80);
    if (first.length > 80) first = first.slice(0, 80) + '…';
    return first;
  }

  function showHint(text) {
    clear(ctx.hintHost);
    ctx.hintHost.appendChild(el('div', 'notice q-item-hint', text));
  }

  function applyItemEffect(effect) {
    if (!ctx || !ctx.q) return false;
    var q = ctx.q;
    if (isSuspect(q)) {
      App.toast('存疑题不计分，道具没有用', 'info');
      return false;
    }
    if (effect === 'hint') {
      showHint('提示：' + hintSentence(q));
      ctx.assisted = true;
      return true;
    }
    if (effect === 'eliminate') {
      if (q.type === 'fill') return false;
      var right = lettersOf(q.answer_letters);
      var pool = (ctx.items || []).filter(function (it) {
        return right.indexOf(it.letter) < 0 && !it.disabled && !it.eliminated;
      });
      if (pool.length < 2) return false;
      pool.slice(0, 2).forEach(function (it) {
        it.eliminated = true;
        it.disabled = true;
        it.node.classList.add('eliminated', 'disabled');
        it.node.disabled = true;
        it.node.classList.remove('selected');
      });
      ctx.assisted = true;
      return true;
    }
    if (effect === 'solution') {
      if (ctx.submitted || ctx.viewed) return true;
      onShowSolution();
      return true;
    }
    return false;
  }

  window.Question = {
    current: function () { return ctx ? ctx.q : null; },
    applyItemEffect: applyItemEffect,
    state: function () {
      return ctx ? { assisted: !!ctx.assisted, submitted: !!ctx.submitted, suspect: !!ctx.suspect } : null;
    }
  };

  /* ---------- 生命周期 ---------- */

  function render(root, params) {
    var id = params && params.id;
    var q = id ? Data.byId(id) : null;
    if (!q) {
      root.innerHTML = '';
      var card = el('div', 'card');
      card.appendChild(el('div', 'card-title', '找不到这道题'));
      card.appendChild(el('div', 'muted', '题号：' + (id || '（空）')));
      card.appendChild(button('返回题库', 'btn btn-primary', function () { App.navigate('bank'); }));
      root.appendChild(card);
      return;
    }
    var ids = navIds();
    var index = ids.indexOf(q.id);
    if (index < 0) {
      var all = Data.all().map(function (x) { return x.id; });
      var i = all.indexOf(q.id);
      ids = i >= 0 ? all : null;
      index = i >= 0 ? i : -1;
    }
    ctx = {
      q: q, items: null, assisted: false, submitted: false, viewed: false,
      busy: false, enteredAt: Date.now(), index: index, ids: ids || []
    };
    buildView(root, q, index, ctx.ids);

    if (offTopbar) offTopbar();
    offTopbar = App.addTopbarAction({ id: 'q-report', label: '报错', title: '报告本题问题', order: 10, onClick: openReport });
  }

  function destroy() {
    if (offTopbar) { offTopbar(); offTopbar = null; }
    ctx = null;
  }

  App.registerView('question', { render: render, destroy: destroy });
})();
