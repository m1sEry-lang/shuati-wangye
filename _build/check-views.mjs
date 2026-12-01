/* _build/check-views.mjs — 在 Node 里用最小 DOM 桩跑一遍所有视图的 render，
 * 用来抓"打开某个页面就白屏/报错"这类运行时问题。
 *
 * 用法：node _build/check-views.mjs
 * 局限：桩只实现到 render 需要的程度，交互（点击/滚动/动画）覆盖不到。
 */
import fs from 'node:fs';
import vm from 'node:vm';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const read = (p) => fs.readFileSync(path.join(root, p), 'utf8');

/* ---------- 最小 DOM ---------- */
function makeEl(tag) {
  const n = {
    tagName: (tag || 'div').toUpperCase(),
    nodeType: 1,
    children: [],
    className: '',
    parentNode: null,
    style: { cssText: '', setProperty() {}, removeProperty() {} },
    dataset: {},
    attrs: {},
    handlers: {},
    classList: {
      s: new Set(),
      add(...x) { x.forEach((v) => n.classList.s.add(v)); },
      remove(...x) { x.forEach((v) => n.classList.s.delete(v)); },
      toggle(x, k) {
        const has = n.classList.s.has(x);
        const on = k === undefined ? !has : !!k;
        on ? n.classList.s.add(x) : n.classList.s.delete(x);
        return on;
      },
      contains(x) { return n.classList.s.has(x); }
    },
    setAttribute(k, v) { n.attrs[k] = v; },
    getAttribute(k) { return n.attrs[k] === undefined ? null : n.attrs[k]; },
    removeAttribute(k) { delete n.attrs[k]; },
    hasAttribute(k) { return k in n.attrs; },
    addEventListener(t, f) { (n.handlers[t] = n.handlers[t] || []).push(f); },
    removeEventListener() {},
    dispatchEvent() { return true; },
    appendChild(c) {
      if (c.parentNode) c.parentNode.removeChild(c);
      n.children.push(c); c.parentNode = n; return c;
    },
    append(...cs) { cs.forEach((c) => n.appendChild(typeof c === 'string' ? { nodeType: 3, textContent: c } : c)); },
    insertBefore(c, ref) {
      if (c.parentNode) c.parentNode.removeChild(c);
      const i = ref ? n.children.indexOf(ref) : -1;
      i < 0 ? n.children.push(c) : n.children.splice(i, 0, c);
      c.parentNode = n; return c;
    },
    removeChild(c) { n.children = n.children.filter((x) => x !== c); c.parentNode = null; return c; },
    remove() { if (n.parentNode) n.parentNode.removeChild(n); },
    cloneNode() { return makeEl(tag); },
    querySelector() { return makeEl('div'); },
    querySelectorAll() { return []; },
    closest() { return null; },
    contains() { return false; },
    focus() {}, blur() {}, scrollIntoView() {}, click() {},
    getBoundingClientRect() { return { top: 0, left: 0, right: 0, bottom: 0, width: 320, height: 100 }; },
    get firstChild() { return n.children[0] || null; },
    get lastChild() { return n.children[n.children.length - 1] || null; },
    get nextSibling() {
      const p = n.parentNode; if (!p) return null;
      const i = p.children.indexOf(n); return p.children[i + 1] || null;
    },
    get innerHTML() { return ''; },
    set innerHTML(v) { if (v === '') { n.children.forEach((c) => (c.parentNode = null)); n.children = []; } },
    get textContent() {
      if (n.nodeType === 3) return n._t || '';
      return n.children.map((c) => c.textContent).join('');
    },
    set textContent(v) { n.children.forEach((c) => (c.parentNode = null)); n.children = []; n._t = String(v); },
    value: '', checked: false, disabled: false, hidden: false,
    offsetWidth: 320, offsetHeight: 100, scrollTop: 0, scrollHeight: 400,
    clientWidth: 320, clientHeight: 600
  };
  if (n.tagName === 'INPUT' || n.tagName === 'TEXTAREA') n.value = '';
  return n;
}

const body = makeEl('body');
const docEl = makeEl('html');
const roots = {};

