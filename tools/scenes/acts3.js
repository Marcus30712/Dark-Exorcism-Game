import {K,SPR,def,env,sky,sea,V,plume,lt,hash,mix,mul,inPoly,noise,flat,inBat} from './kit.js';
import {coach,wolf,runner} from './coach.js';
const NIGHT=[0x0a0e1e,0x0f1528,0x151e36,0x1c2946,0x263656,0x334666,0x465a78];
const MOON=[.62,.74,1];
const gold=(x,y)=>[0xf4cc58,0xd8a038,0xa87420,0xffe690][hash(x,y,3)*4|0];
// 해골 하나(8×8)
const skull=(k,x,y,s,c,d=1)=>{x=Math.round(x)+.5;y=Math.round(y)+.5;const w=4*s;k.paint(x-w,y-w,x+w+1,y+w*1.1,(a,b)=>{const u=(a+.5-x)/w,v=(b+.5-y)/w;const cr=u*u+(v+.1)*(v+.1)*1.15<1&&v<.55,jaw=Math.abs(u)<.55&&v>=.45&&v<.95;if(!cr&&!jaw)return null;const eye=((Math.abs(u)-.42)/.24)**2+((v-.05)/.24)**2<1,no=Math.abs(u)<.13&&v>.25&&v<.45,t=v>.68&&((a|0)%2===0);return{c:eye||no?0x14121a:t?mul(c,.45):mul(c,d*(.85+hash(a,b)*.15)),nx:flat(u*.95),ny:flat(v*.8)}})};
const bone=(k,x,y,l,c)=>{k.cap(x,y,x+l,y,1.1,1.1,c);for(const q of[x,x+l]){k.ell(q,y-1,1.4,1.3,c);k.ell(q,y+1.2,1.4,1.3,c)}};
const light=(k,x,y,s,on)=>{ // 등대
 k.paint(x-10*s,y-58*s,x+10*s,y,(a,b)=>{const t=(y-b)/(58*s),w=(9-t*3.6)*s,u=(a+.5-x)/w;if(Math.abs(u)>1)return null;const red=Math.floor(t*5.2)%2===1,n=noise(a/3,b/2,4);return{c:mul(red?0xa83c34:0xd0ccc8,.84+n*.2),nx:u*.95,ny:0}});
 for(const[q,v]of[[14,0],[34,0]])k.rect(x-1*s,y-q*s,2*s,4*s,on?0xffd080:0x24222c,on?{e:80}:{});
 k.rect(x-8*s,y-60*s,16*s,2.4*s,0x3c3a48,{ny:-.6});for(let i=-7;i<=7;i+=2)k.rect(x+i*s,y-64*s,1,4*s,0x3c3a48);k.rect(x-7.6*s,y-64.5*s,15.4*s,1,0x4c4a58);
 k.rect(x-4.5*s,y-71*s,9*s,11*s,on?0xffe8a0:0x3c4a5c,on?{e:170}:{mat:{gloss:.8}});for(const i of[-4.5,-1,3])k.rect(x+i*s,y-71*s,1,11*s,0x2c2a36);k.poly([[x-6.6*s,y-71*s],[x,y-80*s],[x+6.6*s,y-71*s]],0x8c302c,{nx:.3,ny:-.4});k.rect(x-.5,y-84*s,1,5*s,0x3c3a48)};
