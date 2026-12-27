#!/usr/bin/env python3
"""유물상과 대장장이의 바꾸는 창이 사파리의 엔진에서도 한 화면이고 글이 잘리지 않는가(v0.75). 크기와 재는 것, 기준은 trade_fit.py와 같다. 까는 법은 wk.py.
  xvfb-run -a python3.12 tests/browser/trade_wk.py <그림 폴더> [@fontsource 폴더]
덧붙여 홈 화면 앱 이름표(iosapp)를 붙였을 때의 모양 규칙을 이 엔진이 읽는지도 본다: 안전 여백은 이 엔진이 흉내 내지 못하므로 값이 0일 때 아무것도 바뀌지 않는 것까지만"""
import sys, pathlib
from wk import WK, page
from tavern_fit import PC, TOUCH, SLACK
from level_adv_fit import judge, longest
from trade_fit import READY, ALL, CAP
out = pathlib.Path(sys.argv[1] if len(sys.argv) > 1 else '/tmp/trade_wk'); out.mkdir(parents=True, exist_ok=True); fonts = sys.argv[2] if len(sys.argv) > 2 else None
uri = page(fonts=fonts); more = .004 + (.02 if fonts else SLACK); fails = []  # 글자를 그리는 법이 조금 달라 크롬의 기준에서 2%까지 봐준다
for lang, loc in (('ko', 'ko-KR'), ('en', 'en-US')):
    for w, h in PC + TOUCH:
        g = WK(uri, w, h, loc); g.js(READY); g.js("()=>__user('p')"); g.wait(150)  # 글꼴을 먼저 받아 둔다
        L = g.js(ALL); fails += judge(f'{lang} {w}×{h}', L, w, h, lang, lambda k: CAP.get((w, h), {}).get((lang, k), 1) + more); print(lang, f'{w}×{h}', longest(L) or '모두 한 장', flush=True)
        for n, js in (('유물1', "()=>__user('p')"), ('유물2', "()=>__user('p',2)"), ('무기1', "()=>__user('w')")): g.js(js); g.wait(620); g.shot(out / f'wk_{w}x{h}_{lang}_{n}.png')
        r = g.js("()=>{const p=()=>{const o=document.querySelector('#overlay'),e=document.documentElement;return [getComputedStyle(o).paddingTop,Math.round(e.getBoundingClientRect().height)].join()},a=p();document.documentElement.classList.add('iosapp');const b=p();document.documentElement.classList.remove('iosapp');return [a,b,CSS.supports('min-height','min(100lvh,calc(100% + env(safe-area-inset-top,0px)))')]}")
        if r[0] != r[1] or not r[2]: fails.append(f'{lang} {w}×{h}: 홈 화면 앱의 모양 규칙 {r}')
        g.close()
if fails: print(f'FAIL trade_wk ({len(fails)})\n  ' + '\n  '.join(fails[:60])); sys.exit(1)
print(f'PASS trade_wk (사파리 엔진 · 화면 {len(PC) + len(TOUCH)}가지 × 두 언어 × 바꾸는 창 66가지)')
