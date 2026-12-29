"""v0.81 출정 중에 진짜로 「뒤로 가기」를 한다: 판이 멈추고 나갈지 물어야 하고, 출정이 없으면 묻지 않고 한 번에 나가야 한다.
사용: python3 tests/browser/back_guard.py <그림 폴더> [게임.html]                    크롬
      xvfb-run -a python3.12 tests/browser/back_guard.py <그림 폴더> wk [게임.html]  아이폰 사파리와 같은 엔진(까는 법은 wk.py)
규칙을 하나하나 보는 것(물음 창이 막힌 곳, 안드로이드 앱, 아이폰 홈 화면 앱)은 단위 시험 back_guard."""
import functools, http.server, pathlib, shutil, sys, tempfile, threading, time
root = pathlib.Path(__file__).resolve().parents[2]; out = pathlib.Path(sys.argv[1]); out.mkdir(parents=True, exist_ok=True); wk = 'wk' in sys.argv; bad = []; ok = lambda c, m: c or bad.append(m)
game = next((a for a in sys.argv[2:] if a.endswith('.html')), root / 'index.html'); www = pathlib.Path(tempfile.mkdtemp()); shutil.copy(game, www / 'index.html'); (www / 'before.html').write_text('<!doctype html><meta charset="utf-8"><title>앞 화면</title><p>게임을 열기 전에 보던 화면')
class H(http.server.SimpleHTTPRequestHandler):
    def log_message(s, *a): pass
srv = http.server.ThreadingHTTPServer(('127.0.0.1', 0), functools.partial(H, directory=str(www))); threading.Thread(target=srv.serve_forever, daemon=True).start(); U = f'http://127.0.0.1:{srv.server_port}/'
ST = "()=>typeof G==='undefined'?null:{m:modal,g:!!G&&!G.over,t:G?Math.round(G.time*10):-1,len:history.length}"
def story(g, tag):
    """g.js 계산 · g.tap 누르기 · g.back 뒤로 · g.go 주소 열기 · g.title 지금 화면의 이름 · g.asks 물은 글들 · g.yes 「확인」을 누를까"""
    def start():
        g.go(U + 'before.html'); g.go(U + 'index.html'); g.wait(900); g.js("()=>{meta.set.story=false;meta.set.perf='low';saveMeta()}"); g.tap('#startBtn'); g.wait(600); g.tap('#goBtn'); g.wait(1200)
    start(); s = g.js(ST); ok(s and s['g'] and s['m'] is None, f'{tag} 단추를 눌러 출정함 {s}')
    # 1. 뒤로 → 멈추고 물음. 「취소」면 그 출정 그대로
    g.yes = False; g.back(); g.wait(900); s = g.js(ST) if '앞 화면' not in g.title() else None
    ok(s, f'{tag} 뒤로 가자 묻지 않고 게임이 닫힘')
    if s:
        ok(len(g.asks) == 1 and '나갈까요?' in g.asks[0], f'{tag} 물음 {g.asks}'); ok(s['g'] and s['m'] == 'pause', f'{tag} 멈춘 채 출정이 남아 있음 {s}'); t = s['t']; g.wait(500); ok(g.js(ST)['t'] == t, f'{tag} 멈춰 있음'); g.shot(out / f"{'wk' if wk else 'cr'}_pause.png")
        # 1-1. 아무것도 누르지 않고 또 뒤로(멈춤 창을 닫으려고 누르는 사람), 그리고 연달아 두 번(사람 손은 빨라야 0.1초 사이다. 그보다 빠르면 사파리 엔진이 같은 자리로 두 번 가며 새로 연다)
        g.back(); g.wait(900); ok('앞 화면' not in g.title() and len(g.asks) == 2, f'{tag} 「취소」 뒤 곧바로 또 뒤로 가도 물음 {len(g.asks)} {g.title()}')
        for gap in (120, 400):
            if '앞 화면' in g.title(): break
            g.tap('#resumeBtn'); g.wait(700); g.asks.clear(); g.back(); g.wait(gap); g.back(); g.wait(1500); ok('앞 화면' not in g.title() and g.asks and g.js(ST)['g'], f'{tag} {gap}ms 사이로 두 번 뒤로 가도 남아 있음 {len(g.asks)} {g.title()}')
        if '앞 화면' in g.title(): return
        g.asks[:] = [''] * 1; t = g.js(ST)['t']
        # 2. 「계속」으로 이어서 하다가 또 뒤로 → 「확인」이면 앞 화면으로
        g.tap('#resumeBtn'); g.wait(900); s = g.js(ST); ok(s['g'] and s['m'] is None and s['t'] > t, f'{tag} 이어서 함 {s}'); g.yes = True; g.back(); g.wait(1200); ok(len(g.asks) == 2 and '앞 화면' in g.title(), f'{tag} 「확인」을 누르면 나감 {len(g.asks)} {g.title()}')
        # 3. 출정하다가 새로 고치면 문턱이 겹쳐 쌓이지 않고, 새 출정에서도 묻는다
        start(); n = g.js(ST)['len']; g.reload(); g.wait(900); g.js("()=>{meta.set.story=false}"); g.tap('#startBtn'); g.wait(600); g.tap('#goBtn'); g.wait(900); ok(g.js(ST)['len'] == n, f"{tag} 새로 고쳐도 방문 기록이 늘지 않음 {n} → {g.js(ST)['len']}"); g.asks.clear(); g.yes = False; g.back(); g.wait(900); ok(len(g.asks) == 1 and g.js(ST)['g'], f'{tag} 새로 고친 뒤의 출정에서도 물음 {g.asks}')
        # 4. 출정을 마치면 묻지 않고 한 번에 나간다
        g.wait(400); g.tap('#quitBtn'); g.wait(700); g.tap('#quitBtn'); g.wait(1600); ok(g.js(ST)['m'] == 'over', f'{tag} 출정을 마침 {g.js(ST)}'); g.asks.clear(); g.tap('#homeBtn'); g.wait(600); g.back(); g.wait(1200); ok(not g.asks and '앞 화면' in g.title(), f'{tag} 출정이 없으면 한 번에 나감 {g.asks} {g.title()}')
