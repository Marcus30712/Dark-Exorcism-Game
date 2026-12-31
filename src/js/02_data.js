/* ======================= monsters =======================
   v22.7 이름과 유래는 공개 자료(src)를 따른다. 대조표: docs/specs/2026-12-03-괴물-출처-정리.md
   참고 문헌: 고성배, 『한국 괴물 도감』(위즈덤하우스, 2019) */
// c: n 일반 · e 엘리트 · m 중간 보스 · b 막 보스
const EN = {
  gwihwa: {
    n: '윌오더위스프',
    c: 'n',
    st: 1,
    t: 'wisp',
    A: '#8fd3ff',
    B: '#3a5f9e',
    hp: 5,
    spd: 40,
    dmg: 4,
    r: 4,
    xp: 1,
    ai: 'zig',
    fly: 1,
    d: '늪과 골목을 떠도는 푸른 불. 흔들리며 다가온다.',
    src: '토머스 카이틀리 『요정 신화』(1828) 「윌오더위스프」'
  },
  kkeomeok: {
    n: '검댕 덩이',
    c: 'n',
    st: 1,
    t: 'soot',
    A: '#2a2630',
    B: '#1a1418',
    hp: 8,
    spd: 36,
    dmg: 5,
    r: 4,
    xp: 1,
    ai: 'swarm',
    d: '굴뚝 연기와 안개가 뭉친 검은 덩어리. 무리 지어 몰려온다.',
    src: '게임에서 지음(19세기 런던의 석탄 안개에서 착안)'
  },
  dokkaebi: {
    n: '임프',
    c: 'n',
    st: 1,
    t: 'imp',
    A: '#3f9a5a',
    B: '#2a5a3a',
    hp: 12,
    spd: 30,
    dmg: 6,
    r: 5,
    xp: 2,
    d: '몽둥이를 든 작은 악동 요정. 곧장 다가온다.',
    src: '토머스 카이틀리 『요정 신화』(1828) 영국 편'
  },
  dungap: {
    n: '피리 소리에 홀린 쥐',
    c: 'n',
    st: 2,
    t: 'rat',
    A: '#6a6058',
    B: '#c8a0a0',
    hp: 7,
    spd: 58,
    dmg: 5,
    r: 3,
    xp: 1,
    ai: 'swarm',
    d: '피리 소리를 따라 떼로 빠르게 달려드는 쥐.',
    src: '로버트 브라우닝 「하멜른의 피리 부는 사나이」(1842)'
  },
  baekyeou: {
    n: '여우 레이너드',
    c: 'n',
    st: 2,
    t: 'fox',
    A: '#c8642a',
    B: '#e8a060',
    hp: 16,
    spd: 50,
    dmg: 7,
    r: 5,
    xp: 3,
    ai: 'charge',
    d: '꾀 많은 붉은 여우. 잠시 멈췄다가 덮친다.',
    src: '중세 우화 『여우 레이너드』 · 괴테 『라이네케 여우』(1794)'
  },
  sikingyeon: {
    n: '고갯길 늑대',
    c: 'n',
    st: 3,
    t: 'wolf',
    A: '#6a5a4a',
    B: '#4a3a30',
    hp: 20,
    spd: 50,
    dmg: 8,
    r: 5,
    xp: 3,
    d: '마차를 쫓아 산에서 내려온 굶주린 늑대.',
    src: '브램 스토커 『드라큘라』(1897) 1장'
  },
  changgwi: {
    n: '밴시',
    c: 'n',
    st: 3,
    t: 'banshee',
    A: '#c8d0dc',
    B: '#8a9aaa',
    hp: 22,
    spd: 26,
    dmg: 8,
    r: 5,
    xp: 3,
    ai: 'shoot',
    fly: 1,
    d: '죽음을 미리 알리며 우는 여인의 넋. 멀리서 울음을 던진다.',
    src: '토머스 크로프턴 크로커 『아일랜드 남부의 요정 전설』(1825) 「밴시」 · 행동은 게임 속 각색'
  },
  sammokgu: {
    n: '처치 그림',
    c: 'n',
    st: 3,
    t: 'grim',
    A: '#2a2630',
    B: '#1a1418',
    hp: 28,
    spd: 44,
    dmg: 9,
    r: 5,
    xp: 3,
    ai: 'charge',
    d: '교회 묘지를 지킨다는 검은 개. 멈칫한 뒤 돌진한다.',
    src: '윌리엄 헨더슨 『북부 지방 민속 노트』(1866) · 눈 셋은 게임 속 각색'
  },
  ieoin: {
    n: '머로우',
    c: 'n',
    st: 4,
    t: 'merrow',
    A: '#4a9a8a',
    B: '#2a6a6a',
    hp: 30,
    spd: 28,
    dmg: 9,
    r: 5,
    xp: 3,
    ai: 'leap',
    d: '물갈퀴 손에 붉은 모자를 쓴 바다 사람. 뛰어오르며 다가온다.',
    src: '토머스 크로프턴 크로커 『아일랜드 남부의 요정 전설』(1825) 「머로우」'
  },
  geumhyeol: {
    n: '은비늘',
    c: 'n',
    st: 4,
    t: 'fish',
    A: '#c8d0dc',
    B: '#8a9aaa',
    hp: 18,
    spd: 48,
    dmg: 8,
    r: 4,
    xp: 2,
    ai: 'zig',
    fly: 1,
    d: '안개 속을 헤엄치는 은빛 물고기.',
    src: '게임에서 지음'
  },
  ineo: {
    n: '인어',
    c: 'n',
    st: 4,
    t: 'mermaid',
    A: '#3a8a9a',
    B: '#2a6a8a',
    hp: 26,
    spd: 30,
    dmg: 9,
    r: 5,
    xp: 3,
    ai: 'shoot',
    d: '물빛 꼬리의 바다 아가씨. 물방울을 쏜다.',
    src: '한스 크리스티안 안데르센 「인어 공주」(1837) · 행동은 게임 속 각색'
  },
  songaksi: {
    n: '흰 옷의 여인',
    c: 'n',
    st: 5,
    t: 'whitelady',
    A: '#e8ecf4',
    B: '#c8d0dc',
    hp: 30,
    spd: 26,
    dmg: 10,
    r: 5,
    xp: 3,
    ai: 'shoot',
    fly: 1,
    d: '폐허를 떠도는 흰 옷 입은 여인의 넋. 떠다니며 원망 서린 기운을 던진다.',
    src: '유럽 여러 성과 수도원에 전하는 「흰 옷의 여인」 전설 · 던지는 행동은 게임 속 각색'
  },
  dalgyal: {
    n: '얼굴 없는 순례자',
    c: 'n',
    st: 5,
    t: 'pilgrim',
    A: '#6a5a4a',
    B: '#4a3a30',
    hp: 34,
    spd: 30,
    dmg: 10,
    r: 5,
    xp: 3,
    ai: 'charge',
    d: '두건 속 얼굴이 밋밋한 유령.',
    src: '게임에서 지음'
  },
  mongdal: {
    n: '모자 쓴 신사 유령',
    c: 'n',
    st: 5,
    t: 'ghostHat',
    A: '#dfe6f0',
    B: '#8a9aaa',
    hp: 32,
    spd: 30,
    dmg: 10,
    r: 5,
    xp: 3,
    fly: 1,
    d: '실크해트를 쓰고 떠도는 신사의 넋.',
    src: '게임에서 지음'
  },
  hwangchung: {
    n: '무덤 벌레',
    c: 'n',
    st: 6,
    t: 'maggot',
    A: '#e8e0c0',
    B: '#b8a880',
    hp: 10,
    spd: 60,
    dmg: 6,
    r: 3,
    xp: 1,
    ai: 'swarm',
    d: '떼 지어 기는 작은 벌레. 작고 빠르다.',
    src: '에드거 앨런 포 「정복자 벌레」(1843)'
  },
  sikinchung: {
    n: '어미 무덤 벌레',
    c: 'n',
    st: 6,
    t: 'maggot',
    A: '#d8c890',
    B: '#a08850',
    hp: 36,
    spd: 24,
    dmg: 10,
    r: 5,
    xp: 3,
    ai: 'split',
    sc: 1.4,
    d: '쓰러지면 무덤 벌레 두 마리로 갈라진다.',
    src: '에드거 앨런 포 「정복자 벌레」(1843) · 갈라짐은 게임 속 각색'
  },
  golsaeng: {
    n: '독거머리',
    c: 'n',
    st: 6,
    t: 'leech',
    A: '#4a3a40',
    B: '#2a2028',
    hp: 40,
    spd: 26,
    dmg: 10,
    r: 5,
    xp: 3,
    ai: 'shoot',
    sc: 1.4,
    d: '뼈빛 거머리. 독침을 뱉는다.',
    src: '게임에서 지음(19세기 거머리 치료에서 착안)'
  },
  jomagu: {
    n: '코볼트',
    c: 'n',
    st: 7,
    t: 'kobold',
    A: '#6a5a4a',
    B: '#8a3a2a',
    hp: 20,
    spd: 48,
    dmg: 8,
    r: 4,
    xp: 2,
    ai: 'swarm',
    sc: 0.8,
    d: '광산과 산속에 사는 작고 날랜 것.',
    src: '토머스 카이틀리 『요정 신화』(1828) 독일 편'
  },
  baekduyacha: {
    n: '크람푸스',
    c: 'n',
    st: 7,
    t: 'krampus',
    A: '#3a2a28',
    B: '#5a3a30',
    hp: 60,
    spd: 30,
    dmg: 12,
    r: 6,
    xp: 4,
    d: '눈 덮인 산골에 겨울밤마다 내려온다는 뿔 달린 것.',
    src: '알프스 지방의 겨울 민속'
  },
  geumgang: {
    n: '페르히텐',
    c: 'n',
    st: 7,
    t: 'perchten',
    A: '#c8a040',
    B: '#6a4a2a',
    hp: 70,
    spd: 28,
    dmg: 13,
    r: 6,
    xp: 5,
    ai: 'charge',
    d: '금빛 탈을 쓴 겨울의 무리. 힘을 모았다가 들이받는다.',
    src: '야코프 그림 『독일 신화』(1835)의 「페르히타」'
  },
  inmyeonjo: {
    n: '하피',
    c: 'n',
    st: 8,
    t: 'harpy',
    A: '#6a5a4a',
    B: '#4a3a30',
    hp: 40,
    spd: 40,
    dmg: 11,
    r: 5,
    xp: 4,
    ai: 'zig',
    fly: 1,
    d: '여인의 얼굴을 한 새.',
    src: '토머스 불핀치 『신화의 시대』(1855)'
  },
  haejungjo: {
    n: '알바트로스',
    c: 'n',
    st: 8,
    t: 'albatross',
    A: '#e8ecf4',
    B: '#b8c0d0',
    pal: {s: '#3a6fd0'},
    hp: 36,
    spd: 46,
    dmg: 11,
    r: 5,
    xp: 4,
    ai: 'shoot',
    fly: 1,
    d: '바다 위를 나는 큰 새. 깃털을 날린다.',
    src: '새뮤얼 테일러 콜리지 「늙은 수부의 노래」(1798) · 행동은 게임 속 각색'
  },
  mamyeongjo: {
    n: '밤올빼미',
    c: 'n',
    st: 8,
    t: 'owl',
    A: '#5a4a3a',
    B: '#3a2a20',
    pal: {s: '#4a3a30'},
    hp: 44,
    spd: 42,
    dmg: 12,
    r: 5,
    xp: 4,
    ai: 'charge',
    fly: 1,
    d: '밤에 우는 새. 내리꽂힌다.',
    src: '게임에서 지음'
  },
  honjwi: {
    n: '납골당 쥐',
    c: 'n',
    st: 9,
    t: 'rat',
    A: '#b8c0d0',
    B: '#8a8494',
    hp: 24,
    spd: 54,
    dmg: 6,
    r: 3,
    xp: 2,
    ai: 'swarm',
    d: '뼈 사이를 떼로 몰려다니는 쥐.',
    src: '게임에서 지음'
  },
  gwigok: {
    n: '시체 양초',
    c: 'n',
    st: 9,
    t: 'candle',
    A: '#9fe0d0',
    B: '#3a8a7a',
    hp: 30,
    spd: 40,
    dmg: 8,
    r: 4,
    xp: 3,
    ai: 'explode',
    fly: 1,
    d: '죽음을 미리 알린다는 푸른 불. 사라질 때 불티를 흩뿌린다.',
    src: '웨일스 민속 · 워트 사이크스 『영국의 고블린』(1880) · 행동은 게임 속 각색'
  },
  jibak: {
    n: '묶인 넋',
    c: 'n',
    st: 9,
    t: 'boundsoul',
    A: '#b8c0d8',
    B: '#7a88a8',
    hp: 80,
    spd: 18,
    dmg: 11,
    r: 6,
    xp: 5,
    fly: 1,
    d: '한 자리에 묶인 넋. 느리지만 질기다.',
    src: '게임에서 지음'
  },
  geuseunsae: {
    n: '성의 박쥐',
    c: 'n',
    st: 10,
    t: 'bat',
    A: '#2a2030',
    B: '#1a1418',
    pal: {s: '#1a1418', k: '#e0b048'},
    hp: 60,
    spd: 44,
    dmg: 14,
    r: 5,
    xp: 5,
    ai: 'charge',
    fly: 1,
    d: '검은 박쥐. 어둠 속에서 내리꽂힌다.',
    src: '브램 스토커 『드라큘라』(1897)'
  },
  dudu: {
    n: '레드캡',
    c: 'n',
    st: 10,
    t: 'redcap',
    A: '#4a4a54',
    B: '#2a2a30',
    hp: 80,
    spd: 30,
    dmg: 15,
    r: 5,
    xp: 5,
    d: '폐허가 된 성에 살며 모자를 붉게 물들인다는 고약한 난쟁이.',
    src: '윌리엄 헨더슨 『북부 지방 민속 노트』(1866)'
  },
  // elites
  geolgwi: {
    n: '구울',
    c: 'e',
    st: 1,
    t: 'ghoul',
    A: '#8a9a7a',
    B: '#4a4a40',
    d: '무덤가를 떠도는 늘 굶주린 것. 땅을 파고 들어가 발밑에서 솟는다.',
    src: '윌리엄 벡퍼드 『바텍』(1786) · 『천일야화』(레인 영역본, 1840)'
  },
  samjokgu: {
    n: '바게스트',
    c: 'e',
    st: 2,
    t: 'barghest',
    A: '#1c1c24',
    B: '#1a1418',
    d: '황무지를 떠도는 검은 유령 개. 보이면 흉한 일이 생긴다고 한다. 노려본 쪽으로 곧장 덮친다.',
    src: '윌리엄 헨더슨 『북부 지방 민속 노트』(1866)'
  },
  heukho: {
    n: '제보당의 야수',
    c: 'e',
    st: 3,
    t: 'gevaudan',
    A: '#4a3a30',
    B: '#1a1418',
    d: '18세기 프랑스 산골을 떨게 했다는 정체 모를 큰 짐승. 덮치고는 곧장 물러난다.',
    src: '1764~1767년 프랑스 제보당 지방의 기록'
  },
  tanju: {
    n: '흰 고래',
    c: 'e',
    st: 4,
    t: 'whale',
    A: '#e8ecf4',
    B: '#b8c0d0',
    d: '배를 부술 만큼 큰 흰 고래. 물밑으로 사라졌다가 발밑에서 솟구친다.',
    src: '허먼 멜빌 『모비 딕』(1851)'
  },
  palcheok: {
    n: '검은 수도사',
    c: 'e',
    st: 5,
    t: 'monk',
    A: '#1c1c24',
    B: '#1a1418',
    d: '지붕보다 키가 큰 수도사의 유령. 긴 그림자 끝에서 촛불이 터진다.',
    src: '영국 수도원 터에 전하는 「검은 수도사」 유령 전설'
  },
  sadu: {
    n: '램턴 벌레',
    c: 'e',
    st: 6,
    t: 'lambton',
    A: '#7a8a4a',
    B: '#4a5a2a',
    d: '잘라도 다시 붙는다는 큰 벌레. 언덕을 감듯 둘레를 휘감는다.',
    src: '윌리엄 헨더슨 『북부 지방 민속 노트』(1866) 「램턴 벌레」 · 머리 넷은 게임 속 각색'
  },
  daein: {
    n: '뤼베찰',
    c: 'e',
    st: 7,
    t: 'rubezahl',
    A: '#5a6a4a',
    B: '#6a5a4a',
    d: '산만 한 산의 정령. 우박과 벼락, 안개를 번갈아 부른다.',
    src: '요한 카를 아우구스트 무제우스 『독일 민담』(1782~1786)'
  },
  cheongu: {
    n: '가브리엘의 사냥개',
    c: 'e',
    st: 8,
    t: 'hound',
    A: '#3a4a6a',
    B: '#2a3450',
    d: '밤하늘을 짖으며 달린다는 개 떼. 머리 위에서 차례로 내리꽂힌다.',
    src: '윌리엄 헨더슨 『북부 지방 민속 노트』(1866)'
  },
  taejagwi: {
    n: '빛나는 소년',
    c: 'e',
    st: 9,
    t: 'radiantboy',
    A: '#e8ecf4',
    B: '#c8d0dc',
    d: '밤중에 빛을 내며 나타난다는 아이의 넋. 빛줄기 넷이 풍차처럼 돈다.',
    src: '캐서린 크로 『자연의 밤의 면』(1848)'
  },
  yeongno: {
    n: '가면 쓴 손님',
    c: 'e',
    st: 10,
    t: 'masker',
    A: '#efe6d2',
    B: '#3a1a4a',
    d: '가면무도회에 섞여 든, 사람 아닌 손님. 가면을 바꿔 쓸 때마다 공격이 달라진다.',
    src: '게임에서 지음'
  },
  // mid bosses
  yagwang: {
    n: '스프링힐드 잭',
    c: 'm',
    st: 1,
    t: 'jack',
    A: '#2a2a3a',
    B: '#1a1a26',
    d: '담장을 훌쩍 뛰어넘어 밤길의 사람을 놀라게 한다는 런던의 괴인.',
    src: '1837년부터의 런던 신문 기사와 싸구려 연재 소설(페니 드레드풀)'
  },
  jangsan: {
    n: '늑대인간',
    c: 'm',
    st: 2,
    t: 'werewolf',
    A: '#6a6672',
    B: '#3a3540',
    d: '사람 목소리로 나그네를 불러 세우는 늑대 가죽의 짐승.',
    src: '세이바인 베어링굴드 『늑대인간의 책』(1865) · 목소리 흉내는 게임 속 각색'
  },
  geumdwaeji: {
    n: '저주받은 멧돼지',
    c: 'm',
    st: 3,
    t: 'boar',
    A: '#5a4030',
    B: '#3a2818',
    d: '왕이었으나 죄로 멧돼지가 되었다는 사나운 짐승.',
    src: '『마비노기온』(샬럿 게스트 영역, 1838~1849) 「킬후흐와 올웬」의 투르흐 트뤼스'
  },
  geodaeha: {
    n: '거대 바닷가재',
    c: 'm',
    st: 4,
    t: 'lobster',
    A: '#c23b2a',
    B: '#7a2018',
    d: '집채만 한 바닷가재.',
    src: '쥘 베른 『해저 2만 리』(1870)의 깊은 바다 생물 · 행동은 게임 속 각색'
  },
  yeommae: {
    n: '체인질링',
    c: 'm',
    st: 5,
    t: 'changeling',
    A: '#9ab88a',
    B: '#d8d0c0',
    d: '요정이 사람 아이와 바꿔 놓고 간 아이.',
    src: '토머스 크로프턴 크로커 『아일랜드 남부의 요정 전설』(1825) 「체인질링」 · 그림 형제 『독일 전설』(1816)'
  },
  yeoksin: {
    n: '붉은 죽음',
    c: 'm',
    st: 6,
    t: 'reddeath',
    A: '#a02018',
    B: '#5a1010',
    d: '가면무도회에 수의를 입고 나타난 돌림병의 화신.',
    src: '에드거 앨런 포 「붉은 죽음의 가면」(1842)'
  },
  baekdusan: {
    n: '이름 없는 피조물',
    c: 'm',
    st: 7,
    t: 'creature',
    A: '#8aa08a',
    B: '#3a3a44',
    d: '빙하 위를 사람보다 빠르게 건너는, 사람이 만든 것.',
    src: '메리 셸리 『프랑켄슈타인』(1818)'
  },
  bulgae: {
    n: '해를 쫓는 늑대',
    c: 'm',
    st: 8,
    t: 'skoll',
    A: '#c8442a',
    B: '#7a2018',
    d: '해와 달을 삼키려 하늘을 달린다는 늑대.',
    src: '『산문 에다』(조지 대슨트 영역, 1842)의 스콜과 하티'
  },
  jigwi: {
    n: '저절로 불붙은 사내',
    c: 'm',
    st: 9,
    t: 'burnman',
    A: '#ff8a3a',
    B: '#c23b2a',
    d: '몸 안에서 불이 일어 재가 되어 버린 넋.',
    src: '찰스 디킨스 『황폐한 집』(1853)의 인체 자연 발화'
  },
  jangjamari: {
    n: '어릿광대',
    c: 'm',
    st: 10,
    t: 'jester',
    A: '#c23b2a',
    B: '#3a5f9e',
    d: '춤추며 판을 여는 궁정의 광대.',
    src: '에드거 앨런 포 「절름발이 개구리」(1849) · 행동은 게임 속 각색'
  },
  // stage bosses
  dokchief: {
    n: '하이드 씨',
    c: 'b',
    st: 1,
    t: 'hyde',
    A: '#3a2a30',
    B: '#1a1418',
    pal: {y: '#ffd76a', r: '#1a1418'},
    d: '점잖은 신사 속에서 걸어 나온 작고 사나운 사내. 쓰러진 이를 밟고 지나가고, 지팡이가 부러지도록 내리친다.',
    src: '로버트 루이스 스티븐슨 『지킬 박사와 하이드 씨』(1886)'
  },
  jwclone: {
    n: '마술사의 분신',
    c: 'b',
    st: 0,
    t: 'ghostHat',
    A: '#9aa8c0',
    B: '#6a7890',
    tale: 1,
    d: '마술이 저 혼자 걸어 나온 그림자.',
    src: '게임에서 지음'
  },
  jwshade: {
    n: '마술 그림자',
    c: 'n',
    st: 0,
    t: 'boundsoul',
    A: '#9aa8c0',
    B: '#6a7890',
    hp: 24,
    spd: 30,
    dmg: 8,
    r: 5,
    xp: 3,
    ai: 'shoot',
    tale: 1,
    d: '떠돌이 마술사의 모습을 흉내 내는 그림자.',
    src: '게임에서 지음'
  },
  gumiho: {
    n: '흡혈 귀부인',
    c: 'b',
    st: 2,
    t: 'lady',
    A: '#7a2018',
    d: '젊은 여인의 모습으로 성에 드나들며 피를 마시는 오래된 것. 밤에는 검은 짐승의 꼴로 나타난다.',
    src: '조지프 셰리든 레퍼뉴 『카르밀라』(1872) · 행동은 게임 속 각색'
  },
  gangcheol: {
    n: '폭풍 사냥꾼',
    c: 'b',
    st: 3,
    t: 'huntsman', // v22.3 증기 인간(beast)와 다른 모습
    A: '#2a2a3a',
    B: '#3a5a4a',
    d: '폭풍 치는 밤하늘을 사냥개와 함께 달린다는 저주받은 사냥꾼. 바람과 우박을 몰고 온다.',
    src: '야코프 그림 『독일 신화』(1835)의 「와일드 헌트」 · 뷔르거 「거친 사냥꾼」(1786)'
  },
  imugi: {
    n: '바다뱀',
    c: 'b',
    st: 4,
    t: 'seaserpent',
    A: '#2f7d6b',
    B: '#1d4d42',
    proc: 'imugi',
    d: '해초 같은 갈기를 달고 물 위로 머리를 치켜든 채 지나간다는 큰 뱀.',
    src: '1848년 영국 군함 데달루스호의 목격 보고'
  },
  eoduk: {
    n: '악몽',
    c: 'b',
    st: 5,
    t: 'nightmare',
    A: '#2a1a3a',
    B: '#1a1024',
    pal: {C: '#5a3a7a'},
    proc: 'eoduk',
    d: '눈먼 유령 말을 타고 와서 잠든 이의 가슴에 올라앉는 작은 악령.',
    src: '토머스 카이틀리 『요정 신화』(1828) 스칸디나비아 편의 「마라」 · 유령 말은 이름(나이트메어)에서 가져온 게임 속 각색'
  },
  bulgasari: {
    n: '증기 인간',
    c: 'b',
    st: 6,
    t: 'steamman', // v22.3 강철이와 다른 모습
    A: '#8a6a3a',
    B: '#5a4a3a',
    d: '석탄을 때서 달리는 쇠붙이 거인. 코의 기적을 울리고, 달릴수록 빨라지며, 달아오르면 김을 내뿜는다.',
    src: '에드워드 S. 엘리스 『대평원의 증기 인간』(1868) · 과열은 게임 속 각색'
  },
  jiha: {
    n: '산의 왕',
    c: 'b',
    st: 7,
    t: 'trollking',
    A: '#5a7a4a',
    B: '#6a3a5a',
    d: '산속 궁전에 사는 트롤들의 우두머리.',
    src: '헨리크 입센 『페르 귄트』(1867)'
  },
  samdu: {
    n: '록',
    c: 'b',
    st: 8,
    t: 'roc',
    A: '#6a4a30',
    B: '#4a3020',
    d: '코끼리를 채 간다는 거대한 새.',
    src: '『천일야화』(레인 영역본, 1840) 「신드바드의 항해」 · 흰 깃은 게임 속 각색'
  },
  saja: {
    n: '앙쿠',
    c: 'b',
    st: 9,
    t: 'reaper',
    A: '#1a1418',
    d: '삐걱대는 수레를 끌고 넋을 거두러 온다는 죽음의 일꾼.',
    src: '브르타뉴 민속 · 아나톨 르 브라즈 『죽음의 전설』(1893)'
  },
  geuseunde: {
    n: '밤의 백작',
    c: 'b',
    st: 10,
    t: 'tallshade', // v22.3 어둑시니와 다른 모습
    A: '#100c14',
    pal: {C: '#4a3a5e'},
    proc: 'geuseunde',
    d: '흰 콧수염을 기른 키 큰 늙은 귀족. 검은 망토를 박쥐 날개처럼 펼치고 고향의 흙 상자에서 기운을 되찾는다.',
    src: '브램 스토커 『드라큘라』(1897)'
  }
};
const ESPR = {};
for (const id in EN) {
  const e = EN[id];
  ESPR[id] = variants(mk(TPL[e.t], {...PAL, A: e.A, B: e.B || e.A, ...(e.pal || {})}));
}
const DOGAM_IDS = Object.keys(EN).filter(id => !EN[id].tale);
const PSPR = {
  tiger: variants(mk(TPL.mastiff, {...PAL, A: '#a8845a', B: '#5a4030'})),
  bear: variants(mk(TPL.blackcat, {...PAL, A: '#1c1c24', k: '#3a3540', y: '#e0d048'})),
  falcon: variants(mk(TPL.petowl, {...PAL, A: '#8a7a5a', k: '#1a1418'}))
};
const PETS = {
  tiger: {
    n: '마스티프',
    kind: '개',
    col: '#a8845a',
    d: '앞장서 달려들어 물어뜯는 큰 사냥개. 몇 마리에 큰 피해를 몰아준다.',
    sk: {
      a: [
        {lv: 1, n: '물어뜯기', d: '가까운 괴물에게 달려들어 문다.'},
        {lv: 5, n: '연속 물어뜯기', d: '괴물 셋을 차례로 덮쳐 문다.'}
      ],
      h: [
        {lv: 2, n: '짖기', d: '사납게 짖어 둘레의 괴물을 1.5초 얼어붙게 한다.'},
        {lv: 6, n: '골목을 울리는 짖음', d: '더 넓게, 2.5초 동안 얼어붙게 한다.'}
      ],
      u: [
        {lv: 4, n: '사냥 개시', d: '화면의 괴물 다섯을 차례로 덮친다.'},
        {lv: 8, n: '유령 사냥개', d: '유령 사냥개로 변해 괴물 여덟을 덮친다.'}
      ]
    }
  },
  bear: {
    n: '검은 고양이',
    kind: '고양이',
    col: '#4a4552',
    d: '곁을 지키는 노란 눈의 고양이. 괴물을 홀려 붙잡고 울음으로 땅을 울린다.',
    sk: {
      a: [
        {lv: 1, n: '앞발 후리기', d: '곁에 다가온 괴물을 앞발로 쳐서 날려 버린다.'},
        {lv: 5, n: '발톱 내려치기', d: '더 넓게, 더 세게 내려친다.'}
      ],
      h: [
        {lv: 2, n: '홀리는 눈', d: '노란 눈으로 둘레의 괴물을 끌어당겨 2초 붙잡는다.'},
        {lv: 6, n: '깊은 눈', d: '더 넓게 끌어당겨 3초 붙잡는다.'}
      ],
      u: [
        {lv: 4, n: '한밤의 울음', d: '세 번 울어 땅을 울리는 큰 진동을 일으킨다.'},
        {lv: 8, n: '아홉 목숨', d: '네 번 울고, 5초 동안 내가 받는 피해를 30% 줄인다.'}
      ]
    }
  },
  falcon: {
    n: '올빼미',
    kind: '올빼미',
    col: '#8a7a5a',
    d: '소리 없이 하늘을 도는 올빼미. 멀리 있는 괴물을 내리꽂아 잡고 바람으로 묶는다.',
    sk: {
      a: [
        {lv: 1, n: '급강하', d: '괴물 하나에게 내리꽂힌다.'},
        {lv: 5, n: '세 번 급강하', d: '괴물 셋에게 차례로 내리꽂힌다.'}
      ],
      h: [
        {lv: 2, n: '날개 회오리', d: '괴물 무리 위에 회오리를 일으켜 3초 붙잡는다.'},
        {lv: 6, n: '큰 날개 회오리', d: '더 큰 회오리로 4초 붙잡는다.'}
      ],
      u: [
        {lv: 4, n: '밤 사냥', d: '화면 곳곳에 여덟 번 내리꽂힌다.'},
        {lv: 8, n: '달 없는 밤', d: '열네 번 내리꽂힌다.'}
      ]
    }
  }
};
const PET_CD = {a: 3, h: 10, u: 20};
const ELITE_BASE = {hp: 90, spd: 22, dmg: 14, r: 9, xp: 40, sc: 1.6};

