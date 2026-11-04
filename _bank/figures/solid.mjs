// 立体图形（T06 / part7）助手模块
// ==================================================================
// 统一约定（写进解析，全模块一致）
//  1) 展开图格子 (r, c)：r 向下增大 = 往南，c 向右增大 = 往东。
//  2) 小正方体堆叠坐标 [i, j, k]（与渲染器 isoCell 同一套轴向）：
//       i → 东（画面右下），j → 上（画面正上），k → 南（画面左下，即"正面"那一侧）。
//     北 = -k，西 = -i。
//  3) 三视图的看图方向：
//       正视 = 从南往北看（沿 -k 投影）：横排 = i（西→东），竖排 = j（下→上）。
//       侧视 = 从左往右看（从西侧沿 +i 投影）：横排 = k（北→南），竖排 = j。
//       俯视 = 从上往下看（沿 -j 投影）：横排 = i（西→东），竖排 = k（北在上、南在下）。
//  4) 面上的标记只用"无方向性"图形：● dot / ○ ring / + cross / × saltire / ■ square / 空 blank。
//     折叠模型只记录哪个标记落在哪个面，不记录标记在面内的朝向。
// ==================================================================
import { cell, poly, line, rect, circ, ellipse, arc, txt } from './render.mjs';

const INK = '#111';

// ------------------------------------------------------------------
// 1. 正方体展开图：骰子滚动折叠（两种独立实现，互相校验）
// ------------------------------------------------------------------
const SLOT0 = { B: 'B', T: 'T', N: 'N', S: 'S', E: 'E', W: 'W' };
export const OPP = { B: 'T', T: 'B', N: 'S', S: 'N', E: 'W', W: 'E' };

// 把骰子往某方向推倒一格：新底 = 滚动方向那一面，新该面 = 旧顶，新顶 = 旧对面，新对面 = 旧底
const ROLL = {
  N: s => ({ B: s.N, N: s.T, T: s.S, S: s.B, E: s.E, W: s.W }),
  S: s => ({ B: s.S, S: s.T, T: s.N, N: s.B, E: s.E, W: s.W }),
  E: s => ({ B: s.E, E: s.T, T: s.W, W: s.B, N: s.N, S: s.S }),
  W: s => ({ B: s.W, W: s.T, T: s.E, E: s.B, N: s.N, S: s.S }),
};

const pk = (r, c) => `${r},${c}`;
const markOf = x => x.mark ?? x.label ?? '?';

export function connectedCells(cells) {
  const set = new Set(cells.map(x => pk(x.r, x.c)));
  if (set.size !== cells.length) return false;
  const queue = [[...set][0]];
  const seen = new Set(queue);
  while (queue.length) {
    const [r, c] = queue.shift().split(',').map(Number);
    for (const [dr, dc] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
      const k2 = pk(r + dr, c + dc);
      if (set.has(k2) && !seen.has(k2)) { seen.add(k2); queue.push(k2); }
    }
  }
  return seen.size === set.size;
}

const netNeighbours = cells => {
  const set = new Set(cells.map(x => pk(x.r, x.c)));
  if (set.size !== cells.length) throw new Error('展开图有重复格子');
  if (cells.length !== 6) throw new Error('展开图必须 6 格，当前 ' + cells.length);
  if (!connectedCells(cells)) throw new Error('展开图不连通');
  return set;
};

// cells = [{r,c,mark}]；返回 { faces: Map(mark->槽位), byPos: Map("r,c"->槽位), valid }
export function foldNet(cells) {
  const set = netNeighbours(cells);
  const pos2mark = new Map(cells.map(x => [pk(x.r, x.c), markOf(x)]));
  const start = [...set][0];
  const state = new Map([[start, { ...SLOT0 }]]);
  const byPos = new Map([[start, 'B']]);
  const queue = [start];
  const done = new Set([start]);
  while (queue.length) {
    const [r0, c0] = queue.shift().split(',').map(Number);
    const st = state.get(pk(r0, c0));
    for (const [dr, dc, dir] of [[-1, 0, 'N'], [1, 0, 'S'], [0, 1, 'E'], [0, -1, 'W']]) {
      const nk = pk(r0 + dr, c0 + dc);
      if (!set.has(nk) || done.has(nk)) continue;
      const ns = ROLL[dir](st);
      done.add(nk);
      state.set(nk, ns);
      byPos.set(nk, ns.B);
      queue.push(nk);
    }
  }
  const slots = [...byPos.values()];
  const valid = new Set(slots).size === 6;
  const faces = new Map();
  if (valid) for (const [k, slot] of byPos) faces.set(pos2mark.get(k), slot);
  return { faces, byPos, slots, valid };
}

export const isNet = cells => {
  try { return foldNet(cells).valid; } catch { return false; }
}

// 独立实现：给六个面配单位法向量，滚动 = 施加 90° 旋转矩阵；落在某格时"朝下"的那个面就是该格的面
const VEC = { B: [0, 0, -1], T: [0, 0, 1], N: [0, 1, 0], S: [0, -1, 0], E: [1, 0, 0], W: [-1, 0, 0] };
const ROTV = {
  N: v => [v[0], v[2], -v[1]],
  S: v => [v[0], -v[2], v[1]],
  E: v => [v[2], v[1], -v[0]],
  W: v => [-v[2], v[1], v[0]],
};
const DOWN = '0,0,-1';
const vkey = v => v.join(',');

export function foldNetByMatrix(cells) {
  const set = netNeighbours(cells);
  const pos2mark = new Map(cells.map(x => [pk(x.r, x.c), markOf(x)]));
  const start = [...set][0];
  const state = new Map([[start, Object.fromEntries(Object.entries(VEC))]]);
  const byPos = new Map([[start, 'B']]);
  const queue = [start];
  const done = new Set([start]);
  while (queue.length) {
    const [r0, c0] = queue.shift().split(',').map(Number);
    const st = state.get(pk(r0, c0));
    for (const [dr, dc, dir] of [[-1, 0, 'N'], [1, 0, 'S'], [0, 1, 'E'], [0, -1, 'W']]) {
      const nk = pk(r0 + dr, c0 + dc);
      if (!set.has(nk) || done.has(nk)) continue;
      const ns = {};
      for (const slot of Object.keys(VEC)) ns[slot] = ROTV[dir](st[slot]);
      done.add(nk);
      state.set(nk, ns);
      byPos.set(nk, Object.keys(VEC).find(slot => vkey(ns[slot]) === DOWN));
      queue.push(nk);
    }
  }
  const slots = [...byPos.values()];
  const valid = new Set(slots).size === 6;
  const faces = new Map();
  if (valid) for (const [k, slot] of byPos) faces.set(pos2mark.get(k), slot);
  return { faces, byPos, valid };
}

