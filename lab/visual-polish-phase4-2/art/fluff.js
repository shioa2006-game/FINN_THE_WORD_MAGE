/* ふわふわの綿毛（ノア村）。1つの大きなタンポポの種。種・細い柄・放射状の毛・毛の先の細かい枝。
   毛は1本ずつ、根もとより先が遅れてなびく。明るい空や石畳の上でも読めるよう、毛の外側に青紫の細い線を置く。
   ぬれると毛が束になって垂れ、凍ると霜の羽根が開く。燃えた後は柄と短い毛だけが残る。 */
(A => {
  'use strict';
  const V = A.vivid, M = A.matter, { rng, lerp, mix, alpha, pathOf, fill, stroke, TAU } = A, { el, line, at, lin } = M, { sin, cos, PI, max, min, abs } = Math, HUB = [0, -29], N = 46;
  const shapeOf = A.memo(seed => { const R = rng(seed, 5501); return { seed, phase: seed, hair: Array.from({ length: N }, (_, i) => { const in2 = i >= 27, m = in2 ? N - 27 : 27, u = (in2 ? i - 27 : i) / (m - 1); return { a: lerp(-2.62, 2.62, u) + R.pm(in2 ? .12 : .05), l: in2 ? 27 * R.in(.42, .74) : 27 * R.in(.9, 1.06), b: R.pm(.12), k: i % 2, front: in2 }; }), box: { x0: -44, x1: 44, y0: -72, y1: 30 } }; });
  const isLive = st => !['ice', 'stone', 'pale'].some(k => st.has(k));
  function body(c, S, G, st, t, mv) {
    const wet = S.wet && !S.ice, burnt = S.burnt, pp = S('paper'), ink = S.stone ? S.line('stone') : S.pale ? '#8f8ab0' : burnt ? '#241a22' : '#4f5a8e', sway = mv * sin(t * 1.4 + G.phase) * .2, [x0, y0] = HUB; c.save(); c.rotate(sway * .6); c.lineCap = 'round';
    const white = S.stone ? at(pp, 4.2) : burnt ? '#6a5a5e' : S.ice ? '#eefcff' : wet ? '#e6eaf6' : '#ffffff', shade = S.stone ? at(pp, 2) : S.ice ? '#8cc8ea' : S.pale ? '#c4c0d8' : '#a9b0dc';
    // 柄と種。綿の重心より下にあって、おもりになる
    const stem = [[0, 2], [-2.4, -12], HUB]; line(c, stem, S.stone ? ink : '#4a2638', 3.6, true); line(c, stem, at(S('ochre'), 4), 1.6, true);
    // 綿のまとまり。球の明暗をつけて、奥ゆきを出す
    if (!wet && !burnt) { const r = 28, g = c.createRadialGradient(x0 - 8, y0 - 10, 2, x0, y0, r); g.addColorStop(0, alpha(white, .95)); g.addColorStop(.5, alpha(mix(white, shade, .3), .72)); g.addColorStop(.86, alpha(shade, .42)); g.addColorStop(1, alpha(shade, 0)); el(c, x0, y0, r, r, g); }
    const layer = front => {
      const dark = new Path2D, hair = new Path2D, twig = new Path2D, tips = [];
      G.hair.forEach((h, i) => {
        if (h.front !== front || burnt && i % 3 || S.hurt && h.a > .3 && h.a < 1.7 && i % 5) return; /* 傷つくと、右上の毛がごっそり抜ける */ const lag = mv * sin(t * 1.4 + G.phase - .7 + i * .06) * .12 + mv * sin(t * 3.1 + i * .9) * .025; let a = h.a, l = burnt ? h.l * .4 : h.l, x, y, mx, my, a1;
        if (wet) { const g = Math.round(h.a / .52) * .52, sd = Math.sign(g || h.b || 1); a = g * .62 + h.a * .06; mx = x0 + sin(a) * l * .5; my = y0 - cos(a) * l * .3; x = mx + sd * l * .26 + sin(g) * 3; y = my + l * (.42 + abs(g) * .1) + lag * 20; a1 = PI - sd * .3; } // 束になって垂れる
        else { a1 = a + h.b + lag; mx = x0 + sin(a) * l * .55; my = y0 - cos(a) * l * .55; x = mx + sin(a1) * l * .5; y = my - cos(a1) * l * .5; }
        hair.moveTo(x0, y0); hair.quadraticCurveTo(mx, my, x, y); void dark; tips.push([x, y, a1, h.k, i]);
        if (S.lod && !wet && !burnt) for (let j = 1; j < 5; j++) { const u = .44 + j * .14, px = (1 - u) ** 2 * x0 + 2 * u * (1 - u) * mx + u * u * x, py = (1 - u) ** 2 * y0 + 2 * u * (1 - u) * my + u * u * y, r = (front ? 1.8 : 2.3) + j * .55; for (const d of [-1, 1]) { twig.moveTo(px, py); twig.lineTo(px + sin(a1 + d * .62) * r, py - cos(a1 + d * .62) * r); } }
      });
      stroke(c, hair, alpha(ink, wet ? .85 : front ? .3 : .5), wet ? 2.8 : 2); if (S.lod) stroke(c, twig, alpha(ink, front ? .14 : .26), 1.4); stroke(c, hair, white, wet ? 1.4 : .95); if (S.lod) stroke(c, twig, alpha(white, .94), .6);
      // 毛の先。放射状に開いた細い綿毛
      const out = new Path2D, star = new Path2D; for (const [x, y, a, k, i] of tips) { if (burnt) { el(c, x, y, 1, 1, i % 6 ? '#4a3a40' : '#ff8a3c'); continue; } if (wet) { if (i % 3 === 0) V.drop(c, x, y + 3, 1.8); continue; } V.puff(c, x, y, (S.lod ? 5.2 : 6) + k, S.stone || S.pale ? .5 : .85); for (let j = 0; j < 7; j++) { const e = a - 1.5 + j * .5, r = 3.6 + (j % 2) * 1.1 + k * .4; star.moveTo(x, y); star.lineTo(x + sin(e) * r, y - cos(e) * r); } }
      if (!wet && !burnt) { stroke(c, star, alpha(ink, front ? .24 : .52), 1.6); stroke(c, star, white, .75); } void out; return tips;
    };
    const tips = layer(false); layer(true); if (S.hurt) for (const [x, y, a] of [[31, -46, .9], [36, -34, 1.9], [27, -57, .3]]) { const p = new Path2D; for (let j = -2; j < 3; j++) { p.moveTo(x, y); p.lineTo(x + sin(a + j * .5) * 5, y - cos(a + j * .5) * 5); } stroke(c, p, alpha(ink, .5), 1.7); stroke(c, p, white, .8); }
    // 光の当たる側と、陰になる側
    if (!wet && !burnt && S.lod) { const g = c.createLinearGradient(x0 - 16, y0 - 22, x0 + 18, y0 + 24); g.addColorStop(0, alpha('#fffbe8', .3)); g.addColorStop(.45, alpha('#fffbe8', 0)); g.addColorStop(1, alpha(S.stone ? '#5d586e' : '#6a6cb4', .3)); c.save(); c.globalCompositeOperation = 'source-atop'; c.restore(); el(c, x0, y0, 23, 23, g); }
    el(c, x0, y0, 3.4, 3, at(S('ochre'), 4.4), S.stone ? ink : '#5a3040', 1.1); if (S.lod) for (let i = 0; i < 5; i++) el(c, x0 + cos(i * 1.26) * 1.8, y0 + sin(i * 1.26) * 1.5, .6, .6, at(S('ochre'), 2.2));
    c.save(); c.translate(0, 8); const seed = pathOf(p => { p.moveTo(0, -8); p.bezierCurveTo(5.8, -4, 4.8, 6, 0, 13); p.bezierCurveTo(-4.8, 6, -5.8, -4, 0, -8); p.closePath(); }), k = S('oak'); stroke(c, seed, S.stone ? ink : '#3a1a2b', 2.4); fill(c, seed, lin(c, -4, 0, 4, 0, at(k, 4.3), at(k, 2.7), at(k, 1.1))); if (S.lod) { line(c, [[-1.5, -4], [-1.9, 3], [-.6, 10]], alpha(at(k, .5), .75), .8, true); line(c, [[1.6, -4], [2.1, 3], [.6, 10]], alpha(at(k, .5), .75), .8, true); el(c, -2.4, -.6, .8, 2.4, alpha('#fff3c8', .9), null, 0, .1); } c.restore();
    if (st.has('vine') || st.has('bloom')) { const b = st.has('bloom'); for (const [x, y, a] of [[-6, -2, -1.2], [5, -6, 1.1], [-5, 7, -2]]) V.leaf(c, S, x, y, 4.6, a); if (b) for (const [x, y, i] of [[-15, -36, 0], [3, -48, 2], [16, -30, 1], [-3, -20, 3], [-6, -4, 1]]) V.bloom(c, x, y, 4.8, i, S); }
    if (S.ice) { const R = rng(G.seed, 5502); for (const [x, y, a, , i] of tips) if (i % 2 === 0) { c.save(); c.translate(x, y); c.rotate(a); c.fillStyle = '#ffffff'; c.strokeStyle = alpha('#3f8fc4', .75); c.lineWidth = .8; c.beginPath(); c.moveTo(0, -9 - R() * 4); c.lineTo(2, -1); c.lineTo(0, 3); c.lineTo(-2, -1); c.closePath(); c.stroke(); c.fill(); c.restore(); } V.drips(c, [[0, 19, 9, 1.8], [-3, 15, 5, 1.2]]); }
    c.restore();
  }
  function draw(c, G, o = {}) { const S = M.skin(o), st = V.words(o.state), probe = o.cache === false && o.shadow === false; if (probe) { el(c, ...HUB, 28, 28, '#ffffff'); body(c, S, G, st, 0, 0); } else if (!isLive(st) || o.still) body(c, S, G, st, 0, 0); }
  function live(c, G, o = {}) {
    const S = M.skin(o), st = V.words(o.state), t = o.t || 0; if (isLive(st)) body(c, S, G, st, t, o.calm ? 0 : S.wet ? .4 : 1); if (S.ice) return V.twinkle(c, [[-18, -48, 7], [17, -51, 6], [24, -26, 5]], t, o.calm); if (o.calm || !isLive(st) || S.wet || S.burnt) return;
    // はぐれた小さな綿毛。上へ流れて消える
    for (let i = 0; i < 4; i++) { const k = (t * .13 + i * .25) % 1, x = sin(t * .7 + i * 2.1) * 9 + (i - 1.5) * 15 + k * 12, y = -34 - k * 30, z = sin(k * PI) * 1.05, a = sin(t * 1.3 + i) * .5; if (z < .1) continue; c.save(); c.translate(x, y); c.rotate(a); c.scale(z, z); c.globalAlpha *= min(1, z * 1.3); const p = new Path2D; for (let j = 0; j < 5; j++) { const b = -1 + j * .5; p.moveTo(0, 0); p.lineTo(sin(b) * 5, -cos(b) * 5); } p.moveTo(0, 0); p.lineTo(0, 4); stroke(c, p, '#5a6494b0', 1.7); stroke(c, p, '#ffffff', .8); el(c, 0, 4.4, .9, 1.4, '#7b4a34'); c.restore(); }
  }
  V.add({ id: 'fluff', name: 'わたげ', size: [56, 50], shape: shapeOf, draw, live, anchors: () => ({ hub: HUB, tuft: [0, -31] }), face: [0, -29, { k: 1, gap: 8, mouth: 8 }], faceLive: 1, box: G => G.box, states: { normal: 'なびいている', wet: 'ぬれて垂れた', burnt: '焼けた', ice: '霜の羽根になった', stone: '石になった' } }, {
    takes: V.skins([V.own('pale'), V.own('stone'), V.own('burnt'), V.own('ice'), V.own('wet')], [['bloom', s => s.flower, ['flower']], ['vine', s => s.vine || s.plant, ['vine']]]), hit: 'tuft', why: '人の顔ほどの大きさの、ふしぎな綿毛。いまの登録寸法のまま'
  });
})(ObjectArt);