/* ======================= stages ======================= */
const STAGES = [
  {
    sub: '제1막',
    name: '안개 낀 런던 골목',
    gr: ['#2a2d36', '#30343f', '#20232b', '#454a58'],
    ob: 'lamp',
    early: ['gwihwa', 'dokkaebi'],
    late: ['kkeomeok'],
    elite: 'geolgwi',
    mid: 'yagwang',
    boss: 'dokchief'
  },
  {
    sub: '제2막',
    name: '황무지 오솔길',
    gr: ['#2a2630', '#322d3a', '#1f1c25', '#4a3f55'],
    ob: 'heath',
    early: ['dungap', 'baekyeou'],
    late: ['gwihwa'],
    elite: 'samjokgu',
    mid: 'jangsan',
    boss: 'gumiho'
  },
  {
    sub: '제3막',
    name: '늑대 우는 고갯길',
    gr: ['#2c2a2a', '#353232', '#221f20', '#4a4646'],
    ob: 'rock',
    early: ['sikingyeon', 'changgwi'],
    late: ['sammokgu'],
    elite: 'heukho',
    mid: 'geumdwaeji',
    boss: 'gangcheol'
  },
  {
    sub: '제4막',
    name: '안개 낀 부두',
    gr: ['#1e2a30', '#24323a', '#182228', '#3a5060'],
    ob: 'bollard',
    early: ['ieoin', 'geumhyeol'],
    late: ['ineo'],
    elite: 'tanju',
    mid: 'geodaeha',
    boss: 'imugi'
  },
  {
    sub: '제5막',
    name: '폐허가 된 수도원',
    gr: ['#262b26', '#2d332d', '#1c201c', '#434c43'],
    ob: 'column',
    paved: 1,
    early: ['songaksi', 'dalgyal'],
    late: ['mongdal'],
    elite: 'palcheok',
    mid: 'yeommae',
    boss: 'eoduk'
  },
  {
    sub: '제6막',
    name: '역병 도는 마을',
    gr: ['#2d2c22', '#35342a', '#22211a', '#4c4a38'],
    ob: 'scarecrow',
    early: ['hwangchung', 'sikinchung'],
    late: ['golsaeng'],
    elite: 'sadu',
    mid: 'yeoksin',
    boss: 'bulgasari'
  },
  {
    sub: '제7막',
    name: '알프스 빙하 골짜기',
    gr: ['#2a3440', '#32404e', '#202834', '#566a80'],
    ob: 'pine',
    early: ['jomagu', 'baekduyacha'],
    late: ['geumgang'],
    elite: 'daein',
    mid: 'baekdusan',
    boss: 'jiha'
  },
  {
    sub: '제8막',
    name: '북해 절벽',
    gr: ['#22282e', '#2a3138', '#1a1f24', '#404b55'],
    ob: 'reef',
    early: ['inmyeonjo', 'haejungjo'],
    late: ['mamyeongjo'],
    elite: 'cheongu',
    mid: 'bulgae',
    boss: 'samdu'
  },
  {
    sub: '제9막',
    name: '지하 묘지',
    gr: ['#241f22', '#2c2629', '#1b1719', '#453c40'],
    ob: 'stele',
    early: ['honjwi', 'gwigok'],
    late: ['jibak'],
    elite: 'taejagwi',
    mid: 'jigwi',
    boss: 'saja'
  },
  {
    sub: '제10막',
    name: '백작의 성 안뜰',
    gr: ['#2a1c20', '#332228', '#1f1418', '#4d3038'],
    ob: 'urn',
    paved: 1,
    early: ['geuseunsae', 'dudu'],
    late: ['mongdal', 'changgwi', 'jibak'],
    elite: 'yeongno',
    mid: 'jangjamari',
    boss: 'geuseunde'
  }
];
const STAGE_T = 120,
  MID_T = 60;
