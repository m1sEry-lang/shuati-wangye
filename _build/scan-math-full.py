# -*- coding: utf-8 -*-
"""动手前的全量扫描：把题库里所有"纯文本数学"的退化形态一次查清。

分三档，因为自动化边界不同：
  [确定] 只有一个正确写法，可以脚本直接改
  [待判] 同一写法在不同语境里含义不同，必须带条件判断（Q1 是季度、Q₂ 才是下标）
  [人工] 依赖语义（分式要不要加括号、LaTeX 怎么展开）

输出 _build/math-scan-report.json 供转换脚本消费。
"""
import io
import json
import os
import re
from collections import Counter, OrderedDict

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
DATA = os.path.join(ROOT, 'app', 'src', 'data')
OUT = os.path.join(ROOT, '_build', 'math-scan-report.json')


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

FIELDS = ['stem', 'explanation', 'material']


def texts(q):
    """返回 [(字段名, 文本)]，选项逐条给"""
    out = [(f, str(q.get(f) or '')) for f in FIELDS]
    for i, o in enumerate(q.get('options') or []):
        out.append(('options[%d]' % i, str(o)))
    return out


def joined(q):
    return '\n'.join(t for _, t in texts(q))


# ---------------- 模式表 ----------------
# level: fix=确定修 / judge=待判 / manual=人工
CASES = OrderedDict()

CASES['零宽字符(U+200B/200C/200D/FEFF)'] = dict(
    level='fix', pat=re.compile('[\u200b\u200c\u200d\ufeff]'), to='（删除）',
    why='不可见字符，会让复制、搜索、字数统计全部出错')

CASES['全角不换行空格(U+00A0)'] = dict(
    level='fix', pat=re.compile('\u00a0'), to=' ',
    why='跟普通空格看起来一样，但分词、比较会失败')

CASES['星号运算符 ∗(U+2217)'] = dict(
    level='fix', pat=re.compile('∗'), to='×',
    why='U+2217 不是乘号，多数中文字体里字形偏上')

CASES['全角斜杠 ／'] = dict(
    level='fix', pat=re.compile('／'), to='/',
    why='全角斜杠宽度是半个字的两倍，算式里会断开')

CASES['文本根号 sqrt(...)'] = dict(
    level='fix', pat=re.compile(r'sqrt\s*\(', re.I), to='√(',
    why='数学式里不该出现函数名')

CASES['三点省略号 ...'] = dict(
    level='fix', pat=re.compile(r'\.\.\.'), to='…',
    why='中文正文用三点会跟句号混淆')

CASES['数学减号 −(U+2212)'] = dict(
    level='judge', pat=re.compile('−'), to='-',
    why='正式算式该用 −，但全库 652 道已统一用 -，混用更乱')

CASES['文本不等式 != <= >='] = dict(
    level='fix', pat=re.compile(r'!=|<=|>='), to='≠/≤/≥',
    why='编程写法，题目里应使用数学符号')

CASES['LaTeX 定界 \\( \\)'] = dict(
    level='manual', pat=re.compile(r'\\\(|\\\)|\\\[|\\\]|\\frac|\\begin\{'), to='',
    why='需要逐条展开成可读算式')

CASES['方括号包数学式'] = dict(
    level='fix', pat=re.compile(r'\[([^\[\]\n]{0,120}?)\]'), to='去括号',
    why='当年公式图 OCR 成文本后的占位符，不是数学符号')

CASES['裸下划线下标 a_n'] = dict(
    level='fix', pat=re.compile(r'(?<![\\A-Za-z0-9])_\{?([A-Za-z0-9][A-Za-z0-9\-]*)\}?'), to='真下标',
    why='Unicode 有下标字符，单字符一律转')

CASES['裸脱字符幂 a^n'] = dict(
    level='fix', pat=re.compile(r'\^\{?([A-Za-z0-9\-+]+)\}?'), to='真上标',
    why='同上，幂次应转上标')

CASES['变量紧跟数字(疑似上标丢失) n2'] = dict(
    level='judge', pat=re.compile(r'(?<![A-Za-z0-9.])[a-zA-Z][2-9](?![0-9A-Za-z%℃])'), to='上标',
    why='n2 多为 n²，但 Q1/B2/A3 是编号不能动')

CASES['三位以上整数里的分组'] = dict(
    level='judge', pat=re.compile(r'(?<=\d),(?=\d{3}(?!\d))'), to='',
    why='千分位逗号与中文顿号混用')

CASES['度符号 º(U+00BA)'] = dict(
    level='fix', pat=re.compile('º'), to='°',
    why='º 是序数符号，角度该用 °')

CASES['波浪号 ~'] = dict(
    level='fix', pat=re.compile(r'~'), to='～',
    why='半角波浪号在中文里偏窄')

stats = OrderedDict()
detail = OrderedDict()
for name, cfg in CASES.items():
    hits = []
    for q in ALL:
        found = False
        for fname, t in texts(q):
            for m in cfg['pat'].finditer(t):
                found = True
                break
            if found:
                break
        if found:
            hits.append(q['id'])
    stats[name] = len(hits)
    detail[name] = hits

DIGIT = re.compile(r'[0-9０-９]')
math_like = [q for q in ALL if DIGIT.search(joined(q)) and re.search(r'[+\-×÷=<>≈≤≥^_/]', joined(q))]

print('全库 %d 道；正文含"数字+运算符"的算式题 %d 道\n' % (len(ALL), len(math_like)))
print('%-34s %6s  %s' % ('形态', '题数', '档位'))
print('-' * 62)
for name, cfg in CASES.items():
    print('%-34s %6d  %s' % (name, stats[name], cfg['level']))

print('\n=== 逐项样例 ===')
for name, cfg in CASES.items():
    ids = detail[name]
    if not ids:
        continue
    print('\n[%s] %d 道' % (name, len(ids)))
    shown = 0
    for q in ALL:
        if q['id'] not in ids or shown >= 3:
            continue
        for fname, t in texts(q):
            m = cfg['pat'].search(t)
            if m:
                seg = t[max(0, m.start() - 24):m.start() + 30].replace('\n', ' ')
                print('   %-12s %-12s …%s…' % (q['id'], fname, seg))
                shown += 1
                break

json.dump({k: {'level': CASES[k]['level'], 'count': stats[k], 'ids': detail[k],
               'why': CASES[k]['why'], 'to': CASES[k]['to']} for k in CASES},
          io.open(OUT, 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
print('\n报告已写 %s' % OUT)
