# 应用并行开发契约（C0–C6 共用）

版本：2026-10-29
适用：`app/` 的所有并行开发对话。C0 负责实现并维护本契约；C1–C6 按本契约写自己的模块，不碰共享文件。

## 1. 目录与文件所有权

```
app/
  src/
    index.html            C0
    css/base.css          C0
    css/bank.css          C1
    css/kp.css            C2
    css/plan.css          C2
    css/teach.css         C3
    css/account.css       C4
    css/run.css           C5
    css/ai.css            C6
    js/app.js             C0（路由、view 注册、slot、modal、toast、事件）
    js/store.js           C0（状态、持久化、答题/错题规则、导入导出）
    js/data.js            C0（题目/KP 查询、筛选、计划代理）
    js/plan.js            C0 先给 fallback；C2 接管并重写
    js/views/home.js      C0
    js/views/me.js        C0
    js/views/bank.js      C1
    js/views/question.js  C1
    js/views/kp.js        C2
    js/views/plan.js      C2
    js/views/teach.js     C3
    js/views/mistakes.js  C3
    js/views/account.js   C4
    js/views/run.js       C5
    js/views/honor.js     C5
    js/items.js           C5
    js/auth.js            C4
    js/sync.js            C4
    js/ai.js              C6
    data/*.js             C0（从 _build 复制/生成，只读）
    assets/*              C0（从 _build 复制；assets/bank/figures/ 从 _bank/figures/ 复制，只读）
    manifest.webmanifest  C0
    icons/                C0
  scripts/build-ai-bank.mjs  C6（生成 AI 用题库摘要）
  tests/                  C4/C6 本地测试（不进 functions 包）
  dist/                   只由 C0 构建生成；别人不要写
  build.mjs               C0
  feature-reports/        C1–C6 各写自己的报告
  APP-README.md           C0
  checkpoint-*.md          C0
functions/                C4 建（认证/同步/上报），C6 追加 AI 路由
  index.ts                C4
  router.mjs              C4；C6 只能追加 AI 路由块
  http.mjs / passwords.mjs / sessions.mjs / limiter.mjs / validate.mjs  C4
  ai.mjs / ai-bank.mjs / ai-kp.mjs  C6
db/
  schema-auth.sql         C4
  schema-ai.sql           C6
```

`functions/` 在 **项目根目录**（`railway-exam/functions/`），不在 `app/` 下；这是 Qoder Sites 的函数打包目录。`app/build.mjs` 不得复制 `functions/`、`scripts/`、`tests/`、`db/`、`schema*.sql` 到 `dist/`。

规则：
- 只有 C0 能改 `index.html`、`app.js`、`store.js`、`data.js`、`base.css`、`build.mjs`、`dist/`、站点发布。
- C1–C6 只改自己名下的文件；需要共享文件改动时，写进自己的报告，由 C0 集成。
- 不要删除/重命名别人的文件；不要改 `_build/`、`_bank/`、`_source/`。
- 所有脚本用普通 `<script>`（非 module），保证 `file://` 和静态服务器都能跑。

## 2. 启动顺序（index.html）

```html
<script src="data/exam1-data.js"></script>
<script src="data/exam2-data.js"></script>
<script src="data/bank-data.js"></script>
<script src="data/kp-data.js"></script>
<script src="data/kp-teach.js"></script>
<script src="js/store.js"></script>
<script src="js/data.js"></script>
<script src="js/plan.js"></script>
<script src="js/app.js"></script>
<script src="js/views/home.js"></script>
<script src="js/views/me.js"></script>
<script src="js/views/bank.js"></script>
<script src="js/views/question.js"></script>
<script src="js/views/kp.js"></script>
<script src="js/views/plan.js"></script>
<script src="js/views/teach.js"></script>
<script src="js/views/mistakes.js"></script>
<script src="js/views/account.js"></script>
<script src="js/views/run.js"></script>
<script src="js/views/honor.js"></script>
<script src="js/auth.js"></script>
<script src="js/sync.js"></script>
<script src="js/items.js"></script>
<script src="js/ai.js"></script>
<script>App.start();</script>
```

数据数组名：`EXAM1_DATA`、`EXAM2_DATA`、`BANK_DATA`、`KP_DATA`、`KP_TEACH`。C0 负责生成/复制；C1–C6 只读。

## 3. App API（C0 实现，所有视图使用）

