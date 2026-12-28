/* 割れた姿（Phase 3.0-F）。魔法のひびは「線」ではなく「形」で伝える。
   ・cleave … 絵を1本の線で2つに分け、片方を動かす。輪郭に段と切れこみが出る
   ・断面   … 分かれた間に、風化していない明るい内側を見せる
   ・chunk  … 足もとへ落ちた破片。角があり、割れ口が明るい
   発光や記号は使わない。色を抜いても、輪郭の段差と明るい断面で読める。 */
(A => {
  'use strict';
  const { rng, clamp, lerp, alpha, pathOf, fill, stroke, clip, sliver, poly, TAU } = A, M = A.matter, { at, line: rule, shape: patch, el } = M;
  const { sin, cos, PI, max, min, hypot, atan2, abs } = Math, B = A.broken = {};

  // 割れ口の色（暗い順）。表面より明るく、材質の中の色
  B.CORE = {
    rock: ['#4a3c4d', '#7d6c78', '#b09f9f', '#d9c8bb', '#f5ebdc'], wood: ['#6d3b30', '#a86a45', '#dba768', '#f5d397', '#fff0ca'], clay: ['#5b2430', '#9a4637', '#cf7a52', '#efab7b', '#ffdcb6'],
    china: ['#8d80a4', '#bdb1c8', '#e3dae0', '#f8f3f0', '#ffffff'], paper: ['#8c7566', '#c2aa8c', '#e0cda8', '#f2e4c2', '#fff8e4'], bone: ['#6a5866', '#a8958f', '#d8c8b0', '#f0e4ca', '#fffaea'], wax: ['#a98a86', '#d3b9a8', '#efdcc4', '#fff3df', '#ffffff'], hot: ['#a52f28', '#e2571f', '#ff9a3c', '#ffc968', '#fff3b8'], leaf: ['#5b7a34', '#93ad4c', '#c4d77a', '#e6efac', '#fbfbdc']
  };
  const to = (m, [x, y]) => [m[0] * x + m[2] * y + m[4], m[1] * x + m[3] * y + m[5]];
  B.to = to;
  const within = (q, x, y) => { let on = false; for (let i = 0, j = q.length - 1; i < q.length; j = i++) if ((q[i][1] > y) !== (q[j][1] > y) && x < (q[j][0] - q[i][0]) * (y - q[i][1]) / (q[j][1] - q[i][1]) + q[i][0]) on = !on; return on; };
  // (px,py) を軸に deg 度まわし、(dx,dy) ずらす行列
  B.turn = (dx, dy, deg = 0, px = 0, py = 0) => { const a = deg * PI / 180, c = cos(a), s = sin(a); return [c, s, -s, c, px - c * px + s * py + dx, py - s * px - c * py + dy]; };

  /* 線の両側の範囲。線は端から端へ並べる。返す [残る側, 動く側]
     上から下へ引いた線なら [左, 右]、左から右へ引いた線なら [下, 上] */
  B.sides = line => {
    const n = line.length, a = line[0], b = line[1], y = line[n - 2], z = line[n - 1], far = (p, q) => { const l = hypot(p[0] - q[0], p[1] - q[1]) || 1; return [p[0] + (p[0] - q[0]) / l * 400, p[1] + (p[1] - q[1]) / l * 400]; }, s = far(a, b), e = far(z, y), dx = z[0] - a[0], dy = z[1] - a[1], l = hypot(dx, dy) || 1, nx = -dy / l * 900, ny = dx / l * 900, q = [s, ...line, e];
    return [1, -1].map(k => pathOf(p => poly(p, [...q, [e[0] + nx * k, e[1] + ny * k], [s[0] + nx * k, s[1] + ny * k]])));
  };
  // 絵を2つに分けて描く。keep(g) は残る側にだけ追加で掛ける切り抜き
  // part … 線で囲んだ中だけが動く（竜の骨の尾）。省くと、線の片側が動く
  B.cleave = (g, paint, line, mv, keep, part) => { let [a, b] = part ? [new Path2D('M-900-900H900V900H-900Z'), new Path2D()] : B.sides(line); if (part) { line.forEach(([x, y], i) => i ? b.lineTo(x, y) : b.moveTo(x, y)); b.closePath(); a.addPath(b); } g.save(); if (keep) keep(g); g.clip(a, 'evenodd'); paint(g); g.restore(); g.save(); g.transform(...mv); g.clip(b); paint(g); g.restore(); };

  // 破片。角ばった多角形を、明るい上面と暗い側面に分ける
  B.chunk = (g, R, x, y, s, cols, core, ink, lod = 2) => {
    const n = 5 + (R() < .5 ? 1 : 0), t0 = R() * TAU, k = R.in(.58, .8), q = Array.from({ length: n }, (_, i) => { const a = t0 + (i + R.pm(.24)) / n * TAU, r = s * R.in(.8, 1.12); return [x + cos(a) * r, y - s * .45 + sin(a) * r * k]; }), p = patch(q), mid = [x + s * R.pm(.16), y - s * .42];
    el(g, x + s * .18, y + s * .2, s * 1.1, s * .34, '#211a3266'); if (ink) stroke(g, p, ink, 1.5); fill(g, p, at(cols, 2.2));
    clip(g, p, () => { q.forEach((a, i) => { const b = q[(i + 1) % n], nx = (a[0] + b[0]) / 2 - x, ny = (a[1] + b[1]) / 2 - y + s * .45, light = (-nx * .5 - ny * .86) / s; fill(g, patch([a, b, mid]), light > .3 ? at(core, 3.3 + light * .5) : light > -.25 ? at(cols, 3) : at(cols, 1.1)); }); if (lod > 1) rule(g, [q[0], mid, q[2]], alpha(at(core, 4), .8), .6); });
  };
  // 枝分かれした割れ。口の開いた暗い筋と、右下の縁の明るい割れ口
  B.rift = (g, q, core, dark, k = 1) => {
    const side = (d, w) => q.map((p, i) => { const a = q[max(0, i - 1)], b = q[min(q.length - 1, i + 1)], l = hypot(b[0] - a[0], b[1] - a[1]) || 1; return [p[0] - (b[1] - a[1]) / l * p[2] * w * d * .5, p[1] + (b[0] - a[0]) / l * p[2] * w * d * .5]; }), band = w => patch([...side(1, w), ...side(-1, w).reverse()]);
    g.save(); g.translate(.9 * k, .8 * k); fill(g, band(1.25), at(core, 3.6)); g.restore(); fill(g, band(1.05), dark);
  };
  B.arm = (R, x, y, a, l, w) => { const q = [[x, y, w]], n = 4; for (let i = 1; i <= n; i++) { a += R.pm(.55); x += cos(a) * l / n; y += sin(a) * l / n; q.push([x, y, w * (1 - i / n) * R.in(.7, 1.05) + .08]); } return q; };

  /* 断面の帯。edge＝割れ口の線（上から下）、wide(u)＝帯の幅、dir＝帯が伸びる向き(-1 左 / 1 右)。
     1区切りごとに明るさを変え、平らな割れ面が並んで見えるようにする */
  B.face = (g, R, edge, wide, dir, core, v = 3) => { const n = edge.length - 1, inn = edge.map((p, i) => [p[0] + dir * wide(i / n) * (i && i < n ? R.in(.75, 1.2) : 1), p[1] + (i && i < n ? R.pm(1.2) : 0)]); for (let i = 0; i < n; i++) fill(g, patch([edge[i], edge[i + 1], inn[i + 1], inn[i]]), at(core, clamp(v + (edge[i + 1][0] - edge[i][0]) * dir * -.09 + (i % 2 ? -.55 : .35), .4, 4))); return inn; };

  /* 岩と石の割れ方。
     o.line 割れの線 / o.body 輪郭 / o.h 高さ / o.x 中心 / o.corner 欠ける角 / o.foot 破片の散る幅
     小さい側が外へ開いて沈む。足もとは動かないので、草や影とずれない */
  B.stone = (g, R, paint, o) => {
    const { body, h, cols, core, ink, lod, hot, line, x, bite, foot, up, open = .12 } = o, half = line.slice(0, 5).reduce((s, p) => s + p[0], 0) / 5, dir = half >= x ? 1 : -1, mv = [1, 0, -dir * open, .955, 0, 0], cut = dir > 0 ? line : line.slice().reverse(), moved = line.map(p => to(mv, p)), gap = u => abs(moved[0][0] - line[0][0]) * (1 - u) + 1, left = dir > 0 ? line : moved, right = dir > 0 ? moved : line, dark = hot ? '#ffb04d' : '#1b1329', n = line.length - 1;
    // 角の欠け：残る側の肩。輪郭の外側ごと切り取る
    const C = bite && (() => { const [px, py] = bite.p, a = atan2(-h * .42 - py, x - px), d = bite.d, mx = px + cos(a) * d, my = py + sin(a) * d, tx = -sin(a), ty = cos(a), chord = [-.8, -.42, -.1, .3, .8].map((u, i) => [mx + tx * u * d * 2.4 + cos(a) * (i % 4 ? R.pm(2) : 0), my + ty * u * d * 2.4 + sin(a) * (i % 4 ? R.pm(2) : 0)]), reach = (i, k) => { const q = chord[i]; for (let n = 0; n < 60 && within(o.loop, q[0], q[1]); n++) { q[0] += tx * k - cos(a) * .7; q[1] += ty * k - sin(a) * .7; } }; reach(0, -1); reach(4, 1); const out = [...chord, [chord[4][0] - cos(a) * 60, chord[4][1] - sin(a) * 60], [chord[0][0] - cos(a) * 60, chord[0][1] - sin(a) * 60]]; return { a, chord, out, lit: cos(a) * .55 + sin(a) * .8 }; })();
    const keep = C && (g2 => { const p = pathOf(k => { k.rect(-900, -900, 1800, 1800); poly(k, C.out); }); g2.clip(p, 'evenodd'); });
    // 奥の暗がり。上の口は空へ抜けるので、少し下から始める
    const dip = [(left[0][0] + right[0][0]) / 2, max(left[0][1], right[0][1]) + 5], well = patch([...right, ...left.slice().reverse(), dip]); fill(g, well, dark);
    B.cleave(g, paint, cut, mv, keep);
    // 断面：右の塊の割れ口は左上の光を受けて明るく、左の塊の割れ口は陰になる
    const rim = R0 => u => max(1.5, gap(u) * R0 + 1.2); clip(g, well, () => { B.face(g, R, right, rim(.55), -1, core, hot ? 3.6 : 3.2); B.face(g, R, left, rim(.16), 1, core, hot ? 2.6 : 1.1); });
    // 表面がはがれた所。割れ口に続く、明るい面
    const flake = (E, i, d, s, f) => { const p = E[i], q = E[i + 1], r = [[p[0], p[1]], [p[0] + d * s * R.in(.7, 1), p[1] + s * R.in(.1, .4)], [q[0] + d * s * R.in(.9, 1.3), q[1] - s * R.in(0, .25)], [q[0] + d * s * .3, q[1] + s * .45], [q[0], q[1]]]; clip(g, body, () => { g.save(); g.translate(.5, 1.3); fill(g, patch(r), alpha(at(cols, 0), .7)); g.restore(); fill(g, patch(r), at(core, f)); fill(g, patch([r[1], r[2], r[3]]), at(core, f - .9)); if (lod > 1) rule(g, [r[0], r[1], r[2]], alpha(at(core, 4), .9), .7); }); };
    flake(right, 1, 1, h * .16, 3); flake(left, 3, -1, h * .12, 2.3);
    // 塊へ走る枝の割れ
    [[2, 1, .5, .3], [4, -1, .12, .34], [5, 1, -.12, .26], [1, -1, .45, .22]].forEach(([i, d, a, l], j) => { if (i >= n) return; const E = d > 0 ? right : left, [px, py] = E[i]; clip(g, body, () => B.rift(g, B.arm(R, px, py, d > 0 ? a + .25 : PI - a - .25, h * l * R.in(.85, 1.15), h * (j < 2 ? .043 : .03)), core, dark, h / 80)); });
    clip(g, body, () => rule(g, line, ink, 1.8)); g.save(); g.transform(...mv); clip(g, body, () => rule(g, line, ink, 1.8)); g.restore();
    if (C) { // 欠けた角の割れ口
      const q = C.chord, i1 = [q[1][0] + cos(C.a) * bite.d * R.in(.8, 1.1), q[1][1] + sin(C.a) * bite.d * .9], i2 = [q[3][0] + cos(C.a) * bite.d * R.in(.5, .9), q[3][1] + sin(C.a) * bite.d * .7], v = C.lit > .2 ? 3.5 : 2.3; g.save(); if (keep) keep(g); clip(g, body, () => { fill(g, patch([q[0], q[1], q[2], i1]), at(core, v)); fill(g, patch([q[2], q[3], q[4], i2]), at(core, v - .8)); fill(g, patch([q[2], i2, i1]), at(core, v - 1.4)); rule(g, [q[0], i1, i2, q[4]], alpha(at(cols, 0), .8), .9); }); g.restore(); clip(g, body, () => rule(g, q, ink, 1.7));
    }
    // 破片
    if (!up) { const spots = [[line[n][0] + dir * 7, 7, .15], [line[n][0] - dir * 10, 8.5, .1], [dir * foot * .62, 9, .12], [-dir * foot * .7, 8, .13], [dir * foot * .98, 5.5, .085], [-dir * foot * .36, 10, .075], [dir * foot * .3, 10.5, .065]]; spots.slice(0, lod ? 7 : 4).sort((a, b) => a[1] - b[1]).forEach(([X, Y, s]) => B.chunk(g, R, X + R.pm(4), Y + R.pm(1), h * s * R.in(.85, 1.15), cols, core, ink, lod)); }
  };

  /* 木や細い物の折れ口。line の両側から、ささくれが互いちがいに伸びる */
  B.splinter = (g, R, line, mv, core, ink, l = 7, n = 7) => {
    const a = line[0], z = line[line.length - 1], w = hypot(z[0] - a[0], z[1] - a[1]) || 1, nx = -(z[1] - a[1]) / w, ny = (z[0] - a[0]) / w, comb = (d, m) => { const q = [a], cut = [0]; for (let i = 0; i < n; i++) cut.push(cut[i] + R.in(.5, 1.5)); for (let i = 0; i < n; i++) { const v0 = cut[i] / cut[n], v = cut[i + 1] / cut[n], u = lerp(v0, v, R.in(.25, .75)), k = l * R.in(.25, 1.25) * d; q.push([lerp(a[0], z[0], u) + nx * k, lerp(a[1], z[1], u) + ny * k]); if (i < n - 1) q.push([lerp(a[0], z[0], v) + nx * k * R.in(.05, .4), lerp(a[1], z[1], v) + ny * k * R.in(.05, .4)]); } q.push(z, [z[0] - nx * d * 1.5, z[1] - ny * d * 1.5], [a[0] - nx * d * 1.5, a[1] - ny * d * 1.5]); const p = patch(q.map(t => m ? to(m, t) : t)); stroke(g, p, ink, 1.6); fill(g, p, at(core, d > 0 ? 2.5 : 3.2)); const e = [lerp(a[0], z[0], .32), lerp(a[1], z[1], .32)], f = [e[0] + nx * l * d * .7, e[1] + ny * l * d * .7]; g.fillStyle = at(core, 1); g.beginPath(); const s = m ? to(m, e) : e, t = m ? to(m, f) : f; sliver(g, s[0], s[1], t[0], t[1], .7); g.fill(); };
    comb(1, mv); comb(-1, null); // 動く側から、残る側から
  };
  void abs;
})(ObjectArt);
