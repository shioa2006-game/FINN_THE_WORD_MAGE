/* 第一章のビジュアル強化　素材一式（Phase 4.2）
   自動で作ったファイル。直すときは art/ の元のファイルを直し、python -B tools/bundle.py をもう一度動かす。
   先に要るもの：lab/object-art-phase3-0-h/kit/objects.js（window.ObjectArt）。つなぎ方は INTEGRATION_GUIDE.md */
/* ==== art/base.js ==== */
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
;

/* ==== art/fountain.js ==== */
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
;

/* ==== art/puddle.js ==== */
/* 水たまり。石畳や土のくぼみに残った雨水。
   水際は目地に沿って出入りし、縁ではぬれた地面が透け、まんなかには空と雲が映る。地面の絵そのものは描かず、
   透ける色だけで重ねるので、中庭の石畳でも、戦いの地面でも、下の絵がそのまま水の底になる。
   浮くと一枚の水のかたまりになって、下からしずくが落ちる。 */
(A => {
  'use strict';
  const V = A.vivid, M = A.matter, { rng, clamp, lerp, mix, alpha, pathOf, fill, stroke, clip, TAU } = A, { el, line, shape, at, lin } = M, { sin, cos, PI, max, min, abs, floor } = Math, C = A.frost.COLD;
  // 水際。左右へのびる細い指は、石畳の目地を伝った水
  const EDGE = [[-63, -1.5], [-56, -7], [-44, -8.4], [-37, -13.4], [-20, -16.8], [-7, -15.6], [0, -18.4], [19, -18.8], [30, -14], [43, -13.4], [50, -9], [63, -7.6], [67, -5], [55, -2.4], [50, 2.6], [55, 6.6], [43, 9.4], [27, 8], [16, 12], [-3, 12.8], [-17, 9.8], [-34, 11], [-46, 7], [-58, 6.4], [-52, 2.4]];
  const shapeOf = A.memo(seed => { const R = rng(seed, 4301), q = EDGE.map(([x, y]) => [x + R.pm(1.8), y + R.pm(.7)]), b = V.box(q); return { seed, q, b, p: V.closed(q), damp: V.closed(V.inset(q, -6.5, .8).map(([x, y]) => [x + R.pm(2.4), y + R.pm(.9)])), beads: [[-69, 4.6, 4.6], [64, 6.4, 5.4], [72, 3.4, 2.3], [-46, 13, 3.4], [47, -16.4, 2.6]].map(([x, y, r]) => [x + R.pm(2), y + R.pm(1), r]), phase: R() * 9, box: { x0: -82, x1: 82, y0: -26, y1: 30 } }; });

  function draw(c, G, o = {}) {
    const S = M.skin(o), st = V.words(o.state), { lod } = S, R = rng(G.seed, 4302), ice = S.ice, dry = st.has('dry') && !ice, w = S('aqua'); if (S.up) return lifted(c, S, G, R, w, st);
    if (S.role !== 'none') { fill(c, G.damp, alpha(S.pale ? '#8d88ad' : '#4a3352', dry ? .2 : .26)); if (lod && !dry) { c.save(); c.translate(0, 1); fill(c, G.damp, alpha('#4a3352', .12)); c.restore(); } }
    if (dry) return stain(c, S, G, R, w);
    // ---- 小さな粒 ----
    G.beads.forEach(([x, y, r]) => { const p = V.oval(x, y, r, r * .34); if (ice || S.stone || S.pale) { fill(c, p, at(ice ? [C.line, C.deep, C.mid, C.pale, C.white] : w, 3)); stroke(c, p, alpha('#ffffff', .7), .6); } else { fill(c, p, lin(c, 0, y - r * .3, 0, y + r * .3, alpha(at(w, 1.4), .42), alpha(at(w, 3.6), .7))); if (lod) V.glint(c, x - r * .2, y - r * .1, r * .4, .5, '#ffffffd0'); } });
    if (ice) { c.save(); c.translate(0, 2.2); fill(c, G.p, alpha(C.line, .5)); c.restore(); V.icing(c, S, G.q, R, { thick: 2.8, plates: 9, cracks: 5 }); rimeOut(c, S, G, R); return grass(c, S, G, st, R); }
    if (S.stone || S.pale) { hard(c, S, G, R, w); if (st.has('boil') && !S.pale) clip(c, G.p, () => { const b = G.b, g = c.createRadialGradient(0, 2, 4, 0, 2, 62); g.addColorStop(0, '#ff8a3a99'); g.addColorStop(1, '#ff5a1c22'); c.fillStyle = g; c.fillRect(b.x0, b.y0, b.x1 - b.x0, b.y1 - b.y0); }); // 熱い石は、中から赤く照る
      grass(c, S, G, st, R); if (S.hurt) M.crack(c, R, -20, -8, 16, 4, 2, w); return; }
    water(c, S, G, R, w); grass(c, S, G, st, R); if (S.hurt) M.crack(c, R, -20, -8, 16, 4, 2, w);
  }
  // 水。縁では石畳が透け、奥に行くほど空の色が濃い
  function water(c, S, G, R, w) {
    const { lod } = S, b = G.b; fill(c, G.p, lin(c, 0, b.y0, 0, b.y1, alpha('#3a5490', .36), alpha('#3570a8', .24)));
    clip(c, G.p, () => {
      for (const [k, a] of [[5, .16], [9, .2], [14, .26], [20, .34], [27, .4]]) fill(c, V.closed(V.inset(G.q, k, .8)), lin(c, 0, b.y0, 0, b.y1, alpha('#a9e0f8', a + .1), alpha('#56b0e6', a), alpha('#3585cc', a)));
      if (!lod) return;
      // 雲。中庭の空と同じ、まるい頭を持つ白い雲が、さかさに映る
      for (const [x, y, k] of [[-19, -6, .86], [24, -10, .6]]) { for (const [dx, dy, r] of [[-16, .4, 4.6], [-8, 1.8, 7], [3, 2.4, 8.8], [13, 1.2, 6.4], [21, .2, 3.6]]) el(c, x + dx * k, y + dy * k, r * k * 1.3, r * k * .44, alpha('#ffffff', .78)); el(c, x + 2 * k, y - 1.9 * k, 27 * k, 2 * k, alpha('#8fd0f0', .92)); for (const [dx, r] of [[-7, 4], [4, 5.4], [13, 3.6]]) el(c, x + dx * k, y + 1 * k, r * k * 1.2, r * k * .26, alpha('#bfe4f8', .8)); }
      // 奥の岸の影と、手前のもり上がった水の縁
      c.save(); c.translate(0, 1.3); stroke(c, G.p, alpha('#22336e', .34), 2.2); c.restore(); c.save(); c.beginPath(); c.rect(-90, 0, 180, 40); c.clip(); c.translate(0, -1); stroke(c, G.p, alpha('#ffffff', .9), 1.2); c.restore(); V.glint(c, -30, 7, 12, .9, '#ffffffe0'); V.glint(c, 28, 4.4, 9, .8, '#ffffffc0'); V.glint(c, 41, -9, 7, .7, '#ffffffb0'); V.petal(c, 38, 3.4, 2.7, .4, 0);
    });
    stroke(c, G.p, alpha('#2c4a86', .6), .9);
  }
  // 乾いた跡。水位が下がるたびに残った淡い輪と、まんなかに残るしめり、置いていかれた葉
  function stain(c, S, G, R, w) {
    const k = S.pale ? '#a7a2c2' : S.stone ? '#6e6980' : '#6a4a5e'; fill(c, G.p, alpha(k, .15)); if (S.pale) fill(c, G.p, alpha('#ffffff', .4)); fill(c, V.closed(V.inset(G.q, 24, 2)), alpha(k, .15)); fill(c, V.closed(V.inset(G.q, 33, 3).map(([x, y]) => [x + R.pm(3), y + R.pm(.8)])), alpha(k, .17));
    [[0, .5, 1.1], [9, .3, .9]].forEach(([d, a, l]) => { const q = V.closed(V.inset(G.q, d, d * .1).map(([x, y]) => [x + R.pm(d * .16), y + R.pm(d * .05)])); c.save(); c.translate(0, 1); stroke(c, q, alpha('#fffaf0', a * 1.2), l); c.translate(0, -1); stroke(c, q, alpha(k, a), l); c.restore(); });
    if (!S.lod) return; clip(c, G.p, () => { for (let i = 0; i < 34; i++) { const x = R.pm(56), y = R.in(-15, 11); el(c, x, y, R.in(.5, 1.6), R.in(.25, .6), alpha(i % 3 ? k : '#fffaf0', .4)); } }); if (S.pale) return;
    const lf = (x, y, a, col) => { c.save(); c.translate(x, y); c.rotate(a); const p = pathOf(q => { q.moveTo(-6, 0); q.quadraticCurveTo(-1, -3.6, 6, -.4); q.quadraticCurveTo(0, 3, -6, 0); q.closePath(); }); el(c, 1, 2, 6, 1.6, '#2a1c3850'); stroke(c, p, '#5a3630', 1); fill(c, p, col); line(c, [[-7.5, .4], [4, -.3]], '#7a4a34', .7); c.restore(); }; lf(17, -4, -.3, '#d99a4e'); lf(-27, 5, .5, '#b9b55a'); void w;
  }
  // 石になった水。さざ波の形のまま固まる。色を失ったときは、映す空のない白い水
  function hard(c, S, G, R, w) { const s = S('aqua'), b = G.b; c.save(); c.translate(0, 2.4); fill(c, G.p, alpha(at(s, .3), .7)); c.restore(); fill(c, G.p, lin(c, b.x0, b.y0, b.x1, b.y1, at(s, 4.4), at(s, 3.4), at(s, 2.6))); clip(c, G.p, () => { for (let i = 0; i < 4; i++) { const r = 12 + i * 15; c.strokeStyle = alpha(at(s, 1), .7); c.lineWidth = 1.5; c.beginPath(); c.ellipse(-8, -1.4, r, r * .25, 0, 0, TAU); c.stroke(); c.strokeStyle = alpha(at(s, 5), .9); c.lineWidth = 1; c.beginPath(); c.ellipse(-8, -2.5, r, r * .25, 0, 0, TAU); c.stroke(); } if (S.lod) V.grain(c, R, b, 44, [alpha(at(s, 5), .5), alpha(at(s, 1), .35)], .8); }); stroke(c, G.p, S.line('stone'), 1.4); void w; }
  // 冷えた地面へのびる、羽根のような霜
  function rimeOut(c, S, G, R) { if (!S.lod || S.role === 'none') return; c.save(); c.globalCompositeOperation = 'destination-over'; for (let i = 0; i < G.q.length; i++) { const [x, y] = G.q[i], a = Math.atan2(y * 3.4, x), l = R.in(5, 11), e = [x + cos(a) * l, y + sin(a) * l * .32]; line(c, [[x, y], e], alpha('#ffffff', .75), .9); for (const u of [.4, .7]) for (const d of [-1, 1]) line(c, [[lerp(x, e[0], u), lerp(y, e[1], u)], [lerp(x, e[0], u) + cos(a + d * .9) * l * .3, lerp(y, e[1], u) + sin(a + d * .9) * l * .16]], alpha('#ffffff', .6), .7); } c.restore(); }
  function grass(c, S, G, st, R) {
    if (!st.has('vine') && !st.has('bloom')) return; const lf = S('leaf'); // 水草の丸い葉と花
    [[-37, -2, 9], [-24, 4.4, 7], [28, 3, 9.5], [43, -3, 6.6], [6, -9, 6]].forEach(([x, y, r], i) => { el(c, x + 1, y + 1.5, r, r * .36, '#1f3a6a66'); const p = pathOf(k => { k.moveTo(x, y); k.ellipse(x, y, r, r * .36, 0, .5 + i, TAU + .1 + i); k.closePath(); }); stroke(c, p, alpha(at(lf, .4), .8), 1.1); fill(c, p, lin(c, x - r, y - 3, x + r, y + 3, at(lf, 4.4), at(lf, 2.6))); if (S.lod) for (let j = 0; j < 4; j++) { const a = 1.2 + i + j * 1.2; line(c, [[x, y], [x + cos(a) * r * .8, y + sin(a) * r * .29]], alpha(at(lf, 1.4), .6), .5); } if (st.has('bloom') && i % 2 === 0) V.lily(c, x + 1, y - 2, 6, i); });
    [[-55, -4], [-50, -8], [52, -9]].forEach(([x, y]) => A.tuft(c, x, y, R.in(12, 19), lf.slice(1, 5), R, 6));
  }
  // 睡蓮の花。池でも使う
  V.lily = (c, x, y, r, i = 0) => { const pet = (a, l, w, col) => { const p = pathOf(k => { const dx = cos(a) * l, dy = sin(a) * l * .72; k.moveTo(x, y); k.quadraticCurveTo(x + dx * .4 - dy * w, y + dy * .4 + dx * w * .6 - l * .2, x + dx, y + dy - l * .24); k.quadraticCurveTo(x + dx * .5 + dy * w, y + dy * .5 - dx * w * .6, x, y); k.closePath(); }); stroke(c, p, '#9a4a78aa', .7); fill(c, p, col); }; const cols = i % 2 ? ['#fff4d8', '#ffe39a'] : ['#ffc6d8', '#ff94b8']; for (let k = 0; k < 7; k++) pet(PI + k / 6 * PI, r, .5, cols[1]); for (let k = 0; k < 5; k++) pet(PI * 1.1 + k / 4 * PI * .8, r * .8, .5, cols[0]); for (let k = 0; k < 4; k++) pet(.25 + k / 3 * (PI - .5), r * .6, .5, mix(cols[0], '#ffffff', .5)); el(c, x, y - r * .16, r * .24, r * .18, '#ffd84e'); };
  // 浮いた水。一枚のかたまりになり、厚みと裏側が見える
  function lifted(c, S, G, R, w, st) {
    const q = V.inset(G.q, 4, -6), p = V.closed(q), under = V.closed(q.map(([x, y]) => [x * .93, y + 5 + (1 - (x / 62) ** 2) * 7])), ice = S.ice, hardy = S.stone || S.pale, I = ice ? [C.line, C.deep, C.mid, C.pale, '#eefcff', C.white] : w; stroke(c, under, alpha(at(I, .3), .8), 1.6); fill(c, under, lin(c, 0, -6, 0, 18, at(I, 2.4), alpha(at(I, 1.2), hardy || ice ? 1 : .86)));
    if (S.lod) clip(c, under, () => { for (let i = 0; i < 9; i++) V.glint(c, R.pm(50), R.in(3, 15), R.in(4, 10), .9, alpha('#ffffff', .4)); });
    if (st.has('dry') && !ice) { stroke(c, p, alpha(at(w, 1), .5), 1); return; } fill(c, p, lin(c, -50, -20, 50, 4, at(I, 4.6), at(I, 3.4), at(I, 2.5))); clip(c, p, () => { if (ice) V.icing(c, S, q, R, { thick: 2.4 }); else { V.glint(c, -20, -13, 26, 2.2, '#ffffffd8'); V.glint(c, 22, -8, 20, 1.6, '#ffffffb0'); V.glint(c, 4, -2, 12, 1.1, '#ffffff98'); } }); stroke(c, p, alpha(ice ? '#ffffff' : '#e8fcff', .95), 1.3); if (ice) V.drips(c, [[-34, 5, 13, 2], [-14, 10, 18, 2.4], [9, 11, 14, 2.1], [32, 7, 16, 2]]); grass(c, S, G, st, R);
  }

  function live(c, G, o = {}) {
    const S = M.skin(o), st = V.words(o.state), t = (o.calm ? 2.1 : o.t || 0) + G.phase; if (S.stone || S.pale || !S.lod) return;
    if (S.ice) return V.twinkle(c, [[-38, -8, 5], [31, -11, 5.5], [5, 6, 4.5]], t, o.calm); if (st.has('dry')) return;
    if (S.up) { for (let i = 0; i < 4; i++) { const k = (t * .8 + i * .27) % 1, x = -33 + i * 22; V.drop(c, x, 13 + k * k * 26, 2.1 * (1 - k * .3), min(1, (1 - k) * 2.4)); } V.glint(c, sin(t) * 24, -10, 13, 1, '#ffffffc0'); return; }
    clip(c, G.p, () => { // 風のさざ波と、ときどき落ちるひと粒の波紋
      for (let i = 0; i < 6; i++) { const x = sin(i * 2.7) * 46 + sin(t * .7 + i) * 5, y = -11 + i * 3.9; V.glint(c, x, y, 8 + 3 * sin(t * 1.3 + i * 2), .7, alpha('#ffffff', .34 + .3 * sin(t * 1.9 + i * 1.6))); }
      const n = floor(t / 2.6), u = t / 2.6 - n, x = sin(n * 4.1) * 34, y = cos(n * 2.7) * 6 - 2; for (let j = 0; j < 3; j++) V.ring(c, x, y, 26, (u * 1.7 - j * .17), .25, .62, '#ffffff', 1);
      if (st.has('boil')) for (let i = 0; i < 13; i++) { const k = (t * (.9 + i % 4 * .12) + i * .29) % 1, r = .8 + k * 2; el(c, sin(i * 2.39) * 50, cos(i * 1.9) * 9 - 2, r, r * .7, alpha('#ffffff', .3 * (1 - k)), alpha('#ffffff', .95 * (1 - k)), .7); }
    });
    if (st.has('boil') && !o.calm) for (let i = 0; i < 6; i++) V.steam(c, -45 + i * 18, -6, 44, (t * .4 + i * .37) % 1, 6, t, i, .95);
  }
  const anchors = () => ({ center: [0, -3], left: [-60, -3], right: [65, -4] });
  V.add({ id: 'puddle', name: '水たまり', size: [126, 34], shape: shapeOf, draw, live, anchors, face: [0, -3, { k: .95, gap: 9 }], box: G => G.box, seeds: [1, 2, 3], states: { normal: '通常', dry: '乾いた', ice: '凍った', boil: '湯がわいた', stone: '石になった', 'vine+bloom': '草の魔法' } }, {
    takes: V.skins([V.own('pale'), ['stone', s => s.stone, ['stone', 'wet']], ['ice', s => s.ice, ['ice', 'wet']], ['normal', s => s.wet, ['wet']]], [['dry', s => !s.wet && !s.ice, []], ['boil', s => s.fire, ['fire']], ['bloom', s => s.flower, ['flower']], ['vine', s => s.vine || s.plant, ['vine']]]),
    hit: 'center', why: 'またいで越えられる幅。いまの登録寸法のまま'
  });
})(ObjectArt);
;

/* ==== art/slab.js ==== */
/* 橋のかけら。三百年前に落ちた石橋の、床のひとかけ。
   上の面には橋と同じ敷石の目地と、欄干を立てた四角い穴。左は割れ口、右は切り石のまま残った端。
   水ぎわは黒くぬれ、苔がつく。流れの白波と、水に沈んだ下半分は、川の側（gorge.js）が受け持つ。
   浮くと、アーチの丸みが残った裏側が見える。大きくすると、これだけで橋になる。 */
(A => {
  'use strict';
  const V = A.vivid, M = A.matter, { rng, lerp, mix, alpha, pathOf, fill, stroke, clip, sliver, TAU } = A, { el, line, shape, at, lin } = M, { sin, cos, PI, max, min, abs, round } = Math, C = A.frost.COLD;
  // 左が沈み、右が持ち上がった平たい石。割れ口はかくかくと欠ける
  const TOP = [[-58, -14], [-49, -21], [-52, -25], [-36, -29.5], [-27, -28], [-14, -36], [9, -39.5], [19, -37], [38, -40], [47, -35], [58, -30], [53, -24], [58, -18.5], [36, -13], [27, -14.5], [9, -7.5], [-13, -5.4], [-22, -7.4], [-41, -5]];
  const FACE = [[-58, -14], [-41, -5], [-22, -7.4], [-13, -5.4], [9, -7.5], [27, -14.5], [36, -13], [58, -18.5]], LOW = [[58, 1], [49, 5.4], [36, 8], [22, 9], [7, 11.4], [-12, 10.4], [-27, 8.6], [-42, 5], [-54, -1]], yb = x => { for (let i = 1; i < FACE.length; i++) if (x <= FACE[i][0]) return lerp(FACE[i - 1][1], FACE[i][1], (x - FACE[i - 1][0]) / (FACE[i][0] - FACE[i - 1][0])); return FACE[7][1]; };
  const shapeOf = A.memo(seed => { const R = rng(seed, 4401); return { seed, phase: R() * 6, box: { x0: -72, x1: 74, y0: -58, y1: 46 } }; });
  // 番号2は一層の「ふくらんだ小石」。橋の個体とは輪郭も裏面も異なる。
  function pebble(c,S,st,R) {
    const s=S('slate'), ink=S.line('stone');
    const round=V.closed([[-54,-16],[-43,-39],[-21,-48],[5,-51],[31,-46],[50,-32],[56,-12],[45,-2],[22,3],[-10,4],[-39,1]]);
    if (!S.up&&S.role!=='none') el(c,2,3,54,7,alpha('#171529',.46));
    if (S.lw)stroke(c,round,ink,S.lw*1.3);
    const light=c.createRadialGradient(-22,-43,4,-12,-38,57);
    for (const [i,v] of [[0,4.8],[.44,3.5],[.73,2.6],[.93,1.1],[1,.8]])light.addColorStop(i,at(s,v));
    fill(c,round,light);
    clip(c,round,()=>{
      for (const [y,w] of [[-9,4],[-3,1.6],[-41,1.8]]) {
        const a=[[-54,y-9],[-38,y-2],[-13,y],[37,y-7],[61,y-19]];
        line(c,a,alpha(at(s,1),.55),w+2,true);
        line(c,a,alpha(at(S('lime'),4.5),.76),w,true);
      }
      if(S.lod)V.grain(c,R,{x0:-56,x1:56,y0:-50,y1:3},127,[alpha(at(s,1),.48),alpha(at(s,5),.75)],1.3);
      // 触れる前から、中央に彫った一字と、その下の光る縁が見える。
      const glyph=new Path2D('M12 2.5L22 20.5H2ZM12 11.5l4.3 7h-8.6Z');
      c.save(); c.translate(-14,-37); c.scale(1.2,1.2);
      stroke(c,glyph,at(s,4.9),3.1); c.translate(-.6,-1.2);
      stroke(c,glyph,at(s,.5),2.5);c.restore();
      if(S.hurt)M.crack(c,R,-26,-50,5,6,3.6,s);
      if(S.wet)M.sheen(c,[[-33,-26,12,1,-.5],[24,-16,10,1.3,-.3]]);
    });
    const edge=[[-45,-36],[-25,-47],[-4,-50],[21,-49],[39,-41]];
    if(S.ice)V.rime(c,R,edge,5);
    if(st.has('bloom')||st.has('vine'))V.ivy(c,S,edge,R,{bloom:st.has('bloom'),r:5,hang:14});
  }
  function draw(c, G, o = {}) {
    if(G.seed===2)return pebble(c,M.skin(o),V.words(o.state),rng(G.seed,4402));
    const S = M.skin(o), st = V.words(o.state), { lod, lw } = S, s = S('sand'), ink = S.line('stone'), R = rng(G.seed, 4402), top = shape(TOP), fr = shape([...FACE, ...LOW]), up = S.up;
    if (!up && S.role !== 'none') { if (S.ice) collar(c, S, R); else el(c, 3, 7, 59, 6.6, '#1f2f5c5c'); }
    if (up) under(c, S, s, ink, R);
    // ---- 前の面 ---- 床石の小口と、その下の切り石。左は割れて、芯の割栗石が見える
    if (lw) stroke(c, fr, ink, lw * 1.1); fill(c, fr, lin(c, 0, -18, 0, 12, at(s, 2.8), at(s, 1.9), at(s, .9)));
    clip(c, fr, () => {
      if (!lod) return; const xs = [-30, -13, 9, 27, 43, 60];
      for (let i = 0; i < 5; i++) { const a = xs[i], b = xs[i + 1], h = 9; V.block(c, [[a, yb(a)], [b, yb(b)], [b, yb(b) + h], [a, yb(a) + h]], s, [2.9, 3.4, 3, 2.7, 2.2][i], R, { k: .8, ink: alpha(ink, .8), lw: 1 }); }
      const x2 = [-26, -3, 18, 35, 60]; for (let i = 0; i < 4; i++) { const a = x2[i], b = x2[i + 1]; V.block(c, [[a, yb(a) + 9], [b, yb(b) + 9], [b, yb(b) + 26], [a, yb(a) + 26]], s, [2, 2.4, 2, 1.6][i], R, { k: .8, ink: alpha(ink, .75), lw: 1 }); }
      fill(c, shape([[-60, -18], [-41, -6], [-30, -7], [-26, 12], [-60, 8]]), alpha(at(s, .6), .6)); for (const [x, y, w, h] of [[-50, -4, 9, 7], [-41, 0, 10, 7], [-34, -2, 7, 6], [-34, 5, 10, 6], [-47, 3, 8, 5]]) V.block(c, [[x - w * .5, y - h * .3], [x + w * .3, y - h * .55], [x + w * .55, y + h * .3], [x - w * .3, y + h * .5]], s, 1.9 + R.pm(.5), R, { ink: alpha(ink, .85), lw: .9, k: .6 });
      if (!S.pale && !S.stone) { c.fillStyle = lin(c, 0, -4, 0, 11, alpha('#1f3558', 0), alpha('#1f3558', up ? .3 : .62)); c.fillRect(-64, -6, 130, 20); if (!up) line(c, [[-54, -5], [-42, 1], [-27, 4.6], [-12, 6.6], [7, 7.4], [22, 5], [36, 4], [49, 1.4], [58, -3]], alpha('#dffcff', .6), 1, true); } // ぬれた帯
    });
    // ---- 上の面 ----
    if (lw) stroke(c, top, ink, lw); fill(c, top, lin(c, -50, -34, 50, -8, at(s, 4.9), at(s, 4.5), at(s, 3.7)));
    clip(c, top, () => {
      if (!lod) return; V.grain(c, R, { x0: -56, x1: 58, y0: -40, y1: -5 }, 60, [alpha('#ffffff', .5), alpha(at(s, 2), .32), alpha(at(s, 3.2), .4)], 1.1);
      fill(c, shape([[-14, -36], [9, -39.5], [15, -23], [-9, -20]]), alpha(at(s, 5), .5)); fill(c, shape([[15, -23], [58, -26], [58, -14], [27, -14.5], [20, -12]]), alpha(at(s, 2.4), .34)); fill(c, shape([[-62, -20], [-32, -18], [-22, -6], [-62, -4]]), alpha(at(s, 2.4), .26));
      for (const q of [[[-27, -28], [-32, -18], [-22, -7]], [[-14, -36], [-9, -20], [-13, -5]], [[9, -39.5], [15, -23], [20, -11]], [[38, -40], [40, -25], [36, -13]], [[-60, -21], [-32, -18], [-9, -20], [15, -23], [40, -25], [60, -28]]]) { line(c, q, alpha(at(s, .7), .85), 1.4); line(c, q.map(([x, y]) => [x + 1, y + .9]), alpha(at(s, 5), .85), .8); }
      M.crack(c, R, -47, -17, -31, -10, 1.6, s); V.nick(c, 17, -11, 4, -3, s, 3); V.nick(c, -29, -6, 3.6, -2.6, s, 3);
    });
    if (lod) line(c, FACE.map(([x, y]) => [x, y + .7]), alpha(at(s, 5), .95), 1.2);
    stub(c, S, s, ink, R);
    if (lod && !S.stone && !S.pale) { const m = S('moss'); V.moss(c, R, -50, -11, 8, 4.6, m, 8); V.moss(c, R, 53, -16, 7, 4.4, m, 8); V.moss(c, R, -20, 6.6, 11, 3.8, m, 9); V.moss(c, R, 30, 5.6, 10, 3.8, m, 8); if (!S.ice && !S.burnt) { A.tuft(c, -42, -26, 11, S('leaf').slice(1, 5), R, 5); A.tuft(c, 21, -36, 8, S('leaf').slice(1, 5), R, 4); } }
    if (S.wet && lod) M.sheen(c, [[-24, -24, 10, 1, -.2], [-4, -29, 13, 1.1, -.1], [22, -20, 10, .9, -.1], [-4, 0, 6], [24, -4, 7], [44, -6, 6]]);
    if (st.has('bloom') || st.has('vine')) V.ivy(c, S, [[-56, -13], [-40, -9], [-22, -11], [-8, -8], [10, -11], [28, -16], [44, -17], [57, -23]], R, { bloom: st.has('bloom'), r: 5.4, hang: 14 });
    if (S.hurt) { M.crack(c, R, 0, -38, 12, 9, 4.6, s); M.crack(c, R, 9, -18, 40, -22, 2.4, s); }
    if (S.ice) frozen(c, S, R, up);
    if (st.has('hot')) { clip(c, fr, () => { c.fillStyle = lin(c, 0, -18, 0, 12, '#ff7a2610', '#ff5a1cb0'); c.fillRect(-64, -30, 130, 44); }); clip(c, top, () => { c.fillStyle = '#ff9a3a4a'; c.fillRect(-64, -46, 130, 44); for (const q of [[[-60, -21], [-32, -18], [-9, -20], [15, -23], [40, -25], [60, -28]], [[9, -39.5], [15, -23], [20, -11]], [[-14, -36], [-9, -20], [-13, -5]]]) { line(c, q, '#ff7a26', 2.4); line(c, q, '#ffe07a', 1.1); } }); }
  }
  // 欄干の柱の根元。両岸に残る柱と同じ切り石で、途中から折れている
  function stub(c, S, s, ink, R) {
    const { lw, lod } = S, base = [[28, -33], [48, -34.5], [50, -28], [30, -26.4]], top2 = [[31, -37.5], [45.4, -38.6], [48, -34.4], [28, -33]]; el(c, 43, -26.4, 13, 2.6, alpha(at(s, .4), .4)); if (lw) { stroke(c, shape(base), ink, lw); stroke(c, shape(top2), ink, lw); } V.block(c, base, s, 3.2, R, { k: .7 }); fill(c, shape(top2), at(s, 4.6));
    const sh = [[31.4, -36], [31, -51], [35, -49.6], [38, -53], [41.4, -47.4], [46, -45], [46.4, -37]]; if (lw) stroke(c, shape(sh), ink, lw); fill(c, shape(sh), lin(c, 31, 0, 47, 0, at(s, 4.4), at(s, 3), at(s, 1.6))); if (lod) { fill(c, shape([[31, -51], [35, -49.6], [38, -53], [41.4, -47.4], [46, -45], [43, -42.6], [38.4, -44.6], [35, -45.6]]), at(s, 5)); line(c, [[36.4, -43], [36.4, -37.4]], alpha(at(s, 5), .7), .8); }
  }
  // 裏側。アーチの丸みと、くだけた石
  function under(c, S, s, ink, R) {
    const q = [[-52, -4], [-43, 12], [-33, 10], [-25, 23], [-11, 19], [-2, 31], [10, 22], [21, 25], [31, 13], [43, 12], [55, -2]], p = shape(q); if (S.lw) stroke(c, p, ink, S.lw); fill(c, p, lin(c, 0, 0, 0, 28, at(s, 1.8), at(s, .6))); if (!S.lod) return;
    clip(c, p, () => { for (let i = 0; i < 7; i++) { const x = -42 + i * 15; V.block(c, [[x - 7, 5], [x + 6, 4], [x + 4, 16 + R.pm(3)], [x - 5, 15 + R.pm(3)]], s, 1.6 + R.pm(.4), R, { ink: alpha(ink, .7), k: .7 }); } }); const g = S.pale || S.stone || S.ice ? s : S('moss'); for (const [x, y, l] of [[-32, 11, 14], [-12, 19, 11], [12, 21, 16], [33, 12, 12]]) line(c, [[x, y], [x + 1.4, y + l * .5], [x - .4, y + l]], at(g, 1.8), 1.8, true);
  }
  // 水ぎわに張った薄氷
  function collar(c, S, R) { const ring = V.shore(V.arc(2, 5, 66, 11, 0, TAU, 18).slice(0, 18), R, 1.8); V.icing(c, S, ring, R, { thick: 2, plates: 6, cracks: 3 }); el(c, 3, 6, 57, 6, alpha(C.line, .5)); }
  function frozen(c, S, R, up) {
    if (S.lod) { const p = shape(TOP); clip(c, p, () => { c.fillStyle = lin(c, -50, -40, 50, -10, '#ffffffb8', '#e6f8ff40', '#bfe6f868'); c.fillRect(-64, -46, 130, 44); for (let i = 0; i < 30; i++) el(c, R.pm(54), R.in(-39, -6), R.in(.8, 3.4), R.in(.5, 1.2), '#ffffffc8'); }); }
    V.rime(c, R, [[-52, -25], [-36, -29.5], [-27, -28], [-14, -36], [9, -39.5], [19, -37], [28, -37.4]], 3.4); V.rime(c, R, [[31, -51], [38, -52.4], [46, -45]], 4); V.rime(c, R, [[28, -32.6], [48, -34]], 2.4); V.rime(c, R, FACE, 4.8);
    V.drips(c, [[-46, -3, 8, 1.5], [-35, -2, 12, 2], [-22, -3, 9, 1.5], [-9, -1, 14, 2.2], [4, -2, 9, 1.4], [17, -6, 15, 2.2], [30, -9, 11, 1.7], [42, -10, 16, 2.2], [53, -13, 11, 1.7]]); if (up) V.drips(c, [[-25, 21, 14, 2.2], [-2, 29, 17, 2.6], [21, 23, 13, 2.1]]);
  }
  function live(c, G, o = {}) { const S = M.skin(o), t = (o.calm ? 1.4 : o.t || 0) + G.phase; if (!S.lod || S.pale) return; if(G.seed===2){ if(S.ice)V.twinkle(c,[[-22,-46,6],[25,-46,4]],t,o.calm); return; } if (S.ice) return V.twinkle(c, [[-26, -30, 5.5], [38, -54, 6], [8, -16, 4.5]], t, o.calm); if (S.up && !S.stone) for (let i = 0; i < 5; i++) { const k = (t * .62 + i * .23) % 1, x = [-32, -12, -2, 12, 33][i], y = [25, 30, 32, 37, 24][i]; V.drop(c, x, y + k * k * 34, 1.9 * (1 - k * .3), min(1, (1 - k) * 2)); } }
  const anchors = () => ({ top: [0, -22], tip: [58, -24], left: [-55, -18], post: [38, -44] });
  V.add({ id: 'slab', name: '橋のかけら', size: [110, 60], shape: shapeOf, draw, live, anchors, face: [-6, -13, { k: 1, gap: 9, mouth: 8 }], box: G => G.box, states: { normal: '通常', wet: 'ぬれた', ice: '凍った', 'vine+bloom': '草の魔法', hot: '焼けた石', hurt: '割れた' } }, {
    takes: V.skins([V.own('pale'), V.own('burnt'), V.own('ice'), ['hot', s => s.fire, ['fire']], V.own('wet')], [['native', s => s.stone, ['stone']], ['bloom', s => s.flower, ['flower']], ['vine', s => s.vine || s.plant, ['vine']]]),
    hit: 'top', why: 'ひとりが立てる石。大きくすると一段で 1.46 倍になり、二段で川幅のほとんどを覆う', touch: [{ part: '上の面', at: [0, -22], body: [.05, .14], use: '乗る', by: 'pose' }]
  });
})(ObjectArt);
;

