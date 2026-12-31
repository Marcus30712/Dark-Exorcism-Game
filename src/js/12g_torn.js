/* ======================= v0.55 부서지는 괴물 (「진하게」에서만) =======================
   짐승 모습만 부서진다. 사람 모습(TN_HUMAN)은 어느 단계에서도 부서지지 않는다(torn 시험이 이름표를 하나하나 지킨다).
   새 괴물의 몸이 남으면(trLeaveOf가 side·flat·sprawl·stone) TN_TEAR(몸틀)·TN_TEAR_ID(이름표)나 TN_HUMAN 가운데 하나에만 적는다.
   살과 뼈까지만 그린다. 속(장기)은 그리지 않는다 */
const TN_TEAR = {steamman: 'metal', trollking: 'stone', maggot: 'soft', leech: 'soft', lobster: 'shell'}, // soft 뼈 없는 벌레 · shell 껍데기
  TN_TEAR_ID = {bounty: 'flesh'},
  TN_HUMAN = new Set([
    ...['dokkaebi', 'ieoin', 'ineo', 'jomagu', 'baekduyacha', 'geumgang', 'dudu', 'inmyeonjo'], // 임프·머로우·인어·코볼트·크람푸스·페르히텐·레드캡·하피
    ...['geolgwi', 'yeongno', 'daein', 'juktong', 'beomnam', 'samdugumi', 'gobthief', 'gravedead'], // 구울·가면 쓴 손님·뤼베찰·흥행사·늑대 띠의 사내·도굴꾼·고블린 도둑·무덤에서 나온 자
    ...['yagwang', 'baekdusan', 'jigwi', 'jangjamari', 'dokchief', 'gangcheol'], // 스프링힐드 잭·이름 없는 피조물·불붙은 사내·어릿광대·하이드 씨·폭풍 사냥꾼
    'gildal', // 푸카: 바로 서서 걷는 모습
    ...['barber', 'twins', 'signal', 'horla', 'dancer', 'viy', 'captain', 'maiden', 'thief', 'crew', 'armour'] // 곁가지 막의 이발사 · 쌍둥이(v0.77) · 신호수 · 오를라 · 무희(v0.78) · 비이 · 선장(v0.79) · 얼음 처녀 · 해적과 뱃사람(v0.83) · 사람 꼴의 빈 갑옷(v0.84)
  ]),
  /* 변신하며 사람 모습이 되는(이던) 강적: 부서져도 되는 모습(e.p2)만 적는다.
     늑대인간의 첫 모습은 바지를 입은 사람, 멧돼지의 두 번째는 가죽을 뚫고 일어선 사람, 악몽의 마지막은 팔이 있는 악령 */
  TN_FORMS = {jangsan: [1], geumdwaeji: [0], eoduk: [0, 1]};
