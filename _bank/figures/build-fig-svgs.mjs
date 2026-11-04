// T06 构建脚本：生成 350 个 SVG + figure.jsonl + figure-preview.html
// 用法：node _bank/figures/build-fig-svgs.mjs
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { stemSvg, optionSvg, cellKey } from './render.mjs';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const BANK = path.resolve(HERE, '..');
const ROOT = path.resolve(BANK, '..');

const partsDir = path.join(HERE, 'content');
const files = fs.existsSync(partsDir) ? fs.readdirSync(partsDir).filter(f => f.endsWith('.mjs')).sort() : [];
const questions = [];
for (const f of files) {
  const mod = await import('file://' + path.join(partsDir, f).replace(/\\/g, '/'));
  questions.push(...mod.default);
}
questions.sort((a, b) => a.id.localeCompare(b.id));

// 答案位置：均衡分布（固定种子，可复现）
const N = questions.length;
const LETTERS = ['A', 'B', 'C', 'D'];
function planLetters(n) {
  const base = Math.floor(n / 4), rem = n % 4;
  const arr = [];
  for (let i = 0; i < 4; i++) for (let k = 0; k < base + (i < rem ? 1 : 0); k++) arr.push(i);
  let seed = 20261028;
  const rnd = () => ((seed = (seed * 1103515245 + 12345) & 0x7fffffff) / 0x7fffffff);
  for (let i = arr.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [arr[i], arr[j]] = [arr[j], arr[i]]; }
  // 避免连续四题同一字母
  for (let i = 3; i < arr.length; i++) {
    if (arr[i] === arr[i - 1] && arr[i] === arr[i - 2] && arr[i] === arr[i - 3]) {
      const j = arr.findIndex((v, k) => k > i && v !== arr[i]);
      if (j > i) [arr[i], arr[j]] = [arr[j], arr[i]];
    }
  }
  return arr;
}
const plan = planLetters(N);

// ---- 出题期自检：每题可带 verify()，选项必须互不相同 ----
const problems = [];
for (const q of questions) {
  const opts = [q.correct, ...q.wrong];
  if (opts.length !== 4) problems.push(`${q.id} 选项数 ${opts.length} ≠ 4`);
  if ((q.wrong || []).length < 3) problems.push(`${q.id} 干扰项不足 3 个`);
  const keys = opts.map(o => cellKey(o));
  const dup = keys.findIndex((k, i) => keys.indexOf(k) !== i);
  if (dup >= 0) problems.push(`${q.id} 第 ${dup} 个选项与别的选项画出来完全相同（无法区分）`);
  if (typeof q.verify === 'function') {
    try { q.verify(); } catch (e) { problems.push(`${q.id} verify 失败：${e.message}`); }
  } else if (!q.explanation || q.explanation.length < 60) {
    problems.push(`${q.id} 缺少 verify 且解析过短`);
  }
}
if (problems.length) {
  console.error('出题期自检未通过：');
  problems.forEach(p => console.error('  ✗', p));
  process.exit(1);
}

const rows = [];
const preview = [];
let svgCount = 0;

