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
