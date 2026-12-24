"""싸움터의 흔적(v0.54, Playwright): 시체와 폐허가 보이기만 하고 싸움을 가리지 않는지
사용: python3 tests/browser/traces.py [게임.html] [그림 폴더]
1. 열 막 × PC·휴대폰: 장면이 많은 자리에서 90마리를 쓰러뜨린 뒤 켜고 끈 같은 순간을 견준다
   - 페이지 오류 0 · 켜면 정말 달라짐(화면의 0.5% 이상)
   - 시체 위에 놓은 괴물 탄이 둘레보다 밝은 정도가 끈 때의 80% 이상
   - 시체·장면 위에 놓은 경고 원의 테가 끈 때의 85% 이상 붉음
   - 흔적 때문에 경고와 비슷한 붉은색이 된 자리가 화면의 0.1% 이하
2. 괴물마다: 시체의 밝기가 산 괴물의 60% 이하(원래 어두운 괴물은 산 괴물보다 밝지 않음)
3. 설정 창의 칸을 눌러 끄면 땅과 화면에서 사라짐
4. 휴대폰 흉내(CPU 4배 느림)에서 흔적의 몫: 시체 90구 2ms 이하 · 절약 모드 14구 1ms 이하 ·
   새 막에서 그림을 처음 만드는 첫 장면 70ms 이하(그 장면은 원래 200ms가 넘는다), 그 뒤 60장면까지 40ms 이하"""
import sys, pathlib, json, statistics
from playwright.sync_api import sync_playwright
sys.path.insert(0, str(pathlib.Path(__file__).parent))
from vfx_scene import INIT
ROOT = pathlib.Path(__file__).resolve().parents[2]
game = pathlib.Path(sys.argv[1] if len(sys.argv) > 1 else ROOT / 'index.html').resolve()
out = pathlib.Path(sys.argv[2]) if len(sys.argv) > 2 else None
VIEW = {'pc': dict(viewport={'width': 1280, 'height': 720}), 'phone': dict(viewport={'width': 390, 'height': 844}, is_mobile=True, has_touch=True, device_scale_factor=2)}
# 장면이 가장 많이 보이는 자리(퇴마사가 장면 위에 서지 않게)
SPOT = """(o)=>{const Q=[];for(let y=-6;y<7;y++)for(let x=-6;x<7;x++){const q=trSceneAt(o.st,x,y);if(q)Q.push(q);}
 let best=[-1,0,0];for(let py=-900;py<900;py+=20)for(let px=-900;px<900;px+=20){let sc=0;const n=new Set();
  for(const q of Q){const cx=q.x+q.s.w/2-px,cy=q.y+q.s.h/2-py;if(Math.abs(cx)<o.hx&&Math.abs(cy)<o.hy&&Math.hypot(cx/(q.s.w/2+16),cy/(q.s.h/2+24))>1&&!n.has(q.s.id)){sc+=q.s.w*q.s.h/1000+1;n.add(q.s.id);}}
  if(sc>best[0])best=[sc,px,py];}return best;}"""
# 같은 씨앗의 판: 90마리를 쓰러뜨리고, 경고 원 여섯과 괴물 탄 스무 발을 시체·장면 위에 놓는다
SCENE = """(o)=>{show(null);meta.set.vfx='on';meta.set.perf='high';meta.set.gore=true;meta.set.story=false;applyPerf();newGame('professor','gilil',0,'normal');G.queue.length=0;show(null);G.stage=o.st;const P=G.P;P.hp=P.maxHp=1e9;
 let s=7;Math.random=()=>{s=(s*16807)%2147483647;return (s-1)/2147483646;};P.x=o.x;P.y=o.y;const st=curStg(),K=[...st.early,...st.late];G.enemies.length=0;
 for(let i=0;i<90;i++){const a=i*2.399,d=34+Math.sqrt(i/90)*o.R;const e=spawnEnemy(K[i%K.length],P.x+Math.cos(a)*d*o.ax,P.y+Math.sin(a)*d*o.ay);e.elite=false;e.vx=Math.cos(i);kill(e);}
 G.gems.length=0;G.items.length=0;G.ebul.length=0;G.fx.length=0;window.__t=100000;last=window.__t;
 for(let i=0;i<46;i++){P.hp=1e9;P.xp=0;G.enemies.length=0;G.queue.length=0;if(modal)show(null);P.x=o.x;P.y=o.y;frame(window.__t+=16);}
 G.enemies.length=0;G.fx.length=0;G.warns.length=0;G.ezones.length=0;G.projs.length=0;G.zones.length=0;P.iframe=0;P.hitT=0;P.x=o.x;P.y=o.y;}"""
