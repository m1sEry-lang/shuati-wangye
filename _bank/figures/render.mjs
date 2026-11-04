// 图形 DSL + SVG 渲染器（T06 专用）
// 所有图形在一个 100x100 的局部坐标系里描述，渲染时缩放到目标方框。

const INK = '#111';

export const poly = (pts, o = {}) => ({ t: 'poly', pts, ...o });
export const line = (pts, o = {}) => ({ t: 'line', pts, ...o });
export const circ = (cx, cy, r, o = {}) => ({ t: 'circ', cx, cy, r, ...o });
export const rect = (x, y, w, h, o = {}) => ({ t: 'rect', x, y, w, h, ...o });
export const txt = (x, y, s, o = {}) => ({ t: 'txt', x, y, s, ...o });
export const arc = (cx, cy, r, a0, a1, o = {}) => ({ t: 'arc', cx, cy, r, a0, a1, ...o });
export const dot = (cx, cy, r = 3.6) => ({ t: 'dot', cx, cy, r });
export const ellipse = (cx, cy, rx, ry, o = {}) => ({ t: 'ellipse', cx, cy, rx, ry, ...o });
export const path = (d, o = {}) => ({ t: 'path', d, ...o });
export const cell = (...shapes) => ({ shapes: shapes.flat() });

// 给一个 cell 再套一层变换：嵌套时必须把旧的 xf 一起保留，否则“先旋转再翻转”会丢掉了旋转。
function xform(c, xf) {
  if (c.parts) return { parts: c.parts.map(p => ({ ...p, xf: p.xf ? `${xf} ${p.xf}` : xf })) };
  if (c.xf) return { ...c, xf: `${xf} ${c.xf}` };
  return { ...c, xf };
}

export const rot = (c, deg, cx = 50, cy = 50) => xform(c, `rotate(${deg} ${cx} ${cy})`);
export const mirrorX = (c, cx = 50) => xform(c, `translate(${2 * cx} 0) scale(-1 1)`);
export const mirrorY = (c, cy = 50) => xform(c, `translate(0 ${2 * cy}) scale(1 -1)`);
export const shiftX = (c, dx) => xform(c, `translate(${dx} 0)`);
export const shift = (c, dx, dy) => xform(c, `translate(${dx} ${dy})`);
export const merge = (...cs) => ({ parts: cs.flat() });

export const labelCell = (s, o = {}) =>
  txt(50, 52, s, { size: Math.min(76, 100 / Math.max(1, [...String(s)].length) * 0.92), ...o });

const n = v => Math.round(v * 100) / 100;

