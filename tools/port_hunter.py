"""v0.14 새 퇴마사 「사냥꾼」 — 조선퇴마록 「상인」의 규칙·수치를 그대로 옮기고 이름·글·그림만 새로 짓는다.
  python3 tools/port_hunter.py <조선퇴마록 저장소>     # src/js/04d_hunter.js 를 새로 쓴다(여러 번 돌려도 같음)
설계: docs/superpowers/specs/2026-12-22-three-exorcists-design.md. 규칙이 같은지는 tests/unit/hunter.test.js가 지킨다."""
import sys, re, pathlib
sys.path.insert(0, str(pathlib.Path(__file__).parent)); import port_lib as L
ROOT = pathlib.Path(__file__).resolve().parent.parent; J = pathlib.Path(sys.argv[1]) / 'src' / 'js'
j2, j3, j6 = [(J / f).read_text(encoding='utf8') for f in ('02_data.js', '03_systems.js', '06_run.js')]
IDS = {'sangin': 'hunter', 'jupan': 'shotgun', 'yeopjeon': 'hound', 'doe': 'trap', 'jige': 'gunstock',
       'jangbu': 'huntlog', 'jeondae': 'purse', 'jeoul': 'scale', 'myeongtae': 'bait',
       'heungjeong': 'mark', 'geumnan': 'warden', 'gaekju': 'beaters', 'eoeum': 'wanted', 'mangeum': 'grandhunt',
       'bottari': 'grapple', 'mulmi': 'huntknife', 'tongmun': 'horn', 'jangdol': 'coach', 'paldo': 'drive',
       'f_cheonnyang': 'f_packfire', 'f_hanjim': 'f_deadfall'}
