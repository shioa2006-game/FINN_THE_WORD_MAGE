/* 冷え。上を向いた面にうすい霜がおり、足もとに冷気がたまり、口もとから白い息が出る。
   ぬれ（しずくと、つや）とも、凍結（氷の塊に閉じこめる。4.2 の V.block4）とも見分けられるようにする */
(K => {
  'use strict';
  const { A, V, hash: H } = K, { lerp, clamp } = A, { sin, cos, PI, max, min, round } = Math;
  const frost = (S, job, a) => {
    const f = job.form, d = clamp(f.h * .055, 4, 13);
    S.layer('multiply', a * .8, c => { const g = c.createLinearGradient(0, f.top, 0, f.bottom); g.addColorStop(0, 'rgba(196,218,248,.75)'); g.addColorStop(.6, 'rgba(206,224,248,.45)'); g.addColorStop(1, 'rgba(170,200,240,.7)'); S.all(c, g); S.spare(c, .45); });
    S.layer('source-over', a, c => {
      const powder = q => { q.fillStyle = K.pattern(q, 'frost', 92, job.seed * 13, job.seed * 29); q.fillRect(S.x0, S.y0, S.x1 - S.x0, S.y1 - S.y0); };
      S.rim(c, 0, d * 1.7, powder, .62); S.rim(c, 0, d * .8, powder, .95); S.rim(c, 0, 1.5, '#ffffff', .85); S.rim(c, -1.3, -1, '#9fd6fb', .55);
      S.spare(c, .22);
    });
  };
  // 冷気。低くはって、外へ流れる
  const mist = (c, job, a, front) => { const f = job.form, x = (f.x0 + f.x1) / 2, n = job.calm ? 3 : 5; for (let i = 0; i < n; i++) { const u = (job.t * .16 + i / n + (front ? .1 : 0)) % 1, d = i % 2 ? 1 : -1, r = clamp(f.w * .2, 12, 40) * (.6 + u * .8); V.puff(c, x + d * f.w * (.12 + .52 * u), f.bottom - r * .16 + (front ? 4 : -3), r, .55 * sin(u * PI) * a, '#e4f4ff'); } };
  // 白い息。3秒に1度、口もとからふわっと出てほどける
  K.breath = (c, job, a, col = '#f6fcff') => { for (const [i, [x, y, r]] of job.faces.entries()) { const v = (job.t + job.seed * .37 + i) / 2.9, u = (v % 1) * 1.9; if (u >= 1 || job.s.sleep) continue; const d = job.mat.mouth ?? (x < -job.w * .08 ? -1 : 1); for (let j = 0; j < 4; j++) { const k = clamp(u - j * .07, 0, 1); if (k <= 0) continue; V.puff(c, x + d * r * (.55 + k * 1.5 + j * .12), y + r * (.42 - k * .5) + sin(k * 5 + j) * 2, r * (.2 + .42 * k) * (1 - j * .1), .8 * sin(k * PI) * a, col); } } };
  K.state('cold', {
    order: 30, rate: [.6, .5], when: s => s.cold && !s.ice && !s.fire,
    under(c, job, a) { if (job.lift < 6) mist(c, job, a, 0); },
    skin(S, a, job) { frost(S, job, a); },
    over(c, job, a) {
      const f = job.form; if (job.lift < 6) mist(c, job, a * .8, 1); K.breath(c, job, a);
      // 縁に育った小さな結晶と、舞う雪の粒
      const n = clamp(round(f.w / 34), 3, 6); for (let i = 0; i < n; i++) { const x = lerp(f.x0, f.x1, (i + .3 + .5 * H(i + job.seed)) / n), y = f.roof(x) + 1; if (K.onFace(job, x, y, 0)) continue; K.flake(c, x, y, clamp(f.h * .035, 3.2, 7) * (.7 + .6 * H(i + 4)) * K.back(a), a); }
      if (!job.calm) for (let i = 0; i < 4; i++) { const u = (job.t * .24 + H(i * 5 + job.seed)) % 1, x = lerp(f.x0 - 8, f.x1 + 8, H(i * 9 + job.seed)) + sin(job.t * 1.2 + i * 2) * 5, y = lerp(f.top - 4, f.bottom, u); if (!K.onFace(job, x, y, 3)) K.flake(c, x, y, 3.4, a * sin(u * PI)); }
    }
  });
  // 凍結。氷の塊そのものは 4.2 の作画。体にさす青みだけを渡す
  K.state('ice', { order: 35, rate: [.01, .01], when: (s, e, view) => s.ice && e.kind !== 'river' && e.kind !== 'bridge', skin(S, a) { S.layer('source-over', a, c => S.all(c, 'rgba(150,214,246,.42)')); }, over(c, job) { V.block4(c, job.e, job.w, job.h, job.t); } });
})(MagicArt);
