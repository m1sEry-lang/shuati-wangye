// 叠加类（去同存异 / 求同 / 求全 / 黑白块叠加）题目生成器
// 图形用「候选线集合」或「候选黑格集合」表示，答案由集合运算算出来，
// 解析里画了哪些线、每个干扰项比答案多画/少画了什么，都由程序核对后再写出。
import { segCell, blockCell } from './render.mjs';

// 正方形 + 横竖中线 + 两条对角线 = 8 条候选线。
// 记号：两位数字分别是 x、y 在 GP[18,50,82] 中的下标，所以 00=左上、20=右上、02=左下、22=右下。
export const L8 = {
  T: '00-20', B: '02-22', L: '00-02', R: '20-22',
  H: '01-21', V: '10-12', D: '00-22', A: '02-20',
};
export const LINE_NAME = {
  T: '上边', B: '下边', L: '左边', R: '右边',
  H: '中间横线', V: '中间竖线', D: '左上到右下的斜线', A: '右上到左下的斜线',
};
const LINE_ORDER = ['T', 'B', 'L', 'R', 'H', 'V', 'D', 'A'];

export const CELL_NAME = ['左上', '上中', '右上', '左中', '正中', '右中', '下左', '下中', '右下'];

const uniq = a => [...new Set(a)];
const sortLines = a => uniq(a).sort((x, y) => LINE_ORDER.indexOf(x) - LINE_ORDER.indexOf(y));
const sortCells = a => uniq(a).sort((x, y) => x - y);

export const lines = keys => segCell(sortLines(keys).map(k => L8[k]));
export const blocks = set => {
  const s = new Set(set);
  const rows = [];
  for (let r = 0; r < 3; r++) {
    let row = '';
    for (let c = 0; c < 3; c++) row += s.has(r * 3 + c) ? 'B' : 'W';
    rows.push(row);
  }
  return blockCell(rows);
};
export const fmtLines = keys => sortLines(keys).map(k => LINE_NAME[k]).join('、');
export const fmtCells = set => sortCells(set).map(i => CELL_NAME[i]).join('、');

export const xo = (a, b) => {
  const A = new Set(a), B = new Set(b);
  return uniq([...a, ...b]).filter(x => !(A.has(x) && B.has(x)));
};
export const un = (a, b) => uniq([...a, ...b]);
export const inter = (a, b) => {
  const B = new Set(b);
  return uniq(a.filter(x => B.has(x)));
};
const OPS = { xo, un, inter };

// 线段图和黑白块各有一套说法，免得解析里出现“都涂过的线段”这类不通的话
const SAY = {
  line: {
    none: '一条线段都没有', verb: '画', dverb: '画',
    xo: '第三幅图是前两幅图叠加后“去同存异”的结果——两幅图都画过的线段互相抵消，只在一幅图里出现的线段保留下来。',
    un: '第三幅图是前两幅图叠加“求全”的结果——把两幅图画过的线段全部合在一起，重复的只算一次。',
    inter: '第三幅图是前两幅图“求同”的结果——只保留两幅图都画过的那几条线段，各画各的统统去掉。',
    xoStep: (a, b, i, c) => `第一幅画了${a}，第二幅画了${b}，两幅都画过的${i}互相抵消，只剩下${c}`,
    unStep: (a, b, i, c) => `第一幅画了${a}，第二幅画了${b}，全部合在一起、重复的只算一次，得到${c}`,
    interStep: (a, b, i, c) => `第一幅画了${a}，第二幅画了${b}，两幅都画过的只有${c}`,
    other: '那是另一组线段的拼法',
  },
  block: {
    none: '一个黑格都没有', verb: '涂黑', dverb: '涂',
    xo: '第三幅图是前两幅图叠加后“去同存异”的结果——两幅图都涂黑的小格互相抵消，只在一幅图里涂黑的小格保留下来。',
    un: '第三幅图是前两幅图叠加“求全”的结果——把两幅图涂黑的小格全部合在一起，重复的只算一次。',
    inter: '第三幅图是前两幅图“求同”的结果——只保留两幅图都涂黑的那些小格。',
    xoStep: (a, b, i, c) => `第一幅把${a}涂黑，第二幅把${b}涂黑，两幅都涂黑的${i}互相抵消，剩下${c}涂黑`,
    unStep: (a, b, i, c) => `第一幅把${a}涂黑，第二幅把${b}涂黑，全部合在一起、重复的只算一次，${c}涂黑`,
    interStep: (a, b, i, c) => `第一幅把${a}涂黑，第二幅把${b}涂黑，两幅都涂黑的只有${c}`,
    other: '那是另一种涂法',
  },
};
const OPNAMES = {
  xo: '去同存异（公共部分抵消）',
  un: '叠加求全（全部合起来）',
  inter: '求同（只留公共部分）',
};

// “这个选项比正确答案多画了…、少了…”
export function diffPhrase(ans, opt, fmt, verb) {
  const inAns = new Set(ans), inOpt = new Set(opt);
  const add = opt.filter(x => !inAns.has(x));
  const gone = ans.filter(x => !inOpt.has(x));
  const parts = [];
  if (add.length) parts.push(`多${verb}了${fmt(add)}`);
  if (gone.length) parts.push(`少了${fmt(gone)}`);
  return parts;
}

