/* verify-extra.mjs — T20 补题自检
 *
 * 做三件事：
 *   1) 结构检查：id/题干不重复、单选四选项互异、answer_letters 指向的选项文本 === answer
 *   2) 独立验算：每条题用公式从参数重算一遍，与 answer 比对（不信任手填值）
 *   3) 覆盖面：打印每个 KP 补题前后数量
 *
 * 用法：node _build/verify-extra.mjs
 */
import fs from 'node:fs';
import path from 'node:path';

const ROOT = process.cwd();
globalThis.window = globalThis;
const load = (rel) => (0, eval)(fs.readFileSync(path.join(ROOT, rel), 'utf8'));

['_build/data/exam1-data.js', '_build/data/exam2-data.js', '_build/data/exam3-data.js',
  '_build/data/bank-data.js', '_build/data/bank-extra-data.js', '_build/data/kp-data.js'].forEach(load);

const EXTRA = globalThis.BANK_EXTRA_DATA;
const ALL = [].concat(EXAM1_DATA, EXAM2_DATA, EXAM3_DATA, BANK_DATA);

let pass = 0, fail = 0;
const ok = (name, cond, extra) => {
  if (cond) pass++;
  else { fail++; console.error('  ✗ ' + name + (extra === undefined ? '' : ' → ' + JSON.stringify(extra))); }
};
const eq = (name, got, want) => ok(name, got === want, { got, want });

/* ---------- 1. 结构 ---------- */
const ids = new Set(ALL.map((q) => q.id));
const stems = new Set(ALL.map((q) => String(q.stem).replace(/[\s\u3000]/g, '')));

for (const q of EXTRA) {
  ok(q.id + ' id 不重复', !ids.has(q.id));
  ids.add(q.id);
  const s = String(q.stem).replace(/[\s\u3000]/g, '');
  ok(q.id + ' 题干不重复', !stems.has(s));
  stems.add(s);

  ok(q.id + ' 有 kp', !!q.kp);
  ok(q.id + ' 有解析', String(q.explanation || '').length > 20);

  if (q.type === 'single') {
    eq(q.id + ' 四选项', q.options.length, 4);
    eq(q.id + ' 选项互异', new Set(q.options).size, q.options.length);
    const idx = q.answer_letters.charCodeAt(0) - 65;
    ok(q.id + ' answer_letters 有效', idx >= 0 && idx < 4, q.answer_letters);
    eq(q.id + ' answer 与选项文本一致', q.options[idx], q.answer);
  } else if (q.type === 'fill') {
    eq(q.id + ' 填空无选项', q.options.length, 0);
    eq(q.id + ' 填空 answer_letters 为空', q.answer_letters, '');
    ok(q.id + ' 填空 answer 非空', String(q.answer).trim().length > 0);
  }
}

