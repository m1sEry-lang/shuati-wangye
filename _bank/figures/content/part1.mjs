import { cell, poly, line, circ, rect, txt, labelCell } from '../render.mjs';

const sq = (x, y, s, o = {}) => rect(x, y, s, s, o);
const PENTA = (() => {
  const pts = [];
  for (let k = 0; k < 5; k++) {
    const th = ((-90 + k * 72) * Math.PI) / 180;
    pts.push([50 + 40 * Math.cos(th), 52 + 40 * Math.sin(th)]);
  }
  const order = [0, 2, 4, 1, 3, 0].map(i => pts[i]);
  return poly(order);
})();

// —— 图形素材 ——
const tri = cell(poly([[30, 20], [70, 20], [50, 74]]));                       // 0 奇点
const sqDiag = cell(sq(24, 24, 52), line([[24, 24], [76, 76]]));              // 2 奇点
const circleChord = cell(circ(50, 50, 30), line([[22.5, 62], [77.5, 62]]));   // 2 奇点
const ri = cell(rect(30, 18, 40, 64), line([[30, 50], [70, 50]]));            // 日 2 奇点
const tian = cell(rect(26, 22, 48, 48), line([[26, 46], [74, 46]]), line([[50, 22], [50, 70]])); // 4 奇点
const sq2Diag = cell(sq(24, 24, 52), line([[24, 24], [76, 76]]), line([[76, 24], [24, 76]]));   // 4 奇点
const star = cell(PENTA);                                                     // 0 奇点
const circleTail = cell(circ(46, 52, 26), line([[72, 52], [90, 52]]));        // 2 奇点
const threeSq = cell(sq(10, 14, 24), sq(64, 14, 24), sq(37, 64, 24));
const threeCir = cell(circ(28, 28, 13), circ(72, 28, 13), circ(50, 68, 13));
const twoCir = cell(circ(32, 34, 16), circ(68, 66, 16));
const twoSq = cell(sq(12, 26, 34), sq(54, 46, 32));
const fourSeg = cell(line([[12, 22], [44, 22]]), line([[56, 22], [88, 22]]), line([[12, 50], [44, 50]]), line([[56, 50], [88, 50]]));
const pin = cell(poly([[18, 10], [40, 10], [29, 32]]), poly([[60, 10], [82, 10], [71, 32]]), poly([[39, 48], [61, 48], [50, 70]]));
const sqMidDiag = cell(sq(24, 24, 52), line([[50, 24], [50, 76]]), line([[24, 24], [76, 76]])); // 4 奇点
const sqMidCorner = cell(sq(24, 24, 52), line([[50, 24], [50, 76]]), line([[50, 50], [76, 24]])); // 4 奇点
const riPlusSeg = cell(rect(30, 12, 40, 54), line([[30, 39], [70, 39]]), line([[24, 86], [76, 86]])); // 2 笔（日 1 笔 + 线段 1 笔）

const han = s => cell(labelCell(s));

