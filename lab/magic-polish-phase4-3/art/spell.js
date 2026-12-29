/* 発動と飛翔。杖の先で字を画の順に結び、言葉の性質をまとった光になって飛び、相手にしみこむ。
   長さは本編の 10 区間（1区間 42 ミリ秒）のまま。区間のあいだは時刻で補うので、なめらかに動く。
   K.trail(c, line, x, y, t)  発射中の1コマ。x,y は杖の先（舞台の座標）
   K.arrive(line, t)          着いたとき。字がしみこむ絵と、体の縁の光を始める
   K.fate(e, how)             直前に着いた字の行方。'bounce' はじかれる、'pass' 素通りして消える、'crumble' くずれる */
(K => {
  'use strict';
  const { A, INK, hash: H } = K, { lerp, clamp } = A, { sin, cos, PI, max, min, floor, hypot, atan2, abs } = Math, TAU = PI * 2;
  // ---- 字を画の順に書く ---- 24×24 の升目の字形を、点の並びに直して持つ
  const books = {};
  const strokes = w => books[w] ||= (() => { const list = HV.WORDS[w].glyph.split(/(?=M)/).map(d => { const p = document.createElementNS('http://www.w3.org/2000/svg', 'path'); p.setAttribute('d', d); const len = p.getTotalLength(), n = max(2, Math.ceil(len / 1.5)), q = []; for (let i = 0; i <= n; i++) { const a = p.getPointAtLength(len * i / n); q.push([a.x - 12, a.y - 12]); } return { q, len }; }); return { list, len: list.reduce((a, s) => a + s.len, 0) }; })();
  K.write = (c, w, x, y, size, u = 1, { col, core = '#ffffff', edge = '#2f2048', a = 1, rot = 0, lw = 2.5 } = {}) => {
    if (a <= .02 || u <= 0) return; const g = strokes(w); let left = g.len * min(1, u); c.save(); c.globalAlpha *= a; c.translate(x, y); c.rotate(rot); c.scale(size / 24, size / 24); c.lineCap = c.lineJoin = 'round'; c.beginPath(); let tip = null;
    for (const s of g.list) { if (left <= 0) break; const n = min(s.q.length - 1, left / s.len * (s.q.length - 1)), k = floor(n); c.moveTo(s.q[0][0], s.q[0][1]); for (let i = 1; i <= k; i++) c.lineTo(s.q[i][0], s.q[i][1]); tip = s.q[k]; if (n > k) { tip = [lerp(s.q[k][0], s.q[k + 1][0], n - k), lerp(s.q[k][1], s.q[k + 1][1], n - k)]; c.lineTo(tip[0], tip[1]); } left -= s.len; }
    if (edge) { c.strokeStyle = edge; c.lineWidth = lw * 2.1; c.globalAlpha *= .8; c.stroke(); c.globalAlpha /= .8; } c.strokeStyle = col; c.lineWidth = lw * 1.25; c.stroke(); c.strokeStyle = core; c.lineWidth = lw * .55; c.stroke(); c.restore(); return tip && [x + tip[0] * size / 24, y + tip[1] * size / 24];
  };
  /* ---- 言葉ごとの粒 ---- 飛んだあとに残る。(c, x, y, r, i, u) r は大きさ、i は番号、u は 0（生まれた）〜1（消える） */
  const dot = (c, x, y, r, col) => { c.fillStyle = col; c.beginPath(); c.arc(x, y, max(.1, r), 0, 7); c.fill(); };
  K.GRAIN = {
    ruf: (c, x, y, r, i, u) => { const s = i % 2 ? 1 : -1, q = []; for (let k = 0; k <= 8; k++) { const g = k / 8 * 4.6 + u * 3; q.push([x + s * cos(g) * r * (1.5 - k * .13), y - u * r * 2 + sin(g) * r * (1 - k * .09)]); } K.ribbon(c, q, r * .55, '#dffff6'); },
    ig: (c, x, y, r, i, u) => K.flame(c, x, y + r, r * 1.5, r * 3 * (1 - u * .6), i + u * 2, i, 0, 1 - u, { still: 1, bare: 1 }),
    ak: (c, x, y, r, i, u) => K.drop(c, x, y + u * u * r * 6, r * .85 * (1 - u * .4), 1, 0, 1.2),
    gran: (c, x, y, r, i, u) => { c.strokeStyle = i % 2 ? '#f6dcff' : '#d99bf5'; c.lineWidth = r * .34 * (1 - u); c.beginPath(); c.arc(x, y, r * (.5 + u * 2.4), 0, 7); c.stroke(); },
    som: (c, x, y, r, i, u) => i % 3 ? (K.glow(c, x, y + u * r, r * 1.6, '#c9c2ff', .8), dot(c, x, y + u * r, r * .3, '#ffffff')) : K.moon(c, x, y + u * r, r * 1.05, -.4),
    sil: (c, x, y, r, i, u) => K.leaf(c, x + sin(u * 5 + i) * r, y + u * r * 2.4, r * 1.35, i * 2.1 + u * 3, 1, i % 2),
    tera: (c, x, y, r, i, u) => K.chip(c, x, y + u * u * r * 5, r * .95, i, u * 3 + i, ['#efdcc0', '#c19c78', '#6e5040']),
    sana: (c, x, y, r, i, u) => K.plus(c, x, y - u * r * 2, r * (1 - u * .5), i % 2 ? '#ffffff' : '#ffd3e0'),
    vel: (c, x, y, r, i, u, dx = 1, dy = 0) => { const l = r * (4.4 - u * 2), o = (H(i) - .5) * r * 3; K.ribbon(c, [[x - dx * l - dy * o, y - dy * l + dx * o], [x - dx * l * .5 - dy * o, y - dy * l * .5 + dx * o], [x - dy * o, y + dx * o]], r * .4, '#eaffff', 0, .3); },
    lumi: (c, x, y, r, i, u) => K.star(c, x, y - u * r, r * 1.7 * sin((1 - u) * PI * .5 + .01), '#fffbe0', i, .15),
    ami: (c, x, y, r, i, u) => K.heart(c, x, y - u * r * 1.6, r * .8 * (1 - u * .4), i % 2 ? '#ffb0a0' : '#ffd9a4', sin(i + u * 3) * .3),
    tor: (c, x, y, r, i, u) => { const a = H(i) * TAU; K.zap(c, [[x - cos(a) * r * 1.8, y - sin(a) * r * 1.8], [x, y], [x + cos(a) * r * 1.8, y + sin(a) * r * 1.8]], r * .16, r * .5, i + floor(u * 3), 1); },
    vita: (c, x, y, r, i, u) => { K.glow(c, x, y, r * (1.4 + u * 1.6), '#ff9cc8', .8); dot(c, x, y, r * .42 * (1 - u * .5), '#fff2f8'); },
    nil: (c, x, y, r, i, u) => { K.V.puff(c, x, y, r * (1.2 + u * 1.6), .7, '#3a3a78'); dot(c, x, y, r * .26 * (1 - u), '#e2e6ff'); }
  };
  // 小さな形
  const MOON = A.pathOf(p => { p.arc(0, 0, 1, .9, 5.1); p.arc(-.1, -.36, .82, 4.5, 1.25, true); p.closePath(); });
  K.moon = (c, x, y, r, rot = 0, col = '#fff6cf', edge = '#6a60c4') => { c.save(); c.translate(x, y); c.rotate(rot); c.scale(r, r); c.lineJoin = 'round'; c.strokeStyle = edge; c.lineWidth = .3; c.stroke(MOON); c.fillStyle = col; c.fill(MOON); c.restore(); };
  K.chip = (c, x, y, r, i, rot, [hi, mid, lo], slim = 1) => { c.save(); c.translate(x, y); c.rotate(rot); c.scale(r / slim ** .4, r * slim ** .6); const n = 5, p = []; for (let k = 0; k < n; k++) { const g = k / n * TAU, d = .72 + .42 * H(i * 5 + k); p.push([cos(g) * d, sin(g) * d]); } const go = q => { c.beginPath(); q.forEach(([a, b], j) => c[j ? 'lineTo' : 'moveTo'](a, b)); c.closePath(); }; go(p); c.lineJoin = 'round'; c.strokeStyle = lo; c.lineWidth = .26; c.stroke(); c.fillStyle = mid; c.fill(); go([p[2], p[3], p[4], [.08, .06]]); c.fillStyle = hi; c.fill(); c.restore(); };
  K.plus = (c, x, y, r, col) => { c.strokeStyle = 'rgba(190,64,112,.55)'; c.lineCap = 'round'; c.lineWidth = r * .95; const go = () => { c.beginPath(); c.moveTo(x - r * .7, y); c.lineTo(x + r * .7, y); c.moveTo(x, y - r * .7); c.lineTo(x, y + r * .7); c.stroke(); }; go(); c.strokeStyle = col; c.lineWidth = r * .55; go(); };

  // ---- 飛んでいく ----
  const WRITE = .36, FLY = .3; // 字を書き終えるところと、飛び始めるところ（全体を1とした割合）
  const body = e => { const b = HV.stage.body(e); return b; };
  function route(line, x, y) { // 杖の先から体のまんなかまで。人数が多いときは、途中まで1本にまとめる
    const many = line.targets.length > 3, all = line.targets.map(e => { const b = HV.objects?.impact(e) || body(e); return [b.cx, b.cy]; }); if (!all.length) return [];
    const mx = all.reduce((a, q) => a + q[0], 0) / all.length, my = all.reduce((a, q) => a + q[1], 0) / all.length, hub = many ? [lerp(x, mx, .34), lerp(y, my, .34) - 74] : null;
    // 飛び始めに一度だけ測る。途中に人がいれば、顔と重ならない方へ弧を曲げる。
    const faces = [];
    for (const e of HV.world.ents) {
      if (e.gone || e.s.hid || !e._inverse || !e.d.person) continue;
      const eye = K.mind(e, HV.stage.t).eyes;
      if (eye) faces.push(e._inverse.inverse().transformPoint(eye));
    }
    // 全体魔法は束から分かれたあとの枝も、実際の軌道で比べる。
    const path = (X, Y, arc) => m => {
      const a = lerp(x, X, m), b = lerp(y, Y, m) - sin(m * PI) * arc;
      if (!hub || m >= .62) return [a, b];
      const u = min(1, m / .34), k = K.smooth(clamp((m - .12) / .5, 0, 1));
      return [lerp(lerp(x, hub[0], u), a, k), lerp(lerp(y, hub[1], u), b, k)];
    };
    return all.map(([X, Y], j) => {
      const arc = min(150, 56 + abs(X - x) * .1 + j % 3 * 14);
      if (!faces.length) return path(X, Y, arc);
      let best, score = Infinity;
      for (const height of [arc, 0, -arc * .74, arc * 1.5]) {
        const candidate = path(X, Y, height);
        let cost = 0;
        for (let i = 1; i < 20; i++) {
          const [a, b] = candidate(i / 20);
          for (const f of faces) cost += max(0, 46 ** 2 - (a-f.x)**2 - (b-f.y)**2);
          cost += max(0, b - 630, 50 - b) ** 2;
        }
        if (cost < score) { score = cost; best = candidate; }
        if (!score) break;
      }
      return best;
    });
  }
  function comet(c, line, path, j, m0, m, t, a, head) { // 光の尾と粒。m0〜m がいま見えている区間
    const [hi, mid, , edge] = INK[line.w], crowd = line.targets.length > 6, q = [], n = crowd ? 6 : 12; for (let i = 0; i <= n; i++) q.push(path(lerp(m0, m, i / n)));
    const o = c.globalAlpha; c.globalAlpha = o * a * (crowd ? .54 : 1); K.ribbon(c, q, crowd ? 9 : 22, K.A.alpha(edge, .34), 0, .7); K.ribbon(c, q, crowd ? 6 : 15, mid, 0, .8); K.ribbon(c, q, crowd ? 2.7 : 6.4, hi, 0, .9);
    const grain = K.GRAIN[line.w], N = crowd ? 5 : 11; if (grain) for (let i = 1; i < N; i++) { const k = i / N, age = (m - k) / .55; if (age <= 0 || age >= 1 || K.calm() && i % 2) continue; const [x, y] = path(k), [x1, y1] = path(k + .02), d = hypot(x1 - x, y1 - y) || 1, side = (H(i * 3 + j) - .5) * (crowd ? 14 : 30); c.globalAlpha = o * a * min(1, (1 - age) * 1.8); grain(c, x - (y1 - y) / d * side, y + (x1 - x) / d * side, (crowd ? 4.4 : 7.4) * (.7 + .6 * H(i + 2)), i + j * 7, age, (x1 - x) / d, (y1 - y) / d); }
    c.globalAlpha = o; if (head) { const [x, y] = path(m), s = crowd ? 24 : lerp(48, 40, m); K.glow(c, x, y, s * 1.35, mid, .85 * a); K.glow(c, x, y, s * .8, hi, .8 * a); K.write(c, line.w, x, y, s, 1, { col: mid, edge, a, rot: line.neg ? PI : sin(t * 9) * .1 }); }
  }
  const NON = INK.non;
  K.trail = (c, line, x, y, t) => {
    const calm = K.calm(), step = line.step || .042, u = clamp(line.u + clamp((t - line.at) / step, 0, 1) * .1, 0, 1), [hi, mid, low, edge] = INK[line.w], s = HV.speed || 1; line.x = x; line.y = y; c.save(); c.lineCap = c.lineJoin = 'round';
    // ためる：まわりの光が杖の先へ集まり、字が画の順に現れる
    const gather = clamp(u / WRITE, 0, 1), go = K.smooth(clamp((u - FLY) / (1 - FLY), 0, 1)), stay = 1 - clamp((u - WRITE) / .16, 0, 1), X = x, Y = y, r = 30 + 8 * gather;
    if (stay > 0) {
      K.glow(c, X, Y, 78, mid, .62 * gather * stay); K.glow(c, X, Y, 34, hi, .7 * gather * stay);
      if (!calm) for (let i = 0; i < 10; i++) { const v = clamp((u * 3.1 - H(i) * .55) / .62, 0, 1); if (v <= 0 || v >= 1) continue; const g = i * 2.4 + v * 2.6 * (line.neg ? -1 : 1), d = (1 - v) * (62 + 26 * H(i + 4)); const q = []; for (let k = 0; k < 5; k++) { const e = max(0, v - k * .05), G = i * 2.4 + e * 2.6 * (line.neg ? -1 : 1), D = (1 - e) * (62 + 26 * H(i + 4)); q.push([X + cos(G) * D, Y + sin(G) * D * .8]); } K.ribbon(c, q, 5 * v + 1.4, hi, .5, 0); }
      // 字を囲む輪。唱えている間だけ、細く回る
      c.globalAlpha = stay * gather; for (const [k, w, col] of [[1, 3.6, edge], [1, 1.8, hi]]) { c.strokeStyle = col; c.lineWidth = w; for (let i = 0; i < 3; i++) { const g = (line.neg ? -1 : 1) * u * 5 + i * TAU / 3; c.beginPath(); c.arc(X, Y, r * k, g, g + 1.35); c.stroke(); } } c.globalAlpha = 1;
      const tip = K.write(c, line.w, X, Y, 50, gather, { col: mid, edge, a: stay }); if (tip && gather < 1) { K.glow(c, tip[0], tip[1], 13, '#ffffff', .9); K.star(c, tip[0], tip[1], 9, '#ffffff', u * 6, .16); }
      if (line.neg) K.write(c, 'non', X - 40, Y - 26, 32, min(1, gather * 1.6), { col: NON[1], edge: NON[3], a: stay });
    }
    if (u > FLY) { const R = line.route ||= route(line, x, y); R.forEach((p, j) => comet(c, line, p, j, max(0, go - .42), go, t, 1, true)); if (line.neg) R.slice(0, 6).forEach(p => { const [a, b] = p(go); for (let i = 0; i < 2; i++) { const g = -t * 11 + i * PI; K.star(c, a + cos(g) * 27, b + sin(g) * 27, 7, NON[0], g, .2); } }); }
    c.restore();
  };

  // ---- しみこむ ----
  let seals = [], ghosts = [], touched = new WeakMap(); const LIFE = .5;
  K.arrive = (line, t) => {
    if (line.route) ghosts.push({ line, t }); if (ghosts.length > 4) ghosts.shift();
    for (const e of line.targets) { const b = HV.objects?.impact(e) || body(e), c0 = body(e); seals = seals.filter(q => q.e !== e); seals.push({ e, w: line.w, neg: line.neg, t, dx: b.cx - c0.cx, dy: b.cy - c0.cy, r: clamp(min(b.w, b.h) * .5, 26, 58), from: line.x ?? b.cx - 100, crowd: line.targets.length > 6, fate: 'sink' }); touched.set(e, { w: line.w, t }); }
    if (line.w === 'vel' && !line.neg) flights = line.targets.slice(0, 8).map(e => ({ e, t }));
    if (seals.length > 60) seals = seals.slice(-60);
  };
  K.fate = (e, how) => { const q = seals.find(q => q.e === e); if (q) q.fate = how; if (how !== 'sink') touched.delete(e); };
  /* 飛ばされた物の尾。本編の移動（e._tw）を読むだけで、動きは変えない。火・水・雷・光をおびていれば、尾もその色になる */
  let flights = [];
  const TAIL = [['fire', 'ig', 'ember'], ['ice', 'ak'], ['wet', 'ak'], ['shock', 'tor'], ['light', 'lumi']];
  function tails(c, t) {
    flights = flights.filter(f => t >= f.t && t - f.t < 1.6 && !f.e.gone && (f.e._tw || t - f.t < .12));
    for (const { e } of flights) {
      const q = e._tw; if (!q) continue; const b = body(e), u = clamp(q.a / q.d, 0, 1), kind = TAIL.find(([f]) => e.s[f]), [hi, mid, , edge] = INK[kind ? kind[1] : 'vel'], z = clamp(b.h / 105, .7, 1.8), P0 = [], n = K.calm() ? 6 : 12;
      for (let k = n; k >= 0; k--) { const v = max(0, u - k * .034), m = HV.ease(v); P0.push([b.cx + lerp(q.x0, q.x1, m) - e.x, b.cy + lerp(q.y0, q.y1, m) - e.y - sin(v * PI) * (q.arc || 0) - (e._dy || 0)]); }
      c.save(); c.globalAlpha *= min(1, u * 6) * (1 - .4 * K.smooth((u - .7) / .3)); for (const [dy, w] of [[0, 1], [-.32, .5], [.32, .5]]) { const Q = P0.map(([x, y]) => [x, y + dy * b.h]); K.ribbon(c, Q, b.h * .3 * w, K.A.alpha(edge, .3), 0, .8); K.ribbon(c, Q, b.h * .2 * w, mid, 0, .8); K.ribbon(c, Q, b.h * .08 * w, hi, 0, .8); }
      const grain = K.GRAIN[kind ? kind[1] : 'vel']; for (let i = 1; i < n; i += 2) { const [x, y] = P0[i], age = 1 - i / n; c.globalAlpha = (1 - age) * min(1, u * 6); grain(c, x, y + (H(i + floor(u * 20)) - .5) * b.h * .5, 6 * z, i, age, q.x1 < q.x0 ? -1 : 1, 0); } c.restore();
    }
  }
  K.seals = (c, t) => {
    if (flights.length) tails(c, t);
    ghosts = ghosts.filter(g => t - g.t < .2 && t >= g.t); for (const { line, t: t0 } of ghosts) { const v = (t - t0) / .2; line.route.forEach((p, j) => comet(c, line, p, j, lerp(.58, 1, v), 1, t, 1 - v, false)); }
    seals = seals.filter(q => t - q.t < LIFE && t >= q.t && (HV.world.ents.includes(q.e)));
    for (const q of seals) {
      const u = (t - q.t) / LIFE, b = body(q.e), x = b.cx + q.dx, y = b.cy + q.dy, [hi, mid, , edge] = INK[q.w], calm = K.calm(), dir = x < q.from ? 1 : -1, o = { col: mid, edge };
      if (q.fate === 'bounce') { // 当たって、来たほうへはね返る
        const v = K.out(u); K.write(c, q.w, x + dir * (q.r * .5 + v * 62), y - sin(min(1, u * 1.15) * PI) * 54 + u * u * 26, 46 * (1 - u * .3), 1, { ...o, a: K.gone(u, .5), rot: dir * v * 1.5 }); if (u < .4) for (const d of [-.6, 0, .6]) { const g = (dir > 0 ? 0 : PI) + d, l = q.r * .5 + 24 * K.out(u * 2.5); K.ribbon(c, [[x + cos(g) * l, y + sin(g) * l], [x + cos(g) * (l + 9), y + sin(g) * (l + 9)], [x + cos(g) * (l + 17), y + sin(g) * (l + 17)]], 4.6 * (1 - u * 2.5), hi, .3, 0); } continue;
      }
      if (q.fate === 'pass') { K.write(c, q.w, x - dir * u * 26, y - u * 12, 38 * (1 + u * .3), 1, { ...o, edge: null, a: .62 * (1 - K.smooth(u * 1.25)) }); continue; }
      if (q.fate === 'crumble') { K.write(c, q.w, x, y, 40, 1, { ...o, a: clamp(1 - u * 3.4, 0, 1) }); for (let i = 0; i < 18; i++) { const k = clamp(u * 1.2 - H(i) * .16, 0, 1), X = x + (H(i * 3) - .5) * 40 + (H(i) - .5) * 26 * k, Y = y + (H(i * 5) - .5) * 38 + k * k * 58, r = 4.2 * (1 - k * k); dot(c, X, Y, r + 1.2, edge); dot(c, X, Y, r, i % 3 ? mid : hi); } continue; }
      const s = u < .22 ? lerp(1.06, 1.24, K.out(u / .22)) : lerp(1.24, .5, K.smooth((u - .22) / .78)), z = q.crowd ? .62 : 1, a = K.gone(u, .34);
      K.glow(c, x, y, q.r * 1.5 * (1.1 - u * .5), mid, .5 * a); K.write(c, q.w, x, y, q.r * 1.05 * s * z, 1, { ...o, a, rot: q.neg ? PI : 0 }); if (q.crowd) continue;
      // 輪が字へ向かって縮み、体の中へ入る
      for (let i = 0; i < (calm ? 1 : 3); i++) { const g = (q.neg ? -1 : 1) * (u * 4 + i * TAU / 3), R = q.r * lerp(1.45, .5, K.smooth(u)), p = []; for (let k = 0; k <= 10; k++) { const G = g + k / 10 * 1.5 * (q.neg ? -1 : 1); p.push([x + cos(G) * R, y + sin(G) * R * .92]); } c.save(); c.globalAlpha *= a; K.ribbon(c, p, 6.4, edge, 0, .3); K.ribbon(c, p, 4, hi, 0, .3); c.restore(); }
    }
  };
  // 言葉が入った体は、縁がその色にひと息だけ光る
  K.state('touched', { order: 120, rate: [.05, .3], always: 1, when: (s, e) => { const q = touched.get(e), t = HV.stage.t; return q && t >= q.t && t - q.t < .16 ? 1 : 0; }, skin(S, a, job) { const q = touched.get(job.e); if (!q) return; const [hi, mid] = INK[q.w], z = clamp(job.form.h / 100, .8, 2); S.layer('screen', a * .8, c => { S.rim(c, 1.3 * z, 1.6 * z, hi, .9); S.rim(c, -1.3 * z, -1.2 * z, mid, .8); S.spare(c, .5); }); } });
  K.dropSeals = () => { seals = []; ghosts = []; flights = []; touched = new WeakMap(); };
})(MagicArt);
