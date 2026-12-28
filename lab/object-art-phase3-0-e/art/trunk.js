/* ロッタのトランク。赤茶の革を木枠に張り、鍛冶屋の家で打った大きな真鍮の角と、二本の帯で締めた旅行鞄。
   持ち主の人となりは、読ませる文字ではなく、形で見せる。
     ・留め金は槌の形、釘は打ち跡の残る丸い頭
     ・下のほうが重みで丸くふくらみ、帯は張りつめている
     ・あわてて閉めたふたに、しましまの靴下がはさまっている
   ひもの輪と取っ手の位置は、Phase 2.10 の浮遊演出がひもを結ぶ座標に合わせてある。 */
(A => {
  'use strict';
  const { rng, clamp, lerp, mix, alpha, pathOf, fill, stroke, clip, sliver, TAU, memo } = A, M = A.matter, { el, line, shape, at, lin, quad, part, cross, rim, camera, solid, rivet, TILT } = M, E = A.soft, { tube, spline, belt, buckle, stitch } = E;
  const { sin, cos, PI, max, min, hypot, abs, pow } = Math;
  const W = 86, D = 34, H = 45, LID = 30.500, YAW = -.17, RING = [36, -18], GRIP = [0, -60];
  const shapeOf = memo(seed => ({ seed, box: { x0: -56, x1: 56, y0: -68, y1: 16 } }));

  function draw(c, G, o = {}) {
    const S = E.skin(o), { lod, fine } = S, hd = S('hide'), st = S('strap'), g = S('brass'), ink = S.line('wood'), mt = S.line('metal'), R = rng(7, 621), up = S.up;
    // 浮いているときは少し見上げる。上の面が薄くなり、底の脚と桟が見える
    const y0 = up ? -5.500 : -3.500, f = camera(YAW, 0, y0), bow = 1.500, B = solid(f, -W / 2, W / 2, 0, H, -D / 2, D / 2);
    // 正面は下のほうが丸くふくらむ。(u,v) は左上から
    const front = (u, v) => { const [x, y] = B.front(u, v), k = sin(clamp(v, 0, 1) * PI * .86 + .2), e = (u - .5) * 2; return [x + e * bow * k, y + (1 - e * e) * 1.300 * v * v]; }, side = B.side, top = B.top, n = 8, vF = f.lit(0, 0, 1), vS = f.lit(1, 0, 0), vT = f.lit(0, 1, 0), lidV = 1 - LID / H;
    const edgeF = pathOf(p => { const q = []; for (let i = 0; i <= n; i++) q.push(front(i / n, 0)); for (let i = 1; i <= n; i++) q.push(front(1, i / n)); for (let i = 1; i <= n; i++) q.push(front(1 - i / n, 1)); for (let i = 1; i < n; i++) q.push(front(0, 1 - i / n)); q.forEach((k, i) => i ? p.lineTo(...k) : p.moveTo(...k)); p.closePath(); }), P = { front: edgeF, side: rim(side), top: rim(top) };
    if (!up) { E.ground(c, S, 104, .5, 0, 8.500); } feet(c, S, f, up);
    if (S.lw) Object.values(P).forEach(p => stroke(c, p, ink, S.lw));
    // ---- 革の面 ----
    fill(c, P.side, lin(c, ...side(0, 0), ...side(1, 1), at(hd, vS + .3), at(hd, vS - .6))); fill(c, P.top, lin(c, ...top(0, 0), ...top(1, 1), at(hd, vT + .2), at(hd, vT - .5), at(hd, vT - 1)));
    { const a = front(0, 0), b = front(1, 1); fill(c, edgeF, lin(c, a[0], a[1], b[0], b[1], [0, at(hd, vF + 1)], [.32, at(hd, vF + .35)], [.66, at(hd, vF - .25)], [1, at(hd, vF - 1)])); }
    if (lod) clip(c, edgeF, () => {
      // 重い中身に押された丸み：下半分に広い照りと、底の影
      const m = front(.3, .7), k = c.createRadialGradient(m[0], m[1], 2, m[0], m[1], 32); k.addColorStop(0, alpha(at(hd, 4.300), .5)); k.addColorStop(1, alpha(at(hd, 4.300), 0)); c.fillStyle = k; c.fillRect(-50, -50, 100, 60); c.fillStyle = lin(c, 0, -13, 0, 4, alpha(at(hd, .2), 0), alpha(at(hd, .2), .6)); c.fillRect(-50, -14, 100, 22);
      // 革のしぼ
      if (fine) { c.strokeStyle = alpha(at(hd, 1), .3); c.lineWidth = .45; c.beginPath(); for (let i = 0; i < 60; i++) { const [x, y] = front(R(), R()), a = R() * TAU, l = R.in(.8, 2.400); c.moveTo(x, y); c.quadraticCurveTo(x + cos(a) * l, y + sin(a) * l * .6, x + cos(a + .9) * l * 1.700, y + sin(a + .9) * l); } c.stroke(); }
      E.wear(c, front, hd, R, 34, 4.700, .5);
    });
    // 縁の当て革と縫い目
    if (lod) { [.055, .945].forEach((u, i) => { const q = Array.from({ length: 6 }, (_, j) => front(u, .04 + j * .184)); stitch(c, q, alpha(at(S('rope'), i ? 3 : 4), .9), .65, 1.700, 1.500); }); stitch(c, Array.from({ length: 9 }, (_, j) => front(.05 + j * .1125, .945)), alpha(at(S('rope'), 3.200), .85), .65, 1.700, 1.500); }
    // ---- ふた ---- 上から三分の一。影の溝と、縁を守る真鍮の押さえ
    const seam = (v0, v1) => (u, v) => front(u, lerp(v0, v1, v)), lip = seam(lidV - .055, lidV + .012), gap = seam(lidV + .012, lidV + .05);
    fill(c, rim(gap, n), at(hd, 0)); { const p = rim(lip, n), a = lip(0, 0), b = lip(1, 0); if (lod) stroke(c, p, alpha(mt, .8), .9); c.fillStyle = lin(c, a[0], 0, b[0], 0, at(g, 4.200), at(g, 3), at(g, 3.600), at(g, 1.900)); c.fill(p); if (lod) { line(c, M.trail(lip, .2, .01, .99, n), alpha(at(g, 5), .85), .6); if (fine) for (let i = 1; i < 13; i++) if (![3, 4, 9, 10, 6, 7].includes(i)) { const [x, y] = lip(i / 13, .55); el(c, x, y, .5, .5, at(g, 1.200)); } } }
    { const q = part(side, 0, 1, lidV - .055, lidV + .012), k = part(side, 0, 1, lidV + .012, lidV + .05); fill(c, rim(k), at(hd, 0)); fill(c, rim(q), at(g, 1.500)); if (lod) line(c, [q(0, .2), q(1, .2)], alpha(at(g, 3), .8), .5); }
    sock(c, S, front, lidV, ink);
    // 上の面の木枠の桟
    if (lod) [.08, .92].forEach(v => { line(c, [top(.02, v), top(.98, v)], alpha(at(hd, v < .5 ? 1.300 : 4.700), .7), .7); });
    // ---- 二本の帯 ---- 上の面から正面へ回り、張りつめて革に食いこむ
    const strapAt = (u0, u1, i) => { const wT = (u, v) => top(lerp(u0, u1, v), u), wF = (u, v) => { const q = front(lerp(u0, u1, v), u); return [q[0], q[1]]; };
      if (lod) { const s = part(front, u0 - .028, u1 + .034, .04, .97); fill(c, rim(s, n), alpha(at(hd, .2), .4)); } belt(c, wT, st, S, { v: vT - .8, n: 2 }); belt(c, wF, st, S, { v: vF + (i ? -.35 : .15), n: 8 });
      const bk = (a, b) => { const y = (u, v) => front(lerp(u0 - .018, u1 + .018, u), lerp(a, b, v)); buckle(c, y, g, S, { v: 3 + (i ? -.4 : .2) }); }; bk(.45, .6); if (fine) [.68, .76, .84].forEach(v => { const [x, y] = front((u0 + u1) / 2, v); el(c, x, y, .85, .7, at(st, 0)); el(c, x + .2, y + .4, .8, .4, alpha(at(st, 4), .6)); });
      if (lod) { const a = front(u0 - .004, .645), b = front(u1 + .004, .665); line(c, [[a[0], a[1]], [b[0], b[1]]], mt, 3); line(c, [a, b], at(st, 3), 1.800); } };
    strapAt(.155, .235, 0); strapAt(.765, .845, 1);
    // ---- 角の真鍮 ---- 槌目の残る、厚手の三つ角
    const cap = (q, u, v, w, h, k, fl) => { const e = (a, b) => q(u ? 1 - a : a, v ? 1 - b : b), p = pathOf(z => { z.moveTo(...e(0, 0)); z.lineTo(...e(w, 0)); z.quadraticCurveTo(...e(w * .92, h * .5), ...e(w * .5, h * .56)); z.quadraticCurveTo(...e(w * .36, h * .92), ...e(0, h)); z.closePath(); }), a = e(0, 0), b = e(w * .8, h * .8); c.save(); c.translate(.8, 1.100); clip(c, P[fl], () => fill(c, p, alpha('#180b18', .5))); c.restore(); if (lod) stroke(c, p, mt, 1.300); fill(c, p, lin(c, a[0], a[1], b[0], b[1], at(g, k + 1.100), at(g, k), at(g, k - .9))); if (!lod) return; if (fine) { clip(c, p, () => { for (let i = 0; i < 6; i++) { const [x, y] = e(R.in(.1, .9) * w, R.in(.1, .85) * h); el(c, x, y, 1.500, 1.100, alpha(at(g, k + (i % 2 ? 1.500 : -1)), .5)); } }); } const r = e(w * .3, h * .3); rivet(c, r[0], r[1], 1.350, g); };
    cap(side, 1, 0, .62, .24, 1.500, 'side'); cap(side, 1, 1, .62, .24, .9, 'side'); cap(top, 0, 0, .1, .5, 3.300, 'top'); cap(top, 1, 0, .1, .5, 2.400, 'top'); cap(top, 0, 1, .1, .5, 4, 'top'); cap(top, 1, 1, .1, .5, 3, 'top');
    cap(front, 0, 0, .125, .24, 3.600, 'front'); cap(front, 1, 0, .125, .24, 2.700, 'front'); cap(front, 0, 1, .125, .25, 3, 'front'); cap(front, 1, 1, .125, .25, 2, 'front'); cap(side, 0, 0, .5, .24, 1.900, 'side'); cap(side, 0, 1, .5, .25, 1.200, 'side');
    lock(c, S, front, lidV, g, mt); badge(c, S, front, g, mt, ink); label(c, S, front, ink); ringAt(c, S, g, mt); handle(c, S, f, st, g, ink, mt);
    if (S.hurt) { const a = front(.32, .4), b = front(.46, .98); M.crack(c, rng(3, 622), a[0], a[1], b[0], b[1], 2.700, hd); }
    if (S.ice) { const a = top(0, 0), b = top(1, 0), d = front(0, 0), e = front(1, 0), k = lip(0, 1), l = lip(1, 1); M.frost(c, rng(3, 623), [[a[0], a[1], b[0], b[1]], [d[0], d[1], e[0], e[1]]], [[k[0], k[1], l[0], l[1]], ...(up ? [[...front(.02, 1), ...front(.98, 1)]] : [])], .85); } { const [x, y] = front(.5, .15); E.eyes(c, S, x, y, { gap: 14.500, k: 1.150 }); } // 両目と、鼻のような錠前
    if (S.wet && lod) M.sheen(c, [[...front(.3, .1), 9, 1], [...front(.09, .45), 11, 1], [...front(.62, .5), 13, 1], [...front(.92, .42), 10, .9], [...top(.32, .4), 16, 1.100, .02]]);
  }
  // 底の桟と、四つの丸い脚。浮いたときだけ全部見える
  function feet(c, S, f, up) {
    const g = S('brass'), w = S('walnut'), ink = S.line('wood'), z = D / 2 - 2; if (up) { const q = [f(-W / 2 + 2, 0, -D / 2), f(W / 2 - 1, 0, -D / 2), f(W / 2 - 1, -1.500, D / 2 - 1), f(-W / 2 + 2, -1.500, D / 2 - 1)], b = q.map(([x, y], i) => [x, y + (i > 1 ? 2.200 : 0)]); if (S.lw) stroke(c, shape(b), ink, S.lw); fill(c, shape(b), at(S('hide'), .5)); [-.3, .3].forEach(k => { const a = f(W * k - 4, -.5, -D / 2 + 3), e = f(W * k + 4, -3, D / 2 - 2); fill(c, shape([[a[0], a[1]], [a[0] + 8, a[1]], [e[0], e[1] + .5], [e[0] - 8, e[1] + .5]]), at(w, 2.300)); }); }
    [[-W / 2 + 7, z], [W / 2 - 7, z], ...(up ? [[-W / 2 + 9, -z], [W / 2 - 6, -z]] : [])].forEach(([x, k], i) => { const [a, b] = f(x, 0, k), y = b + (up ? 2 : .8), p = pathOf(q => { q.moveTo(a - 4.200, y - 2); q.lineTo(a + 4.200, y - 2); q.quadraticCurveTo(a + 4.200, y + 2.700, a, y + 2.900); q.quadraticCurveTo(a - 4.200, y + 2.700, a - 4.200, y - 2); q.closePath(); }); if (S.lw) stroke(c, p, S.line('metal'), S.lw * .9); fill(c, p, lin(c, a - 4, 0, a + 4, 0, at(g, 3.800), at(g, 2.800), at(g, 1))); if (S.lod) el(c, a - 1.600, y + .2, .9, .7, at(g, 5)); void i; });
  }
  // はさまった靴下。橙と生成りのしま。つま先が外で折れている
  function sock(c, S, front, v, ink) {
    if (S.form('plain')) return; const [x, y] = front(.33, v + .035), a = S('orange'), b = S('cloth'), p = pathOf(q => { q.moveTo(x - 4.400, y - .5); q.lineTo(x + 4.200, y - .3); q.quadraticCurveTo(x + 4.600, y + 4, x + 5.200, y + 6.800); q.quadraticCurveTo(x + 8.600, y + 9.500, x + 7.400, y + 12); q.quadraticCurveTo(x + 5.400, y + 14, x + .8, y + 12); q.quadraticCurveTo(x - 3, y + 10.200, x - 3.700, y + 6); q.quadraticCurveTo(x - 4.300, y + 3, x - 4.400, y - .5); q.closePath(); });
    if (S.lod) { c.save(); c.translate(1.300, 1.500); fill(c, p, alpha('#1a0c1c', .5)); c.restore(); } if (S.lw) stroke(c, p, ink, S.lw * .8); fill(c, p, lin(c, x - 4, y, x + 6, y + 8, at(b, 4.400), at(b, 3.700), at(b, 2.500))); if (!S.lod) return;
    clip(c, p, () => { [[0, 2.300], [4.300, 6.600]].forEach(([k, l]) => { c.fillStyle = lin(c, x - 4, 0, x + 6, 0, at(a, 3.200), at(a, 2.600), at(a, 1.700)); c.beginPath(); c.moveTo(x - 6, y + k); c.quadraticCurveTo(x, y + k + 1, x + 7, y + k - .4); c.lineTo(x + 7, y + l - .4); c.quadraticCurveTo(x, y + l + 1, x - 6, y + l); c.closePath(); c.fill(); }); el(c, x + 6.200, y + 11.300, 3.600, 3.400, at(a, 2.700)); c.fillStyle = lin(c, 0, y - .5, 0, y + 3, alpha('#1a0c1c', .55), alpha('#1a0c1c', 0)); c.fillRect(x - 6, y - 1, 14, 4); line(c, [[x + 3.200, y + 6.500], [x + 1.600, y + 8.500], [x + 2, y + 10]], alpha(ink, .45), .7, true); });
  }
  // 槌の形の留め金と、鍵穴のある受け
  function lock(c, S, front, v, g, mt) {
    const [x, y] = front(.5, v + .02), k = S('iron'), p = pathOf(q => { q.moveTo(x - 8.200, y - 1.600); q.lineTo(x + 8.200, y - 1.600); q.lineTo(x + 7.600, y + 8); q.quadraticCurveTo(x, y + 14, x - 7.600, y + 8); q.closePath(); }); c.save(); c.translate(1, 1.400); fill(c, p, alpha('#160a18', .5)); c.restore(); if (S.lod) stroke(c, p, mt, 1.700); fill(c, p, lin(c, x - 7, y - 2, x + 7, y + 11, at(g, 4.300), at(g, 3), at(g, 1.700))); if (S.lod) { c.save(); c.translate(x, y + 4.500); c.scale(.8, .8); c.translate(-x, -y - 4.500); stroke(c, p, alpha(at(g, 1.300), .7), .7); c.restore(); el(c, x, y + 6.300, 1.500, 1.500, '#1a1020'); fill(c, shape([[x - .8, y + 6.500], [x + .8, y + 6.500], [x + 1.300, y + 10], [x - 1.300, y + 10]]), '#1a1020'); }
    // 槌：頭が横、柄が縦。柄の先が受けの穴に入る
    const head = shape([[x - 7, y - 10], [x + 5, y - 10], [x + 7.200, y - 8.600], [x + 7.200, y - 5.200], [x + 5, y - 3.800], [x - 7, y - 3.800]]), grip = shape([[x - 1.700, y - 4], [x + 1.700, y - 4], [x + 1.500, y + 3], [x - 1.500, y + 3]]); [grip, head].forEach((q, i) => { c.save(); c.translate(.8, 1.200); fill(c, q, alpha('#160a18', .45)); c.restore(); stroke(c, q, mt, S.lod ? 1.800 : 1.200); fill(c, q, i ? lin(c, x, y - 10, x, y - 4, at(k, 4.600), at(k, 3.200), at(k, 1.700)) : lin(c, x - 2, 0, x + 2, 0, at(S('oak'), 4), at(S('oak'), 2.300))); }); if (S.lod) { line(c, [[x - 6.200, y - 9.200], [x + 4.600, y - 9.200]], at(k, 5), .7); line(c, [[x - 4.600, y - 9.800], [x - 4.600, y - 4]], alpha(at(k, .6), .8), .7); line(c, [[x + 3.600, y - 9.800], [x + 3.600, y - 4]], alpha(at(k, .6), .8), .7); }
  }
  // 自分で打った真鍮の星
  function badge(c, S, front, g, mt) { const [x, y] = front(.318, .835), p = E.starPath(x, y, 5.600, 4, .36, -PI / 2 + .12); c.save(); c.translate(.9, 1.200); fill(c, p, alpha('#160a18', .5)); c.restore(); if (S.lod) stroke(c, p, mt, 1.500); fill(c, p, lin(c, x - 5, y - 6, x + 5, y + 6, at(g, 5), at(g, 3.700), at(g, 2))); if (S.lod) el(c, x, y, 1, 1, at(g, 1.300)); }
  // 貼り紙。炎と槌の落書き。文字は書かない
  function label(c, S, front, ink) {
    const [x, y] = front(.635, .69), pp = S('paper'); c.save(); c.translate(x, y); c.rotate(-.2); const p = shape([[-7.600, -5.800], [6.800, -6.200], [7.400, 5.200], [-6.200, 6], [-7.800, 4]]); c.save(); c.translate(.7, 1); fill(c, p, alpha('#160a18', .4)); c.restore(); if (S.lod) stroke(c, p, alpha(ink, .85), 1); fill(c, p, lin(c, -7, -6, 7, 6, at(pp, 4.500), at(pp, 3.300))); if (S.lod && !S.pale) { // 炎は中まで塗り、槌は斜めに。字に見えないように崩してある
      const k = S.plain ? at(pp, 1) : '#dd5a30', j = S.plain ? at(pp, 1) : '#5a4468', y1 = S.plain ? at(pp, 3) : '#ffc34d', fl = q => pathOf(z => { z.moveTo(-3.400, 4); z.bezierCurveTo(-7.400, 2.600, -6.400, -.8, -4.600, -2.200); z.bezierCurveTo(-4.700, -1, -4.200, -.6, -3.600, -.7); z.bezierCurveTo(-4, -2.600, -3, -4.200, -1.900, -5); z.bezierCurveTo(-2, -2.800, .4, -1.400, .1, 1.200); z.bezierCurveTo(0, 3, -1.500, 4, -3.400, 4); z.closePath(); void q; }); fill(c, fl(), k); c.save(); c.translate(-1.700, 1.600); c.scale(.5, .5); fill(c, fl(), y1); c.restore(); c.save(); c.translate(3.500, .4); c.rotate(.62); line(c, [[0, -1.500], [0, 4.300]], j, 1.100); fill(c, shape([[-2.700, -3.600], [2, -3.600], [3.200, -2.600], [2, -1.500], [-2.700, -1.500]]), j); c.restore(); } c.restore();
  }
  // ひもを結ぶ輪。右の角の板から出る
  function ringAt(c, S, g, mt) { const [x, y] = RING; const p = pathOf(q => q.ellipse(x, y + 1.300, 2.900, 3.700, .1, 0, TAU)); c.save(); c.translate(.9, 1.100); stroke(c, p, alpha('#160a18', .5), 1.900); c.restore(); if (S.lod) stroke(c, p, mt, 3.300); c.strokeStyle = lin(c, x - 3, y - 3, x + 3, y + 5, at(g, 5), at(g, 3), at(g, 1.500)); c.lineWidth = 1.800; c.stroke(p); const q = shape([[x - 2.600, y - 4.700], [x + 2.500, y - 4.500], [x + 2.300, y - 1.300], [x - 2.400, y - 1.500]]); if (S.lod) stroke(c, q, mt, 1.200); fill(c, q, at(g, 3)); if (S.lod) rivet(c, x, y - 3, .8, g); }
  // 取っ手。革を巻いた太い持ち手を、真鍮の耳で吊る
  function handle(c, S, f, st, g, ink, mt) {
    const a = f(-13.500, H, 0), b = f(13.500, H, 0), [tx, ty] = GRIP, q = spline([[a[0], a[1] - 1.500, 2.200], [a[0] + .6, a[1] - 7.500, 2.300], [tx - 7, ty + 1.700, 2.700], [tx, ty + 1.200, 3.100], [tx + 7, ty + 2.200, 2.700], [b[0] - .6, b[1] - 7.500, 2.300], [b[0], b[1] - 1.500, 2.200]], 5);
    [a, b].forEach(([x, y], i) => { const p = pathOf(k => { k.moveTo(x - 4.600, y + 1.600); k.quadraticCurveTo(x - 4.300, y - 4, x, y - 4.300); k.quadraticCurveTo(x + 4.300, y - 4, x + 4.600, y + 1.600); k.quadraticCurveTo(x, y + 3, x - 4.600, y + 1.600); k.closePath(); }); if (S.lod) stroke(c, p, mt, 1.600); fill(c, p, lin(c, x - 4, 0, x + 4, 0, at(g, 4.300 - i * .5), at(g, 2.900 - i * .4), at(g, 1.700))); if (S.lod) rivet(c, x, y - .5, 1, g); });
    tube(c, q, st, S, { v: 2.700, ink }); if (S.lod) { c.lineCap = 'round'; for (let i = 9; i < q.length - 9; i += 2) { const [x, y] = q[i], [x1, y1] = q[i + 1], t = Math.atan2(y1 - y, x1 - x) + 1.900, r = 2.900; line(c, [[x - cos(t) * r, y - sin(t) * r], [x + cos(t) * r, y + sin(t) * r]], alpha(at(st, .6), .8), .8); } const m = q.slice(8, -8).map(([x, y]) => [x - .4, y - 1.300]); line(c, m, alpha(at(st, 4.700), .8), .8, true); }
    if (S.fine && !S.form('plain')) { // 荷札。取っ手の根もとに結んだ小さな革
      const x = a[0] - 1, y = a[1] - 5, w = S.ice || S.up ? 0 : 0; line(c, [[x, y], [x - 5, y + 4 + w]], S.line('wood'), 1.600); line(c, [[x, y], [x - 5, y + 4]], at(S('rope'), 4), .8); c.save(); c.translate(x - 8.500, y + 6.500); c.rotate(-.55); const p = pathOf(k => { k.moveTo(4.500, 0); k.lineTo(2.500, -2.800); k.lineTo(-5, -2.800); k.lineTo(-5, 2.800); k.lineTo(2.500, 2.800); k.closePath(); }); stroke(c, p, ink, 1.500); fill(c, p, at(st, 3.700)); el(c, 2.500, 0, .7, .7, at(st, .5)); line(c, [[-3.800, -.8], [.8, -.8]], alpha(at(st, 1), .8), .6); line(c, [[-3.800, .9], [-.8, .9]], alpha(at(st, 1), .8), .6); c.restore(); }
  }
  /* 動作側へ渡す点。rope … ひもを結ぶ輪、grip … 取っ手の頂点、grab … 両手で支える下の角、bottom … 底の中央 */
  const anchors = (G, o = {}) => ({ rope: RING, grip: GRIP, grabL: [-43, -10], grabR: [39, -5], top: [0, -47], bottom: [0, o.up ? 6 : 4], lock: [-3, -30] });
  A.kinds.trunk = { id: 'trunk', name: 'ロッタのトランク', set: 'e', crafted: true, unique: true, size: [98, 66], shape: shapeOf, draw, anchors, box: G => G.box, seeds: [1] };
})(ObjectArt);
