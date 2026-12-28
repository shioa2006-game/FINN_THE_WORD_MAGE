/* 人の手で作られた物の共通部品：材質の色、状態による色の置き換え、板・帯・ろくろ・立体の筆。
   Phase 3.0-B の material.js（乱数・形・色の計算）の上に載せる。3.0-B の5点が使う部品には手を加えない。

   考え方：物の絵は「材質の帯（暗い順の6色）」だけを使って描く。
   焦げ・石化・凍結・色を失った姿は、帯をまるごと別の帯へ置き換えて作るので、
   上から一色を重ねるより、板の継ぎ目や金具の違いがそのまま残る。 */
(A => {
  'use strict';
  A.old = { ...A.kinds }; // Phase 3.0-B の素材。新旧比較で使う
  const { rng, clamp, lerp, mix, alpha, ramp, lum, tone, pathOf, fill, stroke, clip, sliver, smooth, poly, TAU, PALETTE } = A;
  const { sin, cos, PI, max, min, hypot, sqrt, floor, round, atan2, abs, pow } = Math;

  // 番号ごとの形の計算結果を覚えておく
  A.memo = f => { const m = new Map(); return seed => { if (!m.has(seed)) { if (m.size > 60) m.delete(m.keys().next().value); m.set(seed, f(seed)); } return m.get(seed); }; };

  // ---- 材質の色（暗い順） ----
  const MAT = {
    oak:    ['#3d2230', '#643a31', '#905838', '#ba7d49', '#dda762', '#f8d596'],   // 家具・樽・木箱
    walnut: ['#1f1226', '#381d2c', '#552d35', '#78443c', '#a76c4c', '#deac79'],   // 学院の家具
    pine:   ['#4b2d33', '#7b5140', '#a97b51', '#cfa468', '#ecca8b', '#fdebbd'],   // 新しい板
    grey:   ['#382e3f', '#5b4b51', '#826d63', '#aa9279', '#cfb996', '#efe0bb'],   // 風雨にさらされた板
    iron:   ['#1b1830', '#302d48', '#4c4b66', '#72768e', '#a5aebf', '#e6eeee'],
    brass:  ['#472632', '#7c472d', '#b87a31', '#e2ab47', '#f9d87e', '#fff8d6'],
    stone:  ['#3a3350', '#5b5470', '#827b91', '#aba4b0', '#cfc8c9', '#f1e9dd'],   // 切り石
    tile:   ['#43172f', '#702638', '#a03b3e', '#c95c47', '#e78a61', '#fbc39a'],
    clay:   ['#47202f', '#773636', '#a9503b', '#d17748', '#eca36b', '#fdd6a6'],
    china:  ['#645a84', '#958aae', '#c6bccd', '#eae0e2', '#fbf6ee', '#ffffff'],
    paper:  ['#71504f', '#a37e63', '#ccab7e', '#e9d2a4', '#f9ecca', '#fffbef'],
    glass:  ['#1c2f52', '#32557c', '#5d8fae', '#9bc9d6', '#d5f0f0', '#ffffff'],
    lamp:   ['#a8482a', '#e2812f', '#ffb545', '#ffda74', '#fff0ad', '#fffdec'],   // 火の入った硝子
    pumpkin:['#5b1f2e', '#95351f', '#cb541d', '#ef8024', '#ffb145', '#ffe096'],
    water:  ['#15294f', '#1f4e7e', '#3683b2', '#6bbdd8', '#b6ebee', '#ffffff'],
    tea:    ['#4a1f22', '#7d3a22', '#b1652c', '#d9954a', '#f3c882', '#fff0cc'],
    rope:   ['#573b3a', '#876548', '#b88f61', '#deba87', '#f4deb0', '#fff5da'],
    soil:   ['#241823', '#3b2529', '#573831', '#79523f', '#9f7454', '#c69c77'],
    velvet: ['#33102b', '#571937', '#832a48', '#ad405b', '#d56c79', '#f4a8a2'],
    navy:   ['#141534', '#242a55', '#394679', '#5a6ea3', '#8da5cb', '#cfe0ee'],
    wine:   ['#2f0f27', '#571b34', '#8a2f43', '#b54e55', '#d98274', '#f7c3a8'],   // ここから本の革
    teal:   ['#14263d', '#1f4359', '#336a78', '#559398', '#8cc0b8', '#d0ebd8'],
    olive:  ['#22263a', '#3b4439', '#5c6b41', '#879654', '#b8c27c', '#e6e6b4'],
    ochre:  ['#40202a', '#70402f', '#a36a35', '#cc9847', '#ebc574', '#fdeab4'],
    plum:   ['#23163a', '#3f2a5c', '#604480', '#86689f', '#b397bf', '#e4cfe0'],
    petal:  ['#782550', '#ae3d6e', '#dd638f', '#f691ad', '#ffc4cd', '#fff1ee'],
    leaf:   PALETTE.green, bark: PALETTE.bark, moss: PALETTE.moss
  };
  const KIN = { oak: 'wood', walnut: 'wood', pine: 'wood', grey: 'wood', bark: 'wood', rope: 'wood', paper: 'wood', velvet: 'wood', navy: 'wood', wine: 'wood', teal: 'wood', olive: 'wood', ochre: 'wood', plum: 'wood', petal: 'leaf', leaf: 'leaf', moss: 'leaf', pumpkin: 'leaf', iron: 'metal', brass: 'metal' };
  const LINES = { wood: '#3a1f2b', metal: '#1c1830', leaf: '#17363c', stone: '#2f2942', clay: '#3c1a28', china: '#4a3b60', paper: '#4c2d36', glass: '#1d2744' };
  const STONED = ['#3d3850', '#5d586e', '#837e8e', '#a8a4ac', '#cbc7c6', '#ebe6dc'], CHAR = ['#130e18', '#221a24', '#372b31', '#51434a', '#7b6d6e', '#b0a5a2'];

  /* 状態の名前から、材質の帯を返す関数を作る。
     state は '+' でつなげる（例 'burnt+hurt'）。S('oak') が6色の帯、S.line('wood') が線の色。 */
  function skin(o = {}) {
    const set = new Set(String(o.state || 'normal').split('+')), memo = {}, role = o.role || 'target';
    const S = name => memo[name] || (memo[name] = tone(turn(name, MAT[name] || name), role, o.haze, o.fade));
    const turn = (name, cols) => {
      const kin = KIN[name];
      if (S.pale) return cols.map((h, i) => mix(mix(h, '#8d88ad', .74), '#f7f5ff', .5 + i * .085)); // 名を失って色が抜けた姿
      if (S.stone) return cols.map((h, i) => ramp(STONED, .58 * i + .42 * lum(h) * 6.2));
      if (S.burnt) return kin === 'wood' || kin === 'leaf' ? cols.map((h, i) => mix(ramp(CHAR, i * .88), h, .1)) : cols.map((h, i) => mix(h, '#1d151f', .56 - i * .05));
      if (S.ice) return cols.map((h, i) => mix(h, ['#28588f', '#3f7fb4', '#6fb1d6', '#a3d8ec', '#d4f3f8', '#ffffff'][i] || '#d4f3f8', .5));
      if (S.warm) return cols.map((h, i) => mix(h, ['#4a1420', '#8c2a1e', '#d45a22', '#f58a34', '#ffc060', '#fff0b4'][i] || '#ffc060', .14 + i * .05)); // 炎に照らされている間
      if (S.wet && name === 'petal') return cols.map((h, i) => mix(h, '#4a3a86', .1 - i * .02)); // 水をもらった花は、くすませない
      if (S.wet) return cols.map((h, i) => i > 4 ? mix(h, '#e6fbff', .5) : mix(h, '#1a2f5c', .3 - i * .035));
      return cols;
    };
    ['pale', 'stone', 'burnt', 'ice', 'wet', 'hurt', 'lit', 'shine', 'empty', 'bloom', 'blank', 'hot', 'warm'].forEach(k => { S[k] = set.has(k); });
    S.lod = o.lod ?? 2; S.role = role; S.up = !!o.up; S.mag = o.mag || 1; S.fine = S.lod > 1;
    S.lw = role === 'target' ? 2.3 / pow(S.mag, .6) : 0;
    S.line = kin => { const h = LINES[kin] || LINES.wood; return S.pale ? '#7f7a9e' : S.stone ? LINES.stone : S.burnt ? '#0e0a13' : S.ice ? mix(h, '#2c5b8e', .55) : role === 'scenery' ? mix(h, o.haze || A.HAZE, .3) : h; };
    return S;
  }

  // ---- 基本の筆 ----
  const el = (c, x, y, rx, ry, f, ink, w, rot = 0) => { c.beginPath(); c.ellipse(x, y, max(0, rx), max(0, ry), rot, 0, TAU); if (f) { c.fillStyle = f; c.fill(); } if (ink) { c.strokeStyle = ink; c.lineWidth = w; c.stroke(); } };
  const line = (c, q, col, w, soft) => { c.strokeStyle = col; c.lineWidth = w; c.lineCap = c.lineJoin = 'round'; c.beginPath(); if (soft) smooth(c, q, true); else q.forEach((p, i) => i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1])); c.stroke(); };
  const shape = q => pathOf(p => poly(p, q)), curve = q => pathOf(p => smooth(p, q));
  const at = (cols, v) => ramp(cols, clamp(v, 0, cols.length - 1));
  const lin = (c, x0, y0, x1, y1, ...s) => { const g = c.createLinearGradient(x0, y0, x1, y1); s.forEach((k, i) => Array.isArray(k) ? g.addColorStop(k[0], k[1]) : g.addColorStop(s.length > 1 ? i / (s.length - 1) : 0, k)); return g; };

  /* 四角い面を (u,v) で指す。u は木目の向き、v はそれを横切る向き */
  const quad = ([a, b, c, d]) => (u, v) => { const x0 = lerp(a[0], b[0], u), y0 = lerp(a[1], b[1], u), x1 = lerp(d[0], c[0], u), y1 = lerp(d[1], c[1], u); return [lerp(x0, x1, v), lerp(y0, y1, v)]; };
  const part = (f, u0, u1, v0, v1) => (u, v) => f(lerp(u0, u1, u), lerp(v0, v1, v));
  const cross = f => (u, v) => f(v, u); // 木目を90度まわす
  const rim = (f, n = 1) => pathOf(p => { for (let i = 0; i <= n; i++) { const q = f(i / n, 0); i ? p.lineTo(...q) : p.moveTo(...q); } for (let i = n; i >= 0; i--) p.lineTo(...f(i / n, 1)); p.closePath(); });

  /* 板を1枚。f は面の写像、v は基本の明るさ(0〜5)。
     幅の向きに丸みの明暗、木目の筋、節、上の縁の照り、下の縁の影を重ねる */
  function plank(c, f, cols, R, o = {}) {
    const { v = 3, n = 1, lod = 2, knot = .22, round: r = .45, edge = 1 } = o, p = rim(f, n), a = f(.5, 0), b = f(.5, 1), e0 = f(0, .5), e1 = f(1, .5), L = hypot(e1[0] - e0[0], e1[1] - e0[1]), W = hypot(b[0] - a[0], b[1] - a[1]);
    c.fillStyle = W > .5 ? lin(c, a[0], a[1], b[0], b[1], [0, at(cols, v + r)], [.45, at(cols, v)], [1, at(cols, v - r * 1.3)]) : at(cols, v); c.fill(p);
    if (!lod) { if (edge) line(c, trail(f, .06, .02, .98, n), alpha(at(cols, v + 1.3), .7), .7); return p; }
    clip(c, p, () => {
      const m = clamp(round(W / (lod > 1 ? 1.9 : 3.2)), 1, 8), ks = R() < knot && W > 4.5 && L > 12 ? [R.in(.18, .82), R.in(.32, .68), min(W * .2, 2.4)] : null;
      for (let j = 0; j < m; j++) {
        const w0 = (j + R.in(.15, .85)) / m, u0 = R() < .4 ? 0 : R.in(0, .5), u1 = min(1, u0 + R.in(.35, .95)), k = R.in(1, 3), s = R() * 6, q = [], seg = 6;
        for (let i = 0; i <= seg; i++) { const u = lerp(u0, u1, i / seg); let w = w0 + sin(u * PI * k + s) * .06; if (ks) { const d = (u - ks[0]) * L / 6; w += (w0 > ks[1] ? 1 : -1) * exp(-d * d) * ks[2] * 1.2 / W; } q.push(f(u, w)); }
        line(c, q, alpha(at(cols, v - (j % 3 ? 1.1 : 1.8)), .55), R.in(.35, .85), true);
        if (lod > 1 && R() < .5) line(c, q.map(t => [t[0] + .2, t[1] + .7]), alpha(at(cols, v + 1.2), .5), .45, true);
      }
      if (ks) { const [x, y] = f(ks[0], ks[1]), t = atan2(e1[1] - e0[1], e1[0] - e0[0]); el(c, x, y, ks[2] * 1.5, ks[2], at(cols, v - 1.1), 0, 0, t); el(c, x, y, ks[2] * .8, ks[2] * .5, at(cols, v - 2.2), 0, 0, t); }
      // 木口の割れ
      if (lod > 1 && L > 14) for (let i = 0; i < 2; i++) if (R() < .5) { const u = i, w = R.in(.2, .8), [x, y] = f(u, w), [x2, y2] = f(u ? 1 - R.in(.06, .16) : R.in(.06, .16), w + R.pm(.06)); c.fillStyle = at(cols, v - 2.4); c.beginPath(); sliver(c, x, y, x2, y2, .6); c.fill(); }
    });
    if (edge) { line(c, trail(f, W > 3 ? .7 / W : .12, .015, .985, n), alpha(at(cols, v + 1.5), .85), .75); line(c, trail(f, W > 3 ? 1 - .5 / W : .9, .01, .99, n), alpha(at(cols, v - 1.9), .7), .8); }
    return p;
  }
  const exp = Math.exp, trail = (f, v, u0, u1, n) => Array.from({ length: n + 1 }, (_, i) => f(lerp(u0, u1, i / n), v));

  // ---- 立体 ---- 少し見下ろす平行投影。x＝右、y＝上、z＝手前
  const TILT = .25;
  function camera(yaw = 0, x0 = 0, y0 = 0) {
    const s = sin(yaw), k = cos(yaw), f = (x, y, z) => [x0 + x * k + z * s, y0 - y + (z * k - x * s) * TILT];
    f.yaw = yaw; f.k = k; f.s = s;
    // z 一定の面・x 一定の面に、平らな絵を描く（面の上では x が右、y が下）
    f.wall = (c, z, g) => { c.save(); c.transform(k, -s * TILT, 0, 1, x0 + z * s, y0 + z * k * TILT); g(); c.restore(); };
    f.side = (c, x, g) => { c.save(); c.transform(s, k * TILT, 0, 1, x0 + x * k, y0 - x * s * TILT); g(); c.restore(); };
    f.floor = (c, y, g) => { c.save(); c.transform(k, -s * TILT, s, k * TILT, x0, y0 - y); g(); c.restore(); };
    // 面の明るさ。左上手前から光が来る
    f.lit = (nx, ny, nz) => { const X = nx * k + nz * s, Z = nz * k - nx * s; return 2.75 + 1.75 * (-X * .62 + ny * .62 + Z * .36 - .18); };
    return f;
  }
  // 直方体の見える3面 {front, side, top}。side は見えている側
  function solid(f, x0, x1, y0, y1, z0, z1) {
    const right = f.yaw < 0, X = right ? x1 : x0;
    return { right, front: quad([f(x0, y1, z1), f(x1, y1, z1), f(x1, y0, z1), f(x0, y0, z1)]), side: right ? quad([f(X, y1, z1), f(X, y1, z0), f(X, y0, z0), f(X, y0, z1)]) : quad([f(X, y1, z0), f(X, y1, z1), f(X, y0, z1), f(X, y0, z0)]), top: quad([f(x0, y1, z0), f(x1, y1, z0), f(x1, y1, z1), f(x0, y1, z1)]) };
  }

  // ---- 丸い物 ---- 横方向の明暗。左上からの光と、右の縁の照り返し
  const ROUND = { matte: [[0, 2.5], [.16, 3.7], [.3, 4.15], [.52, 3], [.78, 1.6], [.93, .9], [1, 1.5]], gloss: [[0, 2.2], [.13, 3.6], [.22, 4.9], [.33, 4.1], [.56, 3], [.8, 1.7], [.94, 1.1], [1, 2.3]], metal: [[0, 1.2], [.1, 2.4], [.2, 4.9], [.28, 4.7], [.38, 2.6], [.6, 1.7], [.8, .6], [.92, 1], [1, 2.6]] };
  const barrelLight = (c, x0, x1, cols, how = 'matte', d = 0) => { const g = c.createLinearGradient(x0, 0, x1, 0); ROUND[how].forEach(([t, v]) => g.addColorStop(t, at(cols, v + d))); return g; };
  /* ろくろの形。prof は [y, 半径] を上から。下端は手前へ丸くふくらむ */
  function lathe(prof, x = 0, sag = TILT) {
    const L = prof.map(([y, r]) => [x - r, y]), Rr = prof.map(([y, r]) => [x + r, y]).reverse(), [yb, rb] = prof[prof.length - 1], [yt, rt] = prof[0];
    return pathOf(p => { p.moveTo(L[0][0], L[0][1]); A.along(p, L); p.ellipse(x, yb, rb, rb * sag, 0, PI, 0, true); A.along(p, Rr); p.ellipse(x, yt, rt, rt * sag, 0, 0, PI, true); p.closePath(); });
  }
  // まわりを巻く帯。r は半径、上下の y。鉄のたが、金の輪、縄に使う
  function hoop(c, x, y0, y1, r0, r1, cols, o = {}) {
    const { how = 'metal', lod = 2, sag = TILT, shade = .5, rivets = 0, line: ink } = o, w = max(r0, r1), p = pathOf(k => { k.moveTo(x - r0, y0); k.ellipse(x, y0, r0, r0 * sag, 0, PI, 0, true); k.lineTo(x + r1, y1); k.ellipse(x, y1, r1, r1 * sag, 0, 0, PI); k.closePath(); });
    if (shade) { c.fillStyle = alpha('#1a1024', shade); c.beginPath(); c.moveTo(x - r1, y1); c.ellipse(x, y1, r1, r1 * sag, 0, PI, 0, true); c.lineTo(x + r1, y1 + 1.6); c.ellipse(x, y1 + 1.6, r1, r1 * sag, 0, 0, PI); c.closePath(); c.fill(); }
    if (ink) stroke(c, p, ink, o.lw || 1);
    c.fillStyle = barrelLight(c, x - w, x + w, cols, how); c.fill(p);
    if (lod) {
      c.lineCap = 'butt'; c.strokeStyle = alpha(at(cols, 5), .75); c.lineWidth = .6; c.beginPath(); c.ellipse(x, y0 + .5, r0 - .3, r0 * sag, 0, PI * .55, PI * .97); c.stroke(); c.strokeStyle = alpha(at(cols, 0), .8); c.lineWidth = .7; c.beginPath(); c.ellipse(x, y1 - .3, r1 - .2, r1 * sag, 0, .02, PI * .98); c.stroke();
      const m = (y0 + y1) / 2, r = (r0 + r1) / 2; for (let i = 0; i < rivets; i++) { const a = PI * ((i + .5) / rivets); rivet(c, x - cos(a) * r * .97, m + sin(a) * r * sag, min(1.25, (y1 - y0) * .24), cols); }
    }
    return p;
  }
  function rivet(c, x, y, r, cols) { el(c, x + r * .3, y + r * .45, r * 1.15, r * 1.1, alpha(at(cols, 0), .85)); el(c, x, y, r, r, at(cols, 3.4)); el(c, x - r * .3, y - r * .34, r * .45, r * .42, at(cols, 5)); }
  // 平たい金具。面の写像 f の上に張る
  function plate(c, f, cols, o = {}) {
    const { v = 2.6, lod = 2, rivets = [], ink } = o, p = rim(f), a = f(0, 0), b = f(1, 1);
    c.save(); c.translate(.7, 1); fill(c, p, alpha('#160e20', .5)); c.restore(); if (ink) stroke(c, p, ink, .9);
    c.fillStyle = lin(c, a[0], a[1], b[0], b[1], at(cols, v + 1.1), at(cols, v), at(cols, v + .5), at(cols, v - 1)); c.fill(p);
    if (lod) { line(c, [f(0, 1), f(0, 0), f(1, 0)], alpha(at(cols, v + 2), .8), .5); rivets.forEach(([u, w]) => rivet(c, ...f(u, w), 1, cols)); }
  }

  // ---- 地面との境 ---- 広い影は本編が描く。素材は足もとの細い影だけを持つ
  const contact = (c, S, w, y = 1.5, x = 0, h) => { if (S.up || S.role === 'none') return; const r = w * .5, g = c.createRadialGradient(0, 0, r * .3, 0, 0, r); g.addColorStop(0, '#241c3490'); g.addColorStop(.72, '#241c3466'); g.addColorStop(1, '#241c3400'); c.save(); c.translate(x, y); c.scale(1, (h || max(3.2, r * .16)) / r); c.fillStyle = g; c.beginPath(); c.arc(0, 0, r, 0, TAU); c.fill(); c.restore(); };
  function weeds(c, S, R, spots, h = 8) { if (S.up || S.burnt || S.role === 'none') return; const g = (S.stone || S.pale || S.ice ? S('leaf') : tone(PALETTE.green, S.role)).slice(1, 5); spots.forEach(([x, y]) => A.tuft(c, x, y, h * R.in(.7, 1.15), g, R, 5)); }

  // ---- 状態の仕上げ ----
  // 割れ目。口の開いた黒い筋と、右下の縁の照り
  function crack(c, R, x0, y0, x1, y1, w, cols, dark = '#170f20') {
    const n = 6, q = []; let s = R.sign(); const dx = x1 - x0, dy = y1 - y0, l = hypot(dx, dy) || 1, nx = -dy / l, ny = dx / l;
    for (let i = 0; i <= n; i++) { const u = i / n, k = i && i < n ? s * R.in(.5, 1.5) * w * 1.3 : 0; if (R() < .8) s = -s; q.push([lerp(x0, x1, u) + nx * k, lerp(y0, y1, u) + ny * k, w * (i === n ? .1 : lerp(1, .5, u) * R.in(.7, 1.15))]); }
    const arms = [2, 4].map((i, k) => { const a = atan2(dy, dx) + (k ? 1 : -1) * R.in(.6, 1.1), m = R.in(2.4, 4) * w, p = q[i]; return [p, [p[0] + cos(a) * m * .6, p[1] + sin(a) * m * .6, w * .4], [p[0] + cos(a + .3) * m, p[1] + sin(a + .3) * m, .05]]; });
    const ribbon = (q2, ox, oy, k) => { q2.forEach((p, i) => i ? c.lineTo(p[0] - nx * p[2] * .5 * k + ox, p[1] - ny * p[2] * .5 * k + oy) : c.moveTo(p[0] - nx * p[2] * .5 * k + ox, p[1] - ny * p[2] * .5 * k + oy)); q2.slice().reverse().forEach(p => c.lineTo(p[0] + nx * p[2] * .5 * k + ox, p[1] + ny * p[2] * .5 * k + oy)); c.closePath(); };
    c.fillStyle = alpha(at(cols, 4.8), .85); c.beginPath(); [q, ...arms].forEach(k => ribbon(k, .8, .6, 1.1)); c.fill();
    c.fillStyle = dark; c.beginPath(); [q, ...arms].forEach(k => ribbon(k, 0, 0, 1)); c.fill();
  }
  // 氷：上を向いた縁の霜と、下の縁のつらら。tops と eaves は [x0,y0,x1,y1] の列
  function frost(c, R, tops, eaves, k = 1) {
    const cap = (q, col, h, dy) => { c.fillStyle = col; c.beginPath(); for (const [x0, y0, x1, y1] of q) { const n = max(3, round(abs(x1 - x0) / 5)), up = [], lo = []; for (let i = 0; i <= n; i++) { const u = i / n, x = lerp(x0, x1, u), y = lerp(y0, y1, u), s = sin(clamp(u, .04, .96) * PI); up.push([x, y - 1.7 * k * pow(s, .5)]); lo.push([x, y + dy + h * k * (i % 2 ? R.in(.7, 1.2) : R.in(.15, .5)) * pow(s, .4)]); } c.moveTo(...up[0]); A.along(c, up); c.lineTo(...lo[n]); A.along(c, lo.reverse()); c.closePath(); } c.fill(); };
    cap(tops, '#8ecbe8', 4.6, .6); cap(tops, '#f4feff', 3.4, 0);
    for (const [x0, y0, x1, y1] of eaves) { const n = max(2, round(abs(x1 - x0) / 5.5)); for (let i = 0; i < n; i++) { const u = (i + R.in(.25, .75)) / n, x = lerp(x0, x1, u), y = lerp(y0, y1, u) - .5, l = R.in(4, 11) * k, w = R.in(1, 1.7) * k; c.fillStyle = '#7fc0e2'; c.beginPath(); c.moveTo(x - w - .5, y); c.quadraticCurveTo(x - w * .3, y + l * .6, x, y + l + .8); c.quadraticCurveTo(x + w * .5, y + l * .5, x + w + .5, y); c.fill(); c.fillStyle = '#e6fbff'; c.beginPath(); c.moveTo(x - w, y); c.quadraticCurveTo(x - w * .4, y + l * .5, x - .1, y + l); c.quadraticCurveTo(x + w * .1, y + l * .5, x + w * .4, y); c.fill(); } }
  }
  // ぬれた面の照り。短い白い筋
  function sheen(c, list, col = '#eafcff', a = .8) { c.fillStyle = alpha(col, a); c.beginPath(); list.forEach(([x, y, l, w = .9, t = 1.57]) => sliver(c, x, y, x + cos(t) * l, y + sin(t) * l, w, 0)); c.fill(); }

  // ---- 手書きの文字 ---- 端末の字体に左右されないよう、線で持つ。10×10 の升目
  const KANA = {
    ソ: 'M2 2.2L3.6 4.8M8.6 1.6Q8 6.200 3.200 9', ル: 'M3.200 2V5Q3 7.800 1 9M6 1.600V8.600Q8 7.600 9.200 5.400', ベ: 'M.8 6.200L3.600 3Q4.400 2.300 5.200 3.300L9.200 7.800M6.800 1.200L7.600 2.600M8.500 .6L9.300 2', リ: 'M2.800 1.800V6M7.200 1.400V5.600Q7 8 4.200 9.200',
    ハ: 'M3.600 2.600Q3 6 1 8.600M6.200 2.400Q8 5 9.200 8.400', ヴ: 'M4.800 .8V2.700M1.500 5.200V2.800H8Q7.800 7 3.600 9.200M8.200 .2L8.900 1.300M9.500 -.2L10.200 .9', ェ: 'M3 4.600H7.600M5.300 4.600V8.500M2.300 8.700H8.400', ン: 'M1.800 2.400L4 4M1.600 8.900Q7 8 9.200 3.200',
    わ: 'M3 1V9M1 3.600L5 3L1.400 7.600Q5 3.500 7 4.500Q9.200 6.500 5.500 9', れ: 'M3 1V9M1 3.600L5 3L1.400 7.600Q5 2.600 6.300 3.700V7.900Q7 9.300 9.200 7.500', も: 'M5 1Q4 5 4.300 7.600Q5 9.500 7.500 8.700Q8.800 7.700 8 5.900M2.500 3.400L7.200 3M2.300 5.700L7.200 5.300', の: 'M5.300 2.600Q4.600 7.400 2.800 8.200Q.8 8 1.300 5.400Q2.400 2.100 5.600 2.100Q9.100 2.800 8.700 5.900Q8 8.500 5.300 9.200',
    '←': 'M9.400 5H.8M4 1.800L.8 5L4 8.200', '→': 'M.6 5H9.200M6 1.800L9.200 5L6 8.200'
  };
  const strokes = {}; for (const k in KANA) strokes[k] = new Path2D(KANA[k]);
  function write(c, str, x, y, size, col, w = 1, gap = 1.06) { c.save(); c.translate(x, y); c.scale(size / 10, size / 10); c.strokeStyle = col; c.lineWidth = w * 10 / size; c.lineCap = c.lineJoin = 'round'; for (const k of str) { if (strokes[k]) c.stroke(strokes[k]); c.translate(10 * gap * (k === 'ェ' ? .9 : 1), 0); } c.restore(); }
  write.width = (str, size, gap = 1.06) => [...str].reduce((s, k) => s + size * gap * (k === 'ェ' ? .9 : 1), 0) - size * (gap - 1);

  // 学院の校章。本編 pen.js の crest と同じ形を、材質の帯で塗る
  const SHIELD = new Path2D('M-9-11H9V3C9 9 3 12 0 14C-3 12-9 9-9 3Z'), CASTLE = new Path2D('M-5 5V-5H-3V-7H-1V-5H1V-7H3V-5H5V5Z');
  function crest(c, S, x, y, s) { const g = S('brass'), v = S('velvet'); c.save(); c.translate(x, y); c.scale(s, s); c.save(); c.translate(.7, 1.1); fill(c, SHIELD, alpha('#14081a', .5)); c.restore(); stroke(c, SHIELD, S.line('metal'), 1.6); c.fillStyle = lin(c, -8, -10, 8, 12, at(g, 4.8), at(g, 3.7), at(g, 2.6)); c.fill(SHIELD); if (S.lod) { c.save(); c.scale(.82, .84); stroke(c, SHIELD, at(g, 1.8), .7); c.restore(); } fill(c, CASTLE, at(v, 1.7)); if (S.fine) { c.fillStyle = at(g, 4.6); c.beginPath(); c.arc(0, 5, 1.7, PI, 0); c.fill(); line(c, [[-8.2, 2.6], [-8.2, -10.2], [8, -10.2]], at(g, 5), .6); } c.restore(); }

  A.matter = { MAT, KIN, skin, el, line, shape, curve, at, lin, quad, part, cross, rim, trail, plank, camera, solid, TILT, barrelLight, lathe, hoop, rivet, plate, contact, weeds, crack, frost, sheen, write, crest, CHAR, STONED };
  A.parts = {}; // 組み立て部品。ほかの素材や背景からも呼べる
})(ObjectArt);
