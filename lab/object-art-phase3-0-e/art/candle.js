/* 新入生のためのろうそく。真鍮の手燭に立てた、星の印のある太いろうそく。
   ろうの垂れ方・傾き・高さが番号で変わる。炎は毎フレーム描き、番号ごとにゆれ方がずれるので、並べても揃わない。
   form:'used'  … 一度ともして消したあと。黒い芯と、くぼんだ口。out（消えてからの秒）を渡すと、煙が2.6秒だけ昇る
   form:'short' … 長くともして短くなった姿（談話室や物語の後半用） */
(A => {
  'use strict';
  const { rng, clamp, lerp, mix, alpha, pathOf, fill, stroke, clip, sliver, TAU, memo } = A, M = A.matter, { el, line, shape, at, lin, lathe, barrelLight, TILT } = M, E = A.soft, { tube, spline } = E;
  const { sin, cos, PI, max, min, abs, floor, pow, exp } = Math;
  const SEAT = -9, RAD = 7.200;
  const build = short => memo(seed => { const R = rng(seed, 721), n = floor(seed) - 1, h = short ? R.in(13, 17) : 29 + R.pm(3); return { seed, short, h, top: SEAT - h, lean: R.pm(.7), phase: R() * TAU, rate: R.in(.88, 1.140), drips: Array.from({ length: short ? 5 : 3 + n % 3 }, (_, i, a) => ({ x: lerp(-.92, .92, (i + .5) / 5) + R.pm(.12), l: R.in(.2, .74) * (i % 2 ? 1 : .62), w: R.in(1.150, 1.900) })), notch: R.in(-.6, .6), wick: R.pm(1.300), box: { x0: -28, x1: 33, y0: -76, y1: 9 } }; }), TALL = build(false), SHORT = build(true);
  const make = (seed, o = {}) => (String(o.form || '').split('+').includes('short') ? SHORT : TALL)(seed);
  const power = S => S.has('blaze') ? 3 : S.has('big') ? 2 : S.lit ? 1 : 0;
  function draw(c, G, o = {}) {
    const S = E.skin(o), used = S.form('used') || S.form('short') || S.lit, lit = S.lit, { lod, fine, lw } = S, g = S('brass'), wx = S('wax'), ink = S.ink('wax'), mi = S.line('metal'), R = rng(G.seed, 722), T = G.top;
    E.ground(c, S, 42, -.5, 0, 5);
    // 取っ手の輪と指かけ
    { const q = spline([[14, -4.500, 1.500], [20, -10, 1.500], [26, -8.500, 1.400], [26, -2.500, 1.300], [20, -.5, 1.300], [15, -2, 1.200]], 5); tube(c, q, g, S, { v: 2.900, ink: mi, lw: lw * .85 }); const p = shape([[18.500, -10.200], [27, -11.200], [28, -8.800], [19.500, -7.800]]); if (lw) stroke(c, p, mi, lw * .7); fill(c, p, lin(c, 18, -11, 28, -8, at(g, 4.700), at(g, 2.600))); }
    // 皿：外の縁、内のくぼみ、芯立て
    { const p = lathe([[-5.500, 18], [-3.200, 18.500], [-.6, 13], [.2, 12]]); if (lw) stroke(c, p, mi, lw); c.fillStyle = barrelLight(c, -18.500, 18.500, g, 'metal'); c.fill(p); el(c, 0, -5.500, 18, 18 * TILT, lin(c, -18, 0, 18, 0, at(g, 4.800), at(g, 3.800), at(g, 2.800))); el(c, 0, -5, 15.500, 15.500 * TILT, lin(c, -15, -8, 14, -2, at(g, 1.500), at(g, 2.500), at(g, 3.900))); if (used && lod) { const q = pathOf(k => { k.ellipse(-3, -4.200, 10.500, 2.300, 0, 0, TAU); }); fill(c, q, alpha(at(wx, 3.200), .95)); el(c, -5, -4.700, 5, .9, alpha(at(wx, 4.800), .9)); } }
    { const p = lathe([[SEAT - 2, 9], [SEAT + 1, 9.300], [-5, 8.200], [-3.800, 9.500]]); if (lw) stroke(c, p, mi, lw * .85); c.fillStyle = barrelLight(c, -9.500, 9.500, g, 'metal', .1); c.fill(p); el(c, 0, SEAT - 2, 9, 9 * TILT, at(g, 1.300)); if (lod) { c.strokeStyle = alpha(at(g, 5), .8); c.lineWidth = .7; c.beginPath(); c.ellipse(0, SEAT - 1.700, 8.800, 8.800 * TILT, 0, .2, PI - .4); c.stroke(); } }
    // ろうの胴。口は溶けて、片側が低い
    const ry = RAD * TILT, x0 = G.lean, lip = used ? 2.200 : .3, by = SEAT - 1, stem = pathOf(p => { p.moveTo(-RAD, by); p.lineTo(-RAD + x0 * .6 + .2, T + lip * (G.notch > 0 ? .2 : 1)); p.quadraticCurveTo(x0, T - ry * 1.900 + lip * .4, RAD + x0 - .2, T + lip * (G.notch > 0 ? 1 : .2)); p.lineTo(RAD, by); p.ellipse(0, by, RAD, ry, 0, 0, PI); p.closePath(); }); if (lw) stroke(c, stem, ink, lw);
    const gl = c.createLinearGradient(-RAD, 0, RAD, 0); [[0, 2.700], [.22, 4.500], [.5, 3.800], [.78, 2.600], [1, 1.700]].forEach(([k, v]) => gl.addColorStop(k, at(wx, v + (lit ? .3 : 0)))); c.fillStyle = gl; c.fill(stem);
    if (lit && !S.stone) clip(c, stem, () => { const k = c.createLinearGradient(0, T - 2, 0, T + 17); k.addColorStop(0, '#ffb24bd8'); k.addColorStop(.35, '#ffc86a80'); k.addColorStop(1, '#ffd98a00'); c.fillStyle = k; c.fillRect(-12, T - 4, 24, 24); }); // 炎に近い所は、ろうの中まで光がしみる
    // 学院の星の印。新入生に渡す印
    if (!G.short) { const y = T + G.h * .62, vv = S('velvet'), b = pathOf(p => { p.moveTo(-RAD + .1, y - 3.200); p.quadraticCurveTo(0, y - 3.200 + ry * 2, RAD - .1, y - 3.200); p.lineTo(RAD - .1, y + 3.200); p.quadraticCurveTo(0, y + 3.200 + ry * 2, -RAD + .1, y + 3.200); p.closePath(); }); fill(c, b, lin(c, -RAD, 0, RAD, 0, at(vv, 3.200), at(vv, 2.800), at(vv, 1.400))); if (lod) { const e = d => { line(c, [[-RAD + .3, y + d], [0, y + d + ry * 1], [RAD - .3, y + d]], alpha(at(g, 4), .95), .7, true); }; e(-3.200); e(3.200); fill(c, E.starPath(-.4, y + 1.700, 2.900, 5, .42), at(g, 4.300)); } }
    // 垂れたろう
    if (used) G.drips.forEach((d, i) => { const k = sqrtf(d.x), x = d.x * RAD * .96 + x0 * .5, a = T + 1 + (1 - k) * -.6 + k * ry * .8, l = (G.h - 3) * d.l, q = [[x, a - 1, d.w * 1.150], [x + .1, a + l * .5, d.w * .8], [x, a + l, d.w * 1.250]]; tube(c, spline(q, 4), wx, S, { v: 4 - d.x * 1.300 + (lit ? .2 : 0), ink: alpha(ink, .6), lw: lod ? 1.100 : 0 }); if (fine) el(c, x - d.w * .4, a + l - .3, .5, .8, at(wx, 5)); void i; });
    // 口：溶けたろうの池と芯
    { const y = T + lip * .55; el(c, x0, y, RAD - .8, ry + (used ? .5 : 0), used ? lin(c, x0 - 6, y, x0 + 6, y, at(wx, 4.700), at(wx, lit ? 4.600 : 3), at(wx, 2.500)) : at(wx, 4.600), lod ? alpha(ink, .5) : 0, .7); if (used && lod) el(c, x0 + .3, y + .3, RAD - 2.600, ry - .4, lit ? '#ffd98a' : alpha(at(wx, 2.300), .8)); const w = [[x0, y + .6], [x0 + G.wick * .5, y - 2.800], [x0 + G.wick, y - 5.500]]; line(c, w, lod ? ink : '#3a2430', used ? 2.300 : 2, true); line(c, w, used ? '#2a1a22' : at(S('cloth'), 3), used ? 1.500 : 1.200, true); if (lit) el(c, w[2][0], w[2][1], 1, 1.300, '#ff8a3a'); }
    E.eyes(c, S, 0, T + 9, { gap: 4.600, k: .74, mouth: 7.500 }); if (S.hurt) M.crack(c, rng(G.seed, 723), -6, T + 8, 6, T + 15, 1.500, wx); if (S.ice) M.frost(c, rng(G.seed, 724), [[-RAD, T + 1, RAD, T + 1], [-18, -6, 18, -6]], S.up ? [[-18, -3, 18, -3]] : [[-RAD, T + 6, RAD, T + 6]], .8); if (S.wet && lod) M.sheen(c, [[-3.500, T + 5, 11, 1, 1.570], [3, T + 9, 7, .8, 1.570], [-12, -3.200, 7, .8, .2]]); void R;
  }
  const sqrtf = x => Math.sqrt(max(0, 1 - x * x));
  /* 炎のゆらぎ。大きさの違う波を重ね、ときどき（番号ごとに違う時に）息をひそめる。
     lean＝かたむき、tall＝高さ、glow＝明るさ。光の計算と絵が同じ値を使う */
  const flicker = (G, t) => { const u = t * G.rate + G.phase * 3, dip = pow(max(0, sin(u * .61 + sin(u * .23) * 2)), 14); return { lean: sin(u * 1.900) * .5 + sin(u * 3.700 + 1) * .28 + dip * sin(u * 17) * .5, tall: 1 + sin(u * 2.600) * .045 + sin(u * 6.900 + 2) * .035 - dip * .16, glow: 1 + sin(u * 2.600) * .04 + sin(u * 7.300) * .03 - dip * .14 }; };
  const tip = G => [G.lean + G.wick, G.top - 4.700];
  function live(c, G, o = {}) {
    const S = E.skin(o), n = power(S), t = o.t || 0, [x, y] = tip(G);
    if (n) { const f = flicker(G, t), k = [0, 1, 1.420, 1.850][n], h = 15.500 * k * f.tall, w = 4.500 * (1 + (k - 1) * .75), b = f.lean * 2.700 * k, cold = S.stone, flame = (s, dy) => pathOf(p => { const W = w * s, H = h * s, yy = y + dy; p.moveTo(x, yy + 2.500 * s); p.bezierCurveTo(x - W * 1.250, yy + 1.500 * s, x - W * 1.050, yy - H * .38, x - W * .28 + b * .35, yy - H * .66); p.quadraticCurveTo(x + b * .7, yy - H * .84, x + b, yy - H); p.quadraticCurveTo(x + W * .5 + b * .5, yy - H * .68, x + W * .72 + b * .2, yy - H * .4); p.bezierCurveTo(x + W * 1.200, yy, x + W * 1.050, yy + 1.700 * s, x, yy + 2.500 * s); p.closePath(); });
      if (S.lod) { const g = c.createRadialGradient(x, y - h * .4, 1, x, y - h * .4, 19 * k); g.addColorStop(0, `rgba(255,214,110,${(.42 * f.glow).toFixed(3)})`); g.addColorStop(1, 'rgba(255,170,70,0)'); c.fillStyle = g; c.beginPath(); c.arc(x, y - h * .4, 19 * k, 0, TAU); c.fill(); }
      const a = flame(1, 0); if (S.lw) stroke(c, a, '#a23a24', S.lod ? 1.700 : 1.200); fill(c, a, lin(c, 0, y + 3, 0, y - h, [0, '#f0692c'], [.35, '#ff9a34'], [1, '#ffc04a'])); fill(c, flame(.72, .6), '#ffd45f'); fill(c, flame(.42, 1.100), '#fff9dc'); if (S.lod) { el(c, x, y + 1.700, w * .5, 1.500, '#6fa8e8aa'); if (n > 1) for (let i = 0; i < n; i++) { const q = (t * .8 + i / n + G.phase) % 1; el(c, x + b + sin(q * 7 + i * 2) * 3.500, y - h - q * 12, .9 * (1 - q), .9 * (1 - q), `rgba(255,190,90,${(1 - q).toFixed(2)})`); } } void cold; return; }
    // 消えた直後の煙。芯の赤い点が先に消え、細い筋がほどけていく
    const q = o.out; if (q == null || q > 2.600 || q < 0 || S.plain) return; if (q < .7) el(c, x, y - .3, 1.100, 1.300, `rgba(255,120,50,${(1 - q / .7).toFixed(3)})`); const a = min(1, q * 5) * pow(1 - q / 2.600, .8), rise = min(1, q / 1.100) * 25, off = max(0, q - .9) * 9; c.lineCap = 'round'; for (let i = 0; i < 9; i++) { const u0 = i / 9, u1 = (i + 1) / 9, P = u => [x + sin(u * 6.500 - q * 3 + G.phase) * u * 4.300, y - 1 - off - u * rise], A0 = a * (1 - u0 * .75) * .62; line(c, [P(u0), P((u0 + u1) / 2), P(u1)], `rgba(236,230,240,${A0.toFixed(3)})`, 1.100 + u0 * 2.900, true); }
  }
  // 光源。炎のゆらぎと同じ値で、明るさと広さがわずかに変わる
  const lights = (G, o = {}) => { const S = E.skin(o), n = power(S); if (!n) return []; const f = flicker(G, o.t || 0), [x, y] = tip(G), k = [0, 1, 1.300, 1.600][n]; return [{ x: x + f.lean, y: y - 7 * k, r: 66 * k * f.glow, col: '#ffb45c', al: .5 * f.glow, pool: 58 * k }]; };
  const anchors = G => ({ flame: tip(G), wick: [G.lean, G.top], handle: [26, -5.500], top: [0, G.top - 6], base: [0, -1] });
  A.kinds.candle = { id: 'candle', name: 'ろうそく', set: 'e', crafted: true, size: [36, 50], shape: make, draw, live, lights, anchors, flicker, box: G => G.box, seeds: [1, 2, 3, 4, 5, 6], states: { normal: '灯っていない', lit: '灯っている', 'lit+big': '火が大きい', 'lit+blaze': '火がとても大きい' } };
})(ObjectArt);
