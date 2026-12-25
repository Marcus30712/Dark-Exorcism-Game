// v0.49 퇴마사 장판의 새 그림(설계 docs/superpowers/specs/2026-12-24-zone-visuals-design.md): 재질 표로 그리고, 규칙·난수는 건드리지 않는다
const fails=[];const ok=(c,m)=>{if(!c)fails.push(m);};
meta.set.story=false;newGame('doctor',null,0,'normal','normal',5);G.queue.length=0;show(null);
if(typeof zoneMat!=='function'||typeof drawZoneLook!=='function'||typeof zoneBudget!=='function')ok(false,'zoneMat · drawZoneLook · zoneBudget 없음');else{
 const mkZ=(o)=>Object.assign({x:G.P.x+20,y:G.P.y+10,r:40,dmg:3,tick:0.5,tt:0,heal:0,life:4,max:8,col:'#7a3aa0',src:'toxpool'},o);
 // 1. 짝: 설계의 11가지
 const PAIR=[[{src:'sinkhole'},'sinkhole'],[{kind:'pool',src:'toxpool'},'poison'],[{kind:'herb',src:'physic'},'meadow'],[{kind:'fire',src:'cautery'},'ember'],[{src:'arsenic'},'smoke'],[{src:'reagent'},'tonic'],[{src:'quill'},'ink'],[{src:'call'},'star'],
  [{kind:'gust',src:'pet:falcon'},'gust'],[{kind:'rice',src:'trap'},'trapfield'],[{kind:'rice',src:'drive'},'trapfield'],[{kind:'arrows',src:'leadrain'},'leadrain'],
  [{kind:'flag',src:'fivetripods',col:'#d04030'},'lens'],[{kind:'petal',src:'confettirain',col:'#ff9ac0'},'confetti']]; // v0.49 사진사의 삼각대 · 곡예사의 색종이
 for(const [o,m] of PAIR)ok(zoneMat(mkZ(Object.assign({kind:undefined},o)))===m,'재질 짝 '+JSON.stringify(o)+' → '+zoneMat(mkZ(Object.assign({kind:undefined},o)))+' (바라는 값 '+m+')');
 ok(zoneMat(mkZ({kind:'nosuch',src:'nosuch'}))==='plain'&&zoneMat(mkZ({kind:undefined,src:undefined}))==='plain','모르는 장판은 plain');
 for(const [,m] of PAIR)ok(!!ZMAT[m],'재질 표에 없음 '+m);ok(!!ZMAT.plain,'재질 표에 plain');
 // 2~4. 오류 없음 · 규칙 그대로 · 난수 안 씀
 let rn=0;const r0=RNG,m0=Math.random;RNG=()=>{rn++;return r0();};Math.random=()=>{rn++;return m0();}; // rand()와 vrand()가 모두 이 둘을 거친다
 const KEYS=['x','y','r','dmg','tick','life','max','slow','heal','tt','kind','src','col'];let drawn=0;
 for(const [o] of [...PAIR,[{kind:'nosuch',src:'nosuch'}]])for(const r of [8,14,30,90])for(const life of [7.95,4,0.1]){
  const z=mkZ(Object.assign({kind:undefined,slow:0.5},o,{r,life}));G.zones.length=0;G.zones.push(z);const before=JSON.stringify(KEYS.map(k=>z[k]));
  try{for(const t of [0,0.37,1.9]){G.time+=t;if(drawZoneLook(z))drawn++;else ok(false,'옛 체크무늬로 그려짐 '+JSON.stringify(o));drawZone(z);}}catch(e){ok(false,'그리기 오류 '+JSON.stringify(o)+' r'+r+' life'+life+': '+e.message);}
  ok(JSON.stringify(KEYS.map(k=>z[k]))===before,'그리기가 장판 값을 바꿈 '+JSON.stringify(o));ok(G.zones.length===1,'그리기가 장판 수를 바꿈');}
 RNG=r0;Math.random=m0;ok(rn===0,'그리는 동안 게임 난수를 '+rn+'번 씀');ok(drawn>300,'새 그림으로 그린 횟수 '+drawn);
 // 4-2. 새 재질도 물건(삼각대·흩날리는 색종이)은 그대로 그린다
 for(const o of [{kind:'flag',src:'fivetripods',col:'#3a6fd0'},{kind:'petal',src:'confettirain',col:'#ff9ac0'}]){ok(typeof zoneItems==='function','zoneItems(장판 위 물건 그림) 없음');if(typeof zoneItems!=='function')break;let c=0;const z0=zoneItems;zoneItems=(...a)=>{c++;return z0(...a);};G.zones.length=0;const z=mkZ(o);G.zones.push(z);LOW=false;drawZone(z);ok(c===1,o.kind+': 물건 그림을 '+c+'번 그림');zoneItems=z0;}
 if(typeof zoneCols!=='function')ok(false,'zoneCols(재질의 다섯 색) 없음');else{const red=zoneCols(ZMAT.lens||{},'#d04030');const isRed=c=>{const [h,s]=zHsl(c);return s>0.35&&(h>=335||h<20);};ok(ZMAT.lens&&!red.some(isRed),'붉은 렌즈의 삼각대도 바닥과 테가 붉지 않다(붉은 바닥은 괴물의 내려찍기와 헷갈린다) '+red.filter(isRed));}
 // 5. 장식 예산
 G.zones.length=0;for(let i=0;i<6;i++)G.zones.push(mkZ({kind:'pool'}));ok(zoneBudget()===1,'장판 6개: 예산 1 ('+zoneBudget()+')');G.zones.push(mkZ({kind:'pool'}));ok(zoneBudget()===0.5,'장판 7개: 예산 0.5 ('+zoneBudget()+')');
 // 6. 아이콘 네모는 깔린 지 1초 안에만
 for(const low of [false,true]){LOW=low;G.zones.length=0;const z=mkZ({kind:'pool',life:7.5});G.zones.push(z);EMQ.length=0;drawZone(z);ok(EMQ.length>0,(low?'절약 ':'')+'깔린 지 0.5초: 아이콘이 보여야 함');
  z.life=6.8;EMQ.length=0;drawZone(z);ok(EMQ.length===0,(low?'절약 ':'')+'깔린 지 1.2초: 아이콘이 없어야 함 ('+EMQ.length+')');}
 // 7. 절약 모드에서는 얼룩과 범위 선만: 재질의 장식을 부르지 않는다
 for(const key of Object.keys(ZMAT)){const o=(PAIR.find(p=>p[1]===key)||[{kind:'nosuch',src:'nosuch'}])[0];const z=mkZ(Object.assign({kind:undefined},o));G.zones.length=0;G.zones.push(z);
  ok(typeof ZDECO[key]==='function','재질 '+key+'의 장식이 없음');if(!ZDECO[key])continue;let n=0;const d0=ZDECO[key];ZDECO[key]=(...a)=>{n++;return d0(...a);};
  LOW=true;try{drawZone(z);}catch(e){ok(false,'절약 모드 그리기 오류 '+key+': '+e.message);}ok(n===0,'절약 모드에서 '+key+' 장식을 '+n+'번 부름');
  LOW=false;try{drawZone(z);}catch(e){ok(false,'그리기 오류 '+key+': '+e.message);}ok(n===1,'보통 모드에서 '+key+' 장식을 부름 ('+n+')');ZDECO[key]=d0;}
 // 7-2. 절약 모드에서도 덫과 삼각대는 보인다. 바탕 그림에 한 번 새겨 두고 다시 쓴다(장면마다 그리지 않음)
 for(const o of [{kind:'flag',src:'fivetripods',col:'#3a6fd0'},{kind:'rice',src:'trap',col:'#efe6d2'}]){let n=0;const z0=zoneItems;zoneItems=(...a)=>{n++;return z0(...a);};ZBASE.clear();LOW=true;const z=mkZ(Object.assign({r:20},o));G.zones.length=0;G.zones.push(z);drawZone(z);const first=n;for(let i=0;i<5;i++){G.time+=0.1;drawZone(z);}ok(first===1&&n===1,'절약 모드 '+o.kind+': 물건을 바탕에 한 번만 새겨야 함 (처음 '+first+'번, 여섯 장면 '+n+'번)');zoneItems=z0;LOW=false;}
 // 재질마다 색을 따로 기억한다
 if(typeof zoneCols==='function'){const A={mix:()=>['a']},B={mix:()=>['b']};zoneCols(A,'#010203');ok(zoneCols(B,'#010203')[0]==='b','색을 재질끼리 섞어 기억함');}
 LOW=false;G.zones.length=0;
 // 8. 큰 장판이 작은 장판을 덮지 않는다: 넓은 것부터 그리고(작은 것이 위), 장판 목록의 순서는 바꾸지 않는다
 ok(typeof zoneOrder==='function','zoneOrder 없음');
 if(typeof zoneOrder==='function'){const A=mkZ({kind:'herb',r:30}),B=mkZ({kind:undefined,src:'arsenic',r:80}),C=mkZ({kind:'pool',r:40}),D=mkZ({kind:'fire',r:30});G.zones.push(A,B,C,D);
  const o=zoneOrder();ok(o[0]===B&&o[1]===C&&o[2]===A&&o[3]===D,'그리는 순서가 넓은 것부터가 아님: '+o.map(z=>z.r).join());
  ok(G.zones[0]===A&&G.zones[1]===B&&G.zones[2]===C&&G.zones[3]===D,'장판 목록의 순서가 바뀜');
  const seen=[];const dz=drawZoneLook;let rsrc=render.toString();ok(/for \(const z of zoneOrder\(\)\) drawZone\(z\)/.test(rsrc),'render가 zoneOrder 순서로 그리지 않음');
  G.zones.length=0;ok(zoneOrder().length===0,'빈 목록');}
}
/* ---------- v0.49 괴물 장판과 터진 자리 ---------- */
if(typeof ezoneMat!=='function'||typeof drawEZoneLook!=='function'||typeof pushScar!=='function'||typeof drawScars!=='function'||typeof EZDECO==='undefined')ok(false,'v0.49: ezoneMat·drawEZoneLook·pushScar·drawScars·EZDECO가 있어야 함');
else{
 meta.set.story=false;newGame('doctor',null,0,'normal','normal',7);G.queue.length=0;show(null);
 const EP=[['#7fe07f','poison'],['#7fa040','poison'],['#6aa04a','poison'],['#7a8a4a','poison'],['#2f6b46','poison'],['#7fb07a','poison'],['#ffe060','spark'],
  ['#ff6a3a','ember'],['#ff8a3a','ember'],['#ff7a2a','ember'],['#ff6418','ember'],['#ff7a1a','ember'],['#a01c2c','blood'],['#3a7ab0','water'],['#bfe0ff','frost'],['#7ae0ff','frost'],['#2a6aff','blaze'],['#e8e8f0','frost'],
  ['#8a8a9a','fog'],['#7a3aa0','smoke'],['#6a5ac0','smoke'],['#a04ae0','smoke']];
 const MATS7=['poison','ember','blood','smoke','frost','fog','spark','water','blaze']; // v0.49 물(바다뱀이 지나간 물길)과 푸른 불(잭)을 더함. 색만 읽으면 둘 다 얼음 결정이 되었다
 // 9. 색 → 재질
 for(const [c,m] of EP)ok(ezoneMat({col:c})===m,'괴물 장판 색 '+c+' → '+ezoneMat({col:c})+' (바라는 값 '+m+')');
 ok(ezoneMat({col:'#7fb07a',kind:'miasma'})==='poison'&&ezoneMat({col:'#3a7ab0',kind:'fire'})==='ember','kind가 색보다 먼저');
 for(const c of ['#123456','#abcdef','#000000','#ffffff',undefined])ok(MATS7.includes(ezoneMat({col:c})),'모르는 색 '+c+' → '+ezoneMat({col:c}));
 for(const m of MATS7)ok(typeof EZDECO[m]==='function','괴물 재질 '+m+'의 장식이 없음');
 // 10. 그리기: 오류 없음 · 값 그대로 · 난수 0
 let rn=0;const r0=RNG,m0=Math.random;RNG=()=>{rn++;return r0();};Math.random=()=>{rn++;return m0();};
 const EK=['x','y','r','dmg','life','max','slow','kind','col'];let n=0;
 for(const [c] of [...EP,[undefined]])for(const r of [9,14,30])for(const life of [2.9,1.5,0.1])for(const slow of [0,1]){
  const z={x:G.P.x+20,y:G.P.y,r,life,max:3,dmg:slow?0:5,slow,col:c};G.ezones.length=0;G.ezones.push(z);const before=JSON.stringify(EK.map(k=>z[k]));
  try{for(const t of [0,0.41]){G.time+=t;drawEZoneLook(z);n++;}}catch(e){ok(false,'괴물 장판 그리기 오류 '+c+' r'+r+': '+e.message);}
  ok(JSON.stringify(EK.map(k=>z[k]))===before,'그리기가 괴물 장판 값을 바꿈 '+c);}
 RNG=r0;Math.random=m0;ok(rn===0,'괴물 장판을 그리는 동안 게임 난수를 '+rn+'번 씀');ok(n>500,'그린 횟수 '+n);
 ok(/drawEZoneLook\(z\)/.test(render.toString()),'render가 drawEZoneLook을 부르지 않음');ok(/drawScars\(\)/.test(render.toString()),'render가 drawScars를 부르지 않음');
 // 느낌표는 가운데가 아니라 위쪽
 {G.ezones.length=0;const z={x:G.P.x,y:G.P.y,r:24,life:2,max:3,dmg:5,col:'#7fa040'};G.ezones.push(z);EMQ.length=0;RCX=0;RCY=0;drawEZoneLook(z);ok(EMQ.length>=4&&EMQ[0]==='boss','반지름 24: 느낌표가 있어야 함');ok(EMQ[2]<=z.y-z.r*0.75+1,'느낌표가 위쪽 가장자리에 있지 않음 (y '+EMQ[2]+', 장판 가운데 '+z.y+')');}
 // 11. 터진 자리
 G.ezones.length=0;G.warns.length=0;G.scars=[];G.enemies.length=0;
 const P=G.P;resolveWarn({x:P.x+300,y:P.y,r:20,t:0,max:1,dmg:5,col:'#ff3a2a'});ok(G.scars.length===1,'둥근 괴물 경고가 터지면 터진 자리 1개 ('+G.scars.length+')');
 ok(G.scars[0]&&G.scars[0].x===P.x+300&&G.scars[0].r===20,'터진 자리의 자리·크기');
 resolveWarn({x:P.x+300,y:P.y,r:20,t:0,max:1,dmg:5,col:'#e0b048',friendly:1,src:'call'});ok(G.scars.length===1,'아군 예고는 터진 자리를 남기지 않음 ('+G.scars.length+')');
 resolveWarn({x:P.x+300,y:P.y,r:20,t:0,max:1,dmg:0,col:'#ff8a3a'});ok(G.scars.length===1,'피해가 없는 표시(엘리트의 행동 전 표시)는 터진 자리를 남기지 않음 ('+G.scars.length+')');
 for(let i=0;i<30;i++)resolveWarn({x:P.x+300+i,y:P.y,r:12,t:0,max:1,dmg:5,col:'#7fc0ff'});ok(G.scars.length===24,'터진 자리는 24개까지 ('+G.scars.length+')');
 // 그 위에 서 있어도 아무 일 없음: 터진 자리가 있는 판과 없는 판을 같은 씨앗으로 3초
 const run=(withScar)=>{meta.set.story=false;let s=5;const mr=Math.random;Math.random=()=>{s=(s*16807)%2147483647;return (s-1)/2147483646;};newGame('doctor',null,0,'normal','normal',7);G.queue.length=0;show(null);G.weapons.length=0;G.spawnT=99;
  const e=spawnEnemy(STAGES[0].early[0],G.P.x+400,G.P.y);e.spd=0;G.scars=[];if(withScar)for(let i=0;i<10;i++)pushScar({x:G.P.x,y:G.P.y,r:30,col:'#ff3a2a'}),pushScar({x:e.x,y:e.y,r:30,col:'#7fa040'});
  let c=0;const m1=Math.random;Math.random=()=>{c++;return m1();};for(let i=0;i<180;i++){G.spawnT=99;update(1/60);if(modal){G.queue.length=0;show(null);}render();}
  const out=[G.P.hp,e.hp,G.P.x,G.P.y,c].join();Math.random=mr;return out;};
 const A=run(false),B=run(true);ok(A===B,'터진 자리가 판을 바꿈: 없을 때 '+A+' / 있을 때 '+B);
 // 2초 뒤 비움
 G.scars=[];pushScar({x:G.P.x,y:G.P.y,r:20,col:'#ff3a2a'});drawScars();ok(G.scars.length===1,'막 생긴 터진 자리는 남아 있음');G.time+=2.1;drawScars();ok(G.scars.length===0,'2초 뒤 터진 자리를 비움 ('+G.scars.length+')');
 // 12. 절약 모드
 for(const m of MATS7){const c=EP.find(p=>p[1]===m)[0],z={x:G.P.x,y:G.P.y,r:24,life:2,max:3,dmg:5,col:c};let k=0;const d0=EZDECO[m];EZDECO[m]=(...a)=>{k++;return d0(...a);};
  LOW=true;drawEZoneLook(z);ok(k===0,'절약 모드에서 괴물 '+m+' 장식을 '+k+'번 부름');LOW=false;drawEZoneLook(z);ok(k===1,'보통 모드에서 괴물 '+m+' 장식을 부름 ('+k+')');EZDECO[m]=d0;}
 LOW=false;G.scars=[];G.ezones.length=0;
}
/* ---------- 막이 바뀔 때 터진 자리가 남지 않는다 ---------- */
if(typeof pushScar==='function'){meta.set.story=false;newGame('doctor',null,0,'normal','normal',7);G.queue.length=0;show(null);
 G.scars=[];pushScar({x:G.P.x,y:G.P.y,r:20,col:'#ff3a2a'});nextStage();G.queue.length=0;show(null);ok(!(G.scars||[]).length,'다음 막으로 넘어가도 터진 자리가 남음 ('+(G.scars||[]).length+')');
 G.scars=[];pushScar({x:G.P.x,y:G.P.y,r:20,col:'#ff3a2a'});hidClear();ok(!(G.scars||[]).length,'숨은 막에 들어가도 터진 자리가 남음 ('+(G.scars||[]).length+')');}
