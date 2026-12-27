// 이름표(게임의 그림 이름) → 장면. '0s' = 1막 시작, '0e' = 1막 끝, n1~n3 = 끝없는 밤
import {act1start} from './alley.js';
import {act1end, act2start} from './acts.js';
import {more} from './acts2.js';
import {last} from './acts3.js';
import {nights} from './nights.js';
import {title} from './title.js';
import {tavern} from './tavern.js';
import {film} from './film.js';
const M = more(), L = last(), N = nights();
export const SCENE = {
  '0s': act1start(), '0e': act1end(), '1s': act2start(), '1e': M.act2end, '2s': M.act3start, '2e': M.act3end, '3s': M.act4start, '3e': M.act4end, '4s': M.act5start, '4e': M.act5end,
  '5s': L.act6start, '5e': L.act6end, '6s': L.act7start, '6e': L.act7end, '7s': L.act8start, '7e': L.act8end, '8s': L.act9start, '8e': L.act9end, '9s': L.act10start, '9e': L.act10end,
  tpc: title(true), tm: title(false), tav: tavern(), film, // 시작 화면(PC · 휴대폰)과 선술집: build_ui.py
  n1: N.night2, n2: N.night3, n3: N.night4
};
