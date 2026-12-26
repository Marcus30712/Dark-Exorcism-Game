/* ======================= v12: 담금질 · 요정 샛길 · 막 의뢰 · 연격 · 클럽 · 기념품 · 기록관 ======================= */
/* ---- 피해 출처 기록 (기록관용) ---- */
function tagNew(f0, m0, src) {
  for (let i = f0; i < G.fx.length; i++) if (!G.fx[i].src) G.fx[i].src = src;
  for (let i = m0; i < G.movers.length; i++) if (!G.movers[i].src) G.movers[i].src = src;
}
function postW(w, dt, P, p0, z0, f0, m0, s0) {
  const id = w.id,
    k = G.wk[id] || (G.wk[id] = {p: 0, z: 0});
  if (s0 !== undefined) for (let i = s0; i < G.spirits.length; i++) if (!G.spirits[i].src) G.spirits[i].src = id;
  const np = G.projs.length - p0,
    nz = G.zones.length - z0;
  if (np > 0) k.p += np;
  if (nz > 0) k.z += nz;
  const tm = w.tm;
  if (!tm) {
    tagNew(f0, m0, id);
    return;
  }
  if (tm === 'split' && np > 0 && G.projs.length < CAP.p) {
    const add = [];
    for (let i = p0; i < p0 + np; i++) {
      const p = G.projs[i];
      if (p.kid || p.kind === 'bomb') continue;
      for (const da of [-0.28, 0.28]) {
        const a = Math.atan2(p.vy, p.vx) + da,
          s = Math.hypot(p.vx, p.vy);
        const c = Object.assign({}, p, {
          vx: Math.cos(a) * s,
          vy: Math.sin(a) * s,
          a: (p.a || 0) + da,
          dmg: p.dmg * 0.45,
          hit: new Set(),
          kid: 1
        });
        add.push(c);
      }
    }
    for (const c of add) G.projs.push(c);
  } else if (tm === 'bounce' || tm === 'burst' || tm === 'home') {
    for (let i = p0; i < G.projs.length; i++) {
      const p = G.projs[i];
      if (p.src !== id) continue;
      if (tm === 'bounce') p.bnc = 2;
      else if (tm === 'burst') p.bst = 1;
      else p.hm = 1;
    }
  } else if (tm === 'linger' || tm === 'vortex') {
    for (let i = z0; i < G.zones.length; i++) {
      const z = G.zones[i];
      if (z.tmd) continue;
      z.tmd = 1;
      if (tm === 'linger') {
        z.life *= 1.6;
        z.max *= 1.6;
        z.slow = 1;
      } else z.vtx = 1;
    }
  } else if (tm === 'echo') {
    w.ech = (w.ech === undefined ? 4 : w.ech) - dt;
    if (w.ech <= 0) {
      w.ech = 4 * P.cd;
      pulseRing(P.x, P.y, 72 * P.area, (26 + 18 * G.stage) * P.might, '#9ad0ff', 60);
    }
  }
  tagNew(f0, m0, id);
}
function retarget(p) {
  let nx = null,
    bd = 100 * 100;
  for (const o of G.enemies) {
    if (o.dead || o.prop || o.inv || p.hit.has(o)) continue;
    const d = (o.x - p.x) ** 2 + (o.y - p.y) ** 2;
    if (d < bd) {
      bd = d;
      nx = o;
    }
  }
  if (!nx) return false;
  const a = Math.atan2(nx.y - p.y, nx.x - p.x),
    s = Math.max(120, Math.hypot(p.vx, p.vy));
  p.vx = Math.cos(a) * s;
  p.vy = Math.sin(a) * s;
  p.a = a;
  p.life = Math.max(p.life, 0.6);
  return true;
}
function steer(p, dt) {
  if (p.ret) return;
  const t = nearest(p.x, p.y, 130);
  if (!t) return;
  const ta = Math.atan2(t.y - p.y, t.x - p.x),
    ca = Math.atan2(p.vy, p.vx);
  const da = Math.atan2(Math.sin(ta - ca), Math.cos(ta - ca)),
    na = ca + clamp(da, -4 * dt, 4 * dt),
    s = Math.hypot(p.vx, p.vy);
  p.vx = Math.cos(na) * s;
  p.vy = Math.sin(na) * s;
}

/* ---- 명장의 담금질 ---- */
const TEMPER = {
  split: {g: 'Ψ', n: '세 갈래', k: 'p', d: '투사체가 세 갈래로 갈라져 나간다. 곁가지는 피해 45%.'},
  bounce: {g: '↯', n: '튕김', k: 'p', d: '투사체가 괴물을 맞히고 사라질 때 가까운 괴물에게 두 번까지 튕겨 간다.'},
  burst: {g: '✸', n: '터짐', k: 'p', d: '투사체가 맞힌 자리에서 작게 터져 둘레에 피해 50%를 준다.'},
  home: {g: '»', n: '쫓음', k: 'p', d: '투사체가 가까운 괴물 쪽으로 휘어 날아간다.'},
  linger: {g: '∴', n: '잔불', k: 'z', d: '이 무기가 까는 장판이 60% 더 오래 남고 안의 괴물을 늦춘다.'},
  vortex: {g: '@', n: '소용돌이', k: 'z', d: '이 무기가 까는 장판이 둘레 괴물을 가운데로 끌어당긴다.'},
  thunder: {g: 'ϟ', n: '뇌전', k: '*', d: '이 무기로 피해를 줄 때 10% 확률로 그 자리에 벼락이 떨어진다.'},
  frost: {g: '❄', n: '서리', k: '*', d: '이 무기로 피해를 줄 때 15% 확률로 괴물을 0.8초 얼린다(보스 제외).'},
  echo: {g: '◌', n: '메아리', k: '*', d: '4초마다 몸 둘레로 이 무기의 울림이 퍼져 괴물을 친다.'}
};
function tmRebuild() {
  G.tmOf = {};
  for (const w of G.weapons) if (w.tm) G.tmOf[w.id] = w.tm;
}
function temperHit(tm, e, dmg) {
  if (tm === 'thunder' && rand() < 0.1) {
    G._dg = 1;
    bolt(e.x, e.y, 14, Math.max(dmg * 0.8, (15 + 10 * G.stage) * G.P.might));
    G._dg = 0;
  } else if (tm === 'frost' && !e.boss && rand() < 0.15) {
    e.frz = Math.max(e.frz, 0.8);
  }
}
function temperFor(w) {
  const k = G.wk[w.id] || {p: 0, z: 0},
    l = Object.keys(TEMPER).filter(t => {
      const K = TEMPER[t].k;
      return K === '*' || (K === 'p' && k.p > 0) || (K === 'z' && k.z > 0);
    });
  return l;
}
function openTemper(cb) {
  const done = cb || (() => show(null));
  const ws = G.weapons.filter(w => WD[w.id].type === 'w' && !w.tm).sort(() => rand() - 0.5);
  if (!ws.length) {
    const c = 40 + G.stage * 10;
    G.coins += c;
    toast(_t('담글 무기가 없어 {c}실링을 받았다', {c: c}));
    done();
    return;
  }
  const used = {},
    cards = [];
  for (let i = 0; i < 3; i++) {
    const w = ws[i % ws.length],
      pool = temperFor(w).filter(t => !(used[w.id] || []).includes(t));
    if (!pool.length) continue;
    const pref = pool.filter(t => TEMPER[t].k !== '*'),
      src = pref.length && rand() < 0.7 ? pref : pool,
      t = src[(rand() * src.length) | 0];
    (used[w.id] = used[w.id] || []).push(t);
    const d = WD[w.id],
      nm = wName(w),
      T = TEMPER[t];
    cards.push({
      ic: `<span class="seal" style="background:#9a4a10">${T.g}</span>`,
      badge: _t('담금질 · {nm}', {nm: nm}),
      bc: 'lb',
      name: `${T.n} → ${nm}`,
      desc: T.d + _t(' 무기마다 한 번만 담글 수 있다.'),
      f: () => {
        w.tm = t;
        tmRebuild();
        G.rs.temper = (G.rs.temper || 0) + 1;
        refreshSlots();
        toast(_t('{g} 담금질 · {nm} — {n}', {g: T.g, nm: nm, n: T.n}));
        sfx('w_temper');
        done();
      }
    });
  }
  openPick(
    'FORGE',
    _t('명장의 담금질'),
    _t('대장장이 휴가 무기 하나를 다시 두드려 움직임을 바꿉니다. 셋 가운데 하나를 고르세요.'),
    cards
  );
}

