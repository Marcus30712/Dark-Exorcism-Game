#!/usr/bin/env python3
"""아이폰의 홈 화면 앱(v0.75, 진짜 브라우저에서 흉내): 위쪽이 흐리지 않고, 맨 아래가 비지 않는가.
  python3 tests/browser/ios_app.py <그림 폴더> [글꼴 도우미 폴더]
iOS 26부터 홈 화면에 추가한 앱(black-translucent)은 상태 표시줄 아래로 36점쯤까지 화면을 흐리게 덮는다. 게임이 끌 수 없다. 사용자의 아이폰(402×874, 상태 표시줄 62점) 사진에서 재니 97점까지 흐렸다
또 화면을 상태 표시줄 높이만큼 짧게 잡아 맨 아래에 빈 띠가 남는다. 페이지가 화면만큼 길면 iOS가 화면을 다 내준다(html의 min-height)
 1 페이지가 화면만큼 길다 · 2 화면을 다 받으면 게임도 끝까지 그린다 · 3 어느 창이든, 싸움 화면이든 글이 흐린 띠 아래에서 시작한다 · 4 한 화면이던 창은 그대로 한 화면이다
 5 눕히면(상태 표시줄 없음) 비우지 않는다 · 6 사파리나 다른 폰에서 열면 예전과 같다. 흐린 띠와 빈 띠가 정말 사라졌는지는 진짜 아이폰으로만 볼 수 있다"""
import sys, pathlib
from level_adv_fit import READY as LV
from trade_fit import READY as TR
PHONES = [('SE', 375, 667, 20, 0), ('13 mini', 375, 812, 50, 34), ('14', 390, 844, 47, 34), ('15 Pro', 393, 852, 59, 34), ('16 Pro', 402, 874, 62, 34), ('15 Pro Max', 430, 932, 59, 34), ('16 Pro Max', 440, 956, 62, 34)]
BLUR = 36
ROOM = 2.5  # 글자 상자는 줄보다 위로 2점쯤 크다. 보이는 획은 그보다 아래에서 시작한다
# iOS는 화면을 짧게 준 동안에도 100lvh는 화면 전체로 알려 준다(WebKit 301108 · 316008). 이 브라우저는 그러지 않으므로 그 값만 화면 높이로 바꿔 넣고 잰다
TALL = "h=>{const e=document.documentElement;let v='';for(const s of document.styleSheets){try{for(const r of s.cssRules)if(r.selectorText==='html.iosapp'&&e.matches(r.selectorText)&&r.style.minHeight)v=r.style.minHeight}catch(x){}}if(v.includes('100lvh'))e.style.minHeight=v.replace('100lvh',h+'px');const a=e.getBoundingClientRect().height;e.style.minHeight='';return a}"
WINS = {'시작': "renderTitle();show('title')", '설정': "renderTitle();show('title');document.querySelector('#setBtn').click()", '출정 준비': 'openPrep()', '짐승 고르기': 'openPet()', '수련장': "renderShop();show('shop')", '레벨업': "__level('hunter',24,113,0)",
 '첫 전직': "__adv('hunter',0,0)", '전직': "__adv('hunter',3,0)", '선술집': "__user('p');G.stage=1;openTavern()", '유물상': "__user('p')", '유물상 다음': "__user('p',2)", '대장장이': "__user('w')", '축복': 'openBless()', '상자': 'openChest(2)', '인장': 'openSeal()',
 '막 이야기': "meta.set.story=true;openStory('start')", '상태창': 'openStatus()', '멈춤': 'openPause()', '클럽': 'openHub()', '기록관': "openArch('title')", '도움말': "openHelp('title')", '수첩': "openCodex('title')", '완전판 코드': 'openCode(()=>{})'}
LONG = {'설정', '도움말', '수첩', '축복', '인장', '막 이야기'}  # 아직 한 화면이 아닌(내려서 보는) 창
TOAST = "()=>{const a=document.querySelector('#ach');a.style.cssText='display:flex!important';const t=a.getBoundingClientRect().top;a.style.cssText='';return t}"  # 과업 알림은 창과 따로 떠 있다
APP = "Object.defineProperty(Navigator.prototype,'standalone',{get:()=>true,configurable:true})"
INK = """()=>{const o=document.querySelector('#overlay'),open=o&&!o.hidden,R=open?document.querySelector('.screen:not([hidden])'):document.querySelector('#hud'),w=document.createTreeWalker(R,4);let top=1e9,who='';for(let n;n=w.nextNode();){const p=n.parentElement;if(!n.nodeValue.trim()||!p.checkVisibility({visibilityProperty:true,opacityProperty:true}))continue;const r=document.createRange();r.selectNodeContents(n);const b=r.getBoundingClientRect();if(b.width&&b.height&&b.top<top){top=b.top;who=n.nodeValue.trim().slice(0,14)}}
 for(const b of R.querySelectorAll('button,.slot,.xpbar'))if(b.checkVisibility({visibilityProperty:true})){const r=b.getBoundingClientRect();if(r.width&&r.top<top){top=r.top;who=b.id||b.className}}
 const go=[...R.querySelectorAll('.pgo button,.tavgo button,#startBtn,.tools button,#pickCards .card')].filter(e=>e.checkVisibility()).map(e=>e.getBoundingClientRect().bottom);return {top:Math.round(top*10)/10,who,full:open?o.scrollHeight/o.clientHeight:1,go:go.length?Math.max(...go):0,pad:open?parseFloat(getComputedStyle(o).paddingTop):0}}"""
