// v0.33 막 보스 대사: 등장·변신 두 번·죽음마다 세 마디 가운데 하나, 싸움은 멈추지 않고 판의 난수도 건드리지 않음
meta.set.story=false;const fails=[];const ok=(c,m)=>{if(!c)fails.push(m);};
const ids=STAGES.slice(0,10).map(s=>s.boss);let n=0;const seen=new Map();
for(const id of ids)for(const k of ['in','p2','p3','end']){const l=bossLines(id,k);ok(l.length===3&&new Set(l).size===3,id+'.'+k+' 세 마디 (지금 '+l.length+')');
 for(const t of l){n++;ok(t.length<=30,'너무 김: '+t);ok(!/[「」]/.test(t),'따옴표가 말풍선에: '+t);ok(!seen.has(t),'겹침: '+t);seen.set(t,id);}}
ok(n===120,'모두 120마디 (지금 '+n+')');
const fight=(id,mid)=>{newGame('professor',null,0,'normal','normal',11);G.queue.length=0;show(null);G.stage=Math.max(0,ids.indexOf(id));G.P.hp=G.P.maxHp=1e7;G.enemies.length=0;G.weapons.length=0;spawnBoss(id,!!mid);return mid?G.mid:G.boss;};
const tick=n=>{for(let i=0;i<n;i++){G.P.iframe=1e9;G.P.hp=G.P.maxHp;G.spawnT=9;update(1/60);if(modal){G.queue.length=0;show(null);}}};
for(const id of ids){
 const e=fight(id);ok(G.bossSay&&bossLines(id,'in').includes(G.bossSay.txt),id+' 등장 대사');
 const t0=G.st;tick(30);ok(G.st>t0,id+' 싸움이 멈추지 않음');tick(240);ok(!G.bossSay,id+' 말풍선이 사라짐');
 e.hp=e.maxHp*.69;tick(1);ok(G.morph&&G.bossSay&&bossLines(id,'p2').includes(G.bossSay.txt),id+' 첫 변신 대사');
 tick(100);ok(!G.morph&&G.bossSay,id+' 변신이 끝난 뒤에도 잠깐 남음');tick(200);
 e.hp=e.maxHp*.39;tick(1);ok(G.bossSay&&bossLines(id,'p3').includes(G.bossSay.txt),id+' 두 번째 변신 대사');tick(330);
 e.dead=true;bossDown(e);ok(G.bossSay&&bossLines(id,'end').includes(G.bossSay.txt),id+' 죽음 대사');G.enemies.length=0;render();ok(true,'');
}
// 무작위이고 바로 앞에 한 말은 되풀이하지 않음
{const s=new Set();let rep=0,last='';for(let i=0;i<40;i++){fight('dokchief');if(G.bossSay.txt===last)rep++;last=G.bossSay.txt;s.add(last);}ok(s.size===3,'세 마디가 다 나옴 '+s.size);ok(!rep,'같은 말을 연달아 하지 않음');}
// 판의 난수는 그대로
{const run=on=>{const f=bossLines;fight('jiha');const a=[rand(),rand()];return a.join();};const a=run(),b2=run();ok(a===b2,'같은 씨앗이면 같은 난수');}
ok(!/[^v]rand\(/.test(bossTalk.toString().replace(/vrand\(/g,'')),'그림 난수만 씀');
fight('yagwang',true);ok(!G.bossSay,'중간 보스는 말하지 않음');
{const e=fight('dokchief');e.taleN='딴 사람';G.bossSay=null;bossTalk(e,'p2');ok(!G.bossSay,'설화에서 다른 이름으로 나온 보스는 말하지 않음');}
fight('dokchief');nextStage();ok(!G.bossSay,'막이 바뀌면 지움');
console.log(fails.length?'FAIL boss_talk | '+fails.slice(0,12).join(' | '):'PASS boss_talk (120마디)');if(fails.length)process.exitCode=1;
