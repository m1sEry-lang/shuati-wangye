#!/usr/bin/env node
// 题库/真题 JSONL 校验器
// 用法：
//   node _tasks/validate.mjs _bank/math.jsonl --schema=final --prefix=bank-math- --expect=100 --seq --assets-root=_bank
//   node _tasks/validate.mjs _source/exam2/exam2-raw.jsonl --schema=raw --expect=45
//   node _tasks/validate.mjs _bank/verbal.jsonl --against=_source/exam2/exam2-raw.jsonl,exam1-data.js
import fs from 'node:fs';
import path from 'node:path';

const argv = process.argv.slice(2);
const files = [];
const opt = {};
for (const a of argv) {
  if (a.startsWith('--')) {
    const i = a.indexOf('=');
    if (i === -1) opt[a.slice(2)] = true;
    else opt[a.slice(2, i)] = a.slice(i + 1);
  } else files.push(a);
}
const file = files[0];
if (!file) {
  console.error('用法: node _tasks/validate.mjs <file.jsonl> [--schema=final|raw] [--prefix=] [--expect=] [--seq] [--assets-root=] [--against=a.jsonl,b.js]');
  process.exit(2);
}
const schema = opt.schema || 'final';
const SUBJECTS = new Set(['数量关系', '数学基础', '资料分析', '图形推理', '言语理解', '常识判断', '判断推理', '物理']);
const TYPES = new Set(['single', 'multi', 'fill']);
const CONF = new Set(['high', 'medium', 'low']);
const CHOICE_LETTERS = /^[A-H]+$/;
const errors = [];
const warnings = [];
const stats = { type: {}, subject: {}, confidence: {}, difficulty: {} };

