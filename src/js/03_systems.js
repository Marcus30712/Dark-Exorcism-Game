/* ---- 오의 각성 · 한계 돌파 · 궁극 오의 ---- */
const AWK_LV = [54, 58, 62, 66, 70],
  ULT_LV = 74;
const START_TIER_B = 0.12,
  LB_STEP = 0.05;
/* v20.6 2단계 성장(설계 docs/specs/2026-11-06-칸-줄이기-2단계-성장-v20.6.md): 진화·합공 무기는 진화 Lv 1~5(ev2), 직업 기술은 Lv 5 뒤 숙련 1~3(mas).
   힘은 한계 돌파처럼 실행 순간에만 붙였다 되돌린다 */
const EV2_MAX = 5,
  MAS_MAX = 3,
  EV2_STEP = 0.1, // 진화 Lv마다 피해 +10%(+15%는 앞 막만 쉬워지고 끝까지 버틴 판은 늘지 않아 되돌림)
  MAS_STEP = 0.1, // 숙련마다 피해 +10%
  TRAIN_HP = 6, // v20.6 생존 보강: 진화 Lv·숙련이 1 오를 때마다 최대 체력 +6·초당 회복 +0.075(유물 4칸으로 생존 유물이 밀려난 만큼. 1배 +4는 끝까지 21/48, 1.5배 28, 2배 29 → 작은 쪽)
  TRAIN_REGEN = 0.075;
/* 진화 Lv·숙련이 실제로 오른 횟수를 판 안에서 셈 — 합공으로 무기가 합쳐져도 줄지 않음 */
function trainUp() {
  G.train = (G.train || 0) + 1;
  recompute();
}
function ev2CdMul(w) {
  const e = w.ev2 || 0,
    m = w.mas || 0;
  return (e >= 3 ? 0.95 : 1) * (e >= 5 ? 0.95 : 1) * (m >= 3 ? 0.9 : 1); // 진화 Lv 3·5 재사용 −5%씩, 숙련 3 −10%
}
const AWK = {
  echo: {n: '연환', d: '시전하고 0.4초 뒤 한 번 더 시전한다 (두 번째는 위력 60%).'},
  geuk: {n: '극의', d: '피해 +50% · 범위 +25%.'},
  sin: {n: '신속', d: '재사용 대기 −35%.'}
};
const AWK_STATIC = new Set([
  'lampring',
  'folio',
  'constable',
  'vermin', // 의사 독벌레 병
  'beaters', // 사냥꾼 몰이꾼들
  'horn', // 사냥꾼 사냥 나팔
  'diggers', // 묘지기 무덤 일꾼들
  'shadowaide', // 사진사 그림자 조수
  'dropshutter', // 사진사 단두 셔터
  'soulplate', // 사진사 혼이 찍힌 건판
  'longcloth', // 사진사 긴 암막
  'posneg', // 사진사 양화와 음화
  'ribbons', // 곡예사 리본 두 줄기
  'fourknives', // 곡예사 칼 네 자루
  'dancingknives' // 곡예사 춤추는 칼
]);
const AWK_NONE = new Set(['revival']); // 의사 소생술
function awkTypes(id) {
  return AWK_NONE.has(id) ? [] : AWK_STATIC.has(id) ? ['geuk'] : ['echo', 'geuk', 'sin'];
}
function runW(w, dt, P) {
  const d = WD[w.id],
    ak = w.awk,
    lb = w.lb || 0,
    se = w.seals,
    gz = G.grazeT > 0,
    sb =
      w.id === CHARS[G.cid].start && G.P.tier
        ? 1 + START_TIER_B * Math.min(5, G.P.tier)
        : 1; /* v19.2 시작 무기 보너스는 5차까지 */
  const e2 = w.ev2 || 0,
    ms = w.mas || 0;
  if (!ak && !lb && !(se && se.length) && !gz && sb === 1 && !e2 && !ms) {
    d.upd(w, dt, P);
    return;
  }
  const m = P.might,
    a = P.area,
    c = P.cd,
    am = P.amount,
    du = P.dur,
    ps = P.pspd;
  P.might *= sb * (1 + LB_STEP * lb) * (ak === 'geuk' ? 1.5 : 1) * (1 + EV2_STEP * e2) * (1 + MAS_STEP * ms);
  P.cd *= ev2CdMul(w);
  P.area *= (1 + 0.1 * Math.floor(lb / 5)) * (ak === 'geuk' ? 1.25 : 1);
  if (ak === 'sin') P.cd *= 0.65;
  if (gz) P.cd *= 0.85;
  if (se) for (const k of se) SEALS[k].f(P);
  const t0 = w.t;
  try {
    d.upd(w, dt, P);
  } finally {
    P.might = m;
    P.area = a;
    P.cd = c;
    P.amount = am;
    P.dur = du;
    P.pspd = ps;
  }
  if (ak === 'echo' && typeof w.t === 'number' && w.t > t0 + 0.05) {
    qpush({
      t: 0.4,
      f: () => {
        if (!G.weapons.includes(w)) return;
        const pm = P.might,
          keep = w.t;
        P.might *= 0.6 * (1 + 0.1 * lb);
        w.t = 0;
        try {
          d.upd(w, 1e-4, P);
        } finally {
          P.might = pm;
          w.t = keep;
        }
        sfxUse([w.id]); // v0.60 두 번째로 나갈 때도 제 소리
        particle(P.x, P.y - 6, d.col || '#e0b048', 6, 40, 0.4);
      }
    });
  }
}
const ULT = {
  professor: {n: '대강의', g: 'Ω', d: '24초마다 하늘에서 글자 아홉이 괴물 위로 떨어진다.'},
};
function castUlt() {
  const P = G.P,
    s = G.stage,
    D = (60 + 45 * s) * P.might,
    u = ULT[G.cid];
  const pv = CUR_SRC;
  CUR_SRC = 'ult';
  toastUlt(className(), u.n);
  heroMotion('ult', 'up', HM_ITEM[G.cid] || 'pen', 0.8); // v0.35
  flash('255,230,160', 0.25);
  sfx('u_' + G.cid); // v0.60
  if (G.cid === 'professor') {
    for (let i = 0; i < (psBig() ? 14 : 9); i++) {
      const tg = randomEnemy();
      warn({
        x: tg ? tg.x : P.x + rnd(-W / 2, W / 2),
        y: tg ? tg.y : P.y + rnd(-H / 2, H / 2),
        r: 26 * P.area,
        t: 0.5 + i * 0.08,
        dmg: D * 2,
        friendly: 1,
        col: '#e0b048'
      });
    }
  } else if (G.cid === 'doctor') doctorUlt(P, D); // v0.13
  else if (G.cid === 'hunter') hunterUlt(P, D); // v0.14
  else if (G.cid === 'gravedigger') graveUlt(P, D); // v0.15
  else if (G.cid === 'photographer') photoUlt(P, D); // v0.39
  else if (G.cid === 'acrobat') acroUlt(P, D); // v0.40
  CUR_SRC = pv;
  if (G.ps) psEncore();
}
function awkOptions() {
  const c = [];
  for (const w of G.weapons) {
    const d = WD[w.id];
    if (d.type !== 'c' || w.awk) continue;
    for (const t of awkTypes(w.id)) c.push({id: w.id, t});
  }
  c.sort(() => rand() - 0.5);
  const out = [],
    used = new Set();
  for (const o of c) {
    if (out.length >= 3) break;
    if (!used.has(o.id)) {
      used.add(o.id);
      out.push(o);
    }
  }
  for (const o of c) {
    if (out.length >= 3) break;
    if (!out.includes(o)) out.push(o);
  }
  return out;
}
function openAwk() {
  const P = G.P,
    opts = awkOptions();
  if (!opts.length) {
    openLevel();
    return;
  }
  sfx('w_awake');
  openPick(
    'AWAKENING · LV ' + P.lvl,
    _t('오의를 깨치다'),
    _t('직업 기술 하나를 골라 각성합니다. 한 기술은 한 번만 각성할 수 있습니다. ({awkN}/5)', {awkN: G.awkN}),
    opts.map(o => {
      const d = WD[o.id],
        a = AWK[o.t];
      return {
        ic: iconHTML(o.id),
        badge: _t('각성 · ') + a.n,
        bc: 'awk',
        name: _t('{n}의 {name}', {n: a.n, name: d.name}),
        desc: a.d,
        f: () => {
          const w = G.weapons.find(w => w.id === o.id);
          w.awk = o.t;
          G.awkN++;
          G.rs.awkTot = (G.rs.awkTot || 0) + 1;
          refreshSlots();
          toast(_t('오의 각성 · {n}의 {name}', {n: a.n, name: d.name}), 'big');
          flash('255,230,160', 0.3);
          particle(P.x, P.y - 6, '#e0b048', 24, 70, 0.7);
          show(null);
        }
      };
    })
  );
}
function openUlt() {
  const u = ULT[G.cid];
  sfx('w_awake', undefined, true);
  openPick('ULTIMATE', _t('궁극 오의'), _t('다섯 기술을 깨친 끝에 {p}의 마지막 비기가 열립니다.', {p: className()}), [
    {
      ic: `<span class="seal" style="background:#7a2018">${u.g}</span>`,
      badge: _t('궁극 오의'),
      bc: 'awk',
      name: u.n,
      desc: u.d,
      f: () => {
        G.ult = {t: 3};
        G.rs.ult = 1;
        refreshSlots();
        show(null);
        toast(_t('궁극 오의 · {n}', {n: u.n}), 'big');
      }
    }
  ]);
}