/* ==== art/pond.js ==== */
/* 池（風車の丘）。草地のくぼみに水がたまった、浅い池。
   外から、草の縁 → しめった土 → 石の浅瀬 → 水の順に重なる。水ぎわの石と水底は水があってもなくても同じ所にあり、
   干上がっても、水が戻っても、凍っても、同じ場所だと分かる。ガマの根元は泥の中から立ち上がる。 */
(A => {
  'use strict';
  const V = A.vivid, M = A.matter, { rng, clamp, lerp, mix, alpha, pathOf, fill, stroke, clip, sliver, smooth, TAU } = A, { el, line, shape, at, lin } = M, { sin, cos, PI, max, min, abs, floor, round, hypot } = Math, C = A.frost.COLD;
  // くぼみの縁・水際。左の奥に小さな入り江、右の手前に水の出口
  const RIM = [[-160, -12], [-152, -27], [-128, -40], [-101, -45], [-70, -53], [-32, -56], [6, -53], [44, -57], [85, -52], [118, -43], [148, -33], [165, -17], [163, 0], [147, 13], [122, 19], [93, 27], [56, 30], [18, 28], [-22, 32], [-63, 29], [-97, 25], [-124, 17], [-150, 7]];
  const WET = [[-147, -11], [-139, -23], [-119, -34], [-96, -37], [-67, -45], [-31, -48], [5, -45], [42, -49], [81, -44], [111, -36], [137, -27], [152, -15], [149, -2], [135, 7], [113, 12], [87, 19], [53, 22], [16, 20], [-23, 24], [-61, 21], [-92, 17], [-116, 10], [-138, 3]];
  const REED = [[-143, -14, 74, -4, 1], [-134, -21, 92, 3, 1], [-126, -17, 58, 8, 0], [-150, -7, 52, -9, 0], [146, -19, 66, 6, 1], [139, -26, 82, -3, 1], [153, -11, 48, 10, 0]];
  const PADS = [[-104, -2, 17, .4], [-82, 8, 12, 2.1], [-116, -14, 10, 4], [103, -9, 18, 3.3], [122, -18, 11, 1], [84, 2, 11, 5.2], [38, -37, 11, 2.6]];
  const shapeOf = A.memo(seed => {
    const R = rng(seed, 4501), rim = RIM.map(([x, y]) => [x + R.pm(1.5), y + R.pm(.8)]), wet = WET.map(([x, y]) => [x + R.pm(1.5), y + R.pm(.8)]);
    // ひびわれた底。6角の升目の角をずらした、つなぎ目のそろう泥の板
    const W = 21, H = 8.4, key = (i, j) => { const q = rng(seed * 131 + i * 71 + j * 977, 9); return [q.pm(5), q.pm(1.7)]; }, cells = []; for (let j = -7; j <= 6; j++) for (let i = -9; i <= 9; i++) { const x = (i + (j & 1) * .5) * W, y = -12 + j * H * .75; const v = [[0, -1], [1, 0], [1, 1], [0, 2], [-1, 1], [-1, 0]].map(([a, b], n) => { const vx = 2 * i + (j & 1) + a, vy = (j + (n === 0 ? 0 : n === 3 ? 1 : n === 1 || n === 5 ? 0 : 1)), d = key(vx + 40, vy * 2 + (n === 0 || n === 3 ? 1 : 0) + 60 + (n === 3 ? 0 : 0)); return [x + a * W / 2 + d[0], y + [-H * .5, -H * .25, H * .25, H * .5, H * .25, -H * .25][n] + d[1]]; }); cells.push({ x, y, v, k: R.pm(.45) }); }
    const stones = []; for (let i = 0; i < 34; i++) { const a = R() * TAU, k = R.in(.86, 1.02), x = 4 + cos(a) * 150 * k, y = -12 + sin(a) * 35 * k; stones.push([x, y, R.in(3.4, 8.4), R.in(-.4, 1.1), R.pm(.3)]); } stones.sort((p, q) => p[1] - q[1]);
    const bed = Array.from({ length: 30 }, () => [R.pm(112), R.in(-36, 12), R.in(3.5, 9), R.in(1.2, 3.2)]);
    return { seed, rim, wet, cells, stones, bed, p: V.closed(wet), hole: V.closed(rim), phase: R() * 9, box: { x0: -182, x1: 186, y0: -130, y1: 44 } };
  });

  function draw(c, G, o = {}) {
    const S = M.skin(o), st = V.words(o.state), { lod } = S, R = rng(G.seed, 4502), ice = S.ice, dry = st.has('dry') && !ice, so = S('soil'), w = S('aqua'), b = V.box(G.wet);
    // ---- くぼみ ---- 草の縁の影と、しめった土
    if (S.role !== 'none') { fill(c, V.closed(V.inset(G.rim, -5, 2)), alpha('#1f4a36', S.pale ? .16 : .3)); }
    fill(c, G.hole, lin(c, 0, -56, 0, 32, at(so, S.pale ? 3 : 2), at(so, S.pale ? 4 : 3), at(so, S.pale ? 4.6 : 3.6)));
    clip(c, G.hole, () => { c.save(); c.translate(0, 5); stroke(c, G.hole, alpha(at(so, .3), .75), 8); c.restore(); if (!lod) return; V.grain(c, R, V.box(G.rim), 170, [alpha(at(so, 4.8), .5), alpha(at(so, .8), .4), alpha(at(so, 3.4), .5)], 1.5); });
    // ---- 底 ----
    if (dry || S.pale) bed(c, S, G, R, so); else { fill(c, G.p, lin(c, 0, b.y0, 0, b.y1, at(so, 1.6), at(so, 2.8), at(so, 3.6))); if (lod) clip(c, G.p, () => G.bed.forEach(([x, y, r, v], i) => { el(c, x + 1, y + 1.4, r, r * .5, alpha(at(so, .4), .6)); el(c, x, y, r, r * .5, at(S('slate'), v + (i % 3) * .3)); el(c, x - r * .2, y - r * .14, r * .5, r * .18, alpha('#ffffff', .4)); })); }
    if (!dry && !S.pale) { if (ice) V.icing(c, S, G.wet, R, { thick: 3.6, plates: 17, cracks: 8 }); else if (S.stone) hard(c, S, G, R, w, b); else water(c, S, G, R, w, b); }
    // ---- 浅瀬の石 ----
    G.stones.forEach(([x, y, r, v, a], i) => rock(c, S, x, y, r, v, a, R, i, dry));
    const winter=G.seed===2&&ice;
    if (winter&&!st.has('bloom')) {
      // 氷に閉じこめられた睡蓮。開くのは花の魔法を受けたときだけ。
      for(const [x,y,r] of PADS) {
        el(c,x,y,r,r*.36,lin(c,x-r,y,x+r,y,'#c6deda','#7692a2'),'#516989',1.1);
        line(c,V.arc(x,y,r,r*.33,PI,TAU),'#eef9ff',2,true);
        if(r<12)continue;
        for(const d of [-1,1,0])el(c,x+2.3*d,y-4,2.3,5,lin(c,x,y-9,x,y,'#e8f6f9','#7899b6'),'#4c6782',.8,d*.4);
        el(c,x-1,y-8,3.4,1.4,'#f9fdff');
      }
    } else pads(c,S,G,st,dry,R);
    reeds(c, S, G, dry, R);
    if(winter){
      for(let i=0;i<G.rim.length;i+=3) {
        const [x,y]=G.rim[i],[u,v]=G.rim[(i+1)%G.rim.length];
        V.rime(c,R,x<u?[[x,y],[u,v]]:[[u,v],[x,y]],4);
      }
    } else fringe(c,S,G,R,dry);
    if (st.has('vine') || st.has('bloom')) [[-70, -40], [-14, -46], [66, -42], [120, 9], [-40, 21], [40, 20]].forEach(([x, y], i) => { A.tuft(c, x, y, R.in(14, 24), S('leaf').slice(1, 5), R, 7); if (st.has('bloom')) V.bloom(c, x + 4, y - 13, 5.4, i, S); });
  }
  // 水。岸では底の石が透け、沖で空の色になる
  function water(c, S, G, R, w, b) {
    const { lod } = S; fill(c, G.p, lin(c, 0, b.y0, 0, b.y1, alpha(at(w, 1.6), .62), alpha(at(w, 2.4), .4)));
    clip(c, G.p, () => {
      for (const [k, a] of [[8, .2], [15, .24], [24, .3], [36, .36], [52, .4]]) fill(c, V.closed(V.inset(G.wet, k, 1)), lin(c, 0, b.y0, 0, b.y1, alpha(at(w, 3.9), a), alpha(at(w, 2.7), a), alpha(at(w, 1.7), a)));
      if (!lod) return; for (const [x, y, k] of [[-46, -16, 1.7], [58, -24, 1.15]]) { for (const [dx, dy, r] of [[-17, .2, 5], [-8, 1.6, 7.4], [3, 2.2, 9], [14, 1, 6.4], [23, 0, 4]]) el(c, x + dx * k, y + dy * k, r * k * 1.4, r * k * .42, alpha('#f6feff', .86)); el(c, x + 3 * k, y - 2 * k, 30 * k, 2.3 * k, alpha(at(w, 3.3), .96)); for (const [dx, r] of [[-7, 4], [5, 5.6], [14, 3.6]]) el(c, x + dx * k, y + 1 * k, r * k * 1.3, r * k * .24, alpha('#bfe8f6', .8)); }
      REED.forEach(([x, y, h, l]) => line(c, [[x, y + 2], [x + l * .3, y + h * .16], [x + l * .2 + 2, y + h * .3]], alpha('#1c5440', .4), 2.4, true)); // ガマの映り込み
      for (let i = 0; i < 12; i++) V.glint(c, R.pm(118), R.in(-40, 14), R.in(9, 26), R.in(.7, 1.3), alpha('#ffffff', R.in(.28, .6)));
      c.save(); c.translate(0, 2); stroke(c, G.p, alpha(at(w, .4), .5), 4); c.restore(); c.save(); c.beginPath(); c.rect(-200, -6, 400, 60); c.clip(); c.translate(0, -1.3); stroke(c, G.p, alpha('#ffffff', .8), 1.5); c.restore();
    });
    stroke(c, G.p, alpha(at(w, .4), .7), 1.1);
  }
  function hard(c, S, G, R, w, b) { fill(c, G.p, lin(c, 0, b.y0, 0, b.y1, at(w, 2.4), at(w, 3.6), at(w, 4.3))); clip(c, G.p, () => { for (const [x, y] of [[-54, -14], [58, -20]]) for (let i = 1; i < 6; i++) { const r = i * 17; c.strokeStyle = alpha(at(w, .8), .7); c.lineWidth = 2; c.beginPath(); c.ellipse(x, y + 1.6, r, r * .24, 0, 0, TAU); c.stroke(); c.strokeStyle = alpha(at(w, 5), .9); c.lineWidth = 1.3; c.beginPath(); c.ellipse(x, y, r, r * .24, 0, 0, TAU); c.stroke(); } V.grain(c, R, b, 90, [alpha(at(w, 5), .5), alpha(at(w, 1), .35)], 1.2); }); stroke(c, G.p, S.line('stone'), 1.6); }
  // 干上がった底。反りかえった泥の板と、水位の下がった跡。白くなった池は、色のない同じ板
  function bed(c, S, G, R, so) {
    const pale = S.pale, mud = pale ? ['#8f8aa8', '#b7b2c8', '#d5d1df', '#e8e5ee', '#f6f4f9', '#ffffff'] : S.stone ? so : ['#3a2530', '#5f4038', '#8a6248', '#b48a60', '#d6b27e', '#f0d8a6']; fill(c, G.p, at(mud, pale ? .3 : .5));
    clip(c, G.p, () => { G.cells.forEach(({ x, y, v, k }) => { const d = min(1, hypot((x - 2) / 150, (y + 13) / 35)), e = 3 + k + (pale ? .6 : (d - .5) * 1.5), q = v.map(([a, b]) => [lerp(a, x, .1), lerp(b, y, .13)]), p = shape(q); c.save(); c.translate(0, 1.6); fill(c, p, at(mud, .2)); c.restore(); fill(c, p, lin(c, 0, y - 5, 0, y + 6, at(mud, e + .7), at(mud, e - .3))); if (S.lod) { line(c, [q[5], q[0], q[1]], alpha(at(mud, 5), .9), .9); line(c, [q[2], q[3], q[4]], alpha(at(mud, e - 1.8), .7), .8); } });
      if (!pale && !S.stone) { c.save(); c.translate(-8, -10); c.scale(1, .24); const g = c.createRadialGradient(0, 0, 6, 0, 0, 92); g.addColorStop(0, '#2a1c30b0'); g.addColorStop(.6, '#3a25304c'); g.addColorStop(1, '#3a253000'); c.fillStyle = g; c.fillRect(-100, -100, 200, 200); c.restore(); }
      for (const d of [9, 17]) { stroke(c, V.closed(V.inset(G.wet, d, 1)), alpha(at(mud, pale ? 5 : 4.6), .55), 1.3); } });
    if (!S.lod) return; // 底に残った物：貝がらと、魚の骨の形の小枝
    for (const [x, y, a] of [[-38, 3, .3], [46, -22, -.5], [12, 12, .1]]) { c.save(); c.translate(x, y); c.rotate(a); const p = pathOf(k => { k.moveTo(0, 3); k.bezierCurveTo(-7, 1, -6, -4, 0, -5); k.bezierCurveTo(6, -4, 7, 1, 0, 3); k.closePath(); }); el(c, 1, 3.4, 6, 1.6, alpha(at(mud, 0), .5)); stroke(c, p, alpha(at(mud, 0), .8), 1); fill(c, p, pale ? '#ffffff' : '#f6e2d0'); for (const u of [-3, 0, 3]) line(c, [[0, 2.6], [u, -3.6]], alpha('#a87a6a', .7), .5); c.restore(); }
    stroke(c, G.p, alpha(at(mud, .4), .7), 1.2);
  }
  function rock(c, S, x, y, r, v, a, R, i, dry) { const s = i % 3 ? S('slate') : S('stone'), h = r * .72, p = V.closed([[x - r, y + h * .3], [x - r * .72, y - h * .5], [x - r * .1, y - h * .86], [x + r * .66, y - h * .6], [x + r, y + h * .2], [x + r * .5, y + h * .62], [x - r * .5, y + h * .62]]); el(c, x + 1.4, y + h * .62, r * 1.02, r * .26, alpha(S.pale ? '#8d88ad' : '#1c2440', .42)); if (S.lw) stroke(c, p, alpha(S.line('stone'), .92), 1.5); fill(c, p, lin(c, x - r, y - h, x + r * .7, y + h, at(s, 4.4 + v * .4), at(s, 3 + v * .3), at(s, 1.4))); if (S.lod) { clip(c, p, () => { fill(c, shape([[x - r * .8, y - h * .4], [x - r * .1, y - h * .8], [x + r * .5, y - h * .55], [x - r * .1, y - h * .1]]), alpha(at(s, 5), .5)); if (!dry && !S.ice && !S.stone) { c.fillStyle = alpha('#17305c', .34); c.fillRect(x - r, y + h * .12, r * 2, h); } if (i % 4 === 1 && !S.pale && !S.stone) V.moss(c, R, x, y - h * .5, r * .6, h * .5, S('moss'), 4); }); } if (S.ice) V.rime(c, R, [[x - r * .8, y - h * .4], [x - r * .1, y - h * .84], [x + r * .7, y - h * .52]], 2.2, { step: 4 }); void a; }
  // 睡蓮。水がないと、色あせて縁が巻いたまま泥に張りつく
  function pads(c, S, G, st, dry, R) {
    const lf = S('leaf'); PADS.forEach(([x, y, r, a], i) => { const f = dry ? .42 : .36, p = pathOf(k => { k.moveTo(x, y); k.ellipse(x, y, r, r * f, 0, a + .24, a + TAU - .24); k.closePath(); }), dead = dry && !S.pale && !S.stone, col = dead ? ['#5a3a30', '#8a6238', '#b48f4c', '#d3b56c'] : [at(lf, .6), at(lf, 2.5), at(lf, 3.5), at(lf, 4.6)];
      el(c, x + 1.6, y + (dry ? 1.4 : 2.6), r * 1.02, r * f, alpha(dry ? '#2a1c30' : '#143a66', S.pale ? .2 : .42)); if (S.lw) stroke(c, p, alpha(col[0], .95), 1.5); fill(c, p, lin(c, x - r, y - r * f, x + r, y + r * f, col[3], col[2], col[1])); if (!S.lod) return;
      clip(c, p, () => { for (let j = 0; j < 9; j++) { const u = a + .3 + j * .68; line(c, [[x, y], [x + cos(u) * r, y + sin(u) * r * f]], alpha(col[0], .5), .7); line(c, [[x, y - .6], [x + cos(u) * r, y + sin(u) * r * f - .8]], alpha(col[3], .6), .5); } }); c.strokeStyle = alpha(col[3], .9); c.lineWidth = 1; c.beginPath(); c.ellipse(x, y - .4, r - .8, (r - .8) * f, 0, PI * 1.05, PI * 1.9); c.stroke(); if (S.ice) V.rime(c, R, V.arc(x, y, r * .9, r * f * .9, PI * 1.05, PI * 1.95, 5), 1.8, { step: 4 }); });
    const fl = [[-101, -5, 11, 0], [106, -13, 12, 1], [-81, 6, 7.5, 1], ...(st.has('bloom') ? [[-115, -16, 7, 0], [123, -20, 8, 0], [84, 0, 7.5, 1], [38, -39, 8, 0]] : [])]; if (dry && !S.pale) { for (const [x, y] of [[-99, -3], [107, -10]]) { el(c, x, y, 5.5, 2.4, '#8a6238', '#5a3a30', 1); el(c, x + 4, y - 1, 3.6, 1.6, '#b48f6c'); } return; } fl.forEach(([x, y, r, i]) => S.pale || S.stone ? stoneLily(c, S, x, y, r) : V.lily(c, x, y, r, i)); if (S.ice) V.twinkle(c, [], 0);
  }
  const stoneLily = (c, S, x, y, r) => { const s = S('china'); for (let k = 0; k < 7; k++) { const a = PI + k / 6 * PI, e = [x + cos(a) * r, y + sin(a) * r * .72 - r * .2], p = pathOf(q => { q.moveTo(x, y); q.quadraticCurveTo(e[0] - r * .2, e[1] + r * .1, e[0], e[1]); q.quadraticCurveTo(e[0] + r * .3, e[1] + r * .3, x, y); q.closePath(); }); stroke(c, p, alpha(at(s, 0), .7), .7); fill(c, p, at(s, 3 - (k % 2) * .5)); } };
  // ガマ。葉は根元で束になり、泥の盛り上がりから出る
  function reeds(c, S, G, dry, R) {
    const winter=G.seed===2&&S.ice;
    const lf = S('leaf'), dead = dry && !S.pale && !S.stone, col = winter?['#464959','#646574','#9e917d','#b6bdb5','#d4e7e7']:dead ? ['#4f3a2a', '#7d6236', '#a88a4a', '#cdb36c', '#e8d698'] : [at(lf, .5), at(lf, 1.6), at(lf, 2.7), at(lf, 3.7), at(lf, 4.7)], so = S('soil');
    REED.forEach(([x, y, h, l, ear], n) => { el(c, x, y + 2, 9, 3.2, alpha(at(so, 1.2), .9)); el(c, x - 1, y + .8, 6.4, 1.9, at(so, 3)); const droop = dead ? .82 : 1;
      for (let i = 0; i < 5; i++) { const d = (i - 2) * 5 + R.pm(2), k = h * R.in(.62, .95) * droop, e = [x + d * 1.9 + l + (dead ? d * 1.2 : 0), y - k + abs(d) * .8 + (dead ? 12 : 0)], p = pathOf(q => { q.moveTo(x + d * .2 - 2, y + 1); q.quadraticCurveTo(x + d * .4 - 1.4, y - k * .6, ...e); q.quadraticCurveTo(x + d * .4 + 2.6, y - k * .5, x + d * .2 + 2, y + 1); q.closePath(); }); stroke(c, p, alpha(col[0], .85), 1.2); fill(c, p, lin(c, x - 3, 0, x + 5, 0, col[4 - (i % 2)], col[2], col[1])); if(winter) line(c,[[e[0],e[1]],[e[0]*.77+x*.23,e[1]+6]],'#e9fcff',1.6);
        if (S.lod) line(c, [[x + d * .2, y - 2], [x + d * .45, y - k * .55], [e[0], e[1] + 5]], alpha(col[4], .55), .5, true); }
      if (!ear) return; const tx = x + l, ty = y - h * (dead ? .96 : 1.06), br = S('bark'); line(c, [[x, y], [x + l * .3, y - h * .5], [tx, ty]], col[0], 2.6, true); line(c, [[x, y], [x + l * .3, y - h * .5], [tx, ty]], col[3], 1.2, true); line(c, [[tx, ty + 2], [tx + l * .1, ty - 9]], col[1], 1.1); const e = pathOf(q => { q.ellipse(tx, ty + 9, 3.6, 10, l * .008, 0, TAU); }); if (S.lw) stroke(c, e, alpha(S.line('wood'), .95), 1.7); fill(c, e, lin(c, tx - 4, 0, tx + 4, 0, at(br, 3.4), at(br, 2.2), at(br, .9))); if (S.lod) line(c, [[tx - 1.5, ty + 3], [tx - 1.5, ty + 14]], alpha(at(br, 4.8), .6), 1); if (S.ice) { V.rime(c, R, [[tx - 3.6, ty + .4], [tx + 3.6, ty + .2]], 3, { step: 3 }); V.drips(c, [[tx + 1, ty + 18, 7, 1.2]]); } void n; });
  }
  // 草の縁。くぼみの外から、水の方へかぶさる
  function fringe(c, S, G, R, dry) { if (S.role === 'none' || S.up) return; const g = (S.pale ? ['#cfcbdc', '#e4e1ec', '#f4f2f8', '#ffffff'] : S('leaf').slice(1, 5)); G.rim.forEach(([x, y], i) => { const n = G.rim[(i + 1) % G.rim.length]; for (let j = 0; j < 2; j++) { const u = R(); if (!S.lod && j) continue; A.tuft(c, lerp(x, n[0], u) + R.pm(3), lerp(y, n[1], u) + 2, (y > -10 ? 9 : 6.5) * R.in(.7, 1.3), g, R, 4); } }); if (!S.pale && S.lod && !S.stone) for (const [x, y, i] of [[-158, 4, 0], [-86, 28, 1], [70, 29, 3], [160, 6, 2], [-60, -54, 3], [98, -49, 0]]) { V.bloom(c, x, y - 5, 2.8, i, S); V.bloom(c, x + 7, y - 2, 2.2, i + 1, S); } void dry; }

  function live(c, G, o = {}) {
    const S = M.skin(o), st = V.words(o.state), t = (o.calm ? 2.4 : o.t || 0) + G.phase; if (S.stone || S.pale || !S.lod) return; if (S.ice) return V.twinkle(c, [[-60, -26, 7], [34, -4, 7.5], [90, -28, 6], [-20, 9, 6], [128, -108, 5]], t, o.calm); if (st.has('dry')) return;
    clip(c, G.p, () => {
      for (let i = 0; i < 10; i++) { const x = sin(i * 2.7) * 112 + sin(t * .5 + i) * 9, y = -38 + i * 5.4; V.glint(c, x, y, 14 + 6 * sin(t * 1.1 + i * 2), 1, alpha('#ffffff', .3 + .28 * sin(t * 1.6 + i * 1.7))); }
      // 水の下を、ゆっくり横切る魚の影
      if (!st.has('boil')) for (let i = 0; i < 2; i++) { const a = t * (.24 - i * .07) + i * 3, x = sin(a) * 78 + i * 12, y = -14 + sin(a * 1.7 + i) * 13, d = cos(a) > 0 ? 1 : -1, w = sin(t * 5 + i) * 2.4; c.save(); c.translate(x, y); c.scale(d, 1); c.fillStyle = alpha('#15406e', .42); c.beginPath(); c.moveTo(12, 0); c.quadraticCurveTo(3, -4.4, -8, -.4); c.lineTo(-15, -3.4 + w * .4); c.lineTo(-13, .4); c.lineTo(-15, 3.6 + w * .4); c.lineTo(-8, .8); c.quadraticCurveTo(3, 4, 12, 0); c.fill(); c.restore(); }
      const T = 3.1, n = floor(t / T), u = t / T - n, x = [-52, 28, 70, -14][n & 3], y = [-22, -30, 4, 8][n & 3]; for (let j = 0; j < 3; j++) V.ring(c, x, y, 44, u * 1.7 - j * .17, .23, .75, '#ffffff', 1.3); for (const [px, py] of [[-104, -2], [103, -9]]) V.ring(c, px, py + 2, 30, (t * .21 + px * .01 + 9) % 1, .3, .4, '#ffffff', 1);
      if (st.has('boil')) for (let i = 0; i < 26; i++) { const k = (t * (.8 + i % 4 * .12) + i * .29) % 1, r = 1 + k * 2.8; el(c, sin(i * 2.39) * 122, cos(i * 1.9) * 24 - 12, r, r * .7, alpha('#ffffff', .3 * (1 - k)), alpha('#ffffff', .95 * (1 - k)), .9); }
    });
    if (st.has('boil') && !o.calm) for (let i = 0; i < 10; i++) V.steam(c, -118 + i * 26, -18 + (i % 3) * 8, 66, (t * .3 + i * .37) % 1, 9, t, i, .85);
  }
  const anchors = () => ({ water: [0, -10], left: [-147, -11], right: [152, -15], reed: [-131, -110] });
  V.add({ id: 'pond', name: '池', size: [330, 74], shape: shapeOf, draw, live, anchors, face: [0, -4, { k: 1.5, gap: 10 }], box: G => G.box, states: { normal: '水がある', dry: '干上がった', 'pale+dry': '言葉を失った', ice: '凍った', boil: '湯がわいた', stone: '石になった', 'vine+bloom': '草の魔法' } }, {
    takes: V.skins([V.own('pale'), ['stone', s => s.stone, ['stone', 'wet']], ['ice', s => s.ice, ['ice', 'wet']], ['normal', s => s.wet, ['wet']]], [['dry', s => !s.wet && !s.ice, []], ['boil', s => s.fire, ['fire']], ['bloom', s => s.flower, ['flower']], ['vine', s => s.vine || s.plant, ['vine']]]),
    hit: 'water', why: 'カエル三びきと人が、ふちに並べる広さ。いまの登録寸法のまま'
  });
})(ObjectArt);
;

/* ==== art/gorge.js ==== */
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
;

/* ==== art/river.js ==== */
/* 谷川。流れ・氷の道・止まった水・干上がった川床・石になった波・湯。橋の絵（gorge.js）と合わせて、谷を1コマ描く。
   滝つぼのきわ（y=417）から手前まで、ひと続きの水面として扱う。静止した面は状態ごとに保存し、流れ・魚・光だけを毎コマ描く。 */
