/* 読書ランプ。火ではなく、光の言葉でともる。真鍮の枠に六面の硝子、中には小さな光の石が浮かぶ。
   硝子は半透明の色だけで塗るので、消えているときは後ろの本棚が透けて見える。
   光源の位置・色・強さは lights で場面側へ渡す（3.0-D の街灯と同じ形式）。
   古いランプ（oldlamp）も同じ部品で、くもった硝子と曇った金具に替えて描く。 */
(A => {
  'use strict';
  const { rng, clamp, lerp, mix, alpha, pathOf, fill, stroke, clip, sliver, TAU, memo } = A, M = A.matter, { el, line, shape, at, lin, quad, rim, lathe, barrelLight, rivet, TILT } = M, E = A.soft;
  const { sin, cos, PI, max, min, abs, floor, sqrt } = Math;
  const Y0 = -15, Y1 = -46, R0 = 14.500, R1 = 18, CORE = -30.500; // 硝子の下と上、その半径、光の石の高さ
  const shapeOf = memo(seed => { const R = rng(seed, 691); return { seed, turn: .26 + (seed % 2 ? 0 : .5), age: R(), phase: R() * TAU, box: { x0: -31, x1: 31, y0: -80, y1: 9 } }; });
  const HEX = (turn, r, y) => Array.from({ length: 6 }, (_, i) => { const a = turn + i * TAU / 6; return [sin(a) * r, y + cos(a) * r * TILT, cos(a), sin(a)]; });
  const lvl = S => S.has('dazzle') ? 2 : S.shine || S.lit ? 1 : 0;
  function build(c, G, o, old) {
    const S = E.skin(o), { lod, fine, lw } = S, on = lvl(S), g0 = S('brass'), g = old && !S.plain ? g0.map((h, i) => mix(h, ['#1f2430', '#38424a', '#5b6a68', '#86968a', '#b4bfa8', '#e0e4cc'][i], .5)) : g0, ink = S.line('metal'), gl = S('glass'), cr = S('crystal'), R = rng(G.seed, 692);
    E.ground(c, S, 46, -.5, 0, 5.500); const turn = (prof, cols, how = 'metal', d = 0) => { const p = lathe(prof), r = max(...prof.map(q => q[1])); if (lw) stroke(c, p, ink, lw); c.fillStyle = barrelLight(c, -r, r, cols, how, d); c.fill(p); return p; };
    // 台座：重みのある丸い裾。灯りがつくと上の面が照らされる
    turn([[-6.500, 17.500], [-4, 19.500], [-1, 20]], g); el(c, 0, -6.500, 17.500, 17.500 * TILT, lin(c, -17, 0, 17, 0, at(g, 4.500), at(g, 3.600 + on * .5), at(g, 2.200))); if (lod) { c.strokeStyle = alpha(at(g, .8), .7); c.lineWidth = .8; c.beginPath(); c.ellipse(0, -6.300, 13.500, 13.500 * TILT, 0, 0, TAU); c.stroke(); for (let i = 0; i < 3 + G.seed % 3; i++) { const x = R.pm(16), y = -2.600 + sqrt(max(0, 1 - (x / 20) ** 2)) * 3.600; c.fillStyle = alpha(at(g, i % 2 ? .8 : 4.900), .7); c.beginPath(); sliver(c, x - R.in(1.200, 2.600), y - R.in(0, 1), x + R.in(1.200, 2.600), y - R.in(0, 1.400), .7, .3); c.fill(); } } turn([[-15, 9.500], [-12.500, 6], [-10, 5.500], [-7, 10.500]], g, 'metal', .1);
    const bot = HEX(G.turn, R0, Y0), top = HEX(G.turn, R1, Y1), ord = [0, 1, 2, 3, 4, 5].map(i => ({ i, j: (i + 1) % 6, z: (bot[i][2] + bot[(i + 1) % 6][2]) / 2, x: (bot[i][3] + bot[(i + 1) % 6][3]) / 2 })).sort((a, b) => a.z - b.z), face = k => quad([top[k.i], top[k.j], bot[k.j], bot[k.i]].map(p => [p[0], p[1]])), near = ord.filter(k => k.z > 0), far = ord.filter(k => k.z <= 0);
    const hull = pathOf(p => { const L = [...bot, ...top], xs = L.map(q => q[0]), l1 = Math.min(...top.map(q => q[0])), r1 = Math.max(...top.map(q => q[0])), l0 = Math.min(...bot.map(q => q[0])), r0 = Math.max(...bot.map(q => q[0])); void xs; const s = [...bot].filter(q => q[2] >= -.1).sort((a, b) => a[0] - b[0]), t = [...top].filter(q => q[2] <= .1).sort((a, b) => b[0] - a[0]); void l1; void r1; void l0; void r0; s.forEach((q, i) => i ? p.lineTo(q[0], q[1]) : p.moveTo(q[0], q[1])); t.forEach(q => p.lineTo(q[0], q[1])); p.closePath(); });
    // 底板と、奥の硝子ごしの枠
    { const p = pathOf(q => { bot.forEach((k, i) => i ? q.lineTo(k[0], k[1]) : q.moveTo(k[0], k[1])); q.closePath(); }); if (lw) stroke(c, p, ink, lw); fill(c, p, at(g, on ? 4.300 : 2)); }
    const bar = (a, b, w, v, o1 = 1) => { if (lw) line(c, [a, b], alpha(ink, o1), w + lw * .75); line(c, [a, b], alpha(at(g, v), o1), w); if (lod && w > 1) line(c, [[a[0] - w * .22, a[1] - .2], [b[0] - w * .22, b[1] - .2]], alpha(at(g, v + 1.700), .85 * o1), w * .32); };
    if (!on) far.forEach(k => { fill(c, rim(face(k)), alpha(at(gl, 1.600), old ? .4 : .22)); }); far.forEach(k => { bar(top[k.i], bot[k.i], 1, 1.500, on ? .35 : .75); });
    // 中：爪のある受けと、光の石
    turn([[Y0 - 3.500, 3.200], [Y0 - 1.500, 4.200], [Y0 + 1, 4.500]], g, 'metal'); stone(c, S, on, cr, lod, old);
    // 灯り：硝子の内側に満ちる光
    if (on) { const k = c.createRadialGradient(0, CORE, .5, 0, CORE, 27); const W = S.lit ? [[0, '#fffef2'], [.2, '#fff0a6'], [.5, '#ffcf5c'], [1, '#e37a2c']] : on > 1 ? [[0, '#ffffff'], [.4, '#fffef4'], [.72, '#fff5c2'], [1, '#ffdf86']] : [[0, '#ffffff'], [.16, '#fffdf0'], [.45, '#fff1b4'], [.8, '#f8d27c'], [1, '#dda556']]; W.forEach(([u, h]) => k.addColorStop(u, S.stone ? at(gl, 4 - u) : alpha(h, on > 1 ? .97 : .9))); c.fillStyle = k; c.fill(hull); stone(c, S, on, cr, lod, old); }
    // 手前の硝子
    near.forEach(k => { const f = face(k), p = rim(f), l = -k.x; if (!on) { fill(c, p, lin(c, ...f(0, 0), ...f(1, 1), alpha(at(gl, 3.300 + l), old ? .5 : .34), alpha(at(gl, 2), old ? .42 : .2), alpha(at(gl, 1.200), old ? .5 : .32))); } if (lod) clip(c, p, () => { c.fillStyle = alpha('#ffffff', on ? .38 : l > 0 ? .5 : .24); c.beginPath(); c.moveTo(...f(.14, 0)); c.lineTo(...f(.4, 0)); c.lineTo(...f(.24, 1)); c.lineTo(...f(.02, 1)); c.closePath(); c.fill(); c.fillStyle = alpha('#ffffff', on ? .3 : .24); c.beginPath(); c.moveTo(...f(.52, 0)); c.lineTo(...f(.6, 0)); c.lineTo(...f(.44, 1)); c.lineTo(...f(.38, 1)); c.closePath(); c.fill(); if (old && fine) { c.fillStyle = alpha('#8f8a78', .3); c.fillRect(-30, Y0 - 10, 60, 14); } }); });
    // 枠：縦の柱、下と上の六角の帯
    const rimBar = (H, w, v) => { near.slice().sort((a, b) => b.x * b.x - a.x * a.x).forEach(k => bar(H[k.i], H[k.j], w, v - k.x * .9)); }; const posts = [...new Set(near.flatMap(k => [k.i, k.j]))]; posts.forEach(i => bar(top[i], bot[i], 2, 3 - bot[i][3] * .9)); rimBar(bot, 2.900, 3.200); rimBar(top, 2.900, 3.400); if (fine) posts.forEach(i => { rivet(c, top[i][0], top[i][1], .9, g); rivet(c, bot[i][0], bot[i][1], .9, g); });
    roof(c, S, G, g, ink, on, old, turn);
    if (S.hurt) M.crack(c, rng(G.seed, 693), 3, -43, -4, -18, 1.600, gl, '#22304e'); if (S.ice) M.frost(c, rng(G.seed, 694), [[-19, -47, 19, -47], [-18, -6, 18, -6]], [[-18, -43, 18, -43], ...(S.up ? [[-19, -3, 19, -3]] : [])], .8); if (S.wet && lod) M.sheen(c, [[-9, -41, 9, .9, 1.500], [8, -38, 8, .9, 1.600]]);
  }
  // 光の石。上下にとがった結晶が、爪の少し上に浮いている
  function stone(c, S, on, cr, lod, old) {
    if (S.lit && !S.stone) { [[5.200, 15, '#f0702e'], [3.900, 11.500, '#ffab3c'], [2.200, 7, '#fff6c8']].forEach(([w, h, col], i) => { const y = CORE + 8, k = pathOf(q => { q.moveTo(0, y); q.bezierCurveTo(-w * 1.400, y - 1, -w, y - h * .55, -w * .2, y - h); q.bezierCurveTo(w * .3, y - h * .7, w * 1.300, y - h * .55, w, y - h * .25); q.quadraticCurveTo(w * .8, y, 0, y); q.closePath(); }); fill(c, k, col); void i; }); return; } // 火の言葉でともしたときは、石のかわりに小さな炎
    const y = CORE, h = 8.600, w = 4.300, p = shape([[0, y - h], [w, y - 1.500], [w * .7, y + 3], [0, y + h * .8], [-w * .7, y + 3], [-w, y - 1.500]]); if (on) { const g = c.createRadialGradient(0, y, .5, 0, y, 13); g.addColorStop(0, '#ffffff'); g.addColorStop(.5, '#fffdf0c8'); g.addColorStop(1, '#fffbe000'); el(c, 0, y, 13, 13, g); fill(c, p, S.stone ? at(cr, 4) : '#ffffff'); if (lod) { stroke(c, p, alpha(S.lit ? '#f39a3c' : '#e7b04e', .8), .8); line(c, [[0, y - h], [0, y + h * .8]], alpha('#ffd98a', .8), .6); line(c, [[-w, y - 1.500], [0, y + .4], [w, y - 1.500]], alpha('#ffd98a', .8), .6); } return; }
    if (S.lw) stroke(c, p, alpha(S.line('glass'), .9), 1.700); fill(c, p, at(cr, old ? 1.300 : 1.900)); fill(c, shape([[0, y - h], [-w, y - 1.500], [0, y + .4]]), at(cr, 3.900)); fill(c, shape([[0, y - h], [w, y - 1.500], [0, y + .4]]), at(cr, 2.700)); fill(c, shape([[-w, y - 1.500], [0, y + .4], [0, y + h * .8], [-w * .7, y + 3]]), at(cr, 2.600));
  }
  // かさ：六枚の銅板を反らせた屋根、通気の帽子、提げる輪
  function roof(c, S, G, g, ink, on, old, turn) {
    const { lod, lw } = S, n = HEX(G.turn, 21.500, -46.500), apex = [0, -62.500], ks = [0, 1, 2, 3, 4, 5].map(i => [n[i], n[(i + 1) % 6]]).filter(([a, b]) => a[2] + b[2] > -.2).sort((a, b) => (a[0][2] + a[1][2]) - (b[0][2] + b[1][2]));
    ks.forEach(([a, b]) => { const x = (a[3] + b[3]) / 2, v = 2.700 - x * 1.500, m = (q, t, d) => [lerp(q[0], apex[0], t), lerp(q[1], apex[1], t) + d], p = pathOf(z => { z.moveTo(a[0], a[1]); z.quadraticCurveTo(...m(a, .5, 3.500), apex[0] + a[0] * .2, apex[1] + 1); z.lineTo(apex[0] + b[0] * .2, apex[1] + 1); z.quadraticCurveTo(...m(b, .5, 3.500), b[0], b[1]); z.closePath(); }); if (lw) stroke(c, p, ink, lw); fill(c, p, lin(c, a[0], a[1], apex[0], apex[1], at(g, v - .6), at(g, v + .4), at(g, v + 1.600))); if (lod) { line(c, [[a[0], a[1]], m(a, .5, 3), [apex[0] + a[0] * .2, apex[1] + 1]], alpha(at(g, v + 2.100), .8), .8, true); line(c, [[a[0], a[1] - .3], [b[0], b[1] - .3]], alpha(at(g, 5), .7), .7); if (on) line(c, [[a[0], a[1] + 1.100], [b[0], b[1] + 1.100]], alpha('#fff0b8', .95), .9); } });
    turn([[-66.500, 3.800], [-64, 5.300], [-61, 5.600]], g); { const y = -72.500, q = pathOf(p => p.ellipse(0, y, 5.200, 6, 0, 0, TAU)); if (lw) stroke(c, q, ink, 2 + lw); c.strokeStyle = lin(c, -5, y - 5, 5, y + 5, at(g, 4.800), at(g, 3), at(g, 1.600)); c.lineWidth = 2; c.stroke(q); } if (lw) el(c, 0, -66.800, 2.500 + lw * .4, 2 + lw * .4, ink); el(c, 0, -66.800, 2.500, 2, at(g, 3.800)); void old;
  }
  // 灯りのゆれ。光の言葉の灯は、火と違ってゆっくり息をする
  function live(c, G, o = {}) { const S = E.skin(o), on = lvl(S); if (!on || S.plain || !S.lod) return; const t = o.t || 0, k = .5 + .5 * sin(t * 1.300 + G.phase); c.save(); c.globalCompositeOperation = 'lighter'; const g = c.createRadialGradient(0, CORE, 1, 0, CORE, 15); g.addColorStop(0, alpha('#fff6cf', .1 + k * .24)); g.addColorStop(1, '#fff6cf00'); c.fillStyle = g; c.fillRect(-16, CORE - 16, 32, 32); for (let i = 0; i < 4; i++) { const u = (t * .16 + i / 4 + G.age) % 1, a = sin(u * PI), x = sin(u * 5 + i * 1.900) * 8, y = Y0 - 3 - u * 24; el(c, x, y, .8, .8, `rgba(255,250,214,${(a * .85).toFixed(3)})`); } c.restore(); }
  /* 光源。r は届く広さ、pool は足もとの照り、al は強さ。色は光の言葉（白に近い黄）か、火（橙）か */
  const lights = (G, o = {}) => { const S = E.skin(o), on = lvl(S); if (!on || S.stone) return []; const t = o.t || 0, k = 1 + .035 * sin(t * 1.300 + G.phase); return [{ x: 0, y: CORE, r: (on > 1 ? 150 : 92) * k, col: S.lit ? '#ffb255' : '#fff0bd', al: on > 1 ? .8 : .55, pool: on > 1 ? 130 : 84 }]; };
  const anchors = () => ({ light: [0, CORE], ring: [0, -77], top: [0, -66], base: [0, -3], glass: [[-R1, Y1], [R1, Y1], [R0, Y0], [-R0, Y0]] });
  const clear = () => [[-R1, Y1 + 2], [R1, Y1 + 2], [R0, Y0 + 2], [-R0, Y0 + 2]];
  const base = { set: 'e', crafted: true, size: [54, 62], shape: shapeOf, live, lights, anchors, clear, box: G => G.box, seeds: [1, 2], states: { normal: '消灯', shine: '点灯', dazzle: 'まぶしく光る' } };
  A.kinds.rlamp = { ...base, id: 'rlamp', name: '読書ランプ', draw: (c, G, o = {}) => build(c, G, o, false) };
  A.kinds.oldlamp = { ...base, id: 'oldlamp', name: '古いランプ', draw: (c, G, o = {}) => build(c, G, o, true) };
})(ObjectArt);
