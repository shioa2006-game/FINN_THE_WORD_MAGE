/* 名の塔　一層の棚の、なくしたもの八つ。どれも、だれかの手の大きさと、使いこんだ跡がちがう。
   棚の板に足もとが乗る。影は棚の上に狭く落とす（呼ぶ側は form:'table' を渡す）。 */
(A => {
  'use strict';
  const { rng, lerp, alpha, pathOf, fill, stroke, clip, sliver, TAU } = A, M = A.matter, E = A.soft, B = A.brush, W = A.tower, V = A.vivid, { at, line, lin, el, shape, lathe, barrelLight, rivet } = M, { sin, cos, PI, max, min } = Math;
  const box = (x0, x1, y0, y1) => ({ x0, x1, y0, y1 });

  // ---- 片方のくつ下 ---- 口がくたりと折れて、つま先が右。かかとと つま先だけ、ちがう毛糸でつくろってある
  {
    const OUT = new Path2D('M-20 -50C-12 -56 5 -56 11 -51C12 -42 8 -31 9 -23C15 -20 25 -17 27 -9C28 -2 23 0 16 0H-6C-15 0 -20 -5 -19 -13C-18 -24 -23 -36 -20 -50Z');
    const draw = (c, G, o) => {
      const S = E.skin(o), a = S('wool'), b = S('red'), d = S('teal'), ink = S.ink('cloth'), R = rng(3, 11); E.ground(c, S, 56, 0, 3, 5); if (S.lw) stroke(c, OUT, ink, S.lw); fill(c, OUT, lin(c, -20, -40, 24, 0, at(a, 4), at(a, 3), at(a, 1.7)));
      clip(c, OUT, () => {
        // しま。編み目の波にそって、少し ゆがむ
        [-39, -29, -19].forEach((y, i) => { const q = [[-26, y + 3], [-12, y + 5], [4, y + 3], [16, y]]; line(c, q, at(i % 2 ? d : b, 2.7), 5.4, true); if (S.lod) line(c, q.map(k => [k[0], k[1] - 1.8]), alpha(at(i % 2 ? d : b, 4), .7), 1, true); });
        const heel = B.path('M-24 -16C-14 -18 -8 -10 -7 2H-26Z'), toe = B.path('M15 -20C14 -12 14 -6 17 4H32V-20Z'); fill(c, heel, at(b, 2.5)); fill(c, toe, at(d, 2.7)); if (S.lod) { stroke(c, heel, alpha(at(b, .6), .7), .8); stroke(c, toe, alpha(at(d, .6), .7), .8); }
        if (S.fine) { c.strokeStyle = alpha(at(a, .8), .34); c.lineWidth = .7; c.beginPath(); for (let y = -44; y < 2; y += 3.4) for (let x = -22; x < 30; x += 3.6) { c.moveTo(x, y); c.lineTo(x + 1.6, y + 1.8); c.lineTo(x + 3.2, y); } c.stroke(); }
        const g = lin(c, -20, 0, 26, 0, alpha('#fff6e0', .28), alpha('#fff6e0', 0), alpha('#2a1838', .3)); c.fillStyle = g; c.fillRect(-26, -60, 60, 64);
      });
      const cuff = B.path('M-22 -51C-13 -58 7 -58 13 -52C14 -47 13 -43 12 -41C3 -46 -12 -45 -21 -39C-22 -43 -23 -47 -22 -51Z'); if (S.lw) stroke(c, cuff, ink, S.lw * .8); fill(c, cuff, lin(c, -22, 0, 13, 0, at(b, 3.7), at(b, 2.9), at(b, 1.8))); el(c, -4.6, -52.6, 14, 2.4, alpha(at(b, .5), .8));
      if (S.lod) { for (let i = 0; i < 9; i++) { const u = i / 8, x = lerp(-20, 11.6, u), y = -46 - sin(u * PI) * 5; line(c, [[x, y - 3.4], [x + .4, y + 3.6]], alpha(at(b, 1), .5), .8); } W.glyph(c, 'オ', -8.4, -53.4, 8.8, alpha(S.plain ? at(a, 4.8) : '#fff6dc', .96), 1.5);
        line(c, [[11, -51], [16, -54], [15, -47], [19, -44]], ink, 1.6, true); line(c, [[11, -51], [16, -54], [15, -47], [19, -44]], at(b, 3.4), .8, true); [[-14, -9], [-11, -5]].forEach(([x, y]) => { line(c, [[x - 2, y - 2], [x + 2, y + 2]], at(a, 4.4), .9); line(c, [[x + 2, y - 2], [x - 2, y + 2]], at(a, 4.4), .9); }); }
      void R;
    };
    W.add({ id: 'lostsock', name: '片方のくつ下', size: [58, 56], box: box(-32, 38, -64, 10), draw, anchors: () => ({ cuff: [-4, -52], center: [-2, -26] }), face: [-4, -27, { k: .85, gap: 7, mouth: 8 }], states: { normal: '片方だけ', wet: 'ぬれる' } },
      { mat: 'wicker', ice: [[-14, 2, 7, -.3], [20, 2, 6, .3]], glint: [[-10, -30, 9]], foot: 24, hit: 'center', like: 'basket', held: 1, why: '小さな子の片足', touch: [W.touch('はき口', [-4, -52], [.4, .5], 'つまんで持つ')], chip: { core: 'cloth', plain: 1, thin: .8, hole: [[-9, -33], [-2, -36], [4, -30], [1, -24], [5, -18], [-3, -19], [-8, -23]], inner: (g, S) => { g.fillStyle = at(S('red'), .3); g.fillRect(-20, -46, 40, 40); }, shards: [] } });
  }

  // ---- 片方の手袋 ---- 巨人の手袋。苔を編んだもの。手のひらに、はこべの花が咲いている
  {
    const HAND = 'M-24 -20C-30 -31 -35 -40 -42 -46C-47 -52 -40 -59 -33 -55C-28 -52 -24 -46 -21 -43C-23 -55 -25 -65 -22 -74C-19 -81 -10 -80 -9 -72C-8 -64 -8 -56 -6 -51C-6 -61 -6 -72 -3 -79C1 -86 10 -83 10 -75C10 -66 8 -58 8 -51C11 -60 14 -69 18 -74C24 -79 31 -73 28 -66C25 -57 21 -50 20 -43C24 -49 29 -55 34 -56C41 -57 43 -49 39 -44C33 -36 28 -28 25 -19Z';
    const OUT = new Path2D(HAND), CUFF = new Path2D('M-29 -22C-14 -17 14 -17 29 -22C32 -15 32 -7 30 0C14 5 -14 5 -30 0C-32 -7 -32 -15 -29 -22Z');
    const draw = (c, G, o) => {
      const S = E.skin(o), g = S('moss'), t = S('bark'), ink = S.line('leaf'), R = rng(7, 31); E.ground(c, S, 74, 1, 1, 6); if (S.lw) stroke(c, OUT, ink, S.lw); fill(c, OUT, lin(c, -34, -70, 28, -12, [0, at(g, 4)], [.4, at(g, 3)], [1, at(g, 1.5)]));
      clip(c, OUT, () => {
        for (let i = 0; i < 26; i++) { const x = R.in(-44, 42), y = R.in(-84, -16), r = R.in(3, 6.4); el(c, x, y, r, r * .8, alpha(at(g, x < 0 ? 4.2 : 2.6), .4)); el(c, x + 1, y + 2, r * .8, r * .6, alpha(at(g, 1), .22)); }
        // 編み目。太い山形が列になる
        if (S.lod) for (let y = -80; y < -14; y += 5.4) for (let x = -44; x < 44; x += 7.4) { line(c, [[x, y], [x + 3.6, y + 3.4], [x + 7.2, y]], alpha(at(g, .6), .55), 1.2, true); if (S.fine) line(c, [[x + .4, y - 1.2], [x + 3.7, y + 2], [x + 7, y - 1.2]], alpha(at(g, 4.6), .5), .7, true); }
        [[-23, -44, -26, -30], [-6, -50, -7, -36], [8, -50, 7, -36], [20, -43, 17, -30]].forEach(([a, b, d, e]) => line(c, [[a, b], [(a + d) / 2 + 1, (b + e) / 2], [d, e]], alpha(at(g, .3), .6), 1.6, true));
      });
      if (S.lw) stroke(c, CUFF, ink, S.lw); fill(c, CUFF, lin(c, -30, 0, 30, 0, at(g, 3.5), at(g, 3.8), at(g, 1.6)));
      clip(c, CUFF, () => { for (let i = 0; i < 13; i++) { const u = i / 12, x = lerp(-29, 29, u); line(c, [[x, -24], [x * 1.04, 5]], alpha(at(g, .6), .6), 1.8); if (S.lod) line(c, [[x + 1.8, -20], [x * 1.04 + 1.8, 3]], alpha(at(g, 4.8), .5), .9); } });
      if (S.lod) { // 根もとの枯れ草と、はこべ
        E.cord(c, [[-29, -12], [-10, -8], [12, -8], [30, -12]], 2.4, S('rope'), S, { lw: 1.4 }); [[30, -12], [38, -7]].slice(0, 1).forEach(() => { E.cord(c, [[24, -10], [32, -5], [33, 3]], 1.8, S('rope'), S, { lw: 1.2 }); });
        if (!S.burnt) [[-12, -30, 4.2], [3, -36, 3.4], [15, -26, 4], [-4, -22, 3]].forEach(([x, y, r], i) => { B.leafy(c, S, x, y, i * 1.9 + .4, 7, .3, 1, S('leaf'), 3.4, { ink: .4 }); B.leafy(c, S, x, y, i * 1.9 + 3.2, 6, .3, 1, S('leaf'), 2.8, { ink: .4 }); A.flower(c, x, y, r, S.stone || S.pale ? 'stone' : 'white', i, .8, S.lod, S.line('leaf')); }); }
      void t;
    };
    W.add({ id: 'lostglove', name: '片方の手袋', size: [92, 84], box: box(-54, 50, -94, 16), draw, anchors: () => ({ cuff: [0, -8], center: [0, -36], tip: [2, -80] }), face: [0, -31, { k: 1.25, gap: 11, mouth: 10 }], states: { normal: '巨人の手袋' } },
      { mat: 'plant', ice: [[-28, 3, 10, -.3], [26, 4, 8, .3]], glint: [[-4, -62, 10]], foot: 34, hit: 'center', like: 'basket', why: 'フィンの頭が すっぽり入る大きさ', touch: [W.touch('手首の ひも', [0, -10], [.35, .5], '両手でかかえる')], chip: { core: 'wood', plain: 1, thin: .8, hole: [[-16, -44], [-8, -48], [-2, -42], [4, -45], [2, -36], [6, -30], [-3, -31], [-9, -26], [-12, -34]], inner: (g, S) => { g.fillStyle = at(S('soil'), .6); g.fillRect(-30, -60, 60, 50); }, shards: [] } });
  }

  // ---- 塔の髪かざり ---- 紙と針金。七本の塔が、輪の上に一列。まんなかの一本が、いちばん高い
  {
    const T7 = [[-32, 17, 'paper', -.12], [-23, 22, 'red', -.08], [-12, 26, 'paper', -.04], [0, 33, 'ochre', 0], [12, 25, 'teal', .05], [23, 21, 'paper', .08], [32, 16, 'violet', .14]];
    const draw = (c, G, o) => {
      const S = E.skin(o), wire = S('iron'), pp = S('paper'), ink = S.line('paper'), rib = S('velvet'); E.ground(c, S, 74, 0, 0, 5);
      // 輪のうしろ半分
      line(c, V.arc(0, -8, 35, 8, PI, TAU), S.line('metal'), 3.4, true); line(c, V.arc(0, -8, 35, 8, PI, TAU), at(wire, 3), 1.5, true);
      T7.forEach(([x, h, mat, r], i) => { const w = i === 3 ? 6 : 4.9, y = -4 + (1 - (x / 35) ** 2) * 4, col = S(mat), p = pathOf(k => { const H = h; [[-w, 0], [-w, -H + 5], [-w * 1.25, -H + 5], [-w * 1.25, -H], [-w * .6, -H], [-w * .6, -H + 2.4], [w * .6 - w * .9, -H + 2.4], [w * -.3, -H], [w * .3, -H], [w * .3, -H + 2.4], [w * .6, -H + 2.4], [w * .6, -H], [w * 1.25, -H], [w * 1.25, -H + 5], [w, -H + 5], [w, 0]].forEach((q, j) => j ? k.lineTo(...q) : k.moveTo(...q)); k.closePath(); });
        c.save(); c.translate(x, y - 3); c.rotate(r); if (S.lw) stroke(c, p, ink, S.lw * .85); fill(c, p, lin(c, -w, 0, w, 0, at(col, 4.2), at(col, 3.4), at(col, 2.4)));
        if (S.lod) { line(c, [[w * .1, -1], [w * .1, -h + 5]], alpha(at(col, 1), .35), .7); c.fillStyle = i === 3 ? at(S('sun'), 3.4) : alpha(at(col, .4), .85); c.beginPath(); c.arc(0, -h * .56, 1.7, PI, 0); c.lineTo(1.7, -h * .56 + 3.6); c.lineTo(-1.7, -h * .56 + 3.6); c.fill(); line(c, [[-w + .6, -1], [-w + .6, -h + 6]], alpha(at(col, 5), .8), .8); line(c, [[-w * .5, 1], [-w * .5, -4], [w * .5, -4], [w * .5, 1]], at(wire, 3.6), .8); } c.restore(); });
      // 手前の輪。布を巻いてある
      const front = V.arc(0, -8, 35, 8, 0, PI); line(c, front, S.line('wood'), 6.6, true); line(c, front, at(rib, 2.4), 4.6, true); if (S.lod) { line(c, front.map(q => [q[0], q[1] - 1.2]), alpha(at(rib, 4), .8), 1, true); front.forEach(([x, y], i) => { if (i % 3 === 1) line(c, [[x - 1.2, y - 2.2], [x + 1.4, y + 2.2]], alpha(at(rib, .6), .7), .9); }); }
      line(c, [[34, -8], [39, -3], [36, 2], [40, 5]], S.line('metal'), 2, true); line(c, [[34, -8], [39, -3], [36, 2], [40, 5]], at(wire, 4), .9, true); void pp;
    };
    W.add({ id: 'lostcrown', name: '塔の髪かざり', size: [74, 46], box: box(-46, 48, -48, 12), draw, anchors: () => ({ center: [0, -18], tip: [0, -40] }), face: [0, -2, { k: .8, gap: 8 }], states: { normal: '七本の塔' } },
      { mat: 'paper', ice: [[-30, 3, 7, -.3], [30, 3, 6, .3]], glint: [[0, -22, 7]], foot: 34, hit: 'center', like: 'kite', held: 1, why: '子どもの頭にのる輪', touch: [W.touch('輪', [0, -4], [.8, .95], '頭にのせる')], chip: { core: 'paper', plain: 1, thin: .8, hole: [[17, -16], [22, -20], [29, -14], [34, -20], [32, -30], [20, -34], [15, -26]], shards: [], scraps: [[26, 5, 8, 3], [-12, 7, 7, -3]] } });
  }

  // ---- 木の笛 ---- パンの形。三つの切れ目が焼き目で、四つの穴が指の穴。左が吹き口
  {
    const OUT = new Path2D('M-34 -15C-34 -20 -29 -21 -25 -21C-20 -32 -5 -36 9 -35C24 -34 35 -27 35 -16C35 -5 22 0 6 0C-9 0 -21 -3 -25 -10C-30 -10 -34 -11 -34 -15Z');
    const draw = (c, G, o) => {
      const S = E.skin(o), w = S('crust'), p = S('pine'), ink = S.line('wood'), R = rng(4, 71); E.ground(c, S, 66, 0, 2, 5); if (S.lw) stroke(c, OUT, ink, S.lw); fill(c, OUT, lin(c, -8, -36, 8, 2, [0, at(w, 4.2)], [.45, at(w, 3)], [1, at(w, 1.4)]));
      clip(c, OUT, () => {
        fill(c, B.path('M-40 -30H-24V4H-40Z'), alpha(at(p, 3.6), .9)); line(c, [[-24, -23], [-22.6, -15], [-24, -7]], alpha(ink, .8), 1.3, true); if (S.lod) { for (let i = 0; i < 8; i++) { const y = -31 + i * 4; line(c, [[-22, y + R.pm(1)], [0, y - 2 + R.pm(1.4)], [32, y + R.pm(1.6)]], alpha(at(w, i < 3 ? 1.8 : .8), .32), .8, true); } el(c, -7, -30, 13, 2.4, alpha('#fff2cc', .5), 0, 0, -.12); }
        // パンの切れ目
        [[-10, -27, 6], [4, -29, 7], [18, -26, 6]].forEach(([x, y, l]) => { const q = [[x - 2, y + 10], [x + 1, y + 3], [x + l, y - 2]]; line(c, q, at(w, .9), 5, true); line(c, q, at(S('crumb'), 3), 3, true); if (S.lod) line(c, q.map(k => [k[0] - .8, k[1] - .5]), at(S('crumb'), 4.6), 1, true); });
      });
      [[-13, -8], [-2, -6.4], [9, -6.4], [20, -8.4]].forEach(([x, y]) => { el(c, x, y, 2.7, 2.1, at(w, .2)); if (S.lod) { c.strokeStyle = alpha(at(w, 4.8), .8); c.lineWidth = .9; c.beginPath(); c.ellipse(x, y + .5, 2.8, 2.2, 0, .2, PI - .2); c.stroke(); } }); el(c, -33, -15.4, 1.6, 2.6, at(w, .2), ink, .8);
      line(c, [[33, -20], [40, -24], [42, -15], [37, -9]], ink, 2.6, true); line(c, [[33, -20], [40, -24], [42, -15], [37, -9]], at(S('rope'), 3.4), 1.3, true);
    };
    W.add({ id: 'lostflute', name: '木の笛', size: [70, 38], box: box(-42, 50, -44, 10), draw, anchors: () => ({ mouth: [-34, -15], center: [2, -17] }), face: [8, -20, { k: .75, gap: 8, mouth: 8 }], states: { normal: 'パンの形' } },
      { mat: 'wood', ice: [[-24, 2, 7, -.3], [27, 2, 6, .3]], glint: [[-4, -20, 8]], foot: 28, hit: 'center', held: 1, why: '子どもの両手におさまる', touch: [W.touch('吹き口', [-34, -15], [.72, .8], '口にあてる')], chip: { core: 'wood', plain: 1, lip: 6, hole: [[12, -38], [15, -30], [20, -26], [24, -29], [29, -23], [38, -22], [38, -38]], inner: (g, S) => { g.fillStyle = at(S('crust'), .1); g.fillRect(8, -40, 30, 24); }, shards: [[36, 4, 5], [42, 6, 3]] } });
  }

  // ---- 片眼鏡 ---- 折りたたみの柄と、長いくさり。硝子のむこうの棚が、すこし大きく見える
  {
    const X = -2, Y = -36, r = 17; const links = [[13, -28], [20, -20], [20, -9], [12, -3], [0, -2], [-12, -3], [-19, -6]];
    const draw = (c, G, o) => {
      const S = E.skin(o), g = S('brass'), gl = S('glass'), ink = S.line('metal'); E.ground(c, S, 44, 0, 0, 4.4);
      line(c, [[X, Y + r], [X - 2, -8], [X - 5, -.5]], ink, 6, true); line(c, [[X, Y + r], [X - 2, -8], [X - 5, -.5]], at(g, 2.5), 3.6, true); if (S.lod) line(c, [[X - 1, Y + r], [X - 3, -8], [X - 6, -1]], at(g, 4.4), 1, true); el(c, X - 1, Y + r + 2, 4.4, 3.4, at(g, 3), ink, 1.3);
      if (S.lod) el(c, X, Y, r - 2, r - 2, alpha(at(gl, 4), .22)); c.save(); c.beginPath(); c.arc(X, Y, r - 2, 0, TAU); c.clip(); c.fillStyle = lin(c, X - r, Y - r, X + r, Y + r, alpha(at(gl, 5), .75), alpha(at(gl, 3.6), .28), alpha(at(gl, 2), .5)); c.fillRect(X - r, Y - r, r * 2, r * 2); c.restore();
      c.lineWidth = 5.4; c.strokeStyle = ink; c.beginPath(); c.arc(X, Y, r, 0, TAU); c.stroke(); c.lineWidth = 3.2; c.strokeStyle = lin(c, X - r, Y - r, X + r, Y + r, at(g, 4.8), at(g, 3), at(g, 1.4)); c.stroke(); if (S.lod) { c.lineWidth = .8; c.strokeStyle = alpha(at(g, .6), .8); c.beginPath(); c.arc(X, Y, r - 1.8, 0, TAU); c.stroke(); }
      if (!S.plain) { c.fillStyle = '#ffffffd8'; c.beginPath(); sliver(c, X - 11, Y - 1, X - 2, Y - 12, 2.4, -3); c.fill(); el(c, X + 7, Y + 7, 2.4, 1.2, '#ffffff90', 0, 0, -.7); }
      const pts = E.spline(links, 6); for (let i = 0; i < pts.length; i += S.lod ? 1 : 2) { const [x, y] = pts[i]; el(c, x, y, 2, 1.4, at(g, i % 2 ? 3.8 : 2.2), ink, .9, i); } el(c, 14, -31, 2.6, 2.6, at(g, 3.6), ink, 1.1); el(c, -20, -5, 3.2, 3, at(g, 3.4), ink, 1.1); rivet(c, -20, -5, .9, g);
    };
    const live = (c, G, o) => { const S = E.skin(o); if (S.plain || S.ice || o.calm) return; const u = o.t * .22 % 1; if (u > .3) return; const k = u / .3; c.save(); c.beginPath(); c.arc(X, Y, r - 2, 0, TAU); c.clip(); c.fillStyle = alpha('#ffffff', .55 * sin(k * PI)); c.beginPath(); const x = X - r * 1.6 + k * r * 3; c.moveTo(x, Y + r); c.lineTo(x + 9, Y - r); c.lineTo(x + 15, Y - r); c.lineTo(x + 6, Y + r); c.fill(); c.restore(); };
    W.add({ id: 'lostlens', name: '片眼鏡', size: [46, 60], box: box(-30, 30, -60, 10), draw, live, anchors: () => ({ glass: [X, Y], center: [X, Y] }), face: [X, Y, { k: .8, gap: 7, mouth: 7 }], states: { normal: '棚にもたせてある' } },
      { mat: 'metal', ice: [[-15, 1, 6, -.3], [16, 1, 5, .3]], glint: [[X, Y, 10]], foot: 20, hit: 'glass', like: 'rlamp', held: 1, why: '大人の目のくぼみに はまる輪', touch: [W.touch('柄', [X - 2, -10], [.78, .86], '目にあてる')], chip: { core: 'china', plain: 1, thin: 1, hole: [[X - 3, Y - 14], [X + 4, Y - 8], [X + 1, Y - 2], [X + 8, Y + 2], [X + 14, Y - 3], [X + 10, Y - 13], [X + 3, Y - 16]], after: (g, S, ink) => [[[X + 1, Y - 2], [X - 7, Y + 4], [X - 14, Y + 3]], [[X + 1, Y - 2], [X + 1, Y + 7], [X + 5, Y + 14]]].forEach(q => { line(g, q, alpha('#ffffff', .95), 1.2); line(g, q.map(k => [k[0] + .8, k[1] + .7]), alpha(ink, .6), .7); }), shards: [[14, 4, 3.4]] } });
  }

  // ---- 金づち ---- 頭を下にして立ててある。柄に、子どもの字
  {
    const S0 = [[10, -14], [25, -66]], dx = S0[1][0] - S0[0][0], dy = S0[1][1] - S0[0][1];
    const draw = (c, G, o) => {
      const S = E.skin(o), w = S('oak'), g = S('iron'), ink = S.line('metal'), R = rng(5, 8); E.ground(c, S, 62, 0, 0, 5);
      E.tube(c, [[4, -6, 4.8], [10, -22, 5], [17, -44, 4.4], [22, -62, 5.4], [24, -68, 4.6]], w, S, { ink: S.line('wood'), v: 3 }); if (S.lod) { for (let i = 0; i < 5; i++) line(c, [[8 + i * 3.2 - 1.6, -20 - i * 10], [9.6 + i * 3.2 - 1.2, -25 - i * 10]], alpha(at(w, 1), .6), .7); }
      // 柄の字。下から上へ
      if (S.lod) { c.save(); c.translate(9.4, -20); c.rotate(-1.27); W.glyph(c, '高いところきんし', -1, -2.6, 5.3, alpha(S.plain ? at(w, .2) : '#3a1a20', .95), .95); c.restore(); }
      // 頭。左が打つ面、右が釘ぬき
      const head = B.path('M-29 -20C-31 -20 -32 -18 -32 -11C-32 -3 -31 -1 -29 -1L-21 -2L-19 -4H7C15 -4 23 -2 30 3C31 0 27 -8 20 -13C15 -17 10 -18 5 -18H-19L-21 -20Z'); if (S.lw) stroke(c, head, ink, S.lw); fill(c, head, lin(c, 0, -20, 0, 0, [0, at(g, 4.3)], [.3, at(g, 3.2)], [.62, at(g, 2)], [1, at(g, 1)]));
      clip(c, head, () => { if (!S.lod) return; line(c, [[-20, -20], [-19, -2]], alpha(at(g, .3), .8), 1.4); line(c, [[-28, -18.4], [-22, -18.4]], alpha(at(g, 5), .9), 1.3); line(c, [[-17, -16.4], [6, -16.4], [17, -13]], alpha(at(g, 5), .75), 1.1, true); line(c, [[14, -9], [30, 1]], at(g, .4), 1.6, true); V.grain(c, R, { x0: -32, x1: 28, y0: -20, y1: 0 }, 26, [alpha(at(g, 4.6), .3), alpha(at(S('clay'), 2.2), .34)], .8); });
      if (S.lod) { el(c, 5.4, -17.4, 5.4, 1.9, at(w, 2), ink, .9); line(c, [[3, -17.4], [8, -17.4]], at(g, 4), 1.2); }
    };
    void dx; void dy;
    W.add({ id: 'losthammer', name: '金づち', size: [66, 72], box: box(-38, 38, -80, 12), draw, anchors: () => ({ head: [-8, -11], center: [2, -26], grip: [22, -60] }), face: [-8, -11, { k: .62, gap: 8 }], states: { normal: '柄に ほった字' } },
      { mat: 'metal', ice: [[-26, 2, 8, -.3], [22, 4, 6, .3]], glint: [[-10, -12, 7]], foot: 28, hit: 'head', like: 'rlamp', held: 1, why: '大工の片手づち', touch: [W.touch('柄', [18, -46], [.4, .5], '片手でにぎる')], snap: { line: [[-10, -40], [10, -38], [18, -43], [44, -40]], move: [3, 2, 17, 15, -40], bones: [[[10, -40], [20, -40]]], l: 7, chips: 1 } });
  }

  // ---- 凧の糸まき ---- 十文字の板に、青い糸。名前は半分だけ
  {
    const draw = (c, G, o) => {
      const S = E.skin(o), w = S('pine'), t = S('blue'), ink = S.line('wood'), R = rng(8, 15); E.ground(c, S, 56, 0, 0, 5);
      const bar = (x0, y0, x1, y1, r) => { const p = A.limbPath([[x0, y0, r], [x1, y1, r]]); if (S.lw) stroke(c, p, ink, S.lw); fill(c, p, lin(c, x0, y0 - r, x0, y0 + r, at(w, 4), at(w, 2.6), at(w, 1.7))); };
      bar(-26, -44, 26, -44, 4.6); bar(-26, -5, 26, -5, 4.6); [-17, 17].forEach(x => { const p = shape([[x - 4, -46], [x + 4, -46], [x + 4, -3], [x - 4, -3]]); if (S.lw) stroke(c, p, ink, S.lw); fill(c, p, lin(c, x - 4, 0, x + 4, 0, at(w, 4), at(w, 2.2))); });
      const roll = B.path('M-20 -40C-23 -31 -23 -18 -20 -10C-8 -5 8 -5 20 -10C23 -18 23 -31 20 -40C8 -44 -8 -44 -20 -40Z'); if (S.lw) stroke(c, roll, S.line('glass'), S.lw); fill(c, roll, lin(c, 0, -43, 0, -6, [0, at(t, 2)], [.28, at(t, 4)], [.6, at(t, 2.8)], [1, at(t, 1)]));
      clip(c, roll, () => { const n = S.lod ? 15 : 7; for (let i = 0; i < n; i++) { const y = -42 + i * 36 / n, k = R.pm(3); line(c, [[-24, y + k], [0, y + 2.4 + R.pm(1)], [24, y - k]], alpha(at(t, i % 3 ? 1 : 4.6), i % 3 ? .55 : .6), i % 3 ? .9 : 1, true); } line(c, [[-22, -16], [2, -30], [22, -36]], alpha(at(t, 5), .8), 1.3, true); });
      if (S.lod) { const col = alpha(S.plain ? at(w, .3) : '#5a2c30', .9); W.scrawl(c, R, -22, -44, 18, col, 1.1, 3.4); line(c, [[-2, -46.6], [0, -41.6]], alpha(at(w, 5), .9), 1); el(c, 24, -44, 1.5, 1.5, at(w, .4)); }
    };
    const TAIL = [[20, -14], [30, -8], [27, 1], [36, 3]], live = (c, G, o) => { const S = E.skin(o), k = o.calm || S.ice ? 0 : sin(o.t * 1.4) * 1.6, q = TAIL.map(([x, y], i) => [x + k * i * .4, y - Math.abs(k) * (i === 2 ? .5 : 0)]); line(c, q, S.line('glass'), 2.2, true); line(c, q, at(S('blue'), 3.6), 1.1, true); };
    W.add({ id: 'lostreel', name: '凧の糸まき', size: [58, 52], box: box(-38, 44, -58, 12), draw, live, anchors: () => ({ center: [0, -25], end: [36, 3] }), face: [0, -25, { k: .85, gap: 8, mouth: 8 }], states: { normal: '名前は 半分だけ' } },
      { mat: 'wood', ice: [[-22, 2, 7, -.3], [22, 2, 6, .3]], glint: [[-2, -26, 9]], foot: 28, hit: 'center', held: 1, why: '両手で持ってまわす枠', touch: [W.touch('横木', [22, -44], [.5, .62], '両手で持つ')], snap: { line: [[-40, -30], [-19, -28], [-15, -31], [15, -27], [19, -30], [40, -28]], move: [3, 1, 9, 17, -28], bones: [[[-21, -29], [-13, -30]], [[13, -28], [21, -29]]], l: 5, chips: 1 } });
  }

  // ---- 花のスプーン ---- 棚の背にもたれて立つ。すくう所は、長く使って片側だけ すりへっている
  {
    const draw = (c, G, o) => {
      const S = E.skin(o), g = S('silver'), ink = S.line('metal'); E.ground(c, S, 30, 0, 0, 4); c.rotate(.09);
      E.tube(c, [[0, -22, 1.9], [-.8, -34, 2], [.4, -48, 2.5], [0, -60, 3]], g, S, { ink, v: 3 });
      const bowl = B.path('M0 -27C9 -26 13 -17 11.4 -9C10 -2.4 5.4 0 .6 0C-5 0 -9.6 -3 -11 -10C-12.4 -18 -9 -26 0 -27Z'); if (S.lw) stroke(c, bowl, ink, S.lw); fill(c, bowl, lin(c, -11, -26, 11, 0, [0, at(g, 4.6)], [.5, at(g, 3.3)], [1, at(g, 1.6)])); const dip = B.path('M0 -24C7 -23 10 -16 8.8 -9.6C7.4 -4.6 4 -3 .4 -3C-4 -3 -7.4 -5 -8.6 -10.6C-9.6 -17 -6.6 -23 0 -24Z');
      fill(c, dip, lin(c, -8, -24, 8, -3, [0, at(g, 1.6)], [.5, at(g, 3)], [1, at(g, 4.6)])); if (S.lod) { el(c, 3.6, -8.4, 3, 2, alpha('#ffffff', S.plain ? .3 : .75), 0, 0, -.6); line(c, [[-6.4, -18], [-4, -21.4]], alpha(at(g, 5), .7), 1); line(c, [[-10, -14], [-8.6, -6], [-4, -1.4]], alpha(at(g, 5), .9), .9, true); }
      // 柄の先の、花のほりもの。花びら五つと、葉が二枚
      const X = 0, Y = -65; [[-1, 1], [1, 1]].forEach(([s]) => { const p = pathOf(k => { k.moveTo(0, -57); k.quadraticCurveTo(s * 8, -60, s * 8.4, -54); k.quadraticCurveTo(s * 3, -52, 0, -57); k.closePath(); }); if (S.lw) stroke(c, p, ink, 1.5); fill(c, p, at(g, s < 0 ? 4 : 2.6)); }); for (let i = 0; i < 5; i++) { const a = -PI / 2 + i * TAU / 5; el(c, X + cos(a) * 5, Y + sin(a) * 5, 4.4, 4.4, at(g, 3), ink, 2.2); } for (let i = 0; i < 5; i++) { const a = -PI / 2 + i * TAU / 5, x = X + cos(a) * 5, y = Y + sin(a) * 5; el(c, x, y, 4.1, 4.1, at(g, i === 0 || i === 4 ? 4.3 : i === 1 ? 3.2 : 2.5)); if (S.lod) line(c, [[X + cos(a) * 3, Y + sin(a) * 3], [X + cos(a) * 7, Y + sin(a) * 7]], alpha(at(g, 1), .6), .8); }
      el(c, X, Y, 2.8, 2.8, at(S('brass'), 3.4), ink, 1); if (S.lod) el(c, X - .8, Y - .9, 1, .9, at(S('brass'), 5)); void lathe; void barrelLight; void max; void min;
    };
    W.add({ id: 'lostspoon', name: '花のスプーン', size: [34, 76], box: box(-22, 26, -84, 8), draw, anchors: () => ({ flower: [6, -65], bowl: [1, -13], center: [2, -36] }), face: [0, -14, { k: .55, gap: 7 }], states: { normal: '使いこんである' } },
      { mat: 'metal', ice: [[-9, 1, 6, -.3], [10, 1, 5, .3]], glint: [[1, -40, 7]], foot: 13, hit: 'bowl', like: 'rlamp', held: 1, why: '台所の大さじ', touch: [W.touch('柄', [3, -44], [.42, .56], '片手でにぎる')], snap: { line: [[-20, -42], [-3, -40], [4, -43], [24, -41]], move: [3, 2, 24, 3, -41], bones: [[[-1, -41], [4, -42]]], l: 2.4, core: 'china' } });
  }
  W.group('一層　なくしたもの', '棚に、一つずつ。どれも持ち主が ちがう', ['lostsock', 'lostglove', 'lostcrown', 'lostflute', 'lostlens', 'losthammer', 'lostreel', 'lostspoon']);
})(ObjectArt);
