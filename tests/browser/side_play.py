"""v0.77 곁가지 막 하나를 처음부터 끝까지: 선술집 → 문 → 들어간다 → 로봇이 보스를 쓰러뜨림 → 상 → 가던 길. 게임의 시계 그대로(1배속) 돌린다.
  python3 tests/browser/side_play.py <그림 폴더> <글꼴 도우미 폴더> [방 …]                      크롬
  xvfb-run -a python3.12 tests/browser/side_play.py <그림 폴더> <@fontsource 폴더> wk [방 …]   아이폰 사파리와 같은 엔진
「무너지는 성」은 선술집이 아니라 백작이 쓰러진 자리에서 문이 열리고, 이기면 상자로 이어진다(v0.84).
볼 것: 오류가 없고, 창이 차례대로 열리고, 이기면 상을 받고 다음 막으로 간다. 나온 뒤에 방의 것(탄 · 경고 · 장판 · 괴물)이 남지 않는다. 화면이 끊기지 않는다"""
import sys, pathlib, json, time
ROOT = pathlib.Path(__file__).resolve().parents[2]
LIB = '\n'.join((ROOT / f'tests/lib/{f}.js').read_text() for f in ('dodge_bot', 'side_player'))
# 체력: 레벨만 올린 몸은 110이라 넷째 막 뒤로는 실제 사람(로봇의 여섯 판에서 174~398)보다 훨씬 약하다 → 공통 수련으로 채운다(v0.79)
SET = """(k=>{window.__err=[];addEventListener('error',e=>__err.push(String(e.message)));fullOn=()=>true;meta.set.story=false;meta.set.vol=30;const at=HID[k].at;meta.up.hp=at>2?5:0;newGame({barber:'professor',village:'hunter'}[k]||'doctor',null,0,'normal','normal',9);G.queue.length=0;show(null);G.stage=at;
 G.P.lvl=[14,22,30,38,46,52,58,64,70,76][at];G.P.next=1e12;for(let i=0;i<Math.min(5,Math.floor(G.P.lvl/10));i++)grantTier(1,null);for(const w of Object.keys(WD).filter(w=>WD[w].type==='w'&&!WD[w].fuse&&(!WD[w].job||WD[w].job===G.cid)).slice(0,3+(at>4)*3)){if(!G.weapons.some(q=>q.id===w))addWeapon(w);Object.assign(G.weapons.find(q=>q.id===w),{lv:5,evo:at>5})}
 G.queue.length=0;show(null);recompute();G.P.hp=G.P.maxHp*.7;G.bossDone=true;G.st=120;G.bossDps=BOSS_HP[at]/60;if(at===ACT1_END){G.clearT=.6;return 'tavern'}openTavern();return modal})('%s')"""
GO = "(()=>{const b=document.querySelector('#tavGo');if(G.stage<ACT1_END)b.click();return modal+' '+document.querySelector('#pickTitle').textContent})()"
IN = "(()=>{const b=document.querySelector('#pickCards button,#pickCards .card');b.click();const f={barber:spBarber,village:spVillage,train:spTrain,house:spHouse,ball:spBall,chalk:spChalk,ship:spShip,rift:spRift,reef:spReef,castle:spCastle}[G.hid&&G.hid.k]||spRound;spReset();window.__bot=setInterval(()=>{if(G.hid&&!G.hid.done&&!modal)f(G.hid,.35,6);else joy=null;if(G.hid&&modal==='levelup'){armUntil=0;pickOpt(0)}},16);window.__f=0;window.__long=0;let t=performance.now();const q=()=>{const n=performance.now();if(n-t>120)__long++;t=n;__f++;requestAnimationFrame(q)};q();return G.hid?G.hid.k:'안 들어감 '+modal})()"
AT = "(()=>JSON.stringify({k:G.hid&&G.hid.k,done:G.hid&&G.hid.done,t:G.hid?+G.hid.t.toFixed(1):0,modal,title:modal==='pick'?document.querySelector('#pickTitle').textContent:'',hp:+(G.P.hp/G.P.maxHp).toFixed(2),coins:Math.round(G.coins),n:[G.enemies.length,G.ebul.length,G.warns.length,G.ezones.length],stage:G.stage,f:__f,long:__long,err:__err}))()"
AFTER = "(()=>{clearInterval(__bot);if(modal==='bless'){armUntil=0;blessPick[0]()}const m=modal;if(modal==='pick'){armUntil=0;pickFns[0]()}return m})()"