/* ---- 요정 샛길 ---- */
const DKC = {
  slow: {n: '무거운 발', d: '이동 속도 −15%'},
  frail: {n: '얇은 살갗', d: '받는 피해 +25%'},
  heavy: {n: '굳은 손', d: '재사용 대기 +15%'},
  dim: {n: '흐린 눈', d: '줍는 범위 −50%'},
  thirst: {n: '마른 목', d: '회복량 −50%'}
};
const DKB = {
  gamtu: {
    g: '∩',
    n: '요정의 모자',
    d: '투사체 +1.',
    f: () => {
      G.base.amount += 1;
    }
  },
  bangmang: {
    g: '/',
    n: '하이드의 지팡이',
    d: '공격력 +15%.',
    f: () => {
      G.base.might += 0.15;
    }
  },
  bul: {
    g: '^',
    n: '요정의 불',
    d: '치명타 +8% · 치명 피해 +25%.',
    f: () => {
      G.base.crit += 0.08;
      G.base.critDmg += 0.25;
    }
  },
  geum: {
    g: 'G',
    n: '금화 단지',
    d: '실링을 크게 얻는다.',
    f: () => {
      G.coins += 80 + G.stage * 25;
    }
  },
  eun: {
    g: 'S',
    n: '은화 단지',
    d: '최대 체력 +30, 체력을 모두 채운다.',
    f: () => {
      G.base.maxHp += 30;
      recompute();
      G.P.hp = G.P.maxHp;
    }
  },
  ttuk: {
    g: '┬',
    n: '요정의 수련',
    d: '곧바로 세 번 레벨업한다.',
    f: () => {
      const P = G.P;
      for (let i = 0; i < 3; i++) gainXp((P.next - P.xp + 1) / P.xpGain);
    }
  },
  dun: {
    g: 'Δ',
    n: '변신술',
    d: '재사용 대기 −10%.',
    f: () => {
      G.base.cd *= 0.9;
    }
  }
};
function dkPlan() {
  G.dk = null;
  G.dkAt = G.mode === 'normal' && (G.ks === 'gamtu' || rand() < 0.5) ? rnd(40, 110) : undefined;
}
function spawnDk() {
  const P = G.P;
  for (let t = 0; t < 20; t++) {
    const a = rand() * TAU,
      d = rnd(140, 220),
      x = P.x + Math.cos(a) * d,
      y = P.y + Math.sin(a) * d * 0.75,
      o = {x, y, r: 10};
    pushOut(o, 10);
    if (Math.hypot(o.x - x, o.y - y) < 2) {
      G.dk = {x, y, prog: 0, need: 1.2, life: 45};
      toast(_t('요정의 불이 일렁이는 샛길이 열렸다'));
      guideSay('dk', G.dk, 'appear');
      return;
    }
  }
}
function updDk(dt) {
  const P = G.P;
  if (G.bossDone || G.clearT !== undefined) {
    if (G.dk) {
      G.dk = null;
    }
    return;
  }
  if (G.dkAt !== undefined && G.st >= G.dkAt && !G.dk && !G.bossDone) {
    G.dkAt = undefined;
    spawnDk();
  }
  const d = G.dk;
  if (!d) return;
  d.life -= dt;
  guideTick('dk', d, dt);
  if (d.life <= 0) {
    G.dk = null;
    toast(_t('요정의 불이 꺼졌다'));
    return;
  }
  if (Math.hypot(P.x - d.x, P.y - d.y) < 16) {
    d.prog += dt;
    if (d.prog >= d.need) {
      G.dk = null;
      openDk();
    }
  } else d.prog = Math.max(0, d.prog - dt);
}
function openDk() {
  const P = G.P,
    cost = Math.round(P.maxHp * (G.ks === 'gamtu' ? 0.08 : 0.15));
  openPick(
    'FAIRY PATH',
    _t('요정 샛길'),
    _t(
      '「내 길로 들어올 테냐? 대가는 피 한 잔, 이번 막이 끝날 때까지 짐 하나. 그 대신 막이 끝나면 내 보물을 하나 주지.」'
    ),
    [
      {
        ic: '<span class="seal" style="background:#2a6a6a">☘</span>',
        badge: _t('체력 −{cost}', {cost: cost}),
        bc: 'hard',
        name: _t('샛길로 든다'),
        desc: _t(
          '체력을 내주고 이번 막이 끝날 때까지 요정의 짐(무작위 약화)을 진다. 막을 평정하면 요정의 보물 셋 가운데 하나를 고른다.'
        ),
        f: () => {
          P.hp = Math.max(1, P.hp - cost);
          const ks = Object.keys(DKC);
          G.dkC = ks[(rand() * ks.length) | 0];
          G.dkBoon = true;
          G.rs.dkIn = (G.rs.dkIn || 0) + 1;
          recompute();
          show(null);
          toastBig(_t('요정의 짐'), `${DKC[G.dkC].n} · ${DKC[G.dkC].d}`);
          flash('90,240,208', 0.3);
          sfx('w_fairy');
        }
      },
      {
        ic: '<span class="seal" style="background:#4a3a30">✗</span>',
        badge: _t('그대로'),
        bc: 'door',
        name: _t('지나친다'),
        desc: _t('요정 장난에 걸려들지 않는다. 샛길은 사라진다.'),
        f: () => {
          show(null);
          toast(_t('「쳇, 겁쟁이 같으니.」'));
        }
      }
    ]
  );
}
function claimDk(cb) {
  if (!G.dkBoon) {
    cb();
    return;
  }
  G.dkBoon = false;
  G.dkC = null;
  recompute();
  const keys = Object.keys(DKB)
    .sort(() => rand() - 0.5)
    .slice(0, 3);
  openPick(
    'GOBLIN TREASURE',
    _t('요정의 보물'),
    _t('짐을 끝까지 지고 막을 넘었다. 요정이 약속한 보물 하나를 고르세요.'),
    keys.map(k => {
      const B = DKB[k];
      return {
        ic: `<span class="seal" style="background:#2a6a6a">${B.g}</span>`,
        badge: _t('요정의 보물'),
        bc: 'duo',
        name: B.n,
        desc: B.d + (k === 'geum' ? _t(' ({p}실링)', {p: 80 + G.stage * 25}) : ''),
        f: () => {
          B.f();
          recompute();
          refreshSlots();
          toast(_t('요정의 보물 · {n}', {n: B.n}));
          cb();
        }
      };
    })
  );
}
function drawDkBase(d) {
  const x = R(d.x),
    y = R(d.y),
    t = G.time;
  b.fillStyle = 'rgba(90,240,208,0.10)';
  b.beginPath();
  b.ellipse(x, y, 18, 12, 0, 0, TAU);
  b.fill();
  pxRing(x, y, 16, 11, '#5af0d0', t * 5, 4, 2);
  b.fillStyle = '#2a1a14';
  b.fillRect(x - 8, y - 22, 2, 22);
  b.fillRect(x + 6, y - 22, 2, 22);
  b.fillRect(x - 10, y - 24, 20, 3);
  b.fillStyle = '#0a0810';
  b.fillRect(x - 6, y - 21, 12, 21);
  for (let i = 0; i < 3; i++) {
    const fx = x - 6 + i * 6,
      fy = y - 30 - Math.round(Math.abs(Math.sin(t * 4 + i)) * 3);
    b.fillStyle = i === 1 ? '#9affe8' : '#5af0d0';
    b.fillRect(fx, fy, 2, 3);
    b.fillRect(fx + (i === 1 ? 0 : 1), fy - 1, 1, 1);
  }
  if (vrand() < 0.15) particle(d.x + vrnd(-8, 8), d.y - vrnd(6, 24), '#5af0d0', 1, 10, 0.6);
  if (d.prog > 0) {
    b.strokeStyle = '#5af0d0';
    b.lineWidth = 2;
    b.beginPath();
    b.arc(x, y - 10, 16, -Math.PI / 2, -Math.PI / 2 + (TAU * d.prog) / d.need);
    b.stroke();
  }
}

/* ---- 막 의뢰 ---- */
const QUESTS = {
  pots: {n: '나무통 깨기', key: 'pots', need: () => 6},
  elite: {n: '엘리트 사냥', key: 'elites', need: () => 2},
  kills: {n: '괴물 퇴치', key: 'kills', need: s => 350 + s * 60},
  shrine: {n: '점성술 천막 기도', key: 'shrines', need: () => 2},
  tteok: {n: '빵 먹기', key: 'tteok', need: () => 3, ok: () => !G.mods.noTteok},
  combo: {n: '연격 잇기', key: '_combo', need: s => 80 + s * 25},
  graze: {n: '탄 스치기', key: 'graze', need: () => 8, ok: () => G.stage >= 3},
  variant: {n: '변종 퇴치', key: 'variants', need: () => 12, ok: () => variantChance() > 0.05},
  anom: {n: '괴이 조사', key: 'anoms', need: () => 1}
};
function questPlan() {
  G.q = null;
  if (G.mode !== 'normal') return;
  const l = Object.keys(QUESTS).filter(k => !QUESTS[k].ok || QUESTS[k].ok()),
    k = l[(rand() * l.length) | 0],
    Q = QUESTS[k];
  G.q = {id: k, need: Q.need(G.stage), base: k === 'combo' ? 0 : G.rs[Q.key] || 0, done: false};
  G.cbStage = 0;
}
function questProg() {
  const q = G.q;
  if (!q) return 0;
  return Math.min(q.need, q.id === 'combo' ? G.cbStage : (G.rs[QUESTS[q.id].key] || 0) - q.base);
}
function updQuest() {
  const q = G.q;
  if (!q || q.done || G.bossDone) return;
  if (questProg() >= q.need) {
    q.done = true;
    const c = 30 + G.stage * 10;
    G.coins += c;
    G.rs.quests = (G.rs.quests || 0) + 1;
    G.rs.mak = (G.rs.mak || 0) + 1;
    toastBig(_t('막 의뢰 완료'), _t('{n} · {c}실링 · 브랜디 한 병', {n: QUESTS[q.id].n, c: c}));
    sfx('w_quest');
  }
}

/* ---- 연격 ---- */
const CB_TIERS = [100, 300, 700, 1500];
function cbTier() {
  const n = G.cb ? G.cb.n : 0;
  let t = 0;
  for (const v of CB_TIERS) if (n >= v) t++;
  return t;
}
function cbKill() {
  const c = G.cb;
  c.n++;
  c.t = 2.2;
  G.cbStage = Math.max(G.cbStage || 0, c.n);
  if (c.n > (G.rs.comboMax || 0)) G.rs.comboMax = c.n;
  const i = CB_TIERS.indexOf(c.n);
  if (i >= 0) {
    toast(_t('연격 {n} · 이동 +{p}% · 깨달음 +{p2}%', {n: c.n, p: (i + 1) * 5, p2: (i + 1) * 10}), '');
    sfx('i_combo', undefined, false, false, 1 + i * 0.12);
  }
}
function updCombo(dt) {
  const c = G.cb;
  if (c.n > 0) {
    c.t -= dt;
    if (c.t <= 0) c.n = 0;
  }
}

