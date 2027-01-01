/* 第二章の環境オブジェクトの土台（Phase 5.3-A-1）。
   第一章の素材一式（object-art-phase3-0-h/kit/objects.js → visual-polish-phase4-2/kit/vivid.js）のあとに読む。
   第一章の素材と部品は書きかえない。A.tower と、下の材質の帯だけを足す。

   ・W.add   … 新しい種類の登録。割れ・石化・霜・発光・夜・小さい表示は、第一章の共通の仕上げをそのまま通す
   ・W.snow  … 積もった雪。W.heap … 雪の山
   ・W.glyph … 札や柱に書く、手書きの字
   どれも足もとの中央が (0,0)、上が負。1単位が、人物の背丈265の舞台の1画素。光は左上。 */
(A => {
  'use strict';
  const { rng, clamp, lerp, mix, alpha, pathOf, fill, stroke, clip, smooth, TAU } = A, M = A.matter, E = A.soft, V = A.vivid, { el, line, shape, at, lin, quad, plank } = M;
  const { sin, cos, PI, max, min, abs, hypot, round, pow } = Math, W = A.tower = { kinds: [], groups: [] };

  // ---- 材質の帯（暗い順の6色） ----
  Object.assign(M.MAT, {
    snow:    ['#5a78b4', '#8fb0da', '#bcd6ee', '#dfeefa', '#f6fcff', '#ffffff'],   // つもった雪。影は青
    drift:   ['#4c69a4', '#7b9bcc', '#a6c3e4', '#cde0f3', '#ecf6fe', '#ffffff'],   // かきよせて固まった雪
    towerst: ['#241f3d', '#3c375c', '#5a567d', '#7f7d9e', '#aaa9bf', '#dcdbe2'],   // 名の塔の石。中は、いつも少し青い
    silver:  ['#2a2c4a', '#4b5072', '#76809f', '#a9b5cb', '#dbe5ef', '#ffffff'],   // 古い鏡と、鐘の内がわ
    bronze:  ['#2c1c30', '#573638', '#8a5a3c', '#bb8748', '#e3ba6c', '#fbeab2'],   // 鐘
    verdi:   ['#1f3a44', '#33605f', '#4f8a7e', '#7bb19c', '#b0d5bd', '#e4f3e0'],   // 緑青
    umber:   ['#2b1722', '#4a2a2d', '#6f4436', '#976546', '#c4925f', '#ecc88f'],   // すすけた古い木
    wool:    ['#74566a', '#a68896', '#d2bcbc', '#efe2d6', '#fdf7e8', '#ffffff'],   // 毛糸
    denim:   ['#14183a', '#232c5c', '#354583', '#5668a8', '#8a9ccb', '#c9d6ec'],   // マーレンの そりの紺
    grey2:   ['#4a4a5c', '#6c6d80', '#9294a5', '#b7b9c5', '#dadce2', '#f6f6f8']    // 灰色の字
  });
  ['umber', 'wool', 'denim'].forEach(k => { M.KIN[k] = 'wood'; }); ['silver', 'bronze', 'verdi'].forEach(k => { M.KIN[k] = 'metal'; });

  // ---- 登録 ----
  const words = s => new Set(String(s || '').split('+').filter(Boolean)); W.words = words;
  /* T … { id, name, size, box, draw, live, lights, anchors, face, states, seeds, slim … }（第一章の約束と同じ）
     x … つなぎ
       mat   凍ったときの受け止めかた（A.frost.MAT の名前）。false なら、霜も氷も素材が自分で描く（雪・氷・炎・水面）
       ice   結晶の束 [x, y, 大きさ, 傾き] の列。glint 反射 [x, y, 長さ] の列。foot 足もとの氷の半幅
       skins はじめに合う一つだけを使う姿。省くと PLAIN（色なし・石・焦げ・氷・炎の色・ぬれ）
       take  重ねる姿 [名前, 条件(s, 追加), 引き受ける旗]
       litStone  石と発光が重なった時の照りを原画側で描く。周囲へ落とす光は共通。
       chip・snap  割れかた（A.craft と同じ書きかた）
       hit   魔法の当たる所（アンカーの名前か [x,y]）、k 大きさの調整、held 手に持つ物、touch 人がふれる所、like 石化の明るさを借りる種類 */
  const LINK = A.LINK, SHARD = { wood: 'oak', rock: 'stone', cloth: 'wool' }, CORE = { cloth: 'paper', glass: 'china', wax: 'paper' }; // 割れ口と破片の色は、第一章の材質の名で引く
  W.add = (T, x = {}) => {
    const id = T.id, eyes = (c, o) => { if (!T.face || !words(o.state).has('awake')) return; const [a, b, q] = T.face; E.eyes(c, E.skin(o), a, b, q); };
    const body = { ...T, draw: (c, G, o = {}) => { c.save(); T.draw(c, G, o); c.restore(); if (!T.faceLive) eyes(c, o); }, shape: T.shape || (s => ({ seed: s, box: T.box })), box: typeof T.box === 'function' ? T.box : (G, o) => T.box };
    A.before.kinds[id] = body; if (x.chip) A.craft.CHIP[id] = { shard: SHARD[x.chip.core] || x.chip.core, ...x.chip, core: CORE[x.chip.core] || x.chip.core }; if (x.snap) A.craft.SNAP[id] = x.snap; if (x.like) LINK.LIKE[id] = x.like;
    if (x.mat) A.frost.SPEC[id] = { mat: x.mat, ice: x.ice || [], glint: x.glint || [], foot: x.foot || 0, extra: x.extra, bloom: x.bloom };
    const own = T.lights || (() => []), lights = (G, o = {}) => [...own(G, o), ...(words(o.state).has('aglow') ? [A.light.source(id, G, o)] : [])];
    const draw = (c, G, o = {}) => {
      const st = words(o.state), form = words(o.form), ice = st.has('ice') && x.mat, petri = st.has('stone') && !x.rock, glow = st.has('aglow') && !(x.litStone && st.has('stone')), dark = form.delete('dark') && !lights(G, o).length, small = form.delete('small');
      const q = { ...o, lod: small ? min(o.lod ?? 2, 1) : o.lod, form: form.size ? [...form].join('+') : undefined }, paint = (g, p) => A.craft.draw(id, g, G, p); if (!ice && !petri && !glow && !dark && !small) return paint(c, q);
      A.studio(c, body.box(G, o), S => {
        const p = S.page(0); paint(p.g, q); if (petri) A.light.petrify(S, p, id, G, q); if (ice) A.frost.apply(S, p, id, G, { ...o, lod: q.lod }, g => paint(g, { ...q, state: [...st].filter(k => k !== 'ice').join('+') || 'normal' }));
        if (glow) A.light.aglow(S, p, id, G, o); if (dark) A.light.dark(S, p, id, G, o); if (small) A.light.small(S, p, id, G, o, dark); return p;
      });
    };
    A.kinds[id] = { crafted: true, seeds: [1], set: 'tower', states: { normal: '通常' }, ...body, draw, lights, live: T.live && ((c, G, o = {}) => { c.save(); T.live(c, G, { ...o, t: o.t || 0, calm: o.calm ?? V.calm() }); c.restore(); if (T.faceLive) eyes(c, o); }) };
    A.TAKES[id] = { skins: x.skins || LINK.PLAIN, add: [...(x.take || []), LINK.AWAKE] }; if (x.hit) A.reach.HIT[id] = x.hit;
    A.SCALE[id] = { k: 274 / 265 * (x.k || 1), src: '5.3-A-1', why: x.why || '登録寸法のまま', ...(x.held ? { held: 1 } : {}) }; A.CONTACT[id] = x.touch || []; W.kinds.push(id); return T;
  };
  W.group = (name, note, ids) => W.groups.push({ name, note, ids });
  // もとから石の物、もとから凍っている物の姿
  const P = LINK.PLAIN, one = n => P.find(r => r[0] === n); W.ROCK = [one('pale'), one('burnt'), one('ice'), one('warm'), one('wet')]; W.NATIVE = ['native', s => s.stone, ['stone']];
  // 雪と氷。凍っているのが普通で、とけると melt。共通の氷塊や、しずくは重ねない
  W.COLD = [one('pale'), one('stone'), ['burnt', s => s.burnt, ['burnt']], ['warm', s => s.fire && s.ice, ['ice']], ['cold', s => s.ice, ['ice', 'wet']], ['melt', s => !s.ice, ['wet', 'fire']]];
  W.touch = (part, a, body, use) => ({ part, at: a, body, use, by: 'pose' });

  // ---- 字 ---- 端末の字体に左右されないよう、線で持つ。10×10 の升目
  const G = {
    な: 'M1.2 2.8H5M3.4 .8Q2.8 4 1 5.8M6.6 2.2L8.8 3.6M6.4 4.4V8Q6.2 9.4 4.4 9.2Q2.8 8.8 3.4 7.6Q5 6.6 8.8 8.8', べ: 'M.8 6.4L3.6 3.2Q4.4 2.6 5.2 3.6L9.2 8M6.8 1.2L7.6 2.6M8.5 .6L9.3 2', と: 'M3 1.2L4.2 4.8M8.4 2.6Q2.2 5 2 7.2Q2.2 9.2 8.4 8.6', け: 'M2.2 1.4Q1 5 2.2 9L3 7.6M4.4 3.6H9.4M7.4 1.2V5.4Q7.4 8 5.4 9.4', い: 'M2 2.4Q1.2 6.6 3 8.4L4 7M7.4 2.6Q8.8 4.4 8.8 6.6',
    オ: 'M1 3.4H9.2M6 .8V9Q5.4 9.4 4.4 8.4M5.8 3.6Q4.4 6.4 1.2 8', ほ: 'M2 1.4Q1 5 2 9L2.8 7.8M4.6 2.2H9.2M4.4 4.8H9.4M7 2.2V7.6Q6.8 9.2 5.2 9Q3.8 8.4 4.8 7.4Q6.6 6.6 9.2 8.8', ん: 'M4.8 1Q2.4 5.4 1.2 9Q3 5.4 4.4 5.6Q5.6 6 5.4 8Q6 9.6 7.4 8.6Q8.8 7.2 9.2 5.6', う: 'M3.4 1.4L6.6 2.2M1.8 4.8Q7.6 2.6 7.8 5.2Q7.6 8 3.8 9.4', は: 'M2 1.4Q1 5 2 9L2.8 7.8M4.4 3.6H9.4M7 1.4V7.6Q6.8 9.2 5.2 9Q3.8 8.4 4.8 7.4Q6.6 6.6 9.2 8.8', '、': 'M2 7L3.6 9',
    フ: 'M1.4 2.2H8.4Q8 6.8 2.8 9.2', ィ: 'M7.4 3.6Q5.6 6 2.4 7.2M5.4 5.6V9.4', テ: 'M2.4 1.8H7.8M1 4.6H9.2M5.4 4.6Q5.4 7.6 2.6 9.4', ダ: 'M3.6 1Q3 3.4 1 5.4M3.2 2.6H7.6Q7 7 2.2 9.4M3 5L6.2 7M8.4 .6L9 1.8M9.6 0L10.2 1.2', 六: 'M5 .8V2.8M1 3.6H9.2M3.8 5.2Q3.2 7.4 1.2 9M6.2 5.2L8.8 9', 三: 'M2 2H8.2M2.6 5.2H7.6M1.2 8.8H9', つ: 'M1 4.4Q6.4 2 8.6 4Q9.6 7.2 4 8.8',
    じ: 'M3.4 1.2V6.8Q3.8 9.4 8 7.4M6.2 2.2L7 3.6M7.8 1.6L8.6 3', ち: 'M1.6 3H8.4M4.2 1L3 6Q8.4 3.4 8 6.8Q7 9.2 3.4 9', ゃ: 'M2.2 6Q7.6 3.8 7.4 6Q7 7.2 5.6 6.8M3.6 4.4L5 9.4M4.8 3.6L5.6 4.8', 骨: 'M3 .8V3.6M3 .8H7V3.6M5 2.2H7M1.2 5V3.8H8.8V5M3 5.4V9.4M3 5.4H7V8.6Q7 9.4 6 9.2M3 6.8H7M3 8.2H7', 高: 'M5 .4V1.6M1.4 1.8H8.6M3.4 3H6.6V4.4H3.4ZM1.6 9.4V5.6H8.4V8.8Q8.2 9.6 7.4 9.2M3.8 6.8H6.2V8.2H3.8Z', 所: 'M1.2 1.4H4.6M1.8 3H4.4V5.4H1.8M1.8 3V6Q1.6 8 .8 9.4M8.6 1L6 1.8V6Q5.8 8 4.8 9.4M6 4.2H9.4M7.8 4.2V9.4', こ: 'M2.4 2.6Q5 2 8 2.8M1.8 6.6Q2 9 8.6 8.4', ろ: 'M2.2 1.8H7.6L1.6 6Q8.4 3 8.4 6.6Q7.8 9.2 3.4 9.2', き: 'M2 2.8L8 2M1.6 5L8.4 4M4.4 .6Q5.4 4.4 7.4 6.8M7.2 6.6Q2 6 2.6 8Q3.4 9.6 7.4 9.2', し: 'M3 1V6.8Q3.4 9.4 8.6 7', '・': 'M4.4 5L5 5.4', ン: 'M1.6 2L3.8 3.6M1.6 9Q6.6 7.8 9 2.6', ル: 'M3.2 1.8V4.6Q3 7.4 1 9M6 1.4V8.8Q8.2 7.8 9.4 5.6', ニ: 'M2.4 2.8H7.8M1.2 8H9', わ: 'M3 1V9.4M1.2 3.4H3.6L1 7.6Q5.4 2.6 7.6 3.6Q10 6 5.4 9.2', れ: 'M3 1V9.4M1.2 3.4H3.6L1 7.6Q4.8 2.8 6.4 3.4Q6.6 5 6 7.6Q6.2 9.6 9.4 7.8', も: 'M4.6 .8Q3.4 6 4 8Q5 9.8 7.6 8.8Q8.8 7.6 7.8 5.8M1.8 3.4H7M1.6 5.6H6.6', の: 'M5.4 2.4Q5 7 2.8 8.4Q.6 7.6 1.4 5Q3 2 6 2.2Q9.4 3 8.8 6.2Q8 8.6 5.4 9.2', '「': 'M5 5V1.4H8', '」': 'M4 5V8.6H1'
  }, ink = {}; for (const k in G) ink[k] = new Path2D(G[k]);
  // s … 字の大きさ、w … 線の太さ（画素）、down … たて書き
  W.glyph = (c, str, x, y, s, col, w = 1, down = 0) => { c.save(); c.translate(x, y); c.scale(s / 10, s / 10); c.strokeStyle = col; c.lineWidth = w * 10 / s; c.lineCap = c.lineJoin = 'round'; for (const k of str) { if (ink[k]) c.stroke(ink[k]); down ? c.translate(0, 10.6) : c.translate(k === ' ' ? 5 : 10.4, 0); } c.restore(); };
  // 読めない字の跡。小さな手書きの行
  W.scrawl = (c, R, x, y, l, col, w = .7, h = 2) => { c.strokeStyle = col; c.lineWidth = w; c.lineCap = 'round'; c.beginPath(); for (let u = 0; u < l;) { const k = R.in(1.4, 3.2); c.moveTo(x + u, y + R.pm(h * .4)); c.quadraticCurveTo(x + u + k * .5, y - R.in(.2, 1) * h, x + u + k, y + R.pm(h * .5)); if (R() < .4) { c.moveTo(x + u + k * .4, y - h * .6); c.lineTo(x + u + k * .4, y + h * .6); } u += k + R.in(.7, 1.6); } c.stroke(); };

  // 霜や氷の中の、ミラの字。字形は、実習で登録した札（lab/magic-phase5-2-b/mira.js）と同じ。(x,y) は まんなか
  const MIRA = new Path2D('M12 2v20M8.5 5L3 12l5.5 7zM15.5 5l5.5 7-5.5 7z'); W.mira = (c, x, y, s, cols, w = 2.4) => { c.save(); c.translate(x - s / 2, y - s / 2); c.scale(s / 24, s / 24); c.lineCap = c.lineJoin = 'round'; cols.forEach(([col, k, dy = 0]) => { c.save(); c.translate(0, dy); c.strokeStyle = col; c.lineWidth = w * k; c.stroke(MIRA); c.restore(); }); c.restore(); };

  // ---- 塔の しるし ---- 細い塔に、窓が一つ。いす・茶わん・ふたの蝋に使う
  const TOWER = new Path2D('M-3.2 7V-3.4H-4.4V-7.4H-2.7V-5.8H-.9V-7.4H.9V-5.8H2.7V-7.4H4.4V-3.4H3.2V7Z'); W.TOWER = TOWER;
  W.mark = (c, x, y, s, col, hole) => { c.save(); c.translate(x, y); c.scale(s, s); fill(c, TOWER, col); if (hole) { c.fillStyle = hole; c.beginPath(); c.arc(0, .4, 1.1, PI, 0); c.lineTo(1.1, 2.6); c.lineTo(-1.1, 2.6); c.fill(); } c.restore(); };

  // ---- 雪 ----
  /* 上に積もった雪。q は積もる縁の折れ線（左から右）、h は厚み。丸い盛り上がりと、下へ垂れた ふち、青い影 */
  W.snow = (c, S, R, q, h, o = {}) => {
    const s = S('snow'); let L = 0; const d = [0]; for (let i = 1; i < q.length; i++) d.push(L += hypot(q[i][0] - q[i - 1][0], q[i][1] - q[i - 1][1]));
    const pt = u => { const t = u * L; let i = 1; while (i < q.length - 1 && d[i] < t) i++; const k = (t - d[i - 1]) / ((d[i] - d[i - 1]) || 1); return [lerp(q[i - 1][0], q[i][0], k), lerp(q[i - 1][1], q[i][1], k)]; }, n = max(5, round(L / (o.step || max(6, h * 1.5)))), top = [], low = [];
    for (let i = 0; i <= n; i++) { const u = i / n, [x, y] = pt(u), e = pow(sin(clamp(u, .02, .98) * PI), .4); top.push([x, y - h * e * R.in(.72, 1.12)]); low.push([x, y + h * e * (i % 2 ? R.in(.24, .62) : R.in(0, .2)) * (o.hang ?? 1)]); }
    const p = pathOf(k => { k.moveTo(...top[0]); A.along(k, top); k.lineTo(...low[n]); A.along(k, low.slice().reverse()); k.closePath(); }), b = V.box([...top, ...low]);
    if (S.lw && o.ink !== 0) stroke(c, p, alpha(S.pale || S.stone ? S.line('stone') : '#33528c', .9), S.lw * .8); c.save(); c.translate(.5, h * .16 + .8); fill(c, p, alpha(at(s, .4), .5)); c.restore();
    fill(c, p, lin(c, 0, b.y0, 0, b.y1, [0, at(s, 4.9)], [.5, at(s, 4)], [1, at(s, 2.2)])); if (!S.lod) return p;
    clip(c, p, () => { c.save(); c.translate(-h * .12, -h * .2); line(c, low, alpha(at(s, 1.2), .5), h * .16, true); c.restore(); for (let i = 1; i < n; i += 2) { const [x, y] = top[i]; el(c, x - h * .1, y + h * .3, h * .7, h * .22, alpha('#ffffff', .8)); } }); W.spark(c, S, R, p, b, round(L / 26), .8); return p;
  };
  // 雪の面の、きらめく粒
  W.spark = (c, S, R, p, b, n, a = .9) => { if (!S.fine || S.stone || S.burnt) return; clip(c, p, () => { for (let i = 0; i < n; i++) { const x = R.in(b.x0, b.x1), y = R.in(b.y0, b.y1); if (i % 3) el(c, x, y, .6, .6, alpha('#ffffff', a)); else { c.fillStyle = alpha('#ffffff', a); c.fill(E.starPath(x, y, R.in(1.4, 2.4), 4, .2)); } } }); };
  /* 雪の山。q は輪郭の点（閉じた曲線）。左上から光、右下と足もとは青い影。plates … スコップの跡 */
  W.heap = (c, S, R, q, o = {}) => {
    const s = S(o.mat || 'snow'), p = V.closed(q), b = V.box(q), w = b.x1 - b.x0, h = b.y1 - b.y0; if (S.lw) stroke(c, p, alpha(S.pale || S.stone || S.burnt ? S.line('stone') : '#33528c', .95), S.lw); fill(c, p, lin(c, b.x0 + w * .2, b.y0, b.x0 + w * .75, b.y1, [0, at(s, 4.9)], [.42, at(s, 4)], [.8, at(s, 2.5)], [1, at(s, 1.7)])); if (!S.lod) return p;
    clip(c, p, () => {
      for (let i = 0; i < (o.lumps ?? round(w / 13)); i++) { const x = R.in(b.x0, b.x1), y = lerp(b.y0, b.y1, pow(R(), .7)), r = R.in(.05, .13) * w, k = (x - b.x0) / w; el(c, x + r * .3, y + r * .3, r, r * .5, alpha(at(s, 1.6 + (1 - k)), .32)); el(c, x, y, r * .92, r * .44, alpha(at(s, k < .55 ? 5 : 4), .75)); }
      const g = c.createLinearGradient(0, b.y1 - h * .35, 0, b.y1); g.addColorStop(0, alpha(at(s, .6), 0)); g.addColorStop(1, alpha(at(s, .6), .42)); c.fillStyle = g; c.fillRect(b.x0, b.y1 - h * .4, w, h * .5); c.save(); c.translate(1.6, 2); stroke(c, p, alpha('#ffffff', .85), 2.6); c.restore(); if (o.inner) o.inner(b);
    }); W.spark(c, S, R, p, b, round(w * h / 420)); return p;
  };
  // 小さな雪玉やかけらが、足もとにころがる
  W.crumbs = (c, S, R, spots) => { const s = S('snow'); spots.forEach(([x, y, r]) => { el(c, x + r * .3, y + r * .4, r * 1.15, r * .5, alpha('#3f5c96', .3)); el(c, x, y - r * .4, r, r * .8, at(s, 3), alpha('#3c5a94', .8), .8); el(c, x - r * .25, y - r * .62, r * .55, r * .38, at(s, 5)); }); };

  // ---- 紙の札 ---- (x,y) は まんなか
  W.tag = (c, S, x, y, w, h, r, str, o = {}) => { const pp = S(o.mat || 'paper'), p = shape([[-w, -h], [w - 1, -h - .6], [w, h - .4], [-w + .6, h]]); c.save(); c.translate(x, y); c.rotate(r); c.save(); c.translate(1, 1.6); fill(c, p, alpha('#1f1228', .4)); c.restore(); if (S.lw) stroke(c, p, S.line('paper'), S.lw * .75); fill(c, p, lin(c, -w, -h, w, h, at(pp, 4.7), at(pp, 3.5))); if (S.lod && str) { const s = o.s || h * 1.3; W.glyph(c, str, -([...str].length * s * 1.04) / 2, -s * .52, s, alpha(S.burnt ? '#0c0810' : S.plain ? at(pp, .4) : o.ink || '#4a2a4e', o.a ?? .92), o.w || 1.3); } if (o.pin) el(c, 0, -h + 1.8, 1.5, 1.5, at(S('brass'), 3.6), S.line('metal'), .8); c.restore(); };

  // ---- 立体 ---- 正面と上の面。奥行き d は、画面の縦で d*TILT ぶん
  W.box = (c, S, x0, x1, y0, y1, d, cols, R, o = {}) => { // y1 が上。z は手前 0 → 奥 -d
    const up = d * .42, sk = o.skew ?? 0, front = quad([[x0, y1], [x1, y1], [x1, y0], [x0, y0]]), top = quad([[x0 + d * .1 + sk, y1 - up], [x1 - d * .1 + sk, y1 - up], [x1, y1], [x0, y1]]), out = shape([[x0 + d * .1 + sk, y1 - up], [x1 - d * .1 + sk, y1 - up], [x1, y1], [x1, y0], [x0, y0], [x0, y1]]);
    if (S.lw && o.ink !== 0) stroke(c, out, S.line(o.kin || 'wood'), S.lw); if (!o.flat) { plank(c, top, cols, R, { v: (o.v ?? 3) + .9, lod: S.lod, knot: 0 }); const n = o.n || 1; for (let i = 0; i < n; i++) plank(c, M.part(front, 0, 1, i / n, (i + 1) / n), cols, R, { v: (o.v ?? 3) - .15 - i * .08, lod: S.lod, knot: o.knot ?? .2 }); } return { front, top, out };
  };
  // 光のにじみ。live で使う。中心ほど濃い、輪の見えない丸
  W.halo = (c, x, y, r, col, a) => { if (a <= .01) return; const g = c.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, alpha(col, a)); g.addColorStop(.35, alpha(col, a * .45)); g.addColorStop(.7, alpha(col, a * .12)); g.addColorStop(1, alpha(col, 0)); c.fillStyle = g; c.fillRect(x - r, y - r, r * 2, r * 2); };
  /* 番号（seed）。同じ種類でも、置く場所で絵がちがう物だけ。seedOf(種類, 個体ID, places.js の追加) */
  W.SEED = {}; W.seedOf = (kind, id, o = {}) => o.seed || (W.SEED[kind] ? W.SEED[kind](id, o) : 1);
  void abs; void mix; void smooth;
})(ObjectArt);
