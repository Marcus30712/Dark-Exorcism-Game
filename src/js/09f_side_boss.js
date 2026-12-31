/* ======================= v0.77 곁가지 막의 보스: 함께 쓰는 규칙 =======================
   설계: docs/superpowers/specs/2026-12-28-side-acts-design.md
   방 보스는 boss: true에 side(이름표)를 더한 괴물이다. 「얼지 않음 · 밀리지 않음」 같은 보스의 약속은 그대로 받고,
   보스의 기술 차례(bossAI)와 막이 끝나는 고리(bossDown)만 side에서 갈라진다(07_world_spawn.js의 hurt · kill · updEnemies).
   방이 갖출 것: h.boss(위쪽 막대에 보일 보스) · HID[k].foe(h, e, dt) → [vx, vy] 걸음과 공격 · fell(h, e) 쓰러지는 모습 */
const SIDE_CAP = 0.07, // 1초에 깎일 수 있는 체력의 몫(중간 보스는 10%, 막 보스는 6%). 방마다 e.cap으로 따로 정한다
  SIDE_TUB = 2, // 그 몫이 몇 초 치까지 쌓이는가
  SIDE_MIN = 0.005, // 한 번 맞을 때 적어도
  SIDE_SOFT = 20; // 이 초가 지나면 받는 피해가 10초마다 한 배씩 커진다: 아무리 약해도 1분 안에 끝이 나게
/* 방 보스와 싸우는 중인가: 바깥 막은 벌써 끝났지만(G.bossDone) 궁극 오의와 화살표는 막 보스 때처럼 돈다 */
const sideFight = () => !!(G.hid && G.hid.boss && !hidOver());
/* 지금 맞기도 하는가. 때가 되면 저절로 나가는 궁극 오의가 왈츠나 어둠 속에서 헛되이 나가지 않게 기다린다 */
const sideOpen = () => sideFight() && !G.hid.boss.inv && !G.hid.boss.hidden;
/* 보스 하나를 표에 올린다. art = [장면1, 장면2, 공격하는 모습…] */
function sideDef(id, def, art) {
  EN[id] = {c: 's', t: 'evt', hp: 1, spd: 30, dmg: 12, r: 11, xp: 12, ...def};
  BIG[id] = {p1: art};
  B4_KIND.add(id);
  ESPR[id] = art[0];
  if (!DOGAM_IDS.includes(id)) DOGAM_IDS.push(id);
}
/* 체력: 막 보스를 쓰러뜨릴 때 낸 피해의 초당 값(G.bossDps, bossDown이 적음) × 정해 둔 초. 어느 퇴마사든 비슷한 시간이 걸린다.
   졸개에게 준 피해(dpsBuf)로 재지 않는다: 여럿을 한꺼번에 때리는 기술이 많아 한 마리와 싸울 때와 크게 다르다 */
const sideHp = sec => Math.max(BOSS_HP[Math.min(G.stage, ACT1_END)] * 0.12, (G.bossDps || 0) * sec) * G.mods.bossHp;
function sideSpawn(id, x, y, sec, o) {
  const d = EN[id],
    e = spawnEnemy(id, x, y, {boss: true, side: id, bossKind: id, ai: null, novr: 1, ...o});
  e.hp = e.maxHp = sideHp(sec);
  e.spd = d.spd;
  e.dmg = (15 + G.stage * 6) * 0.8; // 몸에 닿으면 중간 보스만큼
  return e;
}
/* 1초에 깎일 수 있는 몫은 통에 물이 차듯 쌓인다(2초 치까지): 쉴 새 없이 때리는 무기도 드문드문 크게 때리는 무기도 같은 시간이 걸린다.
   막 보스처럼 1초마다 새로 세고 소수를 버리면, 드물게 때리거나 체력이 적을 때(제1막의 의사) 절반까지 손해를 본다 */
