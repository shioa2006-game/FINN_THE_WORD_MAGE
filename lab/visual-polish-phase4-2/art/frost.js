/* 人物・生き物をつつむ氷塊。原画（色かぶせを含む）には触れず、手前に重ねる。
   まんなかは澄んでいて、目・手・足もとが見える。縁の面と足もとの結晶で「閉じこめられて動けない」ことを伝える。
   V.block4(c, obj, w, h, t) は、本編 js/magic.js の M.surface の「氷」の分岐と同じ座標（足もとが 0,0）で呼ぶ */
(A => {
  'use strict';
  const V = A.vivid, M = A.matter, { rng, clamp, lerp, mix, alpha, pathOf, fill, stroke, clip, sliver, poly, TAU } = A, { el, line, shape, lin } = M, { sin, cos, PI, max, min, abs, round, ceil, hypot } = Math, C = A.frost.COLD;
  const store = new Map(); let bytes = 0;
  /* 氷塊の外形。上はふぞろいな屋根、横は途中で一度張り出す。w・h は中身の寸法 */
  function form(w, h, R) {
    const x = w * .56 + 12, y = h + 13, wide = w > h * 1.05, q = [[-x * .96, 3], [-x * 1.03, -y * .34], [-x * .93, -y * .72], [-x * .62, -y * (wide ? .97 : .95)], [-x * .1, -y * 1.045], [x * .42, -y * .985], [x * .86, -y * .79], [x * 1.04, -y * .42], [x * .97, 3], [x * .4, 9], [-x * .42, 9]].map(([a, b], i) => i === 0 || i > 7 ? [a, b] : [a + R.pm(x * .04), b + R.pm(y * .018)]);
    // 内側の面。外形より少し小さく、手前の正面になる
    const f = Math.min(15, w * .13), inn = [[q[0][0] + f * .8, 1], [q[1][0] + f * 1.25, q[1][1] + 3], [q[2][0] + f * 1.2, q[2][1] + f * .9], [q[3][0] + f * .8, q[3][1] + f * 1.15], [q[4][0], q[4][1] + f * 1.3], [q[5][0] - f * .4, q[5][1] + f * 1.25], [q[6][0] - f * 1.1, q[6][1] + f * .9], [q[7][0] - f * 1.3, q[7][1] + 2], [q[8][0] - f * .9, 1]];
    return { x, y, q, inn, f };
  }
  function build(c, w, h, seed) {
    const R = rng(seed, 4801), { x, y, q, inn, f } = form(w, h, R), out = shape(q), face = shape(inn);
    // 足もとの霜。地面にはりつく羽根の形
    el(c, 5, 7, x * 1.2, 10, alpha('#2f6aa6', .22)); for (let i = 0; i < 18; i++) { const a = i / 18 * TAU, r = x * R.in(1.06, 1.32), e = [cos(a) * r, 5 + sin(a) * r * .17]; c.fillStyle = alpha('#f3fdff', .8); c.beginPath(); sliver(c, cos(a) * x * .7, 5 + sin(a) * 6, e[0], e[1], 4.4, R.pm(2)); c.fill(); }
    // 塊の本体。まんなかは澄み、縁ほど青い
    c.save(); c.clip(out);
    c.fillStyle = lin(c, 0, -y, 0, 6, [0, alpha('#e9fbff', .42)], [.26, alpha('#c9effb', .15)], [.7, alpha('#8fd0f0', .24)], [1, alpha('#74bde8', .46)]); c.fillRect(-x * 1.2, -y * 1.2, x * 2.4, y * 1.2 + 20);
    const side = (d, a0, col) => { const L = d < 0, o = L ? [q[0], q[1], q[2], q[3]] : [q[8], q[7], q[6], q[5]], n = L ? [inn[0], inn[1], inn[2], inn[3]] : [inn[8], inn[7], inn[6], inn[5]]; for (let i = 0; i < 3; i++) { const g = shape([o[i], o[i + 1], n[i + 1], n[i]]); fill(c, g, alpha(col[i], a0[i])); line(c, [o[i + 1], n[i + 1]], alpha('#ffffff', .75), 1.1); } };
    side(-1, [.62, .72, .8], ['#a5dcf4', '#d6f4fd', '#f4fdff']); side(1, [.66, .6, .66], ['#3f8fcc', '#5aa9dc', '#93d0ee']);
    fill(c, shape([q[3], q[4], q[5], q[6], inn[6], inn[5], inn[4], inn[3]]), lin(c, 0, q[4][1], 0, q[4][1] + f * 1.6, alpha('#ffffff', .95), alpha('#c9effb', .62))); // 上の面
    for (const i of [4, 5]) line(c, [q[i], inn[i]], alpha('#6fbbe2', .7), 1);
    // 正面の広い割れ面。左上は明るく、右下は青く沈む
    fill(c, shape([inn[0], inn[1], inn[2], inn[3], [-x * .1, -y * .5], [-x * .34, 0]]), alpha('#ffffff', .13)); fill(c, shape([inn[8], inn[7], inn[6], [x * .3, -y * .56], [x * .12, 0]]), alpha('#2f86c8', .15)); line(c, [inn[3], [-x * .1, -y * .5], [-x * .34, 0]], alpha('#ffffff', .4), 1); line(c, [inn[6], [x * .3, -y * .56], [x * .12, 0]], alpha('#ffffff', .4), 1);
    // 中を走る屈折の面。顔の高さ（上から4分の1）は、左右の端だけにとどめる
    for (const [a, b, d, e, k] of [[-.78, -.5, .2, .03, .2], [-.62, -.22, .18, .02, .16], [.36, -.42, .5, .05, .16], [.5, -.16, .3, .02, .22]]) { const X = a * x, Y = b * y; fill(c, shape([[X, Y], [X + d * x * .5, Y - y * .16], [X + d * x, Y + y * .1], [X + d * x * .3, Y + y * .24]]), alpha(k > .19 ? '#ffffff' : '#4a9fd6', k)); void e; }
    // 斜めの照り。左の縁に寄せ、中央は細く
    for (const [a, wd, k] of [[-.86, .1, .5], [-.68, .035, .55], [.56, .05, .3], [.68, .1, .26]]) { c.fillStyle = lin(c, 0, -y, 0, 0, alpha('#ffffff', k), alpha('#ffffff', k * .1)); c.beginPath(); c.moveTo(a * x + y * .05, -y * .93); c.lineTo((a + wd) * x + y * .05, -y * .93); c.lineTo((a + wd) * x - y * .08, -y * .06); c.lineTo(a * x - y * .08, -y * .06); c.fill(); }
    // ひび。角から中へ、短く
    const I = [C.line, C.deep, '#78bfe2', C.mid, C.pale, C.white], crack = (px, py, a, l, wd) => { const z = [[px, py]]; let s = R.sign(); for (let i = 0; i < 4; i++) { a += s * R.in(.3, .7); s = -s; px += cos(a) * l / 4; py += sin(a) * l / 4; z.push([px, py]); } line(c, z.map(([u, v]) => [u + 1, v + 1]), alpha(I[1], .55), wd * 1.2); line(c, z, alpha('#ffffff', .95), wd); return z; };
    { const a = crack(inn[2][0], inn[2][1], .9, w * .3, 1.5); crack(...a[2], 2, w * .16, 1); const b = crack(inn[7][0], inn[7][1], PI - .7, w * .32, 1.5); crack(...b[2], PI + .5, w * .16, 1); crack(-x * .3, 4, -1.5, h * .12, 1.2); }
    // 泡
    for (let i = 0; i < 16; i++) { const d = i % 2 ? 1 : -1, X = d * x * R.in(.5, .86), Y = -y * R.in(.06, .66), r = R.in(1, 2.9); el(c, X, Y, r, r * 1.15, alpha('#ffffff', .5), alpha('#5aa9dc', .5), .7); el(c, X - r * .3, Y - r * .3, r * .3, r * .3, '#ffffff'); }
    c.restore();
    // 輪郭：外は青い線、面の折れ目は白い線
    stroke(c, face, alpha('#f6feff', .85), 1.5); stroke(c, out, alpha('#2f74ae', .85), 2.6); c.save(); c.clip(out); stroke(c, out, alpha('#ffffff', .8), 3.4); c.restore(); stroke(c, out, alpha('#2f74ae', .9), 1.5);
    // 上に積もった霜と、つらら
    V.rime(c, R, [q[2], q[3], q[4], q[5], q[6]].map(([a, b]) => [a, b]), min(8, 4 + w * .03), { step: 7 }); V.drips(c, [[q[3][0] + 4, q[3][1] + 5, 13, 2.2], [q[3][0] + 15, q[3][1] + 4, 8, 1.6], [q[5][0] + 5, q[5][1] + 6, 11, 2], [q[6][0] - 4, q[6][1] + 3, 16, 2.4]]);
    // 足もとから立つ結晶。左右の外側に寄せ、足の先は見せる
    const n = w > 150 ? 5 : 3, hh = min(h * .3, 56); for (const d of [-1, 1]) for (let i = n - 1; i >= 0; i--) V.gorge.spike(c, d * (x * (1.02 - i * .13) + (i ? 0 : 2)), 7 + (i % 2) * 3, hh * [.92, .6, .38, .5, .3][i] * R.in(.85, 1.1), 9 + hh * .16 - i, d * (7 - i * 2)); for (let i = 0; i < 9; i++) el(c, R.pm(x), 9 + R.pm(2), R.in(6, 15), R.in(2, 3.6), alpha('#ffffff', .82));
  }
  V.block4 = (c, obj, w, h, t) => {
    const seed = 1 + (obj.no || 0) % 5, m = c.getTransform(), q = clamp(ceil(hypot(m.a, m.b) * 2 - .02) / 2, 1, 3), key = [round(w), round(h), seed, q].join('/'), X = w * .56 + 12, x0 = -X * 1.4 - 12, y0 = -h * 1.08 - 34, W = -x0 * 2, H = -y0 + 24; let p = store.get(key);
    if (!p) { const cv = document.createElement('canvas'); cv.width = ceil(W * q); cv.height = ceil(H * q); const g = cv.getContext('2d'); g.scale(q, q); g.translate(-x0, -y0); g.lineJoin = g.lineCap = 'round'; build(g, w, h, seed); p = cv; while (store.size > 11 || bytes + cv.width * cv.height * 4 > 12e6 && store.size) { const [k, o] = store.entries().next().value; bytes -= o.width * o.height * 4; o.width = 0; store.delete(k); } bytes += cv.width * cv.height * 4; store.set(key, p); } else { store.delete(key); store.set(key, p); }
    c.drawImage(p, x0, y0, W, H); V.twinkle(c, [[-X * .8, -h * .82, 9], [X * .84, -h * .7, 10], [X * .7, -h * .16, 7], [-X * .9, -h * .24, 7]], t + seed, V.calm());
  };
  V.block4.stats = () => ({ tiles: store.size, bytes }); V.block4.clear = () => { store.forEach(o => { o.width = 0; }); store.clear(); bytes = 0; };
})(ObjectArt);