# 새 글: 이름표 → (이름, 진화 이름, 진화 설명, 설명 다섯 줄) / 기술은 (이름, 아이콘 글자, 설명 다섯 줄)
W = {
 'jupan': ('엽총', '쌍발 엽총', '쌍발 엽총이 쉼 없이 불을 뿜어 산탄 열두 발을 사방으로 꿰뚫어 보낸다.',
           ['산탄을 가까운 괴물에게 넓게 퍼뜨려 쏜다.', '산탄 +1', '피해 +20%', '관통 +1, 빨라짐', '산탄 +1, 피해 +15%']),
 'yeopjeon': ('사냥개', '사냥개 떼', '사냥개 여섯 마리가 괴물과 괴물 사이를 여섯 번씩 뛰어 옮겨 다닌다.',
              ['사냥개를 푼다. 사냥개는 문 괴물에게서 가까운 괴물로 뛰어 옮겨 간다.', '옮겨 물기 +1', '사냥개 +1', '피해 +', '옮겨 물기 +1, 사냥개 +1']),
 'doe': ('강철 덫', '덫밭', '덫을 한가득 풀어, 괴물 무리 셋 위로 덫밭을 크게 펼쳐 붙잡아 둔다.',
         ['강철 덫을 괴물 무리 위에 깐다. 덫밭 위의 괴물은 느려지고 깎인다.', '덫밭 +1', '범위 +', '피해 +', '덫밭 +1, 오래 남는다']),
 'jige': ('개머리판', '무쇠 개머리판', '무쇠를 댄 개머리판을 두 번 내리찍어 둘레를 크게 부수고 괴물을 멀리 날린다.',
          ['개머리판을 쿵 내리찍어 둘레의 괴물을 치고 밀어낸다.', '범위 +', '피해 +', '빨라짐', '범위 +, 피해 +25%']),
}
S = {
 'heungjeong': ('표적 찍기', 'T', ['사냥감을 찍는다. 화면 안 괴물 몇에 표적을 붙이고 친다. 표적이 붙은 괴물은 받는 피해 +50%.', '표적 +2', '피해 +', '빨라짐', '표적 +3, 피해 +30%']),
 'geumnan': ('사냥터 지키기', 'W', ['사냥터를 지킨다. 둘레에 허락 없이 들어온 괴물을 크게 쳐서 멀리 몰아내고 늦춘다.', '범위 +', '피해 +', '빨라짐', '범위 +, 피해 +30%']),
 'gaekju': ('몰이꾼들', 'B', ['몰이꾼들이 달려 나와 몽둥이로 괴물을 친다.', '몰이꾼 +1', '피해 +', '몰이꾼 +1', '몰이꾼 +2, 피해 +25%']),
 'eoeum': ('수배 전단', 'P', ['도장 찍힌 수배 전단이 날아가 괴물을 끝까지 쫓아 꿰뚫고, 닿은 자리에서 터진다.', '전단 +1', '피해 +', '전단 +2', '빨라짐, 피해 +30%']),
 'mangeum': ('큰 사냥', 'G', ['큰 사냥이 열린다. 괴물 무리 위로 탄이 쏟아져 크게 터지고 실링이 흩어진다.', '탄 +2', '피해 +', '빨라짐', '탄 +4, 피해 +30%']),
 'bottari': ('갈고리 밧줄', 'R', ['갈고리 밧줄을 휘둘러 던진다. 갈고리는 멀리 갔다가 되돌아오며 길 위의 괴물을 친다.', '갈고리 +1', '피해 +', '크기 +', '갈고리 +2, 피해 +25%']),
 'mulmi': ('사냥칼', 'K', ['긴 사냥칼을 휘둘러 몸 둘레를 두 번 크게 벤다.', '피해 +', '범위 +', '빨라짐', '세 번 벤다, 피해 +']),
 'tongmun': ('사냥 나팔', 'N', ['사냥 나팔을 불어 사냥꾼 동료를 부른다. 동료들이 괴물을 쫓아다니며 친다.', '동료 +1', '피해 +', '동료 +1', '동료 +2, 피해 +25%']),
 'jangdol': ('사냥 마차', 'C', ['사냥 마차가 화면을 가로질러 달리며 앞을 막는 괴물을 들이받는다.', '마차 +1', '피해 +', '빨라짐', '마차 +2, 피해 +30%']),
 'paldo': ('몰이사냥', 'O', ['사방에서 몰이가 시작된다. 여덟 방위에서 화약이 터지고 산탄이 사방으로 흩어진다.', '피해 +', '범위 +', '빨라짐', '산탄 +8, 피해 +30%']),
}
INNER = [("'만금 거래'", "'큰 사냥'")]  # 동작 코드 안에서 화면에 뜨는 글
CHAR_TEXT = [
 ("name: '상인'", "name: '사냥꾼'"), ("seal: '商'", "seal: 'H'"), ("'엽전 +30% · 줍는 범위 +20%'", "'실링 +30% · 줍는 범위 +20%'"),
 ("'저잣거리에서 잔뼈가 굵은 장사꾼. 주판알을 튕겨 요괴를 맞히고, 셈이 빠른 만큼 엽전도 잘 모은다.'", "'현상금이 걸린 괴물을 쫓는 사냥꾼. 엽총 산탄으로 괴물을 맞히고, 눈이 밝은 만큼 실링도 잘 모은다.'"),
 ("'시전의 길'", "'사냥터의 길'"), ("'보부상의 길'", "'현상금의 길'"),
 ("name: '행수'", "name: '사냥터지기'"), ("name: '대행수'", "name: '수석 사냥터지기'"), ("name: '도방'", "name: '왕실 사냥터 관리인'"), ("name: '대방'", "name: '숲의 주인'"),
 ("name: '보상'", "name: '추적자'"), ("name: '접장'", "name: '덫사냥꾼'"), ("name: '공원'", "name: '맹수 사냥꾼'"), ("name: '반수'", "name: '괴물 사냥꾼'"), ("name: '도반수'", "name: '전설의 사냥꾼'"),
]
LOOKS = [  # 11벌. 모자·옷색·물건 조합이 다른 퇴마사와도 서로 겹치지 않게(hunter 시험이 지킨다)
 "lk('feathercap', '#4a5a3a', {H: '#3a4a2a', h: '#c23b2a', T: '#c9a06a', L: '#4a3a30', item: 'gun'})",       # 사냥꾼
 "lk('flatcap', '#6a5a3a', {H: '#4a3a30', T: '#c9a06a', item: 'staff'})",                                      # 몰이꾼
 "lk('feathercap', '#2f5a3a', {H: '#1d3a2a', h: '#e0b048', T: '#c9a06a', item: 'gun'})",                      # 사냥터지기
 "lk('bowler', '#3a4a2a', {H: '#2a2228', T: '#e0b048', C: '#efe6d2', item: 'gun'})",                          # 수석 사냥터지기
 "lk('tophat', '#1d4d42', {H: '#1a1a22', h: '#e0b048', T: '#e0b048', L: '#e0b048', item: 'huntinghorn'})",    # 왕실 사냥터 관리인
 "lk('wreath', '#2f6b5a', {h: '#e0b048', T: '#e0b048', L: '#e0b048', C: '#e0b048', item: 'spear', aura: '#9af0b0'})",  # 숲의 주인
 "lk('hood', '#5a4a3a', {H: '#4a3a30', T: '#8a7a5a', item: 'scope'})",                                         # 추적자
 "lk('furcap', '#6a4a2a', {H: '#8a6a4a', h: '#4a3a30', T: '#c23b2a', item: 'bag'})",                           # 덫사냥꾼
 "lk('furcap', '#7a2018', {H: '#8a6a4a', h: '#4a3a30', T: '#e0b048', item: 'gun'})",                           # 맹수 사냥꾼
 "lk('deerstalker', '#2a2228', {H: '#3a3540', h: '#c23b2a', T: '#e0b048', item: 'gun'})",                      # 괴물 사냥꾼
 "lk('furcap', '#1a1418', {H: '#efe6d2', h: '#e0b048', T: '#e0b048', L: '#e0b048', item: 'gun', aura: '#ffe080'})",  # 전설의 사냥꾼
]
q = lambda s: "'" + s + "'"
def retext(e, name, lines, g=None, evo=None):
    e = re.sub(r"name: '[^']*'", 'name: ' + q(name), e, count=1)
    if g: e, n = re.subn(r"\bg: '[^']*'", 'g: ' + q(g), e, count=1); assert n == 1, name
    if evo:
        e, n1 = re.subn(r"evoName: '[^']*'", 'evoName: ' + q(evo[0]), e, count=1); e, n2 = re.subn(r"evoDesc:\s*'[^']*'", 'evoDesc: ' + q(evo[1]), e, count=1); assert n1 == 1 and n2 == 1, name
    m = re.search(r"desc: \[[^\]]*\]", e); assert m and m.group(0).count("',") + 1 == len(lines), name
    return e[:m.start()] + 'desc: [' + ', '.join(q(x) for x in lines) + ']' + e[m.end():]
