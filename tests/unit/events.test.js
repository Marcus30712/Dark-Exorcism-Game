// v0.41 한밤의 사건: 막마다 30초쯤 한 번(마차 지키기·가스등 켜기·도둑 쫓기), 성공하면 보상, 실패해도 손해 없음
// @include tests/lib/tale_helpers.js
const fails=[];const ok=(c,m)=>{if(!c)fails.push(m);};
meta.set.story=false;
if(typeof EVT==='undefined'){console.log('FAIL events\n  EVT 없음');process.exitCode=1;}else{
const go=(k,st=0,mode='normal')=>{newGame('professor',null,0,'normal',mode,5);show(null);G.queue.length=0;G.stage=st;G.anomAt=G.dkAt=G.traceAt=undefined;G.shrineN=2;G.skyAt=999;G.weapons.length=0;if(k){G.st=30;evStart(k);}};
const tick=(sec,f)=>{for(let i=0;i<sec*60;i++){if(f&&f(i)===false)return;G.eliteT=99;G.spawnT=9;G.queue.length=0;if(modal)show(null);update(1/60);}};
const clear=()=>{G.enemies=G.enemies.filter(e=>e.evt);G.ebul.length=0;};
// 1. 때: 30초에 시작, 막마다 한 번, 같은 사건이 잇달아 나오지 않음, 원정에는 없음
go();G.spawnT=9;tick(29.5,clear);ok(!G.ev,'29.5초에는 아직 없음');tick(1,clear);ok(G.ev&&EVT[G.ev.k],'30초에 시작');
{let last=null,seen=new Set();for(let i=0;i<60;i++){const k=evPick();ok(k!==last,'잇달아 같은 사건 '+k);last=G.evLast=k;seen.add(k);}ok(['coach','lamp','thief'].every(k=>seen.has(k)),'세 사건이 모두 나옴');}   // v0.46 직업 사건이 더해짐(class_events)
go(null,0,'rush');tick(35,clear);ok(!G.ev&&G.evAt===undefined,'원정에는 없음');
go();nextStage();ok(G.evAt===30&&!G.ev,'다음 막에도 30초에 다시');
// 보상 재기
const watch=()=>{G.P.hp=G.P.maxHp*.5;return{hp:G.P.hp,c:G.coins,n:G.gems.length,ev:G.rs.events||0};};
const won=(w,m)=>{const x=G.gems.slice(w.n).reduce((s,g)=>s+g.v,0);ok((G.rs.events||0)===w.ev+1,m+': 이긴 수 +1');ok(Math.abs(G.P.hp-w.hp-G.P.maxHp*.25)<G.P.maxHp*.03,m+': 체력 25% 회복 '+(G.P.hp-w.hp));ok(G.coins===w.c+5,m+': 5실링 '+(G.coins-w.c));};
// 2. 마차: 곁에 있어야 나아감
go('coach');let w=watch(),t0=G.time;const need=G.P.next;let xp0=G.P.lvl;
tick(29,()=>{clear();if(!G.ev||G.ev.done)return false;G.P.x=G.ev.x;G.P.y=G.ev.y+20;});
ok(G.ev&&G.ev.done==='win','마차: 곁에 있으면 이김');ok(Math.abs(G.time-t0-20)<1,'마차: 20초쯤 걸림 '+(G.time-t0));won(w,'마차');
{const x=G.gems.reduce((s,g)=>s+g.v,0);ok(x>=need*.7&&x<=need*1.3,'구슬이 레벨 하나쯤 '+x+' / '+need);}
tick(4,clear);ok(!G.ev,'끝난 사건은 몇 초 뒤 치워짐');
go('coach');w=watch();G.P.regen=0;tick(31,()=>{clear();G.P.x=9999;G.P.y=9999;});ok(!G.ev||G.ev.done==='lose','마차: 멀리 있으면 놓침');ok(G.coins===w.c&&G.P.hp>=w.hp&&!(G.rs.events||0),'놓쳐도 손해 없음');
// 마차에 괴물이 붙으면 마차 체력이 준다
go('coach');clear();for(let i=0;i<6;i++)spawnEnemy('gwihwa',G.ev.x,G.ev.y,{novr:1,spd:0});tick(3);ok(G.ev.hp<100&&G.ev.hp>0,'괴물 여섯이 3초 붙음 → 마차 체력 '+G.ev.hp);
// 3. 가스등: 세 곳, 1초씩, 켜진 등 둘레 괴물이 느려짐
go('lamp');w=watch();ok(G.ev.L.length===3,'가스등 셋');for(const L of G.ev.L){const o={x:L.x,y:L.y};pushOut(o,8);ok(Math.hypot(o.x-L.x,o.y-L.y)<1.5,'가스등이 장애물에 묻힘');}
{const e0=G.ev;for(const L of e0.L){tick(1.3,()=>{clear();G.P.x=L.x;G.P.y=L.y+6;});ok(L.on,'1초쯤 서 있으면 켜짐');if(!e0.done){const e=spawnEnemy('gwihwa',L.x+20,L.y,{novr:1});update(1/60);update(1/60);ok(e.slow>0,'켜진 등 둘레의 괴물이 느려짐');}}ok(e0.done==='win','셋 다 켜면 이김');won(w,'가스등');}
go('lamp');tick(31,()=>{clear();G.P.x=9999;});ok(!G.ev||G.ev.done==='lose','가스등: 30초가 지나면 끝');
// 4. 도둑: 달아나고, 해치지 않고, 쓰러뜨리면 이김, 20초면 사라짐, 도감에 없음
go('thief');w=watch();{const e=G.ev.e;ok(e&&e.evt&&G.enemies.includes(e),'도둑은 때릴 수 있는 괴물');const d0=Math.hypot(e.x-G.P.x,e.y-G.P.y);G.P.x=e.x+20;G.P.y=e.y;tick(1,clear);ok(Math.hypot(e.x-G.P.x,e.y-G.P.y)>25,'다가가면 달아남');
 const h=G.P.hp;G.P.regen=0;tick(1,()=>{clear();G.P.x=e.x;G.P.y=e.y;});ok(G.P.hp>=h,'닿아도 다치지 않음');G.P.hp=w.hp;hurt(e,1e9);tick(.1,clear);ok(G.ev.done==='win','쓰러뜨리면 이김');ok(G.coins===w.c+5,'도둑: 5실링');ok(!G.rs.seen.gobthief&&!DOGAM_IDS.includes('gobthief'),'도감에는 세지 않음');}
go('thief');{const e=G.ev.e,k=G.kills;tick(21,clear);ok(e.dead&&(!G.ev||G.ev.done==='lose'),'20초면 달아남');ok(G.kills===k,'달아난 것은 처치로 세지 않음');}
// 5. 막 보스가 나오거나 막이 끝나면 치운다
go('coach');G.st=119.9;G.midDone=true;G.mid=null;tick(1,()=>{G.enemies=G.enemies.filter(e=>e.boss);});ok(!G.ev,'막 보스가 나오면 사건을 거둠');
go('thief');{const e=G.ev.e;nextStage();ok(!G.ev&&!G.enemies.includes(e),'다음 막으로 가면 없음');}
// 6. 켜고 끄기와 상관없이 창이 열린 동안은 멈춤 · 위쪽 막대 글
go('coach');hud();ok(!$('#evbar').hidden&&/마차/.test($('#evbar').innerHTML),'위쪽에 사건 막대 '+$('#evbar').innerHTML);G.ev=null;hud();ok($('#evbar').hidden,'사건이 없으면 막대도 없음');
if(fails.length){console.log('FAIL events ('+fails.length+')\n  '+fails.slice(0,20).join('\n  '));process.exitCode=1;}else console.log('PASS events');}
