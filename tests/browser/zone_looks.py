"""v0.49 장판의 새 그림을 진짜 브라우저에서 픽셀로 잰다(설계 docs/superpowers/specs/2026-12-24-zone-visuals-design.md).
재질마다 반지름 40짜리 장판 하나를 빈 바닥에 놓고, 같은 순간의 「장판 없는 화면」과 견준다.
 1 보인다 · 2 진짜 범위 위에 선이 있다 · 3 범위 밖(옆·아래)으로 나가지 않는다 · 4 장식이 움직이고 절약 모드에서는 멈춘다 · 5 깔릴 때 작고 끝날 때 옅다
 6 색이 갈린다(v0.62): 비소 연기와 독 웅덩이, 비소 연기와 의사가 함께 보는 다른 장판(열 막의 바닥, 분위기를 켠 채로)
쓰는 법: python3 tests/browser/zone_looks.py [그림폴더]   (그림폴더를 주면 재질 견본판을 남긴다)"""
import sys, os, math, base64, io
from playwright.sync_api import sync_playwright
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from color_gap import gap
OUT = sys.argv[1] if len(sys.argv) > 1 else None
GAME = 'file://' + os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..', 'index.html'))
MATS = [('poison', {'kind': 'pool', 'src': 'toxpool', 'col': '#7a3aa0'}), ('meadow', {'kind': 'herb', 'src': 'physic', 'col': '#7fd07f', 'heal': 1}),
        ('ember', {'kind': 'fire', 'src': 'cautery', 'col': '#ff9a4a'}), ('smoke', {'src': 'arsenic', 'col': '#a070d0'}), ('tonic', {'src': 'reagent', 'col': '#8fe0e8', 'heal': 1}),
        ('ink', {'src': 'quill', 'col': '#2a2228'}), ('star', {'src': 'call', 'col': '#c8402c'}), ('gust', {'kind': 'gust', 'src': 'pet:falcon', 'col': '#bfe0ff'}),
        ('trapfield', {'kind': 'rice', 'src': 'trap', 'col': '#efe6d2'}), ('leadrain', {'kind': 'arrows', 'src': 'leadrain', 'col': '#c9a06a'}), ('sinkhole', {'src': 'sinkhole', 'col': '#a8804a'}), ('plain', {'kind': 'nosuch', 'src': 'nosuch', 'col': '#5ac8d8'}),
        ('lens', {'kind': 'flag', 'src': 'fivetripods', 'col': '#d04030'}), ('confetti', {'kind': 'petal', 'src': 'confettirain', 'col': '#ff9ac0'})]  # v0.49 사진사 · 곡예사
R0, MAXL = 40, 8
SETUP = """()=>{window.requestAnimationFrame=()=>0;meta.set.story=false;meta.set.nums=false;meta.set.shake=false;meta.set.vfx='off';meta.set.perf='high';applyPerf();
 newGame('professor',null,0,'normal','normal',7);G.queue.length=0;show(null);G.enemies.length=0;G.weapons.length=0;G.projs.length=0;G.gems.length=0;G.fx.length=0;G.zones.length=0;G.P.hp=G.P.maxHp=1e9;
 document.querySelector('#toast').innerHTML='';window.__T0=G.time;
 window.__shot=(o)=>{G.time=window.__T0+(o.dt||0);G.zones.length=0;G.ezones.length=0;G.scars=[];G.fx.length=0;LOW=!!o.low;if(o.ez)G.ezones.push(Object.assign({x:G.P.x-70,y:G.P.y+10,r:%d,dmg:5,max:%d,life:o.life},o.ez));if(o.z)G.zones.push(Object.assign({x:G.P.x-70,y:G.P.y+10,r:%d,dmg:1,tick:0.5,tt:0,heal:0,max:%d,life:o.life},o.z));render();LOW=false;
  const c=document.getElementById('game'),k=c.width/W;return {k,cx:(G.P.x-70-RCX)*k,cy:(G.P.y+10-RCY)*k};};
 window.__grab=()=>{const c=document.getElementById('game');return c.toDataURL('image/png');};}""" % (R0, MAXL, R0, MAXL)
def shot(pg, **o):
    info = pg.evaluate("(o)=>__shot(o)", o); png = base64.b64decode(pg.evaluate("__grab()").split(',')[1])
    from PIL import Image
    return info, Image.open(io.BytesIO(png)).convert('RGB')