const BOSS_HP = [700, 2000, 5000, 8000, 11500, 16000, 21500, 28000, 36000, 47000];

/* ======================= classes: 2 branches × 5 tiers ======================= */
const lk = (hat, A, o = {}) => Object.assign({hat, A}, o);
const CHARS = {
  professor: {
    name: '교수',
    seal: 'P',
    start: 'inkshot',
    trait: '재사용 대기시간 −10%',
    desc: '책과 펜으로 밤을 건너는 노학자. 가장 가까운 괴물에게 잉크 탄환을 날린다.',
    base: B => {
      B.cd = 0.9;
      B.maxHp = 90;
    },
    look: lk('tophat', '#34343f', {H: '#1a1a22', h: '#5a3a3a', T: '#e8e2d0', item: 'pen'}),
    branches: [
      {
        name: '학회의 길',
        tiers: [
          {
            name: '왕립학회 회원',
            skill: 'latin',
            bonus: '투사체 +1',
            apply: B => {
              B.amount += 1;
            },
            look: lk('tophat', '#2c3e5a', {H: '#1a1a22', h: '#3a5f9e', T: '#e8e2d0', item: 'book'})
          },
          {
            name: '흠정 교수',
            skill: 'lampring',
            bonus: '재사용 대기 −6%',
            apply: B => {
              B.cd *= 0.94;
            },
            look: lk('mortar', '#3a5f9e', {H: '#1a1a22', h: '#e0b048', T: '#e0b048', item: 'book'})
          },
          {
            name: '학장',
            skill: 'alphabet',
            bonus: '공격력 +15%',
            apply: B => {
              B.might += 0.15;
            },
            look: lk('mortar', '#7a2018', {H: '#1a1a22', h: '#e0b048', T: '#e0b048', L: '#e0b048', item: 'pen'})
          },
          {
            name: '왕립학회장',
            skill: 'folio',
            bonus: '범위 +15%',
            apply: B => {
              B.area += 0.15;
            },
            look: lk('mortar', '#3a1a4a', {H: '#1a1a22', h: '#e0b048', T: '#e0b048', L: '#e0b048', C: '#e0b048', item: 'book'})
          },
          {
            name: '현자',
            skill: 'quill',
            bonus: '공격력 +20% · 재사용 −8%',
            apply: B => {
              B.might += 0.2;
              B.cd *= 0.92;
            },
            look: lk('grayhair', '#efe6d2', {H: '#d8d8e0', T: '#e0b048', L: '#3a5f9e', item: 'pen', aura: '#ffe3a0'})
          }
        ]
      },
      {
        name: '탐정의 길',
        tiers: [
          {
            name: '사설 탐정',
            skill: 'warrant',
            bonus: '이동 속도 +15%',
            apply: B => {
              B.spd += 0.15;
            },
            look: lk('deerstalker', '#8a7a5a', {H: '#6a5a3a', h: '#4a3a30', T: '#a89c8a', item: 'lens'})
          },
          {
            name: '경감',
            skill: 'constable',
            bonus: '최대 체력 +30',
            apply: B => {
              B.maxHp += 30;
            },
            look: lk('bowler', '#5a6a7a', {H: '#1a1a22', T: '#efe6d2', item: 'lens'})
          },
          {
            name: '총경',
            skill: 'shackle',
            bonus: '치명타 +8%',
            apply: B => {
              B.crit += 0.08;
            },
            look: lk('custodian', '#1a2238', {H: '#1a2238', h: '#c0c0d0', T: '#c0c0d0', item: 'staff'})
          },
          {
            name: '치안판사',
            skill: 'indict',
            bonus: '공격력 +15%',
            apply: B => {
              B.might += 0.15;
            },
            look: lk('wig', '#1a1418', {H: '#e8e4d8', T: '#e8e4d8', C: '#c23b2a', item: 'staff'})
          },
          {
            name: '경시총감',
            skill: 'decree',
            bonus: '치명 피해 +30%',
            apply: B => {
              B.critDmg += 0.3;
            },
            look: lk('bicorne', '#1a2b4a', {h: '#e0b048', T: '#e0b048', C: '#c23b2a', item: 'sword', aura: '#ff8a6a'})
          }
        ]
      }
    ]
  },
};
const TIER_BONUS = [
  {
    n: '공격력 +10%',
    f: B => {
      B.might += 0.1;
    }
  },
  {
    n: '최대 체력 +40',
    f: B => {
      B.maxHp += 40;
    }
  },
  {
    n: '재사용 대기 −6%',
    f: B => {
      B.cd *= 0.94;
    }
  },
  {
    n: '이동 속도 +10%',
    f: B => {
      B.spd += 0.1;
    }
  },
  {
    n: '범위 +10%',
    f: B => {
      B.area += 0.1;
    }
  },
  {
    n: '치명타 +6%',
    f: B => {
      B.crit += 0.06;
    }
  },
  {
    n: '방어 +2',
    f: B => {
      B.armor += 2;
    }
  },
  {
    n: '초당 회복 +0.6',
    f: B => {
      B.regen += 0.6;
    }
  },
  {
    n: '경험치 +15%',
    f: B => {
      B.xpGain += 0.15;
    }
  }
];
const TIER_NAME = ['', '1차', '2차', '3차', '4차', '5차', '마지막']; // v0.52 여섯째는 마지막 전직(04i)

