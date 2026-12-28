/* 展示の絵。1600×900 の紙面に、表示条件 s だけから決まる絵を描く。
   戻り値の hit は紙面の座標。押して選ぶ・動かすために使う。 */
((A, H) => {
  'use strict';
  const P = H.pen, W = A.stage, { max, min, ceil, floor, abs, round } = Math, V = A.view = {};
  const FONT = '"Yu Gothic UI","Hiragino Sans",Meiryo,sans-serif', INK = '#3a3450', KEYS = Object.keys(W.KINDS), NATURE = KEYS.filter(k => W.KINDS[k].set === 'nature');
  V.TIMES = { day: '昼', dusk: '夕方', night: '夜' }; V.LODS = { 2: 'High', 1: 'Standard', 0: 'Light' };
  V.PLAIN = { paper: '生成り', white: '白', night: '暗い背景', alpha: '透過' }; V.BGS = { ...V.PLAIN, place: '本編の背景' };
  V.PLACES = { village: 'ミルデ村', town: 'ソルベリの町', hill: '風車の丘', class: 'ウル語教室', forest: 'シダルの森' };
  V.PCT = { 100: '100%', 115: '115%', 130: '130%', 145: '145%' };

  V.base = o => Object.assign({
    tab: 'all', kind: 'well', ver: 'd', rate: 'new', no: Object.fromEntries(KEYS.map(k => [k, W.KINDS[k].seed])), st: 'normal', time: 'day', bg: 'paper', who: true, names: true, guide: false, lod: 2,
    list: 'pick', first: 1, was: false, duo: 0, pct: 100, grow: 'who', place: 'town', plan: 'main', mg: {}, at: {}, pick: '', comp: false, stuff: 'all',
    task: 'town', n: 10, res: '1280×720', cache: true, z: 1, dx: 0, dy: 0, t: 0, still: true
  }, o && o.tab === 'scene' ? { names: false } : {}, o);
  const rate = (s, kind) => s.rate === 'now' ? W.KINDS[kind].now : W.KINDS[kind].k;
  V.rate = rate;

  // ---- 人物との組み合わせ ---- [題, 場所, 立つ位置, 中身]。物は [種類, 横の位置, 縦のずれ, 番号の差]
  V.DUOS = [
    ['フィンと井戸', 'town', [['fin', -112]], [['well', 70, 0]]], ['フィンと街灯', 'town', [['fin', -82]], [['pole', 48, 0]]], ['フィンと道しるべ', 'hill', [['fin', -92]], [['signpost', 58, 4]]],
    ['ロッタと荷車', 'village', [['lotta', -138]], [['cart', 60, 4]]], ['フィンと岩・石', 'forest', [['fin', -112]], [['rock', 26, 0], ['stone', 140, 14]]], ['ニルスと本・本の山', 'class', [['nils', -92]], [['bookpile', 26, 0], ['book', 116, 12]]],
    ['バルドルと木箱・樽', 'town', [['uncle', -140]], [['crate', 34, 6], ['barrel', 138, 0]]], ['ハンネと茶わん', 'town', [['hanne', -92]], [['crate', 52, 2], ['teacup', 48, 3, 0, 'crate']]], ['フィンと鉢植え', 'class', [['fin', -72]], [['pot', 38, 4], ['pot', 104, 12, 1]]],
    ['ニルスといす', 'class', [['nils', -78]], [['chair', 48, 4]]], ['三人と広葉樹', 'hill', [['lotta', -190, 14], ['fin', -92, 22], ['nils', 150, 16]], [['tree', 20, -10]]]
  ];
  // ---- 場面 ---- base:1 は本編の配置をそのまま写した物。0 は見比べるために足した物
  const P0 = (who, x, y, flip) => ({ who, x, y, flip }), K0 = (kind, x, y, seed = 1, base = 1, o) => ({ kind, x, y, seed, base, ...o });
  V.SCENES = {
    village: [K0('cart', 1300, 480), K0('barrels', 770, 500), P0('fin', 400, 580), P0('tilda', 640, 566), P0('yorn', 1010, 580), K0('crate', 905, 512, 1, 0), K0('barrel', 1096, 500, 2, 0), K0('crate', 1172, 516, 3, 0), K0('bush', 565, 470, 3, 0), K0('stone', 1240, 598, 2, 0)],
    town: [...[239, 375, 608, 899, 1040, 1230].map(x => K0('pole', x, 448)), K0('well', 960, 500), P0('fin', 451, 603), P0('uncle', 505, 490), P0('lamper', 700, 560), P0('petter', 1180, 560), P0('hanne', 1420, 520), K0('barrel', 330, 500, 1, 0), K0('crate', 262, 520, 2, 0), K0('barrel', 1290, 500, 4, 0), K0('crate', 812, 520, 1, 0)],
    hill: [K0('signpost', 880, 470), K0('bush', 730, 470), P0('fin', 350, 590), P0('lotta', 222, 552), P0('nils', 118, 602), P0('inga', 1070, 540), K0('tree', 560, 462, 45, 0), K0('stone', 800, 590, 1, 0), K0('stone', 962, 520, 4, 0), K0('bush', 1335, 520, 5, 0), K0('rock', 1450, 588, 2, 0)],
    class: [K0('pot', 640, 560), K0('stone', 780, 600), K0('teacup', 1010, 560), K0('book', 960, 610), K0('chair', 1330, 560), P0('fin', 400, 585), P0('lotta', 272, 547), P0('nils', 160, 597), P0('morten', 1130, 500), K0('bookpile', 520, 530, 2, 0), K0('pot', 1440, 548, 3, 0), K0('chair', 900, 520, 2, 0)],
    forest: [K0('log', 1020, 598), P0('fin', 350, 590), P0('lotta', 222, 552), P0('nils', 118, 602), K0('tree', 640, 470, 15, 0), K0('tree', 1300, 476, 81, 0), K0('bush', 500, 500, 2, 0), K0('rock', 820, 520, 1, 0), K0('stone', 700, 606, 3, 0), K0('bush', 1160, 530, 4, 0), K0('log', 1420, 600, 5, 0), K0('stone', 930, 532, 2, 0)]
  };
  V.sceneItems = s => {
    const n = {}; return V.SCENES[s.place].map(d => { const key = d.who || d.kind, id = key + (n[key] = (n[key] || 0) + 1), big = s.pct / 100, m = d.who ? big : rate(s, d.kind) * (s.grow === 'all' ? big : 1); return { ...d, id, k: m, ver: d.who ? undefined : s.ver === 'b' && !A.old[d.kind] ? 'now' : s.ver, state: d.who ? undefined : s.mg[id] || 'normal', still: s.still, ...(s.at[id] || {}) }; })
      .filter(it => (it.who ? s.who : s.plan === 'more' || it.base));
  };

  // ---- 字と枠 ----
  const text = (c, str, x, y, size = 20, col = INK, align = 'center', w = 600) => { c.fillStyle = col; c.font = `${w} ${size}px ${FONT}`; c.textAlign = align; c.textBaseline = 'middle'; c.fillText(str, x, y); };
  const dark = s => s.bg === 'night' || s.time === 'night' && s.bg !== 'alpha', full = s => s.tab === 'scene' && s.bg === 'place' || s.tab === 'people' && s.duo > 0 && s.bg === 'place';
  V.full = full;
  const label = (c, str, x, y, s, size = 19) => { if (!s.names) return; c.save(); c.font = `600 ${size}px ${FONT}`; const w = c.measureText(str).width + 22; P.rr(c, x - w / 2, y - size * .78, w, size * 1.56, 7, dark(s) ? '#272544d8' : '#fffaeee6', dark(s) ? '#e4bb7366' : '#cdb99299', 1); text(c, str, x, y + 1, size, dark(s) ? '#ffe9bd' : INK); c.restore(); };
  const head = (c, str, x, y, s, size = 23, align = 'center') => { if (s.names) text(c, str, x, y, size, dark(s) ? '#ffe9bd' : INK, align, 700); };
  // 無地のときの地面。物が宙に浮いて見えないよう、広い影だけを敷く
  const floor0 = (c, s, x, y, w) => { if (s.bg === 'alpha') return; const g = c.createRadialGradient(0, 0, 0, 0, 0, w); g.addColorStop(0, s.bg === 'night' ? '#4a4a7a55' : '#a9976b3a'); g.addColorStop(1, '#a9976b00'); c.save(); c.translate(x, y); c.scale(1, .13); c.fillStyle = g; c.beginPath(); c.arc(0, 0, w, 0, 7); c.fill(); c.restore(); };
  const plain = (c, s) => { if (s.bg === 'alpha') return; c.fillStyle = s.bg === 'night' ? '#24233e' : s.bg === 'white' ? '#ffffff' : '#f7f1e2'; c.fillRect(0, 0, 1600, 900); };
  function guides(c, it, t) {
    const r = W.rect(it, t), v = W.view(it, t); c.save(); c.lineWidth = 1.5; c.setLineDash([6, 4]); c.strokeStyle = '#2f7fd6'; c.strokeRect(r.x, r.y, r.w, r.h);
    if (!it.who) { const b = it.kind === 'tree' || it.ver !== 'now' ? A.bounds(it.kind, it.seed, { was: it.ver === 'b' }) : null; if (b) { c.strokeStyle = '#7d7796'; c.strokeRect(it.x + b.x * v.k, it.y - v.h + b.y * v.k, b.w * v.k, b.h * v.k); } const w = max(r.w, 52), h = max(r.h, 44); c.setLineDash([]); c.strokeStyle = '#d88a1f'; c.strokeRect(it.x - w / 2, r.y + r.h - h, w, h + 14); }
    c.setLineDash([]); c.strokeStyle = '#d6304a'; c.lineWidth = 2; c.beginPath(); c.moveTo(it.x - 13, it.y); c.lineTo(it.x + 13, it.y); c.moveTo(it.x, it.y - 9); c.lineTo(it.x, it.y + 9); c.stroke(); c.restore();
  }
  // 無地の紙へ並べる。z は拡大。影 → 絵 → 目盛りの順
  function shelf(c, s, items, z = 1) { items.forEach(({ x, y, m = 1, ...it }) => { c.save(); c.translate(x, y); c.scale(m * z, m * z); const q = { ...it, x: 0, y: 0, flat: true, still: s.still }; W.shadow(c, q, s.t + x); W.draw(c, q, s.t + x, { lod: s.lod }); if (s.guide) guides(c, q, s.t + x); c.restore(); }); }
  const shade = (c, s, items) => s.bg !== 'alpha' && W.light(c, null, s.time, items.map(({ x, y, m = 1, ...it }) => ({ ...it, x, y, k: (it.k || 1) * m, flat: true, still: s.still })), s.t);
  const board = (c, s, items) => { shelf(c, s, items); shade(c, s, items); };
  // 枠に収めるための、絵の幅と左右のずれ。広葉樹は番号ごとに枝ぶりが違い、幹が絵の中央に来ない
  const span = (kind, seed, ver = 'd') => { if (kind === 'bush') return { w: 128, mid: 0 }; if (kind !== 'tree') return { w: W.dim({ kind })[0], mid: 0 }; if (ver === 'now') return { w: 270, mid: 0 }; const b = A.bounds(kind, seed, { was: ver === 'b' ? 'b' : '' }); return { w: b.w, mid: b.x + b.w / 2 }; };
  const item = (s, kind, o) => ({ kind, seed: s.no[kind], state: 'normal', ver: s.ver === 'b' && !A.old[kind] ? 'now' : s.ver, k: rate(s, kind), ...o });
  const wide = it => (it.who ? 104 : (it.kind === 'tree' && it.ver !== 'now' ? A.bounds('tree', it.seed, { was: it.ver === 'b' }).w - 60 : W.dim(it)[0]) * (it.k || 1)) * (it.m || 1);
  // 実際の縮尺のまま、足もとをそろえて横一列に並べる
  function line(items, y, x0 = 60, x1 = 1540) { const sum = items.reduce((n, it) => n + wide(it), 0), gap = (x1 - x0 - sum) / items.length; let x = x0 + gap / 2; return items.map(it => { const w = wide(it), r = { ...it, x: x + w / 2, y }; x += w + gap; return r; }); }

  const DRAW = {
    // A 全素材。どれも同じ縮尺
    all(c, s, hit) {
      const rows = [[['tree', 'well', 'pole', 'signpost', 'cart'], 366], [['barrels', 'crate', 'barrel', 'chair', 'rock', 'log'], 642], [['bush', 'stone', 'pot', 'book', 'bookpile', 'teacup'], 842]], out = [];
      rows.forEach(([ks, y], i) => { const its = ks.map(k => item(s, k)); if (s.who) its.unshift({ who: ['fin', 'lotta', 'nils'][i], k: i === 2 ? .001 : s.pct / 100 }); const l = line(i === 2 ? its.filter(q => !q.who) : its, y); floor0(c, s, 800, y + 4, 800); l.forEach(it => { if (it.kind === 'tree') it.x -= span('tree', it.seed, it.ver).mid * it.k * .6; }); out.push(...l); });
      board(c, s, out); out.forEach(it => { if (!it.kind) return; label(c, W.NAMES[it.kind], it.x, it.y + 28, s, 17); const w = max(110, wide(it)), h = W.dim(it)[1] * it.k; hit.push({ id: 'kind', kind: it.kind, x: it.x - w / 2, y: it.y - h, w, h: h + 40 }); });
    },
    // B 1点を大きく。右は通常の表示と同じ大きさ
    one(c, s, hit) {
      const it = item(s, s.kind, { state: s.st }), f = W.view({ ...it, flat: true, still: true }), h = W.dim(it)[1], { w, mid } = span(s.kind, it.seed, it.ver), tall = h * f.k + f.h, m = min(620 / tall, 700 / (w * f.k), 6), n = min(1, 560 / tall);
      floor0(c, s, 500, 770, 460); floor0(c, s, 1240, 770, 330); const main = [{ ...it, x: 500 - mid * f.k * m, y: 760, m }]; if (s.who) main.push({ who: 'fin', x: 1240 - max(66, w * f.k * n / 2 + 20), y: 760, k: n }); main.push({ ...it, x: 1240 + (s.who ? 70 : 0) - mid * f.k * n, y: 762, m: n });
      board(c, s, main); head(c, W.STATES[s.kind][s.st][0], 500, 66, s, 27); label(c, `×${(m).toFixed(1)}`, 500, 822, s); label(c, n < 1 ? `通常の${round(n * 100)}%` : '通常の大きさ', 1240, 822, s);
      if (A.kinds[s.kind].shape && s.ver === 'd') { const g = A.kinds[s.kind].shape(it.seed).name; if (g) text(c, g, 500, 102, 18, dark(s) ? '#e9d7a8' : '#7a6a55'); }
    },
    // C 新旧。上は拡大、下は通常の大きさ。倍率・足もと・状態・明るさをそろえる
    versus(c, s) {
      const kind = s.kind, d = W.KINDS[kind], old = A.old[kind], cols = old ? [['now', '現在の本編', d.now], ['b', '3.0-B', d.k], ['d', '3.0-D', d.k]] : d.k !== d.now ? [['now', `現在の本編 ×${d.now.toFixed(2)}`, d.now], ['d', `3.0-D ×${d.now.toFixed(2)}（現在の配置倍率）`, d.now], ['d', `3.0-D ×${d.k.toFixed(2)}（${d.fixed ? '採用' : '提案'}）`, d.k]] : [['now', '現在の本編', d.now], ['d', '3.0-D', d.k]];
      const n = cols.length, cw = 1600 / n, top = cols[n - 1][2], probe = W.view({ kind, state: s.st, k: top, flat: true, still: true, x: 0, y: 0 }), h = W.dim({ kind })[1], sp = cols.map(q => span(kind, s.no[kind], q[0])), w = max(...sp.map(q => q.w)), tall = h * probe.k + probe.h, m = min(400 / tall, (cw - 90) / (w * probe.k * (kind === 'signpost' || kind === 'cart' ? 1.12 : 1)), 5.5), nz = min(1, 290 / tall, (cw - 160) / (w * probe.k + (s.who ? 130 : 0)));
      const items = []; cols.forEach(([ver, , k], i) => { const x = cw * (i + .5), it = { kind, seed: s.no[kind], state: s.st, ver, k }; floor0(c, s, x, 506, cw * .46); floor0(c, s, x, 838, cw * .4); const off = sp[i].mid * probe.k; items.push({ ...it, x: x - off * m, y: 500, m }); const half = w * probe.k * nz / 2; if (s.who) items.push({ who: 'fin', x: x - half - 24, y: 834, k: nz }); items.push({ ...it, x: x + (s.who ? 52 : 0) - off * nz, y: 834, m: nz }); });
      board(c, s, items); c.strokeStyle = '#cdb99288'; c.lineWidth = 1; for (let i = 1; i < n; i++) { c.beginPath(); c.moveTo(cw * i, 30); c.lineTo(cw * i, 870); c.stroke(); } cols.forEach(([, str], i) => head(c, str, cw * (i + .5), 42, s, 21));
      label(c, `×${m.toFixed(1)}`, 60, 540, s, 15); label(c, nz < 1 ? `通常の${round(nz * 100)}%` : '通常の大きさ', 78, 872, s, 15);
    },
    // D 個体差。was のときは、上下で同じ番号の 3.0-B と 3.0-D
    kin(c, s, hit) {
      const kind = s.kind, pair = s.was && A.old[kind], cols = pair || kind !== 'teacup' ? 6 : 6, nos = V.numbers(s), h = kind === 'tree' ? 330 : W.dim({ kind })[1], off = (no, ver) => span(kind, no, ver).mid, shown = nos.slice(0, pair ? 6 : 12), w = kind === 'tree' ? max(...shown.flatMap(no => (pair ? ['b', 'd'] : [s.ver]).map(q => span(kind, no, q).w))) : W.dim({ kind })[0], k = rate(s, kind), cw = 1600 / cols, m = min((cw - 34) / (w * k), 330 / (h * k), 3.4), items = [];
      nos.slice(0, pair ? 6 : 12).forEach((no, i) => { const x = cw * (i % cols + .5), row = floor(i / cols); if (pair) ['b', 'd'].forEach((ver, r) => items.push({ kind, seed: no, ver, k, state: s.st, x: x - off(no, ver) * k * m, y: 402 + 430 * r, m, no })); else items.push({ kind, seed: no, ver: s.ver === 'b' && !A.old[kind] ? 'now' : s.ver, k, state: s.st, x: x - off(no, s.ver) * k * m, y: 402 + 430 * row, m, no }); });
      [406, 836].forEach(y => floor0(c, s, 800, y, 800)); board(c, s, items);
      items.forEach(it => { const G = it.ver === 'd' && A.kinds[kind].shape(it.seed), name = G && (G.name || G.form); label(c, `${it.no}番${typeof name === 'string' && /[ぁ-龠]/.test(name) ? '　' + name : ''}`, it.x, it.y + 27, s, 15); hit.push({ id: 'no', no: it.no, x: it.x - cw / 2, y: it.y - 370, w: cw, h: 410 }); });
      if (pair) { head(c, '3.0-B', 14, 26, s, 19, 'left'); head(c, '3.0-D', 14, 458, s, 19, 'left'); }
    },
    // E 人物と並べる。0＝一覧、1〜＝1組を大きく
    people(c, s, hit) {
      const big = s.pct / 100, both = s.grow === 'all' ? big : 1;
      const group = (d, x, y, m) => { const out = []; if (s.who) d[2].forEach(([who, dx, dy = 0]) => out.push({ who, x: x + dx * m * (s.grow === 'all' ? big : 1) * (s.grow === 'who' ? 1 + (big - 1) * .35 : 1), y: y + dy * m, k: big * m })); d[3].forEach(([kind, dx, dy = 0, no = 0, on]) => out.push({ ...item(s, kind), seed: s.no[kind] + no, x: x + dx * m * both, y: y + dy * m, m: m * both, raise: on ? 47 * rate(s, on) : 0 })); return out.sort((a, b) => a.y - b.y); };
      if (!s.duo) { const items = [], at = i => [i === 10 ? 1180 : 205 + (i % 4) * 398, 262 + floor(i / 4) * 292]; V.DUOS.forEach((d, i) => { const [x, y] = at(i); floor0(c, s, x, y + 4, i === 10 ? 330 : 190); items.push(...group(d, x, y, i === 10 ? .84 : .8)); hit.push({ id: 'duo', i: i + 1, x: x - (i === 10 ? 330 : 190), y: y - 240, w: i === 10 ? 660 : 380, h: 285 }); }); board(c, s, items); V.DUOS.forEach((d, i) => label(c, d[0], at(i)[0], at(i)[1] + 31, s, 15)); return; }
      const d = V.DUOS[s.duo - 1];
      if (s.bg === 'place') { // 本編の背景の中で。カメラを寄せるので、人物も物も背景も同じ倍率で大きくなる
        const at = { town: [800, 575], hill: [560, 590], village: [560, 585], forest: [640, 590], class: [720, 590] }[d[1]], tall = max(...d[2].map(q => W.TALL * Folio.data[q[0]].scale)) * big, z = d[3][0][0] === 'tree' ? 1.55 / max(1, big * .9) : min(2, 640 / tall); c.save(); c.scale(z, z); c.translate(800 / z - at[0], 730 / z - at[1]);
        const its = group(d, at[0], at[1], 1).map(({ m = 1, ...it }) => ({ ...it, k: it.k * m, raise: (it.raise || 0) * m, still: s.still })); W.scene(c, { id: d[1], time: s.time, items: its, t: s.t, lod: s.lod, q: min(2, z) }); if (s.guide) its.forEach(it => guides(c, it, s.t)); c.restore();
      } else { const m = (d[3][0][0] === 'tree' ? 2 : 2.35) / max(1, big * (d[2][0][0] === 'uncle' ? 1.1 : .95)), its = group(d, 800, 780, m); floor0(c, s, 800, 786, 700); board(c, s, its); }
      label(c, d[0], 800, 860, s, 21);
    },
    // F 場面
    scene(c, s, hit) {
      const items = V.sceneItems(s); if (s.bg !== 'place') plain(c, s); W.scene(c, { id: s.place, time: s.time, items, t: s.t, lod: s.lod, q: s.q || 1.5, bg: s.bg === 'place', fresh: s.ver !== 'now' });
      items.slice().sort((a, b) => a.y - b.y).forEach(it => { const r = W.rect(it, s.t); if (s.guide) guides(c, it, s.t); if (it.kind) { const w = max(r.w, 46), h = max(r.h, 40); hit.push({ id: 'move', it, x: it.x - w / 2, y: r.y + r.h - h, w, h: h + 10 }); if (s.names) label(c, W.NAMES[it.kind] + (it.base ? '' : '（追加）'), it.x, it.y + 24, s, 13); if (it.id === s.pick) { c.save(); c.strokeStyle = '#fff3bd'; c.lineWidth = 3; c.setLineDash([10, 7]); P.rr(c, r.x - 8, r.y - 8, r.w + 16, r.h + 16, 10, null, '#ffe9a0', 3); c.restore(); } } });
    },
    // G 状態の一覧。comp のときは左に現在の本編
    magic(c, s, hit) {
      const kind = s.kind, sts = Object.keys(W.STATES[kind]), n = sts.length, comp = s.comp && s.ver !== 'now', cols = n <= 4 ? n : n <= 6 ? 3 : n <= 8 ? 4 : n <= 10 ? 5 : comp ? 5 : ceil(n / 2) > 6 ? 5 : 6, rows = ceil(n / cols), cw = 1600 / cols, rh = 900 / rows, k = rate(s, kind), h = W.dim({ kind })[1], { w, mid } = span(kind, s.no[kind], s.ver);
      const m = min((cw - (comp ? 30 : 50)) / (w * k * (comp ? 2.05 : 1.05)), (rh - 105) / (h * k * 1.05), 4), items = [];
      sts.forEach((st, i) => { const x = cw * (i % cols + .5), y = rh * floor(i / cols) + rh - 56, f = W.flags(kind, st), g = W.GROW ** f.grown, fit = min(1, (rh - 80) / (h * k * m * g + (f.s.up ? 74 * .8 : 0)), (cw - 24) / (w * k * m * g * (comp ? 2.05 : 1.1)), f.s.hid ? .62 : 1), it = { kind, seed: s.no[kind], state: st, k, m: m * fit, y, lift: .8 / max(m, .8) }; floor0(c, s, x, y + 4, cw * .46); if (comp) items.push({ ...it, ver: 'now', x: x - cw * .235 }, { ...it, ver: s.ver, x: x + cw * .235 }); else items.push({ ...it, ver: s.ver, x: x - mid * k * g * it.m }); hit.push({ id: 'st', st, x: x - cw / 2, y: y - rh + 60, w: cw, h: rh }); });
      board(c, s, items); sts.forEach((st, i) => label(c, W.STATES[kind][st][0], cw * (i % cols + .5), rh * floor(i / cols) + rh - 22, s, 16));
    },
    matter(c, s, hit) { V.matter(c, s, hit, { plain, floor0, label, head, text, dark, item, board, shelf }); }
  };
  // 個体差で並べる番号。「代表」は素材ごとに決めた確認用の番号（広葉樹は 45・15・81 を先頭に置く）
  V.numbers = s => { if (s.list === 'run') return Array.from({ length: 12 }, (_, i) => s.first + i); const q = (A.kinds[s.kind].seeds || []).slice(0, 12); for (let i = 1; q.length < 12; i++) if (!q.includes(i)) q.push(i); return q; };

  V.art = (ctx, w, h, s) => {
    const fit = full(s) ? max(w / 1600, h / 900) : min(w / 1600, h / 900), b = min(w / 1600, h / 900), k = (s.tab === 'scene' ? b : fit) * s.z, ox = w / 2 - 800 * k + s.dx * w, oy = h / 2 - 450 * k + s.dy * h, hit = [];
    ctx.save(); ctx.clearRect(0, 0, w, h); ctx.imageSmoothingQuality = 'high'; A.bank.tick(); A.bank.enter(s.tab + (s.tab === 'scene' ? s.place : ''));
    if (s.bg !== 'alpha' && !full(s)) { ctx.fillStyle = s.bg === 'night' ? '#24233e' : s.bg === 'white' ? '#ffffff' : '#f7f1e2'; ctx.fillRect(0, 0, w, h); const amb = W.ambient(null, s.time); if (amb && s.bg !== 'night') { ctx.save(); ctx.globalCompositeOperation = 'multiply'; ctx.fillStyle = amb; ctx.fillRect(0, 0, w, h); ctx.restore(); } }
    ctx.translate(ox, oy); ctx.scale(k, k); if (full(s)) { ctx.beginPath(); ctx.rect(0, 0, 1600, 900); ctx.clip(); } else if (s.bg !== 'alpha') plain(ctx, s);
    DRAW[s.tab](ctx, s, hit); ctx.restore(); return { k, ox, oy, hit };
  };
})(ObjectArt, HV);
