#!/usr/bin/env python3
"""v0.58 효과음이 한 장면에 더 쓰는 시간: 막판(진화 무기 여섯, 괴물 90, v0.60부터 전직 기술 여섯 · 펫 · 막 보스도), CPU를 4배 느리게.
  python3 tests/browser/sfx_perf.py      기준: 소리를 켠 장면 − 끈 장면 1ms 이하 · 다 만든 소리를 받아 푸는 장면(백 번쯤 가운데 셋째로 긴 것) 8ms 이하 · 한 장면에 하나씩"""
import sys, pathlib
from playwright.sync_api import sync_playwright
game = (pathlib.Path(__file__).resolve().parents[2] / 'index.html').as_uri(); fails = []
RUN = """async n=>{meta.set.story=false;newGame('hunter',null,0,'normal','normal',7);G.queue.length=0;show(null);G.stage=8;G.weapons.length=0;for(const id of ['shotgun','hound','trap','gunstock','skyrocket','revolver'])addWeapon(id);for(const w of G.weapons){w.lv=5;w.evo=true}for(const id of ['mark','warden','beaters','wanted','grandhunt','skycoin']){addWeapon(id);G.weapons[G.weapons.length-1].lv=5}recompute();pickPet('tiger');G.pet.lv=8;G.P.hp=G.P.maxHp=1e9;
 // update(엔진 + 소리를 부르는 자리)와 sfxTick(받아 푸는 일)이 쓴 시간을 장면마다 잰다. 다 만든 뒤에는 40장면마다 소리를 켜고 끄며 견준다(v0.61: 만들 것이 남았으면 더 기다린다. 일꾼이 없으면 여덟 장면에 하나씩이라 260장면으로는 모자랐고, 만드는 시간이 견주는 값에 섞였다)
 const u0=update,t0=sfxTick;let ms=0,tk=0,un=0;const cb=AC.createBuffer.bind(AC);AC.createBuffer=(...a)=>{un++;return cb(...a)};
 update=d=>{const t=performance.now(),r=u0(d);ms+=performance.now()-t;return r};sfxTick=()=>{const t=performance.now(),r=t0();tk+=performance.now()-t;ms+=performance.now()-t;return r};
 const on=[],off=[],make=[];let most=0,wait=0,late=0;
 await new Promise(ok=>{let i=-260;const go=()=>{for(let k=0;G.enemies.length<90&&k<90;k++){const a=Math.random()*6.28,r=50+Math.random()*70,e=spawnEnemy(STAGES[8].early[k%2],G.P.x+Math.cos(a)*r,G.P.y+Math.sin(a)*r);if(!e)break;e.hp=e.maxHp=120}Object.assign(G,{anomAt:1e9,midDone:true,st:30});G.P.next=1e12;if(modal){G.queue.length=0;show(null)}
  if(i===-100)spawnBoss(STAGES[8].boss,false);if(G.boss){const e=G.boss;e.hp=e.maxHp=1e12;e.ults=[]}G.P.hp=G.P.maxHp;
  if(i<0){if(un)make.push(tk);most=Math.max(most,un)}else{late+=un;if(i%40>4)(muted?off:on).push(ms)}ms=tk=un=0;if(i===-1&&(SX.q.length||SX.open)&&wait<900)wait++;else i++;if(i>=0)muted=Math.floor(i/40)%2===1;i<n?requestAnimationFrame(go):ok()};requestAnimationFrame(go)});
 update=u0;sfxTick=t0;muted=false;const mean=a=>a.reduce((s,x)=>s+x,0)/a.length,mid=a=>a.slice().sort((x,y)=>x-y)[a.length>>1];
 return {on:+mean(on).toFixed(2),off:+mean(off).toFixed(2),onMid:+mid(on).toFixed(2),offMid:+mid(off).toFixed(2),n:[on.length,off.length],make:+(make.slice().sort((x,y)=>y-x)[2]||0).toFixed(1),makeN:make.length,most,wait,late,buf:Object.keys(SX.buf).length,w:!!SX.w}}"""
with sync_playwright() as p:
    br = p.chromium.launch(args=['--autoplay-policy=no-user-gesture-required'])
    for block in (False, True):
        c = br.new_context(locale='ko-KR', viewport={'width': 390, 'height': 844}, is_mobile=True, has_touch=True); c.route('**/fonts.g*/**', lambda r: r.abort())
        if block: c.add_init_script("window.Worker=undefined")
        g = c.new_page(); g.goto(game); g.wait_for_timeout(600); g.touchscreen.tap(195, 30); g.wait_for_timeout(400); c.new_cdp_session(g).send('Emulation.setCPUThrottlingRate', {'rate': 4})
        r = g.evaluate(RUN, 800); tag = '일꾼 없음' if block else '일꾼'; r['더'] = round(r['on'] - r['off'], 2); r['더(가운데)'] = round(r['onMid'] - r['offMid'], 2); print(tag, r)
        if r['buf'] < 40 or r['makeN'] < 40: fails.append(f'{tag}: 소리가 만들어지지 않은 채로 잼 {r}')
        if min(r['더'], r['더(가운데)']) > 1: fails.append(f"{tag}: 한 장면에 {r['더']}ms 더 씀")
        if r['most'] > 1: fails.append(f"{tag}: 한 장면에 {r['most']}개를 풂")
        if not block and r['make'] > 8: fails.append(f"{tag}: 받아 푸는 장면 {r['make']}ms")
        c.close()
    br.close()
print('FAIL sfx_perf\n' + '\n'.join(fails) if fails else 'PASS sfx_perf'); sys.exit(bool(fails))
