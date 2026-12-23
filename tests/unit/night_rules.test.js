// v0.25 끝없는 밤: 밤의 규칙 아홉(고르기·쌓임·효과), 새 이야기 셋, 이룰 수 없던 과업
const fails=[];const ok=(c,m)=>{if(!c)fails.push(m);};
if(typeof NIGHT==='undefined')ok(false,'NIGHT 없음');else{
 const ids=Object.keys(NIGHT);ok(ids.length===9,'규칙 아홉 ('+ids.length+')');
 const fresh=(sd=5,st=0)=>{meta.set.story=false;newGame('professor',null,0,'normal','normal',sd);G.queue.length=0;show(null);G.stage=st;G.P.hp=G.P.maxHp=1e7;G.enemies.length=0;};
 const step=(sec,f)=>{for(let i=0;i<60*sec;i++){G.P.hp=G.P.maxHp;G.P.iframe=1e9;update(1/60);if(f)f(i);if(modal&&modal!=='over'){G.queue.length=0;show(null);}}};
 // 1) 고르기: 셋이 보이고, 고르면 쌓이며, 고른 것은 다시 나오지 않음
 fresh();const got=[];for(let l=1;l<=9;l++){let done=0;openNight(()=>{done=1;});const n=pickFns.length;ok(n===Math.min(3,9-got.length),l+'번째 선택지 '+n);pickFns[0]();ok(done===1,'고르면 이어짐');ok(G.night.length===l&&new Set(G.night).size===l,'쌓임 '+G.night);got.push(G.night[l-1]);}
 {let done=0;openNight(()=>{done=1;});ok(done===1,'아홉을 다 고르면 창 없이 이어짐');}
 // 2) 끝없는 밤 흐름: 카드 → 규칙 → 1막부터, 배율은 예전 그대로
 fresh(7,9);const h0=G.mods.eHp,d0=G.mods.dmgIn;endlessCards()[0].f();ok(modal==='pick'&&G.loop===1,'끝없는 밤으로 → 규칙 고르기 (modal '+modal+')');const F0=pickFns.slice();F0[0]();ok(G.stage===0&&G.night.length===1,'고르면 제1막부터');ok(Math.abs(G.mods.dmgIn/d0-1.3)<1e-9&&Math.abs(G.mods.eHp/h0-1.9)<1e-9,'바퀴 배율 1.9·1.3 그대로');
 // 3) 효과
 const on=(id,sd,st)=>{fresh(sd,st);const b={xp:G.base.xpGain,might:G.base.might,regen:G.base.regen,coin:G.mods.coin,elite:G.mods.elite,cnt:G.mods.eCnt,ch:G.mods.choice,chest:G.mods.chestPlus||0};addNight(id);G.P.hp=G.P.maxHp=1e7;return b;};
 {const b=on('redmoon');ok(G.mods.elite===b.elite*2&&G.mods.chestPlus===b.chest+2,'붉은 달');}
 {const b=on('fog');ok(Math.abs(G.base.xpGain-b.xp-0.4)<1e-9&&G.mods.fogNight,'짙은 안개');let e='';try{render();}catch(x){e=x.message;}ok(!e,'안개 그리기 '+e);}
 {const b=on('hunger');ok(G.mods.noTteok&&G.P.regen>b.regen+1.9,'굶주린 밤 '+G.P.regen);}
 {on('storm');G.weapons.length=0;const e=spawnEnemy(STAGES[0].early[0],G.P.x+40,G.P.y);e.hp=e.maxHp=1e9;e.spd=0;let w=0;for(let i=0;i<60*20;i++){G.P.iframe=1e9;buildGrid();const n=G.warns.length;nightTick(1/60);if(G.warns.length>n)w++;for(const q of G.warns){q.t-=1/60;if(q.t<=0){q.dead=1;resolveWarn(q);}}G.warns=G.warns.filter(q=>!q.dead);}ok(w>=6&&w<=14,'벼락 예고 20초에 '+w+'번');ok(e.hp<1e9,'벼락이 괴물도 침');}
 {const b=on('masque',5,2);ok(Math.abs(G.mods.coin/b.coin-1.5)<1e-9,'실링 +50%');const own=new Set([...STAGES[2].early,...STAGES[2].late,STAGES[2].elite,STAGES[2].elite2]);let o=0,n=0;const s0=spawnEnemy;spawnEnemy=(id,...a)=>{n++;if(!own.has(id))o++;return s0(id,...a);};step(20);spawnEnemy=s0;ok(o/n>0.15&&o/n<0.6,'다른 막의 괴물 '+o+'/'+n);}
 {const b=on('hollow');ok(G.mods.eCnt===b.cnt*0.5,'괴물 수 절반');const e=spawnEnemy(STAGES[0].early[0],0,0,{novr:1});fresh();const f=spawnEnemy(STAGES[0].early[0],0,0,{novr:1});ok(Math.abs(e.maxHp/f.maxHp-2)<0.02&&e.xp>=f.xp*2-1,'한 마리 체력·경험치 2배 '+(e.maxHp/f.maxHp).toFixed(2)+' '+e.xp+'/'+f.xp);}
 {const b=on('hasty');ok(stageLen()===STAGE_T-30&&G.mods.choice===b.ch-1,'조급한 밤');G.midDone=true;G.st=STAGE_T-29;G.spawnT=9;update(1/60);ok(!!G.boss,'90초에 막 보스');}
 {on('hunters',6);G.st=MID_T;update(1/60);const a=G.mid;ok(!!a,'첫 중간 보스');bossDown(a);a.dead=true;G.enemies.length=0;for(let i=0;i<30&&!G.mid;i++)update(1/60);const c=G.mid;ok(!!c&&c!==a&&c.bossKind!==a.bossKind,'둘째 중간 보스 '+(c&&c.bossKind));G.st=STAGE_T+1;update(1/60);ok(!G.boss,'둘째를 잡기 전엔 막 보스 없음');if(c){bossDown(c);c.dead=true;}for(let i=0;i<30&&!G.boss;i++){G.P.iframe=9;update(1/60);if(modal)show(null);}ok(!!G.boss,'둘 다 잡으면 막 보스');}
 {const b=on('quiet');ok(Math.abs(G.base.might-b.might-0.25)<1e-9,'공격력 +25%');G.P.maxHp=1000;G.P.hp=300;updJW(1/60);ok(!G.helper,'조력자가 오지 않음');}
 // 4) 규칙이 없으면 예전과 같음
 fresh();ok(!G.night.length&&stageLen()===STAGE_T&&!G.mods.fogNight,'첫 출정에는 규칙 없음');
 // 5) 새 이야기
 meta.set.story=true;for(let l=1;l<=4;l++){newGame('professor',null,0,'normal','normal',5);G.queue.length=0;show(null);G.loop=l;G.stage=0;openStory('start');ok(l<=3?modal==='story'&&$('#storyText').textContent===NIGHT_STORY[l-1].t:modal!=='story',(l+1)+'바퀴 이야기 (modal '+modal+')');if(l<=3)ok($('#story').dataset.sc==='n'+l,'배경 n'+l);show(null);}
 for(const s of NIGHT_STORY)ok(!/[\u4e00-\u9fff]|십자가|성수/.test(s.t)&&s.t.length<=260,'이야기 글');
 let bad='';meta.set.story=false;for(const id of ids){on(id);try{G.time=1;render();hud();}catch(x){bad+=id+' '+x.message;}}ok(!bad,'화면 '+bad);
}
{const T=TASKS.find(t=>t.id==='allchar');ok(T.need===Object.keys(CHARS).length&&/여섯 퇴마사/.test(T.n),'과업 「'+T.n+'」 '+T.need+'명');}
if(fails.length){console.log('FAIL night_rules ('+fails.length+')\n  '+[...new Set(fails)].slice(0,25).join('\n  '));process.exitCode=1;}else console.log('PASS night_rules');
