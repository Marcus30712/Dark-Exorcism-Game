#!/usr/bin/env python3
"""v0.82 창이 떠 있을 때의 글쇠(PC): Tab으로 단추를 옮겨 다니고, 빈칸 · Enter로 누르고, 화살표로 소리 막대와 긴 글을 움직인다. 싸우는 중의 글쇠는 그대로다.
  python3 tests/browser/win_keys.py [그림 폴더] [게임.html]
  xvfb-run -a python3.12 tests/browser/win_keys.py [그림 폴더] [게임.html] wk     사파리와 같은 엔진(진짜 글쇠를 누르는 xdotool이 있어야 한다)"""
import sys, pathlib
A = [a for a in sys.argv[1:] if a != 'wk']; WKM = 'wk' in sys.argv
OUT = pathlib.Path(A[0]) if A else None; GAME = pathlib.Path(A[1]) if len(A) > 1 else pathlib.Path(__file__).resolve().parents[2] / 'index.html'
if OUT: OUT.mkdir(parents=True, exist_ok=True)
fails = []
def ok(c, m):
    if not c: fails.append(m)
# do(문장들)은 시키기만 하고, js(식)는 값을 돌려준다
OPEN = "fullOn=()=>true;damagePlayer=()=>{};meta.set.story=false;meta.coins=5000;meta.curseMax=10;for(const k in CHARS)if(!meta.unl.includes('char:'+k))meta.unl.push('char:'+k);saveMeta();renderTitle();show('title')"
HOME = "renderTitle();show('title')"; RUN = "newGame('professor',null,0,'normal','normal',7);G.queue.length=0;show(null);G.coins=999"
AT = "(()=>{const a=document.activeElement;return !a||a===document.body||a.id==='overlay'?'':a.id||a.textContent.trim().slice(0,16)})()"
TOP = "document.querySelector('#overlay').scrollTop"; CODE = "document.querySelector('#saveCodeText')"
def check(do, js, key, wait, tag, more=None):
    do(OPEN); wait(500)
    # 시작 화면: 단추 사이를 옮겨 다닌다
    L = []
    for _ in range(4): key('Tab'); L.append(js(AT))
    ok(len(set(L)) == 4 and '' not in L and L[3] == 'setBtn', f'{tag} 시작 화면의 Tab {L}'); do("document.querySelector('#setBtn').focus()"); key('Enter'); wait(400); ok(js('modal') == 'settings', f'{tag} 「설정」을 Enter로: {js("modal")}')
    # 설정: 소리 막대는 화살표, 스위치와 단추는 빈칸, 글 칸은 둘 다
    do("if(modal!=='settings')openSettings('title')"); wait(300)
    for _ in range(12):
        key('Tab')
        if js(AT) == 'setVol': break
    ok(js(AT) == 'setVol', f'{tag} 소리 막대까지 Tab으로 가지 못함: {js(AT)}'); do("document.querySelector('#setVol').focus()"); v = float(js('meta.set.vol')); key('ArrowLeft'); key('ArrowLeft'); ok(float(js('meta.set.vol')) < v, f'{tag} 소리 막대의 화살표 {v} → {js("meta.set.vol")}')
    a = js('String(meta.set.story)'); do("document.querySelector('#setStory').focus()"); key('Space'); ok(js('String(meta.set.story)') != a, f'{tag} 스위치의 빈칸: 그대로 {a}'); do("meta.set.story=false;saveMeta()")
    do(f"document.querySelector('#tab-save').click();document.querySelector('details.savecode').open=true;{CODE}.value='AB';{CODE}.focus();{CODE}.setSelectionRange(2,2)"); key('ArrowLeft'); ok(int(float(js(CODE + '.selectionStart'))) == 1, f'{tag} 글 칸에서 화살표로 자리를 옮기지 못함')
    do(f"{CODE}.setSelectionRange(1,1)"); key('Space'); ok(js(CODE + '.value') == 'A B', f'{tag} 글 칸의 빈칸: 「{js(CODE + ".value")}」')
    do("document.querySelector('#tab-base').click();document.querySelector('#tab-base').focus()"); do("document.querySelector('#setBack').focus()"); key('Space'); wait(400); ok(js('modal') == 'title', f'{tag} 「돌아가기」를 빈칸으로: {js("modal")}')
    # 안내서: 아무것도 누르지 않아도 글이 내려가고, 갈래를 고르면 초점이 그 자리에 남는다
    for k in ('ArrowDown', 'PageDown', 'Space'):
        do("openHelp('title');document.querySelector('#overlay').scrollTop=0"); wait(300); key(k); wait(500); ok(float(js(TOP)) > 20, f'{tag} 안내서의 {k}: 내려간 만큼 {js(TOP)}'); ok(js("getComputedStyle(document.querySelector('#overlay')).outlineStyle") == 'none', f'{tag} 글을 굴리자 화면 둘레에 초점 테가 생김'); do(HOME); wait(300)
    do("openHelp('title')"); wait(300); key('Tab'); key('Tab'); key('Tab'); t = js(AT); key('Enter'); wait(200); ok(t and js(AT) == t, f'{tag} 안내서의 갈래 「{t}」를 고른 뒤의 초점 「{js(AT)}」'); do(HOME); wait(400)
    # 퇴마사를 고른 뒤에도 그 자리에서 이어 간다
    do("document.querySelector('#ch-hunter').focus()"); key('Tab'); t = js(AT); key('Enter'); wait(200); ok(t.startswith('ch-') and t != 'ch-hunter' and js(AT) == t, f'{tag} 퇴마사 「{t}」를 고른 뒤의 초점 「{js(AT)}」')
    # 싸우는 중: Tab은 상태창을 여닫고, 멈춤 창에서는 단추를 옮겨 다닌다
    do(RUN); wait(300); key('Tab'); wait(500); ok(js('modal') == 'status', f'{tag} 싸우는 중의 Tab: {js("modal")}'); key('Tab'); wait(400); ok(js('modal===null') in (True, 'true'), f'{tag} 상태창의 Tab: {js("modal")}')
    do('G.queue.length=0;show(null)'); key('p'); wait(500); key('Tab'); a = js(AT); key('Tab'); b = js(AT); ok(js('modal') == 'pause' and a and b and a != b, f'{tag} 멈춤 창의 Tab: {js("modal")} 「{a}」 → 「{b}」')
    # 선술집: Tab으로 옮겨 간 단추는 빈칸으로 산다. 사고 나서도 초점이 남는다
    do("show(null);G.coins=999;openTavern()"); wait(500)
    for _ in range(8):
        key('Tab')
        if js(AT).startswith('tav-'): break
    c = float(js('G.coins')); t = js(AT); key('Space'); wait(200); ok(t.startswith('tav-') and float(js('G.coins')) < c, f'{tag} 선술집에서 빈칸으로 사기 「{t}」: {c} → {js("G.coins")}'); ok(js(AT), f'{tag} 사고 난 뒤 초점을 잃음')
    # 창을 옮겨 간 뒤의 첫 Tab은 언제나 새 창의 단추다. (브라우저에 맡기면 크롬은 앞 창에서 누른 단추의 자리부터 세어 주소 칸으로 나갔다. 거기서 Enter를 누르면 새로 고쳐져 판을 잃는다)
    IN = "(()=>{const a=document.activeElement,w=document.getElementById(modal);return !!a&&a!==document.body&&!!w&&w.contains(a)})()"
    for n, o, b, want in (('설정 → 시작 화면', "openSettings('title')", '#setBack', 'title'), ('안내서 → 시작 화면', "openHelp('title')", '#helpBack', 'title'), ('출정 준비 → 시작 화면', 'openPrep()', '#prepBack', 'title'), ('시작 화면 → 설정', '0', '#setBtn', 'settings'),
                          ('기록관 → 클럽', "openHub();openArch('hub')", '#archBack', 'hub'), ('설정 → 멈춤', RUN + ";openPause();openSettings('pause')", '#setBack', 'pause'), ('안내서 → 멈춤', RUN + ";openPause();openHelp('pause')", '#helpBack', 'pause'), ('선술집 → 갈림길', RUN + ';openTavern()', '#tavGo', 'pick')):
        do(HOME); do(o); wait(500); do(f"document.querySelector('{b}').focus()"); key('Enter'); wait(700); m = js('modal'); key('Tab'); ok(m == want and js(IN) in (True, 'true'), f'{tag} {n} ({m}): 첫 Tab이 창의 단추로 가지 않음 「{js(AT)}」')
    # 판이 있는 동안에는 Tab이 창 밖으로 나가지 않는다
    do("G&&!G.over||(" + RUN.replace(';', ',') + ");G.queue.length=0;show(null);openPause()"); wait(500); out = 0
    for _ in range(12):
        key('Tab'); out += js(IN) not in (True, 'true')
    ok(not out, f'{tag} 멈춤 창에서 Tab을 열두 번 누르는 동안 {out}번 창 밖으로 나감')
    # 더 살 수 없게 되면 이어 누른 빈칸이 다른 것을 사지 않는다
    do("show(null);openTavern();G.tavStock=['gukbap','makgeolli','bujeok','mul','bottari'];G.coins=42;renderTavern()"); wait(500)
    for _ in range(9):
        key('Tab')
        if js(AT) == 'tav-gukbap': break
    for _ in range(5): key('Space')
    ok(js("JSON.stringify(Object.keys(G.tavBuy||{}).filter(k=>G.tavBuy[k]))") == '["gukbap"]' and js('modal') == 'tavern', f'{tag} 스튜를 이어 누르다 다른 것을 삼 {js("JSON.stringify(G.tavBuy)")} · 창 {js("modal")} · 남은 실링 {js("G.coins")}')
    do("G.over=true;meta.ps={};meta.coins=5000;saveMeta();shopTab='p';psSel='professor';renderShop();show('shop')"); wait(500)
    for _ in range(22):
        key('Tab')
        if js("(document.activeElement.id||'')+(document.activeElement.className||'')").find('psb-a') >= 0: break
    at0 = js(AT)
    for _ in range(6): key('Space')
    ok(js("Object.values((meta.ps||{}).professor||{}).filter(Boolean).length") in (1, '1'), f'{tag} 개인 수련을 끝까지 올린 뒤 이어 누르다 다른 수련을 삼 「{at0}」 {js("JSON.stringify(meta.ps)")}')
    do("meta.hub.mak=1;meta.hub.ks=null;meta.hub.aff={};saveMeta();openHub()"); wait(500)
    for _ in range(14):
        key('Tab')
        if js(AT).startswith('npc-gift'): break
    for _ in range(2): key('Space')
    ok(js('meta.hub.mak') in (0, '0') and js('!!meta.hub.ks') in (True, 'true'), f'{tag} 마지막 브랜디를 건네고 이어 누르다 방금 받은 기념품을 벗음: 브랜디 {js("meta.hub.mak")} · 기념품 {js("meta.hub.ks")}')
    # 쓰러진 뒤 결과 창이 뜨기 전에 Tab을 눌러도 초점이 게임 밖으로 나가지 않는다
    do(HOME); do(RUN); wait(300); do("document.querySelector('#hudbtns button')&&document.activeElement.blur();endGame(false)"); key('Tab'); f = js('document.hasFocus()'); wait(1800); key('Tab'); ok(f in (True, 'true') and js('modal') == 'over' and js(IN) in (True, 'true'), f'{tag} 쓰러지는 순간의 Tab: 게임에 초점 {f} · 창 {js("modal")} 「{js(AT)}」')
    if more: more()
