/* ======================= v0.78 뒤집힌 저택의 보스: 보이지 않는 오를라 =======================
   설계: docs/superpowers/specs/2026-12-28-side-acts-design.md · 출처: 기 드 모파상 「오를라」(1887)
   보이지 않는 채(hidden · inv)로 따라온다. 가까우면 내 촛불이 파랗게, 오를라의 반대쪽으로 눕는다. 거울 앞에서만 윤곽이 드러나고 그때만 맞는다.
   몰아내면 못 찾은 열쇠 하나를 떨어뜨리고 사라질 뿐, 이기는 법은 그대로 열쇠 셋과 문이다(fell이 true를 돌려주면 방이 이어진다). */
const HL = {
  from: 3, // 이 초에 온다
  see: 52, // 거울 앞 이만큼에서 드러난다
  near: 90, // 이만큼부터 촛불이 푸르러진다
  touch: 0.1,
  back: 3,
  sec: 10,
  cap: 0.12, // 드러난 채로 8초 남짓이면 몰아낸다
  cd: 2.6,
  cd2: 2,
  wave: 0.55,
  mobs: 1.5
};
/* 거울 셋: 서로, 열쇠 · 문 · 가구와 떨어뜨린다 */
function horlaMirrors(h) {
  const E = HID.house,
    far = (o, l, d) => l.every(q => Math.hypot(o.x - q.x, o.y - q.y) >= d);
  h.M = [];
  for (let d = 150; h.M.length < 3; d -= 10)
    for (let i = 0; i < 90 && h.M.length < 3; i++) {
      const o = {x: rnd(-E.hw + 36, E.hw - 36), y: rnd(-E.hh + 74, E.hh - 30)};
      if (far(o, h.M, Math.max(110, d)) && far(o, [...h.K, h.door], 60) && far(o, h.F, d > 100 ? 40 : 24) && far(o, [{x: 0, y: 0}], 70)) h.M.push(o);
    }
  h.cold = h.lean = 0;
  HLA.look(); // 유리 그림을 미리: 처음 드러나는 순간에 만들면 그 장면이 멈칫한다
}
const horlaLit = (h, e) => h.M.some(m => Math.hypot(e.x - m.x, e.y - m.y - 12) < HL.see);
function horlaStep(h, dt) {
  const P = G.P;
  if (!h.boss && !h.gone && h.t >= HL.from) {
    // 나에게서 먼 구석에서 온다
    const E = HID.house,
      a = [[-1, -1], [1, -1], [-1, 1], [1, 1]].map(([i, j]) => ({x: i * (E.hw - 40), y: j * (E.hh - 40)})).sort((q, w) => Math.hypot(w.x - P.x, w.y - P.y) - Math.hypot(q.x - P.x, q.y - P.y))[0],
      d = Math.hypot(a.x - P.x, a.y - P.y),
      k = Math.min(1, 210 / d);
    h.boss = sideSpawn('horla', P.x + (a.x - P.x) * k, P.y + (a.y - P.y) * k, HL.sec, {cap: HL.cap, cd: 2.2, turn: 1, at: 0, pose: 0, bk: 0, hidden: true, inv: true, soft: 1});
    toastBig(EN.horla.n, _t('거울 앞에서만 맞는다'), 2.2);
  }
  const e = h.boss,
    d = e ? Math.hypot(e.x - P.x, e.y - P.y) : 999,
    c = clamp((HL.near - d) / (HL.near - 20), 0, 1),
    k = Math.min(1, dt * 8);
  h.cold += (c - h.cold) * k;
  h.lean += ((e ? clamp((P.x - e.x) / Math.max(d, 8), -1, 1) * c : 0) - h.lean) * k;
  // 던져진 가구는 날아간 자리에 떨어진다
  for (const o of h.F)
    if (o.v) {
      o.x = clamp(o.x + o.v[0] * dt, -HID.house.hw + 20, HID.house.hw - 20);
      o.y = clamp(o.y + o.v[1] * dt, -HID.house.hh + 30, HID.house.hh - 10);
      if ((o.v[2] -= dt) <= 0) o.v = null;
    }
}
/* 나를 지나는 줄 하나. 앞의 줄과 직각으로 만나지 않게 고른다 */
const horlaTurn = (a, b0) => (b0 === null || Math.abs(Math.cos(a - b0)) > 0.4 ? a : b0 + (Math.sin(a - b0) > 0 ? 1.05 : -1.05));
const HL_ACT = [
  // 던진 가구: 가까운 가구 하나가 내 쪽으로 날아온다. 던질 것이 없으면 책장
  (h, e) => {
    const L = [];
    let last = null;
    for (let k = 0; k <= sideN(); k++)
      L.push([k * HL.wave, () => {
        const P = G.P,
          q = h.F.filter(o => !o.v && !o.w && Math.hypot(o.x - P.x, o.y - P.y) > 44)
            .map(o => [o, Math.atan2(P.y - o.y, P.x - o.x), Math.hypot(o.x - P.x, o.y - P.y)])
            .filter(z => last === null || Math.abs(Math.cos(z[1] - last)) > 0.4)
            .sort((a, c) => a[2] - c[2])[0];
        if (!q || q[2] > 150) return horlaPage(e, (last = horlaTurn(rand() * TAU, last)), k);
        const [o, a] = q;
        last = a;
        o.w = 1; // 들썩인다
        warn({kind: 'line', x: o.x, y: o.y - 6, a, len: 200, w: 22, t: 0.8, dmg: bdmg(), col: '#c8a86a', flat: 1, sb: e, nm: k ? 1 : 0, on2: () => ((o.w = 0), (o.v = [Math.cos(a) * 420, Math.sin(a) * 420, 0.44]), sfx('x_chair', o.x))});
      }]);
    sideAct(e, sideN() * HL.wave + 0.8, L);
  },
  // 넘어가는 책장: 보이지 않는 손이 넘기는 종이가 나를 지나는 줄을 따라 쏟아진다
  (h, e) => {
    const L = [];
    let last = null;
    for (let k = 0; k <= sideN(); k++) L.push([k * HL.wave, () => horlaPage(e, (last = horlaTurn(k ? rand() * TAU : angTo(e, G.P), last)), k)]);
    sideAct(e, sideN() * HL.wave + 0.8, L);
  },
  // 깨진 물병: 거울에 드러났을 때만. 유리 조각이 둥글게
  (h, e) => {
    const n = [7, 9, 11][sideN()],
      a0 = rand() * TAU,
      L = [[0, () => warn({x: e.x, y: e.y - 24, r: 22, t: 0.75, dmg: 0, col: '#a8e0f4', sb: e})]];
    for (let k = 0; k <= sideN(); k++)
      L.push([0.75 + k * HL.wave, () => {
        sfx('x_glass', e.x);
        for (let i = 0; i < n; i++) ebul(e.x, e.y - 22, a0 + ((i + k / 2) / n) * TAU, 58, {hl: 1});
      }]);
    sideAct(e, 0.8 + sideN() * HL.wave, L);
  }
];
function horlaPage(e, a, k) {
  const P = G.P,
    h = G.hid;
  warn({kind: 'line', x: P.x - Math.cos(a) * 120, y: P.y - Math.sin(a) * 120, a, len: 240, w: 18, t: 0.8, dmg: bdmg(), col: '#e8e0cc', flat: 1, sb: e, nm: k ? 1 : 0, on2: w => (((h.pg = (h.pg || []).filter(q => G.time - q.t0 < 0.6)).push({x: w.x, y: w.y, a, t0: G.time})), sfx('x_page', P.x))});
}
function horlaFoe(h, e, dt) {
  const P = G.P,
    d = Math.hypot(P.x - e.x, P.y - e.y),
    lit = horlaLit(h, e);
  if (lit === e.hidden) {
    e.hidden = e.inv = !lit;
    particle(e.x, e.y - 24, '#c8f0ff', 14, 50, 0.5);
    if (lit) sfx('x_glass', e.x);
  }
  if (e.bk > 0) e.bk -= dt;
  // 닿으면 숨을 마시듯 체력을 마시고 물러난다
  else if (d < 14 && P.iframe <= 0) {
    hidHurt(HL.touch);
    particle(P.x, P.y - 10, '#8fd0ff', 18, 60, 0.6);
    e.bk = HL.back;
    if (h.done || h.out) return [0, 0];
  }
  if (sideActing(e, dt)) return [0, 0];
  e.cd -= dt;
  if (e.cd <= 0 && d < 170) {
    e.cd = (e.hp < e.maxHp / 2 ? HL.cd2 : HL.cd) * G.mods.bossCd;
    e.turn = (e.turn + 1) % (lit ? 3 : 2);
    HL_ACT[e.turn](h, e);
    if (lit) sfxBoss(e, 'act');
    return [0, 0];
  }
  const a = angTo(e, P);
  if (e.bk > 0) return d < 130 ? [-Math.cos(a) * 58, -Math.sin(a) * 58] : [0, 0];
  return d > 6 ? [Math.cos(a) * e.spd, Math.sin(a) * e.spd] : [0, 0];
}
/* 몰아냈다: 못 찾은 열쇠 가운데 가장 먼 것을 떨어뜨리고 창으로 사라진다. 방은 이어진다.
   그 뒤로는 남은 열쇠와 문의 자리가 화살표로 보인다(09e의 hidHouseEdge가 h.gone을 본다). 열쇠가 이미 내 곁에 있으면 옮기지 않는다 */