def main():
    from playwright.sync_api import sync_playwright
    out = pathlib.Path(sys.argv[1] if len(sys.argv) > 1 else '/tmp/ios_app'); out.mkdir(parents=True, exist_ok=True); real = None
    if len(sys.argv) > 2: sys.path.insert(0, sys.argv[2]); import realfont; real = realfont.real
    game = (pathlib.Path(__file__).resolve().parents[2] / 'index.html').as_uri(); fails, errs = [], []; ok = lambda c, m: c or fails.append(m)
    with sync_playwright() as p:
        br = p.chromium.launch()
        def ctx(w, h, ins, loc='ko-KR', app=True):
            c = br.new_context(locale=loc, viewport={'width': w, 'height': h}, is_mobile=True, has_touch=True, service_workers='block')
            if real: real(c)
            else: c.route('**/fonts.g*/**', lambda r: r.abort())
            if app: c.add_init_script(APP)
            g = c.new_page(); g.on('pageerror', lambda e: errs.append(str(e)[:160])); d = c.new_cdp_session(g); d.send('Emulation.setSafeAreaInsetsOverride', {'insets': dict(zip(('top', 'right', 'bottom', 'left'), ins))}); g.goto(game); g.wait_for_timeout(500); return c, g, d
        def ready(g): g.evaluate(LV); g.evaluate(TR); g.evaluate("()=>{__user('p');G.queue.length=0;show(null)}"); g.wait_for_timeout(80)
        def look(g, js): g.evaluate("()=>{__user('p');G.queue.length=0;show(null);" + js + '}'); g.wait_for_timeout(110); return g.evaluate(INK)
        for loc in ('ko-KR', 'en-US'):
            for n, w, h, up, dn in PHONES:
                t = f'{loc[:2]} {n}'; c, g, d = ctx(w, h - up, (up, 0, dn, 0), loc)  # iOS가 처음 주는 화면은 상태 표시줄만큼 짧다
                tall = g.evaluate(TALL, h); ok(abs(tall - h) < 1, f'{t}: 페이지 길이 {tall} (화면 {h}) → 맨 아래 {h - tall:.0f}점이 빔'); ok(g.evaluate(TALL, h - up) <= h - up + .5, f'{t}: 화면이 더 없는데(상태 표시줄이 불투명) 페이지가 길어짐')
                g.set_viewport_size({'width': w, 'height': h}); g.wait_for_timeout(120); r = g.evaluate("()=>[...['#game','#overlay'].map(s=>document.querySelector(s).getBoundingClientRect().bottom),document.querySelector('#game').height/DPR,document.documentElement.getBoundingClientRect().height]"); ok(all(abs(v - h) < 1.5 for v in r), f'{t}: 화면을 다 받았는데 게임은 {r}까지 (화면 {h})')
                ready(g); r = g.evaluate(INK); safe = up + min(BLUR, up); ok(r['top'] >= safe - ROOM, f"{t} 싸움 화면: 「{r['who']}」가 흐린 띠 안 ({r['top']} < {safe})")
                r = g.evaluate(TOAST); ok(r >= safe - .5, f'{t}: 과업 알림이 흐린 띠 안 ({r} < {safe})')
                if loc == 'ko-KR': g.screenshot(path=str(out / f'{n}_싸움.png'))
                for k, js in WINS.items():
                    r = look(g, js); ok(r['top'] >= safe - ROOM, f"{t} {k}: 「{r['who']}」가 흐린 띠 안 ({r['top']} < {safe})")
                    if k not in LONG: ok(r['full'] <= 1.004 + (0 if real else .08), f"{t} {k}: 화면 {r['full']:.3f}장"); ok(r['go'] <= h - dn + 1.5, f"{t} {k}: 단추가 아래 막대 자리로 들어감 ({r['go']} > {h - dn})")
                    if loc == 'ko-KR' and n in ('16 Pro', 'SE') and k in ('시작', '선술집', '유물상', '레벨업', '멈춤', '막 이야기'): g.screenshot(path=str(out / f'{n}_{k}.png'))
                # 눕히면 상태 표시줄도 흐린 띠도 없다
                side = up if up > 20 else 0; g.set_viewport_size({'width': h, 'height': w}); d.send('Emulation.setSafeAreaInsetsOverride', {'insets': {'top': 0, 'right': side, 'bottom': 21, 'left': side}}); g.wait_for_timeout(80); r = look(g, 'openPause()'); ok(r['pad'] <= 10 and abs(g.evaluate('()=>document.documentElement.getBoundingClientRect().height') - w) < 1, f"{t} 눕힘: 위를 {r['pad']}점 비움"); c.close()
        # 홈 화면 앱이 아니면(사파리, 안드로이드) 안전 여백만큼만 비우고, 페이지도 화면 높이 그대로다
        for n, w, h, up in (('사파리', 390, 664, 0), ('안드로이드 앱', 412, 915, 32)):
            c, g, d = ctx(w, h, (up, 0, 0, 0), app=False); ready(g); r = look(g, 'openPause()'); ok(r['pad'] == max(10, up), f"{n}: 위를 {r['pad']}점 비움 (기준 {max(10, up)})"); ok(abs(g.evaluate('()=>document.documentElement.getBoundingClientRect().height') - h) < 1, f'{n}: 페이지 길이가 바뀜'); c.close()
        br.close()
    fails += ['오류 ' + e for e in dict.fromkeys(errs)]
    if fails: print(f'FAIL ios_app ({len(fails)})\n  ' + '\n  '.join(fails[:60])); sys.exit(1)
    print(f'PASS ios_app (아이폰 {len(PHONES)}가지 × 두 언어 × 창 {len(WINS)}가지와 싸움 화면)')
if __name__ == '__main__': main()
