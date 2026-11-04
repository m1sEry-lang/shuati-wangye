# T22 让脚本能部署到 Netlify（配置说明）

> 时间：2026-11-02
> 目的：把 `app/dist` 全量同步到旧 Netlify 站点，补上缺的、更新过期的、删掉本地已不存在的

---

## 1. 为什么之前不行

你一直用的是 **Netlify Drop**：打开 netlify.com/drop，把文件夹拖进浏览器窗口，Netlify 在网页里完成上传。

这条路径有两个特点，决定了脚本替不了：

1. **凭据在浏览器里**。登录态存在浏览器的 cookie / localStorage 中，本机磁盘上没有可用的 API 凭据。
2. **本机没装 Netlify CLI**（`netlify` 命令）。就算装了，它也需要先 `netlify login` 走一遍浏览器授权。

所以上次发布我走的是平台的托管通道（`workbuddy_sites_deploy`），那是另一套账号和域名，碰不到你的 Netlify 站点。

**要让我能直接部署，只缺一样东西：一个 Netlify Personal Access Token。**

---

## 2. 创建 token（大约 1 分钟）

1. 浏览器打开并登录 Netlify：https://app.netlify.com
2. 右上角头像 → **User settings**
3. 左侧菜单 **Applications** → 页面里 **Personal access tokens**
   （直达链接：https://app.netlify.com/user/applications#personal-access-tokens）
4. 点 **New access token**
5. 名字随便填，比如 `railway-exam-deploy`
6. 创建后**只显示一次**，立刻复制

> Token 等同于账号密码里「只能改这一个站点」的那部分权限。别贴到聊天里、别提交进代码。随时可以在同一页面 Revoke。

---

## 3. 存到本机（不要贴进聊天）

把复制到的 token 存成一个文件，**一行纯 token，不要引号、不要空格**：

```
C:\Users\qq295_5e1whg3\.netlify-token
```

命令行做法（把 `粘贴到这里` 换成真 token）：

```bash
printf '%s' '粘贴到这里' > "C:/Users/qq295_5e1whg3/.netlify-token"
```

脚本读取顺序：先看环境变量 `NETLIFY_AUTH_TOKEN`，再看上面这个文件。

---

## 4. 部署脚本

`_build/deploy-netlify.mjs`，已写好并验证过读取逻辑。

```bash
cd "D:/AI 工作台/workbuddy工作台/railway-exam-v2"

# 预演：只校验 token、找到站点、统计本地文件，不上传
node _build/deploy-netlify.mjs

# 真正部署
node _build/deploy-netlify.mjs --apply
```

工作方式：走 Netlify 的**整站替换式部署**（digest deploy）。

1. 把 `app/dist` 里每个文件算出 SHA1，一次性提交清单
2. Netlify 返回「哪几个文件它没有」——只上传这些，内容相同的命中缓存不重传
3. 部署完成的站点内容 = 清单里的内容

这一步天然满足你要的三件事：

| 你的要求 | 机制 |
|---|---|
| 缺的补上 | 清单里有、线上没有 → 出现在 `required` 里被上传 |
| 过期的更新 | 内容变了 SHA1 就变 → 重新上传 |
| 本地已删的删掉 | 整站替换，清单里没有的路径在线上消失 |

---

## 5. 部署前会先跑的安全检查

```bash
node app/build.mjs                        # 重新构建
node app/tools/core-smoke.mjs             # 81 通过
node app/tools/plan-regression.mjs        # 27 通过
```

构建红线：`app/dist` 不含 `functions/`、`db/`、`schema*.sql`、`tests/`、`.env`、密钥文件。
密钥只存在 `C:\Users\qq295_5e1whg3\.netlify-token`，在项目目录之外，不会被 `app/build.mjs` 打包。

---

## 6. 不想建 token 的替代方案

直接把 `app/dist` 整个文件夹拖进 https://app.netlify.com/drop 也能达到同样效果（整站替换），
只是每次都要手动操作，而且我无法替你校验线上结果。

---

## 7. 两个链接的关系

| 链接 | 状态 | 更新方式 |
|---|---|---|
| `railway-exam-63366.app.workbuddy.host` | 最新（`20261102142033`，457 文件已逐个校验） | 平台发布通道 |
| `astonishing-tartufo-509d7d.netlify.app` | 停在 10-31，缺 4 个文件、14 个过期 | 本脚本或拖拽 |

配好 token 后我把第二个也推到最新，两边就一致了。
