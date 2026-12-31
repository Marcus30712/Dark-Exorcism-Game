/* ======================= 곁가지 막 (v0.42 숨은 막 → v0.77) =======================
   설계: docs/superpowers/specs/2026-12-28-side-acts-design.md
   막마다 선술집을 떠날 때 문이 열린다(첫 바퀴의 본편만. 체험판에서는 trial인 방만). 한 방 1분.
   이기면 체력 가득에 3 · 6 · 9막 뒤는 별자리의 가호, 나머지는 실링. 놓치거나 쓰러져도 들어올 때 체력으로 다음 막.
   지금 방은 G.hid. 방 가운데가 (0,0)이고 나오면 원래 자리로.
   이 파일은 틀(문 · 시계 · 상 · 들어가고 나오기)과 처음 세 방(유령 열차 · 가면무도회 · 뒤집힌 저택). 새 방은 파일 하나씩(09g…), 방 보스의 공통은 09f.
   방 하나 = HID[k]: at 몇째 막 뒤(0부터) · hw · hh 넓이의 반 · end 시간이 다 되면(win 버티면 이김, lose 밀려남) ·
     start(h) · step(h, dt) 규칙 · ground(h, cx, cy, t) 바닥 · draw(h, f) 물건 · light(h, cx, cy) 위에 덮는 것 · edge(h, cx, cy) 화면 가장자리 · hud(h) 위쪽 글 · mobs 졸개 */
