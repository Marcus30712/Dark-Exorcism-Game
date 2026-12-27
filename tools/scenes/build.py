"""막 이야기의 배경 그림 23장을 다시 그려 src/js/09c1_scene_data.js 를 만든다 (v0.70).
쓰는 법: python3 tools/scenes/build.py <pixelcore 저장소> [이름표 …]     예: … ~/pixelcore 0s 9e
  - 이름표를 적으면 그 그림만 다시 그리고 나머지는 지금 것을 그대로 둔다. 끝나면 python3 build.py
  - pixelcore: https://github.com/xikhar/pixelcore (MIT, 0.3.0 = 8c77ab4). 엔진은 이 저장소에도 게임에도 넣지 않는다.
  - 필요한 것: node 22, 크롬(playwright), numpy · scipy · Pillow. 한 장에 10~20초.
그리는 순서: 빛만 계산한 그림(prelut) → 거기서 색 84가지 안팎을 고름 → 그 색으로 다시 그림 → 색 표가 있는 PNG로 줄임(색은 그대로)."""
import sys, os, json, re, io, base64, shutil, subprocess, tempfile, pathlib
import numpy as np
from PIL import Image
from scipy.cluster.vq import kmeans2
HERE = pathlib.Path(__file__).resolve().parent; DATA = HERE.parents[1] / 'src' / 'js' / '09c1_scene_data.js'
KEYS = [f'{a}{k}' for a in range(10) for k in 'se'] + ['n1', 'n2', 'n3']
# 고르기에서 빠지기 쉬운 색(불씨 · 달 · 하늘)은 늘 넣는다
FIRE = [0xff4a30, 0xc23a28, 0x7a2622, 0xfff2c0, 0xffd884, 0xffc05a, 0xe09040]; MOON = [0x9a927e, 0xb8ae94, 0xd2c8ac, 0xe8dfc2, 0xfaf3da]
MORE = {'0s': [0x0c1222, 0x111a2e, 0x18233a, 0x223048, 0x304056, 0x425264], '0e': MOON + [0xf0fff0, 0xe0ffc8, 0xa8f0a0], '9s': MOON + [0xe8e6e0, 0xd2d0ce, 0xb4b2b6],
        '1s': MOON + [0x14142e, 0x1e1a3e, 0x2e2450, 0x46305e, 0x663e68, 0x8a4e6a, 0xb0656a, 0xd08468, 0xe8a878]}

def lab(c):
    l = np.where(c > .04045, ((c + .055) / 1.055) ** 2.4, c / 12.92)
    m = l @ np.array([[.4122214708, .2119034982, .0883024619], [.5363325363, .6806995451, .2817188376], [.0514459929, .1073969566, .6299787005]])
    return np.cbrt(m) @ np.array([[.2104542553, 1.9779984951, .0259040371], [.793617785, -2.428592205, .7827717662], [-.0040720468, .4505937099, -.808675766]])

def palette(png, n=84):
    a = np.asarray(Image.open(png).convert('RGB')).reshape(-1, 3)
    u, cnt = np.unique(a.astype(int), axis=0, return_counts=True); L = lab(u / 255.) * [1, 2, 2]
    w = cnt ** .4; idx = np.random.default_rng(1).choice(len(u), min(60000, len(u) * 4), p=w / w.sum())
    C, lb = kmeans2(L[idx], n, minit='++', seed=2, iter=30); P = []
    for i in range(n):
        s = idx[lb == i]
        if len(s): r, g, b = u[s[np.argmin(((L[s] - C[i]) ** 2).sum(1))]]; P.append(int(r) << 16 | int(g) << 8 | int(b))
    return P

def pack(png):
    a = np.asarray(Image.open(png).convert('RGB')); u, inv = np.unique(a.reshape(-1, 3), axis=0, return_inverse=True)
    if a.shape != (200, 200, 3) or len(u) > 256: raise SystemExit(f'{png}: 크기나 색 수가 다름 {a.shape} {len(u)}')
    p = Image.fromarray(inv.reshape(200, 200).astype(np.uint8)); p.putpalette(u.astype(np.uint8).tobytes()); b = io.BytesIO(); p.save(b, 'PNG', optimize=True)
    return base64.b64encode(b.getvalue()).decode()

def read():
    return dict(re.findall(r"^  '?(\w+)'?: '([^']+)'", DATA.read_text(encoding='utf8'), re.M)) if DATA.exists() else {}

def write(D):
    miss = [k for k in KEYS if k not in D]
    if miss: raise SystemExit(f'빠진 그림 {miss}')
    DATA.write_text("/* 막 이야기의 배경 그림 23장(200×200칸 PNG). tools/scenes/build.py 가 만든다. 손으로 고치지 않는다 */\nconst SCENE_PNG = {\n" + ',\n'.join(f"  '{k}': '{D[k]}'" for k in KEYS) + '\n};\n', encoding='utf8')

class Studio:
    """pixelcore 작업 폴더를 임시로 차리고 장면을 한 장씩 그린다(build_ui.py도 쓴다)"""
    def __init__(s, repo, port=8197):
        s.S = pathlib.Path(repo).resolve() / 'skills' / 'pixelcore'; s.port = port; s.W = pathlib.Path(tempfile.mkdtemp()) / 'work'
    def __enter__(s):
        subprocess.run(['node', s.S / 'scripts/new-project.mjs', s.W, '--kind', 'still', '--size', '200x200'], check=True, stdout=subprocess.DEVNULL)
        for f in [*HERE.glob('*.js'), HERE / 'sprites.json']: shutil.copy(f, s.W)
        s.srv = subprocess.Popen(['node', s.S / 'scripts/serve.mjs', '--port', str(s.port)], cwd=s.W, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL); return s
    def __exit__(s, *_): s.srv.terminate(); s.srv.wait(); shutil.rmtree(s.W.parent, ignore_errors=True)
    def shot(s, k, view, out):
        r = subprocess.run(['node', s.S / 'scripts/shot.mjs', f'index.html?s={k}', '--out', out, '--view', view, '--t', '0'], cwd=s.W, env={**os.environ, 'PX_PORT': str(s.port)}, capture_output=True, text=True)
        if not (s.W / out).exists(): raise SystemExit(f'{k} 그리기 실패\n' + (r.stdout + r.stderr)[-1500:])
        return s.W / out
    def draw(s, k, more, n=84):
        """빛만 계산한 그림에서 색을 골라 그 색으로 다시 그린 PNG의 자리"""
        (s.W / f'pal_{k}.json').write_text(json.dumps(sorted(set(palette(s.shot(k, 'prelut', f'{k}_light.png'), n) + more)))); return s.shot(k, 'final', f'{k}.png')

def main():
    if len(sys.argv) < 2: raise SystemExit(__doc__)
    want = sys.argv[2:] or KEYS; D = read()
    if [k for k in want if k not in KEYS]: raise SystemExit(f'모르는 이름표. 쓸 수 있는 것: {" ".join(KEYS)}')
    with Studio(sys.argv[1]) as st:
        for k in want:
            D[k] = pack(st.draw(k, FIRE + MORE.get(k, MOON))); print(k, len(D[k]) * 3 // 4, '바이트', flush=True)
            if all(q in D for q in KEYS): write(D)   # 도중에 멈춰도 그린 것은 남는다
    write(D); print('→', DATA.relative_to(HERE.parents[1]))

if __name__ == '__main__': main()
