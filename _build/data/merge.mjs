#!/usr/bin/env node
// T10 合并脚本：_bank/*.jsonl -> bank-data.js；并生成 kp-data.js、quiz-index.json
// 用法：node _build/data/merge.mjs
// 说明：源题库只读；所有修正写在本文件的 FIXES 里，重跑可复现。

import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import { fileURLToPath } from 'node:url';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(HERE, '../..');
const BANK_DIR = path.join(ROOT, '_bank');
const KP_DIR = path.join(ROOT, '_build', 'kp');
const TEACH_FILE = path.join(ROOT, '_build', 'teach', 'kp-teach.json');
const GENERATED_AT = '2026-10-29';

const FILES = [
  { key: 'math', file: 'math.jsonl', subject: '数量关系/数学基础' },
  { key: 'data', file: 'data.jsonl', subject: '资料分析' },
  { key: 'figure', file: 'figure.jsonl', subject: '图形推理' },
  { key: 'verbal', file: 'verbal.jsonl', subject: '言语理解' },
  { key: 'common', file: 'common.jsonl', subject: '常识判断' },
  { key: 'logic', file: 'logic.jsonl', subject: '判断推理' }
];

const kpTax = JSON.parse(fs.readFileSync(path.join(KP_DIR, 'kp-taxonomy.json'), 'utf8'));
const kpMap = JSON.parse(fs.readFileSync(path.join(KP_DIR, 'kp-map.json'), 'utf8')).map;
const teachCodes = new Set(
  JSON.parse(fs.readFileSync(TEACH_FILE, 'utf8')).cards.map(c => c.code)
);
const KP_LIST = kpTax.kps;
const KP_CODES = new Set(KP_LIST.map(k => k.code));
const KP_NAME_TO_CODE = new Map(KP_LIST.map(k => [k.name, k.code]));

// ---------- 归一化与相似度 ----------

function normStem(s) {
  return String(s || '')
    .normalize('NFKC')
    .toLowerCase()
    .replace(/[^\p{L}\p{N}]/gu, '');
}

function bigrams(s) {
  const n = normStem(s);
  const set = new Set();
  for (let i = 0; i < n.length - 1; i++) set.add(n.slice(i, i + 2));
  return set;
}

function jaccard(a, b) {
  const A = bigrams(a), B = bigrams(b);
  let inter = 0;
  for (const x of A) if (B.has(x)) inter++;
  return inter / (A.size + B.size - inter || 1);
}

function imageSig(q) {
  return JSON.stringify([...(q.images || []), ...(q.option_images || [])].map(p => path.basename(p)).sort());
}

function optionSig(q) {
  return JSON.stringify((q.options || []).map(o => normStem(o)));
}

// 近似候选是否可确认为同一题：题干近乎相同且（选项/图片/答案）也一致
function sameQuestion(a, b) {
  const sameStem = normStem(a.stem) === normStem(b.stem);
  const prefix = normStem(a.stem).slice(0, 30) === normStem(b.stem).slice(0, 30);
  const j = jaccard(a.stem, b.stem);
  const stemClose = sameStem || prefix || j >= 0.85;
  if (!stemClose) return { same: false, j, reason: '题干不够接近' };
  if (optionSig(a) !== optionSig(b)) return { same: false, j, reason: '选项不同' };
  if (imageSig(a) !== imageSig(b)) return { same: false, j, reason: '图片不同' };
  if (String(a.answer_letters || a.answer) !== String(b.answer_letters || b.answer)) {
    return { same: false, j, reason: '答案不同' };
  }
  return { same: true, j, reason: sameStem ? '题干相同' : '题干/选项/图片/答案均一致' };
}

// ---------- 知识点映射 ----------

// 别名表：题库 kp_name（细分名）-> 42 KP。规则按顺序匹配，先具体后笼统。
const ALIASES = {
  // 特殊单题
  '成语误用': 'KP-X02',
  '数列-等差': 'KP-M08',
  '数列-等比': 'KP-M09',
  '数列-递推': 'KP-M10',
  '数列-数阵': 'KP-M07',
  '立体图形': 'KP-X13',
  '一笔画与笔画数': 'KP-X12',
  '汉字笔画与结构': 'KP-X12',
  '对称性': 'KP-X12',
  '旋转与翻转': 'KP-X12',
  '图形叠加与去同存异': 'KP-X12',
  '叠加与黑白块': 'KP-X12',
  '数量规律': 'KP-X12',
  '九宫格与类比': 'KP-X12',
  // 任务卡示例中的别名
  '行程-相遇': 'KP-M13',
  '行程问题': 'KP-M13',
  '增长率-基期量': 'KP-M20',
  '逻辑-假言命题': 'KP-X11'
};

