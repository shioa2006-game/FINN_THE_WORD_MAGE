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
