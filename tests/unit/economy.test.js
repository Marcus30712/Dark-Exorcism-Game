// v0.38 실링 줄이기(사용자 승인, 조선판과 다름): 떨어지는 확률 절반 · 돈주머니 +10% · 미끼 +15% · 처치 보너스 150마리 · 수련장 값 2배
meta.set.story=false;const fails=[];const ok=(c,m)=>{if(!c)fails.push(m);};
const go=(h,f)=>{newGame(h,null,0,'normal','normal',9);G.queue.length=0;show(null);if(f)f();recompute();G.items.length=0;};
// 1. 떨어지는 확률: 빵·복주머니는 그대로, 실링만 절반, v0.46 거기서 30% 더(사용자 승인)
{go('professor');const N=60000,c={};const D0=dropItem;dropItem=k=>{c[k]=(c[k]||0)+1;};for(let i=0;i<N;i++){const e=spawnEnemy('dokkaebi',G.P.x+500,G.P.y,{});e.elite=false;kill(e);G.enemies.length=0;G.gems.length=0;G.fx.length=0;G.queue.length=0;}dropItem=D0;
 const r=k=>(c[k]||0)/N;ok(Math.abs(r('coin')-.00875)<.0012,'실링 '+r('coin'));ok(Math.abs(r('tteok')-.006)<.0015,'빵 '+r('tteok'));ok(Math.abs(r('pouch')-.0018)<.0009,'복주머니 '+r('pouch'));}
// 2. 유물
ok(STATS.coinPlus.purse===0.1&&/실링 \+10%/.test(PD.purse.desc),'돈주머니 '+PD.purse.desc);ok(STATS.drop.bait===0.15&&/\+15%/.test(PD.bait.desc),'미끼 '+PD.bait.desc);
// 3. 줍기: 소수점까지 모아 설명대로(사냥꾼 +30%, 돈주머니 5단계 +50%)
const pick=n=>{const c0=G.coins;for(let i=0;i<n;i++){dropItem('coin',G.P.x,G.P.y);G.gems.length=0;G.enemies.length=0;G.spawnT=9;G.P.iframe=9;update(1/60);if(modal){G.queue.length=0;show(null);}}return G.coins-c0;};
go('professor');ok(pick(100)===100,'교수 100개 = 100');go('hunter');let v=pick(100);ok(v>=129&&v<=130,'사냥꾼 100개 = 130 ('+v+')');go('hunter',()=>{G.passives.purse=5;});v=pick(100);ok(v>=194&&v<=195,'사냥꾼+돈주머니 5 = 195 ('+v+')');ok(Number.isInteger(G.coins),'실링은 정수');
// 4. 출정 보상
go('professor');G.coins=0;G.stage=0;G.kills=1500;ok(runEarned(false)===10,'1500마리 = 10 ('+runEarned(false)+')');G.kills=44000;G.stage=9;v=runEarned(true);ok(v===293+135+150,'한 판 완주 보너스 '+v);
// 5. 수련장
{let t=0;for(const u of UPG)for(let l=0;l<u.max;l++)t+=u.cost(l);ok(t===4820,'수련장 모두 '+t);ok(UPG[0].cost(0)===60&&UPG.at(-1).cost(0)===440,'첫 단계 값');}
console.log(fails.length?'FAIL economy | '+fails.join(' | '):'PASS economy');if(fails.length)process.exitCode=1;
// v0.40 천칭자리(축복)도 절반: 실링을 주울 때마다 0.5실링 더. 세 겹이면 2.5배(예전 4배)
{const f=[];const ok4=(c,m)=>{if(!c)f.push(m);};
 ok4(STATS.coinPlus['@eopsin']===0.5,'천칭자리 한 겹 0.5 ('+STATS.coinPlus['@eopsin']+')');
 ok4(BLESS.eopsin.d.includes('0.5실링 더'),'천칭자리 설명에 0.5 ('+BLESS.eopsin.d+')');
 if(f.length){console.log('FAIL economy(천칭자리)\n  '+f.join('\n  '));process.exitCode=1;}else console.log('PASS economy(천칭자리)');}
