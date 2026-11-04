/* 前端测试用的 /api/ai mock：只在本地静态服务器 + 浏览器测试里注入，不进 dist、不进站点。
   用法：注入本文件后调用 window.installAiMock('ok')，再走真实 UI 流程。 */
(function () {
  'use strict';

  var REFUSAL = '这超出当前题目的学习范围，我们回到这道题/这个知识点。';

  var SCENARIOS = {
    ok: {
      status: 200,
      payload: {
        ok: true, mode: 'chat', remaining: 19, limit: 20,
        reply: '思路：把工作量看成 1。\n第一步：甲效率 = 1/10，乙效率 = 1/15。\n第二步：合作效率 = 1/10 + 1/15 = 1/6。\n第三步：时间 = 1 ÷ (1/6) = 6 天。\n答案：B（6 天）',
      },
    },
    similar: {
      status: 200,
      payload: {
        ok: true, mode: 'similar', remaining: 20, limit: 20,
        similar: [
          { id: 'bank-math-0001', stem: '水池单开进水管 4 小时注满，单开排水管 6 小时排空，两个管同时开几小时注满？这道题的题干故意写得长一点，看看两行截断的效果如何。', kp: 'KP-M08', kp_name: '工程问题', difficulty: 2 },
          { id: 'bank-math-0002', stem: '一批零件甲单独做 12 小时完成，乙单独做 8 小时完成，两人合作需要几小时？', kp: 'KP-M08', kp_name: '工程问题', difficulty: 3 },
        ],
      },
    },
    similar_one: {
      status: 200,
      payload: {
        ok: true, mode: 'similar', remaining: 20, limit: 20,
        similar: [{ id: 'bank-math-0001', stem: '水池单开进水管 4 小时注满，单开排水管 6 小时排空，同开几小时注满？', kp: 'KP-M08', kp_name: '工程问题', difficulty: 2 }],
        note: '这个知识点只剩 1 道符合条件的同类题，题库待补（KP-M08）。',
      },
    },
    unauth: { status: 401, payload: { error: 'login_required' } },
    no_auth: { status: 0, payload: { error: 'auth_unavailable' } },
    not_configured: {
      status: 503,
      payload: { error: 'ai_not_configured', message: 'AI 未配置：请在站点设置中添加 LLM_API_KEY' },
    },
    data_missing: { status: 503, payload: { error: 'ai_data_missing' } },
    rate_limited: {
      status: 429,
      payload: { error: 'rate_limited', message: '今天次数用完了', remaining: 0, limit: 20, retryAfter: 36000 },
    },
    flagged: {
      status: 400,
      payload: { error: 'question_flagged', message: '这道题已被标记存疑，AI 暂不解释；请查看解析或提交报错' },
    },
    out_of_scope: { status: 400, payload: { error: 'out_of_scope', message: REFUSAL } },
    timeout: { status: 504, payload: { error: 'ai_timeout' } },
    upstream: { status: 502, payload: { error: 'ai_upstream_error' } },
    empty: { status: 200, payload: { ok: true, mode: 'chat', reply: '', remaining: 19, limit: 20 } },
  };

  window.aiMockCalls = [];

  window.installAiMock = function (name, options) {
    var scenario = SCENARIOS[name] || SCENARIOS.ok;
    var opts = options || {};
    window.aiMockCalls = [];
    window.__aiResolve = null;
    window.aiMockLogged = { login: name !== 'unauth' && name !== 'no_auth' };
    // plain：返回 { status, json() } 而非 Response。隐藏标签页里 Response.json() 会排到宏任务，
    // 定时器被节流到 1s，测试轮询会误判成"没反应"；纯 microtask 链路才可复现真实时序。
    function respond(payload, status) {
      if (opts.plain === false) {
        return new Response(JSON.stringify(payload), { status: status, headers: { 'content-type': 'application/json' } });
      }
      return { status: status, json: function () { return Promise.resolve(payload); } };
    }
    var fetchImpl = function (path, init) {
      var body = init && init.body ? JSON.parse(init.body) : null;
      window.aiMockCalls.push({ path: path, body: body, mode: body && body.mode });
      // defer：把 resolve 交给测试手动触发，隐藏标签页里定时器被节流时也能确定性地测跨上下文回复
      if (name === 'defer') {
        return new Promise(function (resolve) {
          window.__aiResolve = function (payloadName) {
            var s = SCENARIOS[payloadName || 'ok'];
            resolve(respond(s.payload, s.status));
          };
        });
      }
      if (name === 'slow' || opts.delayMs) {
        return new Promise(function (resolve, reject) {
          var timer = setTimeout(function () {
            resolve(respond(SCENARIOS.ok.payload, 200));
          }, opts.delayMs || 4000);
          if (init && init.signal) {
            init.signal.addEventListener('abort', function () {
              clearTimeout(timer);
              var error = new Error('aborted');
              error.name = 'AbortError';
              reject(error);
            });
          }
        });
      }
      if (scenario.status === 0) return Promise.resolve({ status: 0, code: 'auth_unavailable' });
      return Promise.resolve(respond(scenario.payload, scenario.status));
    };
    window.Auth = {
      fetch: fetchImpl,
      isLoggedIn: function () { return window.aiMockLogged; },
      user: function () { return window.aiMockLogged ? { id: 'mock', username: 'mock' } : null; },
    };
    return true;
  };

  window.removeAiMock = function () {
    delete window.Auth;
    window.aiMockCalls = [];
  };
})();
