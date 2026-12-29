/* 変化のつなぎ。言葉がとどいた所から、前の姿が次の姿へ塗り替わっていく（約0.7秒）。
   状態・選択・判定はその場で切り替わっていて、ここは見た目だけ。無くても絵は成り立つ。
   V.shift(c, e, view, t) … HV.objects.draw の代わりに呼ぶ。V.shift.reset() … 場面を作り直したとき */
(A => {
  'use strict';
  const V = A.vivid, { clamp, lerp, alpha, pathOf, stroke, TAU } = A, { el, line } = A.matter, { sin, cos, PI, max, min, hypot, floor } = Math, LEN = .72;
  let memory = new WeakMap();
  const H = i => { const a = sin(127.1 * i + 11.7) * 43758.5; return a - floor(a); };
  // どの絵具で縁を描くか。行き先で決める
  const KIND = (a, b) => { const p = V.words(a), n = V.words(b); if (n.has('ice') && !p.has('ice')) return 'frost'; if (p.has('ice') && !n.has('ice')) return 'melt'; if ((p.has('pale') && !n.has('pale')) || (p.has('dim') && !n.has('dim'))) return 'color'; if (n.has('pale')) return 'fade'; if (n.has('stone') !== p.has('stone')) return 'stone'; if (n.has('dry') && !p.has('dry')) return 'dust'; if (p.has('dry') && !n.has('dry')) return 'water'; if (/vine|bloom/.test(b) && !/vine|bloom/.test(a)) return 'leaf'; if (/fire|hot|burn|boil|lit|ember/.test(b)) return 'fire'; return 'light'; };
  const INKS = { frost: ['#ffffff', '#8ed4f6'], melt: ['#e8fcff', '#5ab4e6'], water: ['#e8fcff', '#3f9fdc'], color: ['#fffbe0', '#ffd45c'], fade: ['#ffffff', '#d5d0ea'], stone: ['#ece8f0', '#8d859c'], dust: ['#fff0cc', '#d9a866'], leaf: ['#e6ffb0', '#6abf4c'], fire: ['#fff3b0', '#ff8a2e'], light: ['#ffffff', '#ffe9a0'] };
  const hitOf = (k, seed, o) => { const h = A.reach.HIT[k]; if (Array.isArray(h)) return h; const T = A.kinds[k], a = T.anchors && T.anchors(T.shape(seed), o); return a?.[h] || [0, -A.size(k)[1] * .5]; };
  V.shift = (c, e, view, t) => {
    const { k, seed, o } = view, key = o.state + '|' + (o.form || ''), m = memory.get(e), more = q => { const n = memory.get(e) || {}; return { ...q, t, since: t - (n.t0 ?? -9), turn: n.turn }; }, paint = q => { A.paint(c, k, seed, q); A.live(c, k, seed, more(q)); };
    if (k === 'windmill' && !V.calm()) { const n = m || {}; n.turn = V.spin(n, /run/.test(o.state), t); if (!m) memory.set(e, n); }
    if (!m || !m.key || t < m.at - .01 || t - m.at > .6) { const n = memory.get(e) || {}; memory.set(e, Object.assign(n, { key, o, at: t, t0: -9, prev: null })); return paint(o); }
    if (m.key !== key) { m.prev = m.o; m.kind = KIND(m.o.state, o.state); m.key = key; m.t0 = t; } m.o = o; m.at = t; const u = (t - m.t0) / LEN;
    if (u >= 1 || u < 0 || !m.prev || V.calm()) { if (u >= 1) m.prev = null; return paint(o); }
    const b = A.bounds(k, seed, o), p = A.bounds(k, seed, m.prev), x0 = min(b.x, p.x), y0 = min(b.y, p.y), x1 = max(b.x + b.w, p.x + p.w), y1 = max(b.y + b.h, p.y + p.h), [hx, hy] = hitOf(k, seed, o), full = max(...[[x0, y0], [x1, y0], [x0, y1], [x1, y1]].map(([x, y]) => hypot(x - hx, y - hy))) + 14, g = 1 - (1 - u) ** 1.9, r = full * g, rough = m.kind === 'frost' || m.kind === 'stone' ? .12 : .05, n = 30;
    const edge = pathOf(q => { for (let i = 0; i <= n; i++) { const a = i / n * TAU, z = r * (1 + (i % 2 ? 1 : -1) * rough * (.5 + H(i % n + 3))); q[i ? 'lineTo' : 'moveTo'](hx + cos(a) * z, hy + sin(a) * z); } q.closePath(); });
    c.save(); c.beginPath(); c.rect(x0 - 30, y0 - 30, x1 - x0 + 60, y1 - y0 + 60); const hole = new Path2D(); hole.rect(x0 - 30, y0 - 30, x1 - x0 + 60, y1 - y0 + 60); hole.addPath(edge); c.clip(hole, 'evenodd'); A.paint(c, k, seed, m.prev); A.live(c, k, seed, more(m.prev)); c.restore();
    c.save(); c.clip(edge); paint(o); c.restore();
    // 前線の光。絵のある所だけに乗せる
    const [hi, lo] = INKS[m.kind], a = 1 - u * .55, cx = (x0 + x1) / 2, cy = (y0 + y1) / 2; c.save(); for (let i = 0; i < 26; i++) { const an = H(i + 40) * TAU, z = r * (.94 + H(i + 9) * .12), x = hx + cos(an) * z, y = hy + sin(an) * z; if (((x - cx) / (x1 - x0)) ** 2 + ((y - cy) / (y1 - y0)) ** 2 > .215) continue; const s = min(1, full / 150) * (.6 + H(i) * .9); mark(c, m.kind, x, y, an, s, a, hi, lo, i); } c.restore();
  };
  function mark(c, kind, x, y, an, s, a, hi, lo, i) {
    if (kind === 'frost') { const l = 22 * s; for (const [w, col] of [[4.4, alpha(lo, a * .8)], [1.8, alpha(hi, a)]]) { line(c, [[x - cos(an) * l * .4, y - sin(an) * l * .4], [x + cos(an) * l, y + sin(an) * l]], col, w * s); for (const d of [-1, 1]) line(c, [[x + cos(an) * l * .3, y + sin(an) * l * .3], [x + cos(an) * l * .3 + cos(an + d) * l * .42, y + sin(an) * l * .3 + sin(an + d) * l * .42]], col, w * s * .7); } return; }
    if (kind === 'melt' || kind === 'water') { V.drop(c, x, y, 5.4 * s, a); el(c, x + 6 * s, y + 4 * s, 2 * s, 2.4 * s, alpha(hi, a), alpha(lo, a), .8); return; }
    if (kind === 'stone' || kind === 'dust') { V.puff(c, x, y, 17 * s, .5 * a); c.fillStyle = alpha(lo, a); c.beginPath(); c.moveTo(x - 4 * s, y); c.lineTo(x, y - 4.6 * s); c.lineTo(x + 5 * s, y - s); c.lineTo(x + s, y + 4 * s); c.fill(); return; }
    if (kind === 'leaf') { V.leaf(c, A.matter.skin({ lod: 1 }), x, y, 6 * s, an, 0); return; }
    V.puff(c, x, y, 15 * s, .55 * a); c.fillStyle = alpha(i % 2 ? hi : lo, a); c.fill(A.soft.starPath(x, y, 8.5 * s, 4, .2));
  }
  V.shift.reset = () => { memory = new WeakMap(); V.gorge?.reset(); };
  V.shift.time = LEN;
})(ObjectArt);
