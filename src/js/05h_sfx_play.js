/* ======================= v0.58 효과음 3/3 — 트는 장치 =======================
   엔진이 부르는 것: sfxTick(장면마다 한 번) · sfxUse(이번에 나간 무기와 기술) · sfxHit(맞음) · sfxKill(쓰러짐) · sfxLand(터짐) · sfx(이름표)
   기술 · 보스 · 경고 · 펫의 크기와 때는 05i(v0.60), 줍기 · 부름 · 사건 · 창과 단추는 05j에 있다(v0.61). 규칙을 읽기만 한다. 게임 난수(rand)를 쓰지 않고, 소리 장치(AC)가 없거나 꺼져 있으면 아무것도 하지 않는다.
   든 무기의 소리만 미리 만들어 둔다. 만드는 일은 배경 일꾼(Worker)이 하고, 일꾼을 못 쓰면 한 장면에 하나씩 만든다 */
/* 휴대폰 스피커에서 느끼는 크기의 목표(dB): [원래, 진화]. 드물고 큰 것은 크게, 잦은 것은 작게. 효과음 크기 70일 때 */
const SFX_LV = {
  inkshot: [-28, -27.5],
  watch: [-28.5, -27.5],
  umbrella: [-27.5, -27],
  telegram: [-29.5, -29.5],
  skyrocket: [-30, -29.5],
  skyrocket_land: [-24.5, -24.5],
  dice: [-28.5, -28],
  raven: [-25.5, -25],
  shuttle: [-28, -28],
  handbell: [-31, -29.5],
  revolver: [-24.5, -28],
  congreve: [-27, -26.5],
  congreve_land: [-24.5, -26],
  reagent: [-27, -26.5],
  scalpel: [-28.5, -28],
  leech: [-28.5, -27.5],
  bonesaw: [-27.5, -27],
  pill: [-29, -28.5],
  shotgun: [-22.5, -22.5],
  hound: [-24.5, -24.5],
  trap: [-27, -26],
  gunstock: [-23.5, -23],
  spade: [-26.5, -26],
  lantern: [-28, -27],
  cofflid: [-27, -26.5],
  oilcan: [-28.5, -28],
  oilcan_land: [-24, -24.5],
  plate: [-31.5, -31.5],
  lens: [-29, -28.5],
  flashpowder: [-26, -25.5],
  magiclantern: [-30, -30],
  hoop: [-28, -27.5],
  juggle: [-29.5, -29],
  confetti: [-27, -26.5],
  bassdrum: [-25.5, -25],
  hit: [-30.5],
  crit: [-27.5],
  kill: [-28],
  killsoft: [-30],
  killghost: [-30],
  killhard: [-28],
  killdoll: [-33]
};
const SFX_FUSE_LV = -25, // 합공 14가지는 모두 같게
  sfxLv = id => SFX_LV[id] || (WD[id] && WD[id].fuse ? [SFX_FUSE_LV] : null);
/* 같은 소리가 다시 나기까지(초). 적지 않은 것은 0.085 */
const SFX_GAP = {handbell: 0.95, 'handbell+': 1.9, raven: 1.1, 'raven+': 1.4, magiclantern: 0.85, cofflid: 0.32, plate: 0.3, revolver: 0.2, skyrocket_land: 0.09, congreve_land: 0.14, oilcan_land: 0.12, hit: 0.08, crit: 0.1, kill: 0.12};
/* 나가는 순간이 따로 없어, 괴물에 닿을 때 나는 것(합공은 그 안의 무기로) */
const SFX_TOUCH = {raven: 'raven', plate: 'plate', magiclantern: 'magiclantern', cofflid: 'cofflid', f_platelens: 'plate', f_lanternflash: 'magiclantern', f_lidfire: 'cofflid'};
/* 땅을 치는 박자에 맞춰 제 자리에서 부르는 것(두 번 치는 단계가 있다): sfxUse가 다시 내지 않는다 */
const SFX_BEAT = {gunstock: 1, bassdrum: 1};
/* 떨어지거나 맞은 자리에서 터지는 것 */
const SFX_LAND = {skyrocket: 'skyrocket_land', congreve: 'congreve_land', oilcan: 'oilcan_land', f_volley: 'congreve_land', f_lidfire: 'oilcan_land'};
/* 쓰러지는 소리: 남기는 것(12c의 TR_LEAVE)에 따라. 몸이 남으면 철퍽, 형체가 없으면 휘이, 단단하면 와르르, 아이 모습은 천 소리 */
const SFX_KILL = {side: 'kill', flat: 'kill', sprawl: 'kill', stone: 'killhard', log: 'killhard', planks: 'killhard', doll: 'killdoll', tuft: 'killdoll'};
const SFX_MAX = 16, // 한꺼번에 나는 소리(절약 모드는 절반)
  SFX_SAME = 3, // 기술 · 보스 · 경고는 같은 소리가 셋까지만 겹친다(긴 여운이 자리를 다 차지하지 않게)
  SFX_SR = 32000,
  SFX_POST = 0.535; // 눌러 주는 장치가 저절로 키우는 만큼(1.87배)을 되돌린다. sfx_play.py가 잰다
