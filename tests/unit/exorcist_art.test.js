// v0.21 퇴마사 새 디자인: 직업마다 다른 몸(26×28), 44가지 차림이 모두 다르고, 걷기·숨쉬기·기울기 그림이 있으며, 판정은 그대로
const fails=[];const ok=(c,m)=>{if(!c)fails.push(m);};
if(typeof exGrid!=='function')ok(false,'exGrid 없음');else{
 const all=new Map(),sil={};const ink=r=>r.join('').replace(/\./g,'').length;let n=0;
 for(const cid in CHARS){const K=CHARS[cid];const Ls=[K.look,...K.branches.flatMap(b=>b.tiers.map(t=>t.look))];ok(Ls.length===13,cid+' 차림 '+Ls.length);
  Ls.forEach((L,i)=>{n++;ok(L.b===cid,cid+' '+i+' 몸 이름표 '+L.b);const g=charGrid(L);ok(g.length===28&&g.every(r=>r.length===26),cid+i+' 크기');const k=g.join('|');ok(!all.has(k),cid+i+' = '+all.get(k)+' 같은 그림');all.set(k,cid+i);ok(ink(g)>200,cid+i+' 칠한 칸 '+ink(g));
   if(!i)sil[cid]=g.map(r=>[...r].map(c=>c==='.'?0:1));
   const F=heroGrids(L);ok(F.walk.length===4&&new Set(F.walk.map(f=>f.join('|'))).size>=3,cid+i+' 걷기 그림');
   ok(['breathe','leanF','leanB'].every(q=>F[q].join('|')!==F.stand.join('|')),cid+i+' 숨쉬기·기울기');for(const f of [...F.walk,F.leanF,F.leanB,F.breathe])ok(Math.abs(ink(f)-ink(F.stand))<ink(F.stand)*0.1,cid+i+' 움직일 때 칸이 사라짐 '+ink(f)+'/'+ink(F.stand));});}
 ok(n===78,'차림 78가지: 퇴마사 여섯 × (처음 1 + 전직 10 + 마지막 전직 2) ('+n+')');
 const ids=Object.keys(sil);for(let a=0;a<ids.length;a++)for(let c=a+1;c<ids.length;c++){let x=0,u=0;for(let j=0;j<28;j++)for(let i=0;i<26;i++){const p=sil[ids[a]][j][i],q=sil[ids[c]][j][i];x+=p&q;u+=p|q;}ok(x/u<0.8,ids[a]+'·'+ids[c]+' 윤곽이 닮음 '+(x/u).toFixed(2));}
 newGame('hunter',null,0,'normal','normal',3);ok(G.P.r===undefined||G.P.r<=8,'맞는 범위 그대로 '+G.P.r);
 ok(typeof heroK==='function'&&(()=>{meta.set.ent=1;const a=heroK();meta.set.ent=2;const c=heroK();meta.set.ent=1;return a===1&&c===1.5;})(),'크기 설정 1배·1.5배');
}
if(fails.length){console.log('FAIL exorcist_art ('+fails.length+')\n  '+[...new Set(fails)].slice(0,20).join('\n  '));process.exitCode=1;}else console.log('PASS exorcist_art');
