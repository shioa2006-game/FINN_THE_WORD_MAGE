/* 『言葉の魔法使いフィン』 魔法の見た目（Phase 4.3）。window.MagicArt
   このファイルは tools/bundle.py が art/ から作る。直すときは art/ を直して作り直す。
   先に要るもの：ObjectArt（lab/object-art-phase3-0-h/kit/objects.js）、ObjectArt.vivid（lab/visual-polish-phase4-2/kit/vivid.js）、HV.pen・HV.objects・HV.castArt・HV.stage
   使い方と本編への差し込み方は INTEGRATION_GUIDE.md */

// ==== base.js ====
/* 魔法の見た目の土台（Phase 4.3）。window.MagicArt に、状態変化・発動・飛翔・着弾の描画をまとめる。
   先に要るもの：lab/object-art-phase3-0-h/kit/objects.js（ObjectArt）、lab/visual-polish-phase4-2/kit/vivid.js（ObjectArt.vivid）、js/pen.js（HV.pen）

   ・判定・保存・状態の値には触れない。渡された旗（e.s など）を読んで描くだけ
   ・乱数は番号から決める。同じ時刻なら、いつ描いても同じ絵になる
   ・K.on = false にすると、呼び出し側は元の描き方へ戻る */
(() => {
  'use strict';
  const A = window.ObjectArt, V = A.vivid, { clamp, lerp, alpha, mix, TAU } = A, { sin, cos, PI, max, min, floor, ceil, hypot } = Math;
  const K = window.MagicArt = { on: true, version: '4.3', stats: { wear: 0, skin: 0, form: 0 } };
  // 着弾と飛翔は spell.js・burst.js が上書きする。読まれていないときは、呼び出し側の元の絵が出る
  K.impact = () => false; K.finish = K.clearHits = () => {}; K.trail = null; K.takes = () => false; K.begin = () => {};
  K.calm = () => !!window.HV?.opts?.calm;
  // 0〜1 の決まった乱数
  const H = K.hash = i => { const a = sin(127.1 * i + 311.7) * 43758.5453; return a - floor(a); };
  K.smooth = u => { u = clamp(u, 0, 1); return u * u * (3 - 2 * u); };
  K.out = u => 1 - (1 - clamp(u, 0, 1)) ** 3;
  K.back = u => { u = clamp(u, 0, 1); return 1 + 2.4 * (u - 1) ** 3 + 1.4 * (u - 1) ** 2; };
  K.bell = u => u <= 0 || u >= 1 ? 0 : sin(u * PI);
  K.gone = (u, a) => 1 - K.smooth((u - a) / (1 - a)); // a から 1 にかけて消える

  // ---- 言葉の色 ---- [明るい, 主, 影, 縁]。飛んでいく言葉・着弾・しみこむ光で同じ色を使う
  K.INK = {
    ruf: ['#f2fffb', '#93efe0', '#43a9a8', '#1f5a6a'], ig: ['#fff3b8', '#ff9a3c', '#dd4a22', '#6e1c22'], ak: ['#f0fdff', '#74cdf5', '#2f86cc', '#1d3f7c'],
    gran: ['#fbeaff', '#d99bf5', '#9157c4', '#43256a'], som: ['#eeeaff', '#a9a2f4', '#6a60c4', '#2e2a66'], sil: ['#f4ffd2', '#a5dd62', '#4f9a44', '#1f4a2c'],
    tera: ['#fff3dc', '#dcb68a', '#9a7558', '#4a3238'], sana: ['#fff0f4', '#ff9dbb', '#dd5c86', '#6c2446'], vel: ['#effcff', '#7fe0fa', '#3a9fd0', '#1c4a74'],
    lumi: ['#fffef0', '#ffe884', '#e9b13a', '#7a4c1c'], ami: ['#fff2dc', '#ffb574', '#e87a4c', '#6e2c2e'], tor: ['#fffde0', '#ffe04a', '#cf9a1c', '#4a2c62'],
    vita: ['#fff0f6', '#ffa2cf', '#e0609c', '#6a2450'], nil: ['#f1f2ff', '#adb4ff', '#6a70cc', '#2a2c66'], non: ['#f6f0ff', '#d8c8ff', '#9a86d8', '#3a2c66']
  };

  // ---- 小さな筆 ----
  // 先と元が細くなる線。q は点の並び、w は中ほどの太さ
  K.ribbon = (c, q, w, col, a0 = 0, a1 = 0) => {
    const n = q.length - 1, L = [], R = [];
    for (let i = 0; i <= n; i++) { const a = q[max(0, i - 1)], b = q[min(n, i + 1)], d = hypot(b[0] - a[0], b[1] - a[1]) || 1, u = i / n, z = w * .5 * (u < .5 ? lerp(a0, 1, sin(u * PI)) : lerp(a1, 1, sin(u * PI))), nx = -(b[1] - a[1]) / d * z, ny = (b[0] - a[0]) / d * z; L.push([q[i][0] + nx, q[i][1] + ny]); R.push([q[i][0] - nx, q[i][1] - ny]); }
    c.beginPath(); c.moveTo(L[0][0], L[0][1]); for (let i = 1; i <= n; i++) c.lineTo(L[i][0], L[i][1]); for (let i = n; i >= 0; i--) c.lineTo(R[i][0], R[i][1]); c.closePath(); c.fillStyle = col; c.fill();
  };
  K.star = (c, x, y, r, col, rot = 0, thin = .2) => { c.save(); c.translate(x, y); c.rotate(rot); c.fillStyle = col; c.fill(A.soft.starPath(0, 0, r, 4, thin)); c.restore(); };
  // やわらかい光。グラデーションは作り置きの画像を使い、毎回は計算しない
  const glows = new Map();
  K.glow = (c, x, y, r, col, a = 1) => {
    if (a <= .01 || r <= 0) return; let p = glows.get(col);
    if (!p) { p = document.createElement('canvas'); p.width = p.height = 96; const g = p.getContext('2d'), q = g.createRadialGradient(48, 48, 0, 48, 48, 48); q.addColorStop(0, alpha(col, 1)); q.addColorStop(.35, alpha(col, .55)); q.addColorStop(.7, alpha(col, .16)); q.addColorStop(1, alpha(col, 0)); g.fillStyle = q; g.fillRect(0, 0, 96, 96); if (glows.size > 40) glows.delete(glows.keys().next().value); glows.set(col, p); }
    const o = c.globalAlpha; c.globalAlpha = o * min(1, a); c.drawImage(p, x - r, y - r, r * 2, r * 2); c.globalAlpha = o;
  };
  // しずく。上がとがり、下が重い。a は傾き
  const DROP = A.pathOf(p => { p.moveTo(0, -1.5); p.bezierCurveTo(.25, -.8, .92, -.3, .86, .3); p.bezierCurveTo(.8, .95, -.8, .95, -.86, .3); p.bezierCurveTo(-.92, -.3, -.25, -.8, 0, -1.5); p.closePath(); });
  K.drop = (c, x, y, r, a = 1, tilt = 0, sy = 1) => {
    if (r <= .1 || a <= .01) return; c.save(); c.translate(x, y); c.rotate(tilt); c.scale(r, r * sy); const o = c.globalAlpha; c.globalAlpha = o * a;
    c.fillStyle = '#2f7fc0'; c.fill(DROP); c.scale(.8, .8); c.fillStyle = '#a5e2fa'; c.fill(DROP); c.fillStyle = '#ffffff'; c.beginPath(); c.ellipse(-.28, .02, .22, .42, .3, 0, TAU); c.fill(); c.restore();
  };
  K.heart = (c, x, y, r, col, rot = 0, edge) => { c.save(); c.translate(x, y); c.rotate(rot); c.scale(r / 10, r / 10); c.beginPath(); c.moveTo(0, 9); c.bezierCurveTo(-22, -6, -7, -15, 0, -5); c.bezierCurveTo(7, -15, 22, -6, 0, 9); c.closePath(); if (edge) { c.strokeStyle = edge; c.lineWidth = 2.6; c.stroke(); } c.fillStyle = col; c.fill(); c.fillStyle = 'rgba(255,255,255,.7)'; c.beginPath(); c.ellipse(-5.4, -5.4, 2.4, 1.6, -.6, 0, TAU); c.fill(); c.restore(); };
  // ひし形の結晶（雪の粒）
  K.flake = (c, x, y, r, a, col = '#ffffff', edge = '#5aa6da') => {
    if (a <= .02) return; const o = c.globalAlpha; c.save(); c.globalAlpha = o * a; c.translate(x, y); c.lineCap = 'round';
    for (const [w, k] of [[r * .34, edge], [r * .17, col]]) { c.strokeStyle = k; c.lineWidth = w; c.beginPath(); for (let i = 0; i < 6; i++) { const t = i * PI / 3 + .26, X = cos(t), Y = sin(t); c.moveTo(0, 0); c.lineTo(X * r, Y * r); for (const s of [-1, 1]) { c.moveTo(X * r * .55, Y * r * .55); c.lineTo(X * r * .55 + cos(t + s * .9) * r * .34, Y * r * .55 + sin(t + s * .9) * r * .34); } } c.stroke(); }
    c.restore();
  };

  // ---- 質感の版 ---- つなぎ目のない模様を1度だけ作り、繰り返して使う
  const N = 160, tiles = {};
  const noise = (seed, oct) => { const f = new Float32Array(N * N); let amp = 1, sum = 0; for (const s of oct) { const g = N / s, v = i => H(i + seed * 17.3 + s * 1.7); for (let y = 0; y < N; y++) { const gy = y / g, y0 = floor(gy), fy = K.smooth(gy - y0); for (let x = 0; x < N; x++) { const gx = x / g, x0 = floor(gx), fx = K.smooth(gx - x0), a = (p, q) => v((p % s) + (q % s) * 57); f[y * N + x] += amp * lerp(lerp(a(x0, y0), a(x0 + 1, y0), fx), lerp(a(x0, y0 + 1), a(x0 + 1, y0 + 1), fx), fy); } } sum += amp; amp *= .55; } for (let i = 0; i < f.length; i++) f[i] /= sum; return f; };
  const plate = paint => { const cv = document.createElement('canvas'); cv.width = cv.height = N; const g = cv.getContext('2d'), im = g.createImageData(N, N); paint(im.data); g.putImageData(im, 0, 0); return cv; };
  const MAKE = {
    // すす：濃い所と薄い所がある、かすれた黒茶
    soot: () => { const a = noise(3, [4, 9, 20, 40]), b = noise(8, [24, 53]); return plate(d => { for (let i = 0; i < a.length; i++) { const k = K.smooth((a[i] - .40) / .2) * (.62 + .38 * b[i]); d[i * 4] = 52 + b[i] * 26; d[i * 4 + 1] = 32 + b[i] * 18; d[i * 4 + 2] = 34 + b[i] * 14; d[i * 4 + 3] = k * 255; } }); },
    // 石の肌：細かいざらつきと、うすい斑
    stone: () => { const a = noise(5, [5, 11, 24, 53, 80]), b = noise(12, [80, 160]); return plate(d => { for (let i = 0; i < a.length; i++) { const v = clamp((a[i] - .5) * 1.7 + (b[i] - .5) * .85, -1, 1); d[i * 4] = d[i * 4 + 1] = v > 0 ? 255 : 40; d[i * 4 + 2] = v > 0 ? 246 : 62; d[i * 4 + 3] = Math.abs(v) * 150; } }); },
    // 霜：白い粉。粒が立つ
    frost: () => { const a = noise(21, [7, 18, 40]), b = noise(26, [80, 160]); return plate(d => { for (let i = 0; i < a.length; i++) { const k = K.smooth((a[i] * .7 + b[i] * .5 - .42) / .3); d[i * 4] = 236 + b[i] * 19; d[i * 4 + 1] = 248; d[i * 4 + 2] = 255; d[i * 4 + 3] = k * 255; } }); }
  };
  K.tile = name => tiles[name] || (tiles[name] = MAKE[name]());
  // 模様を塗りとして使う。scale は1マスの大きさ（絵の座標での長さ）
  K.pattern = (c, name, size = 150, ox = 0, oy = 0) => { const p = c.createPattern(K.tile(name), 'repeat'); p.setTransform?.(new DOMMatrix([size / N, 0, 0, size / N, ox, oy])); return p; };
  K.warm = () => { Object.keys(MAKE).forEach(K.tile); };
  K.V = V; K.A = A;
})();

// ==== matter.js ====
/* 素材と体形の台帳。新しい対象は、ここに1行足すだけで全部の状態に対応する（足さなくても SKIN.other で描ける）。
   K.matter.add('種類', { skin:'fur', face:[x,y,r], … })
     skin … 素材の名前（下の SKIN）
     face … 顔のまんなかと半径。体の高さを1とした割合で、足もとが 0・上がマイナス。火・つる・こげ・雷はここを避ける
     eyes … 命が宿ったときに目を付ける場所（割合）。省くと、体のいちばん広い所を探して付ける
     mouth … 白い息が出る向き。1 右、-1 左、0 正面 */
