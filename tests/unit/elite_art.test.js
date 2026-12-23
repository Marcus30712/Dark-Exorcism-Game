// v0.48 엘리트 스물의 새 그림: 중간 보스 넓이의 절반쯤 · 장면 셋(걷기 둘 + 행동) · 오른쪽을 봄 · 판정과 수치는 그대로
const fails=[];const ok=(c,m)=>{if(!c)fails.push(m);};
const px=s=>{const x=s.n.getContext('2d');return s.w*s.hgt;};
const R0={geolgwi:0,gaekgwi:0};
let sum=0,n=0;
STAGES.slice(0,10).forEach((s,i)=>{for(const id of [s.elite,s.elite2]){
  const f=ESPR2[id];ok(f&&f.length===3,id+' 장면 셋');if(!f)continue;
  ok(typeof BIGEL!=='undefined'&&BIGEL.has(id),id+' 큰 그림 표');
  ok(ESPR[id]===f[0],id+' 도감 그림도 같은 그림');
  const m=ESPR[s.mid],k=f[0].w*f[0].hgt/(m.w*m.hgt);sum+=k;n++;
  ok(k>.33&&k<.66,id+' 넓이가 중간 보스의 '+k.toFixed(2)+'배');
  ok(f[0].n!==f[1].n&&f[1].n!==f[2].n,id+' 장면이 서로 다름');
}});
ok(n===20&&Math.abs(sum/n-.5)<.06,'평균 넓이 절반: '+(sum/n).toFixed(2));
ok(ESPR2.samdugumi2&&ESPR2.samdugumi2.length===3&&ESPR2.samdugumi2[0].w===ESPR2.samdugumi[0].w&&ESPR2.samdugumi2[0]!==ESPR2.samdugumi[0],'다시 일어난 도굴꾼도 새 그림');
// 장면: 덤비기 앞·덤비는 중이면 행동 그림
G=null;newGame('professor',null,0,'normal');G.queue.length=0;show(null);G.enemies.length=0;
const e=spawnEnemy('heukho',G.P.x+60,G.P.y);G.time=.1;ok(eliteFrame(e)===0,'걷기');e.cs='wind';ok(eliteFrame(e)===2,'덤비기 앞');e.cs='dash';ok(eliteFrame(e)===2,'덤비는 중');e.cs=null;G.time=.3;ok(eliteFrame(e)===1,'걷기 둘째');
// 그리기: 배율은 늘 1(엘리트 배율·「2배」 설정과 무관), 오른쪽으로 갈 때 뒤집지 않음
const rec=[];const dI=b.drawImage;b.drawImage=function(...a){rec.push(a);return dI.apply(this,a);};
for(const id of ['heukho','samjokgu','gaekgwi','tanju'])for(const big of [1,2]){meta.set.ent=big;resize();G.enemies.length=0;const q=spawnEnemy(id,G.P.x+40,G.P.y);q.elite=true;q.vx=5;rec.length=0;render();
  const all=ESPR2[id],c=rec.find(a=>all.some(s=>a[0]===s.n||a[0]===s.f));ok(c,id+' 그려짐');if(!c)continue;
  const s=all.find(s=>a0(s,c));ok(c[3]===s.w+2*(s.pad||0),id+' 배율 1: '+c[3]+'/'+s.w);ok(c[0]===s.n,id+' 오른쪽으로 갈 때 그대로');
  q.vx=-5;rec.length=0;render();ok(rec.some(a=>all.some(s=>a[0]===s.f)),id+' 왼쪽이면 뒤집음');}
function a0(s,c){return s.n===c[0]||s.f===c[0];}
b.drawImage=dI;meta.set.ent=1;resize();
// 맞는 범위·체력은 그대로
const RR={};for(const s of STAGES.slice(0,10))for(const id of [s.elite,s.elite2]){G.enemies.length=0;RR[id]=spawnEnemy(id,G.P.x+90,G.P.y).r;}
ok(Object.values(RR).every(r=>r<=14),'맞는 범위 '+JSON.stringify(RR));console.log(process.env.SHOW?JSON.stringify(RR):'');
if(fails.length){console.log('FAIL elite_art\n  '+fails.slice(0,30).join('\n  '));process.exitCode=1;}else console.log('PASS elite_art');
