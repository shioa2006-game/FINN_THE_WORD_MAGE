/* 魔法学院の道具（Phase 3.0-E）の共通部品。3.0-D の matter.js のあとに読み込む。
   ・足りない材質（革・骨・ろう・布・編み枝・パン・氷・水晶・花の色）を帯として足す。既存の帯は変えない
   ・ふくらんだ面、縫い目、縄、なめらかな管など、柔らかい物の筆を足す
   ・材質の置き換え（焦げ・石化・凍結・色を失う）は 3.0-D の skin にそのまま通す */
(A => {
  'use strict';
  const { rng, clamp, lerp, mix, alpha, pathOf, fill, stroke, clip, sliver, smooth, along, sides, TAU } = A, M = A.matter, { el, line, shape, at, lin, rim } = M;
  const { sin, cos, PI, max, min, hypot, sqrt, abs, atan2, round, pow } = Math;

  Object.assign(M.MAT, {
    hide:   ['#38121f', '#6a2427', '#a2432e', '#cf6b3f', '#f0a066', '#ffd9aa'],   // 赤茶の旅行鞄の革
    strap:  ['#22101f', '#41202b', '#673536', '#8e5140', '#ba7f58', '#e8bd8c'],   // 使いこんだ帯革
    wicker: ['#3b1f2e', '#6a4133', '#9f6d40', '#cc9b57', '#ecca86', '#fdeec4'],   // 編んだ柳
    crust:  ['#4a1e27', '#84402a', '#be6d30', '#e59f4a', '#f9cd80', '#fff1ca'],   // 焼けたパンの皮
    crumb:  ['#9a5f3c', '#cf9857', '#ebc684', '#f9e2b0', '#fff3d6', '#fffdf4'],   // パンの割れ目
    cloth:  ['#6d5670', '#a08aa0', '#cdbcc4', '#ece1dc', '#fdf8ec', '#ffffff'],   // 洗いざらしの布
    red:    ['#571533', '#96283a', '#cf483d', '#ee7352', '#ffa980', '#ffdcc2'],
    blue:   ['#1c2c5c', '#2a5189', '#3b80b6', '#64b1d4', '#a5dbe7', '#e3f8f5'],
    sun:    ['#7c3f22', '#c47c27', '#efb23b', '#ffd766', '#fff0a6', '#fffbe0'],
    violet: ['#33225f', '#573f94', '#8067bf', '#a690de', '#d0c1f2', '#f4edff'],
    white:  ['#6c6390', '#a29ab8', '#d2cad8', '#f1ebe9', '#fffbf4', '#ffffff'],
    orange: ['#7b2a26', '#bb4a2a', '#e9743e', '#ff9d61', '#ffc899', '#ffebdb'],
    straw:  ['#46282c', '#7a4c32', '#b07e40', '#d9ad5a', '#f3d58c', '#fff4c8'],   // ほうきの穂
    bone:   ['#5b4053', '#8f716c', '#bd9f86', '#dec8a4', '#f5e9cc', '#fffdf2'],   // 古い骨
    wax:    ['#8c5a50', '#c38f6a', '#e6c190', '#f7e2b8', '#fef4dc', '#ffffff'],
    sea:    ['#132f50', '#1d4f70', '#317b95', '#5dabb6', '#a2d8d0', '#e6fbef'],   // 地球儀の海
    pool:   ['#123a74', '#1c61a6', '#2b93cf', '#58c1e6', '#aeeaf3', '#ffffff'], // 器の水。氷の白さと見分けられるよう、3.0-D の水より青い
    ice:    ['#3a76ad', '#6eadd6', '#a4d6ee', '#d0effa', '#eefcff', '#ffffff'],
    crystal:['#3f5596', '#6288c4', '#94c0e4', '#c6e7f6', '#effcff', '#ffffff']    // 光の言葉が宿る石
  });
  const wood = ['hide', 'strap', 'wicker', 'crust', 'crumb', 'cloth', 'red', 'blue', 'straw', 'wax'], leaf = ['sun', 'violet', 'white', 'orange'];
  wood.forEach(k => { M.KIN[k] = 'wood'; }); leaf.forEach(k => { M.KIN[k] = 'leaf'; }); // 焦げたときに炭になる物
  const INK = { bone: '#3c2440', wax: '#4a2836', cloth: '#4a3148', glass: '#20315a', straw: '#3f2230', bread: '#421a26', petal: '#5a1f42' };

  /* 材質の関数に、この工程の旗と形の指定を足す。
     S.has('spin') … 状態の名前があるか。S.form('table') … 置き方の指定があるか。S.ink('bone') … 線の色 */
  function skin(o = {}) {
    const S = M.skin(o), set = new Set(String(o.state || 'normal').split('+')), form = new Set(String(o.form || '').split('+'));
    S.has = k => set.has(k); S.form = k => form.has(k); S.state = set; S.plain = S.stone || S.pale || S.burnt; // plain＝もとの色が残っていない姿
    S.ink = k => { const h = INK[k]; return !h ? S.line(k) : S.pale ? '#7f7a9e' : S.stone ? S.line('stone') : S.burnt ? '#0e0a13' : S.ice ? mix(h, '#2c5b8e', .55) : S.role === 'scenery' ? mix(h, o.haze || A.HAZE, .3) : h; };
    S.ground = !S.up && o.shadow !== false && S.role !== 'none'; S.table = S.form('table'); S.t = o.t || 0; return S;
  }
  /* 接地の影。床では足もとに広く淡く、机や台の上では狭く濃く落とす。
     浮いているとき、輪郭だけを取り出すとき（shadow:false）は描かない */
  function ground(c, S, w, y = 0, x = 0, h) {
    if (!S.ground) return; if (!S.table) return M.contact(c, S, w, y, x, h);
    const r = w * .47, q = h ? h * .62 : max(2, r * .11); c.save(); c.translate(x + 1.2, y + .6); c.scale(1, q / r); const g = c.createRadialGradient(0, 0, r * .55, 0, 0, r); g.addColorStop(0, '#1b1026b8'); g.addColorStop(.8, '#1b102668'); g.addColorStop(1, '#1b102600'); c.fillStyle = g; c.beginPath(); c.arc(0, 0, r, 0, TAU); c.fill(); c.restore();
  }

  // ---- 柔らかい物の筆 ----
  /* 管。q は [x, y, 半径] の列。下地の線 → 丸みの明暗 → 左上の照り。取っ手、骨、縄、茎に使う */
  function tube(c, q, cols, S, o = {}) {
    const { v = 2.8, ink, hi = 1, lw = S.lw } = o, p = A.limbPath(q); if (ink && lw) stroke(c, p, ink, lw); fill(c, p, at(cols, v)); if (!S.lod) return p;
    const dx = q[q.length - 1][0] - q[0][0], dy = q[q.length - 1][1] - q[0][1], s = (-dy * -.7 + dx * -.7) < 0 ? 1 : -1; void s;
    // 進む向きの左手と右手のどちらが光に向くかを、点ごとの法線で決める
    const lit = sides(q), side = lit.L.reduce((n, k) => n + (-k[2] * .55 - k[3] * .85), 0) > 0 ? 1 : -1, sh = side > 0 ? [.25, 1] : [-1, -.25], li = side > 0 ? [-.82, -.28] : [.28, .82];
    fill(c, A.limbPath(q, ...sh), at(cols, v - 1.15)); if (hi) fill(c, A.limbPath(q, ...li), at(cols, v + 1.3 * hi)); return p;
  }
  // 点の間を滑らかに埋めた列。半径も一緒に補う
  const spline = (q, n = 5) => { const out = [], g = i => q[clamp(i, 0, q.length - 1)]; for (let i = 0; i < q.length - 1; i++) for (let j = 0; j < n; j++) { const t = j / n, a = g(i - 1), b = g(i), d = g(i + 1), e = g(i + 2); out.push(b.map((_, k) => .5 * (2 * b[k] + (d[k] - a[k]) * t + (2 * a[k] - 5 * b[k] + 4 * d[k] - e[k]) * t * t + (3 * b[k] - a[k] - 3 * d[k] + e[k]) * t * t * t))); } out.push(q[q.length - 1].slice()); return out; };
  // 縄・より糸。芯の線の上に、斜めのよりを並べる
  function cord(c, q, w, cols, S, o = {}) {
    const { ink = S.line('wood'), v = 3 } = o; if (S.lw && o.lw !== 0) line(c, q, ink, w + (o.lw ?? min(S.lw, w * .9)), true); line(c, q, at(cols, v), w, true); if (!S.lod || w < 1) return;
    const p = spline(q.map(k => [k[0], k[1]]), 4); let d = 0; c.strokeStyle = at(cols, v - 1.6); c.lineWidth = max(.4, w * .2); c.lineCap = 'butt'; c.beginPath();
    for (let i = 1; i < p.length; i++) { const [x0, y0] = p[i - 1], [x1, y1] = p[i], l = hypot(x1 - x0, y1 - y0), ux = (x1 - x0) / (l || 1), uy = (y1 - y0) / (l || 1); while (d < l) { const x = x0 + ux * d, y = y0 + uy * d, h = w * .46; c.moveTo(x - uy * h - ux * h * .8, y + ux * h - uy * h * .8); c.lineTo(x + uy * h + ux * h * .8, y - ux * h + uy * h * .8); d += w * .95; } d -= l; } c.stroke();
  }
  // 縫い目。q に沿った短い線の列
  function stitch(c, q, col, w = .7, len = 2, gap = 1.6) { c.save(); c.setLineDash([len, gap]); c.lineCap = 'butt'; c.strokeStyle = col; c.lineWidth = w; c.beginPath(); smooth(c, q, true); c.stroke(); c.restore(); }
  // ふくらんだ面。中心の左上が明るい、丸い塊の塗り
  const puff = (c, x, y, rx, ry, cols, v = 3) => { const g = c.createRadialGradient(x - rx * .32, y - ry * .5, min(rx, ry) * .1, x, y, max(rx, ry) * 1.12); [[0, v + 1.7], [.3, v + .8], [.62, v - .1], [.86, v - 1.2], [1, v - 1.7]].forEach(([k, q]) => g.addColorStop(k, at(cols, q))); return g; };
  // かすり傷。面 f の上の短い擦れ
  function wear(c, f, cols, R, n, v = 4.4, a = .5) { c.fillStyle = alpha(at(cols, v), a); c.beginPath(); for (let i = 0; i < n; i++) { const u = R.in(.04, .96), w = R.in(.08, .94), [x, y] = f(u, w), l = R.in(1.4, 4.2), t = R.pm(.5); sliver(c, x, y, x + cos(t) * l, y + sin(t) * l, R.in(.2, .5)); } c.fill(); }
  // 五つか四つの角の星。金の飾り、刺しゅう、札
  const starPath = (x, y, r, n = 4, k = .32, a0 = -PI / 2) => pathOf(p => { for (let i = 0; i < n * 2; i++) { const a = a0 + i * PI / n, q = i % 2 ? r * k : r; p.lineTo(x + cos(a) * q, y + sin(a) * q); } p.closePath(); });
  // 革の帯。面の写像 f（u が長い向き）に、厚み・縁の縫い目・使いじわを描く
  function belt(c, f, cols, S, o = {}) {
    const { v = 2.6, n = 1, stitch: st = 1, ink = S.line('wood') } = o, p = rim(f, n), a = f(.5, 0), b = f(.5, 1); c.save(); c.translate(1, 1.2); fill(c, p, alpha('#160a18', .5)); c.restore(); if (S.lod) stroke(c, p, alpha(ink, .85), 1.1);
    c.fillStyle = lin(c, a[0], a[1], b[0], b[1], at(cols, v + 1), at(cols, v + .2), at(cols, v - .8)); c.fill(p); if (!S.lod) return p;
    const tr = (w, u0 = 0, u1 = 1) => M.trail(f, w, u0, u1, max(n, 4)); line(c, tr(.06), alpha(at(cols, v + 2), .8), .5); if (st && S.fine) [.2, .8].forEach(w => stitch(c, tr(w, .01, .99), alpha(at(M.MAT.rope && S('rope'), 3.4), .8), .5, 1.3, 1.1)); return p;
  }
  // 帯革の留め具。面の上の四角い枠と、中の舌
  function buckle(c, f, cols, S, o = {}) { const { v = 3 } = o, p = rim(f), a = f(0, 0), b = f(1, 1); if (S.lod) { c.save(); c.translate(.8, 1.1); stroke(c, p, alpha('#160a18', .55), 2.4); c.restore(); stroke(c, p, S.line('metal'), 3.2); } c.strokeStyle = lin(c, a[0], a[1], b[0], b[1], at(cols, v + 1.7), at(cols, v), at(cols, v - 1.2)); c.lineWidth = 1.9; c.lineJoin = 'round'; c.stroke(p); if (S.lod) { const m = f(.5, -.02), e = f(.5, 1); line(c, [m, e], S.line('metal'), 1.9); line(c, [m, e], at(cols, v + .8), 1); el(c, a[0] + .4, a[1] + .3, .5, .5, at(cols, 5)); } }
  /* 硝子。塗りは半透明の色だけで作る。後ろの景色が実際に透ける。
     path は外形、(x0,x1) は横の範囲。k は濃さ。縁ほど濃く、左上に映りこみ */
  const glassEdge = (c, x0, x1, cols, k = 1) => { const g = c.createLinearGradient(x0, 0, x1, 0); [[0, 3.4, .62], [.08, 4.4, .34], [.2, 4.6, .12], [.55, 4, .05], [.82, 2.6, .14], [.94, 2.2, .36], [1, 3.6, .6]].forEach(([u, v, a]) => g.addColorStop(u, alpha(at(cols, v), min(1, a * k)))); return g; };
  // 湯気・煙。k＝0〜1 の間に昇って消える1本
  function wisp(c, x, y, h, k, w, t, i, col = '255,255,255', a = .5) { const q = sin(k * PI) * a; if (q <= .01) return; c.strokeStyle = `rgba(${col},${q.toFixed(3)})`; c.lineWidth = w * (1.1 - k * .5); c.lineCap = 'round'; const yy = y - k * h, s = sin(t * .9 + i * 2.1) * 1.4; c.beginPath(); c.moveTo(x + s * .4, yy + h * .34); c.bezierCurveTo(x + 3 + s, yy + h * .2, x - 3.4 + s, yy + h * .06, x + 1.4 + s, yy - h * .14); c.stroke(); }

  /* 命が宿った目。形と色は本編の共通演出（magic.js の born）と同じで、置く場所だけを素材が決める。
     gap は両目の間隔、mouth は口の高さ（0 なら口を描かない） */
  function eyes(c, S, x, y, { k = 1, gap = 8, mouth = 0, tilt = 0 } = {}) { if (!S.has('awake')) return; c.save(); c.translate(x, y); c.rotate(tilt); c.scale(k, k); [-1, 1].forEach(d => { el(c, d * gap, 0, 3.4, 5.4, '#372044', '#fff9e9', 2.2); el(c, d * gap - 1, -2, 1.15, 1.3, '#ffffff'); el(c, d * gap + 1.2, 2.2, .7, .8, '#cdb6e8'); }); if (mouth) { c.lineCap = 'round'; c.beginPath(); c.moveTo(-4, mouth); c.quadraticCurveTo(0, mouth + 4, 4, mouth); c.strokeStyle = '#fff9e9'; c.lineWidth = 3.8; c.stroke(); c.strokeStyle = '#372044'; c.lineWidth = 2; c.stroke(); } c.restore(); }
  A.soft = { INK, skin, ground, tube, spline, cord, stitch, puff, wear, starPath, belt, buckle, glassEdge, wisp, eyes };
})(ObjectArt);
