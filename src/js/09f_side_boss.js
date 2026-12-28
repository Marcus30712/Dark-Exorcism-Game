/* ======================= v0.77 곁가지 막의 보스: 함께 쓰는 규칙 =======================
   설계: docs/superpowers/specs/2026-12-28-side-acts-design.md
   방 보스는 boss: true에 side(이름표)를 더한 괴물이다. 「얼지 않음 · 밀리지 않음」 같은 보스의 약속은 그대로 받고,
   보스의 기술 차례(bossAI)와 막이 끝나는 고리(bossDown)만 side에서 갈라진다(07_world_spawn.js의 hurt · kill · updEnemies).
   방이 갖출 것: h.boss(위쪽 막대에 보일 보스) · HID[k].foe(h, e, dt) → [vx, vy] 걸음과 공격 · fell(h, e) 쓰러지는 모습 */
const SIDE_CAP = 0.07, // 1초에 깎일 수 있는 체력의 몫(중간 보스는 10%, 막 보스는 6%)
  SIDE_MIN = 0.005, // 한 번 맞을 때 적어도
  SIDE_SOFT = 20; // 이 초가 지나면 받는 피해가 10초마다 한 배씩 커진다: 아무리 약해도 1분 안에 끝이 나게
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
  if (HID[h.k].fell) HID[h.k].fell(h, e);
  hidEnd(true);
}
/* 한 걸음: 걸음과 공격은 방이 정하고, 방 밖으로는 나가지 않는다 */
function sideStep(e, dt) {
  const E = HID[G.hid.k],
    v = E.foe(G.hid, e, dt),
    k = e.slow > 0 ? 0.6 : 1;
  if (e.dead || !G.hid) return;
  e.vx = v[0];
  e.x = clamp(e.x + v[0] * k * dt, -E.hw, E.hw);
  e.y = clamp(e.y + v[1] * k * dt, -E.hh, E.hh);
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