/* ---- 성좌의 부름 ---- */
const CALL = {
  none: {n: '퇴마의 외침', g: '!', d: '둘레 괴물을 크게 밀어내며 벤다.'},
  sansin: {n: '황소의 돌진', g: '♉', d: '체력 30% 회복, 큰 포효로 괴물을 날려 보낸다.'},
  seonghwang: {n: '염소의 방벽', g: '♑', d: '6초 동안 몸 둘레에 강한 결계가 따라다닌다.'},
  eopsin: {n: '천칭의 금화비', g: '♎', d: '떨어진 구슬을 모두 끌어오고 15실링을 뿌린다.'},
  samsin: {n: '처녀의 수확', g: '♍', d: '체력 50% 회복, 레벨업까지 필요한 경험치의 절반을 얻는다.'},
  yong: {n: '물병의 한파', g: '♒', d: '화면 안 괴물을 3.5초 동안 얼리고 피해를 준다.'},
  baekho: {n: '사자의 질주', g: '♌', d: '사자자리가 화면을 휩쓸어 모든 괴물에게 큰 피해.'},
  cheongryong: {n: '쌍둥이의 번개', g: '♊', d: '8초 동안 재사용 대기 −50%, 벼락 여섯.'},
  jujak: {n: '양의 불비', g: '♈', d: '불비 열둘이 떨어져 괴물을 태운다.'},
  hyeonmu: {n: '게의 철갑', g: '♋', d: '5초 동안 어떤 피해도 받지 않는다.'},
  jowang: {n: '물고기의 잔칫상', g: '♓', d: '빵 다섯을 차리고 체력 20%를 회복한다.'},
  chilseong: {n: '궁수의 별똥별', g: '♐', d: '가장 튼튼한 괴물 일곱에게 별이 떨어진다.'},
  seongju: {n: '전갈의 수호', g: '♏', d: '8초 동안 받는 피해 −70%, 둘레를 밀어낸다.'}
};
function callGod() {
  let best = 'none',
    bl = 0,
    bi = 99;
  for (const id in G.bless) {
    const l = G.bless[id],
      i = G.blessOrder.indexOf(id);
    if (l > bl || (l === bl && i < bi)) {
      best = id;
      bl = l;
      bi = i;
    }
  }
  return best;
}
function addCall(v) {
  if (!G || G.over) return;
  const was = G.call >= 100;
  G.call = Math.min(100, G.call + v * (G.callRate || 1));
  if (!was && G.call >= 100) {
    toast(_t('성좌의 부름 준비 · {n} (Space)', {n: CALL[callGod()].n}));
    sfx('c_ready');
  }
}
function castCall() {
  if (!G || G.over || modal || G.call < 100 || G.clearT !== undefined) return;
  G.call = 0;
  G.rs.calls = (G.rs.calls || 0) + 1;
  const P = G.P,
    s = G.stage,
    D = (50 + 40 * s) * P.might,
    k = callGod(),
    c = CALL[k],
    pv = CUR_SRC;
  CUR_SRC = 'call';
  toastBig(_t('성좌의 부름'), c.n);
  flash('255,240,200', 0.35);
  sfx('c_call'); // v0.61 하늘이 열리는 앞소리에, 부른 별자리의 소리가 겹친다
  sfx('c_' + k);
  const wave = (m, kb, col) =>
    G.fx.push({t: 'wave', x: P.x, y: P.y, r: 4, maxR: 150 * P.area, dmg: D * m, hit: new Set(), life: 9, col, kb});
  const vis = () => G.enemies.filter(e => !e.dead && !e.prop && inView(e));
  switch (k) {
    case 'none':
      wave(2, 260, '#efe6d2');
      break;
    case 'sansin':
      heal((P.maxHp * 0.3) / P.healM);
      wave(1.5, 320, '#7fd07f');
      break;
    case 'seonghwang':
      zone({x: P.x, y: P.y, r: 80 * P.area, dmg: D * 0.5, tick: 0.3, life: 6, col: '#c8402c', follow: 1});
      break;
    case 'eopsin':
      for (const g of G.gems) g.mag = true;
      for (let i = 0; i < 15; i++) dropItem('coin', P.x + rnd(-50, 50), P.y + rnd(-40, 40));
      wave(1, 120, '#e0b048');
      break;
    case 'samsin':
      heal((P.maxHp * 0.5) / P.healM);
      gainXp(((P.next - P.xp) * 0.5) / P.xpGain);
      break;
    case 'yong':
      for (const e of vis()) {
        if (!e.boss) e.frz = Math.max(e.frz, 3.5);
        else e.slow = 3;
        hurt(e, D * 1.2, 0, 0, 0, true);
      }
      flash('180,220,255', 0.3);
      break;
    case 'baekho':
      for (const e of vis()) {
        hurt(e, D * 2.5, 60, P.x, P.y);
        if (rand() < 0.3)
          G.fx.push({
            t: 'slash',
            x: e.x,
            y: e.y,
            a: vrand() * TAU,
            r: 16,
            life: 0.2,
            max: 0.2,
            delay: 0,
            half: 0.8,
            col: '#efe6d2'
          });
      }
      break;
    case 'cheongryong':
      G.callBuff = 8;
      recompute();
      for (let i = 0; i < 6; i++)
        qpush({
          t: i * 0.1,
          f: () => {
            const e = randomEnemy();
            if (e) bolt(e.x, e.y, 18, D * 1.5);
          }
        });
      break;
    case 'jujak':
      for (let i = 0; i < 12; i++) {
        const tg = randomEnemy();
        warn({
          x: tg ? tg.x : P.x + rnd(-W / 2, W / 2),
          y: tg ? tg.y : P.y + rnd(-H / 2, H / 2),
          r: 22 * P.area,
          t: 0.4 + i * 0.06,
          dmg: D * 1.8,
          friendly: 1,
          col: '#ff7a3a'
        });
      }
      for (const e of vis()) {
        (e.dotSrc = HSRC || CUR_SRC || e.dotSrc), (e.dot = Math.max(e.dot || 0, D * 0.12));
        e.dotT = 3;
      }
      break;
    case 'hyeonmu':
      G.guardT = 5;
      break;
    case 'jowang':
      for (let i = 0; i < 5; i++) {
        const a = (i / 5) * TAU;
        dropItem('tteok', P.x + Math.cos(a) * 30, P.y + Math.sin(a) * 22);
      }
      heal((P.maxHp * 0.2) / P.healM);
      break;
    case 'chilseong': {
      const l = vis()
        .sort((a, b) => b.hp - a.hp)
        .slice(0, 7);
      l.forEach((e, i) =>
        qpush({
          t: i * 0.12,
          f: () => {
            if (!e.dead) bolt(e.x, e.y, 22, D * 4);
          }
        })
      );
      break;
    }
    case 'seongju':
      G.seongT = 8;
      wave(1, 300, '#b0a080');
      break;
  }
  CUR_SRC = pv;
  if (G.ps) psEncore();
}
function updCall(dt) {
  const P = G.P;
  if (G.grazeT > 0) G.grazeT -= dt;
  if (G.guardT > 0) G.guardT -= dt;
  if (G.seongT > 0) G.seongT -= dt;
  if (G.callBuff > 0) {
    G.callBuff -= dt;
    if (G.callBuff <= 0) {
      G.callBuff = 0;
      recompute();
    }
  }
  if (G.psEnc > 0) {
    G.psEnc -= dt;
    if (G.psEnc <= 0) {
      G.psEnc = 0;
      recompute();
    }
  }
  if (G.ult) {
    G.ult.t -= dt;
    if (G.ult.t <= 0 && G.clearT === undefined && (!G.bossDone || sideOpen())) {
      G.ult.t = 24;
      castUlt();
    }
  } else if (G.psUlt) psEarly(dt); // v0.51 비전
}

