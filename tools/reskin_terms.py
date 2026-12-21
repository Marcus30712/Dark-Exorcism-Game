#!/usr/bin/env python3
"""조선판 낱말을 어둠 퇴마록 낱말로 바꾼다(조사까지). 한 번 쓰고 남겨 두는 기록용 도구.
  요괴→괴물 · 보패→유물 (받침이 생겨 조사가 바뀜) · 엽전→실링 · 주막→선술집 · 떡→빵
쓰임: python3 tools/reskin_terms.py 파일..."""
import re, sys, pathlib
JOSA = [('가', '이'), ('를', '을'), ('는', '은'), ('와', '과'), ('야', '아'), ('랑', '이랑'), ('라', '이라'), ('다', '이다'), ('였', '이었'), ('여', '이여'), ('나', '이나'), ('든', '이든'), ('면', '이면')]
def swap(s, old, new):
    # 조사가 붙은 꼴 먼저(뒤에 한글이 더 이어지지 않을 때만 조사로 본다: 「요괴가」○ 「요괴가죽」×)
    for a, b in JOSA:
        s = re.sub(old + a + r'(?![가-힣])', new + b, s)
    return s.replace(old, new)
def conv(s):
    s = swap(s, '요괴', '괴물')
    s = swap(s, '보패', '유물')
    s = re.sub(r'엽전 ?(\{[^}]+\}|[\d,]+) ?닢', r'\1실링', s)
    s = re.sub(r'(\{[^}]+\}|[\d,]+) ?닢', r'\1실링', s)
    s = s.replace('엽전', '실링').replace('주막', '선술집')
    s = re.sub(r'(?<![가-힣])떡(?![가-힣])', '빵', s)
    for a, b in [('떡을', '빵을'), ('떡은', '빵은'), ('떡이', '빵이'), ('떡·', '빵·'), ('떡과', '빵과'), ('떡 ', '빵 '), ('떡도', '빵도'), ('떡의', '빵의'), ('떡에', '빵에'), ('떡으로', '빵으로')]:
        s = s.replace(a, b)
    return s
if __name__ == '__main__':
    n = 0
    for f in sys.argv[1:]:
        p = pathlib.Path(f); s = p.read_text(encoding='utf8'); t = conv(s)
        if t != s: p.write_text(t, encoding='utf8'); n += 1
    print('바뀐 파일', n)
