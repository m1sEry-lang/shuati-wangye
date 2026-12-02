/* _build/check-records.mjs — 历史记录页渲染检查（DOM 桩）
 *
 * 为什么要有：2026-12-02 用户反馈「历史记录里的解析部分没有图，上一题/下一题的
 * 按钮也没了」。根因是交卷存记录时字段白名单只留了题干/选项/答案/解析，
 * images / option_images / material 全被丢掉。
 *
 * 这个脚本用最小 DOM 桩跑一遍 exam-records.html：
 *   造一条老格式记录（没有图片字段）→ 点「查看详情」
 *   → 断言能从 exam-pool.js 按 id 补出图、材料，并且每题都有翻页按钮。
 *
 * 用法：node _build/check-records.mjs
 */
import fs from 'node:fs';
import vm from 'node:vm';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const read = (p) => fs.readFileSync(path.join(root, p), 'utf8');

let idSeq = 0;
function makeEl(tag) {
  const n = {
    _id: ++idSeq,
    tagName: (tag || 'div').toUpperCase(),
    nodeType: 1,
    children: [],
    parentNode: null,
    style: {},
    dataset: {},
    attrs: {},
    handlers: {},
    classList: {
      s: new Set(),
      add(...x) { x.forEach((v) => n.classList.s.add(v)); n.className = [...n.classList.s].join(' '); },
      remove(...x) { x.forEach((v) => n.classList.s.delete(v)); n.className = [...n.classList.s].join(' '); },
      toggle(x, k) {
        const has = n.classList.s.has(x);
        const on = k === undefined ? !has : !!k;
        on ? n.classList.s.add(x) : n.classList.s.delete(x);
        n.className = [...n.classList.s].join(' ');
        return on;
      },
      contains(x) { return n.classList.s.has(x); }
    },
    setAttribute(k, v) { n.attrs[k] = v; if (k === 'class') { n.className = v; n.classList.s = new Set(String(v).split(/\s+/).filter(Boolean)); } },
    getAttribute(k) { return n.attrs[k] === undefined ? null : n.attrs[k]; },
    removeAttribute(k) { delete n.attrs[k]; },
    hasAttribute(k) { return k in n.attrs; },
    addEventListener() {},
    removeEventListener() {},
    appendChild(c) {
      if (c.parentNode) c.parentNode.removeChild(c);
      n.children.push(c); c.parentNode = n; return c;
    },
    insertBefore(c, ref) {
      if (c.parentNode) c.parentNode.removeChild(c);
      const i = ref ? n.children.indexOf(ref) : -1;
      i < 0 ? n.children.push(c) : n.children.splice(i, 0, c);
      c.parentNode = n; return c;
    },
    removeChild(c) { n.children = n.children.filter((x) => x !== c); c.parentNode = null; return c; },
    remove() { if (n.parentNode) n.parentNode.removeChild(n); },
    querySelector(sel) { const r = qsa(n, sel); return r[0] || null; },
    querySelectorAll(sel) { return qsa(n, sel); },
    scrollIntoView() {},
    onClick(f) { n.handlers.click = f; }
  };
  let cls = '';
  Object.defineProperty(n, 'className', {
    get() { return cls; },
    set(v) { cls = String(v || ''); n.classList.s = new Set(cls.split(/\s+/).filter(Boolean)); }
  });
  return n;
}
// 只在顶层 addEventListener 里记录 click，供测试触发
function attach(n) {
  const orig = n.addEventListener;
  n.addEventListener = function (t, f) { (n.handlers[t] = n.handlers[t] || []).push(f); };
  return n;
}

