// v0.82 화면 글의 조사: 꼬리표나 따옴표 뒤에 온 조사가 그 앞 글자와 맞고, 바뀌는 값 뒤의 조사는 {이름:조사}로 적는다.
// (고치기 전: 「퇴마사 클럽로」 「기념품를」 「짝 유물를」 「안개 낀 부두이라.」 「Lv 3로」 「엘리트 사냥꾼」…로)
{
  const fails = [], ok = (c, m) => { if (!c) fails.push(m); };
  const KEYS = Object.keys(JSON.parse(require('fs').readFileSync('docs/i18n/원문.json', 'utf8')));
  const P = '으로|로|이라|라|이나|나|을|를|이|가|은|는|과|와|이야|야|아|이여|여|이랑|랑|이란|란', END = '(?=[\\s,.!?:;·…)」<]|$)', GAP = '(?:</?\\w+[^>]*>|[」』”’"]|\\([^()]*\\))';
  const jong = c => /\d/.test(c) ? [21, 8, 0, 16, 0, 0, 1, 8, 8, 0][+c] : c >= '가' && c <= '힣' ? (c.charCodeAt(0) - 0xac00) % 28 : -1;
  const fits = (c, j) => { const g = jong(c); if (g < 0) return true; if (j === '로') return g === 0 || g === 8; if (j === '으로') return g !== 0 && g !== 8; return ['를', '가', '는', '와', '라', '나', '야', '여', '랑', '란'].includes(j) ? !g : !!g; };
  // ① 글자와 조사 사이에 꼬리표 · 따옴표 · 괄호가 낀 자리. 괄호는 앞의 낱말에 맞춘다
  let n = 0;
  for (const k of KEYS) for (const m of k.matchAll(new RegExp(`([가-힣0-9])${GAP}+(${P})${END}`, 'g'))) { n++; ok(fits(m[1], m[2]), `조사가 어긋남: 「…${k.slice(Math.max(0, m.index - 12), m.index + m[0].length + 6)}…」`); }
  ok(n > 40, '살펴본 자리 ' + n);
  // ② 바뀌는 값 뒤에 조사를 그냥 적은 글
  const FIXED = {'저기 {n}이 있소!': () => ANOM.every(a => jong(a.n.slice(-1)) > 0)}; // 값이 늘 받침으로 끝나는 것만
  for (const k of KEYS) for (const m of k.matchAll(new RegExp(`\\{\\w+\\}${GAP}*(${P})${END}`, 'g'))) ok(FIXED[k] && FIXED[k](), `값 뒤의 조사를 {이름:조사}로 적지 않음: 「${k.slice(0, 46)}」`);
  // 이 시험은 목록(원문.json)을 읽으므로, 코드의 글이 모두 목록에 있는지도 본다. 없으면 글을 고치고 목록을 다시 뽑지 않은 것이다(tools/i18n_keys.py)
  const SRC = require('fs').readdirSync('src/js').map(f => require('fs').readFileSync('src/js/' + f, 'utf8')).join('\n').replace(/\/\*[\s\S]*?\*\//g, ''), SET = new Set(KEYS); let c = 0;
  for (const m of SRC.matchAll(/\b_t\(\s*'((?:[^'\\\n]|\\.)*)'/g)) { const k = m[1].replace(/\\n/g, '\n').replace(/\\(.)/g, '$1'); c++; ok(SET.has(k), '원문 목록이 낡음: 코드의 「' + k.slice(0, 40) + '」'); }
  ok(c > 500, '코드에서 찾은 글 ' + c);
  // ③ 실제로 나오는 말
  LANG = 'ko';
  const say = st => { meta.hub.last = {v: 2, mode: 'normal', stage: st, lvl: 12, kills: 5, diff: 'normal'}; meta.hub.runs = 9; meta.hub.rx = {}; return npcReact('jeonwoochi'); };
  STAGES.forEach((s, i) => { const t = say(i); ok(t.startsWith(s.name + (jong(s.name.slice(-1)) ? '이라. ' : '라. ')), '마술사의 말 ' + t); });
  let msg = ''; const T0 = toast; toast = t => (msg = t);
  for (const [v, w] of [['v0.80', '으로'], ['v0.81', '로'], ['v0.82', '로'], ['v0.83', '으로'], ['v0.86', '으로'], ['v0.89', '로']]) { const t = _t(KEYS.find(k => k.startsWith('{v') && k.includes('바뀌었습니다')), {v}); ok(t.startsWith(v + w + ' '), '업데이트 알림 ' + t); }
  toast = T0;
  const lv = KEYS.find(k => k.startsWith('들어올 것은 Lv')); for (const [v, w] of [[1, '로'], [2, '로'], [3, '으로'], [4, '로'], [5, '로']]) ok(_t(lv, {lv: v, p: 9}).includes(`Lv ${v}${w} 받는다`), '유물상 ' + _t(lv, {lv: v, p: 9}));
  for (const t of TASKS) if (t.rw.unlock) { const s = lockText(t.rw.unlock); ok(s.includes(t.n) && !/\)(으?로|을|를) /.test(s), '여는 법 ' + s); }
  if (fails.length) { console.log('FAIL josa_text (' + fails.length + ')\n  ' + fails.slice(0, 24).join('\n  ')); process.exitCode = 1; } else console.log('PASS josa_text');
}
