/* 第一章の環境オブジェクト　素材一式（Phase 3.0-H で作成）
   自動で作ったファイル。直すときは、下に名前のある元のファイルを直し、python -B tools/bundle.py をもう一度動かす。
   先に要るもの：js/core.js（HV）と js/pen.js（HV.pen）。ほかの研究室のファイルは要らない。使い方は INTEGRATION_GUIDE.md */

/* ==== object-art/art/material.js ==== */
/* 環境オブジェクトの共通部品：決まった乱数、形の計算、材質の色、木の皮。
   座標は本編と同じ。足もとの中央が (0,0)、上が負の y、光は左上から。 */
window.ObjectArt = (() => {
  'use strict';
  const H = window.HV, P = H.pen, TAU = Math.PI * 2;
  const { sin, cos, PI, abs, max, min, hypot, sqrt, floor, atan2 } = Math;
  const clamp = H.clamp, lerp = H.lerp;

  // ---- 乱数：同じ番号と用途からは、いつも同じ列が出る ----
  function rng(seed, use = 0) {
    let a = (Math.imul(Math.round(seed * 16) + 7, 0x9E3779B1) ^ Math.imul(use + 11, 0x85EBCA6B)) >>> 0;
    const r = () => {
      a = (a + 0x6D2B79F5) | 0;
      let t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
    r.in = (a, b) => a + (b - a) * r();
    r.pm = v => (r() * 2 - 1) * v;
    r.pick = list => list[floor(r() * list.length)];
    r.sign = () => (r() < .5 ? -1 : 1);
    return r;
  }
  // 1次元のなめらかな揺らぎ
  function wave1(R, n) {
    const q = Array.from({ length: n + 3 }, () => R() * 2 - 1);
    return u => {
      const x = clamp(u, 0, 1) * n, i = floor(x), f = x - i, k = f * f * (3 - 2 * f);
      return lerp(q[i], q[i + 1], k);
    };
  }

  // ---- 色 ----
  const hexes = new Map();
  const rgb = h => {
    let v = hexes.get(h);
    if (!v) hexes.set(h, v = [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16)));
    return v;
  };
  const mix = P.mix, alpha = P.a;
  // 色を暗い順に並べた帯。値 0〜n-1 の間は混ぜる
  const ramp = (cols, v) => {
    const x = clamp(v, 0, cols.length - 1), i = min(cols.length - 2, floor(x));
    return x === i ? cols[i] : mix(cols[i], cols[i + 1], x - i);
  };
  const lum = h => { const [r, g, b] = rgb(h); return (.2126 * r + .7152 * g + .0722 * b) / 255; };
  // 明るさを残したまま、別の材質の色へ置き換える
  const recolor = (cols, to) => cols.map(h => ramp(to, lum(h) * 1.18 * (to.length - 1)));

  /* 役割：対象＝魔法をかけられる物／背景＝飾り。
     背景は線を持たず、明暗の幅を狭めて、場面の空気の色へ寄せる。 */
  const HAZE = '#7f8d86';
  const tone = (cols, role, haze = HAZE, k = .34) => role === 'scenery'
    ? cols.map(h => mix(h, haze, k)) : cols;

  // ---- 材質の色（暗い順） ----
  const PALETTE = {
    rock:  ['#352f4a', '#534d6b', '#77718d', '#9d97ab', '#c2bbc3', '#e6ddd6'],
    pebble:['#3b3c52', '#596076', '#7f8898', '#a5abb3', '#c8c9c8', '#ebe6dc'],
    hot:   ['#3a1626', '#6b1f2b', '#a52f28', '#db5426', '#ff8f3a', '#ffd487'],
    moss:  ['#2f4d3c', '#456b3f', '#6b8f45', '#9ab455', '#c9d474'],
    green: ['#123b45', '#1b5650', '#2c7650', '#549a4e', '#8dc156', '#d0e67f'],
    autumn:['#4a213d', '#7c2f3f', '#b04634', '#d96a31', '#f29a3f', '#ffd270'],
    bark:  ['#33212f', '#533439', '#7a4e42', '#a06d4d', '#c8925f', '#eec184'],
    wood:  ['#6b4236', '#9a6644', '#c89058', '#e5b878', '#f6d79d'],
    char:  ['#17121c', '#241c27', '#362b35', '#4f434b', '#756a6e', '#a59c9b'],
    carved:['#3c3850', '#5a566f', '#7f7b91', '#a5a1b0', '#c9c4cb', '#ece6e2']
  };
  // 線の色は材質ごと。黒一色にはしない
  const LINE = { rock: '#2f2942', pebble: '#30304a', leaf: '#17363c', bark: '#33202c', wood: '#5a3230', char: '#120d18' };

  // ---- 形 ----
  // 点列をなめらかな閉じた線にする（Path2D か描画面のどちらにも書ける）
  function smooth(c, q, open) {
    const n = q.length, g = i => open ? q[clamp(i, 0, n - 1)] : q[(i + n) % n];
    c.moveTo(q[0][0], q[0][1]);
    for (let i = 0; i < (open ? n - 1 : n); i++) {
      const a = g(i - 1), b = g(i), d = g(i + 1), e = g(i + 2);
      c.bezierCurveTo(b[0] + (d[0] - a[0]) / 6, b[1] + (d[1] - a[1]) / 6, d[0] - (e[0] - b[0]) / 6, d[1] - (e[1] - b[1]) / 6, d[0], d[1]);
    }
    if (!open) c.closePath();
  }
  const poly = (c, q) => { q.forEach((p, i) => i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1])); c.closePath(); };
  const pathOf = f => { const p = new Path2D(); f(p); return p; };
  const fill = (c, p, col) => { c.fillStyle = col; c.fill(p); };
  const stroke = (c, p, col, w) => { c.strokeStyle = col; c.lineWidth = w; c.lineCap = c.lineJoin = 'round'; c.stroke(p); };
  const clip = (c, p, f) => { c.save(); c.clip(p); f(); c.restore(); };
  // とがった筆あと：a から b へ、中ほどだけ太い
  function sliver(c, ax, ay, bx, by, w, bend = 0) {
    const dx = bx - ax, dy = by - ay, l = hypot(dx, dy) || 1, nx = -dy / l, ny = dx / l, mx = (ax + bx) / 2 + nx * bend, my = (ay + by) / 2 + ny * bend;
    c.moveTo(ax, ay);
    c.quadraticCurveTo(mx + nx * w, my + ny * w, bx, by);
    c.quadraticCurveTo(mx - nx * w, my - ny * w, ax, ay);
  }
  // 点の列 [x,y,r] に沿った左右の縁
  function sides(q) {
    const L = [], R = [], n = q.length;
    for (let i = 0; i < n; i++) {
      const a = q[max(0, i - 1)], b = q[min(n - 1, i + 1)], dx = b[0] - a[0], dy = b[1] - a[1], l = hypot(dx, dy) || 1;
      const nx = dy / l, ny = -dx / l; // 進む向きの左手
      L.push([q[i][0] + nx * q[i][2], q[i][1] + ny * q[i][2], nx, ny]);
      R.push([q[i][0] - nx * q[i][2], q[i][1] - ny * q[i][2], -nx, -ny]);
    }
    return { L, R };
  }
  // いまの点から、点列をなめらかにたどる
  function along(c, q) {
    const n = q.length, g = i => q[clamp(i, 0, n - 1)];
    for (let i = 0; i < n - 1; i++) {
      const a = g(i - 1), b = g(i), d = g(i + 1), e = g(i + 2);
      c.bezierCurveTo(b[0] + (d[0] - a[0]) / 6, b[1] + (d[1] - a[1]) / 6, d[0] - (e[0] - b[0]) / 6, d[1] - (e[1] - b[1]) / 6, d[0], d[1]);
    }
  }
  // 左右の縁の間を埋めた形。u0,u1 は幅の中の範囲（-1＝左の縁、1＝右の縁）
  function limbPath(q, u0 = -1, u1 = 1, jag) {
    const { L } = sides(q), at = (i, u) => [q[i][0] - L[i][2] * q[i][2] * u, q[i][1] - L[i][3] * q[i][2] * u];
    const a = q.map((_, i) => at(i, u0)), b = q.map((_, i) => at(i, jag ? jag(i / (q.length - 1), u1) : u1)).reverse();
    return pathOf(p => { p.moveTo(a[0][0], a[0][1]); along(p, a); p.lineTo(b[0][0], b[0][1]); along(p, b); p.closePath(); });
  }

  return {
    H, P, TAU, rng, wave1, clamp, lerp, rgb, mix, alpha, ramp, lum, recolor, tone, HAZE, PALETTE, LINE,
    smooth, along, poly, pathOf, fill, stroke, clip, sliver, sides, limbPath, kinds: {}
  };
})();
;

/* ==== object-art/art/foliage.js ==== */
/* 葉の房・花・しげみ。
   葉は1枚ずつ形と位置を決め、明るさの段ごとにまとめて塗る。暗い葉から先に置くので、
   明るい葉の輪郭がそのまま房の形になる。 */
(A => {
  'use strict';
  const { rng, clamp, lerp, mix, alpha, PALETTE, LINE, pathOf, fill, stroke, clip, sliver, tone, recolor, TAU } = A;
  const { sin, cos, PI, max, min, hypot, sqrt, floor, atan2, abs } = Math;

  // 葉1枚：根もと(x,y)から向き a へ長さ l。両側のふくらみで先をとがらせる
  function leaf(c, x, y, a, l, w = .34) {
    const ca = cos(a), sa = sin(a), tx = x + ca * l, ty = y + sa * l;
    const mx = x + ca * l * .42, my = y + sa * l * .42, nx = -sa * l * w, ny = ca * l * w;
    c.moveTo(x, y);
    c.quadraticCurveTo(mx + nx, my + ny, tx, ty);
    c.quadraticCurveTo(mx - nx, my - ny, x, y);
  }

  /* 房を1つ作る。k＝{x,y,z,r,light,size,n}。light は樹冠全体から見た明るさ。
     戻り値の葉は {x,y,a,l,v,edge}。v は 0(暗)〜5(明) */
  function cluster(R, k) {
    const out = [], { r, size } = k, squash = k.squash || .82;
    const phase = R() * TAU, bumps = 3 + floor(R() * 3), amp = .1 + R() * .1;
    const reach = a => 1 + amp * sin(a * bumps + phase) + amp * .6 * sin(a * (bumps + 2) - phase);
    const put = (a, d, edge) => {
      const lx = cos(a) * d * reach(a), ly = sin(a) * d * squash * reach(a);
      const nz = sqrt(max(0, 1 - min(1, d * d)));
      // 左上からの光。房の中の丸みと、樹冠全体の丸みを足し合わせる
      const local = -lx * .62 - ly * .95 + nz * .22;
      const v = 2.12 + k.light * 1.5 + local * 1.85 + R.pm(.45);
      // 縁の葉は外へ開き、内側の葉は左右へ流れて先が下がる
      const dir = edge ? atan2(ly * .8 + .2 + R.pm(.35), lx + R.pm(.45)) : atan2(ly * .7 + .42 + R.pm(.55), lx * 1.1 + R.pm(.9));
      const l = size * (edge ? R.in(.9, 1.35) : R.in(.78, 1.2)), back = edge ? .25 : .5;
      out.push({ x: k.x + lx * r - cos(dir) * l * back, y: k.y + ly * r - sin(dir) * l * back, a: dir, l, v, edge });
    };
    const rim = floor(k.n * .36), inner = k.n - rim;
    for (let i = 0; i < rim; i++) put((i + R.pm(.45)) / rim * TAU, R.in(.72, .98), 1);
    for (let i = 0; i < inner; i++) put(R() * TAU, sqrt(R()) * .84, 0);
    return out;
  }
  // 房の芯。葉のすき間から向こうが見えすぎないようにする暗い面
  function core(c, k, cols, R) {
    const n = 11, q = [], f = R() * TAU;
    for (let i = 0; i < n; i++) {
      const a = i / n * TAU, d = k.r * (.66 + .12 * sin(a * 3 + f) + R.pm(.06));
      q.push([k.x + cos(a) * d, k.y + sin(a) * d * (k.squash || .82) + k.r * .05]);
    }
    fill(c, pathOf(p => A.smooth(p, q)), cols);
  }

  /* 葉の並びを塗る。cols は暗い順の6色。
     lod 2＝すべて／1＝細い照りと葉脈を省く／0＝明るさの段を減らし、縁の葉は残す */
  function paintLeaves(c, list, cols, lod, wide) {
    const bins = [[], [], [], [], [], []];
    for (const f of list) {
      let v = clamp(floor(f.v), 0, 5);
      if (lod === 0) { v = v >= 4 ? 4 : v >= 2 ? 3 - (v === 2) : 1; if (!f.edge && f.skip) continue; }
      bins[v].push(f);
    }
    bins.forEach((b, v) => {
      if (!b.length) return;
      c.fillStyle = cols[v]; c.beginPath();
      for (const f of b) leaf(c, f.x, f.y, f.a, f.l * (lod === 0 && !f.edge ? 1.25 : 1), wide || .34);
      c.fill();
    });
    if (lod < 2) return;
    // 光を受ける葉だけに、短い葉脈の照りと下側の影
    c.lineCap = 'round'; c.lineWidth = .5; c.strokeStyle = mix(cols[5], '#ffffff', .35); c.globalAlpha *= .6; c.beginPath();
    for (const f of list) if (f.v >= 4.35 && f.mark) { c.moveTo(f.x + cos(f.a) * f.l * .2, f.y + sin(f.a) * f.l * .2); c.lineTo(f.x + cos(f.a) * f.l * .78, f.y + sin(f.a) * f.l * .78); }
    c.stroke(); c.globalAlpha /= .6;
  }

  // ---- 花 ----
  const BLOOM = {
    white: ['#fffdf6', '#e6dcea', '#f6b94a'], pink: ['#ffc2d2', '#ee86a8', '#ffe08a'],
    rose:  ['#ff9db8', '#d65f8c', '#ffe59a'], sky: ['#cfe0ff', '#93a8e6', '#ffe59a'], stone: ['#d9d4da', '#a39db0', '#8b8599']
  };
  // 5弁の花。tilt で横を向ける。花びらの根もとを濃く、芯は小さな黄色
  function flower(c, x, y, r, col, rot = 0, tilt = 1, lod = 2, ink = LINE.leaf) {
    const [a, b, d] = BLOOM[col];
    c.save(); c.translate(x, y); c.rotate(rot); c.scale(1, tilt);
    c.beginPath();
    for (let i = 0; i < 5; i++) {
      const t = i * TAU / 5, q = t + .62, e = t - .62;
      c.moveTo(0, 0);
      c.bezierCurveTo(cos(e) * r * 1.02, sin(e) * r * 1.02, cos(t - .2) * r * 1.2, sin(t - .2) * r * 1.2, cos(t) * r * 1.0, sin(t) * r * 1.0);
      c.bezierCurveTo(cos(t + .2) * r * 1.2, sin(t + .2) * r * 1.2, cos(q) * r * 1.02, sin(q) * r * 1.02, 0, 0);
    }
    if (lod) { c.strokeStyle = alpha(ink, .55); c.lineWidth = max(.5, r * .13); c.lineJoin = 'round'; c.stroke(); }
    c.fillStyle = a; c.fill();
    if (lod) {
      c.fillStyle = b; c.globalAlpha *= .72; c.beginPath();
      for (let i = 0; i < 5; i++) { const t = i * TAU / 5; sliver(c, 0, 0, cos(t) * r * .66, sin(t) * r * .66, r * .2); }
      c.fill(); c.globalAlpha /= .72;
    }
    c.fillStyle = d; c.beginPath(); c.arc(0, 0, r * .27, 0, TAU); c.fill();
    if (lod > 1) { c.fillStyle = '#fffbe6'; c.beginPath(); c.arc(-r * .08, -r * .1, r * .1, 0, TAU); c.fill(); }
    c.restore();
  }
  // 咲いていく途中の大きさ。u＝その花の順番(0〜1)、grow＝全体の進み(0〜1)
  const pop = (grow, u) => { if (grow === undefined || grow >= 1) return 1; const k = clamp((grow * 1.7 - u * 1.25) / .42, 0, 1); return k <= 0 ? 0 : 1 + 2.4 * Math.pow(k - 1, 3) + 1.4 * Math.pow(k - 1, 2); };
  // つぼみ
  function bud(c, x, y, r, col, a) {
    const [f, g] = BLOOM[col];
    c.save(); c.translate(x, y); c.rotate(a);
    c.fillStyle = g; c.beginPath(); leaf(c, 0, 0, 0, r * 1.7, .5); c.fill();
    c.fillStyle = f; c.beginPath(); leaf(c, r * .1, -r * .1, -.08, r * 1.35, .3); c.fill();
    c.restore();
  }
  // 地面の草の株。向きのある細い葉
  function tuft(c, x, y, h, cols, R, n = 7, spread = 1) {
    for (let i = 0; i < n; i++) {
      const u = (i + .5) / n * 2 - 1, l = h * R.in(.55, 1.05) * (1 - abs(u) * .25), bx = x + u * h * .3 * spread, tx = bx + u * h * .55 * spread + R.pm(h * .12), w = h * .055 + .35;
      c.fillStyle = cols[min(cols.length - 1, floor(R() * cols.length))];
      c.beginPath(); c.moveTo(bx - w, y); c.quadraticCurveTo(lerp(bx, tx, .3) - w * .6, y - l * .62, tx, y - l); c.quadraticCurveTo(lerp(bx, tx, .3) + w * 1.1, y - l * .5, bx + w, y); c.fill();
    }
  }

  Object.assign(A, { pop, leaf, cluster, core, paintLeaves, flower, bud, tuft, BLOOM });
})(ObjectArt);
;

/* ==== object-art/art/tree.js ==== */
/* 木の皮と、背景用の広葉樹。
   樹形の値 → 葉が茂る範囲 → 光を求めて伸びる枝 → 枝先の葉の房、の順に育てる。
   葉は必ず枝先に付くので、浮いた葉や途中で切れた枝は生まれない。 */
(A => {
  'use strict';
  const { rng, wave1, clamp, lerp, mix, alpha, PALETTE, LINE, pathOf, fill, stroke, clip, sliver, sides, limbPath, smooth, tone, TAU } = A;
  const { sin, cos, PI, max, min, hypot, sqrt, floor, atan2, abs, pow } = Math;

  /* 木の皮を張る。q は [x,y,半径] の列（根もと→先）。
     光の当たる側を法線から決めるので、立った幹にも倒れた丸太にも使える。 */
  function bark(c, q, cols, R, o = {}) {
    const lod = o.lod ?? 2, body = limbPath(q), { L } = sides(q), n = q.length;
    const mid = L[n >> 1], lit = -(mid[2] * -.8 + mid[3] * -.6) > 0 ? 1 : -1; // u の符号が lit の側が明るい
    const len = q.reduce((s, p, i) => i ? s + hypot(p[0] - q[i - 1][0], p[1] - q[i - 1][1]) : 0, 0), big = max(...q.map(p => p[2]));
    const at = (t, u) => { const x = clamp(t, 0, 1) * (n - 1), i = min(n - 2, floor(x)), f = x - i, r = lerp(q[i][2], q[i + 1][2], f), nx = lerp(L[i][2], L[i + 1][2], f), ny = lerp(L[i][3], L[i + 1][3], f); return [lerp(q[i][0], q[i + 1][0], f) - nx * r * u, lerp(q[i][1], q[i + 1][1], f) - ny * r * u, r]; };
    fill(c, body, cols[2]);
    clip(c, body, () => {
      // 影の側。境目は皮のひだに合わせて波立たせる
      const w1 = wave1(R, max(3, floor(len / 9))), w2 = wave1(R, max(3, floor(len / 14)));
      const band = (u0, u1, w, amp) => { const m = max(6, floor(len / 4)), a = [], b = []; for (let i = 0; i <= m; i++) { const t = i / m; a.push(at(t, u0 * lit)); b.push(at(t, (u1 + w(t) * amp) * lit)); } return pathOf(p => { p.moveTo(a[0][0], a[0][1]); a.forEach(k => p.lineTo(k[0], k[1])); b.reverse().forEach(k => p.lineTo(k[0], k[1])); p.closePath(); }); };
      fill(c, band(-1.3, .12, w1, .2), cols[1]);
      fill(c, band(-1.3, -.5, w2, .2), cols[0]);
      if (lod) fill(c, band(-1.3, -.9, w1, .06), mix(cols[0], cols[2], .5)); // 縁の照り返し
      fill(c, band(1.3, .5, w2, .2), cols[3]);
      if (lod) fill(c, band(1.3, .8, w1, .16), cols[4]);
      if (!lod || big < 3.4) return;
      // 縦のひだ：濃い溝と、その脇の細い照り
      const count = min(90, floor(len * big / (o.coarse ? 26 : 17)));
      const dark = pathOf(p => {
        const glint = [];
        for (let i = 0; i < count; i++) {
          const t = R(), u = R.pm(.92), k = sqrt(1 - u * u), l = R.in(.35, 1) * min(34, 9 + big * 1.4) / len, [x, y, r] = at(t, u), [x2, y2] = at(min(1, t + l), u + R.pm(.16));
          sliver(p, x, y, x2, y2, (.5 + R() * 1.1) * k * min(1.6, r / 9) * (o.deep || 1), R.pm(2.2));
          if (u * lit > -.35 && R() < .75) glint.push([x, y, x2, y2, k]);
        }
        p.glint = glint;
      });
      c.fillStyle = alpha(cols[0], .82); c.fill(dark);
      if (lod > 1) {
        c.fillStyle = cols[5]; c.globalAlpha *= .5; c.beginPath();
        const s = o.level ? [0, 1.3] : [1.4, .2];
        dark.glint.forEach(g => sliver(c, g[0] + s[0], g[1] + s[1], g[2] + s[0], g[3] + s[1], .5 * g[4]));
        c.fill(); c.globalAlpha /= .5;
      }
    });
    return { body, at, lit, len };
  }

  // ---- 樹形 ----
  const FORMS = {
    tall:  { name: '背の高い木',     h: [326, 378], w: [168, 214], clear: [.30, .40], trunk: [10, 13],   lobes: [6, 8], lean: .05, side: .10 },
    broad: { name: '横に広がる木',   h: [236, 282], w: [310, 372], clear: [.27, .35], trunk: [14, 19],   lobes: [6, 9], lean: .05, side: .10 },
    slim:  { name: '細身の木',       h: [296, 356], w: [112, 146], clear: [.22, .30], trunk: [7, 9.5],   lobes: [5, 7], lean: .05, side: .10 },
    full:  { name: '大きな樹冠の木', h: [296, 336], w: [276, 322], clear: [.21, .28], trunk: [15, 20],   lobes: [8, 11], lean: .05, side: .08 },
    lean:  { name: '傾いた木',       h: [268, 318], w: [206, 258], clear: [.30, .38], trunk: [11, 14.5], lobes: [5, 7], lean: .30, side: .16 },
    aside: { name: '片側に茂る木',   h: [262, 312], w: [236, 296], clear: [.28, .36], trunk: [12, 16],   lobes: [5, 7], lean: .12, side: .36 }
  };
  const ORDER = ['full', 'tall', 'broad', 'aside', 'slim', 'lean'];

  function traits(seed, o = {}) {
    const R = rng(seed, 1), form = o.form || ORDER[((floor(seed) % 6) + 6) % 6], F = FORMS[form], dir = R.sign();
    const h = R.in(...F.h), w = R.in(...F.w), clear = R.in(...F.clear);
    return {
      seed, form, name: F.name, h, w, clear, dir,
      trunk: R.in(...F.trunk), lobes: floor(R.in(F.lobes[0], F.lobes[1] + .99)),
      lean: F.lean > .2 ? dir * R.in(.7, 1) * F.lean : R.pm(F.lean), side: F.side > .3 ? dir * R.in(.6, 1) * F.side : R.pm(F.side),
      bow: R.pm(.09), curl: R.in(.8, 1.7), fork: R() < .3 ? R.in(.5, .8) : 0,
      tuft: R.in(.86, 1.18), dense: R.in(.88, 1.14), leaf: R.in(7.4, 9.4), hue: R.pm(1)
    };
  }

  // 光の点を茂る範囲に撒き、枝をそこへ伸ばす（3次元。z は手前が正）
  function grow(seed, o) {
    const T = traits(seed, o), R = rng(seed, 2), base = T.clear * T.h, cx = (T.lean * .75 + T.side * .5) * T.w * .5 + T.lean * T.h * .5, cy = (base + T.h) / 2 + T.h * .02;
    const rx = T.w / 2, ry = (T.h - base) / 2;
    // 樹冠は、大小の丸みの集まり。中心の丸みと、外へ張り出す丸み
    const lobes = [{ x: cx, y: cy - ry * .05, z: 0, a: rx * .62, b: ry * .7 }], off = R() * TAU;
    for (let i = 0; i < T.lobes; i++) {
      const a = off + (i + R.pm(.3)) / T.lobes * TAU, k = R.in(.52, .82), s = R.in(.3, .5);
      const bias = 1 + T.side * 1.5 * cos(a);
      lobes.push({ x: cx + cos(a) * rx * k * bias, y: cy + sin(a) * ry * k + (sin(a) < 0 ? ry * .1 : 0), z: R.pm(.6), a: rx * s * lerp(1, bias, .5) * (T.form === 'slim' ? 1.35 : 1), b: ry * s * R.in(.72, 1) });
    }
    const inside = (x, y, z) => lobes.some(l => { const dx = (x - l.x) / l.a, dy = (y - l.y) / l.b, dz = z - l.z * .5; return dx * dx + dy * dy + dz * dz * .8 < 1; });
    const points = [], want = floor(clamp(rx * ry * PI / 135, 90, 235)), gap = sqrt(rx * ry * PI / want) * .62;
    for (let i = 0; i < want * 26 && points.length < want; i++) {
      const x = cx + R.pm(rx * 1.35), y = cy + R.pm(ry * 1.15), z = R.pm(.95);
      if (y < base * .94 || !inside(x, y, z)) continue;
      if (points.some(p => hypot(p.x - x, p.y - y, (p.z - z) * rx * .55) < gap)) continue;
      points.push({ x, y, z, near: null, d: 1e9 });
    }
    // 幹。傾きと、ゆるい弓なり
    const step = 8.5, nodes = [], add = (x, y, z, p) => { const n = { x, y, z, p, kids: [], i: nodes.length }; if (p) p.kids.push(n); nodes.push(n); return n; };
    let n = add(0, 0, 0, null);
    const bend = u => T.lean * T.h * .62 * pow(u, 1.35) + T.bow * T.h * sin(u * PI * T.curl);
    const steps = max(4, floor(base * .98 / step));
    let split = null;
    for (let i = 1; i <= steps; i++) {
      n = add(bend(i / steps * T.clear * 1.6), i / steps * base * .98, 0, n);
      if (T.fork && !split && i / steps > T.fork) split = n;
    }
    if (split) { let k = split; const d = -T.dir; for (let i = 1; i < 6; i++) k = add(k.x + d * step * (.75 - i * .07), k.y + step * .8, .12 * i * T.dir, k); }
    const zk = rx * .62, reach = max(rx, ry) * 1.05, kill = step * 1.75, D = (p, k) => hypot(p.x - k.x, p.y - k.y, (p.z - k.z) * zk);
    let fresh = nodes.slice(), alive = points.slice();
    for (let round = 0; round < 90 && alive.length; round++) {
      for (const p of alive) for (const k of fresh) { if (k.y < base * .5) continue; const d = D(p, k); if (d < p.d) { p.d = d; p.near = k; } }
      alive = alive.filter(p => p.d > kill);
      const pull = new Map();
      for (const p of alive) {
        if (!p.near || p.d > reach) continue;
        let v = pull.get(p.near); if (!v) pull.set(p.near, v = [0, 0, 0]);
        v[0] += (p.x - p.near.x) / p.d; v[1] += (p.y - p.near.y) / p.d; v[2] += (p.z - p.near.z) * zk / p.d;
      }
      fresh = [];
      for (const [k, v] of pull) {
        // もとの枝の向きを少し残し、上へ引く。急な折れを防ぐ
        const b = k.p ? [(k.x - k.p.x) / step, (k.y - k.p.y) / step, (k.z - k.p.z) * zk / step] : [0, 1, 0], m = hypot(...v) || 1;
        const w = [v[0] / m + b[0] * .55, v[1] / m + b[1] * .55 + .16, v[2] / m + b[2] * .4], l = hypot(...w) || 1;
        if (k.kids.some(c => hypot(c.x - k.x - w[0] / l * step, c.y - k.y - w[1] / l * step) < 2.4) || k.kids.length > 3) continue;
        fresh.push(add(k.x + w[0] / l * step, k.y + w[1] / l * step, k.z + w[2] / l * step / zk, k));
      }
      if (!fresh.length) break;
    }
    // 折れ目をならす。太い枝ほど、なだらかにつながる
    for (let pass = 0; pass < 4; pass++) for (const k of nodes) {
      if (!k.p || !k.kids.length) continue;
      const m = k.kids.reduce((a, b) => b.kids.length > a.kids.length || b.i < a.i ? b : a);
      k.x = k.x * .5 + (k.p.x + m.x) * .25; if (k.i > 2) k.y = k.y * .5 + (k.p.y + m.y) * .25;
    }
    // 太さ：枝の断面積の合計が親に引き継がれる
    for (let i = nodes.length - 1; i >= 0; i--) { const k = nodes[i]; k.r = k.kids.length ? pow(k.kids.reduce((s, c) => s + pow(c.r, 2.25), 0), 1 / 2.25) : 1; k.tip = k.kids.length ? max(...k.kids.map(c => c.tip)) + 1 : 0; }
    const top = nodes[steps], f = T.trunk * .84 / top.r;
    nodes.forEach(k => k.r = max(.75, k.r > 1.01 ? .55 + k.r * f * .97 : .8));
    // 幹は根もとへ向けて太くなる
    for (let i = 0; i <= steps; i++) { const u = i / steps; nodes[i].r = lerp(T.trunk * 1.12, max(nodes[steps].r, T.trunk * .8), pow(u, .8)) + T.trunk * .55 * pow(1 - u, 5); }

    // 枝を、太い子をたどる1本ずつの線にまとめる
    const limbs = [];
    (function chain(from, k) {
      const line = from ? [from, k] : [k];
      let cur = k;
      while (cur.kids.length) {
        const kids = cur.kids.slice().sort((a, b) => b.r - a.r || a.i - b.i);
        kids.slice(1).forEach(s => chain(cur, s));
        cur = kids[0]; line.push(cur);
      }
      limbs.push({ line, z: line.reduce((s, m) => s + m.z, 0) / line.length, root: !from, r: k.r });
    })(null, nodes[0]);

    // 葉の房：枝先と細い枝に、間をあけて置く
    const spots = nodes.filter(k => k.tip <= 3 && k.i > steps && k.y > base * .86).sort((a, b) => a.tip - b.tip || b.z - a.z), rc = clamp(sqrt(rx * ry) * .235, 19, 33) * T.tuft, tufts = [];
    for (const s of spots) {
      if (tufts.some(t => hypot(t.x - s.x, t.y - s.y, (t.z - s.z) * zk * .8) < rc * .78)) continue;
      const nx = (s.x - cx) / rx, ny = (s.y - cy) / ry, rim = hypot(nx, ny), r = rc * R.in(.8, 1.16) * (rim > .85 ? .9 : 1);
      const light = clamp((-nx * .5 + ny * .74 + s.z * .42) * 1.0, -1.1, 1.15);
      tufts.push({ x: s.x + nx * rc * .22, y: s.y + ny * rc * .22, z: s.z, r, light, rim, size: T.leaf * R.in(.92, 1.1), n: floor(r * r / 7.2 * T.dense * (8.4 / T.leaf)), squash: R.in(.7, .86), warm: R.pm(1) });
    }
    // 奥から手前へ。同じ奥行きなら、下の房ほど後に描き、下の房の明るい上側を見せる
    tufts.sort((a, b) => (a.z * 1.15 - a.y / T.h) - (b.z * 1.15 - b.y / T.h));
    tufts.forEach((t, i) => {
      const q = rng(seed * 131 + i, 3);
      // 上に別の房がかぶさる所は暗い
      const cover = tufts.reduce((s, u) => s + (u !== t && u.y > t.y + t.r * .4 && u.y < t.y + t.r * 2.4 && abs(u.x - t.x) < t.r * .9 && u.z >= t.z - .2 ? .2 : 0), 0);
      t.light -= min(.5, cover);
      t.leaves = A.cluster(q, { ...t, y: -t.y });
      t.leaves.forEach(f => { f.skip = q() < .45; f.mark = q() < .4; });
    });
    const xs = [], ys = [];
    // 描画範囲は、葉先の実際の位置から求める
    let x0 = 0, x1 = 0, top0 = 0; tufts.forEach(t => t.leaves.forEach(f => { const x = f.x + cos(f.a) * f.l * 1.25, y = f.y + sin(f.a) * f.l * 1.25; x0 = min(x0, f.x, x); x1 = max(x1, f.x, x); top0 = min(top0, f.y, y); }));
    const foot0 = T.w * .5; xs.push(x0, x1, -foot0, foot0); ys.push(-top0);
    return { T, nodes, limbs, tufts, base, cx, cy, rx, ry, steps, box: { x0: min(-T.trunk * 3.4, ...xs) - 4, x1: max(T.trunk * 3.4, ...xs) + 4, y0: -max(...ys) - 6, y1: 14 } };
  }

  const store = new Map();
  function shape(seed, o = {}) {
    const key = seed + (o.form || '');
    if (!store.has(key)) { if (store.size > 60) store.delete(store.keys().next().value); store.set(key, grow(seed, o)); }
    return store.get(key);
  }

  // 番号ごとに、同じ緑の中で青寄り・黄寄りへ少しずらす
  const shift = (cols, hue) => cols.map((h, i) => mix(h, hue > 0 ? '#c9b545' : '#2f7f86', abs(hue) * .1 * (i / 5 + .3)));

  function draw(c, G, o = {}) {
    const lod = o.lod ?? 2, role = o.role || 'scenery', state = o.state || 'normal', { T, limbs, tufts } = G;
    let leaves = shift(o.cols || PALETTE[o.season === 'autumn' ? 'autumn' : 'green'], T.hue), wood = PALETTE.bark;
    if (o.far) { leaves = leaves.map(h => mix(h, o.haze || '#a9c9cf', o.far)); wood = wood.map(h => mix(h, o.haze || '#a9c9cf', o.far)); }
    const R = rng(T.seed, 5), line = o.far ? mix(LINE.bark, o.haze || '#a9c9cf', o.far) : LINE.bark, lw = role === 'target' ? 1.15 : .8;
    // 地面の影。背景の層に置くので素材の側で持つ
    if (o.shadow !== false) {
      const w = T.w * .42, g = c.createRadialGradient(0, 0, 0, 0, 0, w);
      g.addColorStop(0, '#2a22483d'); g.addColorStop(.55, '#2a224824'); g.addColorStop(1, '#2a224800');
      c.save(); c.translate(T.w * .07, 2); c.scale(1, .115); c.fillStyle = g; c.beginPath(); c.arc(0, 0, w, 0, TAU); c.fill(); c.restore();
    }
    const curve = (l, amp) => { const q = rng(T.seed * 7 + l.line[0].i * 3 + l.line[1].i, 6); return l.line.map((k, i) => { const w = l.root && i <= G.steps ? 0 : amp; return [k.x + q.pm(w), -k.y + q.pm(w), l.line[i].r * (i === 0 && !l.root ? min(1, l.r / k.r * 1.25) : 1)]; }); };
    const behind = tufts.filter(t => t.z < -.12), front = tufts.filter(t => t.z >= -.12), shade = wood.map(h => mix(h, mix(leaves[0], LINE.bark, .5), .38));
    const tuftOf = (t, back) => {
      // 日なたの房は暖かく、日陰の房は青く寄せる
      const base = leaves.map(h => t.light > 0 ? mix(h, '#ffe26a', min(.13, t.light * .13)) : mix(h, '#27508a', min(.17, -t.light * .2)));
      const cols = back ? base.map(h => mix(h, base[1], .3)) : base, q = rng(T.seed * 17 + t.n, 8);
      A.core(c, { ...t, y: -t.y }, back ? leaves[0] : mix(leaves[0], leaves[1], clamp(.35 + t.light * .5, 0, 1)), q);
      A.paintLeaves(c, back ? t.leaves.map(f => ({ ...f, v: min(3.1, f.v - .75) })) : t.leaves, t.warm > .3 ? cols.map(h => mix(h, cols[5], .05 * t.warm)) : cols, lod);
    };
    behind.forEach(t => tuftOf(t, true));
    const all = limbs.map(l => ({ l, q: curve(l, .9) })), thick = all.filter(e => e.l.r > 1.35 || e.l.root).sort((a, b) => a.l.z - b.l.z);
    const root = all.find(e => e.l.root);
    // 線は先にまとめて引き、面で内側を隠す。枝の継ぎ目に線が残らない
    const foot = flare(G, root.q, rng(T.seed, 9));
    thick.forEach(e => e.l.root ? clip(c, foot.over, () => stroke(c, limbPath(e.q), line, lw * 2)) : stroke(c, limbPath(e.q), line, lw * 2 * clamp(e.q[0][2] / 5, .55, 1)));
    stroke(c, foot.path, line, lw * 2);
    thick.filter(e => !e.l.root).forEach(e => bark(c, e.q, e.l.z < -.15 ? shade.map(h => mix(h, shade[0], .4)) : shade, rng(T.seed * 3 + e.l.line[1].i, 7), { lod }));
    // 幹の下端は、根もとの輪郭の内側だけに描く
    clip(c, foot.over, () => trunkDetail(c, G, root.q, bark(c, root.q, wood, rng(T.seed, 11), { lod, deep: 1.15 }), wood, leaves, R, lod));
    paintFoot(c, foot, wood, rng(T.seed, 13), lod);
    front.forEach(t => tuftOf(t));
    // 根もとの草と落ち葉
    if (o.grass !== false) {
      const q = rng(T.seed, 12), blades = PALETTE.green.slice(1, 5).map(h => o.far ? mix(h, o.haze || '#a9c9cf', o.far) : h);
      for (let i = 0; i < 7; i++) A.tuft(c, (q() + q() - 1) * T.trunk * 3.4, 3.5 + q() * 4, q.in(7, 14), blades, q, 6);
      if (lod && o.season === 'autumn') for (let i = 0; i < 26; i++) { c.fillStyle = leaves[2 + floor(q() * 4)]; c.beginPath(); A.leaf(c, q.pm(T.w * .42), 3 + q.pm(7), q.pm(.7) + (q() < .5 ? PI : 0), q.in(5, 8.5), .3); c.fill(); }
    }
  }

  /* 根もと：幹の左右の縁から根の先へ、ひと続きの輪郭でつなぐ。
     先と先の間はくぼませ、根ごとに明るい背と暗い谷を入れる。 */
  function flare(G, q, R) {
    const { T } = G, w = T.trunk, { L, R: Q } = sides(q), k = min(q.length - 2, max(2, Math.round(w * 2.5 / 8.5)));
    const a = L[k], b = Q[k], n = 3 + floor(R() * 2.2), tips = [];
    const wide = w * R.in(2.5, 3.2);
    for (let i = 0; i < n; i++) { const u = (i / (n - 1)) * 2 - 1 + (i && i < n - 1 ? R.pm(.16) : 0); tips.push([u * wide * (i === 0 || i === n - 1 ? R.in(.86, 1.1) : 1), 1.5 + (1 - abs(u)) * 5 + R.pm(1), u]); }
    const path = pathOf(p => {
      p.moveTo(a[0], a[1]);
      p.bezierCurveTo(a[0] - w * .12, a[1] * .45, tips[0][0] * .62, tips[0][1] - w * .5, tips[0][0], tips[0][1]);
      for (let i = 1; i < n; i++) {
        const s = tips[i - 1], e = tips[i], m = (s[0] + e[0]) / 2, y = min(s[1], e[1]) - w * (.24 + .16 * abs(m) / wide);
        p.quadraticCurveTo(lerp(s[0], m, .5), y + 1.5, m, y); p.quadraticCurveTo(lerp(m, e[0], .6), y + .5, e[0], e[1]);
      }
      const t = tips[n - 1];
      p.bezierCurveTo(t[0] * .62, t[1] - w * .5, b[0] + w * .12, b[1] * .45, b[0], b[1]); p.closePath();
    });
    // 根もとの輪郭と、それより上の範囲。向きをそろえて、つなぎ目に穴を作らない
    const over = pathOf(p => { p.moveTo(-900, -900); p.lineTo(-900, a[1] + .6); p.lineTo(a[0], a[1] + .6); p.lineTo(b[0], b[1] + .6); p.lineTo(900, b[1] + .6); p.lineTo(900, -900); p.closePath(); p.addPath(path); });
    return { path, over, tips, w, wide, a, b, y: (a[1] + b[1]) / 2, x: (a[0] + b[0]) / 2 };
  }
  function paintFoot(c, F, wood, R, lod) {
    const { w, tips, a, b, y, x, wide } = F, s = (b[0] - a[0]) / 2;
    clip(c, F.path, () => {
      // 上端は幹の色へ溶け込ませる
      const g = (h, k = .55) => { const v = c.createLinearGradient(0, y, 0, y * .3); v.addColorStop(0, alpha(h, 0)); v.addColorStop(k, h); return v; };
      c.fillStyle = g(wood[2]); c.fillRect(-wide * 1.3, y, wide * 2.6, -y + 14);
      const lay = (h, f) => { c.fillStyle = g(h, .4); c.beginPath(); f(); c.fill(); };
      lay(wood[3], () => { c.moveTo(a[0] - 2, y); c.lineTo(x - s * .45, y); c.quadraticCurveTo(x - s * .7, y * .35, x - s * 1.3, -w * .1); c.lineTo(-wide * 1.4, 12); c.closePath(); });
      if (lod) lay(wood[4], () => { c.moveTo(a[0] - 2, y); c.lineTo(x - s * .76, y); c.quadraticCurveTo(x - s * 1.05, y * .36, -wide * .74, -w * .16); c.lineTo(-wide * 1.4, 2); c.closePath(); });
      lay(wood[1], () => { c.moveTo(x + s * .14, y); c.quadraticCurveTo(x + s * .25, y * .4, x + s * .72, 14); c.lineTo(wide * 1.5, 14); c.lineTo(b[0] + 4, y); c.closePath(); });
      lay(wood[0], () => { c.moveTo(x + s * .62, y); c.quadraticCurveTo(x + s * .9, y * .34, wide * .72, 0); c.lineTo(wide * 1.3, 16); c.lineTo(wide * 1.5, -w * .5); c.lineTo(b[0] + 4, y); c.closePath(); });
      // 根の間の谷と、背の照り
      for (let i = 1; i < tips.length; i++) {
        const m = (tips[i - 1][0] + tips[i][0]) / 2, y0 = -w * R.in(.9, 1.7);
        c.fillStyle = wood[0]; c.globalAlpha *= .8; c.beginPath(); c.moveTo(lerp(m, x, .72), y0); c.quadraticCurveTo(lerp(m, x, .25) - w * .12, y0 * .4, m - w * .3, 6); c.lineTo(m + w * .26, 6); c.quadraticCurveTo(lerp(m, x, .25) + w * .1, y0 * .4, lerp(m, x, .72), y0); c.fill(); c.globalAlpha /= .8;
      }
      if (!lod) return;
      c.fillStyle = alpha(wood[0], .75); c.beginPath();
      for (let i = 0; i < 26; i++) { const t = R.pick(tips), k = R.in(.1, .85), px = lerp(x + t[2] * s * .7, t[0], k * k) + R.pm(w * .16), py = lerp(y * .8, t[1], k); sliver(c, px, py, px + t[2] * w * R.in(.1, .5), py + w * R.in(.25, .5), R.in(.4, 1.2), t[2] * 2); }
      c.fill();
      if (lod > 1) { c.fillStyle = alpha(wood[5], .55); c.beginPath(); for (const t of tips) if (t[2] < .5) sliver(c, lerp(x + t[2] * s * .8, t[0], .22) - 1, y * .42, t[0] * .9, t[1] - w * .2, 1, t[2] * w * .32); c.fill(); }
      // 苔は谷と日陰の根から広がる
      const m = R.sign(), moss = (h, n, sz, up) => { c.fillStyle = h; c.beginPath(); for (let i = 0; i < n; i++) { const u = R(), px = m * lerp(w * .1, wide * .8, u) + R.pm(w * .4), py = -R() * R() * w * 1.7 * (1 - u * .8) - up; c.moveTo(px, py); c.ellipse(px, py, sz * R.in(.7, 1.5), sz * R.in(.5, .9), 0, 0, TAU); } c.fill(); };
      moss(PALETTE.moss[0], 34, 2.6, 0); moss(PALETTE.moss[1], 40, 1.9, .8); moss(PALETTE.moss[2], 34, 1.3, 1.6); if (lod > 1) moss(PALETTE.moss[3], 22, .8, 2.4);
      const e = c.createLinearGradient(0, -w * .5, 0, 5); e.addColorStop(0, alpha(wood[0], 0)); e.addColorStop(1, alpha(wood[0], .6)); c.fillStyle = e; c.fillRect(-wide * 1.3, -w * .5, wide * 2.6, w);
    });
  }

  function trunkDetail(c, G, q, B, wood, leaves, R, lod) {
    const { T } = G;
    clip(c, B.body, () => {
      // 樹冠が幹に落とす影。葉の形に沿ってぎざぎざにする
      const y0 = -G.base * .98, l = G.base * .3, g = c.createLinearGradient(0, y0 - 20, 0, y0 + l);
      g.addColorStop(0, alpha(wood[0], .85)); g.addColorStop(.6, alpha(wood[0], .5)); g.addColorStop(1, alpha(wood[0], 0));
      c.fillStyle = g; c.beginPath(); c.rect(-400, y0 - 200, 800, 200 + l);
      c.fill();
      if (!lod) return;
      c.fillStyle = alpha(wood[0], .5); c.beginPath();
      for (let i = 0; i < 16; i++) A.leaf(c, B.at(G.base * .8 / B.len, R.pm(1))[0] + R.pm(3), y0 + l * R.in(.2, .8), PI * .5 + R.pm(.7), R.in(6, 12), .4);
      c.fill();
      // 枝の落ちた跡
      if (R() < .75 && T.trunk > 9) {
        const [x, y, r] = B.at(R.in(.12, .26) * G.base / B.len * 2, R.pm(.35)), k = r * R.in(.24, .36);
        c.save(); c.translate(x, y); c.rotate(R.pm(.3));
        c.fillStyle = wood[1]; c.beginPath(); c.ellipse(0, 0, k * .9, k * 1.35, 0, 0, TAU); c.fill();
        c.fillStyle = wood[3]; c.beginPath(); c.ellipse(-k * .1, -k * .1, k * .66, k * 1.05, 0, 0, TAU); c.fill();
        c.fillStyle = wood[0]; c.beginPath(); c.ellipse(k * .08, k * .1, k * .42, k * .78, 0, 0, TAU); c.fill();
        c.restore();
      }
    });
  }

  A.bark = bark;
  A.kinds.tree = {
    id: 'tree', name: '広葉樹', size: [270, 312], states: { normal: '通常' }, seeds: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12],
    shape, draw, traits, FORMS, box: G => G.box
  };
})(ObjectArt);
;

/* ==== object-art/art/stone.js ==== */
/* 大きな岩と石。
   岩：丸い塊を平面で切り落とした立体を作り、見える面ごとに光を当てる。面の数は少なく、縁だけを欠けさせる。
   石：角の取れたひと続きの輪郭。面で割らず、丸みに沿った影と、白い筋で見せる。 */
(A => {
  'use strict';
  const { rng, wave1, clamp, lerp, mix, alpha, ramp, PALETTE, LINE, pathOf, fill, stroke, clip, sliver, smooth, poly, tone, TAU } = A;
  const { sin, cos, PI, max, min, hypot, sqrt, floor, round, atan2, abs, pow } = Math;
  const LIGHT = [-.55, .70, .455];
  const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
  const unit = v => { const l = hypot(...v) || 1; return v.map(k => k / l); };

  // ---- 平面で切り落とした立体 ----
  function carve(planes, big = 400) {
    const b = big, V = (x, y, z) => [x * b, y * b, z * b];
    let faces = [
      { n: [0, 0, 1], q: [V(-1, -1, 1), V(1, -1, 1), V(1, 1, 1), V(-1, 1, 1)] }, { n: [0, 0, -1], q: [V(1, -1, -1), V(-1, -1, -1), V(-1, 1, -1), V(1, 1, -1)] },
      { n: [1, 0, 0], q: [V(1, -1, 1), V(1, -1, -1), V(1, 1, -1), V(1, 1, 1)] }, { n: [-1, 0, 0], q: [V(-1, -1, -1), V(-1, -1, 1), V(-1, 1, 1), V(-1, 1, -1)] },
      { n: [0, 1, 0], q: [V(-1, 1, 1), V(1, 1, 1), V(1, 1, -1), V(-1, 1, -1)] }, { n: [0, -1, 0], q: [V(-1, -1, -1), V(1, -1, -1), V(1, -1, 1), V(-1, -1, 1)] }
    ];
    for (const { n, d } of planes) {
      const cut = [], next = [];
      for (const f of faces) {
        const q = [];
        f.q.forEach((a, i) => {
          const e = f.q[(i + 1) % f.q.length], u = dot(a, n) - d, v = dot(e, n) - d;
          if (u <= 0) q.push(a);
          if ((u < 0 && v > 0) || (u > 0 && v < 0)) { const t = u / (u - v), m = [0, 1, 2].map(k => lerp(a[k], e[k], t)); q.push(m); cut.push(m); }
        });
        if (q.length > 2) next.push({ n: f.n, q });
      }
      if (cut.length > 2) {
        const o = [0, 1, 2].map(k => cut.reduce((s, p) => s + p[k], 0) / cut.length), x = unit(cut[0].map((k, i) => k - o[i])), y = [n[1] * x[2] - n[2] * x[1], n[2] * x[0] - n[0] * x[2], n[0] * x[1] - n[1] * x[0]];
        const ring = cut.map(p => { const v = p.map((k, i) => k - o[i]); return { p, a: atan2(dot(v, y), dot(v, x)) }; }).sort((a, b) => a.a - b.a), q = [];
        ring.forEach(r => { const l = q[q.length - 1]; if (!l || hypot(l[0] - r.p[0], l[1] - r.p[1], l[2] - r.p[2]) > .01) q.push(r.p); });
        if (q.length > 2) next.push({ n, q });
      }
      faces = next;
    }
    return faces;
  }

  /* 岩の塊を1つ。a,b,d＝幅・高さ・奥行きの半径。戻り値の面は画面の座標（上が負） */
  function boulder(R, w, h, o = {}) {
    const a = w / 2, b = h * .62, d = w * .4, cy = h * .4, planes = [], add = (n, k) => { n = unit(n); planes.push({ n, d: k * hypot(a * n[0], b * n[1], d * n[2]) + n[1] * cy }); };
    const side = o.side || R.sign();
    // 大きな割れ面は4枚。向きを少しずつ外し、頂点を片側へ寄せる
    add([-.20 + side * .2 + R.pm(.12), .92, .34 + R.pm(.16)], R.in(.74, .86));
    add([-.62 + R.pm(.16), .34 + R.pm(.18), .72], R.in(.72, .84));
    add([.56 + R.pm(.18), .18 + R.pm(.16), .8], R.in(.74, .86));
    add([side * (.62 + R.pm(.14)), .78 + R.pm(.12), R.pm(.25)], R.in(.74, .88));
    add([-side * .82, .5 + R.pm(.2), .22 + R.pm(.2)], R.in(.84, .95));
    add([-.96, .1 + R.pm(.2), R.pm(.3)], R.in(.88, .98)); add([.96, .12 + R.pm(.2), R.pm(.3)], R.in(.88, .98));
    add([R.pm(.3), -.16, .97], R.in(.9, .99));
    for (let i = 0; i < 5; i++) add([R.pm(1), R.in(-.1, 1), R.in(-.2, 1)], R.in(.9, 1.0));
    for (let i = 0; i < 4; i++) add([R.pm(1), R.in(0, 1), -1], R.in(.8, .95));
    planes.push({ n: [0, -1, 0], d: 0 });
    const skew = -side * R.in(.02, .16), tip = .26; // 少し見下ろす
    const flat = p => [p[0] + skew * p[1], -(p[1] * .965 - p[2] * tip)];
    const faces = carve(planes).map(f => ({ n: f.n, q: f.q.map(flat), z: f.q.reduce((s, p) => s + p[2], 0) / f.q.length }))
      .filter(f => f.n[2] * .965 + f.n[1] * tip > .02 && f.n[1] > -.9);
    // 登録寸法に合わせる
    let x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9;
    faces.forEach(f => f.q.forEach(p => { x0 = min(x0, p[0]); x1 = max(x1, p[0]); y0 = min(y0, p[1]); y1 = max(y1, p[1]); }));
    const sx = w / (x1 - x0), sy = h / (y1 - y0), cx = (x0 + x1) / 2, base = o.base ?? 3;
    faces.forEach(f => { f.q = f.q.map(p => [(p[0] - cx) * sx + (o.x || 0), (p[1] - y1) * sy + base]); });
    return rough(R, faces, w);
  }
  // 辺を共有したまま、まっすぐすぎる線を少し崩す
  function rough(R, faces, w) {
    const id = p => Math.round(p[0] * 4) + ',' + Math.round(p[1] * 4), edges = new Map();
    faces.forEach((f, i) => f.q.forEach((a, j) => {
      const b = f.q[(j + 1) % f.q.length], ka = id(a), kb = id(b); if (ka === kb) return;
      const key = ka < kb ? ka + '|' + kb : kb + '|' + ka; let e = edges.get(key);
      if (!e) {
        const [s, t] = ka < kb ? [a, b] : [b, a], l = hypot(t[0] - s[0], t[1] - s[1]), n = max(1, floor(l / (w * .07))), q = [s], nx = -(t[1] - s[1]) / l, ny = (t[0] - s[0]) / l;
        const sag = R.pm(min(1.6, l * .035));
        for (let m = 1; m < n; m++) { const u = (m + R.pm(.25)) / n, k = sag * sin(u * PI) + R.pm(min(.85, l * .02)); q.push([lerp(s[0], t[0], u) + nx * k, lerp(s[1], t[1], u) + ny * k]); }
        q.push(t); edges.set(key, e = { q, l, f: [] });
      }
      e.f.push(i);
    }));
    faces.forEach(f => {
      f.path = []; f.q.forEach((a, j) => { const b = f.q[(j + 1) % f.q.length], ka = id(a), kb = id(b); if (ka === kb) return; const e = edges.get(ka < kb ? ka + '|' + kb : kb + '|' + ka), q = ka < kb ? e.q : e.q.slice().reverse(); f.path.push(...q.slice(0, -1)); });
      if (!f.path.length) f.path = f.q.slice();
      const xs = f.path.map(p => p[0]), ys = f.path.map(p => p[1]); f.b = [min(...xs), min(...ys), max(...xs), max(...ys)];
      f.c = [xs.reduce((s, v) => s + v, 0) / xs.length, ys.reduce((s, v) => s + v, 0) / ys.length];
      f.area = abs(f.path.reduce((s, p, i) => { const e = f.path[(i + 1) % f.path.length]; return s + p[0] * e[1] - e[0] * p[1]; }, 0)) / 2;
      f.v = clamp(1.72 + 2.75 * dot(f.n, LIGHT) + max(0, f.n[1]) * .45 + R.pm(.22), .35, 4.75);
    });
    // つぶれて線になった面は描かない
    faces.forEach(f => { f.flat = f.path.length < 3 || !(f.area > .05); });
    // 外周：片側にしか面がない辺をつなぐ
    const rim = [...edges.values()].filter(e => e.f.length === 1), loop = [];
    if (rim.length) {
      let e = rim.shift(); loop.push(...e.q);
      while (rim.length) {
        const z = loop[loop.length - 1]; let best = -1, bd = 1.2, flip = false;
        rim.forEach((k, i) => { const s = hypot(k.q[0][0] - z[0], k.q[0][1] - z[1]), t = k.q[k.q.length - 1], u = hypot(t[0] - z[0], t[1] - z[1]); if (s < bd) { bd = s; best = i; flip = false; } if (u < bd) { bd = u; best = i; flip = true; } });
        if (best < 0) break;
        const k = rim.splice(best, 1)[0], q = flip ? k.q.slice().reverse() : k.q; loop.push(...q.slice(1));
      }
    }
    return { faces, edges: [...edges.values()].filter(e => e.f.length === 2), loop, outline: pathOf(p => faces.forEach(f => poly(p, f.path))) };
  }

  // 苔のかたまり。下は暗く、左上ほど明るい粒を重ねる
  function moss(c, R, x, y, w, h, lod, cols = PALETTE.moss, drip = .5) {
    const dots = (col, n, s, dx, dy, k) => { c.fillStyle = col; c.beginPath(); for (let i = 0; i < n; i++) { const a = R() * TAU, r = sqrt(R()) * k, px = x + cos(a) * w * r + dx, py = y + sin(a) * h * r + dy + (R() < .2 ? R() * h * drip : 0), q = s * R.in(.6, 1.35); c.moveTo(px + q, py); c.ellipse(px, py, q, q * .72, R.pm(.5), 0, TAU); } c.fill(); };
    const n = max(8, floor(w * h / 5));
    dots(alpha(cols[0], .85), n, 2.7, .5, 1.1, 1); dots(cols[1], n, 2.3, 0, 0, .95); dots(cols[2], n, 1.7, -.6, -1, .82);
    if (lod) dots(cols[3], floor(n * .6), 1.2, -1.2, -1.9, .7);
    if (lod > 1) dots(cols[4], floor(n * .3), .65, -1.8, -2.4, .62);
  }
  /* 岩の頂に積もる苔。輪郭の上側の一部をたどり、厚みと垂れを付ける */
  function cushion(R, loop, w, h, x) {
    const up = loop.filter(p => p[1] < -h * .62).sort((a, b) => a[0] - b[0]);
    if (up.length < 4) return null;
    const l = up[0][0], r = up[up.length - 1][0], u = max(0, R.in(-.25, .5)), a = lerp(l, r, u), b = lerp(l, r, min(1, u + R.in(.34, .6))), top = X => { for (let i = 1; i < up.length; i++) if (up[i][0] >= X) { const p = up[i - 1], q = up[i]; return lerp(p[1], q[1], (X - p[0]) / (q[0] - p[0] || 1)); } return up[up.length - 1][1]; };
    const n = 13, rim = [], drop = []; let d = 0;
    for (let i = 0; i <= n; i++) { const t = i / n, X = lerp(a, b, t), y = top(X), s = sin(t * PI); d = (i % 3 === 1 ? R.in(.7, 1.25) : R.in(.35, .7)) * (4 + w * .07) * pow(s, .55); rim.push([X, y - 3]); drop.push([X + R.pm(1), y + d]); }
    return { rim, drop, a, b };
  }
  function paintCushion(c, R, M, lod, cols) {
    const band = (k, dx, dy) => { c.beginPath(); M.rim.forEach((p, i) => i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1])); A.along(c, M.drop.map((p, i) => [lerp(M.rim[i][0], p[0], k) + dx, lerp(M.rim[i][1], p[1], k) + dy]).reverse()); c.closePath(); c.fill(); };
    c.fillStyle = alpha('#241c34', .45); band(1.12, .8, 1.2); c.fillStyle = cols[0]; band(1, 0, 0); c.fillStyle = cols[1]; band(.8, -.4, 0); c.fillStyle = cols[2]; band(.52, -.6, 0);
    if (!lod) return;
    // 縁の粒と、日の当たる粒
    const grain = (col, n, u0, u1, s) => { c.fillStyle = col; c.beginPath(); for (let i = 0; i < n; i++) { const k = R() * (M.rim.length - 1), j = floor(k), f = k - j, u = R.in(u0, u1), X = lerp(lerp(M.rim[j][0], M.rim[j + 1][0], f), lerp(M.drop[j][0], M.drop[j + 1][0], f), u), Y = lerp(lerp(M.rim[j][1], M.rim[j + 1][1], f), lerp(M.drop[j][1], M.drop[j + 1][1], f), u), r = s * R.in(.6, 1.4); c.moveTo(X + r, Y); c.ellipse(X, Y, r, r * .75, 0, 0, TAU); } c.fill(); };
    const n = floor(M.b - M.a);
    grain(cols[0], n * .5, .9, 1.12, 1.2); grain(cols[1], n * .7, .6, .95, 1.1); grain(cols[3], n * .8, .1, .6, 1); if (lod > 1) { grain(cols[4], n * .6, .1, .45, .6); grain(alpha(cols[0], .7), n * .5, .3, .9, .5); }
  }
  // 太さの変わる外周線。光の側は細く、下と右は太く
  function contour(c, loop, col, w) {
    c.strokeStyle = col; c.lineCap = c.lineJoin = 'round';
    for (let i = 0; i < loop.length - 1; i++) {
      const a = loop[i], b = loop[i + 1], l = hypot(b[0] - a[0], b[1] - a[1]); if (l < .01) continue;
      const m = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2], o = loop.mid, k = ((m[0] - o[0]) * .5 + (m[1] - o[1]) * .86) / (hypot(m[0] - o[0], m[1] - o[1]) || 1);
      c.lineWidth = w * (1 + k * .38); c.beginPath(); c.moveTo(a[0], a[1]); c.lineTo(b[0], b[1]); c.stroke();
    }
  }
  const middle = loop => { loop.mid = [loop.reduce((s, p) => s + p[0], 0) / loop.length, loop.reduce((s, p) => s + p[1], 0) / loop.length]; return loop; };

  // 面を塗る
  function paintBoulder(c, B, cols, R, o) {
    const { lod, role } = o, at = v => ramp(cols, v);
    if (role === 'target') contour(c, middle(B.loop), o.line, o.lw * 2);
    for (const f of B.faces) {
      if (f.flat) continue;
      const p = pathOf(k => poly(k, f.path)), [x0, y0, x1, y1] = f.b, g = c.createLinearGradient(lerp(x0, x1, .3), y0, lerp(x0, x1, .62), y1 + .1);
      const deep = clamp(-(y1 + y0) / 2 / o.h, 0, 1); // 下ほど暗い
      g.addColorStop(0, at(f.v + .42)); g.addColorStop(.5, at(f.v)); g.addColorStop(1, at(f.v - .5 - (1 - deep) * .35));
      fill(c, p, g); stroke(c, p, at(f.v - .1), .5); // 面と面のすき間をふさぐ
      if (!lod || f.area < 60) continue;
      clip(c, p, () => {
        // 割れ肌：角ばった明暗のかけらを、ひとつの向きに流す
        const n = floor(clamp(f.area / 150, 1, 9)), t = o.grain + R.pm(.25);
        for (let i = 0; i < n; i++) {
          const x = R.in(x0, x1), y = R.in(y0, y1), l = R.in(.14, .34) * (x1 - x0 + 14), k = l * R.in(.14, .34), up = R() < .5;
          c.fillStyle = alpha(at(f.v + (up ? .7 : -.6)), .5); c.beginPath();
          [[-l, 0], [-l * .3, -k], [l * .5, -k * .7], [l, k * .2], [l * .2, k]].forEach(([u, v], j) => { const X = x + u * cos(t) - v * sin(t), Y = y + u * sin(t) + v * cos(t); j ? c.lineTo(X, Y) : c.moveTo(X, Y); }); c.fill();
        }
        if (lod > 1) {
          c.fillStyle = alpha(at(f.v - 1.1), .75); c.beginPath();
          for (let i = 0; i < n * 1.7; i++) { const x = R.in(x0, x1), y = R.in(y0, y1), l = R.in(3, 9); sliver(c, x, y, x + cos(t) * l, y + sin(t) * l, R.in(.3, .75), R.pm(1)); }
          c.fill();
          c.fillStyle = alpha(at(f.v + 1.1), .7); c.beginPath();
          for (let i = 0; i < n * 2.4; i++) { const x = R.in(x0, x1), y = R.in(y0, y1), r = R.in(.25, .7); c.moveTo(x + r, y); c.arc(x, y, r, 0, TAU); }
          c.fill();
        }
      });
    }
    // 稜線：明るい面の側に照り、暗い面の側に細い影
    for (const e of B.edges) {
      const a = B.faces[e.f[0]], b = B.faces[e.f[1]], hi = a.v > b.v ? a : b, lo = hi === a ? b : a, dx = hi.c[0] - lo.c[0], dy = hi.c[1] - lo.c[1], l = hypot(dx, dy) || 1, q = e.q, n = q.length;
      if (e.l < 4) continue;
      const line = (k, col, w, u0, u1) => { c.fillStyle = col; c.beginPath(); const s = q.slice(floor(u0 * (n - 1)), max(2, floor(u1 * (n - 1)) + 1)); if (s.length < 2) return; s.forEach((p, i) => { const x = p[0] + dx / l * k, y = p[1] + dy / l * k; i ? c.lineTo(x, y) : c.moveTo(x, y); }); s.slice().reverse().forEach((p, i) => { const u = i / (s.length - 1), t = sin(clamp(u, .04, .96) * PI) * w; c.lineTo(p[0] + dx / l * (k + t), p[1] + dy / l * (k + t)); }); c.closePath(); c.fill(); };
      const gap = hi.v - lo.v;
      // 向きの近い面どうしの境は、途中で消える浅い線だけにする
      const sharp = clamp((gap - .25) / 1.1, 0, 1), u0 = sharp > .5 ? 0 : R() * .5, u1 = sharp > .5 ? 1 : u0 + R.in(.35, .5);
      if (role === 'target' || lod) line(-.7, alpha(at(lo.v - 1), .2 + sharp * .6), .5 + sharp * .5, u0, u1);
      if (lod && gap > .3) line(.1, alpha(at(hi.v + 1.05), .2 + sharp * .7), .5 + sharp * 1.3, u0, u1);
      // 縁の欠け
      if (lod && e.l > 14 && gap > .4 && R() < .85) for (let i = 0; i < 1 + (e.l > 34); i++) {
        // 稜線に沿った底辺から、明るい面へ食い込む小さな三角。底辺は稜線の外へ出さない
        const j = clamp(round(R.in(.22, .78) * (n - 1)), 1, n - 2), p = q[j], a0 = q[j - 1], b0 = q[j + 1]; if (!a0 || !b0) continue;
        const tl = hypot(b0[0] - a0[0], b0[1] - a0[1]) || 1, tx = (b0[0] - a0[0]) / tl, ty = (b0[1] - a0[1]) / tl, s = R.in(1.5, 3.1), d = s * R.in(.55, .9), k = R.pm(.4) * s;
        const L = [p[0] - tx * s, p[1] - ty * s], M = [p[0] + dx / l * d + tx * k, p[1] + dy / l * d + ty * k], N = [p[0] + tx * s, p[1] + ty * s];
        c.fillStyle = at(lerp(lo.v, hi.v, .45)); c.beginPath(); c.moveTo(...L); c.lineTo(...M); c.lineTo(...N); c.closePath(); c.fill();
        c.fillStyle = alpha(at(hi.v + 1), .8); c.beginPath(); sliver(c, L[0], L[1], M[0], M[1], .35); c.fill();
      }
    }
  }
  // 自然の亀裂：面の途中で消える、細く浅い筋
  function seam(c, R, x, y, a, l, w, cols, v) {
    const q = [[x, y]]; for (let i = 0; i < 5; i++) { a += R.pm(.5); x += cos(a) * l / 5; y += sin(a) * l / 5; q.push([x, y]); }
    const ribbon = (dx, dy, k) => { c.beginPath(); q.forEach((p, i) => i ? c.lineTo(p[0] + dx, p[1] + dy) : c.moveTo(p[0] + dx, p[1] + dy)); q.slice().reverse().forEach((p, i) => { const u = 1 - i / 5; c.lineTo(p[0] + dx + k * (1 - u), p[1] + dy + k * (1 - u) * .4); }); c.closePath(); c.fill(); };
    c.fillStyle = alpha(ramp(cols, v + 1), .7); ribbon(.9, .5, w); c.fillStyle = ramp(cols, v - 1.5); ribbon(0, 0, w);
  }

  // ---- 魔法の損傷：頂から下まで裂ける、口の開いたひび ----
  function fissure(R, x0, y0, x1, y1, w) {
    const n = 8, q = []; let s = R.sign();
    let drift = 0;
    for (let i = 0; i <= n; i++) { const u = i / n; if (R() < .72) s = -s; drift = drift * .4 + s * R.in(.35, 1.15) * w; q.push([lerp(x0, x1, u) + (i && i < n ? drift * 1.35 : 0), lerp(y0, y1, u) + (i && i < n ? R.pm(abs(y1 - y0) * .045) : 0), w * (i === n ? .12 : lerp(1, .42, u) * R.in(.75, 1.15))]); }
    const arms = [];
    [2, 3, 5].forEach((i, k) => { const d = k % 2 ? 1 : -1, l = R.in(3.6, 6) * w * (1 - k * .16), a = d > 0 ? R.in(.1, .8) : PI - R.in(.1, .8), m = [q[i]]; let [x, y] = q[i], t = a; for (let j = 1; j <= 4; j++) { t += R.pm(.6); x += cos(t) * l / 4; y += sin(t) * l / 4; m.push([x, y, w * .5 * (1 - j / 4) + .05]); } arms.push(m); });
    return [q, ...arms];
  }
  const ribbon = (c, q, dx = 0, dy = 0, k = 1) => { q.forEach((p, i) => { const X = p[0] - (i && i < q.length - 1 ? p[2] * .5 * k : p[2] * .4 * k) + dx, Y = p[1] + dy; i ? c.lineTo(X, Y) : c.moveTo(X, Y); }); q.slice().reverse().forEach(p => c.lineTo(p[0] + p[2] * .5 * k + dx, p[1] + dy + p[2] * .12)); c.closePath(); };
  function paintFissure(c, list, cols, lod, core) {
    const all = f => { c.beginPath(); list.forEach(f); c.fill(); };
    c.fillStyle = cols[5]; all(q => ribbon(c, q, 1.15, .75, 1.12));     // 右下の口は光を受ける
    c.fillStyle = cols[1]; all(q => ribbon(c, q, -.5, -.3, 1.22));
    c.fillStyle = core ? '#ffb04d' : '#171022'; all(q => ribbon(c, q));
    if (lod > 1 && !core) { c.fillStyle = '#3a2d4a'; all(q => ribbon(c, q.map(p => [p[0] + p[2] * .22, p[1], p[2] * .34]))); }
  }

  // 地面との境。素材の側では、足もとの細い影と草だけを持つ
  function contact(c, R, w, cols, lod, up) {
    if (up) return;
    c.fillStyle = '#241c3466'; c.beginPath(); c.ellipse(0, 2.6, w * .5, 3.4, 0, 0, TAU); c.fill();
  }
  function skirt(c, R, w, o) {
    if (o.up || o.grass === false) return;
    const cols = tone(PALETTE.green.slice(1, 5), o.role, o.haze, o.fade), mag = o.mag || 1, n = Math.round((o.lod ? 5 : 3) * mag);
    for (let i = 0; i < n; i++) { const s = i % 2 ? 1 : -1, x = s * w * R.in(.3, .52); A.tuft(c, x, 4.5 + R() * 1.6 / mag, R.in(5, 11) / mag, cols, R, 5, 1.1); }
  }

  // ===== 大きな岩 =====
  const store = new Map(), keep = (k, f) => { if (!store.has(k)) { if (store.size > 90) store.delete(store.keys().next().value); store.set(k, f()); } return store.get(k); };
  function rockShape(seed) {
    return keep('r' + seed, () => {
      const R = rng(seed, 21), side = R.sign(), pal = R() < .74, w = pal ? R.in(100, 110) : R.in(120, 126), h = R.in(76, 84), x = pal ? -side * (126 - w) / 2 : 0;
      const main = boulder(R, w, h, { side, x });
      const mate = pal ? boulder(rng(seed, 22), R.in(34, 46), R.in(22, 33), { side: -side, x: side * R.in(40, 45), base: 5 }) : null;
      const top = main.loop.reduce((a, b) => b[1] < a[1] ? b : a), grain = R.in(-.5, .5) + (side > 0 ? .35 : -.35);
      const lit = main.faces.filter(f => f.n[1] > .55 && f.area > 90).sort((a, b) => b.area - a.area), big = main.faces.slice().sort((a, b) => b.area - a.area);
      const f = big.find(f => f.n[2] > .5) || big[0];
      return {
        seed, side, main, mate, w, h, x, top, grain, lit, big,
        seam: [lerp(f.b[0], f.b[2], R.in(.25, .75)), lerp(f.b[1], f.b[3], R.in(.08, .3)), PI * .5 + R.pm(.5), R.in(18, 30)],
        moss: R() < .8 ? cushion(rng(seed, 34), main.loop, w, h, x) : null,
        crack: fissure(rng(seed, 23), top[0] + side * -3, top[1] - 1, x + side * w * .1 + R.pm(8), 1, 4.6),
        box: { x0: -70, x1: 70, y0: -h - 8, y1: 12 }, anchors: { top, mid: [x, -h * .5] }
      };
    });
  }
  function rockDraw(c, G, o = {}) {
    const lod = o.lod ?? 2, role = o.role || 'target', state = o.state || 'normal', hot = state === 'hot', up = !!o.up, R = rng(G.seed, 24);
    const cols = tone(hot ? HOT : PALETTE.rock, role, o.haze, o.fade), q = { lod, role, grain: G.grain, h: G.h, line: hot ? '#35101f' : LINE.rock, lw: 1.15 };
    contact(c, R, 122, cols, lod, up);
    if (G.mate) paintBoulder(c, G.mate, cols, rng(G.seed, 25), { ...q, h: 34, lw: 1 });
    paintBoulder(c, G.main, cols, rng(G.seed, 26), q);
    clip(c, G.main.outline, () => {
      if (lod) seam(c, rng(G.seed, 27), ...G.seam, 1.5, cols, 2.4);
      if (G.moss && !hot) paintCushion(c, rng(G.seed, 28), G.moss, lod, tone(PALETTE.moss, role, o.haze, o.fade));
      if (state === 'hurt') paintFissure(c, G.crack, cols, lod);
      if (hot) heat(c, G, rng(G.seed, 29), lod);
      // 足もとの深い影
      const g = c.createLinearGradient(0, -20, 0, 5); g.addColorStop(0, alpha(cols[0], 0)); g.addColorStop(1, alpha(cols[0], hot ? .25 : .72)); c.fillStyle = g; c.fillRect(-80, -20, 160, 32);
    });
    if (state === 'hurt') shards(c, rng(G.seed, 30), 58, cols, q);
    skirt(c, rng(G.seed, 31), 122, { ...o, lod, role, up, grass: hot ? false : o.grass });
  }
  // こぼれ落ちた破片
  function shards(c, R, w, cols, q) {
    for (let i = 0; i < 6; i++) { const s = R.in(5, 12) * (i ? 1 : 1.25), x = (i % 2 ? 1 : -1) * R.in(.25, 1.06) * w, y = R.in(5, 10); c.fillStyle = '#241c3455'; c.beginPath(); c.ellipse(x + 1, y + 1, s * .62, s * .2, 0, 0, TAU); c.fill(); c.save(); c.translate(x, y - 2); paintBoulder(c, boulder(rng(i + 3, 40 + floor(R() * 40)), s, s * R.in(.55, .8), {}), cols, R, { ...q, lod: min(q.lod, 0), lw: .75, h: s }); c.restore(); }
  }

  // ---- 焼け石：表は黒く焼け、割れ目と下の方ほど内側の熱が見える ----
  const HOT = ['#22101c', '#431824', '#6d2328', '#9c3527', '#cc5a2e', '#f09a52'];
  function heat(c, G, R, lod) {
    const h = G.h, core = c.createRadialGradient(G.x, -h * .24, 2, G.x, -h * .3, h * .95);
    core.addColorStop(0, '#ffa63ec0'); core.addColorStop(.35, '#ff64287a'); core.addColorStop(.8, '#d9322800'); core.addColorStop(1, '#d9322800');
    c.fillStyle = core; c.fillRect(-90, -h - 10, 180, h + 24);
    // 上の面は冷えて黒ずむ
    const top = c.createLinearGradient(0, -h - 4, 0, -h * .42); top.addColorStop(0, '#25121fd0'); top.addColorStop(1, '#25121f00'); c.fillStyle = top; c.fillRect(-90, -h - 10, 180, h);
    // 稜線と細い割れ目が、溶けた色で光る
    const glow = (w, col) => { c.strokeStyle = col; c.lineWidth = w; c.lineCap = c.lineJoin = 'round'; c.beginPath(); for (const e of G.main.edges) if (e.l > 9 && e.lit !== false) e.q.forEach((p, i) => i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1])); G.veins.forEach(q => q.forEach((p, i) => i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1]))); c.stroke(); };
    if (!G.veins) { const S = rng(G.seed, 33); G.veins = []; G.main.edges.forEach(e => { e.lit = S() < .62; }); for (const f of G.big.slice(0, 5)) for (let i = 0; i < 2; i++) { const e = S.pick(f.path), q = [e]; let a = atan2(f.c[1] - e[1], f.c[0] - e[0]) + S.pm(.4), [x, y] = e; const l = S.in(9, 22); for (let j = 0; j < 4; j++) { a += S.pm(.6); x += cos(a) * l / 4; y += sin(a) * l / 4; q.push([x, y]); } G.veins.push(q); } }
    if (lod) glow(4.2, '#ff5a2255'); glow(1.9, '#ff8b35d8'); if (lod) glow(.8, '#fff0ac');
  }

  // ===== 石 =====
  function stoneShape(seed) {
    return keep('s' + seed, () => {
      const R = rng(seed, 51), w = R.in(58, 66), h = R.in(43, 50), tilt = R.pm(.2), n = 44, q = [], p1 = R() * TAU, p2 = R() * TAU, p3 = R() * TAU, k1 = R.in(.05, .13), k2 = R.in(.02, .06), k3 = R.in(.018, .045), sq = R.in(2, 2.7);
      for (let i = 0; i < n; i++) {
        const a = i / n * TAU, ca = cos(a), sa = sin(a), r = pow(pow(abs(ca), sq) + pow(abs(sa), sq), -1 / sq) * (1 + k1 * sin(a + p1) + k2 * sin(a * 2 + p2) + k3 * sin(a * 3 + p3));
        q.push([(ca * cos(tilt) - sa * sin(tilt)) * r, (ca * sin(tilt) + sa * cos(tilt)) * r]);
      }
      let x0 = min(...q.map(p => p[0])), x1 = max(...q.map(p => p[0])), y0 = min(...q.map(p => p[1])), y1 = max(...q.map(p => p[1]));
      const loop = q.map(p => [((p[0] - x0) / (x1 - x0) - .5) * w, (p[1] - y1) / (y1 - y0) * h + 6]);
      const side = R.sign();
      return { seed, w, h, loop, side, body: pathOf(p => smooth(p, loop)), band: R() < .82 ? { y: R.in(-.66, -.36), w: R.in(2.4, 4.6), a: R.sign() * R.in(.12, .75), sag: R.in(.1, .34), twin: R() < .5 ? R.pick([-.2, .19]) : 0 } : null, chip: [R.in(.02, .34) * -PI, R.in(.2, .3)], warm: R.pm(1), box: { x0: -40, x1: 40, y0: -50, y1: 16 }, anchors: { top: [0, -h + 6], mid: [0, -h * .45] } };
    });
  }
  function stoneDraw(c, G, o = {}) {
    const lod = o.lod ?? 2, role = o.role || 'target', hot = o.state === 'hot', up = !!o.up, mag = o.mag || 1, { w, h, loop, body } = G, R = rng(G.seed, 54);
    const cols = tone(hot ? HOT : PALETTE.pebble.map(k => mix(k, G.warm > 0 ? '#c79f7d' : '#7f93c0', abs(G.warm) * .12)), role, o.haze, o.fade);
    contact(c, R, w * .92, cols, lod, up);
    c.save();
    if (!up) { c.beginPath(); c.rect(-60, -80, 120, 80 + 3.2); c.clip(); } // 下は土に埋まっている
    if (role === 'target') contour(c, middle([...loop, loop[0]]), hot ? '#35101f' : LINE.pebble, 2.3 / pow(mag, .6));
    clip(c, body, () => {
      const g = c.createRadialGradient(-w * .2, -h * .74, 2, -w * .06, -h * .5, w * .7);
      g.addColorStop(0, cols[5]); g.addColorStop(.32, cols[4]); g.addColorStop(.68, cols[3]); g.addColorStop(1, cols[2]); c.fillStyle = g; c.fillRect(-60, -80, 120, 110);
      // 白い筋。丸みに沿って下へたわむ
      if (G.band) {
        // 太さが揺れ、ところどころで途切れる石英の筋
        const b = G.band, S = rng(G.seed, 56), n = 14, vein = (y, k, col, dx = 0) => {
          const up = [], lo = []; for (let i = 0; i <= n; i++) { const u = i / n * 2 - 1, m = (y + b.sag * (1 - u * u)) * h + u * b.a * w * .3, t = k * S.in(.45, 1.15) * (S() < .1 ? .3 : 1); up.push([u * w * .6, m - t * .5 + S.pm(.5) + dx]); lo.push([u * w * .6, m + t * .5 + S.pm(.5) + dx]); }
          c.fillStyle = col; c.beginPath(); c.moveTo(...up[0]); A.along(c, up); c.lineTo(...lo[n]); A.along(c, lo.reverse()); c.closePath(); c.fill();
        };
        vein(b.y, b.w + 2, alpha(cols[2], .5), .8); vein(b.y, b.w, mix(cols[5], '#ffffff', .4)); if (b.twin) vein(b.y + b.twin, 1.3, alpha(cols[5], .85));
      }
      // 丸みの影。はっきりした境目を2段
      const crescent = (dx, dy, k, col) => { c.fillStyle = col; c.beginPath(); c.rect(-70, -90, 140, 130); c.save(); c.translate(dx, dy); c.scale(k, k); smooth(c, loop.slice().reverse()); c.restore(); c.fill('evenodd'); };
      crescent(-w * .10, -h * .16, .95, alpha(cols[1], .62)); crescent(-w * .055, -h * .1, 1.0, alpha(cols[0], .5));
      // 地面からの照り返し
      if (lod) { c.strokeStyle = alpha(mix(cols[3], '#c8a77f', .4), .55); c.lineWidth = 1.5; c.save(); c.translate(-1.5, -1.5); c.scale(.975, .975); c.beginPath(); loop.slice(2, 12).forEach((p, i) => i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1])); c.stroke(); c.restore(); }
      // 欠け：輪郭のきわだけが浅く平らになっている
      if (lod) {
        const [t, k] = G.chip, cx = cos(t) * w * .47, cy = -h * .44 + sin(t) * h * .47, nx = cos(t), ny = sin(t), s = w * k, bright = -nx * .62 - ny * .78 > .35;
        const P2 = (u, v) => [cx + (-ny) * u * s - nx * v * s, cy + nx * u * s - ny * v * s], q = [P2(-1, -.3), P2(-.8, .1), P2(-.3, .42), P2(.35, .36), P2(.8, .02), P2(1, -.4)];
        c.fillStyle = alpha(cols[bright ? 5 : 2], .75); c.beginPath(); c.moveTo(...q[0]); A.along(c, q); c.closePath(); c.fill();
        c.fillStyle = alpha(cols[bright ? 3 : 4], .8); c.beginPath(); for (let i = 1; i < 4; i++) sliver(c, ...q[i], ...q[i + 1], .8); c.fill();
      }
      if (lod > 1) {
        for (const [col, n, z] of [[alpha(cols[1], .5), 26, .75], [alpha(cols[5], .75), 20, .6]]) { c.fillStyle = col; c.beginPath(); for (let i = 0; i < n * mag; i++) { const a = R() * TAU, r = sqrt(R()) * .92, x = cos(a) * w * .5 * r, y = -h * .42 + sin(a) * h * .5 * r, k = R.in(.4, 1) * z / sqrt(mag); c.moveTo(x + k, y); c.ellipse(x, y, k, k * .75, 0, 0, TAU); } c.fill(); }
      }
      if (mag > 1.3 && lod) hugeDetail(c, G, rng(G.seed, 60), cols, mag, lod);
      // 照り：みがかれた面でなく、乾いた石のやわらかい明るみ
      { const k = c.createRadialGradient(-w * .2, -h * .7, 0, -w * .2, -h * .7, w * .24); k.addColorStop(0, alpha('#fffaf0', hot ? .25 : .6)); k.addColorStop(1, alpha('#fffaf0', 0)); c.fillStyle = k; c.fillRect(-60, -80, 120, 80); }
      if (lod) { c.fillStyle = alpha('#fffdf4', hot ? .25 : .55); c.beginPath(); sliver(c, -w * .34, -h * .58, -w * .2, -h * .74, 1.1, -1.4); c.fill(); }
      if (o.state === 'hurt') paintFissure(c, G.crack || (G.crack = fissure(rng(G.seed, 55), G.side * -5, -h + 5, G.side * 7, 4, 3)), cols, lod);
      if (hot) { const k = c.createRadialGradient(0, -h * .2, 1, 0, -h * .3, w * .62); k.addColorStop(0, '#ffc35ad0'); k.addColorStop(.5, '#ff6a2a80'); k.addColorStop(1, '#ff4a2000'); c.fillStyle = k; c.fillRect(-60, -80, 120, 100); }
      if (up) soil(c, G, rng(G.seed, 57), lod);
      else { const k = c.createLinearGradient(0, -12, 0, 4); k.addColorStop(0, alpha(cols[0], 0)); k.addColorStop(1, alpha(cols[0], .7)); c.fillStyle = k; c.fillRect(-60, -12, 120, 20); }
    });
    c.restore();
    if (up) crumbs(c, G, rng(G.seed, 58), lod); else skirt(c, rng(G.seed, 59), w * .96, { ...o, lod, role, up, mag, grass: hot ? false : o.grass });
  }
  // 大きくなると見えてくる肌：細い筋、浅いくぼみ、乾いた地衣
  function hugeDetail(c, G, R, cols, mag, lod) {
    const { w, h } = G;
    c.fillStyle = alpha(cols[1], .4); c.beginPath(); for (let i = 0; i < 9; i++) { const x = R.pm(w * .4), y = -h * R.in(.1, .75), l = R.in(4, 11); sliver(c, x, y, x + l, y + l * R.in(-.1, .3), .55, R.pm(1)); } c.fill();
    for (let i = 0; i < 5; i++) { const x = R.pm(w * .34), y = -h * R.in(.15, .72), r = R.in(1.2, 2.6); c.fillStyle = alpha(cols[1], .45); c.beginPath(); c.ellipse(x, y, r, r * .62, .1, 0, TAU); c.fill(); c.fillStyle = alpha(cols[5], .7); c.beginPath(); c.ellipse(x + .3, y + .45, r * .82, r * .42, .1, 0, TAU); c.fill(); }
    if (lod > 1) for (const [col, n, s] of [['#93a08c', 14, 1.2], ['#b4bfa0', 12, .6]]) { const x = -G.side * w * .22, y = -h * .34; c.fillStyle = alpha(col, .45); c.beginPath(); const q = rng(G.seed, 61); for (let i = 0; i < n; i++) { const a = q() * TAU, d = sqrt(q()) * 5.5, k = s * q.in(.5, 1.2); c.moveTo(x + cos(a) * d * 1.4 + k, y + sin(a) * d); c.ellipse(x + cos(a) * d * 1.4, y + sin(a) * d, k, k * .75, 0, 0, TAU); } c.fill(); }
  }
  // 浮いた石の底：埋まっていた高さまで土が付いている
  function soil(c, G, R, lod) {
    const w = G.w, y = -1.5; c.beginPath(); c.moveTo(-w, 20); c.lineTo(-w, y); let x = -w * .55; c.lineTo(x, y);
    while (x < w * .55) { const s = R.in(3, 7); c.quadraticCurveTo(x + s * .5, y + R.in(-3.4, 2.6), x + s, y + R.pm(1.2)); x += s; }
    c.lineTo(w, 20); c.closePath(); c.fillStyle = '#5b4038'; c.fill();
    if (lod) { c.fillStyle = '#7d5a47'; c.beginPath(); for (let i = 0; i < 16; i++) { const px = R.pm(w * .42), py = y + R.in(.5, 4), k = R.in(.5, 1.5); c.moveTo(px + k, py); c.ellipse(px, py, k, k * .7, 0, 0, TAU); } c.fill(); }
  }
  function crumbs(c, G, R, lod) {
    c.strokeStyle = '#6a4a3c'; c.lineWidth = .8; c.lineCap = 'round'; c.beginPath();
    for (let i = 0; i < 6; i++) { const x = R.pm(G.w * .3), y = 5.6 - abs(x) * .06; c.moveTo(x, y - 1); c.quadraticCurveTo(x + R.pm(3), y + 3, x + R.pm(4), y + R.in(4, 8.5)); } c.stroke();
    c.fillStyle = '#5b4038'; c.beginPath(); for (let i = 0; i < 7; i++) { const x = R.pm(G.w * .34), y = R.in(9, 20), k = R.in(.7, 1.8); c.moveTo(x + k, y); c.ellipse(x, y, k, k * .8, 0, 0, TAU); } c.fill();
  }

  Object.assign(A, { moss, contour, fissure, paintFissure, skirt, contact, HOT });
  A.kinds.rock = { id: 'rock', name: '大きな岩', size: [126, 84], shape: rockShape, draw: rockDraw, box: G => G.box, states: { normal: '通常', hurt: 'ひび', hot: '焼け石' }, own: ['hurt', 'hot'], seeds: [1, 2, 3, 4, 5, 6] };
  A.kinds.stone = { id: 'stone', name: '石', size: [66, 46], shape: stoneShape, draw: stoneDraw, box: G => G.box, states: { normal: '通常', up: '浮遊', big: '巨大化' }, own: ['hurt', 'hot', 'up'], seeds: [1, 2, 3, 4, 5, 6] };
})(ObjectArt);
;

/* ==== object-art/art/bush.js ==== */
/* しげみ。枝の骨組みに葉の房を付け、奥・中・手前の3層で描く。
   どの状態も同じ枝・同じ房から作るので、焦げても石になっても、元のしげみの形が分かる。 */
(A => {
  'use strict';
  const { rng, clamp, lerp, mix, alpha, PALETTE, LINE, pathOf, fill, stroke, clip, sliver, limbPath, tone, TAU } = A;
  const { sin, cos, PI, max, min, hypot, sqrt, floor, atan2, abs } = Math;
  const store = new Map();

  function shape(seed) {
    if (store.has(seed)) return store.get(seed);
    const R = rng(seed, 61), W = R.in(45, 50), H = R.in(56, 64), lean = R.pm(.16), peak = R.pm(.3), n = 11 + floor(R() * 3), tufts = [], stems = [];
    // 房の置き場所：低い山なり。頂は左右どちらかへ寄る
    const spots = [];
    for (let i = 0; i < 260 && spots.length < n; i++) {
      const x = R.pm(1), top = (1 - Math.pow(abs(x - peak * .5), 2.1) * .72) * (x > peak ? R.in(.82, 1) : R.in(.86, 1)), y = R.in(.17, .84) * max(.36, top), z = R.pm(1), r = R.in(12, 16.5);
      const px = x * (W - r * .62), py = -y * H;
      if (spots.some(s => hypot(s.x - px, s.y - py, (s.z - z) * 9) < 13.5)) continue;
      spots.push({ x: px, y: py, z, r });
    }
    // 株もとを隠す低い房
    for (let i = 0; i < 4; i++) spots.push({ x: (i - 1.5) * W * .36 + R.pm(5), y: -R.in(6, 10), z: R.in(.5, 1), r: R.in(8.5, 11) });
    spots.sort((a, b) => a.z * 16 + a.y * .55 - b.z * 16 - b.y * .55);
    spots.forEach((s, i) => {
      const nx = s.x / W, ny = (s.y + H * .5) / (H * .5), light = clamp(-nx * .46 - ny * .72 + s.z * .3, -1, 1.1), q = rng(seed * 97 + i, 62);
      const cover = spots.reduce((k, u, j) => k + (j > i && hypot(u.x - s.x, u.y - s.y + 9) < 15 ? .16 : 0), 0);
      const t = { ...s, light: light * .92 + .2 - cover, size: R.in(7.7, 9.3), n: floor(s.r * s.r / 5.1), squash: R.in(.76, .9), warm: R.pm(1) };
      t.leaves = A.cluster(q, t).filter(f => f.y + max(0, sin(f.a)) * f.l < 5.5); t.leaves.forEach(f => { f.skip = q() < .4; f.mark = q() < .6; f.keep = q(); f.curl = q.pm(1); });
      tufts.push(t);
    });
    const root = R.pm(6);
    spots.forEach((s, i) => { if (i % 5 === 4 || s.r < 11.5) return; const bx = root + s.x * .16 + R.pm(4), k = R.pm(5); stems.push([[bx, 3, R.in(1.7, 2.4)], [lerp(bx, s.x, .3) + k, s.y * .38, 1.9], [lerp(bx, s.x, .7) + k * .6, s.y * .74, 1.3], [s.x, s.y - s.r * .3, .55]]); });
    // 枝先の小枝。焦げたときに見える
    const twigs = [], curled = []; stems.forEach((q, i) => { const S = rng(seed * 31 + i, 63); for (let j = 0; j < 4; j++) { const k = q[1 + (j % 3)], a = -PI / 2 + S.pm(1.25) + lean, l = S.in(6, 14), m = S.pm(.5); twigs.push([[k[0], k[1], k[2] * .62], [k[0] + cos(a) * l * .55, k[1] + sin(a) * l * .55, .6], [k[0] + cos(a + m) * l, k[1] + sin(a + m) * l, .2]]); if (S() < .42) curled.push({ x: k[0] + cos(a + m) * l, y: k[1] + sin(a + m) * l, a: S.in(.25, 1.35) + (S() < .5 ? .9 : 0), l: S.in(5, 8.5), v: S.in(.8, 4.2), edge: 1 }); } });
    // 花の位置。通常はこのうちの少しだけ、開花では全部を使う
    // 花は株ごとに寄り集まり、大きな花のまわりへ小さな花が付く。葉だけの所も残す
    const F = rng(seed, 64), flowers = [], hearts = tufts.filter(t => t.z > -.5 && t.y < -13);
    for (let i = 0; i < 1100 && flowers.length < 42; i++) {
      const t = hearts[floor(F() * hearts.length)], a = F() * TAU, u = F(), d = u * t.r * 1.05, x = t.x - t.r * .12 + cos(a) * d, y = t.y - t.r * .22 + sin(a) * d * .8;
      if (y > -9 || hypot(x - t.x, (y - t.y) * 1.15) > t.r * .86) continue;
      const r = lerp(6.9, 3.1, u) * F.in(.88, 1.1);
      if (flowers.some(f => hypot(f.x - x, f.y - y) < (f.r + r) * .74)) continue;
      flowers.push({ x, y, r, rot: F() * TAU, tilt: F.in(.72, 1), tone: F(), light: t.light });
    }
    const few = flowers.filter(f => f.light > -.1).slice(0, 5 + floor(F() * 3));
    const G = { seed, W, H, tufts, stems, twigs, curled, flowers, few, box: { x0: -66, x1: 66, y0: -78, y1: 14 }, anchors: { top: [peak * W * .5, -H], mid: [0, -H * .5] } };
    if (store.size > 60) store.delete(store.keys().next().value); store.set(seed, G); return G;
  }

  const STONE = ['#3d3a4c', '#5f5c70', '#85828f', '#a9a6ac', '#c9c6c3', '#e8e3d8'];
  const SCORCH = ['#1c141c', '#33232a', '#4d3432', '#6e4a37', '#96673f', '#bd8d55'];
  const BLOOMING = ['#17504f', '#23705a', '#3f9558', '#74b75a', '#aed66d', '#e4ee96'];

  function draw(c, G, o = {}) {
    const lod = o.lod ?? 2, role = o.role || 'target', state = o.state || 'normal', burnt = state === 'burnt', stone = state === 'stone', bloom = state === 'bloom';
    const air = cols => tone(cols, role, o.haze, o.fade), leaves = air(stone ? STONE : burnt ? SCORCH : bloom ? BLOOMING : PALETTE.green), wood = air(stone ? STONE : burnt ? PALETTE.char : PALETTE.bark), line = stone ? LINE.rock : burnt ? LINE.char : LINE.leaf;
    const R = rng(G.seed, 65);
    if (!o.up) { c.fillStyle = '#241c3460'; c.beginPath(); c.ellipse(0, 2.6, burnt ? 34 : 45, 4, 0, 0, TAU); c.fill(); }
    if (burnt) ash(c, rng(G.seed, 66), 46, lod);
    // 焦げたときの葉は、小枝の先に縮れて残るものだけ
    const sets = burnt ? [G.curled] : G.tufts.map(t => t.leaves);
    // 対象として置くときだけ、葉先の形に沿った外周線を引く
    if (role === 'target') { const p = new Path2D(); sets.forEach(l => l.forEach(f => { if (f.edge || burnt) A.leaf(p, f.x, f.y, f.a, f.l, .36); })); if (!burnt) G.tufts.forEach(t => { p.moveTo(t.x + t.r * .8, t.y); p.ellipse(t.x, t.y, t.r * .8, t.r * .68, 0, 0, TAU); }); stroke(c, p, line, burnt ? 1.3 : 2.1); }
    const thin = q => q.map(p => [p[0], p[1], p[2] * .78]), bare = burnt ? [...G.stems.map(thin), ...G.twigs] : G.stems;
    const limbs = list => { list.forEach(q => stroke(c, limbPath(q), line, burnt ? 1.3 : 1.5)); list.forEach(q => { fill(c, limbPath(q), wood[burnt ? 2 : 1]); if (lod) fill(c, limbPath(q, -1, -.15), wood[burnt ? 3 : 3]); }); };
    if (!burnt) limbs(bare);
    // 枝は、奥の房と手前の房の間に通す。手前の葉が上からかぶさり、ところどころだけ見える
    const mid = floor(G.tufts.length * .5), veins = rng(G.seed, 68);
    G.tufts.forEach((t, i) => {
      if (burnt) return;
      if (i === mid && lod) G.stems.forEach(q => { if (veins() < .48) return; stroke(c, limbPath(q), leaves[0], 1.4); fill(c, limbPath(q), wood[1]); fill(c, limbPath(q, -1, -.15), wood[3]); });
      const back = t.z < -.35, cols = back ? leaves.map((h, k) => mix(h, leaves[0], .34 - k * .02)) : t.light > .1 ? leaves.map(h => mix(h, stone ? '#fff6e0' : '#ffe26a', min(.12, t.light * .14))) : leaves;
      if (i < mid || t.y < -G.H * .45) A.core(c, i < mid ? t : { ...t, r: t.r * .8 }, mix(cols[0], cols[1], back ? .1 : .45), rng(G.seed * 5 + i, 67));
      A.paintLeaves(c, sets[i], cols, lod, .37);
    });
    if (burnt) { limbs(bare); sets.forEach(l => A.paintLeaves(c, l, leaves, min(lod, 1), .22)); if (lod) grey(c, G, wood); }
    // 花
    const list = bloom ? G.flowers.slice().sort((a, b) => a.y - b.y) : burnt ? [] : G.few;
    if (bloom) spray(c, G, leaves, wood, line, lod, o.grow); // 花の房より先に描き、枝の根もとを隠す
    if (bloom && !(o.grow < .7)) petals(c, rng(G.seed, 69), 60, 24, lod);
    list.forEach((f, i) => {
      const col = stone ? 'stone' : bloom ? (f.tone < .5 ? 'white' : f.tone < .84 ? 'pink' : 'rose') : 'white', r = (bloom ? f.r * 1.08 : 3.5) * (bloom ? A.pop(o.grow, (f.y + G.H) / G.H * .4 + f.tone * .6) : 1);
      if (r < .2) return;
      if (bloom && lod && f.light < .5) { c.fillStyle = alpha(leaves[0], .45); c.beginPath(); c.ellipse(f.x + 1, f.y + 1.6, r * .95, r * .8, 0, 0, TAU); c.fill(); }
      A.flower(c, f.x, f.y, r, col, f.rot, f.tilt, lod, line);
    });
    if (stone && lod) { const q = rng(G.seed, 70); c.strokeStyle = alpha(LINE.rock, .75); c.lineWidth = .8; c.lineCap = 'round'; for (let i = 0; i < 3; i++) { let x = q.pm(28), y = -q.in(18, 46), a = q() * TAU; c.beginPath(); c.moveTo(x, y); for (let j = 0; j < 4; j++) { a += q.pm(.7); x += cos(a) * 4; y += sin(a) * 4; c.lineTo(x, y); } c.stroke(); } }
    // 足もと
    if (!o.up && !burnt && o.grass !== false) { const q = rng(G.seed, 71), g = air(stone ? STONE.slice(1, 5) : PALETTE.green.slice(1, 5)); for (let i = 0; i < 5; i++) A.tuft(c, (i % 2 ? 1 : -1) * G.W * q.in(.4, .94), 4.5 + q() * 1.5, q.in(5, 9), g, q, 5); }
  }
  function spray(c, G, leaves, wood, line, lod, grow) {
    const q = rng(G.seed, 72), n = 5;
    for (let i = 0; i < n; i++) {
      const u = (i + .5) / n * 2 - 1, x = u * G.W * .72, y = -G.H * (.72 - abs(u) * .34), up = A.pop(grow, .35 + abs(u) * .3), l = q.in(13, 20) * max(.05, up), a = -PI / 2 + u * .75 + q.pm(.18), m = [x + cos(a) * l * .55 - u * 1.5, y + sin(a) * l * .55], e = [x + cos(a + u * .4) * l, y + sin(a + u * .4) * l];
      const stem = [[x, y + 5, .9], [...m, .7], [...e, .45]]; stroke(c, limbPath(stem), line, 1); fill(c, limbPath(stem), leaves[2]);
      const lf = [[m[0], m[1], a - .9, 7], [m[0], m[1], a + .8, 6.5], [lerp(x, m[0], .4), lerp(y, m[1], .4), a - .7, 6]], p = new Path2D(); lf.forEach(f => A.leaf(p, ...f, .36)); stroke(c, p, line, 1); fill(c, p, leaves[i % 2 ? 3 : 4]);
      if (up < .3) continue;
      A.flower(c, e[0], e[1], q.in(4.6, 6) * up, i % 2 ? 'white' : 'pink', q() * TAU, .92, lod, line); A.bud(c, m[0] + cos(a + .9) * 6, m[1] + sin(a + .9) * 6, 2.2, 'rose', a + .6);
    }
  }
  // 地面に散った花びら
  function petals(c, R, w, n, lod) { ['#fffdf6', '#ffc2d2', '#f4a0b9'].forEach((h, k) => { c.fillStyle = h; c.beginPath(); for (let i = 0; i < (lod ? n : n / 2) / 3; i++) { const x = R.pm(w), y = 4.5 + R.in(-1, 6), a = R.pm(.5); c.moveTo(x, y); c.ellipse(x, y, R.in(1.6, 2.6), R.in(.8, 1.2), a, 0, TAU); } c.fill(); }); }
  // 焦げ跡と灰
  function ash(c, R, w, lod) {
    const g = c.createRadialGradient(0, 0, 2, 0, 0, w); g.addColorStop(0, '#1b1218b8'); g.addColorStop(.6, '#1b121866'); g.addColorStop(1, '#1b121800'); c.save(); c.translate(0, 3.5); c.scale(1.12, .19); c.fillStyle = g; c.beginPath(); c.arc(0, 0, w, 0, TAU); c.fill(); c.restore();
    for (const [h, n] of [['#3a2a2e', 14], ['#9b9198', 16], ['#cfc6c6', 8]]) { c.fillStyle = h; c.beginPath(); for (let i = 0; i < (lod ? n : n / 2); i++) { const a = R() * TAU, r = sqrt(R()), x = cos(a) * w * r, y = 4 + sin(a) * 5.5 * r, k = R.in(.6, 1.9); c.moveTo(x + k, y); c.ellipse(x, y, k, k * .5, 0, 0, TAU); } c.fill(); }
  }
  // 枝の背に残る灰色の縁
  function grey(c, G, wood) { c.fillStyle = alpha('#b9aeb4', .8); c.beginPath(); G.stems.forEach(q => { for (let i = 1; i < 3; i++) sliver(c, q[i][0] - q[i][2] * .7, q[i][1], q[i + 1][0] - q[i + 1][2] * .7, q[i + 1][1], .7); }); c.fill(); }

  Object.assign(A, { petals, ash, STONE });
  A.kinds.bush = { id: 'bush', name: 'しげみ', size: [100, 64], shape, draw, box: G => G.box, states: { normal: '通常', bloom: '開花', burnt: '焦げ', stone: '石化' }, own: ['bloom', 'burnt', 'stone'], seeds: [1, 2, 3, 4, 5, 6] };
})(ObjectArt);
;

/* ==== object-art/art/log.js ==== */
/* 倒れた丸太。広葉樹の幹と同じ樹皮の描き方を、横倒しの骨格に使う。
   片方は年輪の見える木口、もう片方は裂けた端。 */
(A => {
  'use strict';
  const { rng, wave1, clamp, lerp, mix, alpha, PALETTE, LINE, pathOf, fill, stroke, clip, sliver, limbPath, tone, TAU } = A;
  const { sin, cos, PI, max, min, hypot, sqrt, floor, atan2, abs } = Math;
  const store = new Map();

  function shape(seed) {
    if (store.has(seed)) return store.get(seed);
    const R = rng(seed, 81), dir = seed % 3 === 2 ? -1 : 1, r = R.in(18.5, 20.5), bow = R.pm(3), x0 = -dir * 76, x1 = dir * 66, q = [];
    // 裂けた端(先) → 木口(もと)
    for (let i = 0; i <= 8; i++) { const u = i / 8, k = r * lerp(.8, 1.06, u) * (1 + .035 * sin(u * 9 + seed)); q.push([lerp(x0, x1, u), 4 - k + bow * sin(u * PI) * .4, k]); }
    const e = q[8], face = { x: e[0], y: e[1], ry: e[2] + 1.6, rx: R.in(10.5, 13), cx: R.pm(.16), cy: R.pm(.14), dir };
    // 裂けた端のとげ
    const n = 9, a = q[0], tips = [], peak = R.pm(.5); for (let i = 0; i <= n; i++) { const u = clamp(i / n * 2 - 1 + (i && i < n ? R.pm(.09) : 0), -1, 1); tips.push([a[0] - dir * ((i % 2 ? R.in(4, 9) : R.in(-3, 3)) + max(0, 1 - abs(u - peak) * 1.5) * 9), a[1] + u * a[2] * .98]); }
    const at = u => { const x = u * 8, i = min(7, floor(x)), f = x - i; return [lerp(q[i][0], q[i + 1][0], f), lerp(q[i][1], q[i + 1][1], f), lerp(q[i][2], q[i + 1][2], f)]; };
    const stubs = [];
    [R.in(.2, .32), R.in(.5, .68)].forEach((u, i) => { const [x, y, k] = at(u), l = i ? R.in(9, 14) : R.in(12, 19), t = -PI / 2 + (i ? 1 : -1) * R.in(.25, .6); stubs.push({ u, r: i ? 4.2 : 5.2, line: [[x - cos(t) * 5, y - k * .72, i ? 5.4 : 6.6], [x + cos(t) * l * .5, y - k * .9 + sin(t) * l * .35, i ? 4.4 : 5.4], [x + cos(t) * l, y - k * .9 + sin(t) * l, i ? 3.7 : 4.6]], a: t }); });
    const moss = []; { const m = R.in(.3, .55); for (let i = 0; i < 3; i++) { const u = clamp(m + (i - 1) * R.in(.12, .2), .06, .9), [x, y, k] = at(u); moss.push([x, y - k * .82, R.in(13, 21), k * R.in(.2, .32)]); } }
    const sprouts = []; for (let i = 0; i < 7; i++) { const u = (i + .5 + R.pm(.3)) / 7 * .9 + .04, [x, y, k] = at(u); sprouts.push({ x, y: y - k * R.in(.62, .95), h: R.in(11, 24) * (i % 2 ? 1 : .72), a: -PI / 2 + R.pm(.38), n: 3 + floor(R() * 2) }); }
    const G = { seed, dir, q, face, tips, stubs, moss, sprouts, r, at, box: { x0: -98, x1: 98, y0: -74, y1: 16 }, anchors: { top: at(.45), mid: at(.5) } };
    if (store.size > 60) store.delete(store.keys().next().value); store.set(seed, G); return G;
  }

  const CHAR = ['#0f0b12', '#1f171d', '#33272b', '#4b3b3c', '#6f5f5e', '#a59a98'];
  function draw(c, G, o = {}) {
    const lod = o.lod ?? 2, role = o.role || 'target', state = o.state || 'normal', fire = state === 'fire', burnt = state === 'burnt' || fire, bloom = state === 'bloom', stone = state === 'stone';
    const air = cols => tone(cols, role, o.haze, o.fade), bark = air(stone ? A.STONE : burnt ? CHAR : PALETTE.bark), wood = air(stone ? A.STONE.slice(1) : burnt ? ['#211619', '#3d2a28', '#5d4034', '#80593f', '#a98258'] : PALETTE.wood), line = stone ? LINE.rock : burnt ? LINE.char : LINE.bark, lw = role === 'target' ? 2.3 : 0;
    const R = rng(G.seed, 82), { q, face: F, tips, dir } = G;
    if (!o.up) { c.fillStyle = '#241c3470'; c.beginPath(); c.ellipse(0, 3.6, 84, 4.6, 0, 0, TAU); c.fill(); if (burnt) A.ash(c, rng(G.seed, 83), 84, lod); }
    const body = limbPath(q), split = pathOf(p => { p.moveTo(q[1][0], q[1][1] - q[1][2]); tips.forEach(t => p.lineTo(t[0], t[1])); p.lineTo(q[1][0], q[1][1] + q[1][2]); p.closePath(); }), disc = pathOf(p => ring(p, F, 1, rng(G.seed, 84)));
    const limbs = G.stubs.map(s => limbPath(s.line));
    if (lw) { [body, split, disc].forEach(p => stroke(c, p, line, lw)); limbs.forEach(p => stroke(c, p, line, lw * .92)); }
    // 折れた枝の跡（胴の奥から出る）
    G.stubs.forEach((s, i) => { A.bark(c, s.line, bark, rng(G.seed + i, 85), { lod: min(lod, 1) }); const [x, y, k] = s.line[2]; c.save(); c.translate(x, y); c.rotate(s.a + PI / 2); c.fillStyle = wood[1]; c.beginPath(); c.ellipse(0, 0, k, k * .48, 0, 0, TAU); c.fill(); c.fillStyle = wood[3]; c.beginPath(); c.ellipse(-.3, -.2, k * .74, k * .33, 0, 0, TAU); c.fill(); if (lod) { c.fillStyle = wood[1]; c.beginPath(); c.ellipse(0, 0, k * .3, k * .14, 0, 0, TAU); c.fill(); } c.restore(); });
    // 裂けた端：木の中の色
    clip(c, split, () => {
      const a = q[0], g = c.createLinearGradient(0, a[1] - a[2], 0, a[1] + a[2]); g.addColorStop(0, wood[4]); g.addColorStop(.45, wood[2]); g.addColorStop(1, wood[0]); c.fillStyle = g; c.fillRect(-110, -60, 220, 80);
      if (lod) { c.fillStyle = alpha(wood[0], .75); c.beginPath(); tips.forEach((t, i) => { if (i % 2 === 0) sliver(c, t[0], t[1], t[0] + dir * 18, t[1] + (a[1] - t[1]) * .1, 1.5); }); c.fill(); c.fillStyle = alpha(wood[4], .9); c.beginPath(); tips.forEach((t, i) => { if (i % 2) sliver(c, t[0], t[1], t[0] + dir * 14, t[1] - .8, .9); }); c.fill(); }
    });
    // 胴。裂けた側は樹皮がぎざぎざにはがれる
    const S = rng(G.seed, 86), peel = pathOf(p => { const a = q[0], b = F; p.moveTo(b.x + dir * 2, -80); p.lineTo(a[0] + dir * 3, -80); for (let i = 0; i <= 9; i++) p.lineTo(a[0] + dir * (i % 2 ? S.in(5, 12) : S.in(-1, 4)), lerp(a[1] - a[2], a[1] + a[2], i / 9)); p.lineTo(a[0], 40); p.lineTo(b.x + dir * 2, 40); p.closePath(); });
    clip(c, peel, () => {
      const B = A.bark(c, q, bark, rng(G.seed, 87), { lod, level: true, deep: 1.35, coarse: true });
      clip(c, body, () => {
        if (lod) plates(c, G, bark, rng(G.seed, 88), lod);
        if (burnt && !fire) scorch(c, G, rng(G.seed, 89), lod);
        // 樹皮のはがれた所
        if (!burnt && lod) { const S2 = rng(G.seed, 90), [x, y, k] = G.at(S2.in(.72, .86)), w = S2.in(9, 14); c.fillStyle = bark[0]; c.beginPath(); A.leaf(c, x - w - 1.5, y + 1.2, 0, w * 2 + 3, .24); c.fill(); c.fillStyle = wood[3]; c.beginPath(); A.leaf(c, x - w, y, 0, w * 2, .2); c.fill(); c.fillStyle = wood[1]; c.beginPath(); for (let i = 0; i < 4; i++) sliver(c, x - w * .6 + S2.pm(3), y + S2.pm(2), x + w * .6 + S2.pm(3), y + S2.pm(2), .6); c.fill(); }
        const g = c.createLinearGradient(0, -12, 0, 5); g.addColorStop(0, alpha(bark[0], 0)); g.addColorStop(1, alpha(bark[0], .85)); c.fillStyle = g; c.fillRect(-110, -12, 220, 20);
        if (fire) scorch(c, G, rng(G.seed, 89), lod, true);
      });
    });
    end(c, G, wood, bark, disc, rng(G.seed, 91), lod, burnt, fire);
    if (!burnt && !stone) { const cols = air(PALETTE.moss); G.moss.forEach((m, i) => A.moss(c, rng(G.seed + i, 92), ...m, lod, cols, 1.1)); if (lod) fungus(c, G, rng(G.seed, 93), air, line); }
    if (bloom) blossom(c, G, air(PALETTE.green), line, lod, o.grow);
    if (!o.up && !burnt && o.grass !== false) { const S3 = rng(G.seed, 94), g = air(stone ? A.STONE.slice(1, 5) : PALETTE.green.slice(1, 5)); for (let i = 0; i < 7; i++) A.tuft(c, S3.pm(82), 5.5 + S3() * 2, S3.in(6, 13), g, S3, 6); }
    if (bloom && !(o.grow < .7)) A.petals(c, rng(G.seed, 95), 88, 26, lod);
  }
  // 木口の輪郭。わずかにゆがんだ楕円
  function ring(p, F, k, R) { const n = 26, q = [], a = R() * 6; for (let i = 0; i < n; i++) { const t = i / n * TAU, w = 1 + .025 * sin(t * 3 + a) + .02 * sin(t * 5 - a); q.push([F.x + cos(t) * F.rx * k * w + F.cx * F.rx * (1 - k), F.y + sin(t) * F.ry * k * w + F.cy * F.ry * (1 - k)]); } A.smooth(p, q); }
  function end(c, G, wood, bark, disc, R, lod, burnt, fire) {
    const F = G.face, seed = G.seed, lap = (k, h) => { c.fillStyle = h; c.beginPath(); ring(c, F, k, rng(seed, 84)); c.fill(); }, lit = F.dir < 0;
    fill(c, disc, bark[2]); clip(c, disc, () => { c.fillStyle = bark[lit ? 4 : 3]; c.fillRect(F.x - F.rx, F.y - F.ry * 1.1, F.rx * 2, F.ry * .8); c.fillStyle = bark[0]; c.fillRect(F.x - F.rx * 1.1, F.y + F.ry * .5, F.rx * 2.2, F.ry); });
    lap(.87, wood[0]); lap(.835, wood[lit ? 4 : 3]);
    const face = pathOf(p => ring(p, F, .835, rng(seed, 84)));
    clip(c, face, () => {
      const g = c.createLinearGradient(F.x - F.rx, F.y - F.ry, F.x + F.rx * .8, F.y + F.ry); g.addColorStop(0, wood[4]); g.addColorStop(.5, wood[3]); g.addColorStop(1, wood[lit ? 2 : 1]); c.fillStyle = g; c.fillRect(F.x - 30, F.y - 40, 60, 80);
      const T = rng(seed, 96), rings = lod ? 7 : 4;
      for (let i = 1; i <= rings; i++) { c.strokeStyle = alpha(wood[1], i % 2 ? .75 : .45); c.lineWidth = i % 2 ? 1 : .6; c.beginPath(); ring(c, F, .8 * i / (rings + .6) + T.pm(.02), rng(seed, 84)); c.stroke(); }
      lap(.1, wood[1]);
      // 乾いて走った割れ
      c.fillStyle = burnt ? '#120b10' : wood[0]; c.beginPath(); const X = F.x + F.cx * F.rx, Y = F.y + F.cy * F.ry; for (let i = 0; i < (lod ? 4 : 2); i++) { const a = T() * TAU, k = i ? T.in(.4, .7) : .82; sliver(c, X, Y, X + cos(a) * F.rx * k, Y + sin(a) * F.ry * k, i ? .7 : 1.5); } c.fill();
      if (burnt) { const k = c.createRadialGradient(X, Y, 3, X, Y, F.ry); k.addColorStop(0, fire ? '#ff8a3a70' : '#17101400'); k.addColorStop(.5, '#17101466'); k.addColorStop(1, '#100b0ff0'); c.fillStyle = k; c.fillRect(F.x - 30, F.y - 40, 60, 80); }
      c.fillStyle = alpha(bark[0], .35); c.fillRect(F.x - 30, F.y + F.ry * .55, 60, 30);
    });
  }
  // 厚い樹皮のうろこ。横に長い板が重なる
  function plates(c, G, bark, R, lod) {
    const n = lod > 1 ? 30 : 18;
    for (let i = 0; i < n; i++) {
      const [x, y, k] = G.at(R.in(.05, .98)), u = R.in(-.86, .7), Y = y + u * k, l = R.in(7, 17), h = R.in(1.6, 3.2) * sqrt(1 - u * u) + .5, v = u < -.45 ? 4 : u < .1 ? 3 : 2;
      c.fillStyle = bark[0]; c.globalAlpha *= .75; c.beginPath(); c.moveTo(x - l * .5, Y + .9); c.lineTo(x - l * .3, Y + h + 1.1); c.lineTo(x + l * .35, Y + h + .9); c.lineTo(x + l * .55, Y + 1); c.closePath(); c.fill(); c.globalAlpha /= .75;
      c.fillStyle = bark[v]; c.beginPath(); c.moveTo(x - l * .5, Y); c.lineTo(x - l * .22, Y - h * .7); c.lineTo(x + l * .3, Y - h * .6); c.lineTo(x + l * .55, Y + .2); c.lineTo(x + l * .3, Y + h * .7); c.lineTo(x - l * .3, Y + h * .8); c.closePath(); c.fill();
      if (lod > 1) { c.fillStyle = alpha(bark[5], .5); c.beginPath(); sliver(c, x - l * .36, Y - h * .42, x + l * .36, Y - h * .42, .55); c.fill(); }
    }
  }
  // 焼けた樹皮：亀の甲のように割れ、縁だけ灰になる。燃えている間は割れ目の奥が赤い
  function scorch(c, G, R, lod, fire) {
    const cell = pathOf(p => {
      // 木目に沿う長い割れ目。ところどころで途切れる
      const rows = [-.66, -.3, .04, .36, .68], wob = rows.map(() => wave1(R, 9)), at = (j, u) => { const [x, y, k] = G.at(u); return [x, y + (rows[j] + wob[j](u) * .13) * k]; };
      rows.forEach((v, j) => { let u = R.in(0, .08); while (u < .97) { const e = min(1, u + R.in(.12, .34)), n = max(3, floor((e - u) * 34)); for (let i = 0; i <= n; i++) { const [x, y] = at(j, lerp(u, e, i / n)), Y = y + (i % 2 ? R.pm(1.5) : 0); i ? p.lineTo(x, Y) : p.moveTo(x, Y); } u = e + R.in(.025, .1); } });
      // 縦の割れ目は、隣の割れ目までの短いものだけ
      for (let i = 0; i < 17; i++) { const j = i % 4, u = clamp((i + R.in(.1, .9)) / 17, .02, .98), a = at(j, u), b = at(j + 1, clamp(u + R.pm(.022), 0, 1)); p.moveTo(...a); p.lineTo(lerp(a[0], b[0], .5) + R.pm(1.8), lerp(a[1], b[1], .5)); p.lineTo(...(R() < .6 ? b : [lerp(a[0], b[0], .75), lerp(a[1], b[1], .75)])); }
    });
    if (fire) {
      // 熾火：下側と割れ目の交わる所ほど明るい
      stroke(c, cell, '#0c070b', 2);
      const glow = (h, base, k) => { const g = c.createLinearGradient(-90, 0, 90, 0), S = rng(G.seed, 98); for (let i = 0; i <= 16; i++) g.addColorStop(i / 16, alpha(h, clamp(base + S.pm(k), 0, 1))); return g; };
      const heat = (y0, f) => { c.save(); c.beginPath(); c.rect(-110, y0, 220, 60); c.clip(); f(); c.restore(); };
      if (lod) heat(-27, () => stroke(c, cell, glow('#ff4a1c', .22, .3), 3.6));
      heat(-33, () => stroke(c, cell, glow('#d8481f', .5, .5), 1.7)); heat(-24, () => stroke(c, cell, glow('#ff8f34', .55, .5), 2.1)); if (lod) heat(-17, () => stroke(c, cell, glow('#ffe7a0', .4, .6), .9));
      const g = c.createLinearGradient(0, -22, 0, 4); g.addColorStop(0, '#ff6a2400'); g.addColorStop(1, '#ff6a2458'); c.fillStyle = g; c.fillRect(-110, -44, 220, 52); return;
    }
    c.save(); c.translate(-.7, -.9); stroke(c, cell, alpha('#b8adad', .55), 1.1); c.restore(); stroke(c, cell, '#08060a', 1.5);
    if (!lod) return;
    c.fillStyle = alpha('#d6cdca', .6); c.beginPath(); for (let i = 0; i < 46; i++) { const [x, y, k] = G.at(R()), Y = y - k * R.in(.3, .98), s = R.in(.4, 1.5); c.moveTo(x + s, Y); c.ellipse(x, Y, s, s * .5, 0, 0, TAU); } c.fill();
  }
  // 小さなきのこ
  function fungus(c, G, R, air, line) {
    if (R() < .4) return; const [x, y, k] = G.at(R.in(.12, .3)), cols = air(['#8a5a4a', '#e2b98a', '#fbe9c6']);
    for (let i = 0; i < 3; i++) { const X = x + i * 5.5 + R.pm(1), Y = y + k * (.12 + (i % 2) * .22), w = R.in(3.4, 5); c.fillStyle = line; c.beginPath(); c.ellipse(X, Y, w + .7, w * .5 + .7, 0, PI, 0); c.fill(); c.fillStyle = cols[1]; c.beginPath(); c.ellipse(X, Y, w, w * .52, 0, PI, 0); c.fill(); c.fillStyle = cols[2]; c.beginPath(); c.ellipse(X - w * .2, Y - .2, w * .6, w * .34, 0, PI, 0); c.fill(); c.fillStyle = cols[0]; c.fillRect(X - w, Y - .2, w * 2, 1); }
  }
  // 倒木から伸びた若い芽と花
  function blossom(c, G, cols, line, lod, grow) {
    const R = rng(G.seed, 97), young = cols.map((h, i) => mix(h, '#c8ec7a', .12 + i * .05));
    // 枝の跡からも芽吹く
    const list = [...G.sprouts, ...G.stubs.map(s => ({ x: s.line[2][0], y: s.line[2][1], h: 17, a: s.a, n: 5 }))].sort((a, b) => a.y - b.y);
    list.forEach((s0, i) => {
      const up = A.pop(grow, i / list.length * .7), s = { ...s0, h: s0.h * max(.02, up) }; if (up < .05) return;
      const bend = R.pm(.4), m = [s.x + cos(s.a) * s.h * .5, s.y + sin(s.a) * s.h * .5], e = [m[0] + cos(s.a + bend) * s.h * .5, m[1] + sin(s.a + bend) * s.h * .5], stem = [[s.x, s.y + 2, 1.5], [...m, 1], [...e, .6]];
      const leaves = pathOf(p => { for (let j = 0; j < s.n; j++) { const u = (j + .6) / s.n, x = lerp(s.x, e[0], u), y = lerp(s.y, e[1], u), d = j % 2 ? 1 : -1; A.leaf(p, x, y, s.a + d * R.in(.7, 1.15), R.in(7, 11.5) * up, .37); } });
      stroke(c, limbPath(stem), line, 1.5); stroke(c, leaves, LINE.leaf, 1.6); fill(c, limbPath(stem), young[3]); fill(c, leaves, young[i % 3 ? 4 : 3]);
      if (lod) clip(c, leaves, () => { c.fillStyle = alpha(young[2], .6); c.fillRect(s.x + 1, -90, 40, 100); });
      const col = ['white', 'pink', 'rose'][i % 3]; A.flower(c, e[0], e[1] - 1, R.in(5, 7) * up, col, R() * TAU, R.in(.8, 1), lod);
      if (i % 2) A.flower(c, m[0] + R.pm(6), m[1] + 3, R.in(3.6, 4.8) * up, 'white', R() * TAU, .85, lod); else A.bud(c, m[0] + 3, m[1] - 2, 2.3, 'pink', -.7);
    });
    // 樹皮のくぼみに咲く小花
    for (let i = 0; i < 12; i++) { const [x, y, k] = G.at(R.in(.05, .95)); A.flower(c, x, y + k * R.in(-.72, .55), R.in(2.6, 4.2) * max(.01, A.pop(grow, .3 + i / 20)), R.pick(['white', 'pink', 'white']), R() * TAU, .85, lod); }
  }

  A.kinds.log = { id: 'log', name: '丸太', size: [170, 48], shape, draw, box: G => G.box, states: { normal: '通常', fire: '燃焼', burnt: '焦げ', bloom: '花が咲いた' }, own: ['fire', 'burnt', 'bloom', 'stone'], seeds: [1, 2, 3, 4, 5, 6] };
})(ObjectArt);
;

/* ==== object-art/art/compose.js ==== */
/* 素材の呼び出し口。
   ・resolve … 本編の状態の旗(e.s)を、素材が自分で描く状態と、共通演出に任せる残りに分ける
   ・paint   … 1点を描く。同じ条件の絵は画像として保存して使い回す
   ・box / pick … 描画範囲と選択範囲
   本編の法則・登録名・座標(足もとの中心が原点)には手を加えない。 */
(A => {
  'use strict';
  const { clamp } = A, K = A.kinds, { max, min, ceil, floor, abs, hypot } = Math;

  // 上から順に調べ、最初に当たったものを素材の状態にする。own はその状態を素材側で描き切る旗
  const RULES = {
    rock:  [['hot', s => s.fire, ['fire', 'stone']], ['hurt', s => s.hurt, ['hurt']]],
    stone: [['hot', s => s.fire, ['fire', 'stone']], ['hurt', s => s.hurt, ['hurt']]],
    bush:  [['stone', s => s.stone, ['stone']], ['burnt', s => s.burnt || s.fire, ['burnt']], ['bloom', s => s.flower, ['flower']]],
    log:   [['stone', s => s.stone, ['stone']], ['fire', s => s.fire, ['burnt']], ['burnt', s => s.burnt, ['burnt']], ['bloom', s => s.flower, ['flower']]],
    tree:  []
  };
  /* 例：しげみ {fire:2,burnt:1} → {state:'burnt', rest:{fire:2}}
     炎は本編の共通演出が rest を見て1回だけ描く。焦げ色の重ね塗りは rest から消えるので起きない。 */
  function resolve(kind, s = {}) {
    const rest = { ...s }, hit = (RULES[kind] || []).find(r => r[1](s));
    if (hit) hit[2].forEach(k => delete rest[k]);
    if (K[kind] && K[kind].id !== 'log' && K[kind].id !== 'bush') delete rest.stone; // 岩と石は、もともと石
    return { state: hit ? hit[0] : 'normal', up: !!s.up, rest };
  }

  // ---- 画像の保存 ----
  const bank = new Map(), LIMIT = { count: 48, pixels: 4e6, single: 1.6e6 };
  const meter = { hits: 0, misses: 0, direct: 0, evicted: 0, pixels: 0 };
  const drop = k => { const b = bank.get(k); if (!b) return; meter.pixels -= b.cv.width * b.cv.height; b.cv.width = b.cv.height = 0; bank.delete(k); };
  function clear() { [...bank.keys()].forEach(drop); Object.assign(meter, { hits: 0, misses: 0, direct: 0, evicted: 0, pixels: 0 }); }
  const keyOf = (kind, seed, o, q) => [kind, seed, o.form || '', o.state || 'normal', o.role || '', o.lod ?? 2, o.up ? 1 : 0, (o.mag || 1).toFixed(2), o.season || '', o.haze || '', (o.fade ?? '') + '', (o.far || 0).toFixed(2), o.shadow === false ? 0 : 1, o.grass === false ? 0 : 1, q].join('|');

  function paint(c, kind, seed, o = {}) {
    const T = K[kind], G = T.shape(seed, o);
    // 途中の姿（咲いていく間）は毎回描く
    if (o.cache === false || (o.grow !== undefined && o.grow < 1)) { T.draw(c, G, o); return G; }
    const m = c.getTransform(), real = hypot(m.a, m.b) || 1, q = max(.25, ceil(real * 4 - .02) / 4), b = T.box(G), pad = 6;
    const w = ceil((b.x1 - b.x0 + pad * 2) * q), h = ceil((b.y1 - b.y0 + pad * 2) * q);
    if (w * h > min(LIMIT.single, LIMIT.pixels)) { meter.direct++; T.draw(c, G, o); return G; }
    const key = keyOf(kind, seed, o, q); let pic = bank.get(key);
    if (pic) { meter.hits++; bank.delete(key); bank.set(key, pic); }
    else {
      meter.misses++;
      while (bank.size && (bank.size >= LIMIT.count || meter.pixels + w * h > LIMIT.pixels)) { drop(bank.keys().next().value); meter.evicted++; }
      const cv = document.createElement('canvas'); cv.width = w; cv.height = h; const g = cv.getContext('2d');
      g.setTransform(q, 0, 0, q, (pad - b.x0) * q, (pad - b.y0) * q); T.draw(g, G, o);
      pic = { cv, q, x: b.x0 - pad, y: b.y0 - pad }; bank.set(key, pic); meter.pixels += w * h;
    }
    c.drawImage(pic.cv, pic.x, pic.y, pic.cv.width / pic.q, pic.cv.height / pic.q);
    return G;
  }

  // 登録寸法。本編の選択判定と同じ値を使い、絵のはみ出しでは変えない
  const size = kind => K[kind].size;
  const bounds = (kind, seed, o) => { const b = K[kind].box(K[kind].shape(seed, o)); return { x: b.x0, y: b.y0, w: b.x1 - b.x0, h: b.y1 - b.y0 }; };

  Object.assign(A, { resolve, paint, size, bounds, bank: { clear, limit: LIMIT, meter, get size() { return bank.size; }, get bytes() { return meter.pixels * 4; }, keys: () => [...bank.keys()] } });
})(ObjectArt);
;

/* ==== object-art-phase3-0-d/art/matter.js ==== */
/* 人の手で作られた物の共通部品：材質の色、状態による色の置き換え、板・帯・ろくろ・立体の筆。
   Phase 3.0-B の material.js（乱数・形・色の計算）の上に載せる。3.0-B の5点が使う部品には手を加えない。

   考え方：物の絵は「材質の帯（暗い順の6色）」だけを使って描く。
   焦げ・石化・凍結・色を失った姿は、帯をまるごと別の帯へ置き換えて作るので、
   上から一色を重ねるより、板の継ぎ目や金具の違いがそのまま残る。 */
(A => {
  'use strict';
  A.old = { ...A.kinds }; // Phase 3.0-B の素材。新旧比較で使う
  const { rng, clamp, lerp, mix, alpha, ramp, lum, tone, pathOf, fill, stroke, clip, sliver, smooth, poly, TAU, PALETTE } = A;
  const { sin, cos, PI, max, min, hypot, sqrt, floor, round, atan2, abs, pow } = Math;

  // 番号ごとの形の計算結果を覚えておく
  A.memo = f => { const m = new Map(); return seed => { if (!m.has(seed)) { if (m.size > 60) m.delete(m.keys().next().value); m.set(seed, f(seed)); } return m.get(seed); }; };

  // ---- 材質の色（暗い順） ----
  const MAT = {
    oak:    ['#3d2230', '#643a31', '#905838', '#ba7d49', '#dda762', '#f8d596'],   // 家具・樽・木箱
    walnut: ['#1f1226', '#381d2c', '#552d35', '#78443c', '#a76c4c', '#deac79'],   // 学院の家具
    pine:   ['#4b2d33', '#7b5140', '#a97b51', '#cfa468', '#ecca8b', '#fdebbd'],   // 新しい板
    grey:   ['#382e3f', '#5b4b51', '#826d63', '#aa9279', '#cfb996', '#efe0bb'],   // 風雨にさらされた板
    iron:   ['#1b1830', '#302d48', '#4c4b66', '#72768e', '#a5aebf', '#e6eeee'],
    brass:  ['#472632', '#7c472d', '#b87a31', '#e2ab47', '#f9d87e', '#fff8d6'],
    stone:  ['#3a3350', '#5b5470', '#827b91', '#aba4b0', '#cfc8c9', '#f1e9dd'],   // 切り石
    tile:   ['#43172f', '#702638', '#a03b3e', '#c95c47', '#e78a61', '#fbc39a'],
    clay:   ['#47202f', '#773636', '#a9503b', '#d17748', '#eca36b', '#fdd6a6'],
    china:  ['#645a84', '#958aae', '#c6bccd', '#eae0e2', '#fbf6ee', '#ffffff'],
    paper:  ['#71504f', '#a37e63', '#ccab7e', '#e9d2a4', '#f9ecca', '#fffbef'],
    glass:  ['#1c2f52', '#32557c', '#5d8fae', '#9bc9d6', '#d5f0f0', '#ffffff'],
    lamp:   ['#a8482a', '#e2812f', '#ffb545', '#ffda74', '#fff0ad', '#fffdec'],   // 火の入った硝子
    pumpkin:['#5b1f2e', '#95351f', '#cb541d', '#ef8024', '#ffb145', '#ffe096'],
    water:  ['#15294f', '#1f4e7e', '#3683b2', '#6bbdd8', '#b6ebee', '#ffffff'],
    tea:    ['#4a1f22', '#7d3a22', '#b1652c', '#d9954a', '#f3c882', '#fff0cc'],
    rope:   ['#573b3a', '#876548', '#b88f61', '#deba87', '#f4deb0', '#fff5da'],
    soil:   ['#241823', '#3b2529', '#573831', '#79523f', '#9f7454', '#c69c77'],
    velvet: ['#33102b', '#571937', '#832a48', '#ad405b', '#d56c79', '#f4a8a2'],
    navy:   ['#141534', '#242a55', '#394679', '#5a6ea3', '#8da5cb', '#cfe0ee'],
    wine:   ['#2f0f27', '#571b34', '#8a2f43', '#b54e55', '#d98274', '#f7c3a8'],   // ここから本の革
    teal:   ['#14263d', '#1f4359', '#336a78', '#559398', '#8cc0b8', '#d0ebd8'],
    olive:  ['#22263a', '#3b4439', '#5c6b41', '#879654', '#b8c27c', '#e6e6b4'],
    ochre:  ['#40202a', '#70402f', '#a36a35', '#cc9847', '#ebc574', '#fdeab4'],
    plum:   ['#23163a', '#3f2a5c', '#604480', '#86689f', '#b397bf', '#e4cfe0'],
    petal:  ['#782550', '#ae3d6e', '#dd638f', '#f691ad', '#ffc4cd', '#fff1ee'],
    leaf:   PALETTE.green, bark: PALETTE.bark, moss: PALETTE.moss
  };
  const KIN = { oak: 'wood', walnut: 'wood', pine: 'wood', grey: 'wood', bark: 'wood', rope: 'wood', paper: 'wood', velvet: 'wood', navy: 'wood', wine: 'wood', teal: 'wood', olive: 'wood', ochre: 'wood', plum: 'wood', petal: 'leaf', leaf: 'leaf', moss: 'leaf', pumpkin: 'leaf', iron: 'metal', brass: 'metal' };
  const LINES = { wood: '#3a1f2b', metal: '#1c1830', leaf: '#17363c', stone: '#2f2942', clay: '#3c1a28', china: '#4a3b60', paper: '#4c2d36', glass: '#1d2744' };
  const STONED = ['#3d3850', '#5d586e', '#837e8e', '#a8a4ac', '#cbc7c6', '#ebe6dc'], CHAR = ['#130e18', '#221a24', '#372b31', '#51434a', '#7b6d6e', '#b0a5a2'];

  /* 状態の名前から、材質の帯を返す関数を作る。
     state は '+' でつなげる（例 'burnt+hurt'）。S('oak') が6色の帯、S.line('wood') が線の色。 */
  function skin(o = {}) {
    const set = new Set(String(o.state || 'normal').split('+')), memo = {}, role = o.role || 'target';
    const S = name => memo[name] || (memo[name] = tone(turn(name, MAT[name] || name), role, o.haze, o.fade));
    const turn = (name, cols) => {
      const kin = KIN[name];
      if (S.pale) return cols.map((h, i) => mix(mix(h, '#8d88ad', .74), '#f7f5ff', .5 + i * .085)); // 名を失って色が抜けた姿
      if (S.stone) return cols.map((h, i) => ramp(STONED, .58 * i + .42 * lum(h) * 6.2));
      if (S.burnt) return kin === 'wood' || kin === 'leaf' ? cols.map((h, i) => mix(ramp(CHAR, i * .88), h, .1)) : cols.map((h, i) => mix(h, '#1d151f', .56 - i * .05));
      if (S.ice) return cols.map((h, i) => mix(h, ['#28588f', '#3f7fb4', '#6fb1d6', '#a3d8ec', '#d4f3f8', '#ffffff'][i] || '#d4f3f8', .5));
      if (S.warm) return cols.map((h, i) => mix(h, ['#4a1420', '#8c2a1e', '#d45a22', '#f58a34', '#ffc060', '#fff0b4'][i] || '#ffc060', .14 + i * .05)); // 炎に照らされている間
      if (S.wet && name === 'petal') return cols.map((h, i) => mix(h, '#4a3a86', .1 - i * .02)); // 水をもらった花は、くすませない
      if (S.wet) return cols.map((h, i) => i > 4 ? mix(h, '#e6fbff', .5) : mix(h, '#1a2f5c', .3 - i * .035));
      return cols;
    };
    ['pale', 'stone', 'burnt', 'ice', 'wet', 'hurt', 'lit', 'shine', 'empty', 'bloom', 'blank', 'hot', 'warm'].forEach(k => { S[k] = set.has(k); });
    S.lod = o.lod ?? 2; S.role = role; S.up = !!o.up; S.mag = o.mag || 1; S.fine = S.lod > 1;
    S.lw = role === 'target' ? 2.3 / pow(S.mag, .6) : 0;
    S.line = kin => { const h = LINES[kin] || LINES.wood; return S.pale ? '#7f7a9e' : S.stone ? LINES.stone : S.burnt ? '#0e0a13' : S.ice ? mix(h, '#2c5b8e', .55) : role === 'scenery' ? mix(h, o.haze || A.HAZE, .3) : h; };
    return S;
  }

  // ---- 基本の筆 ----
  const el = (c, x, y, rx, ry, f, ink, w, rot = 0) => { c.beginPath(); c.ellipse(x, y, max(0, rx), max(0, ry), rot, 0, TAU); if (f) { c.fillStyle = f; c.fill(); } if (ink) { c.strokeStyle = ink; c.lineWidth = w; c.stroke(); } };
  const line = (c, q, col, w, soft) => { c.strokeStyle = col; c.lineWidth = w; c.lineCap = c.lineJoin = 'round'; c.beginPath(); if (soft) smooth(c, q, true); else q.forEach((p, i) => i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1])); c.stroke(); };
  const shape = q => pathOf(p => poly(p, q)), curve = q => pathOf(p => smooth(p, q));
  const at = (cols, v) => ramp(cols, clamp(v, 0, cols.length - 1));
  const lin = (c, x0, y0, x1, y1, ...s) => { const g = c.createLinearGradient(x0, y0, x1, y1); s.forEach((k, i) => Array.isArray(k) ? g.addColorStop(k[0], k[1]) : g.addColorStop(s.length > 1 ? i / (s.length - 1) : 0, k)); return g; };

  /* 四角い面を (u,v) で指す。u は木目の向き、v はそれを横切る向き */
  const quad = ([a, b, c, d]) => (u, v) => { const x0 = lerp(a[0], b[0], u), y0 = lerp(a[1], b[1], u), x1 = lerp(d[0], c[0], u), y1 = lerp(d[1], c[1], u); return [lerp(x0, x1, v), lerp(y0, y1, v)]; };
  const part = (f, u0, u1, v0, v1) => (u, v) => f(lerp(u0, u1, u), lerp(v0, v1, v));
  const cross = f => (u, v) => f(v, u); // 木目を90度まわす
  const rim = (f, n = 1) => pathOf(p => { for (let i = 0; i <= n; i++) { const q = f(i / n, 0); i ? p.lineTo(...q) : p.moveTo(...q); } for (let i = n; i >= 0; i--) p.lineTo(...f(i / n, 1)); p.closePath(); });

  /* 板を1枚。f は面の写像、v は基本の明るさ(0〜5)。
     幅の向きに丸みの明暗、木目の筋、節、上の縁の照り、下の縁の影を重ねる */
  function plank(c, f, cols, R, o = {}) {
    const { v = 3, n = 1, lod = 2, knot = .22, round: r = .45, edge = 1 } = o, p = rim(f, n), a = f(.5, 0), b = f(.5, 1), e0 = f(0, .5), e1 = f(1, .5), L = hypot(e1[0] - e0[0], e1[1] - e0[1]), W = hypot(b[0] - a[0], b[1] - a[1]);
    c.fillStyle = W > .5 ? lin(c, a[0], a[1], b[0], b[1], [0, at(cols, v + r)], [.45, at(cols, v)], [1, at(cols, v - r * 1.3)]) : at(cols, v); c.fill(p);
    if (!lod) { if (edge) line(c, trail(f, .06, .02, .98, n), alpha(at(cols, v + 1.3), .7), .7); return p; }
    clip(c, p, () => {
      const m = clamp(round(W / (lod > 1 ? 1.9 : 3.2)), 1, 8), ks = R() < knot && W > 4.5 && L > 12 ? [R.in(.18, .82), R.in(.32, .68), min(W * .2, 2.4)] : null;
      for (let j = 0; j < m; j++) {
        const w0 = (j + R.in(.15, .85)) / m, u0 = R() < .4 ? 0 : R.in(0, .5), u1 = min(1, u0 + R.in(.35, .95)), k = R.in(1, 3), s = R() * 6, q = [], seg = 6;
        for (let i = 0; i <= seg; i++) { const u = lerp(u0, u1, i / seg); let w = w0 + sin(u * PI * k + s) * .06; if (ks) { const d = (u - ks[0]) * L / 6; w += (w0 > ks[1] ? 1 : -1) * exp(-d * d) * ks[2] * 1.2 / W; } q.push(f(u, w)); }
        line(c, q, alpha(at(cols, v - (j % 3 ? 1.1 : 1.8)), .55), R.in(.35, .85), true);
        if (lod > 1 && R() < .5) line(c, q.map(t => [t[0] + .2, t[1] + .7]), alpha(at(cols, v + 1.2), .5), .45, true);
      }
      if (ks) { const [x, y] = f(ks[0], ks[1]), t = atan2(e1[1] - e0[1], e1[0] - e0[0]); el(c, x, y, ks[2] * 1.5, ks[2], at(cols, v - 1.1), 0, 0, t); el(c, x, y, ks[2] * .8, ks[2] * .5, at(cols, v - 2.2), 0, 0, t); }
      // 木口の割れ
      if (lod > 1 && L > 14) for (let i = 0; i < 2; i++) if (R() < .5) { const u = i, w = R.in(.2, .8), [x, y] = f(u, w), [x2, y2] = f(u ? 1 - R.in(.06, .16) : R.in(.06, .16), w + R.pm(.06)); c.fillStyle = at(cols, v - 2.4); c.beginPath(); sliver(c, x, y, x2, y2, .6); c.fill(); }
    });
    if (edge) { line(c, trail(f, W > 3 ? .7 / W : .12, .015, .985, n), alpha(at(cols, v + 1.5), .85), .75); line(c, trail(f, W > 3 ? 1 - .5 / W : .9, .01, .99, n), alpha(at(cols, v - 1.9), .7), .8); }
    return p;
  }
  const exp = Math.exp, trail = (f, v, u0, u1, n) => Array.from({ length: n + 1 }, (_, i) => f(lerp(u0, u1, i / n), v));

  // ---- 立体 ---- 少し見下ろす平行投影。x＝右、y＝上、z＝手前
  const TILT = .25;
  function camera(yaw = 0, x0 = 0, y0 = 0) {
    const s = sin(yaw), k = cos(yaw), f = (x, y, z) => [x0 + x * k + z * s, y0 - y + (z * k - x * s) * TILT];
    f.yaw = yaw; f.k = k; f.s = s;
    // z 一定の面・x 一定の面に、平らな絵を描く（面の上では x が右、y が下）
    f.wall = (c, z, g) => { c.save(); c.transform(k, -s * TILT, 0, 1, x0 + z * s, y0 + z * k * TILT); g(); c.restore(); };
    f.side = (c, x, g) => { c.save(); c.transform(s, k * TILT, 0, 1, x0 + x * k, y0 - x * s * TILT); g(); c.restore(); };
    f.floor = (c, y, g) => { c.save(); c.transform(k, -s * TILT, s, k * TILT, x0, y0 - y); g(); c.restore(); };
    // 面の明るさ。左上手前から光が来る
    f.lit = (nx, ny, nz) => { const X = nx * k + nz * s, Z = nz * k - nx * s; return 2.75 + 1.75 * (-X * .62 + ny * .62 + Z * .36 - .18); };
    return f;
  }
  // 直方体の見える3面 {front, side, top}。side は見えている側
  function solid(f, x0, x1, y0, y1, z0, z1) {
    const right = f.yaw < 0, X = right ? x1 : x0;
    return { right, front: quad([f(x0, y1, z1), f(x1, y1, z1), f(x1, y0, z1), f(x0, y0, z1)]), side: right ? quad([f(X, y1, z1), f(X, y1, z0), f(X, y0, z0), f(X, y0, z1)]) : quad([f(X, y1, z0), f(X, y1, z1), f(X, y0, z1), f(X, y0, z0)]), top: quad([f(x0, y1, z0), f(x1, y1, z0), f(x1, y1, z1), f(x0, y1, z1)]) };
  }

  // ---- 丸い物 ---- 横方向の明暗。左上からの光と、右の縁の照り返し
  const ROUND = { matte: [[0, 2.5], [.16, 3.7], [.3, 4.15], [.52, 3], [.78, 1.6], [.93, .9], [1, 1.5]], gloss: [[0, 2.2], [.13, 3.6], [.22, 4.9], [.33, 4.1], [.56, 3], [.8, 1.7], [.94, 1.1], [1, 2.3]], metal: [[0, 1.2], [.1, 2.4], [.2, 4.9], [.28, 4.7], [.38, 2.6], [.6, 1.7], [.8, .6], [.92, 1], [1, 2.6]] };
  const barrelLight = (c, x0, x1, cols, how = 'matte', d = 0) => { const g = c.createLinearGradient(x0, 0, x1, 0); ROUND[how].forEach(([t, v]) => g.addColorStop(t, at(cols, v + d))); return g; };
  /* ろくろの形。prof は [y, 半径] を上から。下端は手前へ丸くふくらむ */
  function lathe(prof, x = 0, sag = TILT) {
    const L = prof.map(([y, r]) => [x - r, y]), Rr = prof.map(([y, r]) => [x + r, y]).reverse(), [yb, rb] = prof[prof.length - 1], [yt, rt] = prof[0];
    return pathOf(p => { p.moveTo(L[0][0], L[0][1]); A.along(p, L); p.ellipse(x, yb, rb, rb * sag, 0, PI, 0, true); A.along(p, Rr); p.ellipse(x, yt, rt, rt * sag, 0, 0, PI, true); p.closePath(); });
  }
  // まわりを巻く帯。r は半径、上下の y。鉄のたが、金の輪、縄に使う
  function hoop(c, x, y0, y1, r0, r1, cols, o = {}) {
    const { how = 'metal', lod = 2, sag = TILT, shade = .5, rivets = 0, line: ink } = o, w = max(r0, r1), p = pathOf(k => { k.moveTo(x - r0, y0); k.ellipse(x, y0, r0, r0 * sag, 0, PI, 0, true); k.lineTo(x + r1, y1); k.ellipse(x, y1, r1, r1 * sag, 0, 0, PI); k.closePath(); });
    if (shade) { c.fillStyle = alpha('#1a1024', shade); c.beginPath(); c.moveTo(x - r1, y1); c.ellipse(x, y1, r1, r1 * sag, 0, PI, 0, true); c.lineTo(x + r1, y1 + 1.6); c.ellipse(x, y1 + 1.6, r1, r1 * sag, 0, 0, PI); c.closePath(); c.fill(); }
    if (ink) stroke(c, p, ink, o.lw || 1);
    c.fillStyle = barrelLight(c, x - w, x + w, cols, how); c.fill(p);
    if (lod) {
      c.lineCap = 'butt'; c.strokeStyle = alpha(at(cols, 5), .75); c.lineWidth = .6; c.beginPath(); c.ellipse(x, y0 + .5, r0 - .3, r0 * sag, 0, PI * .55, PI * .97); c.stroke(); c.strokeStyle = alpha(at(cols, 0), .8); c.lineWidth = .7; c.beginPath(); c.ellipse(x, y1 - .3, r1 - .2, r1 * sag, 0, .02, PI * .98); c.stroke();
      const m = (y0 + y1) / 2, r = (r0 + r1) / 2; for (let i = 0; i < rivets; i++) { const a = PI * ((i + .5) / rivets); rivet(c, x - cos(a) * r * .97, m + sin(a) * r * sag, min(1.25, (y1 - y0) * .24), cols); }
    }
    return p;
  }
  function rivet(c, x, y, r, cols) { el(c, x + r * .3, y + r * .45, r * 1.15, r * 1.1, alpha(at(cols, 0), .85)); el(c, x, y, r, r, at(cols, 3.4)); el(c, x - r * .3, y - r * .34, r * .45, r * .42, at(cols, 5)); }
  // 平たい金具。面の写像 f の上に張る
  function plate(c, f, cols, o = {}) {
    const { v = 2.6, lod = 2, rivets = [], ink } = o, p = rim(f), a = f(0, 0), b = f(1, 1);
    c.save(); c.translate(.7, 1); fill(c, p, alpha('#160e20', .5)); c.restore(); if (ink) stroke(c, p, ink, .9);
    c.fillStyle = lin(c, a[0], a[1], b[0], b[1], at(cols, v + 1.1), at(cols, v), at(cols, v + .5), at(cols, v - 1)); c.fill(p);
    if (lod) { line(c, [f(0, 1), f(0, 0), f(1, 0)], alpha(at(cols, v + 2), .8), .5); rivets.forEach(([u, w]) => rivet(c, ...f(u, w), 1, cols)); }
  }

  // ---- 地面との境 ---- 広い影は本編が描く。素材は足もとの細い影だけを持つ
  const contact = (c, S, w, y = 1.5, x = 0, h) => { if (S.up || S.role === 'none') return; const r = w * .5, g = c.createRadialGradient(0, 0, r * .3, 0, 0, r); g.addColorStop(0, '#241c3490'); g.addColorStop(.72, '#241c3466'); g.addColorStop(1, '#241c3400'); c.save(); c.translate(x, y); c.scale(1, (h || max(3.2, r * .16)) / r); c.fillStyle = g; c.beginPath(); c.arc(0, 0, r, 0, TAU); c.fill(); c.restore(); };
  function weeds(c, S, R, spots, h = 8) { if (S.up || S.burnt || S.role === 'none') return; const g = (S.stone || S.pale || S.ice ? S('leaf') : tone(PALETTE.green, S.role)).slice(1, 5); spots.forEach(([x, y]) => A.tuft(c, x, y, h * R.in(.7, 1.15), g, R, 5)); }

  // ---- 状態の仕上げ ----
  // 割れ目。口の開いた黒い筋と、右下の縁の照り
  function crack(c, R, x0, y0, x1, y1, w, cols, dark = '#170f20') {
    const n = 6, q = []; let s = R.sign(); const dx = x1 - x0, dy = y1 - y0, l = hypot(dx, dy) || 1, nx = -dy / l, ny = dx / l;
    for (let i = 0; i <= n; i++) { const u = i / n, k = i && i < n ? s * R.in(.5, 1.5) * w * 1.3 : 0; if (R() < .8) s = -s; q.push([lerp(x0, x1, u) + nx * k, lerp(y0, y1, u) + ny * k, w * (i === n ? .1 : lerp(1, .5, u) * R.in(.7, 1.15))]); }
    const arms = [2, 4].map((i, k) => { const a = atan2(dy, dx) + (k ? 1 : -1) * R.in(.6, 1.1), m = R.in(2.4, 4) * w, p = q[i]; return [p, [p[0] + cos(a) * m * .6, p[1] + sin(a) * m * .6, w * .4], [p[0] + cos(a + .3) * m, p[1] + sin(a + .3) * m, .05]]; });
    const ribbon = (q2, ox, oy, k) => { q2.forEach((p, i) => i ? c.lineTo(p[0] - nx * p[2] * .5 * k + ox, p[1] - ny * p[2] * .5 * k + oy) : c.moveTo(p[0] - nx * p[2] * .5 * k + ox, p[1] - ny * p[2] * .5 * k + oy)); q2.slice().reverse().forEach(p => c.lineTo(p[0] + nx * p[2] * .5 * k + ox, p[1] + ny * p[2] * .5 * k + oy)); c.closePath(); };
    c.fillStyle = alpha(at(cols, 4.8), .85); c.beginPath(); [q, ...arms].forEach(k => ribbon(k, .8, .6, 1.1)); c.fill();
    c.fillStyle = dark; c.beginPath(); [q, ...arms].forEach(k => ribbon(k, 0, 0, 1)); c.fill();
  }
  // 氷：上を向いた縁の霜と、下の縁のつらら。tops と eaves は [x0,y0,x1,y1] の列
  function frost(c, R, tops, eaves, k = 1) {
    const cap = (q, col, h, dy) => { c.fillStyle = col; c.beginPath(); for (const [x0, y0, x1, y1] of q) { const n = max(3, round(abs(x1 - x0) / 5)), up = [], lo = []; for (let i = 0; i <= n; i++) { const u = i / n, x = lerp(x0, x1, u), y = lerp(y0, y1, u), s = sin(clamp(u, .04, .96) * PI); up.push([x, y - 1.7 * k * pow(s, .5)]); lo.push([x, y + dy + h * k * (i % 2 ? R.in(.7, 1.2) : R.in(.15, .5)) * pow(s, .4)]); } c.moveTo(...up[0]); A.along(c, up); c.lineTo(...lo[n]); A.along(c, lo.reverse()); c.closePath(); } c.fill(); };
    cap(tops, '#8ecbe8', 4.6, .6); cap(tops, '#f4feff', 3.4, 0);
    for (const [x0, y0, x1, y1] of eaves) { const n = max(2, round(abs(x1 - x0) / 5.5)); for (let i = 0; i < n; i++) { const u = (i + R.in(.25, .75)) / n, x = lerp(x0, x1, u), y = lerp(y0, y1, u) - .5, l = R.in(4, 11) * k, w = R.in(1, 1.7) * k; c.fillStyle = '#7fc0e2'; c.beginPath(); c.moveTo(x - w - .5, y); c.quadraticCurveTo(x - w * .3, y + l * .6, x, y + l + .8); c.quadraticCurveTo(x + w * .5, y + l * .5, x + w + .5, y); c.fill(); c.fillStyle = '#e6fbff'; c.beginPath(); c.moveTo(x - w, y); c.quadraticCurveTo(x - w * .4, y + l * .5, x - .1, y + l); c.quadraticCurveTo(x + w * .1, y + l * .5, x + w * .4, y); c.fill(); } }
  }
  // ぬれた面の照り。短い白い筋
  function sheen(c, list, col = '#eafcff', a = .8) { c.fillStyle = alpha(col, a); c.beginPath(); list.forEach(([x, y, l, w = .9, t = 1.57]) => sliver(c, x, y, x + cos(t) * l, y + sin(t) * l, w, 0)); c.fill(); }

  // ---- 手書きの文字 ---- 端末の字体に左右されないよう、線で持つ。10×10 の升目
  const KANA = {
    ソ: 'M2 2.2L3.6 4.8M8.6 1.6Q8 6.200 3.200 9', ル: 'M3.200 2V5Q3 7.800 1 9M6 1.600V8.600Q8 7.600 9.200 5.400', ベ: 'M.8 6.200L3.600 3Q4.400 2.300 5.200 3.300L9.200 7.800M6.800 1.200L7.600 2.600M8.500 .6L9.300 2', リ: 'M2.800 1.800V6M7.200 1.400V5.600Q7 8 4.200 9.200',
    ハ: 'M3.600 2.600Q3 6 1 8.600M6.200 2.400Q8 5 9.200 8.400', ヴ: 'M4.800 .8V2.700M1.500 5.200V2.800H8Q7.800 7 3.600 9.200M8.200 .2L8.900 1.300M9.500 -.2L10.200 .9', ェ: 'M3 4.600H7.600M5.300 4.600V8.500M2.300 8.700H8.400', ン: 'M1.800 2.400L4 4M1.600 8.900Q7 8 9.200 3.200',
    わ: 'M3 1V9M1 3.600L5 3L1.400 7.600Q5 3.500 7 4.500Q9.200 6.500 5.500 9', れ: 'M3 1V9M1 3.600L5 3L1.400 7.600Q5 2.600 6.300 3.700V7.900Q7 9.300 9.200 7.500', も: 'M5 1Q4 5 4.300 7.600Q5 9.500 7.500 8.700Q8.800 7.700 8 5.900M2.500 3.400L7.200 3M2.300 5.700L7.200 5.300', の: 'M5.300 2.600Q4.600 7.400 2.800 8.200Q.8 8 1.300 5.400Q2.400 2.100 5.600 2.100Q9.100 2.800 8.700 5.900Q8 8.500 5.300 9.200',
    '←': 'M9.400 5H.8M4 1.800L.8 5L4 8.200', '→': 'M.6 5H9.200M6 1.800L9.200 5L6 8.200'
  };
  const strokes = {}; for (const k in KANA) strokes[k] = new Path2D(KANA[k]);
  function write(c, str, x, y, size, col, w = 1, gap = 1.06) { c.save(); c.translate(x, y); c.scale(size / 10, size / 10); c.strokeStyle = col; c.lineWidth = w * 10 / size; c.lineCap = c.lineJoin = 'round'; for (const k of str) { if (strokes[k]) c.stroke(strokes[k]); c.translate(10 * gap * (k === 'ェ' ? .9 : 1), 0); } c.restore(); }
  write.width = (str, size, gap = 1.06) => [...str].reduce((s, k) => s + size * gap * (k === 'ェ' ? .9 : 1), 0) - size * (gap - 1);

  // 学院の校章。本編 pen.js の crest と同じ形を、材質の帯で塗る
  const SHIELD = new Path2D('M-9-11H9V3C9 9 3 12 0 14C-3 12-9 9-9 3Z'), CASTLE = new Path2D('M-5 5V-5H-3V-7H-1V-5H1V-7H3V-5H5V5Z');
  function crest(c, S, x, y, s) { const g = S('brass'), v = S('velvet'); c.save(); c.translate(x, y); c.scale(s, s); c.save(); c.translate(.7, 1.1); fill(c, SHIELD, alpha('#14081a', .5)); c.restore(); stroke(c, SHIELD, S.line('metal'), 1.6); c.fillStyle = lin(c, -8, -10, 8, 12, at(g, 4.8), at(g, 3.7), at(g, 2.6)); c.fill(SHIELD); if (S.lod) { c.save(); c.scale(.82, .84); stroke(c, SHIELD, at(g, 1.8), .7); c.restore(); } fill(c, CASTLE, at(v, 1.7)); if (S.fine) { c.fillStyle = at(g, 4.6); c.beginPath(); c.arc(0, 5, 1.7, PI, 0); c.fill(); line(c, [[-8.2, 2.6], [-8.2, -10.2], [8, -10.2]], at(g, 5), .6); } c.restore(); }

  A.matter = { MAT, KIN, skin, el, line, shape, curve, at, lin, quad, part, cross, rim, trail, plank, camera, solid, TILT, barrelLight, lathe, hoop, rivet, plate, contact, weeds, crack, frost, sheen, write, crest, CHAR, STONED };
  A.parts = {}; // 組み立て部品。ほかの素材や背景からも呼べる
})(ObjectArt);
;

/* ==== object-art-phase3-0-d/art/tree.js ==== */
/* 広葉樹の育て方（Phase 3.0-D）。
   3.0-B は「茂る範囲」を先に撒いて枝を伸ばしたため、番号によっては葉の塊が枝から離れて見えた。
   ここでは順番を逆にする。
     1. 幹を立てる  2. 葉の塊を、必ず前に置いた塊と重ねて足す  3. 塊ごとに、幹から太い枝を1本通す
     4. 枝の先に小枝を分け、小枝の先に葉の房を付ける
   塊どうしが重なり、どの塊にも枝が届くことを作り方そのもので保証する（audit で確かめられる）。
   幹・根もと・葉の塗りは 3.0-B の draw をそのまま使う。 */
(A => {
  'use strict';
  const { rng, clamp, lerp, mix, alpha, PALETTE, LINE, pathOf, fill, stroke, clip, sliver, TAU, memo } = A, old = A.old.tree;
  const { sin, cos, PI, max, min, hypot, sqrt, floor, atan2, abs, pow, round } = Math;
  const STEP = 8.5, JOIN = .74; // JOIN：重なりの深さ。1 で縁どうしが触れるだけ、小さいほど深く重なる
  // 2つの塊の離れぐあい。1 なら縁が触れるだけ
  const apart = (p, q) => hypot((p.x - q.x) / (p.a + q.a), (p.y - q.y) / (p.b + q.b));
  const nearest = (l, list) => list.reduce((s, q) => { const d = apart(l, q); return d < s.d ? { d, q } : s; }, { d: 9, q: null });

  function crown(T, base, cx, cy, rx, ry, R) {
    const lobes = [{ x: cx - T.side * rx * .15, y: cy + ry * .04, z: .05, a: rx * R.in(.54, .62), b: ry * R.in(.56, .66), k: 0 }], n = T.lobes, off = R() * TAU, slim = T.form === 'slim' ? 1.3 : 1;
    const seat = (l, J = JOIN) => { const { d, q } = nearest(l, lobes); if (d > J) { const t = J / d; l.x = q.x + (l.x - q.x) * t; l.y = q.y + (l.y - q.y) * t; } l.y = max(l.y, base + l.b * .42); const e = nearest(l, lobes); if (e.d > JOIN) { l.a *= e.d / JOIN; l.b *= e.d / JOIN; } l.k = lobes.length; lobes.push(l); };
    for (let i = 0; i < n; i++) {
      const t = off + (i + R.pm(.26)) / n * TAU, big = i % 3 === 0, s = big ? R.in(.42, .54) : R.in(.32, .43), bias = 1 + T.side * 1.4 * cos(t), a = rx * s * slim * lerp(1, bias, .4), b = ry * s * R.in(.76, 1);
      seat({ x: cx + cos(t) * max(rx * .3, rx * bias - a * .82), y: cy + sin(t) * (ry - b * .82) * (sin(t) < 0 ? .86 : 1), z: (i % 2 ? 1 : -1) * R.in(.16, .6) + max(0, sin(t)) * .3, a, b });
    }
    // 輪郭をくずす小さな塊。大きな塊の外寄りに半分かけて置く
    for (let i = 0, m = 2 + floor(R() * 3); i < m; i++) { const p = lobes[1 + floor(R() * n)], t = atan2((p.y - cy) / ry, (p.x - cx) / rx) + R.pm(.8), a = max(17, p.a * R.in(.42, .58)), b = max(14, p.b * R.in(.42, .56)); seat({ x: p.x + cos(t) * p.a * .92, y: p.y + sin(t) * p.b * .92, z: p.z + .1, a, b, small: 1 }, .62); }
    return lobes;
  }

  function grow(seed, o) {
    const T = old.traits(seed, o), R = rng(seed, 22), base = T.clear * T.h, cx = (T.lean * .75 + T.side * .5) * T.w * .5 + T.lean * T.h * .5, cy = (base + T.h) / 2 + T.h * .02, rx = T.w / 2, ry = (T.h - base) / 2;
    const lobes = crown(T, base, cx, cy, rx, ry, R), nodes = [], limbs = [], node = (x, y, z, r) => { const n = { x, y, z, r, i: nodes.length }; nodes.push(n); return n; };
    // 幹：傾きと弓なりを持って、中央の塊の上のほうまで通る
    const L0 = lobes[0], tx = L0.x + R.pm(L0.a * .2), ty = L0.y + L0.b * .35, steps = max(4, round(base * .98 / STEP)), all = max(steps + 5, round(ty / STEP));
    const spine = u => [tx * (T.lean * tx > 0 ? pow(u, 1.25) : pow(u, 1.6)) + T.bow * T.h * sin(u * PI * T.curl) * (1 - u * .3), ty * u], root = [];
    for (let i = 0; i <= all; i++) { const [x, y] = spine(i / all), u = min(1, i / steps), v = clamp((i - steps) / (all - steps), 0, 1); root.push(node(x, y, 0, i <= steps ? lerp(T.trunk * 1.12, T.trunk * .84, pow(u, .8)) + T.trunk * .55 * pow(1 - u, 5) : lerp(T.trunk * .84, 1.8, pow(v, .85)))); }
    limbs.push({ line: root, z: 0, root: true, r: root[0].r });
    const at = y => root[clamp(round(y / ty * all), 1, all - 1)], big = max(...lobes.map(l => l.a * l.b)), sum = sqrt(big);
    // 太い枝：幹の分かれ目から、塊の中心を越えたところまで。はじめ横へ出て、だんだん上を向く
    const reach = l => {
      const dx = l.x - at(l.y).x, rise = abs(dx) * R.in(.5, .85) + l.b * .25, from = at(clamp(l.y - rise, base * R.in(.74, .92), ty * .9)), r0 = min(from.r * .8, max(2.3, T.trunk * .66 * pow(sqrt(l.a * l.b) / sum, .85))), ex = l.x + (l.x - from.x) * .12, ey = l.y + l.b * .22, len = hypot(ex - from.x, ey - from.y), n = max(4, round(len / STEP)), sag = min(16, len * .14) * (abs(dx) > 14 ? 1 : .2), wob = R.pm(len * .05), line = [from];
      for (let i = 1; i <= n; i++) { const u = i / n; line.push(node(lerp(from.x, ex, u) + wob * sin(u * PI * 2), lerp(from.y, ey, u) - sag * sin(u * PI) * (1 - u * .4), l.z * min(1, u * 1.5), lerp(r0, 1.7, pow(u, .75)))); }
      line[0] = { ...from, r: r0 }; l.limb = line; limbs.push({ line, z: l.z * .6, root: false, r: r0 }); l.from = from;
    };
    lobes.slice(1).forEach(l => {
      // 小さな塊は、となりの塊の枝から分かれる
      if (l.small) { const p = nearest(l, lobes.filter(q => q.limb && q !== l)).q, s = p.limb[floor(p.limb.length * .55)], n = max(3, round(hypot(l.x - s.x, l.y - s.y) / STEP)), r0 = min(3, s.r * .8), line = [{ ...s, r: r0 }]; for (let i = 1; i <= n; i++) { const u = i / n; line.push(node(lerp(s.x, l.x, u), lerp(s.y, l.y, u) + sin(u * PI) * 3, l.z, lerp(r0, 1.5, u))); } l.limb = line; limbs.push({ line, z: l.z * .6, root: false, r: r0 }); l.from = s; } else reach(l);
    });
    L0.limb = root.slice(steps); L0.from = root[steps];

    // 葉の房：塊ごとに、すき間なく置く。小枝が枝から房の中へ入る
    const rc = clamp(sqrt(rx * ry) * .2, 16, 27) * T.tuft, tufts = [];
    lobes.forEach(l => {
      const own = [], r0 = min(rc, min(l.a, l.b) * .72), ka = max(.1, 1 - r0 * .62 / l.a), kb = max(.1, 1 - r0 * .55 / l.b), put = (px, py) => { if (own.some(t => hypot(t.lx - px, (t.ly - py) * 1.15) < r0 * .74)) return; own.push({ lx: px, ly: py }); };
      const m = max(5, round((l.a + l.b) * PI * .85 / (r0 * .95))), f = R() * TAU; for (let i = 0; i < m; i++) { const t = f + (i + R.pm(.25)) / m * TAU, k = R.in(.88, 1.06); put(cos(t) * l.a * ka * k, sin(t) * l.b * kb * k); } for (let i = 0; i < 90; i++) { const t = R() * TAU, k = sqrt(R()); put(cos(t) * l.a * ka * k, sin(t) * l.b * kb * k); }
      own.forEach(t => {
        const x = l.x + t.lx, y = l.y + t.ly, nx = (x - cx) / rx, ny = (y - cy) / ry, mx = t.lx / l.a, my = t.ly / l.b, light = clamp((-nx * .5 + ny * .74) * .62 + (-mx * .5 + my * .86) * .62 + l.z * .34 + .02, -1.15, 1.15), r = r0 * R.in(.86, 1.14) * (hypot(nx, ny) > .85 ? .92 : 1);
        tufts.push({ x, y, z: l.z, l: l.k, r, light, rim: hypot(nx, ny), size: T.leaf * R.in(.92, 1.1), n: floor(r * r / 7.6 * T.dense * (8.4 / T.leaf)), squash: R.in(.74, .88), warm: R.pm(1) });
      });
      // 小枝：塊の下のほうに、見えるものだけ
      own.filter(t => t.ly < l.b * .1).slice(0, 4).forEach(t => { const s = l.limb[floor(l.limb.length * R.in(.55, .85))], ex = l.x + t.lx * .9, ey = l.y + t.ly * .7, n = 3, line = [{ ...s, r: min(2.2, s.r * .8) }]; for (let i = 1; i <= n; i++) { const u = i / n; line.push(node(lerp(s.x, ex, u), lerp(s.y, ey, u) + sin(u * PI) * 2.5, l.z, lerp(line[0].r, 1.4, u))); } limbs.push({ line, z: l.z * .6 - .02, root: false, r: line[0].r }); });
    });
    // 念のため：房の群れが分かれていたら、いちばん近い2つの間に房を足して必ずつなぐ
    for (let g = 0; g < 12; g++) { const id = groups(tufts); if (new Set(id).size < 2) break; let m = { d: 1e9 }; tufts.forEach((a, i) => tufts.forEach((b, j) => { if (j < i && id[i] !== id[j]) { const d = hypot(a.x - b.x, a.y - b.y); if (d < m.d) m = { d, a, b }; } })); const { a, b } = m, k = a.l === 0 ? b : a; tufts.push({ ...k, x: (a.x + b.x) / 2, y: (a.y + b.y) / 2, r: max(a.r, b.r), n: max(a.n, b.n) }); }
    // 奥の塊から手前へ。塊の中では、下の房ほど後に描いて明るい上側を見せる
    tufts.sort((a, b) => (a.z * 3 - a.y / T.h) - (b.z * 3 - b.y / T.h));
    tufts.forEach((t, i) => {
      const q = rng(seed * 131 + i, 23), cover = lobes.reduce((s, l) => s + (l.k !== t.l && l.z >= t.z - .1 && l.y > t.y + l.b * .5 && abs(l.x - t.x) < l.a * .85 && l.y - l.b < t.y + t.r * 1.2 ? .3 : 0), 0);
      t.light -= min(.5, cover); t.leaves = A.cluster(q, { ...t, y: -t.y }); t.leaves.forEach(f => { f.skip = q() < .45; f.mark = q() < .4; });
    });
    // 塊の芯。塊の中に向こうが透ける穴を作らない
    tufts.forEach(t => { const l = lobes[t.l]; if (t.z < -.12) { t.light -= .22; if (t.y > l.y - l.b * .3) t.z = -.1; } }); // 奥の塊：下のほうだけ枝の後ろに置き、枝が葉の中へ入っていくように見せる
    const cores = lobes.map(l => ({ x: l.x, y: l.y, z: l.z, l: l.k, r: l.a * .93, squash: l.b / l.a, light: -.6, n: l.k, warm: 0, size: 1, leaves: [], core: 1 })), list = []; lobes.slice().sort((a, b) => a.z - b.z).forEach(l => { list.push(cores[l.k]); tufts.forEach(t => { if (t.l === l.k) list.push(t); }); });
    let x0 = 0, x1 = 0, top = 0; tufts.forEach(t => t.leaves.forEach(f => { const x = f.x + cos(f.a) * f.l * 1.25, y = f.y + sin(f.a) * f.l * 1.25; x0 = min(x0, f.x, x); x1 = max(x1, f.x, x); top = min(top, f.y, y); }));
    const pad = max(T.w * .5, T.trunk * 3.4), q = rng(seed, 24)(), mark = q < .2 ? 'hollow' : q < .42 ? 'ivy' : q < .56 ? 'shelf' : q < .72 ? 'stub' : '';
    return { T, nodes, limbs, lobes, tufts: list, base, cx, cy, rx, ry, steps, mark, at, box: { x0: min(-pad, x0) - 4, x1: max(pad, x1) + 4, y0: top - 6, y1: 20 }, anchors: { top: [cx, -T.h], trunk: [at(base * .5).x, -base * .5] } };
  }

  /* 樹冠が1つにつながっているか、どの塊にも枝が届いているかを調べる。
     3.0-B の形（塊の情報がない）も、房どうしの重なりだけで同じように数えられる */
  function groups(t) { const up = t.map((_, i) => i), find = i => up[i] === i ? i : (up[i] = find(up[i])); for (let i = 0; i < t.length; i++) for (let j = 0; j < i; j++) if (hypot(t[i].x - t[j].x, (t[i].y - t[j].y) * 1.18) < (t[i].r + t[j].r) * .8) up[find(i)] = find(j); return t.map((_, i) => find(i)); }
  function audit(G) {
    const t = G.tufts.filter(k => !k.core), id = groups(t), find = i => id[i];
    // 房の中に、描かれる太さ（半径1.35超）の枝が通っているか
    const seen = G.limbs.filter(l => l.root || l.r > 1.35).flatMap(l => l.line), bare = new Map(); t.forEach((k, i) => { const g = find(i), hit = seen.some(p => hypot(p.x - k.x, p.y - k.y) < k.r); bare.set(g, (bare.get(g) || false) || hit); });
    return { groups: bare.size, bare: [...bare.values()].filter(v => !v).length, loose: G.lobes ? G.lobes.slice(1).filter(l => nearest(l, G.lobes.filter(q => q !== l)).d > .8).length : null, limbs: G.lobes ? G.lobes.filter(l => { const e = l.limb[l.limb.length - 1]; return hypot((e.x - l.x) / l.a, (e.y - l.y) / l.b) > 1; }).length : null };
  }

  // ---- 幹の個性 ---- 3.0-B の幹の上に描き足す
  function feature(c, G, o) {
    const lod = o.lod ?? 2, { T } = G, R = rng(T.seed, 25), far = h => o.far ? mix(h, o.haze || '#a9c9cf', o.far) : h, wood = PALETTE.bark.map(far), y = G.base * R.in(.46, .62), n = G.at(y), s = R.sign(), w = T.trunk; if (!lod || !G.mark) return;
    c.save();
    if (G.mark === 'hollow') { const x = n.x + s * w * .18, a = w * .36, b = w * .62; c.translate(x, -y); c.rotate(R.pm(.15)); [[1.5, 1.42, wood[1]], [1.32, 1.3, wood[4]], [1.12, 1.14, wood[2]], [.92, 1, wood[0]]].forEach(([k, j, h], i) => { fill(c, pathOf(p => p.ellipse(i === 1 ? -a * .08 : 0, i === 1 ? -a * .1 : 0, a * k, b * j, 0, 0, TAU)), h); }); fill(c, pathOf(p => p.ellipse(a * .1, b * .1, a * .66, b * .78, 0, 0, TAU)), far('#170f1e')); if (lod > 1) { c.fillStyle = alpha(wood[0], .8); c.beginPath(); for (let i = 0; i < 9; i++) { const t = R() * TAU; sliver(c, cos(t) * a * 1.15, sin(t) * b * 1.1, cos(t) * a * 1.5, sin(t) * b * 1.5, .6); } c.fill(); } }
    else if (G.mark === 'shelf') { for (let i = 0; i < 3; i++) { const k = G.base * (.3 + i * .14) + R.pm(4), p = G.at(k), r = w * R.in(.42, .62) * (1 - i * .13), x = p.x + s * p.r * .82; c.save(); c.translate(x, -k); c.scale(s, 1); const cap = pathOf(q => { q.moveTo(-r * .3, 0); q.bezierCurveTo(0, -r * .7, r * .95, -r * .55, r * 1.1, 0); q.quadraticCurveTo(r * .4, r * .32, -r * .3, 0); }); stroke(c, cap, far(LINE.bark), 1.5); fill(c, cap, far('#d98a4e')); clip(c, cap, () => { c.fillStyle = far('#f3c98a'); c.beginPath(); c.ellipse(r * .5, r * .1, r * .85, r * .22, -.06, 0, TAU); c.fill(); c.fillStyle = far('#a5553a'); c.beginPath(); c.ellipse(r * .25, -r * .42, r * .6, r * .16, .15, 0, TAU); c.fill(); }); c.restore(); } }
    else if (G.mark === 'stub') { const k = G.base * R.in(.55, .72), p = G.at(k), r = w * .34, x = p.x + s * p.r * .7, q = [[x - s * r * .6, -k + r * .3, r * 1.25], [x + s * w * .55, -k - w * .28, r * .95], [x + s * w * 1.05, -k - w * .75, r * .82]]; stroke(c, A.limbPath(q), far(LINE.bark), 1.6); A.bark(c, q, wood, R, { lod }); const e = q[2]; c.translate(e[0], e[1]); c.rotate(atan2(q[2][1] - q[1][1], q[2][0] - q[1][0])); const cut = pathOf(z => z.ellipse(0, 0, r * .34, r * .86, 0, 0, TAU)); stroke(c, cut, far(LINE.bark), 1.2); fill(c, cut, far(PALETTE.wood[3])); fill(c, pathOf(z => z.ellipse(.3, .5, r * .16, r * .42, 0, 0, TAU)), far(PALETTE.wood[1])); }
    else { // つた：根もとから幹の片側を巻いて上がる
      const cols = PALETTE.green.map((h, i) => far(mix(h, '#2f7a6a', .28))), top = G.base * R.in(.7, .95), n2 = 34, list = []; for (let i = 0; i < n2; i++) { const u = i / n2, k = u * top + R.pm(4), p = G.at(max(6, k)), a = sin(u * 4.4 + s) * .75 + s * .2, x = p.x + p.r * clamp(a + R.pm(.35), -1.08, 1.08); list.push({ x, y: -k, a: PI / 2 + R.pm(1.1), l: lerp(8.5, 5.5, u) * R.in(.8, 1.15), v: 2.4 - (x - p.x) / p.r * 1.1 + R.pm(.8), edge: 0, mark: R() < .3 }); }
      c.strokeStyle = cols[0]; c.lineWidth = 1.7; c.lineCap = 'round'; c.beginPath(); for (let i = 0; i <= 10; i++) { const u = i / 10, p = G.at(max(4, u * top)), x = p.x + p.r * (sin(u * 4.4 + s) * .75 + s * .2) * .9; i ? c.lineTo(x, -u * top) : c.moveTo(x, 2); } c.stroke(); list.forEach(f => { c.fillStyle = alpha(cols[0], .6); c.beginPath(); A.leaf(c, f.x + 1.2, f.y + 1.6, f.a, f.l, .52); c.fill(); }); A.paintLeaves(c, list, cols, lod, .52);
    }
    c.restore();
  }
  A.kinds.tree = { ...old, shape: (() => { const m = new Map(); return (seed, o = {}) => { const k = seed + (o.form || ''); if (!m.has(k)) { if (m.size > 60) m.delete(m.keys().next().value); m.set(k, grow(seed, o)); } return m.get(k); }; })(), draw: (c, G, o = {}) => { old.draw(c, G, o); feature(c, G, o); }, audit, box: G => G.box, seeds: [45, 15, 81, 1, 2, 3, 4, 5, 6, 7, 8, 9] };
})(ObjectArt);
;

/* ==== object-art-phase3-0-d/art/log.js ==== */
/* 倒れた丸太（Phase 3.0-D）。
   3.0-B は骨組みが1種類で、番号を変えても左右と色しか変わらなかった。
   ここでは「なぜ倒れ、どれだけたったか」を番号から決め、骨組み・端の形・樹皮・枝・節・苔を組み合わせる。
   燃焼と焦げは 3.0-B の描き方に、新しい骨組みを渡して使う。 */
(A => {
  'use strict';
  const { rng, wave1, clamp, lerp, mix, alpha, PALETTE, LINE, pathOf, fill, stroke, clip, sliver, limbPath, tone, TAU, memo } = A, M = A.matter, old = A.old.log, { el, line: rule, at: hue, lin } = M;
  const { sin, cos, PI, max, min, hypot, sqrt, floor, atan2, abs, pow, round } = Math;
  /* 履歴。bend 反り、thin 細い端の太さの割合、far 遠い端、near 手前の端、stubs 枝の本数、moss 苔の量(0〜1) */
  const FATE = {
    storm:  { name: '嵐で折れた',     bend: 3, thin: [.74, .9],  far: 'torn', near: 'rings', stubs: [2, 3], moss: [.1, .35], limb: 0 },
    felled: { name: '切り出された',   bend: 1, thin: [.9, 1],    far: 'sawn', near: 'rings', stubs: [0, 1], moss: [0, .12], limb: 0 },
    hollow: { name: '中が空になった', bend: 2, thin: [.86, 1],   far: 'snap', near: 'hollow', stubs: [0, 2], moss: [.35, .65], limb: 0 },
    forked: { name: '二またの',       bend: 4, thin: [.56, .7],  far: 'snap', near: 'rings', stubs: [1, 2], moss: [.1, .4], limb: 1 },
    bowed:  { name: '反りのある',     bend: 9, thin: [.62, .8],  far: 'torn', near: 'axe',   stubs: [1, 3], moss: [.15, .45], limb: 0 },
    old:    { name: '苔むした',       bend: 3, thin: [.8, .95],  far: 'snap', near: 'worn',  stubs: [0, 1], moss: [.8, 1], limb: 0 }
  }, ORDER = ['old', 'storm', 'felled', 'hollow', 'forked', 'bowed'];
  const RIND = {
    plate: PALETTE.bark, ridge: ['#30232f', '#4f3a3c', '#74584c', '#9b7b62', '#c3a27e', '#e8cea2'],
    pine: ['#3a1d2b', '#653239', '#97503f', '#c17650', '#e0a26c', '#f7d09a'], birch: ['#40343e', '#786a68', '#ab9f94', '#d6cabb', '#f0e8d6', '#fffbf2']
  };
  const shape = memo(seed => {
    const R = rng(seed, 181), fate = ORDER[((floor(seed) % 6) + 6) % 6], F = FATE[fate], dir = R.sign(), r = fate === 'old' ? R.in(20, 21.5) : R.in(17.5, 20.5), thin = R.in(...F.thin), len = R.in(136, 152), mid = R.pm(5), x0 = mid - dir * len * .53, x1 = mid + dir * len * .47, arch = F.bend * R.in(.6, 1) * (F.bend > 5 ? 1 : R.sign()), w = wave1(R, 5), q = [];
    // 遠い端(u=0) → 手前の木口(u=1)。下の縁が地面から離れすぎないよう、反りは上へだけ
    for (let i = 0; i <= 10; i++) { const u = i / 10, k = r * lerp(thin, 1.04, pow(u, .8)) * (1 + w(u) * .055); q.push([lerp(x0, x1, u), 4 - k - max(0, arch) * sin(u * PI) - (arch < 0 ? -arch * (1 - sin(u * PI)) * .7 * (1 - u) : 0), k]); }
    const e = q[10], face = { x: e[0], y: e[1], ry: e[2] + 1.4, rx: e[2] * R.in(.5, .68), cx: R.pm(.24), cy: R.pm(.2), dir }, a = q[0], tips = [];
    // 遠い端の輪郭
    const n = F.far === 'torn' ? 11 : F.far === 'snap' ? 9 : 8, peak = R.pm(.7), long = F.far === 'torn' ? R.in(12, 22) : F.far === 'snap' ? R.in(3, 7) : 0;
    for (let i = 0; i <= n; i++) { const u = clamp(i / n * 2 - 1 + (i && i < n ? R.pm(.08) : 0), -1, 1); tips.push([a[0] - dir * (F.far === 'sawn' ? sqrt(max(0, 1 - u * u)) * a[2] * .3 : (i % 2 ? R.in(.35, .8) : R.in(-.15, .3)) * (F.far === 'torn' ? 9 : 7) + max(0, 1 - abs(u - peak) * 1.3) * long), a[1] + u * a[2] * .98]); }
    const at = u => { const x = clamp(u, 0, 1) * 10, i = min(9, floor(x)), f = x - i; return [lerp(q[i][0], q[i + 1][0], f), lerp(q[i][1], q[i + 1][1], f), lerp(q[i][2], q[i + 1][2], f)]; };
    // 枝の跡：本数、場所、向き、長さ、折れたか切られたか
    const stubs = [], count = floor(R.in(F.stubs[0], F.stubs[1] + .99)), used = []; for (let i = 0; i < count; i++) { let u = 0; for (let t = 0; t < 12; t++) { u = R.in(.1, .82); if (used.every(v => abs(v - u) > .17)) break; } used.push(u); const [x, y, k] = at(u), l = R() < .3 ? R.in(5, 8) : R.in(11, fate === 'storm' ? 27 : 19), rr = R.in(3, 5.6), t = -PI / 2 + R.sign() * R.in(.12, .85), bend = R.pm(.35); stubs.push({ u, r: rr, cut: fate === 'felled' || R() < .35, line: [[x - cos(t) * 5, y - k * .7, rr * 1.35], [x + cos(t) * l * .5, y - k * .9 + sin(t) * l * .4, rr], [x + cos(t + bend) * l, y - k * .9 + sin(t + bend) * l, rr * .82]], a: t + bend }); }
    // 二また：遠い側へ伸びるもう1本
    let limb = null; if (F.limb) { const [x, y, k] = at(R.in(.42, .55)), l = R.in(42, 54), up = R.in(.42, .62); limb = []; for (let i = 0; i <= 5; i++) { const u = i / 5; limb.push([x - dir * l * u, y - k * .35 - l * up * pow(u, 1.15), lerp(k * .72, k * .42, u)]); } const [tx, ty, tr] = limb[5]; stubs.push({ u: .3, r: tr, limb: 1, cut: false, line: limb, a: atan2(-up, -dir) }); }
    const amount = R.in(...F.moss), moss = [], drift = R.in(.15, .8); for (let i = 0, m = round(amount * 7 + (amount > .05 ? 1 : 0)); i < m; i++) { const u = clamp(amount > .7 ? (i + .5) / m + R.pm(.05) : drift + R.pm(.28), .05, .93), [x, y, k] = at(u); moss.push([x, y - k * R.in(.72, .9), R.in(9, 16) * (.8 + amount * .7), k * R.in(.18, .34) * (.7 + amount * .6)]); }
    const knots = Array.from({ length: floor(R.in(0, 2.9)) }, (_, i) => ({ u: i ? R.in(.62, .9) : R.in(.12, .42), v: i ? R.in(-.05, .35) : R.in(-.4, -.05), r: i ? R.in(1.6, 2.3) : R.in(2.6, 3.9), a: R.pm(.5) })), peel = Array.from({ length: fate === 'old' ? 1 : floor(R.in(0, 2.7)) }, (_, i) => ({ u: clamp((i ? .26 : .68) + R.pm(.14), .16, .84), v: i ? R.in(-.45, -.1) : R.in(-.2, .3), lu: i ? R.in(.09, .15) : R.in(.16, .3), v2: i ? R.in(.13, .2) : R.in(.2, .36) })), cracks = Array.from({ length: floor(R.in(0, 2.6)) }, () => ({ u: R.in(.08, .55), l: R.in(.2, .42), v: R.in(-.45, .4) }));
    const cap = { old: ['caps', 'shelf'], hollow: ['caps', 'shelf', ''], storm: ['', 'shelf', ''], forked: ['', 'caps'], bowed: ['shelf', '', ''], felled: ['', ''] }[fate], fungi = R.pick(cap), rind = fate === 'old' ? 'plate' : R.pick(['plate', 'ridge', 'pine', 'birch']), sprouts = Array.from({ length: 4 }, (_, i) => { const u = .14 + i * .22 + R.pm(.05), [x, y, k] = at(u); return { x, y: y - k * .85, h: R.in(13, 23), a: -PI / 2 + R.pm(.4), n: 4 + floor(R() * 2) }; });
    const top = min(...q.map(p => p[1] - p[2]), ...stubs.map(s => s.line[s.line.length - 1][1] - s.r * 1.2)), xs = [...tips.map(t => t[0]), face.x + face.rx, face.x - face.rx, ...stubs.flatMap(s => s.line.map(p => p[0]))];
    for (let i = knots.length - 1; i >= 0; i--) if (peel.some(p => abs(p.u - knots[i].u) < p.lu / 2 + .1)) knots.splice(i, 1); // はがれた面に節が入ると、目に見える
    return { seed, fate, name: F.name, F, dir, r, q, face, tips, at, stubs, limb, moss, amount, knots, peel, cracks, fungi, rind, sprouts, box: { x0: min(...xs, -90) - 12, x1: max(...xs, 90) + 12, y0: top - 34, y1: 20 }, anchors: { top: [0, top], grip: at(.5).slice(0, 2) } };
  });

  // 胴の上の点。u は長さ、v は上下(-1〜1)
  const on = (G, u, v) => { const [x, y, k] = G.at(u); return [x, y + v * k, k]; };
  // 木口の輪郭。丸太ごとに少しいびつ
  function ring(p, F, k, seed) { const R = rng(seed, 184), n = 26, q = [], a = R() * 6, m = R.in(.02, .05); for (let i = 0; i < n; i++) { const t = i / n * TAU, w = 1 + m * sin(t * 3 + a) + .02 * sin(t * 5 - a); q.push([F.x + cos(t) * F.rx * k * w + F.cx * F.rx * (1 - k), F.y + sin(t) * F.ry * k * w + F.cy * F.ry * (1 - k)]); } A.smooth(p, q); }
  function rindMarks(c, G, B, R, lod) {
    const L = G.dir;
    if (G.rind === 'birch') { // 白い皮：まわりを巻く短い横すじと、黒い切れ目
      for (let i = 0; i < (lod > 1 ? 46 : 24); i++) { const u = R.in(.02, .98), v = R.pm(.85), h = R.in(.08, .34), a = on(G, u, v - h), b = on(G, u, v + h), bow = -L * 2.2 * sqrt(1 - v * v); c.strokeStyle = alpha(B[R() < .3 ? 0 : 1], R.in(.4, .85)); c.lineWidth = R.in(.6, 1.7); c.lineCap = 'round'; c.beginPath(); c.moveTo(a[0], a[1]); c.quadraticCurveTo(a[0] + bow, (a[1] + b[1]) / 2, b[0], b[1]); c.stroke(); }
      for (let i = 0; i < 5; i++) { const [x, y] = on(G, R.in(.08, .92), R.in(-.5, .5)); c.fillStyle = B[0]; c.beginPath(); c.moveTo(x - 4, y - 2.5); c.quadraticCurveTo(x, y + 1, x + 4, y - 2.8); c.quadraticCurveTo(x + 1, y + 4, x - 4, y - 2.5); c.fill(); }
    } else if (G.rind === 'ridge') { // 長いひだ
      for (let i = 0; i < 24; i++) { const u = R(), v = R.pm(.88), l = R.in(.16, .42), a = on(G, u, v), b = on(G, min(1, u + l), v + R.pm(.1)); c.fillStyle = alpha(B[0], .7); c.beginPath(); sliver(c, a[0], a[1], b[0], b[1], R.in(.8, 1.7), R.pm(2)); c.fill(); if (v < .2 && lod > 1) { c.fillStyle = alpha(B[5], .5); c.beginPath(); sliver(c, a[0], a[1] + 1.5, b[0], b[1] + 1.5, .6, 0); c.fill(); } }
    } else { // うろこ状の厚い皮。松は大きく赤い板
      const pine = G.rind === 'pine', n = (pine ? 22 : 32) * (lod > 1 ? 1 : .6); for (let i = 0; i < n; i++) { const u = R.in(.04, .97), v = R.in(-.84, .74), [x, Y, k] = on(G, u, v), sq = sqrt(1 - v * v), l = pine ? R.in(11, 21) : R.in(6, 14), h = (pine ? R.in(2.6, 4.6) : R.in(1.5, 3)) * sq + .5, d = v < -.42 ? 4 : v < .08 ? 3 : 2, sk = R.pm(1.4); void k; const p = (o, w) => pathOf(z => { z.moveTo(x - l * .5, Y + o + sk); z.lineTo(x - l * .28, Y - h * .7 * w + o); z.lineTo(x + l * .24, Y - h * .8 * w + o - sk * .4); z.lineTo(x + l * .52, Y + o - sk); z.lineTo(x + l * .27, Y + h * .75 * w + o); z.lineTo(x - l * .3, Y + h * .8 * w + o); z.closePath(); }); fill(c, p(1.2, 1.12), alpha(B[0], .72)); fill(c, p(0, 1), B[d]); if (lod > 1) { c.fillStyle = alpha(B[5], .5); c.beginPath(); sliver(c, x - l * .34, Y - h * .45, x + l * .32, Y - h * .5, .55); c.fill(); if (pine && R() < .6) { c.fillStyle = alpha(B[1], .6); c.beginPath(); sliver(c, x - l * .3, Y + h * .2, x + l * .25, Y + h * .1, .5); c.fill(); } } }
    }
  }
  function draw(c, G, o = {}) {
    const state = o.state || 'normal', parts = state.split('+'); if (parts.includes('fire') || parts.includes('burnt')) return scorched(c, G, o);
    const lod = o.lod ?? 2, role = o.role || 'target', bloom = parts.includes('bloom'), stone = parts.includes('stone'), pale = parts.includes('pale');
    const wan = cols => pale ? cols.map((h, i) => mix(mix(h, '#8d88ad', .5), '#f7f5ff', .5 + i * .085)) : cols, air = cols => wan(tone(cols, role, o.haze, o.fade)), bark = air(stone ? A.STONE : RIND[G.rind]), wood = air(stone ? A.STONE.slice(1) : G.rind === 'birch' ? ['#7a4d43', '#ad7d58', '#d8ac76', '#efd09c', '#fcebc4'] : G.rind === 'pine' ? ['#73382f', '#a86043', '#d58f5a', '#f0bf82', '#fce0ac'] : PALETTE.wood), line = stone ? LINE.rock : pale ? '#7f7a9e' : LINE.bark, lw = role === 'target' ? 2.3 : 0;
    const { q, face: F, tips, dir, stubs } = G, sd = G.seed;
    if (!o.up) { const w = abs(q[10][0] - q[0][0]) * .54; c.fillStyle = '#241c3470'; c.beginPath(); c.ellipse((q[0][0] + q[10][0]) / 2, 3.8, w, 4.6, 0, 0, TAU); c.fill(); }
    const body = limbPath(q), split = pathOf(p => { p.moveTo(q[1][0], q[1][1] - q[1][2]); tips.forEach(t => p.lineTo(t[0], t[1])); p.lineTo(q[1][0], q[1][1] + q[1][2]); p.closePath(); }), disc = pathOf(p => ring(p, F, 1, sd)), arms = stubs.map(s => limbPath(s.line));
    if (lw) { [body, split, disc].forEach(p => stroke(c, p, line, lw)); arms.forEach(p => stroke(c, p, line, lw * .92)); }
    // 枝と、もう1本の幹
    stubs.forEach((s, i) => {
      A.bark(c, s.line, bark, rng(sd + i, 185), { lod: s.limb ? lod : min(lod, 1), level: s.limb, deep: s.limb ? 1.2 : 1 }); const n = s.line.length, [x, y, k] = s.line[n - 1], R = rng(sd + i, 186); c.save(); c.translate(x, y); c.rotate(s.a + PI / 2);
      const e = s.cut ? pathOf(p => p.ellipse(0, 0, k, k * .5, 0, 0, TAU)) : pathOf(p => { p.moveTo(-k, 1.5); const m = 6; for (let j = 0; j <= m; j++) p.lineTo(lerp(-k, k, j / m), j % 2 ? -R.in(.6, 1.7) * k * .7 : R.in(-.2, .4) * k * .4); p.lineTo(k, 1.5); p.quadraticCurveTo(0, k * .7, -k, 1.5); p.closePath(); }); if (lw) stroke(c, e, line, 1.7); fill(c, e, wood[s.cut ? 2 : 3]); if (s.cut) { c.fillStyle = wood[4]; c.beginPath(); c.ellipse(-.3, -.2, k * .74, k * .34, 0, 0, TAU); c.fill(); if (lod) { c.strokeStyle = wood[1]; c.lineWidth = .6; c.beginPath(); c.ellipse(0, 0, k * .42, k * .2, 0, 0, TAU); c.stroke(); } } else if (lod) { c.fillStyle = wood[1]; c.beginPath(); for (let j = 0; j < 3; j++) sliver(c, lerp(-k, k, (j + .7) / 3.4), k * .3, lerp(-k, k, (j + .7) / 3.4), -k * .6, .6); c.fill(); } c.restore();
    });
    // 遠い端：折れた木の中
    clip(c, split, () => {
      const a = q[0]; c.fillStyle = lin(c, 0, a[1] - a[2], 0, a[1] + a[2], wood[4], wood[2], wood[0]); c.fillRect(-120, -80, 240, 110); if (!lod || G.F.far === 'sawn') { c.fillStyle = alpha(bark[1], G.F.far === 'sawn' ? 1 : 0); c.fillRect(-120, -80, 240, 110); return; }
      c.fillStyle = alpha(wood[0], .8); c.beginPath(); tips.forEach((t, i) => { if (i % 2 === 0) sliver(c, t[0], t[1], t[0] + dir * 22, t[1] + (a[1] - t[1]) * .12, 1.6); }); c.fill(); c.fillStyle = wood[4]; c.beginPath(); tips.forEach((t, i) => { if (i % 2) sliver(c, t[0], t[1], t[0] + dir * 18, t[1] - .8, 1); }); c.fill();
    });
    const P = rng(sd, 187), far = q[0], jag = G.F.far === 'sawn' ? [-1, 0] : G.F.far === 'torn' ? [4, 17] : [1, 8], edge = pathOf(p => { p.moveTo(F.x + dir * 3, -90); p.lineTo(far[0] + dir * 3, -90); for (let i = 0; i <= 11; i++) p.lineTo(far[0] + dir * (G.F.far === 'sawn' ? -sqrt(max(0, 1 - pow(i / 11 * 2 - 1, 2))) * far[2] * .3 : i % 2 ? P.in(...jag) : P.in(-2, 3)), lerp(far[1] - far[2] - 1, far[1] + far[2] + 1, i / 11)); p.lineTo(far[0], 40); p.lineTo(F.x + dir * 3, 40); p.closePath(); });
    clip(c, edge, () => {
      if (G.F.far === 'sawn') fill(c, split, bark[2]); A.bark(c, q, bark, rng(sd, 188), { lod, level: true, deep: G.rind === 'birch' ? .5 : 1.2, coarse: true });
      clip(c, body, () => {
        if (lod) { rindMarks(c, G, bark, rng(sd, 189), lod); G.peel.forEach((p, i) => bare(c, G, p, bark, wood, rng(sd + i, 190), lod)); G.cracks.forEach((k, i) => { const T = rng(sd + i, 191), n = 7, pts = Array.from({ length: n + 1 }, (_, j) => { const u = j / n, t = on(G, k.u + k.l * u, k.v + T.pm(.07)); return [t[0], t[1], sin(u * PI) * 1.9 + .1]; }); fill(c, limbPath(pts.map(t => [t[0], t[1] + 1, t[2]])), alpha(bark[5], .6)); fill(c, limbPath(pts), mix(bark[0], '#0e0912', .45)); }); G.knots.forEach((k, i) => knot(c, G, k, bark, lod)); }
        c.fillStyle = lin(c, 0, -13, 0, 5, alpha(bark[0], 0), alpha(bark[0], .85)); c.fillRect(-120, -13, 240, 24);
        // もう1本の幹の付け根へ落ちる影
        if (G.limb) { const [x, y, k] = G.limb[1]; c.save(); c.translate(dir * 3, 5); fill(c, limbPath(G.limb.slice(0, 3)), alpha(bark[0], .4)); c.restore(); void x; void y; void k; }
      });
    });
    butt(c, G, wood, bark, disc, lod, line, stone || pale);
    if (!stone) { const cols = air(PALETTE.moss); G.moss.forEach((m, i) => A.moss(c, rng(sd + i, 192), ...m, lod, cols, 1.1)); if (lod && G.amount > .6) drip(c, G, rng(sd, 193), cols); if (lod && G.fungi) fungi(c, G, rng(sd, 194), air, line, lw); }
    if (bloom) blossom(c, G, air(PALETTE.green), line, lod, o.grow);
    if (!o.up && o.grass !== false) { const T = rng(sd, 195), g = air(stone ? A.STONE.slice(1, 5) : PALETTE.green.slice(1, 5)), n = 4 + floor(T() * 4); for (let i = 0; i < n; i++) A.tuft(c, T.pm(84), 5.5 + T() * 2, T.in(6, 14), g, T, 6); if (lod && G.fate === 'old') for (const s of [-1, 1]) fern(c, G.at(s < 0 ? .16 : .8)[0], 5, 17 * T.in(.8, 1.1), g, T); }
    if (bloom && !(o.grow < .7)) A.petals(c, rng(sd, 196), 88, 26, lod);
  }
  // 節：盛り上がった輪と暗い芯
  // 節。明るい白目のような輪は作らず、盛り上がった縁と暗い穴だけにする（目に見えないように）
  function knot(c, G, k, B, lod) { const [x, y] = on(G, k.u, k.v), r = k.r, a = k.a; el(c, x + .4, y + .8, r * 1.35, r, alpha(B[0], .7), 0, 0, a); el(c, x, y, r * 1.25, r * .9, B[2], 0, 0, a); el(c, x - r * .16, y - r * .16, r * .98, r * .7, B[3], 0, 0, a); el(c, x + r * .06, y + r * .06, r * .8, r * .56, B[1], 0, 0, a); el(c, x + r * .1, y + r * .12, r * .58, r * .4, B[0], 0, 0, a); if (lod > 1) for (const s of [-1, 1]) { c.fillStyle = alpha(B[0], .6); c.beginPath(); sliver(c, x - r * 3.2, y + s * r * .5, x + r * 2.6, y + s * r * .8, .6, s * r * 1.3); c.fill(); } }
  // 樹皮がはがれて木の肌が出た所。幹に沿って裂けた形にし、両端はささくれさせる
  function bare(c, G, k, B, wood, R, lod) {
    const row = (s, n) => Array.from({ length: n + 1 }, (_, i) => { const t = i / n, f = pow(sin(clamp(t, .03, .97) * PI), .45); return [t, s * k.v2 * f * R.in(.7, 1.15)]; }), pt = ([t, v]) => { const q = on(G, clamp(k.u + (t - .5) * k.lu, .03, .97), k.v + v); return [q[0], q[1]]; }, up = row(-1, 7).map(pt), lo = row(1, 6).map(pt).reverse();
    // 端：ぎざぎざに裂ける
    const tear = (a, b, d) => [.3, .5, .72].map((t, i) => [lerp(a[0], b[0], t) + d * (i % 2 ? -3 : 3.5) * R.in(.6, 1.2), lerp(a[1], b[1], t)]), q = [...up, ...tear(up[7], lo[0], 1), ...lo, ...tear(lo[6], up[0], -1)], p = pathOf(z => A.poly(z, q)), y0 = min(...q.map(e => e[1])), y1 = max(...q.map(e => e[1]));
    c.save(); c.translate(-.7, -1.3); fill(c, p, B[0]); c.restore(); c.save(); c.translate(.4, 1.1); fill(c, p, alpha(B[4], .8)); c.restore(); c.fillStyle = lin(c, 0, y0, 0, y1, mix(wood[2], B[1], .35), wood[3], wood[2]); c.fill(p);
    // 木目は幹に沿って流す
    clip(c, p, () => { c.fillStyle = alpha(mix(wood[1], B[1], .3), .75); c.beginPath(); for (let i = 0; i < (lod > 1 ? 7 : 4); i++) { const v = R.pm(.85), a = R.in(-.05, .4), b = pt([a, v * k.v2]), d = pt([a + R.in(.35, .7), v * k.v2 + R.pm(.03)]); sliver(c, b[0], b[1], d[0], d[1], R.in(.35, .7)); } c.fill(); c.fillStyle = alpha(wood[wood.length - 1], .5); c.beginPath(); for (let i = 0; i < 2; i++) { const b = pt([R.in(.1, .4), R.pm(.4) * k.v2]), d = pt([R.in(.6, .9), R.pm(.4) * k.v2]); sliver(c, b[0], b[1], d[0], d[1], .5); } c.fill(); });
  }
  // 手前の端
  function butt(c, G, wood, bark, disc, lod, line, plain) {
    const F = G.face, kind = G.F.near, sd = G.seed, lit = F.dir < 0, lap = (k, h) => { c.fillStyle = h; c.beginPath(); ring(c, F, k, sd); c.fill(); }, rind = G.rind === 'birch' ? .92 : .86;
    fill(c, disc, bark[2]); clip(c, disc, () => { c.fillStyle = bark[lit ? 4 : 3]; c.fillRect(F.x - F.rx, F.y - F.ry * 1.1, F.rx * 2, F.ry * .8); c.fillStyle = bark[0]; c.fillRect(F.x - F.rx * 1.1, F.y + F.ry * .5, F.rx * 2.2, F.ry); });
    lap(rind + .01, wood[0]); const face = pathOf(p => ring(p, F, rind - .03, sd)), X = F.x + F.cx * F.rx, Y = F.y + F.cy * F.ry;
    clip(c, face, () => {
      c.fillStyle = lin(c, F.x - F.rx, F.y - F.ry, F.x + F.rx * .8, F.y + F.ry, wood[4], wood[3], wood[lit ? 2 : 1]); c.fillRect(F.x - 40, F.y - 50, 80, 100); const T = rng(sd, 197);
      const rings = lod ? 5 + floor(T() * 5) : 4; if (kind !== 'hollow') { lap(T.in(.4, .55), alpha(wood[1], .3)); for (let i = 1; i <= rings; i++) { c.strokeStyle = alpha(wood[1], i % 2 ? .75 : .45); c.lineWidth = i % 3 ? .7 : 1.2; c.beginPath(); ring(c, F, .8 * pow(i / (rings + .6), T.in(.85, 1.1)) + T.pm(.012), sd); c.stroke(); } lap(.09, wood[0]); }
      if (kind === 'rings' && lod > 1) { c.strokeStyle = alpha(wood[4], .5); c.lineWidth = .6; c.beginPath(); for (let i = -5; i < 6; i++) { c.moveTo(F.x - F.rx, F.y + i * 5); c.lineTo(F.x + F.rx, F.y + i * 5 - 7); } c.stroke(); } // のこぎりの跡
      if (kind === 'axe') { c.fillStyle = alpha(wood[0], .42); c.beginPath(); c.moveTo(F.x - F.rx, F.y + F.ry * .15); c.lineTo(F.x + F.rx, F.y - F.ry * .1); c.lineTo(F.x + F.rx, F.y + F.ry); c.lineTo(F.x - F.rx, F.y + F.ry); c.closePath(); c.fill(); rule(c, [[F.x - F.rx, F.y + F.ry * .15], [F.x - 1, F.y + F.ry * .06], [F.x + F.rx, F.y - F.ry * .1]], wood[4], 1.3); if (lod) for (let i = 0; i < 5; i++) { const y = F.y - F.ry * .7 + i * F.ry * .33; rule(c, [[F.x - F.rx * .8, y + 2], [F.x + F.rx * .8, y - 1.5]], alpha(wood[i % 2 ? 0 : 4], .6), .8); } }
      if (kind === 'worn') { for (let i = 0; i < 12; i++) { const a = T() * TAU, k = sqrt(T()) * .75; el(c, F.x + cos(a) * F.rx * k, F.y + sin(a) * F.ry * k, T.in(1, 2.6), T.in(1.5, 4), alpha(wood[i % 3 ? 0 : 1], .55)); } }
      c.fillStyle = wood[0]; c.beginPath(); const n = kind === 'hollow' ? 0 : lod ? 2 + floor(T() * 4) : 2; for (let i = 0; i < n; i++) { const a = T() * TAU, k = i ? T.in(.35, .8) : .84; sliver(c, X, Y, X + cos(a) * F.rx * k, Y + sin(a) * F.ry * k, i ? .8 : T.in(1.4, 2.6)); } c.fill();
      c.fillStyle = alpha(bark[0], .32); c.fillRect(F.x - 40, F.y + F.ry * .55, 80, 40);
    });
    if (kind === 'hollow') { // うろ。奥の壁が少し見える
      const T = rng(sd, 198), k = T.in(.56, .68), n = 16, q = Array.from({ length: n }, (_, i) => { const t = i / n * TAU, w = k * (1 + T.pm(.09)); return [F.x + cos(t) * F.rx * w, F.y + sin(t) * F.ry * w + 1]; }), hole = pathOf(p => A.smooth(p, q)); c.save(); c.translate(.8, 1.2); fill(c, hole, wood[4]); c.restore(); fill(c, hole, plain ? bark[0] : '#1c1220'); clip(c, hole, () => { c.fillStyle = lin(c, 0, F.y, 0, F.y + F.ry * k, alpha(wood[0], 0), alpha(wood[1], .85)); c.beginPath(); c.ellipse(F.x + F.dir * -3, F.y + F.ry * .52, F.rx * .8, F.ry * .42, 0, 0, TAU); c.fill(); c.fillStyle = plain ? bark[0] : '#120b17'; c.beginPath(); c.ellipse(F.x - F.dir * 4, F.y - 1, F.rx * .5, F.ry * .46, 0, 0, TAU); c.fill(); if (lod) for (let i = 0; i < 6; i++) { const t = PI * (.1 + .8 * i / 5); rule(c, [[F.x + cos(t) * F.rx * k, F.y + sin(t) * F.ry * k], [F.x + cos(t) * F.rx * k * .6 - F.dir * 3, F.y + sin(t) * F.ry * k * .62]], alpha(wood[2], .5), .8); } }); }
  }
  // 苔が下へ垂れた所
  function drip(c, G, R, cols) { for (let i = 0; i < 9; i++) { const u = (i + R.in(.2, .8)) / 9, [x, y, k] = G.at(u), l = k * R.in(.35, 1), w = R.in(4, 8); c.fillStyle = cols[1]; c.beginPath(); c.moveTo(x - w, y - k * .7); c.quadraticCurveTo(x - w * .6, y - k * .7 + l * .7, x, y - k * .7 + l); c.quadraticCurveTo(x + w * .5, y - k * .7 + l * .6, x + w, y - k * .7); c.fill(); c.fillStyle = cols[2]; c.beginPath(); for (let j = 0; j < 9; j++) { const X = x + R.pm(w * .7), Y = y - k * .75 + R() * l * .7; c.moveTo(X + 1.3, Y); c.ellipse(X, Y, 1.4, .9, 0, 0, TAU); } c.fill(); c.fillStyle = cols[3]; c.beginPath(); for (let j = 0; j < 6; j++) { const X = x + R.pm(w * .8), Y = y - k * .82 + R() * l * .3; c.moveTo(X + 1, Y); c.ellipse(X, Y, 1, .6, 0, 0, TAU); } c.fill(); } }
  function fern(c, x, y, h, cols, R) { for (let i = 0; i < 5; i++) { const a = -PI / 2 + (i - 2) * .42 + R.pm(.08), l = h * (1 - abs(i - 2) * .1), ex = x + cos(a) * l, ey = y + sin(a) * l * .92, mx = x + cos(a) * l * .5, my = y + sin(a) * l * .62; rule(c, [[x, y], [mx, my], [ex, ey]], cols[1], 1, true); c.fillStyle = cols[i % 2 ? 2 : 3]; c.beginPath(); for (let j = 1; j < 7; j++) { const u = j / 7, px = lerp(lerp(x, mx, u), lerp(mx, ex, u), u), py = lerp(lerp(y, my, u), lerp(my, ey, u), u), s = (1 - u * .75) * h * .24; [-1, 1].forEach(d => A.leaf(c, px, py, a + d * 1.15, s, .24)); } c.fill(); } }
  // きのこ。立つもの(caps)と、棚になるもの(shelf)
  function fungi(c, G, R, air, line, lw) {
    const red = R() < .35, cap = air(red ? ['#6d1f31', '#a93440', '#d8584f', '#f59a7e'] : ['#6b3b32', '#a4653f', '#d99d5e', '#f7d79b']), stem = air(['#a98a78', '#ead9bd', '#fff6e2']);
    if (G.fungi === 'caps') { const u = R.pick([.18, .3, .62, .74]), n = 3 + floor(R() * 3); for (let i = 0; i < n; i++) { const [x0, y0, k] = G.at(u + (i - n / 2) * .045), x = x0 + R.pm(2), y = y0 - k * R.in(.55, .9), h = R.in(6, 12), w = R.in(3.6, 6.2), b = R.pm(2); if (lw) { rule(c, [[x, y + 2], [x + b, y - h]], line, 4.2); } rule(c, [[x, y + 2], [x + b, y - h]], stem[1], 2.6); const p = pathOf(z => { z.moveTo(x + b - w, y - h); z.bezierCurveTo(x + b - w, y - h - w * 1.3, x + b + w, y - h - w * 1.3, x + b + w, y - h); z.quadraticCurveTo(x + b, y - h + w * .5, x + b - w, y - h); z.closePath(); }); if (lw) stroke(c, p, line, 1.7); c.fillStyle = lin(c, x + b - w, y - h - w, x + b + w, y - h, cap[3], cap[2], cap[1]); c.fill(p); el(c, x + b, y - h + .2, w * .8, w * .22, cap[0]); if (red) [[-.4, -.5], [.15, -.75], [.5, -.35]].forEach(([a, d]) => el(c, x + b + a * w, y - h + d * w, .8, .6, stem[2])); } }
    else { const u = R.pick([.12, .2, .84]), n = 3 + floor(R() * 2); for (let i = 0; i < n; i++) { const [x0, y0, k] = G.at(u + (i % 2) * .05), x = x0 + R.pm(4), y = y0 + k * lerp(-.45, .55, i / (n - 1)), w = R.in(5, 8.5) * (1 - i * .08), p = pathOf(z => { z.moveTo(x - w, y); z.bezierCurveTo(x - w * .9, y - w * .62, x + w * .9, y - w * .62, x + w, y); z.bezierCurveTo(x + w * .5, y + w * .42, x - w * .5, y + w * .42, x - w, y); z.closePath(); }); el(c, x + .8, y + w * .5, w * .9, w * .32, alpha('#1a1020', .45)); if (lw) stroke(c, p, line, 1.6); fill(c, p, cap[1]); clip(c, p, () => { el(c, x, y - w * .1, w * .84, w * .34, cap[2]); el(c, x - w * .1, y - w * .2, w * .5, w * .18, cap[3]); el(c, x, y + w * .32, w * .9, w * .14, stem[1]); }); } }
  }
  // 倒木から伸びた若い芽と花。枝の跡からも芽吹く
  function blossom(c, G, cols, line, lod, grow) {
    const R = rng(G.seed, 199), young = cols.map((h, i) => mix(h, '#c8ec7a', .12 + i * .05)), list = [...G.sprouts, ...G.stubs.map(s => { const p = s.line[s.line.length - 1]; return { x: p[0], y: p[1], h: 17, a: s.a, n: 5 }; })].sort((a, b) => a.y - b.y);
    list.forEach((s0, i) => {
      const up = A.pop(grow, i / list.length * .7), s = { ...s0, h: s0.h * max(.02, up) }; if (up < .05) return; const bend = R.pm(.4), m = [s.x + cos(s.a) * s.h * .5, s.y + sin(s.a) * s.h * .5], e = [m[0] + cos(s.a + bend) * s.h * .5, m[1] + sin(s.a + bend) * s.h * .5], stem = [[s.x, s.y + 2, 1.5], [...m, 1], [...e, .6]], leaves = pathOf(p => { for (let j = 0; j < s.n; j++) { const u = (j + .6) / s.n; A.leaf(p, lerp(s.x, e[0], u), lerp(s.y, e[1], u), s.a + (j % 2 ? 1 : -1) * R.in(.7, 1.15), R.in(7, 11.5) * up, .37); } });
      stroke(c, limbPath(stem), line, 1.5); stroke(c, leaves, LINE.leaf, 1.6); fill(c, limbPath(stem), young[3]); fill(c, leaves, young[i % 3 ? 4 : 3]); if (lod) clip(c, leaves, () => { c.fillStyle = alpha(young[2], .6); c.fillRect(s.x + 1, -100, 40, 110); }); A.flower(c, e[0], e[1] - 1, R.in(5, 7) * up, ['white', 'pink', 'rose'][i % 3], R() * TAU, R.in(.8, 1), lod);
      if (i % 2) A.flower(c, m[0] + R.pm(6), m[1] + 3, R.in(3.6, 4.8) * up, 'white', R() * TAU, .85, lod); else A.bud(c, m[0] + 3, m[1] - 2, 2.3, 'pink', -.7);
    });
    for (let i = 0; i < 12; i++) { const [x, y, k] = G.at(R.in(.05, .95)); A.flower(c, x, y + k * R.in(-.72, .55), R.in(2.6, 4.2) * max(.01, A.pop(grow, .3 + i / 20)), R.pick(['white', 'pink', 'white']), R() * TAU, .85, lod); }
  }
  // 燃焼・焦げ：骨組みを 3.0-B の形にそろえて渡す。もう1本の幹とうろだけ描き足す
  function scorched(c, G, o) {
    const nine = Array.from({ length: 9 }, (_, i) => G.at(i / 8)), state = o.state.split('+').includes('fire') ? 'fire' : 'burnt', rows = u => { const x = u * 8, i = min(7, floor(x)), f = x - i; return [0, 1, 2].map(k => lerp(nine[i][k], nine[i + 1][k], f)); };
    if (G.limb) { stroke(c, limbPath(G.limb), LINE.char, 2.3); A.bark(c, G.limb, M.CHAR, rng(G.seed, 200), { lod: o.lod ?? 2, level: true }); }
    old.draw(c, { ...G, q: nine, at: rows, stubs: G.stubs.filter(s => !s.limb) }, { ...o, state });
    if (G.F.near === 'hollow') { const F = G.face; el(c, F.x, F.y + 1, F.rx * .6, F.ry * .6, '#0c070c'); if (state === 'fire') { const g = c.createRadialGradient(F.x, F.y + F.ry * .3, 1, F.x, F.y + 2, F.ry * .6); g.addColorStop(0, '#ffb04c'); g.addColorStop(.5, '#d8481fb0'); g.addColorStop(1, '#d8481f00'); el(c, F.x, F.y + 1, F.rx * .56, F.ry * .56, g); } }
  }
  A.kinds.log = { ...old, shape, draw, box: G => G.box, FATE, states: { ...old.states, stone: '石化' }, seeds: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12] };
})(ObjectArt);
;

/* ==== object-art-phase3-0-d/art/bush.js ==== */
/* しげみ（Phase 3.0-D）。
   3.0-B は同じ大きさの葉を均一に並べたため、暗い場面で後ろの木と溶け合った。
   ここでは木と描き分ける。
     ・葉のまとまり(塊)を3〜6個に分け、塊ごとに「明るい上面・中間・暗い下側」をはっきり作る
     ・木より大きい葉、明るい黄緑の上面、赤みのある枝、暗い株もとで、材質と明暗から前後を分ける
     ・手前にだけ、1枚ずつ見える大きな葉を置く
   白い縁取りや、対象だけを光らせる表現は使わない。焦げの描き方は 3.0-B を使う。 */
(A => {
  'use strict';
  const { rng, clamp, lerp, mix, alpha, PALETTE, LINE, pathOf, fill, stroke, clip, sliver, limbPath, tone, TAU, memo } = A, M = A.matter, old = A.old.bush, { lin, el } = M;
  const { sin, cos, PI, max, min, hypot, sqrt, floor, atan2, abs, pow } = Math;
  /* 株の形。塊は [横, 高さ, 半径, 前後]。横は半幅、高さは株の高さを1とする */
  const HABIT = {
    mound: { name: '低く広い', w: [51, 55], h: [47, 53], lobes: [[-.62, .36, .5, -.3], [.6, .38, .5, -.4], [-.02, .6, .6, -.1], [-.36, .3, .44, .6], [.38, .28, .46, .7]] },
    tall:  { name: '背の高い', w: [38, 43], h: [68, 74], lobes: [[-.3, .38, .56, -.4], [.42, .42, .54, -.2], [.06, .76, .56, -.1], [-.42, .26, .46, .6], [.24, .3, .5, .7]] },
    twin:  { name: '二つに分かれた', w: [50, 54], h: [56, 63], lobes: [[-.5, .66, .47, -.2], [.56, .44, .46, -.3], [-.52, .32, .46, .5], [.12, .3, .46, .1], [.58, .26, .42, .7]] },
    fan:   { name: '枝を張り出した', w: [52, 57], h: [55, 61], lobes: [[-.7, .52, .38, -.2], [.68, .58, .38, -.3], [0, .74, .46, -.4], [-.22, .4, .48, .4], [.34, .32, .46, .6]] },
    round: { name: '丸く茂った', w: [44, 48], h: [60, 66], lobes: [[-.34, .5, .58, -.4], [.38, .52, .56, -.3], [.02, .7, .56, .05], [-.42, .28, .46, .6], [.4, .26, .46, .5], [.02, .3, .46, .8]] }
  }, ORDER = ['round', 'mound', 'tall', 'twin', 'fan'];
  const COATS = [ // 葉の色。暗い順。どれも木の葉より黄みと明るさを上げ、暗部は紫みの紺へ落とす
    ['#17324a', '#1d574f', '#35834b', '#6db24c', '#b0db62', '#eef6a4'], ['#1a2f4c', '#1f5058', '#2f7d63', '#5bae66', '#a0d981', '#e6f7b4'], ['#26304a', '#3f5444', '#668045', '#9bab4d', '#d0d069', '#f6efaa']
  ];
  const shape = memo(seed => {
    const R = rng(seed, 161), habit = ORDER[((floor(seed) % 5) + 5) % 5], F = HABIT[habit], W = R.in(...F.w), H = R.in(...F.h), flip = R.sign(), lobes = F.lobes.map(([x, y, r, z], i) => ({ x: x * W * flip * R.in(.9, 1.06) , y: -y * H * R.in(.93, 1.05), z, a: r * W * R.in(.92, 1.06), b: r * H * R.in(.7, .82), i })), tufts = [], root = R.pm(5);
    // 輪郭：いちばん外の点が W と H に収まるように寄せる
    lobes.forEach(l => { const over = abs(l.x) + l.a - W; if (over > 0) l.x -= Math.sign(l.x) * over; l.y = max(l.y, -H + l.b * .95); l.y = min(l.y, -l.b * .62); });
    lobes.sort((p, q) => p.z - q.z).forEach((l, li) => {
      const r = clamp(min(l.a, l.b) * .56, 9.5, 14), own = [], put = (x, y) => { if (!own.some(t => hypot(t.x - x, t.y - y) < r * .8)) own.push({ x, y }); }, n = max(6, floor((l.a + l.b) * 2.6 / r)), f = R() * TAU; for (let i = 0; i < n; i++) { const t = f + i / n * TAU + R.pm(.15); put(cos(t) * (l.a - r * .7), sin(t) * (l.b - r * .62)); } for (let i = 0; i < 40; i++) { const t = R() * TAU, k = sqrt(R()); put(cos(t) * (l.a - r * .7) * k, sin(t) * (l.b - r * .6) * k); }
      // 塊の中は上から下へ。下の房の明るい上側が、上の房の暗い下側に重なる
      own.sort((a, b) => a.y - b.y).forEach((t, i) => {
        const x = l.x + t.x, y = l.y + t.y, mx = t.x / l.a, my = t.y / l.b, nx = x / W, ny = (y + H * .5) / (H * .5), under = lobes.reduce((s, u) => s + (u !== l && u.z > l.z && hypot((x - u.x) / u.a, (y - u.y + 5) / u.b) < 1.1 ? .16 : 0), 0), light = clamp(-mx * .42 - my * 1 - nx * .3 - ny * .42 + l.z * .1 + .06 - under, -1.25, 1.2), q = rng(seed * 97 + li * 31 + i, 162), k = { x, y, z: l.z, r: r * R.in(.92, 1.12), light, size: R.in(9.6, 11.6), squash: R.in(.74, .86), warm: R.pm(1), lobe: li }; k.n = floor(k.r * k.r / 6.2);
        k.leaves = A.cluster(q, k).filter(f => f.y + max(0, sin(f.a)) * f.l < 5); k.leaves.forEach(f => { f.skip = q() < .4; f.mark = q() < .75; f.keep = q(); f.curl = q.pm(1); }); tufts.push(k);
      });
    });
    // 骨組み。株もとから各塊の中へ
    const stems = [], low = lobes.slice(), S = rng(seed, 163); low.forEach(l => { for (let j = 0; j < 2; j++) { const bx = root + l.x * .2 + S.pm(5), ex = l.x + S.pm(l.a * .4), ey = l.y - l.b * S.in(0, .5), k = S.pm(5); stems.push([[bx, 3, S.in(1.8, 2.7)], [lerp(bx, ex, .32) + k, ey * .36, 2], [lerp(bx, ex, .72) + k * .6, ey * .74, 1.4], [ex, ey, .6]]); } });
    const twigs = [], curled = []; stems.forEach((q, i) => { const T = rng(seed * 31 + i, 164); for (let j = 0; j < 4; j++) { const k = q[1 + (j % 3)], a = -PI / 2 + T.pm(1.25), l = T.in(6, 14), m = T.pm(.5); twigs.push([[k[0], k[1], k[2] * .62], [k[0] + cos(a) * l * .55, k[1] + sin(a) * l * .55, .6], [k[0] + cos(a + m) * l, k[1] + sin(a + m) * l, .2]]); if (T() < .42) curled.push({ x: k[0] + cos(a + m) * l, y: k[1] + sin(a + m) * l, a: T.in(.25, 1.35) + (T() < .5 ? .9 : 0), l: T.in(5, 8.5), v: T.in(.8, 4.2), edge: 1 }); } });
    // 手前に置く、1枚ずつ見える葉。3枚ひと組で、塊の上の縁と肩に
    const hero = [], T = rng(seed, 165); lobes.forEach((l, li) => { const n = l.z > .2 ? 4 : 3; for (let i = 0; i < n; i++) { const t = -PI / 2 + T.pm(1.35), x = l.x + cos(t) * l.a * T.in(.4, .86), y = l.y + sin(t) * l.b * T.in(.45, .86); if (y > -9) continue; const d = clamp(-(x - l.x) / l.a * .5 - (y - l.y) / l.b * .8, -1, 1), base = atan2(sin(t) * .7, cos(t)) + T.pm(.35); [-.72, .72, 0].forEach((k, j) => hero.push({ x, y, a: base + k, l: T.in(10, 13.5) * (j === 2 ? 1.12 : .9), v: 3.1 + d * .9 + (j === 2 ? .35 : 0) + T.pm(.2), li, u: (y + H) / H })); } });
    // 花。塊の光が当たる側に寄せ、葉だけの所も残す
    const Q = rng(seed, 166), flowers = []; for (let i = 0; i < 1500 && flowers.length < 38; i++) { const l = lobes[floor(Q() * lobes.length)], t = Q() * TAU, u = pow(Q(), .8), x = l.x - l.a * .1 + cos(t) * l.a * .84 * u, y = l.y - l.b * .24 + sin(t) * l.b * .74 * u; if (y > -9) continue; if (lobes.some(k => k.z > l.z && hypot((x - k.x) / k.a, (y - k.y) / k.b) < .8)) continue; const r = lerp(7.4, 3.3, pow(Q(), .7)); if (flowers.some(f => hypot(f.x - x, f.y - y) < (f.r + r) * .8)) continue; flowers.push({ x, y, r, rot: Q() * TAU, tilt: Q.in(.74, 1), tone: Q(), light: clamp(-(x - l.x) / l.a * .4 - (y - l.y) / l.b * .9, -1, 1) }); }
    const lit = flowers.filter(f => f.light > .05 && f.r < 6), extra = Q() < .42 ? 'berry' : 'bud', few = lit.slice(0, extra === 'berry' ? 7 : 4 + floor(Q() * 3));
    return { seed, habit, name: F.name, W, H, lobes, tufts, stems, twigs, curled, hero, flowers, few, extra, coat: COATS[floor(Q() * COATS.length)], box: { x0: -70, x1: 70, y0: -92, y1: 14 }, anchors: { top: [lobes.reduce((a, b) => b.y - b.b < a.y - a.b ? b : a).x, -H], mid: [0, -H * .5] } };
  });
  const FRESH = ['#1a4c55', '#247459', '#45a058', '#83c95f', '#c2e67a', '#f1f8b2'];
  function draw(c, G, o = {}) {
    const state = o.state || 'normal', has = state.split('+'); if (has.includes('burnt')) return old.draw(c, G, { ...o, state: 'burnt' });
    const lod = o.lod ?? 2, role = o.role || 'target', target = role === 'target', bloom = has.includes('bloom'), stone = has.includes('stone'), pale = has.includes('pale'), wan = cols => pale ? cols.map((h, i) => mix(mix(h, '#8d88ad', .5), '#f7f5ff', .5 + i * .085)) : cols, air = cols => wan(tone(cols, role, o.haze, o.fade));
    const leaves = air(stone ? A.STONE : bloom ? G.coat.map((h, i) => mix(h, FRESH[i], .55)) : G.coat), wood = air(stone ? A.STONE : ['#2d1a2c', '#5b3036', '#8d5244', '#bb7a55', '#e0a873', '#f6d3a0']), line = stone ? LINE.rock : pale ? '#7f7a9e' : mix(LINE.leaf, '#1c1a3c', .45), { lobes, tufts, W, H } = G;
    if (!o.up) { const g = c.createRadialGradient(0, 0, 8, 0, 0, W); g.addColorStop(0, '#1d1a3498'); g.addColorStop(.7, '#1d1a3470'); g.addColorStop(1, '#1d1a3400'); c.save(); c.translate(1, 3); c.scale(1, .13); c.fillStyle = g; c.beginPath(); c.arc(0, 0, W, 0, TAU); c.fill(); c.restore(); }
    // 外周線：塊の丸みと、縁の葉先
    if (target) { const p = new Path2D(); tufts.forEach(t => { const h = min(t.r * .7, 3.5 - t.y); p.moveTo(t.x + t.r * .85, t.y); p.ellipse(t.x, t.y, t.r * .85, max(1, h), 0, 0, TAU); t.leaves.forEach(f => { if (f.edge) A.leaf(p, f.x, f.y, f.a, f.l, .38); }); }); G.hero.forEach(f => A.leaf(p, f.x, f.y, f.a, f.l, .4)); stroke(c, p, line, 2.3); }
    // 株もと：暗い奥と、赤みのある枝
    fill(c, pathOf(p => { p.moveTo(-W * .72, -H * .3); p.quadraticCurveTo(-W * .5, 1, -W * .3, 2.5); p.lineTo(W * .3, 2.5); p.quadraticCurveTo(W * .5, 1, W * .72, -H * .3); p.closePath(); }), mix(leaves[0], stone || pale ? leaves[0] : '#14142e', .55));
    G.stems.forEach(q => { stroke(c, limbPath(q), line, 1.5); }); G.stems.forEach(q => { fill(c, limbPath(q), wood[2]); if (lod) fill(c, limbPath(q, -1, -.1), wood[4]); });
    /* 外まわりの葉を一段暗くする。明るい草地や道の上では、縁が明るいほど背景と溶け合うため。
       明るい面は株の内側に残るので、縁取りの線や光を足さずに形が読める。調べられる物だけに使い、背景の飾りはやわらかいままにする */
    const rim = (x, y) => target ? clamp((hypot(x / W, (y + H * .42) / (H * .62)) - .62) / .3, 0, 1) : 0, deep = (a, k) => a.map((h, i) => mix(h, a[max(0, i - 1)], k));
    lobes.forEach((l, li) => {
      const own = tufts.filter(t => t.lobe === li), back = l.z < -.05, cols = back ? leaves.map((h, k) => mix(h, leaves[max(0, k - 1)], .42)) : leaves, q = rng(G.seed * 5 + li, 167), n = 13, f = q() * TAU, blob = (kx, ky, dy) => pathOf(p => A.smooth(p, Array.from({ length: n }, (_, i) => { const a = i / n * TAU, d = 1 + .07 * sin(a * 3 + f); return [l.x + cos(a) * l.a * kx * d, min(4, l.y + dy + sin(a) * l.b * ky * d)]; })));
      // 手前の塊が、後ろの塊へ落とす影
      if (li && lod) { c.save(); c.translate(1.5, 3.5); fill(c, blob(.98, .98, 0), alpha(leaves[0], .5)); c.restore(); }
      fill(c, blob(.86, .84, 1), mix(cols[0], cols[1], .35)); own.forEach(t => { const e = rim(t.x, t.y), base = e ? deep(cols, e * (t.light > .2 ? .55 : .8)) : cols, tint = t.light > .2 ? base.map(h => mix(h, stone ? '#fff6e0' : '#fff08a', min(.12, t.light * .12))) : t.light < -.4 && !stone ? base.map(h => mix(h, '#24346e', .1)) : base; A.paintLeaves(c, t.leaves, tint, lod, .39); });
      if (lod && !(role === 'scenery' && lod < 2)) G.hero.filter(h => h.li === li).forEach(h => { const e = rim(h.x + cos(h.a) * h.l * .6, h.y + sin(h.a) * h.l * .6); big(c, e ? { ...h, v: h.v - e * .9 } : h, cols, line, lod, target); });
    });
    // 草の影に沈む下の縁
    if (lod) { c.save(); clip(c, pathOf(p => tufts.forEach(t => { p.moveTo(t.x + t.r * .85, t.y); p.ellipse(t.x, t.y, t.r * .85, t.r * .72, 0, 0, TAU); })), () => { c.fillStyle = lin(c, 0, -H * .3, 0, 2, alpha(leaves[0], 0), alpha(leaves[0], .62)); c.fillRect(-W - 10, -H * .3, W * 2 + 20, H * .3 + 6); }); c.restore(); }
    if (bloom) { G.stems.slice(-5).forEach((q, i) => { const e = q[3], up = A.pop(o.grow, .3 + i * .1), l = 13 * max(.05, up), a = -PI / 2 + e[0] / W * .9, x = e[0] + cos(a) * l, y = min(e[1], -H * .5) + sin(a) * l; if (up < .1) return; const s = [[e[0], min(e[1], -H * .5) + 6, 1], [x, y, .5]]; stroke(c, limbPath(s), line, 1.2); fill(c, limbPath(s), leaves[3]); A.flower(c, x, y, 5 * up, i % 2 ? 'white' : 'pink', i, .92, lod, line); }); if (!(o.grow < .7)) A.petals(c, rng(G.seed, 168), 62, 26, lod); }
    const list = bloom ? G.flowers.slice().sort((a, b) => a.y - b.y) : G.few;
    list.forEach((f, i) => {
      const col = stone || pale ? 'stone' : bloom ? (f.tone < .46 ? 'white' : f.tone < .82 ? 'pink' : 'rose') : 'white', r = (bloom ? f.r * 1.08 : 3.7) * (bloom ? A.pop(o.grow, (f.y + H) / H * .4 + f.tone * .6) : 1); if (r < .2) return;
      if (!bloom && G.extra === 'berry') { const b = stone || pale ? leaves : ['#4d1230', '#8d1f38', '#cf3c40', '#f0705a', '#ffc0a0']; for (const [dx, dy] of [[-2.2, .6], [2, .2], [0, 3]]) { el(c, f.x + dx, f.y + dy, 2.3, 2.4, b[2], target ? line : 0, 1); el(c, f.x + dx + .4, f.y + dy + .7, 1.6, 1.3, b[1]); el(c, f.x + dx - .6, f.y + dy - .7, .75, .7, b[4]); } return; }
      if (bloom && lod) { el(c, f.x + 1, f.y + 1.8, r, r * .85, alpha(leaves[0], .5)); } A.flower(c, f.x, f.y, r, col, f.rot, f.tilt, lod, line);
    });
    if (stone && lod) { const q = rng(G.seed, 169); for (let i = 0; i < 3; i++) M.crack(c, q, q.pm(26), -q.in(20, 48), q.pm(30), -q.in(8, 30), 1.1, leaves, LINE.rock); }
    if (!o.up && o.grass !== false) { const q = rng(G.seed, 170), g = air(stone ? A.STONE.slice(1, 5) : PALETTE.green.slice(1, 5)); for (let i = 0; i < 6; i++) A.tuft(c, (i % 2 ? 1 : -1) * W * q.in(.3, .95), 4.5 + q() * 2, q.in(6, 11), g, q, 5); }
  }
  // 大きな葉：半分ずつ明暗を変え、葉脈を通す
  function big(c, f, cols, line, lod, target) {
    const v = clamp(f.v, 1.4, 4.7), ca = cos(f.a), sa = sin(f.a), p = pathOf(q => A.leaf(q, f.x, f.y, f.a, f.l, .4)), up = ca >= 0 ? -1 : 1, nx = -sa * up, ny = ca * up; c.save(); c.translate(.8, 1.8); fill(c, p, alpha(cols[0], .6)); c.restore(); if (target) stroke(c, p, alpha(line, .8), 1); fill(c, p, M.at(cols, v));
    clip(c, p, () => { c.fillStyle = M.at(cols, v - 1.1); c.beginPath(); c.moveTo(f.x, f.y); c.lineTo(f.x + ca * f.l, f.y + sa * f.l); c.lineTo(f.x + ca * f.l - nx * f.l, f.y + sa * f.l - ny * f.l); c.lineTo(f.x - nx * f.l, f.y - ny * f.l); c.closePath(); c.fill(); }); if (lod > 1) { c.strokeStyle = alpha(M.at(cols, v + 1), .85); c.lineWidth = .7; c.lineCap = 'round'; c.beginPath(); c.moveTo(f.x + ca * f.l * .12, f.y + sa * f.l * .12); c.lineTo(f.x + ca * f.l * .86, f.y + sa * f.l * .86); c.stroke(); }
  }
  A.kinds.bush = { ...old, shape, draw, box: G => G.box, HABIT, seeds: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10] };
})(ObjectArt);
;

/* ==== object-art-phase3-0-d/art/stone.js ==== */
/* 大きな岩と石（Phase 3.0-D）。
   岩：3.0-B の「平面で切り落とした立体」をそのまま使い、頂点の位置だけを変形する。
       とがった頂は広い天端に、細い裾は重い裾にする。欠けた角、段になった割れ、裾の土と小石を描き足す。
   石：片手か両手で持てる重さに見えるよう、形を5つの型に分けて描き直した。
       浮いたときは、土のついた底と、隠れていた暗い面が見える。 */
(A => {
  'use strict';
  const { rng, clamp, lerp, mix, alpha, PALETTE, LINE, pathOf, fill, stroke, clip, sliver, smooth, poly, tone, TAU, memo } = A, M = A.matter, { el, line: rule, at, lin, shape: patch } = M, O = A.old;
  const { sin, cos, PI, max, min, hypot, sqrt, floor, atan2, abs, pow, sign } = Math;

  // ===== 大きな岩 =====
  const CAST = ['seat', 'dome', 'wall', 'wedge', 'split'];
  /* 頂点の変形。h＝高さ、x0＝中心、w＝幅。どの点にも同じ式をかけるので、面のつながりは切れない */
  function mould(R, cast, h, x0, w, side) {
    const flat = { seat: [.66, .16], dome: [.8, .42], wall: [.74, .2], wedge: [.7, .3], split: [.76, .3] }[cast], foot = { seat: .16, dome: .1, wall: .08, wedge: .2, split: .13 }[cast] * R.in(.85, 1.15), top = flat[0] + (1 - flat[0]) * flat[1], lean = side * (cast === 'wedge' ? .16 : .05);
    return p => { const u = clamp((3 - p[1]) / h, 0, 1.05), v = (u > flat[0] ? flat[0] + (u - flat[0]) * flat[1] : u) / top, x = p[0] - x0, k = 1 + foot * pow(1 - v, 2) + (cast === 'seat' || cast === 'wall' ? .12 * v : 0); return [clamp(x0 + x * k + lean * v * h * .5, -67, 67), 3 - v * h * (cast === 'seat' ? .9 : 1), ...p.slice(2)]; };
  }
  function recast(B, f) {
    const box = q => { const xs = q.map(p => p[0]), ys = q.map(p => p[1]); return [min(...xs), min(...ys), max(...xs), max(...ys)]; };
    const faces = B.faces.map(k => { const path = k.path.map(f), b = box(path); return { ...k, q: k.q.map(f), path, b, c: [path.reduce((s, p) => s + p[0], 0) / path.length, path.reduce((s, p) => s + p[1], 0) / path.length] }; });
    return { faces, edges: B.edges.map(e => ({ ...e, q: e.q.map(f) })), loop: B.loop.map(f), outline: pathOf(p => faces.forEach(k => poly(p, k.path))) };
  }
  const rockShape = memo(seed => {
    const old = O.rock.shape(seed), R = rng(seed, 221), cast = CAST[((floor(seed) % 5) + 5) % 5], { h, side } = old, f = mould(R, cast, h, old.x, old.w, side), main = recast(old.main, f), top = main.loop.reduce((a, b) => b[1] < a[1] ? b : a), big = main.faces.slice().sort((a, b) => b.area - a.area);
    // 連れの石。別の番号の岩から借り、数と場所を変える
    const mates = []; const n = floor(R.in(0, 2.8)); for (let i = 0; i < n; i++) { const m = O.rock.shape(seed + 37 + i * 11).mate || old.mate; if (!m) continue; const xs = m.loop.map(p => p[0]), cx = (min(...xs) + max(...xs)) / 2, s = i ? R.sign() : -side, k = R.in(.5, .86), X = s * R.in(44, 58); mates.push(recast(m, p => [(p[0] - cx) * k * (i ? 1 : -1) + X, (p[1] - 5) * k + 5 + i * 1.5])); }
    const warp = q => q && q.map(f), moss = old.moss && { ...old.moss, rim: warp(old.moss.rim), drop: old.moss.drop.map((p, i) => { const q = f(p); return [q[0], max(q[1], f(old.moss.rim[i])[1] + 4)]; }) }; if (moss) { moss.a = moss.rim[0][0]; moss.b = moss.rim[moss.rim.length - 1][0]; }
    // 欠けた角：輪郭の肩から選ぶ。段：大きな面を横切る割れ
    const mid = [old.x, -h * .5], rim = main.loop.filter(p => p[1] < -h * .3 && p[1] > -h * .88), chips = []; for (let i = 0; i < 2 + floor(R() * 2) && rim.length; i++) { const p = R.pick(rim); if (chips.every(c => hypot(c.x - p[0], c.y - p[1]) > 20)) chips.push({ x: p[0], y: p[1], r: R.in(5, 10), a: atan2(p[1] - mid[1], p[0] - mid[0]) }); }
    const ledges = Array.from({ length: floor(R.in(.6, 2.9)) }, (_, i) => { // 輪郭から内側へ走り、先で消える段
      const s = i ? -side : side, y = -h * (i ? R.in(.2, .34) : R.in(.44, .62)), edge = main.loop.filter(p => abs(p[1] - y) < 9 && (p[0] - old.x) * s > 0), x = edge.length ? edge.reduce((a, b) => abs(b[1] - y) < abs(a[1] - y) ? b : a)[0] : s * 50, l = R.in(24, 48), fall = R.in(.05, .3), q = []; let k = 0; const m = 4; for (let j = 0; j <= m; j++) { const u = j / m; q.push([x + s * 2 - s * l * u, y + l * fall * u + (j && j < m ? R.pm(2) : 0) + k]); if (j === 1 || j === 2) k += R.in(0, 3); } return { q, d: R.in(3.5, 6.5) }; });
    const cut = cast === 'split' ? { x: old.x + R.pm(12), k: R.pm(10) } : null;
    return { ...old, cast, main, mate: null, mates, top, big, lit: main.faces.filter(k => k.n[1] > .55 && k.area > 90), moss: cast === 'wall' ? null : moss, seam: [...f([old.seam[0], old.seam[1]]), old.seam[2], old.seam[3] * .8], crack: old.crack.map(q => q.map(f)), veins: undefined, chips, ledges, cut, warm: R.pm(1), box: { x0: -80, x1: 80, y0: -h - 10, y1: 24 }, anchors: { top, mid: [old.x, -h * .5] } };
  });
  function rockDraw(c, G, o = {}) {
    const has = (o.state || 'normal').split('+'), hot = has.includes('hot'), hurt = has.includes('hurt'), lod = o.lod ?? 2, role = o.role || 'target', up = !!o.up, base = hot ? A.HOT : PALETTE.rock, cols = tone(base, role, o.haze, o.fade), R = rng(G.seed, 222), { h, main } = G;
    if (!up) { const g = c.createRadialGradient(0, 0, 20, 0, 0, 74); g.addColorStop(0, '#211a32a8'); g.addColorStop(.75, '#211a3270'); g.addColorStop(1, '#211a3200'); c.save(); c.translate(2, 3); c.scale(1, .12); c.fillStyle = g; c.beginPath(); c.arc(0, 0, 74, 0, TAU); c.fill(); c.restore(); }
    G.mates.forEach((m, i) => O.rock.draw(c, { ...G, main: m, mate: null, moss: null, h: 34, x: 0, veins: hot ? [] : undefined, seam: [0, -400, 0, 1], crack: [] }, { ...o, state: hot ? 'hot' : 'normal', grass: false, up: true, lod: min(lod, 1) }));
    if (!G.veins && hot) G.main.edges.forEach(e => { e.lit = undefined; });
    O.rock.draw(c, G, { ...o, state: hot ? 'hot' : hurt ? 'hurt' : 'normal', grass: false });
    clip(c, main.outline, () => {
      if (!hot) { // 光の側はあたたかく、影の側は深く。番号ごとに石の色味もずらす
        c.fillStyle = alpha(G.warm > 0 ? '#c79a72' : '#6f8fc4', abs(G.warm) * .13); c.fillRect(-80, -h - 10, 160, h + 20); c.fillStyle = lin(c, -50, -h, 10, -h * .3, alpha('#fff1d2', .34), alpha('#fff1d2', 0)); c.fillRect(-80, -h - 10, 160, h + 20); const s = c.createLinearGradient(10, -h * .6, 62, 0); s.addColorStop(0, alpha(cols[0], 0)); s.addColorStop(1, alpha(cols[0], .5)); c.fillStyle = s; c.fillRect(-80, -h - 10, 160, h + 20);
      }
      if (lod && !hot) {
        G.ledges.forEach(k => step(c, k, cols, rng(G.seed, 223), lod)); if (G.cut && !hurt) cleft(c, G, cols, rng(G.seed, 224));
        G.chips.forEach((k, i) => chip(c, k, cols, rng(G.seed + i, 225)));
        if (lod > 1) lichen(c, G, rng(G.seed, 226));
        // 裾の苔と、しみ上がった湿り
        const mc = tone(PALETTE.moss, role, o.haze, o.fade), q = rng(G.seed, 227), s = q.sign(); if (!up && !hurt) for (let i = 0; i < 3; i++) A.moss(c, q, s * lerp(20, 56, q()), q.in(-5, 1), q.in(9, 17), q.in(3, 6), lod, mc, .2);
      }
    });
    if (up) underside(c, main.loop, 46, rng(G.seed, 228), lod, hot);
    else if (role !== 'none') { // 裾に寄った土と小石。地面へめりこんで見える
      const S = rng(G.seed, 229), pc = tone(hot ? A.HOT : PALETTE.pebble, role, o.haze, o.fade); if (lod) for (let i = 0; i < 7; i++) { const x = S.pm(64), y = S.in(4.5, 8.5), r = S.in(1.6, 4.2); el(c, x + .8, y + r * .3, r * 1.15, r * .5, '#211a3266'); el(c, x, y - r * .15, r, r * .66, pc[2], role === 'target' ? alpha(LINE.rock, .7) : 0, .9); el(c, x - r * .25, y - r * .35, r * .55, r * .3, pc[4]); }
      if (o.grass !== false && !hot) { const g = tone(PALETTE.green.slice(1, 5), role, o.haze, o.fade), n = lod ? 9 : 5; for (let i = 0; i < n; i++) A.tuft(c, (i / (n - 1) * 2 - 1) * 60 + S.pm(8), 4.5 + S() * 2.5, S.in(5, 13), g, S, 5, 1.1); }
    }
  }
  // 欠けた角：明るい割れ口と、その下の影
  function chip(c, k, cols, R) { c.save(); c.translate(k.x, k.y); c.rotate(k.a); const r = k.r, q = [[r * .5, -r * 1.2], [-r * .25, -r * .8], [-r * .7, R.pm(r * .3)], [-r * .3, r * .75], [r * .5, r * 1.15]], bright = -cos(k.a) * .55 - sin(k.a) * .75 > .1; fill(c, patch(q.map(p => [p[0] - .8, p[1] + .8])), alpha(cols[1], .75)); fill(c, patch(q), at(cols, bright ? 4.5 : 2.6)); fill(c, patch([q[2], q[3], q[4], [r * .2, r * .1]]), at(cols, bright ? 3.3 : 1.4)); c.restore(); }
  // 段：割れて一段引っこんだ所。上の縁に照り、下に影
  function step(c, L, cols, R, lod) {
    const n = L.q.length - 1, low = L.q.map((p, i) => [p[0], p[1] + pow(1 - i / n, .7) * L.d * (i % 2 ? 1.15 : .85)]).reverse(); fill(c, patch([...L.q, ...low]), alpha(cols[0], .55)); c.fillStyle = alpha(cols[5], .75); c.beginPath(); for (let i = 0; i < n; i++) sliver(c, L.q[i][0], L.q[i][1] - .7, L.q[i + 1][0], L.q[i + 1][1] - .7, lerp(1.1, .3, i / n)); c.fill(); if (lod > 1) { c.fillStyle = alpha(cols[4], .5); c.beginPath(); for (let i = 1; i < n; i++) sliver(c, low[i][0], low[i][1] + .8, low[i + 1][0], low[i + 1][1] + .8, .7); c.fill(); } void R;
  }
  // 大きく口を開けた古い割れ目
  function cleft(c, G, cols, R) { const { x, k } = G.cut, h = G.h, q = []; for (let i = 0; i <= 7; i++) { const u = i / 7; q.push([x + k * u + (i && i < 7 ? R.pm(4.5) : 0), -h - 4 + (h + 8) * u * .82, lerp(3.6, .1, pow(u, 1.4)) * (i % 2 ? .75 : 1.1)]); } const p = (dx, s) => patch([...q.map(t => [t[0] - t[2] * s + dx, t[1]]), ...q.slice().reverse().map(t => [t[0] + t[2] * s + dx, t[1]])]); fill(c, p(1.1, 1), alpha(cols[5], .8)); fill(c, p(-1, 1.25), alpha(cols[1], .8)); fill(c, p(0, .9), '#1b1428'); }
  function lichen(c, G, R) { for (let k = 0; k < 2; k++) { const f = R.pick(G.big.slice(0, 4)), x = f.c[0] + R.pm(9), y = f.c[1] + R.pm(8), col = R() < .5 ? '#d7cf9b' : '#b9c7ad'; c.fillStyle = alpha(col, .5); c.beginPath(); for (let i = 0; i < 16; i++) { const a = R() * TAU, d = sqrt(R()) * R.in(3, 7), r = R.in(.5, 1.5); c.moveTo(x + cos(a) * d + r, y + sin(a) * d * .8); c.ellipse(x + cos(a) * d, y + sin(a) * d * .8, r, r * .75, 0, 0, TAU); } c.fill(); } }
  /* 浮いた物の底：土の塊と、ちぎれた根。輪郭の下側をたどって付ける */
  function underside(c, loop, w, R, lod, hot, y0 = 0) {
    const low = loop.filter(p => p[1] > y0 - 6 && abs(p[0]) < w).sort((a, b) => a[0] - b[0]); if (low.length < 2) return; const a = low[0][0], b = low[low.length - 1][0], yb = x => { for (let i = 1; i < low.length; i++) if (low[i][0] >= x) return lerp(low[i - 1][1], low[i][1], clamp((x - low[i - 1][0]) / (low[i][0] - low[i - 1][0] || 1), 0, 1)); return low[low.length - 1][1]; };
    const so = hot ? ['#1a0f16', '#2b161c', '#47222a', '#6b3230', '#8d4636'] : ['#2b1b26', '#452e30', '#644436', '#87604a', '#aa805e'], n = max(7, floor((b - a) / 7)), up = [], lo = []; for (let i = 0; i <= n; i++) { const u = i / n, x = lerp(a, b, u), s = pow(sin(clamp(u, .03, .97) * PI), .5); up.push([x, yb(x) - (i % 2 ? R.in(3, 7) : R.in(.5, 3)) * s]); lo.push([x, yb(x) + (i % 2 ? R.in(3, 6) : R.in(1, 3)) * s]); }
    const p = pathOf(k => { k.moveTo(...up[0]); A.along(k, up); A.along(k, lo.slice().reverse()); k.closePath(); }); if (lod) { c.strokeStyle = so[1]; c.lineWidth = 1; c.lineCap = 'round'; c.beginPath(); for (let i = 0; i < 9; i++) { const x = lerp(a, b, R.in(.1, .9)), y = yb(x) + 2; c.moveTo(x, y); c.bezierCurveTo(x + R.pm(4), y + 4, x + R.pm(5), y + 6, x + R.pm(7), y + R.in(7, 14)); } c.stroke(); }
    stroke(c, p, '#2a1a28', 1.6); c.fillStyle = lin(c, 0, y0 - 6, 0, y0 + 8, so[3], so[1]); c.fill(p); if (lod) { clip(c, p, () => { for (let i = 0; i < n * 3; i++) { const x = R.in(a, b), y = yb(x) + R.in(-5, 4), r = R.in(.6, 1.7); el(c, x, y, r, r * .7, so[R() < .5 ? 4 : 0]); } }); for (let i = 0; i < 7; i++) { const x = lerp(a, b, R.in(.05, .95)), y = yb(x) + R.in(8, 18), r = R.in(.8, 2.1); el(c, x, y, r, r * .8, so[2]); el(c, x - r * .3, y - r * .3, r * .5, r * .35, so[4]); } }
  }
  A.kinds.rock = { ...O.rock, shape: rockShape, draw: rockDraw, box: G => G.box, seeds: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10] };

  // ===== 石 =====
  /* 型ごとの [幅, 高さ, 角ばり, ゆがみ1, 2, 3] */
  const MAKE = {
    round: { name: '丸い', w: [57, 61], h: [41, 44], sq: 2.2, k: [.05, .035, .03] }, flat: { name: '平たい', w: [63, 67], h: [32, 36], sq: 2.35, k: [.05, .03, .02] },
    egg: { name: '卵形の', w: [57, 61], h: [43, 46], sq: 2.1, k: [.13, .03, .02] }, lump: { name: 'こぶのある', w: [59, 64], h: [42, 46], sq: 2.2, k: [.05, .075, .045] }, block: { name: '角の残る', w: [57, 62], h: [42, 46], sq: 3, k: [.05, .03, .055] }
  }, MAKES = ['block', 'round', 'flat', 'lump', 'egg'];
  const ROCKS = { // 石の種類
    river: ['#343650', '#545b75', '#7d8797', '#a6adb4', '#cdcdca', '#f2ede2'], granite: ['#3d3449', '#665a69', '#93858d', '#bcaeae', '#ddd3cb', '#f8f1e4'], sand: ['#433445', '#6a565d', '#938280', '#bba99f', '#dbcdbd', '#f5ecdd'], slate: ['#222840', '#3a435f', '#5a6883', '#8193a6', '#b0bfc6', '#e3ecea']
  }, SORT = ['river', 'granite', 'river', 'sand', 'slate'];
  const stoneShape = memo(seed => {
    const R = rng(seed, 231), make = MAKES[((floor(seed) % 5) + 5) % 5], F = MAKE[make], w = R.in(...F.w), h = R.in(...F.h), tilt = R.pm(make === 'flat' ? .07 : .22), n = 48, q = [], ph = [R() * TAU, R() * TAU, R() * TAU];
    for (let i = 0; i < n; i++) { const a = i / n * TAU, ca = cos(a), sa = sin(a), r = pow(pow(abs(ca), F.sq) + pow(abs(sa), F.sq), -1 / F.sq) * (1 + F.k[0] * sin(a + ph[0]) + F.k[1] * sin(a * 2 + ph[1]) + F.k[2] * sin(a * 3 + ph[2])); q.push([(ca * cos(tilt) - sa * sin(tilt)) * r, (ca * sin(tilt) + sa * cos(tilt)) * r]); }
    const xs = q.map(p => p[0]), ys = q.map(p => p[1]), x0 = min(...xs), x1 = max(...xs), y0 = min(...ys), y1 = max(...ys), loop = q.map(p => [((p[0] - x0) / (x1 - x0) - .5) * w, (p[1] - y1) / (y1 - y0) * h + 6]), sort = SORT[floor(R() * SORT.length)];
    return { seed, w, h, loop, body: pathOf(p => smooth(p, loop)), make, name: F.name, sort, warm: R.pm(1), side: R.sign(), veins: sort === 'sand' ? 4 : R() < .3 ? 0 : 1 + floor(R() * 2), vein: [R.in(-.7, -.4), R.pm(.6), R.in(2.2, 4.4), R.in(.1, .3)], chips: Array.from({ length: floor(R.in(.3, 2.9)) }, () => ({ t: R.in(-1, .12) * PI, r: R.in(4.5, 9) })), moss: R() < .38 ? R.pm(.6) : null, box: { x0: -44, x1: 44, y0: -56, y1: 26 }, anchors: { top: [0, -h + 6], mid: [0, -h * .45] } };
  });
  function stoneDraw(c, G, o = {}) {
    const has = (o.state || 'normal').split('+'), hot = has.includes('hot'), hurt = has.includes('hurt'), lod = o.lod ?? 2, role = o.role || 'target', up = !!o.up, mag = o.mag || 1, { w, h, loop, body } = G, R = rng(G.seed, 232), cols = tone(hot ? A.HOT : ROCKS[G.sort].map(k => mix(k, G.warm > 0 ? '#c79f7d' : '#7f93c0', abs(G.warm) * .08)), role, o.haze, o.fade), line = hot ? '#35101f' : LINE.pebble, cy = -h * .5 + 6;
    if (!up) { const r = w * .56, g = c.createRadialGradient(0, 0, r * .4, 0, 0, r); g.addColorStop(0, '#211a32a0'); g.addColorStop(.8, '#211a3268'); g.addColorStop(1, '#211a3200'); c.save(); c.translate(1.5, 3); c.scale(1, .15); c.fillStyle = g; c.beginPath(); c.arc(0, 0, r, 0, TAU); c.fill(); c.restore(); }
    c.save(); if (!up) { c.beginPath(); c.rect(-60, -90, 120, 93.6); c.clip(); } // 下の少しは土に埋まる
    if (role === 'target') { const ring = [...loop, loop[0]]; ring.mid = [0, cy]; A.contour(c, ring, line, 2.4 / pow(mag, .5) * 1.7); }
    clip(c, body, () => {
      const g = c.createRadialGradient(-w * .2, cy - h * .3, 1, -w * .04, cy - h * .02, w * .62); [[0, 5], [.26, 4.5], [.55, 3.4], [.82, 2.3], [1, 1.6]].forEach(([k, v]) => g.addColorStop(k, at(cols, v))); c.fillStyle = g; c.fillRect(-60, -90, 120, 130);
      const S = rng(G.seed, 233), arc = (y, a, sag, t, col) => { const n = 12, u = [], l = []; for (let i = 0; i <= n; i++) { const k = i / n * 2 - 1, m = cy + (y + .5 + sag * (1 - k * k)) * h + k * a * w * .3, z = t * S.in(.5, 1.15) * (S() < .12 ? .3 : 1); u.push([k * w * .6, m - z * .5 + S.pm(.4)]); l.push([k * w * .6, m + z * .5 + S.pm(.4)]); } c.fillStyle = col; c.beginPath(); c.moveTo(...u[0]); A.along(c, u); c.lineTo(...l[n]); A.along(c, l.reverse()); c.closePath(); c.fill(); };
      // 模様：川石は石英の筋、砂岩は地層、ほかは粒
      if (G.sort === 'sand') for (let i = 0; i < 5; i++) arc(-.86 + i * .19, G.vein[1] * .5, .12, S.in(2, 5), alpha(i % 2 ? '#96685f' : '#f3e2c6', hot ? .12 : .42)); else for (let i = 0; i < G.veins; i++) { const y = G.vein[0] + i * .2; arc(y, G.vein[1], G.vein[3], G.vein[2] * (i ? .45 : 1) + 1.8, alpha(at(cols, 1.8), .5)); arc(y, G.vein[1], G.vein[3], G.vein[2] * (i ? .45 : 1), hot ? cols[4] : mix(at(cols, 5), '#ffffff', .35)); }
      if (lod && G.sort === 'granite') for (const [v, n, z] of [[1, 34, 1.1], [5, 26, 1], [2, 22, 1.5]]) { c.fillStyle = alpha(at(cols, v), .6); c.beginPath(); for (let i = 0; i < n; i++) { const a = S() * TAU, d = sqrt(S()), x = cos(a) * w * .5 * d, y = cy + sin(a) * h * .5 * d, k = S.in(.5, 1.2) * z; c.moveTo(x + k, y); c.lineTo(x + k * .2, y + k * .6); c.lineTo(x - k * .8, y + k * .2); c.lineTo(x - k * .2, y - k * .6); c.closePath(); } c.fill(); }
      // 丸みの影：境目のある2段。下側は地面の色を受ける
      const crescent = (dx, dy, k, col) => { c.fillStyle = col; c.beginPath(); c.rect(-80, -100, 160, 160); c.save(); c.translate(dx, dy + cy * (1 - k)); c.scale(k, k); smooth(c, loop.slice().reverse()); c.restore(); c.fill('evenodd'); };
      crescent(-w * .1, -h * .15, .97, alpha(cols[1], .55)); crescent(-w * .05, -h * .085, 1, alpha(cols[0], .5)); if (lod) { c.strokeStyle = alpha(mix(cols[3], up ? '#9fc4d8' : '#c8a77f', .5), .7); c.lineWidth = 1.5; c.beginPath(); loop.slice(4, 15).forEach((p, i) => { const x = p[0] * .94, y = cy + (p[1] - cy) * .93; i ? c.lineTo(x, y) : c.moveTo(x, y); }); c.stroke(); }
      // 縁の欠け。小さな平らな面
      if (lod) G.chips.forEach((k, i) => { const T = rng(G.seed + i, 234), j = (floor(k.t / TAU * loop.length) + loop.length * 2) % loop.length, p = loop[j], a = atan2(p[1] - cy, p[0]); chip(c, { x: p[0] * .985, y: cy + (p[1] - cy) * .985, r: k.r * .75, a }, cols, T); });
      if (lod > 1) { for (const [v, n, z] of [[1, 20, .7], [5, 16, .55]]) { c.fillStyle = alpha(at(cols, v), v > 4 ? .8 : .5); c.beginPath(); for (let i = 0; i < n * mag; i++) { const a = R() * TAU, d = sqrt(R()) * .92, x = cos(a) * w * .5 * d, y = cy + sin(a) * h * .5 * d, k = R.in(.4, 1) * z / sqrt(mag); c.moveTo(x + k, y); c.ellipse(x, y, k, k * .75, 0, 0, TAU); } c.fill(); } }
      if (mag > 1.3 && lod) { // 大きくなると見えてくる肌
        const T = rng(G.seed, 235); for (let i = 0; i < 12; i++) { const x = T.pm(w * .4), y = cy + T.pm(h * .4), r = T.in(.9, 2.4); el(c, x, y, r, r * .62, alpha(cols[1], .5)); el(c, x + .3, y + .45, r * .8, r * .4, alpha(cols[5], .7)); } c.fillStyle = alpha(cols[0], .55); c.beginPath(); for (let i = 0; i < 10; i++) { const x = T.pm(w * .4), y = cy + T.pm(h * .38), l = T.in(4, 11); sliver(c, x, y, x + l, y + l * T.pm(.4), .5, T.pm(1)); } c.fill(); if (!hot) lichen(c, { big: [{ c: [-G.side * w * .2, cy + h * .1] }] }, T); }
      if (G.moss !== null && !hot && lod) A.moss(c, rng(G.seed, 236), G.moss * w * .5, cy - h * .42, w * .17, h * .1, lod, tone(PALETTE.moss, role, o.haze, o.fade), .8);
      { const x = -w * .2, y = cy - h * .24, k = c.createRadialGradient(x, y, 0, x, y, w * .2); k.addColorStop(0, alpha('#fffaf0', hot ? .2 : .62)); k.addColorStop(1, alpha('#fffaf0', 0)); c.fillStyle = k; c.fillRect(-60, -90, 120, 100); } if (lod) { c.fillStyle = alpha('#fffdf4', hot ? .25 : .7); c.beginPath(); sliver(c, -w * .35, cy - h * .06, -w * .2, cy - h * .3, 1.2, -1.6); c.fill(); }
      if (hurt) A.paintFissure(c, G.crack || (G.crack = A.fissure(rng(G.seed, 237), G.side * -5, -h + 5, G.side * 7, 4, 3)), cols, lod);
      if (hot) { const k = c.createRadialGradient(0, cy + h * .3, 1, 0, cy + h * .1, w * .62); k.addColorStop(0, '#ffc35ad0'); k.addColorStop(.5, '#ff6a2a80'); k.addColorStop(1, '#ff4a2000'); c.fillStyle = k; c.fillRect(-60, -90, 120, 120); }
      if (up) { c.fillStyle = lin(c, 0, cy + h * .12, 0, 6, alpha(cols[0], 0), alpha(cols[0], .6)); c.fillRect(-60, cy, 120, h); } else { c.fillStyle = lin(c, 0, -12, 0, 4, alpha(cols[0], 0), alpha(cols[0], .72)); c.fillRect(-60, -12, 120, 20); }
    });
    c.restore();
    if (up) underside(c, loop, w * .33, rng(G.seed, 238), lod, hot, 5); else A.skirt(c, rng(G.seed, 239), w * .96, { ...o, lod, role, up, mag, grass: hot ? false : o.grass });
  }
  A.kinds.stone = { ...O.stone, shape: stoneShape, draw: stoneDraw, box: G => G.box, MAKE, seeds: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10] };
  A.parts.underside = underside;
})(ObjectArt);
;

/* ==== object-art-phase3-0-d/art/timber.js ==== */
/* 木の仕事：木箱、樽、樽の山、いす。
   板を1枚ずつ組んで形にする。どの板も matter.js の plank を通るので、木目・節・縁の照りがそろう。 */
(A => {
  'use strict';
  const { rng, clamp, lerp, mix, alpha, pathOf, fill, stroke, clip, sliver, TAU, memo } = A, M = A.matter, { skin, el, line, shape, at, lin, quad, part, cross, rim, plank, camera, solid, TILT, barrelLight, lathe, hoop, rivet, plate, contact, weeds, crack, frost, sheen, write } = M;
  const { sin, cos, PI, max, min, hypot, sqrt, floor, round, abs, pow } = Math;

  // ===== 木箱 =====
  const crateShape = memo(seed => {
    const R = rng(seed, 201), yaw = (seed % 2 ? 1 : -1) * R.in(.24, .4), W = R.in(48, 51), D = R.in(33, 37), H = R.in(46, 49);
    return { seed, yaw, W, D, H, brace: seed % 3 === 0 ? 'cross' : 'slash', dir: R.sign(), iron: seed % 4 !== 2, rope: seed % 4 === 2, tag: [R.in(.42, .52), R.in(.4, .5), R.pm(.1)], wood: R() < .3 ? 'pine' : 'oak', box: { x0: -46, x1: 46, y0: -72, y1: 16 }, anchors: { top: [0, -56], grip: [0, -30] } };
  });
  function crateDraw(c, G, o = {}) {
    const S = skin(o), { lod, fine } = S, { W, D, H } = G, w = S(G.wood), iron = S('iron'), ink = S.line('wood'), f = camera(G.yaw, 0, -2.5), B = solid(f, -W / 2, W / 2, 0, H, -D / 2, D / 2), all = [B.top, B.side, B.front].map(q => rim(q));
    contact(c, S, 72, .5); weeds(c, S, rng(G.seed, 202), [[-26, 5], [24, 6]], 7);
    if (S.lw) all.forEach(p => stroke(c, p, ink, S.lw));
    all.forEach(p => fill(c, p, at(w, .5)));
    const face = (q, v, wide, seed, brace) => {
      const R = rng(G.seed, seed), n = wide ? 5 : 3, tv = 6 / H, tu = 6.4 / (wide ? W : D);
      // 奥の縦板。板と板のすき間から中の暗さが見える
      for (let i = 0; i < n; i++) plank(c, cross(part(q, 0, 1, 0, 1)) && ((u, k) => q(lerp((i + .05) / n, (i + .95) / n, k), lerp(.06, .94, u))), w, R, { v: v - .75 + R.pm(.28), lod, round: .3 });
      const shade = (g, dx = 1, dy = 1.5) => { c.save(); c.translate(dx, dy); fill(c, rim(g), alpha(at(w, 0), .6)); c.restore(); };
      const clipped = g => clip(c, rim(q), g);
      clipped(() => {
        if (brace) { const beam = (a, b) => { const p = q(a, .1), r = q(b, .9), dx = r[0] - p[0], dy = r[1] - p[1], l = hypot(dx, dy), nx = -dy / l * 3, ny = dx / l * 3, g = quad([[p[0] + nx, p[1] + ny], [r[0] + nx, r[1] + ny], [r[0] - nx, r[1] - ny], [p[0] - nx, p[1] - ny]]), up = ny < 0 ? g : (u, k) => g(u, 1 - k); shade(up); if (lod) stroke(c, rim(up), alpha(ink, .7), .9); plank(c, up, w, R, { v: v + .1, lod }); }; if (G.brace === 'cross') { beam(.94, .06); beam(.06, .94); } else G.dir > 0 ? beam(.06, .94) : beam(.94, .06); }
        const bars = [part(q, 0, 1, 0, tv), part(q, 0, 1, 1 - tv, 1)], posts = [(u, k) => q(lerp(0, tu, k), u), (u, k) => q(lerp(1 - tu, 1, k), u)];
        bars.forEach((g, i) => { shade(g, 0, 1.6); if (lod) stroke(c, rim(g), alpha(ink, .75), .9); plank(c, g, w, R, { v: v + (i ? -.15 : .4), lod }); });
        posts.forEach((g, i) => { shade(g, 1.4, 0); if (lod) stroke(c, rim(g), alpha(ink, .75), .9); plank(c, g, w, R, { v: v + (i ? -.1 : .3), lod }); });
      });
      const nails = [[.055, .06], [.945, .06], [.055, .94], [.945, .94]];
      if (G.iron) nails.forEach(([u, k], i) => { const a = u < .5 ? 0 : 1, b = k < .5 ? 0 : 1, U = wide ? .2 : .3, V = .2, tu2 = wide ? .085 : .13, L = [[0, 0], [U, 0], [U, .075], [tu2, .075], [tu2, V], [0, V]].map(([x, y]) => q(a ? 1 - x : x, b ? 1 - y : y)), p = shape(L); c.save(); c.translate(.6, .9); fill(c, p, alpha(at(w, 0), .6)); c.restore(); if (lod) stroke(c, p, alpha(S.line('metal'), .8), .8); const m = q(a ? 1 - U : 0, b ? 1 : 0), e = q(a ? 1 : U, b ? 1 - V : V); fill(c, p, lin(c, m[0], m[1], e[0], e[1], at(iron, v + .6), at(iron, v - .5), at(iron, v - 1.3))); if (lod) { line(c, [L[5], L[0], L[1]].map(([x, y]) => [x + .2, y + .5]), alpha(at(iron, v + 1.8), .9), .55); [[.042, .037], [U - .04, .037], [.042, V - .04]].forEach(([x, y]) => rivet(c, ...q(a ? 1 - x : x, b ? 1 - y : y), .85, iron)); } });
      else if (lod) nails.forEach(([u, k]) => rivet(c, ...q(u, k), .95, iron));
      if (fine) for (let i = 1; i < n; i++) [.055, .945].forEach(k => el(c, ...q((i + R.pm(.12)) / n, k), .5, .5, at(iron, 1.2)));
    };
    face(B.side, f.lit(B.right ? 1 : -1, 0, 0), false, 203); face(B.front, f.lit(0, 0, 1), true, 204, true);
    // ふた：4枚の板。手前の端に厚みを見せる
    { const R = rng(G.seed, 205), t = B.top, v = f.lit(0, 1, 0); for (let i = 0; i < 4; i++) plank(c, part(t, 0, 1, (i + .04) / 4, (i + .96) / 4), w, R, { v: v + R.pm(.25), lod, round: .2, knot: .3 }); if (lod) { line(c, [t(0, 1), t(1, 1)], alpha(at(w, 5), .9), .8); const s = B.right ? 1 : 0; line(c, [t(s, 0), t(s, 1)], alpha(at(w, B.right ? 4 : 5), .8), .7); [.05, .95].forEach(u => [.13, .38, .63, .88].forEach(k => el(c, ...t(u, k), .6, .4, at(iron, 1.4)))); } }
    // 荷札「われもの」
    { const [u, k, a] = G.tag, [x, y] = B.front(u, k), pp = S('paper'), v = clamp(f.lit(0, 0, 1) + 1.1, 2.6, 4.4); c.save(); c.translate(x, y); c.transform(1, -f.s * TILT, 0, 1, 0, 0); c.rotate(a); const p = shape([[-10.5, -8.5], [9, -9], [10.5, -7.3], [10.2, 8.4], [-10, 8.8]]); c.save(); c.translate(.9, 1.3); fill(c, p, alpha(at(w, 0), .65)); c.restore(); if (lod) stroke(c, p, alpha(ink, .8), .9); fill(c, p, lin(c, -10, -8, 10, 9, at(pp, v + .3), at(pp, v - .7))); if (!S.pale) { const red = S.burnt ? '#2a161c' : S.stone ? at(pp, 1.4) : '#b23a40'; if (lod) write(c, 'われもの', -8.3, 2.4, 4, alpha(ink, .85), .55, 1.02); c.save(); c.translate(0, -3.5); c.strokeStyle = red; c.lineWidth = 1.1; c.lineJoin = c.lineCap = 'round'; c.beginPath(); c.moveTo(-3.1, -3.6); c.quadraticCurveTo(-3, .3, 0, .6); c.quadraticCurveTo(3, .3, 3.1, -3.6); c.closePath(); c.moveTo(0, .6); c.lineTo(0, 3.4); c.moveTo(-2.2, 3.7); c.lineTo(2.2, 3.7); c.stroke(); if (fine) { c.lineWidth = .6; c.beginPath(); c.moveTo(.6, -3.6); c.lineTo(-.5, -2.200); c.lineTo(.5, -1.200); c.stroke(); } c.restore(); } if (lod) { rivet(c, -8.9, -7, .7, iron); rivet(c, 8.8, -7.4, .7, iron); } c.restore(); }
    if (S.hurt) { const R = rng(G.seed, 206), a = B.front(.76, .1), b = B.front(.56, .92); crack(c, R, a[0], a[1], b[0], b[1], 3, w); const d = B.front(.24, .97); crack(c, R, d[0], d[1], ...B.front(.34, .5), 2, w); splinters(c, R, 34, w, ink); }
    if (S.ice) { const t = B.top, a = t(0, 0), b = t(1, 0), d = t(0, 1), e = t(1, 1); frost(c, rng(G.seed, 207), [[a[0], a[1], b[0], b[1]], [d[0], d[1], e[0], e[1]]], [[d[0], d[1] + 6, e[0], e[1] + 6]], .9); }
    if (S.wet && lod) sheen(c, [[...B.front(.1, .1), 14, 1], [...B.front(.32, .12), 9], [...B.front(.86, .3), 12], [...B.top(.2, .3), 12, 1, 0]]);
  }
  function splinters(c, R, w, cols, ink) { for (let i = 0; i < 5; i++) { const x = (i % 2 ? 1 : -1) * R.in(.35, 1.15) * w, y = R.in(3, 9), a = R.pm(.5), l = R.in(5, 11); c.save(); c.translate(x, y); c.rotate(a); const p = shape([[-l / 2, -1], [l * .3, -1.4], [l / 2, .2], [l * .1, 1.1], [-l / 2, .9]]); stroke(c, p, ink, 1.4); fill(c, p, at(cols, 3.4)); c.restore(); } }
  A.kinds.crate = { id: 'crate', name: '木箱', crafted: true, size: [62, 56], shape: crateShape, draw: crateDraw, box: G => G.box, seeds: [1, 2, 3, 4, 5, 6] };

  // ===== 樽 =====
  /* 樽は、まわりを1周する角度 a（0＝正面、±90度＝左右の縁）と高さ t（0＝上、1＝下）で面を指す。
     桶や鉢など、丸い木の器はどれもこの写像で作れる */
  const drum = ({ y0, y1, r0, r1, belly = 0, x = 0, sag = TILT }) => { const r = t => lerp(r0, r1, t) + belly * pow(sin(clamp(t, 0, 1) * PI), .85), y = t => lerp(y0, y1, t), f = (a, t, k = 0) => [x + sin(a) * (r(t) + k), y(t) + cos(a) * (r(t) + k) * sag]; f.r = r; f.y = y; f.x = x; f.sag = sag; f.body = pathOf(p => { const n = 12; for (let i = 0; i <= n; i++) { const t = i / n; i ? p.lineTo(x - r(t), y(t)) : p.moveTo(x - r(t), y(t)); } p.ellipse(x, y1, r(1), r(1) * sag, 0, PI, 0, true); for (let i = n; i >= 0; i--) p.lineTo(x + r(i / n), y(i / n)); p.ellipse(x, y0, r(0), r(0) * sag, 0, 0, PI, true); p.closePath(); }); return f; };
  const glow = a => 2.75 - sin(a) * 1.35 + cos(a) * .5; // 角度から明るさへ
  // 縦の板で胴を張る
  function staves(c, f, cols, R, S, o = {}) {
    const { n = 9, t0 = 0, t1 = 1, d = 0 } = o, cut = [-PI / 2]; for (let i = 1; i < n; i++) cut.push(-PI / 2 + (i + R.pm(.2)) / n * PI); cut.push(PI / 2);
    fill(c, f.body, at(cols, .3));
    for (let i = 0; i < n; i++) { const a0 = cut[i] + .012, a1 = cut[i + 1] - .012, m = (a0 + a1) / 2; plank(c, (u, v) => f(lerp(a0, a1, v), lerp(t0, t1, u)), cols, R, { v: glow(m) + d + R.pm(.3), n: 7, lod: S.lod, round: .25, knot: .28 }); }
  }
  const band = (c, f, t0, t1, cols, S, o = {}) => { const e = .7; return hoop(c, f.x, f.y(t0), f.y(t1), f.r(t0) + e, f.r(t1) + e, cols, { lod: S.lod, sag: f.sag, line: S.lod ? alpha(S.line('metal'), .85) : 0, lw: .9, rivets: 0, ...o }); };
  A.parts.drum = drum; A.parts.staves = staves; A.parts.band = band;

  const barrelShape = memo(seed => { const R = rng(seed, 211); return { seed, f: drum({ y0: -61, y1: -5.6, r0: 24.2, r1: 23.2, belly: 6.4 }), n: 9 + (seed % 2), hoops: seed % 3 === 1 ? [[.05, .125], [.29, .345], [.66, .715], [.875, .95]] : seed % 3 === 2 ? [[.045, .13], [.25, .33], [.675, .755], [.87, .955]] : [[.05, .12], [.2, .25], [.31, .36], [.65, .7], [.76, .81], [.88, .95]], mark: R.in(-.42, -.12), spin: R.pm(.5), rust: R() < .4, box: { x0: -44, x1: 44, y0: -78, y1: 14 }, anchors: { top: [0, -67], grip: [0, -34] } }; });
  function barrelDraw(c, G, o = {}) {
    const S = skin(o), { lod, fine } = S, w = S('oak'), iron = G.rust && !S.stone && !S.pale ? S('iron').map((h, i) => mix(h, '#a8583a', .16)) : S('iron'), f = G.f, ink = S.line('wood');
    contact(c, S, 58, 0);
    if (S.lw) stroke(c, f.body, ink, S.lw);
    const lid = pathOf(p => p.ellipse(0, f.y(0), f.r(0), f.r(0) * TILT, 0, 0, TAU)); if (S.lw) stroke(c, lid, ink, S.lw);
    staves(c, f, w, rng(G.seed, 212), S, { n: G.n });
    // 右の奥へまわりこむ影と、下の土ぼこり
    clip(c, f.body, () => { c.fillStyle = lin(c, 8, 0, 31, 0, alpha(at(w, 0), 0), alpha(at(w, 0), .42)); c.fillRect(8, -70, 30, 80); c.fillStyle = lin(c, 0, -14, 0, 2, alpha(at(w, 0), 0), alpha(at(w, 0), .5)); c.fillRect(-34, -14, 68, 18); });
    // 焼き印：りんご
    if (lod && !S.burnt && !S.pale) { const [x, y] = f(G.mark, .5); c.save(); c.translate(x, y); c.scale(cos(G.mark), 1); c.scale(1.25, 1.25); c.globalAlpha *= .72; c.strokeStyle = at(w, .3); c.lineWidth = 1.35; c.lineCap = c.lineJoin = 'round'; c.beginPath(); c.moveTo(0, -3.200); c.bezierCurveTo(-6, -5.600, -6.600, 2.600, -2, 5); c.quadraticCurveTo(0, 4.200, 2, 5); c.bezierCurveTo(6.600, 2.600, 6, -5.600, 0, -3.200); c.quadraticCurveTo(-.2, -5.400, .8, -6.800); c.stroke(); c.fillStyle = at(w, .3); c.beginPath(); A.leaf(c, .6, -5.200, -.45, 5, .34); c.fill(); c.restore(); }
    G.hoops.forEach(([a, b], i) => band(c, f, a, b, iron, S, { rivets: 0 })); if (lod) G.hoops.forEach(([a, b], i) => { const t = (a + b) / 2, k = -.62 + ((i * 7 + G.seed) % 5) * .3; [k, k + .13].forEach(q => rivet(c, ...f(q, t, .7), .95, iron)); });
    // 上の面：桶口の厚み、へこんだふた、せん
    { const y = f.y(0), r = f.r(0), R = rng(G.seed, 213); fill(c, lid, lin(c, -r, 0, r, 0, at(w, 4.7), at(w, 4), at(w, 3))); if (lod) for (let i = 0; i < 26; i++) { const a = i / 26 * TAU + G.spin; line(c, [[cos(a) * r * .87, y + sin(a) * r * .87 * TILT], [cos(a) * r, y + sin(a) * r * TILT]], alpha(at(w, 1.2), .7), .6); }
      el(c, 0, y + .5, r * .87, r * .87 * TILT - .2, at(w, .6)); const deep = pathOf(p => p.ellipse(0, y + 1.5, r * .85, r * .85 * TILT - .9, 0, 0, TAU)); clip(c, deep, () => { const n = 5; c.save(); c.translate(0, y + 1.4); c.scale(1, TILT); c.rotate(G.spin); for (let i = 0; i < n; i++) plank(c, quad([[-r, lerp(-r, r, i / n) + .5], [r, lerp(-r, r, i / n) + .5], [r, lerp(-r, r, (i + 1) / n) - .5], [-r, lerp(-r, r, (i + 1) / n) - .5]]), w, R, { v: 3.7 + R.pm(.35), lod: min(lod, 1), edge: 0, round: .1, knot: 0 }); c.restore(); c.fillStyle = lin(c, 0, y - r * TILT, 0, y + 2, alpha(at(w, 0), .6), alpha(at(w, 0), 0)); c.fillRect(-r, y - 8, r * 2, 10); });
      if (lod) { el(c, 7, y + 1.8, 3, 1.4, at(w, .8)); el(c, 7, y + .9, 2.7, 1.2, at(w, 2.6)); el(c, 6.6, y + .5, 1.8, .7, at(w, 4.3)); c.strokeStyle = alpha(at(w, 5), .9); c.lineWidth = .8; c.beginPath(); c.ellipse(0, y, r - .5, (r - .5) * TILT, 0, PI * .12, PI * .95); c.stroke(); } }
    if (S.hurt) { const R = rng(G.seed, 214); crack(c, R, ...f(.42, .16), ...f(.16, .84), 3.4, w); if (!S.stone && !S.ice) { c.fillStyle = alpha('#e8a544', .75); c.beginPath(); c.moveTo(...f(.2, .72)); c.quadraticCurveTo(8, -6, 9, 3); c.lineTo(3, 3.4); c.quadraticCurveTo(4, -8, ...f(.2, .72)); c.fill(); el(c, 8, 4, 15, 2.6, alpha('#d98f36', .55)); } splinters(c, R, 34, w, ink); }
    if (S.ice) { const r = f.r(0), y = f.y(0); frost(c, rng(G.seed, 215), [[-r + 1, y + 3, r - 2, y + 4.500]], [[-f.r(.12), f.y(.13) + 1, f.r(.12), f.y(.13) + 1.5]], .9); }
    if (S.wet && lod) sheen(c, [[-19, -48, 18, 1.2], [-12, -44, 10], [6, -50, 13], [-8, -61, 9, .8, .1]]);
  }
  A.kinds.barrel = { id: 'barrel', name: '樽', crafted: true, size: [64, 70], shape: barrelShape, draw: barrelDraw, box: G => G.box, seeds: [1, 2, 3, 4, 5, 6] };

  // ===== 樽の山 ===== 六つの樽を板で3段に。綱が1本かけてある
  const STACK = [[-52, 0], [0, 0], [52, 0], [-26, -58], [26, -58], [0, -116]];
  const pileShape = memo(seed => { const R = rng(seed, 221); return { seed, list: STACK.map(([x, y], i) => ({ x: x + R.pm(1.2), y, no: seed * 7 + i * 5 + 1, flip: R() < .5 ? -1 : 1, d: i < 3 ? 0 : 1 })), box: { x0: -94, x1: 94, y0: -194, y1: 14 }, anchors: { top: [0, -182], grip: [0, -90] } }; });
  function pileDraw(c, G, o = {}) {
    const S = skin(o), w = S('grey'), rope = S('rope'), ink = S.line('wood'), R = rng(G.seed, 222), one = { ...o, up: true };
    contact(c, S, 176, 0);
    const row = list => list.forEach(b => { c.save(); c.translate(b.x, b.y); c.scale(.93 * b.flip, .93); barrelDraw(c, barrelShape(b.no), one); c.restore(); });
    const deck = (x0, x1, y, ov) => { const q = quad([[x0, y - 3.2], [x1, y - 3.2], [x1, y + 1.6], [x0, y + 1.6]]), top = quad([[x0 + 3, y - 9], [x1 - 3, y - 9], [x1, y - 3.2], [x0, y - 3.2]]); c.fillStyle = alpha('#1a1024', .5); c.fillRect(x0 + 4, y + 1.6, x1 - x0 - 8, 4.5); if (S.lw) { stroke(c, rim(q), ink, S.lw * .8); stroke(c, rim(top), ink, S.lw * .8); } plank(c, top, w, R, { v: 3.9, lod: S.lod }); plank(c, q, w, R, { v: 2.7, lod: S.lod }); };
    row(G.list.slice(0, 3)); deck(-62, 62, -57, 1); row(G.list.slice(3, 5)); deck(-35, 35, -115, 1); row(G.list.slice(5));
    // 綱：上の樽から左右へかけ、右の端は切れて垂れている
    const cord = q => { line(c, q.map(p => [p[0] + 1.2, p[1] + 1.8]), alpha('#1a1024', .4), 4.4, true); if (S.lod) line(c, q, S.line('wood'), 4.6, true); line(c, q, at(rope, 2.6), 3.2, true); line(c, q.map(p => [p[0] - .5, p[1] - .6]), at(rope, 4), 1.2, true); if (S.lod) twist(c, q, at(rope, 1)); };
    cord([[-86, -34], [-70, -52], [-56, -92], [-31, -142], [-24, -158]]); cord([[24, -158], [33, -140], [52, -100], [66, -84], [69, -62], [66, -49]]);
    if (S.lod) { c.strokeStyle = at(rope, 3.6); c.lineWidth = .9; c.lineCap = 'round'; c.beginPath(); for (let i = -2; i < 3; i++) { c.moveTo(66, -50); c.quadraticCurveTo(66 + i, -46, 66 + i * 2.1, -42 - abs(i)); } c.stroke(); }
    hoop(c, 0, -160.5, -157, 25.8, 26.4, rope, { how: 'matte', lod: S.lod, line: S.line('wood'), lw: 1 });
  }
  // 縄のより目
  function twist(c, q, col) { c.strokeStyle = col; c.lineWidth = .7; c.beginPath(); for (let i = 0; i < q.length - 1; i++) { const [x0, y0] = q[i], [x1, y1] = q[i + 1], l = hypot(x1 - x0, y1 - y0), n = max(1, round(l / 3)), nx = -(y1 - y0) / l, ny = (x1 - x0) / l; for (let j = 0; j < n; j++) { const u = (j + .5) / n, x = lerp(x0, x1, u), y = lerp(y0, y1, u); c.moveTo(x + nx * 1.4 - ny * .9, y + ny * 1.4 + nx * .9); c.lineTo(x - nx * 1.4 + ny * .9, y - ny * 1.4 - nx * .9); } } c.stroke(); }
  A.parts.twist = twist;
  A.kinds.barrels = { id: 'barrels', name: '樽の山', crafted: true, size: [170, 176], shape: pileShape, draw: pileDraw, box: G => G.box, seeds: [1, 2, 3] };

  // ===== 七つめの いす =====
  const chairShape = memo(seed => { const R = rng(seed, 231); return { seed, yaw: (seed % 2 ? -1 : 1) * R.in(.3, .38), box: { x0: -42, x1: 42, y0: -116, y1: 14 }, anchors: { top: [0, -106], seat: [0, -48] } }; });
  function chairDraw(c, G, o = {}) {
    const S = skin(o), { lod, fine } = S, w = S('walnut'), v = S('velvet'), g = S('brass'), ink = S.line('wood'), f = camera(G.yaw, 0, -4), R = rng(G.seed, 232), W = 21, D = 18, H = 43;
    if (!S.up) { contact(c, S, 60, -1, 0, 6.5); [[-W, D], [W, D], [-W + 2, -D], [W - 2, -D]].forEach(([x, z]) => { const [a, b] = f(x, 0, z); el(c, a, b + .6, 5.6, 1.7, '#241c3480'); }); }
    const box = (x0, x1, y0, y1, z0, z1, d = 0) => { const B = solid(f, x0, x1, y0, y1, z0, z1), q = [B.top, B.side, B.front], lv = [f.lit(0, 1, 0), f.lit(B.right ? 1 : -1, 0, 0), f.lit(0, 0, 1)]; if (S.lw) q.forEach(p => stroke(c, rim(p), ink, S.lw * .92)); q.forEach((p, i) => { const long = i === 0 ? abs(x1 - x0) > abs(z1 - z0) : i === 1 ? abs(z1 - z0) > abs(y1 - y0) : abs(x1 - x0) > abs(y1 - y0); plank(c, long ? p : cross(p), w, R, { v: lv[i] + d, lod, round: .3, knot: 0 }); }); return B; };
    // 後ろの脚と横木
    box(-W + .5, -W + 4.5, 0, H, -D - 2, -D + 2, -.7); box(W - 4.5, W - .5, 0, H, -D - 2, -D + 2, -.7); box(-W + 3, W - 3, 13, 16.500, -D - 1, -D + 1, -.8);
    [-1, 1].forEach(s => box(s * W - 1.500, s * W + 1.500, 11, 14, -D, D, -.5));
    // 背もたれ。少し後ろへ倒れた面に描く
    const tilt = .13, z = y => -D - (y - H) * tilt; c.save(); { const [x0, y0] = f(0, H, z(H)), [x1, y1] = f(0, H + 60, z(H + 60)); c.transform(f.k, -f.s * TILT, (x1 - x0) / 60, (y1 - y0) / 60, x0, y0); backrest(c, S, R, w, v, g, ink); } c.restore();
    // 前の横木、前脚（ろくろ仕上げ）
    box(-W + 2, W - 2, 17, 21, D - 1.500, D + 1.500, -.2);
    [-1, 1].forEach(s => leg(c, S, w, g, ...f(s * (W - .5), 0, D), H));
    // 座枠と座ぶとん
    const seat = box(-W - 3, W + 3, H - 7, H, -D - 1.500, D + 3); if (lod) { const q = seat.front; line(c, [q(.1, .72), q(.9, .72)], alpha(at(w, .8), .8), .8); line(c, [q(.1, .86), q(.9, .86)], alpha(at(w, 4.4), .7), .6); }
    cushion(c, S, f, v, g, W, D, H, R);
    if (S.hurt) { crack(c, rng(G.seed, 233), ...seat.front(.7, 0), ...seat.front(.55, 1), 2.4, w); const [a, b] = f(W, 30, D); crack(c, rng(G.seed, 234), a - 4, b, a + 4, b + 9, 2.2, w); }
    if (S.ice) { const q = seat.front, a = q(0, 1), b = q(1, 1), t0 = f(-W, H + 57, z(H + 57)), t1 = f(W, H + 57, z(H + 57)); frost(c, rng(G.seed, 235), [[t0[0] + 3, t0[1] - 3, t1[0] - 3, t1[1] - 3]], [[a[0], a[1], b[0], b[1]]], .8); }
    if (S.wet && lod) sheen(c, [[...f(-W, 92, z(92)), 20], [...f(W - 3, 90, z(90)), 12], [...f(-10, H + 6, D), 9, .8, .1]]);
  }
  // 座標は面の上。y が上、x は中央が0
  function backrest(c, S, R, w, v, g, ink) {
    const { lod, fine } = S, H = 57, W = 20, frame = pathOf(p => { p.moveTo(-W, 0); p.lineTo(-W - 1, H - 13); p.bezierCurveTo(-W - 1, H - 4, -13, H - 5, -9, H - 1.500); p.bezierCurveTo(-5, H + 2.500, 5, H + 2.500, 9, H - 1.500); p.bezierCurveTo(13, H - 5, W + 1, H - 4, W + 1, H - 13); p.lineTo(W, 0); p.closePath(); }), pad = pathOf(p => { p.moveTo(-14, 7); p.lineTo(-14.500, H - 17); p.bezierCurveTo(-14, H - 10, -9, H - 11, -6, H - 8); p.bezierCurveTo(-3, H - 5.500, 3, H - 5.500, 6, H - 8); p.bezierCurveTo(9, H - 11, 14, H - 10, 14.500, H - 17); p.lineTo(14, 7); p.closePath(); });
    // 柱の頭の飾り玉
    [-1, 1].forEach(s => { const x = s * (W - 2.200), y = H - 4; if (S.lw) { el(c, x, y + 3.500, 3.700, 3.900, ink); } el(c, x, y + 3.500, 2.700, 2.900, at(g, s < 0 ? 3.600 : 2.900)); el(c, x - .8, y + 4.300, 1, 1, at(g, 5)); });
    if (S.lw) stroke(c, frame, ink, S.lw); fill(c, frame, lin(c, -W, H, W, 0, at(w, 4), at(w, 3), at(w, 1.900)));
    clip(c, frame, () => { if (!lod) return; const up = quad([[-W - 1, H], [-W - 1, 0], [-14, 0], [-14, H]]), dn = quad([[14, H], [14, 0], [W + 1, 0], [W + 1, H]]); plank(c, up, w, R, { v: 3.500, lod, knot: 0, edge: 0 }); plank(c, dn, w, R, { v: 2.300, lod, knot: 0, edge: 0 }); plank(c, quad([[-W, H + 3], [W, H + 3], [W, H - 12], [-W, H - 12]]), w, R, { v: 3.900, lod, knot: 0, edge: 0 }); plank(c, quad([[-W, 8], [W, 8], [W, 0], [-W, 0]]), w, R, { v: 2.200, lod, knot: 0, edge: 0 }); });
    if (lod) { c.save(); clip(c, frame, () => { c.save(); c.translate(1, -1); stroke(c, frame, alpha(at(w, 5), .75), 1.500); c.restore(); }); c.restore(); }
    // 張り地。中央がふくらむ
    c.save(); c.translate(.5, -.8); stroke(c, pad, alpha(at(w, 0), .8), 3); c.restore(); stroke(c, pad, at(g, 2.400), 2.200); if (lod) { c.save(); c.translate(-.3, .4); stroke(c, pad, at(g, 4.200), .8); c.restore(); }
    c.fillStyle = (() => { const q = c.createRadialGradient(-5, H * .66, 2, 0, H * .5, 32); q.addColorStop(0, at(v, 3.300)); q.addColorStop(.5, at(v, 2.200)); q.addColorStop(1, at(v, .8)); return q; })(); c.fill(pad);
    if (fine) clip(c, pad, () => { c.strokeStyle = alpha(at(v, 0), .3); c.lineWidth = .5; c.beginPath(); for (let i = -6; i < 12; i++) { c.moveTo(-16, i * 6); c.lineTo(16, i * 6 + 20); c.moveTo(16, i * 6); c.lineTo(-16, i * 6 + 20); } c.stroke(); });
    if (lod) for (let i = 0; i < 7; i++) { const a = (i - 3) * .3; rivet(c, sin(a) * 15.500, H - 13 + cos(a) * 10 - abs(i - 3) * .6, .95, g); } // 上の横木に七つの鋲
    c.save(); c.scale(1, -1); M.crest(c, S, 0, -H * .47, .98); c.restore();
  }
  function leg(c, S, w, g, x, y, H) {
    const p = [[-H + 6, 3.700], [-H + 11, 3.700], [-H + 12.500, 2.300], [-H + 14.500, 3.300], [-H + 17, 2.200], [-H + 24, 3.400], [-9, 2.200], [-7.200, 3.200], [-5.500, 2.300], [-1.500, 3.300], [-.4, 2.900]].map(([a, r]) => [y + a, r]), body = lathe(p, x, .3);
    if (S.lw) stroke(c, body, S.line('wood'), S.lw); c.fillStyle = barrelLight(c, x - 3.700, x + 3.700, w, 'gloss'); c.fill(body);
    if (S.lod) { [-H + 13.200, -8, -5.800].forEach(k => line(c, [[x - 2.400, y + k], [x, y + k + .8], [x + 2.400, y + k]], alpha(at(w, .3), .8), .7, true)); }
  }
  function cushion(c, S, f, v, g, W, D, H, R) {
    const P = [[-W - .5, -D + 1], [W + .5, -D + 1], [W + 1.500, D + 1], [-W - 1.500, D + 1]].map(([x, z]) => f(x, H, z)), [a, b, d, e] = P, puff = pathOf(p => { p.moveTo(e[0], e[1]); p.bezierCurveTo(e[0] - 2.500, e[1] - 5, a[0] - 2, a[1] - 2, a[0] + 1, a[1] - 4); p.quadraticCurveTo((a[0] + b[0]) / 2, (a[1] + b[1]) / 2 - 7.500, b[0] - 1, b[1] - 4); p.bezierCurveTo(b[0] + 2, b[1] - 2, d[0] + 2.500, d[1] - 5, d[0], d[1]); p.quadraticCurveTo((d[0] + e[0]) / 2, (d[1] + e[1]) / 2 + 2, e[0], e[1]); p.closePath(); });
    if (S.lw) stroke(c, puff, S.line('wood'), S.lw * .9); c.fillStyle = lin(c, 0, a[1] - 7, 0, max(d[1], e[1]) + 2, at(v, 3.700), at(v, 2.700), at(v, 1)); c.fill(puff);
    clip(c, puff, () => { const m = [(a[0] + d[0]) / 2 - 7, (a[1] + d[1]) / 2 - 5], q = c.createRadialGradient(m[0], m[1], 1, m[0], m[1], 22); q.addColorStop(0, alpha(at(v, 4.600), .7)); q.addColorStop(1, alpha(at(v, 4.600), 0)); c.save(); c.fillStyle = q; c.fillRect(-60, -100, 120, 100); c.restore(); });
    if (S.lod) { line(c, [[e[0], e[1] - 1.300], [(d[0] + e[0]) / 2, (d[1] + e[1]) / 2 + .6], [d[0], d[1] - 1.300]], at(g, 2), 1.600, true); line(c, [[e[0], e[1] - 1.700], [(d[0] + e[0]) / 2, (d[1] + e[1]) / 2 + .2], [d[0], d[1] - 1.700]], at(g, 4), .7, true); line(c, [[a[0] + 6, a[1] - 5.500], [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2 - 6.500]], alpha(at(v, 5), .6), .8, true); }
  }
  A.kinds.chair = { id: 'chair', name: '七つめの いす', crafted: true, size: [60, 106], shape: chairShape, draw: chairDraw, box: G => G.box, seeds: [1, 2] };
})(ObjectArt);
;

/* ==== object-art-phase3-0-d/art/town.js ==== */
/* 町と街道の構造物：井戸、街灯、道しるべ、カボチャの荷車。
   登録寸法は本編と同じ。大きさは配置倍率(k)で変える（街灯1.66、ほか1.34）。 */
(A => {
  'use strict';
  const { rng, clamp, lerp, mix, alpha, ramp, pathOf, fill, stroke, clip, sliver, smooth, TAU, memo } = A, M = A.matter, { skin, el, line, shape, curve, at, lin, quad, part, cross, rim, plank, camera, solid, TILT, barrelLight, lathe, hoop, rivet, plate, contact, weeds, crack, frost, sheen, write } = M;
  const { sin, cos, PI, max, min, hypot, sqrt, floor, round, abs, pow } = Math;

  /* 切り石を1つ。q は角の4点。角を落とし、上の縁に照り、下の縁に影 */
  function ashlar(c, q, cols, v, R, S) {
    const j = .5, p = q.map(([x, y]) => [x + R.pm(j), y + R.pm(j)]), n = p.length, r = .2, pts = []; for (let i = 0; i < n; i++) { const a = p[(i + n - 1) % n], b = p[i], d = p[(i + 1) % n]; pts.push([lerp(b[0], a[0], r), lerp(b[1], a[1], r)], [lerp(b[0], d[0], r), lerp(b[1], d[1], r)]); }
    const k = pathOf(g => { pts.forEach((t, i) => { if (!i) g.moveTo(...t); else if (i % 2) g.quadraticCurveTo(...p[(i - 1) / 2], ...t); else g.lineTo(...t); }); g.closePath(); }), y0 = min(...p.map(t => t[1])), y1 = max(...p.map(t => t[1])), x0 = min(...p.map(t => t[0])), x1 = max(...p.map(t => t[0]));
    c.fillStyle = lin(c, x0, y0, lerp(x0, x1, .3), y1, at(cols, v + .7), at(cols, v), at(cols, v - .7)); c.fill(k);
    if (!S.lod) return; clip(c, k, () => {
      c.save(); c.translate(.7, .9); stroke(c, k, alpha(at(cols, v + 1.7), .75), 1); c.restore(); c.save(); c.translate(-.8, -1); stroke(c, k, alpha(at(cols, v - 1.7), .6), 1.300); c.restore();
      if (S.fine) { c.fillStyle = alpha(at(cols, v - 1.200), .5); c.beginPath(); for (let i = 0; i < 3; i++) { const x = R.in(x0, x1), y = R.in(y0, y1); sliver(c, x, y, x + R.in(2, 5), y + R.pm(1.2), .5); } c.fill(); c.fillStyle = alpha(at(cols, v + 1.200), .6); c.beginPath(); for (let i = 0; i < 4; i++) { const x = R.in(x0, x1), y = R.in(y0, y1), s = R.in(.25, .55); c.moveTo(x + s, y); c.arc(x, y, s, 0, TAU); } c.fill(); if (R() < .16) { const x = R() < .5 ? x0 : x1, y = R.in(y0, y1); el(c, x, y, 2.4, 1.7, alpha(at(cols, v - 1.3), .7)); } }
    });
  }
  A.parts.ashlar = ashlar;

  // ===== 井戸 =====
  const wellShape = memo(seed => { const R = rng(seed, 301); return { seed, yaw: seed % 2 ? .27 : -.27, box: { x0: -78, x1: 78, y0: -178, y1: 18 }, anchors: { top: [0, -166], water: [0, -48], bucket: [6, -74] }, moss: R.pick([-1, 1]) }; });
  const RIM = { x: 0, y: -51, r: 53 }; // 井桁の上の輪
  function wellDraw(c, G, o = {}) {
    const S = skin(o), { lod, fine } = S, st = S('stone'), w = S('oak'), iron = S('iron'), rope = S('rope'), ink = S.line('stone'), wi = S.line('wood'), f = camera(G.yaw, 0, RIM.y + 0), drum = A.parts.drum({ y0: -48, y1: -12.500, r0: 50, r1: 52, belly: .6 });
    contact(c, S, 128, -.5, 0, 9); weeds(c, S, rng(G.seed, 302), [[-52, 2], [-44, 6], [47, 4], [54, 0], [20, 9]], 9);
    if (S.lw) stroke(c, drum.body, ink, S.lw);
    // 胴：4段の切り石。段ごとに目地をずらす
    { const R = rng(G.seed, 303), rows = 4; fill(c, drum.body, at(st, .7)); clip(c, drum.body, () => { for (let r = 0; r < rows; r++) { const n = 7 + (r % 2), t0 = r / rows + .012, t1 = (r + 1) / rows - .012, off = (r % 2 ? .5 : 0) + R.pm(.12); for (let i = -1; i <= n; i++) { const a0 = clamp(-PI / 2 + (i + off + R.pm(.08)) / n * PI + .012, -PI / 2, PI / 2), a1 = clamp(-PI / 2 + (i + 1 + off) / n * PI - .012, -PI / 2, PI / 2); if (a1 - a0 < .05) continue; const m = (a0 + a1) / 2, q = [drum(a0, t0), drum(m, t0), drum(a1, t0), drum(a1, t1), drum(m, t1), drum(a0, t1)], tint = R(), cols = tint < .18 ? st.map(h => mix(h, '#a98a78', .22)) : tint > .82 ? st.map(h => mix(h, '#6f86a8', .2)) : st; ashlar(c, q, cols, 2.700 - sin(m) * 1.350 + cos(m) * .35 + R.pm(.35) - r * .12, R, S); } }
      c.fillStyle = lin(c, 0, -46, 0, -34, alpha(at(st, 0), .75), alpha(at(st, 0), 0)); c.fillRect(-60, -50, 120, 28); c.fillStyle = lin(c, 0, -10, 0, 3, alpha(at(st, 0), 0), alpha(at(st, 0), .6)); c.fillRect(-60, -10, 120, 16); }); }
    if (lod && !S.pale && !S.burnt) { const R = rng(G.seed, 304), mc = S('moss'); for (let i = 0; i < 4; i++) { const a = G.moss * R.in(.25, 1.25), [x, y] = drum(a, R.in(.72, .98)); A.moss(c, R, x, y, R.in(6, 11), R.in(2.500, 4.500), lod, mc, .4); } }
    // 井桁の輪：天端の石。外の側面 → 天端
    const { y, r } = RIM, ring = (rr, dy = 0) => pathOf(p => p.ellipse(0, y + dy, rr, rr * TILT, 0, 0, TAU)), lip = A.parts.drum({ y0: y, y1: y + 6.500, r0: r + 1.500, r1: r + .8 });
    if (S.lw) { stroke(c, lip.body, ink, S.lw); stroke(c, ring(r + 1.500), ink, S.lw); }
    { const R = rng(G.seed, 305), n = 8; fill(c, lip.body, at(st, .8)); for (let i = 0; i < n; i++) { const a0 = -PI / 2 + i / n * PI + .012, a1 = -PI / 2 + (i + 1) / n * PI - .012, m = (a0 + a1) / 2; ashlar(c, [lip(a0, 0), lip(m, 0), lip(a1, 0), lip(a1, 1), lip(m, 1), lip(a0, 1)], st, 3.300 - sin(m) * 1.300 + R.pm(.2), R, S); }
      fill(c, ring(r + 1.500), lin(c, -r, 0, r, 0, at(st, 4.900), at(st, 4.300), at(st, 3.400))); if (lod) { for (let i = 0; i < 16; i++) { const a = (i + .5) / 16 * TAU, k = 41 / r; line(c, [[cos(a) * r * k, y + sin(a) * r * k * TILT], [cos(a) * (r + 1), y + sin(a) * (r + 1) * TILT]], alpha(at(st, 1), .75), .9); line(c, [[cos(a) * r * k + 1, y + sin(a) * r * k * TILT + .3], [cos(a) * (r + 1) + 1, y + sin(a) * (r + 1) * TILT + .3]], alpha(at(st, 5), .6), .6); } c.strokeStyle = alpha(at(st, 5), .9); c.lineWidth = .9; c.beginPath(); c.ellipse(0, y, r + .8, (r + .8) * TILT, 0, .15, PI * .98); c.stroke(); } }
    // 井戸の内側
    const hole = ring(41, .4); stroke(c, hole, at(st, .4), 1.200);
    clip(c, hole, () => {
      const dark = S.stone ? at(st, .2) : '#171430'; c.fillStyle = lin(c, 0, y - 11, 0, y + 12, mix(at(st, 1.400), dark, .35), dark); c.fillRect(-45, y - 14, 90, 30);
      if (lod) { const R = rng(G.seed, 306); for (let k = 0; k < 3; k++) { const yy = y - 6.500 + k * 3.600; c.strokeStyle = alpha(at(st, 3 - k * .8), .5); c.lineWidth = .7; c.beginPath(); c.ellipse(0, yy + 6, 40.500, 10.500, 0, PI * 1.03, PI * 1.97); c.stroke(); for (let i = 0; i < 7; i++) { const a = PI * (1.1 + .8 * (i + (k % 2 ? .5 : 0) + R.pm(.1)) / 7), x = cos(a) * 40, yv = yy + 6 + sin(a) * 10.500; line(c, [[x, yv], [x, yv + 3.200]], alpha(at(st, 2.400 - k * .7), .5), .7); } } }
      water(c, S, G, st);
      const g = lin(c, -41, 0, 41, 0, '#0c0a2099', '#0c0a2000', '#0c0a2000'); c.fillStyle = g; c.fillRect(-45, y - 14, 90, 30);
    });
    const F = frame(c, S, G, w, iron, rope, wi);
    if (S.ice) { const R = rng(G.seed, 307); frost(c, R, [[-r, y + 1, -r * .35, y + r * TILT * .94], [-r * .3, y + r * TILT * .95, r * .4, y + r * TILT * .92], [r * .45, y + r * TILT * .9, r, y + 1]], [[-r, y + 7, -r * .5, y + 7 + r * TILT * .86], [-r * .1, y + 7 + r * TILT, r * .8, y + 7 + r * TILT * .6]], 1); frost(c, R, F.ridge, F.eave, 1.100); }
  }
  // 水面。素材の側では止まった姿を描き、きらめきは live で足す
  const LEVEL = RIM.y + 3.300;
  function water(c, S, G, st) {
    const y = LEVEL, wt = S('water'), disc = pathOf(p => p.ellipse(0, y, 39, 8.700, 0, 0, TAU));
    if (S.empty || S.pale || S.burnt) { // 底まで乾いている
      const so = S('soil'); el(c, 0, y + 3, 33, 6.500, at(so, S.pale ? 2.5 : .5)); if (S.lod) { const R = rng(G.seed, 311); for (let i = 0; i < 7; i++) line(c, [[R.pm(22), y + 3 + R.pm(3)], [R.pm(22), y + 3 + R.pm(3)]], alpha(at(so, 2.200), .55), .6); el(c, 0, y - 2, 40, 9, null, alpha(at(st, 2.600), .45), 1); [[-14, 3.500, 3], [9, 5, 2.400], [17, 2.500, 1.900]].forEach(([x, d, r]) => { el(c, x, y + d, r, r * .5, at(st, 1.500)); el(c, x - r * .2, y + d - r * .2, r * .5, r * .2, at(st, 3)); }); } return; }
    if (S.ice) { fill(c, disc, lin(c, -34, y - 8, 30, y + 9, '#f2feff', '#c4ebf6', '#7fbfe0', '#a9def0')); if (S.lod) { const R = rng(G.seed, 312); line(c, [[-20, y - 4], [-6, y], [4, y - 3], [18, y + 3], [31, y + 1]], '#ffffff', 1.100); line(c, [[-6, y], [-12, y + 6], [-22, y + 5]], '#ffffffd0', .9); line(c, [[4, y - 3], [8, y - 7]], '#ffffffc0', .8); c.fillStyle = '#ffffff90'; c.beginPath(); sliver(c, -28, y - 1, -10, y - 5, 1.200); sliver(c, 6, y + 6, 22, y + 5, 1); c.fill(); for (let i = 0; i < 7; i++) { const a = R() * TAU; el(c, cos(a) * 32, y + sin(a) * 6.500, 2.500, 1, '#ffffffc0'); } } return; }
    fill(c, disc, lin(c, 0, y - 9, 0, y + 9, at(wt, 1), at(wt, 1.900), at(wt, 3), at(wt, 2.200)));
    if (!S.lod) return; clip(c, disc, () => { // 屋根と空の映りこみ
      c.fillStyle = alpha(S('tile')[2], .45); c.beginPath(); c.moveTo(-26, y - 9); c.lineTo(24, y - 9); c.lineTo(15, y - 1); c.lineTo(-15, y - .4); c.closePath(); c.fill(); c.fillStyle = alpha(at(wt, 4), .55); c.beginPath(); c.ellipse(-20, y + 4.500, 13, 2.200, .05, 0, TAU); c.ellipse(17, y + 4.800, 15, 2, -.05, 0, TAU); c.fill();
      c.fillStyle = alpha(at(wt, 5), .9); c.beginPath(); sliver(c, -32, y + 2, -16, y + 3.600, .9); sliver(c, -12, y + 6.500, 6, y + 7, .8); sliver(c, 14, y + 3, 30, y + 1.500, .8); c.fill(); });
  }
  // 柱、巻き上げ、屋根。f の原点は井桁の上の輪の中心
  function frame(c, S, G, w, iron, rope, ink) {
    const { lod, fine } = S, f = camera(G.yaw, 0, RIM.y), R = rng(G.seed, 321), lw = S.lw, X = 44, tile = S('tile');
    const box = (x0, x1, y0, y1, z0, z1, d = 0, cols = w) => { const B = solid(f, x0, x1, y0, y1, z0, z1), q = [B.top, B.side, B.front], lv = [f.lit(0, 1, 0), f.lit(B.right ? 1 : -1, 0, 0), f.lit(0, 0, 1)], wide = abs(x1 - x0) > abs(y1 - y0); if (lw) q.forEach(p => stroke(c, rim(p), ink, lw)); q.forEach((p, i) => plank(c, wide || i === 0 ? p : cross(p), cols, R, { v: lv[i] + d, lod, round: .3, knot: .25 })); return B; };
    const far = G.yaw > 0 ? 1 : -1;
    // 奥の柱 → 軸と桶 → 手前の柱 → 屋根
    const post = s => { box(s * X - 3.700, s * X + 3.700, -2, 78, -3.500, 3.500); if (lod) { const B = solid(f, s * X - 4.300, s * X + 4.300, 3, 8, -4, 4); [B.side, B.front].forEach((q, i) => plate(c, q, iron, { v: i ? 2.600 : 2, lod, ink: alpha(S.line('metal'), .8), rivets: [[.5, .5]] })); } };
    post(far); if (!S.burnt || lod) box(-X, X, 70, 76, -2.500, 2.500, -.3);
    // 巻き上げ軸：縄を巻いた丸太と、右のはずみ車
    const D = 52, [ax, ay] = f(-X, D, 0), [bx, by] = f(X, D, 0), rod = (u0, u1, r, cols, how) => { const a = [lerp(ax, bx, u0), lerp(ay, by, u0)], b = [lerp(ax, bx, u1), lerp(ay, by, u1)], p = shape([[a[0], a[1] - r], [b[0], b[1] - r], [b[0], b[1] + r], [a[0], a[1] + r]]); if (lw) { stroke(c, p, ink, lw); el(c, b[0], b[1], r * .3, r, ink, ink, lw * .7); } const g = lin(c, 0, a[1] - r, 0, a[1] + r, at(cols, 3), at(cols, 4.400), at(cols, 2.700), at(cols, 1)); el(c, a[0], a[1], r * .3, r, at(cols, 2)); c.fillStyle = g; c.fill(p); el(c, b[0], b[1], r * .3, r, at(cols, 3)); return { a, b, p, r }; };
    rod(.02, .98, 1.900, iron); const wind = rod(.17, .83, 5.200, w);
    if (lod) { clip(c, wind.p, () => { for (let i = 0; i < 4; i++) line(c, [[wind.a[0], wind.a[1] - 4 + i * 2.600], [wind.b[0], wind.b[1] - 4 + i * 2.600]], alpha(at(w, .8), .5), .6); }); }
    { const a = lerp(ax, bx, .36), b = lerp(ax, bx, .66), n = 9; for (let i = 0; i < n; i++) { const x = lerp(a, b, i / (n - 1)), yy = lerp(ay, by, .36 + .3 * i / (n - 1)); line(c, [[x - 1, yy - 6], [x + .7, yy], [x - .3, yy + 6]], S.line('wood'), 3.600, true); line(c, [[x - 1, yy - 5.800], [x + .7, yy], [x - .3, yy + 5.800]], at(rope, 3.500 - i * .12), 2.300, true); if (lod) line(c, [[x - 1.300, yy - 5], [x + .1, yy - 1.500]], at(rope, 4.800), .8, true); } }
    // 縄と桶
    const px = lerp(ax, bx, .56), py = lerp(ay, by, .56), hang = RIM.y - 17;
    line(c, [[px, py + 5], [px, hang]], S.line('wood'), 2.800); line(c, [[px, py + 5], [px, hang]], at(rope, 3.200), 1.600); if (lod) { c.strokeStyle = at(rope, 1.200); c.lineWidth = .6; c.beginPath(); for (let yy = py + 7; yy < hang; yy += 2.200) { c.moveTo(px - .8, yy); c.lineTo(px + .8, yy + 1.100); } c.stroke(); }
    bucket(c, S, px, hang + 16.500, R, w, iron);
    // 手回しの柄
    { const s = G.yaw > 0 ? 1 : 1, [hx, hy] = f(X + 9, D, 0), bend = [[bx, by], [hx, hy], [hx + 3.500, hy + 13], [hx + 11, hy + 13.500]]; void s; line(c, bend, S.line('metal'), 5); line(c, bend, at(iron, 2.300), 2.700); if (lod) line(c, bend.map(p => [p[0] - .5, p[1] - .6]), at(iron, 4.300), .8); const q = shape([[hx + 5.500, hy + 10.700], [hx + 14.500, hy + 11.200], [hx + 14.500, hy + 16.200], [hx + 5.500, hy + 15.700]]); if (lw) stroke(c, q, ink, lw * .9); fill(c, q, lin(c, 0, hy + 10, 0, hy + 17, at(w, 4.200), at(w, 3), at(w, 1.500))); }
    post(-far);
    return roof(c, S, G, f, R, w, tile, ink);
  }
  function bucket(c, S, x, y, R, w, iron) {
    const f = A.parts.drum({ y0: y - 15, y1: y - 2.500, r0: 9.200, r1: 7.400, x, sag: .26 }), ink = S.line('wood'); c.strokeStyle = S.line('metal'); c.lineWidth = 2.600; c.beginPath(); c.moveTo(x - 8.800, y - 14.500); c.quadraticCurveTo(x - 7, y - 24, x, y - 24.500); c.quadraticCurveTo(x + 7, y - 24, x + 8.800, y - 14.500); c.stroke(); c.strokeStyle = at(iron, 3); c.lineWidth = 1.200; c.stroke();
    const lid = pathOf(p => p.ellipse(x, y - 15, 9.200, 2.400, 0, 0, TAU)); if (S.lw) { stroke(c, f.body, ink, S.lw); stroke(c, lid, ink, S.lw); } A.parts.staves(c, f, w, R, S, { n: 5 }); fill(c, lid, at(w, 4)); el(c, x, y - 14.800, 7.900, 1.800, at(w, .4)); if (!S.empty && !S.burnt && !S.pale) el(c, x, y - 14.300, 7, 1.300, at(S('water'), S.ice ? 4.500 : 2.700)); A.parts.band(c, f, .16, .34, iron, S, { shade: .35 }); A.parts.band(c, f, .72, .88, iron, S, { shade: .35 });
  }
  // 屋根：手前の面に平瓦を4段。妻の三角には板、棟に丸瓦
  function roof(c, S, G, f, R, w, tile, ink) {
    const { lod, fine } = S, X = 61, X2 = 58, Y0 = 72, Y1 = 109, Z = 32, s = G.yaw < 0 ? 1 : -1, lw = S.lw, gable = [f(s * X2, Y0 + 1, Z - 1), f(s * X2, Y1 - 1, 0), f(s * X2, Y0 + 1, -Z + 1)], slope = quad([f(-X2, Y1, 0), f(X2, Y1, 0), f(X, Y0, Z), f(-X, Y0, Z)]);
    // 軒が井戸の上へ落とす影は、柱の上のほうにだけ見える
    if (lw) { stroke(c, shape(gable), ink, lw); } c.fillStyle = at(w, .8); c.fill(shape(gable)); clip(c, shape(gable), () => { const g = quad([f(s * X2, Y1, -Z), f(s * X2, Y1, Z), f(s * X2, Y0, Z), f(s * X2, Y0, -Z)]), v = f.lit(s, 0, 0); for (let i = 0; i < 6; i++) plank(c, cross(part(g, i / 6 + .008, (i + 1) / 6 - .008, 0, 1)), w, R, { v: v - .3 + R.pm(.25), lod, knot: 0 }); });
    // 妻の縁の板
    { const a = gable[0], b = gable[1], d = gable[2], bar = (p, q) => { const g = quad([[p[0], p[1] - 2.700], [q[0], q[1] - 2.700], [q[0], q[1] + 2.700], [p[0], p[1] + 2.700]]); if (lw) stroke(c, rim(g), ink, lw); plank(c, g, w, R, { v: s > 0 ? 2.500 : 3.800, lod, knot: 0 }); }; bar(d, b); bar(a, b); }
    const under = quad([f(-X, Y0, Z), f(X, Y0, Z), f(X, Y0 - 3.500, Z), f(-X, Y0 - 3.500, Z)]); if (lw) { stroke(c, rim(slope), ink, lw); stroke(c, rim(under), ink, lw); } plank(c, under, w, R, { v: 2.300, lod, knot: 0 });
    fill(c, rim(slope), at(tile, .6));
    const rows = 4, v = f.lit(0, .75, .66), n = 11; clip(c, rim(slope), () => { for (let r = 0; r < rows; r++) for (let i = -1; i <= n; i++) {
      const u0 = (i + (r % 2 ? .5 : 0)) / n, u1 = u0 + 1 / n, w0 = r / rows, w1 = (r + 1) / rows + .035, a = slope(u0 + .004, w0), b = slope(u1 - .004, w0), d = slope(u1 - .004, w1), e = slope(u0 + .004, w1), m = [(d[0] + e[0]) / 2, (d[1] + e[1]) / 2 + 2.300], q = R(), k = v + R.pm(.5) - (u0 - .4) * .8 + (q > .9 ? -.7 : 0), cols = q < .14 && !S.stone && !S.pale ? tile.map(h => mix(h, '#8a5a78', .28)) : tile;
      const p = pathOf(g => { g.moveTo(...a); g.lineTo(...b); g.lineTo(d[0], d[1] - 1.200); g.quadraticCurveTo(lerp(d[0], m[0], .35), m[1], ...m); g.quadraticCurveTo(lerp(e[0], m[0], .35), m[1], e[0], e[1] - 1.200); g.closePath(); }); c.save(); c.translate(.4, 1.400); fill(c, p, alpha(at(tile, 0), .7)); c.restore(); c.fillStyle = lin(c, a[0], a[1], e[0] + 2, e[1] + 1, at(cols, k - .8), at(cols, k), at(cols, k + .75)); c.fill(p); if (lod) { line(c, [[e[0] + 1, e[1] - .6], [m[0], m[1] - .9], [d[0] - 1, d[1] - .6]], alpha(at(cols, k + 1.700), .75), .7, true); if (fine && q > .5 && q < .62) line(c, [a, [lerp(a[0], m[0], .6), lerp(a[1], m[1], .6)]], alpha(at(cols, 0), .6), .5); } } });
    // 棟の丸瓦
    { const a = f(-X2 - 1.500, Y1, 0), b = f(X2 + 1.500, Y1, 0), k = 9; if (lw) { c.lineCap = 'round'; line(c, [a, b], ink, 7 + lw); } for (let i = 0; i < k; i++) { const p = [lerp(a[0], b[0], i / k), lerp(a[1], b[1], i / k)], q = [lerp(a[0], b[0], (i + 1) / k), lerp(a[1], b[1], (i + 1) / k)], g = quad([[p[0], p[1] - 3.600], [q[0] + .5, q[1] - 3.600], [q[0] + .5, q[1] + 3.400], [p[0], p[1] + 3.400]]); c.fillStyle = lin(c, 0, p[1] - 4, 0, p[1] + 4, at(tile, 3.700), at(tile, 4.400), at(tile, 2.900), at(tile, 1)); c.fill(rim(g)); if (lod) line(c, [g(1, 0), [g(1, .5)[0] + .8, g(1, .5)[1]], g(1, 1)], alpha(at(tile, .3), .85), .9, true); } }
    if (lod && !S.pale && !S.burnt && !S.ice) { const mc = S('moss'), q = slope(G.moss > 0 ? .8 : .16, .9); A.moss(c, rng(G.seed, 322), q[0], q[1] - 2, 9, 2.600, lod, mc, .5); }
    if (S.wet && lod) sheen(c, [[...slope(.2, .2), 12, 1.1, 1.3], [...slope(.55, .4), 14, 1, 1.3]]);
    const e0 = under(0, 1), e1 = under(1, 1), r0 = f(-X2, Y1, 0), r1 = f(X2, Y1, 0); return { ridge: [[r0[0], r0[1] - 2, r1[0], r1[1] - 2]], eave: [[...e0, ...e1]] };
  }
  // 水面のゆれ。住んでいる水だけ
  function wellLive(c, G, o = {}) {
    const S = skin(o); if (S.empty || S.ice || S.pale || S.burnt || S.stone) return; const t = o.t || 0, y = LEVEL;
    c.save(); c.beginPath(); c.ellipse(0, y, 38, 8.200, 0, 0, TAU); c.clip(); for (let i = 0; i < 2; i++) { const k = (t * .22 + i * .5) % 1; c.strokeStyle = `rgba(225,250,255,${(.55 * (1 - k) * min(1, k * 5)).toFixed(3)})`; c.lineWidth = 1; c.beginPath(); c.ellipse(6, y + 1.500, 30 * k, 6.500 * k, 0, 0, TAU); c.stroke(); } c.restore();
  }
  A.kinds.well = { id: 'well', name: '井戸', crafted: true, size: [128, 162], shape: wellShape, draw: wellDraw, live: wellLive, box: G => G.box, hurt: false, seeds: [1, 2], states: { normal: '水がある', empty: '空', ice: '凍結' } };

  // ===== 街灯 =====
  const HEAD = -132, poleShape = memo(seed => ({ seed, yaw: seed % 2 ? .42 : -.42, box: { x0: -34, x1: 34, y0: -186, y1: 14 }, anchors: { top: [0, -176], flame: [0, -131], grip: [0, -60] } }));
  function poleDraw(c, G, o = {}) {
    const S = skin(o), { lod, fine } = S, on = S.lit || S.shine, iron = S('iron'), brass = S('brass'), ink = S.line('metal'), lw = S.lw, f = camera(G.yaw, 0, 0), R = rng(G.seed, 331);
    contact(c, S, 52, -1, 0, 5);
    const turn = (prof, cols, how = 'metal', d = 0, sag = TILT) => { const p = lathe(prof, 0, sag), r = max(...prof.map(k => k[1])); if (lw) stroke(c, p, ink, lw); c.fillStyle = barrelLight(c, -r, r, cols, how, d); c.fill(p); return p; };
    // 台座：八角の石と、鋳物の裾
    { const st = S('stone'), oct = (r, y, h) => { const pts = Array.from({ length: 5 }, (_, i) => { const a = PI * (i / 4), q = [-cos(a) * r, sin(a) * r * TILT]; return q; }); for (let i = 0; i < 4; i++) { const a = pts[i], b = pts[i + 1], q = quad([[a[0], y + a[1] - h], [b[0], y + b[1] - h], [b[0], y + b[1]], [a[0], y + a[1]]]); if (lw) stroke(c, rim(q), S.line('stone'), lw); } for (let i = 0; i < 4; i++) { const a = pts[i], b = pts[i + 1]; ashlar(c, [[a[0], y + a[1] - h], [b[0], y + b[1] - h], [b[0], y + b[1]], [a[0], y + a[1]]], st, [4, 3.200, 2.200, 1.100][i], R, S); } const top = pathOf(p => { for (let i = 0; i < 8; i++) { const a = PI * i / 4; p.lineTo(-cos(a) * r, y - h + sin(a) * r * TILT); } p.closePath(); }); fill(c, top, at(st, 4.300)); if (lod) stroke(c, top, alpha(at(st, 5), .7), .7); }; oct(20, -2.500, 5.500); }
    turn([[-31, 5], [-27, 5.500], [-22, 7], [-15, 9.500], [-10, 13], [-7.500, 13.500]], iron); if (lod) { for (const a of [-.95, -.45, .1, .6, 1.050]) line(c, [[sin(a) * 5.500, -28 + cos(a)], [sin(a) * 8, -17 + cos(a) * 1.500], [sin(a) * 12.500, -9 + cos(a) * 3]], alpha(at(iron, a < 0 ? .4 : 0), .8), .9, true); }
    turn([[-34, 6.300], [-31, 6.600]], brass, 'metal', .3);
    // 柱：縦の溝
    turn([[-112, 3.300], [-34, 4.700]], iron); if (lod) { [-.75, -.25, .3, .8].forEach(a => { line(c, [[sin(a) * 3.200, -110], [sin(a) * 4.500, -36]], alpha(at(iron, .1), .85), .9); line(c, [[sin(a) * 3.200 + .7, -110], [sin(a) * 4.500 + .8, -36]], alpha(at(iron, a < 0 ? 4 : 2.400), .5), .5); }); }
    turn([[-74, 5.300], [-72.500, 6.200], [-70, 5.300]], brass, 'metal', .3); if (fine) line(c, [[-4.600, -70.500], [0, -69], [4.600, -70.500]], alpha(at(brass, 0), .7), .6, true);
    // 点灯夫がはしごを掛ける横棒と、唐草の支え
    { const bar = (q, w, v) => { line(c, q, ink, w + 2.200, true); line(c, q, at(iron, v), w, true); if (lod) line(c, q.map(p => [p[0] - .4, p[1] - .6]), alpha(at(iron, v + 2), .8), w * .3, true); }; [-1, 1].forEach(s => { bar([[s * 3, -80], [s * 9, -82], [s * 15, -90], [s * 15.500, -97], [s * 11, -99.500], [s * 8.500, -96], [s * 11, -94]], 1.700, s < 0 ? 2.600 : 1.700); }); bar([[-17, -101.500], [17, -101.500]], 2.600, 2.200); [-1, 1].forEach(s => { el(c, s * 18, -101.500, 3, 3, ink); el(c, s * 18, -101.500, 2, 2, at(brass, s < 0 ? 3.700 : 3)); el(c, s * 18 - .6, -102.200, .7, .7, at(brass, 5)); }); }
    turn([[-106, 4.600], [-104.500, 5.400], [-100, 5.400], [-98.500, 4.400]], brass, 'metal', .3); turn([[-116.500, 10.200], [-114, 9], [-110, 4.500], [-107, 3.600]], iron, 'metal', on ? .5 : 0);
    lantern(c, S, G, f, R, on, iron, brass, ink, lw);
    if (S.hurt) crack(c, rng(G.seed, 334), -2, -62, 1.500, -42, 1.700, iron);
    if (S.ice) frost(c, rng(G.seed, 335), [[-20, -150, 20, -150], [-17, -102.500, 17, -102.500]], [[-21, -147, 21, -147], [-15, -100, 15, -100]], .75);
  }
  function lantern(c, S, G, f, R, on, iron, brass, ink, lw) {
    const { lod, fine } = S, a = 9.200, b = 14, y0 = 117, y1 = 149, gl = S(on ? 'lamp' : 'glass'), warm = S.lit, cn = (s, t, y, r) => f(s * r, y, t * r), s = f.yaw > 0 ? -1 : 1;
    // 見える2枚の硝子：正面と横
    const front = quad([cn(-1, 1, y1, b), cn(1, 1, y1, b), cn(1, 1, y0, a), cn(-1, 1, y0, a)]), side = s > 0 ? quad([cn(1, 1, y1, b), cn(1, -1, y1, b), cn(1, -1, y0, a), cn(1, 1, y0, a)]) : quad([cn(-1, -1, y1, b), cn(-1, 1, y1, b), cn(-1, 1, y0, a), cn(-1, -1, y0, a)]);
    if (lw) [front, side].forEach(q => stroke(c, rim(q), ink, lw + 1.500));
    const all = pathOf(p => { p.addPath(rim(front)); p.addPath(rim(side)); });
    if (on) { const g = c.createRadialGradient(0, -130, 1, 0, -131, 25); (warm ? [[0, '#fffef2'], [.22, '#fff0a6'], [.5, '#ffcf5c'], [.8, '#f99a35'], [1, '#d9672c']] : [[0, '#ffffff'], [.25, '#fffbe0'], [.55, '#ffefad'], [.85, '#f2d27c'], [1, '#d9b160']]).forEach(k => g.addColorStop(...k)); c.fillStyle = S.pale || S.stone ? at(gl, 4) : g; c.fill(all); if (lod) clip(c, all, () => { c.fillStyle = '#ffffff70'; c.beginPath(); c.moveTo(...front(.1, 0)); c.lineTo(...front(.3, 0)); c.lineTo(...front(.2, 1)); c.lineTo(...front(.08, 1)); c.closePath(); c.fill(); }); }
    else {
      // 消えているとき：硝子ごしに暗い中と、火のない芯。左上に空の映りこみ
      fill(c, rim(side), lin(c, 0, -149, 0, -117, at(gl, s > 0 ? 1.500 : 2.700), at(gl, s > 0 ? .5 : 1.500))); fill(c, rim(front), lin(c, front(0, 0)[0], -149, front(1, 0)[0], -117, at(gl, 2.700), at(gl, 1.500), at(gl, .8)));
      if (lod) { const [x, y] = f(0, y0, 0); line(c, [[x, y - 1], [x, y - 8]], at(iron, 3.200), 2.200); line(c, [[x, y - 8], [x, y - 11.500]], '#241a2a', 1.200); [front, side].forEach((q, i) => clip(c, rim(q), () => { c.fillStyle = alpha(at(gl, 4.600), i ? .28 : .55); c.beginPath(); c.moveTo(...q(.12, 0)); c.lineTo(...q(.42, 0)); c.lineTo(...q(.2, 1)); c.lineTo(...q(-.05, 1)); c.closePath(); c.fill(); c.fillStyle = alpha(at(gl, 5), i ? .2 : .45); c.beginPath(); c.moveTo(...q(.52, 0)); c.lineTo(...q(.6, 0)); c.lineTo(...q(.36, 1)); c.lineTo(...q(.3, 1)); c.closePath(); c.fill(); })); }
    }
    // 枠：角の柱、上下の真鍮
    const bar = (p, q, w, cols, v) => { line(c, [p, q], ink, w + 1.700); line(c, [p, q], at(cols, v), w); if (lod) line(c, [[p[0] - .3, p[1] - .4], [q[0] - .3, q[1] - .4]], alpha(at(cols, v + 1.600), .8), w * .35); };
    if (lod) { bar(front(.5, 0), front(.5, 1), .7, iron, 1.800); }
    const post = [cn(-1, 1, y1, b), cn(1, 1, y1, b), s > 0 ? cn(1, -1, y1, b) : cn(-1, -1, y1, b)], foot = [cn(-1, 1, y0, a), cn(1, 1, y0, a), s > 0 ? cn(1, -1, y0, a) : cn(-1, -1, y0, a)];
    post.forEach((p, i) => bar(p, foot[i], 1.800, iron, [2.600, 2, 1.300][i])); const ord = s > 0 ? [0, 1, 2] : [2, 0, 1]; for (const [q, w] of [[foot, 2.600], [post, 2.600]]) { bar(q[ord[0]], q[ord[1]], w, brass, 3.500); bar(q[ord[1]], q[ord[2]], w, brass, s > 0 ? 2.300 : 3); }
    // かさ：四方へ反る銅板、通気の小屋根、飾り玉
    const r = 18, h = 17, y2 = y1 + .5, apex = f(0, y2 + h, 0), eave = (u, w) => f(u * r, y2, w * r), pane = (p, q, v) => { const m = (k, d) => [lerp(k[0], apex[0], d), lerp(k[1], apex[1], d) + sin(d * PI) * 3.200], g = pathOf(z => { z.moveTo(...p); z.quadraticCurveTo(...m(p, .55), apex[0] - 3.500 * (p[0] < q[0] ? 1 : -1), apex[1] + 1); z.lineTo(apex[0] + 3.500 * (p[0] < q[0] ? 1 : -1), apex[1] + 1); z.quadraticCurveTo(...m(q, .55), ...q); z.closePath(); }); if (lw) stroke(c, g, ink, lw); c.fillStyle = lin(c, p[0], p[1], apex[0], apex[1], at(iron, v), at(iron, v + .8), at(iron, v + 1.900)); c.fill(g); if (lod) line(c, [[p[0], p[1] - .5], m(p, .55), [apex[0] - 3 * (p[0] < q[0] ? 1 : -1), apex[1] + 1]], alpha(at(iron, v + 2.500), .8), .7, true); };
    if (s > 0) { pane(eave(1, 1), eave(1, -1), .9); pane(eave(-1, 1), eave(1, 1), 2.300); } else { pane(eave(-1, -1), eave(-1, 1), 3); pane(eave(-1, 1), eave(1, 1), 1.700); }
    { const e = s > 0 ? [eave(-1, 1), eave(1, 1), eave(1, -1)] : [eave(-1, -1), eave(-1, 1), eave(1, 1)]; bar(e[0], e[1], 1.900, iron, 3); bar(e[1], e[2], 1.900, iron, 2); if (on && lod) line(c, e.map(p => [p[0], p[1] + 1.100]), alpha(warm ? '#ffcf70' : '#fff3c0', .85), .8); }
    const [x, y] = apex, small = (p, cols, d = 0) => { const g = lathe(p, x, TILT), q = max(...p.map(k => k[1])); if (lw) stroke(c, g, ink, lw); c.fillStyle = barrelLight(c, x - q, x + q, cols, 'metal', d); c.fill(g); }; small([[y - 3, 4.200], [y + 1.500, 4.600]], iron, .3); small([[y - 6, 1.200], [y - 3.500, 6.200], [y - 2.800, 6.200]], iron, .6); el(c, x, y - 8.200, 3.500, 3.500, lw ? ink : null); el(c, x, y - 8.200, 2.500, 2.500, at(brass, 3.200)); el(c, x - .7, y - 9, 1, 1, at(brass, 5));
  }
  /* 灯の動く部分。炎は硝子の中だけ。まわりの明るさは lights が持つ */
  function poleLive(c, G, o = {}) {
    const S = skin(o); if (!(S.lit || S.shine) || S.stone || S.pale) return; const t = o.t || 0, y = -122.500, k = 1 + sin(t * 9 + G.seed) * .06 + sin(t * 23) * .03, w = sin(t * 6.300 + G.seed * 2) * .7;
    if (S.shine) { c.save(); c.translate(0, HEAD + 1); const r = 7.500 * k; c.fillStyle = '#fffef6'; c.beginPath(); for (let i = 0; i < 8; i++) { const a = i * PI / 4 + t * .15, q = i % 2 ? r * .42 : r; c.lineTo(cos(a) * q, sin(a) * q); } c.closePath(); c.fill(); c.restore(); return; }
    const tongue = (h, r, col) => { c.fillStyle = col; c.beginPath(); c.moveTo(-r, y - 2); c.bezierCurveTo(-r * 1.200, y - h * .45, -r * .2 + w, y - h * .6, w * 1.500, y - h * k); c.bezierCurveTo(r * .5 + w, y - h * .6, r * 1.300, y - h * .4, r, y - 2); c.quadraticCurveTo(0, y + 1.800, -r, y - 2); c.fill(); };
    tongue(17, 4.700, '#ff8b2ed0'); tongue(13.500, 3.500, '#ffd24f'); tongue(8.500, 2.200, '#fffbe2');
  }
  const poleLights = (G, o = {}) => { const S = skin(o), t = o.t || 0; if (!(S.lit || S.shine) || S.stone || S.pale) return []; const k = 1 + (S.lit ? sin(t * 9 + G.seed) * .03 : 0); return [{ x: 0, y: HEAD, r: 92 * k, col: S.lit ? '#ffb75e' : '#fff0b4', al: .62, pool: 120 }]; };
  A.kinds.pole = { id: 'pole', name: '街灯', crafted: true, size: [48, 172], shape: poleShape, draw: poleDraw, live: poleLive, lights: poleLights, box: G => G.box, seeds: [1, 2], states: { normal: '消灯', lit: '点灯（火）', shine: '点灯（光）' } };
  A.kinds.lamp = A.kinds.pole;

  // ===== 道しるべ =====
  const signShape = memo(seed => { const R = rng(seed, 341), a = R.in(.02, .045) * (seed % 2 ? 1 : -1); return { seed, lean: a, b1: R.in(-.05, -.02), b2: R.in(.02, .055), box: { x0: -62, x1: 62, y0: -112, y1: 14 }, anchors: { top: [0, -98], boards: [[0, -77], [0, -52]] } }; });
  function signDraw(c, G, o = {}) {
    const S = skin(o), { lod, fine } = S, w = S('grey'), post = S('bark'), iron = S('iron'), ink = S.line('wood'), lw = S.lw, R = rng(G.seed, 342);
    contact(c, S, 40, 0, 0, 4.500);
    // 杭：皮をはいだ丸太。根もとは石を寄せて固める
    c.save(); c.rotate(G.lean); { const p = shape([...(S.up ? [[-.4, 12], [-4.6, 0]] : [[-4.300, 1]]), [-4.900, -30], [-4.200, -99], [-1, -102.500], [3.800, -98.500], [4.300, -40], [5.200, 1]]), g = quad([[-4.600, -101], [4.200, -101], [5.200, S.up ? 13 : 2], [-4.800, S.up ? 13 : 2]]); if (lw) stroke(c, p, ink, lw); clip(c, p, () => { plank(c, cross(g), w, R, { v: 2.500, lod, round: 1.300, knot: .9, edge: 0 }); c.fillStyle = lin(c, -5, 0, 5, 0, alpha(at(w, 5), .35), alpha(at(w, 3), 0), alpha(at(w, 0), .5)); c.fillRect(-8, -105, 16, 110); if (!S.pale) { c.fillStyle = lin(c, 0, -26, 0, 2, alpha(at(post, 0), 0), alpha(at(post, 0), .65)); c.fillRect(-8, -26, 16, 30); } if (S.up) { const so = S('soil'); c.fillStyle = lin(c, 0, -7, 0, 12, at(so, 2.6), at(so, 1.2)); c.beginPath(); c.moveTo(-8, 14); c.lineTo(-8, -5); [[-3, -8], [-1, -5], [2, -9], [4, -6], [8, -7]].forEach(q => c.lineTo(...q)); c.lineTo(8, 14); c.fill(); } }); if (S.up && lod) [[-7, 6, 1.3], [7, 9, 1], [4, 13, .8]].forEach(([x, y, r]) => el(c, x, y, r, r * .8, at(S('soil'), 2))); fill(c, shape([[-4.200, -98.500], [-1, -102.500], [3.800, -98.500], [.5, -96.800]]), at(w, 4.500)); if (lod) line(c, [[-4.200, -98.500], [.5, -96.800], [3.800, -98.500]], alpha(at(w, 1), .7), .6); } c.restore();
    { const st = S('stone'); [[-10, 1.500, 6.500, 4.700], [10.500, 1, 7.500, 5.200], [-2.500, 3.800, 7, 5], [5, 4.500, 4.500, 3.300]].forEach(([x, y, a, b], i) => { if (S.up) return; const p = curve([[x - a, y], [x - a * .8, y - b * .8], [x - a * .1, y - b * 1.150], [x + a * .7, y - b * .85], [x + a, y - b * .1], [x + a * .5, y + b * .25], [x - a * .6, y + b * .25]]); if (lw) stroke(c, p, S.line('stone'), lw); c.fillStyle = lin(c, x - a, y - b, x + a * .6, y + b * .4, at(st, 4.500), at(st, 3), at(st, 1.200)); c.fill(p); if (lod) { c.fillStyle = alpha(at(st, 5), .7); c.beginPath(); sliver(c, x - a * .6, y - b * .6, x + a * .1, y - b * .95, .6); c.fill(); } }); }
    if (!S.up) weeds(c, S, rng(G.seed, 343), [[-14, 3], [-6, 6.500], [15, 4], [9, 7]], 11);
    // 板2枚。向きの違う面として置き、厚みを下と木口に出す
    const board = (y, tilt, dir, word, s2, v) => {
      const R2 = rng(G.seed, s2), L = 90, h = 24, x0 = dir > 0 ? -44 : -42, x1 = dir > 0 ? 34 : -30, tip = dir > 0 ? 46 : -42; c.save(); c.translate(0, y); c.rotate(G.lean * .5 + tilt); void L;
      const n = k => R2.pm(k), P = dir > 0 ? [[-44, -h / 2 + n(1)], [-10, -h / 2 + n(.8)], [33, -h / 2 + n(.8)], [46, n(1)], [33.500, h / 2 + n(.8)], [-12, h / 2 + n(.8)], [-43, h / 2 + n(1)], [-41.500, 4 + n(1)], [-44.500, 0]] : [[44, -h / 2 + n(1)], [45, -2], [42.500, 3], [44, h / 2 + n(1)], [10, h / 2 + n(.8)], [-30, h / 2 + n(.8)], [-42, n(1)], [-30.500, -h / 2 + n(.8)], [12, -h / 2 + n(.8)]], face = shape(P), thick = P.map(([a, b]) => [a + 1.800, b + 3]), back = shape(thick);
      // 杭へ落ちる影
      c.save(); c.translate(1, 6.500); clip(c, shape([[-5, -14], [5, -14], [5.500, 18], [-5, 18]]), () => fill(c, face, alpha('#1a1024', .4))); c.restore();
      if (lw) { stroke(c, back, ink, lw); stroke(c, face, ink, lw); } fill(c, back, at(w, .9)); if (lod) { c.save(); c.translate(.9, 1.500); stroke(c, face, alpha(at(w, 2.400), .7), .7); c.restore(); }
      clip(c, face, () => {
        plank(c, quad([[-47, -h / 2 - 1], [48, -h / 2 - 1], [48, 1], [-47, 1]]), w, R2, { v, lod, round: .25, knot: .8, edge: 0 }); plank(c, quad([[-47, 1], [48, 1], [48, h / 2 + 1.500], [-47, h / 2 + 1.500]]), w, R2, { v: v - .35, lod, round: .3, knot: .5, edge: 0 }); line(c, [[-46, 1 + n(.5)], [0, 1.300], [46, 1 + n(.5)]], alpha(at(w, .8), .7), .8, true);
        // 先のほうほど色があせ、端に割れと欠け
        c.fillStyle = lin(c, x0, 0, tip, 0, alpha(at(w, 5), 0), alpha(at(w, 5), .3)); c.fillRect(-50, -20, 100, 40); void x1;
        if (lod) { c.fillStyle = at(w, .3); c.beginPath(); const e = dir > 0 ? -44 : 44; sliver(c, e, -5, e + dir * 15, -4 + n(1), 1); sliver(c, e, 7, e + dir * 9, 6.500, .8); sliver(c, tip, .5, tip - dir * 11, -1, .7); c.fill(); }
      });
      if (lod) { c.save(); clip(c, face, () => { c.translate(.4, 1); stroke(c, face, alpha(at(w, 5), .8), 1.100); }); c.restore(); }
      // 彫った文字。彫りの下側に照り
      const size = 11, gap = word.length > 5 ? .93 : 1.080, ww = write.width(word, size, gap), tx = (dir > 0 ? -5 : 5) - ww / 2; if (!S.pale) { if (S.blank) { if (lod) { // 文字が抜けたあと。彫り跡だけが白く平らに残る
        c.save(); clip(c, face, () => { const g = lin(c, tx - 6, 0, tx + ww + 6, 0, alpha('#fbf8ff', 0), alpha('#fbf8ff', .72), alpha('#fbf8ff', .72), alpha('#fbf8ff', 0)); c.fillStyle = g; c.beginPath(); c.ellipse(tx + ww / 2, .4, ww / 2 + 7, 8, 0, 0, TAU); c.fill(); }); c.restore(); } else { el(c, tx + ww / 2, .4, ww / 2, 7, alpha('#fbf8ff', .6)); } } else { if (lod) write(c, word, tx + .6, -size / 2 + 1, size, alpha(at(w, 5), .85), 1.500, gap); write(c, word, tx, -size / 2 + .2, size, S.burnt ? '#08060a' : S.stone ? at(w, .4) : '#4c2430', 1.800, gap); } }
      // 鉄の帯と釘
      { const q = quad([[-7, -h / 2 + .5], [7, -h / 2 + .5], [7, -h / 2 + .5], [-7, -h / 2 + .5]]); void q; } [[-2.300, -8.300], [2.300, 8.300]].forEach(([a, b]) => { el(c, a, b, 2.300, 2.200, S.line('metal')); rivet(c, a, b, 1.500, iron); }); if (fine && !S.stone && !S.pale && !S.burnt) { c.fillStyle = alpha('#7a3a2c', .35); c.beginPath(); sliver(c, -2.300, -7, -2, 1, .9); sliver(c, 2.300, 9, 2.200, 12, .7); c.fill(); }
      if (S.ice) frost(c, rng(G.seed, s2 + 9), [[-42, -h / 2, 40, -h / 2]], [[-38, h / 2 + 2, 34, h / 2 + 2]], .85); if (S.wet && lod) sheen(c, [[-30, -8, 12, .9, 1.4], [20, -9, 14, .9, 1.7]]); if (S.hurt && dir > 0) crack(c, rng(G.seed, 349), 14, -h / 2, 22, h / 2, 2.600, w);
      c.restore();
    };
    board(-52, G.b2, -1, 'ハルヴェルン', 345, 3.100); board(-79, G.b1, 1, 'ソルベリ', 344, 3.700);
    if (lod && !S.pale && !S.burnt && !S.ice) { A.moss(c, rng(G.seed, 346), -3, -3, 5, 4, lod, S('moss'), .3); }
  }
  A.kinds.signpost = { id: 'signpost', name: '道しるべ', crafted: true, size: [92, 98], shape: signShape, draw: signDraw, box: G => G.box, seeds: [1, 2, 3, 4], states: { normal: '通常', blank: '文字が消えた' } };

  // ===== カボチャ =====
  /* 1個のカボチャ。r は半分の幅。畑・店先・荷車で共用する */
  function pumpkin(c, S, x, y, r, seed, o = {}) {
    const R = rng(seed, 351), cols = S('pumpkin').map(h => mix(h, '#b8432c', S.stone || S.pale || S.burnt || S.ice ? 0 : o.tint ?? 0)), h = r * R.in(.74, .9), ink = S.line('leaf'), n = 7, turn = R.pm(.5), lw = S.lw * .9;
    c.save(); c.translate(x, y); c.rotate(R.pm(.16));
    const ribs = Array.from({ length: n }, (_, i) => { const a = (i + .5) / n * PI - PI / 2 + turn * .3; return { x: sin(a) * r * .72, w: r * (.2 + .22 * cos(a)), k: cos(a) }; }).sort((a, b) => a.k - b.k), body = pathOf(p => ribs.forEach(q => { p.moveTo(q.x + q.w, 0); p.ellipse(q.x, 0, q.w, h * (.9 + .1 * q.k), 0, 0, TAU); }));
    if (lw) stroke(c, body, S.stone || S.burnt || S.pale ? ink : S.ice ? ink : '#4a1a26', lw);
    ribs.forEach(q => { const v = 2.800 - q.x / r * 1.500, hh = h * (.9 + .1 * q.k), g = c.createRadialGradient(q.x - q.w * .3, -hh * .5, 0, q.x, 0, hh * 1.250); g.addColorStop(0, at(cols, v + 1.450)); g.addColorStop(.45, at(cols, v + .2)); g.addColorStop(1, at(cols, v - 1.700)); c.fillStyle = at(cols, v - 1.900); c.beginPath(); c.ellipse(q.x + .5, 0, q.w, hh, 0, 0, TAU); c.fill(); c.fillStyle = g; c.beginPath(); c.ellipse(q.x - .15, 0, q.w - .5, hh - .2, 0, 0, TAU); c.fill(); if (S.lod && q.k > .3) { c.fillStyle = alpha(at(cols, 5), q.x < 0 ? .7 : .3); c.beginPath(); sliver(c, q.x - q.w * .25, -hh * .72, q.x - q.w * .4, -hh * .1, q.w * .16, 1); c.fill(); } });
    // へた
    const lf = S('leaf'), sx = turn * r * .16, sy = -h * .78; el(c, sx, sy + .6, r * .3, r * .1, alpha(at(cols, 0), .55)); const st = pathOf(p => { p.moveTo(sx - r * .15, sy + 1); p.quadraticCurveTo(sx - r * .06, sy - r * .22, sx + r * .02, sy - r * .42); p.lineTo(sx + r * .22, sy - r * .36); p.quadraticCurveTo(sx + r * .1, sy - r * .15, sx + r * .17, sy + 1); p.closePath(); }); if (lw) stroke(c, st, ink, lw * .9); fill(c, st, at(lf, 2.500)); if (S.lod) { c.fillStyle = at(lf, 4); c.beginPath(); sliver(c, sx - r * .07, sy, sx + r * .06, sy - r * .38, .7); c.fill(); }
    if (o.leaf && !S.burnt) { const d = o.leaf, q = pathOf(p => A.leaf(p, sx + d * r * .1, sy, d > 0 ? -.15 : PI + .15, r * .95, .4)); if (lw) stroke(c, q, ink, lw * .8); fill(c, q, at(lf, 3.300)); if (S.lod) { line(c, [[sx + d * r * .15, sy], [sx + d * r * .9, sy - r * .13]], at(lf, 1.500), .6); } if (S.lod) { c.strokeStyle = at(lf, 2.800); c.lineWidth = .9; c.lineCap = 'round'; c.beginPath(); c.moveTo(sx, sy); c.bezierCurveTo(sx - d * r * .4, sy - r * .5, sx - d * r * .7, sy - r * .1, sx - d * r * .45, sy - r * .05); c.stroke(); } }
    c.restore();
  }
  A.parts.pumpkin = pumpkin;

  // ===== カボチャの荷車 =====
  const cartShape = memo(seed => { const R = rng(seed, 361), list = []; [[-40, 12.500], [-17, 14], [8, 13], [31, 14], [47, 10]].forEach(([x, r], i) => list.push({ x: x + R.pm(1.500), y: -47 + (14 - r), r, z: 1, no: seed * 11 + i })); [[-29, 11.500], [-5, 13], [20, 12]].forEach(([x, r], i) => list.push({ x: x + R.pm(2), y: -59, r, z: 0, no: seed * 11 + 20 + i })); return { seed, list, box: { x0: -80, x1: 78, y0: -86, y1: 16 }, anchors: { top: [0, -72], handle: [-70, -30] } }; });
  function cartDraw(c, G, o = {}) {
    const S = skin(o), { lod, fine } = S, w = S('oak'), wh = S('grey'), iron = S('iron'), ink = S.line('wood'), lw = S.lw, yaw = -.2, f = camera(yaw, 0, -2), R = rng(G.seed, 362), W = 55, D = 17;
    contact(c, S, 128, 1, 0, 6);
    const wheel = (x, z, r, front) => {
      const y = r; if (!S.up) { const [a, b] = f(x, 0, z); el(c, a, b + 1, r * .8, 2.600, '#1a102480'); }
      const disc = (d, g) => f.wall(c, z + d, () => { c.translate(x, -y); g(); }); // 奥行きの厚み → 手前の面
      const ringP = pathOf(p => { p.arc(0, 0, r, 0, TAU); p.arc(0, 0, r - 4.600, 0, TAU, true); }); disc(-3.500, () => { if (lw) { stroke(c, ringP, ink, lw); } c.fillStyle = at(iron, .5); c.fill(ringP); });
      if (lod) [-2.500, -1.500, -.7].forEach((d, i) => disc(d, () => { c.fillStyle = at(iron, [.8, 1.600, 1][i]); c.fill(ringP); }));
      disc(0, () => { const spokes = 8, a0 = x * .07 + G.seed; for (let i = 0; i < spokes; i++) { const a = a0 + i * TAU / spokes, ca = cos(a), sa = sin(a), n = [-sa * 1.500, ca * 1.500], q = quad([[ca * 3 + n[0], sa * 3 + n[1]], [ca * (r - 3.500) + n[0] * .8, sa * (r - 3.500) + n[1] * .8], [ca * (r - 3.500) - n[0] * .8, sa * (r - 3.500) - n[1] * .8], [ca * 3 - n[0], sa * 3 - n[1]]]), up = n[1] < 0 ? q : (u, v) => q(u, 1 - v); if (lw) stroke(c, rim(up), ink, lw * .8); plank(c, up, wh, R, { v: front ? 3.100 : 1.900, lod: min(lod, 1), knot: 0 }); }
        if (lw) stroke(c, ringP, ink, lw * .85); const g = lin(c, -r, -r, r * .7, r, at(wh, 4.600), at(wh, 3), at(wh, 1.500)); c.fillStyle = front ? g : at(wh, 1.600); c.fill(ringP); if (lod) { for (let i = 0; i < 6; i++) { const a = a0 + .39 + i * TAU / 6; line(c, [[cos(a) * (r - 4.500), sin(a) * (r - 4.500)], [cos(a) * (r - 1), sin(a) * (r - 1)]], alpha(at(wh, .6), .7), .7); } }
        c.strokeStyle = at(iron, 1.300); c.lineWidth = 1.800; c.beginPath(); c.arc(0, 0, r - .6, 0, TAU); c.stroke(); if (lod) { c.strokeStyle = at(iron, 4.300); c.lineWidth = .7; c.beginPath(); c.arc(0, 0, r - .3, PI * .95, PI * 1.650); c.stroke(); }
        el(c, .8, 1, 4.900, 4.900, alpha(at(w, 0), .7)); el(c, 0, 0, 4.600, 4.600, at(w, 3), ink, 1); el(c, 0, 0, 2.700, 2.700, at(iron, 2.500)); el(c, -.6, -.7, 1.100, 1.100, at(iron, 5)); });
    };
    wheel(-33, -D - 1, 15.500, false); wheel(35, -D - 1, 15.500, false);
    // 荷台の奥と底、積み荷、手前の板の順
    const B = solid(f, -W, W, 21, 40, -D, D), back = quad([f(-W - 3, 42, -D - 1), f(W + 3, 42, -D - 1), f(W, 24, -D), f(-W, 24, -D)]); if (lw) stroke(c, rim(back), ink, lw); plank(c, back, w, R, { v: 1.300, lod, knot: 0 }); fill(c, shape([f(-W, 38, D), f(-W, 38, -D), f(W, 38, -D), f(W, 38, D)]), at(w, .3));
    const pump = z => G.list.filter(p => p.z === z).forEach((p, i) => pumpkin(c, S, p.x, p.y, p.r, p.no, { tint: (p.no % 3) * .13, leaf: i % 2 ? 0 : (i % 4 ? -1 : 1) })); pump(0); pump(1);
    if (S.stone || S.pale) void 0; else { c.save(); clip(c, pathOf(p => p.rect(-60, -44, 120, 10)), () => { c.fillStyle = lin(c, 0, -46, 0, -36, alpha(at(w, 0), 0), alpha(at(w, 0), .6)); c.fillRect(-W - 2, -46, W * 2 + 4, 12); }); c.restore(); }
    // 車軸の受け
    { const q = solid(f, -46, 48, 15, 20.500, D - 5, D - 1); if (lw) stroke(c, rim(q.front), ink, lw); plank(c, q.front, w, R, { v: 1.700, lod }); }
    // 手前の側板：外へ開いた2枚の板と、支えの桟
    const flare = (y0, y1, v, sd) => { const e0 = (y0 - 21) * .17, e1 = (y1 - 21) * .17, q = quad([f(-W - e1, y1, D + e1 * .5), f(W + e1, y1, D + e1 * .5), f(W + e0, y0, D + e0 * .5), f(-W - e0, y0, D + e0 * .5)]); if (lw) stroke(c, rim(q), ink, lw); plank(c, q, w, rng(G.seed, sd), { v, lod, knot: .9 }); return q; };
    const end = quad([f(W + 3.500, 41, D + 1.700), f(W + 3.500, 41, -D - 1.700), f(W, 21, -D), f(W, 21, D)]); if (lw) stroke(c, rim(end), ink, lw); plank(c, part(end, 0, 1, 0, .5), w, R, { v: 1.700, lod }); plank(c, part(end, 0, 1, .5, 1), w, R, { v: 1.400, lod });
    flare(21, 31, 2.900, 363); const top = flare(31, 41, 3.500, 364); if (lod) line(c, [top(.01, .05), top(.99, .05)], at(w, 5), 1);
    [-.88, -.3, .3, .88].forEach((u, i) => { const x = u * W, q = quad([f(x - 2.600, 43, D + 3.200), f(x + 2.600, 43, D + 3.200), f(x + 2.300, 19.500, D + .7), f(x - 2.300, 19.500, D + .7)]); c.save(); c.translate(1.300, .8); fill(c, rim(q), alpha(at(w, 0), .5)); c.restore(); if (lw) stroke(c, rim(q), ink, lw * .85); plank(c, cross(q), w, R, { v: 3.400 - i * .15, lod, knot: 0 }); [.2, .72].forEach(v => rivet(c, ...q(.5, v), 1.150, iron)); });
    // 引き棒：左へのびる2本の丸太と、横の握り
    { const rod = (p, q, r, v) => { line(c, [p, q], ink, r * 2 + lw); line(c, [p, q], at(w, v), r * 2); if (lod) { line(c, [[p[0], p[1] - r * .4], [q[0], q[1] - r * .4]], at(w, v + 1.500), r * .55); line(c, [[p[0], p[1] + r * .6], [q[0], q[1] + r * .6]], alpha(at(w, 0), .5), r * .5); } }, a = f(-W + 6, 23, D - 6), b = f(-W - 19, 28, D - 6); rod(a, b, 2.300, 3.200); const g0 = f(-W - 19, 28, D + 1), g1 = f(-W - 19, 28, -D + 2); rod(g1, g0, 2.200, 3.800); }
    wheel(-33, D + 5, 16.500, true); wheel(35, D + 5, 16.500, true);
    if (S.hurt) { const q = top(.55, 0), e = top(.48, 1); crack(c, rng(G.seed, 365), q[0], q[1], e[0] - 3, e[1] + 8, 2.900, w); }
    if (S.ice) { const a = top(0, 0), b = top(1, 0), d = f(-W, 21, D), e = f(W, 21, D); frost(c, rng(G.seed, 366), [[a[0], a[1], b[0], b[1]]], [[d[0], d[1], e[0], e[1]]], .8); G.list.forEach((p, i) => { if (p.z === 0 || i % 2) frost(c, rng(i, 367), [[p.x - p.r * .6, p.y - p.r * .72, p.x + p.r * .5, p.y - p.r * .72]], [], .7); }); }
    if (S.wet && lod) sheen(c, [[-22, -56, 9, 1.300], [4, -66, 8, 1.200], [28, -54, 9, 1.200], [-46, -42, 8], [12, -40, 9]]);
  }
  A.kinds.cart = { id: 'cart', name: 'カボチャの荷車', crafted: true, size: [126, 70], shape: cartShape, draw: cartDraw, box: G => G.box, seeds: [1, 2, 3] };
})(ObjectArt);
;

/* ==== object-art-phase3-0-d/art/study.js ==== */
/* 学院の小物：本、本の山、鉢植え、茶わん。
   本と鉢は A.parts に部品として置く。書棚・図書館・大温室の背景からも同じ部品を呼べる。 */
(A => {
  'use strict';
  const { rng, clamp, lerp, mix, alpha, pathOf, fill, stroke, clip, sliver, smooth, TAU, memo } = A, M = A.matter, { skin, el, line, shape, curve, at, lin, quad, part, rim, camera, solid, TILT, barrelLight, lathe, hoop, rivet, contact, crack, frost, sheen } = M;
  const { sin, cos, PI, max, min, hypot, sqrt, floor, round, abs, pow } = Math;
  const HIDES = ['wine', 'teal', 'olive', 'ochre', 'plum', 'navy'];

  /* 重なった紙の小口。面 f の u が紙の長い向き、v が重なる向き */
  function leaves(c, f, cols, v, S, seed) {
    const p = rim(f, 6), a = f(.5, 0), b = f(.5, 1), H = hypot(b[0] - a[0], b[1] - a[1]), R = rng(seed, 401); c.fillStyle = lin(c, a[0], a[1], b[0], b[1], at(cols, v + .3), at(cols, v), at(cols, v - 1)); c.fill(p); if (!S.lod) return;
    clip(c, p, () => { const n = max(2, round(H / (S.fine ? 1.35 : 2.200))); for (let i = 1; i < n; i++) { const k = (i + R.pm(.3)) / n, u0 = R() < .3 ? R.in(0, .5) : 0, u1 = R() < .3 ? R.in(.5, 1) : 1; line(c, [f(u0, k), f((u0 + u1) / 2, k + R.pm(.03)), f(u1, k)], alpha(at(cols, v - (i % 3 ? 1.300 : 2)), .6), R.in(.3, .6), true); } });
  }
  /* 閉じて寝かせた本。(x,y) は底の中央、w 背の長さ、h 厚さ、d 奥行き。
     face:'spine' は背を手前に、'page' は小口を手前に向ける */
  function tome(c, S, o) {
    const { x = 0, y = 0, w = 62, h = 13, d = 42, yaw = .2, hide = 'wine', seed = 1, face = 'spine', bend = 0 } = o, R = rng(seed, 402), cv = S(hide), pp = S('paper'), g = S('brass'), ink = S.line('wood'), lw = S.lw, f0 = camera(yaw, x, y - d / 2 * cos(yaw) * TILT), f = (a, b, z) => { const q = f0(a, b, z); return [q[0], q[1] + bend * (1 - pow(a / w * 2, 2))]; }, T = min(2.300, h * .17), spine = face === 'spine', n = bend ? 6 : 1, right = yaw < 0, X = right ? w / 2 : -w / 2, vs = f0.lit(right ? 1 : -1, 0, 0), vf = f0.lit(0, 0, 1);
    const face4 = (P, Q, y0, y1) => (u, v) => f(lerp(P[0], Q[0], u), lerp(y1, y0, v), lerp(P[1], Q[1], u)), box = [[-w / 2, d / 2], [w / 2, d / 2]], sideE = right ? [[X, d / 2], [X, -d / 2]] : [[X, -d / 2], [X, d / 2]];
    const top = (u, v) => f(lerp(-w / 2, w / 2, u), h, lerp(-d / 2, d / 2, v)), front = face4(...box, 0, h), side = face4(...sideE, 0, h);
    if (lw) [top, front, side].forEach(q => stroke(c, rim(q, n), ink, lw));
    // 紙の束は表紙より少し引っこむ
    const i = 2.200, inSide = right ? [[X - i, d / 2 - (spine ? 0 : i)], [X - i, -d / 2 + (spine ? i : 0)]] : [[X + i, -d / 2 + (spine ? i : 0)], [X + i, d / 2 - (spine ? 0 : i)]]; fill(c, rim(side, n), at(cv, .3)); leaves(c, face4(...inSide, T, h - T), pp, clamp(vs + .7, 1.900, 4), S, seed);
    if (!spine) { fill(c, rim(front, n), at(cv, .3)); leaves(c, face4([-w / 2 + i, d / 2 - i], [w / 2 - i, d / 2 - i], T, h - T), pp, clamp(vf + .8, 2, 4.100), S, seed + 1); }
    // 表紙の板：上と下の縁
    [[0, T], [h - T, h]].forEach(([a, b]) => { const q = face4(...sideE, a, b); fill(c, rim(q, n), at(cv, vs + (a ? .3 : -.4))); if (!spine) { const r = face4(...box, a, b); fill(c, rim(r, n), at(cv, vf + (a ? .3 : -.4))); if (S.lod) line(c, [r(0, .1), r(.5, .1), r(1, .1)], alpha(at(cv, vf + 1.500), .7), .5, true); } });
    if (S.lod && !spine) { const r = face4([-w / 2 + i, d / 2 - i], [w / 2 - i, d / 2 - i], h - T - 1.500, h - T); fill(c, rim(r, n), alpha(at(cv, 0), .5)); }
    const tp = rim(top, n), a = top(0, 0), b = top(1, 1); c.fillStyle = lin(c, a[0], a[1], b[0], b[1], at(cv, 3.900), at(cv, 3.100), at(cv, 2.500)); c.fill(tp);
    if (S.lod) { const fr = pathOf(p => { [[.07, .1], [.93, .1], [.93, .9], [.07, .9]].forEach(q => p.lineTo(...top(...q))); p.closePath(); }); stroke(c, fr, alpha(at(g, 3), .9), .8); const m = top(.5, .5); c.save(); c.translate(...m); c.scale(1, TILT * 1.200); c.strokeStyle = at(g, 3.600); c.lineWidth = 1.400; c.beginPath(); c.arc(0, 0, 6, 0, TAU); c.moveTo(0, -11); c.lineTo(0, 11); c.moveTo(-11, 0); c.lineTo(11, 0); c.stroke(); c.restore(); line(c, [top(.01, .98), top(.5, .98), top(.99, .98)], alpha(at(cv, 4.800), .8), .7, true); }
    if (spine) { // 背：丸み、とじ糸の盛り上がり、題の札
      const p = rim(front, n), k = front(.5, 0), l = front(.5, 1); c.fillStyle = lin(c, k[0], k[1], l[0], l[1], [0, at(cv, vf + .5)], [.22, at(cv, vf + 1.500)], [.55, at(cv, vf + .1)], [1, at(cv, vf - 1.500)]); c.fill(p);
      if (S.lod) { const bands = [.1, .27, .73, .9]; bands.forEach(u => { const q = part(front, u - .012, u + .014, 0, 1); fill(c, rim(q), at(cv, vf - 1.200)); line(c, [q(.3, .08), q(.3, .5), q(.3, .92)], at(cv, vf + 1.200), .8, true); [-.035, .035].forEach(e => line(c, [front(u + e, .08), front(u + e, .92)], alpha(at(g, 3.200), .9), .7)); }); const t = part(front, .35, .65, .16, .84); fill(c, rim(t), at(S.hides?.[hide] || cv, vf - 1.300)); stroke(c, rim(part(front, .365, .635, .24, .76)), at(g, 3.300), .7); if (S.fine && !S.pale) [[.42, .405, .595], [.6, .435, .565]].forEach(([v, u0, u1]) => { let u = u0; while (u < u1 - .012) { const e = min(u1, u + R.in(.025, .07)); line(c, [front(u, v), front(e, v)], at(g, 4), 1.150); u = e + .014; } }); } // 題の金文字は短い線で（丸い粒を並べると目に見える）
    } else if (o.clasp) { const q = part(front, .44, .56, -.02, 1.020), t = part(top, .44, .56, .55, 1); if (S.lod) stroke(c, rim(q), alpha(S.line('metal'), .8), .9); fill(c, rim(t), at(cv, 1.800)); fill(c, rim(q), at(cv, 1.500)); rivet(c, ...front(.5, .45), 1.700, g); }
    // 角の金具と、長く使われた角のすれ
    if (S.lod) { const cor = (u, v, du, dv) => { const q = shape([top(u, v), top(u + du * .1, v), top(u, v + dv * .22)]); fill(c, q, at(g, u ? 2.900 : 3.700)); }; if (o.metal) { cor(0, 1, 1, -1); cor(1, 1, -1, -1); cor(0, 0, 1, 1); cor(1, 0, -1, 1); } else if (S.fine) [[0, 1], [1, 1]].forEach(([u, v]) => { const q = top(u, v); el(c, q[0] + (u ? -1 : 1), q[1] - .2, 1.600, .8, alpha(at(cv, 5), .75)); }); }
    if (o.mark) { const v = S('velvet'), q = front(.76, 1 - T / h * .5), e = f(w * .27, 0, d / 2 + 3); if (S.lod) line(c, [q, [e[0], min(e[1] + 1, q[1] + 8)]], ink, 3.400); line(c, [q, [e[0], min(e[1] + 1, q[1] + 8)]], at(v, 3), 2); }
    return { top, front, side, f, h };
  }
  /* 立てて並べた本の背。書棚の1冊。(x,y) は左下 */
  function spine(c, S, x, y, w, h, hide, seed, lean = 0) {
    const R = rng(seed, 403), cv = S(hide), g = S('brass'); c.save(); c.translate(x, y); if (lean) { c.translate(lean > 0 ? w : 0, 0); c.rotate(lean); c.translate(lean > 0 ? -w : 0, 0); }
    const p = pathOf(k => { k.moveTo(0, 0); k.lineTo(0, -h + 1); k.quadraticCurveTo(w / 2, -h - 1.200, w, -h + 1); k.lineTo(w, 0); k.closePath(); }); if (S.lw) stroke(c, p, S.line('wood'), S.lw); c.fillStyle = lin(c, 0, 0, w, 0, at(cv, 1.900), at(cv, 3.600), at(cv, 2.800), at(cv, .9)); c.fill(p);
    if (S.lod) { const n = R() < .5 ? [.12, .3, .82] : [.1, .22, .7, .88], y1 = -h * .5; n.forEach(k => { line(c, [[.4, -h * k], [w / 2, -h * k + .5], [w - .4, -h * k]], alpha(at(g, 3.200), .9), .8, true); line(c, [[.4, -h * k + 1.100], [w - .4, -h * k + 1.100]], alpha(at(cv, .2), .5), .5); }); if (w > 6) { c.fillStyle = R() < .5 ? at(cv, .8) : at(S('paper'), 3); c.fillRect(1.200, y1 - h * .1, w - 2.400, h * .2); if (S.fine) for (let i = 0; i < 3; i++) line(c, [[2.200, y1 - h * .05 + i * h * .05], [w - 2.200 - R() * 1.500, y1 - h * .05 + i * h * .05]], alpha(at(g, 2), .9), .6); } }
    c.restore();
  }
  /* 書棚の1段。幅に合わせて本を詰める。背景の図書館用 */
  function shelf(c, S, x, y, w, h, seed) { const R = rng(seed, 404); let k = x; while (k < x + w - 4) { const b = R.in(5, 11); if (k + b > x + w) break; if (R() < .06) { k += R.in(3, 7); continue; } spine(c, S, k, y, b, h * R.in(.7, .97), R.pick(HIDES), (seed * 97 + round(k * 3)) | 0, R() < .1 ? R.in(.04, .12) : 0); k += b + .6; } }
  Object.assign(A.parts, { tome, spine, shelf, leaves, HIDES });

  // ===== 本（開いて置いてある）=====
  const bookShape = memo(seed => { const R = rng(seed, 411); return { seed, hide: HIDES[seed % HIDES.length], art: seed % 3, tilt: R.pm(.025), box: { x0: -50, x1: 50, y0: -52, y1: 12 }, anchors: { top: [0, -40], page: [0, -20] } }; });
  function bookDraw(c, G, o = {}) {
    const S = skin(o), { lod, fine } = S, cv = S(G.hide), pp = S('paper'), g = S('brass'), red = S('velvet'), ink = S.line('wood'), lw = S.lw, R = rng(G.seed, 412);
    contact(c, S, 84, -3, 0, 6.500); c.save(); c.rotate(G.tilt);
    // 開いた面：u は背から外へ、v は奥から手前へ
    const page = (s, lift = 0, m = 1) => (u, v) => { const up = sin(pow(u, .62) * PI) * 6.500 + u * 1.500; return [s * (u * (34 + v * 4) * m + .4), lerp(-31, -5.500, v) - up * (1 - v * .12) - lift]; };
    const cover = s => quad([[0, -31.500], [s * 38.500, -31], [s * 43.500, -1.500], [0, -2]]);
    [-1, 1].forEach(s => { const q = rim(cover(s)); if (lw) stroke(c, q, ink, lw); }); const under = shape([[-43.500, -1.500], [43.500, -1.500], [43, 1.400], [-43, 1.400]]); if (lw) stroke(c, under, ink, lw);
    [-1, 1].forEach(s => { const f = cover(s), p = rim(f); c.fillStyle = lin(c, 0, 0, s * 42, 0, at(cv, 1.400), at(cv, s < 0 ? 3.400 : 2.500)); c.fill(p); }); fill(c, under, lin(c, -43, 0, 43, 0, at(cv, 2), at(cv, 1.200), at(cv, .5)));
    if (lod) { line(c, [[-43, -1.300], [0, -1.500], [43, -1.300]], at(cv, 4.300), .8); [-1, 1].forEach(s => { const q = shape([[s * 43.500, -1.500], [s * 36, -1.600], [s * 42.300, -8.500]]); fill(c, q, at(g, s < 0 ? 3.700 : 2.900)); rivet(c, s * 41, -3.200, .8, g); fill(c, shape([[s * 43.300, -1.500], [s * 36, -1.500], [s * 36, 1.300], [s * 43, 1.300]]), at(g, s < 0 ? 2.300 : 1.500)); }); }
    // 紙の厚み：外の小口と手前
    [-1, 1].forEach(s => { const a = page(s), edge = (u, v) => { const p = a(1, u); return [p[0] + s * v * 2.200, p[1] + v * lerp(2.500, 3.800, u)]; }, fore = (u, v) => { const p = a(u, 1), y = lerp(-1.800, -2.600, u); return [p[0] + s * v * u * 2, lerp(p[1], y, v)]; }; [edge, fore].forEach(q => { if (lw) stroke(c, rim(q, 8), ink, lw * .8); }); leaves(c, fore, pp, s < 0 ? 3 : 2.700, S, G.seed + s); leaves(c, edge, pp, s < 0 ? 3.500 : 2, S, G.seed + s + 5); });
    [-1, 1].forEach(s => {
      const f = page(s), p = rim(f, 12); if (lw) stroke(c, p, ink, lw * .8); const x = s * 36; c.fillStyle = s < 0 ? lin(c, 0, 0, x, 0, [0, at(pp, 1.700)], [.1, at(pp, 3)], [.3, at(pp, 4.300)], [.7, at(pp, 4.900)], [1, at(pp, 4.300)]) : lin(c, 0, 0, x, 0, [0, at(pp, 1.900)], [.08, at(pp, 3.300)], [.3, at(pp, 4.700)], [.65, at(pp, 4.200)], [1, at(pp, 3.400)]); c.fill(p);
      if (!lod || S.pale) return; const tx = S.burnt ? '#0c080e' : S.stone ? at(pp, 1.500) : '#7a5a60', row = (v, u0, u1, a = .72, w = .85) => { const q = [], seg = 5; for (let i = 0; i <= seg; i++) q.push(f(lerp(u0, u1, i / seg), v)); line(c, q, alpha(tx, a), w, true); };
      const words = (v, u0, u1) => { let u = u0; while (u < u1 - .03) { const e = min(u1, u + R.in(.06, .17)); row(v, u, e); u = e + .032; } };
      if (s < 0) { // 左：飾り文字と本文
        const d = quad([f(.78, .12), f(.62, .12), f(.62, .4), f(.78, .4)]); fill(c, rim(d), at(red, 2.600)); stroke(c, rim(d), at(g, 3), .7); line(c, [d(.3, .85), d(.45, .5), d(.72, .15)], at(g, 4.500), .9, true); line(c, [d(.4, .6), d(.72, .5)], at(g, 4.500), .8, true); line(c, [d(.48, .45), d(.3, .22)], at(g, 4.500), .8, true);
        [.17, .27, .37].forEach(v => words(v, .13, .56)); [.5, .6, .7, .8].forEach((v, i) => words(v, .13 + (i === 3 ? .3 : 0), .86)); if (fine) line(c, [f(.12, .9), f(.5, .9), f(.88, .9)], alpha(at(g, 2), .7), .6, true);
      } else { // 右：番号で変わる図版
        const m = f(.5, .36); c.save(); c.translate(...m); c.transform(1, .06, 0, .62, 0, 0); c.strokeStyle = c.fillStyle = S.burnt || S.stone ? tx : ['#3b6d7d', '#7a4a72', '#5b7440'][G.art]; c.lineWidth = 1.100; c.lineCap = c.lineJoin = 'round';
        c.beginPath(); if (G.art === 0) { c.arc(0, 0, 9.500, 0, TAU); c.moveTo(6.500, 0); c.arc(0, 0, 6.500, 0, TAU); for (let i = 0; i < 6; i++) { const a = i * TAU / 6 - PI / 2, b = a + TAU / 3; c.moveTo(cos(a) * 6.500, sin(a) * 6.500); c.lineTo(cos(b) * 6.500, sin(b) * 6.500); } c.stroke(); } // 魔法の円
        else if (G.art === 1) { c.moveTo(0, 10); c.bezierCurveTo(-1, 3, 1, 0, 0, -4); c.moveTo(0, 5); c.quadraticCurveTo(-7, 4, -8, -2); c.quadraticCurveTo(-2, -1, 0, 5); c.moveTo(0, 2); c.quadraticCurveTo(7, 1, 8, -5); c.quadraticCurveTo(2, -4, 0, 2); c.stroke(); for (let i = 0; i < 5; i++) { const a = i * TAU / 5; el(c, cos(a) * 3.300, -8 + sin(a) * 3.300, 2, 2, S.burnt || S.stone ? tx : '#d3617f'); } } // 草花
        else { c.moveTo(-9, 8); c.lineTo(-9, -4); c.lineTo(-6, -8); c.lineTo(-3, -4); c.lineTo(-3, 1); c.lineTo(3, 1); c.lineTo(3, -7); c.lineTo(6, -12); c.lineTo(9, -7); c.lineTo(9, 8); c.closePath(); c.moveTo(-1.800, 8); c.lineTo(-1.800, 5); c.arc(0, 5, 1.800, PI, 0); c.lineTo(1.800, 8); c.stroke(); } // 塔
        c.restore(); words(.68, .14, .86); words(.78, .14, .86); words(.88, .14, .6);
      }
      if (fine) { const q = f(.98, .97); el(c, q[0], q[1], 3, 1.300, alpha(at(pp, 2), .5)); }
    });
    // とじ目の影、めくれかけの1枚、しおり
    { const f = page(1, 0), q = [f(0, 0), f(0, 1)]; line(c, q, alpha(at(pp, 0), .85), 1.200); if (lod) { const a = page(1, 2.400), t = pathOf(p => { p.moveTo(...f(.02, 1)); const e = []; for (let i = 0; i <= 8; i++) e.push(a(.04 + .9 * i / 8, 1)); A.along(p, e); p.lineTo(...f(.98, 1)); for (let i = 8; i >= 0; i--) p.lineTo(...f(i / 8, 1)); p.closePath(); }); fill(c, t, alpha(at(pp, 5), .9)); line(c, Array.from({ length: 7 }, (_, i) => a(.04 + .9 * i / 6, 1)), alpha(ink, .55), .7, true); } }
    { const f = page(-1), a = f(.05, .05), b = f(.17, 1), q = [[a[0] + .5, a[1]], [a[0] - 3, (a[1] + b[1]) / 2 - 1], [b[0], b[1]], [b[0] - 1.500, 1], [b[0] - 3.500, 5.500]]; if (lod) line(c, q, alpha(ink, .8), 3.600, true); line(c, q, at(red, 2.800), 2.300, true); if (lod) { line(c, q.slice(0, 3).map(p => [p[0] - .5, p[1]]), at(red, 4.300), .7, true); } fill(c, shape([[b[0] - 5, 4.500], [b[0] - 2, 5.500], [b[0] - 2.500, 8.500], [b[0] - 4.200, 7], [b[0] - 6, 7.800]]), at(red, 2.300)); }
    if (S.hurt) crack(c, rng(G.seed, 413), 16, -33, 22, -7, 2, pp, '#5b3a3a'); if (S.ice) { const a = page(-1), b = page(1); frost(c, rng(G.seed, 414), [[...a(1, 0), ...a(.4, 0)], [...b(.4, 0), ...b(1, 0)]], [[-42, 1, 42, 1]], .7); } if (S.wet && lod) sheen(c, [[-26, -32, 9, 1, .3], [12, -36, 10, 1, .2], [22, -12, 7, .9, .1]]);
    c.restore();
  }
  A.kinds.book = { id: 'book', name: '本', crafted: true, size: [78, 44], shape: bookShape, draw: bookDraw, box: G => G.box, seeds: [1, 2, 3, 4, 5, 6] };

  // ===== 本の山 =====
  const stackShape = memo(seed => {
    const R = rng(seed, 421), order = R.mix ? HIDES.slice() : HIDES.slice(), list = []; for (let i = order.length - 1; i > 0; i--) { const j = floor(R() * (i + 1)); [order[i], order[j]] = [order[j], order[i]]; }
    const th = [15.500, 12.500, 14.500, 11, 12.500]; let y = 0, x = 0; th.forEach((h, i) => { h += R.pm(1); x = clamp(x + R.pm(4.500), -5, 5); list.push({ x, y: -y, h, w: [68, 62, 66, 56, 52][i] + R.pm(2), d: [44, 42, 40, 38, 36][i], yaw: (i % 2 ? 1 : -1) * R.in(.08, .3) + R.pm(.05), hide: order[i], face: i === 1 || i === 3 ? 'page' : 'spine', bend: i ? 0 : 1.500, metal: i === 0 || i === 2, clasp: i === 3, mark: i === 1, seed: seed * 13 + i }); y += h - (i ? 0 : 1); });
    return { seed, list, box: { x0: -50, x1: 50, y0: -88, y1: 14 }, anchors: { top: [0, -72], grip: [0, -36] } };
  });
  function stackDraw(c, G, o = {}) {
    const S = skin(o); contact(c, S, 78, -5, 0, 9); let last;
    G.list.forEach((b, i) => { if (i && S.lod) { const p = G.list[i - 1]; c.save(); clip(c, rim(last.top, 6), () => { c.translate(2, 1.500); const q = camera(b.yaw, b.x, b.y - b.d / 2 * cos(b.yaw) * TILT); fill(c, shape([q(-b.w / 2, 0, -b.d / 2), q(b.w / 2 + 2, 0, -b.d / 2), q(b.w / 2 + 2, 0, b.d / 2 + 5), q(-b.w / 2, 0, b.d / 2 + 5)]), alpha('#170f20', .55)); }); c.restore(); void p; } last = tome(c, S, b); });
    // いちばん上に、読みかけの紙片と羽根ペン
    if (!S.burnt) { const f = last.top, pp = S('paper'), q = quad([f(.2, .22), f(.6, .12), f(.68, .7), f(.27, .82)]); if (S.lod) stroke(c, rim(q), alpha(S.line('paper'), .9), 1); fill(c, rim(q), at(pp, 4.600)); if (S.fine && !S.pale) [.3, .5, .7].forEach((v, i) => line(c, [q(.15, v), q(i === 2 ? .5 : .85, v)], alpha('#7a5a60', .7), .6)); }
    if (S.hurt) { const b = G.list[2]; crack(c, rng(G.seed, 422), b.x + 6, b.y - b.h, b.x + 12, b.y + 14, 2.700, S('oak')); }
    if (S.ice) { const f = last.top, a = f(0, 0), b = f(1, 0); frost(c, rng(G.seed, 423), [[a[0], a[1], b[0], b[1]]], G.list.filter((_, i) => i % 2 === 0).map(b => [b.x - b.w * .45, b.y - b.h + 5, b.x + b.w * .45, b.y - b.h + 5]), .85); }
    if (S.wet && S.lod) sheen(c, [[-22, -68, 14, 1, .1], [-28, -40, 8], [18, -24, 9], [-14, -10, 7]]);
  }
  A.kinds.bookpile = { id: 'bookpile', name: '本の山', crafted: true, size: [74, 74], shape: stackShape, draw: stackDraw, box: G => G.box, seeds: [1, 2, 3, 4] };

  // ===== 鉢 ===== 大温室でも使う部品。(0,0) は底の中央。{style, r 口の半径, h 高さ}
  const POTS = {
    round: { mat: 'clay', prof: (r, h) => [[-h * .76, r * .93], [-h * .5, r * .92], [-h * .22, r * .78], [-h * .05, r * .62], [0, r * .6]], lip: .24, how: 'matte' },
    tall: { mat: 'clay', prof: (r, h) => [[-h * .82, r * .86], [-h * .4, r * .72], [0, r * .58]], lip: .18, how: 'matte' },
    urn: { mat: 'teal', prof: (r, h) => [[-h * .88, r * .8], [-h * .72, r * .98], [-h * .5, r * 1.060], [-h * .25, r * .84], [-h * .1, r * .55], [-h * .06, r * .62], [0, r * .68]], lip: .12, how: 'gloss' },
    bowl: { mat: 'clay', prof: (r, h) => [[-h * .75, r * .95], [-h * .4, r * .86], [-h * .12, r * .56], [0, r * .52]], lip: .24, how: 'matte' }
  };
  function pot(c, S, o = {}) {
    const { style = 'round', r = 17.500, h = 32, seed = 1, wet = 0, soil = true } = o, T = POTS[style], cl = S(T.mat), so = S('soil'), ink = S.line('clay'), lw = S.lw, R = rng(seed, 431), prof = T.prof(r, h), body = lathe(prof), rad = max(...prof.map(p => p[1])), lh = h * T.lip, y = -h;
    if (o.dish) { const d = lathe([[-4.500, r * .98], [-1, r * .8], [0, r * .76]]); if (lw) stroke(c, d, ink, lw); c.fillStyle = barrelLight(c, -r, r, cl, T.how, -.3); c.fill(d); el(c, 0, -4.500, r * .94, r * .94 * TILT, at(cl, .6)); if (S.lod) { c.strokeStyle = at(cl, 4); c.lineWidth = .7; c.beginPath(); c.ellipse(0, -4.500, r * .96, r * .96 * TILT, 0, .1, PI * .97); c.stroke(); } c.translate(0, -2.500); }
    if (lw) stroke(c, body, ink, lw); c.fillStyle = barrelLight(c, -rad, rad, cl, T.how); c.fill(body);
    clip(c, body, () => {
      c.fillStyle = lin(c, 0, y + lh, 0, y + lh + h * .2, alpha(at(cl, 0), .75), alpha(at(cl, 0), 0)); c.fillRect(-rad, y, rad * 2, h * .5); c.fillStyle = lin(c, 0, -h * .25, 0, r * TILT, alpha(at(cl, 0), 0), alpha(at(cl, 0), .4)); c.fillRect(-rad, -h * .25, rad * 2, h * .5);
      if (wet) { c.fillStyle = lin(c, 0, y, 0, -h * .1, alpha(at(cl, 0), .34), alpha(at(cl, 0), .06)); c.fillRect(-rad, y, rad * 2, h); }
      if (!S.lod) return; // ろくろ目、使いこんだ白い粉、欠け
      for (let i = 0; i < 4; i++) { const k = -h * (.12 + i * .15) + R.pm(1), w = rad * .96; c.strokeStyle = alpha(at(cl, i % 2 ? 1 : 4.300), .28); c.lineWidth = .7; c.beginPath(); c.ellipse(0, k, w, w * TILT, 0, .1, PI * .95); c.stroke(); }
      if (T.how === 'matte' && !S.stone && !S.pale && !S.burnt) { c.fillStyle = alpha('#fff0dc', .3); c.beginPath(); for (let i = 0; i < 5; i++) { const a = R.in(-1.100, .3), x = sin(a) * rad * .85, k = -h * R.in(.04, .4); sliver(c, x, k, x + R.in(3, 7), k + R.pm(.8), R.in(.8, 1.800)); } c.fill(); }
      if (o.band !== false) { const k = -h * .42, w = rad * .9; c.strokeStyle = alpha(S.stone || S.pale || S.burnt ? at(cl, 4) : T.how === 'gloss' ? at(S('brass'), 3.600) : '#fbe3c0', .85); c.lineWidth = 1; for (const e of [-3.600, 3.600]) { c.beginPath(); c.ellipse(0, k + e, w, w * TILT, 0, .04, PI * .96); c.stroke(); } c.beginPath(); for (let i = 0; i <= 14; i++) { const a = -PI / 2 + PI * i / 14, x = sin(a) * w, q = k + cos(a) * w * TILT + (i % 2 ? 2 : -2); i ? c.lineTo(x, q) : c.moveTo(x, q); } c.stroke(); }
    });
    // 口：外の帯、天端、内側の影、土
    const lip = lathe([[y, r], [y + lh, r * .97]]), top = pathOf(p => p.ellipse(0, y, r, r * TILT, 0, 0, TAU)); if (lw) { stroke(c, lip, ink, lw); stroke(c, top, ink, lw); } c.fillStyle = barrelLight(c, -r, r, cl, T.how, .25); c.fill(lip); if (S.lod) { c.strokeStyle = alpha(at(cl, .3), .7); c.lineWidth = .8; c.beginPath(); c.ellipse(0, y + lh, r * .96, r * .96 * TILT, 0, .02, PI * .98); c.stroke(); }
    fill(c, top, lin(c, -r, 0, r, 0, at(cl, 4.900), at(cl, 4.200), at(cl, 3))); el(c, 0, y + .3, r * .84, r * .84 * TILT, at(cl, .7)); if (S.lod) { c.strokeStyle = alpha(at(cl, 5), .9); c.lineWidth = .7; c.beginPath(); c.ellipse(0, y, r - .5, (r - .5) * TILT, 0, PI * .1, PI * .97); c.stroke(); }
    if (soil) { const g = pathOf(p => p.ellipse(0, y + .3, r * .84, r * .84 * TILT, 0, 0, TAU)), v = wet ? 1 : 2.300; clip(c, g, () => { el(c, 0, y + 1.800, r * .82, r * .8 * TILT, at(so, v)); if (!S.lod) return; for (let i = 0; i < 16; i++) { const a = R() * TAU, k = sqrt(R()) * r * .74, x = cos(a) * k, q = y + 1.600 + sin(a) * k * TILT; el(c, x, q, R.in(.8, 1.800), R.in(.5, 1), at(so, v + (i % 3 ? -1 : 1.300))); } if (!wet && !S.burnt) line(c, [[-6, y + 1], [-1, y + 2.500], [3, y + 1.300], [8, y + 2.800]], alpha(at(so, 0), .7), .6); }); }
    if (S.fine && o.chip !== false && seed % 2) { const a = -.6, x = sin(a) * r, q = y + cos(a) * r * TILT; fill(c, shape([[x - 1.800, q - .3], [x + 1.500, q + .3], [x + .5, q + 2.200], [x - 1, q + 1.400]]), at(cl, 4.300)); fill(c, shape([[x - 1.200, q + .1], [x + 1.200, q + .5], [x + .2, q + 1.600]]), at(cl, 1.300)); }
    return { top: y, rad: r };
  }
  /* 葉っぱを1枚。根もとから a の向きへ、droop だけ先が垂れる */
  function blade(c, S, x, y, a, l, droop, w, cols, v) {
    const ex = x + cos(a) * l, ey = y + sin(a) * l + droop, mx = x + cos(a) * l * .55, my = y + sin(a) * l * .55 - droop * .2 - l * .06, dx = ex - x, dy = ey - y, k = hypot(dx, dy), nx = -dy / k * w, ny = dx / k * w, p = pathOf(q => { q.moveTo(x, y); q.bezierCurveTo(mx + nx * .9 - dx * .25, my + ny * .9 - dy * .25, mx + nx + dx * .15, my + ny + dy * .15, ex, ey); q.bezierCurveTo(mx - nx + dx * .15, my - ny + dy * .15, mx - nx * .9 - dx * .25, my - ny * .9 - dy * .25, x, y); q.closePath(); });
    if (S.lw) stroke(c, p, S.line('leaf'), S.lw * .9); const up = ny < 0 ? 1 : -1; c.fillStyle = lin(c, mx + nx * up, my + ny * up, mx - nx * up, my - ny * up, at(cols, v + 1.100), at(cols, v), at(cols, v - 1)); c.fill(p); if (!S.lod) return;
    line(c, [[x, y], [mx, my], [lerp(mx, ex, .8), lerp(my, ey, .8)]], alpha(at(cols, v + 1.900), .85), .9, true); if (S.fine) for (let i = 1; i < 4; i++) { const u = i / 4.500, px = lerp(x, ex, u), py = lerp(lerp(y, my, u), lerp(my, ey, u), u); [-1, 1].forEach(s => line(c, [[px, py], [px + dx * .13 + nx * .5 * s, py + dy * .13 + ny * .5 * s]], alpha(at(cols, v - 1.200), .5), .5)); }
  }
  /* 花。花びら2重とおしべ。open 0〜1、(tx,ty) は顔の向き */
  function bloom(c, S, x, y, r, seed, open = 1) {
    const R = rng(seed, 432), pt = S('petal'), g = S('brass'), ink = S.stone || S.pale || S.burnt || S.ice ? S.line('leaf') : '#5c1c42'; c.save(); c.translate(x, y); c.rotate(R.pm(.25)); c.scale(1, .9);
    const petal = (a, l, w, v) => { c.save(); c.rotate(a); const p = pathOf(q => { q.moveTo(0, 1); q.bezierCurveTo(-w * 1.100, -l * .25, -w * 1.150, -l * .95, -w * .25, -l); q.quadraticCurveTo(0, -l * .9, w * .25, -l); q.bezierCurveTo(w * 1.150, -l * .95, w * 1.100, -l * .25, 0, 1); q.closePath(); }); if (S.lw) stroke(c, p, ink, S.lw * .85); const L = -cos(a) * .2 - sin(a + .7) * .55; c.fillStyle = lin(c, 0, 0, 0, -l, [0, at(pt, v - 1.200 + L)], [.45, at(pt, v + L)], [1, at(pt, v + 1.200 + L)]); c.fill(p); if (S.lod) { line(c, [[0, -l * .2], [0, -l * .72]], alpha(at(pt, v - 1.100), .5), .6); line(c, [[-w * .3, -l * .25], [-w * .42, -l * .68]], alpha(at(pt, v - 1), .4), .5); line(c, [[w * .3, -l * .25], [w * .42, -l * .68]], alpha(at(pt, v - 1), .4), .5); } c.restore(); };
    const n = 6; for (let i = 0; i < n; i++) petal((i + .5) / n * TAU + R.pm(.06), r * open, r * .5, 2.500); for (let i = 0; i < n; i++) petal(i / n * TAU + R.pm(.06), r * .74 * open, r * .4, 3.300);
    el(c, 0, 0, r * .27, r * .27, at(g, 2.300), S.lod ? alpha(at(pt, .3), .7) : 0, .7); if (S.lod) for (let i = 0; i < 9; i++) { const a = i * 2.400, k = sqrt(i / 9) * r * .22; el(c, cos(a) * k, sin(a) * k - .3, .8, .8, at(g, i % 3 ? 4 : 5)); } c.restore();
  }
  function bud(c, S, x, y, r, a = 0) { const pt = S('petal'), lf = S('leaf'), p = pathOf(q => { q.moveTo(0, 2); q.bezierCurveTo(-r, 1, -r * .95, -r * 1.200, 0, -r * 1.900); q.bezierCurveTo(r * .95, -r * 1.200, r, 1, 0, 2); q.closePath(); }); c.save(); c.translate(x, y); c.rotate(a); if (S.lw) stroke(c, p, S.line('leaf'), S.lw * .9); c.fillStyle = lin(c, -r, 0, r, 0, at(pt, 4), at(pt, 2.700), at(pt, 1.500)); c.fill(p); if (S.lod) line(c, [[-r * .1, -r * 1.700], [r * .3, -r * .8], [0, 0]], at(pt, 1), .7, true); [-1, 0, 1].forEach(s => { const q = pathOf(k => A.leaf(k, s * r * .45, 1.500, -PI / 2 + s * .3, r * 1.350, .5)); fill(c, q, at(lf, s < 0 ? 3.300 : s ? 1.800 : 2.600)); }); c.restore(); }
  Object.assign(A.parts, { pot, POTS, blade, bloom, bud });

  // ===== 鉢植え =====
  const plantShape = memo(seed => { const R = rng(seed, 441), s = seed % 2 ? 1 : -1; return { seed, s, style: ['round', 'bowl', 'tall', 'urn'][(seed - 1 + 400) % 4], bow: R.in(3, 6) * s, leaf: [0, 1, 2, 3, 4].map(i => ({ t: .16 + i * .15 + R.pm(.03), d: (i % 2 ? 1 : -1) * s, l: R.in(19, 23) - i * 2, a: R.in(.25, .5) + i * .08 })), box: { x0: -46, x1: 46, y0: -112, y1: 10 }, anchors: { top: [0, -92], pot: [0, -17], flower: [0, -78] } }; });
  function plantDraw(c, G, o = {}) {
    const S = skin(o), { lod } = S, dry = !S.wet && !S.bloom, thirsty = dry && !S.ice && !S.stone && !S.pale && !S.burnt, H = G.style === 'bowl' ? 25 : G.style === 'tall' ? 37 : 32; contact(c, S, 42, -1, 0, 5);
    // 葉の色：かわいているときは少し黄ばむ
    let lf = S('leaf'); if (thirsty) lf = lf.map((h, i) => mix(h, ['#4a4330', '#6d6636', '#948845', '#bba95a', '#dccb80', '#f0e4a8', '#fff2c4'][i] || '#f0e4a8', .5)); const burnt = S.burnt, droop = burnt ? 9 : S.wet || S.bloom ? 1 : thirsty ? 11 : 4;
    const y0 = -H + 1 - (G.style === 'round' ? 2.500 : 0), y1 = burnt ? y0 - 42 : -75;
    // 枯れた茎は、上まで伸びてから力なく折れ曲がる
    const stem = t => burnt ? [G.s * t * t * 21 - G.s * 3 * sin(t * PI), y0 - 42 * sin(t * PI * .74)] : [G.bow * sin(t * PI * .9), lerp(y0, y1, t)];
    c.save(); pot(c, S, { style: G.style, r: G.style === 'bowl' ? 20 : 17, h: H, seed: G.seed, wet: S.wet || S.bloom, dish: G.style === 'round' }); c.restore();
    const q = Array.from({ length: 7 }, (_, i) => stem(i / 6)); if (S.lw) line(c, q, S.line('leaf'), 3.300 + S.lw, true); line(c, q, at(lf, 2.300), 3.300, true); if (lod) line(c, q.map(p => [p[0] - .7, p[1]]), at(lf, 4), 1.100, true);
    if (burnt) { // 縮れて垂れた葉と、うなだれたつぼみ。土と皿のわきに落ち葉
      const dry = lf.map((h, i) => mix(h, ['#2a1720', '#4a2a28', '#6b4034', '#8d5c44', '#b08260', '#d3ac86', '#e8cda8'][i] || '#d3ac86', .55));
      G.leaf.slice(0, 4).forEach((k, i) => { const [x, y] = stem(k.t * .9 + .05); blade(c, S, x, y, k.d > 0 ? .5 : PI - .5, k.l * .5, 13 - i * 1.5, k.l * .15, dry, 2.3 + (k.d < 0 ? .5 : 0)); });
      const [x, y] = stem(1); bud(c, S, x, y, 4.6, G.s * 2.75);
      [[-7, -H - .5, .3, 8], [6, -H + .8, 2.7, 7], [G.s * 24, 1.5, G.s > 0 ? -.2 : 3.3, 10]].forEach(([u, v, r, l], i) => { const q = pathOf(k => A.leaf(k, u, v, r, l, .42)); if (S.lw && i > 1) stroke(c, q, S.line('leaf'), S.lw * .7); fill(c, q, at(dry, 2.4 + i * .5)); if (lod) line(c, [[u, v], [u + cos(r) * l * .8, v + sin(r) * l * .8]], at(dry, 1), .5); });
      return done(); }
    G.leaf.forEach((k, i) => { const [x, y] = stem(k.t), a = k.d > 0 ? -k.a : PI + k.a; blade(c, S, x, y, a, k.l, droop * (1 - i * .12) + (i < 1 ? 2 : 0), k.l * .3, lf, 2.500 + (k.d < 0 ? .5 : -.15) + i * .1); });
    const [x, y] = stem(1);
    if (S.bloom) { const side = (d, t, l, r) => { const [a, b] = stem(t), e = [a + d * l, b - l * .8]; line(c, [[a, b], [a + d * l * .7, b - l * .25], e], S.line('leaf'), 2 + S.lw, true); line(c, [[a, b], [a + d * l * .7, b - l * .25], e], at(lf, 2.600), 2, true); bloom(c, S, e[0], e[1], r, G.seed * 3 + t * 10 | 0); }; side(-1, .5, 17, 10.500); side(1, .62, 18, 9.500); bloom(c, S, x, y - 3, 16.500, G.seed); bud(c, S, x - G.s * 13, y - 17, 3.500, -G.s * .5); }
    else if (S.wet) { bloom(c, S, x, y - 3, 15, G.seed); }
    else { bud(c, S, x + (thirsty ? G.s : 0), y + (thirsty ? 1 : 0), 6, (thirsty ? 1.150 : .1) * G.s); }
    done();
    function done() {
      if (S.hurt) { crack(c, rng(G.seed, 442), -5, -H + 5, 3, -3, 2.800, S('clay')); }
      if (S.ice) { frost(c, rng(G.seed, 443), [[-16, -H - 1, 16, -H - 1]], [[-17, -H + 8, 17, -H + 8]], .8); G.leaf.forEach(k => { const [a, b] = stem(k.t); frost(c, rng(G.seed, 444), [[a, b - 2, a + k.d * k.l * .8, b - 5]].map(q => q[0] < q[2] ? q : [q[2], q[3], q[0], q[1]]), [], .55); }); }
      if (S.wet && lod) { G.leaf.forEach((k, i) => { const [a, b] = stem(k.t), px = a + k.d * k.l * .7, py = b - 3 - i * .8; el(c, px, py + .4, 1.700, 1.900, '#3b86b0'); el(c, px, py, 1.400, 1.600, '#bdeef6'); el(c, px - .4, py - .5, .5, .5, '#ffffff'); }); sheen(c, [[-11, -H + 11, 8], [8, -H + 13, 5]]); }
    }
  }
  A.kinds.pot = { id: 'pot', name: '鉢植え', crafted: true, size: [50, 90], shape: plantShape, draw: plantDraw, box: G => G.box, seeds: [1, 2, 3, 4], states: { normal: 'かわいた鉢', wet: 'ぬれて咲く', bloom: '満開' } };

  // ===== 茶わん ===== モルテン先生の茶わん。受け皿つき
  const cupShape = memo(seed => ({ seed, art: (seed - 1 + 300) % 3, dye: floor((seed - 1 + 300) / 3) % 3, turn: ((seed - 1) * .37) % .45, box: { x0: -36, x1: 40, y0: -40, y1: 8 }, anchors: { top: [0, -30], tea: [0, -25] } }));
  const CUP = { y: -26, r: 17.500 }, DYES = [[['#c2475f', '#3e7a56'], ['#35619c', '#6f9fd0'], ['#c98a34', '#8b4a6e']], [['#7a5aa0', '#4a7f62'], ['#2f7d6a', '#8cc3a6'], ['#3a5f96', '#b5473f']], [['#cf7a35', '#5d7f3c'], ['#a8455e', '#dc93a4'], ['#3f7f5a', '#c08a2e']]]; // 絵柄3種×染めの色3組
  function cupDraw(c, G, o = {}) {
    const S = skin(o), { lod, fine } = S, ch = S('china'), g = S('brass'), tea = S('tea'), ink = S.line('china'), lw = S.lw * .94, plain = S.stone || S.pale || S.burnt, paint = (h, v) => plain ? at(ch, v) : S.ice ? mix(h, '#a8d8ee', .45) : h, A1 = DYES[G.dye][G.art], { y, r } = CUP;
    contact(c, S, 52, -1, 0, 4.500);
    // 受け皿：浅いくぼみと、金の縁
    { const rx = 26.500, ry = 6.800, sy = -4.200, under = pathOf(p => { p.moveTo(-rx, sy); p.quadraticCurveTo(-15, 2.200, -11, 2); p.quadraticCurveTo(0, 3.600, 11, 2); p.quadraticCurveTo(15, 2.200, rx, sy); p.closePath(); }), rimP = pathOf(p => p.ellipse(0, sy, rx, ry, 0, 0, TAU)); if (lw) { stroke(c, under, ink, lw); stroke(c, rimP, ink, lw); } fill(c, under, lin(c, -20, 0, 22, 0, at(ch, 3), at(ch, 2), at(ch, .8))); fill(c, rimP, lin(c, -rx, sy - 4, rx, sy + 5, at(ch, 4.600), at(ch, 3.900), at(ch, 2.700))); if (lod) { el(c, 0, sy, rx - 1.100, ry - .5, null, at(g, 3), 1.100); el(c, 0, sy + .5, 17.500, 4.200, lin(c, -17, 0, 17, 0, at(ch, 2.200), at(ch, 3.500), at(ch, 4.500))); c.fillStyle = paint(A1[0], 2); for (let i = 0; i < 14; i++) { const a = i / 14 * TAU + .1 + G.turn, x = cos(a) * 22, k = sy + sin(a) * 5.500; el(c, x, k, i % 2 ? .8 : 1.350, i % 2 ? .5 : .85, paint(A1[i % 2], i % 2 ? 1.600 : 2)); } } }
    el(c, 1.500, -3.200, 13, 3.200, alpha(at(ch, 0), .55));
    // 取っ手：外と内の線で太さを作る
    { const q = [[14, -21.500], [21, -24.500], [27.500, -20], [25, -12.500], [18.500, -9], [12, -9.200]], w = 3.500; if (lw) line(c, q, ink, w + lw, true); line(c, q, at(ch, 2.300), w, true); if (lod) { line(c, q.map(p => [p[0] - .5, p[1] - .8]), at(ch, 4.500), 1.300, true); line(c, [[17.500, -25], [21, -26.300], [24, -25.700]], at(g, 3.300), 1.200, true); } }
    // わん：口の広い丸い胴と高台
    const prof = [[y, r], [y + 4, r * .985], [y + 10, r * .87], [y + 15.500, r * .66], [y + 19, r * .47], [y + 20, r * .42], [y + 22, r * .46]], body = lathe(prof, 0, .22); if (lw) stroke(c, body, ink, lw); c.fillStyle = barrelLight(c, -r, r, ch, 'gloss', .3); c.fill(body);
    clip(c, body, () => {
      c.fillStyle = lin(c, 0, -14, 0, -2, alpha(at(ch, 0), 0), alpha(at(ch, 0), .42)); c.fillRect(-20, -14, 40, 14); if (!lod) return;
      const ring = (yy, rr, w, col) => { c.strokeStyle = col; c.lineWidth = w; c.beginPath(); c.ellipse(0, yy, rr, rr * .24, 0, 0, PI); c.stroke(); }, on = (a, yy) => { const rr = yy < -20 ? r * .97 : r * .9; return [sin(a) * rr, yy + cos(a) * rr * .24]; };
      ring(y + 2.300, r * .985, .9, at(g, 3.200)); 
      if (G.art === 0) { // 花の輪と、向かい合う二羽の小鳥
        for (let i = -3; i <= 3; i++) { const a = i * .36, [x, k] = on(a, -19.500 + abs(i) * .15); if (abs(i) === 1 || i === 0) continue; el(c, x, k, 1.900 * cos(a) + .3, 1.900, paint(A1[0], 1.700)); el(c, x - .3, k - .4, .7, .7, paint('#ffd9a0', 3)); [-1, 1].forEach(s => el(c, x + s * 2.700 * cos(a), k + 1, 1.300, .7, paint(A1[1], 1.400), 0, 0, s * .5)); }
        [-1, 1].forEach(s => { const [x, k] = on(s * .3, -18.800); c.save(); c.translate(x, k); c.scale(-s, 1); c.fillStyle = paint(s < 0 ? '#3f6fa8' : '#c2475f', 1.500); c.beginPath(); c.moveTo(-4.600, -2.600); c.quadraticCurveTo(-1.500, -.8, 0, -2.400); c.quadraticCurveTo(1.500, -4, 3, -2.800); c.lineTo(4.300, -2.200); c.lineTo(3, -1.700); c.quadraticCurveTo(2.500, 1.800, -.8, 1.600); c.quadraticCurveTo(-3, 1, -4.600, -2.600); c.fill(); if (fine) el(c, 2, -2.500, .4, .4, '#fff8ee'); c.restore(); }); const [hx, hy] = on(0, -21.700); c.fillStyle = paint(A1[0], 1.600); c.beginPath(); c.moveTo(hx, hy + 2.200); c.bezierCurveTo(hx - 3.200, hy - .2, hx - 1.500, hy - 2, hx, hy - .5); c.bezierCurveTo(hx + 1.500, hy - 2, hx + 3.200, hy - .2, hx, hy + 2.200); c.fill();
      } else if (G.art === 1) { for (let i = -4; i <= 4; i++) { const a = i * .33, [x, k] = on(a, -21); c.strokeStyle = paint(A1[0], 1.500); c.lineWidth = 1; c.beginPath(); c.ellipse(x, k, 2.700 * cos(a) + .4, 3.600, 0, 0, PI); c.stroke(); el(c, x, k + 1.200, .8, .9, paint(A1[1], 1.800)); } ring(-10.500, r * .72, 1, paint(A1[0], 1.500)); }
      else { for (let i = -2; i <= 2; i++) { const a = i * .55, [x, k] = on(a, -17); c.fillStyle = paint(A1[i % 2 ? 1 : 0], 1.700); c.beginPath(); for (let j = 0; j < 8; j++) { const t = j * PI / 4 - PI / 2, q = j % 2 ? 1 : i % 2 ? 2.300 : 3.300; c.lineTo(x + cos(t) * q * cos(a), k + sin(t) * q); } c.closePath(); c.fill(); } }
      // つやの映りこみ
      c.fillStyle = plain ? alpha(at(ch, 5), .5) : '#ffffffd8'; c.beginPath(); c.moveTo(-12.800, -19.500); c.quadraticCurveTo(-12.500, -12.500, -8.500, -8.500); c.quadraticCurveTo(-10.300, -13, -10.200, -19); c.closePath(); c.fill();
    });
    if (lod) { c.strokeStyle = alpha(at(ch, .6), .6); c.lineWidth = .7; c.beginPath(); c.ellipse(0, y + 19.700, r * .43, r * .43 * .22, 0, .1, PI * .9); c.stroke(); }
    // 飲み口の厚み → 内側 → 紅茶
    const mouth = pathOf(p => p.ellipse(0, y, r, r * .25, 0, 0, TAU)); if (lw) stroke(c, mouth, ink, lw); fill(c, mouth, at(ch, 4.800)); if (lod) el(c, 0, y, r - .4, r * .25 - .3, null, at(g, 3.500), .9); const inn = pathOf(p => p.ellipse(0, y + .2, r - 1.700, r * .25 - 1, 0, 0, TAU)); fill(c, inn, lin(c, -r, 0, r, 0, at(ch, 1.500), at(ch, 2.700), at(ch, 3.800)));
    clip(c, inn, () => { const ty = y + 1.300; if (S.burnt) { el(c, 0, ty + .8, r - 3, 2.700, '#160f16'); return; } if (S.ice) { el(c, 0, ty, r - 2.300, 3.200, lin(c, -12, 0, 12, 0, '#e8d2b0', '#d2a47a', '#b98a72')); c.fillStyle = '#ffffffc8'; c.beginPath(); sliver(c, -9, ty - .4, 1, ty - 1.500, .8); sliver(c, 1, ty + 1.200, 9, ty + .6, .7); c.fill(); return; } if (S.stone || S.pale) { el(c, 0, ty, r - 2.300, 3.200, at(ch, 1.500)); return; } el(c, 0, ty, r - 2.300, 3.300, lin(c, -14, 0, 13, 0, at(tea, .9), at(tea, 1.800), at(tea, 3))); if (lod) { c.strokeStyle = at(tea, 3.700); c.lineWidth = .6; c.beginPath(); c.ellipse(0, ty, r - 2.800, 2.900, 0, .15, PI * .85); c.stroke(); c.fillStyle = '#fff3dcd0'; c.beginPath(); sliver(c, -9.500, ty + .4, -2, ty - .9, .9); c.fill(); [[4, .6, 1.200], [7, -.1, .8], [2, 1.500, .7]].forEach(([a, b, q]) => { el(c, a, ty + b + .2, q, q * .55, at(tea, .6)); el(c, a, ty + b, q * .9, q * .45, '#ecc78a'); }); } });
    if (S.hurt) { crack(c, rng(G.seed, 451), 6, y + 3.500, 2, -7, 1.900, ch, '#4a3a58'); fill(c, shape([[-6, y + 3.600], [-2, y + 4.200], [-3.600, y + 7]]), at(ch, .8)); }
    if (S.ice) frost(c, rng(G.seed, 452), [[-r, y + .5, -5, y + 4]], [[-15, y + 6, 13, y + 7]], .62); if (S.wet && lod) sheen(c, [[-2, -18, 7], [8, -20, 5]]);
  }
  // 湯気。細い2本
  function cupLive(c, G, o = {}) { const S = skin(o); if (S.ice || S.stone || S.pale || S.burnt || S.wet || S.lod < 1) return; const t = o.t || 0; c.save(); c.lineCap = 'round'; for (let i = 0; i < 2; i++) { const k = (t * .28 + i * .5) % 1, x = (i ? 4 : -4) + sin(t * .7 + i * 2) * 1.200, y = CUP.y - 3 - k * 11, a = sin(k * PI) * .5; c.strokeStyle = `rgba(255,255,255,${a.toFixed(3)})`; c.lineWidth = 2.200 - k; c.beginPath(); c.moveTo(x, y + 6); c.bezierCurveTo(x + 3, y + 3, x - 3, y - 1, x + 1.500, y - 5); c.stroke(); } c.restore(); }
  A.kinds.teacup = { id: 'teacup', name: '茶わん', crafted: true, size: [50, 30], shape: cupShape, draw: cupDraw, live: cupLive, box: G => G.box, seeds: [1, 2, 3, 4, 5, 6] };
})(ObjectArt);
;

/* ==== object-art-phase3-0-d/art/bank.js ==== */
/* 素材の呼び出し口（Phase 3.0-D）。art/ のほかのファイルを全部読んだあと、最後に読み込む。
   ・paint / size / bounds / resolve の名前と引数は 3.0-B と同じ
   ・resolve … 新しい10種の対応表を足し、共通の石化が消える不具合を直した
   ・paint   … 決定済みの B′（場面単位の保存。使っている画像は捨てず、入りきらない分だけ直接描く）
   ・live / glow / lights … 毎フレーム描く小さな動き、まわりへの光、照明の計算に渡す光源 */
(A => {
  'use strict';
  const K = A.kinds, { max, min, ceil, hypot, sqrt } = Math, before = A.resolve;

  /* 人の手で作られた物の状態。上から順に調べ、当たった「姿」を1つ選ぶ。
     [姿, 条件, 素材が引き受ける旗]。引き受けた旗は rest から消えるので、共通演出と二重にならない */
  const SKINS = [
    ['pale', (s, e) => e.pale, []],
    ['stone', s => s.stone, ['stone']],
    ['burnt', s => s.burnt, ['burnt']],
    ['ice', s => s.ice, ['ice', 'wet']],
    ['warm', s => s.fire, []], // 炎そのものは共通演出が描く。素材は照り返しだけ
    ['wet', s => s.wet, []]
  ];
  // 種類ごとの差し替え。tera は生まれつきの石なので石化として扱わない
  const OWN = {
    well: { skins: [['pale', (s, e) => e.pale, []], ['burnt', s => s.burnt, ['burnt']], ['ice', s => s.ice, ['ice', 'wet']], ['empty', s => !s.wet, []], ['normal', s => s.wet, ['wet']]], drop: ['stone'] },
    pole: { skins: SKINS.filter(r => r[0] !== 'warm'), add: [['lit', s => s.fire, ['fire']], ['shine', s => s.light && !s.fire, ['light']]] },
    pot: { skins: [['pale', (s, e) => e.pale, []], ['stone', s => s.stone, ['stone', 'flower']], ['burnt', s => s.burnt || s.fire > 1, ['burnt']], ['ice', s => s.ice, ['ice', 'wet']], ['bloom', s => s.flower, ['flower']], ['warm', s => s.fire, []], ['wet', s => s.wet, []]] },
    signpost: { skins: [['blank', (s, e) => e.pale, []], ...SKINS.slice(1)] }
  };
  OWN.lamp = OWN.pole;
  /* extra.pale … 字を失った（e.lost に中身がある）とき true。
     戻り値 {state, up, rest, veil}
       rest … 共通の魔法演出（炎・浮く輪・しずく・光の星など）に渡す旗
       veil … 本編 tintOf の色の重ね塗りに渡す旗。姿を素材が描き切った旗は入らない */
  A.resolve = (kind, s = {}, extra = {}) => {
    const T = K[kind]; if (!T || !T.crafted) { const r = before(kind, s); if (T && !['rock', 'stone'].includes(T.id) && s.stone && r.state !== 'stone') r.rest.stone = s.stone; return { ...r, veil: r.rest }; }
    const own = OWN[kind] || {}, rest = { ...s }, veil = { ...s }, state = [], hit = (own.skins || SKINS).find(r => r[1](s, extra));
    if (hit) { if (hit[0] !== 'normal') state.push(hit[0]); hit[2].forEach(k => { delete rest[k]; }); delete veil[hit[0]]; hit[2].forEach(k => { delete veil[k]; }); }
    (own.add || []).forEach(r => { if (r[1](s, extra)) { state.push(r[0]); r[2].forEach(k => { delete rest[k]; delete veil[k]; }); } });
    if (s.hurt && T.hurt !== false) { state.push('hurt'); delete rest.hurt; delete veil.hurt; }
    (own.drop || []).forEach(k => { delete rest[k]; delete veil[k]; });
    return { state: state.join('+') || 'normal', up: !!s.up, rest, veil };
  };

  // ---- B′：場面単位の保存 ----
  const LIMIT = { pixels: 12e6, single: 2.6e6 }, store = new Map(), PAD = 6;
  const zero = () => ({ hits: 0, misses: 0, direct: 0, evicted: 0, ms: 0 });
  const bank = { limit: LIMIT, meter: zero(), pixels: 0, frame: 0, scene: '', get size() { return store.size; }, get bytes() { return bank.pixels * 4; }, keys: () => [...store.keys()] };
  const drop = k => { const p = store.get(k); if (!p) return; bank.pixels -= p.w * p.h; p.cv.width = p.cv.height = 0; store.delete(k); };
  bank.clear = () => { [...store.keys()].forEach(drop); bank.meter = zero(); };
  bank.tick = () => { bank.frame++; }; // 1フレームに1回呼ぶ。直前のフレームで使った画像を守るために要る
  bank.enter = scene => { if (bank.scene === scene) return; bank.scene = scene; for (const [k, p] of store) { if (bank.pixels <= LIMIT.pixels / 2) break; if (p.scene !== scene) { drop(k); bank.meter.evicted++; } } };
  // 空きを作る。いま画面で使っている画像は対象にしない
  const room = need => {
    if (need > LIMIT.pixels) return false;
    for (const [k, p] of store) { if (bank.pixels + need <= LIMIT.pixels) return true; if (p.used < bank.frame - 1) { drop(k); bank.meter.evicted++; } }
    return bank.pixels + need <= LIMIT.pixels;
  };
  const kindOf = (kind, o) => (o.was ? A.old : K)[kind];
  const keyOf = (kind, seed, o) => [o.was || '', kind, seed, o.form || '', o.state || 'normal', o.role || '', o.lod ?? 2, o.up ? 1 : 0, (o.mag || 1).toFixed(2), o.season || '', o.haze || '', o.fade ?? '', (o.far || 0).toFixed(2), o.shadow === false ? 0 : 1, o.grass === false ? 0 : 1].join('|');
  function kept(T, kind, seed, o, real) {
    const G = T.shape(seed, o), b = T.box(G), w0 = b.x1 - b.x0 + PAD * 2, h0 = b.y1 - b.y0 + PAD * 2; let q = max(.25, ceil(real * 4 - .02) / 4);
    if (w0 * h0 * q * q > LIMIT.single) q = sqrt(LIMIT.single / (w0 * h0));
    const key = keyOf(kind, seed, o) + '|' + q.toFixed(3), old = store.get(key); if (old) { bank.meter.hits++; old.used = bank.frame; store.delete(key); store.set(key, old); return old; }
    const w = ceil(w0 * q), h = ceil(h0 * q); if (!room(w * h)) { bank.meter.direct++; return null; }
    const t0 = performance.now(), cv = document.createElement('canvas'); cv.width = w; cv.height = h; const g = cv.getContext('2d');
    g.setTransform(q, 0, 0, q, (PAD - b.x0) * q, (PAD - b.y0) * q); T.draw(g, G, o);
    const p = { cv, q, w, h, x: b.x0 - PAD, y: b.y0 - PAD, used: bank.frame, scene: bank.scene }; store.set(key, p); bank.pixels += w * h; bank.meter.misses++; bank.meter.ms += performance.now() - t0; return p;
  }
  A.paint = (c, kind, seed, o = {}) => {
    const T = kindOf(kind, o), G = T.shape(seed, o);
    if (o.cache === false || o.grow < 1) { T.draw(c, G, o); return G; } // 咲いていく途中は毎回形が変わるので保存しない
    const m = c.getTransform(), p = kept(T, kind, seed, o, hypot(m.a, m.b) || 1);
    if (p) c.drawImage(p.cv, p.x, p.y, p.w / p.q, p.h / p.q); else T.draw(c, G, o);
    return G;
  };
  A.bank = bank;
  A.size = kind => K[kind].size;
  A.bounds = (kind, seed, o = {}) => { const T = kindOf(kind, o), b = T.box(T.shape(seed, o)); return { x: b.x0, y: b.y0, w: b.x1 - b.x0, h: b.y1 - b.y0 }; };

  // ---- 毎フレーム描く部分 ---- どれも素材の座標。paint と同じ変換の中で、paint のあとに呼ぶ
  // 硝子の中の炎、水面の光など。まわりは照らさない
  A.live = (c, kind, seed, o = {}) => { const T = K[kind]; if (T.live) T.live(c, T.shape(seed, o), o); };
  // 照明の計算に渡す光源の一覧 [{x, y, r, col, al, pool}]。pool があれば足もとの地面にも光が落ちる
  A.lights = (kind, seed, o = {}) => { const T = K[kind]; return T.lights ? T.lights(T.shape(seed, o), o) : []; };
  // まわりへにじむ光（加算）。背景側の照明ができるまでの仮の表示にも使える
  A.glow = (c, kind, seed, o = {}) => A.lights(kind, seed, o).forEach(l => { A.P.glow(c, l.x, l.y, l.r, l.col, l.al); if (l.pool) { c.save(); c.translate(l.x, 2); c.scale(1, .26); A.P.glow(c, 0, 0, l.pool, l.col, l.al * .8); c.restore(); } });
  A.release = '3.0-D';
})(ObjectArt);
;

/* ==== object-art-phase3-0-e/art/stuff.js ==== */
/* 魔法学院の道具（Phase 3.0-E）の共通部品。3.0-D の matter.js のあとに読み込む。
   ・足りない材質（革・骨・ろう・布・編み枝・パン・氷・水晶・花の色）を帯として足す。既存の帯は変えない
   ・ふくらんだ面、縫い目、縄、なめらかな管など、柔らかい物の筆を足す
   ・材質の置き換え（焦げ・石化・凍結・色を失う）は 3.0-D の skin にそのまま通す */
(A => {
  'use strict';
  const { rng, clamp, lerp, mix, alpha, pathOf, fill, stroke, clip, sliver, smooth, along, sides, TAU } = A, M = A.matter, { el, line, shape, at, lin, rim } = M;
  const { sin, cos, PI, max, min, hypot, sqrt, abs, atan2, round, pow } = Math;

  Object.assign(M.MAT, {
    hide:   ['#38121f', '#6a2427', '#a2432e', '#cf6b3f', '#f0a066', '#ffd9aa'],   // 赤茶の旅行鞄の革
    strap:  ['#22101f', '#41202b', '#673536', '#8e5140', '#ba7f58', '#e8bd8c'],   // 使いこんだ帯革
    wicker: ['#3b1f2e', '#6a4133', '#9f6d40', '#cc9b57', '#ecca86', '#fdeec4'],   // 編んだ柳
    crust:  ['#4a1e27', '#84402a', '#be6d30', '#e59f4a', '#f9cd80', '#fff1ca'],   // 焼けたパンの皮
    crumb:  ['#9a5f3c', '#cf9857', '#ebc684', '#f9e2b0', '#fff3d6', '#fffdf4'],   // パンの割れ目
    cloth:  ['#6d5670', '#a08aa0', '#cdbcc4', '#ece1dc', '#fdf8ec', '#ffffff'],   // 洗いざらしの布
    red:    ['#571533', '#96283a', '#cf483d', '#ee7352', '#ffa980', '#ffdcc2'],
    blue:   ['#1c2c5c', '#2a5189', '#3b80b6', '#64b1d4', '#a5dbe7', '#e3f8f5'],
    sun:    ['#7c3f22', '#c47c27', '#efb23b', '#ffd766', '#fff0a6', '#fffbe0'],
    violet: ['#33225f', '#573f94', '#8067bf', '#a690de', '#d0c1f2', '#f4edff'],
    white:  ['#6c6390', '#a29ab8', '#d2cad8', '#f1ebe9', '#fffbf4', '#ffffff'],
    orange: ['#7b2a26', '#bb4a2a', '#e9743e', '#ff9d61', '#ffc899', '#ffebdb'],
    straw:  ['#46282c', '#7a4c32', '#b07e40', '#d9ad5a', '#f3d58c', '#fff4c8'],   // ほうきの穂
    bone:   ['#5b4053', '#8f716c', '#bd9f86', '#dec8a4', '#f5e9cc', '#fffdf2'],   // 古い骨
    wax:    ['#8c5a50', '#c38f6a', '#e6c190', '#f7e2b8', '#fef4dc', '#ffffff'],
    sea:    ['#132f50', '#1d4f70', '#317b95', '#5dabb6', '#a2d8d0', '#e6fbef'],   // 地球儀の海
    pool:   ['#123a74', '#1c61a6', '#2b93cf', '#58c1e6', '#aeeaf3', '#ffffff'], // 器の水。氷の白さと見分けられるよう、3.0-D の水より青い
    ice:    ['#3a76ad', '#6eadd6', '#a4d6ee', '#d0effa', '#eefcff', '#ffffff'],
    crystal:['#3f5596', '#6288c4', '#94c0e4', '#c6e7f6', '#effcff', '#ffffff']    // 光の言葉が宿る石
  });
  const wood = ['hide', 'strap', 'wicker', 'crust', 'crumb', 'cloth', 'red', 'blue', 'straw', 'wax'], leaf = ['sun', 'violet', 'white', 'orange'];
  wood.forEach(k => { M.KIN[k] = 'wood'; }); leaf.forEach(k => { M.KIN[k] = 'leaf'; }); // 焦げたときに炭になる物
  const INK = { bone: '#3c2440', wax: '#4a2836', cloth: '#4a3148', glass: '#20315a', straw: '#3f2230', bread: '#421a26', petal: '#5a1f42' };

  /* 材質の関数に、この工程の旗と形の指定を足す。
     S.has('spin') … 状態の名前があるか。S.form('table') … 置き方の指定があるか。S.ink('bone') … 線の色 */
  function skin(o = {}) {
    const S = M.skin(o), set = new Set(String(o.state || 'normal').split('+')), form = new Set(String(o.form || '').split('+'));
    S.has = k => set.has(k); S.form = k => form.has(k); S.state = set; S.plain = S.stone || S.pale || S.burnt; // plain＝もとの色が残っていない姿
    S.ink = k => { const h = INK[k]; return !h ? S.line(k) : S.pale ? '#7f7a9e' : S.stone ? S.line('stone') : S.burnt ? '#0e0a13' : S.ice ? mix(h, '#2c5b8e', .55) : S.role === 'scenery' ? mix(h, o.haze || A.HAZE, .3) : h; };
    S.ground = !S.up && o.shadow !== false && S.role !== 'none'; S.table = S.form('table'); S.t = o.t || 0; return S;
  }
  /* 接地の影。床では足もとに広く淡く、机や台の上では狭く濃く落とす。
     浮いているとき、輪郭だけを取り出すとき（shadow:false）は描かない */
  function ground(c, S, w, y = 0, x = 0, h) {
    if (!S.ground) return; if (!S.table) return M.contact(c, S, w, y, x, h);
    const r = w * .47, q = h ? h * .62 : max(2, r * .11); c.save(); c.translate(x + 1.2, y + .6); c.scale(1, q / r); const g = c.createRadialGradient(0, 0, r * .55, 0, 0, r); g.addColorStop(0, '#1b1026b8'); g.addColorStop(.8, '#1b102668'); g.addColorStop(1, '#1b102600'); c.fillStyle = g; c.beginPath(); c.arc(0, 0, r, 0, TAU); c.fill(); c.restore();
  }

  // ---- 柔らかい物の筆 ----
  /* 管。q は [x, y, 半径] の列。下地の線 → 丸みの明暗 → 左上の照り。取っ手、骨、縄、茎に使う */
  function tube(c, q, cols, S, o = {}) {
    const { v = 2.8, ink, hi = 1, lw = S.lw } = o, p = A.limbPath(q); if (ink && lw) stroke(c, p, ink, lw); fill(c, p, at(cols, v)); if (!S.lod) return p;
    const dx = q[q.length - 1][0] - q[0][0], dy = q[q.length - 1][1] - q[0][1], s = (-dy * -.7 + dx * -.7) < 0 ? 1 : -1; void s;
    // 進む向きの左手と右手のどちらが光に向くかを、点ごとの法線で決める
    const lit = sides(q), side = lit.L.reduce((n, k) => n + (-k[2] * .55 - k[3] * .85), 0) > 0 ? 1 : -1, sh = side > 0 ? [.25, 1] : [-1, -.25], li = side > 0 ? [-.82, -.28] : [.28, .82];
    fill(c, A.limbPath(q, ...sh), at(cols, v - 1.15)); if (hi) fill(c, A.limbPath(q, ...li), at(cols, v + 1.3 * hi)); return p;
  }
  // 点の間を滑らかに埋めた列。半径も一緒に補う
  const spline = (q, n = 5) => { const out = [], g = i => q[clamp(i, 0, q.length - 1)]; for (let i = 0; i < q.length - 1; i++) for (let j = 0; j < n; j++) { const t = j / n, a = g(i - 1), b = g(i), d = g(i + 1), e = g(i + 2); out.push(b.map((_, k) => .5 * (2 * b[k] + (d[k] - a[k]) * t + (2 * a[k] - 5 * b[k] + 4 * d[k] - e[k]) * t * t + (3 * b[k] - a[k] - 3 * d[k] + e[k]) * t * t * t))); } out.push(q[q.length - 1].slice()); return out; };
  // 縄・より糸。芯の線の上に、斜めのよりを並べる
  function cord(c, q, w, cols, S, o = {}) {
    const { ink = S.line('wood'), v = 3 } = o; if (S.lw && o.lw !== 0) line(c, q, ink, w + (o.lw ?? min(S.lw, w * .9)), true); line(c, q, at(cols, v), w, true); if (!S.lod || w < 1) return;
    const p = spline(q.map(k => [k[0], k[1]]), 4); let d = 0; c.strokeStyle = at(cols, v - 1.6); c.lineWidth = max(.4, w * .2); c.lineCap = 'butt'; c.beginPath();
    for (let i = 1; i < p.length; i++) { const [x0, y0] = p[i - 1], [x1, y1] = p[i], l = hypot(x1 - x0, y1 - y0), ux = (x1 - x0) / (l || 1), uy = (y1 - y0) / (l || 1); while (d < l) { const x = x0 + ux * d, y = y0 + uy * d, h = w * .46; c.moveTo(x - uy * h - ux * h * .8, y + ux * h - uy * h * .8); c.lineTo(x + uy * h + ux * h * .8, y - ux * h + uy * h * .8); d += w * .95; } d -= l; } c.stroke();
  }
  // 縫い目。q に沿った短い線の列
  function stitch(c, q, col, w = .7, len = 2, gap = 1.6) { c.save(); c.setLineDash([len, gap]); c.lineCap = 'butt'; c.strokeStyle = col; c.lineWidth = w; c.beginPath(); smooth(c, q, true); c.stroke(); c.restore(); }
  // ふくらんだ面。中心の左上が明るい、丸い塊の塗り
  const puff = (c, x, y, rx, ry, cols, v = 3) => { const g = c.createRadialGradient(x - rx * .32, y - ry * .5, min(rx, ry) * .1, x, y, max(rx, ry) * 1.12); [[0, v + 1.7], [.3, v + .8], [.62, v - .1], [.86, v - 1.2], [1, v - 1.7]].forEach(([k, q]) => g.addColorStop(k, at(cols, q))); return g; };
  // かすり傷。面 f の上の短い擦れ
  function wear(c, f, cols, R, n, v = 4.4, a = .5) { c.fillStyle = alpha(at(cols, v), a); c.beginPath(); for (let i = 0; i < n; i++) { const u = R.in(.04, .96), w = R.in(.08, .94), [x, y] = f(u, w), l = R.in(1.4, 4.2), t = R.pm(.5); sliver(c, x, y, x + cos(t) * l, y + sin(t) * l, R.in(.2, .5)); } c.fill(); }
  // 五つか四つの角の星。金の飾り、刺しゅう、札
  const starPath = (x, y, r, n = 4, k = .32, a0 = -PI / 2) => pathOf(p => { for (let i = 0; i < n * 2; i++) { const a = a0 + i * PI / n, q = i % 2 ? r * k : r; p.lineTo(x + cos(a) * q, y + sin(a) * q); } p.closePath(); });
  // 革の帯。面の写像 f（u が長い向き）に、厚み・縁の縫い目・使いじわを描く
  function belt(c, f, cols, S, o = {}) {
    const { v = 2.6, n = 1, stitch: st = 1, ink = S.line('wood') } = o, p = rim(f, n), a = f(.5, 0), b = f(.5, 1); c.save(); c.translate(1, 1.2); fill(c, p, alpha('#160a18', .5)); c.restore(); if (S.lod) stroke(c, p, alpha(ink, .85), 1.1);
    c.fillStyle = lin(c, a[0], a[1], b[0], b[1], at(cols, v + 1), at(cols, v + .2), at(cols, v - .8)); c.fill(p); if (!S.lod) return p;
    const tr = (w, u0 = 0, u1 = 1) => M.trail(f, w, u0, u1, max(n, 4)); line(c, tr(.06), alpha(at(cols, v + 2), .8), .5); if (st && S.fine) [.2, .8].forEach(w => stitch(c, tr(w, .01, .99), alpha(at(M.MAT.rope && S('rope'), 3.4), .8), .5, 1.3, 1.1)); return p;
  }
  // 帯革の留め具。面の上の四角い枠と、中の舌
  function buckle(c, f, cols, S, o = {}) { const { v = 3 } = o, p = rim(f), a = f(0, 0), b = f(1, 1); if (S.lod) { c.save(); c.translate(.8, 1.1); stroke(c, p, alpha('#160a18', .55), 2.4); c.restore(); stroke(c, p, S.line('metal'), 3.2); } c.strokeStyle = lin(c, a[0], a[1], b[0], b[1], at(cols, v + 1.7), at(cols, v), at(cols, v - 1.2)); c.lineWidth = 1.9; c.lineJoin = 'round'; c.stroke(p); if (S.lod) { const m = f(.5, -.02), e = f(.5, 1); line(c, [m, e], S.line('metal'), 1.9); line(c, [m, e], at(cols, v + .8), 1); el(c, a[0] + .4, a[1] + .3, .5, .5, at(cols, 5)); } }
  /* 硝子。塗りは半透明の色だけで作る。後ろの景色が実際に透ける。
     path は外形、(x0,x1) は横の範囲。k は濃さ。縁ほど濃く、左上に映りこみ */
  const glassEdge = (c, x0, x1, cols, k = 1) => { const g = c.createLinearGradient(x0, 0, x1, 0); [[0, 3.4, .62], [.08, 4.4, .34], [.2, 4.6, .12], [.55, 4, .05], [.82, 2.6, .14], [.94, 2.2, .36], [1, 3.6, .6]].forEach(([u, v, a]) => g.addColorStop(u, alpha(at(cols, v), min(1, a * k)))); return g; };
  // 湯気・煙。k＝0〜1 の間に昇って消える1本
  function wisp(c, x, y, h, k, w, t, i, col = '255,255,255', a = .5) { const q = sin(k * PI) * a; if (q <= .01) return; c.strokeStyle = `rgba(${col},${q.toFixed(3)})`; c.lineWidth = w * (1.1 - k * .5); c.lineCap = 'round'; const yy = y - k * h, s = sin(t * .9 + i * 2.1) * 1.4; c.beginPath(); c.moveTo(x + s * .4, yy + h * .34); c.bezierCurveTo(x + 3 + s, yy + h * .2, x - 3.4 + s, yy + h * .06, x + 1.4 + s, yy - h * .14); c.stroke(); }

  /* 命が宿った目。形と色は本編の共通演出（magic.js の born）と同じで、置く場所だけを素材が決める。
     gap は両目の間隔、mouth は口の高さ（0 なら口を描かない） */
  function eyes(c, S, x, y, { k = 1, gap = 8, mouth = 0, tilt = 0 } = {}) { if (!S.has('awake')) return; c.save(); c.translate(x, y); c.rotate(tilt); c.scale(k, k); [-1, 1].forEach(d => { el(c, d * gap, 0, 3.4, 5.4, '#372044', '#fff9e9', 2.2); el(c, d * gap - 1, -2, 1.15, 1.3, '#ffffff'); el(c, d * gap + 1.2, 2.2, .7, .8, '#cdb6e8'); }); if (mouth) { c.lineCap = 'round'; c.beginPath(); c.moveTo(-4, mouth); c.quadraticCurveTo(0, mouth + 4, 4, mouth); c.strokeStyle = '#fff9e9'; c.lineWidth = 3.8; c.stroke(); c.strokeStyle = '#372044'; c.lineWidth = 2; c.stroke(); } c.restore(); }
  A.soft = { INK, skin, ground, tube, spline, cord, stitch, puff, wear, starPath, belt, buckle, glassEdge, wisp, eyes };
})(ObjectArt);
;

/* ==== object-art-phase3-0-e/art/kite.js ==== */
/* 凧。竹の骨に色紙を張った手作りの凧。繕いの跡と、眠そうな顔。
   空にあるとき（up）と、地面へ降りたときで姿を変える。尾と糸は live で風になびく。
   屋根の凧（roofkite）も同じ部品を使う。 */
(A => {
  'use strict';
  const { rng, clamp, lerp, mix, alpha, pathOf, fill, stroke, clip, sliver, smooth, TAU, memo } = A, M = A.matter, { el, line, shape, at, lin } = M, E = A.soft, { tube, cord, stitch, spline } = E;
  const { sin, cos, PI, max, min, hypot, abs } = Math;
  /* 凧の面。骨の交わる点を (0,0) にした座標。上の角、左右の角、下の角 */
  const T = [0, -36], L = [-34, 0], R0 = [34, 0], B = [0, 48], EDGE = [[T, R0], [R0, B], [B, L], [L, T]];
  const SKY = { x: 0, y: -47, r: .1, sy: 1 }, LAND = { x: 0, y: -30.5, r: -.74, sy: .8 };
  const TIE = [[-19, 1], [19, 1]], KNOT = [-4, 25]; // 釣り糸は横骨の二点から取る。顔の上を横切らない
  const poseOf = up => up ? SKY : LAND;
  const place = (P, [x, y]) => { const c = cos(P.r), s = sin(P.r); return [P.x + x * c - y * s, P.y + (x * s + y * c) * P.sy]; };
  const shapeOf = memo(seed => { const R = rng(seed, 601); return { seed, patch: { x: 12 + R.pm(2), y: -13 + R.pm(2), r: .3 + R.pm(.25) }, crease: [R.pm(.2), R.pm(.2)], box: { x0: -50, x1: 56, y0: -90, y1: 21 }, sway: R() * TAU }; });
  // 紙は糸で引かれて、骨の間がわずかにへこむ
  const edge = (p, [a, b], first) => { const m = [(a[0] + b[0]) / 2 * .955, (a[1] + b[1]) / 2 * .955]; if (first) p.moveTo(...a); p.quadraticCurveTo(...m, ...b); };
  const outline = pathOf(p => { EDGE.forEach((e, i) => edge(p, e, !i)); p.closePath(); }), O = [0, 0];
  const panel = i => pathOf(p => { edge(p, EDGE[i], true); p.lineTo(...O); p.closePath(); });
  const BOWS = [['sun', .3], ['blue', .58], ['red', .84]];

  function draw(c, G, o = {}) {
    const S = E.skin(o), { lod, fine } = S, P = poseOf(S.up), ink = S.line('wood'), wood = S('oak'), rope = S('rope'), pp = S('paper'), R = rng(G.seed, 602), sky = S.up;
    if (!S.up) { c.save(); c.translate(2, 5); c.rotate(.13); E.ground(c, S, 90, 0, 0, 7.5); c.restore(); reel(c, S, -38, 8); tail(c, S, landTail(), 0); }
    c.save(); c.translate(P.x, P.y); c.scale(1, P.sy); c.rotate(P.r);
    // 骨の先：紙の外へ少し出る
    const spar = (a, b, w) => { const k = 1.075, q = [[a[0] * k, a[1] * k], [b[0] * k, b[1] * k]]; if (S.lw) line(c, q, ink, w + S.lw); line(c, q, at(wood, 3), w); };
    spar(T, B, 2.6); spar(L, R0, 2.4);
    if (S.lw) stroke(c, outline, ink, S.lw + .5);
    // 四枚の色紙。空では後ろからの光が透けて、下のほうほど明るい
    const COL = ['red', 'sun', 'blue', 'paper'], V = [2.7, 3.1, 2.7, 4.2], g = sky ? .5 : 0;
    COL.forEach((k, i) => { const p = panel(i), cols = S(k), [a, b] = EDGE[i], x = (a[0] + b[0]) / 2, y = (a[1] + b[1]) / 2; c.fillStyle = lin(c, x * .1 - 8, y * .1 - 10, x * 1.2 + 4, y * 1.2 + 8, at(cols, V[i] + .7 + g), at(cols, V[i] + g * .6), at(cols, V[i] - .75 + g)); c.fill(p); });
    if (lod) {
      clip(c, outline, () => {
        // 紙の繊維と、折りたたんだ跡
        if (fine) { c.strokeStyle = '#ffffff30'; c.lineWidth = .5; c.beginPath(); for (let i = 0; i < 26; i++) { const x = R.pm(30), y = R.in(-32, 42), a = R() * TAU, l = R.in(2, 6); c.moveTo(x, y); c.quadraticCurveTo(x + cos(a) * l * .5 + R.pm(1), y + sin(a) * l * .5 + R.pm(1), x + cos(a) * l, y + sin(a) * l); } c.stroke(); }
        [[-22, -34, 24, 30], [22, -26, -16, 40]].forEach(([a, b, d, e], i) => { line(c, [[a, b], [d, e]], alpha(ink, .13), 1); line(c, [[a + .8, b + .4], [d + .8, e + .4]], '#ffffff30', .6); void i; });
        // 裏の骨が透ける
        line(c, [T, B], alpha(ink, sky ? .34 : .24), 2.8); line(c, [L, R0], alpha(ink, sky ? .34 : .24), 2.6);
        // のりしろの折り返し
        c.save(); c.scale(.93, .93); stroke(c, outline, alpha(ink, .16), 1.6); c.restore(); c.save(); c.scale(.86, .86); c.setLineDash([4.2, 2.4]); stroke(c, outline, S.plain ? alpha(at(pp, 5), .5) : '#fff8e6e0', 1.35); c.setLineDash([]); c.restore();
        // 光は左上から。右下の端が少し沈む
        c.fillStyle = lin(c, -20, -20, 26, 34, alpha('#2a1440', 0), alpha('#2a1440', 0), alpha('#2a1440', .2)); c.fillRect(-40, -40, 80, 92);
      });
      EDGE.forEach(([a, b], i) => { const p = pathOf(q => edge(q, [a, b], true)); stroke(c, p, alpha(i > 1 ? '#fffaf0' : ink, i > 1 ? .55 : .25), .8); });
    }
    // 額の星
    { const p = E.starPath(0, -20, 8, 4, .3), q = S('sun'); if (lod) stroke(c, p, alpha(ink, .55), 1.7); fill(c, p, S.plain ? at(pp, 4.6) : at(q, 4.7)); }
    face(c, S, pp, ink, lod, fine);
    // 繕い：破れたところに布を当て、赤い糸でとめてある
    if (lod) { const { x, y, r } = G.patch, cl = S('sun'); c.save(); c.translate(x, y); c.rotate(r); const p = shape([[-4.6, -3.8], [4.2, -4.4], [4.8, 3.6], [-4, 4.2]]); c.save(); c.translate(.5, .8); fill(c, p, alpha(ink, .35)); c.restore(); stroke(c, p, alpha(ink, .7), .8); fill(c, p, at(cl, 3.6)); if (fine) { line(c, [[-4.4, -1.2], [4.4, -1.6]], alpha(at(cl, 1.6), .6), .7); line(c, [[-1.4, -4], [-1, 4]], alpha(at(cl, 1.6), .6), .7); } c.strokeStyle = S.plain ? at(pp, 1) : '#8f2140'; c.lineWidth = .8; c.beginPath(); [[-4.2, -2], [-4.2, 1.6], [4.5, -2], [4.5, 1.6], [-1.6, -4.2], [1.8, -4.2], [-1.6, 3.9], [1.8, 3.9]].forEach(([a, b], i) => { const v = i < 4; c.moveTo(a - (v ? 1.5 : 0), b - (v ? 0 : 1.5)); c.lineTo(a + (v ? 1.5 : 0), b + (v ? 0 : 1.5)); }); c.stroke(); c.restore(); }
    // 骨の先を糸で巻いてとめた所
    [[T, 0], [R0, PI / 2], [B, 0], [L, PI / 2]].forEach(([p, a]) => { c.save(); c.translate(p[0], p[1]); c.rotate(a); const d = a ? 0 : p[1] < 0 ? 1.5 : -1.5; if (S.lw) line(c, [[-2.4, d - 1.6], [2.4, d - 1.6], [2.4, d + 1.6], [-2.4, d + 1.6], [-2.4, d - 1.6]], ink, 1.8); c.fillStyle = at(rope, 3.6); c.fillRect(-2.4, d - 1.8, 4.8, 3.6); if (lod) { c.strokeStyle = at(rope, 1.6); c.lineWidth = .6; c.beginPath(); [-.9, .1, 1.1].forEach(k => { c.moveTo(-2.4, d + k); c.lineTo(2.4, d + k - .5); }); c.stroke(); } c.restore(); });
    if (S.hurt) M.crack(c, rng(G.seed, 603), -22, -2, -6, 26, 1.8, pp);
    if (S.ice) M.frost(c, rng(G.seed, 604), [[-32, -1, -1, -34], [1, -34, 32, -1]], [[-28, 7, -4, 41], [4, 41, 28, 7]], .7);
    if (S.wet && lod) M.sheen(c, [[-17, -10, 9, 1, 1.2], [-14, 8, 11, 1, 1.4], [16, 4, 9, .9, 1.7]]);
    c.restore();
    // 地面にあるときは、糸が巻き枠までゆるく伸びる
    if (!S.up) { const k = place(P, KNOT); bridle(c, S, place(P, TIE[0]), place(P, TIE[1]), k); cord(c, [k, [k[0] - 12, k[1] + 9], [k[0] - 20, k[1] + 20], [-36, 6]], 1, rope, S, { lw: 1, v: 3.6 }); }
  }
  // 気持ちよさそうな寝顔。色紙に貼った丸い紙へ、筆で描いてある
  function face(c, S, pp, ink, lod, fine) {
    const p = pathOf(q => q.ellipse(0, 4, 15, 9.6, 0, 0, TAU)); if (lod) { c.save(); c.translate(.8, 1.2); fill(c, p, alpha(ink, .3)); c.restore(); } stroke(c, p, alpha(ink, .9), 1.5); fill(c, p, lin(c, -10, -4, 12, 13, at(pp, 5), at(pp, 4.3), at(pp, 3.5))); if (S.pale) return;
    const k = S.stone ? at(pp, 1) : ink, arc = (x, s) => { c.strokeStyle = k; c.lineWidth = 1.7; c.lineCap = 'round'; c.beginPath(); c.moveTo(x - 4 * s, 3); c.quadraticCurveTo(x, 7, x + 3.6 * s, 3.2); c.stroke(); }; if (S.has('awake')) E.eyes(c, S, 0, 3, { k: .92, gap: 7.2 }); else { arc(-6.6, 1); arc(6.6, -1); } c.strokeStyle = k; c.lineCap = 'round'; // 命が宿ると、眠っていた目がひらく
    c.lineWidth = 1.2; c.beginPath(); c.moveTo(-1.9, 8.2); c.quadraticCurveTo(0, 9.9, 1.9, 8.2); c.stroke();
    if (lod && !S.plain) [-1, 1].forEach(s => el(c, s * 10, 7.4, 2.5, 1.5, S.ice ? '#9db9e6aa' : '#f3806f99')); void fine;
  }
  // 面の前で一つに結ぶ、二本の釣り糸
  const bridle = (c, S, a, b, k) => { const rope = S('rope'); [a, b].forEach(p => { line(c, [p, k], alpha(S.line('wood'), .75), 1.7); line(c, [p, k], at(rope, 4), .8); el(c, p[0], p[1], 1.2, 1.2, at(rope, 2), S.line('wood'), .5); }); el(c, k[0], k[1], 1.7, 1.7, at(rope, 4), S.line('wood'), .8); };
  // 蝶結びの飾り
  function bow(c, S, x, y, a, k, cols) { c.save(); c.translate(x, y); c.rotate(a); c.scale(k, k); const ink = S.line('wood'); [-1, 1].forEach(s => { const p = pathOf(q => { q.moveTo(0, -.8); q.quadraticCurveTo(s * 4, -6.6, s * 9.6, -5.2); q.quadraticCurveTo(s * 7.6, 0, s * 8.8, 5.4); q.quadraticCurveTo(s * 4, 4.8, 0, .8); q.closePath(); }); if (S.lw) stroke(c, p, ink, S.lw * .85); fill(c, p, lin(c, 0, -5, s * 3, 6, at(cols, s < 0 ? 4 : 3.4), at(cols, s < 0 ? 3.1 : 2.4), at(cols, 1.8))); if (S.lod) { line(c, [[s * 1.6, -.4], [s * 5, -1.6], [s * 8, -2.3]], alpha(at(cols, 1.1), .6), .7, true); line(c, [[s * 1.6, .8], [s * 6, 2.4]], alpha(at(cols, 1.1), .6), .6); } }); el(c, 0, 0, 2.1, 2.5, at(cols, 3.8), ink, S.lw ? 1.1 : 0); c.restore(); }
  function tail(c, S, q, sway) { const p = spline(q, 6), rope = S('rope'); cord(c, q, 1.5, rope, S, { lw: 1.7, v: 3.4 }); BOWS.forEach(([k, u], i) => { const j = Math.round(u * (p.length - 1)), a = p[max(0, j - 1)], b = p[min(p.length - 1, j + 1)]; bow(c, S, p[j][0], p[j][1], Math.atan2(b[1] - a[1], b[0] - a[0]) + PI / 2 + sway * (i % 2 ? .22 : -.22), S.up ? .92 : .84, S(k)); }); }
  const landTail = () => [[31, -5], [40, 1], [47, 5], [44, 11], [32, 12], [18, 9], [4, 13], [-11, 11]];
  // 糸巻き
  function reel(c, S, x, y) { const w = S('oak'), r = S('rope'), ink = S.line('wood'); c.save(); c.translate(x, y); c.rotate(-.3); const bar = (x0, y0, x1, y1, k) => { if (S.lw) line(c, [[x0, y0], [x1, y1]], ink, k + 1.8); line(c, [[x0, y0], [x1, y1]], at(w, 3.3), k); }; bar(-7.5, -6.5, -7.5, 5, 2.2); bar(7, -6.5, 7, 5, 2.2); const p = pathOf(q => q.ellipse(-.2, -1, 6.6, 4.4, 0, 0, TAU)); if (S.lw) stroke(c, p, ink, 1.7); fill(c, p, lin(c, 0, -5, 0, 4, at(r, 4.6), at(r, 3.2), at(r, 1.8))); if (S.lod) { c.strokeStyle = alpha(at(r, 1.3), .8); c.lineWidth = .55; c.beginPath(); for (let i = -2; i <= 2; i++) { c.moveTo(-6, -1 + i * 1.6); c.quadraticCurveTo(0, i * 1.7, 5.6, -1.3 + i * 1.6); } c.stroke(); } bar(-8.8, -1.2, -6.4, -1.2, 1.6); bar(6, -1.2, 8.6, -1.2, 1.6); c.restore(); }

  /* 空の凧の尾と糸。t で風になびく。drop は足もとの高さ（素材の単位）。
     渡されたときは、糸が地面の杭まで届く。渡されなければ途中で薄れて消える */
  function live(c, G, o = {}) {
    const S = E.skin(o); if (!S.up) return; const t = S.stone || S.ice ? 0 : S.t, a = G.sway, w = k => sin(t * 1.9 - k * 1.7 + a) * (S.stone || S.ice ? .3 : 1), b = place(SKY, B);
    const len = 58, q = [b]; for (let i = 1; i <= 6; i++) { const u = i / 6; q.push([b[0] + 5 * u + w(i * .55) * 9 * u + sin(u * 5) * 6, b[1] + len * u - abs(w(i * .55)) * 3 * u]); } tail(c, S, q, w(2));
    const p0 = place(SKY, TIE[0]), p1 = place(SKY, TIE[1]), n = place(SKY, KNOT), k = [n[0], n[1] + w(.5) * .7]; const drop = o.drop || 0, end = drop ? [-34, drop] : [-42, 46], mid = [lerp(k[0], end[0], .45) - 3 + w(1.2) * 2, lerp(k[1], end[1], .55)];
    const rope = S('rope'), s = [k, mid, end]; if (drop) { line(c, s, alpha(S.line('wood'), .55), 1.6, true); line(c, s, at(rope, 4), .85, true); peg(c, S, end[0], end[1]); } else { const g = (col, al) => { const m = c.createLinearGradient(k[0], k[1], end[0], end[1]); m.addColorStop(0, alpha(col, al)); m.addColorStop(.45, alpha(col, al * .8)); m.addColorStop(1, alpha(col, 0)); return m; }; line(c, s, g(S.line('wood'), .5), 1.6, true); line(c, s, g(at(rope, 4), 1), .85, true); }
    bridle(c, S, p0, p1, k);
  }
  const peg = (c, S, x, y) => { const w = S('oak'); line(c, [[x - 1, y - 7], [x + 1, y + 1]], S.line('wood'), 4.6); line(c, [[x - 1, y - 7], [x + 1, y + 1]], at(w, 3.2), 2.6); line(c, [[x - 1.6, y - 7], [x + .2, y]], at(w, 4.6), .8); };
  const anchors = (G, o = {}) => { const P = poseOf(o.up); return { top: place(P, T), tail: place(P, B), knot: place(P, KNOT), left: place(P, L), right: place(P, R0), face: place(P, [0, 4]), hold: place(P, [-20, 10]) }; };
  A.parts.kite = { bow, reel, peg };
  A.kinds.kite = { id: 'kite', name: '凧', set: 'e', crafted: true, size: [66, 90], shape: shapeOf, draw, live, anchors, box: G => G.box, reach: { x0: -50, x1: 48, y0: -90, y1: 72 }, seeds: [1, 2, 3, 4], states: { normal: '地面', up: '空' } };
  A.kinds.roofkite = { ...A.kinds.kite, id: 'roofkite' };
})(ObjectArt);
;

/* ==== object-art-phase3-0-e/art/basket.js ==== */
/* パンのかご。編んだ柳のかごに、形の違うパンを盛る。
   かごは「縦の芯」と、芯の前と後ろを交互に通る「横の編み枝」を1本ずつ描く。
   パンは番号ごとに顔ぶれと並び、焼き色が変わる。店先や市場でも使える。 */
(A => {
  'use strict';
  const { rng, clamp, lerp, mix, alpha, pathOf, fill, stroke, clip, sliver, TAU, memo } = A, M = A.matter, { el, line, shape, at, lin } = M, E = A.soft, { tube, spline, stitch, puff } = E;
  const { sin, cos, PI, max, min, abs, floor, hypot } = Math;
  const RIM = { y: -25, r: 35, sag: .27 }, BASE = { y: -3, r: 27 };
  /* パンの並び。[形, x, y, 大きさ, 傾き]。奥から手前へ */
  const SETS = [
    { back: [['baguette', -17, -36, 1, -1.06], ['baguette', 20, -36, .94, -1.86], ['boule', 2, -40, .84, .05]], front: [['boule', -17, -29.5, .82, -.12], ['crescent', 17.5, -29, .92, .14], ['bun', 1.500, -26.500, .92, 0]] },
    { back: [['boule', -13, -38, 1, -.1], ['baguette', 18, -37, 1, -1.96], ['bun', 5, -39, .8, 0]], front: [['bun', -21, -27.5, .9, 0], ['twist', 1, -28.5, .92, -.1], ['bun', 21, -28, .94, 0]] },
    { back: [['baguette', -20, -36, .96, -1.16], ['twist', 2, -39, .9, .1], ['boule', 19, -36, .8, .1]], front: [['crescent', -17, -28.5, .92, -.16], ['bun', 2, -27, .98, 0], ['boule', 20, -28.500, .7, .1]] }
  ];
  const shapeOf = memo(seed => { const R = rng(seed, 611), n = ((floor(seed) - 1) % 3 + 3) % 3, S = SETS[n], bake = R.pm(.35), pick = l => l.map(([k, x, y, s, r], i) => ({ k, x: x + R.pm(1.300), y: y + 4 + R.pm(.7), s: s * R.in(.96, 1.05), r: r + R.pm(.09), v: bake + R.pm(.3), n: floor(R() * 900) + i })); return { seed, back: pick(S.back), front: pick(S.front), lean: R.pm(1.600), cloth: R.pm(3), dye: R() < .5 ? 'red' : 'blue', box: { x0: -48, x1: 48, y0: -72, y1: 10 } }; });

  // ---- パン ---- (0,0) は中心
  const LOAF = {
    // 丸いパン。十文字の切れ目が開いて、中の生地がのぞく
    boule(c, S, R, cr, cb, ink, v) {
      const p = pathOf(q => { q.moveTo(-15.500, 2); q.bezierCurveTo(-16.500, -8, -8, -12.500, .5, -12.300); q.bezierCurveTo(9, -12.200, 16, -7, 15.500, 2); q.bezierCurveTo(15, 8, 8, 9.500, 0, 9.500); q.bezierCurveTo(-8, 9.500, -15, 8, -15.500, 2); q.closePath(); }); if (S.lw) stroke(c, p, ink, S.lw); fill(c, p, puff(c, 0, -2, 16, 12, cr, 2.900 + v)); if (!S.lod) return;
      clip(c, p, () => { c.fillStyle = lin(c, 0, 2, 0, 10, alpha(at(cr, .5), 0), alpha(at(cr, .4), .65)); c.fillRect(-18, 0, 36, 12); if (!S.plain && S.fine) { c.fillStyle = '#fffaf0'; for (let i = 0; i < 22; i++) { const a = R() * TAU, d = Math.sqrt(R()), s = R.in(.25, .6); c.globalAlpha = R.in(.3, .75); c.beginPath(); c.arc(cos(a) * d * 11 - 2, sin(a) * d * 6 - 6, s, 0, TAU); c.fill(); } c.globalAlpha = 1; } });
      [[-9.500, -5.200, 9.800, -6, 2.200], [-.5, -11.500, 1.500, 2.500, 2.300]].forEach(([a, b, d, e, w], i) => { slash(c, cr, cb, a, b, d, e, w, i ? .8 : -1.500, v); });
    },
    // 長いパン。斜めの切れ目が並ぶ。0 の向きに横たわる
    baguette(c, S, R, cr, cb, ink, v) {
      const p = pathOf(q => { q.moveTo(-23, .5); q.bezierCurveTo(-20, -6, -10, -7, 0, -7); q.bezierCurveTo(10, -7, 20, -6, 23, .3); q.bezierCurveTo(20, 6, 10, 6.800, 0, 6.800); q.bezierCurveTo(-10, 6.800, -20, 6, -23, .5); q.closePath(); }); if (S.lw) stroke(c, p, ink, S.lw); fill(c, p, lin(c, 0, -7, 0, 7, [0, at(cr, 3.300 + v)], [.3, at(cr, 3.800 + v)], [.62, at(cr, 2.500 + v)], [1, at(cr, 1.200 + v)])); if (!S.lod) return;
      clip(c, p, () => { c.fillStyle = lin(c, -23, 0, 23, 0, [0, alpha(at(cr, .8), .7)], [.16, alpha(at(cr, .8), 0)], [.84, alpha(at(cr, .8), 0)], [1, alpha(at(cr, .8), .7)]); c.fillRect(-24, -8, 48, 16); }); for (let i = 0; i < 4; i++) { const x = -14.500 + i * 9.300; slash(c, cr, cb, x - 3.300, 2.300, x + 4.600, -4.900, 2.100, -.9, v); }
    },
    // 三日月パン。巻いた段ごとに照りが入る
    crescent(c, S, R, cr, cb, ink, v) {
      const n = 7, seg = i => { const u = i / (n - 1) * 2 - 1, a = u * 1.250, x = sin(a) * 14.500, y = -cos(a) * 10.500 + 5.500, r = lerp(7.600, 2.700, pow15(abs(u))); return [x, y, r, a]; }; const all = pathOf(q => { for (let i = 0; i < n; i++) { const [x, y, r] = seg(i); q.moveTo(x + r, y); q.arc(x, y, r, 0, TAU); } }); if (S.lw) stroke(c, all, ink, S.lw * 1.900);
      [0, 6, 1, 5, 2, 4, 3].forEach(i => { const [x, y, r, a] = seg(i); c.save(); c.translate(x, y); c.rotate(a); const p = pathOf(q => q.ellipse(0, 0, r * .82, r, 0, 0, TAU)); if (S.lod) stroke(c, p, alpha(at(cr, .4), .75), 1); fill(c, p, puff(c, 0, 0, r * .82, r, cr, 2.900 + v)); if (S.lod) { c.fillStyle = alpha(at(cr, 4.900), .8); c.beginPath(); sliver(c, -r * .42, -r * .62, r * .1, -r * .74, .8, -.6); c.fill(); line(c, [[r * .5, -r * .5], [r * .62, .3], [r * .42, r * .55]], alpha(at(cr, 1.200), .5), .7, true); } c.restore(); });
    },
    // つやのある小さな丸パン。ごまつき
    bun(c, S, R, cr, cb, ink, v) {
      const p = pathOf(q => { q.moveTo(-11.500, 2.500); q.bezierCurveTo(-12.500, -5.500, -6, -9.300, 0, -9.300); q.bezierCurveTo(6, -9.300, 12.500, -5.500, 11.500, 2.500); q.bezierCurveTo(10.500, 7, 5, 7.500, 0, 7.500); q.bezierCurveTo(-5, 7.500, -10.500, 7, -11.500, 2.500); q.closePath(); }); if (S.lw) stroke(c, p, ink, S.lw); fill(c, p, puff(c, 0, -1.500, 12, 9.500, cr, 2.600 + v)); if (!S.lod) return; clip(c, p, () => { c.fillStyle = alpha(at(cb, 2.600), .85); c.beginPath(); c.moveTo(-13, 5.200); c.quadraticCurveTo(0, 7, 13, 5.200); c.lineTo(13, 10); c.lineTo(-13, 10); c.closePath(); c.fill(); });
      c.fillStyle = S.plain ? alpha(at(cr, 4.800), .6) : '#fff6d8c8'; c.beginPath(); sliver(c, -7.600, -3.400, -.5, -7.300, 1.500, -1.300); c.fill(); for (let i = 0; i < (S.fine ? 9 : 5); i++) { const a = R.in(-2.700, -.4), d = R.in(.2, .8); el(c, cos(a) * d * 8, sin(a) * d * 6.500 - 1.200, .95, .6, S.plain ? at(cr, 5) : '#fff0c4', alpha(at(cr, .8), .7), .5, a); }
    },
    // ねじりパン
    twist(c, S, R, cr, cb, ink, v) {
      const p = pathOf(q => { for (let i = 0; i < 5; i++) { const x = -14 + i * 7, r = 6.700 - abs(i - 2) * .8; q.moveTo(x + 6.500, 0); q.ellipse(x, 0, 6.500, r, 0, 0, TAU); } }); if (S.lw) stroke(c, p, ink, S.lw * 1.900); for (let i = 4; i >= 0; i--) { const x = -14 + i * 7, r = 6.700 - abs(i - 2) * .8; c.save(); c.translate(x, 0); c.rotate(.62); const q = pathOf(k => k.ellipse(0, 0, 5.200, r * 1.120, 0, 0, TAU)); if (S.lod) stroke(c, q, alpha(at(cr, .4), .75), 1); fill(c, q, puff(c, 0, -.5, 5.200, r, cr, 2.800 + v)); if (S.lod) { c.fillStyle = alpha(at(cr, 4.900), .75); c.beginPath(); sliver(c, -2.900, -1.400, -.4, -r * .85, .8, -.5); c.fill(); if (!S.plain && S.fine) { c.fillStyle = '#ffffffc0'; c.beginPath(); for (let j = 0; j < 4; j++) { const a = R.pm(3.300), b = R.in(-4, 1); c.moveTo(a + .5, b); c.arc(a, b, R.in(.3, .55), 0, TAU); } c.fill(); } } c.restore(); }
    }
  };
  const pow15 = u => Math.pow(u, 1.250);
  // クープ。開いた口の上に、めくれた皮が立つ
  function slash(c, cr, cb, x0, y0, x1, y1, w, bend, v) { c.fillStyle = at(cr, 1.300 + v); c.beginPath(); sliver(c, x0 - .3, y0 + .6, x1 + .3, y1 + .9, w * 1.550, bend); c.fill(); c.fillStyle = at(cb, 3.400 + v); c.beginPath(); sliver(c, x0, y0, x1, y1, w * 1.250, bend); c.fill(); c.strokeStyle = at(cr, 4.700 + v); c.lineWidth = .8; c.lineCap = 'round'; c.beginPath(); const dx = x1 - x0, dy = y1 - y0, l = hypot(dx, dy), nx = dy / l, ny = -dx / l, s = ny < 0 ? 1 : -1; c.moveTo(x0, y0); c.quadraticCurveTo((x0 + x1) / 2 + nx * w * .9 * s, (y0 + y1) / 2 + ny * w * .9 * s, x1, y1); c.stroke(); }
  function bread(c, S, b) { const cr = S('crust'), cb = S('crumb'), ink = S.ink('bread'); c.save(); c.translate(b.x, b.y); c.rotate(b.r); c.scale(b.s, b.s); LOAF[b.k](c, S, rng(b.n, 612), cr, cb, ink, b.v); c.restore(); }
  A.parts.bread = (c, S, kind, x, y, s = 1, r = 0, n = 1, v = 0) => bread(c, S, { k: kind, x, y, s, r, n, v }); A.parts.BREADS = Object.keys(LOAF);

  // ---- かご ----
  const radius = t => lerp(RIM.r, BASE.r, t) + sin(clamp(t, 0, 1) * PI) * 1.900, level = t => lerp(RIM.y, BASE.y, t), on = (a, t, k = 0) => { const r = radius(t) + k; return [sin(a) * r, level(t) + cos(a) * r * RIM.sag]; };
  const lit = a => 2.850 - sin(a) * 1.250 + cos(a) * .35;
  function weave(c, S, G) {
    const w = S('wicker'), ink = S.line('wood'), R = rng(G.seed, 613), rows = 6, n = S.fine ? 15 : S.lod ? 11 : 8, body = pathOf(p => { for (let i = 0; i <= 8; i++) { const q = on(-PI / 2, i / 8); i ? p.lineTo(...q) : p.moveTo(...q); } for (let i = 1; i <= 16; i++) p.lineTo(...on(-PI / 2 + i / 16 * PI, 1)); for (let i = 8; i >= 0; i--) p.lineTo(...on(PI / 2, i / 8)); for (let i = 1; i < 16; i++) p.lineTo(...on(PI / 2 - i / 16 * PI, 0)); p.closePath(); });
    if (S.lw) stroke(c, body, ink, S.lw); fill(c, body, at(w, .5)); const st = i => -PI / 2 + (i + .5) / n * PI;
    clip(c, body, () => {
      for (let i = 0; i < n; i++) { const a = st(i), q = [on(a, .02), on(a, .5), on(a, .98)]; line(c, q, at(w, lit(a) - .6), 2.100 * max(.45, cos(a)) + .3, true); }
      // 横の編み枝：芯の前へ出る区間だけを、丸みのある1本として描く。段ごとに半分ずらす
      for (let r = 0; r < rows; r++) { const t = (r + .55) / rows, h = 22 / rows * .54; for (let i = -1; i <= n; i++) { if ((i + r) & 1) continue; const a0 = st(i - .96), a1 = st(i + .96), m = [], k = 6; if (a1 < -PI / 2 || a0 > PI / 2) continue; for (let j = 0; j <= k; j++) { const a = clamp(lerp(a0, a1, j / k), -PI / 2, PI / 2), u = sin(j / k * PI); const [x, y] = on(a, t, u * 1.100); m.push([x, y, h * (.42 + .58 * u)]); } const a = clamp(st(i), -1.500, 1.500), v = lit(a) + R.pm(.35) - r * .06, p = A.limbPath(m); if (S.lod) stroke(c, p, alpha(at(w, .1), .85), .9); fill(c, p, at(w, v)); if (S.lod) { fill(c, A.limbPath(m, .3, 1), at(w, v - 1.100)); fill(c, A.limbPath(m, -.8, -.2), at(w, v + 1.250)); } } }
      c.fillStyle = lin(c, 0, RIM.y + 6, 0, RIM.y + 13, alpha(at(w, 0), .5), alpha(at(w, 0), 0)); c.fillRect(-40, RIM.y, 80, 26); c.fillStyle = lin(c, 0, -9, 0, 6, alpha(at(w, 0), 0), alpha(at(w, 0), .55)); c.fillRect(-40, -9, 80, 18);
    });
    // 底の輪
    braid(c, S, 1, 28.400, -2.200, 1.700, true);
  }
  // 縁の三つ編み。front は手前半分、そうでなければ奥半分
  function braid(c, S, seed, r, y, w, front) { const cols = S('wicker'), ink = S.line('wood'), n = S.lod ? 22 : 12, a0 = front ? 0 : PI, arc = pathOf(p => p.ellipse(0, y, r, r * RIM.sag, 0, a0, a0 + PI)); c.lineCap = 'round'; c.strokeStyle = ink; c.lineWidth = w * 2 + S.lw * .9; c.stroke(arc); c.strokeStyle = at(cols, 1.200); c.lineWidth = w * 2; c.stroke(arc); for (let i = 0; i <= n; i++) { const a = a0 + PI * (i + .1) / (n + .2), x = cos(a) * r, k = y + sin(a) * r * RIM.sag, tx = -sin(a) * r, ty = cos(a) * r * RIM.sag, l = hypot(tx, ty), v = (front ? 3.200 : 2.500) - cos(a) * 1.150, d = PI * r / n * .62 * max(.4, l / r); c.save(); c.translate(x, k); c.rotate(Math.atan2(ty, tx) + (front ? .5 : -.5)); el(c, 0, 0, d + w * .5, w * .74, at(cols, v)); if (S.lod) { el(c, front ? .2 : -.2, front ? .4 : -.3, d * .9, w * .28, at(cols, v - 1.200)); el(c, 0, front ? -.35 : .35, d * .8, w * .24, at(cols, v + 1.400)); } c.restore(); } }
  function draw(c, G, o = {}) {
    const S = E.skin(o), w = S('wicker'), ink = S.line('wood'), { lod } = S; E.ground(c, S, 74, -1, 0, 7);
    // 奥の縁とかごの中 → 布 → 奥のパン → 取っ手 → 手前のパン → かごの胴
    el(c, 0, RIM.y, RIM.r, RIM.r * RIM.sag, at(w, .3)); braid(c, S, 1, RIM.r, RIM.y, 2.100, false);
    const cl = S('cloth'), dye = S.plain ? at(cl, 2) : S.ice ? mix(at(S(G.dye), 2.400), '#9fd6ee', .4) : at(S(G.dye), 2.400); napkin(c, S, cl, ink);
    G.back.forEach(b => bread(c, S, b));
    { // 取っ手：両端を縁の内と外へ通し、つるを巻いてとめる
      const q = spline([[-34, -23, 2.200], [-33.500, -40, 2.100], [-22 + G.lean, -59, 2.100], [0 + G.lean, -66, 2.100], [22 + G.lean, -59, 2.100], [33.500, -40, 2.100], [34, -23, 2.200]], 6); tube(c, q, w, S, { v: 2.900, ink });
      if (lod) { c.lineCap = 'round'; for (let i = 1; i < q.length - 1; i++) { const [x, y] = q[i], [x1, y1] = q[i + 1], a = Math.atan2(y1 - y, x1 - x) + 1.050, v = 3 - x * .024; const d = [cos(a) * 3, sin(a) * 3]; line(c, [[x - d[0], y - d[1]], [x + d[0], y + d[1]]], at(w, v - 2), 1.800); line(c, [[x - d[0], y - d[1] - .3], [x + d[0], y + d[1] - .3]], at(w, v + .5), 1.050); } } }
    G.front.forEach(b => bread(c, S, b)); weave(c, S, G); braid(c, S, 1, RIM.r, RIM.y, 2.300, true);
    // 取っ手の根もとの、十字のとじ
    [-1, 1].forEach(s => { const x = s * 33.200, y = -22.500; [[-3, -4, 3, 4], [3, -4, -3, 4], [-3.300, 0, 3.300, 0]].forEach(([a, b, d, e]) => { line(c, [[x + a, y + b], [x + d, y + e]], ink, 3); line(c, [[x + a, y + b], [x + d, y + e]], at(w, s < 0 ? 4 : 2.700), 1.600); }); });
    drape(c, S, G, cl, dye, ink); E.eyes(c, S, 0, -13.500, { gap: 18.500, k: 1.050 });
    if (S.hurt) M.crack(c, rng(G.seed, 614), 12, -20, 21, -3, 2.200, w); if (S.ice) M.frost(c, rng(G.seed, 615), [[-34, -24, -10, -17], [8, -17, 34, -24], [-14, -50, 6, -52]], [[-32, -18, 32, -18]], .8); if (S.wet && lod) M.sheen(c, [[-24, -16, 8], [22, -17, 7], [-16, -38, 5], [4, -34, 5]]);
  }
  // かごの内側に敷いた布。奥の縁から少しのぞく
  function napkin(c, S, cl, ink) { const q = [[-31, -27], [-27, -33], [-19, -31.500], [-9, -35], [2, -32.500], [12, -35.500], [22, -32], [29, -32.500], [33, -26], [22, -18], [0, -14.500], [-22, -18]], p = pathOf(k => A.smooth(k, q)); if (S.lw) stroke(c, p, ink, S.lw * .8); fill(c, p, lin(c, -30, 0, 30, 0, at(cl, 3.700), at(cl, 3), at(cl, 1.900))); }
  // 手前に垂れた布の角。赤い星の刺しゅう
  function drape(c, S, G, cl, dye, ink) {
    const x = G.cloth - 2, y = -16.800, p = pathOf(q => { q.moveTo(x - 17.500, y - 3.200); q.quadraticCurveTo(x - 6, y - .8, x, y - 1); q.quadraticCurveTo(x + 8, y - .8, x + 18, y - 3); q.quadraticCurveTo(x + 11, y + 6, x + 5.500, y + 9.500); q.quadraticCurveTo(x + 1.500, y + 13, x - .5, y + 15.500); q.quadraticCurveTo(x - 3, y + 11.500, x - 7.500, y + 8.500); q.quadraticCurveTo(x - 13, y + 4.500, x - 17.500, y - 3.200); q.closePath(); });
    if (S.lod) { c.save(); c.translate(1.200, 1.800); fill(c, p, alpha('#1a0c1c', .45)); c.restore(); } if (S.lw) stroke(c, p, ink, S.lw * .85); fill(c, p, lin(c, x - 14, y - 2, x + 14, y + 8, at(cl, 4.700), at(cl, 4), at(cl, 2.700))); if (!S.lod) return;
    clip(c, p, () => { [[-9, 1], [6, -1]].forEach(([d, s]) => { c.fillStyle = alpha(at(cl, 1.500), .45); c.beginPath(); sliver(c, x + d * .7, y - 2, x + d * .15 + s, y + 11, 1.500, s); c.fill(); }); c.strokeStyle = dye; c.lineWidth = 1.100; c.setLineDash([2, 1.300]); c.beginPath(); c.moveTo(x - 14.500, y - 1.200); c.quadraticCurveTo(x - 9.500, y + 4.600, x - .4, y + 12.800); c.quadraticCurveTo(x + 8, y + 5, x + 14.500, y - 1); c.stroke(); c.setLineDash([]); wheat(c, x, y + 8.200, dye); });
  }
  // 焼きたての湯気。冷たい姿や石のときは立たない
  // 布の刺しゅうは麦の穂。パン屋のしるし
  function wheat(c, x, y, col) { line(c, [[x, y], [x, y - 8.400]], col, .8); c.fillStyle = col; [[-1, -2.700], [1, -2.700], [-1, -5.200], [1, -5.200], [-1, -7.600], [1, -7.600]].forEach(([d, h]) => { c.beginPath(); c.ellipse(x + d * 1.800, y + h, 1.050, 2, d * .62, 0, TAU); c.fill(); }); c.beginPath(); c.ellipse(x, y - 9.600, 1, 1.900, 0, 0, TAU); c.fill(); }
  function live(c, G, o = {}) { const S = E.skin(o); if (S.lod < 1 || S.plain || S.ice || S.wet) return; const t = S.t; c.save(); [[-15, -44], [3, -50], [18, -44]].forEach(([x, y], i) => E.wisp(c, x, y, 17, (t * .21 + i * .37) % 1, 2.500, t, i, '255,250,236', .5)); c.restore(); }
  const anchors = () => ({ grip: [0, -66], top: [0, -48], left: [-34, -24], right: [34, -24] });
  A.kinds.basket = { id: 'basket', name: 'パンのかご', set: 'e', crafted: true, size: [74, 46], shape: shapeOf, draw, live, anchors, box: G => G.box, seeds: [1, 2, 3, 4, 5, 6] };
})(ObjectArt);
;

/* ==== object-art-phase3-0-e/art/trunk.js ==== */
/* ロッタのトランク。赤茶の革を木枠に張り、鍛冶屋の家で打った大きな真鍮の角と、二本の帯で締めた旅行鞄。
   持ち主の人となりは、読ませる文字ではなく、形で見せる。
     ・留め金は槌の形、釘は打ち跡の残る丸い頭
     ・下のほうが重みで丸くふくらみ、帯は張りつめている
     ・あわてて閉めたふたに、しましまの靴下がはさまっている
   ひもの輪と取っ手の位置は、Phase 2.10 の浮遊演出がひもを結ぶ座標に合わせてある。 */
(A => {
  'use strict';
  const { rng, clamp, lerp, mix, alpha, pathOf, fill, stroke, clip, sliver, TAU, memo } = A, M = A.matter, { el, line, shape, at, lin, quad, part, cross, rim, camera, solid, rivet, TILT } = M, E = A.soft, { tube, spline, belt, buckle, stitch } = E;
  const { sin, cos, PI, max, min, hypot, abs, pow } = Math;
  const W = 86, D = 34, H = 45, LID = 30.500, YAW = -.17, RING = [36, -18], GRIP = [0, -60];
  const shapeOf = memo(seed => ({ seed, box: { x0: -56, x1: 56, y0: -68, y1: 16 } }));

  function draw(c, G, o = {}) {
    const S = E.skin(o), { lod, fine } = S, hd = S('hide'), st = S('strap'), g = S('brass'), ink = S.line('wood'), mt = S.line('metal'), R = rng(7, 621), up = S.up;
    // 浮いているときは少し見上げる。上の面が薄くなり、底の脚と桟が見える
    const y0 = up ? -5.500 : -3.500, f = camera(YAW, 0, y0), bow = 1.500, B = solid(f, -W / 2, W / 2, 0, H, -D / 2, D / 2);
    // 正面は下のほうが丸くふくらむ。(u,v) は左上から
    const front = (u, v) => { const [x, y] = B.front(u, v), k = sin(clamp(v, 0, 1) * PI * .86 + .2), e = (u - .5) * 2; return [x + e * bow * k, y + (1 - e * e) * 1.300 * v * v]; }, side = B.side, top = B.top, n = 8, vF = f.lit(0, 0, 1), vS = f.lit(1, 0, 0), vT = f.lit(0, 1, 0), lidV = 1 - LID / H;
    const edgeF = pathOf(p => { const q = []; for (let i = 0; i <= n; i++) q.push(front(i / n, 0)); for (let i = 1; i <= n; i++) q.push(front(1, i / n)); for (let i = 1; i <= n; i++) q.push(front(1 - i / n, 1)); for (let i = 1; i < n; i++) q.push(front(0, 1 - i / n)); q.forEach((k, i) => i ? p.lineTo(...k) : p.moveTo(...k)); p.closePath(); }), P = { front: edgeF, side: rim(side), top: rim(top) };
    if (!up) { E.ground(c, S, 104, .5, 0, 8.500); } feet(c, S, f, up);
    if (S.lw) Object.values(P).forEach(p => stroke(c, p, ink, S.lw));
    // ---- 革の面 ----
    fill(c, P.side, lin(c, ...side(0, 0), ...side(1, 1), at(hd, vS + .3), at(hd, vS - .6))); fill(c, P.top, lin(c, ...top(0, 0), ...top(1, 1), at(hd, vT + .2), at(hd, vT - .5), at(hd, vT - 1)));
    { const a = front(0, 0), b = front(1, 1); fill(c, edgeF, lin(c, a[0], a[1], b[0], b[1], [0, at(hd, vF + 1)], [.32, at(hd, vF + .35)], [.66, at(hd, vF - .25)], [1, at(hd, vF - 1)])); }
    if (lod) clip(c, edgeF, () => {
      // 重い中身に押された丸み：下半分に広い照りと、底の影
      const m = front(.3, .7), k = c.createRadialGradient(m[0], m[1], 2, m[0], m[1], 32); k.addColorStop(0, alpha(at(hd, 4.300), .5)); k.addColorStop(1, alpha(at(hd, 4.300), 0)); c.fillStyle = k; c.fillRect(-50, -50, 100, 60); c.fillStyle = lin(c, 0, -13, 0, 4, alpha(at(hd, .2), 0), alpha(at(hd, .2), .6)); c.fillRect(-50, -14, 100, 22);
      // 革のしぼ
      if (fine) { c.strokeStyle = alpha(at(hd, 1), .3); c.lineWidth = .45; c.beginPath(); for (let i = 0; i < 60; i++) { const [x, y] = front(R(), R()), a = R() * TAU, l = R.in(.8, 2.400); c.moveTo(x, y); c.quadraticCurveTo(x + cos(a) * l, y + sin(a) * l * .6, x + cos(a + .9) * l * 1.700, y + sin(a + .9) * l); } c.stroke(); }
      E.wear(c, front, hd, R, 34, 4.700, .5);
    });
    // 縁の当て革と縫い目
    if (lod) { [.055, .945].forEach((u, i) => { const q = Array.from({ length: 6 }, (_, j) => front(u, .04 + j * .184)); stitch(c, q, alpha(at(S('rope'), i ? 3 : 4), .9), .65, 1.700, 1.500); }); stitch(c, Array.from({ length: 9 }, (_, j) => front(.05 + j * .1125, .945)), alpha(at(S('rope'), 3.200), .85), .65, 1.700, 1.500); }
    // ---- ふた ---- 上から三分の一。影の溝と、縁を守る真鍮の押さえ
    const seam = (v0, v1) => (u, v) => front(u, lerp(v0, v1, v)), lip = seam(lidV - .055, lidV + .012), gap = seam(lidV + .012, lidV + .05);
    fill(c, rim(gap, n), at(hd, 0)); { const p = rim(lip, n), a = lip(0, 0), b = lip(1, 0); if (lod) stroke(c, p, alpha(mt, .8), .9); c.fillStyle = lin(c, a[0], 0, b[0], 0, at(g, 4.200), at(g, 3), at(g, 3.600), at(g, 1.900)); c.fill(p); if (lod) { line(c, M.trail(lip, .2, .01, .99, n), alpha(at(g, 5), .85), .6); if (fine) for (let i = 1; i < 13; i++) if (![3, 4, 9, 10, 6, 7].includes(i)) { const [x, y] = lip(i / 13, .55); el(c, x, y, .5, .5, at(g, 1.200)); } } }
    { const q = part(side, 0, 1, lidV - .055, lidV + .012), k = part(side, 0, 1, lidV + .012, lidV + .05); fill(c, rim(k), at(hd, 0)); fill(c, rim(q), at(g, 1.500)); if (lod) line(c, [q(0, .2), q(1, .2)], alpha(at(g, 3), .8), .5); }
    sock(c, S, front, lidV, ink);
    // 上の面の木枠の桟
    if (lod) [.08, .92].forEach(v => { line(c, [top(.02, v), top(.98, v)], alpha(at(hd, v < .5 ? 1.300 : 4.700), .7), .7); });
    // ---- 二本の帯 ---- 上の面から正面へ回り、張りつめて革に食いこむ
    const strapAt = (u0, u1, i) => { const wT = (u, v) => top(lerp(u0, u1, v), u), wF = (u, v) => { const q = front(lerp(u0, u1, v), u); return [q[0], q[1]]; };
      if (lod) { const s = part(front, u0 - .028, u1 + .034, .04, .97); fill(c, rim(s, n), alpha(at(hd, .2), .4)); } belt(c, wT, st, S, { v: vT - .8, n: 2 }); belt(c, wF, st, S, { v: vF + (i ? -.35 : .15), n: 8 });
      const bk = (a, b) => { const y = (u, v) => front(lerp(u0 - .018, u1 + .018, u), lerp(a, b, v)); buckle(c, y, g, S, { v: 3 + (i ? -.4 : .2) }); }; bk(.45, .6); if (fine) [.68, .76, .84].forEach(v => { const [x, y] = front((u0 + u1) / 2, v); el(c, x, y, .85, .7, at(st, 0)); el(c, x + .2, y + .4, .8, .4, alpha(at(st, 4), .6)); });
      if (lod) { const a = front(u0 - .004, .645), b = front(u1 + .004, .665); line(c, [[a[0], a[1]], [b[0], b[1]]], mt, 3); line(c, [a, b], at(st, 3), 1.800); } };
    strapAt(.155, .235, 0); strapAt(.765, .845, 1);
    // ---- 角の真鍮 ---- 槌目の残る、厚手の三つ角
    const cap = (q, u, v, w, h, k, fl) => { const e = (a, b) => q(u ? 1 - a : a, v ? 1 - b : b), p = pathOf(z => { z.moveTo(...e(0, 0)); z.lineTo(...e(w, 0)); z.quadraticCurveTo(...e(w * .92, h * .5), ...e(w * .5, h * .56)); z.quadraticCurveTo(...e(w * .36, h * .92), ...e(0, h)); z.closePath(); }), a = e(0, 0), b = e(w * .8, h * .8); c.save(); c.translate(.8, 1.100); clip(c, P[fl], () => fill(c, p, alpha('#180b18', .5))); c.restore(); if (lod) stroke(c, p, mt, 1.300); fill(c, p, lin(c, a[0], a[1], b[0], b[1], at(g, k + 1.100), at(g, k), at(g, k - .9))); if (!lod) return; if (fine) { clip(c, p, () => { for (let i = 0; i < 6; i++) { const [x, y] = e(R.in(.1, .9) * w, R.in(.1, .85) * h); el(c, x, y, 1.500, 1.100, alpha(at(g, k + (i % 2 ? 1.500 : -1)), .5)); } }); } const r = e(w * .3, h * .3); rivet(c, r[0], r[1], 1.350, g); };
    cap(side, 1, 0, .62, .24, 1.500, 'side'); cap(side, 1, 1, .62, .24, .9, 'side'); cap(top, 0, 0, .1, .5, 3.300, 'top'); cap(top, 1, 0, .1, .5, 2.400, 'top'); cap(top, 0, 1, .1, .5, 4, 'top'); cap(top, 1, 1, .1, .5, 3, 'top');
    cap(front, 0, 0, .125, .24, 3.600, 'front'); cap(front, 1, 0, .125, .24, 2.700, 'front'); cap(front, 0, 1, .125, .25, 3, 'front'); cap(front, 1, 1, .125, .25, 2, 'front'); cap(side, 0, 0, .5, .24, 1.900, 'side'); cap(side, 0, 1, .5, .25, 1.200, 'side');
    lock(c, S, front, lidV, g, mt); badge(c, S, front, g, mt, ink); label(c, S, front, ink); ringAt(c, S, g, mt); handle(c, S, f, st, g, ink, mt);
    if (S.hurt) { const a = front(.32, .4), b = front(.46, .98); M.crack(c, rng(3, 622), a[0], a[1], b[0], b[1], 2.700, hd); }
    if (S.ice) { const a = top(0, 0), b = top(1, 0), d = front(0, 0), e = front(1, 0), k = lip(0, 1), l = lip(1, 1); M.frost(c, rng(3, 623), [[a[0], a[1], b[0], b[1]], [d[0], d[1], e[0], e[1]]], [[k[0], k[1], l[0], l[1]], ...(up ? [[...front(.02, 1), ...front(.98, 1)]] : [])], .85); } { const [x, y] = front(.5, .15); E.eyes(c, S, x, y, { gap: 14.500, k: 1.150 }); } // 両目と、鼻のような錠前
    if (S.wet && lod) M.sheen(c, [[...front(.3, .1), 9, 1], [...front(.09, .45), 11, 1], [...front(.62, .5), 13, 1], [...front(.92, .42), 10, .9], [...top(.32, .4), 16, 1.100, .02]]);
  }
  // 底の桟と、四つの丸い脚。浮いたときだけ全部見える
  function feet(c, S, f, up) {
    const g = S('brass'), w = S('walnut'), ink = S.line('wood'), z = D / 2 - 2; if (up) { const q = [f(-W / 2 + 2, 0, -D / 2), f(W / 2 - 1, 0, -D / 2), f(W / 2 - 1, -1.500, D / 2 - 1), f(-W / 2 + 2, -1.500, D / 2 - 1)], b = q.map(([x, y], i) => [x, y + (i > 1 ? 2.200 : 0)]); if (S.lw) stroke(c, shape(b), ink, S.lw); fill(c, shape(b), at(S('hide'), .5)); [-.3, .3].forEach(k => { const a = f(W * k - 4, -.5, -D / 2 + 3), e = f(W * k + 4, -3, D / 2 - 2); fill(c, shape([[a[0], a[1]], [a[0] + 8, a[1]], [e[0], e[1] + .5], [e[0] - 8, e[1] + .5]]), at(w, 2.300)); }); }
    [[-W / 2 + 7, z], [W / 2 - 7, z], ...(up ? [[-W / 2 + 9, -z], [W / 2 - 6, -z]] : [])].forEach(([x, k], i) => { const [a, b] = f(x, 0, k), y = b + (up ? 2 : .8), p = pathOf(q => { q.moveTo(a - 4.200, y - 2); q.lineTo(a + 4.200, y - 2); q.quadraticCurveTo(a + 4.200, y + 2.700, a, y + 2.900); q.quadraticCurveTo(a - 4.200, y + 2.700, a - 4.200, y - 2); q.closePath(); }); if (S.lw) stroke(c, p, S.line('metal'), S.lw * .9); fill(c, p, lin(c, a - 4, 0, a + 4, 0, at(g, 3.800), at(g, 2.800), at(g, 1))); if (S.lod) el(c, a - 1.600, y + .2, .9, .7, at(g, 5)); void i; });
  }
  // はさまった靴下。橙と生成りのしま。つま先が外で折れている
  function sock(c, S, front, v, ink) {
    if (S.form('plain')) return; const [x, y] = front(.33, v + .035), a = S('orange'), b = S('cloth'), p = pathOf(q => { q.moveTo(x - 4.400, y - .5); q.lineTo(x + 4.200, y - .3); q.quadraticCurveTo(x + 4.600, y + 4, x + 5.200, y + 6.800); q.quadraticCurveTo(x + 8.600, y + 9.500, x + 7.400, y + 12); q.quadraticCurveTo(x + 5.400, y + 14, x + .8, y + 12); q.quadraticCurveTo(x - 3, y + 10.200, x - 3.700, y + 6); q.quadraticCurveTo(x - 4.300, y + 3, x - 4.400, y - .5); q.closePath(); });
    if (S.lod) { c.save(); c.translate(1.300, 1.500); fill(c, p, alpha('#1a0c1c', .5)); c.restore(); } if (S.lw) stroke(c, p, ink, S.lw * .8); fill(c, p, lin(c, x - 4, y, x + 6, y + 8, at(b, 4.400), at(b, 3.700), at(b, 2.500))); if (!S.lod) return;
    clip(c, p, () => { [[0, 2.300], [4.300, 6.600]].forEach(([k, l]) => { c.fillStyle = lin(c, x - 4, 0, x + 6, 0, at(a, 3.200), at(a, 2.600), at(a, 1.700)); c.beginPath(); c.moveTo(x - 6, y + k); c.quadraticCurveTo(x, y + k + 1, x + 7, y + k - .4); c.lineTo(x + 7, y + l - .4); c.quadraticCurveTo(x, y + l + 1, x - 6, y + l); c.closePath(); c.fill(); }); el(c, x + 6.200, y + 11.300, 3.600, 3.400, at(a, 2.700)); c.fillStyle = lin(c, 0, y - .5, 0, y + 3, alpha('#1a0c1c', .55), alpha('#1a0c1c', 0)); c.fillRect(x - 6, y - 1, 14, 4); line(c, [[x + 3.200, y + 6.500], [x + 1.600, y + 8.500], [x + 2, y + 10]], alpha(ink, .45), .7, true); });
  }
  // 槌の形の留め金と、鍵穴のある受け
  function lock(c, S, front, v, g, mt) {
    const [x, y] = front(.5, v + .02), k = S('iron'), p = pathOf(q => { q.moveTo(x - 8.200, y - 1.600); q.lineTo(x + 8.200, y - 1.600); q.lineTo(x + 7.600, y + 8); q.quadraticCurveTo(x, y + 14, x - 7.600, y + 8); q.closePath(); }); c.save(); c.translate(1, 1.400); fill(c, p, alpha('#160a18', .5)); c.restore(); if (S.lod) stroke(c, p, mt, 1.700); fill(c, p, lin(c, x - 7, y - 2, x + 7, y + 11, at(g, 4.300), at(g, 3), at(g, 1.700))); if (S.lod) { c.save(); c.translate(x, y + 4.500); c.scale(.8, .8); c.translate(-x, -y - 4.500); stroke(c, p, alpha(at(g, 1.300), .7), .7); c.restore(); el(c, x, y + 6.300, 1.500, 1.500, '#1a1020'); fill(c, shape([[x - .8, y + 6.500], [x + .8, y + 6.500], [x + 1.300, y + 10], [x - 1.300, y + 10]]), '#1a1020'); }
    // 槌：頭が横、柄が縦。柄の先が受けの穴に入る
    const head = shape([[x - 7, y - 10], [x + 5, y - 10], [x + 7.200, y - 8.600], [x + 7.200, y - 5.200], [x + 5, y - 3.800], [x - 7, y - 3.800]]), grip = shape([[x - 1.700, y - 4], [x + 1.700, y - 4], [x + 1.500, y + 3], [x - 1.500, y + 3]]); [grip, head].forEach((q, i) => { c.save(); c.translate(.8, 1.200); fill(c, q, alpha('#160a18', .45)); c.restore(); stroke(c, q, mt, S.lod ? 1.800 : 1.200); fill(c, q, i ? lin(c, x, y - 10, x, y - 4, at(k, 4.600), at(k, 3.200), at(k, 1.700)) : lin(c, x - 2, 0, x + 2, 0, at(S('oak'), 4), at(S('oak'), 2.300))); }); if (S.lod) { line(c, [[x - 6.200, y - 9.200], [x + 4.600, y - 9.200]], at(k, 5), .7); line(c, [[x - 4.600, y - 9.800], [x - 4.600, y - 4]], alpha(at(k, .6), .8), .7); line(c, [[x + 3.600, y - 9.800], [x + 3.600, y - 4]], alpha(at(k, .6), .8), .7); }
  }
  // 自分で打った真鍮の星
  function badge(c, S, front, g, mt) { const [x, y] = front(.318, .835), p = E.starPath(x, y, 5.600, 4, .36, -PI / 2 + .12); c.save(); c.translate(.9, 1.200); fill(c, p, alpha('#160a18', .5)); c.restore(); if (S.lod) stroke(c, p, mt, 1.500); fill(c, p, lin(c, x - 5, y - 6, x + 5, y + 6, at(g, 5), at(g, 3.700), at(g, 2))); if (S.lod) el(c, x, y, 1, 1, at(g, 1.300)); }
  // 貼り紙。炎と槌の落書き。文字は書かない
  function label(c, S, front, ink) {
    const [x, y] = front(.635, .69), pp = S('paper'); c.save(); c.translate(x, y); c.rotate(-.2); const p = shape([[-7.600, -5.800], [6.800, -6.200], [7.400, 5.200], [-6.200, 6], [-7.800, 4]]); c.save(); c.translate(.7, 1); fill(c, p, alpha('#160a18', .4)); c.restore(); if (S.lod) stroke(c, p, alpha(ink, .85), 1); fill(c, p, lin(c, -7, -6, 7, 6, at(pp, 4.500), at(pp, 3.300))); if (S.lod && !S.pale) { // 炎は中まで塗り、槌は斜めに。字に見えないように崩してある
      const k = S.plain ? at(pp, 1) : '#dd5a30', j = S.plain ? at(pp, 1) : '#5a4468', y1 = S.plain ? at(pp, 3) : '#ffc34d', fl = q => pathOf(z => { z.moveTo(-3.400, 4); z.bezierCurveTo(-7.400, 2.600, -6.400, -.8, -4.600, -2.200); z.bezierCurveTo(-4.700, -1, -4.200, -.6, -3.600, -.7); z.bezierCurveTo(-4, -2.600, -3, -4.200, -1.900, -5); z.bezierCurveTo(-2, -2.800, .4, -1.400, .1, 1.200); z.bezierCurveTo(0, 3, -1.500, 4, -3.400, 4); z.closePath(); void q; }); fill(c, fl(), k); c.save(); c.translate(-1.700, 1.600); c.scale(.5, .5); fill(c, fl(), y1); c.restore(); c.save(); c.translate(3.500, .4); c.rotate(.62); line(c, [[0, -1.500], [0, 4.300]], j, 1.100); fill(c, shape([[-2.700, -3.600], [2, -3.600], [3.200, -2.600], [2, -1.500], [-2.700, -1.500]]), j); c.restore(); } c.restore();
  }
  // ひもを結ぶ輪。右の角の板から出る
  function ringAt(c, S, g, mt) { const [x, y] = RING; const p = pathOf(q => q.ellipse(x, y + 1.300, 2.900, 3.700, .1, 0, TAU)); c.save(); c.translate(.9, 1.100); stroke(c, p, alpha('#160a18', .5), 1.900); c.restore(); if (S.lod) stroke(c, p, mt, 3.300); c.strokeStyle = lin(c, x - 3, y - 3, x + 3, y + 5, at(g, 5), at(g, 3), at(g, 1.500)); c.lineWidth = 1.800; c.stroke(p); const q = shape([[x - 2.600, y - 4.700], [x + 2.500, y - 4.500], [x + 2.300, y - 1.300], [x - 2.400, y - 1.500]]); if (S.lod) stroke(c, q, mt, 1.200); fill(c, q, at(g, 3)); if (S.lod) rivet(c, x, y - 3, .8, g); }
  // 取っ手。革を巻いた太い持ち手を、真鍮の耳で吊る
  function handle(c, S, f, st, g, ink, mt) {
    const a = f(-13.500, H, 0), b = f(13.500, H, 0), [tx, ty] = GRIP, q = spline([[a[0], a[1] - 1.500, 2.200], [a[0] + .6, a[1] - 7.500, 2.300], [tx - 7, ty + 1.700, 2.700], [tx, ty + 1.200, 3.100], [tx + 7, ty + 2.200, 2.700], [b[0] - .6, b[1] - 7.500, 2.300], [b[0], b[1] - 1.500, 2.200]], 5);
    [a, b].forEach(([x, y], i) => { const p = pathOf(k => { k.moveTo(x - 4.600, y + 1.600); k.quadraticCurveTo(x - 4.300, y - 4, x, y - 4.300); k.quadraticCurveTo(x + 4.300, y - 4, x + 4.600, y + 1.600); k.quadraticCurveTo(x, y + 3, x - 4.600, y + 1.600); k.closePath(); }); if (S.lod) stroke(c, p, mt, 1.600); fill(c, p, lin(c, x - 4, 0, x + 4, 0, at(g, 4.300 - i * .5), at(g, 2.900 - i * .4), at(g, 1.700))); if (S.lod) rivet(c, x, y - .5, 1, g); });
    tube(c, q, st, S, { v: 2.700, ink }); if (S.lod) { c.lineCap = 'round'; for (let i = 9; i < q.length - 9; i += 2) { const [x, y] = q[i], [x1, y1] = q[i + 1], t = Math.atan2(y1 - y, x1 - x) + 1.900, r = 2.900; line(c, [[x - cos(t) * r, y - sin(t) * r], [x + cos(t) * r, y + sin(t) * r]], alpha(at(st, .6), .8), .8); } const m = q.slice(8, -8).map(([x, y]) => [x - .4, y - 1.300]); line(c, m, alpha(at(st, 4.700), .8), .8, true); }
    if (S.fine && !S.form('plain')) { // 荷札。取っ手の根もとに結んだ小さな革
      const x = a[0] - 1, y = a[1] - 5, w = S.ice || S.up ? 0 : 0; line(c, [[x, y], [x - 5, y + 4 + w]], S.line('wood'), 1.600); line(c, [[x, y], [x - 5, y + 4]], at(S('rope'), 4), .8); c.save(); c.translate(x - 8.500, y + 6.500); c.rotate(-.55); const p = pathOf(k => { k.moveTo(4.500, 0); k.lineTo(2.500, -2.800); k.lineTo(-5, -2.800); k.lineTo(-5, 2.800); k.lineTo(2.500, 2.800); k.closePath(); }); stroke(c, p, ink, 1.500); fill(c, p, at(st, 3.700)); el(c, 2.500, 0, .7, .7, at(st, .5)); line(c, [[-3.800, -.8], [.8, -.8]], alpha(at(st, 1), .8), .6); line(c, [[-3.800, .9], [-.8, .9]], alpha(at(st, 1), .8), .6); c.restore(); }
  }
  /* 動作側へ渡す点。rope … ひもを結ぶ輪、grip … 取っ手の頂点、grab … 両手で支える下の角、bottom … 底の中央 */
  const anchors = (G, o = {}) => ({ rope: RING, grip: GRIP, grabL: [-43, -10], grabR: [39, -5], top: [0, -47], bottom: [0, o.up ? 6 : 4], lock: [-3, -30] });
  A.kinds.trunk = { id: 'trunk', name: 'ロッタのトランク', set: 'e', crafted: true, unique: true, size: [98, 66], shape: shapeOf, draw, anchors, box: G => G.box, seeds: [1] };
})(ObjectArt);
;

/* ==== object-art-phase3-0-e/art/flowerbed.js ==== */
/* 花壇。切り石で囲った低い丸花壇に、背の順に植えた祝いの花。
   背景の壁ぎわにある飾りの花壇（小花が一面に散る）と取り違えないよう、
     ・校章の付いた白っぽい切り石の縁と、濃い外の線
     ・奥から手前へ、チューリップ → デイジー → 桜草 と背の順にそろえた植え方
   で「手をかけて育てている一つの物」として見せる。
   乾くと首を垂れ、水をもらうと立ち上がり、花の言葉で満開になる。同じ株が、状態ごとに姿を変える。 */
(A => {
  'use strict';
  const { rng, clamp, lerp, mix, alpha, pathOf, fill, stroke, clip, sliver, TAU, memo } = A, M = A.matter, { el, line, shape, at, lin } = M, E = A.soft, { spline } = E;
  const { sin, cos, PI, max, min, abs, floor, sqrt } = Math;
  const RX = 72, SAG = .185, TOP = -16.500, FOOT = -4.500; // 縁石の半径、つぶれ具合、上の面と足もと
  const HUES = ['petal', 'sun', 'violet', 'white', 'orange'];
  const shapeOf = memo(seed => {
    const R = rng(seed, 631), list = [], row = (n, y, w, kind, h, r) => { const off = floor(R() * 5); for (let i = 0; i < n; i++) { const u = (i + .5) / n * 2 - 1, x = u * w + R.pm(2.200), yy = y + (1 - u * u) * (y > TOP ? 3 : -2.500) + R.pm(.8); list.push({ kind, x, y: yy, h: h * R.in(.84, 1.120) * (1 - abs(u) * (kind === 'tulip' ? .24 : .08)), r: r * R.in(.9, 1.120), hue: HUES[(off + i * (kind === 'prim' ? 2 : 1) + (kind === 'daisy' ? 2 : 0)) % 5], a: u * .2 + R.pm(.12), droop: (u < 0 ? -1 : 1) * (R() < .85 ? 1 : -1), n: floor(R() * 900), u }); } };
    row(7, TOP - 4, 50, 'tulip', 27, 5.400); row(8, TOP - .5, 57, 'daisy', 17.500, 5.600); row(9, TOP + 6.300, 54, 'prim', 7.500, 4.400); list.sort((a, b) => a.y - b.y); return { seed, list, box: { x0: -80, x1: 80, y0: -66, y1: 17 } };
  });
  const petalPath = (l, w) => pathOf(q => { q.moveTo(0, 0); q.bezierCurveTo(-w, -l * .3, -w * 1.050, -l * .92, 0, -l); q.bezierCurveTo(w * 1.050, -l * .92, w, -l * .3, 0, 0); q.closePath(); });
  // 花。0,0 は花の中心。open は開き具合
  const FLOWER = {
    tulip(c, S, r, cols, open, ink) {
      const w = r * (.72 + open * .3), h = r * 1.750, cup = pathOf(q => { q.moveTo(0, r * .5); q.bezierCurveTo(-w * 1.200, r * .45, -w * 1.250, -h * .45, -w * (.55 + open * .5), -h); q.quadraticCurveTo(-w * .45, -h * .8, -w * .28, -h * .62); q.quadraticCurveTo(-w * .1, -h * .95, 0, -h * 1.120); q.quadraticCurveTo(w * .1, -h * .95, w * .28, -h * .62); q.quadraticCurveTo(w * .45, -h * .8, w * (.55 + open * .5), -h); q.bezierCurveTo(w * 1.250, -h * .45, w * 1.200, r * .45, 0, r * .5); q.closePath(); });
      if (S.lw) stroke(c, cup, ink, S.lw * .85); fill(c, cup, lin(c, -w, -h * .4, w, 0, at(cols, 4), at(cols, 3), at(cols, 1.700))); if (!S.lod) return; const mid = pathOf(q => { q.moveTo(0, r * .5); q.bezierCurveTo(-w * .75, r * .1, -w * .6, -h * .6, 0, -h * .92); q.bezierCurveTo(w * .6, -h * .6, w * .75, r * .1, 0, r * .5); q.closePath(); }); stroke(c, mid, alpha(at(cols, .8), .55), .8); fill(c, mid, lin(c, -w * .5, -h, w * .5, r * .4, at(cols, 4.700), at(cols, 3.500), at(cols, 2.300))); line(c, [[0, -h * .75], [0, r * .1]], alpha(at(cols, 1.700), .5), .6);
    },
    daisy(c, S, r, cols, open, ink) {
      const n = 9, g = S('sun'), k = .55 + open * .45; for (let j = 0; j < 2; j++) for (let i = 0; i < n; i++) { const a = (i + j * .5) / n * TAU, p = petalPath(r * (j ? .82 : 1) * k, r * .23); c.save(); c.rotate(a); if (S.lw && !j) stroke(c, p, ink, S.lw * .85); c.restore(); } for (let j = 0; j < 2; j++) for (let i = 0; i < n; i++) { const a = (i + j * .5) / n * TAU, l = -cos(a - .7) * -.5, p = petalPath(r * (j ? .82 : 1) * k, r * .23); c.save(); c.rotate(a); fill(c, p, at(cols, (j ? 3.700 : 2.700) + l)); c.restore(); } el(c, 0, 0, r * .3, r * .28, at(g, 2.400), S.lod ? alpha(at(g, .4), .8) : 0, .6); if (S.lod) el(c, -r * .08, -r * .09, r * .15, r * .12, at(g, 4));
    },
    prim(c, S, r, cols, open, ink) {
      const n = 5, k = .6 + open * .4, one = pathOf(q => { const l = r * k, w = r * .5; q.moveTo(0, 0); q.bezierCurveTo(-w * 1.200, -l * .3, -w * 1.300, -l * 1.050, -w * .35, -l); q.quadraticCurveTo(0, -l * .86, w * .35, -l); q.bezierCurveTo(w * 1.300, -l * 1.050, w * 1.200, -l * .3, 0, 0); q.closePath(); }); const turn = f => { for (let i = 0; i < n; i++) { c.save(); c.rotate(i / n * TAU + .3); f(-cos(i / n * TAU + .3 - .7) * -.55); c.restore(); } }; if (S.lw) turn(() => stroke(c, one, ink, S.lw * .85)); turn(l => { fill(c, one, at(cols, 3.200 + l)); if (S.lod) line(c, [[0, -r * .25], [0, -r * .72 * k]], alpha(at(cols, 1.600), .5), .6); }); el(c, 0, 0, r * .27, r * .25, at(S('sun'), 3.400), S.lod ? alpha(at(cols, .7), .6) : 0, .6); if (S.lod) el(c, 0, .1, r * .11, r * .1, at(S('sun'), 1.200));
    }
  };
  A.parts.posy = (c, S, kind, x, y, r, hue, open = 1, a = 0) => { c.save(); c.translate(x, y); c.rotate(a); FLOWER[kind](c, S, r, S(hue), open, S.plain || S.ice ? S.line('leaf') : S.ink('petal')); c.restore(); };
  A.parts.HUES = HUES;
  /* 株の育ち。dry＝しおれ、wet＝水をもらって起きたところ、bloom＝満開、burnt＝枯れ */
  const mood = S => S.burnt ? 'burnt' : S.bloom ? 'bloom' : S.has('wet') ? 'wet' : S.stone || S.ice ? 'wet' : 'dry';

  function wall(c, S, G) {
    const st = S('stone'), sand = S.plain || S.ice ? st : st.map((h, i) => mix(h, ['#4b3444', '#7f6058', '#b3957c', '#d9c3a0', '#f2e4c6', '#fffaea'][i], .55)), ink = S.line('stone'), drum = A.parts.drum({ y0: TOP, y1: FOOT, r0: RX, r1: RX + 1.500, sag: SAG }), R = rng(G.seed, 632), ring = (r, y) => pathOf(p => p.ellipse(0, y, r, r * SAG, 0, 0, TAU));
    if (S.lw) { stroke(c, drum.body, ink, S.lw + .3); stroke(c, ring(RX + 1.500, TOP), ink, S.lw + .3); } fill(c, drum.body, at(sand, .7)); const n = 11;
    clip(c, drum.body, () => { for (let i = 0; i < n; i++) { const a0 = -PI / 2 + (i + (i ? R.pm(.06) : 0)) / n * PI + .012, a1 = -PI / 2 + (i + 1) / n * PI - .012, m = (a0 + a1) / 2; A.parts.ashlar(c, [drum(a0, .16), drum(m, .16), drum(a1, .16), drum(a1, .98), drum(m, .98), drum(a0, .98)], sand, 2.900 - sin(m) * 1.150 + cos(m) * .2 + R.pm(.3), R, S); } c.fillStyle = lin(c, 0, FOOT + 4, 0, FOOT + 15, alpha(at(sand, 0), 0), alpha(at(sand, 0), .5)); c.fillRect(-80, FOOT, 160, 20); });
    // 天端：扇形の石を並べた輪
    const face = ring(RX + 1.500, TOP), hole = ring(RX - 7, TOP + .3); fill(c, face, lin(c, -RX, 0, RX, 0, at(sand, 4.800), at(sand, 4.200), at(sand, 3.300)));
    if (S.lod) { const m = 22; for (let i = 0; i < m; i++) { const a = (i + .5) / m * TAU, p = [cos(a) * (RX - 7), TOP + sin(a) * (RX - 7) * SAG], q = [cos(a) * (RX + 1.200), TOP + sin(a) * (RX + 1.200) * SAG]; line(c, [p, q], alpha(at(sand, 1), .7), .9); line(c, [[p[0] + .9, p[1] + .2], [q[0] + .9, q[1] + .2]], alpha(at(sand, 5), .7), .6); } c.strokeStyle = alpha(at(sand, 5), .9); c.lineWidth = .8; c.beginPath(); c.ellipse(0, TOP, RX + .8, (RX + .8) * SAG, 0, .1, PI * .97); c.stroke(); c.strokeStyle = alpha(at(sand, .6), .8); c.lineWidth = .9; c.beginPath(); c.ellipse(0, TOP + 1.300, RX + .7, (RX + 1) * SAG, 0, .02, PI * .98); c.stroke(); }
    return { hole, sand };
  }
  function earth(c, S, G, hole, how) {
    const so = S('soil'), R = rng(G.seed, 633), v = how === 'dry' ? 3.300 : how === 'burnt' ? .7 : 1.400; stroke(c, hole, at(S('stone'), .5), 1); clip(c, hole, () => {
      c.fillStyle = lin(c, 0, TOP - 13, 0, TOP + 13, at(so, v - 1.300), at(so, v), at(so, v + .5)); c.fillRect(-80, TOP - 16, 160, 34); if (!S.lod) return;
      for (let i = 0; i < 46; i++) { const a = R() * TAU, k = sqrt(R()) * (RX - 9), x = cos(a) * k, y = TOP + sin(a) * k * SAG; el(c, x, y, R.in(.9, 2.200), R.in(.5, 1.100), at(so, v + (i % 3 ? -1 : 1))); }
      if (how === 'dry' && S.fine) [[-44, 1], [-14, 6], [18, 3], [46, 5], [2, -5]].forEach(([x, y], i) => { line(c, [[x - 9, TOP + y], [x - 3, TOP + y + 1.600], [x + 3, TOP + y - .3], [x + 9, TOP + y + 1.300]], at(so, .6), .85); line(c, [[x - 3, TOP + y + 1.600], [x - 1 + i % 2, TOP + y + 4]], at(so, .6), .7); });
      if (how === 'wet' || how === 'bloom') { c.fillStyle = '#d8f2ff55'; c.beginPath(); [[-40, 6], [-6, 9], [30, 7]].forEach(([x, y]) => sliver(c, x, TOP + y, x + 11, TOP + y + .6, .9)); c.fill(); }
    });
  }
  const LEAF = { dry: ['#40413a', '#6a6a3e', '#97924c', '#c0b262', '#dfd28b', '#f3ecba'], wet: ['#123f44', '#1c6250', '#2f8a50', '#5db254', '#9bd661', '#e0f3a0'], bloom: ['#123f44', '#1c6250', '#349250', '#68bd55', '#aae066', '#eaf8ac'], burnt: ['#1c121b', '#33222a', '#513639', '#73504a', '#9a7462', '#c5a48a'] };
  function plant(c, S, k, how, sway = 0) {
    const cols0 = S.stone || S.pale || S.ice ? S('leaf') : LEAF[how], cols = S.role === 'scenery' ? A.tone(cols0, S.role) : cols0, ink = S.burnt ? '#120c16' : S.line('leaf'), R = rng(k.n, 634), dry = how === 'dry', burnt = how === 'burnt', grow = how === 'bloom' ? 1.140 : how === 'wet' ? .98 : dry ? .84 : .62, h = k.h * grow, d = k.droop;
    // 茎。しおれると途中から折れて、花が下を向く
    const stem = dry ? [[0, 0], [k.a * h * .4, -h * .55], [k.a * h * .6 + d * 2.500, -h * .84], [d * h * .32 + k.a * h, -h * .72], [d * h * .42 + k.a * h, -h * .5]] : burnt ? [[0, 0], [d * 1.500, -h * .5], [d * 4, -h * .86], [d * 8.500, -h * .78]] : [[0, 0], [k.a * h * .3 + sway * .3, -h * .5], [k.a * h * .8 + sway, -h]];
    const tip = stem[stem.length - 1]; c.save(); c.translate(k.x, k.y);
    // 根もとの葉
    const leaves = k.kind === 'tulip' ? 3 : k.kind === 'daisy' ? 5 : 7, long = k.kind === 'tulip'; for (let i = 0; i < leaves; i++) { const u = (i + .5) / leaves * 2 - 1, l = (long ? h * .72 : k.kind === 'daisy' ? 9.500 : 7.500) * R.in(.85, 1.120), a = long ? -PI / 2 + u * .55 : -PI / 2 + u * 1.320, fall = dry ? l * (long ? .55 : .42) * (.4 + abs(u)) : burnt ? l * .6 : long ? l * .12 * abs(u) : 0, v = 2.700 - u * .9 + R.pm(.35); A.parts.blade(c, { ...S, lw: S.lw * .92, line: () => ink, lod: S.lod, fine: false }, u * (long ? 1.500 : 3), 0, a, burnt ? l * .7 : l, fall, l * (long ? .12 : .25), cols, v); }
    if (k.kind !== 'prim' || dry || burnt) { const w = (long ? 1.900 : 1.600) * (burnt ? .62 : dry ? .8 : 1); if (S.lw) line(c, stem, ink, w + S.lw * (dry || burnt ? .6 : .85), true); line(c, stem, at(cols, 2.400), w, true); if (S.lod) line(c, stem.map(p => [p[0] - .4, p[1]]), alpha(at(cols, 4), .8), .6, true); }
    if (burnt) { // 縮れた花がら
      const q = shape([[-1.600, -.8], [-.4, -2], [1.100, -1.500], [2, .3], [.9, 2.200], [-.3, 1.200], [-1.300, 2.500], [-2.100, .6]]); c.translate(tip[0], tip[1] + 1); c.rotate(d * .6 + R.pm(.5)); c.scale(k.r * .24, k.r * .24); if (S.lw) stroke(c, q, ink, 1.300); fill(c, q, at(cols, 2.600)); c.restore(); return; }
    const hue = S(k.hue), faded = dry && !S.stone && !S.pale ? hue.map((q, i) => mix(q, ['#5c4038', '#8a6448', '#b48e62', '#d2b482', '#e8d4a8', '#f7ecd0'][i], .42)) : hue, fi = S.plain || S.ice ? S.line('leaf') : dry ? '#5b3238' : S.ink('petal'), open = how === 'bloom' ? 1 : how === 'wet' ? .45 : 0, r = k.r * (how === 'bloom' ? (k.kind === 'prim' ? 1.200 : 1.140) : how === 'wet' ? .84 : .66);
    c.save(); c.translate(tip[0], k.kind === 'prim' && !dry ? -h : tip[1]); c.rotate(dry ? (k.kind === 'daisy' ? d * .8 : PI * .86 * d) : k.a * .8 + sway * .03); if (how === 'wet' && k.kind === 'daisy' || dry && k.kind !== 'tulip') bud(c, S, r, faded, fi, cols, how === 'wet' ? .5 : 0); else FLOWER[k.kind](c, S, r, faded, open, fi); c.restore();
    if (k.kind === 'prim' && how === 'bloom') [[-5.500, 1.800], [5.300, 1.400]].forEach(([x, y], i) => { c.save(); c.translate(x, -h + y); c.scale(.76, .76); FLOWER.prim(c, S, r, S(HUES[(HUES.indexOf(k.hue) + i + 1) % 5]), 1, fi); c.restore(); });
    if (how === 'wet' && S.fine) { el(c, tip[0] + 2.500, -h * .42, 1.200, 1.500, '#bfeaf8', '#3b86b0', .6); el(c, tip[0] + 2.200, -h * .42 - .4, .4, .4, '#ffffff'); } c.restore();
  }
  function bud(c, S, r, cols, ink, lf, open) { const p = pathOf(q => { q.moveTo(0, r * .5); q.bezierCurveTo(-r * .8, r * .4, -r * (.6 + open * .3), -r * .8, 0, -r * 1.250); q.bezierCurveTo(r * (.6 + open * .3), -r * .8, r * .8, r * .4, 0, r * .5); q.closePath(); }); if (S.lw) stroke(c, p, ink, S.lw * .8); fill(c, p, lin(c, -r * .6, 0, r * .6, 0, at(cols, 4), at(cols, 3), at(cols, 1.800))); if (S.lod) line(c, [[-r * .1, -r], [r * .15, -r * .3], [0, r * .3]], alpha(at(cols, 1), .6), .6, true); [-1, 1].forEach(s => { const q = pathOf(k => A.leaf(k, 0, r * .55, -PI / 2 + s * .55, r * .95, .4)); fill(c, q, at(lf, s < 0 ? 3 : 2)); }); }

  function draw(c, G, o = {}) {
    // 水をもらった花の色は、くすませない。土と石だけが濃くなる
    const S0 = E.skin(o), how = mood(S0), S = S0.has('wet') && !S0.plain && !S0.ice ? Object.assign(E.skin({ ...o, state: 'normal' }), { has: S0.has, hurt: S0.hurt }) : S0;
    E.ground(c, S, 158, -1, 0, 12); const { hole } = wall(c, S, G); earth(c, S, G, hole, how);
    // 下草。株の間を埋める低い葉のかたまり
    if (how !== 'burnt') { const cols = S.stone || S.pale || S.ice ? S('leaf') : LEAF[how], R = rng(G.seed, 635), n = how === 'dry' ? 7 : 11; for (let i = 0; i < n; i++) { const u = (i + .5) / n * 2 - 1, x = u * 56, y = TOP + 1.500 + (1 - u * u) * 2 + R.pm(1), k = { x, y: y - 2.500, r: how === 'dry' ? 5.500 : 8, size: how === 'dry' ? 4 : 5, n: 22, light: -.2 - u * .3, squash: .55 }; A.core(c, k, cols, rng(G.seed * 7 + i, 636)); A.paintLeaves(c, A.cluster(rng(G.seed * 7 + i, 637), k), cols, S.lod, .4); } }
    else if (S.lod) { const so = S('soil'), R = rng(G.seed, 638); clip(c, hole, () => { for (let i = 0; i < 14; i++) el(c, R.pm(56), TOP + R.in(-7, 9), R.in(2, 5), R.in(.7, 1.500), alpha(i % 3 ? '#0f0a12' : at(so, 3), .55)); }); }
    G.list.forEach(k => plant(c, S, k, how));
    // 手前の縁石へこぼれる葉と、満開のときの花びら
    const R = rng(G.seed, 639); if (how === 'bloom' && S.lod) { for (let i = 0; i < 11; i++) { const a = R.in(.15, PI - .15), x = cos(a) * (RX - R.in(-3, 4)), y = TOP + sin(a) * RX * SAG + R.pm(1), h = S(HUES[i % 5]); el(c, x, y, 2, 1.050, at(h, 3.600), alpha(S.line('leaf'), .5), .5, R.pm(1)); } }
    plaque(c, S); E.eyes(c, S, 0, TOP + RX * SAG + 5, { gap: 17, k: .95 }); // 札が鼻になる
    if (S.hurt) M.crack(c, rng(G.seed, 640), 34, TOP + 11, 41, FOOT + 11, 2.200, S('stone')); if (S.ice) { M.frost(c, rng(G.seed, 641), [[-RX, TOP, -30, TOP + 11.500], [-26, TOP + 12, 26, TOP + 12], [30, TOP + 11.500, RX, TOP]], [[-60, TOP + 9, -16, TOP + 15], [16, TOP + 15, 60, TOP + 9]], .9); G.list.filter((k, i) => i % 2 === 0).forEach((k, i) => M.frost(c, rng(G.seed + i, 642), [[k.x - 5, k.y - k.h * .9, k.x + 5, k.y - k.h * .9 - 1]], [], .6)); }
  }
  // 正面の石に付けた、小さな校章
  function plaque(c, S) { const y = TOP + RX * SAG + 7.200; if (S.lod) { c.save(); c.translate(1, 1.400); el(c, 0, y, 8.200, 6.600, alpha('#1c1230', .4)); c.restore(); } M.crest(c, S, 0, y - .6, .56); }
  const anchors = (G, o = {}) => ({ top: [0, -44], soil: [0, TOP + 2], rim: [0, TOP + RX * SAG], left: [-RX, TOP], right: [RX, TOP], pour: [0, -30] });
  A.kinds.flowerbed = { id: 'flowerbed', name: '花壇', set: 'e', crafted: true, size: [150, 46], shape: shapeOf, draw, anchors, box: G => G.box, plant, seeds: [1, 2, 3, 4], states: { normal: 'かわいてしおれる', wet: '水をもらう', bloom: '満開', burnt: '枯れ' } };
})(ObjectArt);
;

/* ==== object-art-phase3-0-e/art/broom.js ==== */
/* 教室のほうき。枝のくせが残る柄に、小枝を束ねた穂。学院の道具らしく、赤い紐で三段に締めてある。
   穂先で床に立つ。浮いたときは穂が開いて垂れ、どちらが下かが影絵でも分かる。 */
(A => {
  'use strict';
  const { rng, clamp, lerp, mix, alpha, pathOf, fill, stroke, clip, sliver, TAU, memo } = A, M = A.matter, { el, line, shape, at, lin } = M, E = A.soft, { tube, spline, cord } = E;
  const { sin, cos, PI, max, min, abs, floor } = Math;
  const TIE = -43, CORDS = ['red', 'blue', 'olive'];
  const shapeOf = memo(seed => {
    const R = rng(seed, 651), n = floor(seed) - 1, bend = R.sign() * R.in(2, 3.600), lean = .085 + R.pm(.02), stalk = spline([[-4, TIE + 10, 3], [-2 + bend * .3, -58, 2.900], [bend, -78, 2.700], [-bend * .45, -101, 2.800], [bend * .5, -121, 3], [bend * .2 - 1, -131, 3.300]], 5);
    // 小枝。[根もとの横, 先の横, 先の高さ, 太さ, 明るさ, 反り]
    const twig = []; for (let i = 0; i < 46; i++) { const u = (i + .5) / 46 * 2 - 1, k = R.pm(.05) + u; twig.push({ a: k * 6.600, b: k * 19.500 + R.pm(1.500), y: -1.500 + (1 - k * k) * 3.600 - R.in(0, 5.500) * (R() < .3 ? 1.700 : .5), w: R.in(.8, 1.500), v: 3 - k * 1.150 + R.pm(.75), c: k * R.in(1.500, 4), z: R() }); }
    twig.sort((p, q) => p.z - q.z); return { seed, lean, stalk, twig, dye: CORDS[((n % 3) + 3) % 3], knots: [R.in(.3, .4), R.in(.62, .74)], stub: R() < .7 ? R.sign() : 0, box: { x0: -36, x1: 40, y0: -142, y1: 11 } };
  });
  function draw(c, G, o = {}) {
    const S = E.skin(o), { lod, fine } = S, w = S('oak'), sw = S('straw'), ink = S.line('wood'), si = S.ink('straw'), g = S('brass'), dye = S(G.dye), R = rng(G.seed, 652), up = S.up, open = up ? 1.120 : 1;
    if (!up) E.ground(c, S, 54, -1, 0, 5); c.save(); c.rotate(G.lean);
    // ---- 柄 ----
    tube(c, G.stalk, w, S, { v: 2.900, ink });
    if (lod) { const at2 = t => G.stalk[Math.round(t * (G.stalk.length - 1))]; clip(c, A.limbPath(G.stalk), () => { for (let i = 0; i < 9; i++) { const t = R.in(.05, .9), [x, y] = at2(t), k = R.pm(1.900); line(c, [[x + k, y], [x + k + R.pm(.6), y - R.in(4, 13)]], alpha(at(w, i % 2 ? 1.100 : 4.400), .6), .55); } G.knots.forEach(t => { const [x, y] = at2(t); el(c, x + .5, y, 1.500, 2.300, at(w, 1.600)); el(c, x + .5, y, .7, 1.200, at(w, .6)); }); // 手で持つ所だけ、みがかれて明るい
        const [x, y] = at2(.86), k = c.createRadialGradient(x, y, 1, x, y, 15); k.addColorStop(0, alpha(at(w, 5), .5)); k.addColorStop(1, alpha(at(w, 5), 0)); c.fillStyle = k; c.fillRect(x - 6, y - 16, 12, 32); });
      if (G.stub) { const [x, y] = at2(.52), q = [[x + G.stub * 1.500, y + 1, 1.700], [x + G.stub * 5.200, y - 3, 1.300]]; tube(c, q, w, S, { v: G.stub < 0 ? 3.400 : 2.200, ink, lw: 1.700 }); el(c, x + G.stub * 5.300, y - 3.200, 1.300, 1.300, at(w, 4.500), ink, .5); } }
    // 柄の先：真鍮の帽子と、壁に掛ける革の輪
    { const [x, y] = G.stalk[G.stalk.length - 1], st = S('strap'), loop = [[x - 1, y + 2], [x - 8, y + 5], [x - 10.500, y + 13], [x - 6.500, y + 17.500], [x - 3.500, y + 11], [x - .5, y + 4]]; if (S.lw) line(c, loop, ink, 1.500 + S.lw * .8, true); line(c, loop, at(st, 3.300), 1.500, true); const p = pathOf(k => { k.moveTo(x - 4, y + 5); k.lineTo(x - 3.800, y - .5); k.quadraticCurveTo(x - 3.200, y - 4.500, x, y - 4.700); k.quadraticCurveTo(x + 3.200, y - 4.500, x + 3.800, y - .5); k.lineTo(x + 4, y + 5); k.quadraticCurveTo(x, y + 6.200, x - 4, y + 5); k.closePath(); }); if (S.lw) stroke(c, p, S.line('metal'), S.lw); c.fillStyle = M.barrelLight(c, x - 4, x + 4, g, 'metal', .2); c.fill(p); if (lod) line(c, [[x - 3.900, y + 3.300], [x, y + 4.300], [x + 3.900, y + 3.300]], alpha(at(g, .6), .8), .7, true); }
    // ---- 穂 ---- 1本ずつの小枝を、奥から順に
    const end = t => [t.b * open + (up ? sin(t.b) * 1.500 : 0), t.y + (up ? 1.500 : 0)], mid = t => [t.a * 1.150 + t.c + t.a * .55, lerp(TIE, t.y, .42)], base = pathOf(p => { p.moveTo(-6.500, TIE + 2); p.bezierCurveTo(-15, -27, -19 * open, -16, -19.500 * open, -4); p.quadraticCurveTo(0, 5, 19.500 * open, -4); p.bezierCurveTo(19 * open, -16, 15, -27, 6.500, TIE + 2); p.closePath(); });
    const each = f => G.twig.forEach(f), path = t => { const [ex, ey] = end(t), [mx, my] = mid(t); return [[t.a, TIE + 1], [mx, my], [ex, ey]]; };
    if (S.lw) { stroke(c, base, si, S.lw); each(t => line(c, path(t), si, t.w + S.lw, true)); } fill(c, base, at(sw, 1)); const n = lod ? 1 : 2; each((t, i) => { if (i % n) return; const q = path(t); line(c, q, at(sw, t.v), t.w * (lod ? 1 : 1.900), true); if (fine && t.z > .35) line(c, q.map(p => [p[0] + t.w * .5, p[1]]), alpha(at(sw, t.v - 1.800), .75), .5, true); });
    if (lod) { clip(c, base, () => { c.fillStyle = lin(c, 0, TIE, 0, TIE + 17, alpha(at(sw, 0), .75), alpha(at(sw, 0), 0)); c.fillRect(-24, TIE, 48, 20); }); if (fine) each((t, i) => { if (i % 6) return; const [x, y] = end(t); line(c, [[x, y - 5], [x + (t.b > 0 ? 2.600 : -2.600), y - 8.500]], at(sw, t.v), .7); }); }
    // ---- 締め紐 ---- 三段。真ん中に結び目
    const collar = pathOf(p => { p.moveTo(-6, TIE - 5); p.quadraticCurveTo(0, TIE - 7, 6, TIE - 5); p.lineTo(7.800, TIE + 5.500); p.quadraticCurveTo(0, TIE + 8, -7.800, TIE + 5.500); p.closePath(); }); if (S.lw) stroke(c, collar, ink, S.lw); fill(c, collar, at(dye, 1)); for (let i = 0; i < 4; i++) { const y = TIE - 3.700 + i * 2.900, r = 6.100 + i * .45, q = [[-r, y - .6], [0, y + 1.100], [r, y - .6]]; line(c, q, at(dye, 1), 2.600, true); c.strokeStyle = lin(c, -r, 0, r, 0, at(dye, 4), at(dye, 3), at(dye, 1.500)); c.lineWidth = 1.900; c.lineCap = 'round'; c.beginPath(); c.moveTo(...q[0]); c.quadraticCurveTo(0, y + 1.900, ...q[2]); c.stroke(); }
    { const y = TIE + 1; [[[1.500, y], [6, y + 7], [5, y + 14]], [[1, y], [1.500, y + 9], [-1.500, y + 15]]].forEach(q => { if (S.lw) line(c, q, ink, 3.200, true); line(c, q, at(dye, 3), 1.600, true); el(c, q[2][0], q[2][1], 1.300, 1.700, at(dye, 3.700), S.lod ? ink : 0, .7); }); el(c, 1.300, y, 2.300, 2.100, at(dye, 3.600), S.lod ? ink : 0, 1.100); }
    if (S.hurt) M.crack(c, rng(G.seed, 653), G.stalk[13][0] - 3, G.stalk[13][1] - 2, G.stalk[17][0] + 3, G.stalk[17][1], 1.900, w); if (S.ice) M.frost(c, rng(G.seed, 654), [[-7, TIE - 5, 7, TIE - 5], [-4, -134, 4, -134]], [[-17, -10, 17, -10], [-7, TIE + 6, 7, TIE + 6]], .8); E.eyes(c, S, 0, -21, { gap: 7.600, mouth: 7.500 }); if (S.wet && lod) M.sheen(c, [[-9, -30, 12, 1, 1.700], [3, -26, 13, .9, 1.450], [G.stalk[14][0] - 1.500, -96, 9, .8, 1.600]]);
    c.restore();
  }
  const rot = (a, [x, y]) => [x * cos(a) - y * sin(a), x * sin(a) + y * cos(a)];
  const anchors = G => ({ grip: rot(G.lean, [0, -104]), gripLow: rot(G.lean, [0, -70]), top: rot(G.lean, [0, -134]), tie: rot(G.lean, [0, TIE]), brush: rot(G.lean, [0, -12]), seat: rot(G.lean, [0, -86]) });
  A.kinds.broom = { id: 'broom', name: 'ほうき', set: 'e', crafted: true, size: [44, 132], shape: shapeOf, draw, anchors, box: G => G.box, seeds: [1, 2, 3, 4, 5, 6], slim: 26 };
})(ObjectArt);
;

/* ==== object-art-phase3-0-e/art/globe.js ==== */
/* 地球儀。真鍮の子午環に、傾けた軸で球を支える教室の教材。
   地図は「経度・緯度」の点で持ち、球の回転から毎回その見え方を計算する。回るのは球だけで、環と台は動かない。
   海のまんなかの、けずりとられたような白い所は物語に関わる手掛かり。どの番号でも同じ位置・同じ形で、止まっているときは必ず正面に見える。 */
(A => {
  'use strict';
  const { rng, clamp, lerp, mix, alpha, pathOf, fill, stroke, clip, sliver, TAU, memo } = A, M = A.matter, { el, line, shape, at, lin, lathe, barrelLight, hoop } = M, E = A.soft;
  const { sin, cos, PI, max, min, abs, sqrt, hypot, atan2, floor } = Math;
  const RAD = 26.500, CX = 0, CY = -52, LEAN = .41, PITCH = .16, RING = 31.500; // 球の半径、中心、軸の傾き、見下ろす角度、環の半径
  /* 陸の形。[経度, 緯度]（度）。wound が白い所。色の番号と、山や都の印 */
  const LAND = [
    { c: 0, p: [[-78, 58], [-60, 64], [-42, 60], [-30, 50], [-34, 40], [-26, 30], [-38, 20], [-50, 24], [-56, 12], [-68, 14], [-74, 26], [-88, 32], [-92, 46]] },
    { c: 1, p: [[-70, 2], [-56, 4], [-46, -8], [-50, -22], [-58, -38], [-68, -44], [-74, -28], [-80, -12]] },
    { c: 2, p: [[50, 62], [74, 68], [100, 60], [122, 62], [134, 48], [118, 36], [112, 22], [96, 28], [84, 14], [72, 22], [58, 26], [50, 42]] },
    { c: 1, p: [[64, 2], [82, 0], [92, -12], [88, -28], [74, -36], [62, -26], [58, -10]] },
    { c: 0, p: [[150, 26], [168, 30], [184, 20], [188, 4], [174, -8], [160, -2], [152, 10]] },
    { c: 2, p: [[178, -28], [198, -24], [212, -34], [204, -48], [186, -50], [176, -40]] },
    { c: 0, p: [[14, 44], [24, 48], [32, 42], [26, 34], [16, 36]] }, { c: 2, p: [[22, -36], [32, -32], [38, -42], [28, -48], [20, -44]] }, { c: 1, p: [[-22, -46], [-12, -44], [-8, -52], [-18, -56]] }, { c: 0, p: [[126, -8], [136, -4], [138, -16], [128, -20]] }
  ], WOUND = [[-10, 20], [-3, 24], [5, 21], [11, 24], [17, 16], [14, 9], [20, 2], [14, -5], [15, -13], [7, -12], [1, -19], [-5, -12], [-13, -14], [-11, -4], [-18, 2], [-11, 8], [-15, 14]];
  /* 入り江と岬。角の点の間を丸くつなぎ、決まった乱れを足して海岸線にする。読み込み時に一度だけ作る */
  LAND.forEach((l, k) => { const R = rng(k + 1, 660), n = l.p.length, out = [], g = i => l.p[(i + n) % n]; for (let i = 0; i < n; i++) for (let j = 0; j < 4; j++) { const t = j / 4, [a, b, d, e] = [g(i - 1), g(i), g(i + 1), g(i + 2)], q = [0, 1].map(m => .5 * (2 * b[m] + (d[m] - a[m]) * t + (2 * a[m] - 5 * b[m] + 4 * d[m] - e[m]) * t * t + (3 * b[m] - a[m] - 3 * d[m] + e[m]) * t * t * t)), w = hypot(d[0] - b[0], d[1] - b[1]) * .085; out.push([q[0] + R.pm(w), q[1] + R.pm(w)]); } l.p = out; });
  const PEAKS = [[-62, 44], [-55, 40], [-66, 38], [90, 48], [98, 50], [84, 44], [-62, -16], [-60, -24], [74, -14], [168, 14], [194, -36]], TOWNS = [[-46, 50], [-70, 24], [110, 44], [66, 40], [78, -24], [26, 41]];
  const shapeOf = memo(seed => { const R = rng(seed, 661); return { seed, foot: (floor(seed) - 1 + 300) % 3, wear: Array.from({ length: 5 }, () => [R() * TAU, R.in(.3, .9)]), box: { x0: -43, x1: 47, y0: -102, y1: 12 } }; });
  const D = PI / 180;
  // 回転 spin の球の上の点を、画面の [x, y, 手前らしさ] に。軸の傾きまで含む
  const globe = spin => { const sp = sin(PITCH), cp = cos(PITCH), sl = sin(LEAN), cl = cos(LEAN); return (lon, lat, r = RAD) => { const a = lon * D + spin, b = lat * D, x = cos(b) * sin(a), y0 = sin(b), z0 = cos(b) * cos(a), y = y0 * cp - z0 * sp, z = z0 * cp + y0 * sp; return [CX + (x * cl + y * sl) * r, CY - (y * cl - x * sl) * r, z]; }; };
  /* 閉じた形を、見えている半球で切って描く。裏へ回る所は縁に沿わせる */
  function region(f, pts, seg = 3) { const q = [], n = pts.length; for (let i = 0; i < n; i++) { const a = pts[i], b = pts[(i + 1) % n]; for (let j = 0; j < seg; j++) q.push(f(lerp(a[0], b[0], j / seg), lerp(a[1], b[1], j / seg))); } if (!q.some(p => p[2] > 0)) return null; return pathOf(p => { q.forEach((k, i) => { let [x, y] = k; if (k[2] < 0) { const dx = x - CX, dy = y - CY, l = hypot(dx, dy) || 1; x = CX + dx / l * RAD * 1.010; y = CY + dy / l * RAD * 1.010; } i ? p.lineTo(x, y) : p.moveTo(x, y); }); p.closePath(); }); }
  const LANDS = [['leaf', 2.900], ['sun', 2.200], ['clay', 3.200]];
  function ball(c, S, G, spin, moving) {
    const f = globe(spin), sea = S('sea'), pp = S('paper'), ink = S.line('glass'), { lod, fine } = S, disc = pathOf(p => p.arc(CX, CY, RAD, 0, TAU)); if (S.lw) stroke(c, disc, ink, S.lw); const g = c.createRadialGradient(CX - 9, CY - 11, 2, CX, CY, RAD * 1.050); [[0, 4.200], [.35, 3.400], [.7, 2.500], [1, 1.500]].forEach(([k, v]) => g.addColorStop(k, at(sea, v))); c.fillStyle = g; c.fill(disc);
    clip(c, disc, () => {
      // 経線と緯線
      if (lod) { c.strokeStyle = alpha(at(sea, 5), .42); c.lineWidth = .55; c.beginPath(); for (let i = 0; i < 12; i++) { let on = false; for (let j = -8; j <= 8; j++) { const q = f(i * 30, j * 10.500); if (q[2] > 0) { on ? c.lineTo(q[0], q[1]) : c.moveTo(q[0], q[1]); on = true; } else on = false; } } for (let i = -2; i <= 2; i++) { let on = false; for (let j = 0; j <= 36; j++) { const q = f(j * 10, i * 28); if (q[2] > 0) { on ? c.lineTo(q[0], q[1]) : c.moveTo(q[0], q[1]); on = true; } else on = false; } } c.stroke(); }
      LAND.forEach(l => { const p = region(f, l.p, 1); if (!p) return; const [k, v] = LANDS[l.c], cols = S(k), col = S.plain ? at(pp, 3 + l.c * .5) : mix(at(cols, v), at(pp, 4), .34); if (lod) stroke(c, p, alpha(at(sea, 4.800), .7), 2.300); stroke(c, p, alpha(at(cols, .8), .85), 1); fill(c, p, col); });
      if (lod) { // 山並みと都
        PEAKS.forEach(([a, b]) => { const q = f(a, b); if (q[2] < .25) return; c.strokeStyle = alpha(S.plain ? at(pp, 1) : '#5a3a3a', .8); c.lineWidth = .75; c.lineJoin = 'round'; c.beginPath(); c.moveTo(q[0] - 1.700, q[1] + 1); c.lineTo(q[0], q[1] - 1.400); c.lineTo(q[0] + 1.700, q[1] + 1); c.stroke(); }); if (fine) TOWNS.forEach(([a, b]) => { const q = f(a, b); if (q[2] > .25) el(c, q[0], q[1], .75, .75, S.plain ? at(pp, 1) : '#a52c3c'); });
        // 羅針の星と、海の小舟
        { const q = f(-22, -30); if (q[2] > .3) fill(c, E.starPath(q[0], q[1], 3.300, 4, .26), alpha(S.plain ? at(pp, 4.600) : at(S('sun'), 4), .9)); } }
      wound(c, S, f, pp, ink);
      // 球の丸み：右下へ沈む影、左上の艶
      const s = c.createRadialGradient(CX - 8, CY - 10, RAD * .5, CX - 3, CY - 4, RAD * 1.250); s.addColorStop(0, '#12183a00'); s.addColorStop(.62, '#12183a26'); s.addColorStop(1, '#12183a96'); c.fillStyle = s; c.fillRect(-30, -82, 60, 60);
      if (lod) { c.fillStyle = S.plain ? alpha(at(pp, 5), .5) : '#ffffffb8'; c.beginPath(); sliver(c, CX - 20.500, CY - 7, CX - 8, CY - 21, 2.300, -3.200); c.fill(); el(c, CX - 21.300, CY - 2.700, .9, 1.500, '#ffffff9c', 0, 0, .3); c.strokeStyle = alpha(at(sea, 4.300), .55); c.lineWidth = 1.100; c.beginPath(); c.arc(CX, CY, RAD - 1.100, .15, 1.250); c.stroke(); }
    }); void moving;
  }
  // 白い所。紙をはいだように、下の白い地がのぞく。縁はささくれ、少しだけ影がある
  function wound(c, S, f, pp, ink) { const p = region(f, WOUND, 2); if (!p) return; stroke(c, p, alpha(S.plain ? at(pp, .8) : '#2b4a6b', .75), 1.500); fill(c, p, S.stone ? at(pp, 4.800) : S.burnt ? '#c9beb6' : '#fffdf6'); if (!S.lod) return; clip(c, p, () => { c.save(); c.translate(1.100, 1.300); stroke(c, p, '#8d9cb866', 1.500); c.restore(); if (S.fine) [[[-6, 12], [2, 4]], [[8, 14], [4, -2]], [[-8, -6], [6, -8]]].forEach(q => { const a = f(...q[0]), b = f(...q[1]); if (a[2] > 0 && b[2] > 0) line(c, [[a[0], a[1]], [b[0], b[1]]], '#b9c3d888', .55); }); }); void ink; }
  // ---- 台 ---- 胡桃のろくろ脚と、三つの丸い足
  function stand(c, S, G) {
    const w = S('walnut'), g = S('brass'), ink = S.line('wood'), { lod } = S, turn = (prof, cols, how, d = 0, k = ink) => { const p = lathe(prof), r = max(...prof.map(q => q[1])); if (S.lw) stroke(c, p, k, S.lw); c.fillStyle = barrelLight(c, -r, r, cols, how, d); c.fill(p); return p; };
    [[-19, 1], [19, 1], [0, 5.500]].forEach(([x, y]) => { const p = pathOf(q => { q.moveTo(x - 4.700, y - 4.500); q.bezierCurveTo(x - 6, y + 1.500, x - 3, y + 2.800, x, y + 2.800); q.bezierCurveTo(x + 3, y + 2.800, x + 6, y + 1.500, x + 4.700, y - 4.500); q.closePath(); }); if (S.lw) stroke(c, p, ink, S.lw); c.fillStyle = barrelLight(c, x - 5, x + 5, w, 'gloss'); c.fill(p); });
    turn([[-7.500, 22.500], [-5, 25], [-1.800, 25.300]], w, 'gloss'); el(c, 0, -7.500, 22.500, 22.500 * .25, lin(c, -22, 0, 22, 0, at(w, 4.200), at(w, 3.200), at(w, 2))); if (lod) { c.strokeStyle = alpha(at(g, 3.600), .95); c.lineWidth = 1.300; c.beginPath(); c.ellipse(0, -4.600, 24.600, 24.600 * .25, 0, .05, PI * .96); c.stroke(); c.strokeStyle = alpha(at(w, 4.900), .7); c.lineWidth = .7; c.beginPath(); c.ellipse(0, -7.500, 22, 22 * .25, 0, .4, PI * .95); c.stroke(); }
    turn([[-20.500, 3.700], [-18.500, 5], [-16, 5.400], [-13.500, 3.800], [-11, 6], [-8, 11.500]], w, 'gloss'); turn([[-23.500, 4.600], [-22, 5.300], [-20, 4.600]], g, 'metal', .3, S.line('metal'));
  }
  // ---- 子午環 ---- 軸の傾きに沿った、厚みのある輪。右側だけを回る半円の弓
  function meridian(c, S, front) {
    const g = S('brass'), ink = S.line('metal'), { lod } = S; c.save(); c.translate(CX, CY); c.rotate(LEAN);
    if (!front) { // 半円の弓。球の右後ろを、下の台座まで回る
      const a0 = -PI / 2 - .03, a1 = PI / 2 + .03, arc = (r, col, w) => { c.strokeStyle = col; c.lineWidth = w; c.lineCap = 'round'; c.beginPath(); c.arc(0, 0, r, a0, a1); c.stroke(); }; if (S.lw) arc(RING, ink, 5 + S.lw); arc(RING, lin(c, 0, -RING, 14, RING, at(g, 4.600), at(g, 3.300), at(g, 2.700), at(g, 1.500)), 5); if (lod) { arc(RING - 1.700, alpha(at(g, .9), .75), .8); arc(RING + 1.500, alpha(at(g, 5), .85), .75); c.strokeStyle = alpha(at(g, .5), .85); c.lineWidth = .65; c.beginPath(); for (let i = 1; i < 18; i++) { const a = a0 + (a1 - a0) * i / 18, r = i % 3 ? 1.300 : 2.300; c.moveTo(cos(a) * (RING - 1.200), sin(a) * (RING - 1.200)); c.lineTo(cos(a) * (RING - 1.200 + r), sin(a) * (RING - 1.200 + r)); } c.stroke(); } }
    else [-1, 1].forEach(s => { // 上下の軸受け
      const y = s * (RAD + 2.400), p = shape([[-2.800, y - 2.600], [2.800, y - 2.600], [2.800, y + 2.600], [-2.800, y + 2.600]]); if (S.lw) stroke(c, p, ink, S.lw * .9); c.fillStyle = barrelLight(c, -2.800, 2.800, g, 'metal', .2); c.fill(p); if (s < 0) { if (S.lw) el(c, 0, -RING - 5.700, 3.400 + S.lw * .45, 3.400 + S.lw * .45, ink); const k = c.createRadialGradient(-1.100, -RING - 7, .4, 0, -RING - 5.700, 3.700); k.addColorStop(0, at(g, 5)); k.addColorStop(.5, at(g, 3.400)); k.addColorStop(1, at(g, 1.200)); el(c, 0, -RING - 5.700, 3.400, 3.400, k); } });
    c.restore();
  }
  const REST = 0;
  function draw(c, G, o = {}) {
    const S = E.skin(o), spin = S.has('spin'); E.ground(c, S, 58, -.5, 0, 7);
    stand(c, S, G); meridian(c, S, false); if (!spin) { ball(c, S, G, REST); meridian(c, S, true); }
    if (S.hurt) M.crack(c, rng(G.seed, 662), 3, -76, 16, -36, 2.200, S('sea')); if (S.ice) { M.frost(c, rng(G.seed, 663), [[-20, -70, 2, -79], [2, -79, 20, -70], [-22, -9, 22, -9]], [[-18, -33, 18, -33]], .8); } if (S.wet && S.lod) M.sheen(c, [[-4, -72, 9, 1, 1.300], [10, -62, 10, 1, 1.500], [-14, -44, 7, 1, 1.200]]);
    if (!spin) wake(c, S);
  }
  const wake = (c, S) => E.eyes(c, S, CX - 1, CY + 12, { gap: 8.500, mouth: 5.500 });
  /* 回っているあいだの球。台と環は保存した絵のまま。o.turn を渡すと、その角度（ラジアン）で止めて見せられる */
  function live(c, G, o = {}) { const S = E.skin(o); if (!S.has('spin')) return; ball(c, S, G, REST + (o.turn ?? S.t * 1.550), true); wake(c, S); meridian(c, S, true); }
  const anchors = () => { const f = globe(REST), w = f(0, 2); return { center: [CX, CY], scar: [w[0], w[1]], top: [sin(LEAN) * 37, CY - cos(LEAN) * 37], axisTop: [sin(LEAN) * RAD, CY - cos(LEAN) * RAD], axisBottom: [-sin(LEAN) * RAD, CY + cos(LEAN) * RAD], touch: [-RAD * .8, CY + 6] }; };
  A.kinds.globe = { id: 'globe', name: '地球儀', set: 'e', crafted: true, size: [72, 90], shape: shapeOf, draw, live, anchors, box: G => G.box, seeds: [1, 2], unique: true, WOUND, states: { normal: '止まっている', spin: '回っている' } };
})(ObjectArt);
;

/* ==== object-art-phase3-0-e/art/dragon.js ==== */
/* 竜の骨の標本。手のひらに乗るほどの子竜を、台の上に立たせた骨格。
   骨は1本ずつの部品で、関節の座標からつなぐ。首・頭・あご・背・尾・前後の翼・脚がそれぞれ動く。
   ふだんは静かな標本として1枚の絵に収まり、命が宿った（life）ときだけ、台を残して骨格を毎フレーム描く。
   戦う動きは持たない。目を覚まし、伸びをして、あごを鳴らし、尾をゆらす。 */
(A => {
  'use strict';
  const { rng, clamp, lerp, mix, alpha, pathOf, fill, stroke, clip, sliver, TAU, memo } = A, M = A.matter, { el, line, shape, at, lin, camera, solid, rim, part, plank, plate, rivet } = M, E = A.soft, { tube, spline, puff } = E;
  const { sin, cos, PI, max, min, abs, hypot, atan2, floor, pow, exp } = Math;
  const shapeOf = memo(seed => ({ seed, box: { x0: -60, x1: 60, y0: -108, y1: 13 } }));
  const REST = { neck: 0, head: 0, jaw: 0, back: 0, tail: 0, wave: 0, wing: 0, far: 0, y: 0, eye: 0, crouch: 0, shake: 0 };
  const TOP = -9; // 台の上の面

  // ---- 命の動き ---- age は命が宿ってからの秒。ease は 1→0 で標本の姿へ戻る
  const bump = (t, a, b, c0, d) => clamp((t - a) / (b - a), 0, 1) * (1 - clamp((t - c0) / (d - c0), 0, 1)), soft = u => u * u * (3 - 2 * u), back = u => { const k = u - 1; return 1 + 2.200 * k * k * k + 1.200 * k * k; };
  function pose(age, ease = 1) {
    const t = age, wake = soft(clamp((t - .35) / .5, 0, 1)), yawn = soft(bump(t, .8, 1.250, 1.750, 2.150)), idle = soft(clamp((t - 2) / .9, 0, 1)), rattle = exp(-t * 4.200) * min(1, t / .080) * (t < 1.200 ? 1 : 0), clack = max(0, sin((t - 2.250) * 17)) * bump(t, 2.250, 2.270, 2.600, 2.640), look = sin(t * .9 - 1.600), cyc = (t % 5.200) / 5.200, flick = soft(bump(cyc, .56, .6, .66, .74)), chew = max(0, sin(cyc * TAU * 9)) * bump(cyc, .18, .2, .3, .32);
    const P = { neck: wake * .1 + yawn * .2 + idle * (.05 + look * .07), head: -wake * .08 - yawn * .3 + idle * (look * .1 + flick * .12), jaw: yawn * .62 + clack * .24 + idle * chew * .2 + rattle * abs(sin(t * 50)) * .13, back: yawn * 1.600 + idle * sin(t * 2.100) * .55, tail: wake * .3 + idle * .22, wave: t * 3.100, wing: back(clamp((t - .85) / .5, 0, 1)) * .34 * (1 - idle * .55) + flick * .3 + idle * sin(t * 2.100) * .025, far: 0, y: yawn * -1.500 + idle * sin(t * 2.100) * .35, eye: wake * (1 - (cyc > .82 && cyc < .845 ? .9 : 0) * idle), crouch: yawn, shake: rattle }; P.far = P.wing;
    for (const k in P) if (k !== 'wave') P[k] *= ease; return P;
  }

  // ---- 骨の筆 ----
  const mid = (a, b, t) => [lerp(a[0], b[0], t), lerp(a[1], b[1], t)];
  // 長い骨。両端がふくらみ、軸はわずかに反る
  function bone(c, S, a, b, r, o = {}) { const { v = 3.100, bend = 0, ends = 1.500 } = o, dx = b[0] - a[0], dy = b[1] - a[1], l = hypot(dx, dy) || 1, nx = -dy / l * bend, ny = dx / l * bend, m = mid(a, b, .5), q = [[a[0], a[1], r * ends * .8], [lerp(a[0], b[0], .08), lerp(a[1], b[1], .08), r * ends], [lerp(a[0], b[0], .26) + nx * .7, lerp(a[1], b[1], .26) + ny * .7, r * .86], [m[0] + nx, m[1] + ny, r * .76], [lerp(a[0], b[0], .76) + nx * .7, lerp(a[1], b[1], .76) + ny * .7, r * .8], [lerp(a[0], b[0], .93), lerp(a[1], b[1], .93), r * ends * .92], [b[0], b[1], r * ends * .72]]; tube(c, q, S('bone'), S, { v, ink: S.ink('bone'), lw: S.lw * (o.lw ?? .9) }); }
  // 椎骨の列。q は [x, y, 大きさ] の点。棘が背の側へ立つ
  function chain(c, S, q, n, side = 1, v = 3) {
    const p = spline(q, 8), bn = S('bone'), ink = S.ink('bone'), L = [0]; for (let i = 1; i < p.length; i++) L.push(L[i - 1] + hypot(p[i][0] - p[i - 1][0], p[i][1] - p[i - 1][1])); const all = L[L.length - 1], at2 = s => { let i = 1; while (i < L.length - 1 && L[i] < s) i++; const u = (s - L[i - 1]) / ((L[i] - L[i - 1]) || 1), a = p[i - 1], b = p[i]; return [lerp(a[0], b[0], u), lerp(a[1], b[1], u), lerp(a[2], b[2], u), atan2(b[1] - a[1], b[0] - a[0])]; };
    // 大きさに合わせて間隔を詰める
    const list = []; { let s = 0; const w = []; let sum = 0; for (let i = 0; i < n; i++) { const k = at2(all * (i + .5) / n)[2]; w.push(k); sum += k; } for (let i = 0; i < n; i++) { const d = all * w[i] / sum; list.push([...at2(s + d / 2), d]); s += d; } }
    const each = f => list.forEach(([x, y, r, a, d], i) => { c.save(); c.translate(x, y); c.rotate(a); f(r, d, i); c.restore(); });
    const body = (r, d) => pathOf(k => { const w = d * .47; k.moveTo(-w, -r * .82); k.quadraticCurveTo(0, -r * .5, w, -r * .82); k.quadraticCurveTo(w * 1.250, 0, w, r * .82); k.quadraticCurveTo(0, r * .5, -w, r * .82); k.quadraticCurveTo(-w * 1.250, 0, -w, -r * .82); k.closePath(); }), spike = (r, d) => { const s = -side; return pathOf(k => { k.moveTo(-d * .3, s * r * .6); k.quadraticCurveTo(-d * .1, s * r * 1.600, d * .3 * 1, s * r * 2.150); k.quadraticCurveTo(d * .34, s * r * 1.200, d * .34, s * r * .6); k.closePath(); }); };
    if (S.lw) each((r, d) => { const p1 = spike(r, d), p2 = body(r, d); stroke(c, p1, ink, S.lw * .8); stroke(c, p2, ink, S.lw * .9); }); each((r, d, i) => { fill(c, spike(r, d), at(bn, v - .4)); const p2 = body(r, d); fill(c, p2, lin(c, 0, -r, 0, r, at(bn, v + (side > 0 ? 1.200 : .2)), at(bn, v), at(bn, v - 1.500))); if (S.lod) { line(c, [[-d * .47, -r * .7], [-d * .5, 0], [-d * .47, r * .7]], alpha(at(bn, .4), .75), .6, true); if (S.fine) el(c, 0, r * .12, d * .13, r * .2, alpha(at(bn, .5), .6)); } }); return at2;
  }
  // ---- 頭 ---- 原点は首とつながる所。左を向く
  const SKULL = pathOf(q => { q.moveTo(3, .5); q.bezierCurveTo(4.500, -8, .5, -15.500, -8, -16.500); q.bezierCurveTo(-13, -17, -16.500, -14.500, -19, -10.800); q.bezierCurveTo(-22, -9, -25, -9.700, -28.500, -9); q.bezierCurveTo(-33.500, -8, -36.500, -4.500, -36.200, -.5); q.quadraticCurveTo(-36.200, 2.200, -34, 3.200); q.quadraticCurveTo(-28, 1.500, -22, 2.600); q.quadraticCurveTo(-15, 4, -10.500, 3.400); q.quadraticCurveTo(-7, 6.600, -3, 5.400); q.quadraticCurveTo(1.500, 4.200, 3, .5); q.closePath(); });
  const JAW = pathOf(q => { q.moveTo(3.200, -1.600); q.quadraticCurveTo(1.800, 4.500, -4.500, 6.200); q.quadraticCurveTo(-14, 8.200, -23.500, 6.600); q.quadraticCurveTo(-29.500, 5.500, -30.500, 1.400); q.quadraticCurveTo(-27, 2.500, -21.500, 2); q.quadraticCurveTo(-11, 2.600, -4.500, .6); q.quadraticCurveTo(-1, -.8, .2, -3.200); q.closePath(); });
  const HORN = [[-3.500, -13, 3.100], [2.500, -18.500, 2.700], [8.500, -20.500, 2], [14.500, -18.500, 1.100], [17.500, -14.500, .35]];
  const teeth = (c, S, list, dir, ink) => { const cols = S('bone'); list.forEach(([x, y, h]) => { const p = shape([[x - 1.350, y], [x + 1.350, y], [x - .3, y + h * dir]]); if (S.lw) stroke(c, p, ink, S.lw * .62); fill(c, p, at(cols, 4.700)); }); };
  function horn(c, S, far) { const cols = S('strap').map((h, i) => S.plain || S.ice ? h : mix(h, S('bone')[i], .5)), q = spline(HORN, 4); tube(c, q, cols, S, { v: far ? 1.700 : 2.700, ink: S.ink('bone'), lw: S.lw * .9 }); if (S.lod && !far) for (let i = 2; i < 12; i += 2) { const [x, y, r] = q[i], a = atan2(q[i + 1][1] - y, q[i + 1][0] - x) + PI / 2; line(c, [[x - cos(a) * r * .9, y - sin(a) * r * .9], [x + cos(a) * r * .9, y + sin(a) * r * .9]], alpha(at(cols, .8), .7), .6); } }
  function head(c, S, P, eye) {
    const bn = S('bone'), ink = S.ink('bone'), { lod, fine } = S; c.save(); c.translate(3.500, -.5); c.scale(.94, .94); horn(c, S, true); c.restore();
    c.save(); c.translate(-3.500, 2.300); c.rotate(-P.jaw); teeth(c, S, [[-27.500, 1.900, 3.400], [-23, 2.200, 2.500], [-18.500, 2.200, 2.300], [-14, 2, 2]], -1, ink); if (S.lw) stroke(c, JAW, ink, S.lw); fill(c, JAW, lin(c, 0, 0, 0, 8, at(bn, 2.900), at(bn, 2.300), at(bn, 1.200))); if (lod) { line(c, [[-28, 3.800], [-19, 4.700], [-8, 4]], alpha(at(bn, 4), .7), .7, true); el(c, -5, 2.600, 1.600, .9, alpha(at(bn, .5), .6), 0, 0, -.4); } c.restore();
    teeth(c, S, [[-32, 1.900, 4], [-27.500, 1.700, 2.600], [-23.500, 2.100, 3], [-19, 2.900, 2.400], [-15, 3.300, 2.100]], 1, ink); if (S.lw) stroke(c, SKULL, ink, S.lw); fill(c, SKULL, lin(c, -16, -17, -10, 7, [0, at(bn, 4.700)], [.35, at(bn, 3.700)], [.72, at(bn, 2.700)], [1, at(bn, 1.500)]));
    if (lod) clip(c, SKULL, () => { // 眉の稜線、ほおの骨、縫合線
      c.fillStyle = alpha(at(bn, 1), .42); c.beginPath(); c.moveTo(4, -6); c.quadraticCurveTo(-1, 1, -8, 2.600); c.quadraticCurveTo(-3, 9, 6, 6); c.closePath(); c.fill(); line(c, [[-19.500, -9.200], [-15.500, -13], [-9, -13.900], [-3.500, -11.500]], alpha(at(bn, 5), .9), 1.100, true); line(c, [[-35, -2.200], [-28, -.4], [-20, -.2], [-9, 1.300]], alpha(at(bn, 1.100), .5), .8, true); if (fine) { line(c, [[-6, -15.800], [-4.500, -12.500], [-5.800, -10], [-3, -7]], alpha(at(bn, .8), .5), .55); line(c, [[-23.500, -9.200], [-22.500, -6.500], [-24, -4.500]], alpha(at(bn, .8), .45), .5); } });
    // 鼻の穴、頬の窓、眼窩
    const dark = S.stone ? at(bn, .3) : S.pale ? at(bn, 1) : S.ice ? '#3a6190' : '#2a1530'; el(c, -31.700, -4.400, 2.100, 1.300, dark, 0, 0, -.55); { const p = pathOf(q => { q.moveTo(-25.500, -3.200); q.quadraticCurveTo(-22.500, -6.600, -20, -5.600); q.quadraticCurveTo(-19, -3, -20.600, -1.900); q.quadraticCurveTo(-23.500, -1.300, -25.500, -3.200); q.closePath(); }); fill(c, p, dark); }
    const sock = pathOf(q => { q.moveTo(-16.700, -6); q.bezierCurveTo(-16.500, -11.500, -11.500, -12.500, -8, -10.500); q.bezierCurveTo(-4.800, -8.300, -5.500, -2.500, -9.500, -1.300); q.bezierCurveTo(-13.500, -.4, -16.700, -2, -16.700, -6); q.closePath(); }); fill(c, sock, lin(c, -14, -12, -8, 0, dark, S.plain || S.ice ? dark : '#4a2a44')); if (lod) { c.save(); c.translate(-.4, .7); stroke(c, sock, alpha(at(bn, 4.800), .75), .8); c.restore(); }
    if (eye > .02) { // 眼窩にともる光。まぶたの代わりに、光そのものが細くなってまたたく
      clip(c, sock, () => { const g = c.createRadialGradient(-11, -6.200, .3, -11, -6.200, 6.500); g.addColorStop(0, '#fffbe0'); g.addColorStop(.3, '#ffdf72'); g.addColorStop(.62, '#f79a37cc'); g.addColorStop(1, '#f7893700'); c.globalAlpha = clamp(eye * 1.300, 0, 1); el(c, -11, -6.200, 6.200, 6.200 * eye, g); el(c, -11.600, -6.200, 1.250, 2.300 * eye, '#5b2338'); el(c, -12.600, -7.900 + (1 - eye) * 1.500, .95, .95 * eye, '#ffffff'); c.globalAlpha = 1; }); }
    horn(c, S, false); if (lod) { const g = pathOf(q => { q.moveTo(-7.500, -15); q.quadraticCurveTo(-3.500, -17.500, .5, -14.500); q.quadraticCurveTo(-1.500, -10.500, -6, -11.500); q.closePath(); }); fill(c, g, alpha(at(bn, 3.400), .9)); }
  }
  // ---- 翼 ---- 原点は肩。a は開く角度。乾いた膜の切れ端が、指の骨の間に残る
  const WING = { elbow: [11, -11], wrist: [5, -31], tips: [[27, -51], [42, -40], [46, -23], [35, -9]] };
  function wing(c, S, open, v, far) {
    const ink = S.ink('bone'), bn = S('bone'), turn = (p, a, o = [0, 0]) => { const x = p[0] - o[0], y = p[1] - o[1]; return [o[0] + x * cos(a) - y * sin(a), o[1] + x * sin(a) + y * cos(a)]; }, e = turn(WING.elbow, -open * .3), w = turn(turn(WING.wrist, -open * .3), open * .22, e), tips = WING.tips.map((p, i) => { const b = turn(p, -open * .3); return turn([b[0] + w[0] - turn(WING.wrist, -open * .3)[0], b[1] + w[1] - turn(WING.wrist, -open * .3)[1]], -open * (.62 - i * .2), w); });
    const pts = [...tips, [9, 1]], film = pathOf(q => { q.moveTo(...w); q.lineTo(...tips[0]); for (let i = 0; i < pts.length - 1; i++) { const a = pts[i], b = pts[i + 1], m = mid(a, b, .5), k = .3 - (i === 1 ? .12 : 0), d = mid(m, w, k); q.quadraticCurveTo(d[0], d[1], ...b); } q.lineTo(...e); q.closePath(); }), cl = S('cloth'), tone = S.stone || S.pale || S.burnt || S.ice ? at(bn, 3) : far ? '#a98a97' : '#e2c3ae';
    // 膜の穴は、消しゴムではなく塗り残しで作る（背景ごと消さないため）
    const holes = []; if (!far && S.fine) { const m = mid(tips[1], w, .42), n = mid(tips[2], w, .5); [[m, 2.600, 1.500, .6], [n, 1.700, 2.300, .2]].forEach(([p, a, b, r]) => { const k = pathOf(q => q.ellipse(p[0], p[1] + 3, a, b, r, 0, TAU)); film.addPath(k); holes.push(k); }); }
    c.fillStyle = alpha(tone, far ? .4 : .5); c.fill(film, 'evenodd'); if (S.lod) stroke(c, film, alpha(ink, .5), .8);  void cl;
    const o = k => ({ v, bend: k, lw: .85 }); tips.forEach((p, i) => bone(c, S, w, p, 1.250 - i * .1, { ...o(i < 2 ? -1.600 : 1), ends: 1.250 })); { const p = turn([w[0] - 6.500, w[1] - 4.500], 0); bone(c, S, w, p, 1.150, { v, ends: 1 }); } bone(c, S, e, w, 1.700, o(1)); bone(c, S, [0, 0], e, 2.200, o(-1)); el(c, w[0], w[1], 2.500, 2.500, at(bn, v + .6), ink, S.lw * .45); el(c, e[0], e[1], 2.300, 2.300, at(bn, v + .4), ink, S.lw * .45);
  }
  function foot(c, S, x, y, v) { [[-6.800, .9], [-5, 2.300], [-1.600, 2.700]].forEach(([dx, dy]) => { bone(c, S, [x, y - .6], [x + dx, y + dy - .4], .95, { v, ends: 1.200, lw: .75 }); const p = shape([[x + dx + .4, y + dy - 1.200], [x + dx - 2.400, y + dy + .9], [x + dx + .5, y + dy + .5]]); if (S.lw) stroke(c, p, S.ink('bone'), S.lw * .5); fill(c, p, at(S('strap'), 1.700)); }); }
  // ---- 全身 ----
  function skeleton(c, S, P) {
    const ink = S.ink('bone'), bn = S('bone'), dim = 1.900, sy = P.y, rx = P.shake ? (n => sin(n * 47.300) * P.shake * 1.300) : () => 0, sh = [-9 + rx(1), -43 + sy - P.back * .5], pv = [19 + rx(2), -35 + sy * .5 + P.crouch], arch = [6, -48 + sy - P.back];
    // 尾：根もとから順に、角度を足していく
    const tl = [[pv[0], pv[1], 3]]; { let a = .12, x = pv[0], y = pv[1]; const n = 9; for (let i = 1; i <= n; i++) { a += [.2, .3, .34, .26, 0, -.42, -.7, -.78, -.6][i - 1] + sin(P.wave - i * .72) * P.tail * .2 * (i / n) - P.tail * .05; x += cos(a) * 5.100; y += sin(a) * 5.100; tl.push([x, y, lerp(2.700, .8, i / n)]); } }
    const tip = tl[tl.length - 1], ta = atan2(tip[1] - tl[tl.length - 2][1], tip[0] - tl[tl.length - 2][0]);
    // 奥の翼と脚 → 尾 → 奥のあばら → 背骨 → 手前のあばら → 手前の脚 → 首と頭 → 手前の翼
    c.save(); c.translate(sh[0] + 1, sh[1] - 1); c.rotate(-.36 - P.far * .4); c.scale(.93, .93); wing(c, S, P.far, dim, true); c.restore();
    const leg = (o, far) => { const v = far ? dim : 3, [fx, hx] = [sh[0] + 3 + o, pv[0] - 1 + o], fy = sh[1] + 5, hy = pv[1] + 1.500, d = far ? -2.200 : 0; const k0 = [fx + 5, -28 + d + P.crouch], w0 = [fx - 1.500, -17.500 + d], f0 = [fx - 4, TOP - 1.700 + d], k1 = [hx - 9.500, -26 + d + P.crouch * 1.300], w1 = [hx + 3, -18 + d], f1 = [hx - 1.500, TOP - 1.700 + d]; bone(c, S, [hx, hy], k1, 2.300, { v, bend: 1 }); bone(c, S, k1, w1, 1.800, { v, bend: -1 }); bone(c, S, w1, f1, 1.500, { v }); foot(c, S, ...f1, v); bone(c, S, [fx, fy], k0, 2, { v, bend: -1 }); bone(c, S, k0, w0, 1.600, { v, bend: .8 }); bone(c, S, w0, f0, 1.300, { v }); foot(c, S, ...f0, v); }; leg(8, true);
    chain(c, S, tl, 13, 1, 2.900); { c.save(); c.translate(tip[0], tip[1]); c.rotate(ta); const p = pathOf(q => { q.moveTo(-1, -1.200); q.quadraticCurveTo(2, -5.200, 4.500, -4.300); q.quadraticCurveTo(7.500, -1.500, 11.500, 0); q.quadraticCurveTo(7.500, 1.500, 4.500, 4.300); q.quadraticCurveTo(2, 5.200, -1, 1.200); q.closePath(); }); if (S.lw) stroke(c, p, ink, S.lw * .9); fill(c, p, lin(c, 0, -4, 0, 4, at(bn, 4), at(bn, 2.800), at(bn, 1.700))); if (S.lod) line(c, [[0, 0], [8.500, 0]], alpha(at(bn, 1), .6), .7); c.restore(); }
    const spineQ = [[...pv, 3.500], [13, -42 + sy - P.back * .7, 3.700], [arch[0], arch[1] + 1.500, 3.900], [-2, -47 + sy - P.back * .8, 3.700], [...sh, 3.300]], sp = spline(spineQ, 6), on = t => sp[clamp(Math.round(t * (sp.length - 1)), 0, sp.length - 1)];
    const ribs = (far) => { const n = 6; for (let i = 0; i < n; i++) { const t = .24 + i * .125, [x, y] = on(t), l = [10, 14, 17, 18, 16.500, 13][i], b = far ? -1 : 1, br = 1 + P.back * .03, x0 = x + (far ? 2.300 : 0), k = [[x0, y + 1.500, 1.300], [x0 + (far ? -4.500 : 4.600) * br, y + l * .34, 1.250], [x0 + (far ? -5 : 3.900) * br, y + l * .7, 1.050], [x0 - (far ? 3.400 : 1.800), y + l, .65]]; tube(c, spline(k, 4), bn, S, { v: far ? dim - .2 : 3.300 - i * .02, ink, lw: S.lw * (far ? .7 : .85) }); void b; } };
    ribs(true); { const a = on(.36), b = on(.86); const k = [[a[0] - 1, a[1] + 15.500, .9], [lerp(a[0], b[0], .5), a[1] + 19.800, 1.300], [b[0] - 1, b[1] + 14, 1.100]]; tube(c, spline(k, 4), bn, S, { v: 2.400, ink, lw: S.lw * .75 }); }
    chain(c, S, spineQ.map(q => q.slice()).reverse(), 8, 1, 3.200); ribs(false);
    // 腰の骨と肩の骨
    { const p = pathOf(q => { q.moveTo(pv[0] - 6.500, pv[1] - 4.500); q.quadraticCurveTo(pv[0] + 1, pv[1] - 7, pv[0] + 6, pv[1] - 2); q.quadraticCurveTo(pv[0] + 4.500, pv[1] + 4, pv[0] - 1, pv[1] + 5); q.quadraticCurveTo(pv[0] - 2, pv[1], pv[0] - 6.500, pv[1] - 4.500); q.closePath(); }); if (S.lw) stroke(c, p, ink, S.lw * .9); fill(c, p, lin(c, pv[0] - 5, pv[1] - 6, pv[0] + 4, pv[1] + 5, at(bn, 4.300), at(bn, 3), at(bn, 1.700))); if (S.lod) el(c, pv[0], pv[1] - .5, 1.500, 1.300, alpha(at(bn, .4), .7)); }
    leg(0, false); { const [x, y] = sh, p = pathOf(q => { q.moveTo(x + 7, y - 3.500); q.quadraticCurveTo(x + 10, y + 1, x + 5, y + 5.500); q.quadraticCurveTo(x + 1.500, y + 7, x, y + 4); q.quadraticCurveTo(x + 2.500, y, x + 7, y - 3.500); q.closePath(); }); if (S.lw) stroke(c, p, ink, S.lw * .85); fill(c, p, lin(c, x, y - 3, x + 8, y + 6, at(bn, 4.200), at(bn, 2.900), at(bn, 2))); }
    // 首：S字。頭は首の先の角度に乗る
    const nk = [[...sh, 3.300]]; { let a = -2.520 - P.neck * .3, x = sh[0], y = sh[1]; const d = [.42, .46, .42, .1, -.3]; for (let i = 0; i < 5; i++) { a += d[i] + P.neck * (i < 2 ? .5 : -.35); x += cos(a) * 5.700; y += sin(a) * 5.700; nk.push([x, y, lerp(3.100, 2.500, i / 4)]); } } chain(c, S, nk, 7, -1, 3.200); const hp = nk[nk.length - 1]; c.save(); c.translate(hp[0] + rx(3), hp[1] - 1.500 + rx(4)); c.rotate(.06 + P.head); head(c, S, P, P.eye); c.restore();
    c.save(); c.translate(sh[0] + 6, sh[1] - 2); c.rotate(.1 - P.wing * .3); wing(c, S, P.wing, 3.100, false); c.restore(); return { head: hp, tail: tip };
  }
  // ---- 台 ---- 胡桃の板に真鍮の札。文字は読めない線だけ
  function stand(c, S, G) {
    const w = S('walnut'), g = S('brass'), ink = S.line('wood'), f = camera(.13, 0, -3.500), R = rng(3, 671), lod = S.lod, tier = (W, D, y0, y1) => { const B = solid(f, -W / 2, W / 2, y0, y1, -D / 2, D / 2); if (S.lw) [B.top, B.side, B.front].forEach(q => stroke(c, rim(q), ink, S.lw)); plank(c, B.side, w, R, { v: f.lit(-1, 0, 0) - .4, lod, knot: 0 }); plank(c, B.front, w, R, { v: f.lit(0, 0, 1) - .3, lod, knot: 0, round: .7 }); plank(c, B.top, w, R, { v: f.lit(0, 1, 0) - .4, lod, knot: 0, round: .1 }); return B; };
    const a = tier(88, 25, 0, 3.500), b = tier(80, 20, 3.500, 8.500); if (lod) line(c, [b.top(0, 1), b.top(1, 1)], alpha(at(w, 5), .8), .8); const q = part(b.front, .39, .61, .14, .9); plate(c, q, g, { v: 3.300, lod, ink: S.line('metal') }); if (S.fine && !S.pale) { [[.36, .2, .8], [.66, .32, .68]].forEach(([v, u0, u1]) => line(c, [q(u0, v), q(u1, v)], alpha(at(g, .4), .8), .7)); [.07, .93].forEach(u => rivet(c, ...q(u, .5), .55, g)); } void a;
    // 支柱：胴を下から支える細い真鍮
    const x = 5, rod = [[x, TOP - 2, 1.500], [x + .4, -24, 1.200], [x, -34, 1.200]]; el(c, x, TOP - 1.500, 4.200, 1.500, at(g, 2.600), S.lw ? S.line('metal') : 0, 1.300); tube(c, rod, g, S, { v: 2.900, ink: S.line('metal'), lw: S.lw * .8 });
  }
  function draw(c, G, o = {}) {
    const S = E.skin(o); E.ground(c, S, 100, .5, 0, 7.500); stand(c, S, G); if (!S.has('life')) skeleton(c, S, REST);
    if (S.hurt) M.crack(c, rng(3, 672), -31, -12, -20, 1, 1.900, S('walnut')); if (S.ice) M.frost(c, rng(3, 673), [[-52, -76, -24, -84], [-6, -51, 18, -41], [12, -78, 34, -92], [-39, -9, 39, -14]], [...(S.up ? [[-40, -3, 38, -6]] : []), [-46, -62, -28, -62], [30, -50, 50, -62]], .8); if (S.wet && S.lod) M.sheen(c, [[-36, -76, 7, 1, .2], [2, -48, 8, .9, .3], [16, -64, 9, .8, 1.300], [-28, -7, 9, .9, .02]]);
  }
  /* 命が宿っているあいだ。since は宿ってからの秒（最初の目覚めを1回だけ見せる）。
     渡されなければ t から9秒の繰り返しにする。ease は 1→0 で標本へ戻る途中 */
  function live(c, G, o = {}) {
    const S = E.skin(o); if (!S.has('life')) return; const age = o.since ?? (o.t || 0) % 9, P = pose(age, o.ease ?? 1); c.save(); skeleton(c, S, P);
    if (S.lod && age < 1.300) { const R = rng(floor(1), 674), k = clamp(age / 1.300, 0, 1); for (let i = 0; i < 9; i++) { const x = R.in(-34, 38), y = R.in(-62, -14), r = R.in(1.500, 3.800) * (.5 + k); el(c, x + R.pm(6) * k, y - 5 * k + 9 * k * k, r, r * .7, `rgba(236,220,196,${((1 - k) * min(1, k * 9) * .42).toFixed(3)})`); } } c.restore();
  }
  const anchors = () => ({ head: [-22, -76], eye: [-25, -71], jaw: [-40, -62], back: [8, -50], tail: [50, -25], wing: [22, -72], plate: [0, -5], top: [0, -97] });
  A.kinds.dragonbone = { id: 'dragonbone', name: '竜の骨の標本', set: 'e', crafted: true, unique: true, size: [104, 96], shape: shapeOf, draw, live, anchors, pose, box: G => G.box, seeds: [1], states: { normal: '標本', life: '命が宿る' } };
})(ObjectArt);
;

/* ==== object-art-phase3-0-e/art/dict.js ==== */
/* ウル語大辞典、第一巻。大人ふたりでめくる厚さの、開いたままの大きな辞典。
   絵は「台」「本と白い紙」「字（ink）」の三つに分かれる。字だけを薄くすれば、文字が消える・戻る場面になる。
   紙の上の位置は page(側, u, v) で指せる。紙片や魔法の光を、紙の傾きに合わせて重ねるための入口。
   読める言葉は書かない。見出しも本文も、形の違う短い線だけで見せる（物語の情報を足さない）。
   form:'table' … 書見台や机の上。自分の台を描かず、本の下の縁を足もとに置く */
(A => {
  'use strict';
  const { rng, clamp, lerp, mix, alpha, pathOf, fill, stroke, clip, sliver, TAU, memo } = A, M = A.matter, { el, line, shape, at, lin, quad, part, rim, rivet, plank, camera, solid, lathe, barrelLight } = M, E = A.soft, { stitch, tube } = E;
  const { sin, cos, PI, max, min, abs, pow, floor, round } = Math;
  const SC = .905, LIFT = -30; // 本の縮尺と、自分の台に載せたときの高さ
  const shapeOf = memo(seed => ({ seed, box: { x0: -74, x1: 74, y0: -106, y1: 13 } })), isTable = o => String(o.form || '').split('+').includes('table'), baseY = o => isTable(o) ? 0 : LIFT;
  // 紙の面。s は側（-1 左、1 右）、u は綴じ目から外へ、v は奥から手前へ。lift は浮かせる高さ
  const arch = u => sin(pow(clamp(u, 0, 1), .58) * PI) * 8.500 - u * 1.500, page = (s, lift = 0, m = 1) => (u, v) => [s * (u * (56 + v * 6.500) * m + .3), lerp(-67.500, -15.500, v) - arch(u) * (1 - v * .1) - lift * sin(u * PI * .5)];
  const cover = s => quad([[0, -71], [s * 62.500, -72], [s * 71, -2.500], [0, -2]]);

  function book(c, S, G) {
    const cv = S('wine'), pp = S('paper'), g = S('brass'), ink = S.line('wood'), { lod, fine, lw } = S, thick = [13, 12.200];
    // 表紙：革の板。奥の縁と手前の厚み
    [-1, 1].forEach(s => { const f = cover(s); if (lw) stroke(c, rim(f), ink, lw + .3); }); const under = pathOf(p => { p.moveTo(-71, -2.500); p.lineTo(71, -2.500); p.lineTo(70.500, 1.500); p.lineTo(10, 1.800); p.quadraticCurveTo(0, 5, -10, 1.800); p.lineTo(-70.500, 1.500); p.closePath(); }); if (lw) stroke(c, under, ink, lw + .3);
    [-1, 1].forEach(s => { const p = rim(cover(s)); fill(c, p, lin(c, 0, -60, s * 68, 0, at(cv, 1.500), at(cv, s < 0 ? 3.500 : 2.600))); if (lod) { const q = cover(s); line(c, [q(.04, .035), q(.955, .035), q(.955, .97)], alpha(at(g, 3.200), .9), 1); } }); fill(c, under, lin(c, -70, 0, 70, 0, at(cv, 2.700), at(cv, 1.700), at(cv, .7))); if (lod) line(c, [[-70.500, -2.200], [0, -2], [70.500, -2.200]], alpha(at(cv, 4.500), .85), .9);
    // 背：とじ糸の盛り上がりと金の帯
    { const p = pathOf(q => { q.moveTo(-9.500, -3); q.quadraticCurveTo(0, -5.500, 9.500, -3); q.lineTo(9, 1.900); q.quadraticCurveTo(0, 6, -9, 1.900); q.closePath(); }); if (lw) stroke(c, p, ink, lw * .8); fill(c, p, lin(c, -9, 0, 9, 0, at(cv, 3.700), at(cv, 2.700), at(cv, 1))); if (lod) { line(c, [[-9, 1], [0, 3.900], [9, 1]], at(g, 3.300), 1, true); line(c, [[-9.200, -1.900], [0, .3], [9.200, -1.900]], at(g, 3.300), .8, true); } }
    // 紙の束：手前の小口と外の小口。束の厚みは、紙の反りに沿って波打つ
    [-1, 1].forEach((s, i) => { const f = page(s), fore = (u, w) => { const p = f(u, 1), y = lerp(-3.200, -3.800, u); return [p[0] + s * w * u * 3.200, lerp(p[1], y, w)]; }, edge = (v, w) => { const p = f(1, v), b = fore(1, 1), k = lerp(-65, b[1], v); return [p[0] + s * w * (3.200 + (1 - v) * .8), lerp(p[1], k, w * (.35 + .65 * v))]; }; void thick;
      [edge, fore].forEach(q => { if (lw) stroke(c, rim(q, 12), ink, lw * .85); }); A.parts.leaves(c, edge, pp, s < 0 ? 3.600 : 1.900, S, 40 + i); const q = rim(fore, 14), a = fore(.3, 0), b = fore(.3, 1); fill(c, q, lin(c, 0, a[1], 0, b[1], at(pp, s < 0 ? 3.400 : 3), at(pp, s < 0 ? 2.900 : 2.500), at(pp, 1.400)));
      if (lod) clip(c, q, () => { const n = fine ? 11 : 6, R = rng(7 + i, 681); for (let j = 1; j < n; j++) { const w = (j + R.pm(.3)) / n, k = []; for (let m = 0; m <= 9; m++) k.push(fore(m / 9, clamp(w + R.pm(.012), 0, 1))); line(c, k, alpha(at(pp, j % 3 ? 1.200 : .3), .62), R.in(.35, .75), true); } // 章ごとの色見出し。奥付の耳のように、小口から少し出る
        [[.22, .24, 'teal'], [.5, .46, 'ochre'], [.76, .68, 'plum']].forEach(([u, w, k]) => { const z = fore(u, w), z1 = fore(u + .075, w + .02); fill(c, shape([[z[0], z[1] - .6], [z1[0], z1[1] - .6], [z1[0], z1[1] + 2.100], [z[0], z[1] + 2.100]]), at(S(k), s < 0 ? 3 : 2.300)); }); }); });
    // 開いた紙の面。白いままの姿がここで完成し、字は別に載せる
    [-1, 1].forEach(s => { const f = page(s), p = rim(f, 16); if (lw) stroke(c, p, ink, lw * .85); const x = s * 58; c.fillStyle = s < 0 ? lin(c, 0, 0, x, 0, [0, at(pp, 1.300)], [.07, at(pp, 2.700)], [.2, at(pp, 4)], [.48, at(pp, 4.900)], [.85, at(pp, 4.550)], [1, at(pp, 4.100)]) : lin(c, 0, 0, x, 0, [0, at(pp, 1.500)], [.06, at(pp, 3)], [.2, at(pp, 4.500)], [.5, at(pp, 4.600)], [.85, at(pp, 3.900)], [1, at(pp, 3.300)]); c.fill(p);
      if (lod) clip(c, p, () => { // 縁の焼け、しみ、めくり跡
        [[.985, .02, .985, .98], [.1, .985, .98, .985]].forEach(([a, b, d, e]) => line(c, Array.from({ length: 8 }, (_, i) => f(lerp(a, d, i / 7), lerp(b, e, i / 7))), alpha(at(pp, 2), .3), 4.500, true)); if (fine) { const R = rng(11 + s, 682); for (let i = 0; i < 7; i++) { const [a, b] = f(R.in(.3, .97), R.in(.1, .95)); el(c, a, b, R.in(.5, 1.400), R.in(.3, .8), alpha(at(pp, 2), .3)); } const [a, b] = f(.95, .94); el(c, a, b, 6, 2.600, alpha(at(pp, 1.700), .28)); } }); });
    // めくれかけた数枚。右の紙から少し浮く
    { const n = lod ? 3 : 1; for (let j = n; j > 0; j--) { const a = page(1, j * 1.500), b = page(1, (j - 1) * 1.500), p = pathOf(q => { for (let i = 0; i <= 12; i++) { const k = a(.05 + .935 * i / 12, 1); i ? q.lineTo(...k) : q.moveTo(...k); } for (let i = 12; i >= 0; i--) q.lineTo(...b(.05 + .945 * i / 12, 1)); q.closePath(); }); fill(c, p, at(pp, j & 1 ? 4.600 : 3.200)); if (lod) line(c, Array.from({ length: 11 }, (_, i) => a(.05 + .935 * i / 10, 1)), alpha(ink, .5), .6, true); } }
    // 綴じ目。谷の影と、のぞく糸
    { const f = page(1), q = [f(0, 0), f(0, 1)]; line(c, q, alpha(at(pp, 0), .9), 1.600); if (fine) for (let i = 1; i < 6; i++) { const y = lerp(q[0][1], q[1][1], i / 6); line(c, [[-.9, y - .8], [.9, y + .8]], at(pp, 4), .6); } }
    // 角の真鍮。四隅の外側だけ
    [-1, 1].forEach(s => { const f = cover(s); [[1, 0, .15, .16], [1, 1, .16, .2]].forEach(([u, v, w, h], i) => { const e = (a, b) => f(1 - a, v ? 1 - b : b), p = pathOf(q => { q.moveTo(...e(-.012, -.012)); q.lineTo(...e(w, -.012)); q.quadraticCurveTo(...e(w * .55, h * .35), ...e(w * .45, h * .5)); q.quadraticCurveTo(...e(w * .3, h * .7), ...e(-.012, h)); q.closePath(); }); if (lod) stroke(c, p, S.line('metal'), 1.300); fill(c, p, lin(c, ...e(0, 0), ...e(w * .7, h * .7), at(g, s < 0 ? 4.300 : 3.300), at(g, s < 0 ? 3 : 2.100))); if (lod && i) rivet(c, ...e(w * .26, h * .26), 1, g); }); const q = shape([[s * 71, -2.400], [s * 60, -2.400], [s * 60, 1.500], [s * 70.500, 1.500]]); fill(c, q, at(g, s < 0 ? 3 : 1.800)); if (lod) stroke(c, q, alpha(S.line('metal'), .8), .8); });
    ribbon(c, S, ink, lod);
  }
  // しおり。星の飾りの付いた赤いひもと、細い金のひも
  function ribbon(c, S, ink, lod) { const v = S('velvet'), g = S('brass'), f = page(-1), a = f(.02, .02), b = f(.36, .5), d = f(.42, 1), w = [[a[0], a[1]], f(.2, .22), b, d, [d[0] - 1, -4], [d[0] - 2, 5]]; void b; if (lod) line(c, w, alpha(ink, .28), 5.600, true); line(c, w, ink, 4.500, true); line(c, w, at(v, 2.700), 3, true); if (lod) line(c, w.map(p => [p[0] - .8, p[1]]), alpha(at(v, 4.300), .85), .8, true); const [x, y] = w[5], p = shape([[x - 4.300, y - 3], [x + 4.200, y - 3], [x + 4.600, y + 8], [x + .3, y + 4.800], [x - 4.200, y + 8.300]]); if (S.lw) stroke(c, p, ink, S.lw * .8); fill(c, p, lin(c, x - 4, y, x + 4, y + 6, at(v, 3.300), at(v, 2))); fill(c, E.starPath(x + .1, y + .8, 2.900, 4, .34), at(g, 4.300)); }

  /* 字。左右二段組み。見出しは太く、色を替えてある。飾り文字の枠と、図版が一つ。
     本文と見出しの長さは番号によらず同じ（どの番号でも同じ見開き） */
  function ink(c, S) {
    const pp = S('paper'), g = S('brass'), R = rng(3, 683), tone = S.burnt ? '#0c080e' : S.stone ? at(pp, 1.200) : '#4a3444', red = S.burnt || S.stone ? tone : '#a02f42', blue = S.burnt || S.stone ? tone : '#2c5a86', { lod, fine } = S;
    const run = (f, v, u0, u1, col, w) => line(c, Array.from({ length: 4 }, (_, i) => f(lerp(u0, u1, i / 3), v)), col, w, true);
    const head = (f, v, u0, n, col) => { let u = u0; for (let i = 0; i < n; i++) { const w = R.in(.034, .056), a = f(u, v - .012), b = f(u + w, v - .012), h = 2.900 + R() * .4; c.strokeStyle = col; c.lineWidth = .95; c.lineCap = c.lineJoin = 'round'; c.beginPath(); const k = floor(R() * 4); if (k === 0) { c.moveTo(a[0], a[1] - h); c.lineTo(a[0], a[1]); c.lineTo(b[0], b[1] - h * .4); } else if (k === 1) { c.moveTo(a[0], a[1] - h * .8); c.lineTo(b[0], b[1] - h * .8); c.lineTo((a[0] + b[0]) / 2, a[1]); } else if (k === 2) { c.moveTo(a[0], a[1]); c.quadraticCurveTo((a[0] + b[0]) / 2, a[1] - h * 1.500, b[0], b[1]); } else { c.moveTo(a[0], a[1] - h); c.lineTo(b[0], b[1]); c.moveTo(b[0], b[1] - h); c.lineTo(b[0], b[1] - h * .3); } c.stroke(); u += w + .03; } return u; };
    const text = (f, v, u0, u1) => { let u = u0; while (u < u1 - .02) { const e = min(u1, u + R.in(.045, .12)); run(f, v, u, e, alpha(tone, .72), fine ? .8 : 1.100); u = e + .022; } };
    [-1, 1].forEach(s => { const f = page(s), col = s < 0 ? [[.92, .53], [.47, .1]] : [[.1, .47], [.53, .92]];
      if (!lod) { for (let k = 0; k < 2; k++) for (let i = 0; i < 7; i++) run(f, .12 + i * .12, col[k][0], col[k][1], alpha(i % 3 ? tone : red, .7), i % 3 ? 1.300 : 2.400); return; }
      const flip = (a, b) => s < 0 ? (u, v) => f(a - u * (a - b), v) : (u, v) => f(a + u * (b - a), v);
      col.forEach(([a, b], k) => { const q = flip(a, b), box = s < 0 && k === 0, fig = s > 0 && k === 1; let v = .07;
        if (box) { const r = pathOf(z => { [[0, .06], [.42, .06], [.42, .32], [0, .32]].forEach(p => z.lineTo(...q(...p))); z.closePath(); }); fill(c, r, blue); stroke(c, r, at(g, 3), 1); const m = q(.21, .19); c.save(); c.translate(...m); c.strokeStyle = at(g, 4.300); c.lineWidth = 1.050; c.lineCap = 'round'; c.beginPath(); c.ellipse(0, 0, 4, 4.400, 0, 0, TAU); c.moveTo(-6.200, 5); c.bezierCurveTo(-1, 3, -2, -4, 2, -4.500); c.bezierCurveTo(5, -4.500, 4.500, -.5, 1, 0); c.stroke(); c.restore(); }
        if (fig) { const m = q(.5, .26); c.save(); c.translate(...m); c.transform(1, .05, 0, .8, 0, 0); c.strokeStyle = blue; c.lineWidth = .95; c.beginPath(); c.arc(0, 0, 10, 0, TAU); c.moveTo(7.400, 0); c.arc(0, 0, 7.400, 0, TAU); c.moveTo(3, 0); c.arc(0, 0, 3, 0, TAU); for (let i = 0; i < 12; i++) { const t = i * TAU / 12, a0 = i % 3 ? 7.400 : 3; c.moveTo(cos(t) * a0, sin(t) * a0); c.lineTo(cos(t) * 10, sin(t) * 10); } c.stroke(); el(c, 0, 0, 1.200, 1.200, red); c.restore(); v = .51; }
        let n = 0; while (v < .965) { const L = box && v < .33 ? .48 : 0; if (n % 4 === 0 && !L) { head(q, v + .02, 0, 5 + floor(R() * 3), n % 8 ? blue : red); v += .064; } text(q, v, L + (n % 4 ? .05 : 0), n % 4 === 3 ? R.in(.5, .8) : 1); v += .049; n++; } });
      // 欄外の番号と、段を分ける細い線
      run(f, .02, .12, .9, alpha(red, .5), .6); line(c, [f(.5, .07), f(.5, .5), f(.5, .95)], alpha(tone, .3), .5, true); });
  }
  // 字が消えたあと。紙に残る、筆圧のくぼみだけ
  function ghost(c, S) { if (!S.lod || S.pale) return; const pp = S('paper'), R = rng(3, 684); [-1, 1].forEach(s => { const f = page(s); for (let k = 0; k < 2; k++) for (let i = 0; i < 6; i++) { const a = k ? .55 : .12, v = .12 + i * .15; line(c, [f(a, v), f(a + .17, v), f(a + R.in(.2, .34), v)], alpha(at(pp, 3), .42), .7, true); } }); }

  // ---- 自分の台 ---- 胡桃の書見台。ろくろの脚と、本を受ける棚板
  function stand(c, S) {
    const w = S('walnut'), g = S('brass'), ink = S.line('wood'), R = rng(5, 685), f = camera(0, 0, -5), B = solid(f, -50, 50, 0, 5, -17, 17), turn = (prof, cols, how, k = ink) => { const p = lathe(prof), r = max(...prof.map(q => q[1])); if (S.lw) stroke(c, p, k, S.lw); c.fillStyle = barrelLight(c, -r, r, cols, how); c.fill(p); };
    [[-42, 0], [42, 0]].forEach(([x, y]) => { if (S.lw) el(c, x, y + 1, 6.500, 3.500, ink, ink, S.lw); el(c, x, y + 1, 6.500, 3.500, lin(c, x - 6, 0, x + 6, 0, at(w, 3), at(w, 1))); }); [B.top, B.front].forEach(q => { if (S.lw) stroke(c, rim(q), ink, S.lw); }); plank(c, B.top, w, R, { v: 3.700, lod: S.lod, knot: 0 }); plank(c, B.front, w, R, { v: 2.400, lod: S.lod, knot: 0 });
    turn([[-28, 8], [-24, 5], [-19, 5.500], [-14, 9], [-9, 13]], w, 'gloss'); turn([[-20.500, 6.500], [-18.500, 7.200], [-16.500, 6.500]], g, 'metal', S.line('metal'));
    const q = quad([[-44, -31], [44, -31], [47, -25.500], [-47, -25.500]]); if (S.lw) stroke(c, rim(q), ink, S.lw); plank(c, q, w, R, { v: 2.500, lod: S.lod, knot: 0 });
  }
  function draw(c, G, o = {}) {
    const S = E.skin(o), y = baseY(o), blank = S.has('blank'); if (!isTable(o)) { E.ground(c, S, 122, .5, 0, 9); stand(c, S); } else E.ground(c, S, 138, 1, 0, 5);
    c.save(); c.translate(0, y); c.scale(SC, SC); if (!isTable(o) && S.lod) { c.save(); c.globalAlpha = .4; el(c, 0, 4.500, 44, 2.600, '#160a18'); c.restore(); } book(c, S, G); if (blank) ghost(c, S); else if (!S.pale) ink(c, S);
    if (S.hurt) M.crack(c, rng(3, 686), 20, -66, 33, -24, 2, S('paper'), '#4a2a34'); if (S.ice) M.frost(c, rng(3, 687), [[-57, -72, -4, -68], [4, -68, 57, -72]], [[-70, 1, -14, 1], [14, 1, 70, 1]], .9); if (S.wet && S.lod) M.sheen(c, [[-46, -52, 12, 1.100, .2], [18, -60, 14, 1.100, .1], [34, -30, 11, 1, .2]]); c.restore();
    if (isTable(o)) E.eyes(c, S, 0, y - 1, { gap: 15, k: .9 }); else E.eyes(c, S, 0, -14.500, { gap: 11, k: 1.050 }); // 字の上には重ねない
  }
  /* 字が消えていく・戻ってくる途中。ink は 0（白紙）〜1（すべてある）。
     字だけの絵を薄く重ね、離れかけた字を紙の上へ浮かべる。渡さなければ何も描かない */
  function live(c, G, o = {}) {
    const S = E.skin(o); if (!S.has('blank') || !(o.ink > 0)) return; const k = clamp(o.ink, 0, 1), y = baseY(o); c.save(); c.globalAlpha *= k * k * (3 - 2 * k); A.paint(c, 'dictink', G.seed, { ...o, state: 'normal' }); c.restore(); if (!S.lod || k >= 1) return;
    const R = rng(9, 688), t = o.t || 0, n = 26; c.save(); c.translate(0, y); c.scale(SC, SC); c.lineWidth = 1.100; c.lineCap = 'round'; for (let i = 0; i < n; i++) { const s = i % 2 ? 1 : -1, [x, q] = page(s)(R.in(.12, .92), R.in(.08, .92)), d = R.in(.2, 1), h = (1 - k) * (16 + 34 * d), a = sin(PI * clamp(k * 1.250 + (d - .5) * .2, 0, 1)), w = R.in(1.600, 3), m = R() < .3 ? '#e2ad47' : '#6a4a78'; if (a <= .02) continue; c.strokeStyle = alpha(m, a * .9); const u = x + sin(t * 1.600 + i) * 2.500 * (1 - k), z = q - h; c.beginPath(); c.moveTo(u - w, z + w * .6); c.lineTo(u, z - w * .7); c.lineTo(u + w, z + w * (R() < .5 ? .6 : -.4)); c.stroke(); } c.restore();
  }
  // 素材の座標での、紙の上の点。side は 'left' か 'right'
  const pageAt = (side, u, v, o = {}) => { const [x, y] = page(side === 'left' ? -1 : 1)(u, v); return [x * SC, y * SC + baseY(o)]; };
  const sheet = (side, o) => [[.04, .03], [.96, .03], [.96, .97], [.04, .97]].map(([u, v]) => pageAt(side, u, v, o));
  const anchors = (G, o = {}) => ({ left: sheet('left', o), right: sheet('right', o), gutter: [[0, (-67.500) * SC + baseY(o)], [0, -15.500 * SC + baseY(o)]], center: [0, -42 * SC + baseY(o)], top: [0, -76 * SC + baseY(o)], fore: [0, -6 * SC + baseY(o)] });
  A.parts.dictPage = pageAt;
  A.kinds.dict = { id: 'dict', name: '大辞典', set: 'e', crafted: true, unique: true, size: [130, 98], shape: shapeOf, draw, live, anchors, page: pageAt, box: (G, o) => G.box, seeds: [1], states: { normal: '字がある', blank: '字が消えた' } };
  // 字だけの絵。場面から単独で薄くしたり、色を変えたりできる
  A.kinds.dictink = { id: 'dictink', name: '大辞典の字', part: 'dict', crafted: true, size: [130, 98], shape: shapeOf, box: G => G.box, draw(c, G, o = {}) { const S = E.skin(o); c.save(); c.translate(0, baseY(o)); c.scale(SC, SC); ink(c, S); c.restore(); } };
})(ObjectArt);
;

/* ==== object-art-phase3-0-e/art/lamp.js ==== */
/* 読書ランプ。火ではなく、光の言葉でともる。真鍮の枠に六面の硝子、中には小さな光の石が浮かぶ。
   硝子は半透明の色だけで塗るので、消えているときは後ろの本棚が透けて見える。
   光源の位置・色・強さは lights で場面側へ渡す（3.0-D の街灯と同じ形式）。
   古いランプ（oldlamp）も同じ部品で、くもった硝子と曇った金具に替えて描く。 */
(A => {
  'use strict';
  const { rng, clamp, lerp, mix, alpha, pathOf, fill, stroke, clip, sliver, TAU, memo } = A, M = A.matter, { el, line, shape, at, lin, quad, rim, lathe, barrelLight, rivet, TILT } = M, E = A.soft;
  const { sin, cos, PI, max, min, abs, floor, sqrt } = Math;
  const Y0 = -15, Y1 = -46, R0 = 14.500, R1 = 18, CORE = -30.500; // 硝子の下と上、その半径、光の石の高さ
  const shapeOf = memo(seed => { const R = rng(seed, 691); return { seed, turn: .26 + (seed % 2 ? 0 : .5), age: R(), phase: R() * TAU, box: { x0: -31, x1: 31, y0: -80, y1: 9 } }; });
  const HEX = (turn, r, y) => Array.from({ length: 6 }, (_, i) => { const a = turn + i * TAU / 6; return [sin(a) * r, y + cos(a) * r * TILT, cos(a), sin(a)]; });
  const lvl = S => S.has('dazzle') ? 2 : S.shine || S.lit ? 1 : 0;
  function build(c, G, o, old) {
    const S = E.skin(o), { lod, fine, lw } = S, on = lvl(S), g0 = S('brass'), g = old && !S.plain ? g0.map((h, i) => mix(h, ['#1f2430', '#38424a', '#5b6a68', '#86968a', '#b4bfa8', '#e0e4cc'][i], .5)) : g0, ink = S.line('metal'), gl = S('glass'), cr = S('crystal'), R = rng(G.seed, 692);
    E.ground(c, S, 46, -.5, 0, 5.500); const turn = (prof, cols, how = 'metal', d = 0) => { const p = lathe(prof), r = max(...prof.map(q => q[1])); if (lw) stroke(c, p, ink, lw); c.fillStyle = barrelLight(c, -r, r, cols, how, d); c.fill(p); return p; };
    // 台座：重みのある丸い裾。灯りがつくと上の面が照らされる
    turn([[-6.500, 17.500], [-4, 19.500], [-1, 20]], g); el(c, 0, -6.500, 17.500, 17.500 * TILT, lin(c, -17, 0, 17, 0, at(g, 4.500), at(g, 3.600 + on * .5), at(g, 2.200))); if (lod) { c.strokeStyle = alpha(at(g, .8), .7); c.lineWidth = .8; c.beginPath(); c.ellipse(0, -6.300, 13.500, 13.500 * TILT, 0, 0, TAU); c.stroke(); for (let i = 0; i < 3 + G.seed % 3; i++) { const x = R.pm(16), y = -2.600 + sqrt(max(0, 1 - (x / 20) ** 2)) * 3.600; c.fillStyle = alpha(at(g, i % 2 ? .8 : 4.900), .7); c.beginPath(); sliver(c, x - R.in(1.200, 2.600), y - R.in(0, 1), x + R.in(1.200, 2.600), y - R.in(0, 1.400), .7, .3); c.fill(); } } turn([[-15, 9.500], [-12.500, 6], [-10, 5.500], [-7, 10.500]], g, 'metal', .1);
    const bot = HEX(G.turn, R0, Y0), top = HEX(G.turn, R1, Y1), ord = [0, 1, 2, 3, 4, 5].map(i => ({ i, j: (i + 1) % 6, z: (bot[i][2] + bot[(i + 1) % 6][2]) / 2, x: (bot[i][3] + bot[(i + 1) % 6][3]) / 2 })).sort((a, b) => a.z - b.z), face = k => quad([top[k.i], top[k.j], bot[k.j], bot[k.i]].map(p => [p[0], p[1]])), near = ord.filter(k => k.z > 0), far = ord.filter(k => k.z <= 0);
    const hull = pathOf(p => { const L = [...bot, ...top], xs = L.map(q => q[0]), l1 = Math.min(...top.map(q => q[0])), r1 = Math.max(...top.map(q => q[0])), l0 = Math.min(...bot.map(q => q[0])), r0 = Math.max(...bot.map(q => q[0])); void xs; const s = [...bot].filter(q => q[2] >= -.1).sort((a, b) => a[0] - b[0]), t = [...top].filter(q => q[2] <= .1).sort((a, b) => b[0] - a[0]); void l1; void r1; void l0; void r0; s.forEach((q, i) => i ? p.lineTo(q[0], q[1]) : p.moveTo(q[0], q[1])); t.forEach(q => p.lineTo(q[0], q[1])); p.closePath(); });
    // 底板と、奥の硝子ごしの枠
    { const p = pathOf(q => { bot.forEach((k, i) => i ? q.lineTo(k[0], k[1]) : q.moveTo(k[0], k[1])); q.closePath(); }); if (lw) stroke(c, p, ink, lw); fill(c, p, at(g, on ? 4.300 : 2)); }
    const bar = (a, b, w, v, o1 = 1) => { if (lw) line(c, [a, b], alpha(ink, o1), w + lw * .75); line(c, [a, b], alpha(at(g, v), o1), w); if (lod && w > 1) line(c, [[a[0] - w * .22, a[1] - .2], [b[0] - w * .22, b[1] - .2]], alpha(at(g, v + 1.700), .85 * o1), w * .32); };
    if (!on) far.forEach(k => { fill(c, rim(face(k)), alpha(at(gl, 1.600), old ? .4 : .22)); }); far.forEach(k => { bar(top[k.i], bot[k.i], 1, 1.500, on ? .35 : .75); });
    // 中：爪のある受けと、光の石
    turn([[Y0 - 3.500, 3.200], [Y0 - 1.500, 4.200], [Y0 + 1, 4.500]], g, 'metal'); stone(c, S, on, cr, lod, old);
    // 灯り：硝子の内側に満ちる光
    if (on) { const k = c.createRadialGradient(0, CORE, .5, 0, CORE, 27); const W = S.lit ? [[0, '#fffef2'], [.2, '#fff0a6'], [.5, '#ffcf5c'], [1, '#e37a2c']] : on > 1 ? [[0, '#ffffff'], [.4, '#fffef4'], [.72, '#fff5c2'], [1, '#ffdf86']] : [[0, '#ffffff'], [.16, '#fffdf0'], [.45, '#fff1b4'], [.8, '#f8d27c'], [1, '#dda556']]; W.forEach(([u, h]) => k.addColorStop(u, S.stone ? at(gl, 4 - u) : alpha(h, on > 1 ? .97 : .9))); c.fillStyle = k; c.fill(hull); stone(c, S, on, cr, lod, old); }
    // 手前の硝子
    near.forEach(k => { const f = face(k), p = rim(f), l = -k.x; if (!on) { fill(c, p, lin(c, ...f(0, 0), ...f(1, 1), alpha(at(gl, 3.300 + l), old ? .5 : .34), alpha(at(gl, 2), old ? .42 : .2), alpha(at(gl, 1.200), old ? .5 : .32))); } if (lod) clip(c, p, () => { c.fillStyle = alpha('#ffffff', on ? .38 : l > 0 ? .5 : .24); c.beginPath(); c.moveTo(...f(.14, 0)); c.lineTo(...f(.4, 0)); c.lineTo(...f(.24, 1)); c.lineTo(...f(.02, 1)); c.closePath(); c.fill(); c.fillStyle = alpha('#ffffff', on ? .3 : .24); c.beginPath(); c.moveTo(...f(.52, 0)); c.lineTo(...f(.6, 0)); c.lineTo(...f(.44, 1)); c.lineTo(...f(.38, 1)); c.closePath(); c.fill(); if (old && fine) { c.fillStyle = alpha('#8f8a78', .3); c.fillRect(-30, Y0 - 10, 60, 14); } }); });
    // 枠：縦の柱、下と上の六角の帯
    const rimBar = (H, w, v) => { near.slice().sort((a, b) => b.x * b.x - a.x * a.x).forEach(k => bar(H[k.i], H[k.j], w, v - k.x * .9)); }; const posts = [...new Set(near.flatMap(k => [k.i, k.j]))]; posts.forEach(i => bar(top[i], bot[i], 2, 3 - bot[i][3] * .9)); rimBar(bot, 2.900, 3.200); rimBar(top, 2.900, 3.400); if (fine) posts.forEach(i => { rivet(c, top[i][0], top[i][1], .9, g); rivet(c, bot[i][0], bot[i][1], .9, g); });
    roof(c, S, G, g, ink, on, old, turn);
    if (S.hurt) M.crack(c, rng(G.seed, 693), 3, -43, -4, -18, 1.600, gl, '#22304e'); if (S.ice) M.frost(c, rng(G.seed, 694), [[-19, -47, 19, -47], [-18, -6, 18, -6]], [[-18, -43, 18, -43], ...(S.up ? [[-19, -3, 19, -3]] : [])], .8); if (S.wet && lod) M.sheen(c, [[-9, -41, 9, .9, 1.500], [8, -38, 8, .9, 1.600]]);
  }
  // 光の石。上下にとがった結晶が、爪の少し上に浮いている
  function stone(c, S, on, cr, lod, old) {
    if (S.lit && !S.stone) { [[5.200, 15, '#f0702e'], [3.900, 11.500, '#ffab3c'], [2.200, 7, '#fff6c8']].forEach(([w, h, col], i) => { const y = CORE + 8, k = pathOf(q => { q.moveTo(0, y); q.bezierCurveTo(-w * 1.400, y - 1, -w, y - h * .55, -w * .2, y - h); q.bezierCurveTo(w * .3, y - h * .7, w * 1.300, y - h * .55, w, y - h * .25); q.quadraticCurveTo(w * .8, y, 0, y); q.closePath(); }); fill(c, k, col); void i; }); return; } // 火の言葉でともしたときは、石のかわりに小さな炎
    const y = CORE, h = 8.600, w = 4.300, p = shape([[0, y - h], [w, y - 1.500], [w * .7, y + 3], [0, y + h * .8], [-w * .7, y + 3], [-w, y - 1.500]]); if (on) { const g = c.createRadialGradient(0, y, .5, 0, y, 13); g.addColorStop(0, '#ffffff'); g.addColorStop(.5, '#fffdf0c8'); g.addColorStop(1, '#fffbe000'); el(c, 0, y, 13, 13, g); fill(c, p, S.stone ? at(cr, 4) : '#ffffff'); if (lod) { stroke(c, p, alpha(S.lit ? '#f39a3c' : '#e7b04e', .8), .8); line(c, [[0, y - h], [0, y + h * .8]], alpha('#ffd98a', .8), .6); line(c, [[-w, y - 1.500], [0, y + .4], [w, y - 1.500]], alpha('#ffd98a', .8), .6); } return; }
    if (S.lw) stroke(c, p, alpha(S.line('glass'), .9), 1.700); fill(c, p, at(cr, old ? 1.300 : 1.900)); fill(c, shape([[0, y - h], [-w, y - 1.500], [0, y + .4]]), at(cr, 3.900)); fill(c, shape([[0, y - h], [w, y - 1.500], [0, y + .4]]), at(cr, 2.700)); fill(c, shape([[-w, y - 1.500], [0, y + .4], [0, y + h * .8], [-w * .7, y + 3]]), at(cr, 2.600));
  }
  // かさ：六枚の銅板を反らせた屋根、通気の帽子、提げる輪
  function roof(c, S, G, g, ink, on, old, turn) {
    const { lod, lw } = S, n = HEX(G.turn, 21.500, -46.500), apex = [0, -62.500], ks = [0, 1, 2, 3, 4, 5].map(i => [n[i], n[(i + 1) % 6]]).filter(([a, b]) => a[2] + b[2] > -.2).sort((a, b) => (a[0][2] + a[1][2]) - (b[0][2] + b[1][2]));
    ks.forEach(([a, b]) => { const x = (a[3] + b[3]) / 2, v = 2.700 - x * 1.500, m = (q, t, d) => [lerp(q[0], apex[0], t), lerp(q[1], apex[1], t) + d], p = pathOf(z => { z.moveTo(a[0], a[1]); z.quadraticCurveTo(...m(a, .5, 3.500), apex[0] + a[0] * .2, apex[1] + 1); z.lineTo(apex[0] + b[0] * .2, apex[1] + 1); z.quadraticCurveTo(...m(b, .5, 3.500), b[0], b[1]); z.closePath(); }); if (lw) stroke(c, p, ink, lw); fill(c, p, lin(c, a[0], a[1], apex[0], apex[1], at(g, v - .6), at(g, v + .4), at(g, v + 1.600))); if (lod) { line(c, [[a[0], a[1]], m(a, .5, 3), [apex[0] + a[0] * .2, apex[1] + 1]], alpha(at(g, v + 2.100), .8), .8, true); line(c, [[a[0], a[1] - .3], [b[0], b[1] - .3]], alpha(at(g, 5), .7), .7); if (on) line(c, [[a[0], a[1] + 1.100], [b[0], b[1] + 1.100]], alpha('#fff0b8', .95), .9); } });
    turn([[-66.500, 3.800], [-64, 5.300], [-61, 5.600]], g); { const y = -72.500, q = pathOf(p => p.ellipse(0, y, 5.200, 6, 0, 0, TAU)); if (lw) stroke(c, q, ink, 2 + lw); c.strokeStyle = lin(c, -5, y - 5, 5, y + 5, at(g, 4.800), at(g, 3), at(g, 1.600)); c.lineWidth = 2; c.stroke(q); } if (lw) el(c, 0, -66.800, 2.500 + lw * .4, 2 + lw * .4, ink); el(c, 0, -66.800, 2.500, 2, at(g, 3.800)); void old;
  }
  // 灯りのゆれ。光の言葉の灯は、火と違ってゆっくり息をする
  function live(c, G, o = {}) { const S = E.skin(o), on = lvl(S); if (!on || S.plain || !S.lod) return; const t = o.t || 0, k = .5 + .5 * sin(t * 1.300 + G.phase); c.save(); c.globalCompositeOperation = 'lighter'; const g = c.createRadialGradient(0, CORE, 1, 0, CORE, 15); g.addColorStop(0, alpha('#fff6cf', .1 + k * .24)); g.addColorStop(1, '#fff6cf00'); c.fillStyle = g; c.fillRect(-16, CORE - 16, 32, 32); for (let i = 0; i < 4; i++) { const u = (t * .16 + i / 4 + G.age) % 1, a = sin(u * PI), x = sin(u * 5 + i * 1.900) * 8, y = Y0 - 3 - u * 24; el(c, x, y, .8, .8, `rgba(255,250,214,${(a * .85).toFixed(3)})`); } c.restore(); }
  /* 光源。r は届く広さ、pool は足もとの照り、al は強さ。色は光の言葉（白に近い黄）か、火（橙）か */
  const lights = (G, o = {}) => { const S = E.skin(o), on = lvl(S); if (!on || S.stone) return []; const t = o.t || 0, k = 1 + .035 * sin(t * 1.300 + G.phase); return [{ x: 0, y: CORE, r: (on > 1 ? 150 : 92) * k, col: S.lit ? '#ffb255' : '#fff0bd', al: on > 1 ? .8 : .55, pool: on > 1 ? 130 : 84 }]; };
  const anchors = () => ({ light: [0, CORE], ring: [0, -77], top: [0, -66], base: [0, -3], glass: [[-R1, Y1], [R1, Y1], [R0, Y0], [-R0, Y0]] });
  const clear = () => [[-R1, Y1 + 2], [R1, Y1 + 2], [R0, Y0 + 2], [-R0, Y0 + 2]];
  const base = { set: 'e', crafted: true, size: [54, 62], shape: shapeOf, live, lights, anchors, clear, box: G => G.box, seeds: [1, 2], states: { normal: '消灯', shine: '点灯', dazzle: 'まぶしく光る' } };
  A.kinds.rlamp = { ...base, id: 'rlamp', name: '読書ランプ', draw: (c, G, o = {}) => build(c, G, o, false) };
  A.kinds.oldlamp = { ...base, id: 'oldlamp', name: '古いランプ', draw: (c, G, o = {}) => build(c, G, o, true) };
})(ObjectArt);
;

/* ==== object-art-phase3-0-e/art/bowl.js ==== */
/* 硝子の水鉢。金魚がいたあとの、水だけが入った丸い鉢。
   奥の硝子 → 水 → 手前の硝子の順に、半透明の色だけで重ねる。後ろにある物は本当に透けて見える。
   水：澄んで透け、丸い水面が光を返し、底に光の網がゆれる。
   氷：白く濁って後ろが見えない。水面が盛り上がり、ひびと霜が走る。色ではなく「透けるか、濁るか」で見分けられる。
   透ける範囲は clear で渡す（選びやすさの計算で、硝子の中を空きとして扱えるように） */
(A => {
  'use strict';
  const { rng, clamp, lerp, mix, alpha, pathOf, fill, stroke, clip, sliver, TAU, memo } = A, M = A.matter, { el, line, shape, at, lin, lathe, barrelLight, TILT } = M, E = A.soft;
  const { sin, cos, PI, max, min, abs, floor, sqrt } = Math;
  const RIM = -57, LEVEL = -43.500, NECK = 27.500, BELLY = 36.500, FOOT = -5; // 口・水面・足の高さと、口と胴の半径
  const shapeOf = memo(seed => { const R = rng(seed, 701); return { seed, phase: R() * TAU, fish: Array.from({ length: seed % 3 === 2 ? 2 : 1 }, (_, i, n = seed % 3 === 2) => ({ x: (n ? i * 8.400 - 4.200 : 0) + R.pm(.9), k: (n ? .8 : 1) * R.in(.94, 1.060), d: (seed + (seed > 3)) % 2 ? 1 : -1 })), air: Array.from({ length: 3 }, () => [R.in(-24, 24), R.in(-44, -20), R.in(.5, .95)]), box: { x0: -47, x1: 49, y0: -78, y1: 11 } }; });
  // 胴の外形。d は内側へ寄せる量
  const body = (d = 0) => pathOf(p => { const n = NECK - d, b = BELLY - d, y = FOOT - d; p.moveTo(-n, RIM); p.bezierCurveTo(-n - .5, RIM + 5, -b, RIM + 12, -b, -30); p.bezierCurveTo(-b, -15, -24 + d, y + .5, -13, y); p.quadraticCurveTo(0, y + 2, 13, y); p.bezierCurveTo(24 - d, y + .5, b, -15, b, -30); p.bezierCurveTo(b, RIM + 12, n + .5, RIM + 5, n, RIM); p.ellipse(0, RIM, n, n * TILT, 0, 0, -PI, true); p.closePath(); });
  const half = y => { let lo = 0, hi = 1; const f = t => { const u = 1 - t; return [u * u * u * NECK + 3 * u * u * t * (NECK + .5) + 3 * u * t * t * BELLY + t * t * t * BELLY, u * u * u * RIM + 3 * u * u * t * (RIM + 5) + 3 * u * t * t * (RIM + 12) + t * t * t * -30]; }; for (let i = 0; i < 18; i++) { const m = (lo + hi) / 2; f(m)[1] < y ? lo = m : hi = m; } return f(lo)[0]; };
  const WIDE = half(LEVEL) - 2.200, below = (y, r) => pathOf(p => { p.moveTo(-60, y); p.lineTo(-r, y); p.ellipse(0, y, r, r * TILT, 0, PI, 0, true); p.lineTo(60, y); p.lineTo(60, 10); p.lineTo(-60, 10); p.closePath(); });

  function draw(c, G, o = {}) {
    const S = E.skin(o), { lod, fine, lw } = S, dead = S.stone || S.burnt, empty = S.has('empty') || S.pale && !S.has('ice'), ice = S.ice, gl = S('glass'), wt = ice ? S('ice') : S('pool'), g = S('brass'), ink = S.ink('glass'), out = body(), inn = body(2.300), R = rng(G.seed, 702);
    if (S.ground && !dead) { // 硝子の影は薄く、まんなかに光がぬける
      E.ground(c, S, 74, -.5, 1, 7); if (lod && !ice) { const k = c.createRadialGradient(9, 3, .5, 9, 3, 17); k.addColorStop(0, empty ? '#fff6d244' : '#c9f6ff9c'); k.addColorStop(1, '#c9f6ff00'); c.save(); c.translate(9, 3); c.scale(1, .24); c.translate(-9, -3); c.fillStyle = k; c.fillRect(-10, -16, 38, 38); c.restore(); } } else E.ground(c, S, 74, -.5, 1, 7);
    foot(c, S, G, g, lod, lw);
    // ---- 奥の硝子 ---- 向こう側の口と、背中の丸み
    if (dead) { if (lw) stroke(c, out, ink, lw); fill(c, out, lin(c, -36, -40, 36, -10, at(gl, 4.200), at(gl, 3), at(gl, 1.600))); } else { if (lw) { c.save(); const k = pathOf(p => p.rect(-80, -90, 160, 120)); k.addPath(out); c.clip(k, 'evenodd'); stroke(c, out, ink, lw * 1.250); c.restore(); } fill(c, out, alpha(at(gl, S.pale ? 4 : 3.300), S.pale ? .4 : .13)); }
    if (!dead && lod) { c.strokeStyle = alpha(at(gl, 1.700), .5); c.lineWidth = 1; c.beginPath(); c.ellipse(0, RIM + 1, NECK - 1, (NECK - 1) * TILT, 0, PI, TAU); c.stroke(); }
    // ---- 中身 ----
    if (!empty && !dead) ice ? frozen(c, S, G, wt, inn, R) : water(c, S, G, wt, inn);
    // ---- 手前の硝子 ---- 縁ほど濃い。厚みの線は内側にもう1本
    if (!dead) { fill(c, out, E.glassEdge(c, -BELLY, BELLY, gl, ice ? .8 : 1)); if (lod) { clip(c, out, () => { c.strokeStyle = alpha(at(gl, 4.700), ice ? .5 : .62); c.lineWidth = 1.300; c.stroke(inn); const b = c.createLinearGradient(0, -18, 0, FOOT); b.addColorStop(0, alpha(at(gl, 1.700), 0)); b.addColorStop(1, alpha(at(gl, 1.500), .4)); c.fillStyle = b; c.fillRect(-40, -18, 80, 20); }); } }
    if (lod && !S.burnt) { const w = S.pale ? .5 : S.stone ? .28 : 1; clip(c, out, () => { // 窓の映りこみ：左上に大きく、右下に細く
        c.fillStyle = `rgba(255,255,255,${.78 * w})`; c.beginPath(); c.moveTo(-31.500, -35); c.bezierCurveTo(-31, -42.500, -28, -47.500, -24, -50.500); c.lineTo(-17.500, -49); c.bezierCurveTo(-22.500, -45, -25.500, -39, -26, -32.500); c.closePath(); c.fill(); c.fillStyle = `rgba(255,255,255,${.62 * w})`; c.beginPath(); c.moveTo(-31.500, -31); c.quadraticCurveTo(-28.500, -30.200, -26, -29.500); c.quadraticCurveTo(-25.500, -23, -22, -18); c.quadraticCurveTo(-30, -22, -31.500, -31); c.closePath(); c.fill(); sliverOf(c, 30.500, -36, 23, -14.500, 1.700, 3.600, `rgba(255,255,255,${.55 * w})`); if (fine) { G.air.forEach(([x, y, r]) => el(c, x, y, r, r * 1.250, 'rgba(255,255,255,.34)', 'rgba(255,255,255,.62)', .45)); el(c, 25, -44, 1.200, 2.400, `rgba(255,255,255,${.7 * w})`, 0, 0, -.55); el(c, -13, -47.500, 2.300, .9, `rgba(255,255,255,${.6 * w})`, 0, 0, -.2); } }); }
    rim(c, S, gl, g, ink);
    if (S.hurt) smash(c, S, G, ink); if (ice) M.frost(c, rng(G.seed, 703), [[-NECK - 1, RIM + 4.500, NECK + 1, RIM + 4.500]], [[-NECK, RIM + 8.500, NECK, RIM + 8.500]], 1);
  }
  const sliverOf = (c, x0, y0, x1, y1, w, b, col) => { c.fillStyle = col; c.beginPath(); sliver(c, x0, y0, x1, y1, w, b); c.fill(); };
  // 足：真鍮の輪。打ち出しの波もようと、小さな魚の印。ここに誰がいたかを覚えている
  function foot(c, S, G, g, lod, lw) {
    const ink = S.line('metal'), p = lathe([[-8.500, 13.500], [-5.500, 15.500], [-2, 19], [-.2, 19.500]]); if (lw) stroke(c, p, ink, lw); c.fillStyle = barrelLight(c, -19.500, 19.500, g, 'metal'); c.fill(p); if (!lod) return; c.strokeStyle = alpha(at(g, .7), .75); c.lineWidth = .7; c.beginPath(); for (let i = -3; i <= 3; i++) { if (!i) continue; const x = i * 5, y = -1.400 + sqrt(max(0, 1 - (x / 19) ** 2)) * 4; c.moveTo(x - 1.900, y - 1); c.quadraticCurveTo(x - 1, y - 2.800, x, y - 1); c.quadraticCurveTo(x + 1, y + .6, x + 1.900, y - 1); } c.stroke();
    if (S.pale) return; const f = pathOf(q => { q.moveTo(-2.900, 1.500); q.quadraticCurveTo(-.4, -.7, 1.700, 1.300); q.lineTo(3.600, .1); q.lineTo(3.300, 3); q.lineTo(1.700, 1.900); q.quadraticCurveTo(-.4, 3.700, -2.900, 1.500); q.closePath(); }); G.fish.forEach(k => { c.save(); c.translate(k.x, .3 + (1 - k.k)); c.scale(k.k * k.d, k.k); stroke(c, f, at(g, .5), 1.200); fill(c, f, at(g, 4.700)); c.restore(); });
  }
  // 口：ぐるりと厚い縁。真鍮の細い帯がすぐ下をまわる
  function rim(c, S, gl, g, ink) {
    const { lod, lw } = S, r = NECK + 1, ry = r * TILT, ring = (a0, a1, w, col, d = 0, y = RIM) => { c.strokeStyle = col; c.lineWidth = w; c.lineCap = 'butt'; c.beginPath(); c.ellipse(0, y, r + d, ry + d * .6, 0, a0, a1); c.stroke(); };
    const y = RIM + 5.200; if (lw) ring(.06, PI - .06, 3.300 + lw * .75, S.line('metal'), 1, y); const q = c.createLinearGradient(-r, 0, r, 0); [[0, 2], [.16, 4.700], [.3, 3.500], [.62, 2.800], [.85, 1.500], [1, 3]].forEach(([u, v]) => q.addColorStop(u, at(g, v))); ring(.03, PI - .03, 3.300, q, 1, y); if (lod) ring(.2, PI - .2, .6, alpha(at(g, 5), .75), .8, y - .9);
    if (lw) ring(0, TAU, 3.200 + lw * .7, ink); ring(0, TAU, 3.200, alpha(at(gl, S.stone || S.burnt ? 3.200 : 3.900), .96)); if (lod) { ring(PI * .98, PI * 1.62, 1.300, alpha(at(gl, 5), .95)); ring(.35, PI * .86, 1, alpha(at(gl, 5), .8), .5); ring(PI * 1.68, TAU, 1, alpha(at(gl, 2), .6)); }
  }
  // ---- 水 ----
  function water(c, S, G, wt, inn) {
    const { lod, fine } = S; clip(c, inn, () => { clip(c, below(LEVEL, WIDE), () => {
      const g = c.createLinearGradient(0, LEVEL, 0, FOOT); g.addColorStop(0, alpha(at(wt, 3.200), .42)); g.addColorStop(.5, alpha(at(wt, 2.600), .52)); g.addColorStop(1, alpha(at(wt, 1.800), .7)); c.fillStyle = g; c.fillRect(-40, LEVEL - 9, 80, 60);
      if (lod) { const k = c.createRadialGradient(-10, -30, 2, -4, -26, 34); k.addColorStop(0, alpha(at(wt, 4.300), .22)); k.addColorStop(1, alpha(at(wt, 1.200), .24)); c.fillStyle = k; c.fillRect(-40, LEVEL - 9, 80, 60); el(c, 2, -10.500, 22, 4.600, alpha(at(wt, 4), .34)); el(c, 7, -10, 11, 2.300, alpha(at(wt, 5), .5)); // 底に集まる光
        c.fillStyle = alpha(at(wt, 5), .16); c.beginPath(); c.moveTo(-13, LEVEL); c.lineTo(-3, LEVEL); c.lineTo(13, -9); c.lineTo(-2, -9); c.closePath(); c.fill(); } }); });
    // 水面
    const top = pathOf(p => p.ellipse(0, LEVEL, WIDE, WIDE * TILT, 0, 0, TAU)); fill(c, top, lin(c, -30, LEVEL - 6, 26, LEVEL + 6, alpha(at(wt, 4.400), .74), alpha(at(wt, 3.200), .5), alpha(at(wt, 2.500), .6)));
    if (lod) { c.strokeStyle = alpha(at(wt, 5), .9); c.lineWidth = 1.100; c.beginPath(); c.ellipse(0, LEVEL, WIDE - .5, (WIDE - .5) * TILT, 0, .12, PI - .12); c.stroke(); c.strokeStyle = alpha(at(wt, 1.200), .55); c.lineWidth = .8; c.beginPath(); c.ellipse(0, LEVEL, WIDE - .3, (WIDE - .3) * TILT, 0, PI + .1, TAU - .1); c.stroke(); clip(c, top, () => { sliverOf(c, -23, LEVEL - 2.400, -2, LEVEL - 5, 1.500, -1, alpha('#ffffff', .85)); sliverOf(c, 5, LEVEL + 3.400, 20, LEVEL + 1.700, 1, 1, alpha('#ffffff', .7)); }); }
    if (fine) [[-14, -24, 1.500], [-11.500, -29, 1], [16, -20, 1.200], [18, -26, .8]].forEach(([x, y, r]) => { el(c, x, y, r, r, alpha(at(wt, 4.600), .35), alpha('#ffffff', .75), .5); });
  }
  // ---- 氷 ---- 濁った塊。盛り上がった上面、白い芯、走るひび、閉じこめた泡
  function frozen(c, S, G, wt, inn, R) {
    const { lod, fine } = S, y = LEVEL - 3.500, dome = pathOf(p => { p.moveTo(-WIDE, LEVEL); p.bezierCurveTo(-WIDE + 1, y - 7, -13, y - 9.500, 2, y - 8.500); p.bezierCurveTo(16, y - 8, WIDE - 1, y - 5, WIDE, LEVEL); p.ellipse(0, LEVEL, WIDE, WIDE * TILT, 0, 0, PI); p.closePath(); });
    clip(c, inn, () => { const g = c.createLinearGradient(-26, LEVEL, 24, FOOT); g.addColorStop(0, at(wt, 4)); g.addColorStop(.45, at(wt, 2.900)); g.addColorStop(1, at(wt, 1.300)); c.globalAlpha = .96; fill(c, below(LEVEL, WIDE), g); c.globalAlpha = 1; if (!lod) return;
      const k = c.createRadialGradient(0, -25, 1, 0, -25, 22); k.addColorStop(0, '#ffffffe0'); k.addColorStop(.5, '#ffffff80'); k.addColorStop(1, '#ffffff00'); c.fillStyle = k; c.fillRect(-26, -48, 52, 46);
      // 割れ目の面。白と青のかけらで、水にはない硬さを出す
      [[[-34, -36], [-17, -33], [-23, -17], [-34, -20], 4.600, .55], [[-17, -33], [3, -37], [-3, -20], [-23, -17], 3.300, .4], [[3, -37], [25, -34], [17, -19], [-3, -20], 4.900, .5], [[25, -34], [38, -36], [34, -16], [17, -19], 1.700, .5], [[-23, -17], [-3, -20], [-5, -5], [-20, -6], 1.900, .42], [[-3, -20], [17, -19], [18, -5], [-5, -5], 3.700, .4]].forEach(q => { fill(c, shape(q.slice(0, 4)), alpha(at(wt, q[4]), q[5])); });
      if (fine) for (let i = 0; i < 15; i++) { const x = R.pm(13), z = R.in(-34, -9); el(c, x, z, R.in(.5, 1.200), R.in(.9, 2.200), '#ffffffb8', 0, 0, R.pm(.3)); } });
    if (S.lw) stroke(c, dome, alpha(S.ink('glass'), .75), 1.500); fill(c, dome, lin(c, -28, y - 7, 24, LEVEL + 6, '#ffffff', at(wt, 4.300), at(wt, 2.700))); if (!lod) return;
    clip(c, dome, () => { sliverOf(c, -25, LEVEL - 4, -4, y - 5, 1.900, -2, '#ffffff'); fill(c, shape([[3, y - 9], [14, LEVEL - 1], [WIDE, LEVEL - 2], [WIDE, y - 9]]), alpha(at(wt, 2.200), .5)); fill(c, shape([[14, LEVEL - 1], [WIDE, LEVEL - 2], [18, LEVEL + 9], [4, LEVEL + 10]]), alpha(at(wt, 1.700), .5)); });
    // ひび。上から胴へ続く稲妻形
    [[[-8, y - 3], [-12, -38], [-7, -32], [-13, -25], [-9, -17], [-14, -9]], [[-7, -32], [2, -28], [6, -20]], [[13, y], [16, -37], [12, -30], [19, -23], [16, -14]], [[19, -23], [26, -21]], [[-12, -38], [-22, -33], [-26, -25]]].forEach((q, i) => { line(c, q.map(p => [p[0] + .7, p[1] + .7]), alpha(at(wt, .6), .6), i % 3 ? .9 : 1.300, true); line(c, q, '#ffffffee', i % 3 ? .7 : 1.100, true); });
  }
  // ---- 割れ ---- 硝子の星形のひびと、欠けた口
  function smash(c, S, G, ink) { const R = rng(G.seed, 704), x = 13, y = -28; c.save(); c.lineJoin = 'round'; for (let i = 0; i < 7; i++) { const a = i / 7 * TAU + R.pm(.25), l = R.in(8, 15), m = [x + cos(a + .2) * l * .5, y + sin(a + .2) * l * .5], e = [x + cos(a) * l, y + sin(a) * l], q = [[x, y], m, e]; line(c, q, alpha(ink, .9), 1.500); if (S.lod) line(c, q.map(p => [p[0] - .7, p[1] - .5]), '#ffffffd8', .7); } if (S.lod) { c.strokeStyle = alpha(ink, .75); c.lineWidth = .9; c.beginPath(); for (let i = 0; i < 7; i++) { const a = i / 7 * TAU, r = 5 + (i % 2); c.lineTo(x + cos(a) * r, y + sin(a) * r); } c.closePath(); c.stroke(); } const p = shape([[8, RIM + 5], [11, RIM + 10], [15, RIM + 7.500], [18, RIM + 11.500], [20.500, RIM + 3.800]]); fill(c, p, alpha(ink, .85)); if (S.lod) line(c, [[8, RIM + 5], [11, RIM + 10], [15, RIM + 7.500], [18, RIM + 11.500], [20.500, RIM + 3.800]], '#ffffffd0', .8); c.restore(); }

  /* 水面のゆれ、沸いたときの泡と湯気、氷が割れた直後のかけら。
     state：boil＝湯。o.melt（秒）を渡すと、氷がとけた直後の浮き氷を1.6秒だけ見せる */
  function live(c, G, o = {}) {
    const S = E.skin(o), t = (o.t || 0) + G.phase, boil = S.has('boil'); if (S.plain || !S.lod) return;
    if (S.ice) { const k = t * .7 % 1, a = max(0, sin(k * PI * 2.400)) * (k < .42 ? 1 : 0), i = floor(t * .7) % 3, [x, y] = [[-24, -40], [17, -46], [7, -21]][i]; if (a > .02) { c.fillStyle = `rgba(255,255,255,${a.toFixed(3)})`; c.fill(E.starPath(x, y, 5.500 * a, 4, .2)); } return; }
    if (S.has('empty')) return; const top = pathOf(p => p.ellipse(0, LEVEL, WIDE - .6, (WIDE - .6) * TILT, 0, 0, TAU));
    clip(c, top, () => { c.lineWidth = .9; for (let i = 0; i < 2; i++) { const k = (t * (boil ? .9 : .24) + i / 2) % 1, r = 4 + k * (WIDE - 4); c.strokeStyle = `rgba(255,255,255,${(sin(k * PI) * .55).toFixed(3)})`; c.beginPath(); c.ellipse(i * 5 - 2, LEVEL, r, r * TILT, 0, 0, TAU); c.stroke(); } });
    // 底の光の網
    c.save(); c.lineWidth = 1; c.lineCap = 'round'; for (let i = 0; i < 4; i++) { const x = -12 + i * 8 + sin(t * .9 + i * 1.700) * 2.500, y = -11.500 + sin(t * .7 + i * 2.300) * 1.300; c.strokeStyle = `rgba(226,255,255,${(.22 + .2 * sin(t * 1.300 + i * 2)).toFixed(3)})`; c.beginPath(); c.moveTo(x - 4, y); c.quadraticCurveTo(x, y - 2.200, x + 4.500, y + .3); c.stroke(); } c.restore();
    if (boil) { for (let i = 0; i < 14; i++) { const k = (t * (.7 + i % 4 * .12) + i * .271) % 1, x = sin(i * 2.390) * 22 * (.55 + k * .4) + sin(t * 3 + i) * 1.200, y = lerp(-9, LEVEL + 1, k), r = .8 + k * 1.500 + i % 3 * .3; el(c, x, y, r, r, `rgba(255,255,255,${(.2 + .25 * k).toFixed(3)})`, `rgba(255,255,255,${(.85 * min(1, k * 6)).toFixed(3)})`, .7); } if (!o.calm) for (let i = 0; i < 5; i++) E.wisp(c, -18 + i * 9, LEVEL - 9, 34, (t * .42 + i * .37) % 1, 3.200, t, i, '255,255,255', .62); }
    const m = o.melt; if (m != null && m < 1.600) { const k = 1 - m / 1.600, r = k * 8; [[-10, 0], [7, 2], [16, -2]].forEach(([x, y], i) => { const q = r * (1 - i * .18), z = LEVEL + y + sin(t * 3 + i) * .8, p = shape([[x - q, z], [x - q * .5, z - q * .5], [x + q * .7, z - q * .45], [x + q, z + q * .1], [x + q * .3, z + q * .42]]); stroke(c, p, '#2c6a9a90', 1); fill(c, p, '#f2fdff'); }); }
  }
  const anchors = () => ({ mouth: [0, RIM], water: [0, LEVEL], center: [0, -30], bottom: [0, FOOT], rimL: [-NECK, RIM], rimR: [NECK, RIM] });
  // 透ける範囲。凍ると透けなくなるので、空の並びを返す
  const clear = (G, o = {}) => { const S = E.skin(o); if (S.plain || S.ice) return []; const q = []; for (let i = 0; i <= 8; i++) { const y = lerp(RIM + 9, -12, i / 8); q.push([y < -30 ? half(y) - 3 : sqrt(max(0, 1 - ((y + 30) / 26) ** 2)) * (BELLY - 3), y]); } return [...q, ...q.slice().reverse().map(([x, y]) => [-x, y])]; };
  A.kinds.bowl = { id: 'bowl', name: '硝子の水鉢', set: 'e', crafted: true, size: [74, 60], shape: shapeOf, draw, live, anchors, clear, box: G => G.box, seeds: [1, 2], states: { normal: '水が入っている', empty: '空', ice: '凍った', boil: '湯がわいた', 'empty+hurt': '氷ごと割れた' } };
})(ObjectArt);
;

/* ==== object-art-phase3-0-e/art/ladder.js ==== */
/* 書架のはしご。左右の支柱に、奥行きのある踏み板を七段。踏み板のほぞは支柱を抜けて外へ出て、くさびで留まる。
   上の端は書架の横木に掛ける鉄の鉤、下の端は滑り止めの革を巻いた鉄の足。
   人（100%で高さ183）が登る道具なので、段の間は 24、踏み板の幅は両足が並ぶ 30。
   目の高さより低い段は上の面が、高い段は下の面が見える。それだけで「奥へ寄りかかっている」と伝わる。 */
(A => {
  'use strict';
  const { rng, clamp, lerp, mix, alpha, pathOf, fill, stroke, clip, sliver, TAU, memo } = A, M = A.matter, { el, line, shape, at, lin, quad, rim, plank, plate, rivet } = M, E = A.soft, { tube } = E;
  const { sin, cos, PI, max, min, abs, floor } = Math;
  const H = 198, STEPS = 7, EYE = 1.180; // 高さ、段の数、目の高さ（段の割合。台の下から見上げる段はない）
  const shapeOf = memo(seed => { const R = rng(seed, 711), n = (floor(seed) - 1 + 300) % 4; return { seed, wood: ['oak', 'walnut', 'oak', 'pine'][n], fresh: n === 1 ? 3 : n === 2 ? 1 : -1, worn: Array.from({ length: STEPS }, () => R.in(.5, 1)), box: { x0: -40, x1: 48, y0: -214, y1: 13 } }; });
  // 支柱の上の点。s は左右、w は支柱の幅の向き（0〜1）、t は高さ
  const X = (s, t) => lerp(s * 23.500 - 4, s * 17 + 8, t), Y = (s, t) => -t * H - (s > 0 ? 3.200 : 0) * (1 - t * .5), W = t => lerp(7.400, 5.600, t), post = s => (u, v) => { const t = 1 - v; return [X(s, t) + (u - .5) * W(t), Y(s, t)]; }, flank = s => (u, v) => { const t = 1 - v, w = W(t); return [X(s, t) + w * .5 + u * 2.800, Y(s, t) - u * 1.900]; }, level = i => .105 + i * .1240;
  function draw(c, G, o = {}) {
    const S = E.skin(o), w = S(G.wood), iron = S('iron'), g = S('brass'), ink = S.line('wood'), { lod, fine, lw } = S, R = rng(G.seed, 712);
    if (S.ground) { E.ground(c, S, 26, .5, X(-1, 0) + 1, 4); E.ground(c, S, 26, -2.600, X(1, 0) + 1, 4); if (!S.table) { c.save(); c.globalAlpha = .45; const s = shape([[X(-1, 0), 0], [X(1, 0) + 4, -3], [X(1, 0) + 12, -9], [X(-1, 0) + 12, -7]]); fill(c, s, '#241c3455'); c.restore(); } }
    // 踏み板。上の段から順に。面は、上の面 → 前の面
    const treads = Array.from({ length: STEPS }, (_, i) => { const t = level(i), y0 = Y(-1, t), y1 = Y(1, t), a = X(-1, t) + W(t) * .2, b = X(1, t) - W(t) * .1, d = max(1.200, (EYE - t) * 6.800), h = 5; return { i, t, a, b, d, h, front: quad([[a, y0], [b, y1], [b, y1 + h], [a, y0 + h]]), top: quad([[a + 3.200, y0 - d], [b + 2.500, y1 - d], [b, y1], [a, y0]]) }; });
    treads.slice().reverse().forEach(k => { const cols = G.fresh === k.i ? S('pine') : w; if (lw) { stroke(c, rim(k.top), ink, lw); stroke(c, rim(k.front), ink, lw); } plank(c, k.top, cols, R, { v: 4, lod, knot: 0, round: .15 }); plank(c, k.front, cols, R, { v: 2.700, lod, knot: 0, round: .6 });
      if (lod) { line(c, [k.front(0, .02), k.front(1, .02)], alpha(at(cols, 4.900), .9), .9); // 足が乗る所は角が丸く、色が抜けている
        const [x, y] = k.top(.47, .8), q = c.createRadialGradient(x, y, .5, x, y, 11); q.addColorStop(0, alpha(at(cols, 5), .75 * G.worn[k.i])); q.addColorStop(1, alpha(at(cols, 5), 0)); clip(c, rim(k.top), () => { c.fillStyle = q; c.fillRect(x - 12, y - 6, 24, 12); }); if (fine) { const p = k.front(.47, .1); c.fillStyle = alpha(at(cols, 4.700), .5 * G.worn[k.i]); c.beginPath(); sliver(c, p[0] - 7, p[1], p[0] + 7, p[1] - .3, 1.100, .8); c.fill(); } c.save(); c.translate(0, 0); const e = [k.front(0, 1), k.front(1, 1)]; line(c, e, alpha(at(cols, .3), .55), .8); c.restore(); } });
    // 揺れ止めの鉄の棒。二段目と六段目の下
    [1, 5].forEach(i => { const k = treads[i], a = k.front(0, 1.750), b = k.front(1, 1.750); if (lw) line(c, [a, b], S.line('metal'), 1.700 + lw * .8); line(c, [a, b], at(iron, 3), 1.700); if (lod) line(c, [[a[0], a[1] - .4], [b[0], b[1] - .4]], alpha(at(iron, 4.700), .8), .5); });
    // 支柱
    [1, -1].forEach(s => { const f = post(s), q = flank(s); if (lw) { stroke(c, rim(q), ink, lw); stroke(c, rim(f), ink, lw); } fill(c, rim(q), lin(c, 0, -H, 0, 0, at(w, 1.500), at(w, .9))); A.parts.post ? 0 : 0; upright(c, f, w, R, S, s);
      // 段ごとのほぞ。支柱の表に木口が出て、くさびが効いている
      treads.forEach(k => { const v = 1 - k.t, y = 2.500 / H, z = 2.300 / H, e = quad([f(.26, v - y + 2.500 / H), f(.74, v - y + 2.500 / H), f(.74, v + z + 2.500 / H), f(.26, v + z + 2.500 / H)]), cols = G.fresh === k.i ? S('pine') : w; if (!lod) return; stroke(c, rim(e), alpha(ink, .8), 1); fill(c, rim(e), at(cols, 4)); line(c, [e(.5, .08), e(.5, .92)], alpha(at(cols, 1), .9), .7); });
      cap(c, S, f, q, iron, s); shoe(c, S, f, q, iron, s); });
    // 角の補強：一段目と七段目を支える鉄の持ち送り
    if (lod) [0, STEPS - 1].forEach(i => { const k = treads[i]; [0, 1].forEach(e => { const s = e ? -1 : 1, [x, y] = k.front(e, 1), p = shape([[x + s * 1.500, y - .3], [x + s * 9, y - .1], [x + s * 8.500, y + 1.700], [x + s * 4.200, y + 3.600], [x + s * 3.200, y + 8], [x + s * 1.500, y + 8.500]]); stroke(c, p, S.line('metal'), 1.500); fill(c, p, at(iron, e ? 2.200 : 3)); rivet(c, x + s * 6.600, y + .9, .55, iron); rivet(c, x + s * 2.400, y + 6.300, .55, iron); }); });
    // 書架の番号札。読める数字は書かず、学院の星だけ
    { const k = treads[3], q = quad([k.front(.4, .12), k.front(.6, .12), k.front(.6, .9), k.front(.4, .9)]); if (lod) { plate(c, q, g, { v: 3.400, lod, ink: S.line('metal') }); if (!S.pale) fill(c, E.starPath(...q(.5, .5), 1.800, 4, .34), at(g, .5)); } }
    if (S.hurt) M.crack(c, rng(G.seed, 713), ...post(-1)(.05, .42), ...post(-1)(.95, .54), 2.300, w); if (S.ice) M.frost(c, rng(G.seed, 714), treads.filter((_, i) => i % 2 === 0).map(k => [...k.front(0, 0), ...k.front(1, 0)]), treads.filter((_, i) => i % 2).map(k => [...k.front(0, 1), ...k.front(1, 1)]), .75); if (S.wet && lod) M.sheen(c, [[...post(-1)(.3, .2), 20, 1.100, 1.600], [...post(1)(.3, .5), 18, 1.100, 1.600], [...treads[2].top(.2, .5), 10, .9, .02]]);
    { const [x, y] = step(4); E.eyes(c, S, x, y - 1, { gap: 9, mouth: 7 }); }
  }
  // 支柱の表。木目は縦。真ん中はみがかれ、角は擦れている
  function upright(c, f, cols, R, S, s) {
    const a = f(0, .5), b = f(1, .5), v = s < 0 ? 3.100 : 2.700; fill(c, rim(f, 4), lin(c, a[0], a[1], b[0], b[1], [0, at(cols, v + .8)], [.4, at(cols, v)], [1, at(cols, v - 1.200)])); if (!S.lod) return; clip(c, rim(f, 4), () => { const n = S.fine ? 16 : 7; for (let i = 0; i < n; i++) { const u = R.in(.1, .92), v0 = R.in(0, .9), l = R.in(.05, .2); line(c, [f(u, v0), f(u + R.pm(.09), v0 + l * .5), f(u + R.pm(.05), v0 + l)], alpha(at(cols, i % 3 ? v - 1.600 : v + 1.500), .6), R.in(.5, .9), true); } if (S.fine) for (let i = 0; i < 2; i++) { const [x, y] = f(R.in(.3, .7), R.in(.2, .85)); el(c, x, y, 1.100, 2.200, alpha(at(cols, v - 1.800), .8)); el(c, x, y, .5, 1.100, at(cols, .5)); } line(c, [f(.08, 0), f(.08, 1)], alpha(at(cols, v + 1.900), .75), .9); });
  }
  // 上の端：書架の横木に掛ける鉤
  function cap(c, S, f, q, iron, s) { const { lod, lw } = S, [x, y] = f(.5, 0), ink = S.line('metal'), w = 5.600, band = quad([f(-.08, .012), f(1.080, .012), f(1.080, .055), f(-.08, .055)]), h = [[x + 1, y + 6, 1.700], [x + 1, y - 4, 1.700], [x + 2.500, y - 9.500, 1.650], [x + 7.500, y - 11, 1.500], [x + 10.500, y - 7, 1.300], [x + 10.200, y - 2, 1]]; const top = shape([[x - w * .5, y + .5], [x - w * .3, y - 2.300], [x + w * .5, y - 2.300], [x + w * .5 + 2.500, y - 1.500], [x + w * .5, y + .5]]); if (lw) stroke(c, top, S.line('wood'), lw * .8); fill(c, top, at(S('oak'), 3.500)); tube(c, E.spline(h, 4), iron, S, { v: 2.900, ink, lw: lw * .85 }); if (lw) stroke(c, rim(band), ink, lw * .75); const a = band(0, .5), b = band(1, .5); fill(c, rim(band), lin(c, ...a, ...b, at(iron, 4), at(iron, 2.800), at(iron, 1.500))); if (lod) { rivet(c, ...band(.3, .5), .7, iron); rivet(c, ...band(.72, .5), .7, iron); } void q; void s; }
  // 下の端：鉄の足と、床を傷つけないための革
  function shoe(c, S, f, q, iron, s) { const { lod, lw } = S, ink = S.line('metal'), st = S('strap'), b = quad([f(-.1, .93), f(1.100, .93), f(1.140, 1), f(-.14, 1)]), e = quad([f(-.14, .982), f(1.140, .982), f(1.180, 1.009), f(-.18, 1.009)]), d = quad([q(0, .93), q(1.150, .93), q(1.150, 1), q(0, 1)]); if (lw) { stroke(c, rim(d), ink, lw * .75); stroke(c, rim(b), ink, lw * .75); } fill(c, rim(d), at(iron, 1)); fill(c, rim(b), lin(c, ...b(0, .5), ...b(1, .5), at(iron, 4), at(iron, 2.700), at(iron, 1.500))); if (lw) stroke(c, rim(e), S.line('wood'), lw * .6); fill(c, rim(e), at(st, 2.400)); if (lod) { rivet(c, ...b(.28, .34), .75, iron); rivet(c, ...b(.72, .34), .75, iron); E.stitch(c, [e(.1, .45), e(.9, .45)], alpha(at(S('rope'), 3.500), .9), .6, 1.200, 1); } void s; }
  // 踏み板の上に立つ位置（下から i 段目）、手をかける位置、書架に触れる点
  const step = i => { const t = level(clamp(i, 0, STEPS - 1)); return [(X(-1, t) + X(1, t)) / 2, (Y(-1, t) + Y(1, t)) / 2]; };
  const anchors = () => ({ steps: Array.from({ length: STEPS }, (_, i) => step(i)), footL: [X(-1, 0), 0], footR: [X(1, 0), -3], hookL: [X(-1, 1) + 6, -H - 11], hookR: [X(1, 1) + 6, -H - 12], handL: [X(-1, .62), Y(-1, .62)], handR: [X(1, .62), Y(1, .62)], top: [8, -H - 12] });
  A.kinds.ladder = { id: 'ladder', name: 'はしご', set: 'e', crafted: true, size: [60, 200], shape: shapeOf, draw, anchors, box: G => G.box, seeds: [1, 2, 3, 4], slim: 54, steps: STEPS };
})(ObjectArt);
;

/* ==== object-art-phase3-0-e/art/candle.js ==== */
/* 新入生のためのろうそく。真鍮の手燭に立てた、星の印のある太いろうそく。
   ろうの垂れ方・傾き・高さが番号で変わる。炎は毎フレーム描き、番号ごとにゆれ方がずれるので、並べても揃わない。
   form:'used'  … 一度ともして消したあと。黒い芯と、くぼんだ口。out（消えてからの秒）を渡すと、煙が2.6秒だけ昇る
   form:'short' … 長くともして短くなった姿（談話室や物語の後半用） */
(A => {
  'use strict';
  const { rng, clamp, lerp, mix, alpha, pathOf, fill, stroke, clip, sliver, TAU, memo } = A, M = A.matter, { el, line, shape, at, lin, lathe, barrelLight, TILT } = M, E = A.soft, { tube, spline } = E;
  const { sin, cos, PI, max, min, abs, floor, pow, exp } = Math;
  const SEAT = -9, RAD = 7.200;
  const build = short => memo(seed => { const R = rng(seed, 721), n = floor(seed) - 1, h = short ? R.in(13, 17) : 29 + R.pm(3); return { seed, short, h, top: SEAT - h, lean: R.pm(.7), phase: R() * TAU, rate: R.in(.88, 1.140), drips: Array.from({ length: short ? 5 : 3 + n % 3 }, (_, i, a) => ({ x: lerp(-.92, .92, (i + .5) / 5) + R.pm(.12), l: R.in(.2, .74) * (i % 2 ? 1 : .62), w: R.in(1.150, 1.900) })), notch: R.in(-.6, .6), wick: R.pm(1.300), box: { x0: -28, x1: 33, y0: -76, y1: 9 } }; }), TALL = build(false), SHORT = build(true);
  const make = (seed, o = {}) => (String(o.form || '').split('+').includes('short') ? SHORT : TALL)(seed);
  const power = S => S.has('blaze') ? 3 : S.has('big') ? 2 : S.lit ? 1 : 0;
  function draw(c, G, o = {}) {
    const S = E.skin(o), used = S.form('used') || S.form('short') || S.lit, lit = S.lit, { lod, fine, lw } = S, g = S('brass'), wx = S('wax'), ink = S.ink('wax'), mi = S.line('metal'), R = rng(G.seed, 722), T = G.top;
    E.ground(c, S, 42, -.5, 0, 5);
    // 取っ手の輪と指かけ
    { const q = spline([[14, -4.500, 1.500], [20, -10, 1.500], [26, -8.500, 1.400], [26, -2.500, 1.300], [20, -.5, 1.300], [15, -2, 1.200]], 5); tube(c, q, g, S, { v: 2.900, ink: mi, lw: lw * .85 }); const p = shape([[18.500, -10.200], [27, -11.200], [28, -8.800], [19.500, -7.800]]); if (lw) stroke(c, p, mi, lw * .7); fill(c, p, lin(c, 18, -11, 28, -8, at(g, 4.700), at(g, 2.600))); }
    // 皿：外の縁、内のくぼみ、芯立て
    { const p = lathe([[-5.500, 18], [-3.200, 18.500], [-.6, 13], [.2, 12]]); if (lw) stroke(c, p, mi, lw); c.fillStyle = barrelLight(c, -18.500, 18.500, g, 'metal'); c.fill(p); el(c, 0, -5.500, 18, 18 * TILT, lin(c, -18, 0, 18, 0, at(g, 4.800), at(g, 3.800), at(g, 2.800))); el(c, 0, -5, 15.500, 15.500 * TILT, lin(c, -15, -8, 14, -2, at(g, 1.500), at(g, 2.500), at(g, 3.900))); if (used && lod) { const q = pathOf(k => { k.ellipse(-3, -4.200, 10.500, 2.300, 0, 0, TAU); }); fill(c, q, alpha(at(wx, 3.200), .95)); el(c, -5, -4.700, 5, .9, alpha(at(wx, 4.800), .9)); } }
    { const p = lathe([[SEAT - 2, 9], [SEAT + 1, 9.300], [-5, 8.200], [-3.800, 9.500]]); if (lw) stroke(c, p, mi, lw * .85); c.fillStyle = barrelLight(c, -9.500, 9.500, g, 'metal', .1); c.fill(p); el(c, 0, SEAT - 2, 9, 9 * TILT, at(g, 1.300)); if (lod) { c.strokeStyle = alpha(at(g, 5), .8); c.lineWidth = .7; c.beginPath(); c.ellipse(0, SEAT - 1.700, 8.800, 8.800 * TILT, 0, .2, PI - .4); c.stroke(); } }
    // ろうの胴。口は溶けて、片側が低い
    const ry = RAD * TILT, x0 = G.lean, lip = used ? 2.200 : .3, by = SEAT - 1, stem = pathOf(p => { p.moveTo(-RAD, by); p.lineTo(-RAD + x0 * .6 + .2, T + lip * (G.notch > 0 ? .2 : 1)); p.quadraticCurveTo(x0, T - ry * 1.900 + lip * .4, RAD + x0 - .2, T + lip * (G.notch > 0 ? 1 : .2)); p.lineTo(RAD, by); p.ellipse(0, by, RAD, ry, 0, 0, PI); p.closePath(); }); if (lw) stroke(c, stem, ink, lw);
    const gl = c.createLinearGradient(-RAD, 0, RAD, 0); [[0, 2.700], [.22, 4.500], [.5, 3.800], [.78, 2.600], [1, 1.700]].forEach(([k, v]) => gl.addColorStop(k, at(wx, v + (lit ? .3 : 0)))); c.fillStyle = gl; c.fill(stem);
    if (lit && !S.stone) clip(c, stem, () => { const k = c.createLinearGradient(0, T - 2, 0, T + 17); k.addColorStop(0, '#ffb24bd8'); k.addColorStop(.35, '#ffc86a80'); k.addColorStop(1, '#ffd98a00'); c.fillStyle = k; c.fillRect(-12, T - 4, 24, 24); }); // 炎に近い所は、ろうの中まで光がしみる
    // 学院の星の印。新入生に渡す印
    if (!G.short) { const y = T + G.h * .62, vv = S('velvet'), b = pathOf(p => { p.moveTo(-RAD + .1, y - 3.200); p.quadraticCurveTo(0, y - 3.200 + ry * 2, RAD - .1, y - 3.200); p.lineTo(RAD - .1, y + 3.200); p.quadraticCurveTo(0, y + 3.200 + ry * 2, -RAD + .1, y + 3.200); p.closePath(); }); fill(c, b, lin(c, -RAD, 0, RAD, 0, at(vv, 3.200), at(vv, 2.800), at(vv, 1.400))); if (lod) { const e = d => { line(c, [[-RAD + .3, y + d], [0, y + d + ry * 1], [RAD - .3, y + d]], alpha(at(g, 4), .95), .7, true); }; e(-3.200); e(3.200); fill(c, E.starPath(-.4, y + 1.700, 2.900, 5, .42), at(g, 4.300)); } }
    // 垂れたろう
    if (used) G.drips.forEach((d, i) => { const k = sqrtf(d.x), x = d.x * RAD * .96 + x0 * .5, a = T + 1 + (1 - k) * -.6 + k * ry * .8, l = (G.h - 3) * d.l, q = [[x, a - 1, d.w * 1.150], [x + .1, a + l * .5, d.w * .8], [x, a + l, d.w * 1.250]]; tube(c, spline(q, 4), wx, S, { v: 4 - d.x * 1.300 + (lit ? .2 : 0), ink: alpha(ink, .6), lw: lod ? 1.100 : 0 }); if (fine) el(c, x - d.w * .4, a + l - .3, .5, .8, at(wx, 5)); void i; });
    // 口：溶けたろうの池と芯
    { const y = T + lip * .55; el(c, x0, y, RAD - .8, ry + (used ? .5 : 0), used ? lin(c, x0 - 6, y, x0 + 6, y, at(wx, 4.700), at(wx, lit ? 4.600 : 3), at(wx, 2.500)) : at(wx, 4.600), lod ? alpha(ink, .5) : 0, .7); if (used && lod) el(c, x0 + .3, y + .3, RAD - 2.600, ry - .4, lit ? '#ffd98a' : alpha(at(wx, 2.300), .8)); const w = [[x0, y + .6], [x0 + G.wick * .5, y - 2.800], [x0 + G.wick, y - 5.500]]; line(c, w, lod ? ink : '#3a2430', used ? 2.300 : 2, true); line(c, w, used ? '#2a1a22' : at(S('cloth'), 3), used ? 1.500 : 1.200, true); if (lit) el(c, w[2][0], w[2][1], 1, 1.300, '#ff8a3a'); }
    E.eyes(c, S, 0, T + 9, { gap: 4.600, k: .74, mouth: 7.500 }); if (S.hurt) M.crack(c, rng(G.seed, 723), -6, T + 8, 6, T + 15, 1.500, wx); if (S.ice) M.frost(c, rng(G.seed, 724), [[-RAD, T + 1, RAD, T + 1], [-18, -6, 18, -6]], S.up ? [[-18, -3, 18, -3]] : [[-RAD, T + 6, RAD, T + 6]], .8); if (S.wet && lod) M.sheen(c, [[-3.500, T + 5, 11, 1, 1.570], [3, T + 9, 7, .8, 1.570], [-12, -3.200, 7, .8, .2]]); void R;
  }
  const sqrtf = x => Math.sqrt(max(0, 1 - x * x));
  /* 炎のゆらぎ。大きさの違う波を重ね、ときどき（番号ごとに違う時に）息をひそめる。
     lean＝かたむき、tall＝高さ、glow＝明るさ。光の計算と絵が同じ値を使う */
  const flicker = (G, t) => { const u = t * G.rate + G.phase * 3, dip = pow(max(0, sin(u * .61 + sin(u * .23) * 2)), 14); return { lean: sin(u * 1.900) * .5 + sin(u * 3.700 + 1) * .28 + dip * sin(u * 17) * .5, tall: 1 + sin(u * 2.600) * .045 + sin(u * 6.900 + 2) * .035 - dip * .16, glow: 1 + sin(u * 2.600) * .04 + sin(u * 7.300) * .03 - dip * .14 }; };
  const tip = G => [G.lean + G.wick, G.top - 4.700];
  function live(c, G, o = {}) {
    const S = E.skin(o), n = power(S), t = o.t || 0, [x, y] = tip(G);
    if (n) { const f = flicker(G, t), k = [0, 1, 1.420, 1.850][n], h = 15.500 * k * f.tall, w = 4.500 * (1 + (k - 1) * .75), b = f.lean * 2.700 * k, cold = S.stone, flame = (s, dy) => pathOf(p => { const W = w * s, H = h * s, yy = y + dy; p.moveTo(x, yy + 2.500 * s); p.bezierCurveTo(x - W * 1.250, yy + 1.500 * s, x - W * 1.050, yy - H * .38, x - W * .28 + b * .35, yy - H * .66); p.quadraticCurveTo(x + b * .7, yy - H * .84, x + b, yy - H); p.quadraticCurveTo(x + W * .5 + b * .5, yy - H * .68, x + W * .72 + b * .2, yy - H * .4); p.bezierCurveTo(x + W * 1.200, yy, x + W * 1.050, yy + 1.700 * s, x, yy + 2.500 * s); p.closePath(); });
      if (S.lod) { const g = c.createRadialGradient(x, y - h * .4, 1, x, y - h * .4, 19 * k); g.addColorStop(0, `rgba(255,214,110,${(.42 * f.glow).toFixed(3)})`); g.addColorStop(1, 'rgba(255,170,70,0)'); c.fillStyle = g; c.beginPath(); c.arc(x, y - h * .4, 19 * k, 0, TAU); c.fill(); }
      const a = flame(1, 0); if (S.lw) stroke(c, a, '#a23a24', S.lod ? 1.700 : 1.200); fill(c, a, lin(c, 0, y + 3, 0, y - h, [0, '#f0692c'], [.35, '#ff9a34'], [1, '#ffc04a'])); fill(c, flame(.72, .6), '#ffd45f'); fill(c, flame(.42, 1.100), '#fff9dc'); if (S.lod) { el(c, x, y + 1.700, w * .5, 1.500, '#6fa8e8aa'); if (n > 1) for (let i = 0; i < n; i++) { const q = (t * .8 + i / n + G.phase) % 1; el(c, x + b + sin(q * 7 + i * 2) * 3.500, y - h - q * 12, .9 * (1 - q), .9 * (1 - q), `rgba(255,190,90,${(1 - q).toFixed(2)})`); } } void cold; return; }
    // 消えた直後の煙。芯の赤い点が先に消え、細い筋がほどけていく
    const q = o.out; if (q == null || q > 2.600 || q < 0 || S.plain) return; if (q < .7) el(c, x, y - .3, 1.100, 1.300, `rgba(255,120,50,${(1 - q / .7).toFixed(3)})`); const a = min(1, q * 5) * pow(1 - q / 2.600, .8), rise = min(1, q / 1.100) * 25, off = max(0, q - .9) * 9; c.lineCap = 'round'; for (let i = 0; i < 9; i++) { const u0 = i / 9, u1 = (i + 1) / 9, P = u => [x + sin(u * 6.500 - q * 3 + G.phase) * u * 4.300, y - 1 - off - u * rise], A0 = a * (1 - u0 * .75) * .62; line(c, [P(u0), P((u0 + u1) / 2), P(u1)], `rgba(236,230,240,${A0.toFixed(3)})`, 1.100 + u0 * 2.900, true); }
  }
  // 光源。炎のゆらぎと同じ値で、明るさと広さがわずかに変わる
  const lights = (G, o = {}) => { const S = E.skin(o), n = power(S); if (!n) return []; const f = flicker(G, o.t || 0), [x, y] = tip(G), k = [0, 1, 1.300, 1.600][n]; return [{ x: x + f.lean, y: y - 7 * k, r: 66 * k * f.glow, col: '#ffb45c', al: .5 * f.glow, pool: 58 * k }]; };
  const anchors = G => ({ flame: tip(G), wick: [G.lean, G.top], handle: [26, -5.500], top: [0, G.top - 6], base: [0, -1] });
  A.kinds.candle = { id: 'candle', name: 'ろうそく', set: 'e', crafted: true, size: [36, 50], shape: make, draw, live, lights, anchors, flicker, box: G => G.box, seeds: [1, 2, 3, 4, 5, 6], states: { normal: '灯っていない', lit: '灯っている', 'lit+big': '火が大きい', 'lit+blaze': '火がとても大きい' } };
})(ObjectArt);
;

/* ==== object-art-phase3-0-e/art/link.js ==== */
/* 学院の道具（Phase 3.0-E）の受け渡し口。3.0-D の bank.js のあと、この工程の素材を全部読んだ最後に読み込む。
   ・resolve … 今回の種類だけ独自の対応表で処理し、ほかの種類は 3.0-D の resolve へそのまま渡す
   ・anchors … ひも・取っ手・手・光・水面など、動きや演出をつなぐ点
   ・touch   … 選びやすさの計算に渡す形（輪郭・透ける範囲・接地点・太らせる幅）
   ・toStage … 素材の座標を舞台の座標へ移す式（向き・大きさ・浮く高さ・傾き）
   ・FIT     … 推奨する配置倍率。縮尺の方針が変わったら、この表だけを直す */
(A => {
  'use strict';
  const K = A.kinds, { max, min, hypot, ceil, floor, abs, sin, cos, round } = Math, before = A.resolve;

  // ---- 状態の対応表 ----
  // [姿, 条件, 素材が引き受ける旗]。上から調べて最初の1つ。引き受けた旗は共通演出へ渡らない
  const PALE = ['pale', (s, e) => e.pale, []], STONE = ['stone', s => s.stone, ['stone']], BURNT = ['burnt', s => s.burnt, ['burnt']], ICE = ['ice', s => s.ice, ['ice', 'wet']], WARM = ['warm', s => s.fire, []], WET = ['wet', s => s.wet, []];
  const COMMON = [PALE, STONE, BURNT, ICE, WARM, WET];
  const LAMP = { skins: [PALE, STONE, BURNT, ICE, WET], add: [['lit', s => s.fire, ['fire']], ['dazzle', s => s.light > 1 && !s.fire, ['light']], ['shine', s => s.light === 1 && !s.fire, ['light']]] };
  // 命の目。共通演出の目は寸法の真ん中へ置かれ、細い物や顔のある物ではずれるので、場所は素材が決める
  const AWAKE = { add: [['awake', s => s.born, ['born']]] };
  const OWN = {
    kite: { skins: COMMON, ...AWAKE }, roofkite: { skins: COMMON, ...AWAKE }, basket: { skins: COMMON, ...AWAKE }, trunk: { skins: COMMON, ...AWAKE }, broom: { skins: COMMON, ...AWAKE }, ladder: { skins: COMMON, ...AWAKE },
    // 花は素材が描く。石や氷になっても、咲いていた形は残る
    flowerbed: { skins: [PALE, STONE, ['burnt', s => s.burnt, ['burnt', 'flower']], ICE, ['bloom', s => s.flower, ['flower']], WARM, WET], add: [['bloom', s => s.flower && !s.burnt && (s.stone || s.ice), ['flower']], ...AWAKE.add] },
    globe: { skins: COMMON, add: [['spin', s => s.move && !s.ice, ['move']], ...AWAKE.add] },
    // 骨には自分の目がある。共通演出の「目と口」は重ねない
    dragonbone: { skins: COMMON, add: [['life', s => s.life || s.born, ['born']]] },
    // 失うのは字だけ。本そのものは白くならない
    dict: { skins: [['blank', (s, e) => e.pale, []], ...COMMON.slice(1)], ...AWAKE },
    rlamp: LAMP, oldlamp: LAMP,
    // 水があるのが普通の姿。無くなると空。湯・氷・水は、どれも素材が描き切る
    bowl: { skins: [PALE, ['stone', s => s.stone, ['stone', 'wet']], ICE, ['boil', s => s.fire && s.wet, ['fire', 'wet']], ['empty', s => !s.wet, []], ['normal', s => s.wet, ['wet']]] },
    candle: { skins: [PALE, STONE, BURNT, ICE, WET], add: [['lit', s => s.fire, ['fire']], ['big', s => s.fire === 2, []], ['blaze', s => s.fire > 2, []], ...AWAKE.add] }
  };
  A.resolve = (kind, s = {}, extra = {}) => {
    const own = OWN[kind], T = K[kind]; if (!own || !T) return before(kind, s, extra);
    const rest = { ...s }, veil = { ...s }, state = [], cut = list => list.forEach(k => { delete rest[k]; delete veil[k]; }), hit = own.skins.find(r => r[1](s, extra));
    if (hit) { if (hit[0] !== 'normal') state.push(hit[0]); cut(hit[2]); delete veil[hit[0]]; }
    (own.add || []).forEach(r => { if (r[1](s, extra) && !state.includes(r[0])) { state.push(r[0]); cut(r[2]); } });
    if (s.hurt) { state.push('hurt'); cut(['hurt']); }
    return { state: state.join('+') || 'normal', up: !!s.up, rest, veil };
  };
  A.TAKES = OWN; // 検査と資料の作成に使う

  // ---- 推奨する配置倍率 ----
  /* k は人物100%（フィンの背丈183）の舞台での倍率。人物が大きい舞台では「背丈 / 183」を掛ける（A.fit）。
     例：145%（265）の教室では 1.448 倍、本編の現在の人物（274）では 1.497 倍 */
  A.BODY = 183;
  A.FIT = {
    kite: { k: .870, why: '背丈の4割。子どもが両腕で抱えて走れる' }, roofkite: { k: .870, why: '同じ凧' }, basket: { k: .770, why: '大人が片腕で提げ、荷車にも載る' }, trunk: { k: .800, why: 'ロッタの腰の高さ。両手で引く重さに見える' }, flowerbed: { k: .780, why: '縁はひざ下、花はもものあたり。人物の足もとを隠さない' },
    broom: { k: 1, why: '柄の先が生徒の肩' }, globe: { k: .720, why: '机に載せて両手で回せる' }, dragonbone: { k: .680, why: '「手のひら竜」。台ごと実験机の三分の一' }, dict: { k: 1.130, why: '大人ふたりでめくる幅。書見台の天板の七割' }, dictink: { k: 1.130, why: '大辞典と同じ' },
    rlamp: { k: .970, why: '開いた大辞典より、かさ一つぶん高い' }, oldlamp: { k: .970, why: '読書ランプと同じ' }, bowl: { k: 1, why: '両手で抱える鉢。人物の腰の高さまで届かない' }, ladder: { k: 1.170, why: '段の間がひざ下。上の鉤が書架の横木に届く' }, candle: { k: .730, why: '片手で持つ手燭。並べても人物の顔を隠さない' }
  };
  // 人物の背丈 tall に合わせた倍率。grown は巨大化・縮小の段数
  A.fit = (kind, tall = A.BODY, grown = 0) => (A.FIT[kind]?.k || 1) * tall / A.BODY * 1.460 ** grown;

  // ---- 座標 ----
  // place ＝ {x, y, k, flip, h（浮く高さ）, r（傾き）}。本編 drawEnt と同じく、傾きは登録寸法の中ほどを軸にする
  A.toStage = (kind, [x, y], p) => { const k = p.k || 1, m = -A.kinds[kind].size[1] * k / 2, X = x * k * (p.flip ? -1 : 1), Y = y * k, r = p.r || 0, dy = Y - m; return [p.x + X * cos(r) - dy * sin(r), p.y - (p.h || 0) + m + X * sin(r) + dy * cos(r)]; };
  A.fromStage = (kind, [sx, sy], p) => { const k = p.k || 1, m = -A.kinds[kind].size[1] * k / 2, r = -(p.r || 0), dx = sx - p.x, dy = sy - p.y + (p.h || 0) - m, X = dx * cos(r) - dy * sin(r), Y = dx * sin(r) + dy * cos(r) + m; return [X / k * (p.flip ? -1 : 1), Y / k]; };
  A.anchors = (kind, seed = 1, o = {}, p) => { const T = K[kind], q = T.anchors ? T.anchors(T.shape(seed, o), o) : {}; if (!p) return q; const go = v => typeof v[0] === 'number' ? A.toStage(kind, v, p) : v.map(go); return Object.fromEntries(Object.entries(q).map(([n, v]) => [n, go(v)])); };

  // ---- 選ぶための形 ----
  const made = new Map(), Q = 1.500;
  /* 描いた絵の不透明な所を外側からたどる。動く部分（回る球、目を覚ました骨格、凧の尾、炎）は t=0 の姿を含める。
     影と光のにじみは入らない */
  function trace(kind, seed, o) {
    const T = K[kind], G = T.shape(seed, o), b = T.reach && o.up ? T.reach : T.box(G), P = 8, w = ceil((b.x1 - b.x0 + P * 2) * Q), h = ceil((b.y1 - b.y0 + P * 2) * Q), cv = document.createElement('canvas'); cv.width = w; cv.height = h; const c = cv.getContext('2d', { willReadFrequently: true }), q = { ...o, lod: 1, t: 0, since: 3, calm: true, shadow: false, cache: false }; c.setTransform(Q, 0, 0, Q, (P - b.x0) * Q, (P - b.y0) * Q); T.draw(c, G, q); if (T.live) T.live(c, G, q);
    const d = c.getImageData(0, 0, w, h).data, clear = T.clear ? T.clear(G, q) : [], hole = clear.length ? new Path2D() : null; if (hole) { clear.forEach(([x, y], i) => i ? hole.lineTo(x, y) : hole.moveTo(x, y)); hole.closePath(); c.setTransform(1, 0, 0, 1, 0, 0); c.clearRect(0, 0, w, h); c.setTransform(Q, 0, 0, Q, (P - b.x0) * Q, (P - b.y0) * Q); c.fill(hole); const g = c.getImageData(0, 0, w, h).data; for (let i = 3; i < d.length; i += 4) if (g[i] > 128) d[i] = 255; } // 硝子の中も、鉢の一部として外形に含める
    const on = (x, y) => x >= 0 && y >= 0 && x < w && y < h && d[(y * w + x) * 4 + 3] > 120, mark = new Int32Array(w * h); let id = 0, best = 0, size = 0, start = null, x0 = w, x1 = 0, y0 = h, y1 = 0;
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { if (!on(x, y)) continue; x0 = min(x0, x); x1 = max(x1, x); y0 = min(y0, y); y1 = max(y1, y); if (mark[y * w + x]) continue; id++; let n = 0; const st = [y * w + x]; mark[st[0]] = id; while (st.length) { const i = st.pop(), X = i % w, Y = (i - X) / w; n++; for (const [a, e] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const u = X + a, v = Y + e; if (on(u, v) && !mark[v * w + u]) { mark[v * w + u] = id; st.push(v * w + u); } } } if (n > size) { size = n; best = id; start = [x, y]; } }
    const inside = (x, y) => x >= 0 && y >= 0 && x < w && y < h && mark[y * w + x] === best, D = [[1, 0], [1, 1], [0, 1], [-1, 1], [-1, 0], [-1, -1], [0, -1], [1, -1]], path = []; let [x, y] = start, dir = 0; for (let i = 0; i < 9000; i++) { path.push([x, y]); let k = 0; for (; k < 8; k++) { const n = (dir + 6 + k) % 8; if (inside(x + D[n][0], y + D[n][1])) { x += D[n][0]; y += D[n][1]; dir = n; break; } } if (k === 8 || (x === start[0] && y === start[1])) break; }
    const thin = (p, e) => { if (p.length < 3) return p; const a = p[0], z = p[p.length - 1], l = hypot(z[0] - a[0], z[1] - a[1]); let m = 0, at = 0; for (let i = 1; i < p.length - 1; i++) { const r = p[i], v = l ? abs((z[0] - a[0]) * (a[1] - r[1]) - (a[0] - r[0]) * (z[1] - a[1])) / l : hypot(r[0] - a[0], r[1] - a[1]); if (v > m) { m = v; at = i; } } return m > e ? [...thin(p.slice(0, at + 1), e).slice(0, -1), ...thin(p.slice(at), e)] : [a, z]; };
    const back = ([X, Y]) => [round((X + .5) / Q + b.x0 - P), round((Y + .5) / Q + b.y0 - P)]; cv.width = 0; let area = 0; const line = thin(path, 1.900).slice(0, -1).map(back); line.forEach((p, i) => { const n = line[(i + 1) % line.length]; area += p[0] * n[1] - n[0] * p[1]; });
    return { outline: line, clear, drawn: { x: back([x0, 0])[0], y: back([0, y0])[1], w: round((x1 - x0) / Q), h: round((y1 - y0) / Q) }, area: round(abs(area) / 2), ground: [0, 0], slim: T.slim || 0 };
  }
  // 戻り値の座標は素材の座標。place を渡すと、舞台の座標へ移した outline と clear を返す
  A.touch = (kind, seed = 1, o = {}, p) => { const key = [kind, seed, o.state || 'normal', o.form || '', o.up ? 1 : 0].join('|'); let q = made.get(key); if (!q) { if (made.size > 160) made.delete(made.keys().next().value); made.set(key, q = trace(kind, seed, o)); } if (!p) return q; const go = v => A.toStage(kind, v, p); return { ...q, outline: q.outline.map(go), clear: q.clear.map(go), ground: [p.x, p.y], k: p.k || 1 }; };
  const within = (q, x, y) => { let on = false; for (let i = 0, j = q.length - 1; i < q.length; j = i++) if ((q[i][1] > y) !== (q[j][1] > y) && x < (q[j][0] - q[i][0]) * (y - q[i][1]) / (q[j][1] - q[i][1]) + q[i][0]) on = !on; return on; };
  const away = (q, x, y) => { let m = 1e9; for (let i = 0, j = q.length - 1; i < q.length; j = i++) { const [ax, ay] = q[j], dx = q[i][0] - ax, dy = q[i][1] - ay, u = max(0, min(1, ((x - ax) * dx + (y - ay) * dy) / (dx * dx + dy * dy || 1))); m = min(m, hypot(x - ax - dx * u, y - ay - dy * u)); } return m; };
  /* 1点と1つの物の関係。'solid' ＝見えている物の上、'clear' ＝硝子ごし（奥に別の物があれば、奥を先に選ぶ）、
     'near' ＝外れているが指の太さの範囲（gap がその距離）、null ＝無関係 */
  A.touching = (q, x, y, finger = 14) => { if (within(q.outline, x, y)) return { how: q.clear.length > 2 && within(q.clear, x, y) ? 'clear' : 'solid', gap: 0 }; const d = away(q.outline, x, y), pad = max(finger, ((q.slim || 0) * (q.k || 1)) / 2 * .5); return d <= pad ? { how: 'near', gap: d } : null; };
  A.touch.clear = () => made.clear();
  A.releaseE = '3.0-E';
  A.SCHOOL = ['kite', 'basket', 'trunk', 'flowerbed', 'broom', 'globe', 'dragonbone', 'dict', 'rlamp', 'bowl', 'ladder', 'candle']; void floor;
})(ObjectArt);
;

/* ==== object-art-phase3-0-g/art/pumpkin.js ==== */
/* おばけカボチャ（Phase 3.0-G）。品評会で三年続けて一位の、ひとかかえもある実。顔は彫らない（本編の絵と説明に合わせる）。
   荷車のカボチャ（3.0-D）と同じ色の帯を使い、大きく見える絵なので形は専用にした。
   ・実は「経線の溝」で分けた房の集まり。少し見下ろして投影するので、奥の房とへたのくぼみも同じ式で決まる
   ・へた・葉・つる・花は別々に描く。焼けると葉が落ち、花が咲くとつるの先に開く */
(A => {
  'use strict';
  const { rng, lerp, mix, alpha, pathOf, fill, stroke, clip, sliver, TAU, memo } = A, M = A.matter, E = A.soft, { at, line, lin, el, shape, TILT } = M;
  const { sin, cos, PI, max, min, abs, pow } = Math, W = 62, H = 74, DROP = 8, N = 13;
  Object.assign(M.MAT, { flesh: ['#a8431f', '#dd7426', '#f9a03c', '#ffc465', '#ffe39a', '#fff6d2'], stalk: ['#2c3426', '#4c5a31', '#73803f', '#9ea955', '#c9cd80', '#ecebb8'] }); M.KIN.flesh = M.KIN.stalk = 'leaf';
  // 上のくぼみから底までの断面 [半径の割合, 高さの割合]。重みで下のほうが張り、底は平たい
  const PROF = [[.1, .85], [.2, .93], [.36, .985], [.54, .99], [.72, .93], [.87, .81], [.96, .64], [1, .45], [.985, .27], [.92, .12], [.8, .03], [.62, 0]];
  // 粗い断面をなめらかにつなぐ。輪郭が角ばらないように、3倍の細かさで持つ
  const FINE = PROF.slice(0, -1).flatMap((p, i) => [0, 1, 2].map(k => { const a = PROF[max(0, i - 1)], b = PROF[i + 1], d = PROF[min(PROF.length - 1, i + 2)], t = k / 3, f = n => .5 * (2 * p[n] + (b[n] - a[n]) * t + (2 * a[n] - 5 * p[n] + 4 * b[n] - d[n]) * t * t + (3 * p[n] - a[n] - 3 * b[n] + d[n]) * t * t * t); return [f(0), f(1)]; })).concat([PROF[PROF.length - 1]]);
  const hull = q => { const p = q.slice().sort((a, b) => a[0] - b[0] || a[1] - b[1]), half = l => { const o = []; for (const k of l) { while (o.length > 1) { const [a, b] = o.slice(-2); if ((b[0] - a[0]) * (k[1] - a[1]) - (b[1] - a[1]) * (k[0] - a[0]) > 0) break; o.pop(); } o.push(k); } return o.slice(0, -1); }; return [...half(p), ...half(p.reverse())]; };

  const shapeOf = memo(() => {
    const R = rng(7, 811), cut = []; let sum = 0; for (let i = 0; i < N; i++) { cut.push(sum); sum += R.in(.86, 1.16); } const grooves = cut.map(v => v / sum * TAU - PI + .12);
    // 経度 a、断面の位置 j の点。溝の所だけ半径がへこむ
    const spot = (a, [r, z], dent) => { const k = W * r * (1 - dent * .075) * (1 + .03 * sin(a + .8)); return [k * sin(a), -z * H * (1 + .03 * sin(a - .6)) + k * cos(a) * TILT - DROP]; };
    const ribs = grooves.map((a0, i) => { const a1 = i < N - 1 ? grooves[i + 1] : grooves[0] + TAU, q = []; for (let s = 0; s <= 12; s++) { const u = s / 12, d = pow(abs(u * 2 - 1), 2.6); FINE.forEach(p => q.push(spot(lerp(a0, a1, u), p, d))); } const h = hull(q), xs = h.map(p => p[0]); return { a: (a0 + a1) / 2, k: cos((a0 + a1) / 2), x: sin((a0 + a1) / 2), path: shape(h), x0: min(...xs), x1: max(...xs), edge: cos(a0), line: FINE.map(p => spot(a0, p, 1)), mid: u => PROF.map(p => spot(lerp(a0, a1, u), p, 0)) }; }).sort((a, b) => a.k - b.k);
    const dots = Array.from({ length: 74 }, () => { const a = R.pm(1.35), j = R.in(2, 9.4), i = j | 0, p = PROF[i], q = PROF[i + 1]; return [...spot(a, [lerp(p[0], q[0], j - i), lerp(p[1], q[1], j - i)], 0), R.in(.45, 1.25), cos(a)]; });
    return { seed: 1, ribs, dots, body: pathOf(p => ribs.forEach(r => p.addPath(r.path))), box: { x0: -86, x1: 78, y0: -114, y1: 19 } };
  });

  // 五つに裂けた葉。根もとを原点、葉先を +x に置く
  const LOBES = [[0, 0], [-5, -8], [-3, -17], [8, -16], [14, -24], [23, -15], [38, -13], [33, -4], [45, 1], [33, 7], [37, 16], [22, 16], [12, 23], [7, 14], [-4, 14], [-4, 7]];
  const leafPath = pathOf(p => { const n = LOBES.length, m = i => [(LOBES[i][0] + LOBES[(i + 1) % n][0]) / 2, (LOBES[i][1] + LOBES[(i + 1) % n][1]) / 2]; p.moveTo(...m(n - 1)); LOBES.forEach((q, i) => { const e = m(i); p.quadraticCurveTo(q[0], q[1], e[0], e[1]); }); p.closePath(); });
  function leaf(c, S, x, y, r, k, v) {
    const g = S('leaf'), ink = S.line('leaf'); c.save(); c.translate(x, y); c.rotate(r); c.scale(k, k * .82); if (S.lod) { c.save(); c.translate(1, 3.4); fill(c, leafPath, alpha('#2a1022', .34)); c.restore(); } if (S.lw) stroke(c, leafPath, ink, S.lw / k); fill(c, leafPath, lin(c, -4, -18, 30, 18, at(g, v + 1.1), at(g, v + .2), at(g, v - .9)));
    if (S.lod) { clip(c, leafPath, () => { fill(c, shape([[-6, 2], [46, 1], [38, 24], [-6, 24]]), alpha(at(g, v - 1.3), .45)); }); [[[0, 1], [20, 0], [43, 1]], [[7, .6], [14, -9], [20, -14]], [[16, .4], [25, -7], [35, -11]], [[7, 1], [13, 9], [18, 15]], [[16, .8], [25, 8], [34, 13]]].forEach((q, i) => { line(c, q, at(g, v + 1.7), i ? .9 : 1.5, true); }); }
    c.restore();
  }
  // カボチャの花。星形に開いたらっぱ
  function flower(c, S, x, y, k, r) {
    const g = S('sun'), o = S('orange'), ink = S.lw ? S.line('leaf') : null, st = pathOf(p => { for (let i = 0; i < 5; i++) { const a = i / 5 * TAU - PI / 2, b = a + TAU / 10, d = a - TAU / 10; if (!i) p.moveTo(cos(d) * 8.8, sin(d) * 8.8); p.bezierCurveTo(cos(a - .5) * 12.6, sin(a - .5) * 12.6, cos(a - .16) * 13.4, sin(a - .16) * 13.4, cos(a) * 16, sin(a) * 16); p.bezierCurveTo(cos(a + .16) * 13.4, sin(a + .16) * 13.4, cos(a + .5) * 12.6, sin(a + .5) * 12.6, cos(b) * 8.8, sin(b) * 8.8); } p.closePath(); });
    c.save(); c.translate(x, y); c.rotate(r); c.scale(k, k * .86); if (S.lod) { c.save(); c.translate(1, 3); fill(c, st, alpha('#2a1022', .3)); c.restore(); } if (ink) stroke(c, st, ink, S.lw / k); const q = c.createRadialGradient(-2, -3, 1, 0, 0, 14); q.addColorStop(0, at(o, 1.7)); q.addColorStop(.34, at(o, 3.2)); q.addColorStop(.62, at(g, 3.3)); q.addColorStop(1, at(g, 4.5)); fill(c, st, q); if (S.lod) for (let i = 0; i < 5; i++) { const a = i / 5 * TAU - PI / 2; line(c, [[cos(a) * 4, sin(a) * 4], [cos(a) * 13, sin(a) * 13]], alpha(at(o, 1.8), .7), .8); } el(c, 0, 0, 3.5, 3.5, at(o, 1.4)); el(c, -.7, -.9, 2.1, 2, at(g, 4.4)); c.restore();
  }

  function draw(c, G, o = {}) {
    const S = E.skin(o), { lod, fine } = S, cols = S('pumpkin'), dry = S.stone || S.pale || S.burnt, rind = dry || S.ice ? S.line('leaf') : '#4a1a26';
    E.ground(c, S, 132, 1.5, 0, 9);
    if (S.lw) stroke(c, G.body, rind, S.lw * 1.05);
    G.ribs.forEach(r => {
      const v = 2.75 - r.x * 1.25 + max(0, r.k) * .32, g = c.createLinearGradient(r.x0, 0, r.x1, 0), lit = r.x > .55 ? .5 : .36; [[0, v - 1.15], [.1, v - .35], [lit, v + .75], [.72, v - .1], [.92, v - 1.05], [1, v - 1.6]].forEach(([u, q]) => g.addColorStop(u, at(cols, q))); c.fillStyle = r.k < 0 ? at(cols, v - .7) : g; c.fill(r.path);
      // 溝。上のくぼみから底へ、中ほどが太い
      { const q = r.edge > .02 ? r.line : r.line.slice(0, 9), n = q.length, slim = .4 + .6 * max(0, r.edge); c.fillStyle = alpha(at(cols, .15), r.edge > .02 ? .86 : .45); c.beginPath(); const wide = i => (.3 + 1.1 * sin(PI * min(1, (i + 1) / n))) * slim; // 横を向いた溝ほど細く、裏側はくぼみの中だけ
        q.forEach((p, i) => i ? c.lineTo(p[0] - wide(i), p[1]) : c.moveTo(p[0], p[1])); q.slice().reverse().forEach((p, i) => c.lineTo(p[0] + wide(n - 1 - i), p[1])); c.closePath(); c.fill(); }
      if (lod && r.k > .12 && !S.stone) { const m = r.mid(.3); c.fillStyle = alpha(at(cols, 5), r.x < .1 ? .62 : .26); c.beginPath(); sliver(c, m[3][0], m[3][1] + 2, m[5][0], m[5][1] + 5, 3.4 * r.k, 1); sliver(c, m[6][0], m[6][1] + 3, m[7][0], m[7][1] + 3, 1.9 * r.k, 1); c.fill(); }
    });
    if (lod) clip(c, G.body, () => {
      // 地面に向いた所の影と、石畳からの照り返し
      c.fillStyle = lin(c, 0, -46, 4, 8, alpha('#3a0f26', 0), alpha('#3a0f26', .12), alpha('#3a0f26', .52)); c.fillRect(-80, -50, 160, 70);
      if (!dry) { const k = c.createRadialGradient(-34, -17, 2, -34, -17, 21); k.addColorStop(0, alpha(at(cols, 5), .5)); k.addColorStop(1, alpha(at(cols, 5), 0)); c.fillStyle = k; c.fillRect(-60, -42, 52, 44); } // 畑で地面についていた所は、色がうすい
      if (fine) { c.fillStyle = alpha(at(cols, 4.9), .5); c.beginPath(); G.dots.forEach(([x, y, r]) => { c.moveTo(x + r, y); c.ellipse(x, y, r * .75, r, 0, 0, TAU); }); c.fill(); }
      c.fillStyle = alpha(at(cols, 4.2), .34); c.beginPath(); c.ellipse(46, -22, 26, 40, .2, -.5, 1.3); c.ellipse(41, -24, 26, 40, .2, 1.3, -.5, true); c.fill();
    });
    top(c, S, G);
    if (S.hurt) M.crack(c, rng(3, 812), 20, -74, 25, -22, 4, cols); // 割れた姿は craft が作る。ここは 3.0-F を読まないときの予備
    if (S.ice) { const caps = G.ribs.filter(r => r.k > .1).map(r => { const a = r.mid(.12)[3], b = r.mid(.88)[3]; return [a[0], a[1] + 1, b[0], b[1] + 1]; }); M.frost(c, rng(3, 813), caps, [], 1.15); }
    if (S.wet && lod) M.sheen(c, [[-39, -58, 15, 1.6, 1.8], [-12, -62, 18, 1.8], [19, -56, 14, 1.5], [44, -48, 13, 1.4, 1.3], [-24, -30, 9, 1.2], [6, -24, 10, 1.3]]);
    E.eyes(c, S, -1, -45, { k: 1.45, gap: 9.5, mouth: 10 });
  }
  // へた・葉・つる
  function top(c, S, G) {
    const s = S('stalk'), g = S('leaf'), ink = S.line('leaf'), bare = S.burnt, y = -76; el(c, 0, y + 1.5, 17, 4.6, alpha('#3a0f26', S.stone || S.pale ? .35 : .55));
    if (!bare) { E.cord(c, [[-3, y - 5], [-14, y - 17], [-28, y - 16], [-33, y - 5], [-26, y + 1], [-21, y - 5], [-25, y - 9]], 2, g, { ...S, lod: 0, line: S.line }, { lw: S.lw * .9, v: 2.6 }); }
    // 五つの足で実をつかむ、太いへた
    [[-13, 4, 4.2], [-7, 6.6, 4.6], [2, 7.6, 4.8], [10, 5.6, 4.4], [14, 1.6, 3.8]].forEach(([x, d, r]) => E.tube(c, E.spline([[x * .25, y - 6, r + 1], [x * .7, y - .5, r], [x, y + d, r * .35]], 4), s, S, { v: 2.1, ink }));
    const q = E.spline([[0, y + 1, 8.6], [1, y - 8, 6.6], [5, y - 16, 6], [13, y - 22, 6.6]], 5); E.tube(c, q, s, S, { v: 2.4, ink }); if (S.lod) [[-.45, 1], [.05, 1], [.5, .8]].forEach(([k, w]) => line(c, q.map((p, i) => { const a = q[max(0, i - 1)], b = q[min(q.length - 1, i + 1)], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; return [p[0] - (b[1] - a[1]) / l * p[2] * k * -1, p[1] - (b[0] - a[0]) / l * p[2] * k]; }), alpha(at(s, .4), .65), w));
    { const e = q[q.length - 1]; c.save(); c.translate(e[0] + 2.2, e[1] - 2.6); c.rotate(.75); el(c, 0, 0, 6.8, 3.6, at(S.burnt ? s : S('straw'), S.burnt ? 2.4 : 3.6), S.lw ? ink : null, S.lw * .8); if (S.lod) { el(c, 0, 0, 4, 2, null, alpha(at(s, 1.2), .7), .8); } c.restore(); }
    if (bare) { if (S.lod) E.tube(c, [[6, y - 4, 2.4], [18, y - 7, 1.8], [25, y - 1, .8]], s, S, { v: 1.6, ink }); return; } // 焼けると、葉は縮れて落ちる
    E.tube(c, E.spline([[5, y - 7, 2.2], [14, y - 13, 1.9], [23, y - 9, 1.6]], 4), g, S, { v: 2.4, ink }); leaf(c, S, 21, y - 10, .32, 1.02, 3);
    if (S.has('bloom')) { E.tube(c, E.spline([[-4, y - 4, 2], [-18, y - 4, 1.7], [-31, y + 5, 1.3]], 4), g, S, { v: 2.4, ink }); flower(c, S, -35, y + 8, 1.12, -.35); flower(c, S, -13, y - 13, .92, .2); flower(c, S, 33, y + 13, .95, .5); } void G;
  }
  const anchors = () => ({ top: [0, -84], stalk: [13, -98], eye: [-1, -45], center: [0, -42], left: [-61, -36], right: [61, -36] });
  A.parts.squashLeaf = leaf; A.parts.squashFlower = flower; // ほかの作物・畑の背景でも使える
  A.kinds.pumpkin = { id: 'pumpkin', name: 'おばけカボチャ', crafted: true, unique: true, size: [132, 104], shape: shapeOf, draw, anchors, box: G => G.box, seeds: [1], states: { normal: '通常', bloom: '花が咲いた' } };
  void mix;
})(ObjectArt);
;

/* ==== object-art-phase3-0-g/art/roofkite.js ==== */
/* 屋根の凧（Phase 3.0-G）。3.0-E の凧をそのまま使い、軒に引っかかった姿だけを専用に描く。
   ・引っかかった姿（form に snag）… 上半分が屋根、下半分が軒の下。糸は軒にからみ、尾は風がなくて垂れる。顔はしょんぼり
   ・浮いた姿（up）… 村の凧と同じ、空をおよぐ姿と寝顔。頼みごとが済んだと、絵だけで分かる
   ・地面に置く姿（form に land）… 村の凧の、地面に降りた姿
   軒そのものは背景の担当。糸のからむ高さは anchors の snag（足もとから上へ53）で渡す */
(A => {
  'use strict';
  const { alpha, pathOf, fill, stroke, lerp, TAU, memo } = A, M = A.matter, E = A.soft, { at, line, lin, el } = M, { sin, cos } = Math;
  const old = A.kinds.kite, bow = A.parts.kite.bow, HANG = { x: 4, y: -50, r: .5 }, SKY = { y: -47, r: .1 }, EAVE = -53;
  const put = ([x, y]) => [HANG.x + x * cos(HANG.r) - y * sin(HANG.r), HANG.y + x * sin(HANG.r) + y * cos(HANG.r)];
  const shapeOf = memo(() => ({ ...old.shape(1), box: { x0: -56, x1: 60, y0: -96, y1: 48 } })); // 物語に一つだけの凧なので、番号で変えない
  const snagged = o => /(^|\+)snag(\+|$)/.test(o.form || '');
  const TAIL = [[-19, -8], [-21.5, 3], [-18, 13], [-20.5, 25], [-18.5, 36]], BODY = pathOf(p => { [[0, -39], [36, 0], [0, 51], [-36, 0]].map(put).forEach(([x, y], i) => i ? p.lineTo(x, y) : p.moveTo(x, y)); p.closePath(); });

  function draw(c, G, o = {}) {
    if (!snagged(o)) return old.draw(c, G, o); const S = E.skin(o), rope = S('rope'), ink = S.line('wood');
    // 屋根と壁に落ちる影。軒より下は壁までの間があるぶん、離れて落ちる
    if (o.shadow !== false && S.role !== 'none') { c.save(); c.translate(3.5, 5); fill(c, BODY, alpha('#241c34', .3)); c.restore(); }
    // 尾：骨の先から、まっすぐ垂れる
    E.cord(c, TAIL, 1.5, rope, S, { lw: 1.7, v: 3.4 }); [['sun', 1, .5], ['blue', 2, -.42], ['red', 3.6, .55]].forEach(([k, u, a]) => { const i = u | 0, p = TAIL[i], q = TAIL[Math.min(TAIL.length - 1, i + 1)]; bow(c, S, lerp(p[0], q[0], u - i), lerp(p[1], q[1], u - i), a, .86, S(k)); });
    c.save(); c.translate(HANG.x, HANG.y); c.rotate(HANG.r - SKY.r); c.translate(0, -SKY.y); old.draw(c, G, { ...o, up: true, shadow: false }); c.restore();
    c.save(); c.translate(HANG.x, HANG.y); c.rotate(HANG.r); sulk(c, S, ink); c.restore();
    // 糸：左の結び目はぴんと張り、右はゆるんで顔の下をまわる。軒に三巻きからんで、余りが垂れる
    const l = put([-19, 1]), r = put([19, 1]), k = [-25, -57], wrap = [-46, EAVE], cord = (q, soft) => { line(c, q, alpha(ink, .8), 1.9, soft); line(c, q, at(rope, 4), .95, soft); }; cord([r, [12, -29], [-6, -30], [-18, -43], k], true); cord([l, k, [wrap[0] + 5, EAVE - 3]]);
    [l, r].forEach(p => el(c, p[0], p[1], 1.3, 1.3, at(rope, 2), ink, .6)); for (let i = 0; i < 3; i++) { const x = wrap[0] + 5 - i * 3.6, q = [[x + 1.4, EAVE - 7], [x + 2, EAVE - 2], [x - .4, EAVE + 5], [x - 2, EAVE + 6.4]]; line(c, q, ink, 3.2, true); line(c, q, at(rope, 3.7 - i * .3), 1.7, true); }
    cord([[wrap[0] - 4, EAVE + 5], [wrap[0] - 5, EAVE + 14], [wrap[0] - 1.5, EAVE + 22], [wrap[0] - 4, EAVE + 31], [wrap[0] - 1, EAVE + 34]], true); el(c, k[0], k[1], 1.8, 1.8, at(rope, 4), ink, .8);
  }
  // しょんぼりした顔。もとの顔の紙の上へ、同じ大きさの紙を描き直す
  function sulk(c, S, ink) {
    const pp = S('paper'), p = pathOf(q => q.ellipse(0, 4, 15, 9.6, 0, 0, TAU)); stroke(c, p, alpha(ink, .9), 1.5); fill(c, p, lin(c, -10, -4, 12, 13, at(pp, 5), at(pp, 4.3), at(pp, 3.5))); if (S.pale) return; const col = S.stone ? at(pp, 1) : ink, pen = (d, w) => { c.strokeStyle = col; c.lineWidth = w; c.lineCap = 'round'; c.beginPath(); d(); c.stroke(); };
    if (S.has('awake')) E.eyes(c, S, 0, 3, { k: .92, gap: 7.2 }); else [-1, 1].forEach(s => pen(() => { c.moveTo(s * 3, 3.4); c.quadraticCurveTo(s * 6.8, 7, s * 10.4, 5.6); }, 1.7));
    [-1, 1].forEach(s => pen(() => { c.moveTo(s * 4.2, -1.8); c.quadraticCurveTo(s * 7, -1.4, s * 9.4, .6); }, 1.1)); pen(() => { c.moveTo(-2.2, 10.4); c.quadraticCurveTo(0, 8, 2.2, 10.4); }, 1.3); if (S.lod && !S.plain) [-1, 1].forEach(s => el(c, s * 10.2, 8.2, 2.3, 1.3, S.ice ? '#9db9e6aa' : '#f3806f88'));
  }
  const anchors = (G, o = {}) => snagged(o) || !o.up && !/land/.test(o.form || '') ? { snag: [-46, EAVE], top: put([0, -36]), tail: put([0, 48]), left: put([-34, 0]), right: put([34, 0]), face: put([0, 4]), hold: put([-20, 10]) } : old.anchors(G, o);
  A.parts.roofkite = { put, HANG, EAVE, snagged };
  A.kinds.roofkite = { ...old, id: 'roofkite', name: '屋根の凧', unique: true, shape: shapeOf, draw, anchors, reach: { x0: -56, x1: 60, y0: -96, y1: 72 }, seeds: [1], states: { normal: '軒に引っかかる', up: '空' } };
  void sin;
})(ObjectArt);
;

/* ==== object-art-phase3-0-g/art/oldlamp.js ==== */
/* 古いランプ（Phase 3.0-G）。3.0-E の読書ランプの部品（くもった硝子と曇った金具）に、長いあいだ放っておかれた跡を足す。
   ・切れた鎖 … もとは天井から提げてあった。輪から垂れて床に落ちているので、輪郭だけで読書ランプと区別できる
   ・すす     … 硝子の上のほう。灯りがつくと、上が暗く下が明るく見える
   ・ほこりと緑青 … かさと台座の上の面
   傷は浅いへこみだけ。硝子のひびは、魔法のひびと読み違えるので入れない */
(A => {
  'use strict';
  const { rng, mix, alpha, pathOf, fill, stroke, clip, TAU, memo } = A, M = A.matter, E = A.soft, { at, line, lin, el, shape } = M, { sin, cos, PI, hypot, atan2 } = Math, old = A.kinds.oldlamp;
  const GLASS = shape([[-17.6, -44.6], [-15.2, -41.4], [5.5, -39.8], [18, -43.4], [14.6, -13], [-14.6, -13]]); // かさの縁より下だけ
  // 鎖の通り道。置いたときはかさをすべって床へ、浮いたときは輪からまっすぐ下がる
  const LAY = [[4.4, -76], [9, -68], [14, -57.5], [22.5, -47.5], [25.5, -36], [26, -22], [27, -8], [31, .5], [38, 3.2], [45, 1.4]], HANG = [[4.4, -76], [10, -69], [17, -59], [24, -50], [27, -39], [27.5, -26], [27, -13], [27.6, -1]];
  const steps = memo(up => { const q = E.spline((up ? HANG : LAY).map(p => [...p]), 12), out = [], gap = 4; let d = gap; for (let i = 1; i < q.length; i++) { const l = hypot(q[i][0] - q[i - 1][0], q[i][1] - q[i - 1][1]); d += l; if (d >= gap) { d -= gap; out.push([q[i][0], q[i][1], atan2(q[i][1] - q[i - 1][1], q[i][0] - q[i - 1][0])]); } } return out; });
  const aged = S => { const g = S('brass'); return S.plain ? g : g.map((h, i) => mix(h, ['#1f2430', '#38424a', '#5b6a68', '#86968a', '#b4bfa8', '#e0e4cc'][i], .5)); };
  function chain(c, S) {
    const g = aged(S), ink = S.line('metal'), q = steps(!!S.up), one = ([x, y, a], i) => { c.save(); c.translate(x, y); c.rotate(a); const flat = i % 2; if (flat) { if (S.lw) line(c, [[-2.1, 0], [2.1, 0]], ink, 1.4 + S.lw * .62); line(c, [[-2.1, 0], [2.1, 0]], at(g, 1.9), 1.4); if (S.lod) line(c, [[-1.7, -.3], [1.7, -.3]], at(g, 3.7), .5); } else { const p = pathOf(k => k.ellipse(0, 0, 2.9, 1.9, 0, 0, TAU)); if (S.lw) stroke(c, p, ink, 1.2 + S.lw * .62); stroke(c, p, at(g, 2.5), 1.2); if (S.lod) { c.strokeStyle = at(g, 4.4); c.lineWidth = .5; c.beginPath(); c.ellipse(0, -.2, 2.9, 1.9, 0, PI * 1.05, PI * 1.6); c.stroke(); } } c.restore(); };
    if (S.ground) q.filter(p => p[1] > -3).forEach(([x, y]) => el(c, x + .8, y + 2.4, 4.2, 1.5, '#1a10245a')); q.forEach((p, i) => { if (i % 2) one(p, i); }); q.forEach((p, i) => { if (!(i % 2)) one(p, i); });
    // 切れた端の輪。口が開いている
    { const [x, y, a] = q[q.length - 1]; c.save(); c.translate(x + cos(a) * 3.8, y + sin(a) * 3.8); c.rotate(a + .3); const p = pathOf(k => k.arc(0, 0, 2.3, .9, TAU - .5)); if (S.lw) stroke(c, p, ink, 1.3 + S.lw * .62); stroke(c, p, at(g, 2.7), 1.3); c.restore(); }
  }
  // 手前の硝子が一枚割れて抜ける。抜けた所はすすがないので、灯りなら明るく、消えていれば暗く見える
  const GAP = [[-11, -37], [-4.5, -38.8], [1.2, -36], [3, -29.5], [1.4, -23], [-1, -17.5], [-4.4, -21.5], [-9.2, -20], [-9.8, -26.5], [-12, -31]];
  function smash(c, S, on) {
    const gl = S('glass'), hole = shape(GAP), ink = S.stone ? S.line('metal') : '#1c2440'; fill(c, hole, S.stone ? '#3d3850' : on ? '#fffbe6' : '#0e1330');
    if (!S.stone) clip(c, hole, () => { const y = -30.5; if (on) { el(c, 0, y, 9, 9, S.lit ? '#ffb449' : '#ffffff'); if (S.lit) fill(c, shape([[0, -39], [3.8, -28], [0, -22], [-3.8, -28]]), '#ff7a2c'); else stroke(c, shape([[0, y - 8.6], [4.3, y - 1.5], [0, y + 7], [-4.3, y - 1.5]]), '#e7a53a', 1); } else { const q = S('crystal'); fill(c, shape([[0, y - 8.6], [4.3, y - 1.5], [0, y + 7], [-4.3, y - 1.5]]), at(q, 2.8)); fill(c, shape([[0, y - 8.6], [0, y + .4], [-4.3, y - 1.5]]), at(q, 4.3)); } });
    // 残った硝子のふち。左上は厚みが光り、まわりへひびが走る
    stroke(c, hole, ink, 1.5); if (S.lod) { line(c, [...GAP.slice(8), GAP[0], GAP[1], GAP[2]], S.stone ? at(gl, 3) : '#ffffff', .7); [[0, [-15.5, -40.5]], [2, [7, -39.6]], [3, [9.5, -31], [13.5, -33]], [5, [3.5, -14.4]], [7, [-11.6, -14.6]], [9, [-15.8, -28.5]]].forEach(([i, ...q]) => { line(c, [GAP[i], ...q], ink, 1); line(c, [GAP[i], ...q].map(([x, y]) => [x - .5, y - .4]), alpha('#ffffff', S.stone ? .25 : .7), .45); }); }
    if (S.up) return; [[[-27, 4], [-21, .6], [-19, 5.4], [-23, 7.2]], [[-14, 9.6], [-9, 6.6], [-7.6, 10.2]], [[12, 10], [17, 7.2], [19.4, 10.6], [15, 12]]].forEach((q, i) => { const p = shape(q); if (S.lw) stroke(c, p, ink, 1.5); fill(c, p, S.stone ? at(gl, 2.6 - i * .4) : at(gl, 4 - i * .5)); line(c, [q[0], q[1]], alpha('#ffffff', .8), .6); });
  }
  function draw(c, G, o = {}) {
    const S = E.skin(o), on = S.lit || S.shine || S.has('dazzle'), dust = S.plain || S.ice ? null : '#e9e2cf', R = rng(5, 821); old.draw(c, G, { ...o, state: String(o.state || 'normal').split('+').filter(k => k !== 'hurt').join('+') || 'normal' });
    // すす。硝子の上と角にたまる
    const bright = S.has('dazzle'), soft = S.stone || S.pale;
    clip(c, GLASS, () => { if (on && !bright && !soft) { c.fillStyle = alpha(S.lit ? '#d9701f' : '#e9a63a', S.lit ? .16 : .3); c.fillRect(-20, -47, 40, 36); } const soot = soft ? '#5c5870' : '#1b1420', k = bright ? .3 : on ? .62 : .46; // すすごしの灯りは、読書ランプより黄色い
      c.fillStyle = lin(c, 0, -46, 0, -21, alpha(soot, k), alpha(soot, k * .45), alpha(soot, 0)); c.fillRect(-20, -47, 40, 28); if (S.fine) [[-13, -40, 6, 7], [5, -42, 8, 6], [13, -36, 4, 7], [-4, -44, 6, 4]].forEach(([x, y, a, b]) => { const q = c.createRadialGradient(x, y, 0, x, y, a); q.addColorStop(0, alpha(soot, k * .55)); q.addColorStop(1, alpha(soot, 0)); c.save(); c.translate(x, y); c.scale(1, b / a); c.translate(-x, -y); c.fillStyle = q; c.fillRect(x - a, y - a, a * 2, a * 2); c.restore(); }); });
    if (S.lod) {
      // かさの浅いへこみ。左上が暗く、右下が明るいので、くぼんで見える
      { const g = aged(S); c.save(); c.translate(-7.5, -53.2); c.rotate(-.42); el(c, 0, 0, 4.2, 2.3, alpha(at(g, 1.2), .75)); el(c, .7, .7, 3.5, 1.7, at(g, 2.9)); el(c, 1.4, 1.3, 2, .7, alpha(at(g, 5), .8)); c.restore(); }
      if (dust) { c.fillStyle = alpha(dust, .5); const pile = (x0, x1, y0, y1, h) => { c.beginPath(); c.moveTo(x0, y0); c.quadraticCurveTo((x0 + x1) / 2, (y0 + y1) / 2 - h, x1, y1); c.quadraticCurveTo((x0 + x1) / 2, (y0 + y1) / 2 + h * .5, x0, y0); c.fill(); }; pile(-20, -6, -48.4, -47, 1.6); pile(6, 19, -47.2, -48.6, 1.5); pile(-13, -7, -7.2, -8.4, 1); pile(8, 15, -8, -6.6, 1); if (S.fine) { c.beginPath(); for (let i = 0; i < 26; i++) { const x = R.pm(17), y = i % 2 ? R.in(-57, -48.5) + Math.abs(x) * .2 : R.in(-6, -2); c.moveTo(x + .4, y); c.arc(x, y, R.in(.25, .55), 0, TAU); } c.fill(); } }
      // 緑青。金具の合わせ目と、裾のくぼみ
      if (!S.plain) { c.fillStyle = alpha(S.ice ? '#8fd0d8' : '#5fae97', .62); c.beginPath(); [[-15, -4.2, 3, 1.1], [-9, -1.8, 2, .8], [10, -3, 2.6, 1], [16, -4.6, 1.8, 1.1], [-5.6, -60.4, 1.6, 1], [4.8, -62, 1.1, 1.8], [-4, -70, .9, 1.5], [3, -11.8, 2, .7]].forEach(([x, y, a, b]) => { c.moveTo(x + a, y); c.ellipse(x, y, a, b, 0, 0, TAU); }); c.fill(); }
    }
    chain(c, S); if (S.hurt) smash(c, S, on);
  }
  const lights = (G, o) => old.lights(G, o).map(l => ({ ...l, r: l.r * .92, col: l.col === '#fff0bd' ? '#ffe6a4' : l.col, al: l.al * .72 })); // すすのぶん、読書ランプより少し赤く暗い
  A.kinds.oldlamp = { ...old, id: 'oldlamp', name: '古いランプ', unique: true, draw, lights, anchors: G => ({ ...old.anchors(G), chain: [44, 1] }), shape: memo(() => ({ ...old.shape(1), box: { x0: -32, x1: 55, y0: -84, y1: 14 } })), seeds: [1] };
})(ObjectArt);
;

/* ==== object-art-phase3-0-h/art/brush.js ==== */
/* 第一章の残り26件で共通に使う筆（Phase 3.0-H）。3.0-E の stuff.js のあとに読む。
   ・足りない材質の色（ほうろう・銅・焼いた肉・生地・カブ・光るきのこ など）を帯として足す。既存の帯は変えない
   ・form … 輪郭の線を引いてから塗る。どの素材も線の太さと色がそろう
   ・leafy … 葉を一枚。先のとがり、葉脈、裏表の明暗を持つ
   ・flame … 松明の大きな炎。ろうそくの炎と同じ色の順で、幅のある形 */
(A => {
  'use strict';
  const { rng, lerp, mix, alpha, pathOf, fill, stroke, clip, sliver, TAU } = A, M = A.matter, E = A.soft, { at, line, lin, el, shape } = M, { sin, cos, PI, max, min, hypot, pow } = Math;
  Object.assign(M.MAT, {
    steel:  ['#1d1b33', '#393a56', '#5e6683', '#8d9ab3', '#c4d0dc', '#f8fcff'],
    enamel: ['#152c4c', '#235578', '#3a86a4', '#69b6c5', '#aee1dd', '#f1fdf7'],
    copper: ['#3d192a', '#73332d', '#ae5937', '#dc894f', '#f8bc82', '#ffe9ca'],
    burlap: ['#472b32', '#7a523f', '#ac8150', '#d5ad6e', '#efd498', '#fff2cd'],
    dough:  ['#a97b62', '#d2a884', '#ebcda6', '#f8e4c5', '#fff4df', '#ffffff'],
    roast:  ['#43172a', '#7b3022', '#b45726', '#df8937', '#f8bd65', '#ffebb2'],
    soup:   ['#8b3b1c', '#c5641f', '#ed9130', '#ffb54c', '#ffd788', '#fff2ca'],
    turnip: ['#6b5478', '#a48ba6', '#d3c3cf', '#efe6e4', '#fdfaf1', '#ffffff'],
    beet:   ['#4a1641', '#82265e', '#b94580', '#e0719c', '#f6aabf', '#ffe2e6'],
    rose:   ['#74203f', '#ad3353', '#e2566a', '#ff8b8c', '#ffbfb4', '#fff0e6'],
    copper2:['#5a2430', '#8d4335', '#c26f42', '#eb9f62', '#ffd09a', '#fff0d4'],
    glowcap:['#0f3b5a', '#18697d', '#2a9f9a', '#66d3b6', '#b4f4d6', '#f4fff3'],
    dimcap: ['#34324e', '#52526f', '#787a93', '#a2a5b3', '#cccdd0', '#eeede7'],
    stem:   ['#5d4c62', '#94808c', '#c7b4ae', '#e7d9ca', '#f9f1e2', '#ffffff'],
    cactus: ['#10363f', '#1b574d', '#307d57', '#57a663', '#95cc81', '#dff0b4'],
    briar:  ['#1f1730', '#3a2646', '#5b3a54', '#765c4e', '#93894f', '#c0c070'],
    lichen: ['#4a5560', '#6f7c78', '#95a18c', '#bcc4a4', '#dde0c2', '#f6f5e2']
  });
  ['burlap', 'dough', 'roast', 'turnip'].forEach(k => { M.KIN[k] = 'wood'; }); ['beet', 'rose', 'glowcap', 'dimcap', 'stem', 'cactus', 'briar', 'lichen'].forEach(k => { M.KIN[k] = 'leaf'; }); ['steel', 'copper', 'enamel'].forEach(k => { M.KIN[k] = 'metal'; });

  // 輪郭を引いてから塗る。kin は線の色の系統
  const form = (c, S, p, f, kin = 'wood', w = 1) => { if (S.lw) stroke(c, p, S.ink(kin), S.lw * w); fill(c, p, f); return p; };
  // 閉じた曲線・折れ線を、点の列から
  const soft = q => pathOf(p => A.smooth(p, q)), path = d => new Path2D(d);
  // 影を落とす。物どうしが重なる所に、少しずらして敷く
  const drop = (c, p, x = 1, y = 2, a = .34) => { c.save(); c.translate(x, y); fill(c, p, alpha('#1f1228', a)); c.restore(); };

  /* 葉。根もと(x,y)から a の向きへ長さ l。w＝幅の割合、bend＝先の垂れ、cols＝色の帯、v＝明るさ
     o.lobes … ふちの切れこみの数（0 なら なめらか）、o.fold … 中央で折れて片側が暗い */
  function leafy(c, S, x, y, a, l, w, bend, cols, v, o = {}) {
    const n = 8, up = [], dn = [], mid = [], ca = cos(a), sa = sin(a), side = ca >= 0 ? 1 : -1; for (let i = 0; i <= n; i++) { const u = i / n, k = bend * u * u, px = x + ca * l * u, py = y + sa * l * u + k, tx = ca * l, ty = sa * l + bend * 2 * u, h = hypot(tx, ty) || 1, nx = ty / h, ny = -tx / h, r = l * w * pow(sin(PI * pow(u, o.tip || .72)), .9) * (o.lobes && i && i < n ? 1 + .16 * (i % 2 ? 1 : -1) : 1); mid.push([px, py]); up.push([px + nx * r * side, py + ny * r * side]); dn.push([px - nx * r * side, py - ny * r * side]); }
    const p = pathOf(k => { k.moveTo(...up[0]); A.along(k, up); A.along(k, dn.slice().reverse()); k.closePath(); }); if (S.lw && o.ink !== 0) stroke(c, p, S.line('leaf'), S.lw * (o.ink || .85)); const m = mid[4], t = up[4], b = dn[4]; fill(c, p, lin(c, t[0], t[1], b[0], b[1], at(cols, v + .95), at(cols, v + .1), at(cols, v - .8))); if (!S.lod) return p;
    const lower = pathOf(k => { k.moveTo(...mid[0]); A.along(k, mid); A.along(k, dn.slice().reverse()); k.closePath(); }); fill(c, lower, alpha(at(cols, v - 1), .55)); line(c, mid.slice(0, n), alpha(at(cols, v + 1.8), .85), max(.6, l * .022), true);
    if (S.fine && l > 12) [[up, .7, 1.6], [dn, .5, .7]].forEach(([s, al, d]) => { /* 葉脈。片側の5本を1回で引く（葉の多い物で、線を引く回数が1/5になる） */ c.strokeStyle = alpha(at(cols, v + d), al); c.lineWidth = .55; c.lineCap = 'round'; c.beginPath(); for (let i = 1; i < 6; i++) { const q = mid[i], z = s[min(n, Math.round(i + 1.5))]; c.moveTo(q[0], q[1]); c.lineTo(lerp(q[0], z[0], .78), lerp(q[1], z[1], .78)); } c.stroke(); }); void m; return p;
  }
  // 小さな丸い水滴
  const bead = (c, x, y, r) => { el(c, x, y + .5, r * 1.15, r * 1.25, '#2f7ba8'); el(c, x, y, r, r * 1.12, '#c4f1f8'); el(c, x - r * .3, y - r * .4, r * .36, r * .36, '#ffffff'); };
  // しめった面を下へ流れる筋。wet の仕上げ
  const runs = (c, list, a = .7) => { c.fillStyle = alpha('#eafcff', a); c.beginPath(); list.forEach(([x, y, l, w = 1]) => { sliver(c, x, y, x + .6, y + l, w); }); c.fill(); };

  /* 大きな炎。(x,y) は火もと、w 幅、h 高さ、f は {lean, tall, glow}。3枚の舌を重ね、奥ほど暗い */
  function flame(c, S, x, y, w, h, f, t = 0) {
    const tongue = (dx, k, hh, b, s) => pathOf(p => { const W = w * k * s, H0 = h * hh * f.tall * s, X = x + dx * w, Y = y + (1 - s) * 2; p.moveTo(X, Y + 3 * s); p.bezierCurveTo(X - W * 1.2, Y + 2, X - W * 1.05, Y - H0 * .34, X - W * .42 + b * .3, Y - H0 * .6); p.quadraticCurveTo(X - W * .1 + b * .6, Y - H0 * .8, X + b, Y - H0); p.quadraticCurveTo(X + W * .62 + b * .5, Y - H0 * .7, X + W * .8 + b * .2, Y - H0 * .42); p.bezierCurveTo(X + W * 1.2, Y - H0 * .04, X + W, Y + 2, X, Y + 3 * s); p.closePath(); });
    const b = f.lean * w * .55, L = [[-.42, .52, .66, b - 3 + sin(t * 5.3) * 1.6, 1], [.44, .5, .58, b + 3 + sin(t * 4.7 + 2) * 1.6, 1], [0, .74, 1, b, 1]]; if (S.lod) { const g = c.createRadialGradient(x, y - h * .4, 2, x, y - h * .4, h * 1.05); g.addColorStop(0, `rgba(255,206,104,${(.4 * f.glow).toFixed(3)})`); g.addColorStop(1, 'rgba(255,160,70,0)'); c.fillStyle = g; c.beginPath(); c.arc(x, y - h * .4, h * 1.05, 0, TAU); c.fill(); }
    if (S.lw) L.forEach(q => stroke(c, tongue(...q), '#9c3423', 1.8)); L.forEach(q => fill(c, tongue(...q), lin(c, 0, y + 3, 0, y - h * q[2], [0, '#e95a28'], [.35, '#ff8f30'], [1, '#ffb842']))); L.forEach(q => fill(c, tongue(q[0] * .8, q[1], q[2] * .92, q[3], .66), '#ffd25a')); fill(c, tongue(0, .74, .9, b * .8, .4), '#fffbe0');
  }
  // 眠っている顔。命が宿ると E.eyes の開いた目に替わる。弧の目と、小さな口
  function doze(c, S, x, y, o = {}) {
    if (S.has('awake') || S.burnt) return; const { gap = 7, k = 1, mouth = 7, droop = 0, col, blush = 1 } = o, ink = S.stone || S.pale ? at(S('stone'), .9) : col || '#6b3140'; c.save(); c.translate(x, y); c.lineCap = 'round'; c.strokeStyle = ink; c.lineWidth = 1.5 * k; c.beginPath(); [-1, 1].forEach(s => { c.moveTo((s * gap - 2.9 * k), droop * (s < 0 ? 1 : -.2)); c.quadraticCurveTo(s * gap, 2.7 * k, s * gap + 2.9 * k, droop * (s > 0 ? 1 : -.2)); }); c.moveTo(-2.3 * k, mouth + (droop ? .8 : 0)); c.quadraticCurveTo(0, mouth + (droop ? -1.6 : 2.4) * k, 2.3 * k, mouth + (droop ? .8 : 0)); c.stroke(); if (blush && S.lod && !S.plain && !S.ice) [-1, 1].forEach(s => el(c, s * (gap + 4.2 * k), mouth * .52, 2.9 * k, 1.7 * k, '#ff7f7a66')); c.restore();
  }
  /* 絵を割れ口の線で左右に分け、片側をずらして、間に中身を見せる。paint は割れていない姿を描く関数
     o: {line 上から下の点の列, move [dx,dy,角度,px,py], core 中身の帯, wide 断面の幅(u)=>px, dir 断面が伸びる向き} */
  function split(c, S, R, paint, o) {
    const K = A.broken, mv = K.turn(...o.move), moved = o.line.map(p => K.to(mv, p)), core = S.stone ? K.CORE.rock : S.burnt ? ['#1a1218', '#3a2a30', '#6a4a44', '#a87a5c', '#d8a878'] : o.core, L = o.line, back = shape([...L, ...moved.slice().reverse()]); if (o.gap !== 0) fill(c, back, S.stone ? '#3d3850' : o.dark || '#2a1822'); K.cleave(c, paint, L, mv); c.save(); c.clip(o.within ? o.within(mv) : new Path2D('M-500-500H500V500H-500Z')); [[L, o.wide, 1], [moved, o.wide2, -1]].forEach(([q, w, d]) => { if (!w) return; const inn = K.face(c, R, q, w, d, core, d > 0 ? 3.3 : 2.4); if (S.lw) line(c, q, S.line('wood'), 1, false); void inn; }); c.restore();
  }
  A.brush = { form, soft, path, drop, leafy, bead, runs, flame, doze, split }; void mix; void clip; void shape; void rng; void E;
})(ObjectArt);
;

/* ==== object-art-phase3-0-h/art/box.js ==== */
/* 宝箱（Phase 3.0-H）。いばらの奥に、ずっと置かれていた箱。かぎは かかっていない。
   ・箱もふたも同じ立体の式（camera）で投影するので、開いたふたの厚みと向きが胴とずれない
   ・掛け金は外れて垂れている。「開けられる」と形で分かる
   ・state に open … ふたが開いた姿。中身は開けたときに受け取るので、張り布だけが見える。光の演出は共通の担当 */
(A => {
  'use strict';
  const { rng, lerp, alpha, pathOf, fill, stroke, clip, TAU, memo } = A, M = A.matter, E = A.soft, B = A.brush, { at, line, lin, el, shape, quad, part, plank, plate, rivet } = M, { sin, cos, PI } = Math;
  const X = 34.5, D = 16, HB = 30, RISE = 17, HINGE = 1.86, f = M.camera(-.3, -2, 0);
  // ふたの断面。a は手前の縁(0)から奥の縁(PI)まで。open はちょうつがいを軸に起こした角度
  const arch = (a, r, open) => { const z = D * cos(a) * r, y = HB + 1.5 + RISE * sin(a) * r; if (!open) return [y, z]; const dz = z + D, dy = y - HB - 1.5; return [HB + 1.5 + dz * sin(open) + dy * cos(open), -D + dz * cos(open) - dy * sin(open)]; };
  const strip = (a0, a1, x0, x1, r = 1, open = 0) => (u, v) => { const [y, z] = arch(lerp(a1, a0, v), r, open); return f(lerp(x0, x1, u), y, z); };
  const shapeOf = memo(() => ({ seed: 1, box: { x0: -54, x1: 52, y0: -86, y1: 17 } }));

  function body(c, S, G, open) {
    const o = S('oak'), R = rng(3, 901), ink = S.line('wood'), box = M.solid(f, -X, X, 0, HB, -D, D), out = pathOf(p => { [box.front, box.side, box.top].forEach(q => p.addPath(M.rim(q))); }); if (S.lw) stroke(c, out, ink, S.lw);
    [0, 1, 2].forEach(i => { const v = [0, .35, .68, 1]; plank(c, part(box.side, 0, 1, v[i], v[i + 1]), o, R, { v: 1.55 - i * .12, lod: S.lod }); plank(c, part(box.front, 0, 1, v[i], v[i + 1]), o, R, { v: 3 - i * .16, lod: S.lod, knot: .5 }); });
    // 中：張り布と、ふたの縁の内がわ
    if (open) { const inn = quad([f(-X + 3, HB, -D + 2.5), f(X - 3, HB, -D + 2.5), f(X - 3, HB, D - 2.5), f(-X + 3, HB, D - 2.5)]), v = S('velvet'); fill(c, M.rim(box.top), at(o, 4)); const p = M.rim(inn); clip(c, p, () => { const a = inn(0, 0), b = inn(0, 1); c.fillStyle = lin(c, 0, a[1], 0, b[1], at(v, 1.9), at(v, .9), at(v, .1)); c.fillRect(-60, -60, 120, 70); if (S.lod) { fill(c, shape([inn(.86, 0), inn(1, 0), inn(1, 1), inn(.93, 1)]), at(v, 2.4)); for (let i = 1; i < 6; i++) { const q = inn(i / 6, 0); line(c, [q, [q[0] + 1, q[1] + 6]], alpha(at(v, .2), .8), .9); el(c, q[0], q[1] + 3, .9, .9, at(v, 3.6)); } } }); stroke(c, p, alpha(ink, .8), 1); }
    if (S.hurt) smash(c, S, open); iron(c, S, box);
  }
  // こわれた前板。帯の間の一枚が折れて抜け、暗い中と張り布が見える。鍵は上の板に残る
  function smash(c, S, open) {
    const o = S('oak'), v = S('velvet'), ink = S.line('wood'), core = S.stone ? A.broken.CORE.rock : S.burnt ? ['#1a1218', '#3a2a30', '#6a4a44', '#a87a5c', '#d8a878'] : A.broken.CORE.wood, q = [[-12, 19.6], [12.4, 19.6], [10, 17.4], [14.6, 15.6], [11, 13.4], [15, 10.6], [15.2, 9.8], [9, 7.6], [13.4, 5.6], [8, 3.4], [11, .8], [3.4, .8], [5.2, 4], [1.6, 6.2], [4, 9.8], [-13.6, 9.8], [-9.4, 12.2], [-14.8, 14], [-10, 16.6]].map(([x, y]) => f(x, y, D)), p = shape(q); fill(c, p, S.stone ? '#3d3850' : '#1f1220'); clip(c, p, () => { fill(c, shape([f(-18, 0, D), f(18, 0, D), f(18, 9, D - 6), f(-18, 9, D - 6)]), at(v, 1.1)); if (S.lod) line(c, [f(-18, 9, D - 6), f(18, 9, D - 6)], at(v, 2.3), .9); }); line(c, [...q, q[0]], ink, 2.8); line(c, [...q, q[0]], at(core, 3.2), 1.5); if (S.lod) line(c, q.map(([x, y]) => [x - .4, y - .5]), at(core, 4), .6);
    if (S.up) return; [[[-25, 11, -13], [-9, 8.6, 0]], [[13, 10.4, 0], [30, 7.6, 0]]].forEach(([a, b], i) => { const w = 3.2, r = [[a[0], a[1] - w], [b[0] - 3, b[1] - w], [b[0], b[1] - 1.6], [b[0] - 2, b[1]], [b[0] + 1, b[1] + w * .5], [a[0] + 2, a[1] + w * .6], [a[0] - 1.6, a[1] - .6]], k = shape(r); el(c, (a[0] + b[0]) / 2 + 1, a[1] + 1.6, 10, 1.8, '#1f122844'); if (S.lw) stroke(c, k, ink, S.lw * .8); fill(c, k, at(o, 3.2 - i * .4)); line(c, [r[1], r[2], r[3], r[4]], at(core, 3.6), 1.2); if (S.lod) line(c, [[a[0] + 2, a[1] - 1.6], [b[0] - 5, b[1] - 1.8]], alpha(at(o, 1.4), .7), .7); }); void open;
  }
  // 鉄の帯と角金。胴の帯はふたの帯と同じ横の位置に来る
  function iron(c, S, box) {
    const g = S('iron'), rv = [[.5, .14], [.5, .86]], at0 = (x0, x1) => part(box.front, (x0 + X) / (2 * X), (x1 + X) / (2 * X), 0, 1), ink = alpha(S.line('metal'), .9); [[-22.5, -16.5], [16.5, 22.5]].forEach(([a, b]) => plate(c, at0(a, b), g, { v: 2.5, lod: S.lod, rivets: rv, ink })); plate(c, part(box.front, 0, .072, 0, 1), g, { v: 2.8, lod: S.lod, ink }); plate(c, part(box.front, .928, 1, 0, 1), g, { v: 2.1, lod: S.lod, ink }); plate(c, part(box.side, 0, .16, 0, 1), g, { v: 1.5, lod: S.lod, ink }); plate(c, part(box.side, .84, 1, 0, 1), g, { v: 1.2, lod: S.lod, ink });
    if (S.lod) [[.036, .2], [.036, .8], [.964, .2], [.964, .8]].forEach(q => rivet(c, ...box.front(...q), .95, g));
    // 横の取っ手
    const q = [[.3, .36], [.34, .62], [.66, .62], [.7, .36]].map(k => box.side(...k)); if (S.lw) line(c, q, S.line('metal'), 3.6, true); line(c, q, at(g, 2.3), 1.8, true); if (S.lod) line(c, q.map(([x, y]) => [x - .4, y - .5]), at(g, 4), .6, true);
  }
  // 錠前。開いているときも胴に残る
  function lock(c, S, open) {
    const g = S('brass'), mi = S.line('metal'), [x, y] = f(0, HB - 9, D), p = pathOf(k => { k.moveTo(x - 8, y - 7.5); k.lineTo(x + 8, y - 5.5); k.lineTo(x + 8, y + 3); k.quadraticCurveTo(x + 7, y + 10, x, y + 12.5); k.quadraticCurveTo(x - 7, y + 8, x - 8, y + 1.5); k.closePath(); }); B.drop(c, p, 1, 1.6, .5); B.form(c, S, p, lin(c, x - 8, y - 8, x + 8, y + 10, at(g, 4.9), at(g, 3.3), at(g, 1.9)), 'metal', .8); if (S.lod) { c.save(); c.translate(x, y + 1.5); c.scale(.78, .78); c.translate(-x, -y - 1.5); stroke(c, p, alpha(at(g, 1.5), .8), .8); c.restore(); }
    el(c, x, y, 2.1, 2.1, S.stone ? at(g, .4) : '#2a1420'); fill(c, shape([[x - 1, y + .5], [x + 1, y + .7], [x + 1.6, y + 6], [x - 1.6, y + 5.6]]), S.stone ? at(g, .4) : '#2a1420');
    if (!open) { const a = f(0, HB + 3, D), h = [[a[0] - 3.6, a[1] - 4], [a[0] + 3.6, a[1] - 3], [a[0] + 9.6, a[1] + 8.6], [a[0] + 5.4, a[1] + 11.8], [a[0] - .6, a[1] + 4]], q = shape(h); B.drop(c, q, 1.4, 2, .5); B.form(c, S, q, lin(c, a[0] - 4, a[1] - 4, a[0] + 9, a[1] + 11, at(g, 4.6), at(g, 2.9), at(g, 2)), 'metal', .75); el(c, a[0] + 5.6, a[1] + 7.6, 1.5, 1.5, alpha(at(g, .3), .9)); if (S.lod) el(c, a[0], a[1], 1, 1, at(g, 5)); } void mi; // 外れて斜めに垂れた掛け金
  }
  function lid(c, S) {
    const o = S('oak'), R = rng(5, 902), g = S('iron'), n = 5, end = PI * .57, ink = S.line('wood'), cap = shape([...Array.from({ length: 13 }, (_, i) => { const [y, z] = arch(PI * i / 12, 1); return f(X + 1, y, z); })]), all = pathOf(p => { p.addPath(cap); p.addPath(M.rim((u, v) => strip(0, end, -X - 1, X + 1)(v, u), 10)); }); const face = strip(0, end, -X - 1, X + 1), hull = pathOf(p => { const q = []; for (let i = 0; i <= 10; i++) q.push(face(0, 1 - i / 10)); for (let i = 0; i <= 10; i++) q.push(face(1, i / 10)); A.poly(p, q); }); if (S.lw) { stroke(c, cap, ink, S.lw); stroke(c, hull, ink, S.lw); } void all;
    fill(c, cap, at(o, 1.6)); if (S.lod) clip(c, cap, () => { for (let i = 1; i < 4; i++) { const a = f(X + 1, HB + 1.5 + i * 4.6, D), b = f(X + 1, HB + 1.5 + i * 4.6, -D); line(c, [a, b], alpha(at(o, .5), .8), .8); } });
    for (let i = n - 1; i >= 0; i--) { const a = end * i / n, b = end * (i + 1) / n, m = (a + b) / 2; plank(c, strip(a, b, -X - 1, X + 1), o, R, { v: Math.min(4.1, f.lit(0, sin(m), cos(m)) + .35), lod: S.lod, knot: .3, round: .25 }); }
    const band = (x0, x1, dv = 0) => { for (let i = n - 1; i >= 0; i--) { const a = end * i / n, b = end * (i + 1) / n, m = (a + b) / 2, q = strip(a, b, x0, x1, 1.02); fill(c, M.rim(q), at(g, f.lit(0, sin(m), cos(m)) * .72 + .7 + dv)); } const l = x => Array.from({ length: 9 }, (_, i) => strip(0, end, x, x, 1.02)(0, i / 8)); if (S.lw) { line(c, l(x0), alpha(S.line('metal'), .8), .9); line(c, l(x1), alpha(S.line('metal'), .8), .9); } if (S.lod) { line(c, l(x0 + 1), alpha(at(g, 4.6), .7), .6); [.12, .5, .88].forEach(v => rivet(c, ...strip(0, end, (x0 + x1) / 2, (x0 + x1) / 2, 1.02)(0, v), 1, g)); } };
    band(-22.5, -16.5); band(16.5, 22.5); band(-X - 1.4, -X + 4); band(X - 4, X + 1.4, -.4);
    // ふたの下の縁
    const e = quad([f(-X - 1.4, HB + 3.4, D + .6), f(X + 1.4, HB + 3.4, D + .6), f(X + 1.4, HB + .4, D + .6), f(-X - 1.4, HB + .4, D + .6)]); plate(c, e, g, { v: 2.3, lod: S.lod, ink: alpha(S.line('metal'), .9) });
  }
  function lidOpen(c, S) {
    const o = S('oak'), g = S('iron'), v = S('velvet'), ink = S.line('wood'), w = HINGE, cap = shape(Array.from({ length: 13 }, (_, i) => { const [y, z] = arch(PI * i / 12, 1, w); return f(X + 1, y, z); })), a = arch(PI, 1, w), b = arch(0, 1, w), face = quad([f(-X - 1, ...b), f(X + 1, ...b), f(X + 1, ...a), f(-X - 1, ...a)]), rim = M.rim(face); if (S.lw) { stroke(c, cap, ink, S.lw); stroke(c, rim, ink, S.lw); } fill(c, cap, at(o, 1.4)); fill(c, rim, lin(c, 0, face(0, 0)[1], 0, face(0, 1)[1], at(o, 4.2), at(o, 3)));
    // へこんだ内がわ。上の縁の影が落ちる
    const p = pathOf(k => { const q = [face(.055, .09), face(.945, .09), face(.945, .97), face(.055, .97)]; A.poly(k, q); }); fill(c, p, at(v, 1.7)); clip(c, p, () => { const y0 = face(.5, .05)[1], y1 = face(.5, 1)[1]; c.fillStyle = lin(c, 0, y0, 0, y1, at(v, .4), at(v, 1.5), at(v, 2.5), at(v, 1.6)); c.fillRect(-60, y0 - 8, 120, y1 - y0 + 16); if (S.lod) { for (let i = 0; i < 6; i++) for (let j = 0; j < 3; j++) { const q = face(.12 + i * .155 + (j % 2 ? .077 : 0), .28 + j * .24); if (q[0] > face(.94, .5)[0]) continue; el(c, q[0], q[1], 1, 1, at(v, 3.9)); line(c, [q, [q[0] + 4.6, q[1] + 6]], alpha(at(v, .3), .55), .8); line(c, [q, [q[0] - 4.6, q[1] + 6]], alpha(at(v, .3), .55), .8); } } }); stroke(c, p, alpha(ink, .7), 1);
    [[.2, .27], [.75, .82]].forEach(([u0, u1]) => plate(c, part(face, u0, u1, 0, .1), g, { v: 2.8, lod: S.lod, ink: alpha(S.line('metal'), .8) }));
  }
  // しめった森の地面に長く置かれた跡：左下の苔と、ふたに落ちた葉
  function aged(c, S, open) { if (S.burnt || S.stone || S.pale || !S.lod) return; const m = S('moss'), R = rng(9, 903); for (let i = 0; i < (S.fine ? 26 : 10); i++) { const u = R() * R() * 34, x = f(-X, 0, D)[0] + u, y = f(-X, 0, D)[1] - 1 - R() * R() * (9 - u * .2); el(c, x, y, R.in(1, 2.3), R.in(.8, 1.5), at(m, R.in(1.2, 3.9))); } if (!open) { const [y, z] = arch(PI * .34, 1.03), q = f(-9, y, z); B.leafy(c, S, q[0], q[1], -.25, 11, .26, 2.5, S('leaf'), 3, { ink: .6 }); } }
  function draw(c, G, o = {}) {
    const S = E.skin(o), open = S.has('open'); E.ground(c, S, 90, 1, 2, 9); if (open) lidOpen(c, S); body(c, S, G, open); if (!open) lid(c, S); lock(c, S, open); aged(c, S, open);
    if (S.wet && S.lod) M.sheen(c, open ? [[-30, -24, 12, 1.2, 1.5], [12, -20, 9, 1, 1.5]] : [[-26, -44, 18, 1.5, .08], [2, -46, 14, 1.3, .1], [-30, -22, 10, 1.1, 1.5], [12, -18, 9, 1, 1.5]]); E.eyes(c, S, -2, open ? -46 : -40, { gap: 10, k: open ? 1 : .8 });
  }
  const anchors = (G, o = {}) => ({ lid: /open/.test(o.state || '') ? f(0, ...arch(0, 1, HINGE)) : f(0, HB + 3, D), lock: f(0, HB - 9, D), inside: f(0, HB, 0), handle: f(X, 17, 0), top: f(0, HB + RISE, 0) });
  A.kinds.box = { id: 'box', name: '宝箱', crafted: true, unique: true, size: [80, 62], shape: shapeOf, draw, anchors, box: G => G.box, seeds: [1], states: { normal: '閉じている', open: '開いている' } }; void TAU;
})(ObjectArt);
;

/* ==== object-art-phase3-0-h/art/easel.js ==== */
/* 描きかけの絵（Phase 3.0-H）。海のむこうの、塔だらけの都。どの地図にもない。
   ・布の左上から描き進めた途中で、右下は下がきの線と生の布のまま。「描きかけ」が文字なしで分かる
   ・ぬれると絵の具が流れ、焦げると布の中ほどが抜けて、向こうの骨が見える
   ・画架は細い角材3本。脚の間と布の下は、選ぶ形でも本当のすき間になる */
(A => {
  'use strict';
  const { rng, lerp, mix, alpha, pathOf, fill, stroke, clip, TAU, memo } = A, M = A.matter, E = A.soft, B = A.brush, { at, line, lin, el, shape, quad, plank } = M, { sin, cos, PI } = Math;
  const X0 = -32, X1 = 32, Y0 = -93, Y1 = -39, TOWER = [[-29, 9, 5], [-23, 15, 6], [-17, 11, 4], [-12, 21, 6.4], [-5, 14, 5], [0, 26, 7.4], [8, 17, 5], [13, 23, 6], [20, 13, 5], [26, 18, 5.6]];
  const shapeOf = memo(() => ({ seed: 1, box: { x0: -43, x1: 55, y0: -116, y1: 16 } })), bar = (x0, y0, x1, y1, w) => { const l = Math.hypot(x1 - x0, y1 - y0), nx = (y1 - y0) / l * w / 2, ny = -(x1 - x0) / l * w / 2; return quad([[x0 + nx, y0 + ny], [x1 + nx, y1 + ny], [x1 - nx, y1 - ny], [x0 - nx, y0 - ny]]); };
  const stick = (c, S, R, x0, y0, x1, y1, w, v) => { const q = bar(x0, y0, x1, y1, w); if (S.lw) stroke(c, M.rim(q), S.line('wood'), S.lw * .95); plank(c, q, S('pine'), R, { v, lod: S.lod, knot: 0, round: .7 }); };
  function tower(c, S, [x, h, w], y, ink, done) { const s = S('stone'), r = S('blue'), wd = w * .5, top = y - h, body = shape([[x - wd, y], [x - wd * .86, top], [x + wd * .86, top], [x + wd, y]]), cap = shape([[x - wd * 1.15, top + .4], [x, top - w * 1.1], [x + wd * 1.15, top + .4]]); if (!done) { [body, cap].forEach(p => stroke(c, p, ink, .75)); line(c, [[x, top + 3], [x, top + 5]], ink, .8); return; } fill(c, body, lin(c, x - wd, 0, x + wd, 0, at(s, 4.9), at(s, 3.6), at(s, 2.3))); fill(c, cap, lin(c, x - wd, 0, x + wd, 0, at(r, 3.6), at(r, 2.2), at(r, 1))); if (S.lod) { c.fillStyle = S.plain ? at(s, 1) : '#ffe79a'; c.fillRect(x - .7, top + 2.6, 1.4, 2); if (h > 14) c.fillRect(x - .7, top + 8, 1.4, 2); } }
  function picture(c, S) {
    const pp = S('paper'), w = S('water'), sky = S('blue'), sun = S('sun'), rs = S('orange'), R = rng(4, 911), sea = -58, pen = S.plain ? at(pp, 1) : '#7d6a72', frame = shape([[X0, Y0], [X1, Y0], [X1, Y1], [X0, Y1]]);
    fill(c, frame, lin(c, X0, Y0, X1, Y1, at(pp, 4.8), at(pp, 4.1))); clip(c, frame, () => {
      // 下がき：右下に残る
      [[8, 17, 5], [13, 23, 6], [20, 13, 5], [26, 18, 5.6]].forEach(q => tower(c, S, q, sea + 3, pen, false)); line(c, [[4, sea + 4], [40, sea + 3]], pen, .8); [[10, -50, 9], [22, -46, 12], [12, -43, 7]].forEach(([x, y, l]) => line(c, [[x, y], [x + l * .5, y - 1.4], [x + l, y]], pen, .7, true));
      // 塗った所。右下の縁は、筆あとのままぎざぎざに終わる
      const done = pathOf(p => { p.moveTo(X0, Y0); p.lineTo(X1 - 3, Y0); [[29, -86], [24, -84], [27, -78], [18, -76], [21, -70], [12, -69], [15, -63], [6, -61], [9, -55], [1, -54], [4, -49], [-6, -47], [-3, -43], [-13, -42.5], [-11, Y1], [X0, Y1]].forEach(q => p.lineTo(...q)); p.closePath(); });
      clip(c, done, () => { c.fillStyle = lin(c, 0, Y0, 0, sea + 3, at(sky, 2.6), at(sky, 3.9), at(sun, 4.2), at(rs, 3.8)); c.fillRect(X0, Y0, 64, sea - Y0 + 4); if (S.lod) { for (let i = 0; i < 26; i++) { const x = R.in(X0, X1), y = R.in(Y0, sea), l = R.in(4, 10); line(c, [[x, y], [x + l, y - 1]], alpha(at(y > -72 ? sun : sky, R.in(3, 5)), .4), R.in(1, 2.4)); } el(c, -20, -80, 7, 2.4, alpha(at(pp, 5), .8)); el(c, -14, -82, 6, 2.6, alpha(at(pp, 5), .85)); el(c, 8, -87, 7, 2, alpha(at(pp, 5), .7)); } el(c, 13, -80, 3.6, 3.6, at(sun, 4.8)); 
        TOWER.forEach(q => tower(c, S, [q[0], q[1], q[2]], sea + 4, pen, true)); c.fillStyle = lin(c, 0, sea + 2, 0, Y1, at(w, 3.4), at(w, 2.3), at(w, 1.4)); c.fillRect(X0, sea + 2, 64, 24); if (S.lod) for (let i = 0; i < 20; i++) { const x = R.in(X0, 8), y = R.in(sea + 4, Y1 - 1); line(c, [[x, y], [x + R.in(3, 8), y]], alpha(at(w, i % 3 ? 4.2 : 1.2), .6), .8); } fill(c, shape([[-23, -47], [-15, -47], [-16.6, -44], [-21.6, -44]]), at(S('oak'), 1.4)); fill(c, shape([[-19, -48], [-19, -55], [-14, -48.6]]), at(pp, 4.8)); });
      if (S.lod) stroke(c, done, alpha(at(pp, 1.4), .28), 1);
      if (S.wet && !S.ice) { [[-26, -88, 13, '#3b80b6'], [-15, -66, 25, '#cf9a5a'], [-9, -84, 30, '#64b1d4'], [2, -64, 24, '#8a86a8'], [11, -78, 26, '#ffb48a'], [22, -86, 20, '#3b80b6'], [-28, -56, 15, '#1f4e7e']].forEach(([x, y, l, k]) => { c.strokeStyle = lin(c, 0, y, 0, y + l, alpha(k, .1), alpha(k, .95)); c.lineWidth = 2.6; c.lineCap = 'round'; c.beginPath(); c.moveTo(x, y); c.lineTo(x + .8, y + l); c.stroke(); el(c, x + .8, y + l, 1.9, 2.3, k); }); }
      if (S.lod) { c.fillStyle = lin(c, X0, 0, X1, 0, '#fff4d822', '#fff4d800', '#2a143026'); c.fillRect(X0, Y0, 64, 54); }
    }); return frame;
  }
  // 焦げて抜けた布。穴のふちが炭になり、うしろの骨が見える
  const BURN = shape([[-11, -81], [-7, -86], [-3, -83.6], [1, -89], [5, -85], [11, -86.6], [12, -80], [18, -77], [15.4, -71], [21, -66], [16, -61], [19.6, -54], [13, -52.4], [14, -46.6], [6, -48.600], [1, -43.8], [-3, -49], [-9.6, -47.6], [-9, -55], [-15.6, -58], [-12.4, -64], [-19, -69], [-13.4, -73]]);
  function canvas(c, S) {
    const p = shape([[X0 - 1, Y0 - 1], [X1 + 1, Y0 - 1], [X1 + 1, Y1 + 1], [X0 - 1, Y1 + 1]]), pp = S('paper'), side = shape([[X1 + 1, Y0 - 1], [X1 + 3.4, Y0 + .6], [X1 + 3.4, Y1 + 2], [X1 + 1, Y1 + 1]]); if (S.burnt) { c.save(); c.beginPath(); c.rect(-60, -120, 120, 130); const cut = pathOf(k => { k.rect(-60, -120, 120, 130); k.addPath(BURN); }); c.clip(cut, 'evenodd'); } if (S.lw) { stroke(c, side, S.ink('paper'), S.lw); stroke(c, p, S.ink('paper'), S.lw); } fill(c, side, at(pp, 1.9)); fill(c, p, at(pp, 4.4)); picture(c, S); if (S.lod) for (let y = Y0 + 4; y < Y1; y += 8) el(c, X1 + 2.3, y, .6, .6, at(S('brass'), 3)); if (S.burnt) { c.restore(); stroke(c, BURN, '#0d0912', 3.6); } }
  function draw(c, G, o = {}) {
    const S = E.skin(o), R = rng(6, 912), p = S('pine'); E.ground(c, S, 74, 0, 0, 6);
    stick(c, S, R, 3, -92, 9, -5, 3.4, 1.4); // うしろの脚
    stick(c, S, R, 4, -103, 29.5, 1.5, 4.4, 2.6); stick(c, S, R, -4, -103, -29.5, 1.5, 4.4, 3.6); stick(c, S, R, -19, -27, 19, -27, 3.4, 2.8);
    if (!S.burnt || S.lod) canvas(c, S);
    // 受け皿と、上の押さえ
    const tray = quad([[-37, -38.6], [38, -38.6], [38, -33.6], [-37, -33.6]]), lip = quad([[-37, -40.6], [38, -40.6], [38, -38.4], [-37, -38.4]]); if (S.lw) stroke(c, pathOf(k => { k.addPath(M.rim(tray)); k.addPath(M.rim(lip)); }), S.line('wood'), S.lw); plank(c, lip, p, R, { v: 4.3, lod: 0 }); plank(c, tray, p, R, { v: 2.9, lod: S.lod });
    const cl = quad([[-6.5, -101], [6.5, -101], [6.5, -90], [-6.5, -90]]); if (S.lw) stroke(c, M.rim(cl), S.line('wood'), S.lw); plank(c, M.cross(cl), p, R, { v: 3.4, lod: S.lod, knot: 0 }); el(c, 0, -95.5, 2.2, 2.2, at(S('brass'), 3.4), S.line('metal'), .9); if (S.lod) el(c, -.6, -96.1, .8, .8, at(S('brass'), 5)); stick(c, S, R, 0, -111, 0, -100, 5, 3.4);
    // 置いたままの筆と、絵の具のしみ
    { const w = S('oak'), b = S('blue'), q = [[16, -42], [33, -44.6]]; if (S.lw) line(c, q, S.line('wood'), 3.2); line(c, q, at(w, 4), 1.7); line(c, [[15, -41.8], [10.6, -41.1]], S.line('metal'), 3.6); line(c, [[15, -41.8], [12.8, -41.5]], at(S('brass'), 3.8), 2.2); line(c, [[12.4, -41.4], [9.4, -41]], at(b, 2.8), 2.3); if (S.fine && !S.plain) [[-29, -36.6, 2.6, '#3b80b6'], [-22, -35.7, 1.8, '#ffb48a'], [-16, -36.8, 2.2, '#ffd766'], [-8, -36, 1.5, '#cf483d']].forEach(([x, y, r, k]) => { el(c, x, y, r, r * .55, S.ice ? mix(k, '#d4f3f8', .5) : k); el(c, x - r * .3, y - r * .2, r * .3, r * .16, '#ffffffa0'); }); }
    if (S.wet && S.lod) { M.sheen(c, [[-21, -34, 14, 1, 2.05], [23, -24, 12, 1, 1.35]]); [[-20, -31, 1.4], [6, -30, 1.7], [28, -31, 1.3]].forEach(q => B.bead(c, ...q)); }
    E.eyes(c, S, 0, -70, { gap: 9, k: 1.05, mouth: 11 }); void lerp; void sin; void cos; void PI; void TAU;
  }
  A.kinds.easel = { id: 'easel', name: '描きかけの絵', crafted: true, unique: true, size: [80, 104], shape: shapeOf, draw, anchors: () => ({ picture: [0, -66], tray: [0, -39], brush: [24, -43], top: [0, -110] }), box: G => G.box, seeds: [1], slim: 4, states: { normal: '描きかけ' } };
})(ObjectArt);
;

/* ==== object-art-phase3-0-h/art/plates.js ==== */
/* 古い表札（Phase 3.0-H）。消えた村の表札が、まとめて束ねてある。
   ・大きさ・木の色・角の形が違う五枚。別々の家から集めた物だと分かる
   ・字は、読める形では描かない。けずれた線の跡だけを残す（本編に村人の名は出てこない）
   ・麻ひもで十文字にしばり、押し花が一輪はさんである。だれかが大切にしまった束 */
(A => {
  'use strict';
  const { rng, alpha, pathOf, fill, stroke, clip, memo } = A, M = A.matter, E = A.soft, B = A.brush, { at, line, lin, el, shape, quad, plank, TILT } = M, { sin, cos } = Math;
  // [横, 縦, 半幅, 厚み, 傾き, 材, 明るさ, 角の形]。下から順に積む
  const LIST = [[1, -1, 30, 6.5, .01, 'grey', 2.5, 0], [-2, -7.6, 28, 6, -.035, 'oak', 2.6, 1], [2, -13.8, 29.5, 6.2, .045, 'pine', 2.5, 0], [-1, -20, 26, 6, -.03, 'grey', 3, 2], [1, -26, 28, 5.4, .06, 'oak', 3.2, 1]];
  const shapeOf = memo(() => ({ seed: 1, box: { x0: -42, x1: 42, y0: -53, y1: 15 } }));
  const DEEP = 10; // 板の奥行き（画面の縦）
  function slab(c, S, i) {
    const [x, y, w, h, r, mat, v, cut] = LIST[i], R = rng(i + 2, 921), g = S(mat), ink = S.line('wood'), top = i === LIST.length - 1; c.save(); c.translate(x, y); c.rotate(r); const front = quad([[-w, -h], [w, -h], [w, 0], [-w, 0]]), lid = quad([[-w + 3, -h - DEEP], [w - 1, -h - DEEP], [w, -h], [-w, -h]]), out = pathOf(p => { A.poly(p, [[-w + 3, -h - DEEP], [w - 1, -h - DEEP], [w, -h], [w, 0], [-w, 0], [-w, -h]]); });
    if (!top) { c.save(); c.translate(1, -2); fill(c, out, alpha('#1f1228', .001)); c.restore(); } if (S.lw) stroke(c, out, ink, S.lw); plank(c, lid, g, R, { v: v + .7, lod: S.lod, knot: .5 }); plank(c, front, g, R, { v: v - .4, lod: S.lod, knot: 0 });
    // 前の面に見える、けずれた字の跡
    if (S.lod) { const n = 3 + i % 2; for (let k = 0; k < n; k++) { const a = -w * .5 + k * w * .34 + R.pm(2), b = -h * .5; line(c, [[a - 3, b - 1.2], [a + 2.6, b - 1.6]], alpha(at(g, .4), .72), .8); if (k % 2) line(c, [[a, b - 2], [a - .6, b + 1.8]], alpha(at(g, .4), .6), .8); line(c, [[a - 2, b + 1.2], [a + 3, b + .8]], alpha(at(g, .4), .4), .7); } }
    if (cut === 1) [-1, 1].forEach(s => { el(c, s * (w - 3.4), -h * .5, 1.1, 1.1, at(g, .2)); if (S.lod) el(c, s * (w - 3.2), -h * .5 + .7, 1, .5, at(g, 4)); }); // 釘の抜けた穴
    if (top) face(c, S, w, h, g); c.restore();
  }
  // いちばん上の板。字のあった所が、うすくけずれている
  function face(c, S, w, h, g) { const y = -h - DEEP * .5; el(c, 0, y, w * .62, 3.3, alpha(at(g, 4.8), .5)); if (!S.lod) return; const p = alpha(at(g, .5), S.plain ? .4 : .62); [[-13, 1], [-3, .8], [7, .55]].forEach(([x, a]) => { c.save(); c.globalAlpha *= a; line(c, [[x - 4, y - 2.2], [x + 3.6, y - 2.6]], p, 1.1); line(c, [[x, y - 3.4], [x - .7, y + 2.6]], p, 1.1); line(c, [[x - 3.6, y + 2.4], [x + 3.8, y + 1.8]], p, 1); c.restore(); }); [[-16, y + .6], [2, y - .4], [11, y + 1]].forEach(([x, q]) => line(c, [[x, q], [x + 7, q - 1]], alpha(at(g, 5), .8), .8)); }
  function draw(c, G, o = {}) {
    const S = E.skin(o), rope = S('rope'), ink = S.line('wood'); E.ground(c, S, 66, 0, 1, 5); LIST.forEach((_, i) => slab(c, S, i));
    // ひも。横へまわる一本と、縦の二本。上で蝶むすび
    const cord = (q, w = 2.1) => { line(c, q.map(([x, y]) => [x + .8, y + 1.2]), alpha('#1f1228', .4), w + 1.2, true); E.cord(c, q, w, rope, S, { lw: 1.5, v: 3.7 }); };
    [[-15, .6], [16, -.4]].forEach(([x, d]) => cord([[x + d + 2, -41], [x + 1, -32], [x, -22], [x + d, -11], [x + .6, .4]])); cord([[-26, -36.5], [-10, -36], [8, -37], [28.6, -37]], 1.9); 
    [[-1, -.62], [1, .6]].forEach(([s, a]) => { const q = [[.4, -37], [s * 5.4, -44.6], [s * 12, -44], [s * 10.6, -38.6], [.4, -37]]; void a; cord(q, 1.7); }); cord([[-.4, -36.6], [-5, -31], [-4.4, -25.4]], 1.6); cord([[1, -36.6], [7, -32.4], [6.4, -27]], 1.6); el(c, .4, -37, 2.5, 2.2, at(rope, 3.8), ink, 1.1);
    // はさんだ押し花
    if (!S.burnt) { const st = [[17, -37.4], [23.6, -43], [29, -44.6]]; line(c, st, S.line('leaf'), 2.6, true); line(c, st, at(S('olive'), 3), 1.3, true); B.leafy(c, S, 22.6, -41.6, .3, 8, .24, 1.6, S('olive'), 3, { ink: .5 }); A.flower(c, 30, -45.4, 4.2, S.stone || S.pale ? 'stone' : 'sky', .3, .82, S.lod, S.line('leaf')); }
    if (S.wet && S.lod) { M.sheen(c, [[-24, -38, 13, 1, .03], [4, -35, 12, .9, .03], [-22, -10, 9, .9, .02]]); [[-20, 1, 1.2], [25, -1, 1.3]].forEach(q => B.bead(c, ...q)); } E.eyes(c, S, 0, -17, { gap: 9, k: .9 }); void sin; void cos; void TILT; void lin; void clip; void shape;
  }
  A.kinds.nameplate = { id: 'nameplate', name: '古い表札', crafted: true, unique: true, size: [64, 40], shape: shapeOf, draw, anchors: () => ({ knot: [0, -37], hold: [0, -44], center: [0, -20] }), box: G => G.box, seeds: [1], states: { normal: '束ねてある' } };
})(ObjectArt);
;

/* ==== object-art-phase3-0-h/art/scroll.js ==== */
/* 巻物（Phase 3.0-H）。書庫の床にほどけた巻物。ほとんど白い。
   ・字は左の端にだけ残り、右へ行くほどうすれて消える。「名を食べられた」書庫の様子を、紙そのもので見せる
   ・左右の軸から紙がたわんで広がる。端の木の玉と、切れた封ろうのひも */
(A => {
  'use strict';
  const { rng, lerp, alpha, pathOf, fill, stroke, clip, memo, TAU } = A, M = A.matter, E = A.soft, B = A.brush, { at, line, lin, el, shape } = M, { sin, PI } = Math;
  const L = -27, R0 = 27, shapeOf = memo(() => ({ seed: 1, box: { x0: -45, x1: 47, y0: -46, y1: 19 } }));
  // 紙の上の点。u 左から右、v 奥から手前。まん中が少し沈む
  const spot = (u, v) => [lerp(L + 3, R0 - 2, u) + (v - .5) * -5, lerp(-24, 1.5, v) + sin(u * PI) * 2.6 - (1 - v) * 1.2], sheet = pathOf(p => { for (let i = 0; i <= 10; i++) { const q = spot(i / 10, 0); i ? p.lineTo(...q) : p.moveTo(...q); } for (let i = 10; i >= 0; i--) p.lineTo(...spot(i / 10, 1)); p.closePath(); });
  // 巻いた紙の筒。x は中心、r は太さ、奥から手前へ斜めに置く
  function roll(c, S, x, r, side) {
    const pp = S('paper'), w = S('walnut'), g = S('brass'), ink = S.ink('paper'), a = [x + 3.6, -25 - r * .3], b = [x - 3.6, 2.6 - r * .3], dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy), nx = -dy / l * r, ny = dx / l * r;
    const knob = (q, s, k) => { const e = [q[0] + dx / l * s * 4.4, q[1] + dy / l * s * 4.4], t = [q[0] + dx / l * s * 7.6, q[1] + dy / l * s * 7.6]; line(c, [q, e], S.line('wood'), 5.6); line(c, [q, e], at(w, 2.4), 3.2); el(c, t[0], t[1], 3.5 * k, 3.3 * k, at(w, 2.8), S.lw ? S.line('wood') : null, S.lw * .8); if (S.lod) { el(c, t[0] - 1, t[1] - 1.1, 1.2, 1, at(w, 4.6)); el(c, e[0], e[1], 2.3, 2, at(g, 3.4)); } }; knob(a, -1, .92);
    const body = pathOf(p => { p.moveTo(a[0] + nx, a[1] + ny); p.lineTo(b[0] + nx, b[1] + ny); p.ellipse(b[0], b[1], r, r * .52, Math.atan2(ny, nx), 0, PI, true); p.lineTo(a[0] - nx, a[1] - ny); p.ellipse(a[0], a[1], r, r * .52, Math.atan2(ny, nx), PI, 0, true); p.closePath(); }); if (S.lw) stroke(c, body, ink, S.lw); fill(c, body, lin(c, x - r, -12 + ny * .2, x + r, -12, [0, at(pp, 3.4)], [.26, at(pp, 5)], [.6, at(pp, 3.9)], [1, at(pp, 1.8)]));
    if (S.lod) { clip(c, body, () => { for (let i = 0; i < 4; i++) { const k = -.5 + i * .4; line(c, [[a[0] + nx * k, a[1] + ny * k], [b[0] + nx * k, b[1] + ny * k]], alpha(at(pp, i % 2 ? 2 : 1.3), .5), .6); } }); }
    // 手前の端に見える渦
    c.save(); c.translate(b[0], b[1]); el(c, 0, 0, r, r * .62, at(pp, 3.4), S.lod ? alpha(ink, .8) : null, .9); if (S.lod) { c.strokeStyle = alpha(at(pp, 1), .8); c.lineWidth = .7; c.beginPath(); for (let i = 0; i <= 40; i++) { const t = i / 40 * TAU * 2.1, k = r * (1 - i / 48) * .9; const px = Math.cos(t) * k, py = Math.sin(t) * k * .62; i ? c.lineTo(px, py) : c.moveTo(px, py); } c.stroke(); } c.restore(); knob(b, 1, 1); void side;
  }
  function draw(c, G, o = {}) {
    const S = E.skin(o), pp = S('paper'), ink = S.ink('paper'), rnd = rng(3, 931); E.ground(c, S, 70, 0, 0, 7); { const q = pathOf(p => p.addPath(sheet)); if (!S.up && S.ground) B.drop(c, q, 1.5, 3, .3); }
    if (S.lw) stroke(c, sheet, ink, S.lw); fill(c, sheet, lin(c, L, 0, R0, 0, [0, at(pp, 2.6)], [.16, at(pp, 4)], [.42, at(pp, 4.9)], [.72, at(pp, 5)], [.93, at(pp, 4.1)], [1, at(pp, 2.4)]));
    clip(c, sheet, () => {
      if (S.lod) { // 残った字。行の頭だけが濃く、右へ消えていく
        const pen = S.plain ? at(pp, 1) : S.ice ? '#5f7ba6' : '#5b3b52'; for (let r = 0; r < 4; r++) { const v = .2 + r * .2, n = [6, 4, 5, 3][r]; for (let k = 0; k < n; k++) { const u = .1 + k * .085 + rnd.pm(.008), a = Math.max(0, .9 - k * .17 - r * .05), [x, y] = spot(u, v); if (a <= 0) continue; line(c, [[x - 1.6, y - 1], [x + 1.6, y - 1.2]], alpha(pen, a), .9); line(c, [[x + .2, y - 1.8], [x - .3, y + 1.3]], alpha(pen, a * .9), .85); if ((k + r) % 2) line(c, [[x - 1.4, y + 1.2], [x + 1.7, y + .9]], alpha(pen, a * .8), .8); } } 
        // 頭の飾り文字。一つだけ色が残る
        const [x, y] = spot(.115, .1); el(c, x, y + .4, 2.8, 2.1, S.plain ? at(pp, 2) : S.ice ? '#8fb4d8' : '#b5503f'); el(c, x - .4, y, 1, .8, at(S('sun'), 4)); [[.3, .1, .3, .95], [.62, .02, .63, .98]].forEach(q => line(c, [spot(q[0], q[1]), spot(q[2], q[3])], alpha(at(pp, 3), .7), .7)); line(c, [spot(.06, .93), spot(.5, .95), spot(.94, .93)], alpha(at(pp, 5), .9), .8, true); }
      if (S.wet && !S.ice) [[.3, .42, 9, 4], [.68, .66, 11, 4.6], [.52, .2, 6, 2.6]].forEach(([u, v, a, b]) => { const [x, y] = spot(u, v); el(c, x, y, a, b, alpha(at(pp, 1.5), .5)); el(c, x + .6, y + .5, a * .8, b * .74, alpha(at(pp, 3), .7)); });
      if (S.burnt) { c.fillStyle = lin(c, 6, 0, R0, 0, '#120d1800', '#120d18cc'); c.fillRect(0, -40, 40, 50); }
    });
    roll(c, S, L - 1, 6.4, -1); roll(c, S, R0 + 1.5, 4.6, 1);
    // 焦げた右下は、紙がちぎれて炭のふちが残る
    if (S.burnt && S.lod) { const q = [[10, 3.8], [12, -.6], [15.6, 1], [17, -4.6], [21, -2]]; line(c, q, '#0c0810', 2.6); line(c, q.map(([x, y]) => [x - .7, y - .8]), '#8d5a44', .7); }
    // ほどけたひもと、割れた封ろう
    { const v = S('velvet'), q = [[-31, 1], [-24, 6], [-14, 5.4], [-9, 8.6], [-1, 7]]; line(c, q, S.line('wood'), 3, true); line(c, q, at(v, 2.8), 1.6, true); el(c, -33, -3, 4.3, 3.9, at(v, 2.7), S.line('wood'), 1.3); if (S.lod) { el(c, -34, -4.1, 1.8, 1.2, at(v, 4.4)); fill(c, E.starPath(-32.8, -2.7, 2.4, 5, .45), at(v, 1.2)); } }
    if (S.wet && S.lod) [[8, -9, 1.5], [-9, -17, 1.2], [15, -18, 1.1]].forEach(q => B.bead(c, ...q)); E.eyes(c, S, 2, -13, { gap: 8, k: .86 }); void shape;
  }
  A.kinds.scroll = { id: 'scroll', name: '巻物', crafted: true, unique: true, size: [64, 34], shape: shapeOf, draw, anchors: () => ({ left: [-30, -12], right: [30, -12], center: [0, -10], seal: [-33, -3] }), box: G => G.box, seeds: [1], states: { normal: 'ほどけている' } };
})(ObjectArt);
;

/* ==== object-art-phase3-0-h/art/quill.js ==== */
/* 羽ペン（Phase 3.0-H）。青い硝子のインクびんに差した、大きな羽。
   ・羽は軸の左右で幅が違い、ふちに二か所の切れこみがある。細い軸だけになる根もとも、輪郭が切れない太さを保つ
   ・浮くと、羽だけがびんから抜けて上に立つ。軽い物（ふわふわ）だと、置いた姿との違いで分かる */
(A => {
  'use strict';
  const { rng, lerp, alpha, pathOf, fill, stroke, clip, sliver, memo } = A, M = A.matter, E = A.soft, B = A.brush, { at, line, lin, el, shape, lathe, barrelLight, hoop, TILT } = M, { sin, cos, PI, pow } = Math;
  const shapeOf = memo(() => ({ seed: 1, box: { x0: -27, x1: 43, y0: -103, y1: 14 } }));
  // 軸の曲線。t=0 がペン先、1 が羽の先
  const rib = t => [lerp(0, 27, t) + sin(t * PI) * -7, lerp(0, -70, t) - sin(t * PI * .9) * 3], CUT = [[-1, .46], [-1, .72], [1, .58], [1, .84]];
  const VANE = pathOf(p => { const q = s => Array.from({ length: 25 }, (_, i) => { const t = lerp(.27, 1, i / 24), a = rib(t - .01), b = rib(Math.min(1, t + .01)), l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, nx = -(b[1] - a[1]) / l, ny = (b[0] - a[0]) / l, u = (t - .27) / .73, w = (s < 0 ? 12.5 : 8) * pow(sin(PI * pow(u, .62)), .72) * (1 - CUT.filter(k => k[0] === s).reduce((n, k) => Math.max(n, .55 * Math.max(0, 1 - Math.abs(t - k[1]) / .025)), 0)), o = rib(t); return [o[0] - nx * s * w, o[1] - ny * s * w]; }); const L = q(-1), R = q(1).reverse(); [...L, ...R].forEach((k, i) => i ? p.lineTo(...k) : p.moveTo(...k)); p.closePath(); });
  function feather(c, S, x, y, r) {
    const w = S('white'), b = S('blue'), ink = S.ink('cloth'), g = S.burnt ? S('straw') : w; c.save(); c.translate(x, y); c.rotate(r); if (S.lw) stroke(c, VANE, ink, S.lw); fill(c, VANE, lin(c, 0, -10, 22, -78, [0, at(g, 4.6)], [.45, at(g, 4)], [.72, S.plain ? at(g, 2.7) : at(b, 3.6)], [1, S.plain ? at(g, 1.6) : at(b, 1.9)]));
    clip(c, VANE, () => { if (!S.lod) return; for (let i = 0; i < 26; i++) { const t = .28 + i * .028, o = rib(t), e = rib(Math.min(1, t + .1)); [[-1, 13], [1, 9]].forEach(([s, l]) => { const dx = e[0] - o[0], dy = e[1] - o[1], h = Math.hypot(dx, dy) || 1, nx = -dy / h * -s, ny = dx / h * -s; line(c, [o, [o[0] + nx * l + dx * .9, o[1] + ny * l + dy * .9]], alpha(S.plain ? at(g, 1.2) : t > .66 ? at(b, i % 2 ? 1.4 : 4.6) : at(w, i % 2 ? 2 : 5), .55), .7); }); } c.fillStyle = alpha('#3a2f66', .16); c.beginPath(); for (let i = 0; i <= 10; i++) { const o = rib(.27 + i * .073); i ? c.lineTo(...o) : c.moveTo(...o); } c.lineTo(50, -60); c.lineTo(20, 0); c.fill(); });
    const s = Array.from({ length: 12 }, (_, i) => rib(i / 11.5)); line(c, s.slice(0, 5), ink, 3.6, true); line(c, s, S.lod ? alpha(at(S('bone'), 1), .9) : ink, 1.9, true); line(c, s, at(S('bone'), 4.4), 1.2, true);
    // 根もとの綿羽と、削ったペン先
    if (S.lod) { c.strokeStyle = at(w, 4.8); c.lineWidth = 1; c.lineCap = 'round'; c.beginPath(); [[.24, -1, 5], [.27, 1, 4], [.3, -1, 6]].forEach(([t, k, l]) => { const q = rib(t); c.moveTo(...q); c.quadraticCurveTo(q[0] + k * l * .7, q[1] + 1, q[0] + k * l, q[1] - 2); }); c.stroke(); } fill(c, shape([[-1.4, -3], [1.5, -3.4], [-.6, 3.4]]), S.plain ? at(S('bone'), 1.6) : '#3a2a5c'); c.restore();
  }
  function bottle(c, S) {
    const gl = S('plum'), g = S('brass'), ink = S.line('glass'), p = pathOf(k => { k.moveTo(-11.5, -14); k.quadraticCurveTo(-14, -13, -14, -9); k.lineTo(-13, .6); k.quadraticCurveTo(-12, 3.4, 0, 3.6); k.quadraticCurveTo(12, 3.4, 13, .6); k.lineTo(14, -9); k.quadraticCurveTo(14, -13, 11.5, -14); k.quadraticCurveTo(7, -16, 6, -17.6); k.lineTo(-6, -17.6); k.quadraticCurveTo(-7, -16, -11.5, -14); k.closePath(); }); if (S.lw) stroke(c, p, ink, S.lw); fill(c, p, lin(c, -14, 0, 14, 0, [0, at(gl, 2.4)], [.2, at(gl, 3.5)], [.5, at(gl, 1.7)], [.85, at(gl, .7)], [1, at(gl, 2.6)]));
    if (S.lod) clip(c, p, () => { c.fillStyle = S.plain ? alpha(at(gl, 0), .5) : S.ice ? '#5b7fc0' : '#1d1238'; c.beginPath(); c.moveTo(-15, -7.4); c.quadraticCurveTo(0, -4.6, 15, -7.4); c.lineTo(15, 6); c.lineTo(-15, 6); c.fill(); line(c, [[-13, -7.2], [0, -5], [13, -7.2]], alpha(at(gl, 4.4), .7), .8, true); el(c, -8.6, -3.4, 1.4, 4.4, alpha('#ffffff', S.plain ? .3 : .75), 0, 0, .1); el(c, -9, -11, 2.6, 1, alpha('#ffffff', .7), 0, 0, -.4); fill(c, E.starPath(2, -2, 3.6, 5, .45), alpha(at(g, 4), .95)); });
    hoop(c, 0, -21, -17.6, 6.2, 6.6, g, { lod: S.lod, line: S.lw ? S.line('metal') : null, lw: S.lw * .75, shade: 0 }); el(c, 0, -21, 5.6, 5.6 * TILT, S.plain ? at(gl, .3) : '#1b1030', S.lod ? at(g, 4.6) : null, .8); void barrelLight; void lathe;
  }
  function draw(c, G, o = {}) {
    const S = E.skin(o); E.ground(c, S, 34, 2.4, 0, 4.4); const y = S.up ? -24 : -14, r = S.up ? -.2 : 0; if (S.up) { bottle(c, S); feather(c, S, 1, y, r); } else { feather(c, S, .6, y, r); bottle(c, S); const g = S('brass'), s = [.075, .1, .125, .15].map(t => [rib(t)[0] + .6, rib(t)[1] + y]); /* びんの口をかいたあと、口から上に出ている軸だけを重ね直す。切り抜きで分けると、紙の大きさしだいで縁の数画素が変わる */ line(c, s, S.ink('cloth'), 3.6, true); line(c, s, at(S('bone'), 4.4), 1.2, true); c.strokeStyle = at(g, 4.6); c.lineWidth = .9; c.beginPath(); c.ellipse(0, -21, 6, 6 * TILT, 0, .1, PI - .1); c.stroke(); }
    // 紙に散ったインク
    if (!S.plain && S.ground && S.lod) [[17, 3.6, 2.3], [21.5, 1.6, 1.1], [-17, 4.6, 1.4]].forEach(([x, q, a]) => el(c, x, q, a, a * .5, S.ice ? '#5b7fc0' : '#2a1a48'));
    if (S.wet && S.lod) { B.bead(c, 12, -46, 1.4); B.bead(c, 19, -62, 1.2); B.bead(c, 4, -30, 1.1); } E.eyes(c, S, 0, -5, { gap: 5.4, k: .66 }); void rng; void sliver;
  }
  A.kinds.feather = { id: 'feather', name: '羽ペン', crafted: true, unique: true, size: [40, 40], shape: shapeOf, draw, anchors: (G, o = {}) => ({ hold: o.up ? [2, -40] : [2, -29], tip: o.up ? [1, -22] : [0, -12], plume: [18, -64], ink: [0, -20] }), box: G => G.box, seeds: [1], slim: 6, states: { normal: 'びんに差してある' } };
})(ObjectArt);
;

/* ==== object-art-phase3-0-h/art/torch.js ==== */
/* 壁の松明（Phase 3.0-H）。ほこりをかぶった、眠る書庫の松明。
   (0,0) は柄の下端。壁への取り付け点は [0,-22]（鉄の受け金の中心）。壁の影は素材が受け金のまわりだけに落とす
   ・消えている … 先は炭と灰。くもの巣とほこり
   ・lit … 炎（毎フレーム）と、火に照らされた籠。火の強さは本編の fire 1〜3
   番号で、柄の傾き・巻き布・くもの巣の側・炎のゆれ方が変わる。四つ並ぶので四つ用意する */
(A => {
  'use strict';
  const { rng, lerp, alpha, pathOf, fill, stroke, clip, memo, TAU } = A, M = A.matter, E = A.soft, B = A.brush, { at, line, lin, el, shape, quad, plank, rivet, plate, hoop, TILT } = M, { sin, cos, PI, max, pow } = Math;
  const TOP = -55, shapeOf = memo(seed => { const R = rng(seed, 951); return { seed, lean: [0, .035, -.03, .02][(seed - 1) % 4], web: seed % 2 ? 1 : -1, wrap: R.in(0, 3), phase: R() * TAU, rate: R.in(.9, 1.12), box: { x0: -30, x1: 41, y0: -84, y1: 9 } }; });
  const power = S => S.has('blaze') ? 3 : S.has('big') ? 2 : S.lit ? 1 : 0;
  function bracket(c, S) { // 壁にとめた鉄の板と、柄を受ける輪
    const g = S('iron'), ink = S.line('metal'), p = pathOf(k => { k.moveTo(-9, -38); k.quadraticCurveTo(0, -46, 9, -38); k.lineTo(9, -9); k.quadraticCurveTo(0, -1, -9, -9); k.closePath(); }); if (S.role !== 'none' && !S.up) B.drop(c, p, 2.5, 3, .4); B.form(c, S, p, lin(c, -9, -42, 9, -4, at(g, 3.2), at(g, 2.1), at(g, 1.2)), 'metal'); if (S.lod) { c.save(); c.translate(0, -23.5); c.scale(.76, .84); c.translate(0, 23.5); stroke(c, p, alpha(at(g, .6), .8), .9); c.restore(); [[-5.8, -36], [5.8, -36], [-5.8, -11], [5.8, -11]].forEach(q => rivet(c, ...q, 1.5, g)); } void ink; void plate; }
  function shaft(c, S, G) {
    const w = S('walnut'), g = S('iron'), R = rng(G.seed, 952), q = quad([[-5.6, -40], [-3.4, -1], [3.4, -1], [5.6, -40]].map(([x, y]) => [x, y])), f = (u, v) => { const x = lerp(-5.6, -3.4, u), X = lerp(5.6, 3.4, u); return [lerp(x, X, v), lerp(-41, -.5, u)]; }; void q; if (S.lw) stroke(c, M.rim(f), S.line('wood'), S.lw); plank(c, f, w, R, { v: 2.9, lod: S.lod, knot: .8, round: .9 }); el(c, 0, -.6, 3.4, 1.4, at(w, 1.2), S.lw ? S.line('wood') : null, S.lw * .7);
    const h = (y0, y1, r) => hoop(c, 0, y0, y1, r, r, g, { lod: S.lod, line: S.lw ? S.line('metal') : null, lw: S.lw * .8, rivets: 0 }); h(-30, -25.6, 7.6); h(-16, -12.4, 6.8); if (S.lod) { rivet(c, 0, -26, 1.2, g); rivet(c, 0, -12.6, 1.1, g); }
    // 握りに巻いた革ひも
    if (S.lod) for (let i = 0; i < 3; i++) { const y = -9.6 + i * 2.6; line(c, [[-4.2, y + .8], [4, y - .8]], S.line('wood'), 2.1); line(c, [[-4, y + .7], [3.8, y - .8]], at(S('strap'), 3), 1.2); }
  }
  function head(c, S, G, lit) {
    const g = S('iron'), cl = S('burlap'), ink = S.line('metal'), tar = S.stone || S.pale ? at(cl, 1) : '#241a22';
    // 油をしみこませた布の束。先は炭
    const p = B.soft([[-9.5, -40], [-12, -47], [-10.6, -54], [-7, -60], [-2.6, -58], [1, -62], [5.6, -58.6], [10, -56], [12, -48], [9.5, -40], [0, -37]]); B.form(c, S, p, lit ? lin(c, 0, -62, 0, -38, '#ffcf6a', '#d8622a', '#5b2524') : lin(c, 0, -62, 0, -38, S.plain ? at(cl, 2) : '#4a4048', tar, at(cl, 1.1)), 'wood'); if (S.lod) clip(c, p, () => { [[-9, -50, 0, -46, 10, -50], [-11, -44.6, 0, -41, 11, -45]].forEach(q => { c.strokeStyle = lit ? '#ffb04a' : alpha(at(cl, 3), .8); c.lineWidth = 1.7; c.beginPath(); c.moveTo(q[0], q[1]); c.quadraticCurveTo(q[2], q[3], q[4], q[5]); c.stroke(); }); if (!lit && !S.plain) [[-5, -56, 2.4], [2.6, -57.6, 2.8], [7, -53, 2]].forEach(([x, y, r]) => { el(c, x, y, r, r * .7, '#8d8790'); el(c, x - .5, y - .5, r * .6, r * .36, '#c9c4c6'); }); });
    // 鉄の籠。四本の爪が上へひらく
    const cup = pathOf(k => { k.moveTo(-6, -36); k.lineTo(-12.6, -47); k.lineTo(12.6, -47); k.lineTo(6, -36); k.closePath(); }); void cup;
    [[-1, -14.6, -61], [-.36, -5.4, -58], [.36, 5.4, -58], [1, 14.6, -61]].forEach(([k, x, y]) => { const q = [[k * 5.6, -37], [k * 12.4, -45], [x, y]]; if (S.lw) line(c, q, ink, 4.4, true); line(c, q, lit ? at(S('copper'), 3) : at(g, 2.4 - k * .6), 2.4, true); if (S.lod) line(c, q.map(([a, b]) => [a - .6, b]), alpha(lit ? '#ffd98a' : at(g, 4.4), .9), .7, true); el(c, x, y - .4, 1.7, 1.7, lit ? '#ffb45a' : at(g, 3.2), S.lw ? ink : null, 1.1); });
    hoop(c, 0, -49, -45.4, 13.2, 12.4, lit ? S('copper') : g, { lod: S.lod, line: S.lw ? ink : null, lw: S.lw * .8, rivets: 3 }); hoop(c, 0, -39.6, -36, 7.6, 7, g, { lod: S.lod, line: S.lw ? ink : null, lw: S.lw * .8 });
  }
  // ほこりと、くもの巣。火がつくと焼けてなくなる
  function dust(c, S, G) {
    if (S.lit || S.wet || S.ice || S.plain || !S.lod) return; const s = G.web, h = '#efe9ddcc'; c.strokeStyle = '#ece8f2a8'; c.lineWidth = .7; c.lineCap = 'round'; const A0 = [s * 12.6, -46], B0 = [s * 8.4, -33]; c.beginPath(); [[.1], [.42], [.78]].forEach(([k]) => { c.moveTo(...A0); c.quadraticCurveTo(s * 7, -39 + k * 3, lerp(A0[0], B0[0], .7) - s * 4 * k, -35 + k * 6); }); [.4, .7].forEach(k => { c.moveTo(s * (12.6 - 5 * k), -46 + 8 * k); c.quadraticCurveTo(s * (10 - 6 * k), -40 + 7 * k, s * (10.4 - 4 * k), -38 + 8 * k); }); c.stroke(); c.fillStyle = h; c.beginPath(); [[0, -50.4, 8, .9], [-3, -30.4, 4, .7], [2, -16.4, 3.4, .6], [0, -43, 6, .5]].forEach(([x, y, a, b]) => { c.moveTo(x + a, y); c.ellipse(x, y, a, b, 0, 0, TAU); }); c.fill();
  }
  // 折れた姿。受け金は壁に残り、頭のほうがかしいで、折れ口が見える
  const BREAK = [[-30, -24], [-5, -23.4], [-1.6, -26], [1.4, -22.6], [5, -25], [30, -24]], TILTED = () => A.broken.turn(6.4, 1.6, 21, 0, -24);
  function snap(c, S, G, lit) { const mv = TILTED(), R = rng(G.seed, 953), core = S.stone ? A.broken.CORE.rock : S.burnt ? ['#1a1218', '#3a2a30', '#6a4a44', '#a87a5c', '#d8a878'] : A.broken.CORE.wood; A.broken.cleave(c, g => { shaft(g, S, G); head(g, S, G, lit); }, BREAK, mv); A.broken.splinter(c, R, [[-4.6, -23.4], [4.6, -24]], mv, core, S.line('wood'), 6.4, S.lod ? 5 : 3); }
  function draw(c, G, o = {}) {
    const S = E.skin(o), lit = S.lit && !S.stone && !S.ice; c.save(); bracket(c, S); c.rotate(G.lean); if (S.hurt) snap(c, S, G, lit); else { shaft(c, S, G); head(c, S, G, lit); } if (!S.hurt) dust(c, S, G);
    if (lit && S.lod && !S.hurt) clip(c, shape([[-7, -45], [7, -45], [5, -14], [-5, -14]]), () => { c.fillStyle = lin(c, 0, -46, 0, -14, '#ffb24a80', '#ffb24a00'); c.fillRect(-18, -50, 36, 40); }); if (S.wet && S.lod) { M.sheen(c, [[-3, -34, 11, 1, 1.57], [2, -24, 9, .9, 1.57]]); B.bead(c, -10, -40, 1.4); B.bead(c, 9, -37, 1.2); B.bead(c, 0, 2.4, 1.6); }
    E.eyes(c, S, 0, -42, { gap: 5.6, k: .72 }); c.restore();
  }
  const flicker = (G, t) => { const u = t * G.rate + G.phase * 3, dip = pow(max(0, sin(u * .53 + sin(u * .2) * 2)), 12); return { lean: sin(u * 1.6) * .42 + sin(u * 3.3 + 1) * .3, tall: 1 + sin(u * 2.4) * .06 + sin(u * 6.1 + 2) * .045 - dip * .14, glow: 1 + sin(u * 2.4) * .05 + sin(u * 7.1) * .035 - dip * .12 }; }, GROW = [0, 1, 1.3, 1.62];
  function live(c, G, o = {}) { const S = E.skin(o), n = power(S); if (!n || S.stone || S.ice) return; const t = o.t || 0, f = flicker(G, t), k = GROW[n]; c.save(); c.rotate(G.lean); if (S.hurt) c.transform(...TILTED()); B.flame(c, S, 0, TOP + 5, 12.4 * (1 + (k - 1) * .6), 27 * k, f, t + G.phase); if (S.lod) for (let i = 0; i < 2 + n; i++) { const q = (t * .7 + i / (2 + n) + G.phase) % 1; el(c, sin(q * 6 + i * 2.4) * 8, TOP - 20 * k - q * 22, 1.2 * (1 - q), 1.2 * (1 - q), `rgba(255,190,90,${(1 - q).toFixed(2)})`); } c.restore(); }
  const lights = (G, o = {}) => { const S = E.skin(o), n = power(S); if (!n || S.stone || S.ice) return []; const f = flicker(G, o.t || 0), k = GROW[n], p = [f.lean * 2, TOP - 10 * k], [x, y] = S.hurt ? A.broken.to(TILTED(), p) : p; return [{ x, y, r: 104 * k * f.glow, col: '#ffa850', al: .5 * f.glow }]; };
  A.kinds.torch = { id: 'torch', name: '壁の松明', crafted: true, size: [40, 66], shape: shapeOf, draw, live, lights, flicker, anchors: G => ({ flame: [sin(G.lean) * 55, TOP], mount: [0, -22], hold: [0, -7], top: [0, -62] }), box: G => G.box, reach: { x0: -34, x1: 41, y0: -124, y1: 9 }, seeds: [1, 2, 3, 4], states: { normal: '消えている', lit: '灯っている', 'lit+big': '火が大きい', 'lit+blaze': '火がとても大きい' } }; void shape; void cos; void PI; void TILT;
})(ObjectArt);
;

/* ==== object-art-phase3-0-h/art/food.js ==== */
/* 大広間と町の食べ物（Phase 3.0-H）。かぼちゃのスープ・ローストチキン・パンの生地。
   食べ物は、つやのある面と粗い面の差で見せる。湯気や煙は魔法の演出の担当なので、ここでは描かない */
(A => {
  'use strict';
  const { rng, lerp, mix, alpha, pathOf, fill, stroke, clip, sliver, memo, TAU } = A, M = A.matter, E = A.soft, B = A.brush, { at, line, lin, el, shape, lathe, barrelLight, hoop, TILT } = M, { sin, cos, PI, sqrt, abs, max } = Math, one = box => memo(() => ({ seed: 1, box }));

  // ===== かぼちゃのスープ ===== ほうろうの大なべに、いっぱい
  const RX = 33, RIM = -34, SY = -31.6, RS = 29.4;
  function pan(c, S) {
    const n = S('enamel'), g = S('brass'), ink = S.line('metal'), body = lathe([[RIM, RX], [-27, RX + .8], [-15, RX + .2], [-7, RX - 4], [-2.6, RX - 9.5], [-1, RX - 10]]);
    // 両がわの取っ手。奥から手前へ輪になる
    [-1, 1].forEach(s => { const q = E.spline([[s * 31, -28], [s * 41, -30.5], [s * 45.4, -24.5], [s * 41, -18.6], [s * 31.4, -19]], 5); if (S.lw) line(c, q, ink, 6.6, true); line(c, q, at(g, s < 0 ? 3.1 : 2.2), 3.9, true); if (S.lod) line(c, q.map(([x, y]) => [x - .6, y - 1]), at(g, 4.8), 1.1, true); el(c, s * 31.6, -23.6, 2, 5.6, at(g, 2.4), S.lw ? ink : null, 1); });
    if (S.lw) stroke(c, body, ink, S.lw); fill(c, body, barrelLight(c, -RX, RX, n, 'gloss')); clip(c, body, () => { c.fillStyle = lin(c, 0, -14, 0, 0, alpha(at(n, 0), 0), alpha(at(n, 0), .62)); c.fillRect(-40, -14, 80, 24); c.fillStyle = lin(c, 0, -34, 0, -26, alpha(at(n, 0), .5), alpha(at(n, 0), 0)); c.fillRect(-40, -34, 80, 9);
      if (S.lod) { // かぼちゃのつると葉の絵付け
        const w = S.plain || S.ice ? at(n, 4.6) : '#fff3d2', o = S.plain ? at(n, 3.4) : '#ffb155'; c.strokeStyle = alpha(w, .9); c.lineWidth = 1.1; c.beginPath(); for (let i = 0; i <= 26; i++) { const a = -1.25 + i / 26 * 2.5, x = sin(a) * RX, y = -17.500 + cos(a) * RX * TILT * .9 + sin(i * 1.45) * 1.7; i ? c.lineTo(x, y) : c.moveTo(x, y); } c.stroke(); [-.92, -.42, .1, .6, 1.02].forEach((a, i) => { const x = sin(a) * RX, y = -17.500 + cos(a) * RX * TILT * .9 + (i % 2 ? -3 : 3), k = cos(a); if (i % 2) fill(c, pathOf(p => A.leaf(p, x, y + 1, -1.2, 5, .7 * k)), w); else { [-1, 0, 1].forEach(j => el(c, x + j * 2.1 * k, y, 1.9 * k, 2.4, o)); el(c, x, y - 2.8, .7, 1.1, w); } }); c.fillStyle = alpha('#ffffff', S.plain ? .3 : .8); c.beginPath(); sliver(c, -23, -26, -21.6, -9, 3); c.fill(); } });
    hoop(c, 0, RIM - 1, RIM + 2.6, RX + .8, RX + .8, g, { lod: S.lod, line: S.lw ? ink : null, lw: S.lw * .8, shade: 0 });
  }
  function soupTop(c, S, empty) {
    const n = S('enamel'), u = S('soup'), g = S('brass'), R = rng(3, 961); el(c, 0, RIM - 1, RX + .8, (RX + .8) * TILT, at(g, 4.2), S.lw ? S.line('metal') : null, S.lw * .7); const inn = pathOf(p => p.ellipse(0, RIM - .8, RX - 1.6, (RX - 1.6) * TILT, 0, 0, TAU)); fill(c, inn, at(n, 1.4));
    clip(c, inn, () => { c.fillStyle = lin(c, -RX, 0, RX, 0, at(n, .6), at(n, 2.2), at(n, 3.6)); c.fillRect(-40, -50, 80, 30);
      if (empty) { el(c, 0, -27.6, 26, 5.4, at(n, 1), alpha(at(n, 3), .5), .8); if (S.lod) { [[-12, -28.4, 6, 1.7], [5, -26.6, 8, 1.8], [17, -29, 3.4, 1.2]].forEach(q => { el(c, ...q, S.plain ? at(u, 2.4) : at(u, 2)); el(c, q[0] - 1, q[1] - .5, q[2] * .6, q[3] * .5, at(u, 3.4)); }); line(c, [[-28, -33], [-26, -29.6]], alpha(at(u, 2.4), .8), 1.6); } return; }
      const top = pathOf(p => p.ellipse(0, SY, RS + 1, (RS + 1) * TILT, 0, 0, TAU)); fill(c, top, lin(c, -RS, SY - 6, RS, SY + 7, at(u, 3.9), at(u, 3), at(u, 1.9)));
      clip(c, top, () => { if (!S.lod) return; const cream = S.plain ? at(u, 4.8) : '#fff6dc'; // 生クリームの渦
        c.strokeStyle = S.ice ? '#f4feff' : cream; c.lineCap = 'round'; c.beginPath(); for (let i = 0; i <= 60; i++) { const t = i / 60, a = t * TAU * 2.05 + .6, r = 3 + t * 15.5, x = -5 + cos(a) * r, y = SY + sin(a) * r * TILT; i ? c.lineTo(x, y) : c.moveTo(x, y); } c.lineWidth = 1.7; c.stroke();
        if (S.ice) { c.strokeStyle = '#ffffffd8'; c.lineWidth = .9; c.beginPath(); [[-22, -33, -6, -30], [-6, -30, 4, -34], [-6, -30, 0, -26], [4, -34, 20, -31], [20, -31, 26, -33], [0, -26, 12, -27]].forEach(([x, y, X, Y]) => { c.moveTo(x, y); c.lineTo(X, Y); }); c.stroke(); }
        line(c, Array.from({ length: 12 }, (_, i) => { const a = PI * 1.12 + i / 11 * PI * .5; return [cos(a) * (RS - 2), SY + sin(a) * (RS - 2) * TILT]; }), S.ice ? '#ffffff' : alpha('#fff4cf', .95), 1.5, true); });
      if (S.lod) { // 具：かぼちゃの種、ハーブ、角切りのパン
        [[11, SY - 2.2, .4], [15.5, SY + .6, -.3], [8, SY + 2.6, .9], [-19, SY - 2.4, -.5]].forEach(([x, y, a]) => { el(c, x, y, 2.5, 1.2, at(S('leaf'), 3), alpha(S.line('leaf'), .9), .8, a); el(c, x - .4, y - .3, 1, .35, at(S('leaf'), 4.6), 0, 0, a); });
        [[-13, SY + 2.8, 3.1], [-7.6, SY + 4.2, 2.6], [19, SY - 3, 2.6]].forEach(([x, y, r]) => { const b = S('crust'), p = shape([[x - r, y - r * .5], [x, y - r], [x + r, y - r * .5], [x + r, y + r * .4], [x, y + r * .9], [x - r, y + r * .4]]); stroke(c, p, S.ink('bread'), 1.1); fill(c, p, at(b, 2.6)); fill(c, shape([[x - r, y - r * .5], [x, y - r], [x + r, y - r * .5], [x, y]]), at(b, 4.2)); });
        for (let i = 0; i < 9; i++) { const a = R() * TAU, r = R.in(4, 25); el(c, cos(a) * r, SY + sin(a) * r * TILT, .8, .5, at(S('leaf'), R.in(2, 4))); } } });
    c.strokeStyle = at(g, 5); c.lineWidth = .9; c.beginPath(); c.ellipse(0, RIM - 1, RX, RX * TILT, 0, .25, PI * .9); c.stroke();
  }
  // 木の玉じゃくし。ふちに寄りかかる
  function ladle(c, S, empty) { const w = S('oak'), ink = S.line('wood'), y0 = empty ? -29 : SY + 1, q = [[13, y0], [22, -45], [33, -63]]; line(c, q, ink, 5.4, true); line(c, q, at(w, 3), 3, true); if (S.lod) line(c, q.map(([x, y]) => [x - .7, y - .3]), at(w, 4.6), .9, true); el(c, 33.6, -64, 2.7, 2.7, at(w, 3.4), S.lw ? ink : null, 1.2); el(c, 33.6, -64, .9, .9, at(w, .4)); if (empty) { el(c, 11, y0 + 1, 5.6, 2.6, at(w, 2.6), ink, 1.2); el(c, 11, y0 + .4, 4, 1.4, at(w, 1.2)); } else if (S.lod) { el(c, 13, y0 + .8, 3.8, 1.1, S.ice ? '#ffffff' : at(S('soup'), 4)); } }
  function soupDraw(c, G, o = {}) {
    const S = E.skin(o), empty = S.has('empty') || S.empty, w = S('oak'); if (!S.up) { // なべ敷き
      E.ground(c, S, 78, 1, 0, 6); const mat = lathe([[-2.4, 30], [.8, 29.4]]); if (S.lw) stroke(c, mat, S.line('wood'), S.lw); fill(c, mat, barrelLight(c, -30, 30, w, 'matte')); } c.save(); c.translate(0, -1);
    pan(c, S); soupTop(c, S, empty); ladle(c, S, empty); if (S.hurt) { const q = E.spline([[-6, -34], [-2.500, -26], [-7, -21], [-1, -14], [-4, -6]], 1), n = A.broken.CORE.china; [[S.stone ? '#3d3850' : '#1a1230', 5.2], [at(S.stone ? A.broken.CORE.rock : n, 3), 1.500]].forEach(([k, l], i) => line(c, q.map(([x, y]) => [x + i * 1.5, y + i * .6]), k, l)); chip(c, S, 12, -23, 4.2); if (!empty && !S.ice) { const u = S('soup'), d = [[-6, -27], [-3.4, -20], [-7.400, -11], [-4.500, 0], [-6, 4]]; line(c, d, at(u, 1.2), 4.4, true); line(c, d, at(u, 3), 2.800, true); el(c, -6, 5.4, 17, 3.600, at(u, 1.4)); el(c, -7, 4.8, 14, 2.500, at(u, 3.200)); } }
    if (S.wet && S.lod && !empty) { B.bead(c, -16, -12, 1.4); B.bead(c, 21, -17, 1.2); } E.eyes(c, S, 0, -17, { gap: 8, k: .95, mouth: 7 }); c.restore();
  }
  // ほうろうの欠け。下の黒い鉄が出る
  function chip(c, S, x, y, r) { const q = [[-1, -.2], [-.5, -.9], [.2, -.6], [.9, -.8], [1, .1], [.5, .8], [-.2, .5], [-.8, .7]].map(([a, b]) => [x + a * r, y + b * r * .8]), p = shape(q); fill(c, p, S.stone ? '#3d3850' : '#211a35'); line(c, [...q, q[0]], at(S.stone ? A.broken.CORE.rock : A.broken.CORE.china, 3.4), 1.1); }
  function soupLive(c, G, o = {}) { const S = E.skin(o); if (!S.has('boil')) return; const u = S('soup'), t = S.t || 0; c.save(); c.translate(0, -1); for (let i = 0; i < 12; i++) { const k = (t * (.8 + i % 4 * .13) + i * .271) % 1, a = i * 2.39, r = (.35 + i % 5 * .14) * RS, x = cos(a) * r - 4, y = SY + sin(a) * r * TILT, z = k < .85 ? 1.2 + k * 2.9 : 0; if (z) { el(c, x, y - z * .3, z, z * .74, at(u, 3.6), at(u, 1), .8); el(c, x - z * .3, y - z * .6, z * .3, z * .22, '#fffbe6'); } else el(c, x, y, 5 * k, 1.500 * k, 0, at(u, 4.6), .8); } c.restore(); }
  A.kinds.soup = { id: 'soup', name: 'かぼちゃのスープ', crafted: true, unique: true, size: [76, 44], shape: one({ x0: -53, x1: 53, y0: -72, y1: 14 }), draw: soupDraw, live: soupLive, anchors: () => ({ surface: [0, SY - 1], left: [-44, -25], right: [44, -25], ladle: [33, -63] }), box: G => G.box, seeds: [1], states: { normal: 'なべいっぱい', boil: 'ぐつぐつ', empty: 'からっぽ' } };

  // ===== ローストチキン =====
  const PL = -6;
  function platter(c, S) {
    const n = S('china'), b = S('blue'), ink = S.line('china'), under = lathe([[PL, 45], [PL + 3, 38], [-.6, 24], [1, 24]]); if (S.lw) stroke(c, under, ink, S.lw); fill(c, under, barrelLight(c, -45, 45, n, 'gloss', -.6)); el(c, 0, PL, 45.5, 11.4, at(n, 4.5), S.lw ? ink : null, S.lw * .8); el(c, 0, PL + .6, 36, 8.2, at(n, 3.2)); el(c, 0, PL + 1.2, 35, 7.6, at(n, 4.1)); if (!S.lod) return; c.strokeStyle = alpha(S.plain ? at(n, 2) : at(b, 2.7), .9); c.lineWidth = 1.5; c.beginPath(); c.ellipse(0, PL, 43, 10.6, 0, 0, TAU); c.stroke(); c.lineWidth = 1.1; for (let i = 0; i < 26; i++) { const a = i / 26 * TAU; el(c, cos(a) * 39.8, PL + .2 + sin(a) * 9.4, 1, .7, S.plain ? at(n, 2) : at(b, 2.6)); }
  }
  // 骨付きのもも。(x,y) 付け根、a の向き
  function leg(c, S, x, y, a, k, v) { const r = S('roast'), bn = S('bone'), ink = S.ink('bread'); c.save(); c.translate(x, y); c.rotate(a); c.scale(k, k); const bone = pathOf(p => { p.moveTo(20, -2.2); p.lineTo(31, -2); p.bezierCurveTo(31, -6.4, 37, -6.400, 36.4, -1.8); p.bezierCurveTo(40, -.6, 38, 5, 34, 3.8); p.bezierCurveTo(31.500, 5, 31, 2.600, 31, 2); p.lineTo(20, 2.400); p.closePath(); }); if (S.lw) stroke(c, bone, S.ink('bone'), S.lw / k); fill(c, bone, lin(c, 0, -5, 0, 4, at(bn, 4.8), at(bn, 3))); // 骨の飾り紙
    const w = S('white'), pf = pathOf(p => { p.moveTo(19, -5); for (let i = 0; i < 5; i++) p.quadraticCurveTo(27.6, -6.2 + i * 2.6, 23.6, -4.4 + i * 2.5); p.lineTo(19, 6); p.closePath(); }); if (S.lw) stroke(c, pf, S.ink('cloth'), 1.6); fill(c, pf, S.burnt ? at(w, 1.4) : at(w, 4.2));
    const m = pathOf(p => { p.moveTo(-9, -9); p.bezierCurveTo(3, -15.500, 14, -9, 21, -4.500); p.quadraticCurveTo(23.500, 0, 21, 4.500); p.bezierCurveTo(13, 9.500, 2, 15, -9, 10); p.bezierCurveTo(-15, 5, -15, -5, -9, -9); p.closePath(); }); if (S.lw) stroke(c, m, ink, S.lw / k); const g = c.createRadialGradient(-1, -5, 1, 1, 0, 24); g.addColorStop(0, at(r, v + 1.100)); g.addColorStop(.45, at(r, v)); g.addColorStop(1, at(r, v - 1.500)); fill(c, m, g); if (S.lod) { c.fillStyle = S.burnt ? alpha(at(r, 4), .4) : S.stone || S.pale ? alpha(at(r, 5), .5) : '#fff0b8d0'; c.beginPath(); sliver(c, -7, -6.4, 9, -7.400, 2.600, -2.200); c.fill(); line(c, [[14, 5], [18, 2.500], [19, -2]], alpha(at(r, v - 1.800), .5), 1, true); } c.restore(); }
  const BODY = pathOf(p => { p.moveTo(-34, -13); p.bezierCurveTo(-39, -27, -27, -42, -8, -44); p.bezierCurveTo(10, -46, 25, -37, 28, -24); p.bezierCurveTo(30, -13, 23, -6, 4, -4.500); p.bezierCurveTo(-16, -3, -30, -4.500, -34, -13); p.closePath(); });
  function bird(c, S) {
    const r = S('roast'), ink = S.ink('bread'), R = rng(7, 962), glossy = !S.burnt && !S.stone && !S.pale; leg(c, S, 15, -24, -.52, .84, 2.1); if (S.lod) { c.fillStyle = alpha('#3a1420', .5); c.beginPath(); c.ellipse(-2, -5, 32, 4.400, 0, 0, TAU); c.fill(); }
    if (S.lw) stroke(c, BODY, ink, S.lw); const g = c.createRadialGradient(-15, -34, 2, -3, -22, 40); [[0, 4.600], [.22, 3.700], [.55, 2.800], [.8, 1.900], [1, 1.100]].forEach(([k, v]) => g.addColorStop(k, at(r, v))); fill(c, BODY, g); clip(c, BODY, () => { if (!S.lod) return; // 皮の焼き色、こげ目、つや
      for (let i = 0; i < (S.fine ? 30 : 12); i++) { const x = R.in(-32, 26), y = R.in(-42, -8); el(c, x, y, R.in(1, 3.200), R.in(.7, 1.800), alpha(at(r, R.in(.8, 1.900)), R.in(.12, .3)), 0, 0, R.pm(.6)); } c.strokeStyle = alpha(at(r, 1.200), .5); c.lineWidth = 1.100; c.lineCap = 'round'; c.beginPath(); c.moveTo(-10, -43.500); c.quadraticCurveTo(2, -31, 1, -13); c.stroke(); if (glossy || S.ice) { c.fillStyle = '#fff3c4e8'; c.beginPath(); sliver(c, -29, -25, -13, -39.500, 4.200, -3.200); sliver(c, 9, -40, 19, -33, 2.600, -1.600); c.fill(); el(c, -30, -20, 1.500, 2.400, '#fff3c4c8', 0, 0, .3); el(c, -14, -21, 9, 5, '#ffd88040', 0, 0, -.3); } c.fillStyle = lin(c, 0, -14, 0, -3, '#5b1a2000', '#5b1a2090'); if (!S.plain) c.fillRect(-40, -14, 80, 14); });
    // 手羽。たたんで体にそわせる
    const wg = B.soft([[-27, -22], [-19, -29], [-8, -28], [-4, -22], [-8, -16], [-16, -12.500], [-24, -14]]); if (S.lw) stroke(c, wg, alpha(ink, .9), 1.500); fill(c, wg, lin(c, -24, -30, -8, -12, at(r, 4.100), at(r, 2.700), at(r, 1.600))); if (S.lod) { line(c, [[-23, -20], [-15, -23.500], [-8, -21.500]], alpha(at(r, 1), .55), 1, true); if (glossy) { c.fillStyle = '#fff3c4c8'; c.beginPath(); sliver(c, -22, -24.500, -12, -27, 1.800, -1); c.fill(); } }
    leg(c, S, 13, -15, -.16, 1, 2.900);
  }
  const GREEN = [[-37, -8, 2.900, 13], [-39, -6, 3.500, 11], [-31, -4, 2.500, 11], [-24, -2.500, 2.250, 9], [30, -3, .5, 11], [35, -6, .12, 10], [22, -1.500, 1, 8]];
  function roastBody(c, S) {
    platter(c, S); const lf = S('leaf'), rr = S('red'), sn = S('sun'); GREEN.forEach(([x, y, a, l], i) => B.leafy(c, S, x + cos(a) * -4, y - 1, a, l, .42, 2.500, lf, 2.500 + i % 3 * .5, { lobes: 1, ink: .7 })); bird(c, S);
    // つけ合わせ：小さなトマト、じゃがいも、レモン
    const ball = (x, y, r, q, v) => { el(c, x, y, r, r * .9, at(q, v), S.lw ? S.ink('petal') : null, S.lw * .7); if (S.lod) { el(c, x - r * .3, y - r * .35, r * .42, r * .3, at(q, v + 1.600)); el(c, x + r * .15, y + r * .4, r * .6, r * .3, alpha(at(q, v - 1.200), .6)); } }; ball(-29, -6, 4.500, rr, 2.800); ball(-21.500, -3.600, 4.100, rr, 2.500); const po = S('crumb'); ball(24, -3.400, 4.700, po, 2.600); ball(32, -5.600, 4.300, po, 2.900); { const x = -11, y = -1.800; el(c, x, y, 5.800, 3.900, at(sn, 3), S.lw ? S.ink('petal') : null, 1.300); el(c, x, y - .3, 4.600, 2.900, at(sn, 4.700)); if (S.lod) for (let i = 0; i < 7; i++) line(c, [[x, y - .3], [x + cos(i * .9) * 4.200, y - .3 + sin(i * .9) * 2.600]], alpha(at(sn, 2.600), .9), .7); }
    if (S.lod && !S.burnt) { const q = [[-13, -39], [-3, -42], [7, -41]]; line(c, q, at(lf, 1), 1.400, true); [[-10, -40, -2.300], [-7, -41, .5], [-3, -42, -2.200], [0, -42, .6], [4, -41.600, -2], [7, -41, -.4]].forEach(([x, y, a]) => fill(c, pathOf(p => A.leaf(p, x, y, a, 5, .4)), at(lf, 3.200))); }
  }
  const CUT = [[-2, -64], [4, -44], [-1, -36], [6, -27], [0, -18], [5, -9], [1, -2], [5, 14]];
  function roastDraw(c, G, o = {}) {
    const S = E.skin(o); E.ground(c, S, 74, 1, 0, 6); if (S.hurt) { const inside = mv => pathOf(p => { p.addPath(BODY); p.addPath(BODY, new DOMMatrix(mv)); }); B.split(c, S, rng(1, 963), g => roastBody(g, S), { line: CUT, move: [6, 1.500, 9, 12, 0], core: ['#b98a72', '#dcb597', '#f3dcc0', '#fff2df', '#fffaf0'], wide: u => 2.500 + sin(u * PI) * 5, within: inside, gap: 0 }); } else roastBody(c, S);
    if (S.wet && S.lod) [[-22, -34, 1.500], [16, -30, 1.300], [-3, -14, 1.400], [38, -5, 1.200]].forEach(q => B.bead(c, ...q)); if (S.burnt && S.lod) { const R = rng(4, 964); [[-20, -30], [0, -24], [14, -34]].forEach(([x, y]) => line(c, [[x, y], [x + R.in(3, 7), y + R.in(2, 5)], [x + R.in(6, 10), y + R.pm(3)]], '#0e0a12', 1.100)); } E.eyes(c, S, -8, -28, { gap: 9, k: 1, mouth: 8 }); void mix; void abs; void max; void sqrt; void lerp;
  }
  A.kinds.roast = { id: 'roast', name: 'ローストチキン', crafted: true, unique: true, size: [92, 48], shape: one({ x0: -53, x1: 64, y0: -58, y1: 14 }), draw: roastDraw, anchors: () => ({ top: [-4, -43], bone: [46, -20], left: [-44, -6], right: [44, -6] }), box: G => G.box, seeds: [1], states: { normal: '焼きたて' } };

  // ===== パンの生地 ===== ぺたんこ → ふっくら → はちきれそう。火の上では、こんがり
  const FORM = { flat: [32, 13, .9], risen: [30, 33, .45], proud: [36, 45, .36], loaf: [32, 34, .4] };
  const blob = (w, h, sag) => pathOf(p => { const b = -4; p.moveTo(-w, b); p.bezierCurveTo(-w * (1.080 + sag * .04), b - h * .62, -w * (.72 - sag * .1), b - h, 0, b - h); p.bezierCurveTo(w * (.74 - sag * .1), b - h, w * (1.080 + sag * .04), b - h * .62, w, b); p.bezierCurveTo(w * .9, b + 5.500, w * .4, b + 6.400, 0, b + 6.400); p.bezierCurveTo(-w * .4, b + 6.400, -w * .9, b + 5.500, -w, b); p.closePath(); });
  function board(c, S) { const w = S('oak'), ink = S.line('wood'), t = pathOf(p => p.ellipse(0, -2.600, 40, 9.400, 0, 0, TAU)), side = lathe([[-2.600, 40], [1.200, 39.200]], 0, .235); const h = shape([[36, -6], [47, -7.500], [50, -5.500], [47, -2.600], [37, -.5]]); if (S.lw) { stroke(c, h, ink, S.lw); stroke(c, side, ink, S.lw); stroke(c, t, ink, S.lw); } fill(c, h, at(w, 2.900)); el(c, 46, -5.200, 1.300, .9, at(w, .4)); fill(c, side, barrelLight(c, -40, 40, w, 'matte', -.7)); fill(c, t, lin(c, -40, 0, 40, 0, at(w, 4.300), at(w, 3.500), at(w, 2.800))); if (S.lod) clip(c, t, () => { for (let i = 0; i < 6; i++) line(c, [[-40, -9 + i * 2.800], [-10, -9.600 + i * 2.800], [40, -9 + i * 2.800]], alpha(at(w, 1.900), .4), .7, true); if (!S.wet && !S.stone && !S.pale && !S.burnt) { el(c, -22, -.4, 12, 2.800, '#fffaeeb0'); el(c, 25, .6, 9, 2.200, '#fffaee90'); } }); }
  function doughDraw(c, G, o = {}) {
    const S = E.skin(o), baked = S.has('baked') || S.burnt, name = baked ? 'loaf' : S.has('proud') ? 'proud' : S.has('risen') ? 'risen' : 'flat', [w, h, sag] = FORM[name], d = S(baked && !S.burnt ? 'crust' : 'dough'), ink = S.ink('bread'), p = blob(w, h, sag), R = rng(2, 965); E.ground(c, S, 74, 1.500, 1, 5); board(c, S); el(c, 2, -.4, w * .98, 5.500, alpha('#4a2430', .4));
    if (S.lw) stroke(c, p, ink, S.lw); const g = c.createRadialGradient(-w * .34, -4 - h * .74, 1, 0, -h * .4, w * 1.150); (baked ? [[0, 4.300], [.4, 3.200], [.75, 2.300], [1, 1.300]] : [[0, 4.900], [.35, 4], [.72, 3], [1, 1.700]]).forEach(([k, v]) => g.addColorStop(k, at(d, v))); fill(c, p, g);
    clip(c, p, () => {
      c.fillStyle = lin(c, 0, -10, 0, 3, alpha(at(d, .6), 0), alpha(at(d, .6), .55)); c.fillRect(-50, -10, 100, 14); if (!S.lod) return;
      if (name === 'flat') { line(c, [[-22, -8], [-8, -5.600], [10, -5.400], [24, -7.500]], alpha(at(d, .8), .45), 1.200, true); [[-24, -11], [21, -12]].forEach(([x, y], i) => line(c, [[x, y], [x + (i ? -4 : 4), y + 2.600], [x + (i ? -9 : 9), y + 3]], alpha(at(d, 1), .5), 1, true)); }
      if (name === 'risen' || name === 'proud') { // 張った皮。ふくらむほど、気泡とつやが増える
        const n = name === 'proud' ? 11 : 6; for (let i = 0; i < n; i++) { const a = R() * TAU, k = sqrt(R()), x = cos(a) * k * w * .8, y = -4 - h * .5 + sin(a) * k * h * .42, r = R.in(1.200, 2.600); el(c, x, y, r, r * .8, alpha(at(d, 5), .75), alpha(at(d, 1.600), .55), .8); el(c, x - r * .3, y - r * .3, r * .3, r * .24, '#fff'); } if (name === 'proud') [[-26, -20, -23, -34], [27, -18, 24, -32], [-17, -43, -4, -47]].forEach(([a, b, x, y]) => line(c, [[a, b], [(a + x) / 2 + (a > 0 ? 2 : -2), (b + y) / 2], [x, y]], alpha(at(d, 5), .8), 1.300, true)); }
      if (baked) { const cr = S('crumb'); [[-13, -35, -20, -20], [1, -39, -4, -23], [15, -35, 12, -21]].forEach(([a, b, x, y]) => { const q = pathOf(k => { k.moveTo(a, b); k.quadraticCurveTo((a + x) / 2 + 5, (b + y) / 2, x, y); k.quadraticCurveTo((a + x) / 2 - 3.500, (b + y) / 2 - 1, a, b); k.closePath(); }); stroke(c, q, alpha(at(d, .8), .8), 1.500); fill(c, q, S.burnt ? at(d, 2.800) : at(cr, 4.200)); }); for (let i = 0; i < 26; i++) { const x = R.in(-28, 28), y = R.in(-35, -8); el(c, x, y, R.in(.5, 1.100), .5, alpha(at(d, 4.900), .7)); } }
      c.fillStyle = alpha('#ffffff', S.plain ? .25 : baked ? .5 : .85); c.beginPath(); sliver(c, -w * .74, -4 - h * .56, -w * .24, -5 - h * .93, name === 'flat' ? 1.600 : 3.400, -h * .06); c.fill();
      if (!S.wet && !baked && !S.plain && !S.ice) [[12, -h - 1.500, 9, 2.600], [-2, -h - 3, 6, 1.500]].forEach(q => el(c, ...q, '#fffdf4c0'));
      if (S.wet && !S.ice) { c.fillStyle = '#ffffffc8'; c.beginPath(); sliver(c, w * .3, -5 - h * .84, w * .66, -5 - h * .5, 2.200, -1.500); c.fill(); }
    });
    if (S.lod && S.ground && !S.wet && !S.plain) for (let i = 0; i < 9; i++) el(c, R.pm(42), R.in(-1, 7), R.in(.6, 1.500), R.in(.4, .8), '#fffdf4d8');
    // 割れ：引きさかれて、奥の暗い所と、のびた生地の糸が見える。小さく見えても分かるよう、下の板まで裂く
    if (S.hurt) {
      const cr = S.stone ? A.broken.CORE.rock : S.burnt ? ['#1a1218', '#3a2a30', '#6a4a44', '#a87a5c', '#d8a878'] : ['#b98a72', '#dcb597', '#f3dcc0', '#fff2df', '#fffaf0'], tx = name === 'flat' ? 17 : 14, wide = name === 'flat' ? 6.5 : 7, k = [[0, -10 - h], [2.600, -h * .7 - 3], [-1.500, -h * .42 - 3], [2, -h * .12 - 3], [-1, 6]], a = k.map(([x, v], n) => [x + tx - wide * (.95 - n * .13), v]), b = k.map(([x, v], n) => [x + tx + wide * (.95 - n * .13), v]).reverse(), tear = shape([...a, ...b]), deep = S.stone ? ['#2b2742', '#4a4560'] : S.burnt ? ['#0e0a12', '#2a1a20'] : ['#43242c', '#7d4d42'];
      clip(c, p, () => { stroke(c, tear, S.ink('bread'), 5.400); stroke(c, tear, at(cr, 3.600), 3.200); fill(c, tear, lin(c, 0, -4 - h, 0, 4, ...deep)); if (S.lod && !S.stone) for (let i = 0; i < 4; i++) { const v = lerp(-1 - h * .8, -2, i / 3); line(c, [[tx - wide, v - 1], [tx + R.pm(1), v + 1.500], [tx + wide, v - .6]], alpha(at(cr, 3), .9), i % 2 ? .8 : 1.300, true); } });
    }
    const y = name === 'flat' ? -11 : -4 - h * .42; if (S.wet && S.lod) [[-w * .5, -h * .5, 1.500], [w * .62, -h * .4, 1.300]].forEach(q => B.bead(c, ...q)); B.doze(c, S, 0, y, { gap: name === 'flat' ? 7 : 8, k: name === 'flat' ? .8 : 1, mouth: name === 'flat' ? 4 : 6.500, droop: name === 'flat' && !S.lit ? 1.800 : 0, col: '#8d5548' }); E.eyes(c, S, 0, y, { gap: 8, k: name === 'flat' ? .72 : 1, mouth: name === 'flat' ? 5 : 8 }); void hoop;
  }
  A.kinds.dough = { id: 'dough', name: 'パンの生地', crafted: true, unique: true, size: [80, 42], shape: one({ x0: -52, x1: 56, y0: -62, y1: 13 }), draw: doughDraw, anchors: (G, o = {}) => ({ top: [0, /proud/.test(o.state || '') ? -49 : /risen|baked/.test(o.state || '') ? -37 : -17], board: [0, -2], handle: [46, -5] }), box: G => G.box, seeds: [1], states: { normal: 'ぺたんこ', risen: 'ふっくら', proud: 'はちきれそう', baked: '焼けている' } };
})(ObjectArt);
;

/* ==== object-art-phase3-0-h/art/greenhouse.js ==== */
/* 大温室の四つの鉢（Phase 3.0-H）。ヒマワリ・チューリップ・シダ・サボテン。
   ・鉢は同じ素焼きと同じ白い帯。形だけを変えて「一つの温室の棚」に見せる。絵札は木の札に植物の印だけを描く
   ・遠目の見分け：ヒマワリ＝高い一本と大きな丸い顔、チューリップ＝三色の三本、シダ＝横へ広がる弓形の葉、サボテン＝太い柱と腕
   ・姿は四段。かわいてしおれる → 水で立ち直る → 育つ（葉・芽・子株が増える）→ 花ざかり。枯れ・焦げは別の姿
   state の語：fresh（ぬれて元気）・grown（もとより大きい）・bloom（花の言葉）・burnt（枯れ・焦げ） */
(A => {
  'use strict';
  const { rng, lerp, mix, alpha, pathOf, fill, stroke, clip, sliver, memo, TAU } = A, M = A.matter, E = A.soft, B = A.brush, P = A.parts, { at, line, lin, el, shape, TILT } = M, { sin, cos, PI, max, min, hypot, pow } = Math, one = box => memo(() => ({ seed: 1, box }));
  const DRY = ['#4d4128', '#776a33', '#a08c42', '#c6ab5c', '#e2cc82', '#f5e6b0'], DEAD = ['#2a1720', '#4a2a28', '#6f4737', '#96664a', '#bd8d68', '#dcb890'], tint = (cols, to, k) => cols.map((h, i) => mix(h, to[min(i, 5)], k));
  // 植物の調子。色と姿勢を一か所で決める
  function mood(S, o = {}) {
    const V = S.wet && !S.ice && !S.burnt && !S.stone && !S.pale ? E.skin({ ...o, state: String(o.state || '').split('+').filter(k => k !== 'wet').join('+') || 'normal' }) : S, dead = S.burnt, bloom = S.bloom && !dead, alive = S.has('fresh') || S.wet || S.ice || S.stone || S.pale || bloom || S.up && S.wet, dry = !dead && !alive, lf = V('leaf'); return { dead, bloom, dry, up: !dead && !dry, grown: S.has('grown') && !dead, wet: S.wet || S.has('fresh') || S.ice, leaf: dead ? tint(lf, DEAD, .72) : dry ? tint(lf, DRY, .56) : lf, petal: (name, k = .5) => { const q = V(name); return dead ? tint(q, DEAD, .8) : dry ? tint(q, DRY, k) : q; } };
  }
  const stalk = (c, S, q, w, cols, v = 2.400) => { if (S.lw) line(c, q, S.line('leaf'), w + S.lw, true); line(c, q, at(cols, v), w, true); if (S.lod) line(c, q.map(([x, y]) => [x - w * .22, y]), at(cols, v + 1.600), w * .32, true); };
  const along = (q, t) => { const n = q.length - 1, i = min(n - 1, Math.floor(t * n)), k = t * n - i; return [lerp(q[i][0], q[i + 1][0], k), lerp(q[i][1], q[i + 1][1], k)]; };
  // 木の絵札。土にさしてある。icon は小さな印を描く関数
  function label(c, S, x, y, r, icon) { if (!S.lod || S.up && 0) return; const w = S('pine'), ink = S.line('wood'); c.save(); c.translate(x, y); c.rotate(r); const p = shape([[-4.800, -13], [4.800, -13], [4.800, -4.500], [1.300, -3], [1, 3], [-1, 3], [-1.300, -3], [-4.800, -4.500]]); stroke(c, p, ink, 1.700); fill(c, p, lin(c, -5, -13, 5, 0, at(w, 4.500), at(w, 3.100))); c.translate(0, -8.800); icon(c, S.plain ? at(w, 1.300) : '#4f7a3a', S); c.restore(); }
  const pot = (c, S, m, style, r, h, seed, o = {}) => { c.save(); P.pot(c, S, { style, r, h, seed, wet: m.wet || m.bloom, dish: true, chip: false, ...o }); c.restore(); return -h - 2.500; };
  const beads = (c, S, list) => { if (S.wet && S.lod) list.forEach(q => B.bead(c, ...q)); };
  // 落ち葉。枯れたときだけ、鉢のまわりに
  const fallen = (c, S, m, list) => { if (!m.dead || S.up) return; list.forEach(([x, y, a, l]) => { const p = pathOf(k => A.leaf(k, x, y, a, l, .44)); if (S.lw) stroke(c, p, S.line('leaf'), S.lw * .7); fill(c, p, at(m.leaf, 3)); if (S.lod) line(c, [[x, y], [x + cos(a) * l * .8, y + sin(a) * l * .8]], at(m.leaf, 1.200), .6); }); };

  // ===== ヒマワリ =====
  /* 花の顔。r 種の円の半径。open 花びらの開き 0〜1、sag 花びらの垂れ、face 眠った顔を描くか */
  function sunHead(c, S, m, x, y, r, rot, squash, open, sag, face, seed) {
    const g = m.petal('sun', .5), d = m.dead ? S('soil') : S('walnut'), R = rng(seed, 971), ink = S.stone || S.pale || S.burnt || S.ice ? S.line('leaf') : m.dry ? '#7b5636' : '#a4521f', n = r > 12 ? 17 : 13; c.save(); c.translate(x, y); c.rotate(rot); c.scale(squash, 1); const down = [sin(rot) / squash, cos(rot)], len = r * 1.050;
    const petal = (a, l, w, v) => { if (m.dead && R() < .5) return; const bx = cos(a) * r * .82, by = sin(a) * r * .82, k = sag * l, ex = cos(a) * (r * .82 + l * open) + down[0] * k, ey = sin(a) * (r * .82 + l * open) + down[1] * k, mx = lerp(bx, ex, .5) - down[0] * k * .3, my = lerp(by, ey, .5) - down[1] * k * .3, h = hypot(ex - bx, ey - by) || 1, nx = -(ey - by) / h * w, ny = (ex - bx) / h * w, p = pathOf(q => { q.moveTo(bx - nx * .5, by - ny * .5); q.quadraticCurveTo(mx - nx * 1.350, my - ny * 1.350, ex, ey); q.quadraticCurveTo(mx + nx * 1.350, my + ny * 1.350, bx + nx * .5, by + ny * .5); q.closePath(); }); if (S.lw) stroke(c, p, ink, S.lw * .8); const L = -cos(a + rot) * .35 - sin(a + rot) * .4; fill(c, p, lin(c, bx, by, ex, ey, [0, at(g, v - 1.300 + L)], [.4, at(g, v + L)], [1, at(g, v + .8 + L)])); if (S.lod) line(c, [[bx, by], [mx, my], [lerp(mx, ex, .6), lerp(my, ey, .6)]], alpha(at(g, v - 1.300), .6), .7, true); };
    for (let i = 0; i < n; i++) petal((i + .5) / n * TAU + R.pm(.05), len * R.in(.96, 1.100), r * .24, 2.600); for (let i = 0; i < n; i++) petal(i / n * TAU + R.pm(.05), len * R.in(.78, .9), r * .235, 3.500);
    const disc = pathOf(p => p.arc(0, 0, r, 0, TAU)); if (S.lw) stroke(c, disc, S.line('wood'), S.lw * .9); const q = c.createRadialGradient(-r * .3, -r * .35, 1, 0, 0, r); q.addColorStop(0, at(d, 4)); q.addColorStop(.6, at(d, 2.900)); q.addColorStop(1, at(d, 1.300)); fill(c, disc, q);
    if (S.lod) { const s = S('sun'), N = S.fine ? r * 4.600 | 0 : 24; for (let i = 0; i < N; i++) { const k = Math.sqrt((i + .5) / N) * r * .93, a = i * 2.39996; if (face && k < r * .74 && !S.stone) { if (i % 3) continue; } el(c, cos(a) * k, sin(a) * k, r * .055, r * .055, k > r * .72 ? alpha(at(s, m.dead ? 1 : 3.200), .95) : alpha(at(d, i % 2 ? 1 : 4.600), .7)); } }
    c.restore(); if (face) { c.save(); c.translate(x, y); c.rotate(rot * .4); B.doze(c, S, 0, -1.500, { gap: r * .4, k: r / 15, mouth: r * .42, droop: m.dry ? 1.400 : 0, col: S.ice ? '#22506e' : '#4a1f25' }); E.eyes(c, S, 0, -2, { gap: r * .42, k: r / 17, mouth: r * .5 }); c.restore(); }
  }
  // つぼみ。緑のがくの間から、黄色がのぞく
  function sunBud(c, S, m, x, y, r, a) { const lf = m.leaf, g = m.petal('sun'); c.save(); c.translate(x, y); c.rotate(a); const p = B.soft([[-r, 0], [-r * .9, -r], [0, -r * 1.500], [r * .9, -r], [r, 0], [0, r * .6]]); if (S.lw) stroke(c, p, S.line('leaf'), S.lw); fill(c, p, at(g, 3.600)); [-.8, 0, .8].forEach(k => fill(c, pathOf(q => A.leaf(q, k * r * .7, r * .4, -PI / 2 + k * .35, r * 1.700, .5)), at(lf, 3 - k * .7))); c.restore(); }
  function sunflowerDraw(c, G, o = {}) {
    const S = E.skin(o), m = mood(S, o); E.ground(c, S, 64, 1, 0, 6); const y = pot(c, S, m, 'round', 26, 37, 1), top = m.dead ? [15, -96] : m.dry ? [13, -120] : [-1, -126];
    const q = E.spline(m.dead ? [[0, y + 2], [-3, -66], [-1, -96], [7, -106], [top[0], top[1]]] : m.dry ? [[0, y + 2], [-4, -72], [-5, -104], [3, -124], [top[0], top[1] + 3]] : [[0, y + 2], [5, -64], [-3, -94], top], 5); 
    // 後ろのわき花。育つとつぼみ、花の言葉で開く
    const side = (s, t, l, r, sd) => { const a = along(q, t), e = [a[0] + s * l, a[1] - l * (s < 0 ? 1.150 : .8)]; stalk(c, S, E.spline([a, [a[0] + s * l * .42, a[1] - l * (s < 0 ? .62 : .5)], e], 4), 3, m.leaf); m.bloom ? sunHead(c, S, m, e[0], e[1] - 3, r, s * .16, 1, 1, 0, false, sd) : sunBud(c, S, m, e[0], e[1], r * .66, s * .55); }; if (m.bloom || m.grown) { side(-1, .6, 25, 9.500, 5); side(1, .47, 28, 8.500, 6); }
    stalk(c, S, q, 5.200, m.leaf); if (S.lod && S.fine) for (let i = 1; i < 9; i++) { const [a, b] = along(q, i / 9.500); line(c, [[a - 2.500, b], [a - 4.200, b - .8]], alpha(at(m.leaf, 4), .7), .6); line(c, [[a + 2.500, b + 2], [a + 4.200, b + 1.200]], alpha(at(m.leaf, 1.200), .6), .6); }
    const L = m.dead ? [[.16, 1, 21, 26, .2], [.3, -1, 20, 28, .19], [.5, 1, 15, 22, .18]] : m.dry ? [[.14, 1, 29, 21, .32], [.26, -1, 30, 25, .3], [.44, 1, 25, 23, .28], [.58, -1, 20, 18, .27]] : [[.12, 1, 35, -1, .37], [.24, -1, 36, -3, .37], [.44, 1, 31, -3, .36], [.6, -1, 26, -2, .35], ...(m.grown ? [[.74, 1, 20, -2, .34]] : [])];
    L.forEach(([t, s, l, d, w], i) => { const [a, b] = along(q, t), ang = m.up ? -.42 - i * .05 : .1; B.leafy(c, S, a, b, s > 0 ? ang : PI - ang, l, w, d + (m.up ? 11 : 0), m.leaf, s < 0 ? 3 : 2.500, { tip: .62 }); });
    if (m.dead) sunHead(c, S, m, top[0] + 5, top[1] + 7, 12, .5, .74, .8, .55, false, 3); else if (m.dry) { const [a, b] = [top[0] + 5, top[1] + 9]; [2.500, 3.300, 4.100].forEach(k => B.leafy(c, S, top[0] + 1, top[1] + 1, k, 14, .3, 3, m.leaf, 2.600)); sunHead(c, S, m, a, b, 15.500, .42, .86, .82, .42, true, 1); } else sunHead(c, S, m, top[0], top[1], m.bloom ? 18 : 17, -.08, 1, 1, .02, true, 1);
    label(c, S, 17, y + 2, .14, (g, k) => { for (let i = 0; i < 8; i++) { const a = i / 8 * TAU; line(g, [[cos(a) * 1.600, sin(a) * 1.600], [cos(a) * 3.200, sin(a) * 3.200]], k, .9); } el(g, 0, 0, 1.300, 1.300, k); });
    fallen(c, S, m, [[-36, 4, .2, 11], [27, 6, -.2, 12], [-6, 9, 2.900, 9]]); beads(c, S, m.up ? [[-26, -72, 1.700], [24, -62, 1.500], [18, -88, 1.400], [-20, -138, 1.300]] : [[-22, -56, 1.500], [20, -52, 1.400]]); if (S.wet && S.lod) M.sheen(c, [[-16, -27, 10, 1.200, 1.600]]);
  }
  A.kinds.sunflower = { id: 'sunflower', name: 'ヒマワリ', crafted: true, unique: true, size: [92, 168], shape: one({ x0: -55, x1: 55, y0: -176, y1: 14 }), draw: sunflowerDraw, anchors: (G, o = {}) => ({ face: /burnt/.test(o.state || '') ? [20, -89] : /wet|ice|bloom|stone|pale|fresh/.test(o.state || '') ? [-1, -126] : [18, -111], soil: [0, -39], pot: [0, -18] }), box: G => G.box, seeds: [1], states: { normal: 'かわいてしおれる', wet: '水で立ち直る', 'wet+grown': '育つ', bloom: '花ざかり' } };

  // ===== チューリップ ===== 赤・黄・むらさき
  const CUP = ['rose', 'sun', 'violet'];
  /* 花。閉じた杯（open 0）から、開いた杯（open 1）まで。根もとが (0,0) */
  function tulipCup(c, S, m, x, y, k, rot, name, open, sd) {
    const g = m.petal(name, .58), ink = S.stone || S.pale || S.burnt || S.ice ? S.line('leaf') : m.dry ? '#6d4a42' : ['#6b1640', '#9a5420', '#46256e'][CUP.indexOf(name)] || '#5a2050', R = rng(sd, 972); c.save(); c.translate(x, y); c.rotate(rot); c.scale(k, k); const w = 12 + open * 6, h = 27 - open * 2;
    const pet = (dx, tw, hh, v, lean) => { const p = pathOf(q => { q.moveTo(dx * .25, 0); q.bezierCurveTo(dx - tw, -1, dx - tw * 1.100 + lean, -hh * .7, dx + lean * 1.300, -hh); q.bezierCurveTo(dx + tw * 1.100 + lean, -hh * .7, dx + tw, -1, dx * .25, 0); q.closePath(); }); if (S.lw) stroke(c, p, ink, S.lw / k * .9); fill(c, p, lin(c, dx - tw, -hh, dx + tw, 0, at(g, v + 1.300), at(g, v), at(g, v - 1.200))); if (S.lod) { line(c, [[dx * .4, -2], [dx + lean * .5, -hh * .5], [dx + lean, -hh * .82]], alpha(at(g, v - 1), .5), .8, true); line(c, [[dx * .4 - tw * .4, -5], [dx - tw * .5 + lean * .7, -hh * .66]], alpha(at(g, v + 1.900), .65), 1, true); } };
    pet(-w * .42, 7, h * .94, 1.900, -open * 3); pet(w * .42, 7, h * .94, 1.600, open * 3); if (open > .5) { el(c, 0, -h * .66, w * .62, 4.600, at(g, .9)); if (S.lod) { [-3.500, 0, 3.500].forEach((a, i) => { line(c, [[a * .5, -h * .5], [a, -h * .84 - (i === 1 ? 1.500 : 0)]], at(S('leaf'), 4), 1.100); el(c, a, -h * .86 - (i === 1 ? 1.500 : 0), 1.300, 1.700, S.plain ? at(g, .4) : '#4a2a50'); }); } } else pet(0, 7, h, 2.300, 0);
    pet(-w * .56, 7.500, h * (.86 - open * .14), 3, -open * 7); pet(w * .56, 7.500, h * (.86 - open * .14), 2.500, open * 7); pet(R.pm(.8), 8.400, h * (.8 - open * .2), 3.400, 0); if (S.lod && !S.burnt) { c.fillStyle = alpha('#ffffff', S.plain ? .25 : m.dry ? .25 : .7); c.beginPath(); sliver(c, -w * .55, -5, -w * .62 - open * 3, -h * .6, 1.900, -1); c.fill(); } c.restore();
  }
  const strap = (c, S, x, y, s, l, h, d, cols, v) => { const p = pathOf(q => { q.moveTo(x - 3, y); q.bezierCurveTo(x + s * l * .1 - 3, y - h * .7, x + s * l * .5, y - h * 1.050, x + s * l, y - h + d); q.bezierCurveTo(x + s * l * .66, y - h * .62 + d * .3, x + s * l * .4, y - h * .3, x + 3.500, y); q.closePath(); }); if (S.lw) stroke(c, p, S.line('leaf'), S.lw * .9); fill(c, p, lin(c, x, y, x + s * l, y - h, at(cols, v - .7), at(cols, v + .3), at(cols, v + 1))); if (S.lod) { const q = [[x, y - 2], [x + s * l * .3, y - h * .68], [x + s * l * .84, y - h * .92 + d * .74]]; line(c, q, alpha(at(cols, v + 1.700), .8), .9, true); line(c, q.map(([a, b]) => [a + s * 1.500, b + 3]), alpha(at(cols, v - .9), .5), .8, true); } };
  function tulipDraw(c, G, o = {}) {
    const S = E.skin(o), m = mood(S, o); E.ground(c, S, 66, 1, 0, 6); const y = pot(c, S, m, 'bowl', 29, 25, 2), lf = m.leaf, U = m.up;
    [[-9, -1, 25, U ? 46 : 32, U ? 2 : 24, 2.300], [10, 1, 25, U ? 44 : 30, U ? 2 : 24, 1.900], [-2, -1, 9, U ? 52 : 38, U ? 0 : 14, 2.500]].forEach(q => strap(c, S, q[0], y + 2, q[1], q[2], q[3], q[4], lf, q[5]));
    const T = [[-7, U ? -20 : -30, U ? -74 : -50, 0], [8, U ? 21 : 31, U ? -70 : -47, 2], [0, U ? 0 : 6, U ? -88 : -68, 1]]; if (m.grown || m.bloom) [[-3, -9, -100, 0], [4, 12, -104, 2]].forEach(([a, x, b, i]) => { const e = [x, b]; stalk(c, S, [[a, y + 2], [lerp(a, x, .3), lerp(y, b, .5)], e], 2.500, lf); tulipCup(c, S, m, e[0], e[1] + 2, m.bloom ? .72 : .55, x * .012, CUP[i], m.bloom ? .5 : 0, 20 + i); });
    T.forEach(([a, x, b, i]) => { const s = Math.sign(x) || 1, q = U ? E.spline([[a, y + 2], [lerp(a, x, .25), lerp(y, b, .5)], [x, b]], 4) : E.spline([[a, y + 2], [lerp(a, x, .2), b + 2], [lerp(a, x, .6), b - 12], [x, b]], 4); stalk(c, S, q, 3.400, lf); if (m.dead) { tulipCup(c, S, m, x, b, .8, s * 2.500, CUP[i], 0, i + 1); return; } tulipCup(c, S, m, x, b + (U ? 2 : 0), U ? 1.030 : .92, U ? x * .012 : s * (i === 1 ? 1.900 : 2.300), CUP[i], m.bloom ? 1 : 0, i + 1); });
    strap(c, S, 6, y + 3, 1, 13, U ? 29 : 20, U ? 2 : 15, lf, 2.700); strap(c, S, -12, y + 3, -1, 14, U ? 25 : 17, U ? 2 : 14, lf, 3); label(c, S, -20, y + 3, -.16, (g, k) => { fill(g, shape([[-2.800, -2.800], [-1.200, -1], [0, -3], [1.200, -1], [2.800, -2.800], [2.200, 1], [0, 2.200], [-2.200, 1]]), k); line(g, [[0, 2], [0, 3.600]], k, .9); });
    fallen(c, S, m, [[-33, 5, .3, 9], [30, 4, -.3, 9], [8, 9, .2, 8]]); beads(c, S, [[-24, -52, 1.500], [25, -46, 1.400], [-3, -99, 1.200]]); E.eyes(c, S, U ? 0 : 0, U ? -98 : -14, { gap: 5, k: .62, mouth: 0 });
  }
  A.kinds.tulip = { id: 'tulip', name: 'チューリップ', crafted: true, unique: true, size: [70, 104], shape: one({ x0: -55, x1: 56, y0: -134, y1: 16 }), draw: tulipDraw, anchors: () => ({ flower: [0, -98], soil: [0, -27], pot: [0, -12] }), box: G => G.box, seeds: [1], states: { normal: 'かわいてしおれる', wet: '水で立ち直る', 'wet+grown': '育つ', bloom: '花ざかり' } };

  // ===== シダ =====
  /* 葉。中心の筋に沿って、先へ行くほど小さい羽片が左右に並ぶ。q は筋の点の列 */
  function frond(c, S, q, w, cols, v, sag) {
    const n = S.fine ? 12 : S.lod ? 9 : 6, L = [], D = []; if (S.lw) line(c, q, S.line('leaf'), 2 + S.lw, true); for (let i = 1; i <= n; i++) { const t = .1 + i / n * .88, [x, y] = along(q, t), [X, Y] = along(q, min(1, t + .04)), a = Math.atan2(Y - y, X - x), l = w * 1.120 * pow(sin(PI * pow(t, .56)), .9) * (1 - t * .15) + 1.600; [-1, 1].forEach(s => (s * (cos(a) >= 0 ? 1 : -1) < 0 ? L : D).push([x, y, a + s * (1.320 - t * .6), l * (s > 0 ? .95 : 1), t])); } const one = ([x, y, a, l]) => pathOf(p => { const ex = x + cos(a) * l, ey = y + sin(a) * l + sag * l * .35, nx = -sin(a) * l * .165, ny = cos(a) * l * .165, mx = (x + ex) / 2, my = (y + ey) / 2; p.moveTo(x, y); p.quadraticCurveTo(mx + nx * 1.500, my + ny * 1.500, ex, ey); p.quadraticCurveTo(mx - nx * 1.500, my - ny * 1.500, x, y); p.closePath(); });
    const all = [...D, ...L].map(one), sum = pathOf(p => all.forEach(k => p.addPath(k))); if (S.lw) stroke(c, sum, S.line('leaf'), S.lw * .72); const group = (list, dv) => { const p = pathOf(k => list.forEach(z => k.addPath(one(z)))), a = q[0], b = q[q.length - 1]; fill(c, p, lin(c, a[0], a[1], b[0], b[1], at(cols, v + dv - .7), at(cols, v + dv + .2), at(cols, v + dv + 1))); }; group(D, -.6); group(L, .6); line(c, q, at(cols, v + 1.500), 1.400, true); if (S.fine) { c.strokeStyle = alpha(at(cols, v + 2), .5); c.lineWidth = .5; c.beginPath(); L.forEach(([x, y, a, l]) => { c.moveTo(x, y); c.lineTo(x + cos(a) * l * .7, y + sin(a) * l * .7 + sag * l * .2); }); c.stroke(); }
  }
  // ぜんまい。巻いた若い芽
  function fiddle(c, S, m, x, y, h, s, k) { const q = Array.from({ length: 22 }, (_, i) => { const t = i / 21; if (t < .45) return [x + s * sin(t * 3) * 2, y - h * t / .45]; const u = (t - .45) / .55, a = -PI + u * 7.500, r = 5.600 * k * (1 - u * .82); return [x + s * (sin(1.350) * 2 + 5.600 * k + cos(a) * r), y - h + sin(a) * r]; }); if (S.lw) line(c, q, S.line('leaf'), 3 * k + S.lw, true); line(c, q, at(m.leaf, 3.200), 3 * k, true); if (S.lod) line(c, q.map(([a, b]) => [a - .5, b - .5]), at(m.leaf, 4.800), k, true); }
  function fernDraw(c, G, o = {}) {
    const S = E.skin(o), m = mood(S), lf = m.leaf; E.ground(c, S, 64, 1, 0, 6); const y = pot(c, S, m, 'tall', 25, 36, 4), U = m.up;
    // [向きの横, 端の高さ, 山の高さ, 幅, 明るさ]。奥から手前へ
    const F = m.dead ? [[-34, -20, -56, 7, 2.200], [36, -18, -54, 7, 2], [-18, -16, -64, 7, 2.500], [20, -14, -62, 6, 2.300], [-45, -7, -46, 7, 2.700], [44, -9, -44, 6, 2.500]] : U ? [[-31, -100, -99, 13, 1.700], [35, -97, -97, 13, 1.500], [-46, -82, -92, 14, 2.100], [49, -78, -90, 14, 1.800], [-62, -52, -82, 14, 2.600], [63, -48, -80, 14, 2.200], [-55, -25, -62, 13, 3], [55, -23, -60, 13, 2.600], ...(m.grown || m.bloom ? [[-13, -112, -100, 11, 2], [15, -110, -98, 11, 1.800]] : [])] : [[-28, -66, -84, 11, 1.800], [30, -62, -82, 11, 1.600], [-48, -38, -76, 12, 2.200], [50, -34, -74, 12, 2], [-54, -10, -60, 12, 2.700], [54, -7, -58, 12, 2.400], [-37, -3, -50, 11, 3], [39, -1, -48, 11, 2.700]];
    if (!m.dead) [[-5, U ? 34 : 25, -1, 1], [6, U ? 40 : 28, 1, .9], ...(m.grown || m.bloom ? [[0, 50, -1, 1.150]] : [])].forEach(([x, h, s, k]) => fiddle(c, S, m, x, y + 2, h, s, k));
    F.forEach(([x, e, p, w, v], i) => { const q = E.spline([[Math.sign(x) * 3, y + 2], [x * .3, lerp(y, p, .72)], [x * .68, p + (U ? 4 : 2)], [x, e]], 5); frond(c, S, q, w, lf, v, m.dead ? 1.300 : U ? .15 : .8); if (m.bloom) { const [a, b] = along(q, .62), [a2, b2] = along(q, .9), cl = S.stone || S.pale ? 'stone' : i % 3 ? 'white' : 'sky'; A.flower(c, a, b - 3, 5, cl, i, .9, S.lod, S.line('leaf')); if (i % 2) A.flower(c, a2, b2 - 1, 3.600, cl, i + 1, .85, S.lod, S.line('leaf')); } });
    label(c, S, 13, y + 3, .12, (g, k) => { line(g, [[0, 3.400], [0, -3]], k, .9); [-1.800, 0, 1.800].forEach(b => { line(g, [[0, b + .8], [-2.600, b - .8]], k, .9); line(g, [[0, b + .8], [2.600, b - .8]], k, .9); }); }); fallen(c, S, m, [[-30, 6, .1, 9], [33, 5, -.3, 9]]); beads(c, S, [[-44, -76, 1.500], [46, -70, 1.500], [-52, -42, 1.300], [18, -88, 1.300]]); E.eyes(c, S, 0, -17, { gap: 7, k: .8 }); void rng; void hypot;
  }
  A.kinds.fern = { id: 'fern', name: 'シダの鉢', crafted: true, unique: true, size: [130, 96], shape: one({ x0: -80, x1: 80, y0: -118, y1: 16 }), draw: fernDraw, anchors: () => ({ crown: [0, -72], soil: [0, -38], pot: [0, -17] }), box: G => G.box, seeds: [1], states: { normal: 'かわいてしおれる', wet: '水で立ち直る', 'wet+grown': '育つ', bloom: '花ざかり' } };

  // ===== サボテン ===== 体に水をためている。ぬれると、はちきれそうに丸くなる
  function pad(c, S, m, q, r, v, ribs, spikes) { // q 中心の点の列、r 半径
    const g = m.dead ? tint(S('cactus'), DEAD, .7) : S('cactus'), ink = S.line('leaf'), p = pathOf(k => { const L = [], Rr = [], n = q.length; q.forEach(([x, y], i) => { const a = q[max(0, i - 1)], b = q[min(n - 1, i + 1)], l = hypot(b[0] - a[0], b[1] - a[1]) || 1, nx = -(b[1] - a[1]) / l, ny = (b[0] - a[0]) / l, w = r * (typeof ribs === 'function' ? ribs(i / (n - 1)) : 1); L.push([x + nx * w, y + ny * w]); Rr.push([x - nx * w, y - ny * w]); }); const e = q[n - 1], d = q[n - 2], h = hypot(e[0] - d[0], e[1] - d[1]) || 1, ux = (e[0] - d[0]) / h, uy = (e[1] - d[1]) / h, w = r * (typeof ribs === 'function' ? ribs(1) : 1); k.moveTo(...L[0]); A.along(k, L); k.bezierCurveTo(L[n - 1][0] + ux * w * 1.300, L[n - 1][1] + uy * w * 1.300, Rr[n - 1][0] + ux * w * 1.300, Rr[n - 1][1] + uy * w * 1.300, ...Rr[n - 1]); A.along(k, Rr.reverse()); k.closePath(); }); if (S.lw) stroke(c, p, ink, S.lw); const xs = q.map(k => k[0]), a = min(...xs) - r, b = max(...xs) + r; fill(c, p, lin(c, a, 0, b, 0, [0, at(g, v + .4)], [.24, at(g, v + 1.500)], [.55, at(g, v + .2)], [.88, at(g, v - 1.200)], [1, at(g, v - .5)])); if (S.lod) clip(c, p, () => spikes(g)); return p; }
  const spine = (c, S, x, y, k = 1) => { const w = S.plain ? at(S('stone'), 4.600) : S.ice ? '#ffffff' : '#fff7da'; el(c, x, y, 1.300 * k, 1.300 * k, w); line(c, [[x - 3.300 * k, y - 1.700 * k], [x, y], [x + 3.300 * k, y - 1.700 * k]], w, .9 * k); line(c, [[x, y - 3.400 * k], [x, y + 2 * k]], w, .9 * k); };
  function cactusFlower(c, S, x, y, r, n) { const g = S('beet'), ink = S.stone || S.pale || S.ice ? S.line('leaf') : '#7a1c50'; [[1, 2.900, 0], [.72, 3.900, .3]].forEach(([k, v, d]) => { for (let i = 0; i < n; i++) { const a = -PI + (i + .5 + d) / n * PI, l = r * k * (1 - abs2(a) * .12), p = pathOf(q => A.leaf(q, x, y, a, l, .46)); if (S.lw) stroke(c, p, ink, S.lw * .7); fill(c, p, at(g, v - cos(a) * .4)); } }); el(c, x, y - r * .2, r * .3, r * .24, at(S('sun'), 4)); }
  const abs2 = a => Math.abs(a + PI / 2);
  function cactusDraw(c, G, o = {}) {
    const S = E.skin(o), m = mood(S, o); m.dry = false; E.ground(c, S, 56, 1, 0, 6); const y = pot(c, S, { ...m, wet: S.ice }, 'round', 22.500, 29, 3), fat = S.has('plump') ? 1.160 : m.dead ? .74 : .86, lean = m.dead ? 9 : 0, w = 16.500 * fat, top = m.dead ? -76 : -88, bulge = t => .82 + .24 * sin(min(1, t * 1.150) * PI), line2 = [[0, y + 4], [lean * .1, -50], [lean * .5, -68], [lean, top + w * .8]];
    // 腕。奥→手前
    const arm = (s, y0, l, h, r, v) => pad(c, S, m, E.spline(m.dead ? [[s * w * .6, y0], [s * (w + l * .7), y0 + 3], [s * (w + l), y0 + 12]] : [[s * w * .7, y0], [s * (w + l * .8), y0 - 1], [s * (w + l), y0 - h * .55], [s * (w + l), y0 - h]], 3), r * (fat > 1 ? 1.120 : m.dead ? .8 : 1), v, 1, g => { if (!m.dead) [[.5, .4], [1, 1]].forEach(([a, b]) => line(c, [[s * (w + l * a) - 1.500, y0 - h * .2], [s * (w + l) - 1.500, y0 - h * b - r]], alpha(at(g, v + 2.200), .4), 1.100)); });
    arm(-1, -49, 9, 17, 6.500, 2.600); arm(1, -41, 10, 23, 6.800, 2.100); if (m.grown || m.bloom) { pad(c, S, m, [[-15, y + 4], [-16, y - 5], [-16.500, y - 9]], 8, 3, 1, () => {}); pad(c, S, m, [[16, y + 4], [17, y - 3], [17.500, y - 6]], 6.800, 2.600, 1, () => {}); }
    pad(c, S, m, E.spline(line2, 4), w, 2.500, bulge, g => { [-.66, -.24, .24, .66].forEach((u, i) => { const q = E.spline(line2.map(([x, b]) => [x + u * w, b]), 3); line(c, q.map(([x, b]) => [x + 1, b]), alpha(at(g, .9), .5), 2, true); line(c, q.map(([x, b]) => [x - .6, b]), alpha(at(g, i < 2 ? 5 : 3.900), .55), 1, true); }); });
    if (S.lod) { const f = (u, t) => { const [a, b] = along(E.spline(line2, 4), t); return [a + u * w, b]; }; (m.dead ? [[-.45, .2], [.4, .35], [-.4, .6], [.45, .8]] : [[-.45, .12], [.45, .2], [-.82, .4], [.84, .52], [-.47, .82], [.46, .88], [0, .98], [0, .1]]).forEach(([u, t]) => spine(c, S, ...f(u, t), 1)); if (!m.dead) [[-(w + 9), -60], [w + 10, -57], [w + 10, -66]].forEach(([x, b]) => spine(c, S, x, b, .85)); if (m.grown || m.bloom) { spine(c, S, -16.500, y - 9, .8); spine(c, S, 17.500, y - 6, .7); } }
    if (!m.dead) { cactusFlower(c, S, 0, top - w * .02 - 1, m.bloom ? 13 : 9, m.bloom ? 7 : 5); if (m.bloom || m.grown) { cactusFlower(c, S, -(w + 9), -72, m.bloom ? 8 : 5.500, 5); cactusFlower(c, S, w + 10, -70, m.bloom ? 8.500 : 5.500, 5); } if (m.bloom) { cactusFlower(c, S, -10, top + 4, 7.500, 5); cactusFlower(c, S, 11, top + 5, 7, 5); } } else if (S.lod) { el(c, lean + 1, top - 1, 4, 2.400, at(m.petal('beet'), 1.600), S.line('leaf'), 1); [[-9, -44, 4, -38], [3, -60, 11, -55]].forEach(([a, b, x, z]) => line(c, [[a, b], [(a + x) / 2, b + 4], [x, z]], '#1d1018a0', 1.100, true)); }
    B.doze(c, S, lean * .4, -57, { gap: 6, k: .86, mouth: 5.500, col: '#1d3b34' }); E.eyes(c, S, 0, -58, { gap: 6.500, k: .84, mouth: 8 }); label(c, S, -14, y + 4, -.18, (g, k) => { line(g, [[0, 3], [0, -3]], k, 2.200); line(g, [[-2.800, -1.600], [-2.800, .6], [0, .6]], k, 1.200); line(g, [[2.800, -2.400], [2.800, -.4], [0, -.4]], k, 1.200); }); fallen(c, S, m, [[24, 6, -.2, 7]]); void TILT;
  }
  A.kinds.cactus = { id: 'cactus', name: 'サボテン', crafted: true, unique: true, size: [76, 100], shape: one({ x0: -48, x1: 48, y0: -112, y1: 14 }), draw: cactusDraw, anchors: () => ({ flower: [0, -92], face: [0, -57], soil: [0, -31], pot: [0, -14] }), box: G => G.box, seeds: [1], states: { plump: '水をためている', normal: 'かわいてほっそり', 'plump+bloom': '花ざかり' } };
  Object.assign(A.parts, { sunHead, tulipCup, frond, fiddle, mood });
})(ObjectArt);
;

/* ==== object-art-phase3-0-h/art/tools.js ==== */
/* 町と温室と談話室の小物（Phase 3.0-H）。金とこ・じょうろ・種のふくろ・オルゴール・徽章・木のアヒル。
   使いこんだ所だけが光り、使わない所はくすむ。直した跡・すり切れ・名前の跡で、だれかの物だと伝える */
(A => {
  'use strict';
  const { rng, lerp, mix, alpha, pathOf, fill, stroke, clip, sliver, memo, TAU } = A, M = A.matter, E = A.soft, B = A.brush, { at, line, lin, el, shape, quad, plank, rivet, lathe, barrelLight, hoop, TILT } = M, { sin, cos, PI, abs, max } = Math, one = box => memo(() => ({ seed: 1, box }));
  const coreOf = (S, name) => S.stone ? A.broken.CORE.rock : S.burnt ? ['#1a1218', '#3a2a30', '#6a4a44', '#a87a5c', '#d8a878'] : A.broken.CORE[name];

  // ===== 金とこ ===== 百年たたかれつづけて、ぴかぴか
  function anvilBody(c, S, cut) {
    const g = S('steel'), d = S('iron'), ink = S.line('metal'), R = rng(5, 981), hot = S.warm || S.hot;
    // 胴：角ばった足、くびれた腰
    const foot = pathOf(p => { p.moveTo(-24, -13); p.lineTo(-22, -18); p.quadraticCurveTo(-12, -20, -10, -26); p.lineTo(16, -26); p.quadraticCurveTo(17, -20, 27, -18); p.lineTo(29, -13); p.quadraticCurveTo(16, -9.500, 3, -11); p.quadraticCurveTo(-12, -9.500, -24, -13); p.closePath(); }); if (S.lw) stroke(c, foot, ink, S.lw); fill(c, foot, lin(c, -24, 0, 29, 0, [0, at(d, 3.300)], [.3, at(d, 2.700)], [.62, at(d, 1.700)], [1, at(d, .7)])); if (S.lod) { line(c, [[-22, -17.400], [-12, -19.300], [-9, -25]], alpha(at(g, 4), .8), 1, true); clip(c, foot, () => { c.fillStyle = lin(c, 0, -28, 0, -20, alpha('#120c20', .7), alpha('#120c20', 0)); c.fillRect(-30, -28, 62, 9); for (let i = 0; i < 16; i++) el(c, R.in(-20, 26), R.in(-24, -11), R.in(.8, 2), R.in(.6, 1.200), alpha(at(d, i % 2 ? .8 : 4), .32)); }); }
    // 上：左に角（つの）、右に四角い台
    const side = pathOf(p => { p.moveTo(-15, -40); if (cut) { p.lineTo(-22, -39.500); p.lineTo(-19.500, -36.500); p.lineTo(-23, -34); p.lineTo(-18, -31.500); p.lineTo(-19, -28.500); } else { p.quadraticCurveTo(-32, -41, -45, -43); p.quadraticCurveTo(-38, -33, -19, -28.500); } p.quadraticCurveTo(-14, -25, -8, -24); p.lineTo(20, -24); p.quadraticCurveTo(27, -25.500, 42, -31); p.lineTo(42, -40); p.closePath(); }); if (S.lw) stroke(c, side, ink, S.lw); fill(c, side, lin(c, 0, -41, 0, -23, [0, at(g, 3)], [.35, at(g, 2.200)], [.7, at(g, 1.300)], [1, at(g, .5)])); if (S.lod) { clip(c, side, () => { c.fillStyle = lin(c, -46, 0, -12, 0, alpha(at(g, 5), .85), alpha(at(g, 4), 0)); c.beginPath(); sliver(c, -44, -42, -16, -36.500, 3.600, -1.600); c.fill(); for (let i = 0; i < 18; i++) { const x = R.in(-14, 40), y = R.in(-37, -26); line(c, [[x, y], [x + R.in(2, 5), y + R.pm(.8)]], alpha(at(g, i % 3 ? 1 : 4), .3), .7); } c.fillStyle = lin(c, 24, 0, 42, 0, alpha(at(g, 0), 0), alpha(at(g, 0), .5)); c.fillRect(20, -42, 24, 20); }); line(c, [[20, -25], [27, -26.400], [41, -31.600]], alpha(at(g, 4.400), .5), .8, true); }
    // みがかれた上の面。空の色が映る
    const face = shape([[-15, -40], [-10, -46.500], [41, -46.500], [42, -40]]), neck = shape([[-22, -39.600], [-15, -40], [-10, -46.500], [-19, -44.600]]); if (S.lw) { stroke(c, face, ink, S.lw); if (!cut) stroke(c, neck, ink, S.lw * .6); } if (!cut) fill(c, neck, at(g, 3.400)); fill(c, face, lin(c, -15, -46, 42, -40, [0, at(g, 4)], [.2, at(g, 5)], [.38, at(g, 3.600)], [.55, at(g, 4.900)], [.8, at(g, 3.300)], [1, at(g, 4.300)])); if (S.lod) { clip(c, face, () => { if (!S.plain) { c.fillStyle = '#a9d6f266'; c.beginPath(); sliver(c, 4, -39, 14, -48, 4); sliver(c, 26, -39, 34, -48, 2.600); c.fill(); } for (let i = 0; i < 8; i++) { const x = R.in(-6, 26), y = R.in(-45, -41.500); el(c, x, y, 1.900, .8, alpha(at(g, i % 2 ? 2 : 5), .55)); } }); line(c, [[-15, -40], [42, -40]], at(g, 5), 1.200); fill(c, shape([[32, -45], [36.500, -45], [37, -42.800], [32.200, -42.800]]), at(d, .5)); el(c, 28.600, -44, 1.200, .7, at(d, .5)); }
    if (hot && S.lod) { c.fillStyle = lin(c, 0, -47, 0, -28, '#ffcf70e0', '#ff7a3a00'); c.save(); c.clip(face); c.fillRect(-20, -48, 64, 20); c.restore(); }
  }
  // 台にする丸太。鉄の輪でしめてある
  function block(c, S) { const w = S('bark'), t = S('pine'), body = lathe([[-15, 31], [-8, 30.500], [0, 32]]), top = pathOf(p => p.ellipse(0, -15, 31, 31 * TILT, 0, 0, TAU)), R = rng(6, 982); if (S.lw) { stroke(c, body, S.line('wood'), S.lw); stroke(c, top, S.line('wood'), S.lw); } fill(c, body, barrelLight(c, -32, 32, w, 'matte')); if (S.lod) clip(c, body, () => { for (let i = 0; i < 15; i++) { const a = -1.400 + i * .2, x = sin(a) * 31, y = cos(a) * 8; line(c, [[x, -14 + y], [x + R.pm(1), -7 + y], [x + R.pm(.8), y + 1]], alpha(at(w, i % 2 ? .6 : 4), .6), 1.100); } }); fill(c, top, lin(c, -31, 0, 31, 0, at(t, 4.100), at(t, 3.200), at(t, 2.400))); if (S.lod) { c.strokeStyle = alpha(at(t, 1.300), .5); c.lineWidth = .7; [.9, .76].forEach(k => { c.beginPath(); c.ellipse(0, -15, 31 * k, 31 * TILT * k, 0, 0, TAU); c.stroke(); }); } hoop(c, 0, -9.500, -5.500, 31, 31.200, S('iron'), { lod: S.lod, line: S.lw ? S.line('metal') : null, lw: S.lw * .7, rivets: 4 }); }
  // 立てかけた金づち。何に使う台かが、ひと目で分かる
  function hammer(c, S) { const w = S('oak'), g = S('steel'), ink = S.line('wood'), a = [49, 1], b = [36.5, -37]; if (S.ground) el(c, 50, 5.5, 14, 3, '#1b102658'); line(c, [a, b], ink, 6.2); line(c, [a, b], at(w, 3.4), 3.8); if (S.lod) { line(c, [[a[0] - .9, a[1]], [b[0] - .9, b[1]]], at(w, 4.8), 1.1); line(c, [[38.6, -30.6], [40.9, -23.6]], at(S('strap'), 2.6), 4.2); } c.save(); c.translate(49.5, .5); c.rotate(-.1); const h = pathOf(p => { p.moveTo(-11, -5.4); p.lineTo(5, -5.4); p.quadraticCurveTo(12, -4.4, 13.5, 0); p.quadraticCurveTo(12, 4.4, 5, 5.2); p.lineTo(-11, 5.4); p.closePath(); }); if (S.lw) stroke(c, h, S.line('metal'), S.lw); fill(c, h, lin(c, 0, -5, 0, 5, at(g, 4.8), at(g, 3), at(g, 1.300))); if (S.lod) { line(c, [[-9, -4], [5, -3.800]], at(g, 5), 1); el(c, -11, 0, 1.900, 5.300, at(g, 4.200), alpha(S.line('metal'), .8), .7); } c.restore(); }
  function anvilDraw(c, G, o = {}) {
    const S = E.skin(o); E.ground(c, S, 82, 1, 2, 8); c.save(); c.translate(-2, 0); block(c, S); c.fillStyle = '#1b102655'; c.beginPath(); c.ellipse(3, -12.500, 27, 5.400, 0, 0, TAU); c.fill(); anvilBody(c, S, S.hurt);
    if (S.hurt) { // 折れた角。粒の光る割れ口を見せて、丸太のわきに落ちている
      const g = S('steel'), k = coreOf(S, 'china'); fill(c, shape([[-22, -39.500], [-19.500, -36.500], [-23, -34], [-18, -31.500], [-19, -28.500], [-15, -29], [-14.500, -34], [-16, -39.800]]), at(k, 2.600)); if (S.lod) for (let i = 0; i < 9; i++) el(c, -17.500 + (i % 3), -38 + i, .6, .6, at(k, i % 2 ? 4 : 1)); line(c, [[-22, -39.500], [-19.500, -36.500], [-23, -34], [-18, -31.500], [-19, -28.500]], S.line('metal'), 1.200); const h = pathOf(p => { p.moveTo(-60, 6); p.quadraticCurveTo(-48, -4.500, -38, -5); p.lineTo(-39.500, -1.500); p.lineTo(-36, 1); p.lineTo(-38.500, 4); p.lineTo(-36.500, 6.500); p.quadraticCurveTo(-48, 9.500, -60, 6); p.closePath(); }); el(c, -47, 7, 13, 3, '#1b102650'); if (S.lw) stroke(c, h, S.line('metal'), S.lw); fill(c, h, lin(c, 0, -5, 0, 8, at(g, 4.800), at(g, 2.800), at(g, 1))); fill(c, shape([[-38, -5], [-39.500, -1.500], [-36, 1], [-38.500, 4], [-36.500, 6.500], [-34, 4], [-33.500, -1]]), at(k, 3)); }
    c.restore(); hammer(c, S); if (S.wet && S.lod) { M.sheen(c, [[-10, -44, 16, 1, .02], [20, -34, 9, 1, 1.500]]); [[-30, -34, 1.400], [30, -28, 1.300], [-20, -6, 1.300]].forEach(q => B.bead(c, ...q)); } E.eyes(c, S, 8, -32, { gap: 8, k: .8, mouth: 6 }); void quad; void abs; void max; void mix;
  }
  A.kinds.anvil = { id: 'anvil', name: '金とこ', crafted: true, unique: true, size: [90, 46], shape: one({ x0: -66, x1: 68, y0: -54, y1: 15 }), draw: anvilDraw, anchors: () => ({ face: [12, -43], horn: [-44, -42], hammer: [41, -22] }), box: G => G.box, seeds: [1], states: { normal: 'ぴかぴか' } };

  // ===== じょうろ ===== 青いブリキ。底ちかくに穴、横に銅のつぎ当て
  const HOLE = [15.500, -9.500];
  function canParts(c, S) {
    const t = S('enamel'), g = S('brass'), k = S('copper'), ink = S.line('metal'), R = rng(7, 983), tube = (q, w, cols, v) => { if (S.lw) line(c, q, ink, w + S.lw, true); line(c, q, at(cols, v), w, true); if (S.lod) { line(c, q.map(([x, y]) => [x - w * .12, y - w * .26]), at(cols, v + 1.700), w * .26, true); line(c, q.map(([x, y]) => [x + w * .1, y + w * .3]), alpha(at(cols, v - 1.300), .8), w * .22, true); } };
    // 後ろの取っ手と、上の持ち手
    tube(E.spline([[-20, -36], [-36, -37], [-41, -23], [-34, -10], [-22, -7]], 5), 4.200, g, 2.600);
    // 注ぎ口：胴から斜めに伸び、先に大きな蓮口
    const sp = pathOf(p => { p.moveTo(17, -9); p.quadraticCurveTo(30, -14, 42, -43); p.lineTo(48, -40.500); p.quadraticCurveTo(38, -14, 18, -24.500); p.closePath(); }), neck = pathOf(p => { p.moveTo(18, -6); p.bezierCurveTo(31, -10, 36, -26, 43.500, -44); p.lineTo(49, -41.500); p.bezierCurveTo(43, -24, 36, -4, 18, 2); p.closePath(); }); void sp; void neck; const body0 = pathOf(p => { p.moveTo(15, -24); p.bezierCurveTo(29, -24, 33, -33, 40, -46); p.lineTo(47, -42.500); p.bezierCurveTo(41, -26, 34, -11, 15, -10); p.closePath(); }); if (S.lw) stroke(c, body0, ink, S.lw); fill(c, body0, lin(c, 22, -32, 34, -16, at(t, 4), at(t, 2.700), at(t, 1.300))); if (S.lod) { c.fillStyle = alpha('#ffffff', S.plain ? .3 : .7); c.beginPath(); sliver(c, 25, -26, 39, -42, 2, 1.500); c.fill(); }
    line(c, [[8, -39], [27, -31.500]], ink, 4.200); line(c, [[8, -39], [27, -31.500]], at(g, 3), 2); // 支えの棒
    // 蓮口
    c.save(); c.translate(46.500, -49); c.rotate(.5); const cone = shape([[-4, 7], [4.600, 7], [12.500, -3], [-12.500, -3]]); if (S.lw) stroke(c, cone, ink, S.lw); fill(c, cone, lin(c, -12, 0, 12, 0, at(t, 3.900), at(t, 2.600), at(t, 1.100))); el(c, 0, -3.200, 12.600, 4.300, at(g, 3.900), S.lw ? ink : null, S.lw * .8); if (S.lod) { el(c, 0, -3.300, 10.400, 3.200, at(g, 2.900)); [[0, 0], [-4, -.6], [4, -.6], [-7.500, 0], [7.500, 0], [-2, 1.300], [2.200, 1.300], [-5.600, 1.100], [5.800, 1.100], [-1.800, -1.800], [2, -1.800]].forEach(([x, y]) => el(c, x, y - 3.300, .75, .5, at(g, .4))); } c.restore();
    // 胴
    const b = lathe([[-39, 20.500], [-3, 23.500], [0, 23]]); if (S.lw) stroke(c, b, ink, S.lw); fill(c, b, barrelLight(c, -23.500, 23.500, t, 'gloss')); clip(c, b, () => { if (!S.lod) return; c.fillStyle = lin(c, 0, -10, 0, 6, alpha(at(t, 0), 0), alpha(at(t, 0), .5)); c.fillRect(-30, -10, 60, 20); c.fillStyle = alpha('#ffffff', S.plain ? .3 : .75); c.beginPath(); sliver(c, -15, -33, -16, -6, 2.600); c.fill();
      // はげた塗り。下のさびがのぞく
      if (!S.plain) for (let i = 0; i < (S.fine ? 14 : 6); i++) { const a = R.in(-1.200, 1.200), y = R() < .6 ? R.in(1, 5) : R.in(-30, 0), r = R.in(.8, 2.200); el(c, sin(a) * 22, y, r, r * .6, alpha('#8d4a34', .8)); el(c, sin(a) * 22 - .3, y - .4, r * .6, r * .3, alpha('#d98a55', .8)); }
      // 銅のつぎ当て。四隅を鋲でとめる
      c.save(); c.translate(-3, -16); c.rotate(-.1); const p = shape([[-8, -6.500], [7, -7], [8, 6], [-7.500, 7]]); B.drop(c, p, .8, 1.200, .5); stroke(c, p, ink, 1.300); fill(c, p, lin(c, -8, -7, 8, 7, at(k, 4.300), at(k, 3), at(k, 2))); [[-6, -4.700], [5.300, -5], [6, 4.200], [-5.600, 5]].forEach(q => rivet(c, ...q, 1, g)); c.restore(); });
    hoop(c, 0, -39.500, -36, 21, 21.300, g, { lod: S.lod, line: S.lw ? ink : null, lw: S.lw * .7, rivets: 0 }); hoop(c, 0, -4, -.5, 24, 23.800, g, { lod: S.lod, line: S.lw ? ink : null, lw: S.lw * .7, rivets: 0 });
    // 口。半分だけふたがあり、中が見える
    el(c, 0, -39.500, 21, 5.300, at(t, 4), S.lw ? ink : null, S.lw * .7); el(c, 0, -39.300, 18.600, 4.300, at(t, .4)); if (S.wet && !S.plain) el(c, 2, -38.500, 15, 2.700, S.ice ? '#d4f3fa' : at(S('water'), 3)); fill(c, pathOf(p => { p.moveTo(6, -44.500); p.ellipse(0, -39.500, 21, 5.300, 0, -1.280, 1.280); p.closePath(); }), at(t, 3.100)); line(c, [[6, -44.400], [6, -34.600]], ink, 1);
    tube(E.spline([[-17, -39], [-14, -54], [2, -58], [14, -51], [17, -39]], 5), 4.200, g, 3); if (S.lod) tube([[-6, -57.200], [2, -57.800], [8, -55.600]], 5.600, S('strap'), 2.700); // 革を巻いた持ち手
    { const [x, y] = HOLE; el(c, x, y, 3, 3.300, S.stone ? at(t, .3) : '#17132c', S.lod ? at(t, 4.600) : null, 1.100); if (S.lod && !S.plain) line(c, [[x + .4, y + 3.500], [x + .8, y + 9]], alpha('#8d4a34', .8), 1.400); }
  }
  function canDraw(c, G, o = {}) {
    const S = E.skin(o); E.ground(c, S, 62, 1, 1, 6); if (S.hurt) { const L = [[22, -34], [22, -31], [27.5, -29], [28, -23.5], [31.5, -24], [34, -16], [40, -2], [74, -2], [74, -72], [30, -72], [26, -40]], mv = A.broken.turn(3, 13.5, 32, 30, -24); A.broken.cleave(c, g => canParts(g, S), L, mv, null, 1); const k = coreOf(S, 'china'), e = [[22.5, -31], [27.500, -29], [28, -23.500], [31.500, -24], [33, -17]]; line(c, e, S.line('metal'), 3); line(c, e, at(k, 3.400), 1.500); const m = e.map(p => A.broken.to(mv, p)); line(c, m, S.line('metal'), 3); line(c, m, at(k, 2.800), 1.500); } else canParts(c, S);
    // 水は穴から漏れる
    if (S.wet && !S.ice && !S.plain) { const [x, y] = HOLE, q = E.spline([[x + 1, y + .5], [x + 9, y + 2], [x + 11.500, 5]], 4); line(c, q, '#2f7ba8', 3.400, true); line(c, q, '#bdeef6', 1.800, true); if (S.ground) { el(c, x + 13, 6.500, 13, 3.200, '#5aa7cc90'); el(c, x + 11, 5.800, 7, 1.400, '#e6fbffc0'); } if (S.lod) [[-19, -26, 1.400], [48, -36, 1.500], [36, -24, 1.200]].forEach(q => B.bead(c, ...q)); } if (S.ice && S.lod) { const [x, y] = HOLE; fill(c, shape([[x - 1.500, y], [x + 3, y], [x + 1.500, y + 12]]), '#d9f5fc'); line(c, [[x, y], [x + 1, y + 11]], '#ffffff', .8); }
    E.eyes(c, S, 0, -24, { gap: 7.500, k: .86, mouth: 7 });
  }
  A.kinds.can = { id: 'can', name: 'じょうろ', crafted: true, unique: true, size: [84, 56], shape: one({ x0: -49, x1: 78, y0: -66, y1: 14 }), draw: canDraw, anchors: () => ({ grip: [1, -57], back: [-40, -23], rose: [48, -52], hole: HOLE }), box: G => G.box, seeds: [1], slim: 4, states: { normal: '穴があいている' } };

  // ===== 種のふくろ =====
  const SACK = pathOf(p => { p.moveTo(-13, -46); p.bezierCurveTo(-22, -42, -33, -28, -31.500, -10); p.bezierCurveTo(-31, 0, -26, 4, -12, 4.500); p.quadraticCurveTo(2, 6.500, 14, 4.500); p.bezierCurveTo(27, 4, 32.500, -1, 32, -11); p.bezierCurveTo(31.500, -28, 23, -41, 13, -46); p.closePath(); });
  function sprout(c, S, x, y, h, b, k, lf) { const e = [x + b, y - h]; line(c, [[x, y], [x + b * .3, y - h * .6], e], S.line('leaf'), 3.600, true); line(c, [[x, y], [x + b * .3, y - h * .6], e], at(lf, 3.400), 1.900, true); [-1, 1].forEach(s => B.leafy(c, S, e[0], e[1] + .5, -PI / 2 + s * (1 + k * .1), 8.500 * k, .36, 1, lf, s < 0 ? 3.600 : 2.900, { ink: .7 })); }
  function sackDraw(c, G, o = {}) {
    const S = E.skin(o), b = S('burlap'), ink = S.ink('straw'), rp = S('red'), R = rng(8, 984), grow = S.has('sprout') && !S.burnt && !S.plain, V = S.wet && !S.ice ? E.skin({ ...o, state: 'normal' }) : S, lf = V('leaf'); E.ground(c, S, 64, 1.500, 1, 7);
    // 首から上。しぼった布の口
    const mouth = pathOf(p => { p.moveTo(-11, -47); p.quadraticCurveTo(-15, -56, -21, -62); p.quadraticCurveTo(-14, -65.500, -9, -62.500); p.quadraticCurveTo(-4, -67, 2, -63.500); p.quadraticCurveTo(9, -67, 13, -62.500); p.quadraticCurveTo(18, -64, 21.500, -60); p.quadraticCurveTo(15, -55, 11, -47); p.closePath(); }); if (grow) [[-9, -60, 20, -9, 1.150], [9, -60, 17, 8, 1.100], [0, -62, 26, 1, 1.300], [-15, -60, 11, -8, .9], [16, -59, 10, 8, .9]].forEach(q => sprout(c, S, ...q, lf)); if (S.lw) stroke(c, mouth, ink, S.lw); fill(c, mouth, lin(c, -20, -64, 18, -48, at(b, 4.400), at(b, 3.200), at(b, 1.900))); if (S.lod) [[-14, -61, -7, -49], [-5, -62, -2, -49], [4, -62, 3, -49], [13, -61, 7, -49]].forEach(([x, y, X, Y], i) => line(c, [[x, y], [(x + X) / 2 + (i < 2 ? 1 : -1), (y + Y) / 2], [X, Y]], alpha(at(b, 1.100), .65), 1.200, true));
    if (S.lw) stroke(c, SACK, ink, S.lw); const g = c.createRadialGradient(-11, -30, 3, 0, -20, 40); [[0, 4.300], [.4, 3.500], [.75, 2.500], [1, 1.300]].forEach(([k, v]) => g.addColorStop(k, at(b, v))); fill(c, SACK, g); clip(c, SACK, () => {
      c.fillStyle = lin(c, 0, -12, 0, 6, alpha(at(b, .3), 0), alpha(at(b, .3), .55)); c.fillRect(-40, -12, 80, 20); if (!S.lod) return; if (S.fine) { c.lineWidth = .55; c.strokeStyle = alpha(at(b, 1), .2); c.beginPath(); for (let i = -9; i < 10; i++) { c.moveTo(i * 3.600 * .55, -46); c.quadraticCurveTo(i * 4.300, -24, i * 3.500, 6); } for (let i = 0; i < 15; i++) { const y = -44 + i * 3.400; c.moveTo(-34, y - 1); c.quadraticCurveTo(0, y + 5, 34, y - 1); } c.stroke(); }
      [[-10, -46, -19, -26], [-4, -46, -7, -33], [6, -46, 12, -31], [11, -46, 22, -26]].forEach(([x, y, X, Y]) => line(c, [[x, y], [lerp(x, X, .4), lerp(y, Y, .6)], [X, Y]], alpha(at(b, .9), .55), 1.300, true)); [[-26, -4, -16, .5], [26, -5, 17, 1]].forEach(([x, y, X, Y]) => line(c, [[x, y], [X, Y]], alpha(at(b, .8), .5), 1.200)); for (let i = 0; i < 8; i++) { const x = R.in(-24, 24), y = R.in(-8, 2); el(c, x, y, 2.600, 1.900, alpha(at(b, 4.200), .35)); } // 中の種のふくらみ
      c.fillStyle = alpha(at(b, 5), .5); c.beginPath(); sliver(c, -26, -14, -15, -36, 3, -2); c.fill(); });
    // 種の印。本編と同じ字を、緑の染料で刷ってある
    { const W = window.HV && HV.WORDS && HV.WORDS.sil, col = S.plain ? at(b, .9) : S.ice ? '#3f7f8a' : '#4f7a33'; if (W) HV.pen.glyph(c, 'sil', 1, -19, 24, alpha(col, .92), 2.600); else { line(c, [[1, -9], [1, -24]], col, 2.200); [-1, 1].forEach(s => fill(c, pathOf(p => A.leaf(p, 1, -21, -PI / 2 + s, 10, .4)), col)); } }
    // しばったひもと、紙の札
    E.cord(c, [[-13, -47.500], [-5, -45.300], [5, -45.300], [13, -47.500]], 3.600, rp, S, { lw: 1.600, v: 3 }); E.cord(c, [[5, -45.500], [13, -40], [14, -32]], 2, rp, S, { lw: 1.300, v: 3 }); E.cord(c, [[4, -45.500], [8, -38], [5, -33]], 2, rp, S, { lw: 1.300, v: 3 }); el(c, 5, -46, 3, 2.500, at(rp, 3.100), ink, 1.200);
    if (S.lod && !S.hurt) { const p = shape([[-22, -11], [-13.500, -12.500], [-12.600, -5], [-21, -3.500]]); fill(c, p, at(S('teal'), 3)); stroke(c, p, alpha(ink, .7), 1); E.stitch(c, [[-22, -11], [-13.500, -12.500], [-12.600, -5], [-21, -3.500], [-22, -11]], at(S('bone'), 4), 1.800, .8); } // つぎ当て
    if (grow) [[-26, -30, 11, -7, .9], [25, -28, 12, 7, .95], [29, -10, 8, 7, .8], [-31, -14, 8, -6, .75]].forEach(q => sprout(c, S, ...q, lf)); if (S.has('bloom') && grow) [[1, -90, 5], [-19, -82, 4], [18, -79, 4]].forEach(([x, y, r], i) => A.flower(c, x, y, r, ['white', 'sky', 'white'][i], i, .92, S.lod, S.line('leaf')));
    if (S.hurt) { // 裂けた横腹から、種がこぼれる
      const q = [[12, -36], [18, -30], [23, -21], [23.5, -12], [19, -3.5], [15, -9], [12.5, -17], [11, -26]], p = shape(q); fill(c, p, S.stone ? '#3d3850' : '#3a2028'); clip(c, p, () => { for (let i = 0; i < 18; i++) seed(c, S, R.in(9, 24), R.in(-20, -3), R() * PI, 1); }); line(c, [...q, q[0]], ink, 2.200, true); line(c, [...q, q[0]], at(b, 4.600), 1.100, true); if (S.lod) [[18, -30, 4, -2], [23, -21, 4, 0], [12.5, -17, -4, 1], [15, -9, -4, 2]].forEach(([x, y, u, v]) => line(c, [[x, y], [x + u, y + v]], at(b, 4.4), .8)); if (S.ground) for (let i = 0; i < (S.lod ? 13 : 6); i++) seed(c, S, 14 + R() * 26, 3 + R() * 7, R() * PI, 1.150); }
    if (S.wet && S.lod && !S.ice) [[-20, -30, 1.300], [10, -38, 1.200]].forEach(q => B.bead(c, ...q)); E.eyes(c, S, 0, -33, { gap: 7.500, k: .8 });
  }
  function seed(c, S, x, y, a, k) { const s = S('bone'); el(c, x, y, 2.700 * k, 1.500 * k, at(s, 4), S.line('wood'), 1, a); if (S.lod) line(c, [[x - cos(a) * 1.700, y - sin(a) * 1.700], [x + cos(a) * 1.700, y + sin(a) * 1.700]], at(S('walnut'), 1.600), .8); }
  A.kinds.sack = { id: 'sack', name: '種のふくろ', crafted: true, unique: true, size: [62, 64], shape: one({ x0: -46, x1: 46, y0: -104, y1: 14 }), draw: sackDraw, anchors: () => ({ mouth: [0, -62], tie: [5, -46], mark: [1, -19] }), box: G => G.box, seeds: [1], states: { normal: 'しばってある', sprout: '芽が出た' } };
})(ObjectArt);
;

/* ==== object-art-phase3-0-h/art/keepsake.js ==== */
/* 大切にされた小さな物（Phase 3.0-H）。オルゴール・七番目の徽章・木のアヒル。
   小さくても、だれかが何度も手に取った跡（はげた塗り・すり減った角・名前の跡）を残す */
(A => {
  'use strict';
  const { rng, lerp, alpha, pathOf, fill, stroke, clip, sliver, memo, TAU } = A, M = A.matter, E = A.soft, B = A.brush, { at, line, lin, el, shape, part, plank, plate, rivet, lathe, barrelLight, hoop, TILT } = M, { sin, cos, PI, abs } = Math, one = box => memo(() => ({ seed: 1, box }));
  const coreOf = (S, name) => S.stone ? A.broken.CORE.rock : S.burnt ? ['#1a1218', '#3a2a30', '#6a4a44', '#a87a5c', '#d8a878'] : A.broken.CORE[name];

  // ===== オルゴール ===== 開いた木箱の上で、小さな踊り子が回る
  const f = M.camera(-.32, 0, 0), X = 27, D = 13, HB = 21, OPEN = 1.900, TX = f(0, HB, 0);
  function case0(c, S) {
    const w = S('wine'), g = S('brass'), v = S('navy'), R = rng(3, 991), ink = S.line('wood'), box = M.solid(f, -X, X, 0, HB, -D, D);
    // ふた。内がわは夜空の布と、小さな鏡
    const lid = (u, t) => { const l = lerp(0, 24, t); return f(lerp(-X, X, u), HB + sin(OPEN) * l, -D + cos(OPEN) * l); }, edge = shape([lid(0, 0), lid(0, 1), lid(1, 1), lid(1, 0)]), th = shape([lid(1, 0), lid(1, 1), [lid(1, 1)[0] + 3, lid(1, 1)[1] + 1.500], [lid(1, 0)[0] + 3, lid(1, 0)[1] + 1.500]]); if (S.lw) { stroke(c, th, ink, S.lw); stroke(c, edge, ink, S.lw); } fill(c, th, at(w, 1.200)); fill(c, edge, at(w, 3.700)); const inn = shape([lid(.055, .06), lid(.055, .9), lid(.945, .9), lid(.945, .06)]); fill(c, inn, lin(c, 0, lid(0, 1)[1], 0, lid(0, 0)[1], at(v, 1.300), at(v, 2.700))); if (S.lod) { clip(c, inn, () => { [[.16, .7], [.3, .42], [.24, .2], [.84, .66], [.72, .3], [.9, .28], [.68, .8], [.1, .4]].forEach(([u, t], i) => { const [x, y] = lid(u, t); fill(c, E.starPath(x, y, i % 3 ? 1.200 : 2.200, 5, .42), S.plain ? at(v, 4) : '#ffe9a6'); }); }); const [mx, my] = lid(.5, .5); el(c, mx, my, 9.500, 9, at(g, 3.300), alpha(ink, .8), 1); el(c, mx, my, 7.800, 7.400, S.plain ? at(S('stone'), 3.600) : S.ice ? '#d6f2fb' : '#b7dcec'); c.fillStyle = '#ffffffb8'; c.beginPath(); sliver(c, mx - 5, my + 2, mx + 1, my - 5.500, 2.200); c.fill(); } stroke(c, inn, alpha(ink, .6), .8);
    // 箱
    if (S.lw) stroke(c, pathOf(p => [box.front, box.side, box.top].forEach(q => p.addPath(M.rim(q)))), ink, S.lw); plank(c, box.side, w, R, { v: 1.300, lod: S.lod, knot: 0 }); plank(c, box.front, w, R, { v: 2.800, lod: S.lod, knot: 0 }); fill(c, M.rim(box.top), at(w, 3.900));
    // 前の窓。歯車と、突起のついた筒
    const win = part(box.front, .16, .84, .2, .78), wp = M.rim(win); fill(c, wp, S.stone ? '#3d3850' : '#1d1230'); clip(c, wp, () => { const [x0, y0] = win(0, .5), [x1, y1] = win(1, .5), h = win(0, 1)[1] - win(0, 0)[1]; c.save(); c.translate((x0 + x1) / 2 + 2, (y0 + y1) / 2); c.rotate(Math.atan2(y1 - y0, x1 - x0)); const L = (x1 - x0) * .36; c.fillStyle = lin(c, 0, -h * .38, 0, h * .38, at(g, 4.600), at(g, 3.300), at(g, 1.300)); c.fillRect(-L, -h * .36, L * 2, h * .72); if (S.lod) for (let i = 0; i < 24; i++) el(c, -L + 1.500 + (i * 7.300) % (L * 2 - 3), -h * .28 + (i * 3.700) % (h * .56), .75, .75, at(g, i % 2 ? 5 : .8)); gear(c, S, -L - 4.500, 0, 4.800, g); c.restore(); }); stroke(c, wp, at(g, 3.300), 1.700); if (S.lod) stroke(c, wp, alpha(at(g, 5), .8), .5);
    [[0, .09], [.91, 1]].forEach(([a, b]) => plate(c, part(box.front, a, b, 0, 1), g, { v: 3 - a, lod: S.lod, ink: alpha(S.line('metal'), .9) })); [-X + 2.500, X - 2.500].forEach(x => { const [a, b] = f(x, 0, D); el(c, a, b + 1.400, 3, 2.400, at(g, 2.700), S.lw ? S.line('metal') : null, 1.200); });
    // 舞台：丸い鏡の台
    const [sx, sy] = TX; el(c, sx, sy, 17, 17 * TILT, at(g, 3.600), S.lw ? alpha(ink, .9) : null, 1.200); el(c, sx, sy - .6, 14.500, 14.500 * TILT, S.plain ? at(S('stone'), 4) : S.ice ? '#dcf5fc' : '#9fcfe4'); if (S.lod) { c.fillStyle = '#ffffff90'; c.beginPath(); sliver(c, sx - 10, sy + .4, sx + 3, sy - 3, 1.600); c.fill(); }
    // ぜんまいの柄
    const k = f(X, 11, 0), q = [[k[0], k[1]], [k[0] + 7, k[1] + .4], [k[0] + 7.500, k[1] + 7.500]]; line(c, q, S.line('metal'), 4.200); line(c, q, at(g, 3), 2.200); el(c, q[2][0], q[2][1] + 1, 2.700, 2.700, at(S('bone'), 4), S.lw ? S.line('metal') : null, 1.300);
  }
  function gear(c, S, x, y, r, g) { const p = pathOf(k => { for (let i = 0; i < 20; i++) { const a = i / 20 * TAU, d = i % 4 < 2 ? r : r * .76; i ? k.lineTo(x + cos(a) * d, y + sin(a) * d) : k.moveTo(x + d, y); } k.closePath(); }); fill(c, p, at(g, 3.300)); el(c, x, y, r * .3, r * .3, at(g, .5)); }
  /* 踊り子。a は向き（0 正面）。横の幅を cos で縮め、背中では顔を描かない */
  function dancer(c, S, a) {
    const [x, y] = TX, n = S('china'), pk = S('rose'), h = S('walnut'), ink = S.ink('petal'), k = cos(a), w = max2(abs(k), .3) * (k < 0 ? -1 : 1), back = k < 0, L = (q, col, t) => { line(c, q, ink, t + 1.700, true); line(c, q, col, t, true); }; c.save(); c.translate(x, y - 1); c.scale(w, 1); const skin = S.plain ? at(n, 4) : S.ice ? '#dff2f8' : '#ffe6d2';
    L([[0, 0], [.4, -8], [0, -14]], skin, 1.900); L([[0, -13], [6.500, -9.500], [2, -6.500]], skin, 1.700); // 軸足と、曲げた足
    const tutu = pathOf(p => { p.moveTo(-12.500, -13.500); for (let i = 0; i < 7; i++) p.quadraticCurveTo(-12.500 + i * 3.570 + 1.800, -9.800 + (i % 2) * .8, -12.500 + (i + 1) * 3.570, -13.500); p.quadraticCurveTo(7, -18.500, 2.700, -20); p.lineTo(-2.700, -20); p.quadraticCurveTo(-7, -18.500, -12.500, -13.500); p.closePath(); }); if (S.lw) stroke(c, tutu, ink, 1.800); fill(c, tutu, lin(c, -12, -18, 12, -11, at(pk, 4.700), at(pk, 3.700), at(pk, 2.500))); if (S.lod) [[-7, -13], [-2.500, -12.500], [2.500, -12.500], [7, -13]].forEach(([X, Y]) => line(c, [[X * .3, -19], [X, Y]], alpha(at(pk, 2), .7), .7));
    const bod = shape([[-2.800, -26], [2.800, -26], [2.500, -19.500], [-2.500, -19.500]]); stroke(c, bod, ink, 1.700); fill(c, bod, at(pk, 3.200)); // 腕は頭の上で輪になる
    L([[-2.600, -25.500], [-7.500, -30.500], [-5, -37], [-.6, -39.500]], skin, 1.500); L([[2.600, -25.500], [7.500, -30.500], [5, -37], [.6, -39.500]], skin, 1.500); el(c, 0, -30.600, 3.900, 4.200, skin, ink, 1.300); fill(c, pathOf(p => { p.arc(0, -31.200, 4.100, back ? 0 : PI * .98, back ? TAU : PI * 2.020); p.closePath(); }), at(h, 2.200)); el(c, 0, -36, 2, 1.900, at(h, 2.400), ink, .9); if (S.lod && !back) { line(c, [[-2.300, -30.200], [-1.100, -29.900]], ink, .7); line(c, [[1.100, -29.900], [2.300, -30.200]], ink, .7); if (!S.plain) { el(c, -2.200, -28.700, .8, .5, '#ff9b8f'); el(c, 2.200, -28.700, .8, .5, '#ff9b8f'); } } c.restore(); }
  const max2 = (a, b) => a > b ? a : b, spinA = t => t * 2.300;
  function musicDraw(c, G, o = {}) {
    const S = E.skin(o), spin = S.has('spin') && !S.ice && !S.stone && !S.pale; E.ground(c, S, 60, 1.500, 2, 6); if (S.hurt) { case0(c, S); const p = shape([[-6, -40], [-2, -33], [-5, -29], [1, -23]]); void p; crackMirror(c, S); spring(c, S); } else case0(c, S); if (!spin || o.calm) dancer(c, S, S.pale ? 2.600 : -.25); // 回っている間は musicLive が描く。選ぶ形を測るとき（calm）は、ここで描いて輪郭に含める
    if (S.wet && S.lod) { [[-18, -10, 1.300], [14, -33, 1.300], [23, -8, 1.200]].forEach(q => B.bead(c, ...q)); M.sheen(c, [[-22, -17, 7, 1, 1.500]]); } E.eyes(c, S, 0, -9, { gap: 7, k: .72 });
  }
  // こわれた姿。鏡が割れ、ばねが飛び出す
  function crackMirror(c, S) { const g = coreOf(S, 'china'), v = S('velvet'), q = [[14, 1], [17, -4], [13, -8], [19, -12], [16, -17], [25, -19], [25, 0]].map(([x, y]) => [x + 1, y + 1]), p = shape(q), box = M.solid(f, -X, X, 0, HB, -D, D), fr = M.rim(box.front); clip(c, fr, () => { fill(c, p, S.stone ? '#3d3850' : '#1f1220'); line(c, q, S.line('wood'), 3.200); line(c, q, at(coreOf(S, 'wood'), 3.300), 1.600); }); void v; const L = [[-5, -47], [-1, -40], [-5, -36], [2, -31]]; line(c, L, S.line('glass'), 2); line(c, L.map(([x, y]) => [x + .8, y + .4]), at(g, 4), .9); if (S.ground) [[-34, 6, 7, .2], [33, 7, 8, -.2]].forEach(([x, y, l, a]) => { const t = shape([[x, y], [x + l, y - 2 + a * 6], [x + l * .7, y + 2.600]]); stroke(c, t, S.line('wood'), 1.500); fill(c, t, at(coreOf(S, 'wood'), 3)); }); }
  function spring(c, S) { const g = S('brass'), q = Array.from({ length: 40 }, (_, i) => { const t = i / 39; return [20 + t * 15 + cos(t * 34) * 3.200, -13 - t * 11 + sin(t * 34) * 2.400]; }); line(c, q, S.line('metal'), 2.800, true); line(c, q, at(g, 3.700), 1.300, true); }
  function musicLive(c, G, o = {}) { const S = E.skin(o); if (S.has('spin') && !S.ice && !S.stone && !S.pale) dancer(c, S, spinA(S.t)); }
  A.kinds.musicbox = { id: 'musicbox', name: 'オルゴール', crafted: true, unique: true, size: [62, 64], shape: one({ x0: -42, x1: 46, y0: -72, y1: 14 }), draw: musicDraw, live: musicLive, anchors: () => ({ dancer: [TX[0], TX[1] - 22], crank: [f(X, 11, 0)[0] + 7.500, f(X, 11, 0)[1] + 8.500], stage: TX, lid: [0, -46] }), box: G => G.box, seeds: [1], states: { normal: '止まっている', spin: '回っている', pale: '言葉を失った' } };

  // ===== 七番目の徽章 ===== 校章と同じ盾。ただし、塔が七本。小さくても数えられるよう、塔と塔の間を空ける
  const CY = -33, shield = k => pathOf(p => { p.moveTo(-25 * k, -25 * k); p.quadraticCurveTo(-13 * k, -22 * k, 0, -28 * k); p.quadraticCurveTo(13 * k, -22 * k, 25 * k, -25 * k); p.bezierCurveTo(27 * k, -4 * k, 24 * k, 14 * k, 0, 28 * k); p.bezierCurveTo(-24 * k, 14 * k, -27 * k, -4 * k, -25 * k, -25 * k); p.closePath(); }), OUT = shield(1), MID = shield(.8);
  const TOWERS = [[-15.6, 9], [-10.4, 13], [-5.200, 17], [0, 22.500], [5.200, 17], [10.400, 13], [15.600, 9]];
  function broochDraw(c, G, o = {}) {
    const S = E.skin(o), g = S('brass'), v = S('velvet'), n = S('navy'), w = S('bone'), ink = S.line('metal'); E.ground(c, S, 50, 1, 1, 5);
    // うしろの帯。床に折れて、徽章を支える
    [[-1, 0], [1, .8]].forEach(([s, d]) => { const p = shape([[s * 2, -20], [s * 13, -20], [s * 22, -1.500], [s * 16, .5], [s * 12, 5], [s * 5, 1]]); if (S.lw) stroke(c, p, S.ink('cloth'), S.lw); fill(c, p, lin(c, 0, -20, 0, 4, at(n, 1.200), at(n, 3.200 - d), at(n, 2.200 - d))); if (S.lod) { line(c, [[s * 6, -14], [s * 9, 0]], at(w, 4.300), 1.700); line(c, [[s * 13, -14], [s * 18.500, -2]], alpha(at(w, 4.300), .9), 1.200); } });
    c.save(); c.translate(0, CY); c.rotate(-.05); if (S.lw) stroke(c, OUT, ink, S.lw); fill(c, OUT, lin(c, -20, -26, 20, 24, [0, at(g, 4.900)], [.35, at(g, 3.600)], [.7, at(g, 2.300)], [1, at(g, 1.400)])); if (S.lod) { c.save(); c.scale(.93, .93); stroke(c, OUT, alpha(at(g, 5), .8), .8); c.restore(); [[-21.500, -21.500], [21.500, -21.500], [0, 24]].forEach(([x, y]) => rivet(c, x, y, 1.700, g)); }
    stroke(c, MID, alpha(ink, .95), 1.600); fill(c, MID, lin(c, -14, -20, 14, 20, at(v, 3.100), at(v, 2.200), at(v, 1))); clip(c, MID, () => {
      TOWERS.forEach(([x, h], i) => { const y = 4 - abs(i - 3) * .3, t = i === 3 ? 3.900 : 3.300, p = shape([[x - t / 2, y], [x - t / 2, y - h + 2.200], [x - t * .68, y - h + 2.200], [x, y - h - 2.200], [x + t * .68, y - h + 2.200], [x + t / 2, y - h + 2.200], [x + t / 2, y]]); if (S.lod) { c.save(); c.translate(.8, .8); fill(c, p, alpha(at(v, 0), .8)); c.restore(); } fill(c, p, S.plain ? at(w, 4.300) : i === 3 ? at(g, 5) : lin(c, x - t / 2, 0, x + t / 2, 0, at(g, 4.800), at(g, 3.400))); if (S.fine) el(c, x, y - h + 4, .55, .9, at(v, .6)); });
      line(c, [[-20, 6.600], [0, 8], [20, 6.600]], at(g, 4), 1.500, true); if (S.lod) { fill(c, E.starPath(0, 14, 4, 4, .36), S.plain ? at(w, 4.300) : '#fff3bd'); c.fillStyle = alpha('#ffffff', S.plain ? .16 : .28); c.beginPath(); sliver(c, -19, -4, -9, -21, 4.600, -2.500); c.fill(); } });
    if (S.lod && !S.plain) { const [x, y] = [21, -24]; line(c, [[x - 4, y], [x + 4, y]], '#fffdf0', 1.100); line(c, [[x, y - 4.500], [x, y + 4.500]], '#fffdf0', 1.100); }
    if (S.hurt) { const q = [[13, -30], [9, -20], [13, -13], [6, -7], [11, 1], [4, 9], [8, 16], [3, 32]], k = coreOf(S, 'china'), d = S.stone ? '#3d3850' : '#140f28'; clip(c, OUT, () => { line(c, q, d, 3.800); line(c, q.map(([x, y]) => [x + 1.400, y + .3]), at(k, 3.700), 1.300); line(c, [[6, -7], [-2, 9.500], [-12, 8]], d, 2); }); }
    c.restore(); if (S.hurt && S.ground) [[27, 5, 5], [-26, 6, 3.600]].forEach(([x, y, r]) => { const p = shape([[x - r, y], [x - r * .3, y - r * .9], [x + r, y - r * .3], [x + r * .5, y + r * .5]]); stroke(c, p, ink, 1.500); fill(c, p, at(v, 2.600)); line(c, [[x - r, y], [x - r * .3, y - r * .9], [x + r, y - r * .3]], at(g, 4.300), 1.300); });
    if (S.wet && S.lod) [[-14, -48, 1.500], [14, -30, 1.300], [3, -14, 1.300]].forEach(q => B.bead(c, ...q)); E.eyes(c, S, 0, CY + 8, { gap: 6.500, k: .72, mouth: 0 }); void rng; void hoop; void lathe; void barrelLight; void TAU;
  }
  A.kinds.brooch = { id: 'brooch', name: '七番目の徽章', crafted: true, unique: true, size: [60, 60], shape: one({ x0: -36, x1: 38, y0: -68, y1: 14 }), draw: broochDraw, anchors: () => ({ center: [0, CY], top: [0, -61], ribbon: [0, -6] }), box: G => G.box, seeds: [1], states: { normal: '塔が七本' } };

  // ===== 木のアヒル ===== ひもで引く車つき。しっぽに、よみとれない名前
  const DUCK = pathOf(p => { p.moveTo(-30, -27); p.quadraticCurveTo(-21, -27, -15, -23); p.quadraticCurveTo(-6, -20, 1, -24); p.bezierCurveTo(4, -28, 3, -33, 6, -38); p.bezierCurveTo(10, -46, 25, -46, 27, -35); p.bezierCurveTo(28, -28, 23, -25, 22, -20); p.bezierCurveTo(24, -11, 16, -5, 3, -5); p.bezierCurveTo(-12, -4.500, -25, -8, -28, -17); p.quadraticCurveTo(-29, -22, -30, -27); p.closePath(); }), HEAD = pathOf(p => { p.moveTo(0, -28); p.bezierCurveTo(3, -48, 30, -50, 30, -34); p.quadraticCurveTo(28, -26, 23, -25); p.quadraticCurveTo(12, -21, 0, -28); p.closePath(); });
  const wheel = (c, S, x, y, r, cols) => { el(c, x + 1, y + .4, r, r, at(S('oak'), .7), S.lw ? S.line('wood') : null, S.lw); el(c, x, y, r, r, at(cols, 2.900), S.lw ? S.line('wood') : null, S.lw * .8); if (!S.lod) return; c.strokeStyle = at(cols, 4.300); c.lineWidth = 1; c.beginPath(); c.arc(x, y, r * .8, PI * .8, PI * 1.700); c.stroke(); el(c, x, y, r * .34, r * .34, at(S('brass'), 3.400), alpha(S.line('metal'), .9), .9); };
  function duckBody(c, S) {
    const y = S('sun'), g = S('teal'), o = S('orange'), w = S('pine'), ink = S.line('wood'), R = rng(4, 992); const bill = pathOf(p => { p.moveTo(26, -39); p.quadraticCurveTo(33, -39, 37.500, -35.500); p.quadraticCurveTo(38, -32.500, 33, -31.500); p.quadraticCurveTo(28, -30.500, 25, -32); p.closePath(); }); if (S.lw) stroke(c, bill, ink, S.lw); fill(c, bill, lin(c, 0, -39, 0, -31, at(o, 4), at(o, 2.300))); if (S.lod) line(c, [[27, -35], [32, -34.700], [36.500, -35]], alpha(at(o, .8), .9), .9, true);
    if (S.lw) stroke(c, DUCK, ink, S.lw); fill(c, DUCK, lin(c, 0, -42, 0, -4, at(y, 4.400), at(y, 3.500), at(y, 2.200))); clip(c, DUCK, () => {
      fill(c, HEAD, lin(c, 4, -45, 26, -26, at(g, 4.100), at(g, 2.900), at(g, 1.900))); line(c, [[0, -27.500], [11, -23], [24, -24.500]], at(S('white'), 4.500), 2.600, true); if (!S.lod) return; c.fillStyle = lin(c, 0, -14, 0, -4, alpha(at(y, .3), 0), alpha(at(y, .3), .5)); c.fillRect(-32, -14, 60, 11);
      // すり切れた塗り。下の木が出る
      if (!S.plain) [[15, -44.500, 5, 1.400, .1], [-29, -25, 2.400, 3, 0], [-19, -9, 4, 1.500, .3], [18, -10, 3, 1.800, -.5], [-3, -21.500, 3.500, 1, .1]].forEach(([a, b, rx, ry, r]) => { el(c, a, b, rx, ry, at(w, 3.200), 0, 0, r); line(c, [[a - rx * .6, b], [a + rx * .6, b]], alpha(at(w, 1.500), .7), .6); }); for (let i = 0; i < 6; i++) { const a = R.in(-24, 14), b = R.in(-19, -8); line(c, [[a, b], [a + R.in(4, 8), b + R.pm(1)]], alpha(at(y, 1.700), .35), .7); } c.fillStyle = alpha('#ffffff', S.plain ? .25 : .65); c.beginPath(); sliver(c, 8, -34, 14, -43, 2, -1.500); sliver(c, -25, -20, -12, -20.500, 1.500, 1.500); c.fill(); });
    // はね
    const wg = pathOf(p => { p.moveTo(-15, -17.500); p.quadraticCurveTo(-3, -23, 8, -17); p.quadraticCurveTo(6, -8.500, -4, -8); p.quadraticCurveTo(-12, -9, -20, -13.500); p.quadraticCurveTo(-17, -15, -15, -17.500); p.closePath(); }); if (S.lw) stroke(c, wg, alpha(ink, .95), 1.600); fill(c, wg, lin(c, 0, -20, 0, -8, at(y, 4.900), at(y, 3.100))); if (S.lod) { line(c, [[-15, -13], [-6, -12], [3, -13.500]], alpha(at(y, 1.300), .8), .9, true); line(c, [[-10, -16.500], [-2, -16], [5, -16.500]], alpha(at(y, 1.300), .7), .9, true); }
    // 目は、ていねいに塗られた一つの点
    if (!S.has('awake')) { el(c, 18.500, -36.500, 2.500, 2.900, S.stone || S.pale ? at(S('stone'), .4) : '#1f1a30'); el(c, 17.700, -37.700, .9, 1, '#ffffff'); }
    if (S.lod) { const p = S.stone || S.pale ? alpha(at(y, .6), .7) : S.ice ? '#2f6a90' : '#7a3340'; c.lineCap = 'round'; c.lineWidth = .95; [['M-27.4-23.4q2.2-.8 2 .8t-1.600 2', .85], ['M-24.200-22.600v1.400m1.100-1.700q1.400 1.300-.5 3.600', .8], ['M-21.200-20.800q2.300-.7 1.500 1.200m-1.600.7l.7.7', .6], ['M-17.900-20q1.500.5.300 2.200', .42], ['M-15.400-18.600h1', .3]].forEach(([d, a]) => { c.strokeStyle = alpha(p, a); c.stroke(new Path2D(d)); }); } // 小さな子の字。すれて、読めない
  }
  const BASE = pathOf(p => { p.moveTo(-23, -8.500); p.lineTo(23, -8.500); p.quadraticCurveTo(27, -7, 25, -4); p.lineTo(-24, -4); p.quadraticCurveTo(-27, -6.500, -23, -8.500); p.closePath(); });
  function duckDraw(c, G, o = {}) {
    const S = E.skin(o), rd = S('red'), w = S('oak'), ink = S.line('wood'); E.ground(c, S, 54, 1.500, 1, 5); // 引きひもと、木の玉
    const q = E.spline([[24, -6], [31, -2], [34, 4.500], [27, 7.500], [35, 9], [41, 5.500]], 5); E.cord(c, S.up ? E.spline([[24, -6], [29, 0], [28, 7], [31, 12]], 5) : q, 1.600, S('rope'), S, { lw: 1.300, v: 3.600 }); const e = S.up ? [31, 12.500] : [42.500, 5]; el(c, e[0], e[1], 3.300, 3.300, at(rd, 3), S.lw ? ink : null, S.lw * .8); if (S.lod) el(c, e[0] - 1, e[1] - 1.200, 1.100, .9, at(rd, 4.800));
    wheel(c, S, -10, -4, 5, rd); wheel(c, S, 20, -4, 5, rd); if (S.lw) stroke(c, BASE, ink, S.lw); fill(c, BASE, lin(c, 0, -9, 0, -3, at(w, 4), at(w, 2.200)));
    if (S.hurt) { const L = [[-12, -60], [-9, -27], [-13, -22], [-8, -17], [-12, -12], [-9, -3], [-10, 20]], mv = A.broken.turn(-6.500, 3.500, -17, -12, -6), R = rng(5, 993); A.broken.cleave(c, g => duckBody(g, S), L.slice().reverse(), mv); A.broken.splinter(c, R, [[-9.500, -24.500], [-9.500, -6]], mv, coreOf(S, 'wood'), ink, 5, S.lod ? 5 : 3); } else duckBody(c, S);
    if (S.hurt) { if (S.ground) { c.save(); c.translate(-34, 5); c.scale(1, .5); wheel(c, S, 0, 0, 6, rd); c.restore(); } } else wheel(c, S, -17, -1.500, 6.200, rd); wheel(c, S, 13, -1.500, 6.200, rd);
    if (S.wet && S.lod) [[-8, -19, 1.200], [24, -43, 1.200], [18, -14, 1.200]].forEach(q => B.bead(c, ...q)); E.eyes(c, S, 17.500, -36, { gap: 4, k: .62, mouth: 0 }); void part; void TILT;
  }
  A.kinds.duck = { id: 'duck', name: '木のアヒル', crafted: true, unique: true, size: [56, 40], shape: one({ x0: -48, x1: 50, y0: -54, y1: 18 }), draw: duckDraw, anchors: () => ({ back: [-6, -22], head: [16, -44], tail: [-26, -20], string: [42, 5] }), box: G => G.box, seeds: [1], slim: 4, states: { normal: 'ひもつき' } };
})(ObjectArt);
;

/* ==== object-art-phase3-0-h/art/relics.js ==== */
/* 谷と書庫の石、温室のぬし（Phase 3.0-H）。名のない石碑・石の柱・大カブさま。
   人が作った物（面と角がある）と、育った物（丸みとしわ）を、輪郭の違いで分ける */
(A => {
  'use strict';
  const { rng, lerp, mix, alpha, pathOf, fill, stroke, clip, sliver, memo, TAU } = A, M = A.matter, E = A.soft, B = A.brush, { at, line, lin, el, shape, part, plate, rivet, lathe, barrelLight, hoop, TILT } = M, { sin, cos, PI, abs, min, max } = Math, one = box => memo(() => ({ seed: 1, box }));
  const coreOf = (S, name) => S.burnt ? ['#1a1218', '#3a2a30', '#6a4a44', '#a87a5c', '#d8a878'] : A.broken.CORE[name];
  const speck = (c, S, R, n, x0, x1, y0, y1, cols, k = 1) => { for (let i = 0; i < n; i++) el(c, R.in(x0, x1), R.in(y0, y1), R.in(.5, 1.800) * k, R.in(.4, 1.100) * k, alpha(at(cols, i % 3 ? .9 : 4.800), .32)); };
  // 地衣。乾いた石の上の、丸く薄い色のしみ
  const lichen = (c, S, R, list) => { if (!S.lod || S.burnt || S.pale) return; const l = S('lichen'); list.forEach(([x, y, r]) => { for (let i = 0; i < (S.fine ? 9 : 4); i++) { const a = R() * TAU, d = R() * r; el(c, x + cos(a) * d, y + sin(a) * d * .8, R.in(.18, .42) * r, R.in(.14, .3) * r, alpha(at(l, R.in(2.200, 4.200)), .6)); } }); };

  // ===== 名のない石碑 ===== 「わすれてくれて、ありがとう」
  const KANA = { わ: 'M3 1V9M1 3.600L5 3L1.400 7.600Q5 3.500 7 4.500Q9.200 6.500 5.500 9', す: 'M1.200 3H8.800M5.400 1V5.200Q5.600 7 4.300 7Q3 6.900 3.200 5.600Q3.700 4.500 5.200 5.200Q6 7.500 3.800 9.400', れ: 'M3 1V9M1 3.600L5 3L1.400 7.600Q5 2.600 6.300 3.700V7.900Q7 9.300 9.200 7.500', て: 'M1.200 2.500H8.800Q4 3.200 4 6Q4.200 8.600 7 8.900', く: 'M6.800 1L2.800 5L7 9', あ: 'M1.600 3H8.200M4.200 1.200Q3.800 5.500 4.600 8.600M6.600 4.200Q5.500 8.500 2.800 8.600Q1.200 8.200 2.200 6.500Q4.500 4.400 7.200 5.200Q9 6.200 8 7.900Q7.200 9 6 9.200', り: 'M3 1.600Q2.200 4.500 3.200 5.600M6.800 1.200Q7.800 6.500 4.200 9.200', が: 'M1.200 3.400H5.600Q6.600 3.600 5.800 7.200Q5.200 9.200 3.600 8M4 1.200Q3.200 6 1.400 8.800M7.200 3.200Q8.400 4.600 8.600 6.200M7.800 .8L8.600 2M9.200 .3L9.900 1.500', と: 'M3.200 1.200L4.200 4.400M8 3.200Q2.200 5.200 2.200 7.200Q2.600 9 8.200 8.600', う: 'M3.600 1.200L6.200 2M2.400 4.400Q7.600 2.800 7.400 5.600Q7 8.200 4 9.300' }, INK = {}; for (const k in KANA) INK[k] = new Path2D(KANA[k]);
  // 彫った字。右下の縁に光、左上に影
  function carve(c, str, x, y, size, dark, lit) { const w = [...str].length * size * 1.060; c.lineCap = c.lineJoin = 'round'; [...str].forEach((k, i) => { c.save(); c.translate(x - w / 2 + i * size * 1.060, y); c.scale(size / 10, size / 10); c.save(); c.translate(.7, .8); c.strokeStyle = lit; c.lineWidth = 1.300; c.stroke(INK[k]); c.restore(); c.strokeStyle = dark; c.lineWidth = 1.500; c.stroke(INK[k]); c.restore(); }); }
  const STONE = pathOf(p => { p.moveTo(-31, 2); p.lineTo(-30, -52); p.bezierCurveTo(-29, -74, -14, -85, 1, -85); p.bezierCurveTo(10, -85, 14, -81.500, 17, -79); p.lineTo(20, -79.500); p.bezierCurveTo(27, -72, 30, -62, 30, -51); p.lineTo(31, 2); p.closePath(); }), THICK = pathOf(p => { p.moveTo(-4, -84.500); p.bezierCurveTo(16, -90, 39, -78, 38.500, -53); p.lineTo(39, -.5); p.lineTo(31, 2); p.lineTo(30, -51); p.bezierCurveTo(29, -70, 18, -84, -4, -84.500); p.closePath(); });
  function slab(c, S) {
    const s = S('stone'), ink = S.line('stone'), R = rng(3, 1001); if (S.lw) { stroke(c, THICK, ink, S.lw); stroke(c, STONE, ink, S.lw); } fill(c, THICK, lin(c, 0, -86, 0, 0, at(s, 2.900), at(s, 1.200), at(s, .7))); fill(c, STONE, lin(c, -28, -82, 26, 0, [0, at(s, 4.700)], [.35, at(s, 3.900)], [.75, at(s, 3)], [1, at(s, 2.100)])); clip(c, STONE, () => {
      if (S.lod) { speck(c, S, R, S.fine ? 60 : 20, -30, 30, -84, 0, s); [[-22, -20, 17, 6, .2], [12, -70, 14, 5, -.3], [18, -14, 12, 6, .1]].forEach(([x, y, a, b, r]) => el(c, x, y, a, b, alpha(at(s, 2), .16), 0, 0, r)); line(c, [[24, -66], [18, -60], [19.500, -53], [14, -48]], alpha(at(s, .7), .6), .9); line(c, [[25, -65.500], [19, -59.500]], alpha(at(s, 5), .5), .7); }
      c.fillStyle = lin(c, 0, -14, 0, 2, alpha('#3e5140', 0), alpha(S.stone || S.burnt || S.pale ? at(s, .6) : '#3e5140', .5)); c.fillRect(-34, -14, 70, 18); });
    // ひとまわり内がわの彫り枠と、字
    const rim = pathOf(p => { p.moveTo(-24, -9); p.lineTo(-23.500, -52); p.bezierCurveTo(-22, -70, -11, -78, 0, -78); p.bezierCurveTo(12, -78, 23, -68, 23.500, -51); p.lineTo(24.500, -9); }); if (S.lod) { c.save(); c.translate(.8, .9); stroke(c, rim, alpha(at(s, 5), .8), 1.100); c.restore(); stroke(c, rim, alpha(at(s, 1), .75), 1.200); }
    const d = alpha(at(s, .2), .92), l = alpha(at(s, 5), .75); if (S.lod) { carve(c, 'わすれて', 0, -59, 9.800, d, l); carve(c, 'くれて', 0, -46, 9.800, d, l); carve(c, 'ありがとう', .4, -30.500, 8.900, d, l); } else [[-17, -54, 17], [-13, -41, 13], [-20, -26, 20]].forEach(([a, y, b]) => line(c, [[a, y], [b, y]], alpha(at(s, .5), .7), 3));
    line(c, [[-28.500, -50], [-27, -60], [-21, -72], [-8, -81.500]], alpha(at(s, 5), .9), 1.600, true); lichen(c, S, R, [[-21, -70, 7], [22, -36, 5], [-26, -18, 6], [9, -81, 5]]);
  }
  function graveDraw(c, G, o = {}) {
    const S = E.skin(o), R = rng(4, 1002), lf = S('leaf'), ms = S('moss'), w = S.stone || S.pale || S.burnt; E.ground(c, S, 74, 1, 4, 7); c.save(); c.rotate(-.022);
    if (S.hurt) B.split(c, S, R, g => slab(g, S), { line: [[-60, -70], [-29, -62], [-19, -66], [-9, -57], [1, -61], [11, -52], [21, -55], [31, -46], [40, -49], [60, -44]], move: [5, 1.5, 11, 34, -46], core: coreOf(S, 'rock'), wide: u => 1.500 + sin(u * PI) * 3, dir: 1, gap: 0, within: mv => pathOf(p => { p.addPath(STONE); p.addPath(THICK); p.addPath(STONE, new DOMMatrix(mv)); p.addPath(THICK, new DOMMatrix(mv)); }) }); else slab(c, S);
    // 上に張りついた苔
    if (S.lod && !w) for (let i = 0; i < (S.fine ? 34 : 12); i++) { const u = R(), a = lerp(-2.700, -1.500, u), x = -1 + cos(a) * 30, y = -52 + sin(a) * 32; el(c, x + R.pm(2), y + R.in(-1.500, 2), R.in(1.200, 2.600), R.in(.9, 1.600), at(ms, R.in(1.500, 4.300) - u)); } c.restore();
    if (S.hurt && S.ground) [[43, 5, 6.500], [-40, 6, 4]].forEach(q => A.broken.chunk(c, R, ...q, S('stone').slice(0, 5), coreOf(S, 'rock'), S.line('stone'), S.lod));
    // 根もとの草と、だれかが置いた小さな花
    if (!S.up) { const g = lf.slice(1, 5); if (S.lw) { [[-30, 4, 13, 6], [30, 5, 12, 6], [-12, 6, 8, 5]].forEach(([x, y, h, n]) => A.tuft(c, x, y, h, S.burnt ? S('bark').slice(1, 4) : g, rng(x + 50, 5), n, 1.100)); } const col = w ? 'stone' : 'white'; [[-24, -1, 4.600], [-17, 4, 5.200], [-9.500, .5, 4.200], [21, 2.500, 4.600], [27, -3, 3.600]].forEach(([x, y, r], i) => { line(c, [[x, y], [x + (i % 2 ? 1 : -1), y + 5]], at(lf, 2), 1.200); if (!S.burnt) A.flower(c, x, y, r, i === 1 || i === 4 ? (w ? 'stone' : 'sky') : col, i * .7, .86, S.lod, S.line('leaf')); }); }
    if (S.bloom && !S.burnt) [[-31, -46, 5], [-27, -60, 4.200], [31, -30, 5], [28, -66, 4]].forEach(([x, y, r], i) => { B.leafy(c, S, x, y, i < 2 ? PI - .4 : -.4, 9, .36, 2, lf, 3, { ink: .6 }); A.flower(c, x, y, r, w ? 'stone' : i % 2 ? 'pink' : 'white', i, .9, S.lod, S.line('leaf')); });
    if (S.wet && S.lod) { M.sheen(c, [[-24, -58, 18, 1.200, 1.550], [14, -72, 14, 1, 1.550]]); [[-18, -20, 1.400], [20, -24, 1.300]].forEach(q => B.bead(c, ...q)); } E.eyes(c, S, 0, -68, { gap: 6.500, k: .72, mouth: 0 });
  }
  A.kinds.gravestone = { id: 'gravestone', name: '名のない石碑', crafted: true, unique: true, size: [70, 86], shape: one({ x0: -54, x1: 56, y0: -96, y1: 16 }), draw: graveDraw, anchors: () => ({ words: [0, -42], top: [2, -86], flowers: [-16, 2] }), box: G => G.box, seeds: [1], states: { normal: '花がある' } };

  // ===== 石の柱 =====
  const H1 = -168; // 柱身の上端
  function column(c, S, wordless) {
    const s = S('stone'), g = S('brass'), ink = S.line('stone'), R = rng(5, 1003), y0 = -17, r = y => lerp(20.500, 18.300, (y - y0) / (H1 - y0));
    // 台座：四角い段と、丸い輪
    const step = (y, h, w, v) => { const f = M.camera(-.32, 0, y), b = M.solid(f, -w, w, 0, h, -w * .5, w * .5), hull = pathOf(p => [b.front, b.side, b.top].forEach(q => p.addPath(M.rim(q)))); if (S.lw) stroke(c, hull, ink, S.lw); fill(c, M.rim(b.side), at(s, v - 1.700)); fill(c, M.rim(b.front), lin(c, -w, 0, w, 0, at(s, v + .3), at(s, v - .4))); fill(c, M.rim(b.top), at(s, v + 1.100)); if (S.lod) line(c, [b.front(0, 0), b.front(1, 0)], alpha(at(s, 5), .9), 1); return b; }; step(0, 9, 29, 3.100); const ring = (a, b, k, v = 0, how = 'matte', cols = s) => { const p = lathe([[a, k], [(a + b) / 2, k + 1.400], [b, k]]); if (S.lw) stroke(c, p, ink, S.lw * .9); fill(c, p, barrelLight(c, -k - 1, k + 1, cols, how, v)); }; ring(-17, -9.500, 23.500);
    // 柱身：縦のみぞ
    const b = lathe([[H1, r(H1)], [y0, r(y0)]]); if (S.lw) stroke(c, b, ink, S.lw); fill(c, b, barrelLight(c, -20.500, 20.500, s, 'matte')); clip(c, b, () => {
      const n = 9; for (let i = 0; i < n; i++) { const a = -PI / 2 + (i + .5) / n * PI, x = u => sin(a) * u, w = cos(a) * 2.600 + .5, d = pathOf(p => { p.moveTo(x(r(H1)) - w * .5, H1 + 7); p.lineTo(x(r(H1)) + w * .5, H1 + 7); p.lineTo(x(r(y0)) + w * .5, y0 - 1); p.lineTo(x(r(y0)) - w * .5, y0 - 1); p.closePath(); }); fill(c, d, alpha(at(s, .8), .5)); if (S.lod) line(c, [[x(r(H1)) + w * .62, H1 + 8], [x(r(y0)) + w * .62, y0 - 2]], alpha(at(s, 5), a < .3 ? .62 : .3), .8); }
      if (!S.lod) return; speck(c, S, R, S.fine ? 70 : 24, -20, 20, -165, -18, s); c.fillStyle = lin(c, 0, -164, 0, -148, alpha(at(s, 0), .5), alpha(at(s, 0), 0)); c.fillRect(-24, -168, 48, 22); c.fillStyle = lin(c, 0, -44, 0, -16, alpha('#3d5542', 0), alpha(S.stone || S.pale || S.burnt ? at(s, .5) : '#3d5542', .42)); c.fillRect(-24, -44, 48, 30);
      line(c, [[-6, -160], [-9, -148], [-4, -139], [-8, -128]], alpha(at(s, .3), .7), 1.200); line(c, [[-5, -160], [-8, -148], [-3, -139]], alpha(at(s, 5), .5), .7); [[17, -130, 5], [-19, -74, 4], [18, -40, 5]].forEach(([x, y, k]) => { const p = shape([[x - k, y - 3], [x + 1, y - k], [x + k, y + 2], [x - 1, y + k]]); fill(c, p, at(s, 4.300)); fill(c, shape([[x - k + 1.500, y - 1], [x + 1.500, y - k + 2.400], [x + k, y + 2], [x, y + k - .5]]), at(s, 1.400)); }); });
    // 名のけずりとられた板
    const pl = part((u, v) => [lerp(-15.500, 15.500, u), lerp(-104, -72, v) + sin(u * PI) * 3.200], 0, 1, 0, 1), q = M.rim(pl, 8); if (S.lw) stroke(c, q, ink, S.lw * .9); fill(c, q, lin(c, -16, 0, 16, 0, at(s, 4.700), at(s, 3.700), at(s, 2.300))); if (S.lod) { const k = M.rim(part(pl, .08, .92, .1, .9), 8); stroke(c, k, alpha(at(s, 1.400), .8), .9); clip(c, q, () => { // 何度も刃をあてた跡。字の端だけが残る
      el(c, 0, -85, 12, 8, alpha(at(s, 5), .5)); for (let i = 0; i < 15; i++) { const x = R.in(-13, 4), y = R.in(-97, -74), l = R.in(7, 15); line(c, [[x, y], [x + l, y - l * R.in(.18, .5)]], alpha(at(s, i % 3 ? .7 : 5), .72), R.in(.7, 1.300)); } [[-11, -92], [9, -90], [-9, -79]].forEach(([x, y]) => line(c, [[x, y - 2], [x, y + 2.500], [x + 2, y + 2.500]], alpha(at(s, .1), .75), 1)); }); }
    // 柱頭：真ちゅうの輪と、広がる葉の飾り
    hoop(c, 0, -26, -22.500, 21.500, 21.700, g, { lod: S.lod, line: S.lw ? S.line('metal') : null, lw: S.lw * .7, shade: 0 }); const cap = lathe([[-181, 27], [-176, 24.500], [H1, 19]]); if (S.lw) stroke(c, cap, ink, S.lw); fill(c, cap, barrelLight(c, -27, 27, s, 'matte')); if (S.lod) clip(c, cap, () => { for (let i = 0; i < 7; i++) { const a = -1.250 + i * .417, x = sin(a) * 21, p = pathOf(k => { k.moveTo(x - cos(a) * 3.800, -165); k.quadraticCurveTo(x * 1.130 - cos(a) * 4.500, -176, x * 1.250, -180); k.quadraticCurveTo(x * 1.130 + cos(a) * 4.500, -176, x + cos(a) * 3.800, -165); k.closePath(); }); fill(c, p, at(s, 4 - a)); stroke(c, p, alpha(at(s, .8), .7), .8); } }); hoop(c, 0, -170, -166, 19.500, 19.300, g, { lod: S.lod, line: S.lw ? S.line('metal') : null, lw: S.lw * .7, shade: 0 }); step(-188, 0, 28, 3.300); { const f = M.camera(-.32, 0, -180), t = M.solid(f, -28, 28, 0, 7, -14, 14), hull = pathOf(p => [t.front, t.side, t.top].forEach(k => p.addPath(M.rim(k)))); if (S.lw) stroke(c, hull, ink, S.lw); fill(c, M.rim(t.side), at(s, 1.300)); fill(c, M.rim(t.front), lin(c, -28, 0, 28, 0, at(s, 4), at(s, 2.800))); fill(c, M.rim(t.top), at(s, 4.600)); if (S.lod) line(c, [t.front(0, 0), t.front(1, 0)], at(s, 5), 1); }
    lichen(c, S, R, [[-12, -122, 6], [12, -58, 6], [-20, -5, 6], [19, -183, 5]]); void wordless;
  }
  /* 石の言葉を失った柱：綿みたいに、ふわふわ。輪郭が丸くふくらみ、上がくたっと傾く */
  function cotton(c, S) { const s = ['#8d86ac', '#aaa5c4', '#cbc7dc', '#e4e1ee', '#f6f4fa', '#ffffff'], ink = '#7f7a9e', R = rng(6, 1004), P0 = []; const add = (x, y, r, v) => P0.push([x, y, r, v]); for (let i = 0; i < 27; i++) { const t = i / 26, y = lerp(-18, -160, t), x = sin(t * 2.800) * 6 + t * 3, d = [-10, 8, -1][i % 3] + R.pm(4); add(x + d, y + R.pm(4), R.in(10.500, 16.500), 3 - d * .035); } [[-22, -5, 12], [-8, -3, 13], [8, -3, 13], [22, -5, 12]].forEach(q => add(...q, 3)); [[-14, -172, 14], [2, -178, 15], [18, -171, 14], [27, -164, 9], [-24, -165, 9]].forEach(q => add(...q, 3.400)); if (S.lw) P0.forEach(([x, y, r]) => el(c, x, y, r + S.lw * .5, r * .94 + S.lw * .5, ink)); P0.forEach(([x, y, r, v]) => { c.fillStyle = E.puff(c, x, y, r, r * .94, s, v); c.beginPath(); c.ellipse(x, y, r, r * .94, 0, 0, TAU); c.fill(); }); if (S.lod) { P0.forEach(([x, y, r], i) => { if (i % 2) return; line(c, [[x - r * .6, y - r * .1], [x - r * .3, y - r * .55], [x + r * .1, y - r * .6]], '#ffffff', 1.300, true); line(c, [[x + r * .1, y + r * .55], [x + r * .5, y + r * .35]], alpha(s[0], .5), 1, true); }); for (let i = 0; i < 9; i++) { const y = R.in(-160, -12), d = R.sign(); E.wisp && line(c, [[d * 22, y], [d * R.in(27, 32), y - R.in(2, 6)], [d * R.in(30, 34), y - R.in(-1, 3)]], '#d9d5e8', 1.200, true); } } el(c, 3, -86, 13, 11, alpha(s[1], .5)); if (S.lod) [[-5, -91, 9, -84], [-7, -83, 8, -79], [-2, -95, 6, -90]].forEach(([a, b, x, y]) => line(c, [[a, b], [x, y]], alpha(s[0], .8), 1.200)); }
  function pillarDraw(c, G, o = {}) {
    const S = E.skin(o), R = rng(7, 1005); E.ground(c, S, 74, 1, 3, 8); if (S.pale) { cotton(c, S); return; }
    if (S.hurt) { const L = [[-60, -118], [-21, -122], [-13, -128], [-6, -121], [3, -127], [10, -117], [21, -114], [60, -108]], tube = pathOf(p => p.rect(-18.6, -166, 37.2, 148)); B.split(c, S, R, g => column(g, S), { line: L, move: [4.5, 1.5, 5, 18, -114], core: coreOf(S, 'rock'), wide: u => 2 + sin(u * PI) * 3.500, within: mv => pathOf(p => { p.addPath(tube); p.addPath(tube, new DOMMatrix(mv)); }), gap: 0 }); if (S.ground) [[41, 5, 8], [33, 10, 4.500], [-38, 8, 5]].forEach(q => A.broken.chunk(c, R, ...q, S('stone').slice(0, 5), coreOf(S, 'rock'), S.line('stone'), S.lod)); } else column(c, S);
    // 足もとから登るつた
    if (!S.burnt && !S.stone) { const lf = S('leaf'), q = E.spline([[-31, 3], [-22, -18], [-14, -34], [-21, -52], [-12, -66]], 5); line(c, q, S.line('leaf'), 3.200, true); line(c, q, at(S('briar'), 3), 1.500, true); [1, 4, 6, 8, 10, 12, 14, 16, 18].forEach((i, n) => { if (!q[i]) return; const [x, y] = q[i], s = n % 2 ? 1 : -1; B.leafy(c, S, x, y, s > 0 ? -.3 : PI + .4, 9 - n * .4, .44, 2, lf, 2.800 + (n % 3) * .5, { ink: .65 }); }); if (S.bloom) [[-24, -20], [-10, -36], [-22, -50], [-10, -66], [-32, -2]].forEach(([x, y], i) => A.flower(c, x, y, 5, i % 2 ? 'white' : 'pink', i, .9, S.lod, S.line('leaf'))); if (S.lod && !S.up) { A.tuft(c, 31, 6, 10, lf.slice(1, 5), rng(9, 7), 6, 1); A.tuft(c, -36, 6, 9, lf.slice(1, 5), rng(8, 7), 6, 1); } }
    if (S.wet && S.lod) { M.sheen(c, [[-11, -156, 30, 1.300, 1.560], [5, -66, 24, 1.100, 1.560]]); [[-8, -60, 1.600], [12, -118, 1.500]].forEach(q => B.bead(c, ...q)); } E.eyes(c, S, 0, -136, { gap: 7, k: .9 }); void abs; void rivet; void plate; void TILT; void mix;
  }
  A.kinds.pillar = { id: 'pillar', name: '石の柱', crafted: true, unique: true, size: [66, 188], shape: one({ x0: -58, x1: 56, y0: -204, y1: 18 }), draw: pillarDraw, anchors: () => ({ plate: [0, -88], top: [0, -188], base: [0, -8] }), box: G => G.box, seeds: [1], states: { normal: 'けずられた名前', pale: '石の言葉を失った（綿）' } };

  // ===== 大カブさま ===== 温室のぬし。葉は王さまの冠
  const KABU = pathOf(p => { p.moveTo(-70, -30); p.bezierCurveTo(-82, -66, -52, -103, -4, -103); p.bezierCurveTo(48, -104, 82, -72, 72, -32); p.bezierCurveTo(64, -4, 34, 5, 0, 5); p.bezierCurveTo(-36, 5, -62, -2, -70, -30); p.closePath(); }), DRIED = pathOf(p => { p.moveTo(-62, -24); p.bezierCurveTo(-74, -48, -64, -66, -44, -72); p.bezierCurveTo(-34, -80, -20, -74, -8, -80); p.bezierCurveTo(10, -86, 26, -74, 42, -72); p.bezierCurveTo(62, -66, 72, -46, 62, -24); p.bezierCurveTo(56, -4, 30, 5, 0, 5); p.bezierCurveTo(-30, 5, -56, -2, -62, -24); p.closePath(); });
  /* 冠の葉。中央がいちばん高く、縁が波うつ。sag が大きいほどしおれる */
  function crownLeaf(c, S, x, y, a, l, w, sag, cols, v) {
    const n = 9, up = [], dn = [], mid = []; for (let i = 0; i <= n; i++) { const u = i / n, px = x + cos(a) * l * u, py = y + sin(a) * l * u + sag * u * u, r = l * w * (u < .26 ? .16 + u * 1.200 : sin(PI * min(1, .2 + u * .8)) * (1 + .1 * (i % 2 ? 1 : -1))) * (u > .97 ? 0 : 1), nx = -sin(a), ny = cos(a); mid.push([px, py]); up.push([px + nx * r, py + ny * r]); dn.push([px - nx * r, py - ny * r]); } const p = pathOf(k => { k.moveTo(...up[0]); A.along(k, up); A.along(k, dn.slice().reverse()); k.closePath(); }); if (S.lw) stroke(c, p, S.line('leaf'), S.lw * 1.100); const e = up[5], f = dn[5]; fill(c, p, lin(c, f[0], f[1], e[0], e[1], at(cols, v + 1.100), at(cols, v + .1), at(cols, v - 1))); if (!S.lod) return; clip(c, p, () => { mid.slice(2, 9).forEach((m, i) => [[up, .85], [dn, .95]].forEach(([s, al]) => { const z = s[min(n, i + 4)]; line(c, [m, [lerp(m[0], z[0], .84), lerp(m[1], z[1], .84)]], alpha(at(cols, v + 1.900), al * .7), 1.100, true); line(c, [[m[0] + 1.200, m[1] + 1.600], [lerp(m[0], z[0], .8) + 1.200, lerp(m[1], z[1], .8) + 1.600]], alpha(at(cols, v - 1.200), .4), 1); })); }); const rib = mid.map(([a, b], i) => [a, b, lerp(3, .5, i / n)]); fill(c, A.limbPath(rib.map(([a, b, r]) => [a, b, r + 1])), alpha(S.line('leaf'), .75)); fill(c, A.limbPath(rib), mix(at(cols, 4.400), at(S('stem'), 4), .5)); fill(c, A.limbPath(rib, -.7, -.1), mix(at(cols, 5), at(S('stem'), 5), .6));
  }
  function kabuDraw(c, G, o = {}) {
    const S = E.skin(o), dry = S.pale, dead = S.burnt, m = A.parts.mood(S, o), lf = dry || dead || S.stone ? S('leaf') : m.dry ? E.skin({ ...o, state: 'normal' })('leaf') : m.leaf, t = S('turnip'), b = S('beet'), ink = S.stone || S.pale || S.burnt ? S.line('stone') : S.ice ? S.line('leaf') : '#5b2350', body = dry ? DRIED : KABU, top = dry ? -76 : -99, R = rng(8, 1006); E.ground(c, S, 142, 2, 0, 12);
    // 土の盛りあがり
    if (!S.up) { const so = S('soil'), p = pathOf(k => { k.moveTo(-84, 6); k.quadraticCurveTo(-70, -9, -44, -7); k.quadraticCurveTo(0, -14, 46, -7); k.quadraticCurveTo(72, -9, 86, 6); k.quadraticCurveTo(60, 13, 0, 13); k.quadraticCurveTo(-60, 13, -84, 6); k.closePath(); }); if (S.lw) stroke(c, p, S.line('wood'), S.lw); fill(c, p, lin(c, -80, 0, 80, 0, at(so, 3), at(so, 2.300), at(so, 1.500))); if (S.lod) for (let i = 0; i < 34; i++) { const x = R.in(-74, 74); el(c, x, R.in(2, 11) - (1 - abs(x) / 80) * 2, R.in(1, 3), R.in(.7, 1.700), at(so, i % 2 ? .9 : 3.700)); } }
    // 冠の葉。奥→手前
    const L = dead ? [[-30, -2.700, 54, .15, 50], [28, -.42, 56, .15, 54], [-14, -2, 44, .15, 14], [14, -1.150, 42, .15, 16]] : dry ? [[-34, -2.720, 60, .2, 50], [32, -.4, 62, .2, 52], [-16, -2.150, 56, .19, 22], [16, -1, 56, .19, 24], [0, -1.500, 48, .18, 8]] : [[-34, -2.450, 60, .3, 6], [34, -.7, 60, .3, 6], [-19, -2.020, 70, .3, 0], [20, -1.140, 70, .3, 0], [0, -PI / 2, 78, .3, 0]]; const crown = f => L.forEach(([x, a, l, w, sag], i) => { if (f !== ((dry || dead) && i !== 4 && i < 2)) return; crownLeaf(c, S, x * .62, top + 6 + abs(x) * .1, a, l * (dead || dry ? 1 : .98), w, sag, lf, i > 3 ? 3.200 : x < 0 ? 2.900 : 2.300); }); crown(false); if (S.bloom && !dead) [[-43, top - 26], [-29, top - 47], [-2, top - 66], [27, top - 49], [44, top - 24], [-14, top - 24], [13, top - 33]].forEach(([x, y], i) => { A.flower(c, x, y, 8, S.stone || S.pale ? 'stone' : i % 2 ? 'white' : 'pink', i, .92, S.lod, S.line('leaf')); });
    if (S.lw) stroke(c, body, ink, S.lw * 1.200); const g = c.createRadialGradient(-26, top + 22, 6, 0, top + 58, 92); (dry ? [[0, at(t, 4.300)], [.5, at(t, 3.200)], [.85, at(t, 2)], [1, at(t, 1.300)]] : [[0, at(t, 5)], [.45, at(t, 4)], [.8, at(t, 2.900)], [1, at(t, 1.500)]]).forEach(([k, v]) => g.addColorStop(k, v)); fill(c, body, g); clip(c, body, () => {
      // 上半分の赤むらさき。境目は、にじんで白へ
      c.fillStyle = lin(c, 0, top - 4, 0, top + 58, [0, at(b, 1.800)], [.3, at(b, 2.700)], [.6, alpha(at(b, 3.700), .8)], [1, alpha(at(b, 4.500), 0)]); c.fillRect(-90, top - 8, 180, 70); if (!dry) { const h = c.createRadialGradient(-32, top + 20, 2, -32, top + 20, 40); h.addColorStop(0, alpha(at(b, 5), .85)); h.addColorStop(1, alpha(at(b, 4), 0)); c.fillStyle = h; c.fillRect(-90, top - 10, 110, 90); } c.fillStyle = lin(c, 0, -26, 0, 6, alpha(at(t, .6), 0), alpha(at(t, .6), .5)); c.fillRect(-90, -26, 180, 34);
      if (!S.lod) return; // 肌の横すじと、年をとったしわ
      const n = dry ? 9 : 6; for (let i = 0; i < n; i++) { const y = lerp(top + 16, -6, i / (n - 1)), s = i % 2 ? 1 : -1; line(c, [[s * -66, y - 4], [s * -46, y + 2], [s * -26, y + 1]], alpha(at(b, i < 3 ? .8 : 1.700), dry ? .5 : .3), dry ? 1.600 : 1.100, true); line(c, [[s * 66, y], [s * 50, y + 5], [s * 34, y + 4]], alpha(at(b, i < 3 ? .8 : 1.700), dry ? .5 : .26), dry ? 1.600 : 1.100, true); } if (dry) for (let i = 0; i < 9; i++) { const x = -52 + i * 13; line(c, [[x * .5, top + 2], [x * .92, top + 28], [x, -20], [x * .8, 0]], alpha(at(t, .8), .55), 1.700, true); line(c, [[x * .5 + 1.500, top + 4], [x * .92 + 2, top + 28], [x + 2, -20]], alpha(at(t, 5), .5), 1, true); } c.fillStyle = alpha('#ffffff', S.plain ? .22 : .75); c.beginPath(); sliver(c, -58, top + 42, -28, top + 11, dry ? 2.500 : 5.500, -6); c.fill(); if (!dry) el(c, -61, top + 52, 2.400, 4, alpha('#ffffff', S.plain ? .2 : .6), 0, 0, .3); });
    if (dry || dead) crown(true);
    // 顔。しわが、まゆ・まぶた・口ひげになっている
    if (!S.has('awake') && !dead) { const k = S.stone || S.pale ? at(S('stone'), .7) : S.ice ? '#2b4d78' : '#7a2f5c', y = dry ? -34 : -47, d = dry ? 2 : 0; [-1, 1].forEach(s => { line(c, [[s * 9, y - 11 + d], [s * 20, y - 15 - d], [s * 32, y - 9 + d * 2]], k, 2.700, true); line(c, [[s * 11, y - 1], [s * 20, y + 3.800], [s * 29, y - 1 + d]], k, 2.900, true); if (S.lod) { line(c, [[s * 13, y + 7], [s * 20, y + 9.500], [s * 27, y + 6.500]], alpha(k, .5), 1.300, true); line(c, [[s * 31, y + 1], [s * 36, y + 3]], alpha(k, .5), 1.200); if (!S.plain && !S.ice) el(c, s * 37, y + 10, 8, 4.400, '#ff7f8a66'); } }); line(c, [[-7, y + 17 + d], [0, y + (dry ? 15 : 21)], [7, y + 17 + d]], k, 2.600, true); beard(c, S, t, k, y + 25, dry); }
    if (dead && S.lod) [[-30, -60, -12, -40], [10, -70, 28, -46], [-6, -30, 14, -16]].forEach(([a, e, x, y]) => line(c, [[a, e], [(a + x) / 2 + 4, (e + y) / 2 - 3], [x, y]], '#120c14c0', 2, true));
    if (S.hurt) { const q = [[34, top - 2], [26, top + 16], [36, top + 30], [24, top + 44], [32, top + 58], [22, top + 70]], w = [1, 6, 9, 7, 5, 0], l = q.map(([x, y], i) => [x - w[i], y]), r = q.map(([x, y], i) => [x + w[i], y]), p = shape([...l, ...r.slice().reverse()]), k = S.stone ? A.broken.CORE.rock : coreOf(S, 'china'); clip(c, body, () => { fill(c, p, at(k, 2.200)); fill(c, shape([...l, ...q.map(([x, y], i) => [x - w[i] * .1, y + 1]).reverse()]), at(k, 3.800)); line(c, q, alpha(at(k, .3), .9), 1.700); line(c, l, ink, 1.800); line(c, r, ink, 1.800); }); }
    if (S.lod && !S.up) { [[-62, 8, 5], [54, 9, 4]].forEach(([x, y, k]) => { el(c, x, y, k, k * .6, at(S('stone'), 3.300), S.line('stone'), 1.300); el(c, x - 1, y - k * .2, k * .5, k * .22, at(S('stone'), 4.800)); }); }
    if (S.wet && S.lod) { [[-44, -72, 2.200], [50, -60, 2], [30, -20, 1.900], [-20, top - 32, 1.900], [24, top - 48, 1.700]].forEach(q => B.bead(c, ...q)); } E.eyes(c, S, 0, dry ? -38 : -50, { gap: 20, k: 1.900, mouth: 18 });
  }
  function beard(c, S, t, k, y, dry) { if (!S.lod) return; [[-13, 9, -4], [-7, 14, -2], [0, 17, 0], [7, 14, 2], [13, 9, 4]].forEach(([x, h, b]) => { const q = [[x * .5, y], [x, y + h * .6], [x + b, y + h * (dry ? .8 : 1)]]; line(c, q, alpha(k, .75), 2.800, true); line(c, q, at(t, 4.500), 1.400, true); }); }
  A.kinds.bigkabu = { id: 'bigkabu', name: '大カブさま', crafted: true, unique: true, size: [150, 166], shape: one({ x0: -100, x1: 102, y0: -186, y1: 20 }), draw: kabuDraw, anchors: (G, o = {}) => /pale/.test(o.state || '') ? { face: [0, -34], crown: [0, -110], cheek: [-40, -28] } : { face: [0, -46], crown: [0, -172], cheek: [-44, -40] }, box: G => G.box, seeds: [1], states: { normal: '冠の葉', pale: 'しなびている' } }; void max;
})(ObjectArt);
;

/* ==== object-art-phase3-0-h/art/glowshroom.js ==== */
/* ヒカリダケと、きのこの輪（Phase 3.0-H）。
   ・光は、かさの内がわから出る。縁とひだがいちばん明るく、昼でも「灯っている」と分かる
   ・光を失うと、同じ形のまま灰むらさきになり、かさが少し閉じる。夜は、光源として lights を返す
   ・きのこの輪は七本。輪の中は地面のまま空けてあり、人物がまん中に立てる（選ぶ形でも、本当の空き） */
(A => {
  'use strict';
  const { rng, lerp, alpha, pathOf, fill, stroke, clip, sliver, memo, TAU } = A, M = A.matter, E = A.soft, B = A.brush, { at, line, lin, el, shape } = M, { sin, cos, PI, max } = Math;
  const DEAD = ['#2a1d22', '#4b3533', '#6f5145', '#96735c', '#bd9a78', '#e0c49e'];
  /* きのこ一本。根もと(0,0)。r かさの半径、h 高さ、lean 傾き、lit 0〜1、v 個体差 */
  function shroom(c, S, m, o) {
    const { x = 0, y = 0, r, h, lean = 0, seed = 1, shut = 0 } = o, lit = m.lit, vivid = lit && !m.dull, R = rng(seed, 1011), cap = m.dead ? DEAD : S(vivid ? 'glowcap' : 'dimcap'), st = m.dead ? DEAD : S('stem'), ink = S.line('leaf'), tx = lean * h, ch = r * (.92 + shut * .16), w = r * .27; c.save(); c.translate(x, y);
    // 軸。根もとがふくらむ
    const p = pathOf(k => { k.moveTo(-w * 1.350, 1); k.bezierCurveTo(-w * 1.500, -h * .3, tx * .6 - w * .8, -h * .5, tx - w * .8, -h); k.lineTo(tx + w * .8, -h); k.bezierCurveTo(tx * .6 + w * .85, -h * .5, w * 1.500, -h * .3, w * 1.350, 1); k.quadraticCurveTo(0, w * .7, -w * 1.350, 1); k.closePath(); }); if (S.lw) stroke(c, p, ink, S.lw); fill(c, p, lin(c, -w * 1.300, 0, w * 1.300, 0, at(st, 4.900), at(st, 3.900), at(st, 2.100))); clip(c, p, () => { c.fillStyle = lin(c, 0, -h, 0, -h * .45, lit ? '#9ff7e0' : alpha(at(st, .8), .75), lit ? '#9ff7e000' : alpha(at(st, .8), 0)); c.fillRect(-r, -h, r * 2, h * .6); if (S.lod && h > 16) { [-.35, .15, .5].forEach(k => line(c, [[k * w * 1.500, -1], [tx * .5 + k * w, -h * .5], [tx + k * w * .8, -h]], alpha(at(st, 1.600), .4), .8, true)); } });
    if (S.lod && r > 14) { const y1 = -h * .62, q = pathOf(k => { k.moveTo(tx * .62 - w * 1.050, y1 - 1.500); k.quadraticCurveTo(tx * .62, y1 + 2.500, tx * .62 + w * 1.050, y1 - 1.500); k.lineTo(tx * .62 + w * 1.500, y1 + 3.500); k.quadraticCurveTo(tx * .62, y1 + 8, tx * .62 - w * 1.500, y1 + 3.500); k.closePath(); }); if (S.lw) stroke(c, q, ink, S.lw * .7); fill(c, q, lin(c, -w, 0, w, 0, at(st, 5), at(st, 3.300))); } // つば
    c.translate(tx, -h); c.rotate(lean * .9); const ry = r * .26 * (1 - shut * .4), W = r * (1 - shut * .16);
    // かさの裏。ひだが放射に並び、灯るとここがいちばん明るい
    const under = pathOf(k => k.ellipse(0, 1, W, ry, 0, 0, TAU)); if (S.lw) stroke(c, under, ink, S.lw); fill(c, under, lit ? lin(c, -W, 0, W, 0, '#e9fff4', '#c4fbe6', '#7fe3cd') : at(st, 2)); if (S.lod) { c.strokeStyle = lit ? '#3fb9a5a0' : alpha(at(st, .7), .8); c.lineWidth = .7; c.beginPath(); for (let i = 0; i < (S.fine ? 15 : 9); i++) { const a = .08 + i / (S.fine ? 14 : 8) * (PI - .16); c.moveTo(cos(a) * W * .28, 1 + sin(a) * ry * .28); c.lineTo(cos(a) * W * .97, 1 + sin(a) * ry * .97); } c.stroke(); }
    const dome = pathOf(k => { k.moveTo(-W, 1); k.bezierCurveTo(-W * 1.030, -ch * .62, -W * .56, -ch, 0, -ch); k.bezierCurveTo(W * .56, -ch, W * 1.030, -ch * .62, W, 1); k.quadraticCurveTo(W * .5, ry * .9, 0, ry * .86); k.quadraticCurveTo(-W * .5, ry * .9, -W, 1); k.closePath(); }); if (S.lw) stroke(c, dome, ink, S.lw); const g = c.createRadialGradient(-W * .36, -ch * .66, r * .06, 0, -ch * .3, r * 1.250); (vivid ? [[0, 5], [.3, 4], [.62, 3], [1, 1.900]] : [[0, 4.500], [.35, 3.300], [.7, 2.200], [1, 1.100]]).forEach(([k, v]) => g.addColorStop(k, at(cap, v))); fill(c, dome, g);
    clip(c, dome, () => { if (vivid) { c.fillStyle = lin(c, 0, -ch * .35, 0, ry, '#d8fff000', '#e8fff2f0'); c.fillRect(-r, -ch * .4, r * 2, ch); } if (!S.lod) return; const spots = r > 20 ? [[-.42, -.5, .17], [.1, -.74, .19], [.52, -.42, .15], [-.08, -.3, .12], [-.74, -.18, .1], [.3, -.14, .08], [.78, -.12, .08]] : [[-.35, -.52, .19], [.25, -.68, .2], [.5, -.25, .14], [-.1, -.2, .12]]; spots.forEach(([a, b, k]) => { const X = a * W + R.pm(r * .04), Y = b * ch; el(c, X + r * .02, Y + r * .03, k * r, k * r * .76, alpha(at(cap, 1), .45)); el(c, X, Y, k * r * .94, k * r * .7, vivid ? '#f7fff2' : at(cap, m.dead ? 3.600 : 4.200)); if (vivid && S.fine) el(c, X, Y, k * r * .5, k * r * .36, '#ffffff'); }); c.fillStyle = alpha('#ffffff', S.plain ? .2 : .72); c.beginPath(); sliver(c, -W * .8, -ch * .34, -W * .34, -ch * .88, r * .07, -r * .08); c.fill(); });
    if (S.lod) { const e = Array.from({ length: 9 }, (_, i) => { const a = PI * (.96 - i / 8 * .92); return [cos(a) * W * .98, 1 + sin(a) * ry * .82]; }); line(c, e, lit ? '#ffffff' : alpha(at(cap, 4.300), .7), lit ? 1.500 : .9, true); } c.restore();
  }
  // 調子：灯っているか、枯れているか
  // dull … 枯れ・石になっても、光の言葉が残っていれば、ひだだけがかすかに光る
  const mood = S => ({ dead: S.burnt, lit: S.has('lumi') && !S.pale, dull: S.burnt || S.stone });
  const foot = (c, S, list, h) => { if (S.up || !S.lw) return; const g = S.burnt ? S('bark').slice(1, 4) : S.plain ? S('leaf').slice(1, 5) : [...S('leaf').slice(1, 4), ...S('moss').slice(2, 4)]; list.forEach(([x, y, n], i) => A.tuft(c, x, y, h * (.8 + (i % 3) * .16), g, rng(i * 7 + 3, 1012), S.lod ? n : 4, 1.200)); };
  const spore = (G, t, i, n) => { const k = (t * (.16 + i % 3 * .05) + i / n + G.phase) % 1, a = i * 2.399 + G.phase * 6; return [k, a]; };

  // ===== ヒカリダケ ===== 四つの並び方
  const SETS = [[[-6, 0, 31, 39, -.04], [21, 3, 15.500, 19, .16], [-29, 4, 9.500, 10, -.2]], [[7, 0, 30, 41, .05], [-21, 3, 17, 18, -.14], [29, 5, 8.500, 9, .2]], [[-13, 0, 26, 34, -.09], [17, 1, 23, 25, .1], [1, 6, 9, 9, 0]], [[0, 0, 33, 35, .02], [-28, 4, 12, 15, -.2], [27, 4, 13, 13, .18]]];
  const shapeOf = memo(seed => { const R = rng(seed, 1013); return { seed, set: SETS[(seed - 1 + 400) % 4], phase: R(), box: { x0: -56, x1: 56, y0: -98, y1: 15 } }; });
  function mushDraw(c, G, o = {}) {
    const S = E.skin(o), m = mood(S), shut = m.dead ? .9 : m.lit ? 0 : .3, list = [...G.set]; E.ground(c, S, 58, 2, 1, 6); if (S.has('grown') && !m.dead) list.push([G.set[1][0] > 0 ? -25 : 25, -3, 9, 21, G.set[1][0] > 0 ? -.2 : .2], [G.set[1][0] > 0 ? 34 : -34, 7, 6, 8, .1]); list.sort((a, b) => a[1] - b[1]); foot(c, S, [[-26, 2, 6], [16, 1, 6]], 12);
    const paint = g => list.forEach(([x, y, r, h, l], i) => shroom(g, S, m, { x, y, r: r * (m.dead ? .84 : 1), h: h * (m.dead ? .86 : 1), lean: m.dead ? l + (x < 0 ? -.2 : .24) : l, seed: G.seed * 5 + i, shut })); if (S.hurt) { const [x, y, r, h] = G.set[0]; B.split(c, S, rng(G.seed, 1014), paint, { line: [[x - 1, -120], [x + 2, y - h - r * .7], [x - 4, y - h - r * .35], [x + 3, y - h - 1], [x - 3, y - h * .5], [x + 2, y - h * .25], [x, 20]], move: [5, 2, 13, x + 6, y], core: ['#a99a9c', '#d3c6c0', '#f0e6dc', '#fff8ee', '#ffffff'], wide: u => .8 + sin(u * PI) * 4, gap: 0, within: mv => { const d = pathOf(p => { p.ellipse(x, y - h - r * .34, r * .8, r * .5, 0, 0, TAU); p.rect(x - r * .22, y - h, r * .44, h); }); return pathOf(p => { p.addPath(d); p.addPath(d, new DOMMatrix(mv)); }); } }); } else paint(c);
    foot(c, S, [[-12, 6, 6], [28, 8, 5], [6, 8, 5]], 9); if (S.bloom && !m.dead) [[-34, 4, 5], [-18, 8, 4.500], [12, 9, 5], [34, 6, 4.500], [-2, 5, 3.600]].forEach(([x, y, r], i) => A.flower(c, x, y, r, S.stone || S.pale ? 'stone' : i % 2 ? 'sky' : 'white', i, .85, S.lod, S.line('leaf')));
    if (S.wet && S.lod) { const [x, y, r, h] = G.set[0]; [[x - r * .5, y - h - r * .3, 1.900], [x + r * .6, y - h - r * .2, 1.700], [x + 3, y - h - r * .82, 1.400]].forEach(q => B.bead(c, ...q)); } const [x, y, r, h] = G.set[0]; E.eyes(c, S, x + 1, y - h - r * .3, { gap: 8, k: .95, mouth: 8 });
  }
  function mushLive(c, G, o = {}) { const S = E.skin(o), m = mood(S); if (!m.lit || S.ice || S.lod < 1) return; for (let i = 0; i < 7; i++) { const [k, a] = spore(G, S.t, i, 7), x = cos(a) * (22 + i % 3 * 7) + sin(S.t * 1.300 + i) * 3, y = -26 - k * 54, q = sin(k * PI); el(c, x, y, 3.400 * q, 3.400 * q, `rgba(150,255,225,${(.24 * q).toFixed(2)})`); el(c, x, y, 1.300 * q, 1.300 * q, `rgba(240,255,245,${q.toFixed(2)})`); } }
  const mushLights = (G, o = {}) => { const S = E.skin(o), m = mood(S); if (!m.lit) return []; const [x, y, r, h] = G.set[0], k = m.dull ? .56 : S.ice ? .8 : 1 + sin((o.t || 0) * 1.700 + G.phase * 6) * .05; return [{ x, y: y - h, r: 88 * k, col: '#74ffe0', al: .5 * k, pool: 84 }]; };
  A.kinds.mushroom = { id: 'mushroom', name: 'ヒカリダケ', crafted: true, size: [76, 76], shape: shapeOf, draw: mushDraw, live: mushLive, lights: mushLights, anchors: G => { const [x, y, r, h] = G.set[0]; return { cap: [x, y - h - r * .5], light: [x, y - h], stem: [x, y - h * .4] }; }, box: G => G.box, seeds: [1, 2, 3, 4], states: { lumi: '光っている', normal: '光を失った' } };

  // ===== きのこの輪 ===== [x, y, r, h, lean]。奥の三本と手前の四本
  const RING = [[4, -33, 13.500, 17, 0], [-37, -26, 15, 19, -.1], [43, -25, 14, 18, .1], [-64, -6, 18, 22, -.12], [66, -5, 18.500, 21, .12], [-29, 12, 20, 21, -.06], [32, 13, 19, 23, .06]];
  const ringShape = memo(seed => { const R = rng(seed, 1015); return { seed, phase: R(), ring: RING.map(q => [q[0] + (seed > 1 ? R.pm(2.500) : 0), q[1], q[2] * (seed > 1 ? R.in(.9, 1.100) : 1), q[3], q[4]]), box: { x0: -98, x1: 100, y0: -84, y1: 38 } }; });
  function ringDraw(c, G, o = {}) {
    const S = E.skin(o), m = mood(S), shut = m.dead ? .9 : m.lit ? 0 : .32; if (S.ground) G.ring.forEach(([x, y, r]) => el(c, x + 2, y + 1.500, r * .9, r * .26, '#1b102650')); foot(c, S, [[-50, -14, 5], [22, -30, 5], [56, -12, 5], [-16, -31, 5]], 9);
    // 輪をつなぐ、細い菌糸の線。灯ると、地面に光の筋が浮く
    if (S.lod && !S.up) { const n = 90; for (let i = 0; i < n; i++) { const a = i / n * TAU, R = rng(i, 1016), k = 1 + R.pm(.05), x = cos(a) * 62 * k, y = -10 + sin(a) * 24 * k; if (i % 3 === 0) el(c, x, y, R.in(.8, 1.700), R.in(.5, 1), m.lit ? '#d4fff0' : alpha(at(S('stem'), 3), .75)); else if (m.lit) el(c, x, y, .8, .5, '#7feed6b0'); } }
    const paint = q => shroom(c, S, m, q); G.ring.forEach(([x, y, r, h, l], i) => { const down = S.hurt && (i === 2 || i === 5), k = m.dead ? .86 : 1; if (S.has('grown') && !m.dead && i % 2) shroom(c, S, m, { x: x + r * 1.100, y: y - 1, r: r * .42, h: h * .6, lean: .16, seed: i + 40, shut }); if (down) { const st = S('stem'); fill(c, shape([[x - 5, y + 1], [x - 4.500, y - 8], [x - 1, y - 6], [x + 1.500, y - 10], [x + 4.500, y - 7], [x + 5, y + 1]]), at(st, 4)); line(c, [[x - 5, y + 1], [x - 4.500, y - 8], [x - 1, y - 6], [x + 1.500, y - 10], [x + 4.500, y - 7], [x + 5, y + 1]], S.line('leaf'), 1.500); c.save(); c.translate(x + (x < 0 ? -13 : 15), y + 3); c.rotate(x < 0 ? -1.350 : 1.350); paint({ r: r * .96, h: h * .3, seed: i + 20, shut }); c.restore(); } else paint({ x, y, r: r * k, h: h * k, lean: m.dead ? l * 3 : l, seed: i + 20 + G.seed * 9, shut }); });
    foot(c, S, [[-48, 14, 6], [2, 17, 6], [50, 14, 6], [-78, 2, 5], [82, 3, 5]], 10); if (S.bloom && !m.dead) [[-14, 14, 4.600], [12, 18, 4.200], [-50, 8, 4.600], [51, 6, 4.600], [-22, -27, 3.600], [24, -30, 3.600], [82, -2, 4], [-80, -2, 4]].forEach(([x, y, r], i) => A.flower(c, x, y, r, S.stone || S.pale ? 'stone' : ['white', 'sky', 'pink'][i % 3], i, .8, S.lod, S.line('leaf')));
    if (S.wet && S.lod) G.ring.slice(3).forEach(([x, y, r, h], i) => B.bead(c, x + (i % 2 ? r * .5 : -r * .4), y - h - r * .3, 1.600)); const [x, y, r, h] = G.ring[5]; E.eyes(c, S, x, y - h - r * .28, { gap: 6, k: .7, mouth: 6 }); void lerp;
  }
  function ringLive(c, G, o = {}) { const S = E.skin(o), m = mood(S); if (!m.lit || S.ice || S.lod < 1) return; for (let i = 0; i < 14; i++) { const [k, a] = spore(G, S.t, i, 14), b = a + S.t * .22, x = cos(b) * (52 - k * 26), y = -10 + sin(b) * (20 - k * 10) - k * 46, q = sin(k * PI); el(c, x, y, 3.200 * q, 3.200 * q, `rgba(150,255,225,${(.22 * q).toFixed(2)})`); el(c, x, y, 1.200 * q, 1.200 * q, `rgba(244,255,246,${q.toFixed(2)})`); } }
  const ringLights = (G, o = {}) => { const S = E.skin(o), m = mood(S); if (!m.lit) return []; const k = (m.dull ? .56 : 1) + sin((o.t || 0) * 1.300 + G.phase * 6) * .05; return [{ x: 0, y: -14, r: 118 * k, col: '#74ffe0', al: .46 * k, pool: 150 }]; };
  A.kinds.mushring = { id: 'mushring', name: 'きのこの輪', crafted: true, unique: true, size: [150, 90], shape: ringShape, draw: ringDraw, live: ringLive, lights: ringLights, anchors: G => ({ center: [0, -10], light: [0, -14], front: [2, 20], big: [G.ring[6][0], G.ring[6][1] - 30] }), box: G => G.box, seeds: [1, 2, 3], slim: 5, states: { lumi: '光っている', normal: '光を失った', pale: '言葉を失った' } };
  A.parts.shroom = shroom; void stroke; void max;
})(ObjectArt);
;

/* ==== object-art-phase3-0-h/art/briar.js ==== */
/* いばらの壁（Phase 3.0-H）。道いっぱいに からみあった いばら。とげが 指ほどもある。
   ・奥の暗い葉の幕 → 奥の茎 → 葉の房 → 手前の太い茎と、明るいとげ、の順に重ねる
   ・まん中の少し右に、小鳥の巣。物語で何度も話題になるので、どの大きさでも見える位置に固定する
   ・通れる状態は、壁の形が変わって分かる：枯れ・焼けは葉が落ちて向こうが透け、こわれるとまん中が開く
   preset(番号, {w, h, thick, trail, nest}) で、横幅・高さ・茎の太さ・左右へ伸びる長さを変えた形を登録できる */
(A => {
  'use strict';
  const { rng, lerp, clamp, mix, alpha, pathOf, fill, stroke, clip, TAU } = A, M = A.matter, E = A.soft, B = A.brush, { at, line, lin, el, shape } = M, { sin, cos, PI, max, min, hypot, abs, atan2 } = Math;
  const PRE = { 1: { w: 250, h: 150 } }, made = new Map(), DEAD = ['#2b1a1d', '#4d3430', '#745243', '#9a765b', '#c09d78', '#e2c8a0'];
  const reach = (u, R) => 1 - .34 * Math.pow(abs(u * 2 - 1), 3.200) + R.pm(.05);
  function shapeOf(seed) {
    if (made.has(seed)) return made.get(seed); const P = { thick: 1, trail: 1, nest: true, ...(PRE[seed] || PRE[1]) }, { w, h } = P, R = rng(seed, 1021), W = w / 2, n = max(4, Math.round(w / 30)), k = h / 150, back = [], front = [], tops = [];
    // 茎：地面から立ちあがり、弧をえがいてたれ、先が巻く。向きを少しずつ回して作るので、どの長さでも自然に曲がる
    const cane = (x0, d, top, r, turn, curl, wob) => { const m = 30, q = [[0, 0]]; let a = -PI / 2 - d * R.in(.05, .3); for (let i = 1; i <= m; i++) { const u = i / m; a = -PI / 2 + d * (-.18 + turn * Math.pow(u, 1.250) + curl * Math.pow(u, 7)) + sin(u * 8 + wob) * .16; const l = 1 - .45 * u * u; q.push([q[i - 1][0] + cos(a) * l, q[i - 1][1] + sin(a) * l]); } const hi = -min(...q.map(v => v[1])), z = top / hi, xs = q.map(v => v[0] * z), lo = min(...xs), up = max(...xs), X = clamp(x0, -W * 1.060 - lo, W * 1.060 - up); return q.map(([x, y], i) => [X + x * z, min(5, y * z + 4), r * lerp(1.080, .24, Math.pow(i / m, .85))]); };
    for (let i = 0; i < n; i++) { const u = (i + .5) / n, x = lerp(-W * .92, W * .92, u), d = u < .5 ? (R() < .7 ? 1 : -1) : (R() < .7 ? -1 : 1); back.push({ q: cane(x, d, h * R.in(.8, 1.040) * reach(u, R), 4.200 * P.thick * k, R.in(2, 3), R.in(.6, 2.600), R() * 6), s: d }); }
    const fn = max(4, Math.round(w / 36)); for (let i = 0; i < fn; i++) { const u = (i + .5) / fn, x = lerp(-W * .96, W * .96, u), d = (i % 3 === 1 ? -1 : 1) * (u < .5 ? 1 : -1); front.push({ q: cane(x, d, h * R.in(.56, .94) * reach(u, R), 6 * P.thick * k * R.in(.9, 1.120), R.in(2.300, 3.300), R.in(1.200, 3.400), R() * 6), s: d }); }
    // 横にわたる長い茎。左右の端は外へ伸びて、背景の茂みへつながる
    const E1 = 1.020 + .06 * P.trail; [[[-.95, .025], [-.92, -.28], [-.62, -.52], [-.3, -.44], [-.04, -.24], [.24, -.26], [.46, -.42], [.72, -.4], [.92, -.24], [E1, -.34]], [[.95, .025], [.93, -.2], [.7, -.16], [.4, -.2], [.12, -.5], [-.16, -.72], [-.44, -.68], [-.68, -.34], [-.88, -.14], [-E1, -.22]]].forEach((l, i) => { const q = E.spline(l.map(([a, b]) => [a * W, b * h * (abs(a) > .85 ? 1 : 1.050)]), 4); front.push({ q: q.map(([x, y], j) => [x, y, (i ? 4.400 : 5) * P.thick * k * lerp(1.100, .34, j / (q.length - 1))]), s: i ? -1 : 1, long: 1 }); });
    for (let i = 0; i <= 26; i++) { const u = i / 26; tops.push([lerp(-W * .985, W * .985, u), -h * .9 * reach(u, R) + R.pm(5) * k]); }
    // 葉の房
    const leaves = [], N = Math.round(w * h / 1050), put = (list, r, size, base) => { for (let i = 0; i < N; i++) { const u = (i + R()) / N, x = lerp(-W * .93, W * .93, u), y = -h * R.in(.08, .84) * reach(u, R); leaves.push(...A.cluster(R, { x, y, r: r * k * R.in(.8, 1.200), light: clamp((-y / h) * 1.100 - .62 - x / w * .25, -.6, .7) + base, size: size * k, n: list, squash: .8 })); } }; put(30, 17, 8.800, -.1); for (let i = 0, m = Math.round(w / 15); i < m; i++) leaves.push(...A.cluster(R, { x: lerp(-W * .95, W * .95, (i + .5) / m), y: -R.in(5, 11) * k, r: R.in(11, 15) * k, light: -.42 + R.pm(.12), size: 8.200 * k, n: 15, squash: .62 })); [-1, 1].forEach(s => { for (let i = 0; i < 5; i++) leaves.push(...A.cluster(R, { x: s * W * R.in(.92, .99), y: -h * (.1 + i * .115), r: R.in(11, 15) * k, light: s < 0 ? .12 : -.3, size: 8.600 * k, n: 14, squash: .9 })); }); /* 足もとと左右の端は、葉の房で切り口をかくす */ leaves.forEach((f, i) => { f.mark = i % 3 === 0; f.skip = i % 2; });
    // 茎の上に、葉の小枝・ばら・とげを置く。茎に沿って測るので、必ず茎から出る
    const walk = (q, gap, f) => { let d = gap * .6, side = 1; for (let i = 1; i < q.length - 1; i++) { const [a, e] = q[i - 1], [X, Y, r] = q[i]; d += hypot(X - a, Y - e); if (d < gap) continue; d = 0; side = -side; f(X, Y, atan2(Y - e, X - a), r, side, i / q.length); } }, thorns = [...back.map(b => [b, 0]), ...front.map(b => [b, 1])].map(([b, f]) => { const out = []; walk(b.q, (f ? 19 : 23) * k, (x, y, a, r, s, u) => { if (y < -16 * k) out.push([x, y, a - s * (PI / 2 - .3) + R.pm(.14), (f ? R.in(12, 16.500) : R.in(7, 9.500)) * k * (1 - u * .34), r]); }); return out; });
    const sprays = [], roses = []; front.forEach((b, j) => walk(b.q, (b.long ? 33 : 29) * k, (x, y, a, r, s, u) => { if (y > -10 * k) return; sprays.push([x, y, a + s * R.in(.9, 1.500), R.in(12, 16.500) * k, clamp(3 + (-y / h - .5) * 1.500 - x / w + R.pm(.35), 1.900, 4.300), j]); if (u > .1 && R() < .62) roses.push([x + R.pm(4) * k, y + R.pm(4) * k, R.in(6.800, 9.400) * k, roses.length]); }));
    const G = { seed, P, w, h, W, k, back, front, tops, leaves, roses, sprays, thorns, nest: P.nest ? [W * .36, -h * .56] : null, box: { x0: -W * 1.160 - 16 * k, x1: W * 1.160 + 16 * k, y0: -h * 1.200 - 14, y1: 26 * k } }; if (made.size > 24) made.delete(made.keys().next().value); made.set(seed, G); return G;
  }
  const wood = (c, S, q, cols, v) => { const p = A.limbPath(q); if (S.lw) stroke(c, p, S.line('leaf'), S.lw * 1.050); fill(c, p, at(cols, v)); if (!S.lod) return; fill(c, A.limbPath(q, .2, 1), at(cols, v - 1)); fill(c, A.limbPath(q, -.8, -.25), at(cols, v + 1.400)); };
  // とげ。根もとが広く、先へ少し曲がる
  function thorn(c, S, [x, y, a, l, r], cols, soft) { const b = l * .3, dx = cos(a), dy = sin(a), nx = -dy, ny = dx, px = x + dx * r * .7, py = y + dy * r * .7, g = soft ? l * .75 : 0, ex = px + dx * l + nx * l * .22, ey = py + dy * l + ny * l * .22 + g, p = pathOf(k => { k.moveTo(px - nx * b, py - ny * b); k.quadraticCurveTo(px + dx * l * .5 - nx * b * .2, py + dy * l * .5 - ny * b * .2 + g * .1, ex, ey); k.quadraticCurveTo(px + dx * l * .4 + nx * b * .9, py + dy * l * .4 + ny * b * .9 + g * .2, px + nx * b, py + ny * b); k.closePath(); }); if (S.lw) stroke(c, p, S.line('leaf'), S.lw * .85); fill(c, p, lin(c, px, py, ex, ey, at(cols, 2.300), at(cols, 4.200), at(cols, 5))); }
  function nest(c, S, G, m) { if (!G.nest) return; const [x, y] = G.nest, k = G.k, w = m.dead ? DEAD : S('straw'), R = rng(5, 1022), ink = S.line('wood'); c.save(); c.translate(x, y); c.scale(k * 1.340, k * 1.340); if (!S.plain && !S.ice && !m.dead) el(c, 0, 1, 23, 15, alpha('#120d1a', .5));
    if (m.dead) el(c, 0, -3.400, 15, 4.200, at(w, .4), S.lw ? ink : null, S.lw); /* 焼けると、ひなは飛び立って、巣は空になる */ else { const b = S('navy'), f = S('bone'); /* 巣の中の、小鳥のひな二羽 */ [[-6, -7, 6.200, 1], [6.500, -5, 5.200, -1]].forEach(([a, e, r, s], i) => { el(c, a, e, r, r * .96, S.plain ? at(b, 3) : i ? '#8fb3d9' : '#6f9bcb', S.lw ? ink : null, S.lw * .8); el(c, a + s * .8, e + 2, r * .58, r * .5, at(f, 4.600)); fill(c, shape([[a + s * r * .8, e - 1], [a + s * (r + 4), e + .8], [a + s * r * .8, e + 2]]), at(S('orange'), 3)); if (S.lod) { el(c, a + s * 2, e - 1.400, 1, 1.200, S.plain ? at(b, .3) : '#221a33'); el(c, a + s * 1.700, e - 1.800, .35, .4, '#fff'); } }); }
    const p = pathOf(q => { q.moveTo(-17, -4); q.quadraticCurveTo(0, 3, 17, -4); q.bezierCurveTo(17, 8, 8, 11, 0, 11); q.bezierCurveTo(-8, 11, -17, 8, -17, -4); q.closePath(); }); if (S.lw) stroke(c, p, ink, S.lw); fill(c, p, lin(c, -16, -4, 14, 10, at(w, 4), at(w, 2.700), at(w, 1.300))); if (S.lod) { clip(c, p, () => { for (let i = 0; i < 26; i++) { const a = R.in(-17, 10), b = R.in(-4, 10); line(c, [[a, b], [a + R.in(4, 9), b + R.pm(3)]], alpha(at(w, i % 2 ? 1 : 4.700), .7), .9); } }); [[-17, -3, -23, -7], [16, -2, 23, -4], [-12, 6, -19, 9], [13, 7, 19, 11]].forEach(([a, b, X, Y]) => line(c, [[a, b], [X, Y]], at(w, 2.600), 1.200)); } c.restore(); }
  function rose(c, S, [x, y, r, i]) {
    const plain = S.stone || S.pale || S.burnt, g = plain ? S('stone') : S('beet'), ink = plain || S.ice ? S.line('leaf') : '#5d1238', o = (i % 5) * .5, ring = (n, d, q, v, t) => { for (let j = 0; j < n; j++) { const a = o + t + j / n * TAU; el(c, x + cos(a) * d * r, y + sin(a) * d * r * .9, q * r, q * r * .88, at(g, v - sin(a - .6) * .55), S.lod ? alpha(ink, .75) : null, .8); } }; if (S.lw) el(c, x, y, r + S.lw * .6, r * .92 + S.lw * .6, ink); el(c, x, y, r * .94, r * .86, at(g, 2)); ring(5, .52, .48, 3.100, 0); if (!S.lod) { el(c, x - r * .1, y - r * .1, r * .42, r * .38, at(g, 4)); return; } ring(4, .27, .34, 3.700, .5); el(c, x, y, r * .28, r * .25, at(g, 4.300), alpha(ink, .7), .8); line(c, [[x - r * .16, y + r * .02], [x, y - r * .14], [x + r * .14, y], [x + r * .02, y + r * .1]], alpha(ink, .75), .8, true);
  }
  // こわれて開いた、まん中の道
  const GAP = G => { const k = G.k, x = -G.W * .1, h = G.h; return pathOf(p => { p.rect(-G.w, -h * 2, G.w * 2, h * 3); [[x - 37 * k, 30], [x - 33 * k, -h * .18], [x - 41 * k, -h * .32], [x - 30 * k, -h * .46], [x - 36 * k, -h * .6], [x - 24 * k, -h * .74], [x - 28 * k, -h * 1.300], [x + 34 * k, -h * 1.300], [x + 27 * k, -h * .78], [x + 37 * k, -h * .62], [x + 29 * k, -h * .48], [x + 40 * k, -h * .3], [x + 32 * k, -h * .16], [x + 38 * k, 30]].forEach(([a, b], i) => i ? p.lineTo(a, b) : p.moveTo(a, b)); p.closePath(); }); };
  // いばらの葉。三枚ひと組
  function spray(c, S, [x, y, a, l, v], lf) { [[-.86, .8, -.5], [.86, .8, -.2], [0, 1.100, .3]].forEach(([t, z, d]) => B.leafy(c, S, x, y, a + t, l * z, .46, l * .12, lf, v + d, { ink: .62 })); }
  function wall(c, S, G, m) {
    const br = m.dead ? DEAD : S('briar'), lf = m.dead ? DEAD : S('leaf'), th = m.dead ? DEAD : S('bone'), soft = S.has('soft'), k = G.k;
    if (!m.dead) { // 奥の葉の幕
      const z = pathOf(q => { q.moveTo(-G.W * .9, -3); A.along(q, G.tops.map(([x, y]) => [x * .94, y * .9])); q.lineTo(G.W * .9, -3); q.quadraticCurveTo(0, 3 * k, -G.W * .9, -3); q.closePath(); }); if (S.lw) stroke(c, z, S.line('leaf'), S.lw); fill(c, z, lin(c, 0, -G.h, 0, 4, at(lf, 1.300), at(lf, .7), at(lf, .2))); }
    G.back.forEach((b, i) => { G.thorns[i].forEach(t => thorn(c, S, t, th, soft)); wood(c, S, b.q, br, m.dead ? 2 : 1.500); });
    if (!m.dead) { if (S.lw) { c.fillStyle = S.line('leaf'); c.beginPath(); G.leaves.forEach(q => { if (q.edge) A.leaf(c, q.x - cos(q.a) * 1.200 * k, q.y - sin(q.a) * 1.200 * k, q.a, q.l + 3 * k, .46); }); c.fill(); } A.paintLeaves(c, S.lod ? G.leaves : G.leaves.filter((_, i) => i % 2), lf, S.lod, .38); }
    G.front.forEach((b, i) => { G.thorns[G.back.length + i].forEach(t => thorn(c, S, t, th, soft)); wood(c, S, b.q, br, m.dead ? 3 : 2.500); if (!m.dead) G.sprays.forEach(q => { if (q[5] === i) spray(c, S, q, lf); }); });
    if (!m.dead) G.front.forEach((b, i) => G.thorns[G.back.length + i].forEach((t, j) => { if (b.long || j % 2) thorn(c, S, t, th, soft); })); // 葉の上にも、とげを出す
    if (!m.dead) G.roses.forEach((r, i) => { if (S.bloom || i % 4 === 0) rose(c, S, [r[0], r[1], r[2] * (S.bloom ? 1.120 : .92), i]); }); nest(c, S, G, m);
  }
  function draw(c, G, o = {}) {
    const S = E.skin(o), m = { dead: S.burnt }, k = G.k, br = m.dead ? DEAD : S('briar'); if (S.ground) { M.contact(c, S, G.w * .98, 2, 0, 11 * k); }
    if (S.up) { const R = rng(7, 1025), so = S('soil'), q = B.soft([...Array.from({ length: 12 }, (_, i) => [lerp(-G.W * .93, G.W * .93, i / 11), -8 * k]), ...Array.from({ length: 12 }, (_, i) => [lerp(G.W * .9, -G.W * .9, i / 11), R.in(5, 12) * k])]); if (S.lw) stroke(c, q, S.line('wood'), S.lw); fill(c, q, lin(c, 0, -4, 0, 12 * k, at(so, 2.700), at(so, 1.300))); }
    if (S.up) for (let i = 0; i < 9; i++) { const R = rng(i, 1023), x = lerp(-G.W * .8, G.W * .8, i / 8), q = [[x, 0, 3.200 * k], [x + R.pm(6) * k, 7 * k, 2 * k], [x + R.pm(12) * k, R.in(12, 18) * k, .6 * k]]; wood(c, S, q, S('soil'), 2.800); } // 浮くと、根がぶらさがる
    c.save(); if (S.has('soft')) c.transform(1.040, 0, 0, .8, 0, 0); if (S.hurt) { c.save(); c.clip(GAP(G), 'evenodd'); wall(c, S, G, m); c.restore(); stubs(c, S, G, br); } else wall(c, S, G, m); c.restore();
    // 根もとの落ち葉と草
    if (!S.up && S.lod) { const R = rng(4, 1024), lf = m.dead ? DEAD : S('leaf'); for (let i = 0; i < Math.round(G.w / 15); i++) { const x = lerp(-G.W * .98, G.W * .98, (i + .5) / (G.w / 15)); if (S.hurt && abs(x + G.W * .1) < 34 * k) continue; A.tuft(c, x + R.pm(5), R.in(2, 7) * k, R.in(9, 18) * k, lf.slice(1, 5), R, 6, 1.200); } if (m.dead) for (let i = 0; i < Math.round(G.w / 12); i++) { const x = R.pm(G.W * 1.020), y = R.in(3, 15) * k, q = pathOf(p => A.leaf(p, x, y, R() * TAU, R.in(7, 11) * k, .4)); fill(c, q, at(DEAD, R.in(1.800, 4.200))); } }
    if (S.wet && S.lod) [[-.7, -.6], [-.36, -.78], [.1, -.5], [.62, -.72], [.8, -.36], [-.52, -.3]].forEach(([a, b]) => B.bead(c, a * G.W, b * G.h, 2.300 * k)); E.eyes(c, S, -G.W * .2, -G.h * .5, { gap: 15 * k, k: 1.900 * k, mouth: 16 * k });
  }
  function stubs(c, S, G, br) { const k = G.k, x = -G.W * .1, h = G.h, lf = S('leaf'), E0 = [[-38, .06], [-35, .16], [-41, .3], [-32, .44], [-37, .58], [-27, .7], [-30, .84], [37, .07], [33, .15], [40, .28], [30, .46], [37, .6], [28, .74], [33, .88], [-34, .96], [35, .98]]; if (!S.burnt) E0.forEach(([a, v], i) => { const s = Math.sign(a), X = x + a * k + s * 4 * k, Y = -h * v; [[0, 0], [s * 9, 6], [s * 7, -8]].forEach(([p, q], j) => B.leafy(c, S, X + p * k, Y + q * k, (s < 0 ? .1 : PI - .1) + (j - 1) * .7 + (i % 3 - 1) * .3, (13 - j) * k, .46, 2 * k, lf, 2.100 + (i + j) % 3 * .6, { ink: .62 })); }); const K = S.stone ? A.broken.CORE.rock : S.burnt ? ['#1a1218', '#3a2a30', '#6a4a44', '#a87a5c', '#d8a878'] : A.broken.CORE.leaf; [[-34, .2, -1, 5], [-31, .46, -1, 6], [-26, .72, -1, 4.500], [33, .17, 1, 5.500], [30, .5, 1, 6], [28, .76, 1, 4.500]].forEach(([a, v, s, r], i) => { const X = x + a * k, Y = -h * v; wood(c, S, [[X + s * 15 * k, Y + (i % 2 ? 6 : -5) * k, r * k], [X - s * 2 * k, Y, r * .94 * k]], br, 2.600); el(c, X - s * 2 * k, Y, r * .62 * k, r * k, at(K, 3.200), S.line('leaf'), 1.600); if (S.lod) el(c, X - s * 2 * k, Y, r * .28 * k, r * .5 * k, null, alpha(at(K, 1), .8), .8); }); if (S.up) return; [[-14, 8, 19, .16, 4.400], [12, 13, 16, -.24, 3.800], [-30, 15, 12, .1, 3.200]].forEach(([a, y, l, t, r], i) => { const X = x + a * k, q = [[X, y * k, r * k], [X + cos(t) * l * k, (y + sin(t) * l) * k, r * .9 * k]]; wood(c, S, q, br, 2.800); thorn(c, S, [(q[0][0] + q[1][0]) / 2, y * k - r * k * .6, -PI / 2, 8 * k, r * .4 * k], S('bone')); el(c, X, y * k, r * .6 * k, r * k, at(K, 3.200), S.line('leaf'), 1.400); void i; }); }
  A.kinds.hedge = { id: 'hedge', name: 'いばらの壁', crafted: true, size: [250, 150], shape: shapeOf, draw, anchors: G => ({ nest: G.nest || [0, -G.h * .6], gap: [-G.W * .1, -G.h * .4], left: [-G.W, -G.h * .34], right: [G.W, -G.h * .34], top: [0, -G.h * .9] }), box: G => G.box, seeds: [1], slim: 5, states: { normal: '道をふさぐ', bloom: '花ざかり', burnt: '枯れて透ける', hurt: 'まん中が開く' } };
  A.parts.briar = { PRE, preset: (n, o) => { PRE[n] = { w: 250, h: 150, ...o }; made.delete(n); return n; }, rose, thorn, cane: wood }; void mix;
})(ObjectArt);
;

/* ==== object-art-phase3-0-h/art/oldtree.js ==== */
/* 森の古木（Phase 3.0-H）。千年 ここに立っている木。
   ・フクロウのうろは、本編と同じ位置（足もとから左へ33、上へ155 がとまり木）。フクロウは別の対象なので、ここには描かない
   ・form で分けて描ける：back＝幹と奥の枝葉、front＝手前の枝葉だけ。人物を枝葉の間に立たせる背景で使う
   preset(番号, {spread, height, root, lush}) で、枝の広がり・高さ・根の張り・葉の量を変えた形を登録できる */
(A => {
  'use strict';
  const { rng, lerp, clamp, mix, alpha, pathOf, fill, stroke, clip, sliver, TAU } = A, M = A.matter, E = A.soft, B = A.brush, { at, line, lin, el, shape } = M, { sin, cos, PI, max, min, abs } = Math;
  const PRE = { 1: {} }, made = new Map(), DEAD = ['#33241f', '#5c4032', '#8a6242', '#b18555', '#d2ab72', '#eed3a0'];
  // 幹の左右の輪郭。[y, 左, 右]
  const EDGE = [[4, -64, 62], [-10, -54, 50], [-30, -45, 41], [-62, -39, 34], [-98, -44, 33], [-128, -58, 35], [-156, -75, 38], [-184, -81, 40], [-212, -77, 33], [-236, -62, 26], [-256, -40, 18]];
  const LIMB = [[[14, -166, 19], [52, -188, 14], [86, -208, 10], [112, -232, 5.500]], [[-58, -176, 13], [-92, -198, 10], [-118, -222, 5]], [[-6, -236, 19], [10, -266, 12], [26, -292, 6]], [[-44, -240, 13], [-64, -266, 8], [-78, -284, 4]], [[24, -140, 11], [58, -152, 7.500], [84, -170, 4]]];
  const ROOT = [[[-30, -84, 2], [-38, -52, 9], [-52, -20, 14], [-78, -3, 9.500], [-106, 5, 3.500]], [[28, -80, 2], [33, -50, 8], [48, -20, 13], [78, -2, 9], [108, 6, 3.500]], [[-20, -88, 1], [-19, -54, 6], [-23, -22, 11], [-36, 3, 10], [-64, 14, 3.500]], [[12, -84, 1], [13, -50, 6], [18, -20, 11], [34, 4, 9.500], [64, 15, 3.500]]];
  // 葉の房 [x, y, 半径, 手前か]
  const TUFT = [[-108, -236, 46, 0], [104, -244, 50, 0], [-62, -288, 46, 0], [52, -290, 50, 0], [-6, -312, 48, 0], [0, -262, 34, 0], [138, -226, 33, 1], [102, -188, 32, 1], [-138, -218, 31, 1], [-98, -262, 37, 1], [-52, -300, 37, 1], [2, -300, 40, 1], [56, -282, 40, 1], [104, -262, 36, 1], [-66, -268, 24, 1], [24, -262, 27, 1], [54, -238, 28, 1]];
  function shapeOf(seed) {
    if (made.has(seed)) return made.get(seed); const P = { spread: 1, height: 1, root: 1, lush: 1, ...(PRE[seed] || {}) }, h = P.height, s = P.spread, R = rng(seed, 1031), fx = (x, y) => y < -120 && abs(x) > 40 ? Math.sign(x) * (40 + (abs(x) - 40) * s) : x, map = q => q.map(([x, y, r]) => [fx(x, y), y * h, r]);
    const edge = EDGE.map(([y, a, b]) => [y * h, a, b]), limbs = LIMB.map(map), roots = ROOT.map(q => q.map(([x, y, r]) => [x * (abs(x) > 40 ? P.root : 1), y, r])), groups = [[], []], masses = [[], []]; TUFT.forEach(([x, y, r, f], i) => { const k = { x: fx(x, y), y: y * h, r: r * (.92 + .08 * P.lush), light: clamp((-y - 226) / 90 * .55 - x / 460 + .16, -.45, .7), size: 11.500, n: Math.round(r * r * .078 * P.lush), squash: .82 }; masses[f].push(k); const l = A.cluster(R, k); l.forEach((q, j) => { q.mark = j % 3 === 0; q.skip = j % 2; }); groups[f].push(l); void i; });
    // 樹皮のすじ
    const at2 = (y, k) => { let i = 0; while (i < edge.length - 2 && y < edge[i + 1][0]) i++; const [y0, a, b] = edge[i], [y1, d, e] = edge[i + 1], u = clamp((y - y0) / (y1 - y0), 0, 1); return lerp(lerp(a, d, u), lerp(b, e, u), k); }, ridges = Array.from({ length: 13 }, (_, i) => { const k = (i + .5) / 13, p = R() * 6, q = []; for (let j = 0; j <= 15; j++) { const y = lerp(-3, -250 * h, j / 15); q.push([at2(y, clamp(k + sin(j * .8 + p) * .022, .02, .98)), y]); } return { k, q, w: R.in(1.700, 3.600), from: R.in(0, 3) | 0, to: 15 - (R.in(0, 5) | 0) }; });
    const xs = [...masses[0], ...masses[1]], x0 = min(-118 * P.root, ...xs.map(k => k.x - k.r * 1.420)), x1 = max(120 * P.root, ...xs.map(k => k.x + k.r * 1.420)), G = { seed, P, h, edge, limbs, roots, groups, masses, ridges, hollow: [-36, -200 * h], perch: [-33, -155 * h], box: { x0: Math.floor(x0) - 5, x1: Math.ceil(x1) + 5, y0: Math.floor(min(...xs.map(k => k.y - k.r * 1.250))) - 5, y1: 31 } }; if (made.size > 16) made.delete(made.keys().next().value); made.set(seed, G); return G;
  }
  const TRUNK = G => pathOf(p => { const L = G.edge.map(([y, a]) => [a, y]), Rr = G.edge.map(([y, , b]) => [b, y]).reverse(); p.moveTo(...L[0]); A.along(p, L); p.quadraticCurveTo((L[L.length - 1][0] + Rr[0][0]) / 2, Rr[0][1] - 14, ...Rr[0]); A.along(p, Rr); p.quadraticCurveTo(0, 16, ...L[0]); p.closePath(); });
  const bough = (c, S, q, w, v) => { const p = A.limbPath(q); if (S.lw) stroke(c, p, S.line('wood'), S.lw * 1.100); fill(c, p, at(w, v)); if (S.lod) { fill(c, A.limbPath(q, .15, 1), at(w, v - 1.100)); fill(c, A.limbPath(q, -.85, -.35), at(w, v + 1.100)); fill(c, A.limbPath(q, -.05, .03), alpha(at(w, .5), .6)); } };
  function trunk(c, S, G, w) {
    const ink = S.line('wood'), h = G.h, p = TRUNK(G); G.roots.slice(0, 2).forEach(q => bough(c, S, q, w, 2.300)); if (S.lw) stroke(c, p, ink, S.lw * 1.150); fill(c, p, lin(c, -78, 0, 46, 0, [0, at(w, 2.500)], [.22, at(w, 3.900)], [.5, at(w, 2.800)], [.8, at(w, 1.600)], [1, at(w, .7)])); clip(c, p, () => {
      G.ridges.forEach(({ k, q, w: t, from, to }) => { const r = q.slice(from, to + 1); if (S.lod) { line(c, r.map(([x, y]) => [x - t * .75, y]), alpha(at(w, 4.500 - k * 2), .8), t * .7, true); } line(c, r, alpha(at(w, .4), S.lod ? .85 : .6), t * (S.lod ? .72 : 1), true); }); if (S.fine) { const R = rng(G.seed, 1032); for (let i = 0; i < 130; i++) { const g = G.ridges[R() * 13 | 0], [x, y] = g.q[R() * 15 | 0], a = x + R.in(2, 9), b = y + R.pm(9); line(c, [[a, b], [a + R.in(2, 5), b + R.pm(2.500)]], alpha(at(w, i % 2 ? .7 : 4.300 - g.k * 1.600), .5), .9); } }
      c.fillStyle = lin(c, 0, -252 * h, 0, -196 * h, alpha('#120c1c', .72), alpha('#120c1c', 0)); c.fillRect(-120, -262 * h, 220, 70 * h); c.fillStyle = lin(c, 0, -34, 0, 6, alpha('#120c1c', 0), alpha('#120c1c', .34)); c.fillRect(-120, -34, 240, 46); });
    G.roots.slice(2).forEach(q => bough(c, S, q, w, 2.900));
    // うろ。ふちが盛りあがり、中は暗い
    const [x, y] = G.hollow, ovoid = (a, b, wob, dx = 0, dy = 0) => B.soft(Array.from({ length: 14 }, (_, i) => { const t = i / 14 * TAU, q = 1 + wob * (sin(t * 3 + 1.200) * .5 + sin(t * 5 + 2) * .3 + (sin(t) < -.7 ? .7 : 0)); return [x + dx + cos(t) * a * q * (1 + sin(t) * .07), y + dy + sin(t) * b * q]; })), lip = ovoid(42, 49, .07), hole = ovoid(33.500, 41, .06, 2, 1); if (S.lw) stroke(c, lip, ink, S.lw); fill(c, lip, lin(c, x - 40, y - 40, x + 40, y + 40, at(w, 4.400), at(w, 3), at(w, 1.500))); if (S.lod) { clip(c, lip, () => { [[.95, .9, 1.500], [.9, .5, 1.100], [.85, .8, 1.400]].forEach(([k, a, t], i) => stroke(c, ovoid(42 * k, 49 * k, .07 + i * .02), alpha(at(w, i === 1 ? 4.800 : .7), a * .8), t)); for (let i = 0; i < 22; i++) { const t = i / 22 * TAU + (i % 3) * .06; line(c, [[x + cos(t) * 35, y + sin(t) * 43], [x + cos(t + .1) * 43, y + sin(t + .1) * 51]], alpha(at(w, i % 2 ? .8 : 4.400), .45), 1.100); } }); } stroke(c, hole, ink, 2.400); fill(c, hole, lin(c, 0, y - 44, 0, y + 44, S.stone || S.pale ? at(w, .1) : '#150f24', S.stone || S.pale ? at(w, .4) : '#241832', at(w, 1.600))); if (S.lod) clip(c, hole, () => { stroke(c, ovoid(29, 36, .08, 4, 3), alpha(at(w, 2), .35), 1.600); stroke(c, ovoid(23, 29, .1, 6, 5), alpha(at(w, 1.700), .26), 1.400); el(c, x + 2, y + 42, 30, 7.500, at(S('straw'), S.plain ? 1.800 : 2)); for (let i = 0; i < 12; i++) line(c, [[x - 24 + i * 4.400, y + 40], [x - 22 + i * 4.400 + (i % 3) * 2, y + 33 + i % 3 * 2]], at(S('straw'), 3.400), 1.100); });
    // とまり木
    const b = [[-97, -153 * h, 5.200], [-80, -147 * h, 7.200], [-52, -145.500 * h, 8.800], [-22, -146.500 * h, 9], [2, -152 * h, 6.500], [14, -162 * h, 2]]; if (S.lod) clip(c, p, () => { c.save(); c.translate(2, 8); fill(c, A.limbPath(b), alpha('#120c1c', .42)); c.restore(); }); bough(c, S, [[-74, -148 * h, 3.600], [-84, -160 * h, 2.400], [-88, -170 * h, 1.200]], w, 2.900); bough(c, S, b, w, 3.200); { const e = shape([[-97, -159 * h], [-102, -156 * h], [-98.500, -153.500 * h], [-103, -151 * h], [-97, -147.500 * h], [-94, -153 * h]]); if (S.lw) stroke(c, e, ink, S.lw * .8); fill(c, e, at(S.burnt ? DEAD : S('pine'), 3.600)); } if (!S.burnt && !S.stone && S.lod) [[-88, -170, -2], [-87, -167, -.8], [-84, -160, -2.800], [6, -154, -.4]].forEach(([a, e, r]) => B.leafy(c, S, a, e * h, r, 10, .42, 1, S('leaf'), 3.200, { ink: .6 }));
  }
  function dressing(c, S, G) { // 苔、つた、さるのこしかけ
    if (S.burnt) return; const R = rng(G.seed, 1033), ms = S('moss'), lf = S('leaf'), h = G.h; if (S.lod) { [[-70, -9, 30, 6], [-36, -24, 14, 16], [60, -10, 26, 6], [22, -8, 22, 7], [-47, -112 * h, 6, 24], [-20, 3, 20, 5]].forEach(([x, y, a, b]) => { for (let i = 0; i < (S.fine ? 24 : 9); i++) { const t = R() * TAU, k = Math.sqrt(R()), X = x + cos(t) * k * a * .8, Y = y + sin(t) * k * b * .7; el(c, X, Y, R.in(1.700, 4), R.in(1.200, 2.400), at(ms, clamp(2.700 - (Y - y) / b * 1.300 + R.pm(.7), .8, 4.700))); } }); }
    [[27, -92 * h, 15], [31, -77 * h, 12], [25, -106 * h, 10]].forEach(([x, y, r], i) => { const t = S('crust'), p = pathOf(k => { k.moveTo(x - r * .5, y - 2); k.quadraticCurveTo(x + r * .1, y - r * .62, x + r, y - 1); k.quadraticCurveTo(x + r * .5, y + r * .34, x - r * .5, y + 3); k.closePath(); }); if (S.lw) stroke(c, p, S.line('wood'), S.lw * .8); fill(c, p, lin(c, 0, y - r * .5, 0, y + r * .3, at(t, 4.200), at(t, 2.800))); if (S.lod) line(c, [[x - r * .4, y + 2], [x + r * .4, y + r * .15], [x + r * .95, y - .5]], at(S('bone'), 4.700), 1.700, true); void i; });
    const vine = (q, n, k) => { const l = E.spline(q, 5); if (S.lw) line(c, l, S.line('leaf'), 3.400, true); line(c, l, at(S('briar'), 3), 1.700, true); for (let i = 1; i <= n; i++) { const [x, y] = l[Math.round(i / n * (l.length - 1))], s = i % 2 ? 1 : -1; B.leafy(c, S, x, y, s > 0 ? .5 : PI - .5, 10.500 * k, .44, 3, lf, 3 + (i % 3) * .4, { ink: .6 }); } }; vine([[64, -186 * h], [66, -160 * h], [61, -138 * h], [65, -116 * h]], 8, 1); vine([[96, -196 * h], [99, -176 * h], [95, -158 * h]], 6, .9); vine([[-108, -206 * h], [-111, -184 * h], [-106, -166 * h]], 6, .9); vine([[-52, 3], [-40, -34], [-48, -70], [-37, -104 * h]], 10, 1.050);
  }
  function mass(c, S, G, f, m) {
    const lf = m.dead ? DEAD : S('leaf'), R = rng(G.seed + f * 9, 1034); if (m.dead) { G.limbs.forEach((q, i) => { const e = q[q.length - 1], s = Math.sign(e[0]) || 1; if (f === (i % 2)) [[24, -16], [14, -28], [28, 4]].forEach(([x, y]) => { line(c, [[e[0] - s * 8, e[1] + 5], [e[0] + s * x * .5, e[1] + y * .6], [e[0] + s * x, e[1] + y]], S.line('wood'), 4.400, true); line(c, [[e[0] - s * 8, e[1] + 5], [e[0] + s * x * .5, e[1] + y * .6], [e[0] + s * x, e[1] + y]], at(S('bark'), 2.300), 2.200, true); }); }); A.paintLeaves(c, G.groups[f].flat().filter((q, i) => i % 6 === 0 && q.edge), DEAD, S.lod, .36); return; }
    if (S.lw) { c.fillStyle = S.line('leaf'); c.beginPath(); G.groups[f].flat().forEach(q => { if (q.edge) A.leaf(c, q.x - cos(q.a) * 1.500, q.y - sin(q.a) * 1.500, q.a, q.l + 3.600, .46); }); c.fill(); } G.masses[f].forEach((k, i) => { A.core(c, k, at(lf, f ? 1.300 : .7), R); A.paintLeaves(c, G.groups[f][i].map(q => f ? q : { ...q, v: q.v - .9 }), lf, S.lod, .36); });
    if (S.bloom) G.masses[f].forEach((k, i) => { for (let j = 0; j < 6; j++) { const a = j * 1.050 + i, d = k.r * (.35 + (j % 3) * .24); A.flower(c, k.x + cos(a) * d, k.y + sin(a) * d * .8, R.in(5, 7.500), S.stone || S.pale ? 'stone' : (i + j) % 3 ? 'white' : 'pink', a, .92, S.lod, S.line('leaf')); } });
  }
  function draw(c, G, o = {}) {
    const S = E.skin(o), m = { dead: S.burnt }, w = S('bark'), back = !S.form('front'), front = !S.form('back'); if (back) { if (S.ground) M.contact(c, S, 178 * max(.9, G.P.root), 4, 0, 13); mass(c, S, G, 0, m); G.limbs.forEach(q => bough(c, S, q, w, 2.500)); trunk(c, S, G, w); dressing(c, S, G); if (S.hurt) rift(c, S, G); if (S.lod && !S.up) { const lf = m.dead ? DEAD : S('leaf'), R = rng(G.seed, 1035); [[-88, 8, 13], [-46, 16, 11], [6, 14, 12], [48, 17, 11], [92, 9, 13]].forEach(([x, y, h], i) => A.tuft(c, x * (abs(x) > 60 ? G.P.root : 1), y, h, lf.slice(1, 5), R, 7, 1.200)); if (m.dead || S.bloom) for (let i = 0; i < 22; i++) { const x = R.pm(110), y = R.in(4, 22); if (m.dead) fill(c, pathOf(p => A.leaf(p, x, y, R() * TAU, R.in(7, 11), .42)), at(DEAD, R.in(2, 4.400))); else el(c, x, y, 2.300, 1.400, S.stone || S.pale ? at(S('stone'), 4) : i % 3 ? '#fff2f3' : '#ffc2d2', 0, 0, R() * 3); } } }
    if (front) mass(c, S, G, 1, m); if (back && S.wet && S.lod) [[-20, -70, 2.200], [16, -44, 2], [-52, -118, 2]].forEach(q => B.bead(c, ...q)); if (front && S.wet && S.lod) [[-88, -262, 2.300], [70, -262, 2.300], [118, -236, 2], [-10, -302, 2.100]].forEach(q => B.bead(c, q[0], q[1] * G.h, q[2])); if (back) E.eyes(c, S, -2, -84 * G.h, { gap: 15, k: 1.900, mouth: 17 });
  }
  // 幹のさけめ。雷のように走る割れと、明るい木の中身
  function rift(c, S, G) { const R = rng(G.seed, 1036), K = S.stone ? A.broken.CORE.rock : S.burnt ? ['#1a1218', '#3a2a30', '#6a4a44', '#a87a5c', '#d8a878'] : A.broken.CORE.wood, q = [[8, -140], [6, -122], [3, -104], [5, -84], [1, -64], [3, -46], [0, -28], [2, -8]], w = [0, 4, 9, 13, 15, 12, 7, 0], l = q.map(([x, y], i) => [x - w[i] * .6 + R.pm(1), y * G.h]), r = q.map(([x, y], i) => [x + w[i] * .7 + R.pm(1), (y + 2) * G.h]), p = shape([...l, ...r.slice().reverse()]); stroke(c, p, S.line('wood'), S.lw * 1.400 || 2); fill(c, p, S.stone ? '#3d3850' : '#1b1120'); clip(c, p, () => { const inn = q.map(([x, y], i) => [x - w[i] * .02, y * G.h]); fill(c, shape([...r, ...inn.slice().reverse()]), at(K, 2.800)); if (S.lod) r.forEach(([x, y], i) => { if (i) line(c, [[x - 1, y], [x - w[i] * .5, y - 12]], alpha(at(K, i % 2 ? 1.300 : 4), .8), 1.100); }); }); line(c, l, at(K, 3.600), 1.500); line(c, r, at(K, 4), 1.100); }
  A.kinds.bigtree = { id: 'bigtree', name: '森の古木', crafted: true, size: [230, 300], shape: shapeOf, draw, anchors: G => ({ perch: G.perch, hollow: G.hollow, crown: [0, -300 * G.h], trunk: [-4, -84 * G.h], rootL: [-104 * G.P.root, 4], rootR: [106 * G.P.root, 5] }), box: G => G.box, seeds: [1], slim: 6, states: { normal: '千年の木', bloom: '花ざかり', burnt: '枯れ' } };
  A.parts.oldtree = { PRE, preset: (n, o) => { PRE[n] = { ...o }; made.delete(n); return n; } }; void mix; void sliver; void PI;
})(ObjectArt);
;

/* ==== object-art-phase3-0-h/art/scenery.js ==== */
/* 背景用の共通素材（Phase 3.0-H）。魔法の対象ではない、場面をつなぐ小さな部品。
   草むら・野の花・野のシダ・つる・小石と、露店の日よけ・台・旗・つぼ・品物。
   ・呼び出し方は環境オブジェクトと同じ A.paint(c, 種類, 番号, {lod, form})。夜と小さい表示の仕上げも同じようにかかる
   ・scenery:true の印がある。選ぶ形・状態・台帳には入らない
   ・番号が形の違い。日よけと旗は preset(種類, 番号, {w, …}) で幅を変えられる */
(A => {
  'use strict';
  const { rng, lerp, clamp, alpha, pathOf, fill, stroke, clip, memo, TAU } = A, M = A.matter, E = A.soft, B = A.brush, { at, line, lin, el, shape, part, lathe, barrelLight, hoop, plank } = M, { sin, cos, PI, max, min, abs, round } = Math;
  const kind = (id, name, seeds, box, draw, o = {}) => { const P = {}; A.kinds[id] = { id, name, crafted: true, scenery: true, size: o.size || [60, 40], shape: memo(seed => ({ seed, P: { ...(o.base || {}), ...(P[seed] || {}) } })), draw, anchors: G => o.anchors ? o.anchors(G) : { center: [0, -10] }, box: G => typeof box === 'function' ? box(G) : box, seeds: Array.from({ length: seeds }, (_, i) => i + 1), states: { normal: '通常' }, slim: 3 }; if (o.base) SET[id] = (n, v) => { P[n] = v; const K = A.kinds[id]; K.shape = memo(seed => ({ seed, P: { ...o.base, ...(P[seed] || {}) } })); return n; }; }, SET = {};
  const soft = (c, S, w, h = 5) => { if (S.ground) el(c, 2, 1, w, h, '#1b102638'); };

  // ---- 草むら ---- 1〜2 低い草、3〜4 ふつう、5〜6 穂のある背の高い草
  kind('bgGrass', '草むら', 6, { x0: -52, x1: 54, y0: -66, y1: 12 }, (c, G, o = {}) => {
    const S = E.skin(o), s = G.seed, R = rng(s, 1041), lf = S('leaf'), h = [15, 18, 25, 28, 34, 38][(s - 1) % 6], w = [30, 20, 32, 24, 26, 32][(s - 1) % 6], n = S.lod ? 5 : 3; soft(c, S, w * .9); for (let r = 0; r < 2; r++) for (let i = 0; i < n; i++) { const u = (i + .5) / n * 2 - 1, k = 1 - u * u * .5; A.tuft(c, u * w * (r ? .8 : .95) + R.pm(3), r ? 5 : -1, h * k * R.in(.85, 1.150) * (r ? .72 : 1), r ? lf.slice(2, 6) : lf.slice(0, 4), R, S.lod ? 8 : 5, 1); }
    if (s % 6 > 4 || s % 6 === 0) for (let i = 0; i < 6; i++) { const x = (i - 2.500) * w * .27, t = R.pm(7), y = -h * R.in(1.100, 1.450), q = [[x, 0], [x + t * .4, y * .6], [x + t, y]]; if (S.lw) line(c, q, S.line('leaf'), 2.600, true); line(c, q, at(lf, 3.400), 1.300, true); if (S.lod) for (let j = 0; j < 6; j++) { const a = j / 5, X = x + t * (.7 + a * .3), Y = lerp(y * .72, y, a); el(c, X + (j % 2 ? 2 : -2), Y, 2.700, 1.300, at(S('straw'), 3.300 + a), S.line('leaf'), .7, j % 2 ? -.9 : .9 + PI); } }
  });
  // ---- 野の花 ----
  kind('bgFlower', '野の花', 5, { x0: -46, x1: 48, y0: -56, y1: 12 }, (c, G, o = {}) => {
    const S = E.skin(o), s = G.seed, R = rng(s, 1042), lf = S('leaf'), cols = [['white', 'white', 'sky'], ['pink', 'rose', 'white'], ['sky', 'white', 'sky'], ['white', 'pink', 'white'], ['rose', 'pink', 'rose']][(s - 1) % 5], n = 7 + s % 3; soft(c, S, 30); for (let i = 0; i < 4; i++) A.tuft(c, (i - 1.500) * 15, 2, R.in(12, 19), lf.slice(1, 5), R, S.lod ? 7 : 4, 1.100);
    Array.from({ length: n }, (_, i) => ({ x: lerp(-31, 31, (i + .5) / n) + R.pm(3), h: R.in(17, 40), t: R.pm(5), r: R.in(5, 7.200), i })).sort((a, b) => b.h - a.h).forEach(({ x, h, t, r, i }) => { const q = [[x, 2], [x + t * .2, -h * .5], [x + t, -h]]; if (S.lw) line(c, q, S.line('leaf'), 2.500, true); line(c, q, at(lf, 3), 1.300, true); if (S.lod) B.leafy(c, S, x + t * .15, -h * .4, i % 2 ? -.5 : PI + .5, 7, .4, 1, lf, 3, { ink: .5 }); A.flower(c, x + t, -h, r, cols[i % 3], i, .86, S.lod, S.line('leaf')); });
  });
  // ---- 野のシダ ----
  kind('bgFern', '野のシダ', 3, { x0: -66, x1: 68, y0: -70, y1: 14 }, (c, G, o = {}) => {
    const S = E.skin(o), s = G.seed, R = rng(s, 1043), k = [1, .8, 1.150][(s - 1) % 3]; soft(c, S, 40 * k, 6); [[-24, -34, -56, 12, 1.700], [28, -30, -53, 12, 1.500], [-46, -14, -44, 12, 2.200], [48, -10, -42, 12, 2], [-3, -56, -52, 10, 1.900], [-37, 3, -28, 11, 2.900], [39, 4, -26, 11, 2.600]].forEach(([x, e, p, w, v]) => A.parts.frond(c, S, E.spline([[Math.sign(x) * 2, 2], [x * .3 * k, p * .7 * k], [x * .68 * k, p * k], [(x + R.pm(4)) * k, e * k]], 5), w * k, S('leaf'), v, .5));
  });
  // ---- つる ---- 上の端が原点。壁や枝からたらす。番号で長さが変わる
  kind('bgVine', 'つる', 4, { x0: -28, x1: 30, y0: -8, y1: 136 }, (c, G, o = {}) => {
    const S = E.skin({ ...o, up: true }), s = G.seed, R = rng(s, 1044), L = [62, 92, 120, 78][(s - 1) % 4], lf = S('leaf'), strand = (x, l, w) => { const q = E.spline([[x, -2], [x + R.pm(5), l * .3], [x + R.pm(7), l * .65], [x + R.pm(5), l]], 6), n = round(l / 11); if (S.lw) line(c, q, S.line('leaf'), 3.400, true); line(c, q, at(S('briar'), 3), 1.700, true); for (let i = 1; i <= n; i++) { const [X, Y] = q[round(i / n * (q.length - 1))], d = i % 2 ? 1 : -1; B.leafy(c, S, X, Y, d > 0 ? .55 : PI - .55, w * (1 - i / n * .4), .45, 3, lf, 2.200 + R() * 1.500, { ink: .6 }); } if (s % 2 === 0 && S.lod) A.flower(c, ...q[round(q.length * .6)], 4.600, 'white', s, .9, S.lod, S.line('leaf')); }; strand(-9, L * .6, 12); strand(9, L * .78, 11); strand(0, L, 13);
  }, { anchors: () => ({ hang: [0, 0] }) });
  // ---- 小石 ----
  kind('bgPebble', '小石', 4, { x0: -46, x1: 48, y0: -22, y1: 16 }, (c, G, o = {}) => {
    const S = E.skin(o), s = G.seed, R = rng(s, 1045), st = S('stone'), wm = S('tile'), n = [7, 5, 9, 4][(s - 1) % 4]; Array.from({ length: n }, (_, i) => [lerp(-34, 34, (i + .5) / n) + R.pm(4), R.in(-3, 8), R.in(4, 10) * (i === (s % n) ? 1.400 : 1), i]).sort((a, b) => a[1] - b[1]).forEach(([x, y, r, i]) => { const p = B.soft(Array.from({ length: 9 }, (_, j) => { const a = j / 9 * TAU, q = r * R.in(.86, 1.120); return [x + cos(a) * q, y - r * .35 + sin(a) * q * .66]; })), k = S.plain || i % 4 ? st : wm.map((v, j) => A.mix(v, st[j], .6)); if (S.ground) el(c, x + 1.500, y + r * .24, r * 1.080, r * .32, '#1b102640'); if (S.lw) stroke(c, p, S.line('stone'), S.lw * .9); fill(c, p, lin(c, x - r, y - r, x + r, y + r * .3, at(k, 4.600), at(k, 3.200), at(k, 1.700))); if (S.lod) line(c, [[x - r * .6, y - r * .55], [x - r * .1, y - r * .85], [x + r * .4, y - r * .7]], alpha(at(k, 5), .85), 1, true); }); if (S.lod && s % 2) A.tuft(c, 38, 7, 9, S('leaf').slice(1, 5), R, 6, 1.100);
  });

  // ---- 露店：日よけ ---- 後ろの桟が原点。w 幅、d 張り出し、cols 布の色
  const CLOTH = [['wine', 'straw'], ['teal', 'straw'], ['navy', 'straw'], ['ochre', 'white'], ['plum', 'straw']];
  kind('bgAwning', '日よけ', 5, G => ({ x0: -G.P.w / 2 - 18, x1: G.P.w / 2 + 18, y0: -16, y1: G.P.d + 34 }), (c, G, o = {}) => {
    const S = E.skin({ ...o, up: true }), { w, d } = G.P, [a, b] = CLOTH[(G.seed - 1) % 5], n = max(4, round(w / 27)), f = (u, v) => [lerp(-w / 2, w / 2, u) * lerp(1, 1.070, v), lerp(0, d, v) + sin(v * PI) * 3 + sin(u * PI) * v * 2.500], hem = 14, ink = S.line('cloth'), all = pathOf(p => { p.moveTo(...f(0, 0)); p.lineTo(...f(1, 0)); p.lineTo(...f(1, 1)); for (let i = n - 1; i >= 0; i--) { const [x0, y0] = f((i + 1) / n, 1), [x1, y1] = f(i / n, 1); p.lineTo(x0, y0 + hem * .55); p.quadraticCurveTo((x0 + x1) / 2, (y0 + y1) / 2 + hem * 1.700, x1, y1 + hem * .55); } p.closePath(); }); if (S.lw) stroke(c, all, ink, S.lw);
    for (let i = 0; i < n; i++) { const k = S(i % 2 ? b : a), u0 = i / n, u1 = (i + 1) / n, v = 3.500 - i / n * .9, q = shape([f(u0, 0), f(u1, 0), f(u1, 1), f(u0, 1)]); fill(c, q, lin(c, 0, 0, 0, d, at(k, v - .9), at(k, v + .5), at(k, v + .1))); const [x0, y0] = f(u1, 1), [x1, y1] = f(u0, 1), l = pathOf(p => { p.moveTo(x1, y1); p.lineTo(x0, y0); p.lineTo(x0, y0 + hem * .55); p.quadraticCurveTo((x0 + x1) / 2, (y0 + y1) / 2 + hem * 1.700, x1, y1 + hem * .55); p.closePath(); }); fill(c, l, lin(c, 0, y0, 0, y0 + hem, at(k, v - 1), at(k, v - .1))); if (S.lod) { line(c, [f(u0, .03), f(u0, .5), f(u0, 1)], alpha(at(k, .6), .5), 1, true); line(c, [[x1 + 1.500, y1 + hem * .7], [(x0 + x1) / 2, (y0 + y1) / 2 + hem * 1.060], [x0 - 1.500, y0 + hem * .7]], alpha(at(k, 5), .55), 1, true); } }
    if (S.lod) { line(c, [f(0, 1), f(.5, 1), f(1, 1)], alpha(ink, .55), 1.300, true); line(c, [f(.02, .1), f(.5, .1), f(.98, .1)], alpha('#ffffff', S.plain ? .15 : .4), 1.500, true); } E.tube(c, [[-w / 2 - 8, 0, 5], [0, 0, 5], [w / 2 + 8, 0, 5]], S('oak'), S, { ink: S.line('wood') }); [-1, 1].forEach(s => el(c, s * (w / 2 + 9), 0, 4, 4.400, at(S('brass'), 3.500), S.lw ? S.line('metal') : null, S.lw * .8));
  }, { base: { w: 190, d: 44 }, size: [190, 58], anchors: G => ({ left: [-G.P.w / 2, 0], right: [G.P.w / 2, 0], front: [0, G.P.d] }) });
  // ---- 露店：台 ---- 足もとが原点。h 台の高さ、post 柱の高さ（0で柱なし。日よけの桟をのせる）
  kind('bgStall', '露店の台', 3, G => ({ x0: -G.P.w / 2 - 14, x1: G.P.w / 2 + 40, y0: -max(G.P.post, G.P.h) - 30, y1: 16 }), (c, G, o = {}) => {
    const S = E.skin(o), { w, h, post } = G.P, R = rng(G.seed, 1046), wd = S(['oak', 'pine', 'walnut'][(G.seed - 1) % 3]), ink = S.line('wood'), f = M.camera(-.2, 0, 0), b = M.solid(f, -w / 2, w / 2, 0, h, -17, 17); if (S.ground) M.contact(c, S, w * .96, 4, 0, 8); if (post) [-1, 1].forEach(s => E.tube(c, [[s * (w / 2 - 7) + 6, -h + 2, 6], [s * (w / 2 - 7) + 6, -(h + post) / 2, 6], [s * (w / 2 - 7) + 6, -post, 5.500]], S('oak'), S, { ink: S.line('wood') }));
    const hull = pathOf(p => [b.front, b.side, b.top].forEach(q => p.addPath(M.rim(q)))); if (S.lw) stroke(c, hull, ink, S.lw); fill(c, M.rim(b.side), at(wd, 1.300)); const n = max(3, round(w / 34)); for (let i = 0; i < n; i++) { const g = part(b.front, i / n, (i + 1) / n, 0, 1); plank(c, M.cross(g), wd, rng(G.seed * 9 + i, 1047), { v: 2.900 - i / n * .6, lod: S.lod }); } if (S.lod) for (let i = 1; i < n; i++) line(c, [b.front(i / n, 0), b.front(i / n, 1)], alpha(ink, .75), 1.200);
    // 天板と、前にかけた布
    const t = M.solid(f, -w / 2 - 6, w / 2 + 6, h, h + 6, -21, 21), th = pathOf(p => [t.front, t.side, t.top].forEach(q => p.addPath(M.rim(q)))); if (S.lw) stroke(c, th, ink, S.lw); fill(c, M.rim(t.side), at(wd, 1.700)); plank(c, t.top, wd, R, { v: 4, lod: S.lod }); fill(c, M.rim(t.front), at(wd, 3.200)); if (S.lod) line(c, [t.front(0, 0), t.front(1, 0)], at(wd, 5), 1.100); const k = S(CLOTH[(G.seed - 1) % 5][0]), q = pathOf(p => { const m = 7, P0 = i => t.front(.2 + i / m * .6, .4); p.moveTo(...P0(0)); p.lineTo(...P0(m)); for (let i = m; i > 0; i--) { const [x0, y0] = P0(i), [x1, y1] = P0(i - 1); p.lineTo(x0, y0 + 15); p.lineTo((x0 + x1) / 2, (y0 + y1) / 2 + 23); p.lineTo(x1, y1 + 15); } p.closePath(); }); if (S.lw) stroke(c, q, S.line('cloth'), S.lw * .9); fill(c, q, lin(c, 0, -h, 0, -h + 24, at(k, 3), at(k, 3.700))); if (S.lod) { const [x0, y0] = t.front(.22, .4), [x1, y1] = t.front(.78, .4); line(c, [[x0, y0 + 11], [x1, y1 + 11]], at(S('straw'), 4), 1.500); }
  }, { base: { w: 170, h: 62, post: 0 }, size: [170, 70], anchors: G => ({ top: [0, -G.P.h - 8], left: [-G.P.w / 2 + 13, -G.P.post], right: [G.P.w / 2 - 1, -G.P.post] }) });
  // ---- 露店：つり旗 ---- 左の端が原点
  kind('bgPennant', 'つり旗', 3, G => ({ x0: -8, x1: G.P.w + 8, y0: -8, y1: G.P.sag + 40 }), (c, G, o = {}) => {
    const S = E.skin({ ...o, up: true }), { w, sag } = G.P, n = max(3, round(w / 30)), y = u => sin(u * PI) * sag, cols = [['wine', 'straw', 'teal'], ['navy', 'ochre', 'white'], ['plum', 'olive', 'straw']][(G.seed - 1) % 3], cord = Array.from({ length: 13 }, (_, i) => [i / 12 * w, y(i / 12)]); if (S.lw) line(c, cord, S.line('cloth'), 3.400, true); line(c, cord, at(S('rope'), 3.600), 1.700, true); for (let i = 0; i < n; i++) { const u = (i + .5) / n, x = u * w, Y = y(u), k = S(cols[i % 3]), r = w / n * .36, t = cos(u * PI) * sag / w * PI, q = shape([[x - r, Y - r * t], [x + r, Y + r * t], [x + 2 + r * .2, Y + 27]]); if (S.lw) stroke(c, q, S.line('cloth'), S.lw * .85); fill(c, q, lin(c, x - r, 0, x + r, 0, at(k, 4), at(k, 2.700))); if (S.lod) { line(c, [[x - r * .8, Y + 2], [x + r * .8, Y + 2 + r * t]], alpha(at(k, 1), .6), 1.400); el(c, x + .5, Y + 9, 2.200, 2.200, alpha(at(S('white'), 5), .85)); } }
  }, { base: { w: 180, sag: 20 }, size: [180, 50], anchors: G => ({ left: [0, 0], right: [G.P.w, 0] }) });
  // ---- つぼ ----
  kind('bgJar', 'つぼ', 4, { x0: -28, x1: 34, y0: -64, y1: 10 }, (c, G, o = {}) => {
    const S = E.skin(o), s = (G.seed - 1) % 4, prof = [[[0, 13], [-12, 21], [-30, 22], [-42, 13], [-48, 11], [-53, 14]], [[0, 10], [-9, 18], [-20, 20], [-30, 16], [-34, 15], [-37, 17]], [[0, 9], [-14, 14], [-32, 15], [-44, 8], [-54, 7], [-58, 10]], [[0, 15], [-10, 23], [-22, 24], [-31, 20], [-34, 21]]][s], k = S(['clay', 'teal', 'china', 'ochre'][s]), R = max(...prof.map(q => q[1])), p = lathe(prof.slice().reverse()), [ty, tr] = prof[prof.length - 1], ink = S.line('stone'); if (S.ground) el(c, 3, 1, R * 1.080, 5.500, '#1b102648'); if (S.lw) stroke(c, p, ink, S.lw); fill(c, p, barrelLight(c, -R, R, k, 'gloss')); clip(c, p, () => { const w = S(['straw', 'white', 'navy', 'wine'][s]), y = [-26, -18, -24, -18][s]; [[y, 6], [y + 9, 2]].forEach(([Y, h]) => { c.fillStyle = barrelLight(c, -R, R, w, 'matte'); c.beginPath(); c.moveTo(-30, Y); c.quadraticCurveTo(0, Y + 9, 30, Y); c.lineTo(30, Y + h); c.quadraticCurveTo(0, Y + h + 9, -30, Y + h); c.closePath(); c.fill(); }); }); if (S.lw) el(c, 0, ty, tr + S.lw * .5, tr * .27 + S.lw * .5, ink); el(c, 0, ty, tr, tr * .27, at(k, 4.200)); el(c, 0, ty + .6, tr * .74, tr * .18, at(k, .5)); if (s === 3 && S.lod) for (let i = 0; i < 9; i++) { const a = i * 2.400, d = tr * .5 * Math.sqrt(i / 9); el(c, cos(a) * d * 1.300, ty - 3 + sin(a) * d * .4, 4.400, 3.900, at(S('orange'), 2.600 + (i % 3) * .7), S.line('wood'), .9); }
  });
  // ---- 品物 ---- 1 りんご、2 パン、3 薬びん、4 布の反物
  kind('bgGoods', '品物', 4, { x0: -40, x1: 44, y0: -44, y1: 10 }, (c, G, o = {}) => {
    const S = E.skin(o), s = (G.seed - 1) % 4, w = S('pine'), ink = S.line('wood'), tray = () => { const f = M.camera(-.22, 0, 0), b = M.solid(f, -29, 29, 0, 11, -12, 12), h = pathOf(p => [b.front, b.side].forEach(q => p.addPath(M.rim(q)))); if (S.lw) stroke(c, h, ink, S.lw); fill(c, M.rim(b.side), at(w, 1.700)); plank(c, b.front, w, rng(s, 1048), { v: 3.500, lod: S.lod }); }; if (S.ground) el(c, 4, 1, 35, 6, '#1b102640');
    if (s === 0) { [[-20, -16], [-6, -18], [8, -17], [21, -15], [-13, -24], [1, -26], [14, -24], [-2, -33]].forEach(([x, y], i) => { const k = S(i % 3 === 2 ? 'olive' : 'red'); el(c, x + 2, y, 8, 7.500, at(k, 3), S.lw ? ink : null, S.lw * .85); el(c, x, y - 2, 4.600, 3.800, alpha(at(k, 4.600), .75)); if (S.lod) { line(c, [[x + 2, y - 6], [x + 3.500, y - 10]], at(S('bark'), 2), 1.500); el(c, x - 1, y - 3.500, 1.500, 1, '#ffffffc0'); } }); tray(); }
    if (s === 1) { [[-15, -16, -.2], [10, -17, .15], [-3, -26, .05], [20, -23, .5]].forEach(([x, y, a]) => { c.save(); c.translate(x, y); c.rotate(a); const k = S('crust'); el(c, 0, 0, 17, 8.500, lin(c, 0, -8, 0, 8, at(k, 4.500), at(k, 3.200), at(k, 1.900)), S.lw ? ink : null, S.lw * .9); if (S.lod) [-8, 0, 8].forEach(q => line(c, [[q - 2.500, -4.500], [q + 2.500, 2.500]], at(S('crumb'), 4), 2.100)); c.restore(); }); tray(); }
    if (s === 2) [[-22, 'violet', 30, 9], [-3, 'teal', 36, 8], [16, 'orange', 27, 10], [31, 'sea', 22, 7]].forEach(([x, n, h, r]) => { const k = S(n), p = lathe([[-h, r * .42], [-h * .68, r * .42], [-h * .5, r], [-4, r], [0, r * .8]], x), q = lathe([[-h - 6, r * .5], [-h + 1, r * .46]], x); if (S.lw) { stroke(c, q, ink, S.lw * .8); stroke(c, p, S.line('metal'), S.lw * .9); } fill(c, q, barrelLight(c, x - r * .5, x + r * .5, S('straw'), 'matte')); fill(c, p, barrelLight(c, x - r, x + r, S('glass'), 'gloss')); clip(c, p, () => { c.fillStyle = barrelLight(c, x - r, x + r, k, 'gloss'); c.fillRect(x - r, -h * .46, r * 2, h); el(c, x, -h * .46, r, 1.600, at(k, 4.800)); }); if (S.lod) line(c, [[x - r * .55, -5], [x - r * .55, -h * .46]], '#ffffffb0', 1.600, true); });
    if (s === 3) [[-17, -8, 'wine'], [15, -8, 'navy'], [-1, -23, 'ochre']].forEach(([x, y, n]) => { const k = S(n), p = pathOf(q => q.roundRect(x - 18, y - 8, 36, 16, 7)); if (S.lw) stroke(c, p, S.line('cloth'), S.lw); fill(c, p, lin(c, 0, y - 8, 0, y + 8, at(k, 4.300), at(k, 3.200), at(k, 1.600))); el(c, x + 16, y, 5, 7.600, at(k, 3.700), S.lw ? S.line('cloth') : null, S.lw * .7); if (S.lod) { c.strokeStyle = alpha(at(k, 1), .8); c.lineWidth = 1; c.beginPath(); c.ellipse(x + 16, y, 2.700, 4.500, 0, 0, TAU); c.stroke(); line(c, [[x - 12, y - 4], [x + 6, y - 4]], alpha(at(k, 5), .6), 1.400, true); } });
  });
  A.SCENERY = Object.keys(A.kinds).filter(k => A.kinds[k].scenery); A.parts.scenery = { preset: (id, n, v) => SET[id](n, v), CLOTH }; void clamp; void abs; void min; void hoop;
})(ObjectArt);
;

/* ==== object-art-phase3-0-f/art/studio.js ==== */
/* 仕上げの土台（Phase 3.0-F）。3.0-D・3.0-E の素材を全部読んだあと、この工程の最初に読み込む。
   ・A.before … 上書きする前の素材と受け渡し口。仕上げの下地と、新旧比較に使う
   ・A.studio … 絵を1度だけ別の紙へ描き、縁の霜・縁の光・輪郭の補強を足してから戻す
   元のファイルは書き換えない。紙は使い回し、画像を保存する仕組み（bank.js）はそのまま使う。 */
(A => {
  'use strict';
  const { max, min, ceil, floor, hypot, abs } = Math, K = A.kinds;
  A.before = { kinds: { ...K }, resolve: A.resolve, paint: A.paint, lights: A.lights, live: A.live, release: A.releaseE || A.release };

  // ---- 紙 ---- 3枚組。入れ子で呼ばれたら次の組を使う
  const LIMIT = 6e6, pads = []; let deep = 0;
  const pad = (i, w, h) => { let p = pads[i]; if (!p) { const cv = document.createElement('canvas'); cv.width = cv.height = 8; p = pads[i] = { cv, g: cv.getContext('2d') }; } if (p.cv.width < w || p.cv.height < h) { p.cv.width = max(w, p.cv.width); p.cv.height = max(h, p.cv.height); } return p; };
  /* box＝素材の座標の範囲。fn(S) の中で S.page(0) に仕上がりを描く。
     S.page(n) … 消してから渡す。S.on(p, how, alpha, f) … 重ね方を決めて描く
     S.lay(to, from, how, alpha, dx, dy) … 紙から紙へ。dx,dy は素材の単位のずれ */
  A.studio = (c, box, fn, room = 12) => {
    const m = c.getTransform(), real = hypot(m.a, m.b) || 1, x0 = box.x0 - room, y0 = box.y0 - room, W = box.x1 - box.x0 + room * 2, H = box.y1 - box.y0 + room * 2, q = min(real, Math.sqrt(LIMIT / (W * H)));
    // まっすぐ置かれているときは、画素をそろえて戻す（にじませない）
    const flat = q === real && m.b === 0 && m.c === 0 && m.a > 0 && abs(m.a - m.d) < 1e-6, X = flat ? floor(m.e + x0 * q) : 0, Y = flat ? floor(m.f + y0 * q) : 0, ox = flat ? m.e - X : -x0 * q, oy = flat ? m.f - Y : -y0 * q, w = ceil(W * q) + 2, h = ceil(H * q) + 2, base = deep * 3; deep++;
    const S = {
      q, box, w, h,
      page: n => { const p = pad(base + n, w, h), g = p.g; g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 1; g.globalCompositeOperation = 'source-over'; g.clearRect(0, 0, p.cv.width, p.cv.height); g.imageSmoothingQuality = 'high'; g.setTransform(q, 0, 0, q, ox, oy); return p; },
      on: (p, how, alpha, f) => { const g = p.g; g.save(); g.globalCompositeOperation = how; g.globalAlpha = alpha; f(g); g.restore(); },
      lay: (to, from, how = 'source-over', alpha = 1, dx = 0, dy = 0) => { const g = to.g; g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.globalCompositeOperation = how; g.globalAlpha = alpha; g.drawImage(from.cv, 0, 0, w, h, dx * q, dy * q, w, h); g.restore(); },
      wash: (p, col, how = 'source-atop', alpha = 1) => { const g = p.g; g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.globalCompositeOperation = how; g.globalAlpha = alpha; g.fillStyle = col; g.fillRect(0, 0, w, h); g.restore(); }
    };
    try { const out = fn(S) || pads[base]; c.save(); if (flat) { c.setTransform(1, 0, 0, 1, 0, 0); c.drawImage(out.cv, 0, 0, w, h, X, Y, w, h); } else c.drawImage(out.cv, 0, 0, w, h, x0, y0, w / q, h / q); c.restore(); } finally { deep--; }
  };
  A.studio.clear = () => { pads.forEach(p => { p.cv.width = p.cv.height = 8; }); };
  Object.defineProperty(A.studio, 'bytes', { get: () => pads.reduce((n, p) => n + p.cv.width * p.cv.height * 4, 0) });

  /* 縁の帯。to へ、from の輪郭のうち (dx,dy) の反対側を向いた縁だけを、col の色で残す。
     例：(0, 2) なら上を向いた縁、(1.2, 1.6) なら左上の縁。floor より下（接地の影・草）には付けない */
  A.studio.edge = (S, to, from, dx, dy, col, floorY = -1.5) => { S.lay(to, from); S.lay(to, from, 'destination-out', 1, dx, dy); if (floorY !== null) S.on(to, 'destination-out', 1, g => { g.fillStyle = '#000'; g.fillRect(-900, floorY, 1800, 900); }); if (col) S.wash(to, col, 'source-in'); return to; };
})(ObjectArt);
;

/* ==== object-art-phase3-0-f/art/break.js ==== */
/* 割れた姿（Phase 3.0-F）。魔法のひびは「線」ではなく「形」で伝える。
   ・cleave … 絵を1本の線で2つに分け、片方を動かす。輪郭に段と切れこみが出る
   ・断面   … 分かれた間に、風化していない明るい内側を見せる
   ・chunk  … 足もとへ落ちた破片。角があり、割れ口が明るい
   発光や記号は使わない。色を抜いても、輪郭の段差と明るい断面で読める。 */
(A => {
  'use strict';
  const { rng, clamp, lerp, alpha, pathOf, fill, stroke, clip, sliver, poly, TAU } = A, M = A.matter, { at, line: rule, shape: patch, el } = M;
  const { sin, cos, PI, max, min, hypot, atan2, abs } = Math, B = A.broken = {};

  // 割れ口の色（暗い順）。表面より明るく、材質の中の色
  B.CORE = {
    rock: ['#4a3c4d', '#7d6c78', '#b09f9f', '#d9c8bb', '#f5ebdc'], wood: ['#6d3b30', '#a86a45', '#dba768', '#f5d397', '#fff0ca'], clay: ['#5b2430', '#9a4637', '#cf7a52', '#efab7b', '#ffdcb6'],
    china: ['#8d80a4', '#bdb1c8', '#e3dae0', '#f8f3f0', '#ffffff'], paper: ['#8c7566', '#c2aa8c', '#e0cda8', '#f2e4c2', '#fff8e4'], bone: ['#6a5866', '#a8958f', '#d8c8b0', '#f0e4ca', '#fffaea'], wax: ['#a98a86', '#d3b9a8', '#efdcc4', '#fff3df', '#ffffff'], hot: ['#a52f28', '#e2571f', '#ff9a3c', '#ffc968', '#fff3b8'], leaf: ['#5b7a34', '#93ad4c', '#c4d77a', '#e6efac', '#fbfbdc']
  };
  const to = (m, [x, y]) => [m[0] * x + m[2] * y + m[4], m[1] * x + m[3] * y + m[5]];
  B.to = to;
  const within = (q, x, y) => { let on = false; for (let i = 0, j = q.length - 1; i < q.length; j = i++) if ((q[i][1] > y) !== (q[j][1] > y) && x < (q[j][0] - q[i][0]) * (y - q[i][1]) / (q[j][1] - q[i][1]) + q[i][0]) on = !on; return on; };
  // (px,py) を軸に deg 度まわし、(dx,dy) ずらす行列
  B.turn = (dx, dy, deg = 0, px = 0, py = 0) => { const a = deg * PI / 180, c = cos(a), s = sin(a); return [c, s, -s, c, px - c * px + s * py + dx, py - s * px - c * py + dy]; };

  /* 線の両側の範囲。線は端から端へ並べる。返す [残る側, 動く側]
     上から下へ引いた線なら [左, 右]、左から右へ引いた線なら [下, 上] */
  B.sides = line => {
    const n = line.length, a = line[0], b = line[1], y = line[n - 2], z = line[n - 1], far = (p, q) => { const l = hypot(p[0] - q[0], p[1] - q[1]) || 1; return [p[0] + (p[0] - q[0]) / l * 400, p[1] + (p[1] - q[1]) / l * 400]; }, s = far(a, b), e = far(z, y), dx = z[0] - a[0], dy = z[1] - a[1], l = hypot(dx, dy) || 1, nx = -dy / l * 900, ny = dx / l * 900, q = [s, ...line, e];
    return [1, -1].map(k => pathOf(p => poly(p, [...q, [e[0] + nx * k, e[1] + ny * k], [s[0] + nx * k, s[1] + ny * k]])));
  };
  // 絵を2つに分けて描く。keep(g) は残る側にだけ追加で掛ける切り抜き
  // part … 線で囲んだ中だけが動く（竜の骨の尾）。省くと、線の片側が動く
  B.cleave = (g, paint, line, mv, keep, part) => { let [a, b] = part ? [new Path2D('M-900-900H900V900H-900Z'), new Path2D()] : B.sides(line); if (part) { line.forEach(([x, y], i) => i ? b.lineTo(x, y) : b.moveTo(x, y)); b.closePath(); a.addPath(b); } g.save(); if (keep) keep(g); g.clip(a, 'evenodd'); paint(g); g.restore(); g.save(); g.transform(...mv); g.clip(b); paint(g); g.restore(); };

  // 破片。角ばった多角形を、明るい上面と暗い側面に分ける
  B.chunk = (g, R, x, y, s, cols, core, ink, lod = 2) => {
    const n = 5 + (R() < .5 ? 1 : 0), t0 = R() * TAU, k = R.in(.58, .8), q = Array.from({ length: n }, (_, i) => { const a = t0 + (i + R.pm(.24)) / n * TAU, r = s * R.in(.8, 1.12); return [x + cos(a) * r, y - s * .45 + sin(a) * r * k]; }), p = patch(q), mid = [x + s * R.pm(.16), y - s * .42];
    el(g, x + s * .18, y + s * .2, s * 1.1, s * .34, '#211a3266'); if (ink) stroke(g, p, ink, 1.5); fill(g, p, at(cols, 2.2));
    clip(g, p, () => { q.forEach((a, i) => { const b = q[(i + 1) % n], nx = (a[0] + b[0]) / 2 - x, ny = (a[1] + b[1]) / 2 - y + s * .45, light = (-nx * .5 - ny * .86) / s; fill(g, patch([a, b, mid]), light > .3 ? at(core, 3.3 + light * .5) : light > -.25 ? at(cols, 3) : at(cols, 1.1)); }); if (lod > 1) rule(g, [q[0], mid, q[2]], alpha(at(core, 4), .8), .6); });
  };
  // 枝分かれした割れ。口の開いた暗い筋と、右下の縁の明るい割れ口
  B.rift = (g, q, core, dark, k = 1) => {
    const side = (d, w) => q.map((p, i) => { const a = q[max(0, i - 1)], b = q[min(q.length - 1, i + 1)], l = hypot(b[0] - a[0], b[1] - a[1]) || 1; return [p[0] - (b[1] - a[1]) / l * p[2] * w * d * .5, p[1] + (b[0] - a[0]) / l * p[2] * w * d * .5]; }), band = w => patch([...side(1, w), ...side(-1, w).reverse()]);
    g.save(); g.translate(.9 * k, .8 * k); fill(g, band(1.25), at(core, 3.6)); g.restore(); fill(g, band(1.05), dark);
  };
  B.arm = (R, x, y, a, l, w) => { const q = [[x, y, w]], n = 4; for (let i = 1; i <= n; i++) { a += R.pm(.55); x += cos(a) * l / n; y += sin(a) * l / n; q.push([x, y, w * (1 - i / n) * R.in(.7, 1.05) + .08]); } return q; };

  /* 断面の帯。edge＝割れ口の線（上から下）、wide(u)＝帯の幅、dir＝帯が伸びる向き(-1 左 / 1 右)。
     1区切りごとに明るさを変え、平らな割れ面が並んで見えるようにする */
  B.face = (g, R, edge, wide, dir, core, v = 3) => { const n = edge.length - 1, inn = edge.map((p, i) => [p[0] + dir * wide(i / n) * (i && i < n ? R.in(.75, 1.2) : 1), p[1] + (i && i < n ? R.pm(1.2) : 0)]); for (let i = 0; i < n; i++) fill(g, patch([edge[i], edge[i + 1], inn[i + 1], inn[i]]), at(core, clamp(v + (edge[i + 1][0] - edge[i][0]) * dir * -.09 + (i % 2 ? -.55 : .35), .4, 4))); return inn; };

  /* 岩と石の割れ方。
     o.line 割れの線 / o.body 輪郭 / o.h 高さ / o.x 中心 / o.corner 欠ける角 / o.foot 破片の散る幅
     小さい側が外へ開いて沈む。足もとは動かないので、草や影とずれない */
  B.stone = (g, R, paint, o) => {
    const { body, h, cols, core, ink, lod, hot, line, x, bite, foot, up, open = .12 } = o, half = line.slice(0, 5).reduce((s, p) => s + p[0], 0) / 5, dir = half >= x ? 1 : -1, mv = [1, 0, -dir * open, .955, 0, 0], cut = dir > 0 ? line : line.slice().reverse(), moved = line.map(p => to(mv, p)), gap = u => abs(moved[0][0] - line[0][0]) * (1 - u) + 1, left = dir > 0 ? line : moved, right = dir > 0 ? moved : line, dark = hot ? '#ffb04d' : '#1b1329', n = line.length - 1;
    // 角の欠け：残る側の肩。輪郭の外側ごと切り取る
    const C = bite && (() => { const [px, py] = bite.p, a = atan2(-h * .42 - py, x - px), d = bite.d, mx = px + cos(a) * d, my = py + sin(a) * d, tx = -sin(a), ty = cos(a), chord = [-.8, -.42, -.1, .3, .8].map((u, i) => [mx + tx * u * d * 2.4 + cos(a) * (i % 4 ? R.pm(2) : 0), my + ty * u * d * 2.4 + sin(a) * (i % 4 ? R.pm(2) : 0)]), reach = (i, k) => { const q = chord[i]; for (let n = 0; n < 60 && within(o.loop, q[0], q[1]); n++) { q[0] += tx * k - cos(a) * .7; q[1] += ty * k - sin(a) * .7; } }; reach(0, -1); reach(4, 1); const out = [...chord, [chord[4][0] - cos(a) * 60, chord[4][1] - sin(a) * 60], [chord[0][0] - cos(a) * 60, chord[0][1] - sin(a) * 60]]; return { a, chord, out, lit: cos(a) * .55 + sin(a) * .8 }; })();
    const keep = C && (g2 => { const p = pathOf(k => { k.rect(-900, -900, 1800, 1800); poly(k, C.out); }); g2.clip(p, 'evenodd'); });
    // 奥の暗がり。上の口は空へ抜けるので、少し下から始める
    const dip = [(left[0][0] + right[0][0]) / 2, max(left[0][1], right[0][1]) + 5], well = patch([...right, ...left.slice().reverse(), dip]); fill(g, well, dark);
    B.cleave(g, paint, cut, mv, keep);
    // 断面：右の塊の割れ口は左上の光を受けて明るく、左の塊の割れ口は陰になる
    const rim = R0 => u => max(1.5, gap(u) * R0 + 1.2); clip(g, well, () => { B.face(g, R, right, rim(.55), -1, core, hot ? 3.6 : 3.2); B.face(g, R, left, rim(.16), 1, core, hot ? 2.6 : 1.1); });
    // 表面がはがれた所。割れ口に続く、明るい面
    const flake = (E, i, d, s, f) => { const p = E[i], q = E[i + 1], r = [[p[0], p[1]], [p[0] + d * s * R.in(.7, 1), p[1] + s * R.in(.1, .4)], [q[0] + d * s * R.in(.9, 1.3), q[1] - s * R.in(0, .25)], [q[0] + d * s * .3, q[1] + s * .45], [q[0], q[1]]]; clip(g, body, () => { g.save(); g.translate(.5, 1.3); fill(g, patch(r), alpha(at(cols, 0), .7)); g.restore(); fill(g, patch(r), at(core, f)); fill(g, patch([r[1], r[2], r[3]]), at(core, f - .9)); if (lod > 1) rule(g, [r[0], r[1], r[2]], alpha(at(core, 4), .9), .7); }); };
    flake(right, 1, 1, h * .16, 3); flake(left, 3, -1, h * .12, 2.3);
    // 塊へ走る枝の割れ
    [[2, 1, .5, .3], [4, -1, .12, .34], [5, 1, -.12, .26], [1, -1, .45, .22]].forEach(([i, d, a, l], j) => { if (i >= n) return; const E = d > 0 ? right : left, [px, py] = E[i]; clip(g, body, () => B.rift(g, B.arm(R, px, py, d > 0 ? a + .25 : PI - a - .25, h * l * R.in(.85, 1.15), h * (j < 2 ? .043 : .03)), core, dark, h / 80)); });
    clip(g, body, () => rule(g, line, ink, 1.8)); g.save(); g.transform(...mv); clip(g, body, () => rule(g, line, ink, 1.8)); g.restore();
    if (C) { // 欠けた角の割れ口
      const q = C.chord, i1 = [q[1][0] + cos(C.a) * bite.d * R.in(.8, 1.1), q[1][1] + sin(C.a) * bite.d * .9], i2 = [q[3][0] + cos(C.a) * bite.d * R.in(.5, .9), q[3][1] + sin(C.a) * bite.d * .7], v = C.lit > .2 ? 3.5 : 2.3; g.save(); if (keep) keep(g); clip(g, body, () => { fill(g, patch([q[0], q[1], q[2], i1]), at(core, v)); fill(g, patch([q[2], q[3], q[4], i2]), at(core, v - .8)); fill(g, patch([q[2], i2, i1]), at(core, v - 1.4)); rule(g, [q[0], i1, i2, q[4]], alpha(at(cols, 0), .8), .9); }); g.restore(); clip(g, body, () => rule(g, q, ink, 1.7));
    }
    // 破片
    if (!up) { const spots = [[line[n][0] + dir * 7, 7, .15], [line[n][0] - dir * 10, 8.5, .1], [dir * foot * .62, 9, .12], [-dir * foot * .7, 8, .13], [dir * foot * .98, 5.5, .085], [-dir * foot * .36, 10, .075], [dir * foot * .3, 10.5, .065]]; spots.slice(0, lod ? 7 : 4).sort((a, b) => a[1] - b[1]).forEach(([X, Y, s]) => B.chunk(g, R, X + R.pm(4), Y + R.pm(1), h * s * R.in(.85, 1.15), cols, core, ink, lod)); }
  };

  /* 木や細い物の折れ口。line の両側から、ささくれが互いちがいに伸びる */
  B.splinter = (g, R, line, mv, core, ink, l = 7, n = 7) => {
    const a = line[0], z = line[line.length - 1], w = hypot(z[0] - a[0], z[1] - a[1]) || 1, nx = -(z[1] - a[1]) / w, ny = (z[0] - a[0]) / w, comb = (d, m) => { const q = [a], cut = [0]; for (let i = 0; i < n; i++) cut.push(cut[i] + R.in(.5, 1.5)); for (let i = 0; i < n; i++) { const v0 = cut[i] / cut[n], v = cut[i + 1] / cut[n], u = lerp(v0, v, R.in(.25, .75)), k = l * R.in(.25, 1.25) * d; q.push([lerp(a[0], z[0], u) + nx * k, lerp(a[1], z[1], u) + ny * k]); if (i < n - 1) q.push([lerp(a[0], z[0], v) + nx * k * R.in(.05, .4), lerp(a[1], z[1], v) + ny * k * R.in(.05, .4)]); } q.push(z, [z[0] - nx * d * 1.5, z[1] - ny * d * 1.5], [a[0] - nx * d * 1.5, a[1] - ny * d * 1.5]); const p = patch(q.map(t => m ? to(m, t) : t)); stroke(g, p, ink, 1.6); fill(g, p, at(core, d > 0 ? 2.5 : 3.2)); const e = [lerp(a[0], z[0], .32), lerp(a[1], z[1], .32)], f = [e[0] + nx * l * d * .7, e[1] + ny * l * d * .7]; g.fillStyle = at(core, 1); g.beginPath(); const s = m ? to(m, e) : e, t = m ? to(m, f) : f; sliver(g, s[0], s[1], t[0], t[1], .7); g.fill(); };
    comb(1, mv); comb(-1, null); // 動く側から、残る側から
  };
  void abs;
})(ObjectArt);
;

/* ==== object-art-phase3-0-f/art/nature.js ==== */
/* 自然物の姿（Phase 3.0-F）。3.0-D の形と筆はそのまま使い、「通常」と「魔法で変わった姿」の間をはっきり分ける。

   岩の割れ目の3段階
     背景の岩（role:'scenery'、または form:'deep'）… 深い割れ目・段・苔をそのまま許す
     魔法をかけられる岩（role:'target'）           … 割れ目は浅い溝。黒くせず、上から下まで通さない
     魔法で割れた岩（state に hurt）                 … 塊が2つに分かれてずれ、明るい断面・欠けた角・破片が出る
   「砕けて無くなった岩」は本編の法則に無いので作らない（hurt の岩に重ねて割る言葉は「効き目なし」になる）。 */
(A => {
  'use strict';
  const { rng, clamp, lerp, mix, alpha, PALETTE, LINE, pathOf, fill, stroke, clip, sliver, limbPath, tone, TAU, memo } = A, M = A.matter, B = A.broken, D = A.before.kinds, { at, line: rule, shape: patch, el, lin } = M;
  const { sin, cos, PI, max, min, hypot, sqrt, abs, atan2, floor } = Math, N = A.nature = {};
  const words = o => new Set(String(o.state || 'normal').split('+')), forms = o => new Set(String(o.form || '').split('+')), only = (o, state, more) => ({ ...o, state, ...more });

  // ===== 大きな岩 =====
  /* 深い割れ目と段を抜いた形。番号ごとに1つだけ作る */
  const calm = memo(seed => { const G = D.rock.shape(seed); return { ...G, veins: undefined, cut: null, ledges: [], old: G.ledges, groove: G.cut }; });
  // 浅い段。3.0-D の段は暗い影が太く、割れ目に見えた。稜線の照りだけを残す
  function shelf(c, L, cols, lod) { const n = L.q.length - 1; c.fillStyle = alpha(cols[1], .55); c.beginPath(); for (let i = 0; i < n; i++) sliver(c, L.q[i][0], L.q[i][1] + .9, L.q[i + 1][0], L.q[i + 1][1] + .9, lerp(1.5, .4, i / n)); c.fill(); c.fillStyle = alpha(cols[5], .7); c.beginPath(); for (let i = 0; i < n; i++) sliver(c, L.q[i][0], L.q[i][1] - .5, L.q[i + 1][0], L.q[i + 1][1] - .5, lerp(1, .3, i / n)); c.fill(); void lod; }
  // 風化した古い割れ目。広く浅い溝で、途中で消え、苔と土が入っている
  function groove(c, G, cols, moss, lod) {
    const { x, k } = G.groove, h = G.h, R = rng(G.seed, 311), q = []; for (let i = 0; i <= 6; i++) { const u = i / 6; q.push([x + k * u + (i && i < 6 ? R.pm(4) : 0), -h - 4 + (h + 8) * u * .56]); }
    const strip = (l, r) => patch([...q.map((p, i) => [p[0] - l * (1 - i / 6.2), p[1]]), ...q.slice().reverse().map((p, i) => [p[0] + r * (1 - (6 - i) / 6.2), p[1]])]); fill(c, strip(4.5, 5), alpha(cols[2], .5)); fill(c, strip(.8, 4.6), alpha(cols[1], .34)); c.fillStyle = alpha(cols[5], .6); c.beginPath(); for (let i = 0; i < 6; i++) sliver(c, q[i][0] + 5 * (1 - i / 6.2), q[i][1], q[i + 1][0] + 5 * (1 - (i + 1) / 6.2), q[i + 1][1], .9); c.fill();
    if (lod) { c.fillStyle = alpha(cols[1], .8); c.beginPath(); [[0, 1.6], [2.4, 3.7], [4.4, 5.3]].forEach(([a, b]) => { const p = t => { const i = min(5, floor(t)), f = t - i; return [lerp(q[i][0], q[i + 1][0], f), lerp(q[i][1], q[i + 1][1], f)]; }; sliver(c, ...p(a), ...p(b), .75, .8); }); c.fill(); A.moss(c, rng(G.seed, 312), q[1][0] + .6, q[1][1] + 2, 3.4, 5, lod, moss, .2); A.moss(c, rng(G.seed, 313), q[3][0], q[3][1], 2.2, 3.4, lod, moss, 0); }
  }
  N.rock = (c, G, o = {}) => {
    const st = words(o), hot = st.has('hot'), hurt = st.has('hurt'), lod = o.lod ?? 2, role = o.role || 'target', wild = role === 'scenery' || forms(o).has('deep'), cols = tone(hot ? A.HOT : PALETTE.rock, role, o.haze, o.fade), base = hot ? 'hot' : 'normal';
    if (!hurt && wild) return D.rock.draw(c, G, only(o, base));
    const S = calm(G.seed), body = g => { D.rock.draw(g, S, only(o, base)); if (!hot) clip(g, G.main.outline, () => { S.old.forEach(k => shelf(g, k, cols, lod)); if (S.groove && !hurt) groove(g, S, cols, tone(PALETTE.moss, role, o.haze, o.fade), lod); }); };
    if (!hurt) return body(c);
    const R = rng(G.seed, 314), line = G.crack[0].map(p => [p[0], p[1]]), half = line.slice(0, 5).reduce((s, p) => s + p[0], 0) / 5, dir = half >= G.x ? 1 : -1, corner = G.main.loop.filter(p => (p[0] - half) * -dir > 20 && p[1] < -G.h * .45).sort((a, b) => (abs(b[0] - G.x) / 60 - b[1] / G.h) - (abs(a[0] - G.x) / 60 - a[1] / G.h))[0];
    line[line.length - 1][1] = 5; B.stone(c, R, body, { line, body: G.main.outline, loop: G.main.loop, h: G.h, x: G.x, bite: corner && { p: corner, d: R.in(8, 11) }, foot: 62, cols, core: tone(hot ? B.CORE.hot : B.CORE.rock, role, o.haze, o.fade), ink: hot ? '#35101f' : LINE.rock, lod, hot, up: o.up });
  };

  // ===== 石 =====
  N.stone = (c, G, o = {}) => {
    const st = words(o), hot = st.has('hot'), base = hot ? 'hot' : 'normal', body = g => D.stone.draw(g, G, only(o, base)); if (!st.has('hurt')) return body(c);
    const lod = o.lod ?? 2, role = o.role || 'target', R = rng(G.seed, 321), { h, w, side } = G, cols = tone(hot ? A.HOT : PALETTE.pebble, role, o.haze, o.fade), x0 = side * R.in(4, 9), line = Array.from({ length: 7 }, (_, i) => { const u = i / 6; return [x0 + side * -5 * u + (i && i < 6 ? (i % 2 ? 1 : -1) * R.in(1.6, 4.2) : 0), lerp(-h + 5, o.up ? 7 : 5, u)]; }), px = -side * w * .33, p = G.loop.reduce((a, b) => hypot(b[0] - px, (b[1] + h * .78)) < hypot(a[0] - px, (a[1] + h * .78)) ? b : a);
    B.stone(c, R, body, { line, body: G.body, loop: G.loop, h: h * 1.05, x: 0, bite: { p, d: h * .075 }, foot: w * .5, cols, core: tone(hot ? B.CORE.hot : B.CORE.rock, role, o.haze, o.fade), ink: hot ? '#35101f' : LINE.pebble, lod, hot, up: o.up, open: .2 });
  };

  // ===== 丸太 ===== 折れた姿。自然な端（折れ・切り口）は両端だけ、魔法の折れ口は胴の途中に出る
  N.log = (c, G, o = {}) => {
    const st = words(o); st.delete('hurt'); const base = [...st].filter(k => k !== 'ice' && k !== 'wet').join('+') || 'normal', body = g => D.log.draw(g, G, only(o, base)); if (!words(o).has('hurt')) return body(c);
    const R = rng(G.seed, 331), lod = o.lod ?? 2, role = o.role || 'target', [x, y, r] = G.at(.5), burnt = st.has('burnt') || st.has('fire'), core = tone(burnt ? ['#1a1218', '#3a2a30', '#6a4a44', '#a87a5c', '#d8a878'] : st.has('stone') ? B.CORE.rock : B.CORE.wood, role, o.haze, o.fade), line = [[x + R.pm(5), y - r - 1.5], [x + 5, y - r * .5], [x - 3, y], [x + 4, y + r * .5], [x - 2, y + r + 1.5]], mv = B.turn(9, 2.5, 7, x + 70, 5);
    B.cleave(c, body, line, mv); const ink = burnt ? LINE.char : LINE.bark, l2 = [line[0], line[4]]; B.splinter(c, R, l2, mv, core, ink, 13, lod ? 5 : 4);
    if (!o.up) for (let i = 0; i < (lod ? 6 : 3); i++) { const a = R.pm(.6) + (i % 2 ? PI : 0), X = x + 5 + R.pm(26), Y = R.in(7, 12), l = R.in(6, 12), q = patch([[X, Y], [X + cos(a) * l, Y - R.in(1, 3)], [X + cos(a) * l * .9, Y + 1], [X + 1, Y + 2.2]]); stroke(c, q, ink, 1.3); fill(c, q, at(core, i % 2 ? 3 : 2.2)); }
  };

  // ===== しげみ ===== 折れた姿。片側の塊が枝ごと倒れる
  N.bush = (c, G, o = {}) => {
    const st = words(o), base = [...st].filter(k => !['hurt', 'ice', 'wet'].includes(k)).join('+') || 'normal', body = g => D.bush.draw(g, G, only(o, base)); if (!st.has('hurt')) return body(c);
    const R = rng(G.seed, 341), lod = o.lod ?? 2, burnt = /burnt|fire/.test(base), core = burnt ? ['#1a1218', '#3a2a30', '#6a4a44', '#a87a5c', '#d8a878'] : B.CORE.wood, { W, H } = G, x = W * .22, line = [[x - 6, -H * 1.05], [x + 3, -H * .72], [x - 3, -H * .42], [x + 2, 3]], mv = B.turn(3, 2, 17, x + 4, -2);
    // 奥の枝の折れ口が見えるよう、先に暗い株の中を描く
    fill(c, patch([[x - 8, -H * .8], [x + 14, -H * .5], [x + 12, 0], [x - 4, 0]]), burnt ? '#141018' : '#17233c'); // 残った枝。先が折れて、白い木口が見える
    [[-7, -.8, 2.1], [2, -.6, 2.5], [9, -.36, 2]].forEach(([d, v, w]) => { const e = [x + d, H * v], q = [[x - 4 + d * .3, 0, w * 1.5], [x - 2 + d * .5, H * v * .5, w * 1.1], [...e, w]]; stroke(c, limbPath(q), LINE.bark, 2.2); fill(c, limbPath(q), burnt ? '#362b35' : '#8d5244'); const t = patch([[e[0] - w, e[1] + 1], [e[0] - w * .6, e[1] - 5], [e[0], e[1] - 1.5], [e[0] + w * .5, e[1] - 6.5], [e[0] + w * 1.05, e[1] + 1]]); stroke(c, t, LINE.bark, 1.4); fill(c, t, at(core, 3.4)); }); B.cleave(c, body, line, mv);
    if (!o.up) { const g = burnt ? ['#241c27', '#362b35', '#4f434b'] : [G.coat[2], G.coat[3], G.coat[4]]; for (let i = 0; i < (lod ? 8 : 4); i++) { const X = R.in(-W, W * 1.2), Y = R.in(6, 12), a = R() * TAU, p = pathOf(q => A.leaf(q, X, Y, a, R.in(7, 11), .38)); stroke(c, p, LINE.leaf, 1.4); fill(c, p, g[i % 3]); } }
  };

  // ---- 水にぬれた自然物 ---- 暗くなるだけでなく、上を向いた縁が光り、足もとに水がたまる
  N.WET = { rock: { w: 62, dark: .27 }, stone: { w: 34, dark: .26 }, log: { w: 84, dark: .3 }, bush: { w: 50, dark: .12 }, tree: { w: 0, dark: .2 } };
  N.wet = (S, p, kind, G, o) => {
    const q = N.WET[kind], e = S.page(1); S.wash(p, '#152a5a', 'source-atop', q.dark); A.studio.edge(S, e, p, 1.1, 1.7, '#e4f8ff'); S.lay(p, e, 'source-atop', .72);
    const R = rng(G.seed || 1, 351), lod = o.lod ?? 2; if (lod) S.on(p, 'source-atop', 1, g => { g.fillStyle = '#e8faffd0'; g.beginPath(); const h = G.h || G.H || 40, w = q.w * .8; for (let i = 0; i < 9; i++) { const x = R.pm(w), y = -h * R.in(.2, .86), l = R.in(4, 9); sliver(g, x, y, x + R.pm(1), y + l, .8); } g.fill(); });
    if (!o.up && q.w) S.on(p, 'destination-over', 1, g => { for (const [k, col] of [[1, '#24477a70'], [.8, '#4d7fb060']]) { g.fillStyle = col; g.beginPath(); g.ellipse(2, 5.5, q.w * 1.08 * k, 6.4 * k, 0, 0, TAU); g.fill(); } g.strokeStyle = '#d9f3ffa0'; g.lineWidth = 1; g.beginPath(); g.ellipse(2, 5.5, q.w * 1.05, 5.9, 0, .25, 1.15); g.stroke(); g.beginPath(); g.ellipse(2, 5.5, q.w * .98, 5.2, 0, 2.3, 2.9); g.stroke(); });
  };
  void lin; void mix; void max; void sqrt; void atan2;
})(ObjectArt);
;

/* ==== object-art-phase3-0-f/art/frost.js ==== */
/* 凍った姿（Phase 3.0-F）。どの材質でも、次の5つを同じ手つきで付ける。
     1 寒色の輪郭 … 線の色を青へ寄せる
     2 白い霜     … 上を向いた縁に、短い針の並ぶ霜。輪郭から作るので、葉先にも樽の縁にも同じように付く
     3 氷の結晶   … 角ばった柱の束を足もとと肩に。色が分からなくても、小さくても、形で「凍った」と読める
     4 氷の反射   … 斜めに2本ならぶ細い照り
     5 冷たい色調 … 明るさはそのまま、色味だけを冷やす
   材質ごとの違いは SPEC の mat と、soul（もとの色を残す割合）・needle（霜の長さ）・extra（材質固有の描き足し）で決める。
   物は氷の塊に閉じ込めない。氷塊は、生き物が動けなくなる合図（共通演出の担当）として残しておく。 */
(A => {
  'use strict';
  const { rng, clamp, lerp, mix, alpha, pathOf, fill, stroke, clip, sliver, TAU } = A, M = A.matter, { shape: patch, el, line: rule } = M;
  const { sin, cos, PI, max, min, hypot, abs, round, pow } = Math, F = A.frost = {};
  F.COLD = { line: '#2d6794', deep: '#4f97c8', mid: '#9fd4ec', pale: '#d9f3fb', white: '#f8ffff' };

  /* 材質の受け止め方。soul ＝もとの色を残す割合、needle ＝霜の針の長さ、band ＝霜の帯の厚さ、chill ＝冷やす強さ（自然物用） */
  F.MAT = {
    wood: { name: '木', soul: .62, needle: 4.4, band: 1.5, note: '木目と板の色を残し、上の面と端に薄い霜' }, leather: { name: '革', soul: .6, needle: 3.6, band: 1.3, note: '革の色を残し、縫い目と角に霜' }, paper: { name: '紙・布', soul: .5, needle: 3.2, band: 1.2, note: '縁の霜。ページは固まって動かない' },
    bark: { name: '丸太・樹皮', chill: .1, tint: .16, soul: .6, needle: 4.4, band: 1.8, note: '木目と樹皮のすじを残し、上の面に霜、枝と端の下につらら' },
    metal: { name: '金属', soul: .34, needle: 3, band: 1.1, note: '青い反射と、下の縁の小さなつらら' }, clay: { name: '素焼き・陶器', soul: .5, needle: 3.4, band: 1.3, note: '表面の曇り。中の土や飲み物も凍る' }, glass: { name: '硝子', soul: .1, needle: 3.4, band: 1.3, note: '曇りと霜。水は白い割れ筋と気泡を閉じこめて凍る' },
    stone: { name: '石', chill: .17, tint: .3, soul: .5, needle: 5.4, band: 2, note: '上の面に霜、割れ目と段に氷、凹凸に沿った結晶' }, plant: { name: '植物', chill: .15, tint: .24, soul: .4, needle: 3.8, band: 1.4, note: '葉と枝の形を保ち、葉先と縁が白い' }, wicker: { name: '編んだ枝', soul: .55, needle: 3.4, band: 1.2, note: '編み目の凹凸に霜' }, bone: { name: '骨', soul: .4, needle: 3, band: 1.1, note: '細い骨の上の縁に霜' }
  };
  /* 種類ごとの指定。ice＝結晶の束 [x, y, 大きさ, 傾き]、glint＝反射 [x, y, 長さ]、foot＝足もとの氷の半幅（机の上や空中では付かない） */
  const S0 = (mat, ice, glint, foot, extra, bloom) => ({ mat, ice, glint, foot, extra, bloom }); // bloom ＝これより上は草花。姿勢が変わるので、もとの色を重ねない
  F.SPEC = {
    rock: S0('stone', [[-50, 4, 15, -.3], [40, 6, 11, .28]], [[-24, -52, 17]], 66), stone: S0('stone', [[-26, 5, 10, -.3], [23, 6, 7.5, .3]], [[-13, -30, 10]], 36), bush: S0('plant', [[-42, 6, 10, -.3], [36, 7, 12, .28]], [], 54), log: S0('bark', [[-62, 7, 9, -.3], [58, 8, 12, .3]], [[-20, -22, 9]], 86), tree: S0('plant', [], [], 0),
    crate: S0('wood', [[-29, 3, 10, -.32], [25, 4, 8, .3]], [[-18, -40, 11], [18, -14, 8]], 36), barrel: S0('wood', [[-21, 4, 10, -.34], [20, 5, 7.5, .3]], [[-17, -44, 13]], 32), barrels: S0('wood', [[-74, 4, 16, -.3], [70, 5, 12, .3]], [[-58, -40, 13], [-20, -106, 13]], 86), chair: S0('wood', [[-28, 2, 9, -.3], [20, 4, 7, .3]], [[-2, -90, 11]], 32),
    cart: S0('wood', [[-50, 5, 11, -.3], [58, 6, 8, .3]], [[-20, -32, 9]], 64), signpost: S0('wood', [[-8, 5, 10, -.4], [9, 5, 8, .34]], [[-28, -76, 10], [18, -52, 9]], 24), broom: S0('wood', [[-14, 3, 8, -.3], [15, 4, 6.5, .3]], [[1, -96, 9]], 22), ladder: S0('wood', [[-19, 2, 11, -.24], [21, 3, 8, .24]], [[-13, -100, 14]], 30),
    book: S0('paper', [[-38, 2, 7.5, -.4], [38, 3, 6.5, .4]], [[-26, -26, 9]], 44), bookpile: S0('paper', [[-38, 3, 9, -.34], [33, 4, 7.5, .3]], [[-26, -42, 10]], 42), dict: S0('paper', [[-46, 3, 10, -.32], [46, 4, 8, .3]], [[-48, -60, 12]], 48), kite: S0('paper', [], [[-22, -8, 13]], 0), basket: S0('wicker', [[-31, 3, 9, -.34], [30, 4, 7.5, .32]], [[-20, -14, 8]], 36), trunk: S0('leather', [[-42, 3, 10, -.32], [37, 4, 8, .32]], [[-26, -36, 11], [20, -14, 8]], 46),
    pole: S0('metal', [[-15, 4, 12, -.3], [15, 5, 9, .3]], [[-6, -70, 15], [-9, -136, 10]], 24), rlamp: S0('metal', [[-17, 3, 8, -.34], [18, 3, 6.5, .34]], [[-10, -33, 9]], 24), candle: S0('metal', [[-15, 1, 6.5, -.36], [15, 2, 5, .3]], [[-4, -28, 7]], 21), well: S0('stone', [[-52, 5, 14, -.3], [48, 6, 10, .28]], [[-36, -22, 11]], 62),
    pot: S0('clay', [[-15, 3, 8, -.34], [16, 4, 6, .3]], [[-10, -26, 9]], 23, null, -35), teacup: S0('clay', [[-24, 0, 6, -.4], [22, 1, 5, .36]], [[-10, -18, 7]], 0), globe: S0('metal', [[-25, 2, 9, -.32], [24, 3, 7, .3]], [[-14, -62, 13]], 32), bowl: S0('glass', [[-22, 2, 8, -.34], [22, 3, 6.5, .32]], [], 30), dragonbone: S0('bone', [[-38, 2, 9, -.32], [40, 3, 7, .3]], [[-26, -4, 9]], 42), flowerbed: S0('stone', [[-70, 2, 11, -.32], [68, 3, 9, .3]], [[-48, -8, 9]], 80, null, -16)
  };
  F.SPEC.lamp = F.SPEC.pole; F.SPEC.oldlamp = F.SPEC.rlamp; F.SPEC.roofkite = F.SPEC.kite; F.SPEC.dictink = F.SPEC.dict;

  // 結晶の束。中央の高い柱と、左右の低い柱。面は明・中・暗の3つ
  F.crystal = (g, x, y, s, tilt = 0, seed = 1) => {
    const R = rng(seed, 361), C = F.COLD, one = (dx, h, w, a) => { const top = h * R.in(.22, .3), f = (u, v) => { const X = u * w, Y = -v; return [x + dx + X * cos(a) - Y * sin(a), y + X * sin(a) + Y * cos(a)]; }, L = [f(-1, 0), f(-1, h - top), f(-.15, h), f(1, h - top * 1.25), f(1, 0)], p = patch(L); stroke(g, p, C.line, max(1.1, s * .1)); fill(g, p, C.mid); fill(g, patch([f(-1, 0), f(-1, h - top), f(-.15, h), f(-.2, h - top * 1.5), f(-.3, 0)]), C.white); fill(g, patch([f(.35, 0), f(.3, h - top * 1.7), f(-.15, h), f(1, h - top * 1.25), f(1, 0)]), C.deep); fill(g, patch([f(.35, 0), f(.42, h - top * 1.9), f(1, h - top * 1.3), f(1, 0)]), mix(C.deep, C.mid, .35)); };
    const k = tilt < 0 ? -1 : 1; one(-k * s * .42, s * .62, s * .17, tilt - k * .34); one(k * s * .44, s * .72, s * .18, tilt + k * .3); one(0, s * 1.22, s * .23, tilt * .5); if (s > 8) one(k * s * .8, s * .4, s * .13, tilt + k * .62); one(-k * s * .16, s * .5, s * .15, tilt - k * .1);
  };
  F.glint = (g, [x, y, l], k = 1) => { g.fillStyle = '#ffffff'; g.beginPath(); sliver(g, x - l * .34, y + l * .5, x + l * .34, y - l * .5, 1.25 * k); sliver(g, x - l * .02, y + l * .5, x + l * .42, y - l * .16, .8 * k); g.fill(); };

  // 足もとの氷。角ばった薄い板
  const sheet = (g, w, seed) => { const R = rng(seed, 362), n = 14, q = Array.from({ length: n }, (_, i) => { const a = i / n * TAU, k = i % 2 ? R.in(.98, 1.12) : R.in(.8, .92); return [2 + cos(a) * w * k, 5.5 + sin(a) * max(5, w * .105) * k]; }), p = patch(q); fill(g, p, '#a9dcf0b8'); stroke(g, p, '#f4feffd8', 1); clip(g, p, () => { g.fillStyle = '#ffffffb0'; g.beginPath(); for (let i = 0; i < 5; i++) { const x = R.pm(w * .8); sliver(g, x, 9 + R.pm(2), x + w * R.in(.12, .26), 5 + R.pm(2), .8); } g.fill(); }); };

  /* 紙 p（もう素材の絵が入っている）を凍らせる。
     warm … 凍る前の同じ姿を描く関数。色味を戻すのに使う（自然物では使わず、chill で冷やす） */
  F.apply = (S, p, kind, G, o, warm) => {
    const spec = F.SPEC[kind], m = F.MAT[spec.mat], lod = o.lod ?? 2, table = /table/.test(o.form || ''), aloft = !!o.up, tiny = /small/.test(o.form || ''), mag = pow(o.mag || 1, .4), k = (tiny ? 1.5 : 1) / mag, seed = (G.seed || 1) * 7 + kind.length, R = rng(seed, 363), base = aloft || kind === 'kite' ? 60 : -1;
    if (m.chill && !F.CRAFT.has(kind)) { S.wash(p, '#8ecbee', 'source-atop', m.chill); const e = S.page(1); S.lay(e, p); S.wash(e, '#5aa2d2', 'color', m.tint); S.lay(e, p, 'destination-in'); S.lay(p, e, 'source-atop'); }
    else if (warm && m.soul) { const e = S.page(1); warm(e.g); if (spec.bloom) S.on(e, 'destination-out', 1, g => { g.fillStyle = '#000'; g.fillRect(-900, -900, 1800, 900 + spec.bloom); }); S.lay(e, p, 'destination-in'); S.lay(p, e, 'color', m.soul); }
    // 上を向いた縁の霜。帯と、長さの違う針
    const e = S.page(1); A.studio.edge(S, e, p, 0, m.band * k * 1.15, null, base);
    if (lod) { const n = S.page(2), b = S.box, w = b.x1 - b.x0; A.studio.edge(S, n, p, 0, m.needle * k, null, base); S.on(n, 'destination-in', 1, g => { g.fillStyle = '#000'; g.beginPath(); for (let x = b.x0; x < b.x1; x += R.in(1.9, 3.9) * k) { const t = R.in(.45, 1.05) * k; g.rect(x, b.y0 - 20, t, b.y1 - b.y0 + 90); } g.fill(); }); S.lay(e, n); void w; }
    S.wash(e, F.COLD.white, 'source-in'); const sh = S.page(2); S.lay(sh, e); S.wash(sh, F.COLD.deep, 'source-in'); S.lay(p, sh, 'source-atop', .5, .25, .9 * k); S.lay(p, e, 'source-atop', .95);
    if (EXTRA[kind]) EXTRA[kind](S, p, G, o, R, k);
    if (lod) S.on(p, 'source-atop', .88, g => spec.glint.forEach(q => F.glint(g, q, k)));
    if (!aloft && !table) { if (spec.foot) S.on(p, 'destination-over', 1, g => sheet(g, spec.foot, seed)); } if (!aloft) S.on(p, 'source-over', 1, g => spec.ice.forEach(([x, y, s, a], i) => F.crystal(g, x, table ? min(y, 1) : y, s * (tiny ? 1.35 : 1), a, seed + i)));
    else S.on(p, 'source-over', 1, g => spec.ice.slice(0, 1).forEach(([x, y, s]) => F.crystal(g, x * .82, -(S.box.y0 * -.02) + y - 4, s * .8, PI * .86, seed)));
  };
  F.CRAFT = new Set(['well', 'flowerbed']); // 石でも、3.0-D・3.0-E が自分の氷を描く物

  // ---- 材質固有の描き足し ----
  const icicles = (g, R, list, k = 1) => { for (const [x, y, l] of list) { const w = 1.5 * k, h = l * k; g.fillStyle = F.COLD.deep; g.beginPath(); g.moveTo(x - w - .5, y); g.lineTo(x, y + h + .9); g.lineTo(x + w + .5, y); g.fill(); g.fillStyle = F.COLD.pale; g.beginPath(); g.moveTo(x - w, y); g.lineTo(x - .1, y + h); g.lineTo(x + w * .35, y); g.fill(); } void R; };
  const EXTRA = {
    // 岩：上を向いた面に霜がつもり、段と溝に氷が入る
    rock(S, p, G, o, R) { S.on(p, 'source-atop', 1, g => { G.main.faces.filter(f => f.n[1] > .5).forEach(f => { const y1 = f.b[3], y0 = f.b[1], n = 9, q = []; for (let i = 0; i <= n; i++) q.push([lerp(f.b[0], f.b[2], i / n), lerp(y0, y1, .72) + (i % 2 ? R.in(1, 6) : -R.in(0, 3))]); clip(g, pathOf(k => A.poly(k, f.path)), () => { g.fillStyle = '#eefbffd8'; g.beginPath(); g.moveTo(f.b[0] - 2, y0 - 4); q.forEach(t => g.lineTo(...t)); g.lineTo(f.b[2] + 2, y0 - 4); g.fill(); }); }); G.main.edges.filter(e => e.l > 14).slice(0, 9).forEach(e => { const a = e.q[0], z = e.q[e.q.length - 1]; if (abs(z[0] - a[0]) < abs(z[1] - a[1]) * .5) return; const q = e.q.map((t, i) => [t[0], t[1] - .6 - (i % 2 ? .8 : 0)]); rule(g, q, '#f4feffd0', 1.5); }); G.ledges.forEach(L => { rule(g, L.q, F.COLD.white, 2.2); icicles(g, R, L.q.slice(0, 3).map(t => [t[0], t[1] + .6, R.in(3, 6)])); }); if (G.cut) { const x = G.cut.x; rule(g, [[x, -G.h - 2], [x + G.cut.k * .3, -G.h * .74], [x + G.cut.k * .5, -G.h * .5]], '#c9ecf8', 3); rule(g, [[x - .8, -G.h - 2], [x + G.cut.k * .3 - .8, -G.h * .74], [x + G.cut.k * .5 - .6, -G.h * .5]], F.COLD.white, 1.2); } }); },
    stone(S, p, G, o, R) { S.on(p, 'source-atop', 1, g => { const { w, h } = G, q = []; for (let i = 0; i <= 12; i++) { const u = i / 12 * 2 - 1; q.push([u * w * .46, -h * .78 + u * u * h * .32 + (i % 2 ? R.in(1.5, 6) : 0) + 6]); } g.fillStyle = '#eefbffd0'; g.beginPath(); g.moveTo(-w, -h - 10); q.forEach(t => g.lineTo(...t)); g.lineTo(w, -h - 10); g.fill(); }); },
    // 葉：1枚ずつ、上側の半分と葉先だけを白くする
    bush(S, p, G, o, R, k) { S.on(p, 'source-atop', 1, g => { const lod = o.lod ?? 2, tip = (f, w) => { const ca = cos(f.a), sa = sin(f.a), up = ca >= 0 ? -1 : 1, nx = -sa * up, ny = ca * up, L = f.l; g.moveTo(f.x + ca * L * .28 + nx * L * .16, f.y + sa * L * .28 + ny * L * .16); g.quadraticCurveTo(f.x + ca * L * .62 + nx * L * w, f.y + sa * L * .62 + ny * L * w, f.x + ca * L * 1.02, f.y + sa * L * 1.02); g.quadraticCurveTo(f.x + ca * L * .6 + nx * L * .1, f.y + sa * L * .6 + ny * L * .1, f.x + ca * L * .28 + nx * L * .16, f.y + sa * L * .28 + ny * L * .16); }; g.fillStyle = '#d5f1fbd8'; g.beginPath(); G.tufts.forEach(t => { if (t.light < -.5) return; t.leaves.forEach(f => { if (f.keep < (t.light > .1 ? .5 : .24)) tip(f, .4); }); }); g.fill(); if (lod) { g.fillStyle = F.COLD.white; g.beginPath(); G.hero.forEach(f => tip(f, .46)); g.fill(); } G.lobes.forEach(l => { const y = l.y - l.b * .98; M.frost(g, R, [[l.x - l.a * .5, y + 3, l.x + l.a * .42, y + 2.4]], [], .8 * k); }); }); },
    // 丸太：上の面に霜がつもり、樹皮のすじは残す。枝と端の下につらら
    log(S, p, G, o, R, k) { S.on(p, 'source-atop', 1, g => { const tops = []; for (let i = 0; i < 6; i++) { const a = G.at(.03 + i * .155), b = G.at(.03 + (i + .82) * .155); tops.push(a[0] < b[0] ? [a[0], a[1] - a[2] * .9, b[0], b[1] - b[2] * .9] : [b[0], b[1] - b[2] * .9, a[0], a[1] - a[2] * .9]); } M.frost(g, R, tops, [], 1.25); const f = G.face; g.strokeStyle = '#eefbffb8'; g.lineWidth = 1.3; [.86, .58].forEach(r => { g.beginPath(); g.ellipse(f.x, f.y, f.rx * r, f.ry * r, 0, PI * .95, PI * 1.9); g.stroke(); }); }); S.on(p, 'source-over', 1, g => { const f = G.face, l = [[f.x - f.rx * .4, f.y + f.ry * .86, 5], [f.x + f.rx * .1, f.y + f.ry * .95, 7]]; if (o.up) icicles(g, R, [...l, ...[.2, .4, .6].map(u => { const q = G.at(u); return [q[0], q[1] + q[2] - 1, R.in(5, 10)]; })], k); G.stubs.filter(s => !s.limb).forEach(s => { const t = s.line[s.line.length - 1]; icicles(g, R, [[t[0], t[1] + t[2] * .7, R.in(4, 7)]], k); }); }); }
  };
  void clamp; void el; void alpha; void min; void hypot; void round;
})(ObjectArt);
;

/* ==== object-art-phase3-0-f/art/craft.js ==== */
/* 人の手で作られた物の、壊れた姿（Phase 3.0-F）。
   3.0-D・3.0-E のひびは面に引いた線で、いす・はしご・ほうきなどの細い物では見えなかった。
   細い物は折れてずれ、板やかごや紙は破れて中が見え、焼き物は縁が欠ける。
   木箱・樽・地球儀・ランプ・水鉢など、もともと読める物は変えない。 */
(A => {
  'use strict';
  const { rng, alpha, lerp, pathOf, fill, stroke, clip, sliver, tone } = A, M = A.matter, B = A.broken, D = A.before.kinds, { at, line: rule, shape: patch, el } = M, { sin, cos } = Math;
  /* 折れ
     line …… 折れる線。左から右へ引くと、上の側が動く / move …… [横, 縦, 角度, 軸x, 軸y]
     bones … ささくれを付ける所。l はその長さ / back …… 折れ目の奥に見える暗がり */
  const SNAP = {
    chair:      { line: [[-22, -66], [-6, -61], [10, -67], [36, -62]], move: [4, 1, 11, 26, -60], bones: [[[-11, -64], [-5, -62]], [[24, -64], [31, -62]]], l: 6, back: [[-5, -72], [24, -72], [24, -55], [-5, -55]], chips: 1 },
    ladder:     { line: [[-30, -112], [-9, -108], [4, -114], [22, -110], [44, -114]], move: [5, 3, 7, 22, -110], bones: [[[-13.5, -109.5], [-6.5, -109.5]], [[18, -111], [25, -111]]], l: 9, chips: 1 },
    broom:      { line: [[-18, -88], [0, -90], [8, -87], [26, -90]], move: [5, 4, 19, 4, -88], bones: [[[.5, -89], [8, -88]]], l: 9, chips: 1 },
    signpost:   { line: [[-30, -36], [-5, -34], [5, -37], [30, -35]], move: [2.5, 2, 11, 3, -35], bones: [[[-5, -35], [5, -36]]], l: 7, chips: 1 },
    candle:     { line: [[-20, -31], [-8, -29], [0, -32], [8, -28], [20, -30]], move: [2, .5, 11, 7, -30], bones: [[[-7.5, -30], [7.5, -29.5]]], l: 1.6, core: 'wax' },
    trunk:      { line: [[-60, -31], [-36, -31], [36, -28], [60, -27]], move: [0, -1, -6, -36, -31], back: [[-35, -33], [39, -36], [39, -27], [-35, -30]] },
    dragonbone: { line: [[90, -41], [46, -41], [33, -43], [33, -38], [29, -28], [36, -17], [90, -15]], move: [5, 6, 24, 32, -34], bones: [[[29, -31], [35, -28]]], l: 3, core: 'bone', keep: 1, part: 1 }
  };
  /* 破れ・欠け
     hole …… 切り取る範囲 / inner …… 口から見える内側を描く / after …… 口の上へ描き足す物
     core …… 割れ口の材質 / shards …… 落ちた破片 [x, y, 大きさ]。座標は番号ごとの形(G)から決めてもよい */
  const gourd = (g, x, y, r, ink) => { el(g, x + 2, y + 1, r * 1.05, r * .3, '#211a3255'); el(g, x, y - r * .72, r + 1.1, r * .8 + 1.1, ink); el(g, x, y - r * .72, r, r * .8, '#e8792a'); [[-.52, '#f59a3c'], [0, '#ffb04e'], [.5, '#d9651f']].forEach(([k, col]) => el(g, x + r * k, y - r * .74, r * .34, r * .7, col)); el(g, x - r * .3, y - r * 1.05, r * .2, r * .16, '#ffe0a0b0'); rule(g, [[x, y - r * 1.4], [x + 1.4, y - r * 1.85]], ink, 3.4); rule(g, [[x, y - r * 1.4], [x + 1.4, y - r * 1.85]], '#5a9a4a', 1.8); };
  const POSE = { sky: [0, -47, .1, 1], land: [0, -30.5, -.74, .8] }, onKite = (o, q) => { const [X, Y, r, sy] = o.up ? POSE.sky : POSE.land; return q.map(([x, y]) => [X + x * cos(r) - y * sin(r), Y + (x * sin(r) + y * cos(r)) * sy]); };
  const LEFT = B.turn(-1, 3, -34, -34, -27); // かごの取っ手の左半分。折れて外へ開く
  const CHIP = {
    pot: { core: 'clay', lip: 6, hole: [[4, -36], [6.5, -29], [9.5, -25], [12.5, -20.5], [16, -23.5], [24, -25], [24, -36]], inner: (g, S) => { g.fillStyle = at(S('clay'), .4); g.fillRect(-2, -40, 30, 26); el(g, 6, -26, 15, 8, at(S('soil'), 2)); el(g, 9, -28.5, 9, 3.4, at(S('soil'), 3)); }, shards: [[25, 5, 5.5], [31, 8, 3.2], [-22, 8, 2.6]] },
    teacup: { core: 'china', lip: 6, thin: 1.4, hole: [[-24, -30], [-20.5, -20], [-15.5, -14], [-12, -18.5], [-7.5, -15], [-3.5, -21.5], [-3, -25.4], [-12, -30]], inner: (g, S) => { g.fillStyle = at(S('china'), .3); g.fillRect(-26, -32, 28, 20); g.fillStyle = S.stone ? '#534e66' : '#743c20'; g.fillRect(-26, -32, 28, 9.4); g.fillStyle = S.stone ? '#8a849a' : '#c98a50'; g.fillRect(-26, -23.4, 28, 1.3); }, shards: [[-23, 0, 5.4], [-31, 3, 3.4], [16, 3.5, 3]] },
    cart: { core: 'wood', plain: 1, thin: 1.2, hole: [[-17, -38], [-10, -42], [-6, -37], [0, -41], [4, -37.5], [11, -40], [8, -32], [12, -26], [5, -24], [1, -28], [-6, -21.5], [-9, -26.5], [-16, -24], [-12, -32]], inner: (g, S, ink) => { g.fillStyle = '#241423'; g.fillRect(-20, -46, 36, 30); if (!S.stone && !S.burnt) gourd(g, -1, -21, 9.5, ink); }, after: (g, S, ink, core) => { const p = patch([[-13, -21], [10, -11.5], [8.4, -7.6], [-14, -16.6]]); stroke(g, p, ink, 1.7); fill(g, p, at(S('oak'), 2.7)); rule(g, [[-12, -19.4], [8.5, -10.4]], alpha(at(S('oak'), 4), .8), .8); fill(g, patch([[10, -11.5], [8.4, -7.6], [6.4, -10.6]]), at(core, 3.6)); if (!S.stone && !S.burnt && S.ground) { gourd(g, -2, 9, 8.5, ink); gourd(g, 19, 7, 6.8, ink); } }, shards: [] },
    basket: { core: 'wood', plain: 1, thin: .9, base: (g, T, G, o) => B.cleave(g, q => T.draw(q, G, o), [[-2, -80], [-48, -80], [-48, -27], [-30, -27], [-28, -35.4], [-25.8, -43.1], [-21.8, -49.9], [-16.3, -55.4], [-9.7, -59.1], [-2, -61]], LEFT, null, 1), snap: [[[-2, -67.5], [-2, -61.5]]], l: 5, hole: [[14.5, -20], [17.5, -15], [14.5, -10.5], [19.5, -4], [23.5, -7], [26, -11], [29.5, -15.5], [25, -18], [20, -16.5]], inner: (g, S, ink) => { g.fillStyle = '#2b1720'; g.fillRect(8, -28, 28, 28); if (!S.stone && !S.burnt) { el(g, 21, -10, 8.5, 6.4, ink); el(g, 21, -10, 7.6, 5.5, '#c98238'); el(g, 19.5, -12, 4.4, 2.3, '#eab868'); } }, twigs: [[15.5, -11, 20, -12, 22, -8.5], [28, -14.5, 25, -13, 22.5, -15], [20, -5, 25, -3, 28, 1]], shards: [] },
    kite: { core: 'paper', plain: 1, thin: .8, lip: 8, map: onKite, hole: [[38, 10], [24.5, 13], [13, 9], [17, 15], [7, 17], [14, 21], [11, 27], [17, 25], [32, 36]], after: (g, S, ink, core, o) => { const p = patch(onKite(o, [[11, 27], [17, 25], [22, 31], [15, 38]])); stroke(g, p, ink, 1.6); fill(g, p, at(S('sun'), 2.2)); }, shards: [] },
    book: { core: 'paper', plain: 1, thin: .8, lip: 7, hole: [[19, -48], [21, -33], [17, -27], [24, -23.5], [22, -16], [29, -21], [30, -29], [36, -26], [44, -44]], inner: (g, S) => { g.fillStyle = at(S('paper'), 2.1); g.fillRect(8, -48, 40, 40); for (let i = 0; i < 5; i++) rule(g, [[20, -31 + i * 4], [35, -28.5 + i * 4]], alpha(at(S('paper'), .2), .6), 1); }, shards: [], scraps: [[-34, 7, 9, 3], [27, 10, 8, -4], [44, 5, 6, 2]] },
    bookpile: { core: 'paper', plain: 1, thin: .8, at: G => [G.list[2].x + 6, G.list[2].y - G.list[2].h * .52], hole: [[8, -11], [14, -10], [11, -5], [15, -2], [8, 1.5], [10, 5], [3, 11], [-1, 10.5], [3.5, 4], [0, 1.5], [6.5, -3], [3, -6]], inner: (g, S) => { g.fillStyle = at(S('paper'), 3.2); g.fillRect(-60, -90, 120, 90); for (let y = -88; y < 0; y += 1.9) rule(g, [[-60, y], [60, y + 2.5]], alpha(at(S('paper'), .6), .5), .55); }, shards: [], scraps: [[-46, 5, 9, 3], [-34, 9, 7, -3], [38, 9, 9, 4]],
      // いちばん上の本がすべり落ちかけている
      base: (g, T, G, o) => { const top = G.list[G.list.length - 1]; T.draw(g, { ...G, list: G.list.slice(0, -1) }, o); g.save(); g.transform(...B.turn(13, 5, 15, top.x + 20, top.y)); g.save(); g.beginPath(); g.rect(-80, top.y - top.h - 40, 160, top.h + 44); g.clip(); T.draw(g, { ...G, list: [top] }, { ...o, up: true }); g.restore(); g.restore(); } },
    globe: { core: 'wood', lip: 6, thin: 1.4, plain: 1, hole: [[-36, -58], [-24, -58], [-20, -50], [-13, -56], [-14, -65], [-4, -68], [-7, -84], [-36, -84]], inner: (g, S) => { g.fillStyle = S.stone ? '#3d3850' : '#1b1730'; g.fillRect(-40, -90, 50, 60); el(g, -9, -58, 13, 17, S.stone ? '#5a5570' : '#43324a'); el(g, -6, -55, 11, 15, S.stone ? '#4a455e' : '#2a2036'); }, shard: 'sea', shards: [[-33, 6, 6.5], [-24, 10, 3.6], [31, 8, 4]] }
  };
  const drop = o => String(o.state || '').split('+').filter(k => k !== 'hurt').join('+') || 'normal', coreOf = (S, name, o) => tone(S.stone ? B.CORE.rock : S.burnt ? ['#1a1218', '#3a2a30', '#6a4a44', '#a87a5c', '#d8a878'] : B.CORE[name || 'wood'], o.role || 'target', o.haze, o.fade);
  A.craft = { SNAP, CHIP };
  A.craft.draw = (kind, c, G, o = {}) => {
    const T = D[kind], S = SNAP[kind], C = CHIP[kind]; if (!String(o.state || '').split('+').includes('hurt') || !(S || C)) return T.draw(c, G, o);
    const R = rng(G.seed || 1, 371), lod = o.lod ?? 2, skin = A.soft.skin(o), ink = skin.line(kind === 'pot' ? 'clay' : kind === 'teacup' ? 'china' : 'wood'), core = coreOf(skin, (S || C).core, o), bare = { ...o, state: drop(o) };
    if (S) {
      const lean = G.lean && kind === 'broom' ? sin(G.lean) * 88 : 0, shift = q => q.map(([x, y]) => [x + lean, y]), line = shift(S.line), m = S.move, mv = B.turn(m[0], m[1], m[2], m[3] + lean, m[4]);
      if (S.back) fill(c, patch(S.back), skin.stone ? '#3d3850' : '#20131f'); B.cleave(c, g => T.draw(g, G, S.keep ? o : bare), line, mv, null, S.part);
      (S.bones || []).forEach(b => B.splinter(c, R, shift(b), mv, core, ink, S.l, lod ? 5 : 3)); if (kind === 'trunk') { rule(c, [[-35, -31], [35.5, -28]], ink, 1.6); rule(c, [[-35, -32], [35.5, -29]], alpha(at(core, 4), .8), .8); }
      if (S.chips && !o.up) for (let i = 0; i < (lod ? 4 : 2); i++) { const x = (i % 2 ? 1 : -1) * R.in(12, 30), y = R.in(4, 10), l = R.in(5, 10), q = patch([[x, y], [x + l, y - R.in(.5, 2.5)], [x + l * .8, y + 1.4], [x + 1, y + 1.8]]); stroke(c, q, ink, 1.2); fill(c, q, at(core, 2.2 + i % 2)); }
      return;
    }
    // 口は、もとの絵の外形の中だけに開ける。葉や受け皿など、ほかの部分へはみ出さない
    const go = C.map ? q => C.map(o, q) : C.at ? (d => q => q.map(([x, y]) => [x + d[0], y + d[1]]))(C.at(G)) : q => q, hole = go(C.hole), p = patch(hole);
    A.studio(c, T.box(G, o), Q => {
      const a = Q.page(0); if (C.base) C.base(a.g, T, G, bare); else T.draw(a.g, G, C.plain ? bare : o); const whole = Q.page(1); Q.lay(whole, a); const b = Q.page(2); Q.on(a, 'destination-out', 1, g => { g.fillStyle = '#000'; g.fill(p); });
      if (C.inner) { b.g.save(); b.g.clip(p); C.inner(b.g, skin, ink); stroke(b.g, p, '#1b102655', 5); b.g.restore(); }
      const w = C.thin || 1.9, lip = C.lip ? hole.slice(0, C.lip + 1) : [...hole, hole[0]]; rule(b.g, lip, ink, w + 1.4); rule(b.g, lip, at(core, 3.2), w); if (w > 1) rule(b.g, lip.map(([x, y]) => [x - .35, y - .5]), at(core, 4), .7); Q.lay(b, whole, 'destination-in'); Q.lay(a, b); return a;
    });
    (C.snap || []).forEach(b => B.splinter(c, R, b, LEFT, core, ink, C.l, lod ? 5 : 3));
    (C.twigs || []).forEach(([x0, y0, x1, y1, x2, y2]) => { const q = pathOf(k => { k.moveTo(x0, y0); k.quadraticCurveTo(x1, y1, x2, y2); }); stroke(c, q, ink, 3); stroke(c, q, at(core, 2.6), 1.5); }); if (C.after) C.after(c, skin, ink, core, o);
    // 破れた紙。小さく見えるときも、足もとの白い切れはしで分かる
    if (C.scraps && !o.up) C.scraps.slice(0, lod ? 3 : 2).forEach(([x, y, w, t]) => { const q = patch([[x, y], [x + w, y - t], [x + w * .86, y + 3.4 - t * .5], [x + w * .5, y + 2.6], [x + 1, y + 4]]); stroke(c, q, ink, 1.8); fill(c, q, skin.stone || skin.burnt ? at(core, 2.4) : at(skin('paper'), 4)); });
    if (!o.up) C.shards.slice(0, lod ? 3 : 1).forEach(([x, y, s]) => B.chunk(c, R, x, y, s, skin(C.shard || C.core).slice(0, 5), core, ink, lod));
  };
  void lerp; void clip; void sliver;
})(ObjectArt);
;

/* ==== object-art-phase3-0-f/art/glow.js ==== */
/* 明るさの仕上げ（Phase 3.0-F）。どれも輪郭から作るので、種類ごとの描き足しは要らない。
   ・aglow … 光をやどした物。上から白を重ねず、暗い線と材質の差を残したまま、中と縁を明るくする
   ・dark  … 夜や暗い部屋に置く物。左上の縁に、空の色の細い光を入れる。発光ではない（場面の照明で一緒に暗くなる）
   ・petrify … 石になった道具。粒と一段の暗さを足す
   ・small … 画面上で小さく見える物。輪郭を画面の約1画素ぶん太くし、細かい筋を省いて、面の明暗を強める */
(A => {
  'use strict';
  const { pow, max } = Math, L = A.light = {};
  L.aglow = (S, p, kind, G, o) => {
    const [w, h] = A.kinds[kind].size, e = S.page(1), k = 1 / pow(o.mag || 1, .4); S.lay(e, p); S.wash(e, '#ffb02e', 'soft-light', .6); S.wash(e, '#ffd873', 'overlay', .24);
    S.on(e, 'screen', 1, g => { const r = max(w, h) * .62, q = g.createRadialGradient(0, -h * .5, 0, 0, -h * .5, r); q.addColorStop(0, '#ffd56c78'); q.addColorStop(.55, '#ffc24a3c'); q.addColorStop(1, '#ffb02e00'); g.fillStyle = q; g.fillRect(-r, -h * .5 - r, r * 2, r * 2); });
    S.lay(e, p, 'destination-in'); S.lay(p, e, 'source-atop');
    for (const [dx, dy, a] of [[1, 1.5, .95], [-1.2, 1, .7], [0, -1.1, .45]]) { A.studio.edge(S, e, p, dx * k, dy * k, '#fff4bd', o.up ? 80 : 1); S.lay(p, e, 'source-atop', a); }
  };
  L.source = (kind, G, o) => { const [w, h] = A.kinds[kind].size; return { x: 0, y: -h * .5, r: max(w, h) * .95 + 14, col: '#ffe08a', al: .44, pool: w * .85 + 20 }; };
  L.dark = (S, p, kind, G, o) => { const e = S.page(1), k = 1 / pow(o.mag || 1, .4); A.studio.edge(S, e, p, 1.9 * k, 2.4 * k, '#8fa6ff', o.up ? 60 : -2.5); S.lay(p, e, 'source-atop', .34); A.studio.edge(S, e, p, .95 * k, 1.3 * k, '#dbe6ff', o.up ? 60 : -2.5); S.lay(p, e, 'source-atop', .78); };
  /* 石になった道具。色を抜くだけでは、もとの明るさと変わらず見分けにくい。白い紙・磁器・わらは一段暗く、暗い木と金具は一段明るくして、石の粒を載せる。形は変えない */
  const PALE = new Set(['book', 'bookpile', 'dict', 'teacup', 'kite', 'basket', 'broom', 'candle', 'dragonbone', 'bowl', 'globe', 'rlamp']);
  L.petrify = (S, p, kind, G, o) => {
    const keep = S.page(1); S.lay(keep, p); if (PALE.has(kind)) S.wash(p, '#c3bccd', 'multiply', .85); else S.wash(p, '#a7a2b4', 'screen', .3); S.lay(p, keep, 'destination-in'); const R = A.rng(G.seed || 1, 977), [w, h] = A.kinds[kind].size, n = (o.lod ?? 2) ? Math.min(90, Math.round(w * h / 46)) : 12;
    S.on(p, 'source-atop', 1, g => { for (let i = 0; i < n; i++) { const x = R.pm(w * .62), y = -R() * h * 1.1, r = R.in(.5, 1.35), up = i % 3 === 0; g.fillStyle = up ? '#f4f0f266' : '#2f2a4470'; g.beginPath(); g.ellipse(x, y, r * R.in(.9, 1.7), r, R.pm(1), 0, 7); g.fill(); } });
  };
  const INK = { rock: '#2f2942', stone: '#30304a', bush: '#132c38', log: '#2b1a27', bowl: '#1d2744', teacup: '#4a3b60', pole: '#15122a' };
  L.small = (S, p, kind, G, o, dark) => {
    const e = S.page(1), u = 1 / S.q, ice = /\bice\b/.test(o.state || ''), r = 1.05 * u; S.lay(e, p); S.lay(e, p, 'soft-light', .8); S.lay(e, p, 'destination-in'); S.lay(p, e, 'source-atop', .75);
    A.studio.edge(S, e, p, .8 * u, 1.15 * u, '#fff7e2', o.up ? 60 : -2); S.lay(p, e, 'source-atop', .42);
    const g = S.page(2); for (let i = 0; i < 8; i++) S.lay(g, p, 'source-over', 1, Math.cos(i * Math.PI / 4) * r, Math.sin(i * Math.PI / 4) * r); if (!o.up) S.on(g, 'destination-out', 1, q => { q.fillStyle = '#000'; q.fillRect(-900, 1, 1800, 900); }); S.wash(g, ice ? '#24557f' : INK[kind] || '#2c1826', 'source-in'); S.lay(p, g, 'destination-over', .92);
    // 夜は暗い線が地面に沈むので、線の外の左上にだけ、月明かりの細い線を足す
    if (dark) { const n = S.page(1); S.lay(n, g, 'source-over', 1, -.8 * u, -1 * u); if (!o.up) S.on(n, 'destination-out', 1, q => { q.fillStyle = '#000'; q.fillRect(-900, -1.5, 1800, 900); }); S.wash(n, '#b9c8ff', 'source-in'); S.lay(p, n, 'destination-over', .72); }
  };
})(ObjectArt);
;

/* ==== object-art-phase3-0-f/art/state.js ==== */
/* 受け渡し口（Phase 3.0-F）。この工程の art/ を全部読んだ最後に読み込む。
   名前と引数は 3.0-D・3.0-E のまま。増えたのは次の指定だけで、渡さなければ通常の絵になる。
     paint の o.dark  … 夜・暗い部屋。左上の縁に細い光
     paint の o.small … 画面上で小さい。目安は A.isSmall(1単位あたりの画面の画素数)
     paint の o.deep  … 岩の深い割れ目（背景用の姿）を、選べる岩にも使う
   どれも form に含めて保存の鍵になるので、昼と夜の絵が混ざることはない。 */
(A => {
  'use strict';
  const K = A.kinds, Z = A.before, { min } = Math, N = A.nature, NATURE = { rock: 1, stone: 1, bush: 1, log: 1 };
  const words = s => new Set(String(s || '').split('+').filter(Boolean)), has = (o, k) => words(o.state).has(k);

  // ---- 状態の旗 → 素材の姿 ----
  /* 自然物。上から「もとの姿」を1つ選び、凍結・ぬれ・ひび・発光を重ねる。重ねた旗は共通演出へ渡さない。
     しずく(wet)と炎(fire)だけは、動く演出なので rest に残す */
  const FORM = {
    rock: [['hot', s => s.fire, ['fire', 'burnt']]], stone: [['hot', s => s.fire, ['fire', 'burnt']]],
    bush: [['stone', s => s.stone, ['stone', 'flower']], ['burnt', s => s.burnt || s.fire, ['burnt', 'flower']], ['bloom', s => s.flower, ['flower']]],
    log: [['stone', s => s.stone, ['stone', 'flower']], ['fire', s => s.fire, ['burnt', 'flower']], ['burnt', s => s.burnt, ['burnt', 'flower']], ['bloom', s => s.flower, ['flower']]]
  };
  A.resolve = (kind, s = {}, extra = {}) => {
    if (!NATURE[kind]) {
      const r = Z.resolve(kind, s, extra); if (!K[kind] || kind === 'tree') return r; const st = words(r.state), cut = (...k) => k.forEach(q => { delete r.rest[q]; delete r.veil[q]; }); r.rest = { ...r.rest }; r.veil = { ...r.veil }; st.delete('normal');
      // 石や焦げの姿の上から凍ったとき。氷塊にせず、その姿のまま霜を付ける
      if (st.has('stone')) cut('burnt'); // 石になった物は、焦げ色を重ねない
      if (r.rest.ice) { st.add('ice'); cut('ice', 'wet'); st.delete('wet'); }
      if (kind === 'pot' && st.has('ice') && s.flower) { st.add('bloom'); cut('flower'); } // 咲いたまま凍る。花壇と同じ扱い
      if (r.rest.light) { st.add('aglow'); cut('light'); }
      return { ...r, state: [...st].join('+') || 'normal' };
    }
    const rest = { ...s }, veil = { ...s }, st = [], cut = (...k) => k.forEach(q => { delete rest[q]; delete veil[q]; }), hit = FORM[kind].find(r => r[1](s)); if (kind === 'rock' || kind === 'stone') cut('stone'); if (extra.pale && kind !== 'rock' && kind !== 'stone') st.push('pale'); else if (hit) { st.push(hit[0]); cut(...hit[2]); if (hit[0] === 'stone') cut('burnt'); }
    if (s.ice) { st.push('ice'); cut('ice', 'wet'); } else if (s.wet && !s.fire) { st.push('wet'); delete veil.wet; } if (s.hurt) { st.push('hurt'); cut('hurt'); } if (s.light) { st.push('aglow'); cut('light'); }
    return { state: st.join('+') || 'normal', up: !!s.up, rest, veil };
  };

  // ---- 仕上げを重ねる ----
  const dress = (kind, T) => (c, G, o = {}) => {
    const st = words(o.state), form = words(o.form), nat = NATURE[kind], ice = st.has('ice') && A.frost.SPEC[kind], petri = !nat && st.has('stone'), wet = nat && st.has('wet'), glow = st.has('aglow'), shut = form.delete('dark'), lit = glow || kind !== 'pole' && T.lights && T.lights(G, o).length > 0, dark = shut && !lit, /* 自分で光っている物には、空の色の縁を付けない。街灯は柱が暗いままなので付ける */ small = form.delete('small'), q = { ...o, lod: small ? min(o.lod ?? 2, 1) : o.lod, form: [...form].join('+') || undefined }, paint = nat ? (g, p) => N[kind](g, G, p) : (g, p) => A.craft.draw(kind, g, G, p);
    if (!ice && !wet && !glow && !dark && !small && !petri) return paint(c, q);
    A.studio(c, T.reach && o.up ? T.reach : T.box(G, o), S => {
      const p = S.page(0); paint(p.g, q); if (petri) A.light.petrify(S, p, kind, G, q); const bare = [...st].filter(k => k !== 'ice').join('+') || 'normal';
      if (ice) A.frost.apply(S, p, kind, G, { ...o, lod: q.lod }, nat ? null : g => paint(g, { ...q, state: bare }));
      if (wet) N.wet(S, p, kind, G, q); if (glow) A.light.aglow(S, p, kind, G, o); if (dark) A.light.dark(S, p, kind, G, o); if (small) A.light.small(S, p, kind, G, o, dark); return p;
    });
  };
  /* 割れた姿と氷がはみ出すぶんの余白 [左, 右, 上, 下]。保存の仕組みは状態を知らずに範囲だけで切り取るので、
     いちばん大きい姿に合わせる。検査(form)が、足りないときに知らせる */
  const ROOM = { bush: [0, 8, 0, 9], log: [0, 4, 0, 0], pole: [3, 0, 0, 0], cart: [3, 0, 0, 0], barrels: [9, 0, 0, 3], chair: [4, 3, 7, 0], book: [3, 2, 0, 6], bookpile: [5, 6, 0, 2], pot: [0, 0, 0, 3], basket: [4, 0, 8, 3], trunk: [5, 0, 3, 0], flowerbed: [11, 4, 7, 0], broom: [0, 0, 0, 3], rlamp: [0, 0, 3, 4], ladder: [0, 9, 3, 0], candle: [0, 0, 0, 4] };
  const SOFT = { rlamp: .6 }; // 夜の床で白くとばないよう、まわりへの光だけを弱める。硝子の中の明るさは変えない
  // 形を作る関数へは、夜・小さい表示・深い割れ目の札を外して渡す。木の樹形や、低いろうそくの指定と取り違えないため
  const plain = o => { if (!o || !o.form) return o; const f = words(o.form); let cut = false; ['dark', 'small', 'deep'].forEach(k => { cut = f.delete(k) || cut; }); return cut ? { ...o, form: f.size ? [...f].join('+') : undefined } : o; };
  for (const kind in Z.kinds) { const T = Z.kinds[kind]; if (!T.draw) continue; const shape = (seed, o) => T.shape(seed, plain(o)); if (kind === 'tree') { K.tree = { ...T, shape }; continue; } K[kind] = { ...T, shape, box: (G, o) => { const b = T.box(G, o), m = ROOM[kind]; return m ? { x0: b.x0 - m[0], x1: b.x1 + m[1], y0: b.y0 - m[2], y1: b.y1 + m[3] } : b; }, draw: dress(kind, T), lights: (G, o = {}) => [...(T.lights ? T.lights(G, o).map(l => SOFT[kind] ? { ...l, al: l.al * SOFT[kind] } : l) : []), ...(has(o, 'aglow') ? [A.light.source(kind, G, o)] : [])] }; }

  // ---- 描く ----
  const tokens = o => { const f = words(o.form); ['dark', 'small', 'deep'].forEach(k => { if (o[k]) f.add(k); }); return f.size ? [...f].join('+') : undefined; };
  A.paint = (c, kind, seed, o = {}) => Z.paint(c, kind, seed, o.dark || o.small || o.deep ? { ...o, form: tokens(o) } : o);
  // 1単位が画面の何画素か。これより小さければ small を渡す（つまみの往復でちらつかないよう、戻るときは .8 まで待つ）
  A.isSmall = (scale, now = false) => scale < (now ? .8 : .7);
  /* 2つの姿の間をなめらかにつなぐ（凍っていく・とけていく・光が消える）。u は 0〜1。
     霜の姿はもとの形を変えないので、保存した2枚を重ねるだけで足りる。割れる・咲く変化には使わない */
  A.blend = (c, kind, seed, a, b, u) => { if (u <= 0) return A.paint(c, kind, seed, a); if (u >= 1) return A.paint(c, kind, seed, b); const icy = o => /ice/.test((o.state || '') + (o.form || '')), melt = icy(a) && !icy(b); /* 氷のない絵を下に敷き、氷の絵だけを濃くしたり薄くしたりする。逆に重ねると、足もとの氷が最後まで残る */ A.paint(c, kind, seed, melt ? b : a); c.save(); c.globalAlpha *= melt ? 1 - u : u; A.paint(c, kind, seed, melt ? a : b); c.restore(); };
  A.releaseF = '3.0-F';
})(ObjectArt);
;

/* ==== object-art-phase3-0-f/art/catalog.js ==== */
/* 量産の基準表（Phase 3.0-F）。縮尺・人の体がふれる所・役割の分類・街灯の置き方・制作の進み具合を、1か所にまとめる。
   資料の表も検査も、このファイルの値から作る。数を直すときは、ここだけを直す。 */
(A => {
  'use strict';
  const { max, min, abs, round } = Math, TALL = 274; // 本編の人物（フィン）の高さ

  // ---- 縮尺 ----
  /* 体の高さ。フィンの背丈を1とした割合（Phase 2.7 の立ち姿を目盛りで測った値） */
  A.BODY_AT = { ankle: .14, knee: .26, hand: .4, hip: .45, waist: .53, elbow: .58, shoulder: .68, eye: .82, top: 1 };
  /* k … 本編の人物(274)と並べるときの配置倍率。src … 決めた段階。held … 手に持って使うときの倍率
     人物が大きい場面では A.scaleOf(種類, 人物の高さ) を使う。3.0-E の12種は A.fit と同じ値になる */
  const E = k => +(A.fit(k, TALL)).toFixed(3);
  A.SCALE = {
    tree: { k: 1, src: '3.0-B' }, bush: { k: 1, src: '3.0-B' }, rock: { k: 1, src: '3.0-B' }, stone: { k: 1, src: '3.0-B' }, log: { k: 1, src: '3.0-B' },
    crate: { k: 1.34, src: '採用（3.0-F）', why: '天板がひざの高さ。腰かけ・踏み台になり、両腕で抱えられる' }, barrel: { k: 1.34, src: '採用（3.0-F）', why: '天板がももの高さ。下ろした手がとどく' }, barrels: { k: 1.34, src: '採用（3.0-F）', why: '樽と同じ。いちばん上は大人の肩' },
    chair: { k: 1.54, src: '変更（1.34から）', why: '1.34では座面がすねの高さで、座れない。1.54でひざの高さになる' }, well: { k: 1.34, src: '3.0-D で採用', why: '縁はひざ上、取っ手は手と腰の間' }, pole: { k: 1.66, src: '3.0-D で採用', why: '火の高さは大人の肩。点灯夫の手がとどく' }, cart: { k: 1.34, src: '3.0-D で採用', why: '荷台はひざ下。取っ手は置いた姿で足首。引く動作では手の高さまで持ち上げる' }, signpost: { k: 1.34, src: '3.0-D で採用', why: '板は手から腰。子どもでも字にさわれる' },
    book: { k: 1, held: .62, src: '持つ倍率を追加', why: '地面や机では魔法の対象として見える大きさ。手に持つときは、読書の動作（2.10）の本と同じ幅の .62' }, bookpile: { k: 1, src: '3.0-D', why: 'ひざの高さ' }, pot: { k: 1, src: '3.0-D', why: '鉢の口が足首、花の先がひざ上' }, teacup: { k: 1, held: .5, src: '持つ倍率を追加', why: '机の上では見える大きさ。手に持つときは .50（手のひらに収まる）' },
    kite: { k: E('kite') }, basket: { k: E('basket') }, trunk: { k: E('trunk') }, flowerbed: { k: E('flowerbed') }, broom: { k: E('broom') }, globe: { k: E('globe') }, dragonbone: { k: E('dragonbone') }, dict: { k: E('dict') }, rlamp: { k: E('rlamp') }, bowl: { k: E('bowl') }, ladder: { k: E('ladder') }, candle: { k: E('candle') }
  };
  A.SCHOOL.forEach(k => Object.assign(A.SCALE[k], { src: '3.0-E（A.fit）', why: A.FIT[k].why }));
  A.scaleOf = (kind, tall = TALL, held = false) => (held && A.SCALE[kind].held || A.SCALE[kind]?.k || 1) * tall / TALL;
  /* 体がふれる所。at は素材の座標、body は体のどの高さに来るべきか（背丈の割合の範囲）。
     by:'motion' … 制作済みの動作（2.10）の手の位置で確かめた / by:'pose' … 動作がまだ無く、立ち姿と目盛りで仮に確かめた */
  const C = (part, at, body, use, by = 'pose', o) => ({ part, at, body, use, by, ...o });
  A.CONTACT = {
    chair: [C('座面', [5, -48], [.25, .3], '腰かける'), C('背もたれ', [10, -104], [.52, .66], '手をかけて引く')], crate: [C('天板', [0, -56], [.24, .33], '腰かける・踏む'), C('持つ所', [30, -26], [.1, .16], '両手で持ち上げる')], barrel: [C('天板', [0, -67], [.28, .42], '手をつく')], barrels: [C('いちばん上', [0, -182], [.8, 1], '大人が下ろす')],
    well: [C('縁', [0, -58], [.25, .34], 'のぞきこむ'), C('取っ手', [62, -93], [.4, .53], '回す'), C('つるべ', [6, -74], [.3, .42], '受け取る')], pole: [C('火', [0, -131], [.7, .86], '大人が火をともす')], signpost: [C('上の板', [0, -77], [.3, .55], '字にさわる')], cart: [C('取っ手（置いた姿）', [-70, -30], [.1, .2], '持ち上げて引く')],
    book: [C('開いた本の幅', [45, -20], [.17, .23], '両手で開いて持つ', 'motion', { held: 1, span: 90 })], bookpile: [C('いちばん上', [0, -72], [.22, .32], '手に取る')], teacup: [C('カップの幅', [0, -17], [.05, .085], '片手で持つ', 'pose', { held: 1, span: 38 })], pot: [C('鉢の口', [0, -34], [.1, .16], '水をそそぐ')],
    basket: [C('取っ手', [0, -66], [.24, .32], '片腕で提げる')], trunk: [C('取っ手', [4, -47], [.18, .26], '両手で引く', 'motion')], broom: [C('柄の上', [0, -104], [.52, .62], '両手ではく')], ladder: [C('段の間', [0, -18], [.08, .14], '足をかける', 'pose', { span: 18 }), C('上の鉤', [8, -212], [1.2, 1.5], '書架にかける')], globe: [C('球の中心', [0, -53], [.18, .26], '机の上で回す')], dict: [C('開いた幅', [55, -42], [.5, .72], '大人ふたりでめくる', 'pose', { span: 104 })], rlamp: [C('つり輪', [0, -77], [.38, .46], '提げる')], bowl: [C('縁', [0, -58], [.27, .36], '両手で抱える')], candle: [C('持ち手', [26, -5.5], [.02, .05], '片手で持つ')], kite: [C('横の骨', [34, -47], [.2, .27], '両手で持つ')]
  };
  // その接触点が、背丈の何割の所に来るか
  A.contactOf = (kind, i = 0, k) => { const q = A.CONTACT[kind][i], m = k ?? A.scaleOf(kind, TALL, !!q.held); return (q.span || -q.at[1]) * m / TALL; };

  // ---- 役割の分類 ----
  A.CLASS = { A: { name: '重要な操作対象', lod: 2, seeds: '1〜3', note: '物語や謎の中心。状態を全部描き、触れる所と命中点を確かめる' }, B: { name: '通常の操作対象', lod: 2, seeds: '3〜6', note: '魔法をかけられる物。法則で起きる状態だけを描く' }, C: { name: '背景を構成する独立物', lod: 1, seeds: '6〜10', note: '選べない。前後関係と照明のために独立させる。状態は描かない' }, D: { name: '背景に描き込む装飾', lod: 1, seeds: '背景側で決める', note: '独立させない。背景担当へ引き継ぐ' } };
  /* 種類ごとの既定と、場所での例外。A の基準は「物語や横道の段取りに名前が出る、または言葉を失っている」。
     B は、置かれていて魔法をかけられる物。scenery は、同じ素材を背景に使うときの分類 */
  const R = (base, at = {}, scenery) => ({ base, at, scenery });
  A.ROLE = {
    tree: R('C', {}, 'C'), bush: R('B', {}, 'C'), rock: R('B', {}, 'C'), stone: R('B', {}, 'D'), log: R('A', { battle: 'B' }, 'C'), crate: R('A', {}, 'C'), barrel: R('B', {}, 'C'), barrels: R('A', {}, 'C'), chair: R('B', {}, 'C'), cart: R('B'), signpost: R('B', {}, 'C'), well: R('B', {}, 'C'), pole: R('A', {}, 'C'), book: R('B', {}, 'D'), bookpile: R('B', {}, 'D'), pot: R('A', { lounge: 'B' }, 'C'), teacup: R('B', {}, 'D'),
    kite: R('A'), basket: R('B', {}, 'D'), trunk: R('A'), flowerbed: R('B', {}, 'C'), broom: R('B', {}, 'D'), globe: R('B'), dragonbone: R('B'), dict: R('A'), rlamp: R('B', {}, 'C'), bowl: R('B'), ladder: R('B', {}, 'C'), candle: R('A', { lounge: 'B', ruin2: 'B' }, 'D'),
    roofkite: R('A'), oldlamp: R('A'), box: R('A'), easel: R('B'), nameplate: R('B'), torch: R('B', {}, 'C'), scroll: R('B'), feather: R('B', {}, 'D'), soup: R('B'), roast: R('B'), dough: R('A'), sunflower: R('A'), tulip: R('A'), fern: R('A'), cactus: R('A'), sack: R('A'), can: R('B'), anvil: R('B'), musicbox: R('A'), brooch: R('B'), duck: R('B'), gravestone: R('B'), pillar: R('A', { ruin1: 'B' }, 'C'), bigkabu: R('A'), pumpkin: R('B', {}, 'D'), mushroom: R('A', { battle: 'B' }, 'D'), mushring: R('B'), hedge: R('A'), bigtree: R('B')
  };
  A.classOf = (kind, place, scenery = false) => { const r = A.ROLE[kind]; return !r ? null : scenery ? r.scenery || 'D' : r.at[place] || r.base; };

  // ---- 制作の進み具合 ----
  /* 台帳58件。base … どの基本形状で描くか（自分と違う名前なら、その素材から作れる）
     work … done 制作と3.0-F の基準の適用まで完了 / derive 今ある素材の部品で作れる / new 専用の形が要る */
  const L = (id, name, group, work, base, unit, states, note = '') => ({ id, name, group, work, base: base || id, unit, states, note });
  A.LEDGER = [
    ...[['rock', '大きな岩', '岩と石'], ['stone', '石', '岩と石'], ['bush', 'しげみ', '葉と木'], ['log', '倒れた丸太', '葉と木'], ['flowerbed', '花だん', '葉と木'], ['barrel', '樽', '木の道具'], ['barrels', '樽の山', '木の道具', 'barrel'], ['crate', '木箱', '木の道具'], ['basket', 'パンのかご', '木の道具'], ['cart', 'カボチャの荷車', '木の道具'], ['signpost', '道しるべ', '木の道具'], ['well', '井戸', '木の道具'], ['ladder', 'はしご', '木の道具'], ['broom', 'ほうき', '木の道具'], ['chair', 'いす', '木の道具'], ['pot', '鉢植え', '鉢植え'], ['rlamp', '読書ランプ', '灯り'], ['pole', '街灯', '灯り'], ['lamp', '街灯（別ID）', '灯り', 'pole'], ['candle', 'ろうそく', '灯り'], ['book', '本', '本と紙'], ['bookpile', '本の山', '本と紙'], ['dict', '大辞典', '本と紙'], ['teacup', '茶わん', '器と食べ物'], ['bowl', '硝子の水鉢', '器と食べ物'], ['trunk', 'ロッタのトランク', '金属・革・布'], ['globe', '地球儀', '金属・革・布'], ['dragonbone', '竜の骨の標本', '金属・革・布'], ['kite', '凧', '金属・革・布']].map(([id, n, g, b]) => L(id, n, g, 'done', b)),
    L('roofkite', '屋根の凧', '金属・革・布', 'derive', 'kite', 1, 'up ice burnt hurt', '凧の部品。屋根に引っかかった姿勢だけ専用'), L('oldlamp', '古いランプ', '灯り', 'derive', 'rlamp', 1, 'light ice hurt', '読書ランプの部品。すすと傷を足す'), L('pumpkin', 'おばけカボチャ', '実ときのこ', 'derive', 'cart', 1, 'light up big ice burnt hurt', '3.0-G で制作。形は専用、色の帯は荷車のカボチャと共用。顔は彫らない'), L('mushring', 'きのこの輪', '実ときのこ', 'derive', 'mushroom', 6, 'light ice', 'ヒカリダケを並べる'),
    L('box', '宝箱', '木の道具', 'new', '', 2, 'open ice burnt hurt', '木箱の板と、トランクの錠前'), L('easel', '描きかけの絵', '木の道具', 'new', '', 2, 'burnt wet hurt', '木の細い骨と紙'), L('nameplate', '古い表札', '木の道具', 'new', '', 2, 'pale hurt', '道しるべの板。文字は本編の登録に合わせる'),
    L('scroll', '巻物', '本と紙', 'new', '', 2, 'open burnt wet', '大辞典の紙'), L('feather', '羽ペン', '本と紙', 'new', '', 2, 'up burnt', ''), L('soup', 'かぼちゃのスープ', '器と食べ物', 'new', '', 3, 'warm ice up', '茶わんの陶器と湯気'), L('roast', 'ローストチキン', '器と食べ物', 'new', '', 3, 'up ice burnt life', '皿は茶わんの陶器'), L('dough', 'パンの生地', '器と食べ物', 'new', '', 3, 'big warm burnt ice', 'パンのかごの焼き色'),
    L('sunflower', 'ヒマワリ', '鉢植え', 'new', '', 4, 'dry wet bloom burnt ice big', '鉢は共通の4形'), L('tulip', 'チューリップ', '鉢植え', 'new', '', 4, 'dry wet bloom burnt ice big', '鉢は共通の4形'), L('fern', 'シダの鉢', '鉢植え', 'new', '', 4, 'dry wet burnt ice big', '鉢は共通の4形'), L('cactus', 'サボテン', '鉢植え', 'new', '', 4, 'wet burnt ice big', '鉢は共通の4形'), L('torch', '壁の松明', '灯り', 'new', '', 2, 'lit off', 'ろうそくの炎。壁の取り付け点を背景と合わせる'),
    L('anvil', '金とこ', '金属・革・布', 'new', '', 5, 'warm ice up', '金属の質感は街灯から'), L('can', 'じょうろ', '金属・革・布', 'new', '', 5, 'wet ice up', '真鍮は読書ランプから'), L('sack', '種のふくろ', '金属・革・布', 'new', '', 5, 'wet bloom up', '布はかごの布から'), L('musicbox', 'オルゴール', '金属・革・布', 'new', '', 5, 'move ice hurt', '動く部品がある'), L('brooch', '七番目の徽章', '金属・革・布', 'new', '', 5, 'light', '小さい。見える大きさの基準を使う'), L('duck', '木のアヒル', '金属・革・布', 'new', '', 5, 'up burnt life', ''),
    L('mushroom', 'ヒカリダケ', '実ときのこ', 'new', '', 6, 'light off ice', '光の受け渡しは読書ランプから'), L('bigkabu', '大カブさま', '実ときのこ', 'new', '', 6, 'sleep big ice', '最大の寸法を先に決める'), L('gravestone', '名のない石碑', '岩と石', 'new', '', 6, 'hid hurt', '字を隠さない。割れ方は岩と同じ'), L('pillar', '石の柱', '岩と石', 'new', '', 6, 'hurt light vine', '割れ方は岩と同じ。橋・背景との接合を合わせる'), L('hedge', 'いばらの壁', '葉と木', 'new', '', 7, 'burnt bloom ice', 'しげみの葉。大きいので生成時間に注意'), L('bigtree', '森の古木', '葉と木', 'new', '', 7, 'burnt bloom', '広葉樹の枝。樹洞の位置は変えない')
  ];
  /* 残りの物に要る個体差。本編の1つの場面に同時に並ぶ数から決めた（ここに無い物は1つ）。すでにある物は、素材の seeds が持つ */
  A.VARIETY = { torch: 4, mushroom: 2 };
  A.UNITS = { 1: '流用で作れる物', 2: '木・紙・灯りの小物', 3: '器と食べ物', 4: '鉢植え4種', 5: '金属・革・布', 6: '石と実ときのこ', 7: '大きな植物' };

  // ---- 街灯の置き方 ----
  /* 街灯の頭（硝子と腕）が隠す範囲。素材の座標。柱は幅12なので、字には重なっても読める */
  A.LAMP_HEAD = { x0: -25, x1: 25, y0: -182, y1: -98 };
  A.lampCover = (x, y, k) => ({ x0: x + A.LAMP_HEAD.x0 * k, x1: x + A.LAMP_HEAD.x1 * k, y0: y + A.LAMP_HEAD.y0 * k, y1: y + A.LAMP_HEAD.y1 * k });
  // 隠れた割合。signs は {x0,x1,y0,y1} の一覧
  A.lampHides = (cover, sign) => { const w = min(cover.x1, sign.x1) - max(cover.x0, sign.x0), h = min(cover.y1, sign.y1) - max(cover.y0, sign.y0); return w > 0 && h > 0 ? w * h / ((sign.x1 - sign.x0) * (sign.y1 - sign.y0)) : 0; };
  /* 看板と、手前の物（井戸など）を避ける置き場所。並び順は変えない。左から順に、もとの場所にいちばん近い空きへ寄せる
     lamps [{x, y, k}]、signs 看板、blocks 足もとを隠す物 {x0,x1}、gap 看板との間、space 街灯どうしの間（頭の幅76より広く。112で、頭と頭の間が半分あく） */
  A.placeLamps = (lamps, signs, { gap = 8, space = 112, x0 = 40, x1 = 1560, blocks = [] } = {}) => {
    const free = (x, l) => { const c = A.lampCover(x, l.y, l.k); return signs.every(s => c.x1 + gap <= s.x0 || c.x0 - gap >= s.x1 || c.y1 <= s.y0 || c.y0 >= s.y1) && blocks.every(b => x < b.x0 - 14 * l.k || x > b.x1 + 14 * l.k); }, out = [];
    lamps.forEach((l, i) => { let best = null; for (let x = x0; x <= x1; x += 2) if (free(x, l) && (!i || x >= out[i - 1].x + space) && (best === null || abs(x - l.x) < abs(best - l.x))) best = x; out.push({ ...l, x: best ?? l.x, moved: round((best ?? l.x) - l.x) }); }); return out;
  };
})(ObjectArt);
;

/* ==== object-art-phase3-0-f/art/reach.js ==== */
/* 選ぶための形（Phase 3.0-F）。3.0-E の A.touch は変えず、足りなかった情報を別の関数で返す。
   A.reach(kind, seed, o, place) … place を渡すと舞台の座標、省くと素材の座標
     outline … 輪郭（いちばん大きな一続き）      parts … 離れた部分の輪郭（転がったカボチャ、凧の尾など）
     holes   … すき間。はしごの段の間、いすの脚の間、かごの取っ手の下など。指より小さい穴は入れない
     clear   … 硝子ごしに奥が見える範囲          simple … 点を減らした輪郭（遠くの物・多数の比較用）
     box     … 描いた範囲   ground … 接地点＝大きさを変える中心   hit … 魔法が命中する点   hold … 手や体がふれる点
     fill    … 外接する四角のうち、実際に絵がある割合（.6 より小さい物は、四角で選ぶと誤りやすい）
   A.body(kind, seed, o) … 本体だけの画素の面。画素で選ぶ方式（3.2.1）にはこちらを渡す
   A.reaching(形, x, y, 指の太さ) … solid / clear / hole / near / null
   すき間と硝子は「奥に別の物があれば奥、なければこの物」と扱う。選ぶ順番の決定は共通基盤の担当 */
(A => {
  'use strict';
  const K = A.kinds, { max, min, hypot, ceil, abs, round, sqrt } = Math, Q = 1.5, GAP = 36; // GAP … すき間として残す最小の面積（素材の座標）。6×6より小さい穴は、指でも矢印でもねらえない
  // 命中点。言葉は素材の接続点の名前、数は素材の座標。無い種類は絵の重心。どれも、いちばん近い「絵のある所」へ寄せる
  const HIT = { pole: [0, -128], well: [-4, -52], teacup: [-1, -24], rlamp: 'light', candle: 'wick', bowl: 'center', dict: 'center', flowerbed: 'soil', dragonbone: 'back' };
  const D8 = [[1, 0], [1, 1], [0, 1], [-1, 1], [-1, 0], [-1, -1], [0, -1], [1, -1]];
  const thin = (p, e) => { if (p.length < 3) return p; const a = p[0], z = p[p.length - 1], l = hypot(z[0] - a[0], z[1] - a[1]); let m = 0, at = 0; for (let i = 1; i < p.length - 1; i++) { const r = p[i], v = l ? abs((z[0] - a[0]) * (a[1] - r[1]) - (a[0] - r[0]) * (z[1] - a[1])) / l : hypot(r[0] - a[0], r[1] - a[1]); if (v > m) { m = v; at = i; } } return m > e ? [...thin(p.slice(0, at + 1), e).slice(0, -1), ...thin(p.slice(at), e)] : [a, z]; };
  const walk = (on, x0, y0) => { const path = []; let x = x0, y = y0, dir = 0, first = -1; for (let i = 0; i < 12000; i++) { let k = 0, n = 0; for (; k < 8; k++) { n = (dir + 6 + k) % 8; if (on(x + D8[n][0], y + D8[n][1])) break; } if (k === 8) { path.push([x, y]); break; } if (x === x0 && y === y0) { if (first < 0) first = n; else if (first === n) break; } /* 細い輪のつけ根は2回通る。同じ向きで戻ったときだけ終わる */ path.push([x, y]); x += D8[n][0]; y += D8[n][1]; dir = n; } return path; };
  // 面を塗り分ける。want(i) が真の画素を、上下左右のつながりで組にする
  const islands = (w, h, want) => { const mark = new Int32Array(w * h), list = [null], st = []; for (let s = 0; s < w * h; s++) { if (mark[s] || !want(s)) continue; const id = list.length, q = { id, n: 0, x: s % w, y: s / w | 0, edge: false, sx: 0, sy: 0 }; mark[s] = id; st.push(s); while (st.length) { const i = st.pop(), X = i % w, Y = (i - X) / w; q.n++; q.sx += X; q.sy += Y; if (!X || !Y || X === w - 1 || Y === h - 1) q.edge = true; if (X && !mark[i - 1] && want(i - 1)) { mark[i - 1] = id; st.push(i - 1); } if (X < w - 1 && !mark[i + 1] && want(i + 1)) { mark[i + 1] = id; st.push(i + 1); } if (Y && !mark[i - w] && want(i - w)) { mark[i - w] = id; st.push(i - w); } if (Y < h - 1 && !mark[i + w] && want(i + w)) { mark[i + w] = id; st.push(i + w); } } list.push(q); } return { mark, list }; };

  /* 本体だけの面。足もとの影・薄い氷・草の先は半透明なので外し、骨の翼の膜や硝子の縁は残す。
     地面の近く(y > -7)だけ、ほぼ不透明な所に限る。湯気・炎・光は live と glow が描くので、もともと入らない */
  const surface = (kind, seed, o, q, P) => {
    const T = K[kind], G = T.shape(seed, o), b = T.reach && o.up ? T.reach : T.box(G, o), w = ceil((b.x1 - b.x0 + P * 2) * q), h = ceil((b.y1 - b.y0 + P * 2) * q), cv = document.createElement('canvas'); cv.width = w; cv.height = h; const c = cv.getContext('2d', { willReadFrequently: true }), opt = { ...o, t: 0, since: 3, calm: true, shadow: false, cache: false }, fit = () => c.setTransform(q, 0, 0, q, (P - b.x0) * q, (P - b.y0) * q);
    fit(); c.save(); T.draw(c, G, opt); c.restore(); const d = c.getImageData(0, 0, w, h).data, ink = new Uint8Array(w * h), low = (P - b.y0 - 7) * q;
    const cut = (up, down) => { let n = 0; for (let y = 0, i = 0; y < h; y++) { const v = y > low && !o.up ? down : up; for (let x = 0; x < w; x++, i++) n += ink[i] = d[i * 4 + 3] > v ? 1 : 0; } return n; };
    const all = cut(61, 61); let area = cut(61, 245); if (area < all * .5) area = cut(61, 61); if (!area) area = cut(12, 12); // 影だけの姿は、薄い所まで含める
    return { T, G, b, w, h, cv, c, fit, ink, area, opt };
  };

  function trace(kind, seed, o) {
    const P = 8, { T, G, b, w, h, cv, c, fit, ink, area, opt } = surface(kind, seed, { ...o, lod: 1 }, Q, P), clear = T.clear ? T.clear(G, opt) : [], an = T.anchors ? T.anchors(G, opt) : {};
    if (clear.length > 2) { c.setTransform(1, 0, 0, 1, 0, 0); c.clearRect(0, 0, w, h); fit(); c.beginPath(); clear.forEach(([x, y], i) => i ? c.lineTo(x, y) : c.moveTo(x, y)); c.closePath(); c.fill(); const g = c.getImageData(0, 0, w, h).data; for (let i = 0; i < w * h; i++) if (g[i * 4 + 3] > 128) ink[i] = 1; } cv.width = 0;
    const back = ([X, Y]) => [round((X + .5) / Q + b.x0 - P), round((Y + .5) / Q + b.y0 - P)], solid = islands(w, h, i => ink[i]), order = solid.list.slice(1).sort((a, z) => z.n - a.n), ring = (mark, s, e) => thin(walk((x, y) => x >= 0 && y >= 0 && x < w && y < h && mark[y * w + x] === s.id, s.x, s.y), e).slice(0, -1).map(back), main = order[0], U = Q * Q;
    const empty = islands(w, h, i => !ink[i]), holes = empty.list.slice(1).filter(s => !s.edge && s.n / U >= GAP).sort((a, z) => z.n - a.n).slice(0, 16).map(s => ring(empty.mark, s, 1.2)), parts = order.slice(1).filter(s => s.n / U >= 24).slice(0, 8).map(s => ring(solid.mark, s, 1.6));
    let x0 = w, x1 = 0, y0 = h, y1 = 0; for (let i = 0; i < w * h; i++) if (ink[i]) { const x = i % w, y = (i - x) / w; x0 = min(x0, x); x1 = max(x1, x); y0 = min(y0, y); y1 = max(y1, y); }
    const want = HIT[kind], aim = Array.isArray(want) ? want : an[want], tx = aim ? (aim[0] - b.x0 + P) * Q : main.sx / main.n, ty = aim ? (aim[1] - b.y0 + P) * Q : main.sy / main.n; let best = 1e9, spot = [tx, ty]; for (let i = 0; i < w * h; i++) if (solid.mark[i]) { const x = i % w, y = (i - x) / w, m = hypot(x - tx, y - ty); if (m < best) { best = m; spot = [x, y]; } } const hit = back(spot);
    const line = walk((x, y) => x >= 0 && y >= 0 && x < w && y < h && solid.mark[y * w + x] === main.id, main.x, main.y), l = back([x0, y0]), box = { x: l[0], y: l[1], w: round((x1 - x0) / Q), h: round((y1 - y0) / Q) }, C = A.CONTACT && A.CONTACT[kind];
    return { outline: thin(line, 1.5).slice(0, -1).map(back), simple: thin(line, 6).slice(0, -1).map(back), parts, holes, clear, box, ground: [0, 0], hit, hold: C ? Object.fromEntries(C.map(k => [k.part, k.at])) : {}, area: round(area / U), fill: +(area / U / (box.w * box.h || 1)).toFixed(2), slim: T.slim || 0 };
  }
  const made = new Map(), keyOf = (kind, seed, o) => [kind, seed, o.state || 'normal', o.form || '', o.up ? 1 : 0].join('|');
  // dark と small は形を変えないので、鍵から外す
  const clean = o => { const form = String(o.form || '').split('+').filter(k => k && k !== 'dark' && k !== 'small').join('+') || undefined; return { ...o, form }; };
  A.reach = (kind, seed = 1, o = {}, p) => {
    const q0 = clean(o), key = keyOf(kind, seed, q0); let q = made.get(key); if (!q) { if (made.size > 200) made.delete(made.keys().next().value); made.set(key, q = trace(kind, seed, q0)); } if (!p) return q; const go = v => A.toStage(kind, v, p), all = l => l.map(go);
    return { ...q, outline: all(q.outline), simple: all(q.simple), parts: q.parts.map(all), holes: q.holes.map(all), clear: all(q.clear), ground: [p.x, p.y], hit: go(q.hit), hold: Object.fromEntries(Object.entries(q.hold).map(([n, v]) => [n, go(v)])), k: p.k || 1 };
  };
  /* 選択用の面。3.2.1 の picking.js の mask() と同じ形 {x, y, w, h, scale, alpha} で返す（alpha は 0 か 255）
     glass:false で硝子の中を抜く。空の器や、奥の物を先に選ばせたい場面で使う */
  A.body = (kind, seed = 1, o = {}, { scale = 2, glass = true } = {}) => {
    const q = clean(o), P = 3, { T, G, b, w, h, cv, c, fit, ink, opt } = surface(kind, seed, q, scale, P), inner = T.clear ? T.clear(G, opt) : []; if (inner.length > 2) { c.setTransform(1, 0, 0, 1, 0, 0); c.clearRect(0, 0, w, h); fit(); c.beginPath(); inner.forEach(([x, y], i) => i ? c.lineTo(x, y) : c.moveTo(x, y)); c.closePath(); c.fill(); const g = c.getImageData(0, 0, w, h).data; for (let i = 0; i < w * h; i++) if (g[i * 4 + 3] > 128) ink[i] = glass ? 1 : 0; } cv.width = 0;
    return { x: b.x0 - P, y: b.y0 - P, w, h, scale, alpha: ink.map(v => v * 255) };
  };
  A.reach.HIT = HIT; A.reach.clear = () => made.clear(); A.reach.key = (kind, seed, o) => keyOf(kind, seed, clean(o)); Object.defineProperty(A.reach, 'size', { get: () => made.size });
  A.reach.bytes = () => [...made.values()].reduce((n, q) => n + 4 * (q.outline.length + q.simple.length + q.clear.length + q.holes.reduce((m, k) => m + k.length, 0) + q.parts.reduce((m, k) => m + k.length, 0)), 0); // 1点を整数2つ(4バイト)で持つとき

  const within = (q, x, y) => { let on = false; for (let i = 0, j = q.length - 1; i < q.length; j = i++) if ((q[i][1] > y) !== (q[j][1] > y) && x < (q[j][0] - q[i][0]) * (y - q[i][1]) / (q[j][1] - q[i][1]) + q[i][0]) on = !on; return on; };
  const away = (q, x, y) => { let m = 1e9; for (let i = 0, j = q.length - 1; i < q.length; j = i++) { const [ax, ay] = q[j], dx = q[i][0] - ax, dy = q[i][1] - ay, u = max(0, min(1, ((x - ax) * dx + (y - ay) * dy) / (dx * dx + dy * dy || 1))); m = min(m, hypot(x - ax - dx * u, y - ay - dy * u)); } return m; };
  A.reaching = (q, x, y, finger = 14) => {
    if (within(q.outline, x, y)) { if (q.holes.some(h => within(h, x, y))) return { how: 'hole', gap: 0 }; return { how: q.clear.length > 2 && within(q.clear, x, y) ? 'clear' : 'solid', gap: 0 }; }
    if (q.parts.some(p => within(p, x, y))) return { how: 'solid', gap: 0 }; const pad = max(finger, (q.slim || 0) * (q.k || 1) * .25); let d = away(q.outline, x, y); for (const p of q.parts) d = min(d, away(p, x, y)); return d <= pad ? { how: 'near', gap: d } : null;
  };
  /* 推奨する選び方。shapes は手前から順に並べた A.reach の結果。戻り値は番号（-1 なら無し）
     1 見えている所に当たった、いちばん手前の物  2 すき間・硝子ごしの物（奥に何も無かったとき）  3 指の範囲でいちばん近い輪郭 */
  A.reach.pick = (shapes, x, y, finger = 14) => { let through = -1, near = -1, gap = 1e9; for (let i = 0; i < shapes.length; i++) { const r = A.reaching(shapes[i], x, y, finger); if (!r) continue; if (r.how === 'solid') return i; if (r.how === 'near') { if (r.gap < gap) { gap = r.gap; near = i; } } else if (through < 0) through = i; } return through >= 0 ? through : near; };
  void sqrt;
})(ObjectArt);
;

/* ==== object-art-phase3-0-g/art/join.js ==== */
/* 単位1の3種を、3.0-F の共通の仕組みへつなぐ（Phase 3.0-G）。3.0-F の art/ を全部読んだ、いちばん最後に読み込む。
   3つの素材の本体（roofkite・oldlamp・pumpkin）は、3.0-F の studio.js より前に読む。そうすると、
   凍結・水ぬれ・発光・石化・夜・小さい表示の仕上げが、ほかの28種と同じ関数でかかる。
   ここで足すのは、材質と氷の位置、割れ方、状態の対応、縮尺、台帳だけ。3.0-F のファイルは書き換えない。 */
(A => {
  'use strict';
  const K = A.kinds, M = A.matter, B = A.broken, F = A.frost, C = A.craft.CHIP, { at, line: rule, shape: patch, el } = M, { fill, stroke, alpha } = A, HANG = A.parts.roofkite;

  // ---- 状態の対応 ---- 凧とランプは 3.0-E の表がそのまま使える
  const T = A.TAKES, own = n => T.kite.skins.find(r => r[0] === n);
  T.pumpkin = { skins: [own('pale'), ['stone', s => s.stone, ['stone', 'flower']], ['burnt', s => s.burnt, ['burnt', 'flower']], own('ice'), ['bloom', s => s.flower, ['flower']], own('warm'), own('wet')], add: [['bloom', s => s.flower && !s.burnt && (s.stone || s.ice), ['flower']], ...T.kite.add] };

  // ---- 凍結 ----
  F.MAT.fruit = { name: '実', soul: .6, needle: 4.2, band: 1.6, note: '皮の色と溝を残し、房の肩とへたに霜' };
  const S0 = (mat, ice, glint, foot) => ({ mat, ice, glint, foot });
  F.SPEC.pumpkin = S0('fruit', [[-58, 4, 14, -.3], [55, 6, 10, .3]], [[-33, -50, 15], [27, -40, 10]], 72);
  F.SPEC.roofkite = S0('paper', [], [[-10, -60, 12]], 0); F.SPEC.oldlamp = { ...F.SPEC.rlamp, ice: [[-17, 3, 8, -.34], [15, 4, 6, .3]] };

  // ---- 割れ ----
  Object.assign(B.CORE, { flesh: ['#a8431f', '#dd7426', '#ffb04a', '#ffd584', '#fff0bf'] });
  const seed = (g, x, y, r, ink, col) => { g.save(); g.translate(x, y); g.rotate(r); el(g, 0, 0, 3.1, 1.9, col, ink, 1); g.restore(); };
  // カボチャ：前の房が割れて、厚い果肉と種の入った空洞が見える
  C.pumpkin = { core: 'flesh', plain: 1, thin: 5.4, hole: [[21, -61], [29, -53], [36, -56], [49, -43], [45, -34], [52, -23], [42, -17], [34, -9], [28, -19], [18, -16], [21, -28], [11, -37], [18, -47]], lip: 11, shard: 'pumpkin',
    inner: (g, S, ink) => { g.fillStyle = S.stone ? '#3d3850' : S.burnt ? '#1a1016' : '#5a1f1c'; g.fillRect(-10, -96, 70, 90); if (S.stone || S.burnt) return; const p = S('flesh'); [[17, -47, 29, -45, 34, -56, 1.8], [16, -35, 30, -39, 48, -43, 2.6], [18, -22, 33, -33, 47, -30, 1.7], [28, -17, 38, -22, 50, -21, 2.2]].forEach(q => { g.strokeStyle = at(p, 1.5); g.lineWidth = q[6]; g.lineCap = 'round'; g.beginPath(); g.moveTo(q[0], q[1]); g.quadraticCurveTo(q[2], q[3], q[4], q[5]); g.stroke(); }); [[26, -48, .5], [36, -45, -.3], [25, -34, 1.1], [36, -34, .2], [30, -25, -.7], [41, -26, .8]].forEach(([x, y, r]) => seed(g, x, y, r, ink, S.ice ? '#e2f4f8' : '#fdeebc')); },
    after: (g, S, ink, core, o) => { [[[11, -37], [6, -34], [4, -26]], [[21, -61], [18, -68], [20, -74]], [[34, -9], [31, -3]], [[49, -43], [54, -47]]].forEach(q => { rule(g, q, ink, 1.5); rule(g, q.map(([x, y]) => [x + .9, y + .5]), alpha(at(S('pumpkin'), 4.6), .7), .6); }); if (o.up || S.stone || S.burnt) return; [[8, 8, .3], [44, 12, -.5], [26, 13, .9], [-14, 11, .1]].forEach(([x, y, r]) => seed(g, x, y, r, ink, '#fdeebc')); }, shards: [[36, 6, 9.5], [56, 9, 6], [18, 9, 5.2]] };
  // ランプ：硝子が一枚抜けた姿は、灯りの見え方と切り離せないので、素材（oldlamp.js の smash）が描く
  // 凧：3.0-F の凧と同じ破れ方を、引っかかった向きへ写す
  const K0 = C.kite, snag = o => HANG.snagged(o);
  C.roofkite = { ...K0, map: (o, q) => snag(o) ? q.map(HANG.put) : K0.map(o, q), after: (g, S, ink, core, o) => { if (!snag(o)) return K0.after(g, S, ink, core, o); const p = patch([[11, 27], [17, 25], [22, 31], [15, 38]].map(HANG.put)); stroke(g, p, ink, 1.6); fill(g, p, at(S('sun'), 2.2)); } };

  // ---- 石化の明るさ ---- 凧は紙、ランプは硝子として扱う。判定の表は 3.0-F の中にあるので、同じ材質の名前で呼ぶ
  const petrify = A.light.petrify, LIKE = { roofkite: 'kite', oldlamp: 'rlamp' }; A.light.petrify = (S, p, kind, G, o) => petrify(S, p, LIKE[kind] || kind, G, o);

  /* 引っかかった凧は、地面に立っていない。足もとの氷や接地の処理を省くため、共通の仕上げへは「浮いた物」として渡す。
     form に land を渡すと、3.0-E の凧と同じ、地面に降りた姿になる */
  const hung = K.roofkite, words = s => String(s || '').split('+').filter(Boolean);
  K.roofkite = { ...hung, draw: (c, G, o = {}) => { const f = words(o.form); return o.up || f.includes('land') ? hung.draw(c, G, o) : hung.draw(c, G, { ...o, up: true, form: [...f, 'snag'].join('+') }); } };

  // ---- 縮尺・ふれる所・台帳 ----
  const fit = k => +A.fit(k, 274).toFixed(3), P = (part, at0, body, use) => ({ part, at: at0, body, use, by: 'pose' });
  Object.assign(A.SCALE, { roofkite: { k: fit('roofkite'), src: '3.0-E（A.fit）', why: '村の凧と同じ大きさ' }, oldlamp: { k: fit('oldlamp'), src: '3.0-E（A.fit）', why: '読書ランプと同じ大きさ' }, pumpkin: { k: 1, src: '3.0-G', why: '登録寸法のまま。子どもが両腕をまわしても届かない幅で、てっぺんは大人のひざ上。幅は荷車のカボチャの3倍以上' } });
  Object.assign(A.CONTACT, { roofkite: [P('横の骨（下ろしたあと）', [27, -47], [.2, .27], '両手で持つ')], oldlamp: [P('つり輪', [0, -77], [.38, .46], '提げる')], pumpkin: [P('てっぺん', [0, -84], [.27, .36], '手をのせる・腰かける')] });
  const DONE = { roofkite: '凧の部品。軒に引っかかった姿勢と、しょんぼりした顔だけ専用', oldlamp: '読書ランプの部品。切れた鎖・すす・ほこり・緑青を足した', pumpkin: '形は専用。荷車のカボチャと色の帯を共用。顔は彫らない' };
  A.LEDGER.forEach(q => { if (DONE[q.id]) Object.assign(q, { work: 'done', note: DONE[q.id], base: q.id === 'pumpkin' ? 'pumpkin' : q.base }); });
  A.UNIT1 = Object.keys(DONE); A.releaseG = '3.0-G';
})(ObjectArt);
;

/* ==== object-art-phase3-0-h/art/link.js ==== */
/* 今回の素材を、3.0-F の共通の仕上げへつなぐ（Phase 3.0-H）。3.0-G の join.js のあと、いちばん最後に読む。
   状態の対応・材質と霜・割れ方・縮尺・ふれる所・命中点・台帳だけを足す。これまでの32件の表は書き換えない。 */
(A => {
  'use strict';
  const K = A.kinds, T = A.TAKES, F = A.frost, C = A.craft.CHIP, N = A.craft.SNAP, B = A.broken, M = A.matter, { at, line: rule, shape: patch, el } = M, { fill, stroke, alpha } = A;
  const own = n => T.kite.skins.find(r => r[0] === n), [PALE, STONE, BURNT, ICE, WARM, WET] = ['pale', 'stone', 'burnt', 'ice', 'warm', 'wet'].map(own), PLAIN = [PALE, STONE, BURNT, ICE, WARM, WET], AWAKE = ['awake', s => s.born, ['born']];
  const LINK = A.LINK = { PLAIN, AWAKE, own, skins: (list, add = []) => ({ skins: list, add: [...add, AWAKE] }) }, TK = (k, list, add) => { T[k] = LINK.skins(list, add); };

  // ===== 単位2 =====
  TK('box', PLAIN, [['open', (s, e) => e.open, []]]); ['easel', 'nameplate', 'scroll', 'feather'].forEach(k => TK(k, PLAIN));
  TK('torch', [PALE, STONE, BURNT, ICE, WET], [['lit', s => s.fire, ['fire']], ['big', s => s.fire === 2, []], ['blaze', s => s.fire > 2, []]]);
  const S0 = (mat, ice, glint, foot, extra, bloom) => ({ mat, ice, glint, foot, extra, bloom });
  Object.assign(F.SPEC, {
    box: S0('wood', [[-38, 4, 10, -.32], [38, 6, 8, .3]], [[-22, -44, 12], [22, -16, 8]], 48), easel: S0('paper', [[-28, 3, 8, -.3], [29, 4, 7, .3]], [[-18, -72, 15]], 34), nameplate: S0('wood', [[-30, 2, 7.5, -.34], [31, 3, 6.5, .32]], [[-14, -36, 9]], 38),
    scroll: S0('paper', [[-34, 3, 7, -.36], [34, 4, 6, .34]], [[6, -12, 10]], 40), feather: S0('glass', [[-13, 3, 6, -.36], [13, 4, 5, .32]], [[15, -58, 10]], 20), torch: S0('metal', [], [[-5, -30, 8]], 0)
  });
  Object.assign(N, {
    easel: { line: [[-60, -17], [-26, -14], [-20, -18], [0, -13], [16, -17], [27, -12], [60, -15]], move: [6, 3, 7, -24, -16], bones: [[[-27, -15], [-21, -17]], [[23.5, -14], [28.5, -13]]], l: 6, chips: 1 }
  });
  Object.assign(C, {
    nameplate: { core: 'wood', plain: 1, thin: 1.1, hole: [[4, -46], [9, -36], [5, -31], [10, -26], [6, -20], [12, -17], [15, -22], [13, -28], [18, -33], [15, -40], [18, -48]], inner: (g, S) => { g.fillStyle = '#23151f'; g.fillRect(0, -50, 24, 40); g.fillStyle = at(S('oak'), 1); g.fillRect(0, -24, 24, 6); }, after: (g, S, ink, core, o) => { if (o.up) return; const p = patch([[20, 5], [36, 1.6], [37, 4.8], [31, 6], [33, 8], [21, 9]]); stroke(g, p, ink, 1.6); fill(g, p, at(S('oak'), 3)); rule(g, [[21, 5.4], [35, 2.4]], at(core, 4), .8); }, shards: [] },
    scroll: { core: 'paper', plain: 1, thin: .9, lip: 9, hole: [[1, -34], [5, -21], [1.6, -17], [7, -12.4], [4.4, -8.4], [9.6, -3.6], [10.4, -9.4], [14.6, -12.6], [11.4, -17.6], [19, -34]], shards: [], scraps: [[-6, 9, 9, 3], [36, 8, 7, -2], [10, 11, 6, 2]] },
    feather: { core: 'china', plain: 1, lip: 7, hole: [[16, -13], [8, -15.4], [5, -10], [8.6, -6], [4, -2], [8, 1], [6, 4], [16, 4]], inner: (g, S) => { g.fillStyle = S.stone ? '#3d3850' : '#160d2c'; g.fillRect(0, -20, 20, 26); }, after: (g, S, ink, core, o) => { if (o.up) return; const k = S.stone ? '#5d586e' : S.ice ? '#5b7fc0' : '#24153f'; el(g, 17, 4.4, 9, 2.6, k); el(g, 25, 6, 4.4, 1.5, k); el(g, 15, 3.7, 4, .8, alpha('#b7a4e0', .6)); }, shard: 'plum', shards: [[20, 6, 3.6], [-17, 5, 2.6]] }
  });

  // ===== 単位3 =====
  TK('soup', [PALE, ['stone', s => s.stone, ['stone', 'wet']], ICE, ['boil', s => s.fire && s.wet, ['fire', 'wet']], ['empty', s => !s.wet, []], ['normal', s => s.wet, ['wet']]]); TK('roast', PLAIN);
  // ふくらみは大きさの段で決まる。火の上では、大きさによらず焼けた姿
  TK('dough', [PALE, STONE, BURNT, ICE, ['baked', s => s.fire, []], WET], [['proud', (s, e) => e.grown > 1 && !s.fire && !s.burnt, []], ['risen', (s, e) => e.grown === 1 && !s.fire && !s.burnt, []]]);
  Object.assign(F.SPEC, { soup: S0('metal', [[-31, 3, 7.5, -.34], [31, 4, 6.5, .32]], [[-20, -20, 11]], 38), roast: S0('clay', [[-43, 1, 7, -.36], [42, 2, 6, .34]], [[-24, -30, 11]], 44), dough: S0('paper', [[-37, 3, 7, -.36], [36, 4, 6, .34]], [[-14, -14, 8]], 40) });

  // ===== 単位4 ===== 花は、石になっても凍っても形として残す。育った分の葉と芽は grown
  const PLANT = [PALE, ['stone', s => s.stone, ['stone']], BURNT, ICE, WARM, ['wet', s => s.wet, []]], GROW = [['bloom', s => s.flower && !s.burnt, ['flower']], ['grown', (s, e) => e.grown > 0 && !s.burnt, []], ['fresh', s => s.wet && (s.stone || s.fire), []]]; LINK.PLANT = PLANT; LINK.GROW = GROW;
  ['sunflower', 'tulip', 'fern'].forEach(k => TK(k, PLANT, GROW)); TK('cactus', PLANT.slice(0, 5), [...GROW.slice(0, 2), ['plump', s => s.wet && !s.burnt, ['wet']]]); // 本編では、はじめから水をためている
  Object.assign(F.SPEC, { sunflower: S0('clay', [[-24, 4, 9, -.34], [25, 5, 7.5, .3]], [[-15, -28, 10]], 32, null, -40), tulip: S0('clay', [[-26, 4, 8, -.34], [27, 5, 7, .3]], [[-18, -18, 9]], 34, null, -28), fern: S0('clay', [[-22, 4, 8.5, -.34], [23, 5, 7, .3]], [[-14, -28, 10]], 31, null, -38), cactus: S0('clay', [[-21, 4, 8, -.34], [22, 5, 7, .3]], [[-9, -66, 11]], 29, null, -31) });
  // 鉢の割れ：右の肩が欠けて、土がこぼれる
  const chipPot = (r, h) => { const X = x => x * r, Y = y => -h * y - 2.5; return { core: 'clay', plain: 1, lip: 7, hole: [[.2, 1.12], [.3, .86], [.44, .74], [.4, .56], [.62, .44], [.78, .58], [.92, .5], [1.3, .62], [1.3, 1.12]].map(([x, y]) => [X(x), Y(y)]), inner: (g, S) => { g.fillStyle = at(S('clay'), .3); g.fillRect(0, Y(1.2), r * 1.4, h * 1.2); el(g, X(.42), Y(.72), r * .8, h * .22, at(S('soil'), 2)); el(g, X(.5), Y(.84), r * .46, h * .1, at(S('soil'), 3.2)); }, after: (g, S, ink, core, o) => { if (o.up) return; el(g, X(.98), 3, r * .42, 2.6, at(S('soil'), 1.4)); el(g, X(.92), 1.6, r * .3, 2, at(S('soil'), 2.4)); }, shards: [[r * 1.18, 6, r * .2], [r * 1.42, 9, r * .12], [-r * .9, 9, r * .1]] }; };
  Object.assign(C, { sunflower: chipPot(26, 37), tulip: chipPot(29, 25), fern: chipPot(25, 36), cactus: chipPot(22.5, 29) });

  // ===== 単位5 =====
  ['anvil', 'can', 'brooch', 'duck'].forEach(k => TK(k, PLAIN)); TK('sack', PLAIN, [['sprout', s => (s.wet || s.plant) && !s.burnt && !s.stone, ['vine']], ['bloom', s => s.flower && !s.burnt, ['flower']]]); TK('musicbox', PLAIN, [['spin', s => s.move, []]]);
  Object.assign(F.SPEC, { anvil: S0('metal', [[-32, 3, 9, -.34], [30, 5, 7, .3]], [[-6, -42, 12], [18, -30, 8]], 40), can: S0('metal', [[-23, 3, 7.5, -.34], [23, 4, 6.5, .32]], [[-14, -28, 11]], 30), sack: S0('paper', [[-30, 4, 9, -.34], [31, 5, 7, .3]], [[-18, -28, 10]], 36), musicbox: S0('wood', [[-28, 3, 8, -.34], [30, 4, 6.5, .32]], [[-14, -12, 7], [10, -42, 8]], 34), brooch: S0('metal', [[-19, 4, 7, -.34], [20, 4, 6, .32]], [[-10, -40, 12]], 26), duck: S0('wood', [[-22, 5, 7, -.34], [24, 6, 5.5, .32]], [[-14, -18, 7]], 30) });

  // ===== 単位6・7 =====
  // もとから石の物。tera の旗は「もとの材質」なので、石化の姿にはせず、旗だけを引き受ける
  const NATIVE = ['native', s => s.stone, ['stone']]; ['gravestone', 'pillar'].forEach(k => TK(k, [PALE, BURNT, ICE, WARM, WET], [NATIVE, ['bloom', s => s.flower && !s.burnt, ['flower', 'vine']]]));
  const LUMI = ['lumi', s => s.light, ['light']]; TK('mushroom', PLANT, [LUMI, ...GROW]); TK('mushring', PLANT, [LUMI, ...GROW]);
  TK('bigkabu', PLANT, GROW); TK('hedge', PLANT, [...GROW.slice(0, 2), ['soft', s => s.soft && !s.stone, []]]); TK('bigtree', PLANT, GROW.slice(0, 1));
  Object.assign(F.SPEC, { gravestone: S0('stone', [[-32, 5, 11, -.32], [34, 6, 8.5, .3]], [[-18, -56, 15]], 42), pillar: S0('stone', [[-32, 5, 13, -.32], [33, 7, 10, .3]], [[-10, -140, 20], [6, -50, 14]], 42), bigkabu: S0('plant', [[-78, 8, 15, -.32], [76, 9, 12, .3]], [[-40, -66, 20]], 88), mushroom: S0('plant', [[-34, 6, 9, -.34], [35, 7, 7.5, .3]], [[-12, -56, 10]], 40), mushring: S0('plant', [[-84, 4, 9, -.34], [85, 5, 8, .3], [2, 22, 7, .1]], [], 0), hedge: S0('plant', [[-122, 8, 15, -.32], [120, 9, 13, .3], [-34, 13, 10, -.1]], [], 128), bigtree: S0('bark', [[-98, 10, 16, -.32], [99, 11, 13, .3], [-14, 19, 11, .05]], [[-18, -112, 20]], 104) });

  // ===== 命中点・石化の明るさ =====
  const HIT = { box: [0, -26], easel: 'picture', nameplate: 'center', scroll: 'center', feather: [2, -8], torch: [0, -48], soup: [0, -26], roast: [-4, -22], dough: [0, -14], sunflower: [0, -84], tulip: [0, -58], fern: [0, -56], cactus: 'face', anvil: [8, -32], can: [0, -20], sack: [0, -22], musicbox: [0, -12], brooch: 'center', duck: [-2, -16], gravestone: 'words', pillar: 'plate', bigkabu: 'face', mushroom: 'cap', mushring: [2, -12], hedge: [-12, -74], bigtree: 'trunk' }; A.HIT_H = HIT;
  Object.assign(A.reach.HIT || {}, HIT);
  const LIKE = LINK.LIKE = {}, petrify = A.light.petrify; A.light.petrify = (S, p, kind, G, o) => { const was = K[LIKE[kind]]; if (!was) return petrify(S, p, kind, G, o); const size = K[kind].size, keep = was.size; was.size = size; try { petrify(S, p, LIKE[kind], G, o); } finally { was.size = keep; } };

  /* 先に作っておく。list は [[種類, 番号, paint に渡すのと同じ指定], …]、k は実際に描くときの倍率（画面の倍率×素材の倍率）。
     1回の呼び出しで作る絵は1枚まで。まだ残りがあれば true。重い物（いばら・古木）の次の姿を、詠唱のあいだに用意するために使う */
  let desk = null;
  A.warm = (list, k = 1.2) => { desk = desk || Object.assign(document.createElement('canvas'), { width: 1, height: 1 }).getContext('2d'); for (const [i, [kind, seed, o]] of list.entries()) { const { misses, direct } = A.bank.meter; desk.setTransform(k, 0, 0, k, -9999, -9999); A.paint(desk, kind, seed, { ...o, cache: true }); if (A.bank.meter.direct > direct) return false; if (A.bank.meter.misses > misses) return i < list.length - 1; } return false; };
  void B;
})(ObjectArt);
;

/* ==== object-art-phase3-0-h/art/tables.js ==== */
/* 26件の縮尺・ふれる所・置き場所・台帳（Phase 3.0-H）。資料の表も検査も、ここの値から作る。link.js のあとに読む。
   倍率 k は、本編の人物（フィンの背丈 274）を基準にした値。人物の大きさが変わったら A.scaleOf(種類, 背丈) を使う */
(A => {
  'use strict';
  const P = (part, at, body, use, o) => ({ part, at, body, use, by: 'pose', ...o }), KEY = [];
  /* [種類, 倍率, 持つときの倍率, 理由, ふれる所…] */
  const T = [
    ['box', 1.34, 0, '木箱と同じ倍率。ふたはひざの高さで、ひざをついて開けられる', P('ふた', [-7, -47], [.2, .28], 'ひざをついて開ける'), P('横の取っ手', [31, -14.5], [.05, .12], '両手で持ち上げる')],
    ['easel', 1.66, 0, '絵の中心が手の高さ、いちばん上が肩。立っても、腰かけても描ける', P('絵の中心', [0, -66], [.36, .46], '立って筆をあてる'), P('いちばん上', [0, -110], [.6, .72], '手をかけて運ぶ')],
    ['nameplate', 1.2, 0, '一枚の幅が、開いた両手くらい。束ごと抱えられる', P('ひもの結び目', [0, -44], [.15, .24], 'かがんで持ち上げる')],
    ['scroll', 1, .8, '床や机では、魔法の対象として見える大きさ', P('開いた幅', [30, -12], [.18, .26], '両手で開いて持つ', { held: 1, span: 76 })],
    ['feather', 1, .62, 'びんごと置いたときに見える大きさ。手に持つときは、びんから抜いた長さで合わせる', P('羽の長さ', [2, -29], [.13, .2], '片手で持って書く', { held: 1, span: 74 })],
    ['torch', 1.34, 1.34, '長さが、ひじから手の先まで。壁の高さは背景側の金具に合わせる', P('長さ', [0, -7], [.26, .36], '片手でかかげる', { span: 63 })],
    ['soup', 1, .62, '机の上では、魔法の対象として見える大きさ', P('うつわの幅', [44, -25], [.17, .24], '両手で持つ', { held: 1, span: 88 })],
    ['roast', 1, .8, '机の上では、魔法の対象として見える大きさ', P('皿の幅', [44, -6], [.22, .3], '両手で運ぶ', { held: 1, span: 88 })],
    ['dough', 1, .8, '台の上では、魔法の対象として見える大きさ', P('板の幅', [46, -5], [.2, .28], '両手で運ぶ', { held: 1, span: 84 })],
    ['sunflower', 1, 0, '鉢植え（pot）と同じ倍率。育つと花が腰の高さになる', P('土', [0, -39], [.09, .16], '水をそそぐ')], ['tulip', 1, 0, '鉢植え（pot）と同じ倍率', P('土', [0, -27], [.08, .16], '水をそそぐ')], ['fern', 1, 0, '鉢植え（pot）と同じ倍率', P('土', [0, -38], [.09, .16], '水をそそぐ')], ['cactus', 1, 0, '鉢植え（pot）と同じ倍率。背はひざの上', P('土', [0, -31], [.09, .16], '水をそそぐ（要らない）')],
    ['anvil', 1.34, 0, '打つ面がひざ下。片ひざをついて打つ低い台', P('打つ面', [12, -43], [.17, .26], '片ひざをついて打つ')], ['can', 1, .8, '床では、魔法の対象として見える大きさ', P('上の取っ手', [1, -57], [.17, .28], 'かがんで持ち上げる')], ['sack', 1.2, 0, '口が手の少し下。片腕で抱えられる', P('しばり口', [5, -46], [.16, .26], '口をつかんで持ち上げる')],
    ['musicbox', 1, .62, '床や机では、踊り子の顔が見える大きさ', P('箱の幅', [33, -8], [.12, .18], '両手にのせる', { held: 1, span: 62 })], ['brooch', 1, .3, '落とし物として見つけられる大きさ。胸につけるときは .30', P('幅', [0, -33], [.04, .075], '胸につける', { held: 1, span: 52 })], ['duck', 1, .8, '床では、しっぽの字の跡が見える大きさ', P('長さ', [-6, -22], [.17, .25], '両手で持つ', { held: 1, span: 72 })],
    ['gravestone', 1.34, 0, '字がひざの高さ。しゃがむと正面で読める', P('彫った字', [0, -42], [.17, .3], 'しゃがんで指でなぞる'), P('いちばん上', [2, -86], [.36, .46], '手をのせる')],
    ['pillar', 1.66, 0, 'けずられた板が、腰からひじの高さ。頭は人の背より少し高い', P('名前の板', [0, -88], [.48, .6], '手でさわる')],
    ['bigkabu', 1.34, 0, '胴の上が腰の高さ。段が上がるたびに 1.46 倍になり、二段で見上げる大きさになる', P('胴の上', [0, -99], [.4, .54], '手をのせる'), P('ほお', [-44, -40], [.16, .26], 'なでる')],
    ['mushroom', 1, 0, 'かさがひざ下。鉢植えと同じくらい', P('かさ', [-6, -54.5], [.15, .25], 'かがんでさわる')], ['mushring', 1.34, 0, '輪の内がわに、人が立てる', P('輪の内がわの幅', [0, -10], [.36, .56], 'まん中に立つ', { span: 92 })],
    ['hedge', 1.2, 0, 'いちばん上が肩の高さ。またげず、とげがあるので手もかけられない', P('いちばん上', [0, -155], [.62, .8], '越えられない高さ'), P('小鳥の巣', [45, -84], [.32, .45], 'のぞきこむ')],
    ['bigtree', 1, 0, 'うろの位置を、いま本編にいるフクロウの座標に合わせるため、登録寸法のまま使う。大きくする場合は、フクロウもいっしょに動かす', P('とまり木', [-33, -155], [.5, .66], 'フクロウをのぞきこむ')]
  ];
  T.forEach(([id, k, held, why, ...touch]) => { KEY.push(id); A.SCALE[id] = { k, ...(held ? { held } : {}), src: '3.0-H', why }; A.CONTACT[id] = touch; });
  A.UNITS_H = KEY;

  /* 本編での置き場所（js/places.js を 2026-12-29 に照合）。[場所, x, y, 本編で渡している条件]
     v0.2.0 からは、js/objects.js の座標表が、見た目の接地点だけを背景に合わせて動かしている。ここは動かす前の値 */
  A.WHERE = {
    box: [['forest', 1420, 520, 'いばらの壁のうしろにかくれている']], easel: [['lounge', 1300, 610, '影だけ']], nameplate: [['gorge', 1462, 530, '影だけ']], scroll: [['ruin1', 1130, 620, '']], feather: [], torch: [['ruin1', 320, 300, ''], ['ruin1', 640, 300, ''], ['ruin1', 960, 300, ''], ['ruin1', 1280, 300, '']],
    soup: [['hall', 1529, 477, '']], roast: [['hall', 71, 477, '']], dough: [['town', 1300, 560, '']], sunflower: [['greenhouse', 520, 600, '']], tulip: [['greenhouse', 640, 620, '']], fern: [['greenhouse', 980, 540, '']], cactus: [['greenhouse', 820, 600, '']],
    anvil: [['town', 72, 576, '']], can: [['greenhouse', 900, 620, '']], sack: [['greenhouse', 1080, 610, '']], musicbox: [['lounge', 1180, 600, '進み具合で言葉を失う']], brooch: [['hall', 1120, 600, '影だけ']], duck: [['greenhouse', 1130, 500, '影だけ']],
    gravestone: [['forest', 1330, 610, '影だけ']], pillar: [['gorge', 439, 452, '言葉を失っている'], ['ruin1', 1400, 560, '']], bigkabu: [['greenhouse', 1290, 600, '言葉を失っている。k .72、段は1から']], mushroom: [['forest', 470, 480, ''], ['forest', 640, 470, '']], mushring: [['forest', 560, 620, '言葉を失っている']], hedge: [['forest', 1200, 540, '道をふさぐ']], bigtree: [['forest', 1050, 470, 'k .9']]
  };
  // 本編での個体の名前。種類の名前と違うものだけ。A.WHERE の並び順と同じ
  A.WHERE_ID = { box: ['fbox'], scroll: ['scr'], torch: ['tor1', 'tor2', 'tor3', 'tor4'], pillar: ['gpillar', 'rpil'], mushroom: ['mr1', 'mr2'] };
  /* 大型の物が、背景側で空けておいてほしい範囲と、つながる所。素材の座標（足もとが原点、k=1） */
  A.SPACE = {
    hedge: { keep: { x0: -156, x1: 150, y0: -166, y1: 21 }, join: [[-119, 4], [119, 4], [-135, -33], [135, -51]], front: '壁の前の地面は、幅いっぱい空ける。通れるようになったあと、まん中（x -12、幅 60）を人が通る', back: '左右の端は茎の先と葉だけなので、背景の茂みを x ±118 より外へ重ねると、道いっぱいにつながって見える' },
    bigtree: { keep: { x0: -185, x1: 188, y0: -366, y1: 22 }, join: [[-106, 5], [108, 6], [0, 12]], front: '根の先（x ±108）の手前に、草むらを重ねると地面になじむ', back: '幹のうしろ（x -45〜40、y -160〜0）は見えない。枝葉のうしろは少しすけるので、暗い森の色を置く' },
    bigkabu: { keep: { x0: -88, x1: 90, y0: -174, y1: 16 }, join: [[-84, 6], [86, 6]], front: '盛り土の手前は空ける', back: '段が上がると 1.46 倍ずつ大きくなる。二段分（幅 380、高さ 370）まで、上と左右に大事な絵を置かない' },
    pillar: { keep: { x0: -42, x1: 40, y0: -198, y1: 10 }, join: [[0, -188]], front: '', back: '橋を支える場面では、天板（y -188 × 倍率）を橋の下の線に合わせる' }
  };

  // ---- 台帳 ---- 3.0-F の台帳の「未着手」を、作った結果に置きかえる。誤りも直す
  const NOTE = {
    box: 'ふたの開閉。本編で割れない（noHurt）ので、割れは描けるが起きない', easel: '木の脚三本。絵は、海のむこうの塔だらけの都', nameplate: '台帳の「木の板」どおり。言葉を失う場面は無かったので、影だけ・割れを描いた', scroll: '台帳にあった「開く」は本編に無い。はじめからほどけている', feather: '選べる物としての置き場所は、いまの本編に無い（背景の飾りだけ）。要確認', soup: '沸く・凍る・からになる。湯気の立つ器', roast: '', dough: '四段（ぺたんこ・ふっくら・はちきれそう・焼き上がり）', sunflower: '', tulip: '', fern: '', cactus: 'はじめから水をためている。水をやらなくてよい', torch: '点灯・消灯・ぬれたまま点灯・折れて灯る。四本の個体差', anvil: '', can: '穴から水がこぼれる', sack: 'ぬれると芽が出る', musicbox: 'はじめから回っている。止まる・言葉を失う', brooch: '塔が七本', duck: '', mushroom: '四種の並び方。点灯・消灯', bigkabu: 'しなびた姿・元気な姿・花ざかり', gravestone: '字は彫り込み。割れても字が読める', pillar: '言葉を失うと綿になる。名前はけずられたまま', hedge: '幅・高さ・茎の太さを変えられる', bigtree: '枝の広がり・高さ・根・葉の量を変えられる。フクロウは別の対象', mushring: 'ヒカリダケ七本。輪の中は空いている'
  };
  A.LEDGER.forEach(q => { if (!A.SCALE[q.id] || !KEY.includes(q.id)) return; Object.assign(q, { work: 'done', base: q.id === 'mushring' ? 'mushroom' : q.id, note: NOTE[q.id] || q.note, phase: '3.0-H' }); });
  A.VARIETY = { ...A.VARIETY, mushroom: 4, mushring: 3 }; A.releaseH = '3.0-H';
})(ObjectArt);
;
