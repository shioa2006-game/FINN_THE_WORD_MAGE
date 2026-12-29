/* こげ。元の絵の上に、すすのむらを重ねる。先や縁は濃く、顔は薄く、線と色は残す。
   環境物は素材ごとの焦げた姿（ObjectArt）を使い、ここでは姿を持たない12種だけを描く */
(K => {
  'use strict';
  const { A, hash: H } = K, { lerp } = A, { sin, PI } = Math;
  K.state('burnt', {
    order: 10, rate: [.5, .45], when: s => s.burnt,
    skin(S, a, job) {
      const k = job.mat.soot, f = job.form, plant = job.mat.skin === 'plant', person = job.mat.skin === 'person';
      S.layer('multiply', a * k, c => {
        S.all(c, plant ? 'rgba(150,112,84,.5)' : person ? 'rgba(196,176,170,.42)' : 'rgba(168,138,122,.42)');
        c.fillStyle = K.pattern(c, 'soot', 118, job.seed * 31, job.seed * 17); c.fillRect(S.x0, S.y0, S.x1 - S.x0, S.y1 - S.y0);
        // 焼けやすいのは、上の先と、下のすそ
        const g = c.createLinearGradient(0, f.top, 0, f.bottom); g.addColorStop(0, 'rgba(38,24,28,.62)'); g.addColorStop(.3, 'rgba(38,24,28,.12)'); g.addColorStop(.75, 'rgba(38,24,28,.08)'); g.addColorStop(1, 'rgba(38,24,28,.45)'); c.fillStyle = g; c.fillRect(S.x0, S.y0, S.x1 - S.x0, S.y1 - S.y0);
        S.spare(c, person ? .06 : .16);
      });
      S.layer('multiply', a * k * .9, c => { S.rim(c, 2.4, 3.4, '#3a2526', .75); S.rim(c, -2.4, 3.4, '#3a2526', .6); S.spare(c, .3); });
      // 頬のすす。顔のある相手は、表情を残したまま一筆だけ
      if (job.faces.length && !/metal|stone/.test(job.mat.skin)) S.layer('multiply', a * .7, c => { for (const [x, y, r] of job.faces) for (const [dx, dy, w, q] of [[.62, .3, .34, -.4], [-.55, .48, .26, .5], [.2, -.72, .3, .1]]) { c.save(); c.translate(x + dx * r, y + dy * r); c.rotate(q); c.scale(1, .5); K.glow(c, 0, 0, w * r * 1.5, '#4a3230', .85); c.restore(); } });
      // 縁に残った、消えかけの火
      const left = Math.max(0, 1 - job.age('burnt') / 2.6); if (left > .02) S.layer('screen', left * a, c => { S.rim(c, 0, 1.6, '#ff8a3a', .9); S.spare(c, .1); });
    },
    over(c, job, a) { const f = job.form, t = job.t, n = job.calm ? 1 : 2; for (let i = 0; i < n; i++) { const x = lerp(f.x0, f.x1, .34 + .34 * i), y = f.roof(x) + 2; for (let j = 0; j < 7; j++) { const u = (j / 7 + t * .22 + i * .37) % 1; K.V.puff(c, x + sin(u * 6 + t * .8 + i * 2) * 6 * u, y - u * f.h * .42, 3 + u * 9, .3 * a * sin(u * PI), '#5d5262'); } } }
  });
})(MagicArt);
