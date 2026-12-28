"""v0.77 곁가지 막의 화면.
  python3 tests/browser/side_rooms.py same <앞 판 html>   처음 세 방(열차 · 무도회 · 저택)을 같은 씨앗으로 돌린 그림이 앞 판과 한 점까지 같은가
  python3 tests/browser/side_rooms.py shot <그림 폴더> <글꼴 도우미 폴더> <방> [너비x높이] [초,초,…] [en]   로봇이 방을 하는 동안 그 초의 화면을 찍는다
"""
import sys, pathlib
from playwright.sync_api import sync_playwright
ROOT = pathlib.Path(__file__).resolve().parents[2]
SAME = """([k,at,sec])=>{fullOn=()=>true;meta.set.scale='big';meta.set.shake=false;resize();newGame('professor',null,0,'normal','normal',9);G.queue.length=0;show(null);G.stage=at;for(let i=0;i<2;i++)grantTier(1,null);G.queue.length=0;show(null);G.P.next=1e12;
  G.skyAt=G.anomAt=G.dkAt=G.traceAt=undefined;G.shrineN=2;G.eliteT=1e9;recompute();G.bossDone=true;G.st=120;HID[k].at=at;hidStart(k,()=>{});const out=[];
  for(let i=0;i<sec*60&&G.hid;i++){G.P.hp=G.P.maxHp;G.P.iframe=9;G.queue.length=0;if(modal)show(null);if(k==='train'){const w=G.hid.bridges.find(b=>!b.past);if(w)G.P.x+=Math.sign(w.gap-G.P.x)*Math.min(1,Math.abs(w.gap-G.P.x));}update(1/60);if(i%240===200){render();const d=buf.getContext('2d').getImageData(0,0,buf.width,buf.height).data;let h=5381;for(let j=0;j<d.length;j++)h=(h*33+d[j])>>>0;out.push(h);}}return [out,G.hid&&+G.hid.t.toFixed(3),G.enemies.length,buf.width,buf.height]}"""

def same(old):
    bad = 0
    with sync_playwright() as p:
        br = p.chromium.launch()
        for w, h in ((402, 874), (1280, 720)):
            R = []
            for f in (old, ROOT / 'index.html'):
                c = br.new_context(locale='ko-KR', viewport={'width': w, 'height': h}, service_workers='block')
                c.add_init_script("window.requestAnimationFrame=()=>0;{let t=0;performance.now=()=>(t+=.01);let s=7;Math.random=()=>((s=(s*16807)%2147483647)/2147483647)}")
                g = c.new_page(); g.route('**/fonts.g*/**', lambda r: r.abort()); g.goto(pathlib.Path(f).resolve().as_uri()); g.wait_for_timeout(700)
                R.append({k: g.evaluate(SAME, [k, at, sec]) for k, at, sec in (('train', 2, 22), ('ball', 5, 22), ('house', 8, 22))}); c.close()
            for k in R[0]:
                ok = R[0][k] == R[1][k]; bad += not ok
                print(f"{'같음' if ok else '다름'} {w}x{h} {k} 그림 {len(R[0][k][0])}장", '' if ok else (R[0][k], R[1][k]))
        br.close()
    print('PASS side_rooms same' if not bad else f'FAIL side_rooms same {bad}'); return bad

HERO = {'barber': 'professor', 'village': 'hunter', 'train': 'doctor', 'house': 'gravedigger', 'ball': 'photographer'}
# 그 막을 막 끝낸 사람처럼: 레벨 · 무기 · 전직
READY = """([k,hero,seed])=>{fullOn=()=>true;meta.set.shake=false;const at=HID[k].at;newGame(hero,null,0,'normal','normal',seed);G.queue.length=0;show(null);G.stage=at;$('#goreNote')&&($('#goreNote').hidden=true);
  const lv=[14,22,30,38,46,52,58,64,70,76][at];G.P.lvl=lv;G.P.next=1e12;for(let i=0;i<Math.min(5,Math.floor(lv/10));i++)grantTier(i<1?1:i+1,null);const W=Object.keys(WD).filter(w=>WD[w].type==='w'&&!WD[w].fuse&&(!WD[w].cls||WD[w].cls===hero)).slice(0,2+Math.min(3,at));for(const w of W)if(!G.weapons.some(q=>q.id===w))G.weapons.push({id:w,lv:Math.min(5,2+at),t:0});
  G.queue.length=0;show(null);recompute();G.P.hp=G.P.maxHp;G.skyAt=G.anomAt=G.dkAt=G.traceAt=undefined;G.shrineN=2;G.eliteT=1e9;G.bossDone=true;G.st=120;G.bossDps=BOSS_HP[at]/32;G.kills=300+at*380;G.coins=60+at*80;hidStart(k,()=>{});spReset();document.querySelector('#toast').innerHTML='';for(const q of ['#ach','#skill','.ult'])document.querySelectorAll(q).forEach(e=>e.style.visibility='hidden');return HID[k].n}"""
PLAY = """([k,sec])=>{const f={barber:spBarber,village:typeof spVillage==='function'?spVillage:null}[k]||spRound;while(G.hid&&!G.hid.done&&G.hid.t<sec){G.queue.length=0;if(modal)show(null);f(G.hid,.35,6);update(1/60);}hud();render();return [G.hid&&G.hid.done,G.hid&&+G.hid.t.toFixed(1),Math.round(G.P.hp),Math.round(G.P.maxHp),G.hid&&G.hid.boss?+(G.hid.boss.hp/G.hid.boss.maxHp).toFixed(2):null,G.enemies.length]}"""

def shot(out, fonts, k, size='402x874', secs='3,8,14,20', lang='ko', eng='chromium'):
    sys.path.insert(0, fonts); import realfont
    w, h = map(int, size.split('x')); out = pathlib.Path(out); out.mkdir(parents=True, exist_ok=True)
    with sync_playwright() as p:
        br = getattr(p, eng).launch(); c = br.new_context(locale='ko-KR' if lang == 'ko' else 'en-US', viewport={'width': w, 'height': h}, device_scale_factor=2 if w < 900 else 1, has_touch=w < 900, is_mobile=w < 900 and eng == 'chromium', service_workers='block'); realfont.real(c)
        c.add_init_script('window.requestAnimationFrame=()=>0'); g = c.new_page(); errs = []; g.on('pageerror', lambda e: errs.append(str(e)[:200])); g.goto((ROOT / 'index.html').as_uri()); g.wait_for_timeout(800)
        for f in ('dodge_bot', 'side_player'): g.add_script_tag(content=(ROOT / f'tests/lib/{f}.js').read_text())
        print(k, g.evaluate(READY, [k, HERO.get(k, 'professor'), 9]))
        for s in secs.split(','):
            r = g.evaluate(PLAY, [k, float(s)]); g.wait_for_timeout(120); g.screenshot(path=str(out / f'{k}_{size}_{lang}_{s}.png')); print(s, r)
        print('오류', errs); br.close()

if __name__ == '__main__':
    if len(sys.argv) > 4 and sys.argv[1] == 'shot':
        a = sys.argv[5:]; shot(sys.argv[2], sys.argv[3], sys.argv[4], next((x for x in a if 'x' in x and x[0].isdigit()), '402x874'), next((x for x in a if x[0].isdigit() and 'x' not in x), '3,8,14,20'), 'en' if 'en' in a else 'ko', 'webkit' if 'wk' in a else 'chromium'); sys.exit(0)
    if len(sys.argv) > 2 and sys.argv[1] == 'same': sys.exit(1 if same(sys.argv[2]) else 0)
    print(__doc__)
