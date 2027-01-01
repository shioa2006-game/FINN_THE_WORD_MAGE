/* 名の塔の入口と、二層の小びん。
   扉 …… 取っ手がない。まんなかの、耳のような まるい もようが、声を聞く。
          閉じている／耳をすましている（life）／開いている（open）
   小びん …… 棚一列（vialrow）と、手に取れる四本。札はどれも「ほんとうは、」で止まっている。中の声は、色のついた もや */
(A => {
  'use strict';
  const { rng, lerp, alpha, pathOf, fill, stroke, clip, sliver, TAU } = A, M = A.matter, E = A.soft, B = A.brush, W = A.tower, V = A.vivid, { at, line, lin, el, shape } = M, { sin, cos, PI, max, min } = Math;
  const box = (x0, x1, y0, y1) => ({ x0, x1, y0, y1 });

  // ---- 塔の扉 ----
  {
    const IN = 'M-57 0V-132C-57 -186 -30 -214 0 -222C30 -214 57 -186 57 -132V0Z', LEAF = new Path2D(IN), ARCH = new Path2D('M-84 0V-134C-84 -204 -46 -240 0 -251C46 -240 84 -204 84 -134V0H58V-132C58 -187 30 -215 0 -223C-30 -215 -58 -187 -58 -132V0Z'), EAR = [0, -116];
    // 迫り石。左の柱、右の柱、上の弧
    const edge = (u, r) => { const a = lerp(PI, TAU, u); return [cos(a) * (r ? 84 : 58), -133 + sin(a) * (r ? 1 : 1) * (r ? 118 : 90) * (1 - .0 * u)]; };
    const spiral = (n, r0, r1, turns, a0) => Array.from({ length: n + 1 }, (_, i) => { const u = i / n, a = a0 + u * turns * TAU, r = lerp(r0, r1, u); return [EAR[0] + cos(a) * r, EAR[1] + sin(a) * r * 1.12]; });
    const MARK = spiral(46, 25, 3, 1.72, -PI * .62), RIM = [[-6, -146], [14, -148], [30, -134], [32, -114], [22, -98], [12, -88], [6, -78], [-8, -76]];
    const draw = (c, G, o) => {
      const S = E.skin(o), t = S('towerst'), w = S('umber'), g = S('silver'), ink = S.line('stone'), R = rng(2, 5), open = S.has('open'); E.ground(c, S, 176, 0, 0, 8);
      if (S.lw) stroke(c, ARCH, ink, S.lw * 1.2);
      // 戸の口の中。らせんの石段が、すぐ上へ曲がっていく
      if (open) { fill(c, LEAF, lin(c, 0, -222, 0, 0, '#191632', '#2a2750', '#474a78')); clip(c, LEAF, () => { for (let i = 6; i >= 0; i--) { const y = -12 - i * 21, x = -8 + i * i * 1.7, p = shape([[x - 48 + i * 7, y], [64, y - 7], [64, y + 20], [x - 48 + i * 7, y + 18]]); fill(c, p, lin(c, 0, y, 0, y + 18, at(t, 3.6 - i * .35), at(t, 1.5 - i * .14))); line(c, [[x - 48 + i * 7, y], [64, y - 7]], alpha(at(t, 5), .55 - i * .05), 1.4); } W.halo(c, 34, -168, 88, '#ffd27a', .5); }); }
      // 戸。五枚の縦板
      const leaf = g2 => { const c = g2; if (S.lw) stroke(c, LEAF, S.line('wood'), S.lw); clip(c, LEAF, () => { for (let i = 0; i < 5; i++) { const x = -57 + i * 22.8, f = M.quad([[x, 0], [x, -224], [x + 22.8, -224], [x + 22.8, 0]]); M.plank(c, f, w, R, { v: 2.5 - i * .16, lod: S.lod, knot: .3 }); line(c, [[x, 0], [x, -224]], at(w, .1), 1.7); } if (S.lod) { const g3 = lin(c, 0, -224, 0, 0, alpha('#120c22', .5), alpha('#120c22', 0), alpha('#120c22', .3)); c.fillStyle = g3; c.fillRect(-60, -226, 120, 230); } });
        [-34, -186].forEach(y => { const q = [[-55, y], [-30, y - 2], [-4, y], [4, y - 5], [9, y], [4, y + 5], [-4, y]]; line(c, q, S.line('metal'), 7, true); line(c, q, at(S('iron'), 2.8), 4.4, true); if (S.lod) { line(c, q.slice(0, 3).map(k => [k[0], k[1] - 1.2]), at(S('iron'), 4.6), .9, true); [-48, -34, -19].forEach(x => M.rivet(c, x, y - 1.4, 1.5, S('iron'))); } });
        ear(c, S, g, t); };
      if (open) { c.save(); c.translate(-57, 0); c.transform(.3, -.17, 0, 1, 0, 0); c.translate(57, 0); leaf(c); c.restore(); } else leaf(c);
      // 石の枠
      fill(c, ARCH, lin(c, -84, -200, 84, 0, at(t, 3.6), at(t, 2.4)));
      clip(c, ARCH, () => {
        const n = 11; for (let i = 0; i < n; i++) { const a = edge(i / n, 0), b = edge((i + 1) / n, 0), a1 = edge(i / n, 1), b1 = edge((i + 1) / n, 1), v = 3.4 - i * .16; V.block(c, [a1, b1, b, a], t, v + R.pm(.25), R, { ink: alpha(ink, .85), lw: 1.3, lod: S.lod, n: 12 }); }
        [-1, 1].forEach(s => { for (let i = 0; i < 5; i++) { const y = -133 + i * 26.6, x0 = s < 0 ? -84 : 58, v = (s < 0 ? 3.3 : 2.3) - i * .1; V.block(c, [[x0, y], [x0 + 26, y], [x0 + 26, y + 26.6], [x0, y + 26.6]], t, v + R.pm(.3), R, { ink: alpha(ink, .85), lw: 1.3, lod: S.lod, n: 14 }); } });
      });
      const key = [[-10, -254], [10, -254], [7, -222], [-7, -222]]; V.block(c, key, t, 3.9, R, { ink, lw: 1.8, lod: S.lod, n: 10 }); W.mark(c, 0, -238, 1.25, at(t, 1.2), at(S('sun'), 3.6)); if (S.lod) { line(c, V.arc(0, -133, 58, 90, PI, TAU), alpha('#0f0b22', .55), 3, true); line(c, [[-58, -133], [-58, 0]], alpha('#0f0b22', .5), 2.4); }
      // 敷石
      V.block(c, [[-88, -8], [88, -8], [92, 5], [-92, 5]], t, 3.1, R, { ink, lw: 1.8, lod: S.lod, n: 26 });
    };
    // 耳のもよう。外の輪、うずまき、下のくぼみ
    const ear = (c, S, g, t) => { const p = V.oval(0, -114, 37, 42), ink = S.line('metal'); c.save(); c.translate(1.6, 3); fill(c, p, alpha('#0f0818', .5)); c.restore(); if (S.lw) stroke(c, p, ink, S.lw); fill(c, p, lin(c, -36, -150, 34, -76, at(g, 4), at(g, 2.7), at(g, 1.4))); const q = V.oval(0, -114, 32, 37); fill(c, q, lin(c, -30, -148, 30, -80, at(g, 1.6), at(g, 2.6), at(g, 3.6)));
      const rim = RIM.map(([x, y]) => [x * .8 - 2, (y + 114) * .86 - 114]); [[MARK, 5.4], [rim.slice(5), 0]].forEach(([m, k]) => { if (!k) return; line(c, m, alpha(at(g, .2), .9), k + 1.6, true); line(c, m, at(g, 3.7), k - 1, true); if (S.lod) line(c, m.map(z => [z[0] - .9, z[1] - 1]), alpha(at(g, 5), .85), 1, true); }); el(c, EAR[0], EAR[1] + 1, 3.8, 4.6, at(g, .1)); if (S.lod) for (let i = 0; i < 8; i++) { const a = i / 8 * TAU + .2; M.rivet(c, cos(a) * 34.6, -114 + sin(a) * 39.6, 1.3, g); } };
    // 声を聞いているとき、うずの上を光がまわって、まんなかへ入る
    const live = (c, G, o) => { if (!W.words(o.state).has('hear') || W.words(o.state).has('open')) return; const u = o.calm ? .6 : o.t * .5 % 1, n = MARK.length, h = u * (n + 14); c.save(); for (let i = 0; i < n; i++) { const k = 1 - Math.abs(h - i) / 13; if (k > 0) el(c, MARK[i][0], MARK[i][1], 3.2 * k + .6, 3.2 * k + .6, alpha('#ffe6a4', .85 * k)); } W.halo(c, EAR[0], EAR[1], 46, '#ffd98a', .3 + .18 * sin(o.t * 2.2)); c.restore(); };
    W.add({ id: 'towerdoor', name: '塔の扉', size: [170, 250], box: box(-112, 106, -262, 16), draw, live, lights: (G, o) => W.words(o.state).has('open') ? [{ x: 24, y: -140, r: 120, col: '#ffd27a', al: .35, pool: 120 }] : [], anchors: () => ({ ear: EAR, center: EAR }), face: [0, -44, { k: 1.3, gap: 12, mouth: 11 }], states: { normal: '閉じている。取っ手がない', hear: '耳をすましている', open: '開いている' } },
      { mat: 'wood', ice: [[-78, 6, 16, -.3], [74, 6, 12, .3]], glint: [[-30, -170, 20], [22, -60, 14]], foot: 92, hit: 'ear', skins: W.ROCK, take: [W.NATIVE, ['hear', (s, e) => s.life && !e.open, []], ['open', (s, e) => e.open, []]], why: '大人が かがまずに通る戸', touch: [W.touch('耳の もよう', EAR, [.4, .5], '話しかける')] });
  }

  // ---- 小びん ---- 一本。(x,y) は底のまんなか。look で ふたと ひもが変わる
  const VIAL = { bread: ['#ffd9a0', '#e89a4c'], seven: ['#d8c8ff', '#8a78d8'], sea: ['#bdf2ee', '#3f9fc0'], hush: ['#e8edf8', '#8f9ac0'], plain: ['#cfe6ff', '#6f9ad0'] };
  const OUT = 'M-10.5 -44V-37C-10.5 -34 -19 -32 -19.5 -24V-6C-19.5 -1.5 -17 0 -13 0H13C17 0 19.5 -1.5 19.5 -6V-24C19 -32 10.5 -34 10.5 -37V-44Z', GLASS = new Path2D(OUT);
  const vial = (c, S, look, R, o = {}) => {
    const g = S('glass'), ink = S.line('glass'), [hi, lo] = S.stone ? ['#b9b4c0', '#7f7a8c'] : S.burnt ? ['#6a5a5a', '#2a2028'] : S.pale ? ['#e8e6f6', '#c0bcd8'] : VIAL[look];
    if (S.lw) stroke(c, GLASS, ink, S.lw); fill(c, GLASS, alpha(at(g, 4.4), .34)); clip(c, GLASS, () => { const q = c.createRadialGradient(-2, -14, 1, 0, -14, 22); q.addColorStop(0, alpha(hi, .95)); q.addColorStop(.55, alpha(lo, .62)); q.addColorStop(1, alpha(lo, .16)); c.fillStyle = q; c.fillRect(-22, -40, 44, 42); }); c.fillStyle = E.glassEdge(c, -20, 20, g, 1.1); c.fill(GLASS);
    // 札。どれも「ほんとうは、」
    if (look !== 'hush' && !o.back) { const pp = S('paper'), p = shape([[-15, -25], [15.4, -25.6], [15, -10], [-15, -9.4]]); fill(c, p, lin(c, -15, -25, 14, -9, at(pp, 4.7), at(pp, 3.6))); if (S.lod) { stroke(c, p, alpha(S.line('paper'), .7), .8); W.glyph(c, 'ほんとうは、', -13, -20.6, 4.2, alpha(S.plain ? at(pp, .2) : '#46305c', .95), .8); } }
    if (S.lod) { c.fillStyle = S.plain ? alpha(at(g, 5), .5) : '#ffffffd8'; c.beginPath(); sliver(c, -15.6, -8, -15, -27, 1.8, -1); c.fill(); el(c, 14.6, -28, 1.2, 2.2, '#ffffff9c', 0, 0, -.5); }
    // ふた
    const k = S(look === 'sea' ? 'bark' : look === 'hush' ? 'silver' : 'pine'), cap = B.path('M-9 -50C-9 -53 -6 -54 0 -54C6 -54 9 -53 9 -50L8.4 -42H-8.4Z'); if (S.lw) stroke(c, cap, S.line('wood'), S.lw * .8); fill(c, cap, lin(c, -9, 0, 9, 0, at(k, 4.2), at(k, 3), at(k, 1.7))); if (S.lod) { el(c, 0, -52, 7.6, 1.7, at(k, 4.4)); }
    if (look === 'bread') { [[-6, -53, 2.6], [1, -55, 3], [6, -51.6, 2.1], [-9, -46, 1.6], [10, -45, 1.3]].forEach(([x, y, r]) => el(c, x, y, r, r * .62, alpha(at(S('dough'), 4.4), .95))); if (S.lod) for (let i = 0; i < 14; i++) el(c, R.pm(17), R.in(-50, -28), .6, .6, alpha(at(S('dough'), 4.6), .9)); }
    if (look === 'seven') { const w = S('wine'), p = B.path('M-11 -49C-12 -56 -6 -58 0 -58C7 -58 12 -56 11 -48C11 -44 9 -43 8.4 -39C7.4 -36 6 -39 5.6 -42C3 -41 1.4 -43 -1 -41C-3 -37 -5 -38 -5.4 -42C-8 -41 -10 -44 -11 -49Z'); if (S.lw) stroke(c, p, S.line('wood'), S.lw * .7); fill(c, p, lin(c, -10, -58, 10, -40, at(w, 4), at(w, 2.6), at(w, 1.4))); if (S.lod) for (let i = 0; i < 7; i++) { const x = -7.2 + i * 2.4, h = i === 3 ? 5.6 : 4 - Math.abs(i - 3) * .4; line(c, [[x, -46.8], [x, -46.8 - h]], at(w, .6), 1.5); line(c, [[x - .4, -46.8], [x - .4, -46.8 - h]], at(w, 4.6), .5); } }
    if (look === 'sea') { const r = S('rope'); E.cord(c, [[-11, -39], [-4, -36.4], [4, -36.4], [11, -39]], 2.6, r, S, { lw: 1.6 }); E.cord(c, [[-11, -41.4], [0, -39.4], [11, -41.4]], 2.2, r, S, { lw: 1.4 }); [[[2, -38], [8, -44], [13, -40], [6, -36]], [[6, -36], [13, -32], [16, -25]], [[3, -37], [-3, -31], [-1, -27]]].forEach(q => E.cord(c, q, 2, r, S, { lw: 1.4 })); if (S.lod) { [[-14, -4], [-8, -2.4], [10, -3]].forEach(([x, y]) => el(c, x, y, 1.6, 1, alpha('#ffffff', .75))); line(c, [[-18.6, -9], [-14, -8], [-9, -9.6]], alpha('#ffffff', .6), .9, true); } }
    if (look === 'hush') { line(c, [[-8, -46], [8, -46]], alpha(at(k, .6), .8), 1); if (S.lod) { line(c, [[-12, -12], [-5, -13.4], [2, -11.6], [11, -13]], alpha('#ffffff', .4), .8, true); } }
  };
  // もやと、声の粒。ふたの下を行ったり来たりする
  const mist = (c, S, look, t, i = 0, calm) => { if (S.plain || S.ice) return; const [hi] = VIAL[look], q = calm ? .6 : t; clip(c, GLASS, () => { for (let j = 0; j < 3; j++) { const a = q * (.7 + j * .22) + j * 2.1 + i; V.puff(c, cos(a) * 8, -16 + sin(a * 1.3) * 7, 8 - j, .34, '#ffffff'); } const k = (q * .3 + i * .37) % 1; el(c, sin(q * 1.6 + i) * 7, -5 - k * 26, 1.7, 1.7, alpha(hi, sin(k * PI))); el(c, sin(q * 1.6 + i) * 7, -5 - k * 26, .8, .8, alpha('#ffffff', sin(k * PI))); }); };
  // はずして、びんの横に置いた ふた
  const lid = (c, S, look) => { const k = S(look === 'sea' ? 'bark' : look === 'hush' ? 'silver' : look === 'seven' ? 'wine' : 'pine'), p = pathOf(q => q.roundRect(-7, -5, 14, 10, 2.4)); c.save(); c.translate(24, -4.4); c.rotate(.5); if (S.lw) stroke(c, p, S.line('wood'), S.lw * .8); fill(c, p, lin(c, -7, 0, 7, 0, at(k, 4.2), at(k, 3), at(k, 1.7))); el(c, -6.6, 0, 1.8, 4.6, at(k, 4.4), S.line('wood'), .8); c.restore(); };
  const TIP = { bread: '粉のついた 小びん', seven: '古い 小びん', sea: '潮のしみた 小びん', hush: '札のない 小びん' };
  for (const look in TIP) W.add({ id: 'vial' + look, name: TIP[look], size: [44, 70], box: box(-30, 42, -68, 9), draw: (c, G, o) => { const S = E.skin(o), R = rng(3, look.length * 7); E.ground(c, S, 44, 0, 1, 4.6); c.save(); c.scale(1.12, 1.16); if (S.has('open')) { c.save(); c.beginPath(); c.rect(-30, -41, 60, 50); c.clip(); vial(c, S, look, R); c.restore(); el(c, 0, -41, 10.4, 2.6, alpha(at(S('glass'), 1), .7), S.line('glass'), 2); el(c, 0, -41, 10.4, 2.6, null, at(S('glass'), 4.6), .9); lid(c, S, look); } else vial(c, S, look, R); c.restore(); }, live: (c, G, o) => { const S = E.skin(o); c.scale(1.12, 1.16); mist(c, S, look, o.t, look.length, o.calm); if (look === 'hush' && !S.plain && !o.calm) { const k = o.t * .28 % 1; if (k < .4) c.save(), c.globalAlpha *= sin(k / .4 * PI) * .7, el(c, 0, -26, 6 + k * 14, 2 + k * 3, null, '#ffffff', .8), c.restore(); } }, lights: (G, o) => { const s = W.words(o.state); return s.has('stone') || s.has('burnt') || s.has('pale') ? [] : [{ x: 0, y: -18, r: 34, col: VIAL[look][0], al: .26, pool: 0 }]; }, anchors: () => ({ cap: [0, -56], center: [0, -20] }), face: [0, -20, { k: .72, gap: 7, mouth: 7 }], states: { normal: look === 'hush' ? '札がない' : '「ほんとうは、」', open: 'ふたが あいている' } },
    { mat: 'glass', ice: [[-18, 2, 7, -.3], [18, 2, 6, .3]], glint: [[-6, -34, 9]], foot: 0, hit: 'center', like: 'rlamp', held: 1, take: [['open', (s, e) => e.open, []]], why: '片手に入る びん', touch: [W.touch('びんの腹', [0, -20], [.5, .62], '両手で持つ')], chip: { core: 'china', plain: 1, thin: 1, lip: 7, hole: [[6, -44], [2, -36], [7, -31], [3, -25], [10, -22], [15, -27], [24, -28], [24, -46]], inner: (g, S) => { g.fillStyle = alpha(at(S('glass'), 1), .6); g.fillRect(-24, -60, 50, 60); }, shards: [[24, 4, 4], [31, 6, 2.6]] } });

  // ---- 棚の一列 ---- 二十六本。奥に十二本、手前に十四本。どれも同じ字の札
  {
    // 同じ金箔の封。中央の房は長く、右の毛先が外に跳ねる。
    const fringe = B.path('M-11 -40Q-6 -47 3 -44Q11 -43 15 -46Q14 -39 8 -36L12 -37Q9 -29 2 -27L2 -34Q0 -28 -9 -27L-6 -35L-12 -32Z');
    const back = Array.from({length:12},(_,i)=>[-90+i*18,-47,.84,i]);
    const front = Array.from({length:14},(_,i)=>[-117+i*18,0,.94,i+12]);
    const draw = (c,G,o) => {
      const S=E.skin(o), fallen=S.has('fallen');
      for (const [x,y,k,i] of [...back,...front]) {
        if (fallen && i%3) continue;
        c.save();
        c.translate(x,y);
        if (!S.up) el(c,1,.4,9.4,2.2,alpha('#180b25',.61));
        c.scale(k*.475,k*(1+(i*7%5)*.023)*.95);
        vial(c,S,'plain',rng(i,3));
        const g = S('brass');
        stroke(c,fringe,S.line('metal'),2.8);
        fill(c,fringe,S.plain ? lin(c,-9,-43,7,-28,at(g,4.8),at(g,2)) :
          lin(c,-8,-43,9,-29,'#ffe8a0','#faad27','#ffe69c','#ad550e'));
        if (S.lod) {
          line(c,[[-9,-38],[-3,-42],[6,-40],[11,-42]],at(g,5),1.9,true);
          line(c,[[5,-37],[5,-33],[3,-29]],alpha(at(g,1),.8),1.3,true);
        }
        c.restore();
      }
    };
    const live = (c,G,o) => {
      const S = E.skin(o);
      if (S.has('fallen')) return;
      front.forEach(([x,y,k,i]) => {
        if (i%3 !== (o.calm ? 0 : Math.floor(o.t*.6)%3)) return;
        c.save(); c.translate(x,y); c.scale(k*.475,k*.95);
        mist(c,S,'plain',o.t,i,o.calm); c.restore();
      });
    };
    W.add({ id: 'vialrow', name: '前髪のしるしの 小びん', size: [250, 110], box: box(-140, 142, -106, 12), draw, live, anchors: () => ({ center: [0, -24] }), states: { normal: '二十六本が、すきまなく', fallen: '落ちたあと。三本に一本だけ のこる' }, face: [0, -24, { k: 1, gap: 9, mouth: 8 }] },
      { mat: 'glass', ice: [[-118, 2, 9, -.3], [118, 2, 8, .3]], glint: [[-60, -30, 11], [40, -26, 9]], foot: 0, hit: 'center', like: 'rlamp', take: [['fallen', s => s.down, []]], why: '棚の一段いっぱい', touch: [W.touch('手前の びん', [0, -24], [.5, .7], '一本ずつ読む')], chip: { core: 'china', plain: 1, thin: 1, hole: [[-20, -44], [-10, -40], [-4, -34], [3, -38], [10, -30], [6, -22], [-4, -18], [-14, -22], [-18, -30]], shards: [[-12, 6, 4], [8, 8, 3], [22, 5, 3.6]] } });
  }
  W.group('塔の扉と、二層の小びん', '扉は声で開く。小びんは、言いかけて やめた言葉', ['towerdoor', 'vialrow', 'vialbread', 'vialseven', 'vialsea', 'vialhush']);
  void max; void min;
})(ObjectArt);