// 顶面/正面(南)/右面(东) 三个标记能否出现在同一个斜视立方体上——纯行列式判据（第三种独立算法）
export function tripleRealizable(faces, { top, front, right }) {
  const v = m => {
    const s = faces.get(m);
    if (!s) throw new Error('标记 ' + m + ' 不在展开图里');
    return VEC[s];
  };
  const a = v(top), b = v(front), c = v(right);
  const det = (x, y, z) =>
    x[0] * (y[1] * z[2] - y[2] * z[1]) - x[1] * (y[0] * z[2] - y[2] * z[0]) + x[2] * (y[0] * z[1] - y[1] * z[0]);
  // 参考系：顶=T、正=S、右=E
  return det(a, b, c) === det(VEC.T, VEC.S, VEC.E);
}

// 与某个标记相对的面上的标记
export function oppositeMark(cells, m) {
  const f = foldNet(cells);
  if (!f.valid) throw new Error('这张展开图折不成正方体');
  const slot = f.faces.get(m);
  if (slot === undefined) throw new Error('找不到标记 ' + m);
  for (const [mm, s] of f.faces) if (s === OPP[slot]) return mm;
  throw new Error('相对面求解失败');
}

// 24 个旋转姿态：每个姿态给出 6 个槽位上各自坐着哪个标记
export function orientations(facesOrCells) {
  const faces = facesOrCells instanceof Map ? facesOrCells : foldNet(facesOrCells).faces;
  if (!faces || faces.size !== 6) throw new Error('orientations 需要折好的 6 个面');
  const sigOf = st => ['B', 'T', 'N', 'S', 'E', 'W'].map(x => st[x]).join('/');
  const queue = [{ ...SLOT0 }];
  const visited = new Set([sigOf(queue[0])]);
  const out = [];
  const seen = new Set();
  while (queue.length) {
    const st = queue.shift();
    const occ = {};
    for (const [m, s] of faces) occ[st[s]] = m;
    const sig = ['B', 'T', 'N', 'S', 'E', 'W'].map(x => occ[x]).join('/');
    if (!seen.has(sig)) { seen.add(sig); out.push(occ); }
    for (const d of ['N', 'S', 'E', 'W']) {
      const ns = ROLL[d](st);
      const k = sigOf(ns);
      if (visited.has(k)) continue;
      visited.add(k);
      queue.push(ns);
    }
  }
  if (out.length !== 24) throw new Error('旋转姿态应为 24 个，实际 ' + out.length);
  return out;
}

// 选项立体（顶/正/右三面标记）能否由这张展开图折出（枚举 24 姿态）
export function solidRealizable(cells, tri) {
  const f = foldNet(cells);
  if (!f.valid) throw new Error('展开图折不成正方体');
  const ms = [tri.top, tri.front, tri.right];
  if (new Set(ms).size !== 3) return false;
  for (const occ of orientations(f.faces)) {
    if (occ.T === tri.top && occ.S === tri.front && occ.E === tri.right) return true;
  }
  return false;
}

// 宽松判据：几个标记所在的面两两相邻（没有相对面）
export function pairwiseAdjacent(cells, ms) {
  const f = foldNet(cells);
  const slots = ms.map(m => f.faces.get(m));
  if (slots.some(s => s === undefined)) throw new Error('标记不在展开图里');
  for (let a = 0; a < slots.length; a++) {
    for (let b = a + 1; b < slots.length; b++) if (OPP[slots[a]] === slots[b]) return false;
  }
  return new Set(slots).size === slots.length;
}

// ---------------- 11 种标准展开图（穷举 4×5 网格所得的代表元）----------------
const pairs = ps => ps.map(([r, c]) => ({ r, c }));
export const STANDARD_NETS = [
  ['1-4-1·两端各挂一格(十字架)', pairs([[0, 1], [1, 0], [1, 1], [1, 2], [1, 3], [2, 1]])],
  ['1-4-1·上1下2', pairs([[0, 1], [1, 0], [1, 1], [1, 2], [1, 3], [2, 2]])],
  ['1-4-1·转90°(挂同一格两侧)', pairs([[0, 0], [0, 1], [0, 2], [1, 1], [2, 1], [3, 1]])],
  ['1-4-1·转90°(错一格)', pairs([[0, 0], [0, 1], [1, 1], [1, 2], [2, 1], [3, 1]])],
  ['1-4-1·转90°(错两格)', pairs([[0, 0], [0, 1], [1, 1], [2, 1], [2, 2], [3, 1]])],
  ['1-4-1·转90°(错三格)', pairs([[0, 0], [0, 1], [1, 1], [2, 1], [3, 1], [3, 2]])],
  ['1-3-2·上二下三', pairs([[0, 0], [0, 1], [1, 1], [1, 2], [1, 3], [2, 1]])],
  ['1-3-2·下三居中', pairs([[0, 0], [0, 1], [1, 1], [1, 2], [1, 3], [2, 2]])],
  ['1-3-2·下三靠右', pairs([[0, 0], [0, 1], [1, 1], [1, 2], [1, 3], [2, 3]])],
  ['2-2-2·阶梯', pairs([[0, 0], [0, 1], [1, 1], [1, 2], [2, 2], [2, 3]])],
  ['3-3·两排各三格(共边一格)', pairs([[0, 0], [0, 1], [0, 2], [1, 2], [1, 3], [1, 4]])],
];
export const NON_NETS = [
  ['2×3 长方形（含 2×2 方块）', pairs([[0, 0], [0, 1], [0, 2], [1, 0], [1, 1], [1, 2]])],
  ['田字加两格', pairs([[0, 0], [0, 1], [1, 0], [1, 1], [2, 1], [2, 2]])],
  ['一行五格加一格', pairs([[0, 0], [0, 1], [0, 2], [0, 3], [0, 4], [1, 2]])],
  ['凹字形', pairs([[0, 0], [0, 2], [1, 0], [1, 1], [1, 2], [2, 1]])],
];

