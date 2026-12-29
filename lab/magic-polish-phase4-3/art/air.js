/* 浮く。足もとから上へ抜ける風の帯、地面に残る風の輪、いっしょに昇る光の粒。
   体の姿勢と揺れは本編（人物は Motion）が動かす。ここは空気だけを描く。帯は体の奥と手前を回り、顔の高さまでは上がらない */
(K => {
  'use strict';
  const { A, hash: H } = K, { lerp, clamp } = A, { sin, cos, PI, max, min } = Math;
  const band = (c, x, y, rx, ry, q0, q1, w, col) => { const q = [], n = 14; for (let i = 0; i <= n; i++) { const g = lerp(q0, q1, i / n); q.push([x + cos(g) * rx, y + sin(g) * ry - (i / n) * ry * .5]); } K.ribbon(c, q, w, col); };
  function wind(c, job, a, front) {
    const f = job.form, x = (f.x0 + f.x1) / 2, ground = f.bottom + max(job.lift, 14), high = lerp(f.bottom, f.top, job.faces.length ? .3 : .42), n = job.calm ? 2 : 3, spin = job.t * (job.calm ? .5 : 2.1), r0 = clamp(f.w * .5, 20, 150);
    for (let i = 0; i < n; i++) {
      const u = (job.t * (job.calm ? .12 : .3) + i / n + H(job.seed) * .3) % 1, y = lerp(ground, high, u), rx = r0 * (.62 + .56 * sin(u * PI * .8 + .4)), ry = rx * .24, al = sin(u * PI) ** .7 * a, q = spin + i * 2.3 + u * 3;
      // 0〜π が手前、π〜2π が奥。それぞれの半周だけを描く
      const from = front ? .12 : PI + .12, phase = (q % PI) / PI; for (const k of [0, 1]) { const s = from + (phase + k - 1) * PI * .92, a0 = max(from, s), a1 = min(from + PI * .84, s + PI * .95); if (a1 - a0 < .3) continue; c.globalAlpha *= al; band(c, x, y, rx, ry, a0, a1, 5.6, front ? 'rgba(104,206,198,.62)' : 'rgba(90,180,184,.5)'); band(c, x, y - .6, rx, ry, a0 + .06, a1 - .06, 2.6, '#f4fffb'); c.globalAlpha /= al || 1; }
    }
  }
  K.state('up', {
    order: 70, rate: [.5, .34], when: (s, e) => s.up && !e.down && !e.d.flyer ? s.up : 0,
    under(c, job, a) {
      if (a < .02) return; const f = job.form, x = (f.x0 + f.x1) / 2, ground = f.bottom + job.lift, r = clamp(f.w * .52, 20, 150) * (.7 + .3 * a);
      K.glow(c, x, f.bottom + 4, clamp(f.w * .5, 18, 110), '#d8fff4', .42 * a);
      // 地面に残る風の輪。体が高く上がるほど広く薄い
      c.save(); c.globalAlpha *= a * clamp(1 - job.lift / 420, .3, 1); for (let i = 0; i < 2; i++) { const q = job.t * (job.calm ? .5 : 1.7) + i * PI; band(c, x, ground + 1, r * (.86 + i * .3), r * .2, q, q + 2.3, 3.4, i ? 'rgba(150,226,214,.75)' : 'rgba(244,255,250,.9)'); } c.restore();
      wind(c, job, a, false);
    },
    over(c, job, a) {
      if (a < .02) return; wind(c, job, a, true); const f = job.form, ground = f.bottom + job.lift, n = job.calm ? 3 : 8;
      for (let i = 0; i < n; i++) { const r = H(i * 7 + job.seed), u = (job.t * (job.calm ? .1 : .26 + r * .16) + r * 3) % 1, x = lerp(f.x0 - 6, f.x1 + 6, H(i * 3 + job.seed + 1)) + sin(job.t * 1.4 + i * 2) * 5, y = lerp(ground, lerp(f.bottom, f.top, .55), u); if (K.onFace(job, x, y, 3)) continue; const k = sin(u * PI) * a; if (i % 3) { K.glow(c, x, y, 6, '#b9fff0', .7 * k); c.globalAlpha *= k; c.fillStyle = '#ffffff'; c.beginPath(); c.ellipse(x, y, 1.7, 1.7, 0, 0, 7); c.fill(); c.globalAlpha /= k || 1; } else K.star(c, x, y, 5.4 * k, '#fbfff2', i); }
    }
  });
})(MagicArt);
