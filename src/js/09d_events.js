/* ======================= v0.41 한밤의 사건 =======================
   막마다 한 번, 시작 30초쯤. 마차 지키기 · 가스등 켜기 · 도둑 쫓기(크리스티나 로세티 「고블린 시장」 1862의 고양이 얼굴 장사꾼에서).
   v0.46 막 하나 걸러 하나는 내 직업 사건이다: 교수 원고 · 의사 쓰러진 사람 · 사냥꾼 발자국과 현상수배 괴물 · 묘지기 열린 무덤 · 사진사 떠도는 유령 · 곡예사 불 굴렁쇠(v0.48).
   이기면 구슬 한 무더기(레벨 하나쯤)·체력 25%·5실링, 놓쳐도 손해 없음. 원정에는 없다. 지금 사건은 G.ev, 나올 때는 G.evAt */
const EVA = (()=>{
const coach=[0,1].map(f=>{const c=new P2X(112,60,.62,14),B='#2a2430',B2='#46384e',R1='#7a2028',R2='#a83a3c',G='#e0b048',W='#ffe08a',H='#5a3c2c',H2='#7e5840',H3='#3a261c',j=f?2:0;
 // 말
 c.p([[78,24],[98,22],[102,28],[100,36],[80,38],[76,30]],H).p([[80,25],[97,23],[99,27],[82,29]],H2).p([[96,24],[101,10],[106,6],[110,12],[112,18],[107,20],[103,30]],H).p([[101,11],[106,7],[109,12],[104,15]],H2).p([[95,24],[98,10],[103,4],[101,14],[98,26]],H3).r(107,12,1.6,2,'#f4e8c0');
 for(const[x,d]of[[81,j],[86,-j],[95,j],[99,-j]])c.l(x,36,x+d*1.6,46,H,3.4).l(x+d*1.6,46,x+d,55,H3,3).r(x+d-1.6,54,4.4,2.6,'#1a1210');
 c.l(77,26,70,34+j/2,H3,3).l(60,32,96,27,'#1a1210',1.4);
 // 차체
 c.p([[10,12],[58,12],[62,20],[60,40],[52,46],[18,46],[8,38],[6,20]],B).p([[12,14],[56,14],[58,19],[10,19]],B2).p([[10,29],[59,29],[58,39],[51,44],[19,44],[11,37]],R1).p([[12,30],[57,30],[56,34],[13,34]],R2);
 c.r(6,9,54,4,'#17121c').r(8,8,50,1.6,G).r(16,18,13,10,W).r(38,18,13,10,W).r(22,18,1.4,10,B).r(44,18,1.4,10,B).r(32,17,2,27,G).l(8,28,60,28,G,1.2);
 c.e(18,21,24,28,'#3a2a44').e(17,17.4,23,22,'#e8c8a8'); // 창 안의 손님
 // 지붕 짐
 c.r(14,1,16,8,'#6a4a30').r(14,3,16,1.4,'#b0804e').r(32,3,12,6,'#4a5a48').r(37,3,1.6,6,G);
 // 마부
 c.p([[56,4],[66,4],[69,18],[56,20]],'#1f2a3c').p([[58,5],[62,5],[62,18],[57,18]],'#34486a').e(57,-6,65,4,'#e8c8a8').r(55,-6,12,2,'#17121c').r(57,-12,8,7,'#17121c').r(57,-7.4,8,1.2,R2).l(65,9,74,14,'#1f2a3c',3).l(74,14,90,4+j,'#8a6a40',1);
 // 등불
 c.r(62,22,5,7,G).r(63,23.4,3,4.4,'#fff4b0');
 for(const[x,r]of[[18,11],[52,10]]){c.e(x-r,46-r*.8,x+r,46+r*1.1,'#17121c').e(x-r+2.4,48.4-r*.8,x+r-2.4,43.6+r*1.1,'#6a4a30').e(x-r+4.4,50.4-r*.8,x+r-4.4,41.6+r*1.1,B);for(let i=0;i<4;i++){const a=i*Math.PI/4+f*.4;c.l(x-Math.cos(a)*(r-2),46.6-Math.sin(a)*(r-2),x+Math.cos(a)*(r-2),46.6+Math.sin(a)*(r-2),'#b0804e',1.4);}c.e(x-2,45,x+2,49,G);}
 return c.c.spr('#0c0810');});
const lamp=[0,1].map(on=>{const c=new P2X(26,62,.62,4),I='#2c3440',I2='#566478',G=on?'#ffd860':'#4a5464',G2=on?'#fff8d0':'#66728a';
 c.p([[6,60],[20,60],[17,54],[9,54]],I).r(8,53,10,2,I2).r(11.4,20,3.4,35,I).r(12,20,1.2,35,I2).r(9,36,8,2.4,I2).l(5,22,21,22,I,2.4).p([[7,20],[19,20],[22,6],[4,6]],G).p([[10,18],[16,18],[17,8],[9,8]],G2).l(4,6,7,20,I,1.4).l(22,6,19,20,I,1.4).p([[2,6],[24,6],[18,0],[8,0]],I).p([[8,0],[18,0],[16,2],[9,2]],I2).r(12,-3,2.4,4,I2);
 if(on)c.p([[13,8],[16,13],[13,17],[10,13]],'#ff9830').p([[13,11],[14.6,14],[13,16],[11.6,14]],'#fff');
 return c.c.spr('#0c1016');});
const thief=[0,1].map(f=>{const c=new P2X(52,54,.62,4),F='#8a7a68',F2='#b8a68c',F3='#5c4e42',V='#4a6a3a',V2='#6e9450',S='#c8a060',S2='#e4c488',j=f?3:0;
 c.l(18,38,6,44-j,F3,2).l(6,44-j,1,38-j,F3,1.6); // 쥐꼬리
 c.l(22,40,14-j,50,F3,4).l(28,40,36+j,50-j/2,F,4).p([[11-j,48],[18-j,48],[18-j,53],[9-j,53]],'#3a2a20').p([[33+j,47-j/2],[40+j,47-j/2],[42+j,52-j/2],[33+j,52-j/2]],'#3a2a20');
 c.p([[17,24],[32,22],[34,36],[31,42],[19,42],[16,34]],V).p([[19,25],[30,23.6],[31,29],[19,31]],V2).r(16,34,18,2.4,'#3a2a20').r(24,33.6,3,3.2,'#e0b048');
 // 자루
 c.e(0,4,24,30,S).e(3,6,17,20,S2).p([[16,10],[24,14],[27,22],[20,20]],S).l(9,8,14,26,'#a07c44',1.4).r(4,3,3,3,'#ffe070').r(9,.6,3.4,3.4,'#ffe070').r(13,2.6,3,3,'#e0b048').l(20,20,30,27,F,3.4);
 // 고양이 얼굴
 c.p([[26,8],[27,-3],[33,5]],F).p([[38,5],[45,-2],[45,9]],F).p([[28,4],[28.4,0],[31,4.6]],'#d08888').p([[41,4.6],[44,1],[43.6,6]],'#d08888').e(25,3,47,22,F).e(29,11,46,22,F2).e(29,8,35,14,'#ffe860').e(38,8,44,14,'#ffe860').r(32,8.6,1.6,5,'#1a1210').r(41,8.6,1.6,5,'#1a1210').p([[35.6,14],[39,14],[37.3,16.2]],'#c86a6a').l(33,18,37.4,19,'#3a2a20',1.2).l(37.4,19,42,17.6,'#3a2a20',1.2);
 for(const y of[15,17])c.l(44,y,51,y-1.4,'#f0e8d8',.8).l(30,y,24,y-1.4,'#f0e8d8',.8);
 c.p([[24,6],[46,4],[47,1],[41,-4],[33,-4],[25,2]],'#7a2028').r(24,3,24,2,'#a83a3c').l(33,30,42,26-j,F,3.4);
 return c.c.spr('#120e0c');});
const page=[0,1,2].map(f=>{const c=new P2X(26,24,.62,2),W='#f0e6c8',W2='#c8b890',I='#4a4038';
 if(f===2){c.p([[2,14],[20,10],[24,16],[6,21]],W).p([[2,14],[6,21],[8,20],[4,14]],W2).l(8,15,18,12.6,I,1).l(9,18,20,15.4,I,1);}
 else{const j=f?3:0;c.p([[4,2+j],[18,0],[22,16-j],[8,20]],W).p([[4,2+j],[8,20],[11,19],[7,2+j]],W2).p([[18,0],[22,16-j],[17,17-j]],W2);for(let i=0;i<4;i++)c.l(8+i*.8,5+i*3.4+j/2,16+i*.9,3.6+i*3.4,I,1);}
 return c.c.spr('#1a1410');});
const sick=[0,1].map(f=>{const c=new P2X(56,44,.62,4),S='#e4c0a0',S2='#b88c70',K='#4a3428',V='#5a3a4c',V2='#7c5468',T='#38405a',T2='#505c80',B='#1c1614';
 if(!f){c.e(2,28,50,40,'#00000030').p([[20,24],[44,26],[52,30],[52,35],[40,37],[18,36]],T).p([[22,25],[43,27],[50,30],[22,30]],T2).r(49,28,6,4,B).r(48,33,6,4,B);
  c.p([[12,22],[28,20],[32,28],[30,37],[12,37]],V).p([[13,23],[27,21],[29,26],[14,28]],V2).l(24,24,30,38,V2,4).e(28,36,34,41,S).l(14,34,6,40,V,4).e(2,37,8,42,S);
  c.e(2,20,17,34,S).p([[2,28],[3,20],[10,17],[16,21],[13,24],[7,24]],K).l(9,28,12,28.6,B,1).l(9,31.4,11,32,S2,1).p([[0,36],[-1,42],[10,43],[12,38]],'#2a2430');
  c.p([[20,26],[27,25],[26,31],[21,31]],'#8a1a22').r(22,27,3,3,'#c8303a');}
 else{c.p([[16,34],[40,32],[44,38],[40,41],[16,41]],T).p([[18,35],[39,33],[42,36],[18,38]],T2).r(41,34,5,7,B);
  c.p([[14,18],[30,17],[33,36],[13,37]],V).p([[15,19],[22,18],[22,36],[14,36]],V2).e(14,2,30,18,S).p([[13,10],[14,2],[23,-1],[30,3],[30,8],[24,5],[18,6]],K).r(20,9,2,2,B).r(26,9,2,2,B).l(21,14,26,13.6,B,1);
  c.l(30,21,40,8,V2,4).e(37,2,44,9,S).l(15,22,10,33,V,4).e(7,31,13,37,S).p([[17,24],[31,22],[31,27],[17,29]],'#f0ead8').r(22,23.4,3,4,'#c8303a');}
 return c.c.spr('#100c0e');});
const grave=[0,1].map(f=>{const c=new P2X(64,60,.62,2),G='#6c7280',G2='#949cac',G3='#484c58',D='#5a4030',D2='#7c5a42',D3='#38261c';
 c.p([[20,34],[20,10],[26,3],[38,3],[44,10],[44,34]],G).p([[22,33],[22,11],[27,5],[31,5],[29,33]],G2).p([[40,8],[44,10],[44,34],[40,34]],G3).l(27,14,38,14,G3,1.4).l(27,19,38,19,G3,1.4).l(29,24,36,24,G3,1.4);
 c.e(2,30,62,58,D3);
 if(!f){c.e(6,32,58,55,'#0a0608').e(6,32,58,45,'#1c1210').e(12,38,52,54,'#050304').p([[0,42],[8,34],[14,38],[8,50],[2,52]],D2).p([[50,52],[58,40],[64,44],[62,56],[52,58]],D2).l(12,47,20,53,'#8a9a5a',1.4);
  c.l(28,48,26,37,'#9aa884',3).l(26,37,22,33,'#9aa884',1.4).l(26,37,26,31,'#c0ccaa',1.4).l(26,37,30,33,'#9aa884',1.4).l(41,50,43,42,'#7c8a68',3).l(43,42,46,39,'#7c8a68',1.4).l(43,42,43,38,'#7c8a68',1.4);}
 else{c.e(5,28,59,56,D).e(9,29,50,44,D2).e(14,31,34,38,'#97704f').l(18,48,24,46,D3,1.6).l(36,49,44,47,D3,1.6).l(46,38,46,26,'#4a6a3a',1.6).e(42,20,50,28,'#e8e0f0').e(44.4,22.4,47.6,25.6,'#e0b048').l(40,40,38,31,'#4a6a3a',1.6).e(35,26,42,33,'#c8a8d8').e(37.4,28.4,39.8,30.8,'#e0b048');}
 return c.c.spr('#0c0a0c');});
const dead=[0,1].map(f=>{const c=new P2X(44,52,.5,4),B='#c8c8a8',B2='#8a8c6c',C='#4a4438',C2='#6a6250',G='#7a9058',j=f?3:0;
 c.l(16,34,13-j,48,B2,3.4).l(24,34,27+j,48,B,3.4).r(9-j,47,7,2.6,B2).r(25+j,47,7,2.6,B);
 c.p([[11,15],[28,14],[31,28],[27,33],[29,40],[23,37],[19,42],[15,36],[10,39],[12,28]],C).p([[12,16],[18,15],[17,35],[12,34],[13,28]],C2);for(let i=0;i<3;i++)c.l(19,20+i*4,26,19+i*4,B,1.6);
 c.l(26,17,34,19-j,C,4).l(34,19-j,39,14-j,B,2.6).l(39,14-j,41,10-j,B,1).l(39,14-j,43,13-j,B,1).l(13,18,20,25+j,C2,4).l(20,25+j,30,25+j,B2,2.6);
 c.e(11,-1,29,14,B).e(11,3,21,14,B2).p([[15,12],[27,11],[26,16],[17,17]],B).e(17,4,22,9,'#16100c').e(23,4,28,9,'#16100c').r(19,6,2,2,'#b8f06a').r(25,6,2,2,'#b8f06a').l(18,13,26,12.4,'#16100c',1).p([[10,6],[10,-1],[18,-3],[14,2]],G).l(26,0,29,3,G,1.6);
 return c.c.spr('#0c0c08');});
const beast=[0,1].map(f=>{const c=new P2X(84,56,.62,2),A='#4c3c3a',D='#2c2224',L='#745c54',P='#9a8274',R1='#ff4a28',W='#fff0d0',j=f?3:-2;
 c.p([[14,24],[4,14+j],[-1,4+j],[4,6+j],[12,14+j],[20,20]],D).l(4,12+j,12,20,L,1.6);
 for(const[x,o,q]of[[20,-j,D],[54,-j,D],[27,j,A],[61,j,A]])c.l(x,32,x-3+o/2,42,q,8).l(x-3+o/2,42,x+o,51,q,5).p([[x-3+o,50],[x+7+o,50],[x+10+o,54],[x-3+o,54]],q).l(x+5+o,54,x+7+o,55,W,1.2).l(x+8+o,54,x+10+o,55,W,1.2);
 c.p([[12,26],[20,14],[36,10],[56,8],[68,14],[70,30],[58,38],[40,35],[24,40],[14,36]],A).p([[14,34],[24,33],[40,31],[58,33],[69,28],[58,38],[40,35],[24,40]],D).p([[22,16],[38,12],[54,10],[50,17],[30,20]],L);
 for(let i=0;i<9;i++)c.p([[26+i*4.6,14-i*.5],[24+i*4.6,4-i*.4+(i%2?j/2:0)],[31+i*4.6,13-i*.5]],i%2?D:L);
 c.l(30,24,38,29,P,1.6).l(34,22,42,27,P,1.6).l(38,20,46,25,P,1.6); // 옛 흉터
 c.l(44,13,37,-1,'#b0804e',1.8).p([[34,-3],[40,-4],[39,2],[36,2]],'#c8c8d0').l(50,12,49,2,'#b0804e',1.8).p([[46,0],[52,-1],[51,4],[48,4]],'#a03038'); // 등에 박힌 화살
 c.p([[60,10],[70,3],[80,8],[84,18],[92,22],[92,28],[78,32],[64,30]],A).p([[70,4],[79,8],[83,17],[74,14]],L).p([[64,8],[62,-4],[70,4]],D).p([[72,4],[76,-6],[77,1],[80,-2],[79,8]],A);
 c.p([[76,24],[92,24],[89,33],[78,34]],'#5a1418');for(let i=0;i<4;i++)c.p([[78+i*3.6,23],[80.4+i*3.6,23],[79.2+i*3.6,28]],W);for(let i=0;i<3;i++)c.p([[80+i*3.4,33],[82.4+i*3.4,33],[81.2+i*3.4,28.6]],W);
 c.r(89,20,4,3,'#120c0c').r(76,14,5,4,R1).r(78,15,2,2,'#ffe08a').l(74,11,81,14,D,1.6).l(70,8,74,20,P,1.4);
 c.p([[60,28],[66,33],[72,31],[70,37],[64,38]],'#6a6a74').l(66,36,64,44+j/2,'#8a8a96',1.8); // 끊어진 사슬 목줄
 return c.c.spr('#0c0809');});
const photo=[0,1,2].map(f=>{const c=new P2X(48,58,.62,3),W='#cfe4f4',W2='#8fb0cc',L='#f6fdff',j=f===1?3:0;
 if(f===2){c.p([[8,10],[38,8],[40,48],[10,50]],'#c9a24a').p([[11,13],[35,11.4],[37,40],[12.6,41.6]],'#2a2430').e(17,15,30,27,'#e8f4fc').p([[15,38],[18,27],[30,26],[34,38]],'#b8d0e4').r(20,20,2.4,2.4,'#2a2430').r(25.4,20,2.4,2.4,'#2a2430').l(14,45,36,43.6,'#6a4a2a',1.4);return c.c.spr('#120e16');} // 찍힌 뒤: 액자에 든 사진
 c.p([[14,22],[30,21],[35,36],[42,52-j],[34,48],[28,55-j],[22,49],[15,55-j/2],[12,48],[4,52-j],[9,36]],W).p([[14,22],[19,22],[16,48],[12,48],[4,52-j],[9,36]],W2).p([[21,24],[28,24],[26,40],[22,40]],L); // 옛 드레스
 c.l(29,25,40,30+j,W,3.4).l(40,30+j,44,25+j,L,2).l(14,26,5,31-j,W2,3.4).l(5,31-j,2,27-j,W,2);
 c.e(13,4,31,22,W).p([[12,12],[13,2],[22,-2],[31,2],[33,14],[29,8],[20,7],[15,11]],W2).e(18,-3,26,4,W2).e(17,10,21.6,16,'#1a2a3c').e(23.6,10,28,16,'#1a2a3c').r(19,12,1.6,2,'#aef0ff').r(25,12,1.6,2,'#aef0ff').e(20.6,17,24.6,20.6,'#1a2a3c').p([[17,22],[28,22],[22.6,26]],L).e(21,22,24.6,25.6,'#7a9ac0');
 return c.c.spr('#24405c');});
const hoops=[0,1,2].map(f=>{const c=new P2X(56,66,.62,6),on=f<2,Y=on?'#ffd860':'#8a7a5a',R=on?'#ff7a20':'#5a4c3a',j=f===1?1:0;
 c.p([[20,62],[36,62],[33,56],[23,56]],'#3a2a24').r(26.4,50,3.4,8,'#6a4a30').l(14,63,42,63,'#c23b2a',2.4).r(24,58,8,2,'#e0b048');
 if(on)for(let i=0;i<14;i++){const a=i*TAU/14,x=28+Math.cos(a)*19,y=28+Math.sin(a)*22,h=(i+j)%2?9:6;c.p([[x-3.4,y+2],[x+Math.cos(a)*3,y-h+Math.sin(a)*2],[x+3.4,y+2]],i%2?'#ff9830':'#e84a18');}
 for(let i=0;i<30;i++){const a=i*TAU/30,q=(i+1)*TAU/30;c.l(28+Math.cos(a)*18,28+Math.sin(a)*21,28+Math.cos(q)*18,28+Math.sin(q)*21,i%6<3?R:Y,4);}
 if(on)for(let i=0;i<8;i++){const a=i*TAU/8+j*.3;c.r(28+Math.cos(a)*18-1,28+Math.sin(a)*21-1,2,2,'#fff6c0');}
 else c.l(20,10,18,2,'#8a8a9a',1.6).l(36,10,39,1,'#8a8a9a',1.6);
 return c.c.spr('#140c08');});
return{coach,lamp,thief,page,sick,grave,dead,beast,photo,hoops};})();
const EV_AT = 30;
const EVT = {
  coach: {n: '마차를 지켜라', d: '점선 안에서 함께 가 주세요', len: 30, need: 20, col: '#e0b048', win: '마차가 무사히 떠났다', lose: '마차가 다른 길로 돌아갔다', say: ['살려만 주시오, 퇴마사 선생!', '채찍질은 내가, 괴물은 그쪽이!', '여왕님 우편물이 실렸단 말이오!']},
  lamp: {n: '가스등에 불을 켜라', d: '꺼진 등 셋을 찾아 잠시 서 있으세요', len: 30, need: 1, col: '#ffd860', win: '골목에 불이 돌아왔다', lose: '등불지기의 밤이 지나갔다'},
  thief: {n: '도둑을 잡아라', d: '자루를 멘 고블린이 달아납니다', len: 20, need: 1, col: '#8fd07a', win: '자루를 되찾았다', lose: '도둑이 어둠 속으로 사라졌다', say: ['내 거야, 다 내 거야!', '살 테면 따라와 봐!', '금화는 안 받아, 다 가질 거야!']},
  // 직업 사건: cls 직업만. hold = 곁에 서 있어야 하는 초, R = 닿는 거리
  pages: {cls: 'professor', n: '흩어진 원고를 모아라', d: '바람에 날리는 원고 다섯 장을 주우세요', len: 30, need: 5, col: '#f0e6c8', win: '원고가 다시 한 권이 되었다', lose: '원고가 안개 속으로 날아갔다'},
  sick: {cls: 'doctor', n: '쓰러진 사람을 살려라', d: '곁에 머물러 치료하세요. 둘을 살리면 성공', len: 32, need: 2, hold: 2, R: 22, col: '#9ae0b0', win: '숨이 돌아왔다', lose: '손이 닿지 못했다', say: ['의사 선생… 여기요…', '숨이… 숨이 안 쉬어져요…', '아이가 기다려요. 제발…']},
  track: {cls: 'hunter', n: '발자국을 따라가라', d: '발자국 끝에 현상수배 괴물이 숨어 있습니다', len: 40, need: 4, col: '#ff9a5a', win: '현상금을 거두었다', lose: '사냥감이 숲으로 사라졌다'},
  grave: {cls: 'gravedigger', n: '열린 무덤을 닫아라', d: '무덤 셋 곁에 서서 흙으로 덮으세요', len: 30, need: 3, hold: 2, R: 22, col: '#b8f06a', win: '무덤이 다시 잠들었다', lose: '무덤이 비어 버렸다'},
  photo: {cls: 'photographer', n: '유령을 사진에 담아라', d: '떠도는 유령 곁에 머물러 셋을 모두 찍으세요', len: 30, need: 3, hold: 1.6, R: 24, col: '#a8e0ff', win: '사진 속에서 모두 웃고 있다', lose: '유령이 빛을 피해 사라졌다', say: ['거기… 내가 보이나요?', '눈을 감았는데 다시 찍어 줘요…', '한 장만, 집에 보낼 한 장만…']},
  hoops: {cls: 'acrobat', n: '불 굴렁쇠를 지나라', d: '불붙은 굴렁쇠 일곱을 차례로 지나가세요', len: 24, need: 7, col: '#ffa040', win: '어둠 속에서 박수가 쏟아졌다', lose: '굴렁쇠의 불이 꺼졌다'}
};
const EV_LOST = [15, 22, 29]; // 의사: 쓰러진 사람이 버티는 초(치료하는 동안은 멈춤)
const EV_RING = [74, 44]; // 마차 둘레 점선(가로·세로 반지름)
EN.gobthief = {n: '고블린 도둑', c: 'n', t: 'evt', A: '#4a6a3a', B: '#c8a060', hp: 150, spd: 38, dmg: 0, r: 8, xp: 1, helper: 1, d: '자루를 메고 달아나는 고양이 얼굴의 고블린.', src: '크리스티나 로세티 「고블린 시장」(1862)'};
ESPR.gobthief = EVA.thief[0];
ESPR2.gobthief = EVA.thief;
EN.bounty = {n: '현상수배 괴물', c: 'n', t: 'evt', A: '#4c3c3a', B: '#745c54', hp: 260, spd: 34, dmg: 9, r: 11, xp: 4, helper: 1, d: '벽보 맨 위에 그려진 짐승. 등에 옛 사냥꾼의 화살이 꽂혀 있다.', src: '게임에서 지음'};
ESPR.bounty = EVA.beast[0];
ESPR2.bounty = EVA.beast;
EN.gravedead = {n: '무덤에서 나온 자', c: 'n', t: 'evt', A: '#4a4438', B: '#c8c8a8', hp: 26, spd: 20, dmg: 7, r: 5, xp: 2, helper: 1, d: '열린 무덤에서 기어 나온 죽은 자.', src: '게임에서 지음'};
ESPR.gravedead = EVA.dead[0];
ESPR2.gravedead = EVA.dead;

