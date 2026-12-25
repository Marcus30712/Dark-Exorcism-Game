/* ======================= v0.58 효과음 1/3 — 소리를 만드는 계산 =======================
   설계: docs/superpowers/specs/2026-12-25-weapon-sounds-design.md
   소리 파일 없이 숫자만으로 만든다. 한 소리 = 층 몇 개를 겹친 것: 바람(noise) · 음(tone) · 울림 묶음(modes) · 알갱이(grains) · 목청(voice).
   함수 하나로 감싼 까닭: 05h가 이 글을 통째로 배경 일꾼(Worker)에게 넘겨 그쪽에서 만든다 → 바깥의 이름을 하나도 쓰지 않는다 */
function sfxMaker() {
  'use strict';
  const SR = 32000,
    TAU = Math.PI * 2;
  function rng(seed) {
    let s = seed >>> 0 || 1;
    return () => {
      s ^= s << 13;
      s >>>= 0;
      s ^= s >>> 17;
      s ^= s << 5;
      s >>>= 0;
      return s / 4294967296;
    };
  }
  /* 크기 흐름: a초 만에 오르고 h초 머물다 tau로 스러짐 */
  const env = (a, h, tau) => t => (t < 0 ? 0 : t < a ? 0.5 - 0.5 * Math.cos((Math.PI * t) / a) : t < a + h ? 1 : Math.exp(-(t - a - h) / tau));
  /* 산 모양: d초 동안 부풀었다 꺼짐. k<1이면 앞이 가파름 */
  const hump = (d, k = 1) => t => (t <= 0 || t >= d ? 0 : Math.sin(Math.PI * Math.pow(t / d, k)) ** 1.5);
  /* 값의 길 [[초, 값], …]: 사이를 지수로 잇는다(음 높이용) */
  const path = pts => t => {
    if (t <= pts[0][0]) return pts[0][1];
    for (let i = 1; i < pts.length; i++)
      if (t < pts[i][0]) {
        const [t0, a] = pts[i - 1],
          [t1, b] = pts[i];
        return a * Math.pow(b / a, (t - t0) / (t1 - t0));
      }
    return pts[pts.length - 1][1];
  };
  const fn = x => (typeof x === 'function' ? x : () => x),
    tail = left => (left < 200 ? left / 200 : 1); // 층마다 끝 0.006초를 줄여 뚝 끊기지 않게
  class Sf {
    constructor(sec, seed = 7) {
      this.n = Math.ceil(sec * SR);
      this.b = new Float32Array(this.n);
      this.r = rng(seed * 7919 + 13);
    }
    /* 걸러 낸 바람. 상태 변수 거르개라 가운데 높이가 움직여도 튀지 않는다. src를 주면 그 소리를 거른다 */
    noise({at = 0, d, e, f = 1000, q = 1, type = 'bp', v = 1, src}) {
      const i0 = Math.round(at * SR),
        n = Math.min(this.n - i0, Math.ceil(d * SR)),
        F = fn(f),
        k = 1 / q;
      let a1 = 0,
        a2 = 0,
        a3 = 0,
        s1 = 0,
        s2 = 0;
      for (let i = 0; i < n; i++) {
        const t = i / SR;
        if (!(i & 7)) {
          const g = Math.tan((Math.PI * Math.min(F(t), SR * 0.47)) / SR);
          a1 = 1 / (1 + g * (g + k));
          a2 = g * a1;
          a3 = g * a2;
        }
        const x = src ? src(t, i) : this.r() * 2 - 1,
          v3 = x - s2,
          v1 = a1 * s1 + a2 * v3,
          v2 = s2 + a2 * s1 + a3 * v3;
        s1 = 2 * v1 - s1;
        s2 = 2 * v2 - s2;
        this.b[i0 + i] += (type === 'lp' ? v2 : type === 'hp' ? x - k * v1 - v2 : v1 * k) * e(t) * v * tail(n - i);
      }
      return this;
    }
    /* 음 하나: 사인·삼각·톱니·네모(모서리를 다듬어 지글거림을 줄임) */
    tone({at = 0, d, e, f, wave = 'sine', v = 1, duty = 0.5, vib = 0, vf = 6, am}) {
      const i0 = Math.round(at * SR),
        n = Math.min(this.n - i0, Math.ceil(d * SR)),
        F = fn(f),
        blep = (p, dt) => (p < dt ? ((p /= dt), p + p - p * p - 1) : p > 1 - dt ? ((p = (p - 1) / dt), p * p + p + p + 1) : 0);
      let ph = 0;
      for (let i = 0; i < n; i++) {
        const t = i / SR,
          dt = Math.min(0.5, (F(t) * (1 + vib * Math.sin(TAU * vf * t))) / SR);
        ph += dt;
        if (ph >= 1) ph -= 1;
        let y;
        if (wave === 'sine') y = Math.sin(TAU * ph);
        else if (wave === 'tri') y = 1 - 4 * Math.abs(ph - 0.5);
        else if (wave === 'saw') y = 2 * ph - 1 - blep(ph, dt);
        else y = (ph < duty ? 1 : -1) + blep(ph, dt) - blep((ph + 1 - duty) % 1, dt);
        this.b[i0 + i] += y * e(t) * v * (am ? am(t) : 1) * tail(n - i);
      }
      return this;
    }
    /* 울림 묶음(쇠·유리·나무·종): [[높이, 크기, 스러지는 초], …] */
    modes({at = 0, L, v = 1, soft = 0.0006}) {
      const i0 = Math.round(at * SR);
      for (const [f, a, tau] of L) {
        if (f > SR * 0.46) continue;
        const w = (TAU * f) / SR,
          n = Math.min(this.n - i0, Math.ceil(tau * 7 * SR)),
          p0 = this.r() * 0.6,
          fall = Math.exp(-1 / (tau * SR));
        let g = a * v;
        for (let i = 0; i < n; i++) {
          const t = i / SR;
          this.b[i0 + i] += Math.sin(w * i + p0) * g * (t < soft ? t / soft : 1);
          g *= fall;
        }
      }
      return this;
    }
    /* 알갱이 n개: 때는 T(난수, 차례 0~1) */
    grains(n, T, g) {
      for (let i = 0; i < n; i++) g(T(this.r(), i / n), this.r, i);
      return this;
    }
    /* 거칠게 눌러 두껍게 */
    drive(g) {
      const k = Math.tanh(g);
      for (let i = 0; i < this.n; i++) this.b[i] = Math.tanh(this.b[i] * g) / k;
      return this;
    }
    hp(f, q = 0.707) {
      const g = Math.tan((Math.PI * f) / SR),
        k = 1 / q,
        a1 = 1 / (1 + g * (g + k)),
        a2 = g * a1,
        a3 = g * a2;
      let s1 = 0,
        s2 = 0;
      for (let i = 0; i < this.n; i++) {
        const x = this.b[i],
          v3 = x - s2,
          v1 = a1 * s1 + a2 * v3,
          v2 = s2 + a2 * s1 + a3 * v3;
        s1 = 2 * v1 - s1;
        s2 = 2 * v2 - s2;
        this.b[i] = x - k * v1 - v2;
      }
      return this;
    }
    /* 다른 소리를 얹는다(높이 k배, 크기 v) */
    add(b, {at = 0, v = 1, k = 1} = {}) {
      const i0 = Math.round(at * SR),
        n = Math.min(this.n - i0, Math.floor((b.length - 1) / k));
      for (let i = 0; i < n; i++) {
        const x = i * k,
          j = x | 0;
        this.b[i0 + i] += (b[j] + (b[j + 1] - b[j]) * (x - j)) * v;
      }
      return this;
    }
    /* 목청(새·개): 떨리는 숨을 입 모양(울림 셋)으로 거른 소리. p는 05g의 CROW·DOG */
    voice(p, {at = 0, v = 1, seed = 1} = {}) {
      const c = new Sf(p.d + 0.16, seed),
        n = Math.ceil(p.d * SR),
        s = new Float32Array(n),
        r = rng(seed * 101 + 7),
        F = path([[0, p.f0 * p.r0], [p.d * p.tp, p.f0], [p.d * 0.62, p.f0 * p.rm], [p.d, p.f0 * p.r1]]),
        vib = p.vib || 0; // v0.60 말의 울음처럼 빠르게 떨리는 목
      let ph = 0,
        j = 0,
        a = 0,
        lp = 0;
      for (let i = 0; i < n; i++) {
        const t = i / SR;
        if (!(i & 31)) {
          j += ((r() - 0.5) * p.jit - j) * 0.5;
          a += (r() - a) * 0.35;
        }
        ph += (F(t) * (1 + j + (vib ? vib * Math.sin(TAU * p.vf * t) : 0))) / SR;
        if (ph >= 1) ph -= 1;
        const open = ph < p.oq,
          pulse = open ? Math.sin((Math.PI * ph) / p.oq) ** p.pw : -p.oq * 0.6,
          nz = r() * 2 - 1;
        lp += (nz - lp) * 0.55;
        s[i] = (pulse * (1 - p.br) + (nz - lp * 0.3) * p.br * (0.4 + 0.6 * (open ? 1 : 0.35))) * (1 - p.rough * (0.5 + 0.5 * Math.sin(TAU * p.rf * t + 2.5 * a)));
      }
      const e = t => Math.min(1, t / p.at) * (t < p.d * p.hold ? 1 : Math.exp(-(t - p.d * p.hold) / (p.d * p.rel)));
      for (const [f, q, g] of [[p.F1, p.Q1, 1], [p.F2, p.Q2, p.A2], [p.F3, p.Q3, p.A3]]) c.noise({at: 0.004, d: p.d, e, f, q, v: g, src: (t, i) => s[i] * 2});
      for (let i = 0; i < n; i++) c.b[i] += s[i] * e(i / SR) * p.dry;
      let k = 0;
      for (const y of c.b) k = Math.max(k, Math.abs(y));
      for (let i = 0; i < c.n; i++) c.b[i] /= k || 1;
      c.drive(p.drv).hp(p.hp).room(p.room, 0.4, 0.45, 0.15);
      return this.add(c.done(), {at, v});
    }
    /* 골목의 메아리: 짧은 잔향 + 벽에 부딪혀 돌아오는 소리 둘(slap) */
    room(mix = 0.15, t60 = 0.5, damp = 0.45, slap = 0) {
      const src = this.b.slice(),
        out = new Float32Array(this.n);
      for (const ms of [29.7, 37.1, 41.1, 43.7]) {
        const D = Math.round((ms / 1000) * SR),
          g = Math.pow(10, (-3 * ms) / 1000 / t60),
          buf = new Float32Array(D);
        let p = 0,
          z = 0;
        for (let i = 0; i < this.n; i++) {
          const y = buf[p];
          z = y * (1 - damp) + z * damp;
          buf[p] = src[i] + z * g;
          if (++p === D) p = 0;
          out[i] += y * 0.25;
        }
      }
      for (const ms of [5, 1.7]) {
        const D = Math.round((ms / 1000) * SR),
          buf = new Float32Array(D);
        let p = 0;
        for (let i = 0; i < this.n; i++) {
          const y = buf[p];
          buf[p] = out[i] + y * 0.7;
          out[i] = y - 0.7 * buf[p];
          if (++p === D) p = 0;
        }
      }
      if (slap)
        for (const [ms, a] of [[92, 0.5], [171, 0.26]]) {
          const D = Math.round((ms / 1000) * SR);
          let z = 0;
          for (let i = D; i < this.n; i++) {
            z += 0.25 * (src[i - D] - z);
            this.b[i] += z * a * slap;
          }
        }
      for (let i = 0; i < this.n; i++) this.b[i] += out[i] * mix;
      return this;
    }
    /* 마무리: 아주 낮은 떨림을 빼고, 끝을 부드럽게 0으로, 가장 큰 곳을 1로 */
    done(fade = 0.012) {
      this.hp(35);
      const m = Math.min(this.n, Math.round(fade * SR));
      for (let i = 0; i < m; i++) this.b[this.n - 1 - i] *= i / m;
      let k = 0;
      for (const x of this.b) if (Math.abs(x) > k) k = Math.abs(x);
      if (k) for (let i = 0; i < this.n; i++) this.b[i] /= k;
      return this.b;
    }
  }
  /* 얼마나 크게 느껴지나(dB): 사람 귀의 무게(A)를 주고 가장 센 0.05초를 잰다. phone이면 낮은 음이 안 나오는 휴대폰 스피커로 */
  function loud(b, phone = true) {
    const n = b.length + Math.round(0.1 * SR),
      x = new Float32Array(n);
    x.set(b);
    const hi = f => {
        const a = 1 / (1 + (TAU * f) / SR);
        let y = 0,
          p = 0;
        for (let i = 0; i < n; i++) {
          y = a * (y + x[i] - p);
          p = x[i];
          x[i] = y;
        }
      },
      lo = f => {
        const a = 1 - Math.exp((-TAU * f) / SR);
        let y = 0;
        for (let i = 0; i < n; i++) x[i] = y += a * (x[i] - y);
      };
    for (const f of [20.6, 20.6, 107.7, 737.9]) hi(f);
    lo(12194);
    lo(12194);
    if (phone)
      for (const q of [0.541, 1.307]) {
        // 330Hz 아래를 가파르게 깎음(4차 버터워스)
        const g = Math.tan((Math.PI * 330) / SR),
          k = 1 / q,
          a1 = 1 / (1 + g * (g + k)),
          a2 = g * a1,
          a3 = g * a2;
        let s1 = 0,
          s2 = 0;
        for (let i = 0; i < n; i++) {
          const v3 = x[i] - s2,
            v1 = a1 * s1 + a2 * v3,
            v2 = s2 + a2 * s1 + a3 * v3;
          s1 = 2 * v1 - s1;
          s2 = 2 * v2 - s2;
          x[i] = x[i] - k * v1 - v2;
        }
      }
    const w = Math.round(0.05 * SR);
    let sum = 0,
      top = 0;
    for (let i = 0; i < n; i++) {
      sum += x[i] * x[i];
      if (i >= w) sum -= x[i - w] * x[i - w];
      if (sum > top) top = sum;
    }
    return 10 * Math.log10((top / w) * 1.585 + 1e-12);
  }
  return {SR, TAU, rng, env, hump, path, Sf, loud};
}
