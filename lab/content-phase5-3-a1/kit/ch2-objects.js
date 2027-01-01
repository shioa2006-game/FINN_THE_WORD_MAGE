/* 第二章の環境オブジェクト（Phase 5.3-A-1、生成物）。もとは lab/content-phase5-3-a1/art/。直すときは もとを直して tools/bundle.py。
   先に読むもの：js/core.js → js/pen.js → object-art-phase3-0-h/kit/objects.js → visual-polish-phase4-2/kit/vivid.js */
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
/* 名の塔　一層の棚の、なくしたもの八つ。どれも、だれかの手の大きさと、使いこんだ跡がちがう。
   棚の板に足もとが乗る。影は棚の上に狭く落とす（呼ぶ側は form:'table' を渡す）。 */
(A => {
  'use strict';
  const { rng, lerp, alpha, pathOf, fill, stroke, clip, sliver, TAU } = A, M = A.matter, E = A.soft, B = A.brush, W = A.tower, V = A.vivid, { at, line, lin, el, shape, lathe, barrelLight, rivet } = M, { sin, cos, PI, max, min } = Math;
  const box = (x0, x1, y0, y1) => ({ x0, x1, y0, y1 });

  // ---- 片方のくつ下 ---- 口がくたりと折れて、つま先が右。かかとと つま先だけ、ちがう毛糸でつくろってある
  {
    const OUT = new Path2D('M-20 -50C-12 -56 5 -56 11 -51C12 -42 8 -31 9 -23C15 -20 25 -17 27 -9C28 -2 23 0 16 0H-6C-15 0 -20 -5 -19 -13C-18 -24 -23 -36 -20 -50Z');
    const draw = (c, G, o) => {
      const S = E.skin(o), a = S('wool'), b = S('red'), d = S('teal'), ink = S.ink('cloth'), R = rng(3, 11); E.ground(c, S, 56, 0, 3, 5); if (S.lw) stroke(c, OUT, ink, S.lw); fill(c, OUT, lin(c, -20, -40, 24, 0, at(a, 4), at(a, 3), at(a, 1.7)));
      clip(c, OUT, () => {
        // しま。編み目の波にそって、少し ゆがむ
        [-39, -29, -19].forEach((y, i) => { const q = [[-26, y + 3], [-12, y + 5], [4, y + 3], [16, y]]; line(c, q, at(i % 2 ? d : b, 2.7), 5.4, true); if (S.lod) line(c, q.map(k => [k[0], k[1] - 1.8]), alpha(at(i % 2 ? d : b, 4), .7), 1, true); });
        const heel = B.path('M-24 -16C-14 -18 -8 -10 -7 2H-26Z'), toe = B.path('M15 -20C14 -12 14 -6 17 4H32V-20Z'); fill(c, heel, at(b, 2.5)); fill(c, toe, at(d, 2.7)); if (S.lod) { stroke(c, heel, alpha(at(b, .6), .7), .8); stroke(c, toe, alpha(at(d, .6), .7), .8); }
        if (S.fine) { c.strokeStyle = alpha(at(a, .8), .34); c.lineWidth = .7; c.beginPath(); for (let y = -44; y < 2; y += 3.4) for (let x = -22; x < 30; x += 3.6) { c.moveTo(x, y); c.lineTo(x + 1.6, y + 1.8); c.lineTo(x + 3.2, y); } c.stroke(); }
        const g = lin(c, -20, 0, 26, 0, alpha('#fff6e0', .28), alpha('#fff6e0', 0), alpha('#2a1838', .3)); c.fillStyle = g; c.fillRect(-26, -60, 60, 64);
      });
      const cuff = B.path('M-22 -51C-13 -58 7 -58 13 -52C14 -47 13 -43 12 -41C3 -46 -12 -45 -21 -39C-22 -43 -23 -47 -22 -51Z'); if (S.lw) stroke(c, cuff, ink, S.lw * .8); fill(c, cuff, lin(c, -22, 0, 13, 0, at(b, 3.7), at(b, 2.9), at(b, 1.8))); el(c, -4.6, -52.6, 14, 2.4, alpha(at(b, .5), .8));
      if (S.lod) { for (let i = 0; i < 9; i++) { const u = i / 8, x = lerp(-20, 11.6, u), y = -46 - sin(u * PI) * 5; line(c, [[x, y - 3.4], [x + .4, y + 3.6]], alpha(at(b, 1), .5), .8); } W.glyph(c, 'オ', -8.4, -53.4, 8.8, alpha(S.plain ? at(a, 4.8) : '#fff6dc', .96), 1.5);
        line(c, [[11, -51], [16, -54], [15, -47], [19, -44]], ink, 1.6, true); line(c, [[11, -51], [16, -54], [15, -47], [19, -44]], at(b, 3.4), .8, true); [[-14, -9], [-11, -5]].forEach(([x, y]) => { line(c, [[x - 2, y - 2], [x + 2, y + 2]], at(a, 4.4), .9); line(c, [[x + 2, y - 2], [x - 2, y + 2]], at(a, 4.4), .9); }); }
      void R;
    };
    W.add({ id: 'lostsock', name: '片方のくつ下', size: [58, 56], box: box(-32, 38, -64, 10), draw, anchors: () => ({ cuff: [-4, -52], center: [-2, -26] }), face: [-4, -27, { k: .85, gap: 7, mouth: 8 }], states: { normal: '片方だけ', wet: 'ぬれる' } },
      { mat: 'wicker', ice: [[-14, 2, 7, -.3], [20, 2, 6, .3]], glint: [[-10, -30, 9]], foot: 24, hit: 'center', like: 'basket', held: 1, why: '小さな子の片足', touch: [W.touch('はき口', [-4, -52], [.4, .5], 'つまんで持つ')], chip: { core: 'cloth', plain: 1, thin: .8, hole: [[-9, -33], [-2, -36], [4, -30], [1, -24], [5, -18], [-3, -19], [-8, -23]], inner: (g, S) => { g.fillStyle = at(S('red'), .3); g.fillRect(-20, -46, 40, 40); }, shards: [] } });
  }

  // ---- 片方の手袋 ---- 巨人の手袋。苔を編んだもの。手のひらに、はこべの花が咲いている
  {
    const HAND = 'M-24 -20C-30 -31 -35 -40 -42 -46C-47 -52 -40 -59 -33 -55C-28 -52 -24 -46 -21 -43C-23 -55 -25 -65 -22 -74C-19 -81 -10 -80 -9 -72C-8 -64 -8 -56 -6 -51C-6 -61 -6 -72 -3 -79C1 -86 10 -83 10 -75C10 -66 8 -58 8 -51C11 -60 14 -69 18 -74C24 -79 31 -73 28 -66C25 -57 21 -50 20 -43C24 -49 29 -55 34 -56C41 -57 43 -49 39 -44C33 -36 28 -28 25 -19Z';
    const OUT = new Path2D(HAND), CUFF = new Path2D('M-29 -22C-14 -17 14 -17 29 -22C32 -15 32 -7 30 0C14 5 -14 5 -30 0C-32 -7 -32 -15 -29 -22Z');
    const draw = (c, G, o) => {
      const S = E.skin(o), g = S('moss'), t = S('bark'), ink = S.line('leaf'), R = rng(7, 31); E.ground(c, S, 74, 1, 1, 6); if (S.lw) stroke(c, OUT, ink, S.lw); fill(c, OUT, lin(c, -34, -70, 28, -12, [0, at(g, 4)], [.4, at(g, 3)], [1, at(g, 1.5)]));
      clip(c, OUT, () => {
        for (let i = 0; i < 26; i++) { const x = R.in(-44, 42), y = R.in(-84, -16), r = R.in(3, 6.4); el(c, x, y, r, r * .8, alpha(at(g, x < 0 ? 4.2 : 2.6), .4)); el(c, x + 1, y + 2, r * .8, r * .6, alpha(at(g, 1), .22)); }
        // 編み目。太い山形が列になる
        if (S.lod) for (let y = -80; y < -14; y += 5.4) for (let x = -44; x < 44; x += 7.4) { line(c, [[x, y], [x + 3.6, y + 3.4], [x + 7.2, y]], alpha(at(g, .6), .55), 1.2, true); if (S.fine) line(c, [[x + .4, y - 1.2], [x + 3.7, y + 2], [x + 7, y - 1.2]], alpha(at(g, 4.6), .5), .7, true); }
        [[-23, -44, -26, -30], [-6, -50, -7, -36], [8, -50, 7, -36], [20, -43, 17, -30]].forEach(([a, b, d, e]) => line(c, [[a, b], [(a + d) / 2 + 1, (b + e) / 2], [d, e]], alpha(at(g, .3), .6), 1.6, true));
      });
      if (S.lw) stroke(c, CUFF, ink, S.lw); fill(c, CUFF, lin(c, -30, 0, 30, 0, at(g, 3.5), at(g, 3.8), at(g, 1.6)));
      clip(c, CUFF, () => { for (let i = 0; i < 13; i++) { const u = i / 12, x = lerp(-29, 29, u); line(c, [[x, -24], [x * 1.04, 5]], alpha(at(g, .6), .6), 1.8); if (S.lod) line(c, [[x + 1.8, -20], [x * 1.04 + 1.8, 3]], alpha(at(g, 4.8), .5), .9); } });
      if (S.lod) { // 根もとの枯れ草と、はこべ
        E.cord(c, [[-29, -12], [-10, -8], [12, -8], [30, -12]], 2.4, S('rope'), S, { lw: 1.4 }); [[30, -12], [38, -7]].slice(0, 1).forEach(() => { E.cord(c, [[24, -10], [32, -5], [33, 3]], 1.8, S('rope'), S, { lw: 1.2 }); });
        if (!S.burnt) [[-12, -30, 4.2], [3, -36, 3.4], [15, -26, 4], [-4, -22, 3]].forEach(([x, y, r], i) => { B.leafy(c, S, x, y, i * 1.9 + .4, 7, .3, 1, S('leaf'), 3.4, { ink: .4 }); B.leafy(c, S, x, y, i * 1.9 + 3.2, 6, .3, 1, S('leaf'), 2.8, { ink: .4 }); A.flower(c, x, y, r, S.stone || S.pale ? 'stone' : 'white', i, .8, S.lod, S.line('leaf')); }); }
      void t;
    };
    W.add({ id: 'lostglove', name: '片方の手袋', size: [92, 84], box: box(-54, 50, -94, 16), draw, anchors: () => ({ cuff: [0, -8], center: [0, -36], tip: [2, -80] }), face: [0, -31, { k: 1.25, gap: 11, mouth: 10 }], states: { normal: '巨人の手袋' } },
      { mat: 'plant', ice: [[-28, 3, 10, -.3], [26, 4, 8, .3]], glint: [[-4, -62, 10]], foot: 34, hit: 'center', like: 'basket', why: 'フィンの頭が すっぽり入る大きさ', touch: [W.touch('手首の ひも', [0, -10], [.35, .5], '両手でかかえる')], chip: { core: 'wood', plain: 1, thin: .8, hole: [[-16, -44], [-8, -48], [-2, -42], [4, -45], [2, -36], [6, -30], [-3, -31], [-9, -26], [-12, -34]], inner: (g, S) => { g.fillStyle = at(S('soil'), .6); g.fillRect(-30, -60, 60, 50); }, shards: [] } });
  }

  // ---- 塔の髪かざり ---- 紙と針金。七本の塔が、輪の上に一列。まんなかの一本が、いちばん高い
  {
    const T7 = [[-32, 17, 'paper', -.12], [-23, 22, 'red', -.08], [-12, 26, 'paper', -.04], [0, 33, 'ochre', 0], [12, 25, 'teal', .05], [23, 21, 'paper', .08], [32, 16, 'violet', .14]];
    const draw = (c, G, o) => {
      const S = E.skin(o), wire = S('iron'), pp = S('paper'), ink = S.line('paper'), rib = S('velvet'); E.ground(c, S, 74, 0, 0, 5);
      // 輪のうしろ半分
      line(c, V.arc(0, -8, 35, 8, PI, TAU), S.line('metal'), 3.4, true); line(c, V.arc(0, -8, 35, 8, PI, TAU), at(wire, 3), 1.5, true);
      T7.forEach(([x, h, mat, r], i) => { const w = i === 3 ? 6 : 4.9, y = -4 + (1 - (x / 35) ** 2) * 4, col = S(mat), p = pathOf(k => { const H = h; [[-w, 0], [-w, -H + 5], [-w * 1.25, -H + 5], [-w * 1.25, -H], [-w * .6, -H], [-w * .6, -H + 2.4], [w * .6 - w * .9, -H + 2.4], [w * -.3, -H], [w * .3, -H], [w * .3, -H + 2.4], [w * .6, -H + 2.4], [w * .6, -H], [w * 1.25, -H], [w * 1.25, -H + 5], [w, -H + 5], [w, 0]].forEach((q, j) => j ? k.lineTo(...q) : k.moveTo(...q)); k.closePath(); });
        c.save(); c.translate(x, y - 3); c.rotate(r); if (S.lw) stroke(c, p, ink, S.lw * .85); fill(c, p, lin(c, -w, 0, w, 0, at(col, 4.2), at(col, 3.4), at(col, 2.4)));
        if (S.lod) { line(c, [[w * .1, -1], [w * .1, -h + 5]], alpha(at(col, 1), .35), .7); c.fillStyle = i === 3 ? at(S('sun'), 3.4) : alpha(at(col, .4), .85); c.beginPath(); c.arc(0, -h * .56, 1.7, PI, 0); c.lineTo(1.7, -h * .56 + 3.6); c.lineTo(-1.7, -h * .56 + 3.6); c.fill(); line(c, [[-w + .6, -1], [-w + .6, -h + 6]], alpha(at(col, 5), .8), .8); line(c, [[-w * .5, 1], [-w * .5, -4], [w * .5, -4], [w * .5, 1]], at(wire, 3.6), .8); } c.restore(); });
      // 手前の輪。布を巻いてある
      const front = V.arc(0, -8, 35, 8, 0, PI); line(c, front, S.line('wood'), 6.6, true); line(c, front, at(rib, 2.4), 4.6, true); if (S.lod) { line(c, front.map(q => [q[0], q[1] - 1.2]), alpha(at(rib, 4), .8), 1, true); front.forEach(([x, y], i) => { if (i % 3 === 1) line(c, [[x - 1.2, y - 2.2], [x + 1.4, y + 2.2]], alpha(at(rib, .6), .7), .9); }); }
      line(c, [[34, -8], [39, -3], [36, 2], [40, 5]], S.line('metal'), 2, true); line(c, [[34, -8], [39, -3], [36, 2], [40, 5]], at(wire, 4), .9, true); void pp;
    };
    W.add({ id: 'lostcrown', name: '塔の髪かざり', size: [74, 46], box: box(-46, 48, -48, 12), draw, anchors: () => ({ center: [0, -18], tip: [0, -40] }), face: [0, -2, { k: .8, gap: 8 }], states: { normal: '七本の塔' } },
      { mat: 'paper', ice: [[-30, 3, 7, -.3], [30, 3, 6, .3]], glint: [[0, -22, 7]], foot: 34, hit: 'center', like: 'kite', held: 1, why: '子どもの頭にのる輪', touch: [W.touch('輪', [0, -4], [.8, .95], '頭にのせる')], chip: { core: 'paper', plain: 1, thin: .8, hole: [[17, -16], [22, -20], [29, -14], [34, -20], [32, -30], [20, -34], [15, -26]], shards: [], scraps: [[26, 5, 8, 3], [-12, 7, 7, -3]] } });
  }

  // ---- 木の笛 ---- パンの形。三つの切れ目が焼き目で、四つの穴が指の穴。左が吹き口
  {
    const OUT = new Path2D('M-34 -15C-34 -20 -29 -21 -25 -21C-20 -32 -5 -36 9 -35C24 -34 35 -27 35 -16C35 -5 22 0 6 0C-9 0 -21 -3 -25 -10C-30 -10 -34 -11 -34 -15Z');
    const draw = (c, G, o) => {
      const S = E.skin(o), w = S('crust'), p = S('pine'), ink = S.line('wood'), R = rng(4, 71); E.ground(c, S, 66, 0, 2, 5); if (S.lw) stroke(c, OUT, ink, S.lw); fill(c, OUT, lin(c, -8, -36, 8, 2, [0, at(w, 4.2)], [.45, at(w, 3)], [1, at(w, 1.4)]));
      clip(c, OUT, () => {
        fill(c, B.path('M-40 -30H-24V4H-40Z'), alpha(at(p, 3.6), .9)); line(c, [[-24, -23], [-22.6, -15], [-24, -7]], alpha(ink, .8), 1.3, true); if (S.lod) { for (let i = 0; i < 8; i++) { const y = -31 + i * 4; line(c, [[-22, y + R.pm(1)], [0, y - 2 + R.pm(1.4)], [32, y + R.pm(1.6)]], alpha(at(w, i < 3 ? 1.8 : .8), .32), .8, true); } el(c, -7, -30, 13, 2.4, alpha('#fff2cc', .5), 0, 0, -.12); }
        // パンの切れ目
        [[-10, -27, 6], [4, -29, 7], [18, -26, 6]].forEach(([x, y, l]) => { const q = [[x - 2, y + 10], [x + 1, y + 3], [x + l, y - 2]]; line(c, q, at(w, .9), 5, true); line(c, q, at(S('crumb'), 3), 3, true); if (S.lod) line(c, q.map(k => [k[0] - .8, k[1] - .5]), at(S('crumb'), 4.6), 1, true); });
      });
      [[-13, -8], [-2, -6.4], [9, -6.4], [20, -8.4]].forEach(([x, y]) => { el(c, x, y, 2.7, 2.1, at(w, .2)); if (S.lod) { c.strokeStyle = alpha(at(w, 4.8), .8); c.lineWidth = .9; c.beginPath(); c.ellipse(x, y + .5, 2.8, 2.2, 0, .2, PI - .2); c.stroke(); } }); el(c, -33, -15.4, 1.6, 2.6, at(w, .2), ink, .8);
      line(c, [[33, -20], [40, -24], [42, -15], [37, -9]], ink, 2.6, true); line(c, [[33, -20], [40, -24], [42, -15], [37, -9]], at(S('rope'), 3.4), 1.3, true);
    };
    W.add({ id: 'lostflute', name: '木の笛', size: [70, 38], box: box(-42, 50, -44, 10), draw, anchors: () => ({ mouth: [-34, -15], center: [2, -17] }), face: [8, -20, { k: .75, gap: 8, mouth: 8 }], states: { normal: 'パンの形' } },
      { mat: 'wood', ice: [[-24, 2, 7, -.3], [27, 2, 6, .3]], glint: [[-4, -20, 8]], foot: 28, hit: 'center', held: 1, why: '子どもの両手におさまる', touch: [W.touch('吹き口', [-34, -15], [.72, .8], '口にあてる')], chip: { core: 'wood', plain: 1, lip: 6, hole: [[12, -38], [15, -30], [20, -26], [24, -29], [29, -23], [38, -22], [38, -38]], inner: (g, S) => { g.fillStyle = at(S('crust'), .1); g.fillRect(8, -40, 30, 24); }, shards: [[36, 4, 5], [42, 6, 3]] } });
  }

  // ---- 片眼鏡 ---- 折りたたみの柄と、長いくさり。硝子のむこうの棚が、すこし大きく見える
  {
    const X = -2, Y = -36, r = 17; const links = [[13, -28], [20, -20], [20, -9], [12, -3], [0, -2], [-12, -3], [-19, -6]];
    const draw = (c, G, o) => {
      const S = E.skin(o), g = S('brass'), gl = S('glass'), ink = S.line('metal'); E.ground(c, S, 44, 0, 0, 4.4);
      line(c, [[X, Y + r], [X - 2, -8], [X - 5, -.5]], ink, 6, true); line(c, [[X, Y + r], [X - 2, -8], [X - 5, -.5]], at(g, 2.5), 3.6, true); if (S.lod) line(c, [[X - 1, Y + r], [X - 3, -8], [X - 6, -1]], at(g, 4.4), 1, true); el(c, X - 1, Y + r + 2, 4.4, 3.4, at(g, 3), ink, 1.3);
      if (S.lod) el(c, X, Y, r - 2, r - 2, alpha(at(gl, 4), .22)); c.save(); c.beginPath(); c.arc(X, Y, r - 2, 0, TAU); c.clip(); c.fillStyle = lin(c, X - r, Y - r, X + r, Y + r, alpha(at(gl, 5), .75), alpha(at(gl, 3.6), .28), alpha(at(gl, 2), .5)); c.fillRect(X - r, Y - r, r * 2, r * 2); c.restore();
      c.lineWidth = 5.4; c.strokeStyle = ink; c.beginPath(); c.arc(X, Y, r, 0, TAU); c.stroke(); c.lineWidth = 3.2; c.strokeStyle = lin(c, X - r, Y - r, X + r, Y + r, at(g, 4.8), at(g, 3), at(g, 1.4)); c.stroke(); if (S.lod) { c.lineWidth = .8; c.strokeStyle = alpha(at(g, .6), .8); c.beginPath(); c.arc(X, Y, r - 1.8, 0, TAU); c.stroke(); }
      if (!S.plain) { c.fillStyle = '#ffffffd8'; c.beginPath(); sliver(c, X - 11, Y - 1, X - 2, Y - 12, 2.4, -3); c.fill(); el(c, X + 7, Y + 7, 2.4, 1.2, '#ffffff90', 0, 0, -.7); }
      const pts = E.spline(links, 6); for (let i = 0; i < pts.length; i += S.lod ? 1 : 2) { const [x, y] = pts[i]; el(c, x, y, 2, 1.4, at(g, i % 2 ? 3.8 : 2.2), ink, .9, i); } el(c, 14, -31, 2.6, 2.6, at(g, 3.6), ink, 1.1); el(c, -20, -5, 3.2, 3, at(g, 3.4), ink, 1.1); rivet(c, -20, -5, .9, g);
    };
    const live = (c, G, o) => { const S = E.skin(o); if (S.plain || S.ice || o.calm) return; const u = o.t * .22 % 1; if (u > .3) return; const k = u / .3; c.save(); c.beginPath(); c.arc(X, Y, r - 2, 0, TAU); c.clip(); c.fillStyle = alpha('#ffffff', .55 * sin(k * PI)); c.beginPath(); const x = X - r * 1.6 + k * r * 3; c.moveTo(x, Y + r); c.lineTo(x + 9, Y - r); c.lineTo(x + 15, Y - r); c.lineTo(x + 6, Y + r); c.fill(); c.restore(); };
    W.add({ id: 'lostlens', name: '片眼鏡', size: [46, 60], box: box(-30, 30, -60, 10), draw, live, anchors: () => ({ glass: [X, Y], center: [X, Y] }), face: [X, Y, { k: .8, gap: 7, mouth: 7 }], states: { normal: '棚にもたせてある' } },
      { mat: 'metal', ice: [[-15, 1, 6, -.3], [16, 1, 5, .3]], glint: [[X, Y, 10]], foot: 20, hit: 'glass', like: 'rlamp', held: 1, why: '大人の目のくぼみに はまる輪', touch: [W.touch('柄', [X - 2, -10], [.78, .86], '目にあてる')], chip: { core: 'china', plain: 1, thin: 1, hole: [[X - 3, Y - 14], [X + 4, Y - 8], [X + 1, Y - 2], [X + 8, Y + 2], [X + 14, Y - 3], [X + 10, Y - 13], [X + 3, Y - 16]], after: (g, S, ink) => [[[X + 1, Y - 2], [X - 7, Y + 4], [X - 14, Y + 3]], [[X + 1, Y - 2], [X + 1, Y + 7], [X + 5, Y + 14]]].forEach(q => { line(g, q, alpha('#ffffff', .95), 1.2); line(g, q.map(k => [k[0] + .8, k[1] + .7]), alpha(ink, .6), .7); }), shards: [[14, 4, 3.4]] } });
  }

  // ---- 金づち ---- 頭を下にして立ててある。柄に、子どもの字
  {
    const S0 = [[10, -14], [25, -66]], dx = S0[1][0] - S0[0][0], dy = S0[1][1] - S0[0][1];
    const draw = (c, G, o) => {
      const S = E.skin(o), w = S('oak'), g = S('iron'), ink = S.line('metal'), R = rng(5, 8); E.ground(c, S, 62, 0, 0, 5);
      E.tube(c, [[4, -6, 4.8], [10, -22, 5], [17, -44, 4.4], [22, -62, 5.4], [24, -68, 4.6]], w, S, { ink: S.line('wood'), v: 3 }); if (S.lod) { for (let i = 0; i < 5; i++) line(c, [[8 + i * 3.2 - 1.6, -20 - i * 10], [9.6 + i * 3.2 - 1.2, -25 - i * 10]], alpha(at(w, 1), .6), .7); }
      // 柄の字。下から上へ
      if (S.lod) { c.save(); c.translate(9.4, -20); c.rotate(-1.27); W.glyph(c, '高いところきんし', -1, -2.6, 5.3, alpha(S.plain ? at(w, .2) : '#3a1a20', .95), .95); c.restore(); }
      // 頭。左が打つ面、右が釘ぬき
      const head = B.path('M-29 -20C-31 -20 -32 -18 -32 -11C-32 -3 -31 -1 -29 -1L-21 -2L-19 -4H7C15 -4 23 -2 30 3C31 0 27 -8 20 -13C15 -17 10 -18 5 -18H-19L-21 -20Z'); if (S.lw) stroke(c, head, ink, S.lw); fill(c, head, lin(c, 0, -20, 0, 0, [0, at(g, 4.3)], [.3, at(g, 3.2)], [.62, at(g, 2)], [1, at(g, 1)]));
      clip(c, head, () => { if (!S.lod) return; line(c, [[-20, -20], [-19, -2]], alpha(at(g, .3), .8), 1.4); line(c, [[-28, -18.4], [-22, -18.4]], alpha(at(g, 5), .9), 1.3); line(c, [[-17, -16.4], [6, -16.4], [17, -13]], alpha(at(g, 5), .75), 1.1, true); line(c, [[14, -9], [30, 1]], at(g, .4), 1.6, true); V.grain(c, R, { x0: -32, x1: 28, y0: -20, y1: 0 }, 26, [alpha(at(g, 4.6), .3), alpha(at(S('clay'), 2.2), .34)], .8); });
      if (S.lod) { el(c, 5.4, -17.4, 5.4, 1.9, at(w, 2), ink, .9); line(c, [[3, -17.4], [8, -17.4]], at(g, 4), 1.2); }
    };
    void dx; void dy;
    W.add({ id: 'losthammer', name: '金づち', size: [66, 72], box: box(-38, 38, -80, 12), draw, anchors: () => ({ head: [-8, -11], center: [2, -26], grip: [22, -60] }), face: [-8, -11, { k: .62, gap: 8 }], states: { normal: '柄に ほった字' } },
      { mat: 'metal', ice: [[-26, 2, 8, -.3], [22, 4, 6, .3]], glint: [[-10, -12, 7]], foot: 28, hit: 'head', like: 'rlamp', held: 1, why: '大工の片手づち', touch: [W.touch('柄', [18, -46], [.4, .5], '片手でにぎる')], snap: { line: [[-10, -40], [10, -38], [18, -43], [44, -40]], move: [3, 2, 17, 15, -40], bones: [[[10, -40], [20, -40]]], l: 7, chips: 1 } });
  }

  // ---- 凧の糸まき ---- 十文字の板に、青い糸。名前は半分だけ
  {
    const draw = (c, G, o) => {
      const S = E.skin(o), w = S('pine'), t = S('blue'), ink = S.line('wood'), R = rng(8, 15); E.ground(c, S, 56, 0, 0, 5);
      const bar = (x0, y0, x1, y1, r) => { const p = A.limbPath([[x0, y0, r], [x1, y1, r]]); if (S.lw) stroke(c, p, ink, S.lw); fill(c, p, lin(c, x0, y0 - r, x0, y0 + r, at(w, 4), at(w, 2.6), at(w, 1.7))); };
      bar(-26, -44, 26, -44, 4.6); bar(-26, -5, 26, -5, 4.6); [-17, 17].forEach(x => { const p = shape([[x - 4, -46], [x + 4, -46], [x + 4, -3], [x - 4, -3]]); if (S.lw) stroke(c, p, ink, S.lw); fill(c, p, lin(c, x - 4, 0, x + 4, 0, at(w, 4), at(w, 2.2))); });
      const roll = B.path('M-20 -40C-23 -31 -23 -18 -20 -10C-8 -5 8 -5 20 -10C23 -18 23 -31 20 -40C8 -44 -8 -44 -20 -40Z'); if (S.lw) stroke(c, roll, S.line('glass'), S.lw); fill(c, roll, lin(c, 0, -43, 0, -6, [0, at(t, 2)], [.28, at(t, 4)], [.6, at(t, 2.8)], [1, at(t, 1)]));
      clip(c, roll, () => { const n = S.lod ? 15 : 7; for (let i = 0; i < n; i++) { const y = -42 + i * 36 / n, k = R.pm(3); line(c, [[-24, y + k], [0, y + 2.4 + R.pm(1)], [24, y - k]], alpha(at(t, i % 3 ? 1 : 4.6), i % 3 ? .55 : .6), i % 3 ? .9 : 1, true); } line(c, [[-22, -16], [2, -30], [22, -36]], alpha(at(t, 5), .8), 1.3, true); });
      if (S.lod) { const col = alpha(S.plain ? at(w, .3) : '#5a2c30', .9); W.scrawl(c, R, -22, -44, 18, col, 1.1, 3.4); line(c, [[-2, -46.6], [0, -41.6]], alpha(at(w, 5), .9), 1); el(c, 24, -44, 1.5, 1.5, at(w, .4)); }
    };
    const TAIL = [[20, -14], [30, -8], [27, 1], [36, 3]], live = (c, G, o) => { const S = E.skin(o), k = o.calm || S.ice ? 0 : sin(o.t * 1.4) * 1.6, q = TAIL.map(([x, y], i) => [x + k * i * .4, y - Math.abs(k) * (i === 2 ? .5 : 0)]); line(c, q, S.line('glass'), 2.2, true); line(c, q, at(S('blue'), 3.6), 1.1, true); };
    W.add({ id: 'lostreel', name: '凧の糸まき', size: [58, 52], box: box(-38, 44, -58, 12), draw, live, anchors: () => ({ center: [0, -25], end: [36, 3] }), face: [0, -25, { k: .85, gap: 8, mouth: 8 }], states: { normal: '名前は 半分だけ' } },
      { mat: 'wood', ice: [[-22, 2, 7, -.3], [22, 2, 6, .3]], glint: [[-2, -26, 9]], foot: 28, hit: 'center', held: 1, why: '両手で持ってまわす枠', touch: [W.touch('横木', [22, -44], [.5, .62], '両手で持つ')], snap: { line: [[-40, -30], [-19, -28], [-15, -31], [15, -27], [19, -30], [40, -28]], move: [3, 1, 9, 17, -28], bones: [[[-21, -29], [-13, -30]], [[13, -28], [21, -29]]], l: 5, chips: 1 } });
  }

  // ---- 花のスプーン ---- 棚の背にもたれて立つ。すくう所は、長く使って片側だけ すりへっている
  {
    const draw = (c, G, o) => {
      const S = E.skin(o), g = S('silver'), ink = S.line('metal'); E.ground(c, S, 30, 0, 0, 4); c.rotate(.09);
      E.tube(c, [[0, -22, 1.9], [-.8, -34, 2], [.4, -48, 2.5], [0, -60, 3]], g, S, { ink, v: 3 });
      const bowl = B.path('M0 -27C9 -26 13 -17 11.4 -9C10 -2.4 5.4 0 .6 0C-5 0 -9.6 -3 -11 -10C-12.4 -18 -9 -26 0 -27Z'); if (S.lw) stroke(c, bowl, ink, S.lw); fill(c, bowl, lin(c, -11, -26, 11, 0, [0, at(g, 4.6)], [.5, at(g, 3.3)], [1, at(g, 1.6)])); const dip = B.path('M0 -24C7 -23 10 -16 8.8 -9.6C7.4 -4.6 4 -3 .4 -3C-4 -3 -7.4 -5 -8.6 -10.6C-9.6 -17 -6.6 -23 0 -24Z');
      fill(c, dip, lin(c, -8, -24, 8, -3, [0, at(g, 1.6)], [.5, at(g, 3)], [1, at(g, 4.6)])); if (S.lod) { el(c, 3.6, -8.4, 3, 2, alpha('#ffffff', S.plain ? .3 : .75), 0, 0, -.6); line(c, [[-6.4, -18], [-4, -21.4]], alpha(at(g, 5), .7), 1); line(c, [[-10, -14], [-8.6, -6], [-4, -1.4]], alpha(at(g, 5), .9), .9, true); }
      // 柄の先の、花のほりもの。花びら五つと、葉が二枚
      const X = 0, Y = -65; [[-1, 1], [1, 1]].forEach(([s]) => { const p = pathOf(k => { k.moveTo(0, -57); k.quadraticCurveTo(s * 8, -60, s * 8.4, -54); k.quadraticCurveTo(s * 3, -52, 0, -57); k.closePath(); }); if (S.lw) stroke(c, p, ink, 1.5); fill(c, p, at(g, s < 0 ? 4 : 2.6)); }); for (let i = 0; i < 5; i++) { const a = -PI / 2 + i * TAU / 5; el(c, X + cos(a) * 5, Y + sin(a) * 5, 4.4, 4.4, at(g, 3), ink, 2.2); } for (let i = 0; i < 5; i++) { const a = -PI / 2 + i * TAU / 5, x = X + cos(a) * 5, y = Y + sin(a) * 5; el(c, x, y, 4.1, 4.1, at(g, i === 0 || i === 4 ? 4.3 : i === 1 ? 3.2 : 2.5)); if (S.lod) line(c, [[X + cos(a) * 3, Y + sin(a) * 3], [X + cos(a) * 7, Y + sin(a) * 7]], alpha(at(g, 1), .6), .8); }
      el(c, X, Y, 2.8, 2.8, at(S('brass'), 3.4), ink, 1); if (S.lod) el(c, X - .8, Y - .9, 1, .9, at(S('brass'), 5)); void lathe; void barrelLight; void max; void min;
    };
    W.add({ id: 'lostspoon', name: '花のスプーン', size: [34, 76], box: box(-22, 26, -84, 8), draw, anchors: () => ({ flower: [6, -65], bowl: [1, -13], center: [2, -36] }), face: [0, -14, { k: .55, gap: 7 }], states: { normal: '使いこんである' } },
      { mat: 'metal', ice: [[-9, 1, 6, -.3], [10, 1, 5, .3]], glint: [[1, -40, 7]], foot: 13, hit: 'bowl', like: 'rlamp', held: 1, why: '台所の大さじ', touch: [W.touch('柄', [3, -44], [.42, .56], '片手でにぎる')], snap: { line: [[-20, -42], [-3, -40], [4, -43], [24, -41]], move: [3, 2, 24, 3, -41], bones: [[[-1, -41], [4, -42]]], l: 2.4, core: 'china' } });
  }
  W.group('一層　なくしたもの', '棚に、一つずつ。どれも持ち主が ちがう', ['lostsock', 'lostglove', 'lostcrown', 'lostflute', 'lostlens', 'losthammer', 'lostreel', 'lostspoon']);
})(ObjectArt);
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
/* 名の塔　三層の鐘、五つ。
   口を上に向けてつった、水をためる鐘。胴の細い硝子の窓に、中の水が見える（0 からっぽ 〜 3 いっぱい）。
   台の札の太い線が、段の印。四本そろえば「いちばん あつい段」。五つ目の札だけ、すりへって読めない。
   音を消していても、窓の水の高さと 印の線の数を見くらべれば解ける。
   ・状態 lv0〜lv3 … 水の量（e.s.level）。ring … 鳴っている（e.s.ring。鳴らす側が、短いあいだだけ立てる） */
