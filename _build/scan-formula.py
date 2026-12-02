# -*- coding: utf-8 -*-
"""统计题库里数学公式的存在形态：LaTeX 源码 / 公式图 / 纯文本上下标。"""
import io
import json
import os
import re
import sys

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


# LaTeX 的行内/行间定界符与常见命令
LTX = re.compile(r'\\\(|\\\)|\\\[|\\\]|\\frac|\\sqrt|\\times|\\div|\\begin\{|\\text\{|\\le|\\ge|\\approx|\\cdot')
# 裸的上下标写法（a_n、2^10 这种），本身不算 LaTeX，但说明有公式意图
SUBSUP = re.compile(r'[A-Za-z0-9\)\]][_^]\{?[A-Za-z0-9\-+]+')
IMG = re.compile(r'formula-|\.webp|\.png|<img')

names = ['exam1', 'exam2', 'exam3', 'exam4', 'exam5', 'bank', 'bank-extra']
allq = []
for n in names:
    for q in load(n):
        q['_s'] = n
        allq.append(q)

print('题库合计 %d 道\n' % len(allq))


def text_of(q):
    parts = [str(q.get('stem') or '')]
    for o in q.get('options') or []:
        parts.append(str(o))
    parts.append(str(q.get('explanation') or ''))
    parts.append(str(q.get('material') or ''))
    return '\n'.join(parts)


stat = {'latex': [], 'subsup': [], 'imgref': [], 'mat_img': []}
for q in allq:
    t = text_of(q)
    if LTX.search(t):
        stat['latex'].append(q)
    elif SUBSUP.search(t):
        stat['subsup'].append(q)
    for f in ('images', 'option_images', 'material_images'):
        for s in (q.get(f) or []):
            if IMG.search(str(s)):
                stat['mat_img'].append(q)
                break

print('A. 含 LaTeX 命令（\\( \\) \\frac \\sqrt …）: %d 道' % len(stat['latex']))
for q in stat['latex'][:5]:
    m = LTX.search(text_of(q))
    i = m.start()
    print('   %-12s …%s…' % (q['id'], text_of(q)[max(0, i - 25):i + 55].replace('\n', ' ')))

print('\nB. 没有 LaTeX、但有裸上下标（a_n  2^10）: %d 道' % len(stat['subsup']))
for q in stat['subsup'][:5]:
    m = SUBSUP.search(text_of(q))
    i = m.start()
    print('   %-12s …%s…' % (q['id'], text_of(q)[max(0, i - 20):i + 45].replace('\n', ' ')))

print('\nC. 题干/选项/材料里挂公式图: %d 道' % len(stat['mat_img']))
for q in stat['mat_img'][:5]:
    print('   %-12s images=%s mat_imgs=%s' % (q['id'], (q.get('images') or [])[:1], (q.get('material_images') or [])[:1]))
