/* 紙の巣（遺跡の奥）。大紙魚リブラが、かじったページを集めて作った寝床。
   まるくくぼんだ器の形。ふちのかじり跡、折れた角、読めない文字、挿絵の切れはし、しおりのひもで「本だった物」と分かる。
   リブラがこの上に重なっても位置が分かるよう、左右に大きくはみ出した紙と、床に散った切れはしを置く。 */
(A => {
  'use strict';
  const V = A.vivid, M = A.matter, { rng, clamp, lerp, mix, alpha, pathOf, fill, stroke, clip, smooth, TAU } = A, { el, line, shape, at, lin } = M, { sin, cos, PI, max, min, abs, hypot } = Math;
  const RIM = { x: 0, y: -25, rx: 57, ry: 13 };
  const shapeOf = A.memo(seed => { const R = rng(seed, 5701), front = [], back = [], floor = [];
    for (let i = 0; i < 9; i++) { const u = i / 8, a = PI + u * PI; back.push({ x: cos(a) * 52, y: -27 + sin(a) * 11, w: R.in(23, 31), h: R.in(17, 23), r: lerp(-.8, .8, u) + R.pm(.2), s: R.int?.(0, 999) ?? i * 71 + 3, v: 3 - abs(u - .4) * .8 }); }
    for (let row = 0; row < 3; row++) { const n = 8 - (row === 0 ? 1 : 0); for (let i = 0; i < n; i++) { const u = (i + (row % 2 ? .1 : .5)) / n, a = PI - u * PI, k = [.86, 1.03, 1.06][row]; front.push({ x: cos(a) * 57 * k, y: [-3, -11, -20][row] + sin(a) * [6, 9, 10][row], w: R.in(25, 33), h: R.in(15, 19), r: lerp(.42, -.42, u) + R.pm(.26), s: i * 37 + row * 211 + 5, v: [2.7, 3.4, 4.1][row] + (.42 - u) * 1.5 + R.pm(.25), row }); } }
    for (const [x, y, w, r] of [[-88, 2, 19, .3], [-79, 10, 15, -.5], [86, 6, 20, -.24], [73, 13, 14, .5], [-30, 14, 13, .15], [97, -3, 12, .8]]) floor.push({ x, y, w, h: w * .62, r, s: (x * 7 | 0) + 900, v: 3.6 });
    return { seed, front, back, floor, phase: 1, box: { x0: -116, x1: 116, y0: -76, y1: 30 } }; });
  // 紙片1枚。かじり跡・折れた角・文字の列
  function scrap(c, S, q, o = {}) {
    const R = rng(q.s + 17, 5702), { w, h } = q, kind = (q.s % 7 + 7) % 7, base = S('paper'), cols = S.burnt || S.stone || S.pale ? base : kind % 3 === 1 ? base.map((k, i) => mix(k, ['#4a4068', '#6d6190', '#a298c0', '#cdc5e2', '#e9e4f6', '#ffffff'][i], .55)) : base, x0 = -w / 2, y0 = -h / 2, ink = S.line('paper'), bites = [[x0 + w * R.in(.2, .4), y0, R.in(2.2, 3.4)], [x0 + w * R.in(.6, .8), y0 + .4, R.in(1.8, 3)], [-x0, y0 + h * R.in(.4, .7), R.in(2, 3.2)]];
    c.save(); c.translate(q.x, q.y); c.rotate(q.r); if (o.flat) c.transform(1, 0, -.4, .62, 0, 0);
    const p = pathOf(k => { k.moveTo(x0, y0 + R.pm(1)); for (const [x, y, r] of bites.slice(0, 2)) { k.lineTo(x - r, y); k.arc(x - r * .3, y, r * .72, PI, 0, true); k.arc(x + r * .9, y, r * .6, PI, 0, true); } k.lineTo(-x0 - 5, y0); k.lineTo(-x0, y0 + 4.4); const [, by, br] = bites[2]; k.lineTo(-x0, by - br); k.arc(-x0, by, br * .8, -PI / 2, PI / 2, true); k.lineTo(-x0 - R.in(0, 2), -y0); for (let i = 1; i < 5; i++) k.lineTo(lerp(-x0, x0, i / 5), -y0 + R.pm(1.3)); k.lineTo(x0 + R.in(0, 2), -y0); k.closePath(); });
    c.save(); c.translate(1.6, 2.6); fill(c, p, alpha('#22142e', .34)); c.restore(); if (S.lw) stroke(c, p, ink, 1.9); fill(c, p, lin(c, x0, y0, x0 * .2, -y0, at(cols, q.v + .7), at(cols, q.v), at(cols, q.v - .9)));
    if (S.lod) { clip(c, p, () => { const tk = S.stone ? at(base, 1.4) : S.burnt ? '#1c1218' : ['#5b4a78', '#6a4a48', '#3f5a86'][q.s % 3] || '#5b4a78';
      if (kind === 2) { el(c, -w * .2, .6, h * .27, h * .27, alpha(S.stone || S.pale ? tk : '#5d8fc4', .5), alpha(tk, .8), .8); V.star4(c, -w * .2, .6, h * .2, S.stone || S.pale ? at(base, 5) : '#f3cc62'); for (let i = 0; i < 3; i++) line(c, [[w * .06, y0 + 4.4 + i * 3], [w * .36 - R() * 3, y0 + 4.4 + i * 3]], alpha(tk, .6), .95); } // 挿絵の切れはし
      else for (let y = y0 + 4; y < -y0 - 1.6; y += 2.9) { let x = x0 + 2.8; while (x < -x0 - 3.4) { const l = min(R.in(1.8, 5.4), -x0 - 3 - x); line(c, [[x, y], [x + l, y + R.pm(.2)]], alpha(tk, kind === 5 ? .85 : .58), 1); x += l + 1.5; } if (kind === 5 && y < y0 + 5) { line(c, [[x0 + 3, y + 1.8], [x0 + w * .6, y + 1.8]], alpha(S.stone || S.pale ? tk : '#b8433f', .7), .8); } }
      line(c, [[x0 + w * .52, y0], [x0 + w * .5, -y0]], alpha(at(cols, q.v - 1.6), .38), 1.1); line(c, [[x0 + w * .52 + 1, y0], [x0 + w * .5 + 1, -y0]], alpha('#ffffff', .4), .8); }); // 折り目
      const f = shape([[-x0 - 5, y0], [-x0, y0 + 4.4], [-x0 - 5.4, y0 + 5]]); stroke(c, f, alpha(ink, .8), 1); fill(c, f, at(cols, q.v + 1.1)); line(c, [[x0 + .8, -y0 - .8], [x0 + .8, y0 + 1]], alpha('#ffffff', .5), .8); }
    c.restore();
  }
  function draw(c, G, o = {}) {
    const S = M.skin(o), st = V.words(o.state), pp = S('paper'), ink = S.line('paper'), R = rng(G.seed, 5703); if (S.role !== 'none' && !S.up) { M.contact(c, S, 172, 3, 3, 15); if (S.ground !== false) G.floor.forEach(q => scrap(c, S, q, { flat: 1 })); }
    G.back.forEach(q => scrap(c, S, q));
    // くぼみ。体の重みで沈んだ底
    const hole = V.oval(RIM.x, RIM.y, RIM.rx - 3, RIM.ry), dark = S.pale ? '#b3aecb' : S.stone ? at(S('stone'), .5) : S.ice ? '#2c5f94' : '#2a1a34', mid = S.pale ? '#d6d2e6' : S.stone ? at(S('stone'), 1.6) : S.ice ? '#5fa6d0' : '#6e5068'; stroke(c, hole, ink, 2.4); fill(c, hole, lin(c, 0, RIM.y - 13, 0, RIM.y + 14, dark, mid)); clip(c, hole, () => { for (let i = 0; i < 9; i++) { const u = i / 8; scrap(c, S, { x: lerp(-46, 46, u), y: RIM.y + 5 + sin(u * PI) * 5, w: 24, h: 11, r: (u - .5) * .7 + R.pm(.2), s: 400 + i * 13, v: 1.8 - abs(u - .55) * .9 }); } c.fillStyle = lin(c, 0, RIM.y - 13, 0, RIM.y + 7, alpha(dark, .92), alpha(dark, 0)); c.fillRect(-64, RIM.y - 16, 128, 24); });
    // 手前の壁。下の段から重ねる
    const wall = pathOf(k => { k.moveTo(-60, -24); k.bezierCurveTo(-64, 4, -40, 9, 0, 9); k.bezierCurveTo(40, 9, 64, 4, 60, -24); k.bezierCurveTo(44, -10, -44, -10, -60, -24); k.closePath(); }); if (S.lw) stroke(c, wall, ink, S.lw); fill(c, wall, lin(c, 0, -20, 0, 9, at(pp, 2.2), at(pp, .7)));
    for (const row of [0, 1, 2]) { G.front.filter(q => q.row === row).sort((a, b) => abs(b.x + 10) - abs(a.x + 10)).forEach(q => scrap(c, S, q)); if (row === 1) ribbon(c, S); }
    c.fillStyle = 'transparent'; if (st.has('vine') || st.has('bloom')) V.ivy(c, S, V.arc(0, -22, 60, 16, PI * .98, PI * .02, 14), R, { r: 6, bloom: st.has('bloom'), hang: 14 });
    if (S.wet && !S.ice) for (const [x, y] of [[-40, -14], [-12, -4], [22, -8], [48, -16], [6, -16]]) V.drop(c, x, y, 2.6);
    if (S.burnt) for (let i = 0; i < 12; i++) el(c, R.pm(54), R.in(-24, 4), 1.4, 1.1, R.pick(['#ff8a3c', '#ffce5a', '#5a3a40']));
    if (S.ice) { // 霜は紙の上のふちに積もり、切れ目のある帯になる
      for (const [a, b, h] of [[.99, .8, 4.6], [.74, .5, 5.4], [.45, .3, 4.2], [.25, .01, 5]]) V.rime(c, R, V.arc(0, -29, 62, 10, PI * a, PI * b, 8), h); for (const [a, b, h] of [[1.04, 1.22, 4], [1.28, 1.52, 5], [1.58, 1.74, 3.8], [1.8, 1.96, 4.6]]) V.rime(c, R, V.arc(0, -34, 54, 13, PI * a, PI * b, 8), h);
      V.drips(c, Array.from({ length: 12 }, (_, i) => { const a = PI * (.93 - i * .078) + R.pm(.03); return [cos(a) * 60, -24 + sin(a) * 9.4, R.in(6, 21), R.in(1.4, 2.8)]; })); clip(c, hole, () => { for (let i = 0; i < 5; i++) { const x = -40 + i * 19 + R.pm(4), y = RIM.y + 8; line(c, [[x, y], [x + 5, y - 8], [x + 12, y - 12]], alpha('#ffffff', .6), .9, true); for (let j = 1; j < 4; j++) for (const d of [-1, 1]) line(c, [[x + j * 2.6, y - j * 3.2], [x + j * 2.6 + d * 3 + 2, y - j * 3.2 - 1.6 + d * .6]], alpha('#ffffff', .45), .7); } el(c, -20, RIM.y - 1, 22, 2.4, alpha('#ffffff', .28)); }); }
    if (S.hurt) M.crack(c, R, -8, -20, 10, 6, 3, pp);
  }
  // しおりのひもと、羽根ペンの折れた1本
  function ribbon(c, S) { const v = S('velvet'), ink = S.line('cloth') || S.line('wood'), q = [[30, -18], [37, -8], [33, 2], [41, 10], [38, 17]]; line(c, q, ink, 6.4, true); line(c, q, at(v, 3.4), 3.6, true); line(c, q.map(([x, y]) => [x - .9, y]), alpha(at(v, 4.8), .8), 1, true); const t = shape([[35.4, 15], [41, 17], [41, 24], [37.6, 21], [34, 23]]); stroke(c, t, ink, 1.8); fill(c, t, at(v, 3)); }
  function live(c, G, o = {}) {
    const S = M.skin(o), t = o.t || 0; if (S.ice) return V.twinkle(c, [[-44, -30, 8], [30, -36, 7], [56, -14, 6]], t, o.calm); if (S.stone || S.pale || S.burnt || S.wet) return;
    // かじり残しの文字が、くぼみから浮いてはほどける
    c.save(); c.textAlign = 'center'; for (let i = 0; i < 6; i++) { const k = o.calm ? .28 + i * .06 : (t * .11 + i / 6) % 1, x = (i - 2.5) * 16 + sin(t * .8 * (o.calm ? 0 : 1) + i * 2.3) * 5, y = -25 - k * 34, a = sin(min(1, k * 1.05) * PI); glyph(c, x, y, 2.3 + (i % 3) * .45, i, a); } c.restore();
  }
  // 本編の文字に見えないよう、線だけで作った「読めない字」
  const GLYPH = [[[-1, -1, 1, -1], [0, -1, 0, 1], [-1, .3, 1, .3]], [[-1, -1, -1, 1], [-1, 1, 1, 1], [1, 1, 1, -.4], [-1, -.2, .4, -.2]], [[0, -1.1, -1, 0], [-1, 0, 0, 1.1], [0, 1.1, 1, 0]], [[-1, -.8, 1, -.8], [1, -.8, -1, 1], [-1, 1, 1, 1]], [[0, -1, 0, 1], [0, -.6, 1, .1], [0, .2, -1, .9]], [[-1, -1, 0, 0], [1, -1, 0, 0], [0, 0, 0, 1.1]]];
  const glyph = (c, x, y, r, i, a) => { if (a < .03) return; V.puff(c, x, y, r * 2.6, a * .32); const p = pathOf(k => GLYPH[i % 6].forEach(([a0, b0, a1, b1]) => { k.moveTo(x + a0 * r, y + b0 * r); k.lineTo(x + a1 * r, y + b1 * r); })); c.lineCap = 'round'; stroke(c, p, alpha('#6a4a1e', a * .6), 2.1); stroke(c, p, alpha('#fff0b4', a), 1); };
  V.add({ id: 'nest', name: '紙の巣', size: [140, 40], shape: shapeOf, draw, live, anchors: () => ({ hollow: [0, -22], front: [0, -8] }), face: [-4, -10, { k: 1.05, gap: 10 }], box: G => G.box, states: { normal: 'ページの寝床', wet: 'ぬれた', burnt: '焼けた', ice: '凍った', stone: '石になった' } }, {
    takes: V.skins([V.own('pale'), V.own('stone'), V.own('burnt'), V.own('ice'), V.own('wet')], [['bloom', s => s.flower, ['flower']], ['vine', s => s.vine || s.plant, ['vine']]]), hit: 'front', why: 'リブラが丸くなって眠れる幅'
  });
})(ObjectArt);
