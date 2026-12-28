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
