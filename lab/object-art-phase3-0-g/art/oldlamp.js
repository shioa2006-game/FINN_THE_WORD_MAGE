/* 古いランプ（Phase 3.0-G）。3.0-E の読書ランプの部品（くもった硝子と曇った金具）に、長いあいだ放っておかれた跡を足す。
   ・切れた鎖 … もとは天井から提げてあった。輪から垂れて床に落ちているので、輪郭だけで読書ランプと区別できる
   ・すす     … 硝子の上のほう。灯りがつくと、上が暗く下が明るく見える
   ・ほこりと緑青 … かさと台座の上の面
   傷は浅いへこみだけ。硝子のひびは、魔法のひびと読み違えるので入れない */
(A => {
  'use strict';
  const { rng, mix, alpha, pathOf, fill, stroke, clip, TAU, memo } = A, M = A.matter, E = A.soft, { at, line, lin, el, shape } = M, { sin, cos, PI, hypot, atan2 } = Math, old = A.kinds.oldlamp;
  const GLASS = shape([[-17.6, -44.6], [-15.2, -41.4], [5.5, -39.8], [18, -43.4], [14.6, -13], [-14.6, -13]]); // かさの縁より下だけ
  // 鎖の通り道。置いたときはかさをすべって床へ、浮いたときは輪からまっすぐ下がる
  const LAY = [[4.4, -76], [9, -68], [14, -57.5], [22.5, -47.5], [25.5, -36], [26, -22], [27, -8], [31, .5], [38, 3.2], [45, 1.4]], HANG = [[4.4, -76], [10, -69], [17, -59], [24, -50], [27, -39], [27.5, -26], [27, -13], [27.6, -1]];
  const steps = memo(up => { const q = E.spline((up ? HANG : LAY).map(p => [...p]), 12), out = [], gap = 4; let d = gap; for (let i = 1; i < q.length; i++) { const l = hypot(q[i][0] - q[i - 1][0], q[i][1] - q[i - 1][1]); d += l; if (d >= gap) { d -= gap; out.push([q[i][0], q[i][1], atan2(q[i][1] - q[i - 1][1], q[i][0] - q[i - 1][0])]); } } return out; });
  const aged = S => { const g = S('brass'); return S.plain ? g : g.map((h, i) => mix(h, ['#1f2430', '#38424a', '#5b6a68', '#86968a', '#b4bfa8', '#e0e4cc'][i], .5)); };
  function chain(c, S) {
    const g = aged(S), ink = S.line('metal'), q = steps(!!S.up), one = ([x, y, a], i) => { c.save(); c.translate(x, y); c.rotate(a); const flat = i % 2; if (flat) { if (S.lw) line(c, [[-2.1, 0], [2.1, 0]], ink, 1.4 + S.lw * .62); line(c, [[-2.1, 0], [2.1, 0]], at(g, 1.9), 1.4); if (S.lod) line(c, [[-1.7, -.3], [1.7, -.3]], at(g, 3.7), .5); } else { const p = pathOf(k => k.ellipse(0, 0, 2.9, 1.9, 0, 0, TAU)); if (S.lw) stroke(c, p, ink, 1.2 + S.lw * .62); stroke(c, p, at(g, 2.5), 1.2); if (S.lod) { c.strokeStyle = at(g, 4.4); c.lineWidth = .5; c.beginPath(); c.ellipse(0, -.2, 2.9, 1.9, 0, PI * 1.05, PI * 1.6); c.stroke(); } } c.restore(); };
    if (S.ground) q.filter(p => p[1] > -3).forEach(([x, y]) => el(c, x + .8, y + 2.4, 4.2, 1.5, '#1a10245a')); q.forEach((p, i) => { if (i % 2) one(p, i); }); q.forEach((p, i) => { if (!(i % 2)) one(p, i); });
    // 切れた端の輪。口が開いている
    { const [x, y, a] = q[q.length - 1]; c.save(); c.translate(x + cos(a) * 3.8, y + sin(a) * 3.8); c.rotate(a + .3); const p = pathOf(k => k.arc(0, 0, 2.3, .9, TAU - .5)); if (S.lw) stroke(c, p, ink, 1.3 + S.lw * .62); stroke(c, p, at(g, 2.7), 1.3); c.restore(); }
  }
  // 手前の硝子が一枚割れて抜ける。抜けた所はすすがないので、灯りなら明るく、消えていれば暗く見える
  const GAP = [[-11, -37], [-4.5, -38.8], [1.2, -36], [3, -29.5], [1.4, -23], [-1, -17.5], [-4.4, -21.5], [-9.2, -20], [-9.8, -26.5], [-12, -31]];
  function smash(c, S, on) {
    const gl = S('glass'), hole = shape(GAP), ink = S.stone ? S.line('metal') : '#1c2440'; fill(c, hole, S.stone ? '#3d3850' : on ? '#fffbe6' : '#0e1330');
    if (!S.stone) clip(c, hole, () => { const y = -30.5; if (on) { el(c, 0, y, 9, 9, S.lit ? '#ffb449' : '#ffffff'); if (S.lit) fill(c, shape([[0, -39], [3.8, -28], [0, -22], [-3.8, -28]]), '#ff7a2c'); else stroke(c, shape([[0, y - 8.6], [4.3, y - 1.5], [0, y + 7], [-4.3, y - 1.5]]), '#e7a53a', 1); } else { const q = S('crystal'); fill(c, shape([[0, y - 8.6], [4.3, y - 1.5], [0, y + 7], [-4.3, y - 1.5]]), at(q, 2.8)); fill(c, shape([[0, y - 8.6], [0, y + .4], [-4.3, y - 1.5]]), at(q, 4.3)); } });
    // 残った硝子のふち。左上は厚みが光り、まわりへひびが走る
    stroke(c, hole, ink, 1.5); if (S.lod) { line(c, [...GAP.slice(8), GAP[0], GAP[1], GAP[2]], S.stone ? at(gl, 3) : '#ffffff', .7); [[0, [-15.5, -40.5]], [2, [7, -39.6]], [3, [9.5, -31], [13.5, -33]], [5, [3.5, -14.4]], [7, [-11.6, -14.6]], [9, [-15.8, -28.5]]].forEach(([i, ...q]) => { line(c, [GAP[i], ...q], ink, 1); line(c, [GAP[i], ...q].map(([x, y]) => [x - .5, y - .4]), alpha('#ffffff', S.stone ? .25 : .7), .45); }); }
    if (S.up) return; [[[-27, 4], [-21, .6], [-19, 5.4], [-23, 7.2]], [[-14, 9.6], [-9, 6.6], [-7.6, 10.2]], [[12, 10], [17, 7.2], [19.4, 10.6], [15, 12]]].forEach((q, i) => { const p = shape(q); if (S.lw) stroke(c, p, ink, 1.5); fill(c, p, S.stone ? at(gl, 2.6 - i * .4) : at(gl, 4 - i * .5)); line(c, [q[0], q[1]], alpha('#ffffff', .8), .6); });
  }
  function draw(c, G, o = {}) {
    const S = E.skin(o), on = S.lit || S.shine || S.has('dazzle'), dust = S.plain || S.ice ? null : '#e9e2cf', R = rng(5, 821); old.draw(c, G, { ...o, state: String(o.state || 'normal').split('+').filter(k => k !== 'hurt').join('+') || 'normal' });
    // すす。硝子の上と角にたまる
    const bright = S.has('dazzle'), soft = S.stone || S.pale;
    clip(c, GLASS, () => { if (on && !bright && !soft) { c.fillStyle = alpha(S.lit ? '#d9701f' : '#e9a63a', S.lit ? .16 : .3); c.fillRect(-20, -47, 40, 36); } const soot = soft ? '#5c5870' : '#1b1420', k = bright ? .3 : on ? .62 : .46; // すすごしの灯りは、読書ランプより黄色い
      c.fillStyle = lin(c, 0, -46, 0, -21, alpha(soot, k), alpha(soot, k * .45), alpha(soot, 0)); c.fillRect(-20, -47, 40, 28); if (S.fine) [[-13, -40, 6, 7], [5, -42, 8, 6], [13, -36, 4, 7], [-4, -44, 6, 4]].forEach(([x, y, a, b]) => { const q = c.createRadialGradient(x, y, 0, x, y, a); q.addColorStop(0, alpha(soot, k * .55)); q.addColorStop(1, alpha(soot, 0)); c.save(); c.translate(x, y); c.scale(1, b / a); c.translate(-x, -y); c.fillStyle = q; c.fillRect(x - a, y - a, a * 2, a * 2); c.restore(); }); });
    if (S.lod) {
      // かさの浅いへこみ。左上が暗く、右下が明るいので、くぼんで見える
      { const g = aged(S); c.save(); c.translate(-7.5, -53.2); c.rotate(-.42); el(c, 0, 0, 4.2, 2.3, alpha(at(g, 1.2), .75)); el(c, .7, .7, 3.5, 1.7, at(g, 2.9)); el(c, 1.4, 1.3, 2, .7, alpha(at(g, 5), .8)); c.restore(); }
      if (dust) { c.fillStyle = alpha(dust, .5); const pile = (x0, x1, y0, y1, h) => { c.beginPath(); c.moveTo(x0, y0); c.quadraticCurveTo((x0 + x1) / 2, (y0 + y1) / 2 - h, x1, y1); c.quadraticCurveTo((x0 + x1) / 2, (y0 + y1) / 2 + h * .5, x0, y0); c.fill(); }; pile(-20, -6, -48.4, -47, 1.6); pile(6, 19, -47.2, -48.6, 1.5); pile(-13, -7, -7.2, -8.4, 1); pile(8, 15, -8, -6.6, 1); if (S.fine) { c.beginPath(); for (let i = 0; i < 26; i++) { const x = R.pm(17), y = i % 2 ? R.in(-57, -48.5) + Math.abs(x) * .2 : R.in(-6, -2); c.moveTo(x + .4, y); c.arc(x, y, R.in(.25, .55), 0, TAU); } c.fill(); } }
      // 緑青。金具の合わせ目と、裾のくぼみ
      if (!S.plain) { c.fillStyle = alpha(S.ice ? '#8fd0d8' : '#5fae97', .62); c.beginPath(); [[-15, -4.2, 3, 1.1], [-9, -1.8, 2, .8], [10, -3, 2.6, 1], [16, -4.6, 1.8, 1.1], [-5.6, -60.4, 1.6, 1], [4.8, -62, 1.1, 1.8], [-4, -70, .9, 1.5], [3, -11.8, 2, .7]].forEach(([x, y, a, b]) => { c.moveTo(x + a, y); c.ellipse(x, y, a, b, 0, 0, TAU); }); c.fill(); }
    }
    chain(c, S); if (S.hurt) smash(c, S, on);
  }
  const lights = (G, o) => old.lights(G, o).map(l => ({ ...l, r: l.r * .92, col: l.col === '#fff0bd' ? '#ffe6a4' : l.col, al: l.al * .72 })); // すすのぶん、読書ランプより少し赤く暗い
  A.kinds.oldlamp = { ...old, id: 'oldlamp', name: '古いランプ', unique: true, draw, lights, anchors: G => ({ ...old.anchors(G), chain: [44, 1] }), shape: memo(() => ({ ...old.shape(1), box: { x0: -32, x1: 55, y0: -84, y1: 14 } })), seeds: [1] };
})(ObjectArt);