```js
App.registerView(name, {
  render(root, params) {},   // 可 async；root 是 #view-root
  destroy() {}               // 可选；离开时调用
});

App.navigate(name, params);  // 例：App.navigate('question', {id:'exam2-001'})
App.href(name, params);      // 返回 '#/q/exam2-001'；params 里的 query 字段拼到 ? 后
App.currentRoute();          // {name, params, query, hash}；query 是解析后的对象

App.addTopbarAction({id, label, title, onClick, order}); // 右上角按钮；返回移除函数
App.addHomeShortcut({id, label, desc, onClick, order});  // 首页快捷卡片
App.addQuestionAction({id, label, onClick, order});      // 题目页附加按钮，onClick(question)
App.addFab({id, label, onClick, when});                  // 悬浮按钮；when(route)=>bool

App.onRouteChange(cb);       // 返回取消函数；cb({name,params})
App.on(event, cb);           // 返回取消函数
App.emit(event, payload);
App.toast(msg, type);        // type: 'ok'|'err'|'info'
App.openModal({title, content, actions}); // content: string|HTMLElement；actions:[{label,onClick,primary}]
App.closeModal();
App.confirm(message);        // Promise<boolean>
App.escapeHtml(s);
App.todayISO();              // 'YYYY-MM-DD'
App.fmtDate(iso);            // 展示用
```

路由表（C0 定义，view 名固定）：

| view 名 | hash | params |
|---|---|---|
| `home` | `#/home`（默认） | — |
| `bank` | `#/bank` | —（筛选可放 query，由 C1 定） |
| `question` | `#/q/:id` | `{id}` |
| `kp` | `#/kp` | — |
| `kpDetail` | `#/kp/:code` | `{code}` |
| `plan` | `#/plan` | — |
| `me` | `#/me` | — |
| `teach` | `#/teach/:code` | `{code}` |
| `mistakes` | `#/mistakes` | — |
| `run` | `#/run` | — |
| `honor` | `#/honor` | — |
| `account` | `#/account` | — |

未注册的 view 显示“建设中”，不能报错。C1–C6 只注册自己的 view，不改路由表。

DOM 槽位（C0 在 index.html 提供）：

```html
<header id="topbar">
  <div id="topbar-title"></div>
  <div id="topbar-actions"></div>
</header>
<div id="home-shortcuts"></div>   <!-- 仅在 home 视图内渲染 -->
<div id="view-root"></div>
<nav id="bottom-nav">…</nav>
<div id="fab-slot"></div>
<div id="modal-root"></div>
<div id="toast-root"></div>
```

题目页（C1）必须在题干下方渲染 `<div id="question-actions"></div>`，并渲染 `App.getQuestionActions()` 注册的按钮。C0 实现 `App.getQuestionActions()`。

## 4. Store API 与状态 schema（C0 实现）

```js
Store.get();                  // 当前 state（只读，视图不要直接改）
Store.update(fn, opts);       // structuredClone 后执行 fn(state)，保存、通知；opts.pending=false 时不标待同步
Store.subscribe(cb);          // 返回取消函数

Store.recordAnswer(qid, {
  correct: boolean,
  selected: any,
  elapsedMs: number,
  source: 'bank'|'teach'|'run',
  hintLevel: number,          // 已用提示数（可空）
  hintTotal: number,          // 提示总数（可空）
  viewedSolution: boolean,    // 是否看了完整解答
  skipped: boolean,
  penalty: 'none'|'half'|'mistake'  // 教学流可直接指定；不传则按 hintLevel 推断
}); // 返回 {correct, addedMistake, removedMistake, markedHalf}

Store.addMistake(qid, reason);
Store.markHalf(qid);
Store.addReport({qid, message});   // 本地队列，C4 负责提交
Store.getReports();

Store.exportState();               // JSON 字符串
Store.importState(json, opts);     // 校验 version；失败抛错，不破坏原数据；opts.pending 默认 true
Store.reset();                     // 清空进度（保留 schema）

Store.markDirty(); Store.clearDirty();
Store.getSyncMeta(); Store.setSyncMeta(partial); // {pending,lastSyncedAt,version}
```

状态 schema（v1，C0 一次性建全字段；C3/C4/C5 只填内容，不另起 schema）：

