/* ======================= v0.51 개인 수련 (설계 docs/superpowers/specs/2026-12-24-personal-training-design.md) =======================
   퇴마사마다 세 줄: a 손에 익은 무기(3단계) · b 몸에 밴 솜씨(3단계) · c 비전(1단계, a와 b를 마치면 열림).
   숫자는 이 표의 v에만 두고 글은 {v}로 끼워 넣는다(글과 규칙이 어긋나지 않게).
   판에서는 G.ps = {a, b, c}(그 퇴마사 것, 모두 0이면 null). 엔진의 고리는 모두 if (G.ps) 뒤에 있어서,
   개인 수련이 없는 사람의 판은 v0.50과 한 치도 다르지 않다(personal_fx 시험). */
const PS_COST = {a: [100, 200, 300], b: [100, 200, 300], c: [500]};
const PS = {
  professor: {
    a: {n: '번지는 잉크', d: '잉크가 튀어 곁의 괴물도 피해의 {v}%를 입는다', v: [4, 7, 10]},
    b: {n: '예습', d: '출정하자마자 레벨업을 {v}번 한다', v: [1, 2, 3]},
    c: {n: '명강의', d: '출정부터 60초마다 대강의를 편다. 레벨 74부터는 24초마다, 글자 9 → 14'}
  },
  doctor: {
    a: {n: '벌어진 상처', d: '메스에 맞은 괴물이 2초 동안 피를 흘려 피해 +{v}%', v: [8, 16, 24]},
    b: {n: '응급 처치', d: '체력이 30% 아래로 떨어지면 {v}%를 되찾는다(막마다 한 번)', v: [15, 20, 25]},
    c: {n: '두 배 처방', d: '출정부터 60초마다 만병통치를 쓴다. 레벨 74부터는 24초마다, 회복 35 → 50%'}
  },
  hunter: {
    a: {n: '코앞의 한 방', d: '바로 앞의 괴물에게 엽총 피해 +{v}%', v: [10, 20, 30]},
    b: {n: '노려보기', d: '엘리트와 보스에게 주는 피해 +{v}%', v: [2, 4, 6]},
    c: {n: '재장전', d: '출정부터 60초마다 일제 사격을 한다. 레벨 74부터는 24초마다, 절반 세기로 한 번 더'}
  },
  gravedigger: {
    a: {n: '무거운 삽', d: '삽 피해 +{v}%, 괴물을 더 멀리 밀어낸다', v: [3, 6, 9]},
    b: {n: '굳은살', d: '체력이 절반 아래면 받는 피해 −{v}%', v: [6, 12, 18]},
    c: {n: '긴 행렬', d: '출정부터 60초마다 장례 행렬이 지난다. 레벨 74부터는 24초마다, 마차 3 → 5'}
  },
  photographer: {
    a: {n: '눈부신 건판', d: '건판 피해 +{v}%, 베인 괴물이 잠깐 느려진다', v: [6, 12, 18]},
    b: {
      n: '찰나의 섬광',
      d: [
        '엘리트나 보스를 쓰러뜨리면 둘레의 괴물 탄이 사라진다',
        '엘리트나 보스를 쓰러뜨리면 넓은 둘레의 괴물 탄이 사라진다',
        '엘리트나 보스를 쓰러뜨리면 화면의 괴물 탄이 모두 사라진다'
      ],
      v: [70, 110, 9999]
    },
    c: {n: '연속 촬영', d: '출정부터 60초마다 일제 섬광이 터진다. 레벨 74부터는 24초마다, 섬광 14 → 20'}
  },
  acrobat: {
    a: {n: '구르는 기세', d: '하나 꿰뚫을 때마다 굴렁쇠 피해 +{v}%', v: [6, 12, 18]},
    b: {n: '앙코르', d: '성좌의 부름이나 궁극 오의 뒤 {v}초 동안 재사용 대기 −20%', v: [3, 4, 5]},
    c: {n: '커튼콜', d: '출정부터 60초마다 대단원을 연다. 레벨 74부터는 24초마다, 멈춤 3 → 4.5초'}
  }
};

