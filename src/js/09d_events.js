/* ======================= v0.41 한밤의 사건 =======================
   막마다 한 번, 시작 30초쯤. 마차 지키기 · 가스등 켜기 · 도둑 쫓기(크리스티나 로세티 「고블린 시장」 1862의 고양이 얼굴 장사꾼에서).
   이기면 구슬 한 무더기(레벨 하나쯤)·체력 25%·5실링, 놓쳐도 손해 없음. 원정에는 없다. 지금 사건은 G.ev, 나올 때는 G.evAt */
const EVA = (()=>{
const coach=[0,1].map(f=>{const c=new P2X(112,60,.62,14),B='#2a2430',B2='#46384e',R1='#7a2028',R2='#a83a3c',G='#e0b048',W='#ffe08a',H='#5a3c2c',H2='#7e5840',H3='#3a261c',j=f?2:0;
 // 말
 c.p([[78,24],[98,22],[102,28],[100,36],[80,38],[76,30]],H).p([[80,25],[97,23],[99,27],[82,29]],H2).p([[96,24],[101,10],[106,6],[110,12],[112,18],[107,20],[103,30]],H).p([[101,11],[106,7],[109,12],[104,15]],H2).p([[95,24],[98,10],[103,4],[101,14],[98,26]],H3).r(107,12,1.6,2,'#f4e8c0');
 for(const[x,d]of[[81,j],[86,-j],[95,j],[99,-j]])c.l(x,36,x+d*1.6,46,H,3.4).l(x+d*1.6,46,x+d,55,H3,3).r(x+d-1.6,54,4.4,2.6,'#1a1210');
 c.l(77,26,70,34+j/2,H3,3).l(60,32,96,27,'#1a1210',1.4);
 // 차체
 c.p([[10,12],[58,12],[62,20],[60,40],[52,46],[18,46],[8,38],[6,20]],B).p([[12,14],[56,14],[58,19],[10,19]],B2).p([[10,29],[59,29],[58,39],[51,44],[19,44],[11,37]],R1).p([[12,30],[57,30],[56,34],[13,34]],R2);
 c.r(6,9,54,4,'#17121c').r(8,8,50,1.6,G).r(16,18,13,10,W).r(38,18,13,10,W).r(22,18,1.4,10,B).r(44,18,1.4,10,B).r(32,17,2,27,G).l(8,28,60,28,G,1.2);
 c.e(18,21,24,28,'#3a2a44').e(17,17.4,23,22,'#e8c8a8'); // 창 안의 손님
 // 지붕 짐
 c.r(14,1,16,8,'#6a4a30').r(14,3,16,1.4,'#b0804e').r(32,3,12,6,'#4a5a48').r(37,3,1.6,6,G);
 // 마부
 c.p([[56,4],[66,4],[69,18],[56,20]],'#1f2a3c').p([[58,5],[62,5],[62,18],[57,18]],'#34486a').e(57,-6,65,4,'#e8c8a8').r(55,-6,12,2,'#17121c').r(57,-12,8,7,'#17121c').r(57,-7.4,8,1.2,R2).l(65,9,74,14,'#1f2a3c',3).l(74,14,90,4+j,'#8a6a40',1);
 // 등불
 c.r(62,22,5,7,G).r(63,23.4,3,4.4,'#fff4b0');
 for(const[x,r]of[[18,11],[52,10]]){c.e(x-r,46-r*.8,x+r,46+r*1.1,'#17121c').e(x-r+2.4,48.4-r*.8,x+r-2.4,43.6+r*1.1,'#6a4a30').e(x-r+4.4,50.4-r*.8,x+r-4.4,41.6+r*1.1,B);for(let i=0;i<4;i++){const a=i*Math.PI/4+f*.4;c.l(x-Math.cos(a)*(r-2),46.6-Math.sin(a)*(r-2),x+Math.cos(a)*(r-2),46.6+Math.sin(a)*(r-2),'#b0804e',1.4);}c.e(x-2,45,x+2,49,G);}
 return c.c.spr('#0c0810');});
const lamp=[0,1].map(on=>{const c=new P2X(26,62,.62,4),I='#2c3440',I2='#566478',G=on?'#ffd860':'#4a5464',G2=on?'#fff8d0':'#66728a';
 c.p([[6,60],[20,60],[17,54],[9,54]],I).r(8,53,10,2,I2).r(11.4,20,3.4,35,I).r(12,20,1.2,35,I2).r(9,36,8,2.4,I2).l(5,22,21,22,I,2.4).p([[7,20],[19,20],[22,6],[4,6]],G).p([[10,18],[16,18],[17,8],[9,8]],G2).l(4,6,7,20,I,1.4).l(22,6,19,20,I,1.4).p([[2,6],[24,6],[18,0],[8,0]],I).p([[8,0],[18,0],[16,2],[9,2]],I2).r(12,-3,2.4,4,I2);
 if(on)c.p([[13,8],[16,13],[13,17],[10,13]],'#ff9830').p([[13,11],[14.6,14],[13,16],[11.6,14]],'#fff');
 return c.c.spr('#0c1016');});
const thief=[0,1].map(f=>{const c=new P2X(52,54,.62,4),F='#8a7a68',F2='#b8a68c',F3='#5c4e42',V='#4a6a3a',V2='#6e9450',S='#c8a060',S2='#e4c488',j=f?3:0;
 c.l(18,38,6,44-j,F3,2).l(6,44-j,1,38-j,F3,1.6); // 쥐꼬리
 c.l(22,40,14-j,50,F3,4).l(28,40,36+j,50-j/2,F,4).p([[11-j,48],[18-j,48],[18-j,53],[9-j,53]],'#3a2a20').p([[33+j,47-j/2],[40+j,47-j/2],[42+j,52-j/2],[33+j,52-j/2]],'#3a2a20');
 c.p([[17,24],[32,22],[34,36],[31,42],[19,42],[16,34]],V).p([[19,25],[30,23.6],[31,29],[19,31]],V2).r(16,34,18,2.4,'#3a2a20').r(24,33.6,3,3.2,'#e0b048');
 // 자루
 c.e(0,4,24,30,S).e(3,6,17,20,S2).p([[16,10],[24,14],[27,22],[20,20]],S).l(9,8,14,26,'#a07c44',1.4).r(4,3,3,3,'#ffe070').r(9,.6,3.4,3.4,'#ffe070').r(13,2.6,3,3,'#e0b048').l(20,20,30,27,F,3.4);
 // 고양이 얼굴
 c.p([[26,8],[27,-3],[33,5]],F).p([[38,5],[45,-2],[45,9]],F).p([[28,4],[28.4,0],[31,4.6]],'#d08888').p([[41,4.6],[44,1],[43.6,6]],'#d08888').e(25,3,47,22,F).e(29,11,46,22,F2).e(29,8,35,14,'#ffe860').e(38,8,44,14,'#ffe860').r(32,8.6,1.6,5,'#1a1210').r(41,8.6,1.6,5,'#1a1210').p([[35.6,14],[39,14],[37.3,16.2]],'#c86a6a').l(33,18,37.4,19,'#3a2a20',1.2).l(37.4,19,42,17.6,'#3a2a20',1.2);
 for(const y of[15,17])c.l(44,y,51,y-1.4,'#f0e8d8',.8).l(30,y,24,y-1.4,'#f0e8d8',.8);
 c.p([[24,6],[46,4],[47,1],[41,-4],[33,-4],[25,2]],'#7a2028').r(24,3,24,2,'#a83a3c').l(33,30,42,26-j,F,3.4);
 return c.c.spr('#120e0c');});
return{coach,lamp,thief};})();
const EV_AT = 30;
const EVT = {
  coach: {n: '마차를 지켜라', d: '점선 안에서 함께 가 주세요', len: 30, need: 20, col: '#e0b048', win: '마차가 무사히 떠났다', lose: '마차가 다른 길로 돌아갔다', say: ['살려만 주시오, 퇴마사 선생!', '채찍질은 내가, 괴물은 그쪽이!', '여왕님 우편물이 실렸단 말이오!']},
  lamp: {n: '가스등에 불을 켜라', d: '꺼진 등 셋을 찾아 잠시 서 있으세요', len: 30, need: 1, col: '#ffd860', win: '골목에 불이 돌아왔다', lose: '등불지기의 밤이 지나갔다'},
  thief: {n: '도둑을 잡아라', d: '자루를 멘 고블린이 달아납니다', len: 20, need: 1, col: '#8fd07a', win: '자루를 되찾았다', lose: '도둑이 어둠 속으로 사라졌다', say: ['내 거야, 다 내 거야!', '살 테면 따라와 봐!', '금화는 안 받아, 다 가질 거야!']}
};
const EV_RING = [74, 44]; // 마차 둘레 점선(가로·세로 반지름)
EN.gobthief = {n: '고블린 도둑', c: 'n', t: 'evt', A: '#4a6a3a', B: '#c8a060', hp: 150, spd: 38, dmg: 0, r: 8, xp: 1, helper: 1, d: '자루를 메고 달아나는 고양이 얼굴의 고블린.', src: '크리스티나 로세티 「고블린 시장」(1862)'};
ESPR.gobthief = EVA.thief[0];
ESPR2.gobthief = EVA.thief;

