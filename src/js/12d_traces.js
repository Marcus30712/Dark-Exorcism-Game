/* ======================= v0.54 싸움터의 흔적 — 배치·괴물의 시체·까마귀 =======================
   보이기만 한다. 자리는 hash()로만 정하고 게임 난수를 쓰지 않는다. 길을 막는 자리(obstAt)는 읽기만 한다.
   - 장면: 땅 조각(vfxChunk)을 구울 때 trBake가 새긴다. 절약 모드는 땅 조각을 쓰지 않으므로 장면도 없다
   - 폐허 토막: drawObstacles가 trRuinAt을 물어보고, 있으면 옛 그림 대신 그린다
   - 괴물의 시체: kill·bossDown → trFall → G.fallen, vfxGround가 drawFallen으로 그린다
   - 까마귀(바닷가는 갈매기): 시체에 앉아 있다가 다가가면 날아간다. 그 막에는 돌아오지 않는다 */
const TR_CELL = 190, // 장면 칸
  TR_BITC = 74, // 작은 흔적 칸
  TR_LIFE = 16,
  TR_LIFE_EL = 40,
  TR_CAP = 90,
  TR_GAP = 9;
const trOn = () => vfxLevel() !== 'off' && !(G && G.hid),
  trGore = () => trOn() && meta.set.gore !== 'off',
  trMax = () => trOn() && meta.set.gore === 'max'; // v0.55 「진하게」
TR_RUIN.forEach(L => L.sort((a, c) => a.w - c.w)); // 너비 차례: 좁은 자리에는 앞의 것만 쓴다

/* ---------- 그림 한 장(처음 쓸 때 만든다) ---------- */
/* 한 막 동안 쌓이는 것. 새 판(newGame)·다음 막·숨은 막에서 새로 만든다 */
const trState = () => ({
  fallen: [], // 쓰러진 괴물의 시체
  crows: {}, // 날아간 새
  fled: {}, // v0.55 달아난 짐승
  fresh: [], // v0.55 젖은 피
  due: [], // 새길 차례를 기다리는 자국
  blood: new Map(), // 땅에 새긴 피
  splat: {}, // 물건에 묻은 피
  gory: 0, // 옷에 묻은 피
  wet: 0, // 남은 젖은 걸음
  wetC: TRB,
  step: null
});
const TR_IMG = new Map();
function trImg(s, flip, fed) {
  fed = fed && trGore() ? TR_FEED[s.id].gash : null; // v0.55 뜯긴 사체
  const key = s.id + (flip ? '<' : '') + (trGore() ? '' : '-') + (fed ? '+' : '');
  let c = TR_IMG.get(key);
  if (c) return c;
  if (flip) {
    const a = trImg(s, false, !!fed);
    c = vfxCanvas(s.w, s.h, x => {
      x.translate(s.w, 0);
      x.scale(-1, 1);
      x.drawImage(a, 0, 0);
    });
  } else {
    const g = new TrG(s.w, s.h, !trGore());
    s.f(g);
    if (fed) for (const w of fed) g.gash(...w);
    c = g.canvas();
  }
  TR_IMG.set(key, c);
  return c;
}

/* v0.55 피가 튄 토막. hand면 벽에 손자국 */
const trHandAt = (s, tx, ty) => trGore() && !!TR_HAND[s.id] && hash(tx * 3 + 2, ty * 13 + 1) < 0.4;
function trSoaked(s, flip, lv, hand, bl = TRB) {
  const key = s.id + (flip ? '<' : '') + '*' + (lv ? lv + bl : '') + (hand ? 'h' : '');
  let c = TR_IMG.get(key);
  if (c) return c;
  c = trImg(s, flip);
  if (hand) {
    const a = c,
      [hx, hy] = TR_HAND[s.id];
    c = vfxCanvas(s.w, s.h, x => {
      x.drawImage(a, 0, 0);
      x.globalCompositeOperation = 'source-atop'; // 벽 밖으로 나가지 않게
      TR_HANDS.forEach((r, j) => {
        for (let i = 0; i < r.length; i++)
          if (r[i] !== '.') {
            x.fillStyle = r[i] === 'f' ? TRB6 : TRB5;
            x.fillRect(flip ? s.w - 1 - hx - i : hx + i, hy + j, 1, 1);
          }
      });
    });
  }
  if (lv) c = blSoak(c, lv, s.id.length + s.w, 0.25, false, bl);
  TR_IMG.set(key, c);
  return c;
}