i = j2.index('CHARS.sangin = {'); char = L.block(j2, i + len('CHARS.sangin = '))
char = char[char.index('{'):]
looks = list(re.finditer(r"look: lk\((?:[^()]|\([^()]*\))*\)", char)); assert len(looks) == 11, len(looks)
for m, new in reversed(list(zip(looks, LOOKS))): char = char[:m.start()] + 'look: ' + new + char[m.end():]
char = L.swap_text(L.rename_ids(char, IDS), CHAR_TEXT)
char, n = re.subn(r"name: '사냥꾼',(\s+skill: 'mark')", r"name: '몰이꾼',\1", char); assert n == 1  # 조선판 1차 직함도 「상인」이었다
wds = ',\n'.join(retext(L.entry(j3, k), W[k][0], W[k][3], evo=W[k][1:3]) for k in W)
sks = ',\n'.join(retext(L.entry(j3, k), S[k][0], S[k][2], g=S[k][1]) for k in S)
wds = L.rename_ids(wds, IDS); sks = L.swap_text(L.rename_ids(sks, IDS), INNER)
fuse = []
for fid in ('f_cheonnyang', 'f_hanjim'):
    k = j6.index(f"id: '{fid}'"); s0 = j6.rindex('\n  {', 0, k) + 1; fuse.append(L.block(j6, s0))
fz = L.swap_text(L.rename_ids(',\n'.join(fuse), IDS), [("n: '천냥 셈판'", "n: '총성과 사냥개'"),
    ("'5초마다 주판알 열여섯 알과 튕기는 엽전 여섯 닢이 한꺼번에 사방으로 쏟아진다.'", "'5초마다 산탄 열여섯 발과 사냥개 여섯 마리가 한꺼번에 사방으로 쏟아진다.'"),
    ("n: '한 짐 장사'", "n: '함정 사냥'"), ("'6초마다 쌀 한 짐을 쿵 내려놓아 둘레를 크게 부수고, 쌀알 장판 넷을 펼친다.'", "'6초마다 개머리판을 쿵 내리찍어 둘레를 크게 부수고, 덫밭 넷을 펼친다.'")])