function evPlan() {
  evClear();
  G.evAt = G.mode === 'normal' ? EV_AT : undefined;
}
function evClear() {
  if (G.ev && G.ev.e) G.ev.e.dead = true;
  G.ev = null;
}
function evPick() {
  // v0.46 하나 걸러 하나는 내 직업 사건, 그 사이는 마차·가스등·도둑(바로 앞에 나온 것은 빼고)
  const own = Object.keys(EVT).find(k => EVT[k].cls === G.cid);
  if (own && G.evLast !== own) return own;
  const l = Object.keys(EVT).filter(k => !EVT[k].cls && k !== G.evLast && k !== G.evCom);
  return (G.evCom = l[(rand() * l.length) | 0]);
}
/* 때릴 수 있는 사건 괴물: 요즘 준 피해에 맞춰 체력을 올린다(초당 평균 × sec) */
function evFoe(id, x, y, sec) {
  const e = spawnEnemy(id, x, y, {evt: id, novr: 1}),
    D = G.dpsBuf || [];
  if (D.length) e.hp = e.maxHp = Math.max(e.maxHp, (D.reduce((s, v) => s + v, 0) / D.length) * sec);
  return e;
}
/* 퇴마사 둘레 d만큼 떨어진 빈자리(장애물 밖) */
function evSpot(a, d) {
  const o = {x: G.P.x + Math.cos(a) * d, y: G.P.y + Math.sin(a) * d * 0.8};
  for (let i = 0; i < 4; i++) pushOut(o, 10);
  return o;
}
function evStart(k) {
  const P = G.P,
    a = rand() * TAU,
    ev = (G.ev = {k, t: 0, prog: 0, done: null, say: null});
  G.evLast = k;
  G.evAt = undefined;
  if (k === 'coach') {
    ev.dir = rand() < 0.5 ? 1 : -1;
    ev.x = P.x - ev.dir * 50;
    ev.y = P.y - 34;
    ev.hp = 100;
  } else if (k === 'thief') {
    const o = evSpot(a, 80);
    ev.e = evFoe('gobthief', o.x, o.y, 2.5); // 너무 쉽게 잡히지 않게
  } else if (k === 'hoops') {
    // 좌우로 꺾이며 이어지는 굴렁쇠 일곱
    let q = {x: P.x, y: P.y};
    ev.L = [0, 1, 2, 3, 4, 5, 6].map(i => {
      const t = a + (i % 2 ? 0.8 : -0.8);
      q = {x: q.x + Math.cos(t) * 100, y: q.y + Math.sin(t) * 80};
      for (let j = 0; j < 4; j++) pushOut(q, 10);
      return {...q, prog: 0, on: false};
    });
  } else if (k === 'track') {
    // 한쪽으로 구불구불 이어지는 발자국 넷
    let t = a,
      q = {x: P.x, y: P.y};
    ev.L = [0, 1, 2, 3].map(() => {
      t += rnd(-0.55, 0.55);
      q = {x: q.x + Math.cos(t) * 58, y: q.y + Math.sin(t) * 46};
      for (let i = 0; i < 4; i++) pushOut(q, 10);
      return {...q, a: t, prog: 0, on: false};
    });
  } else {
    const n = k === 'pages' ? 5 : 3;
    ev.L = Array.from({length: n}, (_, i) => ({...evSpot(a + (i * TAU) / n, k === 'pages' ? rnd(85, 150) : rnd(95, 120)), prog: 0, on: false}));
    if (k === 'pages') ev.wind = rand() * TAU;
    if (k === 'photo') ev.L.forEach((L, i) => ((L.x0 = L.x), (L.y0 = L.y), (L.ph = i * 2)));
    if (k === 'sick') ev.L.forEach((L, i) => (L.life = L.max = EV_LOST[i]));
  }
  evSay();
  toastBig(_t('한밤의 사건 · {d}', {d: EVT[k].d}), EVT[k].n, 3);
  snd(660, 0.25, 'triangle', 0.05);
}
function evSay() {
  const L = EVT[G.ev.k].say;
  if (L) G.ev.say = {txt: L[(vrand() * L.length) | 0], t: 2.8};
}
function evEnd(win) {
  const ev = G.ev,
    P = G.P,
    E = EVT[ev.k];
  ev.done = win ? 'win' : 'lose';
  ev.dt = 2.5;
  ev.say = null;
  if (!win) {
    if (ev.e && !ev.e.dead) {
      ev.e.dead = true; // 처치로 세지 않고 사라짐
      particle(ev.e.x, ev.e.y, EN[ev.e.kind].A, 10, 40);
    }
    toast(E.lose);
    return;
  }
  G.rs.events = (G.rs.events || 0) + 1;
  G.rs['ev_' + ev.k] = (G.rs['ev_' + ev.k] || 0) + 1;
  const o = ev.e || (ev.k === 'coach' ? ev : P),
    xp = Math.ceil(P.next / P.xpGain), // 레벨 하나쯤
    n = Math.min(12, xp),
    v = Math.round(xp / n);
  for (let i = 0; i < n; i++) G.gems.push({x: o.x + Math.cos((i / n) * TAU) * 16, y: o.y + Math.sin((i / n) * TAU) * 11, v, mag: true});
  P.hp = Math.min(P.maxHp, P.hp + P.maxHp * 0.25);
  G.coins += 5;
  particle(o.x, o.y - 8, '#ffe070', 18, 70, 0.7);
  toastBig(E.win, _t('체력 25% · 5실링'), 2);
  snd(990, 0.3, 'triangle', 0.05);
}
function updEvent(dt) {
  const P = G.P;
  if (G.boss || G.bossDone || G.clearT !== undefined) return void (G.ev && evClear());
  if (!G.ev) {
    if (G.evAt !== undefined && G.st >= G.evAt) evStart(evPick());
    return;
  }
  const ev = G.ev,
    E = EVT[ev.k];
  if (ev.say && (ev.say.t -= dt) <= 0) ev.say = null;
  if (ev.done) {
    if (ev.k === 'coach') ev.x += ev.dir * 60 * dt;
    if ((ev.dt -= dt) <= 0) G.ev = null;
    return;
  }
  ev.t += dt;
  if (ev.k === 'coach') {
    ev.near = ((P.x - ev.x) / EV_RING[0]) ** 2 + ((P.y - ev.y) / EV_RING[1]) ** 2 <= 1;
    if (ev.near) {
      ev.prog += dt;
      ev.x += ev.dir * 15 * dt;
    }
    let n = 0;
    for (const e of G.enemies) if (!e.dead && !e.prop && !e.inv && Math.abs(e.x - ev.x) < 30 + e.r && Math.abs(e.y - ev.y + 4) < 10 + e.r) n++;
    ev.hp -= Math.min(n, 8) * 1.2 * dt;
    if (n && vrand() < dt * 3) particle(ev.x + vrnd(-26, 26), ev.y - 12, '#b0804e', 2, 30);
    if (ev.hp <= 0) return evEnd(false);
    if (ev.prog >= E.need) return evEnd(true);
  } else if (ev.k === 'pages') {
    // 바람은 2.4초 불고 1.4초 쉰다. 너무 멀리는 날아가지 않는다
    const gust = ev.t % 3.8 < 2.4;
    for (const L of ev.L) {
      if (L.on) continue;
      if (Math.hypot(P.x - L.x, P.y - L.y) < 15) {
        L.on = true;
        ev.prog++;
        particle(L.x, L.y - 6, '#f0e6c8', 8, 40, 0.4);
        snd(620 + ev.prog * 90, 0.12, 'triangle', 0.05);
      } else if (gust && Math.hypot(P.x - L.x, P.y - L.y) < 170) {
        const w = ev.wind + Math.sin(ev.t * 1.3 + L.x) * 0.8;
        L.x += Math.cos(w) * 28 * dt;
        L.y += Math.sin(w) * 20 * dt;
        pushOut(L, 10);
      }
    }
    if (ev.prog >= E.need) return evEnd(true);
  } else if (ev.k === 'hoops') {
    const L = ev.L[ev.prog];
    if (Math.hypot(P.x - L.x, P.y - L.y) < 18) {
      L.on = true;
      ev.prog++;
      particle(L.x, L.y - 16, '#ffb040', 12, 60, 0.5);
      snd(520 + ev.prog * 90, 0.14, 'triangle', 0.05);
      if (ev.prog >= E.need) return evEnd(true);
    }
  } else if (ev.k === 'track') {
    if (!ev.e) {
      const L = ev.L[ev.prog];
      if (Math.hypot(P.x - L.x, P.y - L.y) < 20) {
        L.on = true;
        ev.prog++;
        snd(200 + ev.prog * 40, 0.12, 'triangle', 0.05);
        if (ev.prog >= E.need) {
          const o = {x: L.x + Math.cos(L.a) * 62, y: L.y + Math.sin(L.a) * 46};
          for (let i = 0; i < 4; i++) pushOut(o, 14);
          ev.e = evFoe('bounty', o.x, o.y, 7);
          particle(o.x, o.y, '#ff9a5a', 14, 60, 0.5);
          toast(_t('찾았다. {n}!', {n: EN.bounty.n}), 'red');
          snd(90, 0.4, 'sawtooth', 0.05);
        }
      }
    } else if (ev.e.dead) return evEnd(true);
  } else if (E.hold || ev.k === 'lamp') {
    const hold = E.hold || E.need;
    for (const [i, L] of ev.L.entries()) {
      if (L.out) continue;
      if (ev.k === 'photo' && !L.on) {
        // 유령은 제자리 둘레를 느리게 떠돈다
        L.x = L.x0 + Math.sin(ev.t * 0.8 + L.ph) * 24 - Math.sin(L.ph) * 24;
        L.y = L.y0 + Math.sin(ev.t * 1.1 + L.ph) * 12 - Math.sin(L.ph) * 12;
      }
      if (L.on) {
        if (ev.k === 'lamp') for (const e of near(L.x, L.y, 44, TMP2)) if (!e.boss) e.slow = Math.max(e.slow, 0.3);
        continue;
      }
      if (Math.hypot(P.x - L.x, P.y - L.y) < (E.R || 20)) {
        L.prog += dt;
        if (vrand() < dt * 8 && ev.k !== 'lamp') particle(L.x + vrnd(-10, 10), L.y - 6, ev.k === 'grave' ? '#7c5a42' : E.col, 1, 24, 0.4);
        if (L.prog >= hold) {
          L.on = true;
          ev.prog++;
          particle(L.x, L.y - (ev.k === 'lamp' ? 30 : 10), E.col, 12, 50, 0.5);
          if (ev.k === 'photo') flash('220,240,255', 0.35);
          snd(700 + ev.prog * 120, 0.2, 'triangle', 0.05);
        }
        continue;
      }
      L.prog = Math.max(0, L.prog - dt * 0.5);
      if (ev.k === 'sick' && (L.life -= dt) <= 0) L.out = true;
      // 열린 무덤마다 3초에 하나, 모두 여섯까지
      if (ev.k === 'grave' && Math.floor((ev.t + i) / 3) > Math.floor((ev.t + i - dt) / 3) && G.enemies.filter(e => e.kind === 'gravedead' && !e.dead).length < 6) {
        spawnEnemy('gravedead', L.x, L.y + 6, {novr: 1});
        particle(L.x, L.y, '#7c5a42', 6, 40, 0.4);
      }
    }
    if (ev.k === 'sick') {
      if (ev.L.every(L => L.on || L.out)) return evEnd(ev.prog >= E.need);
      if (ev.L.filter(L => L.out).length > 1) return evEnd(false);
      if (!ev.say && vrand() < dt * 0.2) evSay();
    } else {
      if (ev.prog >= 3) return evEnd(true);
      if (E.say && !ev.say && vrand() < dt * 0.2) evSay();
    }
  } else {
    if (ev.e.dead) return evEnd(true);
    if (!ev.say && vrand() < dt * 0.15) evSay();
    if (vrand() < dt * 6) G.fx.push({t: 'p', x: ev.e.x, y: ev.e.y - 6, vx: 0, vy: 12, col: vrand() < 0.5 ? '#e0b048' : '#ffe070', life: 0.9, max: 0.9});
  }
  if (ev.t >= E.len) evEnd(ev.k === 'sick' && ev.prog >= E.need);
}
/* 도둑의 걸음: 퇴마사 반대쪽으로 구불구불, 너무 멀면 멈춰 서서 놀린다 → [vx, vy] */
/* 현상수배 괴물의 걸음: 둘레를 돌다가 2.6초마다 달려든다 */
function evBeastMove(e, dx, dy, d, spd) {
  const c = (e.bt = (e.bt || 0) + 1 / 60) % 2.6;
  if (c > 1.7) {
    if (c - 1 / 60 <= 1.7) e.ba = Math.atan2(dy, dx);
    return c < 2 ? [0, 0] : [Math.cos(e.ba) * spd * 3.2, Math.sin(e.ba) * spd * 3.2];
  }
  const a = Math.atan2(dy, dx) + (d < 60 ? 1.7 : 0.7);
  return [Math.cos(a) * spd, Math.sin(a) * spd];
}
function evMove(e, dx, dy, d, spd) {
  return (e.evt === 'bounty' ? evBeastMove : evThiefMove)(e, dx, dy, d, spd);
}
function evThiefMove(e, dx, dy, d, spd) {
  if (d > 105) return [0, 0];
  const a = Math.atan2(-dy, -dx) + Math.sin(e.bob * 0.35) * 0.9;
  return [Math.cos(a) * spd, Math.sin(a) * spd];
}

