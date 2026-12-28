/* おばけカボチャ（Phase 3.0-G）。品評会で三年続けて一位の、ひとかかえもある実。顔は彫らない（本編の絵と説明に合わせる）。
   荷車のカボチャ（3.0-D）と同じ色の帯を使い、大きく見える絵なので形は専用にした。
   ・実は「経線の溝」で分けた房の集まり。少し見下ろして投影するので、奥の房とへたのくぼみも同じ式で決まる
   ・へた・葉・つる・花は別々に描く。焼けると葉が落ち、花が咲くとつるの先に開く */
(A => {
  'use strict';
  const { rng, lerp, mix, alpha, pathOf, fill, stroke, clip, sliver, TAU, memo } = A, M = A.matter, E = A.soft, { at, line, lin, el, shape, TILT } = M;
  const { sin, cos, PI, max, min, abs, pow } = Math, W = 62, H = 74, DROP = 8, N = 13;
  Object.assign(M.MAT, { flesh: ['#a8431f', '#dd7426', '#f9a03c', '#ffc465', '#ffe39a', '#fff6d2'], stalk: ['#2c3426', '#4c5a31', '#73803f', '#9ea955', '#c9cd80', '#ecebb8'] }); M.KIN.flesh = M.KIN.stalk = 'leaf';
  // 上のくぼみから底までの断面 [半径の割合, 高さの割合]。重みで下のほうが張り、底は平たい
  const PROF = [[.1, .85], [.2, .93], [.36, .985], [.54, .99], [.72, .93], [.87, .81], [.96, .64], [1, .45], [.985, .27], [.92, .12], [.8, .03], [.62, 0]];
  // 粗い断面をなめらかにつなぐ。輪郭が角ばらないように、3倍の細かさで持つ
  const FINE = PROF.slice(0, -1).flatMap((p, i) => [0, 1, 2].map(k => { const a = PROF[max(0, i - 1)], b = PROF[i + 1], d = PROF[min(PROF.length - 1, i + 2)], t = k / 3, f = n => .5 * (2 * p[n] + (b[n] - a[n]) * t + (2 * a[n] - 5 * p[n] + 4 * b[n] - d[n]) * t * t + (3 * p[n] - a[n] - 3 * b[n] + d[n]) * t * t * t); return [f(0), f(1)]; })).concat([PROF[PROF.length - 1]]);
  const hull = q => { const p = q.slice().sort((a, b) => a[0] - b[0] || a[1] - b[1]), half = l => { const o = []; for (const k of l) { while (o.length > 1) { const [a, b] = o.slice(-2); if ((b[0] - a[0]) * (k[1] - a[1]) - (b[1] - a[1]) * (k[0] - a[0]) > 0) break; o.pop(); } o.push(k); } return o.slice(0, -1); }; return [...half(p), ...half(p.reverse())]; };

  const shapeOf = memo(() => {
    const R = rng(7, 811), cut = []; let sum = 0; for (let i = 0; i < N; i++) { cut.push(sum); sum += R.in(.86, 1.16); } const grooves = cut.map(v => v / sum * TAU - PI + .12);
    // 経度 a、断面の位置 j の点。溝の所だけ半径がへこむ
    const spot = (a, [r, z], dent) => { const k = W * r * (1 - dent * .075) * (1 + .03 * sin(a + .8)); return [k * sin(a), -z * H * (1 + .03 * sin(a - .6)) + k * cos(a) * TILT - DROP]; };
    const ribs = grooves.map((a0, i) => { const a1 = i < N - 1 ? grooves[i + 1] : grooves[0] + TAU, q = []; for (let s = 0; s <= 12; s++) { const u = s / 12, d = pow(abs(u * 2 - 1), 2.6); FINE.forEach(p => q.push(spot(lerp(a0, a1, u), p, d))); } const h = hull(q), xs = h.map(p => p[0]); return { a: (a0 + a1) / 2, k: cos((a0 + a1) / 2), x: sin((a0 + a1) / 2), path: shape(h), x0: min(...xs), x1: max(...xs), edge: cos(a0), line: FINE.map(p => spot(a0, p, 1)), mid: u => PROF.map(p => spot(lerp(a0, a1, u), p, 0)) }; }).sort((a, b) => a.k - b.k);
    const dots = Array.from({ length: 74 }, () => { const a = R.pm(1.35), j = R.in(2, 9.4), i = j | 0, p = PROF[i], q = PROF[i + 1]; return [...spot(a, [lerp(p[0], q[0], j - i), lerp(p[1], q[1], j - i)], 0), R.in(.45, 1.25), cos(a)]; });
    return { seed: 1, ribs, dots, body: pathOf(p => ribs.forEach(r => p.addPath(r.path))), box: { x0: -86, x1: 78, y0: -114, y1: 19 } };
  });

  // 五つに裂けた葉。根もとを原点、葉先を +x に置く
  const LOBES = [[0, 0], [-5, -8], [-3, -17], [8, -16], [14, -24], [23, -15], [38, -13], [33, -4], [45, 1], [33, 7], [37, 16], [22, 16], [12, 23], [7, 14], [-4, 14], [-4, 7]];
  const leafPath = pathOf(p => { const n = LOBES.length, m = i => [(LOBES[i][0] + LOBES[(i + 1) % n][0]) / 2, (LOBES[i][1] + LOBES[(i + 1) % n][1]) / 2]; p.moveTo(...m(n - 1)); LOBES.forEach((q, i) => { const e = m(i); p.quadraticCurveTo(q[0], q[1], e[0], e[1]); }); p.closePath(); });
  function leaf(c, S, x, y, r, k, v) {
    const g = S('leaf'), ink = S.line('leaf'); c.save(); c.translate(x, y); c.rotate(r); c.scale(k, k * .82); if (S.lod) { c.save(); c.translate(1, 3.4); fill(c, leafPath, alpha('#2a1022', .34)); c.restore(); } if (S.lw) stroke(c, leafPath, ink, S.lw / k); fill(c, leafPath, lin(c, -4, -18, 30, 18, at(g, v + 1.1), at(g, v + .2), at(g, v - .9)));
    if (S.lod) { clip(c, leafPath, () => { fill(c, shape([[-6, 2], [46, 1], [38, 24], [-6, 24]]), alpha(at(g, v - 1.3), .45)); }); [[[0, 1], [20, 0], [43, 1]], [[7, .6], [14, -9], [20, -14]], [[16, .4], [25, -7], [35, -11]], [[7, 1], [13, 9], [18, 15]], [[16, .8], [25, 8], [34, 13]]].forEach((q, i) => { line(c, q, at(g, v + 1.7), i ? .9 : 1.5, true); }); }
    c.restore();
  }
  // カボチャの花。星形に開いたらっぱ
  function flower(c, S, x, y, k, r) {
    const g = S('sun'), o = S('orange'), ink = S.lw ? S.line('leaf') : null, st = pathOf(p => { for (let i = 0; i < 5; i++) { const a = i / 5 * TAU - PI / 2, b = a + TAU / 10, d = a - TAU / 10; if (!i) p.moveTo(cos(d) * 8.8, sin(d) * 8.8); p.bezierCurveTo(cos(a - .5) * 12.6, sin(a - .5) * 12.6, cos(a - .16) * 13.4, sin(a - .16) * 13.4, cos(a) * 16, sin(a) * 16); p.bezierCurveTo(cos(a + .16) * 13.4, sin(a + .16) * 13.4, cos(a + .5) * 12.6, sin(a + .5) * 12.6, cos(b) * 8.8, sin(b) * 8.8); } p.closePath(); });
    c.save(); c.translate(x, y); c.rotate(r); c.scale(k, k * .86); if (S.lod) { c.save(); c.translate(1, 3); fill(c, st, alpha('#2a1022', .3)); c.restore(); } if (ink) stroke(c, st, ink, S.lw / k); const q = c.createRadialGradient(-2, -3, 1, 0, 0, 14); q.addColorStop(0, at(o, 1.7)); q.addColorStop(.34, at(o, 3.2)); q.addColorStop(.62, at(g, 3.3)); q.addColorStop(1, at(g, 4.5)); fill(c, st, q); if (S.lod) for (let i = 0; i < 5; i++) { const a = i / 5 * TAU - PI / 2; line(c, [[cos(a) * 4, sin(a) * 4], [cos(a) * 13, sin(a) * 13]], alpha(at(o, 1.8), .7), .8); } el(c, 0, 0, 3.5, 3.5, at(o, 1.4)); el(c, -.7, -.9, 2.1, 2, at(g, 4.4)); c.restore();
  }

  function draw(c, G, o = {}) {
    const S = E.skin(o), { lod, fine } = S, cols = S('pumpkin'), dry = S.stone || S.pale || S.burnt, rind = dry || S.ice ? S.line('leaf') : '#4a1a26';
    E.ground(c, S, 132, 1.5, 0, 9);
    if (S.lw) stroke(c, G.body, rind, S.lw * 1.05);
    G.ribs.forEach(r => {
      const v = 2.75 - r.x * 1.25 + max(0, r.k) * .32, g = c.createLinearGradient(r.x0, 0, r.x1, 0), lit = r.x > .55 ? .5 : .36; [[0, v - 1.15], [.1, v - .35], [lit, v + .75], [.72, v - .1], [.92, v - 1.05], [1, v - 1.6]].forEach(([u, q]) => g.addColorStop(u, at(cols, q))); c.fillStyle = r.k < 0 ? at(cols, v - .7) : g; c.fill(r.path);
      // 溝。上のくぼみから底へ、中ほどが太い
      { const q = r.edge > .02 ? r.line : r.line.slice(0, 9), n = q.length, slim = .4 + .6 * max(0, r.edge); c.fillStyle = alpha(at(cols, .15), r.edge > .02 ? .86 : .45); c.beginPath(); const wide = i => (.3 + 1.1 * sin(PI * min(1, (i + 1) / n))) * slim; // 横を向いた溝ほど細く、裏側はくぼみの中だけ
        q.forEach((p, i) => i ? c.lineTo(p[0] - wide(i), p[1]) : c.moveTo(p[0], p[1])); q.slice().reverse().forEach((p, i) => c.lineTo(p[0] + wide(n - 1 - i), p[1])); c.closePath(); c.fill(); }
      if (lod && r.k > .12 && !S.stone) { const m = r.mid(.3); c.fillStyle = alpha(at(cols, 5), r.x < .1 ? .62 : .26); c.beginPath(); sliver(c, m[3][0], m[3][1] + 2, m[5][0], m[5][1] + 5, 3.4 * r.k, 1); sliver(c, m[6][0], m[6][1] + 3, m[7][0], m[7][1] + 3, 1.9 * r.k, 1); c.fill(); }
    });
    if (lod) clip(c, G.body, () => {
      // 地面に向いた所の影と、石畳からの照り返し
      c.fillStyle = lin(c, 0, -46, 4, 8, alpha('#3a0f26', 0), alpha('#3a0f26', .12), alpha('#3a0f26', .52)); c.fillRect(-80, -50, 160, 70);
      if (!dry) { const k = c.createRadialGradient(-34, -17, 2, -34, -17, 21); k.addColorStop(0, alpha(at(cols, 5), .5)); k.addColorStop(1, alpha(at(cols, 5), 0)); c.fillStyle = k; c.fillRect(-60, -42, 52, 44); } // 畑で地面についていた所は、色がうすい
      if (fine) { c.fillStyle = alpha(at(cols, 4.9), .5); c.beginPath(); G.dots.forEach(([x, y, r]) => { c.moveTo(x + r, y); c.ellipse(x, y, r * .75, r, 0, 0, TAU); }); c.fill(); }
      c.fillStyle = alpha(at(cols, 4.2), .34); c.beginPath(); c.ellipse(46, -22, 26, 40, .2, -.5, 1.3); c.ellipse(41, -24, 26, 40, .2, 1.3, -.5, true); c.fill();
    });
    top(c, S, G);
    if (S.hurt) M.crack(c, rng(3, 812), 20, -74, 25, -22, 4, cols); // 割れた姿は craft が作る。ここは 3.0-F を読まないときの予備
    if (S.ice) { const caps = G.ribs.filter(r => r.k > .1).map(r => { const a = r.mid(.12)[3], b = r.mid(.88)[3]; return [a[0], a[1] + 1, b[0], b[1] + 1]; }); M.frost(c, rng(3, 813), caps, [], 1.15); }
    if (S.wet && lod) M.sheen(c, [[-39, -58, 15, 1.6, 1.8], [-12, -62, 18, 1.8], [19, -56, 14, 1.5], [44, -48, 13, 1.4, 1.3], [-24, -30, 9, 1.2], [6, -24, 10, 1.3]]);
    E.eyes(c, S, -1, -45, { k: 1.45, gap: 9.5, mouth: 10 });
  }
  // へた・葉・つる
  function top(c, S, G) {
    const s = S('stalk'), g = S('leaf'), ink = S.line('leaf'), bare = S.burnt, y = -76; el(c, 0, y + 1.5, 17, 4.6, alpha('#3a0f26', S.stone || S.pale ? .35 : .55));
    if (!bare) { E.cord(c, [[-3, y - 5], [-14, y - 17], [-28, y - 16], [-33, y - 5], [-26, y + 1], [-21, y - 5], [-25, y - 9]], 2, g, { ...S, lod: 0, line: S.line }, { lw: S.lw * .9, v: 2.6 }); }
    // 五つの足で実をつかむ、太いへた
    [[-13, 4, 4.2], [-7, 6.6, 4.6], [2, 7.6, 4.8], [10, 5.6, 4.4], [14, 1.6, 3.8]].forEach(([x, d, r]) => E.tube(c, E.spline([[x * .25, y - 6, r + 1], [x * .7, y - .5, r], [x, y + d, r * .35]], 4), s, S, { v: 2.1, ink }));
    const q = E.spline([[0, y + 1, 8.6], [1, y - 8, 6.6], [5, y - 16, 6], [13, y - 22, 6.6]], 5); E.tube(c, q, s, S, { v: 2.4, ink }); if (S.lod) [[-.45, 1], [.05, 1], [.5, .8]].forEach(([k, w]) => line(c, q.map((p, i) => { const a = q[max(0, i - 1)], b = q[min(q.length - 1, i + 1)], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; return [p[0] - (b[1] - a[1]) / l * p[2] * k * -1, p[1] - (b[0] - a[0]) / l * p[2] * k]; }), alpha(at(s, .4), .65), w));
    { const e = q[q.length - 1]; c.save(); c.translate(e[0] + 2.2, e[1] - 2.6); c.rotate(.75); el(c, 0, 0, 6.8, 3.6, at(S.burnt ? s : S('straw'), S.burnt ? 2.4 : 3.6), S.lw ? ink : null, S.lw * .8); if (S.lod) { el(c, 0, 0, 4, 2, null, alpha(at(s, 1.2), .7), .8); } c.restore(); }
    if (bare) { if (S.lod) E.tube(c, [[6, y - 4, 2.4], [18, y - 7, 1.8], [25, y - 1, .8]], s, S, { v: 1.6, ink }); return; } // 焼けると、葉は縮れて落ちる
    E.tube(c, E.spline([[5, y - 7, 2.2], [14, y - 13, 1.9], [23, y - 9, 1.6]], 4), g, S, { v: 2.4, ink }); leaf(c, S, 21, y - 10, .32, 1.02, 3);
    if (S.has('bloom')) { E.tube(c, E.spline([[-4, y - 4, 2], [-18, y - 4, 1.7], [-31, y + 5, 1.3]], 4), g, S, { v: 2.4, ink }); flower(c, S, -35, y + 8, 1.12, -.35); flower(c, S, -13, y - 13, .92, .2); flower(c, S, 33, y + 13, .95, .5); } void G;
  }
  const anchors = () => ({ top: [0, -84], stalk: [13, -98], eye: [-1, -45], center: [0, -42], left: [-61, -36], right: [61, -36] });
  A.parts.squashLeaf = leaf; A.parts.squashFlower = flower; // ほかの作物・畑の背景でも使える
  A.kinds.pumpkin = { id: 'pumpkin', name: 'おばけカボチャ', crafted: true, unique: true, size: [132, 104], shape: shapeOf, draw, anchors, box: G => G.box, seeds: [1], states: { normal: '通常', bloom: '花が咲いた' } };
  void mix;
})(ObjectArt);
