// 0061–0070 立体图形（展开图 / 三视图 / 截面 / 涂色）
// 立体题不能靠“看着像”：展开图折不折得起来、相对面是谁、三视图长什么样、截面几条边，
// 全部由 solid.mjs 算出来；verify() 再拿算出来的结果和图上画的核对。
import { cell, circ, rect, ellipse, cellKey } from '../render.mjs';
import {
  STANDARD_NETS, NON_NETS, isNet, foldNet, oppositeMark, pairwiseAdjacent, solidRealizable,
  netProbe, netMarkCell, faceCell, cubeWithMarks, isoSolidCell, isoFaces, cubeGrid,
  views, viewKey, viewCell, addCube, removeCube, shiftCube,
  cutCubeCell, ngonCell, coneCell, sectionOf, boxPoly, numCell, paintCounts, paintEnumerate, boundsError,
} from '../solid.mjs';

const KP = '立体图形';
const ONE = { cols: 2, pad: 24, ratio: 0.74 };  // 一幅已知图 + 一个空格
const TWO = { cols: 3, pad: 14, ratio: 0.8 };  // 两幅已知图 + 一个空格

// ---------- 先算好，再画图 ----------
const MARKS = ['●', '○', '+', '×', '■', 'blank'];
// 十字架展开图（0062 用它找相对面）：中间横排四格 = ○ + × ■，上下翅膀 = ● 空白
const CROSS = STANDARD_NETS[0][1].map((x, i) => ({ ...x, mark: MARKS[i] }));
// 阶梯形展开图（0069 用它判断哪种摆法可能）
const STEPS = STANDARD_NETS[9][1].map((x, i) => ({ ...x, mark: MARKS[i] }));

const crossFold = foldNet(CROSS);
const crossOpp = Object.fromEntries(MARKS.map(m => [m, oppositeMark(CROSS, m)]));
const stepProbe = netProbe(STEPS);
const stepOppPairs = Object.entries(stepProbe.opposites).filter(([m, o]) => m < o);

// 正确答案的三面摆法（顶 / 正(南) / 右(东)）
const tri3 = stepProbe.realizableTriples.find(t => t.top === '●' && t.front === '○') || stepProbe.realizableTriples[0];
// 干扰一：三个面照样两两相邻，只是把正面和右面对调——照镜子才有的摆法
const triMirror = { top: tri3.top, front: tri3.right, right: tri3.front };
// 干扰二 / 三：把一对相对面同时画出来，根本折不出来
const oppMark = (idx, third) => {
  const [a, b] = stepOppPairs[idx];
  const c = MARKS.find(m => m !== a && m !== b && m !== 'blank' && m !== third);
  return { top: a, front: b, right: c };
};
const triOpposite = oppMark(1, null);
const triOpposite2 = oppMark(2, triOpposite.right);

// 三视图用的两个几何体
const CUBES_L = [[0, 0, 0], [0, 1, 0], [0, 2, 0], [1, 0, 0], [2, 0, 0]];
const CUBES_TOP = [[0, 0, 0], [0, 1, 0], [1, 0, 0], [2, 0, 0], [2, 0, 1]];
const vL = views(CUBES_L), vT = views(CUBES_TOP);
const vLess = views(removeCube(CUBES_L, [0, 2, 0]));
const vMore = views(addCube(CUBES_TOP, [0, 0, 1]));

// “由正视图 + 俯视图挑立体图”：正确的那个和三个各错一处的
const SOLID_OK = [[0, 0, 0], [1, 0, 0], [1, 1, 0]];
const vOK = views(SOLID_OK);
const SOLID_BACK = shiftCube(SOLID_OK, [0, 0, 0], [0, 0, 1]);   // 往前挪一格，俯视图变
const SOLID_ADD = addCube(SOLID_OK, [0, 1, 0]);                  // 左列多垒一层，正视图变
const SOLID_FEW = removeCube(SOLID_OK, [1, 1, 0]);               // 少一块，正视图变