(A => {
  'use strict';
  const V = A.vivid, M = A.matter, Z = V.gorge, { rng, clamp, lerp, mix, alpha, pathOf, fill, stroke, clip, sliver, smooth, TAU } = A, { el, line, shape, at, lin } = M, { sin, cos, PI, max, min, abs, floor, round, hypot, pow } = Math, C = A.frost.COLD;
  const { bank, STONES, POOLS, PLANTS, BASE, Y0, H, tile, D } = Z, BOX = [596, 384, 1224, 906];
  // 滝つぼの水平線から、両岸の足もとを通って手前まで
  const WATER = Z.WATER = new Path2D('M598 417H1222L1168 424L1138 433L1117 441L1104 489L1102 538L1109 605L1091 663L1117 929H706L732 663L714 605L721 538L719 489L706 441L686 432L655 424Z');
  const inWater = (c, f) => { c.save(); c.clip(WATER); f(); c.restore(); }, near = y => clamp((y - 417) / 250, 0, 1.9), R0 = s => rng(s, 4701);
  const xs = y => [y < 441 ? lerp(610, 706, (y - 417) / 24) : bank('L', y), y < 441 ? lerp(1212, 1117, (y - 417) / 24) : bank('R', y)];

  // ===== 静止した面 =====
  // 流れているとき。背景の水に、浅瀬の石・深み・岸の泡を足す
  function flow(c) {
    const R = R0(11), w = M.MAT.stream; inWater(c, () => {
      for (let i = 0; i < 40; i++) { const y = lerp(452, 700, R() ** 1.2), [l, r] = xs(y), k = near(y), s = R() < .5 ? 1 : -1, x = (s > 0 ? l : r) + s * R.in(4, 62) * (.5 + k * .6), z = R.in(4, 13) * (.4 + k); el(c, x + 2, y + z * .3, z * 1.15, z * .42, alpha(at(w, .3), .3)); el(c, x, y, z, z * .4, alpha(['#2c8aa0', '#3a9aa6', '#5aaea6'][i % 3], .5)); el(c, x - z * .2, y - z * .1, z * .5, z * .14, alpha('#c8fbf2', .34)); }
      for (const [x, y, rx, ry, a] of [[905, 560, 120, 40, .26], [890, 640, 150, 52, .3], [930, 500, 100, 22, .16]]) { c.save(); c.translate(x, y); c.scale(1, ry / rx); const g = c.createRadialGradient(0, 0, 0, 0, 0, rx); g.addColorStop(0, alpha('#125a96', a)); g.addColorStop(1, alpha('#125a96', 0)); c.fillStyle = g; c.fillRect(-rx, -rx, rx * 2, rx * 2); c.restore(); }
      shoreFoam(c, R, 1);
    });
  }
  // 岸に寄せた泡。水ぎわにそって、とぎれとぎれの細い白
  function shoreFoam(c, R, a) { for (const side of ['L', 'R']) { const d = side === 'L' ? 1 : -1; for (let y = 446; y < 900;) { const k = near(y), x = bank(side, y), l = R.in(6, 20) * (.5 + k * .7), h = 1 + k * 1.5; c.fillStyle = alpha('#e2ffff', R.in(.4, .8) * a); c.beginPath(); c.moveTo(x - d * 3, y - h); c.quadraticCurveTo(x + d * l * .5, y - h * 1.3, x + d * l, y); c.quadraticCurveTo(x + d * l * .4, y + h * 1.2, x - d * 3, y + h); c.fill(); y += R.in(5, 15) * (.5 + k * .8); } } }
  // 滝が落ちる所の、白いしぶきの雲。水が変わっても、滝だけは落ちつづける
  function mist(c, R, cold) { for (let i = 0; i < 120; i++) { const x = 797 + R.pm(112), y = 424 + R.pm(20); el(c, x, y, R.in(2, 35), R.in(2, 11), R.pick(cold ? ['#e8f8ffa0', '#cfeefaa0', '#ffffffd8'] : ['#e3ffff92', '#dbfff790', '#fffdfdd6'])); } for (let i = 0; i < 9; i++) V.puff(c, 690 + i * 27, 418 - 5 * (i % 2), 26, .6); }
  // 滝の光の帯。縦の筋ごとに下へ消える
  function fallLight(c, y1, a, w0 = 128, w1 = 168) { const n = 44; for (let i = 0; i < n; i++) { const u = i / n, v = (i + 1.3) / n, k = sin(u * PI) ** .5 * (.35 + .65 * abs(sin(i * 1.93) * cos(i * .57))) * a, e = y1 - 50 * abs(sin(i * 2.4)), f = (q, y) => 806 + (q - .5) * lerp(w0, w1, (y - 440) / 200); c.fillStyle = lin(c, 0, 440, 0, e, [0, alpha('#ffffff', k)], [.5, alpha('#f0ffff', k * .7)], [1, alpha('#f0ffff', 0)]); c.beginPath(); c.moveTo(f(u, 440), 440); c.lineTo(f(v, 440), 440); c.lineTo(f(v, e), e); c.lineTo(f(u, e), e); c.fill(); } }

  /* 氷の道。厚い氷の板が、かみ合って一枚の道になっている。岸ぞいには雪が寄る */
  function ice(c) {
    const R = R0(23); inWater(c, () => {
      c.fillStyle = lin(c, 0, 417, 0, 760, [0, '#effdff'], [.12, '#cdf3fc'], [.36, '#93d8f0'], [.66, '#5fb2de'], [1, '#3a83c0']); c.fillRect(590, 410, 640, 520);
      // 深みの青と、奥まで届く光
      for (const [x, y, r, a] of [[850, 575, 170, .36], [1000, 640, 150, .34], [930, 505, 120, .16]]) { c.save(); c.translate(x, y); c.scale(1, .3); const g = c.createRadialGradient(0, 0, 0, 0, 0, r); g.addColorStop(0, alpha('#1e62a8', a)); g.addColorStop(1, alpha('#1e62a8', 0)); c.fillStyle = g; c.fillRect(-r, -r, r * 2, r * 2); c.restore(); }
      fallLight(c, 640, .8);
      // 氷の板。奥は小さく、手前は大きい六角くずれの升目
      const rows = [441, 456, 474, 497, 526, 563, 610, 668, 742, 840], P = rows.map((y, j) => { const w = 34 + j * 19, q = []; for (let i = -9; i <= 9; i++) q.push([910 + (i + (j & 1) * .5) * w + R.pm(w * .2), y + R.pm((rows[j + 1] || 930) - y) * .17]); return q; });
      for (let j = 0; j < rows.length - 1; j++) for (let i = 0; i < 17; i++) { const a = P[j], b = P[j + 1], n = clamp(round(i + 9 - 9 + (a[i][0] - b[0][0]) / (b[1][0] - b[0][0]) - i), -8, 17 - i), k = i + n, B = b[clamp(k, 0, 17)], E = b[clamp(k + 1, 0, 18)], q = [a[i], a[i + 1], E, B], v = R(), f = shape(q); if (a[i + 1][0] < 690 || a[i][0] > 1130) continue; fill(c, f, v < .3 ? alpha('#ffffff', .2 + v * .4) : v > .74 ? alpha('#2f7fbe', (v - .6) * .42) : alpha('#d3f5ff', .1)); c.save(); c.clip(f); const m = [(q[0][0] + q[2][0]) / 2, (q[0][1] + q[2][1]) / 2]; fill(c, shape([q[0], [lerp(q[0][0], q[1][0], .6), q[0][1]], [m[0], m[1]], [q[3][0], lerp(q[0][1], q[3][1], .7)]]), alpha('#ffffff', .12 + v * .12)); c.restore(); }
      // 板の継ぎ目。かみ合った氷の盛り上がり
      const seam = (q, w) => { const z = []; q.forEach((p, i) => { if (i) { const o = q[i - 1]; for (let k = 1; k <= 3; k++) z.push([lerp(o[0], p[0], k / 3) + (k < 3 ? R.pm(w * 2.4) : 0), lerp(o[1], p[1], k / 3) + (k < 3 ? R.pm(w * 1.3) : 0)]); } else z.push(p); }); line(c, z.map(([x, y]) => [x + w * .4, y + w * 1.1]), alpha('#2b74b4', .5), w * 1.7); line(c, z, alpha('#ffffff', .96), w); };
      for (let j = 1; j < rows.length; j++) { const k = near(rows[j]); seam(P[j].filter((_, i) => i % 1 === 0), .8 + k * 1.1); } for (let j = 0; j < rows.length - 1; j++) for (let i = 2; i < 17; i++) { if (R() < .34) continue; const a = P[j][i], b = P[j + 1].reduce((m, p) => hypot(p[0] - a[0], p[1] - a[1]) < hypot(m[0] - a[0], m[1] - a[1]) ? p : m); seam([a, b], .7 + near(rows[j]) * .9); }
      // 閉じこめた泡。縦にならぶ
      for (let i = 0; i < 34; i++) { const y = R.in(500, 660), [l, r] = xs(y), x = R.in(l + 30, r - 30), k = near(y); for (let j = 0; j < 4; j++) { const z = (1.2 + j * .8) * k * R.in(.6, 1.2); el(c, x + R.pm(2), y - j * 5.4 * k, z * 1.5, z * .7, alpha('#ffffff', .5), alpha('#3b86c0', .4), .6); } }
      for (let i = 0; i < 9; i++) { const y = 468 + i * 28 + R.pm(8), k = near(y), [l, r] = xs(y), x = R.in(l, r - 120), w = R.in(60, 150) * k; c.fillStyle = alpha('#ffffff', .3); c.beginPath(); c.moveTo(x, y + 16 * k); c.lineTo(x + w * .5, y - 12 * k); c.lineTo(x + w * .62, y - 12 * k); c.lineTo(x + w * .14, y + 16 * k); c.fill(); } // 斜めの照り
      // 岸の雪
      for (const side of ['L', 'R']) { const d = side === 'L' ? 1 : -1, q = [], z = []; for (let y = 436; y < 924; y += 9 + near(y) * 5) { const k = near(y), x = bank(side, max(441, y)); q.push([x - d * 14, y]); z.push([x + d * R.in(9, 24) * (.6 + k * .9), y]); } const p = pathOf(g => { g.moveTo(...q[0]); smooth(g, [...q, ...z.reverse()], false); }); c.save(); c.translate(d * 3, 4); fill(c, p, alpha('#4a96cc', .5)); c.restore(); fill(c, p, '#f4fdff'); }
    });
    mist(c, R, 1); for (const [x, y, h, w, l] of [[700, 434, 26, 9, -7], [716, 441, 38, 11, -4], [738, 443, 23, 10, 3], [858, 445, 27, 10, 2], [880, 442, 40, 12, 6], [900, 440, 24, 9, 8], [922, 437, 15, 8, 8], [760, 447, 14, 9, 0], [836, 448, 15, 9, 1]]) spike(c, x, y, h, w, l); for (let i = 0; i < 22; i++) { const x = 797 + R.pm(130), y = 446 + R.pm(5); el(c, x, y, R.in(8, 20), R.in(3, 6), alpha('#ffffff', .85)); }
    // 岸ぎわの、せり上がった氷
    for (const [x, y, h, w, l] of [[724, 548, 24, 9, -5], [733, 556, 15, 8, 2], [1096, 560, 26, 9, 5], [1086, 567, 16, 8, -1], [722, 624, 30, 11, -5], [734, 634, 18, 10, 3], [1100, 636, 32, 12, 6], [1087, 645, 18, 10, 0]]) spike(c, x, y, h, w, l);
  }
  // 立ち上がった氷の結晶
  const spike = Z.spike = (c, x, y, h, w, l = 0) => { const T = [x + l, y - h], a = [x - w * .5, y - h * .62 + abs(l) * .1], b = [x + w * .46 + l * .4, y - h * .7], p = shape([[x - w * .56, y], [a[0] + l * .4, a[1]], T, b, [x + w * .56, y + 1], [x, y + w * .24]]); stroke(c, p, alpha(C.line, .72), 1.4); fill(c, p, lin(c, x - w * .5, 0, x + w * .5, 0, '#ffffff', '#c3ecfa', '#69b3de')); fill(c, shape([[a[0] + l * .4, a[1]], T, [x + l * .4 + w * .02, y - h * .5], [x - w * .06, y], [x - w * .56, y]]), alpha('#ffffff', .62)); line(c, [T, [x + l * .4 + w * .02, y - h * .5], [x, y + w * .2]], alpha('#3f8cc4', .6), .9); };

  /* 流れが止まった水。滝と空と、両岸の緑をそのまま映す鏡 */
  function still(c) {
    const R = R0(37); inWater(c, () => {
      c.fillStyle = lin(c, 0, 417, 0, 760, [0, '#c8f3f5'], [.16, '#8fd9e2'], [.42, '#4fb0c8'], [.7, '#2f80aa'], [1, '#22588c']); c.fillRect(590, 410, 640, 520);
      // さかさの崖。面ごとに明るさの違う、縦の岩ひだ
      for (let i = 0; i < 30; i++) { const x = 690 + i * 15.2 + R.pm(4), w = R.in(12, 30), e = 470 + R.in(8, 78) + abs(x - 905) * .16; if (x > 738 && x < 872) continue; c.fillStyle = lin(c, 0, 417, 0, e, [0, alpha(R() < .5 ? '#2f7488' : '#6fb6c0', .26)], [.55, alpha('#2f7488', .13)], [1, alpha('#2f7488', 0)]); c.beginPath(); c.moveTo(x, 417); c.lineTo(x + w, 417); c.lineTo(x + w * .8, e); c.lineTo(x + w * .2, e - 12); c.fill(); }
      fallLight(c, 660, .95);
      for (const [x, y, k] of [[985, 560, 1.7], [842, 640, 2]]) for (const [dx, dy, r] of [[-17, .2, 5], [-8, 1.6, 7.4], [3, 2.2, 9], [14, 1, 6.4], [23, 0, 4]]) el(c, x + dx * k, y + dy * k, r * k * 1.5, r * k * .4, alpha('#e8fcff', .4)); // 雲
      for (let i = 0; i < 16; i++) { const y = R.in(450, 690), [l, r] = xs(y), k = near(y); V.glint(c, R.in(l + 20, r - 20), y, R.in(16, 60) * k, 1.1, alpha('#eaffff', R.in(.25, .6))); }
      for (const side of ['L', 'R']) { const d = side === 'L' ? 1 : -1, q = []; for (let y = 441; y < 924; y += 14) q.push([bank(side, y) + d * 4, y]); line(c, q, alpha('#123c64', .34), 15, true); }
    }); mist(c, R);
    STONES.forEach(([x, y], i) => stepStone(c, R, x, y, i));
  }
  // 渡れる飛び石。上は平らで、苔のふちどり。水には逆さの影
  function stepStone(c, R, x, y, i) { const s = M.MAT.sand, sl = M.MAT.slate, r = 26, q = [], n = 11; for (let k = 0; k < n; k++) { const a = k / n * TAU + i; q.push([x + cos(a) * r * R.in(.92, 1.08), y - 7 + sin(a) * r * .36 * R.in(.92, 1.06)]); } el(c, x + 1, y + 11, r * .92, 7.4, alpha('#143a60', .5)); el(c, x, y + 6, r * 1.14, 9.6, null, alpha('#e9ffff', .75), 1.3); const top = V.closed(q), side = V.closed(q.map(([a, b]) => [a, b + 9])); const wall = pathOf(p => { p.addPath(side); p.addPath(top); p.addPath(shape([[x - r * .98, y - 8], [x + r * .98, y - 8], [x + r * .98, y + 2], [x - r * .98, y + 2]])); }); stroke(c, wall, '#33324f', 2.4); fill(c, wall, lin(c, x - r, 0, x + r, 0, at(sl, 3), at(sl, 2.2), at(sl, 1.2))); c.save(); c.clip(wall); c.fillStyle = alpha('#1c4a72', .5); c.fillRect(x - r, y + 3, r * 2, 9); c.restore(); stroke(c, top, alpha('#33324f', .85), 1.4); fill(c, top, lin(c, x - r, y - 16, x + r, y + 2, at(s, 5), at(sl, 4.4), at(sl, 3.5))); clip(c, top, () => { V.grain(c, R, { x0: x - r, x1: x + r, y0: y - 17, y1: y + 2 }, 22, [alpha('#ffffff', .6), alpha(at(sl, 2), .4)], 1); M.crack(c, R, x + R.pm(8), y - 14, x + R.pm(12), y - 2, 1.1, sl); }); line(c, V.arc(x, y - 6.4, r * .95, r * .34, PI * .12, PI * .88, 8), alpha('#ffffff', .85), 1.1); if (i % 2 === 0) V.moss(c, R, x + (i % 4 ? 15 : -16), y - 3, 8, 4, M.MAT.moss, 6); }

  /* 干上がった川床。岸ぎわは丸石、まんなかはひびわれた泥、深い所にしめりが残る */
  function dry(c) {
    const R = R0(53), mud = ['#4a2c3a', '#7a4c46', '#a87552', '#cf9f6a', '#e9c48c', '#fbe6b8'], sl = M.MAT.slate, s = M.MAT.sand; inWater(c, () => {
      c.fillStyle = lin(c, 0, 417, 0, 760, [0, '#ecd2a2'], [.3, '#d6a873'], [.65, '#b98258'], [1, '#8d5c4c']); c.fillRect(590, 410, 640, 520);
      // 川の通り道のくぼみ
      const bed = pathOf(p => smooth(p, [[770, 430], [800, 470], [786, 520], [812, 566], [770, 620], [790, 700], [800, 940], [1050, 940], [1026, 690], [1052, 630], [1006, 580], [1036, 520], [1000, 470], [1010, 430]], false)); for (const [w, a] of [[90, .06], [70, .07], [50, .08], [30, .09], [14, .1]]) stroke(c, bed, alpha('#6a3c44', a), w); fill(c, bed, alpha('#7a4c46', .3));
      // 泥のひび
      const rows = [436, 444, 453, 463, 475, 489, 505, 523, 544, 568, 596, 628, 665, 708, 758, 818, 890, 976], pt = (j, i, w) => { const q = rng(i * 53 + j * 977 + 5, 4711), h = (rows[j + 1] || 1070) - rows[j]; return [907 + (i + (j & 1) * .5) * w + q.pm(w * .3), rows[j] + q.pm(h * .34)]; }; for (let j = 0; j < 16; j++) { const y0 = rows[j], h = rows[j + 1] - y0, w = h * 2.3; for (let i = -14; i < 14; i++) { const a = pt(j, i, w), b = pt(j, i + 1, w), w2 = (rows[j + 2] - rows[j + 1]) * 2.3, u = (a[0] + b[0]) / 2, n = Math.round((u - 907) / w2 - ((j + 1) & 1) * .5 - .5), e = pt(j + 1, n + 1, w2), f = pt(j + 1, n, w2), m = clamp(1 - abs(u - 905) / 180, 0, 1); if (u < 690 || u > 1130 || R() > .34 + m * .95) continue; const M0 = [(a[0] + b[0] + e[0] + f[0]) / 4, (a[1] + b[1] + e[1] + f[1]) / 4], q = [a, [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2 - h * R.in(.02, .16)], b, e, [(e[0] + f[0]) / 2, (e[1] + f[1]) / 2 + h * R.in(0, .12)], f].map(([x, y]) => [lerp(x, M0[0], .07), lerp(y, M0[1], .1)]), z = V.closed(q.flatMap((v, k) => { const o = q[(k + 1) % 6]; return [[lerp(v[0], o[0], .12), lerp(v[1], o[1], .12)], [lerp(v[0], o[0], .88), lerp(v[1], o[1], .88)]]; })), v = 2.9 - m * .5 + R.pm(.42); c.save(); c.translate(0, h * .12); fill(c, z, alpha(mud[0], .62)); c.restore(); fill(c, z, lin(c, 0, y0, 0, y0 + h, at(mud, v + .75), at(mud, v - .3))); line(c, [q[5], q[0], q[1], q[2]], alpha(at(mud, 5), .62), .6 + h * .014, true); if (S2(R)) M.crack(c, R, q[0][0] + w * .2, y0 + h * .2, q[3][0] - w * .3, y0 + h * .7, .5 + h * .01, mud); } }
      c.save(); c.translate(908, 640); c.scale(1, .5); const g = c.createRadialGradient(0, 0, 10, 0, 0, 170); g.addColorStop(0, '#3a203466'); g.addColorStop(1, '#3a203400'); c.fillStyle = g; c.fillRect(-180, -180, 360, 360); c.restore();
      // 丸石。奥から順に
      const list = []; for (let i = 0; i < 176; i++) { const y = lerp(438, 896, R() ** 1.35), [l, r] = xs(y), u = pow(R(), 1.7), sd = R() < .5; list.push([sd ? lerp(l, 905, u * .82) : lerp(r, 905, u * .82), y, R.in(2.6, 9.6) * (.35 + near(y) * .95), R()]); } list.sort((a, b) => a[1] - b[1]).forEach(([x, y, r, v]) => { if (POOLS.some(([a, b]) => hypot((x - a) / 66, (y - b) / 19) < 1)) return; const m = v < .55 ? sl : s, q = V.closed([[x - r, y + r * .1], [x - r * .6, y - r * .5], [x + r * .2, y - r * .62], [x + r * .92, y - r * .2], [x + r * .8, y + r * .36], [x - r * .4, y + r * .42]]); el(c, x + r * .3, y + r * .4, r * 1.16, r * .34, alpha('#4a2438', .42)); if (r > 3.4) stroke(c, q, alpha('#43304a', .85), 1.3); fill(c, q, lin(c, x - r, y - r * .6, x + r * .6, y + r * .5, at(m, 4.6 - v), at(m, 3.2 - v * .6), at(m, 1.7))); if (r > 4) el(c, x - r * .3, y - r * .3, r * .34, r * .12, alpha('#ffffff', .5), null, 0, -.2); });
      // 取り残された水草と、流木
      const lf = ['#3f5a3a', '#5d7a3c', '#8a9a4c', '#b9b86a']; for (const [x, y, d] of [[746, 520, 1], [1072, 545, -1], [752, 590, 1], [1066, 678, -1]]) for (let i = 0; i < 6; i++) line(c, [[x + i * d * 2, y + i * .6], [x + d * (16 + i * 5), y - 4 + i * 2.6], [x + d * (34 + i * 7), y + 3 + i * 3.4]], lf[i % 4], 2.6, true);
      { c.save(); c.translate(962, 536); c.rotate(-.14); const b = M.MAT.bark; el(c, 2, 9, 48, 6, alpha('#4a2438', .45)); const p = V.closed([[-46, 2], [-30, -6], [4, -5], [18, -16], [23, -14], [16, -4], [45, -3], [48, 2], [20, 7], [-26, 8]]); stroke(c, p, '#3c2434', 2); fill(c, p, lin(c, 0, -10, 0, 9, '#e8c79c', '#b98c6c', '#7a5248')); for (const [a, e] of [[-36, 10], [-20, 34], [2, 42]]) line(c, [[a, 1 + e * .02], [e, 0 + (a & 3)]], alpha('#5d3a3e', .6), 1); c.restore(); void b; }
    }); mist(c, R); POOLS.forEach(([x, y], i) => pool(c, R, x, y, i));
  }
  const S2 = R => R() < .16;
  // 魚が集まった水たまり
  function pool(c, R, x, y, i) { const q = V.arc(x, y, 58, 15, 0, TAU, 14).slice(0, 14).map(([a, b]) => [a + R.pm(5), b + R.pm(2)]), p = V.closed(q); stroke(c, V.closed(V.inset(q, -5, 1)), alpha('#5a3040', .5), 7); stroke(c, p, '#4a3048', 2.2); fill(c, p, lin(c, 0, y - 14, 0, y + 14, '#8fdbe8', '#3d9cc4', '#2a71a4')); clip(c, p, () => { c.save(); c.translate(0, 3); stroke(c, p, alpha('#1b3f6e', .5), 5); c.restore(); V.glint(c, x - 14, y - 6, 26, 1.3, '#ffffffb0'); V.glint(c, x + 22, y + 5, 16, 1, '#ffffff90'); }); line(c, V.arc(x, y, 56, 14.4, PI * .15, PI * .85, 10), alpha('#f6ffff', .85), 1.4, true); void i; }

  /* 波のまま石になった川。背の丸い波が、手前へ重なって並ぶ。波がしらは巻いたまま止まっている */
  function stone(c) {
    const R = R0(71), s = ['#3f3854', '#6a637f', '#958fa6', '#bab6c4', '#dcdae0', '#f8f7f5']; inWater(c, () => {
      c.fillStyle = lin(c, 0, 417, 0, 760, '#d3d1d9', '#a9a5b6', '#7c768e'); c.fillRect(590, 410, 640, 520);
      const rows = [424, 434, 448, 466, 490, 520, 558, 606, 666, 742]; rows.forEach((y, j) => { const k = .32 + near(y) * .82, amp = 11 * k, wave = 92 * k + 26, ph = R(), q = [], tips = []; for (let x = 560; x <= 1250; x += 4) { const u = (x - 560) / wave + ph + .12 * sin(x * .021 + j * 2), f = u - floor(u), n = floor(u), z = .72 + .5 * H(n * 3 + j * 17 + 11), e = f < .68 ? pow(f / .68, 2.2) : pow((1 - f) / .32, .8); q.push([x + (f > .5 && f < .72 ? 5 * k * z : 0), y - amp * 1.9 * z * e + amp * .5]); if (f >= .68 && q.length > 1 && (tips.n !== n)) { tips.n = n; tips.push([x, y - amp * 1.9 * z + amp * .5, z]); } }
        const h = (rows[j + 1] || 860) - y + 22 * k, body = shape([...q, [1250, y + h], [560, y + h]]); c.save(); c.translate(0, -3 * k); stroke(c, body, alpha(s[0], .42), 6 * k); c.restore(); fill(c, body, lin(c, 0, y - amp * 1.5, 0, y + h * .9, [0, at(s, 5)], [.2, at(s, 4.2)], [.6, at(s, 3)], [1, at(s, 1.5)])); line(c, q, at(s, .3), 1.1 + k * .8); line(c, q.map(([a, b]) => [a, b + 1.5 * k + .6]), alpha('#ffffff', .95), .8 + k);
        for (let n = 1; n < 5; n++) { const z = q.filter((_, i) => i % 3 === 0).map(([a, b]) => [a - n * 5 * k, lerp(b, y + h * .46, n * .19) + n * 1.2 * k]), cut0 = R() * 60; let run = []; z.forEach((v, i) => { if (((i * 12 + cut0) % 170) < 128) run.push(v); else { if (run.length > 2) { line(c, run.map(([a, b]) => [a, b + .9 * k]), alpha('#ffffff', .5), .7 * k + .3, true); line(c, run, alpha(s[0], .42 - n * .06), .9 * k + .2, true); } run = []; } }); }
        // 波がしらの巻き。浮き彫りの渦
        if (j > 1) for (const [x, ty, z] of tips) { if (x < 680 || x > 1135) continue; const r = 13 * k * z, X = x - r * .35, Y = ty + r * 1.02, sp = (o, col, w) => { c.strokeStyle = col; c.lineWidth = w; c.beginPath(); for (let a = 0; a <= 7.6; a += .25) { const e = r * (1 - a / 9.4), px = X + cos(a * 1 - 1.9) * e * 1.12, py = Y + sin(a - 1.9) * e * .8 + o; a ? c.lineTo(px, py) : c.moveTo(px, py); } c.stroke(); }; el(c, X, Y, r * 1.05, r * .76, alpha(at(s, 3.4), .9)); sp(1.3 * k, '#ffffff', 2.2 * k + .4); sp(0, at(s, .8), 1.5 * k + .3); } });
      for (let i = 0; i < 6; i++) { const y = R.in(480, 660), [l, r] = xs(y); M.crack(c, R, R.in(l + 20, r - 60), y, R.in(l + 60, r - 20), y + R.in(14, 40), 1.4 + near(y), s); } V.grain(c, R, { x0: 700, x1: 1118, y0: 450, y1: 740 }, 260, [alpha('#ffffff', .4), alpha(s[1], .3)], 1.6);
      for (const side of ['L', 'R']) { const d = side === 'L' ? 1 : -1, q = []; for (let y = 441; y < 924; y += 14) q.push([bank(side, y) + d * 3, y]); line(c, q, alpha(s[0], .42), 10, true); }
    }); mist(c, R);
  }
  // 草の魔法。岸の浅瀬に、睡蓮と若い葦
  function plants(c, o) { const S = M.skin({ role: 'target', lod: 2, state: o.state }), R = R0(83), lf = S('leaf'); PLANTS.forEach(([x, y], i) => { const k = .7 + near(y) * .45, d = x < 900 ? 1 : -1; if (!o.solid) for (const [dx, dy, r, a] of [[20 * d, 4, 21, .5], [44 * d, -5, 14, 2.6], [6 * d, 13, 12, 4.4]]) { const X = x + dx * k, Y = y + dy * k, q = r * k, p = pathOf(z => { z.moveTo(X, Y); z.ellipse(X, Y, q, q * .36, 0, a + .24, a + TAU - .24); z.closePath(); }); el(c, X + 2, Y + 3, q, q * .36, alpha('#123c64', .42)); stroke(c, p, at(lf, .5), 1.7); fill(c, p, lin(c, X - q, Y - q * .3, X + q, Y + q * .3, at(lf, 4.6), at(lf, 3.4), at(lf, 2.3))); for (let j = 0; j < 7; j++) { const u = a + .4 + j * .85; line(c, [[X, Y], [X + cos(u) * q * .9, Y + sin(u) * q * .32]], alpha(at(lf, 5), .5), .7); } } A.tuft(c, x - 6 * d, y + 5, 26 * k, lf.slice(1, 5), R, 8); if (o.bloom) { if (o.solid) for (let j = 0; j < 3; j++) V.bloom(c, x + (j * 11 - 4) * d, y - 8 - j * 7 % 11, 6.4 * k, i + j, S); else { V.lily(c, x + 20 * d * k, y, 13 * k, i % 2); V.lily(c, x + 45 * d * k, y - 6 * k, 8.4 * k, 1 - i % 2); } } }); }

  // ===== 毎コマ =====
  const fishAt = (c, x, y, k, rot, i) => { c.save(); c.translate(x, y); c.scale(i % 2 ? -k : k, k); c.rotate(rot); const cols = [['#ffb04a', '#e8602c', '#fff3c8'], ['#ff9c8a', '#d83e58', '#fff0e8'], ['#ffd45a', '#e58a24', '#fffbe0']][i % 3], p = pathOf(z => { z.moveTo(-21, 0); z.bezierCurveTo(-15, -11, 3, -11, 12, -3); z.lineTo(24, -10); z.quadraticCurveTo(20, 0, 25, 9); z.lineTo(12, 3); z.bezierCurveTo(2, 11, -14, 11, -21, 0); z.closePath(); }), fin = pathOf(z => { z.moveTo(-6, -8); z.quadraticCurveTo(2, -17, 9, -13); z.lineTo(7, -5); z.closePath(); }); stroke(c, fin, '#5a2440', 2); fill(c, fin, cols[1]); stroke(c, p, '#5a2440', 2.2); fill(c, p, lin(c, 0, -10, 0, 9, cols[0], cols[1])); c.save(); c.clip(p); el(c, -4, 7, 17, 5, cols[2]); line(c, [[-5, -11], [-2, 11]], '#fff8dc', 3.4); line(c, [[5, -9], [7, 8]], '#fff8dc', 2.8); V.glint(c, -7, -6, 8, 1, '#ffffffc0'); c.restore(); el(c, -13, -1.6, 2.9, 3, '#ffffff'); el(c, -13.6, -1.4, 1.7, 2, '#40203c'); c.restore(); };
  function currents(c, t, calm, boil) {
    inWater(c, () => {
      // 流れの筋。奥から手前へ、だんだん長く速く
      for (let i = 0; i < 58; i++) { const a = (H(i) + (calm ? 0 : t * (.16 + H(i + 67) * .13))) % 1, e = a * a * .6 + a * .4, y = 430 + e * 300, k = near(y), [l, r] = xs(y), u = .06 + H(i + 81) * .88, x = lerp(l, r, u) + sin(t * .8 + i) * 4 * k, w = (10 + H(i + 5) * 26) * (.35 + k * .95), q = sin(a * PI) * (.35 + .55 * H(i + 31)); V.glint(c, x, y, w, .7 + k * 1.15, alpha(i % 5 ? '#f2ffff' : '#117aac', i % 5 ? q : q * .6)); }
      // 岸をなでる白波
      if (!calm) for (const side of ['L', 'R']) for (let i = 0; i < 9; i++) { const a = (H(i * 7 + (side === 'L' ? 3 : 57)) + t * .15) % 1, y = 445 + a * a * 270, k = near(y), d = side === 'L' ? 1 : -1, x = bank(side, y) + d * (4 + 12 * k * abs(sin(i * 3 + t))), z = sin(a * PI); el(c, x, y, 9 * k + 3, 2.6 * k + 1, alpha('#ffffff', .7 * z)); }
      for (let i = 0; i < 9; i++) { const y = 470 + H(i + 90) * 190, [l, r] = xs(y), x = lerp(l + 30, r - 30, H(i + 40)), k = calm ? .4 : pow(max(0, sin(t * 2.1 + i * 1.7)), 8); if (k > .05) { c.fillStyle = alpha('#ffffff', k); c.fill(A.soft.starPath(x, y, 6 * k * (.6 + near(y) * .6), 4, .16)); } }
      if (boil) for (let i = 0; i < 46; i++) { const k = ((calm ? .4 : t * (.7 + i % 4 * .14)) + i * .29) % 1, y = 450 + H(i + 12) * 220, [l, r] = xs(y), x = lerp(l + 10, r - 10, H(i + 24)), z = (1.6 + k * 4.4) * (.5 + near(y) * .7); el(c, x, y, z, z * .72, alpha('#ffffff', .32 * (1 - k)), alpha('#ffffff', .95 * (1 - k)), 1.1); }
    });
  }
  /* 橋のかけらの足もと。流れは奥から来るので、奥の肩に白波が立ち、左右へ分かれて手前へ尾を引く */
  function wake(c, sl, st, t, calm) {
    const k = (sl._k || 1) * 1, x = sl.x + (sl._dx || 0), y = sl.y, h = sl._h || 0, w = 62 * k; if (h > 14) { if (st !== 'dry' && st !== 'stone' && st !== 'ice' && !calm) for (let i = 0; i < 2; i++) V.ring(c, x, y + 2, w * 1.1, (t * .5 + i * .5) % 1, .2, .7, '#ffffff', 1.6); return; }
    // 水の下に沈んだ部分
    if (st === 'flow' || st === 'still' || st === 'boil') { const p = V.closed([[x - w * .9, y - 2 * k], [x - w * .62, y + 11 * k], [x - w * .1, y + 21 * k], [x + w * .5, y + 16 * k], [x + w * .94, y + 1 * k], [x + w * .2, y - 8 * k]]); fill(c, p, lin(c, 0, y, 0, y + 22 * k, alpha('#5a5a6a', .62), alpha('#2a6e9a', .12))); el(c, x + 3 * k, y + 4 * k, w * 1.02, 9.6 * k, alpha('#0f4c7c', .3)); }
    if (st === 'still') { c.strokeStyle = alpha('#ecffff', .8); c.lineWidth = 1.5; c.beginPath(); c.ellipse(x, y + 4 * k, w * 1.05, 9.4 * k, 0, 0, TAU); c.stroke(); return; } if (st !== 'flow' && st !== 'boil') { if (st === 'dry' || st === 'stone') el(c, x + 6 * k, y + 5 * k, w * 1.08, 9 * k, alpha('#3a2138', .34)); return; }
    // 水ぎわを取りまく白波。流れの当たる肩で高く、手前では薄い
    const W2 = u => { const a = lerp(-PI * .16, PI * 1.16, u); return [x + cos(a) * w * 1.04, y + 1 * k + sin(a) * 12.4 * k - (abs(cos(a)) ** 3) * 5 * k]; };
    { const top = [], low = []; for (let i = 0; i <= 30; i++) { const u = i / 30, [X, Y] = W2(u), e = abs(u - .5) * 2, b = (1.5 + e * e * 5.4) * k * (1 + (calm ? 0 : .3 * sin(t * 5 + i * 1.7))); top.push([X, Y - b * .7]); low.push([X + (u < .5 ? 1 : -1) * e * 7 * k, Y + b + (i % 2) * 1.8 * k]); } const f = pathOf(p => { p.moveTo(...top[0]); smooth(p, top, true); p.lineTo(...low[30]); smooth(p, low.slice().reverse(), true); p.closePath(); }); c.save(); c.translate(0, 2.4 * k); fill(c, f, alpha('#2f9cc0', .5)); c.restore(); fill(c, f, '#f6ffff'); }
    for (const d of [-1, 1]) for (let i = 0; i < 5; i++) { const u = i / 4, a = t * 4.4 + i * 1.7 + d, r = lerp(7, 3.2, u) * k * (1 + (calm ? 0 : .18 * sin(a))); el(c, x + d * w * (1.0 + u * .16), y + lerp(-8, 5, u) * k, r * 1.35, r * .7, '#ffffff'); }
    // 手前へ広がる八の字の波。横長の筋を、間をあけて並べる
    for (const d of [-1, 1]) for (let i = 0; i < 6; i++) { const u = ((i / 6) + (calm ? 0 : t * .13)) % 1, z = sin(min(1, u * 5) * PI / 2) * (1 - u) ** .8, v = H(i + (d > 0 ? 71 : 95)), X = x + d * w * (1.02 + u * (.6 + v * .5)), Y = y + (7 + u * 62) * k; c.save(); c.translate(X, Y); c.rotate(d * (.12 + v * .12)); V.glint(c, 0, 0, (16 + u * 26 + v * 8) * k, (2.4 - u) * k, alpha('#ffffff', .9 * z)); V.glint(c, -d * (22 + v * 14) * k, (5 + v * 4) * k, (9 + u * 12) * k, 1.1 * k, alpha('#e2ffff', .65 * z)); c.restore(); }
    if (!calm) for (let i = 0; i < 12; i++) { const a = (t * .9 + H(i + 3)) % 1, d = i % 2 ? 1 : -1, X = x + d * w * (.98 + a * .3 + H(i) * .1), Y = y + (-14 + a * 26) * k - sin(a * PI) * (8 + H(i + 9) * 12) * k; V.drop(c, X, Y, 1.7 * k * (1 - a * .5), 1 - a); }
    if (!calm) for (let i = 0; i < 7; i++) { const a = (t * .5 + H(i + 50)) % 1; el(c, x + (H(i + 60) - .5) * w * 1.7, y + (16 + a * 58) * k, (3 + a * 5) * k, (1.2 + a * 1.4) * k, null, alpha('#ffffff', .7 * (1 - a)), 1.2); }
  }
  // 橋頭が川に落とす陰。岸の足もとから、アーチの丸みにそって川の中へ消える
  function mirror(c, st, form) { const col = st === 'dry' ? '#4a2438' : st === 'stone' ? '#3f3854' : st === 'ice' ? '#2a6aa8' : '#0c3f6c', a = st === 'dry' || st === 'stone' ? .4 : st === 'ice' ? .2 : .42; inWater(c, () => { for (const side of ['L', 'R']) { const d = side === 'L' ? 1 : -1, x = side === 'L' ? 712 : 1106, w = form === 'broken' ? 92 : 120; for (const [k, e] of [[1, .4], [.66, .6]]) { c.fillStyle = lin(c, x, 0, x + d * w * k, 0, [0, alpha(col, a * e)], [.45, alpha(col, a * e * .6)], [1, alpha(col, 0)]); c.beginPath(); c.moveTo(x - d * 30, 500); c.quadraticCurveTo(x + d * 14, 530, x + d * w * k * .5, 566); c.quadraticCurveTo(x + d * w * k, 604, x + d * w * k * .9, 664); c.lineTo(x + d * w * k * .6, 905); c.lineTo(x - d * 30, 905); c.fill(); } } if (form !== 'broken') for (const [y, h, e] of [[588, 15, .3], [584, 9, .24]]) { c.save(); c.translate(907, y); c.scale(1, h / 210); const g = c.createRadialGradient(0, 0, 90, 0, 0, 210); g.addColorStop(0, alpha(col, e * a * 1.7)); g.addColorStop(1, alpha(col, 0)); c.fillStyle = g; c.fillRect(-215, -215, 430, 430); c.restore(); } }); }

  /* 変わる瞬間のつなぎ。状態の名前が変わったら、変わりはじめた時刻を覚えて 0〜1 を返す */
  const memo = {}; Z.reset = () => { for (const k in memo) delete memo[k]; };
  const turn = (id, key, t, len) => { const m = memo[id]; if (!m || t < m.at || t - m.at > .6) { memo[id] = { key, was: key, t0: -9, at: t }; return { u: 1, was: key }; } m.at = t; // 場面を離れて戻ったときは、変化を見せずに今の姿から始める
    if (m.key !== key) { m.was = m.key; m.key = key; m.t0 = t; } const u = t < m.t0 ? 1 : clamp((t - m.t0) / len, 0, 1); return { u, was: m.was }; };
  Z.turn = turn;
  const FACE = { flow, boil: flow, ice, still, dry, stone };
  const riverState = s => s.ice ? 'ice' : !s.wet ? 'dry' : s.stone ? 'stone' : !s.move ? 'still' : s.fire ? 'boil' : 'flow'; Z.riverState = riverState;
  // 広がる前線。滝つぼから手前へ、ぎざぎざの縁で
  const front = (u, k) => pathOf(p => { const Y = 405 + u * 540; p.moveTo(560, 380); p.lineTo(560, Y); let x = 590, i = 0; while (x < 1240) { const d = (1 - ((x - 907) / 330) ** 2) * 46 * u; p.lineTo(x, Y + d + (H(i + 200) - .5) * k * 2.3 + sin(i * .7) * k * .8 - k * .4); x += 7 + H(i + 61) * 22; i++; } p.lineTo(1260, 380); p.closePath(); });

  function water(c, r, t, o) {
    const s = r.s, st = riverState(s), T = turn('river', st, t, .95), calm = o.calm, live = q => q === 'flow' || q === 'boil', face = q => { if (!FACE[q]) return; tile(c, 'river/' + (q === 'boil' ? 'flow' : q), ...BOX, FACE[q]); if (live(q)) currents(c, t, calm, q === 'boil'); if (o.form) mirror(c, q, o.form); if (q === 'dry') fishes(c, t, calm); if (q === 'ice') inWater(c, () => V.twinkle(c, [[800, 486, 9], [985, 520, 11], [870, 590, 12], [1046, 618, 11], [760, 560, 9], [930, 470, 7]], t, calm)); if (q === 'still' && !calm) STONES.forEach(([x, y], i) => i % 3 === 0 && V.ring(c, x, y + 6, 40, (t * .17 + i * .21) % 1, .3, .4, '#ffffff', 1.1)); };
    if (T.u < 1 && T.was !== st && !calm) { const e = 1 - (1 - T.u) ** 1.8; face(T.was); const p = front(e, 13); c.save(); c.clip(p); face(st); c.restore(); inWater(c, () => { const cold = st === 'ice', col = cold ? '#ffffff' : st === 'dry' ? '#fff0c8' : st === 'stone' ? '#e8e6ee' : '#e6ffff'; c.save(); c.globalAlpha = 1 - T.u * .7; stroke(c, p, alpha(cold ? '#bfeafb' : col, .3), 22); stroke(c, p, alpha(cold ? '#dcf6ff' : col, .5), 9); stroke(c, p, col, cold ? 1.8 : 3); c.restore(); if (cold) for (let i = 0; i < 30; i++) { const x = 696 + H(i + 77) * 424, d = (1 - ((x - 907) / 330) ** 2) * 46 * e, z = near(405 + e * 540), v = H(i) ** 2; if (i % 3 === 0) { V.puff(c, x, 405 + e * 540 + d, (18 + v * 20) * z, .7 * (1 - T.u)); continue; } spike(c, x, 402 + e * 540 + d + H(i + 5) * 9, (9 + v * 34) * (.5 + z * .5) * (1 - T.u * .6), 5 + v * 5, (H(i + 9) - .5) * 18); } else for (let i = 0; i < 24; i++) { const x = 700 + H(i + 130) * 414, d = (1 - ((x - 907) / 330) ** 2) * 46 * e; V.puff(c, x, 405 + e * 540 + d, 13 + H(i) * 15, .8 * (1 - T.u)); } }); }
    else face(st);
    if (o.slab && !o.slab.s.hid && !o.slab.gone) inWater(c, () => wake(c, o.slab, st, t, calm));
    if (s.vine || s.plant) { const key = 'plants/' + (s.flower ? 'bloom' : 'leaf') + (st === 'ice' || st === 'dry' || st === 'stone' ? '/' + st : ''); inWater(c, () => tile(c, key, 690, 500, 1130, 720, g => plants(g, { bloom: s.flower, solid: st === 'dry' || st === 'stone', state: st === 'ice' ? 'ice' : 'normal' }))); }
    if (st === 'boil' && !calm) for (let i = 0; i < 11; i++) { const y = 470 + H(i + 5) * 170, [l, q] = xs(y); V.steam(c, lerp(l + 30, q - 30, H(i + 33)), y, 96, (t * .24 + i * .31) % 1, 15 * (.6 + near(y) * .5), t, i, .95); }
  }
  function fishes(c, t, calm) { POOLS.forEach(([x, y], i) => { const T = 2.3 + i * .5, u = calm ? .2 : ((t + i * .83) / T) % 1, up = u < .42 ? sin(u / .42 * PI) : 0, rot = (u - .21) * 5 * (up > 0 ? 1 : 0); for (let j = 0; j < 2; j++) { const a = t * .8 + i + j * PI; if (j) { el(c, x + cos(a) * 28, y + sin(a) * 5, 13, 3.6, alpha('#b54a34', .7)); } } if (up > 0) { el(c, x, y + 2, 18 - up * 6, 4, alpha('#174a72', .4)); fishAt(c, x + (u - .21) * 40 * (i % 2 ? -1 : 1), y - 5 - up * 34, .84, rot * .5, i); for (let j = 0; j < 7; j++) { const a = (j - 3) * .5, k = u / .42; V.drop(c, x + a * 34 * k, y - sin(k * PI) * (15 + (j % 3) * 7), 2.2 * (1 - k * .5), 1 - k * .6); } } else { const k = (u - .42) / .58; V.ring(c, x, y, 46, k, .26, .9, '#ffffff', 1.6); V.ring(c, x, y, 46, k - .2, .26, .7, '#ffffff', 1.3); c.save(); c.beginPath(); c.rect(x - 60, y - 40, 120, 41.6 + sin(t * 3 + i) * .8); c.clip(); fishAt(c, x + 9 * sin(t * .9 + i * 2), y + 1.6 + (1 - min(1, k * 3)) * 9 + sin(t * 3 + i) * .8, .8, sin(t * 7 + i) * .05, i); c.restore(); } }); }

  // ===== 谷を1コマ =====
  const words = (b, extra = '') => [b.s.ice && 'ice', b.s.stone && b.s.fire && 'hot', b.s.flower && 'bloom', extra].filter(Boolean).join('+') || 'normal';
  Z.form = b => b.s.vine || b.s.plant ? 'vines' : b.size > b.size0 ? 'span' : 'broken';
  Z.live = (c, { river: r, bridge: b, slab }, t, { calm = false, falls } = {}) => {
    c.save(); c.lineJoin = c.lineCap = 'round'; if (calm) t = 1.4; if (falls) falls(c); if (r) water(c, r, t, { calm, slab, form: b && !b.s.hid ? Z.form(b) : null });
    if (!b) return void c.restore(); if (b.s.hid) { turn('hid', 1, t, .4); turn('form', 'broken', t, 1); Z.shadows(c, calm ? 0 : t); return void c.restore(); }
    const form = Z.form(b), st = words(b), T = turn('form', form, t, 1.05), I = turn('bridge', st, t, .8), grow = min(2, b.size - b.size0);
    for (const side of ['L', 'R']) { const [x, d] = BASE[side], X = d > 0 ? [x - 120, x + 150] : [x - 150, x + 120], put = q => tile(c, `head/${side}/${q}`, X[0], Y0 - 122, X[1], Y0 + 180, g => Z.head(g, side, { state: q })); if (I.u < 1 && I.was !== st && !calm) { put(I.was); c.save(); c.beginPath(); const e = I.u * 290; d > 0 ? c.rect(x + 150 - e, 200, e + 40, 500) : c.rect(x - 190, 200, e + 40, 500); c.clip(); put(st); c.restore(); } else put(st); }
    if (form !== 'broken') { const key = `${form}/${form === 'span' ? grow : 0}/${st}`, u = T.u < 1 && !calm ? T.u : 1, e = 1 - (1 - u) ** 2.2, hop = u < 1 ? sin(min(1, u * 1.2) * PI) * -9 : 0, paint = () => tile(c, key, 650, Y0 - 122, 1164, Y0 + 170, g => form === 'vines' ? Z.vines(g, { state: st }) : Z.span(g, { state: st, grow }));
      if (u < 1) { const w = e * 175; c.save(); c.beginPath(); c.rect(640, 280, 92 + w, 420); c.rect(1174 - 92 - w, 280, 92 + w, 420); c.clip(); c.translate(0, hop); paint(); c.restore(); for (const [x, d] of [[732 + w, 1], [1082 - w, -1]]) for (let i = 0; i < 9; i++) { const a = (t * 2.2 + i * .13) % 1; if (form === 'vines') V.leaf(c, M.skin({ lod: 2, role: 'target' }), x + d * (a * 26 - 6), 470 + (i * 7) % 46 - sin(a * PI) * 24, 7 * (1 - a * .5), a * 5 + i, 0); else { const z = 6 * (1 - a * .6), X = x + d * (a * 20 - 4), Y = 452 + (i * 9) % 40 + a * a * 40 - sin(a * PI) * 18; fill(c, shape([[X - z, Y], [X, Y - z], [X + z, Y - z * .3], [X + z * .4, Y + z]]), M.MAT.sand[3 - i % 2]); } } } else paint(); }
    if (b.s.ice) V.twinkle(c, [[706, 420, 8], [1124, 404, 8], [762, 470, 7], [1052, 478, 7]], t, calm);
    c.restore();
  };

  // ===== ふれる所 ===== 絵と同じ形で答える
  let probe; const arcPath = pathOf(p => { const top = [], low = []; for (const [x0, d] of [[669, 1], [1145, -1]]) { const a = [], b = []; for (let i = 0; i <= 10; i++) { const u = lerp(74, 238, i / 10), f = D(u, 0), g = D(u, 1); a.push([x0 + d * f[0], Y0 + f[1]]); b.push([x0 + d * g[0], Y0 + g[1] + 32 + (i < 3 ? (3 - i) * 8 : 0)]); } if (d > 0) { top.push(...a); low.push(...b); } else { top.push(...a.reverse()); low.push(...b.reverse()); } } p.moveTo(...top[0]); top.forEach(q => p.lineTo(...q)); low.reverse().forEach(q => p.lineTo(...q)); p.closePath(); });
  Z.target = (x, y, { bridge: b, river: r }) => {
    if (!probe) probe = document.createElement('canvas').getContext('2d');
    if (b && !b.s.hid) { for (const side of ['L', 'R']) { const [X, d] = BASE[side]; if (probe.isPointInPath(Z.SHAPE[side], (x - X) * d, y - Y0)) return 'bridge'; } const f = Z.form(b); if (f === 'vines') { probe.lineWidth = 11; if (probe.isPointInPath(Z.SPAN_V, x, y) || probe.isPointInStroke(Z.RAIL_V, x, y)) return 'bridge'; } if (f === 'span' && probe.isPointInPath(arcPath, x, y)) return 'bridge'; }
    return r && probe.isPointInPath(WATER, x, y) ? 'river' : null;
  };
})(ObjectArt);
;

