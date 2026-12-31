/* ======================= tasks & codex ======================= */
function V(key) {
  if (key === 'anomKinds') return anomFound();
  if (key === 'elite2Kinds')
    return STAGES.filter(s => {
      const id = s.elite2;
      return id && ((meta.seen[id] || {}).k || 0) + (((G && G.rs.seen[id]) || {}).k || 0) > 0;
    }).length; // 이번 판에 잡은 것도 셈
  if (key === 'fragN') return TALE_IDS.reduce((a, id) => a + meta.tale.frag[id], 0);
  if (key === 'taleN') return TALE_IDS.filter(id => meta.tale.done[id]).length;
  if (key === 'ending') return meta.ending.seen ? 1 : 0;
  if (key === 'charN') return Object.keys(CHARS).filter(id => unlocked('char:' + id)).length;
  if (key === 'runs') return meta.hub.runs || 0;
  if (key.startsWith('evo:')) {
    const id = key.slice(4);
    return (meta.stats.evoList || []).includes(id) || (G && G.rs.evo.has(id)) ? 1 : 0;
  }
  if (key.startsWith('kills_')) {
    const c = key.slice(6);
    return (meta.stats[key] || 0) + (G && !G.merged && G.cid === c ? G.rs.kills : 0);
  }
  if (/^br[01]_/.test(key)) {
    const b = +key[2],
      c = key.slice(4);
    return Math.max(meta.stats[key] || 0, G && G.mode !== 'tale' && G.cid === c && G.P.branch === b ? G.P.tier : 0);
  }
  if (G && G.mode === 'tale' && TALE_NOREC.test(key)) return meta.stats[key] || 0;
  if (key.startsWith('clear_')) return meta.stats[key] || 0;
  if (key === 'ksN') return ksOwned().length;
  if (key === 'codex') {
    const s = new Set([...Object.keys(meta.seen), ...(G ? Object.keys(G.rs.seen) : [])]);
    return s.size;
  }
  if (key === 'evo') {
    const s = new Set([...(meta.stats.evoList || []), ...(G ? [...G.rs.evo] : [])]);
    return s.size;
  }
  const m = meta.stats[key] || 0;
  if (!G || G.merged) return m;
  let r = G.rs[key] || 0;
  if (key.startsWith('tier_')) r = key === 'tier_' + G.cid ? G.P.tier : 0;
  if (key === 'petLv') r = G.pet ? G.pet.lv : 0;
  if (key === 'maxStage') r = G.mode === 'tale' ? 0 : G.stage + 1;
  return MAXKEYS.has(key) ? Math.max(m, r) : m + r;
}
function grantReward(rw) {
  if (rw.coins) meta.coins += rw.coins;
  if (rw.unlock && !meta.unl.includes(rw.unlock)) meta.unl.push(rw.unlock);
  for (const k of ['rr', 'sk', 'bn'])
    if (rw[k]) {
      meta.extra[k] = (meta.extra[k] || 0) + rw[k];
      if (G) G[k] += rw[k];
    }
}
function checkTasks() {
  let any = false;
  for (const t of TASKS) {
    if (meta.done.includes(t.id)) continue;
    if (V(t.key) >= t.need) {
      meta.done.push(t.id);
      grantReward(t.rw);
      any = true;
      taskToast(t);
    }
  }
  if (any) saveMeta();
}

/* ---- v16.2 다음 목표: 가까운 과업 셋, 이번 출정의 전→후 ---- */
const fmtN = n => Number(n).toLocaleString('ko-KR');
// 퇴마사 전용 과업이면 그 퇴마사 id (목표 키가 「_퇴마사」로 끝나거나, 그 퇴마사 시작 무기의 진화)
function taskOwner(t) {
  const k = t.key;
  for (const c in CHARS) {
    if (k.endsWith('_' + c) || k === 'evo:' + CHARS[c].start) return c;
  }
  return null;
}
const isUnlockTask = t => !!(t.rw.unlock && /^(char|w):/.test(t.rw.unlock));
function goalOpen(t) {
  if (meta.done.includes(t.id)) return false;
  const o = taskOwner(t);
  return !o || unlocked('char:' + o);
}
function goalItem(t) {
  const v = Math.min(V(t.key), t.need);
  return {t, v, need: t.need, ratio: v / t.need};
}
const goalCmp = (a, b) => b.ratio - a.ratio || isUnlockTask(b.t) - isUnlockTask(a.t) || a.need - b.need;
function nextGoals(n = 3) {
  const all = TASKS.filter(goalOpen).map(goalItem).sort(goalCmp);
  const pick = all.slice(0, n);
  if (n >= 3 && pick.length === n && !pick.some(g => isUnlockTask(g.t))) {
    const u = all.find(g => isUnlockTask(g.t));
    if (u) {
      u.unlockSlot = true;
      pick[n - 1] = u;
    }
  }
  return pick;
}
function goalSnap() {
  const s = {};
  for (const t of TASKS) if (!meta.done.includes(t.id)) s[t.id] = V(t.key);
  G.goal0 = s;
  G.done0 = meta.done.length;
}
function runGoals() {
  if (!G || !G.goal0) return {moved: [], done: []};
  const done = meta.done
    .slice(G.done0)
    .map(id => TASKS.find(t => t.id === id))
    .filter(Boolean);
  const moved = [];
  for (const t of TASKS) {
    if (!(t.id in G.goal0) || !goalOpen(t)) continue;
    const to = Math.min(V(t.key), t.need),
      from = Math.min(G.goal0[t.id], t.need);
    if (to > from) moved.push({t, from, to, v: to, need: t.need, ratio: to / t.need});
  }
  moved.sort(goalCmp);
  return {moved: moved.slice(0, 3), done};
}
function goalLine(g) {
  const t = g.t,
    n = v => (t.need < 1000 ? v : fmtN(v)),
    p = t.need > 1 ? (g.from !== undefined ? `${n(g.from)} → ${n(g.to)}/${n(t.need)}` : `${n(g.v)}/${n(t.need)}`) : '';
  return `<div class="gl"><img src="${taskBadge(t)}" alt=""><span>${t.n}<small>${t.d}</small></span><span class="pv">${p}<small>${t.rwText}</small></span></div>`;
}
/* 결과 창의 과업: 이번에 이룬 것(두 줄까지)과 가까워진 것 셋(없으면 가까운 것 셋). 넘치면 fitWin이 셋째, 둘째 줄부터 뺀다 */
function goalsHTML(R) {
  const near = R && R.moved && R.moved.length ? null : nextGoals(3),
    list = near || R.moved,
    done = (R && R.done) || [];
  return (
    (done.length
      ? _t('<p class="gdone"><b>이룬 과업 {length}개</b> {p}</p>', {
          length: done.length,
          p: done.map(t => t.n).join(' · ')
        })
      : '') +
    `<h3>${list.length ? (near ? _t('가까운 과업') : _t('가까워진 과업')) : _t('모든 과업을 이루었다.')}` +
    `<button class="glk" id="goalsMore" type="button">${_t('퇴마 수첩에서 모두 보기')}</button></h3>${list.map(goalLine).join('')}`
  );
}
function hubGoalsHTML() {
  const g = nextGoals(3);
  if (!g.length) return '';
  return (
    _t('<b>가까운 과업</b> · ') +
    g
      .map(x => `${x.t.n} <span class="pg">${x.t.need === 1 ? x.t.d : `${fmtN(x.v)}/${fmtN(x.t.need)}`}</span>`)
      .join(' · ')
  );
}

/* ---- 과업 휘장 (도트 로고) ---- */
const TASK_IC = {
  k100: ['enemy', 'dokkaebi'],
  k5000: ['enemy', 'dokchief'],
  k20000: ['enemy', 'gumiho'],
  k50000: ['seal', 'C', '#7a2018'],
  s2: ['seal', '2', '#2f6b5a'],
  s5: ['seal', '5', '#2f6b5a'],
  s8: ['seal', '8', '#2f6b5a'],
  clear: ['seal', '☀', '#9a6a10'],
  curse5: ['seal', '☠', '#7a2018'],
  elite2_all: ['seal', '♛', '#5a3a6a'],
  curse10: ['seal', '☠', '#1a1418'],
  elite10: ['icon', 'chest'],
  mid10: ['seal', '♜', '#7a2018'],
  tteok20: ['icon', 'tteok'],
  pot30: ['seal', '◍', '#8a5a2b'],
  shrine5: ['seal', '★', '#2f6b5a'],
  shrine20: ['seal', '★', '#9a6a10'],
  tav100: ['icon', 'makgeolli'],
  evo1: ['icon', 'inkshot'],
  evo6: ['seal', '↑', '#3a5f9e'],
  evo12: ['seal', '↑', '#9a6a10'],
  lv30: ['seal', 'X', '#3a5f9e'],
  lv100: ['seal', 'C', '#3a5f9e'],
  pet10: ['pet', 'tiger'],
  dogam30: ['seal', '◎', '#4a3a30'],
  dogam58: ['seal', '◎', '#9a6a10'],
  awk1: ['seal', '✦', '#7a2018'],
  ult1: ['seal', '✶', '#7a2018'],
  duo1: ['seal', '∞', '#3a1a4a'],
  call30: ['seal', '↓', '#9a6a10'],
  fuse1: ['seal', '⊕', '#7a2018'],
  seal10: ['seal', '◈', '#7a2018'],
  graze100: ['seal', '∿', '#3a5f9e'],
  graze1000: ['seal', '≋', '#3a5f9e'],
  loop1: ['seal', '☾', '#1a1418'],
  loop3: ['seal', '☾', '#3a1a4a'],
  rush1: ['seal', '⚑', '#7a2018'],
  rush10: ['seal', '⚑', '#9a6a10'],
  var100: ['seal', 'Δ', '#2a2228'],
  anom6: ['seal', '?', '#3a1a4a'],
  anom12: ['seal', '?', '#9a6a10'],
  temper1: ['seal', '⚒', '#9a4a10'],
  temper10: ['seal', '⚒', '#7a2018'],
  dk1: ['seal', '☘', '#2a6a6a'],
  dk10: ['seal', '☘', '#1a4a4a'],
  quest10: ['seal', '✉', '#2f6b5a'],
  quest30: ['seal', '✉', '#9a6a10'],
  combo300: ['seal', '×', '#9a6a10'],
  combo1000: ['seal', '×', '#7a2018'],
  ks3: ['seal', '♥', '#7a2018'],
  allchar: ['seal', '6', '#9a6a10'],
  runs30: ['seal', 'X', '#4a3a30']
};
const TALE_TASK_IC = {
  t_frag1: ['seal', '❝', '#9a6a10'],
  t_tale1: ['seal', '§', '#2f4a7a'],
  t_ending: ['seal', '☀', '#7a2018']
};
function taskSpec(t) {
  if (TASK_IC[t.id]) return TASK_IC[t.id];
  if (TALE_TASK_IC[t.id]) return TALE_TASK_IC[t.id];
  const k = t.key;
  if (t.rw.unlock && t.rw.unlock.startsWith('char:')) return ['char', t.rw.unlock.slice(5)];
  if (t.rw.unlock && t.rw.unlock.startsWith('w:')) return ['icon', t.rw.unlock.slice(2)];
  if (k.startsWith('boss_')) return ['enemy', k.slice(5)];
  if (k.startsWith('tier_')) return ['tier', k.slice(5), 0, t.need - 1];
  if (/^br[01]_/.test(k)) return ['tier', k.slice(4), +k[2], t.need - 1]; // v19.0 6차 과업은 6차 차림
  if (k.startsWith('evo:')) return ['icon', k.slice(4)];
  if (k.startsWith('kills_')) return ['char', k.slice(6)];
  if (k.startsWith('clear_')) return ['char', k.slice(6), 'dawn'];
  if (k.startsWith('card:') || (t.rw.unlock || '').startsWith('card:'))
    return ['seal', CARDS[(t.rw.unlock || '').slice(5)] ? CARDS[t.rw.unlock.slice(5)].n[0] : '♠', '#2a2228'];
  return ['seal', '✓', '#4a3a30'];
}
const BADGE_BG = {char: '#3a4a6a', tier: '#5a4a7a', enemy: '#6a2a22', icon: '#4a3a2a', pet: '#3a5a3a', seal: '#2a2228'};
const badgeCache = {};
function taskBadge(t) {
  if (badgeCache[t.id]) return badgeCache[t.id];
  const sp = taskSpec(t),
    S = 36,
    c = document.createElement('canvas');
  c.width = c.height = S;
  const x = c.getContext('2d');
  x.imageSmoothingEnabled = false;
  // 양피지 틀
  x.fillStyle = '#0a080c';
  x.fillRect(0, 0, S, S);
  x.fillStyle = '#c9b48a';
  x.fillRect(1, 1, S - 2, S - 2);
  x.fillStyle = '#a8925f';
  x.fillRect(1, S - 3, S - 2, 2);
  x.fillRect(S - 3, 1, 2, S - 2);
  x.fillStyle = '#e8dcb8';
  x.fillRect(1, 1, S - 2, 1);
  x.fillRect(1, 1, 1, S - 2);
  for (const [px, py] of [
    [3, 3],
    [S - 5, 4],
    [4, S - 6],
    [S - 6, S - 5]
  ]) {
    x.fillStyle = '#8a7448';
    x.fillRect(px, py, 1, 1);
  }
  const ix = 4,
    iy = 4,
    iw = S - 8;
  x.fillStyle = sp[0] === 'seal' ? sp[2] : BADGE_BG[sp[0]];
  x.fillRect(ix, iy, iw, iw);
  x.fillStyle = 'rgba(0,0,0,0.25)';
  x.fillRect(ix, iy + iw - 2, iw, 2);
  let spr = null;
  if (sp[0] === 'char') {
    spr = charSpr(CHARS[sp[1]].look).n;
    if (sp[2] === 'dawn') {
      x.fillStyle = '#e0b048';
      x.fillRect(ix + 2, iy + 2, 6, 6);
      x.fillStyle = '#ffd880';
      x.fillRect(ix + 3, iy + 3, 4, 4);
    }
  } else if (sp[0] === 'tier') {
    const C = CHARS[sp[1]],
      tr = C.branches[sp[2]].tiers[Math.max(0, Math.min(C.branches[sp[2]].tiers.length - 1, sp[3]))];
    spr = charSpr(tr.look).n;
  } else if (sp[0] === 'enemy') {
    spr = ESPR[sp[1]] ? ESPR[sp[1]].n : null;
  } else if (sp[0] === 'icon') {
    spr = ICS[sp[1]] || null;
  } else if (sp[0] === 'pet') {
    spr = PSPR[sp[1]] ? PSPR[sp[1]].n : null;
  }
  if (spr) {
    const k = Math.max(1, Math.floor((iw - 2) / Math.max(spr.width, spr.height)));
    const w = spr.width * k,
      h = spr.height * k;
    x.drawImage(spr, ix + Math.floor((iw - w) / 2), iy + Math.floor((iw - h) / 2), w, h);
  } else {
    const g = sp[0] === 'seal' ? sp[1] : '?';
    x.font = `bold ${g.length > 1 ? 11 : 18}px "Song Myung","Noto Serif CJK KR",serif`;
    x.textAlign = 'center';
    x.textBaseline = 'middle';
    x.fillStyle = '#0a080c';
    x.fillText(g, S / 2 + 1, S / 2 + 2);
    x.fillStyle = '#fff3d0';
    x.fillText(g, S / 2, S / 2 + 1);
  }
  return (badgeCache[t.id] = big(c, 2));
}
function taskToast(t) {
  const box = $('#ach');
  if (!box) return;
  const d = document.createElement('div');
  d.className = 'achv';
  d.setAttribute('role', 'status');
  d.innerHTML = _t(
    '<img src="{p}" alt=""><div><small>과업 달성</small><b>{n}</b><span>{d}</span><em>{rwText}</em></div>',
    {p: taskBadge(t), n: t.n, d: t.d, rwText: t.rwText}
  );
  box.appendChild(d);
  while (box.children && box.children.length > 4) box.firstChild.remove();
  setTimeout(() => d.remove(), 2500);
  sfx('w_medal');
}
/* 출정이 끝날 때 받는 실링. 불길한 카드는 줍는 실링(G.mods.coin)과 함께 막·처치·평정 보너스에도 장마다 ×HYUNG_COIN(v21.2 검토) */
function runEarned(cleared) {
  const hy = Math.pow(HYUNG_COIN, (G.hyung || []).length);
  return Math.round(
    (G.coins +
      (Math.floor(G.kills / 150) +
        (G.mode === 'tale' ? G.tale.act : G.stage) * 15 +
        (cleared ? 150 : 0) +
        G.loop * 150) *
        hy) *
      (1 + G.curse * 0.15) *
      DIFFS[G.diff].coin *
      (G.mods.coinShop || 1)
  );
}
function mergeRun() {
  const rs = G.rs,
    st = meta.stats;
  for (const k of [
    'kills',
    'elites',
    'mids',
    'pots',
    'tteok',
    'shrines',
    'tavern',
    'awkTot',
    'duo',
    'calls',
    'fuse',
    'seals',
    'graze',
    'rushRounds',
    'rushClear',
    'variants',
    'temper',
    'dkIn',
    'quests',
    'rageKills',
    'events',
    'ev_coach',
    'ev_lamp',
    'ev_thief',
    ...Object.keys(HID).map(k => 'hid_' + k) // 곁가지 막마다
  ])
    st[k] = (st[k] || 0) + (rs[k] || 0);
  st.hid = Math.max(st.hid || 0, rs.hid || 0); // v0.44 한 출정에서 통과한 곁가지 막
  st.comboMax = Math.max(st.comboMax || 0, rs.comboMax || 0);
  for (const k in rs) if (k.startsWith('boss_')) st[k] = (st[k] || 0) + rs[k];
  if (G.mode !== 'tale') st.maxStage = Math.max(st.maxStage || 0, G.stage + 1);
  if (G.mode !== 'tale') {
    st.maxLevel = Math.max(st.maxLevel || 0, rs.maxLevel);
    st['tier_' + G.cid] = Math.max(st['tier_' + G.cid] || 0, G.P.tier);
  }
  st.ult = Math.max(st.ult || 0, G.rs.ult || 0);
  st.bestLoop = Math.max(st.bestLoop || 0, G.rs.bestLoop || 0);
  st.petLv = Math.max(st.petLv || 0, G.pet ? G.pet.lv : 0);
  st['kills_' + G.cid] = (st['kills_' + G.cid] || 0) + rs.kills;
  if (G.mode !== 'tale' && G.P.tier && G.P.branch != null) {
    const bk = 'br' + G.P.branch + '_' + G.cid;
    st[bk] = Math.max(st[bk] || 0, G.P.tier);
  }
  st.anoms = (st.anoms || 0) + (rs.anoms || 0);
  st.evoList = [...new Set([...(st.evoList || []), ...rs.evo])];
  for (const id in rs.seen) {
    const m = meta.seen[id] || (meta.seen[id] = {s: 1, k: 0});
    m.k += rs.seen[id].k;
  }
  /* v16.2 이번 출정 수치를 저장했으니 과업 계산(V)에서 다시 더하지 않는다 */
  G.merged = true;
}

/* ======================= level-up options ======================= */
const jobHas = (d, c) => d.job === c || !!(d.also && d.also.includes(c)); // v17.4: also = 함께 쓰는 퇴마사(명태: 무당·상인, 상인 됫박의 진화 짝)
const jobOk = d => !d.job || jobHas(d, G.cid);
const wUnlocked = id => !WD[id].lock || unlocked('w:' + id);
/* v20.6 칸 줄이기 · 2단계 성장(설계 docs/specs/2026-11-06-칸-줄이기-2단계-성장-v20.6.md) */
const W_SLOTS = 4, // 무기(type w) 칸(예전 6)
  P_SLOTS = 4, // 유물 칸(예전 6)
  STAGE_CHEST = 2; // 막 끝 상자 강화 수(예전 3, 삼재 +1은 그대로)
/* 무기가 더 클 곳이 없는지: 진화·합공 무기는 진화 Lv 5, 직업 기술은 숙련 3, 진화 안 한 무기는 Lv 5 */
function wFull(w) {
  const d = WD[w.id];
  if (w.lv < d.max) return false;
  if (d.type === 'c') return (w.mas || 0) >= MAS_MAX;
  if (w.evo) return (w.ev2 || 0) >= EV2_MAX;
  return true;
}
/* 다 큰 뒤에도 키울 곳(진화 Lv·숙련) — 레벨업 카드와 상자가 같이 씀 */
function growOpts(B) {
  const o = [];
  for (const w of G.weapons) {
    if (B && B.has(w.id)) continue;
    const d = WD[w.id];
    if (w.evo && w.lv >= d.max && (w.ev2 || 0) < EV2_MAX) o.push({k: 'evup', id: w.id, wt: 1.2});
    else if (d.type === 'c' && w.lv >= d.max && (w.mas || 0) < MAS_MAX) o.push({k: 'mas', id: w.id, wt: 1.2});
  }
  return o;
}
function genOptions() {
  const pool = [],
    B = G.banned;
  for (const w of G.weapons) {
    if (w.lv < WD[w.id].max && !B.has(w.id)) pool.push({k: 'wup', id: w.id, wt: WD[w.id].type === 'c' ? 1.5 : 1.3});
  }
  const wc = G.weapons.filter(w => WD[w.id].type === 'w').length;
  if (wc < W_SLOTS)
    for (const id in WD) {
      const d = WD[id];
      if (
        d.type === 'w' &&
        !d.fuse &&
        jobOk(d) &&
        wUnlocked(id) &&
        !B.has(id) &&
        !G.weapons.some(w => w.id === id || (w.kids && w.kids.some(k => k.id === id)))
      )
        pool.push({k: 'wnew', id, wt: d.job ? 1.3 : 0.9});
    }
  const pc = Object.keys(G.passives).length;
  for (const id in PD) {
    const d = PD[id];
    if (!jobOk(d) || B.has(id)) continue;
    const l = G.passives[id] || 0;
    if (l > 0 && l < d.max) pool.push({k: 'pup', id, wt: 1});
    else if (!l && pc < P_SLOTS) pool.push({k: 'pnew', id, wt: d.job ? 1 : 0.7});
  }
  pool.push(...growOpts(B));
  if (G.P.lvl >= 50 || !pool.length)
    for (const w of G.weapons) if (wFull(w) && !B.has(w.id)) pool.push({k: 'lb', id: w.id, wt: 0.8}); // v20.6 다 키운 뒤에만
  const apC = [], // v22.1 견습 카드 두 칸(퇴마사 칸은 하나 줄임)
    n = (G.P.luck ? 4 : 3) + G.mods.choice - (apC.length >= 2 ? 1 : 0), // v22.2 단련 한 장뿐이면 퇴마사 칸은 그대로
    picks = [];
  while (picks.length < n && pool.length) {
    const tot = pool.reduce((s, o) => s + o.wt, 0);
    let r = rand() * tot,
      i = 0;
    for (; i < pool.length - 1; i++) {
      r -= pool[i].wt;
      if (r <= 0) break;
    }
    picks.push(pool.splice(i, 1)[0]);
  }
  if (!picks.length && !apC.length) return [{k: 'heal'}, {k: 'cash'}].map(decorate);
  return [...picks, ...apC].map(decorate);
}
/* v18.6.2 가진 무기·기술의 아이콘 칸: 단계 그림이 있는 무기(방패)만 단계 그림, 직업 기술·다른 무기는 예전 iconHTML(직업 기술은 도장) */
function wIconHTML(w) {
  const d = WD[w.id];
  return d && d.lvName ? `<img src="${wIcon(w)}" alt="">` : iconHTML(w.id);
}
const starHTML = k => `<img class="pic" src="${starURL(k)}" alt="">`; // v0.20 별자리 그림
function iconHTML(id) {
  const d = WD[id];
  if (d && d.type === 'c')
    return SKART[id]
      ? `<img class="pic" src="${skURL(id)}" alt="">`
      : `<span class="seal" style="background:${d.col}">${d.g}</span>`;
  if (BLESS[id]) return starHTML(id);
  return `<img src="${ICON[id]}" alt="">`;
}
/* v17.4 진화 짝 강조: 무기 카드는 짝 유물을 가졌는지, 유물 카드는 그 유물과 짝인 무기를 가졌는지 보여 준다.
   evoState → {kind:'w'|'p', pair(강조할지), ready(상자를 열면 진화), rows:[{wid,pid,own,lv,evoName}]} · 진화했거나 짝이 없으면 null */
