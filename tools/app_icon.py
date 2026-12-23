"""앱 아이콘 「어둠 속의 눈」(v0.43) — 도트를 코드로 그려 docs/app/ 의 네 장을 만든다: python3 tools/app_icon.py
  icon-180(아이폰) · icon-192 · icon-512(안드로이드·PC) · icon-maskable-512(동그랗게 잘려도 되게 여백을 둔 판)"""
import math, pathlib
from PIL import Image, ImageDraw
OUT = pathlib.Path(__file__).resolve().parent.parent / 'docs' / 'app'
INK = '#0b0912'
hx = lambda s: tuple(int(s[i:i + 2], 16) for i in (1, 3, 5))
mix = lambda a, b, t: tuple(round(a[k] + (b[k] - a[k]) * t) for k in range(3))


def icon(pad=0):
    """64칸 그림. pad = 네 변에 더하는 여백 칸(바탕과 외투가 끝까지 이어진다)"""
    n = 64 + pad * 2
    im = Image.new('RGB', (n, n))
    p = im.load()
    a, b, g = hx('#a82a34'), hx('#4a101e'), hx('#e0603c')
    for j in range(n):
        for i in range(n):
            t = j / (n - 1) * 6
            k = int(t) + (1 if t % 1 > .5 and (i + j) & 1 else 0)
            c = mix(a, b, min(1, k / 6))
            q = 1 - math.hypot(i - 32 - pad, j - 34 - pad) / (34 + pad)
            if q > 0:
                c = mix(c, g, min(1, math.ceil((q + (.1 if (i + j) & 1 else 0)) * 5) / 5) * .55)
            p[i, j] = c
    d = ImageDraw.Draw(im)
    P = lambda l, c: d.polygon([(x + pad, y + pad) for x, y in l], c)
    B = lambda x0, y0, x1, y1, c: d.rectangle((x0 + pad, y0 + pad, x1 + pad, y1 + pad), c)
    F = 64 + pad  # 아래 끝
    P([(4 - pad * .5, F), (8, 50), (20, 42), (44, 42), (56, 50), (60 + pad * .5, F)], INK)  # 외투
    P([(15, 50), (10, 27), (25, 43), (29, 64), (17, 64)], INK)  # 세운 깃
    P([(49, 50), (54, 27), (39, 43), (35, 64), (47, 64)], INK)
    P([(17, 48), (14, 34), (25, 46), (28, 60)], '#6a1622')
    P([(47, 48), (50, 34), (39, 46), (36, 60)], '#8a1e2a')
    for j in range(20, 47):
        for i in range(19, 46):
            if (i - 32) ** 2 + (j - 33) ** 2 <= 169:
                d.point((i + pad, j + pad), INK)
    B(19, 3, 45, 24, INK)  # 모자
    B(21, 5, 43, 22, '#1c1828')
    B(22, 5, 26, 22, '#342e4a')
    B(21, 17, 43, 21, '#c89838')
    B(22, 17, 26, 21, '#f0d070')
    P([(8, 22), (56, 22), (52, 28), (12, 28)], INK)
    B(12, 23, 52, 24, '#342e4a')
    for x, l, r in ((26, 32, 33), (38, 33, 32)):  # 눈
        P([(x - 5, l), (x + (4 if x < 32 else 5), r), (x + 3, 37), (x - 3, 37)], '#ffb030')
        B(x - 2, 33, x + 1, 36, '#fff2b0')
        B(x - 1, 33, x, 36, '#5a1010')
    P([(28, 44), (36, 44), (34, 49), (30, 49)], '#e8e0d0')  # 셔츠
    P([(30, 49), (34, 49), (37 + pad * .25, F), (27 - pad * .25, F)], '#e8e0d0')
    B(30, 47, 33, 50, '#c89838')
    return im


if __name__ == '__main__':
    i = icon()
    big = i.resize((1024, 1024), Image.NEAREST)
    big.resize((180, 180), Image.LANCZOS).save(OUT / 'icon-180.png')
    i.resize((192, 192), Image.NEAREST).save(OUT / 'icon-192.png')
    i.resize((512, 512), Image.NEAREST).save(OUT / 'icon-512.png')
    m = icon(10)
    m.resize((m.width * 12,) * 2, Image.NEAREST).resize((512, 512), Image.LANCZOS).save(OUT / 'icon-maskable-512.png')
    print('docs/app 아이콘 네 장')