(A => {
  'use strict';
  const { rng, lerp, alpha, pathOf, fill, stroke, clip, sliver, TAU } = A, M = A.matter, E = A.soft, B = A.brush, W = A.tower, V = A.vivid, { at, line, lin, el, shape, rivet } = M, { sin, cos, PI, max, min, exp } = Math;
  const CUP = 'M-29 -76C-27 -72 -26 -66 -25.6 -58C-25 -44 -20 -30 -8 -25H8C20 -30 25 -44 25.6 -58C26 -66 27 -72 29 -76Z', BODY = new Path2D(CUP), PIVOT = [0, -72], lvl = o => { const m = /lv(\d)/.exec(o.state || ''); return m ? +m[1] : 0; };
  // 水の高さ。胴の窓の中と、ふちの面
  const SURF = [-29, -41, -55, -70];
  const cup = (c, S, n, lv) => {
    const g = S(n === 5 ? 'verdi' : 'bronze'), v = S('verdi'), ink = S.line('metal'), w = S('pool'), R = rng(n, 41), icy = S.ice;
    // 口の奥。水がいっぱいなら、ふちの近くに水面
    if (S.lw) stroke(c, BODY, ink, S.lw); el(c, 0, -76, 29, 7.4, at(g, .5), S.lw ? ink : 0, S.lw); el(c, 0, -75.4, 25, 5.4, at(g, 1.1)); if (lv >= 3) { el(c, 0, -73.6, 23.6, 4.6, at(w, icy ? 4.4 : 3)); if (S.lod) { el(c, -6, -74.6, 9, 1.1, alpha('#ffffff', .7)); line(c, V.arc(0, -73.6, 23.4, 4.4, .2, PI - .2), alpha(at(w, 4.8), .7), .8, true); } }
    fill(c, BODY, lin(c, -29, 0, 29, 0, [0, at(g, 2.2)], [.14, at(g, 3.7)], [.27, at(g, 4.8)], [.42, at(g, 3.4)], [.76, at(g, 1.7)], [.93, at(g, .9)], [1, at(g, 2)])); el(c, 0, -76, 29, 7.4, null, alpha(at(g, 4.8), .9), 2.2); el(c, 0, -76, 27, 6.2, null, alpha(at(g, .6), .8), .9);
    clip(c, BODY, () => {
      // 帯の彫り。鳥の羽と、歌の線
      [[-66, 26.6], [-35, 19]].forEach(([y, r]) => { line(c, V.arc(0, y, r, r * .2, .02, PI - .02), alpha(at(g, .5), .85), 2.8, true); line(c, V.arc(0, y - 1, r, r * .2, .02, PI - .02), alpha(at(g, 4.6), .8), .9, true); }); if (S.lod) for (let i = 0; i < 9; i++) { const a = lerp(.35, PI - .35, i / 8), x = cos(a) * 25, y = -58 + sin(a) * 5; if (Math.abs(x) < 9) continue; line(c, [[x - 2, y - 1.4], [x, y + 1.6], [x + 2, y - 1.4]], alpha(at(g, .5), .8), 1.1); }
      if (S.fine) for (let i = 0; i < 12; i++) { const x = R.pm(28), y = R.in(-74, -26); el(c, x, y, R.in(1, 3.4), R.in(.6, 1.6), alpha(at(n === 5 ? g : v, 3), n === 5 ? .3 : .26)); } if (n === 5) { [[-18, -52, 5], [14, -40, 6], [20, -64, 4]].forEach(([x, y, r]) => { el(c, x, y, r, r * .7, alpha(at(S('bronze'), 2.4), .6)); }); }
    });
    // 窓。目もりが三つ
    const gl = pathOf(p => p.roundRect(-5.4, -71, 10.8, 43, 5)); stroke(c, gl, ink, 4.6); stroke(c, gl, at(S('brass'), 3.6), 2.4); fill(c, gl, S.plain ? at(g, .7) : '#161a34'); clip(c, gl, () => { if (lv) { const y = SURF[lv]; c.fillStyle = lin(c, 0, y, 0, -28, at(w, icy ? 4.6 : 3.8), at(w, icy ? 3.2 : 1.7)); c.fillRect(-7, y, 14, 50); line(c, [[-7, y], [7, y]], at(w, 5), 1.5); } if (S.lod) { c.fillStyle = '#ffffff70'; c.fillRect(-3.8, -69, 1.5, 38); } }); if (S.lod) SURF.slice(1).forEach(y => line(c, [[2.2, y], [5.4, y]], at(S('brass'), 4.6), 1.2));
    // 底の つまみ
    const kn = B.path('M-6 -25C-8 -20 -5 -17 0 -17C5 -17 8 -20 6 -25Z'); if (S.lw) stroke(c, kn, ink, S.lw * .8); fill(c, kn, lin(c, -7, 0, 7, 0, at(g, 4), at(g, 1.4)));
  };
  const frame = (c, S, n) => {
    const w = S('umber'), i = S('iron'), t = S('towerst'), ink = S.line('wood'), R = rng(n, 77);
    // 石の台と、段の印の札
    V.block(c, [[-41, -13], [41, -13], [45, 0], [-45, 0]], t, 3.2, R, { ink, lw: S.lw || .8, lod: S.lod, n: 20 });
    [-1, 1].forEach(s => { const q = [[s * 37, -7, 4.2], [s * 35.4, -60, 3.6], [s * 34, -99, 3.6]]; E.tube(c, q, w, S, { ink, v: s < 0 ? 3.1 : 2.5 }); if (S.lod) { [-22, -84].forEach(y => { line(c, [[s * 36.4 - 4.6, y], [s * 36.4 + 4.6, y]], S.line('metal'), 4.4); line(c, [[s * 36.4 - 4, y], [s * 36.4 + 4, y]], at(i, 3), 2.4); }); } });
    const beam = B.path('M-41 -104C-20 -110 20 -110 41 -104L41 -97C20 -102 -20 -102 -41 -97Z'); if (S.lw) stroke(c, beam, ink, S.lw); fill(c, beam, lin(c, 0, -109, 0, -97, at(w, 4), at(w, 2))); if (S.lod) line(c, [[-37, -103.6], [0, -107], [37, -103.6]], alpha(at(w, 5), .7), .9, true);
  };
  const plaque = (c, S, n) => { const p = S('paper'), q = shape([[-15, -13.4], [15, -13.4], [16, -1.6], [-16, -1.6]]); if (S.lw) stroke(c, q, S.line('metal'), 1.7); fill(c, q, lin(c, 0, -13, 0, -1, at(S('brass'), 4), at(S('brass'), 2.6))); void p; const k = S.plain ? at(S('brass'), .3) : '#3a1f2b'; if (n < 5) for (let i = 0; i < n; i++) line(c, [[-10, -3.4 - i * 2.6], [10, -3.4 - i * 2.6]], k, 1.5); else if (S.lod) { [[-9, -4, 6], [2, -6.4, 5], [-5, -9, 4]].forEach(([x, y, l]) => line(c, [[x, y], [x + l, y - .4]], alpha(k, .3), 1.2)); el(c, 1, -7, 9, 3.4, alpha(at(S('brass'), 4.9), .5)); } };
  // つり金と、鐘。a は ゆれの角度
  const hang = (c, S, n, lv, a) => { const g = S('iron'), ink = S.line('metal'); c.save(); c.translate(...PIVOT); c.rotate(a); c.translate(-PIVOT[0], -PIVOT[1]); [-1, 1].forEach(s => { line(c, [[s * 33, -96], [s * 29, -86], [s * 27, -74]], ink, 4.6, true); line(c, [[s * 33, -96], [s * 29, -86], [s * 27, -74]], at(g, 3.6), 2.2, true); }); cup(c, S, n, lv); [-1, 1].forEach(s => { el(c, s * 27, -72, 3.4, 3.4, at(g, 3), ink, 1.3); if (S.lod) rivet(c, s * 27, -72, 1.2, g); }); c.restore(); };
  // 打ち木。右の柱に ひもで下がる
  const hammer = (c, S, k) => { const w = S('pine'); line(c, [[34, -90], [42 - k * 3, -66], [40 - k * 9, -50]], at(S('rope'), 2), 1.4, true); c.save(); c.translate(40 - k * 9, -48); c.rotate(-.3 - k * .5); const p = pathOf(q => q.roundRect(-8, -5, 16, 10, 3)); if (S.lw) stroke(c, p, S.line('wood'), S.lw * .8); fill(c, p, lin(c, 0, -5, 0, 5, at(w, 4.2), at(w, 2))); c.restore(); };
  const NAME = ['', '一の鐘', '二の鐘', '三の鐘', '四の鐘', '五つ目の鐘'], K = [0, .955, .975, 1, 1.02, .935];
  for (let n = 1; n <= 5; n++) W.add({ id: 'bell' + n, name: NAME[n], size: [86 + n * 2 - (n === 5 ? 10 : 0), 102 + n * 2 - (n === 5 ? 10 : 0)], box: box(), shape: () => ({ seed: n, box: box() }),
    draw: (c, G, o) => { const S = E.skin(o); E.ground(c, S, 92, 0, 0, 7); if (!S.has('ring')) hang(c, S, n, lvl(o), 0); frame(c, S, n); plaque(c, S, n); if (!S.has('ring')) hammer(c, S, 0); },
    live: (c, G, o) => {
      const S = E.skin(o), lv = lvl(o), t = o.t; if (S.has('ring')) { const a = o.calm ? .05 : sin(t * 7) * .12; hang(c, S, n, lv, a); hammer(c, S, .5 + .5 * sin(t * 7 + .6)); if (!o.calm) for (let i = 0; i < 3; i++) { const k = (t * .8 + i / 3) % 1; V.ring(c, 0, -76, 30 + 34 * k, .2 + k * .8, .34, .7, '#fff2c0', 2); } return; }
      if (lv && !S.ice && !S.plain) { const y = SURF[lv], k = o.calm ? .4 : t * 1.3; clip(c, pathOf(p => p.roundRect(-5.4, -71, 10.8, 43, 5)), () => { for (let i = 0; i < 2; i++) { const u = (k * .4 + i * .5) % 1; el(c, sin(k + i * 3) * 2.4, lerp(-29, y + 2, u), 1, 1, alpha('#ffffff', .75 * sin(u * PI))); } }); if (lv >= 3) V.ring(c, sin(t * .6) * 6, -73.6, 17, t * .4 % 1, .2, .5); }
    },
    anchors: () => ({ cup: [0, -50], rim: [0, -76], center: [0, -50], plaque: [0, -7] }), face: [0, -48, { k: .92, gap: 13, mouth: 14 }], states: { lv0: '水なし。いちばん高い音', lv1: '水 一', lv2: '水 二', lv3: '水 三。いちばん低い音', 'lv2+ring': '鳴っている' }, still: 'lv0' },
    { mat: 'metal', ice: [[-36, 2, 11, -.3], [36, 3, 9, .3]], glint: [[-17, -52, 12]], foot: 44, hit: 'cup', like: 'pole', skins: A.LINK.PLAIN.filter(r => r[0] !== 'wet').map(r => r[0] === 'ice' ? ['ice', s => s.ice, ['ice', 'wet']] : r), take: [0, 1, 2, 3].map(i => ['lv' + i, s => (s.level || 0) === i, ['wet', 'level']]).concat([['ring', s => s.ring, ['ring']]]), k: K[n], why: '腰の高さの台に、ひと抱えの鐘', touch: [W.touch('打ち木', [40, -48], [.2, .3], '片手で打つ')], chip: { core: 'china', plain: 1, thin: 1.6, lip: 7, hole: [[13, -80], [12, -68], [16, -62], [13, -54], [18, -50], [22, -58], [26, -56], [34, -80]], inner: (g, S) => { g.fillStyle = at(S('bronze'), .2); g.fillRect(8, -84, 30, 40); }, shard: n === 5 ? 'verdi' : 'bronze', shards: [[24, -10, 5], [34, 3, 4]] } });
  function box() { return { x0: -60, x1: 62, y0: -124, y1: 14 }; }
  // 鐘つり台。鐘のない、あき台。太い横木に、むかしの字の行。まん中に つり金だけが下がる
  W.add({ id: 'bellbeam', name: '鐘つり台', size: [112, 104], box: { x0: -72, x1: 72, y0: -130, y1: 14 },
    draw: (c, G, o) => {
      const S = E.skin(o), w = S('umber'), i = S('iron'), t = S('towerst'), ink = S.line('wood'), R = rng(6, 77); E.ground(c, S, 116, 0, 0, 7);
      V.block(c, [[-54, -13], [54, -13], [58, 0], [-58, 0]], t, 3.2, R, { ink, lw: S.lw || .8, lod: S.lod, n: 24 });
      [-1, 1].forEach(s => { E.tube(c, [[s * 48, -7, 5], [s * 46.5, -60, 4.4], [s * 45, -90, 4.4]], w, S, { ink, v: s < 0 ? 3.1 : 2.5 }); if (S.lod) [-22, -76].forEach(y => { line(c, [[s * 47 - 5.6, y], [s * 47 + 5.6, y]], S.line('metal'), 5); line(c, [[s * 47 - 5, y], [s * 47 + 5, y]], at(i, 3.4), 2.8); }); });
      const beam = B.path('M-58 -113C-30 -119 30 -119 58 -113L57 -87C30 -92 -30 -92 -57 -87Z'); if (S.lw) stroke(c, beam, ink, S.lw); fill(c, beam, lin(c, 0, -117, 0, -88, [0, at(w, 4.4)], [.2, at(w, 3.4)], [1, at(w, 1.8)]));
      if (S.lod) { line(c, V.arc(0, 420, 532, 532, -PI / 2 - .1, -PI / 2 + .1), alpha(at(w, 4.8), .8), 1.3, true); [[-104.5, 38], [-97, 30]].forEach(([y, r]) => { W.scrawl(c, rng(9, y | 0), -r + .8, y + 1, r * 2, alpha(at(w, 4.8), .75), 1.3, 5.4); W.scrawl(c, rng(9, y | 0), -r, y, r * 2, S.plain ? ink : '#24121c', 1.5, 5.4); }); [-50, 50].forEach(x => rivet(c, x, -101, 2.6, i)); }
      [-1, 1].forEach(s => { line(c, [[s * 9, -90], [s * 8, -76]], S.line('metal'), 4.4); line(c, [[s * 9, -90], [s * 8, -76]], at(i, 3.6), 2.2); }); el(c, 0, -70, 10, 9, null, S.line('metal'), 5.4); el(c, 0, -70, 10, 9, null, at(S('brass'), 3.6), 3);
    }, anchors: () => ({ words: [0, -101], center: [0, -60] }), face: [0, -44, { k: .9, gap: 12 }], states: { normal: '鐘を おろした台' } },
    { mat: 'wood', ice: [[-46, 2, 10, -.3], [47, 3, 8, .3]], glint: [[-30, -110, 9]], foot: 0, hit: 'center', like: 'pole', why: '鐘の台より ひとまわり大きい。字は 目の高さ', touch: [W.touch('横木', [0, -101], [.4, .5], '字を ゆびで たどる')], chip: { core: 'wood', plain: 1, thin: 1.4, lip: 6, hole: [[30, -122], [32, -112], [39, -108], [36, -100], [44, -97], [52, -103], [62, -100], [62, -122]], shards: [[40, 4, 5], [56, 2, 3.4]] } });
  W.group('三層　鐘', '水が多いほど、大きいほど、音はひくい', ['bell1', 'bell2', 'bell3', 'bell4', 'bell5', 'bellbeam']);
  void max; void min; void exp; void sliver; void TAU;
})(ObjectArt);
/* 名の塔　四層。模型の家三種と、消えないろうそく、石の水盤。
   家は、窓に灯りがともると、食卓と いすが見える。いすは、どの家も一つ多い。
   ・lit … 灯りの字が写った（e.s.light）。singe … 火の字を写して、屋根がこげた（e.s.burnt）
   ろうそくの炎は、水をかけても消えない。氷の中でも燃えている。水盤には、その炎が うつる */
(A => {
  'use strict';
  const { rng, lerp, alpha, pathOf, fill, stroke, clip, sliver, TAU } = A, M = A.matter, E = A.soft, B = A.brush, W = A.tower, V = A.vivid, { at, line, lin, el, shape, quad, plank } = M, { sin, cos, PI, max, min } = Math;
  const P = A.LINK.PLAIN, pick = (...n) => n.map(k => P.find(r => r[0] === k));

  // 窓の中。いすが n+1、卓が一つ。灯りがあれば金色、なければ紺
  const inside = (c, S, x0, y0, x1, y1, n, lit) => {
    const p = shape([[x0, y0], [x1, y0], [x1, y1], [x0, y1]]), w = x1 - x0, h = y1 - y0, my = y1 - h * .1; fill(c, p, S.plain ? at(S('stone'), .6) : lit ? lin(c, x0, y0, x0, y1, '#fff3b8', '#ffd064', '#e88a34') : lin(c, x0, y0, x0, y1, '#1a1a3c', '#2b2a52')); if (!S.lod) return p;
    clip(c, p, () => { const d = lit ? '#8a3f22' : '#0e0f26', y = y1 - h * .3; c.fillStyle = d; c.fillRect(x0 + w * .3, y, w * .36, 1.3); c.fillRect(x0 + w * .34, y, 1, h * .3); c.fillRect(x0 + w * .6, y, 1, h * .3); for (let i = 0; i <= n; i++) { const x = x0 + w * (.1 + i * .8 / n); c.fillRect(x - 1.5, y - h * .16, 1.1, h * .46); c.fillRect(x - 1.5, y + h * .06, 3.2, 1); c.fillRect(x + .9, y + h * .06, .8, h * .24); } if (lit) { el(c, x0 + w * .48, y - 2.4, 1.2, 2.2, '#fffbe0'); } }); void my; return p;
  };
  const pane = (c, S, x0, y0, x1, y1, cols, bars = 1) => { const p = shape([[x0, y0], [x1, y0], [x1, y1], [x0, y1]]); if (S.lw) stroke(c, p, S.line('wood'), 3.4); stroke(c, p, at(cols, 3.8), 1.9); if (S.lod && bars) line(c, [[(x0 + x1) / 2, y0], [(x0 + x1) / 2, y1]], at(cols, 3.4), 1.1); line(c, [[x0 - 2, y1 + 1.4], [x1 + 2, y1 + 1.4]], S.line('wood'), 3.2); line(c, [[x0 - 1.6, y1 + 1.1], [x1 + 1.6, y1 + 1.1]], at(cols, 4.4), 1.6); };
  // かわら（うろこ）の屋根。f は (u,v)。こげは右の軒から
  const tiles = (c, S, q, cols, R, rows, n, v = 3) => { const f = quad(q), p = shape(q); if (S.lw) stroke(c, p, S.line('wood'), S.lw); fill(c, p, at(cols, v)); clip(c, p, () => { for (let j = 0; j < rows; j++) for (let i = -1; i <= n; i++) { const u = (i + (j % 2 ? .5 : 0)) / n, a = f(u, j / rows), b = f(u + 1 / n, j / rows), d = f(u + .5 / n, (j + 1.24) / rows), k = v + .8 - j / rows * 1 + R.pm(.35), t = pathOf(z => { z.moveTo(a[0], a[1]); z.lineTo(b[0], b[1]); z.quadraticCurveTo(b[0] + (d[0] - b[0]) * .3, d[1], d[0], d[1]); z.quadraticCurveTo(a[0] + (d[0] - a[0]) * .3, d[1], a[0], a[1]); }); void t; fill(c, t, at(cols, k)); if (S.lod) stroke(c, t, alpha(at(cols, .5), .6), .7); } }); line(c, [f(0, 0), f(1, 0)], alpha(at(cols, 5), .8), 1.3); return f; };
  const base = (c, S, R) => { const w = S('walnut'), g = S('brass'); E.ground(c, S, 92, 0, 0, 6); const p = B.path('M-44 -8C-44 -12 -40 -13 0 -13C40 -13 44 -12 44 -8L42 0H-42Z'); if (S.lw) stroke(c, p, S.line('wood'), S.lw); fill(c, p, lin(c, 0, -13, 0, 0, at(w, 4.2), at(w, 2.4), at(w, 1.2))); el(c, 0, -10.6, 41, 2.6, S.plain ? at(w, 4.6) : at(S('moss'), 3.2)); if (S.lod) { line(c, [[-41, -5.4], [41, -5.4]], alpha(at(w, 5), .5), .8); el(c, 0, -4, 3.4, 2, at(g, 3.6), S.line('metal'), .8); for (let i = 0; i < 9; i++) { const x = R.pm(39); el(c, x, -11 + R.pm(1.2), 1.6, .9, at(S.plain ? w : S('moss'), 4.3)); } } };
  const char = (c, S, p, x, y, r) => { if (!S.has('singe')) return; clip(c, p, () => { const g = c.createRadialGradient(x, y, 1, x, y, r); g.addColorStop(0, '#120a12f2'); g.addColorStop(.55, '#1f1018d8'); g.addColorStop(.8, '#5a2418a0'); g.addColorStop(1, '#5a241800'); c.fillStyle = g; c.fillRect(x - r, y - r, r * 2, r * 2); }); if (S.lod) [[-.3, -.1], [.2, .2], [.4, -.3]].forEach(([a, b]) => line(c, [[x + a * r, y + b * r], [x + a * r + 3, y + b * r - 2.4]], '#ff8a3a', .9)); };
  const wall = (c, S, q, cols, v, R, n, lap) => { const f = quad(q), p = shape(q); if (S.lw) stroke(c, p, S.line('wood'), S.lw); if (lap) for (let i = 0; i < n; i++) plank(c, M.part(f, 0, 1, i / n, (i + 1) / n), cols, R, { v: v - i * .07, lod: S.lod, knot: .1 }); else { fill(c, p, lin(c, q[0][0], q[0][1], q[2][0], q[2][1], at(cols, v + .8), at(cols, v - .4))); if (S.lod) clip(c, p, () => V.grain(c, R, V.box(q), 26, [alpha(at(cols, 5), .4), alpha(at(cols, 1.4), .2)], .8)); } return p; };

  const HOUSE = {
    // 切妻の家。左が正面、右が横の壁
    a: (c, S, R, lit) => {
      const w = S('plaster'), k = S('oak'), r = S('tile');
      const ch = shape([[17, -72], [26, -72], [26, -48], [17, -48]]); if (S.lw) stroke(c, ch, S.line('stone'), S.lw); fill(c, ch, lin(c, 17, 0, 26, 0, at(S('stone'), 4), at(S('stone'), 2))); line(c, [[15.6, -72], [27.4, -72]], S.line('stone'), 4.4); line(c, [[16, -72.2], [27, -72.2]], at(S('stone'), 4.4), 2.4);
      wall(c, S, [[4, -39], [36, -36], [36, -11], [4, -11]], w, 2.4, R, 0); const gable = shape([[-34, -11], [-34, -37], [-15, -64], [4, -39], [4, -11]]); if (S.lw) stroke(c, gable, S.line('wood'), S.lw); fill(c, gable, lin(c, -34, -60, 4, -10, at(w, 4.9), at(w, 3.5)));
      if (S.lod) { [[[-34, -36], [4, -36]], [[-15, -36], [-15, -60]], [[-31, -36], [-31, -11]], [[1.4, -36], [1.4, -11]]].forEach(q => { line(c, q, S.line('wood'), 3.8); line(c, q, at(k, 2.4), 2.4); }); }
      inside(c, S, -28, -31, -8, -14, 3, lit); pane(c, S, -28, -31, -8, -14, k); inside(c, S, 14, -31, 27, -19, 2, lit); pane(c, S, 14, -31, 27, -19, k); const door = B.path('M-5.4 -11V-23C-5.4 -28 1 -28 1 -23V-11Z'); void door;
      tiles(c, S, [[-17, -69], [20, -65], [41, -34], [3, -36]], r, R, 5, 9, 3); const roof = shape([[-17, -69], [20, -65], [41, -34], [3, -36]]); char(c, S, roof, 30, -44, 21);
      [[[-38, -33], [-16, -67]], [[-16, -67], [6, -35]]].forEach(q => { line(c, q, S.line('wood'), 6); line(c, q, at(r, q[0][0] < -20 ? 3.8 : 2.6), 3.6); });
    },
    // 二階家。二階の窓に、小さなカーテン
    b: (c, S, R, lit) => {
      const k = S('pine'), r = S('slate'), p = S('plaster');
      wall(c, S, [[-27, -62], [27, -62], [27, -11], [-27, -11]], p, 3.7, R, 0); wall(c, S, [[-29, -38], [29, -38], [29, -34], [-29, -34]], k, 2.8, R, 1, 1); if (S.lod) [[-25, 0], [25, 0]].forEach(([x]) => { line(c, [[x, -60], [x, -12]], S.line('wood'), 4); line(c, [[x, -60], [x, -12]], at(k, 2.6), 2.5); });
      [[-19, -5], [5, 19]].forEach(([a, b]) => { inside(c, S, a, -56, b, -43, 0, 0); if (lit) fill(c, shape([[a, -56], [b, -56], [b, -43], [a, -43]]), lin(c, 0, -56, 0, -43, '#fff0b0', '#ffc860')); const cu = S('petal'); [[a, 1], [b, -1]].forEach(([x, s]) => { const q = pathOf(z => { z.moveTo(x, -56); z.lineTo(x + s * 7, -56); z.quadraticCurveTo(x + s * 5, -49, x + s * 1.6, -46); z.lineTo(x, -43); z.closePath(); }); fill(c, q, lin(c, x, -56, x + s * 6, -44, at(cu, 4.3), at(cu, 2.8))); }); pane(c, S, a, -56, b, -43, k, 0); });
      inside(c, S, -20, -31, 4, -14, 4, lit); pane(c, S, -20, -31, 4, -14, k); const door = B.path('M10 -11V-25C10 -30.6 21 -30.6 21 -25V-11Z'); if (S.lw) stroke(c, door, S.line('wood'), 2); fill(c, door, lin(c, 10, 0, 21, 0, at(S('teal'), 3.6), at(S('teal'), 2))); el(c, 18.6, -18, 1.1, 1.1, at(S('brass'), 4.4));
      tiles(c, S, [[-21, -80], [21, -80], [35, -59], [-35, -59]], r, R, 4, 10, 3); char(c, S, shape([[-21, -80], [21, -80], [35, -59], [-35, -59]]), 20, -66, 19); line(c, [[-22, -80], [22, -80]], S.line('wood'), 5); line(c, [[-22, -80], [22, -80]], at(r, 4.2), 2.8);
    },
    // 船小屋。大きな戸口に船首。いすが一つ、海（右）を向く
    c: (c, S, R, lit) => {
      const w = S('grey'), b = S('red'), t = S('straw');
      wall(c, S, [[-36, -40], [36, -40], [36, -11], [-36, -11]], w, 3, R, 6, 1); const mouth = B.path('M-28 -11V-30C-28 -42 4 -42 4 -30V-11Z'); fill(c, mouth, S.plain ? at(S('stone'), .5) : lit ? lin(c, 0, -40, 0, -11, '#ffe69a', '#f0a044') : '#1b1a3a'); if (S.lw) stroke(c, mouth, S.line('wood'), 2.6);
      const hull = B.path('M-25 -22C-21 -12 -16 -11 -12 -11C-7 -11 -2 -13 1 -22C-6 -19 -18 -19 -25 -22Z'); if (S.lw) stroke(c, hull, S.line('wood'), 1.9); fill(c, hull, lin(c, -24, 0, 0, 0, at(b, 3.8), at(b, 2))); line(c, [[-12, -20], [-12, -12]], at(b, 4.6), 1.1); line(c, [[-24, -22], [-12, -19.6], [0, -22]], at(S('paper'), 4.4), 1.5, true);
      inside(c, S, 11, -32, 30, -15, 0, lit); if (S.lod) { const d = lit ? '#8a3f22' : '#0e0f26'; c.fillStyle = d; c.fillRect(17, -25, 1.2, 9.4); c.fillRect(17, -20.4, 5, 1.1); c.fillRect(21, -20, 1, 5); } pane(c, S, 11, -32, 30, -15, w);
      const roof = B.path('M-43 -36C-30 -52 -16 -64 0 -68C16 -64 30 -52 43 -36C30 -40 14 -42 0 -42C-14 -42 -30 -40 -43 -36Z'); if (S.lw) stroke(c, roof, S.line('wood'), S.lw); fill(c, roof, lin(c, -30, -66, 30, -36, at(t, 4.2), at(t, 3), at(t, 1.8)));
      clip(c, roof, () => { for (let i = 0; i < (S.lod ? 54 : 20); i++) { const x = R.pm(42), y = R.in(-66, -38), s = x / 42; line(c, [[x, y], [x + s * 7, y + 7]], alpha(at(t, R() < .5 ? 1 : 4.6), .6), .9); } }); char(c, S, roof, 24, -48, 20); line(c, V.arc(0, -52, 4, 15, PI * 1.2, PI * 1.8).map(q => [q[0] * 1.6, q[1] - 2]), at(t, 1), 2.4, true); if (S.lod) { E.cord(c, [[-31, -47], [0, -57], [31, -47]], 1.5, S('rope'), S, { lw: .9 }); [[36, -26], [37, -20]].forEach(([x, y]) => el(c, x, y, 3, 3, null, at(S('rope'), 3), 1.4)); }
    }
  };
  const NAME = { a: '模型の家', b: '模型の 二階家', c: '模型の 船小屋' }, GLOW = { a: [[-18, -22, 17], [20, -25, 10]], b: [[-8, -22, 18], [-12, -50, 9], [12, -50, 9]], c: [[-12, -26, 19], [20, -24, 13]] }, SMOKE = { a: [31, -48], b: [22, -70], c: [26, -52] };
  for (const k in HOUSE) W.add({ id: 'house' + k, name: NAME[k], size: [84, 78], box: { x0: -58, x1: 58, y0: k === 'b' ? -110 : -94, y1: 13 }, draw: (c, G, o) => { const S = E.skin(o), R = rng(k.charCodeAt(0), 9); base(c, S, R); HOUSE[k](c, S, R, S.has('lit') && !S.plain); },
    live: (c, G, o) => { const S = E.skin(o); if (S.has('lit') && !S.plain) GLOW[k].forEach(([x, y, r], i) => W.halo(c, x, y, r * (1.5 + (o.calm ? 0 : .08 * sin(o.t * 3.1 + i * 2))), '#ffd070', .5)); if (S.has('singe') && !o.calm) V.smoke(c, ...SMOKE[k], 40, 4.4, o.t, 1, .42); },
    lights: (G, o) => W.words(o.state).has('lit') ? [{ x: GLOW[k][0][0], y: GLOW[k][0][1], r: 62, col: '#ffcf72', al: .42, pool: 60 }] : [], anchors: () => ({ window: GLOW[k][0].slice(0, 2), center: [0, -34] }), face: [-3, -50, { k: .7, gap: 9 }], states: { normal: '灯りがない', lit: '窓に灯り', singe: '屋根がこげた', 'lit+singe': 'こげたあとに、灯り' } },
    { mat: 'wood', ice: [[-38, 0, 8, -.3], [38, 1, 7, .3]], glint: [[4, -58, 9]], foot: 0, hit: 'window', skins: pick('pale', 'stone', 'ice', 'wet'), take: [['lit', s => s.light, ['light']], ['singe', s => s.burnt || s.fire, ['burnt', 'fire']]], why: '両手にのる模型。人の ひざの高さ', touch: [W.touch('台', [0, -6], [.45, .55], '両手で持つ')], chip: { core: 'wood', plain: 1, thin: 1.2, hole: [[8, -58], [15, -54], [12, -48], [18, -43], [25, -47], [23, -53], [29, -57], [20, -64], [12, -63]], inner: (g, S) => { g.fillStyle = S.plain ? '#2d2838' : '#1c1228'; g.fillRect(2, -72, 36, 36); }, shards: [[34, 4, 5], [44, 7, 3]] } });

  // ---- 消えない ろうそく ----
  {
    const TIP = [0, -64]; const wax = B.path('M-12 -14V-55C-12 -60 -7 -61 0 -61C7 -61 12 -60 12 -55V-14Z'), DRIP = B.path('M-12.6 -57C-14.6 -48 -14.6 -44 -13.4 -39C-12 -36 -10 -38 -9.6 -44C-9 -50 -7 -51 -5 -47C-3.6 -43 -1.4 -44 -1 -48C0 -53 4 -53 5.4 -46C6.4 -35 8.6 -27 10.4 -27C13 -27 13.6 -37 13 -55C9 -62 -8 -63 -12.6 -57Z');
    const draw = (c, G, o) => {
      const S = E.skin(o), w = S('wax'), g = S('silver'), ink = S.ink('wax'), mi = S.line('metal'); E.ground(c, S, 56, 0, 0, 5);
      const dish = B.path('M-29 -12C-26 -4 -16 0 0 0C16 0 26 -4 29 -12C16 -7 -16 -7 -29 -12Z'); el(c, 0, -12, 29, 6.4, at(g, 1.6), S.lw ? mi : 0, S.lw); if (S.lw) stroke(c, dish, mi, S.lw); fill(c, dish, lin(c, -29, 0, 29, 0, at(g, 3), at(g, 4.6), at(g, 2.6), at(g, 1))); el(c, 0, -12, 28, 5.6, null, at(g, 4.6), 1.3); el(c, 0, -11.4, 23, 4, at(g, 2.2));
      if (S.lod) { W.mark(c, 0, -4.4, .5, at(g, .6)); [-17, 17].forEach(x => M.rivet(c, x, -5.4, 1.2, g)); } line(c, V.arc(34, -10, 6, 6, PI * .7, PI * 2.6), mi, 4.6, true); line(c, V.arc(34, -10, 6, 6, PI * .7, PI * 2.6), at(g, 3.6), 2.4, true);
      if (S.lw) stroke(c, wax, ink, S.lw); fill(c, wax, lin(c, -12, 0, 12, 0, [0, at(w, 3.6)], [.24, at(w, 4.8)], [.6, at(w, 3.6)], [1, at(w, 2)])); if (!S.plain) { c.fillStyle = lin(c, 0, -60, 0, -20, '#ffd97ab0', '#ffb84a00'); c.fill(wax); }
      if (S.lod) stroke(c, DRIP, alpha(at(w, .8), .55), 1.2); fill(c, DRIP, lin(c, -13, 0, 13, 0, at(w, 4.8), at(w, 4.6), at(w, 2.8))); el(c, 0, -59, 10.4, 2.6, S.plain ? at(w, 3) : '#fff2b8'); line(c, [[0, -58.6], [.6, -64]], S.plain ? at(w, .4) : '#4a2230', 2, true);
      // 胴の二つの印。火の形と、光の形。字ではない
      if (S.lod) { const k = alpha(S.plain ? at(w, 1) : '#b8683a', .8); c.strokeStyle = k; c.lineWidth = 1.4; c.lineCap = 'round'; c.beginPath(); c.moveTo(0, -45); c.bezierCurveTo(-5, -39, -4, -35, 0, -35); c.bezierCurveTo(4, -35, 4, -39, 0, -45); c.stroke(); for (let i = 0; i < 6; i++) { const a = i / 6 * TAU; line(c, [[cos(a) * 2, -25 + sin(a) * 2], [cos(a) * 4.6, -25 + sin(a) * 4.6]], k, 1.2); } }
    };
    const live = (c, G, o) => { const S = E.skin(o); if (S.plain && !S.has('burning')) return; const t = o.calm ? 1.1 : o.t; W.halo(c, 0, -78, 46 + 3 * sin(t * 2.3), '#ffe39a', .5); V.flame(c, TIP[0] + .4, TIP[1] + 2, 13, 27, t * .55, 2, { cols: ['#f08a2c', '#ffb23e', '#ffdc70', '#fff4bc', '#ffffff'], ink: .3, calm: 1 }); el(c, .4, TIP[1] - 1, 2.6, 4, alpha('#7fb4ff', .75)); if (!o.calm) for (let i = 0; i < 4; i++) { const k = (t * .24 + i * .25) % 1, a = i * 2.4 + t * .5; c.fillStyle = alpha('#fff6cc', sin(k * PI) * .9); c.fill(E.starPath(cos(a) * (10 + 16 * k), -80 - 20 * k + sin(a) * 9, 2.4, 4, .22)); } };
    W.add({ id: 'everflame', name: '消えないろうそく', size: [44, 92], box: { x0: -52, x1: 52, y0: -130, y1: 10 }, draw, live, lights: () => [{ x: 0, y: -76, r: 170, col: '#ffd98a', al: .6, pool: 210 }], anchors: () => ({ flame: [0, -76], wick: TIP, center: [0, -40] }), face: [0, -42, { k: .74, gap: 6.6, mouth: 8 }], states: { burning: '燃えている。へらない' } },
      { mat: 'metal', ice: [[-24, 0, 9, -.3], [25, 1, 7, .3]], glint: [[-4, -36, 10]], foot: 0, hit: 'flame', like: 'candle', skins: pick('pale', 'stone', 'burnt', 'ice', 'wet'), take: [['burning', () => true, ['fire', 'light']]], why: '子どもの ひざ上の、太いろうそく', touch: [W.touch('皿の輪', [34, -10], [.1, .2], '指をかける')], chip: { core: 'wax', lip: 6, hole: [[4, -34], [2, -28], [6, -24], [3, -18], [8, -14], [18, -14], [18, -34]], shards: [[18, 3, 5], [28, 5, 3]] } });
  }

  // ---- 石の水盤 ---- ろうそくの炎が、逆さに うつる
  {
    const X = 0, Y = -48, rx = 55, ry = 13; const outer = B.path('M-64 -50C-62 -34 -44 -22 -24 -19L-22 -12H22L24 -19C44 -22 62 -34 64 -50Z');
    const draw = (c, G, o) => {
      const S = E.skin(o), t = S('towerst'), ink = S.line('stone'), R = rng(6, 60), w = S('water'); E.ground(c, S, 92, 0, 0, 7); V.block(c, [[-30, -13], [30, -13], [36, 0], [-36, 0]], t, 2.9, R, { ink, lw: S.lw || .8, lod: S.lod, n: 18 }); if (S.lw) stroke(c, outer, ink, S.lw); fill(c, outer, lin(c, -60, -50, 40, -10, at(t, 4.4), at(t, 3), at(t, 1.4)));
      clip(c, outer, () => { if (!S.lod) return; V.grain(c, R, { x0: -64, x1: 64, y0: -50, y1: -12 }, 60, [alpha(at(t, 5), .3), alpha(at(t, .8), .26)], 1.1); line(c, V.arc(0, -46, 57, 20, .1, PI - .1), alpha(at(t, .7), .7), 1.8, true); line(c, V.arc(0, -47.4, 57, 20, .1, PI - .1), alpha(at(t, 5), .55), .9, true); for (let i = 0; i < 7; i++) { const a = lerp(.4, PI - .4, i / 6); W.mark(c, cos(a) * 48, -40 + sin(a) * 17, .5, alpha(at(t, .9), .75)); } });
      el(c, X, Y - 2, 64, 16.6, lin(c, -60, -60, 60, -36, at(t, 4.8), at(t, 3)), S.lw ? ink : 0, S.lw); el(c, X, Y - 1.4, 57, 13.8, at(t, .8), alpha(at(t, .3), .8), 1);
      if (S.has('empty')) { el(c, X, Y + 1.4, 48, 9, lin(c, 0, -56, 0, -38, at(t, 1), at(t, 2.6))); if (S.lod) line(c, V.arc(0, Y + 1, 44, 8, .2, PI - .3), alpha(at(t, 4), .5), .8, true); }
      else if (S.ice) V.icing(c, S, V.shore(V.arc(X, Y, rx, ry, 0, TAU, 20).slice(0, 20), R, 1), R, { thick: 2, cracks: 3 });
      else { const p = V.oval(X, Y, rx, ry); V.water(c, S, p, { x0: X - rx, x1: X + rx, y0: Y - ry, y1: Y + ry }, R, { far: 3, near: 1.4, mat: 'water', streaks: 6 }); void w; }
      if (S.lod) { V.nick(c, -34, -63, 5, 3, t, 3); V.moss(c, R, 30, -14, 8, 4, S.plain ? t : S('moss'), 6); }
    };
    const live = (c, G, o) => { const S = E.skin(o), st = W.words(o.state); if (st.has('empty') || S.ice) return; const t = o.calm ? 1 : o.t; if (!S.plain && !st.has('alone')) clip(c, V.oval(X, Y, rx, ry), () => { c.save(); c.translate(-2, Y - 6); c.scale(1, -.72); c.globalAlpha *= .82; const wob = o.calm ? 0 : sin(t * 1.9) * 1.6; c.transform(1, 0, wob * .02, 1, 0, 0); W.halo(c, 0, -14, 26, '#ffe39a', .6); V.flame(c, 0, 0, 12, 24, t * .55 + .3, 2, { cols: ['#f08a2c', '#ffb23e', '#ffdc70', '#fff4bc', '#ffffff'], ink: 0, calm: 1 }); c.fillStyle = lin(c, 0, 0, 0, 10, '#ffeab8d0', '#f7e2b800'); c.beginPath(); c.roundRect(-6, 0, 12, 10, 3); c.fill(); c.restore(); V.glint(c, 12 + wob, Y + 3, 15, .9, '#ffffff80'); V.glint(c, -18 - wob, Y + 6, 11, .8, '#ffffff66'); }); if (!o.calm) V.ring(c, 26, Y + 3, 20, t * .34 % 1, .22, .6); if (st.has('boil')) for (let i = 0; i < 3; i++) V.steam(c, -24 + i * 24, Y, 52, (t * .34 + i * .33) % 1, 7, t, i, .5); };
    W.add({ id: 'basin', name: '石の水盤', size: [128, 66], box: { x0: -76, x1: 76, y0: -122, y1: 14 }, draw, live, anchors: () => ({ water: [X, Y], center: [0, -34], reflect: [-2, Y - 4] }), face: [0, -31, { k: .8, gap: 11, mouth: 9 }], states: { normal: '炎が うつっている', alone: '何も うつっていない', empty: '水がない', boil: '湯になった' } },
      { mat: 'stone', ice: [[-34, 3, 11, -.3], [34, 4, 8, .3]], glint: [[-38, -36, 11]], foot: 40, hit: 'water', rock: 1, skins: [...pick('pale', 'burnt', 'ice'), ['boil', s => s.fire && s.wet, ['fire', 'wet']], ['empty', s => !s.wet, ['fire']], ['normal', s => s.wet, ['wet']]], take: [W.NATIVE], why: '大人の ひざの高さの鉢', touch: [W.touch('ふち', [-50, -54], [.2, .3], '手をかけて のぞく')], chip: { core: 'rock', plain: 1, lip: 6, hole: [[34, -66], [36, -52], [42, -44], [48, -48], [54, -40], [66, -50], [66, -66]], shards: [[52, 3, 7], [66, 6, 4.4]] } });
  }
  W.group('四層　模型の家と、灯り', '灯りの字は写る。火の字を写すと、こげる', ['housea', 'houseb', 'housec', 'everflame', 'basin']);
  void max; void min; void sliver;
})(ObjectArt);
/* 名の塔　踊り場の古い鏡、七層の大鏡・窓の灯り・灰色の字。
   鏡の硝子の形は A.tower.GLASS[種類]（Path2D、足もと中央が原点）。
   人や生き物の うつりを重ねるときは、この形で切り抜いて、足もとの線で上下に返さず、左右だけを返して描く。
   灯りの芯の字は、いつも ゆれて読めない。どの姿でも、読める形にはしない */
