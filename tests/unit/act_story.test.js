// 막 시작·끝 이야기 팝업 (v0.6)
// 본편(normal) 첫 바퀴에서만 뜬다. 떠 있는 동안 게임은 멈추고, 규칙·보상은 그대로다.
const fails=[];const ok=(c,m)=>{if(!c)fails.push(m);};
ok(typeof ACT_STORY!=='undefined'&&ACT_STORY.length===10,'ACT_STORY 10막');
if(typeof ACT_STORY!=='undefined'){
 ACT_STORY.forEach((a,i)=>{
  ok(a.start&&a.start.length>=30&&a.start.length<=260,(i+1)+'막 시작 글 길이 '+(a.start||'').length);
  if(i<9)ok(a.end&&a.end.length>=30&&a.end.length<=260,(i+1)+'막 끝 글 길이 '+(a.end||'').length);
  else ok(!a.end,'10막 끝은 결말 창이 맡는다');
  for(const t of [a.start,a.end||''])ok(!/[\u4e00-\u9fff]/.test(t)&&!/성호|십자가|성수/.test(t),(i+1)+'막 글에 한자·종교 물건 없음');
 });
 meta.set.story=true;
 newGame('professor',null,null,'normal','normal',7);
 ok(modal==='story','출정하면 1막 시작 이야기 (modal '+modal+')');
 ok($('#storyTitle').textContent.includes(STAGES[0].name),'제목에 막 이름: '+$('#storyTitle').textContent);
 ok($('#storyText').textContent===ACT_STORY[0].start,'1막 시작 글');
 const t0=G.time;$('#storyOk').onclick();
 ok(modal===null,'「출정」을 누르면 닫힘 (modal '+modal+')');ok(G.time===t0,'팝업은 시간을 쓰지 않음');
 // 막 끝: 평정 뒤 상자 창보다 먼저
 G.bossDone=true;G.clearT=0.001;update(1/60);
 ok(modal==='story'&&$('#storyText').textContent===ACT_STORY[0].end,'평정하면 1막 끝 이야기 (modal '+modal+')');
 $('#storyOk').onclick();
 ok(modal==='chest','이야기를 닫으면 보물상자로 이어짐 (modal '+modal+')');
 // 다음 막 시작
 $('#chestOk').onclick();armUntil=0;
 if(modal==='tavern'){nextStage();}
 ok(G.stage===1&&modal==='story'&&$('#storyText').textContent===ACT_STORY[1].start,'2막에 들어서면 2막 시작 이야기 (stage '+G.stage+', modal '+modal+')');
 $('#storyOk').onclick();
 // 10막 끝에는 뜨지 않음
 G.stage=9;G.bossDone=true;G.clearT=0.001;update(1/60);ok(modal!=='story','10막 끝에는 이야기 팝업 없음 (modal '+modal+')');
 // 끄기
 meta.set.story=false;newGame('professor',null,null,'normal','normal',7);ok(modal===null,'설정에서 끄면 뜨지 않음 (modal '+modal+')');
 // 원정·끝없는 밤 2바퀴
 meta.set.story=true;newGame('professor',null,null,'normal','rush',7);ok(modal!=='story','원정에서는 뜨지 않음');
 newGame('professor',null,null,'normal','normal',7);$('#storyOk').onclick();G.loop=1;G.bossDone=true;G.clearT=0.001;update(1/60);ok(modal!=='story','2바퀴째에는 뜨지 않음 (modal '+modal+')');
}
console.log(fails.length?'FAIL act_story ('+fails.length+')\n - '+fails.join('\n - '):'PASS act_story');process.exitCode=fails.length?1:0;
