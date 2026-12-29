// v0.81 진행(meta)을 바꾸는 코드는 바꾼 그 자리에서 저장한다. 저장하지 않고 들고 있으면, 다른 탭의 진행을 받아 올 때(metaSync) 사라진다.
// ① 소스를 훑어, 진행을 바꾸면서 saveMeta()를 부르지 않는 함수를 찾는다(부르는 쪽이 저장하는 도우미는 까닭과 함께 HELPERS에)
// ② 원정 열 번과 시작 화면의 창들을 실제로 눌러 보며, 그때마다 들고 있는 진행과 저장된 글이 같은지 본다
// @include tests/lib/tale_helpers.js
{
  const fails = [], ok = (c, m) => { if (!c) fails.push(m); }, fsM = require('fs');
  const HELPERS = {
    'meta': '선언', '{': '켤 때 읽음', 'normSet': '모양 바로잡기', 'metaSync': '받아 옴', 'metaTake': '받아 옴', 'start': '정해진 언어(다음 저장 때 함께)',
    'recordClear': 'openEndless와 endGame이 저장', 'mergeRun': 'endGame이 저장', 'archiveRun': 'endGame이 저장', 'grantReward': 'checkTasks가 저장',
    'endlessCards': '조선판의 2부에서만 쓰는 칸(이 게임에서는 불리지 않음)'
  };
  const PATH = String.raw`(?:\.[\w$]+|\[[^\]]*\])`, MUT = String.raw`(?:\s*(?:=(?![=>])|\+\+|--|\+=|-=|\*=|\|=|\?\?=|\|\|=)|\.(?:push|unshift|splice|pop|shift|sort|reverse)\(|\.length\s*=(?!=))`;
  const mutates = t => {
    if (new RegExp(String.raw`\bmeta${PATH}+${MUT}|\bdelete\s+meta\b|(^|[^.\w])meta\s*=(?!=)`, 'm').test(t)) return true;
    return [...new Set([...t.matchAll(/([\w$]+)\s*=\s*\(?\s*meta\.[\w$.[\]'"]+/g)].map(m => m[1]))].some(n => n !== 'meta' && new RegExp(String.raw`(^|[^.\w$])${n.replace(/\$/g, '\\$')}${PATH}*${PATH}${MUT}`, 'm').test(t));
  };
  const scan = (file, src) => { // 맨 앞 칸에서 시작하는 것(함수 · 표 · 묶음) 하나씩
    const L = src.split('\n'), out = []; let s = 0;
    for (let i = 1; i <= L.length; i++) if (i === L.length || (/^[\w$({[!'"`]/.test(L[i]))) {
      const t = L.slice(s, i).join('\n').replace(/\/\*[\s\S]*?\*\//g, '').replace(/(^|[^:'"`])\/\/.*$/gm, '$1'), h = L[s];
      if (mutates(t)) out.push({f: file, at: s + 1, n: (h.match(/(?:function|const|let|var)\s+([\w$]+)/) || h.match(/^([\w$.]+)/) || [0, h[0]])[1], save: /\bsaveMeta\(\)/.test(t)});
      s = i;
    }
    return out;
  };
  const bare = r => r.filter(x => !x.save && !HELPERS[x.n]);
  // 훑는 자가 정말 찾는지 먼저: 심어 둔 것은 잡고, 읽기만 하거나 저장하는 것은 두어야 한다
  for (const [src, want] of [['function a() {\n  meta.stats.x = 1;\n}', 1], ['function a() {\n  meta.hub.mak++;\n}', 1], ['function a() {\n  const h = meta.hub;\n  h.aff[id] = 2;\n}', 1], ['function a() {\n  meta.unl.push(1);\n}', 1], ['function a() {\n  delete meta.x;\n}', 1],
    ['function a() {\n  meta.stats.x = 1;\n  saveMeta();\n}', 0], ['function a() {\n  if (meta.stats.x === 1 && meta.coins >= 3) b(meta.unl.includes(4));\n}', 0], ['function a() {\n  const s = meta.set;\n  if (s.vol == 3) b(s.vol);\n}', 0]])
    ok(bare(scan('시험', src)).length === want, '훑는 자: ' + src.replace(/\n/g, ' ') + ' → ' + want);
  const all = fsM.readdirSync('src/js').filter(f => f.endsWith('.js')).sort().flatMap(f => scan(f, fsM.readFileSync('src/js/' + f, 'utf8')));
  ok(all.length >= 25, '훑은 함수 ' + all.length);
  for (const x of bare(all)) fails.push(`진행을 바꾸고 저장하지 않음: ${x.n} (src/js/${x.f}:${x.at}) → 그 자리에서 saveMeta()를 부른다. 부르는 쪽이 곧바로 저장하면 HELPERS에 까닭과 함께 적는다`);
  for (const n in HELPERS) ok(all.some(x => x.n === n && !x.save), 'HELPERS에 남은 옛 이름: ' + n);

  let seen = 0; const same = m => { seen++; if (JSON.stringify(meta) !== localStorage.getItem(SAVE_KEY)) { fails.push('저장하지 않고 들고 있음: ' + m); saveMeta(); } };
  meta.set.story = false; for (const c of Object.keys(CHARS)) if (!meta.unl.includes('char:' + c)) meta.unl.push('char:' + c); meta.hub.mak = 40; meta.coins = 99999; saveMeta();
  newGame('hunter', [], 0, 'normal', 'rush', 5); same('원정 시작');
  for (let i = 0; i < 60 * 60 * 14 && !G.over; i++) { god(); if (modal) { const m = modal; if (!autoPick()) break; same('원정의 창 ' + m); continue; } if (G.boss && G.boss.maxHp && i % 200 === 0) kill(G.boss); if (i % 40 === 0) for (const e of G.enemies.slice(0, 8)) if (!e.dead && !e.boss) kill(e); update(1 / 60); if (i % 20 === 0) same('원정 ' + (G.stage + 1)); }
  ok(G.stage >= 8, '원정을 끝까지 ' + (G.stage + 1)); if (!G.over) { show(null); endGame(true); } same('원정의 결과');
  $('#homeBtn').onclick(); same('클럽'); for (const id of Object.keys(NPCS)) { hubPick(id); npcTalk(id); same('이야기 ' + id); npcGift(id); same('브랜디 ' + id); npcTalk(id); same('또 이야기 ' + id); }
  openArch('hub'); for (const t of ['rec', 'cls', 'log']) { archTab = t; renderArch(); same('기록관 ' + t); } openCodex('title'); for (const t of ['task', 'tale', 'anom', 'dogam']) { codexTab = t; renderCodex(); same('퇴마 수첩 ' + t); }
  $('#shopBtn').onclick(); for (const u of UPG) { upBuy(u.id); same('공통 수련 ' + u.id); } for (const c of Object.keys(CHARS)) for (const k of ['a', 'b', 'c']) { psBuy(c, k); same('개인 수련 ' + c + k); } $('#shopBack').onclick(); same('시작 화면');
  openPrep(); prepCardRand(); renderPrep(); same('출정 준비'); setSkin('professor', null); same('차림'); openSettings('title'); same('설정');
  for (const id of ['#setShake', '#setStory', '#setNums', '#setApTalk', '#setFlash', '#setJoy', '#setFps']) { $(id).onchange({target: {checked: false}}); same(id); } for (const id of ['#setVol', '#setBgm']) { $(id).oninput({target: {value: 30}}); same(id); }
  for (const [id, v] of [['#setFxA', '0.7'], ['#setScale', 'big'], ['#setEnt', '2'], ['#setVfx', 'soft'], ['#setGore', 'off'], ['#setHit', 'soft'], ['#setRefine', 'off'], ['#setPerf', 'low']]) { $(id).onchange({target: {value: v}}); same(id); }
  switchLang('en'); same('영어로'); switchLang('ko'); same('한국어로');
  if (fails.length) { console.log('FAIL meta_saved (' + fails.length + ')\n  ' + fails.slice(0, 20).join('\n  ')); process.exitCode = 1; } else console.log(`PASS meta_saved (함수 ${all.length} · 견준 곳 ${seen})`);
}