```js
{
  version: 1,
  profile: { nickname: '', createdAt: '' },
  progress: {
    // qid -> {attempts, correct, lastResult:'correct'|'wrong'|'skip'|'solution',
    //         lastAt, status:'new'|'learning'|'mastered', streak, half:boolean,
    //         nextReview:null, lastSource:'bank'|'teach'|'run'}
  },
  kp: {
    // code -> {seen, attempts, correct, mastery:0..1, lastAt}
  },
  plan: { startDate: '2026-10-28', checkins: {}, dayStatus: {}, rescheduled: [] },
  mistakes: {
    // qid -> {addedAt, reason, streak, wrongCount, lastWrongAt, removedAt:null}
  },
  teach: {
    // code -> {phase:'why'|'concept'|'example'|'whyCheck'|'redo'|'variant'|'done',
    //          step:0, hintLevel:0, selfCheck:'', updatedAt, completed:false}
  },
  drops: { /* qid -> {itemId, at}；同一题只掉一次 */ },
  reports: [ { id, qid, message, createdAt, synced:false } ],
  settings: { dailyTarget: 20, showExplanation: true, theme: 'light' },
  inventory: { items: {}, coins: 0, seeded: false, updatedAt: null },
  titles: { unlocked: {} },
  runStats: { runs: 0, bestScore: 0, bestStreak: 0, noItemClears: 0, lastRunAt: null,
              runsSinceSpecial: 2, lastSpecialAt: null, lastSpecialType: null },
  aiUsage: { date: '', count: 0 },
  sync: { pending: false, lastSyncedAt: null, version: 0 }
}
```

答题/错题规则（`recordAnswer` 内实现，所有入口共用）：

- 先算 `effectivePenalty`（优先级 mistake > half > none）：
  - `!correct || viewedSolution || skipped || penalty==='mistake'` → `mistake`；
  - 否则不传 penalty 时（**只有 `hintTotal > 0` 才看提示**）：`hintTotal>0 && hintLevel>0 && hintLevel>=hintTotal-1` → `mistake`；`hintTotal>0 && hintLevel>0` → `half`；否则 `none`；
  - 传 `penalty='half'` 且 `correct===true` → `half`；传 `penalty='none'` 且 `correct===true` → `none`。
- 题库/无尽里用了“提示/排除”类道具后答对，统一传 `penalty:'half'`：游戏分数/连击不受影响，但学习进度按半掌握记（不算完整答对、不清错题 streak）。
- `attempts++` 每次都加；只有 `effectivePenalty==='none'` 的答对才 `progress.correct++` / `kp.correct++`（提示/半掌握/错题不算完整答对，避免刷高掌握度；正确率因此是“独立正确率”）。
- `effectivePenalty==='mistake'`：进错题本（`mistakes[qid]` 存在且 `removedAt=null`），`streak=0`，`wrongCount++`，`lastWrongAt` 更新；已在错题本时同样累加，并且**不增加**移出进度。
- `effectivePenalty==='half'`（仅答对）：`progress[qid].half=true`，不进错题本；若已在错题本，`streak` 不变（用提示的答对不算连对）。
- `effectivePenalty==='none'` 且答对：若在错题本，`mistakes[qid].streak++`，达到 3 次移出（`removedAt`），返回 `removedMistake:true`；若 `half`，清除 half。
- `status`：首次作答后 `learning`；`attempts>=3 && correct/attempts>=0.8 && 无活跃错题` → `mastered`。
- 题库/无尽传 `hintTotal:0` 时，答对不能被误判成 half/mistake；`hintLevel=0` 时也必须是 none。
- KP 掌握度：`(correct+1)/(attempts+2)`；没有作答为 0。任何一次 `recordAnswer`（含错/跳过）都把 `kp[code].seen=true`，计划页用它判断“今天是否开始”。
- 每次 `recordAnswer` 后 `App.emit('answer', {qid, correct, source, result})`；错题移出额外 `App.emit('mistakeRemoved', {qid})`。
- `Store.update` 默认标 `sync.pending=true`；`Store.importState/reset` 也一样。

## 5. Data API（C0 实现）

```js
Data.all();                    // 480 题，已规范化
Data.byId(id);
Data.filter({ subject, kp, difficulty, status, search }); // status: all|new|wrong|mastered|half
Data.kps();                    // 42 个
Data.kp(code);
Data.questionsByKP(code, limit);
Data.anchorsForKP(code);       // 用 KP_DATA.anchor_ids
Data.subjects();               // 固定 8 类
Data.plan();                   // = Plan.build(Store.get())
Data.stats();                  // {total, bySubject, byKp, byDifficulty, byConfidence}
```

