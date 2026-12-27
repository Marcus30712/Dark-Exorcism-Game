// 장면을 빛 없이 칠해 보고 build_ui.py가 쓸 것을 알려 준다: 칠해진 칸(하늘을 뺀 mask) · 깜빡이는 자리(info) · 빛을 받지 않게 정한 색(flat)
import { title } from './title.js';
import { tavern } from './tavern.js';
const run = D => {
  const [w, h] = D.size, mask = new Uint8Array(w * h), flat = new Set(), last = new Map();
  const buf = sky => { let q = null; return { w, h, brush(b) { q = b; }, put(x, y, c) { x = Math.round(x); y = Math.round(y); if (x < 0 || y < 0 || x >= w || y >= h) return; if (!sky) mask[y * w + x] = 1; last.set(y * w + x, q?.mat?.unlit ? c : -1); } }; };
  const c = { layers: { sky: buf(true), far: buf(), mid: buf(), surface: buf() } };
  for (const s of D.make(1).stages) s.paint(c);
  for (const v of last.values()) if (v >= 0) flat.add(v);
  return { size: D.size, info: D.info, flat: [...flat], mask: Buffer.from(mask).toString('base64') };
};
console.log(JSON.stringify({ tpc: run(title(true)), tm: run(title(false)), tav: run(tavern()) }));
