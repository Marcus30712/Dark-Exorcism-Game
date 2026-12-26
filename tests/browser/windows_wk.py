#!/usr/bin/env python3
"""상태창 · 결과 · 클럽 · 기록관(v0.67)과 멈춤 창(v0.68)이 사파리의 엔진에서도 한 화면인가. 크기와 재는 것, 기준은 windows_fit.py와 같다. 까는 법은 wk.py.
  xvfb-run -a python3.12 tests/browser/windows_wk.py <그림 폴더> [@fontsource 폴더] [너비x높이 …]"""
import sys, pathlib
from wk import WK, page
from tavern_fit import PC, SLACK
from windows_fit import TOUCH, READY, ALL, CAP, WARM, SHOTS, SPOT, judge, longest, phone
out = pathlib.Path(sys.argv[1] if len(sys.argv) > 1 else '/tmp/windows_wk'); out.mkdir(parents=True, exist_ok=True); fonts = sys.argv[2] if len(sys.argv) > 2 and sys.argv[2] != '-' else None; only = sys.argv[3:]
uri = page(fonts=fonts); more = .004 + (.025 if fonts else SLACK); fails = []  # 글자를 그리는 법이 조금 달라 크롬의 기준에서 2.5%까지 봐준다
for lang, loc in (('ko', 'ko-KR'), ('en', 'en-US')):
    for w, h in PC + TOUCH:
        if only and f'{w}x{h}' not in only: continue
        g = WK(uri, w, h, loc); g.js(READY)
        for js in WARM: g.js(js); g.wait(120)  # 글꼴을 먼저 받아 둔다
        L = g.js(ALL); fails += judge(f'{lang} {w}×{h}', L, w, h, lambda k: CAP.get((w, h), {}).get((lang, k), 1) + more); print(lang, f'{w}×{h}', longest(L) or '모두 한 장', flush=True)
        if phone(w, h) and (k := g.js(SPOT)) != 'resumeBtn': fails.append(f'{lang} {w}×{h}: 「정지」가 있던 자리에 「계속」이 아니라 {k}')
        for n, js in SHOTS: g.js(js); g.wait(60); g.shot(out / f'wk_{w}x{h}_{lang}_{n}.png')
        g.close()
if fails: print(f'FAIL windows_wk ({len(fails)})\n  ' + '\n  '.join(fails[:60])); sys.exit(1)
print(f'PASS windows_wk (사파리 엔진 · 화면 {len(PC) + len(TOUCH)}가지 × 두 언어 × 네 창에서 고를 수 있는 모든 것과 멈춤 창)')
