#!/usr/bin/env python3
"""괴물 도감 카드의 배경 열한 장(v0.76)을 도감 책자에서 뽑아 src/js/10c0_dogam_data.js를 만든다.
  python3 tools/scenes/bestiary_bg.py [그림을 볼 폴더]   → python3 build.py      (poppler의 pdfimages, numpy, Pillow)
책자(docs/assets/bestiary/dark-exorcism-bestiary-ko.pdf)의 그림은 도트 한 칸이 6점이라 180칸으로 그대로 되돌아온다.
 1~10  막 머리 쪽의 배경에서 글이 시작되기 전까지 149줄
 4w    부두를 뺀 제4막의 바다(물속 괴물의 배경). 물속 괴물이 나오는 세 쪽을 겹쳐 괴물이 가리지 않은 칸을 모은다"""
import base64, io, pathlib, subprocess, sys, tempfile
import numpy as np
from PIL import Image
ROOT = pathlib.Path(__file__).resolve().parents[2]
PDF, OUT = ROOT / 'docs/assets/bestiary/dark-exorcism-bestiary-ko.pdf', ROOT / 'src/js/10c0_dogam_data.js'
PAGE = {1: 3, 2: 11, 3: 18, 4: 26, 5: 34, 6: 42, 7: 50, 8: 58, 9: 66, 10: 74}  # 막 머리 쪽
SINK = {1: '#0a0b16', 2: '#120a18', 3: '#090b1b', 4: '#060f12', 5: '#080e0f', 6: '#0e0b07', 7: '#06112a', 8: '#080a14', 9: '#0a080e', 10: '#0d0717'}  # 글이 놓이는 바탕
ROWS, COLORS = 149, 64

def page(n, tmp):
    subprocess.run(['pdfimages', '-png', '-f', str(n), '-l', str(n), str(PDF), f'{tmp}/p{n}'], check=True)
    a = np.asarray(Image.open(sorted(pathlib.Path(tmp).glob(f'p{n}-*.png'))[0]).convert('RGB')).astype(int)
    if a.shape != (1350, 1080, 3): raise SystemExit(f'{n}쪽의 그림 크기가 다릅니다 {a.shape}')
    return a[3::6, 3::6]

def shift(a, s):  # 쪽마다 그림이 글에 밀려 올라간 만큼 되돌린다
    o = np.full_like(a, -999)
    for y in range(len(a)):
        if 0 <= y + s < len(a): o[y] = a[y + s]
    return o

def sea(tmp):
    base = page(26, tmp); q = {29: shift(page(29, tmp), 4), 30: shift(page(30, tmp), -6), 33: shift(page(33, tmp), -6)}  # 인어 · 흰 고래 · 바다뱀
    near = lambda a, b: np.abs(a - b).max(axis=2) <= 4
    out = np.full_like(base, -1)
    for a, b in ((29, 30), (29, 33), (30, 33)):  # 두 쪽이 같으면 배경이다
        m = (out[..., 0] < 0) & near(q[a], q[b]) & (q[a][..., 0] >= 0); out[m] = q[a][m]
    miss = out[..., 0] < 0; Y, X = np.mgrid[0:len(base), 0:180]
    # 한 쪽에서만 보이는 칸: 인어 떼(94줄 아래)보다 위는 인어 쪽, 바다뱀의 양옆은 바다뱀 쪽, 부두의 말뚝(120줄 아래)보다 위는 막 머리 쪽(오른쪽은 등불 빛이 물들어 있어 쓰지 않는다)
    for m, src in ((Y < 94, q[29]), ((X < 48) | (X > 133), q[33]), ((Y < 120) & (X < 112), base)):
        m = m & miss & (src[..., 0] >= 0); out[m] = src[m]; miss = miss & ~m
    for y in range(94, len(base)):  # 셋이 다 가린 가운데(늘 괴물의 뒤다)는 같은 줄의 옆 물결을 뒤집어 메운다
        for x in np.flatnonzero(miss[y]):
            r = next((d for d in range(1, 180) if x + d < 180 and not miss[y, x + d]), None)
            t = x + 2 * r - 1 if r and x + 2 * r - 1 < 180 and not miss[y, x + 2 * r - 1] else x + r if r else max((d for d in range(x) if not miss[y, d]), default=0)
            out[y, x] = out[y, t]
    top = Y < 42  # 맨 위는 책 이름 뒤의 그늘이 없는 막 머리 쪽(등불의 빛은 더 아래에만 있다)
    out[top] = base[top]
    return out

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
    with tempfile.TemporaryDirectory() as tmp:
        A = {str(k): (page(n, tmp), SINK[k]) for k, n in PAGE.items()}; A['4w'] = (sea(tmp), SINK[4])
        for k, (a, sink) in A.items():
            b, im = pack(a); L.append(f"  '{k}': ['{sink}', 'data:image/png;base64,{base64.b64encode(b).decode()}']")
            if look: look.mkdir(parents=True, exist_ok=True); im.resize((720, ROWS * 4), Image.NEAREST).save(look / f'bg{k}.png')
            d = np.abs(np.asarray(im).astype(int) - a[:ROWS]); print(k, len(b), '바이트 · 색을 줄여 달라진 정도(가장 큰 것 · 평균)', int(d.max()), round(float(d.mean()), 2))
    OUT.write_text("/* 괴물 도감 카드의 배경 열한 장(v0.76): [글이 놓이는 바탕색, 180×149칸 도트]. 손으로 고치지 않는다: python3 tools/scenes/bestiary_bg.py → python3 build.py\n   '4w'는 부두를 뺀 제4막의 바다(물속 괴물) */\n// prettier-ignore\nconst DOGAM_BG = {\n" + ',\n'.join(L) + '\n};\n', encoding='utf8')
    print(OUT.relative_to(ROOT), OUT.stat().st_size, '바이트')

if __name__ == '__main__': main()
