// v0.52 마지막 전직의 고유 기술 열둘: 규칙은 조선판 6차 기술의 5단계 그대로(tests/fixtures/final_rules.json), 이름과 그림만 새것. 숫자를 바꾼 것은 CHANGED에 적는다
{
const fails = [];
const ok = (c, m) => {
  if (!c) fails.push(m);
};
// @include tests/lib/final_norm.js
// @include tests/lib/tier6_helpers.js
const FXT = JSON.parse(require('fs').readFileSync('tests/fixtures/final_rules.json', 'utf8'));
const NAMES = {stormcage: '번개 새장', informers: '밀정', carbolic: '석탄산 분무', arsenicmirror: '비소 거울', skycoin: '공중의 은화', posse: '추격대', sinkhole: '꺼지는 땅', vigildogs: '보비의 밤샘', skybelow: '하늘과 지하', photogun: '사진 총', tightrope: '나이아가라 외줄', knifetide: '칼의 물결'};
const IDS = Object.keys(NAMES);
// 조선판과 다르게 두기로 한 숫자(사용자 승인). 이 글자만 바꿔 견주므로, 다른 곳이 달라지면 여전히 잡힌다
// v0.53 칼의 물결 5단계 피해 4배 · 공중의 은화 5단계 피해 15% 낮춤
const CHANGED = {knifetide: ['94,94,108,140]', '94,94,108,560]'], skycoin: ['120,120,150,150,195]', '120,120,150,150,165]']};
const early = () => curStg().early[0];
const mob = (dx, dy, hp = 1e6) => {
  const e = spawnEnemy(early(), G.P.x + dx, G.P.y + dy);
  e.spd = 0;
  e.hp = e.maxHp = hp;
  return e;
};
const tick = (n, each) => {
  for (let i = 0; i < n; i++) {
    G.queue.length = 0;
    G.P.xp = 0;
    if (each) each(i);
    update(1 / 60);
  }
};
// 1) 규칙이 조선판과 같음
for (const id of IDS) {
  const w = WD[id],
    f = FXT.skills[id];
  ok(!!w && !!f, '없는 기술 ' + id);
  if (!w || !f) continue;
  ok(w.name === NAMES[id], `${id} 이름 ${w.name}`);
  ok(w.type === f.type && w.max === f.max, `${id} 종류·단계`);
  ok(awkTypes(id).join() === f.awk.join(), `${id} 각성 종류 ${awkTypes(id)} / 조선판 ${f.awk}`);
  const me = ffNorm(w.upd),
    want = CHANGED[id] ? f.upd.replace(...CHANGED[id]) : f.upd;
  if (CHANGED[id]) ok(want !== f.upd, `${id} 바꾸기로 한 숫자가 견본에 없음`);
  let i = 0;
  while (i < me.length && me[i] === want[i]) i++;
  ok(me === want, `${id} 동작 코드가 정한 규칙과 다름 — 여기 「${me.slice(Math.max(0, i - 20), i + 40)}」 / 규칙 「${want.slice(Math.max(0, i - 20), i + 40)}」`);
  ok(Array.isArray(w.desc) && w.desc.length === 1 && w.desc[0].length > 20, `${id} 설명은 완성된 기술 한 줄`);
  ok(!PD[id] && !BLESS[id] && !EN[id], `${id} 이름표가 유물·가호·괴물과 겹침`);
}
if (IDS.every(id => WD[id])) {
  // 2) 하나씩 돌리면 피해가 있고 오류가 없음 · 각성과 한계 돌파가 효과 있음
  const run3 = (id, opt = {}) => {
    const SD = id === 'skybelow' ? [1, 2, 3, 4, 5, 6, 7, 8] : [5, 6];
    let d = 0,
      err = null;
    for (const sd of SD) {
      const r = skillRun(id, 5, 14, {seed: sd, ...opt});
      d += r.dmg / SD.length;
      err = err || r.err;
    }
    return {dmg: d, err};
  };
  for (const id of IDS) {
    const base = run3(id);
    ok(!base.err && base.dmg > 0, `${NAMES[id]}: 피해 ${Math.round(base.dmg)} ${base.err || ''}`);
    for (const t of awkTypes(id)) {
      const r = run3(id, {w: {awk: t}});
      ok(!r.err && Math.abs(r.dmg - base.dmg) > base.dmg * 0.02, `${NAMES[id]} 각성 ${t}: ${Math.round(base.dmg)} → ${Math.round(r.dmg)} ${r.err || ''}`);
    }
    const lb = run3(id, {w: {lb: 5}});
    ok(!lb.err && lb.dmg > base.dmg * 1.02, `${NAMES[id]} 한계 돌파 +5: ${Math.round(base.dmg)} → ${Math.round(lb.dmg)}`);
  }
  // 3) 보스는 묶이거나 끌려오거나 밀리지 않는다
  const bossScene = id => {
    const pos = sk => {
      const ai = bossAI;
      let lastFrz = 0;
      bossAI = () => {};
      try {
        const r = skillRun(id, 5, 5, {
          none: !sk,
          seed: 9,
          setup: () => {
            spawnBoss(curStg().boss, false);
            const e = G.boss;
            e.x = G.P.x + 40;
            e.y = G.P.y;
            e.hp = e.maxHp = 1e9;
            e.spd = 0;
            for (let i = 0; i < 6; i++) mob(40 + 18 + (i % 2) * 4, -6 + i * 2);
          },
          each: () => {
            lastFrz = Math.max(lastFrz, G.boss ? G.boss.frz || 0 : 0);
          }
        });
        return {x: G.boss.x, y: G.boss.y, frz: lastFrz, mark: G.boss.mark || 0, hp: 1e9 - G.boss.hp, err: r.err};
      } finally {
        bossAI = ai;
      }
    };
    return [pos(true), pos(false)];
  };
  for (const id of ['stormcage', 'informers', 'sinkhole', 'tightrope']) {
    const [a, c] = bossScene(id);
    ok(!a.err && a.frz <= 0, `${NAMES[id]}: 보스는 묶이지 않음 (frz ${a.frz}) ${a.err || ''}`);
    ok(Math.hypot(a.x - c.x, a.y - c.y) < 0.5, `${NAMES[id]}: 보스 자리는 기술이 없을 때와 같음`);
    ok(a.hp > 0, `${NAMES[id]}: 보스도 다침`);
    if (id === 'informers') ok(a.mark > 0, '밀정: 보스에게 받는 피해 표식');
  }
  // 일반 괴물: 새장은 멈추고, 땅은 끌어당기고, 외줄은 밀어낸다
  {
    const S = [];
    let frz = 0;
    skillRun('stormcage', 5, 3, {setup: () => { for (let i = 0; i < 6; i++) S.push(mob(40 + i * 3, 0)); }, each: () => { frz = Math.max(frz, ...S.map(e => e.frz)); }});
    ok(frz > 0.5, '번개 새장: 일반 괴물은 멈춤 ' + frz);
  }
  {
    const S = [];
    skillRun('sinkhole', 5, 3.5, {setup: () => { for (let i = 0; i < 12; i++) { const e = mob(50 + (i % 4) * 10, ((i / 4) | 0) * 10 - 10); S.push([e, e.x, e.y]); } }});
    const n = S.filter(([e, x, y]) => Math.hypot(e.x - x, e.y - y) > 2).length;
    ok(n >= 6, '꺼지는 땅: 끌려간 괴물 ' + n + '/12');
  }
  {
    const S = [];
    skillRun('tightrope', 5, 3, {setup: () => { for (let i = 0; i < 8; i++) S.push(mob(Math.cos((i / 8) * TAU) * 30, Math.sin((i / 8) * TAU) * 30)); }});
    const d = S.reduce((a, e) => a + Math.hypot(e.x - G.P.x, e.y - G.P.y), 0) / S.length;
    ok(d > 40, '나이아가라 외줄: 밀려난 거리 ' + d.toFixed(1));
  }
  // 4) 석탄산 분무: 10초 동안 회복
  {
    const hp = sk => {
      skillRun('carbolic', 5, 0.02, {none: !sk});
      const P = G.P;
      P.maxHp = 1000;
      P.hp = 100;
      tick(600, () => { P.iframe = 9; });
      return P.hp;
    };
    const a = hp(true),
      c = hp(false);
    ok(a > c + 20, `석탄산 분무: 10초 회복 ${c.toFixed(1)} → ${a.toFixed(1)}`);
  }
  // 5) 비소 거울: 가장 튼튼한 괴물이 가장 많이 다치고, 대상이 먼저 죽어도 오류 없음
  {
    const S = [];
    skillRun('arsenicmirror', 5, 5, {setup: () => { for (const [dx, hp] of [[20, 2e4], [30, 9e4], [40, 3e4], [50, 1e4], [60, 1e4]]) S.push(mob(dx, 0, hp)); }});
    const lost = S.map(e => e.maxHp - Math.max(0, e.hp));
    // 가장 튼튼한 셋(20·30·40칸)이 대상이라 나머지 둘보다 많이 다치고, 나머지도 터질 때 다친다
    ok(Math.min(lost[0], lost[1], lost[2]) > Math.max(lost[3], lost[4]) * 1.3 && lost[3] > 0, '비소 거울: 가장 튼튼한 셋부터 · 둘레도 ' + lost.map(Math.round).join('/'));
    for (const id of ['arsenicmirror', 'informers']) {
      const r = skillRun(id, 5, 6, {setup: () => { for (let i = 0; i < 8; i++) mob(30 + i * 5, 0, 5); }});
      ok(!r.err, `${NAMES[id]}: 대상이 먼저 쓰러져도 오류 없음 ${r.err || ''}`);
    }
  }
  // 6) 공중의 은화: 실링이 없어도 30초 안에, 실링을 주우면 더 빨리. 실링을 써도 거꾸로 가지 않음
  {
    const first = each => {
      let t = null;
      skillRun('skycoin', 5, 30, {each: i => { each(i); if (t === null && G.weapons[0].pops > 0) t = i / 60; }});
      return t;
    };
    const a = first(() => {}),
      c = first(i => { if (i % 30 === 0) G.coins += 5; }),
      d = first(i => { if (i === 60) G.coins = 0; });
    ok(a !== null && a <= 30, '공중의 은화: 실링 없이 ' + a + '초에 터짐');
    ok(c !== null && c < a, '공중의 은화: 실링을 주우면 ' + c + '초');
    ok(d === a, '공중의 은화: 실링을 써도 장전은 그대로 ' + d);
    // v0.53 한 번 터질 때의 피해 165(공격력 1배·치명타 없이, 흔들림 ±10%). 9초면 한 번만 터진다
    let A;
    skillRun('skycoin', 5, 9, {
      setup: () => {
        A = mob(40, 0);
      },
      each: () => {
        G.P.crit = 0;
      }
    });
    const hit = (1e6 - A.hp) / G.P.might;
    ok(G.weapons[0].pops === 1 && hit > 165 * 0.89 && hit < 165 * 1.11, `공중의 은화: ${G.weapons[0].pops}번 터져 한 번에 ${Math.round(hit)}(165여야 함)`);
  }
  // 7) 따라다니는 이: 여덟까지
  for (const id of ['posse', 'vigildogs']) {
    for (const am of [0, 2, 4]) {
      skillRun(id, 5, 0.05);
      G.P.amount = am;
      G.spirits.length = 0;
      WD[id].upd(G.weapons[0], 0.016, G.P);
      const n = G.spirits.filter(s => s.own === id).length,
        want = Math.min(8, {posse: 5, vigildogs: 4}[id] + am);
      ok(n === want, `${NAMES[id]}: 투사체 +${am}이면 ${want} (지금 ${n})`);
    }
    const r = skillRun(id, 5, 30);
    ok(!r.err && G.spirits.filter(s => s.own === id).length <= 8, `${NAMES[id]}: 30초 뒤에도 여덟까지 ${r.err || ''}`);
  }
  // 추격대: 체력 25% 아래에서 괴물이 붙었을 때만, 15초에 한 번. 벽 속에 끼지 않음
  {
    const esc = (setup, sec = 2, hp = 20) => {
      skillRun('posse', 5, 0.05, {setup: () => {}});
      const P = G.P;
      P.maxHp = 100;
      setup(P);
      let n = 0,
        ifr = 0;
      tick(Math.round(sec * 60), () => {
        if (P._x !== undefined && Math.hypot(P.x - P._x, P.y - P._y) > 20) {
          n++;
          ifr = Math.max(ifr, P.iframe || 0);
        }
        P._x = P.x;
        P._y = P.y;
        P.hp = hp;
      });
      return {n, ifr};
    };
    const near1 = () => mob(12, 0, 1e7);
    ok(esc(() => {}).n === 0, '추격대: 둘레에 괴물이 없으면 빼지 않음');
    const r = esc(near1, 6);
    ok(r.n === 1 && r.ifr > 0.5, `추격대: 한 번만 몸을 빼고 잠깐 무적 (${r.n}번 · ${r.ifr.toFixed(2)}초)`);
    ok(esc(near1, 2, 60).n === 0, '추격대: 체력이 넉넉하면 빼지 않음');
    ok(esc(P => { near1(); G.pull = {src: near1(), spd: 0}; }).n === 0, '추격대: 보스가 끌어당기는 동안에는 빼지 않음');
    // 여러 자리에서 몸을 빼도 장애물 속이 아님
    let stuck = 0;
    for (let k = 0; k < 24; k++) {
      skillRun('posse', 5, 0.05, {seed: k + 1, setup: () => {}});
      const P = G.P;
      P.x += k * 37;
      P.y += k * 23;
      pushOut(P, 5);
      P.maxHp = 100;
      P.hp = 20;
      mob(Math.cos(k) * 12, Math.sin(k) * 12, 1e7);
      G.weapons[0].esc = 0;
      WD.posse.upd(G.weapons[0], 0.016, P);
      for (let i = -1; i <= 1; i++)
        for (let j = -1; j <= 1; j++) {
          const o = obstAt(Math.floor(P.x / OT) + i, Math.floor(P.y / OT) + j);
          if (o && Math.hypot(P.x - o.x, P.y - o.y) < o.r) stuck++;
        }
    }
    ok(stuck === 0, '추격대: 몸을 뺀 자리가 장애물 속 ' + stuck + '번');
    // 숨은 막의 벽 바로 안쪽에서 바깥으로 몸을 빼도 방 안에 남는다
    for (const k of Object.keys(HID)) {
      skillRun('posse', 5, 0.05, {setup: () => {}});
      hidStart(k, () => {});
      show(null);
      const P = G.P,
        E = HID[k];
      if (G.hid.O) G.hid.O = []; // 무너지는 성의 길은 판마다 다르다: 구멍이 마침 여기 놓이면(스무 번에 한 번쯤) 괴물은 떨어지고 나는 던져져, 몸을 뺄 일이 없다
      P.maxHp = 100;
      P.x = E.hw - 4;
      P.y = 0;
      const x0 = P.x;
      mob(-14, 0, 1e7);
      G.weapons[0].esc = 0;
      tick(2, () => { P.hp = 20; });
      ok(G.hid && G.weapons[0].esc > 10, `추격대: 숨은 막 ${k}에서도 몸을 뺌 (${G.weapons[0].esc})`);
      ok(Math.abs(P.x) <= E.hw + 1e-6 && Math.abs(P.y) <= hidHalf() + 1e-6, `추격대: 숨은 막 ${k}의 방 안에 남음 (${x0} → ${P.x.toFixed(0)} / ${E.hw})`);
    }
  }
  // 8) 하늘과 지하: 셋 다 나온다. 지하는 일반 괴물만 느려짐
  {
    const seen = new Set();
    for (let sd = 1; sd <= 30; sd++) {
      skillRun('skybelow', 5, 0.5, {seed: sd});
      seen.add(G.weapons[0].last);
    }
    ok(['sky', 'under', 'both'].every(k => seen.has(k)), '하늘과 지하: 나온 것 ' + [...seen]);
    let slow = 0;
    for (let sd = 1; sd <= 12 && !slow; sd++) {
      let e;
      skillRun('skybelow', 5, 0.5, {seed: sd, setup: () => { e = mob(30, 0); }});
      if (G.weapons[0].last !== 'sky') slow = e.slow;
    }
    ok(slow > 1, '하늘과 지하: 지하 사진은 느리게 함 ' + slow);
  }
  // 9) 사진 총: 괴물 탄을 지우고, 움직이는 탄은 앞날의 자리를 노린다. 탄이 없어도 괴물을 친다
  {
    let before = 0;
    const r = skillRun('photogun', 5, 3, {
      setup: () => { for (let i = 0; i < 6; i++) mob(60, i * 5); },
      each: i => {
        if (i !== 1) return;
        const P = G.P;
        for (let k = 0; k < 20; k++) G.ebul.push({x: P.x + 50 + (k % 5) * 3, y: P.y - 30 + ((k / 5) | 0) * 3, vx: 0, vy: 0, r: 2, dmg: 0, life: 99});
        before = G.ebul.filter(q => q.life > 0).length;
      }
    });
    const after = G.ebul.filter(q => q.life > 0).length;
    ok(!r.err && before >= 20 && after < before, `사진 총: 괴물 탄 ${before} → ${after} ${r.err || ''}`);
    skillRun('photogun', 5, 0.01, {setup: () => {}});
    const P = G.P,
      w = G.weapons[0];
    G.ebul.length = 0;
    G.warns.length = 0;
    G.ebul.push({x: P.x + 60, y: P.y, vx: 50, vy: 0, r: 2, dmg: 0, life: 99});
    w.t = 0;
    WD.photogun.upd(w, 0.016, P);
    const z = G.warns.find(q => q.friendly);
    ok(z && Math.abs(z.x - (P.x + 60 + 50 * z.t)) < 1.5, '사진 총: 움직이는 탄이 있을 자리를 노림');
  }
  // 10) 칼의 물결: 엘리트를 더 세게
  {
    let A, B;
    skillRun('knifetide', 5, 6, {
      setup: () => {
        const P = G.P;
        P.dirx = 1;
        P.diry = 0;
        P.face = 1;
        A = mob(40, -4);
        B = mob(40, 4);
        B.elite = true;
      }
    });
    const a = 1e6 - A.hp,
      c = 1e6 - B.hp;
    ok(a > 0 && c > a * 1.5, `칼의 물결: 일반 ${Math.round(a)} < 엘리트 ${Math.round(c)}`);
    // v0.53 한 번 휩쓸 때의 피해: 보통 괴물 560, 엘리트 1176(공격력 1배·치명타 없이, 흔들림 ±10%)
    skillRun('knifetide', 5, 1, {
      setup: () => {
        const P = G.P;
        P.dirx = 1;
        P.diry = 0;
        P.face = 1;
        A = mob(40, -4);
        B = mob(40, 4);
        B.elite = true;
      },
      each: () => {
        G.P.crit = 0;
      }
    });
    const m = G.P.might,
      a1 = (1e6 - A.hp) / m,
      c1 = (1e6 - B.hp) / m;
    ok(a1 > 560 * 0.89 && a1 < 560 * 1.11, `칼의 물결: 보통 괴물에게 한 번 ${Math.round(a1)}(560이어야 함)`);
    ok(c1 > 1176 * 0.89 && c1 < 1176 * 1.11, `칼의 물결: 엘리트에게 한 번 ${Math.round(c1)}(1176이어야 함)`);
  }
  // 11) 그림이 판의 난수를 쓰지 않음: 그림 함수가 아무 일도 안 해도 피해가 같다.
  //     skillRun은 게임 난수와 그림 난수를 한 줄기로 합치므로 여기서는 쓰지 않는다(실제 판처럼 씨앗을 준 새 판에서 잰다)
  if (typeof FLK === 'object') {
    const seeded = id => {
      newGame(skillCid(id), null, 0, 'normal', 'normal', 11);
      G.queue.length = 0;
      show(null);
      G.P.hp = G.P.maxHp = 1e9;
      G.weapons = [{id, lv: 5, evo: false, t: 0.2, on: false, pos: []}];
      recompute();
      for (let i = 0; i < 24; i++) mob(Math.cos(i * 2.4) * (24 + i * 3), Math.sin(i * 2.4) * (24 + i * 3));
      tick(720);
      return (G.rs.dmg && G.rs.dmg[id]) || 0;
    };
    const keep = {...FLK};
    for (const id of IDS) {
      const a = seeded(id);
      for (const k in FLK) FLK[k] = () => {};
      const c = seeded(id);
      Object.assign(FLK, keep);
      ok(a > 0 && Math.abs(a - c) < 1e-6, `${NAMES[id]}: 그림을 끄면 피해가 달라짐 ${a} / ${c}`);
    }
  } else ok(false, 'FLK(기술 그림) 없음');
}
if (fails.length) {
  console.log('FAIL final_skills (' + fails.length + ')\n  ' + fails.slice(0, 40).join('\n  '));
  process.exitCode = 1;
} else console.log('PASS final_skills');
}
