import {K} from './kit.js';
import {coach} from './coach.js';
import {hash,mix,mul,inPoly,paint,rect,poly,round,ell,line,noise} from './lib.js';
// 굵기가 변하는 둥근 막대(팔다리·몸통)
const cap=(P,x0,y0,x1,y1,r0,r1,z,c,o={})=>{const m=Math.max(r0,r1)+1,X=x1-x0,Y=y1-y0,LL=X*X+Y*Y||1;paint(P,Math.min(x0,x1)-m,Math.min(y0,y1)-m,Math.max(x0,x1)+m,Math.max(y0,y1)+m,z,(x,y)=>{const a=x+.5-x0,b=y+.5-y0,t=Math.max(0,Math.min(1,(a*X+b*Y)/LL)),r=r0+(r1-r0)*t,u=a-X*t,v=b-Y*t,d=Math.hypot(u,v);return d<=r?{c:typeof c==='function'?c(x,y,t,d/r):c,nx:u/r*.9,ny:v/r*.9,...o}:null})};
/* 1막 끝: 내려다본 돌바닥, 쓰러진 손과 굴러 나온 약병 */
export const act1end=()=>({size:[200,200],haze:{color:0x202838,to:.2},key:{azimuth:125,elevation:38},
 env:{ambient:{near:[.12,.14,.22],far:[.1,.1,.1]},sun:{color:[1,.72,.42],intensity:.42},gi:{sky:[.03,.04,.06],emissiveGain:2},litClamp:.85},
 make:()=>({stages:[{name:'surface',paint(c){const P=c.layers.surface;
  // 돌바닥: 돌마다 둥글고 기울기가 다르다
  paint(P,0,0,200,200,.57,(x,y)=>{const yy=y+noise(x/30,y/40,2)*5,r=Math.floor(yy/14),o=(r&1)*11+hash(r,1)*6,xx=x+o+noise(x/20,y/20,3)*3,q=Math.floor(xx/22),fx=(xx-q*22)/22,fy=(yy-r*14)/14,h=hash(q,r,4);
   if(fx<.075||fy<.1||fx>.965||fy>.95)return{c:0x1c1a26,mat:{gloss:.3}};
   const w=noise(x/17,y/13,9),n=noise(x/3,y/2.4,6);let k=mix(0x4c4a58,0x6c6676,h);k=mul(k,.9+n*.13);if(h>.8)k=mix(k,0x6a5048,.5);
   return{c:w>.6?mul(k,.72):k,nx:(fx-.5)*.7+(h-.5)*.2,ny:(fy-.5)*.7,mat:{gloss:w>.62?.3:0}}});
  // 물웅덩이처럼 번진 약
  const pud=(x,y)=>{let v=-1;for(const[a,b,r,q]of[[128,122,23,7.5],[108,126,14,5],[146,116,12,5],[84,121,5,3],[95,133,3.4,2.2],[74,129,2.6,1.8]])v=Math.max(v,1-Math.hypot((x-a)/r,(y-b)/q));return v+Math.sin(x*.21)*.05};
  paint(P,60,95,170,142,.54,(x,y)=>{const v=pud(x+.5,y+.5);if(v<=0)return null;const up=pud(x+.5,y-1.2)<=0,dn=pud(x+.5,y+1.6)<=0;return{c:up?0xa8f0a0:dn?0x14583a:v<.45?0x2c8a54:0x3aa862,e:up?70:dn?10:v<.45?34:46,ny:-.2,mat:{gloss:.5,receive:.6}}});
  for(const[x,y,w]of[[116,119,7],[126,120,3],[139,115,5],[103,124,4],[82,120,2]])rect(P,x,y,w,1,.535,0xe0ffc8,{e:100});
  // 그림자(물건 밑)
  poly(P,[[0,52],[70,58],[104,72],[100,98],[60,104],[0,116]],.53,(x,y)=>({c:mul(P.colorAt(x,y),.4),nx:0,ny:0}));
  // 소매: 신사의 외투 그대로
  poly(P,[[0,42],[22,46],[46,54],[56,62],[54,90],[42,98],[18,104],[0,108]],.46,(x,y)=>{const v=(y-75)/30,f=Math.sin((y-75)*.34-x*.05+Math.sin(x*.09)*.8);return{c:v<-.7?0x6a6680:f>.8?0x413d50:f<-.8?0x16141e:0x282532,nx:0,ny:Math.max(-.9,Math.min(.9,v*.9+f*.25)),mat:{receive:.75}}});
  poly(P,[[46,56],[57,58],[62,64],[60,88],[55,94],[44,96]],.44,(x,y)=>({c:y%7===0?0xb8ae98:0xe2d8c0,nx:(x-53)/12,ny:(y-76)/22,mat:{receive:.65}}));rect(P,49,84,4,4,.43,0xd8a850,{nx:-.4,ny:-.4,mat:{gloss:.9},e:20});
  // 손등과 손가락: 힘이 풀려 굽었다
  const SK=0xcc9478,sk=(x,y,t,d)=>d>.86?0x8a5a48:SK,SM={mat:{receive:.62}};
  cap(P,62,76,80,77,12.5,12,.42,sk,SM);cap(P,70,69,84,68,6,6,.418,sk,SM);
  for(const[x0,y0,x1,y1,x2,y2,r]of[[82,67,94,62,103,66,4],[85,73,99,71,108,76,4.2],[85,80,98,81,106,87,4],[81,86,92,90,98,96,3.6]]){cap(P,x0,y0,x1,y1,r+.6,r,.41,sk,SM);cap(P,x1,y1,x2,y2,r,r-.9,.405,sk,SM);cap(P,x1-1,y1-1,x1+1,y1-1,1.6,1.4,.4,0xd8a488);rect(P,x2-1,y2-1,3,2,.395,0xdcae94,{mat:{receive:.4}});}
  cap(P,66,87,78,98,5,4.4,.408,sk,SM);cap(P,78,98,88,102,4.4,3.2,.404,sk,SM);rect(P,87,101,3,2,.395,0xdcae94,{mat:{receive:.4}});
  for(const y of[70,76,82])line(P,70,y,80,y-1+(y-76)*.1,.4,0xa06c54);
  // 약병: 누운 유리병. 안의 약이 빛난다
  const A=.22,bx=136,by=92,co=Math.cos(A),si=Math.sin(A);
  paint(P,100,60,190,125,.36,(x,y)=>{const a=x+.5-bx,b=y+.5-by,u=a*co+b*si,v=-a*si+b*co;let r=u<-24?0:u<-21?11:u<15?13:u<20?13-(u-15)*1.6:u<31?5:u<34?6.5:0;if(!r||Math.abs(v)>r)return null;const n=v/r,g={gloss:.95};
   if(u>=31)return{c:0xa8d8b8,nx:.3,ny:n*.9,mat:g};
   if(Math.abs(n)>.9||u<-23)return{c:0x8ed8a4,ny:n*.9,nx:-.3,e:40,mat:g};
   if(n<-.55&&n>-.78&&u<14)return{c:0xf0fff0,e:130,mat:g};
   const liq=n>-.25+Math.sin(u*.25)*.06&&u<20;
   if(liq){const bub=hash(x>>1,y>>1,3)>.94;return{c:bub?0xe0ffc8:mix(0x4cc870,0x1a7040,n*.7+.2),e:bub?130:78,ny:n*.6,mat:g}}return{c:0x3c7458,e:26,ny:n*.8,mat:g}});
  // 이름표
  paint(P,112,70,160,114,.35,(x,y)=>{const a=x+.5-bx,b=y+.5-by,u=a*co+b*si,v=-a*si+b*co;if(u<-13||u>6||Math.abs(v)>8.5)return null;const ed=u<-12||u>5||Math.abs(v)>7.6;const ln=[-5,-1.5,2,5.4].some(q=>Math.abs(v-q)<.5)&&u>-10&&u<(v>4?-2:3);return{c:ed?0x8a7450:ln?0x4a3a2c:0xf0dcb4,ny:v/12,mat:{receive:.6}}});
  // 끈과 꼬리표
  for(let i=0;i<=24;i++){const t=i/24;rect(P,161+t*7+Math.sin(t*3)*5,98+t*15,1,1,.34,0xd8c090)}
  poly(P,[[156,115],[161,111],[190,117],[186,135],[153,128]],.335,0x141220);
  poly(P,[[155,113],[160,109],[189,115],[185,132],[152,126]],.33,(x,y)=>({c:noise(x/6,y/4,3)>.66?0xd0b888:0xe6d2a4,nx:-.1,ny:-.2,mat:{receive:.6}}));ell(P,162,114,1.5,1.5,.325,0x3a2c22);
  line(P,164,117,182,121,.325,0x4a3828);line(P,161,121,178,125,.325,0x4a3828);line(P,160,124,170,126.5,.325,0x4a3828);poly(P,[[179,122],[184,125],[178,129],[177,125]],.324,0xa02028);
 }}]}),
 lights:()=>[{x:132,y:98,color:0x90f0a0,intensity:.34,radius:88,gi:.35},{x:112,y:122,color:0x70e090,intensity:.12,radius:46,soft:true},{x:18,y:18,color:0xffb878,intensity:.42,radius:150,gi:.3,soft:true}],
 fx(r,t){const fx=r.fx;fx.style({blend:'alpha',lit:false,gain:1,z:.32});fx.veilStyle({levels:3,cell:[9,9],grain:.7,edge:.6,wrap:8,seed:3}).plume(170,94,178,52,3,10,0x5aa878,.14,6,.4,0,t*7);
  fx.veilStyle({levels:3,cell:[44,10],grain:.8,edge:.9,wrap:8,seed:5}).veilRect(-80,-14,360,40,0x4c5870,.55,0,0);fx.veilStyle({levels:3,cell:[44,10],grain:.8,edge:.9,wrap:8,seed:8}).veilRect(-80,132,360,50,0x3c465a,.45,0,0)}});