// 自检：标准 11 类全通过 + 非展开图全被拒 + 穷举恰得 11 类 + 两种算法一致
export function netSelfTest({ grid = [4, 5] } = {}) {
  const lines = [];
  let ok11 = 0;
  const agree = [];
  for (const [name, cs] of STANDARD_NETS) {
    const a = foldNet(cs), b = foldNetByMatrix(cs);
    const same = a.valid === b.valid && JSON.stringify([...a.faces]) === JSON.stringify([...b.faces]);
    if (a.valid) ok11++;
    agree.push(same);
    lines.push(`  ${a.valid ? '✓' : '✗'} 标准展开图 ${name}${same ? '' : '（两种算法不一致！）'}`);
  }
  let okBad = 0;
  for (const [name, cs] of NON_NETS) {
    const ok = isNet(cs);
    const ok2 = foldNetByMatrix(cs).valid;
    if (!ok && !ok2) okBad++;
    lines.push(`  ${!ok ? '✓' : '✗'} 非展开图「${name}」被拒绝${ok === ok2 ? '' : '（两算法不一致）'}`);
  }
  const [GR, GC] = grid;
  const pos = [];
  for (let r = 0; r < GR; r++) for (let c = 0; c < GC; c++) pos.push([r, c]);
  const combos = [];
  const pick = (start, cur) => {
    if (cur.length === 6) { combos.push([...cur]); return; }
    for (let i = start; i < pos.length; i++) { cur.push(pos[i]); pick(i + 1, cur); cur.pop(); }
  };
  pick(0, []);
  const connCombos = combos.filter(ps => connectedCells(pairs(ps)));
  const norm = ps => {
    const mr = Math.min(...ps.map(x => x[0])), mc = Math.min(...ps.map(x => x[1]));
    return ps.map(([r, c]) => [r - mr, c - mc]).sort((a, b) => a[0] - b[0] || a[1] - b[1]);
  };
  const canon = ps => {
    const out = [];
    for (const flip of [false, true]) {
      const base = ps.map(([r, c]) => (flip ? [r, -c] : [r, c]));
      for (let t = 0; t < 4; t++) out.push(norm(base.map(([r, c]) => ([[r, c], [c, -r], [-r, -c], [-c, r]][t]))));
    }
    return out.map(v => JSON.stringify(v)).sort()[0];
  };
  const classes = new Map();
  for (const ps of connCombos) {
    const ck = canon(ps);
    if (!classes.has(ck)) classes.set(ck, isNet(pairs(ps)));
  }
  const validClasses = [...classes.entries()].filter(([, v]) => v).map(([k]) => k);
  const stdCanon = new Set(STANDARD_NETS.map(([, cs]) => canon(cs.map(x => [x.r, x.c]))));
  const match = validClasses.filter(k => stdCanon.has(k)).length;
  lines.push(`  穷举：连通六格图形 ${connCombos.length} 个 → 旋转/镜像归并 ${classes.size} 类，其中可折成正方体 ${validClasses.length} 类`);
  lines.push(`  标准表 11 类与穷举可折类重合 ${match}/${validClasses.length}（标准表去重后 ${stdCanon.size} 类）`);
  const cross = STANDARD_NETS[0][1].map((x, i) => ({ ...x, mark: 'abcdef'[i] }));
  const probe = ['a', 'b', 'c'].map(m => `${m}↔${oppositeMark(cross, m)}`);
  lines.push(`  十字架展开图（a上 b左二 c中 d右二 e右三 f下）相对面：${probe.join('  ')}，期望 a↔f b↔d c↔e`);
  const probeOK = probe.join('  ') === 'a↔f  b↔d  c↔e';
  lines.push(`  相对面抽查：${probeOK ? '✓' : '✗'}`);
  return {
    accepted: ok11, acceptedTotal: STANDARD_NETS.length,
    rejected: okBad, rejectedTotal: NON_NETS.length,
    agree: agree.every(Boolean), agreeCount: agree.filter(Boolean).length,
    connected: connCombos.length, classes: classes.size,
    validClasses: validClasses.length, stdDistinct: stdCanon.size, match, probeOK,
    report: lines.join('\n'),
  };
}

// 展开图"体检报告"：槽位、相对面、三面可折性表——出题时用来确定答案
export function netProbe(cells) {
  const a = foldNet(cells);
  if (!a.valid) throw new Error('这张展开图折不成正方体');
  const b = foldNetByMatrix(cells);
  if (JSON.stringify([...a.faces]) !== JSON.stringify([...b.faces])) throw new Error('两种折叠算法结果不一致');
  const ms = [...a.faces.keys()];
  const triples = [];
  for (const top of ms) for (const front of ms) for (const right of ms) {
    if (new Set([top, front, right]).size !== 3) continue;
    const byEnum = solidRealizable(cells, { top, front, right });
    const byDet = tripleRealizable(a.faces, { top, front, right });
    if (byEnum !== byDet) throw new Error(`三面判定不一致 ${top}/${front}/${right}`);
    if (byEnum) triples.push({ top, front, right });
  }
  return {
    slots: Object.fromEntries(a.faces),
    opposites: Object.fromEntries(ms.map(m => [m, oppositeMark(cells, m)])),
    realizableTriples: triples,
  };
}

// ------------------------------------------------------------------
// 2. 三视图投影
// ------------------------------------------------------------------
function project(cubes, uv) {
  const pts = cubes.map(uv);
  const us = pts.map(p => p[0]), vs = pts.map(p => p[1]);
  const u0 = Math.min(...us), u1 = Math.max(...us);
  const v0 = Math.min(...vs), v1 = Math.max(...vs);
  const rows = Array.from({ length: v1 - v0 + 1 }, () => Array.from({ length: u1 - u0 + 1 }, () => '.'));
  for (const s of new Set(pts.map(p => `${p[0]},${p[1]}`))) {
    const [uu, vv] = s.split(',').map(Number);
    rows[v1 - vv][uu - u0] = '#';
  }
  return rows.map(r => r.join(''));
}

