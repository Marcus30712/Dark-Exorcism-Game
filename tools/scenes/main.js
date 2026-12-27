// 장면 하나를 pixelcore로 그려 보이는 쪽(?s=이름표). build.py가 연다
import { createApp, setFrame, withUrlEnv, bakeScene, layerStack, mergeEnv, keyLight, buildPalette, registerPalette, hexToLinear } from './engine/pixelcore.js';
import { SCENE } from './scenes.js';
const name = new URLSearchParams(location.search).get('s'), D = SCENE[name], [W, H] = D.size || [200, 200];
setFrame(W, H);
const ST = layerStack({planes: [{name: 'mid', z: .8}, {name: 'far', z: .92}], near: 0, sky: true, haze: D.haze});
// 색 표: build.py가 빛만 계산한 그림에서 뽑아 준다. 없으면 고른 216색
let pal = await fetch(`pal_${name}.json?` + Math.random()).then(r => (r.ok ? r.json() : null)).catch(() => null);
if (!pal) { pal = []; for (let r = 0; r < 6; r++) for (let g = 0; g < 6; g++) for (let b = 0; b < 6; b++) pal.push((r * 51 << 16) | (g * 51 << 8) | b * 51); }
registerPalette('p', buildPalette({colors: pal}));
const ENV = withUrlEnv(ST.apply(mergeEnv({palette: 'p', toe: [.012, .013, .022, 5], bloom: {threshold: .9, intensity: 1.2, radius: 6, halo: .0, glow: {gain: 1.1, radius: 8, window: 10}}, lights: {wobble: .15, dither: .02}, grade: {dither: .03, ditherFar: 0}, shafts: {intensity: 0}, litClamp: .85}, mergeEnv(keyLight(D.key), D.env))));
// finish:false — 엔진의 마무리가 한 칸짜리 도트를 잡티로 보고 뭉개므로 끈다
const bake = p => bakeScene({layers: ST.layers.map(l => ({...l, finish: false})), stages: D.make(p).stages, view: [W, H], size: [W, H], seed: 3});
// 움직이는 장면(film)은 자세(pose)가 바뀔 때만 다시 굽는다
const scene = app => {
  let T = 0, cur = null;
  const put = () => { const p = D.pose ? D.pose(T) : 1; if (p !== cur) app.setLayers(bake((cur = p))); };
  return {
    camera: {x: 0, y: 0},
    enter() { app.renderer.setEnvironment(ENV); app.renderer.preloadPalette('p'); put(); },
    time(t) { T = t; put(); },
    render(r) { for (const l of D.lights(T)) r.addLight({kind: 'point', ...l, color: hexToLinear(l.color)}); if (D.fx) D.fx(r, T); }
  };
};
const app = await createApp({canvas: document.getElementById('view'), width: W, height: H, seed: 3, rendererOptions: {depth: ST.depth}, scenes: {main: scene}, initial: 'main'});
app.start();