// 把干扰项翻译成“为什么错”：先认出它其实是另一种运算，再算出多/少了什么
function whyWrong(d, a, b, ans, fmt, say, op) {
  const same = (x) => fmt(x) === fmt(d);
  let reason = null;
  for (const k of ['xo', 'un', 'inter']) {
    if (k !== op && same(OPS[k](a, b))) reason = `那是${OPNAMES[k]}的结果`;
  }
  if (!reason) {
    if (same(a)) reason = '那是照抄第一幅图的结果';
    else if (same(b)) reason = '那是照抄第二幅图的结果';
    else if (d.length === 0) reason = `那是一幅空图，${say.none}`;
    else reason = say.other;
  }
  const diff = diffPhrase(ans, d, fmt, say.dverb);
  return `${reason}，比正确答案${diff.length ? diff.join('、') : '一模一样'}`;
}

// ---------- 生成一道叠加题 ----------
// mode: row（图1、图2 → 空白）| two（两组，第一组完整）| grid9（九宫格，每行一条规律）
// op:   xo（去同存异）| un（叠加求全）| inter（求同）
// kind: line（8 条候选线）| block（3×3 黑白格）
export function overlay({
  id, kp_name, tag, difficulty, mode = 'two', op = 'xo',
  groups, distractors, observe, kind = 'line', tags = ['高频'], note = '', lead = '',
}) {
  const f = OPS[op];
  if (!f) throw new Error('未知运算 ' + op);
  const fmt = kind === 'line' ? fmtLines : fmtCells;
  const draw = kind === 'line' ? lines : blocks;
  const say = SAY[kind];
  const step = { xo: say.xoStep, un: say.unStep, inter: say.interStep }[op];

  const rows = groups.map(([a, b]) => ({ a, b, c: f(a, b) }));
  if (mode === 'grid9' && rows.length !== 3) throw new Error('grid9 需要 3 行');
  if (mode === 'two' && rows.length !== 2) throw new Error('two 需要 2 组');
  if (mode === 'row' && rows.length !== 1) throw new Error('row 需要 1 组');

  const stem = [];
  if (mode === 'grid9') for (const r of rows) stem.push(draw(r.a), draw(r.b), r === rows[rows.length - 1] ? null : draw(r.c));
  else if (mode === 'two') stem.push(draw(rows[0].a), draw(rows[0].b), draw(rows[0].c), draw(rows[1].a), draw(rows[1].b), null);
  else stem.push(draw(rows[0].a), draw(rows[0].b), null);

  const list = x => (x.length ? fmt(x) : say.none);
  const core = r => step(list(r.a), list(r.b), list(inter(r.a, r.b)), list(r.c));
  const label = i => (mode === 'grid9' ? `第${i + 1}行` : `第${i + 1}组`);
  const unit = mode === 'grid9' ? '行' : '组';
  const known = rows.slice(0, -1);
  const tail = rows[rows.length - 1];
  const verified = known.length
    ? `${known.map((r, i) => `${label(i)}：${core(r)}`).join('；')}——每${unit}给出的第三幅图正好是这样，规律核对无误。`
    : '';

  const explain =
    `观察对象：${observe} `
    + `规律：${lead}${say[op]}`
    + `${verified}`
    + `空白处：${core(tail)}，所以空白里要${say.verb}${list(tail.c)}。`
    + `逐项验证：${distractors.map(d => whyWrong(d, tail.a, tail.b, tail.c, fmt, say, op)).join('；')}。`
    + `${note}只有${say.verb === '画' ? '画' : '涂'}满${list(tail.c)}的那个选项符合。`;

  const cfg = { row: [22, 0.74], two: [20, 0.74], grid9: [14, 0.8] }[mode];

  return {
    id, kp_name, tag, difficulty,
    cols: 3, pad: cfg[0], ratio: cfg[1],
    stem, correct: draw(tail.c), wrong: distractors.map(draw),
    explanation: explain, tags,
    verify() {
      if (distractors.length !== 3) throw new Error('干扰项必须是 3 个');
      if (new Set(distractors.map(d => fmt(d))).size !== 3) throw new Error('两个干扰项画出来完全相同');
      distractors.forEach((d, i) => {
        if (fmt(d) === fmt(tail.c)) throw new Error(`第 ${i + 1} 个干扰项和正确答案相同`);
      });
      if (tail.c.length === 0) throw new Error('答案退化成空图');
      rows.forEach((r, i) => {
        if (fmt(r.a) === fmt(r.b)) throw new Error(`${label(i)} 的两幅图完全相同，规律无从核对`);
        const three = new Set([fmt(xo(r.a, r.b)), fmt(un(r.a, r.b)), fmt(inter(r.a, r.b))]);
        if (three.size !== 3) throw new Error(`${label(i)} 的去同存异/求全/求同有三种算出来相同，干扰项会和答案撞车`);
      });
    },
  };
}