function evoState(o) {
  if (!G) return null;
  if (o.k === 'wnew' || o.k === 'wup') {
    const d = WD[o.id];
    if (!d || d.type !== 'w' || !d.evo) return null;
    const w = G.weapons.find(w => w.id === o.id);
    if (w && w.evo) return null;
    const lv = w ? w.lv : 0,
      has = (G.passives[d.evo] || 0) > 0,
      nl = o.k === 'wup' ? lv + 1 : 1;
    return {
      kind: 'w',
      pair: has,
      ready: has && nl >= d.max,
      rows: [{wid: o.id, pid: d.evo, own: has, lv, evoName: d.evoName}]
    };
  }
  if (o.k === 'pnew' || o.k === 'pup') {
    const rows = [];
    for (const wid in WD) {
      const d = WD[wid];
      if (d.evo !== o.id || d.type !== 'w' || !jobOk(d)) continue;
      const w = G.weapons.find(w => w.id === wid);
      if (w) {
        if (!w.evo) rows.push({wid, pid: o.id, own: true, lv: w.lv, evoName: d.evoName});
      } else if (wUnlocked(wid) && !G.weapons.some(x => x.kids && x.kids.some(k => k.id === wid)))
        rows.push({wid, pid: o.id, own: false, lv: 0, evoName: d.evoName});
    }
    if (!rows.length) return null;
    rows.sort((a, b) => b.own - a.own);
    return {kind: 'p', pair: rows.some(r => r.own), ready: rows.some(r => r.own && r.lv >= WD[r.wid].max), rows};
  }
  return null;
}
const epH = (id, name, own, lv) =>
  `<span class="ep ${own ? 'own' : 'no'}"><img src="${lv ? wIcon({id, lv}) : ICON[id]}" alt="">${name}</span>`;
/* 카드 아래의 진화 짝(v0.66 한 짝이 한 줄): 무기 카드는 짝 유물을, 유물 카드는 짝인 무기를 적는다. 카드 자신의 이름은 되풀이하지 않는다 */
function evoHTML(o) {
  const st = evoState(o);
  if (!st) return '';
  const row = r => {
    const none = _t('없음|짝'),
      [mate, have] =
        st.kind === 'w'
          ? [epH(r.pid, PD[r.pid].name, r.own), r.own ? _t('보유') : none]
          : [
              epH(r.wid, r.own ? wName({id: r.wid, lv: r.lv}) : WD[r.wid].name, r.own, r.own && r.lv),
              r.own ? _t('보유 LV ') + r.lv : none
            ];
    return `<span class="er">${mate} <i class="${r.own ? 'y' : 'n'}">${have}</i> → <b>${r.evoName}</b></span>`;
  };
  const soon = !st.ready
    ? ''
    : o.k === 'wup'
      ? _t('이번에 LV {n} · 보물상자를 열면 진화', {n: WD[o.id].max})
      : _t('보물상자를 열면 진화');
  return `<span class="evo"><span class="et">${_t('진화 짝')}</span>${st.rows.map(row).join('')}${soon && `<em>${soon}</em>`}</span>`;
}
/* 「피해 +」처럼 숫자 없이 끝나는 강화 글은 잘린 글처럼 보인다 → 「피해 증가」. 표의 글은 조선판과 같게 두고 보일 때만 바꾼다(v0.66) */
const upTxt = t => t.replace(/ ?\+(?=\s*(?:,|$))/g, _t(' 증가'));
/* 영어의 「Resurrectionist-Catcher」 같은 이름: 사파리는 keep-all이면 붙임표 뒤에서도 줄을 바꾸지 않아 좁은 칸 밖으로 나간다 → 나눌 자리를 넣는다 */
const hyBr = s => s.replace(/-/g, '-<wbr>');
function decorate(o) {
  if (o.k === 'heal')
    return {
      ...o,
      ic: iconHTML('tteok'),
      name: _t('빵 한 접시'),
      desc: _t('체력을 50 회복한다.'),
      badge: _t('보급'),
      bc: ''
    };
  if (o.k === 'cash')
    return {
      ...o,
      ic: iconHTML('coin'),
      name: _t('실링 꾸러미'),
      desc: _t('25실링을 얻는다.'),
      badge: _t('보급'),
      bc: ''
    };
  if (o.k === 'evup' || o.k === 'mas') {
    const w = G.weapons.find(w => w.id === o.id),
      ev = o.k === 'evup',
      a = ev ? w.ev2 || 0 : w.mas || 0,
      b = a + 1,
      mx = ev ? EV2_MAX : MAS_MAX,
      cd = ev ? (b === 3 || b === 5 ? _t(' · 재사용 −5%') : '') : b === MAS_MAX ? _t(' · 재사용 −10%') : '';
    return {
      ...o,
      ic: wIconHTML(w),
      name: wName(w) + (ev ? _t(' 진화 성장') : _t(' 숙련')),
      desc: _t('피해 +{p}% · 최대 체력 +{h} · 초당 회복 +{r}{cd}.', {
        p: Math.round((ev ? EV2_STEP : MAS_STEP) * 100),
        h: TRAIN_HP,
        r: TRAIN_REGEN,
        cd
      }),
      badge: ev ? _t('진화 Lv {a} → {b}/{m}', {a, b, m: mx}) : _t('숙련 {a} → {b}/{m}', {a, b, m: mx}),
      bc: ev ? 'lb' : 'cls' // 진화 성장은 한계 돌파와 같은 금빛 꼬리표
    };
  }
  if (o.k === 'lb') {
    const d = WD[o.id],
      w = G.weapons.find(w => w.id === o.id),
      l = w.lb || 0;
    return {
      ...o,
      ic: iconHTML(o.id),
      name: wName(w) + _t(' 한계 돌파'),
      desc: _t('피해 +5%{p}. 끝없이 쌓을 수 있다.', {p: (l + 1) % 5 === 0 ? _t(' · 범위 +10%') : ''}),
      badge: _t('돌파 {l} → {p}', {l: l, p: l + 1}),
      bc: 'lb'
    };
  }
  if (o.k === 'wnew' || o.k === 'wup') {
    const d = WD[o.id],
      w = G.weapons.find(w => w.id === o.id);
    if (o.k === 'wnew')
      return {
        ...o,
        ic: wIconHTML({id: o.id, lv: 1}),
        name: wName({id: o.id, lv: 1}),
        desc: d.desc[0],
        evo: evoHTML(o),
        badge: d.job ? _t('전용 무기') : _t('신규 무기'),
        bc: d.job ? 'job' : 'new',
        pair: !!(evoState(o) || {}).pair
      };
    return {
      ...o,
      ic: wIconHTML(w),
      name: !w.evo && d.lvName && wName(w) !== wName(w, w.lv + 1) ? `${wName(w)} → ${wName(w, w.lv + 1)}` : wName(w),
      desc: upTxt(d.desc[w.lv]),
      evo: evoHTML(o),
      badge: `LV ${w.lv} → ${w.lv + 1}`,
      bc: d.type === 'c' ? 'cls' : '',
      pair: !!(evoState(o) || {}).pair
    };
  }
  const d = PD[o.id],
    l = G.passives[o.id] || 0;
  return {
    ...o,
    ic: iconHTML(o.id),
    name: d.name,
    desc: d.desc,
    evo: evoHTML(o),
    badge: l ? `LV ${l} → ${l + 1}` : d.job ? _t('전용 유물') : _t('신규 유물'),
    bc: l ? '' : d.job ? 'job' : 'new',
    pair: !!(evoState(o) || {}).pair
  };
}
function applyOpt(o) {
  if (o.k === 'heal') heal(50);
  else if (o.k === 'cash') G.coins += 25;
  else if (o.k === 'wnew') addWeapon(o.id);
  else if (o.k === 'wup') G.weapons.find(w => w.id === o.id).lv++;
  else if (o.k === 'evup') {
    const w = G.weapons.find(w => w.id === o.id);
    if ((w.ev2 || 0) < EV2_MAX) {
      w.ev2 = (w.ev2 || 0) + 1;
      trainUp();
    }
  } else if (o.k === 'mas') {
    const w = G.weapons.find(w => w.id === o.id);
    if ((w.mas || 0) < MAS_MAX) {
      w.mas = (w.mas || 0) + 1;
      trainUp();
    }
  } else if (o.k === 'lb') {
    const w = G.weapons.find(w => w.id === o.id);
    w.lb = (w.lb || 0) + 1;
  } else {
    G.passives[o.id] = (G.passives[o.id] || 0) + 1;
    recompute();
  }
  refreshSlots();
}

/* ======================= screens ======================= */
const ARM_MS = 500; // 입력 보호: 고르기 창이 열린 뒤 0.5초 동안 누름 무시(프로젝트 규칙 0.3~0.6초, v17.2에서 0.18초 → 0.5초로 되돌림)
const PREP_ARM = 350; // v0.64 창을 여닫는 단추를 두 번 누르면 바뀐 화면의 같은 자리에 있는 것까지 눌렸다(출정 준비의 카드와 「출정」, 수련장에서는 실링이 쓰임, 시작 화면에서는 다른 창이 열림)
const PREP_SCREENS = new Set(['prep', 'shop', 'title', 'status', 'hub', 'arch', 'pause', 'over', 'codex']);
const OVER_ARM = 900; // v0.67 「다시 출정」이 늘 화면 아래에 있다. 쓰러지는 순간 그 자리에서 이동하던 엄지가 결과를 보기도 전에 누르지 않게
const PICK_SCREENS = new Set(['levelup', 'adv', 'bless', 'petpick', 'pick', 'chest', 'scene']);
let armUntil = 0;
/* v0.68 「출정 포기」는 두 번 눌러야 판이 끝난다. 한 번 누르면 「정말 포기?」로 바뀌고, 3초가 지나거나 창이 바뀌면 되돌아간다 */
const QUIT_MS = 3000;
let quitAt = 0; // 되묻기 시작한 때. 0이면 묻기 전
function quitAsk(on) {
  clearTimeout(quitAsk._t);
  quitAt = on ? performance.now() : 0;
  $('#quitBtn').classList.toggle('sure', on);
  if (on) quitAsk._t = setTimeout(() => quitAsk(false), QUIT_MS);
}
function show(id) {
  for (const s of document.querySelectorAll('.screen')) s.hidden = s.id !== id;
  $('#overlay').hidden = !id;
  $('#toast').classList.remove('over');
  $('#toast').style.visibility = id ? 'hidden' : ''; // v0.39 창 뒤에 큰 알림이 비치지 않게(없애면 닫을 때 움직임이 처음부터 다시 돌아서 가리기만)
  const from = modal;
  keyShow(id); // v0.82
  modal = id;
  quitAsk(false); // v0.68
  if (FIT_WIN[id]) $('#overlay').scrollTop = 0; // 앞에 보던 창을 내려 두었어도 맨 위에서 연다
  fitWin(id); // v0.67
  if (id === 'title') fitTitle();
  else titleView = null; // v0.57 다른 창에 다녀오면 고른 퇴마사의 카드로
  {
    const hb = $('#hudbtns');
    if (hb) hb.style.visibility = id ? 'hidden' : '';
    if (hb && !id && (from === 'pause' || from === 'status')) {
      // v0.68 두 창의 「계속」은 이 단추들과 같은 자리다. 톡톡 두 번 누르면 닫히자마자 다시 멈추거나 성좌의 부름이 나가 버렸다
      hb.classList.add('arming');
      clearTimeout(show._h);
      show._h = setTimeout(() => hb.classList.remove('arming'), PREP_ARM);
    }
  }
  if (document.activeElement && document.activeElement.blur)
    document.activeElement.blur(); /* 창이 떠도 누르고 있는 이동 손가락은 놓지 않는다(v16.3 이동 중 카드 고르기, v17.2에서 되돌림) */
  const ov = $('#overlay');
  // v0.80 쓰러뜨린 직후에 뜨는 창(상자 · 레벨업)은 마무리를 가리지 않게 잠깐 숨어 있는다. 판은 이미 멈춰 있다
  const late = PICK_SCREENS.has(id) ? hfWait() * 1000 : 0;
  ov.classList.toggle('late', late > 0);
  clearTimeout(show._l);
  if (late) show._l = setTimeout(() => ov.classList.remove('late'), late);
  const arm = PICK_SCREENS.has(id)
    ? ARM_MS + late
    : id === 'over' && from !== 'codex'
      ? OVER_ARM
      : PREP_SCREENS.has(id)
        ? PREP_ARM
        : 0;
  if (arm) {
    armUntil = performance.now() + arm;
    ov.classList.add('arming');
    clearTimeout(show._t);
    show._t = setTimeout(() => ov.classList.remove('arming'), arm);
  } else ov.classList.remove('arming');
}
const armed = () => performance.now() >= armUntil;
/* v16.3 고르기 창 터치: 다른 손가락이 화면에 닿아 있으면(이동 중) 휴대폰 브라우저가 탭을 클릭으로 보내지 않는다.
   고르기 창에서는 같은 버튼 위에서 손가락을 떼면 바로 누른 것으로 처리하고, 뒤따르는 클릭은 한 번 걸러 두 번 처리되지 않게 한다. */
{
  const ov = $('#overlay'),
    down = new Map();
  let tapAt = -1e9;
  const btnOf = e => (e.target && e.target.closest ? e.target.closest('button') : null);
  ov.addEventListener(
    'pointerdown',
    e => {
      if (e.pointerType === 'mouse') return;
      const bt = btnOf(e);
      if (bt && ov.contains(bt)) down.set(e.pointerId, {bt, x: e.clientX, y: e.clientY});
    },
    true
  );
  ov.addEventListener(
    'pointerup',
    e => {
      const d = down.get(e.pointerId);
      down.delete(e.pointerId);
      if (!d) return;
      if (btnOf(e) !== d.bt || Math.hypot(e.clientX - d.x, e.clientY - d.y) > 14) return;
      if (d.bt.disabled || !PICK_SCREENS.has(modal) || !armed() || !document.body.contains(d.bt)) return;
      tapAt = performance.now();
      d.bt.click();
    },
    true
  );
  ov.addEventListener('pointercancel', e => down.delete(e.pointerId), true);
  ov.addEventListener(
    'click',
    e => {
      if (e.isTrusted && performance.now() - tapAt < 700) {
        tapAt = -1e9;
        e.stopPropagation();
        e.preventDefault();
      }
    },
    true
  );
}
let curOpts = [],
  banMode = false;
function openLevel(regen = true) {
  if (regen) curOpts = genOptions();
  banMode = false;
  renderLevel();
  show('levelup');
  if (regen) sfx('w_level');
}
/* 이름과 꼬리표 · 효과 · 진화 짝을 나누어 담는 카드(v0.66 레벨업). 바꾸는 창(v0.75)도 쓴다 */
const cardHTML = (o, i) =>
  `<span class="ic">${o.ic}</span><span class="nb"><b class="nm${/→|.{25}/.test(o.name) ? ' lng' : ''}">${hyBr(o.name)}</b>${o.badge ? `<span class="badge ${o.bc}">${o.badge}</span>` : ''}</span><p>${o.desc}</p>${o.evo || ''}<kbd>${i + 1}</kbd>`;
function renderLevel() {
  const box = $('#luCards');
  box.innerHTML = '';
  box.className = `cards n${curOpts.length}${banMode ? ' banmode' : ''}`; // n1~n5: 고를 수. 모양 규칙이 읽어 줄과 높이를 정한다
  $('#luEye').textContent = 'LV ' + G.P.lvl;
  $('#luTitle').textContent = banMode
    ? _t('봉인할 것을 고르세요')
    : [_t('수련의 결실'), _t('깨달음이 오다'), _t('기운이 차오른다'), _t('한 고비를 넘다')][G.P.lvl % 4];
  curOpts.forEach((o, i) => {
    const bt = document.createElement('button');
    bt.className = 'card' + (o.pair ? ' pair' : '');
    bt.id = 'opt' + i;
    bt.innerHTML = cardHTML(o, i);
    bt.onclick = () => pickOpt(i);
    box.appendChild(bt);
  });
  $('#rrN').textContent = '×' + G.rr;
  $('#skN').textContent = '×' + G.sk;
  $('#bnN').textContent = '×' + G.bn;
  $('#rrBtn').disabled = G.rr <= 0;
  $('#skBtn').disabled = G.sk <= 0;
  $('#bnBtn').disabled = G.bn <= 0;
  $('#bnBtn').setAttribute('aria-pressed', banMode);
}
function pickOpt(i) {
  const o = curOpts[i];
  if (!o) return;
  if (banMode) {
    if (!o.id || G.bn <= 0) return;
    G.bn--;
    const isAp = /^ap/.test(o.k); // v22.1 견습 카드는 견습 카드로 바꿔 둘을 지킴 · 봉인 id는 'ap:'를 붙여 퇴마사 것과 따로
    G.banned.add(isAp ? 'ap:' + o.id : o.id);
    sfx('w_ban');
    const fresh = (isAp ? [] : genOptions().filter(x => !/^ap/.test(x.k))).filter(
      x => !curOpts.some(c => c.id === x.id && c.k === x.k)
    );
    curOpts[i] =
      fresh[0] || decorate(isAp && !curOpts.some(c => c.k === 'aptr') ? {k: 'aptr', id: 'aptr'} : {k: 'cash'});
    banMode = false;
    renderLevel();
    return;
  }
  applyOpt(o);
  sfx('w_pick');
  show(null);
}
function reroll() {
  if (G.rr <= 0) return;
  G.rr--;
  curOpts = genOptions();
  banMode = false;
  renderLevel();
  sfx('w_shuffle');
}
function skipLevel() {
  if (G.sk <= 0) return;
  G.sk--;
  G.coins += 5;
  sfx('w_buy');
  show(null);
}
let advPick = [];
function grantTier(bi, bonus) {
  const P = G.P,
    C = CHARS[G.cid];
  P.branch = bi;
  const t = C.branches[bi].tiers[P.tier];
  P.tier++;
  t.apply(G.base);
  if (bonus) bonus.f(G.base);
  addWeapon(t.skill, P.tier === 6 ? 5 : 1); // v0.52 마지막 전직의 기술은 완성된 채로 받는다(남은 시간이 짧아서)
  recompute();
  refreshSlots();
  show(null);
  queueFinal(); // 레벨 70을 넘겨 5차를 마친 경우
  toast(_t('{p} 전직 · {name}', {p: TIER_NAME[P.tier], name: t.name}), 'big');
  flash('255,230,160', 0.3);
  particle(P.x, P.y - 6, '#e0b048', 24, 70, 0.7);
  sfx('w_calling', undefined, P.tier === 6);
  if (P.tier === 1 && !G.pet && G.mode !== 'tale') openPet();
}
/* 갈래에서 앞으로 될 직업: 레벨 · 이름 · 기술 */
const advNext = br =>
  br.tiers.slice(1).map((t, i) => ({lv: i === 4 ? FINAL_LV : (i + 2) * 10, name: t.name, sk: WD[t.skill].name}));
/* v0.66 한 화면. 첫 전직: 두 길을 나란히(카드를 누르면 정해진다). 둘째부터: 새 직업의 알림판(누르는 것이 아님)과 함께 받을 수련 셋 */
function openAdv() {
  const P = G.P,
    C = CHARS[G.cid],
    box = $('#advCards'),
    lede = $('#advLede');
  box.innerHTML = '';
  advPick = [];
  const fin = P.tier === 5; // v0.52 마지막 전직
  $('#advEye').textContent = 'LV ' + (fin ? FINAL_LV : (P.tier + 1) * 10);
  box.className = P.tier ? 'advcards one' : 'advcards';
  const top = (t, badge) =>
      `<div class="top"><img src="${big(charSpr(t.look).n, 5)}" alt=""><div><span class="badge cls">${badge}</span><b>${hyBr(t.name)}</b></div></div>`,
    art = (t, lab) => `<div class="sk">${iconHTML(t.skill)}<div>${lab}<p>${psTie(WD[t.skill].desc[0])}</p></div></div>`,
    gain = t => `<div class="bn">${_t('전직 보너스 · {bonus}', {bonus: t.bonus})}</div>`;
  if (P.tier === 0) {
    $('#advTitle').textContent = _t('전직의 갈림길');
    lede.textContent = _t('한 길을 고르면 되돌릴 수 없다.');
    C.branches.forEach((br, i) => {
      const t = br.tiers[0],
        bt = document.createElement('button');
      bt.className = 'adv';
      bt.id = 'adv' + i;
      bt.innerHTML = `${top(t, br.name)}${art(t, _t('고유 기술 · {name}', {name: WD[t.skill].name}))}${gain(t)}<dl class="advnx">${advNext(
        br
      )
        .map(x => `<dt>LV${x.lv}</dt><dd class="nn">${hyBr(x.name)}</dd><dd>${x.sk}</dd>`)
        .join('')}</dl>`;
      bt.onclick = () => grantTier(i);
      box.appendChild(bt);
      advPick.push(() => grantTier(i));
    });
  } else {
    const br = C.branches[P.branch],
      t = br.tiers[P.tier],
      name = WD[t.skill].name;
    $('#advTitle').textContent = _t('{name}에서 {name2:으로}', {name: br.tiers[P.tier - 1].name, name2: t.name});
    lede.textContent = fin ? _t('19세기에 실제로 살았던 사람의 이름을 잇는다.') : '';
    const card = document.createElement('div');
    card.className = 'adv advinfo';
    const bonus = TIER_BONUS.slice()
      .sort(() => rand() - 0.5)
      .slice(0, 3);
    card.innerHTML = `${top(
      t,
      fin ? _t('{name} · 마지막 전직', {name: br.name}) : _t('{name} · {p}차', {name: br.name, p: P.tier + 1})
    )}${art(t, fin ? _t('완성된 고유 기술 · {name}', {name}) : _t('고유 기술 · {name}', {name}))}${
      t.who ? `<p class="who">${t.who}</p>` : ''
    }${gain(t)}<div class="tree">${br.tiers.map((x, i) => (i === P.tier ? `<span>${x.name}</span>` : x.name)).join(' → ')}</div>`;
    box.appendChild(card);
    /* v16.3 고르는 칸: 레벨업 카드처럼 칸 전체가 버튼 (전에는 큰 카드의 대부분이 눌리지 않고 아래 작은 버튼만 반응했다) */
    const side = document.createElement('div'),
      ask = document.createElement('p'),
      picks = document.createElement('div');
    side.className = 'advside';
    ask.className = 'psub';
    ask.textContent = _t('함께 받을 수련을 하나 고르면 전직이 끝난다.');
    picks.className = 'advpicks';
    bonus.forEach((bn, i) => {
      const bb = document.createElement('button');
      bb.className = 'card advpick';
      bb.id = 'adv' + i;
      bb.innerHTML = `<span class="ic"><span class="seal" style="background:#2f6b5a">▲</span></span><b>${bn.n}</b><kbd>${i + 1}</kbd>`;
      bb.onclick = () => grantTier(P.branch, bn);
      picks.appendChild(bb);
      advPick.push(() => grantTier(P.branch, bn));
    });
    side.appendChild(ask);
    side.appendChild(picks);
    box.appendChild(side);
    card.onclick = () => {
      picks.scrollIntoView({block: 'nearest', behavior: 'smooth'});
      picks.classList.remove('nudge');
      void picks.offsetWidth;
      picks.classList.add('nudge');
    };
  }
  lede.hidden = !lede.textContent;
  show('adv');
  sfx('w_adv');
}
let blessPick = [];
function openBless(title) {
  const box = $('#blessCards');
  box.innerHTML = '';
  blessPick = [];
  $('#blessTitle').textContent = title || _t('별자리께 기도하다');
  const ids = Object.keys(BLESS)
    .filter(id => (G.bless[id] || 0) < 3)
    .sort(() => rand() - 0.5)
    .slice(0, 3);
  const done = () => {
    if (G.afterBless) {
      const a = G.afterBless;
      G.afterBless = null;
      a();
    } else show(null);
  };
  const duos = Object.keys(DUO).filter(d => !G.duo[d] && G.bless[DUO[d].a] && G.bless[DUO[d].b]);
  if (duos.length && (rand() < 0.7 || !ids.length)) {
    const id = duos[(rand() * duos.length) | 0],
      u = DUO[id];
    if (ids.length >= 3) ids.pop();
    const bt = document.createElement('button');
    bt.className = 'card';
    bt.innerHTML = _t(
      '<span class="ic"><span class="seal" style="background:#3a1a4a;font-size:15px">{p}</span></span><div class="cm"><span class="badge duo">쌍성의 가호 · {n}+{n2}</span><b>{n3}</b><p>{d}</p></div><kbd>{p2}</kbd>',
      {p: duoG(id), n: BLESS[u.a].n, n2: BLESS[u.b].n, n3: u.n, d: u.d, p2: ids.length + 1}
    );
    const f = () => {
      sfx('w_pick');
      G.duo[id] = 1;
      G.rs.duo = (G.rs.duo || 0) + 1;
      recompute();
      refreshSlots();
      toast(_t('쌍성의 가호 · {n}', {n: u.n}), 'big');
      flash('220,180,255', 0.3);
      done();
    };
    bt.onclick = f;
    setTimeout(() => {
      blessPick.push(f);
      box.appendChild(bt);
    }, 0);
  }
  if (!ids.length && !duos.length) {
    heal(G.P.maxHp * 0.5);
    done();
    return;
  }
  ids.forEach((id, i) => {
    const g = BLESS[id],
      l = G.bless[id] || 0;
    const bt = document.createElement('button');
    bt.className = 'card';
    bt.innerHTML = `<span class="ic">${iconHTML(id)}</span><div class="cm"><span class="badge god">${l ? _t('{l} → {p}단계', {l: l, p: l + 1}) : _t('첫 축복')}</span><b>${g.n}</b><p>${g.d}</p></div><kbd>${i + 1}</kbd>`;
    const f = () => {
      sfx('w_pick');
      if (!l) G.blessOrder.push(id);
      G.bless[id] = l + 1;
      recompute();
      refreshSlots();
      toast(_t('{n}의 축복', {n: g.n}), 'big');
      done();
    };
    bt.onclick = f;
    blessPick.push(f);
    box.appendChild(bt);
  });
  show('bless');
  sfx('w_bless');
}
/* v0.65 펫 고르기. 넓은 화면: 카드 셋이 나란히 있고, 카드를 덮은 단추(.pk)를 누르면 바로 정해진다.
   휴대폰과 낮은 화면: 위의 칸을 눌러 하나씩 살펴보고(petShow) 아래의 「… 함께 간다」로 정한다. 어느 쪽을 보일지는 shell.html의 「v0.65」 모양 규칙이 정한다 */
