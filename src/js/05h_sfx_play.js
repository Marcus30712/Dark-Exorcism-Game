/* ======================= v0.58 효과음 3/3 — 트는 장치 =======================
   엔진이 부르는 것: sfxTick(장면마다 한 번) · sfxUse(이번에 나간 무기들) · sfxHit(맞음) · sfxKill(쓰러짐) · sfxLand(터짐) · sfx(이름표)
   규칙을 읽기만 한다. 게임 난수(rand)를 쓰지 않고, 소리 장치(AC)가 없거나 꺼져 있으면 아무것도 하지 않는다.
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
const SFX_MAX = 12, // 한꺼번에 나는 소리(절약 모드는 절반)
  SFX_SR = 32000,
  SFX_POST = 0.535; // 눌러 주는 장치가 저절로 키우는 만큼(1.87배)을 되돌린다. sfx_play.py가 잰다
const SX = {
  live: false, // 지금 소리를 낼 수 있나(장면마다 한 번 봄)
  t: 0, // 소리 장치의 시계(장면마다 한 번 읽음)
  buf: {}, // 이름표 → [{a: 소리, g: 크기}] 만들어 둔 것
  ask: {}, // 이름표 → 만들어 달라고 한 수
  q: [], // 일꾼이 없을 때 차례를 기다리는 것
  got: [], // 일꾼이 다 만들어 보낸 것(한 장면에 하나씩 푼다)
  last: {}, // 이름표 → 마지막으로 난 때
  play: [], // 지금 나는 소리
  late: {}, // 아직 못 만들어 놓친 소리: 0.2초 안에 다 되면 그때라도 낸다
  busy: 0, // 요즘 1초 남짓 동안 난 맞는 소리의 수(차츰 잊음)
  busyT: 0,
  wait: 0,
  out: null,
  vol: -1,
  w: undefined, // 배경 일꾼(null이면 못 씀)
  open: 0, // 일꾼에게 맡기고 아직 받지 못한 수
  heard: 0, // 일꾼이 마지막으로 대답한 때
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
  if (SX.vol !== meta.set.vol) {
    SX.vol = meta.set.vol;
    if (!SX.out) SX.out = sfxOut(AC);
    SX.out.gain.value = SX.vol / 70;
  }
  if (SX.w && SX.open > 0 && SX.t - SX.heard > 4) sfxLost(); // 4초째 대답이 없는 일꾼은 죽은 것으로 본다
  if (--SX.wait <= 0) {
    SX.wait = 15;
    sfxNeed();
  }
  if (SX.got.length) sfxOpen(...SX.got.shift());
  else if (SX.q.length) sfxMakeOne();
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
/* 지금 필요한 소리: 든 무기(합공은 그 안의 둘까지) · 맞음 · 쓰러짐. 아닌 것은 버린다.
   적은 차례대로 만든다: 느린 휴대폰에서도 첫 발에 소리가 나게 무기부터, 저마다 한 벌씩 먼저 */
