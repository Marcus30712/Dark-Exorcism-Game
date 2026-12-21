// v0.4 화면 틀: 고딕풍 색(밤의 남색 · 빛바랜 양피지 · 짙은 밀랍 붉은색), 둥근 밀랍 봉인, 카드 겹줄 테두리, 영문 옛 활자 글꼴.
const fs=require('fs');const fails=[];const ok=(c,m)=>{if(!c)fails.push(m);};
const sh=fs.readFileSync('src/shell.html','utf8');const css=(sh.match(/<style>([\s\S]*?)<\/style>/)||['',''])[1];
const cssVar=(name)=>{const m=[...css.matchAll(new RegExp('--'+name+':\\s*([^;}]+)','g'))];return m.length?m[m.length-1][1].trim():'';};
ok(cssVar('ink')==='#0d0f17','바탕 --ink '+cssVar('ink'));ok(cssVar('hanji')==='#e8dfc8','종이 --hanji '+cssVar('hanji'));ok(cssVar('red')==='#9c1f26','붉은색 --red '+cssVar('red'));
ok(/\.seal\{[^}]*border-radius:50%/.test(css),'봉인은 둥글다');
ok(/\.card::after[^{]*\{[^}]*border:1px solid/.test(css)||/\.ch::after,\.card::after/.test(css),'카드 안쪽 겹줄');
ok(/--f-latin:"IM Fell English SC"/.test(css)&&/family=IM\+Fell\+English\+SC/.test(sh),'영문 옛 활자 글꼴');
ok(!/Noto\+Serif\+SC|Noto Sans SC|zh-CN/.test(sh),'간체 글꼴·규칙이 남아 있음');
if(fails.length){console.log('FAIL gothic_ui ('+fails.length+')\n  '+fails.join('\n  '));process.exitCode=1;}else console.log('PASS gothic_ui');
