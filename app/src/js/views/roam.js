/* roam.js — 自由漫游：题库与知识点的统一入口
   导航栏把原来的「题库」「知识点」并到这里，想要自由选择就进这个模块。 */
(function () {
  'use strict';

  function el(tag, cls, text) {
    var node = document.createElement(tag);
    if (cls) node.className = cls;
    if (text !== undefined && text !== null) node.textContent = String(text);
    return node;
  }

  function entryCard(title, desc, actionLabel, onClick) {
    var card = el('div', 'card');
    card.appendChild(el('div', 'card-title', title));
    card.appendChild(el('div', 'muted', desc));
    var btn = el('button', 'btn btn-block', actionLabel);
    btn.style.marginTop = '12px';
    btn.addEventListener('click', onClick);
    card.appendChild(btn);
    return card;
  }

  function render(root) {
    var stats = null;
    try { stats = Data.stats(); } catch (e) { stats = null; }

    root.innerHTML = '';
    var view = el('div', 'view');
    root.appendChild(view);

    var intro = el('div', 'card');
    intro.appendChild(el('div', 'card-title', '自由漫游'));
    intro.appendChild(el('div', 'muted', '不按计划走。想刷哪个科目、哪个知识点、哪个难度，自己挑。'));
    view.appendChild(intro);

    /* 小考放在第一张：之前排在最末，小屏手机首屏看不到，容易被认为没有入口 */
    view.appendChild(entryCard(
      '小考测试',
      '从题库随机抽 45 题，限时 45 分钟。作答时不显示对错，交卷后看分数、错题和解析。',
      '开始小考',
      function () {
       /* 开始小考：清掉上场结算快照，才开新卷 */
       try { localStorage.removeItem('railway.miniExam.v1'); } catch (e) {}
       window.location.href = 'mini-exam.html' + window.location.search;
      }
    ));

    view.appendChild(entryCard(
      '题库',
      stats
        ? '共 ' + stats.total + ' 题，其中 ' + stats.answerable + ' 题正常计分。可按科目、知识点、难度、作答状态筛选。'
        : '可按科目、知识点、难度、作答状态筛选。',
      '进入题库',
      function () { App.navigate('bank'); }
    ));

    view.appendChild(entryCard(
      '知识点',
      Data.kps().length + ' 个知识点的掌握度图谱。点进任意知识点，可以看要求、做专项题、进教学。',
      '查看知识点',
      function () { App.navigate('kp'); }
    ));
    view.appendChild(entryCard(
      '例题教学',
      '步骤化引导：先看题，再一步一步带你分析，每步都要你作答。' + Data.kps().length + ' 个知识点都已配好脚本。',
      '选知识点开始学',
      function () { App.navigate('kp'); }
    ));
  }

  App.registerView('roam', { render: render });
})();
