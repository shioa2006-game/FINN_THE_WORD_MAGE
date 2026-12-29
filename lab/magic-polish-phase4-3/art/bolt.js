/* 雷。体の外まわりを、短い放電がつたう。点滅ではなく、生まれて走って消える。
   ・金属は長く明るく走り、毛は先が逆立つ。ぬれていれば、足もとの水にも走る
   ・顔の中には線を引かない。全面を光らせない */
(K => {
  'use strict';
  const { A, hash: H } = K, { lerp, clamp } = A, { sin, cos, PI, max, min, floor, hypot, round } = Math;
  // 折れ線の雷。通り道を細かく刻んで折り、にじむ光 → 紫の縁 → 黄 → 白い芯の順に重ねる。両端は細くなる。k は番号
  K.zap = (c, path, w, jag, k, a = 1) => {
    if (a <= .02 || path.length < 2) return; const q = [path[0]], step = max(5, jag * 1.9);
    for (let i = 1; i < path.length; i++) { const [x0, y0] = path[i - 1], [x1, y1] = path[i], n = max(1, round(hypot(x1 - x0, y1 - y0) / step)); for (let j = 1; j <= n; j++) q.push([lerp(x0, x1, j / n), lerp(y0, y1, j / n)]); }
    const n = q.length - 1, z = q.map(([x, y], i) => { const e = i && i < n ? 1 : .15, s = i % 2 ? 1 : -1, p = q[max(0, i - 1)], r = q[min(n, i + 1)], d = hypot(r[0] - p[0], r[1] - p[1]) || 1, v = s * jag * (.35 + H(k + i * 3.7)) * e; return [x - (r[1] - p[1]) / d * v, y + (r[0] - p[0]) / d * v]; }), o = c.globalAlpha;
    c.lineJoin = 'miter'; c.lineCap = 'round'; c.beginPath(); z.forEach(([x, y], i) => c[i ? 'lineTo' : 'moveTo'](x, y));
    c.globalAlpha = o * a * .2; c.strokeStyle = '#ffe25a'; c.lineWidth = w * 6.5; c.stroke(); c.globalAlpha = o * a;
    K.ribbon(c, z, w * 3.5, '#6b3f9c', .1, .1); K.ribbon(c, z, w * 2.3, '#ffdc3c', .1, .1); K.ribbon(c, z, w * 1.05, '#fffff4', .1, .1);
    c.globalAlpha = o; c.lineJoin = 'round'; return z;
  };
  const arcs = job => { const f = job.form, n = job.calm ? 3 : clamp(round(hypot(f.w, f.h) / 48 * job.mat.bolt), 4, job.busy ? 5 : 8), wet = job.s.wet; return { f, n, wet }; };
  K.state('shock', {
    order: 60, rate: [.15, .4], when: s => s.shock,
    under(c, job, a) { const f = job.form; K.glow(c, (f.x0 + f.x1) / 2, (f.top + f.bottom) / 2, max(f.w, f.h) * .66, '#ffe25a', (.24 + .06 * sin(job.t * 5)) * a); },
    skin(S, a, job) {
      const p = job.calm ? .6 : .55 + .25 * sin(job.t * 7 + job.seed) + .12 * sin(job.t * 17.3), metal = job.mat.skin === 'metal';
      S.layer('screen', a * clamp(p, .3, .95), c => { S.rim(c, 1.6, 1.8, '#ffe86a', metal ? 1 : .85); S.rim(c, -1.6, -1.2, '#c9a4ff', .7); if (metal) S.rim(c, 5, 6, '#fff2a0', .4); });
    },
    over(c, job, a) {
      const { f, n, wet } = arcs(job), t = job.t, size = clamp(f.h / 80, 1, 2.3);
      // 逆立つ毛。上の縁の、顔の外側だけ
      if (job.mat.bristle) { const m = round(8 * job.mat.bristle), len = clamp(f.h * .05, 4, 12) * job.mat.bristle ** .5; c.save(); c.globalAlpha *= a; c.strokeStyle = '#43294a'; c.lineCap = 'round'; for (let i = 0; i < m; i++) { const u = (i + .5) / m, q = -PI * (.12 + .76 * u), id = round((q / (PI * 2) + 1) * f.n), [x, y] = f.edge(id), cx = (f.x0 + f.x1) / 2, cy = lerp(f.bottom, f.top, .45), d = hypot(x - cx, y - cy) || 1, l = len * (.7 + .5 * H(i + job.seed)) * K.back(a) + (job.calm ? 0 : sin(t * 31 + i * 2) * .7), nx = (x - cx) / d, ny = (y - cy) / d; K.ribbon(c, [[x - nx * 3, y - ny * 3], [x + nx * l * .5 + ny, y + ny * l * .5 - nx], [x + nx * l, y + ny * l]], 2.8, '#43294a', .8, 0); } c.restore(); }
      for (let i = 0; i < n; i++) {
        const span = job.calm ? 1.9 : .46 + .22 * H(i + job.seed), v = t / span + H(i * 9 + job.seed) * 7, run = floor(v), u = v - run, k = run * 7.7 + i * 31 + job.seed; if (H(k) < .16) continue;
        const start = floor((i / n + H(k + 1) * .3) * f.n), len = 6 + floor(H(k + 2) * 7 * job.mat.bolt), dir = H(k + 3) > .5 ? 1 : -1, head = min(len, round(len * min(1, u * 2.6))), tail = floor(len * max(0, u * 1.5 - .5)), q = []; for (let j = tail; j <= head; j++) { const [x, y] = f.edge(start + dir * j), last = q[q.length - 1]; if (last && hypot(last[0] - x, last[1] - y) > max(26, f.h * .2)) break; q.push([x, y]); if (q.length > 1) { const p = q[q.length - 2]; if (hypot(p[0] - x, p[1] - y) > 9 * size) q.splice(q.length - 1, 0, [(p[0] + x) / 2, (p[1] + y) / 2]); } }
        if (q.length < 3 || q.some(([x, y]) => K.onFace(job, x, y, -2))) continue;
        const kk = k + (job.calm ? 0 : floor(u * 3) * 13), al = a * min(1, (1 - u) * 2.6), z = K.zap(c, q, 1.25 * size, 3.7 * size, kk, al); if (!z) continue;
        // 外へはねる枝と、先の火花
        const [ex, ey] = z[z.length - 1], cx = (f.x0 + f.x1) / 2, cy = (f.top + f.bottom) / 2, d = hypot(ex - cx, ey - cy) || 1, nx = (ex - cx) / d, ny = (ey - cy) / d; if (H(k + 5) > .4) K.zap(c, [[ex, ey], [ex + nx * 9 * size - ny * 5, ey + ny * 9 * size + nx * 5], [ex + nx * 17 * size, ey + ny * 17 * size]], .85 * size, 2.4 * size, kk + 3, al); K.star(c, ex + nx * 3, ey + ny * 3, (4 + 4 * H(k + 6)) * size, '#fffbd0', k, .14); K.glow(c, ex, ey, 13 * size, '#ffe25a', .5 * al);
      }
      // ぬれた相手：足もとの水を走る
      if (wet && !job.s.up && !job.s.ice) for (let i = 0; i < 2; i++) { const v = t / .5 + i * .5, u = v % 1, k = floor(v) * 11 + i * 5 + job.seed, r = f.w * (.34 + .34 * u), q0 = H(k) * PI * 2, q = []; for (let j = 0; j < 6; j++) { const g = q0 + j * .32; q.push([(f.x0 + f.x1) / 2 + cos(g) * r, f.bottom + 2 + sin(g) * r * .2]); } K.zap(c, q, .95, 2.4, k, a * (1 - u)); }
    }
  });
})(MagicArt);
