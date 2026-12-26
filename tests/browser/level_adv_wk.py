#!/usr/bin/env python3
"""레벨업과 전직 창이 사파리의 엔진에서도 한 화면인가(v0.66). 크기와 재는 것, 기준은 level_adv_fit.py와 같다. 까는 법은 wk.py.
  xvfb-run -a python3.12 tests/browser/level_adv_wk.py <그림 폴더> [@fontsource 폴더]"""
import sys, pathlib
from wk import WK, page
from tavern_fit import PC, TOUCH, SLACK
from level_adv_fit import READY, ALL, CAP, STICK, judge, longest, stuck
out = pathlib.Path(sys.argv[1] if len(sys.argv) > 1 else '/tmp/level_adv_wk'); out.mkdir(parents=True, exist_ok=True); fonts = sys.argv[2] if len(sys.argv) > 2 else None
uri = page(fonts=fonts); more = .004 + (.02 if fonts else SLACK); fails = []  # 글자를 그리는 법이 조금 달라 크롬의 기준에서 2%까지 봐준다
for lang, loc in (('ko', 'ko-KR'), ('en', 'en-US')):
    for w, h in PC + TOUCH:
        g = WK(uri, w, h, loc); g.js(READY)
        for js in ("()=>__level('photographer',5,195,0)", "()=>__adv('professor',5,0)", "()=>__adv('hunter',0,0)"): g.js(js); g.wait(120)  # 글꼴을 먼저 받아 둔다
        L = g.js(ALL); fails += judge(f'{lang} {w}×{h}', L, w, h, lang, lambda k: CAP.get((w, h), {}).get((lang, k), 1) + more); print(lang, f'{w}×{h}', longest(L) or '모두 한 장', flush=True)
        for n, js in (('레벨업', "()=>__level('photographer',5,195,0)"), ('첫전직', "()=>__adv('professor',0,0)"), ('마지막', "()=>__adv('professor',5,0)")): g.js(js); g.wait(60); g.shot(out / f'wk_{w}x{h}_{lang}_{n}.png')
        if lang == 'en' and (w, h) in ((667, 331), (320, 568)): g.js("()=>__level('gravedigger',29,303,2)"); g.wait(60); fails += stuck(f'{lang} {w}×{h}', g.js(STICK), h)
        g.close()
if fails: print(f'FAIL level_adv_wk ({len(fails)})\n  ' + '\n  '.join(fails[:60])); sys.exit(1)
print(f'PASS level_adv_wk (사파리 엔진 · 화면 {len(PC) + len(TOUCH)}가지 × 두 언어 × 레벨업 99가지 · 전직 66가지)')