let petPick = [],
  petAt = 0; // 살펴보고 있는 짐승
function openPet() {
  const ids = Object.keys(PETS),
    tabs = $('#petTabs'),
    box = $('#petCards');
  tabs.innerHTML = '';
  box.innerHTML = '';
  petPick = ids.map(id => () => (sfx('w_pick'), pickPet(id)));
  ids.forEach((id, i) => {
    const p = PETS[id],
      pic = `<img src="${big(PSPR[id].n, 5)}" alt="">`,
      tab = document.createElement('button'),
      card = document.createElement('div');
    tab.id = 'ptb' + i;
    tab.setAttribute('role', 'tab');
    tab.innerHTML = `${pic}<b>${p.n}</b>`;
    tab.onclick = () => petShow(i);
    tabs.appendChild(tab);
    const row = (k, lab) =>
      `<div class="petsk"><h3>${lab} <small>${_t('{p}초마다', {p: PET_CD[k]})}</small></h3><dl>${p.sk[k]
        .map(s => `<dt>LV${s.lv}</dt><dd><b>${s.n}</b> ${s.d}</dd>`)
        .join('')}</dl></div>`;
    card.className = 'petcard';
    card.innerHTML = `<div class="ptop">${pic}<b>${p.n}</b></div><p>${p.d}</p>${row('a', _t('일반 공격'))}${row('h', _t('홀딩 기술'))}${row('u', _t('궁극기'))}<button class="pk" id="pet${i}" aria-label="${petGoText(id)}"></button>`;
    card.querySelector('.pk').onclick = petPick[i];
    box.appendChild(card);
  });
  petShow(0);
  show('petpick');
  sfx('w_pet');
}
const petGoText = id => _t('{n:와} 함께 간다', {n: PETS[id].n});
function petShow(i) {
  petAt = i;
  [...$('#petTabs').children].forEach((b, k) => b.setAttribute('aria-selected', k === i));
  [...$('#petCards').children].forEach((c, k) => c.classList.toggle('off', k !== i));
  $('#petGo').textContent = petGoText(Object.keys(PETS)[i]);
}
$('#petGo').onclick = () => petPick[petAt]();
let chestCb = null;
function openChest(n, cb) {
  chestCb = cb || null;
  let sound = 'w_chest';
  const list = $('#lootList');
  list.innerHTML = '';
  const ev = G.weapons.find(
    w => !w.evo && WD[w.id].type === 'w' && w.lv >= WD[w.id].max && (G.passives[WD[w.id].evo] || 0) > 0
  );
  if (ev) {
    sound = 'w_evolve';
    ev.evo = true;
    if (!(ev.ev2 > 0)) {
      ev.ev2 = 1; // v20.6 진화 순간 진화 Lv 1
      trainUp();
    }
    G.rs.evo.add(ev.id);
    const d = WD[ev.id];
    list.innerHTML += `<div><img src="${ICON[ev.id]}" alt=""><div><span class="ev">${d.name} → ${d.evoName}</span><br>${d.evoDesc}</div></div>`;
    n--;
  } else {
    const fu = findFusion();
    if (fu) {
      sound = 'w_fuse';
      doFusion(fu);
      list.innerHTML += _t(
        '<div><img src="{p}" alt=""><div><span class="ev">합공 · {evoName} + {evoName2} → {n}</span><br>{d}</div></div>',
        {p: ICON[fu.id], evoName: WD[fu.a].evoName, evoName2: WD[fu.b].evoName, n: fu.n, d: fu.d}
      );
      n--;
    }
  }
  for (let i = 0; i < n; i++) {
    const c = [];
    for (const w of G.weapons) if (w.lv < WD[w.id].max) c.push({k: 'wup', id: w.id});
    for (const id in G.passives) if (G.passives[id] < PD[id].max) c.push({k: 'pup', id});
    c.push(...growOpts()); // v20.6 진화 Lv·숙련도 상자에서
    const full = G.weapons.filter(wFull);
    if (!c.length && full.length) {
      const w = full[(rand() * full.length) | 0]; // v20.6 한계 돌파는 다 키운 무기에만
      const o = decorate({k: 'lb', id: w.id});
      applyOpt(o);
      list.innerHTML += `<div><span class="ic">${o.ic}</span><b>${o.name}</b>&nbsp;${o.badge}</div>`;
      continue;
    }
    if (!c.length) {
      G.coins += 25;
      list.innerHTML += _t('<div><img src="{coin}" alt="">25실링</div>', {coin: ICON.coin});
      continue;
    }
    const o = decorate(c[(rand() * c.length) | 0]);
    applyOpt(o);
    list.innerHTML += `<div><span class="ic">${o.ic}</span><b>${o.name}</b>&nbsp;${o.badge}</div>`;
  }
  if (rand() < 0.4) {
    G.queue.push('seal');
    list.innerHTML += _t(
      '<div><span class="ic"><span class="seal" style="background:#7a2018">◈</span></span><b>인장 하나</b>&nbsp;상자를 닫으면 새긴다</div>'
    );
  }
  refreshSlots();
  if ($('#chestPic')) $('#chestPic').src = ICON.chest;
  show('chest');
  sfx(sound);
}

/* --- 선술집 between stages --- */
const TAVERN = [
  {id: 'gukbap', n: '스튜 한 그릇', d: '체력을 60% 회복한다.', p: 12, f: () => heal((G.P.maxHp * 0.6) / G.P.healM)},
  {
    id: 'makgeolli',
    n: '브랜디 한 잔',
    d: '다음 막 동안 공격력 +20%.',
    p: 18,
    f: () => {
      G.stageMight += 0.2;
      recompute();
    }
  },
  {
    id: 'santong',
    n: '새 카드 한 벌',
    d: '카드 섞기 +2.',
    p: 10,
    f: () => {
      G.rr += 2;
    }
  },
  {
    id: 'bujeok',
    n: '봉인 밀랍',
    d: '봉인 +1.',
    p: 10,
    f: () => {
      G.bn += 1;
    }
  },
  {
    id: 'mul',
    n: '물리기 패',
    d: '물리기 +2.',
    p: 8,
    f: () => {
      G.sk += 2;
    }
  },
  {
    id: 'bottari',
    n: '행상의 짐 꾸러미',
    d: '가진 무기나 유물 하나를 무작위로 강화한다.',
    p: 25,
    why: () => (bottariOpts().length ? null : _t('더 키울 무기·유물이 없다.')),
    f: () => {
      const c = bottariOpts();
      if (c.length) {
        const o = decorate(c[(rand() * c.length) | 0]);
        applyOpt(o);
        toast(o.k === 'lb' ? o.name : _t('{name} 강화', {name: o.name}));
      }
    }
  },
  {
    id: 'jeonghwa',
    n: '별빛 물 한 잔',
    d: '별자리께 올려 축복 하나를 고른다.',
    p: 35,
    why: () => (blessLeft() ? null : _t('받을 축복이 남지 않았다.')),
    f: () => {
      G.tavBless = true;
    }
  },
  {
    id: 'smith',
    n: '대장장이',
    d: '무기 하나를 내려놓고 셋 가운데 하나로 바꾼다(레벨 −1).',
    p: 30,
    swap: 'w', // v22.6 고르는 창을 거친 뒤에 값을 냄
    why: () => (swapOutW().length ? null : _t('바꿀 수 있는 무기가 없다.')),
    f: () => {}
  },
  {
    id: 'pmerch',
    n: '유물상',
    d: '유물 하나를 내려놓고 셋 가운데 하나로 바꾼다(레벨 −1).',
    p: 25,
    swap: 'p',
    why: () => (swapOutP().length ? null : _t('바꿀 수 있는 유물이 없다.')),
    f: () => {}
  },
  {
    id: 'injang',
    n: '인장 장인',
    d: '무기 하나에 인장을 새긴다.',
    p: 30,
    why: () =>
      G.weapons.some(w => (w.seals || []).length < sealSlots(w) && Object.keys(SEALS).some(k => sealOk(w, k)))
        ? null
        : _t('인장을 새길 빈 칸이 없다.'),
    f: () => {
      G.tavSeal = true;
    }
  }
];
/* 행상 보따리가 키울 수 있는 것 — 상자와 같은 규칙(Lv 5 전 → 진화 Lv·숙련 → 다 키운 무기 한계 돌파) */
function bottariOpts() {
  const c = [];
  for (const w of G.weapons) if (w.lv < WD[w.id].max) c.push({k: 'wup', id: w.id});
  for (const id in G.passives) if (G.passives[id] < PD[id].max) c.push({k: 'pup', id});
  for (const o of growOpts()) c.push({k: o.k, id: o.id});
  if (!c.length) for (const w of G.weapons) if (wFull(w)) c.push({k: 'lb', id: w.id}); // 키울 게 없으면 상자처럼 한계 돌파
  return c;
}
/* 받을 축복이 남았는지(보통 축복 3단계 전 또는 쌍성의 가호) */
function blessLeft() {
  return (
    Object.keys(BLESS).some(id => (G.bless[id] || 0) < 3) ||
    Object.keys(DUO).some(d => !G.duo[d] && G.bless[DUO[d].a] && G.bless[DUO[d].b])
  );
}
/* 지금 사도 효과가 없으면 그 까닭(살 수 있으면 null) */
function tavWhy(it) {
  return it.why ? it.why() : null;
}
/* 사기: 실링이 모자라거나 효과가 없으면 사지 않음(false) */
function tavBuy(it) {
  const p = tavPrice(it);
  if (G.coins < p || tavWhy(it)) return false;
  G.coins -= p;
  G.rs.tavern += p;
  G.tavBuy[it.id] = (G.tavBuy[it.id] || 0) + 1;
  it.f();
  return true;
}
const TAV_ICON = {
  gukbap: 'gukbap',
  makgeolli: 'makgeolli',
  santong: 'santong',
  bujeok: 'waxseal', // v0.16 없는 그림을 가리켜 물음표 네모로 보이던 두 물건
  mul: 'santong',
  bottari: 'bottari',
  jeonghwa: 'starwater',
  injang: 'signet',
  smith: 'moru',
  pmerch: 'bopan'
};
/* ---- v22.6 대장장이·유물상: 내려놓을 것 → 들어올 셋 → 값 ---- */
// 바꿀 수 있는 무기: 일반 무기(type w)만, 직업 시작 무기와 그것을 품은 합공 무기는 빼고
function swapOutW() {
  const st = CHARS[G.cid].start;
  return G.weapons.filter(w => WD[w.id].type === 'w' && w.id !== st && !(w.kids && w.kids.some(k => k.id === st)));
}
function swapInW(drop) {
  const B = G.banned,
    gone = new Set([drop.id, ...(drop.kids || []).map(k => k.id)]),
    c = [];
  for (const id in WD) {
    const d = WD[id];
    if (d.type !== 'w' || d.fuse || !jobOk(d) || !wUnlocked(id) || B.has(id) || gone.has(id)) continue;
    if (G.weapons.some(w => w.id === id || (w.kids && w.kids.some(k => k.id === id)))) continue;
    c.push(id);
  }
  const out = [];
  while (out.length < 3 && c.length) out.push(c.splice((rand() * c.length) | 0, 1)[0]);
  return swapSure(true, out, c);
}
const swapLvW = w => Math.max(1, (w.evo ? 5 : w.lv) - 1);
/* 바꾸면 사라지는 것(진화·합공·인장·담금질·한계 돌파) */
function swapLoss(w) {
  const l = [];
  if (w.evo) l.push(w.kids ? _t('합공') : _t('★진화'));
  if ((w.seals || []).length) l.push(_t('인장 {n}', {n: w.seals.length}));
  if (w.tm) l.push(_t('담금질'));
  if (w.lb) l.push(_t('한계 돌파 +{n}', {n: w.lb}));
  return l.join(', ');
}
function doSwapW(drop, id) {
  const lv = swapLvW(drop),
    i = G.weapons.indexOf(drop);
  G.weapons.splice(i, 1, {id, lv: Math.min(lv, WD[id].max), evo: false, t: 0.2, on: false, pos: []});
  G.rs.swaps = (G.rs.swaps || 0) + 1;
  recompute();
}
function swapOutP() {
  return Object.keys(G.passives).filter(id => G.passives[id] > 0);
}
function swapInP(dropId) {
  const B = G.banned,
    c = Object.keys(PD).filter(id => id !== dropId && jobOk(PD[id]) && !B.has(id) && !G.passives[id]),
    out = [];
  while (out.length < 3 && c.length) out.push(c.splice((rand() * c.length) | 0, 1)[0]);
  return swapSure(false, out, c);
}
function doSwapP(dropId, id) {
  const lv = Math.max(1, G.passives[dropId] - 1);
  delete G.passives[dropId];
  G.passives[id] = Math.min(lv, PD[id].max);
  G.rs.swaps = (G.rs.swaps || 0) + 1;
  recompute();
}
/* ---- v0.75 바꾸는 창의 진화 짝: 무엇을 내려놓아도 되고, 무엇이 지금 가진 것과 맞는지(설계 docs/superpowers/specs/2026-12-28-trade-pairs-design.md) ----
   칸 넷이 다 차면 레벨업에는 새 유물과 새 무기가 나오지 않는다. 그래서 여기서 고르는 것이 사실상 마지막인데, 레벨업 카드에는 있는 짝이 이 창에는 없었다 */
// 이 유물과 짝인, 지금 든 무기. 합공에 들어간 둘도 본다(둘 다 이미 진화한 것이다)
const mateWs = id => wAll().filter(w => WD[w.id].type === 'w' && !WD[w.id].fuse && WD[w.id].evo === id);
// 들어올 것이 지금 가진 것과 짝인가: 유물은 아직 진화하지 않은 무기의 짝일 때, 무기는 짝 유물을 가졌을 때
const swapFits = (isW, id) => (isW ? (G.passives[WD[id].evo] || 0) > 0 : mateWs(id).some(w => !w.evo));
/* 짝 보장(사용자 승인 예외): 셋 가운데 하나는 꼭 짝이 맞는다. 맞는 것이 남아 있지 않으면 뽑은 그대로. rest = 뽑고 남은 것 */
function swapSure(isW, out, rest) {
  if (out.some(id => swapFits(isW, id))) return out;
  const c = rest.filter(id => swapFits(isW, id));
  if (c.length) out[(rand() * out.length) | 0] = c[(rand() * c.length) | 0];
  return out;
}
const evoBox = (kind, tag, rows, end) =>
  `<span class="evo${kind && ' ' + kind}"><span class="et">${tag}</span>${rows.map(r => `<span class="er">${r}</span>`).join('')}${end ? `<em>${end}</em>` : ''}</span>`;