export default [
  {
    id: 'bank-fig-0001',
    kp_name: '一笔画与笔画数',
    tag: '一笔画·奇点法',
    difficulty: 2,
    cols: 5, pad: 10, ratio: 0.94,
    stem: [tri, sqDiag, circleChord, ri, null],
    correct: circleTail,
    wrong: [tian, threeSq, fourSeg],
    explanation: '观察对象：每幅图能不能一笔画成。规律：数图中的奇点（引出奇数条线的点），奇点数为 0 或 2 时才能一笔画成。图1 三角形没有奇点；图2 正方形加一条对角线，只有对角线两端的 2 个奇点；图3 圆加一条弦，弦的两个端点各引出 3 条线，共 2 个奇点；图4“日”字形只有中间一横的两端是奇点，也是 2 个。四幅图全是一笔画。逐项验证：“田”字四条边的中点各引出 3 条线，共 4 个奇点，要 2 笔；三个分离的小方块互不相连，每个闭合图形各算 1 笔，共 3 笔；四条分离的线段共 4 笔；圆外接一条短线段，交点处引出 3 条线、线头引出 1 条线，只有 2 个奇点，可以一笔画成。',
    tags: ['高频', '入门'],
  },
  {
    id: 'bank-fig-0002',
    kp_name: '一笔画与笔画数',
    tag: '笔画数·都是两笔',
    difficulty: 3,
    cols: 5, pad: 10, ratio: 0.94,
    stem: [tian, sq2Diag, twoSq, riPlusSeg, null],
    correct: sqMidCorner,
    wrong: [circleChord, threeCir, fourSeg],
    explanation: '观察对象：每幅图最少要几笔画成。规律：笔画数 = 奇点数 ÷ 2（没有奇点时算 1 笔），不相连的几部分分开算再相加。图1“田”字四个边的中点各引出 3 条线，4 个奇点，2 笔；图2 正方形加两条对角线，4 个顶点各引出 3 条线，4 个奇点，2 笔；图3 两个分离的正方形，每个 1 笔，共 2 笔；图4“日”本身 1 笔，另加一条分离的短横线就是 2 笔。所以空白处要选 2 笔的图形。逐项验证：圆加一条弦只有弦的两个端点 2 个奇点，1 笔；三个分离的小圆共 3 笔；四条分离线段共 4 笔；正方形加竖中线，再加一条从中心连到右上角的斜线，上中点、下中点、右上角各引出 3 条线，中心引出 5 条线，共 4 个奇点，正好 2 笔。',
    tags: ['高频'],
  },
  {
    id: 'bank-fig-0003',
    kp_name: '汉字笔画与结构',
    tag: '汉字笔画数·递增·从 2 画起',
    difficulty: 2,
    cols: 5, pad: 8, ratio: 0.96,
    stem: [han('二'), han('口'), han('日'), han('田'), null],
    correct: han('自'),
    wrong: [han('目'), han('上'), han('干')],
    explanation: '观察对象：四个汉字的笔画数。规律：二 2 画、口 3 画、日 4 画、田 5 画，依次多 1 画，所以空白处应是 6 画的字。逐项验证：目 5 画（竖、横折、横、横、横）；上 3 画（竖、横、横）；干 3 画（横、横、竖）；自 6 画（撇、竖、横折、横、横、横），只有它是 6 画。',
    tags: ['高频'],
  },
  {
    id: 'bank-fig-0004',
    kp_name: '汉字笔画与结构',
    tag: '汉字笔画数·递减',
    difficulty: 2,
    cols: 5, pad: 8, ratio: 0.96,
    stem: [han('林'), han('里'), han('虫'), han('生'), null],
    correct: han('木'),
    wrong: [han('目'), han('马'), han('子')],
    explanation: '观察对象：四个汉字的笔画数。规律：林 8 画（木 4 画 × 2）、里 7 画、虫 6 画、生 5 画，依次少 1 画，所以空白处应是 4 画的字。逐项验证：目 5 画；马 3 画（横折、竖折折钩、横）；子 3 画（横撇、竖钩、横）；木 4 画（横、竖、撇、捺），只有它是 4 画。',
    tags: ['高频'],
  },
  {
    id: 'bank-fig-0005',
    kp_name: '汉字笔画与结构',
    tag: '汉字结构·交替',
    difficulty: 1,
    cols: 5, pad: 8, ratio: 0.96,
    stem: [han('明'), han('花'), han('好'), han('苗'), null],
    correct: han('和'),
    wrong: [han('志'), han('回'), han('问')],
    explanation: '观察对象：每个汉字的结构。规律：明 = 日 + 月，左右结构；花 = 艹 + 化，上下结构；好 = 女 + 子，左右结构；苗 = 艹 + 田，上下结构。左右、上下交替出现，空白处应是左右结构。逐项验证：志是上下结构（士 + 心）；回是全包围结构；问是半包围结构（门字框）；和 = 禾 + 口，是左右结构，符合。',
    tags: ['入门'],
  },
  {
    id: 'bank-fig-0006',
    kp_name: '汉字笔画与结构',
    tag: '汉字结构·九宫格',
    difficulty: 1,
    cols: 3, pad: 14, ratio: 0.9,
    stem: [han('林'), han('早'), han('国'), han('明'), han('花'), han('回'), han('和'), han('苗'), null],
    correct: han('园'),
    wrong: [han('近'), han('志'), han('休')],
    explanation: '观察对象：九宫格中每个汉字的结构。规律：每一行从左到右依次是左右结构、上下结构、全包围结构。第一行林（左右）、早（上下）、国（全包围）；第二行明（左右）、花（上下）、回（全包围）；第三行前两个是和（左右）、苗（上下），空白处应是全包围结构。逐项验证：近是半包围结构（走之底）；志是上下结构；休是左右结构；园是全包围结构，符合。',
    tags: ['入门'],
  },
  {
    id: 'bank-fig-0007',
    kp_name: '汉字笔画与结构',
    tag: '汉字结构·独体字归类',
    difficulty: 1,
    cols: 5, pad: 8, ratio: 0.96,
    stem: [han('木'), han('马'), han('山'), han('日'), null],
    correct: han('水'),
    wrong: [han('明'), han('早'), han('问')],
    explanation: '观察对象：每个汉字能不能再拆成两个独立部分。规律：木、马、山、日 都是一个整体、拆不开，属于独体字，空白处也应选独体字。逐项验证：明可拆成日 + 月，是左右结构；早可拆成日 + 十，是上下结构；问可拆成门 + 口，是半包围结构；水拆不开，是独体字，符合。',
    tags: ['入门'],
  },
  {
    id: 'bank-fig-0008',
    kp_name: '汉字笔画与结构',
    tag: '汉字笔画数·九宫格',
    difficulty: 2,
    cols: 3, pad: 14, ratio: 0.9,
    stem: [han('人'), han('三'), han('日'), han('十'), han('土'), han('木'), han('八'), han('干'), null],
    correct: han('王'),
    wrong: [han('目'), han('本'), han('未')],
    explanation: '观察对象：九宫格中每个汉字的笔画数。规律：每一列笔画数相同。第一列人、十、八都是 2 画；第二列三、土、干都是 3 画；第三列日、木都是 4 画，所以空白处应是 4 画的字。逐项验证：目 5 画；本 5 画（木 4 画加一横）；未 5 画；王 4 画（横、横、竖、横），符合。',
    tags: ['高频'],
  },
  {
    id: 'bank-fig-0009',
    kp_name: '一笔画与笔画数',
    tag: '笔画数·九宫格',
    difficulty: 3,
    cols: 3, pad: 14, ratio: 0.9,
    stem: [cell(circ(50, 50, 34)), star, circleChord, tian, sqMidDiag, twoSq, threeSq, pin, null],
    correct: threeCir,
    wrong: [fourSeg, star, tian],
    explanation: '观察对象：每个图形最少需要几笔画出。规律：每一行三个图形的笔画数相同。第一行圆（没有奇点，1 笔）、五角星（一条连续回路，1 笔）、圆加弦（弦的两端共 2 个奇点，1 笔），都是 1 笔；第二行“田”（4 个奇点）、正方形加竖中线与对角线（4 个奇点）、两个分离的正方形（各 1 笔），都是 2 笔；第三行三个分离小方块、三个分离三角形都是 3 笔，空白处也要 3 笔。逐项验证：四条分离线段共 4 笔；五角星 1 笔；“田”2 笔；三个分离的小圆各 1 笔、共 3 笔，符合。',
    tags: ['高频'],
  },
  {
    id: 'bank-fig-0010',
    kp_name: '汉字笔画与结构',
    tag: '汉字笔画数·递增',
    difficulty: 2,
    cols: 5, pad: 8, ratio: 0.96,
    stem: [han('木'), han('禾'), han('米'), han('来'), null],
    correct: han('京'),
    wrong: [han('目'), han('虫'), han('早')],
    explanation: '观察对象：四个汉字的笔画数。规律：木 4 画、禾 5 画、米 6 画、来 7 画，依次多 1 画，所以空白处应是 8 画的字。逐项验证：目 5 画；虫 6 画；早 6 画（日 4 画 + 十 2 画）；京 8 画（点、横、竖、横折、横、竖钩、撇、点），只有它是 8 画。',
    tags: ['高频'],
  },
];