function makeCtx() {
  const ctx = {
    console,
    document: {
      createElement: makeEl,
      createTextNode: (t) => ({ nodeType: 3, textContent: String(t) }),
      createDocumentFragment: () => makeEl('div'),
      getElementById: (id) => (roots[id] = roots[id] || makeEl('div')),
      querySelector: () => makeEl('div'),
      querySelectorAll: () => [],
      addEventListener() {}, removeEventListener() {},
      body, documentElement: docEl, head: makeEl('head'),
      contains: () => false,
      hidden: false, visibilityState: 'visible'
    },
    localStorage: (() => {
      const s = {};
      return {
        getItem: (k) => (k in s ? s[k] : null),
        setItem: (k, v) => { s[k] = String(v); },
        removeItem: (k) => { delete s[k]; },
        key: (i) => Object.keys(s)[i] || null,
        get length() { return Object.keys(s).length; }
      };
    })(),
    location: { href: 'https://x/', hash: '', search: '?sharecode=X', protocol: 'https:', hostname: 'x', pathname: '/' },
    navigator: { userAgent: 'node', serviceWorker: undefined, onLine: true },
    history: { pushState() {}, replaceState() {}, back() {} },
    matchMedia: () => ({ matches: false, addEventListener() {}, addListener() {} }),
    innerWidth: 390, innerHeight: 844, scrollTo() {}, scrollBy() {},
    devicePixelRatio: 1,
    getComputedStyle: () => ({ getPropertyValue: () => '', width: '320px', height: '100px' }),
    setTimeout: (f) => { return 1; },
    clearTimeout() {}, setInterval: () => 1, clearInterval() {},
    requestAnimationFrame: (f) => { try { f(0); } catch (e) {} return 1; },
    cancelAnimationFrame() {},
    fetch: () => Promise.reject(new Error('no network in check')),
    AbortController: function () { this.abort = () => {}; this.signal = {}; },
    FileReader: function () { this.readAsText = () => {}; },
    Blob: function () {}, URL: { createObjectURL: () => 'blob:x', revokeObjectURL() {} },
    alert() {}, confirm: () => false, prompt: () => null,
    addEventListener() {}, removeEventListener() {}, dispatchEvent() { return true; },
    Date, Math, JSON, Set, Map, WeakMap, Object, Array, String, Number,
    Boolean, Promise, RegExp, Error, isNaN, parseInt, parseFloat,
    encodeURIComponent, decodeURIComponent, btoa: (s) => String(s), atob: (s) => String(s)
  };
  ctx.window = ctx;
  ctx.globalThis = ctx;
  ctx.self = ctx;
  return ctx;
}

/* ---------- 加载 ---------- */
const dataFiles = ['exam1', 'exam2', 'exam4', 'exam5'].map((n) => `app/src/data/${n}-data.js`);
const others = ['app/src/data/kp-data.js', 'app/src/data/kp-teach.js', 'app/src/data/teach-steps.js'];
const coreFiles = ['app/src/js/store.js', 'app/src/js/data.js', 'app/src/js/plan.js', 'app/src/js/app.js'];
const viewFiles = fs.readdirSync(path.join(root, 'app/src/js/views'))
  .filter((f) => f.endsWith('.js')).map((f) => `app/src/js/views/${f}`);

const ctx = makeCtx();
vm.createContext(ctx);

function load(rel) {
  try {
    vm.runInContext(read(rel), ctx, { filename: rel });
    return null;
  } catch (e) {
    return e;
  }
}

for (const f of [...dataFiles, ...others, ...coreFiles]) {
  const err = load(f);
  if (err) console.log('加载失败 ' + f + ' → ' + err.message);
}

const registered = {};
/* 拦截 registerView 以便枚举 */
const AppRef = ctx.App;
if (AppRef && AppRef.registerView) {
  const orig = AppRef.registerView;
  AppRef.registerView = function (name, opts) { registered[name] = opts; return orig.call(AppRef, name, opts); };
}

const viewErrors = [];
for (const f of viewFiles) {
  const err = load(f);
  if (err) viewErrors.push([f, null, err.message]);
}

/* ---------- 逐个 render ---------- */
const VIEWS = Object.keys(registered);
console.log('\n已注册视图：' + VIEWS.join(', '));

const results = [];
for (const name of VIEWS) {
  const v = registered[name];
  if (!v || typeof v.render !== 'function') { results.push([name, 'SKIP', '无 render']); continue; }
  const rootEl = makeEl('div');
  try {
    const r = v.render(rootEl, {}, { name, params: {} });
    if (r && typeof r.then === 'function') { results.push([name, 'ASYNC', '返回 Promise']); }
    else results.push([name, 'OK', '节点 ' + rootEl.children.length]);
  } catch (e) {
    results.push([name, 'FAIL', e.message]);
  }
}

for (const [n, st, msg] of results) {
  const mark = st === 'OK' ? '✓' : (st === 'FAIL' ? '✗' : '·');
  console.log(`  ${mark} ${n.padEnd(12)} ${st}  ${msg}`);
}

if (viewErrors.length) {
  console.log('\n视图文件加载失败：');
  viewErrors.forEach(([f, , m]) => console.log('  ✗ ' + f + ' → ' + m));
}

const fail = results.filter((r) => r[1] === 'FAIL').length + viewErrors.length;
console.log('\n合计：' + results.length + ' 个视图，失败 ' + fail + ' 个');
process.exit(fail ? 1 : 0);
