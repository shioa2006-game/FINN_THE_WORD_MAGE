/* 倒れた丸太（Phase 3.0-D）。
   3.0-B は骨組みが1種類で、番号を変えても左右と色しか変わらなかった。
   ここでは「なぜ倒れ、どれだけたったか」を番号から決め、骨組み・端の形・樹皮・枝・節・苔を組み合わせる。
   燃焼と焦げは 3.0-B の描き方に、新しい骨組みを渡して使う。 */
(A => {
  'use strict';
  const { rng, wave1, clamp, lerp, mix, alpha, PALETTE, LINE, pathOf, fill, stroke, clip, sliver, limbPath, tone, TAU, memo } = A, M = A.matter, old = A.old.log, { el, line: rule, at: hue, lin } = M;
  const { sin, cos, PI, max, min, hypot, sqrt, floor, atan2, abs, pow, round } = Math;
  /* 履歴。bend 反り、thin 細い端の太さの割合、far 遠い端、near 手前の端、stubs 枝の本数、moss 苔の量(0〜1) */
  const FATE = {
    storm:  { name: '嵐で折れた',     bend: 3, thin: [.74, .9],  far: 'torn', near: 'rings', stubs: [2, 3], moss: [.1, .35], limb: 0 },
    felled: { name: '切り出された',   bend: 1, thin: [.9, 1],    far: 'sawn', near: 'rings', stubs: [0, 1], moss: [0, .12], limb: 0 },
    hollow: { name: '中が空になった', bend: 2, thin: [.86, 1],   far: 'snap', near: 'hollow', stubs: [0, 2], moss: [.35, .65], limb: 0 },
    forked: { name: '二またの',       bend: 4, thin: [.56, .7],  far: 'snap', near: 'rings', stubs: [1, 2], moss: [.1, .4], limb: 1 },
    bowed:  { name: '反りのある',     bend: 9, thin: [.62, .8],  far: 'torn', near: 'axe',   stubs: [1, 3], moss: [.15, .45], limb: 0 },
    old:    { name: '苔むした',       bend: 3, thin: [.8, .95],  far: 'snap', near: 'worn',  stubs: [0, 1], moss: [.8, 1], limb: 0 }
  }, ORDER = ['old', 'storm', 'felled', 'hollow', 'forked', 'bowed'];
  const RIND = {
    plate: PALETTE.bark, ridge: ['#30232f', '#4f3a3c', '#74584c', '#9b7b62', '#c3a27e', '#e8cea2'],
    pine: ['#3a1d2b', '#653239', '#97503f', '#c17650', '#e0a26c', '#f7d09a'], birch: ['#40343e', '#786a68', '#ab9f94', '#d6cabb', '#f0e8d6', '#fffbf2']
  };
  const shape = memo(seed => {
    const R = rng(seed, 181), fate = ORDER[((floor(seed) % 6) + 6) % 6], F = FATE[fate], dir = R.sign(), r = fate === 'old' ? R.in(20, 21.5) : R.in(17.5, 20.5), thin = R.in(...F.thin), len = R.in(136, 152), mid = R.pm(5), x0 = mid - dir * len * .53, x1 = mid + dir * len * .47, arch = F.bend * R.in(.6, 1) * (F.bend > 5 ? 1 : R.sign()), w = wave1(R, 5), q = [];
    // 遠い端(u=0) → 手前の木口(u=1)。下の縁が地面から離れすぎないよう、反りは上へだけ
    for (let i = 0; i <= 10; i++) { const u = i / 10, k = r * lerp(thin, 1.04, pow(u, .8)) * (1 + w(u) * .055); q.push([lerp(x0, x1, u), 4 - k - max(0, arch) * sin(u * PI) - (arch < 0 ? -arch * (1 - sin(u * PI)) * .7 * (1 - u) : 0), k]); }
    const e = q[10], face = { x: e[0], y: e[1], ry: e[2] + 1.4, rx: e[2] * R.in(.5, .68), cx: R.pm(.24), cy: R.pm(.2), dir }, a = q[0], tips = [];
    // 遠い端の輪郭
    const n = F.far === 'torn' ? 11 : F.far === 'snap' ? 9 : 8, peak = R.pm(.7), long = F.far === 'torn' ? R.in(12, 22) : F.far === 'snap' ? R.in(3, 7) : 0;
    for (let i = 0; i <= n; i++) { const u = clamp(i / n * 2 - 1 + (i && i < n ? R.pm(.08) : 0), -1, 1); tips.push([a[0] - dir * (F.far === 'sawn' ? sqrt(max(0, 1 - u * u)) * a[2] * .3 : (i % 2 ? R.in(.35, .8) : R.in(-.15, .3)) * (F.far === 'torn' ? 9 : 7) + max(0, 1 - abs(u - peak) * 1.3) * long), a[1] + u * a[2] * .98]); }
    const at = u => { const x = clamp(u, 0, 1) * 10, i = min(9, floor(x)), f = x - i; return [lerp(q[i][0], q[i + 1][0], f), lerp(q[i][1], q[i + 1][1], f), lerp(q[i][2], q[i + 1][2], f)]; };
    // 枝の跡：本数、場所、向き、長さ、折れたか切られたか
    const stubs = [], count = floor(R.in(F.stubs[0], F.stubs[1] + .99)), used = []; for (let i = 0; i < count; i++) { let u = 0; for (let t = 0; t < 12; t++) { u = R.in(.1, .82); if (used.every(v => abs(v - u) > .17)) break; } used.push(u); const [x, y, k] = at(u), l = R() < .3 ? R.in(5, 8) : R.in(11, fate === 'storm' ? 27 : 19), rr = R.in(3, 5.6), t = -PI / 2 + R.sign() * R.in(.12, .85), bend = R.pm(.35); stubs.push({ u, r: rr, cut: fate === 'felled' || R() < .35, line: [[x - cos(t) * 5, y - k * .7, rr * 1.35], [x + cos(t) * l * .5, y - k * .9 + sin(t) * l * .4, rr], [x + cos(t + bend) * l, y - k * .9 + sin(t + bend) * l, rr * .82]], a: t + bend }); }
    // 二また：遠い側へ伸びるもう1本
    let limb = null; if (F.limb) { const [x, y, k] = at(R.in(.42, .55)), l = R.in(42, 54), up = R.in(.42, .62); limb = []; for (let i = 0; i <= 5; i++) { const u = i / 5; limb.push([x - dir * l * u, y - k * .35 - l * up * pow(u, 1.15), lerp(k * .72, k * .42, u)]); } const [tx, ty, tr] = limb[5]; stubs.push({ u: .3, r: tr, limb: 1, cut: false, line: limb, a: atan2(-up, -dir) }); }
    const amount = R.in(...F.moss), moss = [], drift = R.in(.15, .8); for (let i = 0, m = round(amount * 7 + (amount > .05 ? 1 : 0)); i < m; i++) { const u = clamp(amount > .7 ? (i + .5) / m + R.pm(.05) : drift + R.pm(.28), .05, .93), [x, y, k] = at(u); moss.push([x, y - k * R.in(.72, .9), R.in(9, 16) * (.8 + amount * .7), k * R.in(.18, .34) * (.7 + amount * .6)]); }
    const knots = Array.from({ length: floor(R.in(0, 2.9)) }, (_, i) => ({ u: i ? R.in(.62, .9) : R.in(.12, .42), v: i ? R.in(-.05, .35) : R.in(-.4, -.05), r: i ? R.in(1.6, 2.3) : R.in(2.6, 3.9), a: R.pm(.5) })), peel = Array.from({ length: fate === 'old' ? 1 : floor(R.in(0, 2.7)) }, (_, i) => ({ u: clamp((i ? .26 : .68) + R.pm(.14), .16, .84), v: i ? R.in(-.45, -.1) : R.in(-.2, .3), lu: i ? R.in(.09, .15) : R.in(.16, .3), v2: i ? R.in(.13, .2) : R.in(.2, .36) })), cracks = Array.from({ length: floor(R.in(0, 2.6)) }, () => ({ u: R.in(.08, .55), l: R.in(.2, .42), v: R.in(-.45, .4) }));
    const cap = { old: ['caps', 'shelf'], hollow: ['caps', 'shelf', ''], storm: ['', 'shelf', ''], forked: ['', 'caps'], bowed: ['shelf', '', ''], felled: ['', ''] }[fate], fungi = R.pick(cap), rind = fate === 'old' ? 'plate' : R.pick(['plate', 'ridge', 'pine', 'birch']), sprouts = Array.from({ length: 4 }, (_, i) => { const u = .14 + i * .22 + R.pm(.05), [x, y, k] = at(u); return { x, y: y - k * .85, h: R.in(13, 23), a: -PI / 2 + R.pm(.4), n: 4 + floor(R() * 2) }; });
    const top = min(...q.map(p => p[1] - p[2]), ...stubs.map(s => s.line[s.line.length - 1][1] - s.r * 1.2)), xs = [...tips.map(t => t[0]), face.x + face.rx, face.x - face.rx, ...stubs.flatMap(s => s.line.map(p => p[0]))];
    for (let i = knots.length - 1; i >= 0; i--) if (peel.some(p => abs(p.u - knots[i].u) < p.lu / 2 + .1)) knots.splice(i, 1); // はがれた面に節が入ると、目に見える
    return { seed, fate, name: F.name, F, dir, r, q, face, tips, at, stubs, limb, moss, amount, knots, peel, cracks, fungi, rind, sprouts, box: { x0: min(...xs, -90) - 12, x1: max(...xs, 90) + 12, y0: top - 34, y1: 20 }, anchors: { top: [0, top], grip: at(.5).slice(0, 2) } };
  });

  // 胴の上の点。u は長さ、v は上下(-1〜1)
  const on = (G, u, v) => { const [x, y, k] = G.at(u); return [x, y + v * k, k]; };
  // 木口の輪郭。丸太ごとに少しいびつ
  function ring(p, F, k, seed) { const R = rng(seed, 184), n = 26, q = [], a = R() * 6, m = R.in(.02, .05); for (let i = 0; i < n; i++) { const t = i / n * TAU, w = 1 + m * sin(t * 3 + a) + .02 * sin(t * 5 - a); q.push([F.x + cos(t) * F.rx * k * w + F.cx * F.rx * (1 - k), F.y + sin(t) * F.ry * k * w + F.cy * F.ry * (1 - k)]); } A.smooth(p, q); }
  function rindMarks(c, G, B, R, lod) {
    const L = G.dir;
    if (G.rind === 'birch') { // 白い皮：まわりを巻く短い横すじと、黒い切れ目
      for (let i = 0; i < (lod > 1 ? 46 : 24); i++) { const u = R.in(.02, .98), v = R.pm(.85), h = R.in(.08, .34), a = on(G, u, v - h), b = on(G, u, v + h), bow = -L * 2.2 * sqrt(1 - v * v); c.strokeStyle = alpha(B[R() < .3 ? 0 : 1], R.in(.4, .85)); c.lineWidth = R.in(.6, 1.7); c.lineCap = 'round'; c.beginPath(); c.moveTo(a[0], a[1]); c.quadraticCurveTo(a[0] + bow, (a[1] + b[1]) / 2, b[0], b[1]); c.stroke(); }
      for (let i = 0; i < 5; i++) { const [x, y] = on(G, R.in(.08, .92), R.in(-.5, .5)); c.fillStyle = B[0]; c.beginPath(); c.moveTo(x - 4, y - 2.5); c.quadraticCurveTo(x, y + 1, x + 4, y - 2.8); c.quadraticCurveTo(x + 1, y + 4, x - 4, y - 2.5); c.fill(); }
    } else if (G.rind === 'ridge') { // 長いひだ
      for (let i = 0; i < 24; i++) { const u = R(), v = R.pm(.88), l = R.in(.16, .42), a = on(G, u, v), b = on(G, min(1, u + l), v + R.pm(.1)); c.fillStyle = alpha(B[0], .7); c.beginPath(); sliver(c, a[0], a[1], b[0], b[1], R.in(.8, 1.7), R.pm(2)); c.fill(); if (v < .2 && lod > 1) { c.fillStyle = alpha(B[5], .5); c.beginPath(); sliver(c, a[0], a[1] + 1.5, b[0], b[1] + 1.5, .6, 0); c.fill(); } }
    } else { // うろこ状の厚い皮。松は大きく赤い板
      const pine = G.rind === 'pine', n = (pine ? 22 : 32) * (lod > 1 ? 1 : .6); for (let i = 0; i < n; i++) { const u = R.in(.04, .97), v = R.in(-.84, .74), [x, Y, k] = on(G, u, v), sq = sqrt(1 - v * v), l = pine ? R.in(11, 21) : R.in(6, 14), h = (pine ? R.in(2.6, 4.6) : R.in(1.5, 3)) * sq + .5, d = v < -.42 ? 4 : v < .08 ? 3 : 2, sk = R.pm(1.4); void k; const p = (o, w) => pathOf(z => { z.moveTo(x - l * .5, Y + o + sk); z.lineTo(x - l * .28, Y - h * .7 * w + o); z.lineTo(x + l * .24, Y - h * .8 * w + o - sk * .4); z.lineTo(x + l * .52, Y + o - sk); z.lineTo(x + l * .27, Y + h * .75 * w + o); z.lineTo(x - l * .3, Y + h * .8 * w + o); z.closePath(); }); fill(c, p(1.2, 1.12), alpha(B[0], .72)); fill(c, p(0, 1), B[d]); if (lod > 1) { c.fillStyle = alpha(B[5], .5); c.beginPath(); sliver(c, x - l * .34, Y - h * .45, x + l * .32, Y - h * .5, .55); c.fill(); if (pine && R() < .6) { c.fillStyle = alpha(B[1], .6); c.beginPath(); sliver(c, x - l * .3, Y + h * .2, x + l * .25, Y + h * .1, .5); c.fill(); } } }
    }
  }
  function draw(c, G, o = {}) {
    const state = o.state || 'normal', parts = state.split('+'); if (parts.includes('fire') || parts.includes('burnt')) return scorched(c, G, o);
    const lod = o.lod ?? 2, role = o.role || 'target', bloom = parts.includes('bloom'), stone = parts.includes('stone'), pale = parts.includes('pale');
    const wan = cols => pale ? cols.map((h, i) => mix(mix(h, '#8d88ad', .5), '#f7f5ff', .5 + i * .085)) : cols, air = cols => wan(tone(cols, role, o.haze, o.fade)), bark = air(stone ? A.STONE : RIND[G.rind]), wood = air(stone ? A.STONE.slice(1) : G.rind === 'birch' ? ['#7a4d43', '#ad7d58', '#d8ac76', '#efd09c', '#fcebc4'] : G.rind === 'pine' ? ['#73382f', '#a86043', '#d58f5a', '#f0bf82', '#fce0ac'] : PALETTE.wood), line = stone ? LINE.rock : pale ? '#7f7a9e' : LINE.bark, lw = role === 'target' ? 2.3 : 0;
    const { q, face: F, tips, dir, stubs } = G, sd = G.seed;
    if (!o.up) { const w = abs(q[10][0] - q[0][0]) * .54; c.fillStyle = '#241c3470'; c.beginPath(); c.ellipse((q[0][0] + q[10][0]) / 2, 3.8, w, 4.6, 0, 0, TAU); c.fill(); }
    const body = limbPath(q), split = pathOf(p => { p.moveTo(q[1][0], q[1][1] - q[1][2]); tips.forEach(t => p.lineTo(t[0], t[1])); p.lineTo(q[1][0], q[1][1] + q[1][2]); p.closePath(); }), disc = pathOf(p => ring(p, F, 1, sd)), arms = stubs.map(s => limbPath(s.line));
    if (lw) { [body, split, disc].forEach(p => stroke(c, p, line, lw)); arms.forEach(p => stroke(c, p, line, lw * .92)); }
    // 枝と、もう1本の幹
    stubs.forEach((s, i) => {
      A.bark(c, s.line, bark, rng(sd + i, 185), { lod: s.limb ? lod : min(lod, 1), level: s.limb, deep: s.limb ? 1.2 : 1 }); const n = s.line.length, [x, y, k] = s.line[n - 1], R = rng(sd + i, 186); c.save(); c.translate(x, y); c.rotate(s.a + PI / 2);
      const e = s.cut ? pathOf(p => p.ellipse(0, 0, k, k * .5, 0, 0, TAU)) : pathOf(p => { p.moveTo(-k, 1.5); const m = 6; for (let j = 0; j <= m; j++) p.lineTo(lerp(-k, k, j / m), j % 2 ? -R.in(.6, 1.7) * k * .7 : R.in(-.2, .4) * k * .4); p.lineTo(k, 1.5); p.quadraticCurveTo(0, k * .7, -k, 1.5); p.closePath(); }); if (lw) stroke(c, e, line, 1.7); fill(c, e, wood[s.cut ? 2 : 3]); if (s.cut) { c.fillStyle = wood[4]; c.beginPath(); c.ellipse(-.3, -.2, k * .74, k * .34, 0, 0, TAU); c.fill(); if (lod) { c.strokeStyle = wood[1]; c.lineWidth = .6; c.beginPath(); c.ellipse(0, 0, k * .42, k * .2, 0, 0, TAU); c.stroke(); } } else if (lod) { c.fillStyle = wood[1]; c.beginPath(); for (let j = 0; j < 3; j++) sliver(c, lerp(-k, k, (j + .7) / 3.4), k * .3, lerp(-k, k, (j + .7) / 3.4), -k * .6, .6); c.fill(); } c.restore();
    });
    // 遠い端：折れた木の中
    clip(c, split, () => {
      const a = q[0]; c.fillStyle = lin(c, 0, a[1] - a[2], 0, a[1] + a[2], wood[4], wood[2], wood[0]); c.fillRect(-120, -80, 240, 110); if (!lod || G.F.far === 'sawn') { c.fillStyle = alpha(bark[1], G.F.far === 'sawn' ? 1 : 0); c.fillRect(-120, -80, 240, 110); return; }
      c.fillStyle = alpha(wood[0], .8); c.beginPath(); tips.forEach((t, i) => { if (i % 2 === 0) sliver(c, t[0], t[1], t[0] + dir * 22, t[1] + (a[1] - t[1]) * .12, 1.6); }); c.fill(); c.fillStyle = wood[4]; c.beginPath(); tips.forEach((t, i) => { if (i % 2) sliver(c, t[0], t[1], t[0] + dir * 18, t[1] - .8, 1); }); c.fill();
    });
    const P = rng(sd, 187), far = q[0], jag = G.F.far === 'sawn' ? [-1, 0] : G.F.far === 'torn' ? [4, 17] : [1, 8], edge = pathOf(p => { p.moveTo(F.x + dir * 3, -90); p.lineTo(far[0] + dir * 3, -90); for (let i = 0; i <= 11; i++) p.lineTo(far[0] + dir * (G.F.far === 'sawn' ? -sqrt(max(0, 1 - pow(i / 11 * 2 - 1, 2))) * far[2] * .3 : i % 2 ? P.in(...jag) : P.in(-2, 3)), lerp(far[1] - far[2] - 1, far[1] + far[2] + 1, i / 11)); p.lineTo(far[0], 40); p.lineTo(F.x + dir * 3, 40); p.closePath(); });
    clip(c, edge, () => {
      if (G.F.far === 'sawn') fill(c, split, bark[2]); A.bark(c, q, bark, rng(sd, 188), { lod, level: true, deep: G.rind === 'birch' ? .5 : 1.2, coarse: true });
      clip(c, body, () => {
        if (lod) { rindMarks(c, G, bark, rng(sd, 189), lod); G.peel.forEach((p, i) => bare(c, G, p, bark, wood, rng(sd + i, 190), lod)); G.cracks.forEach((k, i) => { const T = rng(sd + i, 191), n = 7, pts = Array.from({ length: n + 1 }, (_, j) => { const u = j / n, t = on(G, k.u + k.l * u, k.v + T.pm(.07)); return [t[0], t[1], sin(u * PI) * 1.9 + .1]; }); fill(c, limbPath(pts.map(t => [t[0], t[1] + 1, t[2]])), alpha(bark[5], .6)); fill(c, limbPath(pts), mix(bark[0], '#0e0912', .45)); }); G.knots.forEach((k, i) => knot(c, G, k, bark, lod)); }
        c.fillStyle = lin(c, 0, -13, 0, 5, alpha(bark[0], 0), alpha(bark[0], .85)); c.fillRect(-120, -13, 240, 24);
        // もう1本の幹の付け根へ落ちる影
        if (G.limb) { const [x, y, k] = G.limb[1]; c.save(); c.translate(dir * 3, 5); fill(c, limbPath(G.limb.slice(0, 3)), alpha(bark[0], .4)); c.restore(); void x; void y; void k; }
      });
    });
    butt(c, G, wood, bark, disc, lod, line, stone || pale);
    if (!stone) { const cols = air(PALETTE.moss); G.moss.forEach((m, i) => A.moss(c, rng(sd + i, 192), ...m, lod, cols, 1.1)); if (lod && G.amount > .6) drip(c, G, rng(sd, 193), cols); if (lod && G.fungi) fungi(c, G, rng(sd, 194), air, line, lw); }
    if (bloom) blossom(c, G, air(PALETTE.green), line, lod, o.grow);
    if (!o.up && o.grass !== false) { const T = rng(sd, 195), g = air(stone ? A.STONE.slice(1, 5) : PALETTE.green.slice(1, 5)), n = 4 + floor(T() * 4); for (let i = 0; i < n; i++) A.tuft(c, T.pm(84), 5.5 + T() * 2, T.in(6, 14), g, T, 6); if (lod && G.fate === 'old') for (const s of [-1, 1]) fern(c, G.at(s < 0 ? .16 : .8)[0], 5, 17 * T.in(.8, 1.1), g, T); }
    if (bloom && !(o.grow < .7)) A.petals(c, rng(sd, 196), 88, 26, lod);
  }
  // 節：盛り上がった輪と暗い芯
  // 節。明るい白目のような輪は作らず、盛り上がった縁と暗い穴だけにする（目に見えないように）
  function knot(c, G, k, B, lod) { const [x, y] = on(G, k.u, k.v), r = k.r, a = k.a; el(c, x + .4, y + .8, r * 1.35, r, alpha(B[0], .7), 0, 0, a); el(c, x, y, r * 1.25, r * .9, B[2], 0, 0, a); el(c, x - r * .16, y - r * .16, r * .98, r * .7, B[3], 0, 0, a); el(c, x + r * .06, y + r * .06, r * .8, r * .56, B[1], 0, 0, a); el(c, x + r * .1, y + r * .12, r * .58, r * .4, B[0], 0, 0, a); if (lod > 1) for (const s of [-1, 1]) { c.fillStyle = alpha(B[0], .6); c.beginPath(); sliver(c, x - r * 3.2, y + s * r * .5, x + r * 2.6, y + s * r * .8, .6, s * r * 1.3); c.fill(); } }
  // 樹皮がはがれて木の肌が出た所。幹に沿って裂けた形にし、両端はささくれさせる
  function bare(c, G, k, B, wood, R, lod) {
    const row = (s, n) => Array.from({ length: n + 1 }, (_, i) => { const t = i / n, f = pow(sin(clamp(t, .03, .97) * PI), .45); return [t, s * k.v2 * f * R.in(.7, 1.15)]; }), pt = ([t, v]) => { const q = on(G, clamp(k.u + (t - .5) * k.lu, .03, .97), k.v + v); return [q[0], q[1]]; }, up = row(-1, 7).map(pt), lo = row(1, 6).map(pt).reverse();
    // 端：ぎざぎざに裂ける
    const tear = (a, b, d) => [.3, .5, .72].map((t, i) => [lerp(a[0], b[0], t) + d * (i % 2 ? -3 : 3.5) * R.in(.6, 1.2), lerp(a[1], b[1], t)]), q = [...up, ...tear(up[7], lo[0], 1), ...lo, ...tear(lo[6], up[0], -1)], p = pathOf(z => A.poly(z, q)), y0 = min(...q.map(e => e[1])), y1 = max(...q.map(e => e[1]));
    c.save(); c.translate(-.7, -1.3); fill(c, p, B[0]); c.restore(); c.save(); c.translate(.4, 1.1); fill(c, p, alpha(B[4], .8)); c.restore(); c.fillStyle = lin(c, 0, y0, 0, y1, mix(wood[2], B[1], .35), wood[3], wood[2]); c.fill(p);
    // 木目は幹に沿って流す
    clip(c, p, () => { c.fillStyle = alpha(mix(wood[1], B[1], .3), .75); c.beginPath(); for (let i = 0; i < (lod > 1 ? 7 : 4); i++) { const v = R.pm(.85), a = R.in(-.05, .4), b = pt([a, v * k.v2]), d = pt([a + R.in(.35, .7), v * k.v2 + R.pm(.03)]); sliver(c, b[0], b[1], d[0], d[1], R.in(.35, .7)); } c.fill(); c.fillStyle = alpha(wood[wood.length - 1], .5); c.beginPath(); for (let i = 0; i < 2; i++) { const b = pt([R.in(.1, .4), R.pm(.4) * k.v2]), d = pt([R.in(.6, .9), R.pm(.4) * k.v2]); sliver(c, b[0], b[1], d[0], d[1], .5); } c.fill(); });
  }
  // 手前の端
  function butt(c, G, wood, bark, disc, lod, line, plain) {
    const F = G.face, kind = G.F.near, sd = G.seed, lit = F.dir < 0, lap = (k, h) => { c.fillStyle = h; c.beginPath(); ring(c, F, k, sd); c.fill(); }, rind = G.rind === 'birch' ? .92 : .86;
    fill(c, disc, bark[2]); clip(c, disc, () => { c.fillStyle = bark[lit ? 4 : 3]; c.fillRect(F.x - F.rx, F.y - F.ry * 1.1, F.rx * 2, F.ry * .8); c.fillStyle = bark[0]; c.fillRect(F.x - F.rx * 1.1, F.y + F.ry * .5, F.rx * 2.2, F.ry); });
    lap(rind + .01, wood[0]); const face = pathOf(p => ring(p, F, rind - .03, sd)), X = F.x + F.cx * F.rx, Y = F.y + F.cy * F.ry;
    clip(c, face, () => {
      c.fillStyle = lin(c, F.x - F.rx, F.y - F.ry, F.x + F.rx * .8, F.y + F.ry, wood[4], wood[3], wood[lit ? 2 : 1]); c.fillRect(F.x - 40, F.y - 50, 80, 100); const T = rng(sd, 197);
      const rings = lod ? 5 + floor(T() * 5) : 4; if (kind !== 'hollow') { lap(T.in(.4, .55), alpha(wood[1], .3)); for (let i = 1; i <= rings; i++) { c.strokeStyle = alpha(wood[1], i % 2 ? .75 : .45); c.lineWidth = i % 3 ? .7 : 1.2; c.beginPath(); ring(c, F, .8 * pow(i / (rings + .6), T.in(.85, 1.1)) + T.pm(.012), sd); c.stroke(); } lap(.09, wood[0]); }
      if (kind === 'rings' && lod > 1) { c.strokeStyle = alpha(wood[4], .5); c.lineWidth = .6; c.beginPath(); for (let i = -5; i < 6; i++) { c.moveTo(F.x - F.rx, F.y + i * 5); c.lineTo(F.x + F.rx, F.y + i * 5 - 7); } c.stroke(); } // のこぎりの跡
      if (kind === 'axe') { c.fillStyle = alpha(wood[0], .42); c.beginPath(); c.moveTo(F.x - F.rx, F.y + F.ry * .15); c.lineTo(F.x + F.rx, F.y - F.ry * .1); c.lineTo(F.x + F.rx, F.y + F.ry); c.lineTo(F.x - F.rx, F.y + F.ry); c.closePath(); c.fill(); rule(c, [[F.x - F.rx, F.y + F.ry * .15], [F.x - 1, F.y + F.ry * .06], [F.x + F.rx, F.y - F.ry * .1]], wood[4], 1.3); if (lod) for (let i = 0; i < 5; i++) { const y = F.y - F.ry * .7 + i * F.ry * .33; rule(c, [[F.x - F.rx * .8, y + 2], [F.x + F.rx * .8, y - 1.5]], alpha(wood[i % 2 ? 0 : 4], .6), .8); } }
      if (kind === 'worn') { for (let i = 0; i < 12; i++) { const a = T() * TAU, k = sqrt(T()) * .75; el(c, F.x + cos(a) * F.rx * k, F.y + sin(a) * F.ry * k, T.in(1, 2.6), T.in(1.5, 4), alpha(wood[i % 3 ? 0 : 1], .55)); } }
      c.fillStyle = wood[0]; c.beginPath(); const n = kind === 'hollow' ? 0 : lod ? 2 + floor(T() * 4) : 2; for (let i = 0; i < n; i++) { const a = T() * TAU, k = i ? T.in(.35, .8) : .84; sliver(c, X, Y, X + cos(a) * F.rx * k, Y + sin(a) * F.ry * k, i ? .8 : T.in(1.4, 2.6)); } c.fill();
      c.fillStyle = alpha(bark[0], .32); c.fillRect(F.x - 40, F.y + F.ry * .55, 80, 40);
    });
    if (kind === 'hollow') { // うろ。奥の壁が少し見える
      const T = rng(sd, 198), k = T.in(.56, .68), n = 16, q = Array.from({ length: n }, (_, i) => { const t = i / n * TAU, w = k * (1 + T.pm(.09)); return [F.x + cos(t) * F.rx * w, F.y + sin(t) * F.ry * w + 1]; }), hole = pathOf(p => A.smooth(p, q)); c.save(); c.translate(.8, 1.2); fill(c, hole, wood[4]); c.restore(); fill(c, hole, plain ? bark[0] : '#1c1220'); clip(c, hole, () => { c.fillStyle = lin(c, 0, F.y, 0, F.y + F.ry * k, alpha(wood[0], 0), alpha(wood[1], .85)); c.beginPath(); c.ellipse(F.x + F.dir * -3, F.y + F.ry * .52, F.rx * .8, F.ry * .42, 0, 0, TAU); c.fill(); c.fillStyle = plain ? bark[0] : '#120b17'; c.beginPath(); c.ellipse(F.x - F.dir * 4, F.y - 1, F.rx * .5, F.ry * .46, 0, 0, TAU); c.fill(); if (lod) for (let i = 0; i < 6; i++) { const t = PI * (.1 + .8 * i / 5); rule(c, [[F.x + cos(t) * F.rx * k, F.y + sin(t) * F.ry * k], [F.x + cos(t) * F.rx * k * .6 - F.dir * 3, F.y + sin(t) * F.ry * k * .62]], alpha(wood[2], .5), .8); } }); }
  }
  // 苔が下へ垂れた所
  function drip(c, G, R, cols) { for (let i = 0; i < 9; i++) { const u = (i + R.in(.2, .8)) / 9, [x, y, k] = G.at(u), l = k * R.in(.35, 1), w = R.in(4, 8); c.fillStyle = cols[1]; c.beginPath(); c.moveTo(x - w, y - k * .7); c.quadraticCurveTo(x - w * .6, y - k * .7 + l * .7, x, y - k * .7 + l); c.quadraticCurveTo(x + w * .5, y - k * .7 + l * .6, x + w, y - k * .7); c.fill(); c.fillStyle = cols[2]; c.beginPath(); for (let j = 0; j < 9; j++) { const X = x + R.pm(w * .7), Y = y - k * .75 + R() * l * .7; c.moveTo(X + 1.3, Y); c.ellipse(X, Y, 1.4, .9, 0, 0, TAU); } c.fill(); c.fillStyle = cols[3]; c.beginPath(); for (let j = 0; j < 6; j++) { const X = x + R.pm(w * .8), Y = y - k * .82 + R() * l * .3; c.moveTo(X + 1, Y); c.ellipse(X, Y, 1, .6, 0, 0, TAU); } c.fill(); } }
  function fern(c, x, y, h, cols, R) { for (let i = 0; i < 5; i++) { const a = -PI / 2 + (i - 2) * .42 + R.pm(.08), l = h * (1 - abs(i - 2) * .1), ex = x + cos(a) * l, ey = y + sin(a) * l * .92, mx = x + cos(a) * l * .5, my = y + sin(a) * l * .62; rule(c, [[x, y], [mx, my], [ex, ey]], cols[1], 1, true); c.fillStyle = cols[i % 2 ? 2 : 3]; c.beginPath(); for (let j = 1; j < 7; j++) { const u = j / 7, px = lerp(lerp(x, mx, u), lerp(mx, ex, u), u), py = lerp(lerp(y, my, u), lerp(my, ey, u), u), s = (1 - u * .75) * h * .24; [-1, 1].forEach(d => A.leaf(c, px, py, a + d * 1.15, s, .24)); } c.fill(); } }
  // きのこ。立つもの(caps)と、棚になるもの(shelf)
  function fungi(c, G, R, air, line, lw) {
    const red = R() < .35, cap = air(red ? ['#6d1f31', '#a93440', '#d8584f', '#f59a7e'] : ['#6b3b32', '#a4653f', '#d99d5e', '#f7d79b']), stem = air(['#a98a78', '#ead9bd', '#fff6e2']);
    if (G.fungi === 'caps') { const u = R.pick([.18, .3, .62, .74]), n = 3 + floor(R() * 3); for (let i = 0; i < n; i++) { const [x0, y0, k] = G.at(u + (i - n / 2) * .045), x = x0 + R.pm(2), y = y0 - k * R.in(.55, .9), h = R.in(6, 12), w = R.in(3.6, 6.2), b = R.pm(2); if (lw) { rule(c, [[x, y + 2], [x + b, y - h]], line, 4.2); } rule(c, [[x, y + 2], [x + b, y - h]], stem[1], 2.6); const p = pathOf(z => { z.moveTo(x + b - w, y - h); z.bezierCurveTo(x + b - w, y - h - w * 1.3, x + b + w, y - h - w * 1.3, x + b + w, y - h); z.quadraticCurveTo(x + b, y - h + w * .5, x + b - w, y - h); z.closePath(); }); if (lw) stroke(c, p, line, 1.7); c.fillStyle = lin(c, x + b - w, y - h - w, x + b + w, y - h, cap[3], cap[2], cap[1]); c.fill(p); el(c, x + b, y - h + .2, w * .8, w * .22, cap[0]); if (red) [[-.4, -.5], [.15, -.75], [.5, -.35]].forEach(([a, d]) => el(c, x + b + a * w, y - h + d * w, .8, .6, stem[2])); } }
    else { const u = R.pick([.12, .2, .84]), n = 3 + floor(R() * 2); for (let i = 0; i < n; i++) { const [x0, y0, k] = G.at(u + (i % 2) * .05), x = x0 + R.pm(4), y = y0 + k * lerp(-.45, .55, i / (n - 1)), w = R.in(5, 8.5) * (1 - i * .08), p = pathOf(z => { z.moveTo(x - w, y); z.bezierCurveTo(x - w * .9, y - w * .62, x + w * .9, y - w * .62, x + w, y); z.bezierCurveTo(x + w * .5, y + w * .42, x - w * .5, y + w * .42, x - w, y); z.closePath(); }); el(c, x + .8, y + w * .5, w * .9, w * .32, alpha('#1a1020', .45)); if (lw) stroke(c, p, line, 1.6); fill(c, p, cap[1]); clip(c, p, () => { el(c, x, y - w * .1, w * .84, w * .34, cap[2]); el(c, x - w * .1, y - w * .2, w * .5, w * .18, cap[3]); el(c, x, y + w * .32, w * .9, w * .14, stem[1]); }); } }
  }
  // 倒木から伸びた若い芽と花。枝の跡からも芽吹く
  function blossom(c, G, cols, line, lod, grow) {
    const R = rng(G.seed, 199), young = cols.map((h, i) => mix(h, '#c8ec7a', .12 + i * .05)), list = [...G.sprouts, ...G.stubs.map(s => { const p = s.line[s.line.length - 1]; return { x: p[0], y: p[1], h: 17, a: s.a, n: 5 }; })].sort((a, b) => a.y - b.y);
    list.forEach((s0, i) => {
      const up = A.pop(grow, i / list.length * .7), s = { ...s0, h: s0.h * max(.02, up) }; if (up < .05) return; const bend = R.pm(.4), m = [s.x + cos(s.a) * s.h * .5, s.y + sin(s.a) * s.h * .5], e = [m[0] + cos(s.a + bend) * s.h * .5, m[1] + sin(s.a + bend) * s.h * .5], stem = [[s.x, s.y + 2, 1.5], [...m, 1], [...e, .6]], leaves = pathOf(p => { for (let j = 0; j < s.n; j++) { const u = (j + .6) / s.n; A.leaf(p, lerp(s.x, e[0], u), lerp(s.y, e[1], u), s.a + (j % 2 ? 1 : -1) * R.in(.7, 1.15), R.in(7, 11.5) * up, .37); } });
      stroke(c, limbPath(stem), line, 1.5); stroke(c, leaves, LINE.leaf, 1.6); fill(c, limbPath(stem), young[3]); fill(c, leaves, young[i % 3 ? 4 : 3]); if (lod) clip(c, leaves, () => { c.fillStyle = alpha(young[2], .6); c.fillRect(s.x + 1, -100, 40, 110); }); A.flower(c, e[0], e[1] - 1, R.in(5, 7) * up, ['white', 'pink', 'rose'][i % 3], R() * TAU, R.in(.8, 1), lod);
      if (i % 2) A.flower(c, m[0] + R.pm(6), m[1] + 3, R.in(3.6, 4.8) * up, 'white', R() * TAU, .85, lod); else A.bud(c, m[0] + 3, m[1] - 2, 2.3, 'pink', -.7);
    });
    for (let i = 0; i < 12; i++) { const [x, y, k] = G.at(R.in(.05, .95)); A.flower(c, x, y + k * R.in(-.72, .55), R.in(2.6, 4.2) * max(.01, A.pop(grow, .3 + i / 20)), R.pick(['white', 'pink', 'white']), R() * TAU, .85, lod); }
  }
  // 燃焼・焦げ：骨組みを 3.0-B の形にそろえて渡す。もう1本の幹とうろだけ描き足す
  function scorched(c, G, o) {
    const nine = Array.from({ length: 9 }, (_, i) => G.at(i / 8)), state = o.state.split('+').includes('fire') ? 'fire' : 'burnt', rows = u => { const x = u * 8, i = min(7, floor(x)), f = x - i; return [0, 1, 2].map(k => lerp(nine[i][k], nine[i + 1][k], f)); };
    if (G.limb) { stroke(c, limbPath(G.limb), LINE.char, 2.3); A.bark(c, G.limb, M.CHAR, rng(G.seed, 200), { lod: o.lod ?? 2, level: true }); }
    old.draw(c, { ...G, q: nine, at: rows, stubs: G.stubs.filter(s => !s.limb) }, { ...o, state });
    if (G.F.near === 'hollow') { const F = G.face; el(c, F.x, F.y + 1, F.rx * .6, F.ry * .6, '#0c070c'); if (state === 'fire') { const g = c.createRadialGradient(F.x, F.y + F.ry * .3, 1, F.x, F.y + 2, F.ry * .6); g.addColorStop(0, '#ffb04c'); g.addColorStop(.5, '#d8481fb0'); g.addColorStop(1, '#d8481f00'); el(c, F.x, F.y + 1, F.rx * .56, F.ry * .56, g); } }
  }
  A.kinds.log = { ...old, shape, draw, box: G => G.box, FATE, states: { ...old.states, stone: '石化' }, seeds: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12] };
})(ObjectArt);
