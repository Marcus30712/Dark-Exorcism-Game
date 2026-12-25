"""두 색이 사람 눈에 얼마나 다른지 재는 자(CIEDE2000, v0.62). gap((r, g, b), (r, g, b)) → 0이면 같은 색, 클수록 다르다.
이 게임의 장판끼리는 10 안팎이면 얼핏 같은 색으로 보이고, 25를 넘으면 겹쳐도 갈린다(시안을 만들며 재어 본 값)."""
import math
def lab(rgb):
    r, g, b = [(v / 255 / 12.92 if v / 255 <= 0.04045 else ((v / 255 + 0.055) / 1.055) ** 2.4) for v in rgb]
    x, y, z = (0.4124564 * r + 0.3575761 * g + 0.1804375 * b) / 0.95047, 0.2126729 * r + 0.7151522 * g + 0.0721750 * b, (0.0193339 * r + 0.1191920 * g + 0.9503041 * b) / 1.08883
    f = lambda t: t ** (1 / 3) if t > 216 / 24389 else (24389 / 27 * t + 16) / 116
    return 116 * f(y) - 16, 500 * (f(x) - f(y)), 200 * (f(y) - f(z))
def gap(p, q): return lab_gap(lab(p), lab(q))
def lab_gap(p, q):
    (L1, a1, b1), (L2, a2, b2) = p, q; cos, sin, rad = lambda d: math.cos(math.radians(d)), lambda d: math.sin(math.radians(d)), math.radians
    cm = (math.hypot(a1, b1) + math.hypot(a2, b2)) / 2; g = 0.5 * (1 - math.sqrt(cm ** 7 / (cm ** 7 + 25 ** 7))); a1 *= 1 + g; a2 *= 1 + g
    c1, c2 = math.hypot(a1, b1), math.hypot(a2, b2); h1, h2 = math.degrees(math.atan2(b1, a1)) % 360, math.degrees(math.atan2(b2, a2)) % 360
    dh = 0 if c1 * c2 == 0 else (h2 - h1 + 180) % 360 - 180; hm = h1 + h2 if c1 * c2 == 0 else (h1 + h2) / 2 if abs(h1 - h2) <= 180 else ((h1 + h2 + 360) / 2) % 360
    lm, cm = (L1 + L2) / 2, (c1 + c2) / 2; t = 1 - 0.17 * cos(hm - 30) + 0.24 * cos(2 * hm) + 0.32 * cos(3 * hm + 6) - 0.2 * cos(4 * hm - 63)
    l = (L2 - L1) / (1 + 0.015 * (lm - 50) ** 2 / math.sqrt(20 + (lm - 50) ** 2)); c = (c2 - c1) / (1 + 0.045 * cm); h = 2 * math.sqrt(c1 * c2) * sin(dh / 2) / (1 + 0.015 * cm * t)
    rt = -2 * math.sqrt(cm ** 7 / (cm ** 7 + 25 ** 7)) * sin(60 * math.exp(-((hm - 275) / 25) ** 2))
    return math.sqrt(l * l + c * c + h * h + rt * c * h)
if __name__ == '__main__':  # 자가 맞는지: 식을 다듬은 논문(Sharma 외, 2005)의 견본 값과 견준다
    REF = [((50, 2.6772, -79.7751), (50, 0, -82.7485), 2.0425), ((50, 2.49, -0.001), (50, -2.49, 0.0009), 7.1792), ((50, 2.5, 0), (73, 25, -18), 27.1492), ((50, 2.5, 0), (58, 24, 15), 19.4535),
           ((60.2574, -34.0099, 36.2677), (60.4626, -34.1751, 39.4387), 1.2644), ((22.7233, 20.0904, -46.694), (23.0331, 14.973, -42.5619), 2.0373), ((2.0776, 0.0795, -1.135), (0.9033, -0.0636, -0.5514), 0.9082)]
    bad = [(a, b, want, round(lab_gap(a, b), 4)) for a, b, want in REF if abs(lab_gap(a, b) - want) > 1e-4]; print('FAIL color_gap ' + str(bad) if bad else 'PASS color_gap'); raise SystemExit(bool(bad))
