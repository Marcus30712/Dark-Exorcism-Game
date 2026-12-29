/* v0.80 타격 연출: 때리는 순간과 쓰러뜨리는 순간 (설계 docs/superpowers/specs/2026-12-29-hit-feel-design.md)
   보이고 들리는 것과 판이 흐르는 빠르기만 바꾼다. 피해 · 자리 · 게임 난수는 건드리지 않는다: hurt와 kill이 알려 주면(hfHit · hfFall)
   HF에 적어 두고, render가 읽어 그린다. HF.t는 보이는 것의 시계(초)로 frame()이 장면마다 부르는 hfPace만 돌린다 */
let HF = null;
const hfLv = () => (meta.set.hit === 'off' ? 0 : meta.set.hit === 'soft' ? 1 : 2); // 설정 「타격 연출」: 끔 · 약하게 · 켬
/* 지금 판의 것. 새 판이면 새로 만든다 */
function hfGet() {
  if (!HF || HF.g !== G) HF = {g: G, t: 0, hold: 0, kx: 0, ky: 0, sp: [], li: [], fin: null, seed: 4242};
  return HF;
}
/* 보기만 하는 것의 난수: 게임의 것(rand · vrand)을 쓰면 켜고 끌 때 싸움이 달라진다 */
function hfRnd(a, c) {
  HF.seed = (HF.seed * 16807) % 2147483647;
  return a + (HF.seed / 2147483647) * (c - a);
}
/* 괴물이 맞았다(hurt의 끝). crit: 급소, dot: 불 · 독처럼 저절로 닳는 피해 */
function hfHit(e, crit, dot) {
  if (!hfLv() || dot || e.prop) return;
  hfGet();
}
/* 괴물이 쓰러졌다(kill에서 dead가 된 뒤) */
function hfFall(e) {
  if (!hfLv() || e.prop) return;
  hfGet();
}
/* 이 장면에 판이 흐를 몫(0~1). 판의 걸음(1/60초)과 차례는 그대로이고 몇 걸음 갈지만 바뀐다 */
function hfPace(dt) {
  if (!G || !hfLv()) return 1;
  const F = hfGet();
  F.t += dt;
  return 1;
}
