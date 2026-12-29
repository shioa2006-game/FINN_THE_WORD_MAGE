/* 研究室の安全柵（Phase 4.2）。本編のスクリプトより前に、いちばん最初に読む。
   ・保存と読み出しを止める … 研究室で何をしても、プレイヤーの記録（localStorage）に触れない
   ・画面の大きさを固定する … 本編は innerWidth / innerHeight から舞台の大きさを決めるので、1600×900 に見せる */
(() => {
  'use strict';
  const S = Storage.prototype, mute = { getItem: () => null, setItem: () => {}, removeItem: () => {}, clear: () => {}, key: () => null };
  for (const k in mute) Object.defineProperty(S, k, { value: mute[k], configurable: false, writable: false });
  const q = new URLSearchParams(location.search), size = (q.get('view') || '1600x900').split('x').map(Number), real = { w: window.innerWidth, h: window.innerHeight, dpr: window.devicePixelRatio };
  const fake = { w: size[0], h: size[1], dpr: Number(q.get('dpr')) || (real.w < 760 ? 1 : Math.min(1.6, Math.max(1, real.dpr))) };
  Object.defineProperty(window, 'innerWidth', { get: () => fake.w, configurable: true });
  Object.defineProperty(window, 'innerHeight', { get: () => fake.h, configurable: true });
  Object.defineProperty(window, 'devicePixelRatio', { get: () => fake.dpr, configurable: true });
  window.LabGuard = { fake, real, errors: [] };
  addEventListener('error', e => LabGuard.errors.push(e.message || String(e.target?.src || e)), true);
  addEventListener('unhandledrejection', e => LabGuard.errors.push(String(e.reason)));
})();
