const fs = require('fs');
const path = require('path');
const root = path.resolve(__dirname, '..', '..');
const t = JSON.parse(fs.readFileSync(path.join(root, '_build/teach/kp-teach.json'), 'utf8'));
const banned = ['再想想', '仔细读题', '套公式', '显然', '易得'];
const rows = [];
for (const c of t.cards) {
  const cs = c.concept_steps || [];
  const csBad = cs.filter((s) => !(s.title && s.explain && s.ask && s.expected && s.why)).length;
  const we = c.worked_example || {};
  const ws = we.steps || [];
  const wsBad = ws.filter((s) => !(s.ask && s.expected && s.why && s.hint)).length;
  const cm = c.common_mistakes || [];
  const cmBad = cm.filter((m) => !(m.wrong && m.why && m.fix)).length;
  const mc = c.mastery_check || [];
  const hs = we.hints || [];
  const blob = JSON.stringify(c);
  const ban = banned.filter((b) => blob.includes(b));
  const latex = /\\frac|\\times|\\sqrt|\$\$|\\\(|\bfrac\b/.test(blob);
  rows.push({
    code: c.code,
    name: c.name,
    subject: c.subject,
    whyLen: (c.why || '').length,
    prereq: (c.prereq || []).length,
    cs: cs.length,
    csBad,
    ws: ws.length,
    wsBad,
    hs: hs.length,
    formula: (c.formulas || []).length,
    cm: cm.length,
    cmBad,
    mc: mc.length,
    whyCheck: !!c.why_check,
    redo: !!c.redo_prompt,
    variant: !!c.variant_guidance,
    vids: (c.variant_ids || []).length,
    qid: we.question_id,
    stemLen: (we.stem || '').length,
    solLen: (we.full_solution || '').length,
    ans: we.answer,
    ban: ban.join('|'),
    latex: latex ? 'YES' : '',
  });
}
for (const r of rows) {
  const flags = [];
  if (!(r.cs >= 3 && r.cs <= 5)) flags.push('concept_steps数');
  if (r.csBad) flags.push('concept_steps缺字段' + r.csBad);
  if (!(r.ws >= 3 && r.ws <= 6)) flags.push('steps数');
  if (r.wsBad) flags.push('steps缺字段' + r.wsBad);
  if (!(r.hs >= 4 && r.hs <= 6)) flags.push('hints数');
  if (!(r.cm >= 2 && r.cm <= 3)) flags.push('mistakes数');
  if (r.cmBad) flags.push('mistakes缺字段' + r.cmBad);
  if (!(r.mc >= 2 && r.mc <= 4)) flags.push('mastery数');
  if (!r.whyCheck) flags.push('缺why_check');
  if (!r.redo) flags.push('缺redo');
  if (!r.variant) flags.push('缺variant');
  if (r.ban) flags.push('禁语:' + r.ban);
  if (r.latex) flags.push('LaTeX');
  if (!r.formula) flags.push('缺formulas');
  console.log(
    [r.code, r.name, r.subject, '锚=' + r.qid, 'ans=' + JSON.stringify(r.ans), 'cs' + r.cs + '/ws' + r.ws + '/hs' + r.hs + '/cm' + r.cm + '/mc' + r.mc, flags.join(' ; ') || 'OK'].join(' | ')
  );
}
