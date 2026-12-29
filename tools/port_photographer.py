"""v0.39 새 퇴마사 「사진사」 — 조선퇴마록 「무당」의 규칙·수치를 그대로 옮기고 이름·글·그림만 새로 짓는다.
  python3 tools/port_photographer.py <조선퇴마록 저장소>     # src/js/04g_photographer.js 를 새로 쓴다(여러 번 돌려도 같음)
설계: docs/superpowers/specs/2026-12-23-photographer-acrobat-design.md. 규칙이 같은지는 tests/unit/photographer.test.js·job_tables.test.js가 지킨다.
공용 파일에 손으로 넣는 것: 03_systems.js(궁극기 분기·AWK_STATIC), 06_run.js(SEAL_OFF·합공·이야기), 05_meta_save.js(과업 이름·결말)."""
import sys, re, pathlib
sys.path.insert(0, str(pathlib.Path(__file__).parent)); import port_lib as L
ROOT = pathlib.Path(__file__).resolve().parent.parent; J = pathlib.Path(sys.argv[1]) / 'src' / 'js'
j2, j3, j6 = [(J / f).read_text(encoding='utf8') for f in ('02_data.js', '03_systems.js', '06_run.js')]
IDS = {'mudang': 'photographer', 'bujeok': 'plate', 'singal': 'lens', 'bara': 'flashpowder', 'myeongdu': 'magiclantern', 'gat': 'tophat',
       'osaek': 'darkcloth', 'myeongtae': 'cdv', 'jeonghwasu': 'distwater',
       'gut': 'shadowaide', 'jakduchum': 'dropshutter', 'daedong': 'groupphoto', 'jinogwi': 'soulplate', 'gil': 'longcloth',
       'byeorak': 'flashbolt', 'obang': 'fivetripods', 'chilseong': 'plateshatter', 'ilwol': 'posneg', 'noegong': 'flashburst',
       'f_obanggeom': 'f_platelens', 'f_ilwolbara': 'f_lanternflash'}
# 새 이름표가 이미 쓰이고 있으면 멈춘다(계획의 Review Focus 4). 공용 유물 tophat 은 원래 있는 것.
_have = ''.join((ROOT / 'src/js' / f).read_text(encoding='utf8') for f in ('02_data.js', '03_systems.js', '04c_doctor.js', '04d_hunter.js', '04e_gravedigger.js', '06_run.js'))
for new in IDS.values():
    if new != 'tophat' and re.search(r"^\s*'?" + re.escape(new) + r"'?: \{", _have, re.M): raise SystemExit('이미 쓰는 이름표: ' + new)