const doneRow = w => `${epH(w.id, WD[w.id].name, true)} — ${_t('이미 진화했다')}`;
/* 내려놓을 것에 붙는 표시. need 붉음 = 내려놓으면 진화를 잃는다 · free 초록 = 잃는 것이 없다 · 그 사이(짝은 없지만 인장 같은 것이 사라짐)는 빛깔 없이. 뜻은 색이 아니라 글로도 적는다 */
function swapMark(isW, x) {
  const mark = (kind, ...a) => ({need: kind === 'need', evo: evoBox(kind, ...a)}),
    free = _t('내려놓아도 됨');
  if (isW) {
    const loss = swapLoss(x),
      gone = loss && _t('바꾸면 사라짐: {l}', {l: loss}),
      d = WD[x.id];
    if (x.evo) return mark('need', _t('진화한 무기'), [gone]);
    const own = (G.passives[d.evo] || 0) > 0,
      row = `${epH(d.evo, PD[d.evo].name, own)} <i class="${own ? 'y' : 'n'}">${own ? _t('보유') : _t('없음|짝')}</i> → <b>${d.evoName}</b>`;
    return own ? mark('need', _t('진화할 수 있음'), [row], gone) : mark(gone ? '' : 'free', gone ? _t('짝 없음') : free, [row], gone);
  }
  const L = mateWs(x),
    wait = L.filter(w => !w.evo);
  if (wait.length)
    return mark(
      'need',
      _t('진화에 필요'),
      wait.map(w => `${epH(w.id, wName(w), true, w.lv)} LV ${w.lv} → <b>${WD[w.id].evoName}</b>`),
      _t('내려놓으면 진화할 수 없다')
    );
  if (L.length) return mark('free', free, L.map(doneRow));
  const far = (evoState({k: 'pup', id: x}) || {rows: []}).rows;
  return mark('free', free, far.length ? far.map(r => `${epH(r.wid, WD[r.wid].name, false)} — ${_t('지금 없는 무기의 짝')}`) : [_t('지금 든 무기와 짝이 아니다')]);
}
/* 들어올 것에 붙는 짝: 레벨업 카드와 같은 표시. 거기서는 비워 두는 두 경우(이미 진화한 무기의 짝 · 짝이 없음)도 여기서는 적는다 */
function swapPair(isW, id) {
  const L = isW ? [] : mateWs(id);
  return (
    evoHTML({k: isW ? 'wnew' : 'pnew', id}) ||
    (L.length ? evoBox('', _t('진화 짝'), L.map(doneRow)) : evoBox('', _t('짝 없음'), [_t('지금 든 무기와 짝이 아니다')]))
  );
}
/* 짝을 기다리는 것 → [이름, 찾을 것]. 유물상에서는 짝 유물이 아직 없는 무기, 대장장이에서는 짝인 무기가 하나도 없는 유물. 봉인한 것은 나오지 않으므로 뺀다 */
function swapWait(isW) {
  const B = G.banned;
  if (!isW)
    return G.weapons
      .filter(w => WD[w.id].type === 'w' && !w.evo && !G.passives[WD[w.id].evo] && !B.has(WD[w.id].evo))
      .map(w => [wName(w), PD[WD[w.id].evo].name]);
  return Object.keys(G.passives)
    .filter(id => G.passives[id] > 0 && !mateWs(id).length)
    .map(id => [PD[id].name, (evoState({k: 'pup', id}) || {rows: []}).rows.filter(r => !B.has(r.wid)).map(r => WD[r.wid].name).join(' · ')])
    .filter(r => r[1]);
}
/* 선술집에서 고르기 두 번 — 마지막에 고르면 값을 내고(tavBuy), 「그만두기」면 실링 그대로 back() */
function openSwap(it, back) {
  const isW = it.swap === 'w',
    eye = isW ? 'SMITH' : 'RELICS',
    stop = {
      ic: '<span class="seal" style="background:#4a3a30">‖</span>',
      badge: '',
      stop: true,
      name: _t('그만두기'),
      desc: _t('실링을 내지 않고 선술집으로 돌아간다.'),
      f: back
    },
    price = tavPrice(it);
  const second = drop => {
    const ins = isW ? swapInW(drop) : swapInP(drop),
      lv = isW ? swapLvW(drop) : Math.max(1, G.passives[drop] - 1);
    openPick(
      eye,
      isW ? _t('{n} 대신 들 무기', {n: wName(drop)}) : _t('{n} 대신 찰 유물', {n: PD[drop].name}),
      _t('들어올 것은 Lv {lv:로} 받는다. 값 {p}실링.', {lv, p: price}),
      [
        ...ins.map(id => {
          const D = isW ? WD[id] : PD[id],
            l2 = Math.min(lv, D.max),
            nm = isW ? wName({id, lv: l2}) : D.name;
          return {
            ic: isW ? wIconHTML({id, lv: l2}) : iconHTML(id),
            badge: 'LV ' + l2,
            bc: 'new',
            name: nm,
            desc: isW ? D.desc[0] : D.desc, // 무기는 무엇을 하는지(첫 줄)
            pair: swapFits(isW, id),
            evo: swapPair(isW, id),
            f: () => {
              if (!tavBuy(it)) return back();
              isW ? doSwapW(drop, id) : doSwapP(drop, id);
              sfx('w_swap');
              toast(_t('{a} → {b}', {a: isW ? wName(drop) : PD[drop].name, b: nm}));
              back();
            }
          };
        }),
        stop
      ],
      // 짝 보장이 있으므로 셋에 없으면 정말 없는 것이다
      ins.some(id => swapFits(isW, id)) ? '' : isW ? _t('지금 찬 유물과 짝이 될 무기는 더 남아 있지 않다.') : _t('지금 든 무기와 짝이 될 유물은 더 남아 있지 않다.')
    );
  };
  const full = isW ? G.weapons.filter(w => WD[w.id].type === 'w').length >= W_SLOTS : Object.keys(G.passives).length >= P_SLOTS,
    wait = swapWait(isW)
      .map(r => r.join(' → '))
      .join(', ');
  openPick(
    eye,
    isW ? _t('대장장이 · 내려놓을 무기') : _t('유물상 · 내려놓을 유물'),
    isW
      ? full
        ? _t('무기 칸이 다 차서 레벨업에는 새 무기가 나오지 않는다. 시작 무기와 직업 기술은 바꿀 수 없다.')
        : _t('내려놓은 무기 자리에 다른 무기를 들인다. 시작 무기와 직업 기술은 바꿀 수 없다.')
      : full
        ? _t('유물 칸이 다 차서 레벨업에는 새 유물이 나오지 않는다.')
        : _t('내려놓은 유물 자리에 다른 유물을 찬다.'),
    [
      ...(isW ? swapOutW() : swapOutP()).map(x => ({
        ic: isW ? wIconHTML(x) : iconHTML(x),
        badge: isW ? (x.evo ? '★' : 'LV ' + x.lv) : 'LV ' + G.passives[x],
        bc: '',
        name: isW ? wName(x) : PD[x].name,
        desc: isW ? (WD[x.id].fuse ? WD[x.id].fuse.d : x.evo ? WD[x.id].evoDesc : WD[x.id].desc[0]) : PD[x].desc,
        ...swapMark(isW, x),
        f: () => second(x)
      })),
      stop
    ],
    wait && (isW ? _t('짝을 기다리는 유물: {l}', {l: wait}) : _t('짝을 기다리는 무기: {l}', {l: wait}))
  );
}
function tavPrice(it) {
  return Math.round(it.p * (1 + G.stage * 0.3) * Math.pow(1.5, G.tavBuy[it.id] || 0));
}
function openTavern() {
  const s = curStg();
  if (trialStop()) {
    openTrialEnd(openTavern); // v0.32 체험판은 제3막까지(v0.36)
    return;
  }
  if (G.stage >= stageEnd()) {
    // v22.0: 10막(아직 북으로 안 감) → 본편 결말 → 판의금부사 전갈 / 15막 → 2부 결말 → 끝없는 밤
    const at1 = G.stage === ACT1_END && G.mode === 'normal' && !G.loop; // 1부 끝없는 밤 2바퀴째부터는 전갈 없이(검토 지적)
    const next = openEndless;
    if (G.mode === 'normal' && at1 && endingPages(G.cid).length) openEnding(next);
    else next();
    return;
  }
  G.tavBuy = {};
  G.stageMight = 0;
  recompute();
  // v0.63 한 화면에 들어가게: 세 줄짜리 안내 글 대신, 다음 막과 회복은 「길 떠나기」 안에 · 남은 실링 이야기는 가진 실링 옆(화면 틀)에
  const n = STAGES[G.stage + 1];
  $('#tavEye').textContent = _t('{sub} CLEAR · 선술집', {sub: s.sub});
  $('#tavTitle').textContent = _t('{name} 평정', {name: s.name});
  $('#tavNext').textContent = _t('{sub} {name} · 체력 30% 회복', {sub: n.sub, name: n.name});
  G.tavStock = tavStock(); // v0.20 한 번에 다섯 가지만
  showTavHost();
  renderTavern();
  show('tavern');
  sfx('w_tavern');
  $('#overlay').scrollTop = 0; // 앞 창에서 내려 둔 자리가 이어져 안주인이 잘리던 것
}
function renderTavern() {
  $('#tavCoins').textContent = _t('가진 {coins}실링', {coins: G.coins});
  const box = $('#tavList');
  box.innerHTML = '';
  if (ksOwned().length) {
    const d = document.createElement('div');
    d.className = 'it';
    const K = G.ks ? KS[G.ks] : null;
    d.innerHTML = _t(
      '<span class="ic"><span class="seal" style="background:{p}">{p2}</span></span><div class="cm"><b>기념품 바꾸기</b><p>{p3}</p></div><button id="tav-ks">바꾸기</button>',
      {
        p: K ? NPCS[K.npc].col : '#4a3a30',
        p2: K ? NPCS[K.npc].g : '♥',
        p3: K ? _t('지금 「{n}」 — {d}', {n: K.n, d: K.d}) : _t('지금은 기념품을 차지 않았다.')
      }
    );
    d.querySelector('button').onclick = () =>
      openKsSwap(() => {
        renderTavern();
        show('tavern');
      });
    box.appendChild(d);
  }
  for (const id of G.tavStock || TAVERN.map(t => t.id)) {
    const it = TAVERN.find(t => t.id === id),
      p = tavPrice(it),
      no = tavWhy(it);
    const d = document.createElement('div');
    d.className = 'it' + (no ? ' no' : '');
    d.innerHTML = _t(
      '<span class="ic"><img src="{p}" alt=""></span><div class="cm"><b>{n}</b><p>{d}</p></div><button id="tav-{id}" {p2}>{p3}실링</button>',
      {
        p: ICON[TAV_ICON[it.id]],
        n: it.n,
        d: no ? it.d + '<br><em class="tav-no">' + no + '</em>' : it.d,
        id: it.id,
        p2: G.coins < p || no ? 'disabled' : '',
        p3: p
      }
    );
    d.querySelector('button').onclick = () => {
      if (it.swap) {
        if (G.coins < tavPrice(it) || tavWhy(it)) return;
        return openSwap(it, () => {
          renderTavern();
          show('tavern');
        }); // v22.6 고른 뒤에 값을 냄
      }
      if (!tavBuy(it)) return;
      sfx('w_buy');
      if (G.tavBless) {
        G.tavBless = false;
        G.afterBless = () => {
          renderTavern();
          show('tavern');
        };
        openBless(_t('별빛 물을 올리다'));
        return;
      }
      if (G.tavSeal) {
        G.tavSeal = false;
        G.afterSeal = () => {
          renderTavern();
          show('tavern');
        };
        openSeal();
        return;
      }
      renderTavern();
    };
    box.appendChild(d);
  }
}
function nextStage() {
  G.gfx = [];
  if (G.P) G.P.clingT = 0;
  G.eclipse = 0;
  G.eclOwner = null;
  G.tide = null;
  G.deumeu = [];
  G.dawnT = null;
  VFXS.debris.length = 0;
  if (G.stage >= 0) G.timeCut = (G.timeCut || 0) + (STAGE_T - stageLen()); // 조급한 밤: 짧아진 만큼 버틴 시간에서 뺌
  G.stage++;
  G.mid2 = false;
  G.st = 0;
  G.bossDone = false;
  G.boss = null;
  G.mid = null;
  G.midDone = false;
  G.swarmDone = false;
  G.eliteT = 40;
  G.shrine = null;
  G.shrineN = 0;
  G.gateMsg = false;
  G.skyAt = rnd(32, 95);
  G.skyGod = null;
  G.bossSay = null;
  G.hm = null;
  G.anom = null;
  G.anomAt = rnd(20, 90);
  G.dkC = null;
  dkPlan();
  evPlan();
  questPlan();
  tracePlan();
  G.enemies.length = 0;
  G.ebul.length = 0;
  G.warns = [];
  G.ezones = [];
  G.scars = [];
  trClear();
  G.pull = null;
  G.wind = null;
  G.dark = 0;
  G.zones = G.zones.filter(z => z.follow);
  G.items = G.items.filter(i => i.k === 'chest');
  G.rs.maxStage = Math.max(G.rs.maxStage, G.stage + 1);
  G.P.hp = Math.min(G.P.maxHp, G.P.hp + G.P.maxHp * 0.3);
  show(null);
  stageToast();
  checkTasks();
  openStory('start');
}
/* 멈춤 창(v0.68)과 결과 창(v0.67)의 표: 큰 숫자 셋 · 한 줄에 둘씩. gain 큰 숫자 아래에 끼울 글, more 「펫」 다음의 줄, coins 「타로 카드」 앞의 줄(없으면 타로가 한 줄을 다 쓴다) */
function runHTML(gain, more, coins) {
  const P = G.P,
    rush = G.mode === 'rush',
    st = rush ? `${G.stage + 1} / ${rushEnd() + 1}` : stageLabel(),
    names = (L, T) => L.map(k => T[k].n).join(' · '),
    wide = !coins || G.cards.length > 1;
  return `<div class="big3">${[
    [rush ? _t('원정') : _t('막'), st, rush ? '' : st.length > 6 ? 'k l' : 'k'],
    [_t('버틴 시간'), fmtT(totalTime()), ''],
    [_t('처치'), G.kills.toLocaleString(), '']
  ]
    .map(([a, v, k]) => `<div><strong class="${k}">${v}</strong><span>${a}</span></div>`)
    .join('')}</div>${gain}<div class="nv">${[
    [_t('레벨'), P.lvl, 'x'],
    [_t('직업'), hyBr(className()), 'c'],
    [_t('난이도'), DIFFS[G.diff].n],
    [_t('불운'), G.curse, 'x'],
    [_t('펫'), G.pet ? `${PETS[G.pet.type].n} Lv ${G.pet.lv}` : _t('없음|칸')],
    ...more,
    [_t('공격력'), pct(P.might), 'x'],
    [_t('치명타'), pct(P.crit), 'x'],
    ...(coins ? [[...coins, wide ? 'x w' : 'x']] : []),
    [_t('타로 카드'), G.cards.length ? names(G.cards, CARDS) : _t('없음'), wide ? 'w' : ''],
    ...((G.hyung || []).length ? [[_t('불길한 카드'), names(G.hyung, HYUNG), 'w']] : []),
    ...(G.night.length ? [[_t('밤의 규칙'), names(G.night, NIGHT), 'w']] : [])
  ]
    .map(x => viewRow(...x))
    .join('')}</div>`;
}
const statHTML = () => runHTML('', [[_t('실링'), G.coins.toLocaleString(), 'x']]);
function buildHTML() {
  return (
    (G.pet
      ? `<div class="slot pet" title="${PETS[G.pet.type].n}"><img src="${big(PET_FORM[G.pet.type][petStage(G.pet.lv)][0].n, 2)}" alt="${PETS[G.pet.type].n}"><b>${G.pet.lv}</b></div>`
      : '') +
    G.weapons
      .map(w => {
        const d = WD[w.id];
        return d.type === 'c'
          ? `<div class="slot cls${w.awk ? ' awk' : ''}" title="${w.awk ? AWK[w.awk].n + _t('의 ') : ''}${d.name}">${iconHTML(w.id)}<b>${w.lv}${w.mas ? '·' + w.mas : ''}${w.lb ? '+' + w.lb : ''}</b></div>`
          : `<div class="slot ${d.fuse ? 'fuse' : w.evo ? 'evo' : ''}" title="${wName(w)}${w.tm ? _t(' · 담금질 ') + TEMPER[w.tm].n : ''}${(w.seals || []).length ? _t(' · 인장 ') + w.seals.map(k => SEALS[k].g).join('') : ''}"><img src="${wIcon(w)}" alt="${wName(w)}">${(w.seals || []).length ? `<i class="sl">${'•'.repeat(w.seals.length)}</i>` : ''}${w.tm ? `<i class="tm">${TEMPER[w.tm].g}</i>` : ''}<b>${d.fuse ? '⊕' + (w.ev2 || '') : w.evo ? '★' + (w.ev2 || '') : w.lv}${w.lb ? '+' + w.lb : ''}</b></div>`;
      })
      .join('') +
    Object.keys(G.passives)
      .map(
        id =>
          `<div class="slot" title="${PD[id].name}"><img src="${ICON[id]}" alt="${PD[id].name}"><b>${G.passives[id]}</b></div>`
      )
      .join('') +
    (G.ult
      ? `<div class="slot ult" title="${ULT[G.cid].n}"><span class="si" style="background:#7a2018">${ULT[G.cid].g}</span></div>`
      : '') +
    Object.keys(G.duo || {})
      .map(
        id =>
          `<div class="slot god duo" title="${DUO[id].n}"><span class="si" style="background:#3a1a4a">${duoG(id)}</span></div>`
      )
      .join('') +
    Object.keys(G.bless)
      .map(id => `<div class="slot god" title="${BLESS[id].n}">${iconHTML(id)}<b>${G.bless[id]}</b></div>`)
      .join('')
  );
}
function totalTime() {
  if (G.mode === 'tale') return G.time - G.tale.t0;
  return (G.loop * (stageEnd() + 1) + G.stage) * STAGE_T - (G.timeCut || 0) + Math.min(G.st, stageLen());
}
function endGame(win) {
  if (G.over) return;
  metaSync(); // v0.81 다른 탭의 진행을 먼저 받아 온 뒤에 이 판의 것을 더한다
  G.over = true;
  G.P.iframe = 0;
  sfx(win || G.trialEnd ? 'w_win' : 'w_lose'); // v0.61
  if (win && G.mode === 'normal') recordClear();
  if (win && G.mode === 'rush') meta.stats.rushBest = Math.max(meta.stats.rushBest || 0, ACT1_END + 1);
  const cleared = win || G.loop > 0 || !!G.north; // v22.0 북으로 간 판은 10막 평정이 이미 인정됨(검토 지적)
  mergeRun();
  const earned = runEarned(cleared);
  meta.coins += earned;
  {
    const r = archiveRun(win),
      h = meta.hub;
    h.runs++;
    h.mak += G.rs.mak || 0;
    h.last = {
      win: !!win,
      tr: r.tr,
      kills: G.kills,
      where: r.where,
      cls: r.cls,
      lvl: r.lvl,
      v: r.v,
      cid: r.cid,
      tier: r.tier,
      br: r.br,
      mode: r.mode,
      stage: r.stage,
      tale: r.tale,
      act: r.act
    };
    G.archR = r;
  }
  checkTasks();
  const rec = {stage: G.stage, kills: G.kills, win};
  if (
    G.mode !== 'tale' &&
    (!meta.best || G.stage > meta.best.stage || (G.stage === meta.best.stage && G.kills > meta.best.kills))
  )
    meta.best = rec;
  saveMeta();
  if (G.mode === 'tale') {
    const T = TALES[G.tale.id],
      A = T.acts[G.tale.act];
    $('#overEye').textContent = win ? 'TALE CLEAR' : 'TALE';
    // prettier-ignore
    $('#overTitle').textContent=win?_t("『{n}』{p} 끝맺었다 · {p2}{p3}",{n:T.n,p:LANG==='ko'?(jong(T.n)?'을':'를'):'',p2:fmtT(G.tale.time),p3:G.tale.rec?_t(" · 새 기록"):''}):_t("『{n}』 {p}막 「{name}」에서 쓰러졌다",{n:T.n,p:G.tale.act+1,name:A.name}); //i18n-skip 조사(간체 문구는 {p}를 쓰지 않음)
    fillOver(earned);
    setTimeout(() => show('over'), win ? 200 : 700);
    return;
  }
  if (G.mode === 'rush') {
    $('#overEye').textContent = win ? 'EXPEDITION CLEAR' : 'EXPEDITION';
    $('#overTitle').textContent = win
      ? _t('열 번의 원정을 모두 마쳤다')
      : G.trialEnd
        ? _t('체험판 원정을 모두 마쳤다')
        : _t('{p}번째 원정에서 쓰러졌다', {p: G.stage + 1});
    fillOver(earned);
    setTimeout(() => show('over'), win ? 200 : 700);
    return;
  }
  $('#overEye').textContent = win
    ? 'VICTORY'
    : G.trialEnd
      ? 'TRIAL CLEAR'
      : G.loop
        ? 'ENDLESS NIGHT'
        : G.north
          ? 'NORTHERN ROAD'
          : 'GAME OVER';
  $('#overTitle').textContent = win
    ? G.loop
      ? _t('끝없는 밤 {p}바퀴 끝에 새벽을 맞았다', {p: G.loop + 1})
      : _t('밤의 백작을 걷어 내고 새벽을 맞았다')
    : G.trialEnd
      ? _t('체험판을 끝까지 버텼다')
      : G.loop
        ? _t('끝없는 밤 {p}바퀴 · {name}에서 쓰러졌다', {p: G.loop + 1, name: curStg().name})
        : _t('{name}에서 쓰러졌다', {name: curStg().name});
  fillOver(earned);
  setTimeout(() => show('over'), win ? 200 : 700);
}
function showGoals() {
  $('#overGoals').innerHTML = goalsHTML(runGoals());
  const b = $('#goalsMore');
  if (b) b.onclick = () => openCodex('over');
}
/* 결과 창의 표: 멈춤 창과 같은 것에 가져가는 것 · 주력 · 최대 연격 · 막 의뢰를 더함 */
function overHTML(earned) {
  const r = G.archR,
    top = r.dmg[0];
  return runHTML(
    `<p class="gain">${_t('<span>가져가는 실링 <b>+{n}</b></span>', {n: earned.toLocaleString()})}` +
      `${G.rs.mak ? _t('<span>브랜디 <b>+{n}</b>병</span>', {n: G.rs.mak}) : ''}</p>`,
    [
      [
        _t('주력'),
        top ? `${hyBr(srcName(top[0], r.cid, r.w))} ${Math.round((top[1] / Math.max(1, r.tot)) * 100)}%` : _t('없음|칸')
      ],
      [_t('최대 연격'), r.combo.toLocaleString(), 'x'],
      [_t('막 의뢰'), _t('{n}번', {n: r.q})]
    ],
    [_t('남은 실링'), G.coins.toLocaleString()]
  );
}
/* 결과 창을 채운다. 머리(overEye · overTitle)는 부르는 곳에서 */
function fillOver(earned) {
  $('#overDate').textContent = ' · ' + jdate(G.archR.t).j;
  $('#overStats').innerHTML = overHTML(earned);
  showGoals();
  const b = $('#overBuild');
  b.innerHTML = buildHTML();
  b.classList.toggle(
    'many',
    G.weapons.length + Object.keys(G.passives).length + Object.keys(G.bless).length + Object.keys(G.duo || {}).length >
      18
  );
}
function openPause() {
  if (!G || G.over || modal) return;
  $('#pauseStats').innerHTML = statHTML();
  $('#pauseBuild').innerHTML = buildHTML();
  show('pause');
}
function refreshSlots() {
  if (G) {
    $('#slots').innerHTML = buildHTML();
    $('#clsName').textContent = className();
  }
}
function fmtT(t) {
  const m = Math.floor(t / 60),
    s = Math.floor(t % 60);
  return String(m).padStart(2, '0') + ':' + String(s).padStart(2, '0');
}

/* --- title, prep, codex, shop, settings --- */
function charLock(id) {
  const t = TASKS.find(t => t.rw.unlock === 'char:' + id);
  return t ? _t('과업 「{n}」: {d}', {n: t.n, d: t.d}) : '';
}
function renderTitle() {
  checkTasks();
  {
    const mn = $('#migNote');
    if (mn) mn.hidden = !meta.migNote;
    const rb = $('#rescueBak'),
      rn = $('#rescueNone');
    if (rb) rb.hidden = saveRescue !== 'bak';
    if (rn) rn.hidden = saveRescue !== 'none';
    const gn = $('#goreNote');
    if (gn) gn.hidden = meta.set.gore === 'off' || meta.set.vfx === 'off'; // v0.56 시체와 피를 끈 사람에게는 맞지 않는 안내
  }
  if (selChar && !unlocked('char:' + selChar)) selChar = null;
  if (!selChar) {
    selChar = Object.keys(CHARS).find(id => unlocked('char:' + id)) || null;
    if (selChar) {
      renderTitle();
      return;
    }
  }
  // v0.57 얼굴 여섯을 한 줄로, 보고 있는 퇴마사는 카드 한 장으로(10c_tidy.js)
  const box = $('#chars'),
    pics = {};
  box.innerHTML = '';
  for (const {id, open, sel} of titleFaces()) {
    pics[id] = big(charSpr(CHARS[id].look).n, 6);
    const bt = document.createElement('button');
    bt.className = 'face' + (open ? '' : ' locked');
    bt.id = 'ch-' + id;
    bt.setAttribute('aria-pressed', String(sel));
    bt.setAttribute('aria-label', CHARS[id].name + (open ? '' : ' · ' + _t('잠김')));
    bt.innerHTML = `<img src="${pics[id]}" alt="">`;
    bt.onclick = () => pickFace(id);
    bt.ondblclick = () => {
      if (open) openPrep();
    };
    box.appendChild(bt);
  }
  const view = titleView || selChar,
    can = !!view && unlocked('char:' + view);
  $('#charCard').className = 'charcard' + (can ? '' : ' locked');
  $('#charCard').innerHTML = view ? `<img src="${pics[view]}" alt=""><div class="ccs">${charCard(view)}</div>` : '';
  $('#startBtn').disabled = !can;
  titleMenu();
  diffChips($('#titleDiffChips'), $('#titleDiffDesc'), renderTitle);
  renderCode();
  const bst = meta.best
    ? _t(' · 최고 기록 {sub}{p}, 처치 {kills}', {
        sub: STAGES[Math.min(meta.best.stage, STAGES.length - 1)].sub,
        p: meta.best.win ? _t(' 완주') : '',
        kills: meta.best.kills
      })
    : '';
  $('#titleCoins').textContent = _t('보유 {coins}실링 · 과업 {length}/{length2}{bst}', {
    coins: meta.coins,
    length: meta.done.length,
    length2: TASKS.length,
    bst: bst
  });
  fitTitle(); // v0.57 넘치면 줄여서 한 장에
}
/* v0.64 출정 준비 한 화면: 여섯 칸에 지금 고른 것을 적고, 칸을 누르면 고르는 곳만 바뀐다. 「출정」은 늘 보인다.
   칸 = {k 이름표, n 이름, v 지금 값, list 고른 카드의 이름, on 기본값에서 바꿈, lock 아직 못 엶}. 시험이 화면 없이 부른다 */
