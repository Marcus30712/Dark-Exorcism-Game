"""v0.50 괴물 경고 · 아군 예고의 새 그림을 진짜 브라우저에서 픽셀로 잰다(설계 docs/superpowers/specs/2026-12-24-zone-visuals-design.md).
 1 테가 진짜 범위 위에 있다 · 2 범위 밖으로 나가지 않는다(네 귀 화살표 자리는 뺌) · 3 남은 시간이 보인다(진행 95%의 속이 50%보다 넓다)
 4 터지기 직전에 깜빡인다 · 5 아군 예고의 테는 붉지 않다 · 6 줄 모양: 양옆 실선이 있고 띠 밖으로 나가지 않는다 · 7 절약 모드에서 장식이 멈춘다
쓰는 법: python3 tests/browser/warn_looks.py [그림폴더]"""
import sys, os, math, base64, io
from playwright.sync_api import sync_playwright
from PIL import Image, ImageChops
OUT = sys.argv[1] if len(sys.argv) > 1 else None
GAME = 'file://' + os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..', 'index.html'))
R0, LEN, WID = 40, 120, 24
MATS = [('crack', '#ff3a2a'), ('ember', '#ff7a1a'), ('frost', '#bfe0ff'), ('poison', '#7fb07a'), ('spark', '#ffe060'), ('smoke', '#c05aff'), ('water', '#7fc0ff'), ('blaze', '#5ab4ff'), ('bluespark', '#aef0ff')]
SETUP = """()=>{window.requestAnimationFrame=()=>0;meta.set.story=false;meta.set.nums=false;meta.set.shake=false;meta.set.vfx='off';meta.set.perf='high';applyPerf();
 newGame('professor',null,0,'normal','normal',7);G.queue.length=0;show(null);G.enemies.length=0;G.weapons.length=0;G.projs.length=0;G.gems.length=0;G.fx.length=0;G.zones.length=0;G.P.hp=G.P.maxHp=1e9;
 document.querySelector('#toast').innerHTML='';window.__T0=Math.floor(G.time)+0.01;
 window.__shot=(o)=>{G.time=window.__T0+(o.dt||0);G.zones.length=0;G.ezones.length=0;G.scars=[];G.fx.length=0;G.warns.length=0;LOW=!!o.low;
  if(o.w)G.warns.push(Object.assign({x:G.P.x-80,y:G.P.y+10,max:1,t:1-o.k,dmg:5},o.w));render();LOW=false;
  const c=document.getElementById('game'),k=c.width/W;return {k,cx:(G.P.x-80-RCX)*k,cy:(G.P.y+10-RCY)*k};};
 window.__grab=()=>document.getElementById('game').toDataURL('image/png');}"""
def shot(pg, **o):
    info = pg.evaluate("(o)=>__shot(o)", o); return info, Image.open(io.BytesIO(base64.b64decode(pg.evaluate("__grab()").split(',')[1]))).convert('RGB')
def diffmask(a, b, thr=14):
    r, g, bl = ImageChops.difference(a, b).split(); d = ImageChops.lighter(ImageChops.lighter(r, g), bl)
    return d.point(lambda v: 255 if v > thr else 0), d
fails, sheet = [], []
def ok(c, m):
    if not c: fails.append(m)
