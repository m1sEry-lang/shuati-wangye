/* tools/core-smoke.mjs — C0：store/data/plan 的 Node 冒烟测试
 * 用法：node app/tools/core-smoke.mjs
 * 只测逻辑，不碰浏览器；UI 验收另用 browser-use。
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.dirname(fileURLToPath(import.meta.url));
const APP = path.join(ROOT, '..');

globalThis.window = globalThis;
const mem = {};
globalThis.localStorage = {
  getItem: k => (k in mem ? mem[k] : null),
  setItem: (k, v) => { mem[k] = String(v); },
  removeItem: k => { delete mem[k]; }
};
globalThis.App = { emit() {}, toast() {} };

function load(rel) {
  (0, eval)(fs.readFileSync(path.join(APP, rel), 'utf8'));
}

['src/data/exam1-data.js', 'src/data/exam2-data.js', 'src/data/exam4-data.js', 'src/data/exam5-data.js', 'src/data/kp-data.js', 'src/data/kp-teach.js']
  .forEach(load);
['src/js/store.js', 'src/js/data.js', 'src/js/plan.js'].forEach(load);

/* 题目总数不再写死：等于各源数组长度之和，补题后无需改测试 */
const SRC_TOTAL = ['EXAM1_DATA', 'EXAM2_DATA', 'EXAM4_DATA', 'EXAM5_DATA']
  .reduce((n, k) => n + ((globalThis[k] || []).length), 0);

let pass = 0, fail = 0;
function ok(name, cond, extra) {
  if (cond) { pass++; }
  else { fail++; console.error('  ✗ ' + name + (extra === undefined ? '' : '  → ' + JSON.stringify(extra))); }
}
function eq(name, got, want) { ok(name, got === want, { got, want }); }

/* ---------- Data ---------- */
Store.load();
eq('Data.all 与源数组总数一致', Data.all().length, SRC_TOTAL);
eq('Data.kps 与 KP_DATA 一致', Data.kps().length, window.KP_DATA.length);
ok('KP_TEACH 卡片存在且不超出知识点数', (window.KP_TEACH.cards || []).length > 0 && (window.KP_TEACH.cards || []).length <= window.KP_DATA.length);
const suspect = Data.all().filter(Data.isSuspect);
/* 2026-12-01：新增 9 道「缺材料」存疑（原题表格未随题入库，单独看题干无法作答），
   由 _build/fix-materials.py 标记 defects，已从小考题池剔除。10 → 19 */
eq('存疑题 19 道', suspect.length, 19);
ok('存疑含 exam1-009', suspect.some(q => q.id === 'exam1-009'));
ok('存疑含 exam1-008（缺表格数据）', suspect.some(q => q.id === 'exam1-008'));
ok('存疑含 exam5-073（缺材料，小考抽到过）', suspect.some(q => q.id === 'exam5-073'));
ok('存疑含 exam4-137（统计表未入库）', suspect.some(q => q.id === 'exam4-137'));
ok('T32 已修：exam1-032 正确解 1200 落在 C 项',
  (() => { const q = Data.byId('exam1-032'); return !!q && q.answer_letters === 'C' && q.options[2] === '1200' && !Data.isSuspect(q); })());
ok('T18 已修：exam2-011 取 A(63)、exam2-027 取 D(12/18)',
  (() => {
    const a = Data.byId('exam2-011'), b = Data.byId('exam2-027');
    return !!a && !!b && a.answer_letters === 'A' && a.options[0] === '63'
      && b.answer_letters === 'D' && b.options[3] === '12/18'
      && !Data.isSuspect(a) && !Data.isSuspect(b);
  })());
ok('填空题 answer_letters 为空不算存疑',
  Data.all().filter(q => q.type === 'fill' && q.answer_letters === '' && !Data.isSuspect(q)).length > 0);
eq('byId 命中', Data.byId('exam4-001').kp, 'KP-M01');
eq('subjects 与知识点学科一致', Data.subjects().length, new Set(window.KP_DATA.map(k => k.subject)).size);
ok('filter 按 KP', Data.filter({ kp: 'KP-M13' }).length > 0);
ok('filter 按 status=new 全量', Data.filter({ status: 'new' }).length === SRC_TOTAL);
ok('filter 搜索', Data.filter({ search: '下列' }).length > 0);
eq('stats.total', Data.stats().total, SRC_TOTAL);

/* ---------- Store.recordAnswer 判分规则 ---------- */
function fresh() {
  Store.reset();
  return Store.get();
}

function rec(qid, o) { return Store.recordAnswer(qid, Object.assign({ source: 'exam4' }, o)); }

const Q = 'exam4-001';
fresh();
let r = rec(Q, { correct: true, hintTotal: 0, hintLevel: 0 });
eq('无提示答对：不进错题/不标半', [r.addedMistake, r.markedHalf].join(), 'false,false');
eq('无提示答对：correct=1', Store.get().progress[Q].correct, 1);