export const frontView = cubes => project(cubes, ([i, j]) => [i, j]);   // 正视：从南往北看
export const sideView = cubes => project(cubes, ([, j, k]) => [k, j]);  // 侧视：从左往右看
export const topView = cubes => project(cubes, ([i, , k]) => [i, -k]);  // 俯视：从上往下看（第一行=北=最后面）

export const views = cubes => ({ front: frontView(cubes), side: sideView(cubes), top: topView(cubes) });
export const viewKey = rows => rows.join('|');

export function viewCell(rows, { gap = 4, pad = 9 } = {}) {
  const R = rows.length, C = Math.max(...rows.map(r => r.length));
  const s = Math.min((100 - pad * 2 - gap * (C - 1)) / C, (100 - pad * 2 - gap * (R - 1)) / R);
  const w = C * s + (C - 1) * gap, h = R * s + (R - 1) * gap;
  const x0 = (100 - w) / 2, y0 = (100 - h) / 2;
  const shapes = [];
  for (let r = 0; r < R; r++) {
    for (let c = 0; c < C; c++) {
      if (rows[r][c] !== '#') continue;
      shapes.push(rect(x0 + c * (s + gap), y0 + r * (s + gap), s, s, { fill: INK, stroke: INK, lw: 3 }));
    }
  }
  return cell(shapes);
}

// 由正视图 + 俯视图还原"每格都垒到正视图该列高度"的几何体 = 格子数最多的解
export function maxSolidFromViews(front, top) {
  const FC = Math.max(...front.map(r => r.length));
  const TC = Math.max(...top.map(r => r.length));
  if (FC !== TC) throw new Error('正视图与俯视图列数不一致');
  const heights = [];
  for (let c = 0; c < FC; c++) {
    let hh = 0;
    front.forEach((row, r) => { if (row[c] === '#') hh = Math.max(hh, front.length - r); });
    heights.push(hh);
  }
  const cubes = [];
  top.forEach((row, r) => {
    for (let c = 0; c < TC; c++) {
      if (row[c] !== '#') continue;
      for (let j = 0; j < heights[c]; j++) cubes.push([c, j, r]);
    }
  });
  return cubes;
}
// 最少格子数：俯视图每一格至少要有一个方块，且每列高度要能撑起正视图
export function minCountFromViews(front, top) {
  const FC = Math.max(...front.map(r => r.length));
  const heights = [];
  for (let c = 0; c < FC; c++) heights.push(front.reduce((m, row, r) => (row[c] === '#' ? Math.max(m, front.length - r) : m), 0));
  let total = 0;
  for (let c = 0; c < FC; c++) {
    const cols = top.map((row, r) => (row[c] === '#' ? r : null)).filter(x => x !== null);
    if (!cols.length) throw new Error('俯视图缺少第 ' + c + ' 列');
    total += heights[c] + (cols.length - 1); // 一列垒满，其余每格至少 1 层
  }
  return total;
}
export const maxCountFromViews = (front, top) => maxSolidFromViews(front, top).length;

// 改动几何体本身，得到"真实存在的"干扰视图
export const addCube = (cubes, d) => [...cubes, d];
export function removeCube(cubes, d) {
  const k = `${d[0]},${d[1]},${d[2]}`;
  const out = [];
  let hit = false;
  for (const c of cubes) {
    if (!hit && `${c[0]},${c[1]},${c[2]}` === k) { hit = true; continue; }
    out.push(c);
  }
  if (!hit) throw new Error('要删除的格子不存在 ' + k);
  return out;
}
export const shiftCube = (cubes, from, to) => [...removeCube(cubes, from), to];

// ------------------------------------------------------------------
// 3. 标记与画图
// ------------------------------------------------------------------
export function markShapes(kind, x, y, s) {
  switch (kind) {
    case 'dot': case '●': return [circ(x, y, s * 0.2, { fill: INK, stroke: INK, lw: 3 })];
    case 'ring': case '○': return [circ(x, y, s * 0.21, { stroke: INK, lw: 3.2 })];
    case 'cross': case '+': return [
      line([[x - s * 0.23, y], [x + s * 0.23, y]], { lw: 3 }),
      line([[x, y - s * 0.23], [x, y + s * 0.23]], { lw: 3 }),
    ];
    case 'saltire': case 'x': case '×': return [
      line([[x - s * 0.19, y - s * 0.19], [x + s * 0.19, y + s * 0.19]], { lw: 3 }),
      line([[x + s * 0.19, y - s * 0.19], [x - s * 0.19, y + s * 0.19]], { lw: 3 }),
    ];
    case 'square': case '■': return [rect(x - s * 0.17, y - s * 0.17, s * 0.34, s * 0.34, { fill: INK, stroke: INK, lw: 3 })];
    case 'blank': case null: case undefined: case '': return [];
    default: throw new Error('未知标记 ' + kind);
  }
}

export const ARROW = cell(
  line([[14, 50], [74, 50]], { lw: 3 }),
  poly([[90, 50], [72, 39], [72, 61]], { fill: INK, stroke: INK, lw: 3 }),
);
export const arrow = () => ARROW;

export function netMarkCell(cells, { s } = {}) {
  const rs = cells.map(x => x.r), cs = cells.map(x => x.c);
  const r0 = Math.min(...rs), r1 = Math.max(...rs), c0 = Math.min(...cs), c1 = Math.max(...cs);
  const cols = c1 - c0 + 1, rows = r1 - r0 + 1;
  // auto-fit so a 4-5 column net still stays inside 6..94
  const side = s ?? Math.min(88 / cols, 88 / rows);
  const W = cols * side, H = rows * side;
  const x0 = (100 - W) / 2, y0 = (100 - H) / 2;
  const shapes = [];
  for (const x of cells) {
    const px = x0 + (x.c - c0) * side, py = y0 + (x.r - r0) * side;
    shapes.push(rect(px, py, side, side, { fill: '#fff', stroke: INK, lw: 3 }));
    const m = x.mark ?? x.label;
    if (m && m !== 'blank') shapes.push(...markShapes(m, px + side / 2, py + side / 2, side));
  }
  return cell(shapes);
}

