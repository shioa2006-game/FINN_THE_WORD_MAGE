/* 大きな岩と石（Phase 3.0-D）。
   岩：3.0-B の「平面で切り落とした立体」をそのまま使い、頂点の位置だけを変形する。
       とがった頂は広い天端に、細い裾は重い裾にする。欠けた角、段になった割れ、裾の土と小石を描き足す。
   石：片手か両手で持てる重さに見えるよう、形を5つの型に分けて描き直した。
       浮いたときは、土のついた底と、隠れていた暗い面が見える。 */
(A => {
  'use strict';
  const { rng, clamp, lerp, mix, alpha, PALETTE, LINE, pathOf, fill, stroke, clip, sliver, smooth, poly, tone, TAU, memo } = A, M = A.matter, { el, line: rule, at, lin, shape: patch } = M, O = A.old;
  const { sin, cos, PI, max, min, hypot, sqrt, floor, atan2, abs, pow, sign } = Math;

  // ===== 大きな岩 =====
  const CAST = ['seat', 'dome', 'wall', 'wedge', 'split'];
  /* 頂点の変形。h＝高さ、x0＝中心、w＝幅。どの点にも同じ式をかけるので、面のつながりは切れない */
  function mould(R, cast, h, x0, w, side) {
    const flat = { seat: [.66, .16], dome: [.8, .42], wall: [.74, .2], wedge: [.7, .3], split: [.76, .3] }[cast], foot = { seat: .16, dome: .1, wall: .08, wedge: .2, split: .13 }[cast] * R.in(.85, 1.15), top = flat[0] + (1 - flat[0]) * flat[1], lean = side * (cast === 'wedge' ? .16 : .05);
    return p => { const u = clamp((3 - p[1]) / h, 0, 1.05), v = (u > flat[0] ? flat[0] + (u - flat[0]) * flat[1] : u) / top, x = p[0] - x0, k = 1 + foot * pow(1 - v, 2) + (cast === 'seat' || cast === 'wall' ? .12 * v : 0); return [clamp(x0 + x * k + lean * v * h * .5, -67, 67), 3 - v * h * (cast === 'seat' ? .9 : 1), ...p.slice(2)]; };
  }
  function recast(B, f) {
    const box = q => { const xs = q.map(p => p[0]), ys = q.map(p => p[1]); return [min(...xs), min(...ys), max(...xs), max(...ys)]; };
    const faces = B.faces.map(k => { const path = k.path.map(f), b = box(path); return { ...k, q: k.q.map(f), path, b, c: [path.reduce((s, p) => s + p[0], 0) / path.length, path.reduce((s, p) => s + p[1], 0) / path.length] }; });
    return { faces, edges: B.edges.map(e => ({ ...e, q: e.q.map(f) })), loop: B.loop.map(f), outline: pathOf(p => faces.forEach(k => poly(p, k.path))) };
  }
  const rockShape = memo(seed => {
    const old = O.rock.shape(seed), R = rng(seed, 221), cast = CAST[((floor(seed) % 5) + 5) % 5], { h, side } = old, f = mould(R, cast, h, old.x, old.w, side), main = recast(old.main, f), top = main.loop.reduce((a, b) => b[1] < a[1] ? b : a), big = main.faces.slice().sort((a, b) => b.area - a.area);
    // 連れの石。別の番号の岩から借り、数と場所を変える
    const mates = []; const n = floor(R.in(0, 2.8)); for (let i = 0; i < n; i++) { const m = O.rock.shape(seed + 37 + i * 11).mate || old.mate; if (!m) continue; const xs = m.loop.map(p => p[0]), cx = (min(...xs) + max(...xs)) / 2, s = i ? R.sign() : -side, k = R.in(.5, .86), X = s * R.in(44, 58); mates.push(recast(m, p => [(p[0] - cx) * k * (i ? 1 : -1) + X, (p[1] - 5) * k + 5 + i * 1.5])); }
    const warp = q => q && q.map(f), moss = old.moss && { ...old.moss, rim: warp(old.moss.rim), drop: old.moss.drop.map((p, i) => { const q = f(p); return [q[0], max(q[1], f(old.moss.rim[i])[1] + 4)]; }) }; if (moss) { moss.a = moss.rim[0][0]; moss.b = moss.rim[moss.rim.length - 1][0]; }
    // 欠けた角：輪郭の肩から選ぶ。段：大きな面を横切る割れ
    const mid = [old.x, -h * .5], rim = main.loop.filter(p => p[1] < -h * .3 && p[1] > -h * .88), chips = []; for (let i = 0; i < 2 + floor(R() * 2) && rim.length; i++) { const p = R.pick(rim); if (chips.every(c => hypot(c.x - p[0], c.y - p[1]) > 20)) chips.push({ x: p[0], y: p[1], r: R.in(5, 10), a: atan2(p[1] - mid[1], p[0] - mid[0]) }); }
    const ledges = Array.from({ length: floor(R.in(.6, 2.9)) }, (_, i) => { // 輪郭から内側へ走り、先で消える段
      const s = i ? -side : side, y = -h * (i ? R.in(.2, .34) : R.in(.44, .62)), edge = main.loop.filter(p => abs(p[1] - y) < 9 && (p[0] - old.x) * s > 0), x = edge.length ? edge.reduce((a, b) => abs(b[1] - y) < abs(a[1] - y) ? b : a)[0] : s * 50, l = R.in(24, 48), fall = R.in(.05, .3), q = []; let k = 0; const m = 4; for (let j = 0; j <= m; j++) { const u = j / m; q.push([x + s * 2 - s * l * u, y + l * fall * u + (j && j < m ? R.pm(2) : 0) + k]); if (j === 1 || j === 2) k += R.in(0, 3); } return { q, d: R.in(3.5, 6.5) }; });
    const cut = cast === 'split' ? { x: old.x + R.pm(12), k: R.pm(10) } : null;
    return { ...old, cast, main, mate: null, mates, top, big, lit: main.faces.filter(k => k.n[1] > .55 && k.area > 90), moss: cast === 'wall' ? null : moss, seam: [...f([old.seam[0], old.seam[1]]), old.seam[2], old.seam[3] * .8], crack: old.crack.map(q => q.map(f)), veins: undefined, chips, ledges, cut, warm: R.pm(1), box: { x0: -80, x1: 80, y0: -h - 10, y1: 24 }, anchors: { top, mid: [old.x, -h * .5] } };
  });
  function rockDraw(c, G, o = {}) {
    const has = (o.state || 'normal').split('+'), hot = has.includes('hot'), hurt = has.includes('hurt'), lod = o.lod ?? 2, role = o.role || 'target', up = !!o.up, base = hot ? A.HOT : PALETTE.rock, cols = tone(base, role, o.haze, o.fade), R = rng(G.seed, 222), { h, main } = G;
    if (!up) { const g = c.createRadialGradient(0, 0, 20, 0, 0, 74); g.addColorStop(0, '#211a32a8'); g.addColorStop(.75, '#211a3270'); g.addColorStop(1, '#211a3200'); c.save(); c.translate(2, 3); c.scale(1, .12); c.fillStyle = g; c.beginPath(); c.arc(0, 0, 74, 0, TAU); c.fill(); c.restore(); }
    G.mates.forEach((m, i) => O.rock.draw(c, { ...G, main: m, mate: null, moss: null, h: 34, x: 0, veins: hot ? [] : undefined, seam: [0, -400, 0, 1], crack: [] }, { ...o, state: hot ? 'hot' : 'normal', grass: false, up: true, lod: min(lod, 1) }));
    if (!G.veins && hot) G.main.edges.forEach(e => { e.lit = undefined; });
    O.rock.draw(c, G, { ...o, state: hot ? 'hot' : hurt ? 'hurt' : 'normal', grass: false });
    clip(c, main.outline, () => {
      if (!hot) { // 光の側はあたたかく、影の側は深く。番号ごとに石の色味もずらす
        c.fillStyle = alpha(G.warm > 0 ? '#c79a72' : '#6f8fc4', abs(G.warm) * .13); c.fillRect(-80, -h - 10, 160, h + 20); c.fillStyle = lin(c, -50, -h, 10, -h * .3, alpha('#fff1d2', .34), alpha('#fff1d2', 0)); c.fillRect(-80, -h - 10, 160, h + 20); const s = c.createLinearGradient(10, -h * .6, 62, 0); s.addColorStop(0, alpha(cols[0], 0)); s.addColorStop(1, alpha(cols[0], .5)); c.fillStyle = s; c.fillRect(-80, -h - 10, 160, h + 20);
      }
      if (lod && !hot) {
        G.ledges.forEach(k => step(c, k, cols, rng(G.seed, 223), lod)); if (G.cut && !hurt) cleft(c, G, cols, rng(G.seed, 224));
        G.chips.forEach((k, i) => chip(c, k, cols, rng(G.seed + i, 225)));
        if (lod > 1) lichen(c, G, rng(G.seed, 226));
        // 裾の苔と、しみ上がった湿り
        const mc = tone(PALETTE.moss, role, o.haze, o.fade), q = rng(G.seed, 227), s = q.sign(); if (!up && !hurt) for (let i = 0; i < 3; i++) A.moss(c, q, s * lerp(20, 56, q()), q.in(-5, 1), q.in(9, 17), q.in(3, 6), lod, mc, .2);
      }
    });
    if (up) underside(c, main.loop, 46, rng(G.seed, 228), lod, hot);
    else if (role !== 'none') { // 裾に寄った土と小石。地面へめりこんで見える
      const S = rng(G.seed, 229), pc = tone(hot ? A.HOT : PALETTE.pebble, role, o.haze, o.fade); if (lod) for (let i = 0; i < 7; i++) { const x = S.pm(64), y = S.in(4.5, 8.5), r = S.in(1.6, 4.2); el(c, x + .8, y + r * .3, r * 1.15, r * .5, '#211a3266'); el(c, x, y - r * .15, r, r * .66, pc[2], role === 'target' ? alpha(LINE.rock, .7) : 0, .9); el(c, x - r * .25, y - r * .35, r * .55, r * .3, pc[4]); }
      if (o.grass !== false && !hot) { const g = tone(PALETTE.green.slice(1, 5), role, o.haze, o.fade), n = lod ? 9 : 5; for (let i = 0; i < n; i++) A.tuft(c, (i / (n - 1) * 2 - 1) * 60 + S.pm(8), 4.5 + S() * 2.5, S.in(5, 13), g, S, 5, 1.1); }
    }
  }
  // 欠けた角：明るい割れ口と、その下の影
  function chip(c, k, cols, R) { c.save(); c.translate(k.x, k.y); c.rotate(k.a); const r = k.r, q = [[r * .5, -r * 1.2], [-r * .25, -r * .8], [-r * .7, R.pm(r * .3)], [-r * .3, r * .75], [r * .5, r * 1.15]], bright = -cos(k.a) * .55 - sin(k.a) * .75 > .1; fill(c, patch(q.map(p => [p[0] - .8, p[1] + .8])), alpha(cols[1], .75)); fill(c, patch(q), at(cols, bright ? 4.5 : 2.6)); fill(c, patch([q[2], q[3], q[4], [r * .2, r * .1]]), at(cols, bright ? 3.3 : 1.4)); c.restore(); }
  // 段：割れて一段引っこんだ所。上の縁に照り、下に影
  function step(c, L, cols, R, lod) {
    const n = L.q.length - 1, low = L.q.map((p, i) => [p[0], p[1] + pow(1 - i / n, .7) * L.d * (i % 2 ? 1.15 : .85)]).reverse(); fill(c, patch([...L.q, ...low]), alpha(cols[0], .55)); c.fillStyle = alpha(cols[5], .75); c.beginPath(); for (let i = 0; i < n; i++) sliver(c, L.q[i][0], L.q[i][1] - .7, L.q[i + 1][0], L.q[i + 1][1] - .7, lerp(1.1, .3, i / n)); c.fill(); if (lod > 1) { c.fillStyle = alpha(cols[4], .5); c.beginPath(); for (let i = 1; i < n; i++) sliver(c, low[i][0], low[i][1] + .8, low[i + 1][0], low[i + 1][1] + .8, .7); c.fill(); } void R;
  }
  // 大きく口を開けた古い割れ目
  function cleft(c, G, cols, R) { const { x, k } = G.cut, h = G.h, q = []; for (let i = 0; i <= 7; i++) { const u = i / 7; q.push([x + k * u + (i && i < 7 ? R.pm(4.5) : 0), -h - 4 + (h + 8) * u * .82, lerp(3.6, .1, pow(u, 1.4)) * (i % 2 ? .75 : 1.1)]); } const p = (dx, s) => patch([...q.map(t => [t[0] - t[2] * s + dx, t[1]]), ...q.slice().reverse().map(t => [t[0] + t[2] * s + dx, t[1]])]); fill(c, p(1.1, 1), alpha(cols[5], .8)); fill(c, p(-1, 1.25), alpha(cols[1], .8)); fill(c, p(0, .9), '#1b1428'); }
  function lichen(c, G, R) { for (let k = 0; k < 2; k++) { const f = R.pick(G.big.slice(0, 4)), x = f.c[0] + R.pm(9), y = f.c[1] + R.pm(8), col = R() < .5 ? '#d7cf9b' : '#b9c7ad'; c.fillStyle = alpha(col, .5); c.beginPath(); for (let i = 0; i < 16; i++) { const a = R() * TAU, d = sqrt(R()) * R.in(3, 7), r = R.in(.5, 1.5); c.moveTo(x + cos(a) * d + r, y + sin(a) * d * .8); c.ellipse(x + cos(a) * d, y + sin(a) * d * .8, r, r * .75, 0, 0, TAU); } c.fill(); } }
  /* 浮いた物の底：土の塊と、ちぎれた根。輪郭の下側をたどって付ける */
  function underside(c, loop, w, R, lod, hot, y0 = 0) {
    const low = loop.filter(p => p[1] > y0 - 6 && abs(p[0]) < w).sort((a, b) => a[0] - b[0]); if (low.length < 2) return; const a = low[0][0], b = low[low.length - 1][0], yb = x => { for (let i = 1; i < low.length; i++) if (low[i][0] >= x) return lerp(low[i - 1][1], low[i][1], clamp((x - low[i - 1][0]) / (low[i][0] - low[i - 1][0] || 1), 0, 1)); return low[low.length - 1][1]; };
    const so = hot ? ['#1a0f16', '#2b161c', '#47222a', '#6b3230', '#8d4636'] : ['#2b1b26', '#452e30', '#644436', '#87604a', '#aa805e'], n = max(7, floor((b - a) / 7)), up = [], lo = []; for (let i = 0; i <= n; i++) { const u = i / n, x = lerp(a, b, u), s = pow(sin(clamp(u, .03, .97) * PI), .5); up.push([x, yb(x) - (i % 2 ? R.in(3, 7) : R.in(.5, 3)) * s]); lo.push([x, yb(x) + (i % 2 ? R.in(3, 6) : R.in(1, 3)) * s]); }
    const p = pathOf(k => { k.moveTo(...up[0]); A.along(k, up); A.along(k, lo.slice().reverse()); k.closePath(); }); if (lod) { c.strokeStyle = so[1]; c.lineWidth = 1; c.lineCap = 'round'; c.beginPath(); for (let i = 0; i < 9; i++) { const x = lerp(a, b, R.in(.1, .9)), y = yb(x) + 2; c.moveTo(x, y); c.bezierCurveTo(x + R.pm(4), y + 4, x + R.pm(5), y + 6, x + R.pm(7), y + R.in(7, 14)); } c.stroke(); }
    stroke(c, p, '#2a1a28', 1.6); c.fillStyle = lin(c, 0, y0 - 6, 0, y0 + 8, so[3], so[1]); c.fill(p); if (lod) { clip(c, p, () => { for (let i = 0; i < n * 3; i++) { const x = R.in(a, b), y = yb(x) + R.in(-5, 4), r = R.in(.6, 1.7); el(c, x, y, r, r * .7, so[R() < .5 ? 4 : 0]); } }); for (let i = 0; i < 7; i++) { const x = lerp(a, b, R.in(.05, .95)), y = yb(x) + R.in(8, 18), r = R.in(.8, 2.1); el(c, x, y, r, r * .8, so[2]); el(c, x - r * .3, y - r * .3, r * .5, r * .35, so[4]); } }
  }
  A.kinds.rock = { ...O.rock, shape: rockShape, draw: rockDraw, box: G => G.box, seeds: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10] };

  // ===== 石 =====
  /* 型ごとの [幅, 高さ, 角ばり, ゆがみ1, 2, 3] */
  const MAKE = {
    round: { name: '丸い', w: [57, 61], h: [41, 44], sq: 2.2, k: [.05, .035, .03] }, flat: { name: '平たい', w: [63, 67], h: [32, 36], sq: 2.35, k: [.05, .03, .02] },
    egg: { name: '卵形の', w: [57, 61], h: [43, 46], sq: 2.1, k: [.13, .03, .02] }, lump: { name: 'こぶのある', w: [59, 64], h: [42, 46], sq: 2.2, k: [.05, .075, .045] }, block: { name: '角の残る', w: [57, 62], h: [42, 46], sq: 3, k: [.05, .03, .055] }
  }, MAKES = ['block', 'round', 'flat', 'lump', 'egg'];
  const ROCKS = { // 石の種類
    river: ['#343650', '#545b75', '#7d8797', '#a6adb4', '#cdcdca', '#f2ede2'], granite: ['#3d3449', '#665a69', '#93858d', '#bcaeae', '#ddd3cb', '#f8f1e4'], sand: ['#433445', '#6a565d', '#938280', '#bba99f', '#dbcdbd', '#f5ecdd'], slate: ['#222840', '#3a435f', '#5a6883', '#8193a6', '#b0bfc6', '#e3ecea']
  }, SORT = ['river', 'granite', 'river', 'sand', 'slate'];
  const stoneShape = memo(seed => {
    const R = rng(seed, 231), make = MAKES[((floor(seed) % 5) + 5) % 5], F = MAKE[make], w = R.in(...F.w), h = R.in(...F.h), tilt = R.pm(make === 'flat' ? .07 : .22), n = 48, q = [], ph = [R() * TAU, R() * TAU, R() * TAU];
    for (let i = 0; i < n; i++) { const a = i / n * TAU, ca = cos(a), sa = sin(a), r = pow(pow(abs(ca), F.sq) + pow(abs(sa), F.sq), -1 / F.sq) * (1 + F.k[0] * sin(a + ph[0]) + F.k[1] * sin(a * 2 + ph[1]) + F.k[2] * sin(a * 3 + ph[2])); q.push([(ca * cos(tilt) - sa * sin(tilt)) * r, (ca * sin(tilt) + sa * cos(tilt)) * r]); }
    const xs = q.map(p => p[0]), ys = q.map(p => p[1]), x0 = min(...xs), x1 = max(...xs), y0 = min(...ys), y1 = max(...ys), loop = q.map(p => [((p[0] - x0) / (x1 - x0) - .5) * w, (p[1] - y1) / (y1 - y0) * h + 6]), sort = SORT[floor(R() * SORT.length)];
    return { seed, w, h, loop, body: pathOf(p => smooth(p, loop)), make, name: F.name, sort, warm: R.pm(1), side: R.sign(), veins: sort === 'sand' ? 4 : R() < .3 ? 0 : 1 + floor(R() * 2), vein: [R.in(-.7, -.4), R.pm(.6), R.in(2.2, 4.4), R.in(.1, .3)], chips: Array.from({ length: floor(R.in(.3, 2.9)) }, () => ({ t: R.in(-1, .12) * PI, r: R.in(4.5, 9) })), moss: R() < .38 ? R.pm(.6) : null, box: { x0: -44, x1: 44, y0: -56, y1: 26 }, anchors: { top: [0, -h + 6], mid: [0, -h * .45] } };
  });
  function stoneDraw(c, G, o = {}) {
    const has = (o.state || 'normal').split('+'), hot = has.includes('hot'), hurt = has.includes('hurt'), lod = o.lod ?? 2, role = o.role || 'target', up = !!o.up, mag = o.mag || 1, { w, h, loop, body } = G, R = rng(G.seed, 232), cols = tone(hot ? A.HOT : ROCKS[G.sort].map(k => mix(k, G.warm > 0 ? '#c79f7d' : '#7f93c0', abs(G.warm) * .08)), role, o.haze, o.fade), line = hot ? '#35101f' : LINE.pebble, cy = -h * .5 + 6;
    if (!up) { const r = w * .56, g = c.createRadialGradient(0, 0, r * .4, 0, 0, r); g.addColorStop(0, '#211a32a0'); g.addColorStop(.8, '#211a3268'); g.addColorStop(1, '#211a3200'); c.save(); c.translate(1.5, 3); c.scale(1, .15); c.fillStyle = g; c.beginPath(); c.arc(0, 0, r, 0, TAU); c.fill(); c.restore(); }
    c.save(); if (!up) { c.beginPath(); c.rect(-60, -90, 120, 93.6); c.clip(); } // 下の少しは土に埋まる
    if (role === 'target') { const ring = [...loop, loop[0]]; ring.mid = [0, cy]; A.contour(c, ring, line, 2.4 / pow(mag, .5) * 1.7); }
    clip(c, body, () => {
      const g = c.createRadialGradient(-w * .2, cy - h * .3, 1, -w * .04, cy - h * .02, w * .62); [[0, 5], [.26, 4.5], [.55, 3.4], [.82, 2.3], [1, 1.6]].forEach(([k, v]) => g.addColorStop(k, at(cols, v))); c.fillStyle = g; c.fillRect(-60, -90, 120, 130);
      const S = rng(G.seed, 233), arc = (y, a, sag, t, col) => { const n = 12, u = [], l = []; for (let i = 0; i <= n; i++) { const k = i / n * 2 - 1, m = cy + (y + .5 + sag * (1 - k * k)) * h + k * a * w * .3, z = t * S.in(.5, 1.15) * (S() < .12 ? .3 : 1); u.push([k * w * .6, m - z * .5 + S.pm(.4)]); l.push([k * w * .6, m + z * .5 + S.pm(.4)]); } c.fillStyle = col; c.beginPath(); c.moveTo(...u[0]); A.along(c, u); c.lineTo(...l[n]); A.along(c, l.reverse()); c.closePath(); c.fill(); };
      // 模様：川石は石英の筋、砂岩は地層、ほかは粒
      if (G.sort === 'sand') for (let i = 0; i < 5; i++) arc(-.86 + i * .19, G.vein[1] * .5, .12, S.in(2, 5), alpha(i % 2 ? '#96685f' : '#f3e2c6', hot ? .12 : .42)); else for (let i = 0; i < G.veins; i++) { const y = G.vein[0] + i * .2; arc(y, G.vein[1], G.vein[3], G.vein[2] * (i ? .45 : 1) + 1.8, alpha(at(cols, 1.8), .5)); arc(y, G.vein[1], G.vein[3], G.vein[2] * (i ? .45 : 1), hot ? cols[4] : mix(at(cols, 5), '#ffffff', .35)); }
      if (lod && G.sort === 'granite') for (const [v, n, z] of [[1, 34, 1.1], [5, 26, 1], [2, 22, 1.5]]) { c.fillStyle = alpha(at(cols, v), .6); c.beginPath(); for (let i = 0; i < n; i++) { const a = S() * TAU, d = sqrt(S()), x = cos(a) * w * .5 * d, y = cy + sin(a) * h * .5 * d, k = S.in(.5, 1.2) * z; c.moveTo(x + k, y); c.lineTo(x + k * .2, y + k * .6); c.lineTo(x - k * .8, y + k * .2); c.lineTo(x - k * .2, y - k * .6); c.closePath(); } c.fill(); }
      // 丸みの影：境目のある2段。下側は地面の色を受ける
      const crescent = (dx, dy, k, col) => { c.fillStyle = col; c.beginPath(); c.rect(-80, -100, 160, 160); c.save(); c.translate(dx, dy + cy * (1 - k)); c.scale(k, k); smooth(c, loop.slice().reverse()); c.restore(); c.fill('evenodd'); };
      crescent(-w * .1, -h * .15, .97, alpha(cols[1], .55)); crescent(-w * .05, -h * .085, 1, alpha(cols[0], .5)); if (lod) { c.strokeStyle = alpha(mix(cols[3], up ? '#9fc4d8' : '#c8a77f', .5), .7); c.lineWidth = 1.5; c.beginPath(); loop.slice(4, 15).forEach((p, i) => { const x = p[0] * .94, y = cy + (p[1] - cy) * .93; i ? c.lineTo(x, y) : c.moveTo(x, y); }); c.stroke(); }
      // 縁の欠け。小さな平らな面
      if (lod) G.chips.forEach((k, i) => { const T = rng(G.seed + i, 234), j = (floor(k.t / TAU * loop.length) + loop.length * 2) % loop.length, p = loop[j], a = atan2(p[1] - cy, p[0]); chip(c, { x: p[0] * .985, y: cy + (p[1] - cy) * .985, r: k.r * .75, a }, cols, T); });
      if (lod > 1) { for (const [v, n, z] of [[1, 20, .7], [5, 16, .55]]) { c.fillStyle = alpha(at(cols, v), v > 4 ? .8 : .5); c.beginPath(); for (let i = 0; i < n * mag; i++) { const a = R() * TAU, d = sqrt(R()) * .92, x = cos(a) * w * .5 * d, y = cy + sin(a) * h * .5 * d, k = R.in(.4, 1) * z / sqrt(mag); c.moveTo(x + k, y); c.ellipse(x, y, k, k * .75, 0, 0, TAU); } c.fill(); } }
      if (mag > 1.3 && lod) { // 大きくなると見えてくる肌
        const T = rng(G.seed, 235); for (let i = 0; i < 12; i++) { const x = T.pm(w * .4), y = cy + T.pm(h * .4), r = T.in(.9, 2.4); el(c, x, y, r, r * .62, alpha(cols[1], .5)); el(c, x + .3, y + .45, r * .8, r * .4, alpha(cols[5], .7)); } c.fillStyle = alpha(cols[0], .55); c.beginPath(); for (let i = 0; i < 10; i++) { const x = T.pm(w * .4), y = cy + T.pm(h * .38), l = T.in(4, 11); sliver(c, x, y, x + l, y + l * T.pm(.4), .5, T.pm(1)); } c.fill(); if (!hot) lichen(c, { big: [{ c: [-G.side * w * .2, cy + h * .1] }] }, T); }
      if (G.moss !== null && !hot && lod) A.moss(c, rng(G.seed, 236), G.moss * w * .5, cy - h * .42, w * .17, h * .1, lod, tone(PALETTE.moss, role, o.haze, o.fade), .8);
      { const x = -w * .2, y = cy - h * .24, k = c.createRadialGradient(x, y, 0, x, y, w * .2); k.addColorStop(0, alpha('#fffaf0', hot ? .2 : .62)); k.addColorStop(1, alpha('#fffaf0', 0)); c.fillStyle = k; c.fillRect(-60, -90, 120, 100); } if (lod) { c.fillStyle = alpha('#fffdf4', hot ? .25 : .7); c.beginPath(); sliver(c, -w * .35, cy - h * .06, -w * .2, cy - h * .3, 1.2, -1.6); c.fill(); }
      if (hurt) A.paintFissure(c, G.crack || (G.crack = A.fissure(rng(G.seed, 237), G.side * -5, -h + 5, G.side * 7, 4, 3)), cols, lod);
      if (hot) { const k = c.createRadialGradient(0, cy + h * .3, 1, 0, cy + h * .1, w * .62); k.addColorStop(0, '#ffc35ad0'); k.addColorStop(.5, '#ff6a2a80'); k.addColorStop(1, '#ff4a2000'); c.fillStyle = k; c.fillRect(-60, -90, 120, 120); }
      if (up) { c.fillStyle = lin(c, 0, cy + h * .12, 0, 6, alpha(cols[0], 0), alpha(cols[0], .6)); c.fillRect(-60, cy, 120, h); } else { c.fillStyle = lin(c, 0, -12, 0, 4, alpha(cols[0], 0), alpha(cols[0], .72)); c.fillRect(-60, -12, 120, 20); }
    });
    c.restore();
    if (up) underside(c, loop, w * .33, rng(G.seed, 238), lod, hot, 5); else A.skirt(c, rng(G.seed, 239), w * .96, { ...o, lod, role, up, mag, grass: hot ? false : o.grass });
  }
  A.kinds.stone = { ...O.stone, shape: stoneShape, draw: stoneDraw, box: G => G.box, MAKE, seeds: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10] };
  A.parts.underside = underside;
})(ObjectArt);
