/* 単位1の3種の舞台（Phase 3.0-G）。3.0-D・E・F の舞台を読み込み、3種の状態と置き場所だけを外側から足す。 */
((A, H) => {
  'use strict';
  const W = A.stage, P = H.pen;
  Object.assign(W.VERS, { f: '3.0-G' }); // 描く版の印は 3.0-F と同じ 'f'。now は本編の今の絵
  // ---- 状態 ---- 言葉の列を本編の法則に渡して作る。起きない変化は一覧に入らない
  const S = { up: ['浮遊', 'ruf'], big: ['巨大化', 'gran'], fire: ['発火', 'ig'], burnt: ['焦げ', 'sil ig ig- sil-'], wet: ['水ぬれ', 'ak'], ice: ['凍結', 'ak ig-'], stone: ['石化', 'tera'], light: ['発光', 'lumi'], hurt: ['ひび', 'sana-'], life: ['命が宿る', 'vita'], hid: ['影だけ', 'nil'] }, only = (...k) => Object.fromEntries(k.map(q => [q, S[q]]));
  const OWN = {
    roofkite: { normal: ['軒に引っかかる', ''], up: ['空へ上がる', 'ruf'], ...only('big', 'fire', 'burnt', 'wet', 'ice', 'stone', 'light', 'hurt'), icehurt: ['破れて凍った', 'sana- ak ig-'], ...only('life', 'hid') },
    oldlamp: { pale: ['光の言葉を失う', 'lumi-', { pale: 1 }], normal: ['点灯', ''], off: ['消灯', 'lumi-'], dazzle: ['まぶしく光る', 'lumi'], fire: ['火でともす', 'lumi- ig'], ...only('up', 'big', 'wet', 'ice', 'stone', 'hurt'), offhurt: ['消えて割れた', 'lumi- sana-'], ...only('life', 'hid') },
    pumpkin: { normal: ['通常', ''], bloom: ['花が咲く', 'sil'], wet: ['水をすって育つ', 'ak'], up: ['浮遊', 'ruf'], big: ['巨大化', 'gran'], fire: ['発火', 'ig'], burnt: ['枯れ・焦げ', 'sil-'], ice: ['凍結', 'ak ig-'], icebloom: ['花ごと凍結', 'sil ak ig-'], ...only('stone', 'light', 'hurt'), icehurt: ['割れて凍った', 'sana- ak ig-'], ...only('life', 'hid') }
  };
  const FLAG = {}, flags0 = W.flags;
  for (const kind of A.UNIT1) { W.KINDS[kind] = { name: A.kinds[kind].name, now: 1, k0: 1, k: A.SCALE[kind].k, seed: 1, set: 'unit1' }; W.NAMES[kind] = A.kinds[kind].name; W.STATES[kind] = {}; FLAG[kind] = {}; for (const st in OWN[kind]) { const [label, words, extra] = OWN[kind][st], f = W.cast(kind, words, extra); if (f.bad) continue; W.STATES[kind][st] = [label, words]; FLAG[kind][st] = f; } }
  W.flags = (kind, st) => FLAG[kind] ? FLAG[kind][st] || FLAG[kind].normal : flags0(kind, st);
  // 屋根の凧は、本編と同じく地面の影を持たない
  const shadow0 = W.shadow; W.shadow = (c, it, t) => { if (it.kind !== 'roofkite' || /land/.test(it.form || '')) shadow0(c, it, t); };
  // 影だけになった凧は、地面ではなく、うしろの屋根と壁に影が残る（展示での見せ方。本編の処理は変えていない）
  const draw0 = W.draw; W.draw = (c, it, t, o = {}) => { const f = it.kind === 'roofkite' && it.ver !== 'now' ? W.flags(it.kind, it.state) : null; if (!f || !f.s.hid || f.s.up) return draw0(c, it, t, o); const v = W.view(it, t), r = 3, cv = P.canvas(150 * r, 170 * r), g = cv.getContext('2d'); g.scale(r, r); g.translate(72, 110); A.paint(g, 'roofkite', 1, { ...W.options(it, o, t), shadow: false }); g.globalCompositeOperation = 'source-in'; g.fillStyle = '#23205a'; g.fillRect(-80, -120, 170, 190); c.save(); c.translate(it.x + 4 * v.k, it.y + 6 * v.k); c.scale(v.k, v.k); c.globalAlpha *= .42; c.drawImage(cv, -72, -110, 150, 170); c.restore(); cv.width = 0; };
  // 見本の軒。素材の一部ではなく、背景の代わりに後ろへ置く。(0,0) は凧の足もと
  W.eave = (c, w = 74) => { const y = A.parts.roofkite.EAVE, ink = '#3a1f2b'; c.save(); c.lineJoin = 'round'; P.p(c, `M${-w} ${y - 4}L${-w + 14} ${y - 52}H${w - 14}L${w} ${y - 4}Z`, '#8d97a8', ink, 2); for (let r = 0; r < 4; r++) for (let i = -5; i <= 5; i++) { const x = i * 13 + (r % 2 ? 6.5 : 0), v = y - 8 - r * 12, k = 1 - r * .05; if (Math.abs(x * k) > w - 12 - r * 3.6) continue; P.p(c, `M${(x - 6.5) * k} ${v - 6}Q${x * k} ${v + 4} ${(x + 6.5) * k} ${v - 6}`, null, '#6b7488', 1.3); } P.p(c, `M${-w - 4} ${y - 5}H${w + 4}V${y + 5}H${-w - 4}Z`, '#9a6a48', ink, 2); P.p(c, `M${-w - 2} ${y - 3}H${w + 2}`, null, '#c8976a', 1.4); c.restore(); };
})(ObjectArt, HV);