function evPlan() {
  evClear();
  G.evAt = G.mode === 'normal' ? EV_AT : undefined;
}
function evClear() {
  if (G.ev && G.ev.e) G.ev.e.dead = true;
  G.ev = null;
}
function evPick() {
  const l = Object.keys(EVT).filter(k => k !== G.evLast);
  return l[(rand() * l.length) | 0];
}
/* 퇴마사 둘레 d만큼 떨어진 빈자리(장애물 밖) */
function evSpot(a, d) {
  const o = {x: G.P.x + Math.cos(a) * d, y: G.P.y + Math.sin(a) * d * 0.8};
  for (let i = 0; i < 4; i++) pushOut(o, 10);
  return o;
}
function evStart(k) {
  const P = G.P,
    a = rand() * TAU,
    ev = (G.ev = {k, t: 0, prog: 0, done: null, say: null});
  G.evLast = k;
  G.evAt = undefined;
  if (k === 'coach') {
    ev.dir = rand() < 0.5 ? 1 : -1;
    ev.x = P.x - ev.dir * 50;
    ev.y = P.y - 34;
    ev.hp = 100;
  } else if (k === 'lamp') ev.L = [0, 1, 2].map(i => ({...evSpot(a + (i * TAU) / 3, rnd(95, 120)), prog: 0, on: false}));
  else {
    const o = evSpot(a, 80);
    ev.e = spawnEnemy('gobthief', o.x, o.y, {evt: true, novr: 1});
    // 너무 쉽게 잡히지 않게: 요즘 20초 동안 준 피해의 초당 평균 × 2.5초가 더 크면 그만큼
    const D = G.dpsBuf || [];
    if (D.length) ev.e.hp = ev.e.maxHp = Math.max(ev.e.maxHp, (D.reduce((s, v) => s + v, 0) / D.length) * 2.5);
  }
  evSay();
  toastBig(_t('한밤의 사건 · {d}', {d: EVT[k].d}), EVT[k].n, 3);
  snd(660, 0.25, 'triangle', 0.05);
}
function evSay() {
  const L = EVT[G.ev.k].say;
  if (L) G.ev.say = {txt: L[(vrand() * L.length) | 0], t: 2.8};
}
function evEnd(win) {
  const ev = G.ev,
    P = G.P,
    E = EVT[ev.k];
  ev.done = win ? 'win' : 'lose';
  ev.dt = 2.5;
  ev.say = null;
  if (!win) {
    if (ev.e && !ev.e.dead) {
      ev.e.dead = true; // 처치로 세지 않고 사라짐
      particle(ev.e.x, ev.e.y, '#4a6a3a', 10, 40);
    }
    toast(E.lose);
    return;
  }
  G.rs.events = (G.rs.events || 0) + 1;
  G.rs['ev_' + ev.k] = (G.rs['ev_' + ev.k] || 0) + 1;
  const o = ev.k === 'thief' ? ev.e : ev.k === 'coach' ? ev : P,
    xp = Math.ceil(P.next / P.xpGain), // 레벨 하나쯤
    n = Math.min(12, xp),
    v = Math.round(xp / n);
  for (let i = 0; i < n; i++) G.gems.push({x: o.x + Math.cos((i / n) * TAU) * 16, y: o.y + Math.sin((i / n) * TAU) * 11, v, mag: true});
  P.hp = Math.min(P.maxHp, P.hp + P.maxHp * 0.25);
  G.coins += 5;
  particle(o.x, o.y - 8, '#ffe070', 18, 70, 0.7);
  toastBig(E.win, _t('체력 25% · 5실링'), 2);
  snd(990, 0.3, 'triangle', 0.05);
}
function updEvent(dt) {
  const P = G.P;
  if (G.boss || G.bossDone || G.clearT !== undefined) return void (G.ev && evClear());
  if (!G.ev) {
    if (G.evAt !== undefined && G.st >= G.evAt) evStart(evPick());
    return;
  }
  const ev = G.ev,
    E = EVT[ev.k];
  if (ev.say && (ev.say.t -= dt) <= 0) ev.say = null;
  if (ev.done) {
    if (ev.k === 'coach') ev.x += ev.dir * 60 * dt;
    if ((ev.dt -= dt) <= 0) G.ev = null;
    return;
  }
  ev.t += dt;
  if (ev.k === 'coach') {
    ev.near = ((P.x - ev.x) / EV_RING[0]) ** 2 + ((P.y - ev.y) / EV_RING[1]) ** 2 <= 1;
    if (ev.near) {
      ev.prog += dt;
      ev.x += ev.dir * 15 * dt;
    }
    let n = 0;
    for (const e of G.enemies) if (!e.dead && !e.prop && !e.inv && Math.abs(e.x - ev.x) < 30 + e.r && Math.abs(e.y - ev.y + 4) < 10 + e.r) n++;
    ev.hp -= Math.min(n, 8) * 1.2 * dt;
    if (n && vrand() < dt * 3) particle(ev.x + vrnd(-26, 26), ev.y - 12, '#b0804e', 2, 30);
    if (ev.hp <= 0) return evEnd(false);
    if (ev.prog >= E.need) return evEnd(true);
  } else if (ev.k === 'lamp') {
    for (const L of ev.L) {
      if (L.on) {
        for (const e of near(L.x, L.y, 44, TMP2)) if (!e.boss) e.slow = Math.max(e.slow, 0.3);
        continue;
      }
      if (Math.hypot(P.x - L.x, P.y - L.y) < 20) {
        L.prog += dt;
        if (L.prog >= E.need) {
          L.on = true;
          ev.prog++;
          particle(L.x, L.y - 30, '#ffd860', 12, 50, 0.5);
          snd(700 + ev.prog * 120, 0.2, 'triangle', 0.05);
        }
      } else L.prog = Math.max(0, L.prog - dt * 0.5);
    }
    if (ev.prog >= 3) return evEnd(true);
  } else {
    if (ev.e.dead) return evEnd(true);
    if (!ev.say && vrand() < dt * 0.15) evSay();
    if (vrand() < dt * 6) G.fx.push({t: 'p', x: ev.e.x, y: ev.e.y - 6, vx: 0, vy: 12, col: vrand() < 0.5 ? '#e0b048' : '#ffe070', life: 0.9, max: 0.9});
  }
  if (ev.t >= E.len) evEnd(false);
}
/* 도둑의 걸음: 퇴마사 반대쪽으로 구불구불, 너무 멀면 멈춰 서서 놀린다 → [vx, vy] */
function evThiefMove(e, dx, dy, d, spd) {
  if (d > 105) return [0, 0];
  const a = Math.atan2(-dy, -dx) + Math.sin(e.bob * 0.35) * 0.9;
  return [Math.cos(a) * spd, Math.sin(a) * spd];
}