- `Data.all()` 要兼容 `images`/`option_images` 缺失、`material` 为 null；必须原样保留 `confidence`、`defects`、`tags`，给题目页显示“存疑/低置信”用。
- 不要用 `answer_letters || answer` 覆盖空字符串：对**选择题**，`answer_letters===''` 是“四个选项均无正确答案”的有效标记，必须保留；填空题的 `answer_letters` 本来就为空，不要据此判存疑。
- `defects` 非空、`confidence==='low'` 或选择题 `answer_letters===''` 的题按“存疑题”处理：C1 只读不计分、C3 教学照常但不调用 `Store.recordAnswer`、C5 不抽、C6 拒绝解释；T14 修正数据并清空标记后才恢复正常。
- 题目对象字段以 `00-项目总纲.md` 第 4 节为准；`q.id` 唯一。
- 计划、KP 查询都用 `KP_DATA`；不要硬编码 42 个名字。

## 6. Plan 契约（C0 fallback，C2 接管）

`js/plan.js` 暴露：

```js
window.Plan = {
  build(state) {
    return {
      startDate: '2026-10-28',
      days: [{
        day: 1, date: '2026-10-28', type: 'learn'|'review'|'mock',
        kps: [{ code:'KP-M01', name:'…', targetCount:12, availableCount:9 }],
        questionCount: 20,
        status: 'done'|'partial'|'pending'|'rescheduled'
      }],
      today: {},           // 当天 day 对象
      behindDays: 0,
      backlog: [],          // 30 天内排不下的未完成 KP code（按优先级），页面单独提示
      order: ['KP-M01', ...] // 实际排序，供 KP 图/调试
    };
  }
};
```

- 30 天：2026-10-28 → 2026-11-26；25 个学习日 + 4 个复习日（第 7/14/21/28）+ 第 30 天模考 = 30 天。
- 每天 1–2 个 KP；按权重 + 前置拓扑排序；落后时把未完成 KP 顺延，单日不超过 2 个。
- 落后太多、剩余学习日排不下时，多出的 KP 放进 `backlog`（不要丢、不要硬塞到某天、不要超过 30 天）；计划页显示“还有 N 个知识点排不进 30 天，建议每天加练或自由漫游”。
- `kps[]` 里除 `targetCount` 外给 `availableCount`（该 KP 实际题数）；当天 `questionCount` 用 `min(targetCount, availableCount)` 之和（至少 1），避免题库不足时排出做不完的任务。题库待补的 KP 在计划页显示实际/目标。
- C0 的 fallback 只要不崩、顺序合理；C2 可重写算法，但接口不变。

## 7. 样式约定

- `base.css` 定义变量：`--bg, --card, --text, --muted, --primary, --ok, --bad, --warn, --line, --radius, --shadow`。
- 公共类：`.view, .card, .btn, .btn-primary, .btn-ghost, .chip, .badge, .progress, .empty, .row, .grid, .muted, .hidden`。
- 每个模块 CSS 用前缀：`.bank-*`、`.kp-*`、`.plan-*`、`.teach-*`、`.account-*`、`.run-*`、`.ai-*`，避免互相覆盖。
- 手机 360–430px；内容最大宽 480px 居中；触控目标 ≥44px；不引入外部字体/CDN。
- 深色模式可选，但不要为它改别人的 CSS。

## 8. 构建、测试、发布

- C0 的 `build.mjs`：复制 `src/` → `dist/`，生成 `sw.js` 预缓存清单（含 data/assets），不复制 `functions/`、`scripts/`、`tests/`、`db/`、`schema*.sql`。
- 功能开发测试：`python -m http.server 4173 --directory app/src`（或等价静态服务器），用 browser-use 截图。
- 只有 C0 运行 `build.mjs`、`prepare_site`、`publish_site`；C1–C6 不要写 `dist/`、不要发布站点。
- C4 可以调用 `ensure_backend`、`create_database_migration`、`apply_database_migration`、`get_database_schema`、`get_site`；C6 只可以追加 AI 所需的加法式迁移。两者都不 prepare/publish。
- 站点：一个 Qoder Site，名称“铁路备考”，`projectRoot=railway-exam`，`webDirectory=app/dist`，`functionDirectory=functions`，公开访问；复用已有站点，不新建。
- 检查点：C0 在每一对功能完成后集成、构建、测试、发布，并写 `app/checkpoint-N-report.md`。

## 9. 事件约定