function parseSimple(sel) {
  const m = /^([a-zA-Z]*)((?:\.[\w-]+)*)((?:\[[^\]]+\])*)$/.exec(sel.trim());
  if (!m) return { tag: '', cls: [], attrs: [] };
  const cls = (m[2].match(/\.[\w-]+/g) || []).map((x) => x.slice(1));
  const attrs = (m[3].match(/\[([^\]]+)\]/g) || []).map((x) => {
    const body = x.slice(1, -1);
    const eq = body.indexOf('=');
    if (eq < 0) return { k: body, v: null };
    return { k: body.slice(0, eq), v: body.slice(eq + 1).replace(/^["']|["']$/g, '') };
  });
  return { tag: m[1].toUpperCase(), cls, attrs };
}
function match(n, s) {
  if (n.nodeType !== 1) return false;
  if (s.tag && n.tagName !== s.tag) return false;
  for (const c of s.cls) if (!n.classList.s.has(c)) return false;
  for (const a of s.attrs) {
    const v = n.attrs[a.k];
    if (v === undefined) return false;
    if (a.v !== null && String(v) !== a.v) return false;
  }
  return true;
}
function qsa(rootEl, sel) {
  const parts = sel.trim().split(/\s+/).map(parseSimple);
  const last = parts[parts.length - 1];
  const out = [];
  (function walk(n) {
    for (const c of n.children || []) {
      if (c.nodeType === 1) {
        if (match(c, last)) {
          if (parts.length === 1) out.push(c);
          else {
            let ok = true, cur = c.parentNode, pi = parts.length - 2;
            while (pi >= 0) {
              if (!cur || !match(cur, parts[pi])) { ok = false; break; }
              pi--;
            }
            if (ok) out.push(c);
          }
        }
        walk(c);
      }
    }
  })(rootEl);
  return out;
}

const body = makeEl('body');
const head = makeEl('head');
const rootEl = makeEl('html');
rootEl.appendChild(head); rootEl.appendChild(body);

const byId = {};
const doc = {
  documentElement: rootEl,
  body,
  createElement: (t) => makeEl(t),
  createTextNode: (t) => ({ nodeType: 3, textContent: String(t), children: [], parentNode: null }),
  getElementById: (id) => byId[id] || null,
  querySelector: (s) => qsa(body, s)[0] || null,
  querySelectorAll: (s) => qsa(body, s),
  head
};

const list = makeEl('div'); list.setAttribute('id', 'list'); body.appendChild(list);
byId.list = list;
const backBtn = makeEl('button'); body.appendChild(backBtn);

/* 三条老格式记录：
   exam4-834 有题干图 / exam4-814 有材料 / exam4-809 解析是 400 字截断版 */
const recs = [{
  at: Date.now(), score: 2, total: 6,
  detail: [
    { id: 'exam4-834', stem: '（老记录，无图字段）', options: ['A', 'B', 'C', 'D'], answer: 'A', explanation: '解析文字', type: 'single', kp_name: '', mine: 'A' },
    { id: 'exam4-814', stem: '如果饮料类排在第1排，则以下哪项是可能的？', options: ['甲', '乙', '丙', '丁'], answer: 'A', explanation: '解析文字', type: 'single', kp_name: '', mine: null },
    { id: 'exam4-809', stem: '下列哪项是不可能的？', options: ['甲', '乙', '丙', '丁'], answer: 'A 人事和宣传由王分管', explanation: '旧'.repeat(400), type: 'single', kp_name: '', mine: 'B' }
  ]
}];
const store = { 'railway.miniExam.records': JSON.stringify(recs), 'railway.ui.fs': 'sm' };

const win = {
  document: doc,
  localStorage: { getItem: (k) => (k in store ? store[k] : null), setItem: (k, v) => { store[k] = v; }, removeItem: (k) => { delete store[k]; } },
  console,
  setTimeout, clearTimeout,
  Promise,
  location: { href: '' },
  Date, JSON, Math, String, Number, Array, Object, RegExp
};
win.window = win;
win.globalThis = win;

// 脚本注入：拦截 createElement('script')，读文件执行后触发 onload
const origCreate = doc.createElement;
doc.createElement = (t) => {
  const el = origCreate(t);
  if (String(t).toLowerCase() === 'script') {
    const origAppend = el.appendChild ? null : null;
    // 由 body.appendChild 负责加载
  }
  return el;
};
const origBodyAppend = body.appendChild.bind(body);
body.appendChild = (c) => {
  const r = origBodyAppend(c);
  if (c && c.tagName === 'SCRIPT' && c.src) {
    const file = path.join(root, 'app/src', c.src);
    try {
      vm.runInContext(fs.readFileSync(file, 'utf8'), ctx, { filename: file });
      if (c.onload) c.onload();
    } catch (e) {
      console.log('   !! 脚本加载失败 ' + c.src + ': ' + e.message);
      if (c.onerror) c.onerror();
    }
  }
  return r;
};

const ctx = vm.createContext(win);
const html = read('app/src/exam-records.html');
const script = [...html.matchAll(/<script(?![^>]*src=)[^>]*>([\s\S]*?)<\/script>/g)].map((m) => m[1]);
vm.runInContext(script.join('\n;\n'), ctx, { filename: 'exam-records.html' });

/* 点"查看详情" */
const detailBtns = qsa(body, 'button').filter((b) => b.textContent === '查看详情');
console.log('记录条目按钮数:', detailBtns.length);
if (!detailBtns.length) { console.log('FAIL 没有渲染出记录'); process.exit(1); }
detailBtns[0].onclick();

setTimeout(() => {
  const imgs = qsa(body, 'img');
  const mtls = qsa(body, '.mtl');
  const navs = qsa(body, '.navb');
  const navButtons = qsa(body, '.navb button');
  console.log('题干/材料图 <img>:', imgs.length, imgs.map((i) => i.src).join(', ') || '（无）');
  console.log('材料块 .mtl:', mtls.length, mtls.length ? mtls[0].children.map((c) => (c.textContent || '').slice(0, 40)).join(' | ') : '');
  console.log('翻页容器 .navb:', navs.length, '按钮:', navButtons.length);
  /* 解析补全：记录里存的是 400 字截断版（'旧'×400），点开详情后应换成题池的完整版 */
  const exps = qsa(body, '.exp');
  const longest = exps.reduce((m, e) => Math.max(m, (e.textContent || '').length), 0);
  console.log('解析 .exp 条数:', exps.length, '最长一条:', longest, '字');
  const okImg = imgs.length > 0;
  const okMtl = mtls.length > 0;
  const okNav = navs.length === 3 && navButtons.length === 6;
  const okExp = longest > 500;
  console.log('\n结果：图 ' + (okImg ? 'OK' : 'FAIL') + ' / 材料 ' + (okMtl ? 'OK' : 'FAIL')
    + ' / 翻页 ' + (okNav ? 'OK' : 'FAIL') + ' / 解析补全 ' + (okExp ? 'OK' : 'FAIL'));
  process.exit(okImg && okMtl && okNav && okExp ? 0 : 1);
}, 300);