function err(line, msg) { errors.push(`L${line}: ${msg}`); }
function warn(line, msg) { warnings.push(`L${line}: ${msg}`); }
function bump(obj, key) { obj[key] = (obj[key] || 0) + 1; }
function norm(s) {
  return String(s || '').toLowerCase()
    .replace(/[\s\u3000，。；：、？！（）()【】\[\]{}《》"'“”‘’.,;:!?\-—_/\\|]/g, '');
}
function isStrArray(v) { return Array.isArray(v) && v.every(x => typeof x === 'string'); }

function readJsonl(f) {
  const raw = fs.readFileSync(f, 'utf8').replace(/^\uFEFF/, '');
  const lines = raw.split(/\r?\n/);
  const out = [];
  lines.forEach((line, i) => {
    if (!line.trim()) return;
    try { out.push({ line: i + 1, obj: JSON.parse(line) }); }
    catch (e) { err(i + 1, `JSON 解析失败: ${e.message}`); }
  });
  return out;
}
function readAny(f) {
  const ext = path.extname(f).toLowerCase();
  if (ext === '.jsonl') return readJsonl(f).map(x => x.obj);
  if (ext === '.js') {
    const s = fs.readFileSync(f, 'utf8');
    const a = s.indexOf('[');
    const b = s.lastIndexOf(']');
    if (a < 0 || b < a) throw new Error('找不到数组');
    return JSON.parse(s.slice(a, b + 1));
  }
  throw new Error('不支持的文件类型: ' + f);
}

const items = readJsonl(file);
if (items.length === 0) errors.push('文件为空或没有有效 JSON 行');
if (opt.expect && items.length !== Number(opt.expect)) {
  errors.push(`题数不符：期望 ${opt.expect}，实际 ${items.length}`);
}

const seenIds = new Map();
const seenStems = new Map();
const stems = [];

for (const { line, obj: q } of items) {
  if (!q || typeof q !== 'object' || Array.isArray(q)) { err(line, '不是对象'); continue; }
  const tag = schema === 'raw' ? `idx=${q.idx}` : `id=${q.id || '?'}`;

  if (!TYPES.has(q.type)) err(line, `${tag} type 非法: ${q.type}`);
  bump(stats.type, q.type);
  if (typeof q.stem !== 'string' || !q.stem.trim()) err(line, `${tag} stem 为空`);
  if (typeof q.explanation !== 'string' || q.explanation.trim().length < 15) err(line, `${tag} explanation 过短/缺失`);
  if (!CONF.has(q.confidence)) err(line, `${tag} confidence 非法: ${q.confidence}`);
  bump(stats.confidence, q.confidence);
  if (!isStrArray(q.defects)) err(line, `${tag} defects 必须是字符串数组`);
  if (!Number.isInteger(q.difficulty) && schema === 'final') err(line, `${tag} difficulty 必须是 1–5 整数`);
  if (schema === 'final' && q.difficulty != null) bump(stats.difficulty, q.difficulty);

  if (!Array.isArray(q.options)) err(line, `${tag} options 必须是数组`);
  else {
    q.options.forEach((o, i) => {
      if (typeof o !== 'string' || !o.trim()) err(line, `${tag} options[${i}] 为空或非字符串`);
    });
    if (q.type === 'single' && q.options.length !== 4) err(line, `${tag} 单选题必须是 4 个选项，实际 ${q.options.length}`);
    if (q.type === 'multi' && q.options.length < 4) err(line, `${tag} 多选题至少 4 个选项，实际 ${q.options.length}`);
    if (q.type === 'fill' && q.options.length !== 0) err(line, `${tag} 填空题 options 必须为空`);
  }

  if (q.type === 'single' || q.type === 'multi') {
    // answer_letters 允许为空：表示“四个选项均无正确答案”，此时 answer 是正确值
    if (typeof q.answer_letters !== 'string' || (q.answer_letters !== '' && !CHOICE_LETTERS.test(q.answer_letters))) {
      err(line, `${tag} answer_letters 非法: ${JSON.stringify(q.answer_letters)}`);
    } else if (q.answer_letters !== '') {
      if (q.type === 'single' && q.answer_letters.length !== 1) err(line, `${tag} 单选题只能有 1 个答案字母`);
      if (q.type === 'multi' && q.answer_letters.length < 2) err(line, `${tag} 多选题至少 2 个答案字母`);
      if (new Set(q.answer_letters).size !== q.answer_letters.length) err(line, `${tag} answer_letters 有重复字母`);
      if (Array.isArray(q.options)) {
        for (const ch of q.answer_letters) {
          if (ch.charCodeAt(0) - 65 >= q.options.length) err(line, `${tag} 答案字母 ${ch} 超出选项数`);
        }
      }
      // final 约定：answer 与 answer_letters 一致；raw 约定：answer 存该选项文字
      if (schema === 'final' && String(q.answer).trim() !== String(q.answer_letters).trim()) {
        err(line, `${tag} answer(${q.answer}) 与 answer_letters(${q.answer_letters}) 不一致`);
      }
    } else {
      if (q.answer == null || String(q.answer).trim() === '') err(line, `${tag} 无选项正确答案时必须填 answer 正确值`);
      const d = Array.isArray(q.defects) ? q.defects.join('') : '';
      if (!/无正确|均无|没有正确|无答案/.test(d)) warn(line, `${tag} answer_letters 为空，但 defects 未说明“选项均无正确答案”`);
    }
  } else if (q.type === 'fill') {
    if (q.answer_letters !== '') err(line, `${tag} 填空题 answer_letters 必须为空`);
    if (q.answer == null || String(q.answer).trim() === '') err(line, `${tag} 填空题 answer 为空`);
  }

  if (schema === 'final') {
    for (const k of ['id', 'source', 'origin', 'subject', 'kp', 'kp_name', 'tags']) {
      if (!(k in q)) err(line, `${tag} 缺字段 ${k}`);
    }
    if (q.source && !['exam1', 'exam2', 'bank'].includes(q.source)) err(line, `${tag} source 非法`);
    if (q.subject && !SUBJECTS.has(q.subject)) err(line, `${tag} subject 非法: ${q.subject}`);
    bump(stats.subject, q.subject);
    if (typeof q.id !== 'string' || !/^[a-z0-9-]+$/.test(q.id)) err(line, `${tag} id 只允许小写字母/数字/连字符`);
    if (q.id) {
      if (seenIds.has(q.id)) err(line, `${tag} id 重复（首次在 L${seenIds.get(q.id)}）`);
      else seenIds.set(q.id, line);
      if (opt.prefix && !q.id.startsWith(opt.prefix)) err(line, `${tag} id 未以 ${opt.prefix} 开头`);
    }
    if (!q.kp_name && !q.kp) warn(line, `${tag} kp 与 kp_name 都为空`);
    if (q.subject === '资料分析' && !q.material) warn(line, `${tag} 资料分析题没有 material`);
    if (!isStrArray(q.images)) err(line, `${tag} images 必须是字符串数组`);
    if (!isStrArray(q.option_images)) err(line, `${tag} option_images 必须是字符串数组`);
    if (Array.isArray(q.option_images) && q.option_images.length && q.options && q.option_images.length !== q.options.length) {
      warn(line, `${tag} option_images 数量(${q.option_images.length}) 与 options(${q.options.length}) 不一致`);
    }
    if (opt['assets-root']) {
      for (const rel of [...(q.images || []), ...(q.option_images || [])]) {
        if (!rel || /^https?:/.test(rel)) continue;
        const p = path.resolve(opt['assets-root'], rel);
        if (!fs.existsSync(p)) err(line, `${tag} 图片不存在: ${rel}`);
      }
    }
  } else {
    for (const k of ['idx', 'page', 'subject', 'figures']) {
      if (!(k in q)) err(line, `${tag} 缺字段 ${k}`);
    }
    if (!Number.isInteger(q.idx)) err(line, `${tag} idx 必须是整数`);
    else if (q.idx !== items.findIndex(x => x.obj === q) + 1) warn(line, `${tag} idx 与行序不一致`);
    if (!(Number.isInteger(q.page) && q.page >= 1 && q.page <= 16)) err(line, `${tag} page 非法: ${q.page}`);
    if (!isStrArray(q.figures)) err(line, `${tag} figures 必须是字符串数组`);
    if (typeof q.subject !== 'string' || !q.subject.trim()) err(line, `${tag} subject 为空`);
    bump(stats.subject, q.subject);
  }

  const n = norm(q.stem);
  if (n) {
    if (seenStems.has(n)) err(line, `${tag} 题干重复（首次在 L${seenStems.get(n)}）`);
    else seenStems.set(n, line);
    stems.push({ line, tag, n, stem: String(q.stem) });
  }
}

if (opt.seq && opt.prefix) {
  const nums = items.map(x => x.obj.id).filter(id => typeof id === 'string')
    .map(id => { const m = id.match(/(\d+)$/); return m ? Number(m[1]) : null; })
    .filter(n => n != null);
  nums.forEach((n, i) => { if (n !== i + 1) warn(1, `id 数字后缀不连续：第 ${i + 1} 个为 ${n}`); });
}

if (opt.against) {
  for (const f of String(opt.against).split(',').map(s => s.trim()).filter(Boolean)) {
    if (!fs.existsSync(f)) { warn(1, `对照文件不存在: ${f}`); continue; }
    let other;
    try { other = readAny(f); }
    catch (e) { warn(1, `对照文件读取失败 ${f}: ${e.message}`); continue; }
    for (const q of other) {
      const n = norm(q.stem);
      if (!n) continue;
      const hits = stems.filter(s => s.n === n);
      for (const h of hits) err(h.line, `${h.tag} 与对照文件 ${path.basename(f)} 题干完全相同`);
      const prefix = n.slice(0, 40);
      if (prefix.length >= 20) {
        for (const h of stems) {
          if (h.n !== n && h.n.slice(0, 40) === prefix) warn(h.line, `${h.tag} 与对照文件可能近似重复（前40字符相同）`);
        }
      }
    }
  }
}

console.log(`FILE: ${file}`);
console.log(`模式: ${schema}  有效行: ${items.length}`);
console.log('按类型:', JSON.stringify(stats.type));
console.log('按科目:', JSON.stringify(stats.subject));
console.log('按置信度:', JSON.stringify(stats.confidence));
if (schema === 'final') console.log('按难度:', JSON.stringify(stats.difficulty));
if (warnings.length) {
  console.log(`\n警告 ${warnings.length} 条:`);
  warnings.slice(0, 40).forEach(w => console.log('  WARN', w));
  if (warnings.length > 40) console.log(`  ... 其余 ${warnings.length - 40} 条省略`);
}
if (errors.length) {
  console.log(`\n错误 ${errors.length} 条:`);
  errors.slice(0, 80).forEach(e => console.log('  ERR ', e));
  if (errors.length > 80) console.log(`  ... 其余 ${errors.length - 80} 条省略`);
  process.exit(1);
}
console.log('\n校验通过（无错误）');