if wk:
    sys.path.insert(0, str(pathlib.Path(__file__).parent)); from wk import WK
    class T(WK):
        def __init__(s): s.asks = []; s.yes = False; super().__init__(U + 'before.html', 402, 874); s.v.connect('script-dialog', s.ask)
        def ask(s, v, d): s.asks.append(d.get_message()); time.sleep(.3); d.confirm_set_confirmed(s.yes); return True
        def go(s, u): s.v.load_uri(u); s.wait(1500)
        def tap(s, q): s.js("q=>document.querySelector(q).click()", q)
        def back(s): s.v.go_back()
        def title(s): return s.v.get_title() or ''
        def reload(s): s.v.reload(); s.wait(1500)
    g = T(); story(g, '사파리 엔진'); g.close()
else:
    from playwright.sync_api import sync_playwright
    class P:
        def __init__(s, c, errs): s.asks = []; s.yes = False; s.p = c.new_page(); s.p.on('pageerror', lambda e: errs.append(str(e))); s.p.on('dialog', s.ask)
        def ask(s, d): s.asks.append(d.message); time.sleep(.3); d.accept() if s.yes else d.dismiss()
        def js(s, f, a=None): return s.p.evaluate(f, a)
        def wait(s, ms): s.p.wait_for_timeout(ms)
        def go(s, u): s.p.goto(u)
        def tap(s, q): s.p.tap(q)
        def back(s): s.p.go_back(wait_until='commit')
        def title(s): return s.p.title()
        def reload(s): s.p.reload()
        def shot(s, f): s.p.screenshot(path=str(f))
    with sync_playwright() as p:
        b = p.chromium.launch(); errs = []; c = b.new_context(locale='ko-KR', viewport={'width': 402, 'height': 874}, is_mobile=True, has_touch=True, service_workers='block'); c.route('**/fonts.g*/**', lambda r: r.abort()); story(P(c, errs), '크롬'); ok(not errs, f'크롬 오류 {errs[:3]}'); b.close()
srv.shutdown(); print('FAIL back_guard\n  ' + '\n  '.join(bad) if bad else 'PASS back_guard' + (' · 사파리 엔진' if wk else '')); sys.exit(bool(bad))
