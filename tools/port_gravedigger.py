"""v0.15 새 퇴마사 「묘지기」 — 조선퇴마록 「장수」의 규칙·수치를 그대로 옮기고 이름·글·그림만 새로 짓는다.
  python3 tools/port_gravedigger.py <조선퇴마록 저장소>     # src/js/04e_gravedigger.js 를 새로 쓴다(여러 번 돌려도 같음)
설계: docs/superpowers/specs/2026-12-22-three-exorcists-design.md. 규칙이 같은지는 tests/unit/gravedigger.test.js·job_tables.test.js가 지킨다."""
import sys, re, pathlib
sys.path.insert(0, str(pathlib.Path(__file__).parent)); import port_lib as L
ROOT = pathlib.Path(__file__).resolve().parent.parent; J = pathlib.Path(sys.argv[1]) / 'src' / 'js'
j2, j3, j6 = [(J / f).read_text(encoding='utf8') for f in ('02_data.js', '03_systems.js', '06_run.js')]
IDS = {'jangsu': 'gravedigger', 'hwando': 'spade', 'pyeongon': 'lantern', 'deungpae': 'cofflid', 'jincheon': 'oilcan', 'gapot': 'greatcoat',
       'tugu': 'leathercap', 'gunryeong': 'gravebell', 'jeonma': 'hearsehorse',
       'hakik': 'upheave', 'chongtong': 'tombstone', 'geobuk': 'hearse', 'sugun': 'diggers', 'jindong': 'tremor',
       'mangung': 'roundfire', 'hwasalbi': 'leadrain', 'ilsi': 'longshot', 'pyeonjeon': 'tripleshot', 'yuseong': 'flares',
       'f_ssangryong': 'f_spadechain', 'f_cheolbyeok': 'f_lidfire'}
