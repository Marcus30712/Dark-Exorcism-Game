// v0.47.1 무기·기술을 모두 실제로 쓰게 해서 화면에 뜨는 글(알림·떠오르는 글)에 조선판 말이 없는지. 「훈민정음」과 윷놀이의 도·개·걸·윷·모가 남아 있었다
const fails=[];const ok=(c,m)=>{if(!c)fails.push(m);};
meta.set.story=false;const said=[];const t0=toast,b0=toastBig,u0=toastUlt;toast=(...a)=>{said.push(['알림',CUR,a[0]]);return t0(...a);};toastBig=(...a)=>{said.push(['알림',CUR,a[0]+' '+a[1]]);return b0(...a);};toastUlt=(...a)=>{said.push(['알림',CUR,a.join(' ')]);return u0(...a);};
let CUR='';const seen=new Set();
for(const id in WD){const d=WD[id];CUR=id;const cid=d.job&&CHARS[d.job]?d.job:Object.keys(CHARS).find(c=>CHARS[c].branches.some(B=>B.tiers.some(t=>t.skill===id)))||'professor';
 for(const evo of d.evoName&&!d.fuse?[false,true]:[false]){newGame(cid,null,0,'normal','normal',4);show(null);G.queue.length=0;G.weapons.length=0;G.weapons.push({id,lv:5,t:0,evo});recompute();
  for(let i=0;i<60*15;i++){G.P.hp=G.P.maxHp;G.P.iframe=9;G.queue.length=0;if(modal)show(null);if(i%30===0&&G.enemies.length<20)spawnEnemy('gwihwa',G.P.x+60,G.P.y+(i%5)*9);for(const e of G.enemies)e.hp=e.maxHp;update(1/60);
   for(const f of G.fx)if(f.t==='num'&&typeof f.v==='string'){const k=id+f.v;if(!seen.has(k)){seen.add(k);said.push(['떠오르는 글',id,f.v]);}}}}}
toast=t0;toastBig=b0;toastUlt=u0;
const BAD=/훈민|정음|윷|^[도개걸모]$|조선|부적|엽전|도깨비|굿|벼루/;
for(const [w,id,s] of said)if(BAD.test(String(s)))fails.push(w+' 「'+s+'」 ← '+id);
ok(said.some(x=>x[1]==='alphabet'),'알파벳 기술의 알림을 들음');ok(said.some(x=>x[1]==='dice'&&/^[1-5]$/.test(x[2])),'주사위는 나온 눈(1~5)을 보임');
if(fails.length){console.log('FAIL leftover_words\n  '+[...new Set(fails)].slice(0,20).join('\n  '));process.exitCode=1;}else console.log('PASS leftover_words (글 '+new Set(said.map(x=>x[2])).size+'가지)');
