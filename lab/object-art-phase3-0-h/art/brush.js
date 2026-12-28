/* 第一章の残り26件で共通に使う筆（Phase 3.0-H）。3.0-E の stuff.js のあとに読む。
   ・足りない材質の色（ほうろう・銅・焼いた肉・生地・カブ・光るきのこ など）を帯として足す。既存の帯は変えない
   ・form … 輪郭の線を引いてから塗る。どの素材も線の太さと色がそろう
   ・leafy … 葉を一枚。先のとがり、葉脈、裏表の明暗を持つ
   ・flame … 松明の大きな炎。ろうそくの炎と同じ色の順で、幅のある形 */
(A => {
  'use strict';
  const { rng, lerp, mix, alpha, pathOf, fill, stroke, clip, sliver, TAU } = A, M = A.matter, E = A.soft, { at, line, lin, el, shape } = M, { sin, cos, PI, max, min, hypot, pow } = Math;
  Object.assign(M.MAT, {
    steel:  ['#1d1b33', '#393a56', '#5e6683', '#8d9ab3', '#c4d0dc', '#f8fcff'],
    enamel: ['#152c4c', '#235578', '#3a86a4', '#69b6c5', '#aee1dd', '#f1fdf7'],
    copper: ['#3d192a', '#73332d', '#ae5937', '#dc894f', '#f8bc82', '#ffe9ca'],
    burlap: ['#472b32', '#7a523f', '#ac8150', '#d5ad6e', '#efd498', '#fff2cd'],
    dough:  ['#a97b62', '#d2a884', '#ebcda6', '#f8e4c5', '#fff4df', '#ffffff'],
    roast:  ['#43172a', '#7b3022', '#b45726', '#df8937', '#f8bd65', '#ffebb2'],
    soup:   ['#8b3b1c', '#c5641f', '#ed9130', '#ffb54c', '#ffd788', '#fff2ca'],
    turnip: ['#6b5478', '#a48ba6', '#d3c3cf', '#efe6e4', '#fdfaf1', '#ffffff'],
    beet:   ['#4a1641', '#82265e', '#b94580', '#e0719c', '#f6aabf', '#ffe2e6'],
    rose:   ['#74203f', '#ad3353', '#e2566a', '#ff8b8c', '#ffbfb4', '#fff0e6'],
    copper2:['#5a2430', '#8d4335', '#c26f42', '#eb9f62', '#ffd09a', '#fff0d4'],
    glowcap:['#0f3b5a', '#18697d', '#2a9f9a', '#66d3b6', '#b4f4d6', '#f4fff3'],
    dimcap: ['#34324e', '#52526f', '#787a93', '#a2a5b3', '#cccdd0', '#eeede7'],
    stem:   ['#5d4c62', '#94808c', '#c7b4ae', '#e7d9ca', '#f9f1e2', '#ffffff'],
    cactus: ['#10363f', '#1b574d', '#307d57', '#57a663', '#95cc81', '#dff0b4'],
    briar:  ['#1f1730', '#3a2646', '#5b3a54', '#765c4e', '#93894f', '#c0c070'],
    lichen: ['#4a5560', '#6f7c78', '#95a18c', '#bcc4a4', '#dde0c2', '#f6f5e2']
  });
  ['burlap', 'dough', 'roast', 'turnip'].forEach(k => { M.KIN[k] = 'wood'; }); ['beet', 'rose', 'glowcap', 'dimcap', 'stem', 'cactus', 'briar', 'lichen'].forEach(k => { M.KIN[k] = 'leaf'; }); ['steel', 'copper', 'enamel'].forEach(k => { M.KIN[k] = 'metal'; });

  // 輪郭を引いてから塗る。kin は線の色の系統
  const form = (c, S, p, f, kin = 'wood', w = 1) => { if (S.lw) stroke(c, p, S.ink(kin), S.lw * w); fill(c, p, f); return p; };
  // 閉じた曲線・折れ線を、点の列から
  const soft = q => pathOf(p => A.smooth(p, q)), path = d => new Path2D(d);
  // 影を落とす。物どうしが重なる所に、少しずらして敷く
  const drop = (c, p, x = 1, y = 2, a = .34) => { c.save(); c.translate(x, y); fill(c, p, alpha('#1f1228', a)); c.restore(); };

  /* 葉。根もと(x,y)から a の向きへ長さ l。w＝幅の割合、bend＝先の垂れ、cols＝色の帯、v＝明るさ
     o.lobes … ふちの切れこみの数（0 なら なめらか）、o.fold … 中央で折れて片側が暗い */
  function leafy(c, S, x, y, a, l, w, bend, cols, v, o = {}) {
    const n = 8, up = [], dn = [], mid = [], ca = cos(a), sa = sin(a), side = ca >= 0 ? 1 : -1; for (let i = 0; i <= n; i++) { const u = i / n, k = bend * u * u, px = x + ca * l * u, py = y + sa * l * u + k, tx = ca * l, ty = sa * l + bend * 2 * u, h = hypot(tx, ty) || 1, nx = ty / h, ny = -tx / h, r = l * w * pow(sin(PI * pow(u, o.tip || .72)), .9) * (o.lobes && i && i < n ? 1 + .16 * (i % 2 ? 1 : -1) : 1); mid.push([px, py]); up.push([px + nx * r * side, py + ny * r * side]); dn.push([px - nx * r * side, py - ny * r * side]); }
    const p = pathOf(k => { k.moveTo(...up[0]); A.along(k, up); A.along(k, dn.slice().reverse()); k.closePath(); }); if (S.lw && o.ink !== 0) stroke(c, p, S.line('leaf'), S.lw * (o.ink || .85)); const m = mid[4], t = up[4], b = dn[4]; fill(c, p, lin(c, t[0], t[1], b[0], b[1], at(cols, v + .95), at(cols, v + .1), at(cols, v - .8))); if (!S.lod) return p;
    const lower = pathOf(k => { k.moveTo(...mid[0]); A.along(k, mid); A.along(k, dn.slice().reverse()); k.closePath(); }); fill(c, lower, alpha(at(cols, v - 1), .55)); line(c, mid.slice(0, n), alpha(at(cols, v + 1.8), .85), max(.6, l * .022), true);
    if (S.fine && l > 12) [[up, .7, 1.6], [dn, .5, .7]].forEach(([s, al, d]) => { /* 葉脈。片側の5本を1回で引く（葉の多い物で、線を引く回数が1/5になる） */ c.strokeStyle = alpha(at(cols, v + d), al); c.lineWidth = .55; c.lineCap = 'round'; c.beginPath(); for (let i = 1; i < 6; i++) { const q = mid[i], z = s[min(n, Math.round(i + 1.5))]; c.moveTo(q[0], q[1]); c.lineTo(lerp(q[0], z[0], .78), lerp(q[1], z[1], .78)); } c.stroke(); }); void m; return p;
  }
  // 小さな丸い水滴
  const bead = (c, x, y, r) => { el(c, x, y + .5, r * 1.15, r * 1.25, '#2f7ba8'); el(c, x, y, r, r * 1.12, '#c4f1f8'); el(c, x - r * .3, y - r * .4, r * .36, r * .36, '#ffffff'); };
  // しめった面を下へ流れる筋。wet の仕上げ
  const runs = (c, list, a = .7) => { c.fillStyle = alpha('#eafcff', a); c.beginPath(); list.forEach(([x, y, l, w = 1]) => { sliver(c, x, y, x + .6, y + l, w); }); c.fill(); };

  /* 大きな炎。(x,y) は火もと、w 幅、h 高さ、f は {lean, tall, glow}。3枚の舌を重ね、奥ほど暗い */
  function flame(c, S, x, y, w, h, f, t = 0) {
    const tongue = (dx, k, hh, b, s) => pathOf(p => { const W = w * k * s, H0 = h * hh * f.tall * s, X = x + dx * w, Y = y + (1 - s) * 2; p.moveTo(X, Y + 3 * s); p.bezierCurveTo(X - W * 1.2, Y + 2, X - W * 1.05, Y - H0 * .34, X - W * .42 + b * .3, Y - H0 * .6); p.quadraticCurveTo(X - W * .1 + b * .6, Y - H0 * .8, X + b, Y - H0); p.quadraticCurveTo(X + W * .62 + b * .5, Y - H0 * .7, X + W * .8 + b * .2, Y - H0 * .42); p.bezierCurveTo(X + W * 1.2, Y - H0 * .04, X + W, Y + 2, X, Y + 3 * s); p.closePath(); });
    const b = f.lean * w * .55, L = [[-.42, .52, .66, b - 3 + sin(t * 5.3) * 1.6, 1], [.44, .5, .58, b + 3 + sin(t * 4.7 + 2) * 1.6, 1], [0, .74, 1, b, 1]]; if (S.lod) { const g = c.createRadialGradient(x, y - h * .4, 2, x, y - h * .4, h * 1.05); g.addColorStop(0, `rgba(255,206,104,${(.4 * f.glow).toFixed(3)})`); g.addColorStop(1, 'rgba(255,160,70,0)'); c.fillStyle = g; c.beginPath(); c.arc(x, y - h * .4, h * 1.05, 0, TAU); c.fill(); }
    if (S.lw) L.forEach(q => stroke(c, tongue(...q), '#9c3423', 1.8)); L.forEach(q => fill(c, tongue(...q), lin(c, 0, y + 3, 0, y - h * q[2], [0, '#e95a28'], [.35, '#ff8f30'], [1, '#ffb842']))); L.forEach(q => fill(c, tongue(q[0] * .8, q[1], q[2] * .92, q[3], .66), '#ffd25a')); fill(c, tongue(0, .74, .9, b * .8, .4), '#fffbe0');
  }
  // 眠っている顔。命が宿ると E.eyes の開いた目に替わる。弧の目と、小さな口
  function doze(c, S, x, y, o = {}) {
    if (S.has('awake') || S.burnt) return; const { gap = 7, k = 1, mouth = 7, droop = 0, col, blush = 1 } = o, ink = S.stone || S.pale ? at(S('stone'), .9) : col || '#6b3140'; c.save(); c.translate(x, y); c.lineCap = 'round'; c.strokeStyle = ink; c.lineWidth = 1.5 * k; c.beginPath(); [-1, 1].forEach(s => { c.moveTo((s * gap - 2.9 * k), droop * (s < 0 ? 1 : -.2)); c.quadraticCurveTo(s * gap, 2.7 * k, s * gap + 2.9 * k, droop * (s > 0 ? 1 : -.2)); }); c.moveTo(-2.3 * k, mouth + (droop ? .8 : 0)); c.quadraticCurveTo(0, mouth + (droop ? -1.6 : 2.4) * k, 2.3 * k, mouth + (droop ? .8 : 0)); c.stroke(); if (blush && S.lod && !S.plain && !S.ice) [-1, 1].forEach(s => el(c, s * (gap + 4.2 * k), mouth * .52, 2.9 * k, 1.7 * k, '#ff7f7a66')); c.restore();
  }
  /* 絵を割れ口の線で左右に分け、片側をずらして、間に中身を見せる。paint は割れていない姿を描く関数
     o: {line 上から下の点の列, move [dx,dy,角度,px,py], core 中身の帯, wide 断面の幅(u)=>px, dir 断面が伸びる向き} */
  function split(c, S, R, paint, o) {
    const K = A.broken, mv = K.turn(...o.move), moved = o.line.map(p => K.to(mv, p)), core = S.stone ? K.CORE.rock : S.burnt ? ['#1a1218', '#3a2a30', '#6a4a44', '#a87a5c', '#d8a878'] : o.core, L = o.line, back = shape([...L, ...moved.slice().reverse()]); if (o.gap !== 0) fill(c, back, S.stone ? '#3d3850' : o.dark || '#2a1822'); K.cleave(c, paint, L, mv); c.save(); c.clip(o.within ? o.within(mv) : new Path2D('M-500-500H500V500H-500Z')); [[L, o.wide, 1], [moved, o.wide2, -1]].forEach(([q, w, d]) => { if (!w) return; const inn = K.face(c, R, q, w, d, core, d > 0 ? 3.3 : 2.4); if (S.lw) line(c, q, S.line('wood'), 1, false); void inn; }); c.restore();
  }
  A.brush = { form, soft, path, drop, leafy, bead, runs, flame, doze, split }; void mix; void clip; void shape; void rng; void E;
})(ObjectArt);
