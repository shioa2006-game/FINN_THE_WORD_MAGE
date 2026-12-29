/* 体の輪郭。炎の根もと、つるの巻きつき、放電の走る道、しずくの落ちる所を、どの対象でも同じ手順で得る。
   ・環境物は、本編が選択に使う面（HV.objects.mask）をそのまま読む
   ・人物と生き物は、小さな画布に1度描いて調べる。動くので .5 秒ごとに測り直し、つなぎは補間する
   K.form(job) → { x0,x1,top,bottom, tops[], lows[], sides[], ring[] , at(u) … }  単位は体の座標（足もとが 0,0） */
(K => {
  'use strict';
  const { A } = K, { clamp, lerp } = A, { sin, cos, PI, max, min, floor, ceil, hypot, round } = Math;
  const NX = 24, NY = 20, NR = 48, S = 76, AGE = .5; let probe, budget = 1, fresh = 4;
  K.form = job => {
    const m = job.m, f = m.form, sig = job.view ? job.view.o.state + '|' + job.view.o.up + '|' + (job.view.o.form || '') + '|' + job.view.o.mag : '';
    // 戦闘不能では膝を折る間だけ短い間隔で測り、立ち姿の輪郭を引きずらない。
    const down = !!job.e.down;
    if (m.down !== down) { m.down = down; m.fallAt = job.t; }
    const falling = down && job.t - m.fallAt < .46;
    const age = falling ? .08 : AGE;
    if (f && (f.down === down && f.sig === sig && (job.view || job.t - f.t < age && job.t >= f.t) || budget <= 0)) return blend(m, job.t);
    if (f) budget--; else fresh--; K.stats.form++;
    const raw = job.view ? fromMask(job) : fromPaint(job); raw.t = job.t; raw.sig = sig; raw.down = down; m.past = f && !job.view && f.down === down && !falling ? blend(m, job.t) : null; m.form = raw; m.pastT = job.t; return blend(m, job.t);
  };
  // 1コマに測り直すのは1体、はじめて測るのは4体まで
  K.form.frame = () => { budget = 1; fresh = 4; };
  K.form.full = () => fresh <= 0;
  // 前に測った形から、いまの形へ .25 秒で移る
  function blend(m, t) {
    const f = m.form, p = m.past, u = (t - m.pastT) / .25; if (!p || u >= 1 || u < 0 || p.empty || f.empty) { m.past = null; return f; }
    const mixA = (a, b) => a.map((v, i) => Array.isArray(v) ? v.map((q, j) => lerp(q, b[i][j], u)) : lerp(v, b[i], u));
    return Object.assign(kit({ x0: lerp(p.x0, f.x0, u), x1: lerp(p.x1, f.x1, u), top: lerp(p.top, f.top, u), bottom: lerp(p.bottom, f.bottom, u), tops: mixA(p.tops, f.tops), lows: mixA(p.lows, f.lows), sides: mixA(p.sides, f.sides), ring: mixA(p.ring, f.ring), core: mixA(p.core, f.core) }), { t: f.t, sig: f.sig });
  }
  function fromMask(job) { const q = HV.objects.mask(job.e, true, job.view); return measure((X, Y) => q.alpha[Y * q.w + X], q.w, q.h, x => q.x + (x + .5) / q.scale, y => q.y + (y + .5) / q.scale, job); }
  function fromPaint(job) {
    probe ||= Object.assign(document.createElement('canvas'), { width: S, height: S }).getContext('2d', { willReadFrequently: true });
    const w = job.w * 1.5 + 24, h = job.h * 1.3 + 16, z = S / max(w, h), ox = -S / 2 / z, oy = -(S - 5) / z; probe.setTransform(1, 0, 0, 1, 0, 0); probe.clearRect(0, 0, S, S); probe.save(); probe.setTransform(z, 0, 0, z, -ox * z, -oy * z); try { job.paint(probe); } finally { probe.restore(); }
    const d = probe.getImageData(0, 0, S, S).data; return measure((X, Y) => d[(Y * S + X) * 4 + 3] > 96, S, S, x => ox + (x + .5) / z, y => oy + (y + .5) / z, job);
  }
  function measure(hit, w, h, fx, fy, job) {
    let a = w, b = -1, t = h, l = -1; const T = new Int16Array(w).fill(-1), B = new Int16Array(w).fill(-1), L = new Int16Array(h).fill(-1), R = new Int16Array(h).fill(-1);
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) if (hit(x, y)) { if (x < a) a = x; if (x > b) b = x; if (y < t) t = y; l = y; if (T[x] < 0) T[x] = y; B[x] = y; if (L[y] < 0) L[y] = x; R[y] = x; }
    if (b < 0) { const x0 = -job.w * .4, x1 = job.w * .4, y0 = -job.h * .9; return kit({ empty: 1, x0, x1, top: y0, bottom: 0, tops: Array.from({ length: NX }, (_, i) => [lerp(x0, x1, i / (NX - 1)), y0]), lows: Array.from({ length: NX }, (_, i) => [lerp(x0, x1, i / (NX - 1)), 0]), sides: Array.from({ length: NY }, (_, i) => [lerp(0, y0, i / (NY - 1)), x0, x1]), ring: Array.from({ length: NR }, (_, i) => { const q = i / NR * PI * 2; return [cos(q) * job.w * .4, y0 / 2 + sin(q) * y0 / -2]; }), core: [0, y0 / 2, job.w * .25] }); }
    const near = (arr, i, lo, hi) => { for (let d = 0; d < 9; d++) { if (i - d >= lo && arr[i - d] >= 0) return i - d; if (i + d <= hi && arr[i + d] >= 0) return i + d; } return -1; };
    const tops = [], lows = [], sides = [], ring = [];
    for (let i = 0; i < NX; i++) { const x = round(lerp(a, b, (i + .5) / NX)), n = near(T, x, a, b); tops.push([fx(n), fy(T[n])]); lows.push([fx(n), fy(B[n])]); }
    for (let i = 0; i < NY; i++) { const y = round(lerp(l, t, (i + .5) / NY)), n = near(L, y, t, l); sides.push([fy(n), fx(L[n]), fx(R[n])]); }
    // 外まわり。まんなかから放射状に、いちばん外の点を拾う
    const cx = (a + b) / 2, cy = (t + l) / 2, rx = (b - a) / 2 + 2, ry = (l - t) / 2 + 2;
    for (let i = 0; i < NR; i++) { const q = i / NR * PI * 2, X = cos(q) * rx, Y = sin(q) * ry; let k = 1.42, x, y; for (; k > .1; k -= .035) { x = round(cx + X * k); y = round(cy + Y * k); if (x >= 0 && y >= 0 && x < w && y < h && hit(x, y)) break; } ring.push([fx(cx + X * k), fy(cy + Y * k)]); }
    // いちばん広い所。体の中で、上下左右に余裕のある点（足もとと頭の先は選ばない）
    let best = [0, 0, 0], st = max(1, round((b - a) / 26)); for (let y = round(lerp(l, t, .9)); y <= lerp(l, t, .24); y += st) for (let x = a + st; x < b; x += st) { if (!hit(x, y)) continue; let r = 1; for (; r < 200; r += st) { let ok = 1; for (let q = 0; q < 8 && ok; q++) { const X = round(x + cos(q * PI / 4) * r), Y = round(y + sin(q * PI / 4) * r); ok = X >= 0 && Y >= 0 && X < w && Y < h && hit(X, Y); } if (!ok) break; } const v = r * (1 - .25 * Math.abs(x - cx) / rx); if (v > best[2]) best = [x, y, v]; }
    const u = Math.abs(fx(1) - fx(0));
    return kit({ x0: fx(a), x1: fx(b), top: fy(t), bottom: fy(l), tops, lows, sides, ring, core: [fx(best[0]), fy(best[1]), best[2] * u] });
  }
  function kit(f) {
    f.w = f.x1 - f.x0; f.h = f.bottom - f.top;
    // 上の縁の高さ。x は体の座標
    f.roof = x => { const u = clamp((x - f.x0) / f.w * NX - .5, 0, NX - 1), i = floor(u), j = min(NX - 1, i + 1); return lerp(f.tops[i][1], f.tops[j][1], u - i); };
    f.floor = x => { const u = clamp((x - f.x0) / f.w * NX - .5, 0, NX - 1), i = floor(u), j = min(NX - 1, i + 1); return lerp(f.lows[i][1], f.lows[j][1], u - i); };
    // その高さでの左右の端
    f.span = y => { const u = clamp((f.bottom - y) / f.h * NY - .5, 0, NY - 1), i = floor(u), j = min(NY - 1, i + 1); return [lerp(f.sides[i][1], f.sides[j][1], u - i), lerp(f.sides[i][2], f.sides[j][2], u - i)]; };
    f.edge = i => f.ring[((i % NR) + NR) % NR]; f.n = NR;
    return f;
  }
})(MagicArt);
