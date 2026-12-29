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