function shapeSvg(s, lw) {
  const stroke = `stroke="${s.stroke || INK}" stroke-width="${n(s.lw || lw)}" fill="${s.fill || 'none'}" stroke-linecap="round" stroke-linejoin="round"${s.dashed ? ` stroke-dasharray="${s.dashed === true ? '6 6' : s.dashed}"` : ''}`;
  switch (s.t) {
    case 'poly':
      return `<polygon points="${s.pts.map(p => `${n(p[0])},${n(p[1])}`).join(' ')}" ${stroke}/>`;
    case 'line':
      return `<polyline points="${s.pts.map(p => `${n(p[0])},${n(p[1])}`).join(' ')}" ${stroke}/>`;
    case 'circ':
      return `<circle cx="${n(s.cx)}" cy="${n(s.cy)}" r="${n(s.r)}" ${stroke}/>`;
    case 'ellipse':
      return `<ellipse cx="${n(s.cx)}" cy="${n(s.cy)}" rx="${n(s.rx)}" ry="${n(s.ry)}" ${stroke}/>`;
    case 'rect':
      return `<rect x="${n(s.x)}" y="${n(s.y)}" width="${n(s.w)}" height="${n(s.h)}" ${stroke}/>`;
    case 'dot':
      return `<circle cx="${n(s.cx)}" cy="${n(s.cy)}" r="${n(s.r)}" fill="${s.fill || INK}" stroke="none"/>`;
    case 'txt': {
      const size = s.size || 30;
      return `<text x="${n(s.x)}" y="${n(s.y)}" font-family="sans-serif" font-size="${n(size)}" fill="${s.fill || INK}" text-anchor="middle" dominant-baseline="central">${String(s.s).replace(/&/g, '&amp;').replace(/</g, '&lt;')}</text>`;
    }
    case 'path':
      return `<path d="${s.d}" ${stroke}/>`;
    case 'arc': {
      const a0 = (s.a0 * Math.PI) / 180, a1 = (s.a1 * Math.PI) / 180;
      const p0 = [s.cx + s.r * Math.cos(a0), s.cy + s.r * Math.sin(a0)];
      const p1 = [s.cx + s.r * Math.cos(a1), s.cy + s.r * Math.sin(a1)];
      const large = Math.abs(s.a1 - s.a0) > 180 ? 1 : 0;
      const sweep = s.a1 > s.a0 ? 1 : 0;
      return `<path d="M ${n(p0[0])} ${n(p0[1])} A ${n(s.r)} ${n(s.r)} 0 ${large} ${sweep} ${n(p1[0])} ${n(p1[1])}" ${stroke}/>`;
    }
    default:
      throw new Error('unknown shape ' + s.t);
  }
}

// 图形指纹：把每个图元换算成局部坐标下的实际点位，用于检查“四个选项画出来是否真的不同”。
export function cellKey(c) {
  const one = part => {
    const m = part.xf ? parseXf(part.xf) : ID;
    return part.shapes.map(sh => JSON.stringify(sampled(sh, m))).sort();
  };
  return JSON.stringify((c.parts ? c.parts : [c]).flatMap(one));
}

const ID = { a: 1, b: 0, c: 0, d: 1, e: 0, f: 0 };
function sampled(sh, m) {
  const p = (x, y) => {
    const [u, v] = apply(m, [x, y]);
    return [round(u), round(v)];
  };
  const style = [sh.fill === INK ? 'K' : sh.fill ? 'W' : '-', sh.dashed ? 'D' : '-', sh.lw ? `L${sh.lw}` : '-'];
  const kind = t => [t, ...style];
  switch (sh.t) {
    case 'poly':
      return [...kind('poly'), ...canonPts(sh.pts.map(q => p(q[0], q[1])), true)];
    case 'rect':
      return [...kind('poly'), ...canonPts([[sh.x, sh.y], [sh.x + sh.w, sh.y], [sh.x + sh.w, sh.y + sh.h], [sh.x, sh.y + sh.h]].map(q => p(q[0], q[1])), true)];
    case 'line':
      return [...kind('line'), ...canonPts(sh.pts.map(q => p(q[0], q[1])), false)];
    case 'circ':
    case 'dot':
    case 'ellipse': {
      const rx = sh.t === 'ellipse' ? sh.rx : sh.r;
      const ry = sh.t === 'ellipse' ? sh.ry : sh.r;
      const pts = Array.from({ length: 16 }, (_, k) => {
        const th = (k * Math.PI) / 8;
        return p(sh.cx + rx * Math.cos(th), sh.cy + ry * Math.sin(th));
      });
      return [...kind(sh.t === 'dot' ? 'dot' : 'oval'), ...canonPts(pts, true)];
    }
    case 'arc': {
      const steps = 12;
      const pts = Array.from({ length: steps + 1 }, (_, k) => {
        const th = ((sh.a0 + ((sh.a1 - sh.a0) * k) / steps) * Math.PI) / 180;
        return p(sh.cx + sh.r * Math.cos(th), sh.cy + sh.r * Math.sin(th));
      });
      return [...kind('arc'), ...minSeq([pts, [...pts].reverse()])];
    }
    case 'path':
      return [...kind('path'), String(sh.d), m === ID ? '' : xfKey(m)];
    case 'txt': {
      const [x, y] = p(sh.x, sh.y);
      return ['txt', String(sh.s), x, y, m === ID ? '' : xfKey(m)];
    }
    default:
      throw new Error('cellKey 未知图元 ' + sh.t);
  }
}
const xfKey = m => [m.a, m.b, m.c, m.d, m.e, m.f].map(v => round(v)).join(',');