/* ======================= passives ======================= */
const PD = {
  tonic: {name: '강장제', max: 5, desc: '최대 체력 +20'},
  boots: {name: '가죽 장화', max: 5, desc: '이동 속도 +8%'},
  tophat: {name: '실크해트', max: 5, desc: '공격 범위 +10%'},
  compass: {name: '나침반', max: 5, desc: '아이템 끌어오는 거리 +30%'},
  tome: {name: '낡은 장서', max: 5, desc: '재사용 대기시간 −8%'},
  greatcoat: {name: '두꺼운 외투', max: 5, desc: '방어 +1'},
  powder: {name: '화약통', max: 5, desc: '공격력 +10%'},
  hipflask: {name: '휴대용 술병', max: 5, desc: '지속시간 +12% · 초당 회복 +0.1'},
  fob: {name: '은 시곗줄', max: 5, job: 'professor', desc: '투사체 속도 +10% · 지속시간 +6%'},
  diploma: {name: '학위장', max: 5, job: 'professor', desc: '경험치 +8%'},
  signet: {name: '인장 반지', max: 5, job: 'professor', desc: '치명타 확률 +5%'},
};

/* ======================= shrine gods (도감 「신」 갈래 + 민간 신앙) ======================= */
const BLESS = {
  sansin: {n: '황소자리', g: '♉\uFE0E', col: '#2f6b5a', d: '최대 체력 +25 · 초당 회복 +0.3'},
  seonghwang: {n: '염소자리', g: '♑\uFE0E', col: '#7a2018', d: '범위 +10% · 지속시간 +10%'},
  eopsin: {n: '천칭자리', g: '♎\uFE0E', col: '#9a6a10', d: '실링을 주울 때마다 0.5실링 더'},
  samsin: {n: '처녀자리', g: '♍\uFE0E', col: '#c23b2a', d: '경험치 +12% · 빵 회복 +50%'},
  yong: {n: '물병자리', g: '♒\uFE0E', col: '#2c4a7a', d: '공격이 괴물을 얼릴 확률 +6%'},
  baekho: {n: '사자자리', g: '♌\uFE0E', col: '#8a8494', d: '공격력 +12%'},
  cheongryong: {n: '쌍둥이자리', g: '♊\uFE0E', col: '#1d4d42', d: '재사용 대기 −7%'},
  jujak: {n: '양자리', g: '♈\uFE0E', col: '#d04030', d: '공격이 화상을 입힐 확률 +8%'},
  hyeonmu: {n: '게자리', g: '♋\uFE0E', col: '#1a1418', d: '일정 시간마다 피해 한 번을 막는 등껍질 (12초, 단계마다 3초 단축)'},
  jowang: {n: '물고기자리', g: '♓\uFE0E', col: '#b0702e', d: '빵·실링·행운 주머니 드롭 +30%'},
  chilseong: {n: '궁수자리', g: '♐\uFE0E', col: '#3a5f9e', d: '치명타 +6% · 치명 피해 +15%'},
  seongju: {n: '전갈자리', g: '♏\uFE0E', col: '#4a3a30', d: '방어 +1 · 받는 피해 −8%'}
};

