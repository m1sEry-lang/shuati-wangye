/* verify-materials.mjs — 材料完整性校验（防复发）
 *
 * 为什么要有这个：2026-12-01 小考抽到 exam5-073「A线路客运量比D线路客运量多
 * 百分之多少？」，题干没有数据、材料栏是空的。往上追是 exam4 从开源库导入时
 * 没 join materials 表、exam5 抓取时压根没抓表格。这类缺陷不看解析永远发现不了
 * ——题目表面是完整的，只有做的时候才知道没法做。
 *
 * 判据：解析里明确写了「定位文字材料 / 定位统计表 / 根据条件 / 表中可知」，
 * 说明这道题依赖一份材料；那么它必须要么有 material，要么有图，
 * 要么已经被 defects 标记成存疑。三者都没有 = 漏网。
 *
 * 用法：node _build/verify-materials.mjs
 * 退出码 1 表示有漏网，需要跑 _build/fix-materials.py 处理。
 */
import fs from 'node:fs';
import vm from 'node:vm';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const ctx = { console };
ctx.window = ctx;
ctx.globalThis = ctx;
vm.createContext(ctx);

const SOURCES = ['exam1', 'exam2', 'exam3', 'exam4', 'exam5', 'bank-extra'];
for (const name of SOURCES) {
  const file = path.join(root, 'app/src/data/' + name + '-data.js');
  if (!fs.existsSync(file)) continue;
  vm.runInContext(fs.readFileSync(file, 'utf8'), ctx, { filename: file });
}

const KEY = Object.keys(ctx).filter((k) => /^EXAM\d|^BANK/.test(k));
const all = [];
for (const k of KEY) {
  const v = ctx[k];
  if (Array.isArray(v)) all.push(...v);
}

/* 强指向：解析里出现这些，说明另有一份材料，题目本身读不通。
   不能匹配裸的「表中」「图中」——像「下列选项中」这种会被误伤。 */
const STRONG = /定位文字材料|定位统计表|定位统计图|定位表格|定位图形|定位材料|根据材料|结合材料|统计表中|文字材料中|表中可知|图中可知|由表可知|由图可知|读图可知/;
/* 弱指向：「根据条件」「由条件」这类，题干里自带宽条件时也会出现，
   所以只在题干很短（≤60 字，短到装不下条件）时才算缺材料。 */
const WEAK = /根据(?:上述|已知|上述所列|以下)?条件|由(?:上述)?条件/;

const bad = [];
for (const q of all) {
  const hasMat = !!(q.material || (q.images && q.images.length) || (q.material_images && q.material_images.length));
  if (hasMat) continue;
  if (q.defects && q.defects.length) continue;
  const text = (q.explanation || '') + '\n' + (q.stem || '');
  const stem = String(q.stem || '').trim();
  if (STRONG.test(text) || (WEAK.test(text) && stem.length <= 60)) {
    bad.push(q);
  }
}

if (!bad.length) {
  console.log('verify-materials: ' + all.length + ' 道题，材料引用与材料数据一致，遗漏 0 道');
  process.exit(0);
}

console.log('verify-materials: 发现 ' + bad.length + ' 道题解析引用了材料，但库里既没有材料也没标缺陷：');
for (const q of bad) {
  console.log('  ' + q.id + '  ' + String(q.stem || '').slice(0, 46).replace(/\s+/g, ' '));
}
console.log('\n处理方式：跑 python _build/fix-materials.py 查看能否补材料，补不回来的标 defects。');
process.exit(1);
