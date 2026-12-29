/* 石橋の谷：落ちた石橋（左右の橋頭・かかった橋）と、谷川。背景に焼き込まず、背景の上へ毎コマ重ねる。
   座標は本編の舞台と同じ 1600×900。静止する部分は状態ごとに1枚ずつ作って保存し、流れ・魚・光だけを毎コマ描く。

   V.gorge.live(c, {river, bridge, slab, things}, t, {calm, falls, backdrop})
   V.gorge.target(x, y, {bridge, river})   'bridge' / 'river' / null。絵と同じ形で判定する
   V.gorge.clear() / V.gorge.stats()       保存した絵の後始末と、使っている量 */
(A => {
  'use strict';
  const V = A.vivid, M = A.matter, { rng, clamp, lerp, mix, alpha, pathOf, fill, stroke, clip, sliver, smooth, poly, TAU } = A, { el, line, shape, at, lin } = M, { sin, cos, PI, max, min, abs, floor, ceil, round, hypot, atan2, sqrt } = Math, C = A.frost.COLD;
  const Z = V.gorge = {}, BASE = { L: [669, 1], R: [1145, -1] }, Y0 = 452;
  // 岸の線。背景の崖と同じ所を通る
  const BANK = { y: [441, 489, 538, 605, 663, 929], L: [706, 719, 721, 714, 732, 706], R: [1117, 1104, 1102, 1109, 1091, 1117] };
  const bank = (side, y) => { const q = BANK.y; let i = 1; while (i < 5 && y > q[i]) i++; return lerp(BANK[side][i - 1], BANK[side][i], clamp((y - q[i - 1]) / (q[i] - q[i - 1]), 0, 1)); };
  const WATER = new Path2D('M700 438Q760 433 830 436T980 434T1122 438L1104 489L1102 538L1109 605L1091 663L1117 929H706L732 663L714 605L721 538L719 489Z');
  const H = i => { const a = sin(138.46 * i + 932.132) * 15214.942; return a - floor(a); };          // 本編と同じ並び
  const STONES = Array.from({ length: 7 }, (_, j) => [754 + j * 49, 504 + H(j) * 47]), POOLS = [[848, 475], [1027, 622], [780, 610]], PLANTS = Array.from({ length: 6 }, (_, j) => [j % 2 ? 743 : 1068, 552 + floor(j / 2) * 49]);
  const deep = y => clamp((y - 432) / 230, 0, 1.6);                                                    // 奥 0 → 手前 1

  // ===== 保存 ===== 状態ごとの静止画。同時に使うのは多くて5枚
  const store = new Map(), LIMIT = 5.2e6; let pixels = 0, made = 0;
  function tile(c, key, x0, y0, x1, y1, draw) {
    const m = c.getTransform(), real = hypot(m.a, m.b) || 1; let q = max(.5, ceil(real * 4 - .02) / 4); q = min(q, sqrt(2.2e6 / ((x1 - x0) * (y1 - y0)))); const id = key + '|' + q.toFixed(2); let p = store.get(id);
    if (!p) { const w = ceil((x1 - x0) * q), h = ceil((y1 - y0) * q); for (const [k, o] of store) { if (pixels + w * h <= LIMIT && store.size < 9) break; pixels -= o.cv.width * o.cv.height; o.cv.width = o.cv.height = 0; store.delete(k); } const cv = document.createElement('canvas'); cv.width = w; cv.height = h; const g = cv.getContext('2d'); g.scale(q, q); g.translate(-x0, -y0); g.lineJoin = g.lineCap = 'round'; draw(g, q); p = { cv, q }; store.set(id, p); pixels += w * h; made++; } else { store.delete(id); store.set(id, p); }
    c.drawImage(p.cv, x0, y0, p.cv.width / p.q, p.cv.height / p.q);
  }
  Z.clear = () => { store.forEach(p => { p.cv.width = p.cv.height = 0; }); store.clear(); pixels = 0; }; Z.stats = () => ({ tiles: store.size, bytes: pixels * 4, made });

  // ===== 橋 =====
  /* 橋頭の座標。u は川へ向かう長さ、v は奥 0 〜手前 1。中央へ向かってゆるく上がる太鼓橋 */
  const mid = u => { const s = u + 70; return 18 - .095 * s + .000154 * s * s; }, D = (u, v) => [u - (v - .5) * 6, mid(u) + (v - .5) * 34];
  const O = [138, 158], RAD = 118, RING = 16, ringPt = (a, r) => [O[0] - cos(a) * r, O[1] - sin(a) * r];
  /* 左右の崩れ方。tip は床の割れ口（v ごとの u）、arch は残ったアーチの角度 */
  const SIDE = {
    L: { tip: [[0, 104], [.16, 116], [.3, 109], [.46, 126], [.62, 117], [.74, 122], [.88, 101], [1, 95]], arch: 1.2, posts: [[-54, 70, 1], [20, 33, 0]], rail: [[-40, 7]], front: [[-70, -34, 17]], seed: 71 },
    R: { tip: [[0, 87], [.14, 92], [.3, 105], [.45, 98], [.6, 110], [.78, 96], [.9, 102], [1, 84]], arch: 1.02, posts: [[-54, 70, 1], [27, 47, 1]], rail: [[-40, -14]], front: [[-70, -52, 15], [-14, 9, 12]], seed: 137 }
  };
  const face = side => { const e = SIDE[side], last = D(e.tip[7][1], 1), q = [D(-70, 1), D(-30, 1), D(20, 1), D(60, 1), last], a = []; for (let i = 0; i <= 8; i++) a.push(ringPt(lerp(e.arch, 0, i / 8), RAD)); return [...q, [last[0] + 4, last[1] + 10], ringPt(e.arch, RAD + RING), ...a, [18, 164], [-8, 172], [-46, 168], [-58, 150], [-56, 60]]; };
  const deck = side => { const e = SIDE[side]; return [D(-70, 0), D(-20, 0), D(40, 0), ...e.tip.map(([v, u]) => D(u, v)), D(50, 1), D(0, 1), D(-70, 1)]; };
  const postBox = ([u, h, ok]) => { const [x, y] = D(u, .1); return [[x - 18, y + 4], [x - 15, y - h], [x - 17, y - h - 10], ...(ok ? [[x, y - h - 28]] : [[x - 4, y - h - 6]]), [x + 17, y - h - 10], [x + 15, y - h], [x + 18, y + 4]]; };
  const SHAPE = {}; for (const k of ['L', 'R']) { const e = SIDE[k], p = pathOf(q => { poly(q, face(k)); q.closePath(); }), add = list => { const q = pathOf(z => { poly(z, list); z.closePath(); }); p.addPath(q); }; add(deck(k)); e.posts.forEach(b => add(postBox(b))); e.rail.forEach(([a, b]) => { const s = D(a, .08), t = D(b, .08); add([[s[0], s[1]], [s[0], s[1] - 27], [t[0], t[1] - 27], t]); }); e.front.forEach(([a, b, h]) => { const s = D(a, 1), t = D(b, 1); add([[s[0], s[1]], [s[0], s[1] - h], [t[0], t[1] - h], t]); }); SHAPE[k] = p; }

  function post(c, S, s, ink, R, u, h, ok, ivy) {
    const [x, y] = D(u, .1), g = S('brass'), w = 12.5, { lw } = S; el(c, x + 5, y + 5, 25, 5, alpha(at(s, .3), .42));
    const blk = (a, b, y0, y1, v) => { const p = shape([[x - a, y0], [x + a, y0], [x + b, y1], [x - b, y1]]); if (lw) stroke(c, p, ink, 1.9); fill(c, p, lin(c, x - a, 0, x + a, 0, at(s, v + 1.3), at(s, v + .3), at(s, v - 1.3))); line(c, [[x - a + 1, y0 + 1], [x + a - 1.4, y0 + 1]], alpha(at(s, 5), .9), 1); };
    blk(17, 18.5, y - 5, y + 4, 3); blk(14.5, 16, y - 11, y - 5, 3.4);
    const top = y - h, sh = ok ? shape([[x - w, top], [x + w, top], [x + w + 1, y - 11], [x - w - 1, y - 11]]) : shape([[x - w, top - 5], [x - w * .4, top + 1], [x - 1, top - 8], [x + w * .4, top + 3], [x + w * .8, top], [x + w, top + 8], [x + w + 1, y - 11], [x - w - 1, y - 11]]);
    stroke(c, sh, ink, 1.9); fill(c, sh, lin(c, x - w, 0, x + w, 0, at(s, 4.5), at(s, 3.4), at(s, 1.7))); clip(c, sh, () => { V.grain(c, R, { x0: x - w, x1: x + w, y0: top - 8, y1: y - 10 }, 26, [alpha(at(s, 5), .5), alpha(at(s, 1), .32)], .9); for (let k = 1; k < 4; k++) { const yy = lerp(top, y - 11, k / 4) + R.pm(2); line(c, [[x - w, yy], [x + w, yy + .6]], alpha(at(s, .8), .8), 1.1); line(c, [[x - w, yy + 1.2], [x + w * .3, yy + 1.5]], alpha(at(s, 5), .7), .7); } });
    if (ok) { // 笠石と、金の四角錐。学院の塔と同じ形
      blk(16.5, 15, top - 9, top, 3.6); const p = shape([[x - 14, top - 9], [x, top - 27], [x + 14, top - 9]]); stroke(c, p, ink, 1.9); fill(c, p, at(g, 3.2)); fill(c, shape([[x - 14, top - 9], [x, top - 27], [x - 1, top - 9]]), at(g, 4.4)); fill(c, shape([[x + 5, top - 9], [x, top - 27], [x + 14, top - 9]]), at(g, 2)); line(c, [[x - 11, top - 11], [x - .6, top - 24.6]], alpha(at(g, 5), .95), 1.2); el(c, x, top - 27, 2, 2, at(g, 5), ink, .9);
      if (h > 60) { const q = shape([[x - 6, top + 14], [x, top + 6], [x + 6, top + 14], [x + 6, y - 24], [x - 6, y - 24]]); fill(c, q, at(s, 1)); stroke(c, q, alpha(at(s, 5), .8), .8); V.star4(c, x, (top + y) / 2 - 6, 5.4, at(g, 4.4)); } }
    else fill(c, shape([[x - w, top - 5], [x - w * .4, top + 1], [x - 1, top - 8], [x + w * .4, top + 3], [x + w * .8, top], [x + w, top + 8], [x + 4, top + 7], [x - 3, top + 1], [x - w + 2, top + 5]]), at(s, 4.9));
    if (ivy) V.ivy(c, S, [[x - 9, y - 2], [x - 13, y - h * .35], [x - 3, y - h * .55], [x + 11, y - h * .74], [x + 13, y - h * .98]], R, { r: 7.4, hang: 16, bloom: S.has.bloom });
  }
  V.star4 = (c, x, y, r, col) => { c.fillStyle = col; c.fill(A.soft.starPath(x, y, r, 4, .24)); };
  // 欄干。低い壁に、丸い頭の小窓。割れた端は石がむき出しになる
  function parapet(c, S, s, ink, R, u0, u1, v, h, broken) {
    const a = D(u0, v), b = D(u1, v), p = broken ? shape([[a[0], a[1]], [a[0], a[1] - h], [b[0] - 9, b[1] - h], [b[0] - 5, b[1] - h * .7], [b[0] - 1, b[1] - h * .74], [b[0], b[1]]]) : shape([a, [a[0], a[1] - h], [b[0], b[1] - h], b]); stroke(c, p, ink, 1.9); fill(c, p, lin(c, 0, a[1] - h, 0, a[1], at(s, 3.7), at(s, 2.3)));
    clip(c, p, () => { V.grain(c, R, { x0: a[0], x1: b[0], y0: b[1] - h, y1: a[1] }, 24, [alpha(at(s, 5), .45), alpha(at(s, 1), .3)], .9); if (h > 20) for (let x = a[0] + 11; x < b[0] - (broken ? 12 : 6); x += 15) { const y = lerp(a[1], b[1], (x - a[0]) / (b[0] - a[0])) - 5, w = 4, q = pathOf(z => { z.moveTo(x - w, y); z.lineTo(x - w, y - h * .34); z.arc(x, y - h * .34, w, PI, 0); z.lineTo(x + w, y); z.closePath(); }); fill(c, q, at(s, .5)); c.save(); c.translate(-1, 0); stroke(c, q, alpha(at(s, 4.8), .8), .8); c.restore(); } });
    // 手すり石
    const t = shape([[a[0] - 2, a[1] - h - 5], [b[0] - (broken ? 8 : -2), b[1] - h - 5], [b[0] - (broken ? 9 : -2), b[1] - h], [a[0] - 2, a[1] - h]]); stroke(c, t, ink, 1.8); fill(c, t, at(s, 4.4)); line(c, [[a[0] - 1, a[1] - h - 4], [b[0] - (broken ? 9 : 0), b[1] - h - 4]], alpha(at(s, 5), 1), 1);
  }
  // 床の敷石。u0〜u1 を、奥・中・手前の3列に
  function paving(c, S, s, ink, R, u0, u1, edge, fresh) {
    [[0, .34], [.34, .68], [.68, 1]].forEach(([v0, v1], r) => { let u = u0 - (r % 2 ? 14 : 0); while (u < u1) { const w = R.in(25, 36), a = max(u, u0), b = min(u + w, u1); if (b - a > 3) V.block(c, [D(a, v0), D(b, v0), D(b, v1), D(a, v1)], s, 3.85 + r * -.18 + R.pm(.38) + (fresh ? .3 : 0), R, { ink: alpha(ink, .62), lw: 1.1, k: 1, hi: 1.1 }); u += w; } }); void edge;
  }
  // 床の手前の小口。せり出した一段の飾り石
  function cornice(c, S, s, ink, R, u0, u1) { let u = u0; while (u < u1 - 2) { const w = R.in(22, 30), b = min(u + w, u1), p = D(u, 1), q = D(b, 1); V.block(c, [[p[0], p[1]], [q[0], q[1]], [q[0], q[1] + 10], [p[0], p[1] + 10]], s, 3 + R.pm(.25), R, { ink: alpha(ink, .85), lw: 1.2 }); u = b; } const n = 12, l = Array.from({ length: n + 1 }, (_, i) => { const [x, y] = D(lerp(u0, u1, i / n), 1); return [x, y + 11.6]; }); line(c, l, alpha(at(s, .3), .55), 2.6); }

  /* 橋頭を1つ。原点は岸の足もと、右が川 */
  function head(c, side, o) {
    const S = skin(o), s = S('sand'), ink = '#4c3a4f', line0 = S.ice ? mix(ink, '#2c5b8e', .4) : ink, e = SIDE[side], R = rng(e.seed, 4601), F = shape(face(side)); S.lw = 1.9;
    // 裏側の奥行き。向こう側のアーチの輪と、天井の影
    const soff = pathOf(p => { const a = [], b = []; for (let i = 0; i <= 10; i++) { const t = lerp(0, e.arch, i / 10); a.push(ringPt(t, RAD - .5)); const q = ringPt(t, RAD - 1), f = 1 - (i / 10) ** 2.4; b.push([q[0] + 17 * f, q[1] - (7 + 4 * sin(t)) * f]); } p.moveTo(...a[0]); a.forEach(q => p.lineTo(...q)); b.reverse().forEach(q => p.lineTo(...q)); p.closePath(); });
    stroke(c, soff, line0, 1.8); fill(c, soff, lin(c, 20, 160, 110, 40, at(s, .9), at(s, .3))); clip(c, soff, () => { for (let i = 1; i < 9; i++) { const t = e.arch * i / 9, a = ringPt(t, RAD), b = ringPt(t, RAD - 1); const f = 1 - (i / 9) ** 2.4; line(c, [a, [b[0] + 18 * f, b[1] - 8 * f]], alpha('#241830', .7), 1.1); line(c, [[a[0], a[1] + 1.2], [b[0] + 18 * f, b[1] - 6.8 * f]], alpha(at(s, 2.4), .35), .7); } });
    // ---- 正面の石積み ----
    stroke(c, F, line0, 2.2); fill(c, F, at(s, 1)); clip(c, F, () => {
      for (let r = 0; r < 9; r++) { const y0 = 36 + r * 15.4; let x = -62 - (r % 2 ? 13 : 0); while (x < 110) { const w = R.in(19, 31); V.block(c, [[x, y0 + R.pm(.8)], [x + w, y0 + R.pm(.8)], [x + w, y0 + 15.4], [x, y0 + 15.4]], s, 2.35 - r * .13 + R.pm(.42), R, { ink: alpha(ink, .72), lw: 1.15, k: .95 }); x += w; } }
      c.fillStyle = lin(c, 0, 40, 0, 62, alpha('#2c1b38', .5), alpha('#2c1b38', 0)); c.fillRect(-70, 30, 200, 34); c.fillStyle = lin(c, 0, 118, 0, 172, alpha('#2b3a4e', 0), alpha('#2b3a4e', .5)); c.fillRect(-70, 118, 120, 60);
    });
    // アーチの輪石
    const N = side === 'L' ? 8 : 7; for (let i = 0; i < N; i++) { const a = e.arch * i / N, b = e.arch * (i + 1) / N, out = RAD + RING + (i % 2 ? 0 : 3.4), q = [ringPt(a, out), ringPt(b, out), ringPt(b, RAD), ringPt(a, RAD)], p = shape(q); stroke(c, p, line0, 1.6); const v = 2.5 + i * .16 + R.pm(.25), m = ringPt((a + b) / 2, RAD + RING), n = ringPt((a + b) / 2, RAD); fill(c, p, lin(c, ...m, ...n, at(s, v + 1), at(s, v), at(s, v - .9))); clip(c, p, () => V.grain(c, R, V.box(q), 12, [alpha(at(s, 5), .5), alpha(at(s, 1), .35)], .9)); line(c, [ringPt(a + .01, out - 1), ringPt(b - .01, out - 1)], alpha(at(s, 5), .85), 1); }
    // 橋脚のすそ。二段に張り出した土台
    for (const [y, x1, h] of [[128, 25, 14], [142, 30, 16]]) { const q = [[-62, y], [x1, y - 1], [x1 + 2, y + h], [-64, y + h]]; stroke(c, shape(q), line0, 1.7); let x = -62; while (x < x1 - 2) { const w = min(R.in(24, 34), x1 - x); V.block(c, [[x, y], [x + w, y], [x + w + .6, y + h], [x, y + h]], s, 2.7 - (y > 140 ? .7 : 0) + R.pm(.3), R, { ink: alpha(ink, .75), lw: 1.1 }); x += w; } }
    // ---- 床 ----
    const top = shape(deck(side)); stroke(c, top, line0, 2.2); fill(c, top, at(s, 3)); clip(c, top, () => { paving(c, S, s, ink, R, -74, 132); M.crack(c, R, ...D(side === 'L' ? 78 : 62, .1), ...D(side === 'L' ? 64 : 74, .95), 2.6, s); if (side === 'R') M.crack(c, R, ...D(20, .5), ...D(48, .98), 1.9, s); });
    // 割れ口。床石の断面
    { const q = e.tip.map(([v, u]) => D(u, v)), low = q.map(([x, y], i) => [x - 2 - (i % 2) * 3, y + 9 + (i % 2) * 3]); const p = shape([...q, ...low.slice().reverse()]); c.save(); c.clip(pathOf(z => { z.rect(-200, -200, 600, 600); z.addPath(top); }), 'evenodd'); stroke(c, p, line0, 2); fill(c, p, lin(c, 0, q[0][1], 0, q[7][1] + 10, at(s, 1.2), at(s, 2.2))); for (let i = 1; i < 7; i++) line(c, [q[i], low[i]], alpha('#241830', .55), 1); c.restore(); line(c, q, alpha(at(s, 5), .9), 1.3); }
    cornice(c, S, s, ink, R, -72, e.tip[7][1] + 1);
    // ---- 欄干 ----
    e.rail.forEach(([a, b]) => parapet(c, S, s, ink, R, a, b, .1, 25, true)); e.posts.forEach(([u, h, ok], i) => post(c, S, s, line0, R, u, h, ok, i === 0));
    e.front.forEach(([a, b, h]) => parapet(c, S, s, ink, R, a, b, .98, h, true));
    // 落ちた石と、床に残った破片
    const chunk = (x, y, w, v) => { el(c, x + 2, y + w * .32, w * .9, w * .24, alpha('#3a2440', .4)); const q = [[x - w * .7, y - w * .1], [x - w * .1, y - w * .52], [x + w * .72, y - w * .3], [x + w * .8, y + w * .16], [x + w * .1, y + w * .4], [x - w * .66, y + w * .26]]; stroke(c, shape(q), line0, 1.6); fill(c, shape(q), at(s, v - .8)); fill(c, shape([q[0], q[1], q[2], [x + w * .12, y]]), at(s, v + 1)); fill(c, shape([q[0], [x + w * .12, y], q[4], q[5]]), at(s, v)); line(c, [q[0], [x + w * .12, y], q[2]], alpha(at(s, 5), .8), .9); };
    (side === 'L' ? [[-92, 62, 13, 3], [-76, 78, 9, 2.6], [-106, 80, 8, 3], [62, 8, 7, 3.4]] : [[-86, 58, 11, 3], [-104, 70, 14, 2.8], [-80, 82, 9, 2.6], [-46, 24, 6, 3.6], [58, 2, 6, 3.4]]).forEach(q => chunk(...q));
    if (side === 'L') { const [x, y] = D(46, .55), g = S('brass'); el(c, x + 3, y + 5, 15, 4, alpha('#3a2440', .4)); const p = shape([[x - 13, y + 3], [x + 3, y - 12], [x + 15, y + 2], [x + 4, y + 7]]); stroke(c, p, line0, 1.8); fill(c, p, at(g, 3)); fill(c, shape([[x - 13, y + 3], [x + 3, y - 12], [x + 4, y + 7]]), at(g, 4.3)); line(c, [[x - 9, y + 1.6], [x + 1.6, y - 9]], alpha(at(g, 5), .9), 1.1); } // 折れた柱の、落ちた笠
    // ---- 緑 ----
    green(c, S, R, side);
    if (S.has.hot) { clip(c, F, () => { c.fillStyle = lin(c, 0, 20, 0, 150, '#ff7a2630', '#ff5a1c90'); c.fillRect(-80, 20, 220, 160); }); clip(c, top, () => { c.fillStyle = '#ff9a3a50'; c.fillRect(-80, -40, 220, 90); }); }
    if (S.ice) iced(c, R, side);
  }
  // 橋で使う材質。M.skin に、旗の問い合わせを足したもの
  function skin(o) { const st = V.words(o.state), S = M.skin({ ...o, state: [...st].filter(k => k !== 'hot' && k !== 'bloom').join('+') || 'normal' }); S.has = { hot: st.has('hot'), bloom: st.has('bloom') }; return S; }
  function green(c, S, R, side) {
    const m = S('moss'), lf = S('leaf'), drop = (x, y, l) => { const q = [[x, y]]; for (let i = 1; i <= 5; i++) q.push([x + sin(i * 1.3 + x) * 3.4, y + l * i / 5]); line(c, q, at(lf, .6), 2, true); for (let i = 0; i <= 8; i++) { const j = i / 8 * 5, a = q[floor(j)], b = q[min(5, floor(j) + 1)], f = j - floor(j), px = lerp(a[0], b[0], f), py = lerp(a[1], b[1], f); for (const d of [-1, 1]) el(c, px + d * 3, py + d, 3.2, 1.7, at(lf, 1.8 + (i % 3) * .8 + (d < 0 ? .5 : 0)), alpha(at(lf, .2), .5), .5, d * .5 + .3); } };
    const spots = side === 'L' ? [[-44, 47, 16, 7], [24, 34, 13, 6], [78, 33, 11, 6], [-30, 128, 18, 7], [10, 127, 15, 6], [-52, 140, 15, 8]] : [[-52, 46, 13, 6], [4, 35, 16, 7], [66, 33, 10, 5], [-46, 127, 15, 7], [2, 128, 18, 7], [-20, 142, 14, 7]]; spots.forEach(q => V.moss(c, R, q[0], q[1], q[2], q[3], m, 10));
    (side === 'L' ? [[30, 38, 54], [82, 36, 40], [-38, 51, 30]] : [[8, 40, 40], [60, 36, 62], [70, 36, 30], [-28, 48, 26]]).forEach(q => drop(...q));
    // すその茂み。崖の緑へつなぐ
    for (let i = 0; i < 26; i++) { const x = R.in(-66, 26), y = 152 + R.pm(9) - abs(x + 20) * .05, r = R.in(6, 13); el(c, x, y + 3, r, r * .72, at(lf, .8)); } for (let i = 0; i < 34; i++) { const x = R.in(-66, 26), y = 149 + R.pm(9), r = R.in(3.4, 7.4); el(c, x, y, r, r * .66, at(lf, R.in(1.7, 2.9))); } for (let i = 0; i < 26; i++) { const x = R.in(-64, 20), y = 144 + R.pm(7), r = R.in(1.8, 4); el(c, x, y, r, r * .6, at(lf, R.in(3.5, 4.7))); }
    for (const [x, y] of side === 'L' ? [[-34, 20], [48, 26], [-12, 9]] : [[-22, 25], [36, 24], [-60, 0]]) A.tuft(c, x, y, 11, lf.slice(1, 5), R, 5);
    if (S.has.bloom) spots.forEach(([x, y], i) => { V.bloom(c, x - 4, y - 3, 5, i, S); V.bloom(c, x + 7, y, 4, i + 1, S); });
  }
  function iced(c, R, side) {
    const e = SIDE[side], l = (u0, u1, v, n = 10) => Array.from({ length: n + 1 }, (_, i) => D(lerp(u0, u1, i / n), v)), end = e.tip[7][1];
    const top = shape(deck(side)); clip(c, top, () => { c.fillStyle = '#eefaff8c'; c.fillRect(-90, -40, 240, 100); for (let i = 0; i < 44; i++) { const [x, y] = D(R.in(-70, 120), R()); el(c, x, y, R.in(3, 13), R.in(1, 2.8), alpha('#ffffff', R.in(.4, .85))); } });
    V.rime(c, R, l(-72, end, 1, 14), 6.4); V.rime(c, R, e.tip.map(([v, u]) => D(u, v)).slice(0, 6), 5); e.posts.forEach(([u, h, ok]) => { const [x, y] = D(u, .1); V.rime(c, R, [[x - 17, y - h - (ok ? 9 : 4)], [x + 17, y - h - (ok ? 9 : 0)]], 4); if (ok) V.rime(c, R, [[x - 9, y - h - 15], [x, y - h - 27], [x + 9, y - h - 15]], 5); V.drips(c, [[x - 12, y - h + 1, 13, 2], [x - 2, y - h + 1, 19, 2.4], [x + 9, y - h + 1, 11, 1.8]]); });
    e.rail.forEach(([a, b]) => V.rime(c, R, l(a, b - 9, .1, 5).map(([x, y]) => [x, y - 30]), 4.4)); e.front.forEach(([a, b, h]) => V.rime(c, R, l(a, b - 9, .98, 3).map(([x, y]) => [x, y - h - 5]), 4));
    const list = []; for (let i = 0; i < 13; i++) { const u = lerp(-66, end - 3, (i + R.in(.2, .8)) / 13), [x, y] = D(u, 1); list.push([x, y + 10, R.in(12, 34) * (i % 3 === 1 ? 1.35 : 1), R.in(2, 3.6)]); } for (let i = 1; i < 7; i++) { const [x, y] = ringPt(e.arch * (i + .3) / 7, RAD); if (y < 130) list.push([x + 3, y, R.in(14, 30), R.in(2, 3.4)]); } V.drips(c, list); V.rime(c, R, [[-62, 128], [25, 127]], 4.6); V.rime(c, R, [[-62, 142], [30, 141]], 4);
    c.save(); c.globalAlpha = .5; for (let i = 0; i < 7; i++) { const x = R.in(-54, 40), y = R.in(56, 120); c.fillStyle = '#ffffff'; c.fill(A.soft.starPath(x, y, R.in(3, 6), 6, .3)); } c.restore();
  }
  // ---- かかった橋 ---- 大きくなった橋頭が、まんなかで出会った姿。grow が2なら欄干もつながる
  const W0 = 669, U1 = 238; // 中央は u=238
  const both = f => { c2(f, W0, 1); c2(f, 1145, -1); }; let c2;
  function span(c, o) {
    const S = skin(o), s = S('sand'), ink = '#4c3a4f', R = rng(9, 4602), grow = o.grow; S.lw = 1.9;
    const run = (x, d, f) => { c.save(); c.translate(x, Y0); c.scale(d, 1); f(); c.restore(); }, crown = u => { const t = clamp((u - 100) / (U1 - 100), 0, 1); return 46.4 - 5.6 * (1 - (1 - t) ** 2); };
    for (const [x, d, sd] of [[669, 1, 5], [1145, -1, 6]]) run(x, d, () => {
      const q = rng(sd, 4603), S0 = 74, inn = [], out = []; for (let i = 0; i <= 14; i++) { const u = lerp(S0 + 14, U1 + .6, i / 14); const y = u < 100 ? ringPt(Math.acos(clamp((O[0] - u) / RAD, -1, 1)), RAD)[1] : crown(u); inn.push([u, y]); } const F = shape([D(S0, 1), D(140, 1), D(190, 1), [U1 + .6, D(U1, 1)[1]], [U1 + .6, inn[14][1]], ...inn.slice().reverse()]); void out;
      // 天井の影
      const so = shape([...inn, ...inn.slice().reverse().map(([a, b]) => [a + (a > 226 ? 0 : 9), b - 10])]); void so; fill(c, shape([...inn.map(([a, b]) => [a, b - 1]), ...inn.slice().reverse().map(([a, b]) => [a, b + 7])]), alpha('#2a1b34', .82));
      stroke(c, F, ink, 2); fill(c, F, at(s, 1.4)); clip(c, F, () => { for (let r = 0; r < 3; r++) { let u = S0 - (r % 2 ? 10 : 0); while (u < U1) { const w = q.in(20, 30), y = 30 + r * 13; V.block(c, [[u, y], [u + w, y], [u + w, y + 13], [u, y + 13]], s, 2.9 - r * .2 + q.pm(.3), q, { ink: alpha(ink, .7), lw: 1.1 }); u += w; } } });
      // 輪石。まんなかの要石で締まる
      const M0 = 9; for (let i = 0; i < M0; i++) { const a = lerp(92, U1 - 9, i / M0), b = lerp(92, U1 - 9, (i + 1) / M0), y = u => u < 100 ? ringPt(Math.acos(clamp((O[0] - u) / RAD, -1, 1)), RAD)[1] : crown(u), k = lerp(5, 1, i / M0), h = 13 + (i % 2 ? 0 : 2.4), z = [[a - k, y(a) - h], [b - k * .9, y(b) - h], [b, y(b)], [a, y(a)]]; V.block(c, z, s, 3.2 + q.pm(.3), q, { ink, lw: 1.4 }); }
      const T = shape([D(S0, 0), D(150, 0), [U1 + .6, D(U1, 0)[1]], [U1 + .6, D(U1, 1)[1]], D(150, 1), D(S0, 1)]); stroke(c, T, ink, 2); clip(c, T, () => paving(c, S, s, ink, q, S0 - 4, U1 + 20, 0, true)); cornice(c, S, s, ink, q, S0, U1 + 1);
      if (grow > 1) { parapet(c, S, s, ink, q, 40, U1 + 3, .1, 25, false); post(c, S, s, ink, q, 128, 47, 1, false); }
    });
    // 要石と、握手するようにかみ合った継ぎ目
    const g = S('brass'), y = Y0 + D(U1, 1)[1], k = shape([[894, y + 8], [920, y + 8], [915, y + 32], [899, y + 32]]); stroke(c, k, ink, 2); fill(c, k, lin(c, 896, y, 918, y + 30, at(s, 5), at(s, 3.6), at(s, 2.4))); V.star4(c, 907, y + 19, 7.6, at(g, 1.4)); V.star4(c, 906.5, y + 18.4, 6.4, at(g, 4.2));
    line(c, [[907, y - 33], [903, y - 24], [910, y - 15], [904, y - 6], [908, y]], alpha(at(g, 1), .8), 2.6); line(c, [[907, y - 33], [903, y - 24], [910, y - 15], [904, y - 6], [908, y]], at(g, 4.4), 1.3);
    if (grow > 1) c.save(), c.translate(669, Y0), post(c, S, s, ink, R, U1, 60, 1, false), c.restore();
    if (o.vine) { V.ivy(c, S, Array.from({ length: 13 }, (_, i) => [752 + i * 26, y + 5 + 10 * (1 - ((i - 6) / 6) ** 2) * -1 + 8]), R, { r: 6.4, hang: 26, bloom: S.has.bloom }); }
    if (S.ice) { const l = Array.from({ length: 21 }, (_, i) => { const x = lerp(745, 1069, i / 20), u = x < 907 ? x - 669 : 1145 - x; return [x, Y0 + D(u, 1)[1]]; }); V.rime(c, R, l, 6); V.drips(c, l.filter((_, i) => i % 2).map(([x, b]) => [x + R.pm(5), b + 10, R.in(12, 28), R.in(2, 3.4)])); if (grow > 1) V.rime(c, R, l.map(([x, b]) => [x, b - 61]), 4); }
  }
  // ---- つるの橋 ---- 両岸の床から伸びた根が、より合わさって吊り橋になる
  const sag = (x, k = 1) => { const t = (x - 742) / 333; return 4 * t * (1 - t) * k; }, SPAN_V = new Path2D('M736 456Q905 516 1078 456L1086 486Q905 566 730 486Z'), RAIL_V = new Path2D('M676 414Q905 456 1138 414M752 438Q905 492 1064 438');
  function vines(c, o) {
    const S = skin(o), lf = S('leaf'), br = S('bark'), R = rng(5, 4604), rope = (f, w, a = 742, b = 1073) => { const q = Array.from({ length: 25 }, (_, i) => { const x = lerp(a, b, i / 24); return [x, f(x)]; }); line(c, q, '#17343c', w + 2.4, true); line(c, q, at(br, 1.6), w, true); line(c, q.map(([x, y]) => [x - .4, y - w * .2]), at(lf, 2.4), w * .55, true); line(c, q.map(([x, y]) => [x - .6, y - w * .32]), alpha(at(lf, 4.4), .85), w * .2, true); return q; };
    // 影
    c.save(); c.globalAlpha = .3; c.fillStyle = '#173a5e'; c.beginPath(); c.ellipse(907, 592, 0, 0, 0, 0, TAU); c.fill(); c.restore();
    const back = x => 458 + sag(x, 28), front = x => 482 + sag(x, 34), r0 = x => 408 + sag(x, 26) + (abs(x - 907) / 166) ** 2 * 6, r1 = x => 438 + sag(x, 26);
    // 奥の手すり
    rope(r0, 5, 676, 1138); for (let i = 0; i < 9; i++) { const x = 760 + i * 37; line(c, [[x, r0(x)], [x + 2, back(x)]], '#17343c', 3.6); line(c, [[x, r0(x)], [x + 2, back(x)]], at(lf, 1.8), 1.7); }
    // 床。横に編んだ太い枝と、葉のじゅうたん
    const bed = pathOf(p => { p.moveTo(738, back(742) - 3); for (let i = 0; i <= 20; i++) { const x = lerp(738, 1078, i / 20); p.lineTo(x, back(x)); } for (let i = 20; i >= 0; i--) { const x = lerp(732, 1084, i / 20); p.lineTo(x, front(x) + 3); } p.closePath(); }); stroke(c, bed, '#17343c', 3); fill(c, bed, lin(c, 0, 460, 0, 540, at(lf, 1.3), at(lf, .4)));
    clip(c, bed, () => { for (let i = 0; i < 30; i++) { const x = 744 + i * 11.2, a = [x + 3, back(x) - 2], b = [x - 3, front(x) + 4]; line(c, [a, b], at(br, .5), 9); line(c, [a, b], at(br, 2.3 + (i % 3) * .4), 6.4); line(c, [[a[0] - 1.6, a[1]], [b[0] - 1.6, b[1]]], at(br, 4), 1.6); } });
    for (const [f, w] of [[back, 7], [front, 9]]) rope(f, w); for (let i = 0; i < 3; i++) { const ph = i * 2.1; rope(x => lerp(back(x), front(x), .5 + .5 * sin(x * .034 + ph)), 3.4); }
    V.ivy(c, S, Array.from({ length: 14 }, (_, i) => { const x = 740 + i * 25.8; return [x, front(x) + 2]; }), R, { r: 8.6, hang: 32, bloom: S.has.bloom }); V.ivy(c, S, Array.from({ length: 12 }, (_, i) => { const x = 750 + i * 29; return [x, back(x) - 1]; }), R, { r: 6.4, hang: 0, bloom: S.has.bloom });
    // 手前の手すりは低く、足もとが見えるように
    const q = rope(r1, 4.4, 752, 1064); for (let i = 0; i < 7; i++) { const x = 778 + i * 43; line(c, [[x, r1(x)], [x - 1, front(x)]], '#17343c', 3.4); line(c, [[x, r1(x)], [x - 1, front(x)]], at(lf, 2.2), 1.6); } V.ivy(c, S, q.filter((_, i) => i % 3 === 0), R, { r: 5.4, hang: 13, bloom: S.has.bloom }); V.ivy(c, S, Array.from({ length: 8 }, (_, i) => { const x = 682 + i * 64; return [x, r0(x)]; }), R, { r: 5.8, hang: 12, bloom: S.has.bloom });
    if (S.ice) { V.rime(c, R, Array.from({ length: 15 }, (_, i) => { const x = 744 + i * 23.4; return [x, front(x) - 5]; }), 6); V.rime(c, R, q.filter((_, i) => i % 2 === 0).map(([x, y]) => [x, y - 3]), 4); V.drips(c, Array.from({ length: 15 }, (_, i) => { const x = 752 + i * 22; return [x, front(x) + 7, R.in(14, 34), R.in(2, 3.6)]; })); }
  }
  // 影だけの橋。ほかの物の影と同じ向きに倒した、橋頭そのままの形。欠けた端と欄干の柱が写る
  function shadows(c, t) { for (const [side, x] of [['L', 676], ['R', 1138]]) { c.save(); c.translate(x, 506); c.transform(1, 0, -.42, -.46, 0, 0); c.scale(side === 'L' ? 1 : -1, 1); c.globalAlpha = .56 + .07 * sin(t * 1.4 + x); fill(c, SHAPE_TOP[side], '#231f58'); c.globalAlpha *= .5; for (const u of [-30, 6, 42, 78]) line(c, [D(u, 0), D(u - 3, 1)], '#5a63a0', 1.6); line(c, [D(-68, .5), D(96, .5)], '#5a63a0', 1.6); c.restore(); } }
  const SHAPE_TOP = {}; for (const k of ['L', 'R']) { const e = SIDE[k], p = pathOf(q => { poly(q, deck(k)); q.closePath(); }), add = l => p.addPath(pathOf(z => { poly(z, l); z.closePath(); })); e.posts.forEach(b => add(postBox(b))); e.rail.forEach(([a, b]) => { const s = D(a, .08), u = D(b, .08); add([[s[0], s[1]], [s[0], s[1] - 30], [u[0] - 6, u[1] - 30], u]); }); SHAPE_TOP[k] = p; }

  Z.head = (c, side, o = {}) => { const [x, d] = BASE[side]; c.save(); c.translate(x, Y0); c.scale(d, 1); head(c, side, { role: 'target', lod: 2, ...o }); c.restore(); }; Z.span = (c, o) => span(c, { role: 'target', lod: 2, ...o }); Z.vines = (c, o) => vines(c, { role: 'target', lod: 2, ...o });
  Object.assign(Z, { WATER, bank, H, STONES, POOLS, PLANTS, deep, tile, SHAPE, SPAN_V, RAIL_V, BASE, Y0, shadows, D, skin });
})(ObjectArt);
