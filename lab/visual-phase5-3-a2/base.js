/* 画室の原画が使う js/core.js の数式。進行・保存は持たない。 */
(function () {
  'use strict';
  const HV = window.HV = window.HV || {};
  HV.clamp = (v, a, b) => Math.max(a, Math.min(b, v)); HV.lerp = (a, b, k) => a + (b - a) * k;
  HV.ease = k => k < .5 ? 2 * k * k : 1 - Math.pow(-2 * k + 2, 2) / 2; HV.out = k => 1 - Math.pow(1 - k, 3); HV.back = k => { const c = 1.7; return 1 + (c + 1) * Math.pow(k - 1, 3) + c * Math.pow(k - 1, 2); };
  HV.hash = n => { const x = Math.sin(n * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
  HV.world = {get: () => undefined, ents: []};
  HV.stage = {t: 0};
  HV.opts = {calm: false};
})();
