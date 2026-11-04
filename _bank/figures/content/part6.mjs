// 0051–0060 九宫格与类比推理
// 规律都由数据算出来：位置、形状、大小、边数、区域数都是代码给的，
// verify() 再把“想定的关系”和图上真正画出来的东西核对一遍，不符就让构建失败。
import { cell, circ, rect, poly, dot, line, arc, rot, mirrorX, mirrorY, blockCell, cellKey } from '../render.mjs';
import { fig, must } from '../geom.mjs';

const KP = '九宫格与类比';
const GRID = { cols: 3, pad: 12, ratio: 0.86 };   // 3×3 九宫格
const PAIR = { cols: 2, pad: 24, ratio: 0.74 };   // 2×2 类比

// ---------- 画图的零件 ----------
// 3×3 方格：set 里的小格涂黑，其余留白（这样网格线是完整的）
function grid3(set) {
  const a = ['WWW', 'WWW', 'WWW'];
  for (const i of set) {
    const r = Math.floor(i / 3), c = i % 3;
    a[r] = a[r].slice(0, c) + 'B' + a[r].slice(c + 1);
  }
  return blockCell(a);
}
const RING_NAME = ['左上', '上中', '右上', '左中', '正中', '右中', '左下', '下中', '右下'];
const RING = [0, 1, 2, 5, 8, 7, 6, 3]; // 最外一圈，顺时针

// 带一头小圆点的指针：转 180° 以后和原来不一样，方向才谈得上清楚
const POINTER = deg => rot(cell(line([[24, 76], [76, 24]]), dot(76, 24, 5)), deg);
const DIR = ['右上', '正右', '右下', '正下', '左下', '正左', '左上', '正上'];
const dirName = deg => DIR[Math.round((((deg % 360) + 360) % 360) / 45) % 8];
// 从上一幅到这一幅顺时针走了几格（每格 45°）
const TURN = {
  0: '原地一点没转', 1: '照规律顺时针转了 45°', 2: '转了 90°，多转一格',
  3: '转了 135°，多转两格', 7: '逆时针转了 45°，方向搞反',
};

const SH = ['C', 'S', 'T'];
const SH_NAME = { C: '圆形', S: '正方形', T: '三角形' };
const SIZE = [34, 25, 17];
const SIZE_NAME = ['大', '中', '小'];
function shp(t, s) {
  return t === 'C' ? circ(50, 50, s)
    : t === 'S' ? rect(50 - s, 50 - s, 2 * s, 2 * s)
      : poly([[50 - s, 50 + s * 0.8], [50 + s, 50 + s * 0.8], [50, 50 - s]]);
}
const one = (t, s) => cell(shp(t, s));
const nest = ([a, b]) => cell(shp(a, 34), shp(b, 12));
const shpSize = s => (s.t === 'circ' ? s.r : s.t === 'rect' ? s.w / 2 : s.pts[1][0] - 50);

// 正方形、三角形（用 geom 数封闭区域）
const SQ = [[20, 20, 80, 20], [80, 20, 80, 80], [80, 80, 20, 80], [20, 80, 20, 20]];
const TRI = [[50, 14, 16, 86], [16, 86, 84, 86], [84, 86, 50, 14]];

// 翻折：先在顶点坐标上翻，再和渲染器的镜像逐一核对
const flipX = pts => pts.map(([x, y]) => [100 - x, y]);
const flipY = pts => pts.map(([x, y]) => [x, 100 - y]);
const cornerName = pts => {
  const cx = pts.reduce((s, p) => s + p[0], 0) / pts.length;
  const cy = pts.reduce((s, p) => s + p[1], 0) / pts.length;
  for (const p of pts) {
    const o = pts.filter(q => q !== p);
    if (o.some(q => Math.abs(q[0] - p[0]) < 0.5) && o.some(q => Math.abs(q[1] - p[1]) < 0.5)) {
      return (p[0] < cx ? '左' : '右') + (p[1] > cy ? '下' : '上');
    }
  }
  throw new Error('找不到直角顶点');
};
const L0 = [[26, 18], [26, 82], [74, 82], [74, 60], [48, 60], [48, 18]];
const STEP = [[22, 74], [22, 54], [44, 54], [44, 34], [78, 34], [78, 74]];
const TRI0 = [[26, 20], [26, 80], [76, 80]];
const ROW_SHAPES = [L0, STEP, TRI0];
const SHAPE_LABEL = ['L 形', '台阶形', '直角三角形'];
// 每行：原图 → 左右翻 → 再上下翻
const foldPts = (mr, mc) => {
  const base = ROW_SHAPES[mr];
  return mc === 0 ? base : mc === 1 ? flipX(base) : flipY(flipX(base));
};

