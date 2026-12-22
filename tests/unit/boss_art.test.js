// v0.8 보스 그림: 귀부인의 짐승 모습, 사냥개·박쥐·수레·바위·짝 록이 그림으로 보인다
meta.set.story=false;
const fails=[];const ok=(c,m)=>{if(!c)fails.push(m);};
for(const k of ['blackbeast','cart','boulder'])ok(TPL[k]&&TPL[k].length>=6&&TPL[k].every(r=>r.length===TPL[k][0].length),'몸틀 '+k+' 이 네모 격자');
for(const k of ['bk_beast','bk_cart','bk_boulder','bk_hound','bk_bat'])ok(ESPR[k]&&ESPR[k].n&&ESPR[k].f,'그림 '+k);
const fight=(st,id)=>{newGame('professor',null,0,'normal','normal',5);G.queue.length=0;show(null);G.stage=st;G.enemies.length=0;G.P.hp=G.P.maxHp=1e9;spawnBoss(id,false);const e=G.boss;e.x=G.P.x+60;e.y=G.P.y-20;e.hp=e.maxHp=1e12;e.ults=[];G.fx.length=0;G.ebul.length=0;G.warns.length=0;return e;};
const run=(e,k,sec,each)=>{e.act=k;BSK[k].start(e);let done=false;for(let i=0;i<60*sec&&!done;i++){done=!!BSK[k].tick(e,1/60);if(each)each(i);}return done;};
const runners=s=>G.fx.filter(f=>f.t==='runner'&&f.spr===s);
// 귀부인: 「검은 짐승」 동안만 짐승 모습
{const e=fight(1,'gumiho');const spr0=e.spr,left0=e.left;let seen=false;
 const done=run(e,'prowl',20,()=>{if(e.spr==='bk_beast')seen=true;});
 ok(seen,'검은 짐승 동안 짐승 그림을 씀');ok(done&&e.spr===spr0&&e.left===left0,'끝나면 원래 모습으로 ('+e.spr+')');
 e.act='prowl';BSK.prowl.start(e);BSK.prowl.tick(e,1/60);ok(e.spr==='bk_beast','다시 짐승');
 BSK.threeNames.start(e);ok(e.spr===spr0&&e.left===left0,'필살기에 끊겨도 원래 모습으로 ('+e.spr+')');
 BSK.threeNames.tick(e,1/60);ok(G.enemies.filter(c=>c.clone).length===2&&G.enemies.filter(c=>c.clone).every(c=>c.spr===spr0),'분신도 사람 모습');
 for(const k of ['languor','lockedDoor']){BSK.prowl.start(e);BSK[k].start(e);ok(e.spr===spr0,k+' 로 넘어가도 원래 모습');}}
// 사냥개
{const e=fight(2,'gangcheol');BSK.huntHorn.start(e);BSK.huntHorn.tick(e,1/60);ok(runners('bk_hound').length>=4,'사냥 나팔: 줄마다 사냥개 ('+runners('bk_hound').length+')');
 G.fx.length=0;BSK.wildHunt.start(e);BSK.wildHunt.tick(e,1/60);ok(runners('bk_hound').length>=7,'거친 사냥: 줄마다 사냥개 ('+runners('bk_hound').length+')');}
// 수레
{const e=fight(8,'saja');BSK.cart.start(e);BSK.cart.tick(e,1/60);ok(runners('bk_cart').length===1,'수레 그림 ('+runners('bk_cart').length+')');}
// 록: 바위와 짝
{const e=fight(7,'samdu');BSK.boulderDrop.start(e);BSK.boulderDrop.tick(e,1/60);ok(runners('bk_boulder').length===1,'떨어지는 바위 그림');
 G.fx.length=0;BSK.mate.start(e);for(let i=0;i<30;i++)BSK.mate.tick(e,1/60);ok(runners('samdu').length>=1,'짝 록이 날아가는 그림 ('+runners('samdu').length+')');ok(runners('bk_boulder').length>=1,'짝의 바위 그림');}
// 산의 왕: 무너지는 바위
{const e=fight(6,'jiha');BSK.hallCollapse.start(e);for(let i=0;i<20;i++)BSK.hallCollapse.tick(e,1/60);ok(runners('bk_boulder').length>=1,'궁전 바위 그림');}
// 박쥐
{const e=fight(9,'geuseunde');run(e,'batSwarm',1.2);ok(G.ebul.length>0&&G.ebul.every(q=>q.spr==='bk_bat'),'박쥐 떼 탄이 박쥐 그림 ('+G.ebul.length+')');
 const BD=(8+act2S(3.5))*G.mods.eBul;ok(G.ebul.every(q=>Math.abs(q.dmg-BD)<1e-6),'박쥐 피해는 기본 탄 그대로');}
// 그림은 움직이다 사라지고, 피해와 무관
{const e=fight(8,'saja');BSK.cart.start(e);BSK.cart.tick(e,1/60);const f=runners('bk_cart')[0]||{x:0};const x0=f.x;e.act=null;e.cd=99;
 for(let i=0;i<60*4;i++){G.P.iframe=9;update(1/60);if(modal)show(null);}
 ok(Math.abs(f.x-x0)>100,'수레 그림이 움직임 ('+Math.round(f.x-x0)+')');ok(runners('bk_cart').length===0,'지나가면 사라짐');ok(!('dmg' in f),'그림 자체에는 피해가 없음');}
console.log(fails.length?'FAIL boss_art ('+fails.length+')\n - '+fails.join('\n - '):'PASS boss_art');process.exitCode=fails.length?1:0;
