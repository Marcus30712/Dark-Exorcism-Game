"""분위기 층 성능(v18.2, Playwright)
사용: python3 tests/browser/vfx_perf.py [게임.html]
휴대폰 390×844·DPR3·CPU 4배 느림·괴물 280마리·200프레임 × 4번의 한 프레임 시간(중앙값):
 고화질: 켬 ≤ 33ms 그리고 켬 − 끔 ≤ 8ms · 절약 모드: 켬 − 끔 ≤ 2ms
이 작업 환경의 브라우저는 그래픽 카드 없이 그리므로 실제 기기보다 무겁게 나온다(기준이 넉넉하지 않은 쪽)."""
import sys, pathlib, statistics, json
from playwright.sync_api import sync_playwright
sys.path.insert(0, str(pathlib.Path(__file__).parent))
from vfx_scene import INIT, SCENE
ROOT = pathlib.Path(__file__).resolve().parents[2]
game = sys.argv[1] if len(sys.argv) > 1 else str(ROOT / 'index.html')
TIME = """(k)=>{let t=window.__t;const xs=[];for(let i=0;i<k;i++){G.P.hp=1e9;G.P.xp=0;G.queue.length=0;if(modal)show(null);const a=performance.now();frame(t+=16);xs.push(performance.now()-a);}window.__t=t;return xs;}"""
def med(perf, v, st=8):
    with sync_playwright() as p:
        br = p.chromium.launch(); ctx = br.new_context(locale='ko-KR', viewport={'width': 390, 'height': 844}, device_scale_factor=3, is_mobile=True, has_touch=True)
        ctx.add_init_script(INIT); ctx.route('**/fonts.g*/**', lambda r: r.abort()); pg = ctx.new_page()
        pg.goto('file://' + str(pathlib.Path(game).resolve())); pg.wait_for_timeout(400)
        cdp = ctx.new_cdp_session(pg); cdp.send('Emulation.setCPUThrottlingRate', {'rate': 4})
        pg.evaluate(SCENE, {'st': st, 'v': v, 'n': 280, 'perf': perf, 'warm': 30})
        xs = pg.evaluate(TIME, 200); br.close()
    return round(statistics.median(xs), 1)
R = {f'{p}_{v}': [] for p in ('high', 'low') for v in ('off', 'on')}
for _ in range(4):   # 끔·켬을 번갈아 네 번씩 재서 가장 작은 값(이 환경은 같은 장면도 ±5ms 흔들린다)
    for perf in ('high', 'low'):
        for v in ('off', 'on'):
            R[f'{perf}_{v}'].append(med(perf, v))
m = {k: min(v) for k, v in R.items()}
fails = []
if m['high_on'] > 33: fails.append(f"고화질 켬 {m['high_on']}ms > 33ms")
if m['high_on'] - m['high_off'] > 8: fails.append(f"고화질 켬−끔 {m['high_on']-m['high_off']:.1f}ms > 8ms")
if m['low_on'] - m['low_off'] > 2: fails.append(f"절약 켬−끔 {m['low_on']-m['low_off']:.1f}ms > 2ms")
# v0.49 장판 12개가 겹친 장면(의사처럼 여러 재질을 한꺼번에): 장판을 깐 때 − 안 깐 때. 기준은 분위기 층과 같다(고화질 8ms · 절약 2ms)
ZONES = """()=>{const P=G.P,K=[{kind:'pool',src:'toxpool',col:'#7a3aa0'},{kind:'herb',src:'physic',col:'#7fd07f'},{kind:'fire',src:'cautery',col:'#ff9a4a'},{src:'arsenic',col:'#a070d0'},{src:'reagent',col:'#8fe0e8'},{src:'quill',col:'#2a2228'}];
 for(let i=0;i<12;i++){const a=i*0.9;G.zones.push(Object.assign({x:P.x+Math.cos(a)*(30+i*5),y:P.y+Math.sin(a)*(26+i*4),r:26+(i%4)*8,dmg:0,tick:1e9,tt:0,heal:0,life:1e6,max:1e6+5},K[i%6]));}}"""
