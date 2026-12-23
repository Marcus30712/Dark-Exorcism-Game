// v0.37 실프·님부스 새 그림: 회오리·구름에서 나타나고 되돌아간다. 가호와 판의 난수는 그대로
meta.set.story=false;const fails=[];const ok=(c,m)=>{if(!c)fails.push(m);};
ok(Object.keys(SKY).join()==='pung,usa,unsa'&&SKY.pung.fx.map(f=>f.id).join()==='gale,swift,storm'&&SKY.unsa.fx.map(f=>f.id).join()==='veil,mist,bounty'&&SKY_T===30,'가호는 그대로');
const all=new Set();
for(const k of ['pung','usa','unsa']){const S=SPIRIT[k];ok(S&&S.length>=3&&S.every(l=>l.length===2),k+' 나타나는 그림 셋 이상 × 움직임 둘');if(!S)continue;S.forEach(l=>l.forEach(s=>all.add(s)));
 const top=S.at(-1)[0];ok(top.hgt>=26&&top.hgt<=40,k+' 크기 '+top.hgt);ok(spiritSpr(k,4.45,0)===S[0][0],k+' 처음 모습');ok(spiritSpr(k,2.5,0)===S.at(-1)[0],k+' 다 나타남');ok(spiritSpr(k,.1,0)===S[0][0],k+' 떠날 때 되돌아감');
 newGame('professor',null,0,'normal','normal',5);G.queue.length=0;show(null);G.P.hp=G.P.maxHp=1e7;G.skyGod={k,x:G.P.x+40,y:G.P.y+(k==='usa'?4:-60),t:4.5};let er='';for(let i=0;i<150;i++){updSky(1/60);try{drawSky();}catch(e){er=e.message;}}ok(!er,k+' 그리기 '+er);
 const dy=G.skyGod.y-G.P.y;ok(k==='usa'?dy>0:dy<-4&&dy>-20,k+' 자리 '+dy);ok(G.skyGod.x-G.P.x>24,k+' 퇴마사를 가리지 않음');}
ok(all.size>=18,'그림이 모두 다름 '+all.size);
for(const f of [drawSky,spiritSpr])ok(!/(^|[^v])rand\(|[^v]rnd\(/.test(f.toString()),'판의 난수를 쓰지 않음');
console.log(fails.length?'FAIL spirits | '+fails.join(' | '):'PASS spirits');if(fails.length)process.exitCode=1;
