import {hash,mix,mul,inPoly,paint,rect,poly,round,ell,line,noise} from './lib.js';
import {COL,ROWS} from './martha.js';
const MA=Array(168*84).fill(-1);ROWS.forEach((r,y)=>[...r].forEach((c,x)=>{if(c!=='.')MA[y*168+x]=COL[c]}));
export function tavern(){const W=168,H=84;
 const bottle=(P,x,y,h,c,lab)=>{for(let j=0;j<h;j++)for(let i=0;i<5;i++){const n=[-.9,-.4,.1,.5,.9][i];P.brush({z:.5,occ:0,emis:0,nx:n,ny:0,mat:{gloss:.7}});P.put(x+i,y-1-j,mul(c,[.75,1,.95,.75,.55][i]))}
   rect(P,x+1,y-h-1,3,1,.5,c,{ny:-.6,mat:{gloss:.7}});rect(P,x+2,y-h-4,1,3,.5,c,{mat:{gloss:.7}});rect(P,x+1,y-h-3,1,2,.5,mul(c,.8),{nx:-.7});rect(P,x+2,y-h-5,1,1,.5,0xb08050);if(lab){rect(P,x+1,y-h+3,4,3,.498,0xc8b890);rect(P,x+1,y-h+4,3,1,.497,0x6a5840)}};
 const barrel=(P,cx,cy,rx,ry)=>paint(P,cx-rx,cy-ry,cx+rx+1,cy+ry+1,.48,(x,y)=>{const b=(y+.5-cy)/ry;if(Math.abs(b)>1)return null;const w=rx*(1-.22*b*b),a=(x+.5-cx)/w;if(Math.abs(a)>1)return null;const hoop=[-.6,.6].some(q=>Math.abs(b-q)<.085);const st=Math.asin(a)*3.2,f=st-Math.floor(st);return hoop?{c:0x66626c,nx:a*.95,mat:{gloss:.7}}:{c:f<.18?0x4a2c1a:mix(0x8a5a34,0x9c6a40,hash(Math.floor(st),y>>2)),nx:a*.95,ny:b*.2}});
 return{size:[W,H],haze:{color:0x201820,to:.2},key:{azimuth:120,elevation:50},
 env:{ambient:{near:[.17,.16,.2],far:[.1,.1,.1]},sun:{color:[.6,.6,.9],intensity:.1},gi:{sky:[0,0,0],emissiveGain:1.4},litClamp:.92,bloom:{glow:{gain:.8,radius:6,window:8}}},
 make:()=>({stages:[{name:'surface',paint(c){const P=c.layers.surface;
  // 널벽과 들보
  paint(P,0,0,W,H,.56,(x,y)=>{const i=Math.floor(x/12),f=x%12;const g=noise(x/1.6+i*9,y/13,i);return{c:f===0?0x24140f:mul(mix(0x523626,0x5e402e,hash(i,2)),(.78+g*.4)*(y>48&&x>64?.62:1)),nx:f===1?-.6:f===11?.6:(hash(i,5)-.5)*.3}});
  paint(P,0,0,W,7,.5,(x,y)=>({c:mul(0x7a5034,.8+noise(x/11,y/1.3,3)*.35),ny:y>5?.8:-.1}));for(const x of[58,161])paint(P,x,6,x+6,70,.5,(a,b)=>({c:mul(0x74492e,.8+noise(a/1.2,b/12,x)*.35),nx:(a-x-2.5)/3}));
  // 선반과 병
  const B=[0x3f8a62,0xa04430,0xc99a42,0x4a62a0,0x86508c,0x9ab0a0];
  for(const y of[25,45]){rect(P,66,y,93,1,.47,0xb07c50,{ny:-.8});rect(P,66,y+1,93,2,.47,0x7a4e34);for(const x of[72,112,152])poly(P,[[x,y+3],[x+4,y+3],[x,y+7]],.48,0x5a3826);
   for(let i=0;i<11;i++){const q=hash(i,y,3);if(q<.14)continue;bottle(P,68+i*8+(hash(i,y)*2|0),y,8+(hash(i,y,1)*5|0),B[hash(i,y,2)*6|0],q>.45)}}
  // 벽난로: 돌 아치 안의 불
  paint(P,0,30,22,72,.49,(x,y)=>{const d=Math.hypot(x+3,(y-54)*(y<54?1:0));if(y<54&&d>22||x>19)return null;if(d<13&&(y<54||x<10)||(y>=54&&x<10))return{c:0x1c0f0c};const r=y/5|0,a=y<54?Math.atan2(y-54,x+3)*5:x/7+(r&1)*.5+r*7;const f=a-Math.floor(a);return{c:f<.14||(y>=54&&y%5===0)?0x2a2226:mix(0x6a5e62,0x8a7a76,hash(Math.floor(a),r*(y>=54?1:0))),nx:.5,ny:(hash(Math.floor(a),3)-.5)*.6}});
  poly(P,[[0,72],[0,50],[2,56],[4,52],[6,60],[8,57],[9,66],[8,72]],.47,0xe05a20,{e:120});poly(P,[[0,72],[0,57],[2,61],[4,58],[6,66],[6,72]],.465,0xffa032,{e:160});poly(P,[[0,72],[1,64],[3,63],[4,72]],.46,0xffe89a,{e:200});
  for(const b of[133,153])ell(P,b,60,12,14,.52,0x22120c);
  barrel(P,133,59,9.5,12);barrel(P,153,59,9.5,12);
  // 매달린 등
  line(P,50+6,7,56,10,.42,0x3a3036);
  // 안주인: 지금 게임의 그림 그대로, 둥근 정도만 넣어 빛을 받게
  const HAIR=new Set([0x7a4426,0x8a4e2a,0xb46c3a]);
  for(let y=1;y<70;y++)for(let x=1;x<W-1;x++)if(MA[y*W+x]<0&&(MA[y*W+x-1]>=0||MA[y*W+x+1]>=0||MA[y*W+x-W]>=0||MA[y*W+x+W]>=0))rect(P,x,y,1,1,.41,0x1e1010);
  // 얼굴 · 모자 · 앞치마의 색은 정해 둔 밝기로(unlit): 난로 빛을 그대로 받으면 살빛이 어두운 주황이 되어 표정이 묻힌다(v0.71). 왼쪽 난로 쪽은 따뜻하게, 오른쪽 끝은 그늘지게만 한다
  const EYE=[0x2f6b5a,0x4a2a1a];
  for(let y=0;y<70;y++)for(let x=0;x<W;x++){let v=MA[y*W+x];if(v<0)continue;if(HAIR.has(v))v=v===0x7a4426?0x6a2e18:v===0x8a4e2a?0x8a3e1c:0xc0642c;
    const head=y<45,arm=x>59,nx=Math.max(-1,Math.min(1,arm?(x-68)/8:(x-42)/(head?12:17)));const eye=y>31&&y<36&&(EYE.includes(v)||v===0xffffff);
    let c=v;if(!eye){const k=nx>.6?.8:1;c=mul(v,k);if(nx<-.45)c=mix(c,0xff9a50,.16);}else if(v===0xffffff)c=0xf6efdc;
    P.brush({z:.4,occ:0,emis:0,nx:0,ny:0,mat:{unlit:true}});P.put(x,y,c)}
  // 계산대
  paint(P,0,70,W,H,.38,(x,y)=>{if(y<72)return{c:mul(0xb07a4a,.85+noise(x/14,y/1.1,9)*.3),ny:-.8,mat:{gloss:.35}};if(y===72)return{c:0x2a160e};const p=(x-10)%26;const inn=p>=0&&p<18&&y>=75&&y<81;return{c:mul(inn?0x5e3822:0x7a4a2e,.82+noise(x/9,y/1.4,4)*.3),nx:inn&&p===0?-.8:inn&&p===17?.8:0,ny:inn&&y===75?.8:inn&&y===80?-.8:.1}});
  // 촛대와 초, 스튜 그릇
  rect(P,93,68,12,2,.36,0xc9a24a,{ny:-.6,mat:{gloss:.8}});rect(P,96,66,6,2,.36,0xb08a3a,{mat:{gloss:.8}});round(P,97,55,4,11,.36,0xe8dcb8);rect(P,97,58,1,4,.355,0xf4ead0,{nx:-.6});rect(P,98.5,53,1,2,.35,0x3a2a20);poly(P,[[99,46],[101,51],[99.5,54],[97.4,51]],.34,0xffc860,{e:170});rect(P,98.6,50,1,3,.33,0xfff6d8,{e:220});
  ell(P,77,67,8,3.4,.37,0x7a7078,{mat:{gloss:.5}});rect(P,69,64,17,2,.365,0x8a8088,{ny:-.7});ell(P,77,65,7,1.8,.36,0xb8602a,{ny:-.7,nx:0,mat:{gloss:.6}});rect(P,74,64,2,1,.355,0xe0a050);rect(P,79,65,2,1,.355,0x7a9a48);
 }}]}),
 lights:()=>[{x:9,y:58,color:0xffa868,intensity:.34,radius:66,gi:.35},{x:99,y:50,color:0xffdcae,intensity:.36,radius:80,gi:.35},{x:52,y:14,color:0xfff0dc,intensity:.17,radius:44,soft:true}],
 fx(r,t){const fx=r.fx;fx.style({blend:'alpha',lit:true,gain:1,z:.34,absorb:.2});fx.veilStyle({levels:3,cell:[7,7],grain:.7,edge:.6,wrap:8,seed:3}).plume(77,62,80,40,2,6,0xd8ccc0,.35,4,.4,0,t*7)}};
}
