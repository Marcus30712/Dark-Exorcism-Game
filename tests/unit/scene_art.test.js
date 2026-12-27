// 막 이야기의 배경 그림 23장(시작 10 · 끝 9 · 결말 1 · 끝없는 밤 3, v0.70부터 완성된 그림)과 퇴마사 20% 줄이기
const fs=require('fs'),zlib=require('zlib');meta.set.story=true;const fails=[];const ok=(c,m)=>{if(!c)fails.push(m);};
const KEYS=[...Array(10)].map((_,i)=>i+'s').concat([...Array(10)].map((_,i)=>i+'e'),['n1','n2','n3']);
// 그림이 서로 바뀌지 않게 하나하나 적어 둔다. tools/scenes/build.py 로 다시 그리면 SHOW=1 로 돌려 나온 줄을 붙인다
const HASH={"0s":"42616f21","1s":"fdfda261","2s":"a016061e","3s":"c8d2044a","4s":"8cd360d5","5s":"c2be66b0","6s":"64a4a905","7s":"9fa34747","8s":"91b4dbb6","9s":"a360dcc6","0e":"62f39b36","1e":"9e99662e","2e":"926b66eb","3e":"02ddfda3","4e":"e175e484","5e":"313fb102","6e":"3542599c","7e":"3945e110","8e":"eef814a1","9e":"d5c1093d","n1":"dd017c58","n2":"bb47088c","n3":"d2e0c15f"};
// 색 표가 있는 8비트 PNG를 푼다 → {w,h,m:[r,g,b]들}
const png=b=>{if(b.toString('latin1',1,4)!=='PNG')return null;let p=8,w=0,h=0,bits=0,type=0,pal=null;const z=[];while(p<b.length){const n=b.readUInt32BE(p),t=b.toString('latin1',p+4,p+8),d=b.subarray(p+8,p+8+n);if(t==='IHDR'){w=d.readUInt32BE(0);h=d.readUInt32BE(4);bits=d[8];type=d[9];}else if(t==='PLTE')pal=d;else if(t==='IDAT')z.push(d);p+=12+n;}
 if(type!==3||!pal)return null;const raw=zlib.inflateSync(Buffer.concat(z)),row=Math.ceil(w*bits/8),m=[];let up=Buffer.alloc(row);
 for(let y=0;y<h;y++){const f=raw[y*(row+1)],l=Buffer.from(raw.subarray(y*(row+1)+1,(y+1)*(row+1)));for(let x=0;x<row;x++){const a=x?l[x-1]:0,u=up[x],c=x?up[x-1]:0;let q=0;if(f===1)q=a;else if(f===2)q=u;else if(f===3)q=(a+u)>>1;else if(f===4){const e=a+u-c,A=Math.abs(e-a),B=Math.abs(e-u),C=Math.abs(e-c);q=A<=B&&A<=C?a:B<=C?u:c;}l[x]=(l[x]+q)&255;}up=l;for(let x=0;x<w;x++){const k=bits===8?l[x]:(l[x*bits>>3]>>(8-bits-(x*bits&7)))&((1<<bits)-1);m.push([pal[k*3],pal[k*3+1],pal[k*3+2]]);}}
 return {w,h,m};};
