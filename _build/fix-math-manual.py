# -*- coding: utf-8 -*-
"""人工逐条修正：自动规则覆盖不到的 14 道（LaTeX、上下标失真、微积分）。

为什么不能用规则：这些都是"写错了"而不是"写法不规范"，
比如 exam1-033 的 kₙ=(-1)ⁿ×(2n-1) 被压成了 kn=-1n×(2n-1)，
括号和幂次一起丢了；exam1-034 整句公式重复了两遍。
机器分不清"重复"和"本来就是这样"，只能逐条核。

用法：python _build/fix-math-manual.py [--apply]
"""
import io
import json
import os
import re
import sys

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
DIRS = ['app/src/data', '_build/data']

# (文件, 题号, 字段, 旧文本, 新文本)
EDITS = [
    ('exam1', 'exam1-001', 'stem',
     '8×(2+4+6+8+⋯+n)/n2的极限值',
     '8×(2+4+6+8+⋯+n)/n²的极限值'),

    ('exam1', 'exam1-002', 'stem',
     '1/(n2+n+1)+2/(n2+n+2)+⋯+n/(n2+n+n)',
     '1/(n²+n+1)+2/(n²+n+2)+⋯+n/(n²+n+n)'),

    ('exam1', 'exam1-004', 'stem',
     '（n1=1.5）入射到空气（n2=1）',
     '（n₁=1.5）入射到空气（n₂=1）'),

    ('exam1', 'exam1-033', 'stem',
     '已知数列kn的通项公式为kn=-1n×(2n-1)，该数列的前8项和S8的值是',
     '已知数列{kₙ}的通项公式为kₙ=(-1)ⁿ×(2n-1)，该数列的前8项和S₈的值是'),

    ('exam1', 'exam1-034', 'stem',
     '已知数列{wn}{wn}满足w1=2w1=2，且wn+1=2wn-1wn+1=2wn-1，若数列{wn+k}{wn+k}为等比数列，则kk的值是',
     '已知数列{wₙ}满足w₁=2，且wₙ₊₁=2wₙ-1，若数列{wₙ+k}为等比数列，则k的值是'),

    ('exam2', 'exam2-003', 'explanation',
     'η=1-T2/T1=1-300/500=40%',
     'η=1-T₂/T₁=1-300/500=40%'),

    ('exam4', 'exam4-289', 'explanation',
     '共有C_(10-1)^(4-1)=C₉³=84种',
     '共有C(10-1,4-1)=C₉³=84种'),

    ('exam5', 'exam5-071', 'explanation',
     '\\(\\begin{cases}1200+l=75v\\\\800+l=55v\\end{cases}\\)',
     '1200+l=75v 且 800+l=55v'),

    ('exam5', 'exam5-073', 'explanation',
     'A线路比D线路多的客运量为800300=500万人次，多的百分比为\\(\\frac{500}{300}×100\\%≈1',
     'A线路比D线路多的客运量为800-300=500万人次，多的百分比为500/300×100%≈166.7%，故选B。'),

    ('exam4', 'exam4-126', 'explanation',
     '∫ₐ^b f(x)dx=F(b)-F(a)',
     '∫ₐᵇf(x)dx=F(b)-F(a)'),
    ('exam4', 'exam4-126', 'explanation',
     'y=e^x和x轴', 'y=eˣ和x轴'),
    ('exam4', 'exam4-126', 'explanation',
     'S=∫_-1¹ e^xdx=e^x|_(-1)¹=e¹-e^-1=e-1/e',
     'S=∫₋₁¹ eˣdx= eˣ|₋₁¹=e¹-e⁻¹=e-1/e'),
    ('exam4', 'exam4-126', 'explanation',
     'S=∫_{-π/2}^{π/2}cosx dx=sinx|_{-π/2}^{π/2}=sin(π/2)-sin(-π/2)',
     'S=∫（-π/2 到 π/2）cosx dx=sinx|（-π/2 到 π/2）=sin(π/2)-sin(-π/2)'),
    ('exam4', 'exam4-126', 'explanation',
     'y=e^x，所以所求面积', 'y=eˣ，所以所求面积'),
]

# 整段清理 LaTeX 定界符
STRIP_BRACE = [('exam5', 'exam5-076'), ('exam5', 'exam5-077')]


