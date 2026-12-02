/* gen-exam-pool.mjs — 从四个题源重新生成小考题池 app/src/data/exam-pool.js
 *
 * 为什么要生成：小考页是独立页面，拿不到 data.js 的 Data 对象，
 * 所以把可抽的题摊平成一份静态数组给它。
 *
 * 何时必须重跑：任何改动题干/选项/答案/解析之后。
 * 否则小考抽到的还是旧文本（2026-12-01 题干横线修复就踩过这个）。
 *
 * 用法：node _build/gen-exam-pool.mjs
 */
import fs from 'node:fs';
import vm from 'node:vm';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const ctx = { console };
ctx.window = ctx;
ctx.globalThis = ctx;
vm.createContext(ctx);

for (const name of ['exam1', 'exam2', 'exam4', 'exam5']) {
  const file = path.join(root, 'app/src/data/' + name + '-data.js');
  vm.runInContext(fs.readFileSync(file, 'utf8'), ctx, { filename: file });
}

const all = [].concat(
  ctx.EXAM1_DATA || [], ctx.EXAM2_DATA || [], ctx.EXAM4_DATA || [], ctx.EXAM5_DATA || []
);

/* 存疑题不进小考：标了缺陷、置信度低、选择题没有答案字母的都不抽 */
function isSuspect(q) {
  if (q.defects && q.defects.length) return true;
  if (q.confidence === 'low') return true;
  if ((q.type === 'single' || q.type === 'multi') && !q.answer_letters) return true;
  return false;
}

const pool = all.filter((q) => {
  if (isSuspect(q)) return false;
  if (q.type === 'single' && Array.isArray(q.options) && q.options.length >= 2 && q.answer_letters) return true;
  if (q.type === 'fill' && q.answer) return true;
  return false;
}).map((q) => ({
  id: q.id,
  type: q.type,
  stem: q.stem,
  options: q.options || [],
  /* 图片必须带上：202 题题干图 + 46 题选项图，漏了这些小考里就成了空白题 */
  images: (q.images || []).filter(Boolean),
  option_images: q.option_images || [],
  material: q.material || null,
  material_title: q.material_title || null,
  material_images: (q.material_images || []).filter(Boolean),
  answer: q.answer_letters || String(q.answer || ''),
  /* 解析不能截断。2026-12-02 之前这里写 slice(0,400)，1319 题里有 877 道
     解析被拦腰砍断（用户反馈"解析缺失内容"就是它）。多带 22 万字符，值。 */
  explanation: String(q.explanation || ''),
  kp_name: q.kp_name || ''
}));

/* 题组：共享同一份材料的多道题绑成一组（同一篇阅读/资料的连环题）。
   抽到组内任一题就要整组带入，否则会出现"根据上述资料"却看不到资料、
   或前后题互相引用却缺了上下文。只有组内 ≥2 题才算是组。 */
const gmap = new Map();
let gid = 0;
pool.forEach((q) => {
  const key = (q.material || '') + '||' + (q.material_images || []).join(',');
  if (!key.replace(/[|,]/g, '').trim()) return;
  if (!gmap.has(key)) gmap.set(key, 'G' + (++gid));
  q.group = gmap.get(key);
});
const gcount = {};
pool.forEach((q) => { if (q.group) gcount[q.group] = (gcount[q.group] || 0) + 1; });
pool.forEach((q) => { if (q.group && gcount[q.group] < 2) delete q.group; });

const out = 'window.EXAM_POOL=' + JSON.stringify(pool) + ';\n' +
  'if(typeof globalThis!=="undefined")globalThis.EXAM_POOL=window.EXAM_POOL;\n';

const target = path.join(root, 'app/src/data/exam-pool.js');
fs.writeFileSync(target, out);

const single = pool.filter((q) => q.type === 'single').length;
const fill = pool.filter((q) => q.type === 'fill').length;
const withUnder = pool.filter((q) => /_{3,}/.test(String(q.stem))).length;

console.log('题池已生成：' + pool.length + ' 题（单选 ' + single + ' / 填空 ' + fill + '）');
console.log('  含下划线题干：' + withUnder + ' 题');
const withImg = pool.filter((q) => (q.images || []).length).length;
const withOptImg = pool.filter((q) => (q.option_images || []).length).length;
const withMat = pool.filter((q) => q.material || (q.material_images || []).length).length;
console.log('  题干带图：' + withImg + ' 题 ／ 选项带图：' + withOptImg + ' 题 ／ 带材料：' + withMat + ' 题');
const grouped = pool.filter((q) => q.group);
const multiGroups = new Set(grouped.map((q) => q.group)).size;
console.log('  题组：' + multiGroups + ' 组 / ' + grouped.length + ' 题');
console.log('  文件大小：' + (out.length / 1024).toFixed(0) + ' KB');
if (pool.length < 45) console.log('⚠️  不足 45 题，小考会抽不满');
