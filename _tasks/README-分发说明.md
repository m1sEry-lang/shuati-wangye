# 应用开发分发说明（C0–C6，7 个对话）

工作根目录：`E:/DSH工作区/Qoder工作台/railway-exam`
更新时间：2026-10-30

## 当前状态

- T01–T10 已完成：真题一 45 + 真题二 45 + 题库 390 = **480 题**；**42 个 KP**；20 张教学卡；真题图片已打包。
- `_build/data/` 有 `exam1-data.js`、`exam2-data.js`、`bank-data.js`、`kp-data.js`、`quiz-index.json`、`quality-report.md`；`_build/teach/kp-teach.json` 20 张卡。
- 图片：真题图在 `_build/assets/exam1|exam2/`；题库图在 `_bank/figures/`，C0 复制为 `app/src/assets/bank/figures/`。已核对 440 个引用（412 个唯一路径）0 缺失。
- 质检标记（已写入数据，C1 会显示“存疑”并只读不计分；详见 `quality-report.md` 9.3）：
  - `exam1-009` 与 `exam2-044` 同题但答案冲突（B vs D），两题均已标 `defects`（exam1-009 同时 `confidence:low`）；
  - `exam2-011`、`exam2-027` 四个选项均无正确答案（`answer_letters=""`，`defects` 已标）；
  - `exam1-005` 解析笔误已修正为“C 错误”，答案 AD，可正常作答。
- 全库共 19 道题带 `defects` 或 `confidence:low`（含上述 4 道严重题；T14 复核又补标 `exam1-008` 缺表格数据、`bank-math-0048` 题干歧义；其余多为扫描模糊、表述歧义，部分注明“不影响作答”）。v1 统一按“存疑题只读、不计分”处理；T14 复核后可清除标记恢复计分。可正常计分题 461 道。
- 教学卡 KP-X07 的例题是 `exam2-028`（标存疑），C3 照常演示但不记录进度/错题；这是唯一一张涉及存疑题的教学卡。
- KP 题量不均（C2 显示“题库待补”）：KP-M08=1、M09=2、M10=2、M11=1、M14=3、M16=1、M24=2、M25=2；X02=26、X04=24、X12=69、X14=52、X17=36。
- 应用代码 C0–C6 已完成并通过本地验收；云端后端因账户配额 `backend_sites 0/0` 未启用，T14 最终发布待解阻。

## 七个对话是什么

| 对话 | 任务卡 | 负责 | 依赖 | 产出 |
|---|---|---|---|---|
| C0 | `C0-核心.md` | 骨架、数据层、路由、Store、首页/我的、PWA、构建、发布、集成 | 无（T01–T10 已完成） | `app/src` 骨架 + 核心预览 URL |
| C1 | `C1-题库与题目页.md` | 题库筛选/搜索 + 题目作答页 | C0 | `bank.js`、`question.js`、`bank.css` |
| C2 | `C2-知识点与计划.md` | 42 KP 地图/详情 + 30 天计划 | C0 | `kp.js`、`plan.js`（view+算法）、`kp.css`、`plan.css` |
| C3 | `C3-教学与错题本.md` | 五拍教学、提示阶梯、错题本/半掌握 | C0、C1（题目页钩子） | `teach.js`、`mistakes.js`、`teach.css` |
| C4 | `C4-账号与同步.md` | 自建账号、云端同步、报错上报、后端/迁移 | C0（站点已发布） | `functions/` 认证同步、`auth.js`、`sync.js`、`account.js`、`account.css` |
| C5 | `C5-无尽道具荣誉.md` | 无尽模式、特殊房间、道具、掉落、商店、称号 | C0、C3（教学钩子）、C4（同步，可选） | `run.js`、`honor.js`、`items.js`、`run.css` |
| C6 | `C6-AI追问.md` | `/api/ai` 服务端代理 + AI 抽屉 | C0、C4 | `functions/ai.*`、`ai.js`、`ai.css` |

所有对话先读 `00-项目总纲.md`、`APP-CONTRACT.md`，再读自己的任务卡。**文件所有权以 APP-CONTRACT 第 1 节为准**；只写自己名下的文件，需要共享文件改动写进报告，由 C0 集成。

## 开对话的顺序（重要）

不要 7 个一起开。C0 是骨架和发布入口，后面每批都要等 C0 集成发布完再开下一批，避免构建时抓到别人写了一半的文件。

