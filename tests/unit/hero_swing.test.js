// v0.35 퇴마사 공격 모션: 무기마다 정해진 동작 · 한 번에 하나 · 판(난수·피해·재사용 대기)은 그대로
meta.set.story=false;const fails=[];const ok=(c,m)=>{if(!c)fails.push(m);};
const kinds=new Set(['swing','thrust','shoot','throw','spin','up','push']);
// 1. 표
const NOPE=['raven','hound','revival','lampring','folio','constable','vermin','beaters','horn','diggers','plate','magiclantern','dropshutter','soulplate','longcloth','posneg','ribbons','fourknives','dancingknives','carbolic','posse']; // 스스로 움직이거나 늘 켜져 있는 것
for(const id in WD){const m=hmOf(id);if(NOPE.includes(id)){ok(!m,id+'는 동작이 없어야 함');continue;}ok(m&&kinds.has(m[0]),id+' 동작 '+(m&&m[0]));if(m&&m[0]!=='push')ok(HM_ART[m[1]],id+' 든 물건 그림 '+m[1]);}
ok(hmOf('spade')[0]==='swing'&&hmOf('bonesaw')[0]==='swing'&&hmOf('scalpel')[0]==='swing'&&hmOf('gunstock')[0]==='swing','휘두르기');
ok(hmOf('umbrella')[0]==='thrust'&&hmOf('shotgun')[0]==='shoot'&&hmOf('revolver')[0]==='shoot','찌르기·쏘기');
ok(['pill','reagent','oilcan','trap','dice'].every(k=>hmOf(k)[0]==='throw'),'던지기');ok(hmOf('lantern')[0]==='spin','돌리기');
ok(['latin','warrant','decree','toxins','mark'].every(k=>hmOf(k)[0]==='up'),'기술은 치켜들기');
// 2. 발동
const hsStart=(cid,ids)=>{newGame(cid,null,0,'normal','normal',9);G.queue.length=0;show(null);G.P.hp=G.P.maxHp=1e7;G.enemies.length=0;G.weapons.length=0;for(const id of ids)addW(id);spawnEnemy('dokkaebi',G.P.x+40,G.P.y,{});for(const e of G.enemies){e.hp=e.maxHp=1e9;e.spd=0;}};
function addW(id){G.weapons.push({id,lv:5,t:0});}
const hsRun=(n,f)=>{for(let i=0;i<n;i++){G.P.iframe=1e9;G.spawnT=9;update(1/60);if(modal){G.queue.length=0;show(null);}if(f)f(i);}};
for(const [c,id] of [['gravedigger','spade'],['gravedigger','lantern'],['gravedigger','oilcan'],['doctor','bonesaw'],['doctor','pill'],['hunter','shotgun'],['hunter','gunstock'],['professor','umbrella'],['professor','watch'],['professor','warrant']]){
 hsStart(c,[id]);let seen=0,first=null,er='';hsRun(420,()=>{if(G.hm){seen++;first=first||G.hm;}try{drawHero();}catch(e){er=e.message;}});ok(first&&first.m===hmOf(id)[0],id+' 쓸 때 동작이 나옴 '+(first&&first.m));ok(seen<400,id+' 끝나면 멈춤 '+seen);ok(!er,id+' 그리기 '+er);}
// 3. 한 번에 하나, 여럿이면 돌아가며
hsStart('gravedigger',['spade','lantern','oilcan']);{const s=new Set();hsRun(900,()=>{ok(!G.hm||G.hm.t<=G.hm.max,'시간');if(G.hm)s.add(G.hm.id);});ok(s.size===3,'세 무기가 돌아가며 보임 '+[...s]);}
// 4. 필살기
hsStart('professor',[]);castUlt();ok(G.hm&&G.hm.m==='up'&&G.hm.max>=.55,'필살기는 치켜들기');
// 5. 판은 그대로: 동작을 끈 것과 켠 것의 결과가 같음
{const play=on=>{HM_ON=on;hsStart('gravedigger',['spade','lantern','oilcan','cofflid']);G.kills=0;let h='';hsRun(900);h=[G.P.x,G.P.y,rand(),G.enemies.map(e=>Math.round(e.hp)+':'+Math.round(e.x)).join()].join('|');HM_ON=true;return h;};ok(play(true)===play(false),'동작을 켜고 끈 판이 같음');}
for(const f of [heroMotion,hmPick,drawHeroMotion])ok(!/(^|[^v])rand\(/.test(f.toString()),'판의 난수를 쓰지 않음');
nextStage();ok(!G.hm,'막이 바뀌면 지움');
// 6. 묘지기가 삽을 휘두르는 동안 등에 삽이 하나 더 있지 않음
{const L=CHARS.gravedigger.look;ok(exFrames({...L,item:'none'},true).stand.join()!==exFrames({...L,item:'none',bare:1},true).stand.join(),'등의 삽을 뺀 그림');}
console.log(fails.length?'FAIL hero_swing | '+[...new Set(fails)].slice(0,14).join(' | '):'PASS hero_swing');if(fails.length)process.exitCode=1;
