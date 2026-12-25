"""업데이트 확인을 진짜 브라우저 + 작은 서버로 확인 (v0.11). 쓰는 법: python3 tests/browser/update.py [그림 폴더]"""
import sys, pathlib, shutil, tempfile, threading, json, functools, http.server
from playwright.sync_api import sync_playwright
root = pathlib.Path(__file__).resolve().parents[2]
out = pathlib.Path(sys.argv[1]) if len(sys.argv) > 1 else None
site = pathlib.Path(tempfile.mkdtemp())
for f in ["index.html", "sw.js", "manifest.webmanifest", "version.json"]: shutil.copy(root / f, site / f)
shutil.copytree(root / "docs" / "app", site / "docs" / "app")
class Q(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
srv = http.server.ThreadingHTTPServer(("127.0.0.1", 0), functools.partial(Q, directory=str(site)))
threading.Thread(target=srv.serve_forever, daemon=True).start()
url = f"http://127.0.0.1:{srv.server_address[1]}/"
fails, errs = [], []
def ok(c, m):
    if not c: fails.append(m)
with sync_playwright() as p:
    b = p.chromium.launch(); pg = b.new_page(locale='ko-KR', viewport={"width": 390, "height": 780}); pg.on("pageerror", lambda e: errs.append(str(e)))
    pg.goto(url); pg.wait_for_timeout(1200)
    cur = pg.evaluate("GAME_VER")
    ok(not pg.is_visible("#updBar"), "같은 판이면 알림이 안 보임")
    # 서버에 새 판이 올라왔다고 치고(판 번호 파일과 index.html을 바꿈), 앱을 다시 연 것처럼 확인
    (site / "version.json").write_text(json.dumps({"ver": "v99.0"}))
    (site / "index.html").write_text((root / "index.html").read_text(encoding="utf8").replace(f"const GAME_VER = '{cur}'", "const GAME_VER = 'v99.0'"), encoding="utf8")
    pg.evaluate("checkUpdate()"); pg.wait_for_timeout(800)
    ok(pg.is_visible("#updBar") and "v99.0" in pg.inner_text("#updText"), "새 판이 올라오면 시작 화면에 알림: " + pg.inner_text("#updBar"))
    ok(pg.is_visible("#updPop") and "그대로 남습니다" in pg.inner_text("#updPop"), "팝업이 뜨고 기록 안내가 있음")
    for q in ("#updGo", "#updLater"):
        bx = pg.locator(q).bounding_box(); ok(bx and bx["y"] + bx["height"] <= 780 and bx["height"] >= 40, "팝업 단추가 화면 안 " + q)
    if out: pg.screenshot(path=str(out / "update_pop.png"))
    pg.click("#updLater"); ok(not pg.is_visible("#updPop") and pg.is_visible("#updBar"), "「나중에」면 띠만 남음")
    box = pg.locator("#updBtn").bounding_box(); ok(box and box["y"] + box["height"] <= 780, "「지금 받기」가 화면 안에 있음")
    if out: pg.screenshot(path=str(out / "update_bar.png"))
    pg.evaluate("localStorage.setItem('upd-probe','kept')")
    pg.evaluate("()=>{meta.coins=77;saveMeta();UPD.later=null;return checkUpdate()}"); pg.wait_for_timeout(500)
    pg.click("#updGo"); pg.wait_for_timeout(1500)
    ok("기록은 그대로" in pg.inner_text("#toast"), "새로 열린 뒤 기록 안내: " + pg.inner_text("#toast")); pg.wait_for_timeout(1000)
    ok(pg.evaluate("meta.coins") == 77, "실링이 그대로")
    ok(not pg.is_visible("#updPop"), "새 판에서는 팝업이 없음")
    ok(pg.evaluate("GAME_VER") == "v99.0", "「게임 다시 시작하기」 뒤 새 판으로 바뀜 (지금 " + str(pg.evaluate("GAME_VER")) + ")")
    ok(pg.evaluate("localStorage.getItem('upd-probe')") == "kept", "저장은 그대로")
    ok(not pg.is_visible("#updBar"), "새 판에서는 알림이 사라짐")
    pg.click("#setBtn"); pg.click("#tab-app"); pg.wait_for_timeout(300)
    ok(pg.is_visible("#updCheckBtn"), "설정에 「업데이트 확인」 단추")
    pg.click("#updCheckBtn"); pg.wait_for_timeout(500)
    ok("최신 판" in pg.inner_text("#toast") and pg.evaluate("getComputedStyle(document.querySelector('#toast')).visibility") == "visible" and pg.evaluate("(+getComputedStyle(document.querySelector('#toast')).zIndex||0) > (+getComputedStyle(document.querySelector('#overlay')).zIndex||0)"), "설정 창에서 띄운 알림이 보임: " + pg.inner_text("#toast"))
    pg.screenshot(path=str(out / "update_toast.png")) if out else None
    if out: pg.locator("#updCheckBtn").scroll_into_view_if_needed(); pg.screenshot(path=str(out / "update_settings.png"))
    b.close()
srv.shutdown()
ok(not errs, "페이지 오류 %d건 %s" % (len(errs), errs[:2]))
print("PASS update (브라우저)" if not fails else "FAIL update\n - " + "\n - ".join(fails)); sys.exit(1 if fails else 0)
