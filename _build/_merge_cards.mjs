/* 把 20 张教学卡里的「公式 + 常见错误」并进 teach-steps.js 的 card 字段
 * 只搬这两块；why / concept_steps / worked_example 属于讲授式解析，按用户裁定丢弃 */
import fs from 'node:fs';

const P = 'app/src/data/teach-steps.js';
const src = fs.readFileSync(P, 'utf8');
globalThis.window = globalThis;
(0, eval)(src);
(0, eval)(fs.readFileSync('app/src/data/kp-teach.js', 'utf8'));

const cards = (globalThis.KP_TEACH && globalThis.KP_TEACH.cards) || [];
const T = globalThis.TeachSteps;

let merged = 0, fCount = 0, mCount = 0;
cards.forEach((c) => {
  const L = T[c.code];
  if (!L) return;
  const formulas = (c.formulas || []).map(String).filter(Boolean);
  const mistakes = (c.common_mistakes || [])
    .filter((m) => m && m.wrong)
    .map((m) => ({ wrong: String(m.wrong), why: String(m.why || ''), fix: String(m.fix || '') }));
  if (!formulas.length && !mistakes.length) return;
  L.card = { formulas, mistakes };
  merged++; fCount += formulas.length; mCount += mistakes.length;
});

const head = src.slice(0, src.indexOf('(function () {'));
const body = `(function () {\n  'use strict';\n\n  window.TeachSteps = `
  + JSON.stringify(T, null, 2).split('\n').map((l, i) => (i === 0 ? l : '  ' + l)).join('\n')
  + `;\n\n})();\n`;
fs.writeFileSync(P, head + body, 'utf8');

console.log('合并', merged, '课 | 公式', fCount, '条 | 常见错误', mCount, '条');