const HIDA = (()=>{const L='#0c0810';
const dance=(cw,c2,hair,k)=>[0,1].map(f=>{const c=new P2X(46,58,.62,6),j=f?1.5:0; // 가면 쓴 한 쌍
 c.p([[20,24],[33,22],[36,40],[42+j,55],[14-j,55],[18,38]],cw).p([[21,25],[26,24],[25,40],[21-j,54],[15-j,54],[19,38]],c2).l(16-j,52,41+j,52,'#f0e4c8',1.4).e(21,8,33,21,'#f0d4bc').e(19,3,34,14,hair).r(21,12,12,4,k?'#e0b048':'#f0e4c8').r(23,13,2,2,'#1a1210').r(29,13,2,2,'#1a1210').p([[33,12],[39,5],[37,14]],k?'#e0b048':'#c8506a');
 c.p([[3,22],[15,20],[17,40],[14,43],[3,43]],'#1c1a26').p([[4,23],[8,22],[8,41],[4,41]],'#343048').p([[10,21],[14,21],[13,29]],'#f0e4c8').r(4,43,4,12-j,'#1c1a26').r(10,43,4,10+j,'#1c1a26').e(4,7,15,20,'#e8c8a8').r(4,3,11,6,'#2a2028').r(4,11,11,4,'#f0e4c8').r(6,12,2,2,'#1a1210').r(11,12,2,2,'#1a1210');
 c.l(15,25,24,28,'#1c1a26',3).l(32,26,38,18-j,'#f0d4bc',2.4).l(4,26,1,18+j,'#1c1a26',3);return c.c.spr(L);});
const D=[dance('#8a2a44','#b8405c','#5a3420',0),dance('#2f5a6a','#4a8496','#c8a050',1),dance('#5a3a78','#7e58a0','#2a1c18',0),dance('#3a6a48','#5a9468','#8a4a28',1)];
const chand=(()=>{const c=new P2X(70,62,.62,6),G='#c89838',G2='#f0d070';c.r(33,26,4,34,G).r(34,26,1.4,34,G2).e(28,54,42,62,G);for(const[x,y]of[[6,20],[20,14],[35,10],[50,14],[64,20]]){c.l(35,40,x,y+8,G,2.2).r(x-3,y+6,6,3,G2).r(x-1.5,y-2,3,8,'#f4ecd8').p([[x,y-9],[x+2.6,y-3],[x,y-1],[x-2.6,y-3]],'#ffb040').p([[x,y-6],[x+1.2,y-3],[x,y-2],[x-1.2,y-3]],'#fff4c0');}for(const x of[14,28,42,56])c.p([[x,26],[x+2,30],[x,34],[x-2,30]],'#bfe4f4');return c.c.spr(L);})();
const chair=(()=>{const c=new P2X(34,40,.62,4);c.r(5,2,3,20,'#8a5a34').r(25,2,3,20,'#8a5a34').r(10,0,2.4,18,'#5a3a24').r(21,0,2.4,18,'#5a3a24').r(4,20,26,6,'#8a2a34').r(4,20,26,2,'#b84850').r(6,26,22,12,'#6a4428').r(9,28,16,8,'#8a2a34');return c.c.spr(L);})();
const table=(()=>{const c=new P2X(60,34,.62,4);for(const x of[8,48])c.r(x,0,4,18,'#6a4428').r(x,0,1.4,18,'#a87448');c.e(2,14,58,32,'#6a4428').e(5,15,55,28,'#8a5a34').e(16,17,44,26,'#a87448');return c.c.spr(L);})();
const key=(()=>{const c=new P2X(26,30,.62,4),G='#e0b048',G2='#fff0a0';c.e(6,0,20,14,G).e(9.5,3.5,16.5,10.5,'#3a2a14').r(11.4,13,3.4,16,G).r(12,13,1.2,16,G2).r(14,20,6,2.6,G).r(14,25,5,2.6,G);return c.c.spr('#2a1a08');})();
const door=(()=>{const c=new P2X(44,58,.62,4);c.p([[4,58],[4,16],[12,4],[22,0],[32,4],[40,16],[40,58]],'#2a2030').p([[8,58],[8,18],[14,8],[22,4],[30,8],[36,18],[36,58]],'#6a3a28').r(21,6,2,52,'#3a2018').e(26,32,31,37,'#e0b048').r(11,24,8,12,'#8a5238').r(25,18,8,10,'#8a5238').r(11,42,8,12,'#8a5238').r(25,42,8,12,'#8a5238');return c.c.spr(L);})();
return{D,chand,chair,table,key,door};})();
const HID = {
  train: {n: '유령 열차', g: '♜', at: 2, bgm: 'h01', d: '달리는 객차 지붕에서 1분을 버틴다. 굴다리가 오면 뚫린 굴로 피한다. 흔들리는 등은 거짓이다. 신호수를 쓰러뜨리면 바로 이긴다.', lede: '고갯길 아래 폐역에 불 켜진 열차가 서 있습니다. 차장이 손짓합니다. 「표는 필요 없습니다. 내리실 수만 있다면요.」', tip: '굴다리의 뚫린 곳으로 피하라', win: '새벽 역에 내렸다', hw: 116, hh: 150,
    end: 'win', mobs: ['gwihwa', 'mongdal'], step: hidTrain, ground: hidTrainGround, light: (h, cx, cy) => { for (const w of h.bridges) (w.two ? signalBridge : hidBridge)(w, cx, cy); signalLamps(h, cx, cy); }, hud: () => HID.train.tip},
  ball: {n: '가면무도회', g: '♛', at: 5, bgm: 'h02', d: '음악이 멎을 때만 태엽 무희가 맞는다. 10초마다, 또 가짜 손님 곁에 서서 찾아내면 멎는다. 쓰러뜨리면 이긴다. 틀리면 괴물이 온다.', lede: '빈집이어야 할 저택에서 왈츠가 흘러나옵니다. 문지기가 가면을 건넵니다. 「손님 가운데 몇 분은 초대받지 않으셨습니다.」', tip: '', win: '왈츠가 끝났다', hw: 165, hh: 210,
    end: 'lose', start: hidBallStart, step: hidBall, ground: hidBallGround, draw: hidBallDraw},
  house: {n: '뒤집힌 저택', g: '⚿', at: 4, bgm: 'h03', d: '불 꺼진 저택에서 열쇠 셋을 찾아 문으로 나간다. 보이지 않는 것이 따라온다. 거울 앞에서만 드러나고, 몰아내면 열쇠의 자리가 보인다.', lede: '문을 열자 샹들리에가 바닥에서 솟아 있습니다. 천장을 딛고 선 것은 이쪽입니다. 등 뒤에서 문이 잠겼습니다.', tip: '', win: '문이 열리고 땅이 제자리로 돌아왔다', hw: 270, hh: 290,
    end: 'lose', start: hidRooms, step: hidHouse, ground: hidHouseGround, draw: hidHouseDraw, light: hidHouseLight, edge: hidHouseEdge, hud: h => (h.found < 3 ? _t('열쇠를 찾아라 · {p} / 3', {p: h.found}) : _t('문으로 나가라'))}
};
const HID_T = 60;
/* 무도회의 단서: 가짜 한 쌍만 다르다 */
const HID_CLUE = {shade: '그림자가 없는 손님', turn: '거꾸로 도는 손님', eye: '눈이 붉은 손님', still: '춤추지 않는 손님'};
const HID_SAY = ['왜 그리 쳐다보시나요?', '한 곡 추시겠습니까?', '좋은 밤이지요.', '가면이 잘 어울리십니다.'];