/* ==== art/windmill.js ==== */
/* 風車（風車の丘）。割石の土台、塗り壁の塔、こけら葺きの丸い屋根、木の回廊。羽根は木の格子に帆布を張ったもの。
   塔は保存し、羽根だけを毎コマ回す。V.spin が回り出しと止まり方（どの向きで止めても、決まった向きへ静かに落ち着く）を受け持つ。
   V.icon(c,'windmill',o) … 本編 js/props.js の A.windmill と同じ引数で、地図の小図にも使える */
(A => {
  'use strict';
  const V = A.vivid, M = A.matter, { rng, clamp, lerp, mix, alpha, pathOf, fill, stroke, clip, sliver, smooth, TAU } = A, { el, line, shape, at, lin } = M, { sin, cos, PI, max, min, abs, ceil, round, hypot, exp } = Math, C = A.frost.COLD;
  const HUB = [0, -206], REST = .35, SPEED = 1.1, LEN = 134, Q4 = PI / 2, wall = y => lerp(53, 37, clamp((-30 - y) / 174, 0, 1));
  const WALL = [[-53, -30], [-37, -204], [37, -204], [53, -30]], CAP = [[-47, -202], [-46, -214], [-38, -236], [-22, -254], [0, -262], [22, -254], [38, -236], [46, -214], [47, -202]];
  const shapeOf = A.memo(seed => ({ seed, phase: 1.7, box: { x0: -146, x1: 146, y0: -350, y1: 22 } }));

  function draw(c, G, o = {}) {
    const S = M.skin(o), st = V.words(o.state), { lod, lw } = S, R = rng(G.seed, 5101), p = S('plaster'), s = S('stone'), w = S('oak'), t = S('tile'), g = S('brass'), ink = S.line('wood'), si = S.line('stone'), probe = o.cache === false && o.shadow === false;
    if (S.role !== 'none' && !S.up) { M.contact(c, S, 154, 3, 6, 11); c.save(); c.translate(38, 5); c.scale(1, .2); const h = c.createRadialGradient(0, 0, 10, 0, 0, 84); h.addColorStop(0, '#241c3458'); h.addColorStop(1, '#241c3400'); c.fillStyle = h; c.fillRect(-90, -90, 180, 180); c.restore(); }
    // ---- 塔 ----
    const W = shape(WALL); if (lw) stroke(c, W, ink, lw * 1.15); fill(c, W, lin(c, -50, 0, 50, 0, [0, at(p, 4.2)], [.22, at(p, 5)], [.5, at(p, 4.1)], [.78, at(p, 2.8)], [1, at(p, 1.7)]));
    clip(c, W, () => {
      if (lod) { V.grain(c, R, { x0: -52, x1: 52, y0: -204, y1: -30 }, 210, [alpha(at(p, 5), .55), alpha(at(p, 1.6), .22), alpha(at(p, 3), .3)], 1.7); for (const [x, y, r] of [[-30, -60, 17], [24, -128, 15], [-24, -178, 11], [34, -52, 12]]) patchOf(c, S, R, x, y, r, p); }
      c.fillStyle = lin(c, 0, -204, 0, -178, alpha(at(p, .3), .55), alpha(at(p, .3), 0)); c.fillRect(-60, -204, 120, 30); c.fillStyle = lin(c, 0, -84, 0, -58, alpha(at(p, .3), .5), alpha(at(p, .3), 0)); c.fillRect(-60, -86, 120, 30); // 屋根と回廊の影
      if (lod) for (const y of [-160]) { const a = wall(y); fill(c, pathOf(k => { k.moveTo(-a - 2, y); k.quadraticCurveTo(0, y + 9, a + 2, y); k.lineTo(a + 2, y + 6); k.quadraticCurveTo(0, y + 15, -a - 2, y + 6); k.closePath(); }), lin(c, -a, 0, a, 0, at(w, 3.4), at(w, 2.6), at(w, 1.4))); line(c, V.arc(0, y - .4, a + 1, 4.6, PI * .97, PI * .03, 10), alpha(at(w, 5), .7), .9); }
    });
    windowAt(c, S, R, 0, -128, w, g, ink, st); 
    // ---- 土台 ----
    const base = shape([[-61, 0], [-55, -36], [55, -36], [61, 0], [40, 6], [0, 8], [-40, 6]]); if (lw) stroke(c, base, si, lw * 1.1); fill(c, base, at(s, 1.3)); clip(c, base, () => { for (let r = 0; r < 4; r++) { let x = -64 + (r % 2 ? -7 : 0); while (x < 62) { const a = R.in(13, 22), y = -36 + r * 11 + 1, k = 3.9 - max(0, x + 20) * .022 - r * .16 + R.pm(.35), sag = q => (1 - (q / 62) ** 2) * (2 + r * 1.6); V.block(c, [[x, y + sag(x)], [x + a, y + sag(x + a)], [x + a, y + 11 + sag(x + a)], [x, y + 11 + sag(x)]], s, k, R, { ink: alpha(si, .75), lw: 1 }); x += a; } } });
    line(c, V.arc(0, -36.5, 55, 4, PI * .98, PI * .02, 14), at(s, 4.9), 1.6);
    door(c, S, R, w, s, g, ink, si);
    gallery(c, S, R, w, ink);
    // ---- 屋根 ----
    const cap = V.open([...CAP]), capP = pathOf(k => { k.moveTo(-50, -199); k.lineTo(-47, -206); smooth(k, CAP, true); k.lineTo(50, -199); k.quadraticCurveTo(0, -188, -50, -199); k.closePath(); }); void cap; if (lw) stroke(c, capP, ink, lw * 1.15); fill(c, capP, lin(c, -46, 0, 46, 0, at(t, 4), at(t, 3), at(t, 1.2)));
    clip(c, capP, () => { if (!lod) return; for (let r = 7; r >= 0; r--) { const y = -200 - r * 8.4, a = r < 1 ? 50 : capAt(y), n = max(4, round(a / 4.8)); for (let i = 0; i < n; i++) { const u0 = -PI / 2 + PI * i / n, u1 = -PI / 2 + PI * (i + 1) / n, x0 = sin(u0 + (r % 2) * .1) * a, x1 = sin(u1 + (r % 2) * .1) * a, f = q => 6 * (1 - (q / a) ** 2), k = 3.7 - ((x0 + x1) / 2 + 22) * .036 + R.pm(.35), q = shape([[x0, y + f(x0) - 9], [x1, y + f(x1) - 9], [x1, y + f(x1)], [(x0 + x1) / 2, y + f((x0 + x1) / 2) + 2.6], [x0, y + f(x0)]]); fill(c, q, lin(c, 0, y - 8, 0, y + 7, at(t, k - .6), at(t, k + .3))); line(c, [[x0, y + f(x0)], [(x0 + x1) / 2, y + f((x0 + x1) / 2) + 2.6], [x1, y + f(x1)]], alpha(at(t, .3), .85), 1.1); line(c, [[x0, y + f(x0) - 8], [x0, y + f(x0)]], alpha(at(t, .3), .5), .7); } } });
    const eave = pathOf(k => { k.moveTo(-52, -201); k.quadraticCurveTo(0, -189, 52, -201); k.lineTo(51, -194); k.quadraticCurveTo(0, -182, -51, -194); k.closePath(); }); if (lw) stroke(c, eave, ink, lw); fill(c, eave, lin(c, -50, 0, 50, 0, at(w, 4.3), at(w, 3.2), at(w, 1.7))); if (lod) line(c, V.arc(0, -200, 50, 5.8, PI * .97, PI * .03, 12), alpha(at(w, 5), .85), 1);
    { const f = M.lathe([[-262, 7], [-268, 3], [-272, 5.4], [-278, 2.4]].reverse(), 0, .2); if (lw) stroke(c, f, S.line('metal'), lw); fill(c, f, M.barrelLight(c, -6, 6, g, 'metal')); line(c, [[0, -278], [0, -297]], S.line('metal'), 3); line(c, [[0, -278], [0, -297]], at(g, 3.6), 1.4); }
    if (lod) { fill(c, pathOf(k => k.ellipse(-20, -240, 10, 3.4, -.62, 0, TAU)), alpha(at(t, 5), .4)); if (!S.stone && !S.pale && !S.ice) V.moss(c, R, 30, -201, 9, 4, S('moss'), 8); }
    // 軸を受ける箱
    { const q = shape([[-13, -221], [13, -221], [15, -192], [-15, -192]]); if (lw) stroke(c, q, ink, lw); fill(c, q, lin(c, -14, 0, 14, 0, at(w, 3.6), at(w, 2.4), at(w, 1.4))); if (lod) for (const y of [-214, -206, -199]) line(c, [[-13.6, y], [13.6, y]], alpha(at(w, .5), .7), .9); el(c, 3, -204, 13, 14, alpha(at(w, .2), .5)); }
    // ---- 足もと ----
    if (S.role !== 'none') { sack(c, S, R, -70, 7, 1, ink); sack(c, S, R, -50, 11, .8, ink); stoneWheel(c, S, 67, 6, s, si); if (lod && !S.stone && !S.pale) { const lf = S('leaf').slice(1, 5); [[-88, 8, 11], [-34, 11, 8], [48, 10, 10], [86, 9, 12], [92, 7, 8]].forEach(q => A.tuft(c, ...q, lf, R, 6)); if (!S.burnt && !S.ice) [[-92, 4, 0], [52, 4, 1], [89, 0, 3], [82, 5, 2]].forEach(([x, y, i]) => V.bloom(c, x, y, 3.2, i, S)); } }
    if (st.has('vine') || st.has('bloom')) { const b = st.has('bloom'); V.ivy(c, S, [[-58, -4], [-50, -40], [-46, -70], [-52, -92]], R, { r: 6.4, bloom: b, hang: 14 }); V.ivy(c, S, [[-44, -112], [-36, -140], [-20, -160], [-28, -190]], R, { r: 5.8, bloom: b, hang: 12 }); V.ivy(c, S, [[58, -4], [50, -34], [52, -62], [40, -78]], R, { r: 6, bloom: b, hang: 14 }); V.ivy(c, S, V.arc(0, -100, 64, 8, PI * .97, PI * .03, 10), R, { r: 5.6, bloom: b, hang: 18 }); }
    if (S.hurt) { M.crack(c, R, -20, -196, -8, -150, 3.4, p); M.crack(c, R, 34, -80, 14, -42, 3, p); }
    if (S.ice) frost(c, S, R);
    // 選ぶ形。回っている羽根は、通り道の円をまるごと当たりにする
    if (probe) { if (st.has('run')) { el(c, ...HUB, LEN + 2, LEN + 2, '#ffffff'); } else blades(c, S, o, REST); }
  }
  const capAt = y => { for (let i = 1; i < 5; i++) if (y >= CAP[i][1]) return -lerp(CAP[i - 1][0], CAP[i][0], clamp((CAP[i - 1][1] - y) / (CAP[i - 1][1] - CAP[i][1]), 0, 1)); return 8; };
  // 塗りがはがれて、下のれんがが見えている所
  function patchOf(c, S, R, x, y, r, p) { const b = S('clay'), n = 9, q = Array.from({ length: n }, (_, i) => { const a = i / n * TAU, k = r * R.in(.68, 1.08); return [x + cos(a) * k, y + sin(a) * k * .74]; }), f = shape(q); c.save(); c.translate(-.9, -1); fill(c, f, alpha(at(p, .6), .7)); c.restore(); fill(c, f, at(b, 2)); clip(c, f, () => { for (let j = -3; j < 4; j++) for (let i = -3; i < 4; i++) { const X = x + i * 9 + (j & 1) * 4.5, Y = y + j * 5.6; V.block(c, [[X, Y], [X + 8.4, Y], [X + 8.4, Y + 5], [X, Y + 5]], b, 3.2 + R.pm(.5), R, { k: .5, n: 2, hi: .6, lo: .6 }); } }); c.save(); c.translate(.8, .9); stroke(c, f, alpha(at(p, 5), .9), .9); c.restore(); stroke(c, f, alpha(at(p, .5), .7), .9); }
  function windowAt(c, S, R, x, y, w, g, ink, st) {
    const a = 10, arch = pathOf(k => { k.moveTo(x - a, y + 13); k.lineTo(x - a, y - 9); k.arc(x, y - 9, a, PI, 0); k.lineTo(x + a, y + 13); k.closePath(); }), frame = pathOf(k => { k.moveTo(x - a - 4, y + 16); k.lineTo(x - a - 4, y - 9); k.arc(x, y - 9, a + 4, PI, 0); k.lineTo(x + a + 4, y + 16); k.closePath(); }), gl = S('glass'); if (S.lw) stroke(c, frame, ink, S.lw * .9); fill(c, frame, lin(c, x - 14, 0, x + 14, 0, at(w, 4.4), at(w, 2.6)));
    fill(c, arch, lin(c, x - a, y - 16, x + a, y + 12, at(gl, 4.2), at(gl, 2.7), at(gl, 1.6))); clip(c, arch, () => { c.fillStyle = alpha('#ffffff', .55); c.beginPath(); c.moveTo(x - 9, y + 4); c.lineTo(x + 3, y - 18); c.lineTo(x + 7, y - 18); c.lineTo(x - 5, y + 4); c.fill(); }); line(c, [[x, y - 19], [x, y + 13]], at(w, 1.6), 2.2); line(c, [[x - a, y - 3], [x + a, y - 3]], at(w, 1.6), 2); stroke(c, arch, alpha(ink, .9), 1.2);
    for (const d of [-1, 1]) { const q = shape([[x + d * 14, y - 13], [x + d * 25, y - 15.5], [x + d * 25.6, y + 15], [x + d * 14.4, y + 16]]); const m = S('teal'); if (S.lw) stroke(c, q, ink, S.lw * .8); fill(c, q, lin(c, x + d * 14, 0, x + d * 26, 0, at(m, d < 0 ? 3.7 : 2.6), at(m, d < 0 ? 3 : 1.9))); if (S.lod) { for (let i = 0; i < 6; i++) line(c, [[x + d * 15.6, y - 10 + i * 4.6], [x + d * 24, y - 11.4 + i * 4.8]], alpha(at(m, 1), .7), 1); line(c, [[x + d * 14.6, y - 12], [x + d * 24.6, y - 14.6]], alpha(at(m, 5), .8), .8); } }
    // 花箱
    { const q = shape([[x - 17, y + 15], [x + 17, y + 15], [x + 15, y + 23], [x - 15, y + 23]]); if (S.lw) stroke(c, q, ink, S.lw * .8); fill(c, q, lin(c, 0, y + 15, 0, y + 23, at(w, 3.6), at(w, 2))); if (S.lod && !S.stone && !S.pale && !S.burnt && !S.ice) { for (let i = 0; i < 7; i++) el(c, x - 14 + i * 4.6, y + 14 - (i % 2) * 2, 4, 3, at(S('leaf'), 2 + (i % 3) * .7)); for (let i = 0; i < 5; i++) V.bloom(c, x - 12 + i * 6, y + 12 - (i % 2) * 2.4, 2.9, [0, 1, 0, 3, 0][i], S); } }
    void g; void st;
  }
  function door(c, S, R, w, s, g, ink, si) {
    const a = 15, y0 = -28, arch = (k, b) => pathOf(q => { q.moveTo(-a - k, b); q.lineTo(-a - k, y0); q.arc(0, y0, a + k, PI, 0); q.lineTo(a + k, b); q.closePath(); }); if (S.lw) stroke(c, arch(7, 6), si, S.lw); fill(c, arch(7, 6), at(s, 1.4));
    for (let i = 0; i < 9; i++) { const t0 = PI + i * PI / 9, t1 = t0 + PI / 9, P = (t, r) => [cos(t) * r, y0 + sin(t) * r]; V.block(c, [P(t0, a + 7), P(t1, a + 7), P(t1, a), P(t0, a)], s, 4.2 - i * .16, R, { ink: alpha(si, .7), lw: .9, n: 3 }); } for (const d of [-1, 1]) for (let i = 0; i < 3; i++) V.block(c, [[d < 0 ? -a - 7 : a, y0 + i * 11.4], [d < 0 ? -a : a + 7, y0 + i * 11.4], [d < 0 ? -a : a + 7, y0 + i * 11.4 + 11.4], [d < 0 ? -a - 7 : a, y0 + i * 11.4 + 11.4]], s, d < 0 ? 4 : 2.8, R, { ink: alpha(si, .7), lw: .9, n: 4 });
    const D = arch(-1, 5); fill(c, D, at(w, 1)); clip(c, D, () => { for (let i = 0; i < 5; i++) { const x = -14 + i * 5.7; M.plank(c, M.quad([[x, -44], [x, 6], [x + 5.4, 6], [x + 5.4, -44]]), w, R, { v: 2.9 - i * .2, lod: S.lod, knot: .1 }); } c.fillStyle = lin(c, 0, -43, 0, -22, alpha(at(w, 0), .6), alpha(at(w, 0), 0)); c.fillRect(-16, -44, 32, 24); }); const I = S('iron'); for (const y of [-25, -8]) { line(c, [[-13, y], [8, y]], at(I, .6), 3.6); line(c, [[-13, y - .5], [7.4, y - .5]], at(I, 3), 1.5); el(c, 9, y, 2.2, 2.2, at(I, 2), at(I, .4), .7); } el(c, 9.6, -17, 2.6, 3, at(g, 3.6), S.line('metal'), 1); el(c, 9, -17.8, .9, .9, at(g, 5));
    for (const [y, x, k] of [[4, 21, 4.2], [8.5, 26, 3.6]]) { const q = shape([[-x, y], [x, y], [x + 1.6, y + 4.6], [-x - 1.6, y + 4.6]]); if (S.lw) stroke(c, q, si, S.lw * .8); fill(c, q, lin(c, -x, 0, x, 0, at(s, k + .5), at(s, k - .9))); line(c, [[-x + 1, y + .8], [x - 1, y + .8]], at(s, 5), 1); }
  }
  // 回廊。塔をめぐる板の足場と手すり
  function gallery(c, S, R, w, ink) {
    const y = -88, rx = 66, arc = (Y, r, a0 = PI * .98, a1 = PI * .02, n = 16) => V.arc(0, Y, r, r * .15, a0, a1, n); for (const x of [-46, -22, 22, 46]) { line(c, [[x * .92, -62], [x * 1.16, y + 7]], ink, 5.4); line(c, [[x * .92, -62], [x * 1.16, y + 7]], at(w, x < 0 ? 3.2 : 2), 2.8); }
    const top = pathOf(k => { const q = arc(y, rx); k.moveTo(...q[0]); q.forEach(v => k.lineTo(...v)); k.lineTo(rx * cos(PI * .02), y + 7); arc(y + 7, rx, PI * .02, PI * .98).forEach(v => k.lineTo(...v)); k.closePath(); }); if (S.lw) stroke(c, top, ink, S.lw); fill(c, top, lin(c, -rx, 0, rx, 0, at(w, 4.4), at(w, 3.4), at(w, 1.7))); if (S.lod) { arc(y, rx, PI * .95, PI * .05, 12).forEach(([x, Y]) => line(c, [[x, Y], [x, Y + 7]], alpha(at(w, .6), .7), .9)); line(c, arc(y + .6, rx), alpha(at(w, 5), .85), 1.1); }
    const post = arc(y, rx - 1, PI * .97, PI * .03, 10); post.forEach(([x, Y], i) => { line(c, [[x, Y], [x, Y - 19]], ink, 4.6); line(c, [[x, Y], [x, Y - 19]], at(w, i < 6 ? 3.7 : 2.1), 2.3); }); for (const [d, a] of [[-20, 5.4], [-10.5, 3.6]]) { line(c, arc(y + d, rx), ink, a); line(c, arc(y + d, rx), at(w, 3.4), a * .5); line(c, arc(y + d - .7, rx, PI * .98, PI * .45, 8), alpha(at(w, 5), .8), a * .2); }
  }
  function sack(c, S, R, x, y, k, ink) { const m = S('canvas'), p = pathOf(q => { q.moveTo(x - 11 * k, y); q.bezierCurveTo(x - 17 * k, y - 12 * k, x - 12 * k, y - 22 * k, x - 5 * k, y - 25 * k); q.quadraticCurveTo(x - 10 * k, y - 32 * k, x - 4 * k, y - 31 * k); q.quadraticCurveTo(x, y - 34 * k, x + 4 * k, y - 31 * k); q.quadraticCurveTo(x + 10 * k, y - 32 * k, x + 5 * k, y - 25 * k); q.bezierCurveTo(x + 13 * k, y - 22 * k, x + 17 * k, y - 10 * k, x + 11 * k, y); q.quadraticCurveTo(x, y + 4 * k, x - 11 * k, y); q.closePath(); }); el(c, x + 3, y, 16 * k, 4 * k, '#241c3466'); if (S.lw) stroke(c, p, ink, S.lw * .9); fill(c, p, lin(c, x - 13 * k, 0, x + 13 * k, 0, at(m, 4), at(m, 3.2), at(m, 1.7))); if (!S.lod) return; line(c, [[x - 6 * k, y - 25 * k], [x, y - 24 * k], [x + 6 * k, y - 25 * k]], at(S('rope'), 1.4), 2.6 * k); line(c, [[x - 5 * k, y - 25.4 * k], [x + 5 * k, y - 25.4 * k]], at(S('rope'), 4), 1 * k); for (const q of [[[-7, -22], [-10, -13], [-9, -4]], [[5, -22], [9, -13], [8, -5]], [[0, -23], [1, -17]]]) line(c, q.map(([a, b]) => [x + a * k, y + b * k]), alpha(at(m, .8), .5), .9, true); const h = S('ochre'); line(c, [[x, y - 4 * k], [x, y - 14 * k]], at(h, 1.6), 1.2 * k); for (let i = 0; i < 3; i++) for (const d of [-1, 1]) el(c, x + d * 2.4 * k, y - (8 + i * 3) * k, 2.2 * k, 1.1 * k, at(h, 2), null, 0, -d * .7); void R; }
  function stoneWheel(c, S, x, y, s, ink) { el(c, x + 4, y + 1, 18, 4, '#241c3460'); c.save(); c.translate(x, y - 15); c.rotate(-.1); c.scale(.86, 1); el(c, 3.4, .6, 16, 16, at(s, 1.4), ink, S.lw || 0); el(c, 0, 0, 16, 16, lin(c, -12, -12, 12, 12, at(s, 4.7), at(s, 3.4), at(s, 2.4)), ink, 1.4); el(c, 0, 0, 4.4, 4.4, at(s, .5)); if (S.lod) for (let i = 0; i < 8; i++) { const a = i / 8 * TAU; line(c, [[cos(a) * 6, sin(a) * 6], [cos(a + .3) * 14, sin(a + .3) * 14]], alpha(at(s, 1), .65), 1.1); } c.restore(); }
  function frost(c, S, R) {
    V.rime(c, R, V.arc(0, -109, 66, 9, PI * .98, PI * .02, 14), 5); V.rime(c, R, V.arc(0, -88, 66, 10, PI * .98, PI * .02, 14), 4); V.rime(c, R, [...CAP].map(([x, y]) => [x * .98, y + 1]), 8); V.rime(c, R, V.arc(0, -199, 52, 6, PI * .97, PI * .03, 12), 5); V.rime(c, R, V.arc(0, -36, 56, 4, PI * .98, PI * .02, 12), 4); V.rime(c, R, [[-19, -112], [19, -112]], 4);
    V.drips(c, Array.from({ length: 13 }, (_, i) => { const a = PI * (.96 - i * .077); return [cos(a) * 65, -80 + sin(a) * 9.6, R.in(9, 24), R.in(1.6, 2.8)]; })); V.drips(c, Array.from({ length: 11 }, (_, i) => { const a = PI * (.95 - i * .09); return [cos(a) * 50, -193 + sin(a) * 6, R.in(8, 20), R.in(1.5, 2.6)]; }));
  }

  // ===== 羽根 ===== 1枚を保存して、向きを変えて4回置く
  function blade(c, S) {
    const w = S('oak'), m = S('canvas'), r = S('velvet'), ink = S.line('wood'), R = rng(7, 5102), { lod } = S, x0 = 5, x1 = 37, y0 = -27, y1 = -LEN + 3;
    // 格子。帆布の後ろに見える骨
    for (let i = 0; i <= 7; i++) { const y = lerp(y0, y1, i / 7); line(c, [[-9, y], [x1 + 1.6, y]], ink, 4); line(c, [[-9, y], [x1 + 1.4, y]], at(w, 2.6), 2); } for (const x of [-8, x1]) { line(c, [[x, y0 + 2], [x, y1 - 1]], ink, 4.4); line(c, [[x, y0 + 2], [x, y1 - 1]], at(w, 3), 2.2); }
    // 帆布。横木のあいだで、風にふくらむ
    const L = [], T = []; for (let i = 0; i <= 28; i++) { const u = i / 28, y = lerp(y0, y1, u), k = abs(sin(u * PI * 7)); L.push([x0 + k * 1.2, y]); T.push([x1 - 1 - k * 3.2, y]); } const sail = pathOf(p => { p.moveTo(...L[0]); L.forEach(q => p.lineTo(...q)); T.slice().reverse().forEach(q => p.lineTo(...q)); p.closePath(); }); if (S.lw) stroke(c, sail, ink, S.lw * .9); fill(c, sail, lin(c, x0, 0, x1, 0, [0, at(m, 3)], [.3, at(m, 4.6)], [.62, at(m, 4.2)], [1, at(m, 2.7)]));
    clip(c, sail, () => { for (let i = 0; i < 7; i++) { const a = lerp(y0, y1, i / 7), b = lerp(y0, y1, (i + 1) / 7); c.fillStyle = lin(c, 0, a, 0, b, [0, alpha(at(m, 1.2), .5)], [.2, alpha(at(m, 5), 0)], [.55, alpha(at(m, 5), .55)], [1, alpha(at(m, 1.4), .3)]); c.fillRect(x0, b, 40, a - b); line(c, [[x0, a], [x1, a]], alpha(at(w, 1.4), .5), 1.6); }
      for (const [a, b] of [[.72, .86]]) { const p = [lerp(y0, y1, a), lerp(y0, y1, b)]; c.save(); c.globalAlpha = .9; c.fillStyle = lin(c, x0, 0, x1, 0, at(r, 2.6), at(r, 3.9), at(r, 2.4)); c.fillRect(x0 - 1, p[1], 42, p[0] - p[1]); c.restore(); V.star4(c, (x0 + x1) / 2 - .5, (p[0] + p[1]) / 2, 6, at(S('brass'), 4.6)); }
      if (lod) { V.grain(c, R, { x0, x1, y0: y1, y1: y0 }, 46, [alpha(at(m, 5), .5), alpha(at(m, 1.6), .22)], 1); const q = shape([[14, -60], [23, -61], [22.4, -51], [14.6, -50.4]]); fill(c, q, alpha(at(S('navy'), 4), .8)); c.save(); c.setLineDash([1.8, 1.6]); stroke(c, q, alpha(at(m, .8), .9), .9); c.restore(); } });
    // 帆を横木にくくる縄
    if (lod) for (let i = 0; i <= 7; i++) { const y = lerp(y0, y1, i / 7); for (const x of [x0 + 1, x1 - .4]) line(c, [[x - 1.6, y - 2.4], [x + 1.6, y + 2.4]], at(S('rope'), 4), 1.4); }
    // 主軸の角材
    const st = shape([[-5, 4], [-3.2, -LEN], [3.2, -LEN], [5, 4]]); if (S.lw) stroke(c, st, ink, S.lw); fill(c, st, lin(c, -4, 0, 4, 0, at(w, 4.2), at(w, 3), at(w, 1.6))); if (lod) { line(c, [[-2.6, 0], [-1.8, -LEN + 3]], alpha(at(w, 5), .7), .9); const I = S('iron'); for (const y of [-26, -66, -104]) { line(c, [[-5, y], [5, y]], at(I, .5), 4.4); line(c, [[-4.4, y - .6], [4.4, y - .6]], at(I, 3.4), 1.6); } }
    if (S.ice) { V.rime(c, R, [[x1 + 1, y1 + 4], [x1 + 1, y0]].reverse(), 4, { step: 6 }); V.rime(c, R, [[-8, y1], [x1, y1]], 5); for (let i = 1; i < 7; i++) V.rime(c, R, [[x0 + 2, lerp(y0, y1, i / 7)], [x1 - 3, lerp(y0, y1, i / 7)]], 2.4, { step: 5 }); }
  }
  const sails = new Map(); // 状態・解像度ごとに1枚
  function blades(c, S, o, a) {
    const m = c.getTransform(), q = clamp(ceil(hypot(m.a, m.b) * 2 - .02) / 2, .5, 4), key = [o.state || 'normal', o.role || '', o.lod ?? 2, S.lw.toFixed(2), q].join('|'), x0 = -14, y0 = -LEN - 9, w = 58, h = LEN + 20; let cv = sails.get(key);
    if (!cv) { cv = document.createElement('canvas'); cv.width = ceil(w * q); cv.height = ceil(h * q); const g = cv.getContext('2d'); g.scale(q, q); g.translate(-x0, -y0); g.lineJoin = g.lineCap = 'round'; blade(g, S); while (sails.size > 5) { const [k, v] = sails.entries().next().value; v.width = 0; sails.delete(k); } sails.set(key, cv); }
    c.save(); c.translate(...HUB); c.save(); c.translate(6, 9); c.globalAlpha *= .15; c.fillStyle = '#2a1c40'; for (let i = 0; i < 4; i++) { c.save(); c.rotate(a + i * Q4); c.beginPath(); c.rect(5, -LEN + 40, 30, LEN - 66); c.restore(); } c.restore();
    for (let i = 0; i < 4; i++) { const r = a + i * Q4; c.save(); c.rotate(r); c.drawImage(cv, x0, y0, w, h); const k = cos(r + .8); c.fillStyle = k > 0 ? alpha('#fff6d8', .16 * k) : alpha('#2e2150', -.2 * k); c.fillRect(5, -LEN + 4, 31, LEN - 32); c.restore(); } // 光に向いた羽根は明るく、背いた羽根は暗く
    const I = S('iron'), g = S('brass'), ink = S.line('metal'); c.save(); c.rotate(a); el(c, 0, 0, 13, 13, at(I, 1.8), ink, S.lw || 0); for (let i = 0; i < 4; i++) { c.save(); c.rotate(i * Q4); el(c, 0, -9.4, 1.9, 1.9, at(I, 4.4), ink, .7); c.restore(); } c.restore(); el(c, 0, 0, 7.4, 7.4, lin(c, -6, -7, 6, 7, at(g, 5), at(g, 3.4), at(g, 1.6)), ink, 1.5); el(c, -2.2, -2.6, 2, 1.5, alpha('#ffffff', .9)); if (S.ice) el(c, 0, -6, 8, 4, alpha(C.white, .85)); c.restore();
  }
  /* 回り方。m は個体ごとの覚え書き。止めるときは次の決まった向き（4枚とも同じ形）まで惰性で回る */
  V.spin = (m, run, t) => { const s = m.spin; if (!s || t < s.t - .01 || t - s.t > .6) { m.spin = { a: run ? REST + t * SPEED : REST, v: run ? SPEED : 0, t, run }; return m.spin.a; } const d = min(.1, t - s.t); s.t = t; if (run) { s.goal = null; s.v += (SPEED - s.v) * (1 - exp(-d * 1.25)); s.a += s.v * d; } else { if (s.goal == null) s.goal = REST + ceil((s.a + s.v * .45 - REST - .02) / Q4) * Q4; const w = min(s.v + .05, (s.goal - s.a) * 2.4); s.v = w; s.a += max(0, w) * d; if (s.goal - s.a < .004) { s.a = s.goal; s.v = 0; } } return s.a; };
  function live(c, G, o = {}) {
    const S = M.skin(o), st = V.words(o.state), run = st.has('run'), t = o.t || 0, a = o.turn ?? (run && !o.calm ? REST + t * SPEED : REST);
    // 冬の丘では風見どりが池にだけ映る。羽根と支柱は同じ絵を使う。
    if (!o.noVane) {
      c.save(); c.translate(0, -296); const y = run && !o.calm ? sin(t * 1.7) * .22 : -.1, g = S('brass'), ink = S.line('metal'); c.scale(cos(y), 1); c.rotate(y * .15); const p = pathOf(q => { q.moveTo(-15, 0); q.lineTo(-22, -5); q.lineTo(-20, 0); q.lineTo(-22, 5); q.closePath(); q.moveTo(20, 0); q.lineTo(11, -4.6); q.lineTo(11, 4.6); q.closePath(); }), b = pathOf(q => { q.moveTo(-8, 0); q.bezierCurveTo(-13, -10, -7, -13, -6, -8); q.bezierCurveTo(-3, -5, 1, -7, 3, -13); q.lineTo(6, -14); q.lineTo(9, -11); q.lineTo(6, -9.6); q.bezierCurveTo(7, -4, 4, 0, 0, 0); q.closePath(); }); line(c, [[-20, 0], [14, 0]], ink, 3.4); stroke(c, p, ink, 1.8); stroke(c, b, ink, 1.9); line(c, [[-20, 0], [14, 0]], at(g, 3.6), 1.5); fill(c, p, at(g, 3.6)); fill(c, b, lin(c, 0, -13, 0, 0, at(g, 4.6), at(g, 2.8))); c.restore();
    }
    blades(c, S, o, a);
    if (S.ice) V.twinkle(c, [[-32, -238, 8], [58, -112, 8], [-48, -92, 7]], t, o.calm); if (!run || o.calm || S.pale) return;
    for (let i = 0; i < 7; i++) { const k = (t * .27 + i * .143) % 1, x = -120 + k * 250, y1 = -150 - i * 23 + sin(k * 6 + i) * 13; c.strokeStyle = alpha('#ffffff', .5 * sin(k * PI)); c.lineWidth = 1.5; c.beginPath(); c.moveTo(x - 24, y1 + 3); c.quadraticCurveTo(x - 6, y1 - 5, x + 16, y1); if (i % 3 === 0) c.bezierCurveTo(x + 27, y1 + 2, x + 26, y1 - 9, x + 18, y1 - 7); c.stroke(); } // 風の筋
    for (let i = 0; i < 5; i++) { const k = (t * .4 + i * .2) % 1; V.puff(c, 10 + k * 26 + i * 3, -16 - k * 22, 5 + k * 8, .32 * (1 - k)); } // 戸口から粉が舞う
  }
  const anchors = () => ({ hub: HUB, door: [0, -20], roof: [0, -250], gallery: [-40, -92] });
  V.add({ id: 'windmill', name: '風車', size: [200, 330], shape: shapeOf, draw, live, anchors, face: [0, -62, { k: 1.25, gap: 9, mouth: 9 }], box: G => G.box, states: { run: '回っている', normal: '止まった', pale: '言葉を失った', ice: '凍った', stone: '石になった', 'run+vine+bloom': '草の魔法' } }, {
    takes: V.skins([V.own('pale'), V.own('stone'), V.own('burnt'), V.own('ice'), V.own('warm'), V.own('wet')], [['run', (s, e) => s.move && !e.pale && !s.ice && !s.stone, []], ['bloom', s => s.flower, ['flower']], ['vine', s => s.vine || s.plant, ['vine']]]),
    hit: 'hub', why: '戸口が大人の胸の高さで、遠くに立つ塔として読める。いまの登録寸法のまま'
  });
  V.icon = (c, kind, o = {}) => { const s = o.s || {}, q = { state: s.move ? 'run' : 'normal', role: 'none', lod: 1, t: o.t || 0, calm: !s.move, cache: false }; A.kinds[kind].draw(c, shapeOf(1), q); live(c, shapeOf(1), { ...q, turn: s.move ? undefined : REST }); };
})(ObjectArt);
;

