"""v0.40 새 퇴마사 「곡마단 곡예사」 — 조선퇴마록 「기생」의 규칙·수치를 그대로 옮기고 이름·글·그림만 새로 짓는다.
  python3 tools/port_acrobat.py <조선퇴마록 저장소>     # src/js/04h_acrobat.js 를 새로 쓴다(여러 번 돌려도 같음)
설계: docs/superpowers/specs/2026-12-23-photographer-acrobat-design.md. 규칙이 같은지는 tests/unit/acrobat.test.js·job_tables.test.js가 지킨다.
공용 파일에 손으로 넣는 것: 03_systems.js(궁극기 분기·AWK_STATIC), 06_run.js(SEAL_OFF·합공·이야기), 05_meta_save.js(과업 이름·결말)."""
import sys, re, pathlib
sys.path.insert(0, str(pathlib.Path(__file__).parent)); import port_lib as L
ROOT = pathlib.Path(__file__).resolve().parent.parent; J = pathlib.Path(sys.argv[1]) / 'src' / 'js'
j2, j3, j6 = [(J / f).read_text(encoding='utf8') for f in ('02_data.js', '03_systems.js', '06_run.js')]
IDS = {'gisaeng': 'acrobat', 'gayageum': 'hoop', 'geommu': 'juggle', 'buchaechum': 'confetti', 'janggu': 'bassdrum', 'horibyeong': 'hipflask',
       'norigae': 'plume', 'binyeo': 'chalk', 'hwagwan': 'circlet',
       'sori': 'fanfare', 'saranga': 'hush', 'jinyang': 'slowwaltz', 'pansori': 'ribbons', 'deugeum': 'ovation',
       'ssanggeom': 'fourknives', 'kkotbi': 'confettirain', 'kalbaram': 'triplespin', 'geomgi': 'knifethrow', 'geomseon': 'dancingknives',
       'f_sanjo': 'f_hoopmarch', 'f_hwagwanmu': 'f_knifeconfetti'}
# 새 이름표가 이미 쓰이고 있으면 멈춘다(계획의 Review Focus 4). 공용 유물 hipflask 는 원래 있는 것.
_have = ''.join((ROOT / 'src/js' / f).read_text(encoding='utf8') for f in ('02_data.js', '03_systems.js', '04c_doctor.js', '04d_hunter.js', '04e_gravedigger.js', '04g_photographer.js', '06_run.js'))
for new in IDS.values():
    if new != 'hipflask' and re.search(r"^\s*'?" + re.escape(new) + r"'?: \{", _have, re.M): raise SystemExit('이미 쓰는 이름표: ' + new)
