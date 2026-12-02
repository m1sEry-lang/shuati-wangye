# -*- coding: utf-8 -*-
"""修复：给缺失材料的题补回材料；补不回来的标记缺陷，从可计分池剔除。

背景（2026-12-01）
------------------
小考里抽到 exam5-073「A线路客运量比D线路客运量多百分之多少？」，题干没有任何
数据，材料栏是空的，根本没法作答。

追查下来是两个独立的源头问题：
  1. exam4 从开源题库导入时，材料是独立表 materials，题目只存 material_ref 引用。
     导入脚本只读了 questions.material 这个字段（大部分是空的），没去 join
     materials 表，于是整组资料分析题、逻辑推理题组的共用条件全丢了。
  2. exam5 是网络题库人工核对入库的，抓取模板只有「题干/选项/答案/解析」四件套，
     题目原本带表格的话，表格压根没被抓下来。

本脚本做两件事：
  A. 能从源库（kaogong.db）取回纯文字材料的，补上 material。
  B. 取不回来的（源库断链 / 材料里关键数据在图片里 / 源库完全没有），
     写入 defects，让 data.js 的 isDoubtful 和 gen-exam-pool.mjs 把它排除出
     可计分池，用户不会再抽到。

用法：
    python _build/fix-materials.py           # 只报告，不写文件
    python _build/fix-materials.py --apply   # 真正写入
"""
import io
import json
import os
import re
import sqlite3
import sys

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
DB = os.path.join(os.environ.get('TEMP', '/tmp'), 'gkdb', 'kaogong.db')
TARGETS = [('app/src/data', True), ('_build/data', True)]

FILES = ['exam1', 'exam2', 'exam3', 'exam4', 'exam5']

# 材料里关键数据在图片上，剥掉图就答不了 → 不补，直接标缺陷
IMAGE_DEPENDENT = {'exam4-219', 'exam4-1001', 'exam4-1010'}
# 源库 material_ref 断链、源库也没这题 → 补不回来
UNRECOVERABLE = {'exam4-117', 'exam4-137', 'exam4-184', 'exam4-222', 'exam4-234', 'exam5-073'}

DEFECT_TEXT = '缺材料：原题的表格/资料未随题入库，单独看题干无法作答'

# 解析里明确指向"第几段材料 / 统计表 / 统计图 / 已知条件"的，才是真材料题。
# 源库的 material 字段本身存在错配（有题目的材料是别的题的原文），
# 光看"材料非空"会补进一堆张冠李戴的内容，必须用这个条件兜住。
REF_PAT = re.compile(
    r'定位(?:文字材料|统计表|统计图|表格|图形|材料)'
    r'|根据(?:上述|已知|上述所列|以下)?条件'
    r'|由(?:上述)?条件'
    r'|表格中|统计表中|材料中'
    r'|(?<!定)表中(?:数据)?可知|图中(?:数据)?可知'
    r'|由表可知|由图可知|读图可知'
)


def norm(x):
    return re.sub(r'[\s\u00a0\u3000（）()．.、，,。；;：:＿_]+', '', x or '')


def to_plain(html):
    """材料 HTML → 纯文本，与库内已有 material 的格式保持一致"""
    h = re.sub(r'<img[^>]*>', '', html or '')
    h = re.sub(r'</p>\s*<p[^>]*>', '\n', h)
    h = re.sub(r'<br\s*/?>', '\n', h)
    h = re.sub(r'<[^>]+>', '', h)
    for a, b in [('&nbsp;', ' '), ('&amp;', '&'), ('&lt;', '<'), ('&gt;', '>'), ('&quot;', '"'), ('&#39;', "'")]:
        h = h.replace(a, b)
    h = re.sub(r'[ \t]{2,}', ' ', h)
    return re.sub(r'\n{3,}', '\n\n', h).strip()


def read_array(path):
    raw = io.open(path, encoding='utf-8').read()
    for k in range(len(raw)):
        if raw[k] == '[':
            try:
                return json.JSONDecoder().raw_decode(raw[k:])[0]
            except ValueError:
                pass
    return []


def build_src_index():
    db = sqlite3.connect(DB)
    cur = db.cursor()
    mats = {}
    for mid, body in cur.execute('select mid, body from materials'):
        mats[mid] = body or ''
    ref_count = {}
    rows = list(cur.execute('select id, stem, material, material_ref from questions'))
    for _q, _s, _m, ref in rows:
        if ref:
            ref_count[ref] = ref_count.get(ref, 0) + 1
    idx = {}
    for qid, stem, mat, ref in rows:
        body = mat or mats.get(ref) or ''
        key = norm(stem)
        if not key:
            continue
        old = idx.get(key)
        if old is None or len(body) > len(old[1]):
            idx[key] = (qid, body, ref, ref_count.get(ref, 0))
    return idx