def run(ev, wait, shot, k):
    bad = []; ev(SET % k) == 'tavern' or bad.append('선술집이 열리지 않음'); wait(1500 if k == 'castle' else 500); t = ev(GO); wait(500)
    if not str(t).startswith('pick'): bad.append(f'문 창이 열리지 않음 {t}')
    shot('문'); e = ev(IN)
    if e != k: return bad + [f'방에 들어가지 않음 {e}']
    c0 = json.loads(ev(AT))['coins']; last = 0; t0 = time.monotonic()
    while time.monotonic() - t0 < 100:
        wait(700); q = json.loads(ev(AT))
        if q['t'] - last > 6 or q['done']: last = q['t']; shot(f"{q['t']:.0f}초{'_이김' if q['done'] else ''}")
        if not q['k']: break
    q = json.loads(ev(AT)); rate = q['f'] / max(1, time.monotonic() - t0)
    want = 'bless' if k in ('train', 'ball', 'village') else 'chest' if k == 'castle' else 'pick'; pay = {'pick': 10, 'chest': 20}.get(want, 0)
    if q['modal'] != want: bad.append(f"이긴 뒤의 창이 {want}가 아니라 {q['modal']} ({q})")
    if q['hp'] < .999 or q['coins'] - c0 < pay: bad.append(f"상: 체력 {q['hp']} · 실링 +{q['coins'] - c0}")
    if any(q['n'][1:]): bad.append(f"나온 뒤에 남은 것(탄 · 경고 · 장판) {q['n'][1:]}")
    shot('상'); m = ev(AFTER); wait(600); z = json.loads(ev(AT))
    if q['err'] or z['err']: bad.append(f"오류 {q['err'] + z['err']}")
    print(f"{k}: {last}초에 이김 · 상 {m} · 이어서 {z['modal'] or '싸움'} {z['title']} 제{z['stage'] + 1}막 · 1초에 {rate:.0f}장면 · 0.12초 넘게 멈춘 장면 {q['long']}"); return bad

if __name__ == '__main__':
    if len(sys.argv) < 3: sys.exit(__doc__)
    out = pathlib.Path(sys.argv[1]); out.mkdir(parents=True, exist_ok=True); a = sys.argv[3:]; wk = 'wk' in a; rooms = [x for x in a if x != 'wk'] or ['barber', 'chalk', 'train', 'ship', 'house', 'ball', 'rift', 'reef', 'village', 'castle']; bad = []
    if wk:
        sys.path.insert(0, str(pathlib.Path(__file__).parent)); from wk import WK, page
        for k in rooms:
            g = WK(page(fonts=sys.argv[2]), 402, 874); g.js("a=>{const s=document.createElement('script');s.textContent=a;document.head.append(s)}", LIB); bad += [f'{k} {b}' for b in run(lambda q: g.js(f'()=>({q})'), g.wait, lambda n: g.shot(out / f'wk_{k}_{n}.png'), k)]; g.close()
    else:
        from playwright.sync_api import sync_playwright
        sys.path.insert(0, sys.argv[2]); import realfont
        with sync_playwright() as p:
            br = p.chromium.launch(args=['--autoplay-policy=no-user-gesture-required'])
            for k in rooms:
                c = br.new_context(locale='ko-KR', viewport={'width': 402, 'height': 874}, device_scale_factor=2, has_touch=True, is_mobile=True, service_workers='block'); realfont.real(c); g = c.new_page(); g.on('pageerror', lambda e: bad.append(f'{k} 오류 {str(e)[:160]}')); g.goto((ROOT / 'index.html').as_uri()); g.wait_for_timeout(900); g.add_script_tag(content=LIB); g.add_style_tag(content='#ach{display:none!important}')
                bad += [f'{k} {b}' for b in run(g.evaluate, g.wait_for_timeout, lambda n: g.screenshot(path=str(out / f'play_{k}_{n}.png')), k)]; c.close()
            br.close()
    print(('FAIL side_play\n  ' + '\n  '.join(bad)) if bad else f"PASS side_play ({' · '.join(rooms)}{' · 사파리 엔진' if wk else ''})"); sys.exit(bool(bad))