const round = v => Math.round(v * 10) / 10;
const pk = a => `${a[0]},${a[1]}`;
const seqKey = list => list.map(pk).join(';');
function minSeq(list) {
  let best = list[0], bk = seqKey(best);
  for (const s of list) { const k = seqKey(s); if (k < bk) { best = s; bk = k; } }
  return best;
}
// 同一条折线/多边形可能因变换而顶点顺序或方向不同，先归一成最小表示
function canonPts(pts, closed) {
  if (!closed) return minSeq([pts, [...pts].reverse()]);
  const ring = pts.length > 2 && pk(pts[0]) === pk(pts[pts.length - 1]) ? pts.slice(0, -1) : pts;
  const rots = [];
  for (const seq of [ring, [...ring].reverse()]) for (let k = 0; k < seq.length; k++) rots.push(seq.slice(k).concat(seq.slice(0, k)));
  return minSeq(rots);
}

function parseXf(xf) {
  const m = { a: 1, b: 0, c: 0, d: 1, e: 0, f: 0 };
  const calls = [...xf.matchAll(/(rotate|translate|scale|matrix)\(([^)]*)\)/g)];
  if (!calls.length) throw new Error('cellKey 无法解析变换 ' + xf);
  for (const [, name, raw] of calls) {
    const args = raw.split(/[\s,]+/).filter(s => s !== '').map(Number);
    let t;
    if (name === 'rotate') {
      const rad = (args[0] * Math.PI) / 180, cos = Math.cos(rad), sin = Math.sin(rad);
      const cx = args[1] ?? 0, cy = args[2] ?? 0;
      t = { a: cos, b: sin, c: -sin, d: cos, e: cx - cos * cx + sin * cy, f: cy - sin * cx - cos * cy };
    } else if (name === 'translate') {
      t = { a: 1, b: 0, c: 0, d: 1, e: args[0], f: args[1] || 0 };
    } else if (name === 'scale') {
      t = { a: args[0], b: 0, c: 0, d: args.length > 1 ? args[1] : args[0], e: 0, f: 0 };
    } else {
      t = { a: args[0], b: args[1], c: args[2], d: args[3], e: args[4], f: args[5] };
    }
    // SVG 语义：transform="A B" 表示先 B 后 A 作用于点，矩阵为 A·B，因此按文档顺序右乘。
    const [a, b, c, d, e, f] = [
      m.a * t.a + m.c * t.b,
      m.b * t.a + m.d * t.b,
      m.a * t.c + m.c * t.d,
      m.b * t.c + m.d * t.d,
      m.a * t.e + m.c * t.f + m.e,
      m.b * t.e + m.d * t.f + m.f,
    ];
    m.a = a; m.b = b; m.c = c; m.d = d; m.e = e; m.f = f;
  }
  return m;
}
const apply = (m, p) => [round(m.a * p[0] + m.c * p[1] + m.e), round(m.b * p[0] + m.d * p[1] + m.f)];

export function cellGroup(c, x, y, size) {
  const s = size / 100;
  const lw = 3 / s;
  const one = part => {
    const inner = part.shapes.map(sh => shapeSvg(sh, lw)).join('');
    return part.xf ? `<g transform="${part.xf}">${inner}</g>` : inner;
  };
  const inner = (c.parts ? c.parts : [c]).map(one).join('');
  return `<g transform="translate(${n(x)} ${n(y)}) scale(${n(s)})">${inner}</g>`;
}