/* ---------- v0.50 괴물 경고 · 아군 예고 ---------- */
if(typeof drawWarnLook!=='function'||typeof WDECO==='undefined'||typeof warnMat!=='function')ok(false,'v0.50: drawWarnLook·WDECO·warnMat이 있어야 함');
else{
 meta.set.story=false;newGame('doctor',null,0,'normal','normal',7);G.queue.length=0;show(null);const P=G.P;
 const WP=[['#ff3a2a','crack'],[undefined,'crack'],['#d8303e','crack'],['#8a8a9a','crack'],['#c08a54','crack'],['#9a8a70','crack'],['#ff7a1a','ember'],['#ffb040','ember'],['#bfe0ff','frost'],['#7fc0ff','water'],['#5ab4ff','blaze'],['#7fb07a','poison'],['#6aff9a','smoke'],['#ffe060','spark'],['#c05aff','smoke'],['#b070ff','smoke']];
 const WM=['crack','ember','frost','poison','spark','smoke','water','blaze'];
 // 색만 보면 어긋나는 기술(강적·엘리트의 모든 기술을 돌려 둥근 경고의 색과 재질을 뽑아 고른 목록)
 const WFIX=[['spark','#8fe8ff','번개 창 · 폭풍의 눈 · 천둥 손뼉'],['spark','#aef0ff','번개 깃 · 벼락 급강하 · 네 날개의 폭풍'],['spark','#7ac8ff','폭풍을 부르다'],['spark','#d8faff','번개 사슬 · 생명의 불꽃'],
  ['water','#7fc0ff','바다뱀의 등 · 흰 고래'],['water','#3a9ad8','바다가 입을 벌리다'],['water','#5ac8d8','거품 포격'],['blaze','#5ab4ff','불기둥 행렬 · 지붕 위의 불바다'],
  ['crack','#9ad8ff','높이뛰기 · 지붕에서 지붕으로'],['crack','#8ab8ff','용수철 세 번'],['crack','#dfeaff','보름달의 한가운데'],['crack','#aab4c8','가브리엘의 사냥개'],['crack','#7a8a4a','램턴 벌레의 휘감기'],['crack','#ffe8c0','이빨 고리'],['crack','#e8745a','허물 터뜨리기'],['crack','#e8b840','왕관 조각 뿌리기'],['crack','#ff9a5a','지느러미 가시'],
  ['smoke','#7ab0d8','의사의 비명'],['smoke','#c8d0e0','울부짖음'],['smoke','#6aff9a','넋의 행진 · 마지막 추수'],['smoke','#9adcb8','넋의 손'],['smoke','#b8d86a','가짜 요람 · 요정 고리']];
 for(const [m,c,n] of WFIX)ok(warnMat({col:c})===m,'「'+n+'」 '+c+' → '+warnMat({col:c})+' (바라는 값 '+m+')');
 for(const c of ['#bfe0ff','#8ad8f8','#c8f8ff','#bfe4ff'])ok(warnMat({col:c})==='frost','진짜 얼음 기술 '+c+'은 서리 그대로 ('+warnMat({col:c})+')');
 // 13. 색 → 재질, 그리기
 for(const [c,m] of WP)ok(warnMat({col:c})===m,'경고 색 '+c+' → '+warnMat({col:c})+' (바라는 값 '+m+')');
 for(const m of WM)ok(typeof WDECO[m]==='function','경고 재질 '+m+'의 장식이 없음');
 ok(/drawWarnLook\(w\)/.test(drawWarn.toString()),'drawWarn이 drawWarnLook을 부르지 않음');
 let rn=0;const r0=RNG,m0=Math.random;RNG=()=>{rn++;return r0();};Math.random=()=>{rn++;return m0();};
 const WK=['x','y','r','t','max','dmg','col','kind','a','len','w','friendly','src'];let n=0;
 const shapes=(c)=>[{x:P.x+30,y:P.y,r:8,col:c},{x:P.x+30,y:P.y,r:20,col:c},{x:P.x+30,y:P.y,r:60,col:c},{kind:'line',x:P.x,y:P.y,a:0.7,len:180,w:24,col:c},{kind:'line',x:P.x,y:P.y,a:-2.1,len:60,w:10,col:c,src:'boss'},{x:P.x,y:P.y+20,r:26,col:c||'#e0b048',friendly:1,src:'call'}];
 for(const [c] of WP)for(const sh of shapes(c))for(const k of [0,0.5,0.95,1])for(const low of [false,true]){
  const w=Object.assign({max:1.2,dmg:5},sh);w.t=w.max*(1-k);if(c===undefined)delete w.col;LOW=low;const before=JSON.stringify(WK.map(q=>w[q]));
  try{G.time+=0.07;const r=drawWarnLook(w);n++;ok(r===true,'drawWarnLook이 true를 돌려주지 않음');drawWarn(w);}catch(e){ok(false,'경고 그리기 오류 '+c+' '+(sh.kind||'circle')+' k'+k+(low?' 절약':'')+': '+e.message);}
  ok(JSON.stringify(WK.map(q=>w[q]))===before,'그리기가 경고 값을 바꿈 '+c);}
 LOW=false;RNG=r0;Math.random=m0;ok(rn===0,'경고를 그리는 동안 게임 난수를 '+rn+'번 씀');ok(n>600,'그린 횟수 '+n);
 // 느낌표는 위쪽 · 아군 예고에는 느낌표 대신 기술 아이콘
 {RCX=0;RCY=0;EMQ.length=0;const w={x:P.x,y:P.y,r:24,t:0.6,max:1.2,dmg:5,col:'#ff3a2a'};drawWarnLook(w);ok(EMQ[0]==='boss','괴물 경고(반지름 24)에 느낌표가 없음');ok(EMQ[2]<=w.y-w.r*0.75+1,'경고의 느낌표가 위쪽 가장자리에 있지 않음 (y '+EMQ[2]+' / 가운데 '+w.y+')');
  EMQ.length=0;drawWarnLook({x:P.x,y:P.y,r:24,t:0.6,max:1.2,dmg:5,col:'#e0b048',friendly:1,src:'call'});ok(EMQ[0]==='call','아군 예고에는 기술 아이콘 ('+EMQ[0]+')');ok(!EMQ.includes('boss'),'아군 예고에 느낌표가 붙음');}
 // 절약 모드: 장식을 부르지 않는다
 for(const m of WM){const c=WP.find(p=>p[1]===m&&p[0])[0];let k=0;const d0=WDECO[m];WDECO[m]=(...a)=>{k++;return d0(...a);};const w={x:P.x,y:P.y,r:24,t:0.6,max:1.2,dmg:5,col:c};
  LOW=true;drawWarnLook(w);ok(k===0,'절약 모드에서 경고 '+m+' 장식을 '+k+'번 부름');LOW=false;drawWarnLook(w);ok(k===1,'보통 모드에서 경고 '+m+' 장식을 부름 ('+k+')');WDECO[m]=d0;}
 // 13-2. 판이 길어져도 경고의 장식이 부드럽게 움직인다. 「게임 시간 × 빨라지는 속도」로 위상을 재면 10분 뒤에는 한 장면에 몇 바퀴씩 건너뛴다
 {const t9=G.time,B0=zBub,S0=b.drawImage,E0=b.ellipse;
  for(const [m,c] of [['smoke','#c05aff'],['poison','#7fb07a'],['water','#7fc0ff'],['ember','#ff7a1a'],['blaze','#5ab4ff']])for(const start of [5,600]){
   let cur=[],prev=null,jump=0,n=0;const put=(x,y,s)=>cur.push([x,y,s||0]);zBub=(x,y,s)=>put(x,y,s*4);b.drawImage=(s,x,y)=>put(x,y);b.ellipse=(x,y,rx)=>{if(m==='smoke')put(x,y);};
   const w={x:P.x,y:P.y,r:30,t:1.2,max:1.2,dmg:5,col:c};for(let i=12;i<60;i++){G.time=start+i/60;w.t=1.2-i/60;cur=[];if(!WDECO[m])break;WDECO[m](w,{k:1-w.t/w.max,r:30,ry:22.5,c:zPlainCols(c),sd:5,f:1,n:1});
    if(prev&&prev.length===cur.length)cur.forEach((q,j)=>{n++;if(Math.hypot(q[0]-prev[j][0],q[1]-prev[j][1],q[2]-prev[j][2])>6)jump++;});prev=cur;}
   if(WDECO[m])ok(n>0&&jump/n<0.12,'경고 장식 '+m+': 판 시작 '+start+'초 뒤에 움직임이 튐 ('+(100*jump/Math.max(1,n)).toFixed(0)+'%)');}
  zBub=B0;b.drawImage=S0;b.ellipse=E0;G.time=t9;}
 // 14. 줄 모양 경고의 터진 자리
 G.scars=[];resolveWarn({kind:'line',x:P.x+300,y:P.y+300,a:0.4,len:120,w:20,t:0,max:1,dmg:5,col:'#ff7a1a'});ok(G.scars.length===1&&G.scars[0].kind==='line'&&G.scars[0].len===120,'줄 모양 경고가 터지면 줄 모양 자국 1개 ('+G.scars.length+')');
 for(let i=0;i<30;i++)resolveWarn({kind:'line',x:P.x+300,y:P.y+300,a:i,len:120,w:20,t:0,max:1,dmg:0,col:'#7fc0ff'});ok(G.scars.length===24,'줄 모양까지 합쳐 24개 ('+G.scars.length+')');
 try{drawScars();LOW=true;drawScars();LOW=false;}catch(e){ok(false,'줄 모양 자국 그리기 오류: '+e.message);}
 G.time+=2.1;drawScars();ok(G.scars.length===0,'줄 모양 자국도 2초 뒤 비움');LOW=false;
}
/* ---------- 안내서: 그림이 바뀌면 설명도 바뀌어야 한다 ---------- */
{meta.set.story=false;newGame('doctor',null,0,'normal','normal',7);G.queue.length=0;show(null);helpTab='basic';let drew=[];const zl=drawZoneLook,ez=drawEZoneLook,wl=drawWarnLook;drawZoneLook=z=>{drew.push('zone');return zl(z);};drawEZoneLook=z=>{drew.push('ezone');return ez(z);};drawWarnLook=w=>{drew.push('warn');return wl(w);};
 let h0='';try{HELPIMG.ok=false;helpImgs();renderHelp();h0=$('#helpBody').innerHTML;}catch(e){ok(false,'안내서 그리기 오류 '+e.message);}drawZoneLook=zl;drawEZoneLook=ez;drawWarnLook=wl;
 ok(drew.includes('zone')&&drew.includes('ezone')&&drew.includes('warn'),'안내서 그림도 새 장판·괴물 장판·경고로 그린다 ('+[...new Set(drew)].join()+')');
 {const gk=G;G=null;HELPIMG.ok=false;let I={};try{I=helpImgs();}catch(e){}G=gk;for(const k of ['zone','ezone','warn','line'])ok(!!I[k],'시작 화면(판이 없을 때)에서 안내서를 열면 그림 '+k+'이 비어 있음');HELPIMG.ok=false;}
 {const cut=[];const e0=emblem;emblem=(s,x,y,a)=>{if(y-6<0||x-6<0)cut.push(s+' ('+x+','+y+')');return e0(s,x,y,a);};HELPIMG.ok=false;try{helpImgs();}catch(e){}emblem=e0;HELPIMG.ok=false;ok(!cut.length,'안내서 그림에서 아이콘이 칸 밖으로 잘림: '+cut.join(' · '));
  let blank=0,seen=0;const x0=document.createElement;document.createElement=t=>{const c=x0.call(document,t);if(t==='canvas'){const g0=c.getContext.bind(c);c.getContext=k=>{const g=g0(k),d0=g.drawImage;g.drawImage=(im,...r)=>{if(im===skCanvas('toxpool'))seen++;return d0&&d0.call(g,im,...r);};return g;};}return c;};try{helpImgs();}finally{document.createElement=x0;HELPIMG.ok=false;}ok(seen>0,'안내서의 내 장판 그림에서 기술 아이콘(독물 웅덩이)이 빈 네모로 나옴');}
 ok(!/점무늬|붉은 점선|가운데 ! 표식/.test(h0),'안내서에 옛 그림 설명(점무늬·붉은 점선·가운데 느낌표)이 남음');
 ok(/붉은 실선/.test(h0)&&/점선/.test(h0)&&/자국/.test(h0),'안내서에 새 약속(괴물 = 붉은 실선, 퇴마사 = 점선, 터진 자국은 다치지 않음)이 없음');}
