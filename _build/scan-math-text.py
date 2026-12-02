# -*- coding: utf-8 -*-
"""全量盘点：纯文本环境里的数学格式问题（不限于 LaTeX/方括号）

思路：textContent 渲染意味着一切只能靠字符本身表达。
所以"数学格式问题"= 用普通字符凑合数学排版时会出现的所有退化形态：
  上标丢失（n2 应为 n²）、裸 ^、裸 _、sqrt()、方括号占位、
  乘号写成 *、省略号写成 ...、减号丢失、分数斜杠不统一 …
"""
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


def fields(q):
    out = {'stem': str(q.get('stem') or ''), 'explanation': str(q.get('explanation') or ''),
           'material': str(q.get('material') or '')}
    out['options'] = '\n'.join(str(o) for o in (q.get('options') or []))
    return out


def joined(q):
    f = fields(q)
    return '\n'.join(f.values())


print('全库 %d 道' % len(ALL))
print('subject 分布：', Counter(q.get('subject') or '(空)' for q in ALL).most_common())

PATTERNS = [
    ('上标丢失·字母紧跟数字', re.compile(r'(?<![A-Za-z0-9.])[a-zA-Z](?:[2-9])(?![0-9A-Za-z%．.])')),
    ('裸 ^ 幂运算', re.compile(r'\^')),
    ('裸 _ 下标', re.compile(r'(?<![\\])_[A-Za-z0-9{]')),
    ('sqrt( 文本根号', re.compile(r'sqrt\s*\(', re.I)),
    ('方括号包数学式', re.compile(r'\[[^\[\]\n]{0,80}[=<>≤≥+\-×÷∫∑][^\[\]\n]{0,80}\]')),
    ('LaTeX 定界', re.compile(r'\\\(|\\\)|\\\[|\\\]|\\frac|\\begin\{')),
    ('星号当乘号', re.compile(r'\d\s*\*\s*\d|[a-zA-Z]\s*\*\s*[a-zA-Z]')),
    ('三个点省略号', re.compile(r'\.\.\.')),
    ('斜杠分数', re.compile(r'\d+\s*/\s*\d+')),
    ('中文除号 除以', re.compile(r'除以')),
    ('Unicode 上下标(已规范)', re.compile(r'[⁰¹²³⁴⁵⁶⁷⁸⁹ⁿ₀₁₂₃₄₅₆₇₈₉ₙₖ]')),
]

print('\n=== 按形态统计（命中题数 / 全库）===')
for name, pat in PATTERNS:
    hit = [q for q in ALL if pat.search(joined(q))]
    print('%-22s %4d 道' % (name, len(hit)))

print('\n=== 抽样：上标丢失 ===')
p = PATTERNS[0][1]
shown = 0
for q in ALL:
    m = p.search(joined(q))
    if m and shown < 10:
        t = joined(q)
        print('  %-12s …%s…' % (q['id'], t[max(0, m.start() - 30):m.start() + 30].replace('\n', ' ')))
        shown += 1

print('\n=== 抽样：stdout 之外的复合数学文本（含 >=2 类问题）===')
comp = []
for q in ALL:
    t = joined(q)
    hits = [n for n, p in PATTERNS if p.search(t)]
    if len(hits) >= 2:
        comp.append((q['id'], hits))
print('  复合题数：%d' % len(comp))
for cid, hits in comp[:8]:
    print('   %-12s %s' % (cid, '、'.join(hits)))