fresh();
r = rec(Q, { correct: true, hintTotal: 4, hintLevel: 0 });
eq('hintTotal>0 但没用提示 → 完整答对', Store.get().progress[Q].correct, 1);
eq('hintTotal>0 没用提示 → 不标半', Store.get().progress[Q].half, false);

fresh();
r = rec(Q, { correct: true, hintTotal: 1, hintLevel: 0 });
eq('hintTotal=1/hintLevel=0 不误判', Store.get().progress[Q].correct, 1);

fresh();
r = rec(Q, { correct: true, hintTotal: 4, hintLevel: 1 });
eq('用 1/4 提示 → 半掌握', Store.get().progress[Q].half, true);
eq('半掌握不计完整答对', Store.get().progress[Q].correct, 0);
eq('半掌握不进错题本', Object.keys(Store.get().mistakes).length, 0);

fresh();
r = rec(Q, { correct: true, hintTotal: 4, hintLevel: 3 });
eq('提示给到答案前一步 → 错题', Store.get().mistakes[Q].removedAt, null);
eq('错题时 correct 不涨', Store.get().progress[Q].correct, 0);

fresh();
r = rec(Q, { correct: true, hintTotal: 0, penalty: 'half' });
eq('道具提示后答对 → half', Store.get().progress[Q].half, true);

fresh();
r = rec(Q, { correct: false, hintTotal: 4, hintLevel: 0 });
eq('答错永远进错题本', !!Store.get().mistakes[Q], true);
eq('答错 wrongCount=1', Store.get().mistakes[Q].wrongCount, 1);
r = rec(Q, { correct: false });
eq('再答错 wrongCount=2 且不重复加入', Store.get().mistakes[Q].wrongCount, 2);

fresh();
rec(Q, { correct: false });
rec(Q, { correct: true, hintTotal: 4, hintLevel: 1 });
eq('错题本里用提示答对 → streak 不变', Store.get().mistakes[Q].streak, 0);
rec(Q, { correct: true, hintTotal: 0, hintLevel: 0 });
rec(Q, { correct: true, hintTotal: 0, hintLevel: 0 });
r = rec(Q, { correct: true, hintTotal: 0, hintLevel: 0 });
eq('3 连对移出错题本', r.removedMistake, true);
eq('移出后 removedAt 有值', Store.get().mistakes[Q].removedAt !== null, true);
eq('移出时正确率不足 0.8 → 仍是 learning', Store.get().progress[Q].status, 'learning');
for (let i = 0; i < 10 && Store.get().progress[Q].status !== 'mastered'; i++) rec(Q, { correct: true });
eq('正确率补上来后 mastered', Store.get().progress[Q].status, 'mastered');

fresh();
for (let i = 0; i < 3; i++) rec(Q, { correct: true });
eq('3 次全对 → mastered', Store.get().progress[Q].status, 'mastered');
rec(Q, { correct: false });
eq('有活跃错题 → 退回 learning', Store.get().progress[Q].status, 'learning');

fresh();
const kpCode = Data.byId(Q).kp;
rec(Q, { correct: true });
const k = Store.get().kp[kpCode];
eq('KP seen', k.seen, true);
eq('KP 掌握度 (1+1)/(1+2)', Math.round(k.mastery * 1000) / 1000, 0.667);

fresh();
rec(Q, { correct: true, viewedSolution: true });
eq('看完整解答 → 进错题本', !!Store.get().mistakes[Q], true);
eq('看完整解答的入本原因 → solution', Store.get().mistakes[Q].reason, 'solution');
rec('exam4-002', { correct: true, skipped: true });
eq('跳过 → 进错题本', !!Store.get().mistakes['exam4-002'], true);
eq('跳过的入本原因 → skip', Store.get().mistakes['exam4-002'].reason, 'skip');

/* ---------- 导入导出 / 同步标记 ---------- */
fresh();
rec(Q, { correct: true });
eq('recordAnswer 标脏', Store.get().sync.pending, true);
const json = Store.exportState();
Store.reset();
eq('reset 后进度清空', Object.keys(Store.get().progress).length, 0);
Store.importState(json);
eq('导入恢复进度', Store.get().progress[Q].attempts, 1);
Store.importState(json, { pending: false });
eq('导入 pending:false 不标脏', Store.get().sync.pending, false);
let threw = false;
try { Store.importState('{ 坏 JSON'); } catch (e) { threw = true; }
ok('坏 JSON 抛错', threw);
eq('抛错后原数据未破坏', Store.get().progress[Q].attempts, 1);
threw = false;
try { Store.importState(JSON.stringify({ version: 99, progress: {} })); } catch (e) { threw = true; }
ok('更高 version 的备份拒绝导入', threw);
threw = false;
try { Store.importState(JSON.stringify({ progress: {} })); } catch (e) { threw = true; }
ok('缺 version 拒绝导入', threw);
threw = false;
try { Store.importState(JSON.stringify({ version: 1, progress: {} })); } catch (e) { threw = true; }
ok('缺必需字段拒绝导入', threw);
eq('拒绝导入后原数据未破坏', Store.get().progress[Q].attempts, 1);