questions.forEach((q, idx) => {
  const ansIdx = plan[idx];
  const options = [];
  let w = 0;
  for (let i = 0; i < 4; i++) options.push(i === ansIdx ? q.correct : q.wrong[w++]);
  const letter = LETTERS[ansIdx];

  const stemFile = `fig-${q.id}-stem.svg`;
  fs.writeFileSync(path.join(HERE, stemFile), stemSvg(q.stem, { cols: q.cols || 5, w: 400, h: 300, pad: q.pad ?? 18, ratio: q.ratio ?? 0.82 }), 'utf8');
  svgCount++;
  const optFiles = LETTERS.map((L, i) => {
    const fn = `fig-${q.id}-${L}.svg`;
    fs.writeFileSync(path.join(HERE, fn), optionSvg(options[i]), 'utf8');
    svgCount++;
    return fn;
  });

  const stemText = `推演下列图片之间的规律（${q.tag}），填入空白方框内最合适的选项（ ）。`;
  let exp = q.explanation.trim();
  if (!/故选/.test(exp)) exp = exp.replace(/[。；;]?$/, '。') + `故选${letter}。`;

  rows.push({
    id: q.id,
    source: 'bank',
    origin: '自编',
    type: 'single',
    subject: '图形推理',
    kp: '',
    kp_name: q.kp_name,
    stem: stemText,
    options: ['A', 'B', 'C', 'D'],
    images: [`figures/${stemFile}`],
    option_images: optFiles.map(f => `figures/${f}`),
    material: null,
    material_title: null,
    answer: letter,
    answer_letters: letter,
    explanation: exp,
    difficulty: q.difficulty,
    confidence: q.confidence || 'high',
    defects: q.defects || [],
    tags: q.tags || [],
  });

  preview.push({ id: q.id, tag: q.tag, kp: q.kp_name, letter, stem: stemText, exp,
    stemImg: `figures/${stemFile}`, optImgs: optFiles.map(f => `figures/${f}`), diff: q.difficulty,
    wrongNote: q.wrongNote || '' });
});

fs.writeFileSync(path.join(BANK, 'figure.jsonl'), rows.map(r => JSON.stringify(r)).join('\n') + '\n', 'utf8');

const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;');
const html = `<!doctype html>
<html lang="zh"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>T06 图形推理题库预览</title>
<style>
  body{font-family:system-ui,sans-serif;margin:0;padding:16px;background:#f6f6f7;color:#111}
  h1{font-size:20px} .bar{position:sticky;top:0;background:#f6f6f7;padding:8px 0;z-index:2;border-bottom:1px solid #ddd}
  .card{background:#fff;border-radius:10px;padding:12px;margin:12px 0;box-shadow:0 1px 3px rgba(0,0,0,.08)}
  .hd{display:flex;gap:10px;align-items:baseline;font-size:13px;color:#555;flex-wrap:wrap}
  .id{font-weight:700;color:#111;font-size:15px}
  .stem{font-size:13px;color:#333;margin:6px 0}
  .row{display:flex;gap:10px;flex-wrap:wrap;align-items:center}
  .stemwrap{flex:1 1 380px;max-width:400px}
  .stemwrap img{width:100%;border:1px solid #eee;border-radius:6px}
  .opts{display:flex;gap:8px;flex-wrap:wrap}
  .opt{text-align:center;font-size:12px;color:#666}
  .opt img{display:block;width:88px;height:88px;border:1px solid #eee;border-radius:6px}
  button{font:inherit;padding:4px 10px;border:1px solid #bbb;background:#fff;border-radius:6px;cursor:pointer}
  .ans{display:none;margin-top:8px;font-size:13px;line-height:1.6;background:#fafafa;border-left:3px solid #111;padding:8px}
  .ans.on{display:block}
</style></head><body>
<h1>T06 图形推理 ${rows.length} 题（点“显示答案”逐题检查）</h1>
<div class="bar"><button onclick="document.querySelectorAll('.ans').forEach(e=>e.classList.add('on'))">全部显示答案</button>
<button onclick="document.querySelectorAll('.ans').forEach(e=>e.classList.remove('on'))">全部隐藏</button></div>
${preview.map((p, i) => `<div class="card">
  <div class="hd"><span class="id">${i + 1}. ${p.id}</span><span>${esc(p.kp)}</span><span>${esc(p.tag)}</span><span>难度 ${p.diff}</span><span>答案 ${p.letter}</span></div>
  <div class="stem">${esc(p.stem)}</div>
  <div class="row">
    <div class="stemwrap"><img src="${p.stemImg}" alt="stem"></div>
    <div class="opts">${p.optImgs.map((s, k) => `<div class="opt"><img src="${s}" alt="${'ABCD'[k]}">${'ABCD'[k]}</div>`).join('')}</div>
  </div>
  <div style="margin-top:8px"><button onclick="this.nextElementSibling.classList.toggle('on')">显示答案</button>
  <div class="ans"><b>答案 ${p.letter}</b><br>${esc(p.exp)}${p.wrongNote ? `<br><i>${esc(p.wrongNote)}</i>` : ''}</div></div>
