/* ぬれ。青くぬらずに、つや・したたり・足もとの水で「ぬれている」と分からせる。
   布と毛は色が深くなり、金属と陶器は色を変えずに鋭く光る。環境物は素材のぬれ色（ObjectArt）に、したたりだけを足す */
(K => {
  'use strict';
  const { A, hash: H } = K, { lerp, clamp } = A, { sin, cos, PI, max, min, round, floor } = Math;
  // しずくが落ちる所。下の縁のうち、地面から離れている所（そで・耳・すそ・鼻先）
  function eaves(job) {
    const f = job.form, m = job.m; if (m.wetKey === f.t && m.eaves) return m.eaves; const out = [], n = clamp(round(f.w / 26), 3, 6);
    for (let i = 0; i < 40 && out.length < n; i++) { const u = .05 + .9 * H(i * 3.3 + job.seed), x = lerp(f.x0, f.x1, u), side = i % 3 === 0; let y = f.floor(x); if (side) { const v = lerp(f.bottom, f.top, .25 + .5 * H(i + job.seed)), [a, b] = f.span(v); out.push([i % 2 ? a + 1 : b - 1, v]); continue; } if (f.bottom - y > f.h * .07 || i > 24) { if (!out.some(q => Math.abs(q[0] - x) < f.w * .1)) out.push([x, y - 1]); } }
    m.wetKey = f.t; return m.eaves = out;
  }
  K.state('wet', {
    order: 20, rate: [.35, .7], when: (s, e) => s.wet && !s.ice && !e.d.water && !/\bak\b/.test(e.d.tags || '') && e.kind !== 'bridge',
    under(c, job, a) {
      if (job.lift > 6 || job.e.d.noShadow) return; const f = job.form, x = (f.x0 + f.x1) / 2, w = f.w * .56 * K.smooth(a); c.save(); c.globalAlpha *= a; c.fillStyle = 'rgba(52,104,168,.42)'; c.beginPath(); c.ellipse(x, f.bottom + 2, w, max(4, w * .16), 0, 0, 7); c.fill(); c.fillStyle = 'rgba(220,246,255,.8)'; c.beginPath(); c.ellipse(x - w * .3, f.bottom + 1, w * .34, max(1.2, w * .035), -.05, 0, 7); c.fill(); c.restore();
    },
    skin(S, a, job) {
      const k = job.mat.wet, gl = job.mat.gloss, f = job.form, t = job.t;
      // 水を吸って色が深くなる
      if (k > .05) S.layer('multiply', a * k, c => { const g = c.createLinearGradient(0, f.top, 0, f.bottom); g.addColorStop(0, 'rgba(176,196,226,.7)'); g.addColorStop(1, 'rgba(120,148,196,.8)'); S.all(c, g); S.spare(c, .15); });
      S.layer('screen', a * gl, c => {
        S.rim(c, 1.8, 2.8, '#eefcff', 1); S.rim(c, 5.5, 7, '#8fd4f6', .34); S.rim(c, -1.8, -1.6, '#5fb6ea', .5);
        // 面をつたう筋。ゆっくり下りる
        for (let i = 0; i < 6; i++) { const x = lerp(f.x0, f.x1, .12 + .76 * H(i * 5 + job.seed)), v = (t * (job.calm ? .05 : .16) + H(i + 3)) % 1, y = lerp(f.top + f.h * .12, f.bottom, v), l = f.h * (.1 + .1 * H(i + 7)); if (K.onFace(job, x, y - l / 2, 2)) continue; K.ribbon(c, [[x, y - l], [x + sin(y * .1) * 1.2, y - l * .5], [x, y]], 2.4, 'rgba(214,246,255,.85)', 0, .8); }
      });
      // 面にのった水の玉
      S.layer('source-over', a * .95, c => { const n = clamp(round(f.w * f.h / 2600), 4, 12), r = clamp(f.h * .024, 2.2, 5); for (let i = 0; i < n; i++) { const y = lerp(f.bottom, f.top, .1 + .84 * H(i * 11 + job.seed)), [p, q] = f.span(y), x = lerp(p, q, .1 + .8 * H(i * 7 + job.seed + 2)); if (K.onFace(job, x, y, r)) continue; const z = r * (.6 + .7 * H(i + 31)); K.drop(c, x, y, z, .9, 0, .8); } });
    },
    over(c, job, a) {
      const f = job.form, t = job.t, size = clamp(f.h * .034, 3.2, 7), ground = f.bottom + job.lift; if (job.calm) { eaves(job).slice(0, 3).forEach(([x, y]) => K.drop(c, x, y + size * .4, size, a)); return; }
      eaves(job).forEach(([x, y], i) => { const v = t * (.5 + .22 * H(i + job.seed)) + H(i * 3) * 4, u = v % 1; if (u < .5) { const k = u / .5; K.drop(c, x, y + size * (k - .2), size * (.35 + .65 * k), a, 0, .8 + .35 * k); } else { const q = (u - .5) / .5, d = ground - y, fall = min(1, q * 1.5), yy = y + d * fall * fall; if (fall < 1) K.drop(c, x, yy, size * .92, a, 0, 1.25); else { const r = (q - .667) / .333; c.save(); c.globalAlpha *= a * (1 - r) * .9; c.strokeStyle = '#e2f8ff'; c.lineWidth = 1.5; c.beginPath(); c.ellipse(x, ground + 1, size * (.8 + 2.6 * r), size * (.25 + .7 * r), 0, 0, 7); c.stroke(); for (const s of [-1, 1]) K.drop(c, x + s * size * 1.7 * r, ground - sin(r * PI) * size * 1.6, size * .32, 1); c.restore(); } } });
    }
  });
})(MagicArt);
