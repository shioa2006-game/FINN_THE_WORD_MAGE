/* 凍った湖。小舟、釣りの穴、紺のそり、氷のかたまり、港からの荷車。
   小舟は、はじめは氷の中に さかさに うつっているだけ（mirage）。あらわすと、氷の上に乗る。
   湖面にひらたく描く物（穴・氷の中の小舟）は、places.js の flat:1。人の足もとより下に描く */
(A => {
  'use strict';
  const { rng, lerp, alpha, pathOf, fill, stroke, clip, sliver, TAU } = A, M = A.matter, E = A.soft, B = A.brush, W = A.tower, V = A.vivid, { at, line, lin, el, shape, quad, plank, rivet } = M, { sin, cos, PI, max, min, abs } = Math;
  const P = A.LINK.PLAIN, pick = (...n) => n.map(k => P.find(r => r[0] === k));

  // ---- 小舟 ----
  {
    const hull = (c, S, R) => {
      const w = S('oak'), g = S('grey'), b = S('blue'), ink = S.line('wood'); // 内がわ → 腰かけ → 外板
      const inn = B.path('M-104 -56C-70 -44 -36 -40 2 -40C44 -40 78 -46 102 -62C80 -30 40 -26 0 -26C-44 -26 -82 -32 -104 -56Z'); if (S.lw) stroke(c, inn, ink, S.lw); fill(c, inn, lin(c, 0, -60, 0, -26, at(w, 1), at(w, 2)));
      [[-46, -39, 15], [10, -36, 16], [58, -40, 13]].forEach(([x, y, l]) => { const f = quad([[x - l, y - 6], [x + l, y - 6.6], [x + l + 2, y], [x - l - 2, y + .6]]); if (S.lw) stroke(c, M.rim(f), ink, S.lw * .8); plank(c, f, g, R, { v: 3.4, lod: S.lod, knot: 0 }); });
      const out = B.path('M-107 -58C-78 -40 -40 -34 0 -34C44 -34 82 -42 106 -66C102 -34 84 -8 58 -1C24 4 -26 4 -58 -1C-84 -8 -102 -30 -107 -58Z'); if (S.lw) stroke(c, out, ink, S.lw * 1.1); fill(c, out, lin(c, 0, -60, 0, 2, [0, at(w, 4.1)], [.5, at(w, 2.8)], [1, at(w, 1.2)]));
      clip(c, out, () => { [0, 1, 2].forEach(i => { const q = [[-104 + i * 9, -50 + i * 13], [-56, -23 + i * 9], [0, -18 + i * 8.6], [58, -23 + i * 9], [100 - i * 8, -52 + i * 13]]; line(c, q, at(w, .5), 1.7, true); if (S.lod) line(c, q.map(k => [k[0], k[1] + 1.8]), alpha(at(w, 4.6), .5), .9, true); }); if (S.lod) { V.grain(c, R, { x0: -100, x1: 100, y0: -56, y1: 0 }, 50, [alpha(at(w, .7), .34), alpha(at(w, 4.8), .3)], 1.6); [-70, -34, 4, 42, 74].forEach(x => { [-24, -12].forEach(y => rivet(c, x, y - abs(x) * .1, 1.1, S('iron'))); }); }
        const s = [[-112, -53], [-60, -34], [0, -28.4], [60, -34], [112, -60]]; line(c, s, at(b, 2.4), 7, true); if (S.lod) line(c, s.map(k => [k[0], k[1] - 2.2]), alpha(at(b, 4.4), .8), 1.4, true); });
      const lip = [[-107, -58], [-78, -42], [-40, -35], [0, -34], [44, -36], [82, -46], [106, -66]]; line(c, lip, ink, 6, true); line(c, lip, at(g, 3.9), 3.4, true); if (S.lod) line(c, lip.map(k => [k[0], k[1] - 1]), alpha(at(g, 5), .8), .9, true);
      // もやい綱と、櫂
      E.cord(c, [[102, -60], [110, -46], [104, -34], [96, -40], [101, -54]], 3, S('rope'), S, { lw: 1.6 }); E.tube(c, [[-88, -47, 2.2], [-20, -52, 2.2], [48, -60, 2.2]], g, S, { ink, v: 3.4 }); const bl = B.path('M46 -63C58 -70 76 -74 86 -70C88 -66 74 -58 50 -56Z'); if (S.lw) stroke(c, bl, ink, S.lw * .9); fill(c, bl, lin(c, 46, -72, 80, -56, at(g, 4.6), at(g, 2.8)));
    };
    const draw = (c, G, o) => {
      const S = E.skin(o), R = rng(2, 214);
      if (S.has('mirage')) { // 氷の中。上下をひっくり返し、青くうすく。上に、氷の筋
        c.save(); c.globalAlpha *= .74; c.save(); c.translate(0, -74); c.scale(1, -.92); hull(c, S, R); c.restore(); c.restore(); const e = V.oval(0, -38, 122, 45); clip(c, e, () => { const g = lin(c, 0, -82, 0, 6, alpha('#8fd0f0', .1), alpha('#4f94cc', .62)); c.fillStyle = g; c.globalCompositeOperation = 'source-atop'; c.fillRect(-130, -90, 260, 100); c.globalCompositeOperation = 'source-over'; });
        if (S.lod) { [[-96, -70, 34, 1.4], [-20, -84, 50, 1.2], [38, -30, 44, 1.5], [-70, -14, 46, 1.2], [60, -76, 30, 1]].forEach(([x, y, l, w]) => V.glint(c, x + l / 2, y, l, w, '#ffffffa0')); V.fissure(c, R, { x0: -100, x1: 100, y0: -80, y1: 2 }, ['#2d6794', '#4f97c8', '#78bfe2', '#9fd4ec', '#d9f3fb', '#fff'], 3); } return; }
      E.ground(c, S, 190, 0, 0, 9); hull(c, S, R); if (S.has('snowy') && !S.plain) W.snow(c, S, R, [[-52, -45], [-20, -45], [26, -43], [66, -49]], 6);
    };
    const live = (c, G, o) => { if (!W.words(o.state).has('mirage') || o.calm) return; const k = o.t * .16 % 1; if (k < .5) { const u = k * 2; V.glint(c, lerp(-100, 100, u), lerp(-16, -64, u), 30, 1.6, alpha('#ffffff', .8 * sin(u * PI))); } V.twinkle(c, [[-60, -58, 6], [30, -20, 5], [76, -52, 6]], o.t, o.calm); };
    W.add({ id: 'iceboat', name: '小舟', size: [214, 82], box: { x0: -128, x1: 128, y0: -92, y1: 14 }, draw, live, anchors: () => ({ center: [0, -36], bow: [104, -62] }), face: [-10, -14, { k: 1.1, gap: 14, mouth: 8 }], states: { mirage: '氷の中に、うつっているだけ', normal: '氷の上に、ほんものの小舟' }, still: 'mirage' },
      { mat: 'wood', ice: [[-60, 4, 13, -.3], [62, 4, 11, .3]], glint: [[-30, -26, 14]], foot: 74, hit: 'center', take: [['mirage', s => s.mira && !s.real, ['mira', 'ice']]], why: '三人が乗れる', touch: [W.touch('ふち', [60, -40], [.14, .22], 'またいで乗る')], chip: { core: 'wood', plain: 1, thin: 1.4, hole: [[-46, -24], [-36, -28], [-28, -22], [-18, -26], [-12, -18], [-18, -10], [-28, -13], [-38, -8], [-44, -15]], inner: (g, S) => { g.fillStyle = at(S('oak'), .1); g.fillRect(-60, -40, 60, 40); }, shards: [[-34, 5, 6], [-16, 8, 4]] } });
  }

  // ---- 釣りの穴 ---- 穴と、先生の小さないす、読みかけの本
  {
    const X = -22, Y = -14; const Q = V.arc(X, Y, 36, 11.4, 0, TAU, 16).slice(0, 16);
    const draw = (c, G, o) => {
      const S = E.skin(o), R = rng(6, 124), n = S('snow'), k = S('ice'), w = S('oak'), l = S('teal'), p = S('paper'), ink = S.line('wood');
      // かき出した雪のふち。大小の かたまりが輪になる
      const q = V.shore(V.arc(X, Y, 50, 18, 0, TAU, 14).slice(0, 14), R, 3.4), sp = V.closed(q); if (S.lw) stroke(c, sp, alpha(S.plain ? S.line('stone') : '#33528c', .9), S.lw); fill(c, sp, lin(c, -70, -30, 20, 6, at(n, 4.8), at(n, 2.6))); if (S.lod) for (let i = 0; i < 18; i++) { const a = i / 18 * TAU + R.pm(.1), x = X + cos(a) * 43, y = Y + sin(a) * 14.6, r = R.in(3.4, 6.4); el(c, x + 1.4, y + 1.6, r, r * .5, alpha(at(n, 1.2), .5)); el(c, x, y, r, r * .56, at(n, sin(a) > 0 ? 3.6 : 4.7)); el(c, x - r * .3, y - r * .2, r * .4, r * .2, '#ffffff'); }
      const hole = V.closed(V.shore(Q, R, 1.6)); stroke(c, hole, at(k, 1.4), 5); stroke(c, hole, at(k, 4.4), 2);
      if (S.has('shut')) V.icing(c, S, V.shore(Q, rng(7, 7), 1.4), R, { thick: 2, cracks: 3, plates: 5 }); else { fill(c, hole, S.plain ? at(S('water'), .8) : lin(c, 0, Y - 11, 0, Y + 11, '#0d2149', '#1c4d86')); clip(c, hole, () => { c.save(); c.translate(0, 4.4); stroke(c, hole, alpha(at(k, 3.6), .5), 3); c.restore(); if (S.lod) [[X - 14, Y - 1, 12], [X + 10, Y + 4, 14]].forEach(([x, y, r]) => V.glint(c, x, y, r, .9, '#bfe8ff90')); }); }
      // 折りたたみのいすと本
      const cx = 42; line(c, [[cx - 15, -26], [cx + 13, 0]], ink, 5.6); line(c, [[cx + 15, -26], [cx - 13, 0]], ink, 5.6); line(c, [[cx - 15, -26], [cx + 13, 0]], at(w, 3), 3.2); line(c, [[cx + 15, -26], [cx - 13, 0]], at(w, 3.8), 3.2); const seat = B.path(`M${cx - 19} -31C${cx - 6} -25 ${cx + 6} -25 ${cx + 19} -31L${cx + 18} -24C${cx + 6} -18 ${cx - 6} -18 ${cx - 18} -24Z`); if (S.lw) stroke(c, seat, ink, S.lw * .9); fill(c, seat, lin(c, 0, -31, 0, -19, at(S('red'), 3.6), at(S('red'), 1.8)));
      c.save(); c.translate(cx, -29); c.rotate(-.07); const cov = shape([[-15, -4], [0, -7.4], [15, -4], [16, 1], [0, -1.4], [-16, 1]]); if (S.lw) stroke(c, cov, ink, S.lw * .9); fill(c, cov, at(l, 2.4)); [-1, 1].forEach(s => { const pg = pathOf(z => { z.moveTo(0, -7.6); z.quadraticCurveTo(s * 7, -11, s * 14, -6.4); z.lineTo(s * 14.6, -2); z.quadraticCurveTo(s * 7, -5.6, 0, -2.6); z.closePath(); }); fill(c, pg, lin(c, 0, -10, s * 14, -2, at(p, s < 0 ? 4.7 : 4.9), at(p, 3.4))); if (S.lod) { stroke(c, pg, alpha(S.line('paper'), .7), .8); [0, 1].forEach(i => line(c, [[s * 3, -6.6 + i * 1.6], [s * 11, -6.4 + i * 1.6]], alpha(at(p, .8), .6), .5)); } }); c.restore();
    };
    const live = (c, G, o) => { if (E.skin(o).plain || W.words(o.state).has('shut') || o.calm) return; clip(c, V.oval(X, Y, 33, 9.8), () => { V.ring(c, X + 4, Y + 1, 26, o.t * .3 % 1, .3, .8, '#cdeeff', 1.4); V.ring(c, X + 4, Y + 1, 26, (o.t * .3 + .5) % 1, .3, .6, '#cdeeff', 1.2); }); };
    W.add({ id: 'icehole', name: '釣りの穴', size: [124, 46], box: { x0: -86, x1: 74, y0: -48, y1: 14 }, draw, live, anchors: () => ({ hole: [X, Y], center: [X, Y], seat: [42, -28] }), face: [X, Y, { k: .7, gap: 9 }], states: { open: '水が見える。糸は たれていない', shut: '氷が はった' } },
      { mat: false, hit: 'hole', rock: 1, skins: pick('pale', 'stone', 'burnt'), take: [['shut', s => s.ice || !s.wet, ['ice', 'wet']], ['open', s => s.wet && !s.ice, ['wet', 'fire']]], why: '子どもが落ちない大きさ', touch: [W.touch('いす', [42, -28], [.08, .14], 'しゃがんで すわる')] });
  }

  // ---- 紺の そり ---- 薬箱が、きっちり つんである
  {
    const draw = (c, G, o) => {
      const S = E.skin(o), d = S('denim'), w = S('oak'), g = S('steel'), b = S('white'), ink = S.line('wood'), mi = S.line('metal'), R = rng(4, 150); E.ground(c, S, 136, 0, 0, 6);
      const run = dy => [[-66, -8 + dy], [-30, -3 + dy], [30, -3 + dy], [58, -7 + dy], [70, -20 + dy], [66, -31 + dy], [59, -27 + dy]]; line(c, run(-7), mi, 5, true); line(c, run(-7), at(g, 1.8), 2.6, true); [-46, -4, 38].forEach(x => { line(c, [[x + 4, -10], [x, -28]], ink, 5.4); line(c, [[x + 4, -10], [x, -28]], at(d, 1.6), 3.2); });
      // 荷台。紺の板
      const top = quad([[-66, -37], [58, -37], [64, -27], [-70, -27]]); if (S.lw) stroke(c, shape([[-66, -37], [58, -37], [64, -27], [64, -20], [-70, -20], [-70, -27]]), ink, S.lw); [0, 1, 2].forEach(i => plank(c, M.part(top, 0, 1, i / 3, (i + 1) / 3), d, R, { v: 3.5 - i * .2, lod: S.lod, knot: 0 })); plank(c, quad([[-70, -27], [64, -27], [64, -20], [-70, -20]]), d, R, { v: 2.4, lod: S.lod, knot: 0 }); if (S.lod) { W.scrawl(c, R, -10, -23.4, 14, alpha(at(b, 4), .0), .1); [-60, -20, 20, 54].forEach(x => rivet(c, x, -23.6, 1.2, S('brass'))); }
      line(c, run(0), mi, 6.4, true); line(c, run(0), at(g, 3.2), 3.6, true); if (S.lod) line(c, run(-1), alpha(at(g, 5), .8), .9, true); [-50, -4, 42].forEach(x => { line(c, [[x, -4], [x, -21]], ink, 6); line(c, [[x, -4], [x, -21]], at(d, 3), 3.6); });
      // 薬箱。白い木に、紺の十字。毛布と、革帯
      const bx = W.box(c, S, -36, 26, -31, -62, 24, b, R, { v: 3.4, n: 2, knot: 0 }); void bx; if (S.lod) { const x = -5, y = -46; line(c, [[x - 8, y], [x + 8, y]], at(d, 2.8), 5); line(c, [[x, y - 8], [x, y + 8]], at(d, 2.8), 5); [[-34, -60], [24, -60], [-34, -33.4], [24, -33.4]].forEach(([a, e]) => rivet(c, a, e, 1.4, S('brass'))); [-22, 13].forEach(x2 => { line(c, [[x2 + 2, -71.6], [x2, -62], [x2, -31]], ink, 5.4); line(c, [[x2 + 2, -71.6], [x2, -62], [x2, -31]], at(S('strap'), 3), 3.2); el(c, x2, -54, 2.4, 2.4, null, at(S('brass'), 4), 1.5); }); }
      const bl = B.path('M-68 -31C-70 -45 -62 -51 -52 -51C-42 -51 -36 -44 -38 -31Z'); if (S.lw) stroke(c, bl, S.ink('cloth'), S.lw); fill(c, bl, E.puff(c, -53, -40, 17, 11, S('red'), 2.8)); if (S.lod) { [-46, -40, -35].forEach((y, i) => line(c, [[-67 + i, y + 2], [-53, y - 1], [-39, y + 2]], alpha(at(S('red'), i % 2 ? 4.6 : .8), .7), 1.3, true)); }
      // 引き綱
      E.cord(c, [[68, -28], [78, -20], [74, -6], [60, 3], [48, 4]], 2.6, S('rope'), S, { lw: 1.6 });
    };
    W.add({ id: 'sledge', name: '紺の そり', size: [150, 74], box: { x0: -82, x1: 88, y0: -82, y1: 12 }, draw, anchors: () => ({ center: [-4, -40], rope: [70, -14] }), face: [-5, -23.4, { k: .56, gap: 9 }], states: { normal: '薬箱と毛布' } },
      { mat: 'wood', ice: [[-58, 1, 10, -.3], [54, 2, 8, .3]], glint: [[-20, -48, 10]], foot: 66, hit: 'center', why: '大人が一人で引く', touch: [W.touch('引き綱', [74, -14], [.35, .45], '両手で引く')], snap: { line: [[-90, -24], [-44, -22], [-30, -26], [-12, -22], [0, -90]], move: [-4, 3, -9, -20, -24], bones: [[[-32, -26], [-14, -22]]], l: 6, chips: 1 } });
  }

  // ---- 氷の かたまり ---- 切りだした四角い氷。泡が一列
  {
    const draw = (c, G, o) => {
      const S = E.skin(o), k = S.plain ? S('ice') : S('ice'), R = rng(3, 120), cold = !S.has('melt'), ink = S.plain ? S.line('stone') : '#2d6794', H = cold ? 0 : 14; E.ground(c, S, 116, 0, 0, 7);
      if (!cold) { const p = V.closed(V.shore(V.arc(0, 1, 60, 9, 0, TAU, 14).slice(0, 14), R, 3)); fill(c, p, lin(c, 0, -8, 0, 10, alpha(at(S('pool'), 4), .8), alpha(at(S('pool'), 2.6), .8))); }
      const f = [[-52, -64 + H], [30, -60 + H], [28, 0], [-50, -2]], sd = [[30, -60 + H], [54, -72 + H], [50, -11], [28, 0]], tp = [[-52, -64 + H], [-24, -78 + H], [54, -72 + H], [30, -60 + H]], out = cold ? shape([[-52, -64], [-24, -78], [54, -72], [50, -11], [28, 0], [-50, -2]]) : B.path('M-50 -44C-46 -58 -24 -66 6 -64C40 -64 54 -56 52 -40C54 -20 50 -8 30 -1C4 3 -32 2 -47 -3C-54 -14 -54 -32 -50 -44Z');
      if (S.lw) stroke(c, out, ink, S.lw * 1.1); clip(c, out, () => {
        fill(c, shape(f), lin(c, -50, -64, 28, 0, [0, alpha(at(k, 4.2), .96)], [.5, alpha(at(k, 2.7), .92)], [1, alpha(at(k, 1.6), .95)])); fill(c, shape(sd), lin(c, 30, 0, 54, 0, alpha(at(k, 1.4), .95), alpha(at(k, 2.2), .95))); fill(c, shape(tp), lin(c, -40, -78, 40, -60, at(k, 5), at(k, 3.9)));
        if (S.lod) { // 奥まで透ける面、泡の列、ひび
          fill(c, shape([[-40, -58 + H], [-8, -62 + H], [-24, -4], [-44, -6]]), alpha('#ffffff', .26)); fill(c, shape([[2, -60 + H], [10, -60 + H], [-8, -2], [-16, -2]]), alpha('#ffffff', .3)); for (let i = 0; i < 9; i++) { const x = -34 + i * 7, y = -26 - sin(i * .7) * 6 + (cold ? 0 : 4), r = 1.8 + (i * 5 % 4) * .5; el(c, x, y, r, r * 1.16, alpha('#ffffff', .55), alpha(at(k, .8), .7), .8); el(c, x - r * .3, y - r * .4, r * .3, r * .3, '#ffffff'); }
          if (cold) { V.fissure(c, R, { x0: -46, x1: 24, y0: -56, y1: -6 }, ['#2d6794', '#4f97c8', '#78bfe2', '#9fd4ec', '#d9f3fb', '#fff'], 2); line(c, [[-52, -64], [30, -60], [28, 0]], alpha('#ffffff', .95), 1.8); line(c, [[30, -60], [54, -72]], alpha('#ffffff', .9), 1.4); } else { stroke(c, out, alpha('#ffffff', .6), 5); M.sheen(c, [[-36, -44, 24, 2, 1.5], [8, -48, 16, 1.5, 1.55], [38, -40, 20, 1.6, 1.6]], '#ffffff'); } } });
      if (cold && !S.plain) { W.snow(c, S, R, [[-44, -68], [-20, -76], [20, -74], [46, -70]], 5, { hang: .5 }); if (S.lod) { F(c, -46, 3); F(c, 40, 2, 6); } }
      function F(c2, x, y, s = 8) { A.frost.crystal(c2, x, y, s, x < 0 ? -.3 : .3, 5); }
    };
    const live = (c, G, o) => { if (E.skin(o).plain) return; const st = W.words(o.state); if (st.has('melt')) { if (!o.calm) for (let i = 0; i < 3; i++) { const u = (o.t * .5 + i / 3) % 1; V.drop(c, -44 + i * 40, lerp(-30, 0, u * u), 2.2, 1 - u * .4); } } else V.twinkle(c, [[-30, -54, 7], [18, -40, 6], [40, -66, 7]], o.t, o.calm); };
    W.add({ id: 'iceblock', name: '氷の かたまり', size: [120, 92], box: { x0: -74, x1: 74, y0: -94, y1: 14 }, draw, live, anchors: () => ({ center: [-6, -36] }), face: [-12, -42, { k: 1, gap: 11, mouth: 10 }], states: { cold: '切りだした氷', melt: 'とけて、角が丸くなった' }, still: 'cold' },
      { mat: false, hit: 'center', skins: W.COLD, why: '二人でかかえる角氷', touch: [W.touch('角', [-50, -40], [.14, .24], '両手でおす')], chip: { core: 'china', plain: 1, thin: 1.4, lip: 6, hole: [[2, -80], [6, -66], [-2, -54], [10, -44], [18, -52], [32, -48], [60, -60], [60, -84]], shards: [[40, 6, 7], [58, 3, 5], [22, 8, 4]], shard: 'ice' } });
  }

  // ---- 港からの 荷車 ---- 船の板でなおした あおり。車輪に わらの ひも。布の下は、荷物と工具箱
  {
    const wheel = (c, S, x, y, r) => { const w = S('oak'), g = S('iron'), ink = S.line('wood'), t = S('straw'); el(c, x, y, r, r, at(w, 1.4), S.lw ? ink : 0, S.lw); c.lineWidth = 6; c.strokeStyle = at(w, 3); c.beginPath(); c.arc(x, y, r - 3.4, 0, TAU); c.stroke(); el(c, x, y, r - 7, r - 7, alpha('#1b1026', .55)); for (let i = 0; i < 8; i++) { const a = i * PI / 4 + .2; line(c, [[x, y], [x + cos(a) * (r - 6), y + sin(a) * (r - 6)]], ink, 5); line(c, [[x, y], [x + cos(a) * (r - 6), y + sin(a) * (r - 6)]], at(w, a > PI ? 3.8 : 2.8), 2.8); } c.lineWidth = 2; c.strokeStyle = at(g, 2.8); c.beginPath(); c.arc(x, y, r - .6, 0, TAU); c.stroke(); el(c, x, y, 6, 6, at(w, 3.4), ink, 1.6); el(c, x, y, 2.6, 2.6, at(g, 3.6)); if (S.lod) for (let i = 0; i < 6; i++) { const a = i * TAU / 6 + .5, X = x + cos(a) * (r - 2.4), Y = y + sin(a) * (r - 2.4); c.save(); c.translate(X, Y); c.rotate(a); E.cord(c, [[-4.4, -3], [4.4, -3]], 2, t, S, { lw: 1.2 }); E.cord(c, [[-4.4, .6], [4.4, .6]], 2, t, S, { lw: 1.2 }); c.restore(); } };
    const draw = (c, G, o) => {
      const S = E.skin(o), w = S('oak'), g = S('grey'), b = S('blue'), cl = S('canvas'), ink = S.line('wood'), R = rng(5, 214); E.ground(c, S, 176, 0, 0, 8);
      E.tube(c, [[66, -44, 3.8], [92, -40, 3.4], [108, -28, 3.2]], w, S, { ink, v: 2 }); wheel(c, S, 48, -29, 25);
      // 荷。布の山、のぞく のこぎり、板
      const f2 = quad([[-60, -112], [-52, -117], [30, -82], [22, -77]]); if (S.lw) stroke(c, M.rim(f2), ink, S.lw); plank(c, f2, S('pine'), R, { v: 3.6, lod: S.lod, knot: 0 }); const cloth = B.path('M-78 -66C-80 -88 -60 -101 -38 -98C-22 -112 10 -110 20 -96C40 -100 64 -90 66 -66Z'); if (S.lw) stroke(c, cloth, S.ink('cloth'), S.lw); fill(c, cloth, E.puff(c, -10, -80, 78, 36, cl, 2.8)); if (S.lod) { [[[-38, -98], [-46, -84], [-44, -66]], [[20, -96], [12, -84], [16, -66]], [[-16, -104], [-14, -88], [-18, -68]], [[44, -94], [44, -80], [50, -66]]].forEach(q => { line(c, q, alpha(at(cl, .9), .55), 1.8, true); line(c, q.map(k => [k[0] - 1.6, k[1]]), alpha(at(cl, 5), .6), 1.1, true); }); E.cord(c, [[-78, -68], [-30, -88], [28, -86], [66, -68]], 2.6, S('rope'), S, { lw: 1.5 }); const pa = shape([[-30, -92], [-16, -95], [-13, -83], [-27, -80]]); fill(c, pa, at(b, 3)); E.stitch(c, [[-30, -92], [-16, -95], [-13, -83], [-27, -80], [-30, -92]], at(b, 5), .9, 2, 1.6); }
      // あおり。船の板は、青いペンキの のこり
      const f = quad([[-88, -70], [74, -70], [70, -38], [-84, -38]]); if (S.lw) stroke(c, M.rim(f), ink, S.lw * 1.1); [0, 1, 2].forEach(i => { plank(c, M.part(f, 0, 1, i / 3, (i + 1) / 3), i === 1 ? g : w, R, { v: 3.1 - i * .15, lod: S.lod, knot: .3 }); }); const pl = M.part(f, .3, .72, .02, .64); plank(c, pl, b, R, { v: 2.8, lod: S.lod, knot: 0 }); if (S.lod) { stroke(c, M.rim(pl), alpha(ink, .8), 1.2); c.save(); clip(c, M.rim(pl), () => { for (let i = 0; i < 9; i++) { const [x, y] = pl(R(), R()); el(c, x, y, R.in(2, 6), R.in(1, 2.4), alpha(at(g, 3.6), .9)); } }); c.restore(); [[.31, .1], [.31, .55], [.71, .1], [.71, .55]].forEach(q => rivet(c, ...f(...q), 1.4, S('iron'))); } [[.02, .06], [.94, .98]].forEach(([a, z]) => { const s = M.part(f, a, z, -.06, 1.06); fill(c, M.rim(s), at(S('iron'), 2.4)); if (S.lod) { stroke(c, M.rim(s), ink, 1); rivet(c, ...s(.5, .2), 1.2, S('iron')); rivet(c, ...s(.5, .8), 1.2, S('iron')); } });
      E.tube(c, [[70, -46, 4.2], [98, -40, 3.8], [112, -22, 3.4]], w, S, { ink, v: 3 }); line(c, [[104, -34], [108, -26]], at(S('strap'), 3), 6); wheel(c, S, -42, -29, 29); if (S.has('snowy') && !S.plain) W.snow(c, S, R, [[-66, -88], [-38, -98], [-10, -106], [20, -96], [50, -93]], 8);
    };
    W.add({ id: 'wintercart', name: '港からの 荷車', size: [214, 128], box: { x0: -100, x1: 122, y0: -128, y1: 12 }, draw, anchors: () => ({ center: [-6, -58], handle: [108, -26], bed: [-6, -72] }), face: [-26, -54, { k: .92, gap: 11, mouth: 9 }], states: { normal: '船の板で なおしてある', snowy: '雪をかぶっている' } },
      { mat: 'wood', ice: [[-68, 2, 13, -.3], [72, 3, 10, .3]], glint: [[-60, -54, 13], [36, -80, 11]], foot: 84, hit: 'center', like: 'cart', take: [['snowy', s => s.snowy, ['snowy']]], why: '二人で引く大きさ。第一章の荷車より長い', touch: [W.touch('かじ棒', [108, -26], [.4, .5], '両手で引く')], chip: { core: 'wood', plain: 1, thin: 1.2, hole: [[-80, -66], [-70, -70], [-62, -62], [-52, -66], [-46, -56], [-56, -48], [-66, -52], [-76, -44], [-82, -54]], inner: (g, S) => { g.fillStyle = at(S('oak'), .1); g.fillRect(-90, -76, 60, 40); }, shards: [[-74, 6, 6], [-88, 9, 4]] } });
  }
  W.group('凍った湖', '氷の中に うつるもの、氷の上を すべるもの', ['iceboat', 'icehole', 'sledge', 'iceblock', 'wintercart']);
  void max; void min; void sliver;
})(ObjectArt);
