import { cell, poly, line, circ, rect, arc, ellipse, path, labelCell, rot, mirrorX, mirrorY, shiftX, merge } from '../render.mjs';

const ngon = (k, r = 34, a0 = -90) => poly(Array.from({ length: k }, (_, i) => {
  const th = ((a0 + (i * 360) / k) * Math.PI) / 180;
  return [50 + r * Math.cos(th), 50 + r * Math.sin(th)];
}));
const han = s => cell(labelCell(s));

const isoUp = cell(poly([[50, 8], [28, 84], [72, 84]]));
const trapz = cell(poly([[28, 24], [72, 24], [84, 76], [16, 76]]));
const semi = cell(arc(50, 50, 32, 0, 180), line([[18, 50], [82, 50]]));
const rect2 = cell(rect(20, 30, 60, 40));
const square = cell(rect(24, 24, 52, 52));
const rhombus = cell(poly([[50, 14], [86, 50], [50, 86], [14, 50]]));
const para = cell(poly([[30, 28], [88, 28], [70, 74], [12, 74]]));
const sTop = path('M 50 50 C 76 50 76 12 50 12');
const sShape = merge(cell(sTop), rot(cell(sTop), 180));
const zShape = cell(line([[26, 26], [74, 26], [26, 74], [74, 74]]));
const ell = cell(ellipse(50, 50, 40, 26));
const twoCir = cell(circ(30, 50, 20), circ(70, 50, 20));
const riDay = cell(rect(28, 20, 44, 60), line([[28, 50], [72, 50]]));
const scalene = cell(poly([[26, 24], [78, 36], [42, 80]]));
const circle = cell(circ(50, 50, 36));
const penta = cell(ngon(5));
const hexa = cell(ngon(6));
const octa = cell(ngon(8));
const eqTri = cell(ngon(3, 36, -90));