export function svgDoc(w, h, body) {
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}">`
    + `<rect x="0" y="0" width="${w}" height="${h}" fill="#ffffff"/>${body}</svg>\n`;
}

// 题干：按 cols 列均分放格子；null=虚线空格，字符串=运算符/问号
export function stemSvg(items, { cols = 5, w = 400, h = 300, pad = 18, ratio = 0.82 } = {}) {
  const rows = Math.ceil(items.length / cols);
  const slotW = (w - pad * 2) / cols;
  const slotH = (h - pad * 2) / rows;
  const size = Math.min(slotW, slotH) * ratio;
  const parts = [];
  items.forEach((it, i) => {
    const r = Math.floor(i / cols), c = i % cols;
    const cx = pad + slotW * (c + 0.5), cy = pad + slotH * (r + 0.5);
    if (it == null) {
      parts.push(`<rect x="${n(cx - size / 2)}" y="${n(cy - size / 2)}" width="${n(size)}" height="${n(size)}" fill="none" stroke="#111" stroke-width="3" stroke-dasharray="9 7"/>`);
    } else if (typeof it === 'string') {
      parts.push(`<text x="${n(cx)}" y="${n(cy)}" font-family="sans-serif" font-size="${n(Math.min(size * 0.62, 54))}" fill="#111" text-anchor="middle" dominant-baseline="central">${it}</text>`);
    } else {
      parts.push(cellGroup(it, cx - size / 2, cy - size / 2, size));
    }
  });
  return svgDoc(w, h, parts.join(''));
}

export function optionSvg(c) {
  return svgDoc(160, 160, cellGroup(c, 20, 20, 120));
}

// ---------- 叠加题：3x3 格点上的线段集合 ----------
export const GP = [18, 50, 82];

export function segCell(tokens) {
  const shapes = [];
  for (const tk of tokens) {
    const [a, b] = tk.split('-');
    const [ai, aj] = a.split('').map(Number);
    const [bi, bj] = b.split('').map(Number);
    shapes.push(line([[GP[ai], GP[aj]], [GP[bi], GP[bj]]]));
  }
  return cell(shapes);
}

const sk = (a, b) => (a < b ? `${a}-${b}` : `${b}-${a}`);
export const S = (i, j, i2, j2) => sk(`${i}${j}`, `${i2}${j2}`);

export function setOp(a, b, op) {
  const A = new Set(a), B = new Set(b);
  if (op === 'or') return [...new Set([...A, ...B])];
  if (op === 'and') return [...A].filter(x => B.has(x));
  if (op === 'xor') return [...new Set([...A, ...B])].filter(x => !(A.has(x) && B.has(x)));
  throw new Error(op);
}

// ---------- 黑白块 ----------
export function blockCell(pattern, { gap = 4, pad = 14 } = {}) {
  const rows = pattern.length, cols = pattern[0].length;
  const s = (100 - pad * 2 - gap * (cols - 1)) / cols;
  const shapes = [];
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      const ch = pattern[r][c];
      if (ch === '.') continue;
      shapes.push(rect(pad + c * (s + gap), pad + r * (s + gap), s, s, { fill: ch === 'B' ? INK : '#fff' }));
    }
  }
  return cell(shapes);
}

// ---------- 立体：等轴测方块 ----------
export function isoScene(cubes, { a = 20 } = {}) {
  const ux = a * 0.866, uy = a * 0.5;
  const P = (i, j, k) => [(i - k) * ux, (i + k) * uy - j * a];
  const list = [...cubes].sort((p, q) => (p[0] + p[2]) - (q[0] + q[2]) || p[1] - q[1]);
  const shapes = [];
  for (const [i, j, k] of list) {
    const top = [P(i, j + 1, k), P(i + 1, j + 1, k), P(i + 1, j + 1, k + 1), P(i, j + 1, k + 1)];
    const left = [P(i + 1, j, k), P(i + 1, j + 1, k), P(i + 1, j + 1, k + 1), P(i + 1, j, k + 1)];
    const right = [P(i, j, k + 1), P(i + 1, j, k + 1), P(i + 1, j + 1, k + 1), P(i, j + 1, k + 1)];
    shapes.push(poly(top, { fill: '#fff' }), poly(left, { fill: '#f2f2f2' }), poly(right, { fill: '#fff' }));
  }
  return { shapes, ox: 50, oy: 74 };
}

