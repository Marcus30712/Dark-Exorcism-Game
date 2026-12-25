#!/usr/bin/env python3
"""선술집이 사파리의 엔진에서도 한 화면인가(v0.63). 크기와 재는 것은 tavern_fit.py와 같다. 까는 법은 wk.py.
  xvfb-run -a python3.12 tests/browser/tavern_wk.py <그림 폴더> [@fontsource 폴더]
처음 만들 때 크롬에서는 통과하고 여기서만 「얼굴 잘림」이 열둘 나왔다: 늘어난 칸 안의 그림 높이를 %로 적으면 사파리는 읽지 못한다."""
import sys, pathlib
from wk import WK, page
from tavern_fit import OPEN, MEAS, PC, TOUCH, CAP, SLACK
out = pathlib.Path(sys.argv[1] if len(sys.argv) > 1 else '/tmp/tavern_wk'); out.mkdir(parents=True, exist_ok=True); fonts = sys.argv[2] if len(sys.argv) > 2 else None
uri = page(fonts=fonts); more = .004 + (.02 if fonts else SLACK); fails = []  # 글자를 그리는 법이 조금 달라 크롬의 기준에서 2%까지 봐준다
for lang, loc in (('ko', 'ko-KR'), ('en', 'en-US')):
    for w, h in PC + TOUCH:
        g = WK(uri, w, h, loc); line = []; size = g.js('()=>[innerWidth,innerHeight]')
        if size != [w, h]: fails.append(f'{lang} {w}×{h}: 화면이 {size}로 열림')
        for i, kind in enumerate(('normal', 'long', 'none')):
            g.js(OPEN, kind); g.wait(260); r = g.js(MEAS); cap = CAP.get((w, h), [1, 1, 1])[i]; t = f'{lang} {w}×{h} {kind}'; line.append(f"{r['full']:.2f}")
            for bad, m in ((not r['go'], '「길 떠나기」가 처음 화면에 다 보이지 않음'), (r['full'] > cap + more, f"화면 {r['full']:.2f}장 (기준 {cap})"), (r['host'] and not r['face'], f"여주인의 얼굴이 잘림(그림 높이 {r['hostH']})"), (r['host'] and r['cut'] > 0, f"말풍선이 그림 밖이나 얼굴 위로 {r['cut']}"),
                           (r['wide'] > 0, f"가로로 {r['wide']} 넘침"), (r['peek'], '「길 떠나기」 밑의 틈으로 목록이 비침'), (r['bad'], f"글이 칸 밖 {r['bad'][:4]}"), (r['top'] != 0, f"맨 위에서 열리지 않음 {r['top']}")):
                if bad: fails.append(f'{t}: {m}')
            if kind == 'normal': g.shot(out / f'wk_{w}x{h}_{lang}.png')
        print(lang, f'{w}×{h}', ' · '.join(line), f"(그림 {r['hostH'] if r['host'] else 0})", flush=True); g.close()
if fails: print(f'FAIL tavern_wk ({len(fails)})\n  ' + '\n  '.join(fails[:60])); sys.exit(1)
print(f'PASS tavern_wk (사파리 엔진 · 화면 {len(PC) + len(TOUCH)}가지 × 두 언어 × 물건 셋)')
