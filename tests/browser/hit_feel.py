"""v0.80 타격 연출을 진짜 화면에서 본다(설계 docs/superpowers/specs/2026-12-29-hit-feel-design.md 8).
  python3 tests/browser/hit_feel.py <그림 폴더> <글꼴 도우미 폴더> [앞 판.html]          크롬
  xvfb-run -a python3.12 tests/browser/hit_feel.py <그림 폴더> <@fontsource 폴더> wk      아이폰 사파리와 같은 엔진(4와 5만)
1. 「끔」은 앞 판과 점 하나까지 같다: 같은 씨앗의 싸움(엘리트와 막 보스를 쓰러뜨리는 순간까지)을 두 판에서 돌려 견준다. 앞 판을 주었을 때만
2. 읽기: 급소가 한꺼번에 여럿 터진 순간에도 괴물 탄과 경고의 테가 「끔」만큼 보인다(탄은 80%, 테는 85% 넘게 보이는 것이 98% 이상이고, 가장 나쁜 하나도 60%는 보인다). 열 막 × PC와 휴대폰 × 켬과 약하게 × 「분위기 효과」 켬과 끔
3. 그리는 시간: CPU를 4배 느리게 한 휴대폰, 괴물 280마리를 1초에 300번 때리는 싸움(뒤쪽 막의 난전)에서 켬 − 끔 ≤ 1ms. 고화질과 절약 모드
4. 창 기다림: 쓰러뜨리자마자 뜬 창은 0.6초까지 보이지 않고, 그동안 누른 것은 먹지 않는다
5. 마무리: 멈춘 동안은 검정과 종이 빛깔 둘뿐이고(97% 이상), 0.13초 뒤에 제 빛깔로 돌아온다. 네 장면을 그림으로 남긴다"""
import sys, pathlib, json, statistics
ROOT = pathlib.Path(__file__).resolve().parents[2]; GAME = ROOT / 'index.html'
args = sys.argv[1:]; wk = 'wk' in args; args = [a for a in args if a != 'wk']
out = pathlib.Path(args[0]); out.mkdir(parents=True, exist_ok=True); fonts = args[1]; old = args[2] if len(args) > 2 else None
fails, note = [], []
def ok(c, m): c or fails.append(m)
# 스스로 도는 장면을 멈추고, 난수를 정해진 셈으로 바꾼다. 이미 불러 둔 한 장면이 지나간 뒤에 시계를 맞춘다(READY)
STILL = "()=>{window.requestAnimationFrame=()=>0;window.__z=77*7919+1;Math.random=()=>(__z=(__z*16807)%2147483647)/2147483647;window.__fr=n=>{for(let i=0;i<n;i++)frame(window.__t+=1000/60)};1}"
READY = "()=>{window.__t=performance.now()+1e5;last=window.__t;stepAcc=0;__z=77*7919+1;1}"
# 묘지기의 삽과 등불로 싸운다. 막 st, 단계 hit. 판은 늘 같은 씨앗
ARENA = """o=>{Object.assign(meta.set,{story:false,shake:false,flash:true,nums:true,gore:'on',vfx:o.vfx||'on',perf:o.low?'low':'high',hit:o.hit,fxA:1});applyPerf();meta.done=TASKS.map(t=>t.id);fullOn=()=>true;
 newGame('gravedigger',null,0,'normal','normal',9);G.queue.length=0;show(null);G.stage=o.st||0;G.P.lvl=24;G.P.next=1e12;G.queue.length=0;for(const w of ['spade','lantern']){if(!G.weapons.some(q=>q.id===w))addWeapon(w);Object.assign(G.weapons.find(q=>q.id===w),{lv:5})}
 recompute();G.P.maxHp=G.P.hp=1e9;G.P.crit=.3;G.skyAt=G.anomAt=G.dkAt=G.traceAt=undefined;G.evAt=1e9;G.eliteT=1e9;G.shrineN=9;damagePlayer=()=>{};G.enemies.length=G.items.length=G.gems.length=0;document.querySelectorAll('#ach,#task,#fps,#toast').forEach(e=>e.style.display='none');return 1}"""
HASH = "()=>{const c=document.getElementById('game'),d=c.getContext('2d').getImageData(0,0,c.width,c.height).data;let h=2166136261;for(let i=0;i<d.length;i++)h=Math.imul(h^d[i],16777619);return (h>>>0)+'/'+G.kills+'/'+G.time.toFixed(3)}"
FIGHT = """k=>{const P=G.P,S=STAGES[0],mob=S.early;const put=(id,x,y,o)=>spawnEnemy(id,P.x+x,P.y+y,Object.assign({novr:1},o||{}));
 if(k===0){for(let i=0;i<22;i++){const e=put(mob[i%mob.length],Math.cos(i*2.4)*(40+i*4),Math.sin(i*2.4)*(40+i*4));e.hp=e.maxHp=60+i%4*25}}
 if(k===2){window.__el=put(S.elite,40,0,{elite:true});__el.hp=__el.maxHp=1e6}
 if(k===4){__el.hp=1;hurt(__el,50,0,P.x,P.y);G.items.length=0}
 if(k===7){spawnBoss(S.boss,false);Object.assign(G.boss,{x:P.x+60,y:P.y-10})}
 if(k===9){const e=G.boss;e.hp=1;e.inv=false;hurt(e,50,0,P.x,P.y);G.items.length=0}G.queue.length=0;if(modal)show(null);return 1}"""
