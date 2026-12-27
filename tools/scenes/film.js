// 홍보 영상 10초(384×216): 가스등 골목 → 벽에서 그것이 일어선다 → 불이 꺼진다 → 어둠 속의 눈들. 제목과 소리는 tools/promo.py가 얹는다
import {alley} from './alley.js';
const EYES=[[176,113,1,4.8],[196,117,2,5.0],[141,116,1,5.15],[112,122,2,5.3],[221,108,1,5.4],[40,112,3,5.5],[72,121,2,5.65],[347,133,3,5.8],[182,122,2,5.9],[150,122,1,6.0],[18,142,3,6.1],[318,30,2,6.2],[60,40,2,6.3],[208,121,1,6.4]];
// 가스등: 깜빡이다가 4.6초에 꺼진다(빠른 번쩍임은 피한다)
export const lampOn=t=>t<.9?1:t<1.2?.55:t<2.6?1:t<2.85?.5:t<4.1?1:t<4.45?.6:t<4.6?.25:0;
export const film={size:[384,216],haze:{color:0x66727e,to:.62},key:{azimuth:60,elevation:40},
  env:{ambient:{near:[.13,.15,.23],far:[.26,.3,.38]},sun:{color:[.45,.58,.95],intensity:.38},gi:{sky:[.05,.06,.1],emissiveGain:1.6}},
  pose:t=>{const p=t<1.2?0:t<3.6?(t-1.2)/2.4:1;const e=p*p*(3-2*p);return Math.round(e*20)/20+(lampOn(t)===0?10:0)},
  make:p=>alley({lit:p<10,W:384,H:216,k:1.1,vx:172,vy:117,inner:66,manX:164,lampX:121,deadX:221,pose:p%10||(p===10?1:0),film:true}),
  lights:t=>{const o=lampOn(t);return[{x:122,y:82,color:0xffb060,intensity:.72*o,radius:180,gi:.5}]},
  lampOn:t=>lampOn(t),
  fx(r,t){const fx=r.fx;fx.style({blend:'alpha',lit:false,gain:1,z:.5});fx.veilStyle({levels:3,cell:[56,11],grain:.75,edge:.9,wrap:8,seed:1}).veilRect(-120,120,640,38,0x4c5870,.5,-t*14,0);
   EYES.forEach(([x,y,s,at],i)=>{if(t<at||(t-at)>.9+i*.13&&(t-at)<1.05+i*.13)return;const o=Math.min(1,(t-at)*4);fx.style({blend:'alpha',lit:false,gain:1,z:.34});for(const d of[0,s*2.6])fx.rect(Math.round(x+d),y,s,Math.max(1,s-1),0xff4a30,o)});
   fx.style({blend:'alpha',lit:true,gain:1,z:.33});fx.veilStyle({levels:3,cell:[66,12],grain:.8,edge:.9,wrap:8,seed:4}).veilRect(-120,147,640,36,0x98a4b0,.4,t*11,0)}};
