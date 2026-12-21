#!/usr/bin/env python3
"""괴물 그림을 새로 넣는다(v0.3): tools/monster_art_data.py의 격자 → src/js/01b_monster_art.js(몸틀) ·
02_data.js의 괴물별 몸틀·색 · 08_elites_by_act.js의 엘리트 장면. 능력치·행동은 건드리지 않는다. 다시 돌려도 같은 결과."""
import re, sys, json, pathlib
sys.path.insert(0, 'tools')
import monster_art_data as D
def arr(rows, ind): return '[\n' + ',\n'.join(ind + "  '%s'" % r for r in rows) + '\n' + ind + ']'
# 1) 몸틀 파일
out = ["/* 어둠 퇴마록 괴물 몸틀(v0.3). 조선퇴마록의 몸틀을 물려 쓰지 않고 괴물마다 새로 그렸다.",
       "   글자: A=주색 B=보조색(괴물 표의 A·B) · 나머지는 PAL. 격자는 tools/monster_art_data.py에서 만든다(직접 고치지 말 것). */",
       "Object.assign(TPL, {"]
out.append(',\n'.join("  %s: %s" % (k, arr(g, '  ')) for k, g in D.T.items())); out.append("});")
out.append("for (const k of %s) LEFT_FACING.add(k);" % json.dumps(D.LEFT)); out.append("")
pathlib.Path('src/js/01b_monster_art.js').write_text('\n'.join(out), encoding='utf8')
# 2) 괴물별 몸틀·색
p = pathlib.Path('src/js/02_data.js'); s = p.read_text(encoding='utf8'); nxt = re.compile(r"^  \w+: \{$|^\};", re.M)
for id, (t, A, B) in D.USE.items():
    m = re.search(r"^  %s: \{\n" % id, s, re.M); assert m, id
    a = m.end(); b = nxt.search(s, a).start(); blk = s[a:b]
    blk, c = re.subn(r"\bt: '\w+'", "t: '%s'" % t, blk, count=1); assert c == 1, (id, 't')
    blk, c = re.subn(r"\bA: '#[0-9a-fA-F]+'", "A: '%s'" % A, blk, count=1); assert c == 1, (id, 'A')
    if re.search(r"\bB: '#[0-9a-fA-F]+'", blk): blk = re.sub(r"\bB: '#[0-9a-fA-F]+'", "B: '%s'" % B, blk, count=1)
    else: blk = re.sub(r"(\bA: '%s',)" % A, r"\1\n    B: '%s'," % B, blk, count=1)
    s = s[:a] + blk + s[b:]
p.write_text(s, encoding='utf8')
# 3) 엘리트 장면
p = pathlib.Path('src/js/08_elites_by_act.js'); s = p.read_text(encoding='utf8')
def frames_for(id):
    if id in D.H: return [D.H[id]]
    base, act = D.E[id]
    f2 = base[:-2] + [base[-2][::-1], base[-1][::-1]]          # 둘째 장면: 발만 좌우로 바꿔 걷는 느낌
    f3 = [act.get(i, r) for i, r in enumerate(base)]            # 셋째 장면: 행동할 때
    return [base, f2, f3]
# 시체 도굴꾼은 조선판에서 머리 수에 따라 그림을 조립했다(SDG) → 조립 코드를 걷어 내고 격자 세 장면으로, 다시 일어난 모습은 같은 그림에 창백한 색
if 'SDG_BODY.map' in s:
    a = min(i for i in (s.find('\nconst SDG'), s.find('\nfunction SDG')) if i >= 0) + 1; b = s.index("addElite2('samdugumi', {", a)
    c0 = s.rfind('/*', 0, a); a = c0 if 0 <= c0 and s[c0:a].count('*/') == 1 and s[c0:a].strip().endswith('*/') else a
    s = s[:a] + s[b:]
    s = s.replace("  frames: SDG_BODY.map(bd => SDG(3).concat(bd))", "  frames: []")
    s = s.replace("  const pal = {...PAL, A: '#6a3a5a', B: '#3a1a30'};\n  ESPR2.samdugumi2 = SDG_BODY.map(bd => variants(mk(SDG(2).concat(bd), pal)));",
                  "  const pal = {...PAL, A: '#8a8a9a', B: '#4a4a5a', s: '#c8d0c0', y: '#6a6a72'};\n  ESPR2.samdugumi2 = EN.samdugumi.frames.map(g => variants(mk(g, pal)));")
for id in list(D.E) + list(D.H):
    m = re.search(r"^addElite2\('%s', \{\n" % id, s, re.M); assert m, id
    nx = re.compile(r"^addElite2\(", re.M).search(s, m.end()); lim = nx.start() if nx else len(s)
    assert 0 <= s.find('  frames: [', m.end()) < lim, (id, '제 칸에 frames가 없음')
    a = s.index('  frames: [', m.end()); depth = 0; i = s.index('[', a)
    while True:
        ch = s[i]
        if ch == '[': depth += 1
        elif ch == ']':
            depth -= 1
            if depth == 0: break
        i += 1
    new = '  frames: [\n' + ',\n'.join('    ' + arr(f, '    ') for f in frames_for(id)) + '\n  ]'
    s = s[:a] + new + s[i + 1:]
p.write_text(s, encoding='utf8')
print('몸틀', len(D.T), '· 괴물', len(D.USE), '· 엘리트', len(D.E), '· 도우미', len(D.H))
