// 平面图形计数引擎（T06 数量规律专用）
// 把「线段 + 整圆」看成一张平面图：先求所有交点，再用欧拉公式 F = E - V + C 算封闭区域数。
// 出题时数量由这里算出来并写进解析，图和数字不可能对不上。
import { cell, line, circ } from './render.mjs';

const EPS = 1e-7;
const rd = v => Math.round(v * 1e3) / 1e3;
const TOL = 1e-4; // 交点离端点多近就算“接在端点上”（避免浮点毛刺）
const TWO = Math.PI * 2;

function segSeg(p, r, q, s) {
  const dx = r[0] - p[0], dy = r[1] - p[1], ex = s[0] - q[0], ey = s[1] - q[1];
  const den = dx * ey - dy * ex;
  if (Math.abs(den) < EPS) return null;
  const t = ((q[0] - p[0]) * ey - (q[1] - p[1]) * ex) / den;
  const u = ((q[0] - p[0]) * dy - (q[1] - p[1]) * dx) / den;
  if (t < -TOL || t > 1 + TOL || u < -TOL || u > 1 + TOL) return null;
  return { x: p[0] + t * dx, y: p[1] + t * dy, t1: clamp(t), t2: clamp(u) };
}
function segCirc(p, r, c, rad) {
  const dx = r[0] - p[0], dy = r[1] - p[1];
  const fx = p[0] - c[0], fy = p[1] - c[1];
  const A = dx * dx + dy * dy;
  if (A < EPS) return [];
  const B = 2 * (fx * dx + fy * dy);
  const C = fx * fx + fy * fy - rad * rad;
  const disc = B * B - 4 * A * C;
  if (disc < -EPS) return [];
  const sq = Math.sqrt(Math.max(0, disc));
  const out = [];
  for (const t of [(-B - sq) / (2 * A), (-B + sq) / (2 * A)]) {
    if (t < -TOL || t > 1 + TOL) continue;
    const tc = clamp(t);
    const x = p[0] + tc * dx, y = p[1] + tc * dy;
    out.push({ x, y, t: tc, ang: Math.atan2(y - c[1], x - c[0]) });
  }
  return out;
}
function circCirc(a, ra, b, rb) {
  const dx = b[0] - a[0], dy = b[1] - a[1];
  const d = Math.hypot(dx, dy);
  if (d < EPS || d > ra + rb + EPS || d + Math.min(ra, rb) < Math.max(ra, rb) - EPS) return [];
  const aa = (ra * ra - rb * rb + d * d) / (2 * d);
  const hh = Math.sqrt(Math.max(0, ra * ra - aa * aa));
  const mx = a[0] + aa * dx / d, my = a[1] + aa * dy / d;
  const ox = -dy / d * hh, oy = dx / d * hh;
  const pts = [{ x: mx + ox, y: my + oy }];
  if (hh > EPS) pts.push({ x: mx - ox, y: my - oy });
  return pts;
}
const clamp = t => Math.min(1, Math.max(0, t));
const norm = a => ((a % TWO) + TWO) % TWO;
const inSec = t => t > TOL && t < 1 - TOL;

