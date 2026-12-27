#!/usr/bin/env python3
"""시작 화면의 글이 배경 그림 위에서 읽히는가(v0.71). 배경에 바로 얹힌 글마다 글자색과 그 뒤 배경(가장 밝은 5%)의 대비를 잰다.
  python3 tests/browser/title_read.py <그림 폴더> [@fontsource 폴더] [견줄 index.html]
큰 글자는 3, 작은 글은 4.5보다 커야 한다. 제목의 붉은 두 글자만은 색을 정해 둔 로고라 2(앞 판도 2.3). 배경이 움직이므로 세 순간을 재어 가장 나쁜 값을 쓴다
v0.74 난이도 설명은 세 난이도를 모두, 낱말마다 잰다: 난이도마다 길이가 달라 다른 낱말이 배경의 시계나 불 켜진 창 위에 놓이고, 한 줄을 통째로 재면 좁은 시계는 묻혀서 안 잡힌다"""
import sys, re, pathlib, tempfile, io
import numpy as np
from PIL import Image
from playwright.sync_api import sync_playwright
ROOT = pathlib.Path(__file__).resolve().parents[2]; out = pathlib.Path(sys.argv[1] if len(sys.argv) > 1 else '/tmp/title_read'); out.mkdir(parents=True, exist_ok=True)
fonts = sys.argv[2] if len(sys.argv) > 2 else '/없음'; game = pathlib.Path(sys.argv[3]) if len(sys.argv) > 3 else ROOT / 'index.html'
SIZE = [(320, 568), (360, 640), (375, 812), (390, 844), (412, 915), (430, 932), (820, 1180), (1024, 1366), (900, 900), (667, 375), (844, 390), (1024, 768), (1180, 820), (1280, 1024), (1366, 1024), (1280, 720), (1421, 618), (1920, 1080)]
# 배경에 바로 얹힌 글: 종이 카드나 빨간 단추처럼 제 바탕이 꽉 찬 것은 뺀다
TEXT = """()=>{const O=[],T=document.querySelector('#title'),w=document.createTreeWalker(T,4);let n;while(n=w.nextNode()){const s=n.textContent.trim();if(!s)continue;const e=n.parentElement;if(!e.checkVisibility({visibilityProperty:true,opacityProperty:true}))continue;
 let q=e,solid=false;while(q&&q!==T){const m=getComputedStyle(q).backgroundColor.match(/[\\d.]+/g);if(m&&(m.length<4||+m[3]>.95)||getComputedStyle(q).backgroundImage!=='none'){solid=true;break}q=q.parentElement}if(solid)continue;
 const r=document.createRange();r.selectNodeContents(n);const c=getComputedStyle(e);for(const b of r.getClientRects())if(b.width>4&&b.height>4&&b.top>=0&&b.bottom<=innerHeight)O.push([s.slice(0,16),b.x,b.y,b.width,b.height,c.color.match(/[\\d.]+/g).slice(0,3).map(Number),parseFloat(c.fontSize)])}return O}"""
WORDS = """()=>{const e=document.querySelector('#title .diffdesc'),O=[];if(!e.checkVisibility())return O;const n=e.firstChild,s=n.textContent,re=/\\S+/g;let m;while(m=re.exec(s)){const r=document.createRange();r.setStart(n,m.index);r.setEnd(n,m.index+m[0].length);for(const b of r.getClientRects())if(b.width>4)O.push([m[0],b.x,b.y,b.width,b.height])}return O}"""
lin = lambda v: np.where(v <= .04045, v / 12.92, ((v + .055) / 1.055) ** 2.4)
lum = lambda a: lin(np.asarray(a) / 255.) @ [.2126, .7152, .0722]
css = ''
for k in ('song-myung', 'gowun-dodum', 'silkscreen', 'im-fell-english-sc', 'im-fell-english', 'eb-garamond'):
    q = pathlib.Path(fonts) / k / 'index.css'
    if q.exists(): css += q.read_text().replace('url(./files/', f'url({q.parent.as_uri()}/files/')
page = pathlib.Path(tempfile.mkdtemp()) / 'index.html'; page.write_text(re.sub(r'<link rel="stylesheet" href="https://fonts[^>]*>', lambda m: f'<style>{css}</style>', game.read_text()))
bad = []
with sync_playwright() as p:
    b = p.chromium.launch()
    for lang in ('ko-KR', 'en-US'):
        for w, h in SIZE:
            g = b.new_page(locale=lang, viewport={'width': w, 'height': h}); er = []; g.on('pageerror', lambda e: er.append(str(e))); g.goto(page.as_uri()); g.wait_for_timeout(900)
            g.screenshot(path=str(out / f'{lang[:2]}_{w}x{h}.png')); T = g.evaluate(TEXT); worst = {}
            dcol = g.evaluate("()=>getComputedStyle(document.querySelector('#title .diffdesc')).color.match(/[\\d.]+/g).slice(0,3).map(Number)")
            g.add_style_tag(content='#title *{color:transparent!important;text-shadow:none!important}#title img,#title canvas,#title svg{visibility:hidden!important}')
            for t in (3, 41, 97):
                g.evaluate(f'()=>{{titleT={t}}}'); g.wait_for_timeout(120); a = np.asarray(Image.open(io.BytesIO(g.screenshot())).convert('RGB'))
                for s, x, y, ww, hh, col, fs in T:
                    L = np.sort(lum(a[int(y):int(y + hh), int(x):int(x + ww)].reshape(-1, 3))); bg = L[int(len(L) * .95) - 1]; f = lum(col); c = (max(f, bg) + .05) / (min(f, bg) + .05)
                    if (s, y) not in worst or c < worst[s, y][0]: worst[s, y] = (c, fs)
            low = sorted((c, s) for (s, y), (c, fs) in worst.items() if c < (2 if s in ('퇴마', 'EXORCISM') and fs >= 24 else 3 if fs >= 24 else 4.5)); print(lang[:2], f'{w}×{h}', '글', len(worst), '가장 낮은 대비', ' · '.join(f'{s} {c:.1f}' for c, s in sorted((c, s) for (s, y), (c, fs) in worst.items())[:3]), flush=True)
            for d in ('easy', 'normal', 'hard'):
                g.evaluate("d=>{prep.diff=d;renderTitle();show('title')}", d); g.wait_for_timeout(60); D = {}
                for t in (3, 41, 97) if g.evaluate(WORDS) else ():
                    g.evaluate(f'()=>{{titleT={t}}}'); g.wait_for_timeout(120); a = np.asarray(Image.open(io.BytesIO(g.screenshot())).convert('RGB'))
                    for s, x, y, ww, hh in g.evaluate(WORDS):
                        L = np.sort(lum(a[int(y):int(y + hh), int(x):int(x + ww)].reshape(-1, 3))); bg = L[int(len(L) * .95) - 1]; f = lum(dcol); D[s] = min(D.get(s, 99), (max(f, bg) + .05) / (min(f, bg) + .05))
                bad += [f'{lang[:2]} {w}×{h} {d} 설명의 「{s}」 대비 {c:.2f}' for s, c in sorted(D.items(), key=lambda q: q[1]) if c < 4.5]
            bad += [f'{lang[:2]} {w}×{h}: 「{s}」 대비 {c:.2f}' for c, s in low] + [f'{w}×{h} 오류 {e}' for e in er[:1]]; g.close()
    b.close()
print('PASS title_read' if not bad else f'FAIL title_read ({len(bad)})\n  ' + '\n  '.join(bad[:40])); sys.exit(1 if bad else 0)
