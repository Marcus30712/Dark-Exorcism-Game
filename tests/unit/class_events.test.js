// v0.46 직업별 사건: 막 하나 걸러 내 직업 사건(교수 원고 · 의사 쓰러진 사람 · 사냥꾼 발자국 · 묘지기 열린 무덤), 나머지는 마차·가스등·도둑. 보상은 같고 놓쳐도 손해 없음. 실링 30% 덜 나옴
const fails=[];const ok=(c,m)=>{if(!c)fails.push(m);};
meta.set.story=false;
const OWN={professor:'pages',doctor:'sick',hunter:'track',gravedigger:'grave',photographer:'photo',acrobat:'hoops'};
const go=(c,k,st=0)=>{newGame(c,null,0,'normal','normal',5);show(null);G.queue.length=0;G.stage=st;G.anomAt=G.dkAt=G.traceAt=undefined;G.shrineN=2;G.skyAt=999;G.weapons.length=0;G.P.regen=0;if(k){G.st=30;evStart(k);}};
const tick=(sec,f)=>{for(let i=0;i<sec*60;i++){if(f&&f(i)===false)return;G.eliteT=99;G.spawnT=9;G.queue.length=0;if(modal)show(null);update(1/60);}};
const clear=()=>{G.enemies=G.enemies.filter(e=>e.evt);G.ebul.length=0;};
const watch=()=>{G.P.hp=G.P.maxHp*.5;return{hp:G.P.hp,c:G.coins,ev:G.rs.events||0};};
const won=(w,m)=>{ok(G.ev&&G.ev.done==='win',m+': 이김');ok((G.rs.events||0)===w.ev+1&&G.coins===w.c+5&&Math.abs(G.P.hp-w.hp-G.P.maxHp*.25)<G.P.maxHp*.04,m+': 보상 '+[G.rs.events,G.coins-w.c,G.P.hp-w.hp]);};
const lost=(w,m)=>{ok(!G.ev||G.ev.done==='lose',m+': 놓침');ok(G.coins===w.c&&!(G.rs.events||0),m+': 놓쳐도 손해 없음');};
// 1. 고르기: 첫 사건은 내 직업 것, 하나 걸러 하나, 남의 직업 사건은 안 나옴
for(const c in OWN){go(c);const s=[];for(let i=0;i<40;i++){const k=evPick();s.push(k);G.evLast=k;}
 ok(s[0]===OWN[c],c+' 첫 사건 '+s[0]);ok(s.filter(k=>k===OWN[c]).length===20,c+' 절반이 직업 사건 '+s.filter(k=>k===OWN[c]).length);ok(s.every((k,i)=>!i||k!==s[i-1]),c+' 잇달아 같은 사건 없음');
 ok(['coach','lamp','thief'].every(k=>s.includes(k)),c+' 마차·가스등·도둑도 나옴');ok(s.every(k=>!EVT[k].cls||EVT[k].cls===c),c+' 남의 사건 없음');}
// 2. 교수: 날리는 원고 다섯 장
go('professor','pages');{let w=watch(),ev=G.ev;ok(ev.L.length===5,'원고 다섯 장');const p0=ev.L.map(L=>[L.x,L.y]);tick(4,clear);ok(ev.L.some((L,i)=>Math.hypot(L.x-p0[i][0],L.y-p0[i][1])>12),'바람에 움직임');
 for(const L of ev.L){tick(.4,()=>{clear();G.P.x=L.x;G.P.y=L.y;});ok(L.on,'닿으면 주움');}won(w,'교수');}
go('professor','pages');{const w=watch();tick(31,()=>{clear();G.P.x=9999;});lost(w,'교수');}
// 3. 의사: 셋 가운데 둘을 살리면 성공, 늦으면 한 사람씩 놓침
go('doctor','sick');{const w=watch(),ev=G.ev;ok(ev.L.length===3,'쓰러진 사람 셋');for(const L of ev.L){tick(2.4,()=>{clear();G.P.x=L.x;G.P.y=L.y+4;});ok(L.on,'곁에 머물면 살아남');}won(w,'의사');ok(ev.prog===3,'셋 다 살림');}
go('doctor','sick');{const w=watch(),ev=G.ev;tick(17,()=>{clear();G.P.x=9999;});ok(ev.L.filter(L=>L.out).length===1&&!ev.done,'17초면 한 사람 놓침 '+ev.L.filter(L=>L.out).length);tick(8,()=>{clear();G.P.x=9999;});lost(w,'의사');}
go('doctor','sick');{const w=watch(),ev=G.ev;tick(17,()=>{clear();G.P.x=9999;});for(const L of ev.L.filter(L=>!L.out))tick(2.4,()=>{clear();G.P.x=L.x;G.P.y=L.y+4;});won(w,'의사(하나 놓치고 둘 살림)');}
// 4. 사냥꾼: 발자국 넷 → 현상수배 괴물 → 잡으면 성공. 괴물은 처치·도감에 섞이지 않음
go('hunter','track');{const w=watch(),ev=G.ev;ok(!ev.e&&ev.L.length===4,'발자국 넷, 괴물은 숨음');for(const L of ev.L){ok(!ev.e,'다 밟기 전에는 안 나옴');tick(.2,()=>{clear();G.P.x=L.x;G.P.y=L.y;});}
 ok(ev.e&&G.enemies.includes(ev.e),'괴물이 나타남');ok(!G.rs.seen.bounty&&!DOGAM_IDS.includes('bounty'),'도감에 세지 않음');G.P.hp=w.hp;hurt(ev.e,1e9);tick(.1,clear);won(w,'사냥꾼');}
