# -*- coding: utf-8 -*-
"""排查：题目/解析里提到图，但数据里没有图的题；并核对源库能否把图找回来。"""
import io
import json
import os
import re
import sqlite3

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
DATA = os.path.join(ROOT, 'app', 'src', 'data')
DB = os.path.join(os.environ.get('TEMP', '/tmp'), 'gkdb', 'kaogong.db')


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
for n in ['exam1', 'exam2', 'exam4', 'exam5']:
    for q in load(n):
        q['_s'] = n
        ALL.append(q)

STEM_IMG = re.compile(r'如图|如下图|如上图|下图所示|上图所示|图中|见图|（图略）|\(图略\)|图[1-9１２３]\b')
EXPL_IMG = re.compile(r'如图|如下图|如上图|下图|上图|（图略）|\(图略\)')

print('全库 %d 道\n' % len(ALL))

# A: 题干提到图但没有图
a = []
for q in ALL:
    if q.get('images') or q.get('material_images'):
        continue
    if STEM_IMG.search(str(q.get('stem') or '')):
        a.append(q)
print('A. 题干提到图、但没有图：%d 道' % len(a))
for q in a[:15]:
    print('   %-12s %s' % (q['id'], str(q['stem'])[:56].replace('\n', ' ')))

# B: 解析里出现"（图略）"——那是数学格式规整时把 [图] 换掉的
b = [q for q in ALL if '（图略）' in str(q.get('explanation') or '')]
print('\nB. 解析是"（图略）"：%d 道' % len(b))
for q in b[:10]:
    print('   %-12s %s' % (q['id'], str(q['stem'])[:50].replace('\n', ' ')))

# C: 源库能不能找到图
if os.path.exists(DB):
    db = sqlite3.connect(DB)
    cur = db.cursor()
    cols = [r[1] for r in cur.execute('PRAGMA table_info(questions)')]
    print('\n源库 questions 有 img_refs=%s has_image=%s' % ('img_refs' in cols, 'has_image' in cols))

    def norm(x):
        return re.sub(r'[\s\u00a0\u3000（）()．.、，,。；;：:＿_]+', '', x or '')

    idx = {}
    for row in cur.execute('select id, stem, img_refs, has_image from questions'):
        k = norm(row[1])[:60]
        if k:
            idx[k] = (row[0], row[2], row[3])
    hit = 0
    for q in a + b:
        k = norm(q.get('stem'))[:60]
        s = idx.get(k)
        if s and (s[1] or s[2]):
            hit += 1
            if hit <= 10:
                print('   可查源库：%-12s img_refs=%s has_image=%s' % (q['id'], str(s[1])[:40], s[2]))
    print('   其中源库标了有图的：%d 道' % hit)
