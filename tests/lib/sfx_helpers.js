// v0.60 효과음 시험 도우미: 가짜 소리 장치로 난 소리를 센다. 한 번 만든 소리는 다시 쓴다(시험을 빠르게)
const EAR = {P: []}; // 난 소리: {t, k, v, rate}
function earNode() {
  return {gain: {value: 1, setTargetAtTime() {}, setValueAtTime() {}, exponentialRampToValueAtTime() {}}, connect(n) { this.to = n; return n; }};
}
function earAC() {
  return {
    state: 'running',
    currentTime: 100,
    destination: {},
    resume() { this.state = 'running'; return Promise.resolve(); },
    createGain: earNode,
    createDynamicsCompressor: () => Object.assign(earNode(), {threshold: {}, knee: {}, ratio: {}, attack: {}, release: {}}),
    createStereoPanner: () => Object.assign(earNode(), {pan: {value: 0}}),
    createBuffer(c, n) { const d = new Float32Array(n); return {length: n, getChannelData: () => d}; },
    createOscillator: () => Object.assign(earNode(), {frequency: {setValueAtTime() {}, exponentialRampToValueAtTime() {}}, start() {}, stop() {}}),
    createBufferSource: () => Object.assign(earNode(), {playbackRate: {value: 1}, start(t) { const p = {t, s: this}; EAR.P.push(p); }, stop(t) { this.stopped = t; }})
  };
}
/* 소리 장치를 처음부터. 만든 소리는 EAR.memo에 남겨 다시 쓴다 */
function earReset() {
  for (const k of ['buf', 'ask', 'last', 'late']) SX[k] = {};
  Object.assign(SX, {q: [], got: [], play: [], open: 0, heard: 0, out: null, vol: -1, wait: 0, live: false, demo: false, w: null, busy: 0});
  if (!EAR.memo) {
    const B = typeof sfxWhole === 'function' ? sfxWhole(sfxMaker, sfxBook, sfxKit, sfxSkills, sfxFoes) : sfxBook(sfxMaker()),
      M = {};
    EAR.R = B.R;
    EAR.memo = {R: B.R, make: (id, s, evo, pair) => { const k = [id, s, !!evo, pair || ''].join('|'); return M[k] || (M[k] = B.make(id, s, evo, pair)); }};
  }
  SX.book = EAR.memo;
  AC = earAC();
  muted = false;
  EAR.P.length = 0;
}
function earTick(dt = 1 / 60) {
  AC.currentTime += dt;
  sfxTick();
}
/* 지금 필요한 소리를 모두 만들 때까지 */
function earFill() {
  SX.wait = 0;
  for (let i = 0; i < 1200 && (i < 20 || SX.q.length); i++) earTick();
}
/* 무엇이 났나: sfx를 감싸 이름표를 적는다. [이름표(큰 것은 +), 높이] */
function earSpy() {
  const s0 = sfx,
    log = [];
  sfx = (id, x, evo, demo, rate) => {
    const r = s0(id, x, evo, demo, rate);
    log.push({k: id + (evo ? '+' : ''), id, r, rate: rate || 1, t: SX.t, had: !!SX.buf[id + (evo ? '+' : '')]});
    return r;
  };
  return {log, on: k => log.filter(o => o.r && (o.k === k || o.id === k)), off: () => (sfx = s0)};
}
/* 옛 전자음을 적는다. 구슬 줍는 소리와 그대로 두기로 한 것은 뺀다 */
const EAR_KEEP = new Set(['660/0.25', '880/0.12', '1320/0.18', '523/0.3', '784/0.3', '1046/0.4', '660/0.3', '990/0.3', '710/0.12', '300/0.15', '200/0.2', '660/0.1', '880/0.2', '1200/0.06', '300/0.08', '500/0.1', '440/0.4', '780/0.4', '520/0.4', '520/0.3', '780/0.3', '520/0.2', '880/0.4', '990/0.4', '200/0.4', '1000/0.1', '800/0.1', '400/0.1', '440/0.08', '700/0.12', '850/0.12', '1000/0.12', '180/0.2', '1200/0.15']);
function earBeep() {
  const s0 = snd,
    log = {};
  snd = (f, d = 0.06, t = 'square', v = 0.035) => {
    const k = Math.round(f) + '/' + d;
    if (v !== 0.012 && !EAR_KEEP.has(k)) log[k] = (log[k] || 0) + 1;
  };
  return {log, off: () => (snd = s0)};
}
function earRun(cid, list, opt = {}) {
  meta.set.story = false;
  Object.assign(meta.set, {vol: 70, gore: 'on', vfx: 'on', perf: 'high'});
  newGame(cid, null, 0, opt.diff || 'normal', 'normal', 7);
  G.queue.length = 0;
  show(null);
  G.weapons.length = 0;
  for (const id of list) {
    addWeapon(id);
    Object.assign(G.weapons[G.weapons.length - 1], {lv: 5, evo: !!opt.evo});
  }
  recompute();
  earSafe();
}
function earSafe() {
  const P = G.P;
  P.hp = P.maxHp = 1e9;
  P.xp = 0;
  P.next = 1e12;
  Object.assign(G, {anomAt: 1e9, evAt: 1e9, midDone: true, st: 30});
}
/* 한 걸음: 창을 치우고, 소리 장치와 판을 함께 돌린다 */
function earStep() {
  earTick();
  update(1 / 60);
  G.P.xp = 0;
  if (modal || G.queue.length) {
    G.queue.length = 0;
    show(null);
  }
}
/* 둘레에 괴물을 채운다 */
function earFoes(n, hp, st = 0) {
  for (let i = 0; G.enemies.length < n && i < 200; i++) {
    const a = i * 2.4 + G.enemies.length,
      e = spawnEnemy(STAGES[st].early[0], G.P.x + Math.cos(a) * 62, G.P.y + Math.sin(a) * 52);
    if (!e) break;
    e.hp = e.maxHp = hp;
  }
}