(K => {
  'use strict';
  /* burn … 炎の [量, 大きさ, 燃え方]  soot … こげの濃さ  wet … 水を吸う度合い（1 は布・毛、0 は金属・ガラス）
     bolt … 雷ののりやすさ  bristle … 雷で毛が立つ  gloss … ぬれたときの光の強さ */
  const SKIN = {
    person:  { burn: [.62, .62, 'lick'], soot: .62, wet: .75, bolt: 1, bristle: 1, gloss: .8 },
    fur:     { burn: [.8, .72, 'lick'], soot: .8, wet: 1, bolt: 1.1, bristle: 1.5, gloss: .55 },
    feather: { burn: [.7, .7, 'lick'], soot: .75, wet: .6, bolt: 1, bristle: 1.2, gloss: .7 },
    scale:   { burn: [.7, .75, 'lick'], soot: .6, wet: .25, bolt: .9, bristle: 0, gloss: 1 },
    plant:   { burn: [1, .95, 'leap'], soot: 1, wet: .35, bolt: .7, bristle: 0, gloss: .95 },
    wood:    { burn: [1, 1, 'leap'], soot: 1, wet: .8, bolt: .8, bristle: 0, gloss: .55 },
    paper:   { burn: [1, .85, 'leap'], soot: 1, wet: 1, bolt: .7, bristle: 0, gloss: .3 },
    cloth:   { burn: [.95, .85, 'leap'], soot: .95, wet: 1, bolt: .8, bristle: 0, gloss: .4 },
    metal:   { burn: [.5, .6, 'cling'], soot: .5, wet: 0, bolt: 1.7, bristle: 0, gloss: 1.25 },
    stone:   { burn: [.5, .55, 'cling'], soot: .55, wet: .55, bolt: .5, bristle: 0, gloss: .7 },
    clay:    { burn: [.6, .6, 'cling'], soot: .6, wet: .3, bolt: .7, bristle: 0, gloss: .95 },
    glass:   { burn: [.5, .55, 'cling'], soot: .4, wet: 0, bolt: 1.1, bristle: 0, gloss: 1.3 },
    food:    { burn: [.7, .65, 'leap'], soot: 1, wet: .6, bolt: .7, bristle: 0, gloss: .8 },
    water:   { burn: [.5, .5, 'cling'], soot: 0, wet: 0, bolt: 1.5, bristle: 0, gloss: 1 },
    other:   { burn: [.8, .8, 'leap'], soot: .8, wet: .6, bolt: 1, bristle: 0, gloss: .7 }
  };
  const book = {}, add = (kinds, o) => kinds.split(' ').forEach(k => { book[k] = { ...book[k], ...o }; });
  const of = e => { const id = e.kind === 'stonecat' ? 'cat' : e.kind, q = book[id] || {}, face = q.face || (e.d?.person || window.Folio?.data?.[id] ? folk(id) : null), skin = q.skin || (e.d?.person ? 'person' : e.s && e.d && /\bvita\b/.test(e.d.tags || '') ? 'fur' : 'other'); return { id, ...q, face, skin, ...SKIN[skin], ...q.tune }; };
  K.matter = { SKIN, book, add, of };

  // ---- 生き物 ---- 顔の位置は、立ち姿の絵から測った割合（足もと 0、頭の先が -1 ほど）
  add('mokujin', { skin: 'wood' }); add('hokori', { skin: 'fur' }); add('shimi', { skin: 'scale' }); add('usagi kage sheep cat cow mogu', { skin: 'fur' });
  add('shika', { skin: 'fur' }); add('kaeru hino libra jarfrog', { skin: 'scale' }); add('kabu dake', { skin: 'plant' }); add('yoroi', { skin: 'metal' }); add('owl birds', { skin: 'feather' });
  add('lion door', { skin: 'stone' }); add('portrait', { skin: 'wood' }); add('chainbook', { skin: 'paper' }); add('scarecrow', { skin: 'cloth' });
  const FACE = { mokujin: [0, -.77, .13], hokori: [-.04, -.45, .21], shimi: [-.6, -.42, .27], usagi: [-.12, -.41, .2], kaeru: [0, -.72, .46], kabu: [0, -.32, .22], dake: [0, -.16, .17], hino: [-.5, -.55, .3], mogu: [-.2, -.45, .26], shika: [-.24, -.62, .1], yoroi: [-.02, -.69, .1], kage: [-.42, -.6, .22], libra: [-.5, -.63, .2], cow: [-.38, -.55, .24], sheep: [-.38, -.54, .25], owl: [0, -.64, .27], jarfrog: [0, -.46, .25], lion: [-.42, -.52, .22], portrait: [0, -.46, .15], chainbook: [0, -.48, .27], scarecrow: [0, -.64, .12], door: [0, -.44, .16], mogo: [0, -.62, .19], borg: [0, -.78, .13], hegel: [-.05, -.88, .1] };
  for (const k in FACE) add(k, { face: FACE[k] });
  // 姿で顔の場所が変わるもの。関数にすると、そのつど (e) => [[x,y,r], …] を呼ぶ
  add('cat', { face: e => e.s?.sleep && !e.s.stone ? [[-.4, -.38, .34]] : [[-.06, -.67, .16]] });
  add('birds', { face: () => [[-.42, -.68, .24], [.38, -.68, .24]] });
  add('hegel', { skin: 'feather' }); add('mogo', { skin: 'fur' }); add('borg', { tune: { bristle: 0 } });
  // 人物は、原画の目の高さと顔の幅（Folio）から決める。新しい人物も Folio にあれば登録は要らない
  const folk = id => { const d = window.Folio?.data?.[id]; return d && [0, (d.eye - 1004) / 1000 + .022, d.face * .00058]; };
  // ---- 環境物 ----
  add('crate barrel barrels chair cart signpost ladder box easel trunk broom log pole duck windmill musicbox tree bigtree', { skin: 'wood' });
  add('book bookpile dict scroll nest feather', { skin: 'paper' }); add('kite roofkite fluff basket sack hooks', { skin: 'cloth' });
  add('can anvil globe brooch nameplate torch lamp oldlamp rlamp forge', { skin: 'metal' }); add('teacup pot bowl', { skin: 'clay' }); add('bubble', { skin: 'glass' });
  add('rock stone slab pillar gravestone well fountain fireplace dragonbone bridge', { skin: 'stone' }); add('soup roast dough candle', { skin: 'food' });
  add('bush flowerbed sunflower tulip fern cactus pumpkin bigkabu hedge mushroom mushring', { skin: 'plant' }); add('puddle pond river', { skin: 'water' });
})(MagicArt);

// ==== form.js ====
/* 体の輪郭。炎の根もと、つるの巻きつき、放電の走る道、しずくの落ちる所を、どの対象でも同じ手順で得る。
   ・環境物は、本編が選択に使う面（HV.objects.mask）をそのまま読む
   ・人物と生き物は、小さな画布に1度描いて調べる。動くので .5 秒ごとに測り直し、つなぎは補間する
   K.form(job) → { x0,x1,top,bottom, tops[], lows[], sides[], ring[] , at(u) … }  単位は体の座標（足もとが 0,0） */
(K => {
  'use strict';
  const { A } = K, { clamp, lerp } = A, { sin, cos, PI, max, min, floor, ceil, hypot, round } = Math;
  const NX = 24, NY = 20, NR = 48, S = 76, AGE = .5; let probe, budget = 1, fresh = 4;
  K.form = job => {
    const m = job.m, f = m.form, sig = job.view ? job.view.o.state + '|' + job.view.o.up + '|' + (job.view.o.form || '') + '|' + job.view.o.mag : '';
    if (f && (f.sig === sig && (job.view || job.t - f.t < AGE && job.t >= f.t) || budget <= 0)) return blend(m, job.t);
    if (f) budget--; else fresh--; K.stats.form++;
    const raw = job.view ? fromMask(job) : fromPaint(job); raw.t = job.t; raw.sig = sig; m.past = f && !job.view ? blend(m, job.t) : null; m.form = raw; m.pastT = job.t; return blend(m, job.t);
  };
  // 1コマに測り直すのは1体、はじめて測るのは4体まで
  K.form.frame = () => { budget = 1; fresh = 4; };
  K.form.full = () => fresh <= 0;
  // 前に測った形から、いまの形へ .25 秒で移る
  function blend(m, t) {
    const f = m.form, p = m.past, u = (t - m.pastT) / .25; if (!p || u >= 1 || u < 0 || p.empty || f.empty) return f;
    const mixA = (a, b) => a.map((v, i) => Array.isArray(v) ? v.map((q, j) => lerp(q, b[i][j], u)) : lerp(v, b[i], u));
    return Object.assign(kit({ x0: lerp(p.x0, f.x0, u), x1: lerp(p.x1, f.x1, u), top: lerp(p.top, f.top, u), bottom: lerp(p.bottom, f.bottom, u), tops: mixA(p.tops, f.tops), lows: mixA(p.lows, f.lows), sides: mixA(p.sides, f.sides), ring: mixA(p.ring, f.ring), core: mixA(p.core, f.core) }), { t: f.t, sig: f.sig });
  }
  function fromMask(job) { const q = HV.objects.mask(job.e, true, job.view); return measure((X, Y) => q.alpha[Y * q.w + X], q.w, q.h, x => q.x + (x + .5) / q.scale, y => q.y + (y + .5) / q.scale, job); }
  function fromPaint(job) {
    probe ||= Object.assign(document.createElement('canvas'), { width: S, height: S }).getContext('2d', { willReadFrequently: true });
    const w = job.w * 1.5 + 24, h = job.h * 1.3 + 16, z = S / max(w, h), ox = -S / 2 / z, oy = -(S - 5) / z; probe.setTransform(1, 0, 0, 1, 0, 0); probe.clearRect(0, 0, S, S); probe.save(); probe.setTransform(z, 0, 0, z, -ox * z, -oy * z); try { job.paint(probe); } finally { probe.restore(); }
    const d = probe.getImageData(0, 0, S, S).data; return measure((X, Y) => d[(Y * S + X) * 4 + 3] > 96, S, S, x => ox + (x + .5) / z, y => oy + (y + .5) / z, job);
  }
  function measure(hit, w, h, fx, fy, job) {
    let a = w, b = -1, t = h, l = -1; const T = new Int16Array(w).fill(-1), B = new Int16Array(w).fill(-1), L = new Int16Array(h).fill(-1), R = new Int16Array(h).fill(-1);
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) if (hit(x, y)) { if (x < a) a = x; if (x > b) b = x; if (y < t) t = y; l = y; if (T[x] < 0) T[x] = y; B[x] = y; if (L[y] < 0) L[y] = x; R[y] = x; }
    if (b < 0) { const x0 = -job.w * .4, x1 = job.w * .4, y0 = -job.h * .9; return kit({ empty: 1, x0, x1, top: y0, bottom: 0, tops: Array.from({ length: NX }, (_, i) => [lerp(x0, x1, i / (NX - 1)), y0]), lows: Array.from({ length: NX }, (_, i) => [lerp(x0, x1, i / (NX - 1)), 0]), sides: Array.from({ length: NY }, (_, i) => [lerp(0, y0, i / (NY - 1)), x0, x1]), ring: Array.from({ length: NR }, (_, i) => { const q = i / NR * PI * 2; return [cos(q) * job.w * .4, y0 / 2 + sin(q) * y0 / -2]; }), core: [0, y0 / 2, job.w * .25] }); }
    const near = (arr, i, lo, hi) => { for (let d = 0; d < 9; d++) { if (i - d >= lo && arr[i - d] >= 0) return i - d; if (i + d <= hi && arr[i + d] >= 0) return i + d; } return -1; };
    const tops = [], lows = [], sides = [], ring = [];
    for (let i = 0; i < NX; i++) { const x = round(lerp(a, b, (i + .5) / NX)), n = near(T, x, a, b); tops.push([fx(n), fy(T[n])]); lows.push([fx(n), fy(B[n])]); }
    for (let i = 0; i < NY; i++) { const y = round(lerp(l, t, (i + .5) / NY)), n = near(L, y, t, l); sides.push([fy(n), fx(L[n]), fx(R[n])]); }
    // 外まわり。まんなかから放射状に、いちばん外の点を拾う
    const cx = (a + b) / 2, cy = (t + l) / 2, rx = (b - a) / 2 + 2, ry = (l - t) / 2 + 2;
    for (let i = 0; i < NR; i++) { const q = i / NR * PI * 2, X = cos(q) * rx, Y = sin(q) * ry; let k = 1.42, x, y; for (; k > .1; k -= .035) { x = round(cx + X * k); y = round(cy + Y * k); if (x >= 0 && y >= 0 && x < w && y < h && hit(x, y)) break; } ring.push([fx(cx + X * k), fy(cy + Y * k)]); }
    // いちばん広い所。体の中で、上下左右に余裕のある点（足もとと頭の先は選ばない）
    let best = [0, 0, 0], st = max(1, round((b - a) / 26)); for (let y = round(lerp(l, t, .9)); y <= lerp(l, t, .24); y += st) for (let x = a + st; x < b; x += st) { if (!hit(x, y)) continue; let r = 1; for (; r < 200; r += st) { let ok = 1; for (let q = 0; q < 8 && ok; q++) { const X = round(x + cos(q * PI / 4) * r), Y = round(y + sin(q * PI / 4) * r); ok = X >= 0 && Y >= 0 && X < w && Y < h && hit(X, Y); } if (!ok) break; } const v = r * (1 - .25 * Math.abs(x - cx) / rx); if (v > best[2]) best = [x, y, v]; }
    const u = Math.abs(fx(1) - fx(0));
    return kit({ x0: fx(a), x1: fx(b), top: fy(t), bottom: fy(l), tops, lows, sides, ring, core: [fx(best[0]), fy(best[1]), best[2] * u] });
  }
  function kit(f) {
    f.w = f.x1 - f.x0; f.h = f.bottom - f.top;
    // 上の縁の高さ。x は体の座標
    f.roof = x => { const u = clamp((x - f.x0) / f.w * NX - .5, 0, NX - 1), i = floor(u), j = min(NX - 1, i + 1); return lerp(f.tops[i][1], f.tops[j][1], u - i); };
    f.floor = x => { const u = clamp((x - f.x0) / f.w * NX - .5, 0, NX - 1), i = floor(u), j = min(NX - 1, i + 1); return lerp(f.lows[i][1], f.lows[j][1], u - i); };
    // その高さでの左右の端
    f.span = y => { const u = clamp((f.bottom - y) / f.h * NY - .5, 0, NY - 1), i = floor(u), j = min(NY - 1, i + 1); return [lerp(f.sides[i][1], f.sides[j][1], u - i), lerp(f.sides[i][2], f.sides[j][2], u - i)]; };
    f.edge = i => f.ring[((i % NR) + NR) % NR]; f.n = NR;
    return f;
  }
})(MagicArt);

