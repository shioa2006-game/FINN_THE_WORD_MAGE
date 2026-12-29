/* 命。顔のある相手には、顔をもう1つ描かない。胸のあたりに小さなぬくもりが灯るだけ。
   顔のない物には、体のいちばん広い所を探して、目と口を付ける。目はまばたきし、ときどきよそを見る。
   素材が自分の顔を持っている環境物（ObjectArt の awake）では、旗が来ないので何も足さない */
(K => {
  'use strict';
  const { A, hash: H } = K, { lerp, clamp } = A, { sin, cos, PI, max, min, floor, abs } = Math;
  // 目を付ける場所を絵に合わせて決めたもの。[x, y, 大きさ]（足もと 0、高さ 1 の割合）
  const EYES = { chair: [0, -.62, .1], cart: [.02, -.52, .15], crate: [0, -.5, .2], barrel: [0, -.52, .19], signpost: [0, -.74, .13], book: [0, -.5, .22], well: [0, -.24, .13], pole: [0, -.5, .055], barrels: [0, -.5, .12], teacup: [0, -.42, .24], log: [.05, -.5, .26], rlamp: [0, -.42, .17], oldlamp: [0, -.42, .17] };
  for (const k in EYES) K.matter.add(k, { eyes: EYES[k] });
  const spark = (c, job, a) => { const [x, y, r] = job.faces[0], f = job.form, X = lerp(x, (f.x0 + f.x1) / 2, .7), Y = y > f.top + f.h * .5 ? y - r * 1.5 : min(y + r * 2.4, f.bottom - f.h * .2), t = job.t, p = job.calm ? .6 : .5 + .5 * abs(sin(t * 2.6)) ** 3; K.glow(c, X, Y, clamp(f.h * .15, 13, 38), '#ffb0c8', (.3 + .34 * p) * a); };
  function eyes(c, x, y, r, job, a) {
    const t = job.t, bl = job.calm ? 0 : clamp(1 - abs((t + job.seed) % 3.9 - 1.8) * 8, 0, 1), g = floor((t + job.seed) / 2.6), lx = job.calm ? 0 : (H(g) - .5) * 1.2, ly = job.calm ? 0 : (H(g + 5) - .5) * .6, open = K.back(clamp(a * 1.4, 0, 1)), sleep = job.s.sleep;
    c.save(); c.translate(x, y); c.scale(open, open); c.lineCap = 'round';
    for (const d of [-1, 1]) {
      const X = d * r * .52; c.fillStyle = 'rgba(255,150,150,.45)'; c.beginPath(); c.ellipse(d * r * .86, r * .42, r * .22, r * .12, 0, 0, 7); c.fill();
      if (sleep || bl > .6) { c.strokeStyle = '#33203f'; c.lineWidth = r * .1; c.beginPath(); c.moveTo(X - r * .24, 0); c.quadraticCurveTo(X, r * .16, X + r * .24, 0); c.stroke(); continue; }
      c.save(); c.translate(X, 0); c.scale(1, 1 - bl); c.fillStyle = '#fffaf0'; c.strokeStyle = '#33203f'; c.lineWidth = r * .08; c.beginPath(); c.ellipse(0, 0, r * .28, r * .36, 0, 0, 7); c.fill(); c.stroke(); c.fillStyle = '#33203f'; c.beginPath(); c.ellipse(lx * r * .1, ly * r * .1 + r * .03, r * .18, r * .25, 0, 0, 7); c.fill(); c.fillStyle = '#ffffff'; c.beginPath(); c.arc(lx * r * .1 - r * .07, ly * r * .1 - r * .08, r * .075, 0, 7); c.arc(lx * r * .1 + r * .07, ly * r * .1 + r * .12, r * .035, 0, 7); c.fill(); c.restore();
    }
    c.strokeStyle = '#33203f'; c.lineWidth = r * .09; c.beginPath(); c.moveTo(-r * .16, r * .44); c.quadraticCurveTo(0, r * (sleep ? .5 : .62), r * .16, r * .44); c.stroke(); c.restore();
  }
  K.life = { eyes };
  K.state('born', {
    order: 100, rate: [.6, .4], when: s => s.born,
    over(c, job, a) {
      const f = job.form, t = job.t; if (job.faces.length) spark(c, job, a);
      else { const q = job.mat.eyes, [x, y, r] = q ? [q[0] * job.h, q[1] * job.h, q[2] * job.h] : [f.core[0], f.core[1], clamp(f.core[2] * .72, 6, 30)]; K.glow(c, x, y, r * 2, '#ffd0dc', .34 * a); eyes(c, x, y, r, job, a); }
      // 命の光の粒が2つ、体のまわりをめぐる
      if (!job.calm) for (let i = 0; i < 2; i++) { const g = t * 1.1 + i * PI + job.seed, x = (f.x0 + f.x1) / 2 + cos(g) * f.w * .58, y = lerp(f.bottom, f.top, .5) + sin(g * 1.3) * f.h * .3; if (K.onFace(job, x, y, 4)) continue; K.glow(c, x, y, 9, '#ff9cc0', .7 * a); K.star(c, x, y, 4.6, '#fff3f8', g, .24); }
    }
  });
})(MagicArt);