# 급소가 한꺼번에 여럿 터진 순간에 괴물 탄과 경고의 테를 놓고, 둘레보다 밝은 정도와 붉은 정도를 잰다
READ = """o=>{__z=o.st*977+5;const P=G.P,k0=STAGES[o.st].early[0];G.enemies.length=G.ebul.length=G.warns.length=G.fx.length=0;const E=[];for(let i=0;i<14;i++){const a=i*2.4,d=26+i*6,e=spawnEnemy(k0,P.x+Math.cos(a)*d,P.y+Math.sin(a)*d,{novr:1});e.hp=e.maxHp=1e6;e.vx=1;E.push(e)}
 for(let i=0;i<25;i++)render();HF=null;const c0=P.crit;P.crit=1;for(const e of E){G.time+=.004;hurt(e,40,0,P.x,P.y)}P.crit=c0;for(let i=0;i<o.at;i++)hfPace(1/60);
 const pts=[];for(let i=0;i<14;i++){const e=E[i],x=e.x+(i%2?5:-5),y=e.y-7;G.ebul.push({x,y,vx:0,vy:0,r:2,dmg:0,life:99,col:'#ff5a8a'});pts.push(['ebul',x,y])}
 for(let i=0;i<5;i++){const a=i*1.26,x=P.x+Math.cos(a)*58,y=P.y+Math.sin(a)*58;warn({x,y,r:20,t:1,dmg:0,col:'#ff3a2a'});for(let j=0;j<8;j++){const t=j*.785;pts.push(['warn',x+Math.cos(t)*20,y+Math.sin(t)*20*.76])}}
 render();const c=document.getElementById('game'),k=c.width/W,I=c.getContext('2d').getImageData(0,0,c.width,c.height).data,w=c.width,at=(X,Y)=>{const i=(Math.max(0,Math.min(c.height-1,Y))*w+Math.max(0,Math.min(w-1,X)))*4;return [I[i],I[i+1],I[i+2]]},L=p=>.2126*p[0]+.7152*p[1]+.0722*p[2];
 return pts.map(([kd,wx,wy])=>{const sx=Math.round((wx-RCX)*k),sy=Math.round((wy-RCY)*k);let hi=0,red=0;const ring=[],r=Math.round((kd==='ebul'?2.5:5)*k),r2=Math.round(9*k);for(let y=-r2;y<=r2;y++)for(let X=-r2;X<=r2;X++){const p=at(sx+X,sy+y),d=Math.hypot(X,y);if(d<=r){hi=Math.max(hi,L(p));red=Math.max(red,p[0]-Math.max(p[1],p[2]))}else if(d>5.5*k)ring.push(L(p))}ring.sort((a,b)=>a-b);return [kd,hi-ring[ring.length>>1],red]})}"""
# 같은 판 안에서 켬과 끔을 서른 장면씩 번갈아 24번 잰다: 280마리가 둘러싸고, 장면마다 다섯이 맞는다(열에 셋은 급소). 다른 일에 흔들리지 않게 빠른 쪽 25%를 견준다
TIME = """()=>{const P=G.P,k0=STAGES[7].early[0];const T={off:[],on:[]};G.enemies.length=0;for(let i=0;i<280;i++){const a=i*2.4,d=20+Math.sqrt(i)*11,e=spawnEnemy(k0,P.x+Math.cos(a)*d,P.y+Math.sin(a)*d,{novr:1});e.hp=e.maxHp=1e9;e.spd=0}
 for(let r=0;r<24;r++)for(const v of r%2?['on','off']:['off','on']){meta.set.hit=v;for(let i=0;i<36;i++){G.queue.length=0;G.fx.length=Math.min(G.fx.length,120);for(let j=0;j<5;j++){const e=G.enemies[(i*35+j*13)%G.enemies.length];if(!e.prop)hurt(e,3,0,P.x,P.y)}const a=performance.now();frame(window.__t+=1000/60);if(i>5)T[v].push(performance.now()-a)}}
 const q=x=>x.sort((a,b)=>a-b)[x.length>>2];return [q(T.off),q(T.on)]}"""
