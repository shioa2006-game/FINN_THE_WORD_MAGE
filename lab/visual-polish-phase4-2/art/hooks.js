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
