"""v0.13 새 퇴마사 「의사」 — 조선퇴마록 「의원」의 규칙·수치를 그대로 옮기고 이름·글·그림만 새로 짓는다.
  python3 tools/port_doctor.py <조선퇴마록 저장소>     # src/js/04c_doctor.js 를 새로 쓰고, 몇 군데 공용 파일에 한 줄씩 끼운다(여러 번 돌려도 같음)
설계: docs/superpowers/specs/2026-12-22-three-exorcists-design.md. 수치가 같은지는 tests/unit/doctor.test.js가 지킨다."""
import sys, re, pathlib
sys.path.insert(0, str(pathlib.Path(__file__).parent)); import port_lib as L
ROOT = pathlib.Path(__file__).resolve().parent.parent; J = pathlib.Path(sys.argv[1]) / 'src' / 'js'
j2, j3, j6 = [(J / f).read_text(encoding='utf8') for f in ('02_data.js', '03_systems.js', '06_run.js')]
IDS = {'uiwon': 'doctor', 'chim': 'scalpel', 'buhang': 'leech', 'jakdu': 'bonesaw', 'hwanyak': 'pill',
       'gamcho': 'quinine', 'nogyong': 'codoil', 'sahyang': 'ether', 'insam': 'tonic',
       'gugeup': 'firstaid', 'tteum': 'cautery', 'bogam': 'medbook', 'yakcho': 'physic', 'hoesaeng': 'revival',
       'bisang': 'arsenic', 'dokchim': 'syringe', 'mandok': 'toxins', 'godok': 'vermin', 'cheondok': 'toxpool',
       'f_hoechun': 'f_panacea', 'f_sahyeol': 'f_bloodsaw'}