export default [
  {
    id: 'bank-fig-0011',
    kp_name: '对称性',
    tag: '轴对称·逐项判定',
    difficulty: 1,
    cols: 5, pad: 10, ratio: 0.92,
    stem: [eqTri, trapz, penta, semi, null],
    correct: isoUp,
    wrong: [para, scalene, sShape],
    explanation: '观察对象：每个图形能不能沿某条直线对折后左右（上下）完全重合，即是否为轴对称图形。规律：等边三角形有 3 条对称轴，等腰梯形有 1 条，正五边形有 5 条，半圆有 1 条，四幅图都是轴对称图形。逐项验证：平行四边形无论沿哪条直线对折都不能重合，它只有中心对称；三边互不相等的三角形三条边长度都不同，找不到对称轴；S 形同样只有中心对称；等腰三角形沿底边上的高对折，两半完全重合，是轴对称图形。',
    tags: ['高频', '入门'],
  },
  {
    id: 'bank-fig-0012',
    kp_name: '对称性',
    tag: '对称轴数量·递增',
    difficulty: 2,
    cols: 5, pad: 10, ratio: 0.92,
    stem: [isoUp, rect2, eqTri, square, null],
    correct: penta,
    wrong: [hexa, rhombus, circle],
    explanation: '观察对象：每个图形各有几条对称轴。规律：等腰三角形 1 条，长方形 2 条（两条中线），等边三角形 3 条（三条高所在直线），正方形 4 条（两条中线加两条对角线），依次多 1 条，所以空白处应有 5 条对称轴。逐项验证：正六边形有 6 条；菱形只有 2 条（两条对角线）；圆有无数条；正五边形每个顶点到对边中点都是一条对称轴，共 5 条，符合。',
    tags: ['高频'],
  },
  {
    id: 'bank-fig-0013',
    kp_name: '对称性',
    tag: '中心对称·求同',
    difficulty: 2,
    cols: 5, pad: 10, ratio: 0.92,
    stem: [square, circle, para, sShape, null],
    correct: zShape,
    wrong: [isoUp, penta, scalene],
    explanation: '观察对象：每个图形绕中心旋转 180° 后能否与自身重合（中心对称）。规律：正方形、圆、平行四边形、S 形绕各自中心旋转 180° 都能与原图重合，四幅图的共同点是中心对称。逐项验证：等腰三角形转 180° 后尖朝下，与原图相反；正五边形转 180° 后顶点朝下，也不重合；不等边三角形怎么转都不重合；Z 形绕中心转 180° 后上横变下横、方向不变，与原图完全重合，符合。',
    tags: ['高频'],
  },
  {
    id: 'bank-fig-0014',
    kp_name: '对称性',
    tag: '对称性·九宫格',
    difficulty: 3,
    cols: 3, pad: 14, ratio: 0.9,
    stem: [isoUp, para, circle, trapz, sShape, square, semi, zShape, null],
    correct: rhombus,
    wrong: [penta, para, scalene],
    explanation: '观察对象：九宫格中每个图形的对称性。规律：每一行从左到右依次是“只有轴对称”“只有中心对称”“既轴对称又中心对称”。第一行等腰三角形（只有轴）、平行四边形（只有中心）、圆（两者）；第二行等腰梯形（只有轴）、S 形（只有中心）、正方形（两者）；第三行前两个是半圆（只有轴）、Z 形（只有中心），空白处要选两者都具备的图形。逐项验证：正五边形有 5 条对称轴，但转 180° 不重合，只有轴对称；平行四边形只有中心对称；不等边三角形两种都不是；菱形沿两条对角线对折都能重合，转 180° 也重合，符合。',
    tags: ['高频'],
  },
  {
    id: 'bank-fig-0015',
    kp_name: '对称性',
    tag: '对称轴数量·递减到零',
    difficulty: 3,
    cols: 5, pad: 10, ratio: 0.92,
    stem: [square, eqTri, rect2, isoUp, null],
    correct: para,
    wrong: [rhombus, semi, penta],
    explanation: '观察对象：每个图形各有几条对称轴。规律：正方形 4 条，等边三角形 3 条，长方形 2 条，等腰三角形 1 条，依次少 1 条，所以空白处应是 0 条对称轴（没有对称轴）的图形。逐项验证：菱形有 2 条对称轴；半圆有 1 条；正五边形有 5 条；平行四边形无论沿哪条直线对折都不能重合，对称轴为 0 条——注意它绕中心旋转 180° 能重合，那是中心对称，不是轴对称，符合题意。',
    tags: ['易错'],
  },
  {
    id: 'bank-fig-0016',
    kp_name: '对称性',
    tag: '对称轴数量·类比',
    difficulty: 3,
    cols: 3, pad: 20, ratio: 0.8,
    stem: [semi, '→', eqTri, square, '→', null],
    correct: hexa,
    wrong: [penta, octa, rect2],
    explanation: '观察对象：每组左右两个图形的对称轴条数。规律：左组半圆 1 条、等边三角形 3 条，对称轴多了 2 条；右组正方形 4 条，按同样规律应选 4 + 2 = 6 条对称轴的图形。逐项验证：正五边形 5 条；正八边形 8 条；长方形 2 条；正六边形有 3 条对角线加 3 条对边中点连线，共 6 条对称轴，符合。',
    tags: ['高频'],
  },
  {
    id: 'bank-fig-0017',
    kp_name: '对称性',
    tag: '恰有两条对称轴',
    difficulty: 3,
    cols: 5, pad: 10, ratio: 0.92,
    stem: [rect2, rhombus, ell, twoCir, null],
    correct: riDay,
    wrong: [square, hexa, trapz],
    explanation: '观察对象：每个图形对称轴的条数。规律：长方形有 2 条（两条中线），菱形有 2 条（两条对角线），椭圆有 2 条（长轴、短轴），两个相切的等圆有 2 条（连心线和中垂线），四幅图都恰有 2 条对称轴。逐项验证：正方形有 4 条；正六边形有 6 条；等腰梯形只有 1 条；把长方形从中间横着平分（“日”字形）后，竖中线和横中线各是一条对称轴，对角线方向对折不能重合，恰好 2 条，符合。',
    tags: ['高频'],
  },
  {
    id: 'bank-fig-0018',
    kp_name: '对称性',
    tag: '轴对称·汉字',
    difficulty: 2,
    cols: 5, pad: 8, ratio: 0.96,
    stem: [han('田'), han('日'), han('中'), han('山'), null],
    correct: han('木'),
    wrong: [han('及'), han('飞'), han('心')],
    explanation: '观察对象：每个汉字能不能沿一条竖直线对折后左右重合。规律：田、日、中、山 都有一条竖直的对称轴，四幅图都是轴对称的汉字。逐项验证：及字的撇和捺不对称；飞字的笔画左右完全不同；心字的三点分布在两侧但高低不同，都不能沿竖直线重合；木字中间的竖正好平分两边的撇和捺，左右对称，符合。',
    tags: ['高频'],
  },
  {
    id: 'bank-fig-0019',
    kp_name: '对称性',
    tag: '对称轴方向·九宫格',
    difficulty: 4,
    cols: 3, pad: 14, ratio: 0.86,
    stem: [isoUp, trapz, semi, rot(isoUp, 90), rot(trapz, 90), rot(semi, 90), rot(isoUp, 45), rot(trapz, 45), null],
    correct: rot(semi, 45),
    wrong: [rot(semi, 90), semi, scalene],
    explanation: '观察对象：每个图形对称轴的方向（这些图形都只有 1 条对称轴）。规律：第一行三个图形的对称轴都是竖直的（等腰三角形尖朝上、等腰梯形下宽上窄、半圆的直径水平）；第二行三个图形整体转了 90°，对称轴都是水平的；第三行前两个图形转了 45°，对称轴是 45° 斜线，所以空白处也要选对称轴为 45° 斜线的图形。逐项验证：半圆转 90° 后直径竖直、对称轴水平；原来的半圆对称轴竖直；不等边三角形没有对称轴；半圆转 45° 后直径成 45° 斜线、对称轴也是 45° 斜线，方向与第三行一致，符合。',
    tags: ['易错'],
  },
  {
    id: 'bank-fig-0020',
    kp_name: '对称性',
    tag: '补全轴对称图形',
    difficulty: 3,
    cols: 3, pad: 20, ratio: 0.78,
    stem: [cell(poly([[50, 14], [26, 14], [14, 36], [30, 52], [24, 86], [50, 86]]), line([[50, 4], [50, 96]], { dashed: '5 5' })), '→', null],
    correct: merge(cell(poly([[50, 14], [26, 14], [14, 36], [30, 52], [24, 86], [50, 86]])), mirrorX(cell(poly([[50, 14], [26, 14], [14, 36], [30, 52], [24, 86], [50, 86]])))),
    wrong: [
      merge(cell(poly([[50, 14], [26, 14], [14, 36], [30, 52], [24, 86], [50, 86]])), shiftX(cell(poly([[50, 14], [26, 14], [14, 36], [30, 52], [24, 86], [50, 86]])), 8)),
      merge(cell(poly([[50, 14], [26, 14], [14, 36], [30, 52], [24, 86], [50, 86]])), mirrorX(cell(poly([[50, 14], [26, 14], [14, 36], [30, 52], [24, 86], [50, 86]])), 64)),
      merge(cell(poly([[50, 14], [26, 14], [14, 36], [30, 52], [24, 86], [50, 86]])), mirrorY(cell(poly([[50, 14], [26, 14], [14, 36], [30, 52], [24, 86], [50, 86]])))),
    ],
    explanation: '观察对象：题干图是虚线对称轴左边的一半图形，要求补出右半边。规律：轴对称图形沿虚线对折后两半完全重合，所以右半边应是左半边关于虚线的镜像——缺口的位置、凸出和凹进都要左右对应。逐项验证：把左半图形向右平移拼起来的选项，凸起方向与左半相同，对折后不能重合；把镜像画在更靠右位置的选项，中间留出一条缝，与虚线对不齐；上下翻转的选项改变了原来的高低关系，不是左右镜像；只有左右两半关于虚线严格镜像的选项，沿虚线对折后能完全重合，符合。',
    tags: ['高频'],
  },
];