if WKM:
    import os, subprocess, time; os.environ.setdefault('WEBKIT_DISABLE_DMABUF_RENDERER', '1')  # 그래픽 카드가 없는 컴퓨터의 진짜 창에서 멈추지 않게
    sys.path.insert(0, str(pathlib.Path(__file__).parent)); import wk; from gi.repository import Gtk, WebKit2 as W
    v = W.WebView.new_with_context(W.WebContext.new_ephemeral()); w = Gtk.Window(); w.set_default_size(1280, 720); w.add(v); w.show_all(); L = []
    v.connect('load-changed', lambda a, e: e == W.LoadEvent.FINISHED and L.append(1)); v.load_uri(wk.page(GAME))
    def wait(ms):
        t = time.monotonic() + ms / 1000
        while time.monotonic() < t: Gtk.main_iteration_do(False) or time.sleep(.002)
    while not L: wait(20)
    wait(900); v.grab_focus(); w.present(); wait(300)
    def js(s, get='return '):
        R = []
        def done(o, r):
            try: R.append(o.evaluate_javascript_finish(r).to_string())
            except Exception as e: R.append('ERR ' + str(e))
        v.evaluate_javascript('(()=>{' + get + s + '})()', -1, None, None, None, done)
        while not R: wait(5)
        return R[0]
    N = {'ArrowLeft': 'Left', 'ArrowDown': 'Down', 'PageDown': 'Next', 'Space': 'space', 'Enter': 'Return'}
    def key(k): subprocess.run(['xdotool', 'key', N.get(k, k)], check=True); wait(160)
    do = lambda s: js(s, ''); do("window.__e=[];addEventListener('error',e=>__e.push(e.message))"); check(do, js, key, wait, '사파리 엔진'); e = js('__e.join()'); ok(not e, '오류 ' + e)