# 새 글: 이름표 → (이름, 진화 이름, 진화 설명, 설명 다섯 줄) / 기술은 (이름, 아이콘 글자, 설명 다섯 줄)
W = {
 'hwando': ('삽', '무덤 파는 삽', '수천 번 무덤을 판 삽. 사방을 한꺼번에 후려친다.',
            ['바라보는 쪽을 삽으로 크게 후려친다.', '피해 +20%', '뒤쪽도 함께 친다', '닿는 거리 +10%', '피해 +20%, 빨라짐']),
 'pyeongon': ('사슬 등불', '무쇠 사슬 등불', '무쇠 사슬에 매단 등불이 두 바퀴를 크게 돈다.',
              ['사슬에 매단 등불을 한 바퀴 크게 휘둘러 둘레의 괴물을 모두 친다.', '피해 +20%', '범위 +10%', '빨라짐', '피해 +20%, 범위 +']),
 'deungpae': ('관 뚜껑', '쇠 관 뚜껑', '앞뒤로 쇠 관 뚜껑이 서서 괴물 탄을 되받아치고 몸으로 밀어붙인다.',
              ['가는 방향 앞에 관 뚜껑을 세운다. 괴물 탄을 막고 닿는 괴물을 밀쳐 낸다.', '피해 +', '뚜껑 크기 +', '밀쳐 내는 힘 +', '피해 +, 크기 +']),
 'jincheon': ('등잔 기름통', '기름통 네 개', '종소리에 맞춰 기름통 네 개가 한꺼번에 떨어져 크게 터진다.',
              ['등잔 기름통을 던진다. 떨어진 뒤 잠시 후 크게 터진다.', '폭발 범위 +', '기름통 +1', '피해 +25%', '기름통 +1, 빨라짐']),
}
LVNAME = ['소나무 관 뚜껑', '느릅나무 관 뚜껑', '참나무 관 뚜껑', '놋쇠 테 관 뚜껑', '납 입힌 관 뚜껑']
S = {
 'hakik': ('흙더미 뒤집기', 'U', ['삽으로 땅을 뒤집어 흙더미가 둥글게 퍼져 나가며 괴물을 밀쳐 낸다.', '피해 +', '범위 +', '빨라짐, 피해 +', '범위 +, 피해 +20%']),
 'chongtong': ('묘비 던지기', 'S', ['무거운 묘비를 던져 떨어진 자리를 크게 부순다.', '묘비 +1', '피해 +', '폭발 범위 +', '묘비 +1, 피해 +']),
 'geobuk': ('영구 마차', 'H', ['관을 실은 영구 마차가 화면을 가로질러 달리며 앞을 막는 괴물을 모두 들이받는다.', '피해 +', '마차 +1', '빨라짐', '피해 +30%']),
 'sugun': ('무덤 일꾼들', 'D', ['삽을 든 무덤 일꾼들을 불러 함께 싸운다.', '일꾼 +1', '피해 +', '일꾼 +1', '일꾼 +1, 피해 +25%']),
 'jindong': ('땅울림', 'Q', ['땅을 세 번 내리쳐 묘지 전체를 울린다. 울림에 맞은 괴물은 잠시 굳는다.', '피해 +', '범위 +', '빨라짐', '피해 +30%']),
 'mangung': ('사방 사격', 'M', ['사방으로 납탄을 쏟아 낸다.', '납탄 +2', '피해 +', '납탄 +4, 빨라짐', '납탄 +4, 피해 +20%']),
 'hwasalbi': ('납탄 비', 'L', ['하늘을 향해 쏜 납탄이 괴물 무리 위로 비처럼 쏟아진다.', '범위 +', '비 +1', '피해 +', '비 +1, 피해 +']),
 'ilsi': ('숨 멈춘 한 발', 'O', ['숨을 멈추고 쏜 한 발이 화면 끝까지 일직선으로 꿰뚫는다.', '피해 +', '굵기 +', '빨라짐', '한 번에 두 발']),
 'pyeonjeon': ('세 번 연달아 쏘기', 'Y', ['장전해 둔 총을 바꿔 쥐며 세 번 연달아 넓게 쏘아 댄다.', '납탄 +2', '피해 +', '빨라짐', '납탄 +3, 피해 +']),
 'yuseong': ('불꽃 신호탄', 'Z', ['하늘 높이 쏘아 올린 신호탄이 불덩이로 떨어져 괴물 무리를 터뜨린다.', '신호탄 +2', '피해 +', '빨라짐', '신호탄 +4, 피해 +25%']),
}
INNER = [("'거북선 돌격'", "'영구 마차'")]
CHAR_TEXT = [
 ("name: '장수'", "name: '묘지기'"), ("seal: '將'", "seal: 'G'"),
 ("'변방을 지킨 무관. 바라보는 쪽을 환도로 크게 벤다.'", "'밤마다 무덤을 지키는 사람. 바라보는 쪽을 삽으로 크게 후려친다.'"),
 ("'지휘의 길'", "'묘지의 길'"), ("'궁술의 길'", "'파수의 길'"),
 ("name: '만호'", "name: '무덤 일꾼'"), ("name: '병마절도사'", "name: '수석 묘지기'"), ("name: '도원수'", "name: '묘지 관리인'"), ("name: '삼도수군통제사'", "name: '납골당지기'"), ("name: '대원수'", "name: '망자의 벗'"),
 ("name: '사수'", "name: '야경꾼'"), ("name: '신궁'", "name: '묘지 파수꾼'"), ("name: '천궁'", "name: '도굴꾼 잡이'"), ("name: '어영대장'", "name: '야경대장'"), ("name: '궁성'", "name: '밤의 문지기'"),
]
LOOKS = [  # 11벌. 모자·옷색·물건 조합이 다른 퇴마사와도 서로 겹치지 않게(gravedigger 시험이 지킨다)
 "lk('slouch', '#4a4038', {H: '#2a2420', h: '#1a1418', T: '#8a7a5a', L: '#3a3028', item: 'shovel'})",                    # 묘지기
 "lk('kerchief', '#6a5a4a', {H: '#7a2018', T: '#c9b088', item: 'shovel'})",                                               # 무덤 일꾼
 "lk('slouch', '#2f3a4a', {H: '#1a1a22', h: '#8a8494', T: '#c9b088', item: 'shovel'})",                                  # 수석 묘지기
 "lk('tophat', '#1a1418', {H: '#1a1418', h: '#8a8494', T: '#efe6d2', item: 'shovel'})",                                   # 묘지 관리인
 "lk('hood', '#2a2a38', {H: '#1a1a22', T: '#8a8494', C: '#4a4552', item: 'gravelamp'})",                                 # 납골당지기
 "lk('slouch', '#1a1418', {H: '#efe6d2', h: '#8a8494', T: '#9ad0ff', L: '#9ad0ff', C: '#2a2a38', item: 'gravelamp', aura: '#9ad0ff'})",  # 망자의 벗
 "lk('watchhat', '#3a3a30', {H: '#4a3a30', h: '#c9a06a', T: '#c9b088', item: 'gravelamp'})",                             # 야경꾼
 "lk('watchhat', '#2f4a3a', {H: '#2a2420', h: '#e0b048', T: '#c9a06a', item: 'gun'})",                                   # 묘지 파수꾼
 "lk('bowler', '#4a2a2a', {H: '#1a1418', T: '#c23b2a', item: 'gun'})",                                                     # 도굴꾼 잡이
 "lk('watchhat', '#1a2b4a', {H: '#1a2238', h: '#e0b048', T: '#e0b048', C: '#c23b2a', item: 'gun'})",                     # 야경대장
 "lk('watchhat', '#efe6d2', {H: '#e8e4d8', h: '#e0b048', T: '#e0b048', C: '#4a4552', item: 'gun', aura: '#ffe3a0'})",    # 밤의 문지기
]
q = lambda s: "'" + s + "'"
def retext(e, name, lines, g=None, evo=None):
    e = re.sub(r"name: '[^']*'", 'name: ' + q(name), e, count=1)
    if g: e, n = re.subn(r"\bg: '[^']*'", 'g: ' + q(g), e, count=1); assert n == 1, name
    if evo:
        e, n1 = re.subn(r"evoName: '[^']*'", 'evoName: ' + q(evo[0]), e, count=1); e, n2 = re.subn(r"evoDesc:\s*'[^']*'", 'evoDesc: ' + q(evo[1]), e, count=1); assert n1 == 1 and n2 == 1, name
    m = re.search(r"desc: \[[^\]]*\]", e); assert m and m.group(0).count("',") + 1 == len(lines), name
    return e[:m.start()] + 'desc: [' + ', '.join(q(x) for x in lines) + ']' + e[m.end():]
