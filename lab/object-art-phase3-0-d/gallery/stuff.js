/* H 材質の見本。素材の一部を拡大し、材質の帯（6色）と、状態ごとの帯の置き換えを並べる。 */
((A, H) => {
  'use strict';
  const P = H.pen, W = A.stage, V = A.view, { ceil, floor } = Math, FONT = '"Yu Gothic UI","Hiragino Sans",Meiryo,sans-serif';
  /* 見本 [種類, 番号, 状態, 中心x, 中心y, 倍率]。座標は素材の座標 */
  const S = V.STUFF = {
    wood: { name: '木', bands: ['oak', 'walnut', 'pine', 'grey'], shots: [['crate', 1, 'normal', -6, -30, 5.2], ['barrel', 1, 'normal', 2, -38, 4.6]], note: '木目に沿った細い光。板の継ぎ目と角の欠けに暗い色を入れます。' },
    stone: { name: '石', bands: ['stone', 'moss'], shots: [['well', 1, 'normal', -6, -26, 4.2], ['rock', 1, 'normal', -14, -44, 3.6]], note: '面ごとに一段ずつ明るさを変えます。照り返しはなく、角だけが明るい。' },
    metal: { name: '金属', bands: ['iron', 'brass'], shots: [['pole', 1, 'normal', 0, -84, 4.4], ['barrel', 1, 'normal', -14, -56, 7]], note: '暗い地に、細く強い光。明るい線のすぐ隣に、いちばん暗い線を置きます。' },
    china: { name: '陶器', bands: ['china', 'clay'], shots: [['teacup', 1, 'normal', 0, -16, 7.6], ['pot', 1, 'normal', 0, -18, 6.4]], note: '釉のある白磁は丸く小さな照り、素焼きは広くやわらかな光。' },
    glass: { name: 'ガラス', bands: ['glass', 'lamp'], shots: [['pole', 1, 'normal', 0, -132, 6.2], ['pole', 1, 'lit', 0, -132, 6.2]], note: '斜めの映りこみと、縁の明るさ。灯がつくと内側から色が変わります。' },
    hide: { name: '革', bands: ['wine', 'teal', 'olive', 'ochre', 'plum', 'navy'], shots: [['bookpile', 1, 'normal', -4, -34, 4.8], ['bookpile', 2, 'normal', -4, -36, 4.8]], note: '背の丸みに幅の広い鈍い照り。角のすれと金の箔で、使われた跡を出します。' },
    paper: { name: '紙', bands: ['paper'], shots: [['book', 1, 'normal', 4, -24, 5.4], ['book', 2, 'normal', 4, -24, 5.4]], note: '照りを入れず、ページの重なりを細い線で。谷へ向かって暖かい影が落ちます。' },
    plant: { name: '植物', bands: ['leaf', 'petal', 'moss'], shots: [['bush', 1, 'normal', -6, -40, 4.2], ['pot', 1, 'bloom', 0, -66, 6]], note: '葉のまとまりごとに明暗をつけ、手前の数枚だけ葉脈まで描きます。' }
  };
  const chips = (c, S0, x, y, w, h) => S0.forEach((name, j) => A.matter.MAT[name].forEach((col, i) => { c.fillStyle = col; c.fillRect(x + w / 6 * i, y + (h + 3) * j, w / 6 + .5, h); }));
  function crop(c, s, shot, x, y, w, h, state, d) {
    const [kind, no, st, cx, cy, m0] = shot, m = m0 * h / 300; c.save(); P.rr(c, x, y, w, h, 12, s.bg === 'night' ? '#33325288' : '#e9e1cb', null); c.clip(); c.translate(x + w / 2 - cx * m, y + h / 2 - cy * m); c.scale(m, m);
    const it = { kind, seed: no, state: state || st, ver: 'd', k: 1, x: 0, y: 0, flat: true, still: true, lift: 0 }; W.shadow(c, it, s.t); W.draw(c, it, s.t, { lod: s.lod, cache: false }); c.restore();
    c.save(); P.rr(c, x, y, w, h, 12, null, '#b9a27c', 1.5); c.restore();
  }
  const wrap = (c, str, x, y, w, size, col) => { c.font = `500 ${size}px ${FONT}`; c.fillStyle = col; c.textAlign = 'left'; c.textBaseline = 'middle'; let l = ''; for (const ch of str) { if (c.measureText(l + ch).width > w) { c.fillText(l, x, y); y += size * 1.5; l = ''; } l += ch; } c.fillText(l, x, y); };
  V.matter = (c, s, hit, d) => {
    const ink = d.dark(s) ? '#ffe9bd' : '#3a3450', sub = d.dark(s) ? '#d9cfe6' : '#6a5b52', amb = s.bg !== 'alpha' && W.ambient(null, s.time);
    if (s.stuff === 'all') {
      Object.entries(S).forEach(([key, m], i) => { const x = 22 + (i % 4) * 394, y = 20 + floor(i / 4) * 440; crop(c, s, m.shots[0], x, y, 374, 296); hit.push({ id: 'stuff', key, x, y, w: 374, h: 420 }); });
      if (amb) { c.save(); c.globalCompositeOperation = 'multiply'; c.fillStyle = amb; c.fillRect(0, 0, 1600, 900); c.restore(); }
      Object.values(S).forEach((m, i) => { const x = 22 + (i % 4) * 394, y = 20 + floor(i / 4) * 440; d.text(c, m.name, x + 2, y + 324, 25, ink, 'left', 700); chips(c, m.bands.slice(0, 2), x + 120, y + 310, 254, 13); wrap(c, m.note, x + 2, y + 361, 368, 15, sub); }); return;
    }
    const m = S[s.stuff], sts = ['wet', 'ice', 'stone', 'burnt', 'hurt', 'pale'].filter(st => W.STATES[m.shots[0][0]][st]); crop(c, s, m.shots[0], 30, 74, 520, 420); crop(c, s, m.shots[1], 30, 510, 520, 360);
    const cols = 3; sts.forEach((st, i) => crop(c, s, m.shots[0], 590 + (i % cols) * 332, 74 + floor(i / cols) * 290, 312, 236, st));
    if (amb) { c.save(); c.globalCompositeOperation = 'multiply'; c.fillStyle = amb; c.fillRect(0, 0, 1600, 900); c.restore(); }
    d.text(c, m.name, 32, 40, 32, ink, 'left', 700); wrap(c, m.note, 120, 41, 800, 18, sub); sts.forEach((st, i) => d.text(c, W.STATES[m.shots[0][0]][st][0], 590 + (i % cols) * 332 + 156, 74 + floor(i / cols) * 290 + 256, 18, ink));
    m.bands.forEach((name, j) => { const h = Math.min(30, 180 / m.bands.length - 4), y = 680 + j * (h + 4); d.text(c, name, 590, y + h / 2, 15, sub, 'left'); chips(c, [name], 660, y, 912, h); });
  };
})(ObjectArt, HV);