const PREP_PAN = {
  mode: 'panMode',
  tale: 'panTale',
  skin: 'panSkin',
  diff: 'panDiff',
  curse: 'panCurse',
  ks: 'panKs',
  pae: 'panPae',
  hyung: 'panHyung'
};
let prepTab = 'mode'; // 마지막에 본 칸. 게임을 새로 열면 처음으로
function prepBoard() {
  const mode = prep.mode || 'normal',
    hy = prep.hyung || [],
    cur = meta.tale.skin[selChar] || null,
    sk = skinChoices(selChar),
    names = (L, T) => L.map(id => T[id].n).join(' · '),
    B = [{k: 'mode', n: _t('출정 방식'), v: (MODES[mode] || MODES.normal).n, on: mode !== 'normal'}];
  if (mode === 'tale') return B.concat({k: 'tale', n: _t('설화'), v: prep.tale ? TALES[prep.tale].n : _t('없음'), on: !!prep.tale});
  if (sk.length > 1) B.push({k: 'skin', n: _t('차림'), v: (sk.find(c => c.id === cur) || sk[0]).n, on: !!cur});
  return B.concat(
    {k: 'diff', n: _t('난이도'), v: DIFFS[prep.diff].n, on: prep.diff !== 'normal'},
    {k: 'curse', n: _t('불운 단계|칸'), v: meta.curseMax ? '' + prep.curse : _t('잠김'), on: prep.curse > 0, lock: !meta.curseMax},
    {k: 'ks', n: _t('기념품'), v: meta.hub.ks ? KS[meta.hub.ks].n : _t('없음|기념품'), on: !!meta.hub.ks},
    {k: 'pae', n: _t('타로 카드'), v: `${prep.cards.length}/${CARD_MAX}`, list: names(prep.cards, CARDS), on: prep.cards.length > 0},
    {k: 'hyung', n: _t('불길한 카드'), v: hyungOpen() ? `${hy.length}/${HYUNG_MAX}` : _t('잠김'), list: names(hy, HYUNG), on: hy.length > 0, lock: !hyungOpen()}
  );
}
/* 글의 너비 어림(한글 한 칸, 그 밖은 0.6칸): 긴 값은 작은 글자로 적는다 */
const prepLen = s => [...s].reduce((n, c) => n + (c > 'ᄀ' ? 1 : 0.6), 0);
function prepTabs(B) {
  const box = $('#prepTabs');
  box.innerHTML = '';
  for (const x of B) {
    const bt = document.createElement('button'),
      l = x.list && prepLen(x.list) <= 25 ? x.list : ''; // 두 줄로도 안 들어갈 이름은 장수만
    bt.id = 'ptab-' + x.k;
    bt.className = x.on ? 'on' : '';
    bt.setAttribute('role', 'tab');
    bt.setAttribute('aria-controls', PREP_PAN[x.k]);
    bt.setAttribute('aria-selected', x.k === prepTab);
    bt.innerHTML = `<small>${x.n}</small><b class="${x.lock ? 'lock' : prepLen(x.v) > 7.5 ? 'long' : ''}">${l ? `<i>${x.v}</i><u class="${prepLen(l) > 10 ? 'long' : ''}">${l}</u>` : x.v}</b>`;
    bt.onclick = () => {
      prepTab = x.k;
      renderPrep();
    };
    box.appendChild(bt);
  }
  for (const k in PREP_PAN) {
    const pan = $('#' + PREP_PAN[k]);
    pan.hidden = !B.some(x => x.k === k);
    pan.className = k === prepTab ? 'ppane' : 'ppane off';
    pan.setAttribute('aria-labelledby', 'ptab-' + k);
  }
}
/* 두 줄로 세우는 카드가 홀수면 글이 가장 긴 하나를 두 칸 너비로(빈자리가 남지 않게). 짝수면 -1 */
function prepWide(L) {
  return L.length % 2 ? L.reduce((m, t, i) => (prepLen(t) > prepLen(L[m]) ? i : m), 0) : -1;
}
/* 고르는 카드 한 벌: {id, n 이름, d 설명, on 고름, off 잠김, go 누르면} */
function prepCards(box, L) {
  const w = prepWide(L.map(c => c.d));
  box.innerHTML = '';
  L.forEach((c, i) => {
    const bt = document.createElement('button');
    bt.id = c.id;
    bt.className = i === w ? 'wide' : '';
    bt.disabled = !!c.off;
    bt.setAttribute('aria-pressed', !!c.on);
    bt.innerHTML = `<b>${c.n}</b><span>${c.d}</span>`;
    bt.onclick = () => {
      c.go();
      renderPrep();
    };
    box.appendChild(bt);
  });
}
function openPrep() {
  if (!selChar) return;
  prep.curse = Math.min(prep.curse, meta.curseMax);
  prep.cards = cardList(prep.cards).filter(id => unlocked('card:' + id));
  renderPrep();
  show('prep');
}
function diffChips(box, desc, after) {
  box.innerHTML = '';
  for (const k of ['easy', 'normal', 'hard']) {
    const bt = document.createElement('button');
    bt.textContent = DIFFS[k].n;
    bt.setAttribute('aria-pressed', prep.diff === k);
    bt.onclick = () => {
      prep.diff = k;
      meta.diff = k;
      saveMeta();
      after();
    };
    box.appendChild(bt);
  }
  desc.textContent = DIFFS[prep.diff].d;
}
const MODES = {
  normal: {
    n: '출정',
    d: '열 개의 막을 차례로 버티며 평정한다. 제10막 뒤에는 출정을 마치거나 끝없는 밤으로 이어 갈 수 있다.'
  },
  rush: {
    n: '퇴마 원정',
    d: '보스만 열 번 연달아 상대한다. 막마다 보스 셋 가운데 하나를 등급(하·중·상)을 보고 고르고, 쓰러뜨리면 넋의 선물을 받는다. 괴물은 적게 나온다.'
  }
};
function taleCards() {
  return TALE_IDS.map(id => {
    const T = TALES[id],
      f = meta.tale.frag[id],
      D = meta.tale.done[id],
      S = STAGES[T.st];
    if (f < 3)
      return {
        id,
        state: 'lock',
        name: '???',
        sub: _t('조각 {f}/3 · {sub} {name}에서 금빛 흔적을 찾자', {f: f, sub: S.sub, name: S.name})
      };
    const base = _t('{name} · {lede} · 보상 {n}', {name: CHARS[T.cid].name, lede: T.lede, n: T.skin.n});
    return D
      ? {
          id,
          state: 'done',
          name: T.n,
          sub: _t('{base} · 가장 빠른 완주 {p} ({n}번)', {base: base, p: fmtT(D.best), n: D.n})
        }
      : {id, state: 'open', name: T.n, sub: base};
  });
}
function skinChoices(cid) {
  const l = [{id: null, n: _t('기본')}];
  for (const id of TALE_IDS) {
    const T = TALES[id];
    if (T.cid === cid && meta.tale.done[id]) l.push({id: T.skin.id, n: T.skin.n, A: T.skin.A});
  }
  return l;
}
function setSkin(cid, k) {
  if (!skinChoices(cid).some(c => c.id === k)) return;
  meta.tale.skin[cid] = k;
  saveMeta();
}
function renderTalePrep() {
  const tale = prep.mode === 'tale',
    cards = taleCards(),
    openN = cards.filter(c => c.state !== 'lock').length;
  if (prep.tale && !cards.some(c => c.id === prep.tale && c.state !== 'lock')) prep.tale = null;
  if (tale && !prep.tale && openN) prep.tale = cards.find(c => c.state !== 'lock').id;
  if (tale) {
    $('#taleHint').textContent = openN
      ? _t('설화를 하나 고르세요. 퇴마사와 시작 힘은 설화마다 정해져 있습니다.')
      : _t('아직 열린 설화가 없습니다. 출정 중 관련 막에 나타나는 금빛 흔적을 조사해 설화 조각 3개를 모으면 열립니다.');
    prepCards(
      $('#taleList'),
      cards.map(c => ({
        id: 'tale-' + c.id,
        n: c.name + (c.state === 'done' ? _t(' · 완주') : ''),
        d: c.sub,
        on: prep.tale === c.id,
        off: c.state === 'lock',
        go: () => (prep.tale = c.id)
      }))
    );
  }
  const sk = skinChoices(selChar),
    cur = meta.tale.skin[selChar] || null;
  if (!tale && sk.length > 1) {
    $('#skinDesc').textContent = _t('설화 출정에서 얻은 옷 빛깔. 모든 전직 차림의 옷 색이 바뀐다. 지금: {n}', {
      n: (sk.find(c => c.id === cur) || sk[0]).n
    });
    prepCards(
      $('#skinList'),
      sk.map(c => ({id: 'skin-' + c.id, n: c.n, d: '', on: cur === c.id, go: () => setSkin(selChar, c.id)}))
    );
  }
  const go = $('#goBtn');
  go.textContent = tale ? _t('설화 출정') : _t('출정|단추');
  go.disabled = tale && !prep.tale;
  $('#prepTitle').textContent = tale ? _t('설화 출정 준비') : _t('{name} · 출정 준비', {name: CHARS[selChar].name});
}
/* v19.3 타로 카드 세 장: 준비 화면 단추가 부르는 함수(시험이 화면 없이 부름) */
function prepCardOk(id) {
  return unlocked('card:' + id) && (prep.cards.includes(id) || prep.cards.length < CARD_MAX);
}
function prepCardToggle(id) {
  if (!prepCardOk(id)) return;
  const i = prep.cards.indexOf(id);
  if (i >= 0) prep.cards.splice(i, 1);
  else prep.cards.push(id);
}
function prepCardClear() {
  prep.cards.length = 0;
}
function prepRandOk() {
  return (
    prep.cards.length < CARD_MAX && Object.keys(CARDS).some(id => unlocked('card:' + id) && !prep.cards.includes(id))
  );
}
function prepCardRand() {
  if (!prepRandOk()) return;
  const c = Object.keys(CARDS).filter(id => unlocked('card:' + id) && !prep.cards.includes(id));
  prep.cards.push(c[(rand() * c.length) | 0]);
}
/* v21.2 불길한 카드: 제10막을 한 번 깨면 열리는 따로 세 칸(시험이 화면 없이 부름) */
function hyungOpen() {
  return (meta.stats.clears || 0) >= 1;
}
function prepHyungOk(id) {
  prep.hyung = prep.hyung || [];
  return hyungOpen() && !!HYUNG[id] && (prep.hyung.includes(id) || prep.hyung.length < HYUNG_MAX);
}
function prepHyungToggle(id) {
  if (!prepHyungOk(id)) return;
  const i = prep.hyung.indexOf(id);
  if (i >= 0) prep.hyung.splice(i, 1);
  else prep.hyung.push(id);
}
function prepHyungHead() {
  const n = (prep.hyung || []).length;
  return n
    ? _t('불길한 카드 {n}/{max} · 실링 +{p}%', {n, max: HYUNG_MAX, p: Math.round((Math.pow(HYUNG_COIN, n) - 1) * 100)})
    : _t('불길한 카드 {n}/{max}', {n, max: HYUNG_MAX});
}
function renderPrep() {
  const at = document.activeElement && document.activeElement.id; // 단추를 새로 만들므로 자판으로 고르던 자리를 기억해 둔다
  if (meta.hub.ks && !ksOwned().includes(meta.hub.ks)) meta.hub.ks = null;
  prep.hyung = (prep.hyung || []).filter(id => HYUNG[id]);
  renderTalePrep();
  const B = prepBoard();
  if (!B.some(x => x.k === prepTab)) prepTab = B[0].k;
  prepTabs(B);
  prepCards(
    $('#modeList'),
    Object.keys(MODES).map(k => ({
      id: 'mode-' + k,
      n: MODES[k].n,
      d: MODES[k].d,
      on: (prep.mode || 'normal') === k,
      go: () => {
        prep.mode = meta.mode = k;
        saveMeta();
      }
    }))
  );
  prepCards(
    $('#diffList'),
    ['easy', 'normal', 'hard'].map(k => ({
      id: 'diff-' + k,
      n: DIFFS[k].n,
      d: DIFFS[k].d,
      on: prep.diff === k,
      go: () => {
        prep.diff = meta.diff = k;
        saveMeta();
      }
    }))
  );
  renderCursePrep();
  const own = ksOwned();
  $('#ksDesc').textContent = own.length
    ? _t('기념품을 하나 차고 나가면 이번 출정 내내 효과가 이어진다. 선술집에서 바꿀 수 있다.')
    : _t('퇴마사 클럽의 식구에게 브랜디를 건네면 기념품을 받는다.');
  prepCards(
    $('#ksList'),
    (own.length ? [null, ...own] : []).map(id => ({
      id: 'ks-' + (id || 'none'),
      n: id ? KS[id].n : _t('없음|기념품'),
      d: id ? KS[id].d : _t('기념품을 차지 않는다.'),
      on: meta.hub.ks === id,
      go: () => {
        meta.hub.ks = id;
        saveMeta();
      }
    }))
  );
  $('#paeDesc').textContent =
    _t('석 장까지 고릅니다.') +
    (Object.keys(CARDS).every(id => unlocked('card:' + id)) ? '' : ' ' + _t('과업을 이루면 패가 늘어납니다.'));
  $('#paeNone').disabled = !prep.cards.length;
  $('#paeRand').disabled = !prepRandOk();
  prepCards(
    $('#paeList'),
    Object.keys(CARDS).map(id => {
      const ok = unlocked('card:' + id);
      return {
        id: 'pae-' + id,
        n: ok ? CARDS[id].n : '???',
        d: ok ? CARDS[id].d : _t('과업으로 해금'),
        on: prep.cards.includes(id),
        off: !prepCardOk(id),
        go: () => prepCardToggle(id)
      };
    })
  );
  renderHyungPrep();
  const el = at && modal === 'prep' && document.getElementById(at);
  if (el && el !== document.activeElement && el.focus) el.focus({preventScroll: true});
}
/* 불운: 단계 단추와 열 줄의 목록. 고른 단계까지 쌓인 일만 밝다 */
function renderCursePrep() {
  const cc = $('#curseChips');
  cc.innerHTML = '';
  for (let i = 0; i <= 10; i++) {
    const bt = document.createElement('button');
    bt.id = 'curse-' + i;
    bt.textContent = i;
    bt.disabled = i > meta.curseMax;
    bt.setAttribute('aria-pressed', prep.curse === i);
    bt.onclick = () => {
      prep.curse = i;
      renderPrep();
    };
    cc.appendChild(bt);
  }
  $('#curseDesc').textContent = prep.curse
    ? _t('밝게 적힌 일이 모두 일어난다. 출정 뒤 실링 +{p}%.', {p: prep.curse * 15})
    : meta.curseMax
      ? _t('불운이 없는 평범한 밤. 높은 단계일수록 어렵고 실링을 더 받는다.')
      : _t('제10막을 완주하면 불운 단계가 열린다. 불운이 높을수록 어렵고 실링을 더 받는다.');
  $('#curseList').innerHTML = CURSES.slice(1)
    .map((t, i) => `<li class="${i < prep.curse ? 'on' : ''}"><b>${i + 1}</b>${t}</li>`)
    .join('');
}
/* v21.2 불길한 카드 묶음: 닫혀 있으면 안내 한 줄, 열리면 일곱 장 */
function renderHyungPrep() {
  const open = hyungOpen();
  $('#hyungDesc').textContent = open
    ? _t('나쁜 일만 일어나는 흉한 타로입니다. 세 장까지 더 얹을 수 있고, 한 장마다 실링을 15% 더 얻습니다.')
    : _t('제10막을 한 번 깨면 불길한 카드를 얹을 수 있습니다.');
  $('#hyungHead').textContent = prepHyungHead();
  $('#hyungHead').className = prep.hyung.length ? 'on' : '';
  $('#hyungHead').hidden = $('#hyungNone').hidden = !open;
  $('#hyungNone').disabled = !prep.hyung.length;
  prepCards(
    $('#hyungList'),
    (open ? Object.keys(HYUNG) : []).map(id => ({
      id: 'hyung-' + id,
      n: HYUNG[id].n,
      d: HYUNG[id].d,
      on: prep.hyung.includes(id),
      off: !prepHyungOk(id),
      go: () => prepHyungToggle(id)
    }))
  );
}
let codexTab = 'task';
let codexFrom = 'title';
function openCodex(from) {
  codexFrom = from || 'title';
  codexTab = 'task';
  renderCodex();
  show('codex');
}
/* 도감의 차례(v0.75): 막마다 일반 → 엘리트 → 중간 보스 → 막 보스. 같은 갈래 안에서는 표에 적힌 차례 */
const dogamOf = st => ['n', 'e', 'm', 'b', 's'].flatMap(c => DOGAM_IDS.filter(id => EN[id].st === st && EN[id].c === c));
function renderCodex() {
  $('#codex').classList.toggle('dgon', codexTab === 'dogam');
  $('#codex').classList.remove('f1', 'f2', 'f3'); // 줄인 표시는 도감을 그린 뒤 fitWin이 다시 붙인다
  $('#tabTask').setAttribute('aria-selected', codexTab === 'task');
  $('#tabDogam').setAttribute('aria-selected', codexTab === 'dogam');
  $('#tabAnom').setAttribute('aria-selected', codexTab === 'anom');
  $('#tabTale').setAttribute('aria-selected', codexTab === 'tale');
  const body = $('#codexBody');
  if (codexTab === 'tale') {
    // v0.48 본편 결말과 맺음말을 다시 읽는 곳
    const E = meta.ending;
    $('#codexSum').textContent = _t('읽은 결말 {n} / {m}', {n: (E.seen ? 1 : 0) + E.epi.filter(c => CHARS[c]).length, m: 1 + Object.keys(CHARS).length});
    body.innerHTML = taleCodexHTML();
    return;
  }
  if (codexTab === 'anom') {
    const n = anomFound();
    $('#codexSum').textContent = _t('조사한 괴이 {n} / {length}', {n: n, length: ANOM.length});
    body.innerHTML =
      _t(
        '<div class="help"><div class="hcard"><h3>괴이</h3><p>막마다 한 번, 평소와 다르게 구는 물건이 나타난다. 화면 가장자리 보라색 화살표를 따라가 곁에 2.5초 머물면 조사한다. 처음 조사한 괴이는 여기에 기록되고, 모은 수에 따라 퇴마사들의 이야기 조각이 열린다.</p>{p}</div>',
        {
          p: ANOM.map(a => {
            const c = (meta.anom || {})[a.id];
            return `<div class="hrow"><span class="ic"><span class="seal" style="width:32px;height:32px;font-size:16px;background:${c ? '#3a1a4a' : '#2a2228'}">${c ? a.g : '?'}</span></span><div><p><b>${c ? a.n : '???'}</b>${c ? _t(' · 조사 {c}번', {c: c}) : ''}</p><p>${c ? a.d : _t('아직 만나지 못했다.')}</p></div></div>`;
          }).join('')
        }
      ) +
      Object.keys(STORY)
        .map(cid =>
          _t('<div class="hcard"><h3>{name}의 이야기</h3><ol>{p}</ol></div>', {
            name: CHARS[cid].name,
            p: STORY[cid]
              .map(
                (t, i) =>
                  `<li>${n >= STORY_AT[i] ? t : _t('<small>괴이 {p}종을 조사하면 열린다.</small>', {p: STORY_AT[i]})}</li>`
              )
              .join('')
          })
        )
        .join('') +
      '</div>';
    return;
  }
  if (codexTab === 'task') {
    $('#codexSum').textContent = _t('이룬 과업 {length} / {length2}', {
      length: meta.done.length,
      length2: TASKS.length
    });
    body.innerHTML = `<div class="tasklist">${TASKS.map(t => {
      const d = meta.done.includes(t.id),
        v = Math.min(V(t.key), t.need);
      return `<div class="${d ? 'done' : ''}"><img class="bd" src="${taskBadge(t)}" alt="${d ? _t('달성') : _t('미달성')}"><p style="margin:0"><b>${t.n}</b><span>${t.d}</span> <span class="pg">${d ? '' : `${v}/${t.need}`}</span></p><em>${t.rwText}</em></div>`;
    }).join('')}</div>`;
  } else {
    // v0.76 막과 괴물을 고르면 책자의 카드 한 장이 바뀐다(10c1_dogam.js)
    $('#codexSum').textContent = _t('만난 괴물 {seen} / {length}', {seen: Object.keys(meta.seen).length, length: DOGAM_IDS.length});
    body.innerHTML = dgHTML();
    fitWin('codex');
  }
}
let shopTab = 'c'; // 수련장 탭: c 공통 수련 · p 개인 수련(v0.51)
/* 공통 수련 여섯 줄에 쓸 것(그리기와 나누어 시험하기 쉽게, v0.65) */
function upRows() {
  return UPG.map(u => {
    const l = meta.up[u.id] || 0,
      mx = l >= u.max,
      c = u.cost(l),
      B = !!meta.upB[u.id];
    return {
      id: u.id,
      ways: [
        {n: u.name, d: u.desc, on: !B},
        {n: u.b.name, d: u.b.desc, on: B}
      ],
      pips: '●'.repeat(l) + '○'.repeat(u.max - l),
      btn: mx ? _t('완료') : _t('{c}실링', {c}),
      dis: mx || meta.coins < c
    };
  });
}
function upBuy(id) {
  const u = UPG.find(x => x.id === id),
    l = meta.up[id] || 0;
  if (l >= u.max || meta.coins < u.cost(l)) return false;
  meta.coins -= u.cost(l);
  meta.up[id] = l + 1;
  saveMeta();
  return true;
}
function renderShop() {
  $('#shopCoins').textContent = _t('보유 {coins}실링', {coins: meta.coins});
  const box = $('#shopList'),
    own = shopTab === 'p';
  $('#tabShopC').setAttribute('aria-selected', !own);
  $('#tabShopP').setAttribute('aria-selected', own);
  $('#shopLedeC').hidden = own;
  $('#shopLedeP').hidden = !own;
  $('#psWho').hidden = !own;
  box.classList.toggle('own', own);
  box.innerHTML = '';
  if (own) renderPersonal(box);
  else for (const r of upRows()) box.appendChild(upRow(r));
}
/* 한 줄에 두 길(이름과 효과)과 값. 길은 언제든 거저 바꾼다 */
function upRow(r) {
  const d = document.createElement('div'),
    way = (k, w) =>
      `<button class="upway" id="up${k}-${r.id}" aria-pressed="${w.on}"><b>${w.n}</b><span>${w.d}</span></button>`;
  d.className = 'it up3';
  d.innerHTML = `${way('a', r.ways[0])}${way('b', r.ways[1])}<div class="upbuy"><span class="pips">${r.pips}</span><button id="buy-${r.id}" ${r.dis ? 'disabled' : ''}>${r.btn}</button></div>`;
  const turn = (k, B, key) => {
    d.querySelector(`#up${k}-${r.id}`).onclick = () => {
      meta.upB[r.id] = B;
      saveMeta();
      renderShop();
      sfx('w_on', undefined, false, false, key);
    };
  };
  turn('a', false, 0.92);
  turn('b', true, 1.08);
  d.querySelector('#buy-' + r.id).onclick = () => {
    if (!upBuy(r.id)) return;
    renderShop();
    sfx('w_buy');
  };
  return d;
}
function openSettings(from) {
  prevScreen = from;
  if (modal !== 'settings') setTab = 'base'; // v0.57 밖에서 열면 늘 「기본」, 언어를 바꿔 다시 그릴 때는 보던 탭
  diagRender();
  saveUndoShow();
  homeUI();
  const s = meta.set;
  {
    const L = $('#setLang');
    if (L) L.value = LANG;
  }
  $('#setVol').value = s.vol;
  $('#setVolN').textContent = s.vol;
  $('#setBgm').value = s.bgm;
  $('#setBgmN').textContent = s.bgm;
  $('#setShake').checked = s.shake;
  $('#setStory').checked = s.story;
  $('#setNums').checked = s.nums;
  $('#setApTalk').checked = s.apTalk;
  $('#setFlash').checked = s.flash;
  $('#setFxA').value = String(s.fxA);
  $('#setScale').value = s.scale;
  $('#setVfx').value = s.vfx;
  $('#setGore').value = s.gore;
  $('#setHit').value = s.hit;
  {
    const r = $('#setRefine');
    if (r) r.value = s.refine;
  }
  $('#setEnt').value = String(entOff ? 1 : s.ent);
  entNote();
  $('#setJoy').checked = s.joy;
  $('#setPerf').value = s.perf;
  $('#setFps').checked = s.fps;
  perfNote();
  setTabNames();
  segAll();
  showSetTab(setTab);
  show('settings');
  $('#overlay').scrollTop = 0; // 정지 화면을 내린 채 열어도 맨 위부터
}
function entNote() {
  $('#setEntNote').textContent = entOff
    ? _t('화면이 느려져 기본 크기로 돌렸습니다. 2배를 누르면 다시 켭니다')
    : _t('맞는 범위는 그대로');
}
function perfNote() {
  const n = $('#perfNote');
  if (n)
    n.textContent =
      meta.set.perf === 'auto'
        ? autoLow
          ? _t('느려져서 절약으로 도는 중')
          : _t('지금 고화질로 도는 중')
        : '';
}
function bindSettings() {
  const s = meta.set,
    save = () => {
      saveMeta();
    };
  $('#diagCopy').onclick = diagCopy;
  $('#diagClear').onclick = () => {
    diagClear();
    diagRender(_t('지웠습니다'));
  };
  $('#setVol').oninput = e => {
    s.vol = +e.target.value;
    $('#setVolN').textContent = s.vol;
    save();
  };
  $('#setVol').onchange = () => {
    initAudio();
    sfxDemo(); // v0.58 잉크 탄환 소리로 크기를 들려준다
  };
  $('#setBgm').oninput = e => {
    s.bgm = +e.target.value; // v21.0 배경음 크기(0이면 끔 · 받지도 않음)
    $('#setBgmN').textContent = s.bgm;
    save();
  };
  $('#setShake').onchange = e => {
    s.shake = e.target.checked;
    save();
  };
  $('#setStory').onchange = e => {
    s.story = e.target.checked;
    save();
  };
  $('#setNums').onchange = e => {
    s.nums = e.target.checked;
    save();
  };
  $('#setApTalk').onchange = e => {
    s.apTalk = e.target.checked; // v22.5 견습 말풍선
    if (!s.apTalk && G && G.ap) G.ap.say = null;
    save();
  };
  $('#setFlash').onchange = e => {
    s.flash = e.target.checked;
    save();
  };
  $('#setFxA').onchange = e => {
    const v = +e.target.value;
    s.fxA = v === 0.7 || v === 0.4 ? v : 1;
    save();
  };
  $('#setScale').onchange = e => {
    s.scale = e.target.value;
    save();
    resize();
  };
  $('#setEnt').onchange = e => {
    const v = +e.target.value;
    s.ent = v === 2 ? 2 : 1;
    entOff = false;
    save();
    resize();
    entNote();
  };
  $('#setJoy').onchange = e => {
    s.joy = e.target.checked;
    save();
  };
  $('#setVfx').onchange = e => {
    const v = e.target.value;
    s.vfx = ['on', 'soft', 'off'].includes(v) ? v : 'on';
    VFXS.dk.key = '';
    trReset();
    save();
  };
  $('#setGore').onchange = e => {
    const v = e.target.value;
    if (v === 'max' && s.gore !== 'max' && !confirm(_t('「진하게」에서는 괴물의 몸이 부서지고 뼈가 드러납니다. 어른에게만 권합니다. 켤까요?'))) {
      e.target.value = s.gore;
      return;
    }
    s.gore = ['off', 'on', 'max'].includes(v) ? v : 'on';
    trReset(); // v0.54 이미 구운 땅에서도 지운다
    save();
  };
  $('#setHit').onchange = e => {
    s.hit = ['off', 'soft', 'on'].includes(e.target.value) ? e.target.value : 'on'; // v0.80 타격 연출
    save();
  };
  $('#setRefine').onchange = e => {
    s.refine = e.target.value === 'off' ? 'off' : 'on';
    for (const k in HELPIMG) delete HELPIMG[k];
    for (const k in badgeCache) delete badgeCache[k];
    refreshSlots();
    save();
  }; // v18.6 그림 다듬기: 도감·과업 휘장 그림 저장을 비우고 무기 칸(펫 그림)을 다시
  $('#setPerf').onchange = e => {
    s.perf = e.target.value;
    autoLow = false;
    save();
    applyPerf();
    resize();
    perfNote();
  };
  $('#setFps').onchange = e => {
    s.fps = e.target.checked;
    save();
  };
}
const HELP_TABS = [
  ['basic', '처음이라면'],
  ['class', '직업과 전직'],
  ['pet', '펫'],
  ['weapon', '무기와 진화'],
  ['item', '유물과 축복'],
  ['rule', '난이도·타로·불운'],
  ['foe', '괴물과 보스']
];
let helpTab = 'basic',
  helpFrom = 'title';