DRAW = """(o)=>{const P=G.P;meta.set.gore=o.gore;trReset();G.warns.length=0;G.ebul.length=0;
 for(let i=0;i<30;i++)render();
 const pts=[];const F=G.fallen.filter(q=>Math.hypot(q.x-P.x,q.y-P.y)<o.R);
 if(o.probe){for(let i=0;i<20;i++){const q=F[(i*7)%F.length];G.ebul.push({x:q.x,y:q.y,vx:0,vy:0,r:2,dmg:0,life:99,col:'#ff5a8a'});pts.push(['ebul',q.x,q.y]);}
  for(let i=0;i<6;i++){const a=i*1.05,x=P.x+Math.cos(a)*o.R*o.ax*0.62,y=P.y+Math.sin(a)*o.R*o.ay*0.62;warn({x,y,r:20,t:1,dmg:0,col:'#ff3a2a'});for(let j=0;j<8;j++){const t=j*0.785;pts.push(['warn',x+Math.cos(t)*20,y+Math.sin(t)*20*0.76]);}}}
 render();const c=document.getElementById('game'),x=c.getContext('2d'),k=c.width/W,I=x.getImageData(0,0,c.width,c.height).data,w=c.width;
 const at=(X,Y)=>{const i=(Math.max(0,Math.min(c.height-1,Y))*w+Math.max(0,Math.min(w-1,X)))*4;return [I[i],I[i+1],I[i+2]];};const L=p=>0.2126*p[0]+0.7152*p[1]+0.0722*p[2];
 const res=pts.map(([kind,wx,wy])=>{const sx=Math.round((wx-RCX)*k),sy=Math.round((wy-RCY)*k);let hi=0,red=0;const ring=[];
  const r=Math.round((kind==='ebul'?2.5:5)*k),r2=Math.round(9*k);
  for(let y=-r2;y<=r2;y+=1)for(let X=-r2;X<=r2;X+=1){const p=at(sx+X,sy+y),d=Math.hypot(X,y);if(d<=r){hi=Math.max(hi,L(p));red=Math.max(red,p[0]-Math.max(p[1],p[2]));}else if(d>5.5*k)ring.push(L(p));}
  ring.sort((a,b)=>a-b);return [kind,hi-ring[ring.length>>1],red];});
 const N=w*c.height;let near=0;const small=new Uint8Array(Math.ceil(N/16)*3);let n=0;
 for(let i=0;i<N;i+=16){const j=i*4;small[n++]=I[j];small[n++]=I[j+1];small[n++]=I[j+2];}
 window['__'+o.key]=small;return res;}"""
DIFF = """()=>{const A=window.__on,B=window.__off;let ch=0,red=0;const n=A.length/3,D=(q,i)=>Math.hypot(q[i]-255,q[i+1]-58,q[i+2]-42);
 for(let i=0;i<A.length;i+=3){if(Math.abs(A[i]-B[i])+Math.abs(A[i+1]-B[i+1])+Math.abs(A[i+2]-B[i+2])>14)ch++;if(D(A,i)<100&&D(B,i)>=100)red++;}return [ch/n,red/n];}"""
