// v0.51 개인 수련: 표·값·사기·저장 (설계 docs/superpowers/specs/2026-12-24-personal-training-design.md)
{
const fails=[];const ok=(c,m)=>{if(!c)fails.push(m);};
const has=['PS','PS_COST'].every(n=>{try{return typeof eval(n)==='object';}catch(e){return false;}})&&['psLv','psMax','psOpen','psCost','psBuy','psSum','psText'].every(n=>{try{return typeof eval(n)==='function';}catch(e){return false;}});
ok(has,'개인 수련 표와 함수가 없음');
if(has){
 const IDS=Object.keys(CHARS);const unl0=meta.unl.slice();
 const fresh=()=>{meta.ps={};meta.coins=0;meta.unl=[...new Set([...unl0,...IDS.map(i=>'char:'+i)])];};
 // 1. 표: 여섯 퇴마사 모두 세 줄, 숫자 셋
 for(const id of IDS){const T=PS[id];ok(T&&T.a&&T.b&&T.c,id+' 세 줄');if(!T)continue;
  for(const k of ['a','b'])ok(Array.isArray(T[k].v)&&T[k].v.length===3||Array.isArray(T[k].d)&&T[k].d.length===3,id+'.'+k+' 단계 셋');
  for(const k of ['a','b','c']){ok(typeof T[k].n==='string'&&T[k].n.length>0,id+'.'+k+' 이름');for(let l=1;l<=psMax(k);l++){const t=psText(id,k,l);ok(typeof t==='string'&&t.length>4&&!/[{}]|undefined|NaN/.test(t),id+'.'+k+l+' 글: '+t);}}}
 ok(Object.keys(PS).length===IDS.length,'퇴마사 수만큼');
 // 2. 값
 const sum=k=>PS_COST[k].reduce((a,b)=>a+b,0);ok(sum('a')===600&&sum('b')===600&&sum('c')===500,'한 사람 1,700');ok((sum('a')+sum('b')+sum('c'))*IDS.length===10200,'여섯 10,200');
 // 3. 사기
 fresh();meta.coins=99;ok(psBuy('professor','a')===false&&meta.coins===99&&psLv('professor','a')===0,'99실링으로는 못 삼');
 meta.coins=100;ok(psBuy('professor','a')===true&&meta.coins===0&&psLv('professor','a')===1,'100실링으로 1단계');ok(psCost('professor','a')===200,'다음 200');
 ok(psLv('doctor','a')===0,'다른 퇴마사는 그대로');
 // 4. 비전은 앞의 둘을 마쳐야
 fresh();meta.coins=5000;for(let i=0;i<3;i++)psBuy('professor','a');ok(psLv('professor','a')===3&&psCost('professor','a')===null,'무기 끝');ok(psBuy('professor','a')===false,'넷째 단계는 없음');
 ok(psOpen('professor')===false&&psCost('professor','c')===null&&psBuy('professor','c')===false,'비전은 아직');
 for(let i=0;i<3;i++)psBuy('professor','b');ok(psOpen('professor')===true&&psCost('professor','c')===500,'비전 500');ok(psBuy('professor','c')===true&&psCost('professor','c')===null&&psSum('professor')===7,'비전까지 7단계');ok(meta.coins===5000-1700,'쓴 실링 1,700 ('+(5000-meta.coins)+')');
 // 5. 잠긴 퇴마사
 fresh();meta.unl=meta.unl.filter(u=>u!=='char:acrobat');meta.coins=999;ok(psBuy('acrobat','a')===false&&meta.coins===999,'잠긴 퇴마사는 못 삼');
 // 6. 저장: 옛 저장, 이상한 값, 저장 코드
 fresh();delete meta.ps;ok(psLv('professor','a')===0&&psSum('doctor')===0,'칸이 없는 옛 저장');meta.coins=100;ok(psBuy('professor','a')&&psLv('professor','a')===1,'칸이 없어도 살 수 있음');
 fresh();meta.ps={professor:{a:-2,b:'x',c:9},doctor:{a:2.7,b:99},nobody:{a:3},hunter:null};
 ok(psLv('professor','a')===0&&psLv('professor','b')===0&&psLv('professor','c')<=1,'이상한 값 교수 '+['a','b','c'].map(k=>psLv('professor',k)));ok(psLv('doctor','a')===2&&psLv('doctor','b')===3,'이상한 값 의사 '+psLv('doctor','a')+psLv('doctor','b'));ok(psSum('hunter')===0,'빈 사냥꾼');
 fresh();meta.coins=5000;psBuy('photographer','a');psBuy('photographer','a');psBuy('photographer','b');const code=saveCode();const o=JSON.parse(new TextDecoder().decode(Uint8Array.from(atob(code.slice(SAVE_CODE_HEAD.length)),c=>c.charCodeAt(0))));ok(o.ps&&o.ps.photographer&&o.ps.photographer.a===2&&o.ps.photographer.b===1,'저장 코드에 실림');
 ok(JSON.parse(localStorage.getItem(SAVE_KEY)).ps.photographer.a===2,'사면 곧바로 저장됨');
}
console.log(fails.length?'FAIL personal_shop\n  '+fails.join('\n  '):'PASS personal_shop');if(fails.length)process.exitCode=1;
}