/* ==== art/forge.js ==== */
/* 鍛冶の炉（ソルベリの町）。荒い切り石の炉台、鉄の口金、びょう打ちの鉄の覆い。燃えるのは薪ではなく炭。
   火のある時だけ、炭のすき間・口のふち・覆いの下がだいだいに照る。消えた炉は炭が黒く、言葉を失った炉は炭まで白い。 */
(A => {
  'use strict';
  const V = A.vivid, M = A.matter, { rng, clamp, lerp, mix, alpha, pathOf, fill, stroke, clip, smooth, TAU } = A, { el, line, shape, at, lin } = M, { sin, cos, PI, max, min, abs, round, floor } = Math;
  const MOUTH = pathOf(k => { k.moveTo(-41, -14); k.lineTo(-41, -46); k.bezierCurveTo(-41, -80, 41, -80, 41, -46); k.lineTo(41, -14); k.closePath(); }), archP = (t, r) => [cos(t) * (41 + r), -46 + sin(t) * (26 + r * .92)];
  const shapeOf = A.memo(seed => { const R = rng(seed, 5201), coals = []; for (let r = 0; r < 3; r++) for (let i = 0; i < 9 - r; i++) coals.push([-34 + r * 4 + i * 8.6 + R.pm(2), -17 - r * 6 + R.pm(1.4), R.in(4.6, 6.8), R.in(3.4, 4.8), R.pm(.6), R()]); return { seed, coals, phase: R() * 7, box: { x0: -100, x1: 104, y0: -178, y1: 18 } }; });
  const isLit = st => st.has('lit') && !st.has('ice') && !st.has('pale');
  function draw(c, G, o = {}) {
    const S = M.skin(o), st = V.words(o.state), { lod, lw } = S, lit = isLit(st), R = rng(G.seed, 5202), s = S('slate'), I = S('iron'), g = S('brass'), ink = S.line('stone'), mi = S.line('metal'), warm = (a, y0, y1) => lin(c, 0, y0, 0, y1, alpha('#ff9a3c', 0), alpha('#ff9a3c', a));
    if (S.role !== 'none' && !S.up) { M.contact(c, S, 168, 2, 4, 9); if (lit) { c.save(); c.translate(0, 6); c.scale(1, .13); const q = c.createRadialGradient(0, 0, 8, 0, 0, 96); q.addColorStop(0, '#ff9a3c70'); q.addColorStop(1, '#ff9a3c00'); c.fillStyle = q; c.fillRect(-100, -100, 200, 200); c.restore(); } }
    // ---- 煙道と覆い ----
    { const f = shape([[-22, -174], [22, -174], [27, -146], [-27, -146]]); if (lw) stroke(c, f, mi, lw); fill(c, f, M.barrelLight(c, -24, 24, I, 'metal')); if (lod) { line(c, [[-23, -166], [23, -166]], at(I, .4), 3); line(c, [[-22, -166.6], [22, -166.6]], at(I, 3.6), 1.1); } }
    const hood = shape([[-38, -150], [38, -150], [59, -103], [-59, -103]]); if (lw) stroke(c, hood, mi, lw * 1.1); fill(c, hood, lin(c, -56, 0, 56, 0, [0, at(I, 2.2)], [.16, at(I, 3.9)], [.34, at(I, 2.7)], [.66, at(I, 1.9)], [.9, at(I, .9)], [1, at(I, 1.7)]));
    clip(c, hood, () => { if (lod) { V.grain(c, R, { x0: -56, x1: 56, y0: -150, y1: -104 }, 90, [alpha(at(I, 4.4), .28), alpha(at(I, .5), .3)], 1.3); for (const [a, b] of [[-14, -22], [15, 23]]) { line(c, [[a, -150], [b, -103]], alpha(at(I, .2), .9), 1.6); line(c, [[a + 1.1, -150], [b + 1.1, -103]], alpha(at(I, 4.2), .45), .8); } for (let i = 0; i < 4; i++) for (const [a, b] of [[-14, -22], [15, 23]]) for (const d of [-4, 4]) { const y = -140 + i * 10, x = lerp(a, b, (y + 150) / 47) + d; el(c, x + .5, y + .6, 1.5, 1.5, at(I, .4)); el(c, x, y, 1.3, 1.3, at(I, 3.8)); } } if (lit) { c.fillStyle = warm(.5, -128, -103); c.fillRect(-62, -130, 124, 28); } });
    for (const [y, x, h] of [[-151, 40, 6], [-107, 60.5, 7]]) { const q = shape([[-x, y], [x, y], [x + 1.6, y + h], [-x - 1.6, y + h]]); if (lw) stroke(c, q, mi, lw * .9); fill(c, q, lin(c, -x, 0, x, 0, [0, at(g, 3)], [.2, at(g, 4.8)], [.55, at(g, 3)], [1, at(g, 1.4)])); if (lod) for (let i = 0; i < 9; i++) { const u = lerp(-x + 5, x - 5, i / 8); el(c, u, y + h * .5, 1.5, 1.5, at(g, 1.2)); el(c, u - .4, y + h * .5 - .5, 1, 1, at(g, 4.8)); } }
    // 覆いの紋。火の字の形を打ち出した真鍮の板
    { const d = pathOf(k => { k.moveTo(0, -147); k.lineTo(15.5, -126); k.lineTo(0, -108); k.lineTo(-15.5, -126); k.closePath(); }); c.save(); c.translate(1.4, 1.8); fill(c, d, alpha(at(I, 0), .55)); c.restore(); stroke(c, d, mi, 2); fill(c, d, lin(c, -13, -144, 13, -110, at(g, 4.7), at(g, 3.1), at(g, 1.9))); const f = pathOf(k => { k.moveTo(1.4, -141.5); k.bezierCurveTo(-1.4, -134, -8.6, -131, -7.4, -122.6); k.bezierCurveTo(-6.6, -116.4, 6.6, -115.6, 7.6, -122.8); k.bezierCurveTo(8.2, -127, 5.4, -129.6, 5.6, -132.6); k.bezierCurveTo(3.4, -131.4, 2.6, -129.8, 2.6, -128); k.bezierCurveTo(-.6, -131.6, 1, -136.6, 1.4, -141.5); k.closePath(); }); fill(c, f, lit ? '#fff0a8' : at(g, .5)); stroke(c, f, alpha(at(g, .3), .8), .8); if (lit) line(c, [[-3, -121], [-1, -119], [3, -120.6]], '#ff9a2e', 1.2, true); }
    // ---- 炉台 ---- 切り石を積む。左上が明るい
    const body = shape([[-68, -92], [68, -92], [70, 2], [-70, 2]]); if (lw) stroke(c, body, ink, lw * 1.15); fill(c, body, at(s, .8));
    clip(c, body, () => { const rows = [[-92, 17], [-75, 19], [-56, 18], [-38, 20], [-18, 20]]; rows.forEach(([y, h], r) => { let x = -72 - (r % 2 ? 11 : 0); while (x < 70) { const w = R.in(19, 31); V.block(c, [[x + R.pm(.7), y + R.pm(.7)], [x + w, y + R.pm(.7)], [x + w, y + h], [x, y + h]], s, 3.3 - (x + 40) * .009 - r * .12 + R.pm(.45), R, { ink: alpha(ink, .85), lw: 1.3, k: 1 }); x += w; } }); if (!S.pale && !S.stone) { c.save(); c.translate(0, -72); c.scale(1, .6); const q = c.createRadialGradient(0, 0, 6, 0, 0, 52); q.addColorStop(0, alpha('#161020', .62)); q.addColorStop(1, alpha('#161020', 0)); c.fillStyle = q; c.fillRect(-60, -60, 120, 120); c.restore(); } });
    // 口のまわりの輪石と、鉄の口金
    { const n = 9; for (let i = 0; i < n; i++) { const a = PI + i * PI / n, b = a + PI / n, q = [archP(a, 15), archP(b, 15), archP(b, 3), archP(a, 3)]; V.block(c, q, S('sand'), 3.4 - i * .16 + R.pm(.2), R, { ink, lw: 1.3, n: 4 }); } for (const d of [-1, 1]) for (let i = 0; i < 2; i++) V.block(c, [[d < 0 ? -56 : 44, -46 + i * 17], [d < 0 ? -44 : 56, -46 + i * 17], [d < 0 ? -44 : 56, -29 + i * 17], [d < 0 ? -56 : 44, -29 + i * 17]], S('sand'), d < 0 ? 3.3 : 2.4, R, { ink, lw: 1.3, n: 6 }); }
    stroke(c, MOUTH, mi, 9); stroke(c, MOUTH, at(I, 2.2), 5.6); c.save(); c.translate(-.8, -.9); stroke(c, MOUTH, alpha(at(I, 4.4), .8), 1.3); c.restore();
    // ---- 中 ----
    fill(c, MOUTH, lit ? lin(c, 0, -74, 0, -12, '#3a1420', '#8c2a1c', '#e8641e') : S.pale ? lin(c, 0, -74, 0, -12, '#a9a3c4', '#d5d1e4', '#efedf5') : S.stone ? at(s, .7) : lin(c, 0, -74, 0, -12, '#120c18', '#2a1d2a'));
    clip(c, MOUTH, () => { const b = S('clay'); if (lod) for (let r = 0; r < 5; r++) for (let i = -4; i < 4; i++) { const x = i * 12 + (r & 1) * 6, y = -72 + r * 9.4; c.strokeStyle = alpha(lit ? '#5a1a18' : S.pale ? '#8d88ad' : at(b, .4), lit ? .5 : .55); c.lineWidth = 1; c.strokeRect(x, y, 12, 9.4); } if (!lit) { c.fillStyle = lin(c, 0, -76, 0, -40, alpha('#0a0610', S.pale ? .16 : .6), alpha('#0a0610', 0)); c.fillRect(-46, -78, 92, 40); } });
    bed(c, S, G, lit);
    // 鉄の火格子と、灰受けの口
    { for (let i = 0; i < 7; i++) { const x = -34 + i * 11.4; line(c, [[x, -21], [x, -9]], mi, 4.6); line(c, [[x - .5, -20], [x - .5, -9]], at(I, lit ? 3.4 : 2.8), 2); } for (const [y, h] of [[-22.6, 5], [-13, 7]]) { const q = shape([[-46, y], [46, y], [46, y + h], [-46, y + h]]); if (lw) stroke(c, q, mi, lw * .8); fill(c, q, lin(c, 0, y, 0, y + h, at(I, lit ? 4.2 : 3.4), at(I, 1.4))); } if (lit) line(c, [[-43, -22.4], [43, -22.4]], '#ffb45a', 1.4); }
    // ---- 天板 ----
    { const q = shape([[-75, -101], [75, -101], [77, -90], [-77, -90]]); if (lw) stroke(c, q, ink, lw); fill(c, q, lin(c, -75, 0, 75, 0, at(s, 4.6), at(s, 3.5), at(s, 2.1))); if (lod) { line(c, [[-74, -100], [74, -100]], at(s, 5), 1.5); for (const x of [-34, 8, 46]) line(c, [[x, -100], [x + 1, -91]], alpha(ink, .7), 1.1); V.grain(c, R, { x0: -74, x1: 74, y0: -99, y1: -92 }, 28, [alpha(at(s, 5), .5), alpha(at(s, 1), .35)], 1); } c.fillStyle = lin(c, 0, -90, 0, -80, alpha('#130c1c', .5), alpha('#130c1c', 0)); c.fillRect(-68, -90, 136, 11); if (lit) { const z = c.createRadialGradient(0, 0, 4, 0, 0, 62); z.addColorStop(0, '#ffb45ac0'); z.addColorStop(1, '#ffb45a00'); c.save(); c.clip(q); c.translate(0, -90); c.scale(1, .12); c.fillStyle = z; c.fillRect(-70, -70, 140, 140); c.restore(); } }
    tools(c, S, R, I, g, mi, lit); if (S.role !== 'none') scuttle(c, S, G, I, mi);
    if (st.has('vine') || st.has('bloom')) { const b = st.has('bloom'); V.ivy(c, S, [[-68, -2], [-64, -40], [-70, -74], [-58, -98]], R, { r: 6, bloom: b, hang: 12 }); V.ivy(c, S, [[-72, -98], [-30, -96], [16, -98], [70, -95]], R, { r: 5.6, bloom: b, hang: 15 }); }
    if (S.hurt) { M.crack(c, R, 42, -92, 58, -34, 4, s); M.crack(c, R, -20, -92, -34, -72, 2.6, s); }
    if (S.ice) { V.rime(c, R, [[-75, -101], [75, -101]], 7); V.rime(c, R, [[-61, -107], [61, -107]], 4); V.rime(c, R, [[-40, -151], [40, -151]], 5); V.rime(c, R, V.arc(0, -46, 56, 40, PI, TAU, 12), 4.6); V.rime(c, R, [[-45, -23], [45, -23]], 3.4); V.drips(c, [[-68, -91, 20, 2.6], [-54, -91, 12, 2], [-60, -100, 0, 0], [62, -91, 22, 2.8], [50, -91, 13, 2], [-30, -66, 14, 2], [-14, -72, 20, 2.4], [4, -73, 15, 2], [20, -70, 22, 2.6], [32, -63, 12, 1.8], [-46, -101, 9, 1.6], [28, -101, 10, 1.6]].filter(q => q[2])); }
  }
  // 炭の山。角ばった塊に、灰と熱が乗る
  function bed(c, S, G, lit) {
    const k = S('coal'), a = S('ash'); clip(c, MOUTH, () => {
      el(c, 0, -14, 44, 15, S.pale ? '#cfcbe0' : lit ? '#c2331b' : at(k, .4)); if (lit) el(c, 0, -20, 34, 11, '#ff8a2c');
      G.coals.forEach(([x, y, w, h, r, v], i) => { c.save(); c.translate(x, y); c.rotate(r); const q = shape([[-w, h * .3], [-w * .6, -h * .8], [w * .3, -h], [w, -h * .1], [w * .6, h * .9], [-w * .4, h]]), f = shape([[-w * .6, -h * .8], [w * .3, -h], [w * .16, -h * .06], [-w * .5, h * .1]]); stroke(c, q, S.pale ? '#8580a6' : lit ? '#ff7a22' : at(k, 0), lit ? 2 : 1.7); fill(c, q, S.pale ? at(['#a5a0bf', '#cfcbe0', '#efedf6'], 1 + v) : lit ? mix('#3a1620', '#8f2a1c', v) : at(k, 1.3 + v)); fill(c, f, S.pale ? '#ffffff' : lit ? mix('#ff8a2c', '#ffd05c', v) : at(k, 2.9 + v)); if (!lit && S.lod && !S.pale) el(c, -w * .1, -h * .62, w * .5, h * .24, alpha(at(a, 4), .6)); c.restore(); void i; });
    });
  }
  // 壁ぎわに掛けた火ばさみと火かき棒
  function tools(c, S, R, I, g, ink, lit) { line(c, [[58, -98], [58, -92]], ink, 3); const rod = (x, y0, y1) => { line(c, [[x, y0], [x + 1, y1]], ink, 4.4); line(c, [[x - .4, y0], [x + .6, y1]], at(I, 3.6), 1.9); }; el(c, 60, -84, 3.6, 3.6, null, ink, 3.6); el(c, 60, -84, 3.6, 3.6, null, at(g, 3.6), 1.6); rod(60, -80, -40); line(c, [[61, -40], [61.4, -32], [55, -30]], ink, 4.4, true); line(c, [[61, -40], [61.4, -32], [55, -30]], at(I, 3), 1.9, true); void R; void lit; }
  // 炭入れのバケツ
  function scuttle(c, S, G, I, ink) { const x = 86, y = 6, k = S('coal'); el(c, x + 2, y, 17, 4.4, '#241c3466'); line(c, V.arc(x, y - 22, 12, 13, PI * 1.02, PI * 1.98, 10), ink, 3.6, true); line(c, V.arc(x, y - 22, 12, 13, PI * 1.02, PI * 1.98, 10), at(I, 3.4), 1.6, true); el(c, x, y - 21, 13, 4.6, at(k, .4), ink, S.lw); for (const [a, b, r] of [[-6, -24, 5], [3, -26, 5.6], [8, -22, 4], [-1, -21, 4.6]]) { el(c, x + a, y + b, r, r * .8, S.pale ? '#d9d5e6' : at(k, 1.4), S.pale ? '#8580a6' : at(k, 0), 1.2); el(c, x + a - r * .2, y + b - r * .3, r * .5, r * .3, S.pale ? '#ffffff' : at(k, 3.6)); } const p = pathOf(q => { q.moveTo(x - 13, y - 21); q.quadraticCurveTo(x, y - 14, x + 13, y - 21); q.lineTo(x + 10, y - 1); q.quadraticCurveTo(x, y + 4, x - 10, y - 1); q.closePath(); }); if (S.lw) stroke(c, p, ink, S.lw); fill(c, p, M.barrelLight(c, x - 13, x + 13, I, 'metal')); if (S.lod) line(c, V.arc(x, y - 10, 11.6, 3.4, PI * .95, PI * .05, 8), at(I, .6), 1.6, true); if (S.ice) V.rime(c, rng(3, 1), V.arc(x, y - 21, 13, 4.6, PI * .97, PI * .03, 8), 3); void G; }

  function live(c, G, o = {}) {
    const S = M.skin(o), st = V.words(o.state), lit = isLit(st), t = (o.calm ? 2 : o.t || 0) + G.phase; if (S.ice) return V.twinkle(c, [[-50, -98, 8], [36, -146, 7], [22, -58, 6]], t, o.calm);
    if (!lit) { if (!S.pale && !S.stone && !o.calm && (o.since ?? 9) < 4) { const k = 1 - (o.since || 0) / 4; for (let i = 0; i < 3; i++) V.smoke(c, -16 + i * 15, -26, [44, 52, 40][i], 4.4, t, i, .34 * k); } return; }
    const grow = min(1, (o.since ?? 9) / .5), e = 1 - (1 - grow) ** 3; c.save(); clip(c, MOUTH, () => {
      G.coals.forEach(([x, y, w, h, , v], i) => { const k = .5 + .5 * sin(t * (1.3 + v) + i * 1.7); el(c, x, y - h * .3, w * .7, h * .4, alpha('#ffe08a', .55 * k)); });
      const F = [[-25, .8, 27], [-11, 1, 38], [4, 1.12, 47], [19, .92, 35], [30, .7, 23]]; for (const i of [0, 4, 1, 3, 2]) { const [x, w, h] = F[i]; V.flame(c, x, -19, 23 * w, h * e, t * .92, i * 1.7, { calm: o.calm, ink: .4 }); }
      c.save(); c.globalCompositeOperation = 'lighter'; const q = c.createRadialGradient(0, -24, 4, 0, -24, 54); q.addColorStop(0, alpha('#ff9a3c', .4 + .07 * sin(t * 7))); q.addColorStop(1, alpha('#ff5a1c', 0)); c.fillStyle = q; c.fillRect(-60, -84, 120, 80); c.restore();
    }); c.restore(); if (!o.calm) V.sparks(c, 0, -40, 54, 74, t, 9, 3);
    // 手前の格子は火の前にある
    const I = S('iron'); for (let i = 0; i < 7; i++) line(c, [[-34 + i * 11.4, -19], [-34 + i * 11.4, -15]], at(I, .7), 3.4);
  }
  const lights = (G, o = {}) => { const st = V.words(o.state); if (!isLit(st)) return []; const t = o.t || 0; return [{ x: 0, y: -34, r: 118 * (1 + .04 * sin(t * 8.3) + .03 * sin(t * 13.1)), col: '#ff9340', al: .5, pool: 118 }]; };
  const anchors = () => ({ coal: [0, -22], mouth: [0, -40], hood: [0, -126], top: [0, -100] });
  V.add({ id: 'forge', name: '鍛冶の炉', size: [136, 152], shape: shapeOf, draw, live, lights, anchors, face: [0, -127, { k: 1.15, gap: 25 }], box: G => G.box, states: { lit: '燃えている', normal: '火が消えた', pale: '言葉を失った', ice: '凍った', stone: '石になった' } }, {
    takes: V.skins([V.own('pale'), V.own('stone'), V.own('ice'), V.own('wet')], [['lit', s => s.fire, ['fire']], ['bloom', s => s.flower, ['flower']], ['vine', s => s.vine || s.plant, ['vine']]]),
    hit: 'coal', why: '炉口が大人の腰の高さ。いまの登録寸法のまま'
  });
})(ObjectArt);
;

