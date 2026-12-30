#!/usr/bin/env python3
"""v0.59 안내 글이 떠 있을 때 언어를 바꾸기(두 방향): 새 판 알림 · 틀린 코드 · 저장 코드 안내 · 내보내기 안내가 함께 바뀌고, 시작 화면과 설정에 앞 언어가 남지 않는지.
  python3 tests/browser/lang_flip.py      저장소를 작은 웹 서버로 연다(새 판 알림은 http에서만 뜸)"""
import sys, re, pathlib, threading, functools, http.server, socketserver
from playwright.sync_api import sync_playwright
ROOT = pathlib.Path(sys.argv[1]) if len(sys.argv) > 1 else pathlib.Path(__file__).resolve().parents[2]
class Q(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
srv = socketserver.ThreadingTCPServer(('127.0.0.1', 0), functools.partial(Q, directory=str(ROOT))); srv.daemon_threads = True
threading.Thread(target=srv.serve_forever, daemon=True).start(); URL = f'http://127.0.0.1:{srv.server_address[1]}/index.html'
fails, errs = [], []; HAN = re.compile('[가-힣]')
def ok(c, m):
    if not c: fails.append(m)
SEEN = """()=>{const o=[],w=document.createTreeWalker(document.body,4);let n;while(n=w.nextNode()){const e=n.parentElement,t=n.nodeValue.trim();if(!e||!t||e.closest('script,style,.l-ko,.l-en,option,#langSw,#setLang + .seg')||!e.checkVisibility()||/언어 · Language/.test(t))continue;o.push(t)}return o}"""
left = lambda L, b: [t for t in L if (HAN.search(t) if b == 'en' else not HAN.search(t) and re.search('[A-Za-z]{4}', t) and t not in ('DARK EXORCISM', 'Copyright © 2026 Marcus30712. All rights reserved.'))]
with sync_playwright() as p:
    br = p.chromium.launch()
    # v0.82 처음 온 사람이 보기만 하고 나갔다 와도(새로 고침) 처음 본 언어 그대로
    for loc, want in (('en-US', 'en'), ('fr-FR', 'en'), ('ko-KR', 'ko')):
        c = br.new_context(locale=loc, viewport={'width': 390, 'height': 844}, service_workers='block'); c.route('**/fonts.g*/**', lambda r: r.abort()); g = c.new_page(); g.goto(URL); g.wait_for_timeout(700); L = [g.evaluate('()=>LANG')]
        for _ in range(2): g.reload(); g.wait_for_timeout(600); L.append(g.evaluate('()=>LANG'))
        ok(L == [want] * 3, f'{loc}로 처음 온 사람이 다시 열 때마다의 언어 {L} (기대 {want})'); c.close()
    for a, b in (('ko', 'en'), ('en', 'ko')):
        c = br.new_context(locale='ko-KR' if a == 'ko' else 'en-US', viewport={'width': 390, 'height': 844}, is_mobile=True, has_touch=True, permissions=['clipboard-read', 'clipboard-write'], service_workers='block', accept_downloads=True)
        c.route('**/fonts.g*/**', lambda r: r.abort()); c.route('**/version.json*', lambda r: r.fulfill(status=200, content_type='application/json', body='{"ver":"v9.9","note":["새 소식"],"note_en":["News"]}'))
        g = c.new_page(); g.on('pageerror', lambda e: errs.append(str(e))); g.on('dialog', lambda d: d.dismiss()); g.goto(URL); g.wait_for_timeout(900)
        # 시작 화면: 새 판 알림과 틀린 코드를 함께 띄운 채 위쪽 단추로
        g.click('#updLater'); g.click('#codeOpen'); g.fill('#codeIn', 'WRONG'); g.click('#codeGo'); g.wait_for_timeout(100)
        for l in (b, a, b):
            g.click(f'#langSw button[data-l={l}]'); g.wait_for_timeout(150); T = g.evaluate("()=>[$('#updText').textContent,$('#codeMsg').textContent]")
            ok(all(bool(HAN.search(t)) == (l == 'ko') for t in T) and 'v9.9' in T[0], f'{a}에서 시작해 {l}로: 시작 화면의 안내 {T}'); ok(not left(g.evaluate(SEEN), l), f'{a}에서 시작해 {l}로: 시작 화면에 남은 글 {left(g.evaluate(SEEN), l)}')
        ok(g.evaluate("()=>document.querySelector('#updBar').getBoundingClientRect().right<=innerWidth+1"), '새 판 알림이 화면 밖으로')
        g.click(f'#langSw button[data-l={a}]')
        # 설정: 저장 탭에 안내 둘을 띄우고 「기본」의 언어 단추로 바꾼 뒤 저장 탭으로 돌아온다
        g.click('#setBtn'); g.click('#tab-save'); g.evaluate("()=>{document.querySelector('details.savecode').open=true}"); g.click('#saveCodeCopy')
        with g.expect_download(): g.click('#saveFileOut')
        g.wait_for_timeout(200); g.click('#tab-base'); g.click(f'#setLang + .seg button[value={b}]'); g.wait_for_timeout(150); g.click('#tab-save'); g.wait_for_timeout(100)
        T = g.evaluate("()=>[$('#saveCodeN').textContent,$('#saveFileN').textContent]"); ok(all(bool(HAN.search(t)) == (b == 'ko') for t in T) and '.txt' in T[1], f'{a} → {b}: 저장 안내 {T}')
        for t in ('base', 'view', 'save', 'app'):
            g.click(f'#tab-{t}'); g.wait_for_timeout(80); ok(not left(g.evaluate(SEEN), b), f'{a} → {b}: 설정 {t}에 남은 글 {left(g.evaluate(SEEN), b)}')
        # v0.82 판 도중: 멈춤 창 → 설정에서 바꾸고 이어서 하면 위쪽 글 · 무기 칸의 풍선 글 · 가호의 이름 · 떠 있던 알림에 앞 언어가 남지 않는다
        g.evaluate("l=>{switchLang(l);meta.set.story=false;fullOn=()=>true;damagePlayer=()=>{};newGame('professor',null,0,'normal','normal',7);G.queue.length=0;show(null);addWeapon('revolver');skyArrive();spawnElite=()=>{};refreshSlots();hud();toast(_t('막 보스')+' · '+EN.dokchief.n,'big red');openPause()}", a)
        g.wait_for_timeout(500); g.click('#pauseSet'); g.wait_for_timeout(300); g.click(f'#setLang + .seg button[value={b}]'); g.wait_for_timeout(150); g.click('#setBack'); g.wait_for_timeout(500); g.click('#resumeBtn'); g.wait_for_timeout(150)
        T = g.evaluate("()=>{const o=[];for(const e of document.querySelectorAll('#hud,#toast')){o.push(...e.innerText.split('\\n'));for(const x of e.querySelectorAll('[title],[alt],[aria-label]'))for(const k of ['title','alt','aria-label'])if(x.getAttribute(k))o.push(x.getAttribute(k))}return o.map(t=>t.trim()).filter(Boolean)}")
        ok(len(T) > 6 and not left(T, b), f'{a} → {b}: 싸움 화면에 남은 글 {left(T, b)} (읽은 것 {len(T)})')
        c.close()
    br.close()
fails += ['오류 ' + e for e in dict.fromkeys(errs)]
print(('FAIL' if fails else 'PASS') + ' lang_flip'); print('\n'.join(dict.fromkeys(fails))); sys.exit(bool(fails))