const SX = {
  live: false, // 지금 소리를 낼 수 있나(장면마다 한 번 봄)
  t: 0, // 소리 장치의 시계(장면마다 한 번 읽음)
  buf: {}, // 이름표 → [{a: 소리, g: 크기}] 만들어 둔 것
  ask: {}, // 이름표 → 만들어 달라고 한 수
  q: [], // 만들 차례를 기다리는 것(급한 것이 앞)
  slow: 0,
  got: [], // 일꾼이 다 만들어 보낸 것(한 장면에 하나씩 푼다)
  last: {}, // 이름표 → 마지막으로 난 때
  play: [], // 지금 나는 소리
  late: {}, // 아직 못 만들어 놓친 소리: 늦지 않은 때(sfxWait) 안에 다 되면 그때라도 낸다
  key: 0, // 지금 배경음의 조(라단조에서 몇 반음). 음이 있는 소리(SFX_TUNED)는 이 높이로 만든다
  tone: {}, // 이름표 → 만들어 달라고 한 조
  near: {}, // 이름표 → 곧 날 것 같았던 마지막 때(05j)
  then: null, // 큰 소리가 막 나서 잠깐 뒤로 미룬 창 소리
  busy: 0, // 요즘 1초 남짓 동안 난 맞는 소리의 수(차츰 잊음)
  busyT: 0,
  wait: 0,
  out: null,
  vol: -1,
  w: undefined, // 배경 일꾼(null이면 못 씀)
  open: 0, // 일꾼에게 맡기고 아직 받지 못한 수
  heard: 0, // 일꾼이 마지막으로 대답한 때
  deaf: 0, // 대답이 늦은 채로 지난 장면의 수
  book: null,
  z: 7 + (Date.now() % 1e6), // 소리의 흔들림만 쓰는 난수(게임 난수와 따로)
  r: () => (SX.z = (SX.z * 16807) % 2147483647) / 2147483647
};
const sfxBase = k => (k.endsWith('+') ? k.slice(0, -1) : k);
/* 장면마다 한 번. 꺼져 있으면 여기서 끝난다 */
function sfxTick() {
  const on = !!AC && AC.state === 'running' && !muted && meta.set.vol > 0;
  if (on !== SX.live) {
    SX.live = on;
    SX.wait = 0;
    if (SX.out && !on) SX.out.gain.value = 0;
    SX.vol = -1;
  }
  if (!on) return;
  SX.t = AC.currentTime;
  if (SX.then && SX.t >= SX.then.at) sfxThen();
  if (SX.vol !== meta.set.vol) {
    SX.vol = meta.set.vol;
    if (!SX.out) SX.out = sfxOut(AC);
    SX.out.gain.value = SX.vol / 70;
  }
  // 4초째 대답이 없는 일꾼은 죽은 것으로 본다. 게임이 통째로 멈췄다 돌아온 것이라면 줄 서 있던 대답이 스무 장면 안에 닿는다
  if (SX.w && SX.open > 0 && SX.t - SX.heard > 4) ++SX.deaf > 20 && sfxLost();
  else SX.deaf = 0;
  if (--SX.wait <= 0) {
    SX.wait = 15;
    sfxNeed();
  }
  if (SX.got.length) sfxOpen(...SX.got.shift());
  else if (SX.q.length && SX.w === null && (sfxRank(sfxBase(SX.q[0][0])) < 2 || !(SX.slow = (SX.slow + 1) % 8))) sfxMakeOne(); // 일꾼이 없으면 무기 말고는 여덟 장면에 하나씩(멈칫거리지 않게)
  if (SX.q.length && SX.w !== null) sfxFeed();
}
/* 나가는 길: 크기 → 넘치지 않게 눌러 주는 장치 → 스피커. 배경음은 따로 나간다 */
function sfxOut(ctx, dest = ctx.destination) {
  const g = ctx.createGain(),
    c = ctx.createDynamicsCompressor(),
    p = ctx.createGain();
  c.threshold.value = -12;
  c.knee.value = 6;
  c.ratio.value = 12;
  c.attack.value = 0.002;
  c.release.value = 0.14;
  p.gain.value = SFX_POST;
  g.connect(c);
  c.connect(p);
  p.connect(dest);
  g.post = p;
  return g;
}
/* 지금 필요한 소리: 든 무기(합공은 그 안의 둘까지) · 맞음 · 쓰러짐 · 그 밖(05i의 sfxMore). 아닌 것은 버린다.
   적은 차례대로 만든다: 느린 휴대폰에서도 첫 발에 소리가 나게 무기부터, 저마다 한 벌씩 먼저 */
