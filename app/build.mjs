/* build.mjs — C0：把 app/src 构建为 app/dist，并生成 service worker 预缓存清单
 * 用法：node app/build.mjs
 * 约束：dist 只含 src 的静态产物，绝不包含 functions/ scripts/ tests/ db/ schema*.sql 或任何密钥。
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.dirname(fileURLToPath(import.meta.url));
const SRC = path.join(ROOT, 'src');
const DIST = path.join(ROOT, process.env.DIST_DIR || 'dist');

const FORBIDDEN_DIRS = ['functions', 'scripts', 'tests', 'db', 'feature-reports', 'node_modules'];
const PRECACHE_EXT = new Set(['.html', '.css', '.js', '.webmanifest', '.json']);
const ICON_DIR = 'icons';

function rmrf(target) {
  if (!fs.existsSync(target)) return;
  try {
    fs.rmSync(target, { recursive: true, force: true });
    return;
  } catch (e) {
    /* 部分环境对递归删除有保护（EBUSY / 回收站拦截），退化为逐项清理 */
  }
  try {
    for (const entry of fs.readdirSync(target, { withFileTypes: true })) {
      const child = path.join(target, entry.name);
      try {
        if (entry.isDirectory()) rmrf(child);
        else fs.unlinkSync(child);
      } catch (err) { /* 单个文件失败不影响整体 */ }
    }
    fs.rmdirSync(target);
  } catch (err) {
    console.warn('  ! 旧产物未能完全清理，残留文件会在复制时被覆盖');
  }
}

function copyAll(from, to, relFrom) {
  const entries = fs.readdirSync(from, { withFileTypes: true });
  fs.mkdirSync(to, { recursive: true });
  for (const e of entries) {
    const rel = relFrom ? relFrom + '/' + e.name : e.name;
    if (e.isDirectory()) {
      if (FORBIDDEN_DIRS.includes(e.name)) {
        console.warn('  跳过目录（不属于前端产物）:', rel);
        continue;
      }
      copyAll(path.join(from, e.name), path.join(to, e.name), rel);
    } else {
      fs.copyFileSync(path.join(from, e.name), path.join(to, e.name));
    }
  }
}

function walk(dir, relBase, out) {
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    const abs = path.join(dir, e.name);
    const rel = relBase ? relBase + '/' + e.name : e.name;
    if (e.isDirectory()) walk(abs, rel, out);
    else out.push({ abs, rel });
  }
  return out;
}

function precacheList() {
  const files = walk(DIST, '', []);
  return files
    .filter(f => {
      const ext = path.extname(f.rel).toLowerCase();
      if (ext === '.js' && f.rel === 'sw.js') return false;
      if (f.rel.startsWith('assets/')) return false;          /* 图片不预缓存，首装太大 */
      if (f.rel.startsWith(ICON_DIR + '/')) return true;
      return PRECACHE_EXT.has(ext);
    })
    .map(f => './' + f.rel.split('/').map(encodeURIComponent).join('/'))
    .sort();
}

/* 数据里引用的图片必须都在 dist 里，否则离线会缺图 */
function checkImageRefs() {
  const dataDir = path.join(DIST, 'data');
  const refs = new Set();
  ['exam1-data.js', 'exam2-data.js', 'exam4-data.js', 'exam5-data.js'].forEach(name => {
    const p = path.join(dataDir, name);
    if (!fs.existsSync(p)) return;
    const txt = fs.readFileSync(p, 'utf8');
    const re = /"(assets\/[^"]+)"/g;
    let m;
    while ((m = re.exec(txt))) refs.add(m[1]);
  });
  const missing = [];
  for (const r of refs) {
    if (!fs.existsSync(path.join(DIST, r))) missing.push(r);
  }
  return { refs: refs.size, missing };
}

function writeServiceWorker(version, urls) {
  const sw = `/* 由 app/build.mjs 生成，请勿手工编辑。版本 ${version} */
const VERSION = '${version}';
const SHELL_CACHE = 'railway-exam-shell-' + VERSION;
const RUNTIME_CACHE = 'railway-exam-runtime-' + VERSION;
const PRECACHE_URLS = ${JSON.stringify(urls, null, 2)};

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(SHELL_CACHE)
      .then((cache) => cache.addAll(PRECACHE_URLS))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((keys) => Promise.all(
      keys.filter((k) => k !== SHELL_CACHE && k !== RUNTIME_CACHE)
        .map((k) => caches.delete(k))
    )).then(() => self.clients.claim())
  );
});

function isBackend(pathname) {
  return pathname.indexOf('/functions/') >= 0 || pathname.indexOf('/api/') >= 0;
}

self.addEventListener('fetch', (event) => {
  const req = event.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (url.origin !== self.location.origin) return;
  if (isBackend(url.pathname)) return;

  if (req.mode === 'navigate') {
    event.respondWith(
      fetch(req).catch(() => caches.match('./index.html').then((hit) => hit || Response.error()))
    );
    return;
  }

  const isImage = url.pathname.indexOf('/assets/') >= 0 || /\\.(png|jpe?g|gif|webp|svg)$/i.test(url.pathname);
  if (isImage) {
    event.respondWith(
      caches.open(RUNTIME_CACHE).then(async (cache) => {
        const hit = await cache.match(req);
        if (hit) return hit;
        const res = await fetch(req);
        if (res && res.ok) cache.put(req, res.clone());
        return res;
      }).catch(() => Response.error())
    );
    return;
  }

  event.respondWith(
    caches.match(req).then((hit) => hit || fetch(req).then(async (res) => {
      if (res && res.ok) {
        const cache = await caches.open(RUNTIME_CACHE);
        cache.put(req, res.clone());
      }
      return res;
    }))
  );
});
`;
  fs.writeFileSync(path.join(DIST, 'sw.js'), sw);
}

function main() {
  const started = Date.now();
  if (!fs.existsSync(SRC)) {
    console.error('找不到 app/src');
    process.exit(1);
  }
  console.log('构建 app/src → app/dist');
  rmrf(DIST);
  copyAll(SRC, DIST, '');

  const version = new Date().toISOString().replace(/[-:T]/g, '').slice(0, 14);
  const urls = precacheList();
  writeServiceWorker(version, urls);

  const files = walk(DIST, '', []);
  const bytes = files.reduce((a, f) => a + fs.statSync(f.abs).size, 0);
  const img = checkImageRefs();

  const leaked = files.filter(f =>
    FORBIDDEN_DIRS.some(d => f.rel === d || f.rel.startsWith(d + '/')) ||
    /^schema.*\.sql$/i.test(f.rel) || /\.env/i.test(f.rel)
  ).map(f => f.rel);

  console.log('  版本:', version);
  console.log('  文件:', files.length, '个，', (bytes / 1024 / 1024).toFixed(2), 'MB');
  console.log('  预缓存:', urls.length, '个（图片走运行时缓存）');
  console.log('  图片引用:', img.refs, '个，缺失', img.missing.length, '个');
  if (img.missing.length) {
    img.missing.slice(0, 20).forEach(p => console.log('    缺失:', p));
  }
  if (leaked.length) {
    console.error('  错误：dist 内含不该发布的文件：');
    leaked.forEach(p => console.error('    ', p));
    process.exit(1);
  }
  console.log('  完成，用时', ((Date.now() - started) / 1000).toFixed(1), 's');
}

main();
