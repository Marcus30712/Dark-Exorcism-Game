// 번역 사전(v18.0): 한국어는 원문 그대로, 영어 사전에 없으면 한국어로 보이고 오류 기록에 한 번만 남는다
const fails=[];const ok=(c,m)=>{if(!c)fails.push(m);};
LANG='ko';ok(_t('요정의 불이 꺼졌다')==='요정의 불이 꺼졌다','한국어 원문');
const z0=I18N.en;I18N.en={'{x:을} 얻었다':'Got {x}','막|무대':'Act'};LANG='en';
ok(_t('{x:을} 얻었다',{x:'Ink Shot'})==='Got Ink Shot','영어 사전 + 끼워 넣기 ('+_t('{x:을} 얻었다',{x:'Ink Shot'})+')');
ok(_t('막|무대')==='Act','꼬리표 열쇠');LANG='ko';ok(_t('막|무대')==='막','한국어에서는 꼬리표를 뗌');LANG='en';
const before=DIAG.log.length;const r=_t('사전에 없는 문구');ok(r==='사전에 없는 문구','없는 번역은 한국어로');_t('사전에 없는 문구');
ok(DIAG.log.length===before+1&&/번역 없음/.test(DIAG.log[DIAG.log.length-1].msg),'오류 기록에 한 번 ('+(DIAG.log.length-before)+')');
I18N.en={'{x:을} 받았다':'Take {x:을}'};ok(_t('{x:을} 받았다',{x:'Ink Shot'})==='Take Ink Shot','영어 문구에는 한국어 조사를 붙이지 않음 ('+_t('{x:을} 받았다',{x:'Ink Shot'})+')');
ok(_t('없는 {x:을} 문구',{x:'잉크 탄환'})==='없는 잉크 탄환을 문구','번역이 없어 한국어로 보일 때는 조사를 붙임');
I18N.en=z0;LANG='ko';
if(fails.length){console.log('FAIL i18n_keys\n  '+fails.join('\n  '));process.exitCode=1;}else console.log('PASS i18n_keys');