if(process.env.SHOW&&typeof SCENE_PNG!=='undefined')console.log('const HASH='+JSON.stringify(Object.fromEntries(KEYS.map(k=>[k,require('crypto').createHash('sha1').update(Buffer.from(SCENE_PNG[k],'base64')).digest('hex').slice(0,8)])))+';');
if(typeof SCENE_PNG==='undefined')ok(false,'SCENE_PNG 없음(완성된 그림이 게임 파일 안에 없다)');else{
 ok(Object.keys(SCENE_PNG).sort().join()===[...KEYS].sort().join(),'그림 이름표 '+Object.keys(SCENE_PNG));
 let bytes=0;const seen=new Map();for(const k of KEYS){const u=sceneURL(k),H='data:image/png;base64,';ok(u.startsWith(H),'게임 파일 안의 그림이 아님 '+k+' '+u.slice(0,30));if(!u.startsWith(H))continue;const b=Buffer.from(u.slice(H.length),'base64');bytes+=b.length;let q=null;try{q=png(b);}catch(e){ok(false,k+' 깨진 그림 '+e.message);}ok(HASH[k]===require('crypto').createHash('sha1').update(b).digest('hex').slice(0,8),k+' 다른 그림이 들어 있음(일부러 고쳤으면 HASH도 고친다)');ok(q&&q.w===200&&q.h===200&&q.m.length===40000,k+' 200×200 그림');if(!q)continue;
  const s=q.m.join();ok(new Set(q.m.map(String)).size>=24,k+' 색 '+new Set(q.m.map(String)).size);ok(!seen.has(s),k+' = '+seen.get(s));seen.set(s,k);
  // 글 종이에 가리지 않는 위쪽(40~130줄)에 밝은 것과 어두운 것이 함께 있어 무엇이 보이는지 알 수 있다
  const lum=([r,g,b])=>r*.3+g*.59+b*.11;const L=[];for(let y=40;y<130;y+=2)for(let x=45;x<155;x+=2)L.push(lum(q.m[y*200+x]));L.sort((a,b)=>a-b);const d=Math.round(L[Math.floor(L.length*.98)]-L[Math.floor(L.length*.05)]);ok(d>60,k+' 명암 차 '+d);}
 ok(bytes<260000,'그림 23장의 크기 '+bytes);ok(sceneURL('없음')==='','없는 그림은 빈 주소');
 // 끝없는 밤의 창
 newGame('professor',null,0,'normal','normal',7);show(null);for(const i of [1,2,3]){G.loop=i;G.stage=0;openStory('start');ok($('#story').dataset.sc==='n'+i,(i+1)+'번째 밤의 그림 '+$('#story').dataset.sc);show(null);}
 // 창에 이어짐
 newGame('hunter',null,0,'normal','normal',7);const bg=()=>String($('#story').style.backgroundImage||'');ok(modal==='story'&&$('#story').dataset.sc==='0s','1막 시작 그림 '+$('#story').dataset.sc);$('#storyOk').onclick();
 openStory('end');ok($('#story').dataset.sc==='0e','1막 끝 그림');$('#storyOk').onclick();G.stage=9;openStory('start');ok($('#story').dataset.sc==='9s','10막 시작 그림');ok($('#storyText').textContent.includes('사냥꾼')&&!$('#storyText').textContent.includes('교수'),'백작이 지금 직업을 부름: '+$('#storyText').textContent.slice(-40));$('#storyOk').onclick();
 openScene(endingPages('hunter'),()=>{});ok($('#scene').dataset.sc==='9e','결말 창 그림 '+$('#scene').dataset.sc);show(null);openScene([{eye:'',title:'',t:'가'}],()=>{});ok(!$('#scene').dataset.sc,'다른 장면 창에는 배경이 남지 않음');show(null);
}
// 퇴마사 크기
{let bad='';for(const c in CHARS)for(const L of [CHARS[c].look,...CHARS[c].branches.flatMap(b=>b.tiers.map(t=>t.look))]){const F=heroFrames(L),B=charSpr(L);if(Math.abs(F.stand.hgt/B.hgt-0.8)>0.03)bad+=c+' '+F.stand.hgt+'/'+B.hgt+' ';if(F.walk.length!==4||!F.breathe.n||!F.leanF.n||!F.leanB.f)bad+=c+' 동작 ';}ok(!bad,'싸움터 퇴마사 높이가 80% '+bad.slice(0,120));ok(charSpr(CHARS.professor.look).hgt===28,'창의 큰 그림은 그대로');}
if(fails.length){console.log('FAIL scene_art ('+fails.length+')\n  '+[...new Set(fails)].slice(0,25).join('\n  '));process.exitCode=1;}else console.log('PASS scene_art');