/* ---------- 2. 独立验算 ---------- */
const near = (a, b) => Math.abs(a - b) < 1e-9;
const checks = {
  /* 和差倍：每个都用公式重算 */
  'bank-extra-m16-01': () => [(96 + 12) / 2, 54],          // 甲=(和+差)/2
  'bank-extra-m16-02': () => [(84 / (3 + 1)) * 3, 63],     // 甲=和/(n+1)*n
  'bank-extra-m16-03': () => [36 / (4 - 1), 12],           // 乙=差/(n-1)
  'bank-extra-m16-04': () => [(12 + 8) / (7 - 5), 10],     // 一盈一亏：盈+亏
  'bank-extra-m16-05': () => [(20 - 4) / (8 - 6), 8],      // 双盈：大盈-小盈
  'bank-extra-m16-06': () => [(15 - 3) / (9 - 7), 6],      // 双亏：大亏-小亏
  'bank-extra-m16-07': () => [(120 - 20) / 4, 25],         // 设乙=x，先扣掉多出的 20
  'bank-extra-m16-08': () => [(2 * 10 - 10) / (3 - 2), 10],// 3x+10=2(x+10)
  'bank-extra-m16-09': () => [40 * ((60 + 40) / (45 - 40)) + 60, 860],
  'bank-extra-m16-10': () => [(24 - 8) / (3 - 1), 8],      // 卖完后差 16，倍数差 2

  /* 物理·光学 */
  'bank-extra-m25-01': () => [3 / 1.5, 2],                          // v=c/n
  'bank-extra-m25-02': () => [(Math.asin(Math.sin(Math.PI / 4) / Math.SQRT2)) * 180 / Math.PI, 30],
  'bank-extra-m25-03': () => [1 / Math.sin(Math.PI / 6), 2],        // sinC=1/n
  'bank-extra-m25-04': () => [1 / (1 / 10 - 1 / 15), 30],           // 1/f=1/u+1/v
  'bank-extra-m25-05': () => [(1 * 500e-9 / 0.2e-3) * 1000, 2.5],   // Δx=Lλ/d → mm

  /* ---- T20 第二批：等差数列 KP-M08 ---- */
  'bank-extra-m08-01': () => [3 + 9 * 4, 39],
  'bank-extra-m08-02': () => [(10 / 2) * (2 * 5 + 9 * 3), 185],
  'bank-extra-m08-03': () => [2 + 19 * 5, 97],
  'bank-extra-m08-04': () => [7 - 2 * ((19 - 7) / (7 - 3)), 1],
  'bank-extra-m08-05': () => [(9 + 6) - (4 + 4), 7],                 // S3−S2
  'bank-extra-m08-06': () => [(1 + Math.sqrt(1 + 4 * 3 * 290)) / 6, 10],
  'bank-extra-m08-07': () => [(5 * (10 + 2)) / 2, 30],
  'bank-extra-m08-08': () => [8 - Math.sqrt(64 - 440 / 8), 5],

  /* ---- 等比数列 KP-M09 ---- */
  'bank-extra-m09-01': () => [2 * Math.pow(3, 4), 162],
  'bank-extra-m09-02': () => [(Math.pow(2, 6) - 1) / (2 - 1), 63],
  'bank-extra-m09-03': () => [3 * Math.pow(2, 7), 384],
  'bank-extra-m09-04': () => [5 * (Math.pow(2, 5) - 1), 155],
  'bank-extra-m09-05': () => [Math.sqrt(24 / 6), 2],
  'bank-extra-m09-06': () => [(Math.pow(3, 5) - 1) / 2, 121],
  'bank-extra-m09-07': () => [8 * Math.pow(0.5, 4), 0.5],
  'bank-extra-m09-08': () => [21 / (1 + 2 + 4), 3],

  /* ---- 递推数列 KP-M10 ---- */
  'bank-extra-m10-01': () => [11 + 5, 16],
  'bank-extra-m10-02': () => [23 * 2 + 1, 47],
  'bank-extra-m10-03': () => [11 + 18, 29],
  'bank-extra-m10-04': () => [6 * 6, 36],
  'bank-extra-m10-05': () => [6 * 7, 42],
  'bank-extra-m10-06': () => [(6 * 7) / 2, 21],
  'bank-extra-m10-07': () => [25 + 10, 35],
  'bank-extra-m10-08': () => [24 * 5, 120],

  /* ---- 数列求和 KP-M11 ---- */
  'bank-extra-m11-01': () => [(100 * 101) / 2, 5050],
  'bank-extra-m11-02': () => [2 * ((50 * 51) / 2), 2550],
  'bank-extra-m11-03': () => [50 * 50, 2500],
  'bank-extra-m11-04': () => [((79 - 3) / 4 + 1) * (3 + 79) / 2, 820],
  'bank-extra-m11-05': () => [1 - 1 / 10, 0.9],
  'bank-extra-m11-06': () => [2 * (Math.pow(2, 10) - 1), 2046],
  'bank-extra-m11-07': () => [(10 * 11 * 21) / 6, 385],
  'bank-extra-m11-08': () => [Math.pow(2, 9) - 1, 511],
  'bank-extra-m11-09': () => [3 * ((33 * 34) / 2), 1683],

  /* ---- 流水行船 KP-M14 ---- */
  'bank-extra-m14-01': () => [20 + 4, 24, '24 千米/时'],
  'bank-extra-m14-02': () => [(30 - 20) / 2, 5, '5 千米/时'],
  'bank-extra-m14-03': () => [(180 / 6 + 180 / 9) / 2, 25, '25 千米/时'],
  'bank-extra-m14-04': () => [90 / (15 + 3), 5, '5 小时'],
  'bank-extra-m14-05': () => [72 / 6 + 2, 14, '14 千米/时'],
  'bank-extra-m14-06': () => [7.5 / 0.5, 15, '15 千米/时'],
  'bank-extra-m14-07': () => [((20 + 4) - (12 + 4)) * 2, 16, '16 千米'],
  'bank-extra-m14-08': () => [18 - 56 / 4, 4, '4 千米/时'],

  /* ---- 比例与增长率 KP-M20 ---- */
  'bank-extra-m20-01': () => [200 * 1.1 * 0.9, 198, '198 元'],
  'bank-extra-m20-02': () => [100 / 1.25, 80],
  'bank-extra-m20-03': () => [(3 * 2) / (4 * 5) * 10, 3, '3:10'],   // 甲:丙 = 6:20 = 3:10
  'bank-extra-m20-04': () => [120 / 1.2, 100, '100 吨'],
  'bank-extra-m20-05': () => [(5 + 3) * (12 / (5 - 3)), 48, '48 人'],
  'bank-extra-m20-06': () => [240 / 0.8, 300, '300 元'],
  'bank-extra-m20-07': () => [(Math.sqrt(720 / 500) - 1) * 100, 20, '20%'],
  'bank-extra-m20-08': () => [(1.25 - 1) / 1.25 * 100, 20, '20%'],

  /* ---- 热学 KP-M24（概念题 06/07/08 只做结构检查） ---- */
  'bank-extra-m24-01': () => [(1 - 300 / 600) * 100, 50, '50%'],
  'bank-extra-m24-02': () => [300 / (1 - 0.4), 500, '500 K'],
  'bank-extra-m24-03': () => [500 - 200, 300, '增加 300 J'],
  'bank-extra-m24-04': () => [4.2e3 * 2 * 10, 84000, '8.4×10⁴ J'],
  'bank-extra-m24-05': () => [0.25 * 800, 200, '200 J'],

  /* ---- 数阵规律 KP-M07（T26 为教学同类题补的 3 道） ---- */
  'bank-extra-m07-01': () => [(3 + 4) * 3, 21],
  'bank-extra-m07-02': () => [4 + 9, 13],
  'bank-extra-m07-03': () => [5 * 6 - 5, 25]
};