/* ---------- 배치 ---------- */
const TR_AT = new Map();
/* 칸 (gx, gy)의 장면. 장애물이 선 자리는 비켜 놓고(여섯 번까지), 칸을 넘지 않아 장면끼리 겹치지 않는다. 이웃 칸과는 다른 장면 */
function trSceneAt(si, gx, gy) {
  const key = si * 1e8 + (gx + 5000) * 1e4 + gy + 5000;
  let q = TR_AT.get(key);
  if (q !== undefined) return q;
  q = null;
  const L = TR_SCENE[si];
  if (L && L.length && (gx || gy) && hash(gx * 5 + 11, gy * 9 - 3) < 0.72) {
    const n = L.length,
      k = hash(gx * 3 + 1, gy * 7 + 2) < 0.5 ? 0 : 1,
      s = L[(((gx * 2 + gy * 3 + k) % n) + n) % n];
    for (let t = 0; t < 8 && !q; t++) {
      const x = Math.round(gx * TR_CELL + 4 + hash(gx + 2 + t * 31, gy) * (TR_CELL - 8 - s.w)),
        y = Math.round(gy * TR_CELL + 4 + hash(gx, gy + 2 + t * 17) * (TR_CELL - 8 - s.h));
      let free = true;
      for (let j = Math.floor(y / OT) - 1; free && j <= Math.floor((y + s.h + 24) / OT); j++)
        for (let i = Math.floor(x / OT) - 1; free && i <= Math.floor((x + s.w) / OT); i++) {
          const o = obstAt(i, j);
          if (o && o.x > x - 4 && o.x < x + s.w + 4 && o.y > y + 3 && o.y < y + s.h + 14) free = false; // 아래쪽 14칸: 서 있는 물건의 키에 가리지 않게
        }
      if (free) q = {s, x, y, flip: hash(gx + 7, gy + 5) < 0.5, fed: !!TR_FEED[s.id] && hash(gx * 17 + 3, gy * 5 + 9) < 0.6}; // v0.55 fed 뜯는 짐승이 있음
    }
  }
  if (TR_AT.size > 900) TR_AT.clear();
  TR_AT.set(key, q);
  return q;
}
/* 땅 조각에 새기기: 조각에 걸친 장면을 모두(이웃 조각과 이어진다) */
function trBake(g, si, ox, oy) {
  if (!trOn()) return;
  const E = VFX_CH;
  trBakeScenes(g, si, ox, oy, E);
  blBake(g, si, ox / E, oy / E); // v0.55 마른 피
}
function trBakeScenes(g, si, ox, oy, E) {
  for (let gy = Math.floor(oy / TR_BITC) - 1; gy <= Math.floor((oy + E) / TR_BITC); gy++)
    for (let gx = Math.floor(ox / TR_BITC) - 1; gx <= Math.floor((ox + E) / TR_BITC); gx++) {
      if (hash(gx * 13 + 5, gy * 3 + 8) > 0.3) continue;
      const s = TR_BIT[Math.floor(hash(gx + 4, gy * 6) * TR_BIT.length)],
        x = Math.round(gx * TR_BITC + hash(gx, gy + 11) * (TR_BITC - s.w)),
        y = Math.round(gy * TR_BITC + hash(gx + 11, gy) * (TR_BITC - s.h));
      if (x < ox + E && y < oy + E && x + s.w > ox && y + s.h > oy) g.drawImage(trImg(s, hash(gx, gy) < 0.5), x - ox, y - oy);
    }
  for (let gy = Math.floor(oy / TR_CELL); gy <= Math.floor((oy + E) / TR_CELL); gy++)
    for (let gx = Math.floor(ox / TR_CELL); gx <= Math.floor((ox + E) / TR_CELL); gx++) {
      const q = trSceneAt(si, gx, gy);
      if (q && q.x < ox + E && q.y < oy + E && q.x + q.s.w > ox && q.y + q.s.h > oy) g.drawImage(trImg(q.s, q.flip, q.fed), q.x - ox, q.y - oy);
    }
}
/* 길을 막는 물건 대신 설 폐허 토막. 그림이 부딪히는 너비보다 양쪽 5칸 넘게 넓으면 쓰지 않는다 */
function trRuinAt(si, tx, ty, o) {
  if (!trOn() || hash(tx * 7 + 3, ty * 11 + 9) > 0.7) return null;
  const L = TR_RUIN[si];
  let n = 0;
  while (L && n < L.length && L[n].w <= 2 * (o.r + 5)) n++;
  return n ? L[(((tx + ty * 2 + (hash(tx >> 1, ty) < 0.5 ? 0 : 1)) % n) + n) % n] : null;
}
function drawRuin(s, o, flip, lv, hand, bl) {
  const x = R(o.x - s.w / 2);
  b.fillStyle = 'rgba(0,0,0,0.35)';
  b.fillRect(x + 2, R(o.y) + 1, s.w - 4, 3);
  b.drawImage(lv || hand ? trSoaked(s, flip, lv, hand, bl) : trImg(s, flip), x, R(o.y) - s.h + 5);
}

