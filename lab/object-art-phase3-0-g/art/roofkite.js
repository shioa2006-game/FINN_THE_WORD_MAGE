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