for (const t of ['rat', 'fox', 'wolf', 'grim', 'fish', 'albatross', 'owl', 'bat', 'barghest', 'gevaudan', 'whale', 'lambton', 'hound', 'bear', 'serpent', 'werewolf', 'boar', 'skoll', 'seaserpent', 'nightmare', 'roc']) TN_TEAR[t] = 'flesh';
const TN_BODY = new Set(['side', 'flat', 'sprawl', 'stone']);
/* 이 시체가 부서지면 재질(flesh·soft·shell·metal·stone), 아니면 null */
function tnKind(e) {
  if (LOW || !trMax() || e.burn || TN_HUMAN.has(e.kind) || /^bk_/.test(e.spr || '')) return null;
  if (TN_FORMS[e.kind] && !TN_FORMS[e.kind].includes(e.p2 || 0)) return null;
  if (!TN_BODY.has(trLeaveOf(e.kind, e.spr)[0])) return null;
  return TN_TEAR_ID[e.kind] || TN_TEAR[EN[e.kind].t] || null;
}
/* 길이 w인 몸을 자르는 자리. 작은 것은 머리 쪽, 강적은 한가운데, 돌은 셋으로 */
function tnCuts(w, kind, big, sd) {
  const h = hash(sd, 41);
  if (kind === 'stone') return [Math.round(w * (0.31 + h * 0.05)), Math.round(w * (0.65 + h * 0.06))];
  return [Math.round(w * (big ? 0.44 + h * 0.12 : 0.28 + h * 0.1))];
}
const tnGap = (kind, big, len = 0) => (kind === 'stone' ? 6 : big ? Math.min(16, Math.max(10, Math.round(len * 0.15))) : 3);
const TN_BONE = ['#cbbf9f', '#a0947a', '#6a604e'];
/* 몸이 있는 줄(위, 아래). 점을 읽지 못하는 곳에서는 가운데로 어림한다 */
function tnSpan(c, x) {
  const h = c.height;
  try {
    const d = c.getContext('2d').getImageData(Math.max(0, x - 1), 0, 3, h).data;
    let a = -1,
      z = -1;
    for (let y = 0; y < h; y++) if (d[y * 12 + 7] > 90) (a = a < 0 ? y : a), (z = y);
    if (a >= 0 && z > a) return [a, z];
  } catch (e) {} // 가짜 화면
  return [Math.round(h * 0.34), Math.round(h * 0.68)];
}
/* base 남은 것들(깃털·톱니) · body 쓰러진 몸 · len 몸의 길이 */
function tnImg(base, body, len, kind, big, bl, sd) {
  const w = body.width,
    h = body.height,
    gap = tnGap(kind, big, len),
    cuts = tnCuts(len, kind, big, sd).map(v => Math.round((w - len) / 2) + v),
    n = cuts.length,
    PX = Math.ceil((gap * n) / 2) + 5,
    PY = 6,
    meat = kind !== 'metal' && kind !== 'stone',
    C = meat ? blHue(bl) : kind === 'metal' ? {f: '#9a9ca8', w: '#9a9ca8', m: '#33353f', d: '#1c1d24'} : {f: '#80848f', w: '#80848f', m: '#4a4e5a', d: '#23252d'},
    span = cuts.map(x => tnSpan(body, x)),
    // 잘린 자리의 굽이: 살은 물결, 쇠와 돌은 모나게
    jag = (i, y) => cuts[i] + (big ? (meat ? Math.round(Math.sin(y * 0.45 + sd + i) * 2 + (hash(y, sd) - 0.5)) : Math.round((hash(y >> 2, sd + i * 7) - 0.5) * 6)) : Math.round(hash(y, sd))),
    off = i => [Math.round((i - n / 2) * gap), (i % 2 ? 1 : -1) * (big ? 2 : 1)];
  /* 토막 하나. 잘린 쪽의 안쪽 몇 칸만 칠한다: 등의 갈기와 깃은 한 칸만 */
  const part = i =>
    vfxCanvas(w, h, x => {
      const L = y => (i ? jag(i - 1, y) : 0),
        Z = y => (i < n ? jag(i, y) : w);
      for (let y = 0; y < h; y++) if (Z(y) > L(y)) x.drawImage(body, L(y), y, Z(y) - L(y), 1, L(y), y, Z(y) - L(y), 1);
      x.globalCompositeOperation = 'source-atop';
      for (const [on, k, at, s] of [
        [i > 0, i - 1, L, 1],
        [i < n, i, y => Z(y) - 1, -1]
      ]) {
        if (!on) continue;
        const [y0, y1] = span[k];
        for (let y = y0; y <= y1; y++) {
          const u = (y - y0) / Math.max(1, y1 - y0),
            r = !meat ? 2 : !big || u < 0.24 || u > 0.94 ? 1 : 3 + (hash(y, sd + 3) < 0.5 ? 1 : 0);
          for (let j = 0; j < r; j++) {
            x.fillStyle = !meat ? (j ? C.d : C.f) : j === 0 ? C.f : j < r - 1 ? C.m : C.d;
            x.fillRect(at(y) + s * j, y, 1, 1);
          }
        }
      }
    });
  const g = new TrG(w + PX * 2, h + PY * 2), // 틈에 고인 것
    top = new TrG(w + PX * 2, h + PY * 2); // 토막 위로 드러난 뼈와 쇠
  for (let i = 0; i < n; i++) {
    const [y0, y1] = span[i],
      my = (y0 + y1) / 2 + PY,
      hh = (y1 - y0) / 2,
      xl = cuts[i] + off(i)[0] + PX, // 왼쪽 토막의 끝
      xr = cuts[i] + off(i + 1)[0] + PX, // 오른쪽 토막의 끝
      mx = (xl + xr) / 2;
    if (kind === 'stone') {
      g.blot(mx, my + hh * 0.5, gap, hh * 0.7, C.d, sd + i, '#16181e');
      for (let k = 0; k < 7; k++) {
        const q = 1 + (k % 3);
        top.r(mx + (hash(k, sd + i) - 0.5) * gap * 2.6, my + hh * (-0.7 + hash(k, sd + i + 4) * 1.9), q + 1, q, k % 2 ? C.m : '#5e626e');
      }
      continue;
    }
    if (kind === 'metal') {
      g.blot(mx, my + hh * 0.4, gap * 1.2, hh * 0.9, '#17171e', sd, '#0c0c12').dots(mx, my + hh * 0.5, 14, gap * 2.6, '#26262e', sd);
      // 끊긴 관 셋, 튀어나온 용수철 하나, 빠진 톱니 둘
      for (const [u, l, s] of [[0.24, 5, 1], [0.5, 4, -1], [0.78, 6, 1]]) {
        const y = y0 + PY + u * (y1 - y0);
        s > 0 ? top.r(xl - 2, y, l + 2, 2, '#6a6c78').r(xl + l - 1, y, 1, 2, '#17171e') : top.r(xr - l, y, l + 2, 2, '#6a6c78').r(xr - l, y, 1, 2, '#17171e');
      }
      for (let j = 0; j < 7; j++) top.r(xr - 1 - j, my + hh * 0.22 + (j % 2 ? 0 : 2), 1, 2, j % 2 ? '#b0b2bc' : '#8a8c98');
      for (const [dx, u, r] of [[-1, -0.2, 3], [3, 1.05, 2.4]]) {
        const y = my + hh * u;
        for (let a = 0; a < 8; a++) top.d(mx + dx + Math.cos((a * Math.PI) / 4) * (r + 1), y + Math.sin((a * Math.PI) / 4) * (r + 1), '#7a5e34');
        top.e(mx + dx, y, r, r, '#8a6c34').e(mx + dx, y, r * 0.4, r * 0.4, '#17171e');
      }
      for (let k = 0; k < 5; k++) top.d(mx + (hash(k, sd) - 0.5) * gap * 2, my + (hash(k, sd + 5) - 0.5) * hh * 2.4, k % 2 ? '#d8842c' : '#a8481c');
      continue;
    }
    if (!big) {
      const Y = Math.round(my);
      g.blot(mx, my + 1, gap + 1, 2, C.m, sd, C.d).dots(mx, my + 1, 4, 8, C.m, sd);
      if (kind === 'soft') continue;
      top.v.r(xl, Y - 1, 2, 1, TN_BONE[0]); // 목뼈
      if (len < 10) continue;
      top.v.r(xr + 2, Y, 4, 1, C.f); // 벌어진 옆구리
      top.v.d(xr + 2, Y, TN_BONE[0]);
      top.v.d(xr + 4, Y, TN_BONE[0]);
      continue;
    }
    g.blot(mx, my + hh * 0.55, gap * 1.4, hh * 0.85, C.m, sd, C.d).dots(mx, my + hh * 0.6, 24, gap * 3.2, C.m, sd);
    // 늘어진 힘줄 하나
    const ty = Math.round(y0 + PY + (y1 - y0) * 0.62);
    g.l(xl - 1, ty - 2, mx, ty + 2, C.f).l(mx, ty + 2, xr + 1, ty, C.f);
    if (kind === 'shell') {
      // 바닷가재: 뼈 대신 허연 속살 몇 가닥과 깨진 껍데기 조각
      for (let k = 0; k < 4; k++) {
        const y = Math.round(y0 + PY + (0.24 + k * 0.17) * (y1 - y0));
        top.v.l(xl - 3, y, xl + 2 + ((k * 3) % 5), y + 1, k % 2 ? '#8fa3a0' : '#728a8c');
        top.v.l(xr - 1 - (k % 3), y + 2, xr + 3, y + 1, k % 2 ? '#728a8c' : '#8fa3a0');
      }
      for (let k = 0; k < 6; k++) top.r(mx + (hash(k, sd) - 0.5) * gap * 3, my + hh * (hash(k, sd + 5) * 1.5 - 0.3), 2 + (k % 2), 1 + (k % 2), k % 3 ? '#5e2c26' : '#7c3c30');
      continue;
    }
    // 등뼈: 왼쪽 토막에서 틈의 셋에 둘쯤까지. 끝은 부러져 있다
    const sy = Math.round(y0 + PY + (y1 - y0) * 0.3),
      sl = Math.round(gap * 0.65),
      thin = hh < 9, // 몸이 얇으면 뼈도 가늘게, 테두리 없이
      B = thin ? top.v : top.o;
    for (let k = -2; k < sl; k++) {
      const v = (k + 2) % 3;
      B.r(xl + k, sy + (k > sl * 0.5 ? 1 : 0) - (v === 1 && !thin ? 1 : 0), 1, v !== 1 ? (thin ? 1 : 2) : thin ? 2 : 4, v === 2 ? TN_BONE[2] : TN_BONE[v]);
    }
    B.r(xr, sy + 2, 2, thin ? 2 : 3, TN_BONE[1]); // 맞은편 뼈의 끊긴 자리
    B.d(xr, sy + 3, TN_BONE[2]);
    // 갈비 셋: 왼쪽 토막에서 아래로 휘어 나온다. 아래로 갈수록 짧다
    const rn = hh > 11 ? 4 : thin ? 2 : 3;
    for (let k = 0; k < rn; k++) {
      const y = sy + 4 + Math.round(((k + 0.2) * (y1 + PY - sy - 5)) / rn),
        l = Math.max(2, Math.round(gap * (0.5 - k * 0.09)));
      for (let j = -2; j < l; j++) B.d(xl + j, y + Math.round((j * j) / (l * 2.2)), j < 0 ? TN_BONE[1] : TN_BONE[k % 2 && j > l - 2 ? 1 : 0]);
    }
  }
  return vfxCanvas(w + PX * 2, h + PY * 2, x => {
    x.drawImage(base, PX, PY);
    x.drawImage(g.canvas(0.9), 0, 0);
    for (let i = 0; i <= n; i++) x.drawImage(part(i), PX + off(i)[0], PY + off(i)[1]);
    x.drawImage(top.canvas(1), 0, 0);
  });
}