// 单个正方体面（用于"相对面"选项）：一个方框 + 面中央的无方向性标记
export function faceCell(mark, { s = 60 } = {}) {
  const x = 50 - s / 2, y = 50 - s / 2;
  const shapes = [rect(x, y, s, s, { fill: '#fff', stroke: INK, lw: 3 })];
  if (mark && mark !== 'blank') shapes.push(...markShapes(mark, 50, 50, s));
  return cell(shapes);
}

// 一对面（左右并排两个方框）——用作"相对面"选项；两框中心相距 s+gap
export function pairCell(markA, markB, { s = 34, gap = 16 } = {}) {
  const cy = 50;
  const off = s / 2 + gap / 2; // 方框中心到画面中线的距离
  const ax = 50 - off, bx = 50 + off;
  const shapes = [
    rect(ax - s / 2, cy - s / 2, s, s, { fill: '#fff', stroke: INK, lw: 3 }),
    rect(bx - s / 2, cy - s / 2, s, s, { fill: '#fff', stroke: INK, lw: 3 }),
  ];
  if (markA && markA !== 'blank') shapes.push(...markShapes(markA, ax, cy, s));
  if (markB && markB !== 'blank') shapes.push(...markShapes(markB, bx, cy, s));
  return cell(shapes);
}

// ---- 等轴测：自动缩放居中，保证不出框 ----
const isoP = a => (i, j, k) => [(i - k) * a * 0.866, (i + k) * a * 0.5 - j * a];
const cubeSet = cubes => new Set(cubes.map(c => `${c[0]},${c[1]},${c[2]}`));

export function isoFaces(cubes, { a = 20 } = {}) {
  const P = isoP(a);
  const set = cubeSet(cubes);
  const has = (i, j, k) => set.has(`${i},${j},${k}`);
  const list = [...cubes].sort((p, q) => (p[0] + p[2]) - (q[0] + q[2]) || p[1] - q[1]);
  const out = [];
  for (const [i, j, k] of list) {
    const top = [P(i, j + 1, k), P(i + 1, j + 1, k), P(i + 1, j + 1, k + 1), P(i, j + 1, k + 1)];
    const east = [P(i + 1, j, k), P(i + 1, j + 1, k), P(i + 1, j + 1, k + 1), P(i + 1, j, k + 1)];
    const south = [P(i, j, k + 1), P(i + 1, j, k + 1), P(i + 1, j + 1, k + 1), P(i, j + 1, k + 1)];
    if (!has(i, j + 1, k)) out.push({ kind: 'top', pts: top, cube: [i, j, k] });
    if (!has(i + 1, j, k)) out.push({ kind: 'east', pts: east, cube: [i, j, k] });
    if (!has(i, j, k + 1)) out.push({ kind: 'south', pts: south, cube: [i, j, k] });
  }
  return { faces: out, P };
}

function fit(ptsList, margin = 9) {
  const all = ptsList.flat(1);
  const xs = all.map(p => p[0]), ys = all.map(p => p[1]);
  const x0 = Math.min(...xs), x1 = Math.max(...xs);
  const y0 = Math.min(...ys), y1 = Math.max(...ys);
  const spanX = Math.max(1e-6, x1 - x0), spanY = Math.max(1e-6, y1 - y0);
  const sc = Math.min((100 - margin * 2) / spanX, (100 - margin * 2) / spanY);
  const ox = (100 - spanX * sc) / 2 - x0 * sc;
  const oy = (100 - spanY * sc) / 2 - y0 * sc;
  return p => [p[0] * sc + ox, p[1] * sc + oy];
}

const faceCenter = ps => [ps.reduce((s, p) => s + p[0], 0) / ps.length, ps.reduce((s, p) => s + p[1], 0) / ps.length];
const putMark = (shapes, pts, mk, scale = 1.6) => {
  if (!mk || mk === 'blank') return;
  const cen = faceCenter(pts);
  const wide = Math.max(...pts.map(p => Math.hypot(p[0] - cen[0], p[1] - cen[1])));
  shapes.push(...markShapes(mk, cen[0], cen[1], wide * scale));
};

// 小正方体堆成的几何体；marks = [[i,j,k], 标记]（贴在该格露出的第一个面上）
export function isoSolidCell(cubes, { a = 20, marks = [], painted = false } = {}) {
  if (!cubes.length) throw new Error('几何体为空');
  const { faces } = isoFaces(cubes, { a });
  const T = fit(faces.map(f => f.pts));
  const shapes = faces.map(f => poly(f.pts.map(T), {
    fill: painted ? '#e2e2e2' : f.kind === 'south' ? '#f5f5f5' : '#fff',
    stroke: INK, lw: 3,
  }));
  for (const [[i, j, k], mk] of marks) {
    if (!mk || mk === 'blank') continue;
    const f = [...faces].reverse().find(x => x.cube.join() === `${i},${j},${k}`);
    if (!f) throw new Error(`格子 [${i},${j},${k}] 在图上没有外露面，不能贴标记`);
    putMark(shapes, f.pts.map(T), mk);
  }
  return cell(shapes);
}

// 单个正方体，顶面/正面(南)/右面(东) 贴无方向性标记
export function cubeWithMarks({ top = null, front = null, right = null, a = 30 } = {}) {
  const P = isoP(a);
  const topF = [P(0, 1, 0), P(1, 1, 0), P(1, 1, 1), P(0, 1, 1)];
  const eastF = [P(1, 0, 0), P(1, 1, 0), P(1, 1, 1), P(1, 0, 1)];
  const southF = [P(0, 0, 1), P(1, 0, 1), P(1, 1, 1), P(0, 1, 1)];
  const T = fit([topF, southF, eastF]);
  const shapes = [
    poly(topF.map(T), { fill: '#fff', stroke: INK, lw: 3 }),
    poly(southF.map(T), { fill: '#f5f5f5', stroke: INK, lw: 3 }),
    poly(eastF.map(T), { fill: '#fff', stroke: INK, lw: 3 }),
  ];
  putMark(shapes, topF.map(T), top);
  putMark(shapes, southF.map(T), front);
  putMark(shapes, eastF.map(T), right);
  return cell(shapes);
}

