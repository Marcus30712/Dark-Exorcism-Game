"""v0.81 게임을 탭 두 개에 열어 두고 번갈아 쓴다: 어느 탭에서 저장해도 다른 탭의 진행이 지워지지 않아야 한다.
사용: python3 tests/browser/two_tabs.py [게임.html]                    크롬
      xvfb-run -a python3.12 tests/browser/two_tabs.py wk [게임.html]  아이폰 사파리와 같은 엔진(까는 법은 wk.py)
저장은 주소마다 한 칸이라 작은 서버로 연다. 규칙을 하나하나 보는 것은 단위 시험 two_tabs."""
import functools, http.server, pathlib, shutil, sys, tempfile, threading
root = pathlib.Path(__file__).resolve().parents[2]; wk = 'wk' in sys.argv; bad = []; ok = lambda c, m: c or bad.append(m)
for a in sys.argv[1:]:
    if a.endswith('.html'): root = pathlib.Path(tempfile.mkdtemp()); shutil.copy(a, root / 'index.html')   # 다른 판을 같은 시험으로
class H(http.server.SimpleHTTPRequestHandler):
    def log_message(s, *a): pass
srv = http.server.ThreadingHTTPServer(('127.0.0.1', 0), functools.partial(H, directory=str(root))); threading.Thread(target=srv.serve_forever, daemon=True).start(); U = f'http://127.0.0.1:{srv.server_port}/index.html'
RUN = """n=>{meta.set.story=false;newGame('professor',[],0,'normal','normal');G.queue.length=0;show(null);G.coins=n;G.rs.kills=G.kills=900;G.stage=2;for(let i=0;i<120;i++){update(1/60);if(modal){G.queue.length=0;show(null)}}endGame(false);return meta.coins}"""
SAVED = "()=>{const s=JSON.parse(localStorage.getItem(SAVE_KEY));return {c:s.coins,r:s.arch.runs.length,k:s.stats.kills||0,st:s.set.story,n:s.set.nums}}"
def story(old, new, tap, back, tag):
    """old = 열어 둔 채 잊은 탭, new = 새로 연 탭, tap(탭, 단추) 누르기, back(탭) 그 탭으로 돌아오기"""
    # 1. 새 탭에서 한 판 → 옛 탭의 시작 화면에도 새 실링, 옛 탭에서 설정을 바꿔도 그대로
    c1 = new.js(RUN, 1234); ok(c1 > 1200, f'{tag} 새 탭의 한 판 {c1}'); s = new.js(SAVED); back(old); old.wait(300)
    t = old.js("()=>document.querySelector('#titleCoins').textContent"); ok(str(c1) in t, f'{tag} 옛 탭의 시작 화면이 새 실링을 보임: {t} (저장 {c1})')
    tap(old, '#setBtn'); old.wait(500); st = old.js("()=>meta.set.story"); tap(old, '#setStory'); old.wait(200); q = old.js(SAVED)
    ok(q['c'] == c1 and q['r'] == s['r'], f"{tag} 옛 탭에서 설정 하나를 바꾼 뒤 저장된 실링 {q['c']} · 일지 {q['r']} (기대 {c1} · {s['r']})"); ok(q['st'] == (not st), f'{tag} 바꾼 설정도 적힘 {q}')
    back(new); new.wait(300); ok(new.js("()=>meta.set.story") == (not st), f'{tag} 새 탭도 바뀐 설정을 앎'); tap(old, '#setBack'); old.wait(500)
    # 2. 옛 탭에 판을 멈춰 두고 새 탭에서 또 한 판 → 멈춰 둔 판을 끝내도 둘 다 남음
    old.js("()=>{meta.set.story=false;newGame('hunter',[],0,'normal','normal');G.queue.length=0;show(null);G.coins=300;G.rs.kills=G.kills=200;for(let i=0;i<900;i++){update(1/60);if(modal){G.queue.length=0;show(null)}}openPause()}")
    new.js("()=>{G=null;show('title')}"); c2 = new.js(RUN, 777); s2 = new.js(SAVED); back(old); old.wait(600); tap(old, '#quitBtn'); old.wait(700); tap(old, '#quitBtn'); old.wait(1200); q = old.js(SAVED)
    ok(old.js("()=>G&&G.over&&modal") == 'over', f'{tag} 멈춰 둔 판이 끝남'); ok(q['c'] >= c2 + 300 and q['r'] == s2['r'] + 1 and q['k'] >= s2['k'] + 200, f"{tag} 두 판이 모두 남음: 실링 {q['c']}(새 탭까지 {c2}) · 일지 {q['r']}(새 탭까지 {s2['r']}) · 처치 {q['k']}(새 탭까지 {s2['k']})")
    # 3. 새 탭에서 저장 코드를 불러오면 옛 탭도 그 진행으로
    old.js("()=>{G=null;renderTitle();show('title')}"); new.js("()=>{G=null;const s=JSON.parse(JSON.stringify(meta));s.coins=4242;const m=meta;meta=s;const c=saveCode();meta=m;return saveImport(c)}"); new.reload(); back(old); old.wait(400)
    ok('4242' in old.js("()=>document.querySelector('#titleCoins').textContent"), f'{tag} 옛 탭도 불러온 진행으로'); tap(old, '#setBtn'); old.wait(500); tap(old, '#setNums'); old.wait(200); ok(old.js(SAVED)['c'] == 4242, f'{tag} 그 뒤에 저장해도 그대로 {old.js(SAVED)}')
