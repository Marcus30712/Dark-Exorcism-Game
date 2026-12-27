#!/usr/bin/env python3
"""막 이야기의 배경 그림 23장이 진짜 화면에 뜨는가(v0.70). 그림을 빼고 찍은 화면과 견주어 정말 칠해졌는지 본다.
  크롬: python3 tests/browser/scene_pics.py <그림 폴더> [@fontsource 폴더]
  사파리 엔진: xvfb-run -a python3.12 tests/browser/scene_pics.py <그림 폴더> <@fontsource 폴더> wk   (까는 법은 wk.py)
그림 폴더에는 크기 · 언어마다 23장을 모은 표가 남는다. 주인공이 제목이나 글 종이에 가리지 않는지는 이 표를 눈으로 본다.
눕힌 휴대폰(844×390)에서는 창이 화면보다 길어 밀어 올려야 단추가 보인다(v0.69 이전부터. 창의 모양은 이 시험이 보지 않는다)."""
import sys, pathlib
from PIL import Image, ImageChops
KEYS = [f'{a}{k}' for a in range(10) for k in 'se'] + ['n1', 'n2', 'n3']
SIZE = [(390, 780), (360, 640), (844, 390), (1280, 720), (1421, 618), (820, 1180)]
OPEN = """k=>{show(null);const b=/^n/.test(k)?+k[1]:0;G.loop=b;G.stage=b?0:+k[0];if(k==='9e')openScene(endingPages('professor'),()=>{});else openStory(k[1]==='e'?'end':'start');}"""
STATE = """k=>{const e=document.querySelector(k==='9e'?'#scene':'#story'),r=e.getBoundingClientRect();return {sc:e.dataset.sc,on:e.classList.contains('withbg'),x:r.x,y:r.y,w:r.width,h:r.height,b:e.querySelector('button').getBoundingClientRect().bottom,line:(e.querySelector('.sheet').getBoundingClientRect().top-r.y)/r.width*200,over:(o=>o.scrollHeight-o.clientHeight)(document.querySelector('#overlay'))}}"""
BARE = """k=>{const e=document.querySelector(k==='9e'?'#scene':'#story');e.style.setProperty('--sc','none')}"""
# 넘어도 되는 자리(v0.69에도 똑같았다: 9s 7점, 0s는 사파리 엔진에서만 4점. 가장 긴 영어 글)
CAP = {('en', 360, 640, '9s'): 7.5, ('en', 360, 640, '0s'): 4.5}
def run(open_page, out, tag):
    fails = []
    for lang, loc in (('ko', 'ko-KR'), ('en', 'en-US')):
        for w, h in SIZE:
            g = open_page(w, h, loc); g.js("()=>{meta.set.story=true;newGame('professor',null,0,'normal','normal',7)}"); g.wait(300); tiles = []
            for k in KEYS:
                g.js(OPEN, k); g.wait(150); s = g.js(STATE, k); f = out / 'a.png'; q = out / 'b.png'; g.shot(f); g.js(BARE, k); g.wait(60); g.shot(q)
                a, b = Image.open(f).convert('RGB').crop((0, 0, w, h)), Image.open(q).convert('RGB').crop((0, 0, w, h)); at = f'{tag} {lang} {w}×{h} {k}'
                if s['sc'] != k or not s['on']: fails.append(f'{at}: 다른 그림 {s["sc"]}')
                box = (max(0, int(s['x'])), max(0, int(s['y'])), min(w, int(s['x'] + s['w'])), min(h, int(s['y'] + s['h'])))
                d = ImageChops.difference(a.crop(box), b.crop(box)).convert('L').point(lambda v: 255 if v > 8 else 0); part = d.histogram()[255] / (d.width * d.height)
                if part < .25: fails.append(f'{at}: 그림이 칠해지지 않음 {part:.2f}')
                if h > 600 and k != '9e':  # 중요한 것은 그림의 40~130줄에 있다
                    if s['line'] < ((117 if lang == 'en' else 120) if h < 640 else 126): fails.append(f'{at}: 글 종이가 그림을 {s["line"]:.0f}줄부터 덮음')
                    if s['over'] > CAP.get((lang, w, h, k), 0): fails.append(f'{at}: 창이 화면보다 {s["over"]:.0f}점 김')
                    if s['b'] > h: fails.append(f'{at}: 단추가 화면 밖 {s["b"]:.0f}')
                tiles.append(a)
            n = 6 if h > w else 4; m = Image.new('RGB', (n * (w + 6), -(-len(tiles) // n) * (h + 6)))
            for i, t in enumerate(tiles): m.paste(t, (i % n * (w + 6), i // n * (h + 6)))
            m.save(out / f'{tag}_{w}x{h}_{lang}.png'); fails += [f'{tag} {lang} {w}×{h}: 오류 {e}' for e in g.errs[:2]]; g.close(); print(tag, lang, f'{w}×{h}', flush=True)
    return fails
def main():
    out = pathlib.Path(sys.argv[1] if len(sys.argv) > 1 else '/tmp/scene_pics'); out.mkdir(parents=True, exist_ok=True); fonts = sys.argv[2] if len(sys.argv) > 2 else None
    if 'wk' in sys.argv[3:]:
        from wk import WK, page
        uri = page(fonts=fonts)
        class Page(WK): errs = []
        fails = run(lambda w, h, loc: Page(uri, w, h, loc), out, 'wk')
    else:
        import re, tempfile
        from playwright.sync_api import sync_playwright
        game = pathlib.Path(__file__).resolve().parents[2] / 'index.html'; css = ''
        for k in ('song-myung', 'gowun-dodum', 'silkscreen', 'im-fell-english-sc', 'im-fell-english', 'eb-garamond'):
            q = pathlib.Path(fonts or '/없음') / k / 'index.css'
            if q.exists(): css += q.read_text().replace('url(./files/', f'url({q.parent.as_uri()}/files/')
        t = pathlib.Path(tempfile.mkdtemp()) / 'index.html'; t.write_text(re.sub(r'<link rel="stylesheet" href="https://fonts[^>]*>', lambda m: f'<style>{css}</style>', game.read_text()))
        with sync_playwright() as p:
            b = p.chromium.launch()
            class Page:
                def __init__(s, w, h, loc): s.errs = []; s.p = b.new_page(locale=loc, viewport={'width': w, 'height': h}); s.p.on('pageerror', lambda e: s.errs.append(str(e))); s.p.goto(t.as_uri()); s.p.wait_for_timeout(500)
                def js(s, f, a=None): return s.p.evaluate(f, a)
                def wait(s, ms): s.p.wait_for_timeout(ms)
                def shot(s, f): s.p.screenshot(path=str(f))
                def close(s): s.p.close()
            fails = run(Page, out, 'pc'); b.close()
    print('PASS scene_pics' if not fails else f'FAIL scene_pics ({len(fails)})\n  ' + '\n  '.join(fails[:40])); sys.exit(1 if fails else 0)
if __name__ == '__main__': main()
