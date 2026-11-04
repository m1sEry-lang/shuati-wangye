// 0041–0050 数量规律（点·线·角·面）
// 所有数量都由 geom.mjs 从坐标算出来，解析里的数字与图上画的必然一致；
// 每道题的 verify() 再把“想定数量”与实际算出的对比，不符就让构建失败。
import { fig, must } from '../geom.mjs';

const CX = 50, CY = 50, R = 34;

// 长方形的四条边
const boxSegs = (x0, y0, x1, y1) => [
  [x0, y0, x1, y0], [x1, y0, x1, y1], [x1, y1, x0, y1], [x0, y1, x0, y0],
];
// 正多边形（k 条边）
const ngonSegs = (k, r = 36, a0 = -90) => {
  const p = i => {
    const th = ((a0 + (i * 360) / k) * Math.PI) / 180;
    return [50 + r * Math.cos(th), 50 + r * Math.sin(th)];
  };
  return Array.from({ length: k }, (_, i) => { const a = p(i), b = p(i + 1); return [a[0], a[1], b[0], b[1]]; });
};
// 五角星：5 个点隔位相连，正好 5 条线段
const pentaSegs = (r = 34) => {
  const p = i => {
    const th = ((-90 + i * 72) * Math.PI) / 180;
    return [50 + r * Math.cos(th), 50 + r * Math.sin(th)];
  };
  const order = [0, 2, 4, 1, 3];
  return order.map((v, i) => {
    const a = p(v), b = p(order[(i + 1) % 5]);
    return [a[0], a[1], b[0], b[1]];
  });
};
// 长方形里画 v 条竖线 → v+1 个封闭区域
const vDiv = (v) => fig([...boxSegs(20, 26, 80, 74),
  ...Array.from({ length: v }, (_, i) => { const x = 20 + (60 * (i + 1)) / (v + 1); return [x, 26, x, 74]; })]);
// 长方形里画 h 条横线、v 条竖线
const gridBox = (h, v) => fig([...boxSegs(22, 22, 78, 78),
  ...Array.from({ length: h }, (_, i) => { const y = 22 + (56 * (i + 1)) / (h + 1); return [22, y, 78, y]; }),
  ...Array.from({ length: v }, (_, i) => { const x = 22 + (56 * (i + 1)) / (v + 1); return [x, 22, x, 78]; })]);
// 三角形从顶点向底边画 c 条线 → c+1 个封闭区域
const triDiv = (c) => {
  const apex = [50, 12], bl = [16, 86], br = [84, 86];
  const segs = [
    [apex[0], apex[1], bl[0], bl[1]], [bl[0], bl[1], br[0], br[1]], [br[0], br[1], apex[0], apex[1]],
  ];
  for (let i = 1; i <= c; i++) {
    const t = i / (c + 1);
    segs.push([apex[0], apex[1], bl[0] + (br[0] - bl[0]) * t, 86]);
  }
  return fig(segs);
};
// 圆里画 n 条互不相交的水平弦 → 交点 2n 个、区域 n+1 个
const chordSegs = (n) => {
  const step = (2 * R) / (n + 1);
  return Array.from({ length: n }, (_, i) => {
    const y = CY - R + step * (i + 1);
    const hw = Math.sqrt(R * R - (y - CY) * (y - CY));
    return [CX - hw, y, CX + hw, y];
  });
};
const chord = (n) => fig(chordSegs(n), [[CX, CY, R]]);
// 圆 + 上方一条切线 + n 条弦 → 交点 1 + 2n
const chordTan = (n) => fig([[14, CY - R, 86, CY - R], ...chordSegs(n)], [[CX, CY, R]]);
// 圆里一条水平弦与一条竖直直径相交 → 与圆 4 个交点 + 弦与直径 1 个 = 5
const chordCross = () => {
  const hw = Math.sqrt(R * R - 36);
  return fig([[CX - hw, CY - 6, CX + hw, CY - 6], [CX, CY - R, CX, CY + R]], [[CX, CY, R]]);
};
// 两条竖直平行线 + n 条水平线 → 交点 2n
const crossGrid = (n) => fig([
  [35, 14, 35, 86], [65, 14, 65, 86],
  ...Array.from({ length: n }, (_, i) => { const y = 14 + (72 * (i + 1)) / (n + 1); return [18, y, 82, y]; }),
]);
// 从中心引出的射线扇形（k 条，均匀铺在 0°–100°）
const fan = (k, angs) => {
  const list = angs ?? Array.from({ length: k }, (_, i) => (100 * i) / (k - 1));
  return fig(list.map(a => {
    const th = (a * Math.PI) / 180;
    return [CX, CY, CX + 40 * Math.cos(th), CY - 40 * Math.sin(th)];
  }));
};
// 一个角 / 折线
const zig = (n) => {
  const segs = [];
  for (let i = 0; i < n; i++) segs.push([14 + i * 24, i % 2 ? 74 : 26, 38 + i * 24, i % 2 ? 26 : 74]);
  return fig(segs);
};