/* ==== art/fireplace.js ==== */
/* 談話室の暖炉。左右の金の柱と上の木の炉棚（背景）に合わせた、彫りのある石の枠。中には鉄の薪台と、皮のついた薪。
   火の照り返しは、枠の内側・炉床・炉棚の下だけに乗せる。床や部屋の明かりは、これまでどおり本編の照明が受け持つ。 */
(A => {
  'use strict';
  const V = A.vivid, M = A.matter, { rng, clamp, lerp, mix, alpha, pathOf, fill, stroke, clip, smooth, TAU } = A, { el, line, shape, at, lin } = M, { sin, cos, PI, max, min, abs, round, floor } = Math;
  const RX = 55, TOP = -92, SPR = -52, MOUTH = pathOf(k => { k.moveTo(-RX, -1); k.lineTo(-RX, SPR); k.bezierCurveTo(-RX, TOP - 12, RX, TOP - 12, RX, SPR); k.lineTo(RX, -1); k.closePath(); }), ring = (t, r) => [cos(t) * (RX + r), SPR + sin(t) * (39 + r)];
  const shapeOf = A.memo(seed => ({ seed, phase: 2.3, box: { x0: -108, x1: 108, y0: -172, y1: 16 } })), isLit = st => st.has('lit') && !st.has('ice') && !st.has('pale');
  function draw(c, G, o = {}) {
    const S = M.skin(o), st = V.words(o.state), { lod, lw } = S, lit = isLit(st), R = rng(G.seed, 5301), s = S('lime'), b = S('clay'), w = S('walnut'), k = S('oak'), g = S('brass'), ink = S.line('stone') === '#2f2942' ? '#3a2036' : S.line('stone'), mi = S.line('metal');
    // ---- 枠の石 ----
    const F = shape([[-86, -146], [86, -146], [86, 0], [-86, 0]]); if (lw) stroke(c, F, ink, lw * 1.2); fill(c, F, lin(c, -86, 0, 86, 0, at(s, 3.4), at(s, 3), at(s, 2.1)));
    clip(c, F, () => {
      for (let r = 0; r < 7; r++) { let x = -90 - (r % 2 ? 15 : 0); const y = -146 + r * 21; while (x < 90) { const a = R.in(28, 38); V.block(c, [[x, y], [x + a, y], [x + a, y + 21], [x, y + 21]], s, 3.1 - (x + 40) * .006 + R.pm(.28), R, { ink: alpha(at(s, .6), .75), lw: 1.1, k: 1 }); x += a; } }
      if (!S.pale && !S.stone) { c.save(); c.translate(0, -84); c.scale(1, .56); const q = c.createRadialGradient(0, 0, 40, 0, 0, 92); q.addColorStop(0, alpha('#2a1624', .55)); q.addColorStop(1, alpha('#2a1624', 0)); c.fillStyle = q; c.fillRect(-100, -100, 200, 200); c.restore(); } // すす
      c.fillStyle = lin(c, 0, -146, 0, -128, alpha('#241226', .62), alpha('#241226', 0)); c.fillRect(-90, -146, 180, 20);
    });
    // 左右の付け柱。上下の台と、縦の溝
    for (const d of [-1, 1]) { const x = d * 77, q = shape([[x - 9, -132], [x + 9, -132], [x + 9, -14], [x - 9, -14]]); stroke(c, q, ink, 1.8); fill(c, q, lin(c, x - 9, 0, x + 9, 0, at(s, d < 0 ? 4.8 : 4), at(s, d < 0 ? 3.7 : 3), at(s, d < 0 ? 2.4 : 1.6))); if (lod) for (const e of [-4.4, 0, 4.4]) { line(c, [[x + e, -126], [x + e, -20]], alpha(at(s, 1), .7), 1.5); line(c, [[x + e + 1.1, -126], [x + e + 1.1, -20]], alpha(at(s, 5), .7), .8); } for (const [y, h, a] of [[-142, 11, 12], [-14, 15, 12]]) { const z = shape([[x - a, y], [x + a, y], [x + a, y + h], [x - a, y + h]]); stroke(c, z, ink, 1.8); fill(c, z, lin(c, x - a, 0, x + a, 0, at(s, 4.6), at(s, 2.4))); line(c, [[x - a + 1, y + 1.2], [x + a - 1, y + 1.2]], at(s, 5), 1.2); } const y = -136.5, m = shape([[x, y - 4], [x + 4, y], [x, y + 4], [x - 4, y]]); fill(c, m, at(g, 3.8)); stroke(c, m, alpha(ink, .8), 1); }
    // 三角の小間。星と蔓の浮き彫り
    if (lod) for (const d of [-1, 1]) { const p = (x, y) => [d * x, y], rel = (q, a) => { line(c, q.map(([x, y]) => [x + .9, y + 1.1]), alpha(at(s, .8), .75), a + .5, true); line(c, q, at(s, 4.7), a, true); }; rel([p(64, -92), p(58, -106), p(46, -114), p(32, -118)], 2.2); rel([p(58, -106), p(62, -114), p(56, -119), p(52, -114)], 1.6); for (const [x, y, a] of [[63, -98, -1.9], [52, -109, -.7], [40, -115, -.3], [48, -118, .7]]) { const r = 5; c.save(); c.translate(d * x, y); c.scale(d, 1); c.rotate(a); const f = pathOf(z => { z.moveTo(0, 0); z.quadraticCurveTo(r * .8, -r * .9, r * 1.9, 0); z.quadraticCurveTo(r * .8, r * .8, 0, 0); z.closePath(); }); c.save(); c.translate(.8, 1.1); fill(c, f, alpha(at(s, .8), .8)); c.restore(); fill(c, f, at(s, 4.6)); c.restore(); } }
    // ---- 輪 ---- れんがの輪石。要石は金
    { const n = 13; for (let i = 0; i < n; i++) { const a = PI + i * PI / n, z = a + PI / n; V.block(c, [ring(a, 14), ring(z, 14), ring(z, 1), ring(a, 1)], b, 3 - i * .09 + R.pm(.35), R, { ink, lw: 1.3, n: 4 }); } for (const d of [-1, 1]) for (let i = 0; i < 4; i++) V.block(c, [[d < 0 ? -69 : 56, SPR + i * 13.4], [d < 0 ? -56 : 69, SPR + i * 13.4], [d < 0 ? -56 : 69, SPR + i * 13.4 + 13.4], [d < 0 ? -69 : 56, SPR + i * 13.4 + 13.4]], b, (d < 0 ? 3.1 : 2.3) + R.pm(.3), R, { ink, lw: 1.3, n: 5 }); }
    // ---- 中 ----
    fill(c, MOUTH, lit ? lin(c, 0, -94, 0, 0, '#2c1222', '#7c2a22', '#d8601f') : S.pale ? lin(c, 0, -94, 0, 0, '#a19bbd', '#cfcbe0', '#ebe8f2') : S.stone ? at(S('stone'), .8) : lin(c, 0, -94, 0, 0, '#140b18', '#2b1a26', '#3a2430'));
    clip(c, MOUTH, () => {
      if (lod) for (let r = 0; r < 9; r++) for (let i = -5; i < 5; i++) { const x = i * 15 + (r & 1) * 7.5, y = -96 + r * 10; c.strokeStyle = alpha(lit ? '#4a141a' : S.pale ? '#8d88ad' : '#0c0710', .62); c.lineWidth = 1.2; c.strokeRect(x, y, 15, 10); c.strokeStyle = alpha(lit ? '#ffb060' : S.pale ? '#ffffff' : '#8a6a70', lit ? .2 : .16); c.lineWidth = .8; c.beginPath(); c.moveTo(x + 1, y + 1.2); c.lineTo(x + 14, y + 1.2); c.stroke(); }
      // 鉄の背板。学院の星
      { const I = S('iron'), q = pathOf(z => { z.moveTo(-23, -6); z.lineTo(-23, -52); z.quadraticCurveTo(0, -72, 23, -52); z.lineTo(23, -6); z.closePath(); }); stroke(c, q, mi, 2.4); fill(c, q, lit ? lin(c, 0, -62, 0, -8, '#3c1622', '#8a2c20') : lin(c, -20, -60, 20, -10, at(I, 2.7), at(I, 1.2))); c.save(); c.translate(0, -44); c.fillStyle = alpha(at(I, .3), .8); c.fill(A.soft.starPath(1, 1.2, 10, 8, .42)); c.fillStyle = lit ? '#e88a4a' : at(I, 3.7); c.fill(A.soft.starPath(0, 0, 9.4, 8, .42)); c.restore(); }
      c.fillStyle = lin(c, 0, -96, 0, -56, alpha('#0b0610', S.pale ? .22 : .66), alpha('#0b0610', 0)); c.fillRect(-60, -98, 120, 44); const e = lin(c, -RX, 0, RX, 0, [0, alpha('#0b0610', S.pale ? .18 : .55)], [.16, alpha('#0b0610', 0)], [.86, alpha('#0b0610', 0)], [1, alpha('#0b0610', S.pale ? .2 : .6)]); c.fillStyle = e; c.fillRect(-60, -100, 120, 100);
      // 灰
      const a = S('ash'); el(c, 0, -1, 50, 6.6, lit ? '#b0482a' : at(a, S.pale ? 5 : 2.2)); for (let i = 0; i < 22; i++) el(c, R.pm(44), -2 + R.pm(3), R.in(1.4, 4.4), R.in(.7, 1.7), alpha(lit ? R.pick(['#ffb45a', '#ff7a2a', '#ffe08a']) : at(a, R.in(2, 4.6)), .8));
    });
    logs(c, S, G, lit, R); stroke(c, MOUTH, ink, 2.6); if (lit) { c.save(); c.translate(0, 0); clip(c, MOUTH, () => stroke(c, MOUTH, alpha('#ffb45a', .55), 5)); c.restore(); }
    { const q = shape([[-10.6, -116], [10.6, -116], [7, -86], [-7, -86]]); c.save(); c.translate(1.6, 2); fill(c, q, alpha(at(s, 0), .4)); c.restore(); stroke(c, q, ink, 2.2); fill(c, q, lin(c, -9, 0, 9, 0, at(g, 4.9), at(g, 3.7), at(g, 2))); if (lod) line(c, [[-9, -114.6], [9, -114.6]], at(g, 5), 1.2); V.star4(c, .6, -101, 8, at(g, .9)); V.star4(c, 0, -101.8, 7, at(g, 4.9)); }
    // ---- 炉床の石 ----
    { const q = shape([[-92, 0], [92, 0], [98, 9], [-98, 9]]); if (lw) stroke(c, q, ink, lw); fill(c, q, lin(c, 0, 0, 0, 9, at(s, 4.7), at(s, 2.8))); if (lit) { c.save(); c.clip(q); c.translate(0, 2); c.scale(1, .16); const z = c.createRadialGradient(0, 0, 8, 0, 0, 84); z.addColorStop(0, '#ffb45ad0'); z.addColorStop(1, '#ffb45a00'); c.fillStyle = z; c.fillRect(-90, -90, 180, 180); c.restore(); } for (const x of [-52, 0, 52]) line(c, [[x, .6], [x * 1.06, 8.6]], alpha(ink, .6), 1.1); line(c, [[-91, 1], [91, 1]], at(s, 5), 1.2); }
    // ---- 炉棚 ---- 木の厚板と、金の飾り縁
    { const bar = (x, y, h, cols, v) => { const q = shape([[-x, y], [x, y], [x - 1.6, y + h], [-x + 1.6, y + h]]); if (lw) stroke(c, q, ink, lw * .95); fill(c, q, lin(c, 0, y, 0, y + h, [0, at(cols, v + 1.3)], [.35, at(cols, v)], [1, at(cols, v - 1.3)])); }; bar(90, -148, 8, g, 3.2); if (lod) for (let i = 0; i < 25; i++) { const x = -84 + i * 7; el(c, x, -143.6, 2, 2.2, at(g, 1.2)); el(c, x - .4, -144.3, 1.3, 1.3, at(g, 4.8)); } bar(99, -167, 19, k, 3); if (lod) { const q = M.quad([[-98, -165], [98, -165], [97, -149], [-97, -149]]); M.plank(c, q, k, R, { v: 3.1, lod: 2, knot: 1 }); line(c, [[-97, -165.6], [97, -165.6]], alpha(at(k, 5), .95), 1.5); if (lit) { c.save(); c.beginPath(); c.rect(-97, -166, 194, 18); c.clip(); c.translate(0, -147); c.scale(1, .16); const z = c.createRadialGradient(0, 0, 6, 0, 0, 92); z.addColorStop(0, '#ff9a3c78'); z.addColorStop(1, '#ff9a3c00'); c.fillStyle = z; c.fillRect(-96, -96, 192, 192); c.restore(); } } void w; }
    if (st.has('vine') || st.has('bloom')) { const z = st.has('bloom'); V.ivy(c, S, [[-97, -158], [-50, -152], [0, -156], [50, -152], [97, -158]], R, { r: 6.4, bloom: z, hang: 20 }); V.ivy(c, S, [[-84, -2], [-80, -50], [-86, -100], [-80, -140]], R, { r: 5.6, bloom: z, hang: 10 }); V.ivy(c, S, [[84, -2], [80, -50], [86, -100], [80, -140]], R, { r: 5.6, bloom: z, hang: 10 }); }
    if (S.hurt) { M.crack(c, R, 66, -146, 80, -60, 4, s); M.crack(c, R, -40, -124, -62, -90, 3, s); }
    if (S.ice) { V.rime(c, R, [[-98, -167], [98, -167]], 8); V.rime(c, R, V.arc(0, SPR, RX + 13, 53, PI, TAU, 14), 4.6); V.rime(c, R, [[-92, 0], [92, 0]], 4); V.drips(c, Array.from({ length: 17 }, (_, i) => [-88 + i * 11 + R.pm(3), -140, R.in(8, 24), R.in(1.6, 2.8)])); V.drips(c, Array.from({ length: 9 }, (_, i) => { const a = PI * 1.12 + i * PI * .095; return [cos(a) * RX * .98, SPR + sin(a) * 38, R.in(9, 24), R.in(1.6, 2.8)]; })); }
  }
  // 薪。奥に太い1本、手前に2本を交差させ、鉄の薪台が支える
  function logs(c, S, G, lit, R) {
    const w = S.burnt ? S('coal') : S('bark'), k = S('oak'), I = S('iron'), g = S('brass'), ink = S.line('wood'), mi = S.line('metal'), log = (x0, y0, x1, y1, r, end) => { const a = Math.atan2(y1 - y0, x1 - x0), l = Math.hypot(x1 - x0, y1 - y0); c.save(); c.translate(x0, y0); c.rotate(a); const q = pathOf(p => { p.moveTo(0, -r); for (let i = 1; i <= 6; i++) p.lineTo(l * i / 6, -r + R.pm(1.1)); p.lineTo(l, r); for (let i = 5; i >= 0; i--) p.lineTo(l * i / 6, r + R.pm(1)); p.closePath(); }); if (S.lw) stroke(c, q, ink, S.lw); fill(c, q, lin(c, 0, -r, 0, r, at(w, lit ? 3.4 : 4), at(w, 2.4), at(w, .9))); clip(c, q, () => { for (let i = 0; i < 12; i++) { const y = R.pm(r), x = R.in(0, l); line(c, [[x, y], [x + R.in(6, 18), y + R.pm(1.4)]], alpha(at(w, y < 0 ? .8 : 0), .6), 1.1); } if (lit) { c.fillStyle = lin(c, 0, 0, 0, r, '#ff7a2600', '#ff7a26d8'); c.fillRect(0, 0, l, r); for (let i = 0; i < 7; i++) { const x = R.in(4, l - 6); line(c, [[x, r * R.in(-.1, .8)], [x + R.in(3, 9), r * R.in(.1, .9)]], R.pick(['#ffd05c', '#ff9a2e']), R.in(.8, 1.8)); } } }); const e = end > 0 ? l : 0; el(c, e, 0, r * .52, r, lit ? '#e88a4a' : at(k, 4.2), ink, 1.6); for (const u of [.7, .42, .18]) el(c, e, 0, r * .52 * u, r * u, null, alpha(at(k, lit ? .8 : 1.6), .8), .9); if (!lit && !S.pale && !S.stone && !S.ice) el(c, e, r * .3, r * .3, r * .5, alpha('#1d151f', .35)); c.restore(); };
    log(-38, -15, 36, -16, 7.6, 1); log(36, -8, -32, -13, 7, 1); log(-36, -7, 38, -11, 6.6, -1); log(-20, -25, 25, -20, 6, 1);
    for (const x of [-42, 42]) { line(c, [[x, 0], [x, -30]], mi, 6.6); line(c, [[x - .6, -1], [x - .6, -29]], at(I, 3), 3); line(c, [[x - 7, 1], [x, -5], [x + 7, 1]], mi, 5.4, true); line(c, [[x - 7, .6], [x, -5.4], [x + 7, .6]], at(I, 2.7), 2.4, true); el(c, x, -33, 5.2, 5.2, lin(c, x - 4, -37, x + 4, -29, at(g, 5), at(g, 3.2), at(g, 1.5)), mi, 1.8); el(c, x - 1.6, -34.8, 1.5, 1.2, '#ffffffd8'); } line(c, [[-42, -9], [42, -9]], mi, 4.4); line(c, [[-41, -9.6], [41, -9.6]], at(I, lit ? 3.8 : 2.8), 1.9); void G;
  }
  function live(c, G, o = {}) {
    const S = M.skin(o), st = V.words(o.state), lit = isLit(st), t = (o.calm ? 2 : o.t || 0) + G.phase; if (S.ice) return V.twinkle(c, [[-70, -160, 8], [44, -160, 7], [30, -76, 7], [-26, -20, 6]], t, o.calm);
    if (!lit) { if (!S.pale && !S.stone && !o.calm && (o.since ?? 9) < 5) { const k = 1 - (o.since || 0) / 5; clip(c, MOUTH, () => { for (let i = 0; i < 3; i++) V.smoke(c, -20 + i * 19, -24, [58, 70, 52][i], 5.4, t, i, .36 * k); }); } return; }
    const e = 1 - (1 - min(1, (o.since ?? 9) / .6)) ** 3; clip(c, MOUTH, () => {
      c.save(); c.globalCompositeOperation = 'lighter'; const q = c.createRadialGradient(0, -26, 6, 0, -30, 68); q.addColorStop(0, alpha('#ffa040', .52 + .07 * sin(t * 6.1) + .04 * sin(t * 11.3))); q.addColorStop(1, alpha('#ff5a1c', 0)); c.fillStyle = q; c.fillRect(-60, -100, 120, 100); c.restore();
      const F = [[-31, .8, 34], [30, .86, 38], [-16, 1.05, 54], [17, 1, 49], [1, 1.24, 66]]; F.forEach(([x, w, h], i) => V.flame(c, x, -12 - (i > 1 ? 4 : 0), 30 * w, h * e, t * .84, i * 2.1, { calm: o.calm, ink: .36 }));
      for (const [x, w, h, s] of [[-27, 1.1, 17, 7], [25, 1.05, 19, 13], [-9, 1.3, 24, 9], [11, 1.2, 20, 11]]) V.flame(c, x, -2, 24 * w, h * e, t, s, { calm: o.calm, ink: 0, cols: ['#ff7a24', '#ffa032', '#ffc648', '#ffe683', '#fff8d0'] });
      if (!o.calm) V.sparks(c, 0, -24, 60, 72, t, 10, 5);
    });
  }
  const lights = (G, o = {}) => { const st = V.words(o.state); if (!isLit(st)) return []; const t = o.t || 0; return [{ x: 0, y: -32, r: 150 * (1 + .035 * sin(t * 6.1) + .025 * sin(t * 11.3)), col: '#ff9d4a', al: .46 }]; };
  const anchors = () => ({ wood: [0, -18], mouth: [0, -40], shelf: [0, -158], key: [0, -101] });
  V.add({ id: 'fireplace', name: '暖炉', size: [190, 168], shape: shapeOf, draw, live, lights, anchors, face: [0, -127, { k: 1.1, gap: 13 }], box: G => G.box, states: { lit: '燃えている', normal: '火が消えた', pale: '言葉を失った', ice: '凍った', stone: '石になった' } }, {
    takes: V.skins([V.own('pale'), V.own('stone'), V.own('ice'), V.own('wet')], [['lit', s => s.fire, ['fire']], ['bloom', s => s.flower, ['flower']], ['vine', s => s.vine || s.plant, ['vine']]]),
    hit: 'wood', why: '背景の金の柱のあいだに収まる幅。炉棚は大人の胸の高さ'
  });
})(ObjectArt);
;

/* ==== art/hooks.js ==== */
/* 壁の鉤（大広間）。左右の六枚の旗と同じ梁・黒い留め具・金の輪のあいだに、旗のない鉤が1つだけ残っている。
   壁には、長いあいだ旗が掛かっていた形に、日に焼けていない石の色が残る。絵だけで「ここに七枚目があった」と読める。 */