/* 몇째 막(0부터) 뒤의 방 */
const hidAt = st => Object.keys(HID).find(k => HID[k].at === st);
/* 지금 그 문이 열리는가: 본편의 첫 바퀴, 완전판이거나 체험판에도 여는 방 */
function hidOpen(st) {
  const k = hidAt(st);
  return k && G.mode === 'normal' && !G.loop && (fullOn() || HID[k].trial) ? k : null;
}
/* 이기고 받는 것(체력 가득은 늘). 3 · 6 · 9막 뒤만 가호다: 레벨이나 가호를 열 방에서 모두 주면 본편에서 잃는 체력이 19~22% 줄어든다(v0.77, 로봇으로 잼. 사용자 승인) */
const hidReward = at => (at % 3 === 2 ? {bless: 1, coins: 0} : {bless: 0, coins: at === 9 ? 20 : 10});
const hidPrize = k => (hidReward(HID[k].at).bless ? _t('별자리의 가호 하나') : _t('{p}실링', {p: hidReward(HID[k].at).coins}));
/* 선술집을 떠날 때: 문이 있으면 고르는 창, 없으면 그대로 next */
function hidGate(next) {
  const k = hidOpen(G.stage);
  if (!k) return next();
  const E = HID[k],
    by = E.by || [_t('곧장 다음 막으로'), _t('지나친다'), _t('문을 닫고 가던 길을 간다.')];
  openPick(_t('곁가지 막'), E.n, E.lede, [
    {ic: `<span class="seal" style="background:#4a2a6a">${E.g}</span>`, badge: _t('1분 · {p}', {p: hidPrize(k)}), bc: 'hard', name: E.go || _t('들어간다'), desc: E.d + _t(' 이기면 체력을 모두 회복하고 {p:을} 받는다. 실패해도 손해는 없다.', {p: hidPrize(k)}), f: () => hidStart(k, next)},
    {ic: '<span class="seal" style="background:#2f6b5a">→</span>', badge: by[0], bc: 'door', name: by[1], desc: by[2], f: next}
  ]);
  bgmLoad(E.bgm);
}
function hidStart(k, next) {
  const P = G.P,
    h = (G.hid = {k, t: 0, sp: 1, done: null, next, hp0: P.hp, px: P.x, py: P.y, items: G.items, gems: G.gems, found: 0, bridges: [], bt: 2.5});
  G.items = [];
  G.gems = [];
  G.anom = G.trace = G.shrine = G.dk = G.skyGod = null; // 바깥 막에 남은 것(다음 막이 시작되면 어차피 새로 정한다)
  G.anomAt = G.traceAt = G.dkAt = G.skyAt = undefined;
  hidClear();
  P.x = P.y = 0;
  P.iframe = 1.5;
  hidWith();
  if (HID[k].start) HID[k].start(h);
  show(null);
  $('#stageName').textContent = HID[k].n;
  toastBig(_t('곁가지 막'), HID[k].n, 3);
  sfx('x_in');
}
/* 데려온 것(갈까마귀 · 사냥개 · 펫 …)도 나와 함께 옮긴다: 걸어서 따라오게 두면 처음 몇 초를 혼자 싸운다 */
function hidWith() {
  const P = G.P;
  if (P.trail) P.trail.length = 0;
  (G.pet ? [...G.spirits, G.pet] : G.spirits).forEach((s, i) => {
    s.x = P.x + Math.cos(i * 2.4) * 18;
    s.y = P.y + Math.sin(i * 2.4) * 12;
    s.tg = null;
  });
}
/* 방 길이의 반. 길이가 사람마다 다른 방(무너지는 성)은 h.hh에 적는다: 표의 hh를 바로 읽으면 발이 빠른 사람이 보이지 않는 벽에 막힌다(v0.84) */
const hidHalf = () => G.hid.hh || HID[G.hid.k].hh;
/* 방이 끝나고 있다(이겼거나 밀려나는 중) */
const hidOver = () => !!(G.hid && (G.hid.done || G.hid.out));
function hidClear() {
  for (const e of G.enemies) e.dead = true; // 겨눈 것을 붙들고 있는 기술(의사의 넋 …)이 사라진 괴물을 뒤늦게 때리지 않게
  G.enemies.length = 0;
  G.ebul.length = 0;
  G.warns = [];
  G.ezones = [];
  G.scars = [];
  trClear();
  G.pull = null;
  G.wind = null;
  G.projs.length = 0;
  G.zones = G.zones.filter(z => z.follow);
}
function hidEnd(win) {
  const h = G.hid,
    P = G.P;
  if (h.done) return;
  h.done = win ? 'win' : 'lose';
  h.dt = 1.8;
  P.hp = Math.max(1, P.hp);
  P.iframe = 9;
  hidClear();
  for (const g of G.gems) g.mag = true;
  if (win) {
    G.rs.hid = (G.rs.hid || 0) + 1;
    G.rs['hid_' + h.k] = (G.rs['hid_' + h.k] || 0) + 1;
    toastBig(HID[h.k].win, _t('{p} · 체력 회복', {p: hidPrize(h.k)}), 2.2);
    sfx('e_win', undefined, true);
  } else {
    toastBig(HID[h.k].n, HID[h.k].lost || _t('문밖으로 밀려났다'), 2.2);
    sfx('x_out');
  }
}
/* 방을 나선다: 원래 자리와 물건을 돌려놓고, 이겼으면 상을 받고 가던 길로 */
function hidLeave() {
  const h = G.hid,
    P = G.P;
  for (const g of G.gems) Object.assign(g, {x: h.px, y: h.py, mag: true});
  for (const i of G.items) Object.assign(i, {x: h.px + 8, y: h.py});
  G.gems = h.gems.concat(G.gems);
  G.items = h.items.concat(G.items);
  hidClear();
  P.x = h.px;
  P.y = h.py;
  hidWith();
  P.hp = h.done === 'win' ? P.maxHp : Math.min(P.maxHp, h.hp0);
  P.iframe = 1;
  P.air = 0;
  G.hid = null;
  const rw = h.done === 'win' ? hidReward(HID[h.k].at) : {bless: 0, coins: 0};
  G.coins += rw.coins;
  if (rw.bless) {
    G.afterBless = h.next;
    openBless(_t('{n}의 답례', {n: HID[h.k].n}));
  } else h.next();
}
/* 최대 체력의 f만큼 다침(방어와 상관없음) */
function hidHurt(f) {
  const P = G.P;
  if (P.iframe > 0 || G.hid.done) return;
  if (G.guardT > 0) return void (P.iframe = 0.3); // 게의 철갑: 방의 벽과 문에도
  P.hp -= P.maxHp * f;
  P.iframe = 0.9;
  P.hitT = 0.18;
  if (meta.set.shake) G.shake = 4;
  sfx('ouch');
  if (P.hp <= 0) hidFall();
}
function hidMob(x, y) {
  if (G.enemies.length >= 45) return;
  const s = curStg(),
    l = HID[G.hid.k].mobs || s.early.concat(s.late);
  spawnEnemy(l[(rand() * l.length) | 0], x, y);
}
function updHid(dt) {
  const h = G.hid,
    E = HID[h.k],
    P = G.P;
  if (!h.done || h.dt > 0) {
    P.x = clamp(P.x, -E.hw, E.hw);
    P.y = clamp(P.y, -hidHalf(), hidHalf());
  }
  if (h.done) {
    if (E.after) E.after(h, dt); // v0.79 끝난 뒤에도 움직이던 것이 멎는 데까지(기운 갑판)
    if ((h.dt -= dt) <= 0 && !G.queue.length) hidLeave();
    return;
  }
  if (h.out) return hidEnd(false);
  h.t += dt;
  h.sp -= dt;
  if (h.boss && !h.said && h.t > 0.9) (h.said = 1), sfxBoss(h.boss, 'in'); // 문소리가 잦아든 뒤에 첫 목소리
  E.step(h, dt);
  if (!h.done && h.t >= HID_T + (h.boss && E.end !== 'win' ? dt : 0)) hidEnd(E.end === 'win'); // 밀려나는 방에 보스가 있으면 한 걸음 더: 끝나는 걸음에 쓰러뜨려도 이긴 것
}
/* ── 유령 열차 ── */
const HB = {gap: 32, up: 34, down: 8}; // 뚫린 곳 반폭, 다리 두께
function hidTrain(h, dt) {
  const P = G.P;
  if (h.sp <= 0) {
    h.sp = (1.1 - h.t * 0.006) * (h.boss ? HB2.mobs : 1);
    for (const s of [-1, 1]) hidMob(s * (HID.train.hw + 6), P.y + rnd(-150, 150));
  }
  // v0.78 신호수가 내려선 뒤로는 굴이 둘이다(09i). 등이 먼저 보이고 굴다리가 온다
  if (h.t >= HB2.from && !h.boss) signalLand(h);
  h.bt -= dt;
  if (h.boss && !h.sg && h.bt <= HB2.see && h.t + h.bt < HID_T - 3) signalCue(h);
  if (h.bt <= 0 && h.t < HID_T - 3) {
    h.bt = 7.4 - h.t * 0.035;
    const w = {y: P.y - Math.max(H / 2, 250) - 40, gap: rnd(-78, 78), v: 135 + h.t * 1.3, past: false};
    if (h.sg) Object.assign(w, {two: true, open: h.sg.open, gap: h.sg.open * HB2.x, top: h.sg.y});
    h.bridges.push(w);
    h.sg = null;
    sfx('x_whistle');
  }
  for (const w of h.bridges) {
    const y0 = w.y;
    w.y += w.v * dt;
    if (!w.past) {
      if (w.y > P.y + 6) {
        w.past = true;
        if (Math.abs(P.x - w.gap) > hbGap(w)) hidHurt(0.2);
      }
    }
    for (const e of G.enemies)
      if (!e.dead && y0 <= e.y && w.y > e.y && Math.abs(e.x - w.gap) > hbGap(w)) {
        if (e.side) signalWall(h, e);
        else hurt(e, e.maxHp * 2, 0, 0, 0, true);
        if (h.done) return;
      }
  }
  h.bridges = h.bridges.filter(w => w.y < P.y + H / 2 + 80);
}
/* ── 가면무도회 ── */
function hidBallStart(h) {
  h.clues = Object.keys(HID_CLUE).sort(() => rand() - 0.5);
  dancerStart(h); // v0.78 가운데의 태엽 무희(09k)
  hidDance();
}
function hidDance() {
  const h = G.hid;
  h.clue = h.clues[h.found % h.clues.length];
  h.C = [];
  const f = (rand() * 10) | 0;
  for (let i = 0; i < 10; i++) {
    const inn = i < 4;
    h.C.push({a: ((inn ? i / 4 : (i - 4) / 6) + rnd(-0.03, 0.03)) * TAU, rx: inn ? 62 : 128, ry: inn ? 78 : 164, w: inn ? 0.17 : 0.1, k: i % 4, ph: rand() * TAU, fake: i === f, p: 0, x: 0, y: 0});
  }
  hidStep(0);
}
function hidStep(dt) {
  const h = G.hid;
  for (const c of h.C) {
    if (!(c.fake && h.clue === 'still')) c.a += c.w * dt * (c.fake && h.clue === 'turn' ? -1.6 : 1);
    c.x = Math.cos(c.a) * c.rx;
    c.y = Math.sin(c.a) * c.ry;
  }
}
function hidBall(h, dt) {
  const P = G.P;
  if (h.sp <= 0) {
    h.sp = 2.6;
    const a = rand() * TAU;
    for (let i = 0; i < 2; i++) hidMob(Math.cos(a + i) * 185, Math.sin(a + i) * 230);
  }
  dancerStep(h, dt);
  if (h.again) return; // 가짜를 찾아낸 뒤: 음악이 이어질 때 새 손님과 새 단서로
  if (h.mus) hidStep(dt); // 음악이 멎으면 손님들도 굳는다
  let t = null,
    bd = 26 * 26;
  for (const c of h.C) {
    const d = (P.x - c.x) ** 2 + (P.y - c.y) ** 2;
    if (!c.bad && (h.mus || c.fake) && d < bd) { // 멎은 동안은 무희를 때리는 때라 엉뚱한 손님을 지목하지 않는다
      bd = d;
      t = c;
    }
  }
  for (const c of h.C) if (c !== t) c.p = Math.max(0, c.p - dt * 2);
  if (!t) return;
  if (!t.p) t.say = HID_SAY[(vrand() * HID_SAY.length) | 0];
  t.p += dt;
  if (t.p < 1.5) return;
  if (t.fake) {
    h.found++;
    particle(t.x, t.y - 14, '#b080e0', 24, 80, 0.8);
    sfx('x_yes', t.x);
    toastBig(_t('가짜를 찾아냈다'), _t('음악이 멎었다'), 1.6);
    h.C = h.C.filter(c => c !== t);
    h.again = 1;
    dancerStop(h, DN.found);
  } else {
    t.bad = true;
    sfx('x_no', t.x);
    toast(_t('엉뚱한 손님이었다'), 'red');
    for (let i = 0; i < 8; i++) hidMob(t.x + Math.cos((i / 8) * TAU) * 70, t.y + Math.sin((i / 8) * TAU) * 60);
  }
}
/* ── 뒤집힌 저택 ── */
function hidRooms() {
  const h = G.hid,
    E = HID.house,
    far = (o, l, d) => l.every(q => Math.hypot(o.x - q.x, o.y - q.y) >= d),
    put = (l, d) => {
      let o;
      for (let i = 0; i < 200; i++) {
        o = {x: rnd(-E.hw + 30, E.hw - 30), y: rnd(-E.hh + 40, E.hh - 20)};
        if (far(o, l, d)) return o;
      }
      return null;
    };
  h.K = null;
  while (!h.K) {
    // 서로 170 넘게 떨어진 세 곳
    const l = [{x: 0, y: 0}];
    for (let i = 0; i < 3; i++) {
      const o = put(l, 170);
      if (!o) break;
      l.push(o);
    }
    if (l.length === 4) h.K = l.slice(1).map(o => ({...o, got: false}));
  }
  h.door = put([{x: 0, y: 0}, ...h.K], 110) || {x: 0, y: -E.hh + 40};
  h.F = [];
  for (let i = 0; i < 26; i++) {
    const o = put([...h.K, h.door, ...h.F], 46);
    if (o) h.F.push({...o, k: ['chand', 'chair', 'table'][i % 3]});
  }
  h.lost = 0;
  horlaMirrors(h);
}
function hidHouse(h, dt) {
  const P = G.P;
  horlaStep(h, dt);
  if (h.sp <= 0) {
    h.sp = 1.5 * (h.boss ? HL.mobs : 1);
    const a = rand() * TAU;
    for (let i = 0; i < 2; i++) hidMob(P.x + Math.cos(a + i * 2) * 190, P.y + Math.sin(a + i * 2) * 190);
  }
  h.lost += dt;
  for (const k of h.K)
    if (!k.got && Math.hypot(P.x - k.x, P.y - k.y) < 18) {
      k.got = true;
      h.found++;
      h.lost = 0;
      particle(k.x, k.y - 8, '#ffe070', 16, 60, 0.6);
      sfx('x_key', k.x, false, false, 0.88 + h.found * 0.12);
      if (h.found === 3) toastBig(_t('열쇠 셋을 모았다'), _t('문을 찾아 나가라'), 1.8);
    }
  if (h.found === 3 && Math.hypot(P.x - h.door.x, P.y - h.door.y) < 22) hidEnd(true);
}

