/* 壁の松明（Phase 3.0-H）。ほこりをかぶった、眠る書庫の松明。
   (0,0) は柄の下端。壁への取り付け点は [0,-22]（鉄の受け金の中心）。壁の影は素材が受け金のまわりだけに落とす
   ・消えている … 先は炭と灰。くもの巣とほこり
   ・lit … 炎（毎フレーム）と、火に照らされた籠。火の強さは本編の fire 1〜3
   番号で、柄の傾き・巻き布・くもの巣の側・炎のゆれ方が変わる。四つ並ぶので四つ用意する */
(A => {
  'use strict';
  const { rng, lerp, alpha, pathOf, fill, stroke, clip, memo, TAU } = A, M = A.matter, E = A.soft, B = A.brush, { at, line, lin, el, shape, quad, plank, rivet, plate, hoop, TILT } = M, { sin, cos, PI, max, pow } = Math;
  const TOP = -55, shapeOf = memo(seed => { const R = rng(seed, 951); return { seed, lean: [0, .035, -.03, .02][(seed - 1) % 4], web: seed % 2 ? 1 : -1, wrap: R.in(0, 3), phase: R() * TAU, rate: R.in(.9, 1.12), box: { x0: -30, x1: 41, y0: -84, y1: 9 } }; });
  const power = S => S.has('blaze') ? 3 : S.has('big') ? 2 : S.lit ? 1 : 0;
  function bracket(c, S) { // 壁にとめた鉄の板と、柄を受ける輪
    const g = S('iron'), ink = S.line('metal'), p = pathOf(k => { k.moveTo(-9, -38); k.quadraticCurveTo(0, -46, 9, -38); k.lineTo(9, -9); k.quadraticCurveTo(0, -1, -9, -9); k.closePath(); }); if (S.role !== 'none' && !S.up) B.drop(c, p, 2.5, 3, .4); B.form(c, S, p, lin(c, -9, -42, 9, -4, at(g, 3.2), at(g, 2.1), at(g, 1.2)), 'metal'); if (S.lod) { c.save(); c.translate(0, -23.5); c.scale(.76, .84); c.translate(0, 23.5); stroke(c, p, alpha(at(g, .6), .8), .9); c.restore(); [[-5.8, -36], [5.8, -36], [-5.8, -11], [5.8, -11]].forEach(q => rivet(c, ...q, 1.5, g)); } void ink; void plate; }
  function shaft(c, S, G) {
    const w = S('walnut'), g = S('iron'), R = rng(G.seed, 952), q = quad([[-5.6, -40], [-3.4, -1], [3.4, -1], [5.6, -40]].map(([x, y]) => [x, y])), f = (u, v) => { const x = lerp(-5.6, -3.4, u), X = lerp(5.6, 3.4, u); return [lerp(x, X, v), lerp(-41, -.5, u)]; }; void q; if (S.lw) stroke(c, M.rim(f), S.line('wood'), S.lw); plank(c, f, w, R, { v: 2.9, lod: S.lod, knot: .8, round: .9 }); el(c, 0, -.6, 3.4, 1.4, at(w, 1.2), S.lw ? S.line('wood') : null, S.lw * .7);
    const h = (y0, y1, r) => hoop(c, 0, y0, y1, r, r, g, { lod: S.lod, line: S.lw ? S.line('metal') : null, lw: S.lw * .8, rivets: 0 }); h(-30, -25.6, 7.6); h(-16, -12.4, 6.8); if (S.lod) { rivet(c, 0, -26, 1.2, g); rivet(c, 0, -12.6, 1.1, g); }
    // 握りに巻いた革ひも
    if (S.lod) for (let i = 0; i < 3; i++) { const y = -9.6 + i * 2.6; line(c, [[-4.2, y + .8], [4, y - .8]], S.line('wood'), 2.1); line(c, [[-4, y + .7], [3.8, y - .8]], at(S('strap'), 3), 1.2); }
  }
  function head(c, S, G, lit) {
    const g = S('iron'), cl = S('burlap'), ink = S.line('metal'), tar = S.stone || S.pale ? at(cl, 1) : '#241a22';
    // 油をしみこませた布の束。先は炭
    const p = B.soft([[-9.5, -40], [-12, -47], [-10.6, -54], [-7, -60], [-2.6, -58], [1, -62], [5.6, -58.6], [10, -56], [12, -48], [9.5, -40], [0, -37]]); B.form(c, S, p, lit ? lin(c, 0, -62, 0, -38, '#ffcf6a', '#d8622a', '#5b2524') : lin(c, 0, -62, 0, -38, S.plain ? at(cl, 2) : '#4a4048', tar, at(cl, 1.1)), 'wood'); if (S.lod) clip(c, p, () => { [[-9, -50, 0, -46, 10, -50], [-11, -44.6, 0, -41, 11, -45]].forEach(q => { c.strokeStyle = lit ? '#ffb04a' : alpha(at(cl, 3), .8); c.lineWidth = 1.7; c.beginPath(); c.moveTo(q[0], q[1]); c.quadraticCurveTo(q[2], q[3], q[4], q[5]); c.stroke(); }); if (!lit && !S.plain) [[-5, -56, 2.4], [2.6, -57.6, 2.8], [7, -53, 2]].forEach(([x, y, r]) => { el(c, x, y, r, r * .7, '#8d8790'); el(c, x - .5, y - .5, r * .6, r * .36, '#c9c4c6'); }); });
    // 鉄の籠。四本の爪が上へひらく
    const cup = pathOf(k => { k.moveTo(-6, -36); k.lineTo(-12.6, -47); k.lineTo(12.6, -47); k.lineTo(6, -36); k.closePath(); }); void cup;
    [[-1, -14.6, -61], [-.36, -5.4, -58], [.36, 5.4, -58], [1, 14.6, -61]].forEach(([k, x, y]) => { const q = [[k * 5.6, -37], [k * 12.4, -45], [x, y]]; if (S.lw) line(c, q, ink, 4.4, true); line(c, q, lit ? at(S('copper'), 3) : at(g, 2.4 - k * .6), 2.4, true); if (S.lod) line(c, q.map(([a, b]) => [a - .6, b]), alpha(lit ? '#ffd98a' : at(g, 4.4), .9), .7, true); el(c, x, y - .4, 1.7, 1.7, lit ? '#ffb45a' : at(g, 3.2), S.lw ? ink : null, 1.1); });
    hoop(c, 0, -49, -45.4, 13.2, 12.4, lit ? S('copper') : g, { lod: S.lod, line: S.lw ? ink : null, lw: S.lw * .8, rivets: 3 }); hoop(c, 0, -39.6, -36, 7.6, 7, g, { lod: S.lod, line: S.lw ? ink : null, lw: S.lw * .8 });
  }
  // ほこりと、くもの巣。火がつくと焼けてなくなる
  function dust(c, S, G) {
    if (S.lit || S.wet || S.ice || S.plain || !S.lod) return; const s = G.web, h = '#efe9ddcc'; c.strokeStyle = '#ece8f2a8'; c.lineWidth = .7; c.lineCap = 'round'; const A0 = [s * 12.6, -46], B0 = [s * 8.4, -33]; c.beginPath(); [[.1], [.42], [.78]].forEach(([k]) => { c.moveTo(...A0); c.quadraticCurveTo(s * 7, -39 + k * 3, lerp(A0[0], B0[0], .7) - s * 4 * k, -35 + k * 6); }); [.4, .7].forEach(k => { c.moveTo(s * (12.6 - 5 * k), -46 + 8 * k); c.quadraticCurveTo(s * (10 - 6 * k), -40 + 7 * k, s * (10.4 - 4 * k), -38 + 8 * k); }); c.stroke(); c.fillStyle = h; c.beginPath(); [[0, -50.4, 8, .9], [-3, -30.4, 4, .7], [2, -16.4, 3.4, .6], [0, -43, 6, .5]].forEach(([x, y, a, b]) => { c.moveTo(x + a, y); c.ellipse(x, y, a, b, 0, 0, TAU); }); c.fill();
  }
  // 折れた姿。受け金は壁に残り、頭のほうがかしいで、折れ口が見える
  const BREAK = [[-30, -24], [-5, -23.4], [-1.6, -26], [1.4, -22.6], [5, -25], [30, -24]], TILTED = () => A.broken.turn(6.4, 1.6, 21, 0, -24);
  function snap(c, S, G, lit) { const mv = TILTED(), R = rng(G.seed, 953), core = S.stone ? A.broken.CORE.rock : S.burnt ? ['#1a1218', '#3a2a30', '#6a4a44', '#a87a5c', '#d8a878'] : A.broken.CORE.wood; A.broken.cleave(c, g => { shaft(g, S, G); head(g, S, G, lit); }, BREAK, mv); A.broken.splinter(c, R, [[-4.6, -23.4], [4.6, -24]], mv, core, S.line('wood'), 6.4, S.lod ? 5 : 3); }
  function draw(c, G, o = {}) {
    const S = E.skin(o), lit = S.lit && !S.stone && !S.ice; c.save(); bracket(c, S); c.rotate(G.lean); if (S.hurt) snap(c, S, G, lit); else { shaft(c, S, G); head(c, S, G, lit); } if (!S.hurt) dust(c, S, G);
    if (lit && S.lod && !S.hurt) clip(c, shape([[-7, -45], [7, -45], [5, -14], [-5, -14]]), () => { c.fillStyle = lin(c, 0, -46, 0, -14, '#ffb24a80', '#ffb24a00'); c.fillRect(-18, -50, 36, 40); }); if (S.wet && S.lod) { M.sheen(c, [[-3, -34, 11, 1, 1.57], [2, -24, 9, .9, 1.57]]); B.bead(c, -10, -40, 1.4); B.bead(c, 9, -37, 1.2); B.bead(c, 0, 2.4, 1.6); }
    E.eyes(c, S, 0, -42, { gap: 5.6, k: .72 }); c.restore();
  }
  const flicker = (G, t) => { const u = t * G.rate + G.phase * 3, dip = pow(max(0, sin(u * .53 + sin(u * .2) * 2)), 12); return { lean: sin(u * 1.6) * .42 + sin(u * 3.3 + 1) * .3, tall: 1 + sin(u * 2.4) * .06 + sin(u * 6.1 + 2) * .045 - dip * .14, glow: 1 + sin(u * 2.4) * .05 + sin(u * 7.1) * .035 - dip * .12 }; }, GROW = [0, 1, 1.3, 1.62];
  function live(c, G, o = {}) { const S = E.skin(o), n = power(S); if (!n || S.stone || S.ice) return; const t = o.t || 0, f = flicker(G, t), k = GROW[n]; c.save(); c.rotate(G.lean); if (S.hurt) c.transform(...TILTED()); B.flame(c, S, 0, TOP + 5, 12.4 * (1 + (k - 1) * .6), 27 * k, f, t + G.phase); if (S.lod) for (let i = 0; i < 2 + n; i++) { const q = (t * .7 + i / (2 + n) + G.phase) % 1; el(c, sin(q * 6 + i * 2.4) * 8, TOP - 20 * k - q * 22, 1.2 * (1 - q), 1.2 * (1 - q), `rgba(255,190,90,${(1 - q).toFixed(2)})`); } c.restore(); }
  const lights = (G, o = {}) => { const S = E.skin(o), n = power(S); if (!n || S.stone || S.ice) return []; const f = flicker(G, o.t || 0), k = GROW[n], p = [f.lean * 2, TOP - 10 * k], [x, y] = S.hurt ? A.broken.to(TILTED(), p) : p; return [{ x, y, r: 104 * k * f.glow, col: '#ffa850', al: .5 * f.glow }]; };
  A.kinds.torch = { id: 'torch', name: '壁の松明', crafted: true, size: [40, 66], shape: shapeOf, draw, live, lights, flicker, anchors: G => ({ flame: [sin(G.lean) * 55, TOP], mount: [0, -22], hold: [0, -7], top: [0, -62] }), box: G => G.box, reach: { x0: -34, x1: 41, y0: -124, y1: 9 }, seeds: [1, 2, 3, 4], states: { normal: '消えている', lit: '灯っている', 'lit+big': '火が大きい', 'lit+blaze': '火がとても大きい' } }; void shape; void cos; void PI; void TILT;
})(ObjectArt);