/* ---- 퇴마사 클럽 · 기념품 ---- */
meta.hub = Object.assign({mak: 2, aff: {}, read: {}, ks: null, runs: 0, last: null, rx: {}}, meta.hub || {});
const NPCS = {
  jumo: {
    g: 'Y',
    col: '#9a4a2a',
    n: '안주인 마사',
    role: '선술집 주인',
    look: () => lk('kerchief', '#7a4a3a', {H: '#efe6d2', T: '#efe6d2', L: '#efe6d2', item: 'mug'}),
    ks: {id: 'gukja', n: '주석 국자', d: '빵 회복량 +50%.'},
    lines: [
      {
        r: {},
        t: '어서 와요, 퇴마사 선생. 여기가 이제 댁네 클럽이에요. 밤에 나가서 쓰러져도 다들 이리로 실려 오니까, 스튜 데워 놓고 기다릴게요.'
      },
      {
        r: {runs: 1},
        t: '브랜디요? 밤길에서 의뢰를 끝내면 마을 사람들이 한 병씩 챙겨 줘요. 그걸 여기 식구들한테 건네 보세요. 다들 무뚝뚝해도 정은 깊어요.'
      },
      {
        r: {runs: 3},
        t: '우리 선술집은 원래 부둣가 골목 끝에 있었어요. 밤의 백작이 처음 내려온 밤, 손님들이 하나둘 그림자에 먹혔지요. 그날부터 국자를 칼처럼 쥐고 살았어요.'
      },
      {
        r: {aff: 2},
        t: '이 국자 말이에요, 어머니가 쓰시던 거예요. 스튜를 저어 주면 이상하게 기운이 두 배로 나요. 미신이라도 믿어 봐요.'
      },
      {
        r: {clears: 1},
        t: '새벽을 봤다고요? 밤의 백작을 걷어 낸 사람이 우리 선술집 단골이라니. 오늘 스튜는 공짜예요. 내일 거는 아니고요.'
      },
      {
        r: {aff: 4},
        t: '솔직히 말하면, 매번 실려 올 때마다 무서워요. 이번엔 안 일어나면 어쩌나 하고. 그러니까 꼭 돌아와요. 스튜 식어요.'
      },
      {
        r: {aff: 5},
        t: '댁은 이제 손님이 아니라 식구예요. 식구한테는 국자도 빌려주는 법이죠. 잃어버리면 혼날 줄 알아요.'
      }
    ]
  },
  jeonwoochi: {
    g: '♙',
    col: '#3a5f9e',
    n: '떠돌이 마술사',
    role: '떠돌이 마술사',
    look: () => JW_LOOK,
    ks: {id: 'umbrella', n: '마술 지팡이', d: '조력자가 25% 더 자주 돕는다.'},
    lines: [
      {
        r: {},
        t: '허허, 또 보는구먼. 위태로울 때 내가 연기 속에서 나타나는 건 알지? 공짜는 아니네. 나중에 브랜디로 갚게.'
      },
      {
        r: {runs: 2},
        t: '괴물이 왜 이리 들끓는지 아나? 저세상 문이 비뚤어졌어. 누가 일부러 틀어 놓은 게지. 그 끝에 밤의 백작이 있고.'
      },
      {
        r: {maxStage: 5},
        t: '다섯 번째 막을 넘었다고? 이제 앙쿠도 자네 이름을 알겠군. 명부에 올라가는 건 썩 좋은 일이 아닐세.'
      },
      {
        r: {aff: 2},
        t: '이 지팡이 말인가. 한 번 두드리면 비둘기가 나오고 두 번 두드리면 비가 오지. 세 번 두드리면… 그건 말 못 하네. 아무튼 차고 다니면 내가 자네를 더 빨리 찾을 걸세.'
      },
      {
        r: {clears: 1},
        t: '밤의 백작을 걷어 냈다니, 내 마술보다 자네 팔뚝이 낫구먼. 하지만 밤은 끝나지 않아. 끝없는 밤이라는 게 있다네.'
      },
      {
        r: {aff: 4},
        t: '나도 한때는 궁정 무도회에서 마술을 부리다 쫓겨난 몸이지. 그래서 자네 같은 사람이 좋아. 쫓겨나도 제 할 일은 하는 사람.'
      },
      {r: {aff: 5}, t: '자네라면 내 마지막 마술을 맡겨도 되겠어. 강철 살갗은 내가 아니라 자네 마음이 버티는 거라네.'}
    ]
  },
  daejang: {
    g: '⚒',
    col: '#6a4a3a',
    n: '대장장이 휴',
    role: '명장',
    look: () => lk('flatcap', '#5a4a3a', {H: '#3a3030', h: '#1a1418', T: '#3a3030', L: '#6a4a2a', item: 'staff'}),
    ks: {id: 'mangchi', n: '작은 망치', d: '갈림길에 대장간이 꼭 나오고, 출정 10초 뒤 담금질 하나를 받는다.'},
    lines: [
      {r: {}, t: '…무기 가져와. 두드려 줄게. 갈림길에서 내 대장간 표시(⚒)를 보면 들러.'},
      {
        r: {runs: 2},
        t: '담금질은 쇠를 바꾸는 게 아니야. 쇠의 버릇을 바꾸는 거지. 총알이 튕기고, 종소리가 갈라지고. 쇠도 사람처럼 버릇이 있다.'
      },
      {r: {temper: 3}, t: '세 번 담갔군. 손이 익었어. 너 말고 무기 말이야.'},
      {
        r: {aff: 2},
        t: '이 망치는 내가 처음 쇠를 두드린 망치다. 차고 나가면 길이 대장간 쪽으로 휜다. 이상하지? 나도 몰라.'
      },
      {
        r: {aff: 4},
        t: '증기 인간 알지? 제 발로 걸어 다니는 쇳덩이. 내 대장간 석탄을 다 퍼 갔지. 그놈 잡으면… 쇠 한 덩이만 가져와 줘.'
      },
      {r: {aff: 5}, t: '…고맙다. 그 말 한마디 하려고 브랜디를 다섯 병이나 받았네.'}
    ]
  },
  halmeom: {
    g: '♪',
    col: '#7a2018',
    n: '늙은 점성술사',
    role: '카드 점술가',
    look: () => lk('scarf', '#3a2a4a', {H: '#6a3a7a', h: '#e0b048', T: '#c23b2a', L: '#e0b048', item: 'orb'}),
    ks: {id: 'handbell', n: '낡은 별 지도', d: '출정마다 카드 섞기 +2 · 물리기 +1.'},
    lines: [
      {r: {}, t: '카드 한번 섞어 볼까? 쯧, 패가 험하구나. 그래도 나가겠지. 다들 그래.'},
      {
        r: {runs: 2},
        t: '타로 카드는 운명을 바꾸는 게 아니라 운명을 고르는 게야. 오늘 밤 어떤 짐을 질지 미리 아는 거지.'
      },
      {
        r: {runs: 5},
        t: '네 뒤에 넋이 하나 따라다녀. 무섭냐? 걱정 마라, 너를 지키는 쪽이야. 네가 처음 놓친 사람이겠지.'
      },
      {r: {aff: 2}, t: '이 별 지도를 가져가라. 펼치면 카드를 두 번 더 섞을 수 있다. 할미 손때가 묻어서 잘 듣는다.'},
      {
        r: {anom: 4},
        t: '괴이를 넷이나 봤다고? 괴이는 이 세상과 저세상이 잘못 꿰매진 자리야. 그 실밥을 네가 하나씩 뜯고 있는 게다.'
      },
      {r: {aff: 5}, t: '할미가 마지막으로 점을 쳐 주마. … 좋은 패다. 처음이야, 너한테 좋은 패가 나온 건.'}
    ]
  },
  seonghwang: {
    g: '★',
    col: '#2f6b5a',
    n: '천막의 별지기',
    role: '별지기',
    look: () => lk('starhat', '#1a2b4a', {H: '#1a2b4a', h: '#e0b048', T: '#e0b048', L: '#e0b048', item: 'scope'}),
    ks: {id: 'ocheon', n: '무지개 리본', d: '점성술 천막 기도 시간 −40% · 성좌의 부름 게이지 30으로 시작.'},
    lines: [
      {r: {}, t: '(천막 꼭대기의 풍향계가 바람도 없이 돈다) …이 거리를 지키는 자가 또 하나 늘었구나.'},
      {
        r: {shrines: 5},
        t: '점성술 천막에서 다섯 번 빌었구나. 네 목소리를 기억한다. 별자리들은 부르는 이를 잊지 않는다.'
      },
      {r: {aff: 2}, t: '무지개 리본을 매어 주마. 이것을 두르면 별자리들이 너를 먼저 알아보리라.'},
      {r: {duo: 1}, t: '두 별자리가 한꺼번에 내렸다지. 하늘의 별들도 사이가 좋은 짝이 있느니라.'},
      {
        r: {aff: 5},
        t: '나는 별을 세는 늙은이일 뿐이나, 네가 지나간 길마다 가스등이 하나씩 다시 켜진다. 고맙구나, 퇴마사여.'
      }
    ]
  },
  dokkaebi: {
    g: '☘',
    col: '#2a6a6a',
    n: '레프러콘',
    role: '샛길 주인',
    look: () => null,
    spr: () => GNPC.dokkaebi,
    ks: {id: 'gamtu', n: '헌 모자', d: '요정 샛길이 막마다 열리고, 샛길에 내는 체력이 절반이 된다.'},
    appear: () => (meta.stats.dkIn || 0) > 0,
    lines: [
      {r: {}, t: '킬킬, 내 샛길에 들어왔던 놈이로구나! 여기까지 따라왔다고? 아니, 내가 따라온 거지.'},
      {r: {dkIn: 3}, t: '세 번이나 내 짐을 졌어? 바보 아니면 장사꾼이로군. 마음에 든다.'},
      {r: {aff: 2}, t: '이 모자를 써 봐. 내 길이 매번 열리고, 내 몫도 반만 받지. 왜냐고? 단골이니까.'},
      {
        r: {aff: 4},
        t: '사람들은 우리를 무서워하면서도 금화 단지는 탐내. 무지개 끝만 찾으면 되는 줄 알지. 사실은 나도 잘 몰라.'
      },
      {r: {aff: 5}, t: '내기 한 판 할까? 농담이야. 너한테 지면 체면이 안 서. 대신 브랜디는 또 가져와.'}
    ]
  }
};
const KS = {};
for (const id in NPCS) KS[NPCS[id].ks.id] = {...NPCS[id].ks, npc: id};
const ksOwned = () =>
  Object.keys(NPCS)
    .filter(id => (meta.hub.aff[id] || 0) >= 1)
    .map(id => NPCS[id].ks.id);