const RULES = [
  [/^行程-流水行船/, 'KP-M14'],
  [/^行程-/, 'KP-M13'],
  [/^工程-/, 'KP-M12'],
  [/^利润-/, 'KP-M18'],
  [/^浓度-/, 'KP-M19'],
  [/^鸡兔-/, 'KP-M15'],
  [/^容斥-/, 'KP-M17'],
  [/^排列组合-/, 'KP-M22'],
  [/^概率-/, 'KP-M23'],
  [/^统计-/, 'KP-M23'],
  [/^数列-/, 'KP-M06'],
  [/^比例-/, 'KP-M20'],
  [/^年龄-/, 'KP-M21'],
  [/^日期-/, 'KP-M21'],
  [/^运算-/, 'KP-M01'],
  [/^方程-/, 'KP-M02'],
  [/^不等式-/, 'KP-M02'],
  [/^函数-/, 'KP-M03'],
  [/^几何-/, 'KP-M05'],
  [/^极限-/, 'KP-M04'],
  [/^导数-/, 'KP-M04'],
  [/^(逻辑填空|成语误用)/, 'KP-X02'],
  [/^片段阅读-主旨/, 'KP-X05'],
  [/^片段阅读-意图/, 'KP-X05'],
  [/^片段阅读-细节/, 'KP-X06'],
  [/^语句排序/, 'KP-X04'],
  [/^接语选择/, 'KP-X04'],
  [/^病句辨析-/, 'KP-X03'],
  [/^(政治|法律|经济|科技|生活|生物|铁路)-/, 'KP-X17'],
  [/^人文-/, 'KP-X15'],
  [/^地理-/, 'KP-X16'],
  [/^定义-/, 'KP-X07'],
  [/^类比-/, 'KP-X08'],
  [/^逻辑-前提假设/, 'KP-X09'],
  [/^逻辑-(削弱|加强)/, 'KP-X10'],
  [/^逻辑-/, 'KP-X11']
];

function mapKpName(name, subject) {
  const raw = String(name || '').trim();
  if (!raw) return { code: '', via: 'empty' };
  if (KP_NAME_TO_CODE.has(raw)) return { code: KP_NAME_TO_CODE.get(raw), via: 'exact' };
  if (ALIASES[raw] && KP_CODES.has(ALIASES[raw])) return { code: ALIASES[raw], via: 'alias' };
  for (const [re, code] of RULES) if (re.test(raw) && KP_CODES.has(code)) return { code, via: 'rule:' + re.source };
  for (const k of KP_LIST) {
    if (raw.length >= 3 && (raw.includes(k.name) || k.name.includes(raw))) {
      return { code: k.code, via: 'contains' };
    }
  }
  if (subject === '资料分析') return { code: 'KP-X14', via: 'subject' };
  return { code: '', via: 'unmapped' };
}

// ---------- 人工修正（抽检后回填） ----------
// id -> 需要覆盖的字段；理由写在 quality-report.md。
const FIXES = {
  // 示例：'bank-math-0001': { answer: 'C', answer_letters: 'C', explanation: '...' }
};

// ---------- 读取题库 ----------

const report = {
  files: {},
  merged: 0,
  removed: [],
  nearKept: [],
  unmapped: [],
  mappingVia: {},
  imageRewrites: 0,
  missingImages: [],
  crossExam: []
};

let bank = [];
for (const { key, file } of FILES) {
  const full = path.join(BANK_DIR, file);
  if (!fs.existsSync(full)) {
    report.files[key] = { count: 0, missing: true };
    continue;
  }
  const lines = fs.readFileSync(full, 'utf8').trim().split('\n').filter(Boolean);
  const items = lines.map((l, i) => {
    const q = JSON.parse(l);
    q._file = key;
    q._line = i + 1;
    return q;
  });
  report.files[key] = { count: items.length, missing: false };
  bank.push(...items);
}

// ---------- 去重（题库内部） ----------

const kept = [];
const exactSeen = new Map();
const rawIndex = [];

for (const q of bank) {
  const n = normStem(q.stem);
  if (exactSeen.has(n)) {
    const first = exactSeen.get(n);
    report.removed.push({ id: q.id, reason: '题库内完全重复', keptId: first.id, file: q._file });
    continue;
  }

  let nearHit = null;
  for (const prev of kept) {
    if (prev.subject !== q.subject) continue;
    const j = jaccard(prev.stem, q.stem);
    const prefix = n.slice(0, 30) === normStem(prev.stem).slice(0, 30);
    if (j >= 0.85 || (prefix && n.length >= 20)) {
      const decision = sameQuestion(prev, q);
      if (decision.same) {
        nearHit = { prev, j, decision };
        break;
      }
      report.nearKept.push({
        id: q.id,
        other: prev.id,
        jaccard: Number(j.toFixed(3)),
        reason: decision.reason
      });
    }
  }
  if (nearHit) {
    report.removed.push({
      id: q.id,
      reason: `题库内近似重复（J=${nearHit.j.toFixed(3)}，${nearHit.decision.reason}）`,
      keptId: nearHit.prev.id,
      file: q._file
    });
    continue;
  }

  exactSeen.set(n, q);
  kept.push(q);
  rawIndex.push({ q, n });
}

