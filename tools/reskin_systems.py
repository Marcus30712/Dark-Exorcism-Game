#!/usr/bin/env python3
"""출정 장치의 낱말을 서양판 짝으로(1차: 통째로 바꿔도 되는 낱말). 기록용 도구."""
import sys, glob, pathlib, re
sys.path.insert(0, 'tools'); from reskin_lib import apply
PAIRS = [('도사 전우치', '떠돌이 마술사'), ('전우치', '마술사'), ('분신술', '분신 마술'), ('도술', '마술'), ('금강불괴', '강철 살갗'),
 ('성황당', '점성술 천막'), ('쌍신 축복', '쌍성의 가호'), ('쌍신', '쌍성'), ('신령의 축복', '별자리의 가호'), ('신령', '별자리'), ('신내림', '성좌의 부름'),
 ('도깨비 샛길', '요정 샛길'), ('도깨비 보물', '요정의 보물'), ('점괘 패', '타로 카드'), ('흉괘', '불길한 카드'), ('점괘', '타로'),
 ('산통 흔들기', '카드 섞기'), ('액운', '불운'), ('퇴마사 본부', '퇴마사 클럽'), ('본부', '클럽'), ('막걸리', '브랜디'), ('정표', '기념품'),
 ('수련 도장', '수련장'), ('귀신', '유령'), ('풍백', '실프'), ('우사', '운디네'), ('운사', '님부스')]
if __name__ == '__main__':
    n = 0
    for f in [f for g in ['src/js/*.js', 'src/shell.html', 'tests/unit/*.test.js', 'tests/lib/*.js', 'tests/browser/*.py'] for f in glob.glob(g)]:
        p = pathlib.Path(f); s = p.read_text(encoding='utf8'); t = apply(s, PAIRS)
        t = re.sub(r'(?<!어둠 )퇴마록', '퇴마 수첩', t)
        if t != s: p.write_text(t, encoding='utf8'); n += 1
    print('바뀐 파일', n)