// 截面：切掉的是朝向我们的那个顶角（三条可见面的交点），切面才看得见
const CUT_TRI = cutCubeCell([1, 1, 1], 2.5);
const CUT_HEX = sectionOf(boxPoly([1, 1, 1]), [1, 1, 1], 1.5);
const CUT_SQUARE = sectionOf(boxPoly([1, 1, 1]), [1, 0, 0], 0.5);
const CONE = coneCell({ section: true });
const coneSection = CONE.shapes.find(s => s.t === 'poly' && s.fill === '#e6e6e6');

// 涂色 / 数小正方体
const PAINT3 = paintCounts(3), PAINT3B = paintEnumerate(3);
const BIG2 = cubeGrid(2), BIG3 = cubeGrid(3);
const EDGE2 = Math.round(Math.cbrt(BIG2.length));
const VISIBLE2 = new Set(isoFaces(BIG2, { a: 20 }).faces.map(f => f.cube.join())).size;
const HIDDEN2 = BIG2.length - VISIBLE2;
const FACES2 = isoFaces(BIG2, { a: 20 }).faces.length;  // 图上看得见的小正方形面

const sayOpp = m => `${markSay(m)} 的对面是 ${markSay(crossOpp[m])}`;
function markSay(m) { return m === 'blank' ? '空白' : m; }
function viewSay(rows) { return rows.join('、'); }

