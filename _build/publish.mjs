/* publish.mjs — 一条命令：构建 + 同步 Netlify（默认链接）
 *
 * 背景：2026-12-01 用户指定 Netlify 为默认链接。此前只发平台通道、
 * 忘了跑 Netlify，导致两个域名版本分叉，用户两天看不到新功能。
 *
 * 用法：node _build/publish.mjs
 *
 * 注意：平台通道 workbuddy_sites_deploy 是 MCP 工具，脚本调不了，
 * 跑完这个还要手动调一次，否则两个域名会分叉。
 */
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');

function run(label, script, args) {
  console.log('\n▶ ' + label);
  execFileSync(process.execPath, [script, ...args], { cwd: root, stdio: 'inherit' });
}

run('构建 app/dist', 'app/build.mjs', []);
run('同步 Netlify（默认链接）', '_build/deploy-netlify.mjs', ['--apply']);

const sw = fs.readFileSync(path.join(root, 'app/dist/sw.js'), 'utf8');
const ver = /VERSION = '([^']+)'/.exec(sw);

console.log('\n════════ 发布完成 ════════');
console.log('版本：' + (ver ? ver[1] : '未知'));
console.log('默认（Netlify）：https://astonishing-tartufo-509d7d.netlify.app');
console.log('备用（平台）　：https://railway-exam-63366.app.workbuddy.host/?sharecode=UBBDDWAJ6M');
console.log('\n⚠️  平台通道仍需调用 workbuddy_sites_deploy，');
console.log('    否则两个域名版本会分叉。');