function hubReq(r) {
  const st = meta.stats,
    h = meta.hub;
  for (const k in r) {
    const v = r[k];
    if (k === 'runs') {
      if (h.runs < v) return false;
    } else if (k === 'aff') {
      continue;
    } else if (k === 'anom') {
      if (anomFound() < v) return false;
    } else if ((st[k] || 0) < v) return false;
  }
  return true;
}
function npcNext(id) {
  const N = NPCS[id],
    rd = meta.hub.read[id] || 0,
    aff = meta.hub.aff[id] || 0;
  const L = N.lines;
  for (let i = 0; i < L.length; i++) {
    if (rd & (1 << i)) continue;
    const r = L[i].r;
    if (r.aff && aff < r.aff) continue;
    if (hubReq(r)) return i;
  }
  return -1;
}
function npcReact(id) {
  const h = meta.hub,
    l = h.last;
  if (!l || h.rx[id] === h.runs || !(id === 'jumo' || id === 'jeonwoochi')) return null;
  if (id === 'jumo')
    return l.win
      ? _t('새벽을 맞았다면서요! {p}마리라니, 오늘은 스튜에 고기 두 점 더 얹어 줄게요.', {p: l.kills.toLocaleString()})
      : l.tr
        ? _t('제 발로 걸어 돌아오셨네요! {p}마리라니, 오늘 스튜는 큰 그릇으로 드릴게요.', {p: l.kills.toLocaleString()})
        : _t('지난밤엔 {where}에서 실려 왔어요. 괴물 {p}마리를 잡았다니, 스튜 한 그릇 값은 했네요.', {
            where: runWhere(l),
            p: l.kills.toLocaleString()
          });
  return l.win
    ? _t('밤의 백작의 그림자가 걷히는 게 여기서도 보였네. {cls}… 이름값을 했어.', {cls: runCls(l)})
    : _t('{where}이라. {lvl}레벨이면 나쁘지 않아. 다음엔 내가 조금 더 일찍 내려가 주지.', {
        where: runWhere(l),
        lvl: l.lvl
      });
}
/* 처음 브랜디를 건넸을 때의 말(기념품을 준다) */
const ksSay = N => _t('(브랜디를 받아 들고) …고마워요. 이거 받아 둬요. 「{n}」. {d}', {n: N.ks.n, d: N.ks.d});
function npcHasNew(id) {
  return npcNext(id) >= 0 || !!npcReact(id);
}
/* v0.67 한 화면: 위(넓은 화면은 왼쪽)에 여섯 식구의 얼굴, 아래(오른쪽)에 고른 식구의 말과 기념품과 단추 셋 */
let hubAt = null, // 고른 식구
  hubSaid = null; // 방금 들은 말 {id, t}
function openHub() {
  hubSaid = null;
  renderHub();
  show('hub');
}
function hubPick(id) {
  hubAt = id;
  hubSaid = null;
  renderHub();
}
/* 클럽 식구 그림: 차림(look)이 있으면 퇴마사 도트, 따로 그린 도트(spr)가 있으면 그것(v17.5 패랭이 요정), 없으면 괴물 요정 */
function npcPic(N) {
  const L = N.look();
  return big(L ? charSpr(L).n : N.spr ? N.spr().n : ESPR.dokkaebi.n, 4);
}
function renderHub(msg) {
  const h = meta.hub,
    ids = Object.keys(NPCS).filter(id => !NPCS[id].appear || NPCS[id].appear()),
    name = N => `<b>${N.n}</b>${N.role === N.n ? '' : ` <small>${N.role}</small>`}`,
    ksT = N => psTie(_t('<b>기념품 「{n}」</b> {d}', {n: N.ks.n, d: N.ks.d})),
    hearts = n => `<span class="af" aria-label="${_t('정 {n}/5', {n})}">${'♥'.repeat(n)}${'♡'.repeat(5 - n)}</span>`;
  if (msg) {
    hubAt = msg.id;
    hubSaid = msg;
  }
  if (!ids.includes(hubAt)) hubAt = ids[0];
  {
    const gh = hubGoalsHTML(),
      el = $('#hubGoals');
    el.hidden = !gh;
    el.innerHTML = gh ? gh + _t(' <button class="linkbtn" id="hubGoalsMore" type="button">퇴마 수첩</button>') : '';
    const mb = $('#hubGoalsMore');
    if (mb) mb.onclick = () => openCodex('hub');
  }
  $('#hubCoins').innerHTML =
    _t('브랜디 {mak}병 · 기념품 {length}/{length2}', {
      mak: h.mak,
      length: ksOwned().length,
      length2: Object.keys(NPCS).length
    }) + (h.ks ? `<span> · ◆ ${KS[h.ks].n}</span>` : '');
  $('#hubLede').textContent = h.runs
    ? _t('쓰러질 때마다 이곳으로 돌아온다. 지금까지 출정 {runs}번.', {runs: h.runs})
    : _t('밤마다 괴물과 싸우는 퇴마사들이 모이는 집. 막 의뢰를 끝내 얻은 브랜디를 건네 정을 쌓으면 기념품을 준다.');
  $('#hubNpcs').innerHTML = ids
    .map(
      id =>
        `<button data-k="${id}" aria-pressed="${id === hubAt}"><img src="${npcPic(NPCS[id])}" alt=""><b>${NPCS[id].n}</b>${hearts(h.aff[id] || 0)}` +
        `${npcHasNew(id) ? '<i class="nw">!</i>' : ''}${h.ks === NPCS[id].ks.id ? '<i class="wr">◆</i>' : ''}</button>`
    )
    .join('');
  const N = NPCS[hubAt],
    aff = h.aff[hubAt] || 0,
    own = aff >= 1,
    eq = h.ks === N.ks.id,
    said = hubSaid && hubSaid.id === hubAt ? hubSaid.t.replace(/</g, '&lt;') : '', // 옛 기록의 막 이름이 섞이는 글
    d = document.createElement('div');
  d.className = 'vd on';
  // 이름 · 말 · 기념품의 글은 모든 식구의 것을 안 보이게 겹쳐 둔다(.stack): 가장 긴 글의 높이로 늘 같아서, 이야기를 이어 누르거나 식구를 바꿔도 단추가 제자리다
  d.innerHTML =
    `<div class="vh"><div class="stack"><p class="on">${name(N)}</p>${ids.map(id => `<p>${name(NPCS[id])}</p>`).join('')}</div>${hearts(aff)}</div>` +
    `<div class="say stack">${said ? `<p class="on">${said}</p>` : `<p class="on no">${npcHasNew(hubAt) ? _t('새로 들려줄 이야기가 있다.') : _t('이야기를 걸면 답한다.')}</p>`}${ids.map(id => [...NPCS[id].lines.map(l => l.t), ksSay(NPCS[id])].map(t => `<p>${t}</p>`).join('')).join('')}</div>` +
    `<div class="ksl stack"><p class="on">${own ? ksT(N) : _t('브랜디를 건네면 기념품을 준다.')}</p>${ids.map(id => `<p>${ksT(NPCS[id])}</p>`).join('')}</div>` +
    `<div class="hbtns"><button id="npc-talk-${hubAt}">${_t('이야기')}${npcHasNew(hubAt) ? '<i class="nw">!</i>' : ''}</button>` +
    `<button id="npc-gift-${hubAt}"${h.mak < 1 || aff >= 5 ? ' disabled' : ''}>${aff >= 5 ? _t('정 가득') : _t('브랜디 주기')}</button>` +
    `<button id="npc-ks-${hubAt}" aria-pressed="${eq}"${own ? '' : ' disabled'}>${eq ? _t('차는 중') : _t('기념품 차기')}</button></div>`;
  const at = hubAt;
  d.querySelector(`#npc-talk-${at}`).onclick = () => npcTalk(at);
  d.querySelector(`#npc-gift-${at}`).onclick = () => npcGift(at);
  d.querySelector(`#npc-ks-${at}`).onclick = () => {
    h.ks = eq ? null : N.ks.id;
    saveMeta();
    renderHub(hubSaid);
    sfx('w_on', undefined, false, false, eq ? 0.8 : 1.1);
  };
  const box = $('#hubCard');
  box.innerHTML = '';
  box.appendChild(d);
  fitWin('hub');
}
function npcTalk(id) {
  const h = meta.hub,
    N = NPCS[id];
  let t = npcReact(id);
  if (t) {
    h.rx[id] = h.runs;
  } else {
    const i = npcNext(id);
    if (i >= 0) {
      t = N.lines[i].t;
      h.read[id] = (h.read[id] || 0) | (1 << i);
    } else {
      const rd = h.read[id] || 0,
        ok = N.lines.filter((l, i) => rd & (1 << i));
      t = (ok[(rand() * ok.length) | 0] || N.lines[0]).t;
    }
  }
  saveMeta();
  renderHub({id, t});
  sfx('w_talk');
}
function npcGift(id) {
  const h = meta.hub,
    N = NPCS[id],
    aff = h.aff[id] || 0;
  if (h.mak < 1 || aff >= 5) return;
  h.mak--;
  h.aff[id] = aff + 1;
  h.gifts = (h.gifts || 0) + 1;
  if (aff === 0 && !h.ks) h.ks = N.ks.id;
  saveMeta();
  checkTasks();
  renderHub({
    id,
    t: aff === 0 ? ksSay(N) : _t('(브랜디를 받는다) 정이 한 칸 깊어졌다. ({p}/5)', {p: aff + 1})
  });
  sfx('w_gift');
}
function ksOnce() {
  const k = G.ks;
  if (!k || G.ksGot[k]) return;
  G.ksGot[k] = 1;
  if (k === 'handbell') {
    G.rr += 2;
    G.sk += 1;
  }
  if (k === 'ocheon') G.call = Math.max(G.call, 30);
  if (k === 'mangchi' && G.mode !== 'rush') G.tmAt = G.st + 10;
}
function openKsSwap(back) {
  const own = ksOwned();
  openPick(
    'KEEPSAKE',
    _t('기념품 바꾸기'),
    _t('클럽 식구에게서 받은 기념품 가운데 하나를 찬다. 이미 받은 한 번뿐인 효과는 다시 받지 않는다.'),
    [{id: null}, ...own.map(id => ({id}))].map(o => {
      const K = o.id ? KS[o.id] : null;
      return {
        ic: `<span class="seal" style="background:${K ? NPCS[K.npc].col : '#4a3a30'}">${K ? NPCS[K.npc].g : '∅'}</span>`,
        badge: G.ks === o.id ? _t('차는 중') : _t('기념품'),
        bc: 'door',
        name: K ? K.n : _t('차지 않기'),
        desc: K ? `${NPCS[K.npc].n} · ${K.d}` : _t('기념품 없이 간다.'),
        f: () => {
          G.ks = o.id;
          ksOnce();
          recompute();
          toast(K ? _t('기념품 · {n}', {n: K.n}) : _t('기념품을 풀었다'));
          back();
        }
      };
    })
  );
}