go('hunter','track');{const w=watch();tick(41,()=>{clear();G.P.x=9999;});lost(w,'사냥꾼');}
go('hunter','track');{const L=G.ev.L;tick(.3,()=>{clear();G.P.x=L[2].x;G.P.y=L[2].y;});ok(!L[2].on,'차례를 건너뛸 수 없음');}
// 5. 묘지기: 무덤 셋을 덮는다. 열린 동안 죽은 자가 나온다
go('gravedigger','grave');{const w=watch(),ev=G.ev;ok(ev.L.length===3,'열린 무덤 셋');tick(5,()=>{G.ebul.length=0;G.P.iframe=9;G.P.hp=G.P.maxHp;});const n=G.enemies.filter(e=>e.kind==='gravedead').length;ok(n>=2&&n<=9,'죽은 자가 기어 나옴 '+n);
 w.hp=G.P.hp=G.P.maxHp*.5;for(const L of ev.L){tick(2.4,()=>{clear();G.enemies.length=0;G.P.x=L.x;G.P.y=L.y+4;});ok(L.on,'덮으면 닫힘');}won(w,'묘지기');}
go('gravedigger','grave');{const w=watch();tick(31,()=>{G.enemies.length=0;G.P.x=9999;});lost(w,'묘지기');}
// 5-2. 사진사(v0.48): 떠도는 유령 셋 곁에 머물러 찍는다. 유령은 천천히 움직인다
go('photographer','photo');{const w=watch(),ev=G.ev;ok(ev.L.length===3,'유령 셋');const p0=ev.L.map(L=>[L.x,L.y]);tick(2,clear);ok(ev.L.every((L,i)=>{const d=Math.hypot(L.x-p0[i][0],L.y-p0[i][1]);return d>4&&d<60;}),'떠돌되 멀리 가지 않음');for(const L of ev.L){tick(2,()=>{clear();G.P.x=L.x;G.P.y=L.y+4;});ok(L.on,'곁에 머물면 찍힘');}won(w,'사진사');}
go('photographer','photo');{const w=watch();tick(31,()=>{clear();G.P.x=9999;});lost(w,'사진사');}
// 5-3. 곡예사(v0.48): 불붙은 굴렁쇠 일곱을 차례로 지난다
go('acrobat','hoops');{const w=watch(),ev=G.ev;ok(ev.L.length===7&&!ev.e,'굴렁쇠 일곱');tick(.2,()=>{clear();G.P.x=ev.L[2].x;G.P.y=ev.L[2].y;});ok(!ev.L[2].on,'차례를 건너뛸 수 없음');for(const L of ev.L){tick(.2,()=>{clear();G.P.x=L.x;G.P.y=L.y;});ok(L.on,'지나면 꺼짐');}won(w,'곡예사');}
go('acrobat','hoops');{const w=watch();tick(25,()=>{clear();G.P.x=9999;});lost(w,'곡예사');}
// 6. 막 보스가 나오면 치움 · 막대 글 · 영어
for(const c in OWN){go(c,OWN[c]);tick(1,clear);let m='';try{render();}catch(e){m=e.message;}ok(!m,c+' 그리기 '+m);}
for(const c in OWN){go(c,OWN[c]);hud();ok(!$('#evbar').hidden&&!/undefined|NaN/.test($('#evbar').innerHTML),c+' 막대 '+$('#evbar').innerHTML);for(const L of G.ev.L){const o={x:L.x,y:L.y};pushOut(o,8);ok(Math.hypot(o.x-L.x,o.y-L.y)<1.5,c+' 자리가 장애물에 묻힘');}const e=G.ev.e;nextStage();ok(!G.ev,c+' 다음 막이면 치움');}
// 7. 실링 30% 줄이기: 나무통 35% → 24.5%, 줄어든 몫은 구슬로
{go('professor');const N=40000,c={};const D0=dropItem;dropItem=k=>{c[k]=(c[k]||0)+1;};for(let i=0;i<N;i++){kill({prop:1,x:0,y:0,kind:'pot'});G.gems.length=0;G.fx.length=0;G.enemies.length=0;}dropItem=D0;ok(Math.abs(c.coin/3/N-.245)<.01,'나무통 실링 '+c.coin/3/N);ok(Math.abs(c.tteok/N-.35)<.01&&Math.abs(c.pouch/N-.12)<.01,'나무통 빵·복주머니는 그대로 '+[c.tteok/N,c.pouch/N]);}
if(fails.length){console.log('FAIL class_events ('+fails.length+')\n  '+fails.slice(0,24).join('\n  '));process.exitCode=1;}else console.log('PASS class_events');