function sfxNeed() {
  const n = LOW ? 1 : 3,
    want = {},
    on = G && G.weapons,
    add = (k, m = n) => (want[k] = Math.max(want[k] || 0, Math.min(n, SFX_TUNED[sfxBase(k)] ? 1 : m)));
  SX.key = sfxKey();
  if (on)
    for (const w of wAll()) {
      if (SFX_CUE[w.id] || !sfxLv(w.id)) continue;
      const e = w.evo && !w.kids ? '+' : '';
      add(w.id + e, w.kids ? 2 : n);
      const L = SFX_LAND[w.id];
      if (L) add(L + (w.evo ? '+' : ''), 2);
    }
  add('hit');
  add('crit');
  sfxRestNeed(add, true); // v0.61 구슬 · 레벨업 · 단추
  if (on) {
    add(trGore() ? 'kill' : 'killsoft');
    add('killghost', 2);
    add('killhard', 2);
    add('killdoll', 1);
    sfxMore(add); // v0.60
  }
  sfxRestNeed(add, false);
  if (SX.demo) add('inkshot', 1);
  for (const k in SX.ask)
    if (!want[k]) {
      delete SX.ask[k];
      delete SX.buf[k];
      delete SX.tone[k];
      SX.got = SX.got.filter(q => q[0] !== k);
    }
  for (const k in SX.late) if (!want[k]) delete SX.late[k];
  SX.q = [];
  for (let i = 1; i <= 3; i++)
    for (const k in want)
      if (i <= want[k] && (!(SX.ask[k] >= i) || (SFX_TUNED[sfxBase(k)] && SX.tone[k] !== SX.key))) {
        const id = sfxBase(k);
        // v0.61 일꾼이 없으면 05j의 소리는 창이 떠 있는 동안이나 이미 놓쳤을 때만 만든다(싸움 중에 화면이 멈칫거리지 않게)
        if (SX.w === null && G && !modal && SFX_REST.test(id) && !SX.late[k]) continue;
        const f = WD[id] && WD[id].fuse,
          q = [k, id, i, k !== id || !!f, f ? [f.a, f.b] : null, SX.key];
        // 이미 한 번 놓친 소리(막 얻은 무기, 막 나온 보스)는 맨 앞으로
        if (i === 1 && SX.late[k]) SX.q.unshift(q);
        else SX.q.push(q);
      }
}
/* 일꾼에게는 둘씩만 맡긴다: 만들 것이 백 가지쯤이라, 한꺼번에 맡기면 막 얻은 무기가 줄 끝에서 몇 초를 기다린다 */
function sfxFeed() {
  if (SX.w === undefined) SX.w = sfxWorker();
  while (SX.w && SX.q.length && SX.open < 2) {
    const q = SX.q.shift();
    sfxAsked(q);
    if (!SX.open++) SX.heard = SX.t;
    SX.w.postMessage(q);
  }
}
function sfxAsked([k, id, i, , , key]) {
  SX.ask[k] = i;
  if (SFX_TUNED[id]) SX.tone[k] = key;
}
/* 일꾼을 못 쓰게 됨(막아 둔 브라우저, 대답이 없음): 받지 못한 것까지 처음부터 여기서 만든다 */
function sfxLost() {
  try {
    SX.w.terminate();
  } catch (e) {}
  Object.assign(SX, {w: null, open: 0, ask: {}, buf: {}, tone: {}, got: [], q: [], wait: 0});
}
/* 책들을 하나로 잇는다: 만드는 도구(05f) · 무기(05g) · 연장(05g1) → 기술(05g2) · 괴물과 펫(05g3) · 나머지(05g4). 이것도 글째로 넘어가므로 바깥의 이름을 쓰지 않는다 */
function sfxWhole(maker, book, kit, ...more) {
  const M = maker(),
    B = book(M),
    K = kit(M, B);
  for (const f of more) Object.assign(B.R, f(M, B, K));
  return B;
}
const sfxBooks = () => [sfxMaker, sfxBook, sfxKit, sfxSkills, sfxFoes, sfxRest];
/* 만드는 계산(05f·05g…)을 글로 넘겨 일꾼을 세운다. 못 세우면 null → 한 장면에 하나씩 */
function sfxWorker() {
  try {
    if (typeof Worker !== 'function' || typeof Blob !== 'function') return null;
    const u = URL.createObjectURL(
        new Blob([`const B=(${sfxWhole})(${sfxBooks().join(',')});onmessage=e=>{const [k,id,s,evo,p,key]=e.data,r=B.make(id,s,evo,p,key);postMessage([k,r.b,r.l],[r.b.buffer])}`], {type: 'text/javascript'})
      ),
      w = new Worker(u);
    w.onmessage = e => sfxGot(...e.data);
    w.onerror = () => SX.w === w && sfxLost();
    return w;
  } catch (e) {
    return null;
  }
}
function sfxMakeOne() {
  const q = SX.q.shift(),
    [k, id, s, evo, pair, key] = q;
  if (!SX.book) SX.book = sfxWhole(...sfxBooks());
  sfxAsked(q);
  const r = SX.book.make(id, s, evo, pair, key);
  sfxOpen(k, r.b, r.l);
}
function sfxGot(k, b, l) {
  SX.open = Math.max(0, SX.open - 1);
  SX.heard = SX.t;
  // 먼저 놓친 소리(막 얻은 무기)를 앞에
  if (SX.late[k]) SX.got.unshift([k, b, l]);
  else SX.got.push([k, b, l]);
}
/* 만든 숫자를 소리 장치가 틀 수 있는 모양으로 */
function sfxOpen(k, b, l) {
  if (!AC || !SX.ask[k]) return; // 만드는 사이 무기가 바뀜
  const a = AC.createBuffer(1, b.length, SFX_SR),
    id = sfxBase(k),
    lv = sfxLv(id);
  a.getChannelData(0).set(b);
  if (SFX_TUNED[id]) SX.buf[k] = []; // 새 조의 것이 오면 앞의 것과 바꾼다
  (SX.buf[k] = SX.buf[k] || []).push({a, g: Math.pow(10, ((k !== id && lv.length > 1 ? lv[1] : lv[0]) - l) / 20)});
  const p = SX.late[k];
  if (p) {
    delete SX.late[k];
    if (AC.currentTime - p.t < sfxWait(id)) sfx(id, p.x, k !== id, p.demo, p.rate);
  }
}
/* v0.60 자리를 양보하는 차례: 0 맞고 쓰러짐 → 1 무기 → 2 기술 · 펫 · 탄 → 3 보스 · 경고 · 궁극 오의 · 나.
   자리가 차면 낮은 것부터 물러나고, 높은 것은 낮은 것 때문에 끊기지 않는다 */