(A => {
  'use strict';
  const { rng, lerp, alpha, pathOf, fill, stroke, clip, sliver, TAU } = A, M = A.matter, E = A.soft, B = A.brush, W = A.tower, V = A.vivid, { at, line, lin, el, shape, quad, plank, rivet } = M, { sin, cos, PI, max, min, pow } = Math;
  const P = A.LINK.PLAIN, pick = (...n) => n.map(k => P.find(r => r[0] === k)); const GLASS = W.GLASS = {};

  // 硝子の地。夜の青。ななめの光の帯
  const glassy = (c, S, p, b, cols, o = {}) => { fill(c, p, S.plain ? lin(c, b.x0, b.y0, b.x1, b.y1, at(S('silver'), 3.6), at(S('silver'), 1.8)) : lin(c, b.x0, b.y0, b.x0 + (b.x1 - b.x0) * .4, b.y1, ...cols)); if (S.lod) clip(c, p, () => { const w = b.x1 - b.x0, h = b.y1 - b.y0; (o.bands || [[.08, .13], [.27, .05]]).forEach(([u, k]) => { c.fillStyle = alpha('#ffffff', S.plain ? .16 : o.shine ?? .13); c.beginPath(); c.moveTo(b.x0 + w * (u + .42), b.y0); c.lineTo(b.x0 + w * (u + .42 + k), b.y0); c.lineTo(b.x0 + w * (u + k - .2), b.y1); c.lineTo(b.x0 + w * (u - .2), b.y1); c.fill(); void h; }); c.save(); c.translate(2.4, 3); stroke(c, p, alpha('#0a0a22', .5), 5); c.restore(); }); };
  // 影ぼうしの杖。細い黒の柄に、三日月の頭
  const staff = (c, S, x, y, h, r, a = 1) => { c.save(); c.translate(x, y); c.rotate(r); c.globalAlpha *= a; const w = S('umber'), g = S('silver'); E.tube(c, [[0, 0, 2.6], [1.4, -h * .4, 2.4], [-1, -h * .8, 2.8], [0, -h * .9, 3]], w, S, { ink: S.line('wood'), v: 2 }); const m = B.path(`M-11 ${-h * .98}C-10 ${-h * .86} 10 ${-h * .86} 11 ${-h * 1}C6 ${-h * .92} -5 ${-h * .92} -6 ${-h * .99}C-7 ${-h * 1.05} -3 ${-h * 1.09} 1 ${-h * 1.1}C-7 ${-h * 1.12} -12 ${-h * 1.06} -11 ${-h * .98}Z`); if (S.lw) stroke(c, m, S.line('metal'), S.lw * .8); fill(c, m, lin(c, -10, -h * 1.1, 10, -h * .88, at(g, 4.8), at(g, 2.4))); el(c, 1.4, -h * .985, 3.6, 3.6, S.plain ? at(g, 3) : '#8f7fe0', S.line('metal'), 1); el(c, .4, -h * .995, 1.2, 1.1, '#ffffffc8'); c.restore(); };

  // ---- 立てかけた 古い鏡 ----
  {
    const OUT = B.path('M-60 0L-54 -176C-52 -196 -26 -206 0 -207C26 -206 50 -196 52 -176L58 0Z'), IN = GLASS.oldmirror = B.path('M-45 -16L-41 -170C-39 -184 -20 -191 0 -192C20 -191 37 -184 39 -170L43 -16Z'), b = { x0: -45, x1: 43, y0: -192, y1: -16 };
    const draw = (c, G, o) => {
      const S = E.skin(o), w = S('umber'), g = S('silver'), ink = S.line('wood'), R = rng(3, 19); E.ground(c, S, 132, 0, 0, 7);
      // 後ろの つっかえ
      E.tube(c, [[44, -112, 3.6], [62, -2, 4]], w, S, { ink, v: 1.6 }); if (S.lw) stroke(c, OUT, ink, S.lw * 1.1); fill(c, OUT, lin(c, -56, -200, 54, 0, at(w, 3.6), at(w, 2.5), at(w, 1.4)));
      clip(c, OUT, () => { if (!S.lod) return; for (let i = 0; i < 24; i++) { const y = R.in(-200, 0), s = R() < .5 ? -1 : 1, x = s * R.in(44, 60); line(c, [[x, y], [x + R.pm(1.4), y - R.in(12, 34)]], alpha(at(w, R() < .5 ? .6 : 4.4), .45), .9, true); } line(c, [[-50, -4], [-46.4, -172], [-30, -192], [0, -200]], alpha(at(w, 5), .5), 1.6, true); });
      stroke(c, IN, at(w, .3), 7); stroke(c, IN, at(g, 2.4), 3); glassy(c, S, IN, b, ['#2c2f5e', '#3c4a80', '#232447']);
      clip(c, IN, () => {
        if (S.plain) return; // うつった踊り場。階段と、床の線
        fill(c, shape([[-60, -54], [60, -62], [60, 0], [-60, 0]]), alpha('#5a6aa4', .55)); line(c, [[-60, -54], [60, -62]], alpha('#a9b8ea', .6), 1.4); for (let i = 0; i < 5; i++) { const x = -34 + i * 17, y = -62 - i * 21; fill(c, shape([[x, y], [60, y - 4], [60, y + 9], [x, y + 11]]), alpha('#6f80bb', .34)); line(c, [[x, y], [60, y - 4]], alpha('#cbd6ff', .4), 1); }
        if (S.has('mirage')) staff(c, S, -8, -30, 128, .13, .96); W.halo(c, -10, -100, 74, '#9fb2ff', .2); // くもり
        for (let i = 0; i < 7; i++) el(c, R.pm(46), R.in(-190, -20), R.in(3, 9), R.in(2, 5), alpha('#dfe6ff', .1)); });
      if (S.lod) { // 縁の彫り。つたの葉。上のまんなかに、塔のしるし
        [[-51, -40], [-49.5, -84], [-48, -128], [48.6, -56], [47, -104], [45.6, -148]].forEach(([x, y], i) => { [[-1, -.7], [1, .5]].forEach(([s, a]) => { c.save(); c.translate(x, y + s * 5); c.rotate(a + (x > 0 ? .3 : 0)); el(c, 0, 0, 2.6, 5.6, at(w, i < 3 ? 4 : 3), alpha(at(w, .3), .9), 1); c.restore(); }); line(c, [[x, y - 12], [x + 1.4, y], [x, y + 13]], alpha(at(w, .4), .7), 1.1, true); }); const m = V.oval(0, -199, 13, 8.6); stroke(c, m, ink, 2); fill(c, m, at(w, 3.4)); W.mark(c, 0, -198.6, .74, at(w, .7)); [[-40, 0], [44, 0]].forEach(([x]) => { const p = B.path(`M${x - 9} 3L${x - 7} -9H${x + 7}L${x + 9} 3Z`); if (S.lw) stroke(c, p, ink, S.lw * .8); fill(c, p, at(w, 2.6)); }); }
    };
    const live = (c, G, o) => { const S = E.skin(o); if (S.plain || S.ice) return; const t = o.calm ? .8 : o.t; clip(c, IN, () => { const k = t * .14 % 1; if (k < .5) { const u = k * 2, x = -80 + u * 170; c.fillStyle = alpha('#ffffff', .2 * sin(u * PI)); c.beginPath(); c.moveTo(x, -16); c.lineTo(x + 52, -194); c.lineTo(x + 70, -194); c.lineTo(x + 18, -16); c.fill(); } if (S.has('mirage')) W.halo(c, 9, -154, 17 + 2 * sin(t * 2), '#b9a6ff', .5); }); };
    W.add({ id: 'oldmirror', name: '立てかけた 古い鏡', size: [128, 208], box: { x0: -76, x1: 76, y0: -218, y1: 14 }, draw, live, anchors: () => ({ glass: [0, -100], center: [0, -100], staff: [0, -90] }), face: [0, -104, { k: 1.2, gap: 13, mouth: 13 }], states: { mirage: '鏡の中にだけ、杖がある', normal: '杖を とりだしたあと' }, still: 'mirage' },
      { mat: 'wood', ice: [[-54, 4, 13, -.3], [54, 5, 10, .3]], glint: [[-14, -130, 22], [18, -66, 14]], foot: 62, hit: 'glass', take: [['mirage', s => s.mira && !s.real, ['mira']]], why: '大人の背より すこし低い', touch: [W.touch('ふち', [-48, -110], [.4, .5], '手をかけて のぞく')], chip: { core: 'wood', plain: 1, thin: 1.2, hole: [[20, -196], [18, -178], [24, -166], [20, -150], [30, -154], [34, -168], [46, -172], [60, -196]], inner: (g, S) => { g.fillStyle = at(S('umber'), .2); g.fillRect(10, -204, 60, 66); }, shards: [[46, 6, 6], [62, 3, 4]] } });
  }

  // ---- 塔の 大鏡 ----
  {
    const OUT = B.path('M-118 0V-216C-118 -286 -62 -322 0 -330C62 -322 118 -286 118 -216V0Z'), IN = GLASS.greatmirror = B.path('M-94 -26V-214C-94 -268 -50 -298 0 -305C50 -298 94 -268 94 -214V-26Z'), b = { x0: -94, x1: 94, y0: -305, y1: -26 };
    // うつっているもの：左右を返した、窓と灯り
    const room = (c, S, dawn, R) => {
      const X = -34, hy = -120; // 窓の弓形と、外の雪原（夜）または海（朝）
      fill(c, shape([[-100, -78], [100, -78], [100, 0], [-100, 0]]), lin(c, 0, -78, 0, -26, dawn ? '#8a6a8c' : '#2a2f5e', dawn ? '#5d4a74' : '#191b3e')); for (let i = 0; i < 6; i++) line(c, [[-6 + (i - 2.5) * 30, -78], [-6 + (i - 2.5) * 74, -20]], alpha(dawn ? '#ffd9b0' : '#8fa4e8', .22), 1);
      const arch = pathOf(p => { p.moveTo(X - 62, -78); p.lineTo(X - 62, -170); p.bezierCurveTo(X - 62, -240, X + 62, -240, X + 62, -170); p.lineTo(X + 62, -78); p.closePath(); }); stroke(c, arch, '#7a5a3c', 8); stroke(c, arch, '#d2a25c', 3); fill(c, arch, dawn ? lin(c, 0, -222, 0, -78, '#7fb7e8', '#ffd9a8', '#ffb98a') : lin(c, 0, -222, 0, -78, '#101436', '#22306e', '#4a62a8'));
      clip(c, arch, () => { if (dawn) { fill(c, shape([[X - 70, hy], [X + 70, hy], [X + 70, -70], [X - 70, -70]]), lin(c, 0, hy, 0, -78, '#5fa9cf', '#3a7fb4')); el(c, X + 12, hy, 15, 15, '#fff3c0'); fill(c, shape([[X - 70, hy], [X + 70, hy], [X + 70, hy + 4], [X - 70, hy + 4]]), '#7fc1da'); for (let i = 0; i < 9; i++) V.glint(c, X + 12 + R.pm(16 + i * 3), hy + 5 + i * 4.4, 4 + i * 1.5, .9, '#ffe9b8c0'); } else { for (let i = 0; i < 16; i++) el(c, X + R.pm(58), R.in(-214, -146), .8, .8, '#dfe8ff'); el(c, X - 24, -178, 9, 9, '#fff3cc'); [['#6f86c8', -104, 9], ['#a7b8e6', -92, 7]].forEach(([col, y, h], i) => fill(c, B.path(`M${X - 70} ${y}Q${X - 30} ${y - h * (i ? 1 : 1.6)} ${X} ${y - 2}T${X + 70} ${y - h}V-70H${X - 70}Z`), col)); } line(c, [[X, -240], [X, -78]], '#c8954f', 2.6); line(c, [[X - 64, -150], [X + 64, -150]], '#c8954f', 2.6); });
      // うつった灯りの台
      const x = 56; fill(c, shape([[x - 13, -66], [x + 13, -66], [x + 16, -40], [x - 16, -40]]), '#54527f'); fill(c, shape([[x - 17, -72], [x + 17, -72], [x + 15, -65], [x - 15, -65]]), '#74729f'); fill(c, B.path(`M${x - 8} -72L${x - 4} -82H${x + 4}L${x + 8} -72Z`), '#b98a48'); const bulb = B.path(`M${x - 5} -82C${x - 14} -90 ${x - 13} -103 ${x - 4} -110H${x + 4}C${x + 13} -103 ${x + 14} -90 ${x + 5} -82Z`); fill(c, bulb, dawn ? '#fff0bc' : '#ffdc86'); stroke(c, bulb, '#a87a40', 1.2); fill(c, B.path(`M${x - 6} -109L${x - 2} -118H${x + 2}L${x + 6} -109Z`), '#c8954f'); };
    const draw = (c, G, o) => {
      const S = E.skin(o), g = S('brass'), t = S('towerst'), s = S('silver'), ink = S.line('metal'), R = rng(7, 7), dawn = S.has('dawn'), dark = S.has('dim'); E.ground(c, S, 246, 0, 0, 9);
      if (S.lw) stroke(c, OUT, ink, S.lw * 1.2); fill(c, OUT, lin(c, -118, -300, 118, 0, [0, at(g, 4)], [.34, at(g, 2.7)], [.7, at(g, 1.8)], [1, at(g, 1)])); stroke(c, B.path('M-108 -8V-216C-108 -278 -56 -312 0 -319C56 -312 108 -278 108 -216V-8'), alpha(at(g, 4.9), .75), 2.2);
      if (S.lod) { // 縁の飾り。向かい合う波と、七つの石
        const E1 = Array.from({ length: 19 }, (_, i) => { const u = i / 18; return u < .33 ? [-106, lerp(-26, -214, u / .33)] : u > .67 ? [106, lerp(-214, -26, (u - .67) / .33)] : (a => [cos(a) * 106, -214 + sin(a) * 101])(lerp(PI, TAU, (u - .33) / .34)); }); E1.forEach(([x, y], i) => { if (i % 3 === 0) { el(c, x, y + 1.4, 7, 7.4, at(g, .5)); el(c, x, y, 6.4, 6.4, S.plain ? at(s, 3) : ['#6f8fe0', '#7fd0c8', '#e89ab8', '#ffe08a', '#e89ab8', '#7fd0c8', '#6f8fe0'][i / 3], ink, 1.4); el(c, x - 1.8, y - 2, 2, 1.6, '#ffffffc0'); } else { c.save(); c.translate(x, y); c.rotate(x < -100 ? 0 : x > 100 ? PI : 0); const q = [[-4, 6], [3, 3], [4, -3], [-1, -5], [-3, -1], [0, 1]]; line(c, q, at(g, .7), 3.6, true); line(c, q, at(g, 4.4), 1.6, true); c.restore(); } }); }
      stroke(c, IN, at(g, .3), 9); stroke(c, IN, at(g, 4), 4); glassy(c, S, IN, b, dark ? ['#0c0c22', '#12122c', '#08081a'] : dawn ? ['#9ab4dc', '#e8c4b4', '#8a7098'] : ['#1c2150', '#2d3a74', '#15163a'], { shine: 0 });
      if (!S.plain && !dark) clip(c, IN, () => { room(c, S, dawn, R); fill(c, IN, alpha(dawn ? '#fff0dc' : '#8f9ee0', .1)); [[.06, .16], [.3, .05]].forEach(([u, k]) => { const w = 188; c.fillStyle = alpha('#ffffff', dawn ? .2 : .1); c.beginPath(); c.moveTo(-94 + w * (u + .42), -305); c.lineTo(-94 + w * (u + .42 + k), -305); c.lineTo(-94 + w * (u + k - .2), -26); c.lineTo(-94 + w * (u - .2), -26); c.fill(); }); });
      if (dark && !S.plain) clip(c, IN, () => { c.save(); c.translate(3, 4); stroke(c, IN, '#2c2c5a', 5); c.restore(); });
      const f = [[-126, -18], [126, -18], [134, 5], [-134, 5]]; V.block(c, f, t, 3.3, R, { ink: S.line('stone'), lw: S.lw || .8, lod: S.lod, n: 40 }); W.mark(c, 0, -5.4, .9, at(t, .8)); const top = V.oval(0, -324, 21, 13); if (S.lw) stroke(c, top, ink, S.lw); fill(c, top, lin(c, -20, -336, 20, -312, at(g, 4.6), at(g, 1.8))); W.mark(c, 0, -323, 1.1, at(g, .5), at(g, 4.6));
    };
    const live = (c, G, o) => { const S = E.skin(o); if (S.plain || S.ice || S.has('dim')) return; const t = o.calm ? .8 : o.t; clip(c, IN, () => { W.halo(c, 56, -106, 34 + 2 * sin(t * 2.1), '#ffdf94', .55); if (S.has('ripple')) for (let i = 0; i < 4; i++) { const k = (t * .4 + i / 4) % 1; c.strokeStyle = alpha('#e6ecff', .55 * sin(k * PI)); c.lineWidth = 3 * (1 - k) + .6; c.beginPath(); c.ellipse(0, -150, 20 + 110 * k, 26 + 150 * k, 0, 0, TAU); c.stroke(); } const k = t * .1 % 1; if (k < .4) { const u = k / .4, x = -170 + u * 330; c.fillStyle = alpha('#ffffff', .13 * sin(u * PI)); c.beginPath(); c.moveTo(x, -26); c.lineTo(x + 84, -306); c.lineTo(x + 120, -306); c.lineTo(x + 36, -26); c.fill(); } }); };
    W.add({ id: 'greatmirror', name: '塔の 大鏡', size: [250, 330], box: { x0: -144, x1: 144, y0: -346, y1: 16 }, draw, live, anchors: () => ({ glass: [0, -160], center: [0, -160], foot: [0, -26] }), face: [0, -196, { k: 1.8, gap: 15, mouth: 16 }], states: { normal: '夜の窓と灯り。人は うつらない', ripple: '戦いの前。鏡面が 波うつ', dim: '見えなくなった、ひと呼吸', dawn: '夜明けの海' } },
      { mat: 'metal', ice: [[-120, 4, 18, -.3], [120, 5, 14, .3]], glint: [[-40, -220, 30], [40, -90, 20]], foot: 124, hit: 'glass', take: [['dawn', s => s.dawn, ['dawn']], ['ripple', s => s.ripple, ['ripple']], ['dim', s => s.dim || s.hid, ['dim', 'hid']]], why: '大人の背より、頭ひとつ高い', touch: [W.touch('台の石', [-118, -10], [.02, .08], '前に立つ')], chip: { core: 'china', plain: 1, thin: 1.2, hole: [[30, -270], [22, -246], [36, -232], [28, -206], [46, -214], [58, -196], [62, -224], [78, -236], [62, -252], [52, -276]], inner: (g, S) => { g.fillStyle = S.plain ? '#2d2838' : '#0d0c20'; g.fillRect(10, -290, 90, 110); }, after: (g, S, ink) => [[[30, -270], [6, -282], [-14, -278]], [[22, -246], [-6, -240], [-30, -252]], [[28, -206], [10, -176], [14, -146]], [[62, -224], [70, -190], [60, -160], [66, -130]], [[46, -214], [38, -170]]].forEach(q => { line(g, q, '#f4f8ffd8', 1.4); line(g, q.map(k => [k[0] + 1, k[1] + 1]), alpha(ink, .6), .8); }), shards: [[80, -14, 8], [104, 6, 6], [62, 8, 5]] } });
  }

  // ---- 窓の灯り ----
  {
    const L = [0, -112]; // 灯心
    // 読めない字。毎回ちがう形にゆれる、短い線の束
    const rune = (c, x, y, s, t, a) => { const q = i => sin(t * (1.3 + i * .37) + i * 2.4); c.save(); c.translate(x, y); c.lineCap = 'round'; for (const [w, col] of [[3.4, alpha('#ffcf70', .5 * a)], [1.3, alpha('#fffdf0', .95 * a)]]) { c.strokeStyle = col; c.lineWidth = w; c.beginPath(); c.moveTo(-s * .5 + q(0) * 1.6, -s * .5 + q(1) * 1.2); c.quadraticCurveTo(q(2) * 3, -s * .2 + q(3) * 2, s * .46 + q(4) * 1.4, -s * .4 + q(5)); c.moveTo(q(6) * 2, -s * .7); c.quadraticCurveTo(-s * .3 + q(7) * 2, q(8) * 2, q(9) * 2.4, s * .62); c.moveTo(-s * .3 + q(10), s * .2 + q(11)); c.quadraticCurveTo(q(12) * 2, s * .5, s * .4, s * .16 + q(13) * 1.6); c.stroke(); } c.restore(); };
    const draw = (c, G, o) => {
      const S = E.skin(o), t = S('towerst'), g = S('brass'), gl = S('glass'), ink = S.line('metal'), si = S.line('stone'), R = rng(5, 55), lit = S.has('lit') && !S.plain; E.ground(c, S, 104, 0, 0, 7);
      // 石の台。窓ぎわの柱
      V.block(c, [[-44, -12], [44, -12], [50, 0], [-50, 0]], t, 2.9, R, { ink: si, lw: S.lw || .8, lod: S.lod, n: 20 }); V.block(c, [[-30, -56], [30, -56], [34, -12], [-34, -12]], t, 3.1, R, { ink: si, lw: S.lw || .8, lod: S.lod, n: 34 }); V.block(c, [[-41, -68], [41, -68], [37, -55], [-37, -55]], t, 3.8, R, { ink: si, lw: S.lw || .8, lod: S.lod, n: 18 }); if (S.lod) { const a = B.path('M-13 -18V-36C-13 -48 13 -48 13 -36V-18Z'); fill(c, a, alpha(at(t, .6), .6)); c.save(); c.translate(1, 1.4); stroke(c, a, alpha(at(t, 4.8), .5), 1); c.restore(); W.mark(c, 0, -30, 1.1, at(t, 3.6), lit ? '#ffdf90' : at(t, .6)); }
      // ランプ。大きな硝子のほや
      const foot = B.path('M-19 -68C-17 -76 -9 -78 -7 -84H7C9 -78 17 -76 19 -68Z'); if (S.lw) stroke(c, foot, ink, S.lw); fill(c, foot, lin(c, -18, 0, 18, 0, at(g, 3.4), at(g, 4.6), at(g, 2.4), at(g, 1))); const bowl = B.path('M-16 -84C-18 -92 -13 -98 -10 -98H10C13 -98 18 -92 16 -84Z'); if (S.lw) stroke(c, bowl, ink, S.lw); fill(c, bowl, lin(c, -16, 0, 16, 0, at(g, 3), at(g, 4.4), at(g, 1.4)));
      const glass = B.path('M-11 -98C-24 -106 -27 -120 -20 -132C-15 -140 -10 -144 -9 -152H9C10 -144 15 -140 20 -132C27 -120 24 -106 11 -98Z'); if (S.lw) stroke(c, glass, S.line('glass'), S.lw * .9); fill(c, glass, lit ? lin(c, 0, -150, 0, -98, '#fff4c4a0', '#ffd87ac0', '#ffb84ca8') : alpha(at(gl, 3.4), .34)); c.fillStyle = E.glassEdge(c, -26, 26, gl, .9); c.fill(glass); line(c, [[-3, -98], [-2, -104]], S.plain ? at(g, .4) : '#4a2230', 2); if (S.lod) { c.fillStyle = S.plain ? alpha(at(gl, 5), .5) : '#ffffffd0'; c.beginPath(); sliver(c, -19, -112, -13, -137, 2, -3); c.fill(); }
      const cap = B.path('M-13 -151C-10 -160 -6 -161 -5 -166H5C6 -161 10 -160 13 -151Z'); if (S.lw) stroke(c, cap, ink, S.lw); fill(c, cap, lin(c, -12, 0, 12, 0, at(g, 3.4), at(g, 4.6), at(g, 1.4))); el(c, 0, -170, 4.6, 4.6, null, ink, 4); el(c, 0, -170, 4.6, 4.6, null, at(g, 3.8), 2);
    };
    const live = (c, G, o) => { const S = E.skin(o), lit = S.has('lit') && !S.plain; if (!lit) { if (S.has('out') && !S.plain && !S.ice && !o.calm) V.smoke(c, 0, -104, 34, 2.6, o.t, 1, .4); return; } const t = o.calm ? 1.2 : o.t, weak = S.has('weak'), k = weak ? .55 : 1; W.halo(c, 0, L[1], (weak ? 40 : 66) + 3 * sin(t * 1.7), '#ffe09a', weak ? .4 : .62); V.flame(c, L[0], L[1] + 8, 14 * k, 26 * k, t * .4, 5, { cols: ['#f0a040', '#ffc858', '#ffe48c', '#fff6cc', '#ffffff'], ink: 0, calm: 1 }); rune(c, L[0], L[1] - 3, 11 * (weak ? .8 : 1), t, weak ? .7 : 1); };
    W.add({ id: 'lampwindow', name: '窓の灯り', size: [120, 170], box: { x0: -74, x1: 74, y0: -186, y1: 14 }, draw, live, lights: (G, o) => { const s = W.words(o.state); return s.has('lit') && !s.has('stone') ? [{ x: 0, y: L[1], r: s.has('weak') ? 110 : 220, col: '#ffdc92', al: s.has('weak') ? .4 : .62, pool: s.has('weak') ? 120 : 240 }] : []; }, anchors: () => ({ flame: L, center: [0, -110] }), face: [0, -33, { k: .9, gap: 9, mouth: 9 }], states: { lit: '芯に、読めない字', 'lit+weak': '弱っている', out: '消えている' }, still: 'lit' },
      { mat: 'metal', ice: [[-44, 3, 12, -.3], [44, 4, 9, .3]], glint: [[-6, -120, 12]], foot: 48, hit: 'flame', like: 'rlamp', skins: pick('pale', 'stone', 'burnt', 'ice', 'wet'), take: [['lit', s => s.light, ['light']], ['weak', s => s.light && s.weak, ['weak']], ['out', s => !s.light, []]], why: '灯りが 大人の胸の高さ', touch: [W.touch('ほや', [0, -120], [.42, .5], '両手をかざす')], chip: { core: 'china', plain: 1, thin: 1, hole: [[6, -150], [2, -138], [9, -130], [5, -120], [14, -122], [28, -116], [28, -150]], shards: [[30, 6, 5], [46, 3, 3.4]] } });
  }

  // ---- 灰色の 小さな字 ---- まるくなって眠る。読める字は一つもない
  {
    const R0 = rng(9, 99), LIST = Array.from({ length: 17 }, (_, i) => { const row = i < 7 ? 0 : i < 13 ? 1 : 2, n = [7, 6, 4][row], j = i - [0, 7, 13][row]; return { x: (j - (n - 1) / 2) * 15.4 + R0.pm(3), y: -6 - row * 10.6 + R0.pm(1.6), r: R0.in(5.4, 7.2), a: R0() * TAU, k: Math.floor(R0() * 4), p: R0() * 6 }; });
    // 巻いた形が四つ。まるまった背と、しっぽ
    const CURL = [[[-1, .2], [-.7, -.8], [.3, -1], [1, -.2], [.6, .7], [-.2, .7], [-.4, .1], [.1, -.2]], [[-1, -.6], [0, -1], [1, -.4], [.8, .6], [-.1, .9], [-.8, .4], [-.3, -.1]], [[.9, -.8], [-.2, -1], [-1, -.1], [-.5, .8], [.5, .9], [.8, .2], [.1, 0]], [[-1, .6], [-.9, -.5], [0, -1], [.9, -.5], [.9, .5], [.2, .8], [-.1, .2]]];
    const one = (c, S, q, br, lift = 0) => { const g = S('grey2'), w = q.r * .74, pts = CURL[q.k].map(([x, y]) => [x * q.r * (1 + br * .05), y * q.r * (.86 + br * .08)]); c.save(); c.translate(q.x, q.y - lift - br * .8); c.rotate(sin(q.a) * .5); if (S.lw) line(c, pts, S.line('stone'), w + S.lw, true); line(c, pts, at(g, 2.6 + (q.x < 0 ? .5 : 0)), w, true); line(c, pts.map(([x, y]) => [x - w * .12, y - w * .2]), alpha(at(g, 4.8), .85), w * .3, true); if (S.lod && q.r > 5.8) { const [x, y] = pts[2]; line(c, [[x - 2.6, y + .4], [x - 1.5, y + 1.3], [x - .4, y + .4]], at(g, 0), .9, true); line(c, [[x + 1.4, y + .4], [x + 2.5, y + 1.3], [x + 3.6, y + .4]], at(g, 0), .9, true); } c.restore(); };
    const box = { x0: -76, x1: 78, y0: -86, y1: 11 };
    const draw = (c, G, o) => { const S = E.skin(o); E.ground(c, S, 122, 0, 0, 6); if (S.plain || S.ice || o.calm) LIST.forEach(q => one(c, S, q, 0)); else LIST.slice(0, 7).forEach(q => { el(c, q.x, q.y + 4, q.r, 2.4, alpha('#1f1228', .3)); }); };
    const live = (c, G, o) => { const S = E.skin(o); if (S.plain || S.ice) return; const up = S.has('stir'); LIST.forEach((q, i) => { const br = o.calm ? 0 : sin(o.t * 1.5 + q.p), l = up ? (o.calm ? 12 : 10 + 9 * sin(o.t * 1.1 + q.p)) + i * 1.2 : 0; one(c, S, q, br, l); if (up && !o.calm && i % 3 === 0) { c.fillStyle = alpha('#fff2c0', .5 + .5 * sin(o.t * 3 + q.p)); c.fill(E.starPath(q.x + 8, q.y - l - 8, 2.4, 4, .2)); } }); };
    W.add({ id: 'greyletters', name: '灰色の 小さな字', size: [118, 48], box, draw, live, anchors: () => ({ center: [0, -18] }), states: { normal: '眠っている', stir: '目をさまして、うきあがる' } },
      { mat: 'paper', ice: [[-52, 3, 8, -.3], [52, 3, 7, .3]], glint: [], foot: 54, hit: 'center', like: 'kite', take: [['stir', s => s.move || s.awake, ['move', 'awake']]], why: '一つが、指の先ほど', touch: [W.touch('ひと山', [0, -20], [.1, .2], 'しゃがんで のぞく')] });
  }
  W.group('踊り場と七層　鏡と灯り', '鏡に うつるもの、うつらないもの。灯りの字は、だれにも読めない', ['oldmirror', 'greatmirror', 'lampwindow', 'greyletters']);
  void quad; void plank; void rivet; void max; void min; void pow;
})(ObjectArt);
/* 名の塔　五層・六層。円い卓、塔のしるしの いす、半分の紙、七つの茶わん、来客の帳面。
   五層と六層は、同じ部屋の「忘れられた姿」と「待っている姿」。卓といすは同じ絵を使い、色は背景の光で変わる。
   いすの向きは 1〜7。背の彫刻を省くときは、向きに別の印を添えて絵を分ける。 */