/* ---- 기록관 ---- */
meta.arch = Object.assign({runs: [], rec: {}, cls: {}}, meta.arch || {});
/* 기록관 날짜: 서양식 날짜와 시각(조선판의 간지 날짜 자리) */
function jdate(ts) {
  const d = new Date(ts),
    y = d.getFullYear(),
    h = d.getHours(),
    pad = n => String(n).padStart(2, '0');
  return {
    j: _t('{y}년 {m}월 {d}일 {h}시', {y: y, m: d.getMonth() + 1, d: d.getDate(), h: h}),
    s: `${y}.${pad(d.getMonth() + 1)}.${pad(d.getDate())} ${pad(h)}:${pad(d.getMinutes())}`
  };
}
function srcName(s, cid, ws) {
  if (WD[s]) {
    const o = ws && !WD[s].fuse && ws.find(x => x.id === s);
    return o ? wName({id: s, lv: o.lv != null ? o.lv : o.l, evo: !!(o.evo || o.e)}) : WD[s].name;
  }
  if (s === 'ult') return ULT[cid] ? ULT[cid].n : _t('궁극 오의');
  if (s === 'call') return _t('성좌의 부름');
  if (s.startsWith('pet:')) return PETS[s.slice(4)] ? PETS[s.slice(4)].n : _t('펫');
  return s;
}
function srcIcon(s) {
  if (WD[s]) return iconHTML(s);
  const g = s === 'ult' ? '✶' : s === 'call' ? '★' : s.startsWith('pet:') ? '♞' : '?';
  return `<span class="seal" style="background:#7a2018">${g}</span>`;
}
function snapRun(win) {
  const P = G.P,
    dm = G.rs.dmg || {},
    tot = Object.values(dm).reduce((a, v) => a + v, 0);
  return {
    t: Date.now(),
    cid: G.cid,
    cls: className(),
    tier: P.tier,
    mode: G.mode,
    diff: G.diff,
    curse: G.curse,
    card: G.cards.slice(),
    hyung: (G.hyung || []).slice(),
    ks: G.ks || null,
    win: !!win,
    stage: G.stage,
    loop: G.loop,
    time: Math.round(totalTime()),
    kills: G.kills,
    lvl: P.lvl,
    combo: G.rs.comboMax || 0,
    where:
      G.mode === 'rush'
        ? _t('{p}번째 원정', {p: G.stage + 1})
        : G.mode === 'tale'
          ? _t('『{n}』 {p}막', {n: TALES[G.tale.id].n, p: G.tale.act + 1})
          : curStg().name,
    tale: G.mode === 'tale' ? G.tale.id : undefined,
    tot: Math.round(tot),
    v: 2,
    br: P.tier ? P.branch : undefined,
    act: G.mode === 'tale' ? G.tale.act : undefined, // v18.1(v:2): 언어를 바꿔도 다시 만들 수 있게 아이디도 남김(cls·where 글은 옛 판 호환으로 그대로)
    dmg: Object.entries(dm)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 6)
      .map(([k, v]) => [k, Math.round(v)]),
    w: G.weapons.map(w => ({id: w.id, e: w.evo ? 1 : 0, l: w.lv, lb: w.lb || 0, tm: w.tm || null})),
    p: {...G.passives},
    bl: Object.keys(G.bless),
    duo: Object.keys(G.duo || {}),
    pet: G.pet ? G.pet.type : null,
    dk: G.rs.dkIn || 0,
    tmN: G.rs.temper || 0,
    q: G.rs.quests || 0
  };
}
function runScore(r) {
  return ((r.win ? 1 : 0) + r.loop) * 1e8 + (r.stage + 1) * 1e6 + Math.min(999999, r.kills);
}
function archiveRun(win) {
  const A = meta.arch,
    r = snapRun(win),
    R = A.rec;
  if (G.trialEnd) r.tr = 1; // v0.32 체험판 완주
  if (!r.win && !r.loop && !r.kills && r.time < 10) return r; // v21.2.1 「다시 하기」 뒤 바로 나간 빈 판은 기록관에 넣지 않음
  A.runs.unshift(r);
  if (A.runs.length > 50) A.runs.length = 50;
  const better = (k, v, lower) => {
    const o = R[k];
    if (!o || (lower ? v < o.v : v > o.v)) R[k] = {v, r};
  };
  if (r.win && r.mode === 'normal' && !r.loop) better('fast', r.time, true);
  if (r.win && r.mode === 'tale') better('tale', r.time, true);
  if (r.win && r.mode === 'rush') better('rush', r.time, true);
  better('kills', r.kills);
  if (r.mode !== 'tale') better('lvl', r.lvl);
  better('surv', r.time);
  better('combo', r.combo);
  better('dmg', r.tot);
  if (r.win && r.mode === 'normal') better('curse', r.curse);
  if (r.loop) better('loop', r.loop + 1);
  const C = A.cls[r.cid] || (A.cls[r.cid] = {n: 0, wins: 0, kills: 0, best: null, src: {}});
  C.n++;
  if (r.win && r.mode !== 'tale') C.wins++;
  C.kills += r.kills;
  if (r.mode !== 'tale' && (!C.best || runScore(r) > runScore(C.best))) C.best = r;
  const mins = Math.max(0.5, r.time / 60);
  for (const [k, v] of Object.entries(G.rs.dmg || {})) {
    const s = C.src[k] || (C.src[k] = {d: 0, m: 0, n: 0});
    s.d += v;
    s.m += mins;
    s.n++;
  }
  return r;
}
let archTab = 'rec';
const archAt = {rec: 0, cls: 0, log: 0}; // 탭마다 고른 칸
function openArch(from) {
  const A = meta.arch;
  archFrom = from || 'title';
  archTab = 'rec';
  archAt.rec = Math.max(
    0,
    archRecs().findIndex(x => A.rec[x.k])
  ); // 기록이 있는 첫 칸
  archAt.cls = Math.max(0, Object.keys(CHARS).indexOf(A.runs.length ? A.runs[0].cid : selChar)); // 마지막에 나간 퇴마사
  archAt.log = 0;
  renderArch();
  show('arch');
}
let archFrom = 'title';
function buildMini(r) {
  return `<div class="mini">${r.w
    .map(w => {
      const d = WD[w.id];
      if (!d) return '';
      return `<span class="m${d.fuse ? ' f' : w.e ? ' e' : ''}" title="${d.fuse ? d.name : wName({id: w.id, lv: w.l, evo: !!w.e})}${w.tm ? _t(' · 담금질 ') + TEMPER[w.tm].n : ''}">${d.type === 'w' && !d.fuse ? `<img src="${wIcon({id: w.id, lv: w.l, evo: !!w.e})}" alt="">` : iconHTML(w.id)}${w.tm ? `<i>${TEMPER[w.tm].g}</i>` : ''}</span>`;
    })
    .join('')}${Object.keys(r.p)
    .map(id => (PD[id] ? `<span class="m" title="${PD[id].name} ${r.p[id]}">${iconHTML(id)}</span>` : ''))
    .join('')}</div>`;
}
/* v18.1: 기록의 직업·장소를 지금 언어로. 아이디가 있으면 표에서 다시 만들고, 옛 기록(완성된 한국어 글)은 사전으로 옮긴다. */
const trS = s => (LANG !== 'ko' && s && I18N[LANG] && I18N[LANG][s]) || s;
function runCls(r) {
  const C = CHARS[r.cid];
  if (!C) return r.cls || '';
  if (r.v === 2) {
    const T = r.tier && C.branches[r.br] && C.branches[r.br].tiers[r.tier - 1];
    return T ? T.name : C.name;
  }
  return trS(r.cls) || C.name;
}
function runWhere(r) {
  if (r.v === 2) {
    if (r.mode === 'rush') return _t('{p}번째 원정', {p: r.stage + 1});
    if (r.mode === 'tale' && TALES[r.tale]) return _t('『{n}』 {p}막', {n: TALES[r.tale].n, p: (r.act || 0) + 1});
    if (r.mode !== 'tale' && STAGES[r.stage]) return STAGES[r.stage].name;
  }
  const w = r.where || '';
  if (LANG === 'ko') return w;
  let m;
  // prettier-ignore
  if((m=/^(\d+)번째 원정$/.exec(w)))return _t("{p}번째 원정",{p:+m[1]}); //i18n-skip
  // prettier-ignore
  if((m=/^『(.+)』 (\d+)막$/.exec(w)))return _t("『{n}』 {p}막",{n:trS(m[1]),p:+m[2]}); //i18n-skip
  return trS(w);
}
const clsT = r => {
  const c = runCls(r);
  return c && c !== (CHARS[r.cid] || {}).name ? ' · ' + c : '';
};
function runLine(r) {
  const J = jdate(r.t),
    C = CHARS[r.cid];
  const res =
    r.mode === 'tale'
      ? r.win
        ? _t('설화 『{p}』 완주', {p: TALES[r.tale] ? TALES[r.tale].n : ''})
        : _t('설화 {where}에서 쓰러짐', {where: runWhere(r)})
      : r.mode === 'rush'
        ? r.win
          ? _t('원정 완주')
          : r.tr
            ? _t('체험판 원정 완주')
            : _t('{p}번째 원정에서 쓰러짐', {p: r.stage + 1})
        : r.win
          ? r.loop
            ? _t('끝없는 밤 {p}바퀴 끝에 새벽', {p: r.loop + 1})
            : _t('새벽을 맞음')
          : r.tr
            ? _t('체험판 완주 · {sub}', {sub: STAGES[r.stage].sub})
            : _t('{p}{where}에서 쓰러짐', {p: r.loop ? _t('{p}바퀴 · ', {p: r.loop + 1}) : '', where: runWhere(r)});
  return {J, C, res};
}
/* 명예록의 아홉 칸: k 기록의 이름표 · s 칸의 이름 · n 자세한 글의 이름 · f 값의 글 · q 칸에 적을 짧은 값 */
const archRecs = () => [
  {k: 'fast', s: _t('가장 빠른 새벽'), n: _t('가장 빠른 새벽'), f: fmtT},
  {
    k: 'kills',
    s: _t('최다 처치'),
    n: _t('한 출정 최다 처치'),
    f: v => v.toLocaleString() + _t('마리'),
    q: v => v.toLocaleString()
  },
  {k: 'lvl', s: _t('가장 높은 레벨'), n: _t('가장 높은 레벨'), f: v => 'Lv ' + v},
  {k: 'surv', s: _t('오래 버틴 밤'), n: _t('가장 오래 버틴 밤'), f: fmtT},
  {
    k: 'combo',
    s: _t('가장 긴 연격'),
    n: _t('가장 긴 연격'),
    f: v => v.toLocaleString() + _t('연격'),
    q: v => v.toLocaleString()
  },
  {k: 'dmg', s: _t('가장 큰 피해'), n: _t('가장 큰 피해'), f: v => v.toLocaleString(), q: fmtK},
  {k: 'curse', s: _t('불운 평정'), n: _t('가장 높은 불운 평정'), f: v => _t('불운 ') + v, q: v => v},
  {k: 'loop', s: _t('끝없는 밤'), n: _t('가장 먼 끝없는 밤'), f: v => v + _t('바퀴')},
  {k: 'rush', s: _t('빠른 원정'), n: _t('가장 빠른 퇴마 원정'), f: fmtT}
];
/* 한 판의 글: 난이도부터 타로까지 · 그 판의 주력 셋 · 가졌던 것 · 날짜 */
function runBody(r) {
  const top = r.dmg
    .slice(0, 3)
    .map(([k, v]) => `${srcName(k, r.cid, r.w)} ${Math.round((v / Math.max(1, r.tot)) * 100)}%`)
    .join(' · ');
  return (
    `<p>${r.mode === 'rush' ? _t('퇴마 원정') : r.mode === 'tale' ? _t('설화 출정') : DIFFS[r.diff].n}${r.curse ? _t(' · 불운 {curse}', {curse: r.curse}) : ''}` +
    _t(' · {t} · Lv {lvl} · {k}마리 · 연격 {combo}', {
      t: fmtT(r.time),
      lvl: r.lvl,
      k: r.kills.toLocaleString(),
      combo: r.combo
    }) +
    `${r.ks ? _t(' · 기념품 {n}', {n: KS[r.ks].n}) : ''}${cardNames(r.card) ? _t(' · 타로 {n}', {n: cardNames(r.card)}) : ''}</p>` +
    `${top ? _t('<p class="nt"><b>주력</b> {p}</p>', {p: top}) : ''}${buildMini(r)}<p class="nt">${jdate(r.t).j}</p>`
  );
}
function archPick(i) {
  archAt[archTab] = i;
  const body = $('#archBody');
  viewPick(body, String(i));
  const b = body.querySelector(`.logl [data-k="${i}"]`);
  if (b && b.scrollIntoView) b.scrollIntoView({block: 'nearest'}); // 목록 끝에 반쯤 걸린 줄을 눌렀을 때
}
function renderArch() {
  for (const [k, id] of [
    ['rec', 'tabRec'],
    ['cls', 'tabCls'],
    ['log', 'tabLog']
  ])
    $('#' + id).setAttribute('aria-selected', archTab === k);
  const A = meta.arch,
    body = $('#archBody'),
    at = archAt[archTab],
    hit = i => `data-k="${i}" aria-pressed="${i === at}"`,
    who = r => `<p><b>${CHARS[r.cid].name}</b>${clsT(r)} · ${runLine(r).res}</p>`,
    L = []; // 자세한 글
  let h;
  $('#archSum').textContent = _t('출정 {n}번', {n: A.runs.length + (A.runs.length >= 50 ? '+' : '')});
  if (archTab === 'rec') {
    h = `<div class="rtiles">${archRecs()
      .map((x, i) => {
        const o = A.rec[x.k];
        L.push(
          viewHead('', x.n, '', '', o ? `<strong>${x.f(o.v)}</strong>` : '') +
            (o ? who(o.r) + runBody(o.r) : `<p>${_t('아직 기록이 없다.')}</p>`)
        );
        return `<button class="rtile${o ? '' : ' no'}" ${hit(i)}><span>${x.s}</span><strong>${o ? (x.q || x.f)(o.v) : '—'}</strong></button>`;
      })
      .join('')}</div>`;
  } else if (archTab === 'cls') {
    h = `<div class="six">${Object.keys(CHARS)
      .map((cid, i) => {
        const C = A.cls[cid],
          open = !!C || unlocked('char:' + cid),
          n = open ? CHARS[cid].name : '???';
        if (!C) L.push(viewHead('', n) + `<p>${open ? _t('아직 이 퇴마사로 출정한 기록이 없다.') : charLock(cid)}</p>`);
        else {
          const top = Object.entries(C.src)
            .map(([k, x]) => [k, x.d / x.m, x.n])
            .sort((a, b) => b[1] - a[1])
            .slice(0, 3);
          L.push(
            viewHead(
              '',
              n,
              _t('출정 {n}번 · 새벽 {w}번 · 모두 {k}마리', {n: C.n, w: C.wins, k: C.kills.toLocaleString()})
            ) +
              (C.best ? `<div><h4>${_t('가장 좋았던 조합')}</h4>${who(C.best)}${runBody(C.best)}</div>` : '') +
              `<div><h4>${_t('효율적인 무기 · 기술')} <small>${_t('분당 피해')}</small></h4>${
                top
                  .map(
                    ([k, v, m]) =>
                      `<div class="eff"><span class="ic">${srcIcon(k)}</span><span>${srcName(k, cid)}</span><strong>${fmtK(v)}</strong><small>${_t('{n}판', {n: m})}</small></div>`
                  )
                  .join('') || `<p>${_t('피해 기록이 아직 없다.')}</p>`
              }</div>`
          );
        }
        return `<button class="${open ? '' : 'locked'}" ${hit(i)}><img src="${big(charSpr(CHARS[cid].look).n, 6)}" alt="${n}"><b>${n}</b><small>${C ? _t('{n}번', {n: C.n}) : '—'}</small></button>`;
      })
      .join('')}</div>`;
  } else
    h = A.runs.length
      ? `<div class="logl">${A.runs
          .map((r, i) => {
            const {J, C, res} = runLine(r),
              n = runCls(r);
            L.push(viewHead('', n, (n === C.name ? '' : C.name + ' · ') + res) + runBody(r));
            return `<button class="${r.win ? 'win' : ''}" ${hit(i)}><span class="seal">${C.seal}</span><span><b>${hyBr(n)}</b><small>${res}</small></span><em>Lv ${r.lvl} · ${fmtT(r.time)}<br>${J.s.slice(5)}</em></button>`;
          })
          .join('')}</div>`
      : `<p class="cap">${_t('아직 기록된 출정이 없다. 첫 출정을 마치면 이곳에 날짜와 함께 남는다.')}</p>`;
  body.className = 'vw ar-' + archTab;
  body.innerHTML = `<div class="vl">${h}</div>${
    L.length
      ? viewText(
          L.map((d, i) => ({k: i, d})),
          at
        )
      : ''
  }`;
  fitWin('arch');
  if (archTab === 'log') archPick(at); // 다시 그리면 목록이 맨 위로 가므로 고른 줄을 보이게
}

