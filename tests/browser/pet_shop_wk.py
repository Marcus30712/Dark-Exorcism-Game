#!/usr/bin/env python3
"""펫 고르기와 수련장이 사파리의 엔진에서도 한 화면인가(v0.65). 크기와 재는 것, 기준은 pet_shop_fit.py와 같다. 까는 법은 wk.py.
  xvfb-run -a python3.12 tests/browser/pet_shop_wk.py <그림 폴더> [@fontsource 폴더]"""
import sys, pathlib
from wk import WK, page
from tavern_fit import PC, TOUCH, SLACK
from pet_shop_fit import SET, MEAS, VIEW, CAP, judge, kind
out = pathlib.Path(sys.argv[1] if len(sys.argv) > 1 else '/tmp/pet_shop_wk'); out.mkdir(parents=True, exist_ok=True); fonts = sys.argv[2] if len(sys.argv) > 2 else None
uri = page(fonts=fonts); more = .004 + (.02 if fonts else SLACK); fails = []  # 글자를 그리는 법이 조금 달라 크롬의 기준에서 2%까지 봐준다
for lang, loc in (('ko', 'ko-KR'), ('en', 'en-US')):
    for w, h in PC + TOUCH:
        g = WK(uri, w, h, loc); first, line = {}, {}
        for v in (VIEW[0], ('shop', 'mid'), ('shop', 'doctor2')): g.js(SET, list(v)); g.wait(120)  # 글꼴을 먼저 받아 둔다
        for v in VIEW:
            k = kind(v); g.js(SET, list(v)); g.wait(40); r = g.js(MEAS, v[0]); fails += judge(f'{lang} {w}×{h} {v[0]} {v[1]}', r, v, w, h, first.setdefault(v[0], r), CAP.get((w, h), {}).get((lang, k), 1) + more); line[k] = max(line.get(k, 0), r['full'])
            if v in (VIEW[1], ('shop', 'mid'), ('shop', 'professor2')): g.shot(out / f'wk_{w}x{h}_{lang}_{k}.png')
        print(lang, f'{w}×{h}', ' · '.join(f'{k} {x:.3f}' for k, x in line.items() if x > 1.004) or '모두 한 장', flush=True); g.close()
if fails: print(f'FAIL pet_shop_wk ({len(fails)})\n  ' + '\n  '.join(fails[:60])); sys.exit(1)
print(f'PASS pet_shop_wk (사파리 엔진 · 화면 {len(PC) + len(TOUCH)}가지 × 두 언어 × 짐승 셋 · 공통 수련 셋 · 퇴마사 여섯의 개인 수련 셋)')
