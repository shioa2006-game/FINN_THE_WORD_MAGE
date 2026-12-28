/* 広葉樹の育て方（Phase 3.0-D）。
   3.0-B は「茂る範囲」を先に撒いて枝を伸ばしたため、番号によっては葉の塊が枝から離れて見えた。
   ここでは順番を逆にする。
     1. 幹を立てる  2. 葉の塊を、必ず前に置いた塊と重ねて足す  3. 塊ごとに、幹から太い枝を1本通す
     4. 枝の先に小枝を分け、小枝の先に葉の房を付ける
   塊どうしが重なり、どの塊にも枝が届くことを作り方そのもので保証する（audit で確かめられる）。
   幹・根もと・葉の塗りは 3.0-B の draw をそのまま使う。 */
(A => {
  'use strict';
  const { rng, clamp, lerp, mix, alpha, PALETTE, LINE, pathOf, fill, stroke, clip, sliver, TAU, memo } = A, old = A.old.tree;
  const { sin, cos, PI, max, min, hypot, sqrt, floor, atan2, abs, pow, round } = Math;
  const STEP = 8.5, JOIN = .74; // JOIN：重なりの深さ。1 で縁どうしが触れるだけ、小さいほど深く重なる
  // 2つの塊の離れぐあい。1 なら縁が触れるだけ
  const apart = (p, q) => hypot((p.x - q.x) / (p.a + q.a), (p.y - q.y) / (p.b + q.b));
  const nearest = (l, list) => list.reduce((s, q) => { const d = apart(l, q); return d < s.d ? { d, q } : s; }, { d: 9, q: null });

  function crown(T, base, cx, cy, rx, ry, R) {
    const lobes = [{ x: cx - T.side * rx * .15, y: cy + ry * .04, z: .05, a: rx * R.in(.54, .62), b: ry * R.in(.56, .66), k: 0 }], n = T.lobes, off = R() * TAU, slim = T.form === 'slim' ? 1.3 : 1;
    const seat = (l, J = JOIN) => { const { d, q } = nearest(l, lobes); if (d > J) { const t = J / d; l.x = q.x + (l.x - q.x) * t; l.y = q.y + (l.y - q.y) * t; } l.y = max(l.y, base + l.b * .42); const e = nearest(l, lobes); if (e.d > JOIN) { l.a *= e.d / JOIN; l.b *= e.d / JOIN; } l.k = lobes.length; lobes.push(l); };
    for (let i = 0; i < n; i++) {
      const t = off + (i + R.pm(.26)) / n * TAU, big = i % 3 === 0, s = big ? R.in(.42, .54) : R.in(.32, .43), bias = 1 + T.side * 1.4 * cos(t), a = rx * s * slim * lerp(1, bias, .4), b = ry * s * R.in(.76, 1);
      seat({ x: cx + cos(t) * max(rx * .3, rx * bias - a * .82), y: cy + sin(t) * (ry - b * .82) * (sin(t) < 0 ? .86 : 1), z: (i % 2 ? 1 : -1) * R.in(.16, .6) + max(0, sin(t)) * .3, a, b });
    }
    // 輪郭をくずす小さな塊。大きな塊の外寄りに半分かけて置く
    for (let i = 0, m = 2 + floor(R() * 3); i < m; i++) { const p = lobes[1 + floor(R() * n)], t = atan2((p.y - cy) / ry, (p.x - cx) / rx) + R.pm(.8), a = max(17, p.a * R.in(.42, .58)), b = max(14, p.b * R.in(.42, .56)); seat({ x: p.x + cos(t) * p.a * .92, y: p.y + sin(t) * p.b * .92, z: p.z + .1, a, b, small: 1 }, .62); }
    return lobes;
  }

  function grow(seed, o) {
    const T = old.traits(seed, o), R = rng(seed, 22), base = T.clear * T.h, cx = (T.lean * .75 + T.side * .5) * T.w * .5 + T.lean * T.h * .5, cy = (base + T.h) / 2 + T.h * .02, rx = T.w / 2, ry = (T.h - base) / 2;
    const lobes = crown(T, base, cx, cy, rx, ry, R), nodes = [], limbs = [], node = (x, y, z, r) => { const n = { x, y, z, r, i: nodes.length }; nodes.push(n); return n; };
    // 幹：傾きと弓なりを持って、中央の塊の上のほうまで通る
    const L0 = lobes[0], tx = L0.x + R.pm(L0.a * .2), ty = L0.y + L0.b * .35, steps = max(4, round(base * .98 / STEP)), all = max(steps + 5, round(ty / STEP));
    const spine = u => [tx * (T.lean * tx > 0 ? pow(u, 1.25) : pow(u, 1.6)) + T.bow * T.h * sin(u * PI * T.curl) * (1 - u * .3), ty * u], root = [];
    for (let i = 0; i <= all; i++) { const [x, y] = spine(i / all), u = min(1, i / steps), v = clamp((i - steps) / (all - steps), 0, 1); root.push(node(x, y, 0, i <= steps ? lerp(T.trunk * 1.12, T.trunk * .84, pow(u, .8)) + T.trunk * .55 * pow(1 - u, 5) : lerp(T.trunk * .84, 1.8, pow(v, .85)))); }
    limbs.push({ line: root, z: 0, root: true, r: root[0].r });
    const at = y => root[clamp(round(y / ty * all), 1, all - 1)], big = max(...lobes.map(l => l.a * l.b)), sum = sqrt(big);
    // 太い枝：幹の分かれ目から、塊の中心を越えたところまで。はじめ横へ出て、だんだん上を向く
    const reach = l => {
      const dx = l.x - at(l.y).x, rise = abs(dx) * R.in(.5, .85) + l.b * .25, from = at(clamp(l.y - rise, base * R.in(.74, .92), ty * .9)), r0 = min(from.r * .8, max(2.3, T.trunk * .66 * pow(sqrt(l.a * l.b) / sum, .85))), ex = l.x + (l.x - from.x) * .12, ey = l.y + l.b * .22, len = hypot(ex - from.x, ey - from.y), n = max(4, round(len / STEP)), sag = min(16, len * .14) * (abs(dx) > 14 ? 1 : .2), wob = R.pm(len * .05), line = [from];
      for (let i = 1; i <= n; i++) { const u = i / n; line.push(node(lerp(from.x, ex, u) + wob * sin(u * PI * 2), lerp(from.y, ey, u) - sag * sin(u * PI) * (1 - u * .4), l.z * min(1, u * 1.5), lerp(r0, 1.7, pow(u, .75)))); }
      line[0] = { ...from, r: r0 }; l.limb = line; limbs.push({ line, z: l.z * .6, root: false, r: r0 }); l.from = from;
    };
    lobes.slice(1).forEach(l => {
      // 小さな塊は、となりの塊の枝から分かれる
      if (l.small) { const p = nearest(l, lobes.filter(q => q.limb && q !== l)).q, s = p.limb[floor(p.limb.length * .55)], n = max(3, round(hypot(l.x - s.x, l.y - s.y) / STEP)), r0 = min(3, s.r * .8), line = [{ ...s, r: r0 }]; for (let i = 1; i <= n; i++) { const u = i / n; line.push(node(lerp(s.x, l.x, u), lerp(s.y, l.y, u) + sin(u * PI) * 3, l.z, lerp(r0, 1.5, u))); } l.limb = line; limbs.push({ line, z: l.z * .6, root: false, r: r0 }); l.from = s; } else reach(l);
    });
    L0.limb = root.slice(steps); L0.from = root[steps];

    // 葉の房：塊ごとに、すき間なく置く。小枝が枝から房の中へ入る
    const rc = clamp(sqrt(rx * ry) * .2, 16, 27) * T.tuft, tufts = [];
    lobes.forEach(l => {
      const own = [], r0 = min(rc, min(l.a, l.b) * .72), ka = max(.1, 1 - r0 * .62 / l.a), kb = max(.1, 1 - r0 * .55 / l.b), put = (px, py) => { if (own.some(t => hypot(t.lx - px, (t.ly - py) * 1.15) < r0 * .74)) return; own.push({ lx: px, ly: py }); };
      const m = max(5, round((l.a + l.b) * PI * .85 / (r0 * .95))), f = R() * TAU; for (let i = 0; i < m; i++) { const t = f + (i + R.pm(.25)) / m * TAU, k = R.in(.88, 1.06); put(cos(t) * l.a * ka * k, sin(t) * l.b * kb * k); } for (let i = 0; i < 90; i++) { const t = R() * TAU, k = sqrt(R()); put(cos(t) * l.a * ka * k, sin(t) * l.b * kb * k); }
      own.forEach(t => {
        const x = l.x + t.lx, y = l.y + t.ly, nx = (x - cx) / rx, ny = (y - cy) / ry, mx = t.lx / l.a, my = t.ly / l.b, light = clamp((-nx * .5 + ny * .74) * .62 + (-mx * .5 + my * .86) * .62 + l.z * .34 + .02, -1.15, 1.15), r = r0 * R.in(.86, 1.14) * (hypot(nx, ny) > .85 ? .92 : 1);
        tufts.push({ x, y, z: l.z, l: l.k, r, light, rim: hypot(nx, ny), size: T.leaf * R.in(.92, 1.1), n: floor(r * r / 7.6 * T.dense * (8.4 / T.leaf)), squash: R.in(.74, .88), warm: R.pm(1) });
      });
      // 小枝：塊の下のほうに、見えるものだけ
      own.filter(t => t.ly < l.b * .1).slice(0, 4).forEach(t => { const s = l.limb[floor(l.limb.length * R.in(.55, .85))], ex = l.x + t.lx * .9, ey = l.y + t.ly * .7, n = 3, line = [{ ...s, r: min(2.2, s.r * .8) }]; for (let i = 1; i <= n; i++) { const u = i / n; line.push(node(lerp(s.x, ex, u), lerp(s.y, ey, u) + sin(u * PI) * 2.5, l.z, lerp(line[0].r, 1.4, u))); } limbs.push({ line, z: l.z * .6 - .02, root: false, r: line[0].r }); });
    });
    // 念のため：房の群れが分かれていたら、いちばん近い2つの間に房を足して必ずつなぐ
    for (let g = 0; g < 12; g++) { const id = groups(tufts); if (new Set(id).size < 2) break; let m = { d: 1e9 }; tufts.forEach((a, i) => tufts.forEach((b, j) => { if (j < i && id[i] !== id[j]) { const d = hypot(a.x - b.x, a.y - b.y); if (d < m.d) m = { d, a, b }; } })); const { a, b } = m, k = a.l === 0 ? b : a; tufts.push({ ...k, x: (a.x + b.x) / 2, y: (a.y + b.y) / 2, r: max(a.r, b.r), n: max(a.n, b.n) }); }
    // 奥の塊から手前へ。塊の中では、下の房ほど後に描いて明るい上側を見せる
    tufts.sort((a, b) => (a.z * 3 - a.y / T.h) - (b.z * 3 - b.y / T.h));
    tufts.forEach((t, i) => {
      const q = rng(seed * 131 + i, 23), cover = lobes.reduce((s, l) => s + (l.k !== t.l && l.z >= t.z - .1 && l.y > t.y + l.b * .5 && abs(l.x - t.x) < l.a * .85 && l.y - l.b < t.y + t.r * 1.2 ? .3 : 0), 0);
      t.light -= min(.5, cover); t.leaves = A.cluster(q, { ...t, y: -t.y }); t.leaves.forEach(f => { f.skip = q() < .45; f.mark = q() < .4; });
    });
    // 塊の芯。塊の中に向こうが透ける穴を作らない
    tufts.forEach(t => { const l = lobes[t.l]; if (t.z < -.12) { t.light -= .22; if (t.y > l.y - l.b * .3) t.z = -.1; } }); // 奥の塊：下のほうだけ枝の後ろに置き、枝が葉の中へ入っていくように見せる
    const cores = lobes.map(l => ({ x: l.x, y: l.y, z: l.z, l: l.k, r: l.a * .93, squash: l.b / l.a, light: -.6, n: l.k, warm: 0, size: 1, leaves: [], core: 1 })), list = []; lobes.slice().sort((a, b) => a.z - b.z).forEach(l => { list.push(cores[l.k]); tufts.forEach(t => { if (t.l === l.k) list.push(t); }); });
    let x0 = 0, x1 = 0, top = 0; tufts.forEach(t => t.leaves.forEach(f => { const x = f.x + cos(f.a) * f.l * 1.25, y = f.y + sin(f.a) * f.l * 1.25; x0 = min(x0, f.x, x); x1 = max(x1, f.x, x); top = min(top, f.y, y); }));
    const pad = max(T.w * .5, T.trunk * 3.4), q = rng(seed, 24)(), mark = q < .2 ? 'hollow' : q < .42 ? 'ivy' : q < .56 ? 'shelf' : q < .72 ? 'stub' : '';
    return { T, nodes, limbs, lobes, tufts: list, base, cx, cy, rx, ry, steps, mark, at, box: { x0: min(-pad, x0) - 4, x1: max(pad, x1) + 4, y0: top - 6, y1: 20 }, anchors: { top: [cx, -T.h], trunk: [at(base * .5).x, -base * .5] } };
  }

  /* 樹冠が1つにつながっているか、どの塊にも枝が届いているかを調べる。
     3.0-B の形（塊の情報がない）も、房どうしの重なりだけで同じように数えられる */
  function groups(t) { const up = t.map((_, i) => i), find = i => up[i] === i ? i : (up[i] = find(up[i])); for (let i = 0; i < t.length; i++) for (let j = 0; j < i; j++) if (hypot(t[i].x - t[j].x, (t[i].y - t[j].y) * 1.18) < (t[i].r + t[j].r) * .8) up[find(i)] = find(j); return t.map((_, i) => find(i)); }
  function audit(G) {
    const t = G.tufts.filter(k => !k.core), id = groups(t), find = i => id[i];
    // 房の中に、描かれる太さ（半径1.35超）の枝が通っているか
    const seen = G.limbs.filter(l => l.root || l.r > 1.35).flatMap(l => l.line), bare = new Map(); t.forEach((k, i) => { const g = find(i), hit = seen.some(p => hypot(p.x - k.x, p.y - k.y) < k.r); bare.set(g, (bare.get(g) || false) || hit); });
    return { groups: bare.size, bare: [...bare.values()].filter(v => !v).length, loose: G.lobes ? G.lobes.slice(1).filter(l => nearest(l, G.lobes.filter(q => q !== l)).d > .8).length : null, limbs: G.lobes ? G.lobes.filter(l => { const e = l.limb[l.limb.length - 1]; return hypot((e.x - l.x) / l.a, (e.y - l.y) / l.b) > 1; }).length : null };
  }

  // ---- 幹の個性 ---- 3.0-B の幹の上に描き足す
  function feature(c, G, o) {
    const lod = o.lod ?? 2, { T } = G, R = rng(T.seed, 25), far = h => o.far ? mix(h, o.haze || '#a9c9cf', o.far) : h, wood = PALETTE.bark.map(far), y = G.base * R.in(.46, .62), n = G.at(y), s = R.sign(), w = T.trunk; if (!lod || !G.mark) return;
    c.save();
    if (G.mark === 'hollow') { const x = n.x + s * w * .18, a = w * .36, b = w * .62; c.translate(x, -y); c.rotate(R.pm(.15)); [[1.5, 1.42, wood[1]], [1.32, 1.3, wood[4]], [1.12, 1.14, wood[2]], [.92, 1, wood[0]]].forEach(([k, j, h], i) => { fill(c, pathOf(p => p.ellipse(i === 1 ? -a * .08 : 0, i === 1 ? -a * .1 : 0, a * k, b * j, 0, 0, TAU)), h); }); fill(c, pathOf(p => p.ellipse(a * .1, b * .1, a * .66, b * .78, 0, 0, TAU)), far('#170f1e')); if (lod > 1) { c.fillStyle = alpha(wood[0], .8); c.beginPath(); for (let i = 0; i < 9; i++) { const t = R() * TAU; sliver(c, cos(t) * a * 1.15, sin(t) * b * 1.1, cos(t) * a * 1.5, sin(t) * b * 1.5, .6); } c.fill(); } }
    else if (G.mark === 'shelf') { for (let i = 0; i < 3; i++) { const k = G.base * (.3 + i * .14) + R.pm(4), p = G.at(k), r = w * R.in(.42, .62) * (1 - i * .13), x = p.x + s * p.r * .82; c.save(); c.translate(x, -k); c.scale(s, 1); const cap = pathOf(q => { q.moveTo(-r * .3, 0); q.bezierCurveTo(0, -r * .7, r * .95, -r * .55, r * 1.1, 0); q.quadraticCurveTo(r * .4, r * .32, -r * .3, 0); }); stroke(c, cap, far(LINE.bark), 1.5); fill(c, cap, far('#d98a4e')); clip(c, cap, () => { c.fillStyle = far('#f3c98a'); c.beginPath(); c.ellipse(r * .5, r * .1, r * .85, r * .22, -.06, 0, TAU); c.fill(); c.fillStyle = far('#a5553a'); c.beginPath(); c.ellipse(r * .25, -r * .42, r * .6, r * .16, .15, 0, TAU); c.fill(); }); c.restore(); } }
    else if (G.mark === 'stub') { const k = G.base * R.in(.55, .72), p = G.at(k), r = w * .34, x = p.x + s * p.r * .7, q = [[x - s * r * .6, -k + r * .3, r * 1.25], [x + s * w * .55, -k - w * .28, r * .95], [x + s * w * 1.05, -k - w * .75, r * .82]]; stroke(c, A.limbPath(q), far(LINE.bark), 1.6); A.bark(c, q, wood, R, { lod }); const e = q[2]; c.translate(e[0], e[1]); c.rotate(atan2(q[2][1] - q[1][1], q[2][0] - q[1][0])); const cut = pathOf(z => z.ellipse(0, 0, r * .34, r * .86, 0, 0, TAU)); stroke(c, cut, far(LINE.bark), 1.2); fill(c, cut, far(PALETTE.wood[3])); fill(c, pathOf(z => z.ellipse(.3, .5, r * .16, r * .42, 0, 0, TAU)), far(PALETTE.wood[1])); }
    else { // つた：根もとから幹の片側を巻いて上がる
      const cols = PALETTE.green.map((h, i) => far(mix(h, '#2f7a6a', .28))), top = G.base * R.in(.7, .95), n2 = 34, list = []; for (let i = 0; i < n2; i++) { const u = i / n2, k = u * top + R.pm(4), p = G.at(max(6, k)), a = sin(u * 4.4 + s) * .75 + s * .2, x = p.x + p.r * clamp(a + R.pm(.35), -1.08, 1.08); list.push({ x, y: -k, a: PI / 2 + R.pm(1.1), l: lerp(8.5, 5.5, u) * R.in(.8, 1.15), v: 2.4 - (x - p.x) / p.r * 1.1 + R.pm(.8), edge: 0, mark: R() < .3 }); }
      c.strokeStyle = cols[0]; c.lineWidth = 1.7; c.lineCap = 'round'; c.beginPath(); for (let i = 0; i <= 10; i++) { const u = i / 10, p = G.at(max(4, u * top)), x = p.x + p.r * (sin(u * 4.4 + s) * .75 + s * .2) * .9; i ? c.lineTo(x, -u * top) : c.moveTo(x, 2); } c.stroke(); list.forEach(f => { c.fillStyle = alpha(cols[0], .6); c.beginPath(); A.leaf(c, f.x + 1.2, f.y + 1.6, f.a, f.l, .52); c.fill(); }); A.paintLeaves(c, list, cols, lod, .52);
    }
    c.restore();
  }
  A.kinds.tree = { ...old, shape: (() => { const m = new Map(); return (seed, o = {}) => { const k = seed + (o.form || ''); if (!m.has(k)) { if (m.size > 60) m.delete(m.keys().next().value); m.set(k, grow(seed, o)); } return m.get(k); }; })(), draw: (c, G, o = {}) => { old.draw(c, G, o); feature(c, G, o); }, audit, box: G => G.box, seeds: [45, 15, 81, 1, 2, 3, 4, 5, 6, 7, 8, 9] };
})(ObjectArt);
