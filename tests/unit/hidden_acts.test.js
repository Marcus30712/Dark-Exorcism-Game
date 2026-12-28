// v0.42 숨은 막(v0.77 곁가지 막): 선술집 뒤 「들어간다/지나친다」 → 유령 열차 · 가면무도회 · 뒤집힌 저택의 규칙. 이기면 상과 체력 가득, 져도 손해 없이 다음 막
// v0.77: 저택이 9막 뒤에서 5막 뒤로 옮겨 읽는 자리와 이름만 바꿨다(문 · 상 · 체험판은 side_frame 시험)
// @include tests/lib/tale_helpers.js
const fails=[];const ok=(c,m)=>{if(!c)fails.push(m);};meta.set.story=false;
if(typeof HID==='undefined'){console.log('FAIL hidden_acts\n  HID 없음');process.exitCode=1;}else{
const go=(st,mode='normal')=>{newGame('professor',null,0,'normal',mode,5);show(null);G.queue.length=0;G.weapons.length=0;G.stage=st;G.bossDone=true;G.st=120;G.P.x=500;G.P.y=-300;};
const tick=(sec,f)=>{for(let i=0;i<sec*60;i++){if(!G.hid)return;if(f&&f(i)===false)return;G.queue.length=0;if(modal){return;}update(1/60);}};
const safe=()=>{G.P.iframe=9;G.enemies.length=0;G.ebul.length=0;};
const enter=st=>{go(st);$('#tavGo').onclick();ok(modal==='pick'&&pickFns.length===2,(st+1)+'막 뒤 고르는 창 ('+modal+')');pickFns[0]();};
// 1. 문이 열리는 때
for(let st=0;st<9;st++){go(st);$('#tavGo').onclick();const h=/곁가지 막/.test($('#pickEye').textContent);ok(h===Object.values(HID).some(q=>q.at===st),(st+1)+'막 뒤 곁가지 막 '+h);}
ok(HID.train.at===2&&HID.house.at===4&&HID.ball.at===5,'세 방의 자리');
go(2);$('#tavGo').onclick();pickFns[1]();ok(!G.hid&&modal==='pick'&&/갈림길/.test($('#pickTitle').textContent),'지나치면 갈림길로 ('+$('#pickTitle').textContent+')');
go(8);if(hidAt(8)){$('#tavGo').onclick();pickFns[1]();ok(G.stage===9,'9막 뒤 지나치면 10막');}
go(2);G.loop=1;$('#tavGo').onclick();ok(/갈림길/.test($('#pickTitle').textContent),'끝없는 밤 2바퀴째에는 없음');
{const f=fullOn;fullOn=()=>false;go(2);hidGate(()=>{ok(true);G._g=1;});ok(G._g===1&&!G.hid,'체험판에는 없음');fullOn=f;}
// 2. 들어갈 때와 나올 때: 자리·상자·체력
go(2);G.anom={id:'flip',x:0,y:0,t:0,prog:0,need:9};G.anomAt=30;hidGate(()=>{});pickFns[0]();update(1/60);ok(!G.anom&&!G.shrine,'바깥 막의 괴이가 따라 들어오지 않음');
enter(2);ok(G.hid&&G.hid.k==='train'&&modal===null,'유령 열차');ok(G.P.x===0&&G.enemies.length===0,'방 한가운데');ok(obstAt(9,9)===null,'장애물 없음');hud();ok(/굴다리/.test($('#evbar').innerHTML)&&$('#clock').textContent==='1:00'||/00:59|01:00|1:00|0:5/.test($('#clock').textContent),'시계 '+$('#clock').textContent);
G.P.x=9999;tick(.05,safe);ok(Math.abs(G.P.x)<=HID.train.hw,'지붕 밖으로 나가지 못함 '+G.P.x);
// 3. 열차: 굴다리에 부딪히면 다치고, 빈 곳이면 괜찮고, 1분 버티면 이김
{let seen=0,hit=0,b0=null;const P=G.P;P.regen=0;tick(61,()=>{G.enemies.length=0;const B=G.hid.bridges;for(const b of B)if(!b._s){b._s=1;seen++;}const b=B.find(b=>!b.past);P.x=b?b.gap:0;P.y=0;P.hp=P.maxHp;P.iframe=0;return !G.hid.done;});ok(seen>=7&&seen<=10,'굴다리 '+seen+'번');ok(G.hid&&G.hid.done==='win','1분 버티면 이김');}
{const w=G.P.maxHp;G.P.hp=3;tick(5,safe);ok(!G.hid&&modal==='bless','이기면 가호 고르기 ('+modal+')');ok(G.P.hp===G.P.maxHp,'체력 가득');ok(G.P.x===500&&G.P.y===-300,'원래 자리');blessPick[0]();ok(modal==='pick'&&/갈림길/.test($('#pickTitle').textContent),'가호 뒤 갈림길');ok(Object.keys(G.bless).length===1&&G.rs.hid===1,'가호 하나');pickFns[0]();ok(G.stage===3&&!G.hid,'4막으로');}
enter(2);{const P=G.P;P.regen=0;P.hp=P.maxHp;const h0=P.hp;tick(12,()=>{G.enemies.length=0;const b=G.hid.bridges.find(b=>!b.past);P.x=b?(b.gap>0?-90:90):0;P.y=0;return P.hp===h0;});ok(P.hp<h0&&P.hp>h0*.6,'막힌 곳이면 다침 '+P.hp+'/'+h0);}
// 4. 쓰러져도 끝나지 않음: 들어올 때 체력으로, 부활도 쓰지 않음
go(2);G.P.hp=G.P.maxHp*.5;{const h=G.P.hp;G.P.revive=1;G.P.regen=0;$('#tavGo').onclick();pickFns[0]();G.P.hp=2;G.P.iframe=0;G.P.shieldCd=0;damagePlayer(500);ok(!G.over&&G.hid.done==='lose'&&G.P.hp>0,'쓰러져도 게임이 끝나지 않음');ok(G.P.revive===1,'부활을 쓰지 않음');tick(5,safe);ok(!G.hid&&modal==='pick','가호 없이 갈림길 ('+modal+')');ok(Math.abs(G.P.hp-h)<1,'들어올 때 체력 '+G.P.hp+'/'+h);ok(Object.keys(G.bless).length===0,'가호 없음');}
// 상자는 남는다
go(2);G.items=[{k:'chest',x:510,y:-300},{k:'coin',x:0,y:0}];$('#tavGo').onclick();pickFns[0]();ok(G.items.length===0,'방 안에는 바깥 물건이 없음');G.P.hp=1;G.P.iframe=0;hidEnd(false);tick(5,safe);ok(G.items.some(i=>i.k==='chest'&&i.x===510),'줍지 않은 상자가 그대로');
// 5. 가면무도회: 단서가 셋 다 다르고, 진짜를 1.5초 지목하면 찾음, 틀리면 괴물. v0.78부터 이기는 법은 셋 찾기가 아니라 무희를 쓰러뜨리기(승인된 설계. 음악과 무희는 side_dancer)
enter(5);ok(G.hid.k==='ball','가면무도회');{const seen=new Set();for(let r=0;r<3;r++){const h=G.hid;ok(h.C.length>=8&&h.C.filter(c=>c.fake).length===1,'가짜는 하나');seen.add(h.clue);const w=h.C.find(c=>!c.fake);if(r===0){let n=0;tick(2,()=>{const k=G.enemies.length;G.P.iframe=9;G.P.x=w.x;G.P.y=w.y;G.ebul.length=0;return !w.bad;});ok(w.bad&&G.enemies.length>=6,'틀리면 괴물 한 무리 '+G.enemies.length);}
 const f=h.C.find(c=>c.fake);tick(3,()=>{safe();G.P.x=f.x;G.P.y=f.y;return h.found===r;});ok(h.found===r+1,'찾음 '+h.found);tick(3.3,safe);}ok(seen.size===3,'단서 셋이 서로 다름 '+[...seen]);ok(G.hid&&!G.hid.done,'찾기만으로는 끝나지 않음');sideLose(G.hid.boss,2);ok(!G.hid||G.hid.done==='win','무희를 쓰러뜨리면 이김');}
enter(5);tick(61,()=>{safe();G.P.x=0;G.P.y=0;return !G.hid.done;});ok(G.hid.done==='lose','시간이 다 되면 놓침');
// 6. 뒤집힌 저택: 열쇠 셋 → 문
enter(4);ok(G.hid.k==='house','뒤집힌 저택');{const h=G.hid;ok(h.K.length===3&&h.K.every(k=>Math.hypot(k.x,k.y)>=110),'열쇠 셋이 떨어져 있음');for(let i=0;i<3;i++)for(let j=0;j<i;j++)ok(Math.hypot(h.K[i].x-h.K[j].x,h.K[i].y-h.K[j].y)>=110,'열쇠끼리 떨어짐');G.P.x=h.door.x;G.P.y=h.door.y;tick(.2,safe);ok(!h.done,'열쇠 없이는 문이 안 열림');for(const k of h.K){G.P.x=k.x;G.P.y=k.y;tick(.1,safe);}ok(h.found===3,'열쇠 셋');G.P.x=h.door.x;G.P.y=h.door.y;tick(.2,safe);ok(h.done==='win','문으로 나가면 이김');{const c=G.coins;tick(5,safe);ok(modal==='pick'&&/갈림길/.test($('#pickTitle').textContent)&&G.coins===c+10,'5막 뒤는 가호 대신 실링 10, 곧장 갈림길 ('+modal+' '+(G.coins-c)+')');}pickFns[0]();ok(G.stage===5,'6막으로 ('+G.stage+')');}
// 7. 배경음
ok(bgmWanted({G:{hid:{k:'ball'},stage:5},vol:60}).id==='h02'&&bgmAhead('h02',true)==='s07','숨은 막 곡과 그다음 곡');
if(fails.length){console.log('FAIL hidden_acts ('+fails.length+')\n  '+fails.slice(0,25).join('\n  '));process.exitCode=1;}else console.log('PASS hidden_acts');}
