/* 町と街道の構造物：井戸、街灯、道しるべ、カボチャの荷車。
   登録寸法は本編と同じ。大きさは配置倍率(k)で変える（街灯1.66、ほか1.34）。 */
(A => {
  'use strict';
  const { rng, clamp, lerp, mix, alpha, ramp, pathOf, fill, stroke, clip, sliver, smooth, TAU, memo } = A, M = A.matter, { skin, el, line, shape, curve, at, lin, quad, part, cross, rim, plank, camera, solid, TILT, barrelLight, lathe, hoop, rivet, plate, contact, weeds, crack, frost, sheen, write } = M;
  const { sin, cos, PI, max, min, hypot, sqrt, floor, round, abs, pow } = Math;

  /* 切り石を1つ。q は角の4点。角を落とし、上の縁に照り、下の縁に影 */
  function ashlar(c, q, cols, v, R, S) {
    const j = .5, p = q.map(([x, y]) => [x + R.pm(j), y + R.pm(j)]), n = p.length, r = .2, pts = []; for (let i = 0; i < n; i++) { const a = p[(i + n - 1) % n], b = p[i], d = p[(i + 1) % n]; pts.push([lerp(b[0], a[0], r), lerp(b[1], a[1], r)], [lerp(b[0], d[0], r), lerp(b[1], d[1], r)]); }
    const k = pathOf(g => { pts.forEach((t, i) => { if (!i) g.moveTo(...t); else if (i % 2) g.quadraticCurveTo(...p[(i - 1) / 2], ...t); else g.lineTo(...t); }); g.closePath(); }), y0 = min(...p.map(t => t[1])), y1 = max(...p.map(t => t[1])), x0 = min(...p.map(t => t[0])), x1 = max(...p.map(t => t[0]));
    c.fillStyle = lin(c, x0, y0, lerp(x0, x1, .3), y1, at(cols, v + .7), at(cols, v), at(cols, v - .7)); c.fill(k);
    if (!S.lod) return; clip(c, k, () => {
      c.save(); c.translate(.7, .9); stroke(c, k, alpha(at(cols, v + 1.7), .75), 1); c.restore(); c.save(); c.translate(-.8, -1); stroke(c, k, alpha(at(cols, v - 1.7), .6), 1.300); c.restore();
      if (S.fine) { c.fillStyle = alpha(at(cols, v - 1.200), .5); c.beginPath(); for (let i = 0; i < 3; i++) { const x = R.in(x0, x1), y = R.in(y0, y1); sliver(c, x, y, x + R.in(2, 5), y + R.pm(1.2), .5); } c.fill(); c.fillStyle = alpha(at(cols, v + 1.200), .6); c.beginPath(); for (let i = 0; i < 4; i++) { const x = R.in(x0, x1), y = R.in(y0, y1), s = R.in(.25, .55); c.moveTo(x + s, y); c.arc(x, y, s, 0, TAU); } c.fill(); if (R() < .16) { const x = R() < .5 ? x0 : x1, y = R.in(y0, y1); el(c, x, y, 2.4, 1.7, alpha(at(cols, v - 1.3), .7)); } }
    });
  }
  A.parts.ashlar = ashlar;

  // ===== 井戸 =====
  const wellShape = memo(seed => { const R = rng(seed, 301); return { seed, yaw: seed % 2 ? .27 : -.27, box: { x0: -78, x1: 78, y0: -178, y1: 18 }, anchors: { top: [0, -166], water: [0, -48], bucket: [6, -74] }, moss: R.pick([-1, 1]) }; });
  const RIM = { x: 0, y: -51, r: 53 }; // 井桁の上の輪
  function wellDraw(c, G, o = {}) {
    const S = skin(o), { lod, fine } = S, st = S('stone'), w = S('oak'), iron = S('iron'), rope = S('rope'), ink = S.line('stone'), wi = S.line('wood'), f = camera(G.yaw, 0, RIM.y + 0), drum = A.parts.drum({ y0: -48, y1: -12.500, r0: 50, r1: 52, belly: .6 });
    contact(c, S, 128, -.5, 0, 9); weeds(c, S, rng(G.seed, 302), [[-52, 2], [-44, 6], [47, 4], [54, 0], [20, 9]], 9);
    if (S.lw) stroke(c, drum.body, ink, S.lw);
    // 胴：4段の切り石。段ごとに目地をずらす
    { const R = rng(G.seed, 303), rows = 4; fill(c, drum.body, at(st, .7)); clip(c, drum.body, () => { for (let r = 0; r < rows; r++) { const n = 7 + (r % 2), t0 = r / rows + .012, t1 = (r + 1) / rows - .012, off = (r % 2 ? .5 : 0) + R.pm(.12); for (let i = -1; i <= n; i++) { const a0 = clamp(-PI / 2 + (i + off + R.pm(.08)) / n * PI + .012, -PI / 2, PI / 2), a1 = clamp(-PI / 2 + (i + 1 + off) / n * PI - .012, -PI / 2, PI / 2); if (a1 - a0 < .05) continue; const m = (a0 + a1) / 2, q = [drum(a0, t0), drum(m, t0), drum(a1, t0), drum(a1, t1), drum(m, t1), drum(a0, t1)], tint = R(), cols = tint < .18 ? st.map(h => mix(h, '#a98a78', .22)) : tint > .82 ? st.map(h => mix(h, '#6f86a8', .2)) : st; ashlar(c, q, cols, 2.700 - sin(m) * 1.350 + cos(m) * .35 + R.pm(.35) - r * .12, R, S); } }
      c.fillStyle = lin(c, 0, -46, 0, -34, alpha(at(st, 0), .75), alpha(at(st, 0), 0)); c.fillRect(-60, -50, 120, 28); c.fillStyle = lin(c, 0, -10, 0, 3, alpha(at(st, 0), 0), alpha(at(st, 0), .6)); c.fillRect(-60, -10, 120, 16); }); }
    if (lod && !S.pale && !S.burnt) { const R = rng(G.seed, 304), mc = S('moss'); for (let i = 0; i < 4; i++) { const a = G.moss * R.in(.25, 1.25), [x, y] = drum(a, R.in(.72, .98)); A.moss(c, R, x, y, R.in(6, 11), R.in(2.500, 4.500), lod, mc, .4); } }
    // 井桁の輪：天端の石。外の側面 → 天端
    const { y, r } = RIM, ring = (rr, dy = 0) => pathOf(p => p.ellipse(0, y + dy, rr, rr * TILT, 0, 0, TAU)), lip = A.parts.drum({ y0: y, y1: y + 6.500, r0: r + 1.500, r1: r + .8 });
    if (S.lw) { stroke(c, lip.body, ink, S.lw); stroke(c, ring(r + 1.500), ink, S.lw); }
    { const R = rng(G.seed, 305), n = 8; fill(c, lip.body, at(st, .8)); for (let i = 0; i < n; i++) { const a0 = -PI / 2 + i / n * PI + .012, a1 = -PI / 2 + (i + 1) / n * PI - .012, m = (a0 + a1) / 2; ashlar(c, [lip(a0, 0), lip(m, 0), lip(a1, 0), lip(a1, 1), lip(m, 1), lip(a0, 1)], st, 3.300 - sin(m) * 1.300 + R.pm(.2), R, S); }
      fill(c, ring(r + 1.500), lin(c, -r, 0, r, 0, at(st, 4.900), at(st, 4.300), at(st, 3.400))); if (lod) { for (let i = 0; i < 16; i++) { const a = (i + .5) / 16 * TAU, k = 41 / r; line(c, [[cos(a) * r * k, y + sin(a) * r * k * TILT], [cos(a) * (r + 1), y + sin(a) * (r + 1) * TILT]], alpha(at(st, 1), .75), .9); line(c, [[cos(a) * r * k + 1, y + sin(a) * r * k * TILT + .3], [cos(a) * (r + 1) + 1, y + sin(a) * (r + 1) * TILT + .3]], alpha(at(st, 5), .6), .6); } c.strokeStyle = alpha(at(st, 5), .9); c.lineWidth = .9; c.beginPath(); c.ellipse(0, y, r + .8, (r + .8) * TILT, 0, .15, PI * .98); c.stroke(); } }
    // 井戸の内側
    const hole = ring(41, .4); stroke(c, hole, at(st, .4), 1.200);
    clip(c, hole, () => {
      const dark = S.stone ? at(st, .2) : '#171430'; c.fillStyle = lin(c, 0, y - 11, 0, y + 12, mix(at(st, 1.400), dark, .35), dark); c.fillRect(-45, y - 14, 90, 30);
      if (lod) { const R = rng(G.seed, 306); for (let k = 0; k < 3; k++) { const yy = y - 6.500 + k * 3.600; c.strokeStyle = alpha(at(st, 3 - k * .8), .5); c.lineWidth = .7; c.beginPath(); c.ellipse(0, yy + 6, 40.500, 10.500, 0, PI * 1.03, PI * 1.97); c.stroke(); for (let i = 0; i < 7; i++) { const a = PI * (1.1 + .8 * (i + (k % 2 ? .5 : 0) + R.pm(.1)) / 7), x = cos(a) * 40, yv = yy + 6 + sin(a) * 10.500; line(c, [[x, yv], [x, yv + 3.200]], alpha(at(st, 2.400 - k * .7), .5), .7); } } }
      water(c, S, G, st);
      const g = lin(c, -41, 0, 41, 0, '#0c0a2099', '#0c0a2000', '#0c0a2000'); c.fillStyle = g; c.fillRect(-45, y - 14, 90, 30);
    });
    const F = frame(c, S, G, w, iron, rope, wi);
    if (S.ice) { const R = rng(G.seed, 307); frost(c, R, [[-r, y + 1, -r * .35, y + r * TILT * .94], [-r * .3, y + r * TILT * .95, r * .4, y + r * TILT * .92], [r * .45, y + r * TILT * .9, r, y + 1]], [[-r, y + 7, -r * .5, y + 7 + r * TILT * .86], [-r * .1, y + 7 + r * TILT, r * .8, y + 7 + r * TILT * .6]], 1); frost(c, R, F.ridge, F.eave, 1.100); }
  }
  // 水面。素材の側では止まった姿を描き、きらめきは live で足す
  const LEVEL = RIM.y + 3.300;
  function water(c, S, G, st) {
    const y = LEVEL, wt = S('water'), disc = pathOf(p => p.ellipse(0, y, 39, 8.700, 0, 0, TAU));
    if (S.empty || S.pale || S.burnt) { // 底まで乾いている
      const so = S('soil'); el(c, 0, y + 3, 33, 6.500, at(so, S.pale ? 2.5 : .5)); if (S.lod) { const R = rng(G.seed, 311); for (let i = 0; i < 7; i++) line(c, [[R.pm(22), y + 3 + R.pm(3)], [R.pm(22), y + 3 + R.pm(3)]], alpha(at(so, 2.200), .55), .6); el(c, 0, y - 2, 40, 9, null, alpha(at(st, 2.600), .45), 1); [[-14, 3.500, 3], [9, 5, 2.400], [17, 2.500, 1.900]].forEach(([x, d, r]) => { el(c, x, y + d, r, r * .5, at(st, 1.500)); el(c, x - r * .2, y + d - r * .2, r * .5, r * .2, at(st, 3)); }); } return; }
    if (S.ice) { fill(c, disc, lin(c, -34, y - 8, 30, y + 9, '#f2feff', '#c4ebf6', '#7fbfe0', '#a9def0')); if (S.lod) { const R = rng(G.seed, 312); line(c, [[-20, y - 4], [-6, y], [4, y - 3], [18, y + 3], [31, y + 1]], '#ffffff', 1.100); line(c, [[-6, y], [-12, y + 6], [-22, y + 5]], '#ffffffd0', .9); line(c, [[4, y - 3], [8, y - 7]], '#ffffffc0', .8); c.fillStyle = '#ffffff90'; c.beginPath(); sliver(c, -28, y - 1, -10, y - 5, 1.200); sliver(c, 6, y + 6, 22, y + 5, 1); c.fill(); for (let i = 0; i < 7; i++) { const a = R() * TAU; el(c, cos(a) * 32, y + sin(a) * 6.500, 2.500, 1, '#ffffffc0'); } } return; }
    fill(c, disc, lin(c, 0, y - 9, 0, y + 9, at(wt, 1), at(wt, 1.900), at(wt, 3), at(wt, 2.200)));
    if (!S.lod) return; clip(c, disc, () => { // 屋根と空の映りこみ
      c.fillStyle = alpha(S('tile')[2], .45); c.beginPath(); c.moveTo(-26, y - 9); c.lineTo(24, y - 9); c.lineTo(15, y - 1); c.lineTo(-15, y - .4); c.closePath(); c.fill(); c.fillStyle = alpha(at(wt, 4), .55); c.beginPath(); c.ellipse(-20, y + 4.500, 13, 2.200, .05, 0, TAU); c.ellipse(17, y + 4.800, 15, 2, -.05, 0, TAU); c.fill();
      c.fillStyle = alpha(at(wt, 5), .9); c.beginPath(); sliver(c, -32, y + 2, -16, y + 3.600, .9); sliver(c, -12, y + 6.500, 6, y + 7, .8); sliver(c, 14, y + 3, 30, y + 1.500, .8); c.fill(); });
  }
  // 柱、巻き上げ、屋根。f の原点は井桁の上の輪の中心
  function frame(c, S, G, w, iron, rope, ink) {
    const { lod, fine } = S, f = camera(G.yaw, 0, RIM.y), R = rng(G.seed, 321), lw = S.lw, X = 44, tile = S('tile');
    const box = (x0, x1, y0, y1, z0, z1, d = 0, cols = w) => { const B = solid(f, x0, x1, y0, y1, z0, z1), q = [B.top, B.side, B.front], lv = [f.lit(0, 1, 0), f.lit(B.right ? 1 : -1, 0, 0), f.lit(0, 0, 1)], wide = abs(x1 - x0) > abs(y1 - y0); if (lw) q.forEach(p => stroke(c, rim(p), ink, lw)); q.forEach((p, i) => plank(c, wide || i === 0 ? p : cross(p), cols, R, { v: lv[i] + d, lod, round: .3, knot: .25 })); return B; };
    const far = G.yaw > 0 ? 1 : -1;
    // 奥の柱 → 軸と桶 → 手前の柱 → 屋根
    const post = s => { box(s * X - 3.700, s * X + 3.700, -2, 78, -3.500, 3.500); if (lod) { const B = solid(f, s * X - 4.300, s * X + 4.300, 3, 8, -4, 4); [B.side, B.front].forEach((q, i) => plate(c, q, iron, { v: i ? 2.600 : 2, lod, ink: alpha(S.line('metal'), .8), rivets: [[.5, .5]] })); } };
    post(far); if (!S.burnt || lod) box(-X, X, 70, 76, -2.500, 2.500, -.3);
    // 巻き上げ軸：縄を巻いた丸太と、右のはずみ車
    const D = 52, [ax, ay] = f(-X, D, 0), [bx, by] = f(X, D, 0), rod = (u0, u1, r, cols, how) => { const a = [lerp(ax, bx, u0), lerp(ay, by, u0)], b = [lerp(ax, bx, u1), lerp(ay, by, u1)], p = shape([[a[0], a[1] - r], [b[0], b[1] - r], [b[0], b[1] + r], [a[0], a[1] + r]]); if (lw) { stroke(c, p, ink, lw); el(c, b[0], b[1], r * .3, r, ink, ink, lw * .7); } const g = lin(c, 0, a[1] - r, 0, a[1] + r, at(cols, 3), at(cols, 4.400), at(cols, 2.700), at(cols, 1)); el(c, a[0], a[1], r * .3, r, at(cols, 2)); c.fillStyle = g; c.fill(p); el(c, b[0], b[1], r * .3, r, at(cols, 3)); return { a, b, p, r }; };
    rod(.02, .98, 1.900, iron); const wind = rod(.17, .83, 5.200, w);
    if (lod) { clip(c, wind.p, () => { for (let i = 0; i < 4; i++) line(c, [[wind.a[0], wind.a[1] - 4 + i * 2.600], [wind.b[0], wind.b[1] - 4 + i * 2.600]], alpha(at(w, .8), .5), .6); }); }
    { const a = lerp(ax, bx, .36), b = lerp(ax, bx, .66), n = 9; for (let i = 0; i < n; i++) { const x = lerp(a, b, i / (n - 1)), yy = lerp(ay, by, .36 + .3 * i / (n - 1)); line(c, [[x - 1, yy - 6], [x + .7, yy], [x - .3, yy + 6]], S.line('wood'), 3.600, true); line(c, [[x - 1, yy - 5.800], [x + .7, yy], [x - .3, yy + 5.800]], at(rope, 3.500 - i * .12), 2.300, true); if (lod) line(c, [[x - 1.300, yy - 5], [x + .1, yy - 1.500]], at(rope, 4.800), .8, true); } }
    // 縄と桶
    const px = lerp(ax, bx, .56), py = lerp(ay, by, .56), hang = RIM.y - 17;
    line(c, [[px, py + 5], [px, hang]], S.line('wood'), 2.800); line(c, [[px, py + 5], [px, hang]], at(rope, 3.200), 1.600); if (lod) { c.strokeStyle = at(rope, 1.200); c.lineWidth = .6; c.beginPath(); for (let yy = py + 7; yy < hang; yy += 2.200) { c.moveTo(px - .8, yy); c.lineTo(px + .8, yy + 1.100); } c.stroke(); }
    bucket(c, S, px, hang + 16.500, R, w, iron);
    // 手回しの柄
    { const s = G.yaw > 0 ? 1 : 1, [hx, hy] = f(X + 9, D, 0), bend = [[bx, by], [hx, hy], [hx + 3.500, hy + 13], [hx + 11, hy + 13.500]]; void s; line(c, bend, S.line('metal'), 5); line(c, bend, at(iron, 2.300), 2.700); if (lod) line(c, bend.map(p => [p[0] - .5, p[1] - .6]), at(iron, 4.300), .8); const q = shape([[hx + 5.500, hy + 10.700], [hx + 14.500, hy + 11.200], [hx + 14.500, hy + 16.200], [hx + 5.500, hy + 15.700]]); if (lw) stroke(c, q, ink, lw * .9); fill(c, q, lin(c, 0, hy + 10, 0, hy + 17, at(w, 4.200), at(w, 3), at(w, 1.500))); }
    post(-far);
    return roof(c, S, G, f, R, w, tile, ink);
  }
  function bucket(c, S, x, y, R, w, iron) {
    const f = A.parts.drum({ y0: y - 15, y1: y - 2.500, r0: 9.200, r1: 7.400, x, sag: .26 }), ink = S.line('wood'); c.strokeStyle = S.line('metal'); c.lineWidth = 2.600; c.beginPath(); c.moveTo(x - 8.800, y - 14.500); c.quadraticCurveTo(x - 7, y - 24, x, y - 24.500); c.quadraticCurveTo(x + 7, y - 24, x + 8.800, y - 14.500); c.stroke(); c.strokeStyle = at(iron, 3); c.lineWidth = 1.200; c.stroke();
    const lid = pathOf(p => p.ellipse(x, y - 15, 9.200, 2.400, 0, 0, TAU)); if (S.lw) { stroke(c, f.body, ink, S.lw); stroke(c, lid, ink, S.lw); } A.parts.staves(c, f, w, R, S, { n: 5 }); fill(c, lid, at(w, 4)); el(c, x, y - 14.800, 7.900, 1.800, at(w, .4)); if (!S.empty && !S.burnt && !S.pale) el(c, x, y - 14.300, 7, 1.300, at(S('water'), S.ice ? 4.500 : 2.700)); A.parts.band(c, f, .16, .34, iron, S, { shade: .35 }); A.parts.band(c, f, .72, .88, iron, S, { shade: .35 });
  }
  // 屋根：手前の面に平瓦を4段。妻の三角には板、棟に丸瓦
  function roof(c, S, G, f, R, w, tile, ink) {
    const { lod, fine } = S, X = 61, X2 = 58, Y0 = 72, Y1 = 109, Z = 32, s = G.yaw < 0 ? 1 : -1, lw = S.lw, gable = [f(s * X2, Y0 + 1, Z - 1), f(s * X2, Y1 - 1, 0), f(s * X2, Y0 + 1, -Z + 1)], slope = quad([f(-X2, Y1, 0), f(X2, Y1, 0), f(X, Y0, Z), f(-X, Y0, Z)]);
    // 軒が井戸の上へ落とす影は、柱の上のほうにだけ見える
    if (lw) { stroke(c, shape(gable), ink, lw); } c.fillStyle = at(w, .8); c.fill(shape(gable)); clip(c, shape(gable), () => { const g = quad([f(s * X2, Y1, -Z), f(s * X2, Y1, Z), f(s * X2, Y0, Z), f(s * X2, Y0, -Z)]), v = f.lit(s, 0, 0); for (let i = 0; i < 6; i++) plank(c, cross(part(g, i / 6 + .008, (i + 1) / 6 - .008, 0, 1)), w, R, { v: v - .3 + R.pm(.25), lod, knot: 0 }); });
    // 妻の縁の板
    { const a = gable[0], b = gable[1], d = gable[2], bar = (p, q) => { const g = quad([[p[0], p[1] - 2.700], [q[0], q[1] - 2.700], [q[0], q[1] + 2.700], [p[0], p[1] + 2.700]]); if (lw) stroke(c, rim(g), ink, lw); plank(c, g, w, R, { v: s > 0 ? 2.500 : 3.800, lod, knot: 0 }); }; bar(d, b); bar(a, b); }
    const under = quad([f(-X, Y0, Z), f(X, Y0, Z), f(X, Y0 - 3.500, Z), f(-X, Y0 - 3.500, Z)]); if (lw) { stroke(c, rim(slope), ink, lw); stroke(c, rim(under), ink, lw); } plank(c, under, w, R, { v: 2.300, lod, knot: 0 });
    fill(c, rim(slope), at(tile, .6));
    const rows = 4, v = f.lit(0, .75, .66), n = 11; clip(c, rim(slope), () => { for (let r = 0; r < rows; r++) for (let i = -1; i <= n; i++) {
      const u0 = (i + (r % 2 ? .5 : 0)) / n, u1 = u0 + 1 / n, w0 = r / rows, w1 = (r + 1) / rows + .035, a = slope(u0 + .004, w0), b = slope(u1 - .004, w0), d = slope(u1 - .004, w1), e = slope(u0 + .004, w1), m = [(d[0] + e[0]) / 2, (d[1] + e[1]) / 2 + 2.300], q = R(), k = v + R.pm(.5) - (u0 - .4) * .8 + (q > .9 ? -.7 : 0), cols = q < .14 && !S.stone && !S.pale ? tile.map(h => mix(h, '#8a5a78', .28)) : tile;
      const p = pathOf(g => { g.moveTo(...a); g.lineTo(...b); g.lineTo(d[0], d[1] - 1.200); g.quadraticCurveTo(lerp(d[0], m[0], .35), m[1], ...m); g.quadraticCurveTo(lerp(e[0], m[0], .35), m[1], e[0], e[1] - 1.200); g.closePath(); }); c.save(); c.translate(.4, 1.400); fill(c, p, alpha(at(tile, 0), .7)); c.restore(); c.fillStyle = lin(c, a[0], a[1], e[0] + 2, e[1] + 1, at(cols, k - .8), at(cols, k), at(cols, k + .75)); c.fill(p); if (lod) { line(c, [[e[0] + 1, e[1] - .6], [m[0], m[1] - .9], [d[0] - 1, d[1] - .6]], alpha(at(cols, k + 1.700), .75), .7, true); if (fine && q > .5 && q < .62) line(c, [a, [lerp(a[0], m[0], .6), lerp(a[1], m[1], .6)]], alpha(at(cols, 0), .6), .5); } } });
    // 棟の丸瓦
    { const a = f(-X2 - 1.500, Y1, 0), b = f(X2 + 1.500, Y1, 0), k = 9; if (lw) { c.lineCap = 'round'; line(c, [a, b], ink, 7 + lw); } for (let i = 0; i < k; i++) { const p = [lerp(a[0], b[0], i / k), lerp(a[1], b[1], i / k)], q = [lerp(a[0], b[0], (i + 1) / k), lerp(a[1], b[1], (i + 1) / k)], g = quad([[p[0], p[1] - 3.600], [q[0] + .5, q[1] - 3.600], [q[0] + .5, q[1] + 3.400], [p[0], p[1] + 3.400]]); c.fillStyle = lin(c, 0, p[1] - 4, 0, p[1] + 4, at(tile, 3.700), at(tile, 4.400), at(tile, 2.900), at(tile, 1)); c.fill(rim(g)); if (lod) line(c, [g(1, 0), [g(1, .5)[0] + .8, g(1, .5)[1]], g(1, 1)], alpha(at(tile, .3), .85), .9, true); } }
    if (lod && !S.pale && !S.burnt && !S.ice) { const mc = S('moss'), q = slope(G.moss > 0 ? .8 : .16, .9); A.moss(c, rng(G.seed, 322), q[0], q[1] - 2, 9, 2.600, lod, mc, .5); }
    if (S.wet && lod) sheen(c, [[...slope(.2, .2), 12, 1.1, 1.3], [...slope(.55, .4), 14, 1, 1.3]]);
    const e0 = under(0, 1), e1 = under(1, 1), r0 = f(-X2, Y1, 0), r1 = f(X2, Y1, 0); return { ridge: [[r0[0], r0[1] - 2, r1[0], r1[1] - 2]], eave: [[...e0, ...e1]] };
  }
  // 水面のゆれ。住んでいる水だけ
  function wellLive(c, G, o = {}) {
    const S = skin(o); if (S.empty || S.ice || S.pale || S.burnt || S.stone) return; const t = o.t || 0, y = LEVEL;
    c.save(); c.beginPath(); c.ellipse(0, y, 38, 8.200, 0, 0, TAU); c.clip(); for (let i = 0; i < 2; i++) { const k = (t * .22 + i * .5) % 1; c.strokeStyle = `rgba(225,250,255,${(.55 * (1 - k) * min(1, k * 5)).toFixed(3)})`; c.lineWidth = 1; c.beginPath(); c.ellipse(6, y + 1.500, 30 * k, 6.500 * k, 0, 0, TAU); c.stroke(); } c.restore();
  }
  A.kinds.well = { id: 'well', name: '井戸', crafted: true, size: [128, 162], shape: wellShape, draw: wellDraw, live: wellLive, box: G => G.box, hurt: false, seeds: [1, 2], states: { normal: '水がある', empty: '空', ice: '凍結' } };

  // ===== 街灯 =====
  const HEAD = -132, poleShape = memo(seed => ({ seed, yaw: seed % 2 ? .42 : -.42, box: { x0: -34, x1: 34, y0: -186, y1: 14 }, anchors: { top: [0, -176], flame: [0, -131], grip: [0, -60] } }));
  function poleDraw(c, G, o = {}) {
    const S = skin(o), { lod, fine } = S, on = S.lit || S.shine, iron = S('iron'), brass = S('brass'), ink = S.line('metal'), lw = S.lw, f = camera(G.yaw, 0, 0), R = rng(G.seed, 331);
    contact(c, S, 52, -1, 0, 5);
    const turn = (prof, cols, how = 'metal', d = 0, sag = TILT) => { const p = lathe(prof, 0, sag), r = max(...prof.map(k => k[1])); if (lw) stroke(c, p, ink, lw); c.fillStyle = barrelLight(c, -r, r, cols, how, d); c.fill(p); return p; };
    // 台座：八角の石と、鋳物の裾
    { const st = S('stone'), oct = (r, y, h) => { const pts = Array.from({ length: 5 }, (_, i) => { const a = PI * (i / 4), q = [-cos(a) * r, sin(a) * r * TILT]; return q; }); for (let i = 0; i < 4; i++) { const a = pts[i], b = pts[i + 1], q = quad([[a[0], y + a[1] - h], [b[0], y + b[1] - h], [b[0], y + b[1]], [a[0], y + a[1]]]); if (lw) stroke(c, rim(q), S.line('stone'), lw); } for (let i = 0; i < 4; i++) { const a = pts[i], b = pts[i + 1]; ashlar(c, [[a[0], y + a[1] - h], [b[0], y + b[1] - h], [b[0], y + b[1]], [a[0], y + a[1]]], st, [4, 3.200, 2.200, 1.100][i], R, S); } const top = pathOf(p => { for (let i = 0; i < 8; i++) { const a = PI * i / 4; p.lineTo(-cos(a) * r, y - h + sin(a) * r * TILT); } p.closePath(); }); fill(c, top, at(st, 4.300)); if (lod) stroke(c, top, alpha(at(st, 5), .7), .7); }; oct(20, -2.500, 5.500); }
    turn([[-31, 5], [-27, 5.500], [-22, 7], [-15, 9.500], [-10, 13], [-7.500, 13.500]], iron); if (lod) { for (const a of [-.95, -.45, .1, .6, 1.050]) line(c, [[sin(a) * 5.500, -28 + cos(a)], [sin(a) * 8, -17 + cos(a) * 1.500], [sin(a) * 12.500, -9 + cos(a) * 3]], alpha(at(iron, a < 0 ? .4 : 0), .8), .9, true); }
    turn([[-34, 6.300], [-31, 6.600]], brass, 'metal', .3);
    // 柱：縦の溝
    turn([[-112, 3.300], [-34, 4.700]], iron); if (lod) { [-.75, -.25, .3, .8].forEach(a => { line(c, [[sin(a) * 3.200, -110], [sin(a) * 4.500, -36]], alpha(at(iron, .1), .85), .9); line(c, [[sin(a) * 3.200 + .7, -110], [sin(a) * 4.500 + .8, -36]], alpha(at(iron, a < 0 ? 4 : 2.400), .5), .5); }); }
    turn([[-74, 5.300], [-72.500, 6.200], [-70, 5.300]], brass, 'metal', .3); if (fine) line(c, [[-4.600, -70.500], [0, -69], [4.600, -70.500]], alpha(at(brass, 0), .7), .6, true);
    // 点灯夫がはしごを掛ける横棒と、唐草の支え
    { const bar = (q, w, v) => { line(c, q, ink, w + 2.200, true); line(c, q, at(iron, v), w, true); if (lod) line(c, q.map(p => [p[0] - .4, p[1] - .6]), alpha(at(iron, v + 2), .8), w * .3, true); }; [-1, 1].forEach(s => { bar([[s * 3, -80], [s * 9, -82], [s * 15, -90], [s * 15.500, -97], [s * 11, -99.500], [s * 8.500, -96], [s * 11, -94]], 1.700, s < 0 ? 2.600 : 1.700); }); bar([[-17, -101.500], [17, -101.500]], 2.600, 2.200); [-1, 1].forEach(s => { el(c, s * 18, -101.500, 3, 3, ink); el(c, s * 18, -101.500, 2, 2, at(brass, s < 0 ? 3.700 : 3)); el(c, s * 18 - .6, -102.200, .7, .7, at(brass, 5)); }); }
    turn([[-106, 4.600], [-104.500, 5.400], [-100, 5.400], [-98.500, 4.400]], brass, 'metal', .3); turn([[-116.500, 10.200], [-114, 9], [-110, 4.500], [-107, 3.600]], iron, 'metal', on ? .5 : 0);
    lantern(c, S, G, f, R, on, iron, brass, ink, lw);
    if (S.hurt) crack(c, rng(G.seed, 334), -2, -62, 1.500, -42, 1.700, iron);
    if (S.ice) frost(c, rng(G.seed, 335), [[-20, -150, 20, -150], [-17, -102.500, 17, -102.500]], [[-21, -147, 21, -147], [-15, -100, 15, -100]], .75);
  }
  function lantern(c, S, G, f, R, on, iron, brass, ink, lw) {
    const { lod, fine } = S, a = 9.200, b = 14, y0 = 117, y1 = 149, gl = S(on ? 'lamp' : 'glass'), warm = S.lit, cn = (s, t, y, r) => f(s * r, y, t * r), s = f.yaw > 0 ? -1 : 1;
    // 見える2枚の硝子：正面と横
    const front = quad([cn(-1, 1, y1, b), cn(1, 1, y1, b), cn(1, 1, y0, a), cn(-1, 1, y0, a)]), side = s > 0 ? quad([cn(1, 1, y1, b), cn(1, -1, y1, b), cn(1, -1, y0, a), cn(1, 1, y0, a)]) : quad([cn(-1, -1, y1, b), cn(-1, 1, y1, b), cn(-1, 1, y0, a), cn(-1, -1, y0, a)]);
    if (lw) [front, side].forEach(q => stroke(c, rim(q), ink, lw + 1.500));
    const all = pathOf(p => { p.addPath(rim(front)); p.addPath(rim(side)); });
    if (on) { const g = c.createRadialGradient(0, -130, 1, 0, -131, 25); (warm ? [[0, '#fffef2'], [.22, '#fff0a6'], [.5, '#ffcf5c'], [.8, '#f99a35'], [1, '#d9672c']] : [[0, '#ffffff'], [.25, '#fffbe0'], [.55, '#ffefad'], [.85, '#f2d27c'], [1, '#d9b160']]).forEach(k => g.addColorStop(...k)); c.fillStyle = S.pale || S.stone ? at(gl, 4) : g; c.fill(all); if (lod) clip(c, all, () => { c.fillStyle = '#ffffff70'; c.beginPath(); c.moveTo(...front(.1, 0)); c.lineTo(...front(.3, 0)); c.lineTo(...front(.2, 1)); c.lineTo(...front(.08, 1)); c.closePath(); c.fill(); }); }
    else {
      // 消えているとき：硝子ごしに暗い中と、火のない芯。左上に空の映りこみ
      fill(c, rim(side), lin(c, 0, -149, 0, -117, at(gl, s > 0 ? 1.500 : 2.700), at(gl, s > 0 ? .5 : 1.500))); fill(c, rim(front), lin(c, front(0, 0)[0], -149, front(1, 0)[0], -117, at(gl, 2.700), at(gl, 1.500), at(gl, .8)));
      if (lod) { const [x, y] = f(0, y0, 0); line(c, [[x, y - 1], [x, y - 8]], at(iron, 3.200), 2.200); line(c, [[x, y - 8], [x, y - 11.500]], '#241a2a', 1.200); [front, side].forEach((q, i) => clip(c, rim(q), () => { c.fillStyle = alpha(at(gl, 4.600), i ? .28 : .55); c.beginPath(); c.moveTo(...q(.12, 0)); c.lineTo(...q(.42, 0)); c.lineTo(...q(.2, 1)); c.lineTo(...q(-.05, 1)); c.closePath(); c.fill(); c.fillStyle = alpha(at(gl, 5), i ? .2 : .45); c.beginPath(); c.moveTo(...q(.52, 0)); c.lineTo(...q(.6, 0)); c.lineTo(...q(.36, 1)); c.lineTo(...q(.3, 1)); c.closePath(); c.fill(); })); }
    }
    // 枠：角の柱、上下の真鍮
    const bar = (p, q, w, cols, v) => { line(c, [p, q], ink, w + 1.700); line(c, [p, q], at(cols, v), w); if (lod) line(c, [[p[0] - .3, p[1] - .4], [q[0] - .3, q[1] - .4]], alpha(at(cols, v + 1.600), .8), w * .35); };
    if (lod) { bar(front(.5, 0), front(.5, 1), .7, iron, 1.800); }
    const post = [cn(-1, 1, y1, b), cn(1, 1, y1, b), s > 0 ? cn(1, -1, y1, b) : cn(-1, -1, y1, b)], foot = [cn(-1, 1, y0, a), cn(1, 1, y0, a), s > 0 ? cn(1, -1, y0, a) : cn(-1, -1, y0, a)];
    post.forEach((p, i) => bar(p, foot[i], 1.800, iron, [2.600, 2, 1.300][i])); const ord = s > 0 ? [0, 1, 2] : [2, 0, 1]; for (const [q, w] of [[foot, 2.600], [post, 2.600]]) { bar(q[ord[0]], q[ord[1]], w, brass, 3.500); bar(q[ord[1]], q[ord[2]], w, brass, s > 0 ? 2.300 : 3); }
    // かさ：四方へ反る銅板、通気の小屋根、飾り玉
    const r = 18, h = 17, y2 = y1 + .5, apex = f(0, y2 + h, 0), eave = (u, w) => f(u * r, y2, w * r), pane = (p, q, v) => { const m = (k, d) => [lerp(k[0], apex[0], d), lerp(k[1], apex[1], d) + sin(d * PI) * 3.200], g = pathOf(z => { z.moveTo(...p); z.quadraticCurveTo(...m(p, .55), apex[0] - 3.500 * (p[0] < q[0] ? 1 : -1), apex[1] + 1); z.lineTo(apex[0] + 3.500 * (p[0] < q[0] ? 1 : -1), apex[1] + 1); z.quadraticCurveTo(...m(q, .55), ...q); z.closePath(); }); if (lw) stroke(c, g, ink, lw); c.fillStyle = lin(c, p[0], p[1], apex[0], apex[1], at(iron, v), at(iron, v + .8), at(iron, v + 1.900)); c.fill(g); if (lod) line(c, [[p[0], p[1] - .5], m(p, .55), [apex[0] - 3 * (p[0] < q[0] ? 1 : -1), apex[1] + 1]], alpha(at(iron, v + 2.500), .8), .7, true); };
    if (s > 0) { pane(eave(1, 1), eave(1, -1), .9); pane(eave(-1, 1), eave(1, 1), 2.300); } else { pane(eave(-1, -1), eave(-1, 1), 3); pane(eave(-1, 1), eave(1, 1), 1.700); }
    { const e = s > 0 ? [eave(-1, 1), eave(1, 1), eave(1, -1)] : [eave(-1, -1), eave(-1, 1), eave(1, 1)]; bar(e[0], e[1], 1.900, iron, 3); bar(e[1], e[2], 1.900, iron, 2); if (on && lod) line(c, e.map(p => [p[0], p[1] + 1.100]), alpha(warm ? '#ffcf70' : '#fff3c0', .85), .8); }
    const [x, y] = apex, small = (p, cols, d = 0) => { const g = lathe(p, x, TILT), q = max(...p.map(k => k[1])); if (lw) stroke(c, g, ink, lw); c.fillStyle = barrelLight(c, x - q, x + q, cols, 'metal', d); c.fill(g); }; small([[y - 3, 4.200], [y + 1.500, 4.600]], iron, .3); small([[y - 6, 1.200], [y - 3.500, 6.200], [y - 2.800, 6.200]], iron, .6); el(c, x, y - 8.200, 3.500, 3.500, lw ? ink : null); el(c, x, y - 8.200, 2.500, 2.500, at(brass, 3.200)); el(c, x - .7, y - 9, 1, 1, at(brass, 5));
  }
  /* 灯の動く部分。炎は硝子の中だけ。まわりの明るさは lights が持つ */
  function poleLive(c, G, o = {}) {
    const S = skin(o); if (!(S.lit || S.shine) || S.stone || S.pale) return; const t = o.t || 0, y = -122.500, k = 1 + sin(t * 9 + G.seed) * .06 + sin(t * 23) * .03, w = sin(t * 6.300 + G.seed * 2) * .7;
    if (S.shine) { c.save(); c.translate(0, HEAD + 1); const r = 7.500 * k; c.fillStyle = '#fffef6'; c.beginPath(); for (let i = 0; i < 8; i++) { const a = i * PI / 4 + t * .15, q = i % 2 ? r * .42 : r; c.lineTo(cos(a) * q, sin(a) * q); } c.closePath(); c.fill(); c.restore(); return; }
    const tongue = (h, r, col) => { c.fillStyle = col; c.beginPath(); c.moveTo(-r, y - 2); c.bezierCurveTo(-r * 1.200, y - h * .45, -r * .2 + w, y - h * .6, w * 1.500, y - h * k); c.bezierCurveTo(r * .5 + w, y - h * .6, r * 1.300, y - h * .4, r, y - 2); c.quadraticCurveTo(0, y + 1.800, -r, y - 2); c.fill(); };
    tongue(17, 4.700, '#ff8b2ed0'); tongue(13.500, 3.500, '#ffd24f'); tongue(8.500, 2.200, '#fffbe2');
  }
  const poleLights = (G, o = {}) => { const S = skin(o), t = o.t || 0; if (!(S.lit || S.shine) || S.stone || S.pale) return []; const k = 1 + (S.lit ? sin(t * 9 + G.seed) * .03 : 0); return [{ x: 0, y: HEAD, r: 92 * k, col: S.lit ? '#ffb75e' : '#fff0b4', al: .62, pool: 120 }]; };
  A.kinds.pole = { id: 'pole', name: '街灯', crafted: true, size: [48, 172], shape: poleShape, draw: poleDraw, live: poleLive, lights: poleLights, box: G => G.box, seeds: [1, 2], states: { normal: '消灯', lit: '点灯（火）', shine: '点灯（光）' } };
  A.kinds.lamp = A.kinds.pole;

  // ===== 道しるべ =====
  const signShape = memo(seed => { const R = rng(seed, 341), a = R.in(.02, .045) * (seed % 2 ? 1 : -1); return { seed, lean: a, b1: R.in(-.05, -.02), b2: R.in(.02, .055), box: { x0: -62, x1: 62, y0: -112, y1: 14 }, anchors: { top: [0, -98], boards: [[0, -77], [0, -52]] } }; });
  function signDraw(c, G, o = {}) {
    const S = skin(o), { lod, fine } = S, w = S('grey'), post = S('bark'), iron = S('iron'), ink = S.line('wood'), lw = S.lw, R = rng(G.seed, 342);
    contact(c, S, 40, 0, 0, 4.500);
    // 杭：皮をはいだ丸太。根もとは石を寄せて固める
    c.save(); c.rotate(G.lean); { const p = shape([...(S.up ? [[-.4, 12], [-4.6, 0]] : [[-4.300, 1]]), [-4.900, -30], [-4.200, -99], [-1, -102.500], [3.800, -98.500], [4.300, -40], [5.200, 1]]), g = quad([[-4.600, -101], [4.200, -101], [5.200, S.up ? 13 : 2], [-4.800, S.up ? 13 : 2]]); if (lw) stroke(c, p, ink, lw); clip(c, p, () => { plank(c, cross(g), w, R, { v: 2.500, lod, round: 1.300, knot: .9, edge: 0 }); c.fillStyle = lin(c, -5, 0, 5, 0, alpha(at(w, 5), .35), alpha(at(w, 3), 0), alpha(at(w, 0), .5)); c.fillRect(-8, -105, 16, 110); if (!S.pale) { c.fillStyle = lin(c, 0, -26, 0, 2, alpha(at(post, 0), 0), alpha(at(post, 0), .65)); c.fillRect(-8, -26, 16, 30); } if (S.up) { const so = S('soil'); c.fillStyle = lin(c, 0, -7, 0, 12, at(so, 2.6), at(so, 1.2)); c.beginPath(); c.moveTo(-8, 14); c.lineTo(-8, -5); [[-3, -8], [-1, -5], [2, -9], [4, -6], [8, -7]].forEach(q => c.lineTo(...q)); c.lineTo(8, 14); c.fill(); } }); if (S.up && lod) [[-7, 6, 1.3], [7, 9, 1], [4, 13, .8]].forEach(([x, y, r]) => el(c, x, y, r, r * .8, at(S('soil'), 2))); fill(c, shape([[-4.200, -98.500], [-1, -102.500], [3.800, -98.500], [.5, -96.800]]), at(w, 4.500)); if (lod) line(c, [[-4.200, -98.500], [.5, -96.800], [3.800, -98.500]], alpha(at(w, 1), .7), .6); } c.restore();
    { const st = S('stone'); [[-10, 1.500, 6.500, 4.700], [10.500, 1, 7.500, 5.200], [-2.500, 3.800, 7, 5], [5, 4.500, 4.500, 3.300]].forEach(([x, y, a, b], i) => { if (S.up) return; const p = curve([[x - a, y], [x - a * .8, y - b * .8], [x - a * .1, y - b * 1.150], [x + a * .7, y - b * .85], [x + a, y - b * .1], [x + a * .5, y + b * .25], [x - a * .6, y + b * .25]]); if (lw) stroke(c, p, S.line('stone'), lw); c.fillStyle = lin(c, x - a, y - b, x + a * .6, y + b * .4, at(st, 4.500), at(st, 3), at(st, 1.200)); c.fill(p); if (lod) { c.fillStyle = alpha(at(st, 5), .7); c.beginPath(); sliver(c, x - a * .6, y - b * .6, x + a * .1, y - b * .95, .6); c.fill(); } }); }
    if (!S.up) weeds(c, S, rng(G.seed, 343), [[-14, 3], [-6, 6.500], [15, 4], [9, 7]], 11);
    // 板2枚。向きの違う面として置き、厚みを下と木口に出す
    const board = (y, tilt, dir, word, s2, v) => {
      const R2 = rng(G.seed, s2), L = 90, h = 24, x0 = dir > 0 ? -44 : -42, x1 = dir > 0 ? 34 : -30, tip = dir > 0 ? 46 : -42; c.save(); c.translate(0, y); c.rotate(G.lean * .5 + tilt); void L;
      const n = k => R2.pm(k), P = dir > 0 ? [[-44, -h / 2 + n(1)], [-10, -h / 2 + n(.8)], [33, -h / 2 + n(.8)], [46, n(1)], [33.500, h / 2 + n(.8)], [-12, h / 2 + n(.8)], [-43, h / 2 + n(1)], [-41.500, 4 + n(1)], [-44.500, 0]] : [[44, -h / 2 + n(1)], [45, -2], [42.500, 3], [44, h / 2 + n(1)], [10, h / 2 + n(.8)], [-30, h / 2 + n(.8)], [-42, n(1)], [-30.500, -h / 2 + n(.8)], [12, -h / 2 + n(.8)]], face = shape(P), thick = P.map(([a, b]) => [a + 1.800, b + 3]), back = shape(thick);
      // 杭へ落ちる影
      c.save(); c.translate(1, 6.500); clip(c, shape([[-5, -14], [5, -14], [5.500, 18], [-5, 18]]), () => fill(c, face, alpha('#1a1024', .4))); c.restore();
      if (lw) { stroke(c, back, ink, lw); stroke(c, face, ink, lw); } fill(c, back, at(w, .9)); if (lod) { c.save(); c.translate(.9, 1.500); stroke(c, face, alpha(at(w, 2.400), .7), .7); c.restore(); }
      clip(c, face, () => {
        plank(c, quad([[-47, -h / 2 - 1], [48, -h / 2 - 1], [48, 1], [-47, 1]]), w, R2, { v, lod, round: .25, knot: .8, edge: 0 }); plank(c, quad([[-47, 1], [48, 1], [48, h / 2 + 1.500], [-47, h / 2 + 1.500]]), w, R2, { v: v - .35, lod, round: .3, knot: .5, edge: 0 }); line(c, [[-46, 1 + n(.5)], [0, 1.300], [46, 1 + n(.5)]], alpha(at(w, .8), .7), .8, true);
        // 先のほうほど色があせ、端に割れと欠け
        c.fillStyle = lin(c, x0, 0, tip, 0, alpha(at(w, 5), 0), alpha(at(w, 5), .3)); c.fillRect(-50, -20, 100, 40); void x1;
        if (lod) { c.fillStyle = at(w, .3); c.beginPath(); const e = dir > 0 ? -44 : 44; sliver(c, e, -5, e + dir * 15, -4 + n(1), 1); sliver(c, e, 7, e + dir * 9, 6.500, .8); sliver(c, tip, .5, tip - dir * 11, -1, .7); c.fill(); }
      });
      if (lod) { c.save(); clip(c, face, () => { c.translate(.4, 1); stroke(c, face, alpha(at(w, 5), .8), 1.100); }); c.restore(); }
      // 彫った文字。彫りの下側に照り
      const size = 11, gap = word.length > 5 ? .93 : 1.080, ww = write.width(word, size, gap), tx = (dir > 0 ? -5 : 5) - ww / 2; if (!S.pale) { if (S.blank) { if (lod) { // 文字が抜けたあと。彫り跡だけが白く平らに残る
        c.save(); clip(c, face, () => { const g = lin(c, tx - 6, 0, tx + ww + 6, 0, alpha('#fbf8ff', 0), alpha('#fbf8ff', .72), alpha('#fbf8ff', .72), alpha('#fbf8ff', 0)); c.fillStyle = g; c.beginPath(); c.ellipse(tx + ww / 2, .4, ww / 2 + 7, 8, 0, 0, TAU); c.fill(); }); c.restore(); } else { el(c, tx + ww / 2, .4, ww / 2, 7, alpha('#fbf8ff', .6)); } } else { if (lod) write(c, word, tx + .6, -size / 2 + 1, size, alpha(at(w, 5), .85), 1.500, gap); write(c, word, tx, -size / 2 + .2, size, S.burnt ? '#08060a' : S.stone ? at(w, .4) : '#4c2430', 1.800, gap); } }
      // 鉄の帯と釘
      { const q = quad([[-7, -h / 2 + .5], [7, -h / 2 + .5], [7, -h / 2 + .5], [-7, -h / 2 + .5]]); void q; } [[-2.300, -8.300], [2.300, 8.300]].forEach(([a, b]) => { el(c, a, b, 2.300, 2.200, S.line('metal')); rivet(c, a, b, 1.500, iron); }); if (fine && !S.stone && !S.pale && !S.burnt) { c.fillStyle = alpha('#7a3a2c', .35); c.beginPath(); sliver(c, -2.300, -7, -2, 1, .9); sliver(c, 2.300, 9, 2.200, 12, .7); c.fill(); }
      if (S.ice) frost(c, rng(G.seed, s2 + 9), [[-42, -h / 2, 40, -h / 2]], [[-38, h / 2 + 2, 34, h / 2 + 2]], .85); if (S.wet && lod) sheen(c, [[-30, -8, 12, .9, 1.4], [20, -9, 14, .9, 1.7]]); if (S.hurt && dir > 0) crack(c, rng(G.seed, 349), 14, -h / 2, 22, h / 2, 2.600, w);
      c.restore();
    };
    board(-52, G.b2, -1, 'ハルヴェルン', 345, 3.100); board(-79, G.b1, 1, 'ソルベリ', 344, 3.700);
    if (lod && !S.pale && !S.burnt && !S.ice) { A.moss(c, rng(G.seed, 346), -3, -3, 5, 4, lod, S('moss'), .3); }
  }
  A.kinds.signpost = { id: 'signpost', name: '道しるべ', crafted: true, size: [92, 98], shape: signShape, draw: signDraw, box: G => G.box, seeds: [1, 2, 3, 4], states: { normal: '通常', blank: '文字が消えた' } };

  // ===== カボチャ =====
  /* 1個のカボチャ。r は半分の幅。畑・店先・荷車で共用する */
  function pumpkin(c, S, x, y, r, seed, o = {}) {
    const R = rng(seed, 351), cols = S('pumpkin').map(h => mix(h, '#b8432c', S.stone || S.pale || S.burnt || S.ice ? 0 : o.tint ?? 0)), h = r * R.in(.74, .9), ink = S.line('leaf'), n = 7, turn = R.pm(.5), lw = S.lw * .9;
    c.save(); c.translate(x, y); c.rotate(R.pm(.16));
    const ribs = Array.from({ length: n }, (_, i) => { const a = (i + .5) / n * PI - PI / 2 + turn * .3; return { x: sin(a) * r * .72, w: r * (.2 + .22 * cos(a)), k: cos(a) }; }).sort((a, b) => a.k - b.k), body = pathOf(p => ribs.forEach(q => { p.moveTo(q.x + q.w, 0); p.ellipse(q.x, 0, q.w, h * (.9 + .1 * q.k), 0, 0, TAU); }));
    if (lw) stroke(c, body, S.stone || S.burnt || S.pale ? ink : S.ice ? ink : '#4a1a26', lw);
    ribs.forEach(q => { const v = 2.800 - q.x / r * 1.500, hh = h * (.9 + .1 * q.k), g = c.createRadialGradient(q.x - q.w * .3, -hh * .5, 0, q.x, 0, hh * 1.250); g.addColorStop(0, at(cols, v + 1.450)); g.addColorStop(.45, at(cols, v + .2)); g.addColorStop(1, at(cols, v - 1.700)); c.fillStyle = at(cols, v - 1.900); c.beginPath(); c.ellipse(q.x + .5, 0, q.w, hh, 0, 0, TAU); c.fill(); c.fillStyle = g; c.beginPath(); c.ellipse(q.x - .15, 0, q.w - .5, hh - .2, 0, 0, TAU); c.fill(); if (S.lod && q.k > .3) { c.fillStyle = alpha(at(cols, 5), q.x < 0 ? .7 : .3); c.beginPath(); sliver(c, q.x - q.w * .25, -hh * .72, q.x - q.w * .4, -hh * .1, q.w * .16, 1); c.fill(); } });
    // へた
    const lf = S('leaf'), sx = turn * r * .16, sy = -h * .78; el(c, sx, sy + .6, r * .3, r * .1, alpha(at(cols, 0), .55)); const st = pathOf(p => { p.moveTo(sx - r * .15, sy + 1); p.quadraticCurveTo(sx - r * .06, sy - r * .22, sx + r * .02, sy - r * .42); p.lineTo(sx + r * .22, sy - r * .36); p.quadraticCurveTo(sx + r * .1, sy - r * .15, sx + r * .17, sy + 1); p.closePath(); }); if (lw) stroke(c, st, ink, lw * .9); fill(c, st, at(lf, 2.500)); if (S.lod) { c.fillStyle = at(lf, 4); c.beginPath(); sliver(c, sx - r * .07, sy, sx + r * .06, sy - r * .38, .7); c.fill(); }
    if (o.leaf && !S.burnt) { const d = o.leaf, q = pathOf(p => A.leaf(p, sx + d * r * .1, sy, d > 0 ? -.15 : PI + .15, r * .95, .4)); if (lw) stroke(c, q, ink, lw * .8); fill(c, q, at(lf, 3.300)); if (S.lod) { line(c, [[sx + d * r * .15, sy], [sx + d * r * .9, sy - r * .13]], at(lf, 1.500), .6); } if (S.lod) { c.strokeStyle = at(lf, 2.800); c.lineWidth = .9; c.lineCap = 'round'; c.beginPath(); c.moveTo(sx, sy); c.bezierCurveTo(sx - d * r * .4, sy - r * .5, sx - d * r * .7, sy - r * .1, sx - d * r * .45, sy - r * .05); c.stroke(); } }
    c.restore();
  }
  A.parts.pumpkin = pumpkin;

  // ===== カボチャの荷車 =====
  const cartShape = memo(seed => { const R = rng(seed, 361), list = []; [[-40, 12.500], [-17, 14], [8, 13], [31, 14], [47, 10]].forEach(([x, r], i) => list.push({ x: x + R.pm(1.500), y: -47 + (14 - r), r, z: 1, no: seed * 11 + i })); [[-29, 11.500], [-5, 13], [20, 12]].forEach(([x, r], i) => list.push({ x: x + R.pm(2), y: -59, r, z: 0, no: seed * 11 + 20 + i })); return { seed, list, box: { x0: -80, x1: 78, y0: -86, y1: 16 }, anchors: { top: [0, -72], handle: [-70, -30] } }; });
  function cartDraw(c, G, o = {}) {
    const S = skin(o), { lod, fine } = S, w = S('oak'), wh = S('grey'), iron = S('iron'), ink = S.line('wood'), lw = S.lw, yaw = -.2, f = camera(yaw, 0, -2), R = rng(G.seed, 362), W = 55, D = 17;
    contact(c, S, 128, 1, 0, 6);
    const wheel = (x, z, r, front) => {
      const y = r; if (!S.up) { const [a, b] = f(x, 0, z); el(c, a, b + 1, r * .8, 2.600, '#1a102480'); }
      const disc = (d, g) => f.wall(c, z + d, () => { c.translate(x, -y); g(); }); // 奥行きの厚み → 手前の面
      const ringP = pathOf(p => { p.arc(0, 0, r, 0, TAU); p.arc(0, 0, r - 4.600, 0, TAU, true); }); disc(-3.500, () => { if (lw) { stroke(c, ringP, ink, lw); } c.fillStyle = at(iron, .5); c.fill(ringP); });
      if (lod) [-2.500, -1.500, -.7].forEach((d, i) => disc(d, () => { c.fillStyle = at(iron, [.8, 1.600, 1][i]); c.fill(ringP); }));
      disc(0, () => { const spokes = 8, a0 = x * .07 + G.seed; for (let i = 0; i < spokes; i++) { const a = a0 + i * TAU / spokes, ca = cos(a), sa = sin(a), n = [-sa * 1.500, ca * 1.500], q = quad([[ca * 3 + n[0], sa * 3 + n[1]], [ca * (r - 3.500) + n[0] * .8, sa * (r - 3.500) + n[1] * .8], [ca * (r - 3.500) - n[0] * .8, sa * (r - 3.500) - n[1] * .8], [ca * 3 - n[0], sa * 3 - n[1]]]), up = n[1] < 0 ? q : (u, v) => q(u, 1 - v); if (lw) stroke(c, rim(up), ink, lw * .8); plank(c, up, wh, R, { v: front ? 3.100 : 1.900, lod: min(lod, 1), knot: 0 }); }
        if (lw) stroke(c, ringP, ink, lw * .85); const g = lin(c, -r, -r, r * .7, r, at(wh, 4.600), at(wh, 3), at(wh, 1.500)); c.fillStyle = front ? g : at(wh, 1.600); c.fill(ringP); if (lod) { for (let i = 0; i < 6; i++) { const a = a0 + .39 + i * TAU / 6; line(c, [[cos(a) * (r - 4.500), sin(a) * (r - 4.500)], [cos(a) * (r - 1), sin(a) * (r - 1)]], alpha(at(wh, .6), .7), .7); } }
        c.strokeStyle = at(iron, 1.300); c.lineWidth = 1.800; c.beginPath(); c.arc(0, 0, r - .6, 0, TAU); c.stroke(); if (lod) { c.strokeStyle = at(iron, 4.300); c.lineWidth = .7; c.beginPath(); c.arc(0, 0, r - .3, PI * .95, PI * 1.650); c.stroke(); }
        el(c, .8, 1, 4.900, 4.900, alpha(at(w, 0), .7)); el(c, 0, 0, 4.600, 4.600, at(w, 3), ink, 1); el(c, 0, 0, 2.700, 2.700, at(iron, 2.500)); el(c, -.6, -.7, 1.100, 1.100, at(iron, 5)); });
    };
    wheel(-33, -D - 1, 15.500, false); wheel(35, -D - 1, 15.500, false);
    // 荷台の奥と底、積み荷、手前の板の順
    const B = solid(f, -W, W, 21, 40, -D, D), back = quad([f(-W - 3, 42, -D - 1), f(W + 3, 42, -D - 1), f(W, 24, -D), f(-W, 24, -D)]); if (lw) stroke(c, rim(back), ink, lw); plank(c, back, w, R, { v: 1.300, lod, knot: 0 }); fill(c, shape([f(-W, 38, D), f(-W, 38, -D), f(W, 38, -D), f(W, 38, D)]), at(w, .3));
    const pump = z => G.list.filter(p => p.z === z).forEach((p, i) => pumpkin(c, S, p.x, p.y, p.r, p.no, { tint: (p.no % 3) * .13, leaf: i % 2 ? 0 : (i % 4 ? -1 : 1) })); pump(0); pump(1);
    if (S.stone || S.pale) void 0; else { c.save(); clip(c, pathOf(p => p.rect(-60, -44, 120, 10)), () => { c.fillStyle = lin(c, 0, -46, 0, -36, alpha(at(w, 0), 0), alpha(at(w, 0), .6)); c.fillRect(-W - 2, -46, W * 2 + 4, 12); }); c.restore(); }
    // 車軸の受け
    { const q = solid(f, -46, 48, 15, 20.500, D - 5, D - 1); if (lw) stroke(c, rim(q.front), ink, lw); plank(c, q.front, w, R, { v: 1.700, lod }); }
    // 手前の側板：外へ開いた2枚の板と、支えの桟
    const flare = (y0, y1, v, sd) => { const e0 = (y0 - 21) * .17, e1 = (y1 - 21) * .17, q = quad([f(-W - e1, y1, D + e1 * .5), f(W + e1, y1, D + e1 * .5), f(W + e0, y0, D + e0 * .5), f(-W - e0, y0, D + e0 * .5)]); if (lw) stroke(c, rim(q), ink, lw); plank(c, q, w, rng(G.seed, sd), { v, lod, knot: .9 }); return q; };
    const end = quad([f(W + 3.500, 41, D + 1.700), f(W + 3.500, 41, -D - 1.700), f(W, 21, -D), f(W, 21, D)]); if (lw) stroke(c, rim(end), ink, lw); plank(c, part(end, 0, 1, 0, .5), w, R, { v: 1.700, lod }); plank(c, part(end, 0, 1, .5, 1), w, R, { v: 1.400, lod });
    flare(21, 31, 2.900, 363); const top = flare(31, 41, 3.500, 364); if (lod) line(c, [top(.01, .05), top(.99, .05)], at(w, 5), 1);
    [-.88, -.3, .3, .88].forEach((u, i) => { const x = u * W, q = quad([f(x - 2.600, 43, D + 3.200), f(x + 2.600, 43, D + 3.200), f(x + 2.300, 19.500, D + .7), f(x - 2.300, 19.500, D + .7)]); c.save(); c.translate(1.300, .8); fill(c, rim(q), alpha(at(w, 0), .5)); c.restore(); if (lw) stroke(c, rim(q), ink, lw * .85); plank(c, cross(q), w, R, { v: 3.400 - i * .15, lod, knot: 0 }); [.2, .72].forEach(v => rivet(c, ...q(.5, v), 1.150, iron)); });
    // 引き棒：左へのびる2本の丸太と、横の握り
    { const rod = (p, q, r, v) => { line(c, [p, q], ink, r * 2 + lw); line(c, [p, q], at(w, v), r * 2); if (lod) { line(c, [[p[0], p[1] - r * .4], [q[0], q[1] - r * .4]], at(w, v + 1.500), r * .55); line(c, [[p[0], p[1] + r * .6], [q[0], q[1] + r * .6]], alpha(at(w, 0), .5), r * .5); } }, a = f(-W + 6, 23, D - 6), b = f(-W - 19, 28, D - 6); rod(a, b, 2.300, 3.200); const g0 = f(-W - 19, 28, D + 1), g1 = f(-W - 19, 28, -D + 2); rod(g1, g0, 2.200, 3.800); }
    wheel(-33, D + 5, 16.500, true); wheel(35, D + 5, 16.500, true);
    if (S.hurt) { const q = top(.55, 0), e = top(.48, 1); crack(c, rng(G.seed, 365), q[0], q[1], e[0] - 3, e[1] + 8, 2.900, w); }
    if (S.ice) { const a = top(0, 0), b = top(1, 0), d = f(-W, 21, D), e = f(W, 21, D); frost(c, rng(G.seed, 366), [[a[0], a[1], b[0], b[1]]], [[d[0], d[1], e[0], e[1]]], .8); G.list.forEach((p, i) => { if (p.z === 0 || i % 2) frost(c, rng(i, 367), [[p.x - p.r * .6, p.y - p.r * .72, p.x + p.r * .5, p.y - p.r * .72]], [], .7); }); }
    if (S.wet && lod) sheen(c, [[-22, -56, 9, 1.300], [4, -66, 8, 1.200], [28, -54, 9, 1.200], [-46, -42, 8], [12, -40, 9]]);
  }
  A.kinds.cart = { id: 'cart', name: 'カボチャの荷車', crafted: true, size: [126, 70], shape: cartShape, draw: cartDraw, box: G => G.box, seeds: [1, 2, 3] };
})(ObjectArt);
