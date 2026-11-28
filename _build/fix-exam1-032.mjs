/* 一次性修复脚本：exam1-032 的选项值与解析（原解析代数错误，正确解 1200 不在选项里）
 * 同时改写 app/src/data 与 _build/data 两份，保持逐字节一致。
 * 用法：node _scratch/fix-exam1-032.mjs [--apply]
 */
import fs from 'node:fs';

const FILES = [
  'D:/AI 工作台/workbuddy工作台/railway-exam-v2/app/src/data/exam1-data.js',
  'D:/AI 工作台/workbuddy工作台/railway-exam-v2/_build/data/exam1-data.js',
];

const OLD_OPTS = `      "2800",
      "3000",
      "1300",
      "2600"`;
const NEW_OPTS = `      "2800",
      "3000",
      "1200",
      "2600"`;

const OLD_ANS = '"answer": "C 1300",';
const NEW_ANS = '"answer": "C 1200",';

const OLD_EXP = '设已售 x、未售 y, 由 x+100=y-100 与 y-300=(x+300)/2, 解得 x=550, y=750, 总 T=1300.';
const NEW_EXP = '设已售 x 套、未售 y 套：由 x+100=y-100 得 y=x+200；代入 y-300=(x+300)/2，得 x=500、y=700，总数 T=1200。原解析解出的 550/750 代回第二个条件不成立（450≠425），选项 C 原印 1300 系笔误，按答案字母 C 修正为 1200。';

const apply = process.argv.includes('--apply');

for (const f of FILES) {
  let s = fs.readFileSync(f, 'utf8');
  const before = s;
  const i = s.indexOf('"id": "exam1-032"');
  if (i < 0) { console.log('✗ 找不到 exam1-032:', f); continue; }
  const end = s.indexOf('"id": "exam1-033"', i);
  let block = s.slice(i, end > 0 ? end : i + 3000);

  const checks = [
    [block.includes(OLD_OPTS), '选项块 1300'],
    [block.includes(OLD_ANS), '答案文本 C 1300'],
    [block.includes(OLD_EXP), '旧解析'],
  ];
  for (const [okFlag, label] of checks) if (!okFlag) console.log(`  ! 未匹配：${label}`);

  block = block.replace(OLD_OPTS, NEW_OPTS).replace(OLD_ANS, NEW_ANS).replace(OLD_EXP, NEW_EXP);
  s = s.slice(0, i) + block + s.slice(end > 0 ? end : i + 3000);

  console.log(`${apply ? '写入' : '预演'} ${f}\n  变更字节: ${s.length - before.length}`);
  if (apply) fs.writeFileSync(f, s, 'utf8');
}

if (apply) {
  const [a, b] = FILES.map(f => fs.readFileSync(f, 'utf8'));
  console.log('两份文件逐字节一致:', a === b);
}