(A => {
  'use strict';
  const V = A.vivid, M = A.matter, { rng, lerp, mix, alpha, pathOf, fill, stroke, clip, TAU } = A, { el, line, shape, at, lin } = M, { sin, cos, PI, max, min } = Math;
  const UP = -21, HOOK = [[0, -76], [0, -68], [-8, -61], [-14, -49], [-9.5, -36], [2, -31], [14, -37], [15.4, -48]], shapeOf = A.memo(seed => ({ seed, phase: 0, box: { x0: -48, x1: 46, y0: -122, y1: 14 } }));
  function draw(c, G, o = {}) {
    const S = M.skin(o), st = V.words(o.state), g = S('brass'), I = S('iron'), ink = S.line('metal'), R = rng(3, 5401), { lod } = S, W = 5.4;
    // 旗の跡。上は梁の影、下は腰板のうしろへ消える
    const mark = shape([[-39, -80], [39, -80], [39, 9], [-39, 9]]); fill(c, mark, lin(c, 0, -80, 0, 9, alpha('#fff0cc', S.stone ? .1 : .3), alpha('#fff0cc', S.stone ? .04 : .17)));
    if (lod) { for (const d of [-1, 1]) { line(c, [[d * 39, -78], [d * 39 + d * R.pm(.6), -40], [d * 39, 8]], alpha('#3d2230', .38), 1.7); line(c, [[d * 37.6, -78], [d * 37.6, 8]], alpha('#fff4d8', .4), 1); } for (let i = 0; i < 26; i++) { const d = i % 2 ? 1 : -1, y = R.in(-78, 6), x = d * R.in(39, 45); el(c, x, y, R.in(.8, 2.6), R.in(.4, 1), alpha('#4a2c34', .3)); } line(c, [[-39, -79], [39, -79]], alpha('#3d2230', .5), 2.4); // 跡の外にだけ、ほこりと日焼け
      V.star4(c, 0, -12, 7, alpha('#8a5f52', .32)); }
    // 影。壁までの距離だけ右下へ
    c.save(); c.translate(6, 7); line(c, HOOK, alpha('#2a1626', .42), W + 1.6, true); el(c, 0, -66 + UP, 9, 9, null, alpha('#2a1626', .4), 4); c.restore(); c.save(); c.translate(0, UP);
    // 留め具。隣の旗と同じ黒い鉄。梁にまたがる
    { const q = pathOf(k => { k.moveTo(-8, -72); k.lineTo(-8, -88); k.bezierCurveTo(-8, -96, 8, -96, 8, -88); k.lineTo(8, -72); k.closePath(); }); stroke(c, q, ink, 2.4); fill(c, q, M.barrelLight(c, -8, 8, I, 'metal')); el(c, 0, -85, 2.6, 2.6, at(I, .5)); el(c, -.6, -85.7, 1.7, 1.7, at(I, 4.4)); }
    // 金の輪
    el(c, 0, -66, 8.4, 9.4, null, ink, 7); el(c, 0, -66, 8.4, 9.4, null, at(g, 2.4), 4); c.strokeStyle = at(g, 4.8); c.lineWidth = 1.5; c.beginPath(); c.ellipse(-.5, -66.6, 8.6, 9.6, 0, PI * .85, PI * 1.65); c.stroke(); c.restore();
    // 空の鉤。先に丸い玉
    line(c, HOOK, ink, W + 4.4, true); line(c, HOOK, at(g, 2.2), W + .6, true); line(c, HOOK.map(([x, y]) => [x - .9, y - .9]), at(g, 3.8), W * .56, true); line(c, HOOK.slice(1, 6).map(([x, y]) => [x - 1.7, y - 1.2]), alpha(at(g, 5), .95), 1.4, true); el(c, 15.4, -50, 5, 5, lin(c, 12, -54, 19, -46, at(g, 5), at(g, 3.3), at(g, 1.6)), ink, 1.9); el(c, 13.8, -51.8, 1.5, 1.2, '#ffffffe0');
    el(c, 0, -75.6, 4.2, 2.8, at(g, 3.4), ink, 1.5); if (lod && !S.pale && !S.stone) line(c, [[-4, -32.4], [2, -30.6], [7, -32]], alpha(at(g, 5), .85), 1.4, true); // 旗の輪でみがかれた底
    if (st.has('vine') || st.has('bloom')) V.ivy(c, S, [[4, -113], [-9, -90], [6, -70], [-12, -50], [4, -31]], R, { r: 5, bloom: st.has('bloom'), hang: 12 });
    if (S.hurt) line(c, [[-16, -54], [-8, -50], [-11, -45]], at(I, .3), 2);
    if (S.ice) { V.rime(c, R, [[-9, -112], [0, -116], [9, -112]], 4); V.rime(c, R, [[-9, -94], [0, -98], [9, -94]], 3); V.rime(c, R, [[-16, -48], [-9, -38], [2, -33], [13, -39]].map(([x, y]) => [x, y - 3]), 3.4); V.drips(c, [[-9, -35, 9, 1.5], [0, -29, 18, 2.4], [9, -33, 11, 1.8]]); }
  }
  function live(c, G, o = {}) { const S = M.skin(o), t = o.calm ? .9 : o.t || 0; if (S.pale || S.stone) return; const k = o.calm ? .5 : max(0, sin(t * 1.15)) ** 10; if (S.ice) V.twinkle(c, [[-12, -56, 7], [15, -56, 6]], t, o.calm); else if (k > .03) { V.puff(c, -13, -54, 12 * k, .6 * k); c.fillStyle = alpha('#fffbe0', k); c.fill(A.soft.starPath(-13, -54, 10 * (.5 + .5 * k), 4, .16)); } }
  V.add({ id: 'hooks', name: '壁の鉤', size: [74, 92], shape: shapeOf, draw, live, anchors: () => ({ hook: [-6, -40], ring: [0, -87] }), face: [1, -41, { k: .78, gap: 7, mouth: 8 }], box: G => G.box, states: { normal: 'なにも掛かっていない', ice: '凍った', stone: '石になった' } }, {
    takes: V.skins([V.own('pale'), V.own('stone'), V.own('ice'), V.own('wet')], [['bloom', s => s.flower, ['flower']], ['vine', s => s.vine || s.plant, ['vine']]]), hit: 'hook', why: '隣の旗と同じ太さの金具。いまの登録寸法のまま'
  });
})(ObjectArt);
;

/* ==== art/fluff.js ==== */
/* ふわふわの綿毛（ノア村）。1つの大きなタンポポの種。種・細い柄・放射状の毛・毛の先の細かい枝。
   毛は1本ずつ、根もとより先が遅れてなびく。明るい空や石畳の上でも読めるよう、毛の外側に青紫の細い線を置く。
   ぬれると毛が束になって垂れ、凍ると霜の羽根が開く。燃えた後は柄と短い毛だけが残る。 */
(A => {
  'use strict';
  const V = A.vivid, M = A.matter, { rng, lerp, mix, alpha, pathOf, fill, stroke, TAU } = A, { el, line, at, lin } = M, { sin, cos, PI, max, min, abs } = Math, HUB = [0, -29], N = 46;
  const shapeOf = A.memo(seed => { const R = rng(seed, 5501); return { seed, phase: seed, hair: Array.from({ length: N }, (_, i) => { const in2 = i >= 27, m = in2 ? N - 27 : 27, u = (in2 ? i - 27 : i) / (m - 1); return { a: lerp(-2.62, 2.62, u) + R.pm(in2 ? .12 : .05), l: in2 ? 27 * R.in(.42, .74) : 27 * R.in(.9, 1.06), b: R.pm(.12), k: i % 2, front: in2 }; }), box: { x0: -44, x1: 44, y0: -72, y1: 30 } }; });
  const isLive = st => !['ice', 'stone', 'pale'].some(k => st.has(k));
  function body(c, S, G, st, t, mv) {
    const wet = S.wet && !S.ice, burnt = S.burnt, pp = S('paper'), ink = S.stone ? S.line('stone') : S.pale ? '#8f8ab0' : burnt ? '#241a22' : '#4f5a8e', sway = mv * sin(t * 1.4 + G.phase) * .2, [x0, y0] = HUB; c.save(); c.rotate(sway * .6); c.lineCap = 'round';
    const white = S.stone ? at(pp, 4.2) : burnt ? '#6a5a5e' : S.ice ? '#eefcff' : wet ? '#e6eaf6' : '#ffffff', shade = S.stone ? at(pp, 2) : S.ice ? '#8cc8ea' : S.pale ? '#c4c0d8' : '#a9b0dc';
    // 柄と種。綿の重心より下にあって、おもりになる
    const stem = [[0, 2], [-2.4, -12], HUB]; line(c, stem, S.stone ? ink : '#4a2638', 3.6, true); line(c, stem, at(S('ochre'), 4), 1.6, true);
    // 綿のまとまり。球の明暗をつけて、奥ゆきを出す
    if (!wet && !burnt) { const r = 28, g = c.createRadialGradient(x0 - 8, y0 - 10, 2, x0, y0, r); g.addColorStop(0, alpha(white, .95)); g.addColorStop(.5, alpha(mix(white, shade, .3), .72)); g.addColorStop(.86, alpha(shade, .42)); g.addColorStop(1, alpha(shade, 0)); el(c, x0, y0, r, r, g); }
    const layer = front => {
      const dark = new Path2D, hair = new Path2D, twig = new Path2D, tips = [];
      G.hair.forEach((h, i) => {
        if (h.front !== front || burnt && i % 3 || S.hurt && h.a > .3 && h.a < 1.7 && i % 5) return; /* 傷つくと、右上の毛がごっそり抜ける */ const lag = mv * sin(t * 1.4 + G.phase - .7 + i * .06) * .12 + mv * sin(t * 3.1 + i * .9) * .025; let a = h.a, l = burnt ? h.l * .4 : h.l, x, y, mx, my, a1;
        if (wet) { const g = Math.round(h.a / .52) * .52, sd = Math.sign(g || h.b || 1); a = g * .62 + h.a * .06; mx = x0 + sin(a) * l * .5; my = y0 - cos(a) * l * .3; x = mx + sd * l * .26 + sin(g) * 3; y = my + l * (.42 + abs(g) * .1) + lag * 20; a1 = PI - sd * .3; } // 束になって垂れる
        else { a1 = a + h.b + lag; mx = x0 + sin(a) * l * .55; my = y0 - cos(a) * l * .55; x = mx + sin(a1) * l * .5; y = my - cos(a1) * l * .5; }
        hair.moveTo(x0, y0); hair.quadraticCurveTo(mx, my, x, y); void dark; tips.push([x, y, a1, h.k, i]);
        if (S.lod && !wet && !burnt) for (let j = 1; j < 5; j++) { const u = .44 + j * .14, px = (1 - u) ** 2 * x0 + 2 * u * (1 - u) * mx + u * u * x, py = (1 - u) ** 2 * y0 + 2 * u * (1 - u) * my + u * u * y, r = (front ? 1.8 : 2.3) + j * .55; for (const d of [-1, 1]) { twig.moveTo(px, py); twig.lineTo(px + sin(a1 + d * .62) * r, py - cos(a1 + d * .62) * r); } }
      });
      stroke(c, hair, alpha(ink, wet ? .85 : front ? .3 : .5), wet ? 2.8 : 2); if (S.lod) stroke(c, twig, alpha(ink, front ? .14 : .26), 1.4); stroke(c, hair, white, wet ? 1.4 : .95); if (S.lod) stroke(c, twig, alpha(white, .94), .6);
      // 毛の先。放射状に開いた細い綿毛
      const out = new Path2D, star = new Path2D; for (const [x, y, a, k, i] of tips) { if (burnt) { el(c, x, y, 1, 1, i % 6 ? '#4a3a40' : '#ff8a3c'); continue; } if (wet) { if (i % 3 === 0) V.drop(c, x, y + 3, 1.8); continue; } V.puff(c, x, y, (S.lod ? 5.2 : 6) + k, S.stone || S.pale ? .5 : .85); for (let j = 0; j < 7; j++) { const e = a - 1.5 + j * .5, r = 3.6 + (j % 2) * 1.1 + k * .4; star.moveTo(x, y); star.lineTo(x + sin(e) * r, y - cos(e) * r); } }
      if (!wet && !burnt) { stroke(c, star, alpha(ink, front ? .24 : .52), 1.6); stroke(c, star, white, .75); } void out; return tips;
    };
    const tips = layer(false); layer(true); if (S.hurt) for (const [x, y, a] of [[31, -46, .9], [36, -34, 1.9], [27, -57, .3]]) { const p = new Path2D; for (let j = -2; j < 3; j++) { p.moveTo(x, y); p.lineTo(x + sin(a + j * .5) * 5, y - cos(a + j * .5) * 5); } stroke(c, p, alpha(ink, .5), 1.7); stroke(c, p, white, .8); }
    // 光の当たる側と、陰になる側
    if (!wet && !burnt && S.lod) { const g = c.createLinearGradient(x0 - 16, y0 - 22, x0 + 18, y0 + 24); g.addColorStop(0, alpha('#fffbe8', .3)); g.addColorStop(.45, alpha('#fffbe8', 0)); g.addColorStop(1, alpha(S.stone ? '#5d586e' : '#6a6cb4', .3)); c.save(); c.globalCompositeOperation = 'source-atop'; c.restore(); el(c, x0, y0, 23, 23, g); }
    el(c, x0, y0, 3.4, 3, at(S('ochre'), 4.4), S.stone ? ink : '#5a3040', 1.1); if (S.lod) for (let i = 0; i < 5; i++) el(c, x0 + cos(i * 1.26) * 1.8, y0 + sin(i * 1.26) * 1.5, .6, .6, at(S('ochre'), 2.2));
    c.save(); c.translate(0, 8); const seed = pathOf(p => { p.moveTo(0, -8); p.bezierCurveTo(5.8, -4, 4.8, 6, 0, 13); p.bezierCurveTo(-4.8, 6, -5.8, -4, 0, -8); p.closePath(); }), k = S('oak'); stroke(c, seed, S.stone ? ink : '#3a1a2b', 2.4); fill(c, seed, lin(c, -4, 0, 4, 0, at(k, 4.3), at(k, 2.7), at(k, 1.1))); if (S.lod) { line(c, [[-1.5, -4], [-1.9, 3], [-.6, 10]], alpha(at(k, .5), .75), .8, true); line(c, [[1.6, -4], [2.1, 3], [.6, 10]], alpha(at(k, .5), .75), .8, true); el(c, -2.4, -.6, .8, 2.4, alpha('#fff3c8', .9), null, 0, .1); } c.restore();
    if (st.has('vine') || st.has('bloom')) { const b = st.has('bloom'); for (const [x, y, a] of [[-6, -2, -1.2], [5, -6, 1.1], [-5, 7, -2]]) V.leaf(c, S, x, y, 4.6, a); if (b) for (const [x, y, i] of [[-15, -36, 0], [3, -48, 2], [16, -30, 1], [-3, -20, 3], [-6, -4, 1]]) V.bloom(c, x, y, 4.8, i, S); }
    if (S.ice) { const R = rng(G.seed, 5502); for (const [x, y, a, , i] of tips) if (i % 2 === 0) { c.save(); c.translate(x, y); c.rotate(a); c.fillStyle = '#ffffff'; c.strokeStyle = alpha('#3f8fc4', .75); c.lineWidth = .8; c.beginPath(); c.moveTo(0, -9 - R() * 4); c.lineTo(2, -1); c.lineTo(0, 3); c.lineTo(-2, -1); c.closePath(); c.stroke(); c.fill(); c.restore(); } V.drips(c, [[0, 19, 9, 1.8], [-3, 15, 5, 1.2]]); }
    c.restore();
  }
  function draw(c, G, o = {}) { const S = M.skin(o), st = V.words(o.state), probe = o.cache === false && o.shadow === false; if (probe) { el(c, ...HUB, 28, 28, '#ffffff'); body(c, S, G, st, 0, 0); } else if (!isLive(st) || o.still) body(c, S, G, st, 0, 0); }
  function live(c, G, o = {}) {
    const S = M.skin(o), st = V.words(o.state), t = o.t || 0; if (isLive(st)) body(c, S, G, st, t, o.calm ? 0 : S.wet ? .4 : 1); if (S.ice) return V.twinkle(c, [[-18, -48, 7], [17, -51, 6], [24, -26, 5]], t, o.calm); if (o.calm || !isLive(st) || S.wet || S.burnt) return;
    // はぐれた小さな綿毛。上へ流れて消える
    for (let i = 0; i < 4; i++) { const k = (t * .13 + i * .25) % 1, x = sin(t * .7 + i * 2.1) * 9 + (i - 1.5) * 15 + k * 12, y = -34 - k * 30, z = sin(k * PI) * 1.05, a = sin(t * 1.3 + i) * .5; if (z < .1) continue; c.save(); c.translate(x, y); c.rotate(a); c.scale(z, z); c.globalAlpha *= min(1, z * 1.3); const p = new Path2D; for (let j = 0; j < 5; j++) { const b = -1 + j * .5; p.moveTo(0, 0); p.lineTo(sin(b) * 5, -cos(b) * 5); } p.moveTo(0, 0); p.lineTo(0, 4); stroke(c, p, '#5a6494b0', 1.7); stroke(c, p, '#ffffff', .8); el(c, 0, 4.4, .9, 1.4, '#7b4a34'); c.restore(); }
  }
  V.add({ id: 'fluff', name: 'わたげ', size: [56, 50], shape: shapeOf, draw, live, anchors: () => ({ hub: HUB, tuft: [0, -31] }), face: [0, -29, { k: 1, gap: 8, mouth: 8 }], faceLive: 1, box: G => G.box, states: { normal: 'なびいている', wet: 'ぬれて垂れた', burnt: '焼けた', ice: '霜の羽根になった', stone: '石になった' } }, {
    takes: V.skins([V.own('pale'), V.own('stone'), V.own('burnt'), V.own('ice'), V.own('wet')], [['bloom', s => s.flower, ['flower']], ['vine', s => s.vine || s.plant, ['vine']]]), hit: 'tuft', why: '人の顔ほどの大きさの、ふしぎな綿毛。いまの登録寸法のまま'
  });
})(ObjectArt);
;

/* ==== art/bubble.js ==== */
/* シャボン玉（ノア村）。薄い膜だけでできた球。色は膜の厚みで決まり、上は薄く、下へ流れて帯がまわる。
   窓の映り込みは、手前の面（左上）と奥の面（右下、逆さ）の2つ。明るい背景では青紫の細いふち、暗い背景では虹色が形を伝える。
   凍ると膜に羽根状の霜がのび、動きが止まる。石になると厚みのある玉になる。 */
(A => {
  'use strict';
  const V = A.vivid, M = A.matter, { rng, clamp, lerp, mix, alpha, ramp, pathOf, fill, stroke, clip, TAU } = A, { el, line, at, lin } = M, { sin, cos, PI, max, min, pow, floor } = Math, CX = 0, CY = -26, RAD = 25;
  const FILM = ['#ff9be4', '#ffc48a', '#fff08f', '#8ff5c0', '#6fdcff', '#8fa4ff', '#d58cff', '#ff9be4'], film = v => { const u = ((v % 1) + 1) % 1 * 7; return mix(FILM[floor(u)], FILM[floor(u) + 1], u - floor(u)); };
  const shapeOf = A.memo(seed => ({ seed, phase: seed * 1.3, box: { x0: -36, x1: 36, y0: -62, y1: 14 } })), isLive = st => !['ice', 'stone', 'pale'].some(k => st.has(k));
  function orb(c, S, G, st, t, mv) {
    const wob = mv * .035, sx = 1 + sin(t * 2.6 + G.phase) * wob, sy = 1 - sin(t * 2.6 + G.phase) * wob + (S.wet && !S.ice ? .05 : 0), r = RAD, turn = t * .11 * (mv ? 1 : 0) + .1; c.save(); c.translate(CX, CY); c.rotate(sin(t * .9) * .1 * mv); c.scale(sx, sy);
    const leaves = () => { if (st.has('vine') || st.has('bloom')) V.ivy(c, S, V.arc(0, -13, 25, 8, PI * .98, PI * .02, 8), rng(4, 2), { r: 4.6, bloom: st.has('bloom'), hang: 8 }); };
    const disc = pathOf(p => p.arc(0, 0, r, 0, TAU));
    if (S.stone) { const s = S('stone'); stroke(c, disc, S.line('stone'), 2.4); const g = c.createRadialGradient(-9, -10, 2, 0, 0, r * 1.05); g.addColorStop(0, at(s, 5)); g.addColorStop(.5, at(s, 3.3)); g.addColorStop(1, at(s, 1.2)); fill(c, disc, g); clip(c, disc, () => { V.grain(c, rng(3, 1), { x0: -r, x1: r, y0: -r, y1: r }, 60, [alpha(at(s, 5), .5), alpha(at(s, .6), .35)], 1.2); for (let i = 0; i < 4; i++) line(c, V.arc(0, -r + 12 + i * 10, r, 5, PI, 0, 10), alpha(at(s, 1), .35), 1.2, true); }); if (S.hurt) M.crack(c, rng(3, 2), 2, -22, 8, 14, 2.6, s); c.restore(); leaves(); return; }
    // ふちほど濃い膜。中は向こうが透ける
    const pale = S.pale, g = c.createRadialGradient(-4, -5, r * .2, 0, 0, r); g.addColorStop(0, alpha('#ffffff', .07)); g.addColorStop(.62, alpha(pale ? '#e6e2f2' : '#c9e8ff', .16)); g.addColorStop(.86, alpha(pale ? '#d4cfe8' : '#b9b4ff', .36)); g.addColorStop(1, alpha(pale ? '#ffffff' : '#f3d2ff', .62)); fill(c, disc, g);
    clip(c, disc, () => {
      c.lineCap = 'butt'; const rings = [[r - 1.8, 4, .95, 0], [r - 5.4, 4.4, .56, .2], [r - 9.4, 4.8, .29, .43], [r - 13.6, 5, .13, .66]], n = S.lod > 1 ? 24 : 16;
      if (!pale) for (const [q, w, a, o] of rings) { const hue = b => film((1 + sin(b)) * .34 + sin(b * 2 + t * .8 * (mv ? 1 : 0) + o * 5) * .1 + o - turn * 2.4), al = b => a * (.72 + .28 * sin(b * 3 + o * 9 + turn * 6)); c.lineWidth = w; if (c.createConicGradient) { const z = c.createConicGradient(0, 0, 0); for (let i = 0; i <= n; i++) z.addColorStop(i / n, alpha(hue(i / n * TAU), clamp(al(i / n * TAU), 0, 1))); c.strokeStyle = z; c.beginPath(); c.arc(0, 0, q, 0, TAU); c.stroke(); } else for (let i = 0; i < n; i++) { const b = i / n * TAU; c.strokeStyle = hue(b); c.globalAlpha = al(b); c.beginPath(); c.arc(0, 0, q, b, b + TAU / n + .004); c.stroke(); } } c.globalAlpha = 1;
      // 膜の中を流れる色の筋
      if (S.lod && !pale && !S.ice) for (let i = 0; i < 3; i++) { const k = (i / 3 + t * .07 * (mv ? 1 : 0)) % 1, y = lerp(-r, r, k), q = []; for (let j = 0; j <= 10; j++) { const x = lerp(-r, r, j / 10); q.push([x, y + sin(j * .7 + t * 1.1 * (mv ? 1 : 0) + i * 2) * 4 + (x * x) / r * .18]); } line(c, q, alpha(film(k * 1.4 + i * .3), .34 * sin(k * PI)), 4.4, true); line(c, q.map(([x, v]) => [x, v + 3.4]), alpha(film(k * 1.4 + i * .3 + .22), .28 * sin(k * PI)), 3, true); }
      // 窓。球に沿って曲がる4枚の硝子
      const pane = (ox, oy, k, a, f) => { c.save(); c.translate(ox, oy); c.scale(k, k * f); c.rotate(-.42); const w = pathOf(p => { p.moveTo(-7, -4.6); p.quadraticCurveTo(0, -8.4, 7.4, -5.4); p.quadraticCurveTo(8, 0, 6.6, 5); p.quadraticCurveTo(0, 2.6, -6.4, 5.4); p.quadraticCurveTo(-8, .4, -7, -4.6); p.closePath(); }); fill(c, w, lin(c, -6, -6, 6, 6, alpha('#ffffff', a), alpha('#ffffff', a * .5))); c.globalCompositeOperation = 'source-over'; line(c, [[-.2, -7], [.2, 4]], alpha('#8f9fd8', a * .75), 1.2); line(c, [[-7.4, .2], [7.6, -.6]], alpha('#8f9fd8', a * .75), 1.2); c.restore(); }; pane(-9.4, -10, .96, .82, 1); pane(10.4, 12, .6, .45, -1);
      line(c, V.arc(0, 0, r - 3.4, r - 3.4, PI * .16, PI * .44, 10), alpha('#ffffff', .75), 1.7, true); line(c, V.arc(0, 0, r - 3, r - 3, PI * 1.62, PI * 1.8, 8), alpha('#ffffff', .8), 1.5, true);
    });
    if (S.ice) frost(c, S, G, r);
    if (S.hurt) { const q = [[4, -24], [9, -17], [5, -12], [13, -6], [10, 0]]; line(c, q, alpha('#4d4a96', .85), 3); line(c, q, '#ffffff', 1.4); for (const [a, b] of [[[9, -17], [16, -15]], [[13, -6], [20, -8]], [[5, -12], [-1, -9]]]) { line(c, [a, b], alpha('#4d4a96', .7), 2); line(c, [a, b], '#ffffff', .9); } } // 膜にひびのようなしわ
    stroke(c, disc, alpha(S.ice ? '#2f78b4' : pale ? '#8a84ac' : '#4d4a96', S.ice ? .95 : .84), S.ice ? 2 : 1.5); c.save(); c.scale(.965, .965); stroke(c, disc, alpha('#ffffff', S.ice ? .9 : .5), .9); c.restore();
    if (S.wet && !S.ice) { V.drop(c, -5, r + 2, 2.6); V.drop(c, 4, r + 4 + (mv ? (t * 1.3 % 1) * 5 : 2), 2.2); V.drop(c, 14, r - 6, 1.8); }
    c.restore();
    leaves();
  }
  // 霜の羽根。ふちから内へ枝分かれして伸びる
  function frost(c, S, G, r) {
    const R = rng(G.seed, 5601), main = new Path2D, fine = new Path2D; clip(c, pathOf(p => p.arc(0, 0, r, 0, TAU)), () => {
      const g = c.createLinearGradient(0, -r, 0, r); g.addColorStop(0, alpha('#e8fbff', .2)); g.addColorStop(1, alpha('#7cc4ea', .62)); c.fillStyle = g; c.fillRect(-r, -r, r * 2, r * 2);
      // [根もとの角度, 伸びる向き, 曲がり, 長さ]。小枝は中ほどがいちばん長く、先へいくほど細かい
      for (const [a, b0, bend, l] of [[.62, -.62, .95, 46], [.36, -.42, -1.05, 41], [.98, -.18, -.95, 30], [1.42, .34, .8, 20], [-.16, -1.05, -.7, 18], [.5, -.5, .1, 24]]) { let x = cos(a * PI) * r, y = sin(a * PI) * r, b = b0 * PI; const m = 13; main.moveTo(x, y); for (let j = 1; j <= m; j++) { b += bend / m; x += cos(b) * l / m; y += sin(b) * l / m; main.lineTo(x, y); const z = sin(min(1, j / m + .06) * PI) ** .8 * l * .17; for (const d of [-1, 1]) { const e = b + d * .72, X = x + cos(e) * z, Y = y + sin(e) * z; fine.moveTo(x, y); fine.quadraticCurveTo(x + cos(e + d * .2) * z * .5, y + sin(e + d * .2) * z * .5, X, Y); if (z > 3.4) for (const f of [.42, .72]) for (const g of [-1, 1]) { const u = x + (X - x) * f, v = y + (Y - y) * f; fine.moveTo(u, v); fine.lineTo(u + cos(e + g * .8) * z * .2, v + sin(e + g * .8) * z * .2); } } } }
      stroke(c, main, alpha('#2f86c0', .6), 2.2); stroke(c, fine, alpha('#2f86c0', .3), 1.5); stroke(c, main, '#ffffff', 1.3); stroke(c, fine, alpha('#ffffff', .95), .75); el(c, -8, -13, 7, 3, alpha('#ffffff', .8), null, 0, -.6);
    }); V.drips(c, [[-6, r - 1.6, 8, 1.7], [0, r - .6, 13, 2.3], [7, r - 1.8, 7, 1.6]]);
  }
  function draw(c, G, o = {}) { const S = M.skin(o), st = V.words(o.state), probe = o.cache === false && o.shadow === false; if (probe) el(c, CX, CY, RAD + 1, RAD + 1, '#ffffff'); else if (!isLive(st) || o.still) orb(c, S, G, st, 1, 0); }
  function live(c, G, o = {}) {
    const S = M.skin(o), st = V.words(o.state), t = o.t || 0; if (isLive(st)) orb(c, S, G, st, o.calm ? 1 : t + G.phase, o.calm ? 0 : 1); if (S.ice) return V.twinkle(c, [[14, -42, 7], [-18, -18, 6]], t, o.calm); if (S.stone || S.pale) return;
    const k = o.calm ? .6 : .55 + .45 * sin(t * 1.9); c.fillStyle = '#ffffff'; c.fill(A.soft.starPath(14.5, -42.5, 7.6 * (.55 + .45 * k), 4, .17)); if (o.calm) return; // きらめき
    for (let i = 0; i < 3; i++) { const u = (t * .22 + i / 3) % 1, x = (i - 1) * 20 + sin(t * 1.5 + i * 2) * 4, y = -20 - u * 40, r = (2 + i * .7) * min(1, u * 5) * (u > .92 ? 0 : 1); if (r > .2) { el(c, x, y, r, r, alpha('#e4f4ff', .35), alpha('#6a68b4', .7), .8); c.strokeStyle = film(u * 2 + i * .3); c.lineWidth = .7; c.beginPath(); c.arc(x, y, r * .8, 0, TAU); c.stroke(); el(c, x - r * .35, y - r * .35, r * .3, r * .25, '#ffffff'); } } // 小さな玉
  }
  V.add({ id: 'bubble', name: 'シャボン玉', size: [54, 54], shape: shapeOf, draw, live, anchors: () => ({ center: [CX, CY] }), face: [0, -24, { k: 1, gap: 8, mouth: 8 }], faceLive: 1, box: G => G.box, states: { normal: '虹色がまわる', wet: 'しずくで重い', ice: '霜の羽根', stone: '石の玉', pale: '言葉を失った' } }, {
    takes: V.skins([V.own('pale'), V.own('stone'), V.own('ice'), V.own('wet')], [['bloom', s => s.flower, ['flower']], ['vine', s => s.vine || s.plant, ['vine']]]), hit: 'center', why: '人の顔ほどの大きさ。いまの登録寸法のまま'
  });
})(ObjectArt);
;

/* ==== art/nest.js ==== */
/* 紙の巣（遺跡の奥）。大紙魚リブラが、かじったページを集めて作った寝床。
   まるくくぼんだ器の形。ふちのかじり跡、折れた角、読めない文字、挿絵の切れはし、しおりのひもで「本だった物」と分かる。
   リブラがこの上に重なっても位置が分かるよう、左右に大きくはみ出した紙と、床に散った切れはしを置く。 */
