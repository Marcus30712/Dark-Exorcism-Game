#!/usr/bin/env python3
"""괴물 도감 카드의 배경 열한 장(v0.76)을 색을 줄여 src/js/10c0_dogam_data.js로 만든다.
  python3 tools/scenes/bestiary_bg.py [그림을 볼 폴더]   → python3 build.py      (numpy, Pillow)
원본은 tools/scenes/bestiary/bg-*.png(180×149칸, 줄이기 전의 색)다. v0.66의 첫 도감 책자에서 도트로 뽑았다(그림 한 칸이 6점이라 그대로 되돌아왔다. 뽑던 코드는 v0.83까지의 이 파일에 있다).
 1~10  막의 풍경
 4w    부두를 뺀 제4막의 바다(물속 괴물의 배경): 물속 괴물의 세 쪽을 겹쳐 괴물이 가리지 않은 칸을 모은 것
책자는 이제 거꾸로 이 풍경과 게임에서 만든다(tools/bestiary.py, v0.84)."""
import base64, io, pathlib, sys
import numpy as np
from PIL import Image
ROOT = pathlib.Path(__file__).resolve().parents[2]
ART, OUT = pathlib.Path(__file__).resolve().parent / 'bestiary', ROOT / 'src/js/10c0_dogam_data.js'
SINK = {1: '#0a0b16', 2: '#120a18', 3: '#090b1b', 4: '#060f12', 5: '#080e0f', 6: '#0e0b07', 7: '#06112a', 8: '#080a14', 9: '#0a080e', 10: '#0d0717'}  # 글이 놓이는 바탕
ROWS, COLORS = 149, 64

page = lambda k: np.asarray(Image.open(ART / f'bg-{k}.png').convert('RGB')).astype(int)

def pack(a, n=COLORS):
    """색을 n가지로 줄인 PNG. 넓이로만 고르면 등대의 붉은 띠처럼 좁지만 튀는 색이 사라지므로, 고른 색에서 가장 먼 색을 하나씩 더한 뒤 다듬는다"""
    im = Image.fromarray(a[:ROWS].astype('uint8')); v = a[:ROWS].reshape(-1, 3); u, c = np.unique(v, axis=0, return_counts=True); far = lambda pal: ((u[:, None] - pal[None]) ** 2).sum(2)
    m = n * 3 // 4; pal = np.unique(np.array(im.quantize(m, dither=Image.Dither.NONE).getpalette()[:m * 3]).reshape(-1, 3).astype(int), axis=0)
    while len(pal) < n:
        d = far(pal).min(1) * np.minimum(c, 12) ** .5; i = int(d.argmax())
        if d[i] == 0: break
        pal = np.vstack([pal, u[i]])
    for _ in range(3):
        g = far(pal).argmin(1); pal = np.array([np.average(u[g == j], axis=0, weights=c[g == j]) if (g == j).any() else pal[j] for j in range(len(pal))]).round().astype(int)
    key = lambda q: q[:, 0] * 65536 + q[:, 1] * 256 + q[:, 2]; ix = far(pal).argmin(1)[np.searchsorted(key(u), key(v))].astype('uint8')
    o = Image.fromarray(ix.reshape(im.height, im.width)); o.putpalette(pal.astype('uint8').tobytes()); b = io.BytesIO(); o.save(b, 'PNG', optimize=True); return b.getvalue(), o.convert('RGB')

def main():
    look = pathlib.Path(sys.argv[1]) if len(sys.argv) > 1 else None; L = []
    A = {**{str(k): (page(k), SINK[k]) for k in SINK}, '4w': (page('4w'), SINK[4])}
    for k, (a, sink) in A.items():
        b, im = pack(a); L.append(f"  '{k}': ['{sink}', 'data:image/png;base64,{base64.b64encode(b).decode()}']")
        if look: look.mkdir(parents=True, exist_ok=True); im.resize((720, ROWS * 4), Image.NEAREST).save(look / f'bg{k}.png')
        d = np.abs(np.asarray(im).astype(int) - a[:ROWS]); print(k, len(b), '바이트 · 색을 줄여 달라진 정도(가장 큰 것 · 평균)', int(d.max()), round(float(d.mean()), 2))
    OUT.write_text("/* 괴물 도감 카드의 배경 열한 장(v0.76): [글이 놓이는 바탕색, 180×149칸 도트]. 손으로 고치지 않는다: python3 tools/scenes/bestiary_bg.py → python3 build.py\n   '4w'는 부두를 뺀 제4막의 바다(물속 괴물) */\n// prettier-ignore\nconst DOGAM_BG = {\n" + ',\n'.join(L) + '\n};\n', encoding='utf8')
    print(OUT.relative_to(ROOT), OUT.stat().st_size, '바이트')

if __name__ == '__main__': main()
