import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const APP = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
globalThis.window = globalThis;
const mem = {};
globalThis.localStorage = {
  getItem: k => (k in mem ? mem[k] : null),
  setItem: (k, v) => { mem[k] = String(v); },
  removeItem: k => { delete mem[k]; }
};
globalThis.App = { emit() {}, toast() {}, todayISO() { return new Date().toISOString().slice(0, 10); } };

function load(rel) { (0, eval)(fs.readFileSync(path.join(APP, rel), 'utf8')); }
['src/data/exam1-data.js', 'src/data/exam2-data.js', 'src/data/exam4-data.js', 'src/data/exam5-data.js', 'src/data/kp-data.js', 'src/data/kp-teach.js'].forEach(load);
['src/js/store.js', 'src/js/data.js', 'src/js/plan.js'].forEach(load);

let pass = 0, fail = 0;
function ok(name, cond, extra) {
  if (cond) pass++;
  else { fail++; console.log('  ✗ ' + name + (extra === undefined ? '' : '  → ' + JSON.stringify(extra))); }
}

function baseState() {
  Store.reset();
  return Store.get();
}

function prereqBad(list) {
  const pos = {};
  list.forEach((code, i) => { pos[code] = i; });
  const bad = [];
  list.forEach(code => {
    const kp = Data.kp(code);
    (kp && kp.prereq || []).forEach(pre => {
      if (pos[pre] !== undefined && pos[pre] > pos[code]) bad.push(code + '<' + pre);
    });
  });
  return bad;
}

function checkPlan(label, today) {
  const p = Plan.build(Store.get());
  const learnDays = p.days.filter(d => d.type === 'learn');
  const learnCodes = learnDays.flatMap(d => d.kps.map(m => m.code));

  ok(label + '：学习日单日 ≤2', learnDays.every(d => d.kps.length <= 2),
    learnDays.map(d => d.kps.length).join(','));

  const future = learnDays.filter(d => d.date >= today);
  ok(label + '：今天及以后学习日无空洞', future.every(d => d.kps.length > 0),
    future.map(d => d.day + ':' + d.kps.length).join(' '));

  const bad = prereqBad(learnCodes);
  ok(label + '：学习日前置顺序无倒置', bad.length === 0, bad.slice(0, 8));

  const all = learnCodes.concat(p.backlog);
  ok(label + '：全部 KP 覆盖且不重复',
    new Set(all).size === Data.kps().filter(k => k.plan !== false).length && new Set(learnCodes).size === learnCodes.length,
    { learn: learnCodes.length, dup: learnCodes.length - new Set(learnCodes).size, backlog: p.backlog.length, uniq: new Set(all).size });

  /* 复习日只回顾“本周原始分配”，列出顺序也应保持前置关系（同一学习日内不反向） */
  const reviewBad = [];
  p.days.filter(d => d.type === 'review').forEach(d => {
    const codes = d.kps.map(m => m.code);
    prereqBad(codes).forEach(b => reviewBad.push('D' + d.day + ':' + b));
  });
  ok(label + '：复习日回顾列表顺序无倒置', reviewBad.length === 0, reviewBad.slice(0, 8));

  ok(label + '：todayDate 等于覆盖日期', p.todayDate === today, p.todayDate);
  return p;
}

/* 正常开始日 */
window.__todayOverride = '2026-10-28';
baseState();
checkPlan('10-28 正常', '2026-10-28');

/* 落后 3 天：已开始 6 个 KP，其余顺延 */
window.__todayOverride = '2026-10-31';
baseState();
Data.kps().slice(0, 6).forEach(kp => {
  Store.update(s => { s.kp[kp.code] = { seen: true, attempts: 4, correct: 3, mastery: 0.7, lastAt: '2026-10-30' }; });
});
const behind = checkPlan('10-31 落后', '2026-10-31');
ok('10-31：确实发生过顺延', behind.rescheduledDays.length > 0, behind.rescheduledDays);

/* 严重落后 */
window.__todayOverride = '2026-11-20';
baseState();
Data.kps().slice(0, 4).forEach(kp => {
  Store.update(s => { s.kp[kp.code] = { seen: true, attempts: 5, correct: 1, mastery: 0.3, lastAt: '2026-11-19' }; });
});
const severe = checkPlan('11-20 严重落后', '2026-11-20');
ok('11-20：确实有 backlog', severe.backlog.length > 0, severe.backlog.length);

/* 临近结束：学习日全部过去，未开始的进 backlog */
window.__todayOverride = '2026-11-26';
baseState();
const ending = checkPlan('11-26 收尾', '2026-11-26');
ok('11-26：未开始的全部进 backlog', ending.backlog.length === Data.kps().filter(function (k) { return k.plan !== false; }).length, ending.backlog.length);

delete window.__todayOverride;
console.log(`\nplan-regression: ${pass} 通过, ${fail} 失败`);
process.exit(fail ? 1 : 0);