/* ---- 캐릭터 상태창 ----
   v0.67 한 화면: 위(넓은 화면은 왼쪽)에 가진 것이 모두 보이고, 누른 것의 자세한 글이 아래(오른쪽)에 뜬다. 가진 것의 목록은 stItems(탭)이 만든다 */
let stTab = 'w',
  stFrom = null;
const stSel = {w: null, p: null}; // 탭마다 고른 것의 이름표
function openStatus() {
  if (!G || G.over) return;
  if (modal && modal !== 'pause') return;
  stFrom = modal;
  renderStatus();
  show('status');
}
function closeStatus() {
  if (stFrom === 'pause') {
    $('#pauseStats').innerHTML = statHTML();
    $('#pauseBuild').innerHTML = buildHTML();
    show('pause');
  } else show(null);
}
const pct = v => Math.round(v * 100) + '%',
  sgn = v => (v >= 0 ? '+' : '') + v,
  fmtK = v =>
    v >= 1e6 ? (v / 1e6).toFixed(1) + 'M' : v >= 1e4 ? Math.round(v / 1e3) + 'k' : Math.round(v).toLocaleString();
function stLook() {
  const t = curTier();
  return t ? t.look : CHARS[G.cid].look;
}
/* 상태창과 기록관이 함께 쓰는 것. 목록의 단추(data-k)를 누르면 그 글(data-d)만 켜진다. 다시 그리지 않으므로 목록을 넘겨 둔 자리가 그대로다 */
function viewPick(body, k) {
  for (const b of body.querySelectorAll('[data-k]')) b.setAttribute('aria-pressed', b.dataset.k === k);
  for (const d of body.querySelectorAll('[data-d]')) d.classList.toggle('on', d.dataset.d === k);
}
const viewText = (L, k) =>
  `<div class="vds">${L.map(o => `<div class="vd${o.k === k ? ' on' : ''}" data-d="${o.k}">${psTie(o.d)}</div>`).join('')}</div>`;