/* ---- 쌍성의 가호 ---- */
const DUO = {
  yongho: {a: 'cheongryong', b: 'baekho', n: '쌍둥이와 사자', d: '공격이 8% 확률로 벼락 발톱을 내리친다.'},
  suhwa: {a: 'jujak', b: 'hyeonmu', n: '불과 물', d: '등껍질이 피해를 막으면 둘레에 불길이 터진다. 등껍질 대기 −3초.'},
  sancheon: {a: 'sansin', b: 'seonghwang', n: '대지의 기운', d: '체력이 80% 이상이면 공격력 +25%.'},
  bokrok: {a: 'eopsin', b: 'jowang', n: '풍요', d: '실링을 주울 때 4% 확률로 빵, 2% 확률로 행운 주머니가 나온다.'},
  chilyong: {a: 'chilseong', b: 'yong', n: '별과 바다', d: '얼어 있는 괴물에게는 반드시 치명타.'},
  gataek: {a: 'samsin', b: 'seongju', n: '집의 평안', d: '레벨이 오를 때마다 체력 15 회복 · 최대 체력 +2.'},
  maenghwa: {a: 'baekho', b: 'jujak', n: '불타는 사자', d: '화상 입은 괴물이 쓰러지면 불꽃이 터져 둘레를 태운다.'},
  bukhae: {a: 'yong', b: 'hyeonmu', n: '북해의 빙벽', d: '얼어 있는 괴물이 쓰러지면 얼음이 터져 둘레 괴물을 얼린다.'}
};
const duoG = id => BLESS[DUO[id].a].g + BLESS[DUO[id].b].g;
function duoOn(id) {
  return G && G.duo && G.duo[id];
}