(A => {
  'use strict';
  const { rng, lerp, alpha, pathOf, fill, stroke, clip, sliver, TAU } = A, M = A.matter, E = A.soft, B = A.brush, W = A.tower, V = A.vivid, { at, line, lin, el, shape, quad, plank, rivet } = M, { sin, cos, PI, max, min, abs } = Math;
  const P = A.LINK.PLAIN, pick = (...n) => n.map(k => P.find(r => r[0] === k));

  // 手前の一席を起点にする。七客の皿と、卓のくぼみは同じ楕円から採る。
  const seats = Array.from({length:7}, (_,i) => {
    const a = PI/2 + i*TAU/7;
    return [cos(a)*122, sin(a)*30];
  });
  // ---- 円い卓 ---- 縁に七つの くぼみ。長く手を置いた所だけ、すりへって明るい
  {
    const Y = -92, rx = 160, ry = 41, SEAT = seats.map(([x,y]) => [x,Y+y]);
    const draw = (c, G, o) => {
      const S = E.skin(o), w = S('walnut'), u = S('oak'), g = S('brass'), ink = S.line('wood'), R = rng(3, 330); E.ground(c, S, 214, 0, 0, 12);
      // 脚。ろくろの太い柱と、四つの足
      [[-1, 1], [1, 1], [-.36, 1.5], [.36, 1.5]].forEach(([s, k]) => { const q = B.path(`M${s * 14} -32C${s * 40} -30 ${s * 64} -20 ${s * 82} ${-4 + k * 4}L${s * 70} ${2 + k * 5}C${s * 56} -8 ${s * 34} -14 ${s * 12} -12Z`); if (S.lw) stroke(c, q, ink, S.lw); fill(c, q, lin(c, 0, -30, 0, 8, at(w, s < 0 ? 4 : 3), at(w, 1.2))); }); const col = M.lathe([[-60, 22], [-52, 17], [-42, 25], [-30, 28], [-18, 24], [-9, 28]]); if (S.lw) stroke(c, col, ink, S.lw); c.fillStyle = M.barrelLight(c, -28, 28, w, 'gloss'); c.fill(col); if (S.lod) [-44, -20].forEach(y => line(c, V.arc(0, y, 25, 5, .1, PI - .1), alpha(at(w, .3), .7), 1.6, true));
      // 天板。厚みのある縁
      const rim = pathOf(p => { p.moveTo(-rx, Y); p.ellipse(0, Y, rx, ry, 0, PI, 0, true); p.lineTo(rx - 3, Y + 13); p.ellipse(0, Y + 13, rx - 3, ry, 0, 0, PI); p.closePath(); }); if (S.lw) { stroke(c, rim, ink, S.lw * 1.2); el(c, 0, Y, rx, ry, null, ink, S.lw * 1.2); } c.fillStyle = M.barrelLight(c, -rx, rx, w, 'gloss', -.2); c.fill(rim); if (S.lod) { line(c, V.arc(0, Y + 8, rx - 2, ry, .06, PI - .06), alpha(at(g, 3.6), .8), 1.6, true); line(c, V.arc(0, Y + 11.6, rx - 3, ry, .06, PI - .06), alpha(at(w, .3), .8), 1.4, true); }
      const top = V.oval(0, Y, rx, ry); fill(c, top, lin(c, -120, Y - ry, 120, Y + ry, [0, at(u, 3.7)], [.5, at(u, 2.8)], [1, at(u, 1.8)]));
      clip(c, top, () => { if (S.lod) { for (let i = -7; i <= 7; i++) { const y = Y + i * 5.8; line(c, [[-rx, y], [rx, y]], alpha(at(u, .6), .4), 1); for (let j = 0; j < 4; j++) { const x = R.pm(rx), l = R.in(18, 60); line(c, [[x, y + R.in(1, 5)], [x + l, y + R.in(1, 5)]], alpha(at(u, R() < .5 ? 1.2 : 4.4), .3), .7, true); } } }
        // まんなかの すりへり と、道の線
        el(c, 0, Y, 42, 11, alpha(at(u, 4.8), .32)); SEAT.forEach(([x, y]) => { line(c, [[x * .36, Y + (y - Y) * .36], [x * .74, Y + (y - Y) * .74]], alpha(at(u, 1), .5), 1.4); });
        SEAT.forEach(([x, y], i) => { el(c, x, y, 23, 7, at(u, 1.1)); el(c, x + .8, y + 1.2, 21.4, 5.9, lin(c, 0, y - 6, 0, y + 7, at(u, 2.2), at(u, 4.2))); if (S.lod) { line(c, V.arc(x, y, 22, 6.6, .3, PI - .4), alpha(at(u, 5), .7), 1, true); } void i; }); });
      if (S.lod) { el(c, 0, Y, 13, 3.6, at(g, 2.8), ink, 1); el(c, -2, Y - .8, 7, 1.5, at(g, 4.4)); line(c, V.arc(0, Y, rx - 3, ry - 1.8, PI * 1.04, PI * 1.6), alpha(at(u, 5), .6), 1.5, true); }
      if (S.wet) M.sheen(c, [[-90, Y - 6, 26, 1.4, .06], [40, Y + 14, 22, 1.2, -.04], [-20, Y + 24, 16, 1, 0]]);
    };
    W.add({ id: 'roundtable', name: '円い卓', size: [330, 120], box: { x0: -174, x1: 174, y0: -142, y1: 22 }, draw, anchors: () => ({ top: [0, -92], center: [0, -80], seats: SEAT.map(q => [q[0], q[1]]) }), face: [0, -88, { k: 1.2, gap: 14, mouth: 11 }], states: { normal: '七つの くぼみ' } },
      { mat: 'wood', ice: [[-78, 8, 14, -.3], [78, 8, 11, .3]], glint: [[-70, -92, 18], [50, -84, 14]], foot: 92, hit: 'top', why: '七人で かこむ。人の腰の高さ', touch: [W.touch('天板', [-140, -92], [.42, .5], '手を置く')], snap: { line: [[60, -160], [66, -104], [58, -86], [70, -64], [62, -40]], move: [6, 5, 7, 60, -70], bones: [[[58, -88], [72, -64]]], l: 9, chips: 1 } });
  }

  // ---- 塔のしるしの いす ----
  {
    // 置く向き。1・5 は横、2〜4 は正面、6・7 は背中。lean は背もたれの ずれ
    const WAY = [0, { lean: -15, side: 1 }, { lean: -7 }, { lean: 0 }, { lean: 7 }, { lean: 15, side: 1 }, { lean: 7, back: 1 }, { lean: -7, back: 1 }], CUSH = [0, 'velvet', 'teal', 'ochre', 'navy', 'grey', 'plum', 'olive'];
    const leg = (c, S, x0, y0, x1, y1, r, w, v) => E.tube(c, [[x0, y0, r], [(x0 + x1) / 2 + .6, (y0 + y1) / 2, r * .82], [x1, y1, r]], w, S, { ink: S.line('wood'), v });
    const PLAIN = 8, direction = G => G.seed & 7;
    const rest = (c, S, x, y, back, seed, plain) => { // 背もたれ。上のまんなかに しるし
      const w = S('walnut'), k = S(CUSH[seed]), g = S('brass'), ink = S.line('wood'), p = B.path(`M${x - 25} ${y}L${x - 28} ${y - 46}C${x - 27} ${y - 60} ${x - 13} ${y - 60} ${x} ${y - 66}C${x + 13} ${y - 60} ${x + 27} ${y - 60} ${x + 28} ${y - 46}L${x + 25} ${y}Z`), q = B.path(`M${x - 17} ${y - 7}L${x - 19.6} ${y - 42}C${x - 18} ${y - 50} ${x - 9} ${y - 49} ${x} ${y - 53}C${x + 9} ${y - 49} ${x + 18} ${y - 50} ${x + 19.6} ${y - 42}L${x + 17} ${y - 7}Z`);
      if (S.lw) stroke(c, p, ink, S.lw); fill(c, p, lin(c, x - 26, y - 60, x + 26, y, at(w, 4), at(w, 2.7), at(w, 1.6))); if (S.lod) { stroke(c, q, at(w, .4), 2.4); line(c, [[x - 25, y - 6], [x - 26.4, y - 46]], alpha(at(w, 5), .6), 1.1); }
      if (back) { [-10, 0, 10].forEach(d => plank(c, quad([[x + d - 4.4, y - 8], [x + d - 4.8, y - 46], [x + d + 4.8, y - 46], [x + d + 4.4, y - 8]]), w, rng(seed + d, 2), { v: 2.2, lod: S.lod, knot: 0 })); } else { fill(c, q, E.puff(c, x, y - 28, 22, 26, k, 2.6)); if (S.lod) [[-8, -20], [8, -20], [-8, -36], [8, -36]].forEach(([a, b]) => { el(c, x + a, y + b, 1.5, 1.5, at(k, .8)); line(c, [[x + a - 4, y + b - 3], [x + a, y + b], [x + a + 4, y + b - 3]], alpha(at(k, .9), .5), .9, true); }); }
      if (plain) {
        // 取付金具ごとない。木口の細い照りだけを残す。
        if (S.lod) {
          line(c, [[x-23,y-53],[x-12,y-57],[x,y-62],[x+18,y-54]], alpha(at(w,5),.75),1.4,true);
          line(c, [[x-10,y-54],[x-3,y-56],[x+6,y-55]], alpha(at(w,1),.55),.8,true);
        }
        return;
      }
      const m = V.oval(x, y-60,10.4,10.3);
      if(S.lw) stroke(c,m,S.line('metal'),S.lw);
      fill(c,m,lin(c,x-8,y-68,x+8,y-52,at(g,4.9),at(g,3.9),at(g,2.4)));
      W.mark(c,x,y-59.8,.92,S.plain ? at(g,.4) : '#462335',at(g,4.8));
    };
    const seat = (c, S, x, y, seed) => { const w = S('walnut'), k = S(CUSH[seed]), ink = S.line('wood'), f = shape([[x - 27, y - 13], [x + 27, y - 13], [x + 32, y + 3], [x - 32, y + 3]]), e = shape([[x - 32, y + 3], [x + 32, y + 3], [x + 31, y + 11], [x - 31, y + 11]]); if (S.lw) { stroke(c, f, ink, S.lw); stroke(c, e, ink, S.lw); } fill(c, e, lin(c, 0, y + 3, 0, y + 11, at(w, 3.4), at(w, 1.6))); fill(c, f, at(w, 3)); const p = B.path(`M${x - 24} ${y - 12}C${x - 10} ${y - 17} ${x + 10} ${y - 17} ${x + 24} ${y - 12}C${x + 29} ${y - 6} ${x + 30} ${y} ${x + 27} ${y + 3}C${x + 10} ${y + 6} ${x - 10} ${y + 6} ${x - 27} ${y + 3}C${x - 30} ${y} ${x - 29} ${y - 6} ${x - 24} ${y - 12}Z`); if (S.lw) stroke(c, p, S.line('wood'), 1.5); fill(c, p, E.puff(c, x, y - 4, 32, 13, k, 2.8)); if (S.lod) { el(c, x + 1, y - 4, 13, 4, alpha(at(k, 1), .34)); E.stitch(c, V.arc(x, y - 4, 24, 7, 0, PI), alpha(at(k, 4.8), .7), .8, 2, 1.8); } };
    const draw = (c, G, o) => {
      const S = E.skin(o), w = S('walnut'), n = direction(G), plain = !!(G.seed & PLAIN), q = WAY[n] || WAY[3], L = q.lean, r = q.side ? 1 : 0; E.ground(c, S, 74, 0, L * .2, 5.6); const y = -44;
      if (q.back) { leg(c, S, -25 - L * .4, y + 4, -26 - L * .5, -7, 3.2, w, 1.9); leg(c, S, 25 - L * .4, y + 4, 26 - L * .5, -7, 3.2, w, 1.5); c.save(); c.translate(-L * .5, -5); seat(c, S, 0, y, n); c.restore(); leg(c, S, -25 + L * .3, y + 8, -27 + L * .3, 0, 3.6, w, 3); leg(c, S, 25 + L * .3, y + 8, 27 + L * .3, 0, 3.6, w, 2.3); rest(c, S, L * .4, y + 10, 1, n, plain); }
      else { leg(c, S, -23 + L, y - 4, -24 + L, -8, 3, w, 1.8); leg(c, S, 23 + L, y - 4, 24 + L, -8, 3, w, 1.4); rest(c, S, L * (1 + r * .3), y - 6, 0, n, plain); seat(c, S, 0, y, n); leg(c, S, -27, y + 10, -28, 0, 3.6, w, 3); leg(c, S, 27, y + 10, 28, 0, 3.6, w, 2.3); if (S.lod) { line(c, [[-27, -16], [27, -16]], S.line('wood'), 4.4); line(c, [[-27, -16.4], [27, -16.4]], at(w, 3), 2.2); } }
      if (S.has('sat') && S.lod) { line(c, [[-34, -70], [-40, -76]], alpha('#ffe9b0', .8), 1.6); }
    };
    W.add({ id: 'sevenchair', name: '塔のしるしの いす', size: [70, 116], box: { x0: -58, x1: 58, y0: -132, y1: 13 }, draw, anchors: G => ({ seat: [0, -48], mark: [(WAY[direction(G)] || WAY[3]).lean, -110], center: [0, -56] }), face: [0, -76, { k: .84, gap: 9, mouth: 9 }], seeds: [1, 2, 3, 4, 5, 6, 7 | PLAIN], states: { normal: '向きと 布の色が、七つとも ちがう' } },
      { mat: 'wood', ice: [[-28, 2, 9, -.3], [28, 3, 7, .3]], glint: [[-6, -84, 12]], foot: 34, hit: 'seat', like: 'chair', why: '大人の腰かけ。座面は ひざの上', touch: [W.touch('座面', [0, -48], [.18, .28], 'すわる')], snap: { line: [[-60, -30], [-27, -28], [-10, -32], [10, -27], [27, -30], [60, -27]], move: [3, 2, 8, 24, -28], bones: [[[-31, -29], [-24, -29]], [[24, -29], [31, -29]]], l: 6, chips: 1 } });
    W.SEED.sevenchair = (id, o) => (+id.slice(-1) || 3) | (o.look === 'plain' ? PLAIN : 0);
  }

  // ---- 半分に やぶれた紙 ---- 右半分がない。まんなかの字は、まるく にじんでいる
  {
    const EDGE = [[14, -57], [19, -51], [13, -45], [20, -38], [15, -31], [23, -24], [17, -17], [25, -11], [20, -4]], TOP = [[-41, -53], ...EDGE, [-49, -1]];
    const draw = (c, G, o) => {
      const S = E.skin(o), p = S('paper'), ink = S.line('paper'), R = rng(4, 44), f = shape(TOP), hole = !S.plain; E.ground(c, S, 84, 0, -12, 5); if (S.lw) stroke(c, f, ink, S.lw); fill(c, f, lin(c, -46, -56, 20, 0, at(p, 4.7), at(p, 4), at(p, 2.9)));
      clip(c, f, () => {
        if (S.lod) { for (let i = 0; i < 16; i++) el(c, R.in(-48, 20), R.in(-56, 0), R.in(2, 8), R.in(1, 4), alpha(at(p, R() < .5 ? 2 : 4.9), .3)); [-40, -22].forEach(y => { line(c, [[-52, y], [28, y - 1]], alpha(at(p, 1.6), .4), 1); line(c, [[-52, y + 1], [28, y]], alpha(at(p, 5), .6), .7); }); }
        const k = alpha(S.plain ? at(p, .6) : '#4b3a6a', .72); if (S.lod) { [-48, -43].forEach((y, i) => W.scrawl(c, R, -34 + i, y, 38 - i * 6, k, .9, 3)); [-14, -9].forEach((y, i) => W.scrawl(c, R, -40, y, 44 + i * 6, k, .9, 3)); }
        // にじみ。涙の丸い輪
        const g = c.createRadialGradient(-4, -28, 1, -4, -28, 14); g.addColorStop(0, alpha(hole ? '#5b4a8c' : at(p, 1), .7)); g.addColorStop(.55, alpha(hole ? '#7a6cae' : at(p, 2), .42)); g.addColorStop(.86, alpha(hole ? '#6a5a9c' : at(p, 1.4), .5)); g.addColorStop(1, alpha('#6a5a9c', 0)); c.fillStyle = g; c.beginPath(); c.ellipse(-4, -28, 15, 10.5, 0, 0, TAU); c.fill(); if (S.lod) { el(c, -4, -28, 13.4, 9.2, null, alpha(hole ? '#5b4a8c' : at(p, 1), .55), 1); line(c, [[-9, -31], [-2, -25]], alpha(hole ? '#3e3168' : at(p, .6), .4), 2.4, true); line(c, [[2, -32], [-6, -24]], alpha(hole ? '#3e3168' : at(p, .6), .28), 3, true); } });
      if (S.lod) { line(c, EDGE, at(p, 5), 2.6); line(c, EDGE.map(([x, y]) => [x - 2, y]), alpha(at(p, 1.6), .5), .8); // すみの、紙の虫の落書き
        const k = S.plain ? at(p, .5) : '#6a4a3a', X = -36, Y = -8; c.save(); c.translate(X, Y); c.scale(1.05, .8); el(c, 0, 0, 4.6, 3.6, null, k, 1); el(c, -5, -1.4, 2.4, 2.4, null, k, 1); el(c, -5.8, -1.8, .6, .6, k); [[-1.6, 3], [1.4, 3.4], [-2, -3.4], [1.6, -3.4]].forEach(([x, y]) => line(c, [[x, y], [x + (y > 0 ? -.8 : .8), y * 1.6]], k, .9)); line(c, [[-6, -3.4], [-8, -6]], k, .8); line(c, [[-4.4, -3.6], [-4.6, -6.6]], k, .8); c.restore(); }
      if (S.lod) { const q = shape([[-41, -53], [-30, -54.6], [-39, -46]]); fill(c, q, at(p, 2.6)); line(c, [[-30, -54.6], [-39, -46]], alpha(ink, .6), .9); }
    };
    W.add({ id: 'halfpaper', name: '半分に やぶれた紙', size: [92, 62], box: { x0: -58, x1: 40, y0: -66, y1: 8 }, draw, anchors: () => ({ stain: [-4, -28], edge: [18, -30], center: [-12, -28] }), face: [-14, -38, { k: .7, gap: 8 }], states: { normal: '右半分がない' } },
      { mat: 'paper', ice: [[-44, 1, 7, -.3], [18, 0, 6, .3]], glint: [[-24, -34, 9]], foot: 0, hit: 'center', like: 'kite', held: 1, why: '両手でひろげる紙の、半分', touch: [W.touch('左の ふち', [-44, -28], [.55, .66], '両手で持つ')], chip: { core: 'paper', plain: 1, thin: .8, hole: [[-49, -1], [-44, -12], [-36, -10], [-30, -16], [-24, -8], [-16, -10], [-12, 0], [-30, 6]], shards: [], scraps: [[-30, 3, 8, 3]] } });
  }

  // ---- 七つの茶わん ---- どれも、まだ湯気
  {
    // 皿の基準高と卓の脚では遠近倍率が違う。六層の配置で両方の倍率を合わせる。
    const CUPS = seats.map(([x,y],i) => ({x,y,i})), TINT = ['olive','red','teal','ochre','navy','petal','plum'], back = CUPS.slice().sort((a,b) => a.y-b.y);
    const cup = (c, S, q) => { const p = S('china'), b = S(TINT[q.i]), t = S('tea'), ink = S.line('china'); c.save(); c.translate(q.x, q.y); if (q.x < -1) c.scale(-1,1); el(c, 0, 0, 14.6, 4.4, at(p, 2.6), S.lw ? ink : 0, S.lw * .8); el(c, 0, -1, 13.8, 3.7, at(p, 4)); const k = B.path('M-10.4 -19C-10.4 -8 -7 -2 -4 -2H4C7 -2 10.4 -8 10.4 -19Z'); line(c, V.arc(11, -12, 4.6, 5, -1.5, 1.5), ink, 4, true); line(c, V.arc(11, -12, 4.6, 5, -1.5, 1.5), at(p, 3.6), 1.9, true); if (S.lw) stroke(c, k, ink, S.lw * .85); fill(c, k, lin(c, -10, 0, 10, 0, at(p, 4), at(p, 4.8), at(p, 3.4), at(p, 2))); clip(c, k, () => { line(c, V.arc(0, -13.4, 10.4, 2.6, 0, PI), at(b, 2.8), 2.6, true); if (S.lod) W.mark(c, 0, -5.4, .34, at(b, 2)); }); el(c, 0, -19, 10.4, 2.9, at(p, 4.8), S.lw ? ink : 0, 1.3); if (!S.has('empty')) { el(c, 0, -18.6, 8.8, 2.1, S.ice ? at(S('ice'), 3.6) : at(t, 2.4)); if (S.lod) el(c, -2.6, -19, 3.4, .7, alpha('#fff2d0', .7)); } else el(c, 0, -18.6, 8.8, 2.1, at(p, 1.4)); c.restore(); };
    const draw = (c, G, o) => { const S = E.skin(o); if (S.ground) back.forEach(q => { el(c, q.x + 1, q.y + 1.6, 15.4, 4.2, alpha('#1b1026', .4)); }); back.forEach(q => cup(c, S, q)); };
    const live = (c, G, o) => { const S = E.skin(o); if (S.plain || S.ice || S.has('empty')) return; const t = o.calm ? 1 : o.t; CUPS.forEach((q, i) => { for (let j = 0; j < 2; j++) E.wisp(c, q.x + j * 4 - 2, q.y - 20, 26, (t * .32 + i * .13 + j * .5) % 1, 2.6, t, i + j * 3, '255,255,255', .5); }); };
    W.add({ id: 'seventea', name: '七つの茶わん', size: [278, 82], box: { x0: -145, x1: 145, y0: -84, y1: 46 }, draw, live, anchors: () => ({ center: [0, 18], cups: CUPS.map(q => [q.x, q.y - 18]) }), face: [0, 19, { k: .5, gap: 6 }], still: 'full', states: { full: 'まだ 湯気が 立っている', empty: '飲みほした、または かわいた' } },
      { mat: 'clay', ice: [[-119, -7, 6, -.3], [119, -7, 6, .3]], glint: [[-53, -46, 6], [53, -46, 6]], foot: 0, hit: 'center', like: 'teacup', skins: [...pick('pale'), ['stone', s => s.stone, ['stone', 'wet']], ...pick('burnt', 'ice')], take: [['empty', s => !s.wet && !s.stone, []], ['full', s => s.wet, ['wet', 'fire']]], why: '七人ぶん。片手の茶わん', touch: [W.touch('取っ手', [13, 16], [.5, .8], '口もとへ運ぶ')], chip: { core: 'china', lip: 5, thin: 1.2, hole: [[-7, 6], [-4, 16], [0, 13], [4, 18], [8, 6]], inner: (g, S) => { g.fillStyle = at(S('china'), .6); g.fillRect(-10, 4, 24, 20); }, shards: [[-14, 34, 3.4], [18, 34, 3]] } });
  }

  // ---- 来客の帳面 ---- 書見台つき。左は にじんだ古い名前、右は まっしろ
  {
    const L = [[-50, -52], [-3, -58], [-2, -29], [-54, -22]], Rr = [[3, -58], [50, -52], [54, -22], [2, -29]];
    const draw = (c, G, o) => {
      const S = E.skin(o), w = S('walnut'), l = S('wine'), p = S('paper'), g = S('brass'), ink = S.line('wood'), R = rng(8, 88); E.ground(c, S, 92, 0, 0, 6);
      [[-34, 1], [34, 1]].forEach(([x]) => { const q = B.path(`M${x - 8} -24L${x - 11} 0H${x + 11}L${x + 8} -24Z`); if (S.lw) stroke(c, q, ink, S.lw); fill(c, q, lin(c, x - 10, 0, x + 10, 0, at(w, 3.8), at(w, 1.8))); }); plank(c, quad([[-34, -13], [34, -13], [34, -7], [-34, -7]]), w, R, { v: 2.4, lod: S.lod, knot: 0 }); const lip = shape([[-60, -21], [60, -21], [62, -13], [-62, -13]]); if (S.lw) stroke(c, lip, ink, S.lw); fill(c, lip, lin(c, 0, -21, 0, -13, at(w, 4), at(w, 1.8)));
      const cov = shape([[-54, -57], [0, -62], [54, -57], [59, -20], [-59, -20]]); if (S.lw) stroke(c, cov, ink, S.lw); fill(c, cov, lin(c, -50, -60, 50, -20, at(l, 3.4), at(l, 1.8)));
      [L, Rr].forEach((q, i) => { const f = shape(q); if (S.lod) for (let k = 3; k > 0; k--) { c.save(); c.translate((i ? 1 : -1) * k * .8, k * 1.1); fill(c, f, at(p, k % 2 ? 2.4 : 3.6)); c.restore(); } if (S.lw) stroke(c, f, S.line('paper'), 1.3); fill(c, f, lin(c, i ? 0 : -52, 0, i ? 52 : 0, 0, ...(i ? [at(p, 3.4), at(p, 4.9), at(p, 4.4)] : [at(p, 4.2), at(p, 4.4), at(p, 2.8)]))); });
      if (S.lod) { const F = quad([L[0], L[1], L[2], L[3]]), k = S.plain ? at(p, .8) : '#54487c'; for (let i = 0; i < 5; i++) { const a = F(.12, .16 + i * .17), b = F(.12 + R.in(.44, .74), .16 + i * .17), d = Math.atan2(b[1] - a[1], b[0] - a[0]); el(c, (a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (b[0] - a[0]) * .5, 2.1, alpha(k, .22), 0, 0, d); c.save(); c.translate(a[0], a[1]); c.rotate(d); W.scrawl(c, R, 0, 0, b[0] - a[0], alpha(k, .4), 1, 2.6); c.restore(); }
        if (S.has('signed')) { const Q = quad(Rr); ['#33507a', '#a8443c', '#4a4258'].forEach((col, i) => { const a = Q(.14, .2 + i * .22), b = Q(.6 - i * .08, .2 + i * .22), d = Math.atan2(b[1] - a[1], b[0] - a[0]); c.save(); c.translate(a[0], a[1]); c.rotate(d); W.scrawl(c, R, 0, 0, b[0] - a[0], S.plain ? at(p, .8) : col, [1.2, 1.7, .9][i], [3, 4.4, 2.2][i]); c.restore(); }); } }
      // 羽のペンと、しおりひも
      line(c, [[0, -59], [-1, -28], [-4, -12], [-2, -3]], S.line('wood'), 3.2, true); line(c, [[0, -59], [-1, -28], [-4, -12], [-2, -3]], at(S('red'), 2.8), 1.7, true); const fe = B.path('M34 -20C40 -36 48 -46 62 -54C64 -44 54 -30 38 -20Z'); if (S.lw) stroke(c, fe, S.line('paper'), S.lw * .8); fill(c, fe, lin(c, 36, -44, 58, -28, at(S('white'), 4.6), at(S('white'), 2.4))); line(c, [[30, -14], [42, -30], [60, -52]], at(S('white'), 1.2), 1, true); void rivet; void g;
    };
    W.add({ id: 'guestbook', name: '来客の帳面', size: [110, 60], box: { x0: -72, x1: 74, y0: -72, y1: 12 }, draw, anchors: () => ({ page: [26, -42], center: [0, -40] }), face: [0, -17, { k: .62, gap: 9 }], states: { normal: '右のページは まっしろ', signed: '三人の名前が 入った' } },
      { mat: 'paper', ice: [[-46, 1, 9, -.3], [46, 2, 7, .3]], glint: [[-24, -42, 9]], foot: 44, hit: 'page', like: 'book', take: [['signed', s => s.signed, ['signed']]], why: '台ごと ひざの高さ', touch: [W.touch('右のページ', [26, -42], [.3, .42], 'かがんで書く')], chip: { core: 'paper', plain: 1, thin: .8, lip: 5, hole: [[28, -60], [32, -48], [27, -42], [36, -36], [44, -42], [60, -44], [60, -62]], inner: (g, S) => { g.fillStyle = at(S('paper'), 2.2); g.fillRect(20, -62, 44, 32); }, shards: [], scraps: [[50, 4, 8, 3], [-14, 7, 7, -3]] } });
  }
  W.group('五層・六層　七人の部屋', '七つの席と、七つの茶わん。紙は、半分だけ', ['roundtable', 'sevenchair', 'halfpaper', 'seventea', 'guestbook']);
  void max; void min; void abs; void sliver; void lerp;
})(ObjectArt);
/* 凍った湖。小舟、釣りの穴、紺のそり、氷のかたまり、港からの荷車。
   小舟は、はじめは氷の中に さかさに うつっているだけ（mirage）。あらわすと、氷の上に乗る。
   湖面にひらたく描く物（穴・氷の中の小舟）は、places.js の flat:1。人の足もとより下に描く */
(A => {
  'use strict';
  const { rng, lerp, alpha, pathOf, fill, stroke, clip, sliver, TAU } = A, M = A.matter, E = A.soft, B = A.brush, W = A.tower, V = A.vivid, { at, line, lin, el, shape, quad, plank, rivet } = M, { sin, cos, PI, max, min, abs } = Math;
  const P = A.LINK.PLAIN, pick = (...n) => n.map(k => P.find(r => r[0] === k));

  // ---- 小舟 ----
  {
    const hull = (c, S, R) => {
      const w = S('oak'), g = S('grey'), b = S('blue'), ink = S.line('wood'); // 内がわ → 腰かけ → 外板
      const inn = B.path('M-104 -56C-70 -44 -36 -40 2 -40C44 -40 78 -46 102 -62C80 -30 40 -26 0 -26C-44 -26 -82 -32 -104 -56Z'); if (S.lw) stroke(c, inn, ink, S.lw); fill(c, inn, lin(c, 0, -60, 0, -26, at(w, 1), at(w, 2)));
      [[-46, -39, 15], [10, -36, 16], [58, -40, 13]].forEach(([x, y, l]) => { const f = quad([[x - l, y - 6], [x + l, y - 6.6], [x + l + 2, y], [x - l - 2, y + .6]]); if (S.lw) stroke(c, M.rim(f), ink, S.lw * .8); plank(c, f, g, R, { v: 3.4, lod: S.lod, knot: 0 }); });
      const out = B.path('M-107 -58C-78 -40 -40 -34 0 -34C44 -34 82 -42 106 -66C102 -34 84 -8 58 -1C24 4 -26 4 -58 -1C-84 -8 -102 -30 -107 -58Z'); if (S.lw) stroke(c, out, ink, S.lw * 1.1); fill(c, out, lin(c, 0, -60, 0, 2, [0, at(w, 4.1)], [.5, at(w, 2.8)], [1, at(w, 1.2)]));
      clip(c, out, () => { [0, 1, 2].forEach(i => { const q = [[-104 + i * 9, -50 + i * 13], [-56, -23 + i * 9], [0, -18 + i * 8.6], [58, -23 + i * 9], [100 - i * 8, -52 + i * 13]]; line(c, q, at(w, .5), 1.7, true); if (S.lod) line(c, q.map(k => [k[0], k[1] + 1.8]), alpha(at(w, 4.6), .5), .9, true); }); if (S.lod) { V.grain(c, R, { x0: -100, x1: 100, y0: -56, y1: 0 }, 50, [alpha(at(w, .7), .34), alpha(at(w, 4.8), .3)], 1.6); [-70, -34, 4, 42, 74].forEach(x => { [-24, -12].forEach(y => rivet(c, x, y - abs(x) * .1, 1.1, S('iron'))); }); }
        const s = [[-112, -53], [-60, -34], [0, -28.4], [60, -34], [112, -60]]; line(c, s, at(b, 2.4), 7, true); if (S.lod) line(c, s.map(k => [k[0], k[1] - 2.2]), alpha(at(b, 4.4), .8), 1.4, true); });
      const lip = [[-107, -58], [-78, -42], [-40, -35], [0, -34], [44, -36], [82, -46], [106, -66]]; line(c, lip, ink, 6, true); line(c, lip, at(g, 3.9), 3.4, true); if (S.lod) line(c, lip.map(k => [k[0], k[1] - 1]), alpha(at(g, 5), .8), .9, true);
      // もやい綱と、櫂
      E.cord(c, [[102, -60], [110, -46], [104, -34], [96, -40], [101, -54]], 3, S('rope'), S, { lw: 1.6 }); E.tube(c, [[-88, -47, 2.2], [-20, -52, 2.2], [48, -60, 2.2]], g, S, { ink, v: 3.4 }); const bl = B.path('M46 -63C58 -70 76 -74 86 -70C88 -66 74 -58 50 -56Z'); if (S.lw) stroke(c, bl, ink, S.lw * .9); fill(c, bl, lin(c, 46, -72, 80, -56, at(g, 4.6), at(g, 2.8)));
    };
    const draw = (c, G, o) => {
      const S = E.skin(o), R = rng(2, 214);
      if (S.has('mirage')) { // 氷の中。上下をひっくり返し、青くうすく。上に、氷の筋
        c.save(); c.globalAlpha *= .74; c.save(); c.translate(0, -74); c.scale(1, -.92); hull(c, S, R); c.restore(); c.restore(); const e = V.oval(0, -38, 122, 45); clip(c, e, () => { const g = lin(c, 0, -82, 0, 6, alpha('#8fd0f0', .1), alpha('#4f94cc', .62)); c.fillStyle = g; c.globalCompositeOperation = 'source-atop'; c.fillRect(-130, -90, 260, 100); c.globalCompositeOperation = 'source-over'; });
        if (S.lod) { [[-96, -70, 34, 1.4], [-20, -84, 50, 1.2], [38, -30, 44, 1.5], [-70, -14, 46, 1.2], [60, -76, 30, 1]].forEach(([x, y, l, w]) => V.glint(c, x + l / 2, y, l, w, '#ffffffa0')); V.fissure(c, R, { x0: -100, x1: 100, y0: -80, y1: 2 }, ['#2d6794', '#4f97c8', '#78bfe2', '#9fd4ec', '#d9f3fb', '#fff'], 3); } return; }
      E.ground(c, S, 190, 0, 0, 9); hull(c, S, R); if (S.has('snowy') && !S.plain) W.snow(c, S, R, [[-52, -45], [-20, -45], [26, -43], [66, -49]], 6);
    };
    const live = (c, G, o) => { if (!W.words(o.state).has('mirage') || o.calm) return; const k = o.t * .16 % 1; if (k < .5) { const u = k * 2; V.glint(c, lerp(-100, 100, u), lerp(-16, -64, u), 30, 1.6, alpha('#ffffff', .8 * sin(u * PI))); } V.twinkle(c, [[-60, -58, 6], [30, -20, 5], [76, -52, 6]], o.t, o.calm); };
    W.add({ id: 'iceboat', name: '小舟', size: [214, 82], box: { x0: -128, x1: 128, y0: -92, y1: 14 }, draw, live, anchors: () => ({ center: [0, -36], bow: [104, -62] }), face: [-10, -14, { k: 1.1, gap: 14, mouth: 8 }], states: { mirage: '氷の中に、うつっているだけ', normal: '氷の上に、ほんものの小舟' }, still: 'mirage' },
      { mat: 'wood', ice: [[-60, 4, 13, -.3], [62, 4, 11, .3]], glint: [[-30, -26, 14]], foot: 74, hit: 'center', take: [['mirage', s => s.mira && !s.real, ['mira', 'ice']]], why: '三人が乗れる', touch: [W.touch('ふち', [60, -40], [.14, .22], 'またいで乗る')], chip: { core: 'wood', plain: 1, thin: 1.4, hole: [[-46, -24], [-36, -28], [-28, -22], [-18, -26], [-12, -18], [-18, -10], [-28, -13], [-38, -8], [-44, -15]], inner: (g, S) => { g.fillStyle = at(S('oak'), .1); g.fillRect(-60, -40, 60, 40); }, shards: [[-34, 5, 6], [-16, 8, 4]] } });
  }

  // ---- 釣りの穴 ---- 穴と、先生の小さないす、読みかけの本
  {
    const X = -22, Y = -14; const Q = V.arc(X, Y, 36, 11.4, 0, TAU, 16).slice(0, 16);
    const draw = (c, G, o) => {
      const S = E.skin(o), R = rng(6, 124), n = S('snow'), k = S('ice'), w = S('oak'), l = S('teal'), p = S('paper'), ink = S.line('wood');
      // かき出した雪のふち。大小の かたまりが輪になる
      const q = V.shore(V.arc(X, Y, 50, 18, 0, TAU, 14).slice(0, 14), R, 3.4), sp = V.closed(q); if (S.lw) stroke(c, sp, alpha(S.plain ? S.line('stone') : '#33528c', .9), S.lw); fill(c, sp, lin(c, -70, -30, 20, 6, at(n, 4.8), at(n, 2.6))); if (S.lod) for (let i = 0; i < 18; i++) { const a = i / 18 * TAU + R.pm(.1), x = X + cos(a) * 43, y = Y + sin(a) * 14.6, r = R.in(3.4, 6.4); el(c, x + 1.4, y + 1.6, r, r * .5, alpha(at(n, 1.2), .5)); el(c, x, y, r, r * .56, at(n, sin(a) > 0 ? 3.6 : 4.7)); el(c, x - r * .3, y - r * .2, r * .4, r * .2, '#ffffff'); }
      const hole = V.closed(V.shore(Q, R, 1.6)); stroke(c, hole, at(k, 1.4), 5); stroke(c, hole, at(k, 4.4), 2);
      if (S.has('shut')) V.icing(c, S, V.shore(Q, rng(7, 7), 1.4), R, { thick: 2, cracks: 3, plates: 5 }); else { fill(c, hole, S.plain ? at(S('water'), .8) : lin(c, 0, Y - 11, 0, Y + 11, '#0d2149', '#1c4d86')); clip(c, hole, () => { c.save(); c.translate(0, 4.4); stroke(c, hole, alpha(at(k, 3.6), .5), 3); c.restore(); if (S.lod) [[X - 14, Y - 1, 12], [X + 10, Y + 4, 14]].forEach(([x, y, r]) => V.glint(c, x, y, r, .9, '#bfe8ff90')); }); }
      // 折りたたみのいすと本
      const cx = 42; line(c, [[cx - 15, -26], [cx + 13, 0]], ink, 5.6); line(c, [[cx + 15, -26], [cx - 13, 0]], ink, 5.6); line(c, [[cx - 15, -26], [cx + 13, 0]], at(w, 3), 3.2); line(c, [[cx + 15, -26], [cx - 13, 0]], at(w, 3.8), 3.2); const seat = B.path(`M${cx - 19} -31C${cx - 6} -25 ${cx + 6} -25 ${cx + 19} -31L${cx + 18} -24C${cx + 6} -18 ${cx - 6} -18 ${cx - 18} -24Z`); if (S.lw) stroke(c, seat, ink, S.lw * .9); fill(c, seat, lin(c, 0, -31, 0, -19, at(S('red'), 3.6), at(S('red'), 1.8)));
      c.save(); c.translate(cx, -29); c.rotate(-.07); const cov = shape([[-15, -4], [0, -7.4], [15, -4], [16, 1], [0, -1.4], [-16, 1]]); if (S.lw) stroke(c, cov, ink, S.lw * .9); fill(c, cov, at(l, 2.4)); [-1, 1].forEach(s => { const pg = pathOf(z => { z.moveTo(0, -7.6); z.quadraticCurveTo(s * 7, -11, s * 14, -6.4); z.lineTo(s * 14.6, -2); z.quadraticCurveTo(s * 7, -5.6, 0, -2.6); z.closePath(); }); fill(c, pg, lin(c, 0, -10, s * 14, -2, at(p, s < 0 ? 4.7 : 4.9), at(p, 3.4))); if (S.lod) { stroke(c, pg, alpha(S.line('paper'), .7), .8); [0, 1].forEach(i => line(c, [[s * 3, -6.6 + i * 1.6], [s * 11, -6.4 + i * 1.6]], alpha(at(p, .8), .6), .5)); } }); c.restore();
    };
    const live = (c, G, o) => { if (E.skin(o).plain || W.words(o.state).has('shut') || o.calm) return; clip(c, V.oval(X, Y, 33, 9.8), () => { V.ring(c, X + 4, Y + 1, 26, o.t * .3 % 1, .3, .8, '#cdeeff', 1.4); V.ring(c, X + 4, Y + 1, 26, (o.t * .3 + .5) % 1, .3, .6, '#cdeeff', 1.2); }); };
    W.add({ id: 'icehole', name: '釣りの穴', size: [124, 46], box: { x0: -86, x1: 74, y0: -48, y1: 14 }, draw, live, anchors: () => ({ hole: [X, Y], center: [X, Y], seat: [42, -28] }), face: [X, Y, { k: .7, gap: 9 }], states: { open: '水が見える。糸は たれていない', shut: '氷が はった' } },
      { mat: false, hit: 'hole', rock: 1, skins: pick('pale', 'stone', 'burnt'), take: [['shut', s => s.ice || !s.wet, ['ice', 'wet']], ['open', s => s.wet && !s.ice, ['wet', 'fire']]], why: '子どもが落ちない大きさ', touch: [W.touch('いす', [42, -28], [.08, .14], 'しゃがんで すわる')] });
  }

  // ---- 紺の そり ---- 薬箱が、きっちり つんである
  {
    const draw = (c, G, o) => {
      const S = E.skin(o), d = S('denim'), w = S('oak'), g = S('steel'), b = S('white'), ink = S.line('wood'), mi = S.line('metal'), R = rng(4, 150); E.ground(c, S, 136, 0, 0, 6);
      const run = dy => [[-66, -8 + dy], [-30, -3 + dy], [30, -3 + dy], [58, -7 + dy], [70, -20 + dy], [66, -31 + dy], [59, -27 + dy]]; line(c, run(-7), mi, 5, true); line(c, run(-7), at(g, 1.8), 2.6, true); [-46, -4, 38].forEach(x => { line(c, [[x + 4, -10], [x, -28]], ink, 5.4); line(c, [[x + 4, -10], [x, -28]], at(d, 1.6), 3.2); });
      // 荷台。紺の板
      const top = quad([[-66, -37], [58, -37], [64, -27], [-70, -27]]); if (S.lw) stroke(c, shape([[-66, -37], [58, -37], [64, -27], [64, -20], [-70, -20], [-70, -27]]), ink, S.lw); [0, 1, 2].forEach(i => plank(c, M.part(top, 0, 1, i / 3, (i + 1) / 3), d, R, { v: 3.5 - i * .2, lod: S.lod, knot: 0 })); plank(c, quad([[-70, -27], [64, -27], [64, -20], [-70, -20]]), d, R, { v: 2.4, lod: S.lod, knot: 0 }); if (S.lod) { W.scrawl(c, R, -10, -23.4, 14, alpha(at(b, 4), .0), .1); [-60, -20, 20, 54].forEach(x => rivet(c, x, -23.6, 1.2, S('brass'))); }
      line(c, run(0), mi, 6.4, true); line(c, run(0), at(g, 3.2), 3.6, true); if (S.lod) line(c, run(-1), alpha(at(g, 5), .8), .9, true); [-50, -4, 42].forEach(x => { line(c, [[x, -4], [x, -21]], ink, 6); line(c, [[x, -4], [x, -21]], at(d, 3), 3.6); });
      // 薬箱。白い木に、紺の十字。毛布と、革帯
      const bx = W.box(c, S, -36, 26, -31, -62, 24, b, R, { v: 3.4, n: 2, knot: 0 }); void bx; if (S.lod) { const x = -5, y = -46; line(c, [[x - 8, y], [x + 8, y]], at(d, 2.8), 5); line(c, [[x, y - 8], [x, y + 8]], at(d, 2.8), 5); [[-34, -60], [24, -60], [-34, -33.4], [24, -33.4]].forEach(([a, e]) => rivet(c, a, e, 1.4, S('brass'))); [-22, 13].forEach(x2 => { line(c, [[x2 + 2, -71.6], [x2, -62], [x2, -31]], ink, 5.4); line(c, [[x2 + 2, -71.6], [x2, -62], [x2, -31]], at(S('strap'), 3), 3.2); el(c, x2, -54, 2.4, 2.4, null, at(S('brass'), 4), 1.5); }); }
      const bl = B.path('M-68 -31C-70 -45 -62 -51 -52 -51C-42 -51 -36 -44 -38 -31Z'); if (S.lw) stroke(c, bl, S.ink('cloth'), S.lw); fill(c, bl, E.puff(c, -53, -40, 17, 11, S('red'), 2.8)); if (S.lod) { [-46, -40, -35].forEach((y, i) => line(c, [[-67 + i, y + 2], [-53, y - 1], [-39, y + 2]], alpha(at(S('red'), i % 2 ? 4.6 : .8), .7), 1.3, true)); }
      // 引き綱
      E.cord(c, [[68, -28], [78, -20], [74, -6], [60, 3], [48, 4]], 2.6, S('rope'), S, { lw: 1.6 });
    };
    W.add({ id: 'sledge', name: '紺の そり', size: [150, 74], box: { x0: -82, x1: 88, y0: -82, y1: 12 }, draw, anchors: () => ({ center: [-4, -40], rope: [70, -14] }), face: [-5, -23.4, { k: .56, gap: 9 }], states: { normal: '薬箱と毛布' } },
      { mat: 'wood', ice: [[-58, 1, 10, -.3], [54, 2, 8, .3]], glint: [[-20, -48, 10]], foot: 66, hit: 'center', why: '大人が一人で引く', touch: [W.touch('引き綱', [74, -14], [.35, .45], '両手で引く')], snap: { line: [[-90, -24], [-44, -22], [-30, -26], [-12, -22], [0, -90]], move: [-4, 3, -9, -20, -24], bones: [[[-32, -26], [-14, -22]]], l: 6, chips: 1 } });
  }

  // ---- 氷の かたまり ---- 切りだした四角い氷。泡が一列
  {
    const draw = (c, G, o) => {
      const S = E.skin(o), k = S.plain ? S('ice') : S('ice'), R = rng(3, 120), cold = !S.has('melt'), ink = S.plain ? S.line('stone') : '#2d6794', H = cold ? 0 : 14; E.ground(c, S, 116, 0, 0, 7);
      if (!cold) { const p = V.closed(V.shore(V.arc(0, 1, 60, 9, 0, TAU, 14).slice(0, 14), R, 3)); fill(c, p, lin(c, 0, -8, 0, 10, alpha(at(S('pool'), 4), .8), alpha(at(S('pool'), 2.6), .8))); }
      const f = [[-52, -64 + H], [30, -60 + H], [28, 0], [-50, -2]], sd = [[30, -60 + H], [54, -72 + H], [50, -11], [28, 0]], tp = [[-52, -64 + H], [-24, -78 + H], [54, -72 + H], [30, -60 + H]], out = cold ? shape([[-52, -64], [-24, -78], [54, -72], [50, -11], [28, 0], [-50, -2]]) : B.path('M-50 -44C-46 -58 -24 -66 6 -64C40 -64 54 -56 52 -40C54 -20 50 -8 30 -1C4 3 -32 2 -47 -3C-54 -14 -54 -32 -50 -44Z');
      if (S.lw) stroke(c, out, ink, S.lw * 1.1); clip(c, out, () => {
        fill(c, shape(f), lin(c, -50, -64, 28, 0, [0, alpha(at(k, 4.2), .96)], [.5, alpha(at(k, 2.7), .92)], [1, alpha(at(k, 1.6), .95)])); fill(c, shape(sd), lin(c, 30, 0, 54, 0, alpha(at(k, 1.4), .95), alpha(at(k, 2.2), .95))); fill(c, shape(tp), lin(c, -40, -78, 40, -60, at(k, 5), at(k, 3.9)));
        if (S.lod) { // 奥まで透ける面、泡の列、ひび
          fill(c, shape([[-40, -58 + H], [-8, -62 + H], [-24, -4], [-44, -6]]), alpha('#ffffff', .26)); fill(c, shape([[2, -60 + H], [10, -60 + H], [-8, -2], [-16, -2]]), alpha('#ffffff', .3)); for (let i = 0; i < 9; i++) { const x = -34 + i * 7, y = -26 - sin(i * .7) * 6 + (cold ? 0 : 4), r = 1.8 + (i * 5 % 4) * .5; el(c, x, y, r, r * 1.16, alpha('#ffffff', .55), alpha(at(k, .8), .7), .8); el(c, x - r * .3, y - r * .4, r * .3, r * .3, '#ffffff'); }
          if (cold) { V.fissure(c, R, { x0: -46, x1: 24, y0: -56, y1: -6 }, ['#2d6794', '#4f97c8', '#78bfe2', '#9fd4ec', '#d9f3fb', '#fff'], 2); line(c, [[-52, -64], [30, -60], [28, 0]], alpha('#ffffff', .95), 1.8); line(c, [[30, -60], [54, -72]], alpha('#ffffff', .9), 1.4); } else { stroke(c, out, alpha('#ffffff', .6), 5); M.sheen(c, [[-36, -44, 24, 2, 1.5], [8, -48, 16, 1.5, 1.55], [38, -40, 20, 1.6, 1.6]], '#ffffff'); } } });
      if (cold && !S.plain) { W.snow(c, S, R, [[-44, -68], [-20, -76], [20, -74], [46, -70]], 5, { hang: .5 }); if (S.lod) { F(c, -46, 3); F(c, 40, 2, 6); } }
      function F(c2, x, y, s = 8) { A.frost.crystal(c2, x, y, s, x < 0 ? -.3 : .3, 5); }
    };
    const live = (c, G, o) => { if (E.skin(o).plain) return; const st = W.words(o.state); if (st.has('melt')) { if (!o.calm) for (let i = 0; i < 3; i++) { const u = (o.t * .5 + i / 3) % 1; V.drop(c, -44 + i * 40, lerp(-30, 0, u * u), 2.2, 1 - u * .4); } } else V.twinkle(c, [[-30, -54, 7], [18, -40, 6], [40, -66, 7]], o.t, o.calm); };
    W.add({ id: 'iceblock', name: '氷の かたまり', size: [120, 92], box: { x0: -74, x1: 74, y0: -94, y1: 14 }, draw, live, anchors: () => ({ center: [-6, -36] }), face: [-12, -42, { k: 1, gap: 11, mouth: 10 }], states: { cold: '切りだした氷', melt: 'とけて、角が丸くなった' }, still: 'cold' },
      { mat: false, hit: 'center', skins: W.COLD, why: '二人でかかえる角氷', touch: [W.touch('角', [-50, -40], [.14, .24], '両手でおす')], chip: { core: 'china', plain: 1, thin: 1.4, lip: 6, hole: [[2, -80], [6, -66], [-2, -54], [10, -44], [18, -52], [32, -48], [60, -60], [60, -84]], shards: [[40, 6, 7], [58, 3, 5], [22, 8, 4]], shard: 'ice' } });
  }

  // ---- 港からの 荷車 ---- 船の板でなおした あおり。車輪に わらの ひも。布の下は、荷物と工具箱
  {
    const wheel = (c, S, x, y, r) => { const w = S('oak'), g = S('iron'), ink = S.line('wood'), t = S('straw'); el(c, x, y, r, r, at(w, 1.4), S.lw ? ink : 0, S.lw); c.lineWidth = 6; c.strokeStyle = at(w, 3); c.beginPath(); c.arc(x, y, r - 3.4, 0, TAU); c.stroke(); el(c, x, y, r - 7, r - 7, alpha('#1b1026', .55)); for (let i = 0; i < 8; i++) { const a = i * PI / 4 + .2; line(c, [[x, y], [x + cos(a) * (r - 6), y + sin(a) * (r - 6)]], ink, 5); line(c, [[x, y], [x + cos(a) * (r - 6), y + sin(a) * (r - 6)]], at(w, a > PI ? 3.8 : 2.8), 2.8); } c.lineWidth = 2; c.strokeStyle = at(g, 2.8); c.beginPath(); c.arc(x, y, r - .6, 0, TAU); c.stroke(); el(c, x, y, 6, 6, at(w, 3.4), ink, 1.6); el(c, x, y, 2.6, 2.6, at(g, 3.6)); if (S.lod) for (let i = 0; i < 6; i++) { const a = i * TAU / 6 + .5, X = x + cos(a) * (r - 2.4), Y = y + sin(a) * (r - 2.4); c.save(); c.translate(X, Y); c.rotate(a); E.cord(c, [[-4.4, -3], [4.4, -3]], 2, t, S, { lw: 1.2 }); E.cord(c, [[-4.4, .6], [4.4, .6]], 2, t, S, { lw: 1.2 }); c.restore(); } };
    const draw = (c, G, o) => {
      const S = E.skin(o), w = S('oak'), g = S('grey'), b = S('blue'), cl = S('canvas'), ink = S.line('wood'), R = rng(5, 214); E.ground(c, S, 176, 0, 0, 8);
      E.tube(c, [[66, -44, 3.8], [92, -40, 3.4], [108, -28, 3.2]], w, S, { ink, v: 2 }); wheel(c, S, 48, -29, 25);
      // 荷。布の山、のぞく のこぎり、板
      const f2 = quad([[-60, -112], [-52, -117], [30, -82], [22, -77]]); if (S.lw) stroke(c, M.rim(f2), ink, S.lw); plank(c, f2, S('pine'), R, { v: 3.6, lod: S.lod, knot: 0 }); const cloth = B.path('M-78 -66C-80 -88 -60 -101 -38 -98C-22 -112 10 -110 20 -96C40 -100 64 -90 66 -66Z'); if (S.lw) stroke(c, cloth, S.ink('cloth'), S.lw); fill(c, cloth, E.puff(c, -10, -80, 78, 36, cl, 2.8)); if (S.lod) { [[[-38, -98], [-46, -84], [-44, -66]], [[20, -96], [12, -84], [16, -66]], [[-16, -104], [-14, -88], [-18, -68]], [[44, -94], [44, -80], [50, -66]]].forEach(q => { line(c, q, alpha(at(cl, .9), .55), 1.8, true); line(c, q.map(k => [k[0] - 1.6, k[1]]), alpha(at(cl, 5), .6), 1.1, true); }); E.cord(c, [[-78, -68], [-30, -88], [28, -86], [66, -68]], 2.6, S('rope'), S, { lw: 1.5 }); const pa = shape([[-30, -92], [-16, -95], [-13, -83], [-27, -80]]); fill(c, pa, at(b, 3)); E.stitch(c, [[-30, -92], [-16, -95], [-13, -83], [-27, -80], [-30, -92]], at(b, 5), .9, 2, 1.6); }
      // あおり。船の板は、青いペンキの のこり
      const f = quad([[-88, -70], [74, -70], [70, -38], [-84, -38]]); if (S.lw) stroke(c, M.rim(f), ink, S.lw * 1.1); [0, 1, 2].forEach(i => { plank(c, M.part(f, 0, 1, i / 3, (i + 1) / 3), i === 1 ? g : w, R, { v: 3.1 - i * .15, lod: S.lod, knot: .3 }); }); const pl = M.part(f, .3, .72, .02, .64); plank(c, pl, b, R, { v: 2.8, lod: S.lod, knot: 0 }); if (S.lod) { stroke(c, M.rim(pl), alpha(ink, .8), 1.2); c.save(); clip(c, M.rim(pl), () => { for (let i = 0; i < 9; i++) { const [x, y] = pl(R(), R()); el(c, x, y, R.in(2, 6), R.in(1, 2.4), alpha(at(g, 3.6), .9)); } }); c.restore(); [[.31, .1], [.31, .55], [.71, .1], [.71, .55]].forEach(q => rivet(c, ...f(...q), 1.4, S('iron'))); } [[.02, .06], [.94, .98]].forEach(([a, z]) => { const s = M.part(f, a, z, -.06, 1.06); fill(c, M.rim(s), at(S('iron'), 2.4)); if (S.lod) { stroke(c, M.rim(s), ink, 1); rivet(c, ...s(.5, .2), 1.2, S('iron')); rivet(c, ...s(.5, .8), 1.2, S('iron')); } });
      E.tube(c, [[70, -46, 4.2], [98, -40, 3.8], [112, -22, 3.4]], w, S, { ink, v: 3 }); line(c, [[104, -34], [108, -26]], at(S('strap'), 3), 6); wheel(c, S, -42, -29, 29); if (S.has('snowy') && !S.plain) W.snow(c, S, R, [[-66, -88], [-38, -98], [-10, -106], [20, -96], [50, -93]], 8);
    };
    W.add({ id: 'wintercart', name: '港からの 荷車', size: [214, 128], box: { x0: -100, x1: 122, y0: -128, y1: 12 }, draw, anchors: () => ({ center: [-6, -58], handle: [108, -26], bed: [-6, -72] }), face: [-26, -54, { k: .92, gap: 11, mouth: 9 }], states: { normal: '船の板で なおしてある', snowy: '雪をかぶっている' } },
      { mat: 'wood', ice: [[-68, 2, 13, -.3], [72, 3, 10, .3]], glint: [[-60, -54, 13], [36, -80, 11]], foot: 84, hit: 'center', like: 'cart', take: [['snowy', s => s.snowy, ['snowy']]], why: '二人で引く大きさ。第一章の荷車より長い', touch: [W.touch('かじ棒', [108, -26], [.4, .5], '両手で引く')], chip: { core: 'wood', plain: 1, thin: 1.2, hole: [[-80, -66], [-70, -70], [-62, -62], [-52, -66], [-46, -56], [-56, -48], [-66, -52], [-76, -44], [-82, -54]], inner: (g, S) => { g.fillStyle = at(S('oak'), .1); g.fillRect(-90, -76, 60, 40); }, shards: [[-74, 6, 6], [-88, 9, 4]] } });
  }
  W.group('凍った湖', '氷の中に うつるもの、氷の上を すべるもの', ['iceboat', 'icehole', 'sledge', 'iceblock', 'wintercart']);
  void max; void min; void sliver;
})(ObjectArt);
/* フィンの家。炉、祖父のいす、だれの席でもないいす、背くらべの柱、札のついた なべ と とけい。
   どれも、長く使った物。すりへった所が、そこに座る人の場所を教える。
   なべは、炉の自在かぎに つる。places.js の taggedpot は z で、炉のすぐあとに描く */
(A => {
  'use strict';
  const { rng, lerp, alpha, pathOf, fill, stroke, clip, sliver, TAU } = A, M = A.matter, E = A.soft, B = A.brush, W = A.tower, V = A.vivid, { at, line, lin, el, shape, quad, plank, rivet } = M, { sin, cos, PI, max, min, abs } = Math;
  const P = A.LINK.PLAIN, pick = (...n) => n.map(k => P.find(r => r[0] === k));

  // ---- 炉 ----
  {
    const MOUTH = B.path('M-62 -14V-94C-62 -124 -34 -134 0 -134C34 -134 62 -124 62 -94V-14Z'), HOOK = [0, -119];
    const logs = (c, S, lit) => { const w = S('bark'), a = S('ash'), e = S('ember'), ink = S.line('wood'); el(c, 0, -17, 46, 7, at(a, lit ? 2 : 3)); if (S.lod) for (let i = 0; i < 9; i++) el(c, -36 + i * 9, -17 + (i % 3) * 2 - 2, 5, 2.4, at(a, 2 + i % 3)); [[-38, -20, 26, -30, 6], [38, -20, -22, -31, 6.4], [-30, -16, 32, -18, 6.6]].forEach(([x0, y0, x1, y1, r], i) => { E.tube(c, [[x0, y0, r], [x1, y1, r * .9]], w, S, { ink, v: lit ? 1.6 : 2.2 }); el(c, x0, y0, r * .8, r, at(w, 3.4), ink, 1.2); el(c, x0, y0, r * .4, r * .5, at(w, 2)); if (lit && S.lod) [.3, .55, .8].forEach((u, k) => { const x = lerp(x0, x1, u), y = lerp(y0, y1, u); el(c, x, y + (k % 2 ? 2 : -1), 4.6, 2, alpha(at(e, 3), .95)); el(c, x, y + (k % 2 ? 2 : -1), 2.4, 1, at(e, 5)); }); }); };
    const draw = (c, G, o) => {
      const S = E.skin(o), t = S('stone'), q = S('sand'), w = S('umber'), g = S('iron'), ink = S.line('stone'), R = rng(3, 196), lit = S.has('lit') && !S.plain && !S.ice; E.ground(c, S, 204, 0, 0, 8);
      const body = shape([[-96, 0], [-92, -138], [92, -138], [96, 0]]); if (S.lw) stroke(c, body, ink, S.lw * 1.1); fill(c, body, at(q, 1));
      clip(c, body, () => { for (let r = 0; r < 7; r++) { const y = -r * 20, off = r % 2 ? 0 : 18; for (let i = -4; i < 4; i++) { const x = i * 36 + off + R.pm(3), k = 36 + R.pm(4), v = 3.5 - (x + 96) / 192 * 1.1 + R.pm(.45); V.block(c, [[x, y - 19], [x + k - 1.4, y - 19], [x + k - 1.4, y - .8], [x, y - .8]], R() < .3 ? t : q, v, R, { ink: alpha(ink, .55), lw: .9, lod: S.lod, n: 9 }); } } });
      // 口。すすけた奥の壁
      const n = 9; for (let i = 0; i < n; i++) { const a0 = lerp(PI, TAU, i / n), a1 = lerp(PI, TAU, (i + 1) / n), p = (a, r) => [cos(a) * (62 + r), -92 + sin(a) * (42 + r)]; V.block(c, [p(a0, 14), p(a1, 14), p(a1, 0), p(a0, 0)], t, 3.6 - i * .16, R, { ink, lw: 1.2, lod: S.lod, n: 8 }); }
      stroke(c, MOUTH, ink, 3); fill(c, MOUTH, S.plain ? at(t, .4) : lit ? lin(c, 0, -134, 0, -14, '#1a0f1c', '#3a1a20', '#7a2c1c') : lin(c, 0, -134, 0, -14, '#120d18', '#1e1722', '#2c2230')); clip(c, MOUTH, () => { if (S.lod) for (let r = 0; r < 6; r++) line(c, [[-62, -30 - r * 18], [62, -30 - r * 18]], alpha(lit ? '#c2541f' : '#5c5060', lit ? .3 - r * .04 : .22), 1.4); });
      // 炉床と、三人ぶん すりへった石
      logs(c, S, lit); const f = quad([[-84, -14], [84, -14], [104, 5], [-104, 5]]); if (S.lw) stroke(c, M.rim(f), ink, S.lw); [0, 1, 2].forEach(i => { const p = M.part(f, i / 3, (i + 1) / 3, 0, 1); V.block(c, [p(0, 0), p(1, 0), p(1, 1), p(0, 1)], t, 3.4 - i * .2, R, { ink, lw: 1.1, lod: S.lod, n: 18 }); const [x, y] = p(.5, .52); el(c, x, y, 21, 5, at(t, 1.8)); el(c, x + 1, y + 1, 19.4, 4, lin(c, x - 18, 0, x + 18, 0, at(t, 4.4), at(t, 4.9), at(t, 3.6))); });
      // まぐさの太い木と、棚の小物
      const m = quad([[-106, -156], [106, -156], [102, -136], [-102, -136]]); if (S.lw) stroke(c, M.rim(m), S.line('wood'), S.lw * 1.1); plank(c, m, w, R, { v: 3.1, lod: S.lod, knot: 1 }); plank(c, quad([[-110, -163], [110, -163], [108, -155], [-108, -155]]), w, R, { v: 4, lod: S.lod, knot: 0 }); stroke(c, shape([[-110, -163], [110, -163], [108, -155], [-108, -155]]), S.line('wood'), 1.3);
      if (S.lod) { const cup = (x, k, h) => { const p = S(k), d = B.path(`M${x - 7} ${-163 - h}L${x - 6} -163H${x + 6}L${x + 7} ${-163 - h}Z`); line(c, V.arc(x + 7, -163 - h * .55, 4, 4.4, -1.4, 1.4), S.line('wood'), 3.4, true); line(c, V.arc(x + 7, -163 - h * .55, 4, 4.4, -1.4, 1.4), at(p, 3), 1.6, true); stroke(c, d, S.line('wood'), 1.9); fill(c, d, lin(c, x - 7, 0, x + 7, 0, at(p, 4.2), at(p, 2))); el(c, x, -163 - h, 7, 1.8, at(p, 1.2), S.line('wood'), 1); }; cup(-84, 'teal', 13); cup(-62, 'clay', 14); cup(-41, 'ochre', 11); /* 三つの茶わんのとなりに、小さなふねの置き物 */ const b = B.path('M58 -170C64 -164 82 -164 90 -171L86 -163H62Z'); stroke(c, b, S.line('wood'), 1.7); fill(c, b, at(S('oak'), 3)); line(c, [[74, -167], [74, -184]], S.line('wood'), 1.8); const sail = shape([[75, -184], [87, -171], [75, -170]]); stroke(c, sail, S.line('paper'), 1.3); fill(c, sail, at(S('paper'), 4.4)); }
      // 自在かぎ
      line(c, [[0, -136], [0, HOOK[1]]], S.line('metal'), 4.6); line(c, [[0, -136], [0, HOOK[1]]], at(g, 2.4), 2.2); if (S.lod) for (let y = -133; y < -122; y += 5) el(c, 0, y, 2.6, 3.4, null, at(g, 3.6), 1.2); line(c, V.arc(0, HOOK[1] + 3, 5, 5.6, -PI * .5, PI * .8), S.line('metal'), 4.6, true); line(c, V.arc(0, HOOK[1] + 3, 5, 5.6, -PI * .5, PI * .8), at(g, 3.4), 2.2, true);
      if (S.lod && !S.burnt) { [-88, 88].forEach((x, i) => { line(c, [[x, -136], [x + (i ? -1 : 1), -112]], at(S('rope'), 2), 1.4); for (let j = 0; j < 3; j++) { el(c, x + (j - 1) * 4, -108 + abs(j - 1) * -3, 3.6, 5.4, at(S(i ? 'olive' : 'petal'), 2.6 + j * .5), S.line('leaf'), 1.1); } }); }
    };
    const FIRE = [[-26, 34, 15, 0], [24, 38, 16, 2.2], [-4, 46, 20, 4.1], [-44, 22, 10, 1.3], [43, 24, 11, 3.4]];
    const live = (c, G, o) => { const S = E.skin(o); if (S.plain || S.ice) return; if (!S.has('lit')) { if (!o.calm) V.smoke(c, 4, -28, 60, 5, o.t, 1, .3); return; } const t = o.calm ? 1 : o.t; clip(c, MOUTH, () => { W.halo(c, 0, -40, 92, '#ff9a3c', .55); FIRE.forEach(([x, h, w, s]) => V.flame(c, x, -20, w, h * (1 + .06 * sin(t * 3 + s)), t, s, { ink: .4, calm: o.calm })); if (!o.calm) V.sparks(c, 0, -34, 80, 84, t, 7, 3); }); };
    W.add({ id: 'homehearth', name: '炉', size: [196, 170], box: { x0: -122, x1: 122, y0: -194, y1: 14 }, draw, live, lights: (G, o) => { const s = W.words(o.state); return s.has('lit') && !s.has('ice') ? [{ x: 0, y: -44, r: 250, col: '#ffb25c', al: .55, pool: 260 }] : []; }, anchors: () => ({ fire: [0, -40], hook: HOOK, center: [0, -60] }), face: [0, -146, { k: .9, gap: 13 }], states: { lit: '燃えている', out: '消えて、灰だけ' }, still: 'lit' },
      { mat: 'stone', ice: [[-92, 5, 14, -.3], [92, 5, 11, .3]], glint: [[-74, -90, 14]], foot: 0, hit: 'fire', rock: 1, skins: pick('pale', 'burnt', 'ice', 'wet'), take: [W.NATIVE, ['lit', s => s.fire && !s.ice, ['fire']], ['out', s => !s.fire, []]], why: '大人の胸の高さの まぐさ', touch: [W.touch('すりへった石', [0, -4], [.02, .08], 'こしかけて 火にあたる')], chip: { core: 'rock', plain: 1, lip: 6, hole: [[96, -110], [84, -108], [78, -96], [84, -86], [76, -76], [86, -66], [98, -70]], shards: [[104, 4, 7], [90, 8, 5]] } });
  }

  // ---- いす二つ ----
  const legs = (c, S, list, w) => list.forEach(([x0, y0, x1, y1, r, v]) => E.tube(c, [[x0, y0, r], [(x0 + x1) / 2, (y0 + y1) / 2, r * 1.12], [x1, y1, r * .84]], w, S, { ink: S.line('wood'), v }));
  { // 祖父のいす。右のひじかけだけ、つやつや
    const draw = (c, G, o) => {
      const S = E.skin(o), w = S('umber'), k = S('olive'), sh = S('red'), ink = S.line('wood'), R = rng(5, 108); E.ground(c, S, 112, 0, 0, 7);
      legs(c, S, [[-32, -40, -36, -6, 4, 1.8], [32, -40, 36, -6, 4, 1.5]], w); const bk = B.path('M-36 -44L-42 -106C-40 -126 -20 -133 0 -134C20 -133 40 -126 42 -106L36 -44Z'); if (S.lw) stroke(c, bk, ink, S.lw); fill(c, bk, lin(c, -40, -130, 40, -44, at(w, 3.8), at(w, 1.6))); const pad = B.path('M-28 -48L-32 -102C-30 -118 -16 -123 0 -124C16 -123 30 -118 32 -102L28 -48Z'); if (S.lw) stroke(c, pad, ink, 1.6); fill(c, pad, E.puff(c, -2, -86, 34, 42, k, 2.7)); if (S.lod) { [[-12, -100], [12, -100], [0, -82], [-14, -66], [14, -66]].forEach(([x, y]) => { el(c, x, y, 1.8, 1.8, at(k, .8)); line(c, [[x - 5, y - 4], [x, y], [x + 5, y - 4]], alpha(at(k, .8), .5), 1, true); }); /* 頭の当たる所 */ el(c, 0, -110, 17, 7, alpha(at(k, 4.4), .5)); }
      // 肩かけの編み物
      const kn = B.path('M-44 -112C-34 -138 34 -140 45 -112C46 -104 40 -98 34 -101C22 -122 -20 -122 -33 -100C-40 -98 -46 -104 -44 -112Z'); if (S.lw) stroke(c, kn, S.ink('cloth'), S.lw * .9); fill(c, kn, lin(c, -40, -134, 40, -100, at(sh, 4), at(sh, 2.4))); clip(c, kn, () => { if (S.lod) for (let i = 0; i < 18; i++) { const x = -48 + i * 5.6; line(c, [[x, -138], [x + 3, -98]], alpha(at(sh, i % 3 ? 1 : 4.8), .5), 1.3); } }); if (S.lod) for (let i = 0; i < 5; i++) { line(c, [[-42 + i * 2.6, -101], [-43 + i * 2.8, -93]], at(sh, 3), 1.2); line(c, [[34 + i * 2.6, -101], [35 + i * 2.8, -93]], at(sh, 2.4), 1.2); }
      const seat = B.path('M-34 -52C-20 -58 20 -58 34 -52C42 -46 44 -36 42 -30C24 -24 -24 -24 -42 -30C-44 -36 -42 -46 -34 -52Z'); if (S.lw) stroke(c, seat, ink, S.lw); fill(c, seat, E.puff(c, -4, -44, 44, 16, k, 3)); if (S.lod) { el(c, 0, -45, 20, 5, alpha(at(k, 1), .35)); E.stitch(c, V.arc(0, -40, 38, 11, .1, PI - .1), alpha(at(k, 4.8), .7), .8, 2, 1.8); } const ap = shape([[-42, -30], [42, -30], [41, -21], [-41, -21]]); if (S.lw) stroke(c, ap, ink, S.lw * .9); fill(c, ap, lin(c, 0, -30, 0, -21, at(w, 3.4), at(w, 1.6)));
      // ひじかけ。左はすすけたまま、右は手のあとで光る
      [-1, 1].forEach(s => { legs(c, S, [[s * 43, -66, s * 42, -30, 3.6, s < 0 ? 3 : 2.2]], w); const q = [[s * 36, -80, 4.4], [s * 45, -74, 5.8], [s * 49, -64, 6.6], [s * 47, -58, 6]], cols = s > 0 && !S.plain ? S('hide') : w; E.tube(c, q, cols, S, { ink, v: s > 0 ? 3.4 : 2.7, hi: s > 0 ? 1.2 : .5 }); if (s > 0) { c.fillStyle = S.plain ? alpha(at(w, 5), .5) : '#fff3d6e0'; c.beginPath(); sliver(c, 40, -80, 49, -68, 2, 2); c.fill(); if (S.lod && !S.plain) { c.fill(E.starPath(51, -72, 4, 4, .2)); } } });
      legs(c, S, [[-38, -24, -41, 0, 4.4, 3], [38, -24, 41, 0, 4.4, 2.3]], w); void R;
    };
    W.add({ id: 'grandchair', name: 'じいちゃんの いす', size: [108, 134], box: { x0: -66, x1: 68, y0: -146, y1: 13 }, draw, anchors: () => ({ arm: [47, -68], seat: [0, -46], center: [0, -64] }), face: [0, -80, { k: 1, gap: 11, mouth: 10 }], states: { normal: '右の ひじかけだけ つやつや' } },
      { mat: 'wood', ice: [[-40, 2, 11, -.3], [42, 3, 9, .3]], glint: [[-10, -90, 14]], foot: 50, hit: 'seat', like: 'chair', why: '大人が深く腰かける', touch: [W.touch('座面', [0, -48], [.18, .28], 'すわる'), W.touch('右の ひじかけ', [47, -68], [.24, .3], '手をのせる')], snap: { line: [[-70, -26], [-42, -22], [-20, -28], [18, -22], [40, -27], [70, -22]], move: [3, 2, 7, 38, -22], bones: [[[-46, -23], [-36, -24]], [[34, -26], [44, -25]]], l: 7, chips: 1 } });
  }
  { // だれの席でもない いす。古い形の、わら編みの座面。よく ふいてある
    const draw = (c, G, o) => {
      const S = E.skin(o), w = S('pine'), t = S('straw'), ink = S.line('wood'); E.ground(c, S, 80, 0, 0, 6);
      legs(c, S, [[-22, -46, -23, -7, 3, 2], [22, -46, 23, -7, 3, 1.6]], w); legs(c, S, [[-23, -48, -26, -108, 3.6, 3.3], [23, -48, 26, -108, 3.6, 2.6]], w); [[-100, 5.4], [-84, 4.6], [-68, 4.6]].forEach(([y, h], i) => { const k = 26 - i * .8, p = B.path(`M${-k} ${y - h}C${-10} ${y - h - 5} 10 ${y - h - 5} ${k} ${y - h}V${y + h}C10 ${y + h - 5} -10 ${y + h - 5} ${-k} ${y + h}Z`); if (S.lw) stroke(c, p, ink, S.lw * .9); fill(c, p, lin(c, 0, y - h - 4, 0, y + h, at(w, 4.4), at(w, 2.5))); if (S.lod) line(c, [[-k + 2, y - h + 1.4], [0, y - h - 2.4], [k - 2, y - h + 1.4]], alpha(at(w, 5), .8), .9, true); }); [-26, 26].forEach(x => { el(c, x, -111, 4.2, 4.4, at(w, x < 0 ? 4 : 3), ink, 1.6); });
      const seat = B.path('M-26 -54L26 -54L33 -40C20 -36 -20 -36 -33 -40Z'); if (S.lw) stroke(c, seat, ink, S.lw); fill(c, seat, lin(c, -30, -54, 30, -38, at(t, 4.4), at(t, 2.8))); clip(c, seat, () => { if (!S.lod) return; for (let i = 0; i < 10; i++) { const k = i / 10; [[[-33, -54 + i * 2], [0, -46]], [[33, -54 + i * 2], [0, -46]]].forEach(q => line(c, q, alpha(at(t, .9), .35), .8)); line(c, [[-30 + i * 3, -54], [0, -46]], alpha(at(t, .9), .4), .8); line(c, [[30 - i * 3, -54], [0, -46]], alpha(at(t, .9), .4), .8); line(c, [[-33 + i * 3.4, -37], [0, -46]], alpha(at(t, 1.2), .4), .8); line(c, [[33 - i * 3.4, -37], [0, -46]], alpha(at(t, 1.2), .4), .8); void k; } line(c, [[-33, -54], [33, -37]], alpha(at(t, .6), .5), 1); line(c, [[33, -54], [-33, -37]], alpha(at(t, .6), .5), 1); });
      line(c, [[-33, -40], [0, -36.6], [33, -40]], alpha(at(t, .6), .8), 1.4, true); legs(c, S, [[-29, -40, -30, 0, 3.6, 3.4], [29, -40, 30, 0, 3.6, 2.7]], w); [-24, -13].forEach(y => { line(c, [[-29, y], [29, y]], ink, 4.4); line(c, [[-29, y - .4], [29, y - .4]], at(w, 3.4), 2.4); }); if (S.lod && !S.plain) { c.fillStyle = '#ffffffb0'; c.beginPath(); sliver(c, -21, -101, -4, -105, 1, -1); c.fill(); }
    };
    W.add({ id: 'oneseat', name: 'だれの席でもない いす', size: [78, 112], box: { x0: -46, x1: 48, y0: -122, y1: 12 }, draw, anchors: () => ({ seat: [0, -46], center: [0, -58] }), face: [0, -84, { k: .76, gap: 9, mouth: 9 }], states: { normal: 'ほこりが ない' } },
      { mat: 'wood', ice: [[-29, 2, 9, -.3], [30, 3, 7, .3]], glint: [[-4, -74, 11]], foot: 36, hit: 'seat', like: 'chair', why: '大人の腰かけ', touch: [W.touch('座面', [0, -46], [.18, .28], 'すわる')], snap: { line: [[-60, -30], [-29, -27], [-10, -32], [12, -28], [29, -31], [60, -28]], move: [3, 2, 8, 28, -29], bones: [[[-33, -28], [-26, -28]], [[26, -30], [33, -30]]], l: 6, chips: 1 } });
  }

  // ---- 背くらべの柱 ---- 線は、フィン（青）、ティルダ（赤）、いちばん上に じいちゃん
  {
    const LINES = [[-86, 'フィン 六つ', 'blue', -28], [-68, 'ティ', 'red', 0], [-104, '', 'blue', 0], [-118, 'フィン', 'blue', -28], [-92, 'ダ 三つ', 'red', 0], [-132, '', 'blue', 0], [-150, 'フィン', 'blue', -28], [-110, 'ティ', 'red', 0]]; void LINES;
    const MARKS = [[-78, 'red', 'ルダ 三つ', 1], [-96, 'red', '', 1], [-107, 'red', '', 1], [-92, 'blue', 'フィン 六つ', 0], [-112, 'blue', '', 0], [-131, 'blue', '', 0], [-146, 'blue', '', 0], [-160, 'blue', 'フィン', 0]];
    const draw = (c, G, o) => {
      const S = E.skin(o), w = S('umber'), p = S('pine'), t = S('stone'), ink = S.line('wood'), R = rng(6, 236); E.ground(c, S, 88, 0, 0, 6); V.block(c, [[-34, -10], [34, -10], [38, 3], [-38, 3]], t, 3.2, R, { ink: S.line('stone'), lw: S.lw || .8, lod: S.lod, n: 14 });
      const f = quad([[-27, -236], [27, -236], [27, -9], [-27, -9]]); if (S.lw) stroke(c, M.rim(f), ink, S.lw * 1.1); plank(c, M.cross(f), w, R, { v: 3.2, lod: S.lod, knot: 1 }); fill(c, shape([[14, -236], [27, -236], [27, -9], [14, -9]]), alpha(at(w, .4), .34)); // けずって白くした、書きこみの面
      const face = quad([[-20, -214], [20, -214], [20, -58], [-20, -58]]); plank(c, M.cross(face), p, R, { v: 4, lod: S.lod, knot: 0, round: .15 }); if (S.lod) stroke(c, M.rim(face), alpha(ink, .5), 1);
      if (S.lod) { MARKS.forEach(([y, k, txt, right]) => { const col = S.plain ? at(w, .4) : at(S(k), 1.7), x0 = right ? 1 : -19, x1 = right ? 19 : -1; line(c, [[x0, y], [x1, y + R.pm(.8)]], col, 2); if (txt) W.glyph(c, txt, x0 + (right ? 1 : 0), y - 6.6, txt.length > 4 ? 3.9 : 5, col, .95); }); const k = S.plain ? at(w, .4) : at(S('leaf'), 1.4); line(c, [[-19, -196], [19, -197]], k, 2.2); W.glyph(c, 'じいちゃん', -17, -205, 6.6, k, 1.2); [[-14, -190, 10], [2, -190, 12]].forEach(([x, y, l]) => W.scrawl(c, R, x, y, l, k, .9, 2.4)); }
      else [-196, -160, -131, -96].forEach(y => line(c, [[-18, y], [18, y]], at(w, 1), 2)); // 上の受け木と、縄
      const cap = quad([[-37, -236], [37, -236], [33, -222], [-33, -222]]); if (S.lw) stroke(c, M.rim(cap), ink, S.lw); plank(c, cap, w, R, { v: 3.8, lod: S.lod, knot: 0 }); [-44, -38].forEach(y => E.cord(c, [[-29, y], [0, y + 3], [29, y]], 3.4, S('rope'), S, { lw: 1.6 }));
    };
    W.add({ id: 'heightpost', name: '背くらべの 柱', size: [74, 236], box: { x0: -52, x1: 52, y0: -246, y1: 14 }, draw, anchors: () => ({ mark: [0, -130], center: [0, -120] }), face: [0, -26, { k: .7, gap: 9 }], states: { normal: '青はフィン、赤はティルダ' } },
      { mat: 'wood', ice: [[-34, 4, 12, -.3], [34, 5, 9, .3]], glint: [[-8, -150, 16]], foot: 40, hit: 'mark', why: '家の梁まで とどく柱。線は、いまの二人の頭より低い', touch: [W.touch('いちばん新しい線', [-10, -160], [.56, .64], '背中をつけて くらべる')], chip: { core: 'wood', plain: 1, thin: 1.4, hole: [[30, -78], [20, -74], [14, -64], [20, -56], [12, -46], [18, -36], [30, -38]], shards: [[32, 6, 6], [46, 8, 4]] } });
  }

  // ---- 札のついた なべ ----
  {
    const RIM = -58, BODY = B.path('M-38 -58C-46 -40 -44 -18 -30 -7C-16 0 16 0 30 -7C44 -18 46 -40 38 -58Z');
    const draw = (c, G, o) => {
      const S = E.skin(o), g = S('iron'), s = S('soup'), ink = S.line('metal'), R = rng(2, 98), empty = S.has('empty'); if (S.form('floor')) E.ground(c, S, 78, 0, 0, 5);
      // つる。自在かぎにかかる
      const bail = [[-38, -54], [-34, -78], [0, -96], [34, -78], [38, -54]]; line(c, bail, ink, 5, true); line(c, bail, at(g, 3.4), 2.6, true);
      el(c, 0, RIM, 40, 9, at(g, 1), S.lw ? ink : 0, S.lw); if (!empty) { el(c, 0, RIM + 1, 35, 6.8, S.ice ? at(S('ice'), 3.4) : lin(c, -34, 0, 34, 0, at(s, 3.4), at(s, 2))); if (S.lod) { [[-16, 0, 'pumpkin'], [4, -2, 'leaf'], [18, 1, 'turnip'], [-4, 3, 'crust']].forEach(([x, y, k]) => { el(c, x, RIM + 1 + y, 5, 2.2, at(S(k), 3), alpha(ink, .5), .7); }); } } else el(c, 0, RIM + 2, 34, 6, at(g, .4));
      if (S.lw) stroke(c, BODY, ink, S.lw * 1.1); fill(c, BODY, lin(c, -44, 0, 44, 0, [0, at(g, 1.4)], [.18, at(g, 3.2)], [.32, at(g, 3.8)], [.6, at(g, 2)], [.9, at(g, .8)], [1, at(g, 1.6)])); clip(c, BODY, () => { if (!S.lod) return; V.grain(c, R, { x0: -42, x1: 42, y0: -56, y1: 0 }, 40, [alpha(at(g, 4.6), .24), alpha(at(g, .2), .3)], 1.1); const h = lin(c, 0, -22, 0, 0, alpha('#0c0810', 0), alpha('#0c0810', .55)); c.fillStyle = h; c.fillRect(-46, -24, 92, 26); });
      const rim = V.arc(0, RIM, 40, 9, 0, PI); line(c, rim, ink, 6.4, true); line(c, rim, at(g, 3.2), 3.8, true); if (S.lod) line(c, rim.map(q => [q[0], q[1] - 1.1]), alpha(at(g, 5), .7), 1, true); [-1, 1].forEach(d => { el(c, d * 39, -54, 4, 4.4, at(g, 3), ink, 1.4); }); [-22, 22].forEach(x => { line(c, [[x, -4], [x * 1.1, 2]], ink, 6); line(c, [[x, -4], [x * 1.1, 1.6]], at(g, 2.2), 3.4); });
      // 「なべ」の札。右下が湯気を吸ってめくれ、乾くと端まで伸びる。
      const dry = empty && !S.ice, paper=S('paper'), edge=S.line('paper');
      c.save(); c.translate(-6,-28); c.rotate(dry?-.018:-.116);
      const tag = B.path(dry?'M-29-17L30-16L29 16L-29 16Z':'M-29-17Q-10-19 8-15L30-16L28 4L14 15L-29 14Z');
      c.save(); c.translate(1,3); fill(c,tag,'#231429bd'); c.restore();
      stroke(c,tag,edge,S.lw*.87);
      fill(c,tag,lin(c,-19,-16,16,16,at(paper,4.9),at(paper,dry?4.3:2.8)));
      if(!dry) {
        clip(c,tag,()=>{
          fill(c,B.path('M-32 0Q-18 10-4 4Q7-2 12 3Q17-4 34-7V17H-34Z'),'#6846465c');
          el(c,-19,10,4,2.7,'#553c4a54');
          el(c,9,-8,1.6,2,'#62495972');
        });
        const fold=B.path('M14 15L17 2Q22 6 28 4Q25 11 14 15Z');
        stroke(c,fold,edge,1.5); fill(c,fold,lin(c,18,4,24,10,at(paper,4.8),at(paper,2.3)));
      }
      if(S.lod) {
        W.glyph(c,'なべ',-23,-10,17.5,S.plain?edge:'#502d47',2.2);
        line(c,[[-25,-14],[-17,-15],[-11,-15]],at(paper,5),1.1);
      }
      if(G.seed===2)for(const x of [16,24]){
        const y=x===16?-4:-1;
        el(c,x,y,3.5,3.6,'#fbe4bd',edge,1);
        line(c,[[x-3,y-2],[x-.6,y-4],[x+2,y-2],[x+3,y-4]],x===16?'#654033':'#b86744',1.9,true);
        for(const i of [-1,1])el(c,x+1.4*i,y,.52,.75,edge);
        line(c,[[x-1,y+1.5],[x,y+2.1],[x+1,y+1.5]],edge,.55);
      }
      c.restore();
    };
    const live = (c, G, o) => { const S = E.skin(o); if (S.plain || S.ice || S.has('empty')) return; const t = o.calm ? 1 : o.t; if (!S.has('still')) { clip(c, V.oval(0, RIM + 1, 34, 6.4), () => { for (let i = 0; i < 6; i++) { const k = (t * .9 + i * .37) % 1, x = -26 + (i * 23 % 53); el(c, x, RIM + 1 + (i % 3 - 1) * 2, 4.6 * k + .6, 2.2 * k + .4, null, alpha('#fff0c8', .9 * (1 - k)), 1.2); } }); for (let i = 0; i < 4; i++) V.steam(c, -20 + i * 13, RIM - 2, 54, (t * .3 + i * .27) % 1, 6.4, t, i, .5); } };
    W.add({ id: 'taggedpot', name: 'なべ', seeds:[1,2], size: [98, 86], box: { x0: -58, x1: 58, y0: -122, y1: 11 }, draw, live, anchors: () => ({ mouth: [0, -58], bail: [0, -95], tag: [-6, -28], center: [0, -32] }), face: [12, -27, { k: .8, gap: 8, mouth: 9 }], states: { boil: 'ぐつぐつ いっている', still: '火が 消えた', empty: 'からっぽ' }, still: 'boil' },
      { mat: 'metal', ice: [[-30, 0, 9, -.3], [30, 1, 7, .3]], glint: [[-24, -36, 11]], foot: 0, hit: 'center', skins: pick('pale', 'stone', 'burnt', 'ice'), take: [['empty', s => !s.wet && !s.ice, ['fire']], ['boil', s => s.wet && s.fire, ['wet', 'fire']], ['still', s => s.wet && !s.fire, ['wet']]], why: '三人ぶんと、おかわり', touch: [W.touch('つる', [0, -95], [.36, .44], '両手で持ちあげる')], chip: { core: 'china', plain: 1, thin: 1.6, lip: 6, hole: [[16, -64], [14, -50], [20, -42], [15, -34], [24, -28], [32, -36], [48, -40], [44, -64]], inner: (g, S) => { g.fillStyle = at(S('soup'), .6); g.fillRect(8, -66, 40, 44); }, shard: 'iron', shards: [[40, 2, 5], [52, 5, 3.4]] } });
  }

  // ---- 札のついた とけい ---- 壁にかかる。止まった針は四時。動きだすと、ふりこがゆれる
  {
    const FX = 0, FY = -86, r = 25; const CASE = B.path('M-33 -50V-94C-33 -112 -20 -122 0 -128C20 -122 33 -112 33 -94V-50Z'), BOX = B.path('M-26 -52H26V-10C26 -4 18 0 0 0C-18 0 -26 -4 -26 -10Z');
    const pend = (c, S, a) => { const g = S('brass'); c.save(); c.translate(0, -58); c.rotate(a); line(c, [[0, 0], [0, 34]], S.line('metal'), 3); line(c, [[0, 0], [0, 34]], at(g, 3.4), 1.4); el(c, 0, 36, 8, 8, lin(c, -7, 28, 7, 44, at(g, 4.8), at(g, 2)), S.line('metal'), 1.6); c.restore(); };
    const hand = (c, S, a, l, w) => { const k = S.plain ? at(S('iron'), .3) : '#2a1c34'; c.save(); c.translate(FX, FY); c.rotate(a); line(c, [[0, 5], [0, -l]], k, w); el(c, 0, -l * .7, w * 1.1, w * 1.7, k); c.restore(); };
    const hands = (c, S, m) => { hand(c, S, (m / 720) * TAU, 12, 2.4); hand(c, S, (m / 60) * TAU, 18.4, 1.7); el(c, FX, FY, 2.6, 2.6, at(S('brass'), 3.8), S.line('metal'), 1); }, glass = c => { c.fillStyle = '#ffffff2e'; c.beginPath(); c.moveTo(-14, -8); c.lineTo(-4, -47); c.lineTo(4, -47); c.lineTo(-6, -8); c.fill(); };
    const draw = (c, G, o) => {
      const S = E.skin(o), w = S('walnut'), g = S('brass'), p = S('paper'), ink = S.line('wood'), run = S.has('run') && !S.ice;
      c.save(); c.translate(3, 4); fill(c, CASE, alpha('#1b1026', .34)); fill(c, BOX, alpha('#1b1026', .34)); c.restore(); if (S.lw) stroke(c, BOX, ink, S.lw); fill(c, BOX, lin(c, -26, -50, 26, 0, at(w, 3.6), at(w, 1.6))); const gl = B.path('M-19 -48H19V-13C19 -8 12 -6 0 -6C-12 -6 -19 -8 -19 -13Z'); fill(c, gl, S.plain ? at(w, .6) : '#211731'); stroke(c, gl, at(g, 2.8), 1.6); if (!run) { clip(c, gl, () => pend(c, S, 0)); glass(c); }
      if (S.lw) stroke(c, CASE, ink, S.lw); fill(c, CASE, lin(c, -32, -120, 32, -50, at(w, 4), at(w, 2.6), at(w, 1.7))); if (S.lod) { line(c, [[-29, -53], [-29, -94], [-18, -112], [0, -120]], alpha(at(w, 5), .7), 1.2, true); el(c, 0, -117, 3, 3, at(g, 3.8), ink, 1); }
      el(c, FX, FY, r + 2, r + 2, lin(c, -24, -110, 24, -62, at(g, 4.6), at(g, 1.8)), S.lw ? S.line('metal') : 0, S.lw * .8); el(c, FX, FY, r - 1.4, r - 1.4, lin(c, -20, -106, 20, -66, at(p, 4.9), at(p, 3.8)), at(g, 1.2), 1); for (let i = 0; i < 12; i++) { const a = i * TAU / 12, k = i % 3 ? 1.1 : 2.2; line(c, [[FX + sin(a) * 19, FY - cos(a) * 19], [FX + sin(a) * 22, FY - cos(a) * 22]], S.plain ? at(p, .4) : '#4a2c40', k); } if (!run) hands(c, S, 240);
      W.tag(c, S, 6, -8, 23, 9.4, .05, 'とけい', { s: 11, w: 1.6 });
    };
    const live = (c, G, o) => { const S = E.skin(o); if (!S.has('run') || S.ice) return; const t = o.calm ? 0 : o.t; clip(c, B.path('M-19 -48H19V-18H-19Z'), () => pend(c, S, sin(t * PI) * .24)); glass(c); hands(c, S, 240 + t * 2); };
    W.add({ id: 'wallclock', name: 'とけい', size: [74, 128], box: { x0: -44, x1: 44, y0: -136, y1: 10 }, draw, live, anchors: () => ({ face: [FX, FY], pendulum: [0, -24], center: [0, -70] }), face: [FX, FY - 3, { k: .7, gap: 8, mouth: 8 }], states: { normal: '止まっている', run: 'ちっく、ちっく' } },
      { mat: 'wood', ice: [], glint: [[-10, -92, 12]], foot: 0, hit: 'face', take: [['run', s => s.move, ['move']]], why: '大人が手をのばして ねじを巻く', touch: [W.touch('文字盤', [FX, FY], [.8, .95], '手をのばす')], chip: { core: 'wood', plain: 1, thin: 1.2, hole: [[20, -112], [16, -102], [22, -94], [30, -96], [40, -88], [40, -116]], inner: (g, S) => { g.fillStyle = at(S('walnut'), .1); g.fillRect(10, -120, 34, 34); }, shards: [] } });
  }
  W.group('フィンの家', 'すりへった所が、だれの場所かを 教えてくれる', ['homehearth', 'grandchair', 'oneseat', 'heightpost', 'taggedpot', 'wallclock']);
  void max; void min; void sliver;
})(ObjectArt);
/* 冬だけのもの。雪と氷は、凍っているのが普通（cold）で、とけると melt。
   霜の窓・噴水・氷の柱には、おなじ字（ミラ）が一つずつ かくれている。字は花や泡にまぎれるが、線がそこだけ まっすぐ */
(A => {
  'use strict';
  const { rng, lerp, alpha, pathOf, fill, stroke, clip, sliver, TAU } = A, M = A.matter, E = A.soft, B = A.brush, W = A.tower, V = A.vivid, { at, line, lin, el, shape, quad, plank, rivet } = M, { sin, cos, PI, max, min, abs } = Math;
  const P = A.LINK.PLAIN, pick = (...n) => n.map(k => P.find(r => r[0] === k)), INK = S => alpha(S.pale || S.stone || S.burnt ? S.line('stone') : '#33528c', .95);
  const FROST = ['#2d6794', '#4f97c8', '#78bfe2', '#9fd4ec', '#d9f3fb', '#fff'];
  // とけたあとの水たまり
  const pool = (c, S, R, w, y = 1) => { if (S.plain) return; const p = V.closed(V.shore(V.arc(0, y, w, w * .15, 0, TAU, 16).slice(0, 16), R, 3)); fill(c, p, lin(c, 0, y - w * .15, 0, y + w * .15, alpha(at(S('pool'), 4.4), .85), alpha(at(S('pool'), 2.6), .85))); if (S.lod) { V.glint(c, -w * .3, y - 1, w * .3, 1.2, '#ffffffc0'); V.glint(c, w * .34, y + w * .06, w * .22, 1, '#ffffff90'); } };
  const falling = (c, o, list) => { if (o.calm) return; list.forEach(([x, y0, y1, s], i) => { const u = (o.t * .55 + i * .37 + s) % 1; V.drop(c, x, lerp(y0, y1, u * u), 2.3, 1 - u * .3); }); };

  // ---- 雪で ふさがった戸 ---- 談話室の戸口。まっしろな雪に、ノブだけ
  {
    const FR = B.path('M-80 2V-128C-80 -176 -46 -204 0 -204C46 -204 80 -176 80 -128V2Z'), IN = B.path('M-65 0V-126C-65 -166 -38 -190 0 -190C38 -190 65 -166 65 -126V0Z'), KNOB = [42, -84];
    const draw = (c, G, o) => {
      const S = E.skin(o), w = S('umber'), d = S('oak'), g = S('brass'), ink = S.line('wood'), R = rng(7, 176), cold = !S.has('melt'); if (!cold) pool(c, S, R, 104, 4); else E.ground(c, S, 176, 0, 0, 8);
      if (S.lw) stroke(c, FR, ink, S.lw * 1.1); fill(c, FR, lin(c, -80, -200, 80, 0, at(w, 4), at(w, 2.7), at(w, 1.6))); if (S.lod) { clip(c, FR, () => V.grain(c, R, { x0: -80, x1: 80, y0: -200, y1: 0 }, 70, [alpha(at(w, .7), .3), alpha(at(w, 5), .26)], 1.4)); c.save(); c.translate(1.6, 1.6); stroke(c, FR, alpha(at(w, 5), .35), 1.6); c.restore(); } stroke(c, IN, ink, 3);
      // 戸板
      clip(c, IN, () => { for (let i = 0; i < 5; i++) plank(c, quad([[-65 + i * 26, -192], [-39 + i * 26, -192], [-39 + i * 26, 0], [-65 + i * 26, 0]]), d, R, { v: 3.1 - i * .18, lod: S.lod, knot: .4 }); const sh = lin(c, 0, -190, 0, -150, alpha('#1b1026', .5), alpha('#1b1026', 0)); c.fillStyle = sh; c.fillRect(-66, -192, 132, 60); }); [-150, -38].forEach(y => { line(c, [[-64, y], [18, y]], S.line('metal'), 9, true); line(c, [[-64, y], [18, y]], at(S('iron'), 2.8), 6, true); if (S.lod) [-54, -26, 4].forEach(x => rivet(c, x, y, 1.6, S('iron'))); });
      if (S.lod) { const m = quad([[-24, -140], [16, -140], [16, -104], [-24, -104]]); stroke(c, M.rim(m), ink, 3.4); fill(c, M.rim(m), at(S('glass'), 2.4)); line(c, [[-4, -140], [-4, -104]], at(w, 3), 3); line(c, [[-24, -122], [16, -122]], at(w, 3), 3); }
      if (cold) { // 戸口からあふれて、床へなだれた雪。上に戸の木が、ほんの少し
        const q = [[-104, 2], [-92, -22], [-70, -44], [-64, -92], [-60, -136], [-42, -164], [-14, -174], [18, -170], [46, -152], [60, -122], [64, -76], [70, -40], [94, -20], [106, 2], [60, 7], [0, 8], [-60, 7]]; W.heap(c, S, R, q, { mat: 'drift', lumps: 20 }); if (S.lod) { [[-40, -118, 26], [10, -138, 30], [-24, -58, 34], [36, -36, 30]].forEach(([x, y, l]) => { line(c, [[x - l * .5, y + 4], [x, y - 2], [x + l * .5, y + 3]], alpha(at(S('snow'), 1.4), .45), 1.8, true); line(c, [[x - l * .5, y + 6], [x, y], [x + l * .5, y + 5]], alpha('#ffffff', .8), 1.4, true); }); W.crumbs(c, S, R, [[-108, 8, 6], [112, 6, 5], [88, 12, 4], [-84, 14, 4]]); }
        const [x, y] = KNOB; el(c, x + 1, y + 2, 15, 13, alpha(at(S('snow'), .8), .6)); }
      const [x, y] = KNOB; if (!cold) { el(c, x, y, 12, 14, at(g, 2), S.line('metal'), 2); } el(c, x, y, 9.4, 9.4, lin(c, x - 8, y - 8, x + 8, y + 8, at(g, 5), at(g, 3), at(g, 1.4)), S.line('metal'), 2); if (S.lod) { el(c, x - 3, y - 3.4, 2.8, 2.2, '#ffffff'); }
      if (cold) { const s = S('snow'); line(c, [[x - 11, y + 8], [x - 3, y + 12], [x + 6, y + 11], [x + 12, y + 6]], at(s, 4.6), 6, true); }
    };
    const live = (c, G, o) => { const S = E.skin(o); if (S.plain) return; if (S.has('melt')) falling(c, o, [[-50, -180, -4, 0], [30, -184, -4, .3], [60, -120, -2, .7]]); else V.twinkle(c, [[-34, -130, 7], [20, -58, 8], [-60, -26, 6]], o.t, o.calm); };
    W.add({ id: 'snowdoor', name: '雪で ふさがった戸', size: [176, 206], box: { x0: -120, x1: 122, y0: -214, y1: 24 }, draw, live, anchors: () => ({ knob: KNOB, center: [0, -80] }), face: [-8, -96, { k: 1.3, gap: 18, mouth: 13 }], states: { cold: 'ノブだけ 出ている', melt: 'とけて、戸が見えた' }, still: 'cold' },
      { mat: false, hit: 'center', skins: W.COLD, why: '大人が通れる戸', touch: [W.touch('ノブ', KNOB, [.3, .4], 'つかんで回す')] });
  }

  // ---- 霜の窓 ----
  {
    const X0 = -62, X1 = 62, Y0 = -12, Y1 = -152, PANE = quad([[X0, Y1], [X1, Y1], [X1, Y0], [X0, Y0]]), LET = [28, -104];
    // 霜の羽根。まんなかの軸から、小枝が左右に
    const fern = (c, x, y, a, l, R, col, w) => { const q = []; for (let i = 0; i <= 8; i++) { const u = i / 8; q.push([x + cos(a + u * .5) * l * u, y + sin(a + u * .5) * l * u]); } line(c, q, col, w, true); c.lineWidth = w * .72; c.strokeStyle = col; c.beginPath(); for (let i = 1; i < 8; i++) { const [px, py] = q[i], b = a + i / 8 * .5, k = l * .3 * (1 - i / 9) * R.in(.8, 1.15); [-1, 1].forEach(s => { const t = b + s * .95, ex = px + cos(t) * k, ey = py + sin(t) * k; c.moveTo(px, py); c.quadraticCurveTo(px + cos(t) * k * .6, py + sin(t) * k * .6, ex, ey); const h = k * .34; c.moveTo(px + cos(t) * k * .5, py + sin(t) * k * .5); c.lineTo(px + cos(t) * k * .5 + cos(t + s * .8) * h, py + sin(t) * k * .5 + sin(t + s * .8) * h); }); } c.stroke(); };
    const letter = (c, S, a) => { if (S.plain) return W.mira(c, ...LET, 30, [[alpha(at(S('glass'), 5), a), 1]], 2); W.mira(c, ...LET, 30, [[alpha('#2a5d9c', .5 * a), 1.7, .5], [alpha('#ffffff', a), 1]], 2.1); };
    // 教室は既設のアーチと桟の間だけに結晶をのせる。
    // 元のガラスの色を残し、中央の一枚を照準と字の共通の位置にする。
    const glass = (c,S,R,cold) => {
      const pane=B.path('M-73 0V-141Q-73-166-51-174H51Q73-166 73-141V0Z');
      c.save();
      c.beginPath();
      for(const [x,w] of [[-36,72],[46,27]]) {
        for(const [y,h] of [[-156,96],[-50,50]]) c.rect(x,y,w,h);
      }
      c.clip();
      fill(c,pane,cold?lin(c,0,-161,0,0,'#5897c992','#4e78acba','#cee7f1d4'):'#bde7f44d');
      clip(c,pane,()=>{
        if(cold) {
          for(const [x,y,a,l] of [[-35,-59,-1.31,56],[34,-61,-2.39,40],[34,-155,1.9,35],[-32,-155,.58,38],[-34,-10,-1.65,44],[28,0,-1.85,61],[70,-7,-1.27,53],[69,-153,1.7,43]]) {
            fern(c,x+.8,y+1,a,l,rng(l,3),'#4169a8',2);
            fern(c,x,y,a,l,rng(l,3),'#f5feff',1.6);
          }
          for(const [x,y,r] of [[-16,-25,14],[23,-135,11],[57,-41,12]]) {
            for(let i=0;i<6;i++)fern(c,x,y,i*PI/3,r,R,'#ffffff',1.3);
            el(c,x,y,2,2,'#fff');
          }
          for(const y of [0,-60])V.rime(c,R,[[-73,y],[73,y]],9);
          W.halo(c,0,-108,32,'#356395',.78);
        } else {
          for(const x of [-57,24,-21,55])line(c,[[x,-139],[x+2,-99],[x,-64]],'#ffffffe6',1.7,true);
        }
        W.mira(c,0,-108,39,[[alpha('#274679',cold?1:.38),1.85,.6],[alpha('#ffffff',cold?1:.54),1]],2.15);
      });
      c.restore();
    };
    const draw = (c, G, o) => {
      const S = E.skin(o), w = S('umber'), gl = S('glass'), ink = S.line('wood'), R = rng(12, 150), cold = !S.has('melt'), p = M.rim(PANE);
      if (G.seed===2) return glass(c,S,R,cold);
      const fr = quad([[-74, -166], [74, -166], [74, 0], [-74, 0]]); if (S.lw) stroke(c, M.rim(fr), ink, S.lw * 1.1); [[-74, -166, 74, -152], [-74, -12, 74, 0], [-74, -152, -62, -12], [62, -152, 74, -12]].forEach(([a, b, d, e], i) => { const f = i < 2 ? quad([[a, b], [d, b], [d, e], [a, e]]) : quad([[a, b], [d, b], [d, e], [a, e]]); plank(c, i < 2 ? f : M.cross(f), w, R, { v: 3.6 - i * .35, lod: S.lod, knot: .2 }); stroke(c, M.rim(f), alpha(ink, .55), .9); });
      fill(c, p, S.plain ? lin(c, X0, Y1, X1, Y0, at(gl, 3.4), at(gl, 2)) : lin(c, 0, Y1, 0, Y0, '#2c4a86', '#5c86bf', '#a9c8e4')); clip(c, p, () => {
        if (!S.plain && S.lod) { el(c, -30, -124, 9, 9, alpha('#fff6d8', .55)); el(c, -10, -18, 70, 20, alpha('#e8f4fd', .7)); el(c, 50, -20, 50, 24, alpha('#d3e6f6', .7)); }
        if (cold) { const v = S.plain ? at(gl, 5) : '#ffffff'; if (!S.plain) { const g = c.createRadialGradient(0, -84, 20, 0, -84, 104); g.addColorStop(0, alpha('#dff1fb', .32)); g.addColorStop(1, alpha('#eef9ff', .88)); c.fillStyle = g; c.fillRect(X0, Y1, X1 - X0, Y0 - Y1); } if (S.lod) { [[-62, -12, -1.1, 78], [-62, -12, -.45, 60], [-24, -10, -1.5, 52], [62, -12, -2.2, 66], [62, -14, -2.9, 50], [-62, -152, .5, 52], [-62, -96, -.3, 40], [62, -152, 2.5, 34], [-8, -152, 1.2, 34], [62, -66, 2.9, 34], [16, -10, -1.7, 40], [62, -112, 2.5, 26], [4, -128, .5, 26], [-10, -84, -2.4, 34], [8, -78, -.2, 40]].forEach(([x, y, a, l]) => { fern(c, x + .8, y + 1, a, l, rng(l, 3), alpha('#4f86bf', S.plain ? 0 : .5), 1.9); fern(c, x, y, a, l, rng(l, 3), alpha(v, .95), 1.5); }); /* 霜の花。六つの花びら */ [[-32, -66, 15], [-22, -118, 11], [38, -40, 12], [4, -34, 9]].forEach(([x, y, r]) => { for (let i = 0; i < 6; i++) { const a = i * PI / 3 + r; c.fillStyle = alpha(v, .9); c.beginPath(); sliver(c, x, y, x + cos(a) * r, y + sin(a) * r, r * .2, r * .2); c.fill(); fern(c, x + cos(a) * r * .5, y + sin(a) * r * .5, a, r * .6, R, alpha(v, .9), .9); } el(c, x, y, 2, 2, v); }); } letter(c, S, 1); V.rime(c, R, [[X0, Y0], [X1, Y0]], 9); V.rime(c, R, [[X0, Y1 + 8], [X1, Y1 + 8]], 5); }
        else if (S.lod) { for (let i = 0; i < 11; i++) { const x = R.in(X0 + 6, X1 - 6), y = R.in(Y1 + 10, Y0 - 50), l = R.in(20, 46); line(c, [[x, y], [x + R.pm(1.5), y + l * .5], [x + R.pm(1.5), y + l]], alpha('#ffffff', .4), 1.6, true); el(c, x, y + l + 1, 2, 2.8, alpha('#f2fbff', .85)); } letter(c, S, .42); }
      }); line(c, [[0, Y1], [0, Y0]], ink, 7.4); line(c, [[0, Y1], [0, Y0]], at(w, 3.4), 5); line(c, [[X0, -82], [X1, -82]], ink, 7.4); line(c, [[X0, -82], [X1, -82]], at(w, 3.7), 5); if (S.lod) { c.save(); c.globalAlpha *= .6; line(c, [[-1.6, Y1], [-1.6, -86]], at(w, 5), 1); line(c, [[X0, -83.6], [X1, -83.6]], at(w, 5), 1); c.restore(); }
      const sill = quad([[-82, -6], [82, -6], [84, 6], [-84, 6]]); if (S.lw) stroke(c, M.rim(sill), ink, S.lw); plank(c, sill, w, R, { v: 3.9, lod: S.lod, knot: 0 }); if (cold && !S.plain) W.snow(c, S, R, [[-60, -7], [-30, -7], [0, -7], [28, -7]], 5, { hang: .5 });
    };
    const live = (c, G, o) => { const S = E.skin(o); if (S.plain) return; if (S.has('melt')) return falling(c, o, [[-34, -110, -14, 0], [40, -96, -14, .5]]); if (G.seed===2) return V.twinkle(c,[[-16,-25,7],[0,-108,9],[57,-41,6]],o.t,o.calm); V.twinkle(c, [[-32, -66, 7], [...LET, 9], [40, -42, 6], [-46, -126, 5]], o.t, o.calm); };
    W.add({ id: 'frostpane', name: '霜の窓', seeds:[1,2], size: [150, 168], box: { x0: -92, x1: 92, y0: -176, y1: 14 }, draw, live, anchors: G => G.seed===2 ? {letter:[0,-108],center:[0,-108]} : {letter:LET,center:[0,-84]}, face: [-30, -50, { k: .9, gap: 12 }], states: { cold: '霜の花の中に、ミラの字', melt: '霜がとけて、字だけ うすく残る' }, still: 'cold' },
      { mat: false, hit: 'center', skins: W.COLD, why: '子どもの胸から頭の高さ', touch: [W.touch('ガラス', [30, -80], [.5, .7], '指でなぞる')], chip: { core: 'glass', plain: 1, thin: 1.2, hole: [[-64, -140], [-48, -132], [-40, -118], [-46, -106], [-38, -98], [-56, -92], [-64, -100]], shard: 'glass', shards: [[-60, 14, 5], [-44, 16, 3.4]] } });
  }

  // ---- 洗濯かごの 山 ---- 番号1 毛布の山（中で だれかが眠っている）、番号2 自分の寝床
  {
    const wave = t => 1 + .055 * (.5 - .5 * cos(t * 1.5)), CL = [['blue', 2.8], ['cream', 3], ['red', 2.7], ['olive', 3], ['violet', 2.9], ['ochre', 3.2]].map(([k, v]) => [k === 'cream' ? 'canvas' : k, v]);
    const BL = [ // うしろから。輪郭、色、しわ
      ['M-76 -54C-84 -78 -66 -98 -40 -98C-20 -100 -8 -84 -10 -54Z', 3, [[[-60, -90], [-56, -74], [-60, -58]], [[-34, -96], [-30, -78], [-34, -58]]]], ['M4 -54C0 -84 18 -104 44 -102C70 -98 86 -78 78 -54Z', 4, [[[28, -98], [30, -80], [24, -58]], [[58, -94], [58, -76], [64, -58]]]], ['M-54 -54C-58 -92 -40 -126 -4 -130C34 -130 54 -96 52 -54Z', 0, [[[-34, -112], [-26, -90], [-32, -60]], [[4, -128], [2, -104], [10, -84]], [[34, -108], [28, -88], [36, -60]]]], ['M-88 -48C-88 -72 -60 -80 -34 -72C-10 -84 24 -80 34 -68C58 -78 88 -68 88 -48C60 -38 -60 -38 -88 -48Z', 1, [[[-34, -72], [-42, -58], [-38, -46]], [[34, -68], [24, -56], [30, -44]], [[-2, -78], [4, -62], [0, -46]]]]];
    const mound = (c, S, k) => { const R = rng(4, 9); c.save(); c.translate(0, -48); c.scale(1 + (k - 1) * .22, k); c.translate(0, 48); BL.forEach(([d, i, f], n) => { const p = B.path(d), [m, v] = CL[i], q = S(m), b = [[-46, -78, 40, 26], [40, -80, 42, 28], [-2, -94, 54, 40], [0, -62, 90, 22]][n]; if (S.lw) stroke(c, p, S.ink('cloth'), S.lw); fill(c, p, E.puff(c, ...b, q, v)); if (S.lod) clip(c, p, () => { if (n === 2) for (let y = -126; y < -50; y += 15) line(c, [[-60, y + 9], [-20, y - 2], [22, y - 3], [58, y + 8]], alpha(at(q, 4.8), .55), 3, true); if (n === 0) for (let x = -80; x < 0; x += 13) line(c, [[x, -100], [x + 4, -54]], alpha(at(q, 4.6), .4), 2.2); f.forEach(z => { line(c, z, alpha(at(q, .8), .6), 1.9, true); line(c, z.map(u => [u[0] - 1.8, u[1]]), alpha(at(q, 5), .55), 1.1, true); }); if (n === 3) E.stitch(c, [[-84, -50], [-30, -42], [30, -42], [84, -50]], alpha(at(q, 1), .6), 1, 3, 2.4); }); }); c.restore(); void R; };
    const basket = (c, S, R) => { const w = S('wicker'), ink = S.line('wood'), body = B.path('M-90 -52C-88 -30 -84 -12 -78 -3C-50 5 50 5 78 -3C84 -12 88 -30 90 -52C60 -40 -60 -40 -90 -52Z'); if (S.lw) stroke(c, body, ink, S.lw * 1.1); fill(c, body, lin(c, -88, -40, 88, 0, at(w, 4), at(w, 3), at(w, 1.7))); clip(c, body, () => { if (!S.lod) return; for (let r = 0; r < 5; r++) for (let i = -9; i <= 9; i++) { const x = i * 10 + (r % 2 ? 5 : 0), y = -41 + r * 10 - abs(i) * abs(i) * .09, k = 3.4 - (x + 90) / 180 * 1.3; el(c, x + .8, y + 1.2, 5.4, 4.4, at(w, .8)); el(c, x, y, 4.8, 3.7, at(w, k + (r + i & 1 ? .5 : -.1))); el(c, x - 1, y - 1.3, 3, 1.1, alpha(at(w, 5), .7)); } }); const rim = [[-91, -52], [-50, -43], [0, -40], [50, -43], [91, -52]]; line(c, rim, ink, 10, true); line(c, rim, at(w, 3.3), 7, true); if (S.lod) { for (let i = 0; i < 22; i++) { const u = i / 21, x = lerp(-88, 88, u), y = -40 - (abs(u - .5) * 2) ** 2 * 11.6; line(c, [[x - 3, y + 3], [x + 3, y - 3]], alpha(at(w, 1), .7), 1.5); } line(c, rim.map(k => [k[0], k[1] - 2.4]), alpha(at(w, 5), .7), 1.2, true); } };
    // 番号2。低い寝台と、青い毛布
    const bed = (c, S, R) => { const w = S('umber'), b = S('blue'), p = S('canvas'), ink = S.line('wood'); const head = B.path('M-94 0V-74C-94 -84 -80 -88 -72 -82V0Z'); if (S.lw) stroke(c, head, ink, S.lw); fill(c, head, lin(c, -94, 0, -72, 0, at(w, 4), at(w, 2.2))); const side = quad([[-78, -30], [88, -30], [88, -12], [-78, -12]]); if (S.lw) stroke(c, M.rim(side), ink, S.lw); plank(c, side, w, R, { v: 2.9, lod: S.lod, knot: .3 }); [-72, 82].forEach(x => { line(c, [[x, -14], [x, 0]], ink, 10); line(c, [[x, -14], [x, -1]], at(w, 2.4), 6.6); }); const pil = B.path('M-74 -34C-80 -52 -66 -62 -46 -60C-30 -60 -24 -50 -28 -34Z'); if (S.lw) stroke(c, pil, S.ink('cloth'), S.lw); fill(c, pil, E.puff(c, -52, -48, 25, 14, p, 3.6)); const bl = B.path('M-44 -32C-44 -58 -24 -66 8 -64C48 -64 86 -58 90 -40C92 -28 90 -18 84 -12C40 -6 0 -10 -38 -14Z'); if (S.lw) stroke(c, bl, S.ink('cloth'), S.lw); fill(c, bl, E.puff(c, 18, -42, 74, 28, b, 2.9)); clip(c, bl, () => { if (!S.lod) return; for (let x = -34; x < 96; x += 22) line(c, [[x + 6, -68], [x, -40], [x + 3, -8]], alpha(at(b, 4.7), .5), 3.4, true); line(c, [[-46, -46], [-20, -52], [20, -52], [92, -44]], alpha(at(b, 4.7), .5), 3.4, true); [[0, -58, -4, -30], [48, -56, 44, -20]].forEach(([x0, y0, x1, y1]) => line(c, [[x0, y0], [(x0 + x1) / 2 + 5, (y0 + y1) / 2], [x1, y1]], alpha(at(b, .8), .55), 2, true)); const f = B.path('M-46 -30C-48 -62 -26 -72 -10 -66C-22 -56 -26 -34 -22 -10L-42 -10Z'); fill(c, f, at(p, 4)); stroke(c, f, alpha(S.ink('cloth'), .5), 1.2); }); };
    const draw = (c, G, o) => { const S = E.skin(o), R = rng(8, 190); E.ground(c, S, 184, 0, 0, 9); if (G.seed === 2) return bed(c, S, R); const w = S('wicker'); el(c, 0, -50, 89, 12, at(w, .6), S.lw ? S.line('wood') : 0, S.lw); if (S.plain || S.ice || S.has('still')) mound(c, S, 1); basket(c, S, R); if (S.lod) { const p = B.path('M50 -46C56 -56 74 -58 80 -48C82 -36 78 -22 70 -20C58 -22 50 -32 50 -46Z'); stroke(c, p, S.ink('cloth'), 1.8); fill(c, p, E.puff(c, 64, -40, 16, 18, S('ochre'), 3.2)); E.stitch(c, [[54, -30], [70, -24], [77, -34]], at(S('ochre'), 1), .9, 2, 1.8); } };
    const live = (c, G, o) => { const S = E.skin(o); if (G.seed === 2 || S.plain || S.ice || S.has('still')) return; const t = o.calm ? 0 : o.t; c.save(); clip(c, B.path('M-140 -190H140V-54H91C60 -44 30 -44 0 -45C-30 -44 -60 -44 -91 -54H-140Z'), () => mound(c, S, wave(t))); c.restore(); };
    W.SEED.laundry = (id, o) => o.look === 'blanket' ? 2 : 1;
    W.add({ id: 'laundry', name: '洗濯かごの 山', size: [190, 134], seeds: [1, 2], box: { x0: -112, x1: 112, y0: -146, y1: 13 }, draw, live, anchors: () => ({ top: [0, -120], center: [0, -66] }), face: [0, -24, { k: 1, gap: 14 }], states: { normal: 'ゆっくり、上がったり 下がったり', still: '動かない' } },
      { mat: 'cloth' in A.frost.MAT ? 'cloth' : 'wicker', ice: [[-78, 2, 13, -.3], [80, 3, 11, .3]], glint: [[-20, -96, 15]], foot: 92, hit: 'center', take: [['still', s => s.still, []]], why: '子ども一人が、すっぽり', touch: [W.touch('毛布の山', [0, -110], [.36, .48], '両手で かきわける')], chip: { core: 'wood', plain: 1, thin: 1.4, hole: [[-80, -44], [-66, -40], [-56, -30], [-62, -18], [-74, -12], [-86, -20]], inner: (g, S) => { g.fillStyle = at(S('wicker'), .1); g.fillRect(-90, -50, 50, 44); }, shards: [[-80, 6, 5], [-94, 9, 3.4]] } });
  }

  // ---- 標本の箱 ---- 「骨・われもの」。わらを つめた木箱
  {
    const straw = (c, S, R, x0, x1, y, h, n) => { const t = S('straw'); for (let i = 0; i < n; i++) { const x = R.in(x0, x1), a = -PI / 2 + R.pm(1.1), l = R.in(.6, 1.2) * h, q = [[x, y], [x + cos(a) * l * .6, y + sin(a) * l * .7], [x + cos(a) * l * 1.1, y + sin(a) * l * .8 + R.in(0, 4)]]; line(c, q, alpha(at(t, .6), .8), 2.6, true); line(c, q, at(t, R.in(2.6, 4.8)), 1.5, true); } };
    const draw = (c, G, o) => {
      const S = E.skin(o), w = S('pine'), ink = S.line('wood'), R = rng(6, 96), open = S.has('open'); E.ground(c, S, 92, 0, 0, 7);
      if (open) { const f = quad([[-36, -74], [36, -74], [44, -56], [-44, -56]]); if (S.lw) stroke(c, M.rim(f), ink, S.lw); fill(c, M.rim(f), at(w, .4)); straw(c, S, R, -38, 38, -58, 15, S.lod ? 46 : 14); // ふたは、横に立てかけて
        const l = quad([[46, -46], [57, -50], [66, -1], [54, 3]]); if (S.lw) stroke(c, M.rim(l), ink, S.lw); plank(c, M.cross(l), w, R, { v: 3.6, lod: S.lod, knot: .2 }); }
      const f = quad([[-46, -56], [46, -56], [44, 0], [-44, 0]]); if (S.lw) stroke(c, M.rim(f), ink, S.lw * 1.1); [0, 1, 2].forEach(i => plank(c, M.part(f, 0, 1, i / 3, (i + 1) / 3 - .02), w, R, { v: 3.4 - i * .16, lod: S.lod, knot: .5 })); if (S.lod) [1, 2].forEach(i => { const [x, y] = f(0, i / 3), [x2] = f(1, i / 3); line(c, [[x, y], [x2, y]], at(w, .4), 1.7); }); if (!open && S.lod) straw(c, S, R, -36, 36, -37, 6, 12);
      [[0, .1], [.9, 1]].forEach(([a, b]) => { const s = M.part(f, a, b, 0, 1); plank(c, M.cross(s), w, R, { v: 3.9, lod: S.lod, knot: 0 }); stroke(c, M.rim(s), alpha(ink, .75), 1.3); if (S.lod) [.12, .5, .88].forEach(v => rivet(c, ...s(.5, v), 1.3, S('iron'))); });
      if (!open) { const t = quad([[-38, -74], [38, -74], [49, -60], [-49, -60]]); if (S.lw) stroke(c, shape([[-38, -74], [38, -74], [49, -60], [49, -54], [-49, -54], [-49, -60]]), ink, S.lw); [0, 1, 2].forEach(i => plank(c, M.part(t, 0, 1, i / 3, (i + 1) / 3 - .03), w, R, { v: 4.3 - i * .1, lod: S.lod, knot: .2 })); plank(c, quad([[-49, -60], [49, -60], [49, -54], [-49, -54]]), w, R, { v: 2.9, lod: S.lod, knot: 0 }); if (S.lod) { [-40, 40].forEach(x => rivet(c, x, -57, 1.2, S('iron'))); straw(c, S, R, 20, 44, -52, 7, 5); } } else { line(c, [[-46, -56], [46, -56]], at(w, 4.6), 2.4); if (S.lod) straw(c, S, R, -30, 30, -53, 9, 16); }
      // 書きつけ。骨のしるし
      W.tag(c, S, -1, -26, 32, 14, -.03, '', {}); if (S.lod) { const k = S.plain ? at(S('paper'), .4) : '#8a2f3c'; c.save(); c.translate(-1, -26); c.rotate(-.03); W.glyph(c, '骨', -29, -10.4, 10, k, 1.3); line(c, [[-13, -6], [16, -5]], k, 2.6); [[-14, -8], [-14, -4], [17, -7], [17, -3]].forEach(([x, y]) => el(c, x, y, 2.2, 2.2, k)); W.glyph(c, 'われもの', -25, 1.6, 9.4, k, 1.3); c.restore(); }
    };
    W.add({ id: 'bonebox', name: '標本の箱', size: [96, 78], box: { x0: -62, x1: 76, y0: -88, y1: 12 }, draw, anchors: () => ({ lid: [0, -64], center: [0, -34] }), face: [0, -46, { k: .74, gap: 10, mouth: 40 }], states: { normal: 'ふたが のっている', open: 'ふたを あけた' } },
      { mat: 'wood', ice: [[-42, 2, 10, -.3], [42, 3, 8, .3]], glint: [[-24, -44, 10]], foot: 46, hit: 'center', like: 'crate', take: [['open', (s, e) => e.open, []]], why: '一人で かかえる木箱', touch: [W.touch('ふた', [0, -66], [.24, .32], '両手で あける')], chip: { core: 'wood', plain: 1, thin: 1.4, hole: [[52, -46], [38, -44], [28, -38], [34, -28], [26, -20], [36, -14], [52, -12]], inner: (g, S) => { g.fillStyle = at(S('straw'), .8); g.fillRect(20, -50, 34, 40); }, shards: [[48, 5, 6], [62, 3, 4]] } });
  }

  // ---- 凍った 噴水 ----
  {
    const LET = [0, -96], arcs = [[-1, 74, 0], [1, 74, 0], [-1, 44, 1], [1, 44, 1]];
    // 上の口から左右に落ちる水のすじ。k … 1 で凍ったまま、動かさない
    const jet = (s, w, i) => { const q = []; for (let j = 0; j <= 10; j++) { const u = j / 10; q.push([s * w * u, -126 - sin(u * PI * .62) * (36 - i * 6) + u * u * (102 + i * 4), (i ? 9 : 13) * (1 - u * .3) * (.55 + .45 * sin(u * PI * .9 + .2))]); } return q; };
    const draw = (c, G, o) => {
      const S = E.skin(o), t = S('stone'), k = S('ice'), ink = S.line('stone'), R = rng(9, 210), cold = !S.has('melt'), ci = S.plain ? ink : '#2d6794'; E.ground(c, S, 206, 0, 0, 10);
      const rimP = V.oval(0, -40, 100, 20), out = B.path('M-104 -40C-104 -18 -96 -4 -82 2C-44 12 44 12 82 2C96 -4 104 -18 104 -40Z'); if (S.lw) stroke(c, out, ink, S.lw * 1.1); clip(c, out, () => { for (let r = 0; r < 2; r++) for (let i = 0; i < 9; i++) { const a = PI - (i + (r ? .5 : 0)) * PI / 8.5, b = a - PI / 8.5, y0 = -38 + r * 21, p = (z, y) => [cos(z) * 104, y + sin(z) * 16]; V.block(c, [p(a, y0), p(b, y0), p(b, y0 + 20), p(a, y0 + 20)], t, 3.8 - (1 - cos(PI - a)) * .7 - r * .4, R, { ink: alpha(ink, .6), lw: 1, lod: S.lod, n: 12 }); } });
      if (S.lw) stroke(c, V.oval(0, -41, 107, 23), ink, S.lw); el(c, 0, -41, 107, 23, lin(c, -100, -60, 100, -20, at(t, 4.8), at(t, 3.4))); el(c, 0, -40, 95, 18.6, at(t, 1)); const wy = V.oval(0, -38, 92, 16.6); if (cold) V.icing(c, S, V.arc(0, -38, 92, 16.6, 0, TAU, 20).slice(0, 20), R, { thick: 2, cracks: 5, plates: 6 }); else fill(c, wy, S.plain ? at(S('water'), 1) : lin(c, 0, -54, 0, -22, '#1d5f9e', '#58b1dc'));
      // 芯の柱と皿
      const col = quad([[-13, -108], [13, -108], [18, -36], [-18, -36]]), sh = M.rim(col); if (S.lw) stroke(c, sh, ink, S.lw); fill(c, sh, lin(c, -16, 0, 16, 0, at(t, 4.6), at(t, 3.2), at(t, 1.6))); if (S.lod) [-88, -62].forEach(y => { el(c, 0, y, 18, 4, at(t, 3.6), ink, 1.4); }); const dish = B.path('M-48 -116C-40 -100 -16 -96 0 -96C16 -96 40 -100 48 -116Z'); if (S.lw) stroke(c, dish, ink, S.lw); fill(c, dish, lin(c, -46, 0, 46, 0, at(t, 4.6), at(t, 3), at(t, 1.8))); el(c, 0, -116, 49, 8.4, at(t, 4.4), ink, 1.6); el(c, 0, -116, 42, 6, cold ? at(k, 4) : at(S('pool'), 3)); if (S.lw) stroke(c, B.path('M-7 -116L-5 -130H5L7 -116Z'), ink, S.lw); fill(c, B.path('M-7 -116L-5 -130H5L7 -116Z'), at(S('bronze'), 3));
      if (cold) { // しぶきの形のまま
        const crown = B.path('M-8 -126C-14 -148 -12 -164 -4 -172C0 -178 6 -170 8 -160C14 -148 12 -136 8 -126Z'); if (S.lw) stroke(c, crown, ci, S.lw * .8); fill(c, crown, lin(c, -10, -170, 10, -126, at(k, 5), at(k, 3))); arcs.forEach(([s, w, i]) => { const q = jet(s, w, i), p = V.ribbon(q.map(([x, y, z]) => [x, y, z])); if (S.lw) stroke(c, p, ci, S.lw * 1.2); fill(c, p, lin(c, 0, -160, s * w, -30, at(k, 4.9), at(k, 3.3), at(k, 2.2))); if (S.lod) { line(c, q.map(z => [z[0] - s * z[2] * .2, z[1] - z[2] * .2]), alpha('#ffffff', .9), 1.5, true); const n = q[q.length - 1]; if (!S.plain) V.drips(c, [4, 6, 8].map(j => [q[j][0], q[j][1] + q[j][2] * .3, 9 + j * 1.6, 2.4])); if (!S.plain) A.frost.crystal(c, n[0], n[1] + 5, 10, s * .3, 3 + i); } });
        // 芯のまわりの、すきとおった氷。中に字
        const core = B.path('M-30 -112C-34 -92 -30 -64 -36 -44C-20 -36 20 -36 36 -44C30 -64 34 -92 30 -112C16 -104 -16 -104 -30 -112Z'); if (S.lw) stroke(c, core, ci, S.lw * .8); fill(c, core, lin(c, -32, -110, 32, -40, alpha(at(k, 4.6), .86), alpha(at(k, 2.9), .84))); if (S.lod) { fill(c, shape([[-24, -106], [-14, -103], [-22, -42], [-30, -44]]), alpha('#ffffff', .5)); W.mira(c, 0, -74, 31, S.plain ? [[at(k, .6), 1]] : [[alpha('#1c4f8c', .85), 1.8, .6], ['#ffffff', 1]], 2.2); [[-12, -52], [15, -56], [20, -92], [-15, -96]].forEach(([x, y]) => el(c, x, y, 1.8, 2.1, alpha('#ffffff', .7), alpha(at(k, 1), .6), .7)); }
        if (!S.plain) { W.snow(c, S, R, [[-104, -46], [-76, -56], [-40, -61]], 7, { hang: .7 }); W.snow(c, S, R, [[46, -60], [78, -55], [104, -46]], 6, { hang: .7 }); } }
    };
    const live = (c, G, o) => { const S = E.skin(o); if (S.plain) return; if (!S.has('melt')) return V.twinkle(c, [[0, -166, 8], [-64, -92, 6], [0, -74, 9], [70, -70, 6]], o.t, o.calm); const t = o.calm ? 1 : o.t; arcs.forEach(([s, w, i]) => { const q = jet(s, w, i); line(c, q, alpha('#d8f3ff', .55), 7, true); line(c, q, alpha('#ffffff', .8), 2.4, true); for (let j = 0; j < 5; j++) { const u = (t * .8 + j / 5 + i * .1) % 1, z = q[min(9, u * 10 | 0)], n = q[min(10, (u * 10 | 0) + 1)], f = u * 10 % 1; V.drop(c, lerp(z[0], n[0], f), lerp(z[1], n[1], f), 2.8); } for (let j = 0; j < 2; j++) V.ring(c, s * w, -34, 20, (t * .7 + j * .5 + i * .2) % 1, .22, .9); }); };
    W.add({ id: 'icefountain', name: '凍った 噴水', size: [210, 176], box: { x0: -116, x1: 116, y0: -188, y1: 18 }, draw, live, anchors: () => ({ letter: [0, -74], spout: [0, -132], center: [0, -80] }), face: [0, -16, { k: 1.1, gap: 15 }], states: { cold: 'しぶきの かたちのまま。芯の氷に、ミラの字', melt: 'また、水がまわりだした' }, still: 'cold' },
      { mat: false, hit: 'center', skins: W.COLD, why: '子ども六人が、ふちに ならべる', touch: [W.touch('ふち', [60, -50], [.18, .28], 'こしかける')], chip: { core: 'rock', plain: 1, lip: 6, hole: [[-108, -40], [-94, -36], [-84, -26], [-90, -14], [-82, -6], [-94, 4], [-110, 0]], shards: [[-108, 10, 7], [-92, 14, 5]] } });
    void LET;
  }

  // ---- 雪かきの山 ---- 番号1 スコップが さしてある。番号2 屋根から せり出した雪
  {
    const roof = (c, S) => { const R = rng(17, 128); if (S.has('melt')) return V.drips(c, [[-40, -4, 12, 3], [0, -2, 16, 3.4], [38, -5, 10, 3]]); const q = [[-66, -8], [-58, -26], [-34, -38], [-4, -44], [30, -40], [56, -26], [68, -6], [52, 5], [34, 1], [16, 8], [-6, 3], [-28, 9], [-48, 2]]; W.heap(c, S, R, q, { lumps: 12 }); if (S.lod && !S.plain) V.drips(c, [[-46, 3, 15, 3], [-27, 8, 20, 3.6], [15, 7, 22, 3.8], [36, 2, 13, 3], [54, 3, 17, 3.2]]); };
    const draw = (c, G, o) => {
      if (G.seed === 2) return roof(c, E.skin(o)); const S = E.skin(o), R = rng(11, 128), w = S('pine'), ink = S.line('wood'), cold = !S.has('melt'), g = S('steel'); if (!cold) pool(c, S, R, 66, 2); else E.ground(c, S, 128, 0, 0, 8);
      const spade = d => { E.tube(c, [[26, -30 + d, 2.8], [38, -72 + d, 2.6]], w, S, { ink, v: 3.6 }); line(c, [[31, -76 + d], [46, -72 + d]], ink, 7, true); line(c, [[31, -76 + d], [46, -72 + d]], at(w, 3), 4, true); }; if (cold) spade(0);
      if (cold) { W.heap(c, S, R, [[-66, 0], [-58, -22], [-40, -40], [-26, -58], [-6, -66], [12, -58], [24, -42], [44, -32], [62, -14], [68, 1], [30, 6], [-30, 6]], { lumps: 12 }); if (S.lod) { [[-34, -34, 24], [6, -44, 22], [-6, -18, 30], [40, -16, 18]].forEach(([x, y, l]) => { line(c, [[x - l * .5, y + 5], [x + 2, y - 1], [x + l * .5, y + 1]], alpha(at(S('snow'), 1.2), .5), 1.8, true); line(c, [[x - l * .5, y + 7], [x + 2, y + 1], [x + l * .5, y + 3]], alpha('#ffffff', .85), 1.4, true); }); W.crumbs(c, S, R, [[-72, 6, 5], [74, 6, 5.4], [58, 11, 3.6], [-52, 11, 3.4]]); } }
      else { W.heap(c, S, R, [[-40, 1], [-32, -9], [-12, -15], [8, -12], [26, -8], [38, 1], [0, 5]], { lumps: 5 }); c.save(); c.translate(20, -4); c.rotate(1.25); c.translate(-30, 40); E.tube(c, [[26, -30, 2.8], [38, -72, 2.6]], w, S, { ink, v: 3.6 }); const b = B.path('M16 -34L36 -28L30 -8C24 -2 14 -6 12 -12Z'); if (S.lw) stroke(c, b, S.line('metal'), S.lw); fill(c, b, lin(c, 12, -30, 34, -6, at(g, 4.4), at(g, 2.2))); c.restore(); }
    };
    const live = (c, G, o) => { const S = E.skin(o); if (S.plain || S.has('melt')) return; V.twinkle(c, G.seed === 2 ? [[-26, -28, 6], [24, -26, 5]] : [[-28, -46, 6], [12, -34, 6], [44, -16, 5]], o.t, o.calm); };
    W.SEED.snowheap = (id, o) => o.look === 'roof' ? 2 : 1; W.add({ id: 'snowheap', name: '雪かきの山', size: [128, 82], seeds: [1, 2], box: { x0: -84, x1: 86, y0: -88, y1: 34 }, draw, live, anchors: () => ({ center: [-4, -32] }), face: [-8, -30, { k: .9, gap: 12, mouth: 10 }], states: { cold: 'スコップが さしてある', melt: 'とけた' }, still: 'cold' }, { mat: false, hit: 'center', skins: W.COLD, why: '子どもの腰まで', touch: [W.touch('スコップの柄', [38, -74], [.28, .36], 'にぎる')] });
  }

  // ---- 雪だるま ---- 番号1〜7。帽子・目・口・持ち物がちがう。7 だけ、小さくて、胸に指の字
  {
    const hatPot = (c, S) => { const g = S('iron'), p = B.path('M-17 -104L-20 -122H20L17 -104Z'); stroke(c, p, S.line('metal'), 2.4); fill(c, p, lin(c, -18, 0, 18, 0, at(g, 3.8), at(g, 1.4))); el(c, 0, -122, 20, 4, at(g, 3), S.line('metal'), 1.4); }, hatKnit = (c, S, k, k2) => { const m = S(k), p = B.path('M-22 -100C-22 -120 -10 -128 0 -128C10 -128 22 -120 22 -100Z'); stroke(c, p, S.ink('cloth'), 2.4); fill(c, p, E.puff(c, -2, -112, 24, 16, m, 3)); if (S.lod) for (let i = -2; i < 3; i++) line(c, [[i * 8, -102], [i * 5, -126]], alpha(at(m, 1), .5), 1.2, true); line(c, [[-23, -101], [0, -98], [23, -101]], S.ink('cloth'), 8.6, true); line(c, [[-23, -101], [0, -98], [23, -101]], at(S(k2), 3.4), 6, true); el(c, 0, -129, 5.6, 5.4, at(S(k2), 4), S.ink('cloth'), 1.6); }, bucket = (c, S) => { const p = B.path('M-16 -100L-12 -124H14L18 -101Z'), g = S('copper'); stroke(c, p, S.line('metal'), 2.4); fill(c, p, lin(c, -16, 0, 16, 0, at(g, 4.4), at(g, 1.6))); line(c, [[-14.8, -108], [16.8, -108]], alpha(at(g, 1), .8), 1.6); el(c, 1, -124, 13, 3, at(g, 1.4), S.line('metal'), 1.3); }, leafCrown = (c, S) => { for (let i = -3; i <= 3; i++) { B.leafy(c, S, i * 7, -101 + abs(i) * 1.7, -PI / 2 + i * .26 + (i % 2 ? .3 : -.3), 17, .42, 1, S('leaf'), 3 - i * .12, { ink: .7 }); } [[-9, -102], [1, -104], [11, -101]].forEach(([x, y]) => el(c, x, y, 3, 3, at(S('red'), 3), S.line('leaf'), 1)); }, book = (c, S) => { const t = S('teal'), p = shape([[-24, -101], [0, -110], [24, -101], [25, -95], [0, -103], [-25, -95]]); stroke(c, p, S.line('paper'), 2.2); fill(c, p, at(t, 3)); line(c, [[-22, -95.6], [0, -102.6], [22, -95.6]], at(S('paper'), 4), 2.6); }, ear = (c, S) => { [-1, 1].forEach(s => { const p = pathOf(k => { k.moveTo(s * 20, -96); k.lineTo(s * 18, -116); k.lineTo(s * 5, -106); k.closePath(); }); stroke(c, p, INK(S), 2.2); fill(c, p, at(S('snow'), s < 0 ? 4.6 : 3.4)); }); };
    const FACE = [null, { eye: 'dot', m: 'smile', n: 'carrot', hat: hatPot }, { eye: 'dot', m: 'open', n: 'carrot', hat: (c, S) => hatKnit(c, S, 'red', 'canvas') }, { eye: 'sleep', m: 'line', n: 'twig', hat: bucket }, { eye: 'wide', m: 'o', n: 'carrot', hat: leafCrown, tilt: .16 }, { eye: 'glass', m: 'line', n: 'stone', hat: book }, { eye: 'dot', m: 'cat', n: 'stone', hat: ear }, { eye: 'dot', m: 'small', n: 'stone', hat: 0, round: 1 }], SC = [null, 'red', 'teal', 'ochre', 'violet', 'navy', 'orange', null];
    const draw = (c, G, o) => {
      const S = E.skin(o), n = min(7, max(1, G.seed || 1)), f = FACE[n], s = S('snow'), R = rng(n, 88), cold = !S.has('melt'), coal = S.plain ? at(S('coal'), 1) : '#2b2234', w = S('bark'), ink = S.line('wood'), hop = S.has('jump'); if (!cold) pool(c, S, R, 54, 3); else E.ground(c, S, 84, 0, 0, 7); void hop;
      const ball = (x, y, rx, ry) => { const q = V.arc(x, y, rx, ry, 0, TAU, 14).slice(0, 14).map(([a, b]) => [a + R.pm(rx * .03), b + R.pm(ry * .03)]); W.heap(c, S, R, q, { lumps: 5 }); }; const sq = cold ? 1 : .84, B0 = [0, -29 * sq, cold ? 40 : 46, 30 * sq], H0 = [0, f.round ? -64 : cold ? -80 : -64, f.round ? 22 : 27, f.round ? 21 : cold ? 25 : 21];
      // うでの枝
      if (!f.round) [[-1, n % 2 ? -.5 : .3], [1, n % 3 ? .2 : -.7]].forEach(([d, a]) => { const y = -44 * sq, q = [[d * 32, y], [d * 46, y - 10 + a * 12], [d * 54, y - 14 + a * 26]]; line(c, q, ink, 5, true); line(c, q, at(w, 3), 2.6, true); [[-.5, 8], [.4, 7]].forEach(([b, l]) => { const e = q[2], z = [[e[0] - d * 3, e[1] + 1], [e[0] + d * l, e[1] - 6 + b * 14]]; line(c, z, ink, 3.6); line(c, z, at(w, 3.4), 1.6); }); });
      ball(...B0); c.save(); c.translate(H0[0], H0[1]); c.rotate(f.tilt || 0); c.translate(-H0[0], -H0[1]); ball(...H0);
      if (SC[n]) { const m = S(SC[n]), y = H0[1] + H0[3] - 1, q = [[-24, y - 4], [0, y + 4], [24, y - 4]]; line(c, q, S.ink('cloth'), 12, true); line(c, q, at(m, 2.8), 8.6, true); const e = [[14, y + 1], [18, y + 12], [15, y + 25]]; line(c, e, S.ink('cloth'), 11, true); line(c, e, at(m, 3.2), 7.6, true); if (S.lod) { [-16, -6, 5].forEach(x => line(c, [[x, y - 3 + (1 - abs(x) / 20) * 5], [x + 2, y + 4 + (1 - abs(x) / 20) * 5]], alpha(at(m, 4.8), .8), 2)); [11, 15, 19].forEach(x => line(c, [[x, y + 24], [x, y + 30]], at(m, 3.4), 1.6)); } }
      const Y = H0[1] - 2, g = f.round ? 7 : 10; [-1, 1].forEach(d => { const x = d * g; if (f.eye === 'sleep') return line(c, V.arc(x, Y - 2, 5, 3.4, .2, PI - .2), coal, 2.6, true); el(c, x, Y, f.eye === 'wide' ? 4.6 : 3.6, f.eye === 'wide' ? 5 : 3.8, coal); if (S.lod) el(c, x - 1, Y - 1.4, 1.2, 1.2, alpha('#ffffff', .85)); if (f.eye === 'glass') { el(c, x, Y, 7.6, 7.2, null, at(S('brass'), 2.6), 1.9); if (d < 0) line(c, [[-3, Y], [3, Y]], at(S('brass'), 2.6), 1.9); } });
      const N = Y + 7; if (f.n === 'carrot') { const p = pathOf(k => { k.moveTo(-3, N - 4); k.quadraticCurveTo(12, N - 4, 24, N + 2); k.quadraticCurveTo(10, N + 5, -3, N + 3.6); k.closePath(); }); stroke(c, p, S.line('wood'), 2); fill(c, p, lin(c, 0, N - 4, 0, N + 4, at(S('orange'), 4), at(S('orange'), 2))); } else if (f.n === 'twig') { line(c, [[0, N], [15, N - 2]], ink, 4); line(c, [[0, N], [15, N - 2]], at(w, 3), 2); } else el(c, 0, N, 3, 2.6, at(S('stone'), 2.4), S.line('stone'), 1.1);
      const K = Y + (f.round ? 12 : 14); if (f.m === 'smile') V.arc(0, K - 6, 11, 8, .35, PI - .35).filter((_, i) => i % 2 < 2).forEach(([x, y]) => el(c, x, y, 1.6, 1.6, coal)); else if (f.m === 'open') fill(c, B.path(`M-7 ${K - 1}Q0 ${K + 2} 7 ${K - 1}Q6 ${K + 8} 0 ${K + 8}Q-6 ${K + 8} -7 ${K - 1}Z`), coal); else if (f.m === 'o') el(c, 0, K + 1, 2.8, 3.4, coal); else if (f.m === 'cat') line(c, [[-7, K - 1], [-3.5, K + 2], [0, K - 1], [3.5, K + 2], [7, K - 1]], coal, 2, true); else line(c, f.m === 'small' ? [[-4, K], [0, K + 1.4], [4, K]] : [[-6, K], [6, K]], coal, 2.2, true);
      if (f.hat && cold) f.hat(c, S); c.restore(); if (!cold && f.hat) { c.save(); c.translate(-46, 98); c.rotate(-.14); f.hat(c, S); c.restore(); }
      // ボタンと、七つ目の胸の字
      if (f.round) { if (S.lod) { W.glyph(c, 'ニ', -8.6, -40, 17, alpha(at(s, .5), .95), 3.4); W.glyph(c, 'ニ', -8, -38.8, 17, alpha('#ffffff', .9), 1.2); } } else [[0, -40], [1, -26]].forEach(([x, y]) => { el(c, x, y * sq, 3, 3, n === 1 ? at(S('blue'), 3) : coal, n === 1 ? S.ink('cloth') : 0, 1); });
    };
    const live = (c, G, o) => { const S = E.skin(o); if (S.plain) return; if (S.has('melt')) return falling(c, o, [[-20, -44, 0, .1], [24, -40, 0, .6]]); V.twinkle(c, [[-22, -36, 5], [16, -78, 5]], o.t, o.calm); };
    W.SEED.snowman = (id, o) => o.look === 'round' ? 7 : id === 'vsnow' ? 4 : +String(id).slice(-1) || 1;
    W.add({ id: 'snowman', name: '雪だるま', size: [88, 122], seeds: [1, 2, 3, 4, 5, 6, 7], box: { x0: -80, x1: 76, y0: -140, y1: 16 }, draw, live, anchors: () => ({ head: [0, -80], center: [0, -40] }), states: { cold: 'どれも、顔が ちがう', melt: '少し やせた' }, still: 'cold', face: [0, -30, { k: .001, gap: 1 }] }, { mat: false, hit: 'center', skins: W.COLD, why: '子どもの背の半分', touch: [W.touch('頭', [0, -100], [.38, .48], 'なでる')] });
  }

  // ---- 広場の 雪の山 ---- 雪像くらべ。大きさは共通の倍率。言葉のあとは、少しずつ 作品らしく なる
  {
    const Q = [[-92, 0], [-84, -34], [-66, -62], [-40, -92], [-8, -108], [28, -102], [56, -78], [78, -44], [94, 0], [40, 8], [-40, 8]];
    // 石に刻んだ雪像。細く削り残した角が光を拾い、下段の影が台座につながる。
    function carved(c,S,R,rock) {
      const dark=rock?'#2a314e':'#32578a', base=rock?'#525b7b':'#568cc2';
      const mid=rock?'#8795ad':'#a6cde9', bright=rock?'#c6ced9':'#e4f6ff', hi=rock?'#e1e4eb':'#ffffff';
      const outline=B.path('M-91-4L-86-23L-78-30L-79-39L-66-62L-51-71L-50-77L-32-98L-7-108L14-112L24-107L28-102L34-103L53-88L63-74L66-55L78-47L83-28L80-24L89-12L90 0L43 7L-36 7L-88 2Z');
      stroke(c,outline,dark,S.lw*1.3); fill(c,outline,lin(c,-30,-106,26,9,hi,bright,mid,base));
      clip(c,outline,()=>{
        const planes=[
          ['M-96 3L-69-65L-48-70L-43-48L-56-19L-54 12Z',mid,base],
          ['M-67-67L-28-111L-16-86L-46-53L-52-72Z',hi,bright],
          ['M-33-99L17-119L38-87L10-82L-16-86Z',bright,hi],
          ['M-99 1L-43-11L6-7L100-24L97 11H-96Z',base,dark],
          ['M8-122L68-95L78-52L52-50L31-79Z',mid,base],
          ['M45-52L72-76L92-38L106-7L52-13Z',base,dark],
          ['M-49-48L-24-76L28-80L47-54L41-19L19-14H-38Z',bright,mid],
          ['M39-20L48-55L60-42L50-23Z',mid,base]
        ];
        for(const [d,a,b] of planes)fill(c,B.path(d),lin(c,-6,-91,9,-8,a,b));
        stroke(c,outline,alpha(hi,.83),5);
        for(const q of [[[-88,-7],[-64,-47],[-47,-53]], [[-50,-51],[-26,-79],[7,-82]], [[-7,-105],[13,-109],[23,-104]], [[-86,-1],[-55,-6],[-16,-7]], [[50,-75],[63,-59],[78,-45]]]) {
          line(c,q,alpha(base,.8),3); line(c,q.map(([x,y])=>[x,y+1.5]),hi,1.3);
        }
        if(S.lod) {
          V.grain(c,R,{x0:-92,x1:90,y0:-111,y1:6},320,[alpha(hi,.55),alpha(dark,.29)],1.5);
          for(const [x,y,k] of [[-57,-42,4],[-66,-31,3],[-45,-66,4],[58,-49,2],[16,-94,3],[-8,-101,4],[4,-27,3],[-36,-22,2]]) {
            for(let i=0;i<k;i++){
              const dx=x+i*4,dy=y+i*1.6;
              line(c,[[dx,dy],[dx-3,dy+5]],alpha(dark,.57),1.8);
              line(c,[[dx+1.3,dy+.8],[dx-1.5,dy+5]],alpha(hi,.76),1.2);
            }
          }
        }
        if(rock){
          M.crack(c,R,51,-88,29,-68,1.7,S('stone'));
          M.crack(c,R,-73,-29,-37,-8,2,S('stone'));
        }
      });
      if(rock)for(const [x,y] of [[-91,4],[-79,9],[49,10],[97,3]]) {
        fill(c,shape([[x-6,y],[x-2,y-5],[x+3,y-3],[x+6,y+1],[x,y+2]]),base);
        line(c,[[x-5,y],[x-2,y-4],[x+3,y-3]],bright,1.6);
      }
    }
    // 『まぶしい おじさん』。丸い鼻と両端が跳ねた口ひげを浮き彫りにする。
    function gentleman(c) {
      c.save(); c.translate(-3,-52);
      for(const d of [-1,1]){
        c.save(); c.scale(d,1);
        const brow=B.path('M8-14Q14-29 28-24L35-19Q19-23 12-11Z');
        stroke(c,brow,'#414569',2.4);fill(c,brow,'#fcf3db');
        const smile=B.path('M10-3Q18-17 28-6');
        stroke(c,smile,'#464566',3.1);
        const whiskers=B.path('M-3 7Q5-1 16 5Q33 15 39 2Q43 19 29 22Q8 25-3 12Z');
        stroke(c,whiskers,'#3b4261',2.7);
        fill(c,whiskers,lin(c,0,2,0,22,'#fff9dd','#c8cee0','#7e88af'));
        line(c,[[7,11],[22,18],[31,16]],'#fef3cf',1.7,true);
        c.restore();
      }
      el(c,0,4,11,9,lin(c,-5,-6,4,13,'#fffcdb','#e6b178','#b47666'),'#4e3d5c',2);
      el(c,-3,0,3.5,2,'#ffffff');
      c.restore();
    }
    const draw = (c, G, o) => {
      const S = E.skin(o), R = rng(13, 190), s = S('snow'), cold = !S.has('melt');
      const y = cold ? 1 : .62;
      if (!cold) pool(c, S, R, 98, 4); else E.ground(c, S, 188, 0, 0, 10);
      if (S.stone || S.has('hard')) carved(c,S,R,S.stone);
      else { W.heap(c, S, R, Q.map(([x, b]) => [x * (cold ? 1 : 1.04), b > 0 ? b : b * y]), { lumps: 18 }); if (S.lod && cold) { [[-52, -52, 28], [-8, -84, 34], [34, -58, 30], [-20, -30, 40], [54, -26, 26]].forEach(([a, b, l]) => { line(c, [[a - l * .5, b + 6], [a, b], [a + l * .5, b + 2]], alpha(at(s, 1.2), .5), 2, true); line(c, [[a - l * .5, b + 8], [a, b + 2], [a + l * .5, b + 4]], alpha('#ffffff', .9), 1.5, true); }); } }
      if (S.has('bloom') && S.lod) [[-52, -58 * y, 8], [-14, -96 * y, 9], [30, -84 * y, 8], [58, -42 * y, 7], [-28, -34 * y, 8], [14, -46 * y, 9], [-70, -20 * y, 6]].forEach(([x, b, r], i) => { [.5, PI - .5, 1.7].forEach(d => B.leafy(c, S, x, b + 1, d, r * 2, .42, 1, S('leaf'), 3, { ink: .6 })); A.flower(c, x, b, r, ['white', 'sky'][i % 2], i, 1, S.lod, S.line('leaf')); });
      if(S.stone && S.has('aglow')) {
        // 石の角と木札には暖色をかぶせず、彫り込んだ中央から光らせる。
        const halo=c.createRadialGradient(-2,-51,9,-2,-51,53);
        halo.addColorStop(0,'#fffdd3');halo.addColorStop(.55,'#fff6b88c');halo.addColorStop(1,'#ffdc7800');
        el(c,-2,-51,53,53,halo);
        for(const [x,y,r] of [[-36,-72,6],[14,-82,4],[36,-63,7],[-42,-35,4]])fill(c,E.starPath(x,y,r,4,.27),'#fffdce');
      }
      if (S.has('aglow') && S.mag>1 && !S.up && !S.has('awake')) {
        c.save(); c.scale(1,y); gentleman(c); c.restore();
      }
      if (S.stone && S.has('aglow') && S.mag<=1 && !S.up && !S.has('awake') && !S.has('bloom')) {
        // 『ほうせき、たべられません』。彫りこんだ面の内側から一個の結晶がのぞく。
        const facet=shape([[-18,-55],[-9,-68],[8,-72],[21,-58],[16,-37],[-4,-26],[-17,-40]]);
        stroke(c,facet,'#312639',4);
        fill(c,facet,lin(c,-13,-68,13,-34,'#78ecfe','#3386ac','#33234d'));
        fill(c,shape([[-18,-55],[8,-72],[0,-51]]),'#c3faff');
        fill(c,shape([[0,-51],[21,-58],[16,-37]]),'#225177');
        line(c,[[-18,-55],[0,-51],[16,-37]],'#ecffff',1.3);
        line(c,[[-4,-26],[0,-51],[8,-72]],'#dcfeff',1.3);
        fill(c,E.starPath(-7,-60,7,4,.23),'#ffffff');
      }
      // 雪の山に立てた木札は作品に含まれない。石化後も木の色と木目を残す。
      const wood=E.skin({...o,state:'normal'}),w=wood('oak'),ink=wood.line('wood');
      if (S.lod&&!S.stone) W.crumbs(c, S, R, [[-100, 8, 6], [104, 6, 6], [82, 13, 4], [-78, 14, 4]]);
      line(c, [[74, 8], [74, -24]], ink, 5.4); line(c, [[74, 7], [74, -24]], at(w, 3), 3); const f = quad([[52, -44], [98, -47], [98, -22], [52, -20]]); if (S.lw) stroke(c, M.rim(f), ink, S.lw * .9); plank(c, f, w, R, { v: 3.9, lod: S.lod, knot: .2 }); if (S.lod) { W.scrawl(c, R, 58, -36, 32, alpha(at(w, .3), .9), 1.5, 4); W.scrawl(c, R, 60, -27, 22, alpha(at(w, .3), .7), 1.2, 3); }
    };
    const live = (c, G, o) => { const S = E.skin(o); if (S.plain) return; if (S.has('melt')) return falling(c, o, [[-50, -40, 2, .1], [0, -60, 4, .4], [50, -36, 2, .8]]); V.twinkle(c, [[-50, -60, 7], [6, -84, 8], [48, -42, 6], [-20, -24, 6]], o.t, o.calm); };
    W.add({ id: 'snowwork', name: '広場の 雪の山', size: [190, 130], box: { x0: -116, x1: 116, y0: -126, y1: 22 }, draw, live, anchors: () => ({ center: [0, -56] }), face: [-4, -58, { k: 1.3, gap: 18, mouth: 15 }], states: { cold: 'これから、作品になる', hard: 'かたく しまった', bloom: '花が さいた', melt: 'とけて ひくくなった' }, still: 'cold' },
      { mat: false, hit: 'center', skins: W.COLD, rock: true, litStone:true, take: [['hard', s => s.hard, []], ['bloom', s => s.plant, ['plant']]], why: 'はじめは子どもの背の半分。大きさ4で大人をこえる' });
  }

  // ---- だれも すわらない席 ---- いすと、皿と、灯りが一つ
  {
    const FL = [27, -86];
    const draw = (c, G, o) => {
      const S = E.skin(o), w = S('umber'), cl = S('white'), t = S('red'), ink = S.line('wood'), R = rng(3, 128); E.ground(c, S, 126, 0, 0, 8);
      // いす。まっすぐ、卓に向けてある
      [[-46, -52, -46, -126], [-8, -52, -8, -126]].forEach(([x0, y0, x1, y1], i) => E.tube(c, [[x0, y0, 3.6], [x1, y1, 3.4]], w, S, { ink, v: 3.2 - i * .6 })); [-116, -98, -80].forEach((y, i) => { const p = B.path(`M-46 ${y - 6}Q-27 ${y - 11} -8 ${y - 6}V${y + 5}Q-27 ${y} -46 ${y + 5}Z`); if (S.lw) stroke(c, p, ink, S.lw * .9); fill(c, p, lin(c, -46, y - 8, -8, y + 5, at(w, 4.2), at(w, 2.4))); void i; }); [-46, -8].forEach(x => el(c, x, -128, 4, 4, at(w, 3.8), ink, 1.5)); E.tube(c, [[-46, -52, 3.4], [-48, 0, 3]], w, S, { ink, v: 2.4 });
      // 小さな卓と、白い掛け布
      [-30, 46].forEach(x => E.tube(c, [[x, -40, 4], [x + (x > 0 ? 3 : -3), 0, 3.4]], w, S, { ink, v: x > 0 ? 2 : 2.8 })); const top = [[-36, -72], [52, -72], [62, -56], [-46, -56]], cloth = B.path('M-36 -72L52 -72L62 -56C64 -44 60 -34 62 -24C52 -30 46 -22 36 -26C24 -30 18 -20 6 -25C-6 -29 -12 -21 -24 -25C-34 -29 -40 -22 -47 -26C-44 -38 -48 -46 -46 -56Z'); if (S.lw) stroke(c, cloth, S.ink('cloth'), S.lw); fill(c, cloth, lin(c, -40, -56, 60, -24, at(cl, 4.2), at(cl, 3), at(cl, 2.2))); fill(c, shape(top), lin(c, -40, -72, 50, -56, at(cl, 5), at(cl, 4.2))); if (S.lod) { [[-28, -52], [-6, -50], [18, -52], [40, -50]].forEach(([x, y]) => { line(c, [[x, y], [x - 2, y + 12], [x + 1, y + 24]], alpha(at(cl, 1), .4), 2.2, true); }); line(c, [[-46, -56], [62, -56]], alpha('#ffffff', .8), 1.4); line(c, [[-46, -34], [-24, -32], [6, -32], [36, -33], [61, -32]], alpha(at(t, 3), .9), 3, true); E.stitch(c, [[-46, -38], [-24, -36], [6, -36], [36, -37], [61, -36]], alpha(at(t, 3), .9), 1.1, 2.4, 2.4); }
      // 皿・さじ・小さな丸パン。手をつけた跡はない
      const p = S('china'); el(c, -6, -63.4, 21, 6.4, alpha('#3b2a4a', .25)); el(c, -7, -65, 21, 6.2, lin(c, -26, -70, 14, -60, at(p, 5), at(p, 3)), S.lw ? S.line('china') : 0, S.lw * .7); el(c, -7, -65.4, 14, 3.9, at(p, 3.9)); if (S.lod) el(c, -7, -65, 18, 5, null, alpha(at(S('blue'), 3), .85), 1.1); const bun = B.path('M-17 -66C-18 -75 -12 -78 -6 -78C0 -78 6 -74 4 -66C-2 -63 -12 -63 -17 -66Z'); if (S.lw) stroke(c, bun, S.line('crust'), S.lw * .8); fill(c, bun, E.puff(c, -7, -71, 12, 8, S('crust'), 3.2)); if (S.lod) { line(c, [[-12, -75], [-6, -73], [0, -75.4]], alpha(at(S('crust'), 5), .8), 1.3, true); line(c, [[20, -62], [34, -60]], at(S('silver'), 3.6), 2, true); el(c, 18, -62.4, 3.6, 1.9, at(S('silver'), 4.4), S.line('metal'), .8); }
      // 灯り
      const [x, y] = FL, wx = S('wax'), b = S('brass'); el(c, x, -66, 11, 3.6, lin(c, x - 10, 0, x + 10, 0, at(b, 4.6), at(b, 2)), S.line('metal'), 1.4); const ca = B.path(`M${x - 5} -66V${y + 6}Q${x} ${y + 3} ${x + 5} ${y + 6}V-66Q${x} -63.6 ${x - 5} -66Z`); if (S.lw) stroke(c, ca, S.line('paper'), S.lw * .8); fill(c, ca, lin(c, x - 5, 0, x + 5, 0, at(wx, 4.6), at(wx, 3))); line(c, [[x, y + 5], [x, y]], '#2b2234', 1.6);
    };
    const live = (c, G, o) => { const S = E.skin(o); if (S.plain || S.ice || S.has('out')) return; const k = S.has('bright') ? 1.5 : 1; W.halo(c, FL[0], FL[1] - 8, 40 * k, '#ffd27a', .5); V.flame(c, FL[0], FL[1] + 2, 9 * k, 20 * k, o.t, 2, { ink: .5, calm: o.calm }); };
    W.add({ id: 'feastseat', name: 'だれも すわらない席', size: [128, 128], box: { x0: -72, x1: 76, y0: -138, y1: 14 }, draw, live, lights: (G, o) => { const s = W.words(o.state); return s.has('ice') || s.has('out') || s.has('stone') ? [] : [{ x: FL[0], y: FL[1] - 8, r: s.has('bright') ? 150 : 96, col: '#ffcf7a', al: .5, pool: 120 }]; }, anchors: () => ({ light: FL, seat: [-27, -60], center: [0, -66] }), face: [8, -44, { k: .8, gap: 11, mouth: 10 }], states: { normal: '灯りが 一つ', bright: '灯りが 大きくなった', out: '灯りが 消えている' } },
      { mat: 'wood', ice: [[-46, 2, 11, -.3], [50, 3, 9, .3]], glint: [[-24, -48, 12]], foot: 58, hit: 'center', take: [['out', s => s.wet && !s.fire, []], ['bright', s => s.light, []]], why: '大人の席 一人ぶん' });
  }

  // ---- 氷の柱 ---- 半分だけ凍った滝。奥に字。光をあてると、うらの ぬぐったあとが すける
  {
    const LET = [-8, -150], COLS = [[-46, 24, 8, .1], [-22, 32, 0, .35], [6, 34, 3, .6], [32, 28, -4, .8], [52, 18, 6, .95]];
    const draw = (c, G, o) => {
      const S = E.skin(o), k = S('ice'), t = S('stone'), R = rng(21, 132), cold = !S.has('melt'), ci = S.plain ? S.line('stone') : '#2d6794'; E.ground(c, S, 140, 0, 0, 10); const rk = [[-74, 4, 34, 22], [-40, 8, 30, 16], [44, 8, 34, 18], [74, 4, 28, 20]]; const rocks = l => l.forEach(([x, y, w, h], i) => { const q = V.shore([[x - w * .5, y], [x - w * .44, y - h * .7], [x - w * .1, y - h], [x + w * .34, y - h * .8], [x + w * .5, y]], R, 1.6), p = V.closed(q); if (S.lw) stroke(c, p, S.line('stone'), S.lw); fill(c, p, lin(c, x - w * .4, y - h, x + w * .4, y, at(t, 4), at(t, 1.6))); if (S.lod && !S.plain) W.snow(c, S, R, [[x - w * .4, y - h * .7], [x - w * .1, y - h], [x + w * .34, y - h * .8]], 4.4, { hang: .5 }); void i; }); rocks(rk.slice(0, 1).concat(rk.slice(3)));
      if (!cold) { const p = B.path('M-50 -276C-54 -180 -48 -80 -58 -4C-20 6 30 6 60 -4C52 -90 56 -190 50 -276Z'); fill(c, p, S.plain ? at(k, 3) : lin(c, -54, 0, 54, 0, alpha('#8fd3f2', .8), alpha('#d8f3ff', .9), alpha('#5bb0de', .8))); clip(c, p, () => { for (let i = 0; i < 13; i++) { const x = -48 + i * 8; line(c, [[x, -276], [x + R.pm(3), -140], [x + R.pm(4), 0]], alpha(i % 3 ? '#ffffff' : '#3b8fc6', i % 3 ? .55 : .4), R.in(1.4, 3.4), true); } }); }
      else {
        const out = B.path('M-60 -276C-66 -210 -58 -150 -64 -84C-70 -44 -66 -14 -70 2C-30 14 34 14 72 2C66 -20 70 -56 64 -92C58 -150 66 -214 60 -276Z'); if (S.lw) stroke(c, out, ci, S.lw * 1.2); fill(c, out, lin(c, -64, 0, 66, 0, [0, at(k, 3.6)], [.35, at(k, 2.5)], [.7, at(k, 1.9)], [1, at(k, 1.1)])); clip(c, out, () => {
          if (S.lod) { const dk = S.plain ? at(k, .9) : '#1c5a98'; c.save(); c.translate(-6, -150); c.scale(1, 1.5); const g = c.createRadialGradient(0, 0, 6, 0, 0, 48); g.addColorStop(0, alpha(dk, .82)); g.addColorStop(.5, alpha(dk, .5)); g.addColorStop(1, alpha(dk, 0)); c.fillStyle = g; c.fillRect(-50, -50, 100, 100); c.restore(); } // ぬぐったあと（うら側）。てのひら三つぶんの、なめらかな丸
          if (S.has('icelight') && !S.plain) { const g = c.createRadialGradient(-2, -150, 4, -2, -150, 150); g.addColorStop(0, '#fffbe0'); g.addColorStop(.35, alpha('#fff0ae', .8)); g.addColorStop(1, alpha('#bfe9ff', .1)); c.fillStyle = g; c.fillRect(-80, -280, 160, 290); const s = V.closed(V.shore(V.arc(28, -96, 21, 26, 0, TAU, 12).slice(0, 12), rng(5, 5), 2.4)); fill(c, s, alpha('#ffffff', .75)); [0, 1, 2].forEach(i => line(c, V.arc(28, -96 + i * 3, 15 - i * 3, 18 - i * 4, -2.6, -.4), alpha('#6fb6e2', .75), 2.2, true)); }
          W.mira(c, ...LET, 46, S.plain ? [[at(k, 4.8), 1]] : [[alpha('#123c74', .8), 1.9, .5], [S.has('icelight') ? '#d99a2c' : '#e6f8ff', 1]], 2.2);
          // 手前の、すきとおった氷の柱。字の前だけ うすい
          COLS.forEach(([x, w, d, u], i) => { const p = B.path(`M${x - w * .5} -280C${x - w * .62} -200 ${x - w * .3 + d} -120 ${x - w * .55} ${-16 + d}Q${x} ${16 + d} ${x + w * .5} ${-14 + d}C${x + w * .4} -110 ${x + w * .6 + d} -200 ${x + w * .5} -280Z`), a = i === 1 || i === 2 ? .3 : .72; fill(c, p, lin(c, x - w * .5, 0, x + w * .5, 0, [0, alpha(at(k, 4.9), a)], [.3, alpha(at(k, 3.6), a * .7)], [1, alpha(at(k, 1.6 + (1 - u)), a)])); if (S.lod) { line(c, [[x - w * .3, -274], [x - w * .34, -190], [x - w * .2 + d, -100], [x - w * .32, -26]], alpha('#ffffff', a + .2), 2.6, true); stroke(c, p, alpha(ci, .35), 1.1); } }); if (S.lod && !S.plain) V.fissure(c, R, { x0: -56, x1: 58, y0: -80, y1: -10 }, FROST, 3);
        });
        if (S.lod && !S.plain) { V.drips(c, [[-58, -200, 34, 4], [58, -180, 42, 4.4], [-62, -90, 26, 3.6], [62, -84, 30, 4], [-50, -262, 26, 3.6]]); if (!S.plain) { A.frost.crystal(c, -58, 5, 17, -.25, 4); A.frost.crystal(c, 56, 6, 15, .28, 6); } } }
      rocks(rk.slice(1, 3)); if (!cold && !S.plain) W.snow(c, S, R, [[-60, -274], [-20, -279], [24, -278], [58, -273]], 6); if (cold && !S.plain) { W.snow(c, S, R, [[-62, -274], [-20, -280], [24, -279], [62, -273]], 9); W.crumbs(c, S, R, [[-8, 12, 5], [12, 14, 3.6]]); }
    };
    // すきまを、細い水が まだ一すじ
    const live = (c, G, o) => { const S = E.skin(o); if (S.plain) return; const t = o.calm ? 1 : o.t; if (S.has('melt')) { for (let i = 0; i < 9; i++) { const u = (t * .9 + i * .23) % 1, x = -44 + i * 11; line(c, [[x, lerp(-274, -30, u * u)], [x, lerp(-274, -30, u * u) + 34]], alpha('#ffffff', .8 * (1 - u * .4)), 2.6); } for (let i = 0; i < 4; i++) V.puff(c, -44 + i * 30, -6 - 5 * sin(t * 2 + i), 11, .4); return; } line(c, [[44, -270], [45, -140], [43, -6]], alpha('#e9fbff', .7), 2.4, true); for (let i = 0; i < 3; i++) { const u = (t * .8 + i / 3) % 1; V.drop(c, 44, lerp(-268, -8, u * u), 2.6); } V.twinkle(c, [[-40, -220, 8], [...LET, 11], [40, -120, 7], [-46, -40, 7]], o.t, o.calm); };
    W.add({ id: 'icefall', name: '氷の柱', size: [132, 280], box: { x0: -98, x1: 98, y0: -296, y1: 22 }, draw, live, anchors: () => ({ letter: LET, center: [0, -130] }), face: [0, -60, { k: 1.3, gap: 18 }], states: { cold: '奥に、ミラの字', icelight: '光が すけて、うらの ぬぐったあとが見える', melt: 'また 流れだした' }, still: 'cold' },
      { mat: false, hit: 'center', skins: W.COLD, take: [['icelight', s => s.light && s.ice, []]], why: '大人の背より少し高い氷', touch: [W.touch('氷の面', [0, -140], [.5, .62], '手のひらで ふれる')] });
  }
  W.group('冬だけのもの', '春には、なくなる', ['snowdoor', 'frostpane', 'laundry', 'bonebox', 'icefountain', 'snowheap', 'snowman', 'snowwork', 'feastseat', 'icefall']);
})(ObjectArt);
/* うつりもの。そこに ない物が、氷や窓に うつっている。番号1 星（噴水の氷）、2 本（書庫の窓）、3 風見どり（池の氷）、4 パンのかご（パン屋の窓）。
   うつっているあいだだけ描く。ノン・ミラで あらわすと、進行側が手わたして消す（五つ目の小舟は lake.js） */
(A => {
  'use strict';
  const { rng, alpha, pathOf, fill, stroke, clip, TAU } = A, M = A.matter, E = A.soft, B = A.brush, W = A.tower, V = A.vivid, { at, line, lin, el, shape } = M, { sin, cos, PI } = Math;
  const D = [0,
    (c, S) => { const g = S('silver'), p = E.starPath(0, -31, 25, 5, .46), i = S.line('metal'); if (S.lw) stroke(c, p, i, S.lw * 1.3); fill(c, p, lin(c, -18, -54, 16, -10, at(g, 5), at(g, 3.6), at(g, 2))); if (S.lod) for (let n = 0; n < 5; n++) { const a = -PI / 2 + n * TAU / 5; line(c, [[0, -31], [cos(a) * 24, -31 + sin(a) * 24]], alpha(at(g, 1.2), .7), 1.2); c.fillStyle = alpha(n % 2 ? '#ffffff' : at(g, 1.6), .4); c.beginPath(); c.moveTo(0, -31); c.lineTo(cos(a) * 24, -31 + sin(a) * 24); c.lineTo(cos(a + .628) * 11.5, -31 + sin(a + .628) * 11.5); c.fill(); } },
    (c, S) => { const t = S('wine'), p = S('paper'), i = S.line('paper'), y = -10; const cv = shape([[-32, y - 36], [-1, y - 30], [31, y - 36], [33, y], [0, y + 5], [-34, y]]); if (S.lw) stroke(c, cv, i, S.lw * 1.2); fill(c, cv, at(t, 2.6)); [-1, 1].forEach(s => { const q = pathOf(k => { k.moveTo(0, y - 31); k.quadraticCurveTo(s * 14, y - 43, s * 29, y - 37); k.lineTo(s * 30, y - 4); k.quadraticCurveTo(s * 14, y - 9, 0, y + 1); k.closePath(); }); fill(c, q, lin(c, 0, y - 36, s * 29, y, at(p, s < 0 ? 4.8 : 4.9), at(p, 3.6))); if (S.lod) { stroke(c, q, alpha(i, .7), 1); for (let n = 0; n < 5; n++) line(c, [[s * 5, y - 27 + n * 5], [s * 15, y - 31 + n * 5], [s * 25, y - 29 + n * 5]], alpha(at(p, .8), .7), 1, true); } }); if (S.lod) { /* 挿絵。丸い卓と、七つの点 */ el(c, 15, y - 18, 7, 3, at(p, 3.6), alpha(at(t, 1), .8), .9); for (let n = 0; n < 7; n++) el(c, 15 + cos(n * TAU / 7) * 10, y - 18 + sin(n * TAU / 7) * 5.4, 1.1, 1.1, at(t, 1.6)); line(c, [[3, y - 28], [5, y - 12], [2, y + 4]], at(S('red'), 3), 2.2, true); } },
    (c, S) => { const g = S('iron'), i = S.line('metal'), k = [at(g, 4.4), at(g, 2.4), at(g, 1.2)], bar = (q, w) => { line(c, q, i, w + 2.6); line(c, q, at(g, 3.2), w); }; bar([[0, -34], [0, -2]], 3); bar([[-28, -14], [28, -14]], 2.6); fill(c, shape([[28, -20], [38, -14], [28, -8]]), i); fill(c, shape([[29.6, -17.4], [35, -14], [29.6, -10.6]]), at(g, 3.6)); fill(c, shape([[-36, -20], [-26, -14], [-36, -8]]), i); const tail = [['M-12 -34C-22 -44 -30 -58 -44 -58C-38 -50 -40 -44 -46 -40C-34 -40 -26 -34 -14 -28Z', 1], ['M-10 -36C-14 -50 -20 -66 -34 -70C-30 -60 -30 -52 -36 -48C-24 -48 -18 -40 -8 -32Z', 0]]; tail.forEach(([d, n]) => { const q = B.path(d); stroke(c, q, i, S.lw * 1.2); fill(c, q, lin(c, -40, -66, -8, -30, k[n], k[n + 1])); }); // 尾羽
      const comb = B.path('M12 -62C10 -72 16 -74 18 -68C20 -76 26 -74 25 -66C30 -70 33 -64 27 -59Z'); stroke(c, comb, i, S.lw * 1.2); fill(c, comb, at(S('red'), 1.8)); const p = B.path('M-14 -30C-18 -40 -10 -44 0 -42C8 -42 9 -50 11 -58C13 -66 26 -67 29 -58L39 -54L29 -50C29 -40 26 -28 14 -23C4 -19 -10 -22 -14 -30Z'); stroke(c, p, i, S.lw * 1.2); fill(c, p, lin(c, -10, -62, 24, -22, ...k)); const wt = B.path('M28 -50C32 -48 31 -41 27 -42C24 -43 25 -48 28 -50Z'); stroke(c, wt, i, S.lw * .8); fill(c, wt, at(S('red'), 2)); if (S.lod) { el(c, 21, -57, 1.6, 1.8, i); line(c, [[-6, -34], [4, -30], [13, -35]], alpha(i, .8), 1.5, true); line(c, [[-3, -29], [5, -26], [11, -29]], alpha(i, .7), 1.3, true); line(c, [[13, -57], [11, -46], [6, -40]], alpha(at(g, 5), .7), 1.2, true); el(c, -43, -57, 3.4, 3.4, '#ffffff', at(S('silver'), 2), .8); c.fillStyle = '#ffffff'; c.fill(E.starPath(-43, -57, 6, 4, .18)); } },
    (c, S) => { const w = S('wicker'), b = S('crust'), i = S.line('wood'); line(c, V.arc(0, -26, 27, 32, PI, TAU), i, 6.4, true); line(c, V.arc(0, -26, 27, 32, PI, TAU), at(w, 3), 3.8, true); [[-18, -30, 13, 8], [16, -31, 14, 8], [-2, -36, 14, 9], [-9, -27, 13, 7], [11, -26, 13, 7]].forEach(([x, y, a, h], n) => { const p = V.oval(x, y, a, h); if (S.lw) stroke(c, p, S.line('crust'), S.lw); fill(c, p, E.puff(c, x, y, a, h, b, 3 + n * .1)); if (S.lod) { line(c, [[x - 5, y - 4], [x, y - 1.6], [x + 5, y - 4.4]], alpha(at(b, 5), .85), 1.5, true); el(c, x - 3, y - 4.4, 3, 1, alpha('#ffffff', .5)); } }); const p = B.path('M-34 -24C-33 -12 -29 -4 -25 0C-10 4 10 4 25 0C29 -4 33 -12 34 -24C20 -18 -20 -18 -34 -24Z'); if (S.lw) stroke(c, p, i, S.lw * 1.1); fill(c, p, lin(c, -32, 0, 32, 0, at(w, 4), at(w, 1.8))); clip(c, p, () => { if (S.lod) for (let r = 0; r < 4; r++) for (let n = -6; n <= 6; n++) el(c, n * 6 + (r % 2 ? 3 : 0), -19 + r * 6, 3, 2.2, at(w, (n + r) & 1 ? 3.6 : 2.6), alpha(i, .4), .5); }); }];
  const draw = (c, G, o) => { const S = E.skin(o), n = G.seed || 1; if (S.has('real')) { E.ground(c, S, 56, 0, 0, 5); return D[n](c, S); }
    // まわりの氷や硝子を、うすい青の だ円で。ふちは とける
    const g = c.createRadialGradient(0, -33, 8, 0, -33, 44); g.addColorStop(0, alpha('#eafaff', .5)); g.addColorStop(.7, alpha('#9fd0f0', .28)); g.addColorStop(1, alpha('#9fd0f0', 0)); c.fillStyle = g; c.fillRect(-46, -80, 92, 94);
    c.save(); c.globalAlpha *= .8; if (n === 1 || n === 3) { c.translate(0, -66); c.scale(1, -1); } D[n](c, S); c.restore(); const e = V.oval(0, -33, 42, 40); clip(c, e, () => { c.globalCompositeOperation = 'source-atop'; c.fillStyle = lin(c, 0, -72, 0, 6, alpha('#a9dcf6', .18), alpha('#4a8ecb', .42)); c.fillRect(-46, -80, 92, 94); c.globalCompositeOperation = 'source-over'; }); if (S.lod) [[-22, -56, 22], [12, -62, 16], [-6, -14, 26], [24, -24, 14]].forEach(([x, y, l]) => V.glint(c, x, y, l, 1.2, '#ffffffb0')); };
  const live = (c, G, o) => { if (W.words(o.state).has('real')) return; const t = o.t || 0; V.ring(c, 0, -33, 44, o.calm ? .5 : t * .34 % 1, .82, .75, '#e6f8ff', 1.8); V.twinkle(c, [[-24, -52, 6], [20, -20, 6], [22, -54, 4]], t, o.calm); };
  const KEY = { star: 1, book: 2, cock: 3, bread: 4 }; W.SEED.reflection = (id, o) => KEY[o.mirage] || 1;
  W.add({ id: 'reflection', name: 'うつりもの', size: [74, 62], seeds: [1, 2, 3, 4], box: { x0: -50, x1: 50, y0: -84, y1: 16 }, draw, live, anchors: () => ({ center: [0, -33] }), states: { normal: '氷や窓に、うつっているだけ', real: 'あらわれた、本物' } },
    { mat: false, hit: 'center', skins: [], take: [['real', s => s.real || !s.mira, ['mira']]], why: '手のひらから、かかえる大きさ' });
  W.group('うつりもの', 'うつっているのに、どこにも ない物', ['reflection']);
  void rng;
})(ObjectArt);
