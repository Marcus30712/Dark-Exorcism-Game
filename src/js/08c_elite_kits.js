/* v0.10 엘리트 고유 공격 (docs/attack-draft.md)
   1차 엘리트 열 종은 지금까지 모두 같은 공격(3.5초마다 탄 8발)이었다. 종마다 출처의 한 장면으로 바꾼다.
   간격 3.5초는 그대로. 피해는 성난 행동과 같은 값(rageDmg)·기본 탄·독 안개 값만 쓴다. */
const ekAng = (e, P) => Math.atan2(P.y - e.y, P.x - e.x);
const ekHop = (e, x, y, col) => {
  if (e.dead) return;
  particle(e.x, e.y - 6, col, 10, 50);
  e.x = x;
  e.y = y;
  particle(e.x, e.y - 6, col, 10, 50);
};
/* 예고선 끝까지 한달음에 덮친다 */
function ekLunge(e, P, len, w, t, col) {
  const a = ekAng(e, P);
  rageWarn(e, e.x, e.y, 0, t, {
    kind: 'line',
    a,
    len,
    w,
    col,
    on2: wn => ekHop(e, wn.x + Math.cos(a) * len, wn.y + Math.sin(a) * len, col)
  });
}
const ELITE1 = {
  /* 구울: 무덤을 파헤치는 것 — 땅속으로 꺼졌다가 발밑에서 솟는다 */
  geolgwi: (e, P) =>
    rageWarn(e, P.x, P.y, 24, 0.9, {
      col: '#8a7a5a',
      on2: w => {
        ekHop(e, w.x, w.y, '#5a4a3a');
        if (!e.dead) ringB(e, 10, 55, rand()); // 파헤친 흙덩이가 튄다
      }
    }),
  /* 바게스트: 불타는 눈으로 노려본 쪽으로 곧장 덮치고 등 뒤에 선다 */
  samjokgu: (e, P) => ekLunge(e, P, 130, 14, 0.9, '#ff6a4a'),
  /* 제보당의 야수: 덮치고는 곧장 물러난다 */
  heukho: (e, P) => {
    const a = ekAng(e, P);
    rageWarn(e, P.x, P.y, 22, 0.8, {
      on2: w => {
        ekHop(e, w.x, w.y, '#6a5a4a');
        e.kx = -Math.cos(a) * 260;
        e.ky = -Math.sin(a) * 260;
        if (!e.dead) {
          rageWarn(e, G.P.x, G.P.y, 20, 0.7); // 물러나며 한 번 더 문다
          ringB(e, 8, 55, rand());
        }
      }
    });
  },
  /* 흰 고래: 물밑으로 사라졌다가 발밑에서 솟구치며 물을 뿜는다 */
  tanju: (e, P) =>
    rageWarn(e, P.x, P.y, 34, 1.1, {
      col: '#7fc0ff',
      on2: w => {
        ekHop(e, w.x, w.y, '#7fc0ff');
        if (!e.dead) ringB(e, 10, 55, rand());
      }
    }),
  /* 검은 수도사: 긴 그림자가 뻗고, 그림자 끝에서 촛불이 줄지어 터진다 */
  palcheok: (e, P) => {
    const a = ekAng(e, P);
    rageWarn(e, e.x, e.y, 0, 1.0, {
      kind: 'line',
      a,
      len: 200,
      w: 18,
      col: '#4a4058',
      on2: w => {
        if (e.dead) return;
        ringB(e, 6, 50, rand()); // 촛농이 튄다
        for (let i = 0; i < 5; i++)
          rageWarn(e, w.x + Math.cos(a) * (40 + i * 36), w.y + Math.sin(a) * (40 + i * 36), 14, 0.7 + i * 0.1, {col: '#ffcf6a'});
      }
    });
  },
  /* 램턴 벌레: 언덕을 감듯 둘레를 휘감는다(한가운데는 빈다) */
  sadu: (e, P) => {
    for (let i = 0; i < 5; i++) {
      const a = (i / 6) * TAU + e.bob; // 한 군데가 트여 있다
      rageWarn(e, P.x + Math.cos(a) * 36, P.y + Math.sin(a) * 30, 13, 0.9, {col: '#7a8a4a'});
    }
  },
  /* 뤼베찰: 산의 날씨를 마음대로 — 우박, 벼락, 안개를 번갈아 부른다 */
  daein: (e, P) => {
    e.wx = ((e.wx || 0) % 3) + 1;
    if (e.wx === 1) for (let i = 0; i < 4; i++) rageWarn(e, P.x + rnd(-44, 44), P.y + rnd(-36, 36), 14, 0.9, {col: '#bfe0ff'});
    else if (e.wx === 2) rageWarn(e, P.x, P.y - 150, 0, 0.9, {kind: 'line', a: Math.PI / 2, len: 300, w: 12, col: '#ffe08a'});
    else {
      for (let i = 0; i < 2; i++)
        G.ezones.push({x: P.x + rnd(-40, 40), y: P.y + rnd(-32, 32), r: 28, life: 4, max: 4, slow: 1, col: '#8a8a9a'});
      ringB(e, 6, 50, rand());
    }
  },
  /* 가브리엘의 사냥개: 머리 위에서 짖다가 차례로 내리꽂힌다 */
  cheongu: (e, P) => {
    const a = rand() * TAU;
    for (let i = 0; i < 6; i++) {
      const x = P.x + Math.cos(a) * (i - 2) * 26,
        y = P.y + Math.sin(a) * (i - 2) * 26;
      rageWarn(e, x, y, 14, 0.8 + i * 0.12, {col: '#aab4c8'});
      bkFall('bk_hound', x, y, 0.8 + i * 0.12, 2);
    }
  },
  /* 빛나는 소년: 빛줄기 넷이 풍차처럼 돈다 */
  taejagwi: e => {
    e.ba = (e.ba || 0) + 0.55;
    for (let i = 0; i < 4; i++)
      rageWarn(e, e.x, e.y, 0, 0.9, {kind: 'line', a: e.ba + (i * Math.PI) / 2, len: 190, w: 12, col: '#fff2b0'});
    ringB(e, 4, 50, e.ba + Math.PI / 4); // 빛줄기 사이로 불티 넷
  },
  /* 가면 쓴 손님(게임에서 지음): 가면을 바꿔 쓸 때마다 공격이 달라진다 */
  yeongno: (e, P) => {
    e.mk = ((e.mk || 0) % 3) + 1;
    if (e.mk === 1) rageFan(e, 4, 0.9, 70); // 웃는 가면
    else if (e.mk === 2) for (let i = 0; i < 3; i++) rageWarn(e, P.x + (i - 1) * 24, P.y + rnd(-10, 10), 14, 0.8 + i * 0.3, {col: '#9ad8ff'}); // 우는 가면
    else ekLunge(e, P, 120, 14, 0.9, '#d0d0d8'); // 빈 가면
  }
};