// ==== skin.js ====
/* 体の面の処理。描いた体を1枚の作業用の画布に写し、色の版を体の形で切り抜いて重ねる。
   元の絵の線と陰影は残り、体の外へはみ出さない。画布は3枚を使い回す（ふえない）。
   K.skin(g, job, paint, layers)  layers … (S) => void の並び
     S.layer(合成の種類, 濃さ, c => {…体の座標で描く…})   体の形に切り抜いて重ねる
     S.rim(c, dx, dy, 色, 濃さ)                            体の縁だけを塗る。dx,dy は光の来る向きと幅 */
(K => {
  'use strict';
  const { max, min, ceil, hypot } = Math, SIZE = 760, sheets = [];
  const sheet = i => sheets[i] ||= Object.assign(document.createElement('canvas'), { width: SIZE, height: SIZE }).getContext('2d');
  K.sheets = () => sheets.length;
  K.skin = (g, job, layers) => {
    const mx = g.getTransform(), dev = hypot(mx.a, mx.b), x0 = -job.w * .8 - 26, x1 = -x0, y0 = -job.h * 1.24 - 26, y1 = 30, q = min(max(.5, dev), 2.4, (SIZE - 6) / (x1 - x0), (SIZE - 6) / (y1 - y0)), W = ceil((x1 - x0) * q) + 4, H = ceil((y1 - y0) * q) + 4;
    const a = sheet(0), b = sheet(1), d = sheet(2), wipe = c => { c.setTransform(1, 0, 0, 1, 0, 0); c.globalAlpha = 1; c.globalCompositeOperation = 'source-over'; c.clearRect(0, 0, W, H); }, aim = c => c.setTransform(q, 0, 0, q, 2 - x0 * q, 2 - y0 * q);
    K.stats.skin++; wipe(a); a.save(); aim(a); a.lineCap = a.lineJoin = 'round'; job.paint(a); a.restore(); a.setTransform(1, 0, 0, 1, 0, 0); a.globalAlpha = 1; a.globalCompositeOperation = 'source-over';
    const lay = src => g.drawImage(src.canvas, 0, 0, W, H, x0 - 2 / q, y0 - 2 / q, W / q, H / q);
    lay(a); let rims = 0;
    const S = {
      q, x0, y0, x1, y1, job,
      layer(mode, k, fn) {
        if (k <= .01) return; rims = 0; wipe(b); b.save(); aim(b); b.lineCap = b.lineJoin = 'round'; fn(b); b.restore(); b.setTransform(1, 0, 0, 1, 0, 0); b.globalAlpha = 1; b.globalCompositeOperation = 'destination-in'; b.drawImage(a.canvas, 0, 0, W, H, 0, 0, W, H);
        g.save(); g.globalAlpha *= min(1, k); g.globalCompositeOperation = mode; lay(b); g.restore();
      },
      rim(c, dx, dy, col, k = 1) {
        if (job.busy && rims++) return; // 混んでいるときは、重ねごとに1本だけ
        wipe(d); d.drawImage(a.canvas, 0, 0, W, H, 0, 0, W, H); d.globalCompositeOperation = 'destination-out'; d.drawImage(a.canvas, 0, 0, W, H, dx * q, dy * q, W, H); d.globalCompositeOperation = 'source-in'; if (typeof col === 'function') { aim(d); col(d); d.setTransform(1, 0, 0, 1, 0, 0); } else { d.fillStyle = col; d.fillRect(0, 0, W, H); }
        c.save(); c.setTransform(1, 0, 0, 1, 0, 0); c.globalAlpha *= min(1, k); c.drawImage(d.canvas, 0, 0, W, H, 0, 0, W, H); c.restore();
      },
      all(c, col) { c.fillStyle = col; c.fillRect(x0, y0, x1 - x0, y1 - y0); },
      // 顔のまわりの塗りを薄くする。keep … 残す濃さ
      spare(c, keep = 0) { for (const [x, y, r] of job.faces) { c.save(); c.globalCompositeOperation = 'destination-out'; const p = c.createRadialGradient(x, y, r * .5, x, y, r * 1.3); p.addColorStop(0, `rgba(0,0,0,${1 - keep})`); p.addColorStop(1, 'rgba(0,0,0,0)'); c.fillStyle = p; c.fillRect(x - r * 1.4, y - r * 1.4, r * 2.8, r * 2.8); c.restore(); } }
    };
    layers.forEach(f => f(S));
  };
  K.skin.drop = () => { sheets.forEach(c => { c.canvas.width = c.canvas.height = 0; }); sheets.length = 0; };
})(MagicArt);

// ==== wear.js ====
/* 状態の見た目の親方。1つの体について、どの状態を、どの順に、どの深さで描くかを決める。
   K.state(名前, { order, when, amount, rate, under, skin, over })
     when(s, e, view) … 描く強さ（0 なら描かない）。s は「共通の演出に任された旗」
     under / over     … (g, job, a) 体の奥／手前。a は 0〜1 の効き具合（かかり始めと消え際になめらかに変わる）
     skin             … (S, a, job) 体の面
     veil             … 環境物のうち、素材が自分で姿を描き切っている状態では面の処理をしない（既定 true）
   新しい状態は、この登録を1つ足せば全部の対象に効く。 */
(K => {
  'use strict';
  const { A } = K, { clamp } = A, { max, min } = Math, states = new Map(); let order = [], minds = new WeakMap(), clock = 0, count = 0;
  K.state = (name, o) => { states.set(name, { name, order: 50, rate: [.32, .26], ...o }); order = [...states.values()].sort((a, b) => a.order - b.order); };
  K.states = () => order.map(q => q.name);
  // 描き方を持っている対象か。影だけの七番目の塔など、体を描かないものは元の処理に任せる
  K.takes = e => e.kind !== 'shadow7' && e.d?.art !== 'none';
  K.mind = (e, t) => { let m = minds.get(e); if (!m) minds.set(e, m = { amt: {}, at: -9, born: t, seed: (e.no || e.seed || [...(e.id || e.kind || 'x')].reduce((q, c) => (q * 7 + c.charCodeAt(0)) % 97, 0)) + 1 }); return m; };
  /* 混み具合。変化している体が10を超えたら busy。縁の光の2本めから先や、火の粉の数を省く。7より減ったら戻す */
  K.busy = false;
  K.begin = (W, t) => { K.busy = count > (K.busy ? 7 : 10); count = 0; K.form.frame(); if (t < clock - .01) minds = new WeakMap(); clock = t; };
  K.reset = () => { minds = new WeakMap(); K.clearHits?.(); };

  /* 顔のある所。o.points … 骨格から受け取った点（head など）。無ければ台帳の割合を使う */
  function facesOf(e, k, w, h) {
    const f = k.face, p = e._pts?.head; if (!f) return [];
    if (typeof f === 'function') return f(e).map(q => q.map(v => v * h));
    return [p ? [p.x, p.y, f[2] * h] : [f[0] * h, f[1] * h, f[2] * h]];
  }
  K.wear = (g, e, { view, t, w, h, k = 1, lift = 0, paint }) => {
    K.stats.wear++; const m = K.mind(e, t), s = view ? view.r.rest : e.s, veil = view ? view.r.veil : e.s, calm = K.calm(), gap = t - m.at, live = [];
    for (const q of order) {
      const want = q.when(s, e, view, w, h) || 0, now = m.amt[q.name] || 0; if (!want && !now) continue;
      // はじめて見る体と、しばらく描いていなかった体は、変化の途中を見せない
      let a = want ? 1 : 0; if (gap >= 0 && gap < .5 && !calm) a = want ? min(1, now + gap / q.rate[0]) : max(0, now - gap / q.rate[1]);
      m.amt[q.name] = a; if (want) { if (!m['on' + q.name]) m['on' + q.name] = gap < .5 ? t : t - 9; m['lv' + q.name] = want; } else if (!a) m['on' + q.name] = 0;
      if (a > 0) live.push([q, a]);
    }
    m.at = t; if (!live.length) return paint(g); count++;
    // 大勢が同時に変わったコマは、形の測定を数コマに分ける。順番を待つ間（長くて .1 秒）は元の姿のまま描く
    if (!m.form && gap < .5 && K.form.full()) { for (const [q] of live) { m.amt[q.name] = 0; m['on' + q.name] = 0; } return paint(g); }
    const mat = K.matter.of(e), job = { e, view, w, h, k, t, m, s, mat, calm, busy: K.busy, seed: m.seed, paint, lift, faces: facesOf(e, mat, w, h), level: n => m['lv' + n] || 1, age: n => t - (m['on' + n] || t), get form() { return K.form(job); } };
    if (K.debug?.under !== 0) for (const [q, a] of live) q.under?.(g, job, a);
    const skins = live.filter(([q]) => q.skin && (!view || veil[q.flag || q.name] || q.always));
    if (skins.length) K.skin(g, job, skins.map(([q, a]) => S => q.skin(S, a, job))); else paint(g);
    if (K.debug?.over !== 0) for (const [q, a] of live) q.over?.(g, job, a);
  };
  // 顔に重なるか。余白 r を足して調べる
  K.onFace = (job, x, y, r = 0) => job.faces.some(([a, b, q]) => (x - a) ** 2 + (y - b) ** 2 < (q + r) ** 2);
})(MagicArt);

// ==== fire.js ====
/* 火。体の上の縁に根を下ろした炎が、体の奥から立ちのぼる。顔の前には置かない。
   奥の炎 … 上の縁と肩・背から。体に隠れるので、根もとが浮かない
   手前の炎 … すそや側面の低い所にだけ、小さく
   体の面 … 炎の側から当たる照り返し
   すでに炎を持つ対象（炉・暖炉・ろうそく・松明・街灯・ヒノコトカゲ・校長の灯）では描かない */
