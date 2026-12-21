"""낱말 바꾸기 도우미: 받침이 달라지면 뒤에 붙은 조사도 맞춰 바꾼다."""
import re
def batchim(w):
    c = ord(w[-1]) - 0xAC00
    return c % 28 if 0 <= c < 11172 else (0 if w[-1] in 'aeiouyAEIOUY' or not w[-1].isalpha() else 1)
TO_B = [('가', '이'), ('를', '을'), ('는', '은'), ('와', '과'), ('야', '아'), ('랑', '이랑'), ('로', '으로'), ('라', '이라'), ('여', '이여'), ('나', '이나'), ('든', '이든')]
TO_N = [('이', '가'), ('을', '를'), ('은', '는'), ('과', '와'), ('아', '야'), ('이랑', '랑'), ('으로', '로'), ('이라', '라'), ('이여', '여'), ('이나', '나'), ('이든', '든')]
END = r'(?![가-힣])'
def swap(s, old, new):
    bo, bn = batchim(old), batchim(new)
    if bool(bo) != bool(bn):
        for a, b in (TO_B if bn else TO_N):
            if bn and a == '로' and bn == 8: continue  # ㄹ 받침 뒤는 「로」
            s = re.sub(re.escape(old) + a + END, new + b, s)
    elif bo and bn and (bo == 8) != (bn == 8):  # ㄹ 받침 ↔ 다른 받침: (으)로만 다름
        s = re.sub(re.escape(old) + ('로' if bo == 8 else '으로') + END, new + ('으로' if bo == 8 else '로'), s)
    return s.replace(old, new)
def apply(s, pairs):
    for a, b in pairs: s = swap(s, a, b)
    return s
