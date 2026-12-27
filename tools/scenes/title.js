import {hash,mix,mul,inPoly,paint,rect,poly,round,ell,line,noise} from './lib.js';
// 시작 화면의 땅 위 풍경. 하늘 · 달 · 구름 · 안개는 게임이 움직이며 그리므로(12i_title_bg.js) 여기서는 성 · 도시 · 길만 그린다.
// 화면 너비가 저마다 달라, 게임은 왼쪽 반은 왼쪽 끝에, 오른쪽 반은 오른쪽 끝에 붙인다(가운데가 겹치거나 빠진다). 대성당과 시계탑은 왼쪽, 성은 오른쪽 끝에서 잰다.
// info: 깜빡이는 창(win) · 연기 나는 굴뚝(smoke) · 가스등(lamp)의 자리. build_ui.py가 node로 읽어 간다
export function title(pc){
 const [W,H]=pc?[504,204]:[259,206],base=H-(pc?42:66),gy=H-(pc?22:26),info={win:[],smoke:[],lamp:[],base:H-base};
  const cx=pc?W-60:W-27, gx=pc?71:68, kx=pc?15:13; // 밝은 시계는 글이 없는 왼쪽 끝에: 화면이 정사각형에 가까우면 가운데 글이 넓게 덮는다
 // 벽돌 결이 있는 건물: 왼쪽 면은 어둡고 오른쪽 옆면은 달빛을 받는다
 const block=(L,x,y,w,h,z,c,side,s,o={})=>{x=Math.round(x);y=Math.round(y);w=Math.round(w);h=Math.round(h);
  paint(L,x,y,x+w,y+h,z,(a,b)=>{const r=(b/3)|0,j=b%3===0||((a+(r&1)*3)%6===0),sd=a>=x+w-side;return{c:mul(j?mul(c,.74):c,.82+hash((a+(r&1)*3)/6|0,r,s)*.32),nx:sd?.85:-.12,ny:0}});
  if(o.win){const n=Math.max(1,Math.floor((w-side)/7));for(let i=0;i<n;i++)for(let j=0;j*11+6<h-5;j++){const q=hash(i,j,s*7),lit=q>.72,wx=x+3+i*7,wy=y+5+j*11;rect(L,wx,wy,3,5,z-.002,lit?(q>.9?0xffd27a:0xe09a48):0x14142a,lit?{e:q>.9?95:75}:{nx:.3,mat:{gloss:.4}});rect(L,wx-1,wy+5,5,1,z-.003,mul(c,1),{ny:-.8,nx:.3});if(lit)rect(L,wx+1,wy,1,5,z-.004,0x4a3226)}}};
 const roof=(L,x,y,w,h,z,c)=>poly(L,[[x-2,y],[x+w*.5,y-h],[x+w+2,y]],z,(a,b)=>({c:(b%3===0||(a+((b/3|0)&1)*2)%5===0)?mul(c,.7):c,nx:a>x+w*.5?.8:-.5,ny:-.45}));
 const cone=(L,x,y,w,h,z,c)=>poly(L,[[x-1.5,y],[x+w/2,y-h],[x+w+1.5,y]],z,(a,b)=>({c:b%4===0?mul(c,.75):c,nx:Math.max(-.9,Math.min(.95,(a+.5-x-w/2)/(w/2)*1.3)),ny:-.2}));
 const chim=(L,x,y,h,z,c)=>{rect(L,x,y-h,4,h,z,c,{nx:-.1});rect(L,x+3,y-h,1,h,z-.001,c,{nx:.9});rect(L,x-1,y-h,6,1,z-.002,c,{ny:-.6});rect(L,x+.5,y-h-3,2,3,z,0x5a3a3a,{nx:.5})};
 const stages=[
 {name:'sky',paint(c){paint(c.layers.sky,0,0,W,H,1,()=>({c:0x232146}))}},
 {name:'far',paint(c){const L=c.layers.far;const hw=W*(pc?.3:.5),hh=pc?22:29;
   paint(L,0,0,W,H,.92,(x,y)=>{const t=(x-cx)/hw,h=Math.max(0,1-t*t)*hh+(noise(x/9,1,3)-.5)*5+7;return y>base-h?{c:y<base-h+2?0x4a4a68:mix(0x34344e,0x40405c,noise(x/6,y/4,2)),nx:t>0?.6:-.4,ny:-.5}:null});
   const cb=base-hh+3,s=pc?1.12:.92;block(L,cx-30*s,cb-26*s,58*s,34*s,.915,0x50506e,7*s,3);for(let i=-30;i<28;i+=5)rect(L,cx+i*s,cb-29*s,3*s,3*s,.914,0x50506e,{nx:.4});
   for(const[x,w,h,r]of[[-37,12,50,20],[21,13,58,23],[-9,15,76,29],[7,8,54,17]]){block(L,cx+x*s,cb-h*s,w*s,(h+6)*s,.912,0x56567a,w*s*.36,x+50);cone(L,cx+x*s,cb-h*s,w*s,r*s,.911,0x3c3a5e)}
   for(const[x,y]of[[-32,34],[-3,58],[-3,40],[25,40],[-18,12],[10,30],[1,12]]){rect(L,cx+x*s,cb-y*s,2,4,.905,0xf0a848,{e:95});info.win.push([Math.round(cx+x*s),Math.round(cb-y*s),2,4])}
 }},
 {name:'mid',paint(c){const L=c.layers.mid;let x=-6,i=0;while(x<W){const w=17+hash(i,7)*15,h=14+hash(i,8)*24,side=4;block(L,x,base-h,w,H-base+h,.8,mix(0x484660,0x5a4e60,hash(i,3)),side,i+20,{win:true});const rh=9+hash(i,11)*7;chim(L,Math.round(x+w*.2),base-h-2,rh*.6+5,.795,0x54465a);if(hash(i,12)>.45)info.smoke.push([Math.round(x+w*.2)+1,Math.round(base-h-10-rh*.6)]);roof(L,x,base-h,w,rh,.79,0x3e3c58);x+=w+1;i++}
 }},
 {name:'surface',paint(c){const P=c.layers.surface;
   // 대성당
   const s=pc?1.15:.86,G=(a,b)=>[gx+a*s,base-b*s],bl=(a,b,w,h,z,sd,k)=>block(P,gx+a*s,base-b*s,w*s,h*s,z,0x5c5870,sd*s,k);
   bl(-20,46,40,46+(gy-base)/s+1,.5,3,40);poly(P,[G(-22,46),G(0,66),G(22,46)],.499,0x4a4864,{nx:.2,ny:-.4});
   for(const d of[-25,13]){bl(d,76,13,76+(gy-base)/s+1,.49,4,60+d);cone(P,gx+d*s,base-76*s,13*s,34*s,.488,0x46446a);for(const q of[70,54])poly(P,[G(d+3,q-12),G(d+3,q-3),G(d+5,q),G(d+7,q-3),G(d+7,q-12)],.485,0x17172c);rect(P,gx+(d-1)*s,base-77*s,15*s,2,.484,0x6a667e,{ny:-.7,nx:.4});rect(P,gx+(d-1)*s,base-49*s,15*s,2,.484,0x6a667e,{ny:-.7,nx:.4})}
   // 장미창: 색유리
   const R=9.5*s,ry=base-36*s;ell(P,gx,ry,R+1.5,R+1.5,.48,0x6c687e);paint(P,gx-R,ry-R,gx+R+1,ry+R+1,.478,(x,y)=>{const a=x+.5-gx,b=y+.5-ry,d=Math.hypot(a,b)/R;if(d>1)return null;const an=Math.atan2(b,a)/6.2832*10+10,f=an-Math.floor(an);if(d>.32&&(f<.13)||Math.abs(d-.36)<.07||Math.abs(d-.72)<.05)return{c:0x2a2438};return{c:d<.3?0xffd880:[0xc2503a,0x5a7ac8,0xe0a048,0x4a9a88][(Math.floor(an)+(d>.72?1:0))%4],e:d<.3?110:80}});
   poly(P,[G(-6,-4),G(-6,12),G(0,20),G(6,12),G(6,-4)],.477,0x1a1628);poly(P,[G(-4,-4),G(-4,11),G(0,17),G(4,11),G(4,-4)],.476,0x4a3020);
   // 시계탑
   const t=pc?1.15:.95,K=(a,b)=>[kx+a*t,base-b*t];block(P,kx-8*t,base-86*t,16*t,120*t,.5,0x565270,4.5*t,80);block(P,kx-9.5*t,base-94*t,19*t,24*t,.49,0x625e7a,5*t,81);cone(P,kx-9.5*t,base-94*t,19*t,36*t,.488,0x44426a);rect(P,kx-.5,base-138*t,1,9*t,.487,0x8a7a50);
   for(const q of[95,71])rect(P,kx-11*t,base-q*t,22*t,2,.485,0x7a758c,{ny:-.7,nx:.4});ell(P,kx-1.5*t,base-82*t,7.2*t,7.2*t,.48,0x3a3444);ell(P,kx-1.5*t,base-82*t,6*t,6*t,.478,0xf4dc9a,{e:100,nx:0,ny:0});line(P,kx-1.5*t,base-82*t,kx-1.5*t,base-87*t,.476,0x2a2030);line(P,kx-1.5*t,base-82*t,kx+1.5*t,base-80.5*t,.476,0x2a2030);
   for(const q of[56,38,20])poly(P,[K(-4.5,q),K(-4.5,q+7),K(-2.5,q+10),K(-.5,q+7),K(-.5,q)],.48,0x17172c);
   // 앞길, 쇠 울타리, 가스등
   paint(P,0,gy,W,H,.42,(x,y)=>{let d=y-gy,r=0;while(d>2+(r>>1)){d-=3+(r>>1);r++}const f=((x+(r&1)*3)%7),i=Math.floor((x+(r&1)*3)/7); // 돌의 너비는 늘 7칸: 왼쪽 반과 오른쪽 반을 7칸씩 어긋나게 붙여도 이음매가 없다
     return{c:f===0||d===0?0x2c2a38:mix(0x3c3a48,0x484452,hash(i,r,3)),nx:(f-3.5)*.05,ny:d===1?-.75:-.45,mat:{gloss:.35}}});
   for(let x=3;x<W;x+=7){rect(P,x,gy-17,1,19,.4,0x2c2a38,{nx:.4});rect(P,x-1,gy-18,3,1,.4,0x2c2a38);rect(P,x,gy-20,1,2,.4,0x3a3848)}rect(P,0,gy-13,W,1,.4,0x343240,{ny:-.7});rect(P,0,gy-2,W,1,.4,0x343240,{ny:-.7});
   for(const l of lamps){const z=.36,x=l.x,y=l.y;round(P,x-1,y+5,3,gy+6-y,z,0x34323e);rect(P,x-3,gy+7,7,4,z,0x34323e,{ny:-.3});rect(P,x-5,y+13,11,1,z,0x3c3a48,{ny:-.6});poly(P,[[x-2,y+6],[x+3,y+6],[x+5,y-6],[x-4,y-6]],z-.01,0xffc866,{e:125});rect(P,x,y-2,1,6,z-.012,0xfff2c0,{e:190});line(P,x-2,y+6,x-4,y-6,z-.013,0x2a2834);line(P,x+3,y+6,x+5,y-6,z-.013,0x2a2834);poly(P,[[x-5,y-6],[x+6,y-6],[x+2,y-11],[x-1,y-11]],z-.013,0x34323e,{ny:-.6});rect(P,x,y-14,1,3,z,0x34323e)}
 }}];
 const lamps=pc?[{x:32,y:base-5},{x:W-22,y:base-1}]:[{x:37,y:base+2},{x:W-15,y:base+8}];info.lamp=lamps.map(l=>[l.x,l.y]);
 return{size:[W,H],info,stages,haze:{color:0x4e4a6c,to:.55},key:{azimuth:38,elevation:28},
  env:{ambient:{near:[.09,.1,.19],far:[.15,.16,.28]},sun:{color:[.72,.78,1],intensity:.8,cast:{floor:.5}},gi:{sky:[.04,.05,.09],emissiveGain:1.8},litClamp:.8},
  make:()=>({stages}),
  lights:()=>[...lamps.map(l=>({x:l.x,y:l.y,color:0xffa850,intensity:.55,radius:pc?70:60,gi:.6})),{x:gx,y:base-(pc?41:31),color:0xd08050,intensity:.12,radius:26,soft:true}]};
}