k = j3.index("} else if (G.cid === 'sangin') {"); ult = L.block(j3, k + 7); ult = ult[ult.index('{'):]   # 궁극기 몸통(조선판 그대로)
left = [s for s in L.korean_strings(char + wds + sks + fz + ult) if re.search(r'[一-鿿]|요괴|엽전|주판|쌀|지게|상인|장사|봇짐|짐꾼|동무|수레|금덩이|어음', s)]
if left: print('아직 조선판 글:', *left, sep='\n  ')
OUT = f'''/* ======================= v0.14 새 퇴마사 「사냥꾼」 =======================
   tools/port_hunter.py 가 만든 파일 — 손으로 고치지 말고 도구를 고쳐 다시 만든다.
   규칙·수치는 조선퇴마록 v22.8 「상인」 그대로(tests/unit/hunter.test.js), 이름·글·그림은 19세기 사냥터에서 새로 지음.
   소재: 사냥터지기, 쌍발 엽총, 강철 덫, 사냥개, 몰이꾼, 사냥 나팔 — 19세기 영지 사냥의 흔한 것들(원자료 확인 여부는 LOG v0.14). */
Object.assign(HATS, {{
  feathercap: ['......w...', '...HHHHw..', '..hhhhhhh.'], // 깃털 꽂은 사냥 모자
  furcap: ['..........', '..HHHHHH..', '.HHhhhhHH.'] // 털모자
}});
Object.assign(ITEMS, {{
  gun: [[10, 3, 'x'], [10, 4, 'x'], [10, 5, 'x'], [10, 6, 'x'], [10, 7, 'n'], [10, 8, 'n'], [11, 8, 'n'], [10, 9, 'n']], // 어깨에 멘 엽총
  huntinghorn: [[10, 7, 'y'], [11, 7, 'y'], [11, 8, 'y'], [10, 8, 'o'], [11, 9, 'o']] // 사냥 나팔
}});
{{
  const HUN_IR = {{
    shotgun: ['......xx', '.....xx.', '....xx..', '...xx...', '..nx....', '.nn.....', 'nn......', '........'],
    hound: ['.o......', '.oo...oo', '.o...oyo', '.ooooooo', '.oooooo.', '.oooooo.', '.o.oo.o.', '.n.nn.n.'],
    trap: ['........', 'x.x.x.x.', 'xxxxxxx.', 'x.....x.', 'xxkkkxx.', 'x.....x.', 'xxxxxxx.', '.x.x.x..'],
    gunstock: ['......xx', '.....xw.', '....xx..', '..oox...', '.oyoo...', 'ooyoo...', 'oooo....', '.oo.....'],
    huntlog: ['.oooooo.', '.owwwwo.', '.owkkwo.', '.owwwwo.', '.owkkwo.', '.owwwwo.', '.oooooo.', '........'],
    purse: ['...oo...', '..oyyo..', '...oo...', '.oooooo.', 'ooyyyyoo', 'ooyyyyoo', '.oooooo.', '..oooo..'],
    scale: ['...xx...', 'xxxxxxxx', 'x..xx..x', 'x..xx..x', 'yyy.xyyy', '.y..x.y.', '...xx...', '..xxxx..'],
    bait: ['....x...', '....x...', '...xx...', '..rr....', '.rrrr...', '.rrwr...', '..rr....', '........']
  }};
  for (const k in HUN_IR) {{
    IR[k] = HUN_IR[k];
    ICS[k] = mk(HUN_IR[k]);
    ICON[k] = big(ICS[k], 4);
  }}
}}
Object.assign(WD, {{
{wds}
}});
Object.assign(PD, {{
  huntlog: {{name: '사냥 일지', max: 5, job: 'hunter', desc: '경험치 +6% · 치명타 +3%'}},
  purse: {{name: '돈주머니', max: 5, job: 'hunter', desc: '줍는 범위 +20% · 실링 +20%'}},
  scale: {{name: '저울', max: 5, job: 'hunter', desc: '치명 피해 +12% · 공격력 +4%'}},
  bait: {{name: '미끼', max: 5, job: 'hunter', desc: '빵·실링·행운 주머니가 더 자주 나온다 (+25%)'}}
}});
STATS.xpGain.huntlog = 0.06;
STATS.crit.huntlog = 0.03;
STATS.magnet.purse = 0.2;
STATS.coinPlus.purse = 0.2;
STATS.critDmg.scale = 0.12;
STATS.might.scale = 0.04;
STATS.drop.bait = 0.25;
Object.assign(WD, {{
{sks}
}});
CHARS.hunter = {char};
ULT.hunter = {{n: '일제 사격', g: 'V', d: '24초마다 화면의 괴물 위로 탄이 쏟아져 크게 치고, 현상금 실링이 흩어진다.'}};
function hunterUlt(P, D) {ult}
const HUNTER_FUSE = [
{fz}
];
TASKS.push(
  T('c_hunter', '현상금 벽보', '제5막 도달', 'maxStage', 5, {{unlock: 'char:hunter'}}, '사냥꾼 해금'),
  T('t_hunter', '사냥꾼 1차 전직', '사냥꾼으로 1차 전직', 'tier_hunter', 1, {{unlock: 'w:gunstock'}}, '개머리판 해금'),
  T('t5_hunter', '숲의 주인·전설이 되다', '사냥꾼으로 5차 전직', 'tier_hunter', 5, {{coins: 150}}, '실링 150')
);
MAXKEYS.add('tier_hunter');
'''
(ROOT / 'src/js/04d_hunter.js').write_text(OUT, encoding='utf8')
print('04d_hunter.js', OUT.count('\n'), '줄')
