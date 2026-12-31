/* 名の塔　三層の鐘、五つ。
   口を上に向けてつった、水をためる鐘。胴の細い硝子の窓に、中の水が見える（0 からっぽ 〜 3 いっぱい）。
   台の札の太い線が、段の印。四本そろえば「いちばん あつい段」。五つ目の札だけ、すりへって読めない。
   音を消していても、窓の水の高さと 印の線の数を見くらべれば解ける。
   ・状態 lv0〜lv3 … 水の量（e.s.level）。ring … 鳴っている（e.s.ring。鳴らす側が、短いあいだだけ立てる） */
(A => {
  'use strict';
  const { rng, lerp, alpha, pathOf, fill, stroke, clip, sliver, TAU } = A, M = A.matter, E = A.soft, B = A.brush, W = A.tower, V = A.vivid, { at, line, lin, el, shape, rivet } = M, { sin, cos, PI, max, min, exp } = Math;
  const CUP = 'M-29 -76C-27 -72 -26 -66 -25.6 -58C-25 -44 -20 -30 -8 -25H8C20 -30 25 -44 25.6 -58C26 -66 27 -72 29 -76Z', BODY = new Path2D(CUP), PIVOT = [0, -72], lvl = o => { const m = /lv(\d)/.exec(o.state || ''); return m ? +m[1] : 0; };
  // 水の高さ。胴の窓の中と、ふちの面
  const SURF = [-29, -41, -55, -70];
  const cup = (c, S, n, lv) => {
    const g = S(n === 5 ? 'verdi' : 'bronze'), v = S('verdi'), ink = S.line('metal'), w = S('pool'), R = rng(n, 41), icy = S.ice;
    // 口の奥。水がいっぱいなら、ふちの近くに水面
    if (S.lw) stroke(c, BODY, ink, S.lw); el(c, 0, -76, 29, 7.4, at(g, .5), S.lw ? ink : 0, S.lw); el(c, 0, -75.4, 25, 5.4, at(g, 1.1)); if (lv >= 3) { el(c, 0, -73.6, 23.6, 4.6, at(w, icy ? 4.4 : 3)); if (S.lod) { el(c, -6, -74.6, 9, 1.1, alpha('#ffffff', .7)); line(c, V.arc(0, -73.6, 23.4, 4.4, .2, PI - .2), alpha(at(w, 4.8), .7), .8, true); } }
    fill(c, BODY, lin(c, -29, 0, 29, 0, [0, at(g, 2.2)], [.14, at(g, 3.7)], [.27, at(g, 4.8)], [.42, at(g, 3.4)], [.76, at(g, 1.7)], [.93, at(g, .9)], [1, at(g, 2)])); el(c, 0, -76, 29, 7.4, null, alpha(at(g, 4.8), .9), 2.2); el(c, 0, -76, 27, 6.2, null, alpha(at(g, .6), .8), .9);
    clip(c, BODY, () => {
      // 帯の彫り。鳥の羽と、歌の線
      [[-66, 26.6], [-35, 19]].forEach(([y, r]) => { line(c, V.arc(0, y, r, r * .2, .02, PI - .02), alpha(at(g, .5), .85), 2.8, true); line(c, V.arc(0, y - 1, r, r * .2, .02, PI - .02), alpha(at(g, 4.6), .8), .9, true); }); if (S.lod) for (let i = 0; i < 9; i++) { const a = lerp(.35, PI - .35, i / 8), x = cos(a) * 25, y = -58 + sin(a) * 5; if (Math.abs(x) < 9) continue; line(c, [[x - 2, y - 1.4], [x, y + 1.6], [x + 2, y - 1.4]], alpha(at(g, .5), .8), 1.1); }
      if (S.fine) for (let i = 0; i < 12; i++) { const x = R.pm(28), y = R.in(-74, -26); el(c, x, y, R.in(1, 3.4), R.in(.6, 1.6), alpha(at(n === 5 ? g : v, 3), n === 5 ? .3 : .26)); } if (n === 5) { [[-18, -52, 5], [14, -40, 6], [20, -64, 4]].forEach(([x, y, r]) => { el(c, x, y, r, r * .7, alpha(at(S('bronze'), 2.4), .6)); }); }
    });
    // 窓。目もりが三つ
    const gl = pathOf(p => p.roundRect(-5.4, -71, 10.8, 43, 5)); stroke(c, gl, ink, 4.6); stroke(c, gl, at(S('brass'), 3.6), 2.4); fill(c, gl, S.plain ? at(g, .7) : '#161a34'); clip(c, gl, () => { if (lv) { const y = SURF[lv]; c.fillStyle = lin(c, 0, y, 0, -28, at(w, icy ? 4.6 : 3.8), at(w, icy ? 3.2 : 1.7)); c.fillRect(-7, y, 14, 50); line(c, [[-7, y], [7, y]], at(w, 5), 1.5); } if (S.lod) { c.fillStyle = '#ffffff70'; c.fillRect(-3.8, -69, 1.5, 38); } }); if (S.lod) SURF.slice(1).forEach(y => line(c, [[2.2, y], [5.4, y]], at(S('brass'), 4.6), 1.2));
    // 底の つまみ
    const kn = B.path('M-6 -25C-8 -20 -5 -17 0 -17C5 -17 8 -20 6 -25Z'); if (S.lw) stroke(c, kn, ink, S.lw * .8); fill(c, kn, lin(c, -7, 0, 7, 0, at(g, 4), at(g, 1.4)));
  };
  const frame = (c, S, n) => {
    const w = S('umber'), i = S('iron'), t = S('towerst'), ink = S.line('wood'), R = rng(n, 77);
    // 石の台と、段の印の札
    V.block(c, [[-41, -13], [41, -13], [45, 0], [-45, 0]], t, 3.2, R, { ink, lw: S.lw || .8, lod: S.lod, n: 20 });
    [-1, 1].forEach(s => { const q = [[s * 37, -7, 4.2], [s * 35.4, -60, 3.6], [s * 34, -99, 3.6]]; E.tube(c, q, w, S, { ink, v: s < 0 ? 3.1 : 2.5 }); if (S.lod) { [-22, -84].forEach(y => { line(c, [[s * 36.4 - 4.6, y], [s * 36.4 + 4.6, y]], S.line('metal'), 4.4); line(c, [[s * 36.4 - 4, y], [s * 36.4 + 4, y]], at(i, 3), 2.4); }); } });
    const beam = B.path('M-41 -104C-20 -110 20 -110 41 -104L41 -97C20 -102 -20 -102 -41 -97Z'); if (S.lw) stroke(c, beam, ink, S.lw); fill(c, beam, lin(c, 0, -109, 0, -97, at(w, 4), at(w, 2))); if (S.lod) line(c, [[-37, -103.6], [0, -107], [37, -103.6]], alpha(at(w, 5), .7), .9, true);
  };
  const plaque = (c, S, n) => { const p = S('paper'), q = shape([[-15, -13.4], [15, -13.4], [16, -1.6], [-16, -1.6]]); if (S.lw) stroke(c, q, S.line('metal'), 1.7); fill(c, q, lin(c, 0, -13, 0, -1, at(S('brass'), 4), at(S('brass'), 2.6))); void p; const k = S.plain ? at(S('brass'), .3) : '#3a1f2b'; if (n < 5) for (let i = 0; i < n; i++) line(c, [[-10, -3.4 - i * 2.6], [10, -3.4 - i * 2.6]], k, 1.5); else if (S.lod) { [[-9, -4, 6], [2, -6.4, 5], [-5, -9, 4]].forEach(([x, y, l]) => line(c, [[x, y], [x + l, y - .4]], alpha(k, .3), 1.2)); el(c, 1, -7, 9, 3.4, alpha(at(S('brass'), 4.9), .5)); } };
  // つり金と、鐘。a は ゆれの角度
  const hang = (c, S, n, lv, a) => { const g = S('iron'), ink = S.line('metal'); c.save(); c.translate(...PIVOT); c.rotate(a); c.translate(-PIVOT[0], -PIVOT[1]); [-1, 1].forEach(s => { line(c, [[s * 33, -96], [s * 29, -86], [s * 27, -74]], ink, 4.6, true); line(c, [[s * 33, -96], [s * 29, -86], [s * 27, -74]], at(g, 3.6), 2.2, true); }); cup(c, S, n, lv); [-1, 1].forEach(s => { el(c, s * 27, -72, 3.4, 3.4, at(g, 3), ink, 1.3); if (S.lod) rivet(c, s * 27, -72, 1.2, g); }); c.restore(); };
  // 打ち木。右の柱に ひもで下がる
  const hammer = (c, S, k) => { const w = S('pine'); line(c, [[34, -90], [42 - k * 3, -66], [40 - k * 9, -50]], at(S('rope'), 2), 1.4, true); c.save(); c.translate(40 - k * 9, -48); c.rotate(-.3 - k * .5); const p = pathOf(q => q.roundRect(-8, -5, 16, 10, 3)); if (S.lw) stroke(c, p, S.line('wood'), S.lw * .8); fill(c, p, lin(c, 0, -5, 0, 5, at(w, 4.2), at(w, 2))); c.restore(); };
  const NAME = ['', '一の鐘', '二の鐘', '三の鐘', '四の鐘', '五つ目の鐘'], K = [0, .955, .975, 1, 1.02, .935];
  for (let n = 1; n <= 5; n++) W.add({ id: 'bell' + n, name: NAME[n], size: [86 + n * 2 - (n === 5 ? 10 : 0), 102 + n * 2 - (n === 5 ? 10 : 0)], box: box(), shape: () => ({ seed: n, box: box() }),
    draw: (c, G, o) => { const S = E.skin(o); E.ground(c, S, 92, 0, 0, 7); if (!S.has('ring')) hang(c, S, n, lvl(o), 0); frame(c, S, n); plaque(c, S, n); if (!S.has('ring')) hammer(c, S, 0); },
    live: (c, G, o) => {
      const S = E.skin(o), lv = lvl(o), t = o.t; if (S.has('ring')) { const a = o.calm ? .05 : sin(t * 7) * .12; hang(c, S, n, lv, a); hammer(c, S, .5 + .5 * sin(t * 7 + .6)); if (!o.calm) for (let i = 0; i < 3; i++) { const k = (t * .8 + i / 3) % 1; V.ring(c, 0, -76, 30 + 34 * k, .2 + k * .8, .34, .7, '#fff2c0', 2); } return; }
      if (lv && !S.ice && !S.plain) { const y = SURF[lv], k = o.calm ? .4 : t * 1.3; clip(c, pathOf(p => p.roundRect(-5.4, -71, 10.8, 43, 5)), () => { for (let i = 0; i < 2; i++) { const u = (k * .4 + i * .5) % 1; el(c, sin(k + i * 3) * 2.4, lerp(-29, y + 2, u), 1, 1, alpha('#ffffff', .75 * sin(u * PI))); } }); if (lv >= 3) V.ring(c, sin(t * .6) * 6, -73.6, 17, t * .4 % 1, .2, .5); }
    },
    anchors: () => ({ cup: [0, -50], rim: [0, -76], center: [0, -50], plaque: [0, -7] }), face: [0, -48, { k: .92, gap: 13, mouth: 14 }], states: { lv0: '水なし。いちばん高い音', lv1: '水 一', lv2: '水 二', lv3: '水 三。いちばん低い音', 'lv2+ring': '鳴っている' }, still: 'lv0' },
    { mat: 'metal', ice: [[-36, 2, 11, -.3], [36, 3, 9, .3]], glint: [[-17, -52, 12]], foot: 44, hit: 'cup', like: 'pole', skins: A.LINK.PLAIN.filter(r => r[0] !== 'wet').map(r => r[0] === 'ice' ? ['ice', s => s.ice, ['ice', 'wet']] : r), take: [0, 1, 2, 3].map(i => ['lv' + i, s => (s.level || 0) === i, ['wet', 'level']]).concat([['ring', s => s.ring, ['ring']]]), k: K[n], why: '腰の高さの台に、ひと抱えの鐘', touch: [W.touch('打ち木', [40, -48], [.2, .3], '片手で打つ')], chip: { core: 'china', plain: 1, thin: 1.6, lip: 7, hole: [[13, -80], [12, -68], [16, -62], [13, -54], [18, -50], [22, -58], [26, -56], [34, -80]], inner: (g, S) => { g.fillStyle = at(S('bronze'), .2); g.fillRect(8, -84, 30, 40); }, shard: n === 5 ? 'verdi' : 'bronze', shards: [[24, -10, 5], [34, 3, 4]] } });
  function box() { return { x0: -60, x1: 62, y0: -124, y1: 14 }; }
  // 鐘つり台。鐘のない、あき台。太い横木に、むかしの字の行。まん中に つり金だけが下がる
  W.add({ id: 'bellbeam', name: '鐘つり台', size: [112, 104], box: { x0: -72, x1: 72, y0: -130, y1: 14 },
    draw: (c, G, o) => {
      const S = E.skin(o), w = S('umber'), i = S('iron'), t = S('towerst'), ink = S.line('wood'), R = rng(6, 77); E.ground(c, S, 116, 0, 0, 7);
      V.block(c, [[-54, -13], [54, -13], [58, 0], [-58, 0]], t, 3.2, R, { ink, lw: S.lw || .8, lod: S.lod, n: 24 });
      [-1, 1].forEach(s => { E.tube(c, [[s * 48, -7, 5], [s * 46.5, -60, 4.4], [s * 45, -90, 4.4]], w, S, { ink, v: s < 0 ? 3.1 : 2.5 }); if (S.lod) [-22, -76].forEach(y => { line(c, [[s * 47 - 5.6, y], [s * 47 + 5.6, y]], S.line('metal'), 5); line(c, [[s * 47 - 5, y], [s * 47 + 5, y]], at(i, 3.4), 2.8); }); });
      const beam = B.path('M-58 -113C-30 -119 30 -119 58 -113L57 -87C30 -92 -30 -92 -57 -87Z'); if (S.lw) stroke(c, beam, ink, S.lw); fill(c, beam, lin(c, 0, -117, 0, -88, [0, at(w, 4.4)], [.2, at(w, 3.4)], [1, at(w, 1.8)]));
      if (S.lod) { line(c, V.arc(0, 420, 532, 532, -PI / 2 - .1, -PI / 2 + .1), alpha(at(w, 4.8), .8), 1.3, true); [[-104.5, 38], [-97, 30]].forEach(([y, r]) => { W.scrawl(c, rng(9, y | 0), -r + .8, y + 1, r * 2, alpha(at(w, 4.8), .75), 1.3, 5.4); W.scrawl(c, rng(9, y | 0), -r, y, r * 2, S.plain ? ink : '#24121c', 1.5, 5.4); }); [-50, 50].forEach(x => rivet(c, x, -101, 2.6, i)); }
      [-1, 1].forEach(s => { line(c, [[s * 9, -90], [s * 8, -76]], S.line('metal'), 4.4); line(c, [[s * 9, -90], [s * 8, -76]], at(i, 3.6), 2.2); }); el(c, 0, -70, 10, 9, null, S.line('metal'), 5.4); el(c, 0, -70, 10, 9, null, at(S('brass'), 3.6), 3);
    }, anchors: () => ({ words: [0, -101], center: [0, -60] }), face: [0, -44, { k: .9, gap: 12 }], states: { normal: '鐘を おろした台' } },
    { mat: 'wood', ice: [[-46, 2, 10, -.3], [47, 3, 8, .3]], glint: [[-30, -110, 9]], foot: 0, hit: 'center', like: 'pole', why: '鐘の台より ひとまわり大きい。字は 目の高さ', touch: [W.touch('横木', [0, -101], [.4, .5], '字を ゆびで たどる')], chip: { core: 'wood', plain: 1, thin: 1.4, lip: 6, hole: [[30, -122], [32, -112], [39, -108], [36, -100], [44, -97], [52, -103], [62, -100], [62, -122]], shards: [[40, 4, 5], [56, 2, 3.4]] } });
  W.group('三層　鐘', '水が多いほど、大きいほど、音はひくい', ['bell1', 'bell2', 'bell3', 'bell4', 'bell5', 'bellbeam']);
  void max; void min; void exp; void sliver; void TAU;
})(ObjectArt);