/* ======================= fortune cards & curse levels ======================= */
const CARDS = {
  gilil: {n: '태양', d: '경험치 +20%. 괴물이 15% 더 많이 나온다.', fx: {'+B.xpGain': 0.2, '*M.eCnt': 1.15}},
  hyungnyeon: {n: '탑', d: '빵이 나오지 않는다. 실링을 두 배로 얻는다.', fx: {'=M.noTteok': true, '*M.coin': 2}},
  yeokma: {n: '전차', d: '이동 속도 +25%. 최대 체력 −20%.', fx: {'+B.spd': 0.25, '*B.maxHp': 0.8}},
  dohwa: {n: '연인', d: '끌어오는 거리 두 배. 괴물 이동 속도 +10%.', fx: {'*B.magnet': 2, '*M.eSpd': 1.1}},
  hongsu: {n: '달', d: '범위 +25%. 투사체 속도 −20%.', fx: {'+B.area': 0.25, '+B.pspd': -0.2}},
  baekhosal: {n: '힘', d: '치명타 +15%. 받는 피해 +20%.', fx: {'+B.crit': 0.15, '*M.dmgIn': 1.2}},
  samjae: {
    n: '운명의 수레바퀴',
    d: '엘리트가 두 배로 나온다. 막을 끝낼 때 받는 보물상자에서 강화를 하나 더 얻는다.',
    fx: {'*M.elite': 2, '=M.chestPlus': 1}
  },
  cheoneul: {n: '세계', d: '쓰러져도 한 번 되살아난다. 공격력 −10%.', fx: {'+P.revive': 1, '+B.might': -0.1}},
  jangwon: {n: '마법사', d: '레벨업 선택지 +1. 괴물 체력 +15%.', fx: {'+M.choice': 1, '*M.eHp': 1.15}},
  munchang: {
    n: '은둔자',
    d: '전직 기술이 25% 더 자주 발동한다. 최대 체력 −10%.',
    fx: {'*M.cls': 1.25, '*B.maxHp': 0.9}
  },
  cheonsal: {n: '죽음', d: '괴물 체력 +30%. 경험치 +40%.', fx: {'*M.eHp': 1.3, '+B.xpGain': 0.4}}
};
/* v21.2 불길한 카드(凶卦): 나쁜 효과만 있는 패. 타로 카드와 따로 세 칸, 한 장마다 실링 ×HYUNG_COIN. 제10막을 한 번 깨야 열린다.
   이름은 민간 사주의 신살 이름을 빌렸고 효과는 그 뜻을 옮긴 각색(설계 docs/specs/2026-11-17-불길한 카드-패.md) */