/* ---- 갈림길 ---- */
const PATHS = {
  chest: {s: '상자', n: '보물 창고', g: '◆', d: '다음 막을 평정하면 보물 상자를 하나 더 연다.'},
  coins: {s: '실링', n: '장터 길', g: '£', d: '다음 막을 평정하면 실링을 받는다.'},
  bless: {s: '축복', n: '별 보는 언덕', g: '★', d: '다음 막을 평정하면 별자리 축복을 하나 고른다.'},
  spring: {s: '샘물', n: '샘터', g: '≈', d: '다음 막을 평정하면 최대 체력 +15, 체력을 모두 채운다.'},
  xp: {s: '수련', n: '수련터', g: '▲', d: '다음 막을 평정하면 곧바로 두 번 레벨업한다.'},
  temper: {s: '담금질', n: '대장간', g: '⚒', d: '다음 막을 평정하면 명장의 담금질로 무기 하나의 움직임을 바꾼다.'}
};
function openPath() {
  if (G.stage + 1 >= stageEnd()) {
    nextStage();
    return;
  }
  let ids = Object.keys(PATHS)
    .sort(() => rand() - 0.5)
    .slice(0, 3);
  if (G.ks === 'mangchi' && !ids.includes('temper')) ids[2] = 'temper';
  const hardI = rand() < 0.7 ? (rand() * 3) | 0 : -1,
    n = STAGES[G.stage + 1];
  openPick(
    'CROSSROADS',
    _t('{sub} 가는 갈림길', {sub: n.sub}),
    _t(
      '길마다 끝에 기다리는 보상이 보입니다. 보상은 다음 막을 평정한 뒤에 받습니다. 험로는 괴물이 더 질기지만 보상이 두 배입니다.'
    ),
    ids.map((id, i) => {
      const pth = PATHS[id],
        hard = i === hardI;
      return {
        ic: `<span class="seal" style="background:${hard ? '#7a2018' : '#2f6b5a'}">${pth.g}</span>`,
        badge: hard ? _t('험로 · 보상 ×2') : _t('평탄한 길'),
        bc: hard ? 'hard' : 'door',
        name: pth.n,
        desc:
          pth.d +
          (id === 'coins' ? _t(' ({p}실링)', {p: pathCoins()}) : '') +
          (hard ? _t(' 괴물 체력 +30% · 수 +15%.') : ''),
        f: () => {
          G.path = {id, hard};
          nextStage();
          toast(_t('갈림길 · {n}{p}', {n: pth.n, p: hard ? _t(' (험로)') : ''}));
        }
      };
    })
  );
}
function pathCoins() {
  return 50 + G.stage * 15;
}
function claimPath(cb) {
  const p = G.path;
  G.path = null;
  if (!p) {
    cb();
    return;
  }
  const n = p.hard ? 2 : 1,
    P = G.P;
  let k = 0;
  const step = () => {
    if (k++ >= n) {
      cb();
      return;
    }
    switch (p.id) {
      case 'chest':
        openChest(3, step);
        return;
      case 'bless':
        G.afterBless = step;
        openBless(_t('갈림길의 별자리'));
        return;
      case 'temper':
        openTemper(step);
        return;
      case 'coins':
        G.coins += pathCoins();
        toast(_t('장터 길 · {p}실링', {p: pathCoins()}));
        break;
      case 'spring':
        G.base.maxHp += 15;
        recompute();
        P.hp = P.maxHp;
        toast(_t('샘터 · 최대 체력 +15'));
        break;
      case 'xp':
        for (let i = 0; i < 2; i++) gainXp((P.next - P.xp + 1) / P.xpGain);
        toast(_t('수련터 · 레벨업'));
        break;
    }
    step();
  };
  step();
}

/* ---- 공용 선택 화면 ---- */
let pickFns = [];
/* trade를 넘기면(빈 글이라도) 바꾸는 창이다(v0.75 유물상 · 대장장이): 레벨업 카드와 같은 틀에 진화 짝까지 적고, trade는 설명 아래의 금색 한 줄 */
function openPick(eye, title, lede, cards, trade) {
  const sw = trade != null;
  $('#pickEye').textContent = eye;
  $('#pickTitle').textContent = title;
  $('#pickLede').textContent = lede;
  $('#pickNote').textContent = trade || '';
  $('#pickNote').hidden = !trade;
  $('#pick').classList.toggle('trade', sw);
  const box = $('#pickCards');
  box.className = 'cards' + (sw ? ' n' + (cards.length - 1) : ''); // 「그만두기」를 뺀 수
  box.innerHTML = '';
  pickFns = [];
  cards.forEach((c, i) => {
    const bt = document.createElement('button');
    bt.className = 'card' + ['pair', 'need', 'stop'].filter(k => c[k]).map(k => ' ' + k).join('');
    bt.id = 'pick' + i;
    bt.innerHTML = sw ? cardHTML(c, i) : `<span class="ic">${c.ic}</span><div class="cm"><span class="badge ${c.bc || ''}">${c.badge}</span><b>${c.name}</b><p>${c.desc}</p></div><kbd>${i + 1}</kbd>`;
    const f = () => sfxPicked(c.f);
    bt.onclick = f;
    pickFns.push(f);
    box.appendChild(bt);
  });
  show('pick');
  sfxPage(); // v0.61
}

function qpush(o) {
  o.src = CUR_SRC;
  G.petQ.push(o);
}
function zone(o) {
  G.zones.push(Object.assign({tt: 0, tick: 0.35, heal: 0, max: o.life, src: CUR_SRC}, o));
}
function volley(n, dmg, pierce, kind = 'arrow', spd = 250, extra) {
  const P = G.P,
    o = rand();
  for (let i = 0; i < n; i++) shoot(P.x, P.y, ((i + o) / n) * TAU, spd, kind, dmg, pierce, 0.8, 2, extra);
}
function heal(v) {
  const P = G.P;
  P.hp = Math.min(P.maxHp, P.hp + v * P.healM);
}
function bolt(x, y, r, dmg) {
  aoe(x, y, r, dmg, 10);
  G.fx.push({t: 'bolt', x, y, life: 0.18, max: 0.18, seed: vrand() * 99});
}
const L5 = (w, a) => a[w.lv - 1];
const LATIN = 'VERITASLUXSAPIENTIASCIENTIA';
const ALPHA = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
const LAW = 'ABCDEFGHIJ';

