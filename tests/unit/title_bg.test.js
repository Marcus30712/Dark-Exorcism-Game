// v0.12 시작 화면 배경: 고딕풍 밤 풍경, 달이 달로 보이고 제목과 겹치지 않는다
const fsT=require('fs');const fails=[];const ok=(c,m)=>{if(!c)fails.push(m);};
ok(typeof titleMoon==='function','titleMoon(가로, 세로)');
if(typeof titleMoon==='function'){
 for(const [w,h] of [[195,422],[180,390],[240,520]]){const m=titleMoon(w,h);
  // v0.15 퇴마사 카드가 넷이 되어 카드 옆 빈 곳이 없어짐 → 제목 오른쪽 위 구석(카드는 화면의 30%쯤에서 시작)
  ok(m.x-m.r>w*0.785&&m.x+m.r<w,'세로 화면 '+w+'x'+h+': 달이 제목 글자 오른쪽 바깥 x='+m.x+' r='+m.r);
  ok(m.y-m.r>h*0.06&&m.y+m.r<h*0.26,'세로 화면: 달이 시계줄 아래, 퇴마사 카드 위 y='+m.y+' r='+m.r);
  ok(m.r>=14,'세로 화면: 달이 충분히 큼 r='+m.r);}
 for(const [w,h] of [[480,300],[640,400],[400,225]]){const m=titleMoon(w,h);
  ok(m.x-m.r*2.6>w*0.68,'가로 화면 '+w+'x'+h+': 달과 달무리가 가운데 제목 오른쪽 바깥 x='+m.x+' r='+m.r);ok(m.y>m.r&&m.y<h*0.4,'가로 화면: 달은 위쪽 y='+m.y);ok(m.r>=14,'가로 화면: 달 크기 r='+m.r);}
}
// 그리기: 오류 없이, 판의 난수를 건드리지 않고, 달무리는 하늘보다 밝게
if(typeof drawTitleScene==='function'){
 const ops=[];const rec={fillStyle:'',globalAlpha:1,fillRect(x,y,w,h){ops.push({k:'r',c:this.fillStyle,a:this.globalAlpha,x,y,w,h});},beginPath(){},closePath(){},moveTo(){},lineTo(){},
  arc(x,y,r){this._a={x,y,r};},fill(){if(this._a){ops.push({k:'a',c:this.fillStyle,a:this.globalAlpha,...this._a});this._a=null;}else ops.push({k:'p',c:this.fillStyle});},save(){},restore(){}};
 for(const [w,h] of [[195,422],[480,300]]){ops.length=0;let err=null;const s0=JSON.stringify(typeof rngState==='function'?rngState():0);
  try{for(const t of [0,3.3,17.9,120])drawTitleScene(rec,w,h,t);}catch(e){err=e;}
  ok(!err,w+'x'+h+' 그리기 오류: '+(err&&err.message));
  ok(JSON.stringify(typeof rngState==='function'?rngState():0)===s0,'배경이 판의 난수를 쓰지 않음');
  const m=titleMoon(w,h);const arcs=ops.filter(o=>o.k==='a'&&Math.abs(o.x-m.x)<2&&Math.abs(o.y-m.y)<2);
  const lum=c=>{const q=/^#([0-9a-f]{6})$/i.exec(c);if(q){const n=parseInt(q[1],16);return ((n>>16)*0.3+((n>>8)&255)*0.59+(n&255)*0.11);}const g=/rgba?\((\d+),\s*(\d+),\s*(\d+)/.exec(c);return g?(+g[1]*0.3+ +g[2]*0.59+ +g[3]*0.11):0;};
  const disc=arcs.filter(o=>Math.abs(o.r-m.r)<0.5),halo=arcs.filter(o=>o.r>m.r+1);
  ok(disc.length>=1&&lum(disc[0].c)>190,'달 원반이 밝은 색 ('+(disc[0]&&disc[0].c)+')');
  ok(halo.length>=2&&halo.every(o=>lum(o.c)>150),'달무리는 어두운 원이 아니라 밝은 빛 ('+halo.map(o=>o.c).join(' ')+')');
  ok(ops.filter(o=>o.k==='a'&&o.r<m.r*0.4&&Math.hypot(o.x-m.x,o.y-m.y)<m.r).length>=3,'달 표면에 무늬(바다) 3개 이상');
  ok(new Set(ops.map(o=>o.c)).size>=14,'색을 14가지 이상 쓴 풍경 ('+new Set(ops.map(o=>o.c)).size+')');
  ok(ops.filter(o=>o.k==='r'&&o.y<h*0.3&&o.w>=w*0.9).length>=4,'하늘이 한 가지 색이 아니라 띠로 물듦');}
}else ok(false,'drawTitleScene(그릴 곳, 가로, 세로, 시간)');
// v0.15 화면을 내리면 달이 옅어져 단추 뒤로 비치지 않는다
ok(titleMoonAlpha(0,800)===1&&titleMoonAlpha(20,800)===1,'맨 위에서는 달이 그대로');ok(titleMoonAlpha(0,800,'settings')===0&&titleMoonAlpha(0,800,'title')===1,'v0.58 설정에서는 붙은 머리 밑으로 달 조각이 비치지 않게 숨김');ok(titleMoonAlpha(80,800)>0&&titleMoonAlpha(80,800)<1,'내리는 동안 옅어짐');ok(titleMoonAlpha(130,800)===0&&titleMoonAlpha(600,800)===0,'화면의 16%를 내리면 사라짐');ok(titleMoonAlpha(0,0)===1,'높이를 모르면 그대로');
{const al=[];const r={fillStyle:'',globalAlpha:1,fillRect(){},beginPath(){},closePath(){},moveTo(){},lineTo(){},arc(x,y,rr){this._a=[x,y,rr];},fill(){if(this._a){al.push([this.globalAlpha,...this._a]);this._a=null;}},save(){},restore(){}};
 drawTitleScene(r,195,422,1,0);const m=titleMoon(195,422);const on=al.filter(o=>Math.abs(o[1]-m.x)<2&&Math.abs(o[2]-m.y)<2);ok(on.length>=4&&on.every(o=>o[0]===0),'옅기 0이면 달과 달무리를 안 그림');ok(r.globalAlpha===1,'다른 그림에는 옅기가 남지 않음');}
const sh=fsT.readFileSync('src/shell.html','utf8');
ok(/#overlay:has\(#title:not\(\[hidden\]\)\)/.test(sh),'시작 화면에서는 배경이 비쳐 보이게 덮개를 옅게');
console.log(fails.length?'FAIL title_bg ('+fails.length+')\n - '+fails.slice(0,20).join('\n - '):'PASS title_bg');process.exitCode=fails.length?1:0;
