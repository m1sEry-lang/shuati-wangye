// 0031–0040 叠加 / 去同存异 / 求同 / 求全（8 条候选线 + 3×3 黑白格）
// 答案由集合运算算出，解析里“画了哪些线、多涂少涂了什么”都由 combo.mjs 核对后生成。
import { overlay } from '../combo.mjs';

const LINE_KP = '图形叠加与去同存异';
const BLOCK_KP = '叠加与黑白块';

const OBS_LINE = '每个方框里画了哪几条线段（方框的四条边、中间横线、中间竖线、两条对角线都各算一条独立的线段）';
const OBS_BLOCK = '3×3 方格中哪几个小格被涂黑';

export default [
  overlay({
    id: 'bank-fig-0031', kp_name: LINE_KP, tag: '线段叠加·去同存异', difficulty: 2,
    mode: 'row', op: 'xo', kind: 'line',
    groups: [[['T', 'B', 'L', 'R', 'D'], ['T', 'B', 'L', 'R', 'A']]],
    distractors: [['T', 'B', 'L', 'R', 'D', 'A'], ['T', 'B', 'L', 'R'], ['T', 'B', 'L', 'R', 'D']],
    observe: OBS_LINE,
    note: '方框的四条边两幅图都有，所以一抵消就全没了，空白处只剩交叉的两条斜线。',
    tags: ['入门', '高频'],
  }),
  overlay({
    id: 'bank-fig-0032', kp_name: BLOCK_KP, tag: '黑白块叠加·去同存异', difficulty: 2,
    mode: 'row', op: 'xo', kind: 'block',
    groups: [[[0, 4, 8], [2, 4, 6]]],
    distractors: [[0, 2, 4, 6, 8], [4], [0, 4, 8]],
    observe: OBS_BLOCK,
    note: '正中小格两幅图都涂黑了，抵消后不再涂黑，剩下的四个角涂黑。',
    tags: ['入门', '高频'],
  }),
  overlay({
    id: 'bank-fig-0033', kp_name: LINE_KP, tag: '线段叠加·去同存异·两组式', difficulty: 3,
    mode: 'two', op: 'xo', kind: 'line',
    lead: '上面一组三幅图是叠加关系，下面一组按同样的关系做。',
    groups: [
      [['T', 'B', 'L', 'R', 'H'], ['T', 'B', 'L', 'R', 'V']],
      [['T', 'B', 'L', 'R', 'A'], ['H', 'V', 'A']],
    ],
    distractors: [['T', 'B', 'L', 'R', 'H', 'V', 'A'], ['A'], ['T', 'B', 'L', 'R', 'H', 'V', 'D']],
    observe: OBS_LINE,
    note: '第二幅图里那条右上到左下的斜线在第一幅图里也有，抵消以后不能再出现。',
    tags: ['高频'],
  }),
  overlay({
    id: 'bank-fig-0034', kp_name: LINE_KP, tag: '线段叠加·去同存异·九宫格', difficulty: 3,
    mode: 'grid9', op: 'xo', kind: 'line',
    lead: '每一行的三幅图都满足同一个叠加关系。',
    groups: [
      [['T', 'L', 'D'], ['T', 'R', 'D']],
      [['T', 'B', 'L', 'V'], ['T', 'B', 'R']],
      [['L', 'R', 'H', 'D'], ['L', 'R', 'H']],
    ],
    distractors: [['A'], ['L', 'R', 'H'], ['L', 'R', 'H', 'D']],
    observe: OBS_LINE,
    note: '第三行两幅图都有左边、右边、中间横线，这三条全部抵消，只剩那条从左上到右下的斜线。',
    tags: ['高频'],
  }),
  overlay({
    id: 'bank-fig-0035', kp_name: BLOCK_KP, tag: '黑白块叠加·求全·两组式', difficulty: 3,
    mode: 'two', op: 'un', kind: 'block',
    lead: '注意这题不是抵消，是把黑格合起来。',
    groups: [
      [[0, 1, 3], [3, 4, 5]],
      [[1, 4, 7], [4, 5, 8]],
    ],
    distractors: [[4], [1, 5, 7, 8], [1, 4, 7]],
    observe: OBS_BLOCK,
    note: '两个选项分别做成了求同和去同存异，都会把公共的正中格去掉，而求全要把它留下。',
    tags: ['易错'],
  }),
  overlay({
    id: 'bank-fig-0036', kp_name: LINE_KP, tag: '线段叠加·求同', difficulty: 3,
    mode: 'row', op: 'inter', kind: 'line',
    groups: [[['T', 'B', 'L', 'R', 'H', 'V', 'D'], ['T', 'B', 'L', 'R', 'H', 'A']]],
    distractors: [['T', 'B', 'L', 'R', 'H', 'V', 'D', 'A'], ['T', 'B', 'L', 'R', 'H', 'V', 'D'], ['T', 'B', 'L', 'R', 'H', 'V']],
    observe: OBS_LINE,
    note: '两条对角线方向不一样，各自只出现在一幅图里，求同以后都不保留；中间横线两幅都有，必须留着。',
    tags: ['高频'],
  }),
  overlay({
    id: 'bank-fig-0037', kp_name: BLOCK_KP, tag: '黑白块叠加·求全·九宫格', difficulty: 4,
    mode: 'grid9', op: 'un', kind: 'block',
    groups: [
      [[0, 4], [4, 8]],
      [[2, 6], [2, 5]],
      [[1, 4, 7], [3, 4, 5]],
    ],
    distractors: [[4], [1, 3, 5, 7], [1, 4, 7]],
    observe: OBS_BLOCK,
    note: '三个干扰项分别是求同、去同存异和照抄第一幅图的做法，都不符合“合起来、重复只算一次”。',
    tags: ['高频', '易错'],
  }),
  overlay({
    id: 'bank-fig-0038', kp_name: BLOCK_KP, tag: '黑白块叠加·去同存异·九宫格', difficulty: 3,
    mode: 'grid9', op: 'xo', kind: 'block',
    groups: [
      [[0, 1, 2], [1, 2, 3]],
      [[6, 7, 8], [5, 7, 8]],
      [[0, 4, 8], [2, 4, 6]],
    ],
    distractors: [[0, 2, 4, 6, 8], [4], [0, 2, 6]],
    observe: OBS_BLOCK,
    note: '第三行第一幅是左上、正中、右下，第二幅是右上、正中、左下，公共的正中抵消，四个角全都保留。',
    tags: ['高频'],
  }),
  overlay({
    id: 'bank-fig-0039', kp_name: LINE_KP, tag: '线段叠加·去同存异·九宫格·方框与十字互换', difficulty: 4,
    mode: 'grid9', op: 'xo', kind: 'line',
    groups: [
      [['T', 'B', 'L', 'R', 'D'], ['T', 'B', 'L', 'R', 'A']],
      [['T', 'B', 'L', 'R', 'H', 'V'], ['H', 'V']],
      [['T', 'B', 'L', 'R', 'H', 'V', 'D', 'A'], ['T', 'B', 'L', 'R']],
    ],
    distractors: [['T', 'B', 'L', 'R', 'H', 'V'], ['T', 'B', 'L', 'R'], ['H', 'V', 'D']],
    observe: OBS_LINE,
    note: '第一行是方框抵消、剩两条斜线；第二行正好相反，十字抵消、剩方框；第三行满图的八条线段去掉方框四条，剩中间十字加两条斜线。',
    tags: ['高频'],
  }),
  overlay({
    id: 'bank-fig-0040', kp_name: BLOCK_KP, tag: '黑白块叠加·去同存异·两组式', difficulty: 3,
    mode: 'two', op: 'xo', kind: 'block',
    groups: [
      [[0, 2, 4, 6, 8], [1, 3, 4, 5, 7]],
      [[0, 1, 2, 3, 5], [1, 2, 3, 4, 5]],
    ],
    distractors: [[0, 1, 2, 3, 4, 5], [1, 2, 3, 5], [0]],
    observe: OBS_BLOCK,
    note: '第一组只抵消一个正中格，结果是除中心外八个格全黑，可以拿它先确认规律；第二组四个公共格抵消后只剩左上和正中两格。',
    tags: ['高频'],
  }),
];
