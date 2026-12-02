# -*- coding: utf-8 -*-
"""统计我们库里"题干带图"的题，其中多少是公式图（flag=tex）。
公式图 = 图是算式，应该转文本；其他图 = 几何/图表，必须留图。
"""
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


def norm(x):
    return re.sub(r'[\s\u00a0\u3000（）()．.、，,。；;：:＿_]+', '', x or '')


ALL = []
for n in ['exam1', 'exam2', 'exam4', 'exam5']:
    for q in load(n):
        q['_s'] = n
        ALL.append(q)

db = sqlite3.connect(DB)
cur = db.cursor()


def strip_html(s):
    """导入时把 <img> 和标签都剥掉了，所以要先还原成同样的形态才能对上"""
    s = re.sub(r'<img[^>]*>', '', s or '')
    s = re.sub(r'<[^>]+>', '', s)
    return s


src = {}
for qid, stem in cur.execute('select id, stem from questions'):
    src[norm(strip_html(stem))[:60]] = stem or ''

with_img = [q for q in ALL if (q.get('images') or [])]
print('库里题干带图的题：%d 道' % len(with_img))

tex_only, other, unknown = [], [], []
for q in with_img:
    s = src.get(norm(q.get('stem'))[:60])
    if not s:
        unknown.append(q)
        continue
    imgs = re.findall(r'<img[^>]*>', s)
    if imgs and all('flag="tex"' in i for i in imgs):
        tex_only.append(q)
    elif any('flag="tex"' in i for i in imgs):
        other.append(q)
    else:
        other.append(q)

print('  纯公式图（全部 img 都是 tex）：%d 道' % len(tex_only))
print('  含真图形或混合：%d 道' % len(other))
print('  源库没匹配上：%d 道' % len(unknown))

# 源库 HTML 里公式图的位置：句中内联的
inline = 0
for q in tex_only:
    s = src.get(norm(q.get('stem'))[:60]) or ''
    for m in re.finditer(r'<img[^>]*flag="tex"[^>]*>', s):
        before = s[:m.start()].rstrip()
        after = s[m.end():].lstrip()
        if before and after and re.search(r'[\u4e00-\u9fa5]', before[-8:]) and re.search(r'[\u4e00-\u9fa5]', after[:8]):
            inline += 1
            break
print('  其中公式图夹在句子中间（会读成断句）：%d 道' % inline)

print('\n=== 纯公式图抽样（这些最该转文本）===')
for q in tex_only[:12]:
    print('  %-12s %s' % (q['id'], str(q['stem'])[:62].replace('\n', ' ')))

print('\n=== 源库 HTML 样例（看公式图嵌在哪儿）===')
for q in tex_only[:3]:
    s = src.get(norm(q.get('stem'))[:60]) or ''
    print('  %s:' % q['id'], s[:220].replace('\n', ' '))
