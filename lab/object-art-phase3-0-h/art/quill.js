/* 羽ペン（Phase 3.0-H）。青い硝子のインクびんに差した、大きな羽。
   ・羽は軸の左右で幅が違い、ふちに二か所の切れこみがある。細い軸だけになる根もとも、輪郭が切れない太さを保つ
   ・浮くと、羽だけがびんから抜けて上に立つ。軽い物（ふわふわ）だと、置いた姿との違いで分かる */
(A => {
  'use strict';
  const { rng, lerp, alpha, pathOf, fill, stroke, clip, sliver, memo } = A, M = A.matter, E = A.soft, B = A.brush, { at, line, lin, el, shape, lathe, barrelLight, hoop, TILT } = M, { sin, cos, PI, pow } = Math;
  const shapeOf = memo(() => ({ seed: 1, box: { x0: -27, x1: 43, y0: -103, y1: 14 } }));
  // 軸の曲線。t=0 がペン先、1 が羽の先
  const rib = t => [lerp(0, 27, t) + sin(t * PI) * -7, lerp(0, -70, t) - sin(t * PI * .9) * 3], CUT = [[-1, .46], [-1, .72], [1, .58], [1, .84]];
  const VANE = pathOf(p => { const q = s => Array.from({ length: 25 }, (_, i) => { const t = lerp(.27, 1, i / 24), a = rib(t - .01), b = rib(Math.min(1, t + .01)), l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, nx = -(b[1] - a[1]) / l, ny = (b[0] - a[0]) / l, u = (t - .27) / .73, w = (s < 0 ? 12.5 : 8) * pow(sin(PI * pow(u, .62)), .72) * (1 - CUT.filter(k => k[0] === s).reduce((n, k) => Math.max(n, .55 * Math.max(0, 1 - Math.abs(t - k[1]) / .025)), 0)), o = rib(t); return [o[0] - nx * s * w, o[1] - ny * s * w]; }); const L = q(-1), R = q(1).reverse(); [...L, ...R].forEach((k, i) => i ? p.lineTo(...k) : p.moveTo(...k)); p.closePath(); });
  function feather(c, S, x, y, r) {
    const w = S('white'), b = S('blue'), ink = S.ink('cloth'), g = S.burnt ? S('straw') : w; c.save(); c.translate(x, y); c.rotate(r); if (S.lw) stroke(c, VANE, ink, S.lw); fill(c, VANE, lin(c, 0, -10, 22, -78, [0, at(g, 4.6)], [.45, at(g, 4)], [.72, S.plain ? at(g, 2.7) : at(b, 3.6)], [1, S.plain ? at(g, 1.6) : at(b, 1.9)]));
    clip(c, VANE, () => { if (!S.lod) return; for (let i = 0; i < 26; i++) { const t = .28 + i * .028, o = rib(t), e = rib(Math.min(1, t + .1)); [[-1, 13], [1, 9]].forEach(([s, l]) => { const dx = e[0] - o[0], dy = e[1] - o[1], h = Math.hypot(dx, dy) || 1, nx = -dy / h * -s, ny = dx / h * -s; line(c, [o, [o[0] + nx * l + dx * .9, o[1] + ny * l + dy * .9]], alpha(S.plain ? at(g, 1.2) : t > .66 ? at(b, i % 2 ? 1.4 : 4.6) : at(w, i % 2 ? 2 : 5), .55), .7); }); } c.fillStyle = alpha('#3a2f66', .16); c.beginPath(); for (let i = 0; i <= 10; i++) { const o = rib(.27 + i * .073); i ? c.lineTo(...o) : c.moveTo(...o); } c.lineTo(50, -60); c.lineTo(20, 0); c.fill(); });
    const s = Array.from({ length: 12 }, (_, i) => rib(i / 11.5)); line(c, s.slice(0, 5), ink, 3.6, true); line(c, s, S.lod ? alpha(at(S('bone'), 1), .9) : ink, 1.9, true); line(c, s, at(S('bone'), 4.4), 1.2, true);
    // 根もとの綿羽と、削ったペン先
    if (S.lod) { c.strokeStyle = at(w, 4.8); c.lineWidth = 1; c.lineCap = 'round'; c.beginPath(); [[.24, -1, 5], [.27, 1, 4], [.3, -1, 6]].forEach(([t, k, l]) => { const q = rib(t); c.moveTo(...q); c.quadraticCurveTo(q[0] + k * l * .7, q[1] + 1, q[0] + k * l, q[1] - 2); }); c.stroke(); } fill(c, shape([[-1.4, -3], [1.5, -3.4], [-.6, 3.4]]), S.plain ? at(S('bone'), 1.6) : '#3a2a5c'); c.restore();
  }
  function bottle(c, S) {
    const gl = S('plum'), g = S('brass'), ink = S.line('glass'), p = pathOf(k => { k.moveTo(-11.5, -14); k.quadraticCurveTo(-14, -13, -14, -9); k.lineTo(-13, .6); k.quadraticCurveTo(-12, 3.4, 0, 3.6); k.quadraticCurveTo(12, 3.4, 13, .6); k.lineTo(14, -9); k.quadraticCurveTo(14, -13, 11.5, -14); k.quadraticCurveTo(7, -16, 6, -17.6); k.lineTo(-6, -17.6); k.quadraticCurveTo(-7, -16, -11.5, -14); k.closePath(); }); if (S.lw) stroke(c, p, ink, S.lw); fill(c, p, lin(c, -14, 0, 14, 0, [0, at(gl, 2.4)], [.2, at(gl, 3.5)], [.5, at(gl, 1.7)], [.85, at(gl, .7)], [1, at(gl, 2.6)]));
    if (S.lod) clip(c, p, () => { c.fillStyle = S.plain ? alpha(at(gl, 0), .5) : S.ice ? '#5b7fc0' : '#1d1238'; c.beginPath(); c.moveTo(-15, -7.4); c.quadraticCurveTo(0, -4.6, 15, -7.4); c.lineTo(15, 6); c.lineTo(-15, 6); c.fill(); line(c, [[-13, -7.2], [0, -5], [13, -7.2]], alpha(at(gl, 4.4), .7), .8, true); el(c, -8.6, -3.4, 1.4, 4.4, alpha('#ffffff', S.plain ? .3 : .75), 0, 0, .1); el(c, -9, -11, 2.6, 1, alpha('#ffffff', .7), 0, 0, -.4); fill(c, E.starPath(2, -2, 3.6, 5, .45), alpha(at(g, 4), .95)); });
    hoop(c, 0, -21, -17.6, 6.2, 6.6, g, { lod: S.lod, line: S.lw ? S.line('metal') : null, lw: S.lw * .75, shade: 0 }); el(c, 0, -21, 5.6, 5.6 * TILT, S.plain ? at(gl, .3) : '#1b1030', S.lod ? at(g, 4.6) : null, .8); void barrelLight; void lathe;
  }
  function draw(c, G, o = {}) {
    const S = E.skin(o); E.ground(c, S, 34, 2.4, 0, 4.4); const y = S.up ? -24 : -14, r = S.up ? -.2 : 0; if (S.up) { bottle(c, S); feather(c, S, 1, y, r); } else { feather(c, S, .6, y, r); bottle(c, S); const g = S('brass'), s = [.075, .1, .125, .15].map(t => [rib(t)[0] + .6, rib(t)[1] + y]); /* びんの口をかいたあと、口から上に出ている軸だけを重ね直す。切り抜きで分けると、紙の大きさしだいで縁の数画素が変わる */ line(c, s, S.ink('cloth'), 3.6, true); line(c, s, at(S('bone'), 4.4), 1.2, true); c.strokeStyle = at(g, 4.6); c.lineWidth = .9; c.beginPath(); c.ellipse(0, -21, 6, 6 * TILT, 0, .1, PI - .1); c.stroke(); }
    // 紙に散ったインク
    if (!S.plain && S.ground && S.lod) [[17, 3.6, 2.3], [21.5, 1.6, 1.1], [-17, 4.6, 1.4]].forEach(([x, q, a]) => el(c, x, q, a, a * .5, S.ice ? '#5b7fc0' : '#2a1a48'));
    if (S.wet && S.lod) { B.bead(c, 12, -46, 1.4); B.bead(c, 19, -62, 1.2); B.bead(c, 4, -30, 1.1); } E.eyes(c, S, 0, -5, { gap: 5.4, k: .66 }); void rng; void sliver;
  }
  A.kinds.feather = { id: 'feather', name: '羽ペン', crafted: true, unique: true, size: [40, 40], shape: shapeOf, draw, anchors: (G, o = {}) => ({ hold: o.up ? [2, -40] : [2, -29], tip: o.up ? [1, -22] : [0, -12], plume: [18, -64], ink: [0, -20] }), box: G => G.box, seeds: [1], slim: 6, states: { normal: 'びんに差してある' } };
})(ObjectArt);
