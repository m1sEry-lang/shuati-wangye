/* views/account.js — C4：账号页（登录 / 注册 / 同步状态 / 换账号 / 导出备份）+ 顶栏同步标记
 *
 * 脚本顺序注意：本文件在 auth.js、sync.js 之前加载，模块加载阶段不能碰
 * window.Auth / window.Sync；只能在新建视图和事件回调里用（那时 App.start() 已经跑过）。
 */
(function () {
  'use strict';

  var STATUS_LABEL = {
    local: '本地',
    idle: '已同步',
    pending: '待同步',
    syncing: '同步中',
    offline: '离线',
    error: '同步异常'
  };

  /* 顶栏标记：order 90 排在 C1 的「报错」(order 10) 之后，不抢它的位置。 */
  var topbarItem = {
    id: 'account-status',
    label: '本地',
    title: '账号与同步',
    order: 90,
    onClick: function () { App.navigate('account'); }
  };

  var disposers = [];

  function disposeAll() {
    disposers.forEach(function (off) {
      try { off(); } catch (e) { /* 忽略 */ }
    });
    disposers = [];
  }

  function el(tag, cls, text) {
    var n = document.createElement(tag);
    if (cls) n.className = cls;
    if (text !== undefined && text !== null) n.textContent = String(text);
    return n;
  }

  function row(label, value, extraClass) {
    var box = el('div', 'account-row');
    box.appendChild(el('span', 'account-row-label', label));
    box.appendChild(el('span', 'account-row-value' + (extraClass ? ' ' + extraClass : ''), value));
    return box;
  }

  function pad(n) { return String(n).padStart(2, '0'); }

  function formatDate(iso) {
    if (!iso) return null;
    var d = new Date(iso);
    if (isNaN(d.getTime())) return null;
    return d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate());
  }

  function formatDateTime(iso) {
    if (!iso) return null;
    var d = new Date(iso);
    if (isNaN(d.getTime())) return null;
    return formatDate(iso) + ' ' + pad(d.getHours()) + ':' + pad(d.getMinutes());
  }

  /* ---------- 顶栏 ---------- */

  function statusOf() {
    return window.Sync && window.Sync.status ? window.Sync.status() : 'local';
  }

  function paintTopbar(status) {
    var label = STATUS_LABEL[status] || '本地';
    topbarItem.label = label;
    topbarItem.title = label + ' · 账号与同步';
    try { App.refreshSlots(); } catch (e) { /* 启动前的早期事件：忽略 */ }
  }

  /* ---------- 校验（与后端同规则，先在前端挡住明显不合法的输入） ---------- */

  function validUsername(input) {
    var name = String(input === undefined || input === null ? '' : input).trim().toLowerCase();
    return /^[a-z0-9][a-z0-9_-]{2,19}$/.test(name) ? name : null;
  }

  function validPassword(input) {
    var s = String(input === undefined || input === null ? '' : input);
    if (!s) return null;
    var chars = Array.from(s).length;
    if (chars < 8 || chars > 64) return null;
    if (typeof TextEncoder === 'function' && new TextEncoder().encode(s).length > 256) return null;
    return s;
  }

  /* ---------- 未登录：本地模式说明 + 登录 / 注册 ---------- */

  function serviceNotice() {
    var svc = window.Auth && window.Auth.service ? window.Auth.service() : 'unknown';
    if (svc === 'ready') return null;
    var text = svc === 'unconfigured'
      ? '云端账号服务还没配置完成（站点来源未填），暂时不能注册或登录。本机进度不受影响。'
      : '云端账号服务还没发布到这个站点，现在只能用本地模式。本机进度不受影响。';
    return el('div', 'account-notice', text);
  }

  function authField(label, type, name, autocomplete, placeholder) {
    var f = el('label', 'field account-field');
    f.appendChild(el('span', 'field-label', label));
    var input = document.createElement('input');
    input.type = type;
    input.name = name;
    input.autocomplete = autocomplete;
    input.setAttribute('spellcheck', 'false');
    input.setAttribute('autocapitalize', 'none');
    if (placeholder) input.placeholder = placeholder;
    if (type === 'text') input.setAttribute('maxlength', '24');
    f.appendChild(input);
    return { field: f, input: input };
  }

  function buildAuthCard() {
    var mode = 'login';
    var card = el('div', 'card account-card');
    card.appendChild(el('div', 'card-title', '登录或注册'));

    var tabs = el('div', 'account-tabs');
    tabs.setAttribute('role', 'tablist');
    var tabLogin = el('button', 'account-tab', '登录');
    var tabRegister = el('button', 'account-tab', '注册');
    tabLogin.type = 'button';
    tabRegister.type = 'button';
    tabs.appendChild(tabLogin);
    tabs.appendChild(tabRegister);
    card.appendChild(tabs);

    var errorBox = el('div', 'account-error');
    errorBox.setAttribute('role', 'alert');
    card.appendChild(errorBox);

    var body = el('div', 'account-form');
    card.appendChild(body);

    function showError(message, code) {
      errorBox.innerHTML = '';
      errorBox.classList.remove('show');
      if (!message) return;
      errorBox.classList.add('show');
      errorBox.appendChild(el('span', 'account-error-text', message));
      if (code) errorBox.appendChild(el('span', 'account-code', code));
    }

    function paint() {
      showError('');
      tabLogin.classList.toggle('active', mode === 'login');
      tabRegister.classList.toggle('active', mode === 'register');
      tabLogin.setAttribute('aria-selected', String(mode === 'login'));
      tabRegister.setAttribute('aria-selected', String(mode === 'register'));

      body.innerHTML = '';
      var user = authField('用户名', 'text', 'account-username', 'username', '3–20 位，字母或数字开头');
      var pass = authField(mode === 'login' ? '密码' : '密码（8–64 位）', 'password',
        mode === 'login' ? 'account-current-password' : 'account-new-password',
        mode === 'login' ? 'current-password' : 'new-password');
      body.appendChild(user.field);
      body.appendChild(pass.field);

      var confirmField = null;
      if (mode === 'register') {
        confirmField = authField('确认密码', 'password', 'account-confirm-password', 'new-password');
        body.appendChild(confirmField.field);
      }

      var submit = el('button', 'btn btn-primary btn-block', mode === 'login' ? '登录' : '注册并开始同步');
      submit.type = 'button';
      body.appendChild(submit);
      body.appendChild(el('div', 'hint', mode === 'login'
        ? '登录后先拉取云端进度，与本机合并后再上传。'
        : '注册即新建一个账号；本机进度会在首次同步时上传到云端。'));

      var restore = function () {
        submit.disabled = false;
        submit.textContent = mode === 'login' ? '登录' : '注册并开始同步';
      };

      submit.addEventListener('click', function () {
        var username = validUsername(user.input.value);
        var password = validPassword(pass.input.value);
        if (!username) {
          showError('用户名要 3–20 位，用字母或数字开头，可含数字、下划线、短横线');
          user.input.focus();
          return;
        }
        if (!password) {
          showError('密码长度要 8–64 个字符');
          pass.input.focus();
          return;
        }
        if (confirmField && confirmField.input.value !== password) {
          showError('两次输入的密码不一致');
          confirmField.input.focus();
          return;
        }
        showError('');
        submit.disabled = true;
        submit.textContent = '提交中…';

        var action = mode === 'login'
          ? window.Auth.login(username, password)
          : window.Auth.register(username, password);
        action.then(function (outcome) {
          if (outcome && outcome.ok) {
            App.toast(mode === 'login' ? '已登录，正在同步云端进度' : '注册成功，本机进度正在上传', 'ok');
            goBack();
            return;
          }
          var code = (outcome && outcome.error) || 'service_unavailable';
          showError(window.Auth.errorMessage(code), code);
          restore();
        }).catch(function () {
          showError(window.Auth.errorMessage('service_unavailable'), 'service_unavailable');
          restore();
        });
      });
    }

    tabLogin.addEventListener('click', function () { mode = 'login'; paint(); });
    tabRegister.addEventListener('click', function () { mode = 'register'; paint(); });
    paint();
    return card;
  }

  /* ---------- 已登录：账号信息 / 同步状态 / 操作 ---------- */

  function buildAccountCard(user) {
    var card = el('div', 'card account-card');
    card.appendChild(el('div', 'card-title', '账号'));
    card.appendChild(row('用户名', user.username));
    card.appendChild(row('加入时间', formatDate(user.createdAt) || '—'));
    var progressStart = formatDate(window.Store.get().profile.createdAt);
    if (progressStart) card.appendChild(row('本机进度起始', progressStart));
    return card;
  }

  function buildStatusCard() {
    var card = el('div', 'card account-card');
    card.appendChild(el('div', 'card-title', '云端同步'));
    var content = el('div');
    card.appendChild(content);

    return {
      card: card,
      paint: function () {
        var meta = window.Store.getSyncMeta();
        var status = statusOf();
        content.innerHTML = '';
        content.appendChild(row('状态', STATUS_LABEL[status] || status, 'account-st-' + status));
        content.appendChild(row('上次同步', formatDateTime(meta.lastSyncedAt) || '从未同步'));
        content.appendChild(row('云端版本', 'v' + (meta.version || 0)));

        var pendingReports = window.Store.getReports().filter(function (r) { return r.synced !== true; }).length;
        if (pendingReports) content.appendChild(row('待上报报错', pendingReports + ' 条'));

        if (status === 'error' || status === 'offline') {
          var code = (window.Sync.lastError && window.Sync.lastError()) || 'service_unavailable';
          var err = el('div', 'account-error show');
          err.setAttribute('role', 'alert');
          err.appendChild(el('span', 'account-error-text', window.Auth.errorMessage(code)));
          err.appendChild(el('span', 'account-code', code));
          content.appendChild(err);
        } else if (status === 'pending') {
          content.appendChild(el('div', 'hint', '有改动还没上传：联网后会自动同步，也可以点“同步现在”。'));
        } else if (status === 'syncing') {
          content.appendChild(el('div', 'hint', '正在与云端合并进度…'));
        } else if (status === 'idle') {
          content.appendChild(el('div', 'hint', '本机与云端一致。'));
        }
        var notice = serviceNotice();
        if (notice) content.appendChild(notice);
      }
    };
  }

  function buildActionsCard(onAfterSync) {
    var card = el('div', 'card account-card');
    card.appendChild(el('div', 'card-title', '操作'));

    var syncBtn = el('button', 'btn btn-primary btn-block', '同步现在');
    syncBtn.type = 'button';
    syncBtn.addEventListener('click', function () {
      syncBtn.disabled = true;
      syncBtn.textContent = '同步中…';
      window.Sync.syncNow({ force: true }).then(function (res) {
        syncBtn.disabled = false;
        syncBtn.textContent = '同步现在';
        if (!res) return;
        if (res.status === 'idle') App.toast('已同步', 'ok');
        else if (res.status === 'local') App.toast('本地模式：不请求云端，进度已保存在这台设备', 'info');
        else App.toast('同步未完成：' + window.Auth.errorMessage(res.error || 'service_unavailable'), 'err');
        onAfterSync();
      }).catch(function () {
        syncBtn.disabled = false;
        syncBtn.textContent = '同步现在';
        App.toast('同步失败，进度已保存在本机', 'err');
      });
    });
    card.appendChild(syncBtn);

    var exportBtn = el('button', 'btn btn-block account-btn-gap', '导出备份');
    exportBtn.type = 'button';
    exportBtn.addEventListener('click', function () { downloadBackup(); });
    card.appendChild(exportBtn);

    var switchBtn = el('button', 'btn btn-block account-btn-gap', '换账号');
    switchBtn.type = 'button';
    switchBtn.addEventListener('click', function () {
      App.confirm('换账号会先退出当前登录。本机进度会保留，登录新账号后会自动合并进新账号。继续吗？')
        .then(function (accepted) {
          if (!accepted) return;
          return window.Auth.logout().then(function (outcome) {
            if (outcome && outcome.ok) App.toast('已退出，可登录其他账号；本机进度已保留', 'ok');
            else App.toast(window.Auth.errorMessage((outcome && outcome.error) || 'logout_unconfirmed'), 'err');
          });
        });
    });
    card.appendChild(switchBtn);

    var logoutBtn = el('button', 'btn btn-danger btn-block account-btn-gap', '退出登录');
    logoutBtn.type = 'button';
    logoutBtn.addEventListener('click', function () {
      App.confirm('退出后本机进度仍保留在这台设备，云端存档不受影响。确定退出吗？')
        .then(function (accepted) {
          if (!accepted) return;
          return window.Auth.logout().then(function (outcome) {
            if (outcome && outcome.ok) App.toast('已退出登录，切换到本地模式', 'ok');
            else App.toast(window.Auth.errorMessage((outcome && outcome.error) || 'logout_unconfirmed'), 'err');
          });
        });
    });
    card.appendChild(logoutBtn);

    return card;
  }

  function downloadBackup() {
    var json = window.Store.exportState();
    var d = new Date();
    var name = 'railway-exam-backup-' + d.getFullYear() + pad(d.getMonth() + 1) + pad(d.getDate()) + '.json';
    var blob = new Blob([json], { type: 'application/json' });
    var url = URL.createObjectURL(blob);
    var a = document.createElement('a');
    a.href = url;
    a.download = name;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    setTimeout(function () { URL.revokeObjectURL(url); }, 1500);
    App.toast('已导出 ' + name, 'ok');
  }

  /* 登录/注册成功后回到进入账号页之前的位置；没有历史就去首页。 */
  function goBack() {
    if (window.history && window.history.length > 1) window.history.back();
    else App.navigate('home');
  }

  function render(root) {
    disposeAll();
    root.innerHTML = '';
    var view = el('div', 'view');
    root.appendChild(view);

    var paintStatus = function () {};

    if (window.Auth && window.Auth.isLoggedIn()) {
      view.appendChild(buildAccountCard(window.Auth.user()));
      var statusCard = buildStatusCard();
      view.appendChild(statusCard.card);
      paintStatus = statusCard.paint;
      paintStatus();
      view.appendChild(buildActionsCard(paintStatus));
    } else {
      var intro = el('div', 'card account-card');
      intro.appendChild(el('div', 'card-title', '本地模式'));
      intro.appendChild(el('div', 'account-lead',
        '现在所有进度只保存在这台设备上：换手机、清理浏览器数据都会丢掉。登录账号后，手机和电脑的进度会自动合并同步。'));
      intro.appendChild(el('div', 'hint', '账号只用来同步你自己的学习数据，不对外公开；不需要手机号或邮箱。'));
      view.appendChild(intro);
      var notice = serviceNotice();
      if (notice) view.appendChild(notice);
      view.appendChild(buildAuthCard());
    }

    paintTopbar(statusOf());

    disposers.push(App.on('syncStatus', function (payload) {
      paintTopbar((payload && payload.status) || statusOf());
      paintStatus();
    }));
    disposers.push(App.on('authChanged', function () {
      var route = App.currentRoute();
      if (!route || route.name !== 'account') return;
      App.rerender();
    }));
  }

  App.registerView('account', { render: render, destroy: disposeAll });
  App.addTopbarAction(topbarItem);
})();
