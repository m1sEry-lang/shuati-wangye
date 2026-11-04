import fs from 'node:fs';
const P = 'app/src/data/teach-steps.js';
const src = fs.readFileSync(P, 'utf8');
globalThis.window = globalThis;
(0, eval)(src);
const T = globalThis.TeachSteps;
(0, eval)(fs.readFileSync('_build/data/kp-data.js', 'utf8'));
const order = globalThis.KP_DATA.map(k => k.code).filter(c => T[c]);

let n = 0, changed = 0;
order.forEach(code => {
  T[code].steps.forEach(s => {
    const target = n % 4;
    if (s.correct !== target) {
      const tmp = s.choices[s.correct];
      s.choices[s.correct] = s.choices[target];
      s.choices[target] = tmp;
      s.correct = target;
      changed++;
    }
    n++;
  });
});

const head = src.slice(0, src.indexOf('(function () {'));
const body = `(function () {\n  'use strict';\n\n  window.TeachSteps = `
  + JSON.stringify(T, null, 2).split('\n').map((l, i) => (i === 0 ? l : '  ' + l)).join('\n')
  + `;\n\n})();\n`;
fs.writeFileSync(P, head + body, 'utf8');

const d = { A: 0, B: 0, C: 0, D: 0 };
order.forEach(c => T[c].steps.forEach(s => d['ABCD'[s.correct]]++));
console.log('共', n, '步，调整了', changed, '步');
console.log('步骤答案分布:', JSON.stringify(d));
