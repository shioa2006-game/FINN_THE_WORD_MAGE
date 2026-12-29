/* 石化。元の絵の明暗を残したまま、色だけを石へ移し、肌理・ひび・稜線の光を足す。顔と服のひだはそのまま読める。
   焼けた石（石＋火）は、下から赤く焼け、ひびの奥が光る */
(K => {
  'use strict';
  const { A, hash: H } = K, { lerp, clamp } = A, { sin, cos, PI, max, min, round } = Math;
  function cracks(job) {
    const f = job.form, m = job.m; if (m.crackKey === f.t && m.cracks) return m.cracks; const out = [];
    for (let i = 0; i < 9 && out.length < 5; i++) { const y = lerp(f.bottom, f.top, .08 + .84 * H(i * 5 + job.seed)), [a, b] = f.span(y), left = i % 2, q = [[left ? a : b, y]]; let an = (left ? 0 : PI) + (H(i + 3) - .5) * 1.2, l = f.h * (.05 + .05 * H(i + 8)), [x, Y] = q[0]; for (let j = 0; j < 4; j++) { an += (H(i * 9 + j * 3) - .5) * 1.7; x += cos(an) * l; Y += sin(an) * l * .9 + l * .12; q.push([x, Y]); } if (q.some(([u, v]) => K.onFace(job, u, v, -4))) continue; out.push(q); }
    m.crackKey = f.t; return m.cracks = out;
  }
  const born = e => / tera /.test(` ${e.d.tags || ''} `);
  K.state('stone', {
    order: 40, rate: [.55, .4], when: (s, e) => s.stone && !born(e),
    skin(S, a, job) {
      const f = job.form, z = clamp(f.h / 130, .7, 1.8);
      S.layer('color', a * .94, c => { const g = c.createLinearGradient(f.x0, f.top, f.x1, f.bottom); g.addColorStop(0, '#a89f96'); g.addColorStop(.55, '#978f98'); g.addColorStop(1, '#807a92'); S.all(c, g); });
      S.layer('screen', a, c => S.all(c, 'rgba(104,98,112,.62)')); // 髪や靴の黒を、石の灰色まで持ち上げる
      S.layer('source-over', a * .5, c => { const g = c.createLinearGradient(0, f.top, 0, f.bottom); g.addColorStop(0, 'rgba(206,199,190,.5)'); g.addColorStop(1, 'rgba(128,120,138,.62)'); S.all(c, g); S.spare(c, .5); });
      S.layer('multiply', a, c => { c.globalAlpha = .55; c.fillStyle = K.pattern(c, 'stone', 74 * z, job.seed * 7, job.seed * 3); c.fillRect(S.x0, S.y0, S.x1 - S.x0, S.y1 - S.y0); c.globalAlpha = 1; S.spare(c, .45); S.rim(c, -2.6 * z, -3 * z, 'rgba(84,76,104,.7)', .9); S.rim(c, -7 * z, -8 * z, 'rgba(120,112,140,.5)', .5); });
      S.layer('source-over', a, c => {
        S.rim(c, 1.5 * z, 2 * z, '#fff8e8', .82); S.rim(c, 4.5 * z, 6 * z, '#f2e8d8', .24);
        for (const q of cracks(job)) { A.matter.line(c, q.map(([x, y]) => [x + .8, y + 1]), 'rgba(255,250,236,.75)', 1.1 * z); A.matter.line(c, q, '#574f66', 1.25 * z); }
        // 足もとの苔と、かけら
        for (let i = 0; i < 7; i++) { const x = lerp(f.x0, f.x1, H(i * 3 + job.seed)), y = f.floor(x) - f.h * .05 * H(i + 5); c.fillStyle = i % 2 ? 'rgba(126,142,92,.6)' : 'rgba(150,160,112,.5)'; c.beginPath(); c.ellipse(x, y, 4.4 * z, 2.2 * z, 0, 0, 7); c.fill(); }
      });
    }
  });
  // 焼けた石。炎は出ない。熱だけが残る
  K.state('hot', {
    order: 45, rate: [.5, .8], flag: 'fire', when: (s, e) => s.fire && s.stone && !s.life && e.kind !== 'bridge' ? 1 : 0,
    under(c, job, a) { const f = job.form; K.glow(c, (f.x0 + f.x1) / 2, f.bottom - f.h * .3, max(f.w, f.h) * .7, '#ff6a2c', .45 * a); },
    skin(S, a, job) { const f = job.form, p = job.calm ? 1 : .85 + .15 * sin(job.t * 2.4); S.layer('screen', a * p, c => { const g = c.createLinearGradient(0, f.bottom, 0, f.top); g.addColorStop(0, 'rgba(255,92,30,.95)'); g.addColorStop(.5, 'rgba(230,70,30,.45)'); g.addColorStop(1, 'rgba(200,60,40,.08)'); S.all(c, g); S.rim(c, -2, -2.4, '#ffd07a', .8); for (const q of cracks(job)) { A.matter.line(c, q, '#ff7a2c', 3.4); A.matter.line(c, q, '#fff0b0', 1.3); } }); },
    over(c, job, a) { const f = job.form; if (!job.calm) for (let i = 0; i < 4; i++) { const u = (job.t * .35 + i / 4) % 1; K.V.puff(c, lerp(f.x0, f.x1, .2 + .6 * H(i + job.seed)) + sin(u * 6 + i) * 5, f.top + 4 - u * f.h * .4, 6 + 10 * u, .28 * sin(u * PI) * a, '#fff2e0'); } K.embers(c, (f.x0 + f.x1) / 2, f.bottom - f.h * .3, f.w * .8, f.h * .9, job.t, job.calm ? 1 : 3, job.seed, a); }
  });
})(MagicArt);
