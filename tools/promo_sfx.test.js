// 게임의 효과음을 숫자로 꺼내 파일에 적는다(tools/promo.py가 부른다). CUES = [[이름표, 씨앗, 큰 것]…], OUT = 적을 파일
const B = sfxWhole(...sfxBooks());
require('fs').writeFileSync(process.env.OUT, JSON.stringify(JSON.parse(process.env.CUES).map(([k, s, big]) => { if (!B.R[k]) throw Error('없는 소리 ' + k); const q = B.make(k, s, !!big); return {b: Array.from(q.b, v => +v.toFixed(4)), r: SFX_SR}; })));