WEAPONS = ['chim', 'buhang', 'jakdu', 'hwanyak']; SKILLS = ['gugeup', 'tteum', 'bogam', 'yakcho', 'hoesaeng', 'bisang', 'dokchim', 'mandok', 'godok', 'cheondok']
TEXT = [  # (조선판 글, 새 글) — 무기
 ("name: '은침'", "name: '메스'"), ("evoName: '회춘침'", "evoName: '수술칼 한 벌'"),
 ("'열 개의 침이 넓게 퍼지고, 맞힐 때마다 조금씩 기운이 돌아온다.'", "'열 자루의 메스가 넓게 퍼지고, 맞힐 때마다 조금씩 기운이 돌아온다.'"),
 ("'가는 방향으로 은침 세 개를 부채꼴로 던진다.'", "'가는 방향으로 메스 세 자루를 세 갈래로 던진다.'"), ("'침 +1, 연사 빨라짐'", "'메스 +1, 연사 빨라짐'"), ("'침 +1, 피해 +20%'", "'메스 +1, 피해 +20%'"), ("'침 +1'", "'메스 +1'"),
 ("name: '부항'", "name: '거머리 단지'"), ("evoName: '사혈 부항'", "evoName: '사혈'"),
 ("'붙은 부항이 나쁜 피를 크게 뽑아 내고, 그 기운으로 내 몸을 채운다.'", "'붙은 거머리가 나쁜 피를 크게 뽑아 내고, 그 기운으로 내 몸을 채운다.'"),
 ("'부항 단지를 붙여 요괴의 기운을 서서히 빨아들이고 체력을 조금 회복한다.'", "'거머리를 붙여 괴물의 기운을 서서히 빨아들이고 체력을 조금 회복한다.'"), ("'단지 +1, 지속 +'", "'거머리 +1, 지속 +'"), ("'단지 +1'", "'거머리 +1'"),
 ("name: '약작두'", "name: '뼈톱'"), ("evoName: '천금 작두'", "evoName: '절단 톱'"),
 ("'네 자루의 작두날이 화면을 휘저으며 튕겨 다닌다.'", "'네 자루의 톱날이 화면을 휘저으며 튕겨 다닌다.'"), ("'약재를 써는 작두날을 던진다. 화면 끝에 부딪히면 튕겨 나온다.'", "'뼈를 켜는 톱날을 던진다. 화면 끝에 부딪히면 튕겨 나온다.'"),
 ("name: '환약'", "name: '알약'"), ("evoName: '청심환'", "evoName: '만병통치약'"),
 ("'금박 청심환이 요괴 사이를 열두 번 튕기며 맞을 때마다 터진다.'", "'금박 알약이 괴물 사이를 열두 번 튕기며 맞을 때마다 터진다.'"), ("'동그란 환약이 요괴 사이를 튕기며 여러 번 맞힌다.'", "'동그란 알약이 괴물 사이를 튕기며 여러 번 맞힌다.'"), ("'환약 +1, 피해 +'", "'알약 +1, 피해 +'"), ("'환약 +1'", "'알약 +1'"),
 # 기술 (이름, 아이콘 글자, 설명)
 ("'구급방'", "'구급상자'"), ("'救'", "'F'"), ("'꾸준히 체력을 회복하고, 주기적으로 약기운이 퍼져 주위를 정화한다.'", "'꾸준히 체력을 회복하고, 주기적으로 소독약 기운이 퍼져 주위를 씻어 낸다.'"),
 ("'쑥뜸'", "'달군 인두'"), ("'灸'", "'K'"), ("'몸 둘레에 쑥뜸 불씨를 놓는다. 불씨 위의 요괴는 타들어 간다.'", "'몸 둘레에 달군 인두 자국을 놓는다. 불씨 위의 괴물은 타들어 간다.'"),
 ("'동의보감'", "'의학 전서'"), ("'寶'", "'M'"), ("'의서의 지혜로 체력의 25%를 되찾고 잠시 무적이 되며, 큰 약기운이 퍼진다.'", "'의학 전서의 지혜로 체력의 25%를 되찾고 잠시 무적이 되며, 큰 약기운이 퍼진다.'"),
 ("'약초밭'", "'약초원'"), ("'草'", "'G'"), ("'둘레에 약초밭 세 곳을 일군다. 밭 위에 서면 체력이 차오르고, 밭에 든 요괴는 시든다.'", "'둘레에 약초밭 세 곳을 일군다. 밭 위에 서면 체력이 차오르고, 밭에 든 괴물은 시든다.'"),
 ("'회생'", "'소생술'"), ("'生'", "'V'"),
 ("'비상 연기'", "'비소 연기'"), ("'毒'", "'N'"), ("'발밑에 비상을 태워 넓은 독연기를 피운다.'", "'발밑에 비소를 태워 넓은 독연기를 피운다.'"),
 ("'칠독침'", "'독 주사'"), ("'針'", "'J'"), ("'사방으로 독침을 흩뿌린다. 맞은 요괴는 독이 퍼져 계속 피해를 입는다.'", "'사방으로 독 주삿바늘을 흩뿌린다. 맞은 괴물은 독이 퍼져 계속 피해를 입는다.'"), ("'침 +4, 빨라짐'", "'바늘 +4, 빨라짐'"), ("'침 +4'", "'바늘 +4'"),
 ("'만독불침'", "'만 가지 독'"), ("'萬'", "'X'"), ("'온갖 독을 한꺼번에 퍼뜨려 화면 안 모든 요괴를 중독시킨다.'", "'온갖 독을 한꺼번에 퍼뜨려 화면 안 모든 괴물을 중독시킨다.'"),
 ("'고독'", "'독벌레 병'"), ("'蠱'", "'B'"), ("'독벌레 떼를 풀어 요괴를 물게 한다. 물린 요괴는 중독된다.'", "'병 속의 독벌레 떼를 풀어 괴물을 물게 한다. 물린 괴물은 중독된다.'"),
 ("'천독지'", "'독물 웅덩이'"), ("'池'", "'D'"), ("'발밑에 독의 못을 연다. 못 안의 요괴는 보스까지 느려지고 녹아내린다.'", "'발밑에 독의 웅덩이를 연다. 웅덩이 안의 괴물은 보스까지 느려지고 녹아내린다.'"),
]
CHAR_TEXT = [
 ("name: '의원'", "name: '의사'"), ("seal: '醫'", "seal: 'D'"), ("'침과 약으로 사람을 살리는 의원. 가는 방향으로 은침을 부채꼴로 던진다.'", "'메스와 약으로 사람을 살리던 외과의. 가는 방향으로 메스를 세 갈래로 던진다.'"),
 ("'내의원의 길'", "'병원의 길'"), ("'독술의 길'", "'독물의 길'"),
 ("name: '의관'", "name: '수련의'"), ("name: '내의'", "name: '개업의'"), ("name: '어의'", "name: '외과 과장'"), ("name: '혜민서 제조'", "name: '병원장'"), ("name: '의성'", "name: '왕실 주치의'"),
 ("name: '독의'", "name: '약제사'"), ("name: '비방 의원'", "name: '독물학자'"), ("name: '독선'", "name: '검시관',\n            who: '17세기 프랑스의 역병 의사가 쓰던 부리 가면을 물려받았다. 나쁜 공기를 걸러 준다고 믿던 물건이다.'"), ("name: '고독술사'", "name: '법의학 교수'"), ("name: '독왕'", "name: '독물 감정관',\n            who: '물려받은 17세기 부리 가면을 아직도 쓴다. 독을 다루는 밤에는 옛 믿음도 쓸모가 있다.'"),
]
LOOKS = [  # 차림: (조선판 차림 글 → 새 차림) 순서대로 11벌. 모자·옷색·물건 조합이 교수와도 서로 겹치지 않게.
 "{hat: 'bowler', A: '#2f3a4a', T: '#efe6d2', L: '#6a4a2a', item: 'bag'}",                     # 의사
 "{hat: 'flatcap', A: '#4f8fbf', T: '#efe6d2', L: '#6a4a2a', item: 'bag'}",                    # 수련의
 "{hat: 'bowler', A: '#2f7d6b', T: '#efe6d2', item: 'bag'}",                                   # 개업의
 "{hat: 'headmirror', A: '#efe6d2', T: '#9c1f26', item: 'saw'}",                               # 외과 과장
 "{hat: 'tophat', A: '#2f6b5a', T: '#c9a24a', C: '#efe6d2', item: 'staff'}",                   # 병원장
 "{hat: 'headmirror', A: '#1c1c24', T: '#3f9a7a', L: '#3f9a7a', item: 'bag', aura: '#9af0b0'}",  # 왕실 주치의
 "{hat: 'hood', A: '#5a4a6a', H: '#4a3a30', item: 'vial'}",                                    # 약제사
 "{hat: 'hood', A: '#4a2a5a', H: '#2a2228', T: '#b07fd0', item: 'vial'}",                      # 독물학자
 "{hat: 'beak', A: '#3a1a4a', H: '#1a1418', T: '#b07fd0', item: 'vial'}",                      # 검시관
 "{hat: 'mortar', A: '#2a1a2a', H: '#1a1418', T: '#7fe07f', C: '#b07fd0', item: 'vial'}",      # 법의학 교수
 "{hat: 'beak', A: '#1a1418', H: '#2a2228', T: '#7fe07f', C: '#1a1418', item: 'vial', aura: '#c080ff'}",  # 독물 감정관
]
# ── 꺼내기 ──
char = L.entry(j2, 'uiwon')
looks = list(re.finditer(r"look: lk\((?:[^()]|\([^()]*\))*\)", char))
assert len(looks) == 11, len(looks)
for m, new in reversed(list(zip(looks, LOOKS))):
    char = char[:m.start()] + 'look: lk(' + new[1:new.index(',')].replace("hat: ", "") + ", " + re.search(r"A: ('#\w+')", new).group(1) + ", {" + re.sub(r"hat: '\w+', A: '#\w+',? ?", "", new[1:-1]) + "})" + char[m.end():]
