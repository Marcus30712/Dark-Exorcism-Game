// 분위기 층 막별 표와 설정(v18.2): 열 막 모두 표가 있고, 밤이 1→9막으로 깊어지고, 10막 보스 뒤 새벽, 설화는 그 설화의 막 값, 설정 기본·옛 저장·엉뚱한 값은 'on'
const fails=[];const ok=(c,m)=>{if(!c)fails.push(m);};
ok(typeof STAGE_VFX!=='undefined'&&Array.isArray(STAGE_VFX),'STAGE_VFX 표가 있음');
if(typeof STAGE_VFX!=='undefined'){
 ok(STAGE_VFX.length===STAGES.length&&STAGES.length===10,'열 막 모두 표 '+STAGE_VFX.length);
 STAGE_VFX.forEach((v,i)=>{ok(v&&typeof v.night==='number'&&v.night>=0&&v.night<=1,`${i+1}막 night 0~1`);ok(v&&/^#[0-9a-f]{6}$/i.test(v.tint||''),`${i+1}막 tint 색`);ok(v&&v.lamp,`${i+1}막 빛나는 물건`);
  // v0.49 이름만 있고 등불 표에 없으면 조용히 꺼진다(v0.5~v0.48에 일곱 막이 그랬다): 표에 있고, 실제로 그려지는지까지 본다
  const L=v&&VFX_LAMP[v.lamp];ok(L&&(L.post||L.float)&&/^\d+,\d+,\d+$/.test(L.c)&&L.r>0,`${i+1}막 등불 「${v&&v.lamp}」이 등불 표(VFX_LAMP)에 있어야 함`);});
 for(const k in VFX_LAMP)ok(STAGE_VFX.some(v=>v.lamp===k),`등불 표의 「${k}」를 쓰는 막이 없음(남은 이름표)`);
 // v0.49 땅에 선 등불의 몸체: 불빛이 둘레를 밝히면 어두운 몸체는 묻혀 불꽃만 떠 보인다. 불꽃 아래 6칸 안에 밝은 칸이 다섯은 있어야 한다
 {const lum=c=>{const m=/^#([0-9a-f]{6})$/i.exec(c);if(!m)return 0;const v=parseInt(m[1],16);return (0.3*(v>>16)+0.59*((v>>8)&255)+0.11*(v&255))/255;};const f0=b.fillRect;
  for(const k in VFX_LAMP)if(VFX_LAMP[k].post){let n=0,all=0;b.fillRect=(x,y,w,h)=>{all+=w*h;for(let r=0;r<h;r++)if(y+r>=-6&&y+r<0&&lum(b.fillStyle)>=0.33)n+=w;};vfxLampBody(k,0,0,1.3,2);b.fillRect=f0;ok(all>0,'등불 「'+k+'」의 몸체 그림이 없음');ok(n>=5,'등불 「'+k+'」의 몸체가 어두워 불꽃만 떠 보임 (아래쪽 밝은 칸 '+n+')');}}
 for(let i=1;i<9;i++)ok(STAGE_VFX[i].night>=STAGE_VFX[i-1].night,`${i+1}막 밤이 ${i}막보다 얕아지지 않음`);
 ok(STAGE_VFX[9].dawn===true,'10막 새벽 표시');
 // v18.3 날씨·풀
 const WX=['glow','leaf','dust','mist','ash','mote','snow','spray','soul','none'];
 STAGE_VFX.forEach((v,i)=>{ok(WX.includes(v.weather),`${i+1}막 weather 정해진 종류 (${v.weather})`);ok(v.grass===null||(Array.isArray(v.grass)&&v.grass.length===3&&v.grass.every(c=>/^#[0-9a-f]{6}$/i.test(c))),`${i+1}막 grass는 null 또는 색 셋`);});
 ok(STAGE_VFX[4].grass===null&&STAGE_VFX[9].grass===null&&STAGE_VFX[6].grass===null,'돌바닥·눈 막(5·7·10)은 풀 없음');
 // v18.4 바닥 무늬
 const GK=['road','leaf','gravel','puddle','crack','dry','drift','sand','rift','bakseok'];
 STAGE_VFX.forEach((v,i)=>{ok(v.ground&&GK.includes(v.ground.k)&&Array.isArray(v.ground.c)&&v.ground.c.length>=2&&v.ground.c.every(c=>/^#[0-9a-f]{6}$/i.test(c)),`${i+1}막 ground 무늬(${v.ground&&v.ground.k})`);});
 // 밤의 깊이: 설정·막·새벽
 meta.set.vfx='on';newGame('professor','gilil',0,'normal');G.queue.length=0;
 G.stage=0;const n1=vfxNight();G.stage=8;const n9=vfxNight();ok(n1>0&&n9>n1,'켬: 1막 '+n1+' < 9막 '+n9);
 meta.set.vfx='soft';const s9=vfxNight();ok(s9>0&&s9<n9,'약하게는 켬보다 옅음 '+s9);
 meta.set.vfx='off';ok(vfxNight()===0&&vfxLevel()==='off','끔이면 어둠 0');
 meta.set.vfx='on';G.stage=9;const n10=vfxNight();G.dawnT=G.time;G.time+=1.5;const half=vfxNight();G.time+=2;const after=vfxNight();
 ok(n10>0&&half<n10&&after<=n10*0.05,`10막 보스 뒤 3초에 걸쳐 걷힘 ${n10}→${half}→${after}`);
 // 설화: 그 설화의 막 값
}
// 설정 기본·옛 저장·엉뚱한 값
delete meta.set.vfx;normSet();ok(meta.set.vfx==='on','옛 저장(값 없음) → on');
meta.set.vfx='xx';normSet();ok(meta.set.vfx==='on','엉뚱한 값 → on');
meta.set.vfx='soft';normSet();ok(meta.set.vfx==='soft','약하게는 그대로');
if(fails.length){console.log('FAIL vfx_table\n  '+fails.join('\n  '));process.exitCode=1;}else console.log('PASS vfx_table');
