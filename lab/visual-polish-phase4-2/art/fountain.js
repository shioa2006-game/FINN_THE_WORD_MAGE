/* 噴水（学院の中庭）。学院の石灰岩でできた二段の水盤。
   下の水盤の胴に、六つの塔の色をはめた菱形。上の貝の皿から、六つの筋が落ちる（六つの声で歌う噴水）。

   状態の見分け方
     動く   … てっぺんから水が上がり、皿の六つの口から落ち、落ちた所に波紋
     止まる … 水はあるが、筋が消えて水面が鏡になる（塔の色と空が映る）
     空     … 水盤の底、水位の跡、底の栓と願いごとの硬貨が見える
     白     … 石も菱形も色を失う。水のしぶきの跡だけが、音もなく回る
     凍る   … 筋がそのまま氷の柱と冠になる。水面は厚い氷、縁に霜、皿につらら */
(A => {
  'use strict';
  const V = A.vivid, M = A.matter, { rng, clamp, lerp, mix, alpha, pathOf, fill, stroke, clip, sliver, TAU } = A, { el, line, shape, at, lin, lathe, barrelLight, rivet } = M, { sin, cos, PI, max, min, abs, floor, sqrt } = Math, C = A.frost.COLD;
  const F = .186, COPE = { y: -52, rx: 105 }, IN = 91, LEVEL = -46, WR = 89, LIP = { y: -102, rx: 47 }, TOP = -143;
  const TOWER = [['#7e1f35', '#d8455a', '#ff9d94'], ['#1f3f8c', '#3f7fe0', '#a6d6ff'], ['#4b2a80', '#8a5cd0', '#d6b8ff'], ['#17614f', '#2fae84', '#a8f0c8'], ['#8a5216', '#eeae33', '#fff0a0'], ['#7a1d5c', '#d14b92', '#ffb4d6']]; // 六つの塔の屋根の色
  const wall = (th, v) => { const r = v < .5 ? lerp(101, 96, A.ramp ? sin(v * PI) : v * 2) : lerp(96, 100, (v - .5) * 2), y = lerp(-44, -12, v); return [sin(th) * r, y + cos(th) * r * F]; };
  const shapeOf = A.memo(seed => {
    // 皿の六つの口と、落ちる所。a は皿のまわりの角度
    const falls = [0, 1, 2, 3, 4, 5].map(i => { const a = (i + .06) / 6 * TAU, s = sin(a), k = cos(a); return { a, back: s < -.1, q: Array.from({ length: 13 }, (_, j) => { const u = j / 12, w = u * u; return [k * LIP.rx * (1 + .43 * u ** .8 + .02), lerp(LIP.y + 1 + s * LIP.rx * F, LEVEL + s * WR * F * .7, .1 * u + .9 * w), lerp(7.5, 4.6, u)]; }), hit: [k * LIP.rx * 1.45, LEVEL + s * WR * F * .7] }; });
    // てっぺんの冠。上がって皿に落ちる
    const crown = [0, 1, 2, 3, 4, 5].map(i => { const a = (i + .5) / 6 * TAU, s = sin(a), k = cos(a); return { a, back: s < 0, q: Array.from({ length: 12 }, (_, j) => { const u = j / 11, y1 = LIP.y - 1 + s * 5; return [k * 35 * u, lerp(TOP, y1, u) - 4 * 19 * u * (1 - u) - (1 - u) * 2, lerp(3.4, 2.8, u)]; }), hit: [k * 35, LIP.y - 1 + s * 5] }; });
    const pool = V.arc(0, LEVEL, WR, WR * F, 0, TAU, 44).slice(0, 44), dish = V.arc(0, LIP.y + .6, 41, 41 * F, 0, TAU, 26).slice(0, 26);
    return { seed, falls, crown, pool, dish, box: { x0: -118, x1: 146, y0: -172, y1: 24 } };
  });
  const stem = lathe([[-88, 9], [-84, 11], [-81, 7.5], [-70, 7], [-61, 9.5], [-55, 13.5], [-50, 14], [-47, 17], [LEVEL + 1, 17.5]], 0, F);
  const bowlBody = pathOf(p => { const r = LIP.rx; p.moveTo(-r, LIP.y + 4); p.bezierCurveTo(-r + 3, LIP.y + 13, -26, LIP.y + 17, -10, LIP.y + 20); p.lineTo(10, LIP.y + 20); p.bezierCurveTo(26, LIP.y + 17, r - 3, LIP.y + 13, r, LIP.y + 4); p.ellipse(0, LIP.y + 4, r, r * F, 0, 0, PI); p.closePath(); });
  const dishTop = V.oval(0, LIP.y, LIP.rx + 1.5, (LIP.rx + 1.5) * F), dishIn = V.oval(0, LIP.y + .4, 42.5, 42.5 * F);
  const finial = lathe([[TOP + 4, 4], [TOP + 7, 6.5], [TOP + 11, 6.5], [TOP + 14, 4.4], [-119, 4.6], [-112, 7], [-106, 9.5], [-102, 11]], 0, F);
  // 上の皿と柱に隠れる所。奥の筋はここを抜いて描く
  const frontMask = pathOf(p => { p.rect(-140, -190, 280, 220); p.addPath(stem); p.addPath(bowlBody); p.addPath(dishTop); });

  function draw(c, G, o = {}) {
    const S = M.skin(o), st = V.words(o.state), { lod, lw } = S, s = S('lime'), g = S('brass'), ink = S.line('stone'), R = rng(G.seed, 4201), ice = S.ice, dry = st.has('dry') && !ice, hard = S.stone && !dry; S.st = st;
    if (!S.up && S.role !== 'none') { for (const [x, w, a] of [[26, 118, .13], [18, 114, .16], [8, 111, .2]]) el(c, x, -2, w, 22, alpha('#3a2348', a)); }
    // ---- 台座 ---- 二段の踏み石
    for (const [y, r, h, v] of [[-9, 108, 9, 3.1], [-16, 102, 7, 3.4]]) { const p = lathe([[y, r], [y + h, r]], 0, F); if (lw) stroke(c, p, ink, lw * 1.05); c.fillStyle = barrelLight(c, -r, r, s, 'matte', -.35); c.fill(p); const t = V.oval(0, y, r, r * F); fill(c, t, lin(c, -r, 0, r, 0, at(s, v + 1.2), at(s, v + .7), at(s, v - .7)));
      if (lod) { c.strokeStyle = alpha(at(s, 5), .8); c.lineWidth = .9; c.beginPath(); c.ellipse(0, y + .5, r - .6, (r - .6) * F, 0, .25, PI - .25); c.stroke(); for (let i = 0; i < 9; i++) { const a = PI * (i + .5 + R.pm(.16)) / 9, x = cos(a) * r, yy = y + sin(a) * r * F; line(c, [[x, yy + .6], [x, yy + h - .4]], alpha(at(s, 1), .7), .9); line(c, [[x + .8, yy + .8], [x + .8, yy + h - .6]], alpha(at(s, 4.7), .6), .5); } } }
    // ---- 下の水盤の胴 ----
    const body = pathOf(p => { const L = []; for (let i = 0; i <= 10; i++) L.push(wall(-PI / 2, i / 10)); p.moveTo(...L[0]); A.along(p, L); p.ellipse(0, -12, 100, 100 * F, 0, PI, 0, true); A.along(p, L.map(([x, y]) => [-x, y]).reverse()); p.ellipse(0, -44, 101, 101 * F, 0, 0, PI); p.closePath(); });
    if (lw) stroke(c, body, ink, lw); c.fillStyle = barrelLight(c, -101, 101, s, 'matte', .3); c.fill(body);
    clip(c, body, () => { c.fillStyle = lin(c, 0, -30, 0, 8, alpha(at(s, .6), .5), alpha(at(s, .6), 0), alpha(at(s, 1), .3)); c.fillRect(-110, -60, 220, 80); if (!lod) return; V.grain(c, R, { x0: -100, x1: 100, y0: -28, y1: 8 }, 90, [alpha(at(s, 4.8), .34), alpha(at(s, 1.2), .2), alpha(at(s, 3.8), .3)], 1);
      // 縦の柱形で、六つの面に分ける
      for (const d of [-78, -52, -26, 0, 26, 52, 78]) { const a = d * PI / 180, w = .028, q = [wall(a - w, .08), wall(a + w, .08), wall(a + w, .96), wall(a - w, .96)]; fill(c, shape(q), alpha(at(s, 4.3 - (d + 60) * .012), .95)); line(c, [q[1], q[2]], alpha(at(s, .9), .75), .9); line(c, [q[0], q[3]], alpha(at(s, 5), .7), .7); } });
    // 六つの菱形。金の枠に、塔の色の七宝
    [-65, -39, -13, 13, 39, 65].forEach((d, i) => { const a = d * PI / 180, k = .118, pt = (u, v) => wall(a + u * k, .5 + v * .4), q = m => [pt(0, -m), pt(m, 0), pt(0, m), pt(-m, 0)], t = TOWER[i], tint = S.pale ? ['#aaa6c4', '#dcdaea', '#ffffff'] : S.stone ? [at(s, 1.4), at(s, 2.9), at(s, 4.6)] : ice ? t.map((h, j) => mix(h, ['#28588f', '#8cc8e6', '#e8fbff'][j], .3)) : t;
      c.save(); c.translate(.8, 1.5); fill(c, shape(q(1.22)), alpha(at(s, .2), .5)); c.restore(); stroke(c, shape(q(1.12)), ink, 1.7); fill(c, shape(q(1.14)), lin(c, ...pt(-1, -1), ...pt(1, 1), at(g, 4.9), at(g, 3.3), at(g, 1.6))); fill(c, shape(q(.8)), at(g, .8)); fill(c, shape(q(.72)), lin(c, ...pt(0, -.7), ...pt(0, .7), tint[1], tint[0]));
      if (lod) { fill(c, shape([pt(0, -.72), pt(0, 0), pt(-.72, 0)]), alpha(tint[2], .75)); fill(c, shape([pt(0, .72), pt(.72, 0), pt(0, 0)]), alpha(tint[0], .55)); const [x, y] = pt(-.22, -.3); el(c, x, y, 1.1, 1.5, '#ffffffd8'); } });
    // ---- 縁石 ---- 厚みと、放射状の目地
    const cope = lathe([[COPE.y, COPE.rx], [COPE.y + 9, COPE.rx - 1]], 0, F); c.save(); c.translate(0, 3.6); fill(c, pathOf(p => { p.ellipse(0, COPE.y + 8, COPE.rx - 3, (COPE.rx - 3) * F, 0, 0, PI); p.ellipse(0, COPE.y + 5, COPE.rx - 3, (COPE.rx - 3) * F, 0, PI, 0, true); }), alpha(at(s, 0), .4)); c.restore(); if (lw) stroke(c, cope, ink, lw * 1.05); c.fillStyle = barrelLight(c, -COPE.rx, COPE.rx, s, 'matte', .25); c.fill(cope);
    const top = V.oval(0, COPE.y, COPE.rx, COPE.rx * F), inn = V.oval(0, COPE.y + .6, IN, IN * F); fill(c, top, lin(c, -90, -8, 90, 8, at(s, 4.9), at(s, 4.4), at(s, 3.3)));
    if (lod) { const N = 18; for (let i = 0; i < N; i++) { const a = (i + .5) / N * TAU + R.pm(.04), x0 = cos(a) * IN, y0 = COPE.y + sin(a) * IN * F, x1 = cos(a) * COPE.rx, y1 = COPE.y + sin(a) * COPE.rx * F; line(c, [[x0, y0], [x1, y1]], alpha(at(s, 1.6), .8), .9); if (sin(a) > 0) { line(c, [[x1, y1], [x1 * .992, y1 + 8.6]], alpha(at(s, 1.1), .85), 1); line(c, [[x1 + 1, y1 + .4], [x1 * .992 + 1, y1 + 8]], alpha(at(s, 5), .55), .6); } }
      c.strokeStyle = alpha(at(s, 5), .95); c.lineWidth = 1.2; c.beginPath(); c.ellipse(0, COPE.y + .5, COPE.rx - .8, (COPE.rx - .8) * F, 0, .15, PI - .1); c.stroke(); for (let i = 0; i < 5; i++) { const a = R.in(.4, PI - .4); V.nick(c, cos(a) * COPE.rx, COPE.y + sin(a) * COPE.rx * F, R.in(1.6, 3.2), R.in(1.6, 2.8), s, 3); } }
    // ---- 水盤の中 ----
    fill(c, inn, at(s, .8)); clip(c, inn, () => { c.fillStyle = lin(c, -IN, 0, IN, 0, at(s, 1), at(s, 1.9), at(s, 2.6)); c.fillRect(-IN, COPE.y - 20, IN * 2, 22); if (dry || S.pale) floor_(c, S, s, R); else if (ice) V.icing(c, S, G.pool, R, { thick: 3, plates: 15, cracks: 6 }); else pool(c, S, G, R, hard, st);
      c.strokeStyle = alpha(at(s, 0), .55); c.lineWidth = 2.4; c.beginPath(); c.ellipse(0, COPE.y + 1.2, IN, IN * F, 0, PI, TAU); c.stroke(); });
    if (lw) stroke(c, inn, alpha(ink, .8), 1.2);
    if (ice) V.rime(c, R, V.arc(0, COPE.y - .6, IN + 6, (IN + 6) * F, PI + .12, TAU - .12, 20), 3);
    // ---- 奥の筋（凍った・石になった） ----
    if (ice || hard) { c.save(); c.clip(frontMask, 'evenodd'); G.falls.filter(f => f.back).forEach((f, i) => pillar(c, S, f.q, rng(G.seed, 4210 + i), 1.15)); G.crown.filter(f => f.back).forEach((f, i) => pillar(c, S, f.q, rng(G.seed, 4220 + i), 1.35)); c.restore(); }
    column(c, S, G, s, g, ink, R, dry || S.pale, hard);
    if (ice || hard) { G.falls.filter(f => !f.back).forEach((f, i) => pillar(c, S, f.q, rng(G.seed, 4230 + i), 1.4)); G.crown.filter(f => !f.back).forEach((f, i) => pillar(c, S, f.q, rng(G.seed, 4240 + i), 1.5)); }
    if (ice) rime(c, S, G, R);
    if (st.has('vine') || st.has('bloom')) ivy(c, S, G, st, R);
    if (S.wet && !ice && !dry && !hard && lod) for (const [a, l] of [[.5, 7], [1.05, 5], [1.7, 8], [2.5, 6]]) { const x = cos(a) * COPE.rx, y = COPE.y + sin(a) * COPE.rx * F; line(c, [[x, y + 1], [x * .995, y + l]], alpha('#dff6ff', .75), 1.1); }
    if (S.hurt) M.crack(c, rng(G.seed, 4205), -34, -26, -48, 6, 3, s);
  }
  // 水のある水盤。止まったときは、空と塔の色を映す鏡
  function pool(c, S, G, R, hard, st) {
    const w = S('aqua'), p = V.oval(0, LEVEL, WR, WR * F), b = { x0: -WR, x1: WR, y0: LEVEL - WR * F, y1: LEVEL + WR * F }, run = st.has('run'); V.water(c, S, p, b, R, { streaks: run ? 8 : 4, far: run ? 3.6 : 4.2, near: run ? 1.9 : 2.5 });
    if (!S.lod) return; clip(c, p, () => {
      // 柱の映り込み
      c.fillStyle = alpha(at(S('lime'), 1.8), hard ? .2 : .42); c.beginPath(); c.moveTo(-15, LEVEL + 2); c.quadraticCurveTo(-9, LEVEL + 9, -12, LEVEL + 18); c.lineTo(12, LEVEL + 18); c.quadraticCurveTo(9, LEVEL + 9, 15, LEVEL + 2); c.fill();
      if (hard) { for (const f of G.falls) for (let i = 1; i < 4; i++) { c.strokeStyle = alpha(at(w, 5), .8); c.lineWidth = 1.5; c.beginPath(); c.ellipse(f.hit[0], f.hit[1], i * 7, i * 7 * F, 0, 0, TAU); c.stroke(); c.strokeStyle = alpha(at(w, .8), .75); c.lineWidth = 1.2; c.beginPath(); c.ellipse(f.hit[0], f.hit[1] + 1.4, i * 7, i * 7 * F, 0, 0, TAU); c.stroke(); } return; }
      if (!run) { // 筋が消えると、雲と空がそのまま映る
        for (const [x, y, k] of [[-48, 5, 1.15], [40, -3, .9]]) { for (const [dx, dy, r] of [[-15, .2, 5], [-7, 1.2, 7.4], [3, 1.6, 8.6], [13, .8, 6.2], [21, 0, 3.8]]) el(c, x + dx * k, LEVEL + y + dy * k, r * k * 1.3, r * k * .34, '#f4fdff'); el(c, x + 2, LEVEL + y - 1.6 * k, 27 * k, 1.9 * k, alpha(at(w, 3.9), 1)); } V.glint(c, 8, LEVEL + 12.5, 34, 1, '#ffffffc8'); }
      for (const [x, y, r, k] of [[-58, 5, .4, 0], [31, 10, -.3, 1], [62, -4, .9, 2]]) V.petal(c, x, LEVEL + y, 3.1, r, k); });
  }
  V.petal = V.petal || ((c, x, y, r, a, k) => { c.save(); c.translate(x, y); c.rotate(a); el(c, .5, .9, r, r * .42, '#1c4a7c55'); el(c, 0, 0, r, r * .42, ['#ffd3de', '#fff3c4', '#d9ecff'][k % 3], '#8a4a6a99', .5); c.restore(); });
  // 空の水盤。水位の跡、底の目地、栓、硬貨
  function floor_(c, S, s, R) {
    const y = -36, r = 84, a = S('aqua'); fill(c, V.oval(0, y, r, r * F), lin(c, -r, 0, r, 0, at(s, 2.1), at(s, 3), at(s, 3.4))); if (!S.lod) return;
    const p = V.oval(0, y, r, r * F); clip(c, p, () => { for (const k of [.36, .68]) { c.strokeStyle = alpha(at(s, 1.2), .6); c.lineWidth = 1; c.beginPath(); c.ellipse(0, y, r * k, r * k * F, 0, 0, TAU); c.stroke(); } for (let i = 0; i < 14; i++) { const a0 = i / 14 * TAU, k = i % 2 ? .36 : .68; line(c, [[cos(a0) * r * k, y + sin(a0) * r * k * F], [cos(a0) * r, y + sin(a0) * r * F]], alpha(at(s, 1.2), .55), .9); }
      if (S.pale) return; c.save(); c.translate(0, y + 2); c.scale(1, F); const g = c.createRadialGradient(0, 0, 8, 0, 0, 64); g.addColorStop(0, alpha(at(a, .6), .5)); g.addColorStop(.7, alpha(at(a, 1), .24)); g.addColorStop(1, alpha(at(a, 1), 0)); c.fillStyle = g; c.fillRect(-70, -70, 140, 140); c.restore();
      for (const [x, d, k] of [[-52, -8, 0], [-34, -11, 0], [30, -10, 1], [46, -8, 0], [57, -5, 1], [-64, -4, 1], [38, -5, 0]]) { el(c, x + .5, y + d + .8, 3, 1.2, '#2a1c3888'); el(c, x, y + d, 2.8, 1.15, k ? '#e8edf2' : '#f6c94f', '#6b4528', .6); el(c, x - .7, y + d - .3, 1, .4, '#fffbe2'); } });
    // 水位の跡。二本の線と、残った苔
    for (const [k, w, h] of [[-4, 1.4, '#6d8f86'], [-1.2, .8, '#8fae9a']]) { c.strokeStyle = alpha(S.pale ? '#bdb9d6' : S.stone ? at(s, 1.5) : h, .8); c.lineWidth = w; c.beginPath(); c.ellipse(0, COPE.y + 8 + k, IN - 2, (IN - 2) * F, 0, PI * 1.03, PI * 1.97); c.stroke(); }
    if (!S.pale) for (let i = 0; i < 7; i++) { const u = PI * (1.1 + i * .13 + R.pm(.03)); V.moss(c, R, cos(u) * 85, COPE.y + 9 + sin(u) * 85 * F, 6, 3, S('moss'), 4); }
  }
  // 柱・貝の皿・てっぺんの飾り
  function column(c, S, G, s, g, ink, R, empty, hard) {
    const { lod, lw } = S, ice = S.ice; if (lw) stroke(c, stem, ink, lw); c.fillStyle = barrelLight(c, -16, 16, s, 'matte', .2); c.fill(stem);
    clip(c, stem, () => { if (!lod) return; c.fillStyle = lin(c, 0, -90, 0, -70, alpha(at(s, 0), .55), alpha(at(s, 0), 0)); c.fillRect(-20, -92, 40, 24); for (let i = -3; i <= 3; i++) { const k = i / 3.4, q = [[-80, 7.4], [-70, 6.8], [-61, 9.3], [-55, 13]].map(([y, r]) => [sin(k * 1.3) * r, y + cos(k * 1.3) * r * F]); line(c, q, alpha(at(s, .9), .6), .9, true); line(c, q.map(p => [p[0] + .9, p[1]]), alpha(at(s, 5), .5), .55, true); } if (!empty && !ice && !hard) { c.fillStyle = alpha(at(S('aqua'), 1), .4); c.fillRect(-20, -51, 40, 10); } });
    M.hoop(c, 0, -57, -53.5, 13.4, 14.2, g, { lod, sag: F, line: ink, lw: 1.1, shade: .35 });
    // 皿の裏。六つの溝を持つ貝
    if (lw) stroke(c, bowlBody, ink, lw); c.fillStyle = barrelLight(c, -LIP.rx, LIP.rx, s, 'matte', 0); c.fill(bowlBody);
    clip(c, bowlBody, () => { c.fillStyle = lin(c, 0, LIP.y + 6, 0, LIP.y + 24, alpha(at(s, .4), 0), alpha(at(s, .4), .62)); c.fillRect(-50, LIP.y, 100, 32); if (!lod) return; for (let i = -5; i <= 5; i++) { const k = i / 5.6, x = sin(k * PI / 2) * LIP.rx, y = LIP.y + 5 + cos(k * PI / 2) * LIP.rx * F, q = [[x, y], [x * .74, lerp(y, LIP.y + 22, .62)], [x * .2, LIP.y + 24]]; line(c, q, alpha(at(s, .8), .7), 1.2, true); line(c, q.map(p => [p[0] + 1.1, p[1] + .2]), alpha(at(s, 5), .6), .8, true); } });
    if (lw) stroke(c, dishTop, ink, lw); fill(c, lathe([[LIP.y, LIP.rx + 1.5], [LIP.y + 4, LIP.rx + .6]], 0, F), barrelLight(c, -LIP.rx, LIP.rx, s, 'matte', .5)); fill(c, dishTop, lin(c, -45, 0, 45, 0, at(s, 5), at(s, 4.4), at(s, 3.4)));
    fill(c, dishIn, empty ? lin(c, -40, 0, 40, 0, at(s, 1.4), at(s, 2.6)) : at(S('aqua'), 1)); if (lod) { c.strokeStyle = alpha(ink, .7); c.lineWidth = .9; c.stroke(dishIn); }
    if (!empty) clip(c, dishIn, () => { if (ice) V.icing(c, S, G.dish, R, { thick: 1.4, plates: 5, cracks: 2 }); else V.water(c, S, V.oval(0, LIP.y + .8, 42, 42 * F), { x0: -42, x1: 42, y0: LIP.y - 7, y1: LIP.y + 9 }, R, { streaks: 4, far: 4, near: 2.6 }); });
    // 六つの口。小さな金の舌
    G.falls.forEach(f => { if (f.back) return; const x = cos(f.a) * LIP.rx * 1.02, y = LIP.y + 1 + sin(f.a) * LIP.rx * F; el(c, x, y + 1.2, 4.6, 2.5, at(g, 1.2), ink, 1); el(c, x, y + .5, 4, 1.8, at(g, 3.6)); el(c, x - 1, y, 1.8, .7, at(g, 5)); });
    // てっぺん。校章の盾と、金のつぼみ
    if (lw) stroke(c, finial, ink, lw); c.fillStyle = barrelLight(c, -11, 11, s, 'matte', .4); c.fill(finial); if (lod) for (const y of [-112, -106]) { c.strokeStyle = alpha(at(s, 1), .65); c.lineWidth = .9; c.beginPath(); c.ellipse(0, y, y < -110 ? 7 : 9.5, 1.7, 0, .1, PI - .1); c.stroke(); }
    M.hoop(c, 0, TOP + 7, TOP + 11, 6.7, 6.7, g, { lod, sag: F, line: ink, lw: 1.1 }); const bud = pathOf(p => { p.moveTo(-5.4, TOP + 7); p.bezierCurveTo(-7, TOP + 2, -3, TOP - 1, -2.2, TOP - 4); p.lineTo(2.2, TOP - 4); p.bezierCurveTo(3, TOP - 1, 7, TOP + 2, 5.4, TOP + 7); p.closePath(); }); if (lw) stroke(c, bud, ink, 1.8); fill(c, bud, barrelLight(c, -6, 6, g, 'metal')); el(c, 0, TOP - 4, 2.2, .8, at(g, .8)); M.crest(c, S, 0, -120, .78);
  }
  // 固まった水の筋。氷なら透ける青、石なら波の形のままの石
  function pillar(c, S, q, R, k) {
    const ice = S.ice, w = ice ? [C.line, C.deep, C.mid, C.pale, '#eefcff', C.white] : S('aqua'), n = q.length, f = q.map(([x, y, r], i) => [x + R.pm(.5), y, r * k * (1 + (i / n) ** 3 * .9) * R.in(.86, 1.16)]), p = V.ribbon(f); stroke(c, p, alpha(ice ? C.line : S.line('stone'), .8), 1.6); const x0 = q[0][0] - 6, x1 = q[n - 1][0] + 6; fill(c, p, lin(c, min(x0, x1) - 3, 0, max(x0, x1) + 3, 0, at(w, 4.8), at(w, 3.1), at(w, 1.9), at(w, 3.7)));
    if (ice && q[n - 1][1] > -80) { const [x, y] = q[n - 1], m = V.closed([[x - 11, y + 1.6], [x - 7, y - 3.4], [x - 2.4, y - 6.4], [x + 3, y - 5.6], [x + 7.4, y - 2.6], [x + 11, y + 1.4], [x + 5, y + 3.8], [x - 5, y + 3.8]]); stroke(c, m, alpha(C.line, .5), 1); fill(c, m, lin(c, x - 10, y - 6, x + 10, y + 4, '#ffffff', '#cdeefa', '#8fcbe8')); }
    if (!S.lod) return; clip(c, p, () => { for (let i = 0; i < 3; i++) line(c, f.map(([x, y, r]) => [x + (i - 1) * r * .26 + R.pm(.4), y]), alpha(at(w, i === 1 ? 5 : 1.6), i === 1 ? .9 : .5), i === 1 ? 1.2 : .8, true); }); if (ice) { const m = f[floor(n * .55)]; for (const j of [3, 5, 7, 9]) if (f[j] && R() < .75) V.drips(c, [[f[j][0] + R.pm(1.5), f[j][1] + 1, R.in(4, 9), R.in(.8, 1.4)]]); void m; }
  }
  function rime(c, S, G, R) {
    const e = (r, y, a0, a1, n) => V.arc(0, y, r, r * F, a0, a1, n); V.rime(c, R, e(COPE.rx - 4, COPE.y + .4, PI - .12, .12, 20), 4.4); V.rime(c, R, e(LIP.rx, LIP.y + .8, PI - .1, .1, 12), 3); V.rime(c, R, e(107, -8.5, PI - .3, .3, 16), 2.4, { shade: .4 });
    const list = []; for (let i = 0; i < 15; i++) { const a = lerp(.16, PI - .16, (i + R.in(.2, .8)) / 15); list.push([cos(a) * (COPE.rx - 1), COPE.y + 8 + sin(a) * COPE.rx * F, R.in(4, 12), R.in(1, 1.8)]); } for (let i = 0; i < 9; i++) { const a = lerp(.1, PI - .1, (i + R.in(.2, .8)) / 9); list.push([cos(a) * LIP.rx, LIP.y + 5 + sin(a) * LIP.rx * F, R.in(7, 17), R.in(1.1, 2)]); } V.drips(c, list);
    // 噴き上げのまま固まった、てっぺんの氷の花
    for (let i = 0; i < 7; i++) { const a = -PI / 2 + (i - 3) * .42, l = 18 - abs(i - 3) * 3.2, x = cos(a) * l, y = TOP - 3 + sin(a) * l, p = shape([[0 - sin(a) * 1.8, TOP - 3 + cos(a) * 1.8], [x * .7 - sin(a) * 2.2, TOP - 3 + sin(a) * l * .7 + cos(a) * 2.2], [x, y], [x * .7 + sin(a) * 2.2, TOP - 3 + sin(a) * l * .7 - cos(a) * 2.2], [sin(a) * 1.8, TOP - 3 - cos(a) * 1.8]]); stroke(c, p, alpha(C.line, .7), 1.2); fill(c, p, lin(c, 0, TOP, x, y, '#a9def2', '#ffffff')); }
  }
  // 草の魔法。縁石と柱をつたう蔦、水ぎわの花
  function ivy(c, S, G, st, R) { const bloom = st.has('bloom'), e = (a0, a1) => V.arc(0, COPE.y + 3, COPE.rx, COPE.rx * F, a0, a1, 12); V.ivy(c, S, e(PI * .99, PI * .56), R, { bloom, r: 6 }); V.ivy(c, S, e(PI * .4, PI * .03), R, { bloom, r: 6 }); V.ivy(c, S, [[-15, -49], [-7, -58], [7, -66], [5, -74], [-6, -80], [-14, -88]], R, { bloom, r: 4.2, hang: 0 }); V.ivy(c, S, V.arc(0, LIP.y + 3, LIP.rx, LIP.rx * F, PI * .9, PI * .56, 6), R, { bloom, r: 4.2, hang: 18 }); }

  // ---- 動く所 ----
  function live(c, G, o = {}) {
    const S = M.skin(o), st = V.words(o.state), t = o.calm ? 1.7 : (o.t || 0); if (!S.lod && !st.has('run')) return;
    if (S.ice) { V.twinkle(c, [[-70, -55, 6], [38, -47, 6.5], [0, -158, 8], [-33, -112, 5], [80, -44, 5]], t, o.calm); return; } if (S.stone) return;
    if (S.pale) { if (st.has('spin')) for (let i = 0; i < 26; i++) { const a = i / 26 * TAU + t * .55, u = (i * .381) % 1, r = 20 + u * 62, y = lerp(TOP - 6, LEVEL, u * u), z = sin(a); el(c, cos(a) * r, y + z * r * F, 1 + (z + 1) * .8, 1.3 + (z + 1), alpha(z > 0 ? '#ffffff' : '#c9c5de', .34 + .3 * (z + 1)), alpha('#8d88ad', .35), .5); } return; }
    if (st.has('dry')) return;
    const w = S('aqua'), run = st.has('run'), face = pathOf(p => { p.ellipse(0, LEVEL, WR - 1, (WR - 1) * F, 0, 0, TAU); p.addPath(stem); });
    c.save(); c.clip(face, 'evenodd');
    if (run) { G.falls.forEach((f, i) => { for (let j = 0; j < 3; j++) V.ring(c, f.hit[0], f.hit[1], 27, (t * .62 + j / 3 + i * .17) % 1, F, 1, '#ffffff', 1.7); el(c, f.hit[0], f.hit[1], 7.5 + sin(t * 9 + i) * .8, 2.1, '#ffffffb8'); }); }
    else for (let j = 0; j < 2; j++) V.ring(c, -26 + j * 58, LEVEL + 3, 40, (t * .12 + j * .5) % 1, F, .4);
    for (let i = 0; i < 7; i++) { const u = (sin(i * 12.9) * 43758.5) % 1, x = u * 74, y = LEVEL + sin(i * 2.4) * 10; V.glint(c, x + sin(t * .8 + i) * 4, y, 9 + 3 * sin(t * 1.7 + i * 2), .8, alpha('#ffffff', (run ? .5 : .32) * (.55 + .45 * sin(t * 2.1 + i * 1.7)))); }
    c.restore();
    if (run) { c.save(); c.clip(frontMask, 'evenodd'); G.falls.forEach((f, i) => { if (f.back) stream(c, w, f, t, i, .8); }); G.crown.forEach((f, i) => { if (f.back) jet(c, w, f, t, i, .75); }); c.restore(); G.falls.forEach((f, i) => { if (!f.back) stream(c, w, f, t, i, 1); });
      c.save(); c.clip(dishIn); G.crown.forEach((f, i) => { V.ring(c, f.hit[0], f.hit[1], 11, (t * .9 + i * .17) % 1, F, .9, '#ffffff', 1.2); }); c.restore();
      G.crown.forEach((f, i) => { if (!f.back) jet(c, w, f, t, i, 1); }); const h = 13 + sin(t * 8) * 1.6; el(c, 0, TOP - 4 - h * .5, 3.4, h * .62, alpha('#8fd4f0', .7)); el(c, -.6, TOP - 4 - h * .5, 1.7, h * .56, '#ffffffe8');
      for (let i = 0; i < 5; i++) { const k = (t * 1.5 + i * .2) % 1; V.drop(c, sin(i * 2.4) * 8 * k, TOP - 14 - 26 * k * (1 - k) * 2 + 8 * k, 1.6 * (1 - k * .5), sin(k * PI)); } }
    if (st.has('boil')) { for (let i = 0; i < 26; i++) { const k = (t * (.8 + i % 5 * .13) + i * .29) % 1, x = sin(i * 2.39) * 78, y = LEVEL + cos(i * 1.7) * 11; if (abs(x) < 18) continue; const r = 1 + k * 2.6; el(c, x, y - k, r, r * .72, alpha('#ffffff', .35 * (1 - k)), alpha('#ffffff', .9 * (1 - k)), .8); } if (!o.calm) for (let i = 0; i < 9; i++) V.steam(c, -72 + i * 18, LEVEL - 4, 62, (t * .36 + i * .37) % 1, 7.5, t, i, .9); }
  }
  // 皿の口から落ちる筋。根元は一枚の布、途中で細り、下で粒にほどける
  function stream(c, w, f, t, i, a) {
    const q = f.q.map(([x, y, r], j) => [x + sin(t * 7 - j * .8 + i) * .45 * j / 12, y, r * (1 + sin(t * 11 - j * 1.3 + i * 2) * .1)]), p = V.ribbon(q), top = q[0][1], low = q[12][1]; stroke(c, p, alpha('#2d7fb8', .55 * a), 1.2); fill(c, p, lin(c, 0, top, 0, low, alpha('#d9f7ff', .92 * a), alpha('#8fd5f0', .8 * a), alpha('#e6fbff', .9 * a)));
    c.save(); c.setLineDash([9, 5, 4, 7]); c.lineCap = 'round'; for (const [d, col, k, v] of [[-.24, '#ffffff', 1.4, 150], [.2, '#ffffff', .9, 190], [.02, at(w, 2.2), .8, 170]]) { c.lineDashOffset = -t * v - i * 9; c.strokeStyle = alpha(col, .85 * a); c.lineWidth = k; c.beginPath(); smoothTo(c, q.map(([x, y, r]) => [x + d * r, y])); c.stroke(); } c.restore();
    const [x, y] = f.hit; for (let j = 0; j < 5; j++) { const k = (t * 1.9 + j * .21 + i * .13) % 1, d = j - 2; V.drop(c, x + d * 4.4 * k, y - (10 + abs(sin(j * 3 + i)) * 8) * 4 * k * (1 - k) * .55, 1.5 * (1 - k * .55), a * (1 - k * k)); }
  }
  const smoothTo = (c, q) => { c.moveTo(q[0][0], q[0][1]); A.along(c, q); };
  function jet(c, w, f, t, i, a) { const p = V.ribbon(f.q); stroke(c, p, alpha('#2d7fb8', .5 * a), 1); fill(c, p, alpha('#c9f1fd', .82 * a)); c.save(); c.setLineDash([6, 4]); c.lineDashOffset = -t * 90 - i * 5; c.lineCap = 'round'; c.strokeStyle = alpha('#ffffff', .95 * a); c.lineWidth = 1.3; c.beginPath(); smoothTo(c, f.q); c.stroke(); c.restore(); const k = (t * 1.25 + i * .31) % 1, j = min(11, floor(k * 12)), [x, y] = f.q[j]; V.drop(c, x, y - 1.6, 1.4, a * sin(k * PI)); }

  const anchors = () => ({ basin: [0, -20], water: [-52, LEVEL + 4], dish: [0, LIP.y], top: [0, TOP], crest: [0, -120] });
  V.add({ id: 'fountain', name: '噴水', size: [210, 168], shape: shapeOf, draw, live, anchors, face: [0, -25, { k: 1.1, gap: 11, mouth: 9 }], box: G => G.box, states: { 'normal+run': '動いている', normal: '止まった水', dry: '空', 'pale+dry+spin': '色を失った', ice: '凍った', 'run+boil': '湯がわいた', stone: '石になった', 'run+vine+bloom': '草の魔法' } }, {
    takes: V.skins([V.own('pale'), ['stone', s => s.stone, ['stone', 'wet']], ['ice', s => s.ice, ['ice', 'wet']], ['normal', s => s.wet, ['wet']]], [['dry', s => !s.wet && !s.ice, []], ['run', s => s.wet && s.move && !s.ice && !s.stone, []], ['spin', (s, e) => e.pale && s.move && !s.stone, []], ['boil', s => s.fire, ['fire']], ['bloom', s => s.flower, ['flower']], ['vine', s => s.vine || s.plant, ['vine']]]),
    hit: 'water', why: '縁石がひざの高さで、腰かけられる。いまの登録寸法のまま', touch: [{ part: '縁石', at: [-60, -52], body: [.16, .24], use: '腰かける・手をひたす', by: 'pose' }]
  });
})(ObjectArt);