def patch_field(seg, field, old, new):
    """在题对象片段里替换某个字段的文本。

    注意：EDITS 里写的是**解码后**的文本（人能读的样子），而文件里是 JSON 转义形式
    （反斜杠是 \\，换行是 \\n）。所以必须先 json.loads 解码再比较，直接对原文
    replace 会一条都匹配不上。
    """
    pat = re.compile(r'("%s":\s*)("(?:[^"\\]|\\.)*")' % field)
    changed = [0]

    def repl(m):
        try:
            val = json.loads(m.group(2))
        except ValueError:
            return m.group(0)
        if old not in val:
            return m.group(0)
        newval = val.replace(old, new)
        if newval == val:
            return m.group(0)
        changed[0] += 1
        return m.group(1) + json.dumps(newval, ensure_ascii=False)
    out, _ = pat.subn(repl, seg, count=1)
    return out, changed[0]


def strip_latex(seg, field):
    pat = re.compile(r'("%s":\s*)("(?:[^"\\]|\\.)*")' % field)
    changed = [0]

    def repl(m):
        try:
            val = json.loads(m.group(2))
        except ValueError:
            return m.group(0)
        new = val.replace('\\\\(', '').replace('\\\\)', '').replace('\\[', '').replace('\\]', '')
        new = new.replace('\\(', '').replace('\\)', '')
        if new == val:
            return m.group(0)
        changed[0] += 1
        return m.group(1) + json.dumps(new, ensure_ascii=False)
    out, _ = pat.subn(repl, seg, count=1)
    return out, changed[0]


def load(p):
    s = io.open(p, encoding='utf-8').read()
    for k in range(len(s)):
        if s[k] == '[':
            try:
                return json.JSONDecoder().raw_decode(s[k:])[0]
            except ValueError:
                pass
    return []


def replace_in_object(seg, field, fn):
    pat = re.compile(r'("%s":\s*)("(?:[^"\\]|\\.)*")' % field)

    def repl(m):
        old = json.loads(m.group(2))
        new = fn(old)
        if new == old:
            return m.group(0)
        return m.group(1) + json.dumps(new, ensure_ascii=False)
    return pat.subn(repl, seg, count=1)


def main():
    apply = '--apply' in sys.argv
    ok = 0
    for d in DIRS:
        for name in ['exam1', 'exam2', 'exam4', 'exam5']:
            p = os.path.join(ROOT, d, name + '-data.js')
            if not os.path.exists(p):
                continue
            raw = io.open(p, encoding='utf-8').read()
            touched = 0
            for f, qid, field, old, new in EDITS:
                if f != name:
                    continue
                m = re.search(r'"id":\s*"%s"' % re.escape(qid), raw)
                if not m:
                    continue
                start = m.start()
                nxt = re.search(r'\n\s*\{\s*\n\s*"id":', raw[start:])
                end = start + nxt.start() if nxt else len(raw)
                seg = raw[start:end]
                newseg, cnt = patch_field(seg, field, old, new)
                if cnt:
                    touched += 1
                    print('  %-24s %-8s %s' % (d, qid, field))
                    if apply:
                        raw = raw[:start] + newseg + raw[end:]
            for f, qid in STRIP_BRACE:
                if f != name:
                    continue
                m = re.search(r'"id":\s*"%s"' % re.escape(qid), raw)
                if not m:
                    continue
                start = m.start()
                nxt = re.search(r'\n\s*\{\s*\n\s*"id":', raw[start:])
                end = start + nxt.start() if nxt else len(raw)
                seg = raw[start:end]
                newseg, cnt = strip_latex(seg, 'explanation')
                if cnt:
                    touched += 1
                    print('  %-24s %-8s explanation（去 LaTeX 定界）' % (d, qid))
                    if apply:
                        raw = raw[:start] + newseg + raw[end:]
            if touched:
                print('%-26s 命中 %d 条' % (d + '/' + name, touched))
                ok += touched
                if apply:
                    io.open(p, 'w', encoding='utf-8', newline='').write(raw)
    print('\n合计处理 %d 条' % ok)
    if not apply:
        print('（演练模式，加 --apply 生效）')
    return 0


if __name__ == '__main__':
    sys.exit(main())
