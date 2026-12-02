# -*- coding: utf-8 -*-
"""补充盘点：数学相关题的总盘子，以及字符层面的不规范（∗ − ≡ 省略号 空格 …）"""
import io
import json
import os
import re
from collections import Counter

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
DATA = os.path.join(ROOT, 'app', 'src', 'data')


def load(name):
    p = os.path.join(DATA, name + '-data.js')
    if not os.path.exists(p):
        return []
    s = io.open(p, encoding='utf-8').read()
    for k in range(len(s)):
        if s[k] == '[':
            try:
                return json.JSONDecoder().raw_decode(s[k:])[0]
            except ValueError:
                pass
    return []


ALL = []
for n in ['exam1', 'exam2', 'exam3', 'exam4', 'exam5', 'bank', 'bank-extra']:
    for q in load(n):
        q['_s'] = n
        ALL.append(q)


def joined(q):
    parts = [str(q.get('stem') or ''), str(q.get('explanation') or ''), str(q.get('material') or '')]
    parts += [str(o) for o in (q.get('options') or [])]
    return '\n'.join(parts)


MATH_SUBJECT = {'数量关系', '数学基础', '资料分析', '物理'}
math_qs = [q for q in ALL if (q.get('subject') or '') in MATH_SUBJECT]
print('数学相关题（数量关系/数学基础/资料分析/物理）：%d 道' % len(math_qs))

DIGIT = re.compile(r'[0-9０-９]')
OP = re.compile(r'[+\-×÷=<>≈≤≥%/^_]')
with_num = [q for q in math_qs if DIGIT.search(joined(q))]
print('  其中正文含数字：%d 道' % len(with_num))

chars = [
    ('∗ 星号运算符 U+2217', '∗'),
    ('* 半角星号', '*'),
    ('− 数学减号 U+2212', '−'),
    ('- 半角连字符', '-'),
    ('⋯ 省略号 U+22EF', '⋯'),
    ('… 省略号 U+2026', '…'),
    ('... 三点', '...'),
    ('× 乘号', '×'),
    ('÷ 除号', '÷'),
    ('√ 根号', '√'),
    ('／ 全角斜杠', '／'),
    ('⁄ 分数斜杠 U+2044', '⁄'),
]
print('\n=== 字符使用情况（全库 1351 道）===')
for label, ch in chars:
    n = sum(1 for q in ALL if ch in joined(q))
    print('  %-22s %4d 道' % (label, n))

print('\n=== 归一化后可消除的写法（样例）===')
SAMPLES = [
    ('∗→×', re.compile(r'∗')),
    ('sqrt(→√(', re.compile(r'sqrt\s*\(', re.I)),
    ('...→…', re.compile(r'\.\.\.')),
    ('字母+数字上标', re.compile(r'(?<![A-Za-z0-9])[a-zA-Z][2-9](?![0-9A-Za-z%])')),
]
for label, pat in SAMPLES:
    hits = [q for q in ALL if pat.search(joined(q))]
    print('\n%s  %d 道' % (label, len(hits)))
    for q in hits[:4]:
        t = joined(q)
        m = pat.search(t)
        print('   %-12s …%s…' % (q['id'], t[max(0, m.start() - 28):m.start() + 30].replace('\n', ' ')))