# 같은 화면·같은 판 안에서 장판을 넣었다 뺐다 번갈아 잰다(60프레임씩 8번). 브라우저를 따로 띄워 견주면 판의 흐름이 달라 1~2ms는 그냥 흔들린다.
ALT = """(arr)=>{const keep=G[arr].slice(),on=[],off=[];let t=window.__t;
 for(let r=0;r<8;r++)for(const put of [true,false]){G[arr]=[];if(put)for(const z of keep)G[arr].push(z);
  for(let i=0;i<60;i++){G.P.hp=1e9;G.P.xp=0;G.queue.length=0;if(modal)show(null);const a=performance.now();frame(t+=16);(put?on:off).push(performance.now()-a);}}
 window.__t=t;const md=(x)=>x.slice().sort((p,q)=>p-q)[x.length>>1];return [md(off),md(on)];}"""
# v0.49 괴물 장판 30개: 보스가 지나간 자리 24개(반지름 10) + 큰 웅덩이 6개. 맞지 않게 플레이어에게서 떨어뜨려 놓는다
EZONES = """()=>{const P=G.P,C=['#ffe060','#7fa040','#ff7a2a','#bfe0ff','#7a3aa0','#a01c2c'];G.ezones=[];
 for(let i=0;i<24;i++)G.ezones.push({x:P.x-110+i*9,y:P.y+70+Math.sin(i)*8,r:10,life:1e6,max:1e6+5,dmg:0.0001,col:C[i%6]});
 for(let i=0;i<6;i++)G.ezones.push({x:P.x+Math.cos(i*1.05)*95,y:P.y-20+Math.sin(i*1.05)*75,r:20+i*2,life:1e6,max:1e6+5,dmg:0.0001,col:C[i]});}"""
def medz(perf, put=None, arr='zones'):
    with sync_playwright() as p:
        br = p.chromium.launch(); ctx = br.new_context(locale='ko-KR', viewport={'width': 390, 'height': 844}, device_scale_factor=3, is_mobile=True, has_touch=True)
        ctx.add_init_script(INIT); ctx.route('**/fonts.g*/**', lambda r: r.abort()); pg = ctx.new_page()
        pg.goto('file://' + str(pathlib.Path(game).resolve())); pg.wait_for_timeout(400)
        cdp = ctx.new_cdp_session(pg); cdp.send('Emulation.setCPUThrottlingRate', {'rate': 4})
        pg.evaluate(SCENE, {'st': 0, 'v': 'on', 'n': 120, 'perf': perf, 'warm': 30})
        pg.evaluate(put or ZONES); pg.evaluate(TIME, 30)
        off, on = pg.evaluate(ALT, arr); br.close()
    return round(off, 1), round(on, 1)
Z = {f'{p}_{z}': [] for p in ('high', 'low') for z in ('none', 'zones', 'enone', 'ezones')}
for _ in range(2):
    for perf in ('high', 'low'):
        off, on = medz(perf); Z[f'{perf}_none'].append(off); Z[f'{perf}_zones'].append(on)
        off, on = medz(perf, EZONES, 'ezones'); Z[f'{perf}_enone'].append(off); Z[f'{perf}_ezones'].append(on)
zm = {k: statistics.median(v) for k, v in Z.items()}
if zm['high_zones'] - zm['high_none'] > 8: fails.append(f"장판 12개(고화질) {zm['high_zones']-zm['high_none']:.1f}ms > 8ms")
if zm['low_zones'] - zm['low_none'] > 2: fails.append(f"장판 12개(절약) {zm['low_zones']-zm['low_none']:.1f}ms > 2ms")
if zm['high_ezones'] - zm['high_enone'] > 8: fails.append(f"괴물 장판 30개(고화질) {zm['high_ezones']-zm['high_enone']:.1f}ms > 8ms")
if zm['low_ezones'] - zm['low_enone'] > 2: fails.append(f"괴물 장판 30개(절약) {zm['low_ezones']-zm['low_enone']:.1f}ms > 2ms")
print(json.dumps(R)); print(json.dumps(Z))
if fails: print('FAIL vfx_perf\n  ' + '\n  '.join(fails)); sys.exit(1)
print(f"PASS vfx_perf (고화질 끔 {m['high_off']} → 켬 {m['high_on']}ms · 절약 끔 {m['low_off']} → 켬 {m['low_on']}ms, 제9막·괴물 280·CPU 4배 느림) · 장판 12개: 고화질 +{zm['high_zones']-zm['high_none']:.1f}ms · 절약 +{zm['low_zones']-zm['low_none']:.1f}ms · 괴물 장판 30개: 고화질 +{zm['high_ezones']-zm['high_enone']:.1f}ms · 절약 +{zm['low_ezones']-zm['low_enone']:.1f}ms)")