```
第 0 波：C0
   ↓ 拿到核心预览链接
第 1 波：C1 + C2（并行）
   ↓ 两边都回报完成
让 C0 执行“集成检查点 1” → 拿到检查点 1 链接
   ↓
第 2 波：C3 + C4（并行）
   ↓ 两边都回报完成
让 C0 执行“集成检查点 2”（部署后端/迁移/Secret）→ 拿到检查点 2 链接
   ↓
第 3 波：C5 + C6（并行）
   ↓ 两边都回报完成
让 C0 执行“集成检查点 3” → 拿到检查点 3 链接
   ↓
最后：主会话做 T14 总验收/发布/交付
```

- C3 等 C1 完成后再开（错题本“重做”和题目页道具钩子要用 C1 的页面）。
- C4 等 C0 核心预览后再开；它要用 Sites 工具给同一个站点建后端/迁移，但**不发布**。
- C5 等 C3 完成后再开（教学页道具钩子）。
- C6 等 C4 完成后再开（复用 C4 的 router/session/db）。
- 每批完成后先让 C0 集成发布，再开下一批；不要跳过检查点。

## 启动语（复制粘贴）

### C0
> 请先完整阅读 `E:/DSH工作区/Qoder工作台/railway-exam/_tasks/00-项目总纲.md` 和 `E:/DSH工作区/Qoder工作台/railway-exam/_tasks/APP-CONTRACT.md`，再读 `E:/DSH工作区/Qoder工作台/railway-exam/_tasks/C0-核心.md`。工作目录 `E:/DSH工作区/Qoder工作台/railway-exam`。按 C0 任务卡做核心骨架、数据层、路由、Store、首页/我的、PWA、构建和核心预览发布；只写 C0 名下文件，不要实现 C1–C6 的功能。做完用 ≤15 行回报：数据数量、测试结果、预览 URL、阻塞项。

### C1
> 请先完整阅读 `E:/DSH工作区/Qoder工作台/railway-exam/_tasks/00-项目总纲.md`、`APP-CONTRACT.md` 和 `C0-核心.md`，再读 `E:/DSH工作区/Qoder工作台/railway-exam/_tasks/C1-题库与题目页.md`。工作目录 `E:/DSH工作区/Qoder工作台/railway-exam`。只写 `app/src/js/views/bank.js`、`app/src/js/views/question.js`、`app/src/css/bank.css`、`app/feature-reports/bank.md`。按任务卡实现题库和题目页，完成后用 ≤15 行回报：功能、测试结果、截图、阻塞项。

### C2
> 请先完整阅读 `E:/DSH工作区/Qoder工作台/railway-exam/_tasks/00-项目总纲.md`、`APP-CONTRACT.md` 和 `C0-核心.md`，再读 `E:/DSH工作区/Qoder工作台/railway-exam/_tasks/C2-知识点与计划.md`。工作目录 `E:/DSH工作区/Qoder工作台/railway-exam`。只写 `app/src/js/views/kp.js`、`app/src/js/views/plan.js`、`app/src/js/plan.js`、`app/src/css/kp.css`、`app/src/css/plan.css`、`app/feature-reports/kp-plan.md`。按任务卡实现 KP 地图/详情和 30 天计划；C1 可能同时改题库页，不要改它的文件。完成后用 ≤15 行回报：42 KP、30 天计划、测试结果、截图、阻塞项。

### C3
> 请先完整阅读 `E:/DSH工作区/Qoder工作台/railway-exam/_tasks/00-项目总纲.md`、`APP-CONTRACT.md`、`C0-核心.md` 和 `C1-题库与题目页.md`，再读 `E:/DSH工作区/Qoder工作台/railway-exam/_tasks/C3-教学与错题本.md`。工作目录 `E:/DSH工作区/Qoder工作台/railway-exam`。只写 `app/src/js/views/teach.js`、`app/src/js/views/mistakes.js`、`app/src/css/teach.css`、`app/feature-reports/teach.md`。按任务卡实现五拍教学、提示阶梯、错题本/半掌握，并暴露 `window.Teach` 钩子；不要实现无尽/道具/AI。完成后用 ≤15 行回报：教学卡数、错题本规则、测试结果、截图、阻塞项。