(K => {
  'use strict';
  const { A, hash: H, calm } = K, { clamp, lerp, alpha } = A, { sin, cos, max, min, round, abs, PI } = Math;
  // ---- 炎の舌 ---- 根もとは動かず、まんなかはふくらみ、先ほど遅れて大きくしなる
  const SEG = 7, shape = [.52, .92, 1, .86, .62, .36, .14, 0];
  function tongue(c, x, y, w, h, t, s, lean) {
    const L = [], R = []; for (let i = 0; i <= SEG; i++) { const u = i / SEG, sway = (sin(t * 6.2 - u * 3.4 + s) * .13 + sin(t * 10.7 - u * 5 + s * 2.3) * .05) * u ** 1.3 * h + lean * u * h, z = w * .5 * shape[i] * (1 + .12 * sin(t * 8 + i * 1.9 + s)); L.push([x + sway - z, y - u * h]); R.push([x + sway + z, y - u * h]); }
    c.beginPath(); c.moveTo(L[0][0], L[0][1]); for (let i = 1; i < SEG; i++) c.quadraticCurveTo(L[i][0], L[i][1], (L[i][0] + L[i + 1][0]) / 2, (L[i][1] + L[i + 1][1]) / 2); c.lineTo(L[SEG][0], L[SEG][1]); for (let i = SEG - 1; i > 0; i--) c.quadraticCurveTo(R[i][0], R[i][1], (R[i][0] + R[i - 1][0]) / 2, (R[i][1] + R[i - 1][1]) / 2); c.lineTo(R[0][0], R[0][1]); c.quadraticCurveTo(x, y + w * .22, L[0][0], L[0][1]); c.closePath(); return L[SEG];
  }
  const LAYERS = [[1, 1, 0, ['rgba(255,150,46,0)', '#ff9a32', '#f56a22', '#d83a20']], [.7, .76, .35, ['rgba(255,196,72,0)', '#ffc648', '#ffac34', '#f97e24']], [.4, .5, .7, ['rgba(255,246,190,.2)', '#fff3b4', '#ffe573', '#ffc544']]];
  /* 炎を1つ。(x,y) は根もと、w は幅、h は高さ、lean は傾き、a は濃さ。根もとは下地になじむように薄い */
  // 塗りは高さ1の作り置き。塗る瞬間だけ座標を縦に伸ばして使う
  const paints = new Map(), fillOf = (c, cols) => { let g = paints.get(cols); if (!g) { g = c.createLinearGradient(0, .05, 0, -1); cols.forEach((k, j) => g.addColorStop([0, .2, .55, 1][j], k)); paints.set(cols, g); } return g; };
  K.flame = (c, x, y, w, h, t, s = 0, lean = 0, a = 1, o = {}) => {
    if (a <= .02 || h < 2) return; const g0 = c.globalAlpha, beat = .86 + .14 * sin(t * 4.3 + s * 1.7) + .06 * sin(t * 9.1 + s); h *= beat;
    LAYERS.forEach(([p, q, d, cols], i) => {
      const hh = h * q, tip = tongue(c, x, y, w * p, hh, t + d * .05, s + d, lean);
      if (!i && !o.bare) { c.globalAlpha = g0 * a * .5; c.strokeStyle = '#7c1f1c'; c.lineWidth = max(1, w * .05); c.stroke(); }
      c.globalAlpha = g0 * a; c.fillStyle = fillOf(c, o.cols ? o.cols[i] : cols); c.save(); c.translate(0, y); c.scale(1, hh); c.fill(); c.restore();
      if (!i && !o.still) { const k = (t * .8 + s * .37) % 1; if (k < .5) { const r = w * .085 * (1 - k * 2); c.fillStyle = '#ff9a32'; c.beginPath(); c.ellipse(tip[0] + sin(k * 9 + s) * w * .16, tip[1] - h * (.04 + k * .5), r * .8, r * 1.5, 0, 0, 7); c.fill(); } }
    }); c.globalAlpha = g0;
  };
  /* 面に根を下ろした炎。根もとは熱で色づき、大小3つの舌がひとかたまりで立つ。下は面にとけこみ、輪郭の線は引かない */
  const ROOTED = [['rgba(255,140,40,0)', 'rgba(255,140,40,.55)', '#f56a22', '#d83a20'], ['rgba(255,190,64,0)', 'rgba(255,196,72,.8)', '#ffb23a', '#f97e24'], ['rgba(255,246,190,0)', 'rgba(255,240,170,.9)', '#ffe573', '#ffc544']];
  K.lick = (c, x, y, w, h, t, s, lean, a) => {
    if (a <= .02) return; const o = c.globalAlpha; c.globalAlpha = o * a * .42; c.fillStyle = '#5a2320'; c.beginPath(); c.ellipse(x, y - h * .02, w * .72, w * .2, 0, 0, 7); c.fill(); c.globalAlpha = o; K.glow(c, x, y - h * .1, w * 1.15, '#ffae4a', .8 * a);
    for (const [d, k, q] of [[-.36, .5, 1.3], [.4, .62, 2.9], [0, 1, 0]]) K.flame(c, x + d * w, y + w * .06, w * (.5 + .4 * k), h * k * 1.12, t, s + q, lean + d * .3, a, { cols: ROOTED, still: 1, bare: 1 });
  };
  // 火の粉。昇りながら左右に揺れて消える
  K.embers = (c, x, y, w, h, t, n, seed, a = 1) => { for (let i = 0; i < n; i++) { const r = H(i * 7 + seed), k = (t * (.34 + r * .3) + r * 5) % 1, px = x + (r - .5) * w + sin(t * 2.6 + i * 2.1) * 7 * k, py = y - k * h, z = (1 - k) * 1.7 + .5; K.glow(c, px, py, z * 4.4, '#ff8a2c', .55 * (1 - k) * a); c.globalAlpha *= a; c.fillStyle = k < .5 ? '#fff0ae' : '#ffb14a'; c.beginPath(); c.ellipse(px, py, z * .75, z, 0, 0, 7); c.fill(); c.globalAlpha /= a || 1; } };

  // 奥の炎の根。上の縁を等間隔にたどり、少しだけばらす
  function roots(job) {
    const f = job.form, m = job.m, key = f.t + (job.busy ? .5 : 0); if (m.fireKey === key && m.fire) return m.fire; const [many, big, style] = job.mat.burn, unit = clamp(min(f.w, f.h * 1.1) * .34, 13, 62) * big, n = clamp(round(f.w / (unit * .62) * many), 3, job.busy ? 5 : 11), back = [], front = [], s0 = job.seed * 3.1;
    for (let i = 0; i < n; i++) { const u = clamp((i + .5) / n + (H(i + s0) - .5) * .5 / n, .05, .95), x = lerp(f.x0, f.x1, u), y = f.roof(x), side = u * 2 - 1, up = (f.bottom - y) / f.h, k = (.62 + .55 * H(i * 3 + s0)) * (.68 + .5 * up); back.push({ x: x - side * unit * .1, y: y + unit * .42, w: unit * (.72 + .3 * H(i + 9)), h: unit * 1.72 * k, lean: side * .13, s: i * 2.17 + s0 }); }
    // 横に張り出した所からも立てる。背の高い体では、肩・ひじ・すその順に小さく
    const tall = f.h > f.w * 1.25; if (tall) for (const [v, k] of job.busy ? [[.5, .8]] : [[.62, .8], [.34, .7], [.14, .55]]) for (const d of [-1, 1]) { const y = lerp(f.bottom, f.top, v), [a, b] = f.span(y), x = d < 0 ? a : b; back.push({ x: x - d * unit * .16, y: y + unit * .3, w: unit * .7 * k, h: unit * 1.5 * k, lean: d * .16, s: v * 21 + d + s0 }); }
    // 手前。低い所だけ。顔と重なる候補は使わない
    const fn = style === 'leap' ? 3 : 2; for (let i = 0; i < fn; i++) { const u = fn === 2 ? [.2, .82][i] : [.16, .52, .86][i], y = lerp(f.bottom, f.top, tall ? .07 + .05 * H(i + s0) : .1 + .1 * H(i + s0)), [a, b] = f.span(y), x = lerp(a, b, u), z = unit * (style === 'leap' ? .62 : .46) * (.8 + .4 * H(i + s0 + 5)); if (!K.onFace(job, x, y - z * .9, z * .7)) front.push({ x, y, w: z * .8, h: z * 1.5, lean: (u - .5) * .22, s: i * 3.3 + s0 + 1 }); }
    m.fireKey = key; return m.fire = { back, front, unit, style };
  }
  const own = e => e.kind === 'odile' || e.kind === 'forge' || e.d.fireBody || e.kind === 'river' || e.kind === 'bridge';
  K.state('fire', {
    order: 80, rate: [.42, .3], always: 1, when: (s, e) => s.fire && !own(e) && !(s.stone && !s.life) ? s.fire : 0,
    under(c, job, a) {
      const f = job.form, r = roots(job), lv = 1 + .2 * (min(3, job.level('fire')) - 1), t = job.calm ? job.t * .45 : job.t, g = K.back(a) * lv;
      K.glow(c, (f.x0 + f.x1) / 2, lerp(f.bottom, f.top, .6), max(f.w, f.h) * .72, '#ff8a34', .42 * a);
      // うすい煙が、いちばん高い所から細く
      if (!job.calm && !job.busy) for (let i = 0; i < 4; i++) { const k = (job.t * .3 + i / 4) % 1, x = lerp(f.x0, f.x1, .38 + .24 * H(i + job.seed)) + sin(k * 5 + i) * 9 * k; K.V.puff(c, x, f.top - r.unit * .9 - k * r.unit * 1.9, r.unit * (.22 + .5 * k), .34 * sin(k * PI) * a, '#6b5f78'); }
      for (const q of r.back) K.flame(c, q.x, q.y, q.w, q.h * g, t, q.s, q.lean, a, { still: job.calm });
    },
    skin(S, a, job) {
      const f = job.form, r = roots(job), pulse = job.calm ? .9 : .88 + .12 * sin(job.t * 9 + job.seed), metal = job.mat.skin === 'metal';
      S.layer('screen', .74 * a * pulse, c => {
        S.rim(c, -1.5, 2.6, '#ffb25a', 1); S.rim(c, 0, r.unit * .22, d => { const g = d.createLinearGradient(0, f.top, 0, f.bottom); g.addColorStop(0, metal ? 'rgba(255,120,50,.75)' : 'rgba(255,128,46,.5)'); g.addColorStop(1, 'rgba(255,110,40,0)'); d.fillStyle = g; d.fillRect(S.x0, S.y0, S.x1 - S.x0, S.y1 - S.y0); }, 1);
        for (const q of r.front) K.glow(c, q.x, q.y - q.h * .3, q.h * 1.3, '#ff7a28', .5);
        S.spare(c, .45);
      });
    },
    over(c, job, a) {
      const f = job.form, r = roots(job), t = job.calm ? job.t * .45 : job.t, g = K.back(a);
      for (const q of r.front) K.lick(c, q.x, q.y, q.w, q.h * g, t, q.s, q.lean, a);
      K.embers(c, (f.x0 + f.x1) / 2, lerp(f.bottom, f.top, .55), f.w * .95, f.h * .6 + r.unit * 2, t, job.calm || job.busy ? 2 : 6, job.seed, a);
    }
  });
})(MagicArt);

// ==== soot.js ====
/* こげ。元の絵の上に、すすのむらを重ねる。先や縁は濃く、顔は薄く、線と色は残す。
   環境物は素材ごとの焦げた姿（ObjectArt）を使い、ここでは姿を持たない12種だけを描く */
(K => {
  'use strict';
  const { A, hash: H } = K, { lerp } = A, { sin, PI } = Math;
  K.state('burnt', {
    order: 10, rate: [.5, .45], when: s => s.burnt,
    skin(S, a, job) {
      const k = job.mat.soot, f = job.form, plant = job.mat.skin === 'plant', person = job.mat.skin === 'person';
      S.layer('multiply', a * k, c => {
        S.all(c, plant ? 'rgba(150,112,84,.5)' : person ? 'rgba(196,176,170,.42)' : 'rgba(168,138,122,.42)');
        c.fillStyle = K.pattern(c, 'soot', 118, job.seed * 31, job.seed * 17); c.fillRect(S.x0, S.y0, S.x1 - S.x0, S.y1 - S.y0);
        // 焼けやすいのは、上の先と、下のすそ
        const g = c.createLinearGradient(0, f.top, 0, f.bottom); g.addColorStop(0, 'rgba(38,24,28,.62)'); g.addColorStop(.3, 'rgba(38,24,28,.12)'); g.addColorStop(.75, 'rgba(38,24,28,.08)'); g.addColorStop(1, 'rgba(38,24,28,.45)'); c.fillStyle = g; c.fillRect(S.x0, S.y0, S.x1 - S.x0, S.y1 - S.y0);
        S.spare(c, person ? .06 : .16);
      });
      S.layer('multiply', a * k * .9, c => { S.rim(c, 2.4, 3.4, '#3a2526', .75); S.rim(c, -2.4, 3.4, '#3a2526', .6); S.spare(c, .3); });
      // 頬のすす。顔のある相手は、表情を残したまま一筆だけ
      if (job.faces.length && !/metal|stone/.test(job.mat.skin)) S.layer('multiply', a * .7, c => { for (const [x, y, r] of job.faces) for (const [dx, dy, w, q] of [[.62, .3, .34, -.4], [-.55, .48, .26, .5], [.2, -.72, .3, .1]]) { c.save(); c.translate(x + dx * r, y + dy * r); c.rotate(q); c.scale(1, .5); K.glow(c, 0, 0, w * r * 1.5, '#4a3230', .85); c.restore(); } });
      // 縁に残った、消えかけの火
      const left = Math.max(0, 1 - job.age('burnt') / 2.6); if (left > .02) S.layer('screen', left * a, c => { S.rim(c, 0, 1.6, '#ff8a3a', .9); S.spare(c, .1); });
    },
    over(c, job, a) { const f = job.form, t = job.t, n = job.calm ? 1 : 2; for (let i = 0; i < n; i++) { const x = lerp(f.x0, f.x1, .34 + .34 * i), y = f.roof(x) + 2; for (let j = 0; j < 7; j++) { const u = (j / 7 + t * .22 + i * .37) % 1; K.V.puff(c, x + sin(u * 6 + t * .8 + i * 2) * 6 * u, y - u * f.h * .42, 3 + u * 9, .3 * a * sin(u * PI), '#5d5262'); } } }
  });
})(MagicArt);

// ==== bolt.js ====
/* 雷。体の外まわりを、短い放電がつたう。点滅ではなく、生まれて走って消える。
   ・金属は長く明るく走り、毛は先が逆立つ。ぬれていれば、足もとの水にも走る
   ・顔の中には線を引かない。全面を光らせない */