wd = {k: L.entry(j3, k) for k in WEAPONS + SKILLS}
fuse = []
for fid in ('f_hoechun', 'f_sahyeol'):
    i = j6.index(f"id: '{fid}'"); s0 = j6.rindex('\n  {', 0, i) + 1; fuse.append(L.block(j6, s0))
def conv(code, pairs):
    code = L.rename_ids(code, IDS); return L.swap_text(code, pairs, strict=False)
char = L.swap_text(L.rename_ids(char, IDS), CHAR_TEXT)
wds = conv(',\n'.join(wd[k] for k in WEAPONS), TEXT); sks = conv(',\n'.join(wd[k] for k in SKILLS), TEXT)
fz = conv(',\n'.join(fuse), [("n: '회춘 청심침'", "n: '수술과 처방'"), ("'5초마다 사방으로 침 열여섯 개를 흩뿌리고 체력 2%를 되찾는다.'", "'5초마다 사방으로 메스 열여섯 자루를 흩뿌리고 체력 2%를 되찾는다.'"),
    ("n: '사혈 작두'", "n: '사혈 톱'"), ("'6초마다 작두날이 몸 둘레를 크게 한 바퀴 베고, 벤 기운으로 체력 3%를 채운다.'", "'6초마다 톱날이 몸 둘레를 크게 한 바퀴 베고, 벤 기운으로 체력 3%를 채운다.'")])