const HYUNG_MAX = 3,
  HYUNG_COIN = 1.15;
const HYUNG = {
  sangmun: {n: '역방향 태양', d: '쓰러진 괴물 다섯에 하나꼴로 그 자리에 원혼 불꽃이 터진다.', fx: {'=M.sangmun': 0.2}},
  gongmang: {n: '역방향 바보', d: '레벨업 선택지가 하나 줄어든다.', fx: {'+M.choice': -1}},
  gosin: {n: '역방향 은둔자', d: '모든 회복량이 절반.', fx: {'*B.healM': 0.5}},
  wonjin: {n: '역방향 연인', d: '엘리트 체력 +60%, 이동 속도 +15%.', fx: {'*M.eliteHp': 1.6, '*M.eliteSpd': 1.15}},
  hyeonchim: {n: '검 열 자루', d: '괴물 탄의 속도와 피해 +30%.', fx: {'*M.eBul': 1.3}},
  gwimun: {n: '악마', d: '시야가 좁아진다. 퇴마사 둘레 밖이 어둡다.', fx: {'=M.gwimun': true}},
  yangin: {n: '검 세 자루', d: '받는 피해 +30%.', fx: {'*M.dmgIn': 1.3}}
};
const DIFFS = {
  easy: {
    n: '쉬움',
    coin: 0.7,
    fx: {
      '*M.eHp': 0.7,
      '*M.dmgIn': 0.7,
      '=M.bossOrder': true,
      '=M.bossCd': 1.3,
      '*M.elite': 0.7,
      '=M.jw50': 30,
      '=M.jw20': 60
    },
    d: '괴물 체력 −30%, 엘리트 −30%, 받는 피해 −30%. 보스는 기술을 차례대로 쓰고 오래 쉬며, 변신 뒤의 새 기술은 예고도 길다. 중간 보스와 엘리트는 함께 나오지 않는다. 조력자가 자주 온다. 출정 뒤 실링 −30%.'
  },
  normal: {
    n: '보통',
    coin: 1,
    fx: {'=M.moves': 1},
    d: '엘리트와 보스가 기술을 하나씩 더 쓰고, 보스는 무작위로 고른다. 중간 보스가 있는 동안 엘리트가 나오지 않는다.'
  },
  hard: {
    n: '어려움',
    coin: 1.3,
    fx: {
      '*M.eHp': 1.35,
      '*M.dmgIn': 1.25,
      '=M.late': 1.6, // v0.72 제4막부터 받는 피해에 더 곱한다: 1.25 × 1.6 = 2.0(+100%). 어디서 켜지는지는 lateOn()
      '=M.bossCd': 0.75,
      '=M.moves': 2,
      '=M.midUlt': true,
      '=M.eliteWithMid': true,
      '*M.elite': 1.2,
      '=M.jw50': 60,
      '=M.jw20': 120
    },
    d: '괴물 체력 +35%, 엘리트 +20%, 받는 피해 +25%(제4막부터 +100%). 엘리트와 보스의 기술이 둘씩 늘고 보스는 덜 쉰다. 제4막부터 막 보스는 변신할 때마다 엘리트를 부른다. 조력자가 드물다. 출정 뒤 실링 +30%.'
  }
};
const CURSES = [
  '',
  '괴물 체력 +25%',
  '괴물 이동 속도 +10%',
  '엘리트가 두 배로 나온다',
  '보스 체력 +35%',
  '빵 회복량이 절반',
  '괴물이 25% 더 많이 나온다',
  '괴물 탄 속도·피해 +20%',
  '중간 보스도 필살기를 쓴다',
  '시작 최대 체력 −20%',
  '막 보스가 필살기를 한 번 더 쓴다'
];
/* v19.9 밸런스 표: 효과는 {'연산대상.칸': 값}. 연산 + 더하기 · * 곱하기 · = 바꾸기, 대상 B 기본 능력치(G.base) · M 판 규칙(G.mods) · P 퇴마사(G.P).
   적힌 순서대로 적용한다(타로 카드 → 불운 1단계부터 → 난이도). 설명 글(d)의 숫자는 시험 balance_tables가 이 표와 맞는지 본다 */
const CURSE_FX = [
  {},
  {'*M.eHp': 1.25},
  {'*M.eSpd': 1.1},
  {'*M.elite': 2},
  {'*M.bossHp': 1.35},
  {'*M.tteokHeal': 0.5},
  {'*M.eCnt': 1.25},
  {'*M.eBul': 1.2},
  {'=M.midUlt': true},
  {'*B.maxHp': 0.8},
  {'=M.extraUlt': true}
]; // CURSES와 같은 자리
/* 능력치 = 기본 + Σ(유물 레벨 × 값) + Σ(축복 단계 × 값). '@'가 붙은 것은 별자리 축복. 적힌 순서대로 더한다.
   cd(재사용 대기시간)만 곱: 기본 × Π(1 − 레벨 × 값) */
const STATS = {
  maxHp: {tonic: 20, '@sansin': 25},
  spd: {boots: 0.08 },
  area: {tophat: 0.1, '@seonghwang': 0.1 },
  magnet: {compass: 0.3 }, // ×28(끌어오는 거리 픽셀)
  cd: {tome: 0.08, '@cheongryong': 0.07 },
  armor: {greatcoat: 1, '@seongju': 1},
  might: {powder: 0.1, '@baekho': 0.12 },
  dur: {hipflask: 0.12, fob: 0.06, '@seonghwang': 0.1},
  regen: {hipflask: 0.1, '@sansin': 0.3},
  xpGain: {diploma: 0.08, '@samsin': 0.12 },
  crit: {signet: 0.05, '@chilseong': 0.06 },
  critDmg: {'@chilseong': 0.15 },
  healM: {},
  iframeB: {},
  pspd: {fob: 0.1 }, // 최소 0.5
  drop: {'@jowang': 0.3},
  frzCh: {'@yong': 0.06},
  burnCh: {'@jujak': 0.08},
  coinPlus: {'@eopsin': 0.5 },
  dmgRed: {'@seongju': 0.08}
};