const sfxWait = id => (/^([vuhs]_|morph|fall)/.test(id) ? 1 : /^[cexw]_/.test(id) ? 0.5 : 0.2), // 길거나 드문 것은 조금 늦게 나도 된다(초)
  SFX_TOP = {morph: 1, fall: 1, ouch: 1, revival: 1},
  SFX_RK = {};
function sfxRank(id) {
  if (SFX_RK[id] === undefined) SFX_RK[id] = SFX_REST.test(id) ? sfxRestRank(id) : SFX_SMALL[id] ? 0 : id === 'b_shot' || /^p_/.test(id) ? 2 : SFX_TOP[id] || /^[vbku]_/.test(id) ? 3 : SFX_CUE[id.replace(/_land$/, '')] ? 2 : 1;
  return SFX_RK[id];
}
/* 나던 소리를 살며시 거둔다(slow = 잦아드는 빠르기) */
function sfxCut(p, slow = 0.008) {
  SX.play.splice(SX.play.indexOf(p), 1);
  try {
    p.g.gain.setTargetAtTime(0, SX.t, slow);
    p.s.stop(SX.t + slow * 6);
  } catch (e) {}
}
/* 소리 하나를 낸다. x는 싸움터의 가로 자리(왼쪽·오른쪽으로 조금 치우침), evo는 진화한 무기 · 보스의 긴 목소리 · 넓은 경고 · 큰 순간,
   demo는 창이 떠 있어도 냄(창과 단추의 소리 w_는 늘 그렇다), rate는 높이와 빠르기(보스의 모습, 쓰러질 때, 이어 주운 구슬) */