/* 2차 엘리트의 성난 행동: 조선판 흔적을 출처에 맞게 */
ELITE_RAGE.gaekgwi = {
  d: '퇴마사 자리에 사슬에 달린 금고가 떨어진다.',
  cd: 4,
  f: (e, P) => {
    rageWarn(e, P.x, P.y, 30, 0.9);
    bkFall('bk_crate', P.x, P.y, 0.9, 2);
  }
};
ELITE_RAGE.gomnaru.d = '뒷발로 서서 빙글 돌며 둘레 땅을 내리친다.';
ELITE_RAGE.gildal = {
  d: '말, 염소, 독수리로 모습을 바꿔 가며 덮친다.',
  cd: 4,
  f: (e, P) => {
    e.fm = ((e.fm || 0) % 3) + 1;
    if (e.fm === 1) rageWarn(e, e.x, e.y, 0, 0.9, {kind: 'line', a: ekAng(e, P), len: 200, w: 16}); // 말: 내달린다
    else if (e.fm === 2) rageWarn(e, P.x, P.y, 26, 0.8); // 염소: 들이받는다
    else for (let i = 0; i < 3; i++) rageWarn(e, P.x + rnd(-36, 36), P.y + rnd(-30, 30), 16, 0.9 + i * 0.15); // 독수리: 위에서 덮친다
  }
};
ELITE_RAGE.heukryong = {
  d: '퇴마사 쪽으로 독한 숨을 길게 내뿜어 독 안개가 남는다.',
  cd: 3.5,
  f: (e, P) => {
    const a = ekAng(e, P);
    rageWarn(e, e.x, e.y, 0, 0.9, {
      kind: 'line',
      a,
      len: 220,
      w: 16,
      col: '#7fb07a',
      on2: w => {
        for (let i = 1; i <= 4; i++)
          G.ezones.push({x: w.x + Math.cos(a) * i * 48, y: w.y + Math.sin(a) * i * 48, r: 16, life: 3, max: 3, dmg: 4 + G.stage * 2, col: '#7fb07a', kind: 'miasma', owner: e});
      }
    });
  }
};
ELITE_RAGE.keunmegi.d = '부서진 배 조각 열 개가 사방으로 튄다.';
ELITE_RAGE.samdugumi.d = '다시 일어난 뒤 삽으로 흙을 세 갈래로 퍼 던진다.';
ELITE_RAGE.juktong.d = '상자에서 탄 다섯 발을 부채꼴로 쏜다.';
