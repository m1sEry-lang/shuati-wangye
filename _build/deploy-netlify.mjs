/* deploy-netlify.mjs — 把 app/dist 全量同步到 Netlify 站点
 *
 * 为什么用它：
 *   Netlify Drop 是浏览器里拖文件夹，本机没有凭据，脚本替不了。
 *   有了 Personal Access Token 就能走 API：整站替换式部署，
 *   **缺的补上、变的更新、本地已删除的自动删掉**，一次到位。
 *
 * Token 读取顺序（不落盘、不打印）：
 *   1) 环境变量 NETLIFY_AUTH_TOKEN
 *   2) 文件 C:/Users/<你>/.netlify-token（一行纯 token，不要引号）
 *
 * 用法：
 *   node _build/deploy-netlify.mjs              # 预演：只校验 token、解析站点、统计差异
 *   node _build/deploy-netlify.mjs --apply      # 真正部署
 *   node _build/deploy-netlify.mjs --site=other-name --apply
 */
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import os from 'node:os';

const ROOT = process.cwd();
const DIST = path.join(ROOT, 'app', 'dist');
const API = 'https://api.netlify.com/api/v1';

const APPLY = process.argv.includes('--apply');
const siteArg = (process.argv.find((a) => a.startsWith('--site=')) || '').split('=')[1];
const SITE_NAME = siteArg || 'astonishing-tartufo-509d7d';

function readToken() {
  if (process.env.NETLIFY_AUTH_TOKEN) return process.env.NETLIFY_AUTH_TOKEN.trim();
  const file = path.join(os.homedir(), '.netlify-token');
  if (fs.existsSync(file)) {
    const t = fs.readFileSync(file, 'utf8').trim();
    if (t) return t;
  }
  return '';
}

const TOKEN = readToken();
if (!TOKEN) {
  console.error('没有找到 Netlify token。');
  console.error('做法一：把 token 写进 ' + path.join(os.homedir(), '.netlify-token') + '（一行，不要引号）');
  console.error('做法二：先 export NETLIFY_AUTH_TOKEN=xxx 再跑本脚本');
  process.exit(2);
}

/* 常见误填：把文件路径当成 token 写进去了 */
if (/^[A-Za-z]:[\\/]/.test(TOKEN) || TOKEN.length < 20) {
  console.error('读到的内容不像 Netlify token（长度 ' + TOKEN.length + '，以 "' + TOKEN.slice(0, 3) + '" 开头）。');
  console.error('看起来填成了文件路径或别的东西。token 是在 Netlify 面板 New access token 后生成的那一串，');
  console.error('通常以 nfp_ 开头，或者是一段 40 位以上的十六进制字符串。');
  console.error('文件：' + (process.env.NETLIFY_AUTH_TOKEN ? '(环境变量 NETLIFY_AUTH_TOKEN)' : path.join(os.homedir(), '.netlify-token')));
  process.exit(2);
}

const authHeaders = { Authorization: 'Bearer ' + TOKEN };

async function api(pathname, opts = {}) {
  const res = await fetch(API + pathname, { ...opts, headers: { ...authHeaders, ...(opts.headers || {}) } });
  if (!res.ok) {
    const text = await res.text().catch(() => '');
    throw new Error(`${opts.method || 'GET'} ${pathname} → ${res.status} ${text.slice(0, 200)}`);
  }
  const ct = res.headers.get('content-type') || '';
  return ct.includes('json') ? res.json() : res.text();
}

function walk(dir, base = '', out = []) {
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    const rel = base ? base + '/' + e.name : e.name;
    if (e.isDirectory()) walk(path.join(dir, e.name), rel, out);
    else out.push('/' + rel);
  }
  return out;
}
const sha1 = (buf) => crypto.createHash('sha1').update(buf).digest('hex');

if (!fs.existsSync(DIST)) {
  console.error('找不到构建产物：' + DIST + '，先跑 node app/build.mjs');
  process.exit(2);
}

/* 1. 找站点 */
const sites = await api('/sites?per_page=200');
const site = sites.find((s) => s.name === SITE_NAME || s.custom_domain === SITE_NAME);
if (!site) {
  console.error(`账号下没有找到站点「${SITE_NAME}」。现有站点：`);
  sites.forEach((s) => console.error('  - ' + s.name + '  url=' + s.url));
  process.exit(3);
}
console.log('站点：' + site.name + '  id=' + site.id);
console.log('当前线上：' + (site.published_deploy ? site.published_deploy.id : '(从未发布)'));

/* 2. 本地文件指纹 */
const files = walk(DIST);
const manifest = {};
for (const f of files) {
  manifest[f] = sha1(fs.readFileSync(path.join(DIST, f.slice(1))));
}
console.log('本地文件：' + files.length + ' 个，共 ' + (files.reduce((n, f) => n + fs.statSync(path.join(DIST, f.slice(1))).size, 0) / 1048576).toFixed(2) + ' MB');

if (!APPLY) {
  console.log('\n预演结束（没上传任何东西）。加 --apply 才会真正部署。');
  process.exit(0);
}

/* 3. 创建 deploy（Netlify 会告知只缺哪些文件） */
const deploy = await api(`/sites/${site.id}/deploys`, {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({ files: manifest })
});
console.log('deploy id：' + deploy.id + '  需上传：' + (deploy.required || []).length + ' / ' + files.length);

/* 4. 只上传 Netlify 说缺的（内容相同的会命中缓存） */
const bySha = {};
for (const f of files) bySha[manifest[f]] = f;
const required = deploy.required || [];
let done = 0;
for (const sha of required) {
  const rel = bySha[sha];
  if (!rel) continue;
  const buf = fs.readFileSync(path.join(DIST, rel.slice(1)));
  const res = await fetch(`${API}/deploys/${deploy.id}/files${rel}`, {
    method: 'PUT',
    headers: { ...authHeaders, 'Content-Type': 'application/octet-stream' },
    body: buf
  });
  if (!res.ok) {
    console.error('  ✗ ' + rel + ' → ' + res.status);
    process.exit(4);
  }
  done++;
  if (done % 25 === 0) console.log('  已上传 ' + done + '/' + required.length);
}
console.log('上传完成：' + done + ' 个文件');

/* 5. 等 ready */
let state = deploy.state;
for (let i = 0; i < 60 && state !== 'ready'; i++) {
  await new Promise((r) => setTimeout(r, 2000));
  const d = await api(`/deploys/${deploy.id}`);
  state = d.state;
  process.stdout.write('  状态：' + state + '\r');
}
console.log('\n最终状态：' + state);
if (state === 'ready') {
  const s = await api(`/sites/${site.id}`);
  console.log('线上地址：' + s.url);
  console.log('ssl_url：' + s.ssl_url);
} else {
  console.error('部署未完成，去 Netlify 面板看日志。');
  process.exit(5);
}
