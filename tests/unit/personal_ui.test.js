// v0.51 개인 수련의 화면 글: 수련장 카드, 상태창, 안내서 (누르기와 넘침은 tests/browser/personal.py)
{
const fails=[];const ok=(c,m)=>{if(!c)fails.push(m);};const has=typeof psCards==='function';ok(has,'수련장 카드 함수 psCards가 없음');
if(has){
 meta.set.story=false;meta.unl=[...new Set([...meta.unl,...Object.keys(CHARS).map(i=>'char:'+i)])];const set=(cid,a,b,c,coins)=>{meta.ps={[cid]:{a,b,c}};meta.coins=coins;return psCards(cid);};
 // 처음: 1단계 글, 「다음」 없음, 비전은 앞의 둘을 마치면
 let L=set('professor',0,0,0,100);ok(L.length===3,'카드 셋');ok(/손에 익은 무기.*잉크 탄환/.test(L[0].kind)&&/몸에 밴 솜씨/.test(L[1].kind)&&/비전.*대강의/.test(L[2].kind),'갈래 이름 '+L.map(c=>c.kind));
 ok(L[0].pips==='○○○'&&/4%/.test(L[0].cur)&&!L[0].next&&L[0].btn==='100실링'&&!L[0].dis,'처음 '+JSON.stringify(L[0]));ok(/앞의 둘을/.test(L[2].btn)&&L[2].dis&&L[2].pips==='○','비전 닫힘 '+JSON.stringify(L[2]));
 // 2단계: 지금 글과 다음 글
 L=set('professor',2,3,0,299);ok(L[0].pips==='●●○'&&/7%/.test(L[0].cur)&&/10%/.test(L[0].next)&&L[0].btn==='300실링'&&L[0].dis,'2단계, 실링 모자람 '+JSON.stringify(L[0]));ok(L[1].btn==='완료'&&L[1].dis&&!L[1].next&&/3번/.test(L[1].cur),'솜씨 완료 '+JSON.stringify(L[1]));
 L=set('professor',3,3,0,500);ok(L[2].btn==='500실링'&&!L[2].dis,'비전 열림');L=set('professor',3,3,1,500);ok(L.every(c=>c.btn==='완료'&&c.dis),'모두 완료');
 // 잠긴 퇴마사: 내용은 보이고 단추는 잠김
 meta.unl=meta.unl.filter(u=>u!=='char:acrobat');L=set('acrobat',0,0,0,9999);ok(L.every(c=>c.dis&&c.btn==='잠김')&&/굴렁쇠/.test(L[0].cur),'잠긴 퇴마사 '+JSON.stringify(L.map(c=>c.btn)));
 // 상태창: 이 판에서 힘을 내는 줄만
 meta.unl.push('char:acrobat');meta.ps={photographer:{a:2,b:0,c:0}};newGame('photographer',null,0,'normal','normal',9);G.queue.length=0;show(null);stTab='w';renderStatus();let h=document.querySelector('#stBody').innerHTML;ok(/눈부신 건판/.test(h)&&/\+12%/.test(h),'상태창에 눈부신 건판 +12%');ok(!/찰나의 섬광/.test(h)&&!/연속 촬영/.test(h),'사지 않은 줄은 없음');
 meta.ps={photographer:{a:3,b:3,c:1}};newGame('photographer',null,0,'normal','normal',9);G.queue.length=0;show(null);renderStatus();h=document.querySelector('#stBody').innerHTML;ok(/일제 섬광/.test(h)&&/20초/.test(h),'비전의 궁극 오의가 남은 초와 함께 보임');
 meta.ps={};newGame('photographer',null,0,'normal','normal',9);G.queue.length=0;show(null);renderStatus();h=document.querySelector('#stBody').innerHTML;ok(!/개인 수련/.test(h),'개인 수련이 없으면 줄이 없음');
}
console.log(fails.length?'FAIL personal_ui\n  '+fails.join('\n  '):'PASS personal_ui');if(fails.length)process.exitCode=1;
}
