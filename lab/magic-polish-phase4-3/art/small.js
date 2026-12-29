/* 小さな状態：なかま・きず・重い・やわらかい。どれも体の外か縁に置き、元の絵を隠さない */
(K => {
  'use strict';
  const { A, hash: H } = K, { lerp, clamp } = A, { sin, cos, PI, max, min, floor } = Math;
  // なかま。心が通った印のハート。体の外側の肩先でゆっくり弾む
  K.state('pal', { order: 110, rate: [.5, .4], when: (s, e) => s.pal && !e.d.person && !/\bami\b/.test(e.d.tags || ''), over(c, job, a) { const f = job.form, y = max(f.top + 4, lerp(f.bottom, f.top, .92)), [, x] = f.span(y), r = clamp(f.h * .08, 7, 13), b = job.calm ? 0 : sin(job.t * 2.2) * 2.4, X = x + r * 1.35; K.glow(c, X, y - r * .4 + b, r * 2, '#ffb0a0', .45 * a); K.heart(c, X, y - r * .4 + b, r * K.back(a) * (1 + (job.calm ? 0 : .06 * sin(job.t * 5))), '#ff7f92', .16, '#8a2c4c'); } });
  // きず。人物と生き物は、足をひきずる・目をつぶるなどの演技（Motion）が伝えるので、ここでは描かない。物には、ふちの明るい割れ目を1本
  K.state('hurt', {
    order: 48, rate: [.2, .4], when: (s, e) => s.hurt && !HV.castArt?.has(e) && !e.max && e.kind !== 'lotta' ? 1 : 0,
    over(c, job, a) { const f = job.form, z = clamp(min(f.w, f.h) / 90, .8, 2), q = [[-.06, .74], [.05, .56], [-.05, .42], [.07, .2], [.02, .1]].slice(0, 2 + Math.ceil(3 * a)).map(([u, v]) => { const y = lerp(f.bottom, f.top, v), [l, r] = f.span(y); return [(l + r) / 2 + u * f.w, y]; }); K.ribbon(c, q.map(([x, y]) => [x + 1.3 * z, y + .8 * z]), 5.4 * z, 'rgba(255,236,204,.75)', .1, .1); K.ribbon(c, q, 4.6 * z, 'rgba(48,26,48,.92)', .1, .1); for (const [i, d] of [[1, 1], [2, -1], [3, 1]]) if (q[i]) K.ribbon(c, [q[i], [q[i][0] + d * 7 * z, q[i][1] - 3 * z], [q[i][0] + d * 13 * z, q[i][1] + 2 * z]], 2.4 * z, 'rgba(48,26,48,.85)', 1, 0); }
  });
  /* 白ぬけ（言葉が1つ抜けた姿）。物語の表現なので、色と動きは元の値のまま。言葉が戻ると、0.7 秒かけて色が返ってくる */
  K.state('lost', { order: 200, rate: [.01, .7], when: (s, e, view) => !view && e.lost?.length ? 1 : 0, skin(S, a, job) { S.layer('source-over', a, c => { S.all(c, 'rgba(246,246,255,.86)'); const h = S.y1 - S.y0; c.fillStyle = `rgba(200,206,240,${(.2 + sin(job.t * 2) * .1).toFixed(2)})`; c.fillRect(S.x0, S.y0 + (job.t * .14 % 1.2 - .1) * h, S.x1 - S.x0, h * .05); }); } });
  // 重い。足もとの地面がしずみ、細いひびが走る。落ちる線が体の両わきに
  K.state('heavy', {
    order: 5, rate: [.25, .35], when: s => s.heavy && !s.up,
    under(c, job, a) { const f = job.form, x = (f.x0 + f.x1) / 2, w = f.w * .62 * K.out(a); c.save(); c.globalAlpha *= a; c.fillStyle = 'rgba(40,26,58,.34)'; c.beginPath(); c.ellipse(x, f.bottom + 2, w, max(6, w * .19), 0, 0, 7); c.fill(); for (let i = 0; i < 7; i++) { const g = i / 7 * PI * 2 + .3 + H(i + job.seed) * .5, q = [[cos(g) * w * .72, sin(g) * w * .14], [cos(g + .1) * w * .98, sin(g + .1) * w * .2], [cos(g - .06) * w * (1.14 + .2 * H(i)), sin(g - .06) * w * .26]].map(([u, v]) => [x + u, f.bottom + 3 + v]); A.matter.line(c, q.map(([u, v]) => [u, v + 1.4]), 'rgba(255,240,214,.6)', 1.6); A.matter.line(c, q, 'rgba(58,36,58,.85)', 2); } c.restore(); },
    // 体の両わきを、下へ押す線。上は細く消え、下は小さな矢じりで止まる
    over(c, job, a) { const f = job.form, l = clamp(f.h * .2, 14, 44), z = clamp(f.h / 90, .9, 2); for (const d of [-1, 1]) for (let i = 0; i < 2; i++) { const u = job.calm ? .5 : (job.t * .62 + i * .5 + (d > 0 ? .25 : 0)) % 1, y = lerp(f.top + f.h * .34, f.bottom - 4, K.smooth(u)), x = d < 0 ? f.x0 - (7 + i * 8) * z : f.x1 + (7 + i * 8) * z, k = a * sin(u * PI), o = c.globalAlpha; c.globalAlpha = o * k; for (const [w, col] of [[3.8, 'rgba(66,44,92,.85)'], [1.7, '#f3e2ff']]) { c.strokeStyle = col; c.lineWidth = w * z; c.lineCap = c.lineJoin = 'round'; c.beginPath(); c.moveTo(x, y - l * (1 - .5 * i)); c.lineTo(x, y); c.moveTo(x - 4.4 * z, y - 4.6 * z); c.lineTo(x, y); c.lineTo(x + 4.4 * z, y - 4.6 * z); c.stroke(); } c.globalAlpha = o; } }
  });
  // やわらかい。つやが丸くのり、体の両わきで「ぷる」と空気が揺れる（伸び縮みは本編が行う）
  K.state('soft', {
    order: 55, rate: [.4, .4], when: s => s.soft,
    skin(S, a, job) { const z = clamp(job.form.h * .05, 3, 10); S.layer('screen', a * .8, c => { S.rim(c, z * .6, z * .9, '#ffe6f0', .5); S.rim(c, z * .25, z * .35, '#ffffff', .6); S.spare(c, .5); }); },
    over(c, job, a) { const f = job.form, y = lerp(f.bottom, f.top, .42), k = job.calm ? 0 : sin(job.t * 7), l = f.h * .15, z = clamp(f.h / 90, .9, 2); for (const d of [-1, 1]) for (let i = 0; i < 2; i++) { const x = (d < 0 ? f.x0 : f.x1) + d * (7 + i * 7 + k * 2.4) * z, h = l * (1 - i * .32), q = []; for (let j = -6; j <= 6; j++) q.push([x - d * (j / 6) ** 2 * h * .34, y + j / 6 * h]); const o = c.globalAlpha; c.globalAlpha = o * a; K.ribbon(c, q, 4.6 * z, 'rgba(150,70,110,.5)'); K.ribbon(c, q, 2.8 * z, '#ffe0ec'); c.globalAlpha = o; } }
  });
})(MagicArt);