(K => {
  'use strict';
  const { A, hash: H } = K, { lerp, clamp } = A, { sin, cos, PI, max, min, floor, hypot, round } = Math;
  // 折れ線の雷。通り道を細かく刻んで折り、にじむ光 → 紫の縁 → 黄 → 白い芯の順に重ねる。両端は細くなる。k は番号
  K.zap = (c, path, w, jag, k, a = 1) => {
    if (a <= .02 || path.length < 2) return; const q = [path[0]], step = max(5, jag * 1.9);
    for (let i = 1; i < path.length; i++) { const [x0, y0] = path[i - 1], [x1, y1] = path[i], n = max(1, round(hypot(x1 - x0, y1 - y0) / step)); for (let j = 1; j <= n; j++) q.push([lerp(x0, x1, j / n), lerp(y0, y1, j / n)]); }
    const n = q.length - 1, z = q.map(([x, y], i) => { const e = i && i < n ? 1 : .15, s = i % 2 ? 1 : -1, p = q[max(0, i - 1)], r = q[min(n, i + 1)], d = hypot(r[0] - p[0], r[1] - p[1]) || 1, v = s * jag * (.35 + H(k + i * 3.7)) * e; return [x - (r[1] - p[1]) / d * v, y + (r[0] - p[0]) / d * v]; }), o = c.globalAlpha;
    c.lineJoin = 'miter'; c.lineCap = 'round'; c.beginPath(); z.forEach(([x, y], i) => c[i ? 'lineTo' : 'moveTo'](x, y));
    c.globalAlpha = o * a * .2; c.strokeStyle = '#ffe25a'; c.lineWidth = w * 6.5; c.stroke(); c.globalAlpha = o * a;
    K.ribbon(c, z, w * 3.5, '#6b3f9c', .1, .1); K.ribbon(c, z, w * 2.3, '#ffdc3c', .1, .1); K.ribbon(c, z, w * 1.05, '#fffff4', .1, .1);
    c.globalAlpha = o; c.lineJoin = 'round'; return z;
  };
  const arcs = job => { const f = job.form, n = job.calm ? 3 : clamp(round(hypot(f.w, f.h) / 48 * job.mat.bolt), 4, job.busy ? 5 : 8), wet = job.s.wet; return { f, n, wet }; };
  K.state('shock', {
    order: 60, rate: [.15, .4], when: s => s.shock,
    under(c, job, a) { const f = job.form; K.glow(c, (f.x0 + f.x1) / 2, (f.top + f.bottom) / 2, max(f.w, f.h) * .66, '#ffe25a', (.24 + .06 * sin(job.t * 5)) * a); },
    skin(S, a, job) {
      const p = job.calm ? .6 : .55 + .25 * sin(job.t * 7 + job.seed) + .12 * sin(job.t * 17.3), metal = job.mat.skin === 'metal';
      S.layer('screen', a * clamp(p, .3, .95), c => { S.rim(c, 1.6, 1.8, '#ffe86a', metal ? 1 : .85); S.rim(c, -1.6, -1.2, '#c9a4ff', .7); if (metal) S.rim(c, 5, 6, '#fff2a0', .4); });
    },
    over(c, job, a) {
      const { f, n, wet } = arcs(job), t = job.t, size = clamp(f.h / 80, 1, 2.3);
      // 逆立つ毛。上の縁の、顔の外側だけ
      if (job.mat.bristle) { const m = round(8 * job.mat.bristle), len = clamp(f.h * .05, 4, 12) * job.mat.bristle ** .5; c.save(); c.globalAlpha *= a; c.strokeStyle = '#43294a'; c.lineCap = 'round'; for (let i = 0; i < m; i++) { const u = (i + .5) / m, q = -PI * (.12 + .76 * u), id = round((q / (PI * 2) + 1) * f.n), [x, y] = f.edge(id), cx = (f.x0 + f.x1) / 2, cy = lerp(f.bottom, f.top, .45), d = hypot(x - cx, y - cy) || 1, l = len * (.7 + .5 * H(i + job.seed)) * K.back(a) + (job.calm ? 0 : sin(t * 31 + i * 2) * .7), nx = (x - cx) / d, ny = (y - cy) / d; K.ribbon(c, [[x - nx * 3, y - ny * 3], [x + nx * l * .5 + ny, y + ny * l * .5 - nx], [x + nx * l, y + ny * l]], 2.8, '#43294a', .8, 0); } c.restore(); }
      for (let i = 0; i < n; i++) {
        const span = job.calm ? 1.9 : .46 + .22 * H(i + job.seed), v = t / span + H(i * 9 + job.seed) * 7, run = floor(v), u = v - run, k = run * 7.7 + i * 31 + job.seed; if (H(k) < .16) continue;
        const start = floor((i / n + H(k + 1) * .3) * f.n), len = 6 + floor(H(k + 2) * 7 * job.mat.bolt), dir = H(k + 3) > .5 ? 1 : -1, head = min(len, round(len * min(1, u * 2.6))), tail = floor(len * max(0, u * 1.5 - .5)), q = []; for (let j = tail; j <= head; j++) { const [x, y] = f.edge(start + dir * j), last = q[q.length - 1]; if (last && hypot(last[0] - x, last[1] - y) > max(26, f.h * .2)) break; q.push([x, y]); if (q.length > 1) { const p = q[q.length - 2]; if (hypot(p[0] - x, p[1] - y) > 9 * size) q.splice(q.length - 1, 0, [(p[0] + x) / 2, (p[1] + y) / 2]); } }
        if (q.length < 3 || q.some(([x, y]) => K.onFace(job, x, y, -2))) continue;
        const kk = k + (job.calm ? 0 : floor(u * 3) * 13), al = a * min(1, (1 - u) * 2.6), z = K.zap(c, q, 1.25 * size, 3.7 * size, kk, al); if (!z) continue;
        // 外へはねる枝と、先の火花
        const [ex, ey] = z[z.length - 1], cx = (f.x0 + f.x1) / 2, cy = (f.top + f.bottom) / 2, d = hypot(ex - cx, ey - cy) || 1, nx = (ex - cx) / d, ny = (ey - cy) / d; if (H(k + 5) > .4) K.zap(c, [[ex, ey], [ex + nx * 9 * size - ny * 5, ey + ny * 9 * size + nx * 5], [ex + nx * 17 * size, ey + ny * 17 * size]], .85 * size, 2.4 * size, kk + 3, al); K.star(c, ex + nx * 3, ey + ny * 3, (4 + 4 * H(k + 6)) * size, '#fffbd0', k, .14); K.glow(c, ex, ey, 13 * size, '#ffe25a', .5 * al);
      }
      // ぬれた相手：足もとの水を走る
      if (wet && !job.s.up && !job.s.ice) for (let i = 0; i < 2; i++) { const v = t / .5 + i * .5, u = v % 1, k = floor(v) * 11 + i * 5 + job.seed, r = f.w * (.34 + .34 * u), q0 = H(k) * PI * 2, q = []; for (let j = 0; j < 6; j++) { const g = q0 + j * .32; q.push([(f.x0 + f.x1) / 2 + cos(g) * r, f.bottom + 2 + sin(g) * r * .2]); } K.zap(c, q, .95, 2.4, k, a * (1 - u)); }
    }
  });
})(MagicArt);

// ==== water.js ====
/* ぬれ。青くぬらずに、つや・したたり・足もとの水で「ぬれている」と分からせる。
   布と毛は色が深くなり、金属と陶器は色を変えずに鋭く光る。環境物は素材のぬれ色（ObjectArt）に、したたりだけを足す */
(K => {
  'use strict';
  const { A, hash: H } = K, { lerp, clamp } = A, { sin, cos, PI, max, min, round, floor } = Math;
  // しずくが落ちる所。下の縁のうち、地面から離れている所（そで・耳・すそ・鼻先）
  function eaves(job) {
    const f = job.form, m = job.m; if (m.wetKey === f.t && m.eaves) return m.eaves; const out = [], n = clamp(round(f.w / 26), 3, 6);
    for (let i = 0; i < 40 && out.length < n; i++) { const u = .05 + .9 * H(i * 3.3 + job.seed), x = lerp(f.x0, f.x1, u), side = i % 3 === 0; let y = f.floor(x); if (side) { const v = lerp(f.bottom, f.top, .25 + .5 * H(i + job.seed)), [a, b] = f.span(v); out.push([i % 2 ? a + 1 : b - 1, v]); continue; } if (f.bottom - y > f.h * .07 || i > 24) { if (!out.some(q => Math.abs(q[0] - x) < f.w * .1)) out.push([x, y - 1]); } }
    m.wetKey = f.t; return m.eaves = out;
  }
  K.state('wet', {
    order: 20, rate: [.35, .7], when: (s, e) => s.wet && !s.ice && !e.d.water && !/\bak\b/.test(e.d.tags || '') && e.kind !== 'bridge',
    under(c, job, a) {
      if (job.lift > 6 || job.e.d.noShadow) return; const f = job.form, x = (f.x0 + f.x1) / 2, w = f.w * .56 * K.smooth(a); c.save(); c.globalAlpha *= a; c.fillStyle = 'rgba(52,104,168,.42)'; c.beginPath(); c.ellipse(x, f.bottom + 2, w, max(4, w * .16), 0, 0, 7); c.fill(); c.fillStyle = 'rgba(220,246,255,.8)'; c.beginPath(); c.ellipse(x - w * .3, f.bottom + 1, w * .34, max(1.2, w * .035), -.05, 0, 7); c.fill(); c.restore();
    },
    skin(S, a, job) {
      const k = job.mat.wet, gl = job.mat.gloss, f = job.form, t = job.t;
      // 水を吸って色が深くなる
      if (k > .05) S.layer('multiply', a * k, c => { const g = c.createLinearGradient(0, f.top, 0, f.bottom); g.addColorStop(0, 'rgba(176,196,226,.7)'); g.addColorStop(1, 'rgba(120,148,196,.8)'); S.all(c, g); S.spare(c, .15); });
      S.layer('screen', a * gl, c => {
        S.rim(c, 1.8, 2.8, '#eefcff', 1); S.rim(c, 5.5, 7, '#8fd4f6', .34); S.rim(c, -1.8, -1.6, '#5fb6ea', .5);
        // 面をつたう筋。ゆっくり下りる
        for (let i = 0; i < 6; i++) { const x = lerp(f.x0, f.x1, .12 + .76 * H(i * 5 + job.seed)), v = (t * (job.calm ? .05 : .16) + H(i + 3)) % 1, y = lerp(f.top + f.h * .12, f.bottom, v), l = f.h * (.1 + .1 * H(i + 7)); if (K.onFace(job, x, y - l / 2, 2)) continue; K.ribbon(c, [[x, y - l], [x + sin(y * .1) * 1.2, y - l * .5], [x, y]], 2.4, 'rgba(214,246,255,.85)', 0, .8); }
      });
      // 面にのった水の玉
      S.layer('source-over', a * .95, c => { const n = clamp(round(f.w * f.h / 2600), 4, 12), r = clamp(f.h * .024, 2.2, 5); for (let i = 0; i < n; i++) { const y = lerp(f.bottom, f.top, .1 + .84 * H(i * 11 + job.seed)), [p, q] = f.span(y), x = lerp(p, q, .1 + .8 * H(i * 7 + job.seed + 2)); if (K.onFace(job, x, y, r)) continue; const z = r * (.6 + .7 * H(i + 31)); K.drop(c, x, y, z, .9, 0, .8); } });
    },
    over(c, job, a) {
      const f = job.form, t = job.t, size = clamp(f.h * .034, 3.2, 7), ground = f.bottom + job.lift; if (job.calm) { eaves(job).slice(0, 3).forEach(([x, y]) => K.drop(c, x, y + size * .4, size, a)); return; }
      eaves(job).forEach(([x, y], i) => { const v = t * (.5 + .22 * H(i + job.seed)) + H(i * 3) * 4, u = v % 1; if (u < .5) { const k = u / .5; K.drop(c, x, y + size * (k - .2), size * (.35 + .65 * k), a, 0, .8 + .35 * k); } else { const q = (u - .5) / .5, d = ground - y, fall = min(1, q * 1.5), yy = y + d * fall * fall; if (fall < 1) K.drop(c, x, yy, size * .92, a, 0, 1.25); else { const r = (q - .667) / .333; c.save(); c.globalAlpha *= a * (1 - r) * .9; c.strokeStyle = '#e2f8ff'; c.lineWidth = 1.5; c.beginPath(); c.ellipse(x, ground + 1, size * (.8 + 2.6 * r), size * (.25 + .7 * r), 0, 0, 7); c.stroke(); for (const s of [-1, 1]) K.drop(c, x + s * size * 1.7 * r, ground - sin(r * PI) * size * 1.6, size * .32, 1); c.restore(); } } });
    }
  });
})(MagicArt);

// ==== cold.js ====
/* 冷え。上を向いた面にうすい霜がおり、足もとに冷気がたまり、口もとから白い息が出る。
   ぬれ（しずくと、つや）とも、凍結（氷の塊に閉じこめる。4.2 の V.block4）とも見分けられるようにする */