// 把 isoScene 摆进 100x100 局部坐标
export function isoCell(cubes, opt = {}) {
  const { shapes, ox, oy } = isoScene(cubes, opt);
  const moved = shapes.map(s => ({ ...s, pts: s.pts.map(p => [p[0] + ox, p[1] + oy]) }));
  return cell(moved);
}

// 三视图/二维视图：present 用实心方块
export function viewCell(rows, { gap = 3, fill = INK } = {}) {
  const R = rows.length, C = Math.max(...rows.map(r => r.length));
  const s = Math.min((100 - 8 - gap * (C - 1)) / C, (100 - 8 - gap * (R - 1)) / R);
  const w = C * s + (C - 1) * gap, h = R * s + (R - 1) * gap;
  const x0 = (100 - w) / 2, y0 = (100 - h) / 2;
  const shapes = [];
  for (let r = 0; r < R; r++) {
    for (let c = 0; c < C; c++) {
      if (rows[r][c] !== '#') continue;
      shapes.push(rect(x0 + c * (s + gap), y0 + r * (s + gap), s, s, { fill }));
    }
  }
  return cell(shapes);
}

// 正方体展开图：cells = [{r,c,label}]
export function netCell(cells, { s = 26, gap = 0 } = {}) {
  const rs = cells.map(x => x.r), cs = cells.map(x => x.c);
  const r0 = Math.min(...rs), r1 = Math.max(...rs), c0 = Math.min(...cs), c1 = Math.max(...cs);
  const W = (c1 - c0 + 1) * s, H = (r1 - r0 + 1) * s;
  const x0 = (100 - W) / 2, y0 = (100 - H) / 2;
  const shapes = [];
  for (const { r, c, label } of cells) {
    const x = x0 + (c - c0) * (s + gap), y = y0 + (r - r0) * (s + gap);
    shapes.push(rect(x, y, s, s, { fill: '#fff' }));
    if (label) shapes.push(txt(x + s / 2, y + s / 2, label, { size: s * 0.62 }));
  }
  return cell(shapes);
}

// 立体选项常用：简单几何体
export function cubeNetIso(faces) {
  // faces: {top,left,right} 每个是要贴在面上的小标注（字符串）或 null
  const a = 26, ux = a * 0.866, uy = a * 0.5;
  const o = [50, 66];
  const P = (i, j, k) => [o[0] + (i - k) * ux, o[1] + (i + k) * uy - j * a];
  const hex = [P(0, 0, 0), P(1, 0, 0), P(1, 0, 1), P(0, 0, 1)];
  const top = [P(0, 1, 0), P(1, 1, 0), P(1, 1, 1), P(0, 1, 1)];
  const left = [P(1, 0, 0), P(1, 1, 0), P(1, 1, 1), P(1, 0, 1)];
  const right = [P(0, 0, 1), P(1, 0, 1), P(1, 1, 1), P(0, 1, 1)];
  const shapes = [poly(hex, { fill: '#fff' }), poly(top, { fill: '#fff' }), poly(left, { fill: '#f2f2f2' }), poly(right, { fill: '#fff' })];
  const mid = ps => [ps.reduce((s, p) => s + p[0], 0) / ps.length, ps.reduce((s, p) => s + p[1], 0) / ps.length];
  const put = (ps, label) => { if (label) { const m = mid(ps); shapes.push(txt(m[0], m[1], label, { size: 17 })); } };
  put(top, faces.top); put(left, faces.left); put(right, faces.right);
  return cell(shapes);
}
