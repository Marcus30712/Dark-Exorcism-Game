import {K,SPR,def,env,sky,sea,V,plume,lt,hash,mix,mul,inPoly,noise,flat,inBat} from './kit.js';
import {coach,wolf} from './coach.js';
const NIGHT=[0x0a0e1e,0x0f1528,0x151e36,0x1c2946,0x263656,0x334666,0x465a78];
const WARM=[1,.7,.42],MOON=[.62,.74,1];
const ruinTop=(x,s)=>noise(x/9,1,s)*14+(hash(x>>2,s)>.5?3:0);
export const more=()=>({
/* 2막 끝: 빈 관에 깔린 먼 동쪽의 검은 흙 */
act2end:def({key:[130,38],env:env([.1,.1,.17],[.1,.1,.1],MOON,.22),
 surface(k){k.wall(0,0,200,120,0x54505e,4,18,9);
  for(const x of[18,140]){k.arch(x-2,8,46,110,()=>({c:0x6c6674,nx:.2,ny:-.3}));k.arch(x+2,14,38,104,(a,b)=>({c:mul(0x2a2834,.8+noise(a/5,b/4,2)*.4)}))}
  k.floor(118,200,100,0x5a5662,2);
  // 기대 세운 뚜껑
  k.shade([[8,60],[48,60],[50,132],[8,132]],.45);k.poly([[14,52],[31,50],[42,68],[37,122],[17,122],[6,70]],(x,y)=>({c:mul(0x7a4830,.75+noise(x/2,y/16,3)*.4),nx:-.2,mat:{gloss:.3}}));k.poly([[17,57],[29,55],[37,70],[33,117],[20,117],[11,71]],(x,y)=>({c:mul(0x94593a,.75+noise(x/2,y/16,5)*.4),nx:.1,mat:{gloss:.35}}));k.paint(10,68,40,88,(x,y)=>inBat((x+.5-24)/1.02,(y+.5-77)/1.02)?{c:0xe0b850,e:14,mat:{gloss:.6}}:null);
  // 관
  k.dark(110,146,78,12,.35);
  const O=[[46,72],[146,52],[178,66],[178,104],[74,132],[48,112]],I=[[56,77],[144,60],[167,70],[167,98],[78,121],[57,106]],Q=[[62,80],[143,65],[161,73],[161,95],[81,115],[63,103]];
  k.poly([[48,112],[74,132],[74,152],[48,130]],(x,y)=>({c:mul(0x6a3a28,.8+noise(x/9,y/2,4)*.3),nx:-.6,mat:{gloss:.3}}));k.poly([[74,132],[178,104],[178,123],[74,152]],(x,y)=>({c:mul((y+x*.27|0)%9===0?0x4a281c:0x7c4630,.8+noise(x/12,y/2,6)*.3),ny:.35,mat:{gloss:.35}}));
  for(const x of[96,126,156])k.rect(x,143-(x-74)*.27,7,3,0xd0a048,{mat:{gloss:.9}});
  k.poly(O,(x,y)=>({c:mul(0x9a5c3c,.8+noise(x/11,y/2,7)*.3),ny:-.7,mat:{gloss:.35}}));k.poly(I,(x,y)=>({c:y<78?0x8a1c26:0xb02a34,ny:y<80?.5:-.4,nx:x>150?-.5:.2}));
  k.poly(Q,(x,y)=>{const n=noise(x/3.2,y/2.4,8),m=noise(x/1.6,y/1.4,2),d=Math.hypot((x-112)/34,(y-91)/9);const h=n-(d<1?.35*(1-d):0);return{c:n>.7?0x6a5040:m>.7?0x54402f:h<.25?0x1c1410:0x38291f,nx:(noise(x/3.2+1,y/2.4,8)-n)*3,ny:-.3+(n-.5)*1.2}});
  for(const[x,y]of[[96,133],[108,150],[70,140],[132,136],[62,152]])k.ell(x,y,2,1.3,0x3a2a20);
  // 촛대
  for(const[x,y,h]of[[60,62,14],[184,92,16],[193,100,11]]){k.rect(x-4,y,9,3,0x6c6674,{ny:-.7});k.candle(x,y,h)}},
 lights:[lt(60,44,0xffb868,.4,86),lt(184,72,0xffb868,.42,92),lt(110,82,0xff9a60,.12,50,{soft:true})],
 fx(r){V(r,.42,-60,140,320,44,0x4a4a5e,.4,3)}}),
/* 3막 시작: 해 지는 고갯길, 재촉하는 마차와 늑대 */
act3start:def({haze:0x7a5a78,to:.55,key:[18,20],env:env([.13,.13,.24],[.24,.2,.32],[1,.6,.42],.62),
 sky:S=>sky(S,[0x16183a,0x242452,0x3a2f68,0x5c3f76,0x86507a,0xb46670,0xdc8a66,0xf4b878],108,{stars:30,glow:[172,96,46],cl:{y0:18,c:[[0x54487a,0x2e2a56],[0x9a6a8a,0x5a4270],[0xf0a880,0xa0607a]]}}),
 far(k){k.peak(34,112,46,72,0x8a7a9c,0x4e466e,1,2);k.peak(150,112,56,82,0x92809e,0x524870,1,5);k.peak(92,112,40,52,0x84749a,0x4a426a,1,8)},
 mid(k){k.paint(0,70,200,200,(x,y)=>{const h=112-Math.exp(-(((x-14)/30)**2))*26-Math.exp(-(((x-186)/26)**2))*30+noise(x/8,1,3)*7;return y>h?{c:mul(y<h+2?0x7c7490:0x4c4662,.8+noise(x/5,y/4,4)*.4),nx:(noise(x/7,y/7,2)-.45)*1.4,ny:-.4}:null});for(const[x,h]of[[36,20],[46,15],[58,22],[132,17],[143,24],[154,16]])k.pine(x,118,h,0x34405a,0,x);wolf(k,8,91,.9,0x1c1a2c,1);wolf(k,192,88,.95,0x1c1a2c,1,-1);wolf(k,172,100,.7,0x1c1a2c,0,-1)},
 surface(k){k.paint(0,110,200,200,(x,y)=>{const e=132+noise(x/16,3,6)*4;if(y<e)return null;const n=noise(x/6,y/3,5);return{c:mul(n>.66?0xb0b0cc:0x5a546c,.8+n*.3),nx:(n-.5)*1.3,ny:-.5}});
  k.paint(0,134,200,158,(x,y)=>{const t=136+noise(x/22,1,2)*3,b=t+15;if(y<t||y>b)return null;const n=noise(x/7,y/1.6,9),rt=Math.abs(y-t-7)<1||Math.abs(y-t-12)<1;return{c:mul(rt?0x54444e:0x8a7478,.8+n*.35),ny:rt?.2:-.6}});
  for(let i=0;i<26;i++){const x=hash(i,4)*200,y=160+hash(4,i)*36,r=2+hash(i,5)*5;k.ell(x,y,r,r*.6,0x68627c);k.ell(x,y-r*.35,r*.8,r*.3,0xc8cce0,{ny:-.8})}
  coach(k,44,2,1);k.pine(8,164,60,0x2c3a4c,1,3);k.pine(190,166,50,0x2c3a4c,1,7)},
 lights:[lt(96,119,0xffb060,.5,54)],
 fx(r){V(r,.75,-60,98,320,34,0x8a6a90,.5,2);V(r,.4,-60,146,320,26,0x7a6a90,.35,5)}}),
/* 3막 끝: 눈 위에 떨어진 나팔과 박쥐 문장, 뒤의 여관 불빛 */
act3end:def({haze:0x34486c,to:.5,key:[60,32],env:env([.2,.24,.36],[.22,.27,.4],MOON,.5),
 sky:S=>sky(S,NIGHT,92,{stars:60,s:3,cl:{y0:10,t:.66,c:[[0x2a3858,0x1a2440],[0x4a5e80,0x2c3c5c]]}}),
 far(k){k.peak(30,96,60,44,0x5a6a90,0x33406a,1,3);k.peak(170,96,64,52,0x5a6a90,0x33406a,1,6)},
 mid(k){k.paint(0,70,200,130,(x,y)=>y>84+noise(x/20,2,5)*6?{c:0x9ab0d4,nx:(noise(x/12,y/5,2)-.5),ny:-.6}:null);
  for(let i=0;i<9;i++)k.pine([6,20,33,47,58,146,160,174,190][i],92+hash(i,3)*6,26+hash(i,2)*16,0x2c4258,1,i+3);
  // 여관
  k.wall(84,66,126,92,0x6a5a60,3,8,4);for(const x of[84,104,124])k.rect(x,66,2,26,0x4a3630);k.poly([[78,68],[105,44],[132,68]],(x,y)=>({c:y<48+Math.abs(x-105)*.9+5?0xdce6f6:0x5a4a54,nx:x>105?.7:-.6,ny:-.5}));k.rect(116,46,6,14,0x5a4c54,{nx:.3});k.rect(115,45,8,2,0xdce6f6,{ny:-.8});
  for(const x of[90,111]){k.rect(x,73,8,9,0x3a2a28);k.rect(x+1,74,6,7,0xffc060,{e:110});k.rect(x+3,74,1,7,0x4a3020);k.rect(x+1,77,6,1,0x4a3020)}k.rect(100,76,8,16,0x4a3024);k.rect(101,77,6,15,0x6a442e,{nx:-.2})},
 surface(k){k.paint(0,86,200,200,(x,y)=>{const h=95+noise(x/26,3,8)*7;if(y<h)return null;const n=noise(x/15,y/6,4),m=noise(x/4,y/2,6),d=noise(x/30,y/14,11);return{c:d<.3?0xb4c6e4:m>.76?0xf2f6ff:0xccd9ee,nx:(noise(x/15+.4,y/6,4)-n)*3.2,ny:-.35-(n-.5)*.8}});
  // 발자국
  for(let i=0;i<6;i++){const x=112+i*3+(i%2)*4,y=128-i*5;k.ell(x,y,2.4-i*.2,1.3,0x7088b4,{ny:.5})}
  // 나팔
  k.dark(98,133,66,7,.6);
  const cx=78,cy=100,Ro=33,Ri=24;k.paint(cx-Ro,cy-Ro,cx+Ro+1,cy+Ro+1,(x,y)=>{const a=x+.5-cx,b=y+.5-cy,d=Math.hypot(a,b);if(d>Ro||d<Ri)return null;const t=(d-Ri)/(Ro-Ri)*2-1;return{c:Math.abs(t)>.86?0x8a5a1c:mix(0xe8b040,0xb87a24,(b/Ro+1)/2),nx:a/d*t*.9,ny:b/d*t*.9,mat:{gloss:.9}}});
  k.ell(cx,cy,15,15,0x9a6a20,{mat:{gloss:.8}});k.paint(cx-13,cy-13,cx+14,cy+14,(x,y)=>{const a=(x+.5-cx),b=(y+.5-cy);if(Math.hypot(a,b)>13)return null;return inBat(a/.92,b/.92)?{c:0xf4e0a0,nx:-.2,ny:-.3,mat:{gloss:.8}}:{c:Math.hypot(a,b)>11.6?0x6a1018:0xa01c28,nx:a/18,ny:b/18}});
  // 나팔 입구
  k.paint(98,84,176,136,(x,y)=>{const t=(x-98)/66;if(t<0||t>1)return null;const c=122-t*20,r=5+Math.pow(t,2.2)*17+t*3,v=(y+.5-c)/r;if(Math.abs(v)>1)return null;return{c:mix(0xf0bc4c,0x9a6420,(v+1)/2),ny:v*.95,nx:.1,mat:{gloss:.9}}});k.ell(164,102,7,25.5,0xf4cc68,{mat:{gloss:.9}});k.ell(165,102,5,22.5,(0x3a2410));k.paint(160,82,171,123,(x,y)=>{const a=(x-165)/5,b=(y-102)/22.5;return a*a+b*b<1&&a>.2?{c:0x7a4c1c,nx:-.7}:null});
  k.cap(50,82,40,71,3,2.2,0xd8a038,{mat:{gloss:.9}});k.cap(40,71,36,67,2.4,3.4,0xe8e0d0,{mat:{gloss:.7}});
  for(const[a,b,c,d]of[[56,74,84,70],[84,70,104,80],[104,80,112,92],[62,73,58,88]])k.cap(a,b,c,d,2,1.8,0x9c1f28);
  // 나팔에 앉은 눈
  k.paint(46,64,112,80,(x,y)=>{const a=x+.5-cx,b=y+.5-cy,d=Math.hypot(a,b);return b<-24&&d<Ro+2&&d>Ro-3-noise(x/3,1,2)*3&&noise(x/6,2,3)>.35?{c:0xe8f0ff,ny:-.8}:null})},
 lights:[lt(94,80,0xffb060,.4,60,{soft:true}),lt(114,82,0xffb060,.3,60,{soft:true})],
 fx(r){V(r,.72,-60,78,320,26,0x7a90b8,.4,2);r.fx.style({blend:'alpha',lit:false,gain:1,z:.3});for(let i=0;i<90;i++)r.fx.rect(hash(i,81)*200|0,hash(i,82)*180|0,i%6?1:2,i%6?1:2,0xe8f0ff,i%3?.55:.9)}}),
/* 4막 시작: 돛이 찢어진 빈 배와 부두의 상자 */
act4start:def({haze:0x40606c,to:.5,key:[125,30],env:env([.13,.17,.22],[.2,.26,.3],[.75,.9,.92],.55),
 sky:S=>sky(S,[0x0c1822,0x12242e,0x1a333e,0x26464e,0x365c60,0x4e7674,0x70928a],112,{stars:26,s:4,moon:[40,40,14],glow:[40,40,40],cl:{y0:12,t:.6,c:[[0x34525a,0x1a3038],[0x5a7e7c,0x34545a],[0x8aa89c,0x54766f]]}}),
 far(k){k.paint(0,88,200,120,(x,y)=>y>106-noise(x/20,1,4)*9*(x>120||x<50?1:.3)?{c:0x34505a,ny:-.3}:null);sea(k,112,150,0x2c5460,0xa8ccc4,{path:40})},
 surface(k){sea({paint:(a,b,c,d,f)=>k.paint(a,b,c,d,f)},118,160,0x1e4450,0x9ac4bc,{path:40,s:7});
  // 선체
  k.dark(122,124,56,5,.5);
  k.paint(60,80,186,126,(x,y)=>{const t=(x-66)/108;if(t<0||t>1)return null;const top=97-Math.pow(Math.abs(t-.45)*1.9,2)*9-(t<.2?4:0),bot=123-Math.pow(Math.max(0,t-.86)*7,2)*20;if(y<top||y>bot)return null;const v=(y-top)/(bot-top);const n=noise(x/9,y/1.6,3);if(v<.14)return{c:0x8a6a4c,ny:-.5};const pl=((y-Math.round(top))%4===0);if(v>.3&&v<.42&&Math.floor((x-70)/9)%2===0&&(x-70)%9<5)return{c:0x120e12};return{c:mul(pl?0x3a3034:mix(0x6a5a54,0x4a4a50,v),.75+n*.4),nx:t>.8?.6:-.15,ny:v>.6?.5:-.1}});
  k.poly([[66,84],[80,84],[82,98],[68,99]],(x,y)=>({c:y%4===0?0x3a2e30:0x6e5a50,nx:-.4}));for(const x of[69,75])k.rect(x,88,4,4,0x1a1820);
  k.line(172,92,192,80,0x4a3a38,2);
  // 돛대와 활대
  for(const[x,h]of[[90,72],[120,86],[148,66]]){k.round(x-1.5,96-h,3,h+4,0x5a4640);k.rect(x-3,96-h*.42,6,2,0x4a3a38)}
  const sail=(x,y,w,h,s)=>{k.rect(x-w-3,y-1,w*2+6,2,0x5a4640,{ny:-.4});k.paint(x-w,y,x+w,y+h,(a,b)=>{const u=(a-x)/w,v=(b-y)/h,edge=.55+noise(a/4,2,s)*.6-Math.abs(u)*.1;if(v>edge)return null;const ho=noise(a/6,b/6,s+4);if(ho>.7)return null;const f=Math.sin(u*7+v*2);return{c:mul(v<.06?0x8a8878:ho>.63?0x7a7868:0xb8b4a0,.85+f*.12),nx:flat(u*.7+f*.3),ny:(v-.4)*.6,mat:{transl:.4}}})};
  sail(90,30,15,26,2);sail(90,60,18,24,5);sail(120,18,17,28,8);sail(120,50,21,30,11);sail(148,36,14,24,14);sail(148,62,16,20,17);
  for(const[a,b,c,d]of[[90,26,68,88],[90,26,120,56],[120,12,148,60],[148,32,190,82],[120,12,90,60],[90,26,82,96],[120,12,112,96],[148,32,142,96]])k.line(a,b,c,d,0x3a3436);
  k.cap(104,72,107,88,1,.6,0x8a8070);
  // 부두
  k.planks(132,200,100,0x6c5446,3);k.rect(0,131,200,3,0x8a6c58,{ny:-.7});for(const x of[20,74,176]){k.round(x-4,122,8,20,0x6a5044);k.ell(x,122,4,1.6,0x8a6c58,{ny:-.8});k.rect(x-5,128,10,2,0xb0a080)}
  k.dark(24,152,34,5,.45);k.crate(2,128,22,20,2);k.crate(28,130,20,18,5);k.crate(12,108,20,19,8);k.dark(168,158,26,5,.45);k.crate(150,136,24,20,11);
  k.poly([[180,158],[192,150],[198,158]],(x,y)=>({c:hash(x,y)>.6?0x5a4434:0x2c2018,ny:-.6}))},
 lights:[],
 fx(r){V(r,.8,-60,98,320,28,0x6a8e8c,.5,2);V(r,.46,-60,112,320,22,0x5a807e,.45,6)}}),
/* 4막 끝: 떠오른 빈 상자, 멀리 폐허가 된 수도원 */
act4end:def({haze:0x9a7a80,to:.45,key:[35,28],env:env([.15,.18,.28],[.26,.24,.32],[1,.74,.52],.62),
 sky:S=>sky(S,[0x1e2c4c,0x32426a,0x54587e,0x84708a,0xb88886,0xe0a884,0xf4cc9c],90,{stars:12,s:5,glow:[70,88,50],cl:{y0:14,c:[[0x5a6488,0x38446a],[0xb08a98,0x74648a],[0xf8d0a8,0xc08a86]]}}),
 far(k){sea(k,84,140,0x4a6a86,0xf0c8a4,{path:70})},
 mid(k){k.paint(118,50,200,104,(x,y)=>{const h=x<134?92-(x-118)*1.9:62-noise(x/11,1,4)*5;if(y<h)return null;const n=noise(x/4,y/7,6);return{c:mul(y<h+3?0x6a7058:0x5a4e60,.75+n*.45),nx:x<136?-.7:(n-.5)*1.2,ny:y<h+3?-.7:0}});
  // 수도원
  k.wall(146,34,196,64,0x7a6a78,5,7,4);k.paint(144,28,200,46,(x,y)=>y<30+ruinTop(x,3)*.9?{c:0,z:.8}:null);for(const x of[152,166])k.arch(x,44,9,18,()=>({c:0xe8b48c,e:14}));k.wall(180,14,192,62,0x84727e,8,6,4);k.poly([[180,14],[183,8],[186,15],[189,10],[192,16]],0x84727e,{nx:.3});k.arch(184,22,5,9,()=>({c:0xe8b48c,e:14}));for(let x=143;x<180;x++){const t=x<148?64:34+ruinTop(x,3)*.5;for(let y=28;y<t;y++)k.P.erase(x,y)}},
 surface(k){sea(k,98,200,0x2a5068,0xd8b8a0,{path:70,s:8});
  // 바다뱀의 등
  for(const[x,y,r]of[[24,108,13],[46,111,8]])k.paint(x-r,y-r,x+r,y+1,(a,b)=>{const u=(a+.5-x)/r,v=(b+.5-y)/(r*.85);if(u*u+v*v>1)return null;return{c:((a>>1)+(b>>1))%3===0?0x2c5c50:0x4a8a70,nx:u*.9,ny:v*.9,mat:{gloss:.6}}});for(let i=0;i<5;i++)k.poly([[15+i*4,99-Math.sin(i*.8)*3],[18+i*4,93-Math.sin(i*.8)*4],[20+i*4,99-Math.sin(i*.8)*3]],0x3a7060,{nx:.3});
  for(const[x,y,w]of[[10,109,30],[38,112,18]])k.rect(x,y,w,1,0xe8e0dc,{e:20});
  // 물결 고리
  for(const[R,a]of[[60,1],[46,1]])k.paint(94-R,122-R*.24,94+R,124+R*.24,(x,y)=>{const d=Math.hypot((x-94)/R,(y-123)/(R*.22));return Math.abs(d-1)<.05&&noise(x/5,y/3,3)>.35?{c:0xc8d4d4,ny:-.3}:null});
  // 상자
  k.poly([[62,80],[104,70],[132,80],[92,92]],0x140e10);k.poly([[66,81],[104,73],[126,81],[92,89]],(x,y)=>({c:x<92&&y<86?0x3a2a20:0x1c1210}));
  const wd=(x,y,v,s)=>{const n=noise(x/12,y/1.6,s);return mul(v%9===0?0x4a3020:0x9a6c44,.75+n*.4)};
  k.poly([[62,80],[92,92],[92,123],[64,111]],(x,y)=>({c:wd(x,y,Math.round(y-(x-62)*.4-80),3),nx:-.55}));k.poly([[92,92],[132,80],[130,111],[92,123]],(x,y)=>({c:wd(x,y,Math.round(y+(x-92)*.3-92),6),nx:.5}));
  for(const p of[[[62,80],[66,81.5],[67,112],[64,111]],[[88,90.5],[92,92],[92,123],[88,121.5]]])k.poly(p,0xb48458,{nx:-.5});for(const p of[[[92,92],[96,91],[96,122],[92,123]],[[128,81.5],[132,80],[130,111],[126.5,112]]])k.poly(p,0xc09060,{nx:.55});k.poly([[62,79],[92,91],[132,79],[132,81.5],[92,94],[62,82]],0xc89a68,{ny:-.7});
  k.poly([[101,96],[121,90],[120,105],[101,111]],(x,y)=>({c:Math.round(y+(x-101)*.3-96)%4===2&&x>103&&x<117?0x5a4630:0xf0e2bc,nx:.4,mat:{receive:.8}}));k.ell(116,101,2.2,2.2,0xa8202c);
  k.paint(58,108,136,128,(x,y)=>{const e=x<92?111+(x-64)*.43:123-(x-92)*.31;return y>e-1+Math.sin(x*.5)*.9&&y<e+2?{c:0xd8e0dc,ny:-.4}:y>e&&y<e+3?{c:0x2a5068,ny:-.4}:null})},
 fx(r){V(r,.7,-60,82,320,20,0xd0a090,.35,3)}}),
/* 5막 시작: 지붕이 내려앉은 수도원, 회랑의 촛불 */
act5start:def({haze:0x3a4a70,to:.5,key:[70,30],env:env([.09,.11,.2],[.18,.22,.34],MOON,.6),
 sky:S=>sky(S,NIGHT,120,{stars:46,s:6,moon:[100,44,17],glow:[100,44,46],cl:{y0:10,t:.63,c:[[0x34466a,0x1c2844],[0x4a5e84,0x2a3a5c]]}}),
 far(k){k.paint(0,90,200,150,(x,y)=>y>108-noise(x/18,2,3)*10?{c:0x3a4868,ny:-.4}:null)},
 surface(k){const top=x=>{const a=x<100?x:200-x;return a<18?999:a<42?52+ruinTop(x,4)*.8:a<62?46+ruinTop(x,7):Math.min(96,64+(a-62)*1.05+ruinTop(x,9)*.6)};
  k.wall(18,40,182,136,0x6e6c80,6,12,6);for(let x=0;x<200;x++)for(let y=0;y<Math.min(136,top(x));y++)k.P.erase(x,y);
  for(let x=18;x<182;x++){const t=top(x);if(t<130)k.rect(x,t,1,2,0xa4a8c4,{ny:-.8})}
  for(const x of[42,72,128,158])k.paint(x-4,60,x+4,136,(a,b)=>b>top(a)+2?{c:mul(0x7c7a90,.8+hash(b>>3,x)*.3),nx:(a-x+.5)/5}:null);
  const ar=(x,y,w,h)=>{k.arch(x-2,y-3,w+4,h+3,()=>({c:0x8a88a0,nx:-.2,ny:-.4}));k.arch(x,y,w,h,(a,b)=>({c:mul(0x3a2c30,.7+noise(a/4,b/5,3)*.4),nx:0}));};
  ar(22,80,16,46);ar(49,76,18,50);ar(133,76,18,50);ar(162,80,16,46);ar(84,82,32,54);k.arch(90,92,20,44,()=>({c:0x1c1620}));
  for(let i=0;i<4;i++)k.rect(80-i*3,132+i*3,40+i*6,3,0x7a788e,{ny:i%2?-.6:-.7});
  k.paint(0,128,200,200,(x,y)=>{const e=134+noise(x/12,3,5)*4+(x>74&&x<126?8:0);if(y<e)return null;const n=noise(x/2.2,y/5,4),m=noise(x/14,y/8,6);return{c:mul(m>.6?0x4c5a50:0x34423e,.7+n*.6),nx:(n-.5)*1.2,ny:-.4}});
  for(let i=0;i<120;i++){const x=hash(i,6)*200,y=140+hash(6,i)*58,h=3+hash(i,7)*6*(y/200);if(Math.abs(x-100)<14+(y-140)*.3)continue;k.line(x,y,x+(hash(i,8)-.5)*4,y-h,i%3?0x4a5e52:0x7a9080,1,{ny:-.3})}
  k.paint(70,144,130,200,(x,y)=>{const w=13+(y-144)*.45;if(Math.abs(x-100)>w)return null;const n=hash((x+(y>>2&1)*4)>>3,y>>2,4);return (x+(y>>2&1)*4)%8===0||y%4===0?null:{c:mul(0x62607a,.8+n*.35),ny:-.5,mat:{gloss:.3}}});
  for(const[x,y,w,h]of[[44,142,12,7],[146,144,15,8],[158,139,9,6],[34,148,8,5]]){k.dark(x+w/2,y+h,w*.7,2.5,.5);k.paint(x,y,x+w,y+h,(a,b)=>({c:mul(0x78768c,.8+noise(a/3,b/2,3)*.35),nx:a<x+2?-.5:a>x+w-3?.6:0,ny:b<y+2?-.7:.1}))}
  k.tree(10,150,92,0x2c2a3c,4);k.tree(190,150,86,0x2c2a3c,9);
  for(const[x,y]of[[27,124],[33,125],[55,124],[61,123],[139,123],[145,124],[168,125],[173,124],[86,130],[114,130]])k.candle(x,y,7+hash(x,2)*4,2)},
 lights:[lt(30,112,0xffa850,.26,40),lt(58,111,0xffa850,.28,44),lt(142,111,0xffa850,.28,44),lt(170,112,0xffa850,.26,40),lt(100,116,0xffa850,.3,54)],
 fx(r){V(r,.8,-60,104,320,34,0x4a5c84,.5,2);V(r,.42,-60,134,320,28,0x4e5e80,.5,6)}}),
/* 5막 끝: 제단 아래로 열린 문, 바깥의 바퀴 자국과 종이 울리는 마을 */
act5end:def({haze:0x8a6a84,to:.5,key:[25,30],env:env([.1,.11,.18],[.26,.22,.3],[1,.7,.56],.34),
 sky:S=>sky(S,[0x2a3058,0x4a4474,0x7a5a84,0xb07884,0xe4a488,0xf8d0a0],92,{glow:[150,84,40],cl:{y0:20,c:[[0x7a6494,0x4a4474],[0xf0b8a0,0xa87a90]]}}),
 far(k){k.paint(110,60,200,130,(x,y)=>y>84-noise(x/14,1,4)*6?{c:0x6a5876,ny:-.5}:null);
  // 종탑과 집들
  k.wall(143,44,155,92,0x6e5c78,3,6,3);k.poly([[141,45],[149,28],[157,45]],0x4c4264,{nx:.3});k.arch(146,47,6,10,()=>({c:0xf0c090,e:30}));k.poly([[147,55],[148,50],[150,50],[151,55]],0x8a6438,{mat:{gloss:.7}});for(const[x,y,w]of[[126,74,13],[160,76,14],[171,72,10]]){k.rect(x,y,w,18,0x6a5674,{nx:.2});k.poly([[x-1.5,y],[x+w/2,y-8],[x+w+1.5,y]],0x4a3e60,{nx:.3});k.rect(x+w/2-1,y+6,3,4,0xffc060,{e:100})}},
 surface(k){const hole=(x,y)=>{const w=26,cx=149;if(y>128)return false;const d=Math.abs(x+.5-cx);if(d>w)return false;return y>22+Math.pow(d/w,1.8)*34};
  k.wall(0,0,200,124,0x605c70,7,16,8);for(let y=0;y<128;y++)for(let x=118;x<180;x++)if(hole(x,y))k.P.erase(x,y);
  k.paint(116,14,184,124,(x,y)=>{const d=Math.abs(x+.5-149);if(hole(x,y)||d>31)return null;return y>14+Math.pow(d/31,1.8)*36?{c:mul((y>>3)%2?0x7c768c:0x8c869c,.9),nx:d>26?(x<149?.6:-.6):0,ny:.2}:null});
  k.floor(124,200,149,0x5e5a6c,5);
  // 바깥 길과 바퀴 자국
  k.paint(123,92,176,125,(x,y)=>{const n=noise(x/4,y/2,3);return{c:mul(0x7a6660,.8+n*.35),ny:-.6}});
  for(const s of[-1,1])for(let y=90;y<200;y++){const t=(y-90)/110,x=147+s*(1.6+t*17)-t*30;k.rect(x-(1+t*2),y,2+t*4,1,y<124?0x3e302e:0x2e2628,{nx:s*.4,ny:.3})}
  // 제단
  k.dark(58,128,54,6,.4);k.paint(18,68,98,124,(x,y)=>{const n=noise(x/9,y/9,6),v=Math.abs(noise(x/11+y/17,y/6,9)-.5)<.03;return{c:v?0x8a86a0:mul(0xb0acbc,.82+n*.22),nx:x<21?-.6:x>94?.6:0}});k.rect(12,58,92,4,0xd8d4e0,{ny:-.85});k.rect(12,62,92,5,0xb8b4c4);k.rect(15,67,86,2,0x7a7688,{ny:.6});for(const x of[24,88])k.round(x-4,69,8,55,0xb8b4c4);
  k.arch(40,76,36,48,()=>({c:0x120e14}));for(let i=0;i<8;i++){const y=90+i*4.4,w=30-(7-i)*1.6;k.rect(58-w/2,y,w,1.6,mix(0xffc070,0x8a5830,i/8),{ny:-.8,e:44-i*4});k.rect(58-w/2,y+1.6,w,2.8,mix(0x8a5830,0x2e2224,i/8),{e:14-i})}
  k.poly([[76,88],[92,82],[92,130],[76,124]],(x,y)=>({c:x%5===0?0x3a281e:mul(0x7a5436,.8+noise(x/2,y/12,3)*.35),nx:-.5}));for(const y of[92,116])k.poly([[76,y],[92,y-3],[92,y],[76,y+3]],0x5a5662,{nx:-.4,mat:{gloss:.6}});k.ell(88,106,1.6,2.2,0xd8a850,{mat:{gloss:.9}});
  k.candle(22,58,15);k.candle(94,58,13);k.candle(31,58,8)},
 lights:[lt(22,38,0xffb060,.42,74),lt(94,40,0xffb060,.36,66),lt(58,96,0xffb870,.34,46),lt(149,104,0xffb890,.2,50,{soft:true})],
 fx(r){V(r,.85,90,82,140,18,0xb88a98,.5,2);V(r,.42,-60,146,320,30,0x54506a,.35,6)}}),
});