(K => {
  'use strict';
  const { A, V, hash: H } = K, { lerp, clamp } = A, { sin, cos, PI, max, min, round } = Math;
  const frost = (S, job, a) => {
    const f = job.form, d = clamp(f.h * .055, 4, 13);
    S.layer('multiply', a * .8, c => { const g = c.createLinearGradient(0, f.top, 0, f.bottom); g.addColorStop(0, 'rgba(196,218,248,.75)'); g.addColorStop(.6, 'rgba(206,224,248,.45)'); g.addColorStop(1, 'rgba(170,200,240,.7)'); S.all(c, g); S.spare(c, .45); });
    S.layer('source-over', a, c => {
      const powder = q => { q.fillStyle = K.pattern(q, 'frost', 92, job.seed * 13, job.seed * 29); q.fillRect(S.x0, S.y0, S.x1 - S.x0, S.y1 - S.y0); };
      S.rim(c, 0, d * 1.7, powder, .62); S.rim(c, 0, d * .8, powder, .95); S.rim(c, 0, 1.5, '#ffffff', .85); S.rim(c, -1.3, -1, '#9fd6fb', .55);
      S.spare(c, .22);
    });
  };
  // 冷気。低くはって、外へ流れる
  const mist = (c, job, a, front) => { const f = job.form, x = (f.x0 + f.x1) / 2, n = job.calm ? 3 : 5; for (let i = 0; i < n; i++) { const u = (job.t * .16 + i / n + (front ? .1 : 0)) % 1, d = i % 2 ? 1 : -1, r = clamp(f.w * .2, 12, 40) * (.6 + u * .8); V.puff(c, x + d * f.w * (.12 + .52 * u), f.bottom - r * .16 + (front ? 4 : -3), r, .55 * sin(u * PI) * a, '#e4f4ff'); } };
  // 白い息。3秒に1度、口もとからふわっと出てほどける
  K.breath = (c, job, a, col = '#f6fcff') => { for (const [i, [x, y, r]] of job.faces.entries()) { const v = (job.t + job.seed * .37 + i) / 2.9, u = (v % 1) * 1.9; if (u >= 1 || job.s.sleep) continue; const d = job.mat.mouth ?? (x < -job.w * .08 ? -1 : 1); for (let j = 0; j < 4; j++) { const k = clamp(u - j * .07, 0, 1); if (k <= 0) continue; V.puff(c, x + d * r * (.55 + k * 1.5 + j * .12), y + r * (.42 - k * .5) + sin(k * 5 + j) * 2, r * (.2 + .42 * k) * (1 - j * .1), .8 * sin(k * PI) * a, col); } } };
  K.state('cold', {
    order: 30, rate: [.6, .5], when: s => s.cold && !s.ice && !s.fire,
    under(c, job, a) { if (job.lift < 6) mist(c, job, a, 0); },
    skin(S, a, job) { frost(S, job, a); },
    over(c, job, a) {
      const f = job.form; if (job.lift < 6) mist(c, job, a * .8, 1); K.breath(c, job, a);
      // 縁に育った小さな結晶と、舞う雪の粒
      const n = clamp(round(f.w / 34), 3, 6); for (let i = 0; i < n; i++) { const x = lerp(f.x0, f.x1, (i + .3 + .5 * H(i + job.seed)) / n), y = f.roof(x) + 1; if (K.onFace(job, x, y, 0)) continue; K.flake(c, x, y, clamp(f.h * .035, 3.2, 7) * (.7 + .6 * H(i + 4)) * K.back(a), a); }
      if (!job.calm) for (let i = 0; i < 4; i++) { const u = (job.t * .24 + H(i * 5 + job.seed)) % 1, x = lerp(f.x0 - 8, f.x1 + 8, H(i * 9 + job.seed)) + sin(job.t * 1.2 + i * 2) * 5, y = lerp(f.top - 4, f.bottom, u); if (!K.onFace(job, x, y, 3)) K.flake(c, x, y, 3.4, a * sin(u * PI)); }
    }
  });
  // 凍結。氷の塊そのものは 4.2 の作画。体にさす青みだけを渡す
  K.state('ice', { order: 35, rate: [.01, .01], when: (s, e, view) => s.ice && e.kind !== 'river' && e.kind !== 'bridge', skin(S, a) { S.layer('source-over', a, c => S.all(c, 'rgba(150,214,246,.42)')); }, over(c, job) { V.block4(c, job.e, job.w, job.h, job.t); } });
})(MagicArt);

// ==== air.js ====
/* 浮く。足もとから上へ抜ける風の帯、地面に残る風の輪、いっしょに昇る光の粒。
   体の姿勢と揺れは本編（人物は Motion）が動かす。ここは空気だけを描く。帯は体の奥と手前を回り、顔の高さまでは上がらない */
(K => {
  'use strict';
  const { A, hash: H } = K, { lerp, clamp } = A, { sin, cos, PI, max, min } = Math;
  const band = (c, x, y, rx, ry, q0, q1, w, col) => { const q = [], n = 14; for (let i = 0; i <= n; i++) { const g = lerp(q0, q1, i / n); q.push([x + cos(g) * rx, y + sin(g) * ry - (i / n) * ry * .5]); } K.ribbon(c, q, w, col); };
  function wind(c, job, a, front) {
    const f = job.form, x = (f.x0 + f.x1) / 2, ground = f.bottom + max(job.lift, 14), high = lerp(f.bottom, f.top, job.faces.length ? .3 : .42), n = job.calm ? 2 : 3, spin = job.t * (job.calm ? .5 : 2.1), r0 = clamp(f.w * .5, 20, 150);
    for (let i = 0; i < n; i++) {
      const u = (job.t * (job.calm ? .12 : .3) + i / n + H(job.seed) * .3) % 1, y = lerp(ground, high, u), rx = r0 * (.62 + .56 * sin(u * PI * .8 + .4)), ry = rx * .24, al = sin(u * PI) ** .7 * a, q = spin + i * 2.3 + u * 3;
      // 0〜π が手前、π〜2π が奥。それぞれの半周だけを描く
      const from = front ? .12 : PI + .12, phase = (q % PI) / PI; for (const k of [0, 1]) { const s = from + (phase + k - 1) * PI * .92, a0 = max(from, s), a1 = min(from + PI * .84, s + PI * .95); if (a1 - a0 < .3) continue; c.globalAlpha *= al; band(c, x, y, rx, ry, a0, a1, 5.6, front ? 'rgba(104,206,198,.62)' : 'rgba(90,180,184,.5)'); band(c, x, y - .6, rx, ry, a0 + .06, a1 - .06, 2.6, '#f4fffb'); c.globalAlpha /= al || 1; }
    }
  }
  K.state('up', {
    order: 70, rate: [.5, .34], when: (s, e) => s.up && !e.d.flyer ? s.up : 0,
    under(c, job, a) {
      if (a < .02) return; const f = job.form, x = (f.x0 + f.x1) / 2, ground = f.bottom + job.lift, r = clamp(f.w * .52, 20, 150) * (.7 + .3 * a);
      K.glow(c, x, f.bottom + 4, clamp(f.w * .5, 18, 110), '#d8fff4', .42 * a);
      // 地面に残る風の輪。体が高く上がるほど広く薄い
      c.save(); c.globalAlpha *= a * clamp(1 - job.lift / 420, .3, 1); for (let i = 0; i < 2; i++) { const q = job.t * (job.calm ? .5 : 1.7) + i * PI; band(c, x, ground + 1, r * (.86 + i * .3), r * .2, q, q + 2.3, 3.4, i ? 'rgba(150,226,214,.75)' : 'rgba(244,255,250,.9)'); } c.restore();
      wind(c, job, a, false);
    },
    over(c, job, a) {
      if (a < .02) return; wind(c, job, a, true); const f = job.form, ground = f.bottom + job.lift, n = job.calm ? 3 : 8;
      for (let i = 0; i < n; i++) { const r = H(i * 7 + job.seed), u = (job.t * (job.calm ? .1 : .26 + r * .16) + r * 3) % 1, x = lerp(f.x0 - 6, f.x1 + 6, H(i * 3 + job.seed + 1)) + sin(job.t * 1.4 + i * 2) * 5, y = lerp(ground, lerp(f.bottom, f.top, .55), u); if (K.onFace(job, x, y, 3)) continue; const k = sin(u * PI) * a; if (i % 3) { K.glow(c, x, y, 6, '#b9fff0', .7 * k); c.globalAlpha *= k; c.fillStyle = '#ffffff'; c.beginPath(); c.ellipse(x, y, 1.7, 1.7, 0, 0, 7); c.fill(); c.globalAlpha /= k || 1; } else K.star(c, x, y, 5.4 * k, '#fbfff2', i); }
    }
  });
})(MagicArt);

// ==== plant.js ====
/* つると花。茎は足もとから体の側面をのぼり、手前と奥を交互に回る。顔の高さへ来る前に止まり、先は体の外へそれて葉をひらく。
   かかった瞬間から 1.2 秒かけて伸び、葉、つぼみ、花の順に開く。花は頭の横と肩に寄せる */
(K => {
  'use strict';
  const { A, hash: H } = K, { lerp, clamp } = A, { sin, cos, PI, max, min, round, hypot, atan2 } = Math;
  /* つるの道。2本が反対向きに回る。戻り値の front は手前を通る区間 */
  function paths(job) {
    const f = job.form, m = job.m; if (m.vineKey === f.t && m.vine) return m.vine; const face = job.faces, limit = face.length ? min(...face.map(([, y, r]) => y > f.top + f.h * .5 ? y + r * 1.1 : y + r * 1.25)) : lerp(f.bottom, f.top, .86), low = face.some(([x, y]) => y > lerp(f.bottom, f.top, .4) || Math.abs(x - (f.x0 + f.x1) / 2) > f.w * .16), list = [], turns = clamp(f.h / max(40, f.w) * .8, .8, 1.7);
    for (let j = 0; j < 2; j++) {
      const q = [], n = 40, dir = j ? -1 : 1, top = low ? lerp(f.bottom, f.top, .8 - j * .16) : lerp(f.bottom, max(limit, f.top + f.h * .12), j ? .74 : 1);
      for (let i = 0; i <= n; i++) { const u = i / n, y = lerp(f.bottom - 2, top, u), [a, b] = f.span(y), g = PI * (.05 + (j ? .1 : 0)) + u * turns * PI * 2, cx = (a + b) / 2, half = (b - a) / 2 + 2, z = sin(g); let x = cx - dir * cos(g) * half; const hid = K.onFace(job, x, y, 5); const sag = max(0, z) * clamp(half * .3, 3, 20) + sin(u * 19 + j * 2) * 1.3; q.push({ x, y: y + sag, front: z > 0 && !hid, side: x < cx ? -1 : 1 }); }
      list.push(q);
    }
    m.vineKey = f.t; return m.vine = list;
  }
  const runs = (q, front, grow) => { const out = [], last = (q.length - 1) * grow; let cur = null; for (let i = 0; i < q.length; i++) { if (i > last + 1) break; const e = i > last ? last - i + 1 : 1, p = e < 1 && i ? [lerp(q[i - 1].x, q[i].x, e), lerp(q[i - 1].y, q[i].y, e)] : [q[i].x, q[i].y]; if (q[i].front === front) { if (!cur) { cur = { i0: i, p: i ? [[q[i - 1].x, q[i - 1].y]] : [] }; out.push(cur); } cur.p.push(p); } else if (cur) { cur.p.push(p); cur = null; } } if (cur) cur.end = 1; return out.filter(r => r.p.length > 1); };
  // 葉。丸みのある若葉。u は開き具合
  const LEAF = A.pathOf(k => { k.moveTo(0, 0); k.bezierCurveTo(-.62, -.18, -.66, -.86, 0, -1.3); k.bezierCurveTo(.66, -.86, .62, -.18, 0, 0); k.closePath(); });
  K.leaf = (c, x, y, r, an, u = 1, dark = 0) => { if (u <= .02) return; c.save(); c.translate(x, y); c.rotate(an); c.scale(r * u, r * u); c.fillStyle = dark ? '#3f7636' : '#7cbf46'; c.strokeStyle = '#23431f'; c.lineWidth = .16; c.stroke(LEAF); c.fill(LEAF); c.clip(LEAF); c.fillStyle = dark ? '#558c40' : '#b4e268'; c.beginPath(); c.moveTo(0, .1); c.lineTo(0, -1.4); c.lineTo(-1, -1.4); c.lineTo(-1, .1); c.fill(); c.strokeStyle = dark ? '#2f5c2b' : '#4d8a35'; c.lineWidth = .08; c.beginPath(); c.moveTo(0, 0); c.lineTo(0, -1.15); c.stroke(); c.restore(); };
  function climb(c, job, a, front) {
    const f = job.form, z = clamp(min(f.w, f.h) * .036, 2.4, 5.4), leafy = clamp(min(f.w, f.h) * .1, 7, 15), wave = job.calm ? 0 : sin(job.t * 1.6 + job.seed) * .1;
    paths(job).forEach((q, j) => {
      const grow = K.out(clamp(a * 1.25 - j * .12, 0, 1)), n = q.length - 1;
      for (const r of runs(q, front, grow)) { const a0 = r.i0 ? 1 : .7, a1 = r.end ? 0 : 1; K.ribbon(c, r.p, z * 2, '#23401f', a0, a1); K.ribbon(c, r.p, z * 1.3, front ? '#5e9c3c' : '#44753a', a0, a1); if (front) K.ribbon(c, r.p.map(([x, y]) => [x - z * .12, y - z * .26]), z * .42, '#b7e36f', a0, a1); }
      for (let i = 1 + j; i <= n; i += 3) { const p = q[i], u = i / n; if (p.front !== front || u > grow) continue; const s = q[max(0, i - 1)], e = q[min(n, i + 1)], along = atan2(e.y - s.y, e.x - s.x) + PI / 2, d = ((i - 1 - j) / 3) % 2 ? 1 : -1, open = K.back(clamp((grow - u) * 5, 0, 1)); K.leaf(c, p.x, p.y, leafy * (.62 + .4 * H(i * 3 + j)), along + d * (.95 + .3 * H(i)) + wave, open, !front); }
      // 巻きひげ。先がくるりと丸まる
      if (front && grow > .5) for (const i of [8 + j * 5, 22 + j * 4]) { const p = q[i]; if (!p?.front || i / n > grow) continue; const w = [], l = leafy * 1.1; for (let k = 0; k <= 12; k++) { const u = k / 12, g = u * 6.4; w.push([p.x + p.side * (l * u * .9 + cos(g) * l * .26 * u), p.y + l * u * .7 + sin(g) * l * .26 * u]); } K.ribbon(c, w, z * .8, '#3f7a34', 1, .2); }
    });
    // 地面の株。茎の切り口を隠す
    if (front && job.lift < 8) for (let i = 0; i < 6; i++) { const q = paths(job)[i % 2][0], d = i - 2.5; K.leaf(c, q.x + d * leafy * .16, f.bottom + 1, leafy * (.7 + .3 * H(i)), d * .5 + wave, K.back(clamp(a * 3, 0, 1)), i % 3 === 0); }
  }
  const PINK = [['#ffd3e0', '#ff8fb2', '#c84a7c'], ['#fff6cf', '#ffd25e', '#c2782a'], ['#ece0ff', '#b99cf4', '#7552b4'], ['#ffffff', '#ffe3ea', '#cf8aa2']];
  // 花。花びらは5枚、少しずつ開く。open は 0（つぼみ）〜1
  K.bloom = (c, x, y, r, i, open = 1, rot = 0) => {
    if (open <= .02) return; const [hi, mid, lo] = PINK[i % 4]; c.save(); c.translate(x, y); c.rotate(rot); c.scale(open, open); c.lineWidth = r * .13; c.strokeStyle = lo;
    for (let k = 0; k < 5; k++) { c.save(); c.rotate(k / 5 * PI * 2); const g = c.createLinearGradient(0, -r * 1.08, 0, 0); g.addColorStop(0, hi); g.addColorStop(1, mid); c.beginPath(); c.moveTo(0, -r * .1); c.bezierCurveTo(-r * .62, -r * .34, -r * .52, -r * 1.02, -r * .12, -r * 1.02); c.quadraticCurveTo(0, -r * .9, r * .12, -r * 1.02); c.bezierCurveTo(r * .52, -r * 1.02, r * .62, -r * .34, 0, -r * .1); c.fillStyle = g; c.fill(); c.stroke(); c.restore(); }
    c.fillStyle = '#ffdf6a'; c.strokeStyle = '#b0702a'; c.beginPath(); c.arc(0, 0, r * .3, 0, 7); c.fill(); c.stroke(); c.fillStyle = '#fff8d8'; c.beginPath(); c.arc(-r * .08, -r * .1, r * .1, 0, 7); c.fill(); c.restore();
  };
  K.state('vine', { order: 90, rate: [1.25, .45], when: (s, e) => s.vine && e.kind !== 'bridge' && e.kind !== 'river', under(c, job, a) { climb(c, job, a, false); }, over(c, job, a) { climb(c, job, a, true); } });
  // 花のつく所。頭の横にひとかたまり、つるがあれば茎の上にも
  function spots(job) {
    const f = job.form, m = job.m; if (m.bloomKey === f.t && m.bloomAt) return m.bloomAt; const [x, y, r] = job.faces[0] || [lerp(f.x0, f.x1, .62), f.top + f.h * .2, min(f.w, f.h) * .3], z = clamp(min(f.w, f.h) * .105, 6, 15) * (job.faces.length ? 1 : .85), out = [], side = x < -f.w * .12 ? 1 : job.seed % 2 ? 1 : -1;
    // 頭の上の縁に沿って、横へ流れるように3輪
    for (const [d, k, i] of [[.5, 1.15, 0], [.95, .82, 1], [.08, .66, 2]]) { const X = clamp(x + side * r * d, f.x0 + 3, f.x1 - 3), Y = max(f.roof(X) + z * .42, y - r * 1.9); out.push([X, Y, z * k, i]); }
    if (!job.s.vine) { const Y = lerp(f.bottom, f.top, .42), [a, b] = f.span(Y), X = side > 0 ? [b - z * .5, a + z * .5] : [a + z * .5, b - z * .5]; for (const q of X) if (!K.onFace(job, q, Y, z * .5)) { out.push([q, Y, z * .62, 3]); break; } }
    m.bloomKey = f.t; return m.bloomAt = out;
  }
  K.state('flower', {
    order: 95, rate: [.7, .4], when: (s, e) => s.flower && !/\bsil\b/.test(e.d.tags || '') && e.kind !== 'bridge' && e.kind !== 'river',
    over(c, job, a) {
      const sway = job.calm ? 0 : sin(job.t * 2 + job.seed) * .1;
      spots(job).forEach(([x, y, r, i], j) => { const o = K.back(clamp(a * 1.7 - j * .18, 0, 1)); if (o <= .02) return; for (const d of [-1, 1]) K.leaf(c, x + d * r * .35, y + r * .2, r * 1.25, d * 1.75 + sway, o, d < 0); K.bloom(c, x, y, r, i + job.seed, o, sway + i); });
      if (job.s.vine && a > .5) paths(job).forEach((q, j) => { for (const i of [9 + j * 3, 19 - j * 2]) { const p = q[i]; if (p?.front) K.bloom(c, p.x, p.y, clamp(min(job.form.w, job.form.h) * .06, 4, 9), i + j, K.back((a - .5) * 2), i + sway); } });
    }
  });
})(MagicArt);

