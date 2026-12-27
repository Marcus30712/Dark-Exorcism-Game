// 시작 화면 배경(v0.12 · v0.71): 움직이는 하늘 앞에 새로 그린 도시와 성. 달은 제목과 겹치지 않고, 어떤 너비에서도 그림이 끊기지 않는다
const fsT=require('fs'),zlib=require('zlib');const fails=[];const ok=(c,m)=>{if(!c)fails.push(m);};
ok(typeof titleMoon==='function','titleMoon(가로, 세로)');
if(typeof titleMoon==='function'){
 for(const [w,h] of [[195,422],[180,390],[240,520]]){const m=titleMoon(w,h);
  ok(m.x-m.r>w*0.785&&m.x+m.r<w,'세로 화면 '+w+'x'+h+': 달이 제목 글자 오른쪽 바깥 x='+m.x+' r='+m.r);
  ok(m.y-m.r>h*0.06&&m.y+m.r<h*0.26,'세로 화면: 달이 시계줄 아래, 퇴마사 카드 위 y='+m.y+' r='+m.r);
  ok(m.r>=14,'세로 화면: 달이 충분히 큼 r='+m.r);}
 // v0.71 태블릿(세움): 윗줄 단추 위가 넉넉히 비면 달을 그리로 올린다(영어 제목이 넓어 옆자리에서는 겹친다)
 {const m=titleMoon(205,295,66,55),q=titleMoon(205,295,66,20);ok(m.y+m.r<55&&m.y-m.r>2,'빈 위쪽에 달 y='+m.y);ok(q.y-q.r>=66,'위가 좁으면 그대로 윗줄 아래 y='+q.y);}
 // 제목 글자의 오른쪽 끝(edge)을 알면 달은 그 바깥에(좁으면 화면 밖으로 조금 나간다)
 {const m=titleMoon(225,225,15,20,186);ok(m.x-m.r>186&&m.x<225,'달이 제목 오른쪽 바깥 x='+m.x+' r='+m.r);const q=titleMoon(160,284,24,0,150);ok(q.x-q.r>=150&&q.x-q.r<160-4,'좁은 화면에서는 글자를 비키고 달의 왼쪽만 보임 x='+q.x);}
 for(const [w,h] of [[480,300],[640,400],[400,225]]){const m=titleMoon(w,h);
  ok(m.x-m.r*2.6>w*0.68,'가로 화면 '+w+'x'+h+': 달과 달무리가 가운데 제목 오른쪽 바깥 x='+m.x+' r='+m.r);ok(m.y>m.r&&m.y<h*0.4,'가로 화면: 달은 위쪽 y='+m.y);ok(m.r>=14,'가로 화면: 달 크기 r='+m.r);}
}
// 색 표 PNG → {w,h,색 번호, 투명한 번호, 색 수}
const png=b64=>{const b=Buffer.from(b64,'base64');let i=8,w,h,d=8,plt=0,tr=-1;const id=[];while(i<b.length){const n=b.readUInt32BE(i),t=b.toString('latin1',i+4,i+8),q=b.subarray(i+8,i+8+n);if(t==='IHDR'){w=q.readUInt32BE(0);h=q.readUInt32BE(4);d=q[8];}if(t==='PLTE')plt=n/3;if(t==='tRNS')tr=[...q].indexOf(0);if(t==='IDAT')id.push(q);i+=12+n;}
 const r=zlib.inflateSync(Buffer.concat(id)),s=Math.ceil(w*d/8),o=Buffer.alloc(s*h),px=new Uint8Array(w*h);for(let y=0;y<h;y++){const f=r[y*(s+1)];for(let x=0;x<s;x++){const a=x?o[y*s+x-1]:0,u=y?o[(y-1)*s+x]:0,c=x&&y?o[(y-1)*s+x-1]:0,p=a+u-c,pa=Math.abs(p-a),pb=Math.abs(p-u),pc=Math.abs(p-c);o[y*s+x]=r[y*(s+1)+1+x]+[0,a,u,(a+u)>>1,pa<=pb&&pa<=pc?a:pb<=pc?u:c][f];}
  for(let x=0;x<w;x++)px[y*w+x]=d===8?o[y*s+x]:o[y*s+(x*d>>3)]>>(8-d-(x*d&7))&((1<<d)-1);}return {w,h,px,tr,n:new Set(px).size};};
