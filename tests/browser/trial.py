"""v0.32 체험판·완전판: 휴대폰 화면에서 손으로 하듯 코드를 넣어 본다. python3 tests/browser/trial.py <그림 폴더>
진짜 코드는 저장소에 없으므로 시험용 코드로 바꿔 끼운다."""
import pathlib, sys
from playwright.sync_api import sync_playwright
root = pathlib.Path(__file__).resolve().parents[2]; out = pathlib.Path(sys.argv[1] if len(sys.argv) > 1 else '/tmp/trial'); out.mkdir(parents=True, exist_ok=True)
bad = []
def ok(c, m):
    if not c: bad.append(m)
with sync_playwright() as p:
    b = p.chromium.launch()
    ctx = b.new_context(locale='ko-KR', viewport={"width": 390, "height": 760}, device_scale_factor=2, has_touch=True, is_mobile=True); pg = ctx.new_page()
    errs = []; pg.on("pageerror", lambda e: errs.append(str(e)))
    def go(): pg.goto(root.as_uri() + "/index.html"); pg.wait_for_timeout(700); pg.evaluate("()=>{FULL_HASH=codeHash('TESTAB12');FULL_LOADED=undefined;renderCode();}")
    def shot(n): pg.wait_for_timeout(500); pg.screenshot(path=str(out / (n + ".png")))
    # v0.57 코드 칸은 한 줄로 접혀 맨 아래에 있고, 누르면 펴진다(사용자 승인 시안. v0.32에는 난이도와 출정 준비 사이였다)
    go(); ok(pg.locator("#codeBox").is_visible() and not pg.locator("#codeIn").is_visible(), "시작 화면에 접힌 코드 줄")
    pg.tap("#codeOpen"); pg.wait_for_timeout(200); ok(pg.locator("#codeIn").is_visible(), "누르면 코드 칸이 펴짐")
    y = [pg.locator(s).bounding_box()["y"] for s in ("#titleDiffChips", "#startBtn", "#hubBtn", "#codeOpen", "#codeIn")]; ok(y == sorted(y), "난이도 → 출정 준비 → 그림 단추 → 코드 순서 " + str(y))
    ok(pg.evaluate("()=>document.documentElement.scrollWidth<=innerWidth"), "가로로 넘침")
    pg.evaluate("()=>document.querySelector('#startBtn').scrollIntoView({block:'end'})"); shot("1-시작")
    pg.tap("#codeIn"); pg.keyboard.type("wrong"); pg.tap("#codeGo"); ok("맞지 않습니다" in pg.locator("#codeMsg").inner_text(), "틀린 코드 안내"); b2 = pg.locator("#codePane").bounding_box(); ok(b2["y"] + b2["height"] <= 761, "틀렸다는 글이 화면 밖으로 나감 " + str(b2)); shot("2-틀림")
    # 3막을 막 끝낸 판
    pg.evaluate("()=>{meta.set.story=false;newGame('professor',null,0,'normal','normal',7);G.queue.length=0;show(null);G.stage=2;G.P.lvl=30;G.kills=900;openTavern();}")
    shot("3-체험판 끝"); pg.tap("#pick0"); pg.wait_for_timeout(200); ok(pg.locator("#code").is_visible(), "코드 창")
    pg.tap("#codeIn2"); pg.keyboard.type("nope12"); pg.keyboard.press("Enter"); ok("맞지 않습니다" in pg.locator("#codeMsg2").inner_text(), "코드 창의 틀림 안내"); shot("4-코드 창")
    pg.fill("#codeIn2", ""); pg.tap("#codeIn2"); pg.keyboard.type("test-ab12"); pg.keyboard.press("Enter"); pg.wait_for_timeout(200)
    ok(pg.evaluate("()=>modal==='tavern'&&G.P.lvl===30"), "맞으면 선술집으로 이어짐"); shot("5-이어짐")
    go(); ok(pg.locator("#fullBox").is_visible() and not pg.locator("#codeBox").is_visible(), "다시 열어도 완전판"); pg.evaluate("()=>document.querySelector('#startBtn').scrollIntoView({block:'end'})"); shot("6-완전판")
    # 마치기
    pg.evaluate("()=>{fullLock();meta.set.story=false;newGame('professor',null,0,'normal','normal',7);G.queue.length=0;show(null);G.stage=2;G.P.lvl=30;G.kills=900;G.coins=120;openTavern();}"); pg.wait_for_timeout(700)
    pg.tap("#pick1"); pg.wait_for_timeout(500); ok("체험판을 끝까지" in pg.locator("#overTitle").inner_text(), "결과 제목"); shot("7-마침")
    # v0.81 공개 사이트의 주소 끝에 ?combo를 붙여도 개발용 「조합 시험장」이 열리지 않고 체험판 그대로다(사이트 주소에 이 판의 파일을 물려서 본다)
    site = "https://marcus30712.github.io/Dark-Exorcism-Game/"
    for q in ("?combo", "?seed=3&combo=1"):
        c2 = b.new_context(locale='ko-KR', viewport={"width": 390, "height": 760}, is_mobile=True, has_touch=True, service_workers='block'); p2 = c2.new_page(); p2.on("pageerror", lambda e: errs.append(str(e)))
        c2.route("**/*", lambda r: r.fulfill(path=str(root / "index.html"), content_type="text/html") if r.request.url.split("?")[0] == site else r.abort())
        p2.goto(site + q); p2.wait_for_timeout(900)
        ok(p2.locator("#title").is_visible() and not p2.locator("#lab").is_visible(), "공개 사이트 " + q + ": 시작 화면이 열림")
        ok(not p2.locator("#labBtn").is_visible() and p2.locator("#codeBox").is_visible() and not p2.locator("#fullBox").is_visible(), "공개 사이트 " + q + ": 시험장 단추가 없고 체험판 그대로")
        ok(p2.evaluate("()=>{const a=localStorage.getItem(SAVE_KEY);meta.coins+=7;saveMeta();const b=localStorage.getItem(SAVE_KEY);return a!==b&&JSON.parse(b).coins===meta.coins}"), "공개 사이트 " + q + ": 진행이 저장됨"); c2.close()
    ok(not errs, "오류 " + str(errs[:3])); b.close()
print("FAIL trial | " + " | ".join(bad) if bad else "PASS trial"); sys.exit(1 if bad else 0)
