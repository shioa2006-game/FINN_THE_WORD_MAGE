/* 宝箱（Phase 3.0-H）。いばらの奥に、ずっと置かれていた箱。かぎは かかっていない。
   ・箱もふたも同じ立体の式（camera）で投影するので、開いたふたの厚みと向きが胴とずれない
   ・掛け金は外れて垂れている。「開けられる」と形で分かる
   ・state に open … ふたが開いた姿。中身は開けたときに受け取るので、張り布だけが見える。光の演出は共通の担当 */
(A => {
  'use strict';
  const { rng, lerp, alpha, pathOf, fill, stroke, clip, TAU, memo } = A, M = A.matter, E = A.soft, B = A.brush, { at, line, lin, el, shape, quad, part, plank, plate, rivet } = M, { sin, cos, PI } = Math;
  const X = 34.5, D = 16, HB = 30, RISE = 17, HINGE = 1.86, f = M.camera(-.3, -2, 0);
  // ふたの断面。a は手前の縁(0)から奥の縁(PI)まで。open はちょうつがいを軸に起こした角度
  const arch = (a, r, open) => { const z = D * cos(a) * r, y = HB + 1.5 + RISE * sin(a) * r; if (!open) return [y, z]; const dz = z + D, dy = y - HB - 1.5; return [HB + 1.5 + dz * sin(open) + dy * cos(open), -D + dz * cos(open) - dy * sin(open)]; };
  const strip = (a0, a1, x0, x1, r = 1, open = 0) => (u, v) => { const [y, z] = arch(lerp(a1, a0, v), r, open); return f(lerp(x0, x1, u), y, z); };
  const shapeOf = memo(() => ({ seed: 1, box: { x0: -54, x1: 52, y0: -86, y1: 17 } }));

  function body(c, S, G, open) {
    const o = S('oak'), R = rng(3, 901), ink = S.line('wood'), box = M.solid(f, -X, X, 0, HB, -D, D), out = pathOf(p => { [box.front, box.side, box.top].forEach(q => p.addPath(M.rim(q))); }); if (S.lw) stroke(c, out, ink, S.lw);
    [0, 1, 2].forEach(i => { const v = [0, .35, .68, 1]; plank(c, part(box.side, 0, 1, v[i], v[i + 1]), o, R, { v: 1.55 - i * .12, lod: S.lod }); plank(c, part(box.front, 0, 1, v[i], v[i + 1]), o, R, { v: 3 - i * .16, lod: S.lod, knot: .5 }); });
    // 中：張り布と、ふたの縁の内がわ
    if (open) { const inn = quad([f(-X + 3, HB, -D + 2.5), f(X - 3, HB, -D + 2.5), f(X - 3, HB, D - 2.5), f(-X + 3, HB, D - 2.5)]), v = S('velvet'); fill(c, M.rim(box.top), at(o, 4)); const p = M.rim(inn); clip(c, p, () => { const a = inn(0, 0), b = inn(0, 1); c.fillStyle = lin(c, 0, a[1], 0, b[1], at(v, 1.9), at(v, .9), at(v, .1)); c.fillRect(-60, -60, 120, 70); if (S.lod) { fill(c, shape([inn(.86, 0), inn(1, 0), inn(1, 1), inn(.93, 1)]), at(v, 2.4)); for (let i = 1; i < 6; i++) { const q = inn(i / 6, 0); line(c, [q, [q[0] + 1, q[1] + 6]], alpha(at(v, .2), .8), .9); el(c, q[0], q[1] + 3, .9, .9, at(v, 3.6)); } } }); stroke(c, p, alpha(ink, .8), 1); }
    if (S.hurt) smash(c, S, open); iron(c, S, box);
  }
  // こわれた前板。帯の間の一枚が折れて抜け、暗い中と張り布が見える。鍵は上の板に残る
  function smash(c, S, open) {
    const o = S('oak'), v = S('velvet'), ink = S.line('wood'), core = S.stone ? A.broken.CORE.rock : S.burnt ? ['#1a1218', '#3a2a30', '#6a4a44', '#a87a5c', '#d8a878'] : A.broken.CORE.wood, q = [[-12, 19.6], [12.4, 19.6], [10, 17.4], [14.6, 15.6], [11, 13.4], [15, 10.6], [15.2, 9.8], [9, 7.6], [13.4, 5.6], [8, 3.4], [11, .8], [3.4, .8], [5.2, 4], [1.6, 6.2], [4, 9.8], [-13.6, 9.8], [-9.4, 12.2], [-14.8, 14], [-10, 16.6]].map(([x, y]) => f(x, y, D)), p = shape(q); fill(c, p, S.stone ? '#3d3850' : '#1f1220'); clip(c, p, () => { fill(c, shape([f(-18, 0, D), f(18, 0, D), f(18, 9, D - 6), f(-18, 9, D - 6)]), at(v, 1.1)); if (S.lod) line(c, [f(-18, 9, D - 6), f(18, 9, D - 6)], at(v, 2.3), .9); }); line(c, [...q, q[0]], ink, 2.8); line(c, [...q, q[0]], at(core, 3.2), 1.5); if (S.lod) line(c, q.map(([x, y]) => [x - .4, y - .5]), at(core, 4), .6);
    if (S.up) return; [[[-25, 11, -13], [-9, 8.6, 0]], [[13, 10.4, 0], [30, 7.6, 0]]].forEach(([a, b], i) => { const w = 3.2, r = [[a[0], a[1] - w], [b[0] - 3, b[1] - w], [b[0], b[1] - 1.6], [b[0] - 2, b[1]], [b[0] + 1, b[1] + w * .5], [a[0] + 2, a[1] + w * .6], [a[0] - 1.6, a[1] - .6]], k = shape(r); el(c, (a[0] + b[0]) / 2 + 1, a[1] + 1.6, 10, 1.8, '#1f122844'); if (S.lw) stroke(c, k, ink, S.lw * .8); fill(c, k, at(o, 3.2 - i * .4)); line(c, [r[1], r[2], r[3], r[4]], at(core, 3.6), 1.2); if (S.lod) line(c, [[a[0] + 2, a[1] - 1.6], [b[0] - 5, b[1] - 1.8]], alpha(at(o, 1.4), .7), .7); }); void open;
  }
  // 鉄の帯と角金。胴の帯はふたの帯と同じ横の位置に来る
  function iron(c, S, box) {
    const g = S('iron'), rv = [[.5, .14], [.5, .86]], at0 = (x0, x1) => part(box.front, (x0 + X) / (2 * X), (x1 + X) / (2 * X), 0, 1), ink = alpha(S.line('metal'), .9); [[-22.5, -16.5], [16.5, 22.5]].forEach(([a, b]) => plate(c, at0(a, b), g, { v: 2.5, lod: S.lod, rivets: rv, ink })); plate(c, part(box.front, 0, .072, 0, 1), g, { v: 2.8, lod: S.lod, ink }); plate(c, part(box.front, .928, 1, 0, 1), g, { v: 2.1, lod: S.lod, ink }); plate(c, part(box.side, 0, .16, 0, 1), g, { v: 1.5, lod: S.lod, ink }); plate(c, part(box.side, .84, 1, 0, 1), g, { v: 1.2, lod: S.lod, ink });
    if (S.lod) [[.036, .2], [.036, .8], [.964, .2], [.964, .8]].forEach(q => rivet(c, ...box.front(...q), .95, g));
    // 横の取っ手
    const q = [[.3, .36], [.34, .62], [.66, .62], [.7, .36]].map(k => box.side(...k)); if (S.lw) line(c, q, S.line('metal'), 3.6, true); line(c, q, at(g, 2.3), 1.8, true); if (S.lod) line(c, q.map(([x, y]) => [x - .4, y - .5]), at(g, 4), .6, true);
  }
  // 錠前。開いているときも胴に残る
  function lock(c, S, open) {
    const g = S('brass'), mi = S.line('metal'), [x, y] = f(0, HB - 9, D), p = pathOf(k => { k.moveTo(x - 8, y - 7.5); k.lineTo(x + 8, y - 5.5); k.lineTo(x + 8, y + 3); k.quadraticCurveTo(x + 7, y + 10, x, y + 12.5); k.quadraticCurveTo(x - 7, y + 8, x - 8, y + 1.5); k.closePath(); }); B.drop(c, p, 1, 1.6, .5); B.form(c, S, p, lin(c, x - 8, y - 8, x + 8, y + 10, at(g, 4.9), at(g, 3.3), at(g, 1.9)), 'metal', .8); if (S.lod) { c.save(); c.translate(x, y + 1.5); c.scale(.78, .78); c.translate(-x, -y - 1.5); stroke(c, p, alpha(at(g, 1.5), .8), .8); c.restore(); }
    el(c, x, y, 2.1, 2.1, S.stone ? at(g, .4) : '#2a1420'); fill(c, shape([[x - 1, y + .5], [x + 1, y + .7], [x + 1.6, y + 6], [x - 1.6, y + 5.6]]), S.stone ? at(g, .4) : '#2a1420');
    if (!open) { const a = f(0, HB + 3, D), h = [[a[0] - 3.6, a[1] - 4], [a[0] + 3.6, a[1] - 3], [a[0] + 9.6, a[1] + 8.6], [a[0] + 5.4, a[1] + 11.8], [a[0] - .6, a[1] + 4]], q = shape(h); B.drop(c, q, 1.4, 2, .5); B.form(c, S, q, lin(c, a[0] - 4, a[1] - 4, a[0] + 9, a[1] + 11, at(g, 4.6), at(g, 2.9), at(g, 2)), 'metal', .75); el(c, a[0] + 5.6, a[1] + 7.6, 1.5, 1.5, alpha(at(g, .3), .9)); if (S.lod) el(c, a[0], a[1], 1, 1, at(g, 5)); } void mi; // 外れて斜めに垂れた掛け金
  }
  function lid(c, S) {
    const o = S('oak'), R = rng(5, 902), g = S('iron'), n = 5, end = PI * .57, ink = S.line('wood'), cap = shape([...Array.from({ length: 13 }, (_, i) => { const [y, z] = arch(PI * i / 12, 1); return f(X + 1, y, z); })]), all = pathOf(p => { p.addPath(cap); p.addPath(M.rim((u, v) => strip(0, end, -X - 1, X + 1)(v, u), 10)); }); const face = strip(0, end, -X - 1, X + 1), hull = pathOf(p => { const q = []; for (let i = 0; i <= 10; i++) q.push(face(0, 1 - i / 10)); for (let i = 0; i <= 10; i++) q.push(face(1, i / 10)); A.poly(p, q); }); if (S.lw) { stroke(c, cap, ink, S.lw); stroke(c, hull, ink, S.lw); } void all;
    fill(c, cap, at(o, 1.6)); if (S.lod) clip(c, cap, () => { for (let i = 1; i < 4; i++) { const a = f(X + 1, HB + 1.5 + i * 4.6, D), b = f(X + 1, HB + 1.5 + i * 4.6, -D); line(c, [a, b], alpha(at(o, .5), .8), .8); } });
    for (let i = n - 1; i >= 0; i--) { const a = end * i / n, b = end * (i + 1) / n, m = (a + b) / 2; plank(c, strip(a, b, -X - 1, X + 1), o, R, { v: Math.min(4.1, f.lit(0, sin(m), cos(m)) + .35), lod: S.lod, knot: .3, round: .25 }); }
    const band = (x0, x1, dv = 0) => { for (let i = n - 1; i >= 0; i--) { const a = end * i / n, b = end * (i + 1) / n, m = (a + b) / 2, q = strip(a, b, x0, x1, 1.02); fill(c, M.rim(q), at(g, f.lit(0, sin(m), cos(m)) * .72 + .7 + dv)); } const l = x => Array.from({ length: 9 }, (_, i) => strip(0, end, x, x, 1.02)(0, i / 8)); if (S.lw) { line(c, l(x0), alpha(S.line('metal'), .8), .9); line(c, l(x1), alpha(S.line('metal'), .8), .9); } if (S.lod) { line(c, l(x0 + 1), alpha(at(g, 4.6), .7), .6); [.12, .5, .88].forEach(v => rivet(c, ...strip(0, end, (x0 + x1) / 2, (x0 + x1) / 2, 1.02)(0, v), 1, g)); } };
    band(-22.5, -16.5); band(16.5, 22.5); band(-X - 1.4, -X + 4); band(X - 4, X + 1.4, -.4);
    // ふたの下の縁
    const e = quad([f(-X - 1.4, HB + 3.4, D + .6), f(X + 1.4, HB + 3.4, D + .6), f(X + 1.4, HB + .4, D + .6), f(-X - 1.4, HB + .4, D + .6)]); plate(c, e, g, { v: 2.3, lod: S.lod, ink: alpha(S.line('metal'), .9) });
  }
  function lidOpen(c, S) {
    const o = S('oak'), g = S('iron'), v = S('velvet'), ink = S.line('wood'), w = HINGE, cap = shape(Array.from({ length: 13 }, (_, i) => { const [y, z] = arch(PI * i / 12, 1, w); return f(X + 1, y, z); })), a = arch(PI, 1, w), b = arch(0, 1, w), face = quad([f(-X - 1, ...b), f(X + 1, ...b), f(X + 1, ...a), f(-X - 1, ...a)]), rim = M.rim(face); if (S.lw) { stroke(c, cap, ink, S.lw); stroke(c, rim, ink, S.lw); } fill(c, cap, at(o, 1.4)); fill(c, rim, lin(c, 0, face(0, 0)[1], 0, face(0, 1)[1], at(o, 4.2), at(o, 3)));
    // へこんだ内がわ。上の縁の影が落ちる
    const p = pathOf(k => { const q = [face(.055, .09), face(.945, .09), face(.945, .97), face(.055, .97)]; A.poly(k, q); }); fill(c, p, at(v, 1.7)); clip(c, p, () => { const y0 = face(.5, .05)[1], y1 = face(.5, 1)[1]; c.fillStyle = lin(c, 0, y0, 0, y1, at(v, .4), at(v, 1.5), at(v, 2.5), at(v, 1.6)); c.fillRect(-60, y0 - 8, 120, y1 - y0 + 16); if (S.lod) { for (let i = 0; i < 6; i++) for (let j = 0; j < 3; j++) { const q = face(.12 + i * .155 + (j % 2 ? .077 : 0), .28 + j * .24); if (q[0] > face(.94, .5)[0]) continue; el(c, q[0], q[1], 1, 1, at(v, 3.9)); line(c, [q, [q[0] + 4.6, q[1] + 6]], alpha(at(v, .3), .55), .8); line(c, [q, [q[0] - 4.6, q[1] + 6]], alpha(at(v, .3), .55), .8); } } }); stroke(c, p, alpha(ink, .7), 1);
    [[.2, .27], [.75, .82]].forEach(([u0, u1]) => plate(c, part(face, u0, u1, 0, .1), g, { v: 2.8, lod: S.lod, ink: alpha(S.line('metal'), .8) }));
  }
  // しめった森の地面に長く置かれた跡：左下の苔と、ふたに落ちた葉
  function aged(c, S, open) { if (S.burnt || S.stone || S.pale || !S.lod) return; const m = S('moss'), R = rng(9, 903); for (let i = 0; i < (S.fine ? 26 : 10); i++) { const u = R() * R() * 34, x = f(-X, 0, D)[0] + u, y = f(-X, 0, D)[1] - 1 - R() * R() * (9 - u * .2); el(c, x, y, R.in(1, 2.3), R.in(.8, 1.5), at(m, R.in(1.2, 3.9))); } if (!open) { const [y, z] = arch(PI * .34, 1.03), q = f(-9, y, z); B.leafy(c, S, q[0], q[1], -.25, 11, .26, 2.5, S('leaf'), 3, { ink: .6 }); } }
  function draw(c, G, o = {}) {
    const S = E.skin(o), open = S.has('open'); E.ground(c, S, 90, 1, 2, 9); if (open) lidOpen(c, S); body(c, S, G, open); if (!open) lid(c, S); lock(c, S, open); aged(c, S, open);
    if (S.wet && S.lod) M.sheen(c, open ? [[-30, -24, 12, 1.2, 1.5], [12, -20, 9, 1, 1.5]] : [[-26, -44, 18, 1.5, .08], [2, -46, 14, 1.3, .1], [-30, -22, 10, 1.1, 1.5], [12, -18, 9, 1, 1.5]]); E.eyes(c, S, -2, open ? -46 : -40, { gap: 10, k: open ? 1 : .8 });
  }
  const anchors = (G, o = {}) => ({ lid: /open/.test(o.state || '') ? f(0, ...arch(0, 1, HINGE)) : f(0, HB + 3, D), lock: f(0, HB - 9, D), inside: f(0, HB, 0), handle: f(X, 17, 0), top: f(0, HB + RISE, 0) });
  A.kinds.box = { id: 'box', name: '宝箱', crafted: true, unique: true, size: [80, 62], shape: shapeOf, draw, anchors, box: G => G.box, seeds: [1], states: { normal: '閉じている', open: '開いている' } }; void TAU;
})(ObjectArt);
