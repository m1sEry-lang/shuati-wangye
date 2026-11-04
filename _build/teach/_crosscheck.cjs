const fs = require('fs');
const path = require('path');
const root = path.resolve(__dirname, '..', '..');
const t = JSON.parse(fs.readFileSync(path.join(root, '_build/teach/kp-teach.json'), 'utf8'));

// exam1
const raw1 = fs.readFileSync(path.join(root, 'exam1-data.js'), 'utf8');
const exam1 = eval(raw1.replace(/^const QUIZ_DATA =/, 'var QUIZ_DATA =') + '; QUIZ_DATA');
// exam2
const exam2 = fs
  .readFileSync(path.join(root, '_source/exam2/exam2-raw.jsonl'), 'utf8')
  .trim()
  .split(/\r?\n/)
  .map((l) => JSON.parse(l));

const norm = (s) => String(s || '').replace(/\s+/g, '').replace(/[‘’]/g, "'").replace(/[“”]/g, '"');
const get = (qid) => {
  const m = qid.match(/^exam(\d)-0*(\d+)$/);
  if (!m) return null;
  const arr = m[1] === '1' ? exam1 : exam2;
  return arr.find((x) => Number(x.idx) === Number(m[2])) || null;
};

console.log('exam1:', exam1.length, 'exam2:', exam2.length);
for (const c of t.cards) {
  const we = c.worked_example;
  const src = get(we.question_id);
  const flags = [];
  if (!src) {
    console.log(c.code, we.question_id, '!! 真题不存在');
    continue;
  }
  if (norm(src.stem) !== norm(we.stem)) flags.push('STEM不同');
  if (norm(src.answer) !== norm(we.answer)) flags.push('ANSWER不同 src=' + JSON.stringify(src.answer) + ' card=' + JSON.stringify(we.answer));
  const conf = src.confidence || '(exam1无字段→medium)';
  // multi/single option check
  const srcOpts = (src.options || []).map((o) => (o && typeof o === 'object' ? o.text : o)).map(norm);
  const cardOpts = (we.options || []).map((o) => (o && typeof o === 'object' ? o.text : o)).map(norm);
  if (srcOpts.length && !cardOpts.length) flags.push('卡片未复制选项');
  else if (srcOpts.length && srcOpts.join('|') !== cardOpts.join('|')) flags.push('选项不同');
  // answer letter validity for choice questions
  if (/[A-Z]/.test(String(we.answer))) {
    const n = cardOpts.length || srcOpts.length;
    for (const ch of String(we.answer)) {
      const i = ch.charCodeAt(0) - 65;
      if (i >= n) flags.push('答案字母超出选项数');
    }
  }
  console.log([c.code, we.question_id, 'type=' + (src.type || '?'), 'conf=' + conf, 'srcOpts=' + srcOpts.length, flags.join(' ; ') || 'OK'].join(' | '));
  if (src.confidence === 'low') console.log('   >>> LOW confidence, 不可作教学锚题');
}
