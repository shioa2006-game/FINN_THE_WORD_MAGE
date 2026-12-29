/* 火。体の上の縁に根を下ろした炎が、体の奥から立ちのぼる。顔の前には置かない。
   奥の炎 … 上の縁と肩・背から。体に隠れるので、根もとが浮かない
   手前の炎 … すそや側面の低い所にだけ、小さく
   体の面 … 炎の側から当たる照り返し
   すでに炎を持つ対象（炉・暖炉・ろうそく・松明・街灯・ヒノコトカゲ・校長の灯）では描かない */
(K => {
  'use strict';
  const { A, hash: H, calm } = K, { clamp, lerp, alpha } = A, { sin, cos, max, min, round, abs, PI } = Math;
  // ---- 炎の舌 ---- 根もとは動かず、まんなかはふくらみ、先ほど遅れて大きくしなる
  const SEG = 7, shape = [.52, .92, 1, .86, .62, .36, .14, 0];
  function tongue(c, x, y, w, h, t, s, lean) {
    const L = [], R = []; for (let i = 0; i <= SEG; i++) { const u = i / SEG, sway = (sin(t * 6.2 - u * 3.4 + s) * .13 + sin(t * 10.7 - u * 5 + s * 2.3) * .05) * u ** 1.3 * h + lean * u * h, z = w * .5 * shape[i] * (1 + .12 * sin(t * 8 + i * 1.9 + s)); L.push([x + sway - z, y - u * h]); R.push([x + sway + z, y - u * h]); }
    c.beginPath(); c.moveTo(L[0][0], L[0][1]); for (let i = 1; i < SEG; i++) c.quadraticCurveTo(L[i][0], L[i][1], (L[i][0] + L[i + 1][0]) / 2, (L[i][1] + L[i + 1][1]) / 2); c.lineTo(L[SEG][0], L[SEG][1]); for (let i = SEG - 1; i > 0; i--) c.quadraticCurveTo(R[i][0], R[i][1], (R[i][0] + R[i - 1][0]) / 2, (R[i][1] + R[i - 1][1]) / 2); c.lineTo(R[0][0], R[0][1]); c.quadraticCurveTo(x, y + w * .22, L[0][0], L[0][1]); c.closePath(); return L[SEG];
  }
  const LAYERS = [[1, 1, 0, ['rgba(255,150,46,0)', '#ff9a32', '#f56a22', '#d83a20']], [.7, .76, .35, ['rgba(255,196,72,0)', '#ffc648', '#ffac34', '#f97e24']], [.4, .5, .7, ['rgba(255,246,190,.2)', '#fff3b4', '#ffe573', '#ffc544']]];
  /* 炎を1つ。(x,y) は根もと、w は幅、h は高さ、lean は傾き、a は濃さ。根もとは下地になじむように薄い */
  // 塗りは高さ1の作り置き。塗る瞬間だけ座標を縦に伸ばして使う
  const paints = new Map(), fillOf = (c, cols) => { let g = paints.get(cols); if (!g) { g = c.createLinearGradient(0, .05, 0, -1); cols.forEach((k, j) => g.addColorStop([0, .2, .55, 1][j], k)); paints.set(cols, g); } return g; };
  K.flame = (c, x, y, w, h, t, s = 0, lean = 0, a = 1, o = {}) => {
    if (a <= .02 || h < 2) return; const g0 = c.globalAlpha, beat = .86 + .14 * sin(t * 4.3 + s * 1.7) + .06 * sin(t * 9.1 + s); h *= beat;
    LAYERS.forEach(([p, q, d, cols], i) => {
      const hh = h * q, tip = tongue(c, x, y, w * p, hh, t + d * .05, s + d, lean);
      if (!i && !o.bare) { c.globalAlpha = g0 * a * .5; c.strokeStyle = '#7c1f1c'; c.lineWidth = max(1, w * .05); c.stroke(); }
      c.globalAlpha = g0 * a; c.fillStyle = fillOf(c, o.cols ? o.cols[i] : cols); c.save(); c.translate(0, y); c.scale(1, hh); c.fill(); c.restore();
      if (!i && !o.still) { const k = (t * .8 + s * .37) % 1; if (k < .5) { const r = w * .085 * (1 - k * 2); c.fillStyle = '#ff9a32'; c.beginPath(); c.ellipse(tip[0] + sin(k * 9 + s) * w * .16, tip[1] - h * (.04 + k * .5), r * .8, r * 1.5, 0, 0, 7); c.fill(); } }
    }); c.globalAlpha = g0;
  };
  /* 面に根を下ろした炎。根もとは熱で色づき、大小3つの舌がひとかたまりで立つ。下は面にとけこみ、輪郭の線は引かない */
  const ROOTED = [['rgba(255,140,40,0)', 'rgba(255,140,40,.55)', '#f56a22', '#d83a20'], ['rgba(255,190,64,0)', 'rgba(255,196,72,.8)', '#ffb23a', '#f97e24'], ['rgba(255,246,190,0)', 'rgba(255,240,170,.9)', '#ffe573', '#ffc544']];
  K.lick = (c, x, y, w, h, t, s, lean, a) => {
    if (a <= .02) return; const o = c.globalAlpha; c.globalAlpha = o * a * .42; c.fillStyle = '#5a2320'; c.beginPath(); c.ellipse(x, y - h * .02, w * .72, w * .2, 0, 0, 7); c.fill(); c.globalAlpha = o; K.glow(c, x, y - h * .1, w * 1.15, '#ffae4a', .8 * a);
    for (const [d, k, q] of [[-.36, .5, 1.3], [.4, .62, 2.9], [0, 1, 0]]) K.flame(c, x + d * w, y + w * .06, w * (.5 + .4 * k), h * k * 1.12, t, s + q, lean + d * .3, a, { cols: ROOTED, still: 1, bare: 1 });
  };
  // 火の粉。昇りながら左右に揺れて消える
  K.embers = (c, x, y, w, h, t, n, seed, a = 1) => { for (let i = 0; i < n; i++) { const r = H(i * 7 + seed), k = (t * (.34 + r * .3) + r * 5) % 1, px = x + (r - .5) * w + sin(t * 2.6 + i * 2.1) * 7 * k, py = y - k * h, z = (1 - k) * 1.7 + .5; K.glow(c, px, py, z * 4.4, '#ff8a2c', .55 * (1 - k) * a); c.globalAlpha *= a; c.fillStyle = k < .5 ? '#fff0ae' : '#ffb14a'; c.beginPath(); c.ellipse(px, py, z * .75, z, 0, 0, 7); c.fill(); c.globalAlpha /= a || 1; } };

  // 奥の炎の根。上の縁を等間隔にたどり、少しだけばらす
  function roots(job) {
    const f = job.form, m = job.m, key = f; if (m.fireKey === key && m.fireBusy === job.busy && m.fire) return m.fire; const [many, big, style] = job.mat.burn, unit = clamp(min(f.w, f.h * 1.1) * .34, 13, 62) * big, n = clamp(round(f.w / (unit * .62) * many), 3, job.busy ? 5 : 11), back = [], front = [], s0 = job.seed * 3.1;
    for (let i = 0; i < n; i++) { const u = clamp((i + .5) / n + (H(i + s0) - .5) * .5 / n, .05, .95), x = lerp(f.x0, f.x1, u), y = f.roof(x), side = u * 2 - 1, up = (f.bottom - y) / f.h, k = (.62 + .55 * H(i * 3 + s0)) * (.68 + .5 * up); back.push({ x: x - side * unit * .1, y: y + unit * .42, w: unit * (.72 + .3 * H(i + 9)), h: unit * 1.72 * k, lean: side * .13, s: i * 2.17 + s0 }); }
    // 横に張り出した所からも立てる。背の高い体では、肩・ひじ・すその順に小さく
    const tall = f.h > f.w * 1.25; if (tall) for (const [v, k] of job.busy ? [[.5, .8]] : [[.62, .8], [.34, .7], [.14, .55]]) for (const d of [-1, 1]) { const y = lerp(f.bottom, f.top, v), [a, b] = f.span(y), x = d < 0 ? a : b; back.push({ x: x - d * unit * .16, y: y + unit * .3, w: unit * .7 * k, h: unit * 1.5 * k, lean: d * .16, s: v * 21 + d + s0 }); }
    // 手前。低い所だけ。顔と重なる候補は使わない
    const fn = style === 'leap' ? 3 : 2; for (let i = 0; i < fn; i++) { const u = fn === 2 ? [.2, .82][i] : [.16, .52, .86][i], y = lerp(f.bottom, f.top, tall ? .07 + .05 * H(i + s0) : .1 + .1 * H(i + s0)), [a, b] = f.span(y), x = lerp(a, b, u), z = unit * (style === 'leap' ? .62 : .46) * (.8 + .4 * H(i + s0 + 5)); if (!K.onFace(job, x, y - z * .9, z * .7)) front.push({ x, y, w: z * .8, h: z * 1.5, lean: (u - .5) * .22, s: i * 3.3 + s0 + 1 }); }
    m.fireBusy = job.busy; m.fireKey = key; return m.fire = { back, front, unit, style };
  }
  const own = e => e.kind === 'odile' || e.kind === 'forge' || e.d.fireBody || e.kind === 'river' || e.kind === 'bridge';
  K.state('fire', {
    order: 80, rate: [.42, .3], always: 1, when: (s, e) => s.fire && !own(e) && !(s.stone && !s.life) ? s.fire : 0,
    under(c, job, a) {
      const f = job.form, r = roots(job), lv = 1 + .2 * (min(3, job.level('fire')) - 1), t = job.calm ? job.t * .45 : job.t, g = K.back(a) * lv;
      K.glow(c, (f.x0 + f.x1) / 2, lerp(f.bottom, f.top, .6), max(f.w, f.h) * .72, '#ff8a34', .42 * a);
      // うすい煙が、いちばん高い所から細く
      if (!job.calm && !job.busy) for (let i = 0; i < 4; i++) { const k = (job.t * .3 + i / 4) % 1, x = lerp(f.x0, f.x1, .38 + .24 * H(i + job.seed)) + sin(k * 5 + i) * 9 * k; K.V.puff(c, x, f.top - r.unit * .9 - k * r.unit * 1.9, r.unit * (.22 + .5 * k), .34 * sin(k * PI) * a, '#6b5f78'); }
      for (const q of r.back) K.flame(c, q.x, q.y, q.w, q.h * g, t, q.s, q.lean, a, { still: job.calm });
    },
    skin(S, a, job) {
      const f = job.form, r = roots(job), pulse = job.calm ? .9 : .88 + .12 * sin(job.t * 9 + job.seed), metal = job.mat.skin === 'metal';
      S.layer('screen', .74 * a * pulse, c => {
        S.rim(c, -1.5, 2.6, '#ffb25a', 1); S.rim(c, 0, r.unit * .22, d => { const g = d.createLinearGradient(0, f.top, 0, f.bottom); g.addColorStop(0, metal ? 'rgba(255,120,50,.75)' : 'rgba(255,128,46,.5)'); g.addColorStop(1, 'rgba(255,110,40,0)'); d.fillStyle = g; d.fillRect(S.x0, S.y0, S.x1 - S.x0, S.y1 - S.y0); }, 1);
        for (const q of r.front) K.glow(c, q.x, q.y - q.h * .3, q.h * 1.3, '#ff7a28', .5);
        S.spare(c, .45);
      });
    },
    over(c, job, a) {
      const f = job.form, r = roots(job), t = job.calm ? job.t * .45 : job.t, g = K.back(a);
      for (const q of r.front) K.lick(c, q.x, q.y, q.w, q.h * g, t, q.s, q.lean, a);
      K.embers(c, (f.x0 + f.x1) / 2, lerp(f.bottom, f.top, .55), f.w * .95, f.h * .6 + r.unit * 2, t, job.calm || job.busy ? 2 : 6, job.seed, a);
    }
  });
})(MagicArt);