if(typeof TITLE_ART==='undefined'||typeof titleParts!=='function'){ok(false,'새 그림 TITLE_ART · 자리 titleParts(가로, 세로)가 없음');}
else{
 for(const k of ['pc','m']){const A=TITLE_ART[k];let q;try{q=png(A.png);}catch(e){ok(false,k+' 깨진 그림');continue;}
  ok(q.w===A.w&&q.h===A.h,k+' 크기가 적힌 것과 같음 '+q.w+'x'+q.h);ok(q.n>=40,k+' 색을 40가지 이상 씀 '+q.n);
  const empty=y=>{let n=0;for(let x=0;x<q.w;x++)n+=q.px[y*q.w+x]===q.tr;return n/q.w;};
  ok(empty(8)>.95,k+' 위쪽은 하늘이 비치게 비어 있음 '+empty(8));for(let y=A.h-A.base;y<A.h;y++)if(empty(y)>0){ok(false,k+' 땅에 구멍 '+y+'줄');break;}
  for(const [x,y] of [...A.win,...A.smoke,...A.lamp])ok(x>=-6&&x<A.w+6&&y>=0&&y<A.h,k+' 깜빡이는 자리가 그림 안 '+x+','+y);ok(A.win.length>=5&&A.lamp.length===2&&A.smoke.length>=3,k+' 깜빡일 창 · 가스등 둘 · 굴뚝');}
 for(const k of ['cloud','mist']){const q=png(TITLE_ART[k].png);ok(q.w===TITLE_ART[k].w&&q.tr>=0,k+' 비치는 띠');let e=0;for(let x=0;x<q.w;x++)for(const y of [0,1,q.h-2,q.h-1])e+=q.px[y*q.w+x]!==q.tr;ok(e===0,k+' 띠의 위아래 끝이 비어 있음(잘린 구름이 보이지 않게) '+e);}
 // 실제 기기에서 나오는 크기들과 아주 넓은 화면
 const SZ=[[320,568],[360,640],[390,844],[215,466],[256,342],[205,295],[844,390],[466,215],[342,256],[427,240],[474,206],[492,206],[384,216],[731,206],[568,320],[299,520]];
 for(const [w,h] of SZ){const p=titleParts(w,h),A=TITLE_ART[p.k],at=w+'x'+h;
  ok(p.k===(h>w?'m':'pc'),at+' 세로는 휴대폰 그림, 가로는 PC 그림');ok(Number.isInteger(p.u)&&p.w*p.u>=w&&(p.w-1)*p.u<w,at+' 도트를 정수 배로 키움');
  let x=0;for(const [sx,dx,n] of p.cut){ok(dx===x,at+' 그림 조각이 이어짐 '+dx+' ≠ '+x);ok(n>0&&sx>=0&&sx+n<=A.w,at+' 조각이 그림 안 '+sx+'+'+n);ok((dx-sx)%7===0,at+' 7칸씩 어긋남(돌길과 울타리의 이음매)');x+=n;}
  ok(x===p.w,at+' 화면 끝까지 덮음 '+x+' / '+p.w);
  const m=titleMoon(p.w,p.h),cas=p.at(A.win[1][0]);ok(cas!==null&&Math.abs(cas-m.x)<(w>504?46:26),at+' 성이 달 아래에 있음 '+cas+' / '+m.x);
  for(const [lx] of A.lamp)ok(p.at(lx)!==null&&p.at(lx)>3&&p.at(lx)<p.w-3,at+' 가스등이 화면 안 '+p.at(lx));}
 // 그리기: 오류 없이, 판의 난수를 건드리지 않고
 const rec=()=>{const L=[];return {L,fillStyle:'',globalAlpha:1,globalCompositeOperation:'source-over',imageSmoothingEnabled:false,fillRect(x,y,w,h){L.push(['r',this.fillStyle,this.globalAlpha,x,y,w,h]);},drawImage(i,...a){L.push(['i',i&&i.id,this.globalAlpha,...a]);},clearRect(){},beginPath(){},closePath(){},moveTo(){},lineTo(){},arc(){},fill(){},save(){},restore(){},scale(){},translate(){},setTransform(){}};};
 const old=titlePic;titlePic=k=>({id:k,width:9,height:9});
 for(const [w,h] of SZ){const c=rec();let err=null;const s0=JSON.stringify(typeof rngState==='function'?rngState():0);
  try{for(const t of [0,3.3,17.9,120])drawTitleScene(c,w,h,t);}catch(e){err=e;}
  ok(!err,w+'x'+h+' 그리기 오류: '+(err&&err.stack));ok(JSON.stringify(typeof rngState==='function'?rngState():0)===s0,'배경이 판의 난수를 쓰지 않음');ok(c.globalAlpha===1,'옅기가 남지 않음');}
 const names=(t,a)=>{const c=rec();drawTitleScene(c,195,422,t,a);return c.L.filter(o=>o[0]==='i');};
 const one=names(1,1);for(const k of ['m','cloud','mist'])ok(one.some(o=>o[1]===k),k+' 그림을 그림');
 const spot=(L,k)=>JSON.stringify(L.filter(o=>o[1]===k).map(o=>o.slice(3)));ok(spot(names(1,1),'cloud')!==spot(names(3,1),'cloud'),'구름이 흐른다');ok(spot(names(1,1),'mist')!==spot(names(3,1),'mist'),'안개가 흐른다');ok(spot(names(1,1),'m')===spot(names(3,1),'m'),'도시는 가만히 있다');
 titlePic=()=>null;{const c=rec();let e2=null;try{drawTitleScene(c,195,422,1);}catch(e){e2=e;}ok(!e2,'그림을 아직 못 읽었을 때도 오류 없이 하늘을 그림 '+(e2&&e2.message));}titlePic=old;
 // 창 크기를 바꾸면 그림판이 비므로, 두 장면에 한 번 그리는 것과 상관없이 바로 다시 그린다(검은 장면이 끼지 않게)
 {const keep=drawTitleScene;let n=0;drawTitleScene=()=>{n++;};drawTitleBg();drawTitleBg();n=0;for(let i=0;i<8;i++)drawTitleBg();ok(n===4,'두 장면에 한 번 '+n);
  for(let i=0;i<6;i++){for(let k=0;k<i%2;k++)drawTitleBg();resize();n=0;drawTitleBg();if(n!==1){ok(false,'크기를 바꾼 바로 다음 장면을 그리지 않음');break;}}drawTitleScene=keep;}
 // 하늘은 여러 색의 띠, 달은 밝은 원반에 어두운 바다, 달무리는 밝은 빛
 {const keep=titleCanvas;let L;const lum=c=>{const q=/^#([0-9a-f]{6})$/i.exec(c);if(q){const n=parseInt(q[1],16);return (n>>16)*.3+((n>>8)&255)*.59+(n&255)*.11;}const g=/rgba?\((\d+),\s*(\d+),\s*(\d+)/.exec(c);return g?g[1]*.3+g[2]*.59+g[3]*.11:0;};
  titleCanvas=(w,h)=>({width:w,height:h,getContext:()=>({set fillStyle(v){this.c=v;},fillRect(x,y,w,h){L.push([this.c,x,y,w,h]);}})});
  L=[];titleSky=null;titleSkyPic(100,300,240);const band=L.filter(o=>o[3]===100);ok(band.length>=6&&new Set(band.map(o=>o[0])).size===band.length&&lum(band[band.length-1][0])>lum(band[0][0])+30,'하늘이 띠로 물들고 지평선이 더 밝음 '+band.map(o=>o[0]));
  L=[];for(const k in titleMoons)delete titleMoons[k];titleMoonPic(14);const R=Math.ceil(14*2.7),D=L.filter(o=>Math.hypot(o[1]-R,o[2]-R)<=13),H=L.filter(o=>Math.hypot(o[1]-R,o[2]-R)>15),avg=D.reduce((s,o)=>s+lum(o[0]),0)/D.length;
  ok(avg>190,'달 원반이 밝음 '+avg.toFixed(0));ok(new Set(D.map(o=>o[0])).size>=4,'달에 어두운 바다');ok(H.length>200&&H.every(o=>lum(o[0])>150&&/rgba/.test(o[0])),'달무리는 밝은 빛');
  for(const k in titleMoons)delete titleMoons[k];titleSky=null;titleCanvas=keep;}
 // 달: 밝은 원반과 달무리. 옅기 0이면 그리지 않는다
 {const c=rec();drawTitleMoon(c,{x:170,y:49,r:14},1);const c0=rec();drawTitleMoon(c0,{x:170,y:49,r:14},0);ok(c.L.length>0,'달을 그림');ok(c0.L.length===0,'옅기 0이면 달과 달무리를 안 그림');}
}
// v0.15 화면을 내리면 달이 옅어져 단추 뒤로 비치지 않는다
ok(titleMoonAlpha(0,800)===1&&titleMoonAlpha(20,800)===1,'맨 위에서는 달이 그대로');ok(titleMoonAlpha(0,800,'settings')===0&&titleMoonAlpha(0,800,'title')===1,'v0.58 설정에서는 붙은 머리 밑으로 달 조각이 비치지 않게 숨김');ok(titleMoonAlpha(80,800)>0&&titleMoonAlpha(80,800)<1,'내리는 동안 옅어짐');ok(titleMoonAlpha(130,800)===0&&titleMoonAlpha(600,800)===0,'화면의 16%를 내리면 사라짐');ok(titleMoonAlpha(0,0)===1,'높이를 모르면 그대로');
const sh=fsT.readFileSync('src/shell.html','utf8');
ok(/#overlay:has\(#title:not\(\[hidden\]\)\)/.test(sh),'시작 화면에서는 배경이 비쳐 보이게 덮개를 옅게');
console.log(fails.length?'FAIL title_bg ('+fails.length+')\n - '+fails.slice(0,20).join('\n - '):'PASS title_bg');process.exitCode=fails.length?1:0;
