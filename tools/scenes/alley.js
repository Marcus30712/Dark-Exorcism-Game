import {hash,mix,mul,inPoly,paint,rect,poly,round,ell,line,noise} from './lib.js';
// 한 점으로 모이는 골목. pose: 그림자가 일어선 정도 0..1
export function alley({W,H,k,vx,vy,inner,g=.43,manX,lampX,deadX,pose=1,film=false,lit=true}){
 const F=100*k,foot=vy+g*inner;
 const wall=(pb,side)=>{
  const sg=side<0?1:-1; // 왼벽은 오른쪽을 본다
  const xs=side<0?[0,vx-inner]:[vx+inner,W];
  const wins=side<0?[[1.02,1.32,-.86,-.5,0],[1.02,1.32,-.2,.1,0],[1.5,1.86,-.86,-.5,0],[1.5,1.86,-.2,.1,1]]:film?[]:[[1.0,1.3,-1.12,-.82,0]];
  if(film)for(const b of [[.5,.62],[.7,.86]])for(const a of [-1.4,-.86,-.2])wins.push([b[0],b[1],a,a+.34,side<0&&b[0]===.7&&a===-.2?1:0]);
  const base=side<0?0x5a4650:0x5c4a52;
  paint(pb,xs[0],0,xs[1],H,.56,(x,y)=>{
   const d=Math.abs(x+.5-vx),Z=F/d,Y=(y+.5-vy)/d; if(Y>g)return null;
   for(const w of wins)if(Z>w[0]-.03&&Z<w[1]+.03&&Y>w[2]-.04&&Y<w[3]+.05){
     const inside=Z>w[0]&&Z<w[1]&&Y>w[2]&&Y<w[3];
     if(!inside)return Y>w[3]?{c:0x9a8c88,ny:-.8,nx:sg*.3}:{c:0x4c3c44,nx:sg*.6};
     const mz=(w[0]+w[1])/2,my=(w[2]+w[3])/2,bar=Math.abs(Z-mz)*d*d/F<.6||Math.abs(Y-my)*d<.6;
     if(w[4]&&lit)return bar?{c:0x3a2418}:{c:mix(0xe08a38,0xffcf70,(Y-w[2])/(w[3]-w[2])),e:Y>my?95:70};
     return bar?{c:0x4a3c48,nx:sg*.5}:{c:mix(0x141420,0x2a3042,(Y-w[2])/(w[3]-w[2])*.8+(hash(x,y>>1)*.2)),nx:sg*.4,mat:{gloss:.5}};
   }
   const bh=.058,r=Math.floor(Y/bh),fy=(Y/bh-r)*bh*d,bl=.15,u=Z/bl+(r&1)*.5,cu=Math.floor(u),fu=(u-cu)*bl*d*d/F;
   if(Y>g-.1)return{c:mix(0x4a4048,0x585058,hash(cu>>1,3,side)),nx:sg*.7,ny:fy<1?-.4:0};
   const q=hash(cu,r,side+7),joint=fy<1||(fu<1&&bl*d*d/F>5.5);
   const stain=noise(Z*6,Y*3,side+3);
   let c=mix(base,q>.86?0x7c5a50:q<.14?0x3c3440:0x68525a,q>.86||q<.14?.8:q);c=mul(c,.72+stain*.4);
   if(joint)return{c:mul(c,.55),nx:sg*.75,ny:.15};
   return{c,nx:sg*(.62+q*.25),ny:fy<2?-.35:.05};
  });
 };
 // 벽에 비친 '다른 것': 굽은 등, 내민 머리, 치켜든 갈퀴손. 좌표는 200칸 그림 기준
 const beast=(p)=>{const L=(a,b)=>a+(b-a)*p,caps=[],C=(x0,y0,x1,y1,r0,r1)=>caps.push([x0,y0,x1,y1,r0,r1]);
  if(film){ // 큰 화면에서는 몸이 네모난 덩어리로 보여, 솟은 등에서 허리로 좁아지고 엉덩이가 처지게 하고 뒷팔을 따로 늘어뜨린다
   C(L(182,177),L(100,64),L(188,186),L(118,92),L(13,16),L(14,17));C(L(188,186),L(118,92),L(190,188),L(150,132),15,12);C(190,150,186,176,14,17);C(L(180,172),L(98,60),L(190,186),L(96,56),L(10,11),12);
   C(L(192,196),L(104,74),L(200,208),L(128,108),7,5);C(L(200,208),L(128,108),L(200,204),L(150,138),5,3.4);for(const a of[-3,0,3])C(L(200,204)+a*.6,L(150,138),L(200,204)+a*1.5,L(158,149),1.7,.3)}
  else{
  C(L(188,186),L(104,68),190,170,L(15,20),22);            // 몸통
  C(L(182,179),L(98,64),L(192,190),L(100,62),L(13,15),16);} // 굽은 등
  C(L(172,171),L(98,58),L(163,162),L(100,63),6,5.5);        // 목
  C(L(162,160.5),L(97,60),L(159,157),L(101,66),7,5);        // 머리와 턱
  C(L(160,158),L(92,54),L(156,152),L(94,57),2.2,1.4);       // 툭 튀어나온 이마
  C(L(170,166),L(90,54),L(174,171),L(84,45),2.4,.6);        // 뾰족한 귀
  const hx=L(152,144),hy=L(140,68);
  C(L(178,176),L(112,82),L(166,158),L(128,101),7,5);C(L(166,158),L(128,101),hx,hy+3,4.6,2.8);C(hx,hy+2,hx,hy-1,3.6,3.4); // 든 팔
  [[-2.7,9],[-2.1,12],[-1.55,13],[-1.0,11]].forEach(([a,l])=>C(hx,hy,hx+Math.cos(a)*l*L(.5,1),hy+Math.sin(a)*l*L(.5,1),1.9,.35));
  return {caps,eyes:[[L(157,154),L(97,60.5)],[L(161.5,159),L(97,60.5)]]}};
 const fur=(x,y)=>film?Math.max(0,1-Math.abs(((y+x*.35)/4.6%1+1)%1-.35)*2.4)*2.3*(.5+hash(Math.floor((y+x*.35)/4.6),3)):0; // 삐죽한 털끝
 const inCaps=(K,x,y)=>K.some(([a,b,c,d,r,s])=>{if(r>9){const f=fur(x,y);r+=f;s+=f}const X=c-a,Y=d-b,t=Math.max(0,Math.min(1,((x-a)*X+(y-b)*Y)/(X*X+Y*Y||1))),q=r+(s-r)*t;return (x-a-X*t)**2+(y-b-Y*t)**2<=q*q});
 const T=(P)=>P.map(([x,y])=>[manX+(x-101*1)*k,(y-139)*k+manFoot]); 
 const manFoot=foot+11*k*(film?1.2:1);
 return {foot,manFoot,
 stages:[
 {name:'sky',paint(c){const S=c.layers.sky;paint(S,0,0,W,H,1,(x,y)=>{const t=Math.min(1,y/(foot))*7+noise(x/14/k,y/7/k,1)*.9,i=Math.floor(t),SK=[0x0c1222,0x111a2e,0x18233a,0x223048,0x304056,0x425264,0x586672,0x6a767e,0x6a767e];return{c:SK[Math.min(8,i)],e:0}});
   for(let i=0;i<16*W/200;i++){const x=hash(i,1)*W,y=hash(i,2)*vy*.45;rect(S,x,y,1,1,1,i%3?0x5a6a88:0xaab8d0)}}},
 {name:'far',paint(c){const L=c.layers.far;const cx=vx-6*k;
   // 안개 속 교회 탑
   const tw=16*k;rect(L,cx-tw/2,vy-62*k,tw,90*k,.92,0x56607a,{nx:.2});rect(L,cx+tw/2-4*k,vy-62*k,4*k,90*k,.92,0x70809c,{nx:.8});
   poly(L,[[cx-tw/2-2*k,vy-62*k],[cx,vy-98*k],[cx+tw/2+2*k,vy-62*k]],.92,0x4a546c);ell(L,cx-1,vy-50*k,4*k,4*k,.915,lit?0xe8d8a0:0x8a8a80,{e:lit?70:20,nx:0,ny:0});rect(L,cx-1.5,vy-52.5*k,1,3*k,.91,0x3a3444);rect(L,cx-1.5,vy-50*k,2*k,1,.91,0x3a3444);
   for(let i=0;i<9;i++){const w=(13+hash(i,4)*9)*k,x=vx-inner-10*k+i*(2*inner+20*k)/9,h=(18+hash(i,5)*18)*k;rect(L,x,vy-h,w+1,h+40*k,.92,mix(0x4c5670,0x626e88,hash(i,6)),{nx:.2});poly(L,[[x-k,vy-h],[x+w/2,vy-h-w*.5],[x+w+k,vy-h]],.918,0x424c62)}}},
 {name:'mid',paint(c){const L=c.layers.mid;
   for(const[dx,w,h,s]of[[-inner-2*k,22*k,46*k,1],[-inner+20*k,17*k,30*k,2],[inner-36*k,16*k,34*k,3],[inner-20*k,24*k,56*k,4]]){const x=vx+dx,y=vy-h;
    paint(L,x,y,x+w,foot+6*k,.8,(a,b)=>({c:mul((b%5===0||((a+((b/5|0)%2)*4)%8===0))?0x4a4656:0x5e586a,.8+hash(a>>3,b/5|0,s)*.3),nx:.2}));
    poly(L,[[x-2*k,y],[x+w/2,y-w*.62],[x+w+2*k,y]],.798,(a,b)=>({c:b%3?0x3c3a4c:0x4c4a60,nx:a>x+w/2?.6:-.4,ny:-.5}));rect(L,x+w*.2,y-w*.6,3*k,w*.6,.797,0x46404e);
    for(let j=0;j<3;j++)for(let i=0;i<2;i++){const on=lit&&hash(i,j,s*9)>.66;rect(L,x+w*(.2+i*.42),y+(6+j*13)*k,Math.max(2,3.4*k),5*k,.79,on?0xf0b050:0x262638,on?{e:80}:{})}}}},
 {name:'surface',paint(c){const P=c.layers.surface;
   // 바닥: 젖은 자갈
   paint(P,0,foot-1,W,H,.57,(x,y)=>{const dy=y+.5-vy;if(dy<=0)return null;const Z=F*g/dy,X=(x+.5-vx)/dy*g;if(Math.abs(X)>1&&Z<F/inner+.02);
     const r=Math.floor(Z*17),u=X*9+(r&1)*.5,cu=Math.floor(u),fu=u-cu,fz=Z*17-r,q=hash(cu,r,5),w=noise(X*3,Z*4,8);
     const gutter=Math.abs(X)>.8;let cc=mix(0x46444e,0x64606a,q);if(gutter)return{c:mul(0x6a646c,.7+q*.3),ny:-.6,mat:{gloss:.2}};
     if(fu<.12||fz>.85)return{c:0x26242e,ny:-.2};
     const wet=w>.56;return{c:wet?mul(cc,.72):cc,nx:(fu-.5)*.9,ny:-.35-fz*.4,mat:{gloss:wet?.4:.1}}});
   wall(P,-1);wall(P,1);
   // 벽에 비친 그림자
   const sk=film?1.32*k:k,sx0=vx+inner,B=beast(pose),SX=x=>sx0+(x-134)*sk,SY=y=>vy+(y-108)*sk+(film?0:9);
   if(pose>0)paint(P,sx0,0,W,H,.5,(x,y)=>{if(!P.has(x,y)||P.zAt(x,y)<140)return null;const d=(y+.5-vy)/Math.abs(x+.5-vx);if(d>g||y+.5>vy+31*sk)return null;const X=(x+.5-sx0)/sk+134,Y=(y+.5-vy)/sk+108;if(!inCaps(B.caps,X,Y))return null;
     return{c:mix(0x0a0a14,mul(P.colorAt(x,y),.6),.22),z:.555}});
   // 바닥을 타고 벽까지 가는 그림자
   const fl=[[manX-5*k,manFoot],[manX+7*k,manFoot-2*k],[SX(140),vy+g*(SX(140)-vx)-1],[SX(178),vy+g*(SX(178)-vx)]];paint(P,manX-8*k,foot,W,H,.5,(x,y)=>{if(!inPoly(fl,x+.5,y+.5)||P.zAt(x,y)<143)return null;return{c:mix(0x0a0a14,mul(P.colorAt(x,y),.6),.35),z:.565}});
   if(pose>.05)for(const[e,f]of B.eyes)rect(P,SX(e),SY(f),Math.max(2,2.2*k),Math.max(1,1.4*k),.54,0xff4a30,{e:170});
   // 가스등(왼쪽 켜짐, 멀리 꺼짐)
   const lamp=(x,fy,h,s,on)=>{const t=fy-h;round(P,x-s,t,Math.max(2,2*s),h,.46,0x3a3844);round(P,x-2.4*s,fy-3*s,5*s,3*s,.459,0x3a3844);round(P,x-1.8*s,fy-h*.45,3.8*s,1.6*s,.459,0x4a4854);rect(P,x-4*s,t+2*s,8*s,1*s+.5,.459,0x4a4854);
     poly(P,[[x-3*s,t],[x+3*s,t],[x+4.2*s,t-10*s],[x-4.2*s,t-10*s]],.455,on?0xffc76a:0x323848,on?{e:120}:{mat:{gloss:.7}});
     if(on){poly(P,[[x-1.4*s,t-2*s],[x+1.4*s,t-2*s],[x,t-8.5*s]],.453,0xfff2c0,{e:190})}
     line(P,x-3*s,t,x-4.2*s,t-10*s,.45,0x2c2a34);line(P,x+3*s,t,x+4.2*s,t-10*s,.45,0x2c2a34);rect(P,x-3.4*s,t-.5,7*s,1.4*s,.45,0x3a3844);
     poly(P,[[x-5*s,t-10*s],[x+5*s,t-10*s],[x+1.4*s,t-14*s],[x-1.4*s,t-14*s]],.45,0x34323e,{ny:-.6});rect(P,x-.7*s,t-16.5*s,1.4*s,3*s,.45,0x34323e)};
   lamp(deadX,foot+3*k,46*k,.72*k,false);lamp(lampX,manFoot+1,64*k,1*k,lit);
   // 점잖은 신사
   const X0=manX,Y0=manFoot,q=k;const G=(a,b)=>[X0+a*q,Y0+b*q];
   poly(P,[G(-7,0),G(-10,-22),G(-9.5,-40),G(-6,-47),G(-2,-49),G(4,-49),G(8,-46),G(10,-40),G(10,-20),G(7,0)],.38,(x,y)=>{const t=(x+.5-X0)/(10*q),v=(Y0-y)/q,fold=Math.sin(t*9+v*.06)>.55;return{c:fold?0x24222e:0x34323f,nx:Math.max(-.95,Math.min(.9,t*1.15))+(fold?.25:0),ny:v>44?-.5:0}});
   poly(P,[G(-4,-47),G(-7,-52),G(-5,-54),G(0,-49)],.375,0x3c3a48,{nx:-.7});poly(P,[G(4,-47),G(7,-52),G(5,-54),G(0,-49)],.375,0x3c3a48,{nx:.6});
   ell(P,X0,Y0-54*q,4.3*q,5.4*q,.377,0x8a6a5c);rect(P,X0-2*q,Y0-54*q,6.4*q,6*q,.376,0x3a2c30,{nx:.6});
   round(P,X0-8*q,Y0-60*q,16*q,2*q,.372,0x3a3846);round(P,X0-5.4*q,Y0-73*q,11*q,13.5*q,.373,0x343240);round(P,X0-5.4*q,Y0-62*q,11*q,1.6*q,.371,0x7a3a38);
   line(P,X0+11*q,Y0-24*q,X0+13.5*q,Y0,.37,0x5a4030,Math.max(1,q));rect(P,X0+9.4*q,Y0-26*q,3.4*q,2.4*q,.369,0xd8a850,{nx:-.4,mat:{gloss:.8}});ell(P,X0+10.4*q,Y0-23.6*q,2*q,1.8*q,.3685,0xc8b8a8);
   round(P,X0-6*q,Y0-1.5*q,5.4*q,2.6*q,.372,0x2a2832);round(P,X0+1*q,Y0-1.5*q,5.4*q,2.6*q,.372,0x2a2832);
 }}],
 lamp:{x:lampX,y:manFoot-64*k-6*k}};
}
// 1막 시작: 가스등 아래의 신사와 벽에 비친 다른 것
export const act1start=()=>({size:[200,200],haze:{color:0x66727e,to:.62},key:{azimuth:60,elevation:40},
  env:{ambient:{near:[.13,.15,.23],far:[.26,.3,.38]},sun:{color:[.45,.58,.95],intensity:.38},gi:{sky:[.05,.06,.1],emissiveGain:1.6}},
  make:p=>alley({...{W:200,H:200,k:1,vx:88,vy:108,inner:46,manX:86,lampX:53,deadX:121},pose:p}),
  lights:()=>[{x:54,y:78,color:0xffb060,intensity:.85,radius:140,gi:.5},{x:33,y:112,color:0xffa850,intensity:.18,radius:30,soft:true}],
  fx(r,t){const fx=r.fx;fx.style({blend:'alpha',lit:false,gain:1,z:.5});fx.veilStyle({levels:3,cell:[42,8],grain:.75,edge:.9,wrap:8,seed:1}).veilRect(-90,112,380,34,0x4c5870,.5,-t*10,0);
   fx.style({blend:'alpha',lit:true,gain:1,z:.33});fx.veilStyle({levels:3,cell:[50,9],grain:.8,edge:.9,wrap:8,seed:4}).veilRect(-90,132,380,30,0x98a4b0,.4,t*8,0)}});
