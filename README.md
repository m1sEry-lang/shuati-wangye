# 铁路局校招备考 App

离线优先的 PWA：**1200 道真题** / 34 个知识点 / 30 天学习计划 / 步骤化例题教学 / AI 追问。

**纯前端，无服务器**：题目与进度存在浏览器 `localStorage`，AI 由浏览器直连 DeepSeek（Key 存在本机），没有账号与云同步（备份走导出 / 导入 JSON）。定位是 2–3 人自用。

## 在线地址

| 用途 | 地址 |
|---|---|
| 正式（平台托管） | https://railway-exam-63366.app.workbuddy.host/?sharecode=UBBDDWAJ6M |
| 备用（Netlify） | https://astonishing-tartufo-509d7d.netlify.app |

> 平台托管的静态资源裸路径返回 403，**必须带 `?sharecode=`**。

## 当前规模

数字由 `node app/tools/stats.mjs` 现场计算，不是文档摘抄。

> 2026-11-28 题库改造：AI 自编题库（bank 390 + bank-extra 78）与损坏的 exam3（51 题）已下架，改为从开源真题库导入 exam4 1110 题；同时把 8 个题量过少的知识点合并为 5 个（M15→M16、M09/M10/M11→M09、M03/M04→M03、M24/M25→M24、X01→X02），知识点 40 → 34。

| 项 | 数值 |
|---|---|
| 题库 | **1200 题，全部为真题**：真题一 45 + 真题二 45 + 开源真题库导入 1110 |
| 知识点 | **34 个**（2026-11-28 合并了 8 个题量过少的知识点） |
| 教学课 | **34 课 / 103 步**，同类题引用 101 条（已按新题库重挂） |
| 主选项答案分布 | A 10 / B 8 / C 8 / D 8（刻意打散过） |
| 未达目标题量 | 5 个知识点，缺口 **71 题**（按 target_count 口径；其中 4 个是源库不收的题型） |
| 标记存疑 | 10 道 |

## 目录结构

```
app/
  src/            源码，构建的唯一输入
    data/         题库与教学脚本（浏览器全局脚本，非模块）
    js/           路由、状态、视图
    css/          样式
    assets/       题目图片与图标
  build.mjs       src → dist，生成 service worker 预缓存清单
  tools/          core-smoke（81 项回归）/ plan-regression（27 项）/ stats
  tests/          账号合并等单元测试
  scripts/       AI 题库构建脚本
_bank/            题库源（jsonl，390 题）+ 各科报告
_build/           数据流水线：解析真题、修存疑题、补题验算、教学脚本自检、部署
_tasks/           任务书 T01–T18、项目总纲、APP-CONTRACT
docs/             项目记录（见下）
DELIVERY.md       交付说明
目录说明.md        目录带走/未带清单
```

## 常用命令

```bash
# 构建（输出 app/dist）
node app/build.mjs

# 回归
node app/tools/core-smoke.mjs          # 81 项
node app/tools/plan-regression.mjs     # 27 项

# 规模与缺口
node app/tools/stats.mjs               # 加 --json 输出结构化结果

# 内容自检
node _build/verify-lessons.mjs         # 34 课教学脚本结构 + 答案分布
node _build/verify-extra.mjs           # 自编题公式独立复算

# 发布（需要 ~/.netlify-token）
node _build/deploy-netlify.mjs         # 预演
node _build/deploy-netlify.mjs --apply # 整站替换式部署
```

## 文档

| 文件 | 内容 |
|---|---|
| [docs/01-项目发展记录.md](docs/01-项目发展记录.md) | 方案三次更迭、关键决策、返工与撤回 |
| [docs/02-待办与已知问题.md](docs/02-待办与已知问题.md) | 未结项清单、会重复踩的坑、未验证项 |
| [docs/03-对话原文.md](docs/03-对话原文.md) | 2026-11-01 → 11-03 的完整对话（28 轮） |
| [DELIVERY.md](DELIVERY.md) | 交付状态、两站点差异、验收记录 |

## 说明

- **不要重新提出云端后端方案**（Qoder / ECS / 自建服务器）：该账户后端站点配额为 0，且 2–3 人自用不值得，已明确否决。
- 本仓库不含 `_source/`（270 MB 扫描件）、`app/dist/`（可重建）、`_build/assets/`（与 `src/assets` 重复的中间件）、`_legacy/`（已废弃后端的死测试）。细节见 [docs/02](docs/02-待办与已知问题.md#四本仓库不含的东西)。