# 새 글: 이름표 → (이름, 진화 이름, 진화 설명, 설명 다섯 줄) / 기술은 (이름, 아이콘 글자, 설명 다섯 줄)
W = {
 'bujeok': ('유리 건판', '은판 여섯 장', '여섯 장의 은판이 쉬지 않고 넓게 돈다.',
            ['유리 건판 두 장이 몸 둘레를 돌며 닿는 괴물을 벤다.', '피해 +20%', '건판 +1', '도는 반경 +, 지속 +', '건판 +1, 피해 +15%']),
 'singal': ('놋쇠 렌즈', '일곱 렌즈', '일곱 개의 렌즈가 회오리처럼 돌며 꿰뚫고 나간다.',
            ['놋쇠 렌즈를 돌려 가며 던진다. 던지는 방향이 계속 바뀌어 사방을 훑는다.', '렌즈 +1', '관통 +1', '렌즈 +1, 빨라짐', '피해 +25%']),
 'bara': ('섬광 가루', '마그네슘 섬광', '섬광 가루를 터뜨릴 때마다 눈부신 빛이 화면 절반까지 퍼진다.',
          ['섬광 가루를 터뜨려 둥글게 퍼지는 빛으로 괴물을 밀어낸다.', '섬광 범위 +', '피해 +', '두 번 연달아 터뜨린다', '범위 +, 피해 +']),
 'myeongdu': ('환등기', '쌍안 환등기', '렌즈 둘 달린 환등기가 두 줄기 빛을 쉬지 않고 돌린다.',
              ['환등기가 빛줄기를 비추며 천천히 주위를 훑는다.', '빛 길이 +', '피해 +', '빛줄기 +1', '빨리 돈다, 피해 +']),
}
S = {
 'gut': ('그림자 조수', 'A', ['사진 속 그림자를 불러내 괴물을 물어뜯게 한다.', '그림자 +1', '피해 +', '그림자 +1', '그림자 +1, 피해 +20%']),
 'jakduchum': ('단두 셔터', 'U', ['큰 셔터 날이 몸 둘레를 넓게 돈다.', '날 +1', '피해 +', '날 +1, 반경 +', '날 +1, 피해 +25%']),
 'daedong': ('단체 사진', 'E', ['단체 사진을 찍는다. 사진 속 사람들이 잠시 걸어 나와 날뛰고 화면이 걷힌다.', '피해 +', '그림자 +2', '빨라짐', '피해 +30%']),
 'jinogwi': ('혼이 찍힌 건판', 'O', ['괴물이 쓰러질 때 일정 확률로 건판에 찍혀, 잠시 내 편이 되어 싸운다.', '확률 +', '그림자의 힘 +', '확률 +', '확률 +, 지속 +']),
 'gil': ('긴 암막', 'H', ['긴 암막 천이 길게 펼쳐져 돌며 괴물을 쓸어 낸다.', '천 길이 +', '피해 +', '천 +1', '빨리 돈다, 피해 +30%']),
 'byeorak': ('섬광 한 방', 'Z', ['눈부신 섬광이 괴물 머리 위로 떨어진다.', '섬광 +1', '피해 +', '섬광 +1, 빨라짐', '섬광 +1, 피해 +20%']),
 'obang': ('삼각대 다섯', 'T', ['동서남북과 가운데에 삼각대 다섯을 세운다. 삼각대 둘레의 괴물은 계속 피해를 입는다.', '피해 +', '범위 +', '지속 +', '피해 +30%']),
 'chilseong': ('깨지는 건판', 'Y', ['유리 건판 일곱 장이 떨어져 크게 터진다.', '피해 +', '범위 +', '빨라짐', '피해 +30%']),
 'ilwol': ('양화와 음화', 'I', ['밝은 판과 어두운 판이 몸 둘레를 크게 돌며 닿는 괴물을 태우고 얼린다.', '피해 +', '판이 커진다', '판 한 쌍 더', '피해 +30%']),
 'noegong': ('연속 섬광', 'X', ['몇 초 동안 쉬지 않고 섬광이 내리꽂힌다.', '피해 +', '이어지는 시간 +', '빨라짐', '피해 +30%']),
}
CHAR_TEXT = [
 ("name: '무당'", "name: '사진사'"), ("seal: '巫'", "seal: 'C'"),
 ("'신을 모시는 무당. 몸 주위로 부적이 돌며 요괴를 쫓는다.'", "'유리판에 밤을 담는 사진사. 몸 둘레로 유리 건판이 돌며 괴물을 벤다.'"),
 ("'굿의 길'", "'사진관의 길'"), ("'신내림의 길'", "'심령 사진의 길'"),
 ("name: '큰무당'", "name: '사진관 조수'"), ("name: '당골'", "name: '초상 사진사'"), ("name: '나라무당'", "name: '사진관 주인'"),
 ("name: '신어머니'", "name: '왕실 사진사'"), ("name: '무조'", "name: '빛의 거장'"),
 ("name: '만신'", "name: '떠돌이 사진사'"), ("name: '신장 만신'", "name: '추모 사진사'"), ("name: '천왕 만신'", "name: '심령 사진사'"),
 ("name: '일월성신 만신'", "name: '유령 사냥 사진사'"), ("name: '하늘 만신'", "name: '밤을 찍는 자'"),
]
LOOKS = [  # 11벌. 모자·옷색·물건 조합이 다른 퇴마사와도 서로 겹치지 않게(photographer 시험이 지킨다)
 "lk('bowler', '#5a4632', {H: '#2a2018', h: '#c9a24a', T: '#efe6d2', item: 'camera'})",                                  # 사진사
 "lk('flatcap', '#7a6a52', {H: '#4a3a2a', T: '#efe6d2', item: 'platebox'})",                                              # 사진관 조수
 "lk('bowler', '#3a4a5a', {H: '#1a1a22', T: '#efe6d2', item: 'camera'})",                                                 # 초상 사진사
 "lk('tophat', '#4a2a3a', {H: '#1a1418', h: '#c9a24a', T: '#e0b048', item: 'camera'})",                                   # 사진관 주인
 "lk('tophat', '#1a2b4a', {H: '#1a1a22', h: '#e0b048', T: '#e0b048', C: '#7a2018', item: 'platebox'})",                  # 왕실 사진사
 "lk('grayhair', '#f2ecd8', {H: '#d8d8e0', T: '#e0b048', L: '#c9a24a', item: 'camera', aura: '#ffe3a0'})",               # 빛의 거장
 "lk('slouch', '#5a5a48', {H: '#3a3428', h: '#1a1418', T: '#c9b088', item: 'platebox'})",                                 # 떠돌이 사진사
 "lk('tophat', '#22202a', {H: '#1a1418', h: '#4a4552', T: '#8a8494', item: 'mlantern'})",                                 # 추모 사진사
 "lk('hood', '#3a3050', {H: '#1a1a22', T: '#b07fd0', item: 'camera'})",                                                   # 심령 사진사
 "lk('deerstalker', '#3a4a48', {H: '#2a3432', h: '#8fd3ff', T: '#8fd3ff', item: 'mlantern'})",                            # 유령 사냥 사진사
 "lk('hood', '#14141c', {H: '#0e0e14', T: '#8fd3ff', C: '#2a2a48', item: 'mlantern', aura: '#a0d8ff'})",                 # 밤을 찍는 자
]
# 전직 기술 아이콘 열 개(24×24). 01c_icons.js 의 붓(pxMan 등)을 쓴다.
SKART_JS = """Object.assign(SKART, {
  // 사진사 — 사진관의 길
  shadowaide: g => {
    g.r(3, 2, 18, 20, '#8a6a4a').r(5, 4, 14, 16, '#efe2c0').r(5, 18, 14, 2, '#cdb884');
    pxMan(g, 10, 6, '#2a2238', '#1a1420', '#4a4458');
    g.r(15, 13, 5, 1, '#2a2238').d(20, 13, '#8fd3ff');
  },
  dropshutter: g => {
    g.r(3, 1, 2, 21, '#8a5a2b').r(19, 1, 2, 21, '#8a5a2b').r(3, 1, 18, 2, '#a8743a');
    g.p([[5, 5], [19, 5], [19, 10], [5, 15]], '#c8ccd6').l(5, 15, 19, 10, '#ffffff').r(5, 5, 14, 1, '#8a90a0');
    g.e(12, 19, 3, 3, '#c9a24a').e(12, 19, 1.8, 1.8, '#8fd3ff');
  },
  groupphoto: g => {
    pxMan(g, 2, 7, '#4a5a7a', '#2a2228');
    pxMan(g, 10, 5, '#7a2a3a', '#1a1418');
    pxMan(g, 18, 7, '#5a6a4a', '#4a3a30');
    g.r(1, 21, 22, 1, '#8a6a4a').e(12, 2, 2, 1.6, '#fff6c0').d(12, 2, '#ffffff');
  },
  soulplate: g => {
    g.r(4, 1, 16, 22, '#6a4a2a').r(6, 3, 12, 18, '#9ad0ff').r(6, 3, 2, 5, '#dff2ff');
    g.e(12, 10, 4, 4, '#ffffff').r(8, 10, 9, 7, '#ffffff').d(9, 17, '#ffffff').d(12, 17, '#ffffff').d(15, 17, '#ffffff');
    g.r(10, 9, 2, 2, '#1a2238').r(13, 9, 2, 2, '#1a2238');
  },
  longcloth: g => {
    g.p([[2, 5], [8, 3], [14, 6], [21, 4], [22, 15], [16, 19], [9, 17], [3, 20]], '#4a4460').p([[2, 5], [8, 3], [9, 9], [3, 12]], '#6a6488');
    g.l(8, 3, 9, 17, '#2a2438').l(14, 6, 16, 19, '#2a2438').l(3, 20, 9, 17, '#a8a4c8').l(9, 17, 16, 19, '#a8a4c8').l(16, 19, 22, 15, '#a8a4c8');
  },
  // 사진사 — 심령 사진의 길
  flashbolt: g => {
    for (let i = 0; i < 8; i++) {
      const a = (i * Math.PI) / 4;
      g.l(12 + Math.cos(a) * 5, 9 + Math.sin(a) * 5, 12 + Math.cos(a) * 9, 9 + Math.sin(a) * 9, '#ffd86a');
    }
    g.e(12, 9, 5, 5, '#fff6c0').e(12, 9, 2.6, 2.6, '#ffffff').r(6, 19, 12, 2, '#8a90a0').r(11, 21, 2, 3, '#6a4a2a');
  },
  fivetripods: g => {
    for (const [x, y] of [[5, 8], [12, 5], [19, 8], [8, 15], [16, 15]]) {
      g.l(x, y + 2, x - 3, y + 8, '#a8743a').l(x, y + 2, x, y + 8, '#8a5a2b').l(x, y + 2, x + 3, y + 8, '#a8743a');
      g.r(x - 2, y - 2, 5, 4, '#4a3424').r(x - 2, y - 2, 5, 1, '#7a5a3a').d(x + 3, y, '#8fd3ff');
    }
  },
  plateshatter: g => {
    g.p([[3, 2], [12, 3], [10, 11], [4, 12]], '#9ad0ff').p([[14, 2], [21, 4], [20, 12], [13, 9]], '#bfe6ff').p([[5, 14], [11, 13], [13, 21], [6, 22]], '#7ab8ea').p([[15, 13], [21, 15], [19, 22], [14, 19]], '#9ad0ff');
    g.l(3, 2, 12, 3, '#ffffff').l(14, 2, 21, 4, '#ffffff').l(5, 14, 11, 13, '#ffffff').d(12, 12, '#ffffff').d(13, 11, '#ffd86a').d(11, 13, '#ffd86a').d(12, 10, '#ffd86a');
  },
  posneg: g => {
    g.r(1, 3, 10, 16, '#c9a24a').r(2, 4, 8, 14, '#fff6dc').r(5, 7, 3, 3, '#3a2a20').r(4, 10, 5, 6, '#3a2a20');
    g.r(13, 5, 10, 16, '#5a6a8a').r(14, 6, 8, 14, '#1a2238').r(17, 9, 3, 3, '#dff2ff').r(16, 12, 5, 6, '#dff2ff');
  },
  flashburst: g => {
    for (const [x, y, r] of [[6, 6, 4], [17, 8, 5], [10, 16, 4]]) {
      g.e(x, y, r, r, '#ffd86a').e(x, y, r - 1.6, r - 1.6, '#fff6c0').d(x, y, '#ffffff');
      g.d(x - r - 1, y, '#ffb03a').d(x + r + 1, y, '#ffb03a').d(x, y - r - 1, '#ffb03a').d(x, y + r + 1, '#ffb03a');
    }
    g.l(19, 15, 21, 22, '#bfe6ff').l(3, 13, 2, 21, '#bfe6ff');
  }
});"""
q = lambda s: "'" + s + "'"
def wd_entry(k):
    """03_systems.js 의 무기·기술 항목. 같은 이름표의 다른 표(별자리 chilseong 등)는 거른다."""
    bs = [L.block(j3, m.start()) for m in re.finditer(r'^  ' + re.escape(k) + r': \{', j3, re.M)]
    bs = [b for b in bs if re.search(r"type: '[wc]'", b[:200])]; assert len(bs) == 1, (k, len(bs)); return bs[0]