char = L.entry(j2, 'jangsu'); char = char[char.index('{'):]
looks = list(re.finditer(r"look: lk\((?:[^()]|\([^()]*\))*\)", char)); assert len(looks) == 11, len(looks)
for m, new in reversed(list(zip(looks, LOOKS))): char = char[:m.start()] + 'look: ' + new + char[m.end():]
char = L.swap_text(L.rename_ids(char, IDS), CHAR_TEXT)
wds = ',\n'.join(retext(L.entry(j3, k), W[k][0], W[k][3], evo=W[k][1:3]) for k in W)
wds, n = re.subn(r"lvName: \[[^\]]*\]", 'lvName: [' + ', '.join(q(x) for x in LVNAME) + ']', wds); assert n == 1
sks = ',\n'.join(retext(L.entry(j3, k), S[k][0], S[k][2], g=S[k][1]) for k in S)
wds = L.rename_ids(wds, IDS); sks = L.swap_text(L.rename_ids(sks, IDS), INNER)
fuse = []
for fid in ('f_ssangryong', 'f_cheolbyeok'):
    k = j6.index(f"id: '{fid}'"); s0 = j6.rindex('\n  {', 0, k) + 1; fuse.append(L.block(j6, s0))
fz = L.swap_text(L.rename_ids(',\n'.join(fuse), IDS), [("n: '쌍룡 편곤도'", "n: '삽과 등불'"),
    ("'4초마다 칼과 편곤으로 몸 둘레를 두 번 크게 휘두른다.'", "'4초마다 삽과 사슬 등불로 몸 둘레를 두 번 크게 휘두른다.'"),
    ("n: '진천 철벽'", "n: '불타는 관'"), ("'6초마다 방패 둘레 네 곳에서 비격진천뢰가 터진다.'", "'6초마다 관 뚜껑 둘레 네 곳에서 기름통이 터진다.'")])
