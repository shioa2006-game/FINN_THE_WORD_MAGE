/* フィンの家。炉、祖父のいす、だれの席でもないいす、背くらべの柱、札のついた なべ と とけい。
   どれも、長く使った物。すりへった所が、そこに座る人の場所を教える。
   なべは、炉の自在かぎに つる。places.js の taggedpot は z で、炉のすぐあとに描く */
(A => {
  'use strict';
  const { rng, lerp, alpha, pathOf, fill, stroke, clip, sliver, TAU } = A, M = A.matter, E = A.soft, B = A.brush, W = A.tower, V = A.vivid, { at, line, lin, el, shape, quad, plank, rivet } = M, { sin, cos, PI, max, min, abs } = Math;
  const P = A.LINK.PLAIN, pick = (...n) => n.map(k => P.find(r => r[0] === k));

  // ---- 炉 ----
  {
    const MOUTH = B.path('M-62 -14V-94C-62 -124 -34 -134 0 -134C34 -134 62 -124 62 -94V-14Z'), HOOK = [0, -119];
    const logs = (c, S, lit) => { const w = S('bark'), a = S('ash'), e = S('ember'), ink = S.line('wood'); el(c, 0, -17, 46, 7, at(a, lit ? 2 : 3)); if (S.lod) for (let i = 0; i < 9; i++) el(c, -36 + i * 9, -17 + (i % 3) * 2 - 2, 5, 2.4, at(a, 2 + i % 3)); [[-38, -20, 26, -30, 6], [38, -20, -22, -31, 6.4], [-30, -16, 32, -18, 6.6]].forEach(([x0, y0, x1, y1, r], i) => { E.tube(c, [[x0, y0, r], [x1, y1, r * .9]], w, S, { ink, v: lit ? 1.6 : 2.2 }); el(c, x0, y0, r * .8, r, at(w, 3.4), ink, 1.2); el(c, x0, y0, r * .4, r * .5, at(w, 2)); if (lit && S.lod) [.3, .55, .8].forEach((u, k) => { const x = lerp(x0, x1, u), y = lerp(y0, y1, u); el(c, x, y + (k % 2 ? 2 : -1), 4.6, 2, alpha(at(e, 3), .95)); el(c, x, y + (k % 2 ? 2 : -1), 2.4, 1, at(e, 5)); }); }); };
    const draw = (c, G, o) => {
      const S = E.skin(o), t = S('stone'), q = S('sand'), w = S('umber'), g = S('iron'), ink = S.line('stone'), R = rng(3, 196), lit = S.has('lit') && !S.plain && !S.ice; E.ground(c, S, 204, 0, 0, 8);
      const body = shape([[-96, 0], [-92, -138], [92, -138], [96, 0]]); if (S.lw) stroke(c, body, ink, S.lw * 1.1); fill(c, body, at(q, 1));
      clip(c, body, () => { for (let r = 0; r < 7; r++) { const y = -r * 20, off = r % 2 ? 0 : 18; for (let i = -4; i < 4; i++) { const x = i * 36 + off + R.pm(3), k = 36 + R.pm(4), v = 3.5 - (x + 96) / 192 * 1.1 + R.pm(.45); V.block(c, [[x, y - 19], [x + k - 1.4, y - 19], [x + k - 1.4, y - .8], [x, y - .8]], R() < .3 ? t : q, v, R, { ink: alpha(ink, .55), lw: .9, lod: S.lod, n: 9 }); } } });
      // 口。すすけた奥の壁
      const n = 9; for (let i = 0; i < n; i++) { const a0 = lerp(PI, TAU, i / n), a1 = lerp(PI, TAU, (i + 1) / n), p = (a, r) => [cos(a) * (62 + r), -92 + sin(a) * (42 + r)]; V.block(c, [p(a0, 14), p(a1, 14), p(a1, 0), p(a0, 0)], t, 3.6 - i * .16, R, { ink, lw: 1.2, lod: S.lod, n: 8 }); }
      stroke(c, MOUTH, ink, 3); fill(c, MOUTH, S.plain ? at(t, .4) : lit ? lin(c, 0, -134, 0, -14, '#1a0f1c', '#3a1a20', '#7a2c1c') : lin(c, 0, -134, 0, -14, '#120d18', '#1e1722', '#2c2230')); clip(c, MOUTH, () => { if (S.lod) for (let r = 0; r < 6; r++) line(c, [[-62, -30 - r * 18], [62, -30 - r * 18]], alpha(lit ? '#c2541f' : '#5c5060', lit ? .3 - r * .04 : .22), 1.4); });
      // 炉床と、三人ぶん すりへった石
      logs(c, S, lit); const f = quad([[-84, -14], [84, -14], [104, 5], [-104, 5]]); if (S.lw) stroke(c, M.rim(f), ink, S.lw); [0, 1, 2].forEach(i => { const p = M.part(f, i / 3, (i + 1) / 3, 0, 1); V.block(c, [p(0, 0), p(1, 0), p(1, 1), p(0, 1)], t, 3.4 - i * .2, R, { ink, lw: 1.1, lod: S.lod, n: 18 }); const [x, y] = p(.5, .52); el(c, x, y, 21, 5, at(t, 1.8)); el(c, x + 1, y + 1, 19.4, 4, lin(c, x - 18, 0, x + 18, 0, at(t, 4.4), at(t, 4.9), at(t, 3.6))); });
      // まぐさの太い木と、棚の小物
      const m = quad([[-106, -156], [106, -156], [102, -136], [-102, -136]]); if (S.lw) stroke(c, M.rim(m), S.line('wood'), S.lw * 1.1); plank(c, m, w, R, { v: 3.1, lod: S.lod, knot: 1 }); plank(c, quad([[-110, -163], [110, -163], [108, -155], [-108, -155]]), w, R, { v: 4, lod: S.lod, knot: 0 }); stroke(c, shape([[-110, -163], [110, -163], [108, -155], [-108, -155]]), S.line('wood'), 1.3);
      if (S.lod) { const cup = (x, k, h) => { const p = S(k), d = B.path(`M${x - 7} ${-163 - h}L${x - 6} -163H${x + 6}L${x + 7} ${-163 - h}Z`); line(c, V.arc(x + 7, -163 - h * .55, 4, 4.4, -1.4, 1.4), S.line('wood'), 3.4, true); line(c, V.arc(x + 7, -163 - h * .55, 4, 4.4, -1.4, 1.4), at(p, 3), 1.6, true); stroke(c, d, S.line('wood'), 1.9); fill(c, d, lin(c, x - 7, 0, x + 7, 0, at(p, 4.2), at(p, 2))); el(c, x, -163 - h, 7, 1.8, at(p, 1.2), S.line('wood'), 1); }; cup(-84, 'teal', 13); cup(-62, 'clay', 14); cup(-41, 'ochre', 11); /* 三つの茶わんのとなりに、小さなふねの置き物 */ const b = B.path('M58 -170C64 -164 82 -164 90 -171L86 -163H62Z'); stroke(c, b, S.line('wood'), 1.7); fill(c, b, at(S('oak'), 3)); line(c, [[74, -167], [74, -184]], S.line('wood'), 1.8); const sail = shape([[75, -184], [87, -171], [75, -170]]); stroke(c, sail, S.line('paper'), 1.3); fill(c, sail, at(S('paper'), 4.4)); }
      // 自在かぎ
      line(c, [[0, -136], [0, HOOK[1]]], S.line('metal'), 4.6); line(c, [[0, -136], [0, HOOK[1]]], at(g, 2.4), 2.2); if (S.lod) for (let y = -133; y < -122; y += 5) el(c, 0, y, 2.6, 3.4, null, at(g, 3.6), 1.2); line(c, V.arc(0, HOOK[1] + 3, 5, 5.6, -PI * .5, PI * .8), S.line('metal'), 4.6, true); line(c, V.arc(0, HOOK[1] + 3, 5, 5.6, -PI * .5, PI * .8), at(g, 3.4), 2.2, true);
      if (S.lod && !S.burnt) { [-88, 88].forEach((x, i) => { line(c, [[x, -136], [x + (i ? -1 : 1), -112]], at(S('rope'), 2), 1.4); for (let j = 0; j < 3; j++) { el(c, x + (j - 1) * 4, -108 + abs(j - 1) * -3, 3.6, 5.4, at(S(i ? 'olive' : 'petal'), 2.6 + j * .5), S.line('leaf'), 1.1); } }); }
    };
    const FIRE = [[-26, 34, 15, 0], [24, 38, 16, 2.2], [-4, 46, 20, 4.1], [-44, 22, 10, 1.3], [43, 24, 11, 3.4]];
    const live = (c, G, o) => { const S = E.skin(o); if (S.plain || S.ice) return; if (!S.has('lit')) { if (!o.calm) V.smoke(c, 4, -28, 60, 5, o.t, 1, .3); return; } const t = o.calm ? 1 : o.t; clip(c, MOUTH, () => { W.halo(c, 0, -40, 92, '#ff9a3c', .55); FIRE.forEach(([x, h, w, s]) => V.flame(c, x, -20, w, h * (1 + .06 * sin(t * 3 + s)), t, s, { ink: .4, calm: o.calm })); if (!o.calm) V.sparks(c, 0, -34, 80, 84, t, 7, 3); }); };
    W.add({ id: 'homehearth', name: '炉', size: [196, 170], box: { x0: -122, x1: 122, y0: -194, y1: 14 }, draw, live, lights: (G, o) => { const s = W.words(o.state); return s.has('lit') && !s.has('ice') ? [{ x: 0, y: -44, r: 250, col: '#ffb25c', al: .55, pool: 260 }] : []; }, anchors: () => ({ fire: [0, -40], hook: HOOK, center: [0, -60] }), face: [0, -146, { k: .9, gap: 13 }], states: { lit: '燃えている', out: '消えて、灰だけ' }, still: 'lit' },
      { mat: 'stone', ice: [[-92, 5, 14, -.3], [92, 5, 11, .3]], glint: [[-74, -90, 14]], foot: 0, hit: 'fire', rock: 1, skins: pick('pale', 'burnt', 'ice', 'wet'), take: [W.NATIVE, ['lit', s => s.fire && !s.ice, ['fire']], ['out', s => !s.fire, []]], why: '大人の胸の高さの まぐさ', touch: [W.touch('すりへった石', [0, -4], [.02, .08], 'こしかけて 火にあたる')], chip: { core: 'rock', plain: 1, lip: 6, hole: [[96, -110], [84, -108], [78, -96], [84, -86], [76, -76], [86, -66], [98, -70]], shards: [[104, 4, 7], [90, 8, 5]] } });
  }

  // ---- いす二つ ----
  const legs = (c, S, list, w) => list.forEach(([x0, y0, x1, y1, r, v]) => E.tube(c, [[x0, y0, r], [(x0 + x1) / 2, (y0 + y1) / 2, r * 1.12], [x1, y1, r * .84]], w, S, { ink: S.line('wood'), v }));
  { // 祖父のいす。右のひじかけだけ、つやつや
    const draw = (c, G, o) => {
      const S = E.skin(o), w = S('umber'), k = S('olive'), sh = S('red'), ink = S.line('wood'), R = rng(5, 108); E.ground(c, S, 112, 0, 0, 7);
      legs(c, S, [[-32, -40, -36, -6, 4, 1.8], [32, -40, 36, -6, 4, 1.5]], w); const bk = B.path('M-36 -44L-42 -106C-40 -126 -20 -133 0 -134C20 -133 40 -126 42 -106L36 -44Z'); if (S.lw) stroke(c, bk, ink, S.lw); fill(c, bk, lin(c, -40, -130, 40, -44, at(w, 3.8), at(w, 1.6))); const pad = B.path('M-28 -48L-32 -102C-30 -118 -16 -123 0 -124C16 -123 30 -118 32 -102L28 -48Z'); if (S.lw) stroke(c, pad, ink, 1.6); fill(c, pad, E.puff(c, -2, -86, 34, 42, k, 2.7)); if (S.lod) { [[-12, -100], [12, -100], [0, -82], [-14, -66], [14, -66]].forEach(([x, y]) => { el(c, x, y, 1.8, 1.8, at(k, .8)); line(c, [[x - 5, y - 4], [x, y], [x + 5, y - 4]], alpha(at(k, .8), .5), 1, true); }); /* 頭の当たる所 */ el(c, 0, -110, 17, 7, alpha(at(k, 4.4), .5)); }
      // 肩かけの編み物
      const kn = B.path('M-44 -112C-34 -138 34 -140 45 -112C46 -104 40 -98 34 -101C22 -122 -20 -122 -33 -100C-40 -98 -46 -104 -44 -112Z'); if (S.lw) stroke(c, kn, S.ink('cloth'), S.lw * .9); fill(c, kn, lin(c, -40, -134, 40, -100, at(sh, 4), at(sh, 2.4))); clip(c, kn, () => { if (S.lod) for (let i = 0; i < 18; i++) { const x = -48 + i * 5.6; line(c, [[x, -138], [x + 3, -98]], alpha(at(sh, i % 3 ? 1 : 4.8), .5), 1.3); } }); if (S.lod) for (let i = 0; i < 5; i++) { line(c, [[-42 + i * 2.6, -101], [-43 + i * 2.8, -93]], at(sh, 3), 1.2); line(c, [[34 + i * 2.6, -101], [35 + i * 2.8, -93]], at(sh, 2.4), 1.2); }
      const seat = B.path('M-34 -52C-20 -58 20 -58 34 -52C42 -46 44 -36 42 -30C24 -24 -24 -24 -42 -30C-44 -36 -42 -46 -34 -52Z'); if (S.lw) stroke(c, seat, ink, S.lw); fill(c, seat, E.puff(c, -4, -44, 44, 16, k, 3)); if (S.lod) { el(c, 0, -45, 20, 5, alpha(at(k, 1), .35)); E.stitch(c, V.arc(0, -40, 38, 11, .1, PI - .1), alpha(at(k, 4.8), .7), .8, 2, 1.8); } const ap = shape([[-42, -30], [42, -30], [41, -21], [-41, -21]]); if (S.lw) stroke(c, ap, ink, S.lw * .9); fill(c, ap, lin(c, 0, -30, 0, -21, at(w, 3.4), at(w, 1.6)));
      // ひじかけ。左はすすけたまま、右は手のあとで光る
      [-1, 1].forEach(s => { legs(c, S, [[s * 43, -66, s * 42, -30, 3.6, s < 0 ? 3 : 2.2]], w); const q = [[s * 36, -80, 4.4], [s * 45, -74, 5.8], [s * 49, -64, 6.6], [s * 47, -58, 6]], cols = s > 0 && !S.plain ? S('hide') : w; E.tube(c, q, cols, S, { ink, v: s > 0 ? 3.4 : 2.7, hi: s > 0 ? 1.2 : .5 }); if (s > 0) { c.fillStyle = S.plain ? alpha(at(w, 5), .5) : '#fff3d6e0'; c.beginPath(); sliver(c, 40, -80, 49, -68, 2, 2); c.fill(); if (S.lod && !S.plain) { c.fill(E.starPath(51, -72, 4, 4, .2)); } } });
      legs(c, S, [[-38, -24, -41, 0, 4.4, 3], [38, -24, 41, 0, 4.4, 2.3]], w); void R;
    };
    W.add({ id: 'grandchair', name: 'じいちゃんの いす', size: [108, 134], box: { x0: -66, x1: 68, y0: -146, y1: 13 }, draw, anchors: () => ({ arm: [47, -68], seat: [0, -46], center: [0, -64] }), face: [0, -80, { k: 1, gap: 11, mouth: 10 }], states: { normal: '右の ひじかけだけ つやつや' } },
      { mat: 'wood', ice: [[-40, 2, 11, -.3], [42, 3, 9, .3]], glint: [[-10, -90, 14]], foot: 50, hit: 'seat', like: 'chair', why: '大人が深く腰かける', touch: [W.touch('座面', [0, -48], [.18, .28], 'すわる'), W.touch('右の ひじかけ', [47, -68], [.24, .3], '手をのせる')], snap: { line: [[-70, -26], [-42, -22], [-20, -28], [18, -22], [40, -27], [70, -22]], move: [3, 2, 7, 38, -22], bones: [[[-46, -23], [-36, -24]], [[34, -26], [44, -25]]], l: 7, chips: 1 } });
  }
  { // だれの席でもない いす。古い形の、わら編みの座面。よく ふいてある
    const draw = (c, G, o) => {
      const S = E.skin(o), w = S('pine'), t = S('straw'), ink = S.line('wood'); E.ground(c, S, 80, 0, 0, 6);
      legs(c, S, [[-22, -46, -23, -7, 3, 2], [22, -46, 23, -7, 3, 1.6]], w); legs(c, S, [[-23, -48, -26, -108, 3.6, 3.3], [23, -48, 26, -108, 3.6, 2.6]], w); [[-100, 5.4], [-84, 4.6], [-68, 4.6]].forEach(([y, h], i) => { const k = 26 - i * .8, p = B.path(`M${-k} ${y - h}C${-10} ${y - h - 5} 10 ${y - h - 5} ${k} ${y - h}V${y + h}C10 ${y + h - 5} -10 ${y + h - 5} ${-k} ${y + h}Z`); if (S.lw) stroke(c, p, ink, S.lw * .9); fill(c, p, lin(c, 0, y - h - 4, 0, y + h, at(w, 4.4), at(w, 2.5))); if (S.lod) line(c, [[-k + 2, y - h + 1.4], [0, y - h - 2.4], [k - 2, y - h + 1.4]], alpha(at(w, 5), .8), .9, true); }); [-26, 26].forEach(x => { el(c, x, -111, 4.2, 4.4, at(w, x < 0 ? 4 : 3), ink, 1.6); });
      const seat = B.path('M-26 -54L26 -54L33 -40C20 -36 -20 -36 -33 -40Z'); if (S.lw) stroke(c, seat, ink, S.lw); fill(c, seat, lin(c, -30, -54, 30, -38, at(t, 4.4), at(t, 2.8))); clip(c, seat, () => { if (!S.lod) return; for (let i = 0; i < 10; i++) { const k = i / 10; [[[-33, -54 + i * 2], [0, -46]], [[33, -54 + i * 2], [0, -46]]].forEach(q => line(c, q, alpha(at(t, .9), .35), .8)); line(c, [[-30 + i * 3, -54], [0, -46]], alpha(at(t, .9), .4), .8); line(c, [[30 - i * 3, -54], [0, -46]], alpha(at(t, .9), .4), .8); line(c, [[-33 + i * 3.4, -37], [0, -46]], alpha(at(t, 1.2), .4), .8); line(c, [[33 - i * 3.4, -37], [0, -46]], alpha(at(t, 1.2), .4), .8); void k; } line(c, [[-33, -54], [33, -37]], alpha(at(t, .6), .5), 1); line(c, [[33, -54], [-33, -37]], alpha(at(t, .6), .5), 1); });
      line(c, [[-33, -40], [0, -36.6], [33, -40]], alpha(at(t, .6), .8), 1.4, true); legs(c, S, [[-29, -40, -30, 0, 3.6, 3.4], [29, -40, 30, 0, 3.6, 2.7]], w); [-24, -13].forEach(y => { line(c, [[-29, y], [29, y]], ink, 4.4); line(c, [[-29, y - .4], [29, y - .4]], at(w, 3.4), 2.4); }); if (S.lod && !S.plain) { c.fillStyle = '#ffffffb0'; c.beginPath(); sliver(c, -21, -101, -4, -105, 1, -1); c.fill(); }
    };
    W.add({ id: 'oneseat', name: 'だれの席でもない いす', size: [78, 112], box: { x0: -46, x1: 48, y0: -122, y1: 12 }, draw, anchors: () => ({ seat: [0, -46], center: [0, -58] }), face: [0, -84, { k: .76, gap: 9, mouth: 9 }], states: { normal: 'ほこりが ない' } },
      { mat: 'wood', ice: [[-29, 2, 9, -.3], [30, 3, 7, .3]], glint: [[-4, -74, 11]], foot: 36, hit: 'seat', like: 'chair', why: '大人の腰かけ', touch: [W.touch('座面', [0, -46], [.18, .28], 'すわる')], snap: { line: [[-60, -30], [-29, -27], [-10, -32], [12, -28], [29, -31], [60, -28]], move: [3, 2, 8, 28, -29], bones: [[[-33, -28], [-26, -28]], [[26, -30], [33, -30]]], l: 6, chips: 1 } });
  }

  // ---- 背くらべの柱 ---- 線は、フィン（青）、ティルダ（赤）、いちばん上に じいちゃん
  {
    const LINES = [[-86, 'フィン 六つ', 'blue', -28], [-68, 'ティ', 'red', 0], [-104, '', 'blue', 0], [-118, 'フィン', 'blue', -28], [-92, 'ダ 三つ', 'red', 0], [-132, '', 'blue', 0], [-150, 'フィン', 'blue', -28], [-110, 'ティ', 'red', 0]]; void LINES;
    const MARKS = [[-78, 'red', 'ルダ 三つ', 1], [-96, 'red', '', 1], [-107, 'red', '', 1], [-92, 'blue', 'フィン 六つ', 0], [-112, 'blue', '', 0], [-131, 'blue', '', 0], [-146, 'blue', '', 0], [-160, 'blue', 'フィン', 0]];
    const draw = (c, G, o) => {
      const S = E.skin(o), w = S('umber'), p = S('pine'), t = S('stone'), ink = S.line('wood'), R = rng(6, 236); E.ground(c, S, 88, 0, 0, 6); V.block(c, [[-34, -10], [34, -10], [38, 3], [-38, 3]], t, 3.2, R, { ink: S.line('stone'), lw: S.lw || .8, lod: S.lod, n: 14 });
      const f = quad([[-27, -236], [27, -236], [27, -9], [-27, -9]]); if (S.lw) stroke(c, M.rim(f), ink, S.lw * 1.1); plank(c, M.cross(f), w, R, { v: 3.2, lod: S.lod, knot: 1 }); fill(c, shape([[14, -236], [27, -236], [27, -9], [14, -9]]), alpha(at(w, .4), .34)); // けずって白くした、書きこみの面
      const face = quad([[-20, -214], [20, -214], [20, -58], [-20, -58]]); plank(c, M.cross(face), p, R, { v: 4, lod: S.lod, knot: 0, round: .15 }); if (S.lod) stroke(c, M.rim(face), alpha(ink, .5), 1);
      if (S.lod) { MARKS.forEach(([y, k, txt, right]) => { const col = S.plain ? at(w, .4) : at(S(k), 1.7), x0 = right ? 1 : -19, x1 = right ? 19 : -1; line(c, [[x0, y], [x1, y + R.pm(.8)]], col, 2); if (txt) W.glyph(c, txt, x0 + (right ? 1 : 0), y - 6.6, txt.length > 4 ? 3.9 : 5, col, .95); }); const k = S.plain ? at(w, .4) : at(S('leaf'), 1.4); line(c, [[-19, -196], [19, -197]], k, 2.2); W.glyph(c, 'じいちゃん', -17, -205, 6.6, k, 1.2); [[-14, -190, 10], [2, -190, 12]].forEach(([x, y, l]) => W.scrawl(c, R, x, y, l, k, .9, 2.4)); }
      else [-196, -160, -131, -96].forEach(y => line(c, [[-18, y], [18, y]], at(w, 1), 2)); // 上の受け木と、縄
      const cap = quad([[-37, -236], [37, -236], [33, -222], [-33, -222]]); if (S.lw) stroke(c, M.rim(cap), ink, S.lw); plank(c, cap, w, R, { v: 3.8, lod: S.lod, knot: 0 }); [-44, -38].forEach(y => E.cord(c, [[-29, y], [0, y + 3], [29, y]], 3.4, S('rope'), S, { lw: 1.6 }));
    };
    W.add({ id: 'heightpost', name: '背くらべの 柱', size: [74, 236], box: { x0: -52, x1: 52, y0: -246, y1: 14 }, draw, anchors: () => ({ mark: [0, -130], center: [0, -120] }), face: [0, -26, { k: .7, gap: 9 }], states: { normal: '青はフィン、赤はティルダ' } },
      { mat: 'wood', ice: [[-34, 4, 12, -.3], [34, 5, 9, .3]], glint: [[-8, -150, 16]], foot: 40, hit: 'mark', why: '家の梁まで とどく柱。線は、いまの二人の頭より低い', touch: [W.touch('いちばん新しい線', [-10, -160], [.56, .64], '背中をつけて くらべる')], chip: { core: 'wood', plain: 1, thin: 1.4, hole: [[30, -78], [20, -74], [14, -64], [20, -56], [12, -46], [18, -36], [30, -38]], shards: [[32, 6, 6], [46, 8, 4]] } });
  }

  // ---- 札のついた なべ ----
  {
    const RIM = -58, BODY = B.path('M-38 -58C-46 -40 -44 -18 -30 -7C-16 0 16 0 30 -7C44 -18 46 -40 38 -58Z');
    const draw = (c, G, o) => {
      const S = E.skin(o), g = S('iron'), s = S('soup'), ink = S.line('metal'), R = rng(2, 98), empty = S.has('empty'); if (S.form('floor')) E.ground(c, S, 78, 0, 0, 5);
      // つる。自在かぎにかかる
      const bail = [[-38, -54], [-34, -78], [0, -96], [34, -78], [38, -54]]; line(c, bail, ink, 5, true); line(c, bail, at(g, 3.4), 2.6, true);
      el(c, 0, RIM, 40, 9, at(g, 1), S.lw ? ink : 0, S.lw); if (!empty) { el(c, 0, RIM + 1, 35, 6.8, S.ice ? at(S('ice'), 3.4) : lin(c, -34, 0, 34, 0, at(s, 3.4), at(s, 2))); if (S.lod) { [[-16, 0, 'pumpkin'], [4, -2, 'leaf'], [18, 1, 'turnip'], [-4, 3, 'crust']].forEach(([x, y, k]) => { el(c, x, RIM + 1 + y, 5, 2.2, at(S(k), 3), alpha(ink, .5), .7); }); } } else el(c, 0, RIM + 2, 34, 6, at(g, .4));
      if (S.lw) stroke(c, BODY, ink, S.lw * 1.1); fill(c, BODY, lin(c, -44, 0, 44, 0, [0, at(g, 1.4)], [.18, at(g, 3.2)], [.32, at(g, 3.8)], [.6, at(g, 2)], [.9, at(g, .8)], [1, at(g, 1.6)])); clip(c, BODY, () => { if (!S.lod) return; V.grain(c, R, { x0: -42, x1: 42, y0: -56, y1: 0 }, 40, [alpha(at(g, 4.6), .24), alpha(at(g, .2), .3)], 1.1); const h = lin(c, 0, -22, 0, 0, alpha('#0c0810', 0), alpha('#0c0810', .55)); c.fillStyle = h; c.fillRect(-46, -24, 92, 26); });
      const rim = V.arc(0, RIM, 40, 9, 0, PI); line(c, rim, ink, 6.4, true); line(c, rim, at(g, 3.2), 3.8, true); if (S.lod) line(c, rim.map(q => [q[0], q[1] - 1.1]), alpha(at(g, 5), .7), 1, true); [-1, 1].forEach(d => { el(c, d * 39, -54, 4, 4.4, at(g, 3), ink, 1.4); }); [-22, 22].forEach(x => { line(c, [[x, -4], [x * 1.1, 2]], ink, 6); line(c, [[x, -4], [x * 1.1, 1.6]], at(g, 2.2), 3.4); });
      // 「なべ」の札。右下が湯気を吸ってめくれ、乾くと端まで伸びる。
      const dry = empty && !S.ice, paper=S('paper'), edge=S.line('paper');
      c.save(); c.translate(-6,-28); c.rotate(dry?-.018:-.116);
      const tag = B.path(dry?'M-29-17L30-16L29 16L-29 16Z':'M-29-17Q-10-19 8-15L30-16L28 4L14 15L-29 14Z');
      c.save(); c.translate(1,3); fill(c,tag,'#231429bd'); c.restore();
      stroke(c,tag,edge,S.lw*.87);
      fill(c,tag,lin(c,-19,-16,16,16,at(paper,4.9),at(paper,dry?4.3:2.8)));
      if(!dry) {
        clip(c,tag,()=>{
          fill(c,B.path('M-32 0Q-18 10-4 4Q7-2 12 3Q17-4 34-7V17H-34Z'),'#6846465c');
          el(c,-19,10,4,2.7,'#553c4a54');
          el(c,9,-8,1.6,2,'#62495972');
        });
        const fold=B.path('M14 15L17 2Q22 6 28 4Q25 11 14 15Z');
        stroke(c,fold,edge,1.5); fill(c,fold,lin(c,18,4,24,10,at(paper,4.8),at(paper,2.3)));
      }
      if(S.lod) {
        W.glyph(c,'なべ',-23,-10,17.5,S.plain?edge:'#502d47',2.2);
        line(c,[[-25,-14],[-17,-15],[-11,-15]],at(paper,5),1.1);
      }
      if(G.seed===2)for(const x of [16,24]){
        const y=x===16?-4:-1;
        el(c,x,y,3.5,3.6,'#fbe4bd',edge,1);
        line(c,[[x-3,y-2],[x-.6,y-4],[x+2,y-2],[x+3,y-4]],x===16?'#654033':'#b86744',1.9,true);
        for(const i of [-1,1])el(c,x+1.4*i,y,.52,.75,edge);
        line(c,[[x-1,y+1.5],[x,y+2.1],[x+1,y+1.5]],edge,.55);
      }
      c.restore();
    };
    const live = (c, G, o) => { const S = E.skin(o); if (S.plain || S.ice || S.has('empty')) return; const t = o.calm ? 1 : o.t; if (!S.has('still')) { clip(c, V.oval(0, RIM + 1, 34, 6.4), () => { for (let i = 0; i < 6; i++) { const k = (t * .9 + i * .37) % 1, x = -26 + (i * 23 % 53); el(c, x, RIM + 1 + (i % 3 - 1) * 2, 4.6 * k + .6, 2.2 * k + .4, null, alpha('#fff0c8', .9 * (1 - k)), 1.2); } }); for (let i = 0; i < 4; i++) V.steam(c, -20 + i * 13, RIM - 2, 54, (t * .3 + i * .27) % 1, 6.4, t, i, .5); } };
    W.add({ id: 'taggedpot', name: 'なべ', seeds:[1,2], size: [98, 86], box: { x0: -58, x1: 58, y0: -122, y1: 11 }, draw, live, anchors: () => ({ mouth: [0, -58], bail: [0, -95], tag: [-6, -28], center: [0, -32] }), face: [12, -27, { k: .8, gap: 8, mouth: 9 }], states: { boil: 'ぐつぐつ いっている', still: '火が 消えた', empty: 'からっぽ' }, still: 'boil' },
      { mat: 'metal', ice: [[-30, 0, 9, -.3], [30, 1, 7, .3]], glint: [[-24, -36, 11]], foot: 0, hit: 'center', skins: pick('pale', 'stone', 'burnt', 'ice'), take: [['empty', s => !s.wet && !s.ice, ['fire']], ['boil', s => s.wet && s.fire, ['wet', 'fire']], ['still', s => s.wet && !s.fire, ['wet']]], why: '三人ぶんと、おかわり', touch: [W.touch('つる', [0, -95], [.36, .44], '両手で持ちあげる')], chip: { core: 'china', plain: 1, thin: 1.6, lip: 6, hole: [[16, -64], [14, -50], [20, -42], [15, -34], [24, -28], [32, -36], [48, -40], [44, -64]], inner: (g, S) => { g.fillStyle = at(S('soup'), .6); g.fillRect(8, -66, 40, 44); }, shard: 'iron', shards: [[40, 2, 5], [52, 5, 3.4]] } });
  }

  // ---- 札のついた とけい ---- 壁にかかる。止まった針は四時。動きだすと、ふりこがゆれる
  {
    const FX = 0, FY = -86, r = 25; const CASE = B.path('M-33 -50V-94C-33 -112 -20 -122 0 -128C20 -122 33 -112 33 -94V-50Z'), BOX = B.path('M-26 -52H26V-10C26 -4 18 0 0 0C-18 0 -26 -4 -26 -10Z');
    const pend = (c, S, a) => { const g = S('brass'); c.save(); c.translate(0, -58); c.rotate(a); line(c, [[0, 0], [0, 34]], S.line('metal'), 3); line(c, [[0, 0], [0, 34]], at(g, 3.4), 1.4); el(c, 0, 36, 8, 8, lin(c, -7, 28, 7, 44, at(g, 4.8), at(g, 2)), S.line('metal'), 1.6); c.restore(); };
    const hand = (c, S, a, l, w) => { const k = S.plain ? at(S('iron'), .3) : '#2a1c34'; c.save(); c.translate(FX, FY); c.rotate(a); line(c, [[0, 5], [0, -l]], k, w); el(c, 0, -l * .7, w * 1.1, w * 1.7, k); c.restore(); };
    const hands = (c, S, m) => { hand(c, S, (m / 720) * TAU, 12, 2.4); hand(c, S, (m / 60) * TAU, 18.4, 1.7); el(c, FX, FY, 2.6, 2.6, at(S('brass'), 3.8), S.line('metal'), 1); }, glass = c => { c.fillStyle = '#ffffff2e'; c.beginPath(); c.moveTo(-14, -8); c.lineTo(-4, -47); c.lineTo(4, -47); c.lineTo(-6, -8); c.fill(); };
    const draw = (c, G, o) => {
      const S = E.skin(o), w = S('walnut'), g = S('brass'), p = S('paper'), ink = S.line('wood'), run = S.has('run') && !S.ice;
      c.save(); c.translate(3, 4); fill(c, CASE, alpha('#1b1026', .34)); fill(c, BOX, alpha('#1b1026', .34)); c.restore(); if (S.lw) stroke(c, BOX, ink, S.lw); fill(c, BOX, lin(c, -26, -50, 26, 0, at(w, 3.6), at(w, 1.6))); const gl = B.path('M-19 -48H19V-13C19 -8 12 -6 0 -6C-12 -6 -19 -8 -19 -13Z'); fill(c, gl, S.plain ? at(w, .6) : '#211731'); stroke(c, gl, at(g, 2.8), 1.6); if (!run) { clip(c, gl, () => pend(c, S, 0)); glass(c); }
      if (S.lw) stroke(c, CASE, ink, S.lw); fill(c, CASE, lin(c, -32, -120, 32, -50, at(w, 4), at(w, 2.6), at(w, 1.7))); if (S.lod) { line(c, [[-29, -53], [-29, -94], [-18, -112], [0, -120]], alpha(at(w, 5), .7), 1.2, true); el(c, 0, -117, 3, 3, at(g, 3.8), ink, 1); }
      el(c, FX, FY, r + 2, r + 2, lin(c, -24, -110, 24, -62, at(g, 4.6), at(g, 1.8)), S.lw ? S.line('metal') : 0, S.lw * .8); el(c, FX, FY, r - 1.4, r - 1.4, lin(c, -20, -106, 20, -66, at(p, 4.9), at(p, 3.8)), at(g, 1.2), 1); for (let i = 0; i < 12; i++) { const a = i * TAU / 12, k = i % 3 ? 1.1 : 2.2; line(c, [[FX + sin(a) * 19, FY - cos(a) * 19], [FX + sin(a) * 22, FY - cos(a) * 22]], S.plain ? at(p, .4) : '#4a2c40', k); } if (!run) hands(c, S, 240);
      W.tag(c, S, 6, -8, 23, 9.4, .05, 'とけい', { s: 11, w: 1.6 });
    };
    const live = (c, G, o) => { const S = E.skin(o); if (!S.has('run') || S.ice) return; const t = o.calm ? 0 : o.t; clip(c, B.path('M-19 -48H19V-18H-19Z'), () => pend(c, S, sin(t * PI) * .24)); glass(c); hands(c, S, 240 + t * 2); };
    W.add({ id: 'wallclock', name: 'とけい', size: [74, 128], box: { x0: -44, x1: 44, y0: -136, y1: 10 }, draw, live, anchors: () => ({ face: [FX, FY], pendulum: [0, -24], center: [0, -70] }), face: [FX, FY - 3, { k: .7, gap: 8, mouth: 8 }], states: { normal: '止まっている', run: 'ちっく、ちっく' } },
      { mat: 'wood', ice: [], glint: [[-10, -92, 12]], foot: 0, hit: 'face', take: [['run', s => s.move, ['move']]], why: '大人が手をのばして ねじを巻く', touch: [W.touch('文字盤', [FX, FY], [.8, .95], '手をのばす')], chip: { core: 'wood', plain: 1, thin: 1.2, hole: [[20, -112], [16, -102], [22, -94], [30, -96], [40, -88], [40, -116]], inner: (g, S) => { g.fillStyle = at(S('walnut'), .1); g.fillRect(10, -120, 34, 34); }, shards: [] } });
  }
  W.group('フィンの家', 'すりへった所が、だれの場所かを 教えてくれる', ['homehearth', 'grandchair', 'oneseat', 'heightpost', 'taggedpot', 'wallclock']);
  void max; void min; void sliver;
})(ObjectArt);