function openHelp(from) {
  helpFrom = from;
  renderHelp();
  show('help');
}
const lockText = k => {
  const t = TASKS.find(t => t.rw.unlock === k);
  return t ? _t('해금 조건: 과업 「{n}」({d})', {n: t.n, d: t.d}) : '';
};
const hcard = (h, body) => `<div class="hcard"><h3>${h}</h3>${body}</div>`;
/* 도움말 그림(v17.3): 게임이 쓰는 도트를 정수 배율로 키워 그림으로 쓴다. 장판·경고·점성술 천막은 실제 그리기 함수로 작은 장면을 그려 잘라 낸다 */
const HELPIMG = {};
function hpix(c, box = 32, sq = true) {
  const w = c.width,
    h = c.height,
    k = Math.max(w, h) > box ? box / Math.max(w, h) : Math.max(1, Math.floor(box / Math.max(w, h)));
  const o = document.createElement('canvas');
  o.width = sq ? box : w * k;
  o.height = sq ? box : h * k;
  const x = o.getContext('2d');
  x.imageSmoothingEnabled = false;
  x.drawImage(c, sq ? Math.floor((box - w * k) / 2) : 0, sq ? Math.floor((box - h * k) / 2) : 0, w * k, h * k);
  return o.toDataURL();
}
function hsnap(w, h, fn) {
  const G0 = G,
    rx = RCX,
    ry = RCY;
  try {
    if (!G) G = {time: 0.45, P: {x: 0, y: 0}, zones: [], ezones: [], warns: []}; // 시작 화면: 장판·경고 그림이 목록의 길이를 읽는다
    RCX = 0;
    RCY = 0;
    EMQ.length = 0;
    BUBQ.length = 0;
    b.save();
    b.setTransform(1, 0, 0, 1, 0, 0);
    b.globalAlpha = 1;
    b.imageSmoothingEnabled = false;
    b.fillStyle = '#2a2620';
    b.fillRect(0, 0, w, h);
    fn();
    b.restore();
    const c = document.createElement('canvas');
    c.width = w;
    c.height = h;
    const x = c.getContext('2d');
    x.imageSmoothingEnabled = false;
    x.drawImage(buf, 0, 0, w, h, 0, 0, w, h);
    for (let i = 0; i < EMQ.length; i += 4) {
      const inf = embInfo(EMQ[i]);
      if (!inf) continue;
      const ex = Math.round(EMQ[i + 1] - 6),
        ey = Math.round(EMQ[i + 2] - 6);
      x.fillStyle = '#0a080c';
      x.fillRect(ex, ey, 12, 12);
      x.fillStyle = inf.bd;
      x.fillRect(ex + 1, ey + 1, 10, 10);
      x.fillStyle = inf.bg;
      x.fillRect(ex + 2, ey + 2, 8, 8);
      if (inf.full) {
        x.imageSmoothingEnabled = true; // 게임 화면의 표지와 같게(drawEmblems)
        x.drawImage(inf.full, ex + 1, ey + 1, 10, 10);
        x.imageSmoothingEnabled = false;
      } else if (inf.ic) x.drawImage(inf.ic, ex + 2, ey + 2, 8, 8);
      else if (inf.bang) {
        x.fillStyle = '#fff6d0';
        x.fillRect(ex + 5, ey + 3, 2, 4);
        x.fillRect(ex + 5, ey + 8, 2, 1);
      }
    }
    return c;
  } catch (e) {
    return null;
  } finally {
    G = G0;
    RCX = rx;
    RCY = ry;
    EMQ.length = 0;
    BUBQ.length = 0;
  }
}
const inl = src => (src ? `<img class="inl" src="${src}" alt="">` : '');
function hrowI(img, t, wide) {
  return `<div class="hrow${wide ? ' wide' : ''}"><span class="ic">${img ? `<img src="${img}" alt="">` : ''}</span><div><p>${t}</p></div></div>`;
}
function hseal(g, bg) {
  const c = document.createElement('canvas');
  c.width = c.height = 32;
  const x = c.getContext('2d');
  x.fillStyle = '#0a080c';
  x.fillRect(0, 0, 32, 32);
  x.fillStyle = '#e0b048';
  x.fillRect(2, 2, 28, 28);
  x.fillStyle = bg;
  x.fillRect(4, 4, 24, 24);
  x.font = 'bold 18px ' + FD();
  x.textAlign = 'center';
  x.textBaseline = 'middle';
  x.fillStyle = '#fff6d0';
  x.fillText(g, 16, 17);
  return c.toDataURL();
}
function helpImgs() {
  if (HELPIMG.ok) return HELPIMG;
  const H = HELPIMG,
    sp = s => (s && s.n ? hpix(s.n) : ''),
    ic = k => (ICS[k] ? hpix(ICS[k]) : '');
  H.hero = sp(charSpr(CHARS.professor.look));
  H.tier = sp(charSpr(CHARS.professor.branches[0].tiers[0].look));
  H.jw = sp(charSpr(JW_LOOK));
  H.boss = sp(ESPR.dokchief);
  H.event = sp(EVA.lamp[1]);
  H.hidden = sp(HIDA.key);
  H.tiger = sp(PSPR.tiger);
  H.bear = sp(PSPR.bear);
  H.falcon = sp(PSPR.falcon);
  for (const k of [
    'chest',
    'pot',
    'tteok',
    'pouch',
    'coin',
    'gukbap',
    'makgeolli',
    'santong',
    'bottari',
    'inkshot',
    'tome',
    'cofflid'
  ])
    H[k] = ic(k);
  H.evo = ICON.inkshot || H.inkshot;
  H.ban = hseal('⊘', '#5a2a50');
  H.btns = hseal('◼', '#3a3a48');
  H.status = hseal('i', '#2f4a7a');
  H.book = hseal('≡', '#7a2018');
  H.hub = hseal('⌂', '#2f6b5a');
  const el = STAGES[0].early.find(id => ESPR[id]) || 'dokkaebi';
  const sn = (w, h, fn, box) => {
    const c = hsnap(w, h, fn);
    return c ? hpix(c, box || Math.max(w, h) * 2, false) : '';
  };
  H.elite = sn(
    24,
    24,
    () => {
      const s = ESPR[el];
      drawSpr(s, 12, 19, false, false, 1.6);
      b.fillStyle = '#000';
      b.fillRect(4, 20, 16, 2);
      b.fillStyle = '#e0b048';
      b.fillRect(4, 20, 12, 2);
    },
    32
  );
  H.gem = sn(
    12,
    12,
    () => {
      const c = '#7fb0ff';
      b.fillStyle = c;
      b.fillRect(5, 6, 3, 1);
      b.fillRect(6, 5, 1, 3);
      b.fillStyle = '#6fd3c1';
      b.fillRect(2, 3, 3, 1);
      b.fillRect(3, 2, 1, 3);
      b.fillStyle = '#ff7a8a';
      b.fillRect(8, 9, 3, 1);
      b.fillRect(9, 8, 1, 3);
    },
    32
  );
  H.shrine = sn(60, 60, () => drawShrine({x: 34, y: 54, prog: 0, need: 1}), 64); // v17.5 서낭나무·할머니가 들어가게 넓힘
  H.ob = sn(24, 24, () => drawOb(STAGES[0].ob, 12, 18, 7), 32);
  // 장판과 경고: 아이콘과 느낌표가 위쪽 가장자리에 서므로 칸의 위를 넉넉히 둔다. 칸은 3:2(안내서의 그림 자리와 같은 비율)
  H.zone = sn(
    48,
    32,
    () => drawZone({x: 24, y: 19, r: 14, life: 7.5, max: 8, kind: 'pool', src: 'toxpool', col: '#7a3aa0'}),
    96
  ); // 의사의 독물 웅덩이
  H.ezone = sn(48, 32, () => drawEZoneLook({x: 24, y: 16, r: 16, life: 2, max: 3, dmg: 1, col: '#ff7a2a'}), 96); // 증기 인간의 쇳물
  H.warn = sn(48, 32, () => drawWarn({x: 24, y: 19, r: 14, t: 0.5, max: 1.2, col: '#ff5a3a', src: 'boss'}), 96);
  H.line = sn(
    48,
    32,
    () => drawWarn({kind: 'line', x: 2, y: 20, a: 0, len: 44, w: 12, t: 0.6, max: 1.2, col: '#ff5a3a', src: 'boss'}),
    96
  );
  H.flood = sn(
    48,
    32,
    () =>
      drawWarn({kind: 'flood', x: 24, y: 16, r: 460, safe: [{x: 24, y: 17, r: 13}], t: 0.7, max: 1.2, col: '#ff5a3a'}),
    96
  ); // 온 바닥 경고(v0.69)
  H.tele = sn(
    24,
    24,
    () => {
      b.fillStyle = 'rgba(255,60,40,0.35)';
      b.beginPath();
      b.ellipse(12, 19, 9, 4.5, 0, 0, TAU);
      b.fill();
      drawSpr(ESPR.dokchief, 12, 21, false, false, 0.42);
    },
    32
  );
  H.ok = true;
  return H;
}
/* 직업 아래 붙는 설명 한 줄: 의사의 부리 가면(v0.17), 마지막 전직의 인물 소개와 출처(v0.52) */
function whoLine(t) {
  if (!t.who) return '';
  const src = (t.src || []).map(u => `<a href="${u}" target="_blank" rel="noopener">${u.split('/')[2].replace(/^www\./, '')}</a>`).join(' · ');
  return `<br><small class="who">${t.who}${src ? ` ${_t('출처:')} ${src}` : ''}</small>`;
}
function renderHelp() {
  const tb = $('#helpTabs');
  tb.innerHTML = '';
  for (const [k, n] of HELP_TABS) {
    const bt = document.createElement('button');
    bt.setAttribute('role', 'tab');
    bt.setAttribute('aria-selected', helpTab === k);
    bt.textContent = n;
    bt.onclick = () => {
      helpTab = k;
      renderHelp();
    };
    tb.appendChild(bt);
  }
  const ul = a => `<ul>${a.map(x => `<li>${x}</li>`).join('')}</ul>`;
  let h = '';
  if (helpTab === 'basic') {
    const I = helpImgs(),
      r = (img, t) => hrowI(img, t),
      rw = (img, t) => hrowI(img, t, true);
    h +=
      hcard(
        _t('장판과 경고 표식 읽기'),
        rw(
          I.zone,
          _t(
            '내 장판은 범위를 <b>가는 점선</b>으로 보인다. 바닥의 모습이 곧 그 장판이다. 거품이 끓으면 독, 풀과 꽃이 자라면 약초원이다. 깔리는 순간에는 위쪽에 <b>그 장판을 만든 무기·기술 아이콘</b>(펫은 D·C·O)이 1초쯤 보인다.'
          )
        ) +
          rw(I.ezone, _t('<b>붉은 실선 테</b>를 두른 바닥은 괴물이 깐 것이다. 밟고 있으면 다친다. 테가 붉지 않은 안개와 서리는 다치지 않고 <b>걸음만 느려진다</b>.')) +
          rw(
            I.warn,
            _t(
              '<b>또렷한 원과 위쪽 ! 표식</b>은 보스나 괴물의 공격 예고다. 가운데에서 커지는 밝은 속이 테에 닿으면 터지고, 직전에는 테가 깜빡인다. 터진 뒤에 남는 금과 그을음은 <b>자국</b>일 뿐이라 밟아도 괜찮다.'
            )
          ) +
          rw(I.line, _t('띠 모양 경고는 돌진·광선 경로다. 화살표(>)가 가리키는 방향으로 온다.')) +
          rw(
            I.flood,
            _t(
              '온 바닥이 물들면 <b>밝은 테를 두른 자리</b>만 안전하다. 바깥에서 조여 오는 테가 그 자리에 닿으면 터진다. 빛이 온 방을 덮을 때는 그늘진 자리로 들어간다.'
            )
          )
      ) +
      hcard(
        _t('조작'),
        r(
          I.hero,
          _t(
            '이동: <b>WASD</b> 또는 방향키. 휴대폰은 화면 아무 곳이나 누른 채 끌면 그쪽으로 걷는다. 공격은 모두 자동이다. 움직이며 피하는 데만 집중하면 된다.'
          )
        ) +
          r(
            I.btns,
            _t(
              '일시정지: <b>ESC</b> 또는 <b>P</b>, 휴대폰은 오른쪽 아래 <b>정지</b> 버튼. 오른쪽 아래 버튼은 왼쪽부터 <b>성좌의 부름</b>·<b>소리</b>·<b>상태</b>·<b>정지</b>.'
            )
          ) +
          r(
            I.status,
            _t(
              '<b>캐릭터 상태창</b>: <b>C</b>(또는 Tab) 키나 오른쪽 아래 <b>상태</b> 버튼. 지금 쓰는 무기·직업 기술·유물·축복·기념품과 능력치, 무기마다 이번 출정에서 준 피해와 비중을 본다. 칸을 누르면 자세한 글이 나온다. 열어 둔 동안 게임이 멈춘다. 일시정지 화면에서는 <b>C</b>나 「상태창」 단추로 연다.'
            )
          ) +
          r(I.santong, _t('레벨업 화면: 숫자 키로 고르기, <b>R</b> 카드 섞기, <b>X</b> 물리기, <b>B</b> 봉인. 창의 단추는 <b>Tab</b>으로 옮겨 다니고 <b>Enter</b>나 빈칸으로 누를 수도 있다(상태창에서는 Tab이 창을 닫는다).')) +
          r(
            null,
            _t(
              '<b>저장과 홈 화면 앱</b>: 진행은 이 브라우저에만 남는다. 휴대폰을 바꿀 때는 설정 → 「저장」에서 내보내기로 파일을 받아 새 기기에서 가져온다. 설정 → 「앱」에서 홈 화면에 추가하는 방법을 볼 수 있다(아이폰은 사파리에서). 홈 화면 앱은 인터넷 없이도 열린다.'
            )
          )
      );
    h += hcard(
      _t('한 판의 흐름'),
      r(
        I.boss,
        _t(
          '막은 모두 10개. 막마다 {p}분을 버틴다. {MID_T}초가 되면 <b>중간 보스</b>가 나온다. 중간 보스를 토벌해야 <b>막 보스</b>가 나타난다. 시간이 다 되어도 중간 보스가 살아 있으면 막 보스는 기다린다.',
          {p: STAGE_T / 60, MID_T: MID_T}
        )
      ) +
        r(I.chest, _t('막 보스를 쓰러뜨리면 보물상자를 열고 <b>선술집</b>에 들른 뒤 다음 막으로 간다.')) +
        r(I.gem, _t('괴물이 떨군 구슬로 레벨이 오른다. 레벨이 오를 때마다 무기나 유물 하나를 고른다.')) +
        r(I.tier, _t('레벨 10·20·30·40·50에 <b>전직</b>한다. 레벨 70에는 실존했던 인물로 <b>마지막 전직</b>을 한다.'))
    );
    h += hcard(
      _t('막 안에서 만나는 것'),
      r(I.elite, _t('<b>엘리트</b>: 금빛 체력 막대가 달린 큰 괴물. 쓰러뜨리면 보물상자를 떨군다.')) +
        r(I.chest, _t('<b>보물상자</b>: 진화 조건을 갖춘 무기가 있으면 진화시키고, 없으면 가진 것 하나를 강화한다.')) +
        r(
          I.shrine,
          _t(
            '<b>점성술 천막</b>: 막마다 두 번 나타난다. 화면 가장자리의 금빛 화살표를 따라가 그 안에 3.5초 머물면 별자리의 가호를 받는다.'
          )
        ) +
        r(
          I.event,
          _t('<b>한밤의 사건</b>: 막마다 30초쯤 한 번. 막 하나 걸러 하나는 내 직업의 일이 일어난다(교수는 흩어진 원고, 의사는 쓰러진 사람, 사냥꾼은 현상수배 괴물, 묘지기는 열린 무덤, 사진사는 떠도는 유령, 곡예사는 불 굴렁쇠). 나머지는 마차 지키기, 가스등 켜기, 도둑 쫓기다. 해내면 구슬 한 무더기와 체력 25%, 5실링을 받고, 놓쳐도 손해는 없다.')
        ) +
        r(
          I.hidden,
          _t('<b>곁가지 막</b>: 막을 끝내고 선술집을 떠날 때마다 옆으로 난 문이 열린다(첫 바퀴. 체험판에서는 제1막 뒤만). 제10막 뒤의 문은 백작이 쓰러지자마자 열린다. 들어갈지는 고른다. 1분 안에 해내면 체력을 모두 회복하고, 제3막 · 제6막 · 제9막 뒤에는 별자리의 가호 하나를, 나머지에서는 실링을 받는다. 실패하거나 쓰러져도 들어올 때 체력으로 가던 길을 간다.')
        ) +
        r(I.pot, _t('<b>나무통</b>: 아무 공격에나 깨진다. 빵, 실링, 행운 주머니, 큰 구슬이 나온다.')) +
        r(I.tteok, _t('<b>빵</b>은 체력 회복, {p}<b>행운 주머니</b>는 화면의 구슬을 모두 끌어온다.', {p: inl(I.pouch)})) +
        r(
          I.tiger,
          _t('레벨 10 전직 직후 <b>펫</b>({p}마스티프·{p2}검은 고양이·{p3}올빼미)을 고른다. 자세한 것은 「펫」 탭.', {
            p: inl(I.tiger),
            p2: inl(I.bear),
            p3: inl(I.falcon)
          })
        ) +
        r(
          I.ob,
          _t(
            '막마다 장애물(나무통, 히스 덤불, 바위, 가스등, 허수아비, 비석 등)이 길을 막는다. 날아다니는 괴물과 보스는 넘어온다.'
          )
        )
    );
    h += hcard(
      _t('조력자와 탈것'),
      r(
        I.jw,
        _t(
          '체력이 <b>50%</b> 아래로 떨어지면 클럽 식구 여섯 가운데 한 사람이 탈것을 몰고 와서 5초 동안 괴물을 친다. 출정의 첫 도움은 떠돌이 마술사이고, 그다음은 올 때마다 다른 사람이다. 세기는 누가 와도 같다. 마술사의 유령마차는 부딪힌 괴물을 45% 확률로 밀어낸다(보스는 밀리지 않는다). 보통 난이도 기준 {p}초에 한 번.',
          {p: 45}
        )
      ) +
        r(
          I.jw,
          _t(
            '체력이 <b>20%</b> 아래로 떨어지면 「강철 살갗」의 힘으로 체력을 40% 채워 주고 10초 동안 방어 +5, 받는 피해 −30%를 걸어 준 뒤 5초 동안 함께 싸운다. 보통 난이도 기준 90초에 한 번.'
          )
        ) +
        _t(
          '<p class="hint">쉬움은 더 자주, 어려움은 더 드물게 온다. 화면 오른쪽 위에 다음 출현까지 남은 시간이 보인다.</p>'
        )
    );
    h += hcard(
      _t('선술집과 실링'),
      r(
        I.gukbap,
        _t(
          '막 사이 선술집에서 이번 출정의 실링으로 스튜(회복), {p}브랜디(다음 막 공격력 +20%), {p2}카드 한 벌·봉인 밀랍·물리기 패, {p3}행상의 짐 꾸러미(무작위 강화), 별빛 물(별자리의 가호), 대장장이·유물상(바꾸기. 짝이 될 것이 남아 있으면 셋 가운데 하나는 꼭 그것이다), 인장 장인을 만난다. 스튜와 브랜디는 늘 있고, 나머지는 막마다 셋씩 바뀐다. 같은 물건은 살수록 비싸진다.',
          {p: inl(I.makgeolli), p2: inl(I.santong), p3: inl(I.bottari)}
        )
      ) +
        r(
          I.coin,
          _t('출정이 끝나면 남은 실링과 처치 수, 도달한 막에 따라 <b>실링</b>을 받는다. 수련장에서 영구 강화를 산다.')
        ) +
        r(
          I.book,
          _t(
            '<b>퇴마 수첩</b>의 과업을 이루면 퇴마사·무기·타로 카드가 해금되고 실링과 카드 한 벌 같은 보상이 붙는다. 처음에는 <b>교수</b>만 출정할 수 있고, 나머지 다섯은 과업을 이루면 열린다.'
          )
        ) +
        r(
          I.hub,
          _t(
            '출정이 끝나면 <b>퇴마사 클럽</b>으로 돌아온다. 식구와 이야기하고 브랜디를 건네 <b>기념품</b>을 받는다. 지난 출정은 <b>기록관</b>에 날짜와 함께 남는다.'
          )
        )
    );
    h += hcard(
      _t('팁'),
      r(
        I.evo,
        _t(
          '진화 조건: 무기 최대 레벨(5) + 짝 유물 보유 + 보물상자. 카드 아래 「진화 짝」을 보고 유물을 같이 모으자. (예: {p}잉크 탄환 + {p2}낡은 장서 → {evoName})',
          {p: inl(I.inkshot), p2: inl(I.tome), evoName: WD.inkshot.evoName}
        )
      ) +
        r(I.ban, _t('원치 않는 무기나 유물이 계속 나오면 <b>봉인</b>으로 그 판에서 지워 버리자.')) +
        r(
          I.tele,
          _t(
            '보스 발밑이 붉게 깜빡이면 돌진·순간이동 같은 큰 기술을 준비 중이다. 붉은 장판과 선 예고를 먼저 피하자. 보스 체력 막대의 금색 눈금(막 보스는 85%, 60%, 25%)에서 필살기가 나온다. 눈금 직전에 체력을 채워 두자.'
          )
        ) +
        r(I.boss, _t('「홀림」에 걸리면 보스 쪽으로 끌려간다. 반대 방향으로 계속 걸으면 버틸 수 있다.'))
    );
  }
  if (helpTab === 'class') {
    h += hcard(
      _t('5차 전직 이후의 성장'),
      _t('<p>5차 전직(Lv 50)을 마친 뒤에도 레벨업마다 성장이 이어진다.</p>') +
        _t(
          '<div class="hrow"><span class="ic"><span class="seal" style="width:32px;height:32px;font-size:16px;background:#7a2018">✦</span></span><div><p><b>오의 각성</b> · Lv {p}</p><p>직업 기술 하나를 골라 각성한다. 한 기술은 한 번만 각성한다. {p2} 늘 켜져 있는 기술(결계·소환·궤도형)은 극의만 고를 수 있다.</p></div></div>',
          {
            p: AWK_LV.join('·'),
            p2: Object.values(AWK)
              .map(a => `<b>${a.n}</b> ${a.d}`)
              .join(' / ')
          }
        ) +
        _t(
          '<div class="hrow"><span class="ic"><span class="seal" style="width:32px;height:32px;font-size:16px;background:#7a2018">✶</span></span><div><p><b>궁극 오의</b> · Lv {ULT_LV} (각성 4번 이상)</p><p>{p} — 직업마다 하나. 24초마다 저절로 펼쳐진다.</p></div></div>',
          {
            ULT_LV: ULT_LV,
            p: Object.values(ULT)
              .map(u => `<b>${u.n}</b>`)
              .join(' · ')
          }
        ) +
        _t(
          '<div class="hrow"><span class="ic"><span class="seal" style="width:32px;height:32px;font-size:16px;background:#9a6a10">✹</span></span><div><p><b>진화 성장 · 숙련 · 한계 돌파</b></p><p>무기 칸은 넷, 유물 칸도 넷이다. 칸이 다 차면 레벨업에 새 무기와 새 유물은 나오지 않는다. 진화·합공 무기는 진화 Lv 1~5로 더 자라고(레벨마다 피해 +10%, 3·5에 재사용 −5%), 직업 기술은 Lv 5 뒤 숙련 1~3(단계마다 피해 +10%, 숙련 3에 재사용 −10%)을 더 쌓는다. 진화 Lv·숙련이 한 단계 오를 때마다 몸도 단련되어 최대 체력 +6, 초당 회복 +0.075. 합공 무기는 두 무기 중 높은 진화 Lv를 이어받는다. 다 키운 무기·기술만 Lv 50부터(또는 더 올릴 것이 없을 때) 「한계 돌파」가 나온다. 돌파마다 피해 +5%, 5번마다 범위 +10%. 막을 평정할 때 받는 보물 상자는 강화 둘이다.</p></div></div>'
        )
    );
    for (const id in CHARS) {
      const C = CHARS[id],
        ok = unlocked('char:' + id);
      const jw = Object.keys(WD)
          .filter(k => WD[k].job === id && WD[k].type === 'w' && !WD[k].fuse)
          .map(k => WD[k].name)
          .join(', '),
        jp = Object.keys(PD)
          .filter(k => jobHas(PD[k], id))
          .map(k => PD[k].name)
          .join(', ');
      let body = _t(
        '<p>{desc}</p><p><b>특성</b> {trait} · <b>시작 무기</b> {name}</p><p><b>전용 무기</b> {jw} · <b>전용 유물</b> {jp}</p>{p}',
        {
          desc: C.desc,
          trait: C.trait,
          name: WD[C.start].name,
          jw: jw,
          jp: jp,
          p: ok ? '' : _t('<p><span class="tag">잠김</span> {p}</p>', {p: charLock(id)})
        }
      );
      for (const br of C.branches) {
        body += `<h4>${br.name}</h4><div class="looks"><figure><img src="${big(charSpr(C.look).n, 3)}" alt=""><figcaption>${C.name}</figcaption></figure>${br.tiers.map(t => `<figure><img src="${big(charSpr(t.look).n, 3)}" alt=""><figcaption>${t.name}</figcaption></figure>`).join('')}</div>`;
        body += `<ol>${br.tiers.map((t, i) => _t('<li><b>Lv {p} {name}</b> · 기술 「{name2}」 {p2} <small>보너스: {bonus}</small></li>', {p: i === 5 ? FINAL_LV : (i + 1) * 10, name: t.name, name2: WD[t.skill].name, p2: WD[t.skill].desc[0], bonus: t.bonus}).replace(/<\/li>$/, whoLine(t) + '</li>')).join('')}</ol>`;
      }
      h += hcard(`<span class="seal" style="width:28px;height:28px;font-size:18px">${C.seal}</span>${C.name}`, body);
    }
    h += hcard(
      _t('전직 규칙'),
      ul([
        _t('레벨 10에 두 갈래 중 하나를 고른다. 이후 레벨 20·30·40·50에는 같은 갈래의 다음 직업으로 오른다.'),
        _t('전직할 때마다 그 직업의 고유 기술을 얻고, 차림(쓰개·옷·손에 든 것)이 바뀐다. 5차 전직에는 후광이 생긴다.'),
        _t('2차부터는 공격력·체력·재사용 대기·범위·치명타 등 수련 보너스 셋 가운데 하나를 골라 함께 받는다.'),
        _t(
          '5차를 마친 뒤 레벨 70에 마지막 전직을 한다. 19세기에 실제로 살았던 사람의 이름과 완성된 고유 기술(5레벨)을 받고, 발밑에 금빛 고리가 생긴다.'
        ),
        _t('마지막 전직의 열두 사람은 실제로 살았던 인물이지만, 기술과 차림은 새로 지어낸 것이다.'),
        _t('전직 기술은 레벨업에서 다른 카드보다 자주 나오며 5레벨까지 오른다.')
      ])
    );
  }
  if (helpTab === 'pet') {
    h += hcard(
      _t('펫 규칙'),
      ul([
        _t('레벨 10에서 1차 전직을 고르면 바로 펫을 고른다. 한 번 고르면 그 출정 동안 바뀌지 않는다.'),
        _t('펫은 죽지 않고 괴물에게 맞지도 않는다. 곁을 따라다니며 기술을 스스로 쓴다.'),
        _t(
          '펫 레벨은 레벨 10에서 1로 시작해 네 레벨마다 하나씩 오른다(최대 10). 오를 때마다 기술 피해 +30%, 범위 +7%. 레벨 4·6·8에서는 모습도 바뀐다.'
        ),
        _t('기술은 셋이다. <b>일반 공격</b> {a}초 · <b>홀딩 기술</b> {h}초 · <b>궁극기</b> {u}초마다 쓴다.', {
          a: PET_CD.a,
          h: PET_CD.h,
          u: PET_CD.u
        }),
        _t('홀딩 기술은 펫 레벨 2, 궁극기는 4에 익힌다. 레벨 5·6·8에는 세 기술이 차례로 강해진 기술로 바뀐다.'),
        _t('펫 기술은 공격력 보정을 받고, 막이 깊어질수록 피해가 함께 커진다.')
      ])
    );
    for (const id in PETS) {
      const p = PETS[id];
      h += hcard(
        `<img src="${big(PSPR[id].n, 3)}" alt="" style="image-rendering:pixelated">${p.n} <small>${p.kind}</small>`,
        `<p>${p.d}</p>` +
          [
            ['a', _t('일반 공격')],
            ['h', _t('홀딩 기술')],
            ['u', _t('궁극기')]
          ]
            .map(([k, lab]) =>
              _t('<h4>{lab} · {p}초</h4><ul>{p2}</ul>', {
                lab: lab,
                p: PET_CD[k],
                p2: p.sk[k].map(s => _t('<li><b>펫 Lv {lv} 「{n}」</b> {d}</li>', {lv: s.lv, n: s.n, d: s.d})).join('')
              })
            )
            .join('')
      );
    }
  }
  if (helpTab === 'weapon') {
    const row = id => {
      const d = WD[id],
        lt = d.lock ? lockText('w:' + id) : '';
      return _t(
        '<div class="hrow"><span class="ic"><img src="{p}" alt=""></span><div><p><b>{name}</b>{p2} · {p3}</p><p><small>진화: {name2} → <b>{evoName}</b>. {evoDesc}</small></p>{p4}</div></div>',
        {
          p: ICON[id],
          name: d.name,
          p2: lt ? _t(' <span class="tag">잠김</span>') : '',
          p3: d.desc[0],
          name2: PD[d.evo].name,
          evoName: d.evoName,
          evoDesc: d.evoDesc,
          p4:
            (d.lvName ? `<p><small>${_t('단계: ')}${d.lvName.join(' → ')}</small></p>` : '') +
            (lt ? `<p><small>${lt}</small></p>` : '')
        }
      );
    };
    h += hcard(
      _t('진화하는 법'),
      ul([
        _t('무기를 최대 레벨(5)까지 올린다.'),
        _t('그 무기의 <b>짝 유물</b>을 하나 이상 갖는다.'),
        _t(
          '엘리트·중간 보스·막 보스가 떨군 <b>보물상자</b>를 열면 진화한다. 조건을 갖춘 무기가 여럿이면 한 번에 하나씩 진화한다.'
        ),
        _t('무기는 4개, 유물은 4개까지 가질 수 있다. 전직 기술은 따로 세며 칸을 차지하지 않는다.')
      ])
    );
    h += hcard(
      _t('공용 무기'),
      Object.keys(WD)
        .filter(k => WD[k].type === 'w' && !WD[k].job && !WD[k].fuse)
        .map(row)
        .join('')
    );
    for (const id in CHARS)
      h += hcard(
        _t('{name} 전용 무기', {name: CHARS[id].name}),
        Object.keys(WD)
          .filter(k => WD[k].type === 'w' && WD[k].job === id && !WD[k].fuse)
          .map(row)
          .join('')
      );
    h += hcard(
      _t('합공 (무기 합체)'),
      _t(
        '<p>짝이 맞는 두 무기를 <b>모두 진화</b>시킨 채 보물 상자를 열면 두 무기가 하나로 합쳐진다. 무기 칸이 하나 비고, 두 무기의 공격은 피해 +20%(약종상의 종은 +20% 없음)로 그대로 나가며, 합공 무기만의 기술이 더해진다. 인장 칸은 4개.</p>'
      ) +
        FUSE.map(
          f =>
            `<div class="hrow"><span class="ic"><img src="${ICON[f.id]}" alt=""></span><div><p><b>${f.n}</b> · ${WD[f.a].evoName} + ${WD[f.b].evoName}${f.job ? ` <small>(${CHARS[f.job].name})</small>` : _t(' <small>(공용)</small>')}</p><p>${f.d}</p></div></div>`
        ).join('')
    );
    h += hcard(
      _t('인장 각인'),
      _t(
        '<p>보물 상자를 열면 40% 확률로, 또는 선술집의 「인장 장인」에게서 인장을 얻는다. 인장 셋 가운데 하나를 골라 무기에 새기면 그 무기만 강해진다. 칸은 일반 무기 1개, 진화 무기 2개, 합공 무기 4개(합칠 때 두 무기의 인장을 모두 옮긴다). 그 무기가 쓰지 않는 능력을 올리는 인장(예: 칼날 무기에 투사체 속도)은 나오지 않는다. 같은 인장을 겹쳐 새길 수 있다. 새긴 인장은 슬롯 왼쪽 위 점으로 보인다.</p>'
      ) +
        Object.keys(SEALS)
          .map(k =>
            _t(
              '<div class="hrow"><span class="ic"><span class="seal" style="width:32px;height:32px;font-size:16px;background:#7a2018">{g}</span></span><div><p><b>{n}의 인장</b> · {d}</p></div></div>',
              {g: SEALS[k].g, n: SEALS[k].n, d: SEALS[k].d}
            )
          )
          .join('')
    );
  }
  if (helpTab === 'item') {
    const prow = id => {
      const d = PD[id],
        ev = Object.keys(WD)
          .filter(k => WD[k].evo === id)
          .map(k => `${WD[k].name} → ${WD[k].evoName}`)
          .join(', ');
      return _t(
        '<div class="hrow"><span class="ic"><img src="{p}" alt=""></span><div><p><b>{name}</b> · {desc} <small>(최대 {max}레벨)</small></p>{p2}</div></div>',
        {
          p: ICON[id],
          name: d.name,
          desc: d.desc,
          max: d.max,
          p2: ev ? _t('<p><small>진화 짝: {ev}</small></p>', {ev: ev}) : ''
        }
      );
    };
    h += hcard(
      _t('공용 유물'),
      Object.keys(PD)
        .filter(k => !PD[k].job)
        .map(prow)
        .join('')
    );
    for (const id in CHARS)
      h += hcard(
        _t('{name} 전용 유물', {name: CHARS[id].name}),
        Object.keys(PD)
          .filter(k => jobHas(PD[k], id))
          .map(prow)
          .join('')
      );
    h += hcard(
      _t('성좌의 부름'),
      _t(
        '<p>괴물을 잡으면 오른쪽 아래 <b>성좌의 부름</b> 버튼의 게이지가 찬다 (보통 괴물 0.25, 엘리트 6, 중간 보스 25, 막 보스 40, 맞을 때 2). 가득 차면 <b>Space</b> 또는 버튼을 눌러 별자리의 힘을 빌린다. 축복을 가장 많이 받은 별자리(같으면 먼저 받은 별자리)의 기술이 나간다.</p>'
      ) +
        Object.keys(CALL)
          .map(
            k =>
              `<div class="hrow"><span class="ic">${starHTML(k)}</span><div><p><b>${CALL[k].n}</b>${k === 'none' ? _t(' (축복이 없을 때)') : ' · ' + BLESS[k].n} — ${CALL[k].d}</p></div></div>`
          )
          .join('')
    );
    h += hcard(
      _t('쌍성의 가호'),
      _t(
        '<p>짝이 맞는 두 별자리의 가호를 모두 받으면, 다음 축복 고르기에 두 별자리가 함께 내리는 쌍성의 가호가 섞여 나온다.</p>'
      ) +
        Object.keys(DUO)
          .map(
            id =>
              `<div class="hrow"><span class="ic"><span class="seal" style="width:32px;height:32px;font-size:12px;background:#3a1a4a">${duoG(id)}</span></span><div><p><b>${DUO[id].n}</b> · ${BLESS[DUO[id].a].n} + ${BLESS[DUO[id].b].n} — ${DUO[id].d}</p></div></div>`
          )
          .join('')
    );
    h += hcard(
      _t('별자리 축복'),
      _t(
        '<p>점성술 천막에서 기도하거나 선술집에서 별빛 물을 사면 별자리 셋 가운데 하나의 축복을 고른다. 같은 별자리는 3단계까지 깊어진다.</p>'
      ) +
        Object.keys(BLESS)
          .map(id =>
            _t(
              '<div class="hrow"><span class="ic">{p}</span><div><p><b>{n}</b> · {d} <small>(단계마다)</small></p></div></div>',
              {p: iconHTML(id), n: BLESS[id].n, d: BLESS[id].d}
            )
          )
          .join('')
    );
  }
  if (helpTab === 'rule') {
    h += hcard(
      _t('명장의 담금질'),
      _t(
        '<p>갈림길의 <b>대장간(⚒)</b> 길을 고르고 막을 평정하면, 무기 하나를 골라 움직임을 바꾼다. 무기마다 한 번만 담글 수 있고, 담근 무기는 슬롯 오른쪽 위에 글자가 붙는다. 투사체를 쏘는 무기와 장판을 까는 무기는 그에 맞는 담금질이 더 자주 나온다. 합공하면 담금질이 이어진다.</p>'
      ) +
        Object.keys(TEMPER)
          .map(
            k =>
              `<div class="hrow"><span class="ic"><span class="seal" style="width:32px;height:32px;font-size:16px;background:#9a4a10">${TEMPER[k].g}</span></span><div><p><b>${TEMPER[k].n}</b> <small>(${TEMPER[k].k === 'p' ? _t('투사체 무기') : TEMPER[k].k === 'z' ? _t('장판 무기') : _t('모든 무기')})</small> · ${TEMPER[k].d}</p></div></div>`
          )
          .join('')
    );
    h += hcard(
      _t('요정 샛길'),
      _t(
        '<p>막마다 절반 확률로, 40~110초 사이 청록색 요정의 불 문이 열린다(청록 화살표). 1.2초 서 있으면 요정이 거래를 건다. 들어가면 체력 15%를 내고 그 막이 끝날 때까지 <b>짐</b> 하나를 진다. 막을 평정하면 갈림길 보상보다 먼저 <b>요정의 보물</b> 셋 가운데 하나를 고른다. 문은 45초 뒤 꺼진다.</p><p><b>짐</b>: {p}</p>',
        {
          p: Object.values(DKC)
            .map(c => `${c.n}${LANG === 'ko' ? '' : ' '}(${c.d})`)
            .join(' · ')
        }
      ) +
        Object.keys(DKB)
          .map(
            k =>
              `<div class="hrow"><span class="ic"><span class="seal" style="width:32px;height:32px;font-size:16px;background:#2a6a6a">${DKB[k].g}</span></span><div><p><b>${DKB[k].n}</b> · ${DKB[k].d}</p></div></div>`
          )
          .join('')
    );
    h += hcard(
      _t('막 의뢰'),
      _t(
        '<p>막마다 마을에서 의뢰 하나가 들어온다. 오른쪽 위 정보창에 진행이 보이고, 끝내면 곧바로 실링과 <b>브랜디 한 병</b>을 받는다. 브랜디는 퇴마사 클럽 식구에게 건네는 선물이다. 제5막·제10막 보스를 쓰러뜨려도 한 병씩 보내온다.</p><p>{p}</p>',
        {
          p: Object.values(QUESTS)
            .map(q => q.n)
            .join(' · ')
        }
      )
    );
    h += hcard(
      _t('연격'),
      _t(
        '<p>괴물을 2.2초 안에 이어서 잡으면 연격이 쌓인다. 끊기면 0부터 다시 센다. 정보창에 10연격부터 보인다.</p><ul>{p}</ul>',
        {
          p: CB_TIERS.map((v, i) =>
            _t('<li><b>{v}연격</b> · 이동 속도 +{p}% · 깨달음(경험치) +{p2}%</li>', {
              v: v,
              p: (i + 1) * 5,
              p2: (i + 1) * 10
            })
          ).join('')
        }
      )
    );
    h += hcard(
      _t('퇴마사 클럽과 기념품'),
      _t(
        '<p>출정이 끝나면 클럽으로 돌아온다. 식구들은 출정을 거듭할수록, 정이 깊어질수록 새 이야기를 들려준다(이야기 버튼에 ! 표시). 브랜디를 건네면 정이 한 칸(최대 다섯 칸) 깊어지고, 처음 건넬 때 <b>기념품</b>을 준다. 출정 준비나 클럽에서 기념품 하나를 차고 나가며, 선술집에서 바꿀 수 있다.</p>'
      ) +
        Object.keys(NPCS)
          .map(id =>
            _t(
              '<div class="hrow"><span class="ic"><span class="seal" style="width:32px;height:32px;font-size:16px;background:{col}">{g}</span></span><div><p><b>{n}</b> · 기념품 「{n2}」 — {d}{p}</p></div></div>',
              {
                col: NPCS[id].col,
                g: NPCS[id].g,
                n: NPCS[id].n,
                n2: NPCS[id].ks.n,
                d: NPCS[id].ks.d,
                p: NPCS[id].appear ? _t(' <small>(요정 샛길에 한 번 들어간 뒤 나타난다)</small>') : ''
              }
            )
          )
          .join('')
    );
    h += hcard(
      _t('수련장'),
      _t(
        '<p>실링으로 사는 영구 수련. 수련마다 <b>첫째 길</b>과 <b>둘째 길</b>이 있고, 쌓은 단계는 그대로 둔 채 언제든 공짜로 바꿀 수 있다.</p>'
      ) +
        UPG.map(u =>
          _t(
            '<div class="hrow"><span class="ic"><span class="seal" style="width:32px;height:32px;font-size:14px;background:#3a5f9e">▲</span></span><div><p><b>{name}</b> {desc} ↔ <b>{name2}</b> {desc2} <small>(최대 {max}단계)</small></p></div></div>',
            {name: u.name, desc: u.desc, name2: u.b.name, desc2: u.b.desc, max: u.max}
          )
        ).join('') +
        _t(
          '<p><b>개인 수련</b>은 퇴마사마다 따로 쌓고, 그 퇴마사로 출정할 때만 힘을 낸다. 시작 무기를 바꾸는 <b>손에 익은 무기</b>(3단계), 재주 하나를 더하는 <b>몸에 밴 솜씨</b>(3단계), 둘을 모두 마치면 열리는 <b>비전</b>이 있다. 비전을 배우면 출정할 때부터 궁극 오의를 쓴다.</p>'
        )
    );
    h += hcard(
      _t('기록관'),
      _t(
        '<p>출정이 끝날 때마다 퇴마사, 직업, 결과, 버틴 시간, 처치 수, 레벨, 연격, 무기·유물 조합, 주력 무기의 피해 비중을 날짜와 함께 남긴다. </p><ul><li><b>명예록</b>: 가장 빠른 새벽, 최다 처치, 가장 높은 레벨, 가장 오래 버틴 밤, 가장 긴 연격, 가장 큰 피해, 가장 높은 불운 평정, 가장 먼 끝없는 밤, 가장 빠른 원정.</li><li><b>퇴마사별</b>: 출정·새벽 횟수, 가장 좋았던 판의 조합, 분당 피해가 가장 큰 무기·기술 셋.</li><li><b>출정 일지</b>: 최근 50번의 출정.</li></ul>'
      )
    );
    h += hcard(
      _t('퇴마 원정'),
      _t(
        '<p>출정 준비에서 「퇴마 원정」을 고르면 보스만 열 번 연달아 상대한다. 막마다 보스 셋이 하·중·상 등급으로 제시되고, 하나를 골라 싸운다. 시작할 때 레벨업 세 번을 받는다.</p>'
      ) +
        GRADES.map(g =>
          _t(
            '<div class="hrow"><span class="ic"><span class="seal" style="width:32px;height:32px;font-size:16px;background:{col}">{n}</span></span><div><p><b>{n2}급</b> · 체력 ×{hp}{p}{p2} · 넋의 선물 {gifts}개</p></div></div>',
            {
              col: g.col,
              n: g.n,
              n2: g.n,
              hp: g.hp,
              p: g.borrow ? _t(' · 다른 보스 기술 {borrow}개를 빌려 씀', {borrow: g.borrow}) : '',
              p2: g.ult ? _t(' · 필살기 한 번 더') : '',
              gifts: g.gifts
            }
          )
        ).join('') +
        _t('<p><b>넋의 선물</b>: {p} 가운데 셋이 나오고 하나를 고른다.</p>', {
          p: Object.values(GIFTS)
            .map(x => x.n)
            .join(' · ')
        })
    );
    h += hcard(
      _t('불운 변종'),
      _t(
        '<p>불운 단계마다 변종 괴물이 나올 확률이 3%씩 오른다(어려움 +5%, 끝없는 밤 바퀴마다 +5%, 최대 45%). 변종은 발밑에 색 고리가 돈다.</p>'
      ) +
        Object.keys(VARIANTS)
          .map(
            k =>
              `<div class="hrow"><span class="ic"><span class="seal" style="width:32px;height:32px;font-size:15px;background:#2a2228;color:${VARIANTS[k].col}">${VARIANTS[k].n[0]}</span></span><div><p><b>${VARIANTS[k].n}</b> · ${VARIANTS[k].d}</p></div></div>`
          )
          .join('')
    );
    h += hcard(
      _t('괴이 조사'),
      _t(
        '<p>막마다 한 번, 무대의 물건 하나가 이상하게 군다(거꾸로 서거나, 피눈물을 흘리거나, 혼자 돈다). 보라색 화살표를 따라가 곁에 2.5초 머물면 조사해 실링·성좌의 부름·깨달음·인장 가운데 하나를 받는다. 조사한 괴이는 퇴마 수첩의 「괴이록」에 남고, 2·5·8·12종을 모으면 퇴마사마다 이야기 조각이 열린다.</p>'
      )
    );
    h += hcard(
      _t('끝없는 밤'),
      _t(
        '<p>제10막을 평정하면 출정을 마치거나 <b>끝없는 밤</b>으로 이어 갈 수 있다. 이어 가면 제1막부터 다시 돌며, 바퀴마다 괴물 체력 ×1.9·받는 피해 ×1.3·실링 +25%가 겹쳐 쌓인다. 쓰러져도 평정은 이미 인정되고, 바퀴마다 150실링이 더해진다. 결과 화면과 퇴마 수첩에 가장 멀리 간 바퀴가 남는다.</p><p>바퀴를 시작할 때마다 <b>밤의 규칙</b> 셋 가운데 하나를 고른다. 고른 규칙은 다음 바퀴에도 쌓인다.</p>'
      ) + ul(Object.values(NIGHT).map(N => `<b>${N.n}</b> — ${N.d}`))
    );
    h += hcard(
      _t('스치기'),
      _t(
        '<p>괴물 탄을 맞지 않고 아슬아슬하게 스쳐 지나가면 「스침」이 뜬다. 스칠 때마다 성좌의 부름 게이지가 1.2 차고, 2초 동안 모든 무기의 재사용 대기가 15% 짧아진다. 탄막 사이를 누비며 다닐수록 강해진다.</p>'
      )
    );
    h += hcard(
      _t('갈림길'),
      _t(
        '<p>선술집을 나서면 다음 막으로 가는 길 셋이 나온다. 길마다 끝에 기다리는 보상이 미리 보이고, 보상은 그 막을 평정한 뒤 보물 상자보다 먼저 받는다. <b>험로</b>는 괴물 체력 +30%·수 +15%지만 보상이 두 배다. 마지막 막으로 가는 길에는 갈림길이 없다.</p>'
      ) +
        Object.keys(PATHS)
          .map(
            id =>
              `<div class="hrow"><span class="ic"><span class="seal" style="width:32px;height:32px;font-size:16px;background:#2f6b5a">${PATHS[id].g}</span></span><div><p><b>${PATHS[id].n}</b> — ${PATHS[id].d}</p></div></div>`
          )
          .join('')
    );
    h += hcard(
      _t('하늘 별자리의 강림'),
      _t(
        '<p>바람의 실프·물의 운디네·구름의 님부스 가운데 하나가 막마다 한 번, 30~95초 사이 아무 때나 내려온다. 실프는 회오리에서, 운디네는 바닥에 고인 물에서, 님부스는 비구름에서 모습을 드러낸다. 셋 가운데 한 가지 가호를 무작위로 내리며 {SKY_T}초 동안 이어진다. 남은 시간은 오른쪽 위 정보창에 나온다.</p>',
        {SKY_T: SKY_T}
      ) +
        Object.keys(SKY)
          .map(
            k =>
              `<div class="hrow"><span class="ic"><span class="seal" style="width:32px;height:32px;font-size:16px;background:#2a2228;color:${SKY[k].col}">${SKY[k].n[0]}</span></span><div><p><b>${SKY[k].n}</b> · ${SKY[k].t}</p><p>${SKY[k].fx.map(f => `<b>${f.n}</b> ${f.d}`).join(' / ')}</p></div></div>`
          )
          .join('')
    );
    h += hcard(
      _t('난이도'),
      Object.keys(DIFFS)
        .map(
          k =>
            `<div class="hrow"><span class="ic"><span class="seal" style="width:32px;height:32px;font-size:16px;background:${k === 'easy' ? '#2f6b5a' : k === 'hard' ? '#7a2018' : '#3a5f9e'}">${DIFFS[k].n[0]}</span></span><div><p><b>${DIFFS[k].n}</b> · ${DIFFS[k].d}</p></div></div>`
        )
        .join('') + _t('<p>모든 난이도에서 막 보스는 중간 보스를 토벌한 뒤에 나타난다.</p>') +
        _t('<p>어려움에서는 중간 보스도 필살기를 쓰고, 엘리트를 거느리고 나온다. 제4막부터 더해지는 것은 원정과 끝없는 밤, 곁가지 막에는 없다.</p>')
    );
    h += hcard(
      _t('타로 카드'),
      _t('<p>출정 준비 화면에서 세 장까지 고른다. 고른 패의 효과가 모두 함께 이번 출정의 규칙을 바꾼다.</p>') +
        Object.keys(CARDS)
          .map(id => {
            const ok = unlocked('card:' + id),
              lt = lockText('card:' + id);
            return `<div class="hrow"><span class="ic"><span class="seal" style="width:32px;height:32px;font-size:15px;background:#2a2228">${CARDS[id].n[0]}</span></span><div><p><b>${CARDS[id].n}</b>${ok ? '' : _t(' <span class="tag">잠김</span>')} · ${CARDS[id].d}</p>${!ok && lt ? `<p><small>${lt}</small></p>` : ''}</div></div>`;
          })
          .join('')
    );
    h += hcard(
      _t('불운 단계'),
      _t(
        '<p>제10막을 완주하면 다음 단계가 열린다. 단계는 앞 단계의 효과를 모두 안고 간다. 단계마다 출정 뒤 실링 +15%.</p><ol>{p}</ol>',
        {
          p: CURSES.slice(1)
            .map(c => `<li>${c}</li>`)
            .join('')
        }
      )
    );
  }
  if (helpTab === 'foe') {
    const cat = {n: _t('일반'), e: _t('엘리트'), m: _t('중간 보스'), b: _t('막 보스')};
    h += hcard(
      _t('읽는 법'),
      ul([
        _t(
          '괴물 이름과 유래는 저작권이 끝난 19세기 문학과 유럽 민담을 따랐고(괴물 도감에 출처 표기) 일부는 게임에서 지었다. 게임 속 행동은 놀이에 맞게 지어냈다.'
        ),
        _t('중간 보스와 막 보스는 아래 기술을 섞어 쓴다.'),
        _t(
          '난이도가 오르면 엘리트와 보스마다 기술이 는다. 보통에서는 하나, 어려움에서는 둘이다. 보스는 그 기술로 싸움을 열고, 변신한 뒤에는 한 박자 더 이어 간다. 피하는 법은 퇴마 수첩의 괴물 도감에 있다.'
        ),
        _t(
          '막 보스는 체력 {a}%와 {b}%에서 모습과 기술이 바뀐다. 필살기는 단계마다 한 번, 체력 85%·60%·25%에서 쓴다. 중간 보스는 50%에서 한 번 바뀐다. 변신할 때는 1.5초 동안 서로 멈추고 화면의 탄이 사라진다.',
          {
            a: Math.round(PHASE_AT[0] * 100),
            b: Math.round(PHASE_AT[1] * 100)
          }
        ),
        _t(
          '보스 체력은 그때까지 내가 보여 준 화력(최근 20초 동안 준 피해)에 맞춰 정해진다. 너무 빨리 녹지 않도록, 막 보스는 1초에 최대 체력의 6%(2단계 4%, 3단계 3%), 중간 보스는 10%(변신 뒤 6%)까지만 피해를 받는다.'
        ),
        _t('자세한 설명과 처치 수는 퇴마 수첩의 괴물 도감에서 본다.')
      ])
    );
    STAGES.forEach(s => {
      const D = BOSS[s.mid],
        B = BOSS[s.boss];
      const nm = id => (meta.seen[id] ? EN[id].n : '???');
      const sk = d => d.skills.map(k => BSK[k].label).join(', ');
      const nmAct = (q, i) =>
        [q.elite, q.elite2, q.mid, q.boss].map(id => `${nm(id)} ${qt(NEWM[id][i].n)}`).join(' · ');
      h += hcard(
        actT(s),
        _t(
          '<p><b>일반</b> {p} · <b>엘리트</b> {p2}</p><p><b>중간 보스</b> {p3} · {p4}<br><b>변신</b> {p8} · {p9} · <b>필살기</b> {p10}</p><p><b>막 보스</b> {p5} · {p6} · <b>필살기</b> {p7}</p>',
          {
            p: s.early.concat(s.late).map(nm).join(', '),
            p2: nm(s.elite) + (s.elite2 ? ' · ' + nm(s.elite2) : ''),
            p3: nm(s.mid),
            p4: sk(D),
            p5: nm(s.boss),
            p6: sk(B),
            p7: B.ults.map(u => u.n).join(', '),
            p8: meta.seen[s.mid] ? D.p2.n : '???',
            p9: D.p2.add.map(k => BSK[k].label).join(', '),
            p10: D.p2.ults[0].n
          }
        ) +
          [B.p2, B.p3]
            .map((q, i) =>
              _t('<p><b>{n}단계</b> {who} · {sk} · <b>필살기</b> {u}</p>', {
                n: i + 2,
                who: meta.seen[s.boss] ? q.n : '???',
                sk: q.add.map(k => BSK[k].label).join(', '),
                u: q.ults[0].n
              })
            )
            .join('') +
          _t('<p><b>보통부터 더해지는 기술</b> {a}<br><b>어려움에서 하나 더</b> {b}</p>', {
            a: nmAct(s, 0),
            b: nmAct(s, 1)
          })
      );
    });
    h += _t('<p class="credit">아직 만나지 못한 괴물은 ???로 표시된다.</p>');
  }
  $('#helpBody').innerHTML = h;
}
{
  const _u = castUlt;
  castUlt = function () {
    const f0 = G.fx.length,
      m0 = G.movers.length;
    _u();
    tagNew(f0, m0, 'ult');
  };
  const _c = castCall;
  castCall = function () {
    if (!G) return;
    const f0 = G.fx.length,
      m0 = G.movers.length;
    _c();
    tagNew(f0, m0, 'call');
  };
}
function begin() {
  if (!selChar) return;
  if (meta.migNote) {
    meta.migNote = false;
    saveMeta();
  }
  initAudio();
  if (prep.mode === 'tale') {
    const c = taleCards().find(c => c.id === prep.tale);
    if (c && c.state !== 'lock') taleStart(prep.tale);
    return;
  }
  newGame(selChar, prep.cards.concat(prep.hyung || []), prep.curse, prep.diff, prep.mode || 'normal');
}
function goHome() {
  G = null;
  $('#hud').hidden = true;
  $('#hudbtns').hidden = true;
  renderTitle();
  show('title');
}

