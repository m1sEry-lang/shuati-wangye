# -*- coding: utf-8 -*-
"""把题干里"公式图"的内容写回文本，并清掉对应的图片。

背景：源库把公式做成了图片（<img flag="tex" src="formula-xxx.webp" />）内联在句子里，
导入时图片被抽到 images 数组、原文留下空洞，于是题干读起来是断的：

  「演员看到贴红色背贴的演员是除自己之外所有演员的，另一位演员则看到……所有演员的。问……」

全库只有 4 道属于这种情况（其余 178 道带图题是几何/图表，图必须保留）。
公式内容已逐张看图确认：
  exam4-044  1×1 / 2×2 / 9×9     exam4-045  1/5 / 2/11
  exam4-047  (1,3)               exam4-110  40% / 10%

用法：python _build/fix-formula-imgs.py [--apply]
"""
import io
import json
import os
import re
import sys

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
DIRS = ['app/src/data', '_build/data']

EDITS = [
    ('exam4-044',
     '正好站成、到共9个方阵',
     '正好站成1×1、2×2到9×9共9个方阵'),
    ('exam4-045',
     '所有演员的，另一位演员则看到贴红色背贴的演员是除自己之外所有演员的。',
     '所有演员的1/5，另一位演员则看到贴红色背贴的演员是除自己之外所有演员的2/11。'),
    ('exam4-047',
     '位置为，问队伍中间',
     '位置为(1,3)，问队伍中间'),
    ('exam4-110',
     '甲的速度下降，乙的速度下降。',
     '甲的速度下降40%，乙的速度下降10%。'),
]


def patch_obj(seg, qid):
    """在题对象片段里：改 stem 文本 + 清空 images"""
    changed = 0
    ids = [e for e in EDITS if e[0] == qid]
    if ids:
        _, old, new = ids[0]

        def stem_repl(m):
            nonlocal changed
            try:
                val = json.loads(m.group(2))
            except ValueError:
                return m.group(0)
            if old not in val:
                return m.group(0)
            changed += 1
            return m.group(1) + json.dumps(val.replace(old, new), ensure_ascii=False)
        seg = re.sub(r'("stem":\s*)("(?:[^"\\]|\\.)*")', stem_repl, seg, count=1)

        # 公式已经写成文本了，图留着会在题干上方重复显示一遍
        seg, n2 = re.subn(r'"images":\s*\[[\s\S]*?\]', '"images": []', seg, count=1)
        changed += n2
    return seg, changed


def main():
    apply = '--apply' in sys.argv
    total = 0
    for d in DIRS:
        p = os.path.join(ROOT, d, 'exam4-data.js')
        if not os.path.exists(p):
            continue
        raw = io.open(p, encoding='utf-8').read()
        touched = 0
        for qid, _old, _new in EDITS:
            m = re.search(r'"id":\s*"%s"' % re.escape(qid), raw)
            if not m:
                continue
            start = m.start()
            nxt = re.search(r'\n\s*\{\s*\n\s*"id":', raw[start:])
            end = start + nxt.start() if nxt else len(raw)
            seg = raw[start:end]
            newseg, n = patch_obj(seg, qid)
            if n:
                touched += n
                print('  %-16s %s 命中 %d 处' % (d, qid, n))
                if apply:
                    raw = raw[:start] + newseg + raw[end:]
        if touched:
            total += touched
            if apply:
                io.open(p, 'w', encoding='utf-8', newline='').write(raw)
    print('\n合计 %d 处' % total)
    if not apply:
        print('（演练模式，加 --apply 生效）')
    return 0


if __name__ == '__main__':
    sys.exit(main())
