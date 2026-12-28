/* 学院の小物：本、本の山、鉢植え、茶わん。
   本と鉢は A.parts に部品として置く。書棚・図書館・大温室の背景からも同じ部品を呼べる。 */
(A => {
  'use strict';
  const { rng, clamp, lerp, mix, alpha, pathOf, fill, stroke, clip, sliver, smooth, TAU, memo } = A, M = A.matter, { skin, el, line, shape, curve, at, lin, quad, part, rim, camera, solid, TILT, barrelLight, lathe, hoop, rivet, contact, crack, frost, sheen } = M;
  const { sin, cos, PI, max, min, hypot, sqrt, floor, round, abs, pow } = Math;
  const HIDES = ['wine', 'teal', 'olive', 'ochre', 'plum', 'navy'];

  /* 重なった紙の小口。面 f の u が紙の長い向き、v が重なる向き */
  function leaves(c, f, cols, v, S, seed) {
    const p = rim(f, 6), a = f(.5, 0), b = f(.5, 1), H = hypot(b[0] - a[0], b[1] - a[1]), R = rng(seed, 401); c.fillStyle = lin(c, a[0], a[1], b[0], b[1], at(cols, v + .3), at(cols, v), at(cols, v - 1)); c.fill(p); if (!S.lod) return;
    clip(c, p, () => { const n = max(2, round(H / (S.fine ? 1.35 : 2.200))); for (let i = 1; i < n; i++) { const k = (i + R.pm(.3)) / n, u0 = R() < .3 ? R.in(0, .5) : 0, u1 = R() < .3 ? R.in(.5, 1) : 1; line(c, [f(u0, k), f((u0 + u1) / 2, k + R.pm(.03)), f(u1, k)], alpha(at(cols, v - (i % 3 ? 1.300 : 2)), .6), R.in(.3, .6), true); } });
  }
  /* 閉じて寝かせた本。(x,y) は底の中央、w 背の長さ、h 厚さ、d 奥行き。
     face:'spine' は背を手前に、'page' は小口を手前に向ける */
  function tome(c, S, o) {
    const { x = 0, y = 0, w = 62, h = 13, d = 42, yaw = .2, hide = 'wine', seed = 1, face = 'spine', bend = 0 } = o, R = rng(seed, 402), cv = S(hide), pp = S('paper'), g = S('brass'), ink = S.line('wood'), lw = S.lw, f0 = camera(yaw, x, y - d / 2 * cos(yaw) * TILT), f = (a, b, z) => { const q = f0(a, b, z); return [q[0], q[1] + bend * (1 - pow(a / w * 2, 2))]; }, T = min(2.300, h * .17), spine = face === 'spine', n = bend ? 6 : 1, right = yaw < 0, X = right ? w / 2 : -w / 2, vs = f0.lit(right ? 1 : -1, 0, 0), vf = f0.lit(0, 0, 1);
    const face4 = (P, Q, y0, y1) => (u, v) => f(lerp(P[0], Q[0], u), lerp(y1, y0, v), lerp(P[1], Q[1], u)), box = [[-w / 2, d / 2], [w / 2, d / 2]], sideE = right ? [[X, d / 2], [X, -d / 2]] : [[X, -d / 2], [X, d / 2]];
    const top = (u, v) => f(lerp(-w / 2, w / 2, u), h, lerp(-d / 2, d / 2, v)), front = face4(...box, 0, h), side = face4(...sideE, 0, h);
    if (lw) [top, front, side].forEach(q => stroke(c, rim(q, n), ink, lw));
    // 紙の束は表紙より少し引っこむ
    const i = 2.200, inSide = right ? [[X - i, d / 2 - (spine ? 0 : i)], [X - i, -d / 2 + (spine ? i : 0)]] : [[X + i, -d / 2 + (spine ? i : 0)], [X + i, d / 2 - (spine ? 0 : i)]]; fill(c, rim(side, n), at(cv, .3)); leaves(c, face4(...inSide, T, h - T), pp, clamp(vs + .7, 1.900, 4), S, seed);
    if (!spine) { fill(c, rim(front, n), at(cv, .3)); leaves(c, face4([-w / 2 + i, d / 2 - i], [w / 2 - i, d / 2 - i], T, h - T), pp, clamp(vf + .8, 2, 4.100), S, seed + 1); }
    // 表紙の板：上と下の縁
    [[0, T], [h - T, h]].forEach(([a, b]) => { const q = face4(...sideE, a, b); fill(c, rim(q, n), at(cv, vs + (a ? .3 : -.4))); if (!spine) { const r = face4(...box, a, b); fill(c, rim(r, n), at(cv, vf + (a ? .3 : -.4))); if (S.lod) line(c, [r(0, .1), r(.5, .1), r(1, .1)], alpha(at(cv, vf + 1.500), .7), .5, true); } });
    if (S.lod && !spine) { const r = face4([-w / 2 + i, d / 2 - i], [w / 2 - i, d / 2 - i], h - T - 1.500, h - T); fill(c, rim(r, n), alpha(at(cv, 0), .5)); }
    const tp = rim(top, n), a = top(0, 0), b = top(1, 1); c.fillStyle = lin(c, a[0], a[1], b[0], b[1], at(cv, 3.900), at(cv, 3.100), at(cv, 2.500)); c.fill(tp);
    if (S.lod) { const fr = pathOf(p => { [[.07, .1], [.93, .1], [.93, .9], [.07, .9]].forEach(q => p.lineTo(...top(...q))); p.closePath(); }); stroke(c, fr, alpha(at(g, 3), .9), .8); const m = top(.5, .5); c.save(); c.translate(...m); c.scale(1, TILT * 1.200); c.strokeStyle = at(g, 3.600); c.lineWidth = 1.400; c.beginPath(); c.arc(0, 0, 6, 0, TAU); c.moveTo(0, -11); c.lineTo(0, 11); c.moveTo(-11, 0); c.lineTo(11, 0); c.stroke(); c.restore(); line(c, [top(.01, .98), top(.5, .98), top(.99, .98)], alpha(at(cv, 4.800), .8), .7, true); }
    if (spine) { // 背：丸み、とじ糸の盛り上がり、題の札
      const p = rim(front, n), k = front(.5, 0), l = front(.5, 1); c.fillStyle = lin(c, k[0], k[1], l[0], l[1], [0, at(cv, vf + .5)], [.22, at(cv, vf + 1.500)], [.55, at(cv, vf + .1)], [1, at(cv, vf - 1.500)]); c.fill(p);
      if (S.lod) { const bands = [.1, .27, .73, .9]; bands.forEach(u => { const q = part(front, u - .012, u + .014, 0, 1); fill(c, rim(q), at(cv, vf - 1.200)); line(c, [q(.3, .08), q(.3, .5), q(.3, .92)], at(cv, vf + 1.200), .8, true); [-.035, .035].forEach(e => line(c, [front(u + e, .08), front(u + e, .92)], alpha(at(g, 3.200), .9), .7)); }); const t = part(front, .35, .65, .16, .84); fill(c, rim(t), at(S.hides?.[hide] || cv, vf - 1.300)); stroke(c, rim(part(front, .365, .635, .24, .76)), at(g, 3.300), .7); if (S.fine && !S.pale) [[.42, .405, .595], [.6, .435, .565]].forEach(([v, u0, u1]) => { let u = u0; while (u < u1 - .012) { const e = min(u1, u + R.in(.025, .07)); line(c, [front(u, v), front(e, v)], at(g, 4), 1.150); u = e + .014; } }); } // 題の金文字は短い線で（丸い粒を並べると目に見える）
    } else if (o.clasp) { const q = part(front, .44, .56, -.02, 1.020), t = part(top, .44, .56, .55, 1); if (S.lod) stroke(c, rim(q), alpha(S.line('metal'), .8), .9); fill(c, rim(t), at(cv, 1.800)); fill(c, rim(q), at(cv, 1.500)); rivet(c, ...front(.5, .45), 1.700, g); }
    // 角の金具と、長く使われた角のすれ
    if (S.lod) { const cor = (u, v, du, dv) => { const q = shape([top(u, v), top(u + du * .1, v), top(u, v + dv * .22)]); fill(c, q, at(g, u ? 2.900 : 3.700)); }; if (o.metal) { cor(0, 1, 1, -1); cor(1, 1, -1, -1); cor(0, 0, 1, 1); cor(1, 0, -1, 1); } else if (S.fine) [[0, 1], [1, 1]].forEach(([u, v]) => { const q = top(u, v); el(c, q[0] + (u ? -1 : 1), q[1] - .2, 1.600, .8, alpha(at(cv, 5), .75)); }); }
    if (o.mark) { const v = S('velvet'), q = front(.76, 1 - T / h * .5), e = f(w * .27, 0, d / 2 + 3); if (S.lod) line(c, [q, [e[0], min(e[1] + 1, q[1] + 8)]], ink, 3.400); line(c, [q, [e[0], min(e[1] + 1, q[1] + 8)]], at(v, 3), 2); }
    return { top, front, side, f, h };
  }
  /* 立てて並べた本の背。書棚の1冊。(x,y) は左下 */
  function spine(c, S, x, y, w, h, hide, seed, lean = 0) {
    const R = rng(seed, 403), cv = S(hide), g = S('brass'); c.save(); c.translate(x, y); if (lean) { c.translate(lean > 0 ? w : 0, 0); c.rotate(lean); c.translate(lean > 0 ? -w : 0, 0); }
    const p = pathOf(k => { k.moveTo(0, 0); k.lineTo(0, -h + 1); k.quadraticCurveTo(w / 2, -h - 1.200, w, -h + 1); k.lineTo(w, 0); k.closePath(); }); if (S.lw) stroke(c, p, S.line('wood'), S.lw); c.fillStyle = lin(c, 0, 0, w, 0, at(cv, 1.900), at(cv, 3.600), at(cv, 2.800), at(cv, .9)); c.fill(p);
    if (S.lod) { const n = R() < .5 ? [.12, .3, .82] : [.1, .22, .7, .88], y1 = -h * .5; n.forEach(k => { line(c, [[.4, -h * k], [w / 2, -h * k + .5], [w - .4, -h * k]], alpha(at(g, 3.200), .9), .8, true); line(c, [[.4, -h * k + 1.100], [w - .4, -h * k + 1.100]], alpha(at(cv, .2), .5), .5); }); if (w > 6) { c.fillStyle = R() < .5 ? at(cv, .8) : at(S('paper'), 3); c.fillRect(1.200, y1 - h * .1, w - 2.400, h * .2); if (S.fine) for (let i = 0; i < 3; i++) line(c, [[2.200, y1 - h * .05 + i * h * .05], [w - 2.200 - R() * 1.500, y1 - h * .05 + i * h * .05]], alpha(at(g, 2), .9), .6); } }
    c.restore();
  }
  /* 書棚の1段。幅に合わせて本を詰める。背景の図書館用 */
  function shelf(c, S, x, y, w, h, seed) { const R = rng(seed, 404); let k = x; while (k < x + w - 4) { const b = R.in(5, 11); if (k + b > x + w) break; if (R() < .06) { k += R.in(3, 7); continue; } spine(c, S, k, y, b, h * R.in(.7, .97), R.pick(HIDES), (seed * 97 + round(k * 3)) | 0, R() < .1 ? R.in(.04, .12) : 0); k += b + .6; } }
  Object.assign(A.parts, { tome, spine, shelf, leaves, HIDES });

  // ===== 本（開いて置いてある）=====
  const bookShape = memo(seed => { const R = rng(seed, 411); return { seed, hide: HIDES[seed % HIDES.length], art: seed % 3, tilt: R.pm(.025), box: { x0: -50, x1: 50, y0: -52, y1: 12 }, anchors: { top: [0, -40], page: [0, -20] } }; });
  function bookDraw(c, G, o = {}) {
    const S = skin(o), { lod, fine } = S, cv = S(G.hide), pp = S('paper'), g = S('brass'), red = S('velvet'), ink = S.line('wood'), lw = S.lw, R = rng(G.seed, 412);
    contact(c, S, 84, -3, 0, 6.500); c.save(); c.rotate(G.tilt);
    // 開いた面：u は背から外へ、v は奥から手前へ
    const page = (s, lift = 0, m = 1) => (u, v) => { const up = sin(pow(u, .62) * PI) * 6.500 + u * 1.500; return [s * (u * (34 + v * 4) * m + .4), lerp(-31, -5.500, v) - up * (1 - v * .12) - lift]; };
    const cover = s => quad([[0, -31.500], [s * 38.500, -31], [s * 43.500, -1.500], [0, -2]]);
    [-1, 1].forEach(s => { const q = rim(cover(s)); if (lw) stroke(c, q, ink, lw); }); const under = shape([[-43.500, -1.500], [43.500, -1.500], [43, 1.400], [-43, 1.400]]); if (lw) stroke(c, under, ink, lw);
    [-1, 1].forEach(s => { const f = cover(s), p = rim(f); c.fillStyle = lin(c, 0, 0, s * 42, 0, at(cv, 1.400), at(cv, s < 0 ? 3.400 : 2.500)); c.fill(p); }); fill(c, under, lin(c, -43, 0, 43, 0, at(cv, 2), at(cv, 1.200), at(cv, .5)));
    if (lod) { line(c, [[-43, -1.300], [0, -1.500], [43, -1.300]], at(cv, 4.300), .8); [-1, 1].forEach(s => { const q = shape([[s * 43.500, -1.500], [s * 36, -1.600], [s * 42.300, -8.500]]); fill(c, q, at(g, s < 0 ? 3.700 : 2.900)); rivet(c, s * 41, -3.200, .8, g); fill(c, shape([[s * 43.300, -1.500], [s * 36, -1.500], [s * 36, 1.300], [s * 43, 1.300]]), at(g, s < 0 ? 2.300 : 1.500)); }); }
    // 紙の厚み：外の小口と手前
    [-1, 1].forEach(s => { const a = page(s), edge = (u, v) => { const p = a(1, u); return [p[0] + s * v * 2.200, p[1] + v * lerp(2.500, 3.800, u)]; }, fore = (u, v) => { const p = a(u, 1), y = lerp(-1.800, -2.600, u); return [p[0] + s * v * u * 2, lerp(p[1], y, v)]; }; [edge, fore].forEach(q => { if (lw) stroke(c, rim(q, 8), ink, lw * .8); }); leaves(c, fore, pp, s < 0 ? 3 : 2.700, S, G.seed + s); leaves(c, edge, pp, s < 0 ? 3.500 : 2, S, G.seed + s + 5); });
    [-1, 1].forEach(s => {
      const f = page(s), p = rim(f, 12); if (lw) stroke(c, p, ink, lw * .8); const x = s * 36; c.fillStyle = s < 0 ? lin(c, 0, 0, x, 0, [0, at(pp, 1.700)], [.1, at(pp, 3)], [.3, at(pp, 4.300)], [.7, at(pp, 4.900)], [1, at(pp, 4.300)]) : lin(c, 0, 0, x, 0, [0, at(pp, 1.900)], [.08, at(pp, 3.300)], [.3, at(pp, 4.700)], [.65, at(pp, 4.200)], [1, at(pp, 3.400)]); c.fill(p);
      if (!lod || S.pale) return; const tx = S.burnt ? '#0c080e' : S.stone ? at(pp, 1.500) : '#7a5a60', row = (v, u0, u1, a = .72, w = .85) => { const q = [], seg = 5; for (let i = 0; i <= seg; i++) q.push(f(lerp(u0, u1, i / seg), v)); line(c, q, alpha(tx, a), w, true); };
      const words = (v, u0, u1) => { let u = u0; while (u < u1 - .03) { const e = min(u1, u + R.in(.06, .17)); row(v, u, e); u = e + .032; } };
      if (s < 0) { // 左：飾り文字と本文
        const d = quad([f(.78, .12), f(.62, .12), f(.62, .4), f(.78, .4)]); fill(c, rim(d), at(red, 2.600)); stroke(c, rim(d), at(g, 3), .7); line(c, [d(.3, .85), d(.45, .5), d(.72, .15)], at(g, 4.500), .9, true); line(c, [d(.4, .6), d(.72, .5)], at(g, 4.500), .8, true); line(c, [d(.48, .45), d(.3, .22)], at(g, 4.500), .8, true);
        [.17, .27, .37].forEach(v => words(v, .13, .56)); [.5, .6, .7, .8].forEach((v, i) => words(v, .13 + (i === 3 ? .3 : 0), .86)); if (fine) line(c, [f(.12, .9), f(.5, .9), f(.88, .9)], alpha(at(g, 2), .7), .6, true);
      } else { // 右：番号で変わる図版
        const m = f(.5, .36); c.save(); c.translate(...m); c.transform(1, .06, 0, .62, 0, 0); c.strokeStyle = c.fillStyle = S.burnt || S.stone ? tx : ['#3b6d7d', '#7a4a72', '#5b7440'][G.art]; c.lineWidth = 1.100; c.lineCap = c.lineJoin = 'round';
        c.beginPath(); if (G.art === 0) { c.arc(0, 0, 9.500, 0, TAU); c.moveTo(6.500, 0); c.arc(0, 0, 6.500, 0, TAU); for (let i = 0; i < 6; i++) { const a = i * TAU / 6 - PI / 2, b = a + TAU / 3; c.moveTo(cos(a) * 6.500, sin(a) * 6.500); c.lineTo(cos(b) * 6.500, sin(b) * 6.500); } c.stroke(); } // 魔法の円
        else if (G.art === 1) { c.moveTo(0, 10); c.bezierCurveTo(-1, 3, 1, 0, 0, -4); c.moveTo(0, 5); c.quadraticCurveTo(-7, 4, -8, -2); c.quadraticCurveTo(-2, -1, 0, 5); c.moveTo(0, 2); c.quadraticCurveTo(7, 1, 8, -5); c.quadraticCurveTo(2, -4, 0, 2); c.stroke(); for (let i = 0; i < 5; i++) { const a = i * TAU / 5; el(c, cos(a) * 3.300, -8 + sin(a) * 3.300, 2, 2, S.burnt || S.stone ? tx : '#d3617f'); } } // 草花
        else { c.moveTo(-9, 8); c.lineTo(-9, -4); c.lineTo(-6, -8); c.lineTo(-3, -4); c.lineTo(-3, 1); c.lineTo(3, 1); c.lineTo(3, -7); c.lineTo(6, -12); c.lineTo(9, -7); c.lineTo(9, 8); c.closePath(); c.moveTo(-1.800, 8); c.lineTo(-1.800, 5); c.arc(0, 5, 1.800, PI, 0); c.lineTo(1.800, 8); c.stroke(); } // 塔
        c.restore(); words(.68, .14, .86); words(.78, .14, .86); words(.88, .14, .6);
      }
      if (fine) { const q = f(.98, .97); el(c, q[0], q[1], 3, 1.300, alpha(at(pp, 2), .5)); }
    });
    // とじ目の影、めくれかけの1枚、しおり
    { const f = page(1, 0), q = [f(0, 0), f(0, 1)]; line(c, q, alpha(at(pp, 0), .85), 1.200); if (lod) { const a = page(1, 2.400), t = pathOf(p => { p.moveTo(...f(.02, 1)); const e = []; for (let i = 0; i <= 8; i++) e.push(a(.04 + .9 * i / 8, 1)); A.along(p, e); p.lineTo(...f(.98, 1)); for (let i = 8; i >= 0; i--) p.lineTo(...f(i / 8, 1)); p.closePath(); }); fill(c, t, alpha(at(pp, 5), .9)); line(c, Array.from({ length: 7 }, (_, i) => a(.04 + .9 * i / 6, 1)), alpha(ink, .55), .7, true); } }
    { const f = page(-1), a = f(.05, .05), b = f(.17, 1), q = [[a[0] + .5, a[1]], [a[0] - 3, (a[1] + b[1]) / 2 - 1], [b[0], b[1]], [b[0] - 1.500, 1], [b[0] - 3.500, 5.500]]; if (lod) line(c, q, alpha(ink, .8), 3.600, true); line(c, q, at(red, 2.800), 2.300, true); if (lod) { line(c, q.slice(0, 3).map(p => [p[0] - .5, p[1]]), at(red, 4.300), .7, true); } fill(c, shape([[b[0] - 5, 4.500], [b[0] - 2, 5.500], [b[0] - 2.500, 8.500], [b[0] - 4.200, 7], [b[0] - 6, 7.800]]), at(red, 2.300)); }
    if (S.hurt) crack(c, rng(G.seed, 413), 16, -33, 22, -7, 2, pp, '#5b3a3a'); if (S.ice) { const a = page(-1), b = page(1); frost(c, rng(G.seed, 414), [[...a(1, 0), ...a(.4, 0)], [...b(.4, 0), ...b(1, 0)]], [[-42, 1, 42, 1]], .7); } if (S.wet && lod) sheen(c, [[-26, -32, 9, 1, .3], [12, -36, 10, 1, .2], [22, -12, 7, .9, .1]]);
    c.restore();
  }
  A.kinds.book = { id: 'book', name: '本', crafted: true, size: [78, 44], shape: bookShape, draw: bookDraw, box: G => G.box, seeds: [1, 2, 3, 4, 5, 6] };

  // ===== 本の山 =====
  const stackShape = memo(seed => {
    const R = rng(seed, 421), order = R.mix ? HIDES.slice() : HIDES.slice(), list = []; for (let i = order.length - 1; i > 0; i--) { const j = floor(R() * (i + 1)); [order[i], order[j]] = [order[j], order[i]]; }
    const th = [15.500, 12.500, 14.500, 11, 12.500]; let y = 0, x = 0; th.forEach((h, i) => { h += R.pm(1); x = clamp(x + R.pm(4.500), -5, 5); list.push({ x, y: -y, h, w: [68, 62, 66, 56, 52][i] + R.pm(2), d: [44, 42, 40, 38, 36][i], yaw: (i % 2 ? 1 : -1) * R.in(.08, .3) + R.pm(.05), hide: order[i], face: i === 1 || i === 3 ? 'page' : 'spine', bend: i ? 0 : 1.500, metal: i === 0 || i === 2, clasp: i === 3, mark: i === 1, seed: seed * 13 + i }); y += h - (i ? 0 : 1); });
    return { seed, list, box: { x0: -50, x1: 50, y0: -88, y1: 14 }, anchors: { top: [0, -72], grip: [0, -36] } };
  });
  function stackDraw(c, G, o = {}) {
    const S = skin(o); contact(c, S, 78, -5, 0, 9); let last;
    G.list.forEach((b, i) => { if (i && S.lod) { const p = G.list[i - 1]; c.save(); clip(c, rim(last.top, 6), () => { c.translate(2, 1.500); const q = camera(b.yaw, b.x, b.y - b.d / 2 * cos(b.yaw) * TILT); fill(c, shape([q(-b.w / 2, 0, -b.d / 2), q(b.w / 2 + 2, 0, -b.d / 2), q(b.w / 2 + 2, 0, b.d / 2 + 5), q(-b.w / 2, 0, b.d / 2 + 5)]), alpha('#170f20', .55)); }); c.restore(); void p; } last = tome(c, S, b); });
    // いちばん上に、読みかけの紙片と羽根ペン
    if (!S.burnt) { const f = last.top, pp = S('paper'), q = quad([f(.2, .22), f(.6, .12), f(.68, .7), f(.27, .82)]); if (S.lod) stroke(c, rim(q), alpha(S.line('paper'), .9), 1); fill(c, rim(q), at(pp, 4.600)); if (S.fine && !S.pale) [.3, .5, .7].forEach((v, i) => line(c, [q(.15, v), q(i === 2 ? .5 : .85, v)], alpha('#7a5a60', .7), .6)); }
    if (S.hurt) { const b = G.list[2]; crack(c, rng(G.seed, 422), b.x + 6, b.y - b.h, b.x + 12, b.y + 14, 2.700, S('oak')); }
    if (S.ice) { const f = last.top, a = f(0, 0), b = f(1, 0); frost(c, rng(G.seed, 423), [[a[0], a[1], b[0], b[1]]], G.list.filter((_, i) => i % 2 === 0).map(b => [b.x - b.w * .45, b.y - b.h + 5, b.x + b.w * .45, b.y - b.h + 5]), .85); }
    if (S.wet && S.lod) sheen(c, [[-22, -68, 14, 1, .1], [-28, -40, 8], [18, -24, 9], [-14, -10, 7]]);
  }
  A.kinds.bookpile = { id: 'bookpile', name: '本の山', crafted: true, size: [74, 74], shape: stackShape, draw: stackDraw, box: G => G.box, seeds: [1, 2, 3, 4] };

  // ===== 鉢 ===== 大温室でも使う部品。(0,0) は底の中央。{style, r 口の半径, h 高さ}
  const POTS = {
    round: { mat: 'clay', prof: (r, h) => [[-h * .76, r * .93], [-h * .5, r * .92], [-h * .22, r * .78], [-h * .05, r * .62], [0, r * .6]], lip: .24, how: 'matte' },
    tall: { mat: 'clay', prof: (r, h) => [[-h * .82, r * .86], [-h * .4, r * .72], [0, r * .58]], lip: .18, how: 'matte' },
    urn: { mat: 'teal', prof: (r, h) => [[-h * .88, r * .8], [-h * .72, r * .98], [-h * .5, r * 1.060], [-h * .25, r * .84], [-h * .1, r * .55], [-h * .06, r * .62], [0, r * .68]], lip: .12, how: 'gloss' },
    bowl: { mat: 'clay', prof: (r, h) => [[-h * .75, r * .95], [-h * .4, r * .86], [-h * .12, r * .56], [0, r * .52]], lip: .24, how: 'matte' }
  };
  function pot(c, S, o = {}) {
    const { style = 'round', r = 17.500, h = 32, seed = 1, wet = 0, soil = true } = o, T = POTS[style], cl = S(T.mat), so = S('soil'), ink = S.line('clay'), lw = S.lw, R = rng(seed, 431), prof = T.prof(r, h), body = lathe(prof), rad = max(...prof.map(p => p[1])), lh = h * T.lip, y = -h;
    if (o.dish) { const d = lathe([[-4.500, r * .98], [-1, r * .8], [0, r * .76]]); if (lw) stroke(c, d, ink, lw); c.fillStyle = barrelLight(c, -r, r, cl, T.how, -.3); c.fill(d); el(c, 0, -4.500, r * .94, r * .94 * TILT, at(cl, .6)); if (S.lod) { c.strokeStyle = at(cl, 4); c.lineWidth = .7; c.beginPath(); c.ellipse(0, -4.500, r * .96, r * .96 * TILT, 0, .1, PI * .97); c.stroke(); } c.translate(0, -2.500); }
    if (lw) stroke(c, body, ink, lw); c.fillStyle = barrelLight(c, -rad, rad, cl, T.how); c.fill(body);
    clip(c, body, () => {
      c.fillStyle = lin(c, 0, y + lh, 0, y + lh + h * .2, alpha(at(cl, 0), .75), alpha(at(cl, 0), 0)); c.fillRect(-rad, y, rad * 2, h * .5); c.fillStyle = lin(c, 0, -h * .25, 0, r * TILT, alpha(at(cl, 0), 0), alpha(at(cl, 0), .4)); c.fillRect(-rad, -h * .25, rad * 2, h * .5);
      if (wet) { c.fillStyle = lin(c, 0, y, 0, -h * .1, alpha(at(cl, 0), .34), alpha(at(cl, 0), .06)); c.fillRect(-rad, y, rad * 2, h); }
      if (!S.lod) return; // ろくろ目、使いこんだ白い粉、欠け
      for (let i = 0; i < 4; i++) { const k = -h * (.12 + i * .15) + R.pm(1), w = rad * .96; c.strokeStyle = alpha(at(cl, i % 2 ? 1 : 4.300), .28); c.lineWidth = .7; c.beginPath(); c.ellipse(0, k, w, w * TILT, 0, .1, PI * .95); c.stroke(); }
      if (T.how === 'matte' && !S.stone && !S.pale && !S.burnt) { c.fillStyle = alpha('#fff0dc', .3); c.beginPath(); for (let i = 0; i < 5; i++) { const a = R.in(-1.100, .3), x = sin(a) * rad * .85, k = -h * R.in(.04, .4); sliver(c, x, k, x + R.in(3, 7), k + R.pm(.8), R.in(.8, 1.800)); } c.fill(); }
      if (o.band !== false) { const k = -h * .42, w = rad * .9; c.strokeStyle = alpha(S.stone || S.pale || S.burnt ? at(cl, 4) : T.how === 'gloss' ? at(S('brass'), 3.600) : '#fbe3c0', .85); c.lineWidth = 1; for (const e of [-3.600, 3.600]) { c.beginPath(); c.ellipse(0, k + e, w, w * TILT, 0, .04, PI * .96); c.stroke(); } c.beginPath(); for (let i = 0; i <= 14; i++) { const a = -PI / 2 + PI * i / 14, x = sin(a) * w, q = k + cos(a) * w * TILT + (i % 2 ? 2 : -2); i ? c.lineTo(x, q) : c.moveTo(x, q); } c.stroke(); }
    });
    // 口：外の帯、天端、内側の影、土
    const lip = lathe([[y, r], [y + lh, r * .97]]), top = pathOf(p => p.ellipse(0, y, r, r * TILT, 0, 0, TAU)); if (lw) { stroke(c, lip, ink, lw); stroke(c, top, ink, lw); } c.fillStyle = barrelLight(c, -r, r, cl, T.how, .25); c.fill(lip); if (S.lod) { c.strokeStyle = alpha(at(cl, .3), .7); c.lineWidth = .8; c.beginPath(); c.ellipse(0, y + lh, r * .96, r * .96 * TILT, 0, .02, PI * .98); c.stroke(); }
    fill(c, top, lin(c, -r, 0, r, 0, at(cl, 4.900), at(cl, 4.200), at(cl, 3))); el(c, 0, y + .3, r * .84, r * .84 * TILT, at(cl, .7)); if (S.lod) { c.strokeStyle = alpha(at(cl, 5), .9); c.lineWidth = .7; c.beginPath(); c.ellipse(0, y, r - .5, (r - .5) * TILT, 0, PI * .1, PI * .97); c.stroke(); }
    if (soil) { const g = pathOf(p => p.ellipse(0, y + .3, r * .84, r * .84 * TILT, 0, 0, TAU)), v = wet ? 1 : 2.300; clip(c, g, () => { el(c, 0, y + 1.800, r * .82, r * .8 * TILT, at(so, v)); if (!S.lod) return; for (let i = 0; i < 16; i++) { const a = R() * TAU, k = sqrt(R()) * r * .74, x = cos(a) * k, q = y + 1.600 + sin(a) * k * TILT; el(c, x, q, R.in(.8, 1.800), R.in(.5, 1), at(so, v + (i % 3 ? -1 : 1.300))); } if (!wet && !S.burnt) line(c, [[-6, y + 1], [-1, y + 2.500], [3, y + 1.300], [8, y + 2.800]], alpha(at(so, 0), .7), .6); }); }
    if (S.fine && o.chip !== false && seed % 2) { const a = -.6, x = sin(a) * r, q = y + cos(a) * r * TILT; fill(c, shape([[x - 1.800, q - .3], [x + 1.500, q + .3], [x + .5, q + 2.200], [x - 1, q + 1.400]]), at(cl, 4.300)); fill(c, shape([[x - 1.200, q + .1], [x + 1.200, q + .5], [x + .2, q + 1.600]]), at(cl, 1.300)); }
    return { top: y, rad: r };
  }
  /* 葉っぱを1枚。根もとから a の向きへ、droop だけ先が垂れる */
  function blade(c, S, x, y, a, l, droop, w, cols, v) {
    const ex = x + cos(a) * l, ey = y + sin(a) * l + droop, mx = x + cos(a) * l * .55, my = y + sin(a) * l * .55 - droop * .2 - l * .06, dx = ex - x, dy = ey - y, k = hypot(dx, dy), nx = -dy / k * w, ny = dx / k * w, p = pathOf(q => { q.moveTo(x, y); q.bezierCurveTo(mx + nx * .9 - dx * .25, my + ny * .9 - dy * .25, mx + nx + dx * .15, my + ny + dy * .15, ex, ey); q.bezierCurveTo(mx - nx + dx * .15, my - ny + dy * .15, mx - nx * .9 - dx * .25, my - ny * .9 - dy * .25, x, y); q.closePath(); });
    if (S.lw) stroke(c, p, S.line('leaf'), S.lw * .9); const up = ny < 0 ? 1 : -1; c.fillStyle = lin(c, mx + nx * up, my + ny * up, mx - nx * up, my - ny * up, at(cols, v + 1.100), at(cols, v), at(cols, v - 1)); c.fill(p); if (!S.lod) return;
    line(c, [[x, y], [mx, my], [lerp(mx, ex, .8), lerp(my, ey, .8)]], alpha(at(cols, v + 1.900), .85), .9, true); if (S.fine) for (let i = 1; i < 4; i++) { const u = i / 4.500, px = lerp(x, ex, u), py = lerp(lerp(y, my, u), lerp(my, ey, u), u); [-1, 1].forEach(s => line(c, [[px, py], [px + dx * .13 + nx * .5 * s, py + dy * .13 + ny * .5 * s]], alpha(at(cols, v - 1.200), .5), .5)); }
  }
  /* 花。花びら2重とおしべ。open 0〜1、(tx,ty) は顔の向き */
  function bloom(c, S, x, y, r, seed, open = 1) {
    const R = rng(seed, 432), pt = S('petal'), g = S('brass'), ink = S.stone || S.pale || S.burnt || S.ice ? S.line('leaf') : '#5c1c42'; c.save(); c.translate(x, y); c.rotate(R.pm(.25)); c.scale(1, .9);
    const petal = (a, l, w, v) => { c.save(); c.rotate(a); const p = pathOf(q => { q.moveTo(0, 1); q.bezierCurveTo(-w * 1.100, -l * .25, -w * 1.150, -l * .95, -w * .25, -l); q.quadraticCurveTo(0, -l * .9, w * .25, -l); q.bezierCurveTo(w * 1.150, -l * .95, w * 1.100, -l * .25, 0, 1); q.closePath(); }); if (S.lw) stroke(c, p, ink, S.lw * .85); const L = -cos(a) * .2 - sin(a + .7) * .55; c.fillStyle = lin(c, 0, 0, 0, -l, [0, at(pt, v - 1.200 + L)], [.45, at(pt, v + L)], [1, at(pt, v + 1.200 + L)]); c.fill(p); if (S.lod) { line(c, [[0, -l * .2], [0, -l * .72]], alpha(at(pt, v - 1.100), .5), .6); line(c, [[-w * .3, -l * .25], [-w * .42, -l * .68]], alpha(at(pt, v - 1), .4), .5); line(c, [[w * .3, -l * .25], [w * .42, -l * .68]], alpha(at(pt, v - 1), .4), .5); } c.restore(); };
    const n = 6; for (let i = 0; i < n; i++) petal((i + .5) / n * TAU + R.pm(.06), r * open, r * .5, 2.500); for (let i = 0; i < n; i++) petal(i / n * TAU + R.pm(.06), r * .74 * open, r * .4, 3.300);
    el(c, 0, 0, r * .27, r * .27, at(g, 2.300), S.lod ? alpha(at(pt, .3), .7) : 0, .7); if (S.lod) for (let i = 0; i < 9; i++) { const a = i * 2.400, k = sqrt(i / 9) * r * .22; el(c, cos(a) * k, sin(a) * k - .3, .8, .8, at(g, i % 3 ? 4 : 5)); } c.restore();
  }
  function bud(c, S, x, y, r, a = 0) { const pt = S('petal'), lf = S('leaf'), p = pathOf(q => { q.moveTo(0, 2); q.bezierCurveTo(-r, 1, -r * .95, -r * 1.200, 0, -r * 1.900); q.bezierCurveTo(r * .95, -r * 1.200, r, 1, 0, 2); q.closePath(); }); c.save(); c.translate(x, y); c.rotate(a); if (S.lw) stroke(c, p, S.line('leaf'), S.lw * .9); c.fillStyle = lin(c, -r, 0, r, 0, at(pt, 4), at(pt, 2.700), at(pt, 1.500)); c.fill(p); if (S.lod) line(c, [[-r * .1, -r * 1.700], [r * .3, -r * .8], [0, 0]], at(pt, 1), .7, true); [-1, 0, 1].forEach(s => { const q = pathOf(k => A.leaf(k, s * r * .45, 1.500, -PI / 2 + s * .3, r * 1.350, .5)); fill(c, q, at(lf, s < 0 ? 3.300 : s ? 1.800 : 2.600)); }); c.restore(); }
  Object.assign(A.parts, { pot, POTS, blade, bloom, bud });

  // ===== 鉢植え =====
  const plantShape = memo(seed => { const R = rng(seed, 441), s = seed % 2 ? 1 : -1; return { seed, s, style: ['round', 'bowl', 'tall', 'urn'][(seed - 1 + 400) % 4], bow: R.in(3, 6) * s, leaf: [0, 1, 2, 3, 4].map(i => ({ t: .16 + i * .15 + R.pm(.03), d: (i % 2 ? 1 : -1) * s, l: R.in(19, 23) - i * 2, a: R.in(.25, .5) + i * .08 })), box: { x0: -46, x1: 46, y0: -112, y1: 10 }, anchors: { top: [0, -92], pot: [0, -17], flower: [0, -78] } }; });
  function plantDraw(c, G, o = {}) {
    const S = skin(o), { lod } = S, dry = !S.wet && !S.bloom, thirsty = dry && !S.ice && !S.stone && !S.pale && !S.burnt, H = G.style === 'bowl' ? 25 : G.style === 'tall' ? 37 : 32; contact(c, S, 42, -1, 0, 5);
    // 葉の色：かわいているときは少し黄ばむ
    let lf = S('leaf'); if (thirsty) lf = lf.map((h, i) => mix(h, ['#4a4330', '#6d6636', '#948845', '#bba95a', '#dccb80', '#f0e4a8', '#fff2c4'][i] || '#f0e4a8', .5)); const burnt = S.burnt, droop = burnt ? 9 : S.wet || S.bloom ? 1 : thirsty ? 11 : 4;
    const y0 = -H + 1 - (G.style === 'round' ? 2.500 : 0), y1 = burnt ? y0 - 42 : -75;
    // 枯れた茎は、上まで伸びてから力なく折れ曲がる
    const stem = t => burnt ? [G.s * t * t * 21 - G.s * 3 * sin(t * PI), y0 - 42 * sin(t * PI * .74)] : [G.bow * sin(t * PI * .9), lerp(y0, y1, t)];
    c.save(); pot(c, S, { style: G.style, r: G.style === 'bowl' ? 20 : 17, h: H, seed: G.seed, wet: S.wet || S.bloom, dish: G.style === 'round' }); c.restore();
    const q = Array.from({ length: 7 }, (_, i) => stem(i / 6)); if (S.lw) line(c, q, S.line('leaf'), 3.300 + S.lw, true); line(c, q, at(lf, 2.300), 3.300, true); if (lod) line(c, q.map(p => [p[0] - .7, p[1]]), at(lf, 4), 1.100, true);
    if (burnt) { // 縮れて垂れた葉と、うなだれたつぼみ。土と皿のわきに落ち葉
      const dry = lf.map((h, i) => mix(h, ['#2a1720', '#4a2a28', '#6b4034', '#8d5c44', '#b08260', '#d3ac86', '#e8cda8'][i] || '#d3ac86', .55));
      G.leaf.slice(0, 4).forEach((k, i) => { const [x, y] = stem(k.t * .9 + .05); blade(c, S, x, y, k.d > 0 ? .5 : PI - .5, k.l * .5, 13 - i * 1.5, k.l * .15, dry, 2.3 + (k.d < 0 ? .5 : 0)); });
      const [x, y] = stem(1); bud(c, S, x, y, 4.6, G.s * 2.75);
      [[-7, -H - .5, .3, 8], [6, -H + .8, 2.7, 7], [G.s * 24, 1.5, G.s > 0 ? -.2 : 3.3, 10]].forEach(([u, v, r, l], i) => { const q = pathOf(k => A.leaf(k, u, v, r, l, .42)); if (S.lw && i > 1) stroke(c, q, S.line('leaf'), S.lw * .7); fill(c, q, at(dry, 2.4 + i * .5)); if (lod) line(c, [[u, v], [u + cos(r) * l * .8, v + sin(r) * l * .8]], at(dry, 1), .5); });
      return done(); }
    G.leaf.forEach((k, i) => { const [x, y] = stem(k.t), a = k.d > 0 ? -k.a : PI + k.a; blade(c, S, x, y, a, k.l, droop * (1 - i * .12) + (i < 1 ? 2 : 0), k.l * .3, lf, 2.500 + (k.d < 0 ? .5 : -.15) + i * .1); });
    const [x, y] = stem(1);
    if (S.bloom) { const side = (d, t, l, r) => { const [a, b] = stem(t), e = [a + d * l, b - l * .8]; line(c, [[a, b], [a + d * l * .7, b - l * .25], e], S.line('leaf'), 2 + S.lw, true); line(c, [[a, b], [a + d * l * .7, b - l * .25], e], at(lf, 2.600), 2, true); bloom(c, S, e[0], e[1], r, G.seed * 3 + t * 10 | 0); }; side(-1, .5, 17, 10.500); side(1, .62, 18, 9.500); bloom(c, S, x, y - 3, 16.500, G.seed); bud(c, S, x - G.s * 13, y - 17, 3.500, -G.s * .5); }
    else if (S.wet) { bloom(c, S, x, y - 3, 15, G.seed); }
    else { bud(c, S, x + (thirsty ? G.s : 0), y + (thirsty ? 1 : 0), 6, (thirsty ? 1.150 : .1) * G.s); }
    done();
    function done() {
      if (S.hurt) { crack(c, rng(G.seed, 442), -5, -H + 5, 3, -3, 2.800, S('clay')); }
      if (S.ice) { frost(c, rng(G.seed, 443), [[-16, -H - 1, 16, -H - 1]], [[-17, -H + 8, 17, -H + 8]], .8); G.leaf.forEach(k => { const [a, b] = stem(k.t); frost(c, rng(G.seed, 444), [[a, b - 2, a + k.d * k.l * .8, b - 5]].map(q => q[0] < q[2] ? q : [q[2], q[3], q[0], q[1]]), [], .55); }); }
      if (S.wet && lod) { G.leaf.forEach((k, i) => { const [a, b] = stem(k.t), px = a + k.d * k.l * .7, py = b - 3 - i * .8; el(c, px, py + .4, 1.700, 1.900, '#3b86b0'); el(c, px, py, 1.400, 1.600, '#bdeef6'); el(c, px - .4, py - .5, .5, .5, '#ffffff'); }); sheen(c, [[-11, -H + 11, 8], [8, -H + 13, 5]]); }
    }
  }
  A.kinds.pot = { id: 'pot', name: '鉢植え', crafted: true, size: [50, 90], shape: plantShape, draw: plantDraw, box: G => G.box, seeds: [1, 2, 3, 4], states: { normal: 'かわいた鉢', wet: 'ぬれて咲く', bloom: '満開' } };

  // ===== 茶わん ===== モルテン先生の茶わん。受け皿つき
  const cupShape = memo(seed => ({ seed, art: (seed - 1 + 300) % 3, dye: floor((seed - 1 + 300) / 3) % 3, turn: ((seed - 1) * .37) % .45, box: { x0: -36, x1: 40, y0: -40, y1: 8 }, anchors: { top: [0, -30], tea: [0, -25] } }));
  const CUP = { y: -26, r: 17.500 }, DYES = [[['#c2475f', '#3e7a56'], ['#35619c', '#6f9fd0'], ['#c98a34', '#8b4a6e']], [['#7a5aa0', '#4a7f62'], ['#2f7d6a', '#8cc3a6'], ['#3a5f96', '#b5473f']], [['#cf7a35', '#5d7f3c'], ['#a8455e', '#dc93a4'], ['#3f7f5a', '#c08a2e']]]; // 絵柄3種×染めの色3組
  function cupDraw(c, G, o = {}) {
    const S = skin(o), { lod, fine } = S, ch = S('china'), g = S('brass'), tea = S('tea'), ink = S.line('china'), lw = S.lw * .94, plain = S.stone || S.pale || S.burnt, paint = (h, v) => plain ? at(ch, v) : S.ice ? mix(h, '#a8d8ee', .45) : h, A1 = DYES[G.dye][G.art], { y, r } = CUP;
    contact(c, S, 52, -1, 0, 4.500);
    // 受け皿：浅いくぼみと、金の縁
    { const rx = 26.500, ry = 6.800, sy = -4.200, under = pathOf(p => { p.moveTo(-rx, sy); p.quadraticCurveTo(-15, 2.200, -11, 2); p.quadraticCurveTo(0, 3.600, 11, 2); p.quadraticCurveTo(15, 2.200, rx, sy); p.closePath(); }), rimP = pathOf(p => p.ellipse(0, sy, rx, ry, 0, 0, TAU)); if (lw) { stroke(c, under, ink, lw); stroke(c, rimP, ink, lw); } fill(c, under, lin(c, -20, 0, 22, 0, at(ch, 3), at(ch, 2), at(ch, .8))); fill(c, rimP, lin(c, -rx, sy - 4, rx, sy + 5, at(ch, 4.600), at(ch, 3.900), at(ch, 2.700))); if (lod) { el(c, 0, sy, rx - 1.100, ry - .5, null, at(g, 3), 1.100); el(c, 0, sy + .5, 17.500, 4.200, lin(c, -17, 0, 17, 0, at(ch, 2.200), at(ch, 3.500), at(ch, 4.500))); c.fillStyle = paint(A1[0], 2); for (let i = 0; i < 14; i++) { const a = i / 14 * TAU + .1 + G.turn, x = cos(a) * 22, k = sy + sin(a) * 5.500; el(c, x, k, i % 2 ? .8 : 1.350, i % 2 ? .5 : .85, paint(A1[i % 2], i % 2 ? 1.600 : 2)); } } }
    el(c, 1.500, -3.200, 13, 3.200, alpha(at(ch, 0), .55));
    // 取っ手：外と内の線で太さを作る
    { const q = [[14, -21.500], [21, -24.500], [27.500, -20], [25, -12.500], [18.500, -9], [12, -9.200]], w = 3.500; if (lw) line(c, q, ink, w + lw, true); line(c, q, at(ch, 2.300), w, true); if (lod) { line(c, q.map(p => [p[0] - .5, p[1] - .8]), at(ch, 4.500), 1.300, true); line(c, [[17.500, -25], [21, -26.300], [24, -25.700]], at(g, 3.300), 1.200, true); } }
    // わん：口の広い丸い胴と高台
    const prof = [[y, r], [y + 4, r * .985], [y + 10, r * .87], [y + 15.500, r * .66], [y + 19, r * .47], [y + 20, r * .42], [y + 22, r * .46]], body = lathe(prof, 0, .22); if (lw) stroke(c, body, ink, lw); c.fillStyle = barrelLight(c, -r, r, ch, 'gloss', .3); c.fill(body);
    clip(c, body, () => {
      c.fillStyle = lin(c, 0, -14, 0, -2, alpha(at(ch, 0), 0), alpha(at(ch, 0), .42)); c.fillRect(-20, -14, 40, 14); if (!lod) return;
      const ring = (yy, rr, w, col) => { c.strokeStyle = col; c.lineWidth = w; c.beginPath(); c.ellipse(0, yy, rr, rr * .24, 0, 0, PI); c.stroke(); }, on = (a, yy) => { const rr = yy < -20 ? r * .97 : r * .9; return [sin(a) * rr, yy + cos(a) * rr * .24]; };
      ring(y + 2.300, r * .985, .9, at(g, 3.200)); 
      if (G.art === 0) { // 花の輪と、向かい合う二羽の小鳥
        for (let i = -3; i <= 3; i++) { const a = i * .36, [x, k] = on(a, -19.500 + abs(i) * .15); if (abs(i) === 1 || i === 0) continue; el(c, x, k, 1.900 * cos(a) + .3, 1.900, paint(A1[0], 1.700)); el(c, x - .3, k - .4, .7, .7, paint('#ffd9a0', 3)); [-1, 1].forEach(s => el(c, x + s * 2.700 * cos(a), k + 1, 1.300, .7, paint(A1[1], 1.400), 0, 0, s * .5)); }
        [-1, 1].forEach(s => { const [x, k] = on(s * .3, -18.800); c.save(); c.translate(x, k); c.scale(-s, 1); c.fillStyle = paint(s < 0 ? '#3f6fa8' : '#c2475f', 1.500); c.beginPath(); c.moveTo(-4.600, -2.600); c.quadraticCurveTo(-1.500, -.8, 0, -2.400); c.quadraticCurveTo(1.500, -4, 3, -2.800); c.lineTo(4.300, -2.200); c.lineTo(3, -1.700); c.quadraticCurveTo(2.500, 1.800, -.8, 1.600); c.quadraticCurveTo(-3, 1, -4.600, -2.600); c.fill(); if (fine) el(c, 2, -2.500, .4, .4, '#fff8ee'); c.restore(); }); const [hx, hy] = on(0, -21.700); c.fillStyle = paint(A1[0], 1.600); c.beginPath(); c.moveTo(hx, hy + 2.200); c.bezierCurveTo(hx - 3.200, hy - .2, hx - 1.500, hy - 2, hx, hy - .5); c.bezierCurveTo(hx + 1.500, hy - 2, hx + 3.200, hy - .2, hx, hy + 2.200); c.fill();
      } else if (G.art === 1) { for (let i = -4; i <= 4; i++) { const a = i * .33, [x, k] = on(a, -21); c.strokeStyle = paint(A1[0], 1.500); c.lineWidth = 1; c.beginPath(); c.ellipse(x, k, 2.700 * cos(a) + .4, 3.600, 0, 0, PI); c.stroke(); el(c, x, k + 1.200, .8, .9, paint(A1[1], 1.800)); } ring(-10.500, r * .72, 1, paint(A1[0], 1.500)); }
      else { for (let i = -2; i <= 2; i++) { const a = i * .55, [x, k] = on(a, -17); c.fillStyle = paint(A1[i % 2 ? 1 : 0], 1.700); c.beginPath(); for (let j = 0; j < 8; j++) { const t = j * PI / 4 - PI / 2, q = j % 2 ? 1 : i % 2 ? 2.300 : 3.300; c.lineTo(x + cos(t) * q * cos(a), k + sin(t) * q); } c.closePath(); c.fill(); } }
      // つやの映りこみ
      c.fillStyle = plain ? alpha(at(ch, 5), .5) : '#ffffffd8'; c.beginPath(); c.moveTo(-12.800, -19.500); c.quadraticCurveTo(-12.500, -12.500, -8.500, -8.500); c.quadraticCurveTo(-10.300, -13, -10.200, -19); c.closePath(); c.fill();
    });
    if (lod) { c.strokeStyle = alpha(at(ch, .6), .6); c.lineWidth = .7; c.beginPath(); c.ellipse(0, y + 19.700, r * .43, r * .43 * .22, 0, .1, PI * .9); c.stroke(); }
    // 飲み口の厚み → 内側 → 紅茶
    const mouth = pathOf(p => p.ellipse(0, y, r, r * .25, 0, 0, TAU)); if (lw) stroke(c, mouth, ink, lw); fill(c, mouth, at(ch, 4.800)); if (lod) el(c, 0, y, r - .4, r * .25 - .3, null, at(g, 3.500), .9); const inn = pathOf(p => p.ellipse(0, y + .2, r - 1.700, r * .25 - 1, 0, 0, TAU)); fill(c, inn, lin(c, -r, 0, r, 0, at(ch, 1.500), at(ch, 2.700), at(ch, 3.800)));
    clip(c, inn, () => { const ty = y + 1.300; if (S.burnt) { el(c, 0, ty + .8, r - 3, 2.700, '#160f16'); return; } if (S.ice) { el(c, 0, ty, r - 2.300, 3.200, lin(c, -12, 0, 12, 0, '#e8d2b0', '#d2a47a', '#b98a72')); c.fillStyle = '#ffffffc8'; c.beginPath(); sliver(c, -9, ty - .4, 1, ty - 1.500, .8); sliver(c, 1, ty + 1.200, 9, ty + .6, .7); c.fill(); return; } if (S.stone || S.pale) { el(c, 0, ty, r - 2.300, 3.200, at(ch, 1.500)); return; } el(c, 0, ty, r - 2.300, 3.300, lin(c, -14, 0, 13, 0, at(tea, .9), at(tea, 1.800), at(tea, 3))); if (lod) { c.strokeStyle = at(tea, 3.700); c.lineWidth = .6; c.beginPath(); c.ellipse(0, ty, r - 2.800, 2.900, 0, .15, PI * .85); c.stroke(); c.fillStyle = '#fff3dcd0'; c.beginPath(); sliver(c, -9.500, ty + .4, -2, ty - .9, .9); c.fill(); [[4, .6, 1.200], [7, -.1, .8], [2, 1.500, .7]].forEach(([a, b, q]) => { el(c, a, ty + b + .2, q, q * .55, at(tea, .6)); el(c, a, ty + b, q * .9, q * .45, '#ecc78a'); }); } });
    if (S.hurt) { crack(c, rng(G.seed, 451), 6, y + 3.500, 2, -7, 1.900, ch, '#4a3a58'); fill(c, shape([[-6, y + 3.600], [-2, y + 4.200], [-3.600, y + 7]]), at(ch, .8)); }
    if (S.ice) frost(c, rng(G.seed, 452), [[-r, y + .5, -5, y + 4]], [[-15, y + 6, 13, y + 7]], .62); if (S.wet && lod) sheen(c, [[-2, -18, 7], [8, -20, 5]]);
  }
  // 湯気。細い2本
  function cupLive(c, G, o = {}) { const S = skin(o); if (S.ice || S.stone || S.pale || S.burnt || S.wet || S.lod < 1) return; const t = o.t || 0; c.save(); c.lineCap = 'round'; for (let i = 0; i < 2; i++) { const k = (t * .28 + i * .5) % 1, x = (i ? 4 : -4) + sin(t * .7 + i * 2) * 1.200, y = CUP.y - 3 - k * 11, a = sin(k * PI) * .5; c.strokeStyle = `rgba(255,255,255,${a.toFixed(3)})`; c.lineWidth = 2.200 - k; c.beginPath(); c.moveTo(x, y + 6); c.bezierCurveTo(x + 3, y + 3, x - 3, y - 1, x + 1.500, y - 5); c.stroke(); } c.restore(); }
  A.kinds.teacup = { id: 'teacup', name: '茶わん', crafted: true, size: [50, 30], shape: cupShape, draw: cupDraw, live: cupLive, box: G => G.box, seeds: [1, 2, 3, 4, 5, 6] };
})(ObjectArt);