const rep = Store.addReport({ qid: Q, message: '答案疑似有误' });
ok('addReport 自带 id/createdAt/synced', !!rep.id && !!rep.createdAt && rep.synced === false);
eq('getReports 数量', Store.getReports().length, 1);
Store.clearDirty();
eq('clearDirty', Store.getSyncMeta().pending, false);
Store.setSyncMeta({ lastSyncedAt: 'x', version: 3 });
eq('setSyncMeta 合并', Store.getSyncMeta().version, 3);
eq('setSyncMeta 不把 pending 变 true', Store.getSyncMeta().pending, false);

/* ---------- Plan fallback ---------- */
function codesIn(plan) {
  const inDays = plan.days.filter(d => d.type === 'learn').flatMap(d => d.kps.map(k => k.code));
  return inDays.concat(plan.backlog);
}
function refCodesIn(plan) {
  return plan.days.filter(d => d.type !== 'learn').flatMap(d => d.kps.map(k => k.code));
}
fresh();
window.__todayOverride = '2026-10-28';   // 计划第 1 天：全部学习日都在未来
let plan = Plan.build(Store.get());
eq('计划 30 天', plan.days.length, 30);
eq('学习日 25 天', plan.days.filter(d => d.type === 'learn').length, 25);
eq('复习日 4 天', plan.days.filter(d => d.type === 'review').length, 4);
eq('模考日 1 天', plan.days.filter(d => d.type === 'mock').length, 1);
eq('复习日落在 7/14/21/28', plan.days.filter(d => d.type === 'review').map(d => d.day).join(), '7,14,21,28');
eq('全部可排知识点排入（days+backlog）', new Set(codesIn(plan)).size, window.KP_DATA.filter(function (k) { return k.plan !== false; }).length);
eq('days+backlog 无重复', codesIn(plan).length, window.KP_DATA.filter(function (k) { return k.plan !== false; }).length);
eq('排得下就不进 backlog', plan.backlog.length, 0);
eq('起止日期', plan.days[0].date + '→' + plan.days[29].date, '2026-10-28→2026-11-26');
ok('学习日每天 1–2 个 KP', plan.days.filter(d => d.type === 'learn').every(d => d.kps.length >= 1 && d.kps.length <= 2));
ok('学习日 questionCount≥1', plan.days.filter(d => d.type === 'learn').every(d => d.questionCount >= 1));
ok('availableCount 来自实际题数', plan.days.flatMap(d => d.kps).every(k => typeof k.availableCount === 'number'));
ok('复习/模考日只引用已排期的 KP', refCodesIn(plan).every(c => codesIn(plan).indexOf(c) >= 0));
const firstIdx = {};
codesIn(plan).forEach((c, i) => { if (firstIdx[c] === undefined) firstIdx[c] = i; });
let prereqBad = [];
Data.kps().forEach(kp => (kp.prereq || []).forEach(p => {
  if (firstIdx[p] !== undefined && firstIdx[kp.code] !== undefined && firstIdx[p] > firstIdx[kp.code]) prereqBad.push(kp.code + '<' + p);
}));
eq('前置 KP 先排（无违反）', prereqBad.length, 0);
ok('today 是当天', !!plan.today && plan.today.date === '2026-10-28');
eq('排期顺序覆盖全部可排知识点', plan.order.length, window.KP_DATA.filter(function (k) { return k.plan !== false; }).length);

window.__todayOverride = '2026-10-31';   // 落后 3 天，未开始的顺延
plan = Plan.build(Store.get());
ok('落后时 behindDays>0', plan.behindDays > 0);
eq('落后重排后仍覆盖全部可排知识点', new Set(codesIn(plan)).size, window.KP_DATA.filter(function (k) { return k.plan !== false; }).length);
ok('重排后学习日单日不超 2 个', plan.days.filter(d => d.type === 'learn').every(d => d.kps.length <= 2));
ok('落后的 KP 没被丢掉（days∪backlog）', plan.days.flatMap(d => d.kps.map(k => k.code)).concat(plan.backlog).length >= window.KP_DATA.length);

window.__todayOverride = '2026-11-20';   // 严重落后：剩余天数装不下
Store.reset();
Store.update(s => {
  Data.kps().slice(0, 4).forEach(kp => { s.kp[kp.code] = { seen: true, attempts: 5, correct: 1, mastery: 0.3, lastAt: '' }; });
});
plan = Plan.build(Store.get());
eq('严重落后：days+backlog 仍覆盖全部可排知识点', new Set(codesIn(plan)).size, window.KP_DATA.filter(function (k) { return k.plan !== false; }).length);
eq('严重落后：学习日单日仍不超 2 个', Math.max(...plan.days.filter(d => d.type === 'learn').map(d => d.kps.length)), 2);
ok('严重落后：排不下的进 backlog', plan.backlog.length > 0);
ok('不崩：today 有对象', !!plan.today);
delete window.__todayOverride;

console.log(`\ncore-smoke: ${pass} 通过, ${fail} 失败`);
process.exit(fail ? 1 : 0);
