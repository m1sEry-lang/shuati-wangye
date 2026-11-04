const fs = require('fs');
const path = require('path');
const root = path.resolve(__dirname, '..', '..');
const t = JSON.parse(fs.readFileSync(path.join(root, '_build/teach/kp-teach.json'), 'utf8'));
const raw1 = fs.readFileSync(path.join(root, 'exam1-data.js'), 'utf8');
const exam1 = eval(raw1.replace(/^const QUIZ_DATA =/, 'var QUIZ_DATA =') + '; QUIZ_DATA');
const exam2 = fs.readFileSync(path.join(root, '_source/exam2/exam2-raw.jsonl'), 'utf8').trim().split(/\r?\n/).map((l) => JSON.parse(l));
const norm = (s) => String(s || '').replace(/\s+/g, '');
const get = (qid) => {
  const m = qid.match(/^exam(\d)-0*(\d+)$/);
  const arr = m[1] === '1' ? exam1 : exam2;
  return arr.find((x) => Number(x.idx) === Number(m[2]));
};
const want = process.argv.slice(2);
for (const c of t.cards) {
  if (want.length && !want.includes(c.code)) continue;
  const we = c.worked_example;
  const src = get(we.question_id);
  const letters = src.answer_letters || String(src.answer).match(/^[A-Z]+/)?.[0] || '';
  const okAns = norm(we.answer) === norm(letters) || norm(we.answer) === norm(src.answer);
  const okStem = norm(src.stem) === norm(we.stem);
  console.log('=== ' + c.code + ' ' + we.question_id + ' | 答案' + (okAns ? 'OK' : 'MISMATCH card=' + we.answer + ' src=' + JSON.stringify(src.answer) + '/' + JSON.stringify(letters)) + ' | stem' + (okStem ? 'OK' : 'DIFF'));
  if (!okStem) {
    console.log('  SRC : ' + src.stem);
    console.log('  CARD: ' + we.stem);
  }
  const so = (src.options || []).map((o) => (o && typeof o === 'object' ? o.text : o));
  const co = (we.options || []).map((o) => (o && typeof o === 'object' ? o.text : o));
  if (so.length && norm(so.join('|')) !== norm(co.join('|'))) {
    console.log('  OPT SRC : ' + JSON.stringify(so));
    console.log('  OPT CARD: ' + JSON.stringify(co));
  }
}
