#!/usr/bin/env python3
"""출정 준비가 사파리의 엔진에서도 한 화면인가(v0.64). 크기와 재는 것, 기준은 prep_fit.py와 같다. 까는 법은 wk.py.
  xvfb-run -a python3.12 tests/browser/prep_wk.py <그림 폴더> [@fontsource 폴더]"""
import sys, pathlib
from wk import WK, page
from tavern_fit import PC, TOUCH, SLACK
from prep_fit import SET, OPEN, MEAS, NAMES, KEYS, CAP, judge
out = pathlib.Path(sys.argv[1] if len(sys.argv) > 1 else '/tmp/prep_wk'); out.mkdir(parents=True, exist_ok=True); fonts = sys.argv[2] if len(sys.argv) > 2 else None
uri = page(fonts=fonts); more = .004 + (.02 if fonts else SLACK); fails = []  # 글자를 그리는 법이 조금 달라 크롬의 기준에서 2%까지 봐준다
for lang, loc in (('ko', 'ko-KR'), ('en', 'en-US')):
    for w, h in PC + TOUCH:
        g = WK(uri, w, h, loc); line = []
        for st in ('new', 'all'):
            first = None; g.js(SET, st)
            for k in KEYS:
                g.js(OPEN, k); g.wait(50); r = g.js(MEAS); first = first or r; fails += judge(f'{lang} {w}×{h} {st} {k}', r, k, first, CAP.get((w, h), {}).get((lang, st, k), 1) + more)
                if r['full'] > 1.004: line.append(f"{st} {k} {r['full']:.3f}")
                if st == 'all' and k in ('mode', 'pae'): g.shot(out / f'wk_{w}x{h}_{lang}_{k}.png')
        if w >= 1000 and h > 520:
            g.js(SET, 'all'); r = g.js(NAMES)
            if r['bad']: fails.append(f"{lang} {w}×{h}: 고른 카드의 이름이 칸에 안 맞음 {len(r['bad'])}/{r['n']} {r['bad'][:3]}")
        print(lang, f'{w}×{h}', ' · '.join(line) or '모두 한 장', flush=True); g.close()
if fails: print(f'FAIL prep_wk ({len(fails)})\n  ' + '\n  '.join(fails[:60])); sys.exit(1)
print(f'PASS prep_wk (사파리 엔진 · 화면 {len(PC) + len(TOUCH)}가지 × 두 언어 × 처음 · 다 연 때 × 칸 여섯)')