// ==== stone.js ====
/* 石化。元の絵の明暗を残したまま、色だけを石へ移し、肌理・ひび・稜線の光を足す。顔と服のひだはそのまま読める。
   焼けた石（石＋火）は、下から赤く焼け、ひびの奥が光る */
(K => {
  'use strict';
  const { A, hash: H } = K, { lerp, clamp } = A, { sin, cos, PI, max, min, round } = Math;
  function cracks(job) {
    const f = job.form, m = job.m; if (m.crackKey === f.t && m.cracks) return m.cracks; const out = [];
    for (let i = 0; i < 9 && out.length < 5; i++) { const y = lerp(f.bottom, f.top, .08 + .84 * H(i * 5 + job.seed)), [a, b] = f.span(y), left = i % 2, q = [[left ? a : b, y]]; let an = (left ? 0 : PI) + (H(i + 3) - .5) * 1.2, l = f.h * (.05 + .05 * H(i + 8)), [x, Y] = q[0]; for (let j = 0; j < 4; j++) { an += (H(i * 9 + j * 3) - .5) * 1.7; x += cos(an) * l; Y += sin(an) * l * .9 + l * .12; q.push([x, Y]); } if (q.some(([u, v]) => K.onFace(job, u, v, -4))) continue; out.push(q); }
    m.crackKey = f.t; return m.cracks = out;
  }
  const born = e => / tera /.test(` ${e.d.tags || ''} `);
  K.state('stone', {
    order: 40, rate: [.55, .4], when: (s, e) => s.stone && !born(e),
    skin(S, a, job) {
      const f = job.form, z = clamp(f.h / 130, .7, 1.8);
      S.layer('color', a * .94, c => { const g = c.createLinearGradient(f.x0, f.top, f.x1, f.bottom); g.addColorStop(0, '#a89f96'); g.addColorStop(.55, '#978f98'); g.addColorStop(1, '#807a92'); S.all(c, g); });
      S.layer('screen', a, c => S.all(c, 'rgba(104,98,112,.62)')); // 髪や靴の黒を、石の灰色まで持ち上げる
      S.layer('source-over', a * .5, c => { const g = c.createLinearGradient(0, f.top, 0, f.bottom); g.addColorStop(0, 'rgba(206,199,190,.5)'); g.addColorStop(1, 'rgba(128,120,138,.62)'); S.all(c, g); S.spare(c, .5); });
      S.layer('multiply', a, c => { c.globalAlpha = .55; c.fillStyle = K.pattern(c, 'stone', 74 * z, job.seed * 7, job.seed * 3); c.fillRect(S.x0, S.y0, S.x1 - S.x0, S.y1 - S.y0); c.globalAlpha = 1; S.spare(c, .45); S.rim(c, -2.6 * z, -3 * z, 'rgba(84,76,104,.7)', .9); S.rim(c, -7 * z, -8 * z, 'rgba(120,112,140,.5)', .5); });
      S.layer('source-over', a, c => {
        S.rim(c, 1.5 * z, 2 * z, '#fff8e8', .82); S.rim(c, 4.5 * z, 6 * z, '#f2e8d8', .24);
        for (const q of cracks(job)) { A.matter.line(c, q.map(([x, y]) => [x + .8, y + 1]), 'rgba(255,250,236,.75)', 1.1 * z); A.matter.line(c, q, '#574f66', 1.25 * z); }
        // 足もとの苔と、かけら
        for (let i = 0; i < 7; i++) { const x = lerp(f.x0, f.x1, H(i * 3 + job.seed)), y = f.floor(x) - f.h * .05 * H(i + 5); c.fillStyle = i % 2 ? 'rgba(126,142,92,.6)' : 'rgba(150,160,112,.5)'; c.beginPath(); c.ellipse(x, y, 4.4 * z, 2.2 * z, 0, 0, 7); c.fill(); }
      });
    }
  });
  // 焼けた石。炎は出ない。熱だけが残る
  K.state('hot', {
    order: 45, rate: [.5, .8], flag: 'fire', when: (s, e) => s.fire && s.stone && !s.life && e.kind !== 'bridge' ? 1 : 0,
    under(c, job, a) { const f = job.form; K.glow(c, (f.x0 + f.x1) / 2, f.bottom - f.h * .3, max(f.w, f.h) * .7, '#ff6a2c', .45 * a); },
    skin(S, a, job) { const f = job.form, p = job.calm ? 1 : .85 + .15 * sin(job.t * 2.4); S.layer('screen', a * p, c => { const g = c.createLinearGradient(0, f.bottom, 0, f.top); g.addColorStop(0, 'rgba(255,92,30,.95)'); g.addColorStop(.5, 'rgba(230,70,30,.45)'); g.addColorStop(1, 'rgba(200,60,40,.08)'); S.all(c, g); S.rim(c, -2, -2.4, '#ffd07a', .8); for (const q of cracks(job)) { A.matter.line(c, q, '#ff7a2c', 3.4); A.matter.line(c, q, '#fff0b0', 1.3); } }); },
    over(c, job, a) { const f = job.form; if (!job.calm) for (let i = 0; i < 4; i++) { const u = (job.t * .35 + i / 4) % 1; K.V.puff(c, lerp(f.x0, f.x1, .2 + .6 * H(i + job.seed)) + sin(u * 6 + i) * 5, f.top + 4 - u * f.h * .4, 6 + 10 * u, .28 * sin(u * PI) * a, '#fff2e0'); } K.embers(c, (f.x0 + f.x1) / 2, f.bottom - f.h * .3, f.w * .8, f.h * .9, job.t, job.calm ? 1 : 3, job.seed, a); }
  });
})(MagicArt);

// ==== light.js ====
/* 光。奥にやわらかな光の輪、体の縁に金色の光、表面をゆっくり横切る反射、まわりに星と光の粒。
   面を白く塗らないので、表情と描き込みは残る。場面の明るさ（照明の計算）は本編の lights に任せる */
(K => {
  'use strict';
  const { A, hash: H } = K, { lerp, clamp } = A, { sin, cos, PI, max, min } = Math;
  K.state('light', {
    order: 65, rate: [.4, .5], when: (s, e) => s.light && !/\blumi\b/.test(e.d.tags || '') ? s.light : 0,
    under(c, job, a) {
      const f = job.form, x = (f.x0 + f.x1) / 2, y = lerp(f.bottom, f.top, .55), r = max(f.w, f.h) * (.62 + .1 * min(2, job.level('light'))), t = job.t;
      const ice = job.s.ice ? .55 : 1; K.glow(c, x, y, r * 1.5, '#ffd76a', .4 * a * ice); K.glow(c, x, y, r, '#fff6c4', (.62 + .05 * sin(t * 2)) * a * ice);
      // うすい光のすじ。ゆっくり回る
      c.save(); c.translate(x, y); c.rotate(job.calm ? .2 : t * .1); c.globalAlpha *= .5 * a; const ray = c.createRadialGradient(0, 0, r * .35, 0, 0, r * 1.25); ray.addColorStop(0, 'rgba(255,244,190,.75)'); ray.addColorStop(1, 'rgba(255,232,150,0)'); c.fillStyle = ray; c.beginPath();
      for (let i = 0; i < 11; i++) { const g = i / 11 * PI * 2 + .2 * sin(t * .5 + i * 2.4), w = .05 + .05 * H(i + job.seed); c.moveTo(0, 0); c.lineTo(cos(g - w) * r * 1.25, sin(g - w) * r * 1.25); c.lineTo(cos(g + w) * r * 1.25, sin(g + w) * r * 1.25); c.closePath(); } c.fill(); c.restore();
    },
    skin(S, a, job) {
      const f = job.form, dark = job.s.ice ? .42 : job.s.stone ? .8 : 1, u = (job.t * (job.calm ? .05 : .16) + job.seed * .1) % 1.6;
      S.layer('soft-light', a * .75 * dark, c => { S.all(c, '#ffdc84'); S.spare(c, .25); });
      S.layer('screen', a * dark, c => {
        S.rim(c, 1.8, 2.4, '#fff2b4', .95); S.rim(c, -1.8, -1.8, '#ffc65a', .7); S.rim(c, 0, f.h * .08, 'rgba(255,214,110,.5)', .5);
        // 横切る反射。細く、弱く
        const x = lerp(f.x0 - f.w * .3, f.x1 + f.w * .3, u / 1), w = f.w * .16; const g = c.createLinearGradient(x - w, 0, x + w, w * .5); g.addColorStop(0, 'rgba(255,248,214,0)'); g.addColorStop(.5, 'rgba(255,248,214,.55)'); g.addColorStop(1, 'rgba(255,248,214,0)'); S.all(c, g);
        S.spare(c, .1);
      });
    },
    over(c, job, a) {
      const f = job.form, t = job.t, n = job.calm ? 4 : 7, z = clamp(f.h * .05, 5, 13);
      for (let i = 0; i < n; i++) { const [x, y] = f.edge(Math.floor(H(i * 7 + job.seed) * f.n)), k = job.calm ? .6 : max(0, sin(t * (1.1 + .3 * H(i)) + i * 1.9)) ** 3; if (k < .04 || K.onFace(job, x, y, -3)) continue; K.glow(c, x, y, z * 1.5 * k, '#ffe58a', .7 * a); K.star(c, x, y, z * k * a, '#fffdf0', 0, .16); }
      if (!job.calm) for (let i = 0; i < 6; i++) { const r = H(i * 3 + job.seed), u = (t * (.1 + .07 * r) + r * 5) % 1, x = lerp(f.x0 - 12, f.x1 + 12, H(i * 11 + job.seed)) + sin(t + i * 2) * 6, y = lerp(f.bottom, f.top - 16, u); if (K.onFace(job, x, y, 2)) continue; const q = sin(u * PI) * a; K.glow(c, x, y, 7, '#ffdf7a', .75 * q); c.globalAlpha *= q; c.fillStyle = '#fffbe2'; c.beginPath(); c.arc(x, y, 1.7, 0, 7); c.fill(); c.globalAlpha /= q || 1; }
    }
  });
  // 暗くなる。夕闇の色を重ね、左上の縁だけ細く残す。足もとに影がまとわりつく
  K.state('dim', {
    order: 75, rate: [.6, .4], when: s => s.dim && !s.light,
    under(c, job, a) { const f = job.form; for (let i = 0; i < 4; i++) K.V.puff(c, lerp(f.x0, f.x1, (i + .5) / 4) + sin(job.t * .6 + i * 2) * 6, f.bottom - 4, clamp(f.w * .24, 14, 44), .42 * a, '#2c2850'); },
    skin(S, a, job) { const f = job.form; S.layer('multiply', a * .92, c => { const g = c.createLinearGradient(0, f.top, 0, f.bottom); g.addColorStop(0, '#8c86c0'); g.addColorStop(1, '#4c4684'); S.all(c, g); S.spare(c, .62); }); S.layer('screen', a, c => S.rim(c, 1.4, 1.8, '#8f9ad8', .6)); }
  });
})(MagicArt);

