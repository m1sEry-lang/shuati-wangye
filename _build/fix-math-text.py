# -*- coding: utf-8 -*-
"""按《纯文本数学书写规范》改写题库文本。

规范（2026-12-02 与用户确认）
  1 上下标用 Unicode：n²、aₙ、S₈、2ⁿ⁻¹；多字符下标无法表达时退回 _
  2 根号写 √()，不用 sqrt
  3 去掉方括号占位（公式图 OCR 成文本后的残渣，不是数学符号）
  4 运算符统一：∗→×、／→/、...→…、~→～、−→-
  5 分式分母含运算符时加括号——依赖语义，本脚本不碰，只报告

不动的
  - U+00A0：340 道是「（    ）」括号里的留白，改了版面就散
  - 变量紧跟数字（n2 / Q1 / A2）：纯正则分不清上标和编号，全部转人工
  - LaTeX 定界：逐条人工展开

用法
    python _build/fix-math-text.py            # 演练，只出报告
    python _build/fix-math-text.py --apply    # 写入两份数据
"""
import io
import json
import os
import re
import sys

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
DIRS = ['app/src/data', '_build/data']
# 线上 index.html 只加载 exam1/2/4/5（bank 系列已并入 exam4，不再引用），
# 所以只改这四个，不去碰历史遗留数据
NAMES = ['exam1', 'exam2', 'exam4', 'exam5']

SUB = {'0': '₀', '1': '₁', '2': '₂', '3': '₃', '4': '₄', '5': '₅', '6': '₆', '7': '₇', '8': '₈', '9': '₉',
       'a': 'ₐ', 'e': 'ₑ', 'h': 'ₕ', 'i': 'ᵢ', 'j': 'ⱼ', 'k': 'ₖ', 'l': 'ₗ', 'm': 'ₘ', 'n': 'ₙ',
       'o': 'ₒ', 'p': 'ₚ', 'r': 'ᵣ', 's': 'ₛ', 't': 'ₜ', 'u': 'ᵤ', 'v': 'ᵥ', 'x': 'ₓ',
       '+': '₊', '-': '₋', '=': '₌', '(': '₍', ')': '₎'}
SUP = {'0': '⁰', '1': '¹', '2': '²', '3': '³', '4': '⁴', '5': '⁵', '6': '⁶', '7': '⁷', '8': '⁸', '9': '⁹',
       '+': '⁺', '-': '⁻', '=': '⁼', '(': '⁽', ')': '⁾', 'n': 'ⁿ', 'i': 'ⁱ'}


def map_chars(s, table):
    out = []
    for ch in s:
        if ch not in table:
            return None
        out.append(table[ch])
    return ''.join(out)


RX_ZERO = re.compile('[\u200b\u200c\u200d\ufeff]')
RX_BRACKET = re.compile(r'\[([^\[\]\n]{0,200}?)\]')
RX_SQRT = re.compile(r'sqrt\s*\(', re.I)
RX_ELLIP = re.compile(r'\.\.\.')
# 下标只认两种：_{...} 里的全部内容，或者紧跟的连续字母数字。
# 不能把 "+k" 也吞进去——w_n+k 是 w 下标 n 再加 k，不是 w 的下标 n+k。
RX_SUB = re.compile(r'_(?:\{([^{}]{1,12})\}|([A-Za-z0-9]+))')
RX_SUP = re.compile(r'\^(?:\{([^{}]{1,12})\}|([A-Za-z0-9]+))')

HITS = {}


def bump(k, n=1):
    HITS[k] = HITS.get(k, 0) + n


def convert(text):
    if not text:
        return text, []
    t = text
    log = []

    n = len(RX_ZERO.findall(t))
    if n:
        t = RX_ZERO.sub('', t)
        bump('删除零宽字符')
        log.append('零宽字符×%d' % n)

    # 方括号占位：去括号留内容。单独处理 [图]，否则会剩下一个光秃秃的"图"字
    n = 0

    def drop_bracket(m):
        nonlocal n
        n += 1
        return m.group(1)

    def bracket_repl(m):
        inner = m.group(1)
        if inner.strip() in ('图', '图片', '示意图', '下图', '上图'):
            bump('图占位→（图略）')
            return '（图略）'
        return drop_bracket(m)
    t2 = RX_BRACKET.sub(bracket_repl, t)
    if n:
        t = t2
        bump('去方括号占位', n)
        log.append('方括号×%d' % n)

    # 兜底：源数据里有一批方括号"开了没关"（原解析把算式包在 [] 里，右括号丢了
    # 或被截断），配对正则吃不到，这里统一清掉。区间记号 [a,b] 会变成 a,b，可读。
    if '[' in t or ']' in t:
        bump('残留方括号(兜底删除)')
        t = t.replace('[', '').replace(']', '')
        log.append('残括号')

    n = len(RX_SQRT.findall(t))
    if n:
        t = RX_SQRT.sub('√(', t)
        bump('sqrt→√', n)
        log.append('sqrt×%d' % n)

    if '∗' in t:
        bump('∗→×', t.count('∗'))
        t = t.replace('∗', '×')
        log.append('∗')

    if '／' in t:
        bump('／→/', t.count('／'))
        t = t.replace('／', '/')
        log.append('全角斜杠')

    if '−' in t:
        bump('−→-', t.count('−'))
        t = t.replace('−', '-')
        log.append('数学减号')

    n = len(RX_ELLIP.findall(t))
    if n:
        t = RX_ELLIP.sub('…', t)
        bump('...→…', n)
        log.append('三点省略')

    if '~' in t:
        bump('~→～', t.count('~'))
        t = t.replace('~', '～')
        log.append('波浪号')

    # 下标：只有全部字符都有对应 Unicode 才转，否则原样保留（如 S_AB）
    def sub_repl(m):
        s = m.group(1) if m.group(1) is not None else m.group(2)
        r = map_chars(s, SUB)
        if r is None:
            bump('下标·无对应字符(保留)')
            return m.group(0)
        bump('_下标→Unicode')
        return r
    t = RX_SUB.sub(sub_repl, t)

    def sup_repl(m):
        s = m.group(1) if m.group(1) is not None else m.group(2)
        r = map_chars(s, SUP)
        if r is None:
            bump('上标·无对应字符(保留)')
            return m.group(0)
        bump('^幂→Unicode')
        return r
    t = RX_SUP.sub(sup_repl, t)

    return t, log