### C4
> 请先完整阅读 `E:/DSH工作区/Qoder工作台/railway-exam/_tasks/00-项目总纲.md`、`APP-CONTRACT.md`、`C0-核心.md`，再读 `E:/DSH工作区/Qoder工作台/railway-exam/_tasks/C4-账号与同步.md`。工作目录 `E:/DSH工作区/Qoder工作台/railway-exam`。先读 Qoder Sites 的 sites-building / sites-management / sites-hosting 技能。只写 `functions/` 认证同步相关文件、`db/schema-auth.sql`、`app/src/js/auth.js`、`app/src/js/sync.js`、`app/src/js/views/account.js`、`app/src/css/account.css`、`app/tests/account-*`、`app/feature-reports/account-sync.md`。复用已有“铁路备考”站点，用 Sites 工具建后端/迁移，但**不要 prepare/publish**、不要新建第二个站点。完成后用 ≤15 行回报：账号/同步/上报完成项、测试结果、schemaRef、阻塞项。

### C5
> 请先完整阅读 `E:/DSH工作区/Qoder工作台/railway-exam/_tasks/00-项目总纲.md`、`APP-CONTRACT.md`、`C0-核心.md` 和 `C3-教学与错题本.md`，再读 `E:/DSH工作区/Qoder工作台/railway-exam/_tasks/C5-无尽道具荣誉.md`。工作目录 `E:/DSH工作区/Qoder工作台/railway-exam`。只写 `app/src/js/views/run.js`、`app/src/js/views/honor.js`、`app/src/js/items.js`、`app/src/css/run.css`、`app/feature-reports/run-items-honor.md`。按任务卡实现无尽模式、特殊房间、道具、掉落、商店、荣誉；不要发布/构建。完成后用 ≤15 行回报：玩法参数、道具/称号、测试结果、截图、阻塞项。

### C6
> 请先完整阅读 `E:/DSH工作区/Qoder工作台/railway-exam/_tasks/00-项目总纲.md`、`APP-CONTRACT.md`、`C0-核心.md` 和 `C4-账号与同步.md`，再读 `E:/DSH工作区/Qoder工作台/railway-exam/_tasks/C6-AI追问.md`。工作目录 `E:/DSH工作区/Qoder工作台/railway-exam`。先读 Qoder Sites 的 Functions/Secrets 和迁移参考。只写 `functions/ai.mjs`、`functions/ai-bank.mjs`、`functions/ai-kp.mjs`、`db/schema-ai.sql`、`app/scripts/build-ai-bank.mjs`、`app/src/js/ai.js`、`app/src/css/ai.css`、`app/tests/ai-*`、`app/feature-reports/ai.md`，并在 C4 的 `functions/router.mjs` 中只追加 AI 路由块。**不要把 LLM_API_KEY 写进前端/日志/报告**；不要发布。完成后用 ≤15 行回报：代理/抽屉、范围测试、无 Key 降级、测试结果、阻塞项。

## 给 C0 的集成指令（每批完成后发）

- 第 1 波后：`C1/C2 完成，集成检查点 1`
- 第 2 波后：`C3/C4 完成，集成检查点 2（部署后端/迁移/Secret）`
- 第 3 波后：`C5/C6 完成，集成检查点 3`

C0 的集成步骤在 `C0-核心.md` 最后一节，包含后端部署、Secret、验收和发布前检查。

## 冲突与红线

- 只有 C0 改 `index.html`、`app.js`、`store.js`、`data.js`、`base.css`、`build.mjs`、`dist/`、站点发布。
- C1–C6 只改自己名下文件；发现别人的 bug 写进自己的报告，不要直接改。
- 不要改 `_build/`、`_bank/`、`_source/`、`exam1-data.js`。
- 不要新建第二个 Qoder 站点；不要改站点公开范围。
- 密码/会话/LLM Key/数据库凭据只放服务端；前端、localStorage、日志、报告、聊天里都不能出现。
- 不做付费、抽卡付费、社交排名；不抓取登录/付费网站；不复制受版权保护的书。
- 答案仍以题库解析为准；AI 只做学习辅助，明确“可能出错”。

## 最终组装（主会话 T14）

- 跑全量 schema/重复/图片存在性校验；
- 抽查答案与解析一致性，汇总 `defects` 和低置信题；
- 验收 480 题、42 KP、30 天计划、教学、错题本、账号同步、无尽/道具/荣誉、AI 降级与真实调用；
- 发布最终站点，给你：链接、题库统计、待人工确认清单、导出备份、DELIVERY.md。
