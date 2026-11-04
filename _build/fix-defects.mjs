/* fix-defects.mjs — T18 存疑题复核：数据修正
 *
 * 用法：
 *   node _build/fix-defects.mjs          # 只打印将要改动的内容（dry-run）
 *   node _build/fix-defects.mjs --apply  # 真正写入 _build/data 与 app/src/data 两份
 *
 * 裁定依据见 _tasks/T18-存疑题复核.md。
 * 只改这 9 道；另外 10 道图形题保留只读，不在此脚本内处理。
 */
import fs from 'node:fs';
import path from 'node:path';

const ROOT = process.cwd();
const APPLY = process.argv.includes('--apply');

const FILES = [
  { name: 'exam1', g: 'EXAM1_DATA' },
  { name: 'exam2', g: 'EXAM2_DATA' },
  { name: 'bank', g: 'BANK_DATA' }
];

/* 每条：id → 改动描述 + 变更函数 */
const EDITS = {
  'exam2-004': {
    why: '题干已明确 d=1.2×10⁻⁶m，k=⌊d/λ⌋=2 可验算，涂改不影响作答',
    apply(q) { q.defects = []; }
  },
  'exam2-006': {
    why: 'B 项确有错（直接原因是太阳直射点回归运动），答案 CD 明确',
    apply(q) { q.defects = []; }
  },
  'exam2-008': {
    why: '三格增幅同为 5 个百分点，"最小"不成立；C 属过度推断，答案 AD 明确',
    apply(q) { q.defects = []; }
  },
  'exam2-011': {
    why: '容斥计算 63，原卷 A 项印作 65，判为选项印刷错误并更正',
    apply(q) {
      q.options[0] = '63';
      q.answer = '63';
      q.answer_letters = 'A';
      q.defects = [];
      q.explanation = '容斥原理：32+35+36−16−18−14+8=63（人）。'
        + '原卷 A 项印作 65，与任何算法都对不上（若英语为 38 人才得 65），判为选项印刷错误，已按计算值更正为 63。';
    }
  },
  'exam2-027': {
    why: '分子 +2、分母 +3，下一项 12/18；原卷 D 项印作 12/16，判为印刷错误并更正',
    apply(q) {
      q.options[3] = '12/18';
      q.answer = '12/18';
      q.answer_letters = 'D';
      q.defects = [];
      q.explanation = '分子 4、6、8、10 依次 +2，下一项为 12；分母 6、9、12、15 依次 +3，下一项为 18；各项恒等于 2/3。'
        + '原卷 D 项印作 12/16，与规律不符，判为印刷错误，已更正为 12/18。';
    }
  },
  'exam2-028': {
    why: 'C 项"两只黄鹂"为原卷错字，通行版本"两个黄鹂"，不影响答案 C',
    apply(q) {
      q.options = q.options.map(function (t) { return String(t).replace('两只黄鹂', '两个黄鹂'); });
      q.defects = [];
    }
  },
  'exam2-042': {
    why: '题干"展开面"应为"展开图"，属文字错误，不影响答案 D',
    apply(q) {
      q.stem = q.stem.replace('展开面', '展开图');
      q.defects = [];
    }
  },
  'bank-math-0048': {
    why: '"某一个顶点"歧义（指定顶点 π/16 / 至少一个顶点 π/4），题干明确为"某个指定的顶点"',
    apply(q) {
      q.stem = q.stem.replace('某一个顶点', '某个指定的顶点');
      q.defects = [];
    }
  },
  'bank-math-0055': {
    why: '规律"前两数之积减 1"唯一且自洽（2×3−1=5、3×4−1=11、4×5−1=19）',
    apply(q) { q.defects = []; }
  }
};

const report = [];
const touched = new Set();

for (const f of FILES) {
  const src = path.join(ROOT, '_build', 'data', f.name + '-data.js');
  const text = fs.readFileSync(src, 'utf8');
  const i = text.indexOf('[');
  const j = text.lastIndexOf(']');
  const prefix = text.slice(0, i);
  const suffix = text.slice(j + 1);
  const arr = JSON.parse(text.slice(i, j + 1));

  let changed = 0;
  for (const q of arr) {
    const e = EDITS[q.id];
    if (!e) continue;
    const before = JSON.stringify(q);
    const beforeOptions = JSON.stringify(q.options);
    const beforeStem = q.stem;
    e.apply(q);
    const after = JSON.stringify(q);
    if (before !== after) {
      changed += 1;
      touched.add(q.id);
      report.push(`[${q.id}] ${e.why}`);
      report.push(`   defects → ${JSON.stringify(q.defects)}`);
      report.push(`   answer  → ${JSON.stringify(q.answer)} / letters ${JSON.stringify(q.answer_letters)}`);
      if (JSON.stringify(q.options) !== beforeOptions) {
        report.push(`   options → ${JSON.stringify(q.options)}`);
      }
      if (q.stem !== beforeStem) {
        report.push(`   stem    → ${q.stem.slice(0, 40)}…`);
      }
    }
  }

  if (changed) {
    const out = prefix + JSON.stringify(arr, null, 2) + suffix;
    if (APPLY) {
      fs.writeFileSync(src, out, 'utf8');
      fs.writeFileSync(path.join(ROOT, 'app', 'src', 'data', f.name + '-data.js'), out, 'utf8');
    }
    report.push(`-- ${f.name}: 改动 ${changed} 题${APPLY ? '，已写入两份' : '（未写入）'}`);
  }
}

console.log(report.join('\n'));

const missing = Object.keys(EDITS).filter((id) => !touched.has(id));
if (missing.length) {
  console.error('未命中（检查 id）: ' + missing.join(', '));
  process.exit(1);
}
console.log(`\n合计 ${touched.size} 题${APPLY ? '已修正' : '待修正（dry-run）'}`);