export function planar(segs = [], circles = []) {
  const SNAP = 0.05; // 距离小于此值的点视为同一个交点，避免手写坐标的浮点毛刺
  const verts = new Map();
  const parent = new Map();
  const add = (x, y) => {
    for (const [k, v] of verts) if (Math.hypot(v.x - x, v.y - y) < SNAP) return k;
    const k = `${rd(x)},${rd(y)}`;
    verts.set(k, { x, y, prims: new Set(), cross: false });
    parent.set(k, k);
    return k;
  };
  const find = a => { while (parent.get(a) !== a) a = parent.get(a); return a; };
  const union = (a, b) => { a = find(a); b = find(b); if (a !== b) parent.set(b, a); };
  const link = list => { for (let i = 1; i < list.length; i++) union(list[0], list[i]); };

  const prim = [];
  for (const s of segs) prim.push({ kind: 'seg', p: [s[0], s[1]], q: [s[2], s[3]], pts: [] });
  for (const c of circles) prim.push({ kind: 'circ', c: [c[0], c[1]], r: c[2], pts: [] });

  const mark = (idx, k) => verts.get(k).prims.add(idx);

  for (let i = 0; i < prim.length; i++) {
    for (let j = i + 1; j < prim.length; j++) {
      const A = prim[i], B = prim[j];
      let hits = [];
      if (A.kind === 'seg' && B.kind === 'seg') {
        const h = segSeg(A.p, A.q, B.p, B.q);
        if (h) hits = [{ x: h.x, y: h.y, a: h.t1, b: h.t2, deep: inSec(h.t1) && inSec(h.t2) }];
      } else if (A.kind === 'seg' && B.kind === 'circ') {
        hits = segCirc(A.p, A.q, B.c, B.r).map(h => ({ x: h.x, y: h.y, a: h.t, angB: h.ang, deep: inSec(h.t) }));
      } else if (A.kind === 'circ' && B.kind === 'seg') {
        hits = segCirc(B.p, B.q, A.c, A.r).map(h => ({ x: h.x, y: h.y, angA: h.ang, b: h.t, deep: inSec(h.t) }));
      } else {
        hits = circCirc(A.c, A.r, B.c, B.r).map(h => ({ x: h.x, y: h.y, deep: true }));
      }
      for (const h of hits) {
        const k = add(h.x, h.y);
        if (A.kind === 'seg') A.pts.push({ t: h.a, k }); else A.pts.push({ t: angOf(A, h, 'angA'), k });
        if (B.kind === 'seg') B.pts.push({ t: h.b, k }); else B.pts.push({ t: angOf(B, h, 'angB'), k });
        mark(i, k); mark(j, k);
        if (h.deep) verts.get(k).cross = true;
      }
    }
  }
  function angOf(pr, h, field) {
    if (h[field] !== undefined) return norm(h[field]);
    return norm(Math.atan2(h.y - pr.c[1], h.x - pr.c[0]));
  }

  let E = 0;
  const soloPts = [];
  for (const pr of prim) {
    if (pr.kind === 'seg') {
      const ka = add(pr.p[0], pr.p[1]), kb = add(pr.q[0], pr.q[1]);
      mark(prim.indexOf(pr), ka); mark(prim.indexOf(pr), kb);
      const inner = uniq(pr.pts.filter(o => inSec(o.t)));
      E += inner.length + 1;
      link([ka, kb, ...inner.map(o => o.k)]);
    } else {
      const on = uniq(pr.pts);
      if (!on.length) {
        const k = add(pr.c[0] + pr.r, pr.c[1]);
        mark(prim.indexOf(pr), k);
        E += 1; soloPts.push(k);
      } else {
        E += on.length;
        link(on.map(o => o.k));
      }
    }
  }
  function uniq(arr) {
    const m = new Map();
    for (const o of arr) if (!m.has(o.k)) m.set(o.k, o);
    return [...m.values()].sort((a, b) => a.t - b.t);
  }

  let nodes = 0, crossings = 0;
  for (const v of verts.values()) {
    if (v.prims.size >= 2) nodes++;
    if (v.cross) crossings++;
  }
  const roots = new Set([...verts.keys()].map(find));
  const V = verts.size, C = roots.size;
  return { V, E, C, faces: E - V + C, nodes, crossings, verts: [...verts.values()] };
}

// 角的个数：在每个点上，从该点出发的每两条射线组成一个大于 0°、小于 180° 的角。
// 端点、十字交点、丁字交点都算：丁字点上有一条线穿过，产生 2 条反向射线 + 1 条端点射线，
// 反向那一对是平角不数，所以丁字点贡献 2 个角。
export function angleCount(segs) {
  const SNAP = 0.05;
  const pts = [];
  const at = (x, y) => {
    let p = pts.find(q => Math.hypot(q.x - x, q.y - y) < SNAP);
    if (!p) { p = { x, y, rays: [] }; pts.push(p); }
    return p;
  };
  for (const s of segs) { at(s[0], s[1]); at(s[2], s[3]); }
  for (let i = 0; i < segs.length; i++) {
    for (let j = i + 1; j < segs.length; j++) {
      const h = segSeg([segs[i][0], segs[i][1]], [segs[i][2], segs[i][3]], [segs[j][0], segs[j][1]], [segs[j][2], segs[j][3]]);
      if (h) at(h.x, h.y);
    }
  }
  for (const s of segs) {
    const [x1, y1, x2, y2] = s;
    const dx = x2 - x1, dy = y2 - y1, len2 = dx * dx + dy * dy;
    const th = Math.atan2(dy, dx);
    for (const p of pts) {
      const t = ((p.x - x1) * dx + (p.y - y1) * dy) / len2;
      if (t < -0.001 || t > 1.001) continue;
      const px = x1 + t * dx, py = y1 + t * dy;
      if (Math.hypot(p.x - px, p.y - py) > SNAP) continue;
      if (t < 0.001 || t > 0.999) p.rays.push(t < 0.001 ? th : th + Math.PI);
      else p.rays.push(th, th + Math.PI);
    }
  }
  let n = 0;
  for (const p of pts) {
    const r = p.rays.map(a => norm(a));
    for (let i = 0; i < r.length; i++) for (let j = i + 1; j < r.length; j++) {
      let d = Math.abs(r[i] - r[j]);
      if (d > Math.PI) d = TWO - d;
      if (d > 1e-6 && d < Math.PI - 1e-6) n++;
    }
  }
  return n;
}
export function fig(segs = [], circles = []) {
  const st = planar(segs, circles);
  const shapes = [];
  for (const s of segs) shapes.push(line([[s[0], s[1]], [s[2], s[3]]]));
  for (const c of circles) shapes.push(circ(c[0], c[1], c[2]));
  return { ...st, angles: angleCount(segs), strokes: segs.length + circles.length, cell: cell(...shapes) };
}

// 数量想定不符就让构建失败
export function must(f, want, label = '') {
  for (const [k, v] of Object.entries(want)) {
    if (f[k] !== v) throw new Error(`${label}数量校验失败：${k} 实际 ${f[k]}，想定 ${v}`);
  }
  return f;
}