// ---------- 与两套真题去重 ----------

const examCtx = {};
vm.createContext(examCtx);
for (const f of ['exam1-data.js', 'exam2-data.js']) {
  vm.runInContext(fs.readFileSync(path.join(HERE, f), 'utf8'), examCtx);
}
const EXAM1 = examCtx.EXAM1_DATA;
const EXAM2 = examCtx.EXAM2_DATA;
const EXAMS = [...EXAM1, ...EXAM2];

const finalBank = [];
for (const q of kept) {
  const n = normStem(q.stem);
  let hit = null;
  for (const e of EXAMS) {
    if (e.subject !== q.subject) continue;
    const en = normStem(e.stem);
    const j = jaccard(q.stem, e.stem);
    const prefix = n.slice(0, 30) === en.slice(0, 30);
    if (n === en || (prefix && n.length >= 20) || j >= 0.85) {
      const decision = sameQuestion(q, e);
      if (decision.same) { hit = { e, j, decision }; break; }
      report.nearKept.push({ id: q.id, other: e.id, jaccard: Number(j.toFixed(3)), reason: '与真题近似但' + decision.reason });
    }
  }
  if (hit) {
    report.removed.push({ id: q.id, reason: `与 ${hit.e.id} 重复`, keptId: hit.e.id, file: q._file });
    continue;
  }
  finalBank.push(q);
}

// ---------- 字段统一、KP 映射、图片路径 ----------

const SUBJECTS = ['数量关系', '数学基础', '资料分析', '图形推理', '言语理解', '常识判断', '判断推理', '物理'];
const effectiveKp = q => mapKpName(q.kp_name, q.subject).code;

function rewriteImage(p) {
  if (!p || /^https?:/.test(p)) return p;
  if (p.startsWith('assets/')) return p;
  report.imageRewrites++;
  return 'assets/bank/' + p;
}

