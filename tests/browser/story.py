"""막 이야기 팝업을 진짜 브라우저에서 확인 (v0.6). 쓰는 법: python3 tests/browser/story.py [그림 폴더]"""
import sys, pathlib
from playwright.sync_api import sync_playwright
root = pathlib.Path(__file__).resolve().parents[2]
out = pathlib.Path(sys.argv[1]) if len(sys.argv) > 1 else None
fails, errs = [], []
def ok(c, m):
    if not c: fails.append(m)
with sync_playwright() as p:
    b = p.chromium.launch()
    for name, vp in [("pc", {"width": 960, "height": 600}), ("phone", {"width": 390, "height": 780})]:
        pg = b.new_page(locale='ko-KR', viewport=vp); pg.on("pageerror", lambda e: errs.append(str(e)))
        pg.goto(root.as_uri() + "/index.html"); pg.wait_for_timeout(500)
        pg.evaluate("newGame('professor',null,0,'normal','normal',7)"); pg.wait_for_timeout(300)
        ok(pg.is_visible("#story"), name + ": 출정하면 이야기 창이 보임")
        ok(pg.evaluate("document.querySelector('#toast').children.length") == 0, name + ": 막 이름 큰 알림이 팝업 뒤에 겹치지 않음")
        box = pg.locator("#storyOk").bounding_box()
        ok(box and box["y"] + box["height"] <= vp["height"], name + ": 단추가 화면 안에 있음")
        t0 = pg.evaluate("G.time"); pg.wait_for_timeout(400)
        ok(pg.evaluate("G.time") == t0, name + ": 팝업이 떠 있는 동안 게임이 멈춤")
        if out: pg.screenshot(path=str(out / f"story_{name}_start.png"))
        pg.click("#storyOk"); pg.wait_for_timeout(300)
        ok(not pg.is_visible("#story") and pg.evaluate("G.time") > t0, name + ": 단추를 누르면 닫히고 게임이 흐름")
        pg.evaluate("G.bossDone=true;G.clearT=0.001"); pg.wait_for_timeout(400)
        ok(pg.is_visible("#story") and pg.inner_text("#storyOk") == "계속", name + ": 평정 뒤 끝 이야기")
        if out: pg.screenshot(path=str(out / f"story_{name}_end.png"))
        pg.close()
    b.close()
ok(not errs, "페이지 오류 %d건 %s" % (len(errs), errs[:2]))
print("PASS story (브라우저)" if not fails else "FAIL story\n - " + "\n - ".join(fails)); sys.exit(1 if fails else 0)
