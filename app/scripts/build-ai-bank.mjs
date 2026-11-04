// C6：从 _build/data 生成给 AI 用的精简题库/知识点上下文（ES 模块）。
// 只读源文件，用 vm 求值 classic `const` 数组，不改任何数据。
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import { fileURLToPath } from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(here, '..', '..');
const dataDir = path.join(root, '_build', 'data');
const outDir = path.join(root, 'functions');

const EXPLANATION_MAX_CHARS = 800;
const MATERIAL_MAX_CHARS = 2000;
const SIZE_BUDGET_BYTES = 1.5 * 1024 * 1024;

const BOM = String.fromCharCode(65279);
const LINE_SEP = String.fromCharCode(8232);
const PARA_SEP = String.fromCharCode(8233);

const chars = (value) => [...String(value ?? '')].length;

function clip(value, max) {
  const text = String(value ?? '');
  return chars(text) > max ? [...text].slice(0, max).join('') : text;
}

function evalConstArray(file, globalName) {
  const full = path.join(dataDir, file);
  const source = fs.readFileSync(full, 'utf8').split(BOM).join('');
  const completion = vm.runInNewContext(`${source}\n;({ VALUE: ${globalName} })`, {}, { filename: full, timeout: 20000 });
  if (!Array.isArray(completion?.VALUE)) throw new Error(`${file} 中没有数组 ${globalName}`);
  return completion.VALUE;
}

function readSource(file, globalName) {
  return evalConstArray(file, globalName)
    .filter((row) => row && typeof row === 'object' && typeof row.id === 'string' && row.id);
}

// 存疑判定与 APP-CONTRACT 第 5 节一致：服务端据此拒绝解释存疑题，并把它们排除在同类题之外。
export function isFlagged(question) {
  const choice = question.type === 'single' || question.type === 'multi';
  return (Array.isArray(question.defects) && question.defects.length > 0)
    || question.confidence === 'low'
    || (choice && question.answer_letters === '');
}

function toBankRow(question) {
  const isData = question.subject === '资料分析';
  return {
    id: question.id,
    type: typeof question.type === 'string' ? question.type : 'single',
    subject: question.subject ?? '',
    kp: question.kp ?? '',
    kp_name: question.kp_name ?? '',
    stem: String(question.stem ?? ''),
    options: Array.isArray(question.options) ? question.options.map((option) => String(option)) : [],
    answer: question.answer === undefined || question.answer === null ? '' : String(question.answer),
    answer_letters: typeof question.answer_letters === 'string' ? question.answer_letters : '',
    explanation: clip(question.explanation, EXPLANATION_MAX_CHARS),
    difficulty: Number.isFinite(Number(question.difficulty)) ? Number(question.difficulty) : 1,
    material: isData && question.material ? clip(question.material, MATERIAL_MAX_CHARS) : null,
    defects: Array.isArray(question.defects) ? question.defects.map((defect) => String(defect)) : [],
    confidence: typeof question.confidence === 'string' ? question.confidence : 'medium',
  };
}

function toKpRow(kp) {
  return {
    code: kp.code,
    name: kp.name ?? '',
    subject: kp.subject ?? '',
    scope: String(kp.scope ?? ''),
    prereq: Array.isArray(kp.prereq) ? kp.prereq.map((code) => String(code)) : [],
    weight: Number.isFinite(Number(kp.weight)) ? Number(kp.weight) : 0,
    // 契约要求「无 questionId 时用该 KP 的 2 道锚题摘要」，服务端要靠这串 id 取锚题。
    anchor_ids: Array.isArray(kp.anchor_ids) ? kp.anchor_ids.map((id) => String(id)) : [],
  };
}

// 行分隔符在 JS 源码里合法，但转义后生成的模块更稳；用显式码点避免文件里出现不可见字符。
function jsonLine(value) {
  return JSON.stringify(value)
    .split(LINE_SEP).join('\\u2028')
    .split(PARA_SEP).join('\\u2029');
}

function moduleText(header, exportName, rows) {
  const body = rows.map((row) => `  ${jsonLine(row)}`).join(',\n');
  return `${header}\nexport const ${exportName} = [\n${body}\n];\n`;
}

function main() {
  const sources = [
    ['exam1-data.js', 'EXAM1_DATA'],
    ['exam2-data.js', 'EXAM2_DATA'],
    ['bank-data.js', 'BANK_DATA'],
  ];

  const merged = [];
  const seen = new Set();
  const perSource = [];
  for (const [file, globalName] of sources) {
    const rows = readSource(file, globalName);
    perSource.push(`${globalName}=${rows.length}`);
    for (const row of rows) {
      if (seen.has(row.id)) continue;
      seen.add(row.id);
      merged.push(row);
    }
  }

  const kpRows = evalConstArray('kp-data.js', 'KP_DATA').filter((kp) => kp && typeof kp.code === 'string');
  const kpCodes = new Set(kpRows.map((kp) => kp.code));

  const bank = merged.map(toBankRow);
  const kps = kpRows.map(toKpRow);

  const missingKp = bank.filter((question) => !question.kp || !kpCodes.has(question.kp));
  const orphanAnchors = kps.reduce((sum, kp) => sum + kp.anchor_ids.filter((id) => !seen.has(id)).length, 0);
  const flagged = bank.filter(isFlagged);

  const bankText = moduleText(
    `/* 由 app/scripts/build-ai-bank.mjs 生成，勿手改。/api/ai 用的题库上下文：只保留讲解需要的字段，解析截到 ${EXPLANATION_MAX_CHARS} 字、材料截到 ${MATERIAL_MAX_CHARS} 字。 */`,
    'AI_BANK', bank,
  );
  const kpText = moduleText(
    '/* 由 app/scripts/build-ai-bank.mjs 生成，勿手改。/api/ai 用的知识点摘要。 */',
    'AI_KP', kps,
  );

  fs.mkdirSync(outDir, { recursive: true });
  fs.writeFileSync(path.join(outDir, 'ai-bank.mjs'), bankText, 'utf8');
  fs.writeFileSync(path.join(outDir, 'ai-kp.mjs'), kpText, 'utf8');

  const bankBytes = Buffer.byteLength(bankText);
  const kpBytes = Buffer.byteLength(kpText);
  const total = bankBytes + kpBytes;

  console.log(`题库：${bank.length} 题（${perSource.join(' ')}）`);
  console.log(`知识点：${kps.length} 个`);
  console.log(`缺 KP 或 KP 不在体系里的题：${missingKp.length}${missingKp.length ? ` → ${missingKp.slice(0, 5).map((question) => question.id).join(', ')}` : ''}`);
  console.log(`锚题 id 在题库中找不到的：${orphanAnchors}`);
  console.log(`存疑题（拒绝解释并从同类题中排除）：${flagged.length}`);
  console.log(`大小：ai-bank.mjs ${(bankBytes / 1024).toFixed(1)} KB，ai-kp.mjs ${(kpBytes / 1024).toFixed(1)} KB，合计 ${(total / 1024).toFixed(1)} KB`);

  if (total > SIZE_BUDGET_BYTES) {
    console.error(`超出预算 ${(SIZE_BUDGET_BYTES / 1048576).toFixed(1)} MB，请收紧字段或截断长度`);
    process.exitCode = 1;
  }
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) main();