for (const [id, fn] of Object.entries(checks)) {
  const q = EXTRA.find((x) => x.id === id);
  if (!q) { ok(id + ' 存在', false); continue; }
  const [calc, num, text] = fn();
  const expectText = String(text === undefined ? num : text);
  ok(id + ' 公式复算 == 预期值', near(calc, num), { calc, num });
  ok(id + ' answer 文本 == 预期', String(q.answer).replace(/\s/g, '') === expectText.replace(/\s/g, ''),
    { answer: q.answer, expectText });
}

/* ---------- 3. 覆盖 ---------- */
const before = {}, after = {};
ALL.forEach((q) => { before[q.kp] = (before[q.kp] || 0) + 1; });
[...ALL, ...EXTRA].forEach((q) => { after[q.kp] = (after[q.kp] || 0) + 1; });

const kps = KP_DATA.map((k) => k.code);
const rows = kps.map((c) => ({ c, have: before[c] || 0, now: after[c] || 0, t: (KP_DATA.find((k) => k.code === c).target_count) }));
const changed = rows.filter((r) => r.now !== r.have);

console.log('\n补题影响：');
changed.forEach((r) => console.log(`  ${r.c}  ${r.have} → ${r.now}  (目标 ${r.t})`));
const left = rows.filter((r) => r.now < r.t);
console.log(`\n仍缺题的 KP：${left.length} 个，合计还差 ${left.reduce((n, r) => n + (r.t - r.now), 0)} 道`);
console.log(`总数：${ALL.length} → ${ALL.length + EXTRA.length}`);

console.log(`\nverify-extra: ${pass} 通过, ${fail} 失败`);
process.exit(fail ? 1 : 0);