</div>`).join('\n')}
</body></html>
`;
fs.writeFileSync(path.join(BANK, 'figure-preview.html'), html, 'utf8');

const byKp = {}, byDiff = {}, byAns = {}, byConf = {}, byTag = {};
for (const r of rows) {
  byKp[r.kp_name] = (byKp[r.kp_name] || 0) + 1;
  byDiff[r.difficulty] = (byDiff[r.difficulty] || 0) + 1;
  byAns[r.answer] = (byAns[r.answer] || 0) + 1;
  byConf[r.confidence] = (byConf[r.confidence] || 0) + 1;
  for (const t of r.tags) byTag[t] = (byTag[t] || 0) + 1;
}
console.log('题数', rows.length, 'SVG', svgCount);
console.log('题型', JSON.stringify(byKp));
console.log('难度', JSON.stringify(byDiff));
console.log('答案', JSON.stringify(byAns));
console.log('置信度', JSON.stringify(byConf));
console.log('标签', JSON.stringify(byTag));

const kpSet = {
  一笔画与笔画数: 1, 汉字笔画与结构: 1, 对称性: 1, 旋转与翻转: 1,
  叠加与黑白块: 1, 图形叠加与去同存异: 1, 数量规律: 1, 九宫格与类比: 1, 立体图形: 1,
};
const groupOf = k => {
  if (k === '一笔画与笔画数' || k === '汉字笔画与结构') return '笔画/汉字';
  if (k === '对称性') return '对称性';
  if (k === '旋转与翻转') return '旋转/翻转';
  if (k === '叠加与黑白块' || k === '图形叠加与去同存异') return '叠加/去同存异';
  if (k === '数量规律') return '数量规律';
  if (k === '九宫格与类比') return '九宫格/类比';
  if (k === '立体图形') return '立体图形';
  return '未归类:' + k;
};
const byGroup = {};
for (const [k, n] of Object.entries(byKp)) {
  if (!kpSet[k]) problems.push(`kp_name 未在分组表内：${k}`);
  const g = groupOf(k);
  byGroup[g] = (byGroup[g] || 0) + n;
}
const easy = (byDiff[1] || 0) + (byDiff[2] || 0);
console.log('题组', JSON.stringify(byGroup));
console.log(`难度分档 1-2星 ${easy}（目标 20）、3星 ${byDiff[3] || 0}（目标 35）、4星 ${byDiff[4] || 0}（目标 15）`);
const qa = [];
rows.forEach((r, i) => {
  const want = `bank-fig-${String(i + 1).padStart(4, '0')}`;
  if (r.id !== want) qa.push(`第 ${i + 1} 行 id=${r.id}，应为 ${want}`);
});
if (rows.length !== 70) qa.push(`题数 ${rows.length} ≠ 70`);
if (svgCount !== rows.length * 5) qa.push(`SVG ${svgCount} ≠ 题数×5`);
for (const [g, n] of Object.entries(byGroup)) if (n !== 10) qa.push(`题组「${g}」${n} 题 ≠ 10`);
if (easy !== 20) qa.push(`1–2 星 ${easy} ≠ 20`);
if ((byDiff[3] || 0) !== 35) qa.push(`3 星 ${byDiff[3] || 0} ≠ 35`);
if ((byDiff[4] || 0) !== 15) qa.push(`4 星 ${byDiff[4] || 0} ≠ 15`);
for (const L of ['A', 'B', 'C', 'D']) if (!byAns[L] || byAns[L] < 15 || byAns[L] > 19) qa.push(`答案 ${L} 分布 ${byAns[L]} 不在 15–19`);
if (rows.length === 70 && qa.length) {
  console.error('\n完成标准自检未通过：');
  qa.forEach(x => console.error('  ✗', x));
  process.exit(1);
}

