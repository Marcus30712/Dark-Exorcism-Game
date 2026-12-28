#!/usr/bin/env python3
"""괴물 도감의 카드가 사파리의 엔진에서도 한 화면이고, 글이 잘리지 않고, 괴물이 그림 칸 안에 그려지는가(v0.76). 크기와 재는 것, 기준은 codex_fit.py와 같다. 까는 법은 wk.py.
  xvfb-run -a python3.12 tests/browser/codex_wk.py <그림 폴더> [@fontsource 폴더] [너비x높이 …]   (크기를 적으면 그것만)
먼저, 갓 켠 게임에서 도감을 처음 열었을 때 풍경까지 그려지는지를 여러 번 본다(이 엔진에서만 열에 넷은 풍경이 빈 채로 남던 일이 있었다. 때를 타는 고장이라 한 번으로는 모른다)
이 엔진은 안전 여백과 손가락을 흉내 내지 못한다: 카메라 자리와 실제로 누르기는 codex_fit.py가 본다"""
import sys, pathlib
from wk import WK, page
from tavern_fit import SLACK
from codex_fit import READY, ALL, SAME, CAP, PC, TOUCH, SHOTS, judge, brief
out = pathlib.Path(sys.argv[1] if len(sys.argv) > 1 else '/tmp/codex_wk'); out.mkdir(parents=True, exist_ok=True); fonts = sys.argv[2] if len(sys.argv) > 2 and sys.argv[2] != '-' else None; only = sys.argv[3:]
uri = page(fonts=fonts); more = .004 + (.02 if fonts else SLACK); fails = []  # 글자를 그리는 법이 조금 달라 크롬의 기준에서 2%까지 봐준다
WAIT = "if(typeof dgReady==='function')await dgReady();"; assert WAIT in ALL and ALL.startswith('async'); SYNC = ALL.replace(WAIT, '').removeprefix('async')  # 이 도구는 기다리는 함수를 받지 못해 배경을 먼저 읽혀 둔다
L = []
for n in range(16):
    g = WK(uri, 402, 874); g.js("()=>{for(const id of DOGAM_IDS)meta.seen[id]={s:1,k:5};openCodex('title')}"); g.wait(450 + n * 13); g.js("()=>{document.querySelector('#tabDogam').click()}")
    if n % 2: g.wait(30); g.js("()=>dgPick('gangcheol')")  # 열자마자 다른 막의 괴물을 고르는 사람
    g.wait(900); L.append(g.js('()=>{' + SAME + 'return Q()}')); g.close()
print(f'갓 켠 게임에서 처음 열기: 풍경이 빈 것 {sum(x > .02 for x in L)} / {len(L)}', flush=True)
if any(x > .02 for x in L): fails.append(f'처음 연 도감의 풍경이 비어 있음 {sum(x > .02 for x in L)} / {len(L)}번')
for lang, loc in (('ko', 'ko-KR'), ('en', 'en-US')):
    for w, h in PC + TOUCH:
        if only and f'{w}x{h}' not in only: continue
        g = WK(uri, w, h, loc); g.js(READY); g.js("()=>{__open('all');dgReady().then(()=>{window.__rdy=1})}")
        for _ in range(200):
            if g.js('()=>window.__rdy||0'): break
            g.wait(50)
        else: fails.append(f'{lang} {w}×{h}: 배경을 읽지 못함'); g.close(); continue
        g.wait(200); L = g.js(SYNC); fails += judge(f'{lang} {w}×{h}', L, w, h, CAP.get((w, h), {}).get(lang, 1) + more); C = [r for r in L if not r.get('tab') and r['stage']]
        if C: print(f"{lang} {w}×{h}: 화면 {max(r['full'] for r in C):.3f} · 줄임 f{C[0]['lv']} · 그림 칸 {min(r['stage'][3] - r['stage'][1] for r in C):.0f}~{max(r['stage'][3] - r['stage'][1] for r in C):.0f}점", flush=True)
        for n, k, id_ in SHOTS: g.js("([k,id])=>__open(k,id)", [k, id_]); g.wait(120); g.shot(out / f'wk_{w}x{h}_{lang}_{n}.png')
        g.close()
if fails: print(f'FAIL codex_wk ({len(fails)})\n  ' + '\n  '.join(brief(fails)[:60])); sys.exit(1)
print(f"PASS codex_wk (사파리 엔진 · {' '.join(only) if only else f'화면 {len(PC) + len(TOUCH)}가지'} × 두 언어 × 괴물 68마리를 만났을 때와 못 만났을 때)")