/* ---- 저장과 사기 ---- */
const psMax = k => PS_COST[k].length;
/* 저장에서 읽은 단계(옛 저장·깨진 값은 0~최댓값으로 바로잡아 읽음) */
function psLv(cid, k) {
  const o = meta.ps && meta.ps[cid],
    v = o ? Math.floor(Number(o[k])) : 0;
  return v > 0 ? Math.min(psMax(k), v) : 0;
}
const psSum = cid => psLv(cid, 'a') + psLv(cid, 'b') + psLv(cid, 'c');
const psOpen = cid => psLv(cid, 'a') >= psMax('a') && psLv(cid, 'b') >= psMax('b');
/* 다음 단계 값. 다 샀거나 비전이 아직 닫혀 있으면 null */
function psCost(cid, k) {
  const l = psLv(cid, k);
  if (l >= psMax(k) || (k === 'c' && !psOpen(cid))) return null;
  return PS_COST[k][l];
}
function psBuy(cid, k) {
  const c = psCost(cid, k);
  if (c == null || meta.coins < c || !PS[cid] || !unlocked('char:' + cid)) return false;
  meta.ps = meta.ps || {};
  const l = {a: psLv(cid, 'a'), b: psLv(cid, 'b'), c: psLv(cid, 'c')};
  l[k]++;
  meta.ps[cid] = l;
  meta.coins -= c;
  saveMeta();
  return true;
}
/* 그 단계의 효과 글(표의 글은 applyLang이 덧씌우고, 숫자는 여기서 끼움) */
function psText(cid, k, lv) {
  const L = PS[cid][k];
  return fillT(Array.isArray(L.d) ? L.d[lv - 1] : L.d, {v: L.v ? L.v[lv - 1] : ''}, LANG === 'ko');
}

/* ---- 판 안에서 ----
   출정을 시작할 때 한 번 읽고, 그 판에서는 저장이 바뀌어도 그대로다. */
const PS_CLOSE = 56, // 코앞의 한 방: 이 안이면 바로 앞
  PS_SPLASH = 22, // 번지는 잉크가 튀는 둘레
  PS_ULT0 = 20, // 비전: 궁극 오의를 깨치기 전, 첫 번째까지 걸리는 초
  PS_ULT = 60, // 그 뒤 되풀이하는 초(깨친 뒤에는 updCall의 24초)
  PS_NB = [];