$('#startBtn').onclick = openPrep;
$('#goBtn').onclick = begin;
$('#prepBack').onclick = () => {
  renderTitle();
  show('title');
};
$('#paeNone').onclick = () => {
  prepCardClear();
  renderPrep();
};
$('#hyungNone').onclick = () => {
  prep.hyung = [];
  renderPrep();
};
$('#paeRand').onclick = () => {
  prepCardRand();
  renderPrep();
  sfx('w_shuffle');
};
$('#codexBtn').onclick = () => openCodex('title');
$('#helpBtn').onclick = () => openHelp('title');
$('#pauseHelp').onclick = () => openHelp('pause');
$('#helpBack').onclick = () => {
  if (helpFrom === 'pause') show('pause');
  else {
    renderTitle();
    show('title');
  }
};
$('#codexBack').onclick = () => {
  if (codexFrom === 'over' && G) show('over');
  else if (codexFrom === 'hub') openHub();
  else {
    renderTitle();
    show('title');
  }
};
$('#tabTask').onclick = () => {
  codexTab = 'task';
  renderCodex();
};
$('#tabTale').onclick = () => {
  codexTab = 'tale';
  renderCodex();
};
$('#tabAnom').onclick = () => {
  codexTab = 'anom';
  renderCodex();
};
$('#tabDogam').onclick = () => {
  codexTab = 'dogam';
  renderCodex();
};
$('#shopBtn').onclick = () => {
  psSel = selChar || 'professor'; // 개인 수련은 시작 화면에서 고른 퇴마사부터
  renderShop();
  show('shop');
};
$('#tabShopC').onclick = () => {
  shopTab = 'c';
  renderShop();
};
$('#tabShopP').onclick = () => {
  shopTab = 'p';
  renderShop();
};
$('#shopBack').onclick = () => {
  renderTitle();
  show('title');
};
$('#setBtn').onclick = () => openSettings('title');
$('#pauseSet').onclick = () => openSettings('pause');
$('#setBack').onclick = () => {
  if (prevScreen === 'pause') show('pause');
  else {
    renderTitle();
    show('title');
  }
};
$('#sceneNext').onclick = () => sceneNext();
$('#chestOk').onclick = () => {
  const cb = chestCb;
  chestCb = null;
  show(null);
  if (cb) cb();
};
$('#tavGo').onclick = () => hidGate(openPath); // v0.42 곁가지 막의 문이 있으면 먼저
$('#resumeBtn').onclick = () => show(null);
$('#quitBtn').onclick = () => {
  if (!quitAt) return quitAsk(true);
  if (performance.now() - quitAt < PREP_ARM) return; // 톡톡 두 번 누른 손은 한 번으로 친다
  show(null);
  endGame(G.mode === 'normal' && G.stage === ACT1_END && G.bossDone); // v0.84 백작이 쓰러진 뒤(무너지는 성 안에서도)에는 그만두어도 이긴 출정이다
};
$('#againBtn').onclick = () => {
  if (G.mode === 'tale') {
    taleStart(G.tale.id);
    return;
  }
  newGame(G.cid, G.cards.concat(G.hyung || []), G.curse, G.diff, G.mode);
};
$('#homeBtn').onclick = () => {
  $('#toast').innerHTML = '';
  G = null;
  $('#hud').hidden = true;
  $('#hudbtns').hidden = true;
  openHub();
};
$('#hubBtn').onclick = openHub;
$('#hubGo').onclick = () => {
  renderTitle();
  show('title');
};
$('#hubArch').onclick = () => openArch('hub');
$('#hubNpcs').onclick = e => {
  const b = e.target.closest('[data-k]');
  if (b) hubPick(b.dataset.k);
};
$('#archBtn').onclick = () => openArch('title');
$('#archBack').onclick = () => {
  if (archFrom === 'hub') openHub();
  else {
    renderTitle();
    show('title');
  }
};
$('#tabRec').onclick = () => {
  archTab = 'rec';
  renderArch();
};
$('#tabCls').onclick = () => {
  archTab = 'cls';
  renderArch();
};
$('#tabLog').onclick = () => {
  archTab = 'log';
  renderArch();
};
$('#archBody').onclick = e => {
  const b = e.target.closest('[data-k]');
  if (b) archPick(+b.dataset.k);
};
$('#pauseBtn').onclick = openPause;
$('#statBtn').onclick = e => {
  e.stopPropagation();
  sfxTap(e);
  openStatus();
};
$('#pauseStat').onclick = openStatus;
$('#statClose').onclick = closeStatus;
$('#tabStW').onclick = () => {
  stTab = 'w';
  renderStatus();
};
$('#tabStP').onclick = () => {
  stTab = 'p';
  renderStatus();
};
$('#tabStS').onclick = () => {
  stTab = 's';
  renderStatus();
};
$('#tabStA').onclick = () => {
  stTab = 'a'; // v22.2 견습
  renderStatus();
};
$('#stBody').onclick = e => {
  const b = e.target.closest('[data-k]');
  if (b) stPick(b.dataset.k);
};
$('#callBtn').onclick = e => {
  e.stopPropagation();
  castCall();
  sfxTap(e); // v0.61 부름이 나가면 부름의 소리만, 아직 덜 찼으면 톡
};
$('#muteBtn').onclick = () => {
  muted = !muted;
  $('#muteBtn').textContent = muted ? _t('소리 끔') : _t('소리');
};
$('#rrBtn').onclick = reroll;
$('#skBtn').onclick = skipLevel;
$('#bnBtn').onclick = () => {
  if (G.bn > 0) {
    banMode = !banMode;
    renderLevel();
  }
};
bindSettings();
/* 홈 화면 앱: 오프라인 캐시 (https 배포에서만) */
if (
  'serviceWorker' in navigator &&
  (location.protocol === 'https:' || location.hostname === 'localhost' || location.hostname === '127.0.0.1')
) {
  addEventListener('load', () => {
    navigator.serviceWorker.register('sw.js').catch(() => {});
  });
}
/* v19.8 저장 코드: 복사는 지금 진행을 글상자에 채워 클립보드로(안 되면 글상자를 골라 둠), 불러오기는 글상자의 코드를 확인한 뒤 다시 시작 */
$('#saveCodeCopy').onclick = () => {
  const a = $('#saveCodeText'),
    n = $('#saveCodeN');
  a.value = saveCode();
  copyText(
    a,
    a.value,
    () => l10nSay(n, () => _t('복사했습니다. 메모 앱 같은 곳에 붙여 두세요')),
    () => l10nSay(n, () => _t('글상자를 길게 눌러 복사하세요'))
  );
};
/* v20.7 불러오기 흐름 하나(저장 코드 글상자·저장 파일이 함께 씀): 'bad' 맞지 않음 · 'cancel' 아니요 · 'ok' 바꿈(부른 쪽이 다시 시작) · 'fail' */
function saveLoadFlow(code) {
  const s = saveDecode(code);
  // 다른 게임(조선판)의 저장 코드는 머리글이 다르다: 풀지 않고 따로 알린다
  if (!s && /^[A-Z]{2,4}\d:/.test(String(code || '').trim()) && !String(code).trim().startsWith(SAVE_CODE_HEAD))
    return 'foreign';
  if (!s) return 'bad';
  if (
    !confirm(
      _t(
        '이 코드의 진행({coins}실링)으로 바꾸고 다시 시작합니다. 지금 진행은 설정 → 「저장」의 「불러오기 전으로」로 되돌릴 수 있습니다. 바꿀까요?',
        {
          coins: Math.floor(+s.coins || 0)
        }
      )
    )
  )
    return 'cancel';
  return saveImport(code) ? 'ok' : 'fail';
}
$('#saveCodeLoad').onclick = () => {
  const n = $('#saveCodeN'),
    r = saveLoadFlow($('#saveCodeText').value);
  if (r === 'ok') location.reload();
  else if (r === 'bad') l10nSay(n, () => _t('저장 코드가 맞지 않습니다 (DEX1: 로 시작하는 글 전체를 붙여넣으세요)'));
  else if (r === 'foreign') l10nSay(n, () => _t('이 게임의 저장 코드가 아닙니다'));
  else if (r === 'fail') l10nSay(n, () => _t('불러오지 못했습니다'));
};
/* v20.7 저장 파일 내보내기·가져오기 */
$('#saveFileOut').onclick = () => {
  const n = $('#saveFileN'),
    name = saveFileName();
  try {
    const url = URL.createObjectURL(new Blob([saveFileText()], {type: 'text/plain'})),
      a = document.createElement('a');
    a.href = url;
    a.download = name;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 4000);
    l10nSay(n, () => _t('내보냈습니다: {name} · 다른 기기에서는 「저장 가져오기」로 이 파일을 고르세요', {name}));
  } catch (e) {
    l10nSay(n, () => _t('파일로 내보내지 못했습니다. 아래 「저장 코드」를 쓰세요'));
  }
};
$('#saveFileIn').onclick = () => {
  const p = $('#saveFilePick');
  p.value = '';
  p.click();
};
$('#saveFilePick').onchange = e => {
  const f = e.target.files && e.target.files[0],
    n = $('#saveFileN'),
    notOurs = () => l10nSay(n, () => _t('어둠 퇴마록 저장 파일이 아닙니다'));
  if (!f) return;
  const go = t => {
    const r = saveLoadFlow(saveFileCode(t) || '');
    if (r === 'ok') location.reload();
    else if (r === 'bad') notOurs();
    else if (r === 'fail') l10nSay(n, () => _t('불러오지 못했습니다'));
  };
  if (f.size > 2e6) return notOurs();
  const rd = new FileReader();
  rd.onload = () => go(String(rd.result || ''));
  rd.onerror = () => l10nSay(n, () => _t('파일을 읽지 못했습니다'));
  rd.readAsText(f);
};
/* v20.7 오프라인 표시 · 홈 화면에 추가 */
let swReady = false,
  installEv = null;