function sideTub(e, dmg) {
  const per = e.maxHp * (e.cap || SIDE_CAP);
  e.tub = Math.min(per * SIDE_TUB, (e.tub || 0) + per * (G.time - (e.tubT ?? G.time)));
  e.tubT = G.time;
  dmg = Math.min(dmg, e.tub);
  if (e.keep) dmg = Math.max(0, Math.min(dmg, e.hp - 1)); // v0.84 쓰러지지 않는 보스(거인의 갑옷): 버티는 힘만 깎인다
  e.tub -= dmg;
  return dmg;
}
/* 장치(뚜껑문 · 나비 …)로 체력의 f를 깎는다. 한도와 상관없다 */
function sideLose(e, f) {
  if (e.dead) return;
  e.hp -= e.maxHp * f;
  e.flash = 0.12;
  if (e.hp <= 0) kill(e);
}
/* 쓰러졌다: 방을 이긴다. 상자도, 막 보스의 기록도 없다 */
function sideDown(e) {
  const h = G.hid;
  if (!h) return;
  particle(e.x, e.y - 12, '#e0b048', 36, 110, 0.9);
  const see = hfSeen(e, 0) ? e : G.enemies.find(o => o.side && hfSeen(o, 0)) || e; // 쌍둥이는 늘 첫째가 쓰러진다: 화면 밖이면 보이는 쪽
  const on = HID[h.k].fell && HID[h.k].fell(h, e); // true면 보스만 물러나고 방은 이어진다(오를라)
  sfxBoss(e, 'end');
  hfFall(see, on); // v0.80 마무리 한 방
  if (on) h.boss = null;
  else hidEnd(true);
}
/* 공격 한 벌: sec초 동안 멈춰 서서 L = [[몇 초 뒤, 할 일], …]을 차례로 한다. 몇 번을 잇는지는 난이도를 따른다: sideN() = 쉬움 0 · 보통 1 · 어려움 2 */
const sideN = () => G.mods.moves || 0;
function sideAct(e, sec, L) {
  e.at = sec;
  e.pose = 1;
  e.q = L.map(([t, f]) => ({t, f}));
}
/* 하던 공격을 거둔다(문에 빠졌을 때) */
function sideCut(e) {
  e.at = e.pose = 0;
  e.q = [];
  G.warns = G.warns.filter(w => w.sb !== e);
}
/* 공격하는 동안이면 true */
function sideActing(e, dt) {
  if (!(e.at > 0)) return false;
  e.at -= dt;
  for (const q of e.q.splice(0)) {
    if ((q.t -= dt) > 0) e.q.push(q);
    else q.f();
  }
  if (e.at <= 0) e.pose = 0;
  return true;
}
/* 한 걸음: 걸음과 공격은 방이 정하고, 방 밖으로는 나가지 않는다 */
function sideStep(e, dt) {
  const E = HID[G.hid.k],
    v = E.foe(G.hid, e, dt),
    k = e.slow > 0 ? 0.6 : 1;
  if (e.dead || !G.hid) return;
  e.vx = v[0] || (G.P.x - e.x) * 1e-3; // 멈춰 있을 때는 나를 본다
  e.x = clamp(e.x + v[0] * k * dt, -E.hw, E.hw);
  const hh = G.hid.hh || E.hh;
  e.y = clamp(e.y + v[1] * k * dt, -hh, hh);
}
/* 내가 쓰러졌다. 보스가 있는 방은 이 걸음이 끝날 때까지 기다린다: 같은 걸음에 함께 쓰러지면 이긴 것 */
function hidFall() {
  const h = G.hid,
    P = G.P;
  if (h.done) return;
  if (!h.boss || h.boss.dead) return hidEnd(false);
  h.out = true;
  P.hp = 1;
  P.iframe = 9;
}
/* 위쪽 막대 */
function sideBar(bb) {
  const e = G.hid && !G.hid.done && G.hid.boss,
    box = $('#bossbb');
  if (!e || e.dead) return false;
  bb.hidden = false;
  bb.classList.toggle('mid', true);
  $('#bossname').textContent = EN[e.side].n;
  if (box.dataset.m !== '') {
    box.dataset.m = '';
    box.innerHTML = '<i id="bossfill"></i>';
  }
  $('#bossfill').style.width = clamp(e.hp / e.maxHp, 0, 1) * 100 + '%';
  return true;
}
/* ── 그림: 바닥은 한 번만 그려 두고 붙인다 ── */
const SIDE_BG = {};
/* 방의 바닥과 벽. f(F, x)가 게임 좌표 그대로(F(색, x, y, 너비, 높이)) 그린다. 왼쪽 위가 (x0, y0) */
function sideBg(k, x0, y0, w, h, cx, cy, f) {
  const c =
    SIDE_BG[k] ||
    (SIDE_BG[k] = vfxCanvas(w, h, x => {
      x.translate(-x0, -y0);
      f((col, a, d, e, g) => ((x.fillStyle = col), x.fillRect(Math.round(a), Math.round(d), Math.round(e), Math.round(g))), x);
    }));
  b.drawImage(c, R(x0 - cx), R(y0 - cy));
}
/* 방 밖: 무늬 한 칸(T×T)을 화면 가득 깐다. 넓은 화면에서 방 둘레가 빈 검정으로 남지 않게 */
function sideOut(k, T, cx, cy, f) {
  const c = SIDE_BG[k] || (SIDE_BG[k] = vfxCanvas(T, T, x => f((col, a, d, e, g) => ((x.fillStyle = col), x.fillRect(a, d, e, g)), x))),
    m = v => ((v % T) + T) % T;
  for (let y = -m(R(cy)); y < H; y += T) for (let x = -m(R(cx)); x < W; x += T) b.drawImage(c, x, y);
}
/* 화면 둘레를 어둡게: 가운데 r0까지는 밝고, r1(또는 화면 끝)로 갈수록 어둡다 */
function sideDim(r0, r1, col, a) {
  const x = W / 2,
    y = H * 0.46,
    g = b.createRadialGradient(x, y, r0, x, y, Math.max(r1, Math.hypot(W, H) * 0.56));
  g.addColorStop(0, `rgba(${col},0)`);
  g.addColorStop(1, `rgba(${col},${a})`);
  b.fillStyle = g;
  b.fillRect(0, 0, W, H);
}
/* 좌우를 뒤집은 그림(그림은 모두 오른쪽을 본다) */
const sideFlip = s => ({...s, n: s.f, f: s.n, h: s.hf, hf: s.h});
