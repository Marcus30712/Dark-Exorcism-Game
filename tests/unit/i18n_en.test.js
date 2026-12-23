// v0.45 영어 사전: 원문 목록(docs/i18n/원문.json)의 모든 글에 영어가 있고, 한글이 남지 않고, 자리표시·태그가 원문과 같다
const fails=[];const ok=(c,m)=>{if(!c)fails.push(m);};
const KEYS=Object.keys(JSON.parse(require('fs').readFileSync('docs/i18n/원문.json','utf8'))),E=I18N.en||{};
const holes=s=>[...new Set([...s.matchAll(/\{(\w+)(?::[^}]*)?\}/g)].map(m=>m[1]))].sort().join(),tags=s=>(s.replace(/aria-label="[^"]*"/g,'').match(/<[^>]*>/g)||[]).sort().join();
const JOSA_P=new Set(KEYS.filter(k=>/[』」]\{p\} (열렸다|끝맺었다)/.test(k)));   // {p}가 한국어 조사(이/가·을/를)인 셋은 영어에 없다
ok(KEYS.length>2500,'원문 수 '+KEYS.length);ok(JOSA_P.size===3,'조사 자리 셋 '+JOSA_P.size);
for(const k of KEYS){const v=E[k];if(v==null){fails.push('영어 없음: '+k.slice(0,50));continue;}
  if(!v.trim())fails.push('빈 번역: '+k.slice(0,50));
  if(/[가-힣「」『』]/.test(v)&&!/언어 · Language/.test(k))fails.push('한글이 남음: '+v.slice(0,60));
  const h=holes(k);if(h!==holes(v)&&!(JOSA_P.has(k)&&h.split(',').filter(x=>x!=='p').join()===holes(v)))fails.push('자리표시 다름: '+v.slice(0,60));
  if(tags(k)!==tags(v))fails.push('태그 다름: '+v.slice(0,60));}
const KS_=new Set(KEYS);for(const k in E)if(!KS_.has(k))fails.push('원문에 없는 번역: '+k.slice(0,50));
// 표에 영어를 씌운 뒤 이름이 서로 맞는지: 과업 보상·진화 글이 부르는 이름이 실제 이름과 같다
setLang('en',false);const names=[...Object.values(WD),...Object.values(PD)].map(d=>d.name);
ok(names.every(n=>/^[\x20-\x7eÀ-ÿ’]+$/.test(n)),'이름은 모두 영어');
for(const t of TASKS){const m=/^Unlocks (?:the )?(.+)$/.exec(t.rw||t.rwText||'');if(m)ok(names.includes(m[1])||Object.values(CHARS).some(c=>c.name===m[1])||Object.values(CARDS).some(c=>c.n===m[1]),'보상 이름 '+m[1]);}
for(const id in BOSS_SAY)for(const k of['p2','p3']){const l=bossLines(id,k),z=(setLang('ko',false),bossLines(id,k));setLang('en',false);ok(l.length===z.length&&l.every(t=>!/[“”「」가-힣]/.test(t)),'보스 말 수가 한국어와 같고 따옴표가 없다 '+id+' '+k+' '+l.length+'/'+z.length);}
setLang('ko',false);ok(CHARS.professor.name==='교수','한국어로 되돌림');
if(fails.length){console.log('FAIL i18n_en ('+fails.length+')\n  '+fails.slice(0,20).join('\n  '));process.exitCode=1;}else console.log('PASS i18n_en');