KILL = """b=>{const P=G.P,S=STAGES[0];let e;if(b){spawnBoss(S.boss,false);e=G.boss;Object.assign(e,{x:P.x+56,y:P.y-8})}else{e=spawnEnemy(S.elite,P.x+34,P.y-6,{elite:true,novr:1})}for(let i=0;i<8;i++)__fr(1);e.inv=false;e.hp=1;hurt(e,99,0,P.x,P.y);return e.dead}"""
def middle(f):
    """그림의 가운데 띠에서 고르게 고른 160×160점(빛깔의 차례는 상관없다). 사파리 엔진을 돌리는 파이썬에는 PIL이 없어 cairo로 읽는다"""
    try:
        from PIL import Image
        m = Image.open(f).convert('RGB'); (w, h), q, n = m.size, m.tobytes(), 3; st = w * 3
    except ImportError:
        import cairo
        m = cairo.ImageSurface.create_from_png(str(f)); w, h, st, q, n = m.get_width(), m.get_height(), m.get_stride(), bytes(m.get_data()), 4
    at = lambda x, y: q[y * st + x * n:y * st + x * n + 3]
    return [at(int((i + .5) * w / 160), int(h * .3 + (j + .5) * h * .4 / 160)) for j in range(160) for i in range(160)]
def finish(ev, shot, tag):
    for b in (0, 1):
        ev(ARENA, {'hit': 'on'}); ev("()=>{meta.set.shake=true;__fr(20)}"); ok(ev(KILL, b), f'{tag}: 쓰러지지 않음'); ev("()=>{G.items.length=0;__fr(1)}")
        for i, n in enumerate((0, 4, 7, 16)):
            if n: ev("n=>__fr(n)", n)
            f = out / f'finish_{tag}_{"보스" if b else "엘리트"}_{i}.png'; shot(f); P = middle(f); two = sum(max(p) < 26 or min(p) > 200 for p in P) / len(P)
            ok(two > .97 if i < 2 else two < .9, f'{tag} {"보스" if b else "엘리트"} {i}째 장면: 두 빛깔 {two:.0%}'); note.append(f'{two:.0%}') if i < 2 else None
        ok(ev("()=>cvs.style.filter") == '', f'{tag}: 필터가 남음')
def window_wait(ev, wait, tag):
    # 스스로 도는 장면으로: 엘리트를 쓰러뜨린 바로 그때 레벨업 창이 뜨고, 손가락은 첫 카드가 있는 자리를 장면마다 누른다(그 자리에 정말 닿는 단추만 눌린다)
    ev(ARENA, {'hit': 'on'}); ev("()=>{G.P.crit=0;last=performance.now();window.__L=[];const go=t=>{frame(t);const o=document.getElementById('overlay');__L.push([performance.now(),modal,getComputedStyle(o).visibility]);if(modal){const c=document.querySelector('#luCards button');if(c){const r=c.getBoundingClientRect(),h=document.elementFromPoint(r.x+r.width/2,r.y+r.height/2),b=h&&h.closest('button');if(b)b.click()}}window.__raf=setTimeout(()=>go(performance.now()),16)};go(performance.now());1}")
    wait(400); ev("()=>{const P=G.P,e=spawnEnemy(STAGES[0].elite,P.x+34,P.y,{elite:true,novr:1});e.hp=1;window.__k=performance.now();hurt(e,99,0,P.x,P.y);G.items.length=0;openLevel();1}"); wait(1500)
    L = ev("()=>{clearTimeout(__raf);return __L.map(q=>[q[0]-__k,q[1],q[2]])}"); after = [q for q in L if q[0] > 0]; hid = [q for q in after if q[1] == 'levelup' and q[2] == 'hidden']; seen = [q for q in after if q[1] == 'levelup' and q[2] == 'visible']; shut = [q for q in after if q[1] is None]
    ok(hid and 350 < hid[-1][0] < 900, f'{tag}: 숨어 있던 시간 {hid[-1][0] if hid else 0:.0f}ms'); ok(seen, f'{tag}: 창이 보이지 않음')
    ok(seen and shut and 250 < shut[0][0] - seen[0][0] < 900, f'{tag}: 보이고 {shut[0][0] - seen[0][0] if seen and shut else -1:.0f}ms 뒤에 골라짐'); note.append(f'{tag} 창 {hid[-1][0] if hid else 0:.0f}ms 뒤')
if wk:
    sys.path.insert(0, str(pathlib.Path(__file__).parent)); from wk import WK, page
    g = WK(page(fonts=fonts), 402, 874); g.js(STILL); g.wait(150); g.js(READY); finish(g.js, g.shot, '사파리'); window_wait(g.js, g.wait, '사파리'); ok(g.js("()=>errN") == 0, '장면 오류'); g.close()
