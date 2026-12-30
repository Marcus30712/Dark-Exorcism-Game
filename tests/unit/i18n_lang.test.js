// 언어 고르기(v0.45): 고른 값이 우선 → 예전부터 하던 사람은 한국어 그대로 → 처음이면 기기 언어가 한국어면 한국어, 아니면 영어. 바꿔도 진행 저장은 그대로, 표 덧씌우기와 되돌리기
const fails=[];const ok=(c,m)=>{if(!c)fails.push(m);};
const nav=l=>{Object.defineProperty(navigator,'language',{value:l,configurable:true,writable:true});};   // Node의 navigator.language는 읽기 전용이라 덮어씀
delete meta.set.lang;saveHad=false;
nav('ko-KR');ok(detectLang()==='ko','처음 + 한국어 기기 → 한국어');nav('ko');ok(detectLang()==='ko','ko → 한국어');
nav('en-US');ok(detectLang()==='en','처음 + 영어 기기 → 영어');nav('fr-FR');ok(detectLang()==='en','처음 + 프랑스어 기기 → 영어');nav('zh-CN');ok(detectLang()==='en','처음 + 중국어 기기 → 영어');
nav(undefined);ok(detectLang()==='ko','기기 언어를 모르면 한국어');
saveHad=true;nav('en-US');ok(detectLang()==='en','저장이 있어도 한 번도 하지 않은 것이면 기기의 언어(lang_stay 시험)');meta.stats.kills=9;ok(detectLang()==='ko','해 본 적이 있는데 고른 언어가 없는 저장이면 기기가 영어여도 한국어');
meta.set.lang='en';nav('ko-KR');ok(detectLang()==='en','고른 값이 기기보다 우선');meta.set.lang='xx';ok(detectLang()==='ko','엉뚱한 저장값은 무시');meta.set.lang='zh';ok(detectLang()==='ko','없앤 언어(zh)도 무시');
const coins=meta.coins,ups=JSON.stringify(meta.up);
const n0=WD.inkshot.name,d0=WD.inkshot.desc[1];
setLang('en');ok(LANG==='en'&&meta.set.lang==='en','영어로 바꾸고 저장');ok(WD.inkshot.name==='Ink Shot'&&WD.inkshot.desc[1]!==d0,'표 덧씌우기 (이름·설명 배열)');
ok(meta.coins===coins&&JSON.stringify(meta.up)===ups,'진행 저장은 그대로');
ok(/Fell/.test(FD()),'캔버스 제목 글꼴도 영어용');
setLang('ko');ok(WD.inkshot.name===n0&&WD.inkshot.desc[1]===d0,'한국어로 되돌림');ok(!/Fell/.test(FD()),'한국어 글꼴은 그대로');
setLang('en');setLang('en');setLang('ko');ok(WD.inkshot.name===n0,'여러 번 바꿔도 원문이 지켜짐');
ok(LANG_NAMES.map(x=>x[0]).join()==='ko,en','언어 단추 둘');
if(fails.length){console.log('FAIL i18n_lang\n  '+fails.join('\n  '));process.exitCode=1;}else console.log('PASS i18n_lang');
