/* セーブを読む時と、書きこみの直前に同じ形式を確かめる。 */
(function (H) {
  'use strict';
  const store = H.store = {};
  const dict = x => !!x && typeof x === 'object' && !Array.isArray(x);
  const number = n => Number.isFinite(n) && n >= 0;
  function decode(raw) {
    if (raw === null) return { kind: 'empty', raw };
    const bad = { kind: 'broken', raw };
    let s;
    try { s = JSON.parse(raw); } catch { return bad; }
    if (!dict(s)) return bad;
    if (s.v !== 1 || (s.ch !== undefined && s.ch !== 1))
      return s.v > 1 || s.ch > 1 ? { kind: 'future', raw } : bad;
    const step = H.story.steps.find(q => q.id === s.step);
    if (!step || !number(s.exp) || !number(s.coin) ||
        !Array.isArray(s.words) || !Array.isArray(s.bag) || !dict(s.f) || !dict(s.ents) ||
        (s.phase !== undefined && !H.PH.includes(s.phase)) ||
        (s.place !== undefined && !Object.hasOwn(H.places, s.place))) return bad;
    const state = Object.assign(H.newState(), {phase: step.ph}, s);
    return { kind: 'ok', state, raw };
  }
  // 読むだけでは、遊んでいる画面の比較対象を進めない。
  let expected = null, stale = false, protectedKey = false;
  store.read = () => {
    try { return decode(localStorage.getItem(H.SAVE_KEY)); }
    catch { return { kind: 'blocked' }; }
  };
  store.open = r => { expected = r.raw; stale = false; protectedKey = !['ok','empty','blocked'].includes(r.kind); };
  store.check = () => {
    if (protectedKey) return 'failed';
    if (stale) return 'conflict';
    try {
      const raw = localStorage.getItem(H.SAVE_KEY);
      if (raw === null || raw === expected) return 'ok';
      stale = true;
      return 'conflict';
    } catch { return 'failed'; }
  };
  store.save = () => {
    let result;
    try {
      H.world?.stow?.();
      const raw = JSON.stringify(H.S);
      result = store.check();
      if (result === 'ok') {
        localStorage.setItem(H.SAVE_KEY, raw);
        expected = raw;
      }
    } catch { result = 'failed'; }
    store.notify?.(result);
    return result;
  };
})(window.HV);