// ------------------------------------------------------------------
// 4. 多面体、截面、简单旋转体
// ------------------------------------------------------------------
const r3 = v => v.map(x => Math.round(x * 1000) / 1000);

function faceCycle(axis, val, max) {
  const others = [0, 1, 2].filter(x => x !== axis);
  return [[0, 0], [1, 0], [1, 1], [0, 1]].map(([p, q]) => {
    const v = [0, 0, 0];
    v[axis] = val;
    v[others[0]] = p * max[others[0]];
    v[others[1]] = q * max[others[1]];
    return v;
  });
}

export const boxPoly = (max = [1, 1, 1]) => ({
  faces: [0, 1, 2].flatMap(axis => [faceCycle(axis, 0, max), faceCycle(axis, max[axis], max)]),
});

// 竖直棱柱/棱锥：base = [[x, y], ...]，高沿 z
export function prismPoly(base, h) {
  const lo = base.map(([x, y]) => [x, y, 0]);
  const hi = base.map(([x, y]) => [x, y, h]);
  const faces = [[...lo].reverse(), hi];
  for (let t = 0; t < lo.length; t++) {
    const u = (t + 1) % lo.length;
    faces.push([lo[t], lo[u], hi[u], hi[t]]);
  }
  return { faces };
}
export function pyramidPoly(base, apex) {
  const lo = base.map(([x, y]) => [x, y, 0]);
  const faces = [[...lo].reverse()];
  const a = [apex[0], apex[1], apex[2]];
  for (let t = 0; t < lo.length; t++) {
    const u = (t + 1) % lo.length;
    faces.push([lo[t], lo[u], a]);
  }
  return { faces };
}
export const faceCount = poly => poly.faces.length;

// 平面 n·x = d 截多面体：求与各棱的交点，按极角排成截面多边形
export function sectionOf(poly, n, d) {
  const nd = r3(n), dd = Math.round(d * 1000) / 1000;
  const f = v => nd[0] * v[0] + nd[1] * v[1] + nd[2] * v[2] - dd;
  const pts = [];
  for (const face of poly.faces) {
    for (let t = 0; t < face.length; t++) {
      const a = face[t], b = face[(t + 1) % face.length];
      const fa = f(a), fb = f(b);
      if (fa * fb >= 0) continue;
      const p = fa === fb ? 0.5 : fa / (fa - fb);
      pts.push(r3([a[0] + p * (b[0] - a[0]), a[1] + p * (b[1] - a[1]), a[2] + p * (b[2] - a[2])]));
    }
  }
  const EPS = 2e-3; // same vertex reached from two edges can differ by ~1e-3 after rounding
  const uniq = [];
  for (const p of pts) if (!uniq.some(q => q.every((v, t) => Math.abs(v - p[t]) < EPS))) uniq.push(p);
  if (uniq.length < 3) return { pts: uniq, sides: uniq.length };
  const cen = [0, 1, 2].map(ax => uniq.reduce((s, p) => s + p[ax], 0) / uniq.length);
  const cross = (a2, b2) => [a2[1] * b2[2] - a2[2] * b2[1], a2[2] * b2[0] - a2[0] * b2[2], a2[0] * b2[1] - a2[1] * b2[0]];
  const u = r3([uniq[0][0] - cen[0], uniq[0][1] - cen[1], uniq[0][2] - cen[2]]);
  const wr = cross(nd, u), wl = Math.hypot(...wr);
  const wv = wl > 1e-9 ? r3(wr.map(x => x / wl)) : [0, 0, 1];
  const bv = cross(nd, wv);
  const ang = p => Math.atan2(p[0] * bv[0] + p[1] * bv[1] + p[2] * bv[2], p[0] * u[0] + p[1] * u[1] + p[2] * u[2]);
  let order = uniq
    .map((p, idx) => [idx, ang(r3([p[0] - cen[0], p[1] - cen[1], p[2] - cen[2]]))])
    .sort((x, y) => x[1] - y[1])
    .map(x => uniq[x[0]]);
  // merge collinear vertices (a vertex lying on the straight run between its two neighbours
  // does not add a real corner, so it must not inflate the side count)
  const dist = (a2, b2) => Math.hypot(a2[0] - b2[0], a2[1] - b2[1], a2[2] - b2[2]);
  for (let pass = 0; pass < order.length; pass++) {
    let removed = false;
    for (let i = 0; i < order.length; i++) {
      const prev = order[(i - 1 + order.length) % order.length];
      const cur = order[i];
      const next = order[(i + 1) % order.length];
      // perpendicular distance of cur from line prev-next
      const ab = [next[0] - prev[0], next[1] - prev[1], next[2] - prev[2]];
      const ac = [cur[0] - prev[0], cur[1] - prev[1], cur[2] - prev[2]];
      const cr = [ab[1] * ac[2] - ab[2] * ac[1], ab[2] * ac[0] - ab[0] * ac[2], ab[0] * ac[1] - ab[1] * ac[0]];
      const len = Math.hypot(...ab);
      const perp = len > 1e-9 ? Math.hypot(...cr) / len : Infinity;
      if (perp < EPS) {
        order.splice(i, 1);
        removed = true;
        break;
      }
    }
    if (!removed) break;
  }
  if (order.length < 3) return { pts: order, sides: order.length };
  return { pts: order, sides: order.length };
}

