/* 展示の絵（Phase 3.0-E）。1600×900 の紙面に、表示条件 s だけから決まる絵を描く。
   戻り値の hit は紙面の座標。押して選ぶ・動かすために使う。 */
((A, H) => {
  'use strict';
  const P = H.pen, W = A.stage, { max, min, ceil, floor, abs, round } = Math, V = A.view = {}, KEYS = A.SCHOOL;
  const FONT = '"Yu Gothic UI","Hiragino Sans",Meiryo,sans-serif', INK = '#3a3450';
  V.TIMES = { day: '昼', dusk: '夕方', night: '夜' }; V.LODS = { 2: 'High', 1: 'Standard', 0: 'Light' };
  V.PLAIN = { paper: '生成り', white: '白', night: '暗い背景', alpha: '透過' }; V.BGS = { ...V.PLAIN, place: '制作済みの背景' };
  V.PLACES = { village: 'ミルデ村', court: '魔法学院の中庭', class: 'ウル語教室', library: '大図書館' }; V.PCT = { 100: '100%', 115: '115%', 130: '130%', 145: '145%' };
  V.base = o => Object.assign({
    tab: 'all', kind: 'trunk', ver: 'e', no: Object.fromEntries(KEYS.map(k => [k, 1])), st: 'normal', time: 'day', bg: 'paper', who: true, names: true, guide: false, lod: 2, list: 'pick', first: 1, duo: 0, pct: 100, grow: 'who', place: 'library', plan: 'main', mg: {}, at: {}, pick: '', comp: false, how: 'shape', trial: 'bowl',
    task: 'library', n: 12, res: '1280×720', cache: true, z: 1, dx: 0, dy: 0, t: 0, still: true
  }, o && o.tab === 'scene' ? { names: false, pct: 145, bg: 'place' } : {}, o);
  const rate = kind => W.KINDS[kind].k; V.rate = (s, kind) => rate(kind);

  // ---- 人物との組み合わせ ---- [題, 人物 [名, 横, 縦], 物 [種類, 横, 縦, 状態, 指定]]
  V.DUOS = [
    ['フィンと凧', [['fin', -84]], [['kite', 42, 6, 'land'], ['kite', 132, 0, 'normal', { lift: 1.600 }]]], ['ロッタとトランク', [['lotta', -88]], [['trunk', 46, 4]]], ['フィンと花壇', [['fin', -128]], [['flowerbed', 40, 6, 'bloom']]], ['ティルダとパンのかご', [['tilda', -78]], [['basket', 52, 4], ['basket', 142, 10, 'normal', { seed: 2 }]]],
    ['モルテン先生と教材', [['morten', -250]], [['bench', 0, 0], ['globe', -112, 0], ['dragonbone', 34, 0]]], ['ニルスと大辞典', [['nils', -224]], [['stand', 0, 0], ['dict', 0, 0]]], ['ヘーゲル司書と読書ランプ', [['hegel', -232]], [['stand', 0, 0], ['rlamp', -92, 0], ['dict', 26, 0, 'blank'], ['rlamp', 146, 0]]], ['フィンとはしご', [['fin', -84]], [['ladder', 40, 0]]],
    ['ニルスとほうき', [['nils', -66]], [['broom', 44, 2]]], ['フィンと水鉢', [['fin', -98]], [['bowl', 50, 6]]], ['ロッタとろうそく', [['lotta', -74]], [['candle', 40, 6, 'fire'], ['candle', 106, 10, 'fire', { seed: 3 }]]], ['トランクが飛ぶ場面（2.10の演技）', [], []]
  ];
  // ---- 場面 ---- base:1 は背景の制作で決まっている配置。0 は見比べるために足した物
  const P0 = (who, x, y, flip) => ({ who, x, y, flip }), K0 = (kind, x, y, seed = 1, base = 1, o) => ({ kind, x, y, seed, base, ...o }), X0 = (extra, x, y, o) => ({ extra, x, y, base: 1, ...o }), T0 = (on, kind, x, y, seed = 1, base = 1, o) => K0(kind, x, y, seed, base, { on, z: W.TOP[on][1] + .5 + (y - 430) * .01, ...o });
  V.SCENES = {
    village: [K0('cart', 1300, 480, 1, 1, { mate: 1 }), K0('barrels', 770, 500, 1, 1, { mate: 1 }), K0('kite', 1000, 500, 1, 1, { lift: 2.600 }), K0('basket', 960, 600), P0('fin', 400, 580), P0('tilda', 640, 566), P0('yorn', 1196, 580), K0('kite', 560, 612, 2, 0, { start: 'land' }), K0('basket', 1290, 606, 2, 0), K0('basket', 840, 606, 3, 0), K0('crate', 905, 512, 1, 0, { mate: 1 }), K0('candle', 905, 516, 2, 0, { start: 'fire', raise: 60 })],
    court: [K0('flowerbed', 1500, 600, 1, 1, { start: 'wet0' }), K0('trunk', 803, 634), P0('lotta', 688, 624), P0('fin', 520, 652), P0('nils', 940, 616), K0('flowerbed', 330, 604, 2, 0, { start: 'bloom' }), K0('flowerbed', 1300, 662, 3, 0), K0('kite', 1190, 560, 1, 0), K0('basket', 400, 690, 2, 0), K0('broom', 118, 640, 2, 0)],
    class: [X0('bench', 946, 550), K0('broom', 1482, 525), T0('bench', 'dragonbone', 905, 432), T0('bench', 'globe', 790, 432), T0('bench', 'teacup', 1010, 434, 3, 1, { mate: 1, k0: 1.300 }), X0('jarfrog', 1098, 433, { on: 'bench', z: 550.600, w: 50, h: 60, kind0: 'jarfrog' }), K0('stone', 817, 626, 3, 1, { mate: 1, k0: 1.230 }), K0('pot', 1054, 622, 3, 1, { mate: 1, k0: 1.250 }), P0('morten', 1320, 598), P0('lotta', 312, 615), P0('fin', 439, 646), P0('nils', 570, 613), K0('trunk', 180, 660, 1, 0), K0('candle', 1210, 640, 1, 0, { start: 'fire' })],
    library: [X0('stand', 805, 559), K0('ladder', 1493, 520), T0('stand', 'dict', 805, 444, 1, 1, { form: 'table', start: 'blank' }), T0('stand', 'rlamp', 666, 451), T0('stand', 'rlamp', 944, 451, 2), K0('bookpile', 763, 642, 3, 1, { mate: 1, k0: 1.120 }), K0('bowl', 1015, 633), X0('chainbook', 1148, 590, { w: 103, h: 112, kind0: 'chainbook' }), P0('hegel', 1320, 598), P0('lotta', 250, 615), P0('fin', 425, 646), P0('nils', 595, 613), K0('candle', 905, 655, 2, 0, { start: 'fire' }), K0('basket', 120, 650, 4, 0), K0('trunk', 1450, 660, 1, 0)]
  };
  /* 旧素材のときは、3.1・3.2 が実際に置いた絵と倍率に戻す。村は本編の絵と倍率 */
  V.sceneItems = s => {
    const n = {}, room = W.PLATES.includes(s.place), big = s.pct / 100, hall = room ? A.BODY * 1.450 : W.TALL; return V.SCENES[s.place].map(d => {
      const key = d.who || d.extra || d.kind, id = key + (n[key] = (n[key] || 0) + 1), old = s.ver !== 'e', tall = room ? A.BODY / W.TALL * big : big; let k;
      if (d.who) k = tall; else if (d.extra) k = 1; else if (d.mate) k = d.k0 || W.KINDS[d.kind].k; else if (old) k = room ? W.TEMP[d.kind] || W.OLD[d.kind] || 1 : 1; else k = A.fit(d.kind, s.grow === 'all' ? (room ? A.BODY : W.TALL) * big : hall);
      const it = { ...d, id, k, flat: room, ver: d.who || d.extra ? undefined : d.mate ? 'd' : old ? 'temp' : 'e', state: d.who ? undefined : s.mg[id] || (d.start === 'wet0' ? 'wet' : d.start) || 'normal', still: s.still, ...(s.at[id] || {}) }; if (d.start === 'wet0' && it.state === 'wet') { it.k /= W.GROW; } // 中庭の花壇は、はじめから水をもらった姿（大きさは変えない）
      if (it.on) { it.raise = 1e-6; it.form = 'table'; if (s.at[id]) it.z = W.TOP[it.on][1] + .5; } else if (it.raise) it.raise /= 1; return it;
    }).filter(it => it.who ? s.who : s.plan === 'more' || it.base);
  };

  // ---- 字と枠 ----
  const text = (c, str, x, y, size = 20, col = INK, align = 'center', w = 600) => { c.fillStyle = col; c.font = `${w} ${size}px ${FONT}`; c.textAlign = align; c.textBaseline = 'middle'; c.fillText(str, x, y); };
  const dark = s => s.bg === 'night' || s.time === 'night' && s.bg !== 'alpha', full = s => s.tab === 'scene' && s.bg === 'place'; V.full = full;
  const label = (c, str, x, y, s, size = 19) => { if (!s.names) return; c.save(); c.font = `600 ${size}px ${FONT}`; const w = c.measureText(str).width + 22; P.rr(c, x - w / 2, y - size * .78, w, size * 1.56, 7, dark(s) ? '#272544d8' : '#fffaeee6', dark(s) ? '#e4bb7366' : '#cdb99299', 1); text(c, str, x, y + 1, size, dark(s) ? '#ffe9bd' : INK); c.restore(); };
  const head = (c, str, x, y, s, size = 23, align = 'center') => { if (s.names) text(c, str, x, y, size, dark(s) ? '#ffe9bd' : INK, align, 700); };
  const floor0 = (c, s, x, y, w) => { if (s.bg === 'alpha') return; const g = c.createRadialGradient(0, 0, 0, 0, 0, w); g.addColorStop(0, s.bg === 'night' ? '#4a4a7a55' : '#a9976b3a'); g.addColorStop(1, '#a9976b00'); c.save(); c.translate(x, y); c.scale(1, .13); c.fillStyle = g; c.beginPath(); c.arc(0, 0, w, 0, 7); c.fill(); c.restore(); };
  const plain = (c, s) => { if (s.bg === 'alpha') return; c.fillStyle = s.bg === 'night' ? '#24233e' : s.bg === 'white' ? '#ffffff' : '#f7f1e2'; c.fillRect(0, 0, 1600, 900); };
  const poly = (c, q) => { c.beginPath(); q.forEach(([x, y], i) => i ? c.lineTo(x, y) : c.moveTo(x, y)); c.closePath(); };
  // 目盛り。接地点・登録寸法・輪郭・透ける範囲・接続点・光源
  function guides(c, it, t, how = {}) {
    if (it.extra) return; const r = W.rect(it, t); c.save(); c.lineWidth = 1.500; c.setLineDash([6, 4]); c.strokeStyle = '#2f7fd6'; c.strokeRect(r.x, r.y, r.w, r.h); c.setLineDash([]);
    if (!it.who && it.ver !== 'temp' && it.ver !== 'now') { const q = W.touchOf(it, t); c.lineWidth = 2; c.strokeStyle = '#d6308a'; poly(c, q.outline); c.stroke(); if (q.clear.length > 2) { c.fillStyle = '#35b8e833'; c.strokeStyle = '#1b9ed0'; poly(c, q.clear); c.fill(); c.stroke(); }
      const v = W.view(it, t), p = W.placeOf(it, t), o = { state: A.resolve(it.kind, v.s, v).state, up: !!v.s.up && v.h > 4, form: it.form }; if (KEYS.includes(it.kind)) { const an = A.anchors(it.kind, it.seed || 1, o, p); for (const n in an) { const list = typeof an[n][0] === 'number' ? [an[n]] : an[n]; list.forEach(([x, y]) => { P.e(c, x, y, 4.200, 4.200, '#fffdf2', '#c2541f', 2); }); if (how.words) { const [x, y] = list[0]; c.font = `600 13px ${FONT}`; c.textAlign = x < it.x ? 'right' : 'left'; c.textBaseline = 'middle'; c.lineWidth = 3.500; c.strokeStyle = '#fffaeee8'; const X = x + (x < it.x ? -9 : 9); c.strokeText(n, X, y); c.fillStyle = '#8a3a12'; c.fillText(n, X, y); } }
        A.lights(it.kind, it.seed || 1, { ...o, t }).forEach(l => { const [x, y] = A.toStage(it.kind, [l.x, l.y], p); c.strokeStyle = '#e09a12'; c.lineWidth = 1.500; c.setLineDash([3, 5]); c.beginPath(); c.arc(x, y, l.r * v.k, 0, 7); c.stroke(); c.setLineDash([]); P.star(c, x, y, 9, '#ffb52e'); }); } }
    c.strokeStyle = '#d6304a'; c.lineWidth = 2; c.beginPath(); c.moveTo(it.x - 13, it.y); c.lineTo(it.x + 13, it.y); c.moveTo(it.x, it.y - 9); c.lineTo(it.x, it.y + 9); c.stroke(); c.restore();
  }
  function shelf(c, s, items) { items.forEach(({ x, y, m = 1, ...it }) => { c.save(); c.translate(x, y); c.scale(m, m); const q = { ...it, x: 0, y: 0, flat: true, still: s.still }; W.shadow(c, q, s.t + x); W.draw(c, q, s.t + x, { lod: s.lod }); if (s.guide) guides(c, q, s.t + x); c.restore(); }); }
  const shade = (c, s, items) => s.bg !== 'alpha' && W.light(c, null, s.time, items.filter(it => !it.extra).map(({ x, y, m = 1, ...it }) => ({ ...it, x, y, k: (it.k || 1) * m, flat: true, still: s.still })), s.t);
  const board = (c, s, items) => { shelf(c, s, items); shade(c, s, items); };
  const item = (s, kind, o) => ({ kind, seed: s.no[kind], state: 'normal', ver: s.ver, k: rate(kind), ...o });
  const wide = it => (it.who ? 104 : max(W.dim(it)[0], 44) * (it.k || 1)) * (it.m || 1);
  function line(items, y, x0 = 50, x1 = 1550) { const sum = items.reduce((n, it) => n + wide(it), 0), gap = (x1 - x0 - sum) / items.length; let x = x0 + gap / 2; return items.map(it => { const w = wide(it), r = { ...it, x: x + w / 2, y }; x += w + gap; return r; }); }
  // 版ごとの倍率。旧素材は、実際に置かれていた大きさ（人物274に換算）で並べる
  const verK = (kind, ver) => ver === 'e' ? rate(kind) : ver === 'temp' ? (W.TEMP[kind] || 1) * W.TALL / (A.BODY * 1.450) : 1; V.verK = verK;

  const DRAW = {
    // A 全素材。どれも同じ縮尺
    all(c, s, hit) {
      const rows = [[['fin', 'kite', 'lotta', 'ladder', 'nils', 'broom', 'dict'], 388], [['globe', 'dragonbone', 'bowl', 'trunk', 'flowerbed'], 626], [['rlamp', 'candle', 'basket'], 842]], out = [], M = .940, SET = { kite: [[{ lift: 1.050 }]], flowerbed: [[{ state: 'bloom' }]], rlamp: [[{ state: 'off' }, { seed: 2 }]], candle: [[{ seed: 1 }, { seed: 2, state: 'fire' }, { seed: 3, state: 'fire' }]], basket: [[{ seed: 1 }, { seed: 2 }, { seed: 3 }]] };
      rows.forEach(([ks, y]) => { const its = ks.flatMap(k => Folio.data[k] ? s.who ? [{ who: k, k: s.pct / 100, m: M }] : [] : (SET[k]?.[0] || [{}]).map(o => item(s, k, { m: M, k: verK(k, s.ver === 'temp' && !W.TEMP[k] ? 'now' : s.ver), ver: s.ver, ...o, ...(s.no[k] > 1 ? { seed: s.no[k] } : {}) }))); floor0(c, s, 800, y + 4, 800); out.push(...line(its, y)); });
      board(c, s, out); const seen = new Set(); out.forEach(it => { if (!it.kind) return; const same = out.filter(q => q.kind === it.kind), w = max(100, wide(it)), h = W.dim(it)[1] * it.k * M; hit.push({ id: 'kind', kind: it.kind, x: it.x - w / 2, y: it.y - h - (it.kind === 'kite' ? 80 : 0), w, h: h + 40 }); if (seen.has(it.kind)) return; seen.add(it.kind); label(c, W.NAMES[it.kind], same.reduce((n, q) => n + q.x, 0) / same.length, it.y + 27, s, 16); });
    },
    // B 1点を大きく。右は、本編の人物と並べた通常の大きさ
    one(c, s, hit) {
      const it = item(s, s.kind, { state: s.st, k: verK(s.kind, s.ver) }), f = W.view({ ...it, flat: true, still: true }), [w, h] = W.dim(it), tall = h * f.k + f.h + (s.kind === 'kite' ? 40 : 0), m = min(610 / tall, 640 / (w * f.k), 5.500), n = min(1, 560 / tall);
      floor0(c, s, 480, 770, 460); floor0(c, s, 1230, 770, 340); const main = [{ ...it, x: 480, y: 760, m }]; if (s.who) main.push({ who: 'fin', x: 1230 - max(66, w * f.k * n / 2 + 24), y: 760, k: n * s.pct / 100 }); main.push({ ...it, x: 1230 + (s.who ? 70 : 0), y: 762, m: n });
      board(c, s, main); head(c, W.STATES[s.kind][s.st][0], 480, 60, s, 27); label(c, `×${(m * f.k).toFixed(1)}`, 480, 828, s); label(c, n < 1 ? `通常の${round(n * 100)}%` : `人物と同じ縮尺（配置倍率 ×${it.k.toFixed(2)}）`, 1230, 828, s, 17);
    },
    // C 新旧。上は拡大、下は人物と並べた大きさ。足もと・状態・明るさをそろえる
    versus(c, s) {
      const kind = s.kind, cols = [['now', '現在の本編'], ...(W.TEMP[kind] ? [['temp', '3.2の仮素材']] : W.OLD[kind] ? [['temp', ['flowerbed', 'trunk'].includes(kind) ? '3.1での表示（本編の絵）' : '3.2での表示（本編の絵）']] : []), ['e', '3.0-E']], n = cols.length, cw = 1600 / n, ks = cols.map(([v]) => v === 'temp' ? (W.TEMP[kind] || W.OLD[kind]) * W.TALL / (A.BODY * 1.450) : verK(kind, v)), dims = cols.map(([v]) => v === 'temp' && IndoorProps.dimensions[kind] || W.dim({ kind })), items = [];
      cols.forEach(([ver], i) => { const x = cw * (i + .5), [w, h] = dims[i], v = W.view({ kind, state: s.st, k: ks[i], flat: true, still: true, x: 0, y: 0 }), pose = W.flags(kind, s.st).s.up && kind === 'kite', tall = ver === 'e' && kind !== 'kite' ? max(h, -A.bounds(kind, s.no[kind]).y - 4) : h, m = min(410 / (tall * v.k + v.h), (cw - 90) / (w * v.k * 1.080), 4.200), nz = min(1, 285 / max(W.TALL * .96, h * v.k + v.h)), it = { kind, seed: s.no[kind], state: s.st, ver, k: ks[i] }; void pose; floor0(c, s, x, 506, cw * .46); floor0(c, s, x, 838, cw * .4); items.push({ ...it, x, y: 500, m }); const half = w * v.k * nz / 2; if (s.who) items.push({ who: 'fin', x: x - half - 28, y: 834, k: nz }); items.push({ ...it, x: x + (s.who ? 50 : 0), y: 834, m: nz }); });
      board(c, s, items); c.strokeStyle = '#cdb99288'; c.lineWidth = 1; for (let i = 1; i < n; i++) { c.beginPath(); c.moveTo(cw * i, 30); c.lineTo(cw * i, 870); c.stroke(); } cols.forEach(([, str], i) => head(c, `${str} ×${ks[i].toFixed(2)}`, cw * (i + .5), 38, s, 21)); label(c, '拡大', 46, 540, s, 15); label(c, '人物と並べた大きさ', 92, 872, s, 15);
    },
    // D 個体差
    kin(c, s, hit) {
      const kind = s.kind, nos = V.numbers(s), [w, h] = W.dim({ kind }), k = rate(kind), cols = 6, cw = 1600 / cols, f = W.flags(kind, s.st), up = f.s.up ? 74 : 0, m = min((cw - 34) / (w * k * 1.040), 320 / (h * k + up * .5), 3.200), items = nos.slice(0, 12).map((no, i) => ({ kind, seed: no, ver: s.ver, k, state: s.st, x: cw * (i % cols + .5), y: 402 + 430 * floor(i / cols), m, no, lift: .5 }));
      [406, 836].forEach(y => floor0(c, s, 800, y, 800)); board(c, s, items); items.forEach(it => { label(c, `${it.no}番`, it.x, it.y + 27, s, 15); hit.push({ id: 'no', no: it.no, x: it.x - cw / 2, y: it.y - 370, w: cw, h: 410 }); }); if (A.kinds[kind].unique) label(c, '物語の品なので、どの番号でも同じ姿です', 800, 30, s, 16);
    },
    // E 人物と並べる。0＝一覧、1〜＝1組を大きく
    people(c, s, hit) {
      const big = s.pct / 100, both = s.grow === 'all' ? big : 1;
      const group = (d, x, y, m) => { const out = []; if (s.who) d[1].forEach(([who, dx, dy = 0]) => out.push({ who, x: x + dx * m * (s.grow === 'all' ? big : 1 + (big - 1) * .4), y: y + dy * m, k: big * m })); const top = d[2].find(q => q[0] === 'bench' || q[0] === 'stand'), T = top && W.TOP[top[0]], q = W.TALL / (A.BODY * 1.450);
        d[2].forEach(([kind, dx, dy = 0, state = 'normal', o = {}]) => { if (T && kind === top[0]) out.push({ extra: kind, x, y, m: m * both * q, k: 1 }); else out.push({ ...item(s, kind), state, x: x + dx * m * both * (T ? q : 1), y: T ? y + (T[2] + 7) * m * both * q : y + dy * m, m: m * both, z: T ? y + 1 + dy * .01 : undefined, on: T ? top[0] : undefined, raise: T ? 1e-6 : 0, form: T ? 'table' : undefined, ...o }); }); return out.sort((a, b) => (a.z ?? a.y) - (b.z ?? b.y)); };
      const play = (x, y, k) => { c.save(); c.translate(x, y); c.scale(k, k); c.translate(-800, -703); V.flight(c, s); c.restore(); };
      if (!s.duo) { const items = [], at = i => [205 + (i % 4) * 398, [246, 560, 846][floor(i / 4)]]; V.DUOS.forEach((d, i) => { const [x, y] = at(i); floor0(c, s, x, y + 4, 190); if (!d[2].length) { if (s.who) play(x, y, .355); } else items.push(...group(d, x, y, d[2][0][0] === 'bench' || d[2][0][0] === 'stand' ? .620 : .760)); hit.push({ id: 'duo', i: i + 1, x: x - 190, y: y - 240, w: 380, h: 285 }); }); board(c, s, items); V.DUOS.forEach((d, i) => label(c, d[0], at(i)[0], at(i)[1] + 29, s, 15)); return; }
      const d = V.DUOS[s.duo - 1]; floor0(c, s, 800, 786, 700); if (!d[2].length) play(800, 790, 1.020); else board(c, s, group(d, 800, 780, (/bench|stand/.test(d[2][0][0]) ? 1.650 : 2.150) / max(1, big * (d[1][0][0] === 'hegel' || d[1][0][0] === 'morten' ? 1.080 : .950)))); label(c, d[0], 800, 860, s, 21);
    },
    // F 場面
    scene(c, s, hit) {
      const items = V.sceneItems(s); if (s.bg !== 'place') plain(c, s); W.scene(c, { id: s.place, time: s.time, items, t: s.t, lod: s.lod, q: s.q || 1.500, bg: s.bg === 'place', fresh: true });
      items.slice().sort((a, b) => (a.z ?? a.y) - (b.z ?? b.y)).forEach(it => { if (it.extra) return; const r = W.rect(it, s.t); if (s.guide) guides(c, it, s.t); if (it.kind) { const w = max(r.w, 46), h = max(r.h, 40); hit.push({ id: 'move', it, x: it.x - w / 2, y: r.y + r.h - h, w, h: h + 10 }); if (s.names) label(c, W.NAMES[it.kind] + (it.base ? '' : '（追加）'), it.x, it.y + 24, s, 13); if (it.id === s.pick) P.rr(c, r.x - 8, r.y - 8, r.w + 16, r.h + 16, 10, null, '#ffe9a0', 3); } });
    },
    // G 状態の一覧。comp のときは左に現在の本編
    magic(c, s, hit) {
      const kind = s.kind, sts = Object.keys(W.STATES[kind]), n = sts.length, comp = s.comp, cols = n <= 10 ? 5 : n <= 12 ? 6 : comp ? 5 : ceil(n / 2), rows = ceil(n / cols), cw = 1600 / cols, rh = 900 / rows, k = rate(kind), [w, h] = W.dim({ kind }), m = min((cw - (comp ? 20 : 44)) / (w * k * (comp ? 2.050 : 1.120)), (rh - 112) / (h * k * 1.100), 3.400), items = [];
      sts.forEach((st, i) => { const x = cw * (i % cols + .5), y = rh * floor(i / cols) + rh - 60, f = W.flags(kind, st), g = W.GROW ** f.grown, lift = kind === 'kite' && f.s.up ? 74 * 1.100 : f.s.up ? 74 * .6 : 0, fit = min(1, (rh - 92) / (h * k * m * g * 1.080 + lift), (cw - 24) / (w * k * m * g * (comp ? 2.050 : 1.120)), f.s.hid ? .620 : 1), it = { kind, seed: s.no[kind], state: st, k, m: m * fit, y, lift: (kind === 'kite' ? 1.100 : .6) / (m * fit) }; floor0(c, s, x, y + 4, cw * .46); if (comp) items.push({ ...it, ver: 'now', x: x - cw * .240 }, { ...it, ver: 'e', x: x + cw * .240 }); else items.push({ ...it, ver: s.ver, x }); hit.push({ id: 'st', st, x: x - cw / 2, y: y - rh + 60, w: cw, h: rh }); });
      board(c, s, items); sts.forEach((st, i) => { const x = cw * (i % cols + .5), y = rh * floor(i / cols) + rh - 24, r = A.resolve(kind, W.flags(kind, st).s, W.flags(kind, st)); label(c, W.STATES[kind][st][0], x, y - 5, s, 16); if (s.guide) text(c, r.state, x, y + 14, 11, '#8a5a2a'); });
    },
    // H 形と選択。左は受け渡す形、右は大きくなった物が奥の物をふさぐ場面
    touch(c, s, hit) { V.touch(c, s, hit, { guides, label, head, text, floor0, item, poly }); }
  };
  V.numbers = s => { if (s.list === 'run') return Array.from({ length: 12 }, (_, i) => s.first + i); const q = (A.kinds[s.kind].seeds || []).slice(0, 12); for (let i = 1; q.length < 12; i++) if (!q.includes(i)) q.push(i); return q; };

  /* 2.10 の演技に、新しいトランクを持たせる。演技のコードは変えず、描く間だけ絵の入り口を差し替える。
     ひもの付け根と取っ手の高さは、演技が決めている座標（足もとから 66,-33 と 0,-110 を 1.82 で割った点）に合わせてある */
  V.flight = (c, s) => { if (typeof Plays === 'undefined') return; const old = H.propArt.trunk, t = s.still && !s.t ? 13.200 : s.t % 21; if (s.ver === 'e') H.propArt.trunk = g => A.paint(g, 'trunk', 1, { state: 'normal', up: t > 4.200 && t < 20.500, lod: s.lod, role: 'target' }); try { c.save(); const q = { mode: 'A', t, gear: true, lod: s.lod, level: 3, power: 1 }; Plays.scene(c, q, (who, x, y, h, o = {}) => { const v = { level: 3, lod: s.lod, gear: true, face: 0, power: 1, action: 'idle', t, ...o }; if (!Motion.actions[who].includes(v.action)) v.action = 'idle'; return Motion.draw(c, who, x, y, h, v); }); c.restore(); } finally { H.propArt.trunk = old; } };

  // ---- 形と選択 ----
  V.TRIALS = { bowl: '水鉢がふさぐ禁書', pot: '鉢植えがふさぐ瓶', ladder: '細いはしご' };
  V.trialItems = s => { const k = W.TALL / (A.BODY * 1.450); void k; if (s.trial === 'bowl') return [{ extra: 'chainbook', kind: 'bookpile', x: 1148, y: 590, k: 1, w: 103, h: 112, name: '鎖の本' }, { kind: 'bowl', x: 1015, y: 633, k: A.fit('bowl', 265), seed: 1, state: 'big2', ver: 'e', name: '水鉢' }, { kind: 'bookpile', x: 763, y: 642, k: 1.120, seed: 3, state: 'normal', ver: 'd', name: '本の山' }];
    if (s.trial === 'pot') return [{ kind: 'teacup', x: 1010, y: 434, k: 1.300, seed: 3, state: 'normal', ver: 'd', name: '茶わん', raise: 1e-6 }, { extra: 'jarfrog', kind: 'teacup', x: 1098, y: 433, k: 1, w: 50, h: 60, name: 'カエルの瓶' }, { kind: 'dragonbone', x: 905, y: 432, k: A.fit('dragonbone', 265), seed: 1, state: 'normal', ver: 'e', name: '竜の骨', raise: 1e-6, form: 'table' }, { kind: 'pot', x: 1054, y: 622, k: 1.250, seed: 3, state: 'big2x', ver: 'd', name: '鉢植え' }];
    return [{ kind: 'ladder', x: 1030, y: 640, k: A.fit('ladder', 265), seed: 1, state: 'normal', ver: 'e', name: 'はしご' }, { kind: 'broom', x: 1180, y: 636, k: A.fit('broom', 265), seed: 2, state: 'normal', ver: 'e', name: 'ほうき' }, { kind: 'candle', x: 900, y: 644, k: A.fit('candle', 265), seed: 2, state: 'fire', ver: 'e', name: 'ろうそく' }]; };
  const TINTS = ['#e0457b', '#1f8fd0', '#e59a1a', '#4a9d4a'];
  V.touch = (c, s, hit, { guides, label, head, text, floor0, item, poly }) => {
    const it = item(s, s.kind, { state: s.st, ver: 'e' }), f = W.view({ ...it, flat: true, still: true }), [w, h] = W.dim(it), m = min(560 / (h * f.k + f.h), 520 / (w * f.k), 4.600); floor0(c, s, 400, 770, 380); c.save(); c.translate(400, 740); const q = { ...it, x: 0, y: 0, k: it.k * m, flat: true, still: true, lift: m }; W.shadow(c, q, 0); W.draw(c, q, 0, { lod: s.lod }); if (s.guide !== null) guides(c, q, 0, { words: true }); c.restore(); head(c, '素材が渡す形と点', 400, 56, s, 24);
    const items = V.trialItems(s).map(q => ({ ...q, flat: true, still: true })), b = { x: 800, y: 60, w: 760, h: 770 }, z = 1.500, cx = s.trial === 'pot' ? 1000 : s.trial === 'bowl' ? 1000 : 1040, cy = s.trial === 'pot' ? 470 : 500; c.save(); c.beginPath(); c.rect(b.x, b.y, b.w, b.h); c.clip(); c.fillStyle = '#e9ddc4'; c.fillRect(b.x, b.y, b.w, b.h); c.translate(b.x + b.w / 2, b.y + b.h / 2); c.scale(z, z); c.translate(-cx, -cy); if (s.trial === 'pot') { W.shadow(c, { extra: 'bench', x: 946, y: 550 }, 0); W.draw(c, { extra: 'bench', x: 946, y: 550 }, 0); } items.forEach(q => { if (!q.extra) W.shadow(c, q, 0); W.draw(c, q, 0, { lod: s.lod }); });
    const step = 9, u = b.w / z / 2, v = b.h / z / 2, count = {}; for (let y = cy - v + 4; y < cy + v; y += step) for (let x = cx - u + 4; x < cx + u; x += step) { const i = W.pick(items, x, y, s.how); if (i < 0) continue; count[i] = (count[i] || 0) + 1; c.fillStyle = TINTS[i % 4] + 'cc'; c.beginPath(); c.arc(x, y, 1.900, 0, 7); c.fill(); } items.forEach((q, i) => { const o = W.touchOf(q); c.strokeStyle = TINTS[i % 4]; c.lineWidth = 1.700; if (s.how === 'shape') { poly(c, o.outline); c.stroke(); } }); c.restore(); P.rr(c, b.x, b.y, b.w, b.h, 4, null, '#b89b6a', 2); head(c, `${V.TRIALS[s.trial]}　─　${s.how === 'shape' ? '輪郭と透ける範囲で選ぶ' : '現在の本編の選び方'}`, 1180, 34, s, 20); items.forEach((q, i) => { const x = 850 + i * 178; P.e(c, x, 860, 8, 8, TINTS[i % 4]); text(c, q.name, x + 16, 861, 17, INK, 'left'); });
  };

  V.art = (ctx, w, h, s) => {
    const fit = full(s) ? max(w / 1600, h / 900) : min(w / 1600, h / 900), b = min(w / 1600, h / 900), k = (s.tab === 'scene' ? b : fit) * s.z, ox = w / 2 - 800 * k + s.dx * w, oy = h / 2 - 450 * k + s.dy * h, hit = [];
    ctx.save(); ctx.clearRect(0, 0, w, h); ctx.imageSmoothingQuality = 'high'; A.bank.tick(); A.bank.enter(s.tab + (s.tab === 'scene' ? s.place : ''));
    if (s.bg !== 'alpha' && !full(s)) { ctx.fillStyle = s.bg === 'night' ? '#24233e' : s.bg === 'white' ? '#ffffff' : '#f7f1e2'; ctx.fillRect(0, 0, w, h); const amb = W.ambient(null, s.time); if (amb && s.bg !== 'night') { ctx.save(); ctx.globalCompositeOperation = 'multiply'; ctx.fillStyle = amb; ctx.fillRect(0, 0, w, h); ctx.restore(); } }
    ctx.translate(ox, oy); ctx.scale(k, k); if (full(s)) { ctx.beginPath(); ctx.rect(0, 0, 1600, 900); ctx.clip(); } else if (s.bg !== 'alpha') plain(ctx, s);
    DRAW[s.tab](ctx, s, hit); ctx.restore(); return { k, ox, oy, hit };
  }; void abs;
})(ObjectArt, HV);
