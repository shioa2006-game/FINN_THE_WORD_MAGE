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