/* ── 그리기 ── */
const hidF = (c, x, y, w, h) => {
  b.fillStyle = c;
  b.fillRect(R(x), R(y), R(w), R(h));
};
const HID_GL = {};
function hidGlow(x, y, r, c, a) {
  const g = HID_GL[c] || (HID_GL[c] = vfxCanvas(64, 64, k => {
      const q = k.createRadialGradient(32, 32, 1, 32, 32, 32);
      q.addColorStop(0, `rgba(${c},1)`);
      q.addColorStop(1, `rgba(${c},0)`);
      k.fillStyle = q;
      k.fillRect(0, 0, 64, 64);
    }));
  const o = b.globalAlpha;
  b.globalAlpha = o * a;
  b.drawImage(g, x - r, y - r, r * 2, r * 2);
  b.globalAlpha = o;
}
/* 바닥(화면 좌표). drawGround 대신 */
function hidGround(cx, cy) {
  HID[G.hid.k].ground(G.hid, cx, cy, LOW ? 0 : G.time);
}
function hidTrainGround(h, cx, cy, t) {
  const m = -cx,
    hw = HID.train.hw + 8,
    run = t * 260,
    mod = (v, n) => ((v % n) + n) % n;
  hidF('#0c1220', 0, 0, W, H);
  const side = Math.max(W / 2, 200) - hw;
  for (let i = 0; i < 46; i++) {
    const s = i % 2 ? -1 : 1;
    hidF(i % 3 ? '#142036' : '#1c2c44', m + s * (hw + 24 + hash(i, 1) * side), mod(hash(i, 2) * H + run * (1 + hash(i, 4)), H + 80) - 70, 2, 20 + hash(i, 3) * 50);
  }
  for (let i = 0; i < 14; i++) {
    const s = i % 2 ? -1 : 1,
      x = R(m + s * (hw + 34 + hash(i, 5) * side)),
      y = R(mod(hash(i, 6) * H + run * 0.8, H + 60) - 30);
    b.fillStyle = '#0a1a1c';
    b.beginPath();
    b.moveTo(x, y - 20);
    b.lineTo(x - 9, y + 12);
    b.lineTo(x + 9, y + 12);
    b.fill();
    b.fillStyle = '#163034';
    b.beginPath();
    b.moveTo(x, y - 20);
    b.lineTo(x - 9, y + 12);
    b.lineTo(x - 2, y + 12);
    b.fill();
  }
  for (const s of [-1, 1]) {
    for (let y = mod(run, 16) - 16; y < H; y += 16) hidF('#3a2c24', m + s * (hw + 12) - 8, y, 16, 5);
    hidF('#5a6070', m + s * (hw + 12) - 2, 0, 4, H);
  }
  const L = 340; // 객차 하나와 이음매
  for (let i = Math.floor((cy + 170) / L) - 1; i * L - 170 < cy + H; i++) {
    const y0 = i * L - 170 - cy,
      y1 = y0 + L - 20;
    if (y1 < -20) continue;
    hidF('#17121c', m - 10, y1, 20, 20);
    hidF('#5a6070', m - 3, y1, 6, 20);
    hidF('#08060a', m - hw - 5, y0, hw * 2 + 10, y1 - y0 + 6);
    hidF('#4a1a22', m - hw - 3, y0, hw * 2 + 6, y1 - y0);
    hidF('#6a2630', m - hw, y0 + 2, hw * 2, y1 - y0 - 6);
    hidF('#7c3038', m - hw * 0.72, y0 + 2, hw * 1.44, y1 - y0 - 6);
    for (let y = y0 + 8; y < y1 - 8; y += 22) {
      hidF('#4a1a22', m - hw, y, hw * 2, 1);
      for (let x = -hw + 5; x < hw; x += 12) hidF('#a85a50', m + x, y + 3, 1, 1);
    }
    for (const x of [m - hw - 3, m + hw + 1]) hidF('#c89838', x, y0, 2, y1 - y0);
    hidF('#2a1218', m - hw - 3, y1 - 6, hw * 2 + 6, 6);
    hidF('#c89838', m - hw - 3, y1 - 7, hw * 2 + 6, 1);
    for (const q of [0.25, 0.75]) {
      const y = y0 + (y1 - y0) * q;
      hidF('#2a1218', m - 13, y, 26, 16);
      hidF('#8fb8c8', m - 11, y + 2, 22, 12);
      hidF('#ffe08a', m - 10, y + 3, 20, 10);
      hidF('#2a1218', m - 1, y + 2, 2, 12);
      hidGlow(m, y + 8, 34, '255,216,96', 0.28);
    }
  }
}
function hidBallGround(h, cx, cy) {
  const T = 20,
    E = HID.ball,
    hw = E.hw + 12,
    hh = E.hh + 14;
  hidF('#140c14', 0, 0, W, H);
  for (let y = Math.floor(-hh / T); y * T < hh; y++)
    for (let x = Math.floor(-hw / T); x * T < hw; x++) {
      const px = x * T - cx,
        py = y * T - cy,
        o = (x + y) & 1;
      if (px < -T || py < -T || px > W || py > H) continue;
      hidF(o ? '#3a2a34' : '#6a5650', px, py, T, T);
      hidF(o ? '#463440' : '#7a665c', px, py, T, 1);
      if (!o) hidF('#58463f', px + 9, py + 9, 2, 2);
    }
  b.strokeStyle = '#c89838';
  for (const [k, w] of [[0, 2], [8, 1]]) {
    b.lineWidth = w;
    b.beginPath();
    b.ellipse(-cx, -cy, E.hw - 4 - k, E.hh - 4 - k, 0, 0, TAU);
    b.stroke();
  }
  for (const [x, y] of [[-90, -110], [100, -40], [-30, 130]]) hidGlow(x - cx, y - cy, 74, '255,200,110', 0.3);
  for (const s of [-1, 1]) {
    const x = s < 0 ? -hw - 24 - cx : hw - cx;
    hidF('#4a1420', x, -hh - cy, 24, hh * 2);
    for (let i = 0; i < 5; i++) hidF('#7a2434', x + 2 + i * 5, -hh - cy, 2, hh * 2);
    hidF('#c89838', s < 0 ? x + 24 : x - 1, -hh - cy, 1, hh * 2);
  }
  hidF('#140c14', -hw - 24 - cx, hh - cy, hw * 2 + 48, 24);
  hidF('#4a1420', -hw - 24 - cx, hh - cy, hw * 2 + 48, 12);
  hidF('#c89838', -hw - 24 - cx, hh - cy, hw * 2 + 48, 1);
  hidF('#4a1420', -hw - 24 - cx, -hh - 16 - cy, hw * 2 + 48, 16);
  hidF('#c89838', -hw - 24 - cx, -hh - 2 - cy, hw * 2 + 48, 1);
}
function hidHouseGround(h, cx, cy) {
  const E = HID.house,
    hw = E.hw + 14,
    hh = E.hh + 14;
  hidF('#0c0810', 0, 0, W, H);
  hidF('#2c2230', -hw - cx, -hh - cy, hw * 2, hh * 2);
  for (let y = -hh; y < hh; y += 14) {
    const py = y - cy;
    if (py < -14 || py > H) continue;
    if (((y + hh) / 14) & 1) hidF('#33283a', -hw - cx, py, hw * 2, 13);
    hidF('#1c1420', -hw - cx, py + 13, hw * 2, 1);
    for (let i = 0; i < 6; i++) hidF('#1c1420', -hw + hash(y, i) * hw * 2 - cx, py, 1, 13);
  }
  b.strokeStyle = '#5a4030';
  b.lineWidth = 4;
  b.strokeRect(-hw - cx, -hh - cy, hw * 2, hh * 2);
}
/* 땅 위 물건(게임 좌표, 괴물보다 아래) */
function drawHid() {
  const E = HID[G.hid.k];
  if (E.draw) E.draw(G.hid, LOW ? 0 : Math.floor(G.time * 3));
}
function hidBallDraw(h, f) {
  if (h.mus) h.fz = G.time;
  else f = Math.floor((h.fz || 0) * 3); // 음악이 멎으면 손님들도 굳는다
  dancerDraw(h);
  for (const c of [...h.C].sort((a, d) => a.y - d.y)) {
    const x = R(c.x),
      y = R(c.y),
      still = c.fake && h.clue === 'still';
    if (!(c.fake && h.clue === 'shade')) {
      b.fillStyle = 'rgba(0,0,0,.5)';
      b.beginPath();
      b.ellipse(x, y, 16, 5, 0, 0, TAU);
      b.fill();
    }
    const w = still ? 0 : (f + c.k) & 1,
      flip = still ? false : Math.sin((h.mus ? G.time : h.fz) * 0.9 + c.ph) > 0;
    drawSpr(HIDA.D[c.k][w], x, y, flip, false, 1, c.bad ? 0.35 : 1);
    if (c.fake && h.clue === 'eye' && !LOW ? Math.sin(G.time * 4) > -0.6 : c.fake && h.clue === 'eye') {
      const s = flip ? -1 : 1;
      hidGlow(x + s * 3, y - 27, 9, '255,40,40', 0.55);
      hidF('#ff3030', x + (s > 0 ? 1 : -6), y - 28, 2, 2);
      hidF('#ff3030', x + (s > 0 ? 5 : -2), y - 28, 2, 2);
    }
    if (c.p > 0 && !c.bad) {
      b.strokeStyle = '#e0b048';
      b.lineWidth = 2;
      b.beginPath();
      b.arc(x, y - 17, 23, -Math.PI / 2, -Math.PI / 2 + TAU * Math.min(1, c.p / 1.5));
      b.stroke();
      if (c.say) BUBQ.push({x: x - RCX, y: y - 42 - RCY, txt: c.say, col: '#b080e0', a: 1});
    }
  }
}
function hidHouseDraw(h) {
  for (const o of h.F) {
    shadow(o.x, o.y, o.k === 'chair' ? 9 : 16);
    drawSpr(HIDA[o.k], o.x + (o.w && !LOW ? Math.sin(G.time * 46) * 1.4 : 0), o.y - (o.w ? 3 : o.v ? 8 : 0), false, false, 1);
  }
  horlaDraw(h);
  shadow(h.door.x, h.door.y, 14);
  drawSpr(HIDA.door, h.door.x, h.door.y, false, false, 1);
  for (const k of h.K) if (!k.got) drawSpr(HIDA.key, k.x, k.y + (LOW ? 0 : Math.sin(G.time * 3 + k.x) * 2), false, false, 1);
}
/* 괴물과 퇴마사 위(화면 좌표). vfxLight 대신: 굴다리 · 저택의 어둠 */
function hidLight(cx, cy) {
  const E = HID[G.hid.k];
  if (!E.light) return;
  b.save();
  const hk = buf.width > W ? 2 : 1;
  b.setTransform(hk, 0, 0, hk, 0, 0);
  E.light(G.hid, cx, cy);
  b.restore();
}
function hidHouseLight(h, cx, cy) {
  const P = G.P,
    x = P.x - cx,
    y = P.y - 8 - cy,
    g = b.createRadialGradient(x, y, 38, x, y, 112);
  g.addColorStop(0, 'rgba(6,4,12,0)');
  g.addColorStop(0.6, 'rgba(6,4,12,.55)');
  g.addColorStop(1, 'rgba(6,4,12,.96)');
  b.fillStyle = g;
  b.fillRect(0, 0, W, H);
  horlaGlints(h, cx, cy);
  horlaCandle(h, cx, cy);
  for (const e of G.enemies) {
    const d = Math.hypot(e.x - P.x, e.y - P.y);
    if (d < 84 || e.side) continue; // 오를라의 자리는 촛불만 일러 준다
    const X = R(e.x - cx),
      Y = R(e.y - 8 - cy);
    hidF('#ff5a4a', X - 4, Y, 3, 2);
    hidF('#ff5a4a', X + 2, Y, 3, 2);
    hidF('#ffd0a0', X - 3, Y, 1, 1);
    hidF('#ffd0a0', X + 3, Y, 1, 1);
  }
  for (const k of h.K)
    if (!k.got) {
      const d = Math.hypot(k.x - P.x, k.y - P.y),
        a = clamp((190 - d) / 90, 0, 1) * (LOW ? 0.6 : 0.45 + 0.25 * Math.sin(G.time * 5));
      if (a > 0) hidGlow(k.x - cx, k.y - 8 - cy, 24, '255,224,120', a);
    }
  if (h.found === 3) hidGlow(h.door.x - cx, h.door.y - 18 - cy, 46, '255,224,120', 0.6);
}
function hidBridge(w, cx, cy) {
  const y = R(w.y - cy),
    l = R(w.gap - HB.gap - cx),
    r = R(w.gap + HB.gap - cx),
    lo = R(-HID.train.hw - 8 - cx),
    hi = R(HID.train.hw + 8 - cx),
    o = R(w.gap - cx);
  if (!w.past) {
    // 다가올 자리: 막힌 곳은 붉게, 뚫린 길은 밝게(화면 위에서 오는 동안에도 길이 보이게 길게)
    const n = Math.min(H, Math.max(90, P2H(y)));
    b.fillStyle = 'rgba(255,60,40,.24)';
    b.fillRect(lo, y, l - lo, 84);
    b.fillRect(r, y, hi - r, 84);
    b.fillStyle = 'rgba(255,220,120,.2)';
    b.fillRect(l, y, r - l, n);
    for (let i = 0; i < 3; i++) {
      b.fillStyle = `rgba(255,236,170,${0.85 - i * 0.22})`;
      b.beginPath();
      const yy = y + n - 12 - i * 14;
      b.moveTo(o, yy - 7);
      b.lineTo(o - 8, yy + 2);
      b.lineTo(o + 8, yy + 2);
      b.fill();
    }
  }
  if (y < -10) return;
  for (const [a, z] of [[0, l], [r, W]]) {
    hidF('#1a1822', a, y - HB.up, z - a, HB.up + HB.down);
    for (let k = 0; k < 4; k++)
      for (let x = -((cx + 9000) % 18) - (k % 2) * 9; x < W; x += 18) {
        const p = Math.max(a, x + 1),
          q = Math.min(z, x + 17);
        if (q > p) hidF(k % 2 ? '#4a4658' : '#565066', p, y - HB.up + 1 + k * 10, q - p, 8);
      }
  }
  hidF('#1a1822', l - 1, y - 46, r - l + 2, 16);
  for (let i = 0; i < 7; i++) hidF(i % 2 ? '#7a7288' : '#8e86a0', l + (i * (r - l)) / 7, y - 45 + Math.abs(i - 3) * 1.6, (r - l) / 7 - 1, 13);
  for (const x of [l - 9, r + 3]) {
    hidF('#c83838', x, y - 16, 6, 8);
    hidGlow(x + 3, y - 12, 18, '255,60,40', 0.5);
  }
}
/* 다리에서 퇴마사 발치까지의 길이(화면) */
const P2H = y => G.P.y - RCY - y + 6;
function drawHidEdge(cx, cy) {
  const h = G.hid,
    E = HID[h.k];
  if (E.edge && !h.done) E.edge(h, cx, cy);
}
function hidHouseEdge(h, cx, cy) {
  const P = G.P;
  if (h.found === 3) return edgeArrow(h.door.x, h.door.y - 18, cx, cy, '#ffe08a');
  if (h.lost < 10 && !h.gone) return; // 열 초 동안 못 찾거나 오를라를 몰아냈으면 가장 가까운 열쇠 쪽을 알려 준다
  const k = h.K.filter(q => !q.got).sort((a, d) => Math.hypot(a.x - P.x, a.y - P.y) - Math.hypot(d.x - P.x, d.y - P.y))[0];
  edgeArrow(k.x, k.y, cx, cy, '#ffe08a');
}
/* 위쪽 막대 글 */
function hidHud(el) {
  const h = G.hid,
    s = Math.max(0, Math.ceil(HID_T - h.t)),
    a = HID[h.k].hud(h),
    t = `${a} <b>${_t('{s}초', {s})}</b>`;
  el.hidden = !!h.done;
  if (el._h !== t) el.innerHTML = el._h = t;
}