function sfx(id, x, evo, demo, rate = 1) {
  if (SFX_SELF.test(id)) SX.ui = SX.t; // 이 단추는 제 소리가 있다(sfxTap)
  // v0.80 쓰러뜨린 직후에 뜨는 창은 마무리가 보일 때까지 숨어 있다(show): 그 창의 소리도 함께 늦춘다
  if (SFX_WAIT.test(id) && SX.live && hfWait() > 0.05) {
    SX.then = {id, evo, rate, at: SX.t + hfWait(), any: true};
    return false;
  }
  if (!SX.live || (modal && !demo && !id.startsWith('w_'))) return false;
  const k = evo ? id + '+' : id,
    t = SX.t,
    was = SX.last[id],
    gap = was === undefined ? 9 : t - was;
  if (gap < (SFX_GAP[k] || SFX_GAP[id] || 0.085)) return false;
  const B = SX.buf[k];
  if (!B || !B.length) {
    // 막 얻은 무기: 곧바로 만들게 하고, 다 되면 늦지 않은 때만 낸다(sfxOpen)
    SX.late[k] = {t: AC.currentTime, x, demo, rate};
    if (!SX.ask[k]) SX.wait = 0;
    return false;
  }
  if (SFX_WIN[id] && !sfxWindow(id, evo, rate)) return false;
  const rank = sfxRank(id),
    boom = /_land$|^b_/.test(id);
  SX.play = SX.play.filter(p => p.end > t);
  if (rank > 1) {
    const same = SX.play.filter(p => p.id === id);
    if (same.length >= SFX_SAME) sfxCut(same[0]);
  }
  // v0.61 줍는 소리는 짧고 작아, 다른 소리와 다투지 않게 자리 셋을 따로 둔다. 셋이 다 차면 앞의 구슬이 비켜 주고, 구슬이 없으면 가장 오래된 것
  const pick = !rank && id.startsWith('i_');
  if (pick) {
    const L = SX.play.filter(p => p.pick);
    if (L.length >= 3) {
      const g = L.find(p => p.id === 'i_gem') || (id !== 'i_gem' && L[0]);
      if (!g) return false;
      sfxCut(g);
    }
  }
  // 자리가 없으면: 나보다 낮은 차례 가운데 가장 낮고 오래된 것 → 같은 차례의 여운(0.35초 지난 것) → 나가는 소리를 낼 때는 막 터진 소리도.
  // 길고 잦은 폭발음이 자리를 다 차지해 다른 무기가 조용해지지 않게(절약 모드는 자리가 반)
  else if (SX.play.filter(p => !p.pick).length >= (LOW ? SFX_MAX / 2 : SFX_MAX)) {
    let q = null;
    for (const p of SX.play) if (!p.pick && p.rank < rank && (!q || p.rank < q.rank)) q = p;
    if (!q && rank) q = SX.play.find(p => p.rank === rank && t - p.t > 0.35);
    if (!q && rank && !boom) q = SX.play.find(p => p.rank === rank && p.boom && t - p.t > 0.1);
    if (!q) return false;
    sfxCut(q);
  }
  SX.last[id] = t;
  const o = B[(SX.r() * B.length) | 0],
    spd = (SFX_TUNED[id] ? 1 : 0.95 + SX.r() * 0.1) * rate, // 음이 있는 소리는 배경음과 어긋나지 않게 흔들지 않는다
    // 이어지면 조금씩 작게, 한꺼번에 몰리면 나눠 갖는다(기술과 보스는 저희끼리만 나눈다: 맞는 소리 때문에 작아지지 않게. 줍는 소리는 남을 줄이지 않는다)
    near = SX.play.reduce((n, p) => n + (t - p.t < 0.12 && (rank < 2 || p.rank > 1) && (pick || !p.pick) ? 1 : 0), 0);
  let v = id === 'ouch' ? 1 : Math.min(1, 0.62 + 0.38 * gap) / (1 + 0.2 * near);
  // v0.60 보스 · 경고 · 내가 맞는 소리가 막 났으면 무기와 맞는 소리는 한 걸음 물러난다(위험한 순간이 가장 또렷하게, 소리가 늘어도 시끄럽지 않게)
  if (rank < 2 && SX.play.some(p => p.rank === 3 && t - p.t < 0.4)) v *= rank ? 0.75 : 0.6;
  if (SFX_SMALL[id]) {
    // 맞는 소리가 몇 초씩 쉼 없이 이어지면 반쯤까지 물러난다(그보다 작으면 배경음에 묻힌다). 잠깐 쉬면 돌아온다
    SX.busy = SX.busy * Math.exp((SX.busyT - t) / 1.2) + 1;
    SX.busyT = t;
    v = Math.max(0.45, v / (1 + Math.max(0, SX.busy - 4) * 0.075));
  }
  try {
    const s = AC.createBufferSource(),
      g = AC.createGain();
    s.buffer = o.a;
    s.playbackRate.value = spd;
    g.gain.value = o.g * v;
    s.connect(g);
    const pan = x === undefined || !G || !G.P ? 0 : Math.max(-0.55, Math.min(0.55, (x - G.P.x) / 220));
    if (pan && AC.createStereoPanner) {
      const p = AC.createStereoPanner();
      p.pan.value = pan;
      g.connect(p);
      p.connect(SX.out);
    } else g.connect(SX.out);
    s.start(t);
    SX.play.push({s, g, t, end: t + o.a.length / SFX_SR / spd, id, k, rank, boom, pick});
  } catch (e) {
    return false;
  }
  return true;
}
const SFX_SMALL = {hit: 1, crit: 1, kill: 1, killsoft: 1, killghost: 1, killhard: 1, killdoll: 1};
/* 이번 장면에 나간 무기와 기술 */
function sfxUse(used) {
  if (!SX.live) return;
  for (const id of used) {
    if ((SFX_TOUCH[id] && !id.startsWith('f_')) || SFX_BEAT[id] || !sfxLv(id)) continue;
    const w = G.weapons.find(w => w.id === id);
    sfx(id, undefined, !!(w && w.evo && !w.kids));
  }
}
/* 합공 안의 두 무기: 그 안에서 나간 것도 소리를 낸다 */
function sfxKid(k) {
  if (SX.live && SFX_LV[k.id] && !SFX_TOUCH[k.id] && !SFX_BEAT[k.id]) sfx(k.id, undefined, true);
}
/* burn = 뒤에 이어지는 불·독·장판의 피해: 닿은 것이 아니므로 맞는 소리만(등불의 원처럼 장판이 곧 기술인 것은 제 소리도) */
function sfxHit(e, crit, burn) {
  if (!SX.live) return;
  const by = SFX_TOUCH[HSRC || CUR_SRC],
    src = burn && by !== 'lampring' ? null : by;
  if (src && SX.t - (SX.last[src] ?? -9) > (SFX_GAP[src] || 0.085)) {
    const w = wAll().find(w => w.id === src);
    if (w) sfx(src, e.x, !!w.evo);
  }
  sfx(crit ? 'crit' : 'hit', e.x);
}
function sfxKill(e) {
  if (!SX.live) return;
  const [how, , add] = trLeaveOf(e.kind, e.spr);
  let k = add === 'cog' ? 'killhard' : SFX_KILL[how] || 'killghost'; // cog = 톱니를 흘리는 증기 인간
  if (k === 'kill' && !trGore()) k = 'killsoft';
  // 쓰러지는 소리들은 틈 하나를 나눠 쓴다
  if (SX.t - (SX.last._kill ?? -9) < SFX_GAP.kill) return;
  if (sfx(k, e.x)) SX.last._kill = SX.t;
}
/* 터지는 자리. 궁극 오의는 직업마다, 성좌의 부름(양의 불비)은 05g4의 것 */
function sfxLand(src, x) {
  const L = src === 'ult' ? `u_${G.cid}_land` : src === 'call' ? 'c_land' : SFX_LAND[src];
  if (!SX.live || !SFX_LV[L]) return;
  const w = G.weapons.find(w => w.id === src);
  sfx(L, x, !!(w && w.evo));
}
/* 앱을 바꿔 화면이 가려질 때: 나던 소리를 거둔다(돌아왔을 때 정지 창 위로 남은 여운이 나지 않게) */
function sfxHush() {
  for (const p of SX.play)
    try {
      p.s.stop(0);
    } catch (e) {}
  SX.play = [];
}
/* 설정의 막대를 놓으면 잉크 탄환 소리로 크기를 들려준다 */
function sfxDemo() {
  SX.demo = true;
  SX.wait = 0;
  sfxTick();
  delete SX.last.inkshot;
  sfx('inkshot', undefined, false, true);
}
