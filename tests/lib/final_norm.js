// v0.52 마지막 전직: 기술의 동작 코드에서 이름·색·글·그림 줄을 뺀 「규칙」만 남긴다. 조선판 견본을 뽑을 때(tools/final_fixture.js)와 시험할 때 같이 쓴다.
const FF_MAP = {geojung: 'stormcage', bonggo: 'informers', tangyak: 'carbolic', daechim: 'arsenicmirror', insamgyo: 'skycoin', jigehaeng: 'posse', uldolmok: 'sinkhole', uibyeong: 'vigildogs', tojeong: 'skybelow', cheongi: 'photogun', byeokgye: 'tightrope', namgang: 'knifetide'};
// 같은 뜻의 다른 이름: 따라다니는 이의 그림, 괘의 이름, 도우미 함수
const FF_WORD = {...FF_MAP, peddler: 'posse', daegil: 'both', gil: 'sky', hyung: 'under', t6Dense: 'flDense', t6Strong: 'flStrong'};
function ffCut(s, name) {
  // name(…); 을 괄호 짝까지 지운다
  for (let i = s.indexOf(name); i >= 0; i = s.indexOf(name)) {
    let j = s.indexOf('(', i),
      d = 0;
    for (; j < s.length; j++) {
      if (s[j] === '(') d++;
      else if (s[j] === ')' && --d === 0) break;
    }
    s = s.slice(0, i) + s.slice(s[j + 1] === ';' ? j + 2 : j + 1);
  }
  return s;
}
function ffNorm(f) {
  let s = String(f)
    .replace(/\/\*[\s\S]*?\*\//g, '')
    .replace(/\/\/[^\n]*/g, '');
  for (const a of Object.keys(FF_WORD).sort((x, y) => y.length - x.length)) s = s.replace(new RegExp('(?<![\\w가-힣])' + a + '(?![\\w가-힣])', 'g'), FF_WORD[a]);
  s = s.replace(/'#[0-9a-fA-F]{6}'/g, "''").replace(/\s+/g, '');
  for (const n of ['G.fx.push', 'particle', 'toast', 'FLK.']) s = ffCut(s, n);
  return s.replace(/if\(t6CanHeal\(\)\)/g, '');
}