function imageExists(rel) {
  if (!rel || /^https?:/.test(rel)) return true;
  if (fs.existsSync(path.join(ROOT, '_build', rel))) return true;
  const bankRel = rel.replace(/^assets\/bank\//, '');
  return fs.existsSync(path.join(BANK_DIR, bankRel));
}

const out = [];
for (const src of finalBank) {
  const q = {
    id: src.id,
    source: 'bank',
    origin: src.origin || '自编',
    type: src.type,
    subject: src.subject,
    kp: '',
    kp_name: src.kp_name,
    stem: src.stem,
    options: Array.isArray(src.options) ? src.options : [],
    images: (src.images || []).map(rewriteImage),
    option_images: (src.option_images || []).map(rewriteImage),
    material: src.material ?? null,
    material_title: src.material_title ?? null,
    answer: src.answer,
    answer_letters: src.answer_letters,
    explanation: src.explanation,
    difficulty: src.difficulty,
    confidence: src.confidence,
    defects: Array.isArray(src.defects) ? [...src.defects] : [],
    tags: Array.isArray(src.tags) ? [...src.tags] : []
  };

  // 已有合法 kp 优先，其次 kp_name 映射
  if (src.kp && KP_CODES.has(src.kp)) {
    q.kp = src.kp;
    report.mappingVia['已有kp'] = (report.mappingVia['已有kp'] || 0) + 1;
  } else {
    const m = mapKpName(src.kp_name, src.subject);
    q.kp = m.code;
    report.mappingVia[m.via] = (report.mappingVia[m.via] || 0) + 1;
    if (!m.code) report.unmapped.push({ id: q.id, kp_name: q.kp_name, subject: q.subject });
  }

  if (FIXES[q.id]) Object.assign(q, FIXES[q.id]);

  for (const p of [...q.images, ...q.option_images]) {
    if (!imageExists(p)) report.missingImages.push({ id: q.id, image: p });
  }

  out.push(q);
}

report.merged = out.length;

// ---------- bank-data.js ----------

const bankJs = `/* Generated by T10 merge.mjs on ${GENERATED_AT} from _bank/*.jsonl */
/* 图片路径统一为 assets/bank/...（对应 _bank/ 下的 figures/...） */
const BANK_DATA = ${JSON.stringify(out, null, 2)};
if (typeof globalThis !== "undefined") globalThis.BANK_DATA = BANK_DATA;
`;
fs.writeFileSync(path.join(HERE, 'bank-data.js'), bankJs, 'utf8');

// ---------- 全量（真题 + 题库）统计 ----------

const ALL = [...EXAM1, ...EXAM2, ...out];
const by = (arr, fn) => arr.reduce((m, q) => { const k = fn(q); m[k] = (m[k] || 0) + 1; return m; }, {});

const order = (obj, keys) => Object.fromEntries(keys.map(k => [k, obj[k] || 0]));
const bySubject = order(by(ALL, q => q.subject), SUBJECTS);
const byType = order(by(ALL, q => q.type), ['single', 'multi', 'fill']);
const byDifficulty = order(by(ALL, q => String(q.difficulty)), ['1', '2', '3', '4', '5']);
const byConfidence = order(by(ALL, q => q.confidence), ['high', 'medium', 'low']);
const byKp = {};
for (const k of KP_LIST) byKp[k.code] = 0;
for (const q of ALL) if (q.kp) byKp[q.kp] = (byKp[q.kp] || 0) + 1;

const unmappedAll = ALL.filter(q => !q.kp).map(q => q.id);

// ---------- kp-data.js ----------

const kpData = KP_LIST.map(k => {
  const anchorIds = (k.anchors || []).filter(id => ALL.some(q => q.id === id));
  return {
    ...k,
    question_count: byKp[k.code] || 0,
    anchor_ids: anchorIds,
    teach_ready: teachCodes.has(k.code)
  };
});

const kpJs = `/* Generated by T10 merge.mjs on ${GENERATED_AT} from _build/kp/kp-taxonomy.json */
const KP_DATA = ${JSON.stringify(kpData, null, 2)};
if (typeof globalThis !== "undefined") globalThis.KP_DATA = KP_DATA;
`;
fs.writeFileSync(path.join(HERE, 'kp-data.js'), kpJs, 'utf8');

// ---------- quiz-index.json ----------

const index = {
  generated_at: GENERATED_AT,
  total: ALL.length,
  by_subject: bySubject,
  by_type: byType,
  by_difficulty: byDifficulty,
  by_confidence: byConfidence,
  by_kp: byKp,
  unmapped: unmappedAll
};
fs.writeFileSync(path.join(HERE, 'quiz-index.json'), JSON.stringify(index, null, 2) + '\n', 'utf8');

// ---------- 跨卷同题提示（只报告，不删） ----------

for (let i = 0; i < EXAM1.length; i++) {
  for (let j = 0; j < EXAM2.length; j++) {
    const a = EXAM1[i], b = EXAM2[j];
    const sameText = normStem(a.stem) === normStem(b.stem);
    const sameImg = imageSig(a) !== '[]' && imageSig(a) === imageSig(b);
    const sameOpt = optionSig(a) !== '[]' && optionSig(a) === optionSig(b);
    if ((sameText && (sameImg || sameOpt)) || (sameImg && sameOpt)) {
      report.crossExam.push({ a: a.id, b: b.id, answerA: a.answer_letters || a.answer, answerB: b.answer_letters || b.answer });
    }
  }
}

// ---------- 控制台摘要 ----------

console.log('== 输入 ==');
for (const [k, v] of Object.entries(report.files)) console.log(k, v.missing ? '缺失' : v.count);
console.log('合并后题库:', report.merged);
console.log('\n== 去重 ==');
console.log('删除:', report.removed.length);
report.removed.forEach(r => console.log(`  - ${r.id} (${r.reason}) 保留 ${r.keptId}`));
console.log('近似但保留:', report.nearKept.length);
report.nearKept.forEach(r => console.log(`  - ${r.id} ~ ${r.other} J=${r.jaccard}：${r.reason}`));
console.log('跨卷同题提示:', report.crossExam.length);
report.crossExam.forEach(r => console.log(`  - ${r.a}(${r.answerA}) ~ ${r.b}(${r.answerB})`));

console.log('\n== 映射 ==');
console.log('方式:', JSON.stringify(report.mappingVia));
console.log('未映射:', report.unmapped.length);
report.unmapped.forEach(u => console.log(`  - ${u.id} ${u.kp_name} [${u.subject}]`));
console.log('图片重写:', report.imageRewrites, '缺失:', report.missingImages.length);
report.missingImages.forEach(x => console.log(`  - ${x.id} ${x.image}`));

console.log('\n== 全量统计 ==');
console.log('exam1', EXAM1.length, 'exam2', EXAM2.length, 'bank', out.length, 'total', ALL.length);
console.log('科目:', JSON.stringify(bySubject));
console.log('题型:', JSON.stringify(byType));
console.log('难度:', JSON.stringify(byDifficulty));
console.log('置信度:', JSON.stringify(byConfidence));
console.log('未映射总数:', unmappedAll.length, unmappedAll.slice(0, 20));

console.log('\n== KP 覆盖（题量/目标）==');
for (const k of kpData) console.log(`${k.code}\t${k.name}\t${k.question_count}/${k.target_count}\t${k.teach_ready ? '有卡' : '无卡'}`);