def diffmask(a, b, thr=14):
    from PIL import ImageChops
    r, g, bl = ImageChops.difference(a, b).split(); d = ImageChops.lighter(ImageChops.lighter(r, g), bl)  # 세 색 가운데 가장 크게 바뀐 값(파란 장판도 재도록)
    return d.point(lambda v: 255 if v > thr else 0), d
fails, sheet = [], []
def ok(c, m):
    if not c: fails.append(m)
with sync_playwright() as p:
    br = p.chromium.launch(); ctx = br.new_context(viewport={'width': 960, 'height': 600}, locale='ko-KR'); ctx.route('**/fonts.g*/**', lambda r: r.abort())
    pg = ctx.new_page(); errs = []; pg.on('pageerror', lambda e: errs.append(str(e)))
    pg.goto(GAME); pg.wait_for_timeout(500); pg.evaluate(SETUP)
    i0, base0 = shot(pg, dt=0); _, base1 = shot(pg, dt=0.5)
    k, cx, cy = i0['k'], i0['cx'], i0['cy']; rx, ry = R0 * k, R0 * 0.75 * k
    inside = lambda x, y, s=1.0: ((x - cx) / (rx * s)) ** 2 + ((y - cy) / (ry * s)) ** 2 <= 1
    box = (int(cx - rx - 12 * k), int(cy - ry - 30 * k), int(cx + rx + 12 * k), int(cy + ry + 12 * k)); area = math.pi * rx * ry
    ref_vis = None
    for name, z in MATS:
        _, mid = shot(pg, dt=0, z=z, life=4); _, mid2 = shot(pg, dt=0.5, z=z, life=3.5); _, born = shot(pg, dt=0, z=z, life=MAXL - 0.05); _, dying = shot(pg, dt=0, z=z, life=0.1)
        _, low1 = shot(pg, dt=0, z=z, life=4, low=1); _, low2 = shot(pg, dt=0.5, z=z, life=3.5, low=1)
        m, d = diffmask(base0, mid); mp = m.load(); dp = d.load()
        # 1 보인다: 타원 안에서 바뀐 점의 비율
        ins = [(x, y) for y in range(box[1], box[3]) for x in range(box[0], box[2]) if inside(x, y)]
        vis = sum(1 for x, y in ins if mp[x, y]) / len(ins)
        thin = name in ('trapfield', 'leadrain'); need = 0.12 if thin else 0.3 if name in ('smoke', 'star', 'gust', 'meadow') else 0.45  # 덫밭·납탄 비는 괴물이 보이게 바탕을 일부러 옅게 깐다
        ok(vis >= need, f'{name}: 장판 안에서 바뀐 점이 적음 {vis:.0%} (기준 {need:.0%})')
        # 2 진짜 범위 위에 선: 타원 둘레 48곳의 작은 칸
        hit = 0
        for i in range(48):
            a = i / 48 * math.tau; px, py = cx + math.cos(a) * rx, cy + math.sin(a) * ry; q = max(2, int(3 * k))
            if any(mp[int(px + dx), int(py + dy)] for dx in range(-q, q + 1) for dy in range(-q, q + 1)): hit += 1
        ok(hit >= 34, f'{name}: 진짜 범위 위의 선이 {hit}/48곳에서만 보임')
        # 3 범위 밖(옆·아래) 3~8칸 띠
        band = [(x, y) for y in range(int(cy - ry * 0.3), box[3]) for x in range(box[0], box[2]) if not inside(x, y, 1 + 3 / R0) and inside(x, y, 1 + 8 / R0)]
        spill = sum(1 for x, y in band if mp[x, y]) / max(1, len(band))
        ok(spill <= 0.05, f'{name}: 범위 밖으로 {spill:.0%} 나감')
        # 4 움직인다 / 절약 모드에서는 멈춘다
        mv, _ = diffmask(mid.crop(box), mid2.crop(box)); bs, _ = diffmask(base0.crop(box), base1.crop(box))
        moved = sum(1 for v in mv.tobytes() if v) - sum(1 for v in bs.tobytes() if v)
        ok(moved >= 12 * k * k, f'{name}: 0.5초 사이 장식이 거의 안 움직임 ({moved}점)')
        lv, _ = diffmask(low1.crop(box), low2.crop(box)); lmoved = sum(1 for v in lv.tobytes() if v) - sum(1 for v in bs.tobytes() if v)
        ok(lmoved <= 4 * k * k, f'{name}: 절약 모드에서 장식이 움직임 ({lmoved}점)')
        lm, _ = diffmask(base0, low1); lmp = lm.load(); lvis = sum(1 for x, y in ins if lmp[x, y]) / len(ins)
        ok(lvis >= (0.08 if thin else 0.25), f'{name}: 절약 모드에서 얼룩이 안 보임 {lvis:.0%}')
        # 5 깔릴 때 작다 / 끝날 때 옅다
        bm, _ = diffmask(base0, born); bmp = bm.load(); bvis = sum(1 for x, y in ins if bmp[x, y]) / len(ins)
        ok(bvis <= vis * 0.6, f'{name}: 깔린 직후가 이미 다 자람 ({bvis:.0%} / {vis:.0%})')
        _, dd = diffmask(base0, dying); ddp = dd.load(); s_mid = sum(dp[x, y] for x, y in ins); s_die = sum(ddp[x, y] for x, y in ins)
        ok(s_die <= s_mid * 0.6, f'{name}: 끝나기 직전이 옅어지지 않음 ({s_die / max(1, s_mid):.0%})')
        sheet.append((name, mid.crop(box), low1.crop(box), born.crop(box)))
        print(f'{name:10s} 보임 {vis:.0%} · 범위선 {hit}/48 · 밖 {spill:.1%} · 움직임 {moved} · 절약 {lvis:.0%}/{lmoved} · 깔림 {bvis:.0%} · 끝 {s_die / max(1, s_mid):.0%}')
    # ---------- v0.49 괴물 장판: 색으로 고른 재질 ----------
    EM = [('e-poison', {'col': '#7fa040'}), ('e-ember', {'col': '#ff7a2a'}), ('e-blood', {'col': '#a01c2c'}), ('e-smoke', {'col': '#7a3aa0'}), ('e-frost', {'col': '#bfe0ff'}),
          ('e-fog', {'col': '#8a8a9a', 'slow': 1, 'dmg': 0}), ('e-spark', {'col': '#ffe060'}), ('e-slowfrost', {'col': '#7ae0ff', 'slow': 1, 'dmg': 0}),
          ('e-water', {'col': '#3a7ab0'}), ('e-blaze', {'col': '#2a6aff'})]
    for name, z in EM:
        _, mid = shot(pg, dt=0, ez=z, life=4); _, mid2 = shot(pg, dt=0.5, ez=z, life=3.5); _, low1 = shot(pg, dt=0, ez=z, life=4, low=1); _, low2 = shot(pg, dt=0.5, ez=z, life=3.5, low=1)
        m, d = diffmask(base0, mid); mp = m.load(); px = mid.load(); hit = red = 0
        for i in range(48):
            a = i / 48 * math.tau; qx, qy = cx + math.cos(a) * rx, cy + math.sin(a) * ry; q = max(2, int(2 * k)); cells = [(int(qx + dx), int(qy + dy)) for dx in range(-q, q + 1) for dy in range(-q, q + 1)]
            if any(mp[c] for c in cells): hit += 1
            if any(px[c][0] > 140 and px[c][0] > px[c][1] + 70 and px[c][0] > px[c][2] + 70 for c in cells): red += 1
        ok(hit >= 40, f'{name}: 진짜 범위 위의 테가 {hit}/48곳에서만 보임')
        if z.get('slow'): ok(red <= 6, f'{name}: 느려지기만 하는 장판인데 테가 붉음 ({red}/48)')
        else: ok(red >= 40, f'{name}: 피해 장판의 테가 붉지 않음 ({red}/48)')
        band = [(x, y) for y in range(int(cy - ry * 0.3), box[3]) for x in range(box[0], box[2]) if not inside(x, y, 1 + 3 / R0) and inside(x, y, 1 + 8 / R0)]
        spill = sum(1 for x, y in band if mp[x, y]) / max(1, len(band)); ok(spill <= 0.05, f'{name}: 범위 밖으로 {spill:.0%} 나감')
        ins = [(x, y) for y in range(box[1], box[3]) for x in range(box[0], box[2]) if inside(x, y)]; vis = sum(1 for x, y in ins if mp[x, y]) / len(ins); ok(vis >= 0.4, f'{name}: 안 보임 {vis:.0%}')
        mv, _ = diffmask(mid.crop(box), mid2.crop(box)); bs, _ = diffmask(base0.crop(box), base1.crop(box)); moved = sum(1 for v in mv.tobytes() if v) - sum(1 for v in bs.tobytes() if v)
        ok(moved >= 12 * k * k, f'{name}: 장식이 거의 안 움직임 ({moved}점)')
        lv, _ = diffmask(low1.crop(box), low2.crop(box)); lmoved = sum(1 for v in lv.tobytes() if v) - sum(1 for v in bs.tobytes() if v); ok(lmoved <= 4 * k * k, f'{name}: 절약 모드에서 움직임 ({lmoved}점)')
        sheet.append((name, mid.crop(box), low1.crop(box), mid2.crop(box)))
        print(f'{name:12s} 보임 {vis:.0%} · 테 {hit}/48 · 붉은 테 {red}/48 · 밖 {spill:.1%} · 움직임 {moved} · 절약 움직임 {lmoved}')
    # ---------- v0.62 색이 갈리는가 ---------- 비소 연기와 독 웅덩이가 둘 다 보라라 겹치면 구별되지 않았다(색 차이 11). 안쪽 색의 평균끼리 견준다
    D = dict(MATS); E = dict(EM); near = {}
    def mean(im):
        px = im.load(); c = [px[x, y] for y in range(int(cy - ry * 0.75), int(cy + ry * 0.75) + 1, 2) for x in range(int(cx - rx * 0.75), int(cx + rx * 0.75) + 1, 2) if inside(x, y, 0.75)]; return [sum(v[i] for v in c) / len(c) for i in range(3)]
    for st in range(10):
        pg.evaluate("(st)=>{meta.set.vfx='on';newGame('doctor',null,0,'normal','normal',7);G.queue.length=0;show(null);G.stage=st;G.enemies.length=0;G.weapons.length=0;G.P.hp=G.P.maxHp=1e9;document.querySelector('#toast').innerHTML='';window.__T0=G.time;}", st)
        see = lambda **o: mean(shot(pg, dt=0, life=4, **o)[1]); smoke = see(z=D['smoke']); lo = see(z=D['smoke'], low=1)
        for tag, a, q in [('독 웅덩이', smoke, see(z=D['poison'])), ('독 웅덩이(절약)', lo, see(z=D['poison'], low=1))] + [(n, smoke, see(z=D[n])) for n in ('meadow', 'ember', 'tonic', 'star', 'gust')] + [(n, smoke, see(ez=E[n])) for n in E]:
            near[tag] = min(near.get(tag, (99, 0)), (gap(a, q), st + 1))
    for tag, need in [('독 웅덩이', 25), ('독 웅덩이(절약)', 18)] + [(n, 10) for n in near if '웅덩이' not in n]:
        ok(near[tag][0] >= need, f'비소 연기와 {tag}: 색 차이 {near[tag][0]:.0f} (제{near[tag][1]}막, 기준 {need})')
    print('비소 연기와의 색 차이(열 막에서 가장 가까운 값) ' + ' · '.join(f'{t} {v[0]:.0f}' for t, v in near.items()))
    if errs: fails.append('페이지 오류: ' + str(errs[:2]))
    br.close()
if OUT and sheet:
    from PIL import Image
    os.makedirs(OUT, exist_ok=True); w, h = sheet[0][1].size; cols = 4
    for idx, tag in ((1, 'mid'), (2, 'low'), (3, 'born')):
        im = Image.new('RGB', (cols * (w + 6), math.ceil(len(sheet) / cols) * (h + 6)), '#e0b048')
        for i, s in enumerate(sheet): im.paste(s[idx], ((i % cols) * (w + 6), (i // cols) * (h + 6)))
        im.save(os.path.join(OUT, f'zone_looks_{tag}.png'))
if fails: print(f'FAIL zone_looks ({len(fails)})\n  ' + '\n  '.join(fails[:40])); sys.exit(1)
print(f'PASS zone_looks (퇴마사 재질 {len(MATS)}가지 · 괴물 재질 {len(EM)}가지)')