else:
    from playwright.sync_api import sync_playwright
    with sync_playwright() as p:
        br = p.chromium.launch(); errs = []
        for loc, wd, ht in (('ko-KR', 1280, 720), ('en-US', 1024, 600)):
            c = br.new_context(locale=loc, viewport={'width': wd, 'height': ht}, service_workers='block'); c.route('**/fonts.g*/**', lambda r: r.abort()); g = c.new_page(); g.on('pageerror', lambda e: errs.append(str(e))); g.goto(GAME.resolve().as_uri()); g.wait_for_timeout(800)
            js = lambda s: g.evaluate('()=>(' + s + ')'); do = lambda s: g.evaluate('()=>{' + s + '}'); key = lambda k: (g.keyboard.press(k), g.wait_for_timeout(60)); wait = g.wait_for_timeout
            def more():
                # 마우스로 누른 단추(섞기)를 빈칸이 또 누르지 않는다
                do(RUN + ";G.rr=9;G.queue.push('lvl')"); wait(1400); ok(js('modal') == 'levelup', f'{loc} 레벨업 창 {js("modal")}'); g.click('#rrBtn'); wait(700); n = js('G.rr'); do("document.querySelector('#rrBtn').focus()"); key('Space'); ok(js('G.rr') == n and n < 9, f'{loc} 마우스로 누른 「섞기」를 빈칸이 또 누름 {n} → {js("G.rr")}')
                key('Tab'); do("document.querySelector('#rrBtn').focus()"); key('Space'); wait(200); ok(js('G.rr') == n - 1 and js(AT) == 'rrBtn', f'{loc} Tab으로 간 「섞기」를 빈칸으로 {n} → {js("G.rr")} · 초점 「{js(AT)}」')
                # Enter를 누르고 있어도 「출정 포기」가 두 번 눌리지 않는다
                do(RUN + ';openPause()'); wait(500); key('Tab'); do("document.querySelector('#quitBtn').focus()")
                for _ in range(10): g.keyboard.down('Enter'); wait(40)
                ok(js('modal') == 'pause' and js('!G.over'), f'{loc} Enter를 누르고 있었더니 판이 끝남: {js("modal")}'); g.keyboard.up('Enter'); key('Enter'); wait(1600); ok(js('modal') == 'over', f'{loc} 떼었다 다시 누른 Enter로 출정 포기: {js("modal")}')
                # 걷다가 창이 뜨면: 누르고 있던 글쇠가 창을 움직이지 않고, 떼었다 누르면 움직인다
                do(RUN); g.keyboard.down('ArrowDown'); wait(200); y = js('G.P.y'); wait(300); ok(js('G.P.y') > y, f'{loc} 싸우는 중의 화살표로 걷기'); do("G.queue.length=0;openHelp('pause');document.querySelector('#overlay').scrollTop=0"); wait(200)
                for _ in range(12): g.keyboard.down('ArrowDown'); wait(30)
                wait(300); ok(js(TOP) == 0, f'{loc} 창이 뜨기 전부터 누르던 화살표가 창을 내림 {js(TOP)}'); g.keyboard.up('ArrowDown'); key('ArrowDown'); wait(400); ok(js(TOP) > 20, f'{loc} 떼었다 다시 누른 화살표 {js(TOP)}')
            check(do, js, key, wait, loc, more)
            # 초점을 받은 단추에 테가 보인다
            for n, o in (('title', HOME), ('prep', 'openPrep()'), ('settings', "openSettings('title')"), ('hub', 'openHub()'), ('levelup', RUN + ";G.queue.push('lvl')"), ('tavern', RUN + ';openTavern()'), ('pause', RUN + ';openPause()')):
                do(HOME); do(o); wait(1300); key('Tab'); key('Tab'); w = g.evaluate("()=>{const a=document.activeElement,s=getComputedStyle(a);return [a.id||a.textContent.trim().slice(0,12),s.outlineStyle,parseFloat(s.outlineWidth)]}")
                ok(w[1] != 'none' and w[2] >= 2, f'{loc} {n} 창의 초점 테 {w}')
                if OUT: g.screenshot(path=str(OUT / f'keys_{n}_{loc[:2]}.png'))
            c.close()
        # 휴대폰: 글쇠를 쓰지 않으면 초점은 아무 데도 가지 않는다
        c = br.new_context(locale='ko-KR', viewport={'width': 390, 'height': 844}, is_mobile=True, has_touch=True, service_workers='block'); c.route('**/fonts.g*/**', lambda r: r.abort()); g = c.new_page(); g.goto(GAME.resolve().as_uri()); g.wait_for_timeout(800)
        g.tap('#helpBtn'); g.wait_for_timeout(400); ok(g.evaluate("()=>modal==='help'&&document.activeElement===document.body&&!document.querySelector('#overlay').hasAttribute('tabindex')"), '휴대폰에서 창을 열기만 했는데 초점이 옮겨 감'); c.close(); br.close()
        fails += ['오류 ' + e for e in dict.fromkeys(errs)]
print(('FAIL' if fails else 'PASS') + ' win_keys' + (' (사파리 엔진)' if WKM else '')); print('\n'.join(dict.fromkeys(fails))); sys.exit(bool(fails))
