/* Phase 4.2 の共通の筆：水・氷・石・炎。3.0-H の kit/objects.js のあとに読む。
   3.0-D〜H の素材と部品は書き換えない。新しい名前（A.vivid と、材質の帯 lime・aqua・plaster…）だけを足す。

   ・V.add      … 新しい種類の登録。描画・状態・縮尺・ふれる所・命中点を1か所で受け取る
   ・V.water    … 水面。V.icing … 水面に張る氷。V.rime … 石の段に積もる霜。V.drips … つらら
   ・V.flame    … 炎。V.steam … 湯気
   どれも素材の座標で描く。乱数は番号から決まるので、同じ番号なら毎回同じ絵になる */
(A => {
  'use strict';
  const { rng, clamp, lerp, mix, alpha, pathOf, fill, stroke, clip, sliver, smooth, poly, TAU } = A, M = A.matter, { el, line, shape, at, lin } = M;
  const { sin, cos, PI, max, min, abs, floor, ceil, round, hypot, pow, sqrt, atan2 } = Math, C = A.frost.COLD;
  const V = A.vivid = { kinds: [] };

  // ---- 材質の帯（暗い順の6色） ---- 学院の石造りと、谷の石橋の色に合わせる
  Object.assign(M.MAT, {
    lime:    ['#46304a', '#7d5d63', '#b28e7c', '#d9ba95', '#f1dcb4', '#fff6dc'],   // 学院の石灰岩（中庭の外壁）
    sand:    ['#4c3345', '#80544c', '#ad7c5b', '#d3a877', '#f0d09a', '#ffefc6'],   // 谷の石橋
    slate:   ['#2b2745', '#48466a', '#6c6f90', '#969db4', '#c3cad4', '#eef2ee'],   // 炉・屋根の青い石
    aqua:    ['#1b3f78', '#2467a6', '#3796c9', '#6cc6e2', '#b4ecf3', '#ffffff'],   // 中庭と池の水
    stream:  ['#1f4d8b', '#2377b2', '#2ba6c4', '#4fd0dd', '#b4f6f5', '#ffffff'],   // 谷川の水（背景の地色と同じ並び）
    plaster: ['#6a5066', '#a28483', '#cfb09b', '#ecd6b6', '#fbefd3', '#fffdf0'],   // 風車の塗り壁
    canvas:  ['#6d5262', '#a58a80', '#d3bb9c', '#eee0bf', '#fdf6de', '#ffffff'],   // 帆布
    ash:     ['#2a2433', '#4a434f', '#777079', '#a49da0', '#cec8c5', '#f2eee6'],
    coal:    ['#120d18', '#231b28', '#3b303d', '#5c5060', '#8a7d8a', '#c4bac0'],
    ember:   ['#7a1a1c', '#c2331b', '#f0641f', '#ff9a2e', '#ffd05c', '#fff4bd']
  });

  // ---- 登録 ----
  const words = s => new Set(String(s || '').split('+').filter(Boolean)); V.words = words;
  /* T … {id,name,size,shape,draw,live,box,anchors,clear,lights,…}（3.0-D の約束と同じ）
     link … takes: 状態の対応表、scale: 縮尺、why: 縮尺の理由、touch: ふれる所、hit: 命中点、ice: false なら共通の霜を使わない */
  V.add = (T, { takes, hit, k = 1, why = '', touch = [] }) => {
    // 命が宿ったときの目。face … [x, y, 大きさなど]。faceLive … 毎コマ描く物は、動く絵のあとに描く
    const eyes = (c, o) => { if (!T.face || !words(o.state).has('awake')) return; const [x, y, q] = T.face; A.soft.eyes(c, words(o.state), x, y, q); };
    const raw = (c, G, o = {}) => { T.draw(c, G, o); if (!T.faceLive) eyes(c, o); }, live = T.live, lights = T.lights || (() => []);
    const draw = (c, G, o = {}) => {
      const st = words(o.state), form = words(o.form), glow = st.has('aglow'), dark = form.delete('dark') && !glow && !lights(G, o).length, small = form.delete('small'), q = { ...o, lod: small ? min(o.lod ?? 2, 1) : o.lod, form: [...form].join('+') || undefined };
      if (!glow && !dark && !small) return raw(c, G, q);
      A.studio(c, T.box(G, o), S => { const p = S.page(0); raw(p.g, G, q); if (glow) A.light.aglow(S, p, T.id, G, o); if (dark) A.light.dark(S, p, T.id, G, o); if (small) A.light.small(S, p, T.id, G, o, dark); return p; });
    };
    A.kinds[T.id] = { crafted: true, set: 'v', seeds: [1], ...T, draw, bare: raw, shape: T.shape, live: live && ((c, G, o = {}) => { c.save(); live(c, G, { ...o, calm: o.calm ?? V.calm() }); if (T.faceLive) eyes(c, o); c.restore(); }), lights: (G, o = {}) => [...lights(G, o), ...(words(o.state).has('aglow') ? [A.light.source(T.id, G, o)] : [])] };
    // 色を失った物が石になったとき。共通の灰色のかぶせだけでは影絵になるので、石の姿そのものを見せる（もともと石の slab は別）
    if (T.id !== 'slab') takes.skins.unshift(['stone', (s, e) => e.pale && s.stone, ['stone', 'wet', 'burnt']]);
    A.TAKES[T.id] = takes; A.reach.HIT[T.id] = hit; V.kinds.push(T.id);
    // 今回の11種は、いまの登録寸法と同じ大きさで舞台に載せる。scaleOf(種類, 265) が 1 になる値
    V.SCALE = V.SCALE || {}; V.SCALE[T.id] = A.SCALE[T.id] = { k: 274 / 265 * k, src: '4.2', why }; A.CONTACT[T.id] = touch;
  };
  // 「動きをおさえる」の設定。本編から呼ばれたときだけ見る
  V.calm = () => !!window.HV?.opts?.calm;
  V.skins = A.LINK.skins; V.own = A.LINK.own;

  // ---- 形の下ごしらえ ----
  // だ円の弧の上の点。a は真右が 0、手前が PI/2
  V.arc = (x, y, rx, ry, a0, a1, n = 24) => Array.from({ length: n + 1 }, (_, i) => { const a = lerp(a0, a1, i / n); return [x + cos(a) * rx, y + sin(a) * ry]; });
  V.oval = (x, y, rx, ry) => pathOf(p => p.ellipse(x, y, rx, ry, 0, 0, TAU));
  // 不規則な水際。基準の点の列に、番号で決まる小さな出入りをつける
  V.shore = (q, R, k) => { const out = []; q.forEach((p, i) => { const n = q[(i + 1) % q.length], l = hypot(n[0] - p[0], n[1] - p[1]) || 1, m = max(1, round(l / 14)); for (let j = 0; j < m; j++) { const u = j / m; out.push([lerp(p[0], n[0], u) + R.pm(k), lerp(p[1], n[1], u) + R.pm(k * .42)]); } }); return out; };
  V.closed = q => pathOf(p => smooth(p, q, false));
  V.open = q => pathOf(p => smooth(p, q, true));
  V.box = q => q.reduce((b, [x, y]) => ({ x0: min(b.x0, x), x1: max(b.x1, x), y0: min(b.y0, y), y1: max(b.y1, y) }), { x0: 1e9, x1: -1e9, y0: 1e9, y1: -1e9 });
  // 点の列の内側に寄せる（重心へ向かって縮める）
  V.inset = (q, k, dy = 0) => { const b = V.box(q), x = (b.x0 + b.x1) / 2, y = (b.y0 + b.y1) / 2, w = (b.x1 - b.x0) / 2, h = (b.y1 - b.y0) / 2; return q.map(p => [x + (p[0] - x) * (1 - k / w), y + (p[1] - y) * (1 - k * .5 / h) + dy]); };

  // ---- 石の肌 ---- 短い色の置き重ねで、広い面に筆の跡を残す
  V.grain = (c, R, b, n, cols, k = 1) => { for (let i = 0; i < n; i++) { const x = R.in(b.x0, b.x1), y = R.in(b.y0, b.y1), w = R.in(.8, 4.4) * k, h = R.in(.4, 1.1) * k; c.fillStyle = R.pick(cols); c.beginPath(); c.moveTo(x - w, y); c.quadraticCurveTo(x + w * .3, y - h * 1.1, x + w, y - h * .2); c.quadraticCurveTo(x + w * .2, y + h, x - w, y); c.fill(); } };
  /* 面取りした石を1つ。q は時計まわりの4点（上の辺が先）。上の縁の照り・下の縁の影・肌を足す */
  V.block = (c, q, cols, v, R, o = {}) => {
    const p = shape(q), [a, b, d, e] = q, ink = o.ink, y0 = min(a[1], b[1]), y1 = max(d[1], e[1]); c.fillStyle = lin(c, 0, y0, 0, y1, [0, at(cols, v + .45)], [.4, at(cols, v)], [1, at(cols, v - .75)]); c.fill(p);
    if (o.lod !== 0) { clip(c, p, () => { V.grain(c, R, { x0: min(a[0], e[0]), x1: max(b[0], d[0]), y0, y1 }, o.n ?? round((abs(b[0] - a[0]) * (y1 - y0)) / 34), [alpha(at(cols, v + 1.1), .5), alpha(at(cols, v - 1.2), .32), alpha(at(cols, v + .5), .4)], o.k || .8); });
      const s = min(.9, (y1 - y0) * .08); line(c, [[e[0] + s, e[1] - s], [a[0] + s, a[1] + s], [b[0] - s, b[1] + s]], alpha(at(cols, v + 1.7), .82), o.hi || .8); line(c, [[b[0] - s, b[1] + s], [d[0] - s, d[1] - s], [e[0] + s, e[1] - s]], alpha(at(cols, v - 1.7), .55), o.lo || .8); }
    if (ink) stroke(c, p, ink, o.lw || .9); return p;
  };
  // 欠け目。石の角や縁に、暗い三日月と明るい縁
  V.nick = (c, x, y, w, h, cols, v = 2) => { c.fillStyle = at(cols, v - 1.5); c.beginPath(); c.moveTo(x - w, y); c.lineTo(x - w * .3, y + h); c.lineTo(x + w * .5, y + h * .6); c.lineTo(x + w, y); c.closePath(); c.fill(); line(c, [[x - w * .3, y + h], [x + w * .5, y + h * .6], [x + w, y]], alpha(at(cols, v + 2), .8), .6); };
  // 苔。小さな丸の重なり。上が明るい
  V.moss = (c, R, x, y, w, h, cols, n = 9) => { for (const [d, v] of [[.9, 1.1], [0, 2.3], [-.8, 3.6]]) for (let i = 0; i < n; i++) { const u = R.pm(1), r = R.in(.5, 1) * h * .55; el(c, x + u * w, y + d * h * .3 + abs(u) * h * .4 + R.pm(h * .2), r * 1.5 * (v > 3 ? .55 : 1), r * (v > 3 ? .5 : .9), at(cols, v + R.pm(.3))); } };

  // ---- 水 ----
  /* 水面を1枚。p は水際の形、b はその範囲。S は材質の色
     空の映り込み（上が明るい帯）→ 深さ（まんなかほど濃い）→ 岸ぞいの暗い縁 → 光の筋 */
  V.water = (c, S, p, b, R, o = {}) => {
    const w = S(o.mat || 'aqua'), W = b.x1 - b.x0, h = b.y1 - b.y0, X = (b.x0 + b.x1) / 2, Y = (b.y0 + b.y1) / 2, a = o.a ?? 1; c.save(); c.globalAlpha *= a; fill(c, p, lin(c, 0, b.y0, 0, b.y1, [0, at(w, o.far ?? 3.7)], [.42, at(w, 2.7)], [1, at(w, o.near ?? 2)])); c.restore();
    clip(c, p, () => {
      c.save(); c.translate(X, Y + h * .06); c.scale(1, h / W); const g = c.createRadialGradient(0, 0, W * .06, 0, 0, W * .5); g.addColorStop(0, alpha(at(w, o.deep ?? 1.2), .5)); g.addColorStop(.62, alpha(at(w, o.deep ?? 1.2), .22)); g.addColorStop(1, alpha(at(w, 1.2), 0)); c.fillStyle = g; c.fillRect(-W, -W, W * 2, W * 2); c.restore();
      if (S.lod) { c.save(); c.translate(0, h * .05); stroke(c, p, alpha(at(w, .5), .5), max(1.6, h * .09)); c.restore(); // 岸の影
        for (let i = 0; i < (o.streaks ?? 9); i++) { const y = lerp(b.y0 + h * .12, b.y1 - h * .1, R()), u = R.pm(.42), l = R.in(.05, .17) * W; sliverH(c, X + u * W, y, l, R.in(.5, 1.1) * (o.fat || 1), alpha(at(w, y < Y ? 4.8 : 4), R.in(.3, .62))); } }
    });
  };
  // 横に長い、両端のとがった光の筋
  const sliverH = V.glint = (c, x, y, l, h, col) => { c.fillStyle = col; c.beginPath(); c.moveTo(x - l, y); c.quadraticCurveTo(x, y - h * 1.5, x + l, y); c.quadraticCurveTo(x, y + h * 1.2, x - l, y); c.fill(); };
  // 広がる波紋。k は 0〜1
  V.ring = (c, x, y, r, k, flat = .2, a = 1, col = '#ffffff', w = 1.5) => { const q = sin(clamp(k, 0, 1) * PI) * a; if (q <= .02) return; const rr = r * (.15 + .85 * k); c.strokeStyle = alpha(col, q * .85); c.lineWidth = max(.4, w * (1 - k * .6)); c.beginPath(); c.ellipse(x, y, rr, rr * flat, 0, 0, TAU); c.stroke(); c.strokeStyle = alpha('#1e5e96', q * .32); c.lineWidth = max(.4, w * .8); c.beginPath(); c.ellipse(x, y + w * .7, rr * 1.02, rr * flat, 0, .1, PI - .1); c.stroke(); };
  // 落ちる水の帯。q は [x,y,幅] の列
  V.ribbon = q => pathOf(p => { const L = [], Rr = []; q.forEach(([x, y, w], i) => { const a = q[max(0, i - 1)], b = q[min(q.length - 1, i + 1)], l = hypot(b[0] - a[0], b[1] - a[1]) || 1, nx = -(b[1] - a[1]) / l, ny = (b[0] - a[0]) / l; L.push([x + nx * w * .5, y + ny * w * .5]); Rr.push([x - nx * w * .5, y - ny * w * .5]); }); p.moveTo(...L[0]); A.along(p, L); p.lineTo(...Rr[Rr.length - 1]); A.along(p, Rr.reverse()); p.closePath(); });
  V.drop = (c, x, y, r, a = 1, col) => { c.fillStyle = alpha('#2f86c4', .55 * a); c.beginPath(); c.ellipse(x + r * .12, y + r * .16, r * .86, r * 1.2, 0, 0, TAU); c.fill(); c.fillStyle = alpha(col || '#e9fdff', .95 * a); c.beginPath(); c.ellipse(x, y, r * .72, r, 0, 0, TAU); c.fill(); };

  // ---- 氷 ----
  /* 水面に張った氷。水の色を残した透ける青の上に、白くにごった板・縁の霜・走るひび・閉じこめた泡
     o.thick … 手前の縁に見せる氷の厚み。o.plates … 板の数。o.snow … 岸の霜の濃さ */
  V.icing = (c, S, q, R, o = {}) => {
    const p = V.closed(q), b = V.box(q), W = b.x1 - b.x0, h = b.y1 - b.y0, X = (b.x0 + b.x1) / 2, thick = o.thick ?? 2.6, grey = S.stone || S.pale, I = grey ? S('aqua') : [C.line, C.deep, '#78bfe2', C.mid, C.pale, C.white], big = max(1, W / 190);
    fill(c, p, lin(c, b.x0, b.y0, b.x0 + W * .55, b.y1, [0, at(I, 4.3)], [.34, at(I, 3.2)], [.7, at(I, 2.5)], [1, at(I, 1.9)]));
    clip(c, p, () => {
      // 厚み：手前の縁の内側に、暗い断面と明るい面取り
      c.save(); c.translate(0, -thick); c.lineJoin = 'round'; c.restore(); if (!S.lod) return;
      // 奥まで透ける深い所
      for (let i = 0; i < 4; i++) { const x = X + R.pm(W * .33), y = lerp(b.y0, b.y1, R.in(.3, .75)); c.save(); c.translate(x, y); c.scale(1, .26); const r = R.in(.12, .22) * W, g = c.createRadialGradient(0, 0, 0, 0, 0, r); g.addColorStop(0, alpha(at(I, .9), .42)); g.addColorStop(1, alpha(at(I, .9), 0)); c.fillStyle = g; c.fillRect(-r, -r, r * 2, r * 2); c.restore(); }
      // 割れて凍りなおした板。向きのそろった斜めの面
      const n = o.plates ?? round(6 + W / 34); for (let i = 0; i < n; i++) { const x = b.x0 + (i + R.in(-.2, 1.1)) / n * W, y = lerp(b.y0, b.y1, R()), l = R.in(.05, .15) * W, k = R.in(.14, .34) * h, s = R.in(.5, 1.1) * h * .7, f = pathOf(z => { z.moveTo(x - l, y + k); z.lineTo(x - l * .2 + s * .3, y - k * .9); z.lineTo(x + l + s * .3, y - k * .5); z.lineTo(x + l * .5, y + k * 1.1); z.closePath(); }); fill(c, f, alpha(at(I, R() < .3 ? 1.6 : 5), R.in(.12, .3))); }
      // 空の映り込み。斜めに流れる、角の立った光
      for (let i = 0; i < 3 + round(W / 150); i++) { const x = b.x0 + W * R.in(.06, .86), w = R.in(.03, .1) * W, s = h * R.in(.7, 1.2); c.fillStyle = alpha('#ffffff', R.in(.2, .42)); c.beginPath(); c.moveTo(x, b.y1); c.lineTo(x + s * 1.1, b.y0); c.lineTo(x + s * 1.1 + w, b.y0); c.lineTo(x + w * 1.1, b.y1); c.fill(); }
      if (S.fine) for (let i = 0; i < round(W / 7); i++) { const x = R.in(b.x0, b.x1), y = R.in(b.y0, b.y1), r = R.in(.35, .95) * big ** .5; el(c, x, y, r * 1.2, r * .75, alpha('#ffffff', .62), alpha(at(I, 1.2), .35), .35); } // 泡
      V.fissure(c, R, b, I, o.cracks ?? 3 + round(W / 90));
      // 岸の霜：内側へ向かって溶けこむ白い縁
      for (const [w, a] of [[h * .42, .16], [h * .26, .24], [h * .13, .5], [max(1.4, h * .05), .95]]) stroke(c, p, alpha('#f6feff', a * (o.snow ?? 1)), w);
      for (let i = 0; i < q.length; i += 2) { const [x, y] = q[i], u = R.in(.1, .24), z = [lerp(x, X, u * .55), lerp(y, (b.y0 + b.y1) / 2, u)]; c.fillStyle = alpha('#ffffff', .72); c.beginPath(); sliver(c, x, y, z[0] + R.pm(3), z[1], R.in(1.2, 2.6) * big ** .5, R.pm(1)); c.fill(); } // 霜の針
    });
    // 手前へ見せる厚み
    c.save(); c.beginPath(); c.rect(b.x0 - 4, (b.y0 + b.y1) / 2 + h * .06, W + 8, h); c.clip(); c.translate(0, -thick * .5); stroke(c, p, alpha(at(I, 1.1), .55), thick); c.translate(0, -thick * .55); stroke(c, p, alpha('#ffffff', .95), max(.8, thick * .34)); c.restore();
  };
  // 走るひび。白い線の右下に、青い影を添える
  V.fissure = (c, R, b, I, n) => { const W = b.x1 - b.x0, h = b.y1 - b.y0, flat = min(1, h / W * 1.5); const run = (x, y, a, l, w, d) => { const q = [[x, y]]; let s = R.sign(); for (let i = 0; i < 4; i++) { a += s * R.in(.25, .75); s = -s; x += cos(a) * l / 4; y += sin(a) * l / 4 * flat; q.push([x, y]); if (d && R() < .55) run(x, y, a + R.sign() * R.in(.6, 1.2), l * R.in(.35, .55), w * .65, d - 1); } line(c, q.map(k => [k[0] + .7, k[1] + .8]), alpha(at(I, .8), .5), w * 1.15); line(c, q, alpha('#ffffff', .95), w); }; for (let i = 0; i < n; i++) run(b.x0 + W * R.in(.12, .88), b.y0 + h * R.in(.2, .8), R() * TAU, W * R.in(.12, .26), .9 * max(1, W / 240), 2); };
  /* 石の段に積もる霜。q は縁の折れ線（左から右）。厚みが不ぞいな白い帽子と、その下の青い影 */
  V.rime = (c, R, q, h = 4, o = {}) => { const top = [], low = []; let L = 0; for (let i = 1; i < q.length; i++) L += hypot(q[i][0] - q[i - 1][0], q[i][1] - q[i - 1][1]); const n = max(4, round(L / (o.step || 5))), pt = u => { let d = u * L; for (let i = 1; i < q.length; i++) { const l = hypot(q[i][0] - q[i - 1][0], q[i][1] - q[i - 1][1]); if (d <= l || i === q.length - 1) return [lerp(q[i - 1][0], q[i][0], min(1, d / (l || 1))), lerp(q[i - 1][1], q[i][1], min(1, d / (l || 1)))]; d -= l; } }; for (let i = 0; i <= n; i++) { const u = i / n, [x, y] = pt(u), e = pow(sin(clamp(u, .03, .97) * PI), .35); top.push([x, y - h * .5 * e * R.in(.7, 1.1)]); low.push([x, y + h * e * (i % 2 ? R.in(.55, 1.1) : R.in(.1, .45))]); } const p = pathOf(k => { k.moveTo(...top[0]); A.along(k, top); k.lineTo(...low[n]); A.along(k, low.slice().reverse()); k.closePath(); }); c.save(); c.translate(.3, h * .24); fill(c, p, alpha(C.deep, o.shade ?? .55)); c.restore(); fill(c, p, o.col || '#f3fdff'); line(c, top.map(k => [k[0], k[1] + .5]), '#ffffff', .8, true); };
  /* つらら。list は [x, y, 長さ, 太さ]。芯の青と、左の白い光 */
  V.drips = (c, list) => { for (const [x, y, l, w] of list) { const p = pathOf(k => { k.moveTo(x - w, y - 1); k.bezierCurveTo(x - w * .7, y + l * .4, x - w * .2, y + l * .72, x, y + l); k.bezierCurveTo(x + w * .25, y + l * .7, x + w * .8, y + l * .36, x + w, y - 1); k.closePath(); }); stroke(c, p, alpha(C.line, .5), 1); fill(c, p, lin(c, x - w, 0, x + w, 0, '#f2fdff', '#b7e6f6', '#6db4dc')); c.fillStyle = '#ffffffe6'; c.beginPath(); sliver(c, x - w * .4, y, x - w * .1, y + l * .74, w * .5, 0); c.fill(); } };
  // またたく霜の星。動く部分で使う
  V.twinkle = (c, spots, t, calm) => spots.forEach(([x, y, r], i) => { const k = calm ? .5 : pow(max(0, sin(t * 1.3 + i * 2.1)), 6); if (k > .03) { c.fillStyle = alpha('#ffffff', min(1, k * 1.2)); c.fill(A.soft.starPath(x, y, r * (.5 + .5 * k), 4, .18)); } });

  // ---- 炎 ----
  /* 舌の形をした炎を1つ。(x,y) が根元のまんなか、w は幅、h は高さ。外の朱 → 橙 → 黄 → 白い芯
     先はゆっくり曲がり、ときどき先端がちぎれて昇る */
  const tongue = (x, y, w, h, t, s) => pathOf(p => { const a = sin(t * 5.1 + s) * .16 + sin(t * 8.7 + s * 2.3) * .08, tip = [x + a * h, y - h * (1 + sin(t * 7.3 + s * 1.7) * .07)], b = sin(t * 6.1 + s * 3.1) * w * .12; p.moveTo(x - w * .34, y); p.bezierCurveTo(x - w * .62, y - h * .2, x - w * .42 + b, y - h * .42, x - w * .2 + a * h * .3, y - h * .56); p.bezierCurveTo(x - w * .08 + a * h * .5, y - h * .68, x - w * .06 + a * h * .7, y - h * .8, tip[0], tip[1]); p.bezierCurveTo(x + w * .16 + a * h * .8, y - h * .78, x + w * .14 + a * h * .4, y - h * .62, x + w * .26 + a * h * .3, y - h * .48); p.bezierCurveTo(x + w * .52 + b, y - h * .34, x + w * .6, y - h * .16, x + w * .34, y); p.quadraticCurveTo(x, y + w * .16, x - w * .34, y); p.closePath(); });
  V.FIRE = ['#d8321c', '#f8701f', '#ffb02f', '#ffe267', '#fffbd8'];
  V.flame = (c, x, y, w, h, t, s = 0, o = {}) => { const cols = o.cols || V.FIRE; if (o.ink !== 0) stroke(c, tongue(x, y, w, h, t, s), alpha('#7a1424', o.ink ?? .55), 1.6); [[1, 1, 0], [.82, .8, .7], [.62, .58, 1.4], [.42, .36, 2.3], [.22, .19, 3.1]].forEach(([a, b, d], i) => { c.fillStyle = cols[i]; c.fill(tongue(x, y - h * .015 * i, w * a, h * b, t + d * .03, s + d * .12)); }); const k = (t * .9 + s * .37) % 1; if (k < .55 && !o.calm) { const u = k / .55, r = w * .1 * (1 - u); el(c, x + sin(t * 5.1 + s) * .16 * h + sin(s + k * 9) * w * .12, y - h * (.98 + u * .45), r * .8, r * 1.5, cols[u < .5 ? 2 : 1]); } };
  // 昇る火の粉
  V.sparks = (c, x, y, w, h, t, n, seed = 1) => { for (let i = 0; i < n; i++) { const a = sin(i * 91.7 + seed) * 43758.5, r = a - floor(a), k = (t * (.32 + r * .3) + r * 7) % 1, px = x + (r - .5) * w + sin(t * 2.2 + i * 1.9) * w * .1 * k, py = y - k * h, z = (1 - k) * 1.5 + .3; el(c, px, py, z * 2.3, z * 2.3, alpha('#ff8a2c', .28 * (1 - k))); el(c, px, py, z * .7, z, k < .5 ? '#fff0a4' : '#ffb14a'); } };
  // 湯気。やわらかい玉が、ふくらみながら巻いて昇る。k は 0〜1、h は昇る高さ、w は根元の太さ
  const puffs = {}; const cloud = (tone = '#ffffff') => { if (puffs[tone]) return puffs[tone]; const p = puffs[tone] = document.createElement('canvas'); p.width = p.height = 64; const g = p.getContext('2d'), q = g.createRadialGradient(32, 32, 0, 32, 32, 32); q.addColorStop(0, tone + 'ff'); q.addColorStop(.38, tone + 'b8'); q.addColorStop(.72, tone + '3c'); q.addColorStop(1, tone + '00'); g.fillStyle = q; g.fillRect(0, 0, 64, 64); return p; };
  V.puff = (c, x, y, r, a, tone) => { if (a <= .01 || r <= 0) return; const g = c.globalAlpha; c.globalAlpha = g * min(1, a); c.drawImage(cloud(tone), x - r, y - r, r * 2, r * 2); c.globalAlpha = g; };
  /* 消えた火のあとの、細い煙。1本の筋が、上へいくほど広がって揺れる */
  V.smoke = (c, x, y, h, w, t, i, a = .5) => { const n = max(10, ceil(h / (w * .42))); for (let j = 0; j < n; j++) { const u = j / (n - 1), s = sin(u * 5.4 - t * 1.5 + i * 2.1) * (.15 + u) + sin(u * 11 - t * 2.3 + i) * .22 * u; V.puff(c, x + s * w * 1.5, y - h * u, w * (.55 + u * 1.25), a * (1 - u) ** 1.2 * min(1, u * 9 + .25)); } };
  /* 湯気。のぼりながらほどける、短い帯。k(0〜1) が帯の頭の位置 */
  V.steam = (c, x, y, h, k, w, t, i, a = .6) => { for (const [d, z, m, tone] of [[1.4, 1.2, .34, '#7f9cc6'], [0, 1, .72]]) for (let j = 0; j < 9; j++) { const u = k * 1.4 - j * .075; if (u <= 0 || u >= 1) continue; const e = 1 - (1 - u) ** 1.6, s = sin(u * 3.4 + i * 1.9 + t * .4) * (.25 + u * .9), side = sin(j * 2.4 + i) * .55 * u, r = w * (.75 + u * 2.1) * (1 + .22 * sin(j * 1.7 + i * 3)) * z; V.puff(c, x + (s + side) * w + d, y - h * e + d, r, a * m * min(1, u * 5) * (1 - u) ** 1.15, tone); } }; // 明るい石畳の上でも読めるよう、うすい青の影を先に置く

  // 草花の小さな芽ぶき（つる・花の状態を素材が引き受けるとき）
  V.bloom = (c, x, y, r, i, S) => { const cols = [['#ffb3c7', '#ff7f9f'], ['#fff3b0', '#f7b93f'], ['#d9c6ff', '#a58af0'], ['#ffffff', '#ffd9e4']][i % 4]; for (let k = 0; k < 5; k++) { const a = k / 5 * TAU + i; el(c, x + cos(a) * r * .62, y + sin(a) * r * .5, r * .52, r * .44, k % 2 ? cols[0] : mix(cols[0], cols[1], .4), alpha('#5a2748', .5), .5); } el(c, x, y, r * .34, r * .3, '#ffe06a', '#a8642c', .4); };
  /* 草の魔法。q の折れ線をつたう蔦。葉は表と裏の2色、ところどころで垂れ下がる。o.bloom で花が咲く */
  const LEAF = pathOf(k => { k.moveTo(0, .55); k.bezierCurveTo(-.5, .5, -1.05, .2, -.95, -.38); k.quadraticCurveTo(-.55, -.34, -.38, -.52); k.quadraticCurveTo(-.2, -.8, 0, -1.1); k.quadraticCurveTo(.2, -.8, .38, -.52); k.quadraticCurveTo(.55, -.34, .95, -.38); k.bezierCurveTo(1.05, .2, .5, .5, 0, .55); k.closePath(); });
  V.leaf = (c, S, x, y, r, a, v = 0) => { const lf = S('leaf'); c.save(); c.translate(x, y); c.rotate(a); c.scale(r, r); stroke(c, LEAF, alpha(at(lf, .3), .9), 1.3 / r); fill(c, LEAF, lin(c, -.8, -.9, .8, .5, at(lf, 4.4 + v), at(lf, 3.1 + v), at(lf, 1.9 + v))); if (S.lod) { line(c, [[0, .5], [0, -.85]], alpha(at(lf, 5), .7), .55 / r); line(c, [[-.6, -.2], [0, .15], [.6, -.2]], alpha(at(lf, 5), .5), .45 / r); } c.restore(); };
  V.ivy = (c, S, q, R, o = {}) => { const lf = S('leaf'), z = o.r || 5, hang = o.hang ?? 16; line(c, q, at(lf, .5), z * .62, true); line(c, q, at(lf, 2.5), z * .32, true); const L = q.slice(1).reduce((n, p, i) => n + hypot(p[0] - q[i][0], p[1] - q[i][1]), 0), n = max(3, round(L / (z * 1.25))), pt = u => { let d = u * L; for (let i = 1; i < q.length; i++) { const l = hypot(q[i][0] - q[i - 1][0], q[i][1] - q[i - 1][1]) || 1; if (d <= l || i === q.length - 1) return [lerp(q[i - 1][0], q[i][0], d / l), lerp(q[i - 1][1], q[i][1], d / l)]; d -= l; } }, spots = []; for (let i = 0; i <= n; i++) { const [x, y] = pt(i / n); if (hang && i % 4 === 2) { const l = R.in(.5, 1.1) * hang, e = [x + R.pm(4), y + l]; line(c, [[x, y], [(x + e[0]) / 2 + R.pm(3), y + l * .5], e], at(lf, 1.2), z * .28, true); V.leaf(c, S, (x + e[0]) / 2, y + l * .5, z * .62, PI * .8 + R.pm(.5), -.3); V.leaf(c, S, e[0], e[1], z * .74, PI + R.pm(.4)); } V.leaf(c, S, x + R.pm(z * .6), y + (i % 2 ? 1 : -1) * z * R.in(.15, .75), z * R.in(.72, 1.12), R.pm(1.1) + (i % 2 ? PI * .75 : 0), R.pm(.35)); if (i % 3 === 1) spots.push([x + R.pm(z * .7), y - z * .25]); } if (o.bloom) spots.forEach(([x, y], i) => V.bloom(c, x, y, z * R.in(.72, .98), i, S)); };
  V.release = '4.2';
})(ObjectArt);