def retext(e, name, lines, g=None, evo=None):
    e = re.sub(r"name: '[^']*'", 'name: ' + q(name), e, count=1)
    if g: e, n = re.subn(r"\bg: '[^']*'", 'g: ' + q(g), e, count=1); assert n == 1, name
    if evo:
        e, n1 = re.subn(r"evoName: '[^']*'", 'evoName: ' + q(evo[0]), e, count=1); e, n2 = re.subn(r"evoDesc:\s*'[^']*'", 'evoDesc: ' + q(evo[1]), e, count=1); assert n1 == 1 and n2 == 1, name
    m = re.search(r"desc: \[[^\]]*\]", e); assert m and m.group(0).count("',") + 1 == len(lines), name
    return e[:m.start()] + 'desc: [' + ', '.join(q(x) for x in lines) + ']' + e[m.end():]
char = L.entry(j2, 'mudang'); char = char[char.index('{'):]
looks = list(re.finditer(r"look: lk\((?:[^()]|\([^()]*\))*\)", char)); assert len(looks) == 11, len(looks)
for m, new in reversed(list(zip(looks, LOOKS))): char = char[:m.start()] + 'look: ' + new + char[m.end():]
char = L.swap_text(L.rename_ids(char, IDS), CHAR_TEXT)
wds = L.rename_ids(',\n'.join(retext(wd_entry(k), W[k][0], W[k][3], evo=W[k][1:3]) for k in W), IDS)
INNER = [("_t('대동굿')", "_t('단체 사진')"), ("_t('칠성 낙성')", "_t('깨지는 건판')"), ("_t('뇌공강림')", "_t('연속 섬광')")]   # 기술 안에서 띄우는 큰 글씨
sks = L.swap_text(L.rename_ids(',\n'.join(retext(wd_entry(k), S[k][0], S[k][2], g=S[k][1]) for k in S), IDS), INNER)
fuse = []
for fid in ('f_obanggeom', 'f_ilwolbara'):
    k = j6.index(f"id: '{fid}'"); s0 = j6.rindex('\n  {', 0, k) + 1; fuse.append(L.block(j6, s0))
