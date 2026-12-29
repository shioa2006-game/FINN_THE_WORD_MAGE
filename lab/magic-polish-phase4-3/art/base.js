/* 魔法の見た目の土台（Phase 4.3）。window.MagicArt に、状態変化・発動・飛翔・着弾の描画をまとめる。
   先に要るもの：lab/object-art-phase3-0-h/kit/objects.js（ObjectArt）、lab/visual-polish-phase4-2/kit/vivid.js（ObjectArt.vivid）、js/pen.js（HV.pen）

   ・判定・保存・状態の値には触れない。渡された旗（e.s など）を読んで描くだけ
   ・乱数は番号から決める。同じ時刻なら、いつ描いても同じ絵になる
   ・K.on = false にすると、呼び出し側は元の描き方へ戻る */
(() => {
  'use strict';
  const A = window.ObjectArt, V = A.vivid, { clamp, lerp, alpha, mix, TAU } = A, { sin, cos, PI, max, min, floor, ceil, hypot } = Math;
  const K = window.MagicArt = { on: true, version: '4.3', stats: { wear: 0, skin: 0, form: 0 } };
  // 着弾と飛翔は spell.js・burst.js が上書きする。読まれていないときは、呼び出し側の元の絵が出る
  K.impact = () => false; K.finish = K.clearHits = () => {}; K.trail = null; K.takes = () => false; K.begin = () => {};
  K.calm = () => !!window.HV?.opts?.calm;
  // 0〜1 の決まった乱数
  const H = K.hash = i => { const a = sin(127.1 * i + 311.7) * 43758.5453; return a - floor(a); };
  K.smooth = u => { u = clamp(u, 0, 1); return u * u * (3 - 2 * u); };
  K.out = u => 1 - (1 - clamp(u, 0, 1)) ** 3;
  K.back = u => { u = clamp(u, 0, 1); return 1 + 2.4 * (u - 1) ** 3 + 1.4 * (u - 1) ** 2; };
  K.bell = u => u <= 0 || u >= 1 ? 0 : sin(u * PI);
  K.gone = (u, a) => 1 - K.smooth((u - a) / (1 - a)); // a から 1 にかけて消える

  // ---- 言葉の色 ---- [明るい, 主, 影, 縁]。飛んでいく言葉・着弾・しみこむ光で同じ色を使う
  K.INK = {
    ruf: ['#f2fffb', '#93efe0', '#43a9a8', '#1f5a6a'], ig: ['#fff3b8', '#ff9a3c', '#dd4a22', '#6e1c22'], ak: ['#f0fdff', '#74cdf5', '#2f86cc', '#1d3f7c'],
    gran: ['#fbeaff', '#d99bf5', '#9157c4', '#43256a'], som: ['#eeeaff', '#a9a2f4', '#6a60c4', '#2e2a66'], sil: ['#f4ffd2', '#a5dd62', '#4f9a44', '#1f4a2c'],
    tera: ['#fff3dc', '#dcb68a', '#9a7558', '#4a3238'], sana: ['#fff0f4', '#ff9dbb', '#dd5c86', '#6c2446'], vel: ['#effcff', '#7fe0fa', '#3a9fd0', '#1c4a74'],
    lumi: ['#fffef0', '#ffe884', '#e9b13a', '#7a4c1c'], ami: ['#fff2dc', '#ffb574', '#e87a4c', '#6e2c2e'], tor: ['#fffde0', '#ffe04a', '#cf9a1c', '#4a2c62'],
    vita: ['#fff0f6', '#ffa2cf', '#e0609c', '#6a2450'], nil: ['#f1f2ff', '#adb4ff', '#6a70cc', '#2a2c66'], non: ['#f6f0ff', '#d8c8ff', '#9a86d8', '#3a2c66']
  };

  // ---- 小さな筆 ----
  // 先と元が細くなる線。q は点の並び、w は中ほどの太さ
  K.ribbon = (c, q, w, col, a0 = 0, a1 = 0) => {
    const n = q.length - 1, L = [], R = [];
    for (let i = 0; i <= n; i++) { const a = q[max(0, i - 1)], b = q[min(n, i + 1)], d = hypot(b[0] - a[0], b[1] - a[1]) || 1, u = i / n, z = w * .5 * (u < .5 ? lerp(a0, 1, sin(u * PI)) : lerp(a1, 1, sin(u * PI))), nx = -(b[1] - a[1]) / d * z, ny = (b[0] - a[0]) / d * z; L.push([q[i][0] + nx, q[i][1] + ny]); R.push([q[i][0] - nx, q[i][1] - ny]); }
    c.beginPath(); c.moveTo(L[0][0], L[0][1]); for (let i = 1; i <= n; i++) c.lineTo(L[i][0], L[i][1]); for (let i = n; i >= 0; i--) c.lineTo(R[i][0], R[i][1]); c.closePath(); c.fillStyle = col; c.fill();
  };
  K.star = (c, x, y, r, col, rot = 0, thin = .2) => { c.save(); c.translate(x, y); c.rotate(rot); c.fillStyle = col; c.fill(A.soft.starPath(0, 0, r, 4, thin)); c.restore(); };
  // やわらかい光。グラデーションは作り置きの画像を使い、毎回は計算しない
  const glows = new Map();
  K.glow = (c, x, y, r, col, a = 1) => {
    if (a <= .01 || r <= 0) return; let p = glows.get(col);
    if (!p) { p = document.createElement('canvas'); p.width = p.height = 96; const g = p.getContext('2d'), q = g.createRadialGradient(48, 48, 0, 48, 48, 48); q.addColorStop(0, alpha(col, 1)); q.addColorStop(.35, alpha(col, .55)); q.addColorStop(.7, alpha(col, .16)); q.addColorStop(1, alpha(col, 0)); g.fillStyle = q; g.fillRect(0, 0, 96, 96); if (glows.size > 40) glows.delete(glows.keys().next().value); glows.set(col, p); }
    const o = c.globalAlpha; c.globalAlpha = o * min(1, a); c.drawImage(p, x - r, y - r, r * 2, r * 2); c.globalAlpha = o;
  };
  /* 小さな絵の作り置き。葉・しずく・結晶・ハートのように、同じ形を何十個も置くものは1度だけ描き、あとは画像を置く。
     paint(g) は半径1の大きさで描く。大きく見せるとき（r が 28 をこえる）は、呼び出し側が元の形を直に描く */
  const stamps = new Map(), CELL = 176, UNIT = 42;
  K.stamp = (c, key, paint, x, y, r, rot = 0, sy = 1) => {
    let p = stamps.get(key); if (!p) { p = document.createElement('canvas'); p.width = p.height = CELL; const g = p.getContext('2d'); g.translate(CELL / 2, CELL / 2); g.scale(UNIT, UNIT); g.lineCap = g.lineJoin = 'round'; paint(g); stamps.set(key, p); }
    const d = CELL / UNIT * r; c.save(); c.translate(x, y); if (rot) c.rotate(rot); c.drawImage(p, -d / 2, -d / 2 * sy, d, d * sy); c.restore();
  };
  K.stamps = () => stamps.size;
  // しずく。上がとがり、下が重い。a は傾き
  const DROP = A.pathOf(p => { p.moveTo(0, -1.5); p.bezierCurveTo(.25, -.8, .92, -.3, .86, .3); p.bezierCurveTo(.8, .95, -.8, .95, -.86, .3); p.bezierCurveTo(-.92, -.3, -.25, -.8, 0, -1.5); p.closePath(); });
  K.drop = (c, x, y, r, a = 1, tilt = 0, sy = 1) => {
    if (r <= .1 || a <= .01) return; const o = c.globalAlpha; c.globalAlpha = o * a; if (r <= 28) { K.stamp(c, 'drop', wet, x, y, r, tilt, sy); c.globalAlpha = o; return; } c.save(); c.translate(x, y); c.rotate(tilt); c.scale(r, r * sy); wet(c); c.restore(); c.globalAlpha = o;
  };
  const wet = c => {
    c.fillStyle = '#2f7fc0'; c.fill(DROP); c.scale(.8, .8); c.fillStyle = '#a5e2fa'; c.fill(DROP); c.fillStyle = '#ffffff'; c.beginPath(); c.ellipse(-.28, .02, .22, .42, .3, 0, TAU); c.fill();
  };
  K.heart = (c, x, y, r, col, rot = 0, edge) => { if (r <= .1) return; if (r <= 28) K.stamp(c, 'heart' + col + edge, g => love(g, col, edge), x, y, r, rot); else { c.save(); c.translate(x, y); c.rotate(rot); c.scale(r, r); love(c, col, edge); c.restore(); } };
  const love = (c, col, edge) => { c.save(); c.scale(.1, .1); c.beginPath(); c.moveTo(0, 9); c.bezierCurveTo(-22, -6, -7, -15, 0, -5); c.bezierCurveTo(7, -15, 22, -6, 0, 9); c.closePath(); if (edge) { c.strokeStyle = edge; c.lineWidth = 2.6; c.stroke(); } c.fillStyle = col; c.fill(); c.fillStyle = 'rgba(255,255,255,.7)'; c.beginPath(); c.ellipse(-5.4, -5.4, 2.4, 1.6, -.6, 0, TAU); c.fill(); c.restore(); };
  // ひし形の結晶（雪の粒）
  K.flake = (c, x, y, r, a, col = '#ffffff', edge = '#5aa6da') => {
    if (a <= .02) return; const o = c.globalAlpha; c.globalAlpha = o * a; if (r <= 28) K.stamp(c, 'flake' + col + edge, g => snow(g, 1, col, edge), x, y, r); else { c.save(); c.translate(x, y); snow(c, r, col, edge); c.restore(); } c.globalAlpha = o;
  };
  const snow = (c, r, col, edge) => {
    c.lineCap = 'round'; for (const [w, k] of [[r * .34, edge], [r * .17, col]]) { c.strokeStyle = k; c.lineWidth = w; c.beginPath(); for (let i = 0; i < 6; i++) { const t = i * PI / 3 + .26, X = cos(t), Y = sin(t); c.moveTo(0, 0); c.lineTo(X * r, Y * r); for (const s of [-1, 1]) { c.moveTo(X * r * .55, Y * r * .55); c.lineTo(X * r * .55 + cos(t + s * .9) * r * .34, Y * r * .55 + sin(t + s * .9) * r * .34); } } c.stroke(); }
  };

  // ---- 質感の版 ---- つなぎ目のない模様を1度だけ作り、繰り返して使う
  const N = 160, tiles = {};
  // 同じ格子点の値を画素ごとに計算し直さない。元と同じ精度で補間する。
  const noise = (seed, oct) => {
    const f = new Float32Array(N * N);
    let amp = 1, sum = 0;
    for (const s of oct) {
      const g = N / s, values = new Float64Array((s - 1) * 58 + 1);
      for (let i = 0; i < values.length; i++) values[i] = H(i + seed * 17.3 + s * 1.7);
      const phase = new Float64Array(N), first = new Uint16Array(N), next = new Uint16Array(N);
      for (let i = 0; i < N; i++) {
        const u = i / g, p = floor(u);
        first[i] = p % s; next[i] = (p + 1) % s; phase[i] = K.smooth(u - p);
      }
      for (let y = 0; y < N; y++) {
        const a = first[y] * 57, b = next[y] * 57;
        for (let x = 0; x < N; x++) {
          const i = first[x], j = next[x], u = phase[x];
          f[y * N + x] += amp * lerp(lerp(values[a+i], values[a+j], u), lerp(values[b+i], values[b+j], u), phase[y]);
        }
      }
      sum += amp; amp *= .55;
    }
    for (let i = 0; i < f.length; i++) f[i] /= sum;
    return f;
  };
  const plate = paint => { const cv = document.createElement('canvas'); cv.width = cv.height = N; const g = cv.getContext('2d'), im = g.createImageData(N, N); paint(im.data); g.putImageData(im, 0, 0); return cv; };
  const MAKE = {
    // すす：濃い所と薄い所がある、かすれた黒茶
    soot: () => { const a = noise(3, [4, 9, 20, 40]), b = noise(8, [24, 53]); return plate(d => { for (let i = 0; i < a.length; i++) { const k = K.smooth((a[i] - .40) / .2) * (.62 + .38 * b[i]); d[i * 4] = 52 + b[i] * 26; d[i * 4 + 1] = 32 + b[i] * 18; d[i * 4 + 2] = 34 + b[i] * 14; d[i * 4 + 3] = k * 255; } }); },
    // 石の肌：細かいざらつきと、うすい斑
    stone: () => { const a = noise(5, [5, 11, 24, 53, 80]), b = noise(12, [80, 160]); return plate(d => { for (let i = 0; i < a.length; i++) { const v = clamp((a[i] - .5) * 1.7 + (b[i] - .5) * .85, -1, 1); d[i * 4] = d[i * 4 + 1] = v > 0 ? 255 : 40; d[i * 4 + 2] = v > 0 ? 246 : 62; d[i * 4 + 3] = Math.abs(v) * 150; } }); },
    // 霜：白い粉。粒が立つ
    frost: () => { const a = noise(21, [7, 18, 40]), b = noise(26, [80, 160]); return plate(d => { for (let i = 0; i < a.length; i++) { const k = K.smooth((a[i] * .7 + b[i] * .5 - .42) / .3); d[i * 4] = 236 + b[i] * 19; d[i * 4 + 1] = 248; d[i * 4 + 2] = 255; d[i * 4 + 3] = k * 255; } }); }
  };
  K.tile = name => tiles[name] || (tiles[name] = MAKE[name]());
  // 模様を塗りとして使う。scale は1マスの大きさ（絵の座標での長さ）
  K.pattern = (c, name, size = 150, ox = 0, oy = 0) => { const p = c.createPattern(K.tile(name), 'repeat'); p.setTransform?.(new DOMMatrix([size / N, 0, 0, size / N, ox, oy])); return p; };
  K.warm = () => { Object.keys(MAKE).forEach(K.tile); };
  // 多数の背景を描いたあとで初めて版を作ると、縁取り画布への転送が遅くなる。
  // 小さな3面（計300 KiB）は舞台の初期化前にそろえて、以後は再利用する。
  K.warm();
  K.V = V; K.A = A;
})();
