/* 研究室の安全柵（Phase 4.3）。本編のスクリプトより前に、いちばん最初に読む。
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
  /* 時計。Clock.on の間は、本編が使う setTimeout を貯めておき、Clock.run(ms) で進めた分だけ動かす。止める・戻す・ゆっくりが、これで正確になる */
  const later = window.setTimeout.bind(window), never = window.clearTimeout.bind(window), dice = Math.random; let no = 0;
  const C = window.Clock = { on: false, now: 0, q: [], later };
  window.setTimeout = (f, ms = 0, ...a) => { if (!C.on || typeof f !== 'function') return later(f, ms, ...a); C.q.push({ id: -(++no), at: C.now + (ms || 0), f: () => f(...a) }); return -no; };
  window.clearTimeout = id => { if (id < 0) C.q = C.q.filter(q => q.id !== id); else never(id); };
  C.run = async ms => { const end = C.now + ms; for (;;) { let k = -1; C.q.forEach((q, i) => { if (q.at <= end && (k < 0 || q.at < C.q[k].at)) k = i; }); if (k < 0) break; const [q] = C.q.splice(k, 1); C.now = Math.max(C.now, q.at); q.f(); for (let i = 0; i < 24; i++) await null; } C.now = end; for (let i = 0; i < 24; i++) await null; };
  C.start = (seed = 7) => { C.on = true; C.now = 0; C.q = []; let a = seed; Math.random = () => { a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; };
  C.stop = () => { C.on = false; C.q = []; Math.random = dice; };
  window.LabGuard = { fake, real, errors: [] };
  addEventListener('error', e => LabGuard.errors.push(e.message || String(e.target?.src || e)), true);
  addEventListener('unhandledrejection', e => LabGuard.errors.push(String(e.reason)));
})();