export default [
  {
    id: 'bank-fig-0061', kp_name: KP, tag: '正方体展开图·哪张能折成正方体', difficulty: 3, ...ONE,
    stem: [cubeWithMarks({}), null],
    correct: netMarkCell(STANDARD_NETS[0][1]),
    wrong: [netMarkCell(NON_NETS[0][1]), netMarkCell(NON_NETS[1][1]), netMarkCell(NON_NETS[3][1])],
    explanation: '', tags: ['高频'],
    verify() {
      const cand = [STANDARD_NETS[0][1], NON_NETS[0][1], NON_NETS[1][1], NON_NETS[3][1]];
      const ok = cand.map(c => isNet(c));
      if (ok.filter(Boolean).length !== 1 || !ok[0]) throw new Error('能折成正方体的展开图不是恰好第一张');
      for (let i = 1; i < 4; i++) {
        if (new Set(foldNet(cand[i]).slots).size === 6) throw new Error(`第${i + 1}张其实折得起来，不能当干扰项`);
      }
      assertBounds([this.correct, ...this.wrong]);
      this.explanation =
        `观察对象：左边的正方体和四张由 6 个正方形拼成的平面图形（候选的展开图）。规律：把展开图折成正方体，6 个格子必须正好落在 6 个不同的面上，一个不多、一个不漏；只要折的时候有两个格子挤到同一个面（那就必然有另一个面空着），这张图就不是正方体的展开图。一格一格“推骰子”翻一遍数出来：${ok.map((v, i) => `第${i + 1}张${v ? '六个面各占一格' : '有面重叠'}`).join('，')}。`
        + `逐项验证：2×3 的长方形里含一个 2×2 的“田”字，折的时候田字里两个面会叠到同一侧，另一侧空着；“田”字再加两格同样是重叠两个面；凹字形折完也有两个面抢同一个位置；只有“中间四个一连串、上下各挂一个”的十字架形，6 个格子刚好铺满 6 个面，符合。`;
    },
  },
  {
    id: 'bank-fig-0062', kp_name: KP, tag: '正方体展开图·与○相对的面是哪个', difficulty: 3, ...ONE,
    stem: [netMarkCell(CROSS), null],
    correct: faceCell('×'),
    wrong: [faceCell('+'), faceCell('●'), faceCell('■')],
    explanation: '', tags: ['高频'],
    verify() {
      if (!crossFold.valid) throw new Error('这张展开图折不起来');
      if (crossOpp['○'] !== '×') throw new Error(`○ 的对面算出来是 ${crossOpp['○']}`);
      for (const m of ['+', '●', '■']) {
        if (!pairwiseAdjacent(CROSS, ['○', m])) throw new Error(`○ 和 ${m} 竟然不是相邻面`);
      }
      assertBounds([this.correct, ...this.wrong]);
      this.explanation =
        `观察对象：这张带标记的正方体展开图，折起来以后哪个面和 ○ 背对背。规律：中间横着一排有 4 个格（${rowMarks(CROSS).join('、')}），这一排里隔着一个格的两个面折起来正好相对；上下的两个翅膀（${markSay('●')}和${markSay('blank')}）是第三对。所以横排里 ${sayOpp('○')}，${sayOpp('+')}。`
        + `逐项验证：+ 和 ○ 在展开图里就挨着，折起来共用一条棱，是相邻面；● 是挂在 + 上方那一格的翅膀，折起来是顶面，和当侧面的 ○ 也只共一条棱；■ 在横排里和 + 隔一格配成一对，早就另有对面；只有 × 和 ○ 隔着 + 正好一对，符合。`;
    },
  },
  {
    id: 'bank-fig-0063', kp_name: KP, tag: '三视图·从正面看到的形状', difficulty: 3, ...ONE,
    stem: [isoSolidCell(CUBES_L), null],
    correct: viewCell(vL.front),
    wrong: [viewCell(vL.side), viewCell(vL.top), viewCell(vLess.front)],
    explanation: '', tags: ['高频'],
    verify() {
      const keys = [vL.front, vL.side, vL.top, vLess.front].map(viewKey);
      if (new Set(keys).size !== 4) throw new Error('三个视图和干扰视图里有两张完全一样，选项分不开');
      assertBounds([this.correct, ...this.wrong]);
      const cols = new Set(CUBES_L.map(c => c[0])).size;
      this.explanation =
        `观察对象：这个几何体从正面（正对着我们的这一面）看过去是什么形状。规律：正视图只保留“左右几列、上下几层”，前后错开的部分压成同一片。这个几何体最左边那一列垒了 ${COL3} 层，底下横着排开 ${cols} 列，所以正视图是 ${vL.front.length} 行 ${cols} 列——上面两行只有左边一格，最后一行是 ${cols} 格（${viewSay(vL.front)}）。`
        + `逐项验证：竖着一长条的那张是从侧面看的，它把 ${cols} 列全压到了同一列上；横着一长条的那张是从上面往下看的；最后一张行数是 ${vLess.front.length} 行，是把最高那块小正方体拿掉以后的正视图，少了一层；只有左边 3 层、底下一排 ${cols} 格的这张符合。`;
    },
  },
  {
    id: 'bank-fig-0064', kp_name: KP, tag: '三视图·由正视图和俯视图挑出立体图', difficulty: 3, ...TWO,
    stem: [viewCell(vOK.front), viewCell(vOK.top), null],
    correct: isoSolidCell(SOLID_OK),
    wrong: [isoSolidCell(SOLID_BACK), isoSolidCell(SOLID_ADD), isoSolidCell(SOLID_FEW)],
    explanation: '', tags: ['高频', '易错'],
    verify() {
      const cand = [['答案', SOLID_OK], ['往前挪一格', SOLID_BACK], ['左列多一层', SOLID_ADD], ['少一块', SOLID_FEW]];
      const good = cand.filter(([, c]) => {
        const v = views(c);
        return viewKey(v.front) === viewKey(vOK.front) && viewKey(v.top) === viewKey(vOK.top);
      });
      if (good.length !== 1 || good[0][0] !== '答案') throw new Error('同时满足两个视图的立体图不是唯一的答案');
      assertBounds([this.correct, ...this.wrong]);
      this.explanation =
        `观察对象：给出的正视图（${viewSay(vOK.front)}）和俯视图（${viewSay(vOK.top)}），以及四个用小正方体搭成的几何体。规律：立体图必须两个视图都对得上——正视图说从左到右各列最高垒几层，俯视图说从上往下看哪些位置占着格子。答案的搭法是 ${SOLID_OK.length} 块：左边一块单独一层，右边那一列 ${vOK.front.length} 层。`
        + `逐项验证：把最左边那块往前挪一格的，正视图倒是对得上，可俯视图变成 ${views(SOLID_BACK).top.length} 行前后错开，和给出的俯视图不一样；左边那一列多垒一块的，正视图变成 ${views(SOLID_ADD).front.join('、')}，左列比给出的多出一层；把上面那块去掉的，正视图只剩 ${views(SOLID_FEW).front.length} 行，也不对；只有 ${SOLID_OK.length} 块都摆在一排、右列垒起 2 层的，两个视图完全吻合，符合。`;
    },
  },
  {
    id: 'bank-fig-0065', kp_name: KP, tag: '大正方体由几个小正方体搭成', difficulty: 3, ...ONE,
    stem: [isoSolidCell(BIG2), null],
    correct: numCell(BIG2.length),
    wrong: [numCell(VISIBLE2), numCell(BIG2.length / EDGE2), numCell(FACES2)],
    explanation: '', tags: ['高频', '易错'],
    verify() {
      if (EDGE2 !== 2 || BIG2.length !== 8) throw new Error('这个立体不是 2×2×2');
      if (VISIBLE2 !== BIG2.length - 1) throw new Error(`看得见的小正方体应是 ${BIG2.length - 1} 个，算出 ${VISIBLE2}`);
      const opts = [this.correct, ...this.wrong].map(o => cellKey(o));
      if (new Set(opts).size !== 4) throw new Error('数字选项里有重复');
      assertBounds([this.correct, ...this.wrong]);
      this.explanation =
        `观察对象：这个大正方体由多少个小正方体搭成。规律：它的每条棱上都是 ${EDGE2} 个小正方体，所以是 ${EDGE2}×${EDGE2}×${EDGE2}，一共 ${BIG2.length} 个；也可以分层数——下层 ${EDGE2 * EDGE2} 个、上层 ${EDGE2 * EDGE2} 个，${EDGE2 * EDGE2} + ${EDGE2 * EDGE2} = ${BIG2.length} 个。`
        + `逐项验证：数成 ${VISIBLE2} 个的是只数了图上露得出来的那些——靠里面那一角的 ${HIDDEN2} 块三个面全被挡住，谁也没看见它；数成 ${BIG2.length / EDGE2} 个的是只数了一层；数成 ${FACES2} 个的是把图上看得见的 ${FACES2} 个小正方形面一块一块加起来数了，可每个小正方体往往露出好几面，这样数必然多；只有 ${BIG2.length} 个符合。`;
    },
  },
  {
    id: 'bank-fig-0066', kp_name: KP, tag: '正方体的截面·斜着切一角是什么形状', difficulty: 3, ...ONE,
    stem: [CUT_TRI.cell, null],
    correct: ngonCell(CUT_TRI.sides),
    wrong: [ngonCell(4), ngonCell(6), ngonCell(5)],
    explanation: '', tags: ['高频'],
    verify() {
      if (CUT_TRI.sides !== 3) throw new Error(`图上画的截面是 ${CUT_TRI.sides} 条边，不是三角形`);
      if (CUT_SQUARE.sides !== 4) throw new Error('平行于某个面切应当得到四边形');
      if (CUT_HEX.sides !== 6) throw new Error('过中心的斜切应当得到六边形');
      assertBounds([this.correct, ...this.wrong]);
      this.explanation =
        `观察对象：阴影那块切面的形状（图中是斜着切掉正方体靠近我们的那个顶角，切面跨过从这个角出发的三条棱）。规律：切面有几条边，看这个平面穿过了正方体的几个面——每穿过一个面就得到一条边。这一刀只碰到共用一个顶点的 ${FACES_TRI} 个面，所以截面是 ${CUT_TRI.sides} 条边，即三角形。`
        + `逐项验证：四边形要像“平行于某个面横着切”那样正好穿过 ${CUT_SQUARE.sides} 个面；六边形是斜着穿过全部 ${CUT_HEX.sides} 个面（切面过正方体中心）才有的；五边形得穿过 5 个面，可这一刀只穿过 ${FACES_TRI} 个面；只有三条边的三角形符合。`;
    },
  },
  {
    id: 'bank-fig-0067', kp_name: KP, tag: '圆锥竖着切开的切面形状', difficulty: 2, ...ONE,
    stem: [CONE, null],
    correct: ngonCell(coneSection.pts.length),
    wrong: [cell(circ(50, 52, 30)), cell(ellipse(50, 52, 32, 14)), cell(rect(20, 30, 60, 44))],
    explanation: '', tags: ['入门'],
    verify() {
      if (!coneSection) throw new Error('圆锥图上没画出切面');
      if (coneSection.pts.length !== 3) throw new Error(`画出的切面有 ${coneSection.pts.length} 个顶点`);
      assertBounds([this.correct, ...this.wrong]);
      this.explanation =
        `观察对象：阴影部分的切面。规律：图中是沿着圆锥的顶点竖着把圆锥切成两半，切面从顶点一直切到底面直径的两端——左边一条斜边、右边一条斜边、底下一条底面直径，正好 ${coneSection.pts.length} 条边，是一个等腰三角形。`
        + `逐项验证：圆是横着切（切面和底面平行）才得到的形状；椭圆要斜着切、而且不能经过顶点；长方形根本不是圆锥能切出来的形状——圆锥没有两个平行的面可以各切出一条等长的直边；只有三角形符合。`;
    },
  },
  {
    id: 'bank-fig-0068', kp_name: KP, tag: '表面涂色·三面涂色的小正方体有几块', difficulty: 4, ...ONE,
    stem: [isoSolidCell(BIG3, { painted: true }), null],
    correct: numCell(PAINT3.three),
    wrong: [numCell(PAINT3.two), numCell(PAINT3.one), numCell(PAINT3.none)],
    explanation: '', tags: ['高频', '易错'],
    verify() {
      for (const k of ['three', 'two', 'one', 'none']) {
        if (PAINT3[k] !== PAINT3B[k]) throw new Error(`两种算法算出的${k}不一致：${PAINT3[k]} vs ${PAINT3B[k]}`);
      }
      if (PAINT3.total !== 27 || PAINT3.three + PAINT3.two + PAINT3.one + PAINT3.none !== 27) {
        throw new Error('四类块数加起来不等于 27');
      }
      assertBounds([this.correct, ...this.wrong]);
      this.explanation =
        `观察对象：把大正方体（每条棱上 ${EDGE3} 块）表面全部涂色，再切成 ${PAINT3.total} 块小正方体，其中三个面都涂到色的有几块。规律：三面都涂到色，只有落在大正方体 8 个顶角上的小块——每个顶角恰好露出 3 个面。其余的：${PAINT3.two} 块在棱的中间（两面有色），${PAINT3.one} 块在每个面的正中（一面有色），${PAINT3.none} 块在最中心（一点没涂到）。加起来 ${PAINT3.three}+${PAINT3.two}+${PAINT3.one}+${PAINT3.none}=${PAINT3.total} 块，和总数对上。`
        + `逐项验证：${PAINT3.two} 块是两面涂色的（12 条棱中间各一块）；${PAINT3.one} 块是一面涂色的（6 个面的正中间）；${PAINT3.none} 块是连色都没沾上的最里面那一块；只有 ${PAINT3.three} 块符合（8 个顶角）。`;
    },
  },
  {
    id: 'bank-fig-0069', kp_name: KP, tag: '展开图折成的正方体·哪种摆法可能出现', difficulty: 4, ...ONE,
    stem: [netMarkCell(STEPS), null],
    correct: cubeWithMarks(tri3),
    wrong: [cubeWithMarks(triMirror), cubeWithMarks(triOpposite), cubeWithMarks(triOpposite2)],
    explanation: '', tags: ['高频', '易错'],
    verify() {
      if (!solidRealizable(STEPS, tri3)) throw new Error('当作答案的摆法折不出来');
      if (!pairwiseAdjacent(STEPS, [triMirror.top, triMirror.front, triMirror.right])) {
        throw new Error('镜像那个选项应当是“三面两两相邻”，否则就不是转不出来的陷阱');
      }
      if (solidRealizable(STEPS, triMirror)) throw new Error('镜像那个选项竟然能转出来，陷阱不成立');
      for (const t of [triOpposite, triOpposite2]) {
        if (solidRealizable(STEPS, t)) throw new Error('含相对面的选项竟然可能折出来');
        if (pairwiseAdjacent(STEPS, [t.top, t.front, t.right])) throw new Error('想定是相对面，实际三个面两两相邻');
      }
      assertBounds([this.correct, ...this.wrong]);
      const rights = rightMarksOf(tri3.top, tri3.front);
      this.explanation =
        `观察对象：这张阶梯形展开图折成正方体以后，顶面、正面（朝我们）、右面三个位置上的标记能不能是选项那样。规律：先找出三对相对的面——${oppositeSay()}。相对的两个面永远不可能同时被看见；再定环绕顺序：把 ${markSay(tri3.top)} 放顶面、${markSay(tri3.front)} 放正面时，右面只能是 ${rights.map(markSay).join(' 或 ')}。`
        + `逐项验证：${markSay(triMirror.top)} 朝顶、${markSay(triMirror.front)} 朝正、${markSay(triMirror.right)} 朝右——三个面确实两两相邻，但正面和右面被对调了，这是照镜子摆出来的顺序，24 种转法里转不出来；${markSay(triOpposite.top)} 和 ${markSay(triOpposite.front)} 是一对相对面；${markSay(triOpposite2.top)} 和 ${markSay(triOpposite2.front)} 同样是一对相对面，两组都不可能被同时看到；只有顶 ${markSay(tri3.top)}、正 ${markSay(tri3.front)}、右 ${markSay(tri3.right)} 这一种摆得出来，符合。`;
    },
  },
  {
    id: 'bank-fig-0070', kp_name: KP, tag: '三视图·从上面看到的形状', difficulty: 3, ...ONE,
    stem: [isoSolidCell(CUBES_TOP), null],
    correct: viewCell(vT.top),
    wrong: [viewCell(vT.front), viewCell(vT.side), viewCell(vMore.top)],
    explanation: '', tags: ['高频'],
    verify() {
      const keys = [vT.top, vT.front, vT.side, vMore.top].map(viewKey);
      if (new Set(keys).size !== 4) throw new Error('四张视图里有重复，选项分不开');
      assertBounds([this.correct, ...this.wrong]);
      this.explanation =
        `观察对象：这个几何体从上面往下看是什么形状。规律：俯视图只关心“每个位置有没有占着格子”，和它垒多高没关系——往下压一遍，占的格子是 ${viewSay(vT.top)}（第一行是后面那一排，# 表示那格有小正方体），共 ${vT.top.join('').split('#').length - 1} 格。`
        + `逐项验证：${vT.front.length} 行、上面一行只有一格的那张是从正面看的，它把前后压扁了；只有 ${vT.side[0].length} 列的那张是从侧面看的，把左右压扁了；最后一张是再多放一块以后的俯视图，多出 ${vMore.top.join('').split('#').length - 1 - (vT.top.join('').split('#').length - 1)} 格；只有 ${vT.top.join('').split('#').length - 1} 格排成 L 形的这张符合。`;
    },
  },
];

// ---------- 自检与文案辅助 ----------
function assertBounds(cells) {
  for (const c of cells) {
    const e = boundsError(c);
    if (e) throw new Error(e);
  }
}
const rowMarks = cells => {
  const byRow = new Map();
  for (const x of cells) byRow.set(x.r, [...(byRow.get(x.r) || []), x]);
  const longest = [...byRow.values()].reduce((m, v) => (v.length > m.length ? v : m), []);
  return longest.sort((a, b) => a.c - b.c).map(x => x.mark);
};
const rightMarksOf = (top, front) => [...new Set(
  stepProbe.realizableTriples.filter(t => t.top === top && t.front === front).map(t => t.right),
)];
const oppositeSay = () => stepOppPairs.map(([m, o]) => `${markSay(m)}↔${markSay(o)}`).join('，');
const COL3 = CUBES_L.filter(c => c[0] === 0).length;
const EDGE3 = Math.round(Math.cbrt(BIG3.length));
const FACES_TRI = CUT_TRI.sides;