def read_array(path):
    s = io.open(path, encoding='utf-8').read()
    for k in range(len(s)):
        if s[k] == '[':
            try:
                return json.JSONDecoder().raw_decode(s[k:])[0]
            except ValueError:
                pass
    return []


RX_STR = r'"(?:[^"\\]|\\.)*"'


def replace_in_object(seg, field, newval):
    if field == 'options':
        pat = re.compile(r'("options":\s*)\[[\s\S]*?\]')
        return pat.subn(lambda m: m.group(1) + json.dumps(newval, ensure_ascii=False), seg, count=1)
    pat = re.compile(r'("%s":\s*)%s' % (field, RX_STR))
    return pat.subn(lambda m: m.group(1) + json.dumps(newval, ensure_ascii=False), seg, count=1)


def process_file(path, apply):
    raw = io.open(path, encoding='utf-8').read()
    arr = read_array(path)
    if not arr:
        return 0, 0
    changed_ids = []
    diffs = []
    for q in arr:
        if not isinstance(q, dict):
            continue
        qid = q.get('id')
        edits = {}
        for field in ['stem', 'explanation', 'material']:
            old = q.get(field) or ''
            new, log = convert(old)
            # 用"文本真的变了"判断，而不是看日志。日志只是给人看的，
            # 一旦某条规则忘了写日志，就会整题被漏掉（踩过）。
            if new != old:
                edits[field] = new
                diffs.append((qid, field, old, new, log or ['文本变化']))
        oldopts = q.get('options') or []
        if oldopts:
            newopts = []
            touched = False
            for o in oldopts:
                new, log = convert(str(o))
                if new != str(o):
                    touched = True
                newopts.append(new)
            if touched:
                edits['options'] = newopts
                diffs.append((qid, 'options', ' / '.join(map(str, oldopts)), ' / '.join(newopts), ['选项']))
        if not edits:
            continue
        changed_ids.append(qid)
        if not apply:
            continue
        m = re.search(r'"id":\s*"%s"' % re.escape(qid), raw)
        if not m:
            continue
        start = m.start()
        nxt = re.search(r'\n\s*\{\s*\n\s*"id":', raw[start:])
        end = start + nxt.start() if nxt else len(raw)
        seg = raw[start:end]
        for field, val in edits.items():
            seg, _ = replace_in_object(seg, field, val)
        raw = raw[:start] + seg + raw[end:]

    if apply and changed_ids:
        io.open(path, 'w', encoding='utf-8', newline='').write(raw)
    return len(changed_ids), diffs


def main():
    apply = '--apply' in sys.argv
    all_diffs = []
    total = 0
    for d in DIRS:
        for n in NAMES:
            p = os.path.join(ROOT, d, n + '-data.js')
            if not os.path.exists(p):
                continue
            cnt, diffs = process_file(p, apply)
            if cnt:
                print('%-26s 改写 %4d 道' % (d + '/' + n, cnt))
                total += cnt
                if d == 'app/src/data':
                    all_diffs += diffs

    print('\n=== 规则命中次数 ===')
    for k, v in sorted(HITS.items(), key=lambda x: -x[1]):
        print('  %-24s %5d' % (k, v))

    print('\n=== 改动样例（前 24 条）===')
    for qid, field, old, new, log in all_diffs[:24]:
        print('\n  %s · %s  [%s]' % (qid, field, '、'.join(log)))
        # 找出第一处差异附近
        i = 0
        while i < min(len(old), len(new)) and old[i] == new[i]:
            i += 1
        s = max(0, i - 22)
        print('    旧：…%s…' % old[s:i + 30].replace('\n', ' '))
        print('    新：…%s…' % new[s:i + 30].replace('\n', ' '))

    print('\n合计改动 %d 道（app/src/data 口径）' % len({d[0] for d in all_diffs}))
    if not apply:
        print('\n（演练模式，未写文件。加 --apply 生效）')
    return 0


if __name__ == '__main__':
    sys.exit(main())
