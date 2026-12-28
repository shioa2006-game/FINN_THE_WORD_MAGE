/* 教室のほうき。枝のくせが残る柄に、小枝を束ねた穂。学院の道具らしく、赤い紐で三段に締めてある。
   穂先で床に立つ。浮いたときは穂が開いて垂れ、どちらが下かが影絵でも分かる。 */
(A => {
  'use strict';
  const { rng, clamp, lerp, mix, alpha, pathOf, fill, stroke, clip, sliver, TAU, memo } = A, M = A.matter, { el, line, shape, at, lin } = M, E = A.soft, { tube, spline, cord } = E;
  const { sin, cos, PI, max, min, abs, floor } = Math;
  const TIE = -43, CORDS = ['red', 'blue', 'olive'];
  const shapeOf = memo(seed => {
    const R = rng(seed, 651), n = floor(seed) - 1, bend = R.sign() * R.in(2, 3.600), lean = .085 + R.pm(.02), stalk = spline([[-4, TIE + 10, 3], [-2 + bend * .3, -58, 2.900], [bend, -78, 2.700], [-bend * .45, -101, 2.800], [bend * .5, -121, 3], [bend * .2 - 1, -131, 3.300]], 5);
    // 小枝。[根もとの横, 先の横, 先の高さ, 太さ, 明るさ, 反り]
    const twig = []; for (let i = 0; i < 46; i++) { const u = (i + .5) / 46 * 2 - 1, k = R.pm(.05) + u; twig.push({ a: k * 6.600, b: k * 19.500 + R.pm(1.500), y: -1.500 + (1 - k * k) * 3.600 - R.in(0, 5.500) * (R() < .3 ? 1.700 : .5), w: R.in(.8, 1.500), v: 3 - k * 1.150 + R.pm(.75), c: k * R.in(1.500, 4), z: R() }); }
    twig.sort((p, q) => p.z - q.z); return { seed, lean, stalk, twig, dye: CORDS[((n % 3) + 3) % 3], knots: [R.in(.3, .4), R.in(.62, .74)], stub: R() < .7 ? R.sign() : 0, box: { x0: -36, x1: 40, y0: -142, y1: 11 } };
  });
  function draw(c, G, o = {}) {
    const S = E.skin(o), { lod, fine } = S, w = S('oak'), sw = S('straw'), ink = S.line('wood'), si = S.ink('straw'), g = S('brass'), dye = S(G.dye), R = rng(G.seed, 652), up = S.up, open = up ? 1.120 : 1;
    if (!up) E.ground(c, S, 54, -1, 0, 5); c.save(); c.rotate(G.lean);
    // ---- 柄 ----
    tube(c, G.stalk, w, S, { v: 2.900, ink });
    if (lod) { const at2 = t => G.stalk[Math.round(t * (G.stalk.length - 1))]; clip(c, A.limbPath(G.stalk), () => { for (let i = 0; i < 9; i++) { const t = R.in(.05, .9), [x, y] = at2(t), k = R.pm(1.900); line(c, [[x + k, y], [x + k + R.pm(.6), y - R.in(4, 13)]], alpha(at(w, i % 2 ? 1.100 : 4.400), .6), .55); } G.knots.forEach(t => { const [x, y] = at2(t); el(c, x + .5, y, 1.500, 2.300, at(w, 1.600)); el(c, x + .5, y, .7, 1.200, at(w, .6)); }); // 手で持つ所だけ、みがかれて明るい
        const [x, y] = at2(.86), k = c.createRadialGradient(x, y, 1, x, y, 15); k.addColorStop(0, alpha(at(w, 5), .5)); k.addColorStop(1, alpha(at(w, 5), 0)); c.fillStyle = k; c.fillRect(x - 6, y - 16, 12, 32); });
      if (G.stub) { const [x, y] = at2(.52), q = [[x + G.stub * 1.500, y + 1, 1.700], [x + G.stub * 5.200, y - 3, 1.300]]; tube(c, q, w, S, { v: G.stub < 0 ? 3.400 : 2.200, ink, lw: 1.700 }); el(c, x + G.stub * 5.300, y - 3.200, 1.300, 1.300, at(w, 4.500), ink, .5); } }
    // 柄の先：真鍮の帽子と、壁に掛ける革の輪
    { const [x, y] = G.stalk[G.stalk.length - 1], st = S('strap'), loop = [[x - 1, y + 2], [x - 8, y + 5], [x - 10.500, y + 13], [x - 6.500, y + 17.500], [x - 3.500, y + 11], [x - .5, y + 4]]; if (S.lw) line(c, loop, ink, 1.500 + S.lw * .8, true); line(c, loop, at(st, 3.300), 1.500, true); const p = pathOf(k => { k.moveTo(x - 4, y + 5); k.lineTo(x - 3.800, y - .5); k.quadraticCurveTo(x - 3.200, y - 4.500, x, y - 4.700); k.quadraticCurveTo(x + 3.200, y - 4.500, x + 3.800, y - .5); k.lineTo(x + 4, y + 5); k.quadraticCurveTo(x, y + 6.200, x - 4, y + 5); k.closePath(); }); if (S.lw) stroke(c, p, S.line('metal'), S.lw); c.fillStyle = M.barrelLight(c, x - 4, x + 4, g, 'metal', .2); c.fill(p); if (lod) line(c, [[x - 3.900, y + 3.300], [x, y + 4.300], [x + 3.900, y + 3.300]], alpha(at(g, .6), .8), .7, true); }
    // ---- 穂 ---- 1本ずつの小枝を、奥から順に
    const end = t => [t.b * open + (up ? sin(t.b) * 1.500 : 0), t.y + (up ? 1.500 : 0)], mid = t => [t.a * 1.150 + t.c + t.a * .55, lerp(TIE, t.y, .42)], base = pathOf(p => { p.moveTo(-6.500, TIE + 2); p.bezierCurveTo(-15, -27, -19 * open, -16, -19.500 * open, -4); p.quadraticCurveTo(0, 5, 19.500 * open, -4); p.bezierCurveTo(19 * open, -16, 15, -27, 6.500, TIE + 2); p.closePath(); });
    const each = f => G.twig.forEach(f), path = t => { const [ex, ey] = end(t), [mx, my] = mid(t); return [[t.a, TIE + 1], [mx, my], [ex, ey]]; };
    if (S.lw) { stroke(c, base, si, S.lw); each(t => line(c, path(t), si, t.w + S.lw, true)); } fill(c, base, at(sw, 1)); const n = lod ? 1 : 2; each((t, i) => { if (i % n) return; const q = path(t); line(c, q, at(sw, t.v), t.w * (lod ? 1 : 1.900), true); if (fine && t.z > .35) line(c, q.map(p => [p[0] + t.w * .5, p[1]]), alpha(at(sw, t.v - 1.800), .75), .5, true); });
    if (lod) { clip(c, base, () => { c.fillStyle = lin(c, 0, TIE, 0, TIE + 17, alpha(at(sw, 0), .75), alpha(at(sw, 0), 0)); c.fillRect(-24, TIE, 48, 20); }); if (fine) each((t, i) => { if (i % 6) return; const [x, y] = end(t); line(c, [[x, y - 5], [x + (t.b > 0 ? 2.600 : -2.600), y - 8.500]], at(sw, t.v), .7); }); }
    // ---- 締め紐 ---- 三段。真ん中に結び目
    const collar = pathOf(p => { p.moveTo(-6, TIE - 5); p.quadraticCurveTo(0, TIE - 7, 6, TIE - 5); p.lineTo(7.800, TIE + 5.500); p.quadraticCurveTo(0, TIE + 8, -7.800, TIE + 5.500); p.closePath(); }); if (S.lw) stroke(c, collar, ink, S.lw); fill(c, collar, at(dye, 1)); for (let i = 0; i < 4; i++) { const y = TIE - 3.700 + i * 2.900, r = 6.100 + i * .45, q = [[-r, y - .6], [0, y + 1.100], [r, y - .6]]; line(c, q, at(dye, 1), 2.600, true); c.strokeStyle = lin(c, -r, 0, r, 0, at(dye, 4), at(dye, 3), at(dye, 1.500)); c.lineWidth = 1.900; c.lineCap = 'round'; c.beginPath(); c.moveTo(...q[0]); c.quadraticCurveTo(0, y + 1.900, ...q[2]); c.stroke(); }
    { const y = TIE + 1; [[[1.500, y], [6, y + 7], [5, y + 14]], [[1, y], [1.500, y + 9], [-1.500, y + 15]]].forEach(q => { if (S.lw) line(c, q, ink, 3.200, true); line(c, q, at(dye, 3), 1.600, true); el(c, q[2][0], q[2][1], 1.300, 1.700, at(dye, 3.700), S.lod ? ink : 0, .7); }); el(c, 1.300, y, 2.300, 2.100, at(dye, 3.600), S.lod ? ink : 0, 1.100); }
    if (S.hurt) M.crack(c, rng(G.seed, 653), G.stalk[13][0] - 3, G.stalk[13][1] - 2, G.stalk[17][0] + 3, G.stalk[17][1], 1.900, w); if (S.ice) M.frost(c, rng(G.seed, 654), [[-7, TIE - 5, 7, TIE - 5], [-4, -134, 4, -134]], [[-17, -10, 17, -10], [-7, TIE + 6, 7, TIE + 6]], .8); E.eyes(c, S, 0, -21, { gap: 7.600, mouth: 7.500 }); if (S.wet && lod) M.sheen(c, [[-9, -30, 12, 1, 1.700], [3, -26, 13, .9, 1.450], [G.stalk[14][0] - 1.500, -96, 9, .8, 1.600]]);
    c.restore();
  }
  const rot = (a, [x, y]) => [x * cos(a) - y * sin(a), x * sin(a) + y * cos(a)];
  const anchors = G => ({ grip: rot(G.lean, [0, -104]), gripLow: rot(G.lean, [0, -70]), top: rot(G.lean, [0, -134]), tie: rot(G.lean, [0, TIE]), brush: rot(G.lean, [0, -12]), seat: rot(G.lean, [0, -86]) });
  A.kinds.broom = { id: 'broom', name: 'ほうき', set: 'e', crafted: true, size: [44, 132], shape: shapeOf, draw, anchors, box: G => G.box, seeds: [1, 2, 3, 4, 5, 6], slim: 26 };
})(ObjectArt);
