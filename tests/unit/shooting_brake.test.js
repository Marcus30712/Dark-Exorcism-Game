// v0.19 사냥 마차: 19세기 유물처럼 뒤가 트인 마차(지붕·창 없음)에 사냥꾼들과 개가 타고 말이 끈다. 규칙은 hunter 시험이 지킨다
const fails=[];const ok=(c,m)=>{if(!c)fails.push(m);};
newGame('hunter',null,0,'normal','normal',5);G.queue.length=0;show(null);
const C={x:0,y:0,dir:1,kind:'cart'};drawCart(C); // 도트 그림은 처음 쓸 때 만들어지므로 한 번 그려 둔 뒤 센다
const R0=[],I0=[],of=b.fillRect,od=b.drawImage;b.fillRect=(x,y,w,h)=>{R0.push([x,y,w,h,b.fillStyle]);};b.drawImage=(...a)=>{I0.push(a);};
drawCart(C);b.fillRect=of;b.drawImage=od;
ok(I0.length===3,'마부 하나와 사냥꾼 둘이 타고 있음 ('+I0.length+')');
ok(!R0.some(r=>r[0]<9&&r[1]<=-11&&r[2]>=10),'지붕이나 높은 벽이 없음');
ok(!R0.some(r=>r[4]==='#1a2238'),'유리창이 없음');
ok(typeof BRAKE_DOG!=='undefined'&&R0.some(r=>r[4]===BRAKE_DOG),'개가 타고 있음');
ok(typeof BRAKE_HORSE!=='undefined'&&R0.some(r=>r[4]===BRAKE_HORSE&&r[0]>=9),'앞에서 말이 끔');
ok(R0.every(r=>r[0]>=-24&&r[0]+r[2]<=27&&r[1]>=-22&&r[1]+r[3]<=5),'그림이 마차 자리 안에 있음');
if(fails.length){console.log('FAIL shooting_brake ('+fails.length+')\n  '+fails.join('\n  '));process.exitCode=1;}else console.log('PASS shooting_brake');