// 上下两排、每排四格的标尺
const CX4 = [23, 41, 59, 77];
const SLOT = ['最左格', '左数第二格', '右数第二格', '最右格'];
const STRIP = [
  rect(14, 30, 72, 40), line([[32, 30], [32, 70]]), line([[50, 30], [50, 70]]),
  line([[68, 30], [68, 70]]), line([[14, 50], [86, 50]]),
];
const mark = (b, w) => cell(...STRIP, dot(CX4[b], 40, 5), circ(CX4[w], 60, 7));
// 每一行各自从左边起步：黑点每格右移一格（到最右绕回最左），白圈每格左移一格
const SB = [0, 1, 2], SW0 = 3;
const blackAt = (mr, mc) => (SB[mr] + mc) % 4;
const whiteAt = mc => (SW0 - mc + 4) % 4;

// 方框里放 k 个小圆
const inBox = k => cell(rect(16, 16, 68, 68), ...spread(k).map(x => circ(x, 50, 9)));
const spread = k => (k === 1 ? [50] : Array.from({ length: k }, (_, i) => 26 + (48 * i) / (k - 1)));
// 沿竖线切开、靠左的一半圆
const halfDisc = () => ({ parts: [cell(line([[50, 20], [50, 80]])), cell(arc(50, 50, 30, 270, 90))] });

const BASE = [0, 90, 180];
const gridData = fn => Array.from({ length: 9 }, (_, i) => fn(Math.floor(i / 3), i % 3));
const gridStem = fn => [...gridData(fn).slice(0, 8), null];

// ---------- 自检用的小工具 ----------
function latin(arr, all, label) {
  if (new Set(arr).size !== arr.length || all.some(x => !arr.includes(x))) {
    throw new Error(`${label}不满足“每样各出现一次”：${arr.join(',')}`);
  }
}
const missing = (arr, all, label) => {
  const m = all.filter(x => !arr.includes(x));
  if (m.length !== 1) throw new Error(`${label}里剩下的不止一个`);
  return m[0];
};
function assertDistinct(cells, label = '四个图') {
  const keys = cells.map(c => cellKey(c));
  const dup = keys.findIndex((k, i) => keys.indexOf(k) !== i);
  if (dup >= 0) throw new Error(`${label}第 ${dup + 1} 个和前面的画出来完全一样，选项分不开`);
}
const countIn = (c, k, label) => {
  if (c.shapes.length - 1 !== k) throw new Error(`${label}里画了 ${c.shapes.length - 1} 个，想定 ${k} 个`);
};