left = [s for s in L.korean_strings(char + wds + sks + fz) if re.search(r'[一-鿿]|요괴|엽전|침\b|의원|부항|작두|환약|쑥|보감|회생|비상|고독|못 ', s)]
if left: print('아직 조선판 글:', *left, sep='\n  ')
OUT = f'''/* ======================= v0.13 새 퇴마사 「의사」 =======================
   tools/port_doctor.py 가 만든 파일 — 손으로 고치지 말고 도구를 고쳐 다시 만든다.
   규칙·수치는 조선퇴마록 v22.8 「의원」 그대로(tests/unit/doctor.test.js), 이름·글·그림은 19세기 의료에서 새로 지음.
   고증: 거머리 치료와 사혈, 뼈톱, 에테르 마취(1846~), 키니네, 간유, 피하 주사기(1853~), 약초원은 19세기 의료의 실제 물건이다(원자료 확인은 LOG v0.13). */
Object.assign(HATS, {{
  headmirror: ['..........', '...HHHH...', '..HwwHHH..'], // 이마 반사경을 두른 머리
  beak: ['...HHHH...', '..HHHHHH..', '.HHHHHHHH.'] // 챙 넓은 검은 모자(아래 긴 부리 가면과 짝)
}});
Object.assign(ITEMS, {{
  vial: [[10, 7, 'w'], [10, 8, 'g'], [11, 8, 'g'], [10, 9, 'g'], [11, 9, 'g']], // 독약 병
  saw: [[10, 5, 'x'], [10, 6, 'x'], [11, 6, 'w'], [10, 7, 'x'], [11, 7, 'w'], [10, 8, 'x'], [10, 9, 'n'], [10, 10, 'n']] // 뼈톱
}});
{{
  const DOC_IR = {{
    scalpel: ['......w.', '.....xw.', '....xw..', '...xw...', '..nn....', '.nn.....', 'nn......', '........'],
    leech: ['.nnnnnn.', '..wwww..', '.w....w.', '.w.rrrw.', '.wrr..w.', '.w.rrrw.', '.w....w.', '.wwwwww.'],
    bonesaw: ['nn......', 'nxxxxxxx', 'nxwwwwwx', 'nx.x.x.x', 'nn......', '........', '........', '........'],
    pill: ['........', '..rrww..', '.rrrwww.', '.rrrwww.', '.rrrwww.', '..rrww..', '........', '........'],
    quinine: ['...oo...', '...ww...', '..wwww..', '.wwwwww.', '.wggggw.', '.wgwwgw.', '.wggggw.', '.wwwwww.'],
    codoil: ['...xx...', '...yy...', '..yyyy..', '.yywwyb.', '.ywwwbb.', '.yywwyb.', '.yyyyyy.', '.oooooo.'],
    ether: ['.w...w..', '..w.w...', '...oo...', '...bb...', '..bbbb..', '.bccccb.', 'bcwccccb', '.bbbbbb.']
  }};
  for (const k in DOC_IR) {{
    IR[k] = DOC_IR[k];
    ICS[k] = mk(DOC_IR[k]);
    ICON[k] = big(ICS[k], 4);
  }}
}}
Object.assign(WD, {{
{wds}
}});
Object.assign(PD, {{
  quinine: {{name: '키니네', max: 5, job: 'doctor', desc: '모든 회복량 +20% · 초당 회복 +0.15'}},
  codoil: {{name: '간유', max: 5, job: 'doctor', desc: '최대 체력 +12 · 피격 후 무적 +0.06초'}},
  ether: {{name: '에테르', max: 5, job: 'doctor', desc: '치명타 피해 +15%'}}
}});
STATS.maxHp.codoil = 12;
STATS.regen.quinine = 0.15;
STATS.critDmg.ether = 0.15;
STATS.healM.quinine = 0.2;
STATS.iframeB.codoil = 0.06;
Object.assign(WD, {{
{sks}
}});
CHARS.doctor = {char[char.index('{'):]};
ULT.doctor = {{n: '만병통치', g: 'R', d: '24초마다 체력 35%를 회복하고, 화면 안 괴물 모두에게 독을 퍼뜨려 느리게 한다.'}};
function doctorUlt(P, D) {{
  heal((P.maxHp * 0.35) / P.healM);
  for (const e of G.enemies)
    if (!e.dead && !e.prop && inView(e)) {{
      hurt(e, D * 1.2, 0, 0, 0, true);
      (e.dotSrc = HSRC || CUR_SRC || e.dotSrc), (e.dot = Math.max(e.dot || 0, D * 0.15));
      e.dotT = 4;
      e.slow = 3;
    }}
  particle(P.x, P.y - 6, '#9af0b0', 30, 90, 0.8);
}}
const DOCTOR_FUSE = [
{fz}
];
TASKS.push(
  T('c_doctor', '왕진 가방', '제3막 도달', 'maxStage', 3, {{unlock: 'char:doctor'}}, '의사 해금'),
  T('t_doctor', '의사 1차 전직', '의사로 1차 전직', 'tier_doctor', 1, {{unlock: 'w:pill'}}, '알약 해금'),
  T('t5_doctor', '주치의·감정관이 되다', '의사로 5차 전직', 'tier_doctor', 5, {{coins: 150}}, '실링 150')
);
MAXKEYS.add('tier_doctor');
'''
(ROOT / 'src/js/04c_doctor.js').write_text(OUT, encoding='utf8')
print('04c_doctor.js', OUT.count('\n'), '줄')