# 괴물마다 산 그림과 시체 그림의 평균 밝기(비지 않은 칸만)
DARK = """()=>{const mean=c=>{const d=c.getContext('2d').getImageData(0,0,c.width,c.height).data;let s=0,n=0;for(let i=0;i<d.length;i+=4)if(d[i+3]>40){s+=(0.2126*d[i]+0.7152*d[i+1]+0.0722*d[i+2])*d[i+3]/255;n++;}return n?s/n:0;};
 meta.set.gore=true;meta.set.vfx='on';const R=[];for(const k in EN){if(!ESPR[k])continue;const boss='bm'.includes(EN[k].c||'-');for(const p2 of boss?[0,1,2]:[0]){if(p2&&!(BIG[k]&&BIG[k]['p'+(p2+1)]))continue;const e={kind:k,spr:k,boss,p2,sc:1};R.push([EN[k].n+(p2?' '+(p2+1):''),mean(trFallSrc(e).n),mean(trFallImg({e,flip:false}))]);}}return R;}"""
fails, note = [], []
def page(br, view, **kw):
    ctx = br.new_context(locale='ko-KR', **{**VIEW[view], **kw}); ctx.add_init_script(INIT); ctx.route('**/fonts.g*/**', lambda r: r.abort())
    pg = ctx.new_page(); errs = []; pg.on('pageerror', lambda e: errs.append(str(e)))
    pg.goto('file://' + str(game)); pg.wait_for_timeout(300)
    return ctx, pg, errs
with sync_playwright() as p:
    br = p.chromium.launch()
    worst = {'ebul': 9, 'warn': 9}; most = 0
    for view in ('pc', 'phone'):
        ctx, pg, errs = page(br, view)
        geo = dict(R=130, ax=1.25, ay=0.6, hx=170, hy=84) if view == 'pc' else dict(R=130, ax=1, ay=1.35, hx=150, hy=230)
        for st in range(10):
            b = pg.evaluate(SPOT, {'st': st, **geo}); o = {'st': st, 'x': b[1], 'y': b[2], **geo}
            pg.evaluate(SCENE, o)
            for key, gore in (('off', False), ('on', True)): pg.evaluate(DRAW, {**o, 'gore': gore, 'key': key, 'probe': False})
            ch, red = pg.evaluate(DIFF)
            if ch < 0.005: fails.append(f'{view} {st+1}막: 켜도 달라진 자리가 {ch:.2%}뿐')
            if red > 0.001: fails.append(f'{view} {st+1}막: 경고처럼 붉어진 자리 {red:.3%} > 0.1%')
            most = max(most, red)
            res = {key: pg.evaluate(DRAW, {**o, 'gore': gore, 'key': key, 'probe': True}) for key, gore in (('off', False), ('on', True))}
            for (kind, a, ra), (_, c, rc) in zip(res['off'], res['on']):
                q, lim = (c / a if a > 8 else 1, 0.8) if kind == 'ebul' else (rc / ra if ra > 20 else 1, 0.85)
                worst[kind] = min(worst[kind], q)
                if q < lim: fails.append(f'{view} {st+1}막 {"괴물 탄" if kind == "ebul" else "경고 테"}: 끈 때의 {q:.0%}')
            if out:
                out.mkdir(parents=True, exist_ok=True); pg.screenshot(path=str(out / f'traces_{view}_{st+1}.png'))
        if errs: fails.append(f'{view} 페이지 오류: {errs[:2]}')
        if view == 'pc':
            rows = pg.evaluate(DARK); bad = [f'{n} {a:.0f}→{c:.0f}' for n, a, c in rows if (c > a * 0.6 if a > 45 else c > max(a, 24))]
            if bad: fails.append('산 괴물만큼 밝은 시체: ' + ', '.join(bad))
            note.append(f'시체 {len(rows)}가지')
        else:
            # 설정 창에서 직접 눌러 끄기
            pg.evaluate("()=>{meta.set.gore=true;G=null;show('settings');}"); pg.wait_for_timeout(200)
            pg.evaluate("()=>{const e=document.getElementById('setGore');e.checked=true;e.scrollIntoView();}")
            pg.click('#setGore'); got = pg.evaluate("()=>[meta.set.gore,JSON.parse(localStorage.getItem(SAVE_KEY)).set.gore,VFXS.chunkSi]")
            if got[0] is not False or got[1] is not False or got[2] != -1: fails.append(f'설정 창에서 끄기: {got}')
        ctx.close()
    br.close()