function horlaFell(h, e) {
  const P = G.P,
    E = HID.house,
    k = h.K.filter(q => !q.got).sort((a, c) => Math.hypot(c.x - P.x, c.y - P.y) - Math.hypot(a.x - P.x, a.y - P.y))[0];
  sideCut(e); // 예고하던 공격 · 날아가던 조각 · 들썩이던 가구까지
  G.ebul = G.ebul.filter(q => !q.hl);
  for (const o of h.F) o.w = 0;
  particle(e.x, e.y - 24, '#c8f0ff', 40, 120, 0.9);
  sfx('x_glass', e.x);
  const drop = k && Math.hypot(k.x - P.x, k.y - P.y) > Math.hypot(e.x - P.x, e.y - P.y);
  if (drop) {
    k.x = clamp(e.x, -E.hw + 16, E.hw - 16);
    k.y = clamp(e.y, -E.hh + 30, E.hh - 10);
  }
  toastBig(_t('오를라가 달아났다'), drop ? _t('열쇠를 떨어뜨렸다') : k ? _t('열쇠의 자리가 보인다') : _t('문으로 나가라'), 2);
  h.gone = true;
  return true;
}
/* ── 그림 ── */
const HLA = (() => {
  const A = '#ffffff',
    man = j => {
      const c = new P2X(84, 108, 0.72, 6);
      c.e(33, 4, 50, 30, A).l(41, 26, 40, 40, A, 7); // 머리와 긴 목
      c.p([[26, 38], [54, 36], [55, 52], [49, 68], [52, 92], [58, 106], [47, 98], [42, 108], [36, 97], [26, 106], [31, 88], [31, 66], [25, 52]], A);
      c.l(28, 42, 15, 58 + j, A, 7).l(15, 58 + j, 17, 76 + j, A, 5);
      for (const [x, y] of [[8, 92], [13, 96], [18, 96], [23, 91]]) c.l(17, 75 + j, x, y + j, A, 1.8);
      c.l(52, 41, 68, 48 - j, A, 7).l(68, 48 - j, 73, 32 - j, A, 5);
      for (const [x, y] of [[63, 18], [69, 12], [76, 12], [82, 19]]) c.l(73, 33 - j, x, y - j, A, 1.8);
      return c.c.spr('#ffffff');
    };
  const mirror = (() => {
    const c = new P2X(46, 76, 0.8, 6);
    c.r(6, 66, 34, 5, '#5a3a24').r(9, 62, 5, 8, '#8a5a34').r(32, 62, 5, 8, '#8a5a34').e(5, 0, 41, 66, '#c89838').e(6, 1, 38, 64, '#f0d070').e(8, 4, 38, 62, '#6a4a20').e(9.6, 5.6, 36.4, 60.4, '#8fb4c6').p([[14, 16], [26, 8], [32, 14], [14, 40]], '#c6e2ec').p([[16, 48], [33, 24], [34, 32], [20, 55]], '#aecfdc').e(19, -5, 27, 4, '#f0d070');
    return c.c.spr('#0c0810');
  })();
  /* 유리처럼 비치는 몸: 윤곽만 밝고 속은 비친다. 처음 볼 때 한 번 만든다 */
  const glass = (s, solid) => {
    const w = s.n.width,
      h = s.n.height,
      q0 = s.n.getContext('2d').getImageData(0, 0, w, h);
    if (!q0 || !q0.data) return {...s}; // 화면 없는 시험 틀
    const d = q0.data,
      m = (x, y) => x >= 0 && y >= 0 && x < w && y < h && d[(y * w + x) * 4 + 3] > 40,
      n = vfxCanvas(w, h, x => {
        for (let j = 0; j < h; j++)
          for (let i = 0; i < w; i++) {
            if (!m(i, j)) continue;
            const e = !m(i - 1, j) || !m(i, j - 1),
              o = !m(i + 1, j) || !m(i, j + 1),
              q = !m(i - 2, j) || !m(i, j - 2) || !m(i + 2, j) || !m(i, j + 2),
              v = Math.sin(i * 0.55 + j * 0.21) + Math.sin(j * 0.33 - i * 0.17) > 1.25;
            x.globalAlpha = (e ? 1 : o ? 0.9 : q ? 0.6 : v ? 0.5 : solid || 0.27) * clamp((h - j) / (h * 0.36), 0, 1);
            x.fillStyle = e ? '#f2fcff' : o ? '#8fd0ec' : q ? '#a8e0f4' : '#9fd2ea';
            x.fillRect(i, j, 1, 1);
          }
      }),
      f = vfxCanvas(w, h, x => {
        x.translate(w, 0);
        x.scale(-1, 1);
        x.drawImage(n, 0, 0);
      });
    return {...s, n, f};
  };
  const O = {man: [man(0), man(3), man(0)], mirror};
  O.look = () => O.g || (O.g = O.man.map(s => glass(s)));
  O.card = () => O.c || (O.c = glass(O.man[0], 0.3));
  return O;
})();
sideDef(
  'horla',
  {
    n: '보이지 않는 오를라',
    st: 5,
    A: '#a8e0f4',
    B: '#4a90ff',
    spd: 44,
    r: 10,
    d: '밤마다 머리맡의 물을 마시고 책장을 넘긴다. 거울에 비쳐야 할 내 모습을 가리고 선 것이 그것이다.',
    src: '기 드 모파상 「오를라」(1887)',
    sk: [
      {n: '던진 가구', d: '들썩이는 가구의 줄을 벗어난다'},
      {n: '넘어가는 책장', d: '종이가 쏟아질 줄을 벗어난다'},
      {n: '깨진 물병', d: '유리 조각 사이로 빠진다'}
    ]
  },
  HLA.man
);
BIG.horla.of = HLA.look;
BIG.horla.card = HLA.card;
Object.assign(HID.house, {
  boss: 'horla',
  foe: horlaFoe,
  fell: horlaFell,
  hud: h => (h.found === 3 ? _t('문으로 나가라') : h.gone ? _t('열쇠를 찾아라 · {p} / 3', {p: h.found}) : _t('거울 앞으로 꾀어라 · 열쇠 {p} / 3', {p: h.found}))
});
/* 거울과 쏟아지는 종이(게임 좌표) */
function horlaDraw(h) {
  const e = h.boss && !h.boss.hidden ? h.boss : null;
  for (const m of h.M) {
    shadow(m.x, m.y, 12);
    drawSpr(HLA.mirror, m.x, m.y + 2, false, false, 1);
    if (e && Math.hypot(e.x - m.x, e.y - m.y - 12) < HL.see) hidGlow((m.x + e.x) / 2, (m.y + e.y) / 2 - 26, 64, '190,230,255', 0.42); // 거울이 되비춘 빛에 윤곽이 드러난다
  }
  for (const q of h.pg || []) {
    const k = (G.time - q.t0) / 0.6;
    if (k >= 1) continue;
    for (let i = 0; i < 14; i++) {
      const u = 240 * ((hash(i, 7) * 0.7 + k * 0.6) % 1),
        v = (hash(i, 9) - 0.5) * 18 + Math.sin(k * 9 + i) * 3,
        x = q.x + Math.cos(q.a) * u - Math.sin(q.a) * v,
        y = q.y + Math.sin(q.a) * u + Math.cos(q.a) * v;
      b.globalAlpha = 1 - k * k;
      hidF(i % 3 ? '#efe6d2' : '#cfc2a4', x - 3, y - 2, 3 + ((i + Math.floor(k * 12)) % 3) * 2, 4);
    }
    b.globalAlpha = 1;
  }
}
/* 거울의 반짝임은 어둠 위로 보인다(찾아갈 수 있게) */
function horlaGlints(h, cx, cy) {
  const P = G.P;
  for (const m of h.M) {
    const x = m.x - cx,
      y = m.y - 26 - cy,
      s = LOW ? 0.6 : 0.5 + 0.3 * Math.sin(G.time * 2.4 + m.x);
    if (Math.hypot(m.x - P.x, m.y - P.y) < 70) continue;
    hidGlow(x, y, 22, '170,215,240', 0.34 * s + 0.12);
    for (const [i, j, q] of [[-5, -8, 1], [4, 2, 2], [-2, 9, 1]]) hidF('#d8f2ff', x + i, y + j, q, q);
  }
}
/* 손의 촛불: 가까울수록 파랗게, 오를라의 반대쪽으로 눕는다 */
function horlaCandle(h, cx, cy) {
  const P = G.P,
    c = h.cold,
    l = h.lean,
    x = P.x - cx + 10 * (l < -0.2 ? -1 : 1),
    y = P.y - 17 - cy,
    w = LOW ? 0 : Math.sin(G.time * 13) * (0.6 + c * 1.4),
    tx = l * 13 + w * 0.5,
    ty = -10 + Math.abs(l) * 6 + w * 0.3;
  if (c > 0.02) {
    const g = b.createRadialGradient(P.x - cx, P.y - 8 - cy, 8, P.x - cx, P.y - 8 - cy, 112);
    g.addColorStop(0, `rgba(70,130,255,${0.34 * c})`);
    g.addColorStop(1, `rgba(40,80,220,${0.2 * c})`);
    b.fillStyle = g;
    b.fillRect(0, 0, W, H);
  }
  hidGlow(x, y - 4, 15, c > 0.5 ? '120,190,255' : '255,200,110', 0.6);
  hidF('#e8d8b0', x - 1, y, 3, 7);
  hidF('#b8a478', x + 1, y, 1, 7);
  for (const [k, warm, cool] of [[1, '#ffb040', '#3f86ff'], [0.55, '#fff2c0', '#d8f0ff']]) {
    b.fillStyle = c > 0.5 ? cool : warm;
    b.beginPath();
    b.moveTo(x - 2 * k, y);
    b.quadraticCurveTo(x - 3 * k + tx * 0.3 * k, y + ty * 0.5 * k, x + 0.5 + tx * k, y + ty * k);
    b.quadraticCurveTo(x + 3 * k + tx * 0.3 * k, y + ty * 0.4 * k, x + 3 * k, y);
    b.fill();
  }
}