function sfxNeed() {
  const n = LOW ? 1 : 3,
    want = {},
    on = G && G.weapons;
  if (on)
    for (const w of wAll()) {
      if (!sfxLv(w.id)) continue;
      const e = w.evo && !w.kids ? '+' : '';
      want[w.id + e] = w.kids ? Math.min(n, 2) : n;
      const L = SFX_LAND[w.id];
      if (L) want[L + (w.evo ? '+' : '')] = Math.min(n, 2);
    }
  want.hit = want.crit = n;
  if (on) {
    want[trGore() ? 'kill' : 'killsoft'] = n;
    want.killghost = want.killhard = Math.min(n, 2);
    want.killdoll = 1;
  }
  if (SX.demo) want.inkshot = Math.max(1, want.inkshot || 0);
  for (const k in SX.ask)
    if (!want[k]) {
      delete SX.ask[k];
      delete SX.buf[k];
      SX.q = SX.q.filter(q => q[0] !== k);
      SX.got = SX.got.filter(q => q[0] !== k);
    }
  for (const k in SX.late) if (!want[k]) delete SX.late[k];
  for (let i = 1; i <= 3; i++)
    for (const k in want)
      if (i <= want[k] && !(SX.ask[k] >= i)) {
        const id = sfxBase(k),
          f = WD[id] && WD[id].fuse;
        SX.ask[k] = i;
        sfxAsk([k, id, i, k !== id || !!f, f ? [f.a, f.b] : null]);
      }
}
function sfxAsk(q) {
  if (SX.w === undefined) SX.w = sfxWorker();
  if (!SX.w) return void SX.q.push(q);
  if (!SX.open++) SX.heard = SX.t;
  SX.w.postMessage(q);
}
/* 일꾼을 못 쓰게 됨(막아 둔 브라우저, 대답이 없음): 받지 못한 것까지 처음부터 여기서 만든다 */
function sfxLost() {
  try {
    SX.w.terminate();
  } catch (e) {}
  Object.assign(SX, {w: null, open: 0, ask: {}, buf: {}, got: [], wait: 0});
}
/* 만드는 계산(05f·05g)을 글로 넘겨 일꾼을 세운다. 못 세우면 null → 한 장면에 하나씩 */
function sfxWorker() {
  try {
    if (typeof Worker !== 'function' || typeof Blob !== 'function') return null;
    const u = URL.createObjectURL(
        new Blob([`const M=(${sfxMaker})(),B=(${sfxBook})(M);onmessage=e=>{const [k,id,s,evo,p]=e.data,r=B.make(id,s,evo,p);postMessage([k,r.b,r.l],[r.b.buffer])}`], {type: 'text/javascript'})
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
  const [k, id, s, evo, pair] = SX.q.shift();
  if (!SX.book) SX.book = sfxBook(sfxMaker());
  const r = SX.book.make(id, s, evo, pair);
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
  (SX.buf[k] = SX.buf[k] || []).push({a, g: Math.pow(10, ((k !== id && lv.length > 1 ? lv[1] : lv[0]) - l) / 20)});
  const p = SX.late[k];
  if (p) {
    delete SX.late[k];
    if (AC.currentTime - p.t < 0.2) sfx(id, p.x, k !== id, p.demo);
  }
}
/* 소리 하나를 낸다. x는 싸움터의 가로 자리(왼쪽·오른쪽으로 조금 치우침), demo는 창이 떠 있어도 냄 */
function sfx(id, x, evo, demo) {
  if (!SX.live || (modal && !demo)) return false;
  const k = evo ? id + '+' : id,
    t = SX.t,
    was = SX.last[id],
    gap = was === undefined ? 9 : t - was;
  if (gap < (SFX_GAP[k] || SFX_GAP[id] || 0.085)) return false;
  const B = SX.buf[k];
  if (!B || !B.length) {
    // 막 얻은 무기: 곧바로 만들게 하고, 다 되면 늦지 않은 때만 낸다(sfxOpen)
    SX.late[k] = {t: AC.currentTime, x, demo};
    if (!SX.ask[k]) SX.wait = 0;
    return false;
  }
  // 자리가 없으면 물러나는 차례: 맞는 소리·쓰러지는 소리 → 가장 오래된 여운(0.35초 지난 것) → 나가는 소리를 낼 때는 막 터진 소리도.
  // 길고 잦은 폭발음이 자리를 다 차지해 다른 무기가 조용해지지 않게(절약 모드는 여섯 자리뿐)
  const small = !!SFX_SMALL[id],
    boom = id.endsWith('_land');
  SX.play = SX.play.filter(p => p.end > t);
  if (SX.play.length >= (LOW ? SFX_MAX / 2 : SFX_MAX)) {
    let i = -1;
    if (!small) i = SX.play.findIndex(p => p.small);
    if (i < 0 && !small) i = SX.play.findIndex(p => t - p.t > 0.35);
    if (i < 0 && !small && !boom) i = SX.play.findIndex(p => p.boom && t - p.t > 0.1);
    if (i < 0) return false;
    const q = SX.play.splice(i, 1)[0];
    try {
      q.g.gain.setTargetAtTime(0, t, 0.006);
      q.s.stop(t + 0.04);
    } catch (e) {}
  }
  SX.last[id] = t;
  const o = B[(SX.r() * B.length) | 0],
    rate = 0.95 + SX.r() * 0.1,
    // 이어지면 조금씩 작게, 한꺼번에 몰리면 나눠 갖는다
    near = SX.play.reduce((n, p) => n + (t - p.t < 0.12 ? 1 : 0), 0);
  let v = Math.min(1, 0.62 + 0.38 * gap) / (1 + 0.2 * near);
  if (small) {
    // 맞는 소리가 몇 초씩 쉼 없이 이어지면 반쯤까지 물러난다(그보다 작으면 배경음에 묻힌다). 잠깐 쉬면 돌아온다
    SX.busy = SX.busy * Math.exp((SX.busyT - t) / 1.2) + 1;
    SX.busyT = t;
    v = Math.max(0.45, v / (1 + Math.max(0, SX.busy - 4) * 0.075));
  }
  try {
    const s = AC.createBufferSource(),
      g = AC.createGain();
    s.buffer = o.a;
    s.playbackRate.value = rate;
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
    SX.play.push({s, g, t, end: t + o.a.length / SFX_SR / rate, small, boom, k});
  } catch (e) {
    return false;
  }
  return true;
}
const SFX_SMALL = {hit: 1, crit: 1, kill: 1, killsoft: 1, killghost: 1, killhard: 1, killdoll: 1};
/* 이번 장면에 나간 무기 */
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
/* burn = 뒤에 이어지는 불·독·장판의 피해: 닿은 것이 아니므로 맞는 소리만 */
function sfxHit(e, crit, burn) {
  if (!SX.live) return;
  const src = !burn && SFX_TOUCH[HSRC || CUR_SRC];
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
/* 터지는 자리. 무기의 것이면 true(옛 전자음을 내지 않는다) */
function sfxLand(src, x) {
  const L = SFX_LAND[src];
  if (!L) return false;
  if (SX.live) {
    const w = G.weapons.find(w => w.id === src);
    sfx(L, x, !!(w && w.evo));
  }
  return true;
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
