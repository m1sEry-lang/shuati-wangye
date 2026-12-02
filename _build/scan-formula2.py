# -*- coding: utf-8 -*-
"""看看题库里"公式"到底演进成了什么形态：方括号占位、Unicode 上下标、还是 LaTeX。"""
import io
import json
import os
import re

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


allq = []
for n in ['exam1', 'exam2', 'exam3', 'exam4', 'exam5', 'bank', 'bank-extra']:
    for q in load(n):
        q['_s'] = n
        allq.append(q)


def text_of(q):
    parts = [str(q.get('stem') or '')]
    parts += [str(o) for o in (q.get('options') or [])]
    parts.append(str(q.get('explanation') or ''))
    parts.append(str(q.get('material') or ''))
    return '\n'.join(parts)


# 方括号里包着数学符号的，典型如 [S_AB]、[F'(x)=f(x)]、[∫_a^b ...]
BRACKET_MATH = re.compile(r'\[[^\[\]\n]{0,80}?[=<>≤≥+\-×÷' + '\u222b\u2211' + r'][^\[\]\n]{0,80}?\]')
# Unicode 上下标
UNI = re.compile(r'[⁰¹²³⁴⁵⁶⁷⁸⁹ⁿ₀₁₂₃₄₅₆₇₈₉ₙₖₘₓ]')
# LaTeX 定界
LTX = re.compile(r'\\\(|\\\[|\\frac|\\sqrt|\\begin\{')

b_bracket, b_uni, b_ltx = [], [], []
for q in allq:
    t = text_of(q)
    if LTX.search(t):
        b_ltx.append(q)
    if BRACKET_MATH.search(t):
        b_bracket.append(q)
    if UNI.search(t):
        b_uni.append(q)

print('总 %d 道\n' % len(allq))
print('① 仍是 LaTeX 源码（\\( \\frac）：%d 道' % len(b_ltx))
for q in b_ltx:
    m = LTX.search(text_of(q))
    print('   %-12s …%s…' % (q['id'], text_of(q)[max(0, m.start() - 20):m.start() + 50].replace('\n', ' ')))

print('\n② 方括号包着数学式（[F(x)=...] 这种）：%d 道' % len(b_bracket))
for q in b_bracket[:12]:
    m = BRACKET_MATH.search(text_of(q))
    print('   %-12s %s' % (q['id'], m.group(0)[:60]))

print('\n③ 用了 Unicode 上下标（x² a₁）：%d 道' % len(b_uni))
for q in b_uni[:8]:
    ms = UNI.search(text_of(q))
    print('   %-12s …%s…' % (q['id'], text_of(q)[max(0, ms.start() - 25):ms.start() + 35].replace('\n', ' ')))