/* ── 그리기: 땅 위(괴물보다 아래) ── */
function evGlow(x, y, r) {
  const g = b.createRadialGradient(x, y, 2, x, y, r);
  g.addColorStop(0, 'rgba(255,216,96,.4)');
  g.addColorStop(1, 'rgba(255,216,96,0)');
  b.fillStyle = g;
  b.fillRect(x - r, y - r, r * 2, r * 2);
}
function evBar(x, y, w, k, c) {
  b.fillStyle = '#120e16';
  b.fillRect(R(x - w / 2 - 1), R(y - 1), w + 2, 5);
  b.fillStyle = c;
  b.fillRect(R(x - w / 2), R(y), R(w * clamp(k, 0, 1)), 3);
}
function drawEvent() {
  const ev = G.ev;
  if (!ev) return;
  const f = LOW ? 0 : Math.floor(G.time * 6) % 2,
    al = ev.done ? clamp(ev.dt / 1.5, 0, 1) : 1;
  if (ev.k === 'coach') {
    const x = R(ev.x),
      y = R(ev.y);
    if (!ev.done) {
      b.strokeStyle = ev.near ? 'rgba(224,176,72,.75)' : 'rgba(232,223,200,.4)';
      b.lineWidth = 1;
      b.setLineDash([4, 4]);
      b.beginPath();
      b.ellipse(x, y, EV_RING[0], EV_RING[1], 0, 0, TAU);
      b.stroke();
      b.setLineDash([]);
    }
    b.globalAlpha = al;
    shadow(x - 8 * ev.dir, y + 1, 24);
    shadow(x + 22 * ev.dir, y + 1, 9);
    drawSpr(EVA.coach[ev.near || ev.done ? f : 0], x, y, ev.dir < 0, false, 1, al);
    b.globalAlpha = 1;
    if (!ev.done) evBar(x, y - 50, 44, ev.hp / 100, ev.hp > 40 ? '#d8a040' : '#c83838');
    if (ev.say) BUBQ.push({x: x - RCX, y: y - 52 - RCY, txt: ev.say.txt, col: EVT.coach.col, a: 1});
  } else if (ev.k === 'pages') {
    for (const L of ev.L) {
      if (L.on) continue;
      const fl = ev.t % 3.8 < 2.4 && !LOW;
      shadow(R(L.x), R(L.y), 5);
      drawSpr(EVA.page[fl ? Math.floor(G.time * 7 + L.x) & 1 : 2], R(L.x), R(L.y - (fl ? 5 + Math.sin(G.time * 5 + L.x) * 3 : 0)), false, false, 1, al);
    }
  } else if (ev.k === 'hoops') {
    // 멀리 있는 것부터 겹쳐 그린다. 지금 지날 굴렁쇠만 환하고 나머지는 흐리다
    ev.L.map((L, i) => [L, i]).sort((p, q) => p[0].y - q[0].y).forEach(([L, i]) => {
      const now = i === ev.prog && !ev.done;
      if (now) evGlow(L.x, L.y - 20, 46);
      shadow(R(L.x), R(L.y), 9);
      drawSpr(EVA.hoops[L.on ? 2 : f], R(L.x), R(L.y), false, false, 1, L.on ? al * 0.6 : now ? 1 : al * 0.5);
    });
  } else if (ev.k === 'track') {
    ev.L.forEach((L, i) => {
      if (i > ev.prog || (ev.done && !L.on)) return;
      evPaws(L, i === ev.prog && !ev.e ? 0.85 + Math.sin(G.time * 5) * 0.15 : 0.5 * al, i === ev.prog && !ev.e);
    });
    if (ev.e && !ev.done) evBar(ev.e.x, ev.e.y - 40, 36, ev.e.hp / ev.e.maxHp, '#c83838');
  } else if (ev.L)
    for (const L of ev.L) {
      const x = R(L.x),
        y = R(L.y),
        E = EVT[ev.k],
        r = E.R || 20,
        A = EVA[ev.k];
      b.globalAlpha = al;
      if (L.on && ev.k === 'lamp') evGlow(x, y - 24, 50);
      if (ev.k === 'lamp') shadow(x, y, 6);
      b.globalAlpha = 1;
      if (ev.k === 'photo') {
        const h = L.on ? 0 : Math.sin(G.time * 2 + L.ph) * 3 + 4;
        shadow(x, y, 7);
        drawSpr(A[L.on ? 2 : f], x, R(y - h), false, false, 1, al * (L.on ? 1 : 0.6 + Math.min(0.35, L.prog * 0.3)));
      } else drawSpr(A[L.on ? 1 : 0], x, y + (ev.k === 'grave' ? 8 : ev.k === 'sick' ? 6 : 0), false, false, 1, L.out ? al * 0.35 : al);
      if (!L.on && !L.out && !ev.done) {
        b.lineWidth = 2;
        b.globalAlpha = 0.35;
        b.strokeStyle = E.col;
        b.beginPath();
        b.ellipse(x, y, r, r * 0.45, 0, 0, TAU);
        b.stroke();
        b.globalAlpha = 1;
        if (L.prog > 0) {
          b.beginPath();
          b.arc(x, y - 22, 17, -Math.PI / 2, -Math.PI / 2 + (TAU * L.prog) / (E.hold || E.need));
          b.stroke();
        }
        if (ev.k === 'sick') evBar(x, y - 30, 24, L.life / L.max, L.life > 8 ? '#6fc08a' : '#c83838');
      }
    }
  else if (!ev.done) evBar(ev.e.x, ev.e.y - 38, 28, ev.e.hp / ev.e.maxHp, '#c83838');
  // 도둑과 쓰러진 사람의 말
  if (ev.say && !ev.done && ev.k !== 'coach') {
    const o = ev.e || (ev.L && ev.L.find(L => !L.on && !L.out));
    if (o) BUBQ.push({x: o.x - RCX, y: o.y - 40 - RCY, txt: ev.say.txt, col: EVT[ev.k].col, a: 1});
  }
}
/* 짐승 발자국 넷: 가리키는 쪽으로 이어진다. 지금 밟을 자리는 환하게 */
function evPaws(L, a, lit) {
  b.globalAlpha = a;
  b.fillStyle = lit ? '#ffb070' : '#c8a890';
  for (let i = 0; i < 4; i++) {
    const s = i % 2 ? 4 : -4,
      x = R(L.x + Math.cos(L.a) * (i - 1.5) * 11 - Math.sin(L.a) * s),
      y = R(L.y + Math.sin(L.a) * (i - 1.5) * 9 + Math.cos(L.a) * s * 0.8);
    b.fillRect(x - 2, y - 1, 5, 3);
    b.fillRect(x - 3, y - 4, 2, 2);
    b.fillRect(x, y - 5, 2, 2);
    b.fillRect(x + 3, y - 4, 2, 2);
  }
  if (lit) {
    b.strokeStyle = '#ff9a5a';
    b.lineWidth = 2;
    b.beginPath();
    b.ellipse(R(L.x), R(L.y), 20, 10, 0, 0, TAU);
    b.stroke();
  }
  b.globalAlpha = 1;
}
function drawEventEdge(cx, cy) {
  const ev = G.ev;
  if (!ev || ev.done) return;
  const c = EVT[ev.k].col;
  if ((ev.k === 'track' || ev.k === 'hoops') && !ev.e) {
    const L = ev.L[ev.prog];
    edgeArrow(L.x, L.y, cx, cy, c);
  } else if (ev.L && !ev.e) {
    for (const L of ev.L) if (!L.on && !L.out) edgeArrow(L.x, L.y - (ev.k === 'pages' ? 4 : 16), cx, cy, c);
  } else {
    const o = ev.e || ev;
    edgeArrow(o.x, o.y - 14, cx, cy, c);
  }
}
/* 위쪽 막대 글 */
function evHud() {
  const ev = G.ev,
    el = $('#evbar');
  if (G.hid) return hidHud(el);
  if (!ev || ev.done || G.boss) return void (el.hidden = true);
  const E = EVT[ev.k],
    s = Math.max(0, Math.ceil(E.len - ev.t)),
    t = ev.k === 'coach' ? _t('남은 길 {p}% · {s}초', {p: Math.max(0, Math.ceil((1 - ev.prog / E.need) * 100)), s}) : ev.L && !ev.e ? _t('{p} / {n} · {s}초', {p: ev.prog, n: ev.L.length, s}) : _t('{s}초 뒤 달아남', {s}),
    h = `${E.n} <b>${t}</b>`;
  el.hidden = false;
  if (el._h !== h) el.innerHTML = el._h = h;
}
