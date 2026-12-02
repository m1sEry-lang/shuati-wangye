/* deploy-edgeone.mjs — 把 app/dist 发布到 EdgeOne Pages（腾讯国际站 edgeone.ai）
 *
 * 为什么换：2026-12-02 Netlify 免费版 300 credits 用光（部署 15 credits/次、
 * 带宽 20 credits/GB），一天发 6 次就把额度吃掉了。EdgeOne 免费版不限流量、
 * 不限请求，只有构建次数有限额；我们走 CLI 直接上传，不占构建次数。
 *
 * 用法：
 *   node _build/deploy-edgeone.mjs                  # 用 token 发布到正式项目
 *   node _build/deploy-edgeone.mjs --preview        # 发到 preview 环境
 *   node _build/deploy-edgeone.mjs --anonymous      # 匿名临时项目（1 小时有效，需认领）
 *
 * Token：放在 C:\Users\<你>\.edgeone-token（项目目录外，不会被 build 打包、不进 git），
 *        或环境变量 EDGEONE_API_TOKEN。
 *        获取：EdgeOne Pages 控制台 → API Token → 创建（可设 1 天~1 年有效期）
 *
 * 加速区域 --area overseas：不含中国大陆节点，因此**不需要 ICP 备案**。
 * 要换成带大陆节点的 global，必须先完成备案。
 */
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const dist = path.join(root, 'app/dist');
const PROJECT = 'railway-exam';
const AREA = 'overseas';

if (!fs.existsSync(path.join(dist, 'index.html'))) {
  console.error('找不到 ' + dist + '/index.html，先跑 node app/build.mjs');
  process.exit(1);
}

const anonymous = process.argv.includes('--anonymous');
const preview = process.argv.includes('--preview');

function readToken() {
  if (process.env.EDGEONE_API_TOKEN) return process.env.EDGEONE_API_TOKEN.trim();
  const p = path.join(os.homedir(), '.edgeone-token');
  if (fs.existsSync(p)) return fs.readFileSync(p, 'utf8').trim();
  return '';
}

const args = ['-y', 'edgeone', 'pages', 'deploy', 'app/dist', '--area', AREA, '--json'];
if (anonymous) {
  args.push('--anonymous', '--site', 'global');
} else {
  const token = readToken();
  if (!token) {
    console.error('缺 API Token。二选一：');
    console.error('  1) 把 token 写进 ' + path.join(os.homedir(), '.edgeone-token'));
    console.error('  2) 设置环境变量 EDGEONE_API_TOKEN');
    console.error('获取：EdgeOne Pages 控制台 → API Token → 创建');
    process.exit(1);
  }
  args.push('-n', PROJECT, '-t', token);
  if (preview) args.push('-e', 'preview');
}

console.log('▶ 上传 app/dist → EdgeOne Pages（' + (anonymous ? '匿名临时项目' : PROJECT) + '）');
let out = '';
try {
  // shell:false + npx.cmd：参数按数组逐个传，不会被路径里的空格截断
  out = execFileSync('npx.cmd', args, { encoding: 'utf8', maxBuffer: 64 * 1024 * 1024, cwd: root });
} catch (e) {
  console.error('部署失败：');
  console.error((e.stdout || '') + (e.stderr || ''));
  process.exit(1);
}

const lines = out.split('\n').filter((l) => l.trim().startsWith('{'));
const last = lines.length ? lines[lines.length - 1] : '';
let res = {};
try {
  res = JSON.parse(last);
} catch (e) {
  console.log(out);
  process.exit(1);
}

console.log('\n════════ 部署完成 ════════');
console.log('项目：' + (res.projectId || PROJECT));
console.log('链接：' + (res.url || '（未返回）'));
if (res.anonymousToken) {
  console.log('\n⚠️ 这是匿名临时项目，1 小时内必须认领，否则自动删除：');
  console.log('   认领：' + res.claimUrl);
  console.log('   截止：' + res.expiresAt);
} else {
  console.log('\n⚠️ 受保护链接：必须带上 ?eo_token=... 才能打开，去掉参数会 401。');
  console.log('   要让别人也能访问，去控制台把项目设为公开访问。');
}
