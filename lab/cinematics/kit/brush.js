/* 制作室では本編の core.js を起動せず、絵筆に必要な算術だけを用意する。 */
(() => {
  'use strict';
  const H = window.HV ||= {};
  H.clamp ||= (v, a, b) => Math.max(a, Math.min(b, v));
  H.lerp ||= (a, b, k) => a + (b - a) * k;
  H.hash ||= n => { const x = Math.sin(n * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
})();
