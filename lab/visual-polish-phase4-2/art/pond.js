/* 池（風車の丘）。草地のくぼみに水がたまった、浅い池。
   外から、草の縁 → しめった土 → 石の浅瀬 → 水の順に重なる。水ぎわの石と水底は水があってもなくても同じ所にあり、
   干上がっても、水が戻っても、凍っても、同じ場所だと分かる。ガマの根元は泥の中から立ち上がる。 */
(A => {
  'use strict';
  const V = A.vivid, M = A.matter, { rng, clamp, lerp, mix, alpha, pathOf, fill, stroke, clip, sliver, smooth, TAU } = A, { el, line, shape, at, lin } = M, { sin, cos, PI, max, min, abs, floor, round, hypot } = Math, C = A.frost.COLD;
  // くぼみの縁・水際。左の奥に小さな入り江、右の手前に水の出口
  const RIM = [[-160, -12], [-152, -27], [-128, -40], [-101, -45], [-70, -53], [-32, -56], [6, -53], [44, -57], [85, -52], [118, -43], [148, -33], [165, -17], [163, 0], [147, 13], [122, 19], [93, 27], [56, 30], [18, 28], [-22, 32], [-63, 29], [-97, 25], [-124, 17], [-150, 7]];
  const WET = [[-147, -11], [-139, -23], [-119, -34], [-96, -37], [-67, -45], [-31, -48], [5, -45], [42, -49], [81, -44], [111, -36], [137, -27], [152, -15], [149, -2], [135, 7], [113, 12], [87, 19], [53, 22], [16, 20], [-23, 24], [-61, 21], [-92, 17], [-116, 10], [-138, 3]];
  const REED = [[-143, -14, 74, -4, 1], [-134, -21, 92, 3, 1], [-126, -17, 58, 8, 0], [-150, -7, 52, -9, 0], [146, -19, 66, 6, 1], [139, -26, 82, -3, 1], [153, -11, 48, 10, 0]];
  const PADS = [[-104, -2, 17, .4], [-82, 8, 12, 2.1], [-116, -14, 10, 4], [103, -9, 18, 3.3], [122, -18, 11, 1], [84, 2, 11, 5.2], [38, -37, 11, 2.6]];
  const shapeOf = A.memo(seed => {
    const R = rng(seed, 4501), rim = RIM.map(([x, y]) => [x + R.pm(1.5), y + R.pm(.8)]), wet = WET.map(([x, y]) => [x + R.pm(1.5), y + R.pm(.8)]);
    // ひびわれた底。6角の升目の角をずらした、つなぎ目のそろう泥の板
    const W = 21, H = 8.4, key = (i, j) => { const q = rng(seed * 131 + i * 71 + j * 977, 9); return [q.pm(5), q.pm(1.7)]; }, cells = []; for (let j = -7; j <= 6; j++) for (let i = -9; i <= 9; i++) { const x = (i + (j & 1) * .5) * W, y = -12 + j * H * .75; const v = [[0, -1], [1, 0], [1, 1], [0, 2], [-1, 1], [-1, 0]].map(([a, b], n) => { const vx = 2 * i + (j & 1) + a, vy = (j + (n === 0 ? 0 : n === 3 ? 1 : n === 1 || n === 5 ? 0 : 1)), d = key(vx + 40, vy * 2 + (n === 0 || n === 3 ? 1 : 0) + 60 + (n === 3 ? 0 : 0)); return [x + a * W / 2 + d[0], y + [-H * .5, -H * .25, H * .25, H * .5, H * .25, -H * .25][n] + d[1]]; }); cells.push({ x, y, v, k: R.pm(.45) }); }
    const stones = []; for (let i = 0; i < 34; i++) { const a = R() * TAU, k = R.in(.86, 1.02), x = 4 + cos(a) * 150 * k, y = -12 + sin(a) * 35 * k; stones.push([x, y, R.in(3.4, 8.4), R.in(-.4, 1.1), R.pm(.3)]); } stones.sort((p, q) => p[1] - q[1]);
    const bed = Array.from({ length: 30 }, () => [R.pm(112), R.in(-36, 12), R.in(3.5, 9), R.in(1.2, 3.2)]);
    return { seed, rim, wet, cells, stones, bed, p: V.closed(wet), hole: V.closed(rim), phase: R() * 9, box: { x0: -182, x1: 186, y0: -130, y1: 44 } };
  });

  function draw(c, G, o = {}) {
    const S = M.skin(o), st = V.words(o.state), { lod } = S, R = rng(G.seed, 4502), ice = S.ice, dry = st.has('dry') && !ice, so = S('soil'), w = S('aqua'), b = V.box(G.wet);
    // ---- くぼみ ---- 草の縁の影と、しめった土
    if (S.role !== 'none') { fill(c, V.closed(V.inset(G.rim, -5, 2)), alpha('#1f4a36', S.pale ? .16 : .3)); }
    fill(c, G.hole, lin(c, 0, -56, 0, 32, at(so, S.pale ? 3 : 2), at(so, S.pale ? 4 : 3), at(so, S.pale ? 4.6 : 3.6)));
    clip(c, G.hole, () => { c.save(); c.translate(0, 5); stroke(c, G.hole, alpha(at(so, .3), .75), 8); c.restore(); if (!lod) return; V.grain(c, R, V.box(G.rim), 170, [alpha(at(so, 4.8), .5), alpha(at(so, .8), .4), alpha(at(so, 3.4), .5)], 1.5); });
    // ---- 底 ----
    if (dry || S.pale) bed(c, S, G, R, so); else { fill(c, G.p, lin(c, 0, b.y0, 0, b.y1, at(so, 1.6), at(so, 2.8), at(so, 3.6))); if (lod) clip(c, G.p, () => G.bed.forEach(([x, y, r, v], i) => { el(c, x + 1, y + 1.4, r, r * .5, alpha(at(so, .4), .6)); el(c, x, y, r, r * .5, at(S('slate'), v + (i % 3) * .3)); el(c, x - r * .2, y - r * .14, r * .5, r * .18, alpha('#ffffff', .4)); })); }
    if (!dry && !S.pale) { if (ice) V.icing(c, S, G.wet, R, { thick: 3.6, plates: 17, cracks: 8 }); else if (S.stone) hard(c, S, G, R, w, b); else water(c, S, G, R, w, b); }
    // ---- 浅瀬の石 ----
    G.stones.forEach(([x, y, r, v, a], i) => rock(c, S, x, y, r, v, a, R, i, dry));
    const winter=G.seed===2&&ice;
    if (winter&&!st.has('bloom')) {
      // 氷に閉じこめられた睡蓮。開くのは花の魔法を受けたときだけ。
      for(const [x,y,r] of PADS) {
        el(c,x,y,r,r*.36,lin(c,x-r,y,x+r,y,'#c6deda','#7692a2'),'#516989',1.1);
        line(c,V.arc(x,y,r,r*.33,PI,TAU),'#eef9ff',2,true);
        if(r<12)continue;
        for(const d of [-1,1,0])el(c,x+2.3*d,y-4,2.3,5,lin(c,x,y-9,x,y,'#e8f6f9','#7899b6'),'#4c6782',.8,d*.4);
        el(c,x-1,y-8,3.4,1.4,'#f9fdff');
      }
    } else pads(c,S,G,st,dry,R);
    reeds(c, S, G, dry, R);
    if(winter){
      for(let i=0;i<G.rim.length;i+=3) {
        const [x,y]=G.rim[i],[u,v]=G.rim[(i+1)%G.rim.length];
        V.rime(c,R,x<u?[[x,y],[u,v]]:[[u,v],[x,y]],4);
      }
    } else fringe(c,S,G,R,dry);
    if (st.has('vine') || st.has('bloom')) [[-70, -40], [-14, -46], [66, -42], [120, 9], [-40, 21], [40, 20]].forEach(([x, y], i) => { A.tuft(c, x, y, R.in(14, 24), S('leaf').slice(1, 5), R, 7); if (st.has('bloom')) V.bloom(c, x + 4, y - 13, 5.4, i, S); });
  }
  // 水。岸では底の石が透け、沖で空の色になる
  function water(c, S, G, R, w, b) {
    const { lod } = S; fill(c, G.p, lin(c, 0, b.y0, 0, b.y1, alpha(at(w, 1.6), .62), alpha(at(w, 2.4), .4)));
    clip(c, G.p, () => {
      for (const [k, a] of [[8, .2], [15, .24], [24, .3], [36, .36], [52, .4]]) fill(c, V.closed(V.inset(G.wet, k, 1)), lin(c, 0, b.y0, 0, b.y1, alpha(at(w, 3.9), a), alpha(at(w, 2.7), a), alpha(at(w, 1.7), a)));
      if (!lod) return; for (const [x, y, k] of [[-46, -16, 1.7], [58, -24, 1.15]]) { for (const [dx, dy, r] of [[-17, .2, 5], [-8, 1.6, 7.4], [3, 2.2, 9], [14, 1, 6.4], [23, 0, 4]]) el(c, x + dx * k, y + dy * k, r * k * 1.4, r * k * .42, alpha('#f6feff', .86)); el(c, x + 3 * k, y - 2 * k, 30 * k, 2.3 * k, alpha(at(w, 3.3), .96)); for (const [dx, r] of [[-7, 4], [5, 5.6], [14, 3.6]]) el(c, x + dx * k, y + 1 * k, r * k * 1.3, r * k * .24, alpha('#bfe8f6', .8)); }
      REED.forEach(([x, y, h, l]) => line(c, [[x, y + 2], [x + l * .3, y + h * .16], [x + l * .2 + 2, y + h * .3]], alpha('#1c5440', .4), 2.4, true)); // ガマの映り込み
      for (let i = 0; i < 12; i++) V.glint(c, R.pm(118), R.in(-40, 14), R.in(9, 26), R.in(.7, 1.3), alpha('#ffffff', R.in(.28, .6)));
      c.save(); c.translate(0, 2); stroke(c, G.p, alpha(at(w, .4), .5), 4); c.restore(); c.save(); c.beginPath(); c.rect(-200, -6, 400, 60); c.clip(); c.translate(0, -1.3); stroke(c, G.p, alpha('#ffffff', .8), 1.5); c.restore();
    });
    stroke(c, G.p, alpha(at(w, .4), .7), 1.1);
  }
  function hard(c, S, G, R, w, b) { fill(c, G.p, lin(c, 0, b.y0, 0, b.y1, at(w, 2.4), at(w, 3.6), at(w, 4.3))); clip(c, G.p, () => { for (const [x, y] of [[-54, -14], [58, -20]]) for (let i = 1; i < 6; i++) { const r = i * 17; c.strokeStyle = alpha(at(w, .8), .7); c.lineWidth = 2; c.beginPath(); c.ellipse(x, y + 1.6, r, r * .24, 0, 0, TAU); c.stroke(); c.strokeStyle = alpha(at(w, 5), .9); c.lineWidth = 1.3; c.beginPath(); c.ellipse(x, y, r, r * .24, 0, 0, TAU); c.stroke(); } V.grain(c, R, b, 90, [alpha(at(w, 5), .5), alpha(at(w, 1), .35)], 1.2); }); stroke(c, G.p, S.line('stone'), 1.6); }
  // 干上がった底。反りかえった泥の板と、水位の下がった跡。白くなった池は、色のない同じ板
  function bed(c, S, G, R, so) {
    const pale = S.pale, mud = pale ? ['#8f8aa8', '#b7b2c8', '#d5d1df', '#e8e5ee', '#f6f4f9', '#ffffff'] : S.stone ? so : ['#3a2530', '#5f4038', '#8a6248', '#b48a60', '#d6b27e', '#f0d8a6']; fill(c, G.p, at(mud, pale ? .3 : .5));
    clip(c, G.p, () => { G.cells.forEach(({ x, y, v, k }) => { const d = min(1, hypot((x - 2) / 150, (y + 13) / 35)), e = 3 + k + (pale ? .6 : (d - .5) * 1.5), q = v.map(([a, b]) => [lerp(a, x, .1), lerp(b, y, .13)]), p = shape(q); c.save(); c.translate(0, 1.6); fill(c, p, at(mud, .2)); c.restore(); fill(c, p, lin(c, 0, y - 5, 0, y + 6, at(mud, e + .7), at(mud, e - .3))); if (S.lod) { line(c, [q[5], q[0], q[1]], alpha(at(mud, 5), .9), .9); line(c, [q[2], q[3], q[4]], alpha(at(mud, e - 1.8), .7), .8); } });
      if (!pale && !S.stone) { c.save(); c.translate(-8, -10); c.scale(1, .24); const g = c.createRadialGradient(0, 0, 6, 0, 0, 92); g.addColorStop(0, '#2a1c30b0'); g.addColorStop(.6, '#3a25304c'); g.addColorStop(1, '#3a253000'); c.fillStyle = g; c.fillRect(-100, -100, 200, 200); c.restore(); }
      for (const d of [9, 17]) { stroke(c, V.closed(V.inset(G.wet, d, 1)), alpha(at(mud, pale ? 5 : 4.6), .55), 1.3); } });
    if (!S.lod) return; // 底に残った物：貝がらと、魚の骨の形の小枝
    for (const [x, y, a] of [[-38, 3, .3], [46, -22, -.5], [12, 12, .1]]) { c.save(); c.translate(x, y); c.rotate(a); const p = pathOf(k => { k.moveTo(0, 3); k.bezierCurveTo(-7, 1, -6, -4, 0, -5); k.bezierCurveTo(6, -4, 7, 1, 0, 3); k.closePath(); }); el(c, 1, 3.4, 6, 1.6, alpha(at(mud, 0), .5)); stroke(c, p, alpha(at(mud, 0), .8), 1); fill(c, p, pale ? '#ffffff' : '#f6e2d0'); for (const u of [-3, 0, 3]) line(c, [[0, 2.6], [u, -3.6]], alpha('#a87a6a', .7), .5); c.restore(); }
    stroke(c, G.p, alpha(at(mud, .4), .7), 1.2);
  }
  function rock(c, S, x, y, r, v, a, R, i, dry) { const s = i % 3 ? S('slate') : S('stone'), h = r * .72, p = V.closed([[x - r, y + h * .3], [x - r * .72, y - h * .5], [x - r * .1, y - h * .86], [x + r * .66, y - h * .6], [x + r, y + h * .2], [x + r * .5, y + h * .62], [x - r * .5, y + h * .62]]); el(c, x + 1.4, y + h * .62, r * 1.02, r * .26, alpha(S.pale ? '#8d88ad' : '#1c2440', .42)); if (S.lw) stroke(c, p, alpha(S.line('stone'), .92), 1.5); fill(c, p, lin(c, x - r, y - h, x + r * .7, y + h, at(s, 4.4 + v * .4), at(s, 3 + v * .3), at(s, 1.4))); if (S.lod) { clip(c, p, () => { fill(c, shape([[x - r * .8, y - h * .4], [x - r * .1, y - h * .8], [x + r * .5, y - h * .55], [x - r * .1, y - h * .1]]), alpha(at(s, 5), .5)); if (!dry && !S.ice && !S.stone) { c.fillStyle = alpha('#17305c', .34); c.fillRect(x - r, y + h * .12, r * 2, h); } if (i % 4 === 1 && !S.pale && !S.stone) V.moss(c, R, x, y - h * .5, r * .6, h * .5, S('moss'), 4); }); } if (S.ice) V.rime(c, R, [[x - r * .8, y - h * .4], [x - r * .1, y - h * .84], [x + r * .7, y - h * .52]], 2.2, { step: 4 }); void a; }
  // 睡蓮。水がないと、色あせて縁が巻いたまま泥に張りつく
  function pads(c, S, G, st, dry, R) {
    const lf = S('leaf'); PADS.forEach(([x, y, r, a], i) => { const f = dry ? .42 : .36, p = pathOf(k => { k.moveTo(x, y); k.ellipse(x, y, r, r * f, 0, a + .24, a + TAU - .24); k.closePath(); }), dead = dry && !S.pale && !S.stone, col = dead ? ['#5a3a30', '#8a6238', '#b48f4c', '#d3b56c'] : [at(lf, .6), at(lf, 2.5), at(lf, 3.5), at(lf, 4.6)];
      el(c, x + 1.6, y + (dry ? 1.4 : 2.6), r * 1.02, r * f, alpha(dry ? '#2a1c30' : '#143a66', S.pale ? .2 : .42)); if (S.lw) stroke(c, p, alpha(col[0], .95), 1.5); fill(c, p, lin(c, x - r, y - r * f, x + r, y + r * f, col[3], col[2], col[1])); if (!S.lod) return;
      clip(c, p, () => { for (let j = 0; j < 9; j++) { const u = a + .3 + j * .68; line(c, [[x, y], [x + cos(u) * r, y + sin(u) * r * f]], alpha(col[0], .5), .7); line(c, [[x, y - .6], [x + cos(u) * r, y + sin(u) * r * f - .8]], alpha(col[3], .6), .5); } }); c.strokeStyle = alpha(col[3], .9); c.lineWidth = 1; c.beginPath(); c.ellipse(x, y - .4, r - .8, (r - .8) * f, 0, PI * 1.05, PI * 1.9); c.stroke(); if (S.ice) V.rime(c, R, V.arc(x, y, r * .9, r * f * .9, PI * 1.05, PI * 1.95, 5), 1.8, { step: 4 }); });
    const fl = [[-101, -5, 11, 0], [106, -13, 12, 1], [-81, 6, 7.5, 1], ...(st.has('bloom') ? [[-115, -16, 7, 0], [123, -20, 8, 0], [84, 0, 7.5, 1], [38, -39, 8, 0]] : [])]; if (dry && !S.pale) { for (const [x, y] of [[-99, -3], [107, -10]]) { el(c, x, y, 5.5, 2.4, '#8a6238', '#5a3a30', 1); el(c, x + 4, y - 1, 3.6, 1.6, '#b48f6c'); } return; } fl.forEach(([x, y, r, i]) => S.pale || S.stone ? stoneLily(c, S, x, y, r) : V.lily(c, x, y, r, i)); if (S.ice) V.twinkle(c, [], 0);
  }
  const stoneLily = (c, S, x, y, r) => { const s = S('china'); for (let k = 0; k < 7; k++) { const a = PI + k / 6 * PI, e = [x + cos(a) * r, y + sin(a) * r * .72 - r * .2], p = pathOf(q => { q.moveTo(x, y); q.quadraticCurveTo(e[0] - r * .2, e[1] + r * .1, e[0], e[1]); q.quadraticCurveTo(e[0] + r * .3, e[1] + r * .3, x, y); q.closePath(); }); stroke(c, p, alpha(at(s, 0), .7), .7); fill(c, p, at(s, 3 - (k % 2) * .5)); } };
  // ガマ。葉は根元で束になり、泥の盛り上がりから出る
  function reeds(c, S, G, dry, R) {
    const winter=G.seed===2&&S.ice;
    const lf = S('leaf'), dead = dry && !S.pale && !S.stone, col = winter?['#464959','#646574','#9e917d','#b6bdb5','#d4e7e7']:dead ? ['#4f3a2a', '#7d6236', '#a88a4a', '#cdb36c', '#e8d698'] : [at(lf, .5), at(lf, 1.6), at(lf, 2.7), at(lf, 3.7), at(lf, 4.7)], so = S('soil');
    REED.forEach(([x, y, h, l, ear], n) => { el(c, x, y + 2, 9, 3.2, alpha(at(so, 1.2), .9)); el(c, x - 1, y + .8, 6.4, 1.9, at(so, 3)); const droop = dead ? .82 : 1;
      for (let i = 0; i < 5; i++) { const d = (i - 2) * 5 + R.pm(2), k = h * R.in(.62, .95) * droop, e = [x + d * 1.9 + l + (dead ? d * 1.2 : 0), y - k + abs(d) * .8 + (dead ? 12 : 0)], p = pathOf(q => { q.moveTo(x + d * .2 - 2, y + 1); q.quadraticCurveTo(x + d * .4 - 1.4, y - k * .6, ...e); q.quadraticCurveTo(x + d * .4 + 2.6, y - k * .5, x + d * .2 + 2, y + 1); q.closePath(); }); stroke(c, p, alpha(col[0], .85), 1.2); fill(c, p, lin(c, x - 3, 0, x + 5, 0, col[4 - (i % 2)], col[2], col[1])); if(winter) line(c,[[e[0],e[1]],[e[0]*.77+x*.23,e[1]+6]],'#e9fcff',1.6);
        if (S.lod) line(c, [[x + d * .2, y - 2], [x + d * .45, y - k * .55], [e[0], e[1] + 5]], alpha(col[4], .55), .5, true); }
      if (!ear) return; const tx = x + l, ty = y - h * (dead ? .96 : 1.06), br = S('bark'); line(c, [[x, y], [x + l * .3, y - h * .5], [tx, ty]], col[0], 2.6, true); line(c, [[x, y], [x + l * .3, y - h * .5], [tx, ty]], col[3], 1.2, true); line(c, [[tx, ty + 2], [tx + l * .1, ty - 9]], col[1], 1.1); const e = pathOf(q => { q.ellipse(tx, ty + 9, 3.6, 10, l * .008, 0, TAU); }); if (S.lw) stroke(c, e, alpha(S.line('wood'), .95), 1.7); fill(c, e, lin(c, tx - 4, 0, tx + 4, 0, at(br, 3.4), at(br, 2.2), at(br, .9))); if (S.lod) line(c, [[tx - 1.5, ty + 3], [tx - 1.5, ty + 14]], alpha(at(br, 4.8), .6), 1); if (S.ice) { V.rime(c, R, [[tx - 3.6, ty + .4], [tx + 3.6, ty + .2]], 3, { step: 3 }); V.drips(c, [[tx + 1, ty + 18, 7, 1.2]]); } void n; });
  }
  // 草の縁。くぼみの外から、水の方へかぶさる
  function fringe(c, S, G, R, dry) { if (S.role === 'none' || S.up) return; const g = (S.pale ? ['#cfcbdc', '#e4e1ec', '#f4f2f8', '#ffffff'] : S('leaf').slice(1, 5)); G.rim.forEach(([x, y], i) => { const n = G.rim[(i + 1) % G.rim.length]; for (let j = 0; j < 2; j++) { const u = R(); if (!S.lod && j) continue; A.tuft(c, lerp(x, n[0], u) + R.pm(3), lerp(y, n[1], u) + 2, (y > -10 ? 9 : 6.5) * R.in(.7, 1.3), g, R, 4); } }); if (!S.pale && S.lod && !S.stone) for (const [x, y, i] of [[-158, 4, 0], [-86, 28, 1], [70, 29, 3], [160, 6, 2], [-60, -54, 3], [98, -49, 0]]) { V.bloom(c, x, y - 5, 2.8, i, S); V.bloom(c, x + 7, y - 2, 2.2, i + 1, S); } void dry; }

  function live(c, G, o = {}) {
    const S = M.skin(o), st = V.words(o.state), t = (o.calm ? 2.4 : o.t || 0) + G.phase; if (S.stone || S.pale || !S.lod) return; if (S.ice) return V.twinkle(c, [[-60, -26, 7], [34, -4, 7.5], [90, -28, 6], [-20, 9, 6], [128, -108, 5]], t, o.calm); if (st.has('dry')) return;
    clip(c, G.p, () => {
      for (let i = 0; i < 10; i++) { const x = sin(i * 2.7) * 112 + sin(t * .5 + i) * 9, y = -38 + i * 5.4; V.glint(c, x, y, 14 + 6 * sin(t * 1.1 + i * 2), 1, alpha('#ffffff', .3 + .28 * sin(t * 1.6 + i * 1.7))); }
      // 水の下を、ゆっくり横切る魚の影
      if (!st.has('boil')) for (let i = 0; i < 2; i++) { const a = t * (.24 - i * .07) + i * 3, x = sin(a) * 78 + i * 12, y = -14 + sin(a * 1.7 + i) * 13, d = cos(a) > 0 ? 1 : -1, w = sin(t * 5 + i) * 2.4; c.save(); c.translate(x, y); c.scale(d, 1); c.fillStyle = alpha('#15406e', .42); c.beginPath(); c.moveTo(12, 0); c.quadraticCurveTo(3, -4.4, -8, -.4); c.lineTo(-15, -3.4 + w * .4); c.lineTo(-13, .4); c.lineTo(-15, 3.6 + w * .4); c.lineTo(-8, .8); c.quadraticCurveTo(3, 4, 12, 0); c.fill(); c.restore(); }
      const T = 3.1, n = floor(t / T), u = t / T - n, x = [-52, 28, 70, -14][n & 3], y = [-22, -30, 4, 8][n & 3]; for (let j = 0; j < 3; j++) V.ring(c, x, y, 44, u * 1.7 - j * .17, .23, .75, '#ffffff', 1.3); for (const [px, py] of [[-104, -2], [103, -9]]) V.ring(c, px, py + 2, 30, (t * .21 + px * .01 + 9) % 1, .3, .4, '#ffffff', 1);
      if (st.has('boil')) for (let i = 0; i < 26; i++) { const k = (t * (.8 + i % 4 * .12) + i * .29) % 1, r = 1 + k * 2.8; el(c, sin(i * 2.39) * 122, cos(i * 1.9) * 24 - 12, r, r * .7, alpha('#ffffff', .3 * (1 - k)), alpha('#ffffff', .95 * (1 - k)), .9); }
    });
    if (st.has('boil') && !o.calm) for (let i = 0; i < 10; i++) V.steam(c, -118 + i * 26, -18 + (i % 3) * 8, 66, (t * .3 + i * .37) % 1, 9, t, i, .85);
  }
  const anchors = () => ({ water: [0, -10], left: [-147, -11], right: [152, -15], reed: [-131, -110] });
  V.add({ id: 'pond', name: '池', size: [330, 74], shape: shapeOf, draw, live, anchors, face: [0, -4, { k: 1.5, gap: 10 }], box: G => G.box, states: { normal: '水がある', dry: '干上がった', 'pale+dry': '言葉を失った', ice: '凍った', boil: '湯がわいた', stone: '石になった', 'vine+bloom': '草の魔法' } }, {
    takes: V.skins([V.own('pale'), ['stone', s => s.stone, ['stone', 'wet']], ['ice', s => s.ice, ['ice', 'wet']], ['normal', s => s.wet, ['wet']]], [['dry', s => !s.wet && !s.ice, []], ['boil', s => s.fire, ['fire']], ['bloom', s => s.flower, ['flower']], ['vine', s => s.vine || s.plant, ['vine']]]),
    hit: 'water', why: 'カエル三びきと人が、ふちに並べる広さ。いまの登録寸法のまま'
  });
})(ObjectArt);
