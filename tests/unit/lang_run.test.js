// v0.82 판 도중에 언어를 바꾸면 위쪽의 퇴마사 이름 · 무기 칸의 풍선 글 · 정령의 가호가 바로 바뀐다(두 방향).
// (고치기 전: 가호의 이름은 받은 순간의 말로 적어 두어 어느 쪽으로 바꿔도 남았고, 영어로 시작한 판은 퇴마사 이름과 무기 이름도 영어로 남았다)
{
  const fails = [], ok = (c, m) => { if (!c) fails.push(m); }, l0 = LANG, HAN = /[가-힣]/;
  const bare = s => String(s).replace(/data:[^"')]*/g, '').replace(/style="[^"]*"/g, '').replace(/<\/?\w+|class="[^"]*"|title=|alt=|loading="[^"]*"/g, ' ');
  const left = (s, l) => (l === 'en' ? bare(s).match(/[가-힣]+/g) : bare(s).match(/[A-Za-z]{4,}/g)) || [];
  meta.set.story = false; damagePlayer = () => {};
  for (const [a, b] of [['ko', 'en'], ['en', 'ko']]) for (const cid of Object.keys(CHARS)) for (const god of Object.keys(SKY)) {
    setLang(a, false); newGame(cid, null, 0, 'normal', 'normal', 5); G.queue.length = 0; show(null); refreshSlots();
    const f = SKY[god].fx[1]; skyArrive(); G.sky.k = god; G.sky.fx = f.id; if ('n' in G.sky) G.sky.n = f.n; G.sky.t = 20; hud();
    ok(!left($('#clsName').textContent, a).length && $('#stats').innerHTML.includes(f.n), `${cid} ${a}: 바꾸기 전`);
    openPause(); openSettings('pause'); switchLang(b); const tag = `${cid} ${god} ${a} → ${b}`;
    ok($('#clsName').textContent === className() && !left($('#clsName').textContent, b).length, `${tag}: 퇴마사 이름 「${$('#clsName').textContent}」`);
    ok(!left($('#slots').innerHTML, b).length, `${tag}: 무기 칸의 풍선 글 ${left($('#slots').innerHTML, b)}`);
    ok($('#stats').innerHTML.includes(SKY[god].fx[1].n) && !left($('#stats').innerHTML, b).length, `${tag}: 위쪽의 가호 이름 ${left($('#stats').innerHTML, b)}`);
    const it = stItems('etc').concat(stItems('b'), stItems('w'), stItems('p')).find(x => x && x.k === 'sky'); ok(it && [it.n, it.d, it.s].join(' ').includes(SKY[god].fx[1].n) && !left([it.n, it.d, it.s].join(' '), b).length, `${tag}: 상태창의 가호 ${it ? left([it.n, it.d, it.s].join(' '), b) + ' (기대 ' + SKY[god].fx[1].n + ')' : '찾지 못함'}`);
  }
  // 말풍선: 떠 있던 말은 거두고, 조력자의 남은 두 마디는 지금 언어로 한다. 판에 글로 적어 둔 것이 남아 있는지는 판 전체를 훑어 본다
  const tables = () => { const S = new Set(), st = [...Object.values(L10N_TABLES()), EN, BOSS, STAGES, WD, PD, CHARS, BLESS, SKY, TASKS, EVT, HID, NPCS, PETS, CARDS, DUO, ULT, TALES, NEWM, HELPERS, BSK, FUSE, GUIDE]; while (st.length) { const x = st.pop(); if (!x || typeof x !== 'object' || S.has(x)) continue; S.add(x); for (const k in x) st.push(x[k]); } return S; };
  const korean = () => { const S = tables(), o = []; const go = (x, p, d) => { if (x == null || d > 9) return; if (typeof x === 'string') { if (HAN.test(x)) o.push(p + ' 「' + x.slice(0, 24) + '」'); return; } if (typeof x !== 'object' || S.has(x)) return; S.add(x); if (x instanceof Map || x instanceof Set) { for (const v of x.values()) go(v, p + '<>', d + 1); return; } for (const k in x) if (k !== 'guideLog') go(x[k], p + '.' + k, d + 1); }; go(G, 'G', 0); return o; }; // guideLog는 시험만 읽는다
  const run = (cid = 'professor') => { newGame(cid, null, 0, 'normal', 'normal', 5); G.queue.length = 0; show(null); }, go = n => { for (let i = 0; i < n; i++) { update(1 / 60); if (modal) { G.queue.length = 0; show(null); } } };
  const said = {'막 보스의 말': () => { run(); spawnBoss('dokchief', false); return G.bossSay; }, '안내인의 말': () => { run(); G.anom = {id: ANOM[0].id, x: G.P.x + 30, y: G.P.y, prog: 0, need: 5}; guideSay('anom', G.anom, 'near'); return G.anom.say; },
    '무도회 손님의 말': () => { run(); hidStart('ball', () => {}); const c = G.hid.C[0]; c.say = HID_SAY[0]; return c.say; }, '비이의 말': () => { run(); hidStart('chalk', () => {}); go(10); G.hid.say = {txt: _t('저기 있다!'), t: G.time + 1.4}; return G.hid.say; }};
  for (const k of Object.keys(EVT)) if (EVT[k].say) said['사건 ' + k] = () => { run(EVT[k].cls); evStart(k); evSay(); return G.ev.say; };
  ok(Object.keys(said).length >= 8, '살펴본 말 ' + Object.keys(said).length);
  for (const n in said) { setLang('ko', false); ok(said[n](), n + ': 시험의 앞뒤가 맞지 않음'); switchLang('en'); ok(!korean().length, `${n}: 영어로 바꿔도 판에 남은 글 ${korean().slice(0, 3)}`); }
  for (const [a, b] of [['ko', 'en'], ['en', 'ko']]) for (const who of Object.keys(HELPERS)) {
    setLang(a, false); run(); summonJW('50', who); go(120); const s0 = G.helper.say; ok(s0 && HELPERS[who].say.includes(s0), `조력자 ${who}(${a})의 첫마디 「${s0}」`); switchLang(b); go(1);
    const s1 = G.helper.say; ok(s1 && HELPERS[who].say.includes(s1) && (b === 'ko') === HAN.test(s1), `조력자 ${who} ${a} → ${b}: 말하던 것 「${s1}」`); go(115); const s2 = G.helper && G.helper.say; ok(s2 && s2 !== s1 && HELPERS[who].say.includes(s2) && (b === 'ko') === HAN.test(s2), `조력자 ${who} ${a} → ${b}: 다음 마디 「${s2}」`);
  }
  setLang(l0, false);
  if (fails.length) { console.log('FAIL lang_run (' + fails.length + ')\n  ' + fails.slice(0, 14).join('\n  ')); process.exitCode = 1; } else console.log('PASS lang_run');
}
