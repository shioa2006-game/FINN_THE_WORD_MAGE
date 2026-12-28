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