isred = lambda p: p[0] > 140 and p[0] > p[1] + 70 and p[0] > p[2] + 70
with sync_playwright() as p:
    br = p.chromium.launch(); ctx = br.new_context(viewport={'width': 960, 'height': 600}, locale='ko-KR'); ctx.route('**/fonts.g*/**', lambda r: r.abort())
    pg = ctx.new_page(); errs = []; pg.on('pageerror', lambda e: errs.append(str(e)))
    pg.goto(GAME); pg.wait_for_timeout(500); pg.evaluate(SETUP)
    i0, base0 = shot(pg, dt=0); _, base1 = shot(pg, dt=0.5); _, baseB = shot(pg, dt=1 / 16)
    k, cx, cy = i0['k'], i0['cx'], i0['cy']; rx, ry = R0 * k, R0 * 0.75 * k
    inside = lambda x, y, s=1.0: ((x - cx) / (rx * s)) ** 2 + ((y - cy) / (ry * s)) ** 2 <= 1
    box = (int(cx - rx - 12 * k), int(cy - ry - 30 * k), int(cx + rx + 12 * k), int(cy + ry + 12 * k))
    ringcells = [[(int(cx + math.cos(i / 48 * math.tau) * rx + dx), int(cy + math.sin(i / 48 * math.tau) * ry + dy)) for dx in range(-2 * int(k), 2 * int(k) + 1) for dy in range(-2 * int(k), 2 * int(k) + 1)] for i in range(48)]
    diag = lambda x, y: abs(abs(math.atan2((y - cy) / ry, (x - cx) / rx)) % (math.pi / 2) - math.pi / 4) < 0.3  # 네 귀 화살표가 서는 방향
    band = [(x, y) for y in range(int(cy - ry * 0.3), box[3]) for x in range(box[0], box[2]) if not inside(x, y, 1 + 3 / R0) and inside(x, y, 1 + 8 / R0) and not diag(x, y)]
    core = [(x, y) for y in range(box[1], box[3]) for x in range(box[0], box[2]) if inside(x, y, 0.85)]
    for name, col in MATS + [('friendly', '#e0b048')]:
        w = {'r': R0, 'col': col}
        if name == 'friendly': w.update(friendly=1, src='call')
        _, a50 = shot(pg, dt=0, k=0.5, w=w); _, b50 = shot(pg, dt=0.5, k=0.5, w=w); _, a95 = shot(pg, dt=0, k=0.95, w=w); _, c95 = shot(pg, dt=1 / 16, k=0.95, w=w)
        _, l1 = shot(pg, dt=0, k=0.3, w=w, low=1); _, l2 = shot(pg, dt=0.5, k=0.3, w=w, low=1)
        m, d = diffmask(base0, a50); mp = m.load(); px = a50.load()
        hit = sum(1 for cells in ringcells if any(mp[c] for c in cells)); red = sum(1 for cells in ringcells if any(isred(px[c]) for c in cells))
        ok(hit >= 44, f'{name}: 테가 진짜 범위 위 {hit}/48곳에서만 보임')
        spill = sum(1 for q in band if mp[q]) / max(1, len(band)); ok(spill <= 0.05, f'{name}: 범위 밖으로 {spill:.0%} 나감')
        _, d95 = diffmask(base0, a95); dp, d9 = d.load(), d95.load(); s50 = sum(dp[q] for q in core); s95 = sum(d9[q] for q in core)
        ok(s95 >= s50 * 1.15, f'{name}: 진행 95%의 속이 50%보다 뚜렷하지 않음 ({s95 / max(1, s50):.2f}배)')
        if name == 'friendly': ok(red <= 4, f'{name}: 아군 예고의 테가 붉음 ({red}/48)')
        else:
            mb, _ = diffmask(a95, c95, 30); mbp = mb.load(); bl = sum(1 for cells in ringcells if any(mbp[c] for c in cells)); ok(bl >= 30, f'{name}: 터지기 직전에 테가 깜빡이지 않음 ({bl}/48)')
            mv, _ = diffmask(a50.crop(box), b50.crop(box)); bs, _ = diffmask(base0.crop(box), base1.crop(box)); moved = sum(1 for v in mv.tobytes() if v) - sum(1 for v in bs.tobytes() if v)
            ok(moved >= 8 * k * k or name in ('crack', 'frost'), f'{name}: 장식이 거의 안 움직임 ({moved}점)')  # 금과 결정은 진행도로만 자란다
        lv, _ = diffmask(l1.crop(box), l2.crop(box)); bs, _ = diffmask(base0.crop(box), base1.crop(box)); lm = sum(1 for v in lv.tobytes() if v) - sum(1 for v in bs.tobytes() if v)
        ok(lm <= 4 * k * k, f'{name}: 절약 모드에서 움직임 ({lm}점)')
        sheet.append((name, a50.crop(box), a95.crop(box), l1.crop(box)))
        print(f'{name:9s} 테 {hit}/48 · 붉은 테 {red}/48 · 밖 {spill:.1%} · 95%/50% {s95 / max(1, s50):.2f}배 · 절약 움직임 {lm}')
    # 줄 모양(오른쪽으로 곧게): 띠는 x 0..LEN, y ±WID/2
    x0, x1, yt, yb = cx, cx + LEN * k, cy - WID / 2 * k, cy + WID / 2 * k; lbox = (int(x0 - 10 * k), int(yt - 12 * k), int(x1 + 10 * k), int(yb + 12 * k))
    for name, col in [('line-crack', '#ff3a2a'), ('line-ember', '#ff7a1a'), ('line-frost', '#7fc0ff')]:
        w = {'kind': 'line', 'a': 0, 'len': LEN, 'w': WID, 'col': col}
        _, a50 = shot(pg, dt=0, k=0.5, w=w); _, b50 = shot(pg, dt=0.3, k=0.5, w=w); _, a95 = shot(pg, dt=0, k=0.95, w=w)
        m, d = diffmask(base0, a50); mp = m.load(); cols = [int(x0 + (i + 0.5) / 40 * (x1 - x0)) for i in range(40)]
        top = sum(1 for x in cols if any(mp[x, int(yt + dy)] for dy in range(-int(k), 2 * int(k) + 1))); bot = sum(1 for x in cols if any(mp[x, int(yb + dy)] for dy in range(-2 * int(k), int(k) + 1)))
        ok(top >= 36 and bot >= 36, f'{name}: 양옆 실선이 끊김 (위 {top}/40 · 아래 {bot}/40)')
        out = [(x, y) for y in range(lbox[1], lbox[3]) for x in range(lbox[0], lbox[2]) if (y < yt - 3 * k or y > yb + 3 * k or x < x0 - 3 * k or x > x1 + 3 * k)]
        spill = sum(1 for q in out if mp[q]) / max(1, len(out)); ok(spill <= 0.05, f'{name}: 띠 밖으로 {spill:.0%} 나감')
        half = lambda im, lo, hi: sum(diffmask(base0, im)[1].crop((int(x0 + lo * (x1 - x0)), int(yt + 2 * k), int(x0 + hi * (x1 - x0)), int(yb - 2 * k))).tobytes())
        ok(half(a95, 0.6, 0.9) >= half(a50, 0.6, 0.9) * 1.1, f'{name}: 진행도만큼 차오르지 않음')
        mv, _ = diffmask(a50.crop(lbox), b50.crop(lbox)); moved = sum(1 for v in mv.tobytes() if v); ok(moved >= 20 * k * k, f'{name}: 긁힌 자국·화살표가 흐르지 않음 ({moved}점)')
        sheet.append((name, a50.crop(lbox).resize((box[2] - box[0], box[3] - box[1])), a95.crop(lbox).resize((box[2] - box[0], box[3] - box[1])), b50.crop(lbox).resize((box[2] - box[0], box[3] - box[1]))))
        print(f'{name:10s} 실선 위 {top}/40 아래 {bot}/40 · 밖 {spill:.1%} · 움직임 {moved}')
    if errs: fails.append('페이지 오류: ' + str(errs[:2]))
    br.close()
if OUT and sheet:
    os.makedirs(OUT, exist_ok=True); w, h = sheet[0][1].size; cols = 5
    for idx, tag in ((1, 'k50'), (2, 'k95'), (3, 'low')):
        im = Image.new('RGB', (cols * (w + 6), math.ceil(len(sheet) / cols) * (h + 6)), '#e0b048')
        for i, s in enumerate(sheet): im.paste(s[idx], ((i % cols) * (w + 6), (i // cols) * (h + 6)))
        im.save(os.path.join(OUT, f'warn_looks_{tag}.png'))
if fails: print(f'FAIL warn_looks ({len(fails)})\n  ' + '\n  '.join(fails[:40])); sys.exit(1)
print(f'PASS warn_looks (둥근 {len(MATS)}가지 + 아군 예고 + 줄 모양 3가지)')