else:
    from playwright.sync_api import sync_playwright
    sys.path.insert(0, fonts)
    try: import realfont
    except ImportError: realfont = None
    VIEW = {'PC': dict(viewport={'width': 1280, 'height': 720}), '휴대폰': dict(viewport={'width': 390, 'height': 844}, is_mobile=True, has_touch=True, device_scale_factor=2)}
    with sync_playwright() as p:
        br = p.chromium.launch()
        def open_(view='휴대폰', game=GAME, still=True, **kw):
            c = br.new_context(locale='ko-KR', service_workers='block', **{**VIEW[view], **kw}); realfont.real(c) if realfont else c.route('**/fonts.g*/**', lambda r: r.abort()); g = c.new_page(); g.on('pageerror', lambda e: fails.append('쪽 오류 ' + str(e)[:120])); g.goto('file://' + str(game)); g.wait_for_timeout(900); g.evaluate("()=>document.fonts.ready.then(()=>1)")
            if still: g.evaluate(STILL); g.wait_for_timeout(150); g.evaluate(READY)
            return c, g
        # 1
        if old:
            R = []
            for f in (GAME, pathlib.Path(old).resolve()):
                c, g = open_(game=f); g.evaluate(ARENA, {'hit': 'off'}); L = []
                for k in range(14): g.evaluate(FIGHT, k); [(g.evaluate("n=>__fr(n)", n), L.append(g.evaluate(HASH))) for n in (1, 5, 24)]
                R.append(L); c.close()
            same = sum(a == b for a, b in zip(*R)); ok(same == len(R[0]), f'「끔」이 앞 판과 다른 장면 {len(R[0]) - same}/{len(R[0])}: 처음 {next((i for i, (a, b) in enumerate(zip(*R)) if a != b), None)} {[(a, b) for a, b in zip(*R) if a != b][:1]}'); note.append(f'끔 = 앞 판 {same}/{len(R[0])}')
        # 2
        worst, every = {}, {}
        for view, vfx in [(v, 'on') for v in VIEW] + [('휴대폰', 'off')]:
            c, g = open_(view)
            for st in range(10):
                g.evaluate(ARENA, {'hit': 'off', 'st': st, 'vfx': vfx}); base = None
                for hit, at in (('off', 0), ('on', 0), ('on', 2), ('on', 5), ('soft', 3)):
                    g.evaluate("h=>{meta.set.hit=h;1}", hit); q = g.evaluate(READ, {'st': st, 'at': at})
                    if hit == 'off': base = q; continue
                    for (kd, a, ra), (_, b, rb) in zip(base, q):
                        v = (b / a if a > 8 else 1) if kd == 'ebul' else (rb / ra if ra > 20 else 1); worst[(kd, hit)] = min(worst.get((kd, hit), (9,)), (round(v, 3), view, '분위기 ' + vfx, st + 1, at)); every.setdefault((kd, hit), []).append(v)
            c.close()
        for (kd, hit), v in sorted(worst.items()):
            lim, L = .8 if kd == 'ebul' else .85, every[(kd, hit)]; sh = sum(q >= lim for q in L) / len(L)
            ok(v[0] >= .6 and sh >= .98, f'{"괴물 탄" if kd == "ebul" else "경고 테"}({hit}): 끈 때의 {lim:.0%} 넘게 보이는 것 {sh:.1%}, 가장 나쁜 것 {v[0]:.0%} {v[1:]}')
        note.append('읽기(가장 나쁜 하나) ' + ' · '.join(f'{"탄" if k[0] == "ebul" else "테"}({k[1]}) {v[0]:.0%}' for k, v in sorted(worst.items())))
        # 3
        for low, lim in ((False, 1), (True, 1)):
            D = []
            for _ in range(3):
                c, g = open_(device_scale_factor=3); c.new_cdp_session(g).send('Emulation.setCPUThrottlingRate', {'rate': 4}); g.evaluate(ARENA, {'hit': 'off', 'st': 7, 'low': low}); g.evaluate("()=>__fr(30)"); a, b = g.evaluate(TIME); D.append((b - a, a, b)); c.close()
            d = sorted(D)[1]; ok(d[0] <= lim, f'{"절약" if low else "고화질"}: 켬 − 끔 {d[0]:.2f}ms > {lim}ms {[round(q[0], 2) for q in D]}'); note.append(f'{"절약" if low else "고화질"} {d[1]:.1f} → {d[2]:.1f}ms')
        # 4 · 5
        c, g = open_(viewport={'width': 402, 'height': 874}); finish(g.evaluate, lambda f: g.screenshot(path=str(f)), '크롬'); window_wait(g.evaluate, g.wait_for_timeout, '크롬'); ok(g.evaluate("()=>errN") == 0, '장면 오류'); br.close()
print(('FAIL hit_feel\n  ' + '\n  '.join(fails)) if fails else 'PASS hit_feel (' + ' · '.join(note) + ')'); sys.exit(bool(fails))
