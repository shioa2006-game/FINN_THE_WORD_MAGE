/* 名の塔　五層・六層。円い卓、塔のしるしの いす、半分の紙、七つの茶わん、来客の帳面。
   五層と六層は、同じ部屋の「忘れられた姿」と「待っている姿」。卓といすは同じ絵を使い、色は背景の光で変わる。
   いすの向きは 1〜7。背の彫刻を省くときは、向きに別の印を添えて絵を分ける。 */
(A => {
  'use strict';
  const { rng, lerp, alpha, pathOf, fill, stroke, clip, sliver, TAU } = A, M = A.matter, E = A.soft, B = A.brush, W = A.tower, V = A.vivid, { at, line, lin, el, shape, quad, plank, rivet } = M, { sin, cos, PI, max, min, abs } = Math;
  const P = A.LINK.PLAIN, pick = (...n) => n.map(k => P.find(r => r[0] === k));

  // 手前の一席を起点にする。七客の皿と、卓のくぼみは同じ楕円から採る。
  const seats = Array.from({length:7}, (_,i) => {
    const a = PI/2 + i*TAU/7;
    return [cos(a)*122, sin(a)*30];
  });
  // ---- 円い卓 ---- 縁に七つの くぼみ。長く手を置いた所だけ、すりへって明るい
  {
    const Y = -92, rx = 160, ry = 41, SEAT = seats.map(([x,y]) => [x,Y+y]);
    const draw = (c, G, o) => {
      const S = E.skin(o), w = S('walnut'), u = S('oak'), g = S('brass'), ink = S.line('wood'), R = rng(3, 330); E.ground(c, S, 214, 0, 0, 12);
      // 脚。ろくろの太い柱と、四つの足
      [[-1, 1], [1, 1], [-.36, 1.5], [.36, 1.5]].forEach(([s, k]) => { const q = B.path(`M${s * 14} -32C${s * 40} -30 ${s * 64} -20 ${s * 82} ${-4 + k * 4}L${s * 70} ${2 + k * 5}C${s * 56} -8 ${s * 34} -14 ${s * 12} -12Z`); if (S.lw) stroke(c, q, ink, S.lw); fill(c, q, lin(c, 0, -30, 0, 8, at(w, s < 0 ? 4 : 3), at(w, 1.2))); }); const col = M.lathe([[-60, 22], [-52, 17], [-42, 25], [-30, 28], [-18, 24], [-9, 28]]); if (S.lw) stroke(c, col, ink, S.lw); c.fillStyle = M.barrelLight(c, -28, 28, w, 'gloss'); c.fill(col); if (S.lod) [-44, -20].forEach(y => line(c, V.arc(0, y, 25, 5, .1, PI - .1), alpha(at(w, .3), .7), 1.6, true));
      // 天板。厚みのある縁
      const rim = pathOf(p => { p.moveTo(-rx, Y); p.ellipse(0, Y, rx, ry, 0, PI, 0, true); p.lineTo(rx - 3, Y + 13); p.ellipse(0, Y + 13, rx - 3, ry, 0, 0, PI); p.closePath(); }); if (S.lw) { stroke(c, rim, ink, S.lw * 1.2); el(c, 0, Y, rx, ry, null, ink, S.lw * 1.2); } c.fillStyle = M.barrelLight(c, -rx, rx, w, 'gloss', -.2); c.fill(rim); if (S.lod) { line(c, V.arc(0, Y + 8, rx - 2, ry, .06, PI - .06), alpha(at(g, 3.6), .8), 1.6, true); line(c, V.arc(0, Y + 11.6, rx - 3, ry, .06, PI - .06), alpha(at(w, .3), .8), 1.4, true); }
      const top = V.oval(0, Y, rx, ry); fill(c, top, lin(c, -120, Y - ry, 120, Y + ry, [0, at(u, 3.7)], [.5, at(u, 2.8)], [1, at(u, 1.8)]));
      clip(c, top, () => { if (S.lod) { for (let i = -7; i <= 7; i++) { const y = Y + i * 5.8; line(c, [[-rx, y], [rx, y]], alpha(at(u, .6), .4), 1); for (let j = 0; j < 4; j++) { const x = R.pm(rx), l = R.in(18, 60); line(c, [[x, y + R.in(1, 5)], [x + l, y + R.in(1, 5)]], alpha(at(u, R() < .5 ? 1.2 : 4.4), .3), .7, true); } } }
        // まんなかの すりへり と、道の線
        el(c, 0, Y, 42, 11, alpha(at(u, 4.8), .32)); SEAT.forEach(([x, y]) => { line(c, [[x * .36, Y + (y - Y) * .36], [x * .74, Y + (y - Y) * .74]], alpha(at(u, 1), .5), 1.4); });
        SEAT.forEach(([x, y], i) => { el(c, x, y, 23, 7, at(u, 1.1)); el(c, x + .8, y + 1.2, 21.4, 5.9, lin(c, 0, y - 6, 0, y + 7, at(u, 2.2), at(u, 4.2))); if (S.lod) { line(c, V.arc(x, y, 22, 6.6, .3, PI - .4), alpha(at(u, 5), .7), 1, true); } void i; }); });
      if (S.lod) { el(c, 0, Y, 13, 3.6, at(g, 2.8), ink, 1); el(c, -2, Y - .8, 7, 1.5, at(g, 4.4)); line(c, V.arc(0, Y, rx - 3, ry - 1.8, PI * 1.04, PI * 1.6), alpha(at(u, 5), .6), 1.5, true); }
      if (S.wet) M.sheen(c, [[-90, Y - 6, 26, 1.4, .06], [40, Y + 14, 22, 1.2, -.04], [-20, Y + 24, 16, 1, 0]]);
    };
    W.add({ id: 'roundtable', name: '円い卓', size: [330, 120], box: { x0: -174, x1: 174, y0: -142, y1: 22 }, draw, anchors: () => ({ top: [0, -92], center: [0, -80], seats: SEAT.map(q => [q[0], q[1]]) }), face: [0, -88, { k: 1.2, gap: 14, mouth: 11 }], states: { normal: '七つの くぼみ' } },
      { mat: 'wood', ice: [[-78, 8, 14, -.3], [78, 8, 11, .3]], glint: [[-70, -92, 18], [50, -84, 14]], foot: 92, hit: 'top', why: '七人で かこむ。人の腰の高さ', touch: [W.touch('天板', [-140, -92], [.42, .5], '手を置く')], snap: { line: [[60, -160], [66, -104], [58, -86], [70, -64], [62, -40]], move: [6, 5, 7, 60, -70], bones: [[[58, -88], [72, -64]]], l: 9, chips: 1 } });
  }

  // ---- 塔のしるしの いす ----
  {
    // 置く向き。1・5 は横、2〜4 は正面、6・7 は背中。lean は背もたれの ずれ
    const WAY = [0, { lean: -15, side: 1 }, { lean: -7 }, { lean: 0 }, { lean: 7 }, { lean: 15, side: 1 }, { lean: 7, back: 1 }, { lean: -7, back: 1 }], CUSH = [0, 'velvet', 'teal', 'ochre', 'navy', 'grey', 'plum', 'olive'];
    const leg = (c, S, x0, y0, x1, y1, r, w, v) => E.tube(c, [[x0, y0, r], [(x0 + x1) / 2 + .6, (y0 + y1) / 2, r * .82], [x1, y1, r]], w, S, { ink: S.line('wood'), v });
    const PLAIN = 8, direction = G => G.seed & 7;
    const rest = (c, S, x, y, back, seed, plain) => { // 背もたれ。上のまんなかに しるし
      const w = S('walnut'), k = S(CUSH[seed]), g = S('brass'), ink = S.line('wood'), p = B.path(`M${x - 25} ${y}L${x - 28} ${y - 46}C${x - 27} ${y - 60} ${x - 13} ${y - 60} ${x} ${y - 66}C${x + 13} ${y - 60} ${x + 27} ${y - 60} ${x + 28} ${y - 46}L${x + 25} ${y}Z`), q = B.path(`M${x - 17} ${y - 7}L${x - 19.6} ${y - 42}C${x - 18} ${y - 50} ${x - 9} ${y - 49} ${x} ${y - 53}C${x + 9} ${y - 49} ${x + 18} ${y - 50} ${x + 19.6} ${y - 42}L${x + 17} ${y - 7}Z`);
      if (S.lw) stroke(c, p, ink, S.lw); fill(c, p, lin(c, x - 26, y - 60, x + 26, y, at(w, 4), at(w, 2.7), at(w, 1.6))); if (S.lod) { stroke(c, q, at(w, .4), 2.4); line(c, [[x - 25, y - 6], [x - 26.4, y - 46]], alpha(at(w, 5), .6), 1.1); }
      if (back) { [-10, 0, 10].forEach(d => plank(c, quad([[x + d - 4.4, y - 8], [x + d - 4.8, y - 46], [x + d + 4.8, y - 46], [x + d + 4.4, y - 8]]), w, rng(seed + d, 2), { v: 2.2, lod: S.lod, knot: 0 })); } else { fill(c, q, E.puff(c, x, y - 28, 22, 26, k, 2.6)); if (S.lod) [[-8, -20], [8, -20], [-8, -36], [8, -36]].forEach(([a, b]) => { el(c, x + a, y + b, 1.5, 1.5, at(k, .8)); line(c, [[x + a - 4, y + b - 3], [x + a, y + b], [x + a + 4, y + b - 3]], alpha(at(k, .9), .5), .9, true); }); }
      if (plain) {
        // 取付金具ごとない。木口の細い照りだけを残す。
        if (S.lod) {
          line(c, [[x-23,y-53],[x-12,y-57],[x,y-62],[x+18,y-54]], alpha(at(w,5),.75),1.4,true);
          line(c, [[x-10,y-54],[x-3,y-56],[x+6,y-55]], alpha(at(w,1),.55),.8,true);
        }
        return;
      }
      const m = V.oval(x, y-60,10.4,10.3);
      if(S.lw) stroke(c,m,S.line('metal'),S.lw);
      fill(c,m,lin(c,x-8,y-68,x+8,y-52,at(g,4.9),at(g,3.9),at(g,2.4)));
      W.mark(c,x,y-59.8,.92,S.plain ? at(g,.4) : '#462335',at(g,4.8));
    };
    const seat = (c, S, x, y, seed) => { const w = S('walnut'), k = S(CUSH[seed]), ink = S.line('wood'), f = shape([[x - 27, y - 13], [x + 27, y - 13], [x + 32, y + 3], [x - 32, y + 3]]), e = shape([[x - 32, y + 3], [x + 32, y + 3], [x + 31, y + 11], [x - 31, y + 11]]); if (S.lw) { stroke(c, f, ink, S.lw); stroke(c, e, ink, S.lw); } fill(c, e, lin(c, 0, y + 3, 0, y + 11, at(w, 3.4), at(w, 1.6))); fill(c, f, at(w, 3)); const p = B.path(`M${x - 24} ${y - 12}C${x - 10} ${y - 17} ${x + 10} ${y - 17} ${x + 24} ${y - 12}C${x + 29} ${y - 6} ${x + 30} ${y} ${x + 27} ${y + 3}C${x + 10} ${y + 6} ${x - 10} ${y + 6} ${x - 27} ${y + 3}C${x - 30} ${y} ${x - 29} ${y - 6} ${x - 24} ${y - 12}Z`); if (S.lw) stroke(c, p, S.line('wood'), 1.5); fill(c, p, E.puff(c, x, y - 4, 32, 13, k, 2.8)); if (S.lod) { el(c, x + 1, y - 4, 13, 4, alpha(at(k, 1), .34)); E.stitch(c, V.arc(x, y - 4, 24, 7, 0, PI), alpha(at(k, 4.8), .7), .8, 2, 1.8); } };
    const draw = (c, G, o) => {
      const S = E.skin(o), w = S('walnut'), n = direction(G), plain = !!(G.seed & PLAIN), q = WAY[n] || WAY[3], L = q.lean, r = q.side ? 1 : 0; E.ground(c, S, 74, 0, L * .2, 5.6); const y = -44;
      if (q.back) { leg(c, S, -25 - L * .4, y + 4, -26 - L * .5, -7, 3.2, w, 1.9); leg(c, S, 25 - L * .4, y + 4, 26 - L * .5, -7, 3.2, w, 1.5); c.save(); c.translate(-L * .5, -5); seat(c, S, 0, y, n); c.restore(); leg(c, S, -25 + L * .3, y + 8, -27 + L * .3, 0, 3.6, w, 3); leg(c, S, 25 + L * .3, y + 8, 27 + L * .3, 0, 3.6, w, 2.3); rest(c, S, L * .4, y + 10, 1, n, plain); }
      else { leg(c, S, -23 + L, y - 4, -24 + L, -8, 3, w, 1.8); leg(c, S, 23 + L, y - 4, 24 + L, -8, 3, w, 1.4); rest(c, S, L * (1 + r * .3), y - 6, 0, n, plain); seat(c, S, 0, y, n); leg(c, S, -27, y + 10, -28, 0, 3.6, w, 3); leg(c, S, 27, y + 10, 28, 0, 3.6, w, 2.3); if (S.lod) { line(c, [[-27, -16], [27, -16]], S.line('wood'), 4.4); line(c, [[-27, -16.4], [27, -16.4]], at(w, 3), 2.2); } }
      if (S.has('sat') && S.lod) { line(c, [[-34, -70], [-40, -76]], alpha('#ffe9b0', .8), 1.6); }
    };
    W.add({ id: 'sevenchair', name: '塔のしるしの いす', size: [70, 116], box: { x0: -58, x1: 58, y0: -132, y1: 13 }, draw, anchors: G => ({ seat: [0, -48], mark: [(WAY[direction(G)] || WAY[3]).lean, -110], center: [0, -56] }), face: [0, -76, { k: .84, gap: 9, mouth: 9 }], seeds: [1, 2, 3, 4, 5, 6, 7 | PLAIN], states: { normal: '向きと 布の色が、七つとも ちがう' } },
      { mat: 'wood', ice: [[-28, 2, 9, -.3], [28, 3, 7, .3]], glint: [[-6, -84, 12]], foot: 34, hit: 'seat', like: 'chair', why: '大人の腰かけ。座面は ひざの上', touch: [W.touch('座面', [0, -48], [.18, .28], 'すわる')], snap: { line: [[-60, -30], [-27, -28], [-10, -32], [10, -27], [27, -30], [60, -27]], move: [3, 2, 8, 24, -28], bones: [[[-31, -29], [-24, -29]], [[24, -29], [31, -29]]], l: 6, chips: 1 } });
    W.SEED.sevenchair = (id, o) => (+id.slice(-1) || 3) | (o.look === 'plain' ? PLAIN : 0);
  }

  // ---- 半分に やぶれた紙 ---- 右半分がない。まんなかの字は、まるく にじんでいる
  {
    const EDGE = [[14, -57], [19, -51], [13, -45], [20, -38], [15, -31], [23, -24], [17, -17], [25, -11], [20, -4]], TOP = [[-41, -53], ...EDGE, [-49, -1]];
    const draw = (c, G, o) => {
      const S = E.skin(o), p = S('paper'), ink = S.line('paper'), R = rng(4, 44), f = shape(TOP), hole = !S.plain; E.ground(c, S, 84, 0, -12, 5); if (S.lw) stroke(c, f, ink, S.lw); fill(c, f, lin(c, -46, -56, 20, 0, at(p, 4.7), at(p, 4), at(p, 2.9)));
      clip(c, f, () => {
        if (S.lod) { for (let i = 0; i < 16; i++) el(c, R.in(-48, 20), R.in(-56, 0), R.in(2, 8), R.in(1, 4), alpha(at(p, R() < .5 ? 2 : 4.9), .3)); [-40, -22].forEach(y => { line(c, [[-52, y], [28, y - 1]], alpha(at(p, 1.6), .4), 1); line(c, [[-52, y + 1], [28, y]], alpha(at(p, 5), .6), .7); }); }
        const k = alpha(S.plain ? at(p, .6) : '#4b3a6a', .72); if (S.lod) { [-48, -43].forEach((y, i) => W.scrawl(c, R, -34 + i, y, 38 - i * 6, k, .9, 3)); [-14, -9].forEach((y, i) => W.scrawl(c, R, -40, y, 44 + i * 6, k, .9, 3)); }
        // にじみ。涙の丸い輪
        const g = c.createRadialGradient(-4, -28, 1, -4, -28, 14); g.addColorStop(0, alpha(hole ? '#5b4a8c' : at(p, 1), .7)); g.addColorStop(.55, alpha(hole ? '#7a6cae' : at(p, 2), .42)); g.addColorStop(.86, alpha(hole ? '#6a5a9c' : at(p, 1.4), .5)); g.addColorStop(1, alpha('#6a5a9c', 0)); c.fillStyle = g; c.beginPath(); c.ellipse(-4, -28, 15, 10.5, 0, 0, TAU); c.fill(); if (S.lod) { el(c, -4, -28, 13.4, 9.2, null, alpha(hole ? '#5b4a8c' : at(p, 1), .55), 1); line(c, [[-9, -31], [-2, -25]], alpha(hole ? '#3e3168' : at(p, .6), .4), 2.4, true); line(c, [[2, -32], [-6, -24]], alpha(hole ? '#3e3168' : at(p, .6), .28), 3, true); } });
      if (S.lod) { line(c, EDGE, at(p, 5), 2.6); line(c, EDGE.map(([x, y]) => [x - 2, y]), alpha(at(p, 1.6), .5), .8); // すみの、紙の虫の落書き
        const k = S.plain ? at(p, .5) : '#6a4a3a', X = -36, Y = -8; c.save(); c.translate(X, Y); c.scale(1.05, .8); el(c, 0, 0, 4.6, 3.6, null, k, 1); el(c, -5, -1.4, 2.4, 2.4, null, k, 1); el(c, -5.8, -1.8, .6, .6, k); [[-1.6, 3], [1.4, 3.4], [-2, -3.4], [1.6, -3.4]].forEach(([x, y]) => line(c, [[x, y], [x + (y > 0 ? -.8 : .8), y * 1.6]], k, .9)); line(c, [[-6, -3.4], [-8, -6]], k, .8); line(c, [[-4.4, -3.6], [-4.6, -6.6]], k, .8); c.restore(); }
      if (S.lod) { const q = shape([[-41, -53], [-30, -54.6], [-39, -46]]); fill(c, q, at(p, 2.6)); line(c, [[-30, -54.6], [-39, -46]], alpha(ink, .6), .9); }
    };
    W.add({ id: 'halfpaper', name: '半分に やぶれた紙', size: [92, 62], box: { x0: -58, x1: 40, y0: -66, y1: 8 }, draw, anchors: () => ({ stain: [-4, -28], edge: [18, -30], center: [-12, -28] }), face: [-14, -38, { k: .7, gap: 8 }], states: { normal: '右半分がない' } },
      { mat: 'paper', ice: [[-44, 1, 7, -.3], [18, 0, 6, .3]], glint: [[-24, -34, 9]], foot: 0, hit: 'center', like: 'kite', held: 1, why: '両手でひろげる紙の、半分', touch: [W.touch('左の ふち', [-44, -28], [.55, .66], '両手で持つ')], chip: { core: 'paper', plain: 1, thin: .8, hole: [[-49, -1], [-44, -12], [-36, -10], [-30, -16], [-24, -8], [-16, -10], [-12, 0], [-30, 6]], shards: [], scraps: [[-30, 3, 8, 3]] } });
  }

  // ---- 七つの茶わん ---- どれも、まだ湯気
  {
    // 皿の基準高と卓の脚では遠近倍率が違う。六層の配置で両方の倍率を合わせる。
    const CUPS = seats.map(([x,y],i) => ({x,y,i})), TINT = ['olive','red','teal','ochre','navy','petal','plum'], back = CUPS.slice().sort((a,b) => a.y-b.y);
    const cup = (c, S, q) => { const p = S('china'), b = S(TINT[q.i]), t = S('tea'), ink = S.line('china'); c.save(); c.translate(q.x, q.y); if (q.x < -1) c.scale(-1,1); el(c, 0, 0, 14.6, 4.4, at(p, 2.6), S.lw ? ink : 0, S.lw * .8); el(c, 0, -1, 13.8, 3.7, at(p, 4)); const k = B.path('M-10.4 -19C-10.4 -8 -7 -2 -4 -2H4C7 -2 10.4 -8 10.4 -19Z'); line(c, V.arc(11, -12, 4.6, 5, -1.5, 1.5), ink, 4, true); line(c, V.arc(11, -12, 4.6, 5, -1.5, 1.5), at(p, 3.6), 1.9, true); if (S.lw) stroke(c, k, ink, S.lw * .85); fill(c, k, lin(c, -10, 0, 10, 0, at(p, 4), at(p, 4.8), at(p, 3.4), at(p, 2))); clip(c, k, () => { line(c, V.arc(0, -13.4, 10.4, 2.6, 0, PI), at(b, 2.8), 2.6, true); if (S.lod) W.mark(c, 0, -5.4, .34, at(b, 2)); }); el(c, 0, -19, 10.4, 2.9, at(p, 4.8), S.lw ? ink : 0, 1.3); if (!S.has('empty')) { el(c, 0, -18.6, 8.8, 2.1, S.ice ? at(S('ice'), 3.6) : at(t, 2.4)); if (S.lod) el(c, -2.6, -19, 3.4, .7, alpha('#fff2d0', .7)); } else el(c, 0, -18.6, 8.8, 2.1, at(p, 1.4)); c.restore(); };
    const draw = (c, G, o) => { const S = E.skin(o); if (S.ground) back.forEach(q => { el(c, q.x + 1, q.y + 1.6, 15.4, 4.2, alpha('#1b1026', .4)); }); back.forEach(q => cup(c, S, q)); };
    const live = (c, G, o) => { const S = E.skin(o); if (S.plain || S.ice || S.has('empty')) return; const t = o.calm ? 1 : o.t; CUPS.forEach((q, i) => { for (let j = 0; j < 2; j++) E.wisp(c, q.x + j * 4 - 2, q.y - 20, 26, (t * .32 + i * .13 + j * .5) % 1, 2.6, t, i + j * 3, '255,255,255', .5); }); };
    W.add({ id: 'seventea', name: '七つの茶わん', size: [278, 82], box: { x0: -145, x1: 145, y0: -84, y1: 46 }, draw, live, anchors: () => ({ center: [0, 18], cups: CUPS.map(q => [q.x, q.y - 18]) }), face: [0, 19, { k: .5, gap: 6 }], still: 'full', states: { full: 'まだ 湯気が 立っている', empty: '飲みほした、または かわいた' } },
      { mat: 'clay', ice: [[-119, -7, 6, -.3], [119, -7, 6, .3]], glint: [[-53, -46, 6], [53, -46, 6]], foot: 0, hit: 'center', like: 'teacup', skins: [...pick('pale'), ['stone', s => s.stone, ['stone', 'wet']], ...pick('burnt', 'ice')], take: [['empty', s => !s.wet && !s.stone, []], ['full', s => s.wet, ['wet', 'fire']]], why: '七人ぶん。片手の茶わん', touch: [W.touch('取っ手', [13, 16], [.5, .8], '口もとへ運ぶ')], chip: { core: 'china', lip: 5, thin: 1.2, hole: [[-7, 6], [-4, 16], [0, 13], [4, 18], [8, 6]], inner: (g, S) => { g.fillStyle = at(S('china'), .6); g.fillRect(-10, 4, 24, 20); }, shards: [[-14, 34, 3.4], [18, 34, 3]] } });
  }

  // ---- 来客の帳面 ---- 書見台つき。左は にじんだ古い名前、右は まっしろ
  {
    const L = [[-50, -52], [-3, -58], [-2, -29], [-54, -22]], Rr = [[3, -58], [50, -52], [54, -22], [2, -29]];
    const draw = (c, G, o) => {
      const S = E.skin(o), w = S('walnut'), l = S('wine'), p = S('paper'), g = S('brass'), ink = S.line('wood'), R = rng(8, 88); E.ground(c, S, 92, 0, 0, 6);
      [[-34, 1], [34, 1]].forEach(([x]) => { const q = B.path(`M${x - 8} -24L${x - 11} 0H${x + 11}L${x + 8} -24Z`); if (S.lw) stroke(c, q, ink, S.lw); fill(c, q, lin(c, x - 10, 0, x + 10, 0, at(w, 3.8), at(w, 1.8))); }); plank(c, quad([[-34, -13], [34, -13], [34, -7], [-34, -7]]), w, R, { v: 2.4, lod: S.lod, knot: 0 }); const lip = shape([[-60, -21], [60, -21], [62, -13], [-62, -13]]); if (S.lw) stroke(c, lip, ink, S.lw); fill(c, lip, lin(c, 0, -21, 0, -13, at(w, 4), at(w, 1.8)));
      const cov = shape([[-54, -57], [0, -62], [54, -57], [59, -20], [-59, -20]]); if (S.lw) stroke(c, cov, ink, S.lw); fill(c, cov, lin(c, -50, -60, 50, -20, at(l, 3.4), at(l, 1.8)));
      [L, Rr].forEach((q, i) => { const f = shape(q); if (S.lod) for (let k = 3; k > 0; k--) { c.save(); c.translate((i ? 1 : -1) * k * .8, k * 1.1); fill(c, f, at(p, k % 2 ? 2.4 : 3.6)); c.restore(); } if (S.lw) stroke(c, f, S.line('paper'), 1.3); fill(c, f, lin(c, i ? 0 : -52, 0, i ? 52 : 0, 0, ...(i ? [at(p, 3.4), at(p, 4.9), at(p, 4.4)] : [at(p, 4.2), at(p, 4.4), at(p, 2.8)]))); });
      if (S.lod) { const F = quad([L[0], L[1], L[2], L[3]]), k = S.plain ? at(p, .8) : '#54487c'; for (let i = 0; i < 5; i++) { const a = F(.12, .16 + i * .17), b = F(.12 + R.in(.44, .74), .16 + i * .17), d = Math.atan2(b[1] - a[1], b[0] - a[0]); el(c, (a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (b[0] - a[0]) * .5, 2.1, alpha(k, .22), 0, 0, d); c.save(); c.translate(a[0], a[1]); c.rotate(d); W.scrawl(c, R, 0, 0, b[0] - a[0], alpha(k, .4), 1, 2.6); c.restore(); }
        if (S.has('signed')) { const Q = quad(Rr); ['#33507a', '#a8443c', '#4a4258'].forEach((col, i) => { const a = Q(.14, .2 + i * .22), b = Q(.6 - i * .08, .2 + i * .22), d = Math.atan2(b[1] - a[1], b[0] - a[0]); c.save(); c.translate(a[0], a[1]); c.rotate(d); W.scrawl(c, R, 0, 0, b[0] - a[0], S.plain ? at(p, .8) : col, [1.2, 1.7, .9][i], [3, 4.4, 2.2][i]); c.restore(); }); } }
      // 羽のペンと、しおりひも
      line(c, [[0, -59], [-1, -28], [-4, -12], [-2, -3]], S.line('wood'), 3.2, true); line(c, [[0, -59], [-1, -28], [-4, -12], [-2, -3]], at(S('red'), 2.8), 1.7, true); const fe = B.path('M34 -20C40 -36 48 -46 62 -54C64 -44 54 -30 38 -20Z'); if (S.lw) stroke(c, fe, S.line('paper'), S.lw * .8); fill(c, fe, lin(c, 36, -44, 58, -28, at(S('white'), 4.6), at(S('white'), 2.4))); line(c, [[30, -14], [42, -30], [60, -52]], at(S('white'), 1.2), 1, true); void rivet; void g;
    };
    W.add({ id: 'guestbook', name: '来客の帳面', size: [110, 60], box: { x0: -72, x1: 74, y0: -72, y1: 12 }, draw, anchors: () => ({ page: [26, -42], center: [0, -40] }), face: [0, -17, { k: .62, gap: 9 }], states: { normal: '右のページは まっしろ', signed: '三人の名前が 入った' } },
      { mat: 'paper', ice: [[-46, 1, 9, -.3], [46, 2, 7, .3]], glint: [[-24, -42, 9]], foot: 44, hit: 'page', like: 'book', take: [['signed', s => s.signed, ['signed']]], why: '台ごと ひざの高さ', touch: [W.touch('右のページ', [26, -42], [.3, .42], 'かがんで書く')], chip: { core: 'paper', plain: 1, thin: .8, lip: 5, hole: [[28, -60], [32, -48], [27, -42], [36, -36], [44, -42], [60, -44], [60, -62]], inner: (g, S) => { g.fillStyle = at(S('paper'), 2.2); g.fillRect(20, -62, 44, 32); }, shards: [], scraps: [[50, 4, 8, 3], [-14, 7, 7, -3]] } });
  }
  W.group('五層・六層　七人の部屋', '七つの席と、七つの茶わん。紙は、半分だけ', ['roundtable', 'sevenchair', 'halfpaper', 'seventea', 'guestbook']);
  void max; void min; void abs; void sliver; void lerp;
})(ObjectArt);
