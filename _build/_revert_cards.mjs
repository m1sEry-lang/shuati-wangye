/* 回滚：把 teach-steps.js 里合并进来的 card 字段全部移除 */
import fs from 'node:fs';
const P = 'app/src/data/teach-steps.js';
const src = fs.readFileSync(P, 'utf8');
globalThis.window = globalThis;
(0, eval)(src);
const T = globalThis.TeachSteps;
let n = 0;
Object.keys(T).forEach((code) => {
  if (T[code].card) { delete T[code].card; n++; }
});
const head = src.slice(0, src.indexOf('(function () {'));
const body = `(function () {\n  'use strict';\n\n  window.TeachSteps = `
  + JSON.stringify(T, null, 2).split('\n').map((l, i) => (i === 0 ? l : '  ' + l)).join('\n')
  + `;\n\n})();\n`;
fs.writeFileSync(P, head + body, 'utf8');
console.log('移除 card 的课数:', n);