def js_string(s):
    return json.dumps(s, ensure_ascii=False)


def patch_file(path, patches):
    """在 JS 数组文本里按题目 id 定位，替换该对象的 material / defects 字段"""
    src = io.open(path, encoding='utf-8').read()
    changed = 0
    for qid, fields in patches.items():
        m = re.search(r'"id":\s*"' + re.escape(qid) + r'"', src)
        if not m:
            print('    ! 找不到 %s' % qid)
            continue
        start = m.start()
        nxt = re.search(r'\n\s*\{\s*\n\s*"id":', src[start:])
        end = start + nxt.start() if nxt else len(src)
        seg = src[start:end]
        for key, value in fields.items():
            # 注意：替换串必须用函数形式。json 文本里的 \n 是「反斜杠+n」两个字符，
            # 直接当替换模板传给 re.sub 会被解释成真实换行，把 JSON 字符串拦腰截断。
            if key == 'material':
                new, cnt = re.subn(r'"material":(\s*)null',
                                   lambda _m: '"material": ' + js_string(value), seg, count=1)
            elif key == 'defects':
                new, cnt = re.subn(r'"defects":\s*\[\s*\]',
                                   lambda _m: '"defects": ' + js_string(value), seg, count=1)
            else:
                continue
            if cnt:
                seg = new
                changed += 1
        src = src[:start] + seg + src[end:]
    io.open(path, 'w', encoding='utf-8', newline='').write(src)
    return changed


def main():
    apply = '--apply' in sys.argv
    if not os.path.exists(DB):
        print('源库不存在，无法补材料：' + DB)
        return 1

    idx = build_src_index()
    print('源库索引 %d 条' % len(idx))

    # 先把所有本地题连同源库材料一起收集起来，方便第二轮"整组补齐"
    local = []
    for name in FILES:
        p = os.path.join(ROOT, 'app/src/data', name + '-data.js')
        if not os.path.exists(p):
            continue
        arr = read_array(p)
        for q in arr or []:
            if q.get('material') or q.get('images') or q.get('material_images'):
                continue
            s = idx.get(norm(q.get('stem')))
            local.append({'q': q, 'id': q['id'], 'body': to_plain(s[1]) if s else '',
                          'key': norm(s[1]) if s else ''})

    # 第一轮：解析明确引用材料/已知条件 → 认定这份材料可信
    seeds = {}
    for it in local:
        q = it['q']
        if len(it['body']) < 60:
            continue
        if not REF_PAT.search((q.get('explanation') or '') + (q.get('stem') or '')):
            continue
        if len((q.get('stem') or '').strip()) >= 80:
            continue
        seeds[it['key']] = it['body']

    # 第二轮：同一份材料的其他小题一起补，否则整组只补一半照样答不了
    fill, flag = {}, {}
    for it in local:
        qid, q = it['id'], it['q']
        if qid in UNRECOVERABLE or qid in IMAGE_DEPENDENT:
            flag[qid] = [DEFECT_TEXT]
            continue
        if not it['body']:
            continue
        if it['key'] not in seeds:
            continue
        if len((q.get('stem') or '').strip()) >= 80:
            continue
        if norm(it['body'])[:12] and norm(it['body'])[:12] in norm(q.get('stem') or ''):
            continue
        fill[qid] = it['body']

    print('\n== 可补材料：%d 道' % len(fill))
    for qid, body in sorted(fill.items()):
        print('   %-12s %4d字  %s' % (qid, len(body), body[:40].replace('\n', ' ')))
    print('\n== 标记缺陷（补不回来）：%d 道' % len(flag))
    for qid in sorted(flag):
        print('   ' + qid)

    if not apply:
        print('\n（演练模式，未写文件。加 --apply 生效）')
        return 0

    patches = {k: {'material': v} for k, v in fill.items()}
    for k, v in flag.items():
        patches.setdefault(k, {})['defects'] = v

    for sub, _ in TARGETS:
        p = os.path.join(ROOT, sub, 'exam4-data.js')
        if not os.path.exists(p):
            continue
        # exam5 的补丁单独拆开，避免往不存在的 id 上写
        p4 = {k: v for k, v in patches.items() if k.startswith('exam4-')}
        n = patch_file(p, p4)
        print('\n%s/exam4-data.js 改写 %d 处' % (sub, n))
        p5 = os.path.join(ROOT, sub, 'exam5-data.js')
        if os.path.exists(p5):
            n5 = patch_file(p5, {k: v for k, v in patches.items() if k.startswith('exam5-')})
            print('%s/exam5-data.js 改写 %d 处' % (sub, n5))
    return 0


if __name__ == '__main__':
    sys.exit(main())