/* ---------- 괴물이 남기는 것 ---------- [남기는 법, 바닥에 밴 색, 덧붙임]
   side 옆으로 누움 · flat 납작 엎드림 · sprawl 네발짐승이 다리를 벌리고 주저앉음 · stone 돌로 굳음 ·
   cloth 빈 옷자락 · robe 큰 옷과 물건 · scorch 스러진 빛 · ash 재 · wax 촛농 · log 나무토막 · doll 인형 조각 · tuft 털 뭉치 · planks 판자와 흙 */
const TR_GOO = '#232b10',
  TR_INK = '#120e18',
  TR_SOUL = '#182c3a';
const TR_LEAVE = {
  wisp: ['scorch', TR_SOUL], soot: ['ash', '#0c0a0e'], imp: ['side', TRB], rat: ['flat', TRB], fox: ['flat', TRB], wolf: ['flat', TRB], grim: ['flat', TR_INK], banshee: ['cloth'],
  merrow: ['side', TRB], fish: ['flat', TRB], mermaid: ['side', TRB], whitelady: ['cloth'], pilgrim: ['cloth'], ghostHat: ['cloth', 0, 'hat'], maggot: ['flat', TR_GOO], leech: ['flat', TRB],
  kobold: ['side', TRB], krampus: ['side', TRB], perchten: ['side', TRB], harpy: ['flat', TRB, 'feather'], albatross: ['flat', TRB, 'feather'], owl: ['flat', TRB, 'feather'], candle: ['wax', '#26302c'],
  boundsoul: ['cloth', 0, 'chain'], bat: ['flat', TRB], redcap: ['side', TRB], ghoul: ['side', TR_GOO], barghest: ['sprawl', TR_INK], gevaudan: ['sprawl', TRB], whale: ['flat', TRB], monk: ['robe', TR_INK],
  lambton: ['flat', TR_GOO], rubezahl: ['stone', '#1c1e24'], hound: ['sprawl', '#141a2c'], radiantboy: ['scorch', '#29291b'], masker: ['side', TRB], ghost: ['cloth', 0, 'chain'], giant: ['side', TRB], tiger: ['side', TRB],
  bear: ['side', TRB], goblin: ['side', TR_INK], serpent: ['flat', TR_GOO], child: ['doll'], evt: ['side', TRB], jack: ['side', TRB], werewolf: ['side', TRB], boar: ['sprawl', TRB], lobster: ['flat', '#182630'],
  changeling: ['log'], reddeath: ['robe', TRB, 'mask'], creature: ['side', TRB], skoll: ['sprawl', TRB], burnman: ['side', '#0e0a0c', 'ember'], jester: ['side', TRB], hyde: ['side', TRB], lady: ['robe', '#17131a'],
  huntsman: ['side', TRB], seaserpent: ['flat', '#182630'], nightmare: ['sprawl', TR_INK], steamman: ['side', '#08080e', 'cog'], trollking: ['stone', '#1c1e24'], roc: ['flat', TRB, 'feather'], reaper: ['robe', TR_INK, 'scythe'], tallshade: ['robe', '#0c0a0c']
};
const TR_LEAVE_ID = {hwama: ['ash', '#0c0a0c', 'ember'], gomsaekki: ['tuft'], gravedead: ['side', TR_GOO], bounty: ['sprawl', TRB]};
const TR_LEAVE_SPR = {bk_box: ['planks', '#1c140e']}; // 그림만 바꿔 부르는 것(백작의 흙 상자)
const trLeaveOf = (id, spr) => TR_LEAVE_SPR[spr] || TR_LEAVE_ID[id] || TR_LEAVE[EN[id].t] || ['side', TRB];
const TR_RAG = [
  ['....ccc.......', '..ccCCCcc.....', '.cCCDCCCCCcc..', 'cCDDCCDDCCCCc.', '.DCCDDCCDDCDD.', '..DDD.DDDD.D..'],
  ['......cc......', '....cCCCc..cc.', '.cccCDCCCccCc.', 'cCCCDDCCCDCCc.', 'cDCCCDDCDDCD..', '.DDD.DDDD.....'],
  ['.cc...........', 'cCCcc..ccc....', 'cCDCCccCCCcc..', '.DCCDCCCDCCCcc', '..DDCCDDDCCDCc', '....DDD..DDDD.']
];
/* 지금 모습의 그림: 보스는 마지막 단계의 모습 */
function trFallSrc(e) {
  const S = e.boss && BIG[e.kind];
  if (S && (e.p2 || !B4[e.kind])) return ((e.p2 === 2 && S.p3) || (e.p2 && S.p2) || S.p1)[0];
  if (e.boss && B4[e.kind]) return B4[e.kind][0];
  return ESPR2[e.spr2 || e.kind] ? ESPR2[e.spr2 || e.kind][0] : ESPR[e.spr] || ESPR[e.kind];
}
/* 몸 말고 남는 것(핏자국·옷자락·재…)을 그린 판. 몸은 trFallImg가 위에 얹는다 */
function trFallArt(id, src, spr, dry, burn) {
  const s = src || ESPR[id],
    [how, bl, add] = trLeaveOf(id, spr),
    m = Math.max(s.w, s.hgt),
    big = m > 26,
    g = new TrG(m + (big ? 26 : 16), Math.round(m * 0.74) + (big ? 16 : 10)),
    cx = g.w / 2,
    cy = g.h / 2 + 1,
    sd = id.length + s.w,
    A = EN[id].A || '#6a5a50',
    body = how === 'side' || how === 'flat' || how === 'sprawl' || how === 'stone';
  if (body && burn) g.blot(cx, cy + 1, g.w * 0.34, g.h * 0.24, '#141014', sd, '#0a080a');
  else if (body && dry) ;
  else if (body) g.blot(cx, cy + 1, g.w * 0.4, g.h * 0.3, bl, sd, trDk(bl, 0.35)).dots(cx, cy, big ? 22 : 9, g.w * 0.44, bl, sd);
  else if (how === 'scorch' || how === 'ash') g.blot(cx, cy, s.w * 0.6 + 2, s.w * 0.34 + 1, bl, sd, trDk(bl, 0.5)).dots(cx, cy, 10, s.w * 0.7, bl, sd);
  else if (how === 'wax') g.blot(cx, cy, 6, 3, bl, sd, trLt(bl, 0.12));
  else if (how === 'cloth' || how === 'tuft') {
    const c = pxMix(A, '#2a2733', big ? 0.7 : 0.62);
    if (big) g.heap(cx - 19, cy - 8, 38, 17, c, sd % 9);
    else g.rows(Math.round(cx - 7), Math.round(cy - 3), TR_RAG[(id.length + id.charCodeAt(1)) % 3], {c: trLt(c, 0.1), C: trDk(c, 0.18), D: trDk(c, 0.5)});
  } else if (how === 'robe') {
    const c = {reddeath: '#5a1e26', lady: '#4e1a24', tallshade: '#1e1a24', reaper: '#211d28', monk: '#2a2433'}[EN[id].t] || '#2a2433';
    const hw = m * 0.36,
      hh = m * 0.3,
      t = EN[id].t;
    g.blot(cx, cy + 2, g.w * 0.38, g.h * 0.3, bl, sd, trDk(bl, 0.4));
    if (t === 'tallshade') g.heap(cx - hw * 0.9, cy - hh * 0.1, hw * 1.7, hh * 0.7, '#5a1e26', 3); // 망토의 붉은 안감
    g.heap(cx - hw, cy - hh * 0.62, hw * 2, hh, c, sd % 7).heap(cx - hw * 0.4, cy - hh * 0.2, hw * 1.2, hh * 0.66, trLt(c, 0.05), (sd + 3) % 7);
    if (t === 'monk') g.l(cx + 14, cy - 6, cx + 22, cy - 2, '#8a6c34', 2).r(cx + 21, cy - 4, 3, 2, '#a49c86');
    if (t === 'lady') g.rows(cx - hw - 2, cy - 4, ['y.y.y', 'yyyyy', 'YYYYY'], {y: '#8a6c34', Y: '#5a4624'});
    if (t === 'reaper') g.wheel(cx + hw, cy + 4, 9, 0.5, '#54402e').e(cx - hw * 0.8, cy + 5, 6, 2, '#1c1820').r(cx - hw * 0.8 - 3, cy + 1, 6, 4, '#1c1820'); // 수레바퀴와 챙 넓은 모자
  } else if (how === 'log') {
    // 요정이 사람 대신 두고 간 나무토막과 부서진 요람
    g.r(cx - 16, cy - 4, 26, 8, '#54422e').r(cx - 16, cy - 4, 26, 1, '#705c40').r(cx - 16, cy + 2, 26, 2, '#36291c').e(cx + 11, cy, 3, 4, '#7e6a4c').e(cx + 11, cy, 1.4, 2, '#54422e').l(cx - 14, cy - 1, cx + 5, cy, '#443522');
    g.r(cx - 12, cy - 5, 5, 2, '#44603a').r(cx - 3, cy - 5, 7, 2, '#3a5432').r(cx - 6, cy + 1, 3, 2, '#44603a').l(cx - 20, cy + 8, cx - 6, cy + 10, '#64482e', 2).l(cx + 4, cy + 9, cx + 16, cy + 6, '#64482e', 2);
  } else if (how === 'planks')
    g.blot(cx, cy + 1, 13, 5, bl, sd, trLt(bl, 0.08)).beam(cx - 12, cy + 2, cx - 1, cy - 3, '#4a3626', 2).beam(cx - 3, cy + 4, cx + 11, cy + 1, '#5a4430', 2).beam(cx + 2, cy - 4, cx + 10, cy - 1, '#3e2e22', 2).rubble(cx, cy + 2, 6, 7, ['#3a2a1e', '#2c2018'], sd);
  else if (how === 'doll') g.r(cx - 8, cy - 3, 7, 6, '#54402e').r(cx - 8, cy - 3, 7, 1, '#705842').l(cx - 1, cy - 3, cx + 3, cy - 6, '#705842').r(cx + 7, cy + 2, 4, 2, '#6e4a5e').r(cx + 3, cy, 3, 1, '#6e4a5e');
  if (add === 'hat') g.r(cx + 3, cy - 6, 5, 4, '#1c1820').r(cx + 1, cy - 2, 9, 1, '#1c1820').r(cx + 3, cy - 3, 5, 1, '#4e1a20');
  if (add === 'chain') for (let i = 0; i < (big ? 14 : 6); i++) g.d(cx - (big ? 18 : 9) + i * (big ? 2.6 : 3), cy + 3 + (i % 2) + (big ? Math.sin(i) * 3 : 0), '#6e7280');
  if (add === 'mask') for (const [dx, dy, c] of [[0.3, 0.02, '#9a917a'], [-0.34, 0.1, '#8a6c34'], [0.08, 0.2, '#7e828e']]) g.e(cx + m * dx, cy + m * dy, 4, 3, c).d(cx + m * dx - 1, cy + m * dy, '#1a1014').d(cx + m * dx + 2, cy + m * dy, '#1a1014').r(cx + m * dx - 1, cy + m * dy + 2, 3, 1, trDk(c, 0.4)); // 벗겨진 가면들
  if (add === 'scythe') g.l(cx - 24, cy + 8, cx + 18, cy - 8, '#54402e', 2).p([[cx + 16, cy - 10], [cx + 26, cy - 6], [cx + 28, cy + 2], [cx + 22, cy - 4], [cx + 15, cy - 6]], '#7e828e');
  if (add === 'ember') for (let i = 0; i < 12; i++) g.u.d(cx + (hash(i, 3) - 0.5) * g.w * 0.6, cy + (hash(i, 5) - 0.5) * g.h * 0.5, i % 3 ? '#a8481c' : '#d8842c');
  if (add === 'cog') for (let i = 0; i < 4; i++) g.e(cx + (hash(i, 7) - 0.5) * g.w * 0.8, cy + g.h * 0.24 + hash(i, 9) * 4, 2, 1.4, '#7a5e34');
  if (add === 'feather') for (let i = 0; i < (big ? 16 : 6); i++) g.u.d(cx + (hash(i, 11) - 0.5) * g.w * 0.9, cy + (hash(i, 13) - 0.5) * g.h * 0.8, i % 2 ? trDk(A, 0.3) : trDk(A, 0.55));
  g.how = how;
  return g;
}
const TR_FIMG = new Map();
function trFallImg(q) {
  const e = q.e,
    src = trFallSrc(e),
    dry = !LOW && !!blOf(e), // v0.55 피는 12e가 따로 그린다
    tn = tnKind(e), // v0.55 「진하게」에서 부서지는 것(12g)
    key = e.kind + ':' + (e.spr2 || e.spr) + (e.boss ? e.p2 || 0 : '') + (q.flip ? '<' : '') + (dry ? '' : '~') + (e.burn ? 'b' : '') + (tn ? '!' : ''); // 같은 종류라도 그림이 다르면 따로(산의 왕의 트롤)
  let c = TR_FIMG.get(key);
  if (c) return c;
  const g = trFallArt(e.kind, src, e.spr, dry, e.burn),
    how = g.how;
  c = g.canvas(0.82);
  if (how === 'side' || how === 'flat' || how === 'sprawl' || how === 'stone') {
    const s = src.n,
      w = s.width,
      h = s.height,
      t = vfxCanvas(w, h, x => {
        x.drawImage(s, 0, 0);
        x.globalCompositeOperation = 'source-atop';
        x.fillStyle = e.burn ? 'rgba(10,8,10,0.85)' : how === 'stone' ? 'rgba(46,48,58,0.8)' : 'rgba(14,8,16,0.54)';
        x.fillRect(0, 0, w, h);
        if (e.burn) for (let i = 0; i < w; i += 2) (x.fillStyle = i % 3 ? '#3a3236' : '#6a2c18'), x.fillRect(i, Math.floor(hash(i, w) * h), 1, 1); // 갈라진 숯
      }),
      c0 = c;
    if (tn) c = vfxCanvas(g.w, g.h, () => {}); // 몸만 따로 그린 뒤 자른다
    const x = c.getContext('2d');
    x.imageSmoothingEnabled = false;
    x.save();
    x.translate(Math.round(g.w / 2), Math.round(g.h / 2 + 1));
    if (q.flip) x.scale(-1, 1);
    if (how === 'side' || how === 'stone') {
      x.scale(1, 0.62);
      x.rotate(-Math.PI / 2);
      x.drawImage(t, -Math.round(w / 2), -Math.round(h / 2));
    } else if (how === 'flat') x.drawImage(t, -Math.round(w / 2), -Math.round(h * 0.3), w, Math.round(h * 0.6));
    else {
      // 다리 쪽(아래 40%)이 앞뒤로 벌어지며 주저앉는다
      const H2 = Math.round(h * 0.62),
        hw = Math.round(w / 2);
      for (let j = 0; j < H2; j++) {
        const sy = Math.min(h - 1, Math.round(j / 0.62)),
          k = Math.round(Math.max(0, sy / h - 0.6) * w * 0.42);
        x.drawImage(t, 0, sy, hw, 1, -hw - k, j - (H2 >> 1), hw, 1);
        x.drawImage(t, hw, sy, w - hw, 1, k, j - (H2 >> 1), w - hw, 1);
      }
    }
    x.restore();
    if (tn) c = tnImg(c0, c, how === 'side' || how === 'stone' ? h : how === 'flat' ? w : Math.round(w * 1.3), tn, Math.max(w, h) > 26, blOf(e), e.kind.length + w);
  }
  TR_FIMG.set(key, c);
  return c;
}
/* 괴물이 쓰러지면 부른다(kill·bossDown). 규칙은 읽기만 한다 */
function trFall(e) {
  if (!e || e.prop || e.clone || !EN[e.kind] || !trGore()) return;
  const D = G.fallen;
  for (let i = D.length - 1; i >= 0; i--) if (!D[i].e.boss && Math.abs(D[i].x - e.x) < TR_GAP && Math.abs(D[i].y - e.y) < TR_GAP) D.splice(i, 1); // 같은 자리에 겹치지 않게
  const q = {
    x: e.x,
    y: e.y,
    t: G.time,
    life: e.boss ? 1e9 : LOW ? 8 : e.elite ? TR_LIFE_EL : TR_LIFE,
    flip: e.vx < 0,
    e: {kind: e.kind, spr: e.spr, spr2: e.spr2, boss: !!e.boss, big: e.big, p2: e.p2 || 0, sc: e.sc || 1}
  };
  if (!LOW && blBurns(HSRC || CUR_SRC) && blOf(e)) q.e.burn = true; // v0.55 불과 번개로 죽으면 숯
  D.push(q);
  blKill(e, q);
  const cap = LOW ? 14 : TR_CAP;
  while (D.length > cap) D.splice(Math.max(0, D.findIndex(q => !q.e.boss)), 1);
}
function drawFallen(cx, cy) {
  const D = G.fallen;
  for (let i = D.length - 1; i >= 0; i--) if (G.time - D[i].t > D[i].life || G.time < D[i].t) D.splice(i, 1);
  if (!trGore()) return;
  blTick();
  blDraw(cx, cy);
  const lv = meta.set.gore;
  for (const q of D) {
    if (!q.im || q.lv !== lv || q.low !== LOW) (q.im = trFallImg(q)), (q.lv = lv), (q.low = LOW); // 이름표를 장면마다 다시 짓지 않게 적어 둔다
    const im = q.im,
      k = BIGEL.has(q.e.kind) ? 1 : q.e.boss && (B4_KIND.has(q.e.kind) || BIG[q.e.kind]) ? 1 : q.e.sc * entK(q.e),
      w = im.width * k,
      h = im.height * k,
      x = R(q.x - w / 2 - cx),
      y = R(q.y - h / 2 - 1 - cy);
    if (x > W || y > H || x + w < 0 || y + h < 0) continue;
    b.globalAlpha = Math.min(1, (q.life - (G.time - q.t)) / 4);
    b.drawImage(im, x, y, w, h);
  }
  b.globalAlpha = 1;
  blEmbers(cx, cy);
  feFlies(cx, cy);
  feDraw(cx, cy);
}

