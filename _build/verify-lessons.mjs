/* verify-lessons.mjs — 教学脚本自检
 *
 * 检查：42 个知识点是否都有脚本；每题结构是否合法；同类题 id 是否真实存在。
 * 用法：node _build/verify-lessons.mjs
 */
import fs from 'node:fs';
import path from 'node:path';

const ROOT = process.cwd();
globalThis.window = globalThis;
const load = (rel) => (0, eval)(fs.readFileSync(path.join(ROOT, rel), 'utf8'));
['_build/data/exam1-data.js', '_build/data/exam2-data.js', '_build/data/exam3-data.js',
  '_build/data/bank-data.js', '_build/data/bank-extra-data.js', '_build/data/kp-data.js',
  '_build/data/teach-steps.js'].forEach(load);

const T = globalThis.TeachSteps;
const KPS = globalThis.KP_DATA.map((k) => k.code);
const ALL = new Set([].concat(EXAM1_DATA, EXAM2_DATA, EXAM3_DATA, BANK_DATA, BANK_EXTRA_DATA).map((q) => q.id));

let pass = 0, fail = 0;
const ok = (n, c, extra) => { if (c) pass++; else { fail++; console.error('  ✗ ' + n + (extra === undefined ? '' : ' → ' + JSON.stringify(extra))); } };

/* 1. 覆盖 */
const missing = KPS.filter((c) => !T[c]);
ok('42 个知识点全部有脚本', missing.length === 0, missing);
const extra = Object.keys(T).filter((c) => KPS.indexOf(c) < 0);
ok('没有多余的知识点键', extra.length === 0, extra);

/* 2. 逐课结构 */
for (const code of KPS) {
  const L = T[code];
  if (!L) continue;
  ok(code + ' code 字段一致', L.code === code, L.code);
  ok(code + ' 有名称', typeof L.name === 'string' && L.name.length > 0);
  ok(code + ' 题干非空', typeof L.stem === 'string' && L.stem.trim().length > 10);
  ok(code + ' 四选项', Array.isArray(L.options) && L.options.length === 4, L.options && L.options.length);
  ok(code + ' 选项互异', new Set(L.options).size === (L.options || []).length);
  ok(code + ' answer 下标合法', Number.isInteger(L.answer) && L.answer >= 0 && L.answer < 4, L.answer);
  ok(code + ' 有完整解法', typeof L.solution === 'string' && L.solution.length > 10);
  ok(code + ' 步数 2–5', Array.isArray(L.steps) && L.steps.length >= 2 && L.steps.length <= 5, L.steps && L.steps.length);

  (L.steps || []).forEach((s, i) => {
    const tag = code + ' 第' + (i + 1) + '步';
    ok(tag + ' 有标题', typeof s.title === 'string' && s.title.length > 2);
    ok(tag + ' 有讲解', typeof s.say === 'string' && s.say.length > 15);
    ok(tag + ' 有提问', typeof s.ask === 'string' && s.ask.length > 4);
    ok(tag + ' 四选项', Array.isArray(s.choices) && s.choices.length === 4, s.choices && s.choices.length);
    ok(tag + ' 选项互异', new Set(s.choices || []).size === (s.choices || []).length);
    ok(tag + ' correct 合法', Number.isInteger(s.correct) && s.correct >= 0 && s.correct < 4, s.correct);
    ok(tag + ' 有 hint', typeof s.hint === 'string' && s.hint.length > 8);
    ok(tag + ' 有 why', typeof s.why === 'string' && s.why.length > 15);
    /* hint 不能直接泄露正确选项原文 */
    const right = (s.choices || [])[s.correct] || '';
    if (right.length >= 3) ok(tag + ' hint 未直接泄露答案', s.hint.indexOf(right) < 0, right);
  });

  /* 3. 同类题 */
  ok(code + ' practice 是数组', Array.isArray(L.practice));
  (L.practice || []).forEach((id) => ok(code + ' 同类题存在 ' + id, ALL.has(id)));
  (L.practice || []).forEach((id) => ok(code + ' 同类题不是本课例题 ' + id, id !== L.qid));
}

/* 3.5 答案分布（防止所有正确答案都排在第一项） */
const letterCount = { A: 0, B: 0, C: 0, D: 0 };
KPS.forEach((c) => { if (T[c]) letterCount['ABCD'[T[c].answer]]++; });
Object.keys(letterCount).forEach((L) => {
  ok('主选项答案 ' + L + ' 数量合理', letterCount[L] >= 8, letterCount);
});
const stepCount = { A: 0, B: 0, C: 0, D: 0 };
KPS.forEach((c) => { if (T[c]) T[c].steps.forEach((s) => stepCount['ABCD'[s.correct]]++); });
Object.keys(stepCount).forEach((L) => {
  ok('步骤选项答案 ' + L + ' 数量合理', stepCount[L] >= 20, stepCount);
});

/* 4. 统计 */
const totalSteps = KPS.reduce((n, c) => n + (T[c] ? T[c].steps.length : 0), 0);
const withPractice = KPS.filter((c) => T[c] && T[c].practice.length > 0).length;
console.log('');
console.log('脚本数：' + Object.keys(T).length + ' / ' + KPS.length);
console.log('总步数：' + totalSteps + '，平均 ' + (totalSteps / KPS.length).toFixed(1) + ' 步/课');
console.log('配了同类题的课：' + withPractice + ' / ' + KPS.length);
console.log('主选项答案分布：' + JSON.stringify(letterCount));
console.log('步骤答案分布：' + JSON.stringify(stepCount));
const noPractice = KPS.filter((c) => T[c] && T[c].practice.length === 0);
if (noPractice.length) console.log('没有同类题的课：' + noPractice.join(' '));
console.log('\nverify-lessons: ' + pass + ' 通过, ' + fail + ' 失败');
process.exit(fail ? 1 : 0);
