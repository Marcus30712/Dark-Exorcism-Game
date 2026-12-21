// v0.2 그림: 이름과 그림이 어긋나던 괴물의 몸틀·색을 맞춘다(능력치·행동은 그대로).
const fails=[];const ok=(c,m)=>{if(!c)fails.push(m);};
const row=(t,i)=>TPL[t][i];
// 앙쿠: 갓 대신 두건 + 낫(은빛 날 x, 나무 자루 n)
ok(TPL.reaper[0]!=='..kkkkkk..'&&TPL.reaper.some(r=>r.includes('x'))&&TPL.reaper.filter(r=>r.includes('n')).length>=5,'앙쿠: 두건과 낫');
// 모자 쓴 신사 유령: 넓은 갓 챙이 아니라 실크해트(챙이 좁고 붉은 띠)
ok(row('ghostHat',2)!=='kkkkkkkk'&&TPL.ghostHat.slice(0,3).some(r=>r.includes('r')),'신사 유령: 실크해트');
// 흡혈 귀부인: 여우 틀이 아니라 드레스 입은 여인 틀, 붉은 드레스
ok(EN.gumiho.t==='lady'&&Array.isArray(TPL.lady)&&TPL.lady.length>=12,'흡혈 귀부인: lady 몸틀');
ok(EN.gumiho.A==='#7a2018'&&!(EN.gumiho.pal&&EN.gumiho.pal.w==='#e0b048'),'흡혈 귀부인: 붉은 드레스, 여우 꼬리 색 없음');
ok(!LEFT_FACING.has('lady'),'lady 틀은 정면 그림');
// 밤의 백작: 창백한 얼굴
ok(TPL.tallshade.slice(0,4).filter(r=>r.includes('w')).length>=2,'밤의 백작: 창백한 얼굴');
// 색: 늑대인간·늑대 띠 사내는 범 색(흰·주황)이 아님, 멧돼지는 금빛이 아님, 흰 고래는 희다, 흰 옷의 여인은 붉은 치마가 아님
ok(EN.jangsan.A==='#6a6672','늑대인간 잿빛 '+EN.jangsan.A);ok(EN.beomnam.A==='#7a6a5a','늑대 띠 사내 '+EN.beomnam.A);
ok(EN.geumdwaeji.A==='#5a4030','멧돼지 '+EN.geumdwaeji.A);ok(EN.tanju.A==='#e8ecf4','흰 고래 '+EN.tanju.A);ok(EN.songaksi.B==='#c8d0dc','흰 옷의 여인 '+EN.songaksi.B);
ok(EN.bulgasari.A==='#8a6a3a','증기 인간 놋쇠빛 '+EN.bulgasari.A);
// 규칙은 그대로: 고친 괴물의 능력치가 바뀌지 않음
// 규칙은 그대로: 능력치는 professor·full_run 시험과 조선판 대조가 지킨다(여기서는 그림만 본다)
// 모든 괴물 그림이 만들어진다
for(const id of DOGAM_IDS)ok(!!(ESPR[id]||(typeof ESPR2!=='undefined'&&ESPR2[id])),id+' 그림 없음');
for(const t in TPL){const w=TPL[t][0].length;ok(TPL[t].every(r=>r.length===w),t+' 몸틀 줄 길이가 들쭉날쭉');}
if(fails.length){console.log('FAIL monster_looks ('+fails.length+')\n  '+fails.slice(0,20).join('\n  '));process.exitCode=1;}else console.log('PASS monster_looks');