/* ---------- 까마귀와 갈매기 ---------- */
const TR_BIRDS = {
  sit: ['.kk........', 'ykKk.......', '..kkkkk....', '..kKKKkkk..', '...kkkk.kk.', '....y.y....'],
  peck: ['...........', '...kkkk....', '.kkkKKKkk..', 'kkk.kkkkkk.', 'y...kkk....', '....y.y....'],
  f0: ['k.........k', 'kk.......kk', '.kKk...kKk.', '..kkkkkkk..', '....kkky...'],
  f1: ['...........', 'kkkk...kkkk', '.kKkkkkkKk.', '....kkky...', '...........'],
  f2: ['...........', '....kkky...', '..kkkkkkk..', '.kKk...kKk.', 'k.........k']
};
function trBirdImg(f, sea, flip) {
  const id = 'bird' + f + (sea ? 's' : ''),
    rows = TR_BIRDS[f];
  return trImg({id, w: 13, h: 8, f: g => g.rows(1, 1, rows, sea ? {k: '#8e8e88', K: '#5e6066', y: '#8a7440'} : {k: '#1e1c2a', K: '#3e3e58', y: '#6e6658'})}, flip);
}
const TR_FLEE = 46,
  TR_FLY = 1.7;
/* 칸 (gx, gy)의 장면에 앉은 새들 */
function trCrows(si, gx, gy) {
  const q = trSceneAt(si, gx, gy);
  if (!q) return [];
  const L = q.fed && TR_FEED[q.s.id].crow ? [...q.s.crow, ...TR_FEED[q.s.id].crow] : q.s.crow; // v0.55 뜯는 새 떼
  return L.map(([x, y], i) => ({key: si + ':' + gx + ':' + gy + ':' + i, x: q.x + (q.flip ? q.s.w - x : x), y: q.y + y + 5, sea: si === 3 || si === 7, ph: hash(gx + i * 5, gy) * 9}));
}
/* 화면에 걸친 칸의 새와 뜯는 짐승. 칸이나 막이 바뀔 때만 다시 찾는다 */
const TR_NEAR = {si: -1, x0: 0, x1: 0, y0: 0, y1: 0, crows: [], beasts: []};
function trNear(cx, cy) {
  const N = TR_NEAR,
    M = 30,
    si = vfxSi(),
    x0 = Math.floor((cx - M) / TR_CELL),
    x1 = Math.floor((cx + W + M) / TR_CELL),
    y0 = Math.floor((cy - M) / TR_CELL),
    y1 = Math.floor((cy + H + M) / TR_CELL);
  if (N.si === si && N.x0 === x0 && N.x1 === x1 && N.y0 === y0 && N.y1 === y1) return N;
  Object.assign(N, {si, x0, x1, y0, y1, crows: [], beasts: []});
  for (let gy = y0; gy <= y1; gy++)
    for (let gx = x0; gx <= x1; gx++) {
      N.crows.push(...trCrows(si, gx, gy));
      N.beasts.push(...feAt(si, gx, gy));
    }
  return N;
}
function drawCrows(cx, cy) {
  if (LOW || !trGore()) return;
  const P = G.P;
  for (const c of trNear(cx, cy).crows) {
    let t0 = G.crows[c.key];
    if (!t0) {
      if (Math.hypot(P.x - c.x, P.y - c.y) < TR_FLEE) t0 = G.crows[c.key] = G.time || 0.01;
      else {
        const f = (G.time + c.ph) % 3.4 > 2.3 && Math.floor((G.time + c.ph) * 5) % 2 ? 'peck' : 'sit';
        b.drawImage(trBirdImg(f, c.sea, c.ph > 4.5), R(c.x - 6 - cx), R(c.y - 7 - cy));
        continue;
      }
    }
    const t = G.time - t0;
    if (t < 0 || t > TR_FLY) continue;
    const d = c.ph > 4.5 ? 1 : -1;
    b.globalAlpha = Math.min(1, (TR_FLY - t) * 2);
    b.drawImage(trBirdImg('f' + [0, 1, 2, 1][Math.floor(t * 14) % 4], c.sea, d < 0), R(c.x - 6 + d * (18 * t + 34 * t * t) - cx), R(c.y - 7 - 26 * t - 26 * t * t - cy));
    b.globalAlpha = 1;
  }
}
/* 새 판·다음 막·숨은 막에서 비운다 */
/* 다음 막·숨은 막: 쌓인 것을 비우고, 피가 밴 땅 조각도 버린다(새 판은 newGame이 같은 일을 한다) */
const trClear = () => (Object.assign(G, trState()), trReset());
/* 설정을 바꾸면 이미 구운 땅을 버리고 다시 굽는다 */
function trReset() {
  VFXS.chunkSi = -1;
}
