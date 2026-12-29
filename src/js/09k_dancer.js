/* ======================= v0.78 가면무도회의 보스: 태엽 무희 =======================
   설계: docs/superpowers/specs/2026-12-28-side-acts-design.md · 출처: E. T. A. 호프만 「모래 사나이」(1816)의 자동인형
   왈츠가 흐르는 동안(h.mus)은 맞지 않고(inv), 세 박자마다 음표의 물결이 퍼진다. 10초마다, 그리고 가짜 손님을 찾아내면 음악이 멎는다: 그때만 맞는다.
   배경음도 h.mus를 보고 정말 멎는다(05d의 bgmWanted). 무희를 쓰러뜨리면 이긴다. 손님과 단서의 규칙은 09e의 hidBall. */
const DN = {
  beat: 1.071, // 세 박자(곡 h02는 한 박에 60/168초)
  every: 10, // 이만큼 흐르고
  stop: 2.5, // 이만큼 멎는다
  found: 3, // 가짜를 찾아내면
  sec: 12,
  cap: 0.07, // 멎은 동안에만 깎이므로 한 번에 많이: 멎기 전에 쌓인 몫(2초 치)까지 한 번에 31~35%. 넷째로 멎을 때(47.5초)는 드문드문 때리는 의사도 끝낸다
  n: [10, 13, 16], // 물결 하나의 음표(빈 곳까지 셈). 8 · 10 · 12로 재니 보지 않고 걷는 사람이 같은 막 중간 보스에게 맞는 피해의 1/8뿐이라 늘렸다
  gap: 1.25, // 빈 곳의 너비
  turn: 0.5, // 물결마다 빈 곳이 도는 만큼
  fly: 60,
  back: 0.85, // 다시 감기기 이만큼 앞서 예고한다
  cd: 4.4,
  glide: 1.25
};
function dancerStart(h) {
  G.P.y = 122; // 무희의 품 안에서 시작하지 않게
  hidWith();
  h.mus = 1;
  h.mt = DN.every;
  h.nt = DN.beat * 2;
  h.gs = 1;
  h.D = [];
  h.W = [];
  h.boss = sideSpawn('dancer', 0, 0, DN.sec, {cap: DN.cap, cd: DN.cd * 0.6, at: 0, pose: 0, inv: true, tubT: G.time});
  h.gd = null;
}
/* 음악이 멎는다: 음표가 스러지고 무희가 굳는다 */
function dancerStop(h, sec) {
  const e = h.boss;
  sideCut(e); // 다시 감기려던 참에 가짜를 찾았으면 그 휘두름도 거둔다
  if (h.mus) {
    e.gl = null;
    for (const q of G.ebul) if (q.note) particle(q.x, q.y, '#ffd98a', 1, 24, 0.4);
    G.ebul = G.ebul.filter(q => !q.note);
    h.W.length = 0;
    h.gs = -h.gs;
    sfx('x_wind', e.x);
  }
  h.mus = 0;
  h.mt = Math.max(h.mt > DN.stop + 1 ? 0 : h.mt, sec);
  h.rw = 0;
  e.inv = false;
  BGM.tick = 0; // 배경음이 바로 멎게
}
function dancerGo(h) {
  const e = h.boss;
  h.mus = 1;
  h.mt = DN.every;
  h.nt = DN.beat;
  e.inv = true;
  e.cd = Math.max(e.cd, 1.4);
  BGM.tick = 0;
  sfx('x_turn', e.x);
  if (h.again) hidDance();
  h.again = 0;
}
/* 음악의 시계와 물결 */
function dancerStep(h, dt) {
  const e = h.boss,
    P = G.P;
  if (!e || e.dead) return;
  h.mt -= dt;
  if (h.mus) {
    if (h.mt <= 0) {
      h.mt = 0;
      return dancerStop(h, DN.stop);
    }
    if ((h.nt -= dt) <= 0) {
      h.nt += DN.beat;
      const n = DN.n[sideN()],
        m = Math.round(n * (1 - DN.gap / TAU));
      h.gd = h.gd === null ? angTo(e, P) : h.gd + h.gs * DN.turn;
      for (let i = 0; i < m; i++) ebul(e.x, e.y - 14, h.gd + DN.gap / 2 + ((i + 0.5) / m) * (TAU - DN.gap), DN.fly, {spr: 'sd_note' + (i & 1), note: 1});
      h.W.push({x: e.x, y: e.y - 14, a: h.gd, t0: G.time});
      if (h.W.length > 4) h.W.shift();
    }
    return;
  }
  if (!h.rw && h.mt <= DN.back) {
    h.rw = 1;
    warn({x: e.x, y: e.y - 6, r: 50, t: 0.8, dmg: bdmg(), col: '#e0b048', sb: e, snd: 'b_dash'}); // 다시 감기며 둘레를 후려친다
  }
  if (h.mt <= 0) dancerGo(h);
}
function dancerFoe(h, e, dt) {
  const P = G.P;
  e.pose = h.mus ? 0 : 1;
  if (!h.mus) return [0, 0];
  if (e.gl) {
    e.x += e.gl[0] * dt;
    e.y += e.gl[1] * dt;
    if ((e.gl[2] -= dt) <= 0) e.gl = null;
  }
  if (sideActing(e, dt)) {
    e.pose = 0;
    return [0, 0];
  }
  // 절반 아래: 나를 향해 발끝으로 미끄러져 온다
  if (e.hp < e.maxHp / 2 && (e.cd -= dt) <= 0) {
    e.cd = DN.cd * G.mods.bossCd;
    const L = [];
    for (let k = 0; k <= sideN(); k++)
      L.push([k * DN.glide, () => {
        const a = angTo(e, P),
          len = clamp(Math.hypot(P.x - e.x, P.y - e.y) + 44, 90, 180);
        warn({kind: 'line', x: e.x, y: e.y - 6, a, len, w: 26, t: 0.9, dmg: bdmg(), col: '#ff9ab0', flat: 1, sb: e, nm: k ? 1 : 0, on2: () => ((e.gl = [Math.cos(a) * (len / 0.3), Math.sin(a) * (len / 0.3), 0.3]), sfx('b_dash', e.x))});
      }]);
    sideAct(e, sideN() * DN.glide + 1.22, L);
    sfxBoss(e, 'act');
    e.pose = 0;
    return [0, 0];
  }
  // 가운데에서 작게 돈다. 미끄러져 나갔으면 돌아온다
  const gx = Math.cos(G.time * 0.9) * 16 - e.x,
    gy = Math.sin(G.time * 0.9) * 12 - e.y,
    d = Math.hypot(gx, gy),
    v = Math.min(55, d * 3);
  return d > 1 ? [(gx / d) * v, (gy / d) * v] : [0, 0];
}
function dancerFell(h, e) {
  h.D.push({x: e.x, y: e.y, t0: G.time, f: e.vx < 0});
  particle(e.x, e.y - 24, '#e8dcd0', 30, 90, 0.9);
  sfx('x_wind', e.x);
}
/* ── 그림 ── */
const DNA = (() => {
  const L = '#0c0810',
    art = (w, h, k, f, o = L) => {
      const c = new P2X(w, h, k, 6);
      f(c);
      return c.c.spr(o);
    };
  /* 핏기 없는 밀랍 얼굴과 유리 눈, 놋쇠 이음매가 보이는 팔, 발목까지 오는 얇은 치마, 등의 커다란 태엽 열쇠.
     j 열쇠가 돌아간 모습 · stop 굳은 모습 · hollow 유리 눈이 빠진 모습(체력이 절반 아래) */
  const doll = (j, stop, hollow) =>
    art(94, 112, 0.72, c => {
      const G1 = '#d8a850',
        G2 = '#ffe49a',
        G3 = '#9a6e28',
        S = '#f4e4da',
        S2 = '#dcc6ba',
        kx = 78,
        ky = 48;
      c.r(56, 46, 18, 4, G3).r(56, 46, 18, 1.4, G2);
      if (j) c.e(kx - 6, ky - 15, kx + 7, ky - 1, G1).e(kx - 3, ky - 12, kx + 4, ky - 4, '#2a1c14').e(kx - 6, ky + 1, kx + 7, ky + 15, G1).e(kx - 3, ky + 4, kx + 4, ky + 12, '#2a1c14').r(kx - 5, ky - 14, 4, 1.4, G2);
      else c.e(kx - 3.4, ky - 15, kx + 3.4, ky - 1, G1).e(kx - 1.2, ky - 12, kx + 1.2, ky - 4, '#2a1c14').e(kx - 3.4, ky + 1, kx + 3.4, ky + 15, G1).e(kx - 1.2, ky + 4, kx + 1.2, ky + 12, '#2a1c14');
      c.r(kx - 3, ky - 2, 6, 4, G2);
      c.l(44, 90, 44, 102, S, 4.4).p([[41, 98], [47, 98], [45, 111], [43, 111]], '#c84a62').l(50, 90, 58, 98, S2, 4).p([[55, 96], [60, 94], [67, 101], [63, 103]], '#a83a50');
      c.p([[36, 48], [52, 48], [64, 72], [72, 90], [64, 96], [54, 93], [44, 98], [34, 93], [24, 97], [16, 90], [24, 72]], '#b9a9a4').p([[36, 48], [52, 48], [62, 70], [68, 84], [58, 88], [44, 91], [30, 88], [20, 84], [26, 70]], '#e2d6cc').p([[36, 48], [52, 48], [60, 68], [62, 76], [44, 82], [26, 76], [28, 68]], '#f6eee4').p([[36, 48], [42, 48], [35, 79], [26, 76], [28, 68]], '#d8ccc2').l(47, 52, 51, 78, '#ffffff', 1.6).l(54, 56, 60, 73, '#fffaf0', 1.4).l(31, 78, 27, 87, '#c4b6ae', 1.2).l(56, 79, 61, 86, '#c4b6ae', 1.2);
      for (const [x, y] of [[29, 73], [44, 79], [59, 73]]) c.p([[x - 3.4, y - 2], [x, y], [x - 3.4, y + 3]], '#c84a62').p([[x + 3.4, y - 2], [x, y], [x + 3.4, y + 3]], '#c84a62').r(x - 1, y - 1, 2, 2, '#ea8494');
      c.p([[36, 32], [52, 32], [53, 49], [35, 49]], '#f2e8de').p([[36, 32], [40, 32], [39, 49], [35, 49]], '#d2c4b8').p([[38, 31], [50, 31], [47, 37], [41, 37]], S).r(34.6, 46, 19, 4.4, '#c84a62').r(34.6, 46, 19, 1.4, '#ea8494').r(43, 39, 2.4, 5, G2);
      c.r(41.6, 24, 5, 9, S2).r(41, 29, 6.4, 2, '#8c2430');
      if (stop) c.l(37, 35, 26, 46, S, 4.4).l(26, 46, 25, 62, S, 4).e(22.6, 60, 28, 68, '#fbf2ea').l(51, 35, 62, 30, S2, 4.4).l(62, 30, 66, 16, S2, 4).e(64, 9, 69, 17, S).e(23.4, 43.4, 28.6, 48.6, G1).e(59.4, 27.4, 64.6, 32.6, G1);
      else c.l(37, 35, 24, 24 - j, S, 4.4).l(24, 24 - j, 34, 5 - j, S, 4).e(33, -1 - j, 39, 6 - j, '#fbf2ea').l(51, 35, 66, 38 + j, S2, 4.4).l(66, 38 + j, 79, 28 + j, S2, 4).e(77, 22 + j, 83, 29 + j, S).e(21.4, 21.4 - j, 26.6, 26.6 - j, G1).e(63.4, 35.4 + j, 68.6, 40.6 + j, G1);
      c.e(36, 8, 52, 28, '#fdf4ec').p([[36, 18], [39, 25], [44, 28], [40, 28], [36, 23]], '#dcc8bc').r(38, 21, 3, 2.4, '#f0aaa8').r(48, 21, 3, 2.4, '#f0aaa8');
      c.p([[35, 20], [34, 10], [39, 5], [48, 4], [54, 10], [53, 20], [50.6, 13], [45, 10.6], [38.6, 13]], '#5a3020').p([[37, 9], [42, 5.6], [48, 5.4], [42, 8]], '#8c5434').e(39.6, -3, 50, 6, '#4c2818').e(41.6, -2, 47, 2, '#7a4830').r(37.6, 4.6, 14, 1.8, G1).r(43.4, 2.4, 2.4, 3, G2);
      if (hollow) c.r(39, 15.6, 4, 4.4, '#140c10').r(46, 15.6, 4, 4.4, '#140c10').l(41, 20, 40, 26, '#5a3038', 0.9);
      else c.r(39, 15.6, 4, 4, '#ffffff').r(46, 15.6, 4, 4, '#ffffff').r(40.4, 16, 2, 3, '#2e7fb0').r(47.4, 16, 2, 3, '#2e7fb0');
      c.l(38.4, 14.4, 43, 14.2, '#2e1810', 1.2).l(46, 14.2, 50.6, 14.4, '#2e1810', 1.2).r(43, 24, 3.4, 1.4, '#c03a4c').l(50, 20, 47.4, 27, '#a8887c', 0.9).l(48.6, 23, 51, 25, '#a8887c', 0.8);
    });
  ESPR.sd_note0 = art(14, 16, 0.9, c => c.e(1, 7, 7, 12, '#ffd98a').r(5.4, -4, 1.8, 14, '#ffd98a').p([[6, -5], [12, -2], [12, 2], [6, -1]], '#ff9ab0'), '#5a1c34');
  ESPR.sd_note1 = art(16, 16, 0.9, c => c.e(0, 7, 5.4, 12, '#ff9ab0').e(8, 5, 13.4, 10, '#ff9ab0').r(4, -3, 1.7, 13, '#ff9ab0').r(12, -5, 1.7, 13, '#ff9ab0').p([[4, -3], [13.7, -5], [13.7, -1.6], [4, 0.4]], '#ffd98a'), '#5a1c34');
  return {doll: [doll(0), doll(2), doll(0, true)], low: [doll(0, false, true), doll(2, false, true), doll(0, true, true)]};
})();
sideDef(
  'dancer',
  {
    n: '태엽 무희',
    st: 6,
    A: '#f6eee4',
    B: '#c84a62',
    spd: 40,
    r: 10,
    d: '밀랍 얼굴의 자동인형. 태엽이 도는 동안에는 칼도 총도 듣지 않는다.',
    src: 'E. T. A. 호프만 「모래 사나이」(1816)의 자동인형',
    sk: [
      {n: '왈츠의 물결', d: '음표가 비는 곳을 따라 함께 돈다'},
      {n: '다시 감는 태엽', d: '음악이 이어지기 앞서 물러난다'},
      {n: '미끄러지는 발끝', d: '절반 아래에서. 줄을 벗어난다'}
    ]
  },
  DNA.doll
);
BIG.dancer.of = e => (e.hp < e.maxHp / 2 ? DNA.low : DNA.doll);
/* 도감의 카드에는 둘레의 빈 칸을 덜고 세운다: 낮은 그림 칸(800×600)에서도 두 배로 보이게. 처음 볼 때 한 번 그린다 */
BIG.dancer.card = () => {
  if (DNA.card) return DNA.card;
  const s = DNA.doll[0],
    n = vfxCanvas(52, 84, x => x.drawImage(s.n, -12, -3));
  return (DNA.card = {...s, n});
};
Object.assign(HID.ball, {
  boss: 'dancer',
  foe: dancerFoe,
  fell: dancerFell,
  hud: h => (h.mus ? _t('{c:을} 찾아라', {c: HID_CLUE[h.clue]}) : _t('음악이 멎었다 · 지금 때려라'))
});
/* 무희의 둘레(게임 좌표, 괴물보다 아래): 흐르는 동안은 도는 금빛 고리와 물결, 멎으면 비추는 빛 */
function dancerDraw(h) {
  const e = h.boss;
  b.lineWidth = 1.5;
  for (const q of h.W) {
    const r = (G.time - q.t0) * DN.fly * G.mods.eBul,
      a = clamp(1 - r / 190, 0, 1) * 0.5;
    if (r < 4 || a <= 0) continue;
    b.strokeStyle = `rgba(255,214,140,${a})`;
    b.beginPath();
    b.arc(q.x, q.y, r, q.a + DN.gap / 2, q.a - DN.gap / 2 + TAU);
    b.stroke();
  }
  for (const q of h.D) {
    const k = clamp((G.time - q.t0) * 3.2, 0, 1),
      s = DNA.low[2];
    shadow(q.x + 14 * k, q.y, 16);
    b.save();
    b.translate(R(q.x), R(q.y));
    b.rotate((q.f ? -1 : 1) * k * k * 1.5);
    drawSpr(s, 0, 2, q.f, false, 1);
    b.restore();
  }
  if (!e || e.dead || h.done) return;
  if (h.mus) {
    b.strokeStyle = 'rgba(224,176,72,.8)';
    for (let i = 0; i < 6; i++) {
      const a = (LOW ? 0 : G.time * 1.4) + (i / 6) * TAU;
      b.beginPath();
      b.ellipse(e.x, e.y, 24, 9, 0, a, a + 0.62);
      b.stroke();
    }
  } else {
    hidGlow(e.x, e.y - 24, 74, '255,240,200', 0.5);
    b.fillStyle = 'rgba(255,244,214,.18)';
    b.beginPath();
    b.moveTo(e.x - 9, e.y - H * 0.6);
    b.lineTo(e.x + 9, e.y - H * 0.6);
    b.lineTo(e.x + 32, e.y + 4);
    b.lineTo(e.x - 32, e.y + 4);
    b.fill();
    b.beginPath();
    b.ellipse(e.x, e.y + 3, 32, 11, 0, 0, TAU);
    b.fill();
  }
}