// 找一个能截出 wanted 条边的平面（固定种子，可复现）；找不到返回 null
export function findSection(poly, wanted, { tries = 60000, seed = 20261028, tol = 0.02 } = {}) {
  let s = seed;
  const rnd = () => ((s = (s * 1103515245 + 12345) & 0x7fffffff) / 0x7fffffff);
  const flat = poly.faces.flat();
  const lo = [0, 1, 2].map(ax => Math.min(...flat.map(v => v[ax])));
  const hi = [0, 1, 2].map(ax => Math.max(...flat.map(v => v[ax])));
  for (let t = 0; t < tries; t++) {
    const n = [rnd() - 0.5, rnd() - 0.5, rnd() - 0.5];
    if (n.every(x => Math.abs(x) < 1e-3)) continue;
    const span = n[0] * (hi[0] - lo[0]) + n[1] * (hi[1] - lo[1]) + n[2] * (hi[2] - lo[2]);
    const abs = Math.abs(span);
    if (abs < 1e-6) continue;
    const d = lo.reduce((a, v, ax) => a + n[ax] * v, 0) + abs * (tol + rnd() * (1 - 2 * tol));
    const sec = sectionOf(poly, n, d);
    if (sec.sides === wanted) return { n: r3(n), d: Math.round(d * 1000) / 1000, sides: sec.sides, pts: sec.pts };
  }
  return null;
}

// 正方体 + 画出的截面（平面用 (i 东, j 上, k 南) 坐标：n·[i,j,k] = d）
export function cutCubeCell(n, d, { a = 30, sectionFill = '#e6e6e6' } = {}) {
  const sec = sectionOf(boxPoly([1, 1, 1]), n, d);
  if (sec.sides < 3) throw new Error('该平面截不到正方体（边数 ' + sec.sides + '）');
  const P = isoP(a);
  const { faces } = isoFaces([[0, 0, 0]], { a });
  const secPts = sec.pts.map(([i, j, k]) => P(i, j, k));
  const T = fit([...faces.map(f => f.pts), secPts]);
  const shapes = faces.map(f => poly(f.pts.map(T), { fill: f.kind === 'south' ? '#f5f5f5' : '#fff', stroke: INK, lw: 3 }));
  shapes.push(poly(secPts.map(T), { fill: sectionFill, stroke: INK, lw: 3 }));
  return { cell: cell(shapes), sides: sec.sides, pts: sec.pts };
}

export function ngonCell(n, { r = 34, fill = '#fff', rot0 = -Math.PI / 2, cx = 50, cy = 52 } = {}) {
  const pts = [];
  for (let t = 0; t < n; t++) {
    const th = rot0 + (t * 2 * Math.PI) / n;
    pts.push([cx + r * Math.cos(th), cy + r * Math.sin(th)]);
  }
  return cell(poly(pts, { fill, stroke: INK, lw: 3 }));
}

// 竖放的棱柱（上底面 + 下底面 + 侧棱）；sectionAt = 0~1 的高度处画一道水平截面
export function prismCell(base2d, { r = 26, cy0 = 26, h = 46, sectionAt = null, squash = 0.5 } = {}) {
  const scale = pts => pts.map(([x, y]) => [50 + x * r, cy0 + y * r * squash]);
  const top = scale(base2d);
  const bot = top.map(p => [p[0], p[1] + h]);
  const shapes = [poly(bot, { fill: '#fff', stroke: INK, lw: 3 })];
  for (let t = 0; t < top.length; t++) {
    const u = (t + 1) % top.length;
    shapes.push(line([top[t], bot[t]], { lw: 3 }));
    shapes.push(line([top[t], top[u]], { lw: 3 }));
    shapes.push(line([bot[t], bot[u]], { lw: 3 }));
  }
  if (sectionAt !== null) shapes.push(poly(top.map(p => [p[0], p[1] + h * sectionAt]), { fill: '#e6e6e6', stroke: INK, lw: 3 }));
  shapes.unshift(poly(top, { fill: '#fff', stroke: INK, lw: 3 }));
  return cell(shapes);
}

// 三棱锥 / 四棱锥（底面画成平行四边形，顶点在上）
export function pyramidCell(sides = 3, { r = 30, cy = 66, h = 44, squash = 0.42, rot0 = -Math.PI / 2 } = {}) {
  const base = [];
  for (let t = 0; t < sides; t++) {
    const th = rot0 + (t * 2 * Math.PI) / sides + Math.PI / sides;
    base.push([50 + r * Math.cos(th), cy + r * Math.sin(th) * squash]);
  }
  const apex = [50, cy - h];
  const shapes = [poly(base, { fill: '#fff', stroke: INK, lw: 3 })];
  const back = base.reduce((m, p) => (p[1] < m[1] ? p : m), base[0]);
  for (const p of base) shapes.push(line([p, apex], { lw: 3, dashed: p === back ? false : false }));
  return cell(shapes);
}

// 圆柱 / 圆锥 / 圆台 / 球（底面用完整椭圆，避免圆用 arc 造成的溢出）
export function cylinderCell({ rx = 24, ry = 9, cy0 = 26, h = 46, axial = false } = {}) {
  const shapes = [
    ellipse(50, cy0 + h, rx, ry, { stroke: INK, lw: 3, fill: '#fff' }),
    line([[50 - rx, cy0], [50 - rx, cy0 + h]], { lw: 3 }),
    line([[50 + rx, cy0], [50 + rx, cy0 + h]], { lw: 3 }),
    ellipse(50, cy0, rx, ry, { stroke: INK, lw: 3, fill: '#fff' }),
  ];
  if (axial) shapes.push(poly([[50 - rx, cy0], [50 + rx, cy0], [50 + rx, cy0 + h], [50 - rx, cy0 + h]], { fill: '#e6e6e6', stroke: INK, lw: 3 }));
  return cell(shapes);
}

export function coneCell({ rx = 26, ry = 9, apex = 22, base = 74, section = false } = {}) {
  const shapes = [ellipse(50, base, rx, ry, { stroke: INK, lw: 3, fill: '#fff' })];
  if (section) shapes.push(poly([[50, apex], [50 - rx, base], [50 + rx, base]], { fill: '#e6e6e6', stroke: INK, lw: 3 }));
  shapes.push(
    line([[50 - rx, base], [50, apex]], { lw: 3 }),
    line([[50 + rx, base], [50, apex]], { lw: 3 }),
  );
  return cell(shapes);
}

