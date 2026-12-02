# -*- coding: utf-8 -*-
"""诊断：找出"需要材料但当库没材料"的题

判定思路
--------
资料分析 / 逻辑推理这类"题组题"的形态非常固定：
  题干极短（"以下说法正确的是""下列哪项是不可能的"），
  选项是整句（≥3 个选项超过 15 字）。
普通单选/填空/选词填空不会长这样（选词填空是题干长、选项短）。
所以用「题干 ≤42 字 且 至少 3 个选项 ≥15 字」就能精准圈出来，
不会像关键词匹配那样误伤"下列选项中"之类。

对圈出来的题，再到原始题库（kaogong.db）里按完整题干反查材料：
  questions.material 或 materials.body（通过 material_ref 关联）
"""
import io
import json
import os
import re
import sqlite3
import sys

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
DATA = os.path.join(ROOT, 'app', 'src', 'data')
DB = os.path.join(os.environ.get('TEMP', '/tmp'), 'gkdb', 'kaogong.db')


def load_data(name):
    p = os.path.join(DATA, name + '-data.js')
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


def main():
    if not os.path.exists(DB):
        print('源库不存在：' + DB)
        return 1

    db = sqlite3.connect(DB)
    cur = db.cursor()
    mats = {}
    for mid, body in cur.execute('select mid, body from materials'):
        mats[mid] = body or ''

    # 完整题干 → (源题 id, 材料正文, material_ref, 共享该 ref 的题数)
    ref_count = {}
    rows = list(cur.execute('select id, stem, material, material_ref from questions'))
    for _qid, _stem, _mat, ref in rows:
        if ref:
            ref_count[ref] = ref_count.get(ref, 0) + 1

    src = {}
    for qid, stem, mat, ref in rows:
        body = mat or mats.get(ref) or ''
        key = norm(stem)
        if not key:
            continue
        old = src.get(key)
        if old is None or len(body) > len(old[1]):
            src[key] = (qid, body, ref, ref_count.get(ref, 0))

    print('源库题 %d 道，材料 %d 份，索引 %d 条' % (len(rows), len(mats), len(src)))

    out = []
    for f in ['exam1', 'exam2', 'exam3', 'exam4', 'exam5']:
        try:
            qs = load_data(f)
        except FileNotFoundError:
            continue
        for q in qs:
            if q.get('material') or q.get('images') or q.get('material_images'):
                continue
            st = (q.get('stem') or '').strip()
            op = q.get('options') or []
            long_opt = sum(1 for o in op if len((o or '').strip()) >= 15)
            if len(st) > 42 or long_opt < 3 or len(op) < 3:
                continue
            s = src.get(norm(st))
            out.append({
                'id': q['id'], 'src': f, 'stem': st,
                'src_id': s[0] if s else None,
                'body': s[1] if s else '',
                'ref': s[2] if s else None,
                'share': s[3] if s else 0,
            })

    print('\n=== 题干短 + 选项长、本地无材料：%d 道 ===' % len(out))
    fixable = [x for x in out if len(x['body']) >= 30]
    bare = [x for x in out if len(x['body']) < 30]
    print('  源库能查到材料：%d' % len(fixable))
    print('  源库也查不到　：%d' % len(bare))
    for x in fixable:
        print('   [可补] %-12s share=%-3d %4d字 %s' % (x['id'], x['share'], len(x['body']), x['stem'][:34]))
    for x in bare:
        print('   [缺]   %-12s %s' % (x['id'], x['stem'][:46]))

    with io.open(os.path.join(ROOT, '_build', 'material-report.json'), 'w', encoding='utf-8') as fh:
        json.dump({'fixable': fixable, 'bare': bare}, fh, ensure_ascii=False, indent=1)
    print('\n报告已写 _build/material-report.json')
    return 0


if __name__ == '__main__':
    sys.exit(main())
