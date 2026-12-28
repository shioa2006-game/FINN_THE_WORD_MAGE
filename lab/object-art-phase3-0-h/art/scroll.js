/* 巻物（Phase 3.0-H）。書庫の床にほどけた巻物。ほとんど白い。
   ・字は左の端にだけ残り、右へ行くほどうすれて消える。「名を食べられた」書庫の様子を、紙そのもので見せる
   ・左右の軸から紙がたわんで広がる。端の木の玉と、切れた封ろうのひも */
(A => {
  'use strict';
  const { rng, lerp, alpha, pathOf, fill, stroke, clip, memo, TAU } = A, M = A.matter, E = A.soft, B = A.brush, { at, line, lin, el, shape } = M, { sin, PI } = Math;
  const L = -27, R0 = 27, shapeOf = memo(() => ({ seed: 1, box: { x0: -45, x1: 47, y0: -46, y1: 19 } }));
  // 紙の上の点。u 左から右、v 奥から手前。まん中が少し沈む
  const spot = (u, v) => [lerp(L + 3, R0 - 2, u) + (v - .5) * -5, lerp(-24, 1.5, v) + sin(u * PI) * 2.6 - (1 - v) * 1.2], sheet = pathOf(p => { for (let i = 0; i <= 10; i++) { const q = spot(i / 10, 0); i ? p.lineTo(...q) : p.moveTo(...q); } for (let i = 10; i >= 0; i--) p.lineTo(...spot(i / 10, 1)); p.closePath(); });
  // 巻いた紙の筒。x は中心、r は太さ、奥から手前へ斜めに置く
  function roll(c, S, x, r, side) {
    const pp = S('paper'), w = S('walnut'), g = S('brass'), ink = S.ink('paper'), a = [x + 3.6, -25 - r * .3], b = [x - 3.6, 2.6 - r * .3], dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy), nx = -dy / l * r, ny = dx / l * r;
    const knob = (q, s, k) => { const e = [q[0] + dx / l * s * 4.4, q[1] + dy / l * s * 4.4], t = [q[0] + dx / l * s * 7.6, q[1] + dy / l * s * 7.6]; line(c, [q, e], S.line('wood'), 5.6); line(c, [q, e], at(w, 2.4), 3.2); el(c, t[0], t[1], 3.5 * k, 3.3 * k, at(w, 2.8), S.lw ? S.line('wood') : null, S.lw * .8); if (S.lod) { el(c, t[0] - 1, t[1] - 1.1, 1.2, 1, at(w, 4.6)); el(c, e[0], e[1], 2.3, 2, at(g, 3.4)); } }; knob(a, -1, .92);
    const body = pathOf(p => { p.moveTo(a[0] + nx, a[1] + ny); p.lineTo(b[0] + nx, b[1] + ny); p.ellipse(b[0], b[1], r, r * .52, Math.atan2(ny, nx), 0, PI, true); p.lineTo(a[0] - nx, a[1] - ny); p.ellipse(a[0], a[1], r, r * .52, Math.atan2(ny, nx), PI, 0, true); p.closePath(); }); if (S.lw) stroke(c, body, ink, S.lw); fill(c, body, lin(c, x - r, -12 + ny * .2, x + r, -12, [0, at(pp, 3.4)], [.26, at(pp, 5)], [.6, at(pp, 3.9)], [1, at(pp, 1.8)]));
    if (S.lod) { clip(c, body, () => { for (let i = 0; i < 4; i++) { const k = -.5 + i * .4; line(c, [[a[0] + nx * k, a[1] + ny * k], [b[0] + nx * k, b[1] + ny * k]], alpha(at(pp, i % 2 ? 2 : 1.3), .5), .6); } }); }
    // 手前の端に見える渦
    c.save(); c.translate(b[0], b[1]); el(c, 0, 0, r, r * .62, at(pp, 3.4), S.lod ? alpha(ink, .8) : null, .9); if (S.lod) { c.strokeStyle = alpha(at(pp, 1), .8); c.lineWidth = .7; c.beginPath(); for (let i = 0; i <= 40; i++) { const t = i / 40 * TAU * 2.1, k = r * (1 - i / 48) * .9; const px = Math.cos(t) * k, py = Math.sin(t) * k * .62; i ? c.lineTo(px, py) : c.moveTo(px, py); } c.stroke(); } c.restore(); knob(b, 1, 1); void side;
  }
  function draw(c, G, o = {}) {
    const S = E.skin(o), pp = S('paper'), ink = S.ink('paper'), rnd = rng(3, 931); E.ground(c, S, 70, 0, 0, 7); { const q = pathOf(p => p.addPath(sheet)); if (!S.up && S.ground) B.drop(c, q, 1.5, 3, .3); }
    if (S.lw) stroke(c, sheet, ink, S.lw); fill(c, sheet, lin(c, L, 0, R0, 0, [0, at(pp, 2.6)], [.16, at(pp, 4)], [.42, at(pp, 4.9)], [.72, at(pp, 5)], [.93, at(pp, 4.1)], [1, at(pp, 2.4)]));
    clip(c, sheet, () => {
      if (S.lod) { // 残った字。行の頭だけが濃く、右へ消えていく
        const pen = S.plain ? at(pp, 1) : S.ice ? '#5f7ba6' : '#5b3b52'; for (let r = 0; r < 4; r++) { const v = .2 + r * .2, n = [6, 4, 5, 3][r]; for (let k = 0; k < n; k++) { const u = .1 + k * .085 + rnd.pm(.008), a = Math.max(0, .9 - k * .17 - r * .05), [x, y] = spot(u, v); if (a <= 0) continue; line(c, [[x - 1.6, y - 1], [x + 1.6, y - 1.2]], alpha(pen, a), .9); line(c, [[x + .2, y - 1.8], [x - .3, y + 1.3]], alpha(pen, a * .9), .85); if ((k + r) % 2) line(c, [[x - 1.4, y + 1.2], [x + 1.7, y + .9]], alpha(pen, a * .8), .8); } } 
        // 頭の飾り文字。一つだけ色が残る
        const [x, y] = spot(.115, .1); el(c, x, y + .4, 2.8, 2.1, S.plain ? at(pp, 2) : S.ice ? '#8fb4d8' : '#b5503f'); el(c, x - .4, y, 1, .8, at(S('sun'), 4)); [[.3, .1, .3, .95], [.62, .02, .63, .98]].forEach(q => line(c, [spot(q[0], q[1]), spot(q[2], q[3])], alpha(at(pp, 3), .7), .7)); line(c, [spot(.06, .93), spot(.5, .95), spot(.94, .93)], alpha(at(pp, 5), .9), .8, true); }
      if (S.wet && !S.ice) [[.3, .42, 9, 4], [.68, .66, 11, 4.6], [.52, .2, 6, 2.6]].forEach(([u, v, a, b]) => { const [x, y] = spot(u, v); el(c, x, y, a, b, alpha(at(pp, 1.5), .5)); el(c, x + .6, y + .5, a * .8, b * .74, alpha(at(pp, 3), .7)); });
      if (S.burnt) { c.fillStyle = lin(c, 6, 0, R0, 0, '#120d1800', '#120d18cc'); c.fillRect(0, -40, 40, 50); }
    });
    roll(c, S, L - 1, 6.4, -1); roll(c, S, R0 + 1.5, 4.6, 1);
    // 焦げた右下は、紙がちぎれて炭のふちが残る
    if (S.burnt && S.lod) { const q = [[10, 3.8], [12, -.6], [15.6, 1], [17, -4.6], [21, -2]]; line(c, q, '#0c0810', 2.6); line(c, q.map(([x, y]) => [x - .7, y - .8]), '#8d5a44', .7); }
    // ほどけたひもと、割れた封ろう
    { const v = S('velvet'), q = [[-31, 1], [-24, 6], [-14, 5.4], [-9, 8.6], [-1, 7]]; line(c, q, S.line('wood'), 3, true); line(c, q, at(v, 2.8), 1.6, true); el(c, -33, -3, 4.3, 3.9, at(v, 2.7), S.line('wood'), 1.3); if (S.lod) { el(c, -34, -4.1, 1.8, 1.2, at(v, 4.4)); fill(c, E.starPath(-32.8, -2.7, 2.4, 5, .45), at(v, 1.2)); } }
    if (S.wet && S.lod) [[8, -9, 1.5], [-9, -17, 1.2], [15, -18, 1.1]].forEach(q => B.bead(c, ...q)); E.eyes(c, S, 2, -13, { gap: 8, k: .86 }); void shape;
  }
  A.kinds.scroll = { id: 'scroll', name: '巻物', crafted: true, unique: true, size: [64, 34], shape: shapeOf, draw, anchors: () => ({ left: [-30, -12], right: [30, -12], center: [0, -10], seal: [-33, -3] }), box: G => G.box, seeds: [1], states: { normal: 'ほどけている' } };
})(ObjectArt);