/* ── 그리기: 땅 위(괴물보다 아래) ── */
function evGlow(x, y, r) {
  const g = b.createRadialGradient(x, y, 2, x, y, r);
  g.addColorStop(0, 'rgba(255,216,96,.4)');
  g.addColorStop(1, 'rgba(255,216,96,0)');
  b.fillStyle = g;
  b.fillRect(x - r, y - r, r * 2, r * 2);
}
function evBar(x, y, w, k, c) {
  b.fillStyle = '#120e16';
  b.fillRect(R(x - w / 2 - 1), R(y - 1), w + 2, 5);
  b.fillStyle = c;
  b.fillRect(R(x - w / 2), R(y), R(w * clamp(k, 0, 1)), 3);
}
function drawEvent() {
  const ev = G.ev;
  if (!ev) return;
  const f = LOW ? 0 : Math.floor(G.time * 6) % 2,
    al = ev.done ? clamp(ev.dt / 1.5, 0, 1) : 1;
  if (ev.k === 'coach') {
    const x = R(ev.x),
      y = R(ev.y);
    if (!ev.done) {
      b.strokeStyle = ev.near ? 'rgba(224,176,72,.75)' : 'rgba(232,223,200,.4)';
      b.lineWidth = 1;
      b.setLineDash([4, 4]);
      b.beginPath();
      b.ellipse(x, y, EV_RING[0], EV_RING[1], 0, 0, TAU);
      b.stroke();
      b.setLineDash([]);
    }
    b.globalAlpha = al;
    shadow(x - 8 * ev.dir, y + 1, 24);
    shadow(x + 22 * ev.dir, y + 1, 9);
    drawSpr(EVA.coach[ev.near || ev.done ? f : 0], x, y, ev.dir < 0, false, 1, al);
    b.globalAlpha = 1;
    if (!ev.done) evBar(x, y - 50, 44, ev.hp / 100, ev.hp > 40 ? '#d8a040' : '#c83838');
    if (ev.say) BUBQ.push({x: x - RCX, y: y - 52 - RCY, txt: ev.say.txt, col: EVT.coach.col, a: 1});
  } else if (ev.k === 'lamp')
    for (const L of ev.L) {
      const x = R(L.x),
        y = R(L.y);
      b.globalAlpha = al;
      if (L.on) evGlow(x, y - 24, 50);
      shadow(x, y, 6);
      b.globalAlpha = 1;
      drawSpr(EVA.lamp[L.on ? 1 : 0], x, y, false, false, 1, al);
      if (!L.on && !ev.done) {
        b.lineWidth = 2;
        b.strokeStyle = 'rgba(255,216,96,.3)';
        b.beginPath();
        b.ellipse(x, y, 20, 9, 0, 0, TAU);
        b.stroke();
        if (L.prog > 0) {
          b.strokeStyle = '#ffd860';
          b.beginPath();
          b.arc(x, y - 22, 17, -Math.PI / 2, -Math.PI / 2 + TAU * L.prog);
          b.stroke();
        }
      }
    }
  else if (!ev.done) {
    const e = ev.e;
    evBar(e.x, e.y - 38, 28, e.hp / e.maxHp, '#c83838');
    if (ev.say) BUBQ.push({x: e.x - RCX, y: e.y - 40 - RCY, txt: ev.say.txt, col: EVT.thief.col, a: 1});
  }
}
function drawEventEdge(cx, cy) {
  const ev = G.ev;
  if (!ev || ev.done) return;
  const c = EVT[ev.k].col;
  if (ev.k === 'lamp') {
    for (const L of ev.L) if (!L.on) edgeArrow(L.x, L.y - 16, cx, cy, c);
  } else {
    const o = ev.e || ev;
    edgeArrow(o.x, o.y - 14, cx, cy, c);
  }
}
/* 위쪽 막대 글 */
function evHud() {
  const ev = G.ev,
    el = $('#evbar');
  if (G.hid) return hidHud(el);
  if (!ev || ev.done || G.boss) return void (el.hidden = true);
  const E = EVT[ev.k],
    s = Math.max(0, Math.ceil(E.len - ev.t)),
    t = ev.k === 'coach' ? _t('남은 길 {p}% · {s}초', {p: Math.max(0, Math.ceil((1 - ev.prog / E.need) * 100)), s}) : ev.k === 'lamp' ? _t('{p} / 3 · {s}초', {p: ev.prog, s}) : _t('{s}초 뒤 달아남', {s}),
    h = `${E.n} <b>${t}</b>`;
  el.hidden = false;
  if (el._h !== h) el.innerHTML = el._h = h;
}
