// v0.44 한밤의 사건·숨은 막 과업 여덟, 도둑은 한 번 맞을 때 적어도 체력의 3%, 과업 보상 글의 이름이 진짜 이름과 같음
// @include tests/lib/tale_helpers.js
const fails=[];const ok=(c,m)=>{if(!c)fails.push(m);};meta.set.story=false;
const by=id=>TASKS.find(t=>t.id===id);
const want={ev10:['events',10,{coins:80}],ev_coach5:['ev_coach',5,{coins:60}],ev_lamp5:['ev_lamp',5,{coins:60}],ev_thief5:['ev_thief',5,{sk:1}],hid_train:['hid_train',1,{coins:100}],hid_ball:['hid_ball',1,{coins:100}],hid_house:['hid_house',1,{coins:100}],hid_all:['hid',3,{bn:1}]};
for(const id in want){const t=by(id);ok(t&&t.key===want[id][0]&&t.need===want[id][1]&&JSON.stringify(t.rw)===JSON.stringify(want[id][2]),id+' '+JSON.stringify(t));}
ok(TASKS.length===138&&new Set(TASKS.map(t=>t.id)).size===138,'과업 138가지: v0.52 마지막 전직 열둘, v0.77 · v0.79 · v0.83 곁가지 막 둘씩, v0.84 무너지는 성과 열 개의 문을 더함 ('+TASKS.length+')');
// 보상 글 = 진짜 이름
for(const t of TASKS)if(t.rw.unlock){const[k,id]=t.rw.unlock.split(':');const n=k==='w'?WD[id].name:k==='card'?CARDS[id].n:CHARS[id].name;ok(t.rwText.includes(n),t.id+' 보상 글 「'+t.rwText+'」 ≠ '+n);}
const go=()=>{newGame('professor',null,0,'normal','normal',5);show(null);G.queue.length=0;G.weapons.length=0;};
const win=k=>{G.st=30;G.boss=null;G.bossDone=false;G.ev=null;evStart(k);evEnd(true);G.ev=null;};
// 한 판 안에서 세고, 판이 끝나면 쌓인다
if(by('ev10')){meta.done=[];meta.stats={};go();for(let i=0;i<3;i++)win('coach');win('lamp');ok(V('ev_coach')===3&&V('ev_lamp')===1&&V('events')===4,'한 판 안에서 셈 '+[V('ev_coach'),V('ev_lamp'),V('events')]);
 G.ev=null;evStart('thief');evEnd(false);ok(V('ev_thief')===0&&V('events')===4,'놓친 것은 세지 않음');endGame(false);
 go();ok(V('ev_coach')===3,'다음 판에 이어짐 '+V('ev_coach'));const sk=meta.extra.sk||0;for(let i=0;i<2;i++)win('coach');for(let i=0;i<5;i++)win('thief');checkTasks();ok(meta.done.includes('ev_coach5')&&meta.done.includes('ev_thief5')&&meta.done.includes('ev10'),'마차 다섯·도둑 다섯·사건 열 '+meta.done);ok((meta.extra.sk||0)===sk+1,'물리기 +1');endGame(false);
 // 숨은 막: 셋을 한 판에
 const hid=(st)=>{G.stage=st;G.bossDone=true;hidGate(()=>{});pickFns[0]();hidEnd(true);G.hid=null;show(null);G.queue.length=0;};
 go();hid(2);hid(5);endGame(false);go();ok(V('hid')===2,'두 막까지의 기록 '+V('hid'));hid(HID.house.at);checkTasks();ok(['hid_train','hid_ball','hid_house'].every(i=>meta.done.includes(i)),'막마다 하나씩');ok(!meta.done.includes('hid_all'),'두 판에 나눠 깨면 「한 출정에서 셋」이 아님');endGame(false);
 go();hid(2);hid(5);hid(HID.house.at);checkTasks();ok(meta.done.includes('hid_all'),'한 판에 셋');endGame(false);}
// 도둑 3%
go();G.st=30;evStart('thief');{const e=G.ev.e;e.hp=e.maxHp=100000;hurt(e,1,0,0,0,true);ok(e.maxHp-e.hp>=2600&&e.maxHp-e.hp<=3400,'약한 한 방도 3%쯤 '+(e.maxHp-e.hp));const h=e.hp;hurt(e,20000,0,0,0,true);ok(h-e.hp>=17000,'센 한 방은 그대로 '+(h-e.hp));const o=spawnEnemy('gwihwa',0,0,{novr:1});o.hp=o.maxHp=100000;hurt(o,1,0,0,0,true);ok(o.maxHp-o.hp<=2,'다른 괴물에는 없음');}
if(fails.length){console.log('FAIL new_tasks ('+fails.length+')\n  '+fails.slice(0,24).join('\n  '));process.exitCode=1;}else console.log('PASS new_tasks');