if wk:
    sys.path.insert(0, str(pathlib.Path(__file__).parent)); from wk import WK
    class T(WK):
        def reload(s): s.v.reload(); s.wait(2500)
    o = T(U, 402, 874); n = T(U, 402, 874, by=o)
    story(o, n, lambda g, q: g.js("q=>document.querySelector(q).click()", q), lambda g: g.wait(200), '사파리 엔진'); o.close(); n.close()
else:
    from playwright.sync_api import sync_playwright
    class P:
        def __init__(s, c, errs): s.p = c.new_page(); s.p.on('pageerror', lambda e: errs.append(str(e))); s.p.goto(U); s.wait(900); s.cdp = c.new_cdp_session(s.p)
        def js(s, f, a=None): return s.p.evaluate(f, a)
        def wait(s, ms): s.p.wait_for_timeout(ms)
        def reload(s): s.p.reload(); s.wait(1200)
        def life(s, st): s.cdp.send('Page.setWebLifecycleState', {'state': st})
    with sync_playwright() as p:
        b = p.chromium.launch()
        for tag, deaf, ice in (('나란히 켜 둔 탭', False, False), ('얼어 있던 탭(휴대폰)', False, True), ('알림을 놓친 탭', True, False)):
            c = b.new_context(locale='ko-KR', viewport={'width': 402, 'height': 874}, is_mobile=True, has_touch=True, service_workers='block'); errs = []; c.route('**/fonts.g*/**', lambda r: r.abort())
            if deaf: c.add_init_script("addEventListener('storage',e=>e.stopImmediatePropagation(),true)")   # 다른 탭이 저장했다는 알림이 오지 않는 브라우저
            o, n = P(c, errs), P(c, errs)
            def back(g):
                if deaf: g.js("()=>{document.dispatchEvent(new Event('visibilitychange'))}")
                g.p.bring_to_front()
            if ice:                                                                     # 새 탭을 쓰는 동안 옛 탭을 얼려 둔다
                run0 = n.js; n.js = lambda f, a=None: (o.life('frozen'), run0(f, a), o.life('active'))[1] if f == RUN else run0(f, a)
            story(o, n, lambda g, q: g.p.tap(f'label:has({q})' if q in ('#setStory', '#setNums') and g.p.locator(f'label:has({q})').count() else q), back, tag); ok(not errs, f'{tag} 오류 {errs[:3]}'); c.close()
        b.close()
srv.shutdown(); print('FAIL two_tabs\n  ' + '\n  '.join(bad) if bad else 'PASS two_tabs' + (' · 사파리 엔진' if wk else '')); sys.exit(bool(bad))