/* 2막 시작: 더 가지 않는 마차, 언덕 위의 검은 개, 멀리 성의 불빛 */
export const act2start=()=>{const SKY=[0x14142e,0x1e1a3e,0x2e2450,0x46305e,0x663e68,0x8a4e6a,0xb0656a,0xd08468,0xe8a878];const M={x:158,y:36,r:12};
 const road=y=>{const t=(y-120)/80;return[104+Math.sin(t*4.2)*9*(1-t*.3)+t*16,2.5+t*t*30+t*12]};
 return{size:[200,200],haze:{color:0x8a6078,to:.55},key:{azimuth:28,elevation:22},
 env:{ambient:{near:[.17,.14,.26],far:[.24,.19,.32]},sun:{color:[1,.62,.46],intensity:.62,cast:{floor:.55}},gi:{sky:[.07,.05,.09],emissiveGain:1.6},litClamp:.85},
 make:()=>({stages:[
 {name:'sky',paint(c){const S=c.layers.sky;paint(S,0,0,200,132,1,(x,y)=>{const b=[0,.5,.25,.75][(x&1)+((y&1)<<1)]*.4-.2,t=Math.pow(y/112,1.25)*8.4+(noise(x/30,y/7,1)-.5)*1.3+b;return{c:SKY[Math.max(0,Math.min(8,Math.floor(t)))]}});
   for(let i=0;i<34;i++){const y=hash(i,2)*48|0;rect(S,hash(i,1)*200,y,1,1,1,i%4?0x8a86b0:0xe8e4ff)}
   paint(S,140,18,176,54,1,(x,y)=>{const a=(x+.5-M.x)/M.r,b=(y+.5-M.y)/M.r,d=Math.hypot(a,b);if(d>1)return null;let t=3.6-Math.max(0,a*-.5+b*.6)*1.3;const n=noise(a*2.3+9,b*2.3+4,5);if(n>.58)t-=1.1;return{c:[0x9a927e,0xb8ae94,0xd2c8ac,0xe8dfc2,0xfaf3da][Math.max(0,Math.min(4,Math.round(t)))]}});
   // 노을에 물든 긴 구름
   paint(S,0,14,200,112,1,(x,y)=>{const n=noise(x/38+y/50,y/4.6,11)*.7+noise(x/13,y/3,12)*.3,e=n-.62;if(e<0||Math.hypot(x-M.x,y-M.y)<M.r+3)return null;const k=y<45?[0x5a4470,0x352a50]:y<76?[0xc07a78,0x6a4468]:[0xf0b890,0xa86070];return{c:e<.035?k[0]:k[1]}})}},
 {name:'far',paint(c){const L=c.layers.far;
   paint(L,0,60,200,140,.92,(x,y)=>{const h=88-Math.exp(-(((x-46)/34)**2))*16+noise(x/16,1,3)*7;return y>h?{c:mix(0x4a3c60,0x5c486c,noise(x/7,y/4,2)),nx:x>46?.5:-.4,ny:-.5}:null});
   const bl=(x,w,t,b)=>paint(L,x,t,x+w,b,.915,(a,y)=>({c:(y%3===0||(a+((y/3|0)&1)*2)%5===0)?0x40365a:0x54466c,nx:a>x+w*.62?.9:-.2}));const cn=(x,w,t,h)=>poly(L,[[x-1.5,t],[x+w/2,t-h],[x+w+1.5,t]],.91,(a)=>({c:0x3c3056,nx:a>x+w/2?.85:-.6}));
   bl(26,40,62,84);for(let x=26;x<66;x+=4)rect(L,x,60,2,2,.914,0x54466c,{nx:.3});for(const[x,w,t,h]of[[20,8,48,16],[34,7,54,12],[43,11,36,22],[60,8,46,17]]){bl(x,w,t,86);cn(x,w,t,h)}
   for(const[x,y]of[[23,56],[47,46],[47,58],[63,55],[37,68],[54,70]])rect(L,x,y,2,3,.9,0xffc060,{e:110})}},
 {name:'mid',paint(c){const L=c.layers.mid;const H=x=>106-Math.exp(-(((x-150)/30)**2))*13+noise(x/13,2,5)*6;
   paint(L,0,84,200,170,.8,(x,y)=>{const h=H(x);if(y<h)return null;const q=noise(x/5,y/2.2,6);return{c:y<h+1.5?0x7a5670:q>.62?0x7c4a72:q<.3?0x3c3048:0x544060,nx:(noise(x/8,y/5,7)-.4)*.9,ny:-.5}});
   for(let i=0;i<5;i++){const x=[8,22,88,120,190][i],h=H(x);poly(L,[[x-3,h+3],[x-2,h-4-hash(i,3)*5],[x+2,h-3-hash(i,4)*5],[x+4,h+3]],.79,(a)=>({c:0x64586e,nx:a>x?.8:-.5}))}}},
 {name:'surface',paint(c){const P=c.layers.surface;const G=x=>121+noise(x/22,3,8)*7-Math.exp(-(((x-154)/24)**2))*13;
   paint(P,0,96,200,200,.57,(x,y)=>{if(y<G(x))return null;const[rx,rw]=road(y),d=(x-rx)/rw;const s=1+(y-118)/45;
     if(Math.abs(d)<1&&y>120){const rut=Math.abs(Math.abs(d)-.52)<.13,n=noise(x/(3*s),y/(1.5*s),9);return{c:rut?0x54404a:mix(0x7c6064,0x9a7a74,n),nx:rut?(d>0?-.7:.7):(n-.5)*.8,ny:rut?-.1:-.5,mat:{gloss:rut?.6:.1}}}
     const n=noise(x/(4*s),y/(2*s),4),m=noise(x/(9*s),y/(5*s),14);return{c:mix(m>.5?0x543a5c:0x3e3a44,0x7a4c78,n*n),nx:(n-.5)*1.4,ny:-.45}});
   // 히스 덤불: 앞으로 올수록 크다
   for(let i=0;i<330;i++){const v=Math.pow(hash(i,31),.8),y=124+v*78,x=hash(i,32)*204-2,[rx,rw]=road(y);if(Math.abs(x-rx)<rw+2+v*2||y<G(x)+3)continue;const h=2+v*7;for(let j=0;j<3+v*5;j++){const a=(hash(i,j,5)-.5)*1.5,l=h*(.6+hash(i,j,6)*.5),z=.52-v*.12;for(let k=0;k<l;k++){const f=k/l,px=x+a*k+j-2,py=y-k;rect(P,px,py,1,1,z,f>.5?[0xb06aa6,0xd08cbc,0x8e5490][(hash(i,j,k)*3)|0]:0x3c4438,{nx:a*.9,ny:-.4*f})}}}
   // 이정표
   rect(P,133,112,2,24,.45,0x6a5448,{nx:.3});poly(P,[[126,114],[143,112],[147,115],[143,118],[126,119]],.44,0x86695a,{nx:.3});line(P,129,116,141,115,.435,0x3a2c2c);
   // 바위 위의 검은 개
   poly(P,[[134,117],[139,105],[150,100],[166,101],[174,108],[179,120]],.5,(x,y)=>({c:mix(0x4c4454,0x6c6070,noise(x/5,y/3,3)),nx:x>156?.7:-.4,ny:y<105?-.7:0}));
   const D=0x1c1824,dz=.47,C=(...a)=>cap(P,...a,dz,D);
   C(146,85,163,86,6,5);C(144,82,148,86,6.5,6.5);C(145,79,139,73,5,4);C(139,72,136,73,4.8,4.4);C(135,74,128,76.5,3,2);C(134,77,130,79,1.6,1);C(141,70,144,63,2,.6);C(137,69,138,62.5,1.9,.6);
   for(const[a,b,e,f]of[[143,90,141,101],[148,91,149,101],[161,88,159,95],[166,88,167,95]]){C(a,b,e,f,3,1.6)}C(159,95,161,101,1.7,1.4);C(167,95,169,102,1.7,1.4);C(141,101,138,101.5,1.4,1.2);C(149,101,146,101.5,1.4,1.2);C(168,84,177,77,2.2,1.4);C(177,77,180,71,1.4,.7);
   for(let i=0;i<9;i++)C(141+i*2.3,79.5-Math.sin(i*.5)*1.2+i*.25,142.5+i*2.4,75.6+i*.35,1.2,.4);
   rect(P,134,71,2,2,.4,0xff4a30,{e:190});rect(P,138,71,2,2,.4,0xff4a30,{e:190});
   coach(K(P,.4),0,0,0);
 }}]}),
 lights:()=>[{x:52,y:117,color:0xffb060,intensity:.5,radius:58,gi:.6}],
 fx(r,t){const fx=r.fx;fx.style({blend:'alpha',lit:false,gain:1,z:.75});fx.veilStyle({levels:3,cell:[50,8],grain:.75,edge:.9,wrap:8,seed:2}).veilRect(-90,92,380,38,0x9a7090,.55,0,0);
  fx.style({blend:'alpha',lit:false,gain:1,z:.53});fx.veilStyle({levels:3,cell:[46,8],grain:.8,edge:.9,wrap:8,seed:6}).veilRect(-90,116,380,30,0x80607e,.5,0,0);
  fx.style({blend:'alpha',lit:false,gain:1,z:.32});fx.veilStyle({levels:3,cell:[54,9],grain:.8,edge:.9,wrap:8,seed:9}).veilRect(-90,136,380,30,0x6c5270,.45,0,0)}}};
