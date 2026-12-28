/* 硝子の水鉢。金魚がいたあとの、水だけが入った丸い鉢。
   奥の硝子 → 水 → 手前の硝子の順に、半透明の色だけで重ねる。後ろにある物は本当に透けて見える。
   水：澄んで透け、丸い水面が光を返し、底に光の網がゆれる。
   氷：白く濁って後ろが見えない。水面が盛り上がり、ひびと霜が走る。色ではなく「透けるか、濁るか」で見分けられる。
   透ける範囲は clear で渡す（選びやすさの計算で、硝子の中を空きとして扱えるように） */
(A => {
  'use strict';
  const { rng, clamp, lerp, mix, alpha, pathOf, fill, stroke, clip, sliver, TAU, memo } = A, M = A.matter, { el, line, shape, at, lin, lathe, barrelLight, TILT } = M, E = A.soft;
  const { sin, cos, PI, max, min, abs, floor, sqrt } = Math;
  const RIM = -57, LEVEL = -43.500, NECK = 27.500, BELLY = 36.500, FOOT = -5; // 口・水面・足の高さと、口と胴の半径
  const shapeOf = memo(seed => { const R = rng(seed, 701); return { seed, phase: R() * TAU, fish: Array.from({ length: seed % 3 === 2 ? 2 : 1 }, (_, i, n = seed % 3 === 2) => ({ x: (n ? i * 8.400 - 4.200 : 0) + R.pm(.9), k: (n ? .8 : 1) * R.in(.94, 1.060), d: (seed + (seed > 3)) % 2 ? 1 : -1 })), air: Array.from({ length: 3 }, () => [R.in(-24, 24), R.in(-44, -20), R.in(.5, .95)]), box: { x0: -47, x1: 49, y0: -78, y1: 11 } }; });
  // 胴の外形。d は内側へ寄せる量
  const body = (d = 0) => pathOf(p => { const n = NECK - d, b = BELLY - d, y = FOOT - d; p.moveTo(-n, RIM); p.bezierCurveTo(-n - .5, RIM + 5, -b, RIM + 12, -b, -30); p.bezierCurveTo(-b, -15, -24 + d, y + .5, -13, y); p.quadraticCurveTo(0, y + 2, 13, y); p.bezierCurveTo(24 - d, y + .5, b, -15, b, -30); p.bezierCurveTo(b, RIM + 12, n + .5, RIM + 5, n, RIM); p.ellipse(0, RIM, n, n * TILT, 0, 0, -PI, true); p.closePath(); });
  const half = y => { let lo = 0, hi = 1; const f = t => { const u = 1 - t; return [u * u * u * NECK + 3 * u * u * t * (NECK + .5) + 3 * u * t * t * BELLY + t * t * t * BELLY, u * u * u * RIM + 3 * u * u * t * (RIM + 5) + 3 * u * t * t * (RIM + 12) + t * t * t * -30]; }; for (let i = 0; i < 18; i++) { const m = (lo + hi) / 2; f(m)[1] < y ? lo = m : hi = m; } return f(lo)[0]; };
  const WIDE = half(LEVEL) - 2.200, below = (y, r) => pathOf(p => { p.moveTo(-60, y); p.lineTo(-r, y); p.ellipse(0, y, r, r * TILT, 0, PI, 0, true); p.lineTo(60, y); p.lineTo(60, 10); p.lineTo(-60, 10); p.closePath(); });

  function draw(c, G, o = {}) {
    const S = E.skin(o), { lod, fine, lw } = S, dead = S.stone || S.burnt, empty = S.has('empty') || S.pale && !S.has('ice'), ice = S.ice, gl = S('glass'), wt = ice ? S('ice') : S('pool'), g = S('brass'), ink = S.ink('glass'), out = body(), inn = body(2.300), R = rng(G.seed, 702);
    if (S.ground && !dead) { // 硝子の影は薄く、まんなかに光がぬける
      E.ground(c, S, 74, -.5, 1, 7); if (lod && !ice) { const k = c.createRadialGradient(9, 3, .5, 9, 3, 17); k.addColorStop(0, empty ? '#fff6d244' : '#c9f6ff9c'); k.addColorStop(1, '#c9f6ff00'); c.save(); c.translate(9, 3); c.scale(1, .24); c.translate(-9, -3); c.fillStyle = k; c.fillRect(-10, -16, 38, 38); c.restore(); } } else E.ground(c, S, 74, -.5, 1, 7);
    foot(c, S, G, g, lod, lw);
    // ---- 奥の硝子 ---- 向こう側の口と、背中の丸み
    if (dead) { if (lw) stroke(c, out, ink, lw); fill(c, out, lin(c, -36, -40, 36, -10, at(gl, 4.200), at(gl, 3), at(gl, 1.600))); } else { if (lw) { c.save(); const k = pathOf(p => p.rect(-80, -90, 160, 120)); k.addPath(out); c.clip(k, 'evenodd'); stroke(c, out, ink, lw * 1.250); c.restore(); } fill(c, out, alpha(at(gl, S.pale ? 4 : 3.300), S.pale ? .4 : .13)); }
    if (!dead && lod) { c.strokeStyle = alpha(at(gl, 1.700), .5); c.lineWidth = 1; c.beginPath(); c.ellipse(0, RIM + 1, NECK - 1, (NECK - 1) * TILT, 0, PI, TAU); c.stroke(); }
    // ---- 中身 ----
    if (!empty && !dead) ice ? frozen(c, S, G, wt, inn, R) : water(c, S, G, wt, inn);
    // ---- 手前の硝子 ---- 縁ほど濃い。厚みの線は内側にもう1本
    if (!dead) { fill(c, out, E.glassEdge(c, -BELLY, BELLY, gl, ice ? .8 : 1)); if (lod) { clip(c, out, () => { c.strokeStyle = alpha(at(gl, 4.700), ice ? .5 : .62); c.lineWidth = 1.300; c.stroke(inn); const b = c.createLinearGradient(0, -18, 0, FOOT); b.addColorStop(0, alpha(at(gl, 1.700), 0)); b.addColorStop(1, alpha(at(gl, 1.500), .4)); c.fillStyle = b; c.fillRect(-40, -18, 80, 20); }); } }
    if (lod && !S.burnt) { const w = S.pale ? .5 : S.stone ? .28 : 1; clip(c, out, () => { // 窓の映りこみ：左上に大きく、右下に細く
        c.fillStyle = `rgba(255,255,255,${.78 * w})`; c.beginPath(); c.moveTo(-31.500, -35); c.bezierCurveTo(-31, -42.500, -28, -47.500, -24, -50.500); c.lineTo(-17.500, -49); c.bezierCurveTo(-22.500, -45, -25.500, -39, -26, -32.500); c.closePath(); c.fill(); c.fillStyle = `rgba(255,255,255,${.62 * w})`; c.beginPath(); c.moveTo(-31.500, -31); c.quadraticCurveTo(-28.500, -30.200, -26, -29.500); c.quadraticCurveTo(-25.500, -23, -22, -18); c.quadraticCurveTo(-30, -22, -31.500, -31); c.closePath(); c.fill(); sliverOf(c, 30.500, -36, 23, -14.500, 1.700, 3.600, `rgba(255,255,255,${.55 * w})`); if (fine) { G.air.forEach(([x, y, r]) => el(c, x, y, r, r * 1.250, 'rgba(255,255,255,.34)', 'rgba(255,255,255,.62)', .45)); el(c, 25, -44, 1.200, 2.400, `rgba(255,255,255,${.7 * w})`, 0, 0, -.55); el(c, -13, -47.500, 2.300, .9, `rgba(255,255,255,${.6 * w})`, 0, 0, -.2); } }); }
    rim(c, S, gl, g, ink);
    if (S.hurt) smash(c, S, G, ink); if (ice) M.frost(c, rng(G.seed, 703), [[-NECK - 1, RIM + 4.500, NECK + 1, RIM + 4.500]], [[-NECK, RIM + 8.500, NECK, RIM + 8.500]], 1);
  }
  const sliverOf = (c, x0, y0, x1, y1, w, b, col) => { c.fillStyle = col; c.beginPath(); sliver(c, x0, y0, x1, y1, w, b); c.fill(); };
  // 足：真鍮の輪。打ち出しの波もようと、小さな魚の印。ここに誰がいたかを覚えている
  function foot(c, S, G, g, lod, lw) {
    const ink = S.line('metal'), p = lathe([[-8.500, 13.500], [-5.500, 15.500], [-2, 19], [-.2, 19.500]]); if (lw) stroke(c, p, ink, lw); c.fillStyle = barrelLight(c, -19.500, 19.500, g, 'metal'); c.fill(p); if (!lod) return; c.strokeStyle = alpha(at(g, .7), .75); c.lineWidth = .7; c.beginPath(); for (let i = -3; i <= 3; i++) { if (!i) continue; const x = i * 5, y = -1.400 + sqrt(max(0, 1 - (x / 19) ** 2)) * 4; c.moveTo(x - 1.900, y - 1); c.quadraticCurveTo(x - 1, y - 2.800, x, y - 1); c.quadraticCurveTo(x + 1, y + .6, x + 1.900, y - 1); } c.stroke();
    if (S.pale) return; const f = pathOf(q => { q.moveTo(-2.900, 1.500); q.quadraticCurveTo(-.4, -.7, 1.700, 1.300); q.lineTo(3.600, .1); q.lineTo(3.300, 3); q.lineTo(1.700, 1.900); q.quadraticCurveTo(-.4, 3.700, -2.900, 1.500); q.closePath(); }); G.fish.forEach(k => { c.save(); c.translate(k.x, .3 + (1 - k.k)); c.scale(k.k * k.d, k.k); stroke(c, f, at(g, .5), 1.200); fill(c, f, at(g, 4.700)); c.restore(); });
  }
  // 口：ぐるりと厚い縁。真鍮の細い帯がすぐ下をまわる
  function rim(c, S, gl, g, ink) {
    const { lod, lw } = S, r = NECK + 1, ry = r * TILT, ring = (a0, a1, w, col, d = 0, y = RIM) => { c.strokeStyle = col; c.lineWidth = w; c.lineCap = 'butt'; c.beginPath(); c.ellipse(0, y, r + d, ry + d * .6, 0, a0, a1); c.stroke(); };
    const y = RIM + 5.200; if (lw) ring(.06, PI - .06, 3.300 + lw * .75, S.line('metal'), 1, y); const q = c.createLinearGradient(-r, 0, r, 0); [[0, 2], [.16, 4.700], [.3, 3.500], [.62, 2.800], [.85, 1.500], [1, 3]].forEach(([u, v]) => q.addColorStop(u, at(g, v))); ring(.03, PI - .03, 3.300, q, 1, y); if (lod) ring(.2, PI - .2, .6, alpha(at(g, 5), .75), .8, y - .9);
    if (lw) ring(0, TAU, 3.200 + lw * .7, ink); ring(0, TAU, 3.200, alpha(at(gl, S.stone || S.burnt ? 3.200 : 3.900), .96)); if (lod) { ring(PI * .98, PI * 1.62, 1.300, alpha(at(gl, 5), .95)); ring(.35, PI * .86, 1, alpha(at(gl, 5), .8), .5); ring(PI * 1.68, TAU, 1, alpha(at(gl, 2), .6)); }
  }
  // ---- 水 ----
  function water(c, S, G, wt, inn) {
    const { lod, fine } = S; clip(c, inn, () => { clip(c, below(LEVEL, WIDE), () => {
      const g = c.createLinearGradient(0, LEVEL, 0, FOOT); g.addColorStop(0, alpha(at(wt, 3.200), .42)); g.addColorStop(.5, alpha(at(wt, 2.600), .52)); g.addColorStop(1, alpha(at(wt, 1.800), .7)); c.fillStyle = g; c.fillRect(-40, LEVEL - 9, 80, 60);
      if (lod) { const k = c.createRadialGradient(-10, -30, 2, -4, -26, 34); k.addColorStop(0, alpha(at(wt, 4.300), .22)); k.addColorStop(1, alpha(at(wt, 1.200), .24)); c.fillStyle = k; c.fillRect(-40, LEVEL - 9, 80, 60); el(c, 2, -10.500, 22, 4.600, alpha(at(wt, 4), .34)); el(c, 7, -10, 11, 2.300, alpha(at(wt, 5), .5)); // 底に集まる光
        c.fillStyle = alpha(at(wt, 5), .16); c.beginPath(); c.moveTo(-13, LEVEL); c.lineTo(-3, LEVEL); c.lineTo(13, -9); c.lineTo(-2, -9); c.closePath(); c.fill(); } }); });
    // 水面
    const top = pathOf(p => p.ellipse(0, LEVEL, WIDE, WIDE * TILT, 0, 0, TAU)); fill(c, top, lin(c, -30, LEVEL - 6, 26, LEVEL + 6, alpha(at(wt, 4.400), .74), alpha(at(wt, 3.200), .5), alpha(at(wt, 2.500), .6)));
    if (lod) { c.strokeStyle = alpha(at(wt, 5), .9); c.lineWidth = 1.100; c.beginPath(); c.ellipse(0, LEVEL, WIDE - .5, (WIDE - .5) * TILT, 0, .12, PI - .12); c.stroke(); c.strokeStyle = alpha(at(wt, 1.200), .55); c.lineWidth = .8; c.beginPath(); c.ellipse(0, LEVEL, WIDE - .3, (WIDE - .3) * TILT, 0, PI + .1, TAU - .1); c.stroke(); clip(c, top, () => { sliverOf(c, -23, LEVEL - 2.400, -2, LEVEL - 5, 1.500, -1, alpha('#ffffff', .85)); sliverOf(c, 5, LEVEL + 3.400, 20, LEVEL + 1.700, 1, 1, alpha('#ffffff', .7)); }); }
    if (fine) [[-14, -24, 1.500], [-11.500, -29, 1], [16, -20, 1.200], [18, -26, .8]].forEach(([x, y, r]) => { el(c, x, y, r, r, alpha(at(wt, 4.600), .35), alpha('#ffffff', .75), .5); });
  }
  // ---- 氷 ---- 濁った塊。盛り上がった上面、白い芯、走るひび、閉じこめた泡
  function frozen(c, S, G, wt, inn, R) {
    const { lod, fine } = S, y = LEVEL - 3.500, dome = pathOf(p => { p.moveTo(-WIDE, LEVEL); p.bezierCurveTo(-WIDE + 1, y - 7, -13, y - 9.500, 2, y - 8.500); p.bezierCurveTo(16, y - 8, WIDE - 1, y - 5, WIDE, LEVEL); p.ellipse(0, LEVEL, WIDE, WIDE * TILT, 0, 0, PI); p.closePath(); });
    clip(c, inn, () => { const g = c.createLinearGradient(-26, LEVEL, 24, FOOT); g.addColorStop(0, at(wt, 4)); g.addColorStop(.45, at(wt, 2.900)); g.addColorStop(1, at(wt, 1.300)); c.globalAlpha = .96; fill(c, below(LEVEL, WIDE), g); c.globalAlpha = 1; if (!lod) return;
      const k = c.createRadialGradient(0, -25, 1, 0, -25, 22); k.addColorStop(0, '#ffffffe0'); k.addColorStop(.5, '#ffffff80'); k.addColorStop(1, '#ffffff00'); c.fillStyle = k; c.fillRect(-26, -48, 52, 46);
      // 割れ目の面。白と青のかけらで、水にはない硬さを出す
      [[[-34, -36], [-17, -33], [-23, -17], [-34, -20], 4.600, .55], [[-17, -33], [3, -37], [-3, -20], [-23, -17], 3.300, .4], [[3, -37], [25, -34], [17, -19], [-3, -20], 4.900, .5], [[25, -34], [38, -36], [34, -16], [17, -19], 1.700, .5], [[-23, -17], [-3, -20], [-5, -5], [-20, -6], 1.900, .42], [[-3, -20], [17, -19], [18, -5], [-5, -5], 3.700, .4]].forEach(q => { fill(c, shape(q.slice(0, 4)), alpha(at(wt, q[4]), q[5])); });
      if (fine) for (let i = 0; i < 15; i++) { const x = R.pm(13), z = R.in(-34, -9); el(c, x, z, R.in(.5, 1.200), R.in(.9, 2.200), '#ffffffb8', 0, 0, R.pm(.3)); } });
    if (S.lw) stroke(c, dome, alpha(S.ink('glass'), .75), 1.500); fill(c, dome, lin(c, -28, y - 7, 24, LEVEL + 6, '#ffffff', at(wt, 4.300), at(wt, 2.700))); if (!lod) return;
    clip(c, dome, () => { sliverOf(c, -25, LEVEL - 4, -4, y - 5, 1.900, -2, '#ffffff'); fill(c, shape([[3, y - 9], [14, LEVEL - 1], [WIDE, LEVEL - 2], [WIDE, y - 9]]), alpha(at(wt, 2.200), .5)); fill(c, shape([[14, LEVEL - 1], [WIDE, LEVEL - 2], [18, LEVEL + 9], [4, LEVEL + 10]]), alpha(at(wt, 1.700), .5)); });
    // ひび。上から胴へ続く稲妻形
    [[[-8, y - 3], [-12, -38], [-7, -32], [-13, -25], [-9, -17], [-14, -9]], [[-7, -32], [2, -28], [6, -20]], [[13, y], [16, -37], [12, -30], [19, -23], [16, -14]], [[19, -23], [26, -21]], [[-12, -38], [-22, -33], [-26, -25]]].forEach((q, i) => { line(c, q.map(p => [p[0] + .7, p[1] + .7]), alpha(at(wt, .6), .6), i % 3 ? .9 : 1.300, true); line(c, q, '#ffffffee', i % 3 ? .7 : 1.100, true); });
  }
  // ---- 割れ ---- 硝子の星形のひびと、欠けた口
  function smash(c, S, G, ink) { const R = rng(G.seed, 704), x = 13, y = -28; c.save(); c.lineJoin = 'round'; for (let i = 0; i < 7; i++) { const a = i / 7 * TAU + R.pm(.25), l = R.in(8, 15), m = [x + cos(a + .2) * l * .5, y + sin(a + .2) * l * .5], e = [x + cos(a) * l, y + sin(a) * l], q = [[x, y], m, e]; line(c, q, alpha(ink, .9), 1.500); if (S.lod) line(c, q.map(p => [p[0] - .7, p[1] - .5]), '#ffffffd8', .7); } if (S.lod) { c.strokeStyle = alpha(ink, .75); c.lineWidth = .9; c.beginPath(); for (let i = 0; i < 7; i++) { const a = i / 7 * TAU, r = 5 + (i % 2); c.lineTo(x + cos(a) * r, y + sin(a) * r); } c.closePath(); c.stroke(); } const p = shape([[8, RIM + 5], [11, RIM + 10], [15, RIM + 7.500], [18, RIM + 11.500], [20.500, RIM + 3.800]]); fill(c, p, alpha(ink, .85)); if (S.lod) line(c, [[8, RIM + 5], [11, RIM + 10], [15, RIM + 7.500], [18, RIM + 11.500], [20.500, RIM + 3.800]], '#ffffffd0', .8); c.restore(); }

  /* 水面のゆれ、沸いたときの泡と湯気、氷が割れた直後のかけら。
     state：boil＝湯。o.melt（秒）を渡すと、氷がとけた直後の浮き氷を1.6秒だけ見せる */
  function live(c, G, o = {}) {
    const S = E.skin(o), t = (o.t || 0) + G.phase, boil = S.has('boil'); if (S.plain || !S.lod) return;
    if (S.ice) { const k = t * .7 % 1, a = max(0, sin(k * PI * 2.400)) * (k < .42 ? 1 : 0), i = floor(t * .7) % 3, [x, y] = [[-24, -40], [17, -46], [7, -21]][i]; if (a > .02) { c.fillStyle = `rgba(255,255,255,${a.toFixed(3)})`; c.fill(E.starPath(x, y, 5.500 * a, 4, .2)); } return; }
    if (S.has('empty')) return; const top = pathOf(p => p.ellipse(0, LEVEL, WIDE - .6, (WIDE - .6) * TILT, 0, 0, TAU));
    clip(c, top, () => { c.lineWidth = .9; for (let i = 0; i < 2; i++) { const k = (t * (boil ? .9 : .24) + i / 2) % 1, r = 4 + k * (WIDE - 4); c.strokeStyle = `rgba(255,255,255,${(sin(k * PI) * .55).toFixed(3)})`; c.beginPath(); c.ellipse(i * 5 - 2, LEVEL, r, r * TILT, 0, 0, TAU); c.stroke(); } });
    // 底の光の網
    c.save(); c.lineWidth = 1; c.lineCap = 'round'; for (let i = 0; i < 4; i++) { const x = -12 + i * 8 + sin(t * .9 + i * 1.700) * 2.500, y = -11.500 + sin(t * .7 + i * 2.300) * 1.300; c.strokeStyle = `rgba(226,255,255,${(.22 + .2 * sin(t * 1.300 + i * 2)).toFixed(3)})`; c.beginPath(); c.moveTo(x - 4, y); c.quadraticCurveTo(x, y - 2.200, x + 4.500, y + .3); c.stroke(); } c.restore();
    if (boil) { for (let i = 0; i < 14; i++) { const k = (t * (.7 + i % 4 * .12) + i * .271) % 1, x = sin(i * 2.390) * 22 * (.55 + k * .4) + sin(t * 3 + i) * 1.200, y = lerp(-9, LEVEL + 1, k), r = .8 + k * 1.500 + i % 3 * .3; el(c, x, y, r, r, `rgba(255,255,255,${(.2 + .25 * k).toFixed(3)})`, `rgba(255,255,255,${(.85 * min(1, k * 6)).toFixed(3)})`, .7); } if (!o.calm) for (let i = 0; i < 5; i++) E.wisp(c, -18 + i * 9, LEVEL - 9, 34, (t * .42 + i * .37) % 1, 3.200, t, i, '255,255,255', .62); }
    const m = o.melt; if (m != null && m < 1.600) { const k = 1 - m / 1.600, r = k * 8; [[-10, 0], [7, 2], [16, -2]].forEach(([x, y], i) => { const q = r * (1 - i * .18), z = LEVEL + y + sin(t * 3 + i) * .8, p = shape([[x - q, z], [x - q * .5, z - q * .5], [x + q * .7, z - q * .45], [x + q, z + q * .1], [x + q * .3, z + q * .42]]); stroke(c, p, '#2c6a9a90', 1); fill(c, p, '#f2fdff'); }); }
  }
  const anchors = () => ({ mouth: [0, RIM], water: [0, LEVEL], center: [0, -30], bottom: [0, FOOT], rimL: [-NECK, RIM], rimR: [NECK, RIM] });
  // 透ける範囲。凍ると透けなくなるので、空の並びを返す
  const clear = (G, o = {}) => { const S = E.skin(o); if (S.plain || S.ice) return []; const q = []; for (let i = 0; i <= 8; i++) { const y = lerp(RIM + 9, -12, i / 8); q.push([y < -30 ? half(y) - 3 : sqrt(max(0, 1 - ((y + 30) / 26) ** 2)) * (BELLY - 3), y]); } return [...q, ...q.slice().reverse().map(([x, y]) => [-x, y])]; };
  A.kinds.bowl = { id: 'bowl', name: '硝子の水鉢', set: 'e', crafted: true, size: [74, 60], shape: shapeOf, draw, live, anchors, clear, box: G => G.box, seeds: [1, 2], states: { normal: '水が入っている', empty: '空', ice: '凍った', boil: '湯がわいた', 'empty+hurt': '氷ごと割れた' } };
})(ObjectArt);