function psStart() {
  const c = G.cid,
    l = {a: psLv(c, 'a'), b: psLv(c, 'b'), c: psLv(c, 'c')};
  G.ps = PS[c] && l.a + l.b + l.c > 0 ? l : null;
  if (c === 'professor') for (let i = 0; i < psV('b'); i++) G.queue.push('lvl'); // 예습
  if (l.c) G.psUlt = {t: PS_ULT0};
}
/* updCall: 깨치기 전에도 60초마다. 한밤의 사건 안내가 떠 있는 동안에는 필살기 글씨로 덮지 않게 기다린다 */
function psEarly(dt) {
  G.psUlt.t -= dt;
  if (G.psUlt.t > 0 || G.clearT !== undefined || G.bossDone || (G.ev && G.ev.t < 4)) return;
  G.psUlt.t = PS_ULT;
  castUlt();
}
/* 비전으로 커진 궁극 오의인가(레벨 74에 깨친 뒤에만. 그 전에 60초마다 쓰는 것은 본디 크기) */
const psBig = () => !!(G.ps && G.ps.c && G.ult);
/* 이 판에서 지금 힘을 내는 숫자(표의 v). 사지 않았으면 0 */
function psV(k) {
  const l = G.ps ? G.ps[k] : 0;
  return l > 0 ? PS[G.cid][k].v[l - 1] : 0;
}
/* 지금 때리는 것이 시작 무기의 직접 타격인가(지속 피해·번진 피해는 아님) */
const psOwn = noCrit => !noCrit && !G._dg && G.ps.a > 0 && (HSRC || CUR_SRC) === CHARS[G.cid].start;
/* 1보다 작은 피해도 기댓값대로(hurt는 1 아래를 모두 1로 올린다) */
function psHurt(e, v) {
  const n = Math.floor(v) + (rand() < v % 1 ? 1 : 0);
  if (n > 0) hurt(e, n, 0, 0, 0, true);
}
/* hurt: 때리기 전에 피해 고치기 */
function psDmg(e, dmg, noCrit) {
  const c = G.cid,
    P = G.P;
  if (c === 'hunter' && (e.elite || e.boss)) dmg *= 1 + psV('b') / 100; // 노려보기는 모든 피해에
  if (!psOwn(noCrit)) return dmg;
  const near1 = (e.x - P.x) ** 2 + (e.y - P.y) ** 2 < PS_CLOSE * PS_CLOSE;
  if (c === 'gravedigger' || c === 'photographer' || (c === 'hunter' && near1)) dmg *= 1 + psV('a') / 100;
  return dmg;
}
const psKb = noCrit => (G.cid === 'gravedigger' && psOwn(noCrit) ? 1 + 0.2 * G.ps.a : 1);
/* hurt: 맞은 뒤. dmg는 실제로 들어간 피해 */
function psHit(e, dmg) {
  const c = G.cid,
    v = psV('a');
  if (c === 'professor') {
    G._dg = 1; // 번진 피해는 다시 번지지 않는다
    for (const o of near(e.x, e.y, PS_SPLASH, PS_NB)) if (o !== e && !o.prop) psHurt(o, (dmg * v) / 100);
    G._dg = 0;
    if (vrand() < 0.35) particle(e.x, e.y - 3, '#3a4a7a', 2, 40, 0.25);
  } else if (c === 'doctor') {
    if (!(e.psBn > 0)) {
      e.psBk = 0.5;
      e.psBl = 0;
    }
    e.psBn = 4; // 0.5초마다 네 번 = 2초
    e.psBl = Math.max(e.psBl, (dmg * v) / 100);
  } else if (c === 'photographer' && !e.boss) e.slow = Math.max(e.slow, 0.5);
}
/* updEnemies: 벌어진 상처가 피를 흘린다 */
function psBleed(e, dt) {
  e.psBk -= dt;
  if (e.psBk > 0) return;
  e.psBk += 0.5;
  e.psBn--;
  HSRC = 'scalpel';
  psHurt(e, e.psBl / 4);
  HSRC = null;
  if (vrand() < 0.6) particle(e.x, e.y - 3, '#b3303a', 1, 18);
}
/* 굴렁쇠가 괴물 하나를 꿰뚫은 뒤 */
function psRoll(p) {
  if (G.cid !== 'acrobat' || !G.ps.a || p.src !== CHARS.acrobat.start) return;
  if (p.psN === undefined) {
    p.psN = 0;
    p.psD = p.dmg;
  }
  p.psN = Math.min(5, p.psN + 1);
  p.dmg = p.psD * (1 + (psV('a') / 100) * p.psN);
}
/* damagePlayer: 묘지기의 굳은살 */
const psGuard = () => (G.cid === 'gravedigger' && G.P.hp < G.P.maxHp / 2 ? 1 - psV('b') / 100 : 1);
/* damagePlayer: 맞은 뒤 의사의 응급 처치(막마다 한 번) */
function psAid() {
  const P = G.P,
    v = G.cid === 'doctor' ? psV('b') : 0,
    at = (G.loop || 0) * 100 + G.stage;
  if (!v || P.hp <= 0 || P.hp >= P.maxHp * 0.3 || G.psAidAt === at) return;
  G.psAidAt = at;
  heal((P.maxHp * v) / 100 / P.healM);
  toast(_t('응급 처치'), 'big');
  particle(P.x, P.y - 6, '#9af0b0', 18, 60, 0.6);
  sfx('i_aid');
}
/* kill: 엘리트나 보스를 쓰러뜨린 순간, 사진사의 찰나의 섬광 */
function psSnap() {
  const P = G.P,
    r = G.cid === 'photographer' ? psV('b') : 0;
  if (!r) return;
  let n = 0;
  for (const q of G.ebul) {
    const dx = Math.abs(q.x - P.x),
      dy = Math.abs(q.y - P.y);
    if (q.life > 0 && (r > 999 ? dx < W / 2 + q.r && dy < H / 2 + q.r : dx * dx + dy * dy < r * r)) {
      q.life = 0;
      n++;
    }
  }
  if (!n) return;
  flash('255,244,214', 0.22);
  G.fx.push({t: 'ring', x: P.x, y: P.y, r: 4, maxR: Math.min(r, W / 2), col: '#fff0c8', life: 0.3, max: 0.3});
}
/* 성좌의 부름이나 궁극 오의를 쓴 뒤, 곡예사의 앙코르(recompute가 재사용 대기 −20%) */
function psEncore() {
  const v = G.cid === 'acrobat' ? psV('b') : 0;
  if (!v) return;
  G.psEnc = v;
  recompute();
}