// ==== life.js ====
/* 命。顔のある相手には、顔をもう1つ描かない。胸のあたりに小さなぬくもりが灯るだけ。
   顔のない物には、体のいちばん広い所を探して、目と口を付ける。目はまばたきし、ときどきよそを見る。
   素材が自分の顔を持っている環境物（ObjectArt の awake）では、旗が来ないので何も足さない */
(K => {
  'use strict';
  const { A, hash: H } = K, { lerp, clamp } = A, { sin, cos, PI, max, min, floor, abs } = Math;
  // 目を付ける場所を絵に合わせて決めたもの。[x, y, 大きさ]（足もと 0、高さ 1 の割合）
  const EYES = { chair: [0, -.62, .1], cart: [.02, -.52, .15], crate: [0, -.5, .2], barrel: [0, -.52, .19], signpost: [0, -.74, .13], book: [0, -.5, .22], well: [0, -.24, .13], pole: [0, -.5, .055], barrels: [0, -.5, .12], teacup: [0, -.42, .24], log: [.05, -.5, .26], rlamp: [0, -.42, .17], oldlamp: [0, -.42, .17] };
  for (const k in EYES) K.matter.add(k, { eyes: EYES[k] });
  const spark = (c, job, a) => { const [x, y, r] = job.faces[0], f = job.form, X = lerp(x, (f.x0 + f.x1) / 2, .7), Y = y > f.top + f.h * .5 ? y - r * 1.5 : min(y + r * 2.4, f.bottom - f.h * .2), t = job.t, p = job.calm ? .6 : .5 + .5 * abs(sin(t * 2.6)) ** 3; K.glow(c, X, Y, clamp(f.h * .15, 13, 38), '#ffb0c8', (.3 + .34 * p) * a); };
  function eyes(c, x, y, r, job, a) {
    const t = job.t, bl = job.calm ? 0 : clamp(1 - abs((t + job.seed) % 3.9 - 1.8) * 8, 0, 1), g = floor((t + job.seed) / 2.6), lx = job.calm ? 0 : (H(g) - .5) * 1.2, ly = job.calm ? 0 : (H(g + 5) - .5) * .6, open = K.back(clamp(a * 1.4, 0, 1)), sleep = job.s.sleep;
    c.save(); c.translate(x, y); c.scale(open, open); c.lineCap = 'round';
    for (const d of [-1, 1]) {
      const X = d * r * .52; c.fillStyle = 'rgba(255,150,150,.45)'; c.beginPath(); c.ellipse(d * r * .86, r * .42, r * .22, r * .12, 0, 0, 7); c.fill();
      if (sleep || bl > .6) { c.strokeStyle = '#33203f'; c.lineWidth = r * .1; c.beginPath(); c.moveTo(X - r * .24, 0); c.quadraticCurveTo(X, r * .16, X + r * .24, 0); c.stroke(); continue; }
      c.save(); c.translate(X, 0); c.scale(1, 1 - bl); c.fillStyle = '#fffaf0'; c.strokeStyle = '#33203f'; c.lineWidth = r * .08; c.beginPath(); c.ellipse(0, 0, r * .28, r * .36, 0, 0, 7); c.fill(); c.stroke(); c.fillStyle = '#33203f'; c.beginPath(); c.ellipse(lx * r * .1, ly * r * .1 + r * .03, r * .18, r * .25, 0, 0, 7); c.fill(); c.fillStyle = '#ffffff'; c.beginPath(); c.arc(lx * r * .1 - r * .07, ly * r * .1 - r * .08, r * .075, 0, 7); c.arc(lx * r * .1 + r * .07, ly * r * .1 + r * .12, r * .035, 0, 7); c.fill(); c.restore();
    }
    c.strokeStyle = '#33203f'; c.lineWidth = r * .09; c.beginPath(); c.moveTo(-r * .16, r * .44); c.quadraticCurveTo(0, r * (sleep ? .5 : .62), r * .16, r * .44); c.stroke(); c.restore();
  }
  K.life = { eyes };
  K.state('born', {
    order: 100, rate: [.6, .4], when: s => s.born,
    over(c, job, a) {
      const f = job.form, t = job.t; if (job.faces.length) spark(c, job, a);
      else { const q = job.mat.eyes, [x, y, r] = q ? [q[0] * job.h, q[1] * job.h, q[2] * job.h] : [f.core[0], f.core[1], clamp(f.core[2] * .72, 6, 30)]; K.glow(c, x, y, r * 2, '#ffd0dc', .34 * a); eyes(c, x, y, r, job, a); }
      // 命の光の粒が2つ、体のまわりをめぐる
      if (!job.calm) for (let i = 0; i < 2; i++) { const g = t * 1.1 + i * PI + job.seed, x = (f.x0 + f.x1) / 2 + cos(g) * f.w * .58, y = lerp(f.bottom, f.top, .5) + sin(g * 1.3) * f.h * .3; if (K.onFace(job, x, y, 4)) continue; K.glow(c, x, y, 9, '#ff9cc0', .7 * a); K.star(c, x, y, 4.6, '#fff3f8', g, .24); }
    }
  });
})(MagicArt);

// ==== small.js ====
/* 小さな状態：なかま・きず・重い・やわらかい。どれも体の外か縁に置き、元の絵を隠さない */
(K => {
  'use strict';
  const { A, hash: H } = K, { lerp, clamp } = A, { sin, cos, PI, max, min, floor } = Math;
  // なかま。心が通った印のハート。体の外側の肩先でゆっくり弾む
  K.state('pal', { order: 110, rate: [.5, .4], when: (s, e) => s.pal && !e.d.person && !/\bami\b/.test(e.d.tags || ''), over(c, job, a) { const f = job.form, y = max(f.top + 4, lerp(f.bottom, f.top, .92)), [, x] = f.span(y), r = clamp(f.h * .08, 7, 13), b = job.calm ? 0 : sin(job.t * 2.2) * 2.4, X = x + r * 1.35; K.glow(c, X, y - r * .4 + b, r * 2, '#ffb0a0', .45 * a); K.heart(c, X, y - r * .4 + b, r * K.back(a) * (1 + (job.calm ? 0 : .06 * sin(job.t * 5))), '#ff7f92', .16, '#8a2c4c'); } });
  // きず。人物と生き物は、足をひきずる・目をつぶるなどの演技（Motion）が伝えるので、ここでは描かない。物には、ふちの明るい割れ目を1本
  K.state('hurt', {
    order: 48, rate: [.2, .4], when: (s, e) => s.hurt && !HV.castArt?.has(e) && !e.max && e.kind !== 'lotta' ? 1 : 0,
    over(c, job, a) { const f = job.form, z = clamp(min(f.w, f.h) / 90, .8, 2), q = [[-.06, .74], [.05, .56], [-.05, .42], [.07, .2], [.02, .1]].slice(0, 2 + Math.ceil(3 * a)).map(([u, v]) => { const y = lerp(f.bottom, f.top, v), [l, r] = f.span(y); return [(l + r) / 2 + u * f.w, y]; }); K.ribbon(c, q.map(([x, y]) => [x + 1.3 * z, y + .8 * z]), 5.4 * z, 'rgba(255,236,204,.75)', .1, .1); K.ribbon(c, q, 4.6 * z, 'rgba(48,26,48,.92)', .1, .1); for (const [i, d] of [[1, 1], [2, -1], [3, 1]]) if (q[i]) K.ribbon(c, [q[i], [q[i][0] + d * 7 * z, q[i][1] - 3 * z], [q[i][0] + d * 13 * z, q[i][1] + 2 * z]], 2.4 * z, 'rgba(48,26,48,.85)', 1, 0); }
  });
  /* 白ぬけ（言葉が1つ抜けた姿）。物語の表現なので、色と動きは元の値のまま。言葉が戻ると、0.7 秒かけて色が返ってくる */
  K.state('lost', { order: 200, rate: [.01, .7], when: (s, e, view) => !view && e.lost?.length ? 1 : 0, skin(S, a, job) { S.layer('source-over', a, c => { S.all(c, 'rgba(246,246,255,.86)'); const h = S.y1 - S.y0; c.fillStyle = `rgba(200,206,240,${(.2 + sin(job.t * 2) * .1).toFixed(2)})`; c.fillRect(S.x0, S.y0 + (job.t * .14 % 1.2 - .1) * h, S.x1 - S.x0, h * .05); }); } });
  // 重い。足もとの地面がしずみ、細いひびが走る。落ちる線が体の両わきに
  K.state('heavy', {
    order: 5, rate: [.25, .35], when: s => s.heavy && !s.up,
    under(c, job, a) { const f = job.form, x = (f.x0 + f.x1) / 2, w = f.w * .62 * K.out(a); c.save(); c.globalAlpha *= a; c.fillStyle = 'rgba(40,26,58,.34)'; c.beginPath(); c.ellipse(x, f.bottom + 2, w, max(6, w * .19), 0, 0, 7); c.fill(); for (let i = 0; i < 7; i++) { const g = i / 7 * PI * 2 + .3 + H(i + job.seed) * .5, q = [[cos(g) * w * .72, sin(g) * w * .14], [cos(g + .1) * w * .98, sin(g + .1) * w * .2], [cos(g - .06) * w * (1.14 + .2 * H(i)), sin(g - .06) * w * .26]].map(([u, v]) => [x + u, f.bottom + 3 + v]); A.matter.line(c, q.map(([u, v]) => [u, v + 1.4]), 'rgba(255,240,214,.6)', 1.6); A.matter.line(c, q, 'rgba(58,36,58,.85)', 2); } c.restore(); },
    // 体の両わきを、下へ押す線。上は細く消え、下は小さな矢じりで止まる
    over(c, job, a) { const f = job.form, l = clamp(f.h * .2, 14, 44), z = clamp(f.h / 90, .9, 2); for (const d of [-1, 1]) for (let i = 0; i < 2; i++) { const u = job.calm ? .5 : (job.t * .62 + i * .5 + (d > 0 ? .25 : 0)) % 1, y = lerp(f.top + f.h * .34, f.bottom - 4, K.smooth(u)), x = d < 0 ? f.x0 - (7 + i * 8) * z : f.x1 + (7 + i * 8) * z, k = a * sin(u * PI), o = c.globalAlpha; c.globalAlpha = o * k; for (const [w, col] of [[3.8, 'rgba(66,44,92,.85)'], [1.7, '#f3e2ff']]) { c.strokeStyle = col; c.lineWidth = w * z; c.lineCap = c.lineJoin = 'round'; c.beginPath(); c.moveTo(x, y - l * (1 - .5 * i)); c.lineTo(x, y); c.moveTo(x - 4.4 * z, y - 4.6 * z); c.lineTo(x, y); c.lineTo(x + 4.4 * z, y - 4.6 * z); c.stroke(); } c.globalAlpha = o; } }
  });
  // やわらかい。つやが丸くのり、体の両わきで「ぷる」と空気が揺れる（伸び縮みは本編が行う）
  K.state('soft', {
    order: 55, rate: [.4, .4], when: s => s.soft,
    skin(S, a, job) { const z = clamp(job.form.h * .05, 3, 10); S.layer('screen', a * .8, c => { S.rim(c, z * .6, z * .9, '#ffe6f0', .5); S.rim(c, z * .25, z * .35, '#ffffff', .6); S.spare(c, .5); }); },
    over(c, job, a) { const f = job.form, y = lerp(f.bottom, f.top, .42), k = job.calm ? 0 : sin(job.t * 7), l = f.h * .15, z = clamp(f.h / 90, .9, 2); for (const d of [-1, 1]) for (let i = 0; i < 2; i++) { const x = (d < 0 ? f.x0 : f.x1) + d * (7 + i * 7 + k * 2.4) * z, h = l * (1 - i * .32), q = []; for (let j = -6; j <= 6; j++) q.push([x - d * (j / 6) ** 2 * h * .34, y + j / 6 * h]); const o = c.globalAlpha; c.globalAlpha = o * a; K.ribbon(c, q, 4.6 * z, 'rgba(150,70,110,.5)'); K.ribbon(c, q, 2.8 * z, '#ffe0ec'); c.globalAlpha = o; } }
  });
})(MagicArt);
