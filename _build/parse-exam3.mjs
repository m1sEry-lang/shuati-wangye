/* 一次性脚本：2019 真题 PDF 文本 → 题目块
   思路：以「A…B…C…D…」选项组为锚点，答案紧跟其后；解析以常见收尾句切分。
   用法：node _build/parse-exam3.mjs <content.md> */
import fs from 'node:fs';

const src = process.argv[2];
if (!src) { console.error('需要 content.md 路径'); process.exit(1); }
const raw = fs.readFileSync(src, 'utf8');

const NOISE = [
  /^本资料属.*$/gm,
  /^银行求职笔试面试.*$/gm,
  /^证券保险大型国企求职.*$/gm,
  /^唯一微信.*$/gm,
  /^<!-- Page \d+ -->$/gm,
  /^<!-- Image omitted -->$/gm,
  /^文件中找不到关系 ID.*$/gm
];

let text = raw;
for (const re of NOISE) text = text.replace(re, '\n');
text = text.replace(/正确答案\s*[:：]/g, '答案：');
text = text.split('\n').map((l) => l.trim()).filter(Boolean).join('\n');
text = text.replace(/\s+/g, ' ');

/* 选项组：A…B…C…D…，截止到「答案：」 */
const OPT = /A[.．、]\s*([\s\S]*?)\s*B[.．、]\s*([\s\S]*?)\s*C[.．、]\s*([\s\S]*?)\s*D[.．、]\s*([\s\S]*?)(?=答案\s*[:：])/g;

const anchors = [];
let m;
while ((m = OPT.exec(text)) !== null) {
  anchors.push({
    start: m.index,
    end: OPT.lastIndex,
    options: [m[1], m[2], m[3], m[4]].map((s) => s.replace(/\s+/g, ' ').trim())
  });
}

/* 解析的收尾句：用于切出「解析 / 下一题题干」的边界 */
const CLOSING = /(?:因此|故|所以|综上|答案为|正确选项为|选择)[^。]{0,60}(?:选项|答案)[^。]{0,10}。/g;

function splitAtClosing(span) {
  let last = -1;
  CLOSING.lastIndex = 0;
  let mm;
  while ((mm = CLOSING.exec(span)) !== null) last = mm.index + mm[0].length;
  if (last > 20 && last < span.length - 6) return last;
  const dot = span.lastIndexOf('。', span.length - 10);
  if (dot > 20) return dot + 1;
  return span.length;
}

const blocks = [];
for (let i = 0; i < anchors.length; i++) {
  const a = anchors[i];
  const next = anchors[i + 1];

  const body = text.slice(a.end, next ? next.start : text.length);
  const am = body.match(/^\s*答案\s*[:：]\s*([A-D])/);
  if (!am) continue;
  const afterAnswer = body.slice(am[0].length).replace(/^\s*解析\s*[:：]?\s*/, '');

  const cut = next ? splitAtClosing(afterAnswer) : afterAnswer.length;
  const explanation = afterAnswer.slice(0, cut).trim();
  const nextStem = next ? afterAnswer.slice(cut).trim() : '';

  /* 题干：上一题解析之后到本题选项之前 */
  let stem;
  if (i === 0) {
    stem = text.slice(0, a.start);
    stem = stem.replace(/^[\s\S]*?#\s*\.?\s*2019年铁路局招聘笔试完整真题及答案解析/, '').trim();
  } else {
    stem = blocks[i - 1]._nextStem || '';
  }

  const issues = [];
  if (!stem || stem.length < 8) issues.push('题干缺失或过短');
  if (stem.length > 600) issues.push('题干过长（可能混入解析）');
  if (/解析\s*[:：]/.test(stem)) issues.push('题干混入解析');
  if (/找不到关系 ID|如下图|图 \d/.test(stem)) issues.push('依赖图片/表格');
  if (!explanation || explanation.length < 6) issues.push('解析缺失');

  blocks.push({
    seq: i + 1,
    stem: stem.replace(/\s+/g, ' ').trim(),
    options: a.options,
    answer: am[1],
    explanation: explanation.replace(/\s+/g, ' ').trim(),
    issues,
    _nextStem: nextStem
  });
}

const out = blocks.map(({ _nextStem, ...rest }) => rest);
const clean = out.filter((b) => !b.issues.length);
const bad = out.filter((b) => b.issues.length);

fs.writeFileSync('_build/data/exam3-raw.json', JSON.stringify({ total: out.length, clean: clean.length, bad: bad.length, blocks: out }, null, 1), 'utf8');

console.log('识别题目:', out.length, '| 无问题:', clean.length, '| 有问题:', bad.length);
const reasons = {};
bad.forEach((b) => b.issues.forEach((x) => { reasons[x] = (reasons[x] || 0) + 1; }));
console.log('问题分布:', JSON.stringify(reasons, null, 0));
console.log('\n--- 无问题样本 ---');
clean.slice(0, 4).forEach((b) => {
  console.log('#' + b.seq, b.stem.slice(0, 60));
  console.log('   ', b.options.map((o) => o.slice(0, 16)).join(' | '));
  console.log('    答案', b.answer, '解析', b.explanation.slice(0, 50));
});
console.log('\n--- 有问题样本 ---');
bad.slice(0, 4).forEach((b) => {
  console.log('#' + b.seq, b.issues.join(','), '::', b.stem.slice(0, 50));
});