/* ---- 수련장의 「개인 수련」 탭 ---- */
let psSel = 'professor'; // 지금 보고 있는 퇴마사
const psName = cid => (cid === 'acrobat' ? _t('곡예사') : CHARS[cid].name); // 좁은 칸이라 「곡마단 곡예사」는 줄여 쓴다
/* 카드 셋에 쓸 글(그리기와 나누어 시험하기 쉽게) */
function psCards(cid) {
  const lock = !unlocked('char:' + cid);
  return ['a', 'b', 'c'].map(k => {
    const l = psLv(cid, k),
      mx = psMax(k),
      c = psCost(cid, k),
      done = l >= mx;
    return {
      k,
      kind:
        k === 'a'
          ? _t('손에 익은 무기 · {n}', {n: WD[CHARS[cid].start].name})
          : k === 'b'
            ? _t('몸에 밴 솜씨')
            : _t('비전 · {n}', {n: ULT[cid].n}),
      n: PS[cid][k].n,
      pips: '●'.repeat(l) + '○'.repeat(mx - l),
      cur: psText(cid, k, Math.max(1, l)),
      next: l && !done ? psText(cid, k, l + 1) : '',
      btn: done ? _t('완료') : lock ? _t('잠김') : c == null ? _t('앞의 둘을<br>마치면') : _t('{c}실링', {c}),
      dis: done || lock || c == null || meta.coins < c
    };
  });
}
const psTie = s => s.replace(/%(?=[가-힣])/g, '%\u2060'); // 「7%」와 「를」 사이에서 줄이 바뀌지 않게 폭 없는 이음표를 넣는다
function renderPersonal(box) {
  const who = $('#psWho');
  who.innerHTML = '';
  for (const id in CHARS) {
    const bt = document.createElement('button'),
      lock = !unlocked('char:' + id);
    bt.id = 'psw-' + id;
    bt.className = lock ? 'locked' : '';
    bt.setAttribute('aria-pressed', psSel === id);
    bt.innerHTML = `<img src="${big(charSpr(CHARS[id].look).n, 6)}" alt=""><span><b>${psName(id)}</b><i>${lock ? _t('잠김') : psSum(id) + '/7'}</i></span>`;
    bt.onclick = () => {
      psSel = id;
      renderShop();
    };
    who.appendChild(bt);
  }
  for (const c of psCards(psSel)) {
    const d = document.createElement('div');
    d.className = 'it' + (c.k === 'c' ? ' vis' : '');
    d.innerHTML = `<div class="cm"><span class="psk">${c.kind}</span><b>${c.n}</b> <span class="pips">${c.pips}</span><p>${psTie(c.cur)}</p>${
      c.next ? `<p class="nx">${_t('다음: {d}', {d: psTie(c.next)})}</p>` : ''
    }</div><button id="psb-${c.k}" ${c.dis ? 'disabled' : ''}>${c.btn}</button>`;
    d.querySelector('#psb-' + c.k).onclick = () => {
      if (!psBuy(psSel, c.k)) return;
      renderShop();
      sfx('w_buy');
    };
    box.appendChild(d);
  }
}
/* 상태창: 이 판에서 힘을 내는 개인 수련 */
function psStatus() {
  if (!G.ps) return '';
  return ['a', 'b', 'c']
    .filter(k => G.ps[k])
    .map(k =>
      _t(
        '<div class="strow pst-line"><span class="ic"><span class="seal" style="background:#8a6a2a">{g}</span></span><div><p><b>{n}</b> <small>개인 수련 {l}/{m}</small></p><p>{d}</p></div></div>',
        {
          g: '◆',
          n: PS[G.cid][k].n,
          l: G.ps[k],
          m: psMax(k),
          d: psText(G.cid, k, G.ps[k])
        }
      )
    )
    .join('');
}
