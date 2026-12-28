/* 竜の骨の標本。手のひらに乗るほどの子竜を、台の上に立たせた骨格。
   骨は1本ずつの部品で、関節の座標からつなぐ。首・頭・あご・背・尾・前後の翼・脚がそれぞれ動く。
   ふだんは静かな標本として1枚の絵に収まり、命が宿った（life）ときだけ、台を残して骨格を毎フレーム描く。
   戦う動きは持たない。目を覚まし、伸びをして、あごを鳴らし、尾をゆらす。 */
(A => {
  'use strict';
  const { rng, clamp, lerp, mix, alpha, pathOf, fill, stroke, clip, sliver, TAU, memo } = A, M = A.matter, { el, line, shape, at, lin, camera, solid, rim, part, plank, plate, rivet } = M, E = A.soft, { tube, spline, puff } = E;
  const { sin, cos, PI, max, min, abs, hypot, atan2, floor, pow, exp } = Math;
  const shapeOf = memo(seed => ({ seed, box: { x0: -60, x1: 60, y0: -108, y1: 13 } }));
  const REST = { neck: 0, head: 0, jaw: 0, back: 0, tail: 0, wave: 0, wing: 0, far: 0, y: 0, eye: 0, crouch: 0, shake: 0 };
  const TOP = -9; // 台の上の面

  // ---- 命の動き ---- age は命が宿ってからの秒。ease は 1→0 で標本の姿へ戻る
  const bump = (t, a, b, c0, d) => clamp((t - a) / (b - a), 0, 1) * (1 - clamp((t - c0) / (d - c0), 0, 1)), soft = u => u * u * (3 - 2 * u), back = u => { const k = u - 1; return 1 + 2.200 * k * k * k + 1.200 * k * k; };
  function pose(age, ease = 1) {
    const t = age, wake = soft(clamp((t - .35) / .5, 0, 1)), yawn = soft(bump(t, .8, 1.250, 1.750, 2.150)), idle = soft(clamp((t - 2) / .9, 0, 1)), rattle = exp(-t * 4.200) * min(1, t / .080) * (t < 1.200 ? 1 : 0), clack = max(0, sin((t - 2.250) * 17)) * bump(t, 2.250, 2.270, 2.600, 2.640), look = sin(t * .9 - 1.600), cyc = (t % 5.200) / 5.200, flick = soft(bump(cyc, .56, .6, .66, .74)), chew = max(0, sin(cyc * TAU * 9)) * bump(cyc, .18, .2, .3, .32);
    const P = { neck: wake * .1 + yawn * .2 + idle * (.05 + look * .07), head: -wake * .08 - yawn * .3 + idle * (look * .1 + flick * .12), jaw: yawn * .62 + clack * .24 + idle * chew * .2 + rattle * abs(sin(t * 50)) * .13, back: yawn * 1.600 + idle * sin(t * 2.100) * .55, tail: wake * .3 + idle * .22, wave: t * 3.100, wing: back(clamp((t - .85) / .5, 0, 1)) * .34 * (1 - idle * .55) + flick * .3 + idle * sin(t * 2.100) * .025, far: 0, y: yawn * -1.500 + idle * sin(t * 2.100) * .35, eye: wake * (1 - (cyc > .82 && cyc < .845 ? .9 : 0) * idle), crouch: yawn, shake: rattle }; P.far = P.wing;
    for (const k in P) if (k !== 'wave') P[k] *= ease; return P;
  }

  // ---- 骨の筆 ----
  const mid = (a, b, t) => [lerp(a[0], b[0], t), lerp(a[1], b[1], t)];
  // 長い骨。両端がふくらみ、軸はわずかに反る
  function bone(c, S, a, b, r, o = {}) { const { v = 3.100, bend = 0, ends = 1.500 } = o, dx = b[0] - a[0], dy = b[1] - a[1], l = hypot(dx, dy) || 1, nx = -dy / l * bend, ny = dx / l * bend, m = mid(a, b, .5), q = [[a[0], a[1], r * ends * .8], [lerp(a[0], b[0], .08), lerp(a[1], b[1], .08), r * ends], [lerp(a[0], b[0], .26) + nx * .7, lerp(a[1], b[1], .26) + ny * .7, r * .86], [m[0] + nx, m[1] + ny, r * .76], [lerp(a[0], b[0], .76) + nx * .7, lerp(a[1], b[1], .76) + ny * .7, r * .8], [lerp(a[0], b[0], .93), lerp(a[1], b[1], .93), r * ends * .92], [b[0], b[1], r * ends * .72]]; tube(c, q, S('bone'), S, { v, ink: S.ink('bone'), lw: S.lw * (o.lw ?? .9) }); }
  // 椎骨の列。q は [x, y, 大きさ] の点。棘が背の側へ立つ
  function chain(c, S, q, n, side = 1, v = 3) {
    const p = spline(q, 8), bn = S('bone'), ink = S.ink('bone'), L = [0]; for (let i = 1; i < p.length; i++) L.push(L[i - 1] + hypot(p[i][0] - p[i - 1][0], p[i][1] - p[i - 1][1])); const all = L[L.length - 1], at2 = s => { let i = 1; while (i < L.length - 1 && L[i] < s) i++; const u = (s - L[i - 1]) / ((L[i] - L[i - 1]) || 1), a = p[i - 1], b = p[i]; return [lerp(a[0], b[0], u), lerp(a[1], b[1], u), lerp(a[2], b[2], u), atan2(b[1] - a[1], b[0] - a[0])]; };
    // 大きさに合わせて間隔を詰める
    const list = []; { let s = 0; const w = []; let sum = 0; for (let i = 0; i < n; i++) { const k = at2(all * (i + .5) / n)[2]; w.push(k); sum += k; } for (let i = 0; i < n; i++) { const d = all * w[i] / sum; list.push([...at2(s + d / 2), d]); s += d; } }
    const each = f => list.forEach(([x, y, r, a, d], i) => { c.save(); c.translate(x, y); c.rotate(a); f(r, d, i); c.restore(); });
    const body = (r, d) => pathOf(k => { const w = d * .47; k.moveTo(-w, -r * .82); k.quadraticCurveTo(0, -r * .5, w, -r * .82); k.quadraticCurveTo(w * 1.250, 0, w, r * .82); k.quadraticCurveTo(0, r * .5, -w, r * .82); k.quadraticCurveTo(-w * 1.250, 0, -w, -r * .82); k.closePath(); }), spike = (r, d) => { const s = -side; return pathOf(k => { k.moveTo(-d * .3, s * r * .6); k.quadraticCurveTo(-d * .1, s * r * 1.600, d * .3 * 1, s * r * 2.150); k.quadraticCurveTo(d * .34, s * r * 1.200, d * .34, s * r * .6); k.closePath(); }); };
    if (S.lw) each((r, d) => { const p1 = spike(r, d), p2 = body(r, d); stroke(c, p1, ink, S.lw * .8); stroke(c, p2, ink, S.lw * .9); }); each((r, d, i) => { fill(c, spike(r, d), at(bn, v - .4)); const p2 = body(r, d); fill(c, p2, lin(c, 0, -r, 0, r, at(bn, v + (side > 0 ? 1.200 : .2)), at(bn, v), at(bn, v - 1.500))); if (S.lod) { line(c, [[-d * .47, -r * .7], [-d * .5, 0], [-d * .47, r * .7]], alpha(at(bn, .4), .75), .6, true); if (S.fine) el(c, 0, r * .12, d * .13, r * .2, alpha(at(bn, .5), .6)); } }); return at2;
  }
  // ---- 頭 ---- 原点は首とつながる所。左を向く
  const SKULL = pathOf(q => { q.moveTo(3, .5); q.bezierCurveTo(4.500, -8, .5, -15.500, -8, -16.500); q.bezierCurveTo(-13, -17, -16.500, -14.500, -19, -10.800); q.bezierCurveTo(-22, -9, -25, -9.700, -28.500, -9); q.bezierCurveTo(-33.500, -8, -36.500, -4.500, -36.200, -.5); q.quadraticCurveTo(-36.200, 2.200, -34, 3.200); q.quadraticCurveTo(-28, 1.500, -22, 2.600); q.quadraticCurveTo(-15, 4, -10.500, 3.400); q.quadraticCurveTo(-7, 6.600, -3, 5.400); q.quadraticCurveTo(1.500, 4.200, 3, .5); q.closePath(); });
  const JAW = pathOf(q => { q.moveTo(3.200, -1.600); q.quadraticCurveTo(1.800, 4.500, -4.500, 6.200); q.quadraticCurveTo(-14, 8.200, -23.500, 6.600); q.quadraticCurveTo(-29.500, 5.500, -30.500, 1.400); q.quadraticCurveTo(-27, 2.500, -21.500, 2); q.quadraticCurveTo(-11, 2.600, -4.500, .6); q.quadraticCurveTo(-1, -.8, .2, -3.200); q.closePath(); });
  const HORN = [[-3.500, -13, 3.100], [2.500, -18.500, 2.700], [8.500, -20.500, 2], [14.500, -18.500, 1.100], [17.500, -14.500, .35]];
  const teeth = (c, S, list, dir, ink) => { const cols = S('bone'); list.forEach(([x, y, h]) => { const p = shape([[x - 1.350, y], [x + 1.350, y], [x - .3, y + h * dir]]); if (S.lw) stroke(c, p, ink, S.lw * .62); fill(c, p, at(cols, 4.700)); }); };
  function horn(c, S, far) { const cols = S('strap').map((h, i) => S.plain || S.ice ? h : mix(h, S('bone')[i], .5)), q = spline(HORN, 4); tube(c, q, cols, S, { v: far ? 1.700 : 2.700, ink: S.ink('bone'), lw: S.lw * .9 }); if (S.lod && !far) for (let i = 2; i < 12; i += 2) { const [x, y, r] = q[i], a = atan2(q[i + 1][1] - y, q[i + 1][0] - x) + PI / 2; line(c, [[x - cos(a) * r * .9, y - sin(a) * r * .9], [x + cos(a) * r * .9, y + sin(a) * r * .9]], alpha(at(cols, .8), .7), .6); } }
  function head(c, S, P, eye) {
    const bn = S('bone'), ink = S.ink('bone'), { lod, fine } = S; c.save(); c.translate(3.500, -.5); c.scale(.94, .94); horn(c, S, true); c.restore();
    c.save(); c.translate(-3.500, 2.300); c.rotate(-P.jaw); teeth(c, S, [[-27.500, 1.900, 3.400], [-23, 2.200, 2.500], [-18.500, 2.200, 2.300], [-14, 2, 2]], -1, ink); if (S.lw) stroke(c, JAW, ink, S.lw); fill(c, JAW, lin(c, 0, 0, 0, 8, at(bn, 2.900), at(bn, 2.300), at(bn, 1.200))); if (lod) { line(c, [[-28, 3.800], [-19, 4.700], [-8, 4]], alpha(at(bn, 4), .7), .7, true); el(c, -5, 2.600, 1.600, .9, alpha(at(bn, .5), .6), 0, 0, -.4); } c.restore();
    teeth(c, S, [[-32, 1.900, 4], [-27.500, 1.700, 2.600], [-23.500, 2.100, 3], [-19, 2.900, 2.400], [-15, 3.300, 2.100]], 1, ink); if (S.lw) stroke(c, SKULL, ink, S.lw); fill(c, SKULL, lin(c, -16, -17, -10, 7, [0, at(bn, 4.700)], [.35, at(bn, 3.700)], [.72, at(bn, 2.700)], [1, at(bn, 1.500)]));
    if (lod) clip(c, SKULL, () => { // 眉の稜線、ほおの骨、縫合線
      c.fillStyle = alpha(at(bn, 1), .42); c.beginPath(); c.moveTo(4, -6); c.quadraticCurveTo(-1, 1, -8, 2.600); c.quadraticCurveTo(-3, 9, 6, 6); c.closePath(); c.fill(); line(c, [[-19.500, -9.200], [-15.500, -13], [-9, -13.900], [-3.500, -11.500]], alpha(at(bn, 5), .9), 1.100, true); line(c, [[-35, -2.200], [-28, -.4], [-20, -.2], [-9, 1.300]], alpha(at(bn, 1.100), .5), .8, true); if (fine) { line(c, [[-6, -15.800], [-4.500, -12.500], [-5.800, -10], [-3, -7]], alpha(at(bn, .8), .5), .55); line(c, [[-23.500, -9.200], [-22.500, -6.500], [-24, -4.500]], alpha(at(bn, .8), .45), .5); } });
    // 鼻の穴、頬の窓、眼窩
    const dark = S.stone ? at(bn, .3) : S.pale ? at(bn, 1) : S.ice ? '#3a6190' : '#2a1530'; el(c, -31.700, -4.400, 2.100, 1.300, dark, 0, 0, -.55); { const p = pathOf(q => { q.moveTo(-25.500, -3.200); q.quadraticCurveTo(-22.500, -6.600, -20, -5.600); q.quadraticCurveTo(-19, -3, -20.600, -1.900); q.quadraticCurveTo(-23.500, -1.300, -25.500, -3.200); q.closePath(); }); fill(c, p, dark); }
    const sock = pathOf(q => { q.moveTo(-16.700, -6); q.bezierCurveTo(-16.500, -11.500, -11.500, -12.500, -8, -10.500); q.bezierCurveTo(-4.800, -8.300, -5.500, -2.500, -9.500, -1.300); q.bezierCurveTo(-13.500, -.4, -16.700, -2, -16.700, -6); q.closePath(); }); fill(c, sock, lin(c, -14, -12, -8, 0, dark, S.plain || S.ice ? dark : '#4a2a44')); if (lod) { c.save(); c.translate(-.4, .7); stroke(c, sock, alpha(at(bn, 4.800), .75), .8); c.restore(); }
    if (eye > .02) { // 眼窩にともる光。まぶたの代わりに、光そのものが細くなってまたたく
      clip(c, sock, () => { const g = c.createRadialGradient(-11, -6.200, .3, -11, -6.200, 6.500); g.addColorStop(0, '#fffbe0'); g.addColorStop(.3, '#ffdf72'); g.addColorStop(.62, '#f79a37cc'); g.addColorStop(1, '#f7893700'); c.globalAlpha = clamp(eye * 1.300, 0, 1); el(c, -11, -6.200, 6.200, 6.200 * eye, g); el(c, -11.600, -6.200, 1.250, 2.300 * eye, '#5b2338'); el(c, -12.600, -7.900 + (1 - eye) * 1.500, .95, .95 * eye, '#ffffff'); c.globalAlpha = 1; }); }
    horn(c, S, false); if (lod) { const g = pathOf(q => { q.moveTo(-7.500, -15); q.quadraticCurveTo(-3.500, -17.500, .5, -14.500); q.quadraticCurveTo(-1.500, -10.500, -6, -11.500); q.closePath(); }); fill(c, g, alpha(at(bn, 3.400), .9)); }
  }
  // ---- 翼 ---- 原点は肩。a は開く角度。乾いた膜の切れ端が、指の骨の間に残る
  const WING = { elbow: [11, -11], wrist: [5, -31], tips: [[27, -51], [42, -40], [46, -23], [35, -9]] };
  function wing(c, S, open, v, far) {
    const ink = S.ink('bone'), bn = S('bone'), turn = (p, a, o = [0, 0]) => { const x = p[0] - o[0], y = p[1] - o[1]; return [o[0] + x * cos(a) - y * sin(a), o[1] + x * sin(a) + y * cos(a)]; }, e = turn(WING.elbow, -open * .3), w = turn(turn(WING.wrist, -open * .3), open * .22, e), tips = WING.tips.map((p, i) => { const b = turn(p, -open * .3); return turn([b[0] + w[0] - turn(WING.wrist, -open * .3)[0], b[1] + w[1] - turn(WING.wrist, -open * .3)[1]], -open * (.62 - i * .2), w); });
    const pts = [...tips, [9, 1]], film = pathOf(q => { q.moveTo(...w); q.lineTo(...tips[0]); for (let i = 0; i < pts.length - 1; i++) { const a = pts[i], b = pts[i + 1], m = mid(a, b, .5), k = .3 - (i === 1 ? .12 : 0), d = mid(m, w, k); q.quadraticCurveTo(d[0], d[1], ...b); } q.lineTo(...e); q.closePath(); }), cl = S('cloth'), tone = S.stone || S.pale || S.burnt || S.ice ? at(bn, 3) : far ? '#a98a97' : '#e2c3ae';
    // 膜の穴は、消しゴムではなく塗り残しで作る（背景ごと消さないため）
    const holes = []; if (!far && S.fine) { const m = mid(tips[1], w, .42), n = mid(tips[2], w, .5); [[m, 2.600, 1.500, .6], [n, 1.700, 2.300, .2]].forEach(([p, a, b, r]) => { const k = pathOf(q => q.ellipse(p[0], p[1] + 3, a, b, r, 0, TAU)); film.addPath(k); holes.push(k); }); }
    c.fillStyle = alpha(tone, far ? .4 : .5); c.fill(film, 'evenodd'); if (S.lod) stroke(c, film, alpha(ink, .5), .8);  void cl;
    const o = k => ({ v, bend: k, lw: .85 }); tips.forEach((p, i) => bone(c, S, w, p, 1.250 - i * .1, { ...o(i < 2 ? -1.600 : 1), ends: 1.250 })); { const p = turn([w[0] - 6.500, w[1] - 4.500], 0); bone(c, S, w, p, 1.150, { v, ends: 1 }); } bone(c, S, e, w, 1.700, o(1)); bone(c, S, [0, 0], e, 2.200, o(-1)); el(c, w[0], w[1], 2.500, 2.500, at(bn, v + .6), ink, S.lw * .45); el(c, e[0], e[1], 2.300, 2.300, at(bn, v + .4), ink, S.lw * .45);
  }
  function foot(c, S, x, y, v) { [[-6.800, .9], [-5, 2.300], [-1.600, 2.700]].forEach(([dx, dy]) => { bone(c, S, [x, y - .6], [x + dx, y + dy - .4], .95, { v, ends: 1.200, lw: .75 }); const p = shape([[x + dx + .4, y + dy - 1.200], [x + dx - 2.400, y + dy + .9], [x + dx + .5, y + dy + .5]]); if (S.lw) stroke(c, p, S.ink('bone'), S.lw * .5); fill(c, p, at(S('strap'), 1.700)); }); }
  // ---- 全身 ----
  function skeleton(c, S, P) {
    const ink = S.ink('bone'), bn = S('bone'), dim = 1.900, sy = P.y, rx = P.shake ? (n => sin(n * 47.300) * P.shake * 1.300) : () => 0, sh = [-9 + rx(1), -43 + sy - P.back * .5], pv = [19 + rx(2), -35 + sy * .5 + P.crouch], arch = [6, -48 + sy - P.back];
    // 尾：根もとから順に、角度を足していく
    const tl = [[pv[0], pv[1], 3]]; { let a = .12, x = pv[0], y = pv[1]; const n = 9; for (let i = 1; i <= n; i++) { a += [.2, .3, .34, .26, 0, -.42, -.7, -.78, -.6][i - 1] + sin(P.wave - i * .72) * P.tail * .2 * (i / n) - P.tail * .05; x += cos(a) * 5.100; y += sin(a) * 5.100; tl.push([x, y, lerp(2.700, .8, i / n)]); } }
    const tip = tl[tl.length - 1], ta = atan2(tip[1] - tl[tl.length - 2][1], tip[0] - tl[tl.length - 2][0]);
    // 奥の翼と脚 → 尾 → 奥のあばら → 背骨 → 手前のあばら → 手前の脚 → 首と頭 → 手前の翼
    c.save(); c.translate(sh[0] + 1, sh[1] - 1); c.rotate(-.36 - P.far * .4); c.scale(.93, .93); wing(c, S, P.far, dim, true); c.restore();
    const leg = (o, far) => { const v = far ? dim : 3, [fx, hx] = [sh[0] + 3 + o, pv[0] - 1 + o], fy = sh[1] + 5, hy = pv[1] + 1.500, d = far ? -2.200 : 0; const k0 = [fx + 5, -28 + d + P.crouch], w0 = [fx - 1.500, -17.500 + d], f0 = [fx - 4, TOP - 1.700 + d], k1 = [hx - 9.500, -26 + d + P.crouch * 1.300], w1 = [hx + 3, -18 + d], f1 = [hx - 1.500, TOP - 1.700 + d]; bone(c, S, [hx, hy], k1, 2.300, { v, bend: 1 }); bone(c, S, k1, w1, 1.800, { v, bend: -1 }); bone(c, S, w1, f1, 1.500, { v }); foot(c, S, ...f1, v); bone(c, S, [fx, fy], k0, 2, { v, bend: -1 }); bone(c, S, k0, w0, 1.600, { v, bend: .8 }); bone(c, S, w0, f0, 1.300, { v }); foot(c, S, ...f0, v); }; leg(8, true);
    chain(c, S, tl, 13, 1, 2.900); { c.save(); c.translate(tip[0], tip[1]); c.rotate(ta); const p = pathOf(q => { q.moveTo(-1, -1.200); q.quadraticCurveTo(2, -5.200, 4.500, -4.300); q.quadraticCurveTo(7.500, -1.500, 11.500, 0); q.quadraticCurveTo(7.500, 1.500, 4.500, 4.300); q.quadraticCurveTo(2, 5.200, -1, 1.200); q.closePath(); }); if (S.lw) stroke(c, p, ink, S.lw * .9); fill(c, p, lin(c, 0, -4, 0, 4, at(bn, 4), at(bn, 2.800), at(bn, 1.700))); if (S.lod) line(c, [[0, 0], [8.500, 0]], alpha(at(bn, 1), .6), .7); c.restore(); }
    const spineQ = [[...pv, 3.500], [13, -42 + sy - P.back * .7, 3.700], [arch[0], arch[1] + 1.500, 3.900], [-2, -47 + sy - P.back * .8, 3.700], [...sh, 3.300]], sp = spline(spineQ, 6), on = t => sp[clamp(Math.round(t * (sp.length - 1)), 0, sp.length - 1)];
    const ribs = (far) => { const n = 6; for (let i = 0; i < n; i++) { const t = .24 + i * .125, [x, y] = on(t), l = [10, 14, 17, 18, 16.500, 13][i], b = far ? -1 : 1, br = 1 + P.back * .03, x0 = x + (far ? 2.300 : 0), k = [[x0, y + 1.500, 1.300], [x0 + (far ? -4.500 : 4.600) * br, y + l * .34, 1.250], [x0 + (far ? -5 : 3.900) * br, y + l * .7, 1.050], [x0 - (far ? 3.400 : 1.800), y + l, .65]]; tube(c, spline(k, 4), bn, S, { v: far ? dim - .2 : 3.300 - i * .02, ink, lw: S.lw * (far ? .7 : .85) }); void b; } };
    ribs(true); { const a = on(.36), b = on(.86); const k = [[a[0] - 1, a[1] + 15.500, .9], [lerp(a[0], b[0], .5), a[1] + 19.800, 1.300], [b[0] - 1, b[1] + 14, 1.100]]; tube(c, spline(k, 4), bn, S, { v: 2.400, ink, lw: S.lw * .75 }); }
    chain(c, S, spineQ.map(q => q.slice()).reverse(), 8, 1, 3.200); ribs(false);
    // 腰の骨と肩の骨
    { const p = pathOf(q => { q.moveTo(pv[0] - 6.500, pv[1] - 4.500); q.quadraticCurveTo(pv[0] + 1, pv[1] - 7, pv[0] + 6, pv[1] - 2); q.quadraticCurveTo(pv[0] + 4.500, pv[1] + 4, pv[0] - 1, pv[1] + 5); q.quadraticCurveTo(pv[0] - 2, pv[1], pv[0] - 6.500, pv[1] - 4.500); q.closePath(); }); if (S.lw) stroke(c, p, ink, S.lw * .9); fill(c, p, lin(c, pv[0] - 5, pv[1] - 6, pv[0] + 4, pv[1] + 5, at(bn, 4.300), at(bn, 3), at(bn, 1.700))); if (S.lod) el(c, pv[0], pv[1] - .5, 1.500, 1.300, alpha(at(bn, .4), .7)); }
    leg(0, false); { const [x, y] = sh, p = pathOf(q => { q.moveTo(x + 7, y - 3.500); q.quadraticCurveTo(x + 10, y + 1, x + 5, y + 5.500); q.quadraticCurveTo(x + 1.500, y + 7, x, y + 4); q.quadraticCurveTo(x + 2.500, y, x + 7, y - 3.500); q.closePath(); }); if (S.lw) stroke(c, p, ink, S.lw * .85); fill(c, p, lin(c, x, y - 3, x + 8, y + 6, at(bn, 4.200), at(bn, 2.900), at(bn, 2))); }
    // 首：S字。頭は首の先の角度に乗る
    const nk = [[...sh, 3.300]]; { let a = -2.520 - P.neck * .3, x = sh[0], y = sh[1]; const d = [.42, .46, .42, .1, -.3]; for (let i = 0; i < 5; i++) { a += d[i] + P.neck * (i < 2 ? .5 : -.35); x += cos(a) * 5.700; y += sin(a) * 5.700; nk.push([x, y, lerp(3.100, 2.500, i / 4)]); } } chain(c, S, nk, 7, -1, 3.200); const hp = nk[nk.length - 1]; c.save(); c.translate(hp[0] + rx(3), hp[1] - 1.500 + rx(4)); c.rotate(.06 + P.head); head(c, S, P, P.eye); c.restore();
    c.save(); c.translate(sh[0] + 6, sh[1] - 2); c.rotate(.1 - P.wing * .3); wing(c, S, P.wing, 3.100, false); c.restore(); return { head: hp, tail: tip };
  }
  // ---- 台 ---- 胡桃の板に真鍮の札。文字は読めない線だけ
  function stand(c, S, G) {
    const w = S('walnut'), g = S('brass'), ink = S.line('wood'), f = camera(.13, 0, -3.500), R = rng(3, 671), lod = S.lod, tier = (W, D, y0, y1) => { const B = solid(f, -W / 2, W / 2, y0, y1, -D / 2, D / 2); if (S.lw) [B.top, B.side, B.front].forEach(q => stroke(c, rim(q), ink, S.lw)); plank(c, B.side, w, R, { v: f.lit(-1, 0, 0) - .4, lod, knot: 0 }); plank(c, B.front, w, R, { v: f.lit(0, 0, 1) - .3, lod, knot: 0, round: .7 }); plank(c, B.top, w, R, { v: f.lit(0, 1, 0) - .4, lod, knot: 0, round: .1 }); return B; };
    const a = tier(88, 25, 0, 3.500), b = tier(80, 20, 3.500, 8.500); if (lod) line(c, [b.top(0, 1), b.top(1, 1)], alpha(at(w, 5), .8), .8); const q = part(b.front, .39, .61, .14, .9); plate(c, q, g, { v: 3.300, lod, ink: S.line('metal') }); if (S.fine && !S.pale) { [[.36, .2, .8], [.66, .32, .68]].forEach(([v, u0, u1]) => line(c, [q(u0, v), q(u1, v)], alpha(at(g, .4), .8), .7)); [.07, .93].forEach(u => rivet(c, ...q(u, .5), .55, g)); } void a;
    // 支柱：胴を下から支える細い真鍮
    const x = 5, rod = [[x, TOP - 2, 1.500], [x + .4, -24, 1.200], [x, -34, 1.200]]; el(c, x, TOP - 1.500, 4.200, 1.500, at(g, 2.600), S.lw ? S.line('metal') : 0, 1.300); tube(c, rod, g, S, { v: 2.900, ink: S.line('metal'), lw: S.lw * .8 });
  }
  function draw(c, G, o = {}) {
    const S = E.skin(o); E.ground(c, S, 100, .5, 0, 7.500); stand(c, S, G); if (!S.has('life')) skeleton(c, S, REST);
    if (S.hurt) M.crack(c, rng(3, 672), -31, -12, -20, 1, 1.900, S('walnut')); if (S.ice) M.frost(c, rng(3, 673), [[-52, -76, -24, -84], [-6, -51, 18, -41], [12, -78, 34, -92], [-39, -9, 39, -14]], [...(S.up ? [[-40, -3, 38, -6]] : []), [-46, -62, -28, -62], [30, -50, 50, -62]], .8); if (S.wet && S.lod) M.sheen(c, [[-36, -76, 7, 1, .2], [2, -48, 8, .9, .3], [16, -64, 9, .8, 1.300], [-28, -7, 9, .9, .02]]);
  }
  /* 命が宿っているあいだ。since は宿ってからの秒（最初の目覚めを1回だけ見せる）。
     渡されなければ t から9秒の繰り返しにする。ease は 1→0 で標本へ戻る途中 */
  function live(c, G, o = {}) {
    const S = E.skin(o); if (!S.has('life')) return; const age = o.since ?? (o.t || 0) % 9, P = pose(age, o.ease ?? 1); c.save(); skeleton(c, S, P);
    if (S.lod && age < 1.300) { const R = rng(floor(1), 674), k = clamp(age / 1.300, 0, 1); for (let i = 0; i < 9; i++) { const x = R.in(-34, 38), y = R.in(-62, -14), r = R.in(1.500, 3.800) * (.5 + k); el(c, x + R.pm(6) * k, y - 5 * k + 9 * k * k, r, r * .7, `rgba(236,220,196,${((1 - k) * min(1, k * 9) * .42).toFixed(3)})`); } } c.restore();
  }
  const anchors = () => ({ head: [-22, -76], eye: [-25, -71], jaw: [-40, -62], back: [8, -50], tail: [50, -25], wing: [22, -72], plate: [0, -5], top: [0, -97] });
  A.kinds.dragonbone = { id: 'dragonbone', name: '竜の骨の標本', set: 'e', crafted: true, unique: true, size: [104, 96], shape: shapeOf, draw, live, anchors, pose, box: G => G.box, seeds: [1], states: { normal: '標本', life: '命が宿る' } };
})(ObjectArt);
