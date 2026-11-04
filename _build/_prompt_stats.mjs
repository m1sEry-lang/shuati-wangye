import fs from 'node:fs';
globalThis.window = globalThis;
(0, eval)(fs.readFileSync('app/src/data/exam1-data.js', 'utf8'));
const src = fs.readFileSync('app/src/js/ai.js', 'utf8');
const m = src.match(/var SYSTEM_PROMPT = \[([\s\S]*?)\]\.join\('\n'\);/);
const sys = m ? eval(m[1].trim().replace(/^/, '[').replace(/$/, ']').replace(/\]$/, ']')) : null;
const sysText = m ? eval('[' + m[1] + ']').join('\n') : '';
console.log('系统提示字数:', sysText.length);
const q = EXAM1_DATA.find(x => x.options && x.options.length === 4) || EXAM1_DATA[0];
const opt = (q.options || []).map((o, i) => String.fromCharCode(65 + i) + '. ' + o).join('\n');
const block = '【题目】' + q.stem + '\n\n【选项】\n' + opt + '\n\n【正确答案】' + (q.answer_letters || q.answer)
  + '\n\n【官方解析】' + q.explanation + '\n\n【关联知识点】' + q.kp_name;
console.log('样例题目块字数:', block.length);
console.log('含疑问的整条用户消息字数:', block.length + '\n\n【我的疑问】'.length + 12);
console.log('---- 系统提示 ----');
console.log(sysText);