k = j3.index("} else if (G.cid === 'jangsu') {"); ult = L.block(j3, k + 7); ult = ult[ult.index('{'):]   # 궁극기 몸통(조선판 그대로)
left = [s for s in L.korean_strings(char + wds + sks + fz + ult) if re.search(r'[一-鿿]|요괴|엽전|환도|편곤|방패|등패|진천|거북|수군|화살|장수|군령|칼', s)]
if left: print('아직 조선판 글:', *left, sep='\n  ')
OUT = f'''/* ======================= v0.15 새 퇴마사 「묘지기」 =======================
   tools/port_gravedigger.py 가 만든 파일 — 손으로 고치지 말고 도구를 고쳐 다시 만든다.
   규칙·수치는 조선퇴마록 v22.8 「장수」 그대로(tests/unit/gravedigger.test.js), 이름·글·그림은 19세기 묘지에서 새로 지음.
   소재: 무덤 일꾼, 야경꾼, 도굴을 막던 묘지 파수, 영구 마차, 묘지 종(원자료 확인 여부는 LOG v0.15). */
Object.assign(HATS, {{
  slouch: ['..........', '...HHHH...', 'hhhhhhhhhh'], // 챙이 처진 넓은 모자
  watchhat: ['...HHHH...', '...HHHH...', '.hhhhhhhh.'] // 야경꾼의 높은 모자
}});
Object.assign(ITEMS, {{
  shovel: [[11, 1, 'n'], [11, 2, 'n'], [11, 3, 'n'], [11, 4, 'n'], [11, 5, 'n'], [11, 6, 'n'], [11, 7, 'n'], [10, 8, 'x'], [11, 8, 'x'], [10, 9, 'x'], [11, 9, 'w'], [10, 10, 'x'], [11, 10, 'x']], // 삽
  gravelamp: [[10, 6, 'x'], [11, 6, 'x'], [10, 7, 'y'], [11, 7, 'y'], [10, 8, 'y'], [11, 8, 'w'], [10, 9, 'x'], [11, 9, 'x']] // 손등불
}});
{{
  const GRV_IR = {{
    spade: ['nnn.....', '.nn.....', '...n....', '....n...', '.....xx.', '.....xwx', '....xxwx', '.....xx.'],
    lantern: ['x.......', '.x......', '..x.xx..', '...xxxx.', '...xyyx.', '...xywx.', '...xyyx.', '...xxxx.'],
    cofflid: ['...yy...', '..yooy..', '.yooooy.', '.yowwoy.', '.yooooy.', '..yooy..', '..yooy..', '...yy...'],
    oilcan: ['....rr..', '.xxxxr..', 'x.xx....', 'xrrrrx..', 'xryyrx..', 'xryyrx..', 'xrrrrx..', '.xxxx...'],
    leathercap: ['........', '..oooo..', '.oyyooo.', '.oooooo.', '.xxxxxx.', 'oooooooo', '.nn..nn.', '........'],
    gravebell: ['...nn...', '...yy...', '..yyyy..', '..ywyy..', '.yywyyy.', '.yyyyyy.', 'oooooooo', '...oo...'],
    hearsehorse: ['....r.x.', '....rxxx', '...xxxwx', '.xxxxx.x', 'xxxxxx..', 'x.xxxx..', '..x..x..', '..n..n..']
  }};
  for (const k in GRV_IR) {{
    IR[k] = GRV_IR[k];
    ICS[k] = mk(GRV_IR[k]);
    ICON[k] = big(ICS[k], 4);
  }}
}}
Object.assign(WD, {{
{wds}
}});
Object.assign(PD, {{
  leathercap: {{name: '가죽 모자', max: 5, job: 'gravedigger', desc: '방어 +1 · 최대 체력 +5'}},
  gravebell: {{name: '묘지 종', max: 5, job: 'gravedigger', desc: '공격력 +6% · 재사용 대기 −3%'}},
  hearsehorse: {{name: '마차 말', max: 5, job: 'gravedigger', desc: '이동 속도 +7% · 끌어오는 거리 +10%'}}
}});
STATS.armor.leathercap = 1;
STATS.maxHp.leathercap = 5;
STATS.might.gravebell = 0.06;
STATS.cd.gravebell = 0.03;
STATS.spd.hearsehorse = 0.07;
STATS.magnet.hearsehorse = 0.1;
Object.assign(WD, {{
{sks}
}});
CHARS.gravedigger = {char};
ULT.gravedigger = {{n: '장례 행렬', g: 'V', d: '24초마다 영구 마차 세 대가 화면을 가로지르며 들이받는다.'}};
function graveUlt(P, D) {ult}
const GRAVE_FUSE = [
{fz}
];
TASKS.push(
  T('c_gravedigger', '녹슨 묘지 열쇠', '제7막 도달', 'maxStage', 7, {{unlock: 'char:gravedigger'}}, '묘지기 해금'),
  T('t_gravedigger', '묘지기 1차 전직', '묘지기로 1차 전직', 'tier_gravedigger', 1, {{unlock: 'w:oilcan'}}, '등잔 기름통 해금'),
  T('t5_gravedigger', '망자의 벗·문지기가 되다', '묘지기로 5차 전직', 'tier_gravedigger', 5, {{coins: 150}}, '실링 150')
);
MAXKEYS.add('tier_gravedigger');
'''
(ROOT / 'src/js/04e_gravedigger.js').write_text(OUT, encoding='utf8')
print('04e_gravedigger.js', OUT.count('\n'), '줄')