export const last=()=>({
/* 6막 시작: 붉은 천이 걸린 마을 어귀, 우물가의 쇳덩이 */
act6start:def({haze:0x7c8a5c,to:.4,key:[110,30],env:env([.15,.17,.2],[.24,.27,.24],[1,.9,.6],.5),
 sky:S=>sky(S,[0x141a2a,0x1e2a38,0x2c4044,0x46604e,0x748450,0xb0a858,0xe4d078],122,{stars:0,s:8,glow:[96,112,44],cl:{y0:6,t:.56,c:[[0x34464e,0x1c2834],[0x6a7e58,0x3c5248],[0xd0bc70,0x8c9054]]}}),
 far(k){k.paint(0,80,200,150,(x,y)=>y>104-noise(x/14,1,3)*9?{c:0x4c5c4c,ny:-.4}:null);for(const[x,w,h]of[[62,16,26],[84,14,20],[108,15,24],[124,12,18]]){k.rect(x,112-h,w,h,0x4e5a50,{nx:.2});k.poly([[x-2,112-h],[x+w/2,102-h],[x+w+2,112-h]],0x3a4240)}},
 mid(k){for(const[x,y,w,s]of[[-6,74,46,1],[42,86,26,2],[132,82,26,3],[160,70,46,4]]){k.paint(x,y,x+w,138,(a,b)=>{const u=(a-x)%12<2||(b-y)%20<2||Math.abs(((a-x)%24)-((b-y)%20)*1.2)<1.2;return{c:mul(u?0x3a3438:0xa4a890,.72+noise(a/6,b/5,s)*.4),nx:a>x+w-4?.7:-.1}});k.poly([[x-4,y],[x+w*.5,y-w*.62],[x+w+4,y]],(a,b)=>({c:mul(b%3===0?0x2e3440:0x4c5664,.7+noise(a/3,b/2,s)*.5),nx:a>x+w/2?.6:-.4,ny:-.5}));k.rect(x+w*.62,y-w*.55,5,w*.34,0x5c4a44,{nx:.2});
   for(let i=0;i<w/18;i++){const wx=x+7+i*18,wy=y+14;k.rect(wx,wy,8,9,s===3?0xffb850:0x141820,s===3?{e:80}:{});k.line(wx-1,wy,wx+9,wy+9,0x8a6c50,1.6);k.line(wx+9,wy,wx-1,wy+9,0x8a6c50,1.6)}}},
 surface(k){k.paint(0,118,200,200,(x,y)=>{const e=127+noise(x/20,3,4)*4;if(y<e)return null;const n=noise(x/6,y/2.4,5),m=noise(x/18,y/7,9);return{c:m>.64?mul(0x4a5a58,.8+n*.3):mul(0x6a6050,.7+n*.45),nx:(n-.5)*.9,ny:-.45,mat:{gloss:m>.64?.25:0}}});
  // 우물
  k.dark(158,138,26,4,.45);k.wall(140,114,176,138,0x8a8480,3,9,6);for(let y=114;y<138;y++)for(let x=140;x<176;x++)k.P.setNormal(x,y,flat((x-158)/18),0);k.ell(158,114,18,4.5,0xa8a29a,{ny:-.7});k.ell(158,114,14,3,0x0c0a10);for(const x of[142,171])k.round(x,84,3,30,0x5c4434);k.round(143,92,30,3,0x6c5040);k.poly([[136,86],[158,70],[180,86]],(x,y)=>({c:mul(y%4===0?0x4a342c:0x7a5a44,.75+noise(x/3,y/2,3)*.4),nx:x>158?.6:-.5,ny:-.5}));k.rect(157,94,1,8,0xc0a880);k.round(154,102,8,7,0x7a5638);k.rect(154,103,8,1,0x4a4a54);
  // 쇳덩이: 지금 게임의 증기 인간
  k.dark(98,139,30,5,.4);k.spr('steam',72,80,{eye:v=>((v>>16)>200&&(v&255)<90&&((v>>8)&255)<190),mat:{gloss:.35,receive:.7}});
  // 붉은 천
  for(const x of[16,60]){k.dark(x+2,146,8,2,.5);k.round(x,38,4,108,0x6a4a34);k.ell(x+2,38,2.6,2.4,0x8a6448)}k.line(18,43,62,43,0xc9b088,1.4);
  k.paint(18,43,63,84,(x,y)=>{const u=(x-18)/44,v=y-44,e=26+noise(x/4.4,1,7)*24-Math.abs(u-.5)*10;if(v<0||v>e)return null;const f=Math.sin(u*19+v*.06);return{c:mul(f>.6?0xd83c40:f<-.6?0x7c1420:0xb0242c,v<2?.7:.95),nx:f*.8,ny:v>e-3?.3:-.1,mat:{transl:.4}}});
  for(let i=0;i<30;i++){const x=hash(i,3)*200,y=146+hash(3,i)*50;k.ell(x,y,1.5+hash(i,4)*3,1+hash(i,5)*1.6,0x7c6858)}},
 lights:[lt(98,112,0xff8a3a,.36,58)],
 fx(r){plume(r,.85,26,46,8,-6,4,14,0x6c5a50,.6,8,2);plume(r,.85,188,40,170,-10,4,14,0x6c5a50,.6,8,5);plume(r,.4,93,97,74,82,2,8,0xd8ccc0,.45,-6,7);plume(r,.4,103,97,122,82,2,8,0xd8ccc0,.45,6,9);V(r,.75,-60,108,320,30,0x98a070,.45,3);V(r,.42,-60,138,320,26,0x5c6a58,.35,6)}}),
/* 6막 끝: 열린 가슴판에서 쏟아지는 검은 흙 */
act6end:def({key:[125,36],env:env([.13,.11,.12],[.1,.1,.1],[1,.8,.56],.4),
 surface(k){k.paint(0,0,200,200,(x,y)=>{const n=noise(x/14,y/14,3);return{c:mul(0x2e2624,.7+n*.5)}});k.planks(150,200,100,0x4c3a30,4);
  const br=(x,y,s)=>{const n=noise(x/16,y/10,s),m=noise(x/3,y/3,s+2);return mul(m>.8?0x5c7a64:mix(0xc08c3c,0x8a5c28,n),.82+m*.2)};
  // 몸통: 둥근 놋쇠
  k.dark(98,160,92,8,.4);k.paint(14,30,186,162,(x,y)=>{const t=(y-30)/132,w=(76+Math.sin(Math.min(1,t*1.15)*3.0)*10-Math.max(0,.12-t)*200),u=(x+.5-100)/w;if(Math.abs(u)>1)return null;return{c:br(x,y,5),nx:u*.92,ny:t<.12?-.7:t>.92?.5:-.05,mat:{gloss:.75}}});
  for(const y of[44,148])k.paint(14,y,186,y+7,(x,yy)=>{if(!k.P.has(x,yy)||Math.abs(x-100)>84)return null;const u=(x-100)/84;if(Math.hypot(u,0)>1)return null;return{c:0xa47430,nx:u*.9,ny:yy<y+2?-.6:yy>y+5?.6:0,mat:{gloss:.8}}});
  for(const y of[47.5,151.5])for(let x=26;x<180;x+=12)k.ell(x,y,2,2,0xe8c070,{mat:{gloss:.9}});
  // 굴뚝관과 압력계
  k.round(26,8,12,30,0x9a6c34,{mat:{gloss:.7}});k.rect(24,8,16,4,0xc89a4c,{ny:-.6});k.ell(34,82,10,10,0xb08038,{mat:{gloss:.9}});k.ell(34,82,7.6,7.6,0xe8dcc0,{nx:0,ny:0});for(let i=0;i<7;i++){const a=2.4+i*.76;k.rect(34+Math.cos(a)*6,82+Math.sin(a)*6,1,1,0x3a2c24)}k.line(34,82,30,78,0xa01c20,1);
  // 가슴 구멍
  k.poly([[62,60],[138,60],[138,148],[62,148]],0x6a4820,{ny:.3,mat:{gloss:.6}});k.poly([[66,64],[134,64],[134,150],[66,150]],(x,y)=>({c:mul(0x1c1412,.7+noise(x/5,y/5,2)*.6)}));for(const[x,y,r]of[[80,74,8],[116,72,10]]){for(let i=0;i<10;i++){const a=i*.628;k.rect(x+Math.cos(a)*r-1,y+Math.sin(a)*r-1,2.4,2.4,0x7a5828)}k.ell(x,y,r-1,r-1,0x7a5828,{mat:{gloss:.7}});k.ell(x,y,r*.4,r*.4,0x2a1c14)}
  // 문짝: 안쪽에 산과 빙하 아래 공방
  k.shade([[138,58],[186,50],[190,150],[138,150]],.6);k.poly([[138,60],[184,48],[184,140],[138,150]],(x,y)=>({c:br(x,y,9),nx:-.45,mat:{gloss:.75}}));k.poly([[143,66],[179,57],[179,131],[143,141]],(x,y)=>({c:mul(0x7c5626,.85+noise(x/5,y/4,3)*.25),nx:-.4,mat:{gloss:.5}}));
  const sk=(x)=>-(x-161)*.25;k.paint(146,60,177,136,(x,y)=>{const yy=y-sk(x);const m=Math.max(70+Math.abs(x-155)*1.5,0),m2=62+Math.abs(x-166)*1.7,t=Math.min(m,m2);if(yy>t&&yy<92)return{c:yy<t+7?0xf0f4ff:x>(m<m2?155:166)?0xa8c4dc:0x6c8cb0,nx:-.3,mat:{receive:.8}};if(yy>=92&&yy<96)return{c:0xd0ecf8,nx:-.3,e:20};if(yy>=98&&yy<112&&x>153&&x<170)return{c:yy<101&&Math.abs(x-161.5)<(yy-97)*3+3||yy>=101?(yy>104&&x>159&&x<164?0xffb850:0x3c2818):0x7c5626,nx:-.3,e:yy>104&&x>159&&x<164?70:0};if(yy>116&&yy<126&&Math.round(yy)%4===0&&x>150&&x<150+22*(.7+hash(Math.round(yy),2)*.3))return{c:0xe8c070,nx:-.3};return null});for(const y of[72,132])k.round(134,y,8,6,0xd0a048,{mat:{gloss:.9}});k.ell(180,96,2,3,0xe8c070,{mat:{gloss:.9}});
  // 쏟아지는 흙
  const top=x=>84+Math.abs(x-98)*.3+noise(x/5,1,3)*8;k.dark(100,190,86,14,.4);
  k.paint(10,70,192,200,(x,y)=>{let ok;if(y<146)ok=x>66&&x<134&&y>top(x);else{const w=34+Math.pow((y-146)/54,.7)*52+noise(x/4,y/4,6)*5;ok=Math.abs(x-100)<w}if(!ok)return null;const n=noise(x/3,y/2.6,8),m=noise(x/1.5,y/1.4,2),g=noise(x/9,y/8,4);return{c:n>.72?0x6e5644:m>.74?0x54402f:n<.28?0x18100e:mix(0x3a2a20,0x2a1e18,g),nx:(noise(x/3+.8,y/2.6,8)-n)*3,ny:-.35+(n-.5)*1.3}});
  for(let i=0;i<46;i++){const x=20+hash(i,5)*160,y=150+hash(5,i)*46;k.ell(x,y,1+hash(i,6)*2.4,.8+hash(i,7)*1.6,hash(i,8)>.5?0x4e3c2e:0x2c2018)}},
 lights:[lt(30,30,0xffb060,.42,130,{soft:true}),lt(100,72,0xff8038,.3,46)],
 fx(r){r.fx.style({blend:'alpha',lit:false,gain:1,z:.3});for(let i=0;i<26;i++)r.fx.rect(66+hash(i,31)*68|0,66+hash(i,32)*50|0,1,1,i%3?0x8a6c50:0xffb060,.8);plume(r,.32,100,150,100,110,30,22,0x6a5040,.28,3,4)}}),
/* 7막 시작: 빙하 위의 길, 혼자 남은 나그네와 얼음 위의 커다란 그림자 */
act7start:def({haze:0x7ca0c8,to:.5,key:[50,28],env:env([.19,.24,.36],[.26,.32,.44],[.86,.92,1],.62),
 sky:S=>sky(S,[0x14264a,0x1c3460,0x284878,0x386090,0x5480aa,0x7ca4c6,0xaccae0],104,{stars:40,s:9,glow:[120,104,60],cl:{y0:10,t:.64,c:[[0x3c5c8a,0x24406c],[0x80a8c8,0x5078a4],[0xd4e6f2,0x98bcd4]]}}),
 far(k){k.peak(28,112,46,78,0xc4d8ee,0x5a80ae,1,3);k.peak(172,112,56,88,0xc4d8ee,0x5a80ae,1,6);k.peak(98,112,44,54,0xb4cce6,0x5478a6,1,9)},
 mid(k){k.paint(0,80,200,150,(x,y)=>{const h=102-noise(x/10,1,5)*12-(hash(x>>3,4)>.6?5:0);if(y<h)return null;const n=noise(x/3,y/12,6);return{c:mul(y<h+2?0xe8f4ff:mix(0x7cb0d4,0x4c84b4,(y-h)/30),.82+n*.28),nx:(n-.5)*1.8,ny:-.2,mat:{gloss:.5}}})},
 surface(k){k.paint(0,104,200,200,(x,y)=>{const e=112+noise(x/24,2,4)*5;if(y<e)return null;const n=noise(x/12,y/4,5),m=noise(x/3,y/1.4,8);return{c:n>.6?0xdcecfa:n<.3?0x90b8d8:0xb8d4ea,nx:(noise(x/12+.4,y/4,5)-n)*3,ny:-.45,mat:{gloss:n<.4?.7:.2}}});
  // 갈라진 틈: 안쪽이 푸르게 비친다
  for(const p of[[[0,136],[30,128],[62,136],[70,142],[40,150],[0,146]],[[132,124],[166,118],[200,124],[200,132],[168,130]],[[84,170],[130,160],[176,172],[200,170],[200,182],[150,184]]]){k.poly(p,(x,y)=>{const up=!inPoly(p,x+.5,y-2),up2=!inPoly(p,x+.5,y-5);return{c:up?0xe8f8ff:up2?0x58b0e0:mix(0x2468a0,0x0c2444,noise(x/5,y/3,3)),e:up2&&!up?60:0,ny:up?-.7:.4,mat:{gloss:.6}}})}
  for(const[x,y,h,w]of[[12,130,20,8],[22,132,13,6],[190,118,24,9],[180,120,14,6]])k.poly([[x-w/2,y],[x-w*.2,y-h],[x+w*.15,y-h*.9],[x+w/2,y]],(a,b)=>({c:a>x?0x8cc4e4:0xd8f0fc,nx:a>x?.8:-.6,mat:{gloss:.8}}));
  k.man(62,131,.86);
  // 얼음을 건너뛰는 큰 것
  const D=0x2c2e40,C=(a,b,c,d,e,f)=>k.cap(a,b+10,c,d+10,e,f,D);k.dark(142,130,30,4,.55);
  C(132,86,144,66,8.5,9.5);C(146,62,153,58,5,4.6);k.ell(155,64,7,7.6,D);k.poly([[149,60],[152,52],[160,53],[163,61],[158,58]],0x14141e);C(150,57,146,66,2.4,1.4);
  C(148,66,166,72,4.6,3.6);C(166,72,178,66,3.4,2.6);for(const[a,b]of[[184,62],[185,66],[183,70]])C(178,66,a,b,1.5,.7);C(136,68,122,80,4.8,3.6);C(122,80,110,76,3.4,2.4);for(const[a,b]of[[104,73],[104,78]])C(110,76,a,b,1.5,.7);
  C(136,90,154,98,6,4.6);C(154,98,162,114,4.4,3);C(162,114,170,116,2.6,1.6);C(128,90,116,102,6,4.2);C(116,102,100,104,4,2.6);C(100,104,96,111,2.6,1.6);
  k.poly([[124,82],[138,70],[146,84],[134,106],[120,102]],(x,y)=>({c:Math.sin(x*.7+y*.4)>.6?0x4a4254:0x363244,nx:flat((x-134)/11),ny:-.1}));k.poly([[120,100],[126,94],[112,108],[106,104]],0x363244);
  k.rect(158,63,2,1.6,0xffe070,{e:170});k.rect(153,63,1.4,1.6,0xffe070,{e:150});k.line(151,70,157,71,0x8a909c,1)},
 lights:[lt(71,121,0xffb860,.42,46)],
 fx(r){V(r,.75,-60,96,320,26,0xa8c8e0,.4,2);r.fx.style({blend:'alpha',lit:false,gain:1,z:.3});for(let i=0;i<70;i++)r.fx.rect(hash(i,81)*200|0,hash(i,82)*190|0,i%4?2:4,1,0xf0f8ff,i%3?.5:.85)}}),
/* 7막 끝: 산의 왕의 보물 더미 위 낡은 책, 마지막 장의 등대 */
act7end:def({key:[95,40],env:env([.12,.15,.16],[.12,.15,.16],[1,.9,.6],.42),
 surface(k){k.wall(0,0,200,140,0x4a5a58,5,26,17);for(const x of[10,62,130,180]){k.paint(x-9,0,x+9,140,(a,b)=>{const u=(a+.5-x)/9,f=Math.sin(u*9);return{c:mul(0x6a827c,.75+noise(a/2,b/16,x)*.3),nx:flat(u*.8+f*.3)}});k.rect(x-11,20,22,5,0x7c948c,{ny:-.5});k.rect(x-11,25,22,2,0x3c4a48,{ny:.6})}
  for(let i=0;i<24;i++){const x=i*9+hash(i,2)*5,h=5+hash(i,3)*15;k.poly([[x-2.6,0],[x+2.6,0],[x,h]],0x8ca8a4,{nx:.2})}
  // 뒤쪽 보물들
  const pile=x=>112+noise(x/14,1,4)*9-Math.exp(-(((x-28)/22)**2))*13-Math.exp(-(((x-176)/20)**2))*12;
  k.round(164,64,14,40,0xb8b4c0);k.ell(171,64,9,4,0xd8d4dc,{ny:-.7});k.paint(160,46,182,64,(x,y)=>{const u=(x-171)/8,v=(y-57)/9;return u*u+v*v<1&&v<.6?{c:0xc8c4d0,nx:u,ny:v}:null});k.cap(20,96,20,58,1.4,1.4,0x8a6a40);k.poly([[14,60],[20,42],[26,60],[20,66]],0xb0bcc8,{nx:.4,mat:{gloss:.9}});k.ell(44,92,13,13,0x9a3030);k.ell(44,92,10,10,0xc89a40,{mat:{gloss:.8}});k.ell(44,92,4,4,0xf0d080,{mat:{gloss:.9}});
  k.paint(0,90,200,200,(x,y)=>{if(y<pile(x))return null;const r=y>>1,q=(x+(r%3)*2)>>2,h=hash(q,r,5),fx=(x+(r%3)*2)&3,top=(y&1)===0;return{c:h<.16?0x5a3c14:top?mix(gold(q,r),0xfff0a0,h>.86?.7:0):mul(gold(q,r),.62),nx:(fx-1.5)*.35+(h-.5)*.7,ny:top?-.65:.3,e:h>.97?70:0,mat:{gloss:.85}}});
  // 왕관과 보석
  k.poly([[18,118],[15,98],[22,107],[27,94],[33,106],[39,95],[42,108],[48,99],[45,118]],(x,y)=>({c:y>112?0xd8a038:0xf4cc58,nx:flat((x-32)/15),mat:{gloss:.9}}));for(const x of[23,31.5,40])k.ell(x,115,1.8,1.8,0xc02838,{e:30,mat:{gloss:1}});
  for(const[x,y,c]of[[56,126,0x38b070],[146,130,0xd03048],[160,120,0x4888e0],[128,140,0x9a58d0],[72,142,0xd03048],[182,128,0x38b070]]){k.poly([[x-4,y],[x-2,y-3],[x+2,y-3],[x+4,y],[x,y+5]],(a,b)=>({c:b<y?mix(c,0xffffff,.45):a>x?mul(c,.7):c,e:26,nx:a>x?.6:-.5,mat:{gloss:1}}))}
  k.round(106,124,9,8,0xe0b048,{mat:{gloss:.9}});k.ell(110.5,124,5,1.8,0x5a3010);
  // 책
  k.dark(100,122,56,6,.4);k.book(100,58,48,56,{cover:0x5c2420,ink:(d,t,v)=>{if(d<0){const X=(.52-t)*48,Y=(v-.45)*56,r=Math.hypot(X,Y);if(Math.abs(r-17)<.8||Math.abs(r-14.6)<.5)return 0xa02430;return inBat(X/1.02,Y/1.02)?0x7a1824:0}
   const X=(t-.52)*48,Y=(v-.5)*56;if(Y>9&&Y<9+3+(X+14)*.25&&X>-15&&X<15||Y>=12&&Y<21&&X>-15+(Y-12)*.5&&X<16)return noise(X/2,Y/2,3)>.55?0x4c4038:0x74624c;if(Math.abs(X)<3.4-(9-Y)*.045&&Y>-14&&Y<=10)return X<-1?0x8a7458:0x4c4038;if(Math.abs(X)<3&&Y>-19&&Y<=-14)return 0xe0a030;if(Y<=-19&&Y>-23&&Math.abs(X)<(Y+23)*.9)return 0x9c2c28;if((X<-4||X>4)&&Math.abs(Y+16.5+Math.abs(X)*.18)<.7&&Math.abs(X)<18)return 0xc89a50;if(Y>21&&Y<24&&((X*1.3|0)%4))return 0x5078a0;return 0}})},
 lights:[lt(100,60,0xffe0a0,.4,96,{soft:true}),lt(100,130,0xffc050,.26,90,{soft:true})],
 fx(r){r.fx.style({blend:'alpha',lit:false,gain:1,z:.3});for(let i=0;i<22;i++){const x=hash(i,41)*200|0,y=118+hash(i,42)*70|0;r.fx.rect(x-1,y,3,1,0xfff0b0,.7);r.fx.rect(x,y-1,1,2,0xfff8d8,.9)}plume(r,.3,100,60,100,10,30,54,0x8a9470,.22,2,3)}}),
/* 8막 시작: 불 꺼진 등대, 하늘을 달리는 늑대와 달을 가리는 새 그림자 */
act8start:def({haze:0x5a5c84,to:.5,key:[60,28],env:env([.12,.14,.25],[.2,.22,.34],MOON,.6),
 sky:S=>{sky(S,[0x0c1128,0x121a3a,0x1b264e,0x283462,0x3e4474,0x5e5880,0x86708a],138,{stars:60,s:10,moon:[142,86,28],glow:[142,86,62],cl:{y0:8,t:.65,c:[[0x384878,0x202c58],[0x545e8c,0x343e6c],[0x9080a0,0x605c84]]}});
  // 하늘을 달리는 늑대: 구름과 별빛으로 된 몸
  const k=K(S,1),W=(x,y,s,c)=>runner(k,x,y,s,(a,b)=>hash(a,b,7)>.975?0xf0f4ff:noise(a/6,b/2.6,3)>.6?mix(c,0xb8c8ff,.3):c);W(64,70,1.0,0x7c94d8);W(14,66,.8,0x6880c4);for(const[x,y,w]of[[-6,59,12],[44,62,10],[46,66,8]])for(let i=0;i<w;i++)k.rect(x+i,y+Math.sin(i*.4)*1.2,1,1,i>w*.5?0x7890d0:0x40548c);for(const[x,y]of[[82,57.6],[28.6,55.8]])k.rect(x,y,1.6,1.4,0xffe890)},
 surface(k){sea(k,138,200,0x1e3658,0xb8c0d8,{path:142,s:6});
  k.paint(0,108,86,200,(x,y)=>{const t=x<10?120:117-Math.sin((x-10)/70*3)*4+noise(x/6,2,3)*3,edge=72-Math.pow(Math.max(0,(y-128)/60),.8)*14+noise(y/5,3,6)*9;if(y<t||x>edge)return null;const n=noise(x/6,y/9,4),m=noise(x/2.4,y/4,8);return{c:mul(y<t+3?0x5c6a5c:mix(0x4c4660,0x343048,(y-118)/80),.7+n*.4+m*.2),nx:x>edge-7?.8:(n-.5)*1.8,ny:y<t+3?-.7:(m-.5)*.7}});
  light(k,40,118,.92,0);k.rect(52,109,13,9,0x7c7684,{nx:.2});k.poly([[50,109],[58.5,102],[67,109]],0x4a3c48,{nx:.4});k.rect(57,112,3,6,0x2a2430);for(let i=0;i<7;i++)k.rect(66+i*3,112+i*.5,1,5,0x5a5468);
  for(let i=0;i<40;i++){const x=58+hash(i,3)*24,y=136+hash(3,i)*6;k.rect(x,y,3,1,0xd0d8e8,{e:16})}
  // 달을 가리는 새
  const D=0x1a1826,cx=142,cy=84;k.paint(cx-64,cy-34,cx+65,cy+36,(x,y)=>{const u=Math.abs(x+.5-cx),v=y+.5-cy;const top=-9-Math.sin(Math.min(1,u/52)*2.7)*13+u*.02,fin=(u*.5%5)*1.5,bot=(u<16?6:9-Math.pow((u-16)/42,1.4)*20)+(u>10?fin:0);if(u<60&&v>top&&v<bot&&u<58+v*.2){const f=(u%5)<1;return{c:v<top+2?0x4c4864:f?0x100e18:v>bot-6?0x262234:D,nx:(x>cx?1:-1)*(f?.6:.2),ny:v<top+2?-.8:.2}}return null});
  k.ell(cx,cy-2,8.5,15,D);k.cap(cx,cy-14,cx-2,cy-23,6,4.6,D);k.poly([[cx-6,cy-25],[cx-13,cy-21],[cx-6,cy-19]],0x8a7448,{nx:-.4});k.rect(cx-5,cy-25,2,1.6,0xffc040,{e:170});k.poly([[cx-6,cy+10],[cx+6,cy+10],[cx+12,cy+31],[cx+5,cy+27],[cx,cy+33],[cx-5,cy+27],[cx-12,cy+31]],(x,y)=>({c:(x-cx)%4===0?0x100e18:0x262234}));for(const s of[-1,1]){k.cap(cx+s*4,cy+12,cx+s*6,cy+19,1.5,1,0x7a6440);for(const q of[-2,0,2])k.cap(cx+s*6,cy+19,cx+s*6+q,cy+23,.8,.5,0x7a6440)}},
 fx(r){V(r,.6,-60,126,320,24,0x5c5e88,.45,3)}}),
/* 8막 끝: 다시 켜진 등대와, 절벽 틈으로 드러난 계단 */
act8end:def({haze:0x3a4878,to:.5,key:[125,30],env:env([.11,.13,.25],[.18,.2,.34],MOON,.45),
 sky:S=>{sky(S,[0x0a0f24,0x0f1732,0x162244,0x1f2f58,0x2c3e6c,0x3e5080,0x586694],146,{stars:70,s:11,cl:{y0:8,t:.66,c:[[0x2a3a68,0x182448],[0x405084,0x283866]]}});
  const k=K(S,1);k.paint(0,0,200,120,(x,y)=>{for(const[s,w0]of[[-1,.16],[1,.2]]){const d=(x+.5-72)*s;if(d<4)continue;const cy=60+(s>0?-d*.12:d*.02),w=3+d*w0;const v=Math.abs(y+.5-cy)/w;if(v<1){const q=(1-v)*(1-d/210)+noise(x/14,y/7,3)*.18,b=[0,.5,.25,.75][(x&1)+((y&1)<<1)]*.12;return{c:q+b>.7?0xf0dca0:q+b>.45?0xb8a888:q+b>.24?0x7c7888:0x4c5480}}}return null})},
 surface(k){sea(k,142,200,0x1e3458,0xd8c498,{path:176,s:9});
  k.paint(20,88,176,200,(x,y)=>{const t=102-Math.sin((x-34)/120*3)*5+noise(x/7,2,3)*3,l=34-Math.pow(Math.max(0,(y-104)/96),.8)*12+noise(y/6,5,2)*8,r=158+Math.sin((y-100)*.06)*8-noise(y/5,3,6)*9;if(y<t||x<l||x>r)return null;const n=noise(x/7,y/11,4),m=noise(x/2.6,y/3.4,8);return{c:mul(y<t+4?0x5c7050:mix(0x5a5068,0x3a3450,(y-104)/90),.68+n*.45+m*.2),nx:x<l+8?-.8:x>r-8?.8:(n-.5)*1.9,ny:y<t+4?-.7:(m-.5)*.8}});
  light(k,72,104,.66,1);k.rect(84,94,14,10,0x8a8490,{nx:.2});k.poly([[82,94],[91,86],[100,94]],0x54444e,{nx:.4});k.rect(89,97,4,4,0xffc060,{e:100});
  // 틈과 계단
  const cx=y=>124+Math.sin((y-104)*.05)*3,w=y=>y<112?(y-104)*1.0+1.5:9.5+(y-112)*.1;k.paint(100,104,150,200,(x,y)=>{const d=x+.5-cx(y),W=w(y)+noise(y/3,1,5)*3;if(Math.abs(d)>W+3.5)return null;if(Math.abs(d)>W)return{c:mul(0x6c6078,.8+noise(x/2,y/2,3)*.4),nx:d<0?.9:-.9};if(y<112)return{c:0x120e16};const s=(y-112)/5.6,f=s-Math.floor(s),i=Math.floor(s);return{c:f<.36?mix(0xffd488,0xa86c38,i/16):mix(0x7a5030,0x2a1c1e,i/16),ny:f<.36?-.8:.4,e:f<.36?Math.max(8,60-i*4):Math.max(0,20-i*2)}});
  for(const[x,y]of[[112,128],[137,142],[113,160]]){k.rect(x,y,2,5,0x5a4634);k.rect(x-.5,y-4,3,4,0xffb040,{e:150});k.rect(x,y-3,1,2,0xfff0c0,{e:200})}
  for(let i=0;i<60;i++){const x=24+hash(i,3)*140,y=184+hash(3,i)*12;k.rect(x,y,4,1,0xb8c4dc)}},
 lights:[lt(72,60,0xffe8a8,.5,60),lt(124,122,0xffa850,.42,44),lt(126,160,0xffa850,.3,46)],
 fx(r){V(r,.6,-60,132,320,24,0x44548a,.4,3)}}),
/* 9막 시작: 뼈로 쌓은 벽과 앞서 가는 푸른 불 */
act9start:def({key:[90,40],env:env([.1,.12,.2],[.1,.1,.1],[.6,.8,1],.2),
 surface(k){k.paint(0,0,200,160,(x,y)=>({c:mul(0x1e1a24,.7+noise(x/3,y/3,3)*.6)}));
  const hole=(x,y)=>{const d=Math.abs(x-100)/38;return d<1&&y>34+Math.pow(d,1.8)*40};
  for(let r=0;r<15;r++){const y=4+r*10.4;if(r%5===3){for(let i=0;i<15;i++){const x=-4+i*15+(r%2)*6;if(!hole(x+5,y))bone(k,x,y-1.5,11,mul(0xb0a288,.75+hash(i,r)*.3)),bone(k,x+4,y+2.4,11,mul(0xa09278,.75+hash(i,r,3)*.3))}continue}for(let i=0;i<21;i++){const x=(r%2)*5+i*10+hash(i,r)*1.6;if(!hole(x,y-4))skull(k,x,y+hash(r,i)*1.4,1.12+hash(i,r,2)*.14,mix(0xb8a888,0x988c80,hash(i,r,4)))}}
  // 아치 틀과 안쪽 굴
  k.paint(56,24,145,150,(x,y)=>{const d=Math.abs(x+.5-100),o=y>26+Math.pow(d/44,1.8)*42&&d<44,i=y>34+Math.pow(d/36,1.8)*40&&d<36;if(!o)return null;if(!i){const a=Math.atan2(y-80,x-100)*7;const j=d>38&&y>78?(y%12)<1:a-Math.floor(a)<.09;return{c:j?0x24202c:mul(0x7a7486,.8+hash(Math.floor(a),y>78?y/12|0:0)*.25),nx:d>30?(x<100?.6:-.6):0,ny:.3}}
   // 굴: 점점 멀어지는 아치
   const q=Math.max(d/36,(y<90?(90-y)/56:0)),ring=Math.floor(Math.pow(q,1.6)*6),n=noise(x/4,y/4,ring);return{c:mul(mix(0x141c30,0x4a5468,ring/6),.75+n*.4),nx:(x<100?.7:-.7)*q,ny:y<80?.4:0}});
  k.floor(138,200,100,0x4c4a5a,6);k.poly([[72,138],[128,138],[118,120],[82,120]],(x,y)=>({c:mul(y%5===0?0x24283a:0x424a60,.8+noise(x/4,y/2,3)*.3),ny:-.6,mat:{gloss:.6}}));
  for(let i=0;i<9;i++)skull(k,[14,26,38,160,174,186,8,192,150][i],[146,150,145,146,151,145,156,157,150][i],1.2,0xb0a084);bone(k,40,158,14,0xa89a80);bone(k,150,162,16,0xa89a80);
  // 푸른 불
  const fl=(x,y,s)=>{k.paint(x-8*s,y-22*s,x+8*s,y+4*s,(a,b)=>{const v=(y+3*s-b)/(24*s);if(v<0||v>1)return null;const c=x+Math.sin(v*4+x)*2.2*s*v,w=(v<.28?Math.sqrt(1-((.28-v)/.28)**2):Math.pow(1-(v-.28)/.72,1.15))*6.4*s,u=Math.abs(a+.5-c)/w;if(u>1)return null;const t=u+v*.55;return{c:t<.45?0xf0fcff:t<.75?0xa0e4ff:t<1.05?0x4aa8ff:0x2464d8,e:t<.45?210:t<1.05?150:100}})};
  fl(100,84,1.35);fl(84,108,.8);fl(117,103,.75);fl(104,121,.5);
  k.man(76,136,.86)},
 lights:[lt(100,74,0x60b4ff,.62,88),lt(84,104,0x60b4ff,.22,44),lt(117,100,0x60b4ff,.22,44),lt(85,126,0xffb060,.4,40)],
 fx(r){V(r,.42,-60,138,320,30,0x3c5a88,.4,4)}}),
/* 9막 끝: 수레에 실린 명부의 또렷한 마지막 줄, 출구의 달빛 */
act9end:def({key:[40,34],haze:0x3c4c74,to:.4,env:env([.1,.12,.2],[.2,.24,.36],MOON,.34),
 sky:S=>sky(S,[0x1a2850,0x243868,0x34508a,0x4c6ca4,0x6c8cbe],130,{stars:30,s:12,moon:[161,52,12],glow:[161,52,36]}),
 far(k){k.paint(130,80,195,150,(x,y)=>y>116-noise(x/8,1,3)*8?{c:0x34466e,ny:-.4}:null);k.tree(176,122,36,0x223058,3);for(const[x,h]of[[146,10],[154,7],[166,9]])k.poly([[x-3,122],[x-3,122-h],[x,120-h],[x+3,122-h],[x+3,122]],0x4a5c88,{nx:.3})},
 surface(k){const hole=(x,y)=>{const d=Math.abs(x+.5-161)/25;return d<1&&y>14+Math.pow(d,1.8)*34&&y<142};
  k.wall(0,0,200,142,0x545066,9,17,9);for(let y=0;y<142;y++)for(let x=134;x<190;x++)if(hole(x,y))k.P.erase(x,y);
  k.paint(128,4,196,142,(x,y)=>{const d=Math.abs(x+.5-161);if(hole(x,y)||d>31||y<6+Math.pow(d/31,1.8)*36)return null;return{c:mul((y>>3)%2?0x7a7890:0x8a88a2,.95),nx:d>25?(x<161?.7:-.7):0,ny:.2}});
  k.floor(142,200,150,0x56536a,7);k.poly([[137,142],[186,142],[150,200],[62,200]],(x,y)=>({c:mix(k.P.colorAt(x,y),0xa8c0f0,.34),ny:-.5,nx:.2}));
  for(const[x,y]of[[8,18],[22,20],[116,16],[8,34],[122,34]])skull(k,x,y,1.2,0x9c9080);
  // 수레
  k.dark(66,168,70,6,.4);const wd=(x,y,s)=>mul(0x7c5a40,.72+noise(x/12,y/1.7,s)*.45);
  const wh=(X,Y,r)=>k.paint(X-r-1,Y-r-1,X+r+2,Y+r+2,(x,y)=>{const a=x+.5-X,b=y+.5-Y,d=Math.hypot(a,b);if(d>r)return null;if(d>r-3.4)return{c:d>r-1.3?0x5c5a64:wd(x,y,3),nx:a/r*.8,ny:b/r*.8,mat:{gloss:d>r-1.3?.7:.1}};if(d<4)return{c:0x8a6a48,nx:a/5,ny:b/5};const an=Math.atan2(b,a)/6.2832*8+.2,f=an-Math.floor(an);return f<3/d?{c:wd(x,y,5),nx:-.2}:null});
  wh(106,144,22);wh(28,146,22);k.poly([[0,112],[128,106],[134,118],[8,126]],(x,y)=>({c:(y+(x*.04)|0)%7===0?0x3c2a20:wd(x,y,8),ny:-.1}));k.poly([[0,110],[128,104],[130,107],[2,113.5]],0x9a7450,{ny:-.8});for(const x of[14,60,112])k.rect(x,108-(x*.02),3,16,0x4c4a56,{mat:{gloss:.7}});
  // 낫
  k.cap(9,118,5,24,1.7,1.4,0x8a6848);k.paint(2,6,52,32,(x,y)=>{const t=(x-4)/46;if(t<0||t>1)return null;const top=25-Math.sin(t*2.2)*17+t*3,bot=top+7*(1-t)+1.4+Math.sin(t*3)*1.6;return y>=top&&y<=bot?{c:y>bot-1.6?0xf0f6ff:0x8c98ac,nx:.2,ny:-.4,mat:{gloss:1}}:null});
  // 명부
  k.dark(66,108,52,4,.5);k.book(66,40,50,62,{cover:0x3a2430,rc:.75,ink:(d,t,v)=>{const l=v*62;if(l<5)return 0;const row=Math.floor((l-5)/5.2),f=(l-5)/5.2-row;if(d>0&&row>=9){if(row===9&&f>.05&&f<.55&&t<.9)return 0xb01824;return 0}if(row>9||f<.1||f>.3)return 0;const e=.62+hash(row,d+2)*.3;return t>.14&&t<e&&hash(Math.floor(t*9),row,d+5)>.12?0x8a7858:0}});
  k.candle(120,104,9)},
 lights:[lt(104,88,0xffd890,.3,42,{soft:true}),lt(120,88,0xffb060,.34,56),lt(150,120,0x90b0ff,.26,70,{soft:true})],
 fx(r){r.fx.style({blend:'add',lit:false,gain:1,z:.48});for(const[l,a]of[[1,.05],[.7,.05]])r.fx.band(160,60,160-70*l,60+130*l,30,44,0x7090d0,a);V(r,.42,-60,150,320,30,0x44527c,.4,5)}}),
act9end_red:def({key:[40,34],haze:0x602838,to:.4,env:env([.13,.09,.15],[.26,.14,.18],[1,.42,.4],.36),
 sky:S=>sky(S,[0x1c0c20,0x34102a,0x541a30,0x7c2a36,0xa84440],130,{stars:30,s:12,moon:[161,60,14,[0x8a2a2a,0xb03a32,0xd0503e,0xe8705a,0xf89078]],glow:[161,60,40]}),
 far(k){k.paint(130,80,195,150,(x,y)=>y>116-noise(x/8,1,3)*8?{c:0x481c30,ny:-.4}:null);k.tree(176,122,36,0x240c1c,3);for(const[x,h]of[[146,10],[154,7],[166,9]])k.poly([[x-3,122],[x-3,122-h],[x,120-h],[x+3,122-h],[x+3,122]],0x6a3040,{nx:.3})},
 surface(k){const hole=(x,y)=>{const d=Math.abs(x+.5-161)/25;return d<1&&y>14+Math.pow(d,1.8)*34&&y<142};
  k.wall(0,0,200,142,0x545066,9,17,9);for(let y=0;y<142;y++)for(let x=134;x<190;x++)if(hole(x,y))k.P.erase(x,y);
  k.paint(128,4,196,142,(x,y)=>{const d=Math.abs(x+.5-161);if(hole(x,y)||d>31||y<6+Math.pow(d/31,1.8)*36)return null;return{c:mul((y>>3)%2?0x7a7890:0x8a88a2,.95),nx:d>25?(x<161?.7:-.7):0,ny:.2}});
  k.floor(142,200,150,0x56536a,7);k.poly([[137,142],[186,142],[150,200],[62,200]],(x,y)=>({c:mix(k.P.colorAt(x,y),0xe06860,.34),ny:-.5,nx:.2}));
  for(const[x,y]of[[8,18],[22,20],[116,16],[8,34],[122,34]])skull(k,x,y,1.2,0x9c9080);
  // 수레
  k.dark(66,168,70,6,.4);const wd=(x,y,s)=>mul(0x7c5a40,.72+noise(x/12,y/1.7,s)*.45);
  const wh=(X,Y,r)=>k.paint(X-r-1,Y-r-1,X+r+2,Y+r+2,(x,y)=>{const a=x+.5-X,b=y+.5-Y,d=Math.hypot(a,b);if(d>r)return null;if(d>r-3.4)return{c:d>r-1.3?0x5c5a64:wd(x,y,3),nx:a/r*.8,ny:b/r*.8,mat:{gloss:d>r-1.3?.7:.1}};if(d<4)return{c:0x8a6a48,nx:a/5,ny:b/5};const an=Math.atan2(b,a)/6.2832*8+.2,f=an-Math.floor(an);return f<3/d?{c:wd(x,y,5),nx:-.2}:null});
  wh(106,144,22);wh(28,146,22);k.poly([[0,112],[128,106],[134,118],[8,126]],(x,y)=>({c:(y+(x*.04)|0)%7===0?0x3c2a20:wd(x,y,8),ny:-.1}));k.poly([[0,110],[128,104],[130,107],[2,113.5]],0x9a7450,{ny:-.8});for(const x of[14,60,112])k.rect(x,108-(x*.02),3,16,0x4c4a56,{mat:{gloss:.7}});
  // 낫
  k.cap(9,118,5,24,1.7,1.4,0x8a6848);k.paint(2,6,52,32,(x,y)=>{const t=(x-4)/46;if(t<0||t>1)return null;const top=25-Math.sin(t*2.2)*17+t*3,bot=top+7*(1-t)+1.4+Math.sin(t*3)*1.6;return y>=top&&y<=bot?{c:y>bot-1.6?0xf0f6ff:0x8c98ac,nx:.2,ny:-.4,mat:{gloss:1}}:null});
  // 명부
  k.dark(66,108,52,4,.5);k.book(66,40,50,62,{cover:0x3a2430,rc:.75,ink:(d,t,v)=>{const l=v*62;if(l<5)return 0;const row=Math.floor((l-5)/5.2),f=(l-5)/5.2-row;if(d>0&&row>=9){if(row===9&&f>.05&&f<.55&&t<.9)return 0xb01824;return 0}if(d>0&&row>=4&&row<9){if(f>.05&&f<.5&&t>.1&&t<.9-hash(row,3)*.2)return 0xb01824;return 0}if(row>9||f<.1||f>.3)return 0;const e=.62+hash(row,d+2)*.3;return t>.14&&t<e&&hash(Math.floor(t*9),row,d+5)>.12?0x8a7858:0}});
  k.candle(120,104,9)},
 lights:[lt(104,88,0xffd890,.3,42,{soft:true}),lt(120,88,0xffb060,.34,56),lt(150,120,0xff7060,.26,70,{soft:true})],
 fx(r){r.fx.style({blend:'add',lit:false,gain:1,z:.48});for(const[l,a]of[[1,.05],[.7,.05]])r.fx.band(160,60,160-70*l,60+130*l,30,44,0xb04048,a);V(r,.42,-60,150,320,30,0x5a2838,.4,5)}}),
/* 10막 시작: 불 켜진 성과 흙 상자, 계단 위의 키 큰 주인 */
act10start:def({haze:0x5a2c44,to:.45,key:[60,30],env:env([.13,.1,.17],[.2,.14,.22],[.9,.66,.72],.42),
 sky:S=>sky(S,[0x120a1e,0x1e102c,0x32163a,0x501e40,0x762c42,0x9c4044,0xc05c4a],140,{stars:50,s:13,moon:[100,24,16,[0xa88078,0xc89c8a,0xe0b8a0,0xf0d0b8,0xfae4d0]],glow:[100,24,40],cl:{y0:8,t:.62,c:[[0x4a2446,0x2a1430],[0x84364a,0x501e3a],[0xc86450,0x843844]]}}),
 far(k){for(const[x,w,h,r]of[[62,15,100,30],[124,14,92,26]]){k.wall(x,134-h,x+w,134,0x4c3450,x,6,4);k.poly([[x-2,134-h],[x+w/2,134-h-r],[x+w+2,134-h]],(a)=>({c:0x34203a,nx:a>x+w/2?.8:-.6}));k.rect(x+w/2-1.5,134-h+12,3,7,0xffb050,{e:110})}},
 surface(k){const T=(x,w,h,r,s)=>{k.wall(x,140-h,x+w,140,0x5c4460,s,8,5);for(let y=140-h;y<140;y++)for(let q=x;q<x+w;q++)k.P.setNormal(q,y,flat((q+.5-x-w/2)/(w/2)*.9),0);k.rect(x-2,140-h,w+4,3,0x74587a,{ny:-.6});k.poly([[x-3,140-h],[x+w/2,140-h-r],[x+w+3,140-h]],(a,b)=>({c:b%4===0?0x281830:0x3e2846,nx:flat((a-x-w/2)/(w/2)),ny:-.2}))};
  k.wall(44,64,156,142,0x54405a,6,12,6);for(let x=44;x<156;x+=10){k.rect(x,58,6,7,0x5c4864);k.rect(x,58,6,1,0x86688c,{ny:-.8})}
  T(22,24,98,34,3);T(154,24,104,36,7);
  const win=(x,y,w=6,h=11)=>{k.arch(x-1,y-2,w+2,h+3,()=>({c:0x84688a,nx:.1}));k.arch(x,y,w,h,(a,b)=>({c:b>y+h*.5?0xffd070:0xff9a40,e:105}));k.rect(x+w/2-.5,y+1,1,h,0x4a2c30)};
  for(const[x,y]of[[31,56],[31,82],[31,106],[163,50],[163,78],[163,104],[54,74],[70,74],[124,74],[140,74],[54,100],[140,100]])win(x,y);
  // 무도회 그림자
  k.arch(74,72,52,64,()=>({c:0x8c6e92,nx:-.1}));k.arch(78,77,44,60,(x,y)=>({c:mix(0xffa048,0xffdc90,(y-77)/60),e:104}));
  for(let i=0;i<6;i++)k.rect(72-i*5,132+i*4,56+i*10,4,i%2?0x6a5270:0x7c6282,{ny:i%2?.1:-.7});k.poly([[88,132],[112,132],[122,156],[78,156]],(x,y)=>({c:Math.abs(x-100)>9+(y-132)*.42?0xd0a048:mul(0x9c1c2a,.85+((y&3)===0?-.25:0)+noise(x/3,y,3)*.2),ny:((y-132)>>2)%2?.1:-.6}));
  k.floor(156,200,100,0x5a4660,8);
  k.dark(100,136,24,4,.5);k.spr('count',69,70,{eye:v=>(v>>16)>200&&((v>>8)&255)<110&&(v&255)<110,c:v=>{const s=((v>>16)+((v>>8)&255)+(v&255))/3;return s<70?mix(v,0x4a3e70,.35):v},mat:null,pale:1});
  // 흙 상자: 줄지어
  for(let j=0;j<4;j++)for(const s of[-1,1])for(let i=2;i>=0;i--){const w=20+j*3,h=11+j*2,x=100+s*(52+j*9+i*(w+4))-w/2,y=118+j*17;if(x<-30||x>205)continue;k.dark(x+w/2+2,y+h,w*.62,2.4,.5);k.crate(x,y,w,h,i+j*5+s,0x7c5636);k.poly([[x+2,y],[x+w*.22+1,y-w*.13],[x+w+w*.16,y-w*.13],[x+w-2,y]],(a,b)=>({c:hash(a,b)>.7?0x5a4434:0x2a1e1a,ny:-.6}))}},
 lights:[lt(100,104,0xffa850,.36,74),lt(34,96,0xff9a48,.24,40,{soft:true}),lt(166,92,0xff9a48,.24,40,{soft:true}),lt(100,160,0xffa850,.2,60,{soft:true})],
 fx(r){V(r,.48,-60,142,320,30,0x7a4458,.32,3);V(r,.4,-60,172,320,34,0x6a3c54,.4,6)}}),
/* 10막의 끝: 무너진 성 너머로 동이 트고, 이야기의 그림자들이 책장으로 돌아간다 */
act10end:def({haze:0xe0a48c,to:.5,key:[90,16],env:env([.2,.17,.27],[.34,.26,.32],[1,.8,.54],.7),
 sky:S=>{sky(S,[0x283462,0x4a4a80,0x7c6496,0xb4809a,0xe49c8c,0xf8c48c,0xffe4a8,0xfff4cc],116,{stars:22,s:14,glow:[100,110,42],pow:1.2,cl:{y0:10,t:.6,c:[[0x6a64a0,0x3e4278],[0xd09aa8,0x8c6c98],[0xffd8a8,0xd89890]]}});const k=K(S,1);k.paint(0,0,200,118,(x,y)=>{const a=Math.atan2(y-112,x-100),d=Math.hypot(x-100,y-112);const p=(a+3.1416)/3.1416*8.5,f=Math.abs(p-Math.floor(p)-.5)*2;if(d<25||f<.52)return null;const q=1-d/132;if(q<=0)return null;const b=[0,.5,.25,.75][(x&1)+((y&1)<<1)]*.12;const m=Math.floor((q+b)*5)/5*.42;return m>0?{c:mix(S.colorAt(x,y),0xffe6b0,m)}:null});k.ell(100,112,25,25,0xfffbe4);k.ell(100,112,21,21,0xffffff)},
 far(k){k.paint(0,90,200,150,(x,y)=>y>114-noise(x/22,1,3)*8?{c:0x9c7484,ny:-.6}:null)},
 mid(k){const rn=(x0,x1,h,s)=>{k.wall(x0,120-h-14,x1,134,0x7c6278,s,8,5);for(let x=x0;x<x1;x++){const t=120-h+(noise(x/4,1,s)-.5)*20;for(let y=120-h-14;y<t;y++)k.P.erase(x,y);k.rect(x,t,1,1,0xffd8a8,{ny:-.8})}};rn(20,42,64,3);rn(42,70,28,6);rn(156,178,56,9);rn(134,156,22,12);k.arch(27,66,8,16,()=>({c:0xffd0a0,e:30}));k.arch(163,74,8,15,()=>({c:0xffd0a0,e:30}));k.arch(50,102,12,22,()=>({c:0xf0b898,e:20}))},
 surface(k){k.paint(0,120,200,200,(x,y)=>{const e=128+noise(x/18,3,5)*5;if(y<e)return null;const n=noise(x/5,y/2.4,4),m=noise(x/16,y/7,7);return{c:mul(m>.58?0x7c6c5c:0x6c5060,.7+n*.45),nx:(n-.5)*1.1,ny:-.5}});
  for(let i=0;i<150;i++){const x=hash(i,6)*200,y=134+hash(6,i)*64,h=2+hash(i,7)*5;k.line(x,y,x+(hash(i,8)-.5)*3,y-h,i%4===0?0xffd8a0:0x8a7864,1,{ny:-.5})}
  for(const[x,y,w,h]of[[18,142,17,10],[40,150,11,7],[158,144,18,11],[178,154,12,8],[8,162,13,8]]){k.dark(x+w/2+1,y+h,w*.65,2.4,.5);k.paint(x,y,x+w,y+h,(a,b)=>({c:mul(0x8c7488,.8+noise(a/3,b/2,3)*.35),nx:a<x+2?-.4:a>x+w-3?.6:0,ny:b<y+2?-.8:.2}))}
  // 펼쳐진 수첩
  k.dark(100,150,42,5,.45);for(const d of[-1,1]){k.poly([[100,150],[100+d*37,140],[100+d*35,127],[100,132]],0x6a2424);k.poly([[100,146],[100+d*34,137],[100+d*31,121],[100,128]],(x,y)=>{const t=Math.abs(x-100)/34;return{c:t<.06?0xb89868:(y+(t*8|0))%4===0&&t>.14&&t<.86?0xc8b48c:mix(0xf0e0b8,0xfffae0,1-t),nx:d*-.2,ny:-.6,e:18}})}},
 lights:[lt(100,122,0xfff0c0,.5,60)],
 fx(r){const f=r.fx;
  // 그림자들이 책장으로: 박쥐가 종잇장과 불티로 풀린다
  f.style({blend:'alpha',lit:false,gain:1,z:.3});const B=(x,y,s)=>{for(let j=-5;j<8;j++)for(let i=-13;i<14;i++)if(inBat(i/s,j/s))f.rect(x+i|0,y+j|0,1,1,0x3c305c,1)};for(const[x,y,s]of[[46,60,1.15],[74,44,.9],[134,54,1.1],[158,38,.8],[70,76,.8],[128,80,.75],[92,86,.55],[112,94,.5]])B(x,y,s);
  for(let i=0;i<44;i++){const t=hash(i,3),a=i*.9,x=100+Math.cos(a)*(4+t*34),y=124-t*76;f.rect(x|0,y|0,i%3?1:2,i%3?2:2,i%4===0?0x4a3a6c:i%2?0xfffbe8:0xffd890,.9)}
  V(r,.7,-60,112,320,24,0xf0b898,.35,3)}}),
});
