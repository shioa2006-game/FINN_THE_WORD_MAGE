/* ウル語大辞典、第一巻。大人ふたりでめくる厚さの、開いたままの大きな辞典。
   絵は「台」「本と白い紙」「字（ink）」の三つに分かれる。字だけを薄くすれば、文字が消える・戻る場面になる。
   紙の上の位置は page(側, u, v) で指せる。紙片や魔法の光を、紙の傾きに合わせて重ねるための入口。
   読める言葉は書かない。見出しも本文も、形の違う短い線だけで見せる（物語の情報を足さない）。
   form:'table' … 書見台や机の上。自分の台を描かず、本の下の縁を足もとに置く */
(A => {
  'use strict';
  const { rng, clamp, lerp, mix, alpha, pathOf, fill, stroke, clip, sliver, TAU, memo } = A, M = A.matter, { el, line, shape, at, lin, quad, part, rim, rivet, plank, camera, solid, lathe, barrelLight } = M, E = A.soft, { stitch, tube } = E;
  const { sin, cos, PI, max, min, abs, pow, floor, round } = Math;
  const SC = .905, LIFT = -30; // 本の縮尺と、自分の台に載せたときの高さ
  const shapeOf = memo(seed => ({ seed, box: { x0: -74, x1: 74, y0: -106, y1: 13 } })), isTable = o => String(o.form || '').split('+').includes('table'), baseY = o => isTable(o) ? 0 : LIFT;
  // 紙の面。s は側（-1 左、1 右）、u は綴じ目から外へ、v は奥から手前へ。lift は浮かせる高さ
  const arch = u => sin(pow(clamp(u, 0, 1), .58) * PI) * 8.500 - u * 1.500, page = (s, lift = 0, m = 1) => (u, v) => [s * (u * (56 + v * 6.500) * m + .3), lerp(-67.500, -15.500, v) - arch(u) * (1 - v * .1) - lift * sin(u * PI * .5)];
  const cover = s => quad([[0, -71], [s * 62.500, -72], [s * 71, -2.500], [0, -2]]);

  function book(c, S, G) {
    const cv = S('wine'), pp = S('paper'), g = S('brass'), ink = S.line('wood'), { lod, fine, lw } = S, thick = [13, 12.200];
    // 表紙：革の板。奥の縁と手前の厚み
    [-1, 1].forEach(s => { const f = cover(s); if (lw) stroke(c, rim(f), ink, lw + .3); }); const under = pathOf(p => { p.moveTo(-71, -2.500); p.lineTo(71, -2.500); p.lineTo(70.500, 1.500); p.lineTo(10, 1.800); p.quadraticCurveTo(0, 5, -10, 1.800); p.lineTo(-70.500, 1.500); p.closePath(); }); if (lw) stroke(c, under, ink, lw + .3);
    [-1, 1].forEach(s => { const p = rim(cover(s)); fill(c, p, lin(c, 0, -60, s * 68, 0, at(cv, 1.500), at(cv, s < 0 ? 3.500 : 2.600))); if (lod) { const q = cover(s); line(c, [q(.04, .035), q(.955, .035), q(.955, .97)], alpha(at(g, 3.200), .9), 1); } }); fill(c, under, lin(c, -70, 0, 70, 0, at(cv, 2.700), at(cv, 1.700), at(cv, .7))); if (lod) line(c, [[-70.500, -2.200], [0, -2], [70.500, -2.200]], alpha(at(cv, 4.500), .85), .9);
    // 背：とじ糸の盛り上がりと金の帯
    { const p = pathOf(q => { q.moveTo(-9.500, -3); q.quadraticCurveTo(0, -5.500, 9.500, -3); q.lineTo(9, 1.900); q.quadraticCurveTo(0, 6, -9, 1.900); q.closePath(); }); if (lw) stroke(c, p, ink, lw * .8); fill(c, p, lin(c, -9, 0, 9, 0, at(cv, 3.700), at(cv, 2.700), at(cv, 1))); if (lod) { line(c, [[-9, 1], [0, 3.900], [9, 1]], at(g, 3.300), 1, true); line(c, [[-9.200, -1.900], [0, .3], [9.200, -1.900]], at(g, 3.300), .8, true); } }
    // 紙の束：手前の小口と外の小口。束の厚みは、紙の反りに沿って波打つ
    [-1, 1].forEach((s, i) => { const f = page(s), fore = (u, w) => { const p = f(u, 1), y = lerp(-3.200, -3.800, u); return [p[0] + s * w * u * 3.200, lerp(p[1], y, w)]; }, edge = (v, w) => { const p = f(1, v), b = fore(1, 1), k = lerp(-65, b[1], v); return [p[0] + s * w * (3.200 + (1 - v) * .8), lerp(p[1], k, w * (.35 + .65 * v))]; }; void thick;
      [edge, fore].forEach(q => { if (lw) stroke(c, rim(q, 12), ink, lw * .85); }); A.parts.leaves(c, edge, pp, s < 0 ? 3.600 : 1.900, S, 40 + i); const q = rim(fore, 14), a = fore(.3, 0), b = fore(.3, 1); fill(c, q, lin(c, 0, a[1], 0, b[1], at(pp, s < 0 ? 3.400 : 3), at(pp, s < 0 ? 2.900 : 2.500), at(pp, 1.400)));
      if (lod) clip(c, q, () => { const n = fine ? 11 : 6, R = rng(7 + i, 681); for (let j = 1; j < n; j++) { const w = (j + R.pm(.3)) / n, k = []; for (let m = 0; m <= 9; m++) k.push(fore(m / 9, clamp(w + R.pm(.012), 0, 1))); line(c, k, alpha(at(pp, j % 3 ? 1.200 : .3), .62), R.in(.35, .75), true); } // 章ごとの色見出し。奥付の耳のように、小口から少し出る
        [[.22, .24, 'teal'], [.5, .46, 'ochre'], [.76, .68, 'plum']].forEach(([u, w, k]) => { const z = fore(u, w), z1 = fore(u + .075, w + .02); fill(c, shape([[z[0], z[1] - .6], [z1[0], z1[1] - .6], [z1[0], z1[1] + 2.100], [z[0], z[1] + 2.100]]), at(S(k), s < 0 ? 3 : 2.300)); }); }); });
    // 開いた紙の面。白いままの姿がここで完成し、字は別に載せる
    [-1, 1].forEach(s => { const f = page(s), p = rim(f, 16); if (lw) stroke(c, p, ink, lw * .85); const x = s * 58; c.fillStyle = s < 0 ? lin(c, 0, 0, x, 0, [0, at(pp, 1.300)], [.07, at(pp, 2.700)], [.2, at(pp, 4)], [.48, at(pp, 4.900)], [.85, at(pp, 4.550)], [1, at(pp, 4.100)]) : lin(c, 0, 0, x, 0, [0, at(pp, 1.500)], [.06, at(pp, 3)], [.2, at(pp, 4.500)], [.5, at(pp, 4.600)], [.85, at(pp, 3.900)], [1, at(pp, 3.300)]); c.fill(p);
      if (lod) clip(c, p, () => { // 縁の焼け、しみ、めくり跡
        [[.985, .02, .985, .98], [.1, .985, .98, .985]].forEach(([a, b, d, e]) => line(c, Array.from({ length: 8 }, (_, i) => f(lerp(a, d, i / 7), lerp(b, e, i / 7))), alpha(at(pp, 2), .3), 4.500, true)); if (fine) { const R = rng(11 + s, 682); for (let i = 0; i < 7; i++) { const [a, b] = f(R.in(.3, .97), R.in(.1, .95)); el(c, a, b, R.in(.5, 1.400), R.in(.3, .8), alpha(at(pp, 2), .3)); } const [a, b] = f(.95, .94); el(c, a, b, 6, 2.600, alpha(at(pp, 1.700), .28)); } }); });
    // めくれかけた数枚。右の紙から少し浮く
    { const n = lod ? 3 : 1; for (let j = n; j > 0; j--) { const a = page(1, j * 1.500), b = page(1, (j - 1) * 1.500), p = pathOf(q => { for (let i = 0; i <= 12; i++) { const k = a(.05 + .935 * i / 12, 1); i ? q.lineTo(...k) : q.moveTo(...k); } for (let i = 12; i >= 0; i--) q.lineTo(...b(.05 + .945 * i / 12, 1)); q.closePath(); }); fill(c, p, at(pp, j & 1 ? 4.600 : 3.200)); if (lod) line(c, Array.from({ length: 11 }, (_, i) => a(.05 + .935 * i / 10, 1)), alpha(ink, .5), .6, true); } }
    // 綴じ目。谷の影と、のぞく糸
    { const f = page(1), q = [f(0, 0), f(0, 1)]; line(c, q, alpha(at(pp, 0), .9), 1.600); if (fine) for (let i = 1; i < 6; i++) { const y = lerp(q[0][1], q[1][1], i / 6); line(c, [[-.9, y - .8], [.9, y + .8]], at(pp, 4), .6); } }
    // 角の真鍮。四隅の外側だけ
    [-1, 1].forEach(s => { const f = cover(s); [[1, 0, .15, .16], [1, 1, .16, .2]].forEach(([u, v, w, h], i) => { const e = (a, b) => f(1 - a, v ? 1 - b : b), p = pathOf(q => { q.moveTo(...e(-.012, -.012)); q.lineTo(...e(w, -.012)); q.quadraticCurveTo(...e(w * .55, h * .35), ...e(w * .45, h * .5)); q.quadraticCurveTo(...e(w * .3, h * .7), ...e(-.012, h)); q.closePath(); }); if (lod) stroke(c, p, S.line('metal'), 1.300); fill(c, p, lin(c, ...e(0, 0), ...e(w * .7, h * .7), at(g, s < 0 ? 4.300 : 3.300), at(g, s < 0 ? 3 : 2.100))); if (lod && i) rivet(c, ...e(w * .26, h * .26), 1, g); }); const q = shape([[s * 71, -2.400], [s * 60, -2.400], [s * 60, 1.500], [s * 70.500, 1.500]]); fill(c, q, at(g, s < 0 ? 3 : 1.800)); if (lod) stroke(c, q, alpha(S.line('metal'), .8), .8); });
    ribbon(c, S, ink, lod);
  }
  // しおり。星の飾りの付いた赤いひもと、細い金のひも
  function ribbon(c, S, ink, lod) { const v = S('velvet'), g = S('brass'), f = page(-1), a = f(.02, .02), b = f(.36, .5), d = f(.42, 1), w = [[a[0], a[1]], f(.2, .22), b, d, [d[0] - 1, -4], [d[0] - 2, 5]]; void b; if (lod) line(c, w, alpha(ink, .28), 5.600, true); line(c, w, ink, 4.500, true); line(c, w, at(v, 2.700), 3, true); if (lod) line(c, w.map(p => [p[0] - .8, p[1]]), alpha(at(v, 4.300), .85), .8, true); const [x, y] = w[5], p = shape([[x - 4.300, y - 3], [x + 4.200, y - 3], [x + 4.600, y + 8], [x + .3, y + 4.800], [x - 4.200, y + 8.300]]); if (S.lw) stroke(c, p, ink, S.lw * .8); fill(c, p, lin(c, x - 4, y, x + 4, y + 6, at(v, 3.300), at(v, 2))); fill(c, E.starPath(x + .1, y + .8, 2.900, 4, .34), at(g, 4.300)); }

  /* 字。左右二段組み。見出しは太く、色を替えてある。飾り文字の枠と、図版が一つ。
     本文と見出しの長さは番号によらず同じ（どの番号でも同じ見開き） */
  function ink(c, S) {
    const pp = S('paper'), g = S('brass'), R = rng(3, 683), tone = S.burnt ? '#0c080e' : S.stone ? at(pp, 1.200) : '#4a3444', red = S.burnt || S.stone ? tone : '#a02f42', blue = S.burnt || S.stone ? tone : '#2c5a86', { lod, fine } = S;
    const run = (f, v, u0, u1, col, w) => line(c, Array.from({ length: 4 }, (_, i) => f(lerp(u0, u1, i / 3), v)), col, w, true);
    const head = (f, v, u0, n, col) => { let u = u0; for (let i = 0; i < n; i++) { const w = R.in(.034, .056), a = f(u, v - .012), b = f(u + w, v - .012), h = 2.900 + R() * .4; c.strokeStyle = col; c.lineWidth = .95; c.lineCap = c.lineJoin = 'round'; c.beginPath(); const k = floor(R() * 4); if (k === 0) { c.moveTo(a[0], a[1] - h); c.lineTo(a[0], a[1]); c.lineTo(b[0], b[1] - h * .4); } else if (k === 1) { c.moveTo(a[0], a[1] - h * .8); c.lineTo(b[0], b[1] - h * .8); c.lineTo((a[0] + b[0]) / 2, a[1]); } else if (k === 2) { c.moveTo(a[0], a[1]); c.quadraticCurveTo((a[0] + b[0]) / 2, a[1] - h * 1.500, b[0], b[1]); } else { c.moveTo(a[0], a[1] - h); c.lineTo(b[0], b[1]); c.moveTo(b[0], b[1] - h); c.lineTo(b[0], b[1] - h * .3); } c.stroke(); u += w + .03; } return u; };
    const text = (f, v, u0, u1) => { let u = u0; while (u < u1 - .02) { const e = min(u1, u + R.in(.045, .12)); run(f, v, u, e, alpha(tone, .72), fine ? .8 : 1.100); u = e + .022; } };
    [-1, 1].forEach(s => { const f = page(s), col = s < 0 ? [[.92, .53], [.47, .1]] : [[.1, .47], [.53, .92]];
      if (!lod) { for (let k = 0; k < 2; k++) for (let i = 0; i < 7; i++) run(f, .12 + i * .12, col[k][0], col[k][1], alpha(i % 3 ? tone : red, .7), i % 3 ? 1.300 : 2.400); return; }
      const flip = (a, b) => s < 0 ? (u, v) => f(a - u * (a - b), v) : (u, v) => f(a + u * (b - a), v);
      col.forEach(([a, b], k) => { const q = flip(a, b), box = s < 0 && k === 0, fig = s > 0 && k === 1; let v = .07;
        if (box) { const r = pathOf(z => { [[0, .06], [.42, .06], [.42, .32], [0, .32]].forEach(p => z.lineTo(...q(...p))); z.closePath(); }); fill(c, r, blue); stroke(c, r, at(g, 3), 1); const m = q(.21, .19); c.save(); c.translate(...m); c.strokeStyle = at(g, 4.300); c.lineWidth = 1.050; c.lineCap = 'round'; c.beginPath(); c.ellipse(0, 0, 4, 4.400, 0, 0, TAU); c.moveTo(-6.200, 5); c.bezierCurveTo(-1, 3, -2, -4, 2, -4.500); c.bezierCurveTo(5, -4.500, 4.500, -.5, 1, 0); c.stroke(); c.restore(); }
        if (fig) { const m = q(.5, .26); c.save(); c.translate(...m); c.transform(1, .05, 0, .8, 0, 0); c.strokeStyle = blue; c.lineWidth = .95; c.beginPath(); c.arc(0, 0, 10, 0, TAU); c.moveTo(7.400, 0); c.arc(0, 0, 7.400, 0, TAU); c.moveTo(3, 0); c.arc(0, 0, 3, 0, TAU); for (let i = 0; i < 12; i++) { const t = i * TAU / 12, a0 = i % 3 ? 7.400 : 3; c.moveTo(cos(t) * a0, sin(t) * a0); c.lineTo(cos(t) * 10, sin(t) * 10); } c.stroke(); el(c, 0, 0, 1.200, 1.200, red); c.restore(); v = .51; }
        let n = 0; while (v < .965) { const L = box && v < .33 ? .48 : 0; if (n % 4 === 0 && !L) { head(q, v + .02, 0, 5 + floor(R() * 3), n % 8 ? blue : red); v += .064; } text(q, v, L + (n % 4 ? .05 : 0), n % 4 === 3 ? R.in(.5, .8) : 1); v += .049; n++; } });
      // 欄外の番号と、段を分ける細い線
      run(f, .02, .12, .9, alpha(red, .5), .6); line(c, [f(.5, .07), f(.5, .5), f(.5, .95)], alpha(tone, .3), .5, true); });
  }
  // 字が消えたあと。紙に残る、筆圧のくぼみだけ
  function ghost(c, S) { if (!S.lod || S.pale) return; const pp = S('paper'), R = rng(3, 684); [-1, 1].forEach(s => { const f = page(s); for (let k = 0; k < 2; k++) for (let i = 0; i < 6; i++) { const a = k ? .55 : .12, v = .12 + i * .15; line(c, [f(a, v), f(a + .17, v), f(a + R.in(.2, .34), v)], alpha(at(pp, 3), .42), .7, true); } }); }

  // ---- 自分の台 ---- 胡桃の書見台。ろくろの脚と、本を受ける棚板
  function stand(c, S) {
    const w = S('walnut'), g = S('brass'), ink = S.line('wood'), R = rng(5, 685), f = camera(0, 0, -5), B = solid(f, -50, 50, 0, 5, -17, 17), turn = (prof, cols, how, k = ink) => { const p = lathe(prof), r = max(...prof.map(q => q[1])); if (S.lw) stroke(c, p, k, S.lw); c.fillStyle = barrelLight(c, -r, r, cols, how); c.fill(p); };
    [[-42, 0], [42, 0]].forEach(([x, y]) => { if (S.lw) el(c, x, y + 1, 6.500, 3.500, ink, ink, S.lw); el(c, x, y + 1, 6.500, 3.500, lin(c, x - 6, 0, x + 6, 0, at(w, 3), at(w, 1))); }); [B.top, B.front].forEach(q => { if (S.lw) stroke(c, rim(q), ink, S.lw); }); plank(c, B.top, w, R, { v: 3.700, lod: S.lod, knot: 0 }); plank(c, B.front, w, R, { v: 2.400, lod: S.lod, knot: 0 });
    turn([[-28, 8], [-24, 5], [-19, 5.500], [-14, 9], [-9, 13]], w, 'gloss'); turn([[-20.500, 6.500], [-18.500, 7.200], [-16.500, 6.500]], g, 'metal', S.line('metal'));
    const q = quad([[-44, -31], [44, -31], [47, -25.500], [-47, -25.500]]); if (S.lw) stroke(c, rim(q), ink, S.lw); plank(c, q, w, R, { v: 2.500, lod: S.lod, knot: 0 });
  }
  function draw(c, G, o = {}) {
    const S = E.skin(o), y = baseY(o), blank = S.has('blank'); if (!isTable(o)) { E.ground(c, S, 122, .5, 0, 9); stand(c, S); } else E.ground(c, S, 138, 1, 0, 5);
    c.save(); c.translate(0, y); c.scale(SC, SC); if (!isTable(o) && S.lod) { c.save(); c.globalAlpha = .4; el(c, 0, 4.500, 44, 2.600, '#160a18'); c.restore(); } book(c, S, G); if (blank) ghost(c, S); else if (!S.pale) ink(c, S);
    if (S.hurt) M.crack(c, rng(3, 686), 20, -66, 33, -24, 2, S('paper'), '#4a2a34'); if (S.ice) M.frost(c, rng(3, 687), [[-57, -72, -4, -68], [4, -68, 57, -72]], [[-70, 1, -14, 1], [14, 1, 70, 1]], .9); if (S.wet && S.lod) M.sheen(c, [[-46, -52, 12, 1.100, .2], [18, -60, 14, 1.100, .1], [34, -30, 11, 1, .2]]); c.restore();
    if (isTable(o)) E.eyes(c, S, 0, y - 1, { gap: 15, k: .9 }); else E.eyes(c, S, 0, -14.500, { gap: 11, k: 1.050 }); // 字の上には重ねない
  }
  /* 字が消えていく・戻ってくる途中。ink は 0（白紙）〜1（すべてある）。
     字だけの絵を薄く重ね、離れかけた字を紙の上へ浮かべる。渡さなければ何も描かない */
  function live(c, G, o = {}) {
    const S = E.skin(o); if (!S.has('blank') || !(o.ink > 0)) return; const k = clamp(o.ink, 0, 1), y = baseY(o); c.save(); c.globalAlpha *= k * k * (3 - 2 * k); A.paint(c, 'dictink', G.seed, { ...o, state: 'normal' }); c.restore(); if (!S.lod || k >= 1) return;
    const R = rng(9, 688), t = o.t || 0, n = 26; c.save(); c.translate(0, y); c.scale(SC, SC); c.lineWidth = 1.100; c.lineCap = 'round'; for (let i = 0; i < n; i++) { const s = i % 2 ? 1 : -1, [x, q] = page(s)(R.in(.12, .92), R.in(.08, .92)), d = R.in(.2, 1), h = (1 - k) * (16 + 34 * d), a = sin(PI * clamp(k * 1.250 + (d - .5) * .2, 0, 1)), w = R.in(1.600, 3), m = R() < .3 ? '#e2ad47' : '#6a4a78'; if (a <= .02) continue; c.strokeStyle = alpha(m, a * .9); const u = x + sin(t * 1.600 + i) * 2.500 * (1 - k), z = q - h; c.beginPath(); c.moveTo(u - w, z + w * .6); c.lineTo(u, z - w * .7); c.lineTo(u + w, z + w * (R() < .5 ? .6 : -.4)); c.stroke(); } c.restore();
  }
  // 素材の座標での、紙の上の点。side は 'left' か 'right'
  const pageAt = (side, u, v, o = {}) => { const [x, y] = page(side === 'left' ? -1 : 1)(u, v); return [x * SC, y * SC + baseY(o)]; };
  const sheet = (side, o) => [[.04, .03], [.96, .03], [.96, .97], [.04, .97]].map(([u, v]) => pageAt(side, u, v, o));
  const anchors = (G, o = {}) => ({ left: sheet('left', o), right: sheet('right', o), gutter: [[0, (-67.500) * SC + baseY(o)], [0, -15.500 * SC + baseY(o)]], center: [0, -42 * SC + baseY(o)], top: [0, -76 * SC + baseY(o)], fore: [0, -6 * SC + baseY(o)] });
  A.parts.dictPage = pageAt;
  A.kinds.dict = { id: 'dict', name: '大辞典', set: 'e', crafted: true, unique: true, size: [130, 98], shape: shapeOf, draw, live, anchors, page: pageAt, box: (G, o) => G.box, seeds: [1], states: { normal: '字がある', blank: '字が消えた' } };
  // 字だけの絵。場面から単独で薄くしたり、色を変えたりできる
  A.kinds.dictink = { id: 'dictink', name: '大辞典の字', part: 'dict', crafted: true, size: [130, 98], shape: shapeOf, box: G => G.box, draw(c, G, o = {}) { const S = E.skin(o); c.save(); c.translate(0, baseY(o)); c.scale(SC, SC); ink(c, S); c.restore(); } };
})(ObjectArt);
