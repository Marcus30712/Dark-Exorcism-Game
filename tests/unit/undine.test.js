// v0.33 운디네: 바닥의 물웅덩이에서 솟고 물로 돌아간다. 가호의 때·종류·길이는 그대로
meta.set.story=false;const fails=[];const ok=(c,m)=>{if(!c)fails.push(m);};
ok(SKY.usa.n==='운디네'&&SKY.usa.fx.map(f=>f.id).join()==='rain,mire,downpour'&&SKY_T===30,'가호는 그대로');
const R0=[4.5,4.3,4,3.7,3.4,3].map(undineRise);
ok(R0[0]===0,'처음은 물만');ok(R0.every((v,i)=>!i||v>=R0[i-1])&&R0.at(-1)===1,'차츰 솟음 '+R0);
ok(undineRise(2)===1,'한동안 서 있음');ok(undineRise(.35)<1&&undineRise(.05)===0,'끝에는 물로 가라앉음');
ok(UNDINE.length>=5&&UNDINE.every(l=>l.length===2),'솟는 그림 여러 장 × 움직임 두 장');
const go=k=>{newGame('professor',null,0,'normal','normal',5);G.queue.length=0;show(null);G.P.hp=G.P.maxHp=1e7;G.skyGod={k,x:G.P.x+40,y:G.P.y+(k==='usa'?4:-60),t:4.5};for(let i=0;i<150;i++)updSky(1/60);return G.skyGod;};
let g=go('usa');ok(g.y>G.P.y-6,'운디네는 땅에 있음 '+(g.y-G.P.y));g=go('pung');ok(g.y<G.P.y-20,'실프는 하늘에 있음');g=go('unsa');ok(g.y<G.P.y-20,'님부스는 하늘에 있음');
G.skyGod={k:'usa',x:0,y:0,t:2};let err=0;try{drawSky();}catch(e){err=e.message;}ok(!err,'그리기 '+err);
console.log(fails.length?'FAIL undine | '+fails.join(' | '):'PASS undine');if(fails.length)process.exitCode=1;