# 성능: 브라우저 전체의 흔들림(±3ms)에 묻히지 않게 흔적이 쓰는 몫만 잰다
# 시체: 한 장면에 12번 겹쳐 그린 때와 안 그린 때의 차 ÷ 12
TIME = """(o)=>{const keep=G.fallen.map(q=>({...q,life:1e9})),r0=render,on=[],off=[];G.fallen=keep;let t=window.__t;
 for(let r=0;r<12;r++)for(const put of [true,false]){render=()=>{r0();if(put)for(let n=0;n<12;n++)drawFallen(RCX,RCY);};
  for(let i=0;i<20;i++){G.P.hp=1e9;G.P.xp=0;G.enemies.length=0;G.queue.length=0;if(modal)show(null);const a=performance.now();frame(t+=16);(put?on:off).push(performance.now()-a);}}
 render=r0;window.__t=t;const md=x=>x.slice().sort((p,q)=>p-q)[x.length>>1];return [keep.length,(md(on)-md(off))/12];}"""
# 새 막: 장면 그림을 처음 만드는 60장면에서 흔적이 한 장면에 쓰는 시간
FIRST = """(o)=>{let own=0,deep=0;for(const n of ['trBake','drawRuin','drawFallen','drawCrows']){const f=window[n];window[n]=(...a)=>{if(deep)return f(...a);deep++;const t=performance.now();try{return f(...a);}finally{own+=performance.now()-t;deep--;}};}
 show(null);meta.set.vfx='on';meta.set.perf='high';meta.set.story=false;applyPerf();newGame('professor','gilil',0,'normal');G.queue.length=0;show(null);G.stage=o.st;G.P.hp=G.P.maxHp=1e9;
 G.P.x=300;G.P.y=200;VFXS.chunkSi=-1;const xs=[];let t=1e5;last=t;for(let i=0;i<60;i++){own=0;G.P.hp=1e9;G.P.xp=0;G.queue.length=0;if(modal)show(null);frame(t+=16);xs.push(own);}return [xs[0],Math.max(...xs.slice(1))];}"""
def slow(js, arg, prep=None):
    with sync_playwright() as p:
        br = p.chromium.launch(); ctx, pg, _ = page(br, 'phone', device_scale_factor=3)
        ctx.new_cdp_session(pg).send('Emulation.setCPUThrottlingRate', {'rate': 4})
        if prep: prep(pg)
        r = pg.evaluate(js, arg); br.close()
    return r
def crowd(low):
    def f(pg):
        pg.evaluate(SCENE, {'st': 2, 'x': 300, 'y': 200, 'R': 130, 'ax': 1, 'ay': 1.35})
        if low: pg.evaluate("()=>{meta.set.perf='low';applyPerf();resize();G.fallen=G.fallen.slice(0,14);}")
    return f
cost = {}
for low, lim in ((False, 2), (True, 1)):
    xs = [slow(TIME, {}, crowd(low)) for _ in range(3)]; cost[low] = statistics.median(d for _, d in xs)
    if xs[0][0] != (14 if low else 90): fails.append(f'잰 시체 수 {xs[0][0]}')
    if cost[low] > lim: fails.append(f"시체 {xs[0][0]}구({'절약' if low else '고화질'}) {cost[low]:.1f}ms > {lim}ms")
first = [[min(q) for q in zip(*(slow(FIRST, {'st': st}) for _ in range(2)))] for st in range(10)]
f0, f1 = max(a for a, _ in first), max(b for _, b in first)
if f0 > 70: fails.append(f'새 막 첫 장면에서 흔적의 몫 {f0:.0f}ms > 70ms')
if f1 > 40: fails.append(f'새 막 2~60번째 장면에서 흔적의 몫 {f1:.0f}ms > 40ms')
if fails: print(f'FAIL traces ({len(fails)})\n  ' + '\n  '.join(fails[:40])); sys.exit(1)
print(f"PASS traces (열 막 × 2화면 · 괴물 탄 {worst['ebul']:.0%} · 경고 테 {worst['warn']:.0%} · 붉어진 자리 {most:.3%} · {note[0]} · 90구 {cost[False]:.1f}ms · 절약 14구 {cost[True]:.1f}ms · 새 막 첫 장면 {f0:.0f}ms, 그 뒤 {f1:.0f}ms)")