const WD = {
  /* ===== 교수 전용 ===== */
  inkshot: {
    name: '잉크 탄환',
    type: 'w',
    job: 'professor',
    max: 5,
    evo: 'tome',
    evoName: '만년필 폭풍',
    evoDesc: '펜촉에서 사방으로 잉크가 쏟아진다. 끝없이 관통한다.',
    desc: ['가장 가까운 괴물에게 잉크 탄환을 쏜다.', '피해 +20%', '탄환 +1', '관통 +1, 연사 빨라짐', '탄환 +1, 피해 +25%'],
    upd(w, dt, P) {
      w.t -= dt;
      if (w.t > 0) return;
      if (w.evo) {
        const n = 8 + P.amount;
        for (let i = 0; i < n; i++)
          shoot(P.x, P.y, (i / n) * TAU + G.time * 1.3, 170, 'ink', 22 * P.might, 99, 1.1, 3 * P.area);
        w.t = 0.75 * P.cd;
        return;
      }
      const dmg = L5(w, [10, 12, 12, 12, 15]) * P.might,
        n = L5(w, [1, 1, 2, 2, 3]) + P.amount,
        pr = L5(w, [1, 1, 1, 2, 2]);
      const tg = nearest(P.x, P.y, 220);
      const a = tg ? Math.atan2(tg.y - P.y, tg.x - P.x) : Math.atan2(P.diry, P.dirx);
      for (let i = 0; i < n; i++) shoot(P.x, P.y, a + (i - (n - 1) / 2) * 0.16, 180, 'ink', dmg, pr, 1.2, 2.5 * P.area);
      w.t = L5(w, [1.1, 1.0, 1.0, 0.88, 0.85]) * P.cd;
    }
  },
  watch: {
    name: '회중시계',
    type: 'w',
    job: 'professor',
    max: 5,
    evo: 'fob',
    evoName: '자정의 종소리',
    evoDesc: '은 회중시계 네 개가 크게 날아갔다가 돌아온다.',
    desc: [
      '묵직한 회중시계를 줄째 던진다. 멀리 갔다가 되돌아오며 두 번 친다.',
      '피해 +20%',
      '시계 +1',
      '크기 +, 피해 +',
      '시계 +1'
    ],
    upd(w, dt, P) {
      w.t -= dt;
      if (w.t > 0) return;
      const n = (w.evo ? 4 : L5(w, [1, 1, 2, 2, 3])) + P.amount,
        dmg = (w.evo ? 34 : L5(w, [14, 17, 17, 21, 22])) * P.might;
      const tg = nearest(P.x, P.y, 200);
      const a0 = tg ? Math.atan2(tg.y - P.y, tg.x - P.x) : Math.atan2(P.diry, P.dirx);
      for (let i = 0; i < n; i++) {
        const a = a0 + (i - (n - 1) / 2) * (w.evo ? TAU / n : 0.5);
        shoot(P.x, P.y, a, 170 * P.pspd, 'boomer', dmg, 99, 3, (w.evo ? 6 : L5(w, [4, 4, 4, 5, 5])) * P.area, {
          v0: 170 * P.pspd,
          tt: 0
        });
      }
      w.t = (w.evo ? 1.4 : L5(w, [1.8, 1.7, 1.7, 1.6, 1.5])) * P.cd;
    }
  },
  umbrella: {
    name: '박쥐우산',
    type: 'w',
    job: 'professor',
    max: 5,
    evo: 'signet',
    evoName: '폭풍우 우산',
    evoDesc: '우산을 휘두르면 사방으로 회오리가 일어 괴물을 날려 버린다.',
    desc: [
      '우산을 펼쳐 앞쪽 괴물을 밀쳐 내는 바람을 일으킨다.',
      '바람 +1',
      '피해 +, 밀쳐 내는 힘 +',
      '범위 +',
      '바람 +1, 빨라짐'
    ],
    upd(w, dt, P) {
      w.t -= dt;
      if (w.t > 0) return;
      const a0 = Math.atan2(P.diry, P.dirx);
      const n = (w.evo ? 6 : L5(w, [1, 2, 2, 2, 3])) + P.amount,
        dmg = (w.evo ? 26 : L5(w, [9, 9, 12, 12, 14])) * P.might,
        r = (w.evo ? 10 : L5(w, [6, 6, 6, 8, 8])) * P.area;
      for (let i = 0; i < n; i++) {
        const a = w.evo ? a0 + (i / n) * TAU : a0 + (i - (n - 1) / 2) * 0.45;
        const p = shoot(P.x, P.y, a, 120 * P.pspd, 'wind', dmg, 99, 0.6 * P.dur, r);
        p.kb = w.evo ? 110 : L5(w, [60, 60, 80, 80, 90]);
      }
      w.t = (w.evo ? 1.1 : L5(w, [1.5, 1.5, 1.4, 1.4, 1.2])) * P.cd;
    }
  },
  telegram: {
    name: '전보',
    type: 'w',
    job: 'professor',
    lock: 1,
    max: 5,
    evo: 'diploma',
    evoName: '긴급 전보',
    evoDesc: '긴급 전보가 날아가 괴물을 끝까지 쫓아 꿰뚫는다.',
    desc: ['접은 전보가 괴물을 끝까지 쫓아가 맞힌다.', '전보 +1', '피해 +20%', '전보 +1', '전보 +1, 빨라짐'],
    upd(w, dt, P) {
      w.t -= dt;
      if (w.t > 0) return;
      const n = (w.evo ? 8 : L5(w, [2, 3, 3, 4, 5])) + P.amount,
        dmg = (w.evo ? 26 : L5(w, [9, 9, 11, 11, 13])) * P.might;
      for (let i = 0; i < n; i++) {
        const tg = randomEnemy();
        shoot(P.x, P.y, (i / n) * TAU + rnd(-0.3, 0.3), 80 * P.pspd, 'letter', dmg, w.evo ? 3 : 1, 2.2, 3, {tg});
      }
      w.t = (w.evo ? 1.0 : L5(w, [1.6, 1.5, 1.5, 1.4, 1.2])) * P.cd;
    }
  },
  /* ===== 공용 ===== */
  skyrocket: {
    name: '폭죽 로켓',
    type: 'w',
    max: 5,
    evo: 'tophat',
    evoName: '왕실 불꽃놀이', // v0.84 「불꽃놀이 대단원」이 곡예사의 궁극 오의 「대단원」과 헷갈려 바꿈
    evoDesc: '폭죽 로켓 여덟 발이 괴물 무리 위로 떨어져 크게 터진다.',
    desc: [
      '폭죽 로켓을 높이 쏘아 괴물 위로 떨어뜨린다. 떨어진 자리가 터진다.',
      '로켓 +1',
      '범위 +',
      '피해 +',
      '로켓 +2, 빨라짐'
    ],
    upd(w, dt, P) {
      w.t -= dt;
      if (w.t > 0) return;
      const n = (w.evo ? 8 : L5(w, [2, 3, 3, 3, 5])) + P.amount,
        dmg = (w.evo ? 30 : L5(w, [16, 16, 16, 21, 24])) * P.might,
        r = (w.evo ? 20 : L5(w, [13, 13, 16, 16, 17])) * P.area;
      for (let i = 0; i < n; i++) {
        const tg = randomEnemy();
        warn({
          x: tg ? tg.x : P.x + rnd(-80, 80),
          y: tg ? tg.y : P.y + rnd(-60, 60),
          r,
          t: 0.5 + i * 0.05,
          dmg,
          friendly: 1,
          col: '#c9a06a'
        });
      }
      w.t = (w.evo ? 1.8 : L5(w, [2.4, 2.3, 2.3, 2.2, 2])) * P.cd;
    }
  },
  dice: {
    name: '주사위',
    type: 'w',
    max: 5,
    evo: 'tome',
    evoName: '행운의 주사위',
    evoDesc: '던질 때마다 셋 이상이 나오고, 다섯이 나오면 둘레가 크게 터진다.',
    desc: [
      '주사위를 던져 나온 눈(하나~다섯)만큼 주사위가 괴물에게 날아간다. 다섯이 나오면 둘레가 터진다.',
      '주사위 +1',
      '피해 +',
      '관통 +1',
      '주사위 +1, 빨라짐'
    ],
    upd(w, dt, P) {
      w.t -= dt;
      if (w.t > 0) return;
      const r = rand(),
        k = w.evo ? (r < 0.45 ? 3 : r < 0.8 ? 4 : 5) : r < 0.15 ? 1 : r < 0.5 ? 2 : r < 0.8 ? 3 : r < 0.93 ? 4 : 5;
      const n = k + (w.evo ? 2 : w.lv >= 5 ? 2 : w.lv >= 2 ? 1 : 0) + P.amount,
        dmg = (w.evo ? 22 : L5(w, [13, 13, 16, 16, 18])) * P.might,
        pr = w.evo ? 3 : L5(w, [1, 1, 1, 2, 2]);
      for (let i = 0; i < n; i++) {
        const tg = randomEnemy(180);
        const a = tg ? Math.atan2(tg.y - P.y, tg.x - P.x) + rnd(-0.15, 0.15) : rand() * TAU;
        shoot(P.x, P.y - 4, a, 220 * P.pspd, 'dice', dmg, pr, 0.9, 3);
      }
      if (k === 5) pulseRing(P.x, P.y, (w.evo ? 80 : 60) * P.area, dmg * 2.5, '#e0b048', 80);
      if (G.fx.length < CAP.n)
        G.fx.push({t: 'num', x: P.x, y: P.y - 22, v: String(k), life: 0.6, max: 0.6, big: k === 5});
      w.t = (w.evo ? 1.3 : L5(w, [1.8, 1.8, 1.7, 1.7, 1.5])) * P.cd;
    }
  },
  raven: {
    name: '까마귀',
    type: 'w',
    max: 5,
    evo: 'boots',
    evoName: '까마귀 떼',
    evoDesc: '까마귀 여섯이 하늘을 누비며 괴물에게 내리꽂힌다.',
    desc: ['길든 까마귀가 하늘을 날다 괴물에게 내리꽂힌다.', '까마귀 +1', '피해 +', '빨라짐', '까마귀 +1, 피해 +'],
    upd(w, dt, P) {
      summon(
        w,
        (w.evo ? 6 : L5(w, [1, 2, 2, 2, 3])) + P.amount,
        (w.evo ? 18 : L5(w, [10, 10, 13, 15, 16])) * P.might,
        'kite',
        w.evo ? 190 : L5(w, [150, 150, 150, 170, 170])
      );
    }
  },
  shuttle: {
    name: '셔틀콕',
    type: 'w',
    max: 5,
    evo: 'greatcoat',
    evoName: '천 번의 랠리',
    evoDesc: '셔틀콕 셋이 괴물 머리 위를 여덟 번씩 튀어 다닌다.',
    desc: [
      '셔틀콕을 쳐 올리면 괴물 머리 위에서 튀어 가까운 괴물로 옮겨 간다.',
      '튕김 +2',
      '셔틀콕 +1',
      '피해 +',
      '튕김 +2, 빨라짐'
    ],
    upd(w, dt, P) {
      w.t -= dt;
      if (w.t > 0) return;
      const n = (w.evo ? 3 : L5(w, [1, 1, 2, 2, 2])) + P.amount,
        dmg = (w.evo ? 20 : L5(w, [12, 12, 12, 15, 15])) * P.might,
        bn = w.evo ? 8 : L5(w, [3, 5, 5, 5, 7]);
      for (let i = 0; i < n; i++) {
        const tg = nearest(P.x, P.y, 200);
        const a = tg ? Math.atan2(tg.y - P.y, tg.x - P.x) + (i - (n - 1) / 2) * 0.3 : rand() * TAU;
        shoot(P.x, P.y - 4, a, 180 * P.pspd, 'shuttle', dmg, 1, 1.5, 3, {bounces: bn});
      }
      w.t = (w.evo ? 1.2 : L5(w, [1.7, 1.6, 1.6, 1.5, 1.3])) * P.cd;
    }
  },
  handbell: {
    name: '은종',
    type: 'w',
    max: 5,
    evo: 'boots',
    evoName: '조종',
    evoDesc: '종소리가 넓게 퍼지고, 소리 안의 괴물은 걸음이 느려진다.',
    desc: ['은종 소리가 주위 괴물에게 계속 피해를 준다.', '범위 +15%', '피해 +1, 빨라짐', '범위 +15%', '피해 +2'],
    upd(w, dt, P) {
      w.R = (w.evo ? 58 : L5(w, [26, 30, 30, 35, 35])) * P.area;
      w.t -= dt;
      if (w.t > 0) return;
      const dmg = (w.evo ? 11 : L5(w, [4, 4, 5, 5, 7])) * P.might;
      for (const e of near(P.x, P.y, w.R, TMP).slice()) {
        hurt(e, dmg, 4, P.x, P.y);
        if (w.evo) e.slow = 0.5;
      }
      w.t = (w.evo ? 0.4 : L5(w, [0.6, 0.6, 0.5, 0.5, 0.5])) * P.cd;
      w.pulse = 0.2;
    }
  },
  revolver: {
    name: '리볼버',
    type: 'w',
    max: 5,
    evo: 'compass',
    evoName: '은 탄환',
    evoDesc: '짧고 매서운 은 탄환이 쉴 새 없이 날아간다.',
    desc: ['화면 안 괴물을 골라 관통하는 총알을 쏜다.', '총알 +1', '관통 +1, 피해 +', '총알 +1', '빨라짐, 관통 +1'],
    upd(w, dt, P) {
      w.t -= dt;
      if (w.t > 0) return;
      const n = (w.evo ? 3 : L5(w, [1, 2, 2, 3, 3])) + P.amount,
        dmg = (w.evo ? 22 : L5(w, [12, 13, 16, 17, 19])) * P.might,
        pr = w.evo ? 5 : L5(w, [2, 2, 3, 3, 4]);
      for (let i = 0; i < n; i++) {
        const tg = randomEnemy();
        const a = tg ? Math.atan2(tg.y - P.y, tg.x - P.x) : rand() * TAU;
        shoot(P.x, P.y, a, (w.evo ? 330 : 270) * P.pspd, 'arrow', dmg, pr, 0.9, 2);
      }
      w.t = (w.evo ? 0.28 : L5(w, [1.2, 1.1, 1.05, 0.95, 0.8])) * P.cd;
    }
  },
  congreve: {
    name: '콩그리브 로켓',
    type: 'w',
    lock: 1,
    max: 5,
    evo: 'powder',
    evoName: '로켓 포대',
    evoDesc: '받침대에 꽂힌 로켓이 한꺼번에 불을 뿜는다.',
    desc: ['괴물을 쫓아가 터지는 로켓을 쏜다.', '폭발 범위 +10%', '로켓 +1', '피해 +15%', '로켓 +1, 빨라짐'],
    upd(w, dt, P) {
      w.t -= dt;
      if (w.t > 0) return;
      const n = (w.evo ? 7 : L5(w, [1, 1, 2, 2, 3])) + P.amount,
        dmg = (w.evo ? 42 : L5(w, [22, 24, 24, 28, 32])) * P.might,
        br = (w.evo ? 34 : L5(w, [20, 22, 22, 24, 26])) * P.area;
      for (let i = 0; i < n; i++) {
        const tg = randomEnemy();
        const a = tg ? Math.atan2(tg.y - P.y, tg.x - P.x) + rnd(-0.6, 0.6) : rand() * TAU;
        shoot(P.x, P.y, a, 90, 'rocket', dmg, 1, 1.6, 3, {tg, br});
      }
      w.t = (w.evo ? 1.2 : L5(w, [2.2, 2.1, 2.0, 1.9, 1.6])) * P.cd;
    }
  },
  reagent: {
    name: '시약 플라스크',
    type: 'w',
    lock: 1,
    max: 5,
    evo: 'hipflask',
    evoName: '생명의 영약',
    evoDesc: '끓는 영약이 괴물을 녹이고, 그 위에 선 나는 기운을 되찾는다.',
    desc: ['시약을 뿌려 그 자리의 괴물을 녹인다.', '범위 +10%', '웅덩이 +1', '피해 +, 지속 +', '웅덩이 +1, 빨라짐'],
    upd(w, dt, P) {
      w.t -= dt;
      if (w.t > 0) return;
      const n = (w.evo ? 4 : L5(w, [1, 1, 2, 2, 3])) + P.amount,
        dmg = (w.evo ? 12 : L5(w, [5, 6, 6, 7, 8])) * P.might,
        R0 = (w.evo ? 30 : L5(w, [16, 18, 18, 21, 22])) * P.area,
        life = (w.evo ? 4 : L5(w, [2.5, 2.6, 2.8, 3.2, 3.4])) * P.dur;
      for (let i = 0; i < n; i++) {
        const tg = randomEnemy(110);
        zone({
          x: tg ? tg.x : P.x + rnd(-70, 70),
          y: tg ? tg.y : P.y + rnd(-50, 50),
          r: R0,
          dmg,
          life,
          col: w.evo ? '#e0b048' : '#5fbf6a',
          heal: w.evo ? 1.5 : 0
        });
      }
      w.t = (w.evo ? 2.4 : L5(w, [3.2, 3.0, 2.9, 2.7, 2.4])) * P.cd;
    }
  },

  /* ===== 전직 기술 (40) ===== */
  // 교수 · 학문
  latin: {
    name: '라틴어 구절',
    type: 'c',
    g: 'L',
    col: '#2c4a7a',
    max: 5,
    desc: [
      '하늘에서 라틴어 글자가 떨어져 괴물을 내리친다.',
      '글자 +1, 피해 +',
      '글자 +1',
      '글자 +1, 빨라짐',
      '글자 +2, 피해 +25%'
    ],
    upd(w, dt, P) {
      w.t -= dt;
      if (w.t > 0) return;
      rainGlyph(L5(w, [3, 4, 5, 6, 8]) + P.amount, L5(w, [26, 32, 36, 42, 52]) * P.might, 14 * P.area, LATIN);
      w.t = L5(w, [1.6, 1.5, 1.4, 1.25, 1.1]) * P.cd;
    }
  },
  lampring: {
    name: '등불의 원',
    type: 'c',
    g: 'O',
    col: '#2a2228',
    max: 5,
    desc: [
      '등불 빛이 몸 주위에 원을 그려 안에 든 괴물을 느리게 하고 계속 깎는다.',
      '범위 +',
      '피해 +',
      '범위 +',
      '피해 +30%'
    ],
    upd(w, dt, P) {
      if (!w.z || !G.zones.includes(w.z)) {
        w.z = {
          x: P.x,
          y: P.y,
          r: 30,
          dmg: 5,
          life: 1e9,
          max: 1e9,
          tt: 0,
          tick: 0.4,
          heal: 0,
          col: '#6a5a8a',
          follow: 1,
          slow: 1,
          src: w.id
        };
        G.zones.push(w.z);
      }
      w.z.r = L5(w, [34, 40, 40, 48, 48]) * P.area;
      w.z.dmg = L5(w, [6, 6, 9, 9, 12]) * P.might;
    }
  },
  alphabet: {
    name: '알파벳 스물여섯 자',
    type: 'c',
    g: 'A',
    col: '#c8402c',
    max: 5,
    desc: ['스물여섯 글자가 화면 가득 쏟아져 모든 괴물을 내리친다.', '피해 +', '빨라짐', '피해 +', '빨라짐, 피해 +25%'],
    upd(w, dt, P) {
      w.t -= dt;
      if (w.t > 0) return;
      toast(_t('알파벳 스물여섯 자'), 'big');
      rainGlyph(28, L5(w, [60, 75, 75, 90, 110]) * P.might, 18 * P.area, ALPHA, true);
      w.t = L5(w, [13, 13, 11, 11, 9]) * P.cd;
    }
  },
  folio: {
    name: '백과사전 낱장',
    type: 'c',
    g: 'E',
    col: '#7a2018',
    max: 5,
    desc: [
      '백과사전의 낱장이 몸 둘레를 넓게 돌며 닿는 괴물을 벤다.',
      '낱장 +1',
      '피해 +',
      '낱장 +1, 빨라짐',
      '낱장 +2, 피해 +25%'
    ],
    upd(w, dt, P) {
      orbit(
        w,
        L5(w, [6, 7, 7, 8, 10]),
        72 * P.area,
        L5(w, [30, 34, 40, 44, 56]) * P.might,
        L5(w, [0.9, 0.9, 0.9, 1.1, 1.1]),
        'gg',
        'law',
        7
      );
    }
  },
  quill: {
    name: '거대한 깃펜',
    type: 'c',
    g: 'Q',
    col: '#1a1418',
    max: 5,
    desc: [
      '커다란 깃펜이 화면을 가로질러 한 줄을 긋는다. 잉크가 지나간 자리는 괴물을 늦춘다.',
      '피해 +',
      '줄이 굵어진다',
      '빨라짐',
      '두 줄을 긋는다'
    ],
    upd(w, dt, P) {
      w.t -= dt;
      if (w.t > 0) return;
      const tg = nearest(P.x, P.y, 260),
        len = Math.hypot(W, H),
        wd = L5(w, [24, 24, 32, 32, 32]) * P.area,
        dmg = L5(w, [160, 200, 200, 240, 280]) * P.might;
      const strokes = w.lv >= 5 ? 2 : 1;
      for (let s = 0; s < strokes; s++) {
        const a = (tg ? Math.atan2(tg.y - P.y, tg.x - P.x) : rand() * TAU) + (s * Math.PI) / 2;
        const sx = P.x - (Math.cos(a) * len) / 2,
          sy = P.y - (Math.sin(a) * len) / 2;
        beam(sx, sy, a, len, wd, dmg, '#1a1418');
        for (let i = 1; i < 6; i++)
          zone({
            x: sx + (Math.cos(a) * len * i) / 6,
            y: sy + (Math.sin(a) * len * i) / 6,
            r: wd * 0.7,
            dmg: 10 * P.might,
            life: 3,
            col: '#2a2228',
            slow: 1
          });
      }
      G.shake = Math.max(G.shake, 2);
      w.t = L5(w, [7, 7, 7, 6, 6]) * P.cd;
    }
  },
  // 교수 · 감찰
  warrant: {
    name: '수색 영장',
    type: 'c',
    g: 'W',
    col: '#9a6a10',
    max: 5,
    desc: [
      '영장을 치켜들어 화면 안 모든 괴물을 내리치고 얼어붙게 한다.',
      '피해 +',
      '얼리는 시간 +',
      '빨라짐',
      '피해 +30%, 빨라짐'
    ],
    upd(w, dt, P) {
      w.t -= dt;
      if (w.t > 0) return;
      toast(_t('영장이오, 문 여시오!'), 'big');
      flash('255,230,160', 0.35);
      nuke(L5(w, [45, 60, 70, 85, 110]) * P.might, L5(w, [1.2, 1.4, 1.8, 1.8, 2.0]));
      w.t = L5(w, [14, 13, 12, 10.5, 9]) * P.cd;
    }
  },
  constable: {
    name: '순경 호출',
    type: 'c',
    g: 'C',
    col: '#7a2018',
    max: 5,
    desc: [
      '호루라기 소리에 순경들이 달려 나와 괴물을 곤봉으로 친다.',
      '순경 +1',
      '피해 +',
      '순경 +1',
      '순경 +1, 피해 +25%'
    ],
    upd(w, dt, P) {
      summon(w, L5(w, [2, 3, 3, 4, 5]) + P.amount, L5(w, [18, 18, 24, 24, 30]) * P.might, 'constable', 120);
    }
  },
  shackle: {
    name: '쇠사슬 수갑',
    type: 'c',
    g: 'S',
    col: '#4a3a30',
    max: 5,
    desc: [
      '쇠사슬 수갑이 괴물에서 괴물로 옮겨 가며 묶고 친다.',
      '사슬이 옮겨 가는 수 +2',
      '피해 +',
      '사슬 +1',
      '묶는 시간 +, 피해 +25%'
    ],
    upd(w, dt, P) {
      w.t -= dt;
      if (w.t > 0) return;
      const n = w.lv >= 4 ? 2 : 1;
      for (let i = 0; i < n; i++) {
        const s = randomEnemy(90);
        if (s)
          chainHit(
            s,
            L5(w, [5, 7, 7, 7, 9]),
            L5(w, [22, 22, 28, 28, 36]) * P.might,
            '#c23b2a',
            L5(w, [0.6, 0.6, 0.6, 0.6, 1.0])
          );
      }
      w.t = L5(w, [2.2, 2.1, 2.0, 1.9, 1.7]) * P.cd;
    }
  },
  indict: {
    name: '기소장',
    type: 'c',
    g: 'I',
    col: '#3a1a2a',
    max: 5,
    desc: [
      '화면에서 가장 강한 괴물을 기소한다. 큰 피해를 주고, 5초 동안 그 괴물이 받는 피해가 50% 늘어난다.',
      '피해 +',
      '빨라짐',
      '피해 +',
      '두 마리를 기소한다'
    ],
    upd(w, dt, P) {
      w.t -= dt;
      if (w.t > 0) return;
      const list = G.enemies
        .filter(e => !e.dead && !e.prop && !e.inv && inView(e))
        .sort((a, c) => c.hp - a.hp)
        .slice(0, w.lv >= 5 ? 2 : 1);
      for (const e of list) {
        e.mark = G.time + 5;
        hurt(e, L5(w, [60, 75, 75, 95, 110]) * P.might, 0);
        G.fx.push({t: 'bolt', x: e.x, y: e.y, life: 0.2, max: 0.2, seed: vrand() * 99, col: '#ff5a3a'});
      }
      w.t = L5(w, [3, 3, 2.6, 2.6, 2.4]) * P.cd;
    }
  },
  decree: {
    name: '왕실 칙령',
    type: 'c',
    g: 'R',
    col: '#c23b2a',
    max: 5,
    desc: [
      '칙령이 떨어지면 화면 안 괴물이 최대 체력의 40%를 잃는다. 보스는 3%.',
      '비율 +5%',
      '빨라짐',
      '비율 +5%',
      '빨라짐, 비율 +5%'
    ],
    upd(w, dt, P) {
      w.t -= dt;
      if (w.t > 0) return;
      toast(_t('왕실의 명이오!'), 'big');
      LOOK.decree();
      flash('255,210,120', 0.4);
      const pc = L5(w, [0.4, 0.45, 0.45, 0.5, 0.55]),
        pb = L5(w, [0.03, 0.035, 0.035, 0.04, 0.045]);
      for (const e of G.enemies.slice()) {
        if (!e.dead && inView(e) && !e.prop) hurt(e, e.maxHp * (e.boss ? pb : pc) * (e.elite ? 0.5 : 1), 0, 0, 0, true);
      }
      w.t = L5(w, [16, 16, 14, 14, 12]) * P.cd;
    }
  },
};
/* v18.5 가진 무기의 보이는 이름: 진화면 evoName, 레벨마다 이름이 다른 무기(lvName)는 그 레벨 이름, 아니면 name */
function wName(w, lv) {
  const d = WD[w.id];
  if (!d) return '';
  if (w.evo && lv == null) return d.evoName || d.name;
  if (!d.lvName) return d.name;
  const l = Math.max(1, Math.min(d.lvName.length, (lv == null ? w.lv : lv) || 1));
  return d.lvName[l - 1];
}