export default [
  {
    id: 'bank-fig-0051', kp_name: KP, tag: '小圆个数·九宫格', difficulty: 2, ...GRID,
    stem: [1, 2, 3, 1, 2, 3, 1, 2, null].map(k => (k === null ? null : inBox(k))),
    correct: inBox(3),
    wrong: [inBox(1), inBox(4), inBox(2)],
    explanation: '', tags: ['入门'],
    verify() {
      [1, 2, 3, 1, 2, 3, 1, 2].forEach((k, i) => countIn(this.stem[i], k, `第${i + 1}格`));
      countIn(inBox(3), 3, '答案');
      countIn(inBox(1), 1, '干扰一');
      countIn(inBox(4), 4, '干扰二');
      countIn(inBox(2), 2, '干扰三');
      assertDistinct([inBox(3), inBox(1), inBox(4), inBox(2)], '这');
      this.explanation =
        '观察对象：每个方框里有几个小圆。规律：横着看，每一行都是从左到右依次多 1 个——第一行 1、2、3 个，第二行也是 1、2、3 个；竖着看，同一列三格的个数完全一样（第一列都是 1 个、第二列都是 2 个、第三列都该是 3 个），横竖两种看法对得上。第三行已经给了 1 个和 2 个，所以空白处要 3 个小圆。'
        + '逐项验证：只有 1 个小圆的是第一列的数量；画了 4 个的比规律多 1 个；2 个小圆是第二列的数量；只有 3 个小圆符合。';
    },
  },
  {
    id: 'bank-fig-0052', kp_name: KP, tag: '切一半·类比', difficulty: 2, ...PAIR,
    stem: [cell(circ(50, 50, 30)), halfDisc(), cell(rect(20, 20, 60, 60)), null],
    correct: cell(rect(20, 20, 30, 60)),
    wrong: [cell(rect(20, 20, 60, 30)), cell(rect(20, 20, 60, 60)), cell(rect(35, 35, 30, 30))],
    explanation: '', tags: ['入门'],
    verify() {
      const ans = cell(rect(20, 20, 30, 60));
      const r = ans.shapes[0];
      if (r.w !== 30 || r.h !== 60) throw new Error('答案不是“宽减半、高不变”的长方形');
      const half = cell(rect(20, 20, 60, 30));
      if (half.shapes[0].w * half.shapes[0].h !== r.w * r.h) throw new Error('横切与竖切的两半面积不相等，类比不成立');
      assertDistinct([ans, half, cell(rect(20, 20, 60, 60)), cell(rect(35, 35, 30, 30))], '这');
      this.explanation =
        '观察对象：每组左图变成右图的过程。规律：第一组把整个圆沿一条竖线切成两半，只留下其中一半——高（直径）没变，宽少了一半；照这样，第二组也要把正方形沿竖线切成两半，得到高不变、宽减半的长方形。'
        + '逐项验证：横扁的那块是沿横线切出来的，切线方向错了；和左图一样大的正方形是一刀没切；那个小正方形是把宽和高都减了一半（面积只剩四分之一），不是一半；只有高不变、宽减半的竖长方形符合。';
    },
  },
  {
    id: 'bank-fig-0053', kp_name: KP, tag: '黑格绕外圈移动·九宫格', difficulty: 3, ...GRID,
    stem: gridStem((mr, mc) => grid3([RING[(mr * 3 + mc) % 8]])),
    correct: grid3([RING[0]]),
    wrong: [grid3([4]), grid3([RING[6]]), grid3([RING[2]])],
    explanation: '', tags: ['高频'],
    verify() {
      if (new Set(RING).size !== 8 || RING.includes(4)) throw new Error('外圈顺序表不对');
      const seq = gridData((mr, mc) => RING[(mr * 3 + mc) % 8]);
      for (let t = 0; t < 8; t++) {
        if (RING.indexOf(seq[t + 1]) !== (RING.indexOf(seq[t]) + 1) % 8) {
          throw new Error(`第${t + 1}幅到第${t + 2}幅黑格不是顺时针走一格`);
        }
      }
      const ans = seq[8];
      if (ans !== RING[0]) throw new Error('第九格推不出黑格回到起点');
      assertDistinct([grid3([ans]), grid3([4]), grid3([RING[6]]), grid3([RING[2]])], '这');
      const p = i => RING_NAME[RING[i]];
      this.explanation =
        `观察对象：3×3 方格里唯一那个黑格待在哪个位置。规律：黑格贴着最外一圈顺时针走，每幅走一格。第一行依次在${p(0)}、${p(1)}、${p(2)}；第二行接着${p(3)}、${p(4)}、${p(5)}；第三行到了${p(6)}、${p(7)}，再顺时针走一格就绕回起点，回到${p(0)}。`
        + `逐项验证：涂在正中的那幅，黑格一直待在外圈，正中间从来没涂过；涂在${p(6)}的是往回退了一格；涂在${p(2)}的是多走了两格；只有黑格回到${p(0)}的那幅符合。`;
    },
  },
  {
    id: 'bank-fig-0054', kp_name: KP, tag: '内外互换·类比', difficulty: 3, ...PAIR,
    stem: [nest(['C', 'S']), nest(['S', 'C']), nest(['T', 'C']), null],
    correct: nest(['C', 'T']),
    wrong: [nest(['T', 'C']), nest(['C', 'C']), nest(['S', 'T'])],
    explanation: '', tags: ['高频'],
    verify() {
      for (const [[a, b], [x, y]] of [[['C', 'S'], ['S', 'C']], [['T', 'C'], ['C', 'T']]]) {
        if (x !== b || y !== a) throw new Error('右图不是左图的内外互换');
        if (a === b) throw new Error('外框和内芯是同一种图形，互换无从判断');
      }
      const ans = nest(['C', 'T']), left = nest(['T', 'C']);
      if (ans.shapes[0].t !== left.shapes[1].t || ans.shapes[1].t !== left.shapes[0].t) throw new Error('答案没做到内外互换');
      if (ans.shapes[0].r !== 34 || shpSize(ans.shapes[1]) !== 12) throw new Error('换过去以后大小也要跟着换：外面大、里面小');
      assertDistinct([ans, nest(['T', 'C']), nest(['C', 'C']), nest(['S', 'T'])], '这');
      this.explanation =
        '观察对象：每幅图的外框和塞在里面的小图形。规律：第一组左边是大圆套着小正方形，右边就变成大正方形套着小圆——外框和内芯互换位置，换到外面的放大、换到里面的缩小。第二组左边是大三角形套小圆，照同样规律，空白处应是大圆套着小三角形。'
        + '逐项验证：大三角形套小圆和左边一模一样，没换；大圆套小圆是把里面也换成了圆，外框内芯成了同一种；大三角形套小三角形只换了里面，外面还是三角形；只有大圆里放一个小三角形才真正做了互换，符合。';
    },
  },
  {
    id: 'bank-fig-0055', kp_name: KP, tag: '三种图形遍历·九宫格', difficulty: 3, ...GRID,
    stem: gridStem((mr, mc) => one(SH[(mr + mc) % 3], 32)),
    correct: one('S', 32),
    wrong: [one('C', 32), one('T', 32), cell(rect(18, 18, 64, 64), line([[18, 18], [82, 82]]))],
    explanation: '', tags: ['高频'],
    verify() {
      const g = gridData((mr, mc) => SH[(mr + mc) % 3]);
      for (let r = 0; r < 3; r++) latin(g.slice(r * 3, r * 3 + 3), SH, `第${r + 1}行`);
      for (let c = 0; c < 3; c++) latin([g[c], g[c + 3], g[c + 6]], SH, `第${c + 1}列`);
      const ans = missing(g.slice(6, 8), SH, '第三行');
      if (ans !== missing([g[2], g[5]], SH, '第三列')) throw new Error('横竖两个方向推出的图形不一样，规律有歧义');
      if (ans !== 'S') throw new Error('答案推出来不是正方形');
      assertDistinct([one('S', 32), one('C', 32), one('T', 32), cell(rect(18, 18, 64, 64), line([[18, 18], [82, 82]]))], '这');
      this.explanation =
        `观察对象：每格里画的是哪种图形。规律：每一行都要把${SH_NAME.C}、${SH_NAME.S}、${SH_NAME.T}各画一次，每一列也同样三种各一次，画过的就不能再用。第三行前两格画的是${SH_NAME[g[6]]}和${SH_NAME[g[7]]}，第三列前两格画的是${SH_NAME[g[2]]}和${SH_NAME[g[5]]}——横看竖看都只缺${SH_NAME[ans]}，两边说法一致，所以空白处放正方形。`
        + `逐项验证：放${SH_NAME.C}的，第三行里已经有一个${SH_NAME.C}；放${SH_NAME.T}的，第三行开头就画了${SH_NAME.T}，重复；画了个带一条对角线的正方形，图形种类对了但多画出一条线，这一行的图里没这种画法；只有干净的正方形符合。`;
    },
  },
  {
    id: 'bank-fig-0056', kp_name: KP, tag: '形状与大小双遍历·九宫格', difficulty: 4, ...GRID,
    stem: gridStem((mr, mc) => one(SH[(mr + mc) % 3], SIZE[(mr + 2 * mc) % 3])),
    correct: one('S', SIZE[0]),
    wrong: [one('C', SIZE[0]), one('S', SIZE[2]), one('T', SIZE[1])],
    explanation: '', tags: ['高频', '易错'],
    verify() {
      const g = gridData((mr, mc) => SH[(mr + mc) % 3]);
      const z = gridData((mr, mc) => (mr + 2 * mc) % 3);
      for (let r = 0; r < 3; r++) {
        latin(g.slice(r * 3, r * 3 + 3), SH, `第${r + 1}行形状`);
        latin(z.slice(r * 3, r * 3 + 3), [0, 1, 2], `第${r + 1}行大小`);
      }
      for (let c = 0; c < 3; c++) {
        latin([g[c], g[c + 3], g[c + 6]], SH, `第${c + 1}列形状`);
        latin([z[c], z[c + 3], z[c + 6]], [0, 1, 2], `第${c + 1}列大小`);
      }
      if (new Set(g.map((s, i) => s + z[i])).size !== 9) throw new Error('有两格的“形状+大小”完全相同');
      const as = missing(g.slice(6, 8), SH, '第三行形状'), az = missing(z.slice(6, 8), [0, 1, 2], '第三行大小');
      if (as !== missing([g[2], g[5]], SH, '第三列形状') || az !== missing([z[2], z[5]], [0, 1, 2], '第三列大小')) {
        throw new Error('横竖推出的答案不一致');
      }
      const opt = [['C', 0], ['S', 2], ['T', 1]];
      assertDistinct([[as, az], ...opt].map(([s, i]) => one(s, SIZE[i])), '这');
      const why = ([s, i]) => `${SIZE_NAME[i]}${SH_NAME[s]}——${s === as ? `形状正是缺的${SH_NAME[as]}` : `${SH_NAME[s]}在这一行已经画过`}、${i === az ? `${SIZE_NAME[i]}号正是本行缺的大小` : `${SIZE_NAME[i]}号和本行已有的重复`}`;
      this.explanation =
        `观察对象：每格画的是哪种图形、画多大。规律：形状和大小各自轮一遍——每行每列都把${SH_NAME.C}、${SH_NAME.S}、${SH_NAME.T}各画一次，也把大、中、小各用一次。第三行已经画了${SH_NAME[g[6]]}和${SH_NAME[g[7]]}，缺${SH_NAME[as]}；大小上已经用了${SIZE_NAME[z[6]]}和${SIZE_NAME[z[7]]}，缺${SIZE_NAME[az]}；再核对第三列，缺的同样是${SIZE_NAME[az]}${SH_NAME[as]}，两头说法一致。所以空白处是${SIZE_NAME[az]}${SH_NAME[as]}。`
        + `逐项验证：${opt.map(why).join('；')}；只有${SIZE_NAME[az]}${SH_NAME[as]}同时补上形状和大小两个缺口，符合。`;
    },
  },
  {
    id: 'bank-fig-0057', kp_name: KP, tag: '指针每格转 45°·九宫格', difficulty: 3, ...GRID,
    stem: gridStem((mr, mc) => POINTER(BASE[mr] + 45 * mc)),
    correct: POINTER(BASE[2] + 90),
    wrong: [POINTER(0), POINTER(315), POINTER(180)],
    explanation: '', tags: ['高频'],
    verify() {
      const a = gridData((mr, mc) => BASE[mr] + 45 * mc);
      for (let r = 0; r < 3; r++) for (let c = 0; c < 2; c++) {
        const d = (a[r * 3 + c + 1] - a[r * 3 + c] + 360) % 360;
        if (d !== 45) throw new Error(`第${r + 1}行第${c + 1}格到第${c + 2}格转了 ${d}°`);
      }
      assertDistinct([POINTER(a[8]), POINTER(0), POINTER(315), POINTER(180)], '这');
      const prev = a[7];
      const why = deg => TURN[Math.round((((deg - prev) % 360) + 360) % 360 / 45)];
      this.explanation =
        `观察对象：格子里那根短线朝哪个方向（带小圆点的一头算头）。规律：每一行从左到右，指针顺时针转 45°。第一行是${dirName(a[0])}、${dirName(a[1])}、${dirName(a[2])}；第二行从${dirName(a[3])}起同样转过去${dirName(a[4])}、${dirName(a[5])}；第三行前两幅是${dirName(a[6])}、${dirName(a[7])}，再顺时针转 45°就是${dirName(a[8])}。`
        + `逐项验证：指着${dirName(0)}的，${why(0)}；指着${dirName(315)}的，${why(315)}；仍然指着${dirName(180)}的，${why(180)}；只有指针转到${dirName(a[8])}的那幅符合。`;
    },
  },
  {
    id: 'bank-fig-0058', kp_name: KP, tag: '两次翻折·九宫格', difficulty: 3, ...GRID,
    stem: gridStem((mr, mc) => cell(poly(foldPts(mr, mc)))),
    correct: cell(poly(foldPts(2, 2))),
    wrong: [cell(poly(TRI0)), cell(poly(flipX(TRI0))), cell(poly(flipY(TRI0)))],
    explanation: '', tags: ['高频'],
    verify() {
      for (let r = 0; r < 3; r++) {
        const base = ROW_SHAPES[r];
        const a = cell(poly(base)), b = cell(poly(flipX(base))), c = cell(poly(flipY(flipX(base))));
        if (cellKey(b) !== cellKey(mirrorX(a))) throw new Error(`第${r + 1}行第二格和“左右翻”对不上`);
        if (cellKey(c) !== cellKey(mirrorY(b))) throw new Error(`第${r + 1}行第三格和“上下翻”对不上`);
      }
      const ans = foldPts(2, 2);
      const names = [TRI0, flipX(TRI0), flipY(TRI0), ans].map(cornerName);
      if (new Set(names).size !== 4) throw new Error('翻折以后直角位置没分开：' + names.join(','));
      assertDistinct([TRI0, flipX(TRI0), flipY(TRI0), ans].map(pts => cell(poly(pts))), '这');
      this.explanation =
        `观察对象：每一行三幅图之间的翻折关系。规律：第二幅是把第一幅左右翻（像照镜子），第三幅再把第二幅上下翻。第一行的${SHAPE_LABEL[0]}、第二行的${SHAPE_LABEL[1]}都照这两步走；第三行第一幅是直角在${names[0]}的直角三角形，左右翻以后直角落到${names[1]}，再上下翻一次，直角跑到${names[3]}。`
        + `逐项验证：直角在${names[0]}的是照抄第一幅，一次都没翻；直角在${names[1]}的只做了左右翻，少了上下翻那一步；直角在${names[2]}的是先上下翻、左右翻，顺序反了；只有直角在${names[3]}的三角形两步翻折都对，符合。`;
    },
  },
  {
    id: 'bank-fig-0059', kp_name: KP, tag: '加一条分割线·类比', difficulty: 3, ...PAIR,
    stem: [fig(SQ).cell, fig([...SQ, [50, 20, 50, 80]]).cell, fig(TRI).cell, null],
    correct: fig([...TRI, [50, 14, 50, 86]]).cell,
    wrong: [fig([...TRI, [50, 14, 34, 86], [50, 14, 66, 86]]).cell, fig(TRI).cell, fig([...SQ, [50, 20, 50, 80]]).cell],
    explanation: '', tags: ['高频'],
    verify() {
      const a = fig(SQ), b = fig([...SQ, [50, 20, 50, 80]]);
      const c = fig(TRI), d = fig([...TRI, [50, 14, 50, 86]]);
      must(a, { faces: 1 }, '第一组左图');
      must(b, { faces: 2 }, '第一组右图');
      must(c, { faces: 1 }, '第二组左图');
      must(d, { faces: 2 }, '答案');
      const e = fig([...TRI, [50, 14, 34, 86], [50, 14, 66, 86]]);
      must(e, { faces: 3 }, '干扰一');
      assertDistinct([d.cell, e.cell, c.cell, b.cell], '这');
      this.explanation =
        `观察对象：每组右图和左图差在哪。规律：第一组左边是完整的正方形，里面一块都没分开（${a.faces} 个封闭区域），右边在中间加一条竖线，正好分成左右 ${b.faces} 块——只加一条线，一分为二。第二组左边是完整的三角形（${c.faces} 块），照同样规律要从顶点向对边画一条线，分成 ${d.faces} 块。`
        + `逐项验证：画了两条线的分成 ${e.faces} 块，多加了一条；什么都没有的还是 ${c.faces} 块，等于照抄左图；带一条竖线的正方形是第一组右图那一幅，外框换了不能照搬；只有三角形里从顶点到底边画一条线、正好 ${d.faces} 块的符合。`;
    },
  },
  {
    id: 'bank-fig-0060', kp_name: KP, tag: '两个标记相向移动·九宫格', difficulty: 4, ...GRID,
    stem: gridStem((mr, mc) => mark(blackAt(mr, mc), whiteAt(mc))),
    correct: mark(blackAt(2, 2), whiteAt(2)),
    wrong: [mark(1, 0), mark(3, 1), mark(3, 2)],
    explanation: '', tags: ['高频', '易错'],
    verify() {
      const b = gridData((mr, mc) => blackAt(mr, mc)), w = gridData((mr, mc) => whiteAt(mc));
      for (let r = 0; r < 3; r++) for (let c = 0; c < 2; c++) {
        const i = r * 3 + c;
        if ((b[i + 1] - b[i] + 4) % 4 !== 1) throw new Error(`第${r + 1}行黑点不是每格右移一格`);
        if ((w[i] - w[i + 1] + 4) % 4 !== 1) throw new Error(`第${r + 1}行白圈不是每格左移一格`);
      }
      const seen = new Set();
      for (let i = 0; i < 9; i++) {
        const key = b[i] + ',' + w[i];
        if (seen.has(key)) throw new Error(`第${i + 1}格的标记位置和前面某格完全一样`);
        seen.add(key);
      }
      const BK = b[7], WB = w[7];
      const MOVE_B = ['黑点停在%s没再往右', '黑点照规律走到%s', '黑点一下跨过两格到%s', '黑点往左退回%s'];
      const MOVE_W = ['白圈停在%s没再往左', '白圈照规律走到%s', '白圈一下跨过两格到%s', '白圈往右退回%s'];
      const say = (t, step, s) => t[step].replace('%s', SLOT[s]);
      const why = (bi, wi) => `${say(MOVE_B, (bi - BK + 4) % 4, bi)}、${say(MOVE_W, (WB - wi + 4) % 4, wi)}`;
      assertDistinct([mark(b[8], w[8]), mark(1, 0), mark(3, 1), mark(3, 2)], '这');
      this.explanation =
        `观察对象：两排小格里的两个标记——上排是黑点，下排是空心圆。规律：每一行里黑点每幅向右挪一格，走到最右就绕回最左；白圈相反，每幅向左挪一格。第八幅黑点在${SLOT[BK]}、白圈在${SLOT[WB]}，第九幅各再挪一格：黑点绕到${SLOT[b[8]]}，白圈走到${SLOT[w[8]]}。竖着看也对得上——同一列里白圈待的格子不变，黑点每往下一行就右移一格。`
        + `逐项验证：${why(1, 0)}——两个都跨过了头；${why(3, 1)}——白圈走对了，黑点该绕回最左却停在原地；${why(3, 2)}——两个都原地不动，等于照抄第八幅；只有黑点在${SLOT[b[8]]}、白圈在${SLOT[w[8]]}的那幅两步都走对，符合。`;
    },
  },
];
