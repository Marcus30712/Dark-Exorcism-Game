#!/usr/bin/env python3
"""시작 화면 배경 한 장면을 그리는 데 걸리는 시간(v0.71). python3 tests/browser/title_perf.py [견줄 index.html]
CPU를 4분의 1로 늦춘 크롬에서 300장면씩 잰다. 한 장면이 4ms를 넘으면(60장면의 4분의 1) 실패"""
import sys, pathlib
from playwright.sync_api import sync_playwright
ROOT = pathlib.Path(__file__).resolve().parents[2]; bad = []
with sync_playwright() as p:
    b = p.chromium.launch()
    for name, f in [('이번 판', ROOT / 'index.html')] + [('앞 판', pathlib.Path(a)) for a in sys.argv[1:]]:
        for w, h in ((390, 844), (844, 390), (1280, 720), (2560, 1440)):
            g = b.new_page(viewport={'width': w, 'height': h}, locale='ko-KR'); g.route('**/fonts.g*/**', lambda r: r.abort()); g.goto(f.as_uri()); g.wait_for_timeout(700)
            g.context.new_cdp_session(g).send('Emulation.setCPUThrottlingRate', {'rate': 4})
            v = g.evaluate("()=>{drawTitleBg();b.getImageData(0,0,1,1);const a=performance.now();for(let i=0;i<300;i++)drawTitleBg();b.getImageData(0,0,1,1);return (performance.now()-a)/300}")
            print(name, f'{w}×{h}', f'{v:.2f}ms', flush=True); g.close()
            if name == '이번 판' and v > 4: bad.append(f'{w}×{h} {v:.2f}ms')
    b.close()
print('PASS title_perf' if not bad else 'FAIL title_perf ' + ' · '.join(bad)); sys.exit(1 if bad else 0)
