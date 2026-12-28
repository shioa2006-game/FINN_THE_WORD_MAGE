/* パンのかご。編んだ柳のかごに、形の違うパンを盛る。
   かごは「縦の芯」と、芯の前と後ろを交互に通る「横の編み枝」を1本ずつ描く。
   パンは番号ごとに顔ぶれと並び、焼き色が変わる。店先や市場でも使える。 */
(A => {
  'use strict';
  const { rng, clamp, lerp, mix, alpha, pathOf, fill, stroke, clip, sliver, TAU, memo } = A, M = A.matter, { el, line, shape, at, lin } = M, E = A.soft, { tube, spline, stitch, puff } = E;
  const { sin, cos, PI, max, min, abs, floor, hypot } = Math;
  const RIM = { y: -25, r: 35, sag: .27 }, BASE = { y: -3, r: 27 };
  /* パンの並び。[形, x, y, 大きさ, 傾き]。奥から手前へ */
  const SETS = [
    { back: [['baguette', -17, -36, 1, -1.06], ['baguette', 20, -36, .94, -1.86], ['boule', 2, -40, .84, .05]], front: [['boule', -17, -29.5, .82, -.12], ['crescent', 17.5, -29, .92, .14], ['bun', 1.500, -26.500, .92, 0]] },
    { back: [['boule', -13, -38, 1, -.1], ['baguette', 18, -37, 1, -1.96], ['bun', 5, -39, .8, 0]], front: [['bun', -21, -27.5, .9, 0], ['twist', 1, -28.5, .92, -.1], ['bun', 21, -28, .94, 0]] },
    { back: [['baguette', -20, -36, .96, -1.16], ['twist', 2, -39, .9, .1], ['boule', 19, -36, .8, .1]], front: [['crescent', -17, -28.5, .92, -.16], ['bun', 2, -27, .98, 0], ['boule', 20, -28.500, .7, .1]] }
  ];
  const shapeOf = memo(seed => { const R = rng(seed, 611), n = ((floor(seed) - 1) % 3 + 3) % 3, S = SETS[n], bake = R.pm(.35), pick = l => l.map(([k, x, y, s, r], i) => ({ k, x: x + R.pm(1.300), y: y + 4 + R.pm(.7), s: s * R.in(.96, 1.05), r: r + R.pm(.09), v: bake + R.pm(.3), n: floor(R() * 900) + i })); return { seed, back: pick(S.back), front: pick(S.front), lean: R.pm(1.600), cloth: R.pm(3), dye: R() < .5 ? 'red' : 'blue', box: { x0: -48, x1: 48, y0: -72, y1: 10 } }; });

  // ---- パン ---- (0,0) は中心
  const LOAF = {
    // 丸いパン。十文字の切れ目が開いて、中の生地がのぞく
    boule(c, S, R, cr, cb, ink, v) {
      const p = pathOf(q => { q.moveTo(-15.500, 2); q.bezierCurveTo(-16.500, -8, -8, -12.500, .5, -12.300); q.bezierCurveTo(9, -12.200, 16, -7, 15.500, 2); q.bezierCurveTo(15, 8, 8, 9.500, 0, 9.500); q.bezierCurveTo(-8, 9.500, -15, 8, -15.500, 2); q.closePath(); }); if (S.lw) stroke(c, p, ink, S.lw); fill(c, p, puff(c, 0, -2, 16, 12, cr, 2.900 + v)); if (!S.lod) return;
      clip(c, p, () => { c.fillStyle = lin(c, 0, 2, 0, 10, alpha(at(cr, .5), 0), alpha(at(cr, .4), .65)); c.fillRect(-18, 0, 36, 12); if (!S.plain && S.fine) { c.fillStyle = '#fffaf0'; for (let i = 0; i < 22; i++) { const a = R() * TAU, d = Math.sqrt(R()), s = R.in(.25, .6); c.globalAlpha = R.in(.3, .75); c.beginPath(); c.arc(cos(a) * d * 11 - 2, sin(a) * d * 6 - 6, s, 0, TAU); c.fill(); } c.globalAlpha = 1; } });
      [[-9.500, -5.200, 9.800, -6, 2.200], [-.5, -11.500, 1.500, 2.500, 2.300]].forEach(([a, b, d, e, w], i) => { slash(c, cr, cb, a, b, d, e, w, i ? .8 : -1.500, v); });
    },
    // 長いパン。斜めの切れ目が並ぶ。0 の向きに横たわる
    baguette(c, S, R, cr, cb, ink, v) {
      const p = pathOf(q => { q.moveTo(-23, .5); q.bezierCurveTo(-20, -6, -10, -7, 0, -7); q.bezierCurveTo(10, -7, 20, -6, 23, .3); q.bezierCurveTo(20, 6, 10, 6.800, 0, 6.800); q.bezierCurveTo(-10, 6.800, -20, 6, -23, .5); q.closePath(); }); if (S.lw) stroke(c, p, ink, S.lw); fill(c, p, lin(c, 0, -7, 0, 7, [0, at(cr, 3.300 + v)], [.3, at(cr, 3.800 + v)], [.62, at(cr, 2.500 + v)], [1, at(cr, 1.200 + v)])); if (!S.lod) return;
      clip(c, p, () => { c.fillStyle = lin(c, -23, 0, 23, 0, [0, alpha(at(cr, .8), .7)], [.16, alpha(at(cr, .8), 0)], [.84, alpha(at(cr, .8), 0)], [1, alpha(at(cr, .8), .7)]); c.fillRect(-24, -8, 48, 16); }); for (let i = 0; i < 4; i++) { const x = -14.500 + i * 9.300; slash(c, cr, cb, x - 3.300, 2.300, x + 4.600, -4.900, 2.100, -.9, v); }
    },
    // 三日月パン。巻いた段ごとに照りが入る
    crescent(c, S, R, cr, cb, ink, v) {
      const n = 7, seg = i => { const u = i / (n - 1) * 2 - 1, a = u * 1.250, x = sin(a) * 14.500, y = -cos(a) * 10.500 + 5.500, r = lerp(7.600, 2.700, pow15(abs(u))); return [x, y, r, a]; }; const all = pathOf(q => { for (let i = 0; i < n; i++) { const [x, y, r] = seg(i); q.moveTo(x + r, y); q.arc(x, y, r, 0, TAU); } }); if (S.lw) stroke(c, all, ink, S.lw * 1.900);
      [0, 6, 1, 5, 2, 4, 3].forEach(i => { const [x, y, r, a] = seg(i); c.save(); c.translate(x, y); c.rotate(a); const p = pathOf(q => q.ellipse(0, 0, r * .82, r, 0, 0, TAU)); if (S.lod) stroke(c, p, alpha(at(cr, .4), .75), 1); fill(c, p, puff(c, 0, 0, r * .82, r, cr, 2.900 + v)); if (S.lod) { c.fillStyle = alpha(at(cr, 4.900), .8); c.beginPath(); sliver(c, -r * .42, -r * .62, r * .1, -r * .74, .8, -.6); c.fill(); line(c, [[r * .5, -r * .5], [r * .62, .3], [r * .42, r * .55]], alpha(at(cr, 1.200), .5), .7, true); } c.restore(); });
    },
    // つやのある小さな丸パン。ごまつき
    bun(c, S, R, cr, cb, ink, v) {
      const p = pathOf(q => { q.moveTo(-11.500, 2.500); q.bezierCurveTo(-12.500, -5.500, -6, -9.300, 0, -9.300); q.bezierCurveTo(6, -9.300, 12.500, -5.500, 11.500, 2.500); q.bezierCurveTo(10.500, 7, 5, 7.500, 0, 7.500); q.bezierCurveTo(-5, 7.500, -10.500, 7, -11.500, 2.500); q.closePath(); }); if (S.lw) stroke(c, p, ink, S.lw); fill(c, p, puff(c, 0, -1.500, 12, 9.500, cr, 2.600 + v)); if (!S.lod) return; clip(c, p, () => { c.fillStyle = alpha(at(cb, 2.600), .85); c.beginPath(); c.moveTo(-13, 5.200); c.quadraticCurveTo(0, 7, 13, 5.200); c.lineTo(13, 10); c.lineTo(-13, 10); c.closePath(); c.fill(); });
      c.fillStyle = S.plain ? alpha(at(cr, 4.800), .6) : '#fff6d8c8'; c.beginPath(); sliver(c, -7.600, -3.400, -.5, -7.300, 1.500, -1.300); c.fill(); for (let i = 0; i < (S.fine ? 9 : 5); i++) { const a = R.in(-2.700, -.4), d = R.in(.2, .8); el(c, cos(a) * d * 8, sin(a) * d * 6.500 - 1.200, .95, .6, S.plain ? at(cr, 5) : '#fff0c4', alpha(at(cr, .8), .7), .5, a); }
    },
    // ねじりパン
    twist(c, S, R, cr, cb, ink, v) {
      const p = pathOf(q => { for (let i = 0; i < 5; i++) { const x = -14 + i * 7, r = 6.700 - abs(i - 2) * .8; q.moveTo(x + 6.500, 0); q.ellipse(x, 0, 6.500, r, 0, 0, TAU); } }); if (S.lw) stroke(c, p, ink, S.lw * 1.900); for (let i = 4; i >= 0; i--) { const x = -14 + i * 7, r = 6.700 - abs(i - 2) * .8; c.save(); c.translate(x, 0); c.rotate(.62); const q = pathOf(k => k.ellipse(0, 0, 5.200, r * 1.120, 0, 0, TAU)); if (S.lod) stroke(c, q, alpha(at(cr, .4), .75), 1); fill(c, q, puff(c, 0, -.5, 5.200, r, cr, 2.800 + v)); if (S.lod) { c.fillStyle = alpha(at(cr, 4.900), .75); c.beginPath(); sliver(c, -2.900, -1.400, -.4, -r * .85, .8, -.5); c.fill(); if (!S.plain && S.fine) { c.fillStyle = '#ffffffc0'; c.beginPath(); for (let j = 0; j < 4; j++) { const a = R.pm(3.300), b = R.in(-4, 1); c.moveTo(a + .5, b); c.arc(a, b, R.in(.3, .55), 0, TAU); } c.fill(); } } c.restore(); }
    }
  };
  const pow15 = u => Math.pow(u, 1.250);
  // クープ。開いた口の上に、めくれた皮が立つ
  function slash(c, cr, cb, x0, y0, x1, y1, w, bend, v) { c.fillStyle = at(cr, 1.300 + v); c.beginPath(); sliver(c, x0 - .3, y0 + .6, x1 + .3, y1 + .9, w * 1.550, bend); c.fill(); c.fillStyle = at(cb, 3.400 + v); c.beginPath(); sliver(c, x0, y0, x1, y1, w * 1.250, bend); c.fill(); c.strokeStyle = at(cr, 4.700 + v); c.lineWidth = .8; c.lineCap = 'round'; c.beginPath(); const dx = x1 - x0, dy = y1 - y0, l = hypot(dx, dy), nx = dy / l, ny = -dx / l, s = ny < 0 ? 1 : -1; c.moveTo(x0, y0); c.quadraticCurveTo((x0 + x1) / 2 + nx * w * .9 * s, (y0 + y1) / 2 + ny * w * .9 * s, x1, y1); c.stroke(); }
  function bread(c, S, b) { const cr = S('crust'), cb = S('crumb'), ink = S.ink('bread'); c.save(); c.translate(b.x, b.y); c.rotate(b.r); c.scale(b.s, b.s); LOAF[b.k](c, S, rng(b.n, 612), cr, cb, ink, b.v); c.restore(); }
  A.parts.bread = (c, S, kind, x, y, s = 1, r = 0, n = 1, v = 0) => bread(c, S, { k: kind, x, y, s, r, n, v }); A.parts.BREADS = Object.keys(LOAF);

  // ---- かご ----
  const radius = t => lerp(RIM.r, BASE.r, t) + sin(clamp(t, 0, 1) * PI) * 1.900, level = t => lerp(RIM.y, BASE.y, t), on = (a, t, k = 0) => { const r = radius(t) + k; return [sin(a) * r, level(t) + cos(a) * r * RIM.sag]; };
  const lit = a => 2.850 - sin(a) * 1.250 + cos(a) * .35;
  function weave(c, S, G) {
    const w = S('wicker'), ink = S.line('wood'), R = rng(G.seed, 613), rows = 6, n = S.fine ? 15 : S.lod ? 11 : 8, body = pathOf(p => { for (let i = 0; i <= 8; i++) { const q = on(-PI / 2, i / 8); i ? p.lineTo(...q) : p.moveTo(...q); } for (let i = 1; i <= 16; i++) p.lineTo(...on(-PI / 2 + i / 16 * PI, 1)); for (let i = 8; i >= 0; i--) p.lineTo(...on(PI / 2, i / 8)); for (let i = 1; i < 16; i++) p.lineTo(...on(PI / 2 - i / 16 * PI, 0)); p.closePath(); });
    if (S.lw) stroke(c, body, ink, S.lw); fill(c, body, at(w, .5)); const st = i => -PI / 2 + (i + .5) / n * PI;
    clip(c, body, () => {
      for (let i = 0; i < n; i++) { const a = st(i), q = [on(a, .02), on(a, .5), on(a, .98)]; line(c, q, at(w, lit(a) - .6), 2.100 * max(.45, cos(a)) + .3, true); }
      // 横の編み枝：芯の前へ出る区間だけを、丸みのある1本として描く。段ごとに半分ずらす
      for (let r = 0; r < rows; r++) { const t = (r + .55) / rows, h = 22 / rows * .54; for (let i = -1; i <= n; i++) { if ((i + r) & 1) continue; const a0 = st(i - .96), a1 = st(i + .96), m = [], k = 6; if (a1 < -PI / 2 || a0 > PI / 2) continue; for (let j = 0; j <= k; j++) { const a = clamp(lerp(a0, a1, j / k), -PI / 2, PI / 2), u = sin(j / k * PI); const [x, y] = on(a, t, u * 1.100); m.push([x, y, h * (.42 + .58 * u)]); } const a = clamp(st(i), -1.500, 1.500), v = lit(a) + R.pm(.35) - r * .06, p = A.limbPath(m); if (S.lod) stroke(c, p, alpha(at(w, .1), .85), .9); fill(c, p, at(w, v)); if (S.lod) { fill(c, A.limbPath(m, .3, 1), at(w, v - 1.100)); fill(c, A.limbPath(m, -.8, -.2), at(w, v + 1.250)); } } }
      c.fillStyle = lin(c, 0, RIM.y + 6, 0, RIM.y + 13, alpha(at(w, 0), .5), alpha(at(w, 0), 0)); c.fillRect(-40, RIM.y, 80, 26); c.fillStyle = lin(c, 0, -9, 0, 6, alpha(at(w, 0), 0), alpha(at(w, 0), .55)); c.fillRect(-40, -9, 80, 18);
    });
    // 底の輪
    braid(c, S, 1, 28.400, -2.200, 1.700, true);
  }
  // 縁の三つ編み。front は手前半分、そうでなければ奥半分
  function braid(c, S, seed, r, y, w, front) { const cols = S('wicker'), ink = S.line('wood'), n = S.lod ? 22 : 12, a0 = front ? 0 : PI, arc = pathOf(p => p.ellipse(0, y, r, r * RIM.sag, 0, a0, a0 + PI)); c.lineCap = 'round'; c.strokeStyle = ink; c.lineWidth = w * 2 + S.lw * .9; c.stroke(arc); c.strokeStyle = at(cols, 1.200); c.lineWidth = w * 2; c.stroke(arc); for (let i = 0; i <= n; i++) { const a = a0 + PI * (i + .1) / (n + .2), x = cos(a) * r, k = y + sin(a) * r * RIM.sag, tx = -sin(a) * r, ty = cos(a) * r * RIM.sag, l = hypot(tx, ty), v = (front ? 3.200 : 2.500) - cos(a) * 1.150, d = PI * r / n * .62 * max(.4, l / r); c.save(); c.translate(x, k); c.rotate(Math.atan2(ty, tx) + (front ? .5 : -.5)); el(c, 0, 0, d + w * .5, w * .74, at(cols, v)); if (S.lod) { el(c, front ? .2 : -.2, front ? .4 : -.3, d * .9, w * .28, at(cols, v - 1.200)); el(c, 0, front ? -.35 : .35, d * .8, w * .24, at(cols, v + 1.400)); } c.restore(); } }
  function draw(c, G, o = {}) {
    const S = E.skin(o), w = S('wicker'), ink = S.line('wood'), { lod } = S; E.ground(c, S, 74, -1, 0, 7);
    // 奥の縁とかごの中 → 布 → 奥のパン → 取っ手 → 手前のパン → かごの胴
    el(c, 0, RIM.y, RIM.r, RIM.r * RIM.sag, at(w, .3)); braid(c, S, 1, RIM.r, RIM.y, 2.100, false);
    const cl = S('cloth'), dye = S.plain ? at(cl, 2) : S.ice ? mix(at(S(G.dye), 2.400), '#9fd6ee', .4) : at(S(G.dye), 2.400); napkin(c, S, cl, ink);
    G.back.forEach(b => bread(c, S, b));
    { // 取っ手：両端を縁の内と外へ通し、つるを巻いてとめる
      const q = spline([[-34, -23, 2.200], [-33.500, -40, 2.100], [-22 + G.lean, -59, 2.100], [0 + G.lean, -66, 2.100], [22 + G.lean, -59, 2.100], [33.500, -40, 2.100], [34, -23, 2.200]], 6); tube(c, q, w, S, { v: 2.900, ink });
      if (lod) { c.lineCap = 'round'; for (let i = 1; i < q.length - 1; i++) { const [x, y] = q[i], [x1, y1] = q[i + 1], a = Math.atan2(y1 - y, x1 - x) + 1.050, v = 3 - x * .024; const d = [cos(a) * 3, sin(a) * 3]; line(c, [[x - d[0], y - d[1]], [x + d[0], y + d[1]]], at(w, v - 2), 1.800); line(c, [[x - d[0], y - d[1] - .3], [x + d[0], y + d[1] - .3]], at(w, v + .5), 1.050); } } }
    G.front.forEach(b => bread(c, S, b)); weave(c, S, G); braid(c, S, 1, RIM.r, RIM.y, 2.300, true);
    // 取っ手の根もとの、十字のとじ
    [-1, 1].forEach(s => { const x = s * 33.200, y = -22.500; [[-3, -4, 3, 4], [3, -4, -3, 4], [-3.300, 0, 3.300, 0]].forEach(([a, b, d, e]) => { line(c, [[x + a, y + b], [x + d, y + e]], ink, 3); line(c, [[x + a, y + b], [x + d, y + e]], at(w, s < 0 ? 4 : 2.700), 1.600); }); });
    drape(c, S, G, cl, dye, ink); E.eyes(c, S, 0, -13.500, { gap: 18.500, k: 1.050 });
    if (S.hurt) M.crack(c, rng(G.seed, 614), 12, -20, 21, -3, 2.200, w); if (S.ice) M.frost(c, rng(G.seed, 615), [[-34, -24, -10, -17], [8, -17, 34, -24], [-14, -50, 6, -52]], [[-32, -18, 32, -18]], .8); if (S.wet && lod) M.sheen(c, [[-24, -16, 8], [22, -17, 7], [-16, -38, 5], [4, -34, 5]]);
  }
  // かごの内側に敷いた布。奥の縁から少しのぞく
  function napkin(c, S, cl, ink) { const q = [[-31, -27], [-27, -33], [-19, -31.500], [-9, -35], [2, -32.500], [12, -35.500], [22, -32], [29, -32.500], [33, -26], [22, -18], [0, -14.500], [-22, -18]], p = pathOf(k => A.smooth(k, q)); if (S.lw) stroke(c, p, ink, S.lw * .8); fill(c, p, lin(c, -30, 0, 30, 0, at(cl, 3.700), at(cl, 3), at(cl, 1.900))); }
  // 手前に垂れた布の角。赤い星の刺しゅう
  function drape(c, S, G, cl, dye, ink) {
    const x = G.cloth - 2, y = -16.800, p = pathOf(q => { q.moveTo(x - 17.500, y - 3.200); q.quadraticCurveTo(x - 6, y - .8, x, y - 1); q.quadraticCurveTo(x + 8, y - .8, x + 18, y - 3); q.quadraticCurveTo(x + 11, y + 6, x + 5.500, y + 9.500); q.quadraticCurveTo(x + 1.500, y + 13, x - .5, y + 15.500); q.quadraticCurveTo(x - 3, y + 11.500, x - 7.500, y + 8.500); q.quadraticCurveTo(x - 13, y + 4.500, x - 17.500, y - 3.200); q.closePath(); });
    if (S.lod) { c.save(); c.translate(1.200, 1.800); fill(c, p, alpha('#1a0c1c', .45)); c.restore(); } if (S.lw) stroke(c, p, ink, S.lw * .85); fill(c, p, lin(c, x - 14, y - 2, x + 14, y + 8, at(cl, 4.700), at(cl, 4), at(cl, 2.700))); if (!S.lod) return;
    clip(c, p, () => { [[-9, 1], [6, -1]].forEach(([d, s]) => { c.fillStyle = alpha(at(cl, 1.500), .45); c.beginPath(); sliver(c, x + d * .7, y - 2, x + d * .15 + s, y + 11, 1.500, s); c.fill(); }); c.strokeStyle = dye; c.lineWidth = 1.100; c.setLineDash([2, 1.300]); c.beginPath(); c.moveTo(x - 14.500, y - 1.200); c.quadraticCurveTo(x - 9.500, y + 4.600, x - .4, y + 12.800); c.quadraticCurveTo(x + 8, y + 5, x + 14.500, y - 1); c.stroke(); c.setLineDash([]); wheat(c, x, y + 8.200, dye); });
  }
  // 焼きたての湯気。冷たい姿や石のときは立たない
  // 布の刺しゅうは麦の穂。パン屋のしるし
  function wheat(c, x, y, col) { line(c, [[x, y], [x, y - 8.400]], col, .8); c.fillStyle = col; [[-1, -2.700], [1, -2.700], [-1, -5.200], [1, -5.200], [-1, -7.600], [1, -7.600]].forEach(([d, h]) => { c.beginPath(); c.ellipse(x + d * 1.800, y + h, 1.050, 2, d * .62, 0, TAU); c.fill(); }); c.beginPath(); c.ellipse(x, y - 9.600, 1, 1.900, 0, 0, TAU); c.fill(); }
  function live(c, G, o = {}) { const S = E.skin(o); if (S.lod < 1 || S.plain || S.ice || S.wet) return; const t = S.t; c.save(); [[-15, -44], [3, -50], [18, -44]].forEach(([x, y], i) => E.wisp(c, x, y, 17, (t * .21 + i * .37) % 1, 2.500, t, i, '255,250,236', .5)); c.restore(); }
  const anchors = () => ({ grip: [0, -66], top: [0, -48], left: [-34, -24], right: [34, -24] });
  A.kinds.basket = { id: 'basket', name: 'パンのかご', set: 'e', crafted: true, size: [74, 46], shape: shapeOf, draw, live, anchors, box: G => G.box, seeds: [1, 2, 3, 4, 5, 6] };
})(ObjectArt);