W = {
 'gayageum': ('굴렁쇠', '불 굴렁쇠', '불붙은 굴렁쇠가 사방으로 물결치며 끝없이 꿰뚫는다.',
              ['굴렁쇠를 굴려 물결치는 길로 가까운 괴물에게 보낸다. 굴렁쇠는 괴물을 꿰뚫는다.', '피해 +20%', '굴렁쇠 +1', '관통 +1, 빨라짐', '굴렁쇠 +1, 피해 +15%']),
 'geommu': ('저글링 칼', '여섯 자루 저글링', '여섯 자루 칼이 몸 가까이 돌고, 쉬지 않고 한 바퀴씩 크게 벤다.',
            ['두 자루 칼이 몸 가까이 빠르게 돌고, 이따금 한 바퀴 크게 벤다.', '피해 +20%', '칼 +1', '큰 베기가 잦아진다', '칼 +1, 피해 +20%']),
 'buchaechum': ('색종이', '색종이 비', '색종이 물결이 두 겹으로 퍼지고, 색종이 비가 내린 자리는 괴물을 묶어 둔다.',
                ['색종이를 뿌려 물결을 둥글게 퍼뜨린다. 물결에 맞은 괴물은 느려진다.', '물결 범위 +', '피해 +', '빨라짐', '범위 +, 피해 +']),
 'janggu': ('큰북', '행진 북', '행진 북이 쉼 없이 울려 둘레의 괴물을 붙잡아 둔다.',
            ['큰북을 쳐서 둘레의 괴물을 치고 잠깐 멈춰 세운다.', '범위 +', '피해 +', '두 번 연달아 친다', '빨라짐, 피해 +']),
}
S = {
 'sori': ('팡파르', 'F', ['나팔 소리가 둥글게 퍼져 둘레를 치고, 굴렁쇠가 사방으로 흩어진다.', '피해 +', '범위 +', '굴렁쇠 +4', '피해 +30%']),
 'saranga': ('숨죽인 객석', 'Q', ['아슬아슬한 묘기에 화면 안 괴물이 넋을 잃고 멈춰 서서 서서히 깎인다. 보스는 멈추지 않는다.', '멈추는 시간 +', '피해 +', '빨라짐', '멈추는 시간 +, 피해 +30%']),
 'jinyang': ('느린 왈츠', 'W', ['느린 왈츠가 흐르는 동안 화면의 괴물이 모두 느려지고 계속 피해를 입는다.', '지속 +', '피해 +', '빨라짐', '지속 +, 피해 +30%']),
 'pansori': ('리본 두 줄기', 'R', ['긴 리본 두 줄기가 물결치며 주위를 길게 훑는다.', '길이 +', '피해 +', '줄기 +1', '빨리 돈다, 피해 +30%']),
 'deugeum': ('기립 박수', 'V', ['묘기가 절정에 이르러 화면 안 모든 괴물을 크게 치고, 내 체력을 20% 되찾는다.', '피해 +', '빨라짐', '피해 +', '회복 30%, 피해 +30%']),
 'ssanggeom': ('칼 네 자루', 'K', ['공중에 던진 칼날 넷이 몸 둘레를 넓게 돈다.', '피해 +', '칼날 +2', '반경 +', '칼날 +2, 피해 +25%']),
 'kkotbi': ('색종이 소나기', 'C', ['괴물 무리 위로 색종이를 뿌린다. 색종이 속 괴물은 느려지고 붙잡힌다.', '소나기 +1', '피해 +', '범위 +', '소나기 +2, 피해 +']),
 'kalbaram': ('세 바퀴 돌기', 'S', ['몸을 세 번 돌려 둘레를 칼로 벤다.', '피해 +', '범위 +', '빨라짐', '네 번 돈다, 피해 +']),
 'geomgi': ('칼 던지기', 'T', ['던진 칼이 사방으로 날아가 길게 꿰뚫는다.', '칼 +2', '피해 +', '빨라짐', '칼 +4, 피해 +25%']),
 'geomseon': ('춤추는 칼', 'D', ['저절로 춤추는 칼들이 내려와 괴물을 쫓아다니며 벤다.', '칼 +1', '피해 +', '칼 +1', '칼 +2, 피해 +25%']),
}
CHAR_TEXT = [
 ("name: '기생'", "name: '곡마단 곡예사'"), ("seal: '妓'", "seal: 'A'"),
 ("'가무와 시로 이름난 예인. 가야금 가락이 물결치며 요괴를 꿰뚫는다.'", "'떠돌이 곡마단의 간판 곡예사. 굴렁쇠가 물결치며 굴러가 괴물을 꿰뚫는다.'"),
 ("'풍류의 길'", "'무대의 길'"), ("'검무의 길'", "'칼의 길'"),
 ("name: '관기'", "name: '신입 단원'"), ("name: '행수기생'", "name: '줄타기 곡예사'"), ("name: '명기'", "name: '공중그네 곡예사'"),
 ("name: '대명창'", "name: '간판 곡예사'"), ("name: '국창'", "name: '곡마단의 별'"),
 ("name: '검무기'", "name: '칼 던지기 조수'"), ("name: '협기'", "name: '칼 삼키는 이'"), ("name: '의기'", "name: '칼 던지기 명수'"),
 ("name: '검무 대가'", "name: '불칼 곡예사'"), ("name: '검선'", "name: '칼춤의 대가'"),
]
LOOKS = [  # 11벌. 모자·옷색·물건 조합이 다른 퇴마사와도 서로 겹치지 않게(acrobat 시험이 지킨다)
 "lk('feathercap', '#c23b2a', {H: '#7a2018', h: '#e0b048', T: '#e0b048', item: 'hoopring'})",                             # 곡마단 곡예사
 "lk('kerchief', '#8a6a9a', {H: '#c23b2a', T: '#efe6d2', item: 'hoopring'})",                                             # 신입 단원
 "lk('wreath', '#3a7a8a', {H: '#e0b048', h: '#efe6d2', T: '#efe6d2', item: 'hoopring'})",                                 # 줄타기 곡예사
 "lk('feathercap', '#2a4a8a', {H: '#1a2b4a', h: '#e0b048', T: '#e0b048', item: 'drumstick'})",                            # 공중그네 곡예사
 "lk('tophat', '#9a2a3a', {H: '#1a1418', h: '#e0b048', T: '#e0b048', C: '#efe6d2', item: 'hoopring'})",                   # 간판 곡예사
 "lk('wreath', '#f2e6d2', {H: '#e0b048', h: '#ffd86a', T: '#e0b048', L: '#c23b2a', item: 'hoopring', aura: '#ffb0d0'})",  # 곡마단의 별
 "lk('kerchief', '#4a4a5a', {H: '#2a2a38', T: '#c23b2a', item: 'jknife'})",                                               # 칼 던지기 조수
 "lk('bicorne', '#5a2a4a', {h: '#e0b048', T: '#e0b048', item: 'jknife'})",                                                # 칼 삼키는 이
 "lk('feathercap', '#1a1418', {H: '#1a1418', h: '#c23b2a', T: '#c23b2a', item: 'jknife'})",                               # 칼 던지기 명수
 "lk('hood', '#7a2a18', {H: '#3a1410', T: '#ffb04a', C: '#1a1418', item: 'jknife'})",                                     # 불칼 곡예사
 "lk('bicorne', '#efe6d2', {H: '#efe6d2', h: '#d86a8a', T: '#d86a8a', L: '#e0b048', item: 'jknife', aura: '#ffb0d0'})",  # 칼춤의 대가
]
SKART_JS = """Object.assign(SKART, {
  // 곡예사 — 무대의 길
  fanfare: g => {
    g.p([[2, 10], [12, 9], [20, 4], [20, 19], [12, 14], [2, 13]], '#e0b048').p([[2, 12], [12, 12], [20, 13], [20, 19], [12, 14], [2, 13]], '#b07a2a').r(1, 9, 2, 5, '#fff0b0');
    g.r(7, 6, 2, 3, '#c9a24a').r(11, 5, 2, 4, '#c9a24a').o(20, 11, 3, 8, '#fff0b0').d(22, 3, '#ff8ab0').d(23, 7, '#8fd3ff').d(22, 20, '#7fe07f');
  },
  hush: g => {
    g.r(0, 19, 24, 5, '#3a2a3a');
    for (let i = 0; i < 6; i++) g.e(2 + i * 4, 19, 2, 2, i % 2 ? '#6a5a6a' : '#5a4a5a');
    g.l(0, 14, 23, 14, '#efe6d2');
    pxMan(g, 10, 0, '#c23b2a', '#e0b048');
    g.l(3, 7, 20, 7, '#a8743a');
  },
  slowwaltz: g => {
    g.o(12, 12, 10, 10, '#b07fd0').o(12, 12, 7, 7, '#8a5ab0').o(12, 12, 4, 4, '#d8b0f0');
    g.r(11, 4, 1, 9, '#fff0b0').r(12, 4, 4, 1, '#fff0b0').r(15, 4, 1, 5, '#fff0b0').e(10, 14, 2, 1.6, '#fff0b0').e(14, 10, 2, 1.6, '#fff0b0');
  },
  ribbons: g => {
    for (let i = 0; i < 22; i++) {
      g.r(1 + i, Math.round(7 + Math.sin(i * 0.6) * 4), 1, 3, '#ff8ab0').r(1 + i, Math.round(16 + Math.cos(i * 0.6) * 4), 1, 3, '#8fd3ff');
    }
    g.l(0, 1, 3, 8, '#a8743a').l(0, 22, 3, 16, '#a8743a');
  },
  ovation: g => {
    for (const [x, y, c] of [[3, 12, '#e8b98f'], [9, 9, '#d8a27a'], [15, 9, '#e8b98f'], [21, 12, '#d8a27a']]) g.r(x - 2, y, 4, 12, c).r(x - 2, y, 4, 2, '#fff0d8').r(x - 2, y + 9, 4, 3, '#2a2238');
    g.d(6, 5, '#ffd86a').d(12, 3, '#ff8ab0').d(18, 5, '#8fd3ff').d(4, 2, '#7fe07f').d(20, 2, '#ffd86a').d(12, 6, '#ffffff');
  },
  // 곡예사 — 칼의 길
  fourknives: g => {
    for (let i = 0; i < 4; i++) {
      const a = (i * Math.PI) / 2 + 0.5,
        c = Math.cos(a),
        s = Math.sin(a);
      g.l(12 + c * 4, 12 + s * 4, 12 + c * 10, 12 + s * 10, '#e6e8f0', 2).l(12 + c * 2, 12 + s * 2, 12 + c * 4, 12 + s * 4, '#7a2018', 2);
    }
    g.o(12, 12, 11, 11, '#5a6070').d(12, 12, '#e0b048');
  },
  confettirain: g => {
    const C = ['#ffd86a', '#ff8ab0', '#8fd3ff', '#7fe07f', '#f2e6d2'];
    for (let i = 0; i < 26; i++) g.r((i * 7 + 2) % 23, (i * 5 + 1) % 20, 2, 1 + (i % 2), C[i % 5]);
    g.r(1, 21, 22, 2, '#4a3a4a').r(1, 21, 22, 1, '#6a5a6a');
  },
  triplespin: g => {
    g.o(12, 13, 10, 5, '#e6e8f0').o(12, 13, 7, 3.4, '#aab0bc').o(12, 13, 4, 2, '#e6e8f0');
    pxMan(g, 10, 3, '#c23b2a', '#e0b048');
    g.l(15, 11, 22, 9, '#e6e8f0').d(22, 9, '#ffffff');
  },
  knifethrow: g => {
    g.e(17, 12, 6, 9, '#efe6d2').e(17, 12, 4, 6, '#c23b2a').e(17, 12, 2, 3, '#efe6d2').d(17, 12, '#1a1418');
    g.l(1, 12, 5, 12, '#7a2018', 2).l(5, 12, 15, 12, '#e6e8f0', 2).d(15, 12, '#ffffff').l(2, 5, 8, 7, '#aab0bc').l(2, 19, 8, 17, '#aab0bc');
  },
  dancingknives: g => {
    for (const [x, y, t] of [[5, 4, 1], [12, 8, -1], [19, 3, 1]]) {
      g.l(x, y, x + t * 2, y + 11, '#e6e8f0', 2).r(x - 2 + t * 2, y + 11, 5, 1, '#e0b048').r(x + t * 2, y + 12, 1, 3, '#7a2018').d(x, y - 1, '#ffffff');
      g.d(x - 3, y + 4, '#ffb0d0').d(x + 4, y + 7, '#ffb0d0');
    }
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
k0 = j2.index('CHARS.gisaeng = {'); char = L.block(j2, k0); char = char[char.index('{'):]
looks = list(re.finditer(r"look: lk\((?:[^()]|\([^()]*\))*\)", char)); assert len(looks) == 11, len(looks)
for m, new in reversed(list(zip(looks, LOOKS))): char = char[:m.start()] + 'look: ' + new + char[m.end():]
char = L.swap_text(L.rename_ids(char, IDS), CHAR_TEXT)
wds = L.rename_ids(',\n'.join(retext(wd_entry(k), W[k][0], W[k][3], evo=W[k][1:3]) for k in W), IDS)
INNER = [("_t('진양조')", "_t('느린 왈츠')"), ("_t('득음')", "_t('기립 박수')"), ("_t('사랑가')", "_t('숨죽인 객석')")]   # 기술 안에서 띄우는 큰 글씨
sks = L.swap_text(L.rename_ids(',\n'.join(retext(wd_entry(k), S[k][0], S[k][2], g=S[k][1]) for k in S), IDS), INNER)
# 그림만 더하는 한 줄(시험은 LOOK 줄을 빼고 견준다): 느린 왈츠가 깎을 때마다 괴물 머리 위에 기포
_i = sks.index('slowwaltz: {'); _j = sks.index('w.tk = 0.5;', _i); _ind = sks[sks.rindex('\n', 0, _j) + 1:_j]
sks = sks[:_j] + 'w.tk = 0.5;\n' + _ind + 'LOOK.waltz();' + sks[_j + len('w.tk = 0.5;'):]
fuse = []
for fid in ('f_sanjo', 'f_hwagwanmu'):
    k = j6.index(f"id: '{fid}'"); s0 = j6.rindex('\n  {', 0, k) + 1; fuse.append(L.block(j6, s0))
fz = L.swap_text(L.rename_ids(',\n'.join(fuse), IDS), [("n: '산조 장단'", "n: '굴렁쇠 행진'"),
    ("'5초마다 장단이 둘레를 울리고 가락 열두 줄기가 사방으로 퍼진다.'", "'5초마다 북이 둘레를 울리고 굴렁쇠 열두 개가 사방으로 퍼진다.'"),
    ("n: '검무 화관'", "n: '칼과 색종이'"), ("'5초마다 꽃비 세 곳을 뿌리고 칼춤으로 한 바퀴 크게 벤다.'", "'5초마다 색종이 세 곳을 뿌리고 칼로 한 바퀴 크게 벤다.'")])
k = j3.index("} else if (G.cid === 'gisaeng') {"); ult = L.block(j3, k + 7); ult = ult[ult.index('{'):]   # 궁극기 몸통(조선판 그대로)
left = [s for s in L.korean_strings(char + wds + sks + fz + ult) if re.search(r'[一-鿿]|요괴|엽전|기생|가야금|검무|부채|장구|가락|소리꾼|사랑가|진양|판소리|득음|꽃비|꽃잎|칼바람|검기|신검|검선|산조|화관', s)]
if left: print('아직 조선판 글:', *left, sep='\n  ')
OUT = f'''/* ======================= v0.40 새 퇴마사 「곡마단 곡예사」 =======================
   tools/port_acrobat.py 가 만든 파일 — 손으로 고치지 말고 도구를 고쳐 다시 만든다.
   규칙·수치는 조선퇴마록 v22.8 「기생」 그대로(tests/unit/acrobat.test.js), 이름·글·그림은 19세기 떠돌이 곡마단에서 새로 지음.
   소재: 굴렁쇠 묘기, 칼 저글링과 칼 던지기, 줄타기, 공중그네, 행진 북(원자료 확인 여부는 LOG v0.40 · docs/sources.md). */
Object.assign(ITEMS, {{
  hoopring: [[10, 5, 'y'], [11, 5, 'y'], [9, 6, 'y'], [11, 7, 'y'], [9, 8, 'y'], [10, 9, 'y'], [11, 9, 'y'], [11, 6, 'r'], [9, 7, 'r'], [11, 8, 'r']], // 굴렁쇠
  jknife: [[11, 3, 'w'], [11, 4, 'w'], [11, 5, 'w'], [11, 6, 'w'], [11, 7, 'x'], [10, 8, 'y'], [11, 8, 'y'], [11, 9, 'R']], // 던지는 칼
  drumstick: [[11, 3, 'w'], [11, 4, 'w'], [11, 5, 'o'], [11, 6, 'o'], [11, 7, 'o'], [11, 8, 'o'], [11, 9, 'o']] // 북채
}});
{{
  const ACRO_IR = {{
    hoop: ['..yyyy..', '.yrrrry.', 'yr....ry', 'yr....ry', 'yr....ry', 'yr....ry', '.yrrrry.', '..yyyy..'],
    juggle: ['w....w..', '.w...w..', '..w.w..w', '..yw..w.', '.RR.yw..', 'RR..RRy.', '....RR..', '........'],
    confetti: ['y..c..p.', '.r..y..g', 'c..g..r.', '.p..c..y', 'g..r..p.', '.y..g..c', 'r..p..y.', '.c..r..g'],
    bassdrum: ['..rrrr..', '.rwwwwr.', 'rwwyywwr', 'rwywwywr', 'rwywwywr', 'rwwyywwr', '.rwwwwr.', '..rrrr.o'],
    plume: ['.....ww.', '....wwcw', '...wwcw.', '..wwcw..', '.wwcw...', '.wcw....', '.yw.....', 'y.......'],
    chalk: ['........', '.wwww...', 'wwwwww..', 'wwxwww.w', 'wwwwww..', '.wwww.w.', '...w...w', '.w...w..'],
    circlet: ['........', '.y.y.y..', 'yyyyyyy.', 'yryryry.', 'yyyyyyy.', 'y.....y.', '.y...y..', '..yyy...']
  }};
  for (const k in ACRO_IR) {{
    IR[k] = ACRO_IR[k];
    ICS[k] = mk(ACRO_IR[k]);
    ICON[k] = big(ICS[k], 4);
  }}
}}
{SKART_JS}
Object.assign(WD, {{
{wds}
}});
Object.assign(PD, {{
  plume: {{name: '깃털 장식', max: 5, job: 'acrobat', desc: '치명타 +4% · 이동 속도 +4%'}},
  chalk: {{name: '분필 가루', max: 5, job: 'acrobat', desc: '투사체 속도 +8% · 재사용 대기 −4%'}},
  circlet: {{name: '금박 머리띠', max: 5, job: 'acrobat', desc: '범위 +8% · 경험치 +5%'}}
}});
STATS.crit.plume = 0.04;
STATS.spd.plume = 0.04;
STATS.pspd.chalk = 0.08;
STATS.cd.chalk = 0.04;
STATS.area.circlet = 0.08;
STATS.xpGain.circlet = 0.05;
Object.assign(WD, {{
{sks}
}});
CHARS.acrobat = {char};
/* 몸 이름표: 04f_exorcists.js 가 이 파일보다 먼저 읽히므로 여기서 직접 붙인다 */
CHARS.acrobat.look.b = 'acrobat';
for (const br of CHARS.acrobat.branches)
  br.tiers.forEach((t, i) => {{
    t.look.b = 'acrobat';
    t.look.n = i + 1;
  }});
ULT.acrobat = {{n: '대단원', g: 'E', d: '24초마다 화면 안 괴물이 3초 동안 넋을 잃고 멈추고, 색종이 바람이 휩쓴다.'}};
function acroUlt(P, D) {ult}
const ACRO_FUSE = [
{fz}
];
TASKS.push(
  T('c_acrobat', '천막의 초대장', '제9막 도달', 'maxStage', 9, {{unlock: 'char:acrobat'}}, '곡마단 곡예사 해금'),
  T('t_acrobat', '곡예사 1차 전직', '곡마단 곡예사로 1차 전직', 'tier_acrobat', 1, {{unlock: 'w:bassdrum'}}, '큰북 해금'),
  T('t5_acrobat', '별·칼춤의 대가가 되다', '곡마단 곡예사로 5차 전직', 'tier_acrobat', 5, {{coins: 150}}, '실링 150')
);
MAXKEYS.add('tier_acrobat');
'''
(ROOT / 'src/js/04h_acrobat.js').write_text(OUT, encoding='utf8')
print('04h_acrobat.js', OUT.count('\n'), '줄')
