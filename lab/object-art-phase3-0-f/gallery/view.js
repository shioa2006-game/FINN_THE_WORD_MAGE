/* 展示の絵（Phase 3.0-F）。1600×900 の紙面に、表示条件 s だけから決まる絵を描く。
   見比べる絵は、足もと・大きさ・番号・明るさをそろえて、版だけを変える。 */
((A, H) => {
  'use strict';
  const P = H.pen, W = A.stage, { max, min, ceil, floor, round, hypot } = Math, V = A.view = {};
  const FONT = '"Yu Gothic UI","Hiragino Sans",Meiryo,sans-serif', INK = '#3a3450';
  V.LODS = { 2: 'High', 1: 'Standard', 0: 'Light' }; V.TIMES = { day: '昼', dusk: '夕方', night: '夜' }; V.BGS = { paper: '生成り', white: '白', grass: '草地', pave: '石畳', wood: '木の床', night: '夜の色' };
  const GROUND = { paper: '#f7f1e2', white: '#ffffff', grass: '#6f9a52', pave: '#a8a295', wood: '#9a6b48', night: '#2f3568' };
  V.KINDS = Object.keys(W.KINDS).filter(k => k !== 'tree');
  V.MATS = { all: 'すべて', stone: '石', plant: '植物', bark: '丸太', wood: '木', wicker: 'かご', paper: '紙・布', leather: '革', metal: '金属', clay: '陶器', glass: '硝子', bone: '骨' };
  V.PCT = { 100: '100%', 130: '130%', 145: '145%' };
  V.base = o => Object.assign({
    tab: 'all', ver: 'f', kind: 'chair', no: Object.fromEntries(V.KINDS.map(k => [k, 1])), first: 1, rock: 'step', mat: 'all', mix: 'list', melt: .5, group: 'house', pct: 145, by: 'pose', guide: true, place: 'town', time: 'night', lit: 'none', front: 'after', plan: 'both', cover: false,
    bg: 'paper', st: 'normal', small: 'auto', ring: false, crowd: false, trial: 'pot', how: 'reach', names: true, grey: false, lod: 2, task: 'town', n: 24, res: '1280×720', cache: true, z: 1, dx: 0, dy: 0, t: 0, still: true
  }, o && o.tab === 'lamp' ? { time: 'day' } : {}, o);

  // ---- 字と枠 ----
  const darkBg = s => ['night', 'grass', 'pave', 'wood'].includes(s.bg) && ['ice', 'small', 'state', 'rock', 'all', 'mix'].includes(s.tab);
  const text = (c, str, x, y, size = 20, col = INK, align = 'center', w = 600) => { c.fillStyle = col; c.font = `${w} ${size}px ${FONT}`; c.textAlign = align; c.textBaseline = 'middle'; c.fillText(str, x, y); };
  const label = (c, str, x, y, s, size = 16) => { if (!s.names) return; c.save(); c.font = `600 ${size}px ${FONT}`; const w = c.measureText(str).width + 18; P.rr(c, x - w / 2, y - size * .78, w, size * 1.56, 6, '#fffaeeea', '#cdb99299', 1); text(c, str, x, y + 1, size); c.restore(); };
  const plain = (c, s) => { c.fillStyle = GROUND[s.bg] || GROUND.paper; c.fillRect(0, 0, 1600, 900); };
  const poly = (c, q) => { c.beginPath(); q.forEach(([x, y], i) => i ? c.lineTo(x, y) : c.moveTo(x, y)); c.closePath(); };
  const rule = (c, x0, y0, x1, y1, col = '#cdb992aa', w = 1) => { c.strokeStyle = col; c.lineWidth = w; c.beginPath(); c.moveTo(x0, y0); c.lineTo(x1, y1); c.stroke(); };
  const wide = kind => W.dim({ kind })[0], tall = kind => W.dim({ kind })[1];
  // 枠 cw×ch に収まる倍率。大きさの変わる状態も、もとの大きさと同じ倍率で並べる
  const fitTo = (kind, sts, cw, ch) => min(...sts.map(st => { const f = W.flags(kind, st), g = W.GROW ** f.grown, k = kind === 'kite' ? 1.5 : 1.1; return min(cw / (wide(kind) * g * 1.2), ch / (tall(kind) * g * k + (f.s.up ? 74 * .5 : 0))); }));
  const cell = (s, kind, state, ver, x, y, m, o) => ({ kind, state, ver, x, y, m, k: 1, seed: s.no[kind], lift: .5, ...o });
  // 並べて描く。影 → 絵 → 照明（時刻のある画面だけ）
  function shelf(c, s, items) { items.forEach(({ x, y, m = 1, ...it }) => { c.save(); c.translate(x, y); c.scale(m, m); const q = { ...it, x: 0, y: 0, flat: true, still: s.still }; W.shadow(c, q, s.t + x); W.draw(c, q, s.t + x, { lod: s.lod }); c.restore(); }); }
  // 人物や道具を、本編と同じ倍率のまま並べる（縮尺の画面用）
  const vers = s => s.ver === 'both' ? ['prev', 'f'] : [s.ver];

  // ---- 重なりの見本 ---- 旗は本編の言葉の列から作る。[題, 種類, 言葉]
  V.MIX = [['焼けて、割れた岩', 'rock', 'ig sana-'], ['割れた岩が凍る', 'rock', 'sana- ak ig-'], ['割れてぬれた岩', 'rock', 'sana- ak'], ['咲いたまま凍った しげみ', 'bush', 'sil ak ig-'], ['焦げて凍った丸太', 'log', 'sil- ak ig-'], ['咲いて光る丸太', 'log', 'sil lumi'], ['咲いたまま凍った鉢植え', 'pot', 'sil ak ig-'], ['石になって割れた木箱', 'crate', 'tera sana-'], ['折れて凍った はしご', 'ladder', 'sana- ak ig-'], ['凍って浮く樽', 'barrel', 'ak ig- ruf'], ['光る本の山', 'bookpile', 'lumi'], ['破れてぬれた凧', 'kite', 'sana- ak']];
  const mixFlags = V.MIX.map(([, k, w]) => W.cast(k, w)); V.mixFlags = mixFlags;
  V.THAW = ['rock', 'bush', 'crate', 'book', 'teacup', 'chair'];

  // ---- 縮尺 ----
  V.GROUPS = { house: ['家具と箱', [['chair', 'fin'], ['crate', 'fin'], ['barrel', 'fin'], ['barrels', 'uncle']]], town: ['町の道具', [['well', 'fin'], ['pole', 'lamper'], ['cart', 'yorn'], ['signpost', 'tilda']]], hand: ['手に持つ物', [['book', 'nils'], ['teacup', 'hanne'], ['basket', 'tilda'], ['trunk', 'lotta'], ['candle', 'fin'], ['rlamp', 'hegel']]], school: ['学院の道具', [['ladder', 'fin'], ['broom', 'nils'], ['globe', 'morten'], ['bowl', 'lotta'], ['dict', 'hegel'], ['bookpile', 'fin']]] };

  // ---- 明るさの場面 ----
  const I = (kind, x, y, seed = 1, o) => ({ kind, x, y, seed, ...o }), WHO = (who, x, y, flip) => ({ who, x, y, flip });
  V.PLACES = { town: 'ソルベリの町', hill: '風車の丘', village: 'ミルデ村', court: '魔法学院の中庭' };
  V.SCENES = {
    town: s => [...W.poles(s.plan).map((p, i) => ({ ...p, state: s.lit === 'lamp' && i % 2 === 0 ? 'lit' : 'normal' })), I('well', 960, 500), I('crate', 330, 566, 2), I('barrel', 432, 572, 3), I('rock', 716, 650, 4), I('bush', 1180, 612, 2), I('signpost', 1390, 570), WHO('fin', 560, 612), I('candle', 850, 640, 2, { glow: 1 })],
    hill: () => [I('bush', 730, 470, 1), I('signpost', 880, 470), I('log', 330, 640, 2), I('rock', 1210, 620, 9), I('stone', 1000, 650, 3), I('barrel', 1420, 610, 2), WHO('fin', 560, 600), I('rlamp', 800, 650, 1, { glow: 1 })],
    village: () => [I('barrels', 770, 500), I('cart', 1300, 480), I('basket', 960, 600), I('crate', 330, 600, 1), I('chair', 1120, 600), I('broom', 640, 560, 2), WHO('fin', 470, 600), I('candle', 850, 630, 1, { glow: 1 })],
    court: () => [I('flowerbed', 1500, 600, 1, { state: 'bloom' }), I('trunk', 803, 634), I('stone', 660, 650, 2), I('crate', 1130, 620, 2), I('bush', 330, 610, 3), WHO('fin', 520, 652), WHO('lotta', 690, 600), I('rlamp', 940, 660, 1, { glow: 1 })]
  };
  V.sceneItems = (s, ver = s.ver) => { const room = s.place === 'court', body = room ? A.BODY * 1.45 : W.TALL; return V.SCENES[s.place](s).map(d => { const it = { ...d, still: s.still, flat: room }; if (it.who) return { ...it, k: body / W.TALL }; it.ver = ver; it.k = W.rateOf(it.kind, ver) * body / W.TALL; if (it.kind === 'pole') return it; if (it.glow) it.state = it.kind === 'candle' ? (s.lit === 'none' ? 'normal' : 'fire') : s.lit === 'none' ? 'off' : 'normal'; else if (s.lit === 'magic' && ['crate', 'rock', 'signpost', 'log', 'trunk', 'basket'].includes(it.kind)) it.state = 'light'; else it.state = it.state || 'normal'; return it; }); };

  // ---- 選択の場面 ----
  V.TRIALS = { pot: '2回大きくした鉢植え', ladder: 'はしごの奥の かご', chair: 'いすの脚の奥の石', cart: '荷車の車輪の奥', bowl: '水鉢の奥の本', bush: '葉のすき間と岩' };
  V.trial = s => { const q = (kind, x, y, k, o) => ({ kind, x, y, k, seed: 1, state: 'normal', ver: 'f', flat: true, still: true, ...o }), S = k => A.scaleOf(k, 265); return {
    pot: { at: [1000, 470], z: 1.45, items: [q('teacup', 1010, 434, 1.3, { seed: 3, z: 551 }), q('dragonbone', 905, 432, S('dragonbone'), { z: 551 }), q('globe', 790, 432, S('globe'), { z: 551 }), q('pot', 1054, 622, 1.25, { seed: 3, state: 'big2x' })], table: 1 },
    ladder: { at: [1000, 500], z: 1.75, items: [q('basket', 1006, 612, S('basket')), q('bookpile', 1130, 600, S('bookpile'), { seed: 2 }), q('ladder', 1000, 645, S('ladder'))] },
    chair: { at: [1000, 560], z: 2.5, items: [q('stone', 1002, 636, .8, { seed: 2 }), q('candle', 1106, 616, S('candle'), { seed: 2 }), q('chair', 1000, 650, S('chair'))] },
    cart: { at: [1000, 560], z: 2.1, items: [q('crate', 1090, 606, S('crate')), q('stone', 1000, 640, .7, { seed: 3 }), q('cart', 1000, 650, S('cart'))] },
    bowl: { at: [1000, 540], z: 2.1, items: [q('bookpile', 1010, 612, S('bookpile'), { seed: 3 }), q('candle', 890, 640, S('candle'), { seed: 2 }), q('bowl', 1010, 650, S('bowl'), { state: 'big' })] },
    bush: { at: [1000, 560], z: 2.1, items: [q('rock', 1060, 608, .8, { seed: 6 }), q('broom', 930, 622, S('broom'), { seed: 2 }), q('bush', 970, 650, 1.05)] }
  }[s.trial]; };
  const TINTS = ['#e0457b', '#1f8fd0', '#e59a1a', '#3f9a4a'];

  const DRAW = {
    // 概要。代表の6種を、状態ごとに横へ
    all(c, s, hit) {
      const ks = ['rock', 'log', 'crate', 'chair', 'pot', 'book'], sts = [['normal', '通常'], ['hurt', 'ひび'], ['ice', '凍結'], ['wet', '水ぬれ'], ['light', '発光'], ['burnt', '焼けた']], vs = vers(s), cw = 1490 / 6, rh = 850 / 6;
      sts.forEach(([, n], i) => { if (s.names) text(c, n, 96 + cw * (i + .5), 26, 20, darkBg(s) ? '#fff6df' : INK, 'center', 700); });
      ks.forEach((kind, r) => { const y = 44 + rh * (r + 1) - 16, list = sts.map(q => q[0] === 'burnt' && kind === 'rock' ? 'hot' : q[0]); if (r) rule(c, 20, 44 + rh * r, 1580, 44 + rh * r); label(c, W.NAMES[kind], 52, 44 + rh * (r + .5), s, 15); const m = fitTo(kind, ['normal', ...list.filter(st => W.STATES[kind][st])], cw / vs.length, rh - 22);
        list.forEach((st, i) => { if (!W.STATES[kind][st]) { if (s.names) text(c, '本編では起きない', 96 + cw * (i + .5), y - rh * .4, 13, darkBg(s) ? '#fff6dfaa' : '#8a7f78'); return; } vs.forEach((ver, j) => shelf(c, s, [cell(s, kind, st, ver, 96 + cw * (i + (j + .5) / vs.length), y, m)])); hit.push({ id: 'kind', kind, x: 96 + cw * i, y: y - rh + 16, w: cw, h: rh }); }); });
    },
    // 岩
    rock(c, s, hit) {
      const F = (st, form, ver = 'f') => ({ st, form, ver }), rows = s.rock === 'step' ? [['背景の岩', F('normal', 'deep')], ['魔法をかけられる岩', F('normal')], ['魔法で割れた岩', F('hurt')], ['焼けて割れた岩', F('hothurt')]] : s.rock === 'pair' ? [['直す前　通常', F('normal', '', 'prev')], ['3.0-F　通常', F('normal')], ['直す前　ひび', F('hurt', '', 'prev')], ['3.0-F　ひび', F('hurt')]] : [['直す前　石', F('normal', '', 'prev')], ['3.0-F　石', F('normal')], ['直す前　ひび', F('hurt', '', 'prev')], ['3.0-F　ひび', F('hurt')]];
      const kind = s.rock === 'stone' ? 'stone' : 'rock', m = kind === 'stone' ? 2.55 : 1.62; rows.forEach(([name, f], r) => { const y = 206 + r * 219; if (r) rule(c, 20, y - 198, 1580, y - 198); label(c, name, 92, y - 178, s, 15); for (let i = 0; i < 5; i++) { const no = s.first + i, x = 250 + i * 290; shelf(c, s, [{ kind, state: f.st, ver: f.ver, form: f.form || undefined, role: 'target', seed: no, x, y: y - 26, m, k: 1 }]); if (s.names) text(c, no + '番', x, y + 8, 14, darkBg(s) ? '#fff6df' : INK); hit.push({ id: 'none', x: 0, y: 0, w: 0, h: 0 }); } });
    },
    // 凍結
    ice(c, s, hit) {
      const ks = V.KINDS.filter(k => W.STATES[k].ice && A.frost.SPEC[k] && (s.mat === 'all' || A.frost.SPEC[k].mat === s.mat)), n = ks.length, cols = n > 20 ? 7 : n > 12 ? 6 : n > 6 ? 4 : max(2, ceil(n / 2)), rows = ceil(n / cols), cw = 1600 / cols, rh = 900 / rows, pair = s.ver === 'both' ? [['ice', 'prev'], ['ice', 'f']] : [['normal', s.ver], ['ice', s.ver]];
      ks.forEach((kind, i) => { const x = cw * (i % cols + .5), y = rh * (floor(i / cols) + 1) - 40, m = fitTo(kind, ['normal', 'ice'], cw * .48, rh - 62); pair.forEach(([st, ver], j) => shelf(c, s, [cell(s, kind, st, ver, x + (j ? .24 : -.24) * cw, y, m)])); label(c, W.NAMES[kind] + (s.mat === 'all' ? '' : `（${A.frost.MAT[A.frost.SPEC[kind].mat].name}）`), x, y + 25, s, 14); hit.push({ id: 'kind', kind, x: x - cw / 2, y: y - rh + 40, w: cw, h: rh }); });
    },
    // 1種類の全部の状態
    state(c, s, hit) {
      const kind = s.kind, sts = Object.keys(W.STATES[kind]), n = sts.length, vs = vers(s), cols = n <= 10 ? 5 : n <= 12 ? 6 : n <= 15 ? 5 : 6, rows = ceil(n / cols), cw = 1600 / cols, rh = 900 / rows, m = fitTo(kind, ['normal', ...sts.filter(st => st === 'big' || st === 'up')], cw / vs.length * .92, rh - 64);
      sts.forEach((st, i) => { const x = cw * (i % cols + .5), y = rh * (floor(i / cols) + 1) - 40, k = min(m, fitTo(kind, [st], cw / vs.length, rh - 58)); vs.forEach((ver, j) => shelf(c, s, [cell(s, kind, st, ver, x + (vs.length > 1 ? (j ? .24 : -.24) * cw : 0), y, k)])); label(c, W.STATES[kind][st][0], x, y + 24, s, 15); hit.push({ id: 'none', x: 0, y: 0, w: 0, h: 0 }); });
    },
    // 状態の重なりと、解けていく途中
    mix(c, s) {
      if (s.mix === 'list') { V.MIX.forEach(([name, kind], i) => { const x = 200 + (i % 4) * 400, y = 262 + floor(i / 4) * 296, f = mixFlags[i], vs = vers(s), m = min(300 / vs.length / wide(kind), 190 / tall(kind) / (f.s.up ? 1.3 : 1)) / W.GROW ** max(0, f.grown); vs.forEach((ver, j) => mixDraw(c, s, kind, f, ver, x + (vs.length > 1 ? (j ? 92 : -92) : 0), y, m)); label(c, name, x, y + 27, s, 15); }); return; }
      V.THAW.forEach((kind, r) => { const y = 146 + r * 145, m = min(150 / wide(kind), 108 / tall(kind)); label(c, W.NAMES[kind], 78, y - 50, s, 15); [0, .25, .5, .75, 1].forEach((u, i) => { const x = 300 + i * 275; c.save(); c.translate(x, y); c.scale(m, m); A.blend(c, kind, s.no[kind], { state: 'ice', lod: s.lod }, { state: 'wet', lod: s.lod }, u); c.restore(); if (!r && s.names) text(c, ['凍結', '4分の1', '半分', '4分の3', '解けた（ぬれている）'][i], x, 24, 16, darkBg(s) ? '#fff6df' : INK); }); });
    },
    // 縮尺。人物の大きさは 100/130/145%（183を1とする）
    scale(c, s) {
      const T = A.BODY * s.pct / 100, list = V.GROUPS[s.group][1], motion = s.by === 'motion', F = 265, old = s.ver === 'prev', rate = kind => (old ? W.KINDS[kind].k0 : A.scaleOf(kind)) * F / W.TALL;
      // 1組の幅 … 人物の幅と、物の幅。大きさは145%で決め、100%・130%もそのまま小さく見せる
      const span = list.map(([kind, who]) => F * (.62 * Folio.data[who].scale + .16) + wide(kind) * rate(kind)), sum = span.reduce((a, b) => a + b, 0), high = max(...list.map(([kind, who]) => max(F * Folio.data[who].scale * 1.06, tall(kind) * rate(kind)))), z = min(2.6, 640 / high, 1590 / sum), y = 430 + high * z / 2, pad = (1600 - sum * z) / (list.length + 1); let at = pad;
      if (motion && s.group === 'hand') {
        const D = 590, X = 210, Y = 800, m = reading(c, s, X, Y, D), k = A.SCALE.book.held * D / W.TALL, bw = 90 * k, by = max(m.grip.y, m.hand.y) - 6; label(c, 'もとの本（2.10の読書の動作）', X, Y + 34, s, 15);
        c.save(); c.translate(X + 330, by); c.scale(k, k); A.paint(c, 'book', s.no.book, { state: 'normal', shadow: false, lod: s.lod }); c.restore(); label(c, `3.0-Dの本 ×${A.SCALE.book.held}`, X + 330, Y + 34, s, 15);
        [X, X + 330].forEach(x => { [-1, 1].forEach(d => rule(c, x + d * bw / 2, by - 130, x + d * bw / 2, by + 34, '#3f7fc2', 1.4)); rule(c, x - bw / 2, by + 28, x + bw / 2, by + 28, '#3f7fc2', 1.4); }); if (s.names) text(c, '線の間は背丈の約20%', X + 330, by + 48, 14, '#2c6299');
        c.save(); c.beginPath(); c.rect(752, 120, 840, 690); c.clip(); c.translate(1190, 800); c.scale(.95, .95); c.translate(-960, -760); flight(c, s); c.restore(); label(c, '飛ぶ演技（2.10）と、3.0-Eのトランク。縄の先につながる', 1190, Y + 34, s, 15); label(c, '丸は、動作が返す両手の位置', 800, 878, s, 16); return;
      }
      if (s.guide) Object.entries({ knee: 'ひざ', hand: '手', waist: '腰', shoulder: '肩' }).forEach(([k, n2]) => { const Y = y - A.BODY_AT[k] * T * z; c.setLineDash([5, 5]); rule(c, 0, Y, 1600, Y, '#3f7fc27a', 1.2); c.setLineDash([]); if (s.names) text(c, n2, 8, Y - 9, 12, '#2c6299', 'left'); });
      list.forEach(([kind, who], i) => { const x0 = at, x = at + span[i] * z / 2; at += span[i] * z + pad; const ver = s.ver === 'both' ? 'f' : s.ver, d = Folio.data[who], q = A.CONTACT[kind], held = q.findIndex(p => p.held), kk = (ver === 'prev' ? W.KINDS[kind].k0 : A.scaleOf(kind)) * T / W.TALL, h = T * d.scale * z, half = wide(kind) * kk * z / 2, px = x0 + F * z * .31 * d.scale, ox = px + T * z * (.31 * d.scale + .1) + half;
        W.who(c, who, px, y, h, false, s.lod); shelf(c, s, [{ kind, state: kind === 'kite' ? 'land' : 'normal', ver, x: ox, y: y + 5, m: z, k: kk, seed: s.no[kind] }]);
        if (s.guide) q.forEach((p, j) => { if (p.held || p.span) return; const X = ox + p.at[0] * kk * z, Y = y + 5 + p.at[1] * kk * z; P.e(c, X, Y, 5, 5, '#fffdf2', '#c2541f', 2.4); if (s.names) { c.lineWidth = 4; c.strokeStyle = '#fffaee'; c.font = `600 13px ${FONT}`; c.textAlign = 'left'; c.textBaseline = 'middle'; c.strokeText(p.part, X + 10, Y); text(c, p.part, X + 10, Y, 13, '#8a3a12', 'left'); } });
        if (held >= 0 && ver !== 'prev') { const hk = A.SCALE[kind].held * T / W.TALL; shelf(c, s, [{ kind, state: 'normal', ver, x: px + h * .02, y: y - h * .47, m: z, k: hk, seed: s.no[kind], raise: 1e-6 }]); label(c, `手に持つ ×${A.SCALE[kind].held}`, px, y - h * 1.07, s, 13); }
        label(c, `${W.NAMES[kind]} ×${(kk * W.TALL / T).toFixed(2)}`, x, y + 34, s, 16); if (s.names) text(c, q.map((p, j) => `${p.part} ${round(A.contactOf(kind, j, ver === 'prev' && !p.held ? W.KINDS[kind].k0 : undefined) * 100)}%（目標 ${round(p.body[0] * 100)}〜${round(p.body[1] * 100)}）`)[0], x, y + 62, 13, '#6a5a4a'); });
      label(c, `人物 ${s.pct}%（背丈 ${round(T)}）　倍率は本編の人物（背丈274）を基準にした値　％はフィンの背丈を100とした高さ`, 800, 874, s, 17);
    },
    // 昼・夕方・夜
    light(c, s) { const show = ver => { const time = s.time; W.scene(c, { id: s.place, time, items: V.sceneItems(s, ver), t: s.t, lod: s.lod, q: s.q || 1.5, bg: true, fresh: true, front: ver === 'prev' ? 'after' : s.front }); }; pair(c, s, show, ['直す前', '3.0-F'], 232, ['3.0-D・3.0-Eの素材', s.front === 'lit' ? '縁の光\n前景も同じ暗さ' : '縁の光\n前景は今の順のまま']); },
    // 街灯と看板
    lamp(c, s) {
      const show = ver => { const plan = ver === 'prev' ? 'now' : s.plan, items = V.sceneItems({ ...s, place: 'town', plan }, 'f'); W.scene(c, { id: 'town', time: s.time, items, t: s.t, lod: s.lod, q: s.q || 1.5, bg: true, fresh: true, front: 'lit' }); const ps = W.poles(plan); if (s.cover) { ps.forEach(p => { const over = W.SIGNS.some(g => A.lampHides(p.cover, g) > 0); P.rr(c, p.cover.x0, p.cover.y0, p.cover.x1 - p.cover.x0, p.cover.y1 - p.cover.y0, 5, over ? '#e0305a44' : '#2f9fe033', over ? '#e0305a' : '#2f7fd6', 2); }); W.SIGNS.forEach(g => P.rr(c, g.x0, g.y0, g.x1 - g.x0, g.y1 - g.y0, 4, null, '#ffd23c', 2.5)); } if (s.names) ps.forEach(p => { label(c, p.name + (p.moved ? ` ${p.moved > 0 ? '右' : '左'}へ${Math.abs(p.moved)}` : ''), p.x, 468 + (p.moved ? 16 : 0), s, 13); }); const h = W.hides(ps); if (s.ver !== 'both') label(c, `看板の隠れ方　かじ屋 ${h[0]}%　どうぐ屋 ${h[1]}%　パン屋 ${h[2]}%`, 800, 862, s, 18); };
      const tell = plan => { const h = W.hides(W.poles(plan)); return `看板の隠れ方\nかじ屋 ${h[0]}%\nどうぐ屋 ${h[1]}%\nパン屋 ${h[2]}%`; }; pair(c, s, show, ['現在の配置', s.plan === 'now' ? '現在の配置' : s.plan === 'sign' ? '看板を避ける' : '提案'], 60, [tell('now'), tell(s.plan)]);
    },
    // 小さい表示
    small(c, s) {
      const ks = ['bush', 'log', 'signpost', 'rock', 'stone', 'crate', 'candle', 'broom'], sizes = [[1, '100%'], [.62, '62%'], [.38, '38%'], [.26, '26%']], sides = [['prev', '直す前', false], ['f', '3.0-F', s.small === 'auto' ? 'auto' : s.small === 'on']], rows = [250, 392, 486, 556], r = W.look.ratio, night = s.bg === 'night', ground = night ? GROUND.pave : GROUND[s.bg], keep = W.look.small;
      const of = (kind, ver) => ({ kind, state: W.STATES[kind][s.st] ? s.st : 'normal', ver, seed: s.no[kind], k: W.rateOf(kind, 'f'), still: true, flat: true, x: 0, y: 0 });
      // 夜は、町の夜と同じ色を上から掛ける。選択の線は照明のあとに引く
      const group = (g, area, list) => { g.fillStyle = ground; g.fillRect(...area); list.forEach(([it, x, y, z]) => { g.save(); g.translate(x, y); g.scale(z, z); W.shadow(g, it, 0); W.draw(g, it, 0, { lod: s.lod, dark: night }); g.restore(); }); if (night) { g.save(); g.globalCompositeOperation = 'multiply'; g.fillStyle = W.ambient('town', 'night'); g.fillRect(...area); g.restore(); } if (s.ring) list.forEach(([it, x, y, z]) => { g.save(); g.translate(x, y); g.scale(z, z); ringOf(g, it, z); g.restore(); }); };
      sides.forEach(([ver, name, small], i) => { const x0 = i * 800; W.look.small = small; try {
        const list = []; sizes.forEach(([z], j) => { const kk = j ? ks : ks.slice(0, 5), ws = kk.map(k => wide(k) * W.rateOf(k, 'f') * z), room = 704, gap = s.crowd ? -14 * z : min(60, (room - ws.reduce((a, b) => a + b, 0)) / kk.length); let at = x0 + 84 + (room - ws.reduce((a, b) => a + b + gap, 0)) / 2; kk.forEach((kind, q) => { list.push([of(kind, ver), at + ws[q] / 2 + gap / 2, rows[j], z]); at += ws[q] + gap; }); });
        c.save(); c.beginPath(); c.rect(x0, 0, 800, 900); c.clip(); group(c, [x0, 0, 800, 900], list); c.restore(); sizes.forEach(([, n], j) => label(c, n, x0 + 38, rows[j] - 12, s, 13)); label(c, name, x0 + 400, 24, s, 18);
        // 38% の表示を、画面の画素のまま4倍にして見せる
        const pw = 196, ph = 76, cv = P.canvas(ceil(pw * r), ceil(ph * r)), g = cv.getContext('2d'); g.scale(r, r); g.imageSmoothingQuality = 'high'; group(g, [0, 0, pw + 1, ph + 1], ['bush', 'log', 'signpost', 'rock'].map((k, q) => [of(k, ver), 28 + q * 47, 66, .38])); c.save(); c.imageSmoothingEnabled = false; c.drawImage(cv, x0 + 12, 586, 776, 776 * ph / pw); c.restore(); cv.width = 0; P.rr(c, x0 + 12, 586, 776, 776 * ph / pw, 4, null, '#cdb992', 1.5); label(c, '38% を画素のまま拡大', x0 + 112, 607, s, 13); } finally { W.look.small = keep; } }); rule(c, 800, 0, 800, 900, '#cdb992', 2);
    },
    // 選択
    reach(c, s) {
      const it = { kind: s.kind, seed: s.no[s.kind], state: W.STATES[s.kind][s.st] ? s.st : 'normal', ver: 'f', k: 1, flat: true, still: true, x: 0, y: 0 }, f = W.view(it), m = min(560 / (tall(s.kind) * f.k + f.h), 520 / (wide(s.kind) * f.k), 5); c.save(); c.translate(400, 740); const q = { ...it, k: m, lift: m }; W.shadow(c, q, 0); W.draw(c, q, 0, { lod: s.lod }); shape(c, q, 1); c.restore(); if (s.names) text(c, '素材が渡す形', 400, 40, 24, INK, 'center', 700);
      const T = V.trial(s), b = { x: 800, y: 70, w: 760, h: 700 }, area = { x: T.at[0] - b.w / T.z / 2, y: T.at[1] - b.h / T.z / 2, w: b.w / T.z, h: b.h / T.z }, pick = W.picker(T.items, s.how); c.save(); c.beginPath(); c.rect(b.x, b.y, b.w, b.h); c.clip(); c.fillStyle = '#e9ddc4'; c.fillRect(b.x, b.y, b.w, b.h); c.translate(b.x, b.y); c.scale(T.z, T.z); c.translate(-area.x, -area.y); if (T.table) { const d = { extra: 'bench', x: 946, y: 550 }; W.shadow(c, d, 0); W.draw(c, d, 0); } T.items.slice().sort((u, v) => (u.z ?? u.y) - (v.z ?? v.y)).forEach(o => { if (!o.z) W.shadow(c, o, 0); W.draw(c, o, 0, { lod: s.lod }); });
      const step = 13 / T.z; for (let y = area.y + step / 2; y < area.y + area.h; y += step) for (let x = area.x + step / 2; x < area.x + area.w; x += step) { const i = pick(x, y); if (i < 0) continue; c.fillStyle = TINTS[i % 4] + 'd8'; c.beginPath(); c.arc(x, y, 2.8 / T.z, 0, 7); c.fill(); } if (s.how !== 'now') T.items.forEach((o, i) => { const g = s.how === 'touch' ? W.touchOf(o) : W.reachOf(o); c.lineWidth = 2.4 / T.z; c.strokeStyle = TINTS[i % 4]; poly(c, g.outline); c.stroke(); (g.holes || []).forEach(h => { c.setLineDash([5 / T.z, 4 / T.z]); poly(c, h); c.stroke(); c.setLineDash([]); }); }); c.restore(); P.rr(c, b.x, b.y, b.w, b.h, 4, null, '#b89b6a', 2);
      const a = V.audit(s); if (s.names) { text(c, `${V.TRIALS[s.trial]}　─　${W.HOWS[s.how]}`, 1180, 40, 21, INK, 'center', 700); text(c, `見えている物と違う物が選ばれる ${(a.wrong * 100).toFixed(1)}%　　いちばん選びにくい物（${W.NAMES[T.items[a.who].kind]}）が選べる ${(a.worst * 100).toFixed(0)}%　　何もない所で選ばれる ${(a.blank * 100).toFixed(1)}%`, 1180, 796, 16); T.items.forEach((o, i) => { const x = 850 + i * 184; P.e(c, x, 838, 8, 8, TINTS[i % 4]); text(c, W.NAMES[o.kind], x + 16, 839, 17, INK, 'left'); }); }
    },
    // 分類と進み具合
    role(c, s) {
      const C = A.CLASS, pick = { A: ['pole', 'crate', 'dict', 'trunk', 'kite'], B: ['rock', 'chair', 'signpost', 'cart', 'basket', 'broom'], C: ['tree', 'rock', 'bush', 'barrel'], D: ['stone', 'book', 'teacup'] }; Object.keys(C).forEach((k, i) => { const y = 24 + i * 152; P.rr(c, 24, y, 1552, 140, 8, ['#fbe9d2', '#eef3dc', '#e2ecf2', '#ece7f0'][i], '#cdb992', 1); text(c, k, 66, y + 70, 48, ['#b0482a', '#5a7a2a', '#2f6288', '#6a5a88'][i], 'center', 700); text(c, C[k].name, 110, y + 32, 21, INK, 'left', 700); const note = C[k].note; for (let j = 0; j * 23 < note.length; j++) text(c, note.slice(j * 23, (j + 1) * 23), 110, y + 62 + j * 21, 14.5, '#5a4f60', 'left', 400); text(c, `個体差 ${C[k].seeds}`, 110, y + 122, 14, '#5a4f60', 'left'); pick[k].forEach((kind, j) => { const m = min(118 / wide(kind), 104 / tall(kind)), it = { kind, seed: k === 'C' ? 4 : 1, state: kind === 'kite' ? 'land' : 'normal', ver: 'f', role: k === 'C' || k === 'D' ? 'scenery' : 'target', x: 590 + j * 168, y: y + 122, m: k === 'D' ? m * .55 : m, k: 1 }; shelf(c, { ...s, lod: C[k].lod }, [it]); }); });
      const L = A.LEDGER, G = [...new Set(L.map(q => q.group))], done = L.filter(q => q.work === 'done').length, der = L.filter(q => q.work === 'derive').length, nw = L.filter(q => q.work === 'new').length; text(c, `第一章の台帳 58件：制作済み ${done}　部品を流用 ${der}　新しい形が必要 ${nw}`, 800, 650, 24, INK, 'center', 700);
      G.forEach((g, i) => { const x = 40 + (i % 4) * 388, y = 700 + floor(i / 4) * 66, q = L.filter(r => r.group === g), w = 350; text(c, g, x, y, 16, INK, 'left'); text(c, `${q.filter(r => r.work === 'done').length} / ${q.length}`, x + w, y, 16, INK, 'right'); let u = x; [['done', '#7a9a48'], ['derive', '#e0a840'], ['new', '#d9cfc0']].forEach(([k, col]) => { const n = q.filter(r => r.work === k).length / q.length * w; c.fillStyle = col; c.fillRect(u, y + 13, n, 14); u += n; }); });
      ['制作済み', '部品を流用', '新しい形'].forEach((n, i) => { c.fillStyle = ['#7a9a48', '#e0a840', '#d9cfc0'][i]; c.fillRect(560 + i * 170, 876, 16, 14); text(c, n, 582 + i * 170, 884, 14, INK, 'left'); });
    }
  };
  // 上下に並べて、同じ場面を2つの条件で見せる。左の欄に条件の名前を書く。y0 は見せる範囲の上端
  function pair(c, s, show, names, y0, notes = ['', '']) { if (s.ver !== 'both') { c.save(); show(s.ver); c.restore(); return; } const z = .84, x0 = 1600 - 1600 * z; c.fillStyle = '#231d33'; c.fillRect(0, 0, 1600, 900); ['prev', 'f'].forEach((ver, i) => { const y = i * 452; c.save(); c.beginPath(); c.rect(x0, y, 1600 * z, 448); c.clip(); c.translate(x0, y - y0 * z); c.scale(z, z); show(ver); c.restore(); text(c, names[i], x0 / 2, y + 206, 24, '#fff3d4', 'center', 700); notes[i].split('\n').forEach((n, j) => text(c, n, x0 / 2, y + 246 + j * 24, 15, '#d8cdb8')); }); }
  // 選択中の見本。素材が渡す輪郭に、画面で一定の太さの線を引く
  function ringOf(c, it, z) { const q = W.reachOf(it); for (const [col, w] of [['#2b1a3acc', 4.5], ['#fff0b0', 2.2]]) { c.strokeStyle = col; c.lineWidth = w / z; c.lineJoin = 'round'; poly(c, q.outline); c.stroke(); } }
  function mixDraw(c, s, kind, f, ver, x, y, m) { const go = () => { const r = A.resolve(kind, f.s, f), o = { state: r.state, up: r.up, lod: s.lod, role: 'target', mag: 1 }; c.save(); c.translate(x, y - (kind === 'kite' ? 74 * m : r.up ? 24 : 0)); c.scale(m, m); A.paint(c, kind, s.no[kind], o); A.live(c, kind, s.no[kind], { ...o, t: 0 }); H.magic.surface(c, { s: r.rest, d: H.things[kind], kind }, wide(kind), tall(kind), s.still ? 0 : s.t); c.restore(); }; ver === 'prev' ? W.asPrev(go) : go(); }
  // 2.10 の読書の動作。両手の位置（grip と hand）を返す
  function reading(c, s, x, y, h) { const m = Motion.draw(c, 'nils', x, y, h * Folio.data.nils.scale, { action: 'close', t: .8, level: 3, lod: s.lod, gear: true, face: 0, power: 1, amount: 1 }), p = m.pts || m; if (s.guide) ['grip', 'hand'].forEach(n => P.e(c, p[n].x, p[n].y, 5, 5, '#fffdf2', '#c2541f', 2.4)); return p; }
  function flight(c, s) { const old = H.propArt.trunk; H.propArt.trunk = g => A.paint(g, 'trunk', 1, { state: 'normal', up: true, lod: s.lod, role: 'target' }); try { const q = { mode: 'A', t: 13.2, gear: true, lod: s.lod, level: 3, power: 1 }; Plays.scene(c, q, (who, x, y, h, o = {}) => { const v = { level: 3, lod: s.lod, gear: true, face: 0, power: 1, action: 'idle', t: 13.2, ...o }; if (!Motion.actions[who].includes(v.action)) v.action = 'idle'; return Motion.draw(c, who, x, y, h, v); }); } finally { H.propArt.trunk = old; } }
  // 輪郭・すき間・硝子・命中点・ふれる点
  function shape(c, it) { const q = W.reachOf(it), dot = ([x, y], col, r = 6) => P.e(c, x, y, r, r, '#fffdf2', col, 2.6), say = (str, [x, y], col) => { c.font = `600 14px ${FONT}`; c.textAlign = 'left'; c.textBaseline = 'middle'; c.lineWidth = 4; c.strokeStyle = '#fffaeee8'; c.strokeText(str, x + 11, y); c.fillStyle = col; c.fillText(str, x + 11, y); }; c.lineWidth = 2.4; c.strokeStyle = '#d6308a'; poly(c, q.outline); c.stroke(); q.parts.forEach(p => { poly(c, p); c.stroke(); }); q.holes.forEach(h => { c.fillStyle = '#35b8e84d'; c.strokeStyle = '#1b7ed0'; c.lineWidth = 1.8; poly(c, h); c.fill(); c.stroke(); }); if (q.clear.length > 2) { c.fillStyle = '#5ad0c03d'; c.strokeStyle = '#1b9e90'; poly(c, q.clear); c.fill(); c.stroke(); } for (const n in q.hold) { dot(q.hold[n], '#c2541f'); say(n, q.hold[n], '#8a3a12'); } const close = Object.values(q.hold).some(p => Math.abs(p[1] - q.hit[1]) < 16 && Math.abs(p[0] - q.hit[0]) < 60); dot(q.hit, '#7a3fc0', 8); say('命中点', close ? [q.hit[0] - 74, q.hit[1]] : q.hit, '#5a2a9a'); dot(q.ground, '#d6304a'); }
  V.audit = (memo => s => { const key = [s.trial, s.how].join('|'); if (!memo.has(key)) { const T = V.trial(s), w = 760 / T.z, h = 700 / T.z; memo.set(key, W.audit(T.items, s.how, { x: T.at[0] - w / 2, y: T.at[1] - h / 2, w, h })); } return memo.get(key); })(new Map());
  V.full = s => s.tab === 'light' || s.tab === 'lamp';

  V.art = (ctx, w, h, s, ratio = 1) => {
    const k = min(w / 1600, h / 900) * s.z, ox = w / 2 - 800 * k + s.dx * w, oy = h / 2 - 450 * k + s.dy * h, hit = []; W.look.ratio = ratio; W.look.small = s.tab === 'small' ? false : V.full(s) || s.tab === 'scale' ? 'auto' : false; W.look.dark = true;
    ctx.save(); ctx.clearRect(0, 0, w, h); ctx.imageSmoothingQuality = 'high'; A.bank.tick(); A.bank.enter(s.tab + (s.tab === 'light' ? s.place : '')); if (!V.full(s)) { ctx.fillStyle = GROUND[s.tab === 'role' || s.tab === 'scale' || s.tab === 'reach' ? 'paper' : s.bg]; ctx.fillRect(0, 0, w, h); }
    ctx.translate(ox, oy); ctx.scale(k, k); if (V.full(s)) { ctx.beginPath(); ctx.rect(0, 0, 1600, 900); ctx.clip(); } else plain(ctx, ['role', 'scale', 'reach'].includes(s.tab) ? { bg: 'paper' } : s); DRAW[s.tab](ctx, s, hit); ctx.restore();
    if (s.grey) { ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalCompositeOperation = 'saturation'; ctx.fillStyle = '#808080'; ctx.fillRect(0, 0, ctx.canvas.width, ctx.canvas.height); ctx.restore(); }
    return { k, ox, oy, hit };
  }; void hypot;
})(ObjectArt, HV);