| 事件 | 触发 | 负载 | 谁用 |
|---|---|---|---|
| `answer` | Store.recordAnswer | `{qid, correct, source, result}` | C5 掉落/统计、C4 同步 |
| `mistakeAdded` | 进错题本 | `{qid, reason}` | C3/C5 |
| `mistakeRemoved` | 3 连对移出 | `{qid}` | C5 稀有掉落 |
| `stateChanged` | Store.update | `state` | C4 队列、C2 计划刷新 |
| `routeChanged` | 路由切换 | `{name, params}` | C4/C6 显示/隐藏入口 |
| `runEnd` | 无尽结算 | `{result}` | C5 荣誉/统计 |
| `itemUsed` | 使用道具 | `{itemId, qid, context}` | C5 统计 |
| `inventoryChanged` | 库存/币变动 | `{id, count, delta}` | C5 商店/UI |
| `authChanged` | 登录/退出 | `{user}` | C4/C0 |
| `syncStatus` | 同步状态变化 | `{status,lastSyncedAt,error?}` | C4/C0/C6 |

## 10. 集成规则

- C1–C6 完成后写 `app/feature-reports/<模块>.md`：做了什么、文件清单、测试结果、截图、需要 C0 改的共享文件、已知问题。
- C0 按检查点集成：读报告 → 构建 → 全流程测试 → 只改共享文件修接口 → 发布 → 写 `checkpoint-N-report.md`。
- 如果契约必须变，C0 更新本文件并在报告里写“契约变更”，C1–C6 以最新文件为准。
- 发现别人的 bug：写进自己的报告，不要直接改别人的文件。

## 11. 检查点对应的对话

- C0 + C1 + C2 → 检查点 1（题库、KP 图、30 天计划）。
- C0 + C3 + C4 → 检查点 2（教学、错题本、账号同步）。
- C0 + C5 + C6 → 检查点 3（无尽、道具、荣誉、AI）。
- 最终 T14：主会话总验收、发布、交付。

## 12. 后端与部署（C4/C6 必读）

- 函数目录：项目根 `functions/`，入口 `functions/index.ts` 用 `Deno.serve`；逻辑名 `app`。平台注入 `_qoder/backend.mjs`，**不要**自己创建 `_qoder/`，不要打包 node_modules。
- 数据库在 `app` schema；新表用加法式迁移，不动已有表；业务查询全部参数化（通过平台 db 适配器，不拼 SQL）。
- 自建账号用平台 `application-auth/password` 示例：PBKDF2-SHA256、HttpOnly Cookie 会话（`__Host-app_auth.session`）、`createSiteContext(request,{forwardApplicationCredentials:true})`、服务端校验 `APP_ORIGIN`。不要用平台 `requireUser` 替代自建账号。
- 密码只存 salt/hash/iterations；会话只存令牌 SHA-256 摘要；不写日志、不返回前端。
- 同源请求：前端统一走 `Auth.fetch('/api/...')`，由它拼 `/functions/v1/app/api/...`（`/api` 本身是平台保留命名空间，不能直接请求）；`credentials:'same-origin'`；API 只在登录后读写 `user_state`，`user_id` 只从会话取，忽略请求体里的归属字段。
- 状态接口请求体上限 2 MB；认证接口 8 KB；所有错误返回稳定错误码，不返回堆栈/Provider 细节。
- 函数目录由 C0 在 `prepare_site` 时用 `functionDirectory:"functions"` 打包；Secret 名由 C0 在 `secretNames` 声明，值只由用户在站点设置里填。
- 本地测试：用示例的 fake-db 做真实路由测试（`node --test`），不要连生产库；云端集成由 C0 在检查点发布后验证。

## 13. 跨模块钩子（不实现对方功能）

| 全局对象 | 由谁提供 | 方法 | 由谁调用 |
|---|---|---|---|
| `window.Question` | C1 | `current()`、`applyItemEffect('hint'|'eliminate'|'solution')` | C5、C6 |
| `window.Teach` | C3 | `current()`、`applyItemEffect('hint'|'solution')` | C5、C6 |
| `window.Items` | C5 | `open({context,qid,onEffect})`、`catalog()`、`count(id)` | C3 |
| `window.Auth` | C4 | `user()`、`isLoggedIn()`、`fetch()`、`errorMessage()` | C5、C6、C0 |
| `window.Sync` | C4 | `syncNow()`、`status()`、`onStatus()` | C0、C6 |

- 钩子必须在对应模块加载时就存在（即使页面还没渲染）；`current()` 不在对应页面时返回 null。
- 调用方要判空：`window.Items?.open?.(...)`，对方未完成时隐藏入口，不报错。
- 钩子只做“当前页面”的效果，不跨页面保存状态；库存/惩罚仍由调用方或 Store 负责。