/* ---------- v0.62 비소 연기와 독 웅덩이의 색 ---------- 둘 다 보라라 겹치면 구별되지 않았다.
   표의 값이 아니라 장판을 그리며 정말로 칠한 색을 모아서 본다(표만 고치고 연기 덩이에 박아 둔 색이 남는 것을 잡으려고) */
{
 meta.set.story=false;newGame('doctor',null,0,'normal','normal',7);G.queue.length=0;show(null);
 const purple=c=>/^#[0-9a-f]{6}$/i.test(c)&&zHsl(c)[1]>0.18&&zHsl(c)[0]>=240&&zHsl(c)[0]<335;
 const paint=(o,low)=>{const S=new Set();for(const k of ['fillStyle','strokeStyle']){let v='';Object.defineProperty(b,k,{configurable:true,get:()=>v,set:x=>{v=x;S.add(x);}});}
  const z=Object.assign({x:G.P.x+20,y:G.P.y+10,r:40,dmg:3,tick:0.5,tt:0,heal:0,life:4,max:8},o);ZBASE.clear();LOW=low;G.zones.length=0;G.zones.push(z);
  try{for(let i=0;i<3;i++){G.time+=0.4;drawZone(z);}}finally{LOW=false;G.zones.length=0;ZBASE.clear();for(const k of ['fillStyle','strokeStyle'])delete b[k];}return [...S];};
 for(const low of [false,true]){const t=low?'절약 모드: ':'',sm=paint({src:'arsenic',col:'#a070d0'},low),po=paint({kind:'pool',src:'toxpool',col:'#7a3aa0',slow:1},low);
  ok(sm.length>=(low?2:5)&&po.length>=(low?2:5),t+'칠한 색을 모으지 못함 '+sm.length+' · '+po.length);
  ok(!sm.some(purple),t+'비소 연기에 보라가 남음 '+sm.filter(purple).join());ok(po.some(purple),t+'독 웅덩이는 보라 그대로여야 함 '+po.join());}
 const g=new PX(24);SKART.arsenic(g);const ic=[...new Set(g.m.filter(Boolean))];ok(ic.length>5&&!ic.some(purple),'비소 연기 아이콘의 연기도 장판과 같은 색이어야 함(보라가 남음 '+ic.filter(purple).join()+')');
}
if(fails.length){console.log('FAIL zone_looks ('+fails.length+')\n  '+[...new Set(fails)].slice(0,60).join('\n  '));process.exitCode=1;}else console.log('PASS zone_looks');
