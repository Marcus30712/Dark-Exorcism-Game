"""시작 화면(PC · 휴대폰)과 선술집의 그림을 다시 그려 src/js/10a0_tavern_data.js · 12h_title_data.js 를 만든다 (v0.71).
쓰는 법: python3 tools/scenes/build_ui.py <pixelcore 저장소>     끝나면 python3 build.py. 필요한 것은 build.py(이 폴더)와 같다.
- 시작 화면은 땅 위의 풍경만 그려 하늘을 비우고, 깜빡이는 창 · 굴뚝 · 가스등의 자리를 함께 적는다(info.mjs). 하늘 · 달 · 별은 게임이 그린다.
- 구름과 안개는 여기서 만든 이어지는 띠를 게임이 흘려 보낸다."""
import sys, json, io, base64, subprocess
import numpy as np
from PIL import Image
from build import Studio, HERE, FIRE
JS = HERE.parents[1] / 'src' / 'js'

def b64(im):
    b = io.BytesIO(); im.save(b, 'PNG', optimize=True); return base64.b64encode(b.getvalue()).decode()

def pal_png(rgb, mask=None):
    """색 표가 있는 PNG. mask가 0인 칸은 비운다(표의 0번)"""
    a = np.asarray(rgb).reshape(-1, 3); h, w = np.asarray(rgb).shape[:2]; m = np.ones(len(a), bool) if mask is None else mask.reshape(-1) > 0
    u, inv = np.unique(a[m], axis=0, return_inverse=True); off = 0 if mask is None else 1
    if len(u) + off > 256: raise SystemExit(f'색이 너무 많음 {len(u)}')
    i = np.zeros(len(a), np.uint8); i[m] = inv.reshape(-1) + off; p = Image.fromarray(i.reshape(h, w)); p.putpalette(bytes(3 * off) + u.astype(np.uint8).tobytes())
    if off: p.info['transparency'] = 0
    return p

def noise(w, h, cx, cy, seed, skew=0):
    """가로로 이어지는 매끈한 얼룩(0~1). cx는 w를 나누는 수"""
    r = np.random.default_rng(seed).random((int(h / cy) + 3, w // cx)); y, x = np.mgrid[0:h, 0:w].astype(float); x += y * skew
    u, v = x / cx, y / cy; i, j = np.floor(u).astype(int), np.floor(v).astype(int); f, g = u - i, v - j; f, g = f * f * (3 - 2 * f), g * g * (3 - 2 * g); n = r.shape[1]
    q = lambda a, b: r[b, a % n]
    return (q(i, j) * (1 - f) + q(i + 1, j) * f) * (1 - g) + (q(i, j + 1) * (1 - f) + q(i + 1, j + 1) * f) * g

def clouds():
    w, h = 480, 130; n = noise(w, h, 48, 7, 11, .7) * .65 + noise(w, h, 16, 4, 12) * .35; y = np.mgrid[0:h, 0:w][0]
    e = n - (.60 + .0022 * abs(y - h * .4) + .25 * np.clip(1 - np.minimum(y, h - 1 - y) / 14, 0, 1))  # 띠의 위아래 끝에서는 구름이 저절로 사그라든다
    m = e > 0; out = []
    for thin, thick in (((36, 34, 62), (24, 24, 48)), ((154, 140, 152), (90, 82, 114))):
        a = np.zeros((h, w, 3), np.uint8); a[:] = thick; a[e < .035] = thin; out.append(b64(pal_png(a, m)))
    return w, h, out

def mist():
    w, h = 240, 34; B = np.array([[0, 8, 2, 10], [12, 4, 14, 6], [3, 11, 1, 9], [15, 7, 13, 5]]) / 16.; y, x = np.mgrid[0:h, 0:w]
    n = noise(w, h, 40, 7, 5) * .6 + noise(w, h, 12, 4, 6) * .4; e = (n - .38) * 2.2 * np.sin(np.pi * (y + .5) / h)
    m = e > B[y % 4, x % 4] * .5 + .12; a = np.zeros((h, w, 3), np.uint8); a[:] = (140, 138, 176); return w, h, b64(pal_png(a, m))

def main():
    if len(sys.argv) < 2: raise SystemExit(__doc__)
    I = json.loads(subprocess.run(['node', HERE / 'info.mjs'], check=True, capture_output=True, text=True).stdout); im = {}
    with Studio(sys.argv[1]) as st:
        for k, n in (('tpc', 64), ('tm', 64), ('tav', 84)): im[k] = np.asarray(Image.open(st.draw(k, FIRE + I[k]['flat'], n)).convert('RGB')); print(k, im[k].shape, flush=True)
    art = []
    for k, name in (('tpc', 'pc'), ('tm', 'm')):
        w, h = I[k]['size']; mask = np.frombuffer(base64.b64decode(I[k]['mask']), np.uint8).reshape(h, w); q = I[k]['info']
        art.append(f"  {name}: {{w: {w}, h: {h}, base: {q['base']}, win: {json.dumps(q['win'])}, smoke: {json.dumps(q['smoke'])}, lamp: {json.dumps(q['lamp'])},\n    png: '{b64(pal_png(im[k], mask))}'}}")
    cw, ch, (dark, lit) = clouds(); mw, mh, mi = mist()
    (JS / '12h_title_data.js').write_text("/* 시작 화면의 그림. tools/scenes/build_ui.py 가 만든다. 손으로 고치지 않는다. base = 지평선에서 그림 아래까지 */\nconst TITLE_ART = {\n" + ',\n'.join(art)
        + f",\n  cloud: {{w: {cw}, h: {ch}, png: '{dark}', lit: '{lit}'}},\n  mist: {{w: {mw}, h: {mh}, png: '{mi}'}}\n}};\n", encoding='utf8')
    (JS / '10a0_tavern_data.js').write_text(f"/* 선술집의 그림(168×84). tools/scenes/build_ui.py 가 만든다. 손으로 고치지 않는다 */\nconst TAV_PNG = '{b64(pal_png(im['tav']))}';\n", encoding='utf8')
    print('→', *[f'{f} {(JS / f).stat().st_size}' for f in ('12h_title_data.js', '10a0_tavern_data.js')])

if __name__ == '__main__': main()