fz = L.swap_text(L.rename_ids(',\n'.join(fuse), IDS), [("n: '오방부적검'", "n: '건판 렌즈'"),
    ("'5초마다 부적을 감은 신칼 열 자루가 사방으로 날아가 꿰뚫는다.'", "'5초마다 건판을 끼운 렌즈 열 개가 사방으로 날아가 꿰뚫는다.'"),
    ("n: '일월바라'", "n: '환등 섬광'"), ("'6초마다 해와 달의 울림이 퍼져 둘레 요괴를 치고 1초 동안 얼린다.'", "'6초마다 환등기 빛의 울림이 퍼져 둘레 괴물을 치고 1초 동안 얼린다.'")])
k = j3.index("} else if (G.cid === 'mudang') {"); ult = L.block(j3, k + 7); ult = ult[ult.index('{'):]   # 궁극기 몸통(조선판 그대로)
left = [s for s in L.korean_strings(char + wds + sks + fz + ult) if re.search(r'[一-鿿]|요괴|엽전|무당|부적|신칼|바라|명두|굿|작두|장군신|넋|저승|신장|칠성|일월|뇌공|만신|벼락', s)]
if left: print('아직 조선판 글:', *left, sep='\n  ')
OUT = f'''/* ======================= v0.39 새 퇴마사 「사진사」 =======================
   tools/port_photographer.py 가 만든 파일 — 손으로 고치지 말고 도구를 고쳐 다시 만든다.
   규칙·수치는 조선퇴마록 v22.8 「무당」 그대로(tests/unit/photographer.test.js), 이름·글·그림은 19세기 사진술에서 새로 지음.
   소재: 유리 건판, 암막 천, 명함판 사진, 섬광 가루, 환등기, 추모 사진과 심령 사진(원자료 확인 여부는 LOG v0.39 · docs/sources.md). */
Object.assign(ITEMS, {{
  camera: [[10, 5, 'n'], [11, 5, 'n'], [10, 6, 'n'], [11, 6, 'y'], [10, 7, 'x'], [11, 7, 'x'], [10, 8, 'x'], [11, 9, 'x'], [10, 10, 'x']], // 삼각대에 올린 상자 카메라
  platebox: [[10, 6, 'o'], [11, 6, 'o'], [10, 7, 'c'], [11, 7, 'w'], [10, 8, 'c'], [11, 8, 'c'], [10, 9, 'o'], [11, 9, 'o']], // 유리 건판 상자
  mlantern: [[11, 4, 'x'], [10, 5, 'n'], [11, 5, 'n'], [10, 6, 'n'], [11, 6, 'y'], [10, 7, 'n'], [11, 7, 'w'], [10, 8, 'n'], [11, 8, 'n']] // 손에 든 환등기
}});
{{
  const PHOTO_IR = {{
    plate: ['........', '.oooooo.', '.occwco.', '.ocwcco.', '.occcco.', '.occcwo.', '.oooooo.', '........'],
    lens: ['..yyyy..', '.yooooy.', 'yocccoyo', 'yoccwoyo', 'yocwcoyo', 'yocccoyo', '.yooooy.', '..yyyy..'],
    flashpowder: ['w..y..w.', '.y.w.y..', '..ywy...', 'ywwwwwy.', '..ywy...', '.xxxxx..', '..xnx...', '...n....'],
    magiclantern: ['....xx..', '....xx..', '.oooooo.', '.oxxooyy', '.oxxooyw', '.oooooo.', '.x....x.', '.x....x.'],
    darkcloth: ['..xxxx..', '.xXXXXx.', 'xXXpXXXx', 'xXpXXpXx', 'xXXXpXXx', 'xXXpXXXx', 'x.xX.xx.', '..x..x..'],
    cdv: ['.wwwwww.', '.wnnnnw.', '.wnssnw.', '.wnssnw.', '.wnBBnw.', '.wnnnnw.', '.wwwwww.', '.w.yy.w.'],
    distwater: ['...oo...', '...ww...', '..wwww..', '.wccccw.', '.wcwccw.', '.wccccw.', '.wccccw.', '.wwwwww.']
  }};
  for (const k in PHOTO_IR) {{
    IR[k] = PHOTO_IR[k];
    ICS[k] = mk(PHOTO_IR[k]);
    ICON[k] = big(ICS[k], 4);
  }}
}}
{SKART_JS}
Object.assign(WD, {{
{wds}
}});
Object.assign(PD, {{
  darkcloth: {{name: '암막 천', max: 5, job: 'photographer', desc: '범위 +6% · 지속시간 +6%'}},
  cdv: {{name: '명함판 사진', max: 5, job: 'photographer', desc: '빵·실링·행운 주머니가 더 자주 나온다 (+25%)'}},
  distwater: {{name: '증류수 병', max: 5, job: 'photographer', desc: '초당 회복 +0.25 · 경험치 +4%'}}
}});
STATS.area.darkcloth = 0.06;
STATS.dur.darkcloth = 0.06;
STATS.drop.cdv = 0.25;
STATS.regen.distwater = 0.25;
STATS.xpGain.distwater = 0.04;
Object.assign(WD, {{
{sks}
}});
CHARS.photographer = {char};
/* 몸 이름표: 04f_exorcists.js 가 이 파일보다 먼저 읽히므로 여기서 직접 붙인다 */
CHARS.photographer.look.b = 'photographer';
for (const br of CHARS.photographer.branches)
  br.tiers.forEach((t, i) => {{
    t.look.b = 'photographer';
    t.look.n = i + 1;
  }});
ULT.photographer = {{n: '일제 섬광', g: 'F', d: '24초마다 눈부신 섬광 열넷이 괴물 위로 내리꽂힌다.'}};
function photoUlt(P, D) {ult}
const PHOTO_FUSE = [
{fz}
];
TASKS.push(
  T('c_photographer', '첫 건판', '점성술 천막에서 3번 기도', 'shrines', 3, {{unlock: 'char:photographer'}}, '사진사 해금'),
  T('t_photographer', '사진사 1차 전직', '사진사로 1차 전직', 'tier_photographer', 1, {{unlock: 'w:magiclantern'}}, '환등기 해금'),
  T('t5_photographer', '거장·밤을 찍는 자가 되다', '사진사로 5차 전직', 'tier_photographer', 5, {{coins: 150, unlock: 'card:munchang'}}, '실링 150<br>타로 카드 · 은둔자')
);
MAXKEYS.add('tier_photographer');
'''
(ROOT / 'src/js/04g_photographer.js').write_text(OUT, encoding='utf8')
print('04g_photographer.js', OUT.count('\n'), '줄')
