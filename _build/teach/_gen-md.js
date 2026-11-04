const fs = require('fs');

const data = JSON.parse(fs.readFileSync('_build/teach/kp-teach.json', 'utf8'));
const tax = JSON.parse(fs.readFileSync('_build/kp/kp-taxonomy.json', 'utf8'));

const kpOf = (code) => tax.kps.find((k) => k.code === code) || {};
const lines = [];

lines.push('# 高频 20 个知识点 · 五拍教学卡');
lines.push('');
lines.push('> 生成于 2026-10-28。数学类 12 张、行测类 8 张，共 20 张；每张绑定一道已验证真题。');
lines.push('> 机读版见 `kp-teach.json`，选卡说明与复核项见 `teach-report.md`。');
lines.push('');
lines.push('## 总览');
lines.push('');
lines.push('| # | 代码 | 名称 | 科目 | 锚题 | 提示数 | 预计 |');
lines.push('| --- | --- | --- | --- | --- | --- | --- |');
data.cards.forEach((c, i) => {
  lines.push(`| ${i + 1} | ${c.code} | ${c.name} | ${c.subject} | ${c.worked_example.question_id} | ${c.worked_example.hints.length} | ${c.estimated_minutes} 分钟 |`);
});

const mathCount = data.cards.filter((c) => c.code.startsWith('KP-M')).length;
const xzCount = data.cards.filter((c) => c.code.startsWith('KP-X')).length;
const totalMin = data.cards.reduce((s, c) => s + (c.estimated_minutes || 0), 0);
lines.push('');
lines.push(`覆盖：数学类 ${mathCount} 张、行测类 ${xzCount} 张；预计教学总时长约 ${totalMin} 分钟。`);
lines.push('');

data.cards.forEach((c, i) => {
  const kp = kpOf(c.code);
  const we = c.worked_example;
  lines.push('---');
  lines.push('');
  lines.push(`## ${i + 1}. ${c.code} ${c.name}（${c.subject}）`);
  lines.push('');
  lines.push(`**锚题**：${we.question_id} ｜ **预计**：${c.estimated_minutes} 分钟 ｜ **前置**：${(c.prereq || []).length ? c.prereq.join('、') : '无'}`);
  if (kp.weight != null) lines.push(`**权重**：${kp.weight} ｜ **目标题数**：${kp.target_count} ｜ **优先级**：${kp.teaching_priority}`);
  lines.push('');
  lines.push('### 第一拍 · 为什么学');
  lines.push('');
  lines.push(c.why);
  lines.push('');
  lines.push('### 第二拍 · 逐步提问');
  lines.push('');
  if ((c.formulas || []).length) {
    lines.push('**公式与口径**');
    lines.push('');
    c.formulas.forEach((f) => lines.push(`- ${f}`));
    lines.push('');
  }
  c.concept_steps.forEach((s, j) => {
    lines.push(`${j + 1}. **${s.title}**：${s.explain}`);
    lines.push(`   - 问：${s.ask}`);
    lines.push(`   - 期望：${s.expected}`);
    lines.push(`   - 为什么：${s.why}`);
  });
  lines.push('');
  lines.push(`### 第三拍 · 例题（${we.question_id}）`);
  lines.push('');
  lines.push(`**题目**：${we.stem}`);
  lines.push('');
  (we.options || []).forEach((o, j) => {
    lines.push(`${String.fromCharCode(65 + j)}. ${o}`);
  });
  lines.push('');
  lines.push('**分步带做**');
  lines.push('');
  we.steps.forEach((s, j) => {
    lines.push(`${j + 1}. 问：${s.ask}`);
    lines.push(`   - 期望：${s.expected}`);
    lines.push(`   - 为什么：${s.why}`);
    lines.push(`   - 卡住看：${s.hint}`);
  });
  lines.push('');
  lines.push('**提示阶梯（从方向到答案前一步）**');
  lines.push('');
  we.hints.forEach((h, j) => lines.push(`${j + 1}. ${h}`));
  lines.push('');
  lines.push(`**完整解**：${we.full_solution}`);
  lines.push('');
  lines.push(`**答案**：${we.answer}`);
  lines.push('');
  if ((c.more_anchors || []).length) {
    const caveats = data.anchor_caveats || {};
    const flagged = c.more_anchors.filter((a) => caveats[a]);
    lines.push(`**同 KP 其他锚题**：${c.more_anchors.join('、')}`);
    lines.push('');
    if (flagged.length) {
      lines.push(`  - 其中 ${flagged.join('、')} 不可用于教学或练习：${flagged.map((a) => caveats[a]).join(' ')}`);
      lines.push('');
    }
  }
  lines.push('### 第四拍 · 答对后追问');
  lines.push('');
  lines.push(c.why_check);
  lines.push('');
  lines.push('**常见错误**');
  lines.push('');
  lines.push('| 错误 | 为什么错 | 怎么改 |');
  lines.push('| --- | --- | --- |');
  c.common_mistakes.forEach((m) => {
    lines.push(`| ${m.wrong} | ${m.why} | ${m.fix} |`);
  });
  lines.push('');
  lines.push('### 第五拍 · 撤脚手架与变式');
  lines.push('');
  lines.push(`- **重做**：${c.redo_prompt}`);
  lines.push(`- **变式**：${c.variant_guidance}`);
  if ((c.variant_ids || []).length) lines.push(`- **变式题号**：${c.variant_ids.join('、')}`);
  lines.push(`- **过关自检**：${c.mastery_check.join('；')}`);
  lines.push('');
});

lines.push('---');
lines.push('');
lines.push('## 使用说明');
lines.push('');
lines.push('1. 每张卡按“为什么 → 逐步提问 → 例题与提示 → 追问 → 重做与变式”顺序走，不要跳拍。');
lines.push('2. 逐步提问必须等用户回答后再进入下一步；答错时从提示阶梯第 1 条开始给，不要一次给到底。');
lines.push('3. 提示阶梯最后一条只到答案前一步，不直接报选项。');
lines.push('4. 用户答对后必须问 `why_check`，能用自己的话解释才算过。');
lines.push('5. 五拍走完后合上解析重做原题；做对再进入同框架变式。');

fs.writeFileSync('_build/teach/kp-teach.md', lines.join('\n') + '\n', 'utf8');
console.log('wrote kp-teach.md', lines.length, 'lines');
