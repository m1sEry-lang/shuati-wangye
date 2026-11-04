/* stats.mjs — 只读统计：题量、知识点缺口、教学脚本规模。
 * 用法：node app/tools/stats.mjs [--json]
 * 数据来源：app/src/data/*.js（浏览器全局脚本，这里用 vm 沙箱装载）
 */
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', '..');
const DATA = path.join(ROOT, 'app', 'src', 'data');

const ctx = { console };
ctx.window = ctx;
ctx.globalThis = ctx;
vm.createContext(ctx);

for (const f of fs.readdirSync(DATA).filter(n => n.endsWith('.js')).sort()) {
  vm.runInContext(fs.readFileSync(path.join(DATA, f), 'utf8'), ctx, { filename: f });
}

const BANKS = ['BANK_DATA', 'BANK_EXTRA_DATA', 'EXAM1_DATA', 'EXAM2_DATA', 'EXAM3_DATA'];
const banks = {};
for (const n of BANKS) banks[n] = Array.isArray(ctx[n]) ? ctx[n].length : 0;
const total = Object.values(banks).reduce((a, b) => a + b, 0);

const all = BANKS.flatMap(n => ctx[n] || []);
const byKp = {};
for (const q of all) byKp[q.kp] = (byKp[q.kp] || 0) + 1;

const kps = ctx.KP_DATA || [];
const gaps = [];
let gapTotal = 0;
for (const k of kps) {
  const have = byKp[k.code] || 0;
  const target = k.target_count || 10;
  const gap = Math.max(0, target - have);
  gapTotal += gap;
  if (gap > 0) gaps.push({ code: k.code, name: k.name, subject: k.subject, have, target, gap });
}

const steps = ctx.TeachSteps || {};
const keys = Object.keys(steps);
let stepSum = 0, practiceSum = 0;
const answerPos = [0, 0, 0, 0];
const noPractice = [];
for (const k of keys) {
  const l = steps[k];
  stepSum += (l.steps || []).length;
  practiceSum += (l.practice || []).length;
  if (!(l.practice || []).length) noPractice.push(k);
  if (typeof l.answer === 'number') answerPos[l.answer]++;
}

const defects = all.filter(q => Array.isArray(q.defects) && q.defects.length).length;

const report = {
  questions: { total, bySource: banks, byKp },
  kps: { total: kps.length, belowTarget: gaps.length, gapTotal, gaps: gaps.sort((a, b) => b.gap - a.gap) },
  lessons: {
    count: keys.length, steps: stepSum, practiceRefs: practiceSum,
    answerDistribution: { A: answerPos[0], B: answerPos[1], C: answerPos[2], D: answerPos[3] },
    withoutPractice: noPractice, withCard: keys.filter(k => steps[k].card).length,
  },
  flagged: defects,
};

if (process.argv.includes('--json')) {
  console.log(JSON.stringify(report, null, 2));
  process.exit(0);
}

console.log('题库   ', total, '题  ', Object.entries(banks).map(([k, v]) => `${k.replace('_DATA', '')}=${v}`).join(' '));
console.log('知识点 ', kps.length, '个，未达目标', gaps.length, '个，缺口', gapTotal, '题');
console.log('教学课 ', keys.length, '课 /', stepSum, '步 / 同类题引用', practiceSum, '条');
console.log('答案分布', JSON.stringify(report.lessons.answerDistribution), '(主选项)');
console.log('存疑题 ', defects, '道');
if (gaps.length) {
  console.log('\n缺口最大的 10 个知识点：');
  for (const g of report.kps.gaps.slice(0, 10)) {
    console.log(`  ${g.code}  ${g.name}  ${g.have}/${g.target}  缺 ${g.gap}  [${g.subject}]`);
  }
}
if (noPractice.length) console.log('\n没有同类题的课：', noPractice.join(', '));
