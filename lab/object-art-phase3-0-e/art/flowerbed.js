/* 花壇。切り石で囲った低い丸花壇に、背の順に植えた祝いの花。
   背景の壁ぎわにある飾りの花壇（小花が一面に散る）と取り違えないよう、
     ・校章の付いた白っぽい切り石の縁と、濃い外の線
     ・奥から手前へ、チューリップ → デイジー → 桜草 と背の順にそろえた植え方
   で「手をかけて育てている一つの物」として見せる。
   乾くと首を垂れ、水をもらうと立ち上がり、花の言葉で満開になる。同じ株が、状態ごとに姿を変える。 */
(A => {
  'use strict';
  const { rng, clamp, lerp, mix, alpha, pathOf, fill, stroke, clip, sliver, TAU, memo } = A, M = A.matter, { el, line, shape, at, lin } = M, E = A.soft, { spline } = E;
  const { sin, cos, PI, max, min, abs, floor, sqrt } = Math;
  const RX = 72, SAG = .185, TOP = -16.500, FOOT = -4.500; // 縁石の半径、つぶれ具合、上の面と足もと
  const HUES = ['petal', 'sun', 'violet', 'white', 'orange'];
  const shapeOf = memo(seed => {
    const R = rng(seed, 631), list = [], row = (n, y, w, kind, h, r) => { const off = floor(R() * 5); for (let i = 0; i < n; i++) { const u = (i + .5) / n * 2 - 1, x = u * w + R.pm(2.200), yy = y + (1 - u * u) * (y > TOP ? 3 : -2.500) + R.pm(.8); list.push({ kind, x, y: yy, h: h * R.in(.84, 1.120) * (1 - abs(u) * (kind === 'tulip' ? .24 : .08)), r: r * R.in(.9, 1.120), hue: HUES[(off + i * (kind === 'prim' ? 2 : 1) + (kind === 'daisy' ? 2 : 0)) % 5], a: u * .2 + R.pm(.12), droop: (u < 0 ? -1 : 1) * (R() < .85 ? 1 : -1), n: floor(R() * 900), u }); } };
    row(7, TOP - 4, 50, 'tulip', 27, 5.400); row(8, TOP - .5, 57, 'daisy', 17.500, 5.600); row(9, TOP + 6.300, 54, 'prim', 7.500, 4.400); list.sort((a, b) => a.y - b.y); return { seed, list, box: { x0: -80, x1: 80, y0: -66, y1: 17 } };
  });
  const petalPath = (l, w) => pathOf(q => { q.moveTo(0, 0); q.bezierCurveTo(-w, -l * .3, -w * 1.050, -l * .92, 0, -l); q.bezierCurveTo(w * 1.050, -l * .92, w, -l * .3, 0, 0); q.closePath(); });
  // 花。0,0 は花の中心。open は開き具合
  const FLOWER = {
    tulip(c, S, r, cols, open, ink) {
      const w = r * (.72 + open * .3), h = r * 1.750, cup = pathOf(q => { q.moveTo(0, r * .5); q.bezierCurveTo(-w * 1.200, r * .45, -w * 1.250, -h * .45, -w * (.55 + open * .5), -h); q.quadraticCurveTo(-w * .45, -h * .8, -w * .28, -h * .62); q.quadraticCurveTo(-w * .1, -h * .95, 0, -h * 1.120); q.quadraticCurveTo(w * .1, -h * .95, w * .28, -h * .62); q.quadraticCurveTo(w * .45, -h * .8, w * (.55 + open * .5), -h); q.bezierCurveTo(w * 1.250, -h * .45, w * 1.200, r * .45, 0, r * .5); q.closePath(); });
      if (S.lw) stroke(c, cup, ink, S.lw * .85); fill(c, cup, lin(c, -w, -h * .4, w, 0, at(cols, 4), at(cols, 3), at(cols, 1.700))); if (!S.lod) return; const mid = pathOf(q => { q.moveTo(0, r * .5); q.bezierCurveTo(-w * .75, r * .1, -w * .6, -h * .6, 0, -h * .92); q.bezierCurveTo(w * .6, -h * .6, w * .75, r * .1, 0, r * .5); q.closePath(); }); stroke(c, mid, alpha(at(cols, .8), .55), .8); fill(c, mid, lin(c, -w * .5, -h, w * .5, r * .4, at(cols, 4.700), at(cols, 3.500), at(cols, 2.300))); line(c, [[0, -h * .75], [0, r * .1]], alpha(at(cols, 1.700), .5), .6);
    },
    daisy(c, S, r, cols, open, ink) {
      const n = 9, g = S('sun'), k = .55 + open * .45; for (let j = 0; j < 2; j++) for (let i = 0; i < n; i++) { const a = (i + j * .5) / n * TAU, p = petalPath(r * (j ? .82 : 1) * k, r * .23); c.save(); c.rotate(a); if (S.lw && !j) stroke(c, p, ink, S.lw * .85); c.restore(); } for (let j = 0; j < 2; j++) for (let i = 0; i < n; i++) { const a = (i + j * .5) / n * TAU, l = -cos(a - .7) * -.5, p = petalPath(r * (j ? .82 : 1) * k, r * .23); c.save(); c.rotate(a); fill(c, p, at(cols, (j ? 3.700 : 2.700) + l)); c.restore(); } el(c, 0, 0, r * .3, r * .28, at(g, 2.400), S.lod ? alpha(at(g, .4), .8) : 0, .6); if (S.lod) el(c, -r * .08, -r * .09, r * .15, r * .12, at(g, 4));
    },
    prim(c, S, r, cols, open, ink) {
      const n = 5, k = .6 + open * .4, one = pathOf(q => { const l = r * k, w = r * .5; q.moveTo(0, 0); q.bezierCurveTo(-w * 1.200, -l * .3, -w * 1.300, -l * 1.050, -w * .35, -l); q.quadraticCurveTo(0, -l * .86, w * .35, -l); q.bezierCurveTo(w * 1.300, -l * 1.050, w * 1.200, -l * .3, 0, 0); q.closePath(); }); const turn = f => { for (let i = 0; i < n; i++) { c.save(); c.rotate(i / n * TAU + .3); f(-cos(i / n * TAU + .3 - .7) * -.55); c.restore(); } }; if (S.lw) turn(() => stroke(c, one, ink, S.lw * .85)); turn(l => { fill(c, one, at(cols, 3.200 + l)); if (S.lod) line(c, [[0, -r * .25], [0, -r * .72 * k]], alpha(at(cols, 1.600), .5), .6); }); el(c, 0, 0, r * .27, r * .25, at(S('sun'), 3.400), S.lod ? alpha(at(cols, .7), .6) : 0, .6); if (S.lod) el(c, 0, .1, r * .11, r * .1, at(S('sun'), 1.200));
    }
  };
  A.parts.posy = (c, S, kind, x, y, r, hue, open = 1, a = 0) => { c.save(); c.translate(x, y); c.rotate(a); FLOWER[kind](c, S, r, S(hue), open, S.plain || S.ice ? S.line('leaf') : S.ink('petal')); c.restore(); };
  A.parts.HUES = HUES;
  /* 株の育ち。dry＝しおれ、wet＝水をもらって起きたところ、bloom＝満開、burnt＝枯れ */
  const mood = S => S.burnt ? 'burnt' : S.bloom ? 'bloom' : S.has('wet') ? 'wet' : S.stone || S.ice ? 'wet' : 'dry';

  function wall(c, S, G) {
    const st = S('stone'), sand = S.plain || S.ice ? st : st.map((h, i) => mix(h, ['#4b3444', '#7f6058', '#b3957c', '#d9c3a0', '#f2e4c6', '#fffaea'][i], .55)), ink = S.line('stone'), drum = A.parts.drum({ y0: TOP, y1: FOOT, r0: RX, r1: RX + 1.500, sag: SAG }), R = rng(G.seed, 632), ring = (r, y) => pathOf(p => p.ellipse(0, y, r, r * SAG, 0, 0, TAU));
    if (S.lw) { stroke(c, drum.body, ink, S.lw + .3); stroke(c, ring(RX + 1.500, TOP), ink, S.lw + .3); } fill(c, drum.body, at(sand, .7)); const n = 11;
    clip(c, drum.body, () => { for (let i = 0; i < n; i++) { const a0 = -PI / 2 + (i + (i ? R.pm(.06) : 0)) / n * PI + .012, a1 = -PI / 2 + (i + 1) / n * PI - .012, m = (a0 + a1) / 2; A.parts.ashlar(c, [drum(a0, .16), drum(m, .16), drum(a1, .16), drum(a1, .98), drum(m, .98), drum(a0, .98)], sand, 2.900 - sin(m) * 1.150 + cos(m) * .2 + R.pm(.3), R, S); } c.fillStyle = lin(c, 0, FOOT + 4, 0, FOOT + 15, alpha(at(sand, 0), 0), alpha(at(sand, 0), .5)); c.fillRect(-80, FOOT, 160, 20); });
    // 天端：扇形の石を並べた輪
    const face = ring(RX + 1.500, TOP), hole = ring(RX - 7, TOP + .3); fill(c, face, lin(c, -RX, 0, RX, 0, at(sand, 4.800), at(sand, 4.200), at(sand, 3.300)));
    if (S.lod) { const m = 22; for (let i = 0; i < m; i++) { const a = (i + .5) / m * TAU, p = [cos(a) * (RX - 7), TOP + sin(a) * (RX - 7) * SAG], q = [cos(a) * (RX + 1.200), TOP + sin(a) * (RX + 1.200) * SAG]; line(c, [p, q], alpha(at(sand, 1), .7), .9); line(c, [[p[0] + .9, p[1] + .2], [q[0] + .9, q[1] + .2]], alpha(at(sand, 5), .7), .6); } c.strokeStyle = alpha(at(sand, 5), .9); c.lineWidth = .8; c.beginPath(); c.ellipse(0, TOP, RX + .8, (RX + .8) * SAG, 0, .1, PI * .97); c.stroke(); c.strokeStyle = alpha(at(sand, .6), .8); c.lineWidth = .9; c.beginPath(); c.ellipse(0, TOP + 1.300, RX + .7, (RX + 1) * SAG, 0, .02, PI * .98); c.stroke(); }
    return { hole, sand };
  }
  function earth(c, S, G, hole, how) {
    const so = S('soil'), R = rng(G.seed, 633), v = how === 'dry' ? 3.300 : how === 'burnt' ? .7 : 1.400; stroke(c, hole, at(S('stone'), .5), 1); clip(c, hole, () => {
      c.fillStyle = lin(c, 0, TOP - 13, 0, TOP + 13, at(so, v - 1.300), at(so, v), at(so, v + .5)); c.fillRect(-80, TOP - 16, 160, 34); if (!S.lod) return;
      for (let i = 0; i < 46; i++) { const a = R() * TAU, k = sqrt(R()) * (RX - 9), x = cos(a) * k, y = TOP + sin(a) * k * SAG; el(c, x, y, R.in(.9, 2.200), R.in(.5, 1.100), at(so, v + (i % 3 ? -1 : 1))); }
      if (how === 'dry' && S.fine) [[-44, 1], [-14, 6], [18, 3], [46, 5], [2, -5]].forEach(([x, y], i) => { line(c, [[x - 9, TOP + y], [x - 3, TOP + y + 1.600], [x + 3, TOP + y - .3], [x + 9, TOP + y + 1.300]], at(so, .6), .85); line(c, [[x - 3, TOP + y + 1.600], [x - 1 + i % 2, TOP + y + 4]], at(so, .6), .7); });
      if (how === 'wet' || how === 'bloom') { c.fillStyle = '#d8f2ff55'; c.beginPath(); [[-40, 6], [-6, 9], [30, 7]].forEach(([x, y]) => sliver(c, x, TOP + y, x + 11, TOP + y + .6, .9)); c.fill(); }
    });
  }
  const LEAF = { dry: ['#40413a', '#6a6a3e', '#97924c', '#c0b262', '#dfd28b', '#f3ecba'], wet: ['#123f44', '#1c6250', '#2f8a50', '#5db254', '#9bd661', '#e0f3a0'], bloom: ['#123f44', '#1c6250', '#349250', '#68bd55', '#aae066', '#eaf8ac'], burnt: ['#1c121b', '#33222a', '#513639', '#73504a', '#9a7462', '#c5a48a'] };
  function plant(c, S, k, how, sway = 0) {
    const cols0 = S.stone || S.pale || S.ice ? S('leaf') : LEAF[how], cols = S.role === 'scenery' ? A.tone(cols0, S.role) : cols0, ink = S.burnt ? '#120c16' : S.line('leaf'), R = rng(k.n, 634), dry = how === 'dry', burnt = how === 'burnt', grow = how === 'bloom' ? 1.140 : how === 'wet' ? .98 : dry ? .84 : .62, h = k.h * grow, d = k.droop;
    // 茎。しおれると途中から折れて、花が下を向く
    const stem = dry ? [[0, 0], [k.a * h * .4, -h * .55], [k.a * h * .6 + d * 2.500, -h * .84], [d * h * .32 + k.a * h, -h * .72], [d * h * .42 + k.a * h, -h * .5]] : burnt ? [[0, 0], [d * 1.500, -h * .5], [d * 4, -h * .86], [d * 8.500, -h * .78]] : [[0, 0], [k.a * h * .3 + sway * .3, -h * .5], [k.a * h * .8 + sway, -h]];
    const tip = stem[stem.length - 1]; c.save(); c.translate(k.x, k.y);
    // 根もとの葉
    const leaves = k.kind === 'tulip' ? 3 : k.kind === 'daisy' ? 5 : 7, long = k.kind === 'tulip'; for (let i = 0; i < leaves; i++) { const u = (i + .5) / leaves * 2 - 1, l = (long ? h * .72 : k.kind === 'daisy' ? 9.500 : 7.500) * R.in(.85, 1.120), a = long ? -PI / 2 + u * .55 : -PI / 2 + u * 1.320, fall = dry ? l * (long ? .55 : .42) * (.4 + abs(u)) : burnt ? l * .6 : long ? l * .12 * abs(u) : 0, v = 2.700 - u * .9 + R.pm(.35); A.parts.blade(c, { ...S, lw: S.lw * .92, line: () => ink, lod: S.lod, fine: false }, u * (long ? 1.500 : 3), 0, a, burnt ? l * .7 : l, fall, l * (long ? .12 : .25), cols, v); }
    if (k.kind !== 'prim' || dry || burnt) { const w = (long ? 1.900 : 1.600) * (burnt ? .62 : dry ? .8 : 1); if (S.lw) line(c, stem, ink, w + S.lw * (dry || burnt ? .6 : .85), true); line(c, stem, at(cols, 2.400), w, true); if (S.lod) line(c, stem.map(p => [p[0] - .4, p[1]]), alpha(at(cols, 4), .8), .6, true); }
    if (burnt) { // 縮れた花がら
      const q = shape([[-1.600, -.8], [-.4, -2], [1.100, -1.500], [2, .3], [.9, 2.200], [-.3, 1.200], [-1.300, 2.500], [-2.100, .6]]); c.translate(tip[0], tip[1] + 1); c.rotate(d * .6 + R.pm(.5)); c.scale(k.r * .24, k.r * .24); if (S.lw) stroke(c, q, ink, 1.300); fill(c, q, at(cols, 2.600)); c.restore(); return; }
    const hue = S(k.hue), faded = dry && !S.stone && !S.pale ? hue.map((q, i) => mix(q, ['#5c4038', '#8a6448', '#b48e62', '#d2b482', '#e8d4a8', '#f7ecd0'][i], .42)) : hue, fi = S.plain || S.ice ? S.line('leaf') : dry ? '#5b3238' : S.ink('petal'), open = how === 'bloom' ? 1 : how === 'wet' ? .45 : 0, r = k.r * (how === 'bloom' ? (k.kind === 'prim' ? 1.200 : 1.140) : how === 'wet' ? .84 : .66);
    c.save(); c.translate(tip[0], k.kind === 'prim' && !dry ? -h : tip[1]); c.rotate(dry ? (k.kind === 'daisy' ? d * .8 : PI * .86 * d) : k.a * .8 + sway * .03); if (how === 'wet' && k.kind === 'daisy' || dry && k.kind !== 'tulip') bud(c, S, r, faded, fi, cols, how === 'wet' ? .5 : 0); else FLOWER[k.kind](c, S, r, faded, open, fi); c.restore();
    if (k.kind === 'prim' && how === 'bloom') [[-5.500, 1.800], [5.300, 1.400]].forEach(([x, y], i) => { c.save(); c.translate(x, -h + y); c.scale(.76, .76); FLOWER.prim(c, S, r, S(HUES[(HUES.indexOf(k.hue) + i + 1) % 5]), 1, fi); c.restore(); });
    if (how === 'wet' && S.fine) { el(c, tip[0] + 2.500, -h * .42, 1.200, 1.500, '#bfeaf8', '#3b86b0', .6); el(c, tip[0] + 2.200, -h * .42 - .4, .4, .4, '#ffffff'); } c.restore();
  }
  function bud(c, S, r, cols, ink, lf, open) { const p = pathOf(q => { q.moveTo(0, r * .5); q.bezierCurveTo(-r * .8, r * .4, -r * (.6 + open * .3), -r * .8, 0, -r * 1.250); q.bezierCurveTo(r * (.6 + open * .3), -r * .8, r * .8, r * .4, 0, r * .5); q.closePath(); }); if (S.lw) stroke(c, p, ink, S.lw * .8); fill(c, p, lin(c, -r * .6, 0, r * .6, 0, at(cols, 4), at(cols, 3), at(cols, 1.800))); if (S.lod) line(c, [[-r * .1, -r], [r * .15, -r * .3], [0, r * .3]], alpha(at(cols, 1), .6), .6, true); [-1, 1].forEach(s => { const q = pathOf(k => A.leaf(k, 0, r * .55, -PI / 2 + s * .55, r * .95, .4)); fill(c, q, at(lf, s < 0 ? 3 : 2)); }); }

  function draw(c, G, o = {}) {
    // 水をもらった花の色は、くすませない。土と石だけが濃くなる
    const S0 = E.skin(o), how = mood(S0), S = S0.has('wet') && !S0.plain && !S0.ice ? Object.assign(E.skin({ ...o, state: 'normal' }), { has: S0.has, hurt: S0.hurt }) : S0;
    E.ground(c, S, 158, -1, 0, 12); const { hole } = wall(c, S, G); earth(c, S, G, hole, how);
    // 下草。株の間を埋める低い葉のかたまり
    if (how !== 'burnt') { const cols = S.stone || S.pale || S.ice ? S('leaf') : LEAF[how], R = rng(G.seed, 635), n = how === 'dry' ? 7 : 11; for (let i = 0; i < n; i++) { const u = (i + .5) / n * 2 - 1, x = u * 56, y = TOP + 1.500 + (1 - u * u) * 2 + R.pm(1), k = { x, y: y - 2.500, r: how === 'dry' ? 5.500 : 8, size: how === 'dry' ? 4 : 5, n: 22, light: -.2 - u * .3, squash: .55 }; A.core(c, k, cols, rng(G.seed * 7 + i, 636)); A.paintLeaves(c, A.cluster(rng(G.seed * 7 + i, 637), k), cols, S.lod, .4); } }
    else if (S.lod) { const so = S('soil'), R = rng(G.seed, 638); clip(c, hole, () => { for (let i = 0; i < 14; i++) el(c, R.pm(56), TOP + R.in(-7, 9), R.in(2, 5), R.in(.7, 1.500), alpha(i % 3 ? '#0f0a12' : at(so, 3), .55)); }); }
    G.list.forEach(k => plant(c, S, k, how));
    // 手前の縁石へこぼれる葉と、満開のときの花びら
    const R = rng(G.seed, 639); if (how === 'bloom' && S.lod) { for (let i = 0; i < 11; i++) { const a = R.in(.15, PI - .15), x = cos(a) * (RX - R.in(-3, 4)), y = TOP + sin(a) * RX * SAG + R.pm(1), h = S(HUES[i % 5]); el(c, x, y, 2, 1.050, at(h, 3.600), alpha(S.line('leaf'), .5), .5, R.pm(1)); } }
    plaque(c, S); E.eyes(c, S, 0, TOP + RX * SAG + 5, { gap: 17, k: .95 }); // 札が鼻になる
    if (S.hurt) M.crack(c, rng(G.seed, 640), 34, TOP + 11, 41, FOOT + 11, 2.200, S('stone')); if (S.ice) { M.frost(c, rng(G.seed, 641), [[-RX, TOP, -30, TOP + 11.500], [-26, TOP + 12, 26, TOP + 12], [30, TOP + 11.500, RX, TOP]], [[-60, TOP + 9, -16, TOP + 15], [16, TOP + 15, 60, TOP + 9]], .9); G.list.filter((k, i) => i % 2 === 0).forEach((k, i) => M.frost(c, rng(G.seed + i, 642), [[k.x - 5, k.y - k.h * .9, k.x + 5, k.y - k.h * .9 - 1]], [], .6)); }
  }
  // 正面の石に付けた、小さな校章
  function plaque(c, S) { const y = TOP + RX * SAG + 7.200; if (S.lod) { c.save(); c.translate(1, 1.400); el(c, 0, y, 8.200, 6.600, alpha('#1c1230', .4)); c.restore(); } M.crest(c, S, 0, y - .6, .56); }
  const anchors = (G, o = {}) => ({ top: [0, -44], soil: [0, TOP + 2], rim: [0, TOP + RX * SAG], left: [-RX, TOP], right: [RX, TOP], pour: [0, -30] });
  A.kinds.flowerbed = { id: 'flowerbed', name: '花壇', set: 'e', crafted: true, size: [150, 46], shape: shapeOf, draw, anchors, box: G => G.box, plant, seeds: [1, 2, 3, 4], states: { normal: 'かわいてしおれる', wet: '水をもらう', bloom: '満開', burnt: '枯れ' } };
})(ObjectArt);