const LINE_KP = '数量规律';
const OBS_FACE = '每个图形被分成几个封闭区域（数一数被线围起来的块，最外面不封闭的地方不算）';
const OBS_NODE = '图形里线条相交（含端点相接）产生的交点有几个';
const OBS_ANGLE = '图形里一共有几个角（同一个点上两条线组成的角都数，平角不算）';
const OBS_LINE = '每个图形由几条直的线段组成（每一条独立的直线算一条）';

export default [
  {
    id: 'bank-fig-0041', kp_name: LINE_KP, tag: '封闭区域数·递增', difficulty: 3,
    cols: 5, pad: 8, ratio: 0.94,
    stem: [vDiv(0), vDiv(1), vDiv(2), vDiv(3)].map(f => f.cell).concat([null]),
    correct: vDiv(4).cell,
    wrong: [vDiv(2).cell, vDiv(5).cell, gridBox(1, 1).cell],
    explanation: '',
    tags: ['高频'],
    verify() {
      [0, 1, 2, 3].forEach(i => must(vDiv(i), { faces: i + 1 }, `第${i + 1}幅`));
      must(vDiv(4), { faces: 5 }, '答案');
      must(vDiv(2), { faces: 3 }, '干扰一');
      must(vDiv(5), { faces: 6 }, '干扰二');
      must(gridBox(1, 1), { faces: 4 }, '干扰三');
      this.explanation =
        `观察对象：${OBS_FACE}。规律：一个长方形里画 0 条竖线是 1 个区域，画 1 条是 ${vDiv(1).faces} 个，画 2 条是 ${vDiv(2).faces} 个，画 3 条是 ${vDiv(3).faces} 个——每多一条竖线就把其中一格再分成两半，区域数依次是 1、2、3、4，空白处要 ${vDiv(4).faces} 个区域，即长方形里画 4 条竖线。`
        + `逐项验证：画 2 条竖线的只有 ${vDiv(2).faces} 个区域；画 5 条竖线是 ${vDiv(5).faces} 个，多数了一个；“田”字形（一横一竖）是 ${gridBox(1, 1).faces} 个，和第四幅图一样多；只有画 4 条竖线的长方形正好围出 ${vDiv(4).faces} 个区域，符合。`;
    },
  },
  {
    id: 'bank-fig-0042', kp_name: LINE_KP, tag: '封闭区域数·九宫格', difficulty: 3,
    cols: 3, pad: 14, ratio: 0.86,
    stem: [
      fig([], [[CX, CY, R]]).cell, triDiv(0).cell, vDiv(0).cell,
      chord(1).cell, triDiv(1).cell, vDiv(1).cell,
      chord(2).cell, triDiv(2).cell, null,
    ],
    correct: vDiv(2).cell,
    wrong: [vDiv(1).cell, vDiv(3).cell, vDiv(4).cell],
    explanation: '',
    tags: ['高频'],
    verify() {
      const want = [1, 1, 1, 2, 2, 2, 3, 3];
      const figs = [fig([], [[CX, CY, R]]), triDiv(0), vDiv(0), chord(1), triDiv(1), vDiv(1), chord(2), triDiv(2)];
      figs.forEach((f, i) => must(f, { faces: want[i] }, `第${i + 1}幅`));
      must(vDiv(2), { faces: 3 }, '答案');
      must(vDiv(1), { faces: 2 }, '干扰一');
      must(vDiv(3), { faces: 4 }, '干扰二');
      must(vDiv(4), { faces: 5 }, '干扰三');
      this.explanation =
        `观察对象：${OBS_FACE}。规律：每一行三个图形的封闭区域数相同。第一行圆、三角形、长方形各自都是 ${fig([], [[CX, CY, R]]).faces} 个区域；第二行圆里一条弦、三角形里一条线、长方形里一条竖线都是 ${chord(1).faces} 个区域；第三行前两个图形（圆里两条弦、三角形里两条线）都是 ${chord(2).faces} 个区域，所以空白处也要 ${chord(2).faces} 个区域。`
        + `逐项验证：长方形里画 1 条竖线只有 ${vDiv(1).faces} 个区域，是第二行的数量；画 3 条是 ${vDiv(3).faces} 个、画 4 条是 ${vDiv(4).faces} 个，都比 ${chord(2).faces} 个多；只有画 2 条竖线的长方形围出 ${vDiv(2).faces} 个区域，和第三行一致，符合。`;
    },
  },
  {
    id: 'bank-fig-0043', kp_name: LINE_KP, tag: '交点数·递增（含切线陷阱）', difficulty: 4,
    cols: 5, pad: 8, ratio: 0.94,
    stem: [chord(1), chord(2), chord(3), chord(4)].map(f => f.cell).concat([null]),
    correct: chord(5).cell,
    wrong: [chord(6).cell, chordTan(4).cell, chord(3).cell],
    explanation: '',
    tags: ['高频', '易错'],
    verify() {
      [1, 2, 3, 4].forEach(i => must(chord(i), { nodes: 2 * i, faces: i + 1 }, `第${i}幅`));
      must(chord(5), { nodes: 10 }, '答案');
      must(chord(6), { nodes: 12 }, '干扰一');
      must(chordTan(4), { nodes: 9 }, '干扰二');
      this.explanation =
        `观察对象：${OBS_NODE}——这里就是直线和圆相交的点。规律：一条直线穿过圆有 ${chord(1).nodes} 个交点，两条有 ${chord(2).nodes} 个，三条有 ${chord(3).nodes} 个，四条有 ${chord(4).nodes} 个，每多一条弦就多 ${chord(1).nodes} 个交点，所以空白处要有 ${chord(5).nodes} 个交点，即圆里画 5 条弦。`
        + `逐项验证：画 6 条弦有 ${chord(6).nodes} 个交点，多算了；画 3 条弦只有 ${chord(3).nodes} 个；特别注意那个“四条弦再加一条和圆只碰一下（相切）”的画法——切线只贡献 1 个交点，一共 ${chordTan(4).nodes} 个，比第四条图的 ${chord(4).nodes} 个多 1、比要补的 ${chord(5).nodes} 个少 1，两头都对不上；只有 5 条弦的圆正好有 ${chord(5).nodes} 个交点，符合。`;
    },
  },
  {
    id: 'bank-fig-0044', kp_name: LINE_KP, tag: '角的个数·射线递增', difficulty: 4,
    cols: 5, pad: 8, ratio: 0.94,
    stem: [fan(2), fan(3), fan(4), fan(5)].map(f => f.cell).concat([null]),
    correct: fan(6).cell,
    wrong: [fan(6, [0, 180, 30, 60, 90, 120]).cell, fan(7).cell, fan(5).cell],
    explanation: '',
    tags: ['高频', '易错'],
    verify() {
      [2, 3, 4, 5].forEach(k => must(fan(k), { angles: (k * (k - 1)) / 2 }, `${k}条射线`));
      must(fan(6), { angles: 15 }, '答案');
      must(fan(7), { angles: 21 }, '干扰一');
      must(fan(6, [0, 180, 30, 60, 90, 120]), { angles: 14 }, '干扰二');
      this.explanation =
        `观察对象：${OBS_ANGLE}。规律：每幅图都是从同一个点引出若干条射线。2 条射线组成 ${fan(2).angles} 个角，3 条组成 ${fan(3).angles} 个（两个小角加一个合成的大角），4 条组成 ${fan(4).angles} 个，5 条组成 ${fan(5).angles} 个——依次多 2、3、4 个，因为每增加一条射线，就要和前面每条各组成一个新角。所以空白处要引出 6 条射线，共 ${fan(6).angles} 个角。`
        + `逐项验证：7 条射线有 ${fan(7).angles} 个角，多算了；5 条射线只有 ${fan(5).angles} 个；还有一个陷阱——虽然画了 6 条射线，但其中有两条方向相反、连成一条直线，这一对组成的是平角，不能算角，所以只有 ${fan(6, [0, 180, 30, 60, 90, 120]).angles} 个；只有 6 条射线都不共线的图形才有 ${fan(6).angles} 个角，符合。`;
    },
  },
  {
    id: 'bank-fig-0045', kp_name: LINE_KP, tag: '线段条数·递增', difficulty: 1,
    cols: 5, pad: 8, ratio: 0.94,
    stem: [fig(ngonSegs(3)), fig(ngonSegs(4)), fig(ngonSegs(5)), fig(ngonSegs(6))].map(f => f.cell).concat([null]),
    correct: fig(ngonSegs(7)).cell,
    wrong: [fig(ngonSegs(8)).cell, fig(pentaSegs()).cell, fig(ngonSegs(4)).cell],
    explanation: '',
    tags: ['入门'],
    verify() {
      [3, 4, 5, 6].forEach(k => must(fig(ngonSegs(k)), { strokes: k }, `${k}边形`));
      must(fig(ngonSegs(7)), { strokes: 7 }, '答案');
      must(fig(ngonSegs(8)), { strokes: 8 }, '干扰一');
      must(fig(pentaSegs()), { strokes: 5 }, '干扰二');
      this.explanation =
        `观察对象：${OBS_LINE}。规律：三角形 ${fig(ngonSegs(3)).strokes} 条边、四边形 ${fig(ngonSegs(4)).strokes} 条、五边形 ${fig(ngonSegs(5)).strokes} 条、六边形 ${fig(ngonSegs(6)).strokes} 条，每次多 1 条，所以空白处应由 ${fig(ngonSegs(7)).strokes} 条线段围成，也就是七边形。`
        + `逐项验证：八边形有 ${fig(ngonSegs(8)).strokes} 条边，多了一条；四边形只有 ${fig(ngonSegs(4)).strokes} 条；那个五角星看着图形复杂，数下来也只有 ${fig(pentaSegs()).strokes} 条线段，和第三幅图一样多；只有七边形正好是 ${fig(ngonSegs(7)).strokes} 条线段，符合。`;
    },
  },
  {
    id: 'bank-fig-0046', kp_name: LINE_KP, tag: '封闭区域数·类比（多 2 个）', difficulty: 3,
    cols: 3, pad: 20, ratio: 0.78,
    stem: [triDiv(1).cell, '→', triDiv(3).cell, triDiv(2).cell, '→', null],
    correct: triDiv(4).cell,
    wrong: [triDiv(3).cell, triDiv(5).cell, triDiv(1).cell],
    explanation: '',
    tags: ['高频'],
    verify() {
      must(triDiv(1), { faces: 2 }, '第一组左图');
      must(triDiv(3), { faces: 4 }, '第一组右图');
      must(triDiv(2), { faces: 3 }, '第二组左图');
      must(triDiv(4), { faces: 5 }, '答案');
      this.explanation =
        `观察对象：每组“左图→右图”各有几个封闭区域。规律：第一组左边 ${triDiv(1).faces} 个区域、右边 ${triDiv(3).faces} 个，区域数增加 ${triDiv(3).faces - triDiv(1).faces} 个，也就是在三角形里多画 2 条从顶点到底边的线。第二组左边有 ${triDiv(2).faces} 个区域，照同样规律空白处要有 ${triDiv(4).faces} 个区域。`
        + `逐项验证：画 3 条线的是 ${triDiv(3).faces} 个区域，和第一组右图一样，只多了 1 个；画 5 条线是 ${triDiv(5).faces} 个，多补了 1 条；画 1 条线只有 ${triDiv(1).faces} 个，反而变少了；只有画 4 条从顶点到底边的线的图形有 ${triDiv(4).faces} 个区域，正好比 ${triDiv(2).faces} 个多 ${triDiv(4).faces - triDiv(2).faces} 个，符合。`;
    },
  },
  {
    id: 'bank-fig-0047', kp_name: LINE_KP, tag: '交点数·九宫格', difficulty: 4,
    cols: 3, pad: 14, ratio: 0.86,
    stem: [
      chord(1).cell, fig(ngonSegs(3)).cell, crossGrid(2).cell,
      chordTan(1).cell, vDiv(0).cell, triCrossCell(),
      chord(2).cell, chordCross().cell, null,
    ],
    correct: fig(ngonSegs(6)).cell,
    wrong: [chordCross().cell, crossGrid(2).cell, chord(4).cell],
    explanation: '',
    tags: ['高频'],
    verify() {
      must(chord(1), { nodes: 2 }, '第一行第1幅');
      must(fig(ngonSegs(3)), { nodes: 3 }, '第一行第2幅');
      must(crossGrid(2), { nodes: 4 }, '第一行第3幅');
      must(chordTan(1), { nodes: 3 }, '第二行第1幅');
      must(vDiv(0), { nodes: 4 }, '第二行第2幅');
      must(triCross(), { nodes: 5 }, '第二行第3幅');
      must(chord(2), { nodes: 4 }, '第三行第1幅');
      must(chordCross(), { nodes: 5 }, '第三行第2幅');
      must(fig(ngonSegs(6)), { nodes: 6 }, '答案');
      must(chord(4), { nodes: 8 }, '干扰三');
      this.explanation =
        `观察对象：${OBS_NODE}。规律：每一行从左到右交点数多 1 个。第一行是 ${chord(1).nodes}、${fig(ngonSegs(3)).nodes}、${crossGrid(2).nodes} 个；第二行是 ${chordTan(1).nodes}、${vDiv(0).nodes}、${triCross().nodes} 个（第一幅是圆上一条切线加一条弦，切线只算 1 个交点）；第三行是 ${chord(2).nodes}、${chordCross().nodes} 个，所以空白处要有 ${fig(ngonSegs(6)).nodes} 个交点。`
        + `逐项验证：圆里一条弦和一条直径十字相交是 ${chordCross().nodes} 个交点（两条线各与圆交 2 点，自己再相交 1 点）；井字形是 ${crossGrid(2).nodes} 个；圆里四条弦是 ${chord(4).nodes} 个；只有六边形每个顶点都是两条边的交点，一共 ${fig(ngonSegs(6)).nodes} 个，符合。`;
    },
  },
  {
    id: 'bank-fig-0048', kp_name: LINE_KP, tag: '角的个数·递增', difficulty: 3,
    cols: 5, pad: 8, ratio: 0.94,
    stem: [zig(1 + 1), zig(3), fig(ngonSegs(3)), fig(ngonSegs(4))].map(f => f.cell).concat([null]),
    correct: fig(ngonSegs(5)).cell,
    wrong: [fig(ngonSegs(6)).cell, fig([[20, 20, 80, 80], [80, 20, 20, 80]]).cell, gridBox(0, 1).cell],
    explanation: '',
    tags: ['高频'],
    verify() {
      const a1 = zig(2), a2 = zig(3), a3 = fig(ngonSegs(3)), a4 = fig(ngonSegs(4));
      must(a1, { angles: 1 }, '第1幅'); must(a2, { angles: 2 }, '第2幅');
      must(a3, { angles: 3 }, '第3幅'); must(a4, { angles: 4 }, '第4幅');
      must(fig(ngonSegs(5)), { angles: 5 }, '答案');
      must(fig(ngonSegs(6)), { angles: 6 }, '干扰一');
      must(fig([[20, 20, 80, 80], [80, 20, 20, 80]]), { angles: 4 }, '干扰二');
      must(gridBox(0, 1), { angles: 8 }, '干扰三');
      this.explanation =
        `观察对象：${OBS_ANGLE}。规律：第 1 幅一个角、第 2 幅 ${zig(3).angles} 个角、第 3 幅三角形 ${fig(ngonSegs(3)).angles} 个角、第 4 幅长方形 ${fig(ngonSegs(4)).angles} 个角，依次多 1 个，所以空白处要有 ${fig(ngonSegs(5)).angles} 个角，也就是五边形。`
        + `逐项验证：六边形有 ${fig(ngonSegs(6)).angles} 个角，多数了 1 个；两条交叉的直线只有 ${fig([[20, 20, 80, 80], [80, 20, 20, 80]]).angles} 个角（交叉点四周是 4 个角，方向相反的两条边合起来是平角，不算）；长方形里加一条竖线，除了原来 ${fig(ngonSegs(4)).angles} 个角，竖线与上下两边各接出 2 个角，一共 ${gridBox(0, 1).angles} 个，比 ${fig(ngonSegs(5)).angles} 个多；只有五边形正好 ${fig(ngonSegs(5)).angles} 个角，符合。`;
    },
  },
  {
    id: 'bank-fig-0049', kp_name: LINE_KP, tag: '交点数·递减到零', difficulty: 4,
    cols: 5, pad: 8, ratio: 0.94,
    stem: [crossGrid(4), crossGrid(3), crossGrid(2), crossGrid(1)].map(f => f.cell).concat([null]),
    correct: crossGrid(0).cell,
    wrong: [crossGrid(2).cell, fig([[35, 14, 35, 86], [18, 50, 82, 50]]).cell, fig([[25, 14, 25, 86], [50, 14, 50, 86], [75, 14, 75, 86], [18, 50, 82, 50]]).cell],
    explanation: '',
    tags: ['易错', '高频'],
    verify() {
      [4, 3, 2, 1].forEach(n => must(crossGrid(n), { nodes: 2 * n }, `${n}条横线`));
      must(crossGrid(0), { nodes: 0 }, '答案');
      must(fig([[35, 14, 35, 86], [18, 50, 82, 50]]), { nodes: 1 }, '干扰二');
      must(fig([[25, 14, 25, 86], [50, 14, 50, 86], [75, 14, 75, 86], [18, 50, 82, 50]]), { nodes: 3 }, '干扰三');
      this.explanation =
        `观察对象：${OBS_NODE}。规律：每幅图都是两条竖直的平行线被若干条水平线去截。截 4 条有 ${crossGrid(4).nodes} 个交点，截 3 条有 ${crossGrid(3).nodes} 个，截 2 条有 ${crossGrid(2).nodes} 个，截 1 条有 ${crossGrid(1).nodes} 个，每次少 2 个，所以空白处应该是 ${crossGrid(0).nodes} 个交点——也就是只剩下两条竖直线，谁也不截。`
        + `逐项验证：两条竖线再截两条横线有 ${crossGrid(2).nodes} 个交点；一横一竖只相交 ${fig([[35, 14, 35, 86], [18, 50, 82, 50]]).nodes} 次，是 1 个交点；三条竖线被一条横线截有 ${fig([[25, 14, 25, 86], [50, 14, 50, 86], [75, 14, 75, 86], [18, 50, 82, 50]]).nodes} 个交点；只有两条互相平行的竖线，平行线永不相交，交点数是 ${crossGrid(0).nodes}，符合。`;
    },
  },
  {
    id: 'bank-fig-0050', kp_name: LINE_KP, tag: '封闭区域数·都是 4 个', difficulty: 3,
    cols: 5, pad: 8, ratio: 0.94,
    stem: [gridBox(1, 1), chord(3), vDiv(3), fig([...boxSegs(24, 24, 76, 76), [24, 24, 76, 76], [76, 24, 24, 76]])].map(f => f.cell).concat([null]),
    correct: triDiv(3).cell,
    wrong: [triDiv(2).cell, triDiv(4).cell, vDiv(5).cell],
    explanation: '',
    tags: ['高频'],
    verify() {
      const sq2 = fig([...boxSegs(24, 24, 76, 76), [24, 24, 76, 76], [76, 24, 24, 76]]);
      [gridBox(1, 1), chord(3), vDiv(3), sq2].forEach((f, i) => must(f, { faces: 4 }, `第${i + 1}幅`));
      must(triDiv(3), { faces: 4 }, '答案');
      must(triDiv(2), { faces: 3 }, '干扰一');
      must(triDiv(4), { faces: 5 }, '干扰二');
      must(vDiv(5), { faces: 6 }, '干扰三');
      this.explanation =
        `观察对象：${OBS_FACE}。规律：四幅已知图的封闭区域数都是 ${gridBox(1, 1).faces} 个——“田”字 ${gridBox(1, 1).faces} 个、圆里三条弦 ${chord(3).faces} 个、长方形里三条竖线 ${vDiv(3).faces} 个、正方形加两条对角线 ${sq2.faces} 个，所以空白处也要 ${gridBox(1, 1).faces} 个区域。`
        + `逐项验证：三角形里画 2 条线只有 ${triDiv(2).faces} 个区域，画 4 条线有 ${triDiv(4).faces} 个，长方形里画 5 条竖线有 ${vDiv(5).faces} 个，都不对；只有三角形里画 3 条从顶点到底边的线，正好分成 ${triDiv(3).faces} 个区域，符合。`;
    },
  },
];

// 三角形被一条横线穿过两条斜边：3 个顶点 + 2 个新交点 = 5
function triCross() {
  const apex = [50, 12], bl = [16, 86], br = [84, 86];
  return fig([
    [apex[0], apex[1], bl[0], bl[1]], [bl[0], bl[1], br[0], br[1]], [br[0], br[1], apex[0], apex[1]],
    [12, 50, 88, 50],
  ]);
}
function triCrossCell() { return triCross().cell; }
