/* 凧。竹の骨に色紙を張った手作りの凧。繕いの跡と、眠そうな顔。
   空にあるとき（up）と、地面へ降りたときで姿を変える。尾と糸は live で風になびく。
   屋根の凧（roofkite）も同じ部品を使う。 */
(A => {
  'use strict';
  const { rng, clamp, lerp, mix, alpha, pathOf, fill, stroke, clip, sliver, smooth, TAU, memo } = A, M = A.matter, { el, line, shape, at, lin } = M, E = A.soft, { tube, cord, stitch, spline } = E;
  const { sin, cos, PI, max, min, hypot, abs } = Math;
  /* 凧の面。骨の交わる点を (0,0) にした座標。上の角、左右の角、下の角 */
  const T = [0, -36], L = [-34, 0], R0 = [34, 0], B = [0, 48], EDGE = [[T, R0], [R0, B], [B, L], [L, T]];
  const SKY = { x: 0, y: -47, r: .1, sy: 1 }, LAND = { x: 0, y: -30.5, r: -.74, sy: .8 };
  const TIE = [[-19, 1], [19, 1]], KNOT = [-4, 25]; // 釣り糸は横骨の二点から取る。顔の上を横切らない
  const poseOf = up => up ? SKY : LAND;
  const place = (P, [x, y]) => { const c = cos(P.r), s = sin(P.r); return [P.x + x * c - y * s, P.y + (x * s + y * c) * P.sy]; };
  const shapeOf = memo(seed => { const R = rng(seed, 601); return { seed, patch: { x: 12 + R.pm(2), y: -13 + R.pm(2), r: .3 + R.pm(.25) }, crease: [R.pm(.2), R.pm(.2)], box: { x0: -50, x1: 56, y0: -90, y1: 21 }, sway: R() * TAU }; });
  // 紙は糸で引かれて、骨の間がわずかにへこむ
  const edge = (p, [a, b], first) => { const m = [(a[0] + b[0]) / 2 * .955, (a[1] + b[1]) / 2 * .955]; if (first) p.moveTo(...a); p.quadraticCurveTo(...m, ...b); };
  const outline = pathOf(p => { EDGE.forEach((e, i) => edge(p, e, !i)); p.closePath(); }), O = [0, 0];
  const panel = i => pathOf(p => { edge(p, EDGE[i], true); p.lineTo(...O); p.closePath(); });
  const BOWS = [['sun', .3], ['blue', .58], ['red', .84]];

  function draw(c, G, o = {}) {
    const S = E.skin(o), { lod, fine } = S, P = poseOf(S.up), ink = S.line('wood'), wood = S('oak'), rope = S('rope'), pp = S('paper'), R = rng(G.seed, 602), sky = S.up;
    if (!S.up) { c.save(); c.translate(2, 5); c.rotate(.13); E.ground(c, S, 90, 0, 0, 7.5); c.restore(); reel(c, S, -38, 8); tail(c, S, landTail(), 0); }
    c.save(); c.translate(P.x, P.y); c.scale(1, P.sy); c.rotate(P.r);
    // 骨の先：紙の外へ少し出る
    const spar = (a, b, w) => { const k = 1.075, q = [[a[0] * k, a[1] * k], [b[0] * k, b[1] * k]]; if (S.lw) line(c, q, ink, w + S.lw); line(c, q, at(wood, 3), w); };
    spar(T, B, 2.6); spar(L, R0, 2.4);
    if (S.lw) stroke(c, outline, ink, S.lw + .5);
    // 四枚の色紙。空では後ろからの光が透けて、下のほうほど明るい
    const COL = ['red', 'sun', 'blue', 'paper'], V = [2.7, 3.1, 2.7, 4.2], g = sky ? .5 : 0;
    COL.forEach((k, i) => { const p = panel(i), cols = S(k), [a, b] = EDGE[i], x = (a[0] + b[0]) / 2, y = (a[1] + b[1]) / 2; c.fillStyle = lin(c, x * .1 - 8, y * .1 - 10, x * 1.2 + 4, y * 1.2 + 8, at(cols, V[i] + .7 + g), at(cols, V[i] + g * .6), at(cols, V[i] - .75 + g)); c.fill(p); });
    if (lod) {
      clip(c, outline, () => {
        // 紙の繊維と、折りたたんだ跡
        if (fine) { c.strokeStyle = '#ffffff30'; c.lineWidth = .5; c.beginPath(); for (let i = 0; i < 26; i++) { const x = R.pm(30), y = R.in(-32, 42), a = R() * TAU, l = R.in(2, 6); c.moveTo(x, y); c.quadraticCurveTo(x + cos(a) * l * .5 + R.pm(1), y + sin(a) * l * .5 + R.pm(1), x + cos(a) * l, y + sin(a) * l); } c.stroke(); }
        [[-22, -34, 24, 30], [22, -26, -16, 40]].forEach(([a, b, d, e], i) => { line(c, [[a, b], [d, e]], alpha(ink, .13), 1); line(c, [[a + .8, b + .4], [d + .8, e + .4]], '#ffffff30', .6); void i; });
        // 裏の骨が透ける
        line(c, [T, B], alpha(ink, sky ? .34 : .24), 2.8); line(c, [L, R0], alpha(ink, sky ? .34 : .24), 2.6);
        // のりしろの折り返し
        c.save(); c.scale(.93, .93); stroke(c, outline, alpha(ink, .16), 1.6); c.restore(); c.save(); c.scale(.86, .86); c.setLineDash([4.2, 2.4]); stroke(c, outline, S.plain ? alpha(at(pp, 5), .5) : '#fff8e6e0', 1.35); c.setLineDash([]); c.restore();
        // 光は左上から。右下の端が少し沈む
        c.fillStyle = lin(c, -20, -20, 26, 34, alpha('#2a1440', 0), alpha('#2a1440', 0), alpha('#2a1440', .2)); c.fillRect(-40, -40, 80, 92);
      });
      EDGE.forEach(([a, b], i) => { const p = pathOf(q => edge(q, [a, b], true)); stroke(c, p, alpha(i > 1 ? '#fffaf0' : ink, i > 1 ? .55 : .25), .8); });
    }
    // 額の星
    { const p = E.starPath(0, -20, 8, 4, .3), q = S('sun'); if (lod) stroke(c, p, alpha(ink, .55), 1.7); fill(c, p, S.plain ? at(pp, 4.6) : at(q, 4.7)); }
    face(c, S, pp, ink, lod, fine);
    // 繕い：破れたところに布を当て、赤い糸でとめてある
    if (lod) { const { x, y, r } = G.patch, cl = S('sun'); c.save(); c.translate(x, y); c.rotate(r); const p = shape([[-4.6, -3.8], [4.2, -4.4], [4.8, 3.6], [-4, 4.2]]); c.save(); c.translate(.5, .8); fill(c, p, alpha(ink, .35)); c.restore(); stroke(c, p, alpha(ink, .7), .8); fill(c, p, at(cl, 3.6)); if (fine) { line(c, [[-4.4, -1.2], [4.4, -1.6]], alpha(at(cl, 1.6), .6), .7); line(c, [[-1.4, -4], [-1, 4]], alpha(at(cl, 1.6), .6), .7); } c.strokeStyle = S.plain ? at(pp, 1) : '#8f2140'; c.lineWidth = .8; c.beginPath(); [[-4.2, -2], [-4.2, 1.6], [4.5, -2], [4.5, 1.6], [-1.6, -4.2], [1.8, -4.2], [-1.6, 3.9], [1.8, 3.9]].forEach(([a, b], i) => { const v = i < 4; c.moveTo(a - (v ? 1.5 : 0), b - (v ? 0 : 1.5)); c.lineTo(a + (v ? 1.5 : 0), b + (v ? 0 : 1.5)); }); c.stroke(); c.restore(); }
    // 骨の先を糸で巻いてとめた所
    [[T, 0], [R0, PI / 2], [B, 0], [L, PI / 2]].forEach(([p, a]) => { c.save(); c.translate(p[0], p[1]); c.rotate(a); const d = a ? 0 : p[1] < 0 ? 1.5 : -1.5; if (S.lw) line(c, [[-2.4, d - 1.6], [2.4, d - 1.6], [2.4, d + 1.6], [-2.4, d + 1.6], [-2.4, d - 1.6]], ink, 1.8); c.fillStyle = at(rope, 3.6); c.fillRect(-2.4, d - 1.8, 4.8, 3.6); if (lod) { c.strokeStyle = at(rope, 1.6); c.lineWidth = .6; c.beginPath(); [-.9, .1, 1.1].forEach(k => { c.moveTo(-2.4, d + k); c.lineTo(2.4, d + k - .5); }); c.stroke(); } c.restore(); });
    if (S.hurt) M.crack(c, rng(G.seed, 603), -22, -2, -6, 26, 1.8, pp);
    if (S.ice) M.frost(c, rng(G.seed, 604), [[-32, -1, -1, -34], [1, -34, 32, -1]], [[-28, 7, -4, 41], [4, 41, 28, 7]], .7);
    if (S.wet && lod) M.sheen(c, [[-17, -10, 9, 1, 1.2], [-14, 8, 11, 1, 1.4], [16, 4, 9, .9, 1.7]]);
    c.restore();
    // 地面にあるときは、糸が巻き枠までゆるく伸びる
    if (!S.up) { const k = place(P, KNOT); bridle(c, S, place(P, TIE[0]), place(P, TIE[1]), k); cord(c, [k, [k[0] - 12, k[1] + 9], [k[0] - 20, k[1] + 20], [-36, 6]], 1, rope, S, { lw: 1, v: 3.6 }); }
  }
  // 気持ちよさそうな寝顔。色紙に貼った丸い紙へ、筆で描いてある
  function face(c, S, pp, ink, lod, fine) {
    const p = pathOf(q => q.ellipse(0, 4, 15, 9.6, 0, 0, TAU)); if (lod) { c.save(); c.translate(.8, 1.2); fill(c, p, alpha(ink, .3)); c.restore(); } stroke(c, p, alpha(ink, .9), 1.5); fill(c, p, lin(c, -10, -4, 12, 13, at(pp, 5), at(pp, 4.3), at(pp, 3.5))); if (S.pale) return;
    const k = S.stone ? at(pp, 1) : ink, arc = (x, s) => { c.strokeStyle = k; c.lineWidth = 1.7; c.lineCap = 'round'; c.beginPath(); c.moveTo(x - 4 * s, 3); c.quadraticCurveTo(x, 7, x + 3.6 * s, 3.2); c.stroke(); }; if (S.has('awake')) E.eyes(c, S, 0, 3, { k: .92, gap: 7.2 }); else { arc(-6.6, 1); arc(6.6, -1); } c.strokeStyle = k; c.lineCap = 'round'; // 命が宿ると、眠っていた目がひらく
    c.lineWidth = 1.2; c.beginPath(); c.moveTo(-1.9, 8.2); c.quadraticCurveTo(0, 9.9, 1.9, 8.2); c.stroke();
    if (lod && !S.plain) [-1, 1].forEach(s => el(c, s * 10, 7.4, 2.5, 1.5, S.ice ? '#9db9e6aa' : '#f3806f99')); void fine;
  }
  // 面の前で一つに結ぶ、二本の釣り糸
  const bridle = (c, S, a, b, k) => { const rope = S('rope'); [a, b].forEach(p => { line(c, [p, k], alpha(S.line('wood'), .75), 1.7); line(c, [p, k], at(rope, 4), .8); el(c, p[0], p[1], 1.2, 1.2, at(rope, 2), S.line('wood'), .5); }); el(c, k[0], k[1], 1.7, 1.7, at(rope, 4), S.line('wood'), .8); };
  // 蝶結びの飾り
  function bow(c, S, x, y, a, k, cols) { c.save(); c.translate(x, y); c.rotate(a); c.scale(k, k); const ink = S.line('wood'); [-1, 1].forEach(s => { const p = pathOf(q => { q.moveTo(0, -.8); q.quadraticCurveTo(s * 4, -6.6, s * 9.6, -5.2); q.quadraticCurveTo(s * 7.6, 0, s * 8.8, 5.4); q.quadraticCurveTo(s * 4, 4.8, 0, .8); q.closePath(); }); if (S.lw) stroke(c, p, ink, S.lw * .85); fill(c, p, lin(c, 0, -5, s * 3, 6, at(cols, s < 0 ? 4 : 3.4), at(cols, s < 0 ? 3.1 : 2.4), at(cols, 1.8))); if (S.lod) { line(c, [[s * 1.6, -.4], [s * 5, -1.6], [s * 8, -2.3]], alpha(at(cols, 1.1), .6), .7, true); line(c, [[s * 1.6, .8], [s * 6, 2.4]], alpha(at(cols, 1.1), .6), .6); } }); el(c, 0, 0, 2.1, 2.5, at(cols, 3.8), ink, S.lw ? 1.1 : 0); c.restore(); }
  function tail(c, S, q, sway) { const p = spline(q, 6), rope = S('rope'); cord(c, q, 1.5, rope, S, { lw: 1.7, v: 3.4 }); BOWS.forEach(([k, u], i) => { const j = Math.round(u * (p.length - 1)), a = p[max(0, j - 1)], b = p[min(p.length - 1, j + 1)]; bow(c, S, p[j][0], p[j][1], Math.atan2(b[1] - a[1], b[0] - a[0]) + PI / 2 + sway * (i % 2 ? .22 : -.22), S.up ? .92 : .84, S(k)); }); }
  const landTail = () => [[31, -5], [40, 1], [47, 5], [44, 11], [32, 12], [18, 9], [4, 13], [-11, 11]];
  // 糸巻き
  function reel(c, S, x, y) { const w = S('oak'), r = S('rope'), ink = S.line('wood'); c.save(); c.translate(x, y); c.rotate(-.3); const bar = (x0, y0, x1, y1, k) => { if (S.lw) line(c, [[x0, y0], [x1, y1]], ink, k + 1.8); line(c, [[x0, y0], [x1, y1]], at(w, 3.3), k); }; bar(-7.5, -6.5, -7.5, 5, 2.2); bar(7, -6.5, 7, 5, 2.2); const p = pathOf(q => q.ellipse(-.2, -1, 6.6, 4.4, 0, 0, TAU)); if (S.lw) stroke(c, p, ink, 1.7); fill(c, p, lin(c, 0, -5, 0, 4, at(r, 4.6), at(r, 3.2), at(r, 1.8))); if (S.lod) { c.strokeStyle = alpha(at(r, 1.3), .8); c.lineWidth = .55; c.beginPath(); for (let i = -2; i <= 2; i++) { c.moveTo(-6, -1 + i * 1.6); c.quadraticCurveTo(0, i * 1.7, 5.6, -1.3 + i * 1.6); } c.stroke(); } bar(-8.8, -1.2, -6.4, -1.2, 1.6); bar(6, -1.2, 8.6, -1.2, 1.6); c.restore(); }

  /* 空の凧の尾と糸。t で風になびく。drop は足もとの高さ（素材の単位）。
     渡されたときは、糸が地面の杭まで届く。渡されなければ途中で薄れて消える */
  function live(c, G, o = {}) {
    const S = E.skin(o); if (!S.up) return; const t = S.stone || S.ice ? 0 : S.t, a = G.sway, w = k => sin(t * 1.9 - k * 1.7 + a) * (S.stone || S.ice ? .3 : 1), b = place(SKY, B);
    const len = 58, q = [b]; for (let i = 1; i <= 6; i++) { const u = i / 6; q.push([b[0] + 5 * u + w(i * .55) * 9 * u + sin(u * 5) * 6, b[1] + len * u - abs(w(i * .55)) * 3 * u]); } tail(c, S, q, w(2));
    const p0 = place(SKY, TIE[0]), p1 = place(SKY, TIE[1]), n = place(SKY, KNOT), k = [n[0], n[1] + w(.5) * .7]; const drop = o.drop || 0, end = drop ? [-34, drop] : [-42, 46], mid = [lerp(k[0], end[0], .45) - 3 + w(1.2) * 2, lerp(k[1], end[1], .55)];
    const rope = S('rope'), s = [k, mid, end]; if (drop) { line(c, s, alpha(S.line('wood'), .55), 1.6, true); line(c, s, at(rope, 4), .85, true); peg(c, S, end[0], end[1]); } else { const g = (col, al) => { const m = c.createLinearGradient(k[0], k[1], end[0], end[1]); m.addColorStop(0, alpha(col, al)); m.addColorStop(.45, alpha(col, al * .8)); m.addColorStop(1, alpha(col, 0)); return m; }; line(c, s, g(S.line('wood'), .5), 1.6, true); line(c, s, g(at(rope, 4), 1), .85, true); }
    bridle(c, S, p0, p1, k);
  }
  const peg = (c, S, x, y) => { const w = S('oak'); line(c, [[x - 1, y - 7], [x + 1, y + 1]], S.line('wood'), 4.6); line(c, [[x - 1, y - 7], [x + 1, y + 1]], at(w, 3.2), 2.6); line(c, [[x - 1.6, y - 7], [x + .2, y]], at(w, 4.6), .8); };
  const anchors = (G, o = {}) => { const P = poseOf(o.up); return { top: place(P, T), tail: place(P, B), knot: place(P, KNOT), left: place(P, L), right: place(P, R0), face: place(P, [0, 4]), hold: place(P, [-20, 10]) }; };
  A.parts.kite = { bow, reel, peg };
  A.kinds.kite = { id: 'kite', name: '凧', set: 'e', crafted: true, size: [66, 90], shape: shapeOf, draw, live, anchors, box: G => G.box, reach: { x0: -50, x1: 48, y0: -90, y1: 72 }, seeds: [1, 2, 3, 4], states: { normal: '地面', up: '空' } };
  A.kinds.roofkite = { ...A.kinds.kite, id: 'roofkite' };
})(ObjectArt);
