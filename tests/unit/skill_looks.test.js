// v0.31 잘 안 보이던 기술 15가지: 효과가 화면 목록(G.fx)이나 새 그림에 남고, 그림은 판의 난수를 건드리지 않으며, 피해는 그대로
meta.set.story=false;const fails=[];const ok=(c,m)=>{if(!c)fails.push(m);};
if(typeof LOOK==='undefined')ok(false,'LOOK 없음');else{
const start=(hero,ids,n=10)=>{newGame(hero,null,0,'normal','normal',7);G.queue.length=0;show(null);G.enemies.length=0;G.weapons.length=0;for(const i of ids)addWeapon(i);recompute();G.P.hp=G.P.maxHp=1e6;for(let i=0;i<n;i++){const e=spawnEnemy(STAGES[0].early[0],G.P.x+Math.cos(i)*40,G.P.y+Math.sin(i)*32,{novr:1});e.hp=e.maxHp=1e9;e.spd=0;}};
const run=(sec)=>{const seen={};for(let i=0;i<60*sec;i++){G.spawnT=9;G.P.iframe=1e9;update(1/60);if(modal){G.queue.length=0;show(null);}for(const f of G.fx)seen[f.t]=(seen[f.t]||0)+1;if(i%20===0)render();}return seen;};
for(const [h,id,T] of [['professor','decree',['stamp','scroll']],['doctor','toxins',['halo','puff']],['doctor','firstaid',['fat','puff']],['hunter','gunstock',['fat','crack']],['hunter','warden',['fat','stakes']]]){start(h,[id]);const f0=G.fx.length;let fat=0;const s={};for(let i=0;i<60*4;i++){G.spawnT=9;G.P.iframe=1e9;update(1/60);for(const f of G.fx){s[f.t]=1;if(f.fat)s.fat=1;}if(i%20===0)render();}for(const t of T)ok(s[t],id+' 효과 '+t+' ('+Object.keys(s)+')');}
{start('doctor',[]);castUlt();const s=new Set(G.fx.map(f=>f.t));ok(s.has('halo')&&s.has('puff'),'만병통치 효과 '+[...s]);render();}
{start('doctor',['revival']);run(0.5);const w=G.weapons[0];ok(w.ready,'소생술 준비됨');let n=0;const o=LOOK.ready;LOOK.ready=(...a)=>{n++;return o(...a);};G.P.iframe=0;render();ok(n===1,'준비된 소생술 표시 '+n);G.P.maxHp=100;G.P.hp=1;G.P.iframe=0;damagePlayer(500);ok(!G.over&&G.fx.some(f=>f.t==='pillar')&&G.fx.some(f=>f.t==='halo'),'되살아날 때 빛기둥');render();LOOK.ready=o;}
for(const k of ['ink','coin','pill','cup','blade'])ok(typeof LOOK.shot[k]==='function',k+' 탄 그림');
for(const k of ['kite','bug'])ok(typeof LOOK.spirit[k]==='function',k+' 소환물 그림');
// 그림은 판의 난수를 쓰지 않는다
{start('professor',['inkshot','raven']);run(1);const r0=RNG;let used=0;RNG=()=>{used++;return r0();};LOOK.decree();LOOK.toxins();LOOK.panacea();LOOK.revive();LOOK.stakes(0,0,50);render();RNG=r0;ok(!used,'그림이 판의 난수를 '+used+'번 씀');}
// 외침
ok(!/어명/.test(WD.decree.upd.toString()),'왕실 칙령의 외침이 조선판 말투');
}
console.log(fails.length?'FAIL skill_looks ('+fails.length+')\n  '+[...new Set(fails)].slice(0,25).join('\n  '):'PASS skill_looks');process.exitCode=fails.length?1:0;