/* ======================= tasks (과업) ======================= */
const T = (id, n, d, key, need, rw, rwText) => ({id, n, d, key, need, rw, rwText});
const TASKS = [
  T('k100', '첫 퇴마', '괴물 100마리 퇴치', 'kills', 100, {coins: 20}, '실링 20'),
  T('k5000', '이름난 퇴마사', '괴물 5,000마리 퇴치', 'kills', 5000, {rr: 1}, '카드 섞기 +1'),
  T('k20000', '괴물의 천적', '괴물 20,000마리 퇴치', 'kills', 20000, {unlock: 'card:cheonsal'}, '타로 카드 · 죽음'),
  T('s2', '첫 고개를 넘다', '제2막 도달', 'maxStage', 2, {unlock: 'card:yeokma'}, '타로 카드 · 전차'),
  T('s5', '절반의 밤', '제5막 도달', 'maxStage', 5, {unlock: 'card:baekhosal'}, '타로 카드 · 힘'),
  T('s8', '먼 바닷가', '제8막 도달', 'maxStage', 8, {coins: 200}, '실링 200'),
  T('clear', '새벽을 맞다', '제10막 밤의 백작 퇴치', 'clears', 1, {unlock: 'card:cheoneul'}, '타로 카드 · 세계'),
  T('b_dok', '하이드의 지팡이', '하이드 씨 퇴치', 'boss_dokchief', 1, {coins: 30}, '실링 30'),
  T('b_fox', '귀부인의 밤', '흡혈 귀부인 퇴치', 'boss_gumiho', 1, {unlock: 'card:dohwa'}, '타로 카드 · 연인'),
  T('b_imugi', '바다뱀을 잡다', '바다뱀 퇴치', 'boss_imugi', 1, {sk: 1}, '물리기 +1'),
  T('b_saja', '명부를 찢다', '앙쿠 퇴치', 'boss_saja', 1, {bn: 1}, '봉인 +1'),
  T('b_bul', '쇠로 된 사람', '증기 인간 퇴치', 'boss_bulgasari', 1, {unlock: 'card:hongsu'}, '타로 카드 · 달'),
  T('elite10', '엘리트 사냥꾼', '엘리트 10마리 퇴치', 'elites', 10, {unlock: 'w:congreve'}, '콩그리브 로켓 해금'),
  T('mid10', '중간 보스 사냥', '중간 보스 10마리 퇴치', 'mids', 10, {coins: 120}, '실링 120'),
  T('tteok20', '빵 좋아하는 퇴마사', '빵 20개 먹기', 'tteok', 20, {unlock: 'w:reagent'}, '시약 플라스크 해금'),
  T('pot30', '나무통 깨기', '나무통 30개 깨기', 'pots', 30, {coins: 40}, '실링 40'),
  T('shrine5', '별을 읽는 눈', '점성술 천막에서 5번 기도', 'shrines', 5, {unlock: 'card:samjae'}, '타로 카드 · 운명의 수레바퀴'),
  T('shrine20', '별자리의 벗', '점성술 천막에서 20번 기도', 'shrines', 20, {rr: 1}, '카드 섞기 +1'),
  T('tav100', '선술집 단골', '선술집에서 100실링 쓰기', 'tavern', 100, {unlock: 'card:jangwon'}, '타로 카드 · 마법사'),
  T('evo1', '첫 진화', '무기 하나를 진화', 'evo', 1, {coins: 50}, '실링 50'),
  T('evo6', '진화의 대가', '서로 다른 무기 6종 진화', 'evo', 6, {bn: 1}, '봉인 +1'),
  T('lv30', '깊어진 수련', '한 출정에서 레벨 30 도달', 'maxLevel', 30, {sk: 1}, '물리기 +1'),
  T('t_professor', '교수 1차 전직', '교수로 1차 전직', 'tier_professor', 1, {unlock: 'w:telegram'}, '전보 해금'),
  T('t5_professor', '현자가 되다', '교수로 5차 전직', 'tier_professor', 5, {coins: 150}, '실링 150'),
  T('pet10', '짐승과 한 몸', '펫 레벨 10 달성', 'petLv', 10, {coins: 120}, '실링 120'),
  T('dogam30', '괴물 도감 서른 장', '괴물 30종 만나기', 'codex', 30, {coins: 100}, '실링 100'),
  T('dogam58', '괴물 도감 완성', '괴물 78종 모두 만나기', 'codex', 78, {coins: 300}, '실링 300'), // 곁가지 보스 v0.77 둘 · v0.78 셋 · v0.79 둘 · v0.83 둘 · v0.84 하나(68 → 78). 이미 이룬 사람은 그대로
  T('elite2_all', '괴물 사냥꾼', '막별 새 엘리트 10종 모두 퇴치', 'elite2Kinds', 10, {coins: 300}, '실링 300'),
  T('curse5', '불운을 이기다', '불운 5에서 제10막 완주', 'curseClear', 5, {coins: 500}, '실링 500'),
  T('awk1', '첫 깨달음', '오의 각성 1번', 'awkTot', 1, {coins: 60}, '실링 60'),
  T('ult1', '궁극에 이르다', '궁극 오의 깨치기', 'ult', 1, {coins: 150}, '실링 150'),
  T('duo1', '두 별의 가호', '쌍성의 가호 받기', 'duo', 1, {coins: 80}, '실링 80'),
  T('call30', '별이 부르다', '성좌의 부름 30번 쓰기', 'calls', 30, {rr: 1}, '카드 섞기 +1'),
  T('fuse1', '두 무기가 하나로', '합공 1번', 'fuse', 1, {coins: 100}, '실링 100'),
  T('seal10', '인장 장인', '인장 10개 새기기', 'seals', 10, {coins: 60}, '실링 60'),
  T('graze100', '스치는 바람', '괴물 탄 100번 스치기', 'graze', 100, {sk: 1}, '물리기 +1'),
  T('loop1', '끝없는 밤', '끝없는 밤으로 들어서기', 'bestLoop', 1, {coins: 200}, '실링 200'),
  T('rush1', '원정길에 오르다', '퇴마 원정 보스 3마리 쓰러뜨리기', 'rushRounds', 3, {coins: 80}, '실링 80'),
  T('rush10', '열 번의 원정', '퇴마 원정 완주', 'rushClear', 1, {coins: 300}, '실링 300'),
  T('var100', '변종 사냥꾼', '변종 괴물 100마리 퇴치', 'variants', 100, {rr: 1}, '카드 섞기 +1'),
  T('anom6', '괴이 탐문', '괴이 6종 조사', 'anomKinds', 6, {coins: 120}, '실링 120'),
  T('anom12', '괴이록 완성', '괴이 12종 모두 조사', 'anomKinds', 12, {bn: 1}, '봉인 +1'),
  T('temper1', '명장의 손', '담금질 1번', 'temper', 1, {coins: 60}, '실링 60'),
  T('temper10', '버릇을 바꾸다', '담금질 10번', 'temper', 10, {bn: 1}, '봉인 +1'),
  T('dk1', '요정과 거래', '요정 샛길에 들기', 'dkIn', 1, {coins: 60}, '실링 60'),
  T('quest10', '의뢰 해결사', '막 의뢰 10번 완료', 'quests', 10, {rr: 1}, '카드 섞기 +1'),
  T('combo300', '끊이지 않는 칼', '연격 300 잇기', 'comboMax', 300, {sk: 1}, '물리기 +1'),
  T('ks3', '정 많은 퇴마사', '기념품 3개 받기', 'ksN', 3, {coins: 150}, '실링 150'),
  T('k50000', '백 가지 밤을 끊다', '괴물 50,000마리 퇴치', 'kills', 50000, {coins: 500}, '실링 500'),
  T('allchar', '여섯 퇴마사', '퇴마사 여섯을 모두 열기', 'charN', 6, {coins: 300}, '실링 300'), // v0.39 사진사 · v0.40 곡예사가 들어와 넷 → 여섯
  T('runs30', '서른 번의 밤', '출정 30번', 'runs', 30, {rr: 1}, '카드 섞기 +1'),
  T('combo1000', '천 번의 칼끝', '연격 1,000 잇기', 'comboMax', 1000, {coins: 200}, '실링 200'),
  T('loop3', '세 바퀴의 밤', '끝없는 밤 3바퀴 들어서기', 'bestLoop', 3, {coins: 400}, '실링 400'),
  T('quest30', '마을의 해결사', '막 의뢰 30번 완료', 'quests', 30, {coins: 250}, '실링 250'),
  T('graze1000', '바람을 걷는 자', '괴물 탄 1,000번 스치기', 'graze', 1000, {coins: 200}, '실링 200'),
  T('evo12', '열두 가지 진화', '서로 다른 무기 12종 진화', 'evo', 12, {bn: 1}, '봉인 +1'),
  T('dk10', '요정의 단골', '요정 샛길에 10번 들기', 'dkIn', 10, {coins: 200}, '실링 200'),
  T('lv100', '백 번의 깨달음', '한 출정에서 레벨 100 도달', 'maxLevel', 100, {coins: 300}, '실링 300'),
  T('curse10', '불운의 끝', '불운 10에서 제10막 완주', 'curseClear', 10, {coins: 1000}, '실링 1000'),
  T('t_ending', '새벽의 이야기', '제10막을 평정하고 본편 결말 보기', 'ending', 1, {coins: 100}, '실링 100'),
  // v21.2 불길한 카드·성난 엘리트
  T('h_one', '흉한 타로', '불길한 카드를 한 장 이상 얹고 제10막 평정', 'hyungClear', 1, {coins: 150}, '실링 150'),
  T('h_three', '불길한 석 장', '불길한 카드 세 장을 얹고 제10막 평정', 'hyungClear', 3, {coins: 500}, '실링 500'),
  T(
    'h_all',
    '일곱 가지 불길함을 넘다',
    '불길한 카드 일곱 가지를 모두 한 번씩 얹고 제10막 평정',
    'hyungKinds',
    7,
    {coins: 700},
    '실링 700'
  ),
  T('rage10', '성난 괴물 잠재우기', '성난 엘리트 10마리 퇴치', 'rageKills', 10, {coins: 100}, '실링 100'),
  T('rage50', '노여움을 거두다', '성난 엘리트 50마리 퇴치', 'rageKills', 50, {coins: 300}, '실링 300'),
  // v0.44 한밤의 사건(v0.41)과 곁가지 막(v0.42)
  T('ev10', '밤길의 해결사', '한밤의 사건 10번 해내기', 'events', 10, {coins: 80}, '실링 80'),
  T('ev_coach5', '마부의 친구', '한밤의 사건에서 마차 5번 지키기', 'ev_coach', 5, {coins: 60}, '실링 60'),
  T('ev_lamp5', '등불지기', '한밤의 사건에서 가스등을 모두 켜기 5번', 'ev_lamp', 5, {coins: 60}, '실링 60'),
  T('ev_thief5', '도둑 잡는 손', '한밤의 사건에서 도둑 5번 잡기', 'ev_thief', 5, {sk: 1}, '물리기 +1'),
  T('hid_train', '새벽 역', '곁가지 막 유령 열차 통과', 'hid_train', 1, {coins: 100}, '실링 100'),
  T('hid_ball', '가면을 벗기다', '곁가지 막 가면무도회 통과', 'hid_ball', 1, {coins: 100}, '실링 100'),
  T('hid_house', '거꾸로 선 집', '곁가지 막 뒤집힌 저택 통과', 'hid_house', 1, {coins: 100}, '실링 100'),
  T('hid_barber', '문 닫은 이발소', '곁가지 막 이발소 지하실 통과', 'hid_barber', 1, {coins: 100}, '실링 100'), // v0.77
  T('hid_village', '깨지 않는 마을', '곁가지 막 잠든 마을 통과', 'hid_village', 1, {coins: 100}, '실링 100'),
  T('hid_chalk', '닭이 울 때까지', '곁가지 막 분필 동그라미의 밤 통과', 'hid_chalk', 1, {coins: 100}, '실링 100'), // v0.79
  T('hid_ship', '부친 편지', '곁가지 막 방황하는 배 통과', 'hid_ship', 1, {coins: 100}, '실링 100'),
  T('hid_rift', '햇살의 딸들', '곁가지 막 빙하의 틈 통과', 'hid_rift', 1, {coins: 100}, '실링 100'), // v0.83
  T('hid_reef', '안개 속의 종소리', '곁가지 막 종 없는 암초 통과', 'hid_reef', 1, {coins: 100}, '실링 100'),
  T('hid_castle', '성문은 열려 있다', '곁가지 막 무너지는 성 통과', 'hid_castle', 1, {coins: 100}, '실링 100'), // v0.84
  T('hid_all', '세 개의 문', '한 출정에서 곁가지 막 셋을 통과', 'hid', 3, {bn: 1}, '봉인 +1'),
  T('hid_ten', '열 개의 문', '한 출정에서 곁가지 막 열을 모두 통과', 'hid', 10, {bn: 1}, '봉인 +1')
];
const MAXKEYS = new Set([
  'maxStage',
  'maxLevel',
  'tier_professor',
  'curseClear',
  'petLv',
  'ult',
  'bestLoop',
  'comboMax',
  'hyungClear',
  'hyungKinds',
  'hid'
]);

