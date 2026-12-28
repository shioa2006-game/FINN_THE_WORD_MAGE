/* 書架のはしご。左右の支柱に、奥行きのある踏み板を七段。踏み板のほぞは支柱を抜けて外へ出て、くさびで留まる。
   上の端は書架の横木に掛ける鉄の鉤、下の端は滑り止めの革を巻いた鉄の足。
   人（100%で高さ183）が登る道具なので、段の間は 24、踏み板の幅は両足が並ぶ 30。
   目の高さより低い段は上の面が、高い段は下の面が見える。それだけで「奥へ寄りかかっている」と伝わる。 */
(A => {
  'use strict';
  const { rng, clamp, lerp, mix, alpha, pathOf, fill, stroke, clip, sliver, TAU, memo } = A, M = A.matter, { el, line, shape, at, lin, quad, rim, plank, plate, rivet } = M, E = A.soft, { tube } = E;
  const { sin, cos, PI, max, min, abs, floor } = Math;
  const H = 198, STEPS = 7, EYE = 1.180; // 高さ、段の数、目の高さ（段の割合。台の下から見上げる段はない）
  const shapeOf = memo(seed => { const R = rng(seed, 711), n = (floor(seed) - 1 + 300) % 4; return { seed, wood: ['oak', 'walnut', 'oak', 'pine'][n], fresh: n === 1 ? 3 : n === 2 ? 1 : -1, worn: Array.from({ length: STEPS }, () => R.in(.5, 1)), box: { x0: -40, x1: 48, y0: -214, y1: 13 } }; });
  // 支柱の上の点。s は左右、w は支柱の幅の向き（0〜1）、t は高さ
  const X = (s, t) => lerp(s * 23.500 - 4, s * 17 + 8, t), Y = (s, t) => -t * H - (s > 0 ? 3.200 : 0) * (1 - t * .5), W = t => lerp(7.400, 5.600, t), post = s => (u, v) => { const t = 1 - v; return [X(s, t) + (u - .5) * W(t), Y(s, t)]; }, flank = s => (u, v) => { const t = 1 - v, w = W(t); return [X(s, t) + w * .5 + u * 2.800, Y(s, t) - u * 1.900]; }, level = i => .105 + i * .1240;
  function draw(c, G, o = {}) {
    const S = E.skin(o), w = S(G.wood), iron = S('iron'), g = S('brass'), ink = S.line('wood'), { lod, fine, lw } = S, R = rng(G.seed, 712);
    if (S.ground) { E.ground(c, S, 26, .5, X(-1, 0) + 1, 4); E.ground(c, S, 26, -2.600, X(1, 0) + 1, 4); if (!S.table) { c.save(); c.globalAlpha = .45; const s = shape([[X(-1, 0), 0], [X(1, 0) + 4, -3], [X(1, 0) + 12, -9], [X(-1, 0) + 12, -7]]); fill(c, s, '#241c3455'); c.restore(); } }
    // 踏み板。上の段から順に。面は、上の面 → 前の面
    const treads = Array.from({ length: STEPS }, (_, i) => { const t = level(i), y0 = Y(-1, t), y1 = Y(1, t), a = X(-1, t) + W(t) * .2, b = X(1, t) - W(t) * .1, d = max(1.200, (EYE - t) * 6.800), h = 5; return { i, t, a, b, d, h, front: quad([[a, y0], [b, y1], [b, y1 + h], [a, y0 + h]]), top: quad([[a + 3.200, y0 - d], [b + 2.500, y1 - d], [b, y1], [a, y0]]) }; });
    treads.slice().reverse().forEach(k => { const cols = G.fresh === k.i ? S('pine') : w; if (lw) { stroke(c, rim(k.top), ink, lw); stroke(c, rim(k.front), ink, lw); } plank(c, k.top, cols, R, { v: 4, lod, knot: 0, round: .15 }); plank(c, k.front, cols, R, { v: 2.700, lod, knot: 0, round: .6 });
      if (lod) { line(c, [k.front(0, .02), k.front(1, .02)], alpha(at(cols, 4.900), .9), .9); // 足が乗る所は角が丸く、色が抜けている
        const [x, y] = k.top(.47, .8), q = c.createRadialGradient(x, y, .5, x, y, 11); q.addColorStop(0, alpha(at(cols, 5), .75 * G.worn[k.i])); q.addColorStop(1, alpha(at(cols, 5), 0)); clip(c, rim(k.top), () => { c.fillStyle = q; c.fillRect(x - 12, y - 6, 24, 12); }); if (fine) { const p = k.front(.47, .1); c.fillStyle = alpha(at(cols, 4.700), .5 * G.worn[k.i]); c.beginPath(); sliver(c, p[0] - 7, p[1], p[0] + 7, p[1] - .3, 1.100, .8); c.fill(); } c.save(); c.translate(0, 0); const e = [k.front(0, 1), k.front(1, 1)]; line(c, e, alpha(at(cols, .3), .55), .8); c.restore(); } });
    // 揺れ止めの鉄の棒。二段目と六段目の下
    [1, 5].forEach(i => { const k = treads[i], a = k.front(0, 1.750), b = k.front(1, 1.750); if (lw) line(c, [a, b], S.line('metal'), 1.700 + lw * .8); line(c, [a, b], at(iron, 3), 1.700); if (lod) line(c, [[a[0], a[1] - .4], [b[0], b[1] - .4]], alpha(at(iron, 4.700), .8), .5); });
    // 支柱
    [1, -1].forEach(s => { const f = post(s), q = flank(s); if (lw) { stroke(c, rim(q), ink, lw); stroke(c, rim(f), ink, lw); } fill(c, rim(q), lin(c, 0, -H, 0, 0, at(w, 1.500), at(w, .9))); A.parts.post ? 0 : 0; upright(c, f, w, R, S, s);
      // 段ごとのほぞ。支柱の表に木口が出て、くさびが効いている
      treads.forEach(k => { const v = 1 - k.t, y = 2.500 / H, z = 2.300 / H, e = quad([f(.26, v - y + 2.500 / H), f(.74, v - y + 2.500 / H), f(.74, v + z + 2.500 / H), f(.26, v + z + 2.500 / H)]), cols = G.fresh === k.i ? S('pine') : w; if (!lod) return; stroke(c, rim(e), alpha(ink, .8), 1); fill(c, rim(e), at(cols, 4)); line(c, [e(.5, .08), e(.5, .92)], alpha(at(cols, 1), .9), .7); });
      cap(c, S, f, q, iron, s); shoe(c, S, f, q, iron, s); });
    // 角の補強：一段目と七段目を支える鉄の持ち送り
    if (lod) [0, STEPS - 1].forEach(i => { const k = treads[i]; [0, 1].forEach(e => { const s = e ? -1 : 1, [x, y] = k.front(e, 1), p = shape([[x + s * 1.500, y - .3], [x + s * 9, y - .1], [x + s * 8.500, y + 1.700], [x + s * 4.200, y + 3.600], [x + s * 3.200, y + 8], [x + s * 1.500, y + 8.500]]); stroke(c, p, S.line('metal'), 1.500); fill(c, p, at(iron, e ? 2.200 : 3)); rivet(c, x + s * 6.600, y + .9, .55, iron); rivet(c, x + s * 2.400, y + 6.300, .55, iron); }); });
    // 書架の番号札。読める数字は書かず、学院の星だけ
    { const k = treads[3], q = quad([k.front(.4, .12), k.front(.6, .12), k.front(.6, .9), k.front(.4, .9)]); if (lod) { plate(c, q, g, { v: 3.400, lod, ink: S.line('metal') }); if (!S.pale) fill(c, E.starPath(...q(.5, .5), 1.800, 4, .34), at(g, .5)); } }
    if (S.hurt) M.crack(c, rng(G.seed, 713), ...post(-1)(.05, .42), ...post(-1)(.95, .54), 2.300, w); if (S.ice) M.frost(c, rng(G.seed, 714), treads.filter((_, i) => i % 2 === 0).map(k => [...k.front(0, 0), ...k.front(1, 0)]), treads.filter((_, i) => i % 2).map(k => [...k.front(0, 1), ...k.front(1, 1)]), .75); if (S.wet && lod) M.sheen(c, [[...post(-1)(.3, .2), 20, 1.100, 1.600], [...post(1)(.3, .5), 18, 1.100, 1.600], [...treads[2].top(.2, .5), 10, .9, .02]]);
    { const [x, y] = step(4); E.eyes(c, S, x, y - 1, { gap: 9, mouth: 7 }); }
  }
  // 支柱の表。木目は縦。真ん中はみがかれ、角は擦れている
  function upright(c, f, cols, R, S, s) {
    const a = f(0, .5), b = f(1, .5), v = s < 0 ? 3.100 : 2.700; fill(c, rim(f, 4), lin(c, a[0], a[1], b[0], b[1], [0, at(cols, v + .8)], [.4, at(cols, v)], [1, at(cols, v - 1.200)])); if (!S.lod) return; clip(c, rim(f, 4), () => { const n = S.fine ? 16 : 7; for (let i = 0; i < n; i++) { const u = R.in(.1, .92), v0 = R.in(0, .9), l = R.in(.05, .2); line(c, [f(u, v0), f(u + R.pm(.09), v0 + l * .5), f(u + R.pm(.05), v0 + l)], alpha(at(cols, i % 3 ? v - 1.600 : v + 1.500), .6), R.in(.5, .9), true); } if (S.fine) for (let i = 0; i < 2; i++) { const [x, y] = f(R.in(.3, .7), R.in(.2, .85)); el(c, x, y, 1.100, 2.200, alpha(at(cols, v - 1.800), .8)); el(c, x, y, .5, 1.100, at(cols, .5)); } line(c, [f(.08, 0), f(.08, 1)], alpha(at(cols, v + 1.900), .75), .9); });
  }
  // 上の端：書架の横木に掛ける鉤
  function cap(c, S, f, q, iron, s) { const { lod, lw } = S, [x, y] = f(.5, 0), ink = S.line('metal'), w = 5.600, band = quad([f(-.08, .012), f(1.080, .012), f(1.080, .055), f(-.08, .055)]), h = [[x + 1, y + 6, 1.700], [x + 1, y - 4, 1.700], [x + 2.500, y - 9.500, 1.650], [x + 7.500, y - 11, 1.500], [x + 10.500, y - 7, 1.300], [x + 10.200, y - 2, 1]]; const top = shape([[x - w * .5, y + .5], [x - w * .3, y - 2.300], [x + w * .5, y - 2.300], [x + w * .5 + 2.500, y - 1.500], [x + w * .5, y + .5]]); if (lw) stroke(c, top, S.line('wood'), lw * .8); fill(c, top, at(S('oak'), 3.500)); tube(c, E.spline(h, 4), iron, S, { v: 2.900, ink, lw: lw * .85 }); if (lw) stroke(c, rim(band), ink, lw * .75); const a = band(0, .5), b = band(1, .5); fill(c, rim(band), lin(c, ...a, ...b, at(iron, 4), at(iron, 2.800), at(iron, 1.500))); if (lod) { rivet(c, ...band(.3, .5), .7, iron); rivet(c, ...band(.72, .5), .7, iron); } void q; void s; }
  // 下の端：鉄の足と、床を傷つけないための革
  function shoe(c, S, f, q, iron, s) { const { lod, lw } = S, ink = S.line('metal'), st = S('strap'), b = quad([f(-.1, .93), f(1.100, .93), f(1.140, 1), f(-.14, 1)]), e = quad([f(-.14, .982), f(1.140, .982), f(1.180, 1.009), f(-.18, 1.009)]), d = quad([q(0, .93), q(1.150, .93), q(1.150, 1), q(0, 1)]); if (lw) { stroke(c, rim(d), ink, lw * .75); stroke(c, rim(b), ink, lw * .75); } fill(c, rim(d), at(iron, 1)); fill(c, rim(b), lin(c, ...b(0, .5), ...b(1, .5), at(iron, 4), at(iron, 2.700), at(iron, 1.500))); if (lw) stroke(c, rim(e), S.line('wood'), lw * .6); fill(c, rim(e), at(st, 2.400)); if (lod) { rivet(c, ...b(.28, .34), .75, iron); rivet(c, ...b(.72, .34), .75, iron); E.stitch(c, [e(.1, .45), e(.9, .45)], alpha(at(S('rope'), 3.500), .9), .6, 1.200, 1); } void s; }
  // 踏み板の上に立つ位置（下から i 段目）、手をかける位置、書架に触れる点
  const step = i => { const t = level(clamp(i, 0, STEPS - 1)); return [(X(-1, t) + X(1, t)) / 2, (Y(-1, t) + Y(1, t)) / 2]; };
  const anchors = () => ({ steps: Array.from({ length: STEPS }, (_, i) => step(i)), footL: [X(-1, 0), 0], footR: [X(1, 0), -3], hookL: [X(-1, 1) + 6, -H - 11], hookR: [X(1, 1) + 6, -H - 12], handL: [X(-1, .62), Y(-1, .62)], handR: [X(1, .62), Y(1, .62)], top: [8, -H - 12] });
  A.kinds.ladder = { id: 'ladder', name: 'はしご', set: 'e', crafted: true, size: [60, 200], shape: shapeOf, draw, anchors, box: G => G.box, seeds: [1, 2, 3, 4], slim: 54, steps: STEPS };
})(ObjectArt);