(A => {
  'use strict';
  const V = A.vivid, M = A.matter, { rng, clamp, lerp, mix, alpha, pathOf, fill, stroke, clip, smooth, TAU } = A, { el, line, shape, at, lin } = M, { sin, cos, PI, max, min, abs, hypot } = Math;
  const RIM = { x: 0, y: -25, rx: 57, ry: 13 };
  const shapeOf = A.memo(seed => { const R = rng(seed, 5701), front = [], back = [], floor = [];
    for (let i = 0; i < 9; i++) { const u = i / 8, a = PI + u * PI; back.push({ x: cos(a) * 52, y: -27 + sin(a) * 11, w: R.in(23, 31), h: R.in(17, 23), r: lerp(-.8, .8, u) + R.pm(.2), s: R.int?.(0, 999) ?? i * 71 + 3, v: 3 - abs(u - .4) * .8 }); }
    for (let row = 0; row < 3; row++) { const n = 8 - (row === 0 ? 1 : 0); for (let i = 0; i < n; i++) { const u = (i + (row % 2 ? .1 : .5)) / n, a = PI - u * PI, k = [.86, 1.03, 1.06][row]; front.push({ x: cos(a) * 57 * k, y: [-3, -11, -20][row] + sin(a) * [6, 9, 10][row], w: R.in(25, 33), h: R.in(15, 19), r: lerp(.42, -.42, u) + R.pm(.26), s: i * 37 + row * 211 + 5, v: [2.7, 3.4, 4.1][row] + (.42 - u) * 1.5 + R.pm(.25), row }); } }
    for (const [x, y, w, r] of [[-88, 2, 19, .3], [-79, 10, 15, -.5], [86, 6, 20, -.24], [73, 13, 14, .5], [-30, 14, 13, .15], [97, -3, 12, .8]]) floor.push({ x, y, w, h: w * .62, r, s: (x * 7 | 0) + 900, v: 3.6 });
    return { seed, front, back, floor, phase: 1, box: { x0: -116, x1: 116, y0: -76, y1: 30 } }; });
  // 紙片1枚。かじり跡・折れた角・文字の列
  function scrap(c, S, q, o = {}) {
    const R = rng(q.s + 17, 5702), { w, h } = q, kind = (q.s % 7 + 7) % 7, base = S('paper'), cols = S.burnt || S.stone || S.pale ? base : kind % 3 === 1 ? base.map((k, i) => mix(k, ['#4a4068', '#6d6190', '#a298c0', '#cdc5e2', '#e9e4f6', '#ffffff'][i], .55)) : base, x0 = -w / 2, y0 = -h / 2, ink = S.line('paper'), bites = [[x0 + w * R.in(.2, .4), y0, R.in(2.2, 3.4)], [x0 + w * R.in(.6, .8), y0 + .4, R.in(1.8, 3)], [-x0, y0 + h * R.in(.4, .7), R.in(2, 3.2)]];
    c.save(); c.translate(q.x, q.y); c.rotate(q.r); if (o.flat) c.transform(1, 0, -.4, .62, 0, 0);
    const p = pathOf(k => { k.moveTo(x0, y0 + R.pm(1)); for (const [x, y, r] of bites.slice(0, 2)) { k.lineTo(x - r, y); k.arc(x - r * .3, y, r * .72, PI, 0, true); k.arc(x + r * .9, y, r * .6, PI, 0, true); } k.lineTo(-x0 - 5, y0); k.lineTo(-x0, y0 + 4.4); const [, by, br] = bites[2]; k.lineTo(-x0, by - br); k.arc(-x0, by, br * .8, -PI / 2, PI / 2, true); k.lineTo(-x0 - R.in(0, 2), -y0); for (let i = 1; i < 5; i++) k.lineTo(lerp(-x0, x0, i / 5), -y0 + R.pm(1.3)); k.lineTo(x0 + R.in(0, 2), -y0); k.closePath(); });
    c.save(); c.translate(1.6, 2.6); fill(c, p, alpha('#22142e', .34)); c.restore(); if (S.lw) stroke(c, p, ink, 1.9); fill(c, p, lin(c, x0, y0, x0 * .2, -y0, at(cols, q.v + .7), at(cols, q.v), at(cols, q.v - .9)));
    if (S.lod) { clip(c, p, () => { const tk = S.stone ? at(base, 1.4) : S.burnt ? '#1c1218' : ['#5b4a78', '#6a4a48', '#3f5a86'][q.s % 3] || '#5b4a78';
      if (kind === 2) { el(c, -w * .2, .6, h * .27, h * .27, alpha(S.stone || S.pale ? tk : '#5d8fc4', .5), alpha(tk, .8), .8); V.star4(c, -w * .2, .6, h * .2, S.stone || S.pale ? at(base, 5) : '#f3cc62'); for (let i = 0; i < 3; i++) line(c, [[w * .06, y0 + 4.4 + i * 3], [w * .36 - R() * 3, y0 + 4.4 + i * 3]], alpha(tk, .6), .95); } // 挿絵の切れはし
      else for (let y = y0 + 4; y < -y0 - 1.6; y += 2.9) { let x = x0 + 2.8; while (x < -x0 - 3.4) { const l = min(R.in(1.8, 5.4), -x0 - 3 - x); line(c, [[x, y], [x + l, y + R.pm(.2)]], alpha(tk, kind === 5 ? .85 : .58), 1); x += l + 1.5; } if (kind === 5 && y < y0 + 5) { line(c, [[x0 + 3, y + 1.8], [x0 + w * .6, y + 1.8]], alpha(S.stone || S.pale ? tk : '#b8433f', .7), .8); } }
      line(c, [[x0 + w * .52, y0], [x0 + w * .5, -y0]], alpha(at(cols, q.v - 1.6), .38), 1.1); line(c, [[x0 + w * .52 + 1, y0], [x0 + w * .5 + 1, -y0]], alpha('#ffffff', .4), .8); }); // 折り目
      const f = shape([[-x0 - 5, y0], [-x0, y0 + 4.4], [-x0 - 5.4, y0 + 5]]); stroke(c, f, alpha(ink, .8), 1); fill(c, f, at(cols, q.v + 1.1)); line(c, [[x0 + .8, -y0 - .8], [x0 + .8, y0 + 1]], alpha('#ffffff', .5), .8); }
    c.restore();
  }
  function draw(c, G, o = {}) {
    const S = M.skin(o), st = V.words(o.state), pp = S('paper'), ink = S.line('paper'), R = rng(G.seed, 5703); if (S.role !== 'none' && !S.up) { M.contact(c, S, 172, 3, 3, 15); if (S.ground !== false) G.floor.forEach(q => scrap(c, S, q, { flat: 1 })); }
    G.back.forEach(q => scrap(c, S, q));
    // くぼみ。体の重みで沈んだ底
    const hole = V.oval(RIM.x, RIM.y, RIM.rx - 3, RIM.ry), dark = S.pale ? '#b3aecb' : S.stone ? at(S('stone'), .5) : S.ice ? '#2c5f94' : '#2a1a34', mid = S.pale ? '#d6d2e6' : S.stone ? at(S('stone'), 1.6) : S.ice ? '#5fa6d0' : '#6e5068'; stroke(c, hole, ink, 2.4); fill(c, hole, lin(c, 0, RIM.y - 13, 0, RIM.y + 14, dark, mid)); clip(c, hole, () => { for (let i = 0; i < 9; i++) { const u = i / 8; scrap(c, S, { x: lerp(-46, 46, u), y: RIM.y + 5 + sin(u * PI) * 5, w: 24, h: 11, r: (u - .5) * .7 + R.pm(.2), s: 400 + i * 13, v: 1.8 - abs(u - .55) * .9 }); } c.fillStyle = lin(c, 0, RIM.y - 13, 0, RIM.y + 7, alpha(dark, .92), alpha(dark, 0)); c.fillRect(-64, RIM.y - 16, 128, 24); });
    // 手前の壁。下の段から重ねる
    const wall = pathOf(k => { k.moveTo(-60, -24); k.bezierCurveTo(-64, 4, -40, 9, 0, 9); k.bezierCurveTo(40, 9, 64, 4, 60, -24); k.bezierCurveTo(44, -10, -44, -10, -60, -24); k.closePath(); }); if (S.lw) stroke(c, wall, ink, S.lw); fill(c, wall, lin(c, 0, -20, 0, 9, at(pp, 2.2), at(pp, .7)));
    for (const row of [0, 1, 2]) { G.front.filter(q => q.row === row).sort((a, b) => abs(b.x + 10) - abs(a.x + 10)).forEach(q => scrap(c, S, q)); if (row === 1) ribbon(c, S); }
    c.fillStyle = 'transparent'; if (st.has('vine') || st.has('bloom')) V.ivy(c, S, V.arc(0, -22, 60, 16, PI * .98, PI * .02, 14), R, { r: 6, bloom: st.has('bloom'), hang: 14 });
    if (S.wet && !S.ice) for (const [x, y] of [[-40, -14], [-12, -4], [22, -8], [48, -16], [6, -16]]) V.drop(c, x, y, 2.6);
    if (S.burnt) for (let i = 0; i < 12; i++) el(c, R.pm(54), R.in(-24, 4), 1.4, 1.1, R.pick(['#ff8a3c', '#ffce5a', '#5a3a40']));
    if (S.ice) { // 霜は紙の上のふちに積もり、切れ目のある帯になる
      for (const [a, b, h] of [[.99, .8, 4.6], [.74, .5, 5.4], [.45, .3, 4.2], [.25, .01, 5]]) V.rime(c, R, V.arc(0, -29, 62, 10, PI * a, PI * b, 8), h); for (const [a, b, h] of [[1.04, 1.22, 4], [1.28, 1.52, 5], [1.58, 1.74, 3.8], [1.8, 1.96, 4.6]]) V.rime(c, R, V.arc(0, -34, 54, 13, PI * a, PI * b, 8), h);
      V.drips(c, Array.from({ length: 12 }, (_, i) => { const a = PI * (.93 - i * .078) + R.pm(.03); return [cos(a) * 60, -24 + sin(a) * 9.4, R.in(6, 21), R.in(1.4, 2.8)]; })); clip(c, hole, () => { for (let i = 0; i < 5; i++) { const x = -40 + i * 19 + R.pm(4), y = RIM.y + 8; line(c, [[x, y], [x + 5, y - 8], [x + 12, y - 12]], alpha('#ffffff', .6), .9, true); for (let j = 1; j < 4; j++) for (const d of [-1, 1]) line(c, [[x + j * 2.6, y - j * 3.2], [x + j * 2.6 + d * 3 + 2, y - j * 3.2 - 1.6 + d * .6]], alpha('#ffffff', .45), .7); } el(c, -20, RIM.y - 1, 22, 2.4, alpha('#ffffff', .28)); }); }
    if (S.hurt) M.crack(c, R, -8, -20, 10, 6, 3, pp);
  }
  // しおりのひもと、羽根ペンの折れた1本
  function ribbon(c, S) { const v = S('velvet'), ink = S.line('cloth') || S.line('wood'), q = [[30, -18], [37, -8], [33, 2], [41, 10], [38, 17]]; line(c, q, ink, 6.4, true); line(c, q, at(v, 3.4), 3.6, true); line(c, q.map(([x, y]) => [x - .9, y]), alpha(at(v, 4.8), .8), 1, true); const t = shape([[35.4, 15], [41, 17], [41, 24], [37.6, 21], [34, 23]]); stroke(c, t, ink, 1.8); fill(c, t, at(v, 3)); }
  function live(c, G, o = {}) {
    const S = M.skin(o), t = o.t || 0; if (S.ice) return V.twinkle(c, [[-44, -30, 8], [30, -36, 7], [56, -14, 6]], t, o.calm); if (S.stone || S.pale || S.burnt || S.wet) return;
    // かじり残しの文字が、くぼみから浮いてはほどける
    c.save(); c.textAlign = 'center'; for (let i = 0; i < 6; i++) { const k = o.calm ? .28 + i * .06 : (t * .11 + i / 6) % 1, x = (i - 2.5) * 16 + sin(t * .8 * (o.calm ? 0 : 1) + i * 2.3) * 5, y = -25 - k * 34, a = sin(min(1, k * 1.05) * PI); glyph(c, x, y, 2.3 + (i % 3) * .45, i, a); } c.restore();
  }
  // 本編の文字に見えないよう、線だけで作った「読めない字」
  const GLYPH = [[[-1, -1, 1, -1], [0, -1, 0, 1], [-1, .3, 1, .3]], [[-1, -1, -1, 1], [-1, 1, 1, 1], [1, 1, 1, -.4], [-1, -.2, .4, -.2]], [[0, -1.1, -1, 0], [-1, 0, 0, 1.1], [0, 1.1, 1, 0]], [[-1, -.8, 1, -.8], [1, -.8, -1, 1], [-1, 1, 1, 1]], [[0, -1, 0, 1], [0, -.6, 1, .1], [0, .2, -1, .9]], [[-1, -1, 0, 0], [1, -1, 0, 0], [0, 0, 0, 1.1]]];
  const glyph = (c, x, y, r, i, a) => { if (a < .03) return; V.puff(c, x, y, r * 2.6, a * .32); const p = pathOf(k => GLYPH[i % 6].forEach(([a0, b0, a1, b1]) => { k.moveTo(x + a0 * r, y + b0 * r); k.lineTo(x + a1 * r, y + b1 * r); })); c.lineCap = 'round'; stroke(c, p, alpha('#6a4a1e', a * .6), 2.1); stroke(c, p, alpha('#fff0b4', a), 1); };
  V.add({ id: 'nest', name: '紙の巣', size: [140, 40], shape: shapeOf, draw, live, anchors: () => ({ hollow: [0, -22], front: [0, -8] }), face: [-4, -10, { k: 1.05, gap: 10 }], box: G => G.box, states: { normal: 'ページの寝床', wet: 'ぬれた', burnt: '焼けた', ice: '凍った', stone: '石になった' } }, {
    takes: V.skins([V.own('pale'), V.own('stone'), V.own('burnt'), V.own('ice'), V.own('wet')], [['bloom', s => s.flower, ['flower']], ['vine', s => s.vine || s.plant, ['vine']]]), hit: 'front', why: 'リブラが丸くなって眠れる幅'
  });
})(ObjectArt);
;

/* ==== art/frost.js ==== */
/* 人物・生き物をつつむ氷塊。原画（色かぶせを含む）には触れず、手前に重ねる。
   まんなかは澄んでいて、目・手・足もとが見える。縁の面と足もとの結晶で「閉じこめられて動けない」ことを伝える。
   V.block4(c, obj, w, h, t) は、本編 js/magic.js の M.surface の「氷」の分岐と同じ座標（足もとが 0,0）で呼ぶ */
(A => {
  'use strict';
  const V = A.vivid, M = A.matter, { rng, clamp, lerp, mix, alpha, pathOf, fill, stroke, clip, sliver, poly, TAU } = A, { el, line, shape, lin } = M, { sin, cos, PI, max, min, abs, round, ceil, hypot } = Math, C = A.frost.COLD;
  const store = new Map(); let bytes = 0;
  /* 氷塊の外形。上はふぞろいな屋根、横は途中で一度張り出す。w・h は中身の寸法 */
  function form(w, h, R) {
    const x = w * .56 + 12, y = h + 13, wide = w > h * 1.05, q = [[-x * .96, 3], [-x * 1.03, -y * .34], [-x * .93, -y * .72], [-x * .62, -y * (wide ? .97 : .95)], [-x * .1, -y * 1.045], [x * .42, -y * .985], [x * .86, -y * .79], [x * 1.04, -y * .42], [x * .97, 3], [x * .4, 9], [-x * .42, 9]].map(([a, b], i) => i === 0 || i > 7 ? [a, b] : [a + R.pm(x * .04), b + R.pm(y * .018)]);
    // 内側の面。外形より少し小さく、手前の正面になる
    const f = Math.min(15, w * .13), inn = [[q[0][0] + f * .8, 1], [q[1][0] + f * 1.25, q[1][1] + 3], [q[2][0] + f * 1.2, q[2][1] + f * .9], [q[3][0] + f * .8, q[3][1] + f * 1.15], [q[4][0], q[4][1] + f * 1.3], [q[5][0] - f * .4, q[5][1] + f * 1.25], [q[6][0] - f * 1.1, q[6][1] + f * .9], [q[7][0] - f * 1.3, q[7][1] + 2], [q[8][0] - f * .9, 1]];
    return { x, y, q, inn, f };
  }
  function build(c, w, h, seed) {
    const R = rng(seed, 4801), { x, y, q, inn, f } = form(w, h, R), out = shape(q), face = shape(inn);
    // 足もとの霜。地面にはりつく羽根の形
    el(c, 5, 7, x * 1.2, 10, alpha('#2f6aa6', .22)); for (let i = 0; i < 18; i++) { const a = i / 18 * TAU, r = x * R.in(1.06, 1.32), e = [cos(a) * r, 5 + sin(a) * r * .17]; c.fillStyle = alpha('#f3fdff', .8); c.beginPath(); sliver(c, cos(a) * x * .7, 5 + sin(a) * 6, e[0], e[1], 4.4, R.pm(2)); c.fill(); }
    // 塊の本体。まんなかは澄み、縁ほど青い
    c.save(); c.clip(out);
    c.fillStyle = lin(c, 0, -y, 0, 6, [0, alpha('#e9fbff', .42)], [.26, alpha('#c9effb', .15)], [.7, alpha('#8fd0f0', .24)], [1, alpha('#74bde8', .46)]); c.fillRect(-x * 1.2, -y * 1.2, x * 2.4, y * 1.2 + 20);
    const side = (d, a0, col) => { const L = d < 0, o = L ? [q[0], q[1], q[2], q[3]] : [q[8], q[7], q[6], q[5]], n = L ? [inn[0], inn[1], inn[2], inn[3]] : [inn[8], inn[7], inn[6], inn[5]]; for (let i = 0; i < 3; i++) { const g = shape([o[i], o[i + 1], n[i + 1], n[i]]); fill(c, g, alpha(col[i], a0[i])); line(c, [o[i + 1], n[i + 1]], alpha('#ffffff', .75), 1.1); } };
    side(-1, [.62, .72, .8], ['#a5dcf4', '#d6f4fd', '#f4fdff']); side(1, [.66, .6, .66], ['#3f8fcc', '#5aa9dc', '#93d0ee']);
    fill(c, shape([q[3], q[4], q[5], q[6], inn[6], inn[5], inn[4], inn[3]]), lin(c, 0, q[4][1], 0, q[4][1] + f * 1.6, alpha('#ffffff', .95), alpha('#c9effb', .62))); // 上の面
    for (const i of [4, 5]) line(c, [q[i], inn[i]], alpha('#6fbbe2', .7), 1);
    // 正面の広い割れ面。左上は明るく、右下は青く沈む
    fill(c, shape([inn[0], inn[1], inn[2], inn[3], [-x * .1, -y * .5], [-x * .34, 0]]), alpha('#ffffff', .13)); fill(c, shape([inn[8], inn[7], inn[6], [x * .3, -y * .56], [x * .12, 0]]), alpha('#2f86c8', .15)); line(c, [inn[3], [-x * .1, -y * .5], [-x * .34, 0]], alpha('#ffffff', .4), 1); line(c, [inn[6], [x * .3, -y * .56], [x * .12, 0]], alpha('#ffffff', .4), 1);
    // 中を走る屈折の面。顔の高さ（上から4分の1）は、左右の端だけにとどめる
    for (const [a, b, d, e, k] of [[-.78, -.5, .2, .03, .2], [-.62, -.22, .18, .02, .16], [.36, -.42, .5, .05, .16], [.5, -.16, .3, .02, .22]]) { const X = a * x, Y = b * y; fill(c, shape([[X, Y], [X + d * x * .5, Y - y * .16], [X + d * x, Y + y * .1], [X + d * x * .3, Y + y * .24]]), alpha(k > .19 ? '#ffffff' : '#4a9fd6', k)); void e; }
    // 斜めの照り。左の縁に寄せ、中央は細く
    for (const [a, wd, k] of [[-.86, .1, .5], [-.68, .035, .55], [.56, .05, .3], [.68, .1, .26]]) { c.fillStyle = lin(c, 0, -y, 0, 0, alpha('#ffffff', k), alpha('#ffffff', k * .1)); c.beginPath(); c.moveTo(a * x + y * .05, -y * .93); c.lineTo((a + wd) * x + y * .05, -y * .93); c.lineTo((a + wd) * x - y * .08, -y * .06); c.lineTo(a * x - y * .08, -y * .06); c.fill(); }
    // ひび。角から中へ、短く
    const I = [C.line, C.deep, '#78bfe2', C.mid, C.pale, C.white], crack = (px, py, a, l, wd) => { const z = [[px, py]]; let s = R.sign(); for (let i = 0; i < 4; i++) { a += s * R.in(.3, .7); s = -s; px += cos(a) * l / 4; py += sin(a) * l / 4; z.push([px, py]); } line(c, z.map(([u, v]) => [u + 1, v + 1]), alpha(I[1], .55), wd * 1.2); line(c, z, alpha('#ffffff', .95), wd); return z; };
    { const a = crack(inn[2][0], inn[2][1], .9, w * .3, 1.5); crack(...a[2], 2, w * .16, 1); const b = crack(inn[7][0], inn[7][1], PI - .7, w * .32, 1.5); crack(...b[2], PI + .5, w * .16, 1); crack(-x * .3, 4, -1.5, h * .12, 1.2); }
    // 泡
    for (let i = 0; i < 16; i++) { const d = i % 2 ? 1 : -1, X = d * x * R.in(.5, .86), Y = -y * R.in(.06, .66), r = R.in(1, 2.9); el(c, X, Y, r, r * 1.15, alpha('#ffffff', .5), alpha('#5aa9dc', .5), .7); el(c, X - r * .3, Y - r * .3, r * .3, r * .3, '#ffffff'); }
    c.restore();
    // 輪郭：外は青い線、面の折れ目は白い線
    stroke(c, face, alpha('#f6feff', .85), 1.5); stroke(c, out, alpha('#2f74ae', .85), 2.6); c.save(); c.clip(out); stroke(c, out, alpha('#ffffff', .8), 3.4); c.restore(); stroke(c, out, alpha('#2f74ae', .9), 1.5);
    // 上に積もった霜と、つらら
    V.rime(c, R, [q[2], q[3], q[4], q[5], q[6]].map(([a, b]) => [a, b]), min(8, 4 + w * .03), { step: 7 }); V.drips(c, [[q[3][0] + 4, q[3][1] + 5, 13, 2.2], [q[3][0] + 15, q[3][1] + 4, 8, 1.6], [q[5][0] + 5, q[5][1] + 6, 11, 2], [q[6][0] - 4, q[6][1] + 3, 16, 2.4]]);
    // 足もとから立つ結晶。左右の外側に寄せ、足の先は見せる
    const n = w > 150 ? 5 : 3, hh = min(h * .3, 56); for (const d of [-1, 1]) for (let i = n - 1; i >= 0; i--) V.gorge.spike(c, d * (x * (1.02 - i * .13) + (i ? 0 : 2)), 7 + (i % 2) * 3, hh * [.92, .6, .38, .5, .3][i] * R.in(.85, 1.1), 9 + hh * .16 - i, d * (7 - i * 2)); for (let i = 0; i < 9; i++) el(c, R.pm(x), 9 + R.pm(2), R.in(6, 15), R.in(2, 3.6), alpha('#ffffff', .82));
  }
  V.block4 = (c, obj, w, h, t) => {
    const seed = 1 + (obj.no || 0) % 5, m = c.getTransform(), q = clamp(ceil(hypot(m.a, m.b) * 2 - .02) / 2, 1, 3), key = [round(w), round(h), seed, q].join('/'), X = w * .56 + 12, x0 = -X * 1.4 - 12, y0 = -h * 1.08 - 34, W = -x0 * 2, H = -y0 + 24; let p = store.get(key);
    if (!p) { const cv = document.createElement('canvas'); cv.width = ceil(W * q); cv.height = ceil(H * q); const g = cv.getContext('2d'); g.scale(q, q); g.translate(-x0, -y0); g.lineJoin = g.lineCap = 'round'; build(g, w, h, seed); p = cv; while (store.size > 11 || bytes + cv.width * cv.height * 4 > 12e6 && store.size) { const [k, o] = store.entries().next().value; bytes -= o.width * o.height * 4; o.width = 0; store.delete(k); } bytes += cv.width * cv.height * 4; store.set(key, p); } else { store.delete(key); store.set(key, p); }
    c.drawImage(p, x0, y0, W, H); V.twinkle(c, [[-X * .8, -h * .82, 9], [X * .84, -h * .7, 10], [X * .7, -h * .16, 7], [-X * .9, -h * .24, 7]], t + seed, V.calm());
  };
  V.block4.stats = () => ({ tiles: store.size, bytes }); V.block4.clear = () => { store.forEach(o => { o.width = 0; }); store.clear(); bytes = 0; };
})(ObjectArt);
;

/* ==== art/shift.js ==== */
/* 変化のつなぎ。言葉がとどいた所から、前の姿が次の姿へ塗り替わっていく（約0.7秒）。
   状態・選択・判定はその場で切り替わっていて、ここは見た目だけ。無くても絵は成り立つ。
   V.shift(c, e, view, t) … HV.objects.draw の代わりに呼ぶ。V.shift.reset() … 場面を作り直したとき */
(A => {
  'use strict';
  const V = A.vivid, { clamp, lerp, alpha, pathOf, stroke, TAU } = A, { el, line } = A.matter, { sin, cos, PI, max, min, hypot, floor } = Math, LEN = .72;
  let memory = new WeakMap();
  const H = i => { const a = sin(127.1 * i + 11.7) * 43758.5; return a - floor(a); };
  // どの絵具で縁を描くか。行き先で決める
  const KIND = (a, b) => { const p = V.words(a), n = V.words(b); if (n.has('ice') && !p.has('ice')) return 'frost'; if (p.has('ice') && !n.has('ice')) return 'melt'; if ((p.has('pale') && !n.has('pale')) || (p.has('dim') && !n.has('dim'))) return 'color'; if (n.has('pale')) return 'fade'; if (n.has('stone') !== p.has('stone')) return 'stone'; if (n.has('dry') && !p.has('dry')) return 'dust'; if (p.has('dry') && !n.has('dry')) return 'water'; if (/vine|bloom/.test(b) && !/vine|bloom/.test(a)) return 'leaf'; if (/fire|hot|burn|boil|lit|ember/.test(b)) return 'fire'; return 'light'; };
  const INKS = { frost: ['#ffffff', '#8ed4f6'], melt: ['#e8fcff', '#5ab4e6'], water: ['#e8fcff', '#3f9fdc'], color: ['#fffbe0', '#ffd45c'], fade: ['#ffffff', '#d5d0ea'], stone: ['#ece8f0', '#8d859c'], dust: ['#fff0cc', '#d9a866'], leaf: ['#e6ffb0', '#6abf4c'], fire: ['#fff3b0', '#ff8a2e'], light: ['#ffffff', '#ffe9a0'] };
  const hitOf = (k, seed, o) => { const h = A.reach.HIT[k]; if (Array.isArray(h)) return h; const T = A.kinds[k], a = T.anchors && T.anchors(T.shape(seed), o); return a?.[h] || [0, -A.size(k)[1] * .5]; };
  V.shift = (c, e, view, t) => {
    const { k, seed, o } = view, key = o.state + '|' + (o.form || ''), m = memory.get(e), more = q => { const n = memory.get(e) || {}; return { ...q, t, since: t - (n.t0 ?? -9), turn: n.turn }; }, paint = q => { A.paint(c, k, seed, q); A.live(c, k, seed, more(q)); };
    if (k === 'windmill' && !V.calm()) { const n = m || {}; n.turn = V.spin(n, /run/.test(o.state), t); if (!m) memory.set(e, n); }
    if (!m || !m.key || t < m.at - .01 || t - m.at > .6) { const n = memory.get(e) || {}; memory.set(e, Object.assign(n, { key, o, at: t, t0: -9, prev: null })); return paint(o); }
    if (m.key !== key) { m.prev = m.o; m.kind = KIND(m.o.state, o.state); m.key = key; m.t0 = t; } m.o = o; m.at = t; const u = (t - m.t0) / LEN;
    if (u >= 1 || u < 0 || !m.prev || V.calm()) { if (u >= 1) m.prev = null; return paint(o); }
    const b = A.bounds(k, seed, o), p = A.bounds(k, seed, m.prev), x0 = min(b.x, p.x), y0 = min(b.y, p.y), x1 = max(b.x + b.w, p.x + p.w), y1 = max(b.y + b.h, p.y + p.h), [hx, hy] = hitOf(k, seed, o), full = max(...[[x0, y0], [x1, y0], [x0, y1], [x1, y1]].map(([x, y]) => hypot(x - hx, y - hy))) + 14, g = 1 - (1 - u) ** 1.9, r = full * g, rough = m.kind === 'frost' || m.kind === 'stone' ? .12 : .05, n = 30;
    const edge = pathOf(q => { for (let i = 0; i <= n; i++) { const a = i / n * TAU, z = r * (1 + (i % 2 ? 1 : -1) * rough * (.5 + H(i % n + 3))); q[i ? 'lineTo' : 'moveTo'](hx + cos(a) * z, hy + sin(a) * z); } q.closePath(); });
    c.save(); c.beginPath(); c.rect(x0 - 30, y0 - 30, x1 - x0 + 60, y1 - y0 + 60); const hole = new Path2D(); hole.rect(x0 - 30, y0 - 30, x1 - x0 + 60, y1 - y0 + 60); hole.addPath(edge); c.clip(hole, 'evenodd'); A.paint(c, k, seed, m.prev); A.live(c, k, seed, more(m.prev)); c.restore();
    c.save(); c.clip(edge); paint(o); c.restore();
    // 前線の光。絵のある所だけに乗せる
    const [hi, lo] = INKS[m.kind], a = 1 - u * .55, cx = (x0 + x1) / 2, cy = (y0 + y1) / 2; c.save(); for (let i = 0; i < 26; i++) { const an = H(i + 40) * TAU, z = r * (.94 + H(i + 9) * .12), x = hx + cos(an) * z, y = hy + sin(an) * z; if (((x - cx) / (x1 - x0)) ** 2 + ((y - cy) / (y1 - y0)) ** 2 > .215) continue; const s = min(1, full / 150) * (.6 + H(i) * .9); mark(c, m.kind, x, y, an, s, a, hi, lo, i); } c.restore();
  };
  function mark(c, kind, x, y, an, s, a, hi, lo, i) {
    if (kind === 'frost') { const l = 22 * s; for (const [w, col] of [[4.4, alpha(lo, a * .8)], [1.8, alpha(hi, a)]]) { line(c, [[x - cos(an) * l * .4, y - sin(an) * l * .4], [x + cos(an) * l, y + sin(an) * l]], col, w * s); for (const d of [-1, 1]) line(c, [[x + cos(an) * l * .3, y + sin(an) * l * .3], [x + cos(an) * l * .3 + cos(an + d) * l * .42, y + sin(an) * l * .3 + sin(an + d) * l * .42]], col, w * s * .7); } return; }
    if (kind === 'melt' || kind === 'water') { V.drop(c, x, y, 5.4 * s, a); el(c, x + 6 * s, y + 4 * s, 2 * s, 2.4 * s, alpha(hi, a), alpha(lo, a), .8); return; }
    if (kind === 'stone' || kind === 'dust') { V.puff(c, x, y, 17 * s, .5 * a); c.fillStyle = alpha(lo, a); c.beginPath(); c.moveTo(x - 4 * s, y); c.lineTo(x, y - 4.6 * s); c.lineTo(x + 5 * s, y - s); c.lineTo(x + s, y + 4 * s); c.fill(); return; }
    if (kind === 'leaf') { V.leaf(c, A.matter.skin({ lod: 1 }), x, y, 6 * s, an, 0); return; }
    V.puff(c, x, y, 15 * s, .55 * a); c.fillStyle = alpha(i % 2 ? hi : lo, a); c.fill(A.soft.starPath(x, y, 8.5 * s, 4, .2));
  }
  V.shift.reset = () => { memory = new WeakMap(); V.gorge?.reset(); };
  V.shift.time = LEN;
})(ObjectArt);
;
