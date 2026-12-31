/* 名の塔　四層。模型の家三種と、消えないろうそく、石の水盤。
   家は、窓に灯りがともると、食卓と いすが見える。いすは、どの家も一つ多い。
   ・lit … 灯りの字が写った（e.s.light）。singe … 火の字を写して、屋根がこげた（e.s.burnt）
   ろうそくの炎は、水をかけても消えない。氷の中でも燃えている。水盤には、その炎が うつる */
(A => {
  'use strict';
  const { rng, lerp, alpha, pathOf, fill, stroke, clip, sliver, TAU } = A, M = A.matter, E = A.soft, B = A.brush, W = A.tower, V = A.vivid, { at, line, lin, el, shape, quad, plank } = M, { sin, cos, PI, max, min } = Math;
  const P = A.LINK.PLAIN, pick = (...n) => n.map(k => P.find(r => r[0] === k));

  // 窓の中。いすが n+1、卓が一つ。灯りがあれば金色、なければ紺
  const inside = (c, S, x0, y0, x1, y1, n, lit) => {
    const p = shape([[x0, y0], [x1, y0], [x1, y1], [x0, y1]]), w = x1 - x0, h = y1 - y0, my = y1 - h * .1; fill(c, p, S.plain ? at(S('stone'), .6) : lit ? lin(c, x0, y0, x0, y1, '#fff3b8', '#ffd064', '#e88a34') : lin(c, x0, y0, x0, y1, '#1a1a3c', '#2b2a52')); if (!S.lod) return p;
    clip(c, p, () => { const d = lit ? '#8a3f22' : '#0e0f26', y = y1 - h * .3; c.fillStyle = d; c.fillRect(x0 + w * .3, y, w * .36, 1.3); c.fillRect(x0 + w * .34, y, 1, h * .3); c.fillRect(x0 + w * .6, y, 1, h * .3); for (let i = 0; i <= n; i++) { const x = x0 + w * (.1 + i * .8 / n); c.fillRect(x - 1.5, y - h * .16, 1.1, h * .46); c.fillRect(x - 1.5, y + h * .06, 3.2, 1); c.fillRect(x + .9, y + h * .06, .8, h * .24); } if (lit) { el(c, x0 + w * .48, y - 2.4, 1.2, 2.2, '#fffbe0'); } }); void my; return p;
  };
  const pane = (c, S, x0, y0, x1, y1, cols, bars = 1) => { const p = shape([[x0, y0], [x1, y0], [x1, y1], [x0, y1]]); if (S.lw) stroke(c, p, S.line('wood'), 3.4); stroke(c, p, at(cols, 3.8), 1.9); if (S.lod && bars) line(c, [[(x0 + x1) / 2, y0], [(x0 + x1) / 2, y1]], at(cols, 3.4), 1.1); line(c, [[x0 - 2, y1 + 1.4], [x1 + 2, y1 + 1.4]], S.line('wood'), 3.2); line(c, [[x0 - 1.6, y1 + 1.1], [x1 + 1.6, y1 + 1.1]], at(cols, 4.4), 1.6); };
  // かわら（うろこ）の屋根。f は (u,v)。こげは右の軒から
  const tiles = (c, S, q, cols, R, rows, n, v = 3) => { const f = quad(q), p = shape(q); if (S.lw) stroke(c, p, S.line('wood'), S.lw); fill(c, p, at(cols, v)); clip(c, p, () => { for (let j = 0; j < rows; j++) for (let i = -1; i <= n; i++) { const u = (i + (j % 2 ? .5 : 0)) / n, a = f(u, j / rows), b = f(u + 1 / n, j / rows), d = f(u + .5 / n, (j + 1.24) / rows), k = v + .8 - j / rows * 1 + R.pm(.35), t = pathOf(z => { z.moveTo(a[0], a[1]); z.lineTo(b[0], b[1]); z.quadraticCurveTo(b[0] + (d[0] - b[0]) * .3, d[1], d[0], d[1]); z.quadraticCurveTo(a[0] + (d[0] - a[0]) * .3, d[1], a[0], a[1]); }); void t; fill(c, t, at(cols, k)); if (S.lod) stroke(c, t, alpha(at(cols, .5), .6), .7); } }); line(c, [f(0, 0), f(1, 0)], alpha(at(cols, 5), .8), 1.3); return f; };
  const base = (c, S, R) => { const w = S('walnut'), g = S('brass'); E.ground(c, S, 92, 0, 0, 6); const p = B.path('M-44 -8C-44 -12 -40 -13 0 -13C40 -13 44 -12 44 -8L42 0H-42Z'); if (S.lw) stroke(c, p, S.line('wood'), S.lw); fill(c, p, lin(c, 0, -13, 0, 0, at(w, 4.2), at(w, 2.4), at(w, 1.2))); el(c, 0, -10.6, 41, 2.6, S.plain ? at(w, 4.6) : at(S('moss'), 3.2)); if (S.lod) { line(c, [[-41, -5.4], [41, -5.4]], alpha(at(w, 5), .5), .8); el(c, 0, -4, 3.4, 2, at(g, 3.6), S.line('metal'), .8); for (let i = 0; i < 9; i++) { const x = R.pm(39); el(c, x, -11 + R.pm(1.2), 1.6, .9, at(S.plain ? w : S('moss'), 4.3)); } } };
  const char = (c, S, p, x, y, r) => { if (!S.has('singe')) return; clip(c, p, () => { const g = c.createRadialGradient(x, y, 1, x, y, r); g.addColorStop(0, '#120a12f2'); g.addColorStop(.55, '#1f1018d8'); g.addColorStop(.8, '#5a2418a0'); g.addColorStop(1, '#5a241800'); c.fillStyle = g; c.fillRect(x - r, y - r, r * 2, r * 2); }); if (S.lod) [[-.3, -.1], [.2, .2], [.4, -.3]].forEach(([a, b]) => line(c, [[x + a * r, y + b * r], [x + a * r + 3, y + b * r - 2.4]], '#ff8a3a', .9)); };
  const wall = (c, S, q, cols, v, R, n, lap) => { const f = quad(q), p = shape(q); if (S.lw) stroke(c, p, S.line('wood'), S.lw); if (lap) for (let i = 0; i < n; i++) plank(c, M.part(f, 0, 1, i / n, (i + 1) / n), cols, R, { v: v - i * .07, lod: S.lod, knot: .1 }); else { fill(c, p, lin(c, q[0][0], q[0][1], q[2][0], q[2][1], at(cols, v + .8), at(cols, v - .4))); if (S.lod) clip(c, p, () => V.grain(c, R, V.box(q), 26, [alpha(at(cols, 5), .4), alpha(at(cols, 1.4), .2)], .8)); } return p; };

  const HOUSE = {
    // 切妻の家。左が正面、右が横の壁
    a: (c, S, R, lit) => {
      const w = S('plaster'), k = S('oak'), r = S('tile');
      const ch = shape([[17, -72], [26, -72], [26, -48], [17, -48]]); if (S.lw) stroke(c, ch, S.line('stone'), S.lw); fill(c, ch, lin(c, 17, 0, 26, 0, at(S('stone'), 4), at(S('stone'), 2))); line(c, [[15.6, -72], [27.4, -72]], S.line('stone'), 4.4); line(c, [[16, -72.2], [27, -72.2]], at(S('stone'), 4.4), 2.4);
      wall(c, S, [[4, -39], [36, -36], [36, -11], [4, -11]], w, 2.4, R, 0); const gable = shape([[-34, -11], [-34, -37], [-15, -64], [4, -39], [4, -11]]); if (S.lw) stroke(c, gable, S.line('wood'), S.lw); fill(c, gable, lin(c, -34, -60, 4, -10, at(w, 4.9), at(w, 3.5)));
      if (S.lod) { [[[-34, -36], [4, -36]], [[-15, -36], [-15, -60]], [[-31, -36], [-31, -11]], [[1.4, -36], [1.4, -11]]].forEach(q => { line(c, q, S.line('wood'), 3.8); line(c, q, at(k, 2.4), 2.4); }); }
      inside(c, S, -28, -31, -8, -14, 3, lit); pane(c, S, -28, -31, -8, -14, k); inside(c, S, 14, -31, 27, -19, 2, lit); pane(c, S, 14, -31, 27, -19, k); const door = B.path('M-5.4 -11V-23C-5.4 -28 1 -28 1 -23V-11Z'); void door;
      tiles(c, S, [[-17, -69], [20, -65], [41, -34], [3, -36]], r, R, 5, 9, 3); const roof = shape([[-17, -69], [20, -65], [41, -34], [3, -36]]); char(c, S, roof, 30, -44, 21);
      [[[-38, -33], [-16, -67]], [[-16, -67], [6, -35]]].forEach(q => { line(c, q, S.line('wood'), 6); line(c, q, at(r, q[0][0] < -20 ? 3.8 : 2.6), 3.6); });
    },
    // 二階家。二階の窓に、小さなカーテン
    b: (c, S, R, lit) => {
      const k = S('pine'), r = S('slate'), p = S('plaster');
      wall(c, S, [[-27, -62], [27, -62], [27, -11], [-27, -11]], p, 3.7, R, 0); wall(c, S, [[-29, -38], [29, -38], [29, -34], [-29, -34]], k, 2.8, R, 1, 1); if (S.lod) [[-25, 0], [25, 0]].forEach(([x]) => { line(c, [[x, -60], [x, -12]], S.line('wood'), 4); line(c, [[x, -60], [x, -12]], at(k, 2.6), 2.5); });
      [[-19, -5], [5, 19]].forEach(([a, b]) => { inside(c, S, a, -56, b, -43, 0, 0); if (lit) fill(c, shape([[a, -56], [b, -56], [b, -43], [a, -43]]), lin(c, 0, -56, 0, -43, '#fff0b0', '#ffc860')); const cu = S('petal'); [[a, 1], [b, -1]].forEach(([x, s]) => { const q = pathOf(z => { z.moveTo(x, -56); z.lineTo(x + s * 7, -56); z.quadraticCurveTo(x + s * 5, -49, x + s * 1.6, -46); z.lineTo(x, -43); z.closePath(); }); fill(c, q, lin(c, x, -56, x + s * 6, -44, at(cu, 4.3), at(cu, 2.8))); }); pane(c, S, a, -56, b, -43, k, 0); });
      inside(c, S, -20, -31, 4, -14, 4, lit); pane(c, S, -20, -31, 4, -14, k); const door = B.path('M10 -11V-25C10 -30.6 21 -30.6 21 -25V-11Z'); if (S.lw) stroke(c, door, S.line('wood'), 2); fill(c, door, lin(c, 10, 0, 21, 0, at(S('teal'), 3.6), at(S('teal'), 2))); el(c, 18.6, -18, 1.1, 1.1, at(S('brass'), 4.4));
      tiles(c, S, [[-21, -80], [21, -80], [35, -59], [-35, -59]], r, R, 4, 10, 3); char(c, S, shape([[-21, -80], [21, -80], [35, -59], [-35, -59]]), 20, -66, 19); line(c, [[-22, -80], [22, -80]], S.line('wood'), 5); line(c, [[-22, -80], [22, -80]], at(r, 4.2), 2.8);
    },
    // 船小屋。大きな戸口に船首。いすが一つ、海（右）を向く
    c: (c, S, R, lit) => {
      const w = S('grey'), b = S('red'), t = S('straw');
      wall(c, S, [[-36, -40], [36, -40], [36, -11], [-36, -11]], w, 3, R, 6, 1); const mouth = B.path('M-28 -11V-30C-28 -42 4 -42 4 -30V-11Z'); fill(c, mouth, S.plain ? at(S('stone'), .5) : lit ? lin(c, 0, -40, 0, -11, '#ffe69a', '#f0a044') : '#1b1a3a'); if (S.lw) stroke(c, mouth, S.line('wood'), 2.6);
      const hull = B.path('M-25 -22C-21 -12 -16 -11 -12 -11C-7 -11 -2 -13 1 -22C-6 -19 -18 -19 -25 -22Z'); if (S.lw) stroke(c, hull, S.line('wood'), 1.9); fill(c, hull, lin(c, -24, 0, 0, 0, at(b, 3.8), at(b, 2))); line(c, [[-12, -20], [-12, -12]], at(b, 4.6), 1.1); line(c, [[-24, -22], [-12, -19.6], [0, -22]], at(S('paper'), 4.4), 1.5, true);
      inside(c, S, 11, -32, 30, -15, 0, lit); if (S.lod) { const d = lit ? '#8a3f22' : '#0e0f26'; c.fillStyle = d; c.fillRect(17, -25, 1.2, 9.4); c.fillRect(17, -20.4, 5, 1.1); c.fillRect(21, -20, 1, 5); } pane(c, S, 11, -32, 30, -15, w);
      const roof = B.path('M-43 -36C-30 -52 -16 -64 0 -68C16 -64 30 -52 43 -36C30 -40 14 -42 0 -42C-14 -42 -30 -40 -43 -36Z'); if (S.lw) stroke(c, roof, S.line('wood'), S.lw); fill(c, roof, lin(c, -30, -66, 30, -36, at(t, 4.2), at(t, 3), at(t, 1.8)));
      clip(c, roof, () => { for (let i = 0; i < (S.lod ? 54 : 20); i++) { const x = R.pm(42), y = R.in(-66, -38), s = x / 42; line(c, [[x, y], [x + s * 7, y + 7]], alpha(at(t, R() < .5 ? 1 : 4.6), .6), .9); } }); char(c, S, roof, 24, -48, 20); line(c, V.arc(0, -52, 4, 15, PI * 1.2, PI * 1.8).map(q => [q[0] * 1.6, q[1] - 2]), at(t, 1), 2.4, true); if (S.lod) { E.cord(c, [[-31, -47], [0, -57], [31, -47]], 1.5, S('rope'), S, { lw: .9 }); [[36, -26], [37, -20]].forEach(([x, y]) => el(c, x, y, 3, 3, null, at(S('rope'), 3), 1.4)); }
    }
  };
  const NAME = { a: '模型の家', b: '模型の 二階家', c: '模型の 船小屋' }, GLOW = { a: [[-18, -22, 17], [20, -25, 10]], b: [[-8, -22, 18], [-12, -50, 9], [12, -50, 9]], c: [[-12, -26, 19], [20, -24, 13]] }, SMOKE = { a: [31, -48], b: [22, -70], c: [26, -52] };
  for (const k in HOUSE) W.add({ id: 'house' + k, name: NAME[k], size: [84, 78], box: { x0: -58, x1: 58, y0: k === 'b' ? -110 : -94, y1: 13 }, draw: (c, G, o) => { const S = E.skin(o), R = rng(k.charCodeAt(0), 9); base(c, S, R); HOUSE[k](c, S, R, S.has('lit') && !S.plain); },
    live: (c, G, o) => { const S = E.skin(o); if (S.has('lit') && !S.plain) GLOW[k].forEach(([x, y, r], i) => W.halo(c, x, y, r * (1.5 + (o.calm ? 0 : .08 * sin(o.t * 3.1 + i * 2))), '#ffd070', .5)); if (S.has('singe') && !o.calm) V.smoke(c, ...SMOKE[k], 40, 4.4, o.t, 1, .42); },
    lights: (G, o) => W.words(o.state).has('lit') ? [{ x: GLOW[k][0][0], y: GLOW[k][0][1], r: 62, col: '#ffcf72', al: .42, pool: 60 }] : [], anchors: () => ({ window: GLOW[k][0].slice(0, 2), center: [0, -34] }), face: [-3, -50, { k: .7, gap: 9 }], states: { normal: '灯りがない', lit: '窓に灯り', singe: '屋根がこげた', 'lit+singe': 'こげたあとに、灯り' } },
    { mat: 'wood', ice: [[-38, 0, 8, -.3], [38, 1, 7, .3]], glint: [[4, -58, 9]], foot: 0, hit: 'window', skins: pick('pale', 'stone', 'ice', 'wet'), take: [['lit', s => s.light, ['light']], ['singe', s => s.burnt || s.fire, ['burnt', 'fire']]], why: '両手にのる模型。人の ひざの高さ', touch: [W.touch('台', [0, -6], [.45, .55], '両手で持つ')], chip: { core: 'wood', plain: 1, thin: 1.2, hole: [[8, -58], [15, -54], [12, -48], [18, -43], [25, -47], [23, -53], [29, -57], [20, -64], [12, -63]], inner: (g, S) => { g.fillStyle = S.plain ? '#2d2838' : '#1c1228'; g.fillRect(2, -72, 36, 36); }, shards: [[34, 4, 5], [44, 7, 3]] } });

  // ---- 消えない ろうそく ----
  {
    const TIP = [0, -64]; const wax = B.path('M-12 -14V-55C-12 -60 -7 -61 0 -61C7 -61 12 -60 12 -55V-14Z'), DRIP = B.path('M-12.6 -57C-14.6 -48 -14.6 -44 -13.4 -39C-12 -36 -10 -38 -9.6 -44C-9 -50 -7 -51 -5 -47C-3.6 -43 -1.4 -44 -1 -48C0 -53 4 -53 5.4 -46C6.4 -35 8.6 -27 10.4 -27C13 -27 13.6 -37 13 -55C9 -62 -8 -63 -12.6 -57Z');
    const draw = (c, G, o) => {
      const S = E.skin(o), w = S('wax'), g = S('silver'), ink = S.ink('wax'), mi = S.line('metal'); E.ground(c, S, 56, 0, 0, 5);
      const dish = B.path('M-29 -12C-26 -4 -16 0 0 0C16 0 26 -4 29 -12C16 -7 -16 -7 -29 -12Z'); el(c, 0, -12, 29, 6.4, at(g, 1.6), S.lw ? mi : 0, S.lw); if (S.lw) stroke(c, dish, mi, S.lw); fill(c, dish, lin(c, -29, 0, 29, 0, at(g, 3), at(g, 4.6), at(g, 2.6), at(g, 1))); el(c, 0, -12, 28, 5.6, null, at(g, 4.6), 1.3); el(c, 0, -11.4, 23, 4, at(g, 2.2));
      if (S.lod) { W.mark(c, 0, -4.4, .5, at(g, .6)); [-17, 17].forEach(x => M.rivet(c, x, -5.4, 1.2, g)); } line(c, V.arc(34, -10, 6, 6, PI * .7, PI * 2.6), mi, 4.6, true); line(c, V.arc(34, -10, 6, 6, PI * .7, PI * 2.6), at(g, 3.6), 2.4, true);
      if (S.lw) stroke(c, wax, ink, S.lw); fill(c, wax, lin(c, -12, 0, 12, 0, [0, at(w, 3.6)], [.24, at(w, 4.8)], [.6, at(w, 3.6)], [1, at(w, 2)])); if (!S.plain) { c.fillStyle = lin(c, 0, -60, 0, -20, '#ffd97ab0', '#ffb84a00'); c.fill(wax); }
      if (S.lod) stroke(c, DRIP, alpha(at(w, .8), .55), 1.2); fill(c, DRIP, lin(c, -13, 0, 13, 0, at(w, 4.8), at(w, 4.6), at(w, 2.8))); el(c, 0, -59, 10.4, 2.6, S.plain ? at(w, 3) : '#fff2b8'); line(c, [[0, -58.6], [.6, -64]], S.plain ? at(w, .4) : '#4a2230', 2, true);
      // 胴の二つの印。火の形と、光の形。字ではない
      if (S.lod) { const k = alpha(S.plain ? at(w, 1) : '#b8683a', .8); c.strokeStyle = k; c.lineWidth = 1.4; c.lineCap = 'round'; c.beginPath(); c.moveTo(0, -45); c.bezierCurveTo(-5, -39, -4, -35, 0, -35); c.bezierCurveTo(4, -35, 4, -39, 0, -45); c.stroke(); for (let i = 0; i < 6; i++) { const a = i / 6 * TAU; line(c, [[cos(a) * 2, -25 + sin(a) * 2], [cos(a) * 4.6, -25 + sin(a) * 4.6]], k, 1.2); } }
    };
    const live = (c, G, o) => { const S = E.skin(o); if (S.plain && !S.has('burning')) return; const t = o.calm ? 1.1 : o.t; W.halo(c, 0, -78, 46 + 3 * sin(t * 2.3), '#ffe39a', .5); V.flame(c, TIP[0] + .4, TIP[1] + 2, 13, 27, t * .55, 2, { cols: ['#f08a2c', '#ffb23e', '#ffdc70', '#fff4bc', '#ffffff'], ink: .3, calm: 1 }); el(c, .4, TIP[1] - 1, 2.6, 4, alpha('#7fb4ff', .75)); if (!o.calm) for (let i = 0; i < 4; i++) { const k = (t * .24 + i * .25) % 1, a = i * 2.4 + t * .5; c.fillStyle = alpha('#fff6cc', sin(k * PI) * .9); c.fill(E.starPath(cos(a) * (10 + 16 * k), -80 - 20 * k + sin(a) * 9, 2.4, 4, .22)); } };
    W.add({ id: 'everflame', name: '消えないろうそく', size: [44, 92], box: { x0: -52, x1: 52, y0: -130, y1: 10 }, draw, live, lights: () => [{ x: 0, y: -76, r: 170, col: '#ffd98a', al: .6, pool: 210 }], anchors: () => ({ flame: [0, -76], wick: TIP, center: [0, -40] }), face: [0, -42, { k: .74, gap: 6.6, mouth: 8 }], states: { burning: '燃えている。へらない' } },
      { mat: 'metal', ice: [[-24, 0, 9, -.3], [25, 1, 7, .3]], glint: [[-4, -36, 10]], foot: 0, hit: 'flame', like: 'candle', skins: pick('pale', 'stone', 'burnt', 'ice', 'wet'), take: [['burning', () => true, ['fire', 'light']]], why: '子どもの ひざ上の、太いろうそく', touch: [W.touch('皿の輪', [34, -10], [.1, .2], '指をかける')], chip: { core: 'wax', lip: 6, hole: [[4, -34], [2, -28], [6, -24], [3, -18], [8, -14], [18, -14], [18, -34]], shards: [[18, 3, 5], [28, 5, 3]] } });
  }

  // ---- 石の水盤 ---- ろうそくの炎が、逆さに うつる
  {
    const X = 0, Y = -48, rx = 55, ry = 13; const outer = B.path('M-64 -50C-62 -34 -44 -22 -24 -19L-22 -12H22L24 -19C44 -22 62 -34 64 -50Z');
    const draw = (c, G, o) => {
      const S = E.skin(o), t = S('towerst'), ink = S.line('stone'), R = rng(6, 60), w = S('water'); E.ground(c, S, 92, 0, 0, 7); V.block(c, [[-30, -13], [30, -13], [36, 0], [-36, 0]], t, 2.9, R, { ink, lw: S.lw || .8, lod: S.lod, n: 18 }); if (S.lw) stroke(c, outer, ink, S.lw); fill(c, outer, lin(c, -60, -50, 40, -10, at(t, 4.4), at(t, 3), at(t, 1.4)));
      clip(c, outer, () => { if (!S.lod) return; V.grain(c, R, { x0: -64, x1: 64, y0: -50, y1: -12 }, 60, [alpha(at(t, 5), .3), alpha(at(t, .8), .26)], 1.1); line(c, V.arc(0, -46, 57, 20, .1, PI - .1), alpha(at(t, .7), .7), 1.8, true); line(c, V.arc(0, -47.4, 57, 20, .1, PI - .1), alpha(at(t, 5), .55), .9, true); for (let i = 0; i < 7; i++) { const a = lerp(.4, PI - .4, i / 6); W.mark(c, cos(a) * 48, -40 + sin(a) * 17, .5, alpha(at(t, .9), .75)); } });
      el(c, X, Y - 2, 64, 16.6, lin(c, -60, -60, 60, -36, at(t, 4.8), at(t, 3)), S.lw ? ink : 0, S.lw); el(c, X, Y - 1.4, 57, 13.8, at(t, .8), alpha(at(t, .3), .8), 1);
      if (S.has('empty')) { el(c, X, Y + 1.4, 48, 9, lin(c, 0, -56, 0, -38, at(t, 1), at(t, 2.6))); if (S.lod) line(c, V.arc(0, Y + 1, 44, 8, .2, PI - .3), alpha(at(t, 4), .5), .8, true); }
      else if (S.ice) V.icing(c, S, V.shore(V.arc(X, Y, rx, ry, 0, TAU, 20).slice(0, 20), R, 1), R, { thick: 2, cracks: 3 });
      else { const p = V.oval(X, Y, rx, ry); V.water(c, S, p, { x0: X - rx, x1: X + rx, y0: Y - ry, y1: Y + ry }, R, { far: 3, near: 1.4, mat: 'water', streaks: 6 }); void w; }
      if (S.lod) { V.nick(c, -34, -63, 5, 3, t, 3); V.moss(c, R, 30, -14, 8, 4, S.plain ? t : S('moss'), 6); }
    };
    const live = (c, G, o) => { const S = E.skin(o), st = W.words(o.state); if (st.has('empty') || S.ice) return; const t = o.calm ? 1 : o.t; if (!S.plain && !st.has('alone')) clip(c, V.oval(X, Y, rx, ry), () => { c.save(); c.translate(-2, Y - 6); c.scale(1, -.72); c.globalAlpha *= .82; const wob = o.calm ? 0 : sin(t * 1.9) * 1.6; c.transform(1, 0, wob * .02, 1, 0, 0); W.halo(c, 0, -14, 26, '#ffe39a', .6); V.flame(c, 0, 0, 12, 24, t * .55 + .3, 2, { cols: ['#f08a2c', '#ffb23e', '#ffdc70', '#fff4bc', '#ffffff'], ink: 0, calm: 1 }); c.fillStyle = lin(c, 0, 0, 0, 10, '#ffeab8d0', '#f7e2b800'); c.beginPath(); c.roundRect(-6, 0, 12, 10, 3); c.fill(); c.restore(); V.glint(c, 12 + wob, Y + 3, 15, .9, '#ffffff80'); V.glint(c, -18 - wob, Y + 6, 11, .8, '#ffffff66'); }); if (!o.calm) V.ring(c, 26, Y + 3, 20, t * .34 % 1, .22, .6); if (st.has('boil')) for (let i = 0; i < 3; i++) V.steam(c, -24 + i * 24, Y, 52, (t * .34 + i * .33) % 1, 7, t, i, .5); };
    W.add({ id: 'basin', name: '石の水盤', size: [128, 66], box: { x0: -76, x1: 76, y0: -122, y1: 14 }, draw, live, anchors: () => ({ water: [X, Y], center: [0, -34], reflect: [-2, Y - 4] }), face: [0, -31, { k: .8, gap: 11, mouth: 9 }], states: { normal: '炎が うつっている', alone: '何も うつっていない', empty: '水がない', boil: '湯になった' } },
      { mat: 'stone', ice: [[-34, 3, 11, -.3], [34, 4, 8, .3]], glint: [[-38, -36, 11]], foot: 40, hit: 'water', rock: 1, skins: [...pick('pale', 'burnt', 'ice'), ['boil', s => s.fire && s.wet, ['fire', 'wet']], ['empty', s => !s.wet, ['fire']], ['normal', s => s.wet, ['wet']]], take: [W.NATIVE], why: '大人の ひざの高さの鉢', touch: [W.touch('ふち', [-50, -54], [.2, .3], '手をかけて のぞく')], chip: { core: 'rock', plain: 1, lip: 6, hole: [[34, -66], [36, -52], [42, -44], [48, -48], [54, -40], [66, -50], [66, -66]], shards: [[52, 3, 7], [66, 6, 4.4]] } });
  }
  W.group('四層　模型の家と、灯り', '灯りの字は写る。火の字を写すと、こげる', ['housea', 'houseb', 'housec', 'everflame', 'basin']);
  void max; void min; void sliver;
})(ObjectArt);
