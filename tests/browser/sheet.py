#!/usr/bin/env python3
"""그림 한눈에 보기: 무기·유물 아이콘, 교수 차림, 괴물(막 순서)을 한 장에 크게 그려 PNG로 낸다(확인용).
  python3 tests/browser/sheet.py [나갈 폴더]"""
import sys, pathlib
from playwright.sync_api import sync_playwright
ROOT = pathlib.Path(__file__).resolve().parents[2]
OUT = pathlib.Path(sys.argv[1] if len(sys.argv) > 1 else ROOT / 'tests/browser/out'); OUT.mkdir(parents=True, exist_ok=True)
JS = r"""
(() => {
  const cv = document.createElement('canvas'); cv.id = 'sheet'; cv.width = 1200; cv.height = 1700;
  const x = cv.getContext('2d'); x.imageSmoothingEnabled = false; x.fillStyle = '#2a2d36'; x.fillRect(0, 0, cv.width, cv.height);
  x.font = '13px sans-serif'; x.textBaseline = 'top';
  const img = s => (s && (s.n || s)), put = (s, px, py, sc, label) => { const c = img(s); if (!c || !c.width) return; x.drawImage(c, px, py, c.width * sc, c.height * sc); x.fillStyle = '#efe6d2'; x.fillText(label, px, py + c.height * sc + 3); };
  let px = 20, py = 20; const head = t => { px = 20; x.fillStyle = '#e0b048'; x.font = 'bold 16px sans-serif'; x.fillText(t, px, py); x.font = '13px sans-serif'; py += 26; };
  head('무기'); for (const k in WD) { const w = WD[k]; if (w.type !== 'w' || /^f_/.test(k)) continue; put(ICS[k], px, py, 6, w.name); px += 96; } py += 80;
  head('유물'); for (const k in PD) { put(ICS[k], px, py, 6, PD[k].name); px += 104; } py += 80;
  head('그 밖'); for (const [k, n] of [['tteok', '빵'], ['makgeolli', '브랜디'], ['santong', '카드 한 벌'], ['gukbap', '스튜'], ['coin', '실링'], ['chest', '상자']]) { put(ICS[k], px, py, 6, n); px += 96; } py += 80;
  head('교수와 전직'); const C = CHARS.professor; put(charSpr(C.look), px, py, 4, C.name); px += 100;
  for (const b of C.branches) for (const t of b.tiers) { put(charSpr(t.look), px, py, 4, t.name); px += 100; } py += 100;
  STAGES.forEach((s, i) => { head((i + 1) + '막 ' + s.name); for (const id of [...new Set([...s.early, ...s.late, s.elite, s.elite2, s.mid, s.boss])]) { const sp = ESPR[id] || (typeof ESPR2 !== 'undefined' && ESPR2[id]); const c = img(sp); const sc = c && c.height > 22 ? 2 : 3; put(sp, px, py, sc, EN[id].n); px += Math.max(150, (c ? c.width * sc : 0) + 30); } py += 92; });
  document.body.innerHTML = ''; document.body.style.background = '#000'; document.body.appendChild(cv);
})()
"""
with sync_playwright() as p:
    b = p.chromium.launch(); pg = b.new_page(viewport={'width': 1220, 'height': 1720})
    pg.goto((ROOT / 'index.html').as_uri()); pg.wait_for_timeout(500); pg.evaluate(JS); pg.wait_for_timeout(200)
    pg.locator('#sheet').screenshot(path=str(OUT / 'sheet.png')); b.close()
print('sheet →', OUT / 'sheet.png')