/* 자세한 글의 머리: 그림 · 이름과 곁말 · 오른쪽의 값, 그 아래에 꼬리표 */
const viewHead = (ic, n, sub, tags, right) =>
  `<div class="vh${ic ? ' pic' : ''}">${ic ? `<span class="ic">${ic}</span>` : ''}<div><b>${hyBr(n)}</b>${sub ? ` <small>${sub}</small>` : ''}</div>${right || ''}${tags ? `<p class="tgs">${tags}</p>` : ''}</div>`;
/* 이름 … 값 한 줄. k: x 숫자(도트 글꼴) · w 두 칸을 다 쓰는 긴 줄 */
const viewRow = (a, v, k = '') => `<div class="${k}"><span>${a}</span><strong>${v}</strong></div>`;
/* 이번 출정에서 준 피해: s 모두 가운데의 비중 · h 자세한 글의 오른쪽에 적을 값 */
function stDmg(id) {
  const D = G.rs.dmg || {},
    v = D[id] || 0,
    s = v / (Object.values(D).reduce((a, b) => a + b, 0) || 1);
  return {
    s,
    h: v
      ? _t('<div class="vdm"><strong>{p}</strong>{p2}% · 분당 {p3}</div>', {
          p: fmtK(v),
          p2: Math.round(s * 100),
          p3: Math.round(v / Math.max(0.25, totalTime() / 60)).toLocaleString()
        })
      : ''
  };
}
function stWeapon(w) {
  const d = WD[w.id],
    cls = d.type === 'c',
    max = d.max || 5,
    m = stDmg(w.id),
    tags = [],
    more = [];
  if (cls) tags.push(_t('<span class="tg">직업 기술</span>'));
  else if (d.job) tags.push(_t('<span class="tg">{name} 전용</span>', {name: CHARS[d.job].name}));
  if (d.fuse)
    tags.push(_t('<span class="tg fu">합공 · {p}</span>', {p: (w.kids || []).map(k => WD[k.id].evoName).join(' + ')}));
  else if (w.evo && !w.ev2) tags.push(_t('<span class="tg ev">진화</span>'));
  if (w.awk) tags.push(_t('<span class="tg aw">각성 · {n}</span>', {n: AWK[w.awk].n}));
  if (w.tm) tags.push(_t('<span class="tg tm">{g} 담금질 · {n}</span>', {g: TEMPER[w.tm].g, n: TEMPER[w.tm].n}));
  if (w.evo && w.ev2) tags.push(_t('<span class="tg ev">진화 Lv {a}/{m}</span>', {a: w.ev2, m: EV2_MAX}));
  if (cls && w.lv >= max) tags.push(_t('<span class="tg">숙련 {a}/{m}</span>', {a: w.mas || 0, m: MAS_MAX}));
  if (w.lb) tags.push(_t('<span class="tg ev">한계 돌파 +{lb}</span>', {lb: w.lb}));
  for (const k of w.seals || []) tags.push(`<span class="tg fu">${SEALS[k].g} ${SEALS[k].n}</span>`);
  if (!d.fuse && !w.evo && w.lv < max && d.desc[w.lv])
    more.push(_t('<p class="nt"><b>다음 레벨</b> {p}</p>', {p: upTxt(d.desc[w.lv])}));
  if (!cls && !w.evo && !d.fuse && d.evo && PD[d.evo])
    more.push(
      _t('<p class="nt"><b>진화</b> {name} {p} · 최대 레벨 {p2} · 보물 상자</p>', {
        name: PD[d.evo].name,
        p: G.passives[d.evo] ? '✓' : _t('필요'),
        p2: w.lv >= max ? '✓' : `${w.lv}/${max}`
      })
    );
  const n = d.fuse ? d.name : wName(w),
    ic = cls ? iconHTML(w.id) : `<img src="${wIcon(w)}" alt="">`;
  return {
    k: w.id,
    c: cls ? 't-cls' : w.evo || d.fuse ? 't-evo' : '',
    ic,
    n,
    // 싸움 화면의 무기 칸과 같은 표시: ★ 진화 · ⊕ 합공(뒤의 수는 진화 성장) · 「5·2」 숙련 · 「+1」 한계 돌파
    v: `${d.fuse ? '⊕' + (w.ev2 || '') : w.evo ? '★' + (w.ev2 || '') : 'Lv' + w.lv + (w.mas ? '·' + w.mas : '')}${w.lb ? '+' + w.lb : ''}`,
    s: m.s,
    d:
      viewHead(ic, n, d.fuse ? '' : `Lv\u00a0${w.lv}/${max}`, tags.join(''), m.h) +
      `<p>${d.fuse ? d.fuse.d : w.evo ? d.evoDesc : d.desc[0]}</p>` +
      more.join('')
  };
}
/* 가진 것의 목록. k 이름표 · g 묶음(유물 · 축복 탭) · c 테의 색 · ic 그림 · n 이름 · v 짧은 값 · s 피해 비중 · d 자세한 글 */
function stItems(tab) {
  const L = [],
    seal = (g, bg) => `<span class="seal" style="background:${bg}">${g}</span>`;
  if (tab === 'w') {
    for (const t of ['w', 'c']) for (const w of G.weapons) if (WD[w.id].type === t) L.push(stWeapon(w));
    const add = (k, src, ic, n, v, sub, body) => {
      const m = src ? stDmg(src) : {s: 0, h: ''};
      L.push({k, c: '', ic, n, v, s: m.s, d: viewHead(ic, n, sub, '', m.h) + body});
    };
    const ul = G.ult || G.psUlt; // v0.51 비전: 깨치기 전에 60초마다 쓰는 궁극 오의(설명은 비전의 글에)
    if (ul) {
      const u = ULT[G.cid],
        p = Math.max(0, Math.ceil(ul.t));
      add(
        'ult',
        'ult',
        seal(u.g, '#7a2018'),
        u.n,
        _t('{p}초', {p}),
        G.ult ? _t('궁극 오의') : _t('궁극 오의 · 비전'),
        (G.ult ? `<p>${u.d}</p>` : '') + _t('<p class="nt">다음 펼침까지 {p}초</p>', {p})
      );
    }
    for (const k of ['a', 'b', 'c'])
      if (G.ps && G.ps[k])
        add(
          'ps:' + k,
          null,
          seal('◆', '#8a6a2a'),
          PS[G.cid][k].n,
          `${G.ps[k]}/${psMax(k)}`,
          _t('개인 수련 {l}/{m}', {l: G.ps[k], m: psMax(k)}),
          `<p>${psText(G.cid, k, G.ps[k])}</p>`
        );
    const c = CALL[callGod()],
      gauge = Math.floor(G.call);
    add(
      'call',
      'call',
      starHTML(callGod()),
      c.n,
      `${gauge}/100`,
      _t('성좌의 부름 · 게이지 {p}/100', {p: gauge}),
      `<p>${c.d}</p>`
    );
    if (G.pet) {
      const pt = G.pet,
        sk = ['a', 'h', 'u'].map(k => petSkill(pt, k)).filter(Boolean);
      add(
        'pet:' + pt.type,
        'pet:' + pt.type,
        `<img src="${big(PET_FORM[pt.type][petStage(pt.lv)][0].n, 2)}" alt="">`,
        PETS[pt.type].n,
        'Lv' + pt.lv,
        _t('펫 Lv {lv}/10', {lv: pt.lv}),
        sk.map(x => `<p class="nt"><b>${x.n}</b> ${x.d}</p>`).join('') || `<p>${_t('아직 익힌 기술이 없다.')}</p>`
      );
    }
    return L;
  }
  const add = (g, k, ic, n, v, sub, body, tags) =>
    L.push({g, k, c: '', ic, n, v, s: 0, d: viewHead(ic, n, sub, tags) + (body ? `<p>${body}</p>` : '')});
  for (const id of Object.keys(G.passives)) {
    const d = PD[id],
      l = G.passives[id],
      ev = Object.keys(WD).filter(k => WD[k].evo === id);
    add(
      0,
      id,
      `<img src="${ICON[id]}" alt="">`,
      d.name,
      l,
      `Lv\u00a0${l}/${d.max}`,
      _t('{d} <small>(레벨마다)</small>', {d: d.desc}),
      (d.job ? _t('<span class="tg">{name} 전용</span>', {name: CHARS[d.job].name}) : '') +
        (ev.length ? _t('<span class="tg ev">진화 짝 · {p}</span>', {p: ev.map(k => WD[k].name).join(', ')}) : '')
    );
  }
  for (const id of Object.keys(G.bless))
    add(
      1,
      '@' + id,
      iconHTML(id),
      BLESS[id].n,
      G.bless[id],
      _t('축복 {p}/3단계', {p: G.bless[id]}),
      _t('{d} <small>(단계마다)</small>', {d: BLESS[id].d})
    );
  for (const id of Object.keys(G.duo || {}))
    add(
      1,
      'duo:' + id,
      `<span class="seal two" style="background:#3a1a4a">${duoG(id)}</span>`,
      DUO[id].n,
      '',
      _t('쌍성의 가호'),
      DUO[id].d
    );
  const K = G.ks ? KS[G.ks] : null;
  if (K) add(2, 'ks', seal(NPCS[K.npc].g, NPCS[K.npc].col), K.n, '', _t('기념품 · {n}', {n: NPCS[K.npc].n}), K.d);
  for (const c of G.cards)
    add(2, 'card:' + c, seal(CARDS[c].n[0], '#2a2228'), CARDS[c].n, '', _t('타로 카드'), CARDS[c].d);
  for (const h of G.hyung || [])
    add(2, 'hy:' + h, seal(HYUNG[h].n[0], '#5a1a22'), HYUNG[h].n, '', _t('불길한 카드'), HYUNG[h].d);
  if (G.dkC)
    add(
      2,
      'dk',
      seal('☘', '#2a6a6a'),
      DKC[G.dkC].n,
      '',
      _t('요정의 짐'),
      _t('{d}. 이 막을 평정하면 풀리고 요정의 보물을 받는다.', {d: DKC[G.dkC].d})
    );
  if (G.sky && G.sky.t > 0)
    add(
      2,
      'sky',
      seal(SKY[G.sky.k].n[0], '#2a2228;color:' + SKY[G.sky.k].col),
      SKY[G.sky.k].n,
      '',
      G.sky.n,
      _t('{p}초 남음', {p: Math.ceil(G.sky.t)})
    );
  if (G.q) {
    const p = G.q.done ? _t('완료') : `${questProg()} / ${G.q.need}`;
    add(
      2,
      'q',
      seal('✉', '#2f6b5a'),
      QUESTS[G.q.id].n,
      G.q.done ? '✓' : `${questProg()}/${G.q.need}`,
      _t('막 의뢰'),
      p
    );
  }
  add(
    2,
    'combo',
    seal('×', '#9a6a10'),
    _t('연격 {n}', {n: G.cb.n}),
    '',
    _t('최대 {p}', {p: G.rs.comboMax || 0}),
    cbTier()
      ? _t('이동 +{p}% · 경험치 +{p2}%', {p: cbTier() * 5, p2: cbTier() * 10})
      : _t('{p}연격부터 이동·경험치가 오른다.', {p: CB_TIERS[0]})
  );
  return L;
}
function stPick(k) {
  stSel[stTab] = k;
  viewPick($('#stBody'), k);
}
/* 능력치 탭: 스무 값과 이번 출정, 걸어온 길 */
function stStats() {
  const P = G.P,
    x = 'x',
    st = [
      [_t('최대 체력'), Math.round(P.maxHp)],
      [_t('공격력'), pct(P.might)],
      [_t('치명타'), pct(P.crit)],
      [_t('치명 피해'), pct(P.critDmg)],
      [_t('범위'), pct(P.area)],
      [_t('재사용 대기'), pct(P.cd)],
      [_t('투사체 수'), sgn(P.amount)],
      [_t('지속시간'), pct(P.dur)],
      [_t('투사체 속도'), pct(P.pspd)],
      [_t('이동 속도'), pct(P.spd)],
      [_t('줍는 범위'), Math.round(P.magnet)],
      [_t('방어'), P.armor],
      [_t('초당 회복'), +P.regen.toFixed(2)],
      [_t('회복량'), pct(P.healM)],
      [_t('경험치'), pct(P.xpGain)],
      [_t('받는 피해 감소'), pct(P.dmgRed)],
      [_t('빵 회복'), pct(P.tteokM)],
      [_t('드롭'), pct(P.drop)],
      [_t('부활'), P.revive],
      [_t('피격 무적 추가'), +P.iframeB.toFixed(2) + _t('초')]
    ],
    run = [
      [_t('막'), stageLabel(), ''],
      [_t('버틴 시간'), fmtT(totalTime())],
      [_t('처치'), G.kills.toLocaleString()],
      [_t('실링'), G.coins],
      [_t('난이도'), DIFFS[G.diff].n, ''],
      [_t('불운'), G.curse],
      [_t('섞기 · 물리기 · 봉인'), `${G.rr}·${G.sk}·${G.bn}`],
      [_t('담금질'), G.rs.temper || 0],
      [_t('인장'), G.rs.seals || 0],
      [_t('스침'), G.rs.graze || 0]
    ];
  if (P.tier)
    run.push([
      _t('걸어온 길'),
      CHARS[G.cid].branches[P.branch].tiers
        .slice(0, P.tier)
        .map(t => hyBr(t.name))
        .join(' → '),
      'w'
    ]);
  return [
    [_t('능력치'), st],
    [_t('이번 출정'), run]
  ]
    .map(
      ([n, R]) =>
        `<div class="vd on"><h4>${n}</h4><div class="nv">${R.map(([a, v, k]) => viewRow(a, v, k == null ? x : k)).join('')}</div></div>`
    )
    .join('');
}
function renderStatus() {
  const P = G.P,
    C = CHARS[G.cid],
    body = $('#stBody');
  if (stTab === 'a' && !G.ap) stTab = 'w'; // v22.2 견습 탭은 견습이 있는 판에만
  $('#tabStA').hidden = !G.ap;
  for (const [k, id] of [
    ['w', 'tabStW'],
    ['p', 'tabStP'],
    ['s', 'tabStS'],
    ['a', 'tabStA']
  ])
    $('#' + id).setAttribute('aria-selected', stTab === k);
  const bar = (v, m) => `<i><u style="width:${Math.max(0, Math.min(100, (v / m) * 100))}%"></u></i>`;
  $('#stHead').innerHTML =
    `<span class="pic"><img src="${big(charSpr(stLook()).n, 6)}" alt=""></span><h2>${hyBr(className())}</h2><em>LV ${P.lvl}</em>` +
    `<p>${C.name}${P.tier ? _t(' · {name} · {p} 전직', {name: C.branches[P.branch].name, p: TIER_NAME[P.tier]}) : ' · ' + _t('전직 전')}</p>` +
    `<div class="bars"><span>${_t('체력')} ${Math.ceil(P.hp)}/${Math.round(P.maxHp)}</span>${bar(P.hp, P.maxHp)}<span>${_t('경험')} ${Math.floor(P.xp)}/${P.next}</span>${bar(P.xp, P.next)}</div>`;
  body.className = 'vw st-' + stTab;
  if (stTab === 's') body.innerHTML = stStats();
  else {
    const L = stItems(stTab),
      at = (stSel[stTab] = L.some(o => o.k === stSel[stTab]) ? stSel[stTab] : L[0].k),
      hit = o => `data-k="${o.k}" aria-pressed="${o.k === at}"`;
    let h;
    if (stTab === 'w') {
      const n = t => G.weapons.filter(w => WD[w.id].type === t).length;
      // 막대는 가장 센 것을 가득으로(비중의 숫자는 옆에 적는다): 열여섯 가지로 나뉘면 모두 짧아 견주기 어렵다
      const top = Math.max(...L.map(o => o.s)) || 1;
      h =
        `<p class="cap">${_t('무기 <b>{a}/{b}</b> · 직업 기술 <b>{c}/{d}</b> · 막대와 숫자는 피해 비중', {a: n('w'), b: W_SLOTS, c: n('c'), d: tierMax(G.cid, P.branch)})}</p>` +
        `<div class="cells">${L.map(o => `<button class="cell ${o.c}" ${hit(o)}><span class="ic">${o.ic}</span><b>${hyBr(o.n)}</b><small>${o.s ? Math.round(o.s * 100) + '%' : ''}</small><em>${o.v}</em><i><u style="width:${(o.s / top) * 100}%"></u></i></button>`).join('')}</div>` +
        (n('c') ? '' : `<p class="cap">${_t('1차 전직(Lv 10)에서 첫 기술을 얻는다.')}</p>`);
    } else
      h = [
        [_t('유물 <b>{a}/{b}</b>', {a: Object.keys(G.passives).length, b: P_SLOTS}), _t('아직 유물이 없다.')],
        [_t('별자리 축복'), _t('점성술 천막에서 빌면 축복을 받는다.')],
        [_t('기념품 · 타로 · 그 밖'), '']
      ]
        .map(([n, none], g) => {
          const M = L.filter(o => o.g === g);
          return `<h4>${n}</h4><div class="chips g${g}">${M.length ? M.map(o => `<button class="chip" ${hit(o)}><span class="ic">${o.ic}</span><b>${hyBr(o.n)}</b>${o.v === '' ? '' : `<small>${o.v}</small>`}</button>`).join('') : `<p class="cap">${none}</p>`}</div>`;
        })
        .join('');
    body.innerHTML = `<div class="vl">${h}</div>${viewText(L, at)}`;
  }
  fitWin('status');
}
