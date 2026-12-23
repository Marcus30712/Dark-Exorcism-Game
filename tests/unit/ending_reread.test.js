// v0.48 결말 다시 읽기: 결말 창이 「퇴마 수첩의 『결말』에서 다시 읽을 수 있다」고 알려 주는데 그 탭이 숨겨져 있었다
const fails=[];const ok=(c,m)=>{if(!c)fails.push(m);};
const html=require('fs').readFileSync('src/shell.html','utf8'),m=html.match(/<button[^>]*id="tabTale"[^>]*>([^<]*)</);
ok(m&&!/hidden/.test(m[0]),'결말 탭이 보임: '+(m&&m[0]));
meta.ending={seen:false,epi:[]};newGame('professor',null,0,'normal');
const foot=endingPages('professor').map(p=>p.foot).filter(Boolean)[0]||'';ok(foot.includes('「'+m[1]+'」'),'안내 글이 부르는 이름 = 탭 이름: '+foot);
openCodex('title');$('#tabTale').onclick();ok(/1? ?0 \/ 7/.test($('#codexSum').textContent),'처음: '+$('#codexSum').textContent);
ok(!$('#codexBody').innerHTML.includes(ENDING.common[0].t),'보기 전에는 숨김');
meta.ending={seen:true,epi:['professor','acrobat']};renderCodex();
ok($('#codexSum').textContent.includes('3 / 7'),'읽은 수: '+$('#codexSum').textContent);
const h=$('#codexBody').innerHTML;ok(h.includes(ENDING.common[0].t)&&h.includes(ENDING.epi.professor)&&h.includes(ENDING.epi.acrobat)&&!h.includes(ENDING.epi.doctor),'본 것만 다시 읽힘');
ok(!/설화/.test(h+$('#codexSum').textContent),'옛 놀이 이름이 보이지 않음');
if(fails.length){console.log('FAIL ending_reread\n  '+fails.join('\n  '));process.exitCode=1;}else console.log('PASS ending_reread');
