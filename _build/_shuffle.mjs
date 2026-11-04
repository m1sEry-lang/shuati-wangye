import fs from 'node:fs';
const P = 'app/src/data/teach-steps.js';
const src = fs.readFileSync(P, 'utf8');
globalThis.window = globalThis;
(0, eval)(src);
const T = globalThis.TeachSteps;

/* 载入 KP 顺序，保证每次运行结果一致 */
['_build/data/kp-data.js'].forEach(f => (0, eval)(fs.readFileSync(f, 'utf8')));
const order = globalThis.KP_DATA.map(k => k.code).filter(c => T[c]);

const log = [];
order.forEach((code, i) => {
  const L = T[code];
  const target = i % 4;
  if (L.answer !== target) {
    const tmp = L.options[L.answer];
    L.options[L.answer] = L.options[target];
    L.options[target] = tmp;
    log.push(`${code}: ${'ABCD'[L.answer]} → ${'ABCD'[target]}`);
    L.answer = target;
  }
});

/* 保留文件头部的规范说明注释，正文重新生成 */
const head = src.slice(0, src.indexOf('(function () {'));
const body = `(function () {\n  'use strict';\n\n  window.TeachSteps = `
  + JSON.stringify(T, null, 2).split('\n').map((l, i) => (i === 0 ? l : '  ' + l)).join('\n')
  + `;\n\n})();\n`;
fs.writeFileSync(P, head + body, 'utf8');

const dist = { A: 0, B: 0, C: 0, D: 0 };
order.forEach(c => dist['ABCD'[T[c].answer]]++);
console.log('调整了', log.length, '课');
console.log('新分布:', JSON.stringify(dist));
