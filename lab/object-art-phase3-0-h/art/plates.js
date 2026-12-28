/* 古い表札（Phase 3.0-H）。消えた村の表札が、まとめて束ねてある。
   ・大きさ・木の色・角の形が違う五枚。別々の家から集めた物だと分かる
   ・字は、読める形では描かない。けずれた線の跡だけを残す（本編に村人の名は出てこない）
   ・麻ひもで十文字にしばり、押し花が一輪はさんである。だれかが大切にしまった束 */
(A => {
  'use strict';
  const { rng, alpha, pathOf, fill, stroke, clip, memo } = A, M = A.matter, E = A.soft, B = A.brush, { at, line, lin, el, shape, quad, plank, TILT } = M, { sin, cos } = Math;
  // [横, 縦, 半幅, 厚み, 傾き, 材, 明るさ, 角の形]。下から順に積む
  const LIST = [[1, -1, 30, 6.5, .01, 'grey', 2.5, 0], [-2, -7.6, 28, 6, -.035, 'oak', 2.6, 1], [2, -13.8, 29.5, 6.2, .045, 'pine', 2.5, 0], [-1, -20, 26, 6, -.03, 'grey', 3, 2], [1, -26, 28, 5.4, .06, 'oak', 3.2, 1]];
  const shapeOf = memo(() => ({ seed: 1, box: { x0: -42, x1: 42, y0: -53, y1: 15 } }));
  const DEEP = 10; // 板の奥行き（画面の縦）
  function slab(c, S, i) {
    const [x, y, w, h, r, mat, v, cut] = LIST[i], R = rng(i + 2, 921), g = S(mat), ink = S.line('wood'), top = i === LIST.length - 1; c.save(); c.translate(x, y); c.rotate(r); const front = quad([[-w, -h], [w, -h], [w, 0], [-w, 0]]), lid = quad([[-w + 3, -h - DEEP], [w - 1, -h - DEEP], [w, -h], [-w, -h]]), out = pathOf(p => { A.poly(p, [[-w + 3, -h - DEEP], [w - 1, -h - DEEP], [w, -h], [w, 0], [-w, 0], [-w, -h]]); });
    if (!top) { c.save(); c.translate(1, -2); fill(c, out, alpha('#1f1228', .001)); c.restore(); } if (S.lw) stroke(c, out, ink, S.lw); plank(c, lid, g, R, { v: v + .7, lod: S.lod, knot: .5 }); plank(c, front, g, R, { v: v - .4, lod: S.lod, knot: 0 });
    // 前の面に見える、けずれた字の跡
    if (S.lod) { const n = 3 + i % 2; for (let k = 0; k < n; k++) { const a = -w * .5 + k * w * .34 + R.pm(2), b = -h * .5; line(c, [[a - 3, b - 1.2], [a + 2.6, b - 1.6]], alpha(at(g, .4), .72), .8); if (k % 2) line(c, [[a, b - 2], [a - .6, b + 1.8]], alpha(at(g, .4), .6), .8); line(c, [[a - 2, b + 1.2], [a + 3, b + .8]], alpha(at(g, .4), .4), .7); } }
    if (cut === 1) [-1, 1].forEach(s => { el(c, s * (w - 3.4), -h * .5, 1.1, 1.1, at(g, .2)); if (S.lod) el(c, s * (w - 3.2), -h * .5 + .7, 1, .5, at(g, 4)); }); // 釘の抜けた穴
    if (top) face(c, S, w, h, g); c.restore();
  }
  // いちばん上の板。字のあった所が、うすくけずれている
  function face(c, S, w, h, g) { const y = -h - DEEP * .5; el(c, 0, y, w * .62, 3.3, alpha(at(g, 4.8), .5)); if (!S.lod) return; const p = alpha(at(g, .5), S.plain ? .4 : .62); [[-13, 1], [-3, .8], [7, .55]].forEach(([x, a]) => { c.save(); c.globalAlpha *= a; line(c, [[x - 4, y - 2.2], [x + 3.6, y - 2.6]], p, 1.1); line(c, [[x, y - 3.4], [x - .7, y + 2.6]], p, 1.1); line(c, [[x - 3.6, y + 2.4], [x + 3.8, y + 1.8]], p, 1); c.restore(); }); [[-16, y + .6], [2, y - .4], [11, y + 1]].forEach(([x, q]) => line(c, [[x, q], [x + 7, q - 1]], alpha(at(g, 5), .8), .8)); }
  function draw(c, G, o = {}) {
    const S = E.skin(o), rope = S('rope'), ink = S.line('wood'); E.ground(c, S, 66, 0, 1, 5); LIST.forEach((_, i) => slab(c, S, i));
    // ひも。横へまわる一本と、縦の二本。上で蝶むすび
    const cord = (q, w = 2.1) => { line(c, q.map(([x, y]) => [x + .8, y + 1.2]), alpha('#1f1228', .4), w + 1.2, true); E.cord(c, q, w, rope, S, { lw: 1.5, v: 3.7 }); };
    [[-15, .6], [16, -.4]].forEach(([x, d]) => cord([[x + d + 2, -41], [x + 1, -32], [x, -22], [x + d, -11], [x + .6, .4]])); cord([[-26, -36.5], [-10, -36], [8, -37], [28.6, -37]], 1.9); 
    [[-1, -.62], [1, .6]].forEach(([s, a]) => { const q = [[.4, -37], [s * 5.4, -44.6], [s * 12, -44], [s * 10.6, -38.6], [.4, -37]]; void a; cord(q, 1.7); }); cord([[-.4, -36.6], [-5, -31], [-4.4, -25.4]], 1.6); cord([[1, -36.6], [7, -32.4], [6.4, -27]], 1.6); el(c, .4, -37, 2.5, 2.2, at(rope, 3.8), ink, 1.1);
    // はさんだ押し花
    if (!S.burnt) { const st = [[17, -37.4], [23.6, -43], [29, -44.6]]; line(c, st, S.line('leaf'), 2.6, true); line(c, st, at(S('olive'), 3), 1.3, true); B.leafy(c, S, 22.6, -41.6, .3, 8, .24, 1.6, S('olive'), 3, { ink: .5 }); A.flower(c, 30, -45.4, 4.2, S.stone || S.pale ? 'stone' : 'sky', .3, .82, S.lod, S.line('leaf')); }
    if (S.wet && S.lod) { M.sheen(c, [[-24, -38, 13, 1, .03], [4, -35, 12, .9, .03], [-22, -10, 9, .9, .02]]); [[-20, 1, 1.2], [25, -1, 1.3]].forEach(q => B.bead(c, ...q)); } E.eyes(c, S, 0, -17, { gap: 9, k: .9 }); void sin; void cos; void TILT; void lin; void clip; void shape;
  }
  A.kinds.nameplate = { id: 'nameplate', name: '古い表札', crafted: true, unique: true, size: [64, 40], shape: shapeOf, draw, anchors: () => ({ knot: [0, -37], hold: [0, -44], center: [0, -20] }), box: G => G.box, seeds: [1], states: { normal: '束ねてある' } };
})(ObjectArt);