export function frustumCell({ rx = 28, rx2 = 14, ry = 9, ry2 = 5, cy0 = 26, h = 46 } = {}) {
  return cell(
    ellipse(50, cy0 + h, rx, ry, { stroke: INK, lw: 3, fill: '#fff' }),
    line([[50 - rx2, cy0], [50 - rx, cy0 + h]], { lw: 3 }),
    line([[50 + rx2, cy0], [50 + rx, cy0 + h]], { lw: 3 }),
    ellipse(50, cy0, rx2, ry2, { stroke: INK, lw: 3, fill: '#fff' }),
  );
}

export const sphereCell = ({ r = 30 } = {}) => cell(
  circ(50, 52, r, { stroke: INK, lw: 3, fill: '#fff' }),
  ellipse(50, 52, r, r * 0.3, { stroke: INK, lw: 3, fill: 'none', dashed: '5 6' }),
);

// ------------------------------------------------------------------
// 5. 涂色 / 切割
// ------------------------------------------------------------------
export const paintCounts = n => ({ three: 8, two: 12 * (n - 2), one: 6 * (n - 2) ** 2, none: (n - 2) ** 3, total: n ** 3 });

// 第二种算法：逐格枚举 n×n×n 中每个小正方体被涂了几个面
export function paintEnumerate(n) {
  const c = { three: 0, two: 0, one: 0, none: 0 };
  const name = { 3: 'three', 2: 'two', 1: 'one', 0: 'none' };
  for (let i = 0; i < n; i++) {
    for (let j = 0; j < n; j++) {
      for (let k = 0; k < n; k++) {
        let painted = 0;
        for (const v of [i, j, k]) {
          if (v === 0) painted++;
          if (v === n - 1) painted++;
        }
        c[name[painted]]++;
      }
    }
  }
  return c;
}

// 等高柱体（n 段、横截面 colors 边形）：两端面涂色 → 2 个三面涂色，其余每段 1 个面
export function columnPaint(n, colors = 4) {
  if (n < 3) throw new Error('段数至少为 3');
  return { three: 2, one: (colors - 2) * (n - 2), total: colors * n };
}

export const numCell = v => cell(txt(50, 52, String(v), { size: 40 }));

export const cubeGrid = n => {
  const out = [];
  for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) for (let k = 0; k < n; k++) out.push([i, j, k]);
  return out;
};

// ------------------------------------------------------------------
// 6. 数值边界检查（局部 100 坐标里图元必须留在 4..96）
// ------------------------------------------------------------------
export function shapePoints(sh) {
  switch (sh.t) {
    case 'poly': case 'line': return sh.pts;
    case 'rect': return [[sh.x, sh.y], [sh.x + sh.w, sh.y + sh.h]];
    case 'circ': case 'dot': return [[sh.cx - sh.r, sh.cy - sh.r], [sh.cx + sh.r, sh.cy + sh.r]];
    case 'ellipse': return [[sh.cx - sh.rx, sh.cy - sh.ry], [sh.cx + sh.rx, sh.cy + sh.ry]];
    case 'arc': {
      const p = a => [sh.cx + sh.r * Math.cos((a * Math.PI) / 180), sh.cy + sh.r * Math.sin((a * Math.PI) / 180)];
      return Array.from({ length: 9 }, (_, t) => p(sh.a0 + ((sh.a1 - sh.a0) * t) / 8));
    }
    case 'txt': {
      const s = String(sh.s), w = s.length * (sh.size || 30) * 0.32, hh = (sh.size || 30) * 0.55;
      return [[sh.x - w, sh.y - hh], [sh.x + w, sh.y + hh]];
    }
    default: throw new Error('未知图元 ' + sh.t);
  }
}

function parseXf(xf) {
  const m = { a: 1, b: 0, c: 0, d: 1, e: 0, f: 0 };
  for (const [, name, raw] of [...xf.matchAll(/(rotate|translate|scale)\(([^)]*)\)/g)]) {
    const args = raw.split(/[\s,]+/).filter(s => s !== '').map(Number);
    let t;
    if (name === 'rotate') {
      const rad = (args[0] * Math.PI) / 180, cos = Math.cos(rad), sin = Math.sin(rad);
      const cx = args[1] ?? 0, cy = args[2] ?? 0;
      t = { a: cos, b: sin, c: -sin, d: cos, e: cx - cos * cx + sin * cy, f: cy - sin * cx - cos * cy };
    } else if (name === 'translate') t = { a: 1, b: 0, c: 0, d: 1, e: args[0], f: args[1] || 0 };
    else t = { a: args[0], b: 0, c: 0, d: args.length > 1 ? args[1] : args[0], e: 0, f: 0 };
    const [a, b, c, d, e, f] = [
      m.a * t.a + m.c * t.b, m.b * t.a + m.d * t.b,
      m.a * t.c + m.c * t.d, m.b * t.c + m.d * t.d,
      m.a * t.e + m.c * t.f + m.e, m.b * t.e + m.d * t.f + m.f,
    ];
    Object.assign(m, { a, b, c, d, e, f });
  }
  return m;
}

export function cellBounds(c) {
  const one = part => {
    const xf = part.xf ? parseXf(part.xf) : null;
    const ap = (x, y) => (xf ? [xf.a * x + xf.c * y + xf.e, xf.b * x + xf.d * y + xf.f] : [x, y]);
    return part.shapes.flatMap(sh => shapePoints(sh).map(([x, y]) => ap(x, y)));
  };
  const pts = (c.parts ? c.parts : [c]).flatMap(one);
  if (!pts.length) return { minX: 50, maxX: 50, minY: 50, maxY: 50, empty: true };
  return {
    minX: Math.min(...pts.map(p => p[0])), maxX: Math.max(...pts.map(p => p[0])),
    minY: Math.min(...pts.map(p => p[1])), maxY: Math.max(...pts.map(p => p[1])),
  };
}

export function boundsError(c, lo = 4, hi = 96) {
  const b = cellBounds(c);
  if (b.minX < lo || b.minY < lo || b.maxX > hi || b.maxY > hi) {
    return `图形超出 ${lo}..${hi}：x ${b.minX.toFixed(1)}..${b.maxX.toFixed(1)}, y ${b.minY.toFixed(1)}..${b.maxY.toFixed(1)}`;
  }
  return null;
}

export { cell, poly, line, rect, circ, ellipse, arc, txt };