/* ======================= weapon / skill archetypes ======================= */
function rainGlyph(n, dmg, r, chars, spread) {
  const P = G.P;
  for (let i = 0; i < n; i++) {
    const tg = spread ? null : randomEnemy();
    const x = tg ? tg.x : P.x + rnd(-W / 2, W / 2),
      y = tg ? tg.y : P.y + rnd(-H / 2, H / 2);
    G.fx.push({
      t: 'glyph',
      life: 9,
      x,
      y,
      h: 80 + i * (spread ? 5 : 14),
      ch: chars[(vrand() * chars.length) | 0],
      dmg,
      r,
      big: spread
    });
  }
}
function nuke(dmg, frz) {
  for (const e of G.enemies) {
    if (!e.dead && inView(e)) {
      hurt(e, dmg, 0);
      if (!e.boss && frz) e.frz = frz;
    }
  }
}
function pulseRing(x, y, R0, dmg, c, kb = 40) {
  aoe(x, y, R0, dmg, kb);
  G.fx.push({t: 'ring', x, y, r: 4, maxR: R0, col: c, life: 0.5, max: 0.5, fat: 1}); // v0.31 두껍게
}
function chainHit(start, jumps, dmg, c, frz) {
  const P = G.P;
  let cur = start;
  const pts = [[P.x, P.y - 4]],
    hit = new Set();
  for (let j = 0; j < jumps && cur; j++) {
    hit.add(cur);
    pts.push([cur.x, cur.y - 3]);
    const cx = cur.x,
      cy = cur.y;
    if (frz && !cur.boss) cur.frz = Math.max(cur.frz, frz);
    hurt(cur, dmg, 0);
    let nx = null,
      bd = 80 * 80;
    for (const e of G.enemies) {
      if (e.dead || e.prop || hit.has(e)) continue;
      const d = (e.x - cx) ** 2 + (e.y - cy) ** 2;
      if (d < bd) {
        bd = d;
        nx = e;
      }
    }
    cur = nx;
  }
  G.fx.push({t: 'chain', pts, col: c, life: 0.25, max: 0.25});
}
function summon(w, n, dmg, look, sp = 110, extra) {
  let mine = 0;
  for (const s of G.spirits)
    if (s.own === w.id) {
      mine++;
      s.dmg = dmg;
      s.sp = sp;
      if (extra) Object.assign(s, extra);
    }
  while (mine < n) {
    G.spirits.push(
      Object.assign(
        {
          own: w.id,
          look,
          x: G.P.x + rnd(-10, 10),
          y: G.P.y + rnd(-10, 10),
          ph: rand() * TAU,
          id: rand(),
          dmg,
          sp
        },
        extra || {}
      )
    );
    mine++;
  }
}
function orbit(w, n, rad, dmg, sp, key, look, hitR = 5) {
  const P = G.P;
  w.pos = [];
  w.look = look;
  for (let i = 0; i < n; i++) {
    const a = G.time * sp + (i / n) * TAU;
    const x = P.x + Math.cos(a) * rad,
      y = P.y + Math.sin(a) * rad;
    w.pos.push([x, y, a]);
    for (const e of near(x, y, hitR, TMP).slice()) {
      if ((e.hc[key] || 0) < G.time) {
        e.hc[key] = G.time + 0.45;
        hurt(e, dmg, 26, P.x, P.y);
      }
    }
  }
}
function sweep(w, n, len, dmg, speed, key, look, wid = 4) {
  const P = G.P;
  w.ang = (w.ang || 0) + speed * G.dtNow;
  w.beams = [];
  w.look = look;
  for (let i = 0; i < n; i++) {
    const a = w.ang + (i * TAU) / n;
    w.beams.push([a, len]);
    const ex = P.x + Math.cos(a) * len,
      ey = P.y + Math.sin(a) * len;
    for (const e of G.enemies) {
      if (e.dead || e.inv || (e.hc[key] || 0) > G.time) continue;
      if (Math.abs(e.x - P.x) > len + 12 || Math.abs(e.y - P.y) > len + 12) continue;
      if (segDist(e.x, e.y, P.x, P.y, ex, ey) < wid + e.r) {
        e.hc[key] = G.time + 0.3;
        hurt(e, dmg, 6, P.x, P.y);
      }
    }
  }
}
function beam(x, y, a, len, wid, dmg, c) {
  const ex = x + Math.cos(a) * len,
    ey = y + Math.sin(a) * len;
  for (const e of G.enemies.slice()) {
    if (e.dead || e.inv) continue;
    if (segDist(e.x, e.y, x, y, ex, ey) < wid / 2 + e.r) hurt(e, dmg, 30, x, y);
  }
  G.fx.push({t: 'beam', x, y, a, len, w: wid, col: c, life: 0.3, max: 0.3});
}
function segDist(px, py, x1, y1, x2, y2) {
  const dx = x2 - x1,
    dy = y2 - y1,
    l = dx * dx + dy * dy || 1;
  let t = ((px - x1) * dx + (py - y1) * dy) / l;
  t = clamp(t, 0, 1);
  return Math.hypot(px - (x1 + dx * t), py - (y1 + dy * t));
}
let CUR_SRC = null,
  HSRC = null;
