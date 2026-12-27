import {K,def,env,sky,V,lt,hash,mix,mul,noise} from './kit.js';
import {last} from './acts3.js';
import {alley} from './alley.js';
const page=(k,x,y,a,s)=>{const c=Math.cos(a)*s,n=Math.sin(a)*s;k.poly([[x-c,y-n],[x+n*.7,y-c*.7],[x+c,y+n],[x-n*.7,y+c*.7]],(i,j)=>({c:(i+j*2)%5===0?0xb8b0a0:0xf0e8d0,nx:Math.sin(a)*.6,ny:-.3,e:26,mat:{receive:.8}}))};
export const nights=()=>{const L=last();const A=alley({W:200,H:200,k:1,vx:88,vy:108,inner:46,manX:86,lampX:53,deadX:121,pose:0,lit:false});
 return{
 // 두 번째 밤: 불이 모두 꺼진 골목에 책장이 흩날린다
 night2:{size:[200,200],haze:{color:0x4a5c7c,to:.62},key:{azimuth:60,elevation:40},env:env([.1,.13,.25],[.2,.26,.4],[.5,.66,1],.5),make:()=>({stages:[...A.stages.map(s=>s),{name:'surface',paint(c){const k=K(c.layers.surface,.3);for(const[x,y,a,s]of[[66,64,.4,7],[112,70,-.5,8],[96,54,.9,5],[140,100,.2,9],[40,98,-.3,8],[104,96,.1,6],[128,60,1.2,4.5],[74,112,.7,7],[60,136,.1,8],[118,130,-.2,9],[158,128,.4,7]])page(k,x,y,a,s);for(let i=0;i<9;i++)page(k,70+hash(i,3)*60,150+hash(3,i)*40,hash(i,4)*3,4+hash(i,5)*4)}}]}),lights:()=>[lt(98,84,0x90b4ff,.3,70,{soft:true})],fx(r){V(r,.5,-90,112,380,34,0x3c4c6c,.55,1);V(r,.33,-90,132,380,30,0x4c5c80,.4,4)}},
 // 세 번째 밤: 명부에 늘어난 줄, 붉은 달
 night3:L.act9end_red,
 // 네 번째 밤: 해가 뜨지 않은 폐허, 등불을 켠 나그네
 night4:def({haze:0x343260,to:.5,key:[90,34],env:env([.1,.1,.22],[.16,.16,.32],[.66,.74,1],.42),
  sky:S=>sky(S,[0x0a0a1e,0x10102a,0x181838,0x222248,0x2e2e5a,0x3c3c6c,0x4c4c7c],124,{stars:90,s:14,moon:[100,66,17,[0x7c86a8,0x98a4c4,0xb4c0dc,0xd0daf0,0xe8f0ff]],glow:[100,66,44],cl:{y0:10,t:.62,c:[[0x2c2c58,0x18183a],[0x484878,0x2c2c58]]}}),
  far:L.act10end.raw.far,mid:L.act10end.raw.mid,surface:k=>{L.act10end.raw.surface(k);k.paint(58,116,142,154,(x,y)=>{const c=k.P.colorAt(x,y),r=(c>>16),e=y<154&&r>0xb0;if(!e)return null;return{c:mul(c,.6),ny:-.5}});k.man(152,142,1.05)},
  lights:[lt(164,130,0xffb060,.55,52)],fx(r){V(r,.7,-60,112,320,26,0x34346a,.5,3);V(r,.42,-60,132,320,30,0x2c2c58,.4,6)}})}};
