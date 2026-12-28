/* 木の仕事：木箱、樽、樽の山、いす。
   板を1枚ずつ組んで形にする。どの板も matter.js の plank を通るので、木目・節・縁の照りがそろう。 */
(A => {
  'use strict';
  const { rng, clamp, lerp, mix, alpha, pathOf, fill, stroke, clip, sliver, TAU, memo } = A, M = A.matter, { skin, el, line, shape, at, lin, quad, part, cross, rim, plank, camera, solid, TILT, barrelLight, lathe, hoop, rivet, plate, contact, weeds, crack, frost, sheen, write } = M;
  const { sin, cos, PI, max, min, hypot, sqrt, floor, round, abs, pow } = Math;

  // ===== 木箱 =====
  const crateShape = memo(seed => {
    const R = rng(seed, 201), yaw = (seed % 2 ? 1 : -1) * R.in(.24, .4), W = R.in(48, 51), D = R.in(33, 37), H = R.in(46, 49);
    return { seed, yaw, W, D, H, brace: seed % 3 === 0 ? 'cross' : 'slash', dir: R.sign(), iron: seed % 4 !== 2, rope: seed % 4 === 2, tag: [R.in(.42, .52), R.in(.4, .5), R.pm(.1)], wood: R() < .3 ? 'pine' : 'oak', box: { x0: -46, x1: 46, y0: -72, y1: 16 }, anchors: { top: [0, -56], grip: [0, -30] } };
  });
  function crateDraw(c, G, o = {}) {
    const S = skin(o), { lod, fine } = S, { W, D, H } = G, w = S(G.wood), iron = S('iron'), ink = S.line('wood'), f = camera(G.yaw, 0, -2.5), B = solid(f, -W / 2, W / 2, 0, H, -D / 2, D / 2), all = [B.top, B.side, B.front].map(q => rim(q));
    contact(c, S, 72, .5); weeds(c, S, rng(G.seed, 202), [[-26, 5], [24, 6]], 7);
    if (S.lw) all.forEach(p => stroke(c, p, ink, S.lw));
    all.forEach(p => fill(c, p, at(w, .5)));
    const face = (q, v, wide, seed, brace) => {
      const R = rng(G.seed, seed), n = wide ? 5 : 3, tv = 6 / H, tu = 6.4 / (wide ? W : D);
      // 奥の縦板。板と板のすき間から中の暗さが見える
      for (let i = 0; i < n; i++) plank(c, cross(part(q, 0, 1, 0, 1)) && ((u, k) => q(lerp((i + .05) / n, (i + .95) / n, k), lerp(.06, .94, u))), w, R, { v: v - .75 + R.pm(.28), lod, round: .3 });
      const shade = (g, dx = 1, dy = 1.5) => { c.save(); c.translate(dx, dy); fill(c, rim(g), alpha(at(w, 0), .6)); c.restore(); };
      const clipped = g => clip(c, rim(q), g);
      clipped(() => {
        if (brace) { const beam = (a, b) => { const p = q(a, .1), r = q(b, .9), dx = r[0] - p[0], dy = r[1] - p[1], l = hypot(dx, dy), nx = -dy / l * 3, ny = dx / l * 3, g = quad([[p[0] + nx, p[1] + ny], [r[0] + nx, r[1] + ny], [r[0] - nx, r[1] - ny], [p[0] - nx, p[1] - ny]]), up = ny < 0 ? g : (u, k) => g(u, 1 - k); shade(up); if (lod) stroke(c, rim(up), alpha(ink, .7), .9); plank(c, up, w, R, { v: v + .1, lod }); }; if (G.brace === 'cross') { beam(.94, .06); beam(.06, .94); } else G.dir > 0 ? beam(.06, .94) : beam(.94, .06); }
        const bars = [part(q, 0, 1, 0, tv), part(q, 0, 1, 1 - tv, 1)], posts = [(u, k) => q(lerp(0, tu, k), u), (u, k) => q(lerp(1 - tu, 1, k), u)];
        bars.forEach((g, i) => { shade(g, 0, 1.6); if (lod) stroke(c, rim(g), alpha(ink, .75), .9); plank(c, g, w, R, { v: v + (i ? -.15 : .4), lod }); });
        posts.forEach((g, i) => { shade(g, 1.4, 0); if (lod) stroke(c, rim(g), alpha(ink, .75), .9); plank(c, g, w, R, { v: v + (i ? -.1 : .3), lod }); });
      });
      const nails = [[.055, .06], [.945, .06], [.055, .94], [.945, .94]];
      if (G.iron) nails.forEach(([u, k], i) => { const a = u < .5 ? 0 : 1, b = k < .5 ? 0 : 1, U = wide ? .2 : .3, V = .2, tu2 = wide ? .085 : .13, L = [[0, 0], [U, 0], [U, .075], [tu2, .075], [tu2, V], [0, V]].map(([x, y]) => q(a ? 1 - x : x, b ? 1 - y : y)), p = shape(L); c.save(); c.translate(.6, .9); fill(c, p, alpha(at(w, 0), .6)); c.restore(); if (lod) stroke(c, p, alpha(S.line('metal'), .8), .8); const m = q(a ? 1 - U : 0, b ? 1 : 0), e = q(a ? 1 : U, b ? 1 - V : V); fill(c, p, lin(c, m[0], m[1], e[0], e[1], at(iron, v + .6), at(iron, v - .5), at(iron, v - 1.3))); if (lod) { line(c, [L[5], L[0], L[1]].map(([x, y]) => [x + .2, y + .5]), alpha(at(iron, v + 1.8), .9), .55); [[.042, .037], [U - .04, .037], [.042, V - .04]].forEach(([x, y]) => rivet(c, ...q(a ? 1 - x : x, b ? 1 - y : y), .85, iron)); } });
      else if (lod) nails.forEach(([u, k]) => rivet(c, ...q(u, k), .95, iron));
      if (fine) for (let i = 1; i < n; i++) [.055, .945].forEach(k => el(c, ...q((i + R.pm(.12)) / n, k), .5, .5, at(iron, 1.2)));
    };
    face(B.side, f.lit(B.right ? 1 : -1, 0, 0), false, 203); face(B.front, f.lit(0, 0, 1), true, 204, true);
    // ふた：4枚の板。手前の端に厚みを見せる
    { const R = rng(G.seed, 205), t = B.top, v = f.lit(0, 1, 0); for (let i = 0; i < 4; i++) plank(c, part(t, 0, 1, (i + .04) / 4, (i + .96) / 4), w, R, { v: v + R.pm(.25), lod, round: .2, knot: .3 }); if (lod) { line(c, [t(0, 1), t(1, 1)], alpha(at(w, 5), .9), .8); const s = B.right ? 1 : 0; line(c, [t(s, 0), t(s, 1)], alpha(at(w, B.right ? 4 : 5), .8), .7); [.05, .95].forEach(u => [.13, .38, .63, .88].forEach(k => el(c, ...t(u, k), .6, .4, at(iron, 1.4)))); } }
    // 荷札「われもの」
    { const [u, k, a] = G.tag, [x, y] = B.front(u, k), pp = S('paper'), v = clamp(f.lit(0, 0, 1) + 1.1, 2.6, 4.4); c.save(); c.translate(x, y); c.transform(1, -f.s * TILT, 0, 1, 0, 0); c.rotate(a); const p = shape([[-10.5, -8.5], [9, -9], [10.5, -7.3], [10.2, 8.4], [-10, 8.8]]); c.save(); c.translate(.9, 1.3); fill(c, p, alpha(at(w, 0), .65)); c.restore(); if (lod) stroke(c, p, alpha(ink, .8), .9); fill(c, p, lin(c, -10, -8, 10, 9, at(pp, v + .3), at(pp, v - .7))); if (!S.pale) { const red = S.burnt ? '#2a161c' : S.stone ? at(pp, 1.4) : '#b23a40'; if (lod) write(c, 'われもの', -8.3, 2.4, 4, alpha(ink, .85), .55, 1.02); c.save(); c.translate(0, -3.5); c.strokeStyle = red; c.lineWidth = 1.1; c.lineJoin = c.lineCap = 'round'; c.beginPath(); c.moveTo(-3.1, -3.6); c.quadraticCurveTo(-3, .3, 0, .6); c.quadraticCurveTo(3, .3, 3.1, -3.6); c.closePath(); c.moveTo(0, .6); c.lineTo(0, 3.4); c.moveTo(-2.2, 3.7); c.lineTo(2.2, 3.7); c.stroke(); if (fine) { c.lineWidth = .6; c.beginPath(); c.moveTo(.6, -3.6); c.lineTo(-.5, -2.200); c.lineTo(.5, -1.200); c.stroke(); } c.restore(); } if (lod) { rivet(c, -8.9, -7, .7, iron); rivet(c, 8.8, -7.4, .7, iron); } c.restore(); }
    if (S.hurt) { const R = rng(G.seed, 206), a = B.front(.76, .1), b = B.front(.56, .92); crack(c, R, a[0], a[1], b[0], b[1], 3, w); const d = B.front(.24, .97); crack(c, R, d[0], d[1], ...B.front(.34, .5), 2, w); splinters(c, R, 34, w, ink); }
    if (S.ice) { const t = B.top, a = t(0, 0), b = t(1, 0), d = t(0, 1), e = t(1, 1); frost(c, rng(G.seed, 207), [[a[0], a[1], b[0], b[1]], [d[0], d[1], e[0], e[1]]], [[d[0], d[1] + 6, e[0], e[1] + 6]], .9); }
    if (S.wet && lod) sheen(c, [[...B.front(.1, .1), 14, 1], [...B.front(.32, .12), 9], [...B.front(.86, .3), 12], [...B.top(.2, .3), 12, 1, 0]]);
  }
  function splinters(c, R, w, cols, ink) { for (let i = 0; i < 5; i++) { const x = (i % 2 ? 1 : -1) * R.in(.35, 1.15) * w, y = R.in(3, 9), a = R.pm(.5), l = R.in(5, 11); c.save(); c.translate(x, y); c.rotate(a); const p = shape([[-l / 2, -1], [l * .3, -1.4], [l / 2, .2], [l * .1, 1.1], [-l / 2, .9]]); stroke(c, p, ink, 1.4); fill(c, p, at(cols, 3.4)); c.restore(); } }
  A.kinds.crate = { id: 'crate', name: '木箱', crafted: true, size: [62, 56], shape: crateShape, draw: crateDraw, box: G => G.box, seeds: [1, 2, 3, 4, 5, 6] };

  // ===== 樽 =====
  /* 樽は、まわりを1周する角度 a（0＝正面、±90度＝左右の縁）と高さ t（0＝上、1＝下）で面を指す。
     桶や鉢など、丸い木の器はどれもこの写像で作れる */
  const drum = ({ y0, y1, r0, r1, belly = 0, x = 0, sag = TILT }) => { const r = t => lerp(r0, r1, t) + belly * pow(sin(clamp(t, 0, 1) * PI), .85), y = t => lerp(y0, y1, t), f = (a, t, k = 0) => [x + sin(a) * (r(t) + k), y(t) + cos(a) * (r(t) + k) * sag]; f.r = r; f.y = y; f.x = x; f.sag = sag; f.body = pathOf(p => { const n = 12; for (let i = 0; i <= n; i++) { const t = i / n; i ? p.lineTo(x - r(t), y(t)) : p.moveTo(x - r(t), y(t)); } p.ellipse(x, y1, r(1), r(1) * sag, 0, PI, 0, true); for (let i = n; i >= 0; i--) p.lineTo(x + r(i / n), y(i / n)); p.ellipse(x, y0, r(0), r(0) * sag, 0, 0, PI, true); p.closePath(); }); return f; };
  const glow = a => 2.75 - sin(a) * 1.35 + cos(a) * .5; // 角度から明るさへ
  // 縦の板で胴を張る
  function staves(c, f, cols, R, S, o = {}) {
    const { n = 9, t0 = 0, t1 = 1, d = 0 } = o, cut = [-PI / 2]; for (let i = 1; i < n; i++) cut.push(-PI / 2 + (i + R.pm(.2)) / n * PI); cut.push(PI / 2);
    fill(c, f.body, at(cols, .3));
    for (let i = 0; i < n; i++) { const a0 = cut[i] + .012, a1 = cut[i + 1] - .012, m = (a0 + a1) / 2; plank(c, (u, v) => f(lerp(a0, a1, v), lerp(t0, t1, u)), cols, R, { v: glow(m) + d + R.pm(.3), n: 7, lod: S.lod, round: .25, knot: .28 }); }
  }
  const band = (c, f, t0, t1, cols, S, o = {}) => { const e = .7; return hoop(c, f.x, f.y(t0), f.y(t1), f.r(t0) + e, f.r(t1) + e, cols, { lod: S.lod, sag: f.sag, line: S.lod ? alpha(S.line('metal'), .85) : 0, lw: .9, rivets: 0, ...o }); };
  A.parts.drum = drum; A.parts.staves = staves; A.parts.band = band;

  const barrelShape = memo(seed => { const R = rng(seed, 211); return { seed, f: drum({ y0: -61, y1: -5.6, r0: 24.2, r1: 23.2, belly: 6.4 }), n: 9 + (seed % 2), hoops: seed % 3 === 1 ? [[.05, .125], [.29, .345], [.66, .715], [.875, .95]] : seed % 3 === 2 ? [[.045, .13], [.25, .33], [.675, .755], [.87, .955]] : [[.05, .12], [.2, .25], [.31, .36], [.65, .7], [.76, .81], [.88, .95]], mark: R.in(-.42, -.12), spin: R.pm(.5), rust: R() < .4, box: { x0: -44, x1: 44, y0: -78, y1: 14 }, anchors: { top: [0, -67], grip: [0, -34] } }; });
  function barrelDraw(c, G, o = {}) {
    const S = skin(o), { lod, fine } = S, w = S('oak'), iron = G.rust && !S.stone && !S.pale ? S('iron').map((h, i) => mix(h, '#a8583a', .16)) : S('iron'), f = G.f, ink = S.line('wood');
    contact(c, S, 58, 0);
    if (S.lw) stroke(c, f.body, ink, S.lw);
    const lid = pathOf(p => p.ellipse(0, f.y(0), f.r(0), f.r(0) * TILT, 0, 0, TAU)); if (S.lw) stroke(c, lid, ink, S.lw);
    staves(c, f, w, rng(G.seed, 212), S, { n: G.n });
    // 右の奥へまわりこむ影と、下の土ぼこり
    clip(c, f.body, () => { c.fillStyle = lin(c, 8, 0, 31, 0, alpha(at(w, 0), 0), alpha(at(w, 0), .42)); c.fillRect(8, -70, 30, 80); c.fillStyle = lin(c, 0, -14, 0, 2, alpha(at(w, 0), 0), alpha(at(w, 0), .5)); c.fillRect(-34, -14, 68, 18); });
    // 焼き印：りんご
    if (lod && !S.burnt && !S.pale) { const [x, y] = f(G.mark, .5); c.save(); c.translate(x, y); c.scale(cos(G.mark), 1); c.scale(1.25, 1.25); c.globalAlpha *= .72; c.strokeStyle = at(w, .3); c.lineWidth = 1.35; c.lineCap = c.lineJoin = 'round'; c.beginPath(); c.moveTo(0, -3.200); c.bezierCurveTo(-6, -5.600, -6.600, 2.600, -2, 5); c.quadraticCurveTo(0, 4.200, 2, 5); c.bezierCurveTo(6.600, 2.600, 6, -5.600, 0, -3.200); c.quadraticCurveTo(-.2, -5.400, .8, -6.800); c.stroke(); c.fillStyle = at(w, .3); c.beginPath(); A.leaf(c, .6, -5.200, -.45, 5, .34); c.fill(); c.restore(); }
    G.hoops.forEach(([a, b], i) => band(c, f, a, b, iron, S, { rivets: 0 })); if (lod) G.hoops.forEach(([a, b], i) => { const t = (a + b) / 2, k = -.62 + ((i * 7 + G.seed) % 5) * .3; [k, k + .13].forEach(q => rivet(c, ...f(q, t, .7), .95, iron)); });
    // 上の面：桶口の厚み、へこんだふた、せん
    { const y = f.y(0), r = f.r(0), R = rng(G.seed, 213); fill(c, lid, lin(c, -r, 0, r, 0, at(w, 4.7), at(w, 4), at(w, 3))); if (lod) for (let i = 0; i < 26; i++) { const a = i / 26 * TAU + G.spin; line(c, [[cos(a) * r * .87, y + sin(a) * r * .87 * TILT], [cos(a) * r, y + sin(a) * r * TILT]], alpha(at(w, 1.2), .7), .6); }
      el(c, 0, y + .5, r * .87, r * .87 * TILT - .2, at(w, .6)); const deep = pathOf(p => p.ellipse(0, y + 1.5, r * .85, r * .85 * TILT - .9, 0, 0, TAU)); clip(c, deep, () => { const n = 5; c.save(); c.translate(0, y + 1.4); c.scale(1, TILT); c.rotate(G.spin); for (let i = 0; i < n; i++) plank(c, quad([[-r, lerp(-r, r, i / n) + .5], [r, lerp(-r, r, i / n) + .5], [r, lerp(-r, r, (i + 1) / n) - .5], [-r, lerp(-r, r, (i + 1) / n) - .5]]), w, R, { v: 3.7 + R.pm(.35), lod: min(lod, 1), edge: 0, round: .1, knot: 0 }); c.restore(); c.fillStyle = lin(c, 0, y - r * TILT, 0, y + 2, alpha(at(w, 0), .6), alpha(at(w, 0), 0)); c.fillRect(-r, y - 8, r * 2, 10); });
      if (lod) { el(c, 7, y + 1.8, 3, 1.4, at(w, .8)); el(c, 7, y + .9, 2.7, 1.2, at(w, 2.6)); el(c, 6.6, y + .5, 1.8, .7, at(w, 4.3)); c.strokeStyle = alpha(at(w, 5), .9); c.lineWidth = .8; c.beginPath(); c.ellipse(0, y, r - .5, (r - .5) * TILT, 0, PI * .12, PI * .95); c.stroke(); } }
    if (S.hurt) { const R = rng(G.seed, 214); crack(c, R, ...f(.42, .16), ...f(.16, .84), 3.4, w); if (!S.stone && !S.ice) { c.fillStyle = alpha('#e8a544', .75); c.beginPath(); c.moveTo(...f(.2, .72)); c.quadraticCurveTo(8, -6, 9, 3); c.lineTo(3, 3.4); c.quadraticCurveTo(4, -8, ...f(.2, .72)); c.fill(); el(c, 8, 4, 15, 2.6, alpha('#d98f36', .55)); } splinters(c, R, 34, w, ink); }
    if (S.ice) { const r = f.r(0), y = f.y(0); frost(c, rng(G.seed, 215), [[-r + 1, y + 3, r - 2, y + 4.500]], [[-f.r(.12), f.y(.13) + 1, f.r(.12), f.y(.13) + 1.5]], .9); }
    if (S.wet && lod) sheen(c, [[-19, -48, 18, 1.2], [-12, -44, 10], [6, -50, 13], [-8, -61, 9, .8, .1]]);
  }
  A.kinds.barrel = { id: 'barrel', name: '樽', crafted: true, size: [64, 70], shape: barrelShape, draw: barrelDraw, box: G => G.box, seeds: [1, 2, 3, 4, 5, 6] };

  // ===== 樽の山 ===== 六つの樽を板で3段に。綱が1本かけてある
  const STACK = [[-52, 0], [0, 0], [52, 0], [-26, -58], [26, -58], [0, -116]];
  const pileShape = memo(seed => { const R = rng(seed, 221); return { seed, list: STACK.map(([x, y], i) => ({ x: x + R.pm(1.2), y, no: seed * 7 + i * 5 + 1, flip: R() < .5 ? -1 : 1, d: i < 3 ? 0 : 1 })), box: { x0: -94, x1: 94, y0: -194, y1: 14 }, anchors: { top: [0, -182], grip: [0, -90] } }; });
  function pileDraw(c, G, o = {}) {
    const S = skin(o), w = S('grey'), rope = S('rope'), ink = S.line('wood'), R = rng(G.seed, 222), one = { ...o, up: true };
    contact(c, S, 176, 0);
    const row = list => list.forEach(b => { c.save(); c.translate(b.x, b.y); c.scale(.93 * b.flip, .93); barrelDraw(c, barrelShape(b.no), one); c.restore(); });
    const deck = (x0, x1, y, ov) => { const q = quad([[x0, y - 3.2], [x1, y - 3.2], [x1, y + 1.6], [x0, y + 1.6]]), top = quad([[x0 + 3, y - 9], [x1 - 3, y - 9], [x1, y - 3.2], [x0, y - 3.2]]); c.fillStyle = alpha('#1a1024', .5); c.fillRect(x0 + 4, y + 1.6, x1 - x0 - 8, 4.5); if (S.lw) { stroke(c, rim(q), ink, S.lw * .8); stroke(c, rim(top), ink, S.lw * .8); } plank(c, top, w, R, { v: 3.9, lod: S.lod }); plank(c, q, w, R, { v: 2.7, lod: S.lod }); };
    row(G.list.slice(0, 3)); deck(-62, 62, -57, 1); row(G.list.slice(3, 5)); deck(-35, 35, -115, 1); row(G.list.slice(5));
    // 綱：上の樽から左右へかけ、右の端は切れて垂れている
    const cord = q => { line(c, q.map(p => [p[0] + 1.2, p[1] + 1.8]), alpha('#1a1024', .4), 4.4, true); if (S.lod) line(c, q, S.line('wood'), 4.6, true); line(c, q, at(rope, 2.6), 3.2, true); line(c, q.map(p => [p[0] - .5, p[1] - .6]), at(rope, 4), 1.2, true); if (S.lod) twist(c, q, at(rope, 1)); };
    cord([[-86, -34], [-70, -52], [-56, -92], [-31, -142], [-24, -158]]); cord([[24, -158], [33, -140], [52, -100], [66, -84], [69, -62], [66, -49]]);
    if (S.lod) { c.strokeStyle = at(rope, 3.6); c.lineWidth = .9; c.lineCap = 'round'; c.beginPath(); for (let i = -2; i < 3; i++) { c.moveTo(66, -50); c.quadraticCurveTo(66 + i, -46, 66 + i * 2.1, -42 - abs(i)); } c.stroke(); }
    hoop(c, 0, -160.5, -157, 25.8, 26.4, rope, { how: 'matte', lod: S.lod, line: S.line('wood'), lw: 1 });
  }
  // 縄のより目
  function twist(c, q, col) { c.strokeStyle = col; c.lineWidth = .7; c.beginPath(); for (let i = 0; i < q.length - 1; i++) { const [x0, y0] = q[i], [x1, y1] = q[i + 1], l = hypot(x1 - x0, y1 - y0), n = max(1, round(l / 3)), nx = -(y1 - y0) / l, ny = (x1 - x0) / l; for (let j = 0; j < n; j++) { const u = (j + .5) / n, x = lerp(x0, x1, u), y = lerp(y0, y1, u); c.moveTo(x + nx * 1.4 - ny * .9, y + ny * 1.4 + nx * .9); c.lineTo(x - nx * 1.4 + ny * .9, y - ny * 1.4 - nx * .9); } } c.stroke(); }
  A.parts.twist = twist;
  A.kinds.barrels = { id: 'barrels', name: '樽の山', crafted: true, size: [170, 176], shape: pileShape, draw: pileDraw, box: G => G.box, seeds: [1, 2, 3] };

  // ===== 七つめの いす =====
  const chairShape = memo(seed => { const R = rng(seed, 231); return { seed, yaw: (seed % 2 ? -1 : 1) * R.in(.3, .38), box: { x0: -42, x1: 42, y0: -116, y1: 14 }, anchors: { top: [0, -106], seat: [0, -48] } }; });
  function chairDraw(c, G, o = {}) {
    const S = skin(o), { lod, fine } = S, w = S('walnut'), v = S('velvet'), g = S('brass'), ink = S.line('wood'), f = camera(G.yaw, 0, -4), R = rng(G.seed, 232), W = 21, D = 18, H = 43;
    if (!S.up) { contact(c, S, 60, -1, 0, 6.5); [[-W, D], [W, D], [-W + 2, -D], [W - 2, -D]].forEach(([x, z]) => { const [a, b] = f(x, 0, z); el(c, a, b + .6, 5.6, 1.7, '#241c3480'); }); }
    const box = (x0, x1, y0, y1, z0, z1, d = 0) => { const B = solid(f, x0, x1, y0, y1, z0, z1), q = [B.top, B.side, B.front], lv = [f.lit(0, 1, 0), f.lit(B.right ? 1 : -1, 0, 0), f.lit(0, 0, 1)]; if (S.lw) q.forEach(p => stroke(c, rim(p), ink, S.lw * .92)); q.forEach((p, i) => { const long = i === 0 ? abs(x1 - x0) > abs(z1 - z0) : i === 1 ? abs(z1 - z0) > abs(y1 - y0) : abs(x1 - x0) > abs(y1 - y0); plank(c, long ? p : cross(p), w, R, { v: lv[i] + d, lod, round: .3, knot: 0 }); }); return B; };
    // 後ろの脚と横木
    box(-W + .5, -W + 4.5, 0, H, -D - 2, -D + 2, -.7); box(W - 4.5, W - .5, 0, H, -D - 2, -D + 2, -.7); box(-W + 3, W - 3, 13, 16.500, -D - 1, -D + 1, -.8);
    [-1, 1].forEach(s => box(s * W - 1.500, s * W + 1.500, 11, 14, -D, D, -.5));
    // 背もたれ。少し後ろへ倒れた面に描く
    const tilt = .13, z = y => -D - (y - H) * tilt; c.save(); { const [x0, y0] = f(0, H, z(H)), [x1, y1] = f(0, H + 60, z(H + 60)); c.transform(f.k, -f.s * TILT, (x1 - x0) / 60, (y1 - y0) / 60, x0, y0); backrest(c, S, R, w, v, g, ink); } c.restore();
    // 前の横木、前脚（ろくろ仕上げ）
    box(-W + 2, W - 2, 17, 21, D - 1.500, D + 1.500, -.2);
    [-1, 1].forEach(s => leg(c, S, w, g, ...f(s * (W - .5), 0, D), H));
    // 座枠と座ぶとん
    const seat = box(-W - 3, W + 3, H - 7, H, -D - 1.500, D + 3); if (lod) { const q = seat.front; line(c, [q(.1, .72), q(.9, .72)], alpha(at(w, .8), .8), .8); line(c, [q(.1, .86), q(.9, .86)], alpha(at(w, 4.4), .7), .6); }
    cushion(c, S, f, v, g, W, D, H, R);
    if (S.hurt) { crack(c, rng(G.seed, 233), ...seat.front(.7, 0), ...seat.front(.55, 1), 2.4, w); const [a, b] = f(W, 30, D); crack(c, rng(G.seed, 234), a - 4, b, a + 4, b + 9, 2.2, w); }
    if (S.ice) { const q = seat.front, a = q(0, 1), b = q(1, 1), t0 = f(-W, H + 57, z(H + 57)), t1 = f(W, H + 57, z(H + 57)); frost(c, rng(G.seed, 235), [[t0[0] + 3, t0[1] - 3, t1[0] - 3, t1[1] - 3]], [[a[0], a[1], b[0], b[1]]], .8); }
    if (S.wet && lod) sheen(c, [[...f(-W, 92, z(92)), 20], [...f(W - 3, 90, z(90)), 12], [...f(-10, H + 6, D), 9, .8, .1]]);
  }
  // 座標は面の上。y が上、x は中央が0
  function backrest(c, S, R, w, v, g, ink) {
    const { lod, fine } = S, H = 57, W = 20, frame = pathOf(p => { p.moveTo(-W, 0); p.lineTo(-W - 1, H - 13); p.bezierCurveTo(-W - 1, H - 4, -13, H - 5, -9, H - 1.500); p.bezierCurveTo(-5, H + 2.500, 5, H + 2.500, 9, H - 1.500); p.bezierCurveTo(13, H - 5, W + 1, H - 4, W + 1, H - 13); p.lineTo(W, 0); p.closePath(); }), pad = pathOf(p => { p.moveTo(-14, 7); p.lineTo(-14.500, H - 17); p.bezierCurveTo(-14, H - 10, -9, H - 11, -6, H - 8); p.bezierCurveTo(-3, H - 5.500, 3, H - 5.500, 6, H - 8); p.bezierCurveTo(9, H - 11, 14, H - 10, 14.500, H - 17); p.lineTo(14, 7); p.closePath(); });
    // 柱の頭の飾り玉
    [-1, 1].forEach(s => { const x = s * (W - 2.200), y = H - 4; if (S.lw) { el(c, x, y + 3.500, 3.700, 3.900, ink); } el(c, x, y + 3.500, 2.700, 2.900, at(g, s < 0 ? 3.600 : 2.900)); el(c, x - .8, y + 4.300, 1, 1, at(g, 5)); });
    if (S.lw) stroke(c, frame, ink, S.lw); fill(c, frame, lin(c, -W, H, W, 0, at(w, 4), at(w, 3), at(w, 1.900)));
    clip(c, frame, () => { if (!lod) return; const up = quad([[-W - 1, H], [-W - 1, 0], [-14, 0], [-14, H]]), dn = quad([[14, H], [14, 0], [W + 1, 0], [W + 1, H]]); plank(c, up, w, R, { v: 3.500, lod, knot: 0, edge: 0 }); plank(c, dn, w, R, { v: 2.300, lod, knot: 0, edge: 0 }); plank(c, quad([[-W, H + 3], [W, H + 3], [W, H - 12], [-W, H - 12]]), w, R, { v: 3.900, lod, knot: 0, edge: 0 }); plank(c, quad([[-W, 8], [W, 8], [W, 0], [-W, 0]]), w, R, { v: 2.200, lod, knot: 0, edge: 0 }); });
    if (lod) { c.save(); clip(c, frame, () => { c.save(); c.translate(1, -1); stroke(c, frame, alpha(at(w, 5), .75), 1.500); c.restore(); }); c.restore(); }
    // 張り地。中央がふくらむ
    c.save(); c.translate(.5, -.8); stroke(c, pad, alpha(at(w, 0), .8), 3); c.restore(); stroke(c, pad, at(g, 2.400), 2.200); if (lod) { c.save(); c.translate(-.3, .4); stroke(c, pad, at(g, 4.200), .8); c.restore(); }
    c.fillStyle = (() => { const q = c.createRadialGradient(-5, H * .66, 2, 0, H * .5, 32); q.addColorStop(0, at(v, 3.300)); q.addColorStop(.5, at(v, 2.200)); q.addColorStop(1, at(v, .8)); return q; })(); c.fill(pad);
    if (fine) clip(c, pad, () => { c.strokeStyle = alpha(at(v, 0), .3); c.lineWidth = .5; c.beginPath(); for (let i = -6; i < 12; i++) { c.moveTo(-16, i * 6); c.lineTo(16, i * 6 + 20); c.moveTo(16, i * 6); c.lineTo(-16, i * 6 + 20); } c.stroke(); });
    if (lod) for (let i = 0; i < 7; i++) { const a = (i - 3) * .3; rivet(c, sin(a) * 15.500, H - 13 + cos(a) * 10 - abs(i - 3) * .6, .95, g); } // 上の横木に七つの鋲
    c.save(); c.scale(1, -1); M.crest(c, S, 0, -H * .47, .98); c.restore();
  }
  function leg(c, S, w, g, x, y, H) {
    const p = [[-H + 6, 3.700], [-H + 11, 3.700], [-H + 12.500, 2.300], [-H + 14.500, 3.300], [-H + 17, 2.200], [-H + 24, 3.400], [-9, 2.200], [-7.200, 3.200], [-5.500, 2.300], [-1.500, 3.300], [-.4, 2.900]].map(([a, r]) => [y + a, r]), body = lathe(p, x, .3);
    if (S.lw) stroke(c, body, S.line('wood'), S.lw); c.fillStyle = barrelLight(c, x - 3.700, x + 3.700, w, 'gloss'); c.fill(body);
    if (S.lod) { [-H + 13.200, -8, -5.800].forEach(k => line(c, [[x - 2.400, y + k], [x, y + k + .8], [x + 2.400, y + k]], alpha(at(w, .3), .8), .7, true)); }
  }
  function cushion(c, S, f, v, g, W, D, H, R) {
    const P = [[-W - .5, -D + 1], [W + .5, -D + 1], [W + 1.500, D + 1], [-W - 1.500, D + 1]].map(([x, z]) => f(x, H, z)), [a, b, d, e] = P, puff = pathOf(p => { p.moveTo(e[0], e[1]); p.bezierCurveTo(e[0] - 2.500, e[1] - 5, a[0] - 2, a[1] - 2, a[0] + 1, a[1] - 4); p.quadraticCurveTo((a[0] + b[0]) / 2, (a[1] + b[1]) / 2 - 7.500, b[0] - 1, b[1] - 4); p.bezierCurveTo(b[0] + 2, b[1] - 2, d[0] + 2.500, d[1] - 5, d[0], d[1]); p.quadraticCurveTo((d[0] + e[0]) / 2, (d[1] + e[1]) / 2 + 2, e[0], e[1]); p.closePath(); });
    if (S.lw) stroke(c, puff, S.line('wood'), S.lw * .9); c.fillStyle = lin(c, 0, a[1] - 7, 0, max(d[1], e[1]) + 2, at(v, 3.700), at(v, 2.700), at(v, 1)); c.fill(puff);
    clip(c, puff, () => { const m = [(a[0] + d[0]) / 2 - 7, (a[1] + d[1]) / 2 - 5], q = c.createRadialGradient(m[0], m[1], 1, m[0], m[1], 22); q.addColorStop(0, alpha(at(v, 4.600), .7)); q.addColorStop(1, alpha(at(v, 4.600), 0)); c.save(); c.fillStyle = q; c.fillRect(-60, -100, 120, 100); c.restore(); });
    if (S.lod) { line(c, [[e[0], e[1] - 1.300], [(d[0] + e[0]) / 2, (d[1] + e[1]) / 2 + .6], [d[0], d[1] - 1.300]], at(g, 2), 1.600, true); line(c, [[e[0], e[1] - 1.700], [(d[0] + e[0]) / 2, (d[1] + e[1]) / 2 + .2], [d[0], d[1] - 1.700]], at(g, 4), .7, true); line(c, [[a[0] + 6, a[1] - 5.500], [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2 - 6.500]], alpha(at(v, 5), .6), .8, true); }
  }
  A.kinds.chair = { id: 'chair', name: '七つめの いす', crafted: true, size: [60, 106], shape: chairShape, draw: chairDraw, box: G => G.box, seeds: [1, 2] };
})(ObjectArt);