if ('serviceWorker' in navigator && navigator.serviceWorker.ready)
  navigator.serviceWorker.ready.then(
    () => {
      swReady = true;
      homeUI();
    },
    () => {}
  );
addEventListener('beforeinstallprompt', e => {
  e.preventDefault();
  installEv = e;
  homeUI();
});
addEventListener('appinstalled', () => {
  installEv = null;
  homeUI();
});
function homeUI() {
  try {
    homeUIDraw();
  } catch (e) {} // 안내 줄이 설정 화면을 막지 않게
}
function homeUIDraw() {
  const L = typeof location !== 'undefined' ? location : {},
    st = offlineState({proto: L.protocol, host: L.hostname, sw: 'serviceWorker' in navigator, ready: swReady}),
    o = $('#offlineN');
  o.textContent =
    st === 'ready'
      ? _t('✓ 오프라인 준비 완료 · 인터넷 없이도 열립니다')
      : st === 'wait'
        ? _t('오프라인 준비 중… (한 번 연 뒤 잠시 기다리면 됩니다)')
        : _t('이 주소에서는 오프라인을 쓸 수 없습니다 (플레이 사이트 주소로 열면 됩니다)');
  o.className = st === 'ready' ? 'ok' : '';
  const k = homeKind({
      ua: navigator.userAgent || '',
      standalone: !!((window.matchMedia && matchMedia('(display-mode: standalone)').matches) || navigator.standalone),
      prompt: !!installEv,
      touch: navigator.maxTouchPoints || 0
    }),
    T = {
      app: _t('홈 화면 앱으로 실행 중입니다. 진행은 이 앱 안에 저장됩니다.'),
      'ios-safari': _t('아이폰·아이패드 사파리에서는 홈 화면에 추가해 두면 앱처럼 열리고 기록도 더 안전합니다.'),
      'ios-other': _t(
        '아이폰·아이패드에서는 사파리에서만 홈 화면에 추가할 수 있습니다. 이 주소를 사파리로 열어 주세요.'
      ),
      prompt: _t('홈 화면(또는 바탕 화면)에 추가하면 앱처럼 한 화면으로 열리고, 인터넷 없이도 할 수 있습니다.'),
      manual: _t('브라우저 메뉴(⋮)에서 「홈 화면에 추가」 또는 「앱 설치」를 고르면 앱처럼 열립니다.')
    };
  $('#a2hsN').textContent = T[k];
  const b = $('#a2hsBtn');
  b.hidden = k === 'app' || k === 'manual' || k === 'ios-other';
  b.textContent = k === 'prompt' ? _t('추가하기') : _t('방법 보기');
  b.dataset.k = k;
  if (k !== 'ios-safari') $('#a2hsSteps').hidden = true;
  $('#a2hsKeep').hidden = k !== 'app' && k !== 'ios-safari'; // v0.57 아이콘이 저절로 바뀌지 않는 아이폰과, 앱으로 연 사람에게만
}
$('#a2hsBtn').onclick = () => {
  const b = $('#a2hsBtn');
  if (b.dataset.k === 'prompt' && installEv) {
    const ev = installEv;
    installEv = null;
    ev.prompt();
    (ev.userChoice || Promise.resolve()).then(homeUI, homeUI);
  } else $('#a2hsSteps').hidden = !$('#a2hsSteps').hidden;
};
/* v20.4 저장 코드를 불러오기 전 진행으로 되돌리기: 되돌릴 진행이 있을 때만 단추를 보임 */
function saveUndoShow() {
  let has = false;
  try {
    has = !!saveParse(localStorage.getItem(SAVE_UNDO) || 'null');
  } catch (e) {}
  $('#saveCodeUndo').hidden = !has;
  if (has) $('details.savecode').open = true; // v20.7 파일로 가져온 뒤에도 「불러오기 전으로」가 보이게
}
$('#saveCodeUndo').onclick = () => {
  if (!confirm(_t('저장 코드를 불러오기 전의 진행으로 되돌리고 다시 시작합니다. 되돌릴까요?'))) return;
  if (saveImportUndo()) location.reload();
  else l10nSay($('#saveCodeN'), () => _t('되돌릴 진행이 없습니다'));
};
$('#resetBtn').onclick = () => {
  if (
    !confirm(
      _t('실링·과업·해금·클럽·기록관을 모두 지우고 처음(교수만)부터 다시 시작합니다. 되돌릴 수 없습니다. 지울까요?')
    )
  )
    return;
  try {
    localStorage.removeItem(SAVE_KEY);
    sessionStorage.setItem(LANG_ONCE, LANG); // 언어는 그대로
  } catch (e) {}
  location.reload();
};

addEventListener('keydown', e => {
  if (e.target && e.target.className === 'codein') return; // v0.32 코드를 치는 동안은 게임 글쇠로 읽지 않음
  keys[e.code] = true;
  if (modal && PICK_SCREENS.has(modal) && (e.repeat || !armed())) {
    if (e.code.startsWith('Arrow') || e.code === 'Space' || e.code === 'Enter') e.preventDefault();
    return;
  }
  // v0.82 Tab은 싸우는 중과 상태창에서만 상태창을 여닫는다. 다른 창(멈춤 창도)에서는 단추를 옮겨 다닌다(winTab).
  // 쓰러지고 결과 창이 뜨기 전에도 붙든다: 넘기면 초점이 주소 칸으로 나가 그 뒤의 글쇠가 게임에 닿지 않는다
  const tab = e.code === 'Tab' && (!modal || modal === 'status');
  if (e.code === 'KeyC' || tab) {
    if (tab) e.preventDefault();
    if (e.repeat) return; // 누르고 있으면 여닫기를 되풀이하던 것
    if (modal === 'status') closeStatus();
    else if (G && !G.over && (!modal || modal === 'pause')) openStatus();
    return;
  }
  if (e.code === 'Escape' || e.code === 'KeyP') {
    if (modal === 'status') {
      closeStatus();
      return;
    }
    if (modal === 'pause') show(null);
    else if (!modal) openPause();
  }
  const n = parseInt(e.key, 10);
  if (modal === 'levelup') {
    if (n >= 1 && n <= curOpts.length) pickOpt(n - 1);
    else if (e.code === 'KeyR') reroll();
    else if (e.code === 'KeyX') skipLevel();
    else if (e.code === 'KeyB') $('#bnBtn').click();
  } else if (modal === 'adv' && n >= 1 && n <= advPick.length) advPick[n - 1]();
  else if (modal === 'bless' && n >= 1 && n <= blessPick.length) blessPick[n - 1]();
  else if (modal === 'petpick' && n >= 1 && n <= petPick.length) petPick[n - 1]();
  else if (modal === 'pick' && n >= 1 && n <= pickFns.length) pickFns[n - 1]();
  if (!modal && e.code === 'Space' && !e.repeat) castCall();
  if (modal === 'chest' && (e.code === 'Enter' || e.code === 'Space')) {
    e.preventDefault();
    $('#chestOk').click();
  }
  if (modal === 'scene' && (e.code === 'Enter' || e.code === 'Space' || n === 1)) {
    e.preventDefault();
    sceneNext();
  }
  if (modal) winKey(e); // v0.82
  else if (e.code.startsWith('Arrow') || e.code === 'Space') e.preventDefault();
});
addEventListener('keyup', e => {
  keys[e.code] = false;
});
addEventListener('blur', () => {
  for (const k in keys) keys[k] = false;
  if (G && !G.over && !modal) openPause();
});
/* v18.6.3 이동 손가락이 「눌린 채」 남지 않게: 손을 뗀 알림을 놓치면(휴대폰 제어 센터·알림·창 전환 등) 예전에는 이동이 끝없이 남고 새 터치도 막혔다.
   ① 새로 누를 때 남은 이동의 손가락이 이미 화면에 없으면(붙잡기 풀림 · 켜진 손가락 목록에 없음) 버리고 새 손가락이 맡는다
   ② 화면의 손가락이 하나도 없다는 터치 알림(touches 0)이 오면 이동을 푼다 ③ 창이 초점을 잃거나 가려지면 푼다 ④ 어느 요소에서 떼든 같은 손가락이면 푼다 */
const PTR = new Set();
addEventListener('pointerdown', e => PTR.add(e.pointerId), true);
const ptrEnd = e => {
  PTR.delete(e.pointerId);
  if (joy && joy.id === e.pointerId) {
    try {
      cvs.releasePointerCapture(e.pointerId);
    } catch (_) {}
    joy = null;
  }
};
addEventListener('pointerup', ptrEnd, true);
addEventListener('pointercancel', ptrEnd, true);
const dropJoy = () => {
  if (joy) {
    try {
      cvs.releasePointerCapture(joy.id);
    } catch (_) {}
    joy = null;
  }
  PTR.clear();
};
addEventListener(
  'touchend',
  e => {
    if (!e.touches || e.touches.length === 0) dropJoy();
  },
  true
);
addEventListener(
  'touchcancel',
  e => {
    if (!e.touches || e.touches.length === 0) dropJoy();
  },
  true
);
addEventListener('blur', dropJoy);
addEventListener('pagehide', dropJoy);
document.addEventListener('visibilitychange', () => {
  if (document.visibilityState === 'hidden') dropJoy();
});
const joyStale = () => {
  if (!joy) return false;
  let cap = true;
  try {
    cap = cvs.hasPointerCapture(joy.id);
  } catch (_) {}
  return !cap || !PTR.has(joy.id);
};
cvs.addEventListener('pointerdown', e => {
  if (joy && joy.id !== e.pointerId && joyStale()) (dropJoy(), PTR.add(e.pointerId));
  if (modal || joy) return;
  initAudio();
  joy = {id: e.pointerId, ox: e.clientX, oy: e.clientY, x: e.clientX, y: e.clientY, active: true};
  try {
    cvs.setPointerCapture(e.pointerId);
  } catch (_) {}
});
cvs.addEventListener('pointermove', e => {
  if (joy && joy.id === e.pointerId) {
    joy.x = e.clientX;
    joy.y = e.clientY;
  }
});
const endJoy = e => {
  if (joy && joy.id === e.pointerId) {
    try {
      cvs.releasePointerCapture(e.pointerId);
    } catch (_) {}
    joy = null;
  }
};
cvs.addEventListener('pointerup', endJoy);
cvs.addEventListener('pointercancel', endJoy);
cvs.addEventListener('lostpointercapture', endJoy); // 붙잡기를 잃어도 이동 손가락이 남아 다음 터치를 막지 않게
