/* 光。奥にやわらかな光の輪、体の縁に金色の光、表面をゆっくり横切る反射、まわりに星と光の粒。
   面を白く塗らないので、表情と描き込みは残る。場面の明るさ（照明の計算）は本編の lights に任せる */
(K => {
  'use strict';
  const { A, hash: H } = K, { lerp, clamp } = A, { sin, cos, PI, max, min } = Math;
  K.state('light', {
    order: 65, rate: [.4, .5], when: (s, e) => s.light && !/\blumi\b/.test(e.d.tags || '') ? s.light : 0,
    under(c, job, a) {
      const f = job.form, x = (f.x0 + f.x1) / 2, y = lerp(f.bottom, f.top, .55), r = max(f.w, f.h) * (.62 + .1 * min(2, job.level('light'))), t = job.t;
      const ice = job.s.ice ? .55 : 1; K.glow(c, x, y, r * 1.5, '#ffd76a', .4 * a * ice); K.glow(c, x, y, r, '#fff6c4', (.62 + .05 * sin(t * 2)) * a * ice);
      // うすい光のすじ。ゆっくり回る
      c.save(); c.translate(x, y); c.rotate(job.calm ? .2 : t * .1); c.globalAlpha *= .5 * a; const ray = c.createRadialGradient(0, 0, r * .35, 0, 0, r * 1.25); ray.addColorStop(0, 'rgba(255,244,190,.75)'); ray.addColorStop(1, 'rgba(255,232,150,0)'); c.fillStyle = ray; c.beginPath();
      for (let i = 0; i < 11; i++) { const g = i / 11 * PI * 2 + .2 * sin(t * .5 + i * 2.4), w = .05 + .05 * H(i + job.seed); c.moveTo(0, 0); c.lineTo(cos(g - w) * r * 1.25, sin(g - w) * r * 1.25); c.lineTo(cos(g + w) * r * 1.25, sin(g + w) * r * 1.25); c.closePath(); } c.fill(); c.restore();
    },
    skin(S, a, job) {
      const f = job.form, dark = job.s.ice ? .42 : job.s.stone ? .8 : 1, u = (job.t * (job.calm ? .05 : .16) + job.seed * .1) % 1.6;
      S.layer('soft-light', a * .75 * dark, c => { S.all(c, '#ffdc84'); S.spare(c, .25); });
      S.layer('screen', a * dark, c => {
        S.rim(c, 1.8, 2.4, '#fff2b4', .95); S.rim(c, -1.8, -1.8, '#ffc65a', .7); S.rim(c, 0, f.h * .08, 'rgba(255,214,110,.5)', .5);
        // 横切る反射。細く、弱く
        const x = lerp(f.x0 - f.w * .3, f.x1 + f.w * .3, u / 1), w = f.w * .16; const g = c.createLinearGradient(x - w, 0, x + w, w * .5); g.addColorStop(0, 'rgba(255,248,214,0)'); g.addColorStop(.5, 'rgba(255,248,214,.55)'); g.addColorStop(1, 'rgba(255,248,214,0)'); S.all(c, g);
        S.spare(c, .1);
      });
    },
    over(c, job, a) {
      const f = job.form, t = job.t, n = job.calm ? 4 : 7, z = clamp(f.h * .05, 5, 13);
      for (let i = 0; i < n; i++) { const [x, y] = f.edge(Math.floor(H(i * 7 + job.seed) * f.n)), k = job.calm ? .6 : max(0, sin(t * (1.1 + .3 * H(i)) + i * 1.9)) ** 3; if (k < .04 || K.onFace(job, x, y, -3)) continue; K.glow(c, x, y, z * 1.5 * k, '#ffe58a', .7 * a); K.star(c, x, y, z * k * a, '#fffdf0', 0, .16); }
      if (!job.calm) for (let i = 0; i < 6; i++) { const r = H(i * 3 + job.seed), u = (t * (.1 + .07 * r) + r * 5) % 1, x = lerp(f.x0 - 12, f.x1 + 12, H(i * 11 + job.seed)) + sin(t + i * 2) * 6, y = lerp(f.bottom, f.top - 16, u); if (K.onFace(job, x, y, 2)) continue; const q = sin(u * PI) * a; K.glow(c, x, y, 7, '#ffdf7a', .75 * q); c.globalAlpha *= q; c.fillStyle = '#fffbe2'; c.beginPath(); c.arc(x, y, 1.7, 0, 7); c.fill(); c.globalAlpha /= q || 1; }
    }
  });
  // 暗くなる。夕闇の色を重ね、左上の縁だけ細く残す。足もとに影がまとわりつく
  K.state('dim', {
    order: 75, rate: [.6, .4], when: s => s.dim && !s.light,
    under(c, job, a) { const f = job.form; for (let i = 0; i < 4; i++) K.V.puff(c, lerp(f.x0, f.x1, (i + .5) / 4) + sin(job.t * .6 + i * 2) * 6, f.bottom - 4, clamp(f.w * .24, 14, 44), .42 * a, '#2c2850'); },
    skin(S, a, job) { const f = job.form; S.layer('multiply', a * .92, c => { const g = c.createLinearGradient(0, f.top, 0, f.bottom); g.addColorStop(0, '#8c86c0'); g.addColorStop(1, '#4c4684'); S.all(c, g); S.spare(c, .62); }); S.layer('screen', a, c => S.rim(c, 1.4, 1.8, '#8f9ad8', .6)); }
  });
})(MagicArt);
