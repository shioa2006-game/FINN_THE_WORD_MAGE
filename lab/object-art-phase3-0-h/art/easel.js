/* 描きかけの絵（Phase 3.0-H）。海のむこうの、塔だらけの都。どの地図にもない。
   ・布の左上から描き進めた途中で、右下は下がきの線と生の布のまま。「描きかけ」が文字なしで分かる
   ・ぬれると絵の具が流れ、焦げると布の中ほどが抜けて、向こうの骨が見える
   ・画架は細い角材3本。脚の間と布の下は、選ぶ形でも本当のすき間になる */
(A => {
  'use strict';
  const { rng, lerp, mix, alpha, pathOf, fill, stroke, clip, TAU, memo } = A, M = A.matter, E = A.soft, B = A.brush, { at, line, lin, el, shape, quad, plank } = M, { sin, cos, PI } = Math;
  const X0 = -32, X1 = 32, Y0 = -93, Y1 = -39, TOWER = [[-29, 9, 5], [-23, 15, 6], [-17, 11, 4], [-12, 21, 6.4], [-5, 14, 5], [0, 26, 7.4], [8, 17, 5], [13, 23, 6], [20, 13, 5], [26, 18, 5.6]];
  const shapeOf = memo(() => ({ seed: 1, box: { x0: -43, x1: 55, y0: -116, y1: 16 } })), bar = (x0, y0, x1, y1, w) => { const l = Math.hypot(x1 - x0, y1 - y0), nx = (y1 - y0) / l * w / 2, ny = -(x1 - x0) / l * w / 2; return quad([[x0 + nx, y0 + ny], [x1 + nx, y1 + ny], [x1 - nx, y1 - ny], [x0 - nx, y0 - ny]]); };
  const stick = (c, S, R, x0, y0, x1, y1, w, v) => { const q = bar(x0, y0, x1, y1, w); if (S.lw) stroke(c, M.rim(q), S.line('wood'), S.lw * .95); plank(c, q, S('pine'), R, { v, lod: S.lod, knot: 0, round: .7 }); };
  function tower(c, S, [x, h, w], y, ink, done) { const s = S('stone'), r = S('blue'), wd = w * .5, top = y - h, body = shape([[x - wd, y], [x - wd * .86, top], [x + wd * .86, top], [x + wd, y]]), cap = shape([[x - wd * 1.15, top + .4], [x, top - w * 1.1], [x + wd * 1.15, top + .4]]); if (!done) { [body, cap].forEach(p => stroke(c, p, ink, .75)); line(c, [[x, top + 3], [x, top + 5]], ink, .8); return; } fill(c, body, lin(c, x - wd, 0, x + wd, 0, at(s, 4.9), at(s, 3.6), at(s, 2.3))); fill(c, cap, lin(c, x - wd, 0, x + wd, 0, at(r, 3.6), at(r, 2.2), at(r, 1))); if (S.lod) { c.fillStyle = S.plain ? at(s, 1) : '#ffe79a'; c.fillRect(x - .7, top + 2.6, 1.4, 2); if (h > 14) c.fillRect(x - .7, top + 8, 1.4, 2); } }
  function picture(c, S) {
    const pp = S('paper'), w = S('water'), sky = S('blue'), sun = S('sun'), rs = S('orange'), R = rng(4, 911), sea = -58, pen = S.plain ? at(pp, 1) : '#7d6a72', frame = shape([[X0, Y0], [X1, Y0], [X1, Y1], [X0, Y1]]);
    fill(c, frame, lin(c, X0, Y0, X1, Y1, at(pp, 4.8), at(pp, 4.1))); clip(c, frame, () => {
      // 下がき：右下に残る
      [[8, 17, 5], [13, 23, 6], [20, 13, 5], [26, 18, 5.6]].forEach(q => tower(c, S, q, sea + 3, pen, false)); line(c, [[4, sea + 4], [40, sea + 3]], pen, .8); [[10, -50, 9], [22, -46, 12], [12, -43, 7]].forEach(([x, y, l]) => line(c, [[x, y], [x + l * .5, y - 1.4], [x + l, y]], pen, .7, true));
      // 塗った所。右下の縁は、筆あとのままぎざぎざに終わる
      const done = pathOf(p => { p.moveTo(X0, Y0); p.lineTo(X1 - 3, Y0); [[29, -86], [24, -84], [27, -78], [18, -76], [21, -70], [12, -69], [15, -63], [6, -61], [9, -55], [1, -54], [4, -49], [-6, -47], [-3, -43], [-13, -42.5], [-11, Y1], [X0, Y1]].forEach(q => p.lineTo(...q)); p.closePath(); });
      clip(c, done, () => { c.fillStyle = lin(c, 0, Y0, 0, sea + 3, at(sky, 2.6), at(sky, 3.9), at(sun, 4.2), at(rs, 3.8)); c.fillRect(X0, Y0, 64, sea - Y0 + 4); if (S.lod) { for (let i = 0; i < 26; i++) { const x = R.in(X0, X1), y = R.in(Y0, sea), l = R.in(4, 10); line(c, [[x, y], [x + l, y - 1]], alpha(at(y > -72 ? sun : sky, R.in(3, 5)), .4), R.in(1, 2.4)); } el(c, -20, -80, 7, 2.4, alpha(at(pp, 5), .8)); el(c, -14, -82, 6, 2.6, alpha(at(pp, 5), .85)); el(c, 8, -87, 7, 2, alpha(at(pp, 5), .7)); } el(c, 13, -80, 3.6, 3.6, at(sun, 4.8)); 
        TOWER.forEach(q => tower(c, S, [q[0], q[1], q[2]], sea + 4, pen, true)); c.fillStyle = lin(c, 0, sea + 2, 0, Y1, at(w, 3.4), at(w, 2.3), at(w, 1.4)); c.fillRect(X0, sea + 2, 64, 24); if (S.lod) for (let i = 0; i < 20; i++) { const x = R.in(X0, 8), y = R.in(sea + 4, Y1 - 1); line(c, [[x, y], [x + R.in(3, 8), y]], alpha(at(w, i % 3 ? 4.2 : 1.2), .6), .8); } fill(c, shape([[-23, -47], [-15, -47], [-16.6, -44], [-21.6, -44]]), at(S('oak'), 1.4)); fill(c, shape([[-19, -48], [-19, -55], [-14, -48.6]]), at(pp, 4.8)); });
      if (S.lod) stroke(c, done, alpha(at(pp, 1.4), .28), 1);
      if (S.wet && !S.ice) { [[-26, -88, 13, '#3b80b6'], [-15, -66, 25, '#cf9a5a'], [-9, -84, 30, '#64b1d4'], [2, -64, 24, '#8a86a8'], [11, -78, 26, '#ffb48a'], [22, -86, 20, '#3b80b6'], [-28, -56, 15, '#1f4e7e']].forEach(([x, y, l, k]) => { c.strokeStyle = lin(c, 0, y, 0, y + l, alpha(k, .1), alpha(k, .95)); c.lineWidth = 2.6; c.lineCap = 'round'; c.beginPath(); c.moveTo(x, y); c.lineTo(x + .8, y + l); c.stroke(); el(c, x + .8, y + l, 1.9, 2.3, k); }); }
      if (S.lod) { c.fillStyle = lin(c, X0, 0, X1, 0, '#fff4d822', '#fff4d800', '#2a143026'); c.fillRect(X0, Y0, 64, 54); }
    }); return frame;
  }
  // 焦げて抜けた布。穴のふちが炭になり、うしろの骨が見える
  const BURN = shape([[-11, -81], [-7, -86], [-3, -83.6], [1, -89], [5, -85], [11, -86.6], [12, -80], [18, -77], [15.4, -71], [21, -66], [16, -61], [19.6, -54], [13, -52.4], [14, -46.6], [6, -48.600], [1, -43.8], [-3, -49], [-9.6, -47.6], [-9, -55], [-15.6, -58], [-12.4, -64], [-19, -69], [-13.4, -73]]);
  function canvas(c, S) {
    const p = shape([[X0 - 1, Y0 - 1], [X1 + 1, Y0 - 1], [X1 + 1, Y1 + 1], [X0 - 1, Y1 + 1]]), pp = S('paper'), side = shape([[X1 + 1, Y0 - 1], [X1 + 3.4, Y0 + .6], [X1 + 3.4, Y1 + 2], [X1 + 1, Y1 + 1]]); if (S.burnt) { c.save(); c.beginPath(); c.rect(-60, -120, 120, 130); const cut = pathOf(k => { k.rect(-60, -120, 120, 130); k.addPath(BURN); }); c.clip(cut, 'evenodd'); } if (S.lw) { stroke(c, side, S.ink('paper'), S.lw); stroke(c, p, S.ink('paper'), S.lw); } fill(c, side, at(pp, 1.9)); fill(c, p, at(pp, 4.4)); picture(c, S); if (S.lod) for (let y = Y0 + 4; y < Y1; y += 8) el(c, X1 + 2.3, y, .6, .6, at(S('brass'), 3)); if (S.burnt) { c.restore(); stroke(c, BURN, '#0d0912', 3.6); } }
  function draw(c, G, o = {}) {
    const S = E.skin(o), R = rng(6, 912), p = S('pine'); E.ground(c, S, 74, 0, 0, 6);
    stick(c, S, R, 3, -92, 9, -5, 3.4, 1.4); // うしろの脚
    stick(c, S, R, 4, -103, 29.5, 1.5, 4.4, 2.6); stick(c, S, R, -4, -103, -29.5, 1.5, 4.4, 3.6); stick(c, S, R, -19, -27, 19, -27, 3.4, 2.8);
    if (!S.burnt || S.lod) canvas(c, S);
    // 受け皿と、上の押さえ
    const tray = quad([[-37, -38.6], [38, -38.6], [38, -33.6], [-37, -33.6]]), lip = quad([[-37, -40.6], [38, -40.6], [38, -38.4], [-37, -38.4]]); if (S.lw) stroke(c, pathOf(k => { k.addPath(M.rim(tray)); k.addPath(M.rim(lip)); }), S.line('wood'), S.lw); plank(c, lip, p, R, { v: 4.3, lod: 0 }); plank(c, tray, p, R, { v: 2.9, lod: S.lod });
    const cl = quad([[-6.5, -101], [6.5, -101], [6.5, -90], [-6.5, -90]]); if (S.lw) stroke(c, M.rim(cl), S.line('wood'), S.lw); plank(c, M.cross(cl), p, R, { v: 3.4, lod: S.lod, knot: 0 }); el(c, 0, -95.5, 2.2, 2.2, at(S('brass'), 3.4), S.line('metal'), .9); if (S.lod) el(c, -.6, -96.1, .8, .8, at(S('brass'), 5)); stick(c, S, R, 0, -111, 0, -100, 5, 3.4);
    // 置いたままの筆と、絵の具のしみ
    { const w = S('oak'), b = S('blue'), q = [[16, -42], [33, -44.6]]; if (S.lw) line(c, q, S.line('wood'), 3.2); line(c, q, at(w, 4), 1.7); line(c, [[15, -41.8], [10.6, -41.1]], S.line('metal'), 3.6); line(c, [[15, -41.8], [12.8, -41.5]], at(S('brass'), 3.8), 2.2); line(c, [[12.4, -41.4], [9.4, -41]], at(b, 2.8), 2.3); if (S.fine && !S.plain) [[-29, -36.6, 2.6, '#3b80b6'], [-22, -35.7, 1.8, '#ffb48a'], [-16, -36.8, 2.2, '#ffd766'], [-8, -36, 1.5, '#cf483d']].forEach(([x, y, r, k]) => { el(c, x, y, r, r * .55, S.ice ? mix(k, '#d4f3f8', .5) : k); el(c, x - r * .3, y - r * .2, r * .3, r * .16, '#ffffffa0'); }); }
    if (S.wet && S.lod) { M.sheen(c, [[-21, -34, 14, 1, 2.05], [23, -24, 12, 1, 1.35]]); [[-20, -31, 1.4], [6, -30, 1.7], [28, -31, 1.3]].forEach(q => B.bead(c, ...q)); }
    E.eyes(c, S, 0, -70, { gap: 9, k: 1.05, mouth: 11 }); void lerp; void sin; void cos; void PI; void TAU;
  }
  A.kinds.easel = { id: 'easel', name: '描きかけの絵', crafted: true, unique: true, size: [80, 104], shape: shapeOf, draw, anchors: () => ({ picture: [0, -66], tray: [0, -39], brush: [24, -43], top: [0, -110] }), box: G => G.box, seeds: [1], slim: 4, states: { normal: '描きかけ' } };
})(ObjectArt);
