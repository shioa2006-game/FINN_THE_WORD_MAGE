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
