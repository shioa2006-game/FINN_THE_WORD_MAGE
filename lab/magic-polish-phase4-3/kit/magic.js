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
  /* 小さな絵の作り置き。葉・しずく・結晶・ハートのように、同じ形を何十個も置くものは1度だけ描き、あとは画像を置く。
     paint(g) は半径1の大きさで描く。大きく見せるとき（r が 28 をこえる）は、呼び出し側が元の形を直に描く */
  const stamps = new Map(), CELL = 176, UNIT = 42;
  K.stamp = (c, key, paint, x, y, r, rot = 0, sy = 1) => {
    let p = stamps.get(key); if (!p) { p = document.createElement('canvas'); p.width = p.height = CELL; const g = p.getContext('2d'); g.translate(CELL / 2, CELL / 2); g.scale(UNIT, UNIT); g.lineCap = g.lineJoin = 'round'; paint(g); stamps.set(key, p); }
    const d = CELL / UNIT * r; c.save(); c.translate(x, y); if (rot) c.rotate(rot); c.drawImage(p, -d / 2, -d / 2 * sy, d, d * sy); c.restore();
  };
  K.stamps = () => stamps.size;
  // しずく。上がとがり、下が重い。a は傾き
  const DROP = A.pathOf(p => { p.moveTo(0, -1.5); p.bezierCurveTo(.25, -.8, .92, -.3, .86, .3); p.bezierCurveTo(.8, .95, -.8, .95, -.86, .3); p.bezierCurveTo(-.92, -.3, -.25, -.8, 0, -1.5); p.closePath(); });
  K.drop = (c, x, y, r, a = 1, tilt = 0, sy = 1) => {
    if (r <= .1 || a <= .01) return; const o = c.globalAlpha; c.globalAlpha = o * a; if (r <= 28) { K.stamp(c, 'drop', wet, x, y, r, tilt, sy); c.globalAlpha = o; return; } c.save(); c.translate(x, y); c.rotate(tilt); c.scale(r, r * sy); wet(c); c.restore(); c.globalAlpha = o;
  };
  const wet = c => {
    c.fillStyle = '#2f7fc0'; c.fill(DROP); c.scale(.8, .8); c.fillStyle = '#a5e2fa'; c.fill(DROP); c.fillStyle = '#ffffff'; c.beginPath(); c.ellipse(-.28, .02, .22, .42, .3, 0, TAU); c.fill();
  };
  K.heart = (c, x, y, r, col, rot = 0, edge) => { if (r <= .1) return; if (r <= 28) K.stamp(c, 'heart' + col + edge, g => love(g, col, edge), x, y, r, rot); else { c.save(); c.translate(x, y); c.rotate(rot); c.scale(r, r); love(c, col, edge); c.restore(); } };
  const love = (c, col, edge) => { c.save(); c.scale(.1, .1); c.beginPath(); c.moveTo(0, 9); c.bezierCurveTo(-22, -6, -7, -15, 0, -5); c.bezierCurveTo(7, -15, 22, -6, 0, 9); c.closePath(); if (edge) { c.strokeStyle = edge; c.lineWidth = 2.6; c.stroke(); } c.fillStyle = col; c.fill(); c.fillStyle = 'rgba(255,255,255,.7)'; c.beginPath(); c.ellipse(-5.4, -5.4, 2.4, 1.6, -.6, 0, TAU); c.fill(); c.restore(); };
  // ひし形の結晶（雪の粒）
  K.flake = (c, x, y, r, a, col = '#ffffff', edge = '#5aa6da') => {
    if (a <= .02) return; const o = c.globalAlpha; c.globalAlpha = o * a; if (r <= 28) K.stamp(c, 'flake' + col + edge, g => snow(g, 1, col, edge), x, y, r); else { c.save(); c.translate(x, y); snow(c, r, col, edge); c.restore(); } c.globalAlpha = o;
  };
  const snow = (c, r, col, edge) => {
    c.lineCap = 'round'; for (const [w, k] of [[r * .34, edge], [r * .17, col]]) { c.strokeStyle = k; c.lineWidth = w; c.beginPath(); for (let i = 0; i < 6; i++) { const t = i * PI / 3 + .26, X = cos(t), Y = sin(t); c.moveTo(0, 0); c.lineTo(X * r, Y * r); for (const s of [-1, 1]) { c.moveTo(X * r * .55, Y * r * .55); c.lineTo(X * r * .55 + cos(t + s * .9) * r * .34, Y * r * .55 + sin(t + s * .9) * r * .34); } } c.stroke(); }
  };

  // ---- 質感の版 ---- つなぎ目のない模様を1度だけ作り、繰り返して使う
  const N = 160, tiles = {};
  // 同じ格子点の値を画素ごとに計算し直さない。元と同じ精度で補間する。
  const noise = (seed, oct) => {
    const f = new Float32Array(N * N);
    let amp = 1, sum = 0;
    for (const s of oct) {
      const g = N / s, values = new Float64Array((s - 1) * 58 + 1);
      for (let i = 0; i < values.length; i++) values[i] = H(i + seed * 17.3 + s * 1.7);
      const phase = new Float64Array(N), first = new Uint16Array(N), next = new Uint16Array(N);
      for (let i = 0; i < N; i++) {
        const u = i / g, p = floor(u);
        first[i] = p % s; next[i] = (p + 1) % s; phase[i] = K.smooth(u - p);
      }
      for (let y = 0; y < N; y++) {
        const a = first[y] * 57, b = next[y] * 57;
        for (let x = 0; x < N; x++) {
          const i = first[x], j = next[x], u = phase[x];
          f[y * N + x] += amp * lerp(lerp(values[a+i], values[a+j], u), lerp(values[b+i], values[b+j], u), phase[y]);
        }
      }
      sum += amp; amp *= .55;
    }
    for (let i = 0; i < f.length; i++) f[i] /= sum;
    return f;
  };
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
  // 多数の背景を描いたあとで初めて版を作ると、縁取り画布への転送が遅くなる。
  // 小さな3面（計300 KiB）は舞台の初期化前にそろえて、以後は再利用する。
  K.warm();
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
    // 戦闘不能では膝を折る間だけ短い間隔で測り、立ち姿の輪郭を引きずらない。
    const down = !!job.e.down;
    if (m.down !== down) { m.down = down; m.fallAt = job.t; }
    const falling = down && job.t - m.fallAt < .46;
    const age = falling ? .08 : AGE;
    if (f && (f.down === down && f.sig === sig && (job.view || job.t - f.t < age && job.t >= f.t) || budget <= 0)) return blend(m, job.t);
    if (f) budget--; else fresh--; K.stats.form++;
    const raw = job.view ? fromMask(job) : fromPaint(job); raw.t = job.t; raw.sig = sig; raw.down = down; m.past = f && !job.view && f.down === down && !falling ? blend(m, job.t) : null; m.form = raw; m.pastT = job.t; return blend(m, job.t);
  };
  // 1コマに測り直すのは1体、はじめて測るのは4体まで
  K.form.frame = () => { budget = 1; fresh = 4; };
  K.form.full = () => fresh <= 0;
  // 前に測った形から、いまの形へ .25 秒で移る
  function blend(m, t) {
    const f = m.form, p = m.past, u = (t - m.pastT) / .25; if (!p || u >= 1 || u < 0 || p.empty || f.empty) { m.past = null; return f; }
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
    const mx = g.getTransform(), dev = hypot(mx.a, mx.b), x0 = -job.w * .8 - 26, x1 = -x0, y0 = -job.h * 1.24 - 26, y1 = 30;
    // 人物を同じ解像度で貼り直す場合は作業用画布の原点を実画素に合わせる。
    // 足もとや杖先は丸めず、余白を変えて顔の細線の二重補間を防ぐ。
    const cap = min(2.4, (SIZE - 6) / (x1 - x0), (SIZE - 6) / (y1 - y0));
    const exact = !mx.b && !mx.c && dev > 0 && mx.d > 0 && max(dev, mx.d) <= cap;
    const q = exact ? dev : min(max(.5, job.e.d.person ? dev * 1.4 : dev), cap), qy = exact ? mx.d : q;
    const align = (x, a, b, z) => exact ? (Math.round(b + a*x) - b)/a - 2/z : x - 2/z;
    const left = align(x0, mx.a, mx.e, q), top = align(y0, mx.d, mx.f, qy);
    const W = ceil((x1 - x0) * q) + 4, H = ceil((y1 - y0) * qy) + 4;
    const a = sheet(0), b = sheet(1), d = sheet(2), wipe = c => { c.setTransform(1, 0, 0, 1, 0, 0); c.globalAlpha = 1; c.globalCompositeOperation = 'source-over'; c.clearRect(0, 0, W, H); }, aim = c => c.setTransform(q, 0, 0, qy, -left * q, -top * qy);
    K.stats.skin++; wipe(a); a.save(); aim(a); a.lineCap = a.lineJoin = 'round'; job.paint(a); a.restore(); a.setTransform(1, 0, 0, 1, 0, 0); a.globalAlpha = 1; a.globalCompositeOperation = 'source-over';
    const lay = src => g.drawImage(src.canvas, 0, 0, W, H, left, top, W / q, H / qy);
    lay(a); let rims = 0;
    const S = {
      q, x0, y0, x1, y1, job,
      layer(mode, k, fn) {
        if (k <= .01) return; rims = 0; wipe(b); b.save(); aim(b); b.lineCap = b.lineJoin = 'round'; fn(b); b.restore(); b.setTransform(1, 0, 0, 1, 0, 0); b.globalAlpha = 1; b.globalCompositeOperation = 'destination-in'; b.drawImage(a.canvas, 0, 0, W, H, 0, 0, W, H);
        g.save(); g.globalAlpha *= min(1, k); g.globalCompositeOperation = mode; lay(b); g.restore();
      },
      rim(c, dx, dy, col, k = 1) {
        if (job.busy && rims++) return; // 混んでいるときは、重ねごとに1本だけ
        wipe(d); d.drawImage(a.canvas, 0, 0, W, H, 0, 0, W, H); d.globalCompositeOperation = 'destination-out'; d.drawImage(a.canvas, 0, 0, W, H, dx * q, dy * qy, W, H); d.globalCompositeOperation = 'source-in'; if (typeof col === 'function') { aim(d); col(d); d.setTransform(1, 0, 0, 1, 0, 0); } else { d.fillStyle = col; d.fillRect(0, 0, W, H); }
        c.save(); c.setTransform(1, 0, 0, 1, 0, 0); c.globalAlpha *= min(1, k); c.drawImage(d.canvas, 0, 0, W, H, 0, 0, W, H); c.restore();
      },
      all(c, col) { c.fillStyle = col; c.fillRect(x0, y0, x1 - x0, y1 - y0); },
      // 顔のまわりの塗りを薄くする。keep … 残す濃さ
      spare(c, keep = 0) { for (const [x, y, r] of job.faces) { c.save(); c.globalCompositeOperation = 'destination-out'; const p = c.createRadialGradient(x, y, r * .5, x, y, r * 1.3); p.addColorStop(0, `rgba(0,0,0,${1 - keep})`); p.addColorStop(1, 'rgba(0,0,0,0)'); c.fillStyle = p; c.fillRect(x - r * 1.4, y - r * 1.4, r * 2.8, r * 2.8); c.restore(); } }
    };
    // destination-in / source-in は描く矩形の外にも作用する。版ごとに760角の全域を
    // 合成せず、この体を貼り戻す画素だけを処理する。解像度・重ね順・縁の数は同じ。
    for (const c of [b, d]) {
      c.save(); c.resetTransform(); c.beginPath(); c.rect(0, 0, W, H); c.clip();
    }
    try { layers.forEach(f => f(S)); }
    finally { b.restore(); d.restore(); }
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
  K.begin = (W, t) => { K.busy = count > (K.busy ? 7 : 10); count = 0; K.form.frame(); if (t < clock - .01) K.reset(); clock = t; };
  K.reset = () => { minds = new WeakMap(); K.busy = false; count = clock = 0; K.clearHits?.(); };

  /* 顔のある所。複数の顔や専用の姿を持つ体には台帳の割合を使う。 */
  function facesOf(e, k, h, p) {
    const f = k.face; if (!f) return [];
    if (typeof f === 'function') return f(e).map(q => q.map(v => v * h));
    return [p ? [p.x, p.y, f[2] * h] : [f[0] * h, f[1] * h, f[2] * h]];
  }
  K.wear = (g, e, { view, t, w, h, k = 1, lift = 0, paint }) => {
    K.stats.wear++; K.behind?.(g, e); const m = K.mind(e, t), s = view ? view.r.rest : e.s, veil = view ? view.r.veil : e.s, calm = K.calm(), gap = t - m.at, live = [];
    for (const q of order) {
      const want = q.when(s, e, view, w, h) || 0, now = m.amt[q.name] || 0; if (!want && !now) continue;
      // はじめて見る体と、しばらく描いていなかった体は、変化の途中を見せない
      let a = want ? 1 : 0; if (gap >= 0 && gap < .5 && !calm) a = want ? min(1, now + gap / q.rate[0]) : max(0, now - gap / q.rate[1]);
      m.amt[q.name] = a; if (want) { if (!m['on' + q.name]) m['on' + q.name] = gap < .5 ? t : t - 9; m['lv' + q.name] = want; } else if (!a) m['on' + q.name] = 0;
      if (a > 0) live.push([q, a]);
    }
    m.at = t; if (!live.length) return paint(g,m); count++;
    // 大勢が同時に変わったコマは、形の測定を数コマに分ける。順番を待つ間（長くて .1 秒）は元の姿のまま描く
    if (!m.form && gap < .5 && K.form.full()) { for (const [q] of live) { m.amt[q.name] = 0; m['on' + q.name] = 0; } return paint(g,m); }
    // 同じコマの奥・面・手前で輪郭の測定と補間を共有する。
    let shape;
    const mat = K.matter.of(e), job = { e, view, w, h, k, t, m, s, mat, calm, busy: K.busy, seed: m.seed, lift, faces: facesOf(e, mat, h, m.eyes), level: n => m['lv' + n] || 1, age: n => t - (m['on' + n] || t), get form() { return shape ||= K.form(job); },
      paint(q) {
        paint(q, m);
        // 面を塗る直前に更新する。大きく屈んだコマでも目と口をよける。
        if (m.eyes && job.faces.length === 1 && typeof mat.face !== 'function') {
          const f = job.faces[0];
          f[0] = m.eyes.x; f[1] = m.eyes.y;
        }
      }
    };
    if (K.debug?.under !== 0) for (const [q, a] of live) q.under?.(g, job, a);
    const skins = live.filter(([q]) => q.skin && (!view || veil[q.flag || q.name] || q.always));
    if (skins.length) K.skin(g, job, skins.map(([q, a]) => S => q.skin(S, a, job))); else job.paint(g);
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
    const f = job.form, m = job.m, key = f; if (m.fireKey === key && m.fireBusy === job.busy && m.fire) return m.fire; const [many, big, style] = job.mat.burn, unit = clamp(min(f.w, f.h * 1.1) * .34, 13, 62) * big, n = clamp(round(f.w / (unit * .62) * many), 3, job.busy ? 5 : 11), back = [], front = [], s0 = job.seed * 3.1;
    for (let i = 0; i < n; i++) { const u = clamp((i + .5) / n + (H(i + s0) - .5) * .5 / n, .05, .95), x = lerp(f.x0, f.x1, u), y = f.roof(x), side = u * 2 - 1, up = (f.bottom - y) / f.h, k = (.62 + .55 * H(i * 3 + s0)) * (.68 + .5 * up); back.push({ x: x - side * unit * .1, y: y + unit * .42, w: unit * (.72 + .3 * H(i + 9)), h: unit * 1.72 * k, lean: side * .13, s: i * 2.17 + s0 }); }
    // 横に張り出した所からも立てる。背の高い体では、肩・ひじ・すその順に小さく
    const tall = f.h > f.w * 1.25; if (tall) for (const [v, k] of job.busy ? [[.5, .8]] : [[.62, .8], [.34, .7], [.14, .55]]) for (const d of [-1, 1]) { const y = lerp(f.bottom, f.top, v), [a, b] = f.span(y), x = d < 0 ? a : b; back.push({ x: x - d * unit * .16, y: y + unit * .3, w: unit * .7 * k, h: unit * 1.5 * k, lean: d * .16, s: v * 21 + d + s0 }); }
    // 手前。低い所だけ。顔と重なる候補は使わない
    const fn = style === 'leap' ? 3 : 2; for (let i = 0; i < fn; i++) { const u = fn === 2 ? [.2, .82][i] : [.16, .52, .86][i], y = lerp(f.bottom, f.top, tall ? .07 + .05 * H(i + s0) : .1 + .1 * H(i + s0)), [a, b] = f.span(y), x = lerp(a, b, u), z = unit * (style === 'leap' ? .62 : .46) * (.8 + .4 * H(i + s0 + 5)); if (!K.onFace(job, x, y - z * .9, z * .7)) front.push({ x, y, w: z * .8, h: z * 1.5, lean: (u - .5) * .22, s: i * 3.3 + s0 + 1 }); }
    m.fireBusy = job.busy; m.fireKey = key; return m.fire = { back, front, unit, style };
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
    const f = job.form, m = job.m; if (m.wetKey === f && m.eaves) return m.eaves; const out = [], n = clamp(round(f.w / 26), 3, 6);
    for (let i = 0; i < 40 && out.length < n; i++) { const u = .05 + .9 * H(i * 3.3 + job.seed), x = lerp(f.x0, f.x1, u), side = i % 3 === 0; let y = f.floor(x); if (side) { const v = lerp(f.bottom, f.top, .25 + .5 * H(i + job.seed)), [a, b] = f.span(v); out.push([i % 2 ? a + 1 : b - 1, v]); continue; } if (f.bottom - y > f.h * .07 || i > 24) { if (!out.some(q => Math.abs(q[0] - x) < f.w * .1)) out.push([x, y - 1]); } }
    m.wetKey = f; return m.eaves = out;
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
    order: 70, rate: [.5, .34], when: (s, e) => s.up && !e.down && !e.d.flyer ? s.up : 0,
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
    const f = job.form, m = job.m; if (m.vineKey === f && m.vine) return m.vine; const face = job.faces, limit = face.length ? min(...face.map(([, y, r]) => y > f.top + f.h * .5 ? y + r * 1.1 : y + r * 1.25)) : lerp(f.bottom, f.top, .86), low = face.some(([x, y]) => y > lerp(f.bottom, f.top, .4) || Math.abs(x - (f.x0 + f.x1) / 2) > f.w * .16), list = [], turns = clamp(f.h / max(40, f.w) * .8, .8, 1.7);
    for (let j = 0; j < 2; j++) {
      const q = [], n = 40, dir = j ? -1 : 1, top = low ? lerp(f.bottom, f.top, .8 - j * .16) : lerp(f.bottom, max(limit, f.top + f.h * .12), j ? .74 : 1);
      for (let i = 0; i <= n; i++) { const u = i / n, y = lerp(f.bottom - 2, top, u), [a, b] = f.span(y), g = PI * (.05 + (j ? .1 : 0)) + u * turns * PI * 2, cx = (a + b) / 2, half = (b - a) / 2 + 2, z = sin(g); let x = cx - dir * cos(g) * half; const hid = K.onFace(job, x, y, 5); const sag = max(0, z) * clamp(half * .3, 3, 20) + sin(u * 19 + j * 2) * 1.3; q.push({ x, y: y + sag, front: z > 0 && !hid, side: x < cx ? -1 : 1 }); }
      list.push(q);
    }
    m.vineKey = f; return m.vine = list;
  }
  const runs = (q, front, grow) => { const out = [], last = (q.length - 1) * grow; let cur = null; for (let i = 0; i < q.length; i++) { if (i > last + 1) break; const e = i > last ? last - i + 1 : 1, p = e < 1 && i ? [lerp(q[i - 1].x, q[i].x, e), lerp(q[i - 1].y, q[i].y, e)] : [q[i].x, q[i].y]; if (q[i].front === front) { if (!cur) { cur = { i0: i, p: i ? [[q[i - 1].x, q[i - 1].y]] : [] }; out.push(cur); } cur.p.push(p); } else if (cur) { cur.p.push(p); cur = null; } } if (cur) cur.end = 1; return out.filter(r => r.p.length > 1); };
  // 葉。丸みのある若葉。u は開き具合
  const LEAF = A.pathOf(k => { k.moveTo(0, 0); k.bezierCurveTo(-.62, -.18, -.66, -.86, 0, -1.3); k.bezierCurveTo(.66, -.86, .62, -.18, 0, 0); k.closePath(); });
  K.leaf = (c, x, y, r, an, u = 1, dark = 0) => { if (u <= .02) return; r *= u; if (r <= 28) return K.stamp(c, dark ? 'leaf-' : 'leaf', g => blade(g, dark), x, y, r, an); c.save(); c.translate(x, y); c.rotate(an); c.scale(r, r); blade(c, dark); c.restore(); };
  const blade = (c, dark) => { c.fillStyle = dark ? '#3f7636' : '#7cbf46'; c.strokeStyle = '#23431f'; c.lineWidth = .16; c.stroke(LEAF); c.fill(LEAF); c.clip(LEAF); c.fillStyle = dark ? '#558c40' : '#b4e268'; c.beginPath(); c.moveTo(0, .1); c.lineTo(0, -1.4); c.lineTo(-1, -1.4); c.lineTo(-1, .1); c.fill(); c.strokeStyle = dark ? '#2f5c2b' : '#4d8a35'; c.lineWidth = .08; c.beginPath(); c.moveTo(0, 0); c.lineTo(0, -1.15); c.stroke(); };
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
    const f = job.form, m = job.m; if (m.bloomKey === f && m.bloomAt) return m.bloomAt; const [x, y, r] = job.faces[0] || [lerp(f.x0, f.x1, .62), f.top + f.h * .2, min(f.w, f.h) * .3], z = clamp(min(f.w, f.h) * .105, 6, 15) * (job.faces.length ? 1 : .85), out = [], side = x < -f.w * .12 ? 1 : job.seed % 2 ? 1 : -1;
    // 頭の上の縁に沿って、横へ流れるように3輪
    for (const [d, k, i] of [[.5, 1.15, 0], [.95, .82, 1], [.08, .66, 2]]) { const X = clamp(x + side * r * d, f.x0 + 3, f.x1 - 3), Y = max(f.roof(X) + z * .42, y - r * 1.9); out.push([X, Y, z * k, i]); }
    if (!job.s.vine) { const Y = lerp(f.bottom, f.top, .42), [a, b] = f.span(Y), X = side > 0 ? [b - z * .5, a + z * .5] : [a + z * .5, b - z * .5]; for (const q of X) if (!K.onFace(job, q, Y, z * .5)) { out.push([q, Y, z * .62, 3]); break; } }
    m.bloomKey = f; return m.bloomAt = out;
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
    const f = job.form, m = job.m; if (m.crackKey === f && m.cracks) return m.cracks; const out = [];
    for (let i = 0; i < 9 && out.length < 5; i++) { const y = lerp(f.bottom, f.top, .08 + .84 * H(i * 5 + job.seed)), [a, b] = f.span(y), left = i % 2, q = [[left ? a : b, y]]; let an = (left ? 0 : PI) + (H(i + 3) - .5) * 1.2, l = f.h * (.05 + .05 * H(i + 8)), [x, Y] = q[0]; for (let j = 0; j < 4; j++) { an += (H(i * 9 + j * 3) - .5) * 1.7; x += cos(an) * l; Y += sin(an) * l * .9 + l * .12; q.push([x, Y]); } if (q.some(([u, v]) => K.onFace(job, u, v, -4))) continue; out.push(q); }
    m.crackKey = f; return m.cracks = out;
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

// ==== spell.js ====
/* 発動と飛翔。杖の先で字を画の順に結び、言葉の性質をまとった光になって飛び、相手にしみこむ。
   長さは本編の 10 区間（1区間 42 ミリ秒）のまま。区間のあいだは時刻で補うので、なめらかに動く。
   K.trail(c, line, x, y, t)  発射中の1コマ。x,y は杖の先（舞台の座標）
   K.arrive(line, t)          着いたとき。字がしみこむ絵と、体の縁の光を始める
   K.fate(e, how)             直前に着いた字の行方。'bounce' はじかれる、'pass' 素通りして消える、'crumble' くずれる */
(K => {
  'use strict';
  const { A, INK, hash: H } = K, { lerp, clamp } = A, { sin, cos, PI, max, min, floor, hypot, atan2, abs } = Math, TAU = PI * 2;
  // ---- 字を画の順に書く ---- 24×24 の升目の字形を、点の並びに直して持つ
  const books = {};
  const strokes = w => books[w] ||= (() => { const list = HV.WORDS[w].glyph.split(/(?=M)/).map(d => { const p = document.createElementNS('http://www.w3.org/2000/svg', 'path'); p.setAttribute('d', d); const len = p.getTotalLength(), n = max(2, Math.ceil(len / 1.5)), q = []; for (let i = 0; i <= n; i++) { const a = p.getPointAtLength(len * i / n); q.push([a.x - 12, a.y - 12]); } return { q, len }; }); return { list, len: list.reduce((a, s) => a + s.len, 0) }; })();
  K.write = (c, w, x, y, size, u = 1, { col, core = '#ffffff', edge = '#2f2048', a = 1, rot = 0, lw = 2.5 } = {}) => {
    if (a <= .02 || u <= 0) return; const g = strokes(w); let left = g.len * min(1, u); c.save(); c.globalAlpha *= a; c.translate(x, y); c.rotate(rot); c.scale(size / 24, size / 24); c.lineCap = c.lineJoin = 'round'; c.beginPath(); let tip = null;
    for (const s of g.list) { if (left <= 0) break; const n = min(s.q.length - 1, left / s.len * (s.q.length - 1)), k = floor(n); c.moveTo(s.q[0][0], s.q[0][1]); for (let i = 1; i <= k; i++) c.lineTo(s.q[i][0], s.q[i][1]); tip = s.q[k]; if (n > k) { tip = [lerp(s.q[k][0], s.q[k + 1][0], n - k), lerp(s.q[k][1], s.q[k + 1][1], n - k)]; c.lineTo(tip[0], tip[1]); } left -= s.len; }
    if (edge) { c.strokeStyle = edge; c.lineWidth = lw * 2.1; c.globalAlpha *= .8; c.stroke(); c.globalAlpha /= .8; } c.strokeStyle = col; c.lineWidth = lw * 1.25; c.stroke(); c.strokeStyle = core; c.lineWidth = lw * .55; c.stroke(); c.restore(); return tip && [x + tip[0] * size / 24, y + tip[1] * size / 24];
  };
  /* ---- 言葉ごとの粒 ---- 飛んだあとに残る。(c, x, y, r, i, u) r は大きさ、i は番号、u は 0（生まれた）〜1（消える） */
  const dot = (c, x, y, r, col) => { c.fillStyle = col; c.beginPath(); c.arc(x, y, max(.1, r), 0, 7); c.fill(); };
  K.GRAIN = {
    ruf: (c, x, y, r, i, u) => { const s = i % 2 ? 1 : -1, q = []; for (let k = 0; k <= 8; k++) { const g = k / 8 * 4.6 + u * 3; q.push([x + s * cos(g) * r * (1.5 - k * .13), y - u * r * 2 + sin(g) * r * (1 - k * .09)]); } K.ribbon(c, q, r * .55, '#dffff6'); },
    ig: (c, x, y, r, i, u) => K.flame(c, x, y + r, r * 1.5, r * 3 * (1 - u * .6), i + u * 2, i, 0, 1 - u, { still: 1, bare: 1 }),
    ak: (c, x, y, r, i, u) => K.drop(c, x, y + u * u * r * 6, r * .85 * (1 - u * .4), 1, 0, 1.2),
    gran: (c, x, y, r, i, u) => { c.strokeStyle = i % 2 ? '#f6dcff' : '#d99bf5'; c.lineWidth = r * .34 * (1 - u); c.beginPath(); c.arc(x, y, r * (.5 + u * 2.4), 0, 7); c.stroke(); },
    som: (c, x, y, r, i, u) => i % 3 ? (K.glow(c, x, y + u * r, r * 1.6, '#c9c2ff', .8), dot(c, x, y + u * r, r * .3, '#ffffff')) : K.moon(c, x, y + u * r, r * 1.05, -.4),
    sil: (c, x, y, r, i, u) => K.leaf(c, x + sin(u * 5 + i) * r, y + u * r * 2.4, r * 1.35, i * 2.1 + u * 3, 1, i % 2),
    tera: (c, x, y, r, i, u) => K.chip(c, x, y + u * u * r * 5, r * .95, i, u * 3 + i, ['#efdcc0', '#c19c78', '#6e5040']),
    sana: (c, x, y, r, i, u) => K.plus(c, x, y - u * r * 2, r * (1 - u * .5), i % 2 ? '#ffffff' : '#ffd3e0'),
    vel: (c, x, y, r, i, u, dx = 1, dy = 0) => { const l = r * (4.4 - u * 2), o = (H(i) - .5) * r * 3; K.ribbon(c, [[x - dx * l - dy * o, y - dy * l + dx * o], [x - dx * l * .5 - dy * o, y - dy * l * .5 + dx * o], [x - dy * o, y + dx * o]], r * .4, '#eaffff', 0, .3); },
    lumi: (c, x, y, r, i, u) => K.star(c, x, y - u * r, r * 1.7 * sin((1 - u) * PI * .5 + .01), '#fffbe0', i, .15),
    ami: (c, x, y, r, i, u) => K.heart(c, x, y - u * r * 1.6, r * .8 * (1 - u * .4), i % 2 ? '#ffb0a0' : '#ffd9a4', sin(i + u * 3) * .3),
    tor: (c, x, y, r, i, u) => { const a = H(i) * TAU; K.zap(c, [[x - cos(a) * r * 1.8, y - sin(a) * r * 1.8], [x, y], [x + cos(a) * r * 1.8, y + sin(a) * r * 1.8]], r * .16, r * .5, i + floor(u * 3), 1); },
    vita: (c, x, y, r, i, u) => { K.glow(c, x, y, r * (1.4 + u * 1.6), '#ff9cc8', .8); dot(c, x, y, r * .42 * (1 - u * .5), '#fff2f8'); },
    nil: (c, x, y, r, i, u) => { K.V.puff(c, x, y, r * (1.2 + u * 1.6), .7, '#3a3a78'); dot(c, x, y, r * .26 * (1 - u), '#e2e6ff'); }
  };
  // 小さな形
  const MOON = A.pathOf(p => { p.arc(0, 0, 1, .9, 5.1); p.arc(-.1, -.36, .82, 4.5, 1.25, true); p.closePath(); });
  K.moon = (c, x, y, r, rot = 0, col = '#fff6cf', edge = '#6a60c4') => { c.save(); c.translate(x, y); c.rotate(rot); c.scale(r, r); c.lineJoin = 'round'; c.strokeStyle = edge; c.lineWidth = .3; c.stroke(MOON); c.fillStyle = col; c.fill(MOON); c.restore(); };
  K.chip = (c, x, y, r, i, rot, [hi, mid, lo], slim = 1) => { c.save(); c.translate(x, y); c.rotate(rot); c.scale(r / slim ** .4, r * slim ** .6); const n = 5, p = []; for (let k = 0; k < n; k++) { const g = k / n * TAU, d = .72 + .42 * H(i * 5 + k); p.push([cos(g) * d, sin(g) * d]); } const go = q => { c.beginPath(); q.forEach(([a, b], j) => c[j ? 'lineTo' : 'moveTo'](a, b)); c.closePath(); }; go(p); c.lineJoin = 'round'; c.strokeStyle = lo; c.lineWidth = .26; c.stroke(); c.fillStyle = mid; c.fill(); go([p[2], p[3], p[4], [.08, .06]]); c.fillStyle = hi; c.fill(); c.restore(); };
  K.plus = (c, x, y, r, col) => { c.strokeStyle = 'rgba(190,64,112,.55)'; c.lineCap = 'round'; c.lineWidth = r * .95; const go = () => { c.beginPath(); c.moveTo(x - r * .7, y); c.lineTo(x + r * .7, y); c.moveTo(x, y - r * .7); c.lineTo(x, y + r * .7); c.stroke(); }; go(); c.strokeStyle = col; c.lineWidth = r * .55; go(); };

  // ---- 飛んでいく ----
  const WRITE = .36, FLY = .3; // 字を書き終えるところと、飛び始めるところ（全体を1とした割合）
  const body = e => { const b = HV.stage.body(e); return b; };
  function route(line, x, y) { // 杖の先から体のまんなかまで。人数が多いときは、途中まで1本にまとめる
    const many = line.targets.length > 3, all = line.targets.map(e => { const b = HV.objects?.impact(e) || body(e); return [b.cx, b.cy]; }); if (!all.length) return [];
    const mx = all.reduce((a, q) => a + q[0], 0) / all.length, my = all.reduce((a, q) => a + q[1], 0) / all.length, hub = many ? [lerp(x, mx, .34), lerp(y, my, .34) - 74] : null;
    // 飛び始めに一度だけ測る。途中に人がいれば、顔と重ならない方へ弧を曲げる。
    const faces = [];
    for (const e of HV.world.ents) {
      if (e.gone || e.s.hid || !e._inverse || !e.d.person) continue;
      const eye = K.mind(e, HV.stage.t).eyes;
      if (eye) faces.push(e._inverse.inverse().transformPoint(eye));
    }
    // 全体魔法は束から分かれたあとの枝も、実際の軌道で比べる。
    const path = (X, Y, arc) => m => {
      const a = lerp(x, X, m), b = lerp(y, Y, m) - sin(m * PI) * arc;
      if (!hub || m >= .62) return [a, b];
      const u = min(1, m / .34), k = K.smooth(clamp((m - .12) / .5, 0, 1));
      return [lerp(lerp(x, hub[0], u), a, k), lerp(lerp(y, hub[1], u), b, k)];
    };
    return all.map(([X, Y], j) => {
      const arc = min(150, 56 + abs(X - x) * .1 + j % 3 * 14);
      if (!faces.length) return path(X, Y, arc);
      let best, score = Infinity;
      for (const height of [arc, 0, -arc * .74, arc * 1.5]) {
        const candidate = path(X, Y, height);
        let cost = 0;
        for (let i = 1; i < 20; i++) {
          const [a, b] = candidate(i / 20);
          for (const f of faces) cost += max(0, 46 ** 2 - (a-f.x)**2 - (b-f.y)**2);
          cost += max(0, b - 630, 50 - b) ** 2;
        }
        if (cost < score) { score = cost; best = candidate; }
        if (!score) break;
      }
      return best;
    });
  }
  function comet(c, line, path, j, m0, m, t, a, head) { // 光の尾と粒。m0〜m がいま見えている区間
    const [hi, mid, , edge] = INK[line.w], crowd = line.targets.length > 6, q = [], n = crowd ? 6 : 12; for (let i = 0; i <= n; i++) q.push(path(lerp(m0, m, i / n)));
    const o = c.globalAlpha; c.globalAlpha = o * a * (crowd ? .54 : 1); K.ribbon(c, q, crowd ? 9 : 22, K.A.alpha(edge, .34), 0, .7); K.ribbon(c, q, crowd ? 6 : 15, mid, 0, .8); K.ribbon(c, q, crowd ? 2.7 : 6.4, hi, 0, .9);
    const grain = K.GRAIN[line.w], N = crowd ? 5 : 11; if (grain) for (let i = 1; i < N; i++) { const k = i / N, age = (m - k) / .55; if (age <= 0 || age >= 1 || K.calm() && i % 2) continue; const [x, y] = path(k), [x1, y1] = path(k + .02), d = hypot(x1 - x, y1 - y) || 1, side = (H(i * 3 + j) - .5) * (crowd ? 14 : 30); c.globalAlpha = o * a * min(1, (1 - age) * 1.8); grain(c, x - (y1 - y) / d * side, y + (x1 - x) / d * side, (crowd ? 4.4 : 7.4) * (.7 + .6 * H(i + 2)), i + j * 7, age, (x1 - x) / d, (y1 - y) / d); }
    c.globalAlpha = o; if (head) { const [x, y] = path(m), s = crowd ? 24 : lerp(48, 40, m); K.glow(c, x, y, s * 1.35, mid, .85 * a); K.glow(c, x, y, s * .8, hi, .8 * a); K.write(c, line.w, x, y, s, 1, { col: mid, edge, a, rot: line.neg ? PI : sin(t * 9) * .1 }); }
  }
  const NON = INK.non;
  K.trail = (c, line, x, y, t) => {
    const calm = K.calm(), step = line.step || .042, u = clamp(line.u + clamp((t - line.at) / step, 0, 1) * .1, 0, 1), [hi, mid, low, edge] = INK[line.w], s = HV.speed || 1; line.x = x; line.y = y; c.save(); c.lineCap = c.lineJoin = 'round';
    // ためる：まわりの光が杖の先へ集まり、字が画の順に現れる
    const gather = clamp(u / WRITE, 0, 1), go = K.smooth(clamp((u - FLY) / (1 - FLY), 0, 1)), stay = 1 - clamp((u - WRITE) / .16, 0, 1), X = x, Y = y, r = 30 + 8 * gather;
    if (stay > 0) {
      K.glow(c, X, Y, 78, mid, .62 * gather * stay); K.glow(c, X, Y, 34, hi, .7 * gather * stay);
      if (!calm) for (let i = 0; i < 10; i++) { const v = clamp((u * 3.1 - H(i) * .55) / .62, 0, 1); if (v <= 0 || v >= 1) continue; const g = i * 2.4 + v * 2.6 * (line.neg ? -1 : 1), d = (1 - v) * (62 + 26 * H(i + 4)); const q = []; for (let k = 0; k < 5; k++) { const e = max(0, v - k * .05), G = i * 2.4 + e * 2.6 * (line.neg ? -1 : 1), D = (1 - e) * (62 + 26 * H(i + 4)); q.push([X + cos(G) * D, Y + sin(G) * D * .8]); } K.ribbon(c, q, 5 * v + 1.4, hi, .5, 0); }
      // 字を囲む輪。唱えている間だけ、細く回る
      c.globalAlpha = stay * gather; for (const [k, w, col] of [[1, 3.6, edge], [1, 1.8, hi]]) { c.strokeStyle = col; c.lineWidth = w; for (let i = 0; i < 3; i++) { const g = (line.neg ? -1 : 1) * u * 5 + i * TAU / 3; c.beginPath(); c.arc(X, Y, r * k, g, g + 1.35); c.stroke(); } } c.globalAlpha = 1;
      const tip = K.write(c, line.w, X, Y, 50, gather, { col: mid, edge, a: stay }); if (tip && gather < 1) { K.glow(c, tip[0], tip[1], 13, '#ffffff', .9); K.star(c, tip[0], tip[1], 9, '#ffffff', u * 6, .16); }
      if (line.neg) K.write(c, 'non', X - 40, Y - 26, 32, min(1, gather * 1.6), { col: NON[1], edge: NON[3], a: stay });
    }
    if (u > FLY) { const R = line.route ||= route(line, x, y); R.forEach((p, j) => comet(c, line, p, j, max(0, go - .42), go, t, 1, true)); if (line.neg) R.slice(0, 6).forEach(p => { const [a, b] = p(go); for (let i = 0; i < 2; i++) { const g = -t * 11 + i * PI; K.star(c, a + cos(g) * 27, b + sin(g) * 27, 7, NON[0], g, .2); } }); }
    c.restore();
  };

  // ---- しみこむ ----
  let seals = [], ghosts = [], touched = new WeakMap(); const LIFE = .5;
  K.arrive = (line, t) => {
    if (line.route) ghosts.push({ line, t }); if (ghosts.length > 4) ghosts.shift();
    for (const e of line.targets) { const b = HV.objects?.impact(e) || body(e), c0 = body(e); seals = seals.filter(q => q.e !== e); seals.push({ e, w: line.w, neg: line.neg, t, dx: b.cx - c0.cx, dy: b.cy - c0.cy, r: clamp(min(b.w, b.h) * .5, 26, 58), from: line.x ?? b.cx - 100, crowd: line.targets.length > 6, fate: 'sink' }); touched.set(e, { w: line.w, t }); }
    if (line.w === 'vel' && !line.neg) flights = line.targets.slice(0, 8).map(e => ({ e, t }));
    if (seals.length > 60) seals = seals.slice(-60);
  };
  K.fate = (e, how) => { const q = seals.find(q => q.e === e); if (q) q.fate = how; if (how !== 'sink') touched.delete(e); };
  /* 飛ばされた物の尾。本編の移動（e._tw）を読むだけで、動きは変えない。火・水・雷・光をおびていれば、尾もその色になる */
  let flights = [];
  const TAIL = [['fire', 'ig', 'ember'], ['ice', 'ak'], ['wet', 'ak'], ['shock', 'tor'], ['light', 'lumi']];
  function tails(c, t) {
    flights = flights.filter(f => t >= f.t && t - f.t < 1.6 && !f.e.gone && (f.e._tw || t - f.t < .12));
    for (const { e } of flights) {
      const q = e._tw; if (!q) continue; const b = body(e), u = clamp(q.a / q.d, 0, 1), kind = TAIL.find(([f]) => e.s[f]), [hi, mid, , edge] = INK[kind ? kind[1] : 'vel'], z = clamp(b.h / 105, .7, 1.8), P0 = [], n = K.calm() ? 6 : 12;
      for (let k = n; k >= 0; k--) { const v = max(0, u - k * .034), m = HV.ease(v); P0.push([b.cx + lerp(q.x0, q.x1, m) - e.x, b.cy + lerp(q.y0, q.y1, m) - e.y - sin(v * PI) * (q.arc || 0) - (e._dy || 0)]); }
      c.save(); c.globalAlpha *= min(1, u * 6) * (1 - .4 * K.smooth((u - .7) / .3)); for (const [dy, w] of [[0, 1], [-.32, .5], [.32, .5]]) { const Q = P0.map(([x, y]) => [x, y + dy * b.h]); K.ribbon(c, Q, b.h * .3 * w, K.A.alpha(edge, .3), 0, .8); K.ribbon(c, Q, b.h * .2 * w, mid, 0, .8); K.ribbon(c, Q, b.h * .08 * w, hi, 0, .8); }
      const grain = K.GRAIN[kind ? kind[1] : 'vel']; for (let i = 1; i < n; i += 2) { const [x, y] = P0[i], age = 1 - i / n; c.globalAlpha = (1 - age) * min(1, u * 6); grain(c, x, y + (H(i + floor(u * 20)) - .5) * b.h * .5, 6 * z, i, age, q.x1 < q.x0 ? -1 : 1, 0); } c.restore();
    }
  }
  K.seals = (c, t) => {
    if (flights.length) tails(c, t);
    ghosts = ghosts.filter(g => t - g.t < .2 && t >= g.t); for (const { line, t: t0 } of ghosts) { const v = (t - t0) / .2; line.route.forEach((p, j) => comet(c, line, p, j, lerp(.58, 1, v), 1, t, 1 - v, false)); }
    seals = seals.filter(q => t - q.t < LIFE && t >= q.t && (HV.world.ents.includes(q.e)));
    for (const q of seals) {
      const u = (t - q.t) / LIFE, b = body(q.e), x = b.cx + q.dx, y = b.cy + q.dy, [hi, mid, , edge] = INK[q.w], calm = K.calm(), dir = x < q.from ? 1 : -1, o = { col: mid, edge };
      if (q.fate === 'bounce') { // 当たって、来たほうへはね返る
        const v = K.out(u); K.write(c, q.w, x + dir * (q.r * .5 + v * 62), y - sin(min(1, u * 1.15) * PI) * 54 + u * u * 26, 46 * (1 - u * .3), 1, { ...o, a: K.gone(u, .5), rot: dir * v * 1.5 }); if (u < .4) for (const d of [-.6, 0, .6]) { const g = (dir > 0 ? 0 : PI) + d, l = q.r * .5 + 24 * K.out(u * 2.5); K.ribbon(c, [[x + cos(g) * l, y + sin(g) * l], [x + cos(g) * (l + 9), y + sin(g) * (l + 9)], [x + cos(g) * (l + 17), y + sin(g) * (l + 17)]], 4.6 * (1 - u * 2.5), hi, .3, 0); } continue;
      }
      if (q.fate === 'pass') { K.write(c, q.w, x - dir * u * 26, y - u * 12, 38 * (1 + u * .3), 1, { ...o, edge: null, a: .62 * (1 - K.smooth(u * 1.25)) }); continue; }
      if (q.fate === 'crumble') { K.write(c, q.w, x, y, 40, 1, { ...o, a: clamp(1 - u * 3.4, 0, 1) }); for (let i = 0; i < 18; i++) { const k = clamp(u * 1.2 - H(i) * .16, 0, 1), X = x + (H(i * 3) - .5) * 40 + (H(i) - .5) * 26 * k, Y = y + (H(i * 5) - .5) * 38 + k * k * 58, r = 4.2 * (1 - k * k); dot(c, X, Y, r + 1.2, edge); dot(c, X, Y, r, i % 3 ? mid : hi); } continue; }
      const s = u < .22 ? lerp(1.06, 1.24, K.out(u / .22)) : lerp(1.24, .5, K.smooth((u - .22) / .78)), z = q.crowd ? .62 : 1, a = K.gone(u, .34);
      K.glow(c, x, y, q.r * 1.5 * (1.1 - u * .5), mid, .5 * a); K.write(c, q.w, x, y, q.r * 1.05 * s * z, 1, { ...o, a, rot: q.neg ? PI : 0 }); if (q.crowd) continue;
      // 輪が字へ向かって縮み、体の中へ入る
      for (let i = 0; i < (calm ? 1 : 3); i++) { const g = (q.neg ? -1 : 1) * (u * 4 + i * TAU / 3), R = q.r * lerp(1.45, .5, K.smooth(u)), p = []; for (let k = 0; k <= 10; k++) { const G = g + k / 10 * 1.5 * (q.neg ? -1 : 1); p.push([x + cos(G) * R, y + sin(G) * R * .92]); } c.save(); c.globalAlpha *= a; K.ribbon(c, p, 6.4, edge, 0, .3); K.ribbon(c, p, 4, hi, 0, .3); c.restore(); }
    }
  };
  // 言葉が入った体は、縁がその色にひと息だけ光る
  K.state('touched', { order: 120, rate: [.05, .3], always: 1, when: (s, e) => { const q = touched.get(e), t = HV.stage.t; return q && t >= q.t && t - q.t < .16 ? 1 : 0; }, skin(S, a, job) { const q = touched.get(job.e); if (!q) return; const [hi, mid] = INK[q.w], z = clamp(job.form.h / 100, .8, 2); S.layer('screen', a * .8, c => { S.rim(c, 1.3 * z, 1.6 * z, hi, .9); S.rim(c, -1.3 * z, -1.2 * z, mid, .8); S.spare(c, .5); }); } });
  K.dropSeals = () => { seals = []; ghosts = []; flights = []; touched = new WeakMap(); };
})(MagicArt);

// ==== burst.js ====
/* 着弾の部品。どれも (c, h, u, o) の形で、u は 0〜1 の進み具合。h は当たった体（毎コマ、いまの位置に合わせて作り直す）
     h = { ev, e, x, y, top, foot, ground, w, h, z, seed, t, calm, busy, back }   x,y は体のまんなか、foot は足もと、ground は地面、z は線の太さの倍率
   back が真のときは体の奥の層。輪のように体を囲む部品は、奥の半分と手前の半分を分けて描く
   乱数は番号から決めるので、同じ時刻なら同じ絵になる */
(K => {
  'use strict';
  const { A, V, hash: H } = K, { lerp, clamp, alpha } = A, { sin, cos, PI, max, min, floor, round, hypot } = Math, TAU = PI * 2, P = K.parts = {};
  const some = (h, n) => max(1, round(n * (h.calm ? .5 : 1) * (h.busy ? h.busy > 1 ? .3 : .5 : 1))), R = (h, i) => H(i * 3.17 + h.seed * 1.31);
  const dim = (c, a, fn) => { if (a <= .015) return; const o = c.globalAlpha; c.globalAlpha = o * min(1, a); fn(); c.globalAlpha = o; };
  const half = h => h.back ? [PI, TAU] : [0, PI];
  // 輪の半分。先細りの帯で描く
  const hoop = (c, x, y, rx, ry, w, col, [a, b], a0 = .6, a1 = .6) => { const q = [], n = 18; for (let i = 0; i <= n; i++) { const g = lerp(a, b, i / n); q.push([x + cos(g) * rx, y + sin(g) * ry]); } K.ribbon(c, q, w, col, a0, a1); };

  // ---- 地面と体を囲むもの ----
  // 広がる輪
  P.ring = (c, h, u, { col = '#ffffff', edge, r0 = .3, r1 = .85, w = 6, at = 'ground' }) => { const v = K.out(u), r = h.w * lerp(r0, r1, v) + 14, y = at === 'mid' ? h.y : at === 'top' ? h.top : h.ground; dim(c, K.gone(u, .35), () => { if (edge) hoop(c, h.x, y + 1.5, r, r * .27, (w + 3) * h.z * (1 - u * .6), edge, half(h)); hoop(c, h.x, y, r, r * .27, w * h.z * (1 - u * .7), col, half(h)); }); };
  // 縮む輪
  P.close = (c, h, u, { col = '#ffffff', edge, w = 5, at = 'mid' }) => { const r = lerp(h.w * .95 + 30, h.w * .3 + 8, K.smooth(u)), y = at === 'mid' ? h.y : h.ground; dim(c, K.bell(u) * 1.2, () => { if (edge) hoop(c, h.x, y + 1, r, r * .3, (w + 3) * h.z, edge, half(h)); hoop(c, h.x, y, r, r * .3, w * h.z, col, half(h)); }); };
  // 足もとから頭へ、体をなでる光の輪
  P.scan = (c, h, u, { col = '#ffffff', edge = '#888888', down = 0, grain, n = 10 }) => {
    const v = K.smooth(u), y = lerp(h.foot, h.top, down ? 1 - v : v), r = h.w * (.5 + .1 * sin(u * PI)) + 6; dim(c, K.bell(u) * 1.5, () => { for (let i = 0; i < 3; i++) { const Y = y + (down ? -1 : 1) * i * 7 * h.z; dim(c, 1 - i * .3, () => { hoop(c, h.x, Y + 1.4, r, r * .24, (6.5 - i * 1.6) * h.z, edge, half(h)); hoop(c, h.x, Y, r, r * .24, (4 - i) * h.z, col, half(h)); }); } });
    if (grain && !h.back) for (let i = 0; i < some(h, n); i++) { const k = R(h, i), a = (v - k) / .4; if (a <= 0 || a >= 1) continue; const g = R(h, i + 40) * TAU; dim(c, 1 - a, () => K.GRAIN[grain](c, h.x + cos(g) * r, lerp(h.foot, h.top, down ? 1 - k : k) + sin(g) * r * .2, 5.4 * h.z, i, a)); }
  };
  // 上（下）へ抜ける風のらせん
  P.wind = (c, h, u, { col = '#ecfff9', edge = 'rgba(84,186,180,.75)', down = 0, n = 3, wide = 1, w = 5 }) => { const from = down ? h.top - 20 : h.ground, to = down ? h.ground : lerp(h.foot, h.top, 1.1); for (let i = 0; i < n; i++) { const v = clamp(u * 1.35 - i * .12, 0, 1); if (v <= 0 || v >= 1) continue; const q = [], N = 16; for (let k = 0; k <= N; k++) { const s = clamp(v - (1 - k / N) * .34, 0, 1), g = s * 7.4 + i * TAU / n, r = h.w * wide * (.62 - .12 * s) + 10, front = sin(g) > 0; q.push([h.x + cos(g) * r, lerp(from, to, s) + sin(g) * r * .24, front]); } let run = []; const flush = () => { if (run.length > 2) dim(c, K.bell(v) * 1.5, () => { K.ribbon(c, run, (w + 2.6) * h.z, edge, .2, .2); K.ribbon(c, run, w * .62 * h.z, col, .2, .2); }); run = []; }; for (const p of q) { if (p[2] === !h.back) run.push(p); else flush(); } flush(); } };
  // 横へ回る風
  P.whirl = (c, h, u, { col = '#e4fcff', edge = 'rgba(58,150,196,.7)', n = 3, turn = 9 }) => { for (let i = 0; i < n; i++) { const g = u * turn + i * TAU / n, y = lerp(h.foot, h.top, .2 + .3 * i), r = h.w * (.56 + .2 * K.out(u)) + 10, q = []; for (let k = 0; k <= 14; k++) { const G = g - (1 - k / 14) * 2; if (sin(G) > 0 === !h.back) q.push([h.x + cos(G) * r, y + sin(G) * r * .26]); else if (q.length > 2) break; else q.length = 0; } if (q.length > 2) dim(c, K.bell(u) * 1.6, () => { K.ribbon(c, q, 8 * h.z, edge, 0, .5); K.ribbon(c, q, 4.4 * h.z, col, 0, .5); }); } };
  // 土ぼこり
  P.dust = (c, h, u, { n = 10, tone = '#d9c6a6', r = 1, far = .8 }) => { const N = some(h, n); for (let i = 0; i < N; i++) { const g = lerp(...half(h), (i + .5) / N), d = h.w * .4 + (18 + h.w * far * (.6 + .5 * R(h, i))) * K.out(u), s = (9 + 9 * R(h, i + 9)) * h.z * r * (.6 + .9 * u); V.puff(c, h.x + cos(g) * d, h.ground + sin(g) * d * .2 - s * .4 - u * 8 * h.z, s, .72 * K.gone(u, .3), tone); } };
  // 地面のひび
  P.cracks = (c, h, u, { n = 7, col = '#3a243a', glow }) => { if (!h.back) return; const g0 = K.out(min(1, u * 3.4)); dim(c, K.gone(u, .55), () => { for (let i = 0; i < n; i++) { const g = i / n * TAU + R(h, i) * .5, l = (h.w * .5 + 22 * h.z) * (.8 + .5 * R(h, i + 5)) * g0, q = [[0, 0], [.4, .1], [.72, -.08], [1, .06]].map(([d, s]) => [h.x + cos(g + s) * l * d, h.ground + 2 + sin(g + s) * l * d * .26]); K.ribbon(c, q.map(([a, b]) => [a, b + 1.6]), 5 * h.z, glow || 'rgba(255,240,214,.6)', 1, 0); K.ribbon(c, q, 3.8 * h.z, col, 1, 0); } }); };

  // ---- 散るもの・集まるもの ----
  const SHAPES = {
    star: (c, x, y, r, col, i) => K.star(c, x, y, r * 1.5, col, i, .17), dot: (c, x, y, r, col) => { K.glow(c, x, y, r * 2.4, col, .8); c.fillStyle = '#ffffff'; c.beginPath(); c.arc(x, y, r * .42, 0, 7); c.fill(); }, leaf: (c, x, y, r, col, i, u) => K.leaf(c, x, y, r * 1.5, i * 2 + u * 5, 1, i % 2), petal: (c, x, y, r, col, i, u) => { c.save(); c.translate(x, y); c.rotate(i + u * 4); c.scale(1, .55 + .4 * sin(u * 9 + i)); c.fillStyle = col; c.strokeStyle = 'rgba(150,60,100,.5)'; c.lineWidth = .9; c.beginPath(); c.moveTo(-r, 0); c.quadraticCurveTo(0, -r * .9, r, 0); c.quadraticCurveTo(0, r * .9, -r, 0); c.fill(); c.stroke(); c.restore(); },
    heart: (c, x, y, r, col, i, u) => K.heart(c, x, y, r, col, sin(i + u * 5) * .3, 'rgba(140,40,80,.55)'), flake: (c, x, y, r, col) => K.flake(c, x, y, r * 1.2, 1), plus: (c, x, y, r, col) => K.plus(c, x, y, r * .8, col), drop: (c, x, y, r) => K.drop(c, x, y, r * .8, 1, 0, 1.15), dry: (c, x, y, r, col, i, u) => { c.save(); c.translate(x, y); c.rotate(i * 2 + u * 6); c.fillStyle = i % 2 ? '#b9975a' : '#8d6f46'; c.strokeStyle = '#54402c'; c.lineWidth = 1; c.beginPath(); c.moveTo(-r * 1.2, 0); c.quadraticCurveTo(-r * .2, -r * 1.1, r * 1.2, -r * .2); c.quadraticCurveTo(r * .1, r * .7, -r * 1.2, 0); c.fill(); c.stroke(); c.restore(); },
    ash: (c, x, y, r, col, i, u) => { c.save(); c.translate(x, y); c.rotate(i + u * 5); c.fillStyle = i % 3 ? '#5c5262' : '#8e8494'; c.fillRect(-r * .5, -r * .24, r, r * .48); c.restore(); }, ember: (c, x, y, r) => { K.glow(c, x, y, r * 2.2, '#ff8a2c', .85); c.fillStyle = '#fff0ae'; c.beginPath(); c.ellipse(x, y, r * .34, r * .5, 0, 0, 7); c.fill(); }, feather: (c, x, y, r, col, i, u) => { const a = sin(i + u * 7) * .7; K.ribbon(c, [[x - cos(a) * r * 1.6, y - sin(a) * r * 1.6], [x, y + r * .3], [x + cos(a) * r * 1.6, y + sin(a) * r * 1.6]], r * .9, col, 0, 0); }
  };
  /* 粒。move … out 外へ / in 中へ / up のぼる / down 落ちる / burst はじけて落ちる / orbit めぐりながらのぼる */
  P.motes = (c, h, u, { n = 12, shape = 'star', cols = ['#ffffff'], move = 'out', size = 7, far = 1, from = 1, spread = 1 }) => {
    if (h.back && move !== 'orbit') return; for (let i = 0; i < some(h, n); i++) {
      const a = R(h, i), b = R(h, i + 50), k = R(h, i + 90), v = clamp(u * 1.28 - k * .28, 0, 1); if (v <= 0 || v >= 1) continue; const g = i * 2.399 + a, e = K.out(v); let x, y, s = size * h.z * (.62 + .7 * b), al = min(1, (1 - v) * 2.6) * min(1, v * 9);
      if (move === 'out') { const d = (.42 + .5 * far * e) * from; x = h.x + cos(g) * (h.w * d + 30 * e * far); y = h.y + sin(g) * (h.h * d + 22 * e * far); } else if (move === 'in') { const d = 1 - K.smooth(v); x = h.x + cos(g) * (h.w * .5 + 46) * (d * 1.2 + .1); y = h.y + sin(g) * (h.h * .5 + 34) * (d * 1.2 + .1); } else if (move === 'up') { x = h.x + (a - .5) * h.w * 1.15 * spread + sin(v * 6 + i) * 6 * h.z; y = lerp(h.foot - h.h * b * .7, h.top - (4 + 52 * R(h, i + 21)) * h.z, e * .94); } else if (move === 'down') { x = h.x + (a - .5) * h.w * 1.25 * spread + sin(v * 7 + i) * 9 * h.z; y = lerp(lerp(h.foot, h.top, .5 + .55 * b), h.ground - 2, v * v * .5 + v * .5); }
      else if (move === 'burst') { const V0 = (120 + 160 * b) * h.z * far, q = -PI / 2 + (a - .5) * 2.7, T = v * .85; x = h.x + (k - .5) * h.w * .6 + cos(q) * V0 * T; y = min(h.ground, lerp(h.foot, h.top, .3 + .5 * k) + sin(q) * V0 * 1.25 * T + 330 * h.z * T * T); } else { const G = i * TAU / n + v * 5; if (sin(G) > 0 === h.back) continue; const r = h.w * .56 + 10; x = h.x + cos(G) * r; y = lerp(h.foot, h.top - 10, v) + sin(G) * r * .22; }
      dim(c, al, () => SHAPES[shape](c, x, y, s * (move === 'in' ? 1 - v * .5 : 1 - v * .3), cols[i % cols.length], i, v));
    }
  };
  const CHIPS = { wood: ['#eec48c', '#b07a48', '#4e3020'], plant: ['#d6ec9a', '#7fae4c', '#2e4a28'], paper: ['#fffaf0', '#e4d6b8', '#7a6a58'], cloth: ['#f6eef4', '#c4b0c8', '#62506c'], metal: ['#f4f8fc', '#a8b4c4', '#46505e'], glass: ['#ffffff', '#c4e4ee', '#5a8ca0'], clay: ['#fff6ec', '#dcb894', '#7a5038'], food: ['#ffe8b8', '#e0a050', '#704020'], other: ['#f0ebe2', '#b8b0bc', '#5c5468'] };
  // かけら。cols を省くと、体の素材の色になる。slim は細長さ。inward にすると、集まって体に貼り付く
  P.shards = (c, h, u, { n = 14, cols, size = 8, inward = 0, v = 1, slim = 1 }) => { if (h.back) return; cols ||= CHIPS[h.e && K.matter.of(h.e).skin] || CHIPS.other; for (let i = 0; i < some(h, n); i++) { const a = R(h, i), b = R(h, i + 30), k = R(h, i + 60), s = size * h.z * (.6 + .8 * b); if (inward) { const w = clamp(u * 1.5 - k * .5, 0, 1), g = i * 2.399, d = 1 - K.smooth(w); if (w <= 0) continue; dim(c, min(1, w * 5) * (1 - clamp((u - .72) / .28, 0, 1)), () => K.chip(c, h.x + cos(g) * h.w * (.34 + d * .7), h.y + sin(g) * h.h * (.36 + d * .5) + d * d * 20, s * (.5 + .5 * d), i, d * 5 + i, cols, slim)); continue; } const T = u * .9, q = -PI / 2 + (a - .5) * 2.9, V0 = (150 + 210 * b) * h.z ** .5 * v, x = h.x + (k - .5) * h.w * .8 + cos(q) * V0 * T, y0 = lerp(h.foot, h.top, .15 + .75 * R(h, i + 77)), y = min(h.ground - 1, y0 + sin(q) * V0 * 1.1 * T + 620 * T * T); dim(c, K.gone(u, .6), () => K.chip(c, x, y, s * (i % 3 ? 1 : .55), i, i + T * 11 * (a > .5 ? 1 : -1), cols, slim)); } };
  // 気流の線。out 外へ、in 中へ
  P.lines = (c, h, u, { n = 12, col = '#ffffff', edge = 'rgba(80,50,110,.55)', inward = 0, far = 1, w = 5, top = 0 }) => { if (h.back) return; if (h.busy) n = Math.ceil(n * .6); for (let i = 0; i < n; i++) { const g = top ? -PI * (.12 + .76 * (i + .5) / n) : i / n * TAU + R(h, i) * .25, v = inward ? 1 - K.smooth(u) : K.out(u), rx = h.w * .56 + 12, ry = h.h * .54 + 10, d0 = 1 + .62 * far * v, l = .3 * K.bell(u) * (.7 + .5 * R(h, i + 4)), p = d => [h.x + cos(g) * rx * d, h.y + sin(g) * ry * d], q = [p(d0), p(d0 + l * .5), p(d0 + l)]; dim(c, K.bell(u) * 1.6, () => { K.ribbon(c, q, (w + 2.4) * h.z, edge, inward ? 0 : .8, inward ? .8 : 0); K.ribbon(c, q, w * .6 * h.z, col, inward ? 0 : .8, inward ? .8 : 0); }); } };

  // ---- 言葉ごとの大きなもの ----
  // 炎の輪。足もとから立ち、体をなめて消える
  P.flames = (c, h, u, { n = 9, size = 1, cols }) => { const N = some(h, n), a = K.gone(u, .5); for (let i = 0; i < N; i++) { const [s0, s1] = half(h), g = lerp(s0, s1, (i + .5) / N), r = h.w * (.42 + .16 * K.out(u)), rise = K.back(min(1, u * 3.2)) * (1 - .45 * u), z = clamp(h.h * .34, 26, 92) * size * (h.back ? .84 + .5 * R(h, i) : .4 + .5 * R(h, i + 13)); K.flame(c, h.x + cos(g) * r, h.foot + sin(g) * r * .2 - u * 10, z * .62, z * 1.5 * rise, h.t, i * 1.9 + h.seed, cos(g) * .22, a, { still: 1, bare: h.back ? 0 : 1, cols }); } if (h.back && !h.busy) K.glow(c, h.x, h.y, max(h.w, h.h) * .85, '#ff8a34', .6 * a); };
  P.steam = (c, h, u, { n = 9, tone = '#f6f4fb', a = .75, wide = 1 }) => { const N = some(h, n); for (let i = 0; i < N; i++) { if (i % 3 === 0 !== h.back) continue; const k = R(h, i), v = clamp(u * 1.3 - k * .3, 0, 1); if (v <= 0) continue; const s = (13 + 12 * R(h, i + 8)) * h.z * (.5 + 1.2 * v); V.puff(c, h.x + (R(h, i + 3) - .5) * h.w * wide + sin(v * 5 + i * 2) * 11 * h.z, lerp(h.foot - h.h * .25 * k, h.top - 46 * h.z, K.out(v)), s, a * sin(min(1, v * 1.1) * PI), tone); } };
  // 水の冠。先は丸く、ところどころ玉になって離れる
  P.crown = (c, h, u, { size = 1, n = 9 }) => {
    const r = h.w * (.36 + .3 * K.out(u)) + 8, tall = clamp(h.h * .34, 24, 74) * size * K.bell(min(1, u * 1.12) ** .7), N = max(4, round(some(h, n) * .8)), [s0, s1] = half(h), at = (k, l) => { const g = lerp(s0, s1, k), R2 = r + l * .24; return [h.x + cos(g) * R2, h.ground + sin(g) * R2 * .26 - l]; }, beads = [];
    c.beginPath(); c.moveTo(...at(0, 0)); for (let i = 0; i < N; i++) { const k = (i + .5) / N, l = tall * (.62 + .6 * R(h, i + (h.back ? 20 : 0))) * (.72 + .28 * sin(k * PI)), d = .5 / N, [vx, vy] = at(k - d, tall * .2), [tx, ty] = at(k, l), [wx, wy] = at(k + d, tall * .2); c.lineTo(vx, vy); c.bezierCurveTo(...at(k - d * .3, tall * .26), ...at(k - d * .34, l), tx, ty); c.bezierCurveTo(...at(k + d * .34, l), ...at(k + d * .3, tall * .26), wx, wy); if (R(h, i + 5) > .4) beads.push([tx + (tx - h.x) * .05 * u, ty - 5 * h.z - 16 * u * h.z, (2.4 + 2.2 * R(h, i + 8)) * h.z]); }
    c.lineTo(...at(1, 0)); for (let i = 8; i >= 0; i--) { const g = lerp(s0, s1, i / 8); c.lineTo(h.x + cos(g) * (r - 2), h.ground + sin(g) * (r - 2) * .26 + 4 * h.z); } c.closePath();
    dim(c, K.gone(u, .58) * (h.back ? .72 : 1), () => { const f = c.createLinearGradient(0, h.ground - tall * 1.1, 0, h.ground + r * .26); f.addColorStop(0, 'rgba(250,255,255,.96)'); f.addColorStop(.4, 'rgba(160,226,250,.82)'); f.addColorStop(.8, 'rgba(92,176,230,.42)'); f.addColorStop(1, 'rgba(70,150,214,.12)'); c.fillStyle = f; c.fill(); c.strokeStyle = 'rgba(64,146,206,.62)'; c.lineWidth = 1.3 * h.z; c.lineJoin = 'round'; c.stroke(); beads.forEach(([x, y, q]) => K.drop(c, x, y, q)); });
  };
  // 落雷。空から体へ、体から地面へ
  P.bolt = (c, h, u, { w = 1, sky = 520 }) => { if (h.back) { K.glow(c, h.x, h.ground, h.w * .8 + 40, '#ffe25a', .8 * K.gone(u, .2)); return; } const a = K.gone(u, .35), k = h.seed + (h.calm ? 0 : floor(u * 4) * 17), x0 = h.x + 26 * sin(h.seed), q = [[x0, h.ground - sky], [h.x + 14, lerp(h.ground - sky, h.top, .5)], [h.x - 5, h.top + 4]]; dim(c, h.calm ? .55 : 1, () => { K.zap(c, q, 3.1 * w, 13, k, a); K.zap(c, [[h.x - 5, h.top + 4], [h.x - h.w * .42, h.y], [h.x - h.w * .3, h.ground]], 1.7 * w, 7, k + 5, a); if (h.busy > 1) return; K.zap(c, [[h.x - 5, h.top + 4], [h.x + h.w * .42, h.y + 4], [h.x + h.w * .34, h.ground]], 1.7 * w, 7, k + 9, a); if (u < .5) K.zap(c, [[h.x + 10, lerp(h.ground - sky, h.top, .55)], [h.x + 60, lerp(h.ground - sky, h.top, .72)], [h.x + 78, lerp(h.ground - sky, h.top, .86)]], 1.4 * w, 7, k + 3, a); }); K.glow(c, h.x, h.top, 60 * h.z, '#fff3a0', .85 * a); };
  // 地面をつたう電気
  P.arcs = (c, h, u, { n = 5, far = 1, at = 'ground' }) => { n = some(h, n); for (let i = 0; i < n; i++) { const [s0, s1] = half(h), g = lerp(s0, s1, (i + .2 + .6 * R(h, i)) / n), r = h.w * .4 + (20 + h.w * .7 * far) * K.out(u), y = at === 'mid' ? h.y : h.ground, q = []; for (let k = 0; k < 5; k++) { const G = g + (k - 2) * .16; q.push([h.x + cos(G) * r, y + sin(G) * r * (at === 'mid' ? .5 : .24)]); } K.zap(c, q, 1.25 * h.z, 4 * h.z, i * 13 + h.seed + (h.calm ? 0 : floor(u * 6) * 7), K.gone(u, .3)); } };
  // 芽と葉が、地面から育つ
  P.shoots = (c, h, u, { n = 7, tall = .62, dry = 0, bloom = 0 }) => { const N = some(h, n), grow = K.back(min(1, u * 1.9)), a = K.gone(u, .68); for (let i = 0; i < N; i++) { const [s0, s1] = half(h), g = lerp(s0, s1, (i + .5) / N), r = h.w * .46 + 9, x = h.x + cos(g) * r, y = h.ground + sin(g) * r * .2 + 2, l = clamp(h.h * tall, 26, 110) * (.6 + .55 * R(h, i)) * grow, s = cos(g) > 0 ? 1 : -1, q = []; for (let k = 0; k <= 8; k++) { const v = k / 8; q.push([x + s * sin(v * 2.1) * l * .24, y - l * v]); } dim(c, a, () => { K.ribbon(c, q, 5.4 * h.z, dry ? '#4c3a2a' : '#23401f', 1, .1); K.ribbon(c, q, 3.2 * h.z, dry ? '#a5834e' : '#7cbf46', 1, .1); for (const [k, d] of h.busy ? [[4, 1], [8, -1]] : [[3, 1], [5, -1], [8, 1]]) K.leaf(c, q[k][0], q[k][1], clamp(l * .2, 5, 15), d * 1.05 + s * .2, clamp(grow * 1.6 - k * .1, 0, 1), dry || h.back); if (bloom && i % 2) K.bloom(c, q[8][0], q[8][1], 7 * h.z, i, clamp(u * 3 - 1, 0, 1), i); }); } };
  // 葉がおおう
  P.canopy = (c, h, u) => { const n = h.busy ? 12 : 22, a = K.gone(u, .62); for (let i = 0; i < n; i++) { if (i % 3 === 0 !== h.back) continue; const v = R(h, i), g = PI * (1.02 + .96 * (i * 7 % n + .5) / n), k = K.back(clamp(u * 2.4 - v * .5, 0, 1)), d = .72 + .34 * R(h, i + 11), x = h.x + cos(g) * (h.w * .5 * d + (1 - k) * 60), y = h.y - h.h * .1 + sin(g) * (h.h * .52 * d + (1 - k) * 60); dim(c, a * min(1, k * 2), () => K.leaf(c, x, y, clamp(h.h * .13, 10, 26) * (.7 + .6 * R(h, i + 30)), cos(g) * 1.9 + PI * (.9 + .2 * v), 1, i % 2)); } };
  // 光がひらく
  P.rays = (c, h, u, { n = 14, col = '#fff3b0', r = 1, cols }) => { if (!h.back) return; const L = (max(h.w, h.h) * .62 + 46) * r * K.back(min(1, u * 1.6)), a = K.gone(u, .4); K.glow(c, h.x, h.y, L * 1.2, col, .85 * a); dim(c, a * .85, () => { for (let i = 0; i < n; i++) { const g = i / n * TAU + u * .5, w = .07 + .05 * R(h, i), l = L * (.86 + .5 * R(h, i + 7)), q = cols ? cols[i % cols.length] : col, f = c.createLinearGradient(h.x, h.y, h.x + cos(g) * l, h.y + sin(g) * l); f.addColorStop(.2, alpha(q, .95)); f.addColorStop(1, alpha(q, 0)); c.fillStyle = f; c.beginPath(); c.moveTo(h.x, h.y); c.lineTo(h.x + cos(g - w) * l, h.y + sin(g - w) * l); c.lineTo(h.x + cos(g + w) * l, h.y + sin(g + w) * l); c.fill(); } }); };
  // やみが下りる
  P.dusk = (c, h, u, { n = 10, tone = '#3a3568' }) => { for (let i = 0; i < some(h, n); i++) { if (i % 2 === 0 !== h.back) continue; const k = R(h, i), v = clamp(u * 1.2 - k * .2, 0, 1), s = (16 + 14 * k) * h.z * (.7 + .6 * v); V.puff(c, h.x + (R(h, i + 6) - .5) * h.w * 1.2, lerp(h.top - 24, h.foot, K.smooth(v)), s, .7 * K.bell(v), tone); } };
  // 灯がしぼんで、点になって消える
  P.snuff = (c, h, u, { col = '#ffe884' }) => { if (h.back) return; const r = (1 - K.smooth(min(1, u * 1.5))) * (max(h.w, h.h) * .6) + 4; K.glow(c, h.x, h.y, r * 1.3, col, .8 * (1 - u)); K.star(c, h.x, h.y, 13 * h.z * K.bell(clamp(u * 1.7 - .5, 0, 1)), '#fffbe0', 0, .13); };
  // 眠りのとばり
  P.sleep = (c, h, u, { n = 3, moon = 1 }) => { if (h.back) { K.glow(c, h.x, h.y - h.h * .2, max(h.w, h.h) * .8, '#8f88e0', .5 * K.bell(u)); return; } const a = K.gone(u, .62), hx = h.x + h.w * .3, hy = h.top; if (moon) { const y = hy - 30 * h.z - 8 * sin(u * 3); K.glow(c, hx, y, 30 * h.z, '#c9c2ff', .7 * a); dim(c, min(1, u * 6) * a, () => K.moon(c, hx, y, 13 * h.z, -.5 + u * .3)); } for (let i = 0; i < n; i++) { const v = clamp(u * 1.35 - i * .16, 0, 1); if (v <= 0) continue; const s = (7 + i * 3) * h.z, x = hx + (12 + i * 13) * h.z + sin(v * 5 + i) * 5, y = hy + 4 - (i * 9 + v * 26) * h.z; dim(c, K.bell(min(1, v * 1.05)) * 1.5, () => { for (const [w, col] of [[4.4, '#4a4290'], [2.1, '#f4f2ff']]) { c.strokeStyle = col; c.lineWidth = w * h.z; c.lineCap = c.lineJoin = 'round'; c.beginPath(); c.moveTo(x - s * .5, y - s * .5); c.lineTo(x + s * .5, y - s * .5); c.lineTo(x - s * .5, y + s * .5); c.lineTo(x + s * .5, y + s * .5); c.stroke(); } }); } };
  // 命の鼓動。光が胸へ入り、2回打つ
  P.beat = (c, h, u, { col = '#ff9cc8' }) => { if (h.back) { for (const t0 of [.28, .52]) { const v = clamp((u - t0) / .42, 0, 1); if (v > 0 && v < 1) dim(c, (1 - v) * .9, () => { c.strokeStyle = col; c.lineWidth = 7 * h.z * (1 - v) + 1; c.beginPath(); c.ellipse(h.x, h.y, h.w * (.35 + .5 * K.out(v)) + 8, h.h * (.35 + .45 * K.out(v)) + 8, 0, 0, 7); c.stroke(); }); } return; } const tall = h.h > h.w * 1.3, y = tall ? h.y - h.h * .06 : h.foot - h.h * .1, p = max(K.bell(clamp((u - .22) / .22, 0, 1)), K.bell(clamp((u - .46) / .24, 0, 1))); K.glow(c, h.x, y, (20 + 20 * p) * h.z, '#ffd0e4', .7 * K.gone(u, .7)); K.heart(c, h.x, y, (5 + 4.6 * p) * h.z * K.gone(u, .74), col === '#ff9cc8' ? '#ff7fae' : '#ff9a5c', 0, '#8a2c5c'); };
  // ほどける帯。効き目が抜けていく
  P.unravel = (c, h, u, { col = '#d8c8ff', edge = 'rgba(90,70,150,.6)', n = 5 }) => { for (let i = 0; i < n; i++) { if (i % 2 === 0 !== h.back) continue; const g = i * TAU / n + R(h, i), v = clamp(u * 1.2 - i * .04, 0, 1), q = []; for (let k = 0; k <= 26; k++) { const s = k / 26, d = (h.w * .46 + 6) * (1 + v * .5 * s), y = lerp(h.foot, h.top, .3 + .12 * i) - v * 40 * s * h.z; q.push([h.x + cos(g + s * 3.4 * (1 - v * .6)) * d, y + sin(g + s * 3.4) * d * .22]); } dim(c, K.bell(v) * 1.5, () => { K.ribbon(c, q, 5 * h.z * (1 - v * .5), edge, .1, .1); K.ribbon(c, q, 2.8 * h.z * (1 - v * .5), col, .1, .1); }); } };
  P.bubbles = (c, h, u, { n = 12 }) => { if (h.back) return; for (let i = 0; i < some(h, n); i++) { const k = R(h, i), v = clamp(u * 1.4 - k * .4, 0, 1); if (v <= 0 || v >= 1) continue; const r = (3 + 5 * R(h, i + 4)) * h.z * (.5 + v * .6), x = h.x + (R(h, i + 9) - .5) * h.w * .9 + sin(v * 8 + i) * 4, y = lerp(h.y + h.h * .2, h.top - 18 * h.z, v); c.strokeStyle = '#4a9cd0'; c.lineWidth = 1.8 * h.z; c.fillStyle = 'rgba(226,247,255,.6)'; c.beginPath(); c.arc(x, y, r, 0, 7); c.fill(); c.stroke(); c.fillStyle = '#ffffff'; c.beginPath(); c.arc(x - r * .34, y - r * .34, r * .26, 0, 7); c.fill(); } };
  // 打撃の星
  P.hit = (c, h, u, { size = 1, col = '#fff4b8', edge = '#e0672c', at = 0, n = 9 }) => { if (h.back) return; const r = clamp(min(h.w, h.h) * .36, 24, 72) * size * K.back(min(1, u * 3.6)), x = h.x + (at + .32) * h.w * .3, y = h.y + h.h * .06; dim(c, K.gone(u, .4), () => { for (const [k, q] of [[1.16, edge], [1, col], [.44, '#ffffff']]) { c.fillStyle = q; c.beginPath(); for (let i = 0; i < n * 2; i++) { const g = i / (n * 2) * TAU + h.seed, d = r * k * (i % 2 ? .46 : .84 + .32 * R(h, i)); c[i ? 'lineTo' : 'moveTo'](x + cos(g) * d, y + sin(g) * d); } c.closePath(); c.fill(); } }); };
  // すべっていく風。e._tw（移動）の向きに合わせる
  P.speed = (c, h, u, { n = 7 }) => { if (h.back) return; const tw = h.e?._tw, d = tw ? (tw.x1 < tw.x0 ? -1 : 1) : 1; for (let i = 0; i < n; i++) { const y = lerp(h.foot, h.top, (i + .5) / n), v = clamp(u * 1.3 - R(h, i) * .3, 0, 1), l = h.w * (.7 + .7 * R(h, i + 3)), x = h.x - d * (h.w * .4 + v * 34 * h.z); dim(c, K.bell(v) * 1.4, () => { const q = [[x - d * l, y], [x - d * l * .5, y], [x, y]]; K.ribbon(c, q, 6.4 * h.z, 'rgba(58,150,196,.6)', 0, .6); K.ribbon(c, q, 3.2 * h.z, '#f2feff', 0, .6); }); } };
  // はずむ弧
  P.boing = (c, h, u, { col = '#ffe0ec', edge = '#b05a88' }) => { if (h.back) return; for (let i = 0; i < 3; i++) for (const d of [-1, 1]) { const v = clamp(u * 1.25 - i * .1, 0, 1), x = h.x + d * (h.w * .5 + (8 + i * 10) * h.z + 9 * sin(v * 12) * (1 - v)), l = h.h * (.2 - i * .04), q = []; for (let k = -5; k <= 5; k++) q.push([x - d * (k / 5) ** 2 * l * .5, h.y + k / 5 * l]); dim(c, K.bell(v) * 1.4, () => { K.ribbon(c, q, 6 * h.z, edge); K.ribbon(c, q, 3.6 * h.z, col); }); } };
  // 影へ沈む／影から戻る
  P.shade = (c, h, u, { up = 0 }) => { const v = up ? 1 - u : u; for (let i = 0; i < 4; i++) { const q = []; for (let k = 0; k <= 14; k++) { const s = k / 14, g = i * TAU / 4 + v * 6 + s * 3.2, r = (h.w * .6 + 12) * (1 - s * .5) * (1 - v * .5); if (sin(g) > 0 === !h.back) q.push([h.x + cos(g) * r, lerp(lerp(h.top, h.ground, K.smooth(v)), h.ground, s) + sin(g) * r * .24]); else if (q.length > 2) break; else q.length = 0; } if (q.length > 2) dim(c, K.bell(u) * 1.5, () => { K.ribbon(c, q, 10 * h.z, 'rgba(38,36,92,.8)', 0, 0); K.ribbon(c, q, 4 * h.z, '#c4caff', 0, 0); }); } if (h.back) { c.save(); dim(c, K.bell(u), () => { c.fillStyle = '#1e1c50'; c.beginPath(); c.ellipse(h.x, h.ground + 2, h.w * .62, h.w * .15, 0, 0, 7); c.fill(); }); c.restore(); } };
  // 色があふれる
  const HUES = ['#ff8f8f', '#ffc46e', '#fff08a', '#9be08e', '#86c8ff', '#c79cff'];
  P.flood = (c, h, u) => { HUES.forEach((col, i) => { const q = [], g0 = i / 6 * TAU + .3; for (let k = 0; k <= 16; k++) { const s = K.out(min(1, u * 1.7)) * (.18 + .82 * k / 16), g = g0 + s * 2.1, d = s * (max(h.w, h.h) * .62 + 90 * h.z); q.push([h.x + cos(g) * d, h.y + sin(g) * d * .78]); } if (sin(g0 + 1) > 0 === h.back) return; dim(c, K.gone(u, .5), () => { const w = h.z * (1 - u * .55); K.ribbon(c, q, 15 * w, alpha('#ffffff', .8), 0, 0); K.ribbon(c, q, 11 * w, col, 0, 0); K.ribbon(c, q.map(([x, y]) => [x + 2 * w, y - 2 * w]), 3 * w, alpha('#ffffff', .8), 0, 0); }); }); };

  // ---- 進行役 ----
  let hits = []; const LIMIT = 48;
  // 1つの着弾が何でできているか。events.js が入れる。{ 名前: { parts:[[部品, 始まり, 長さ, 設定], …], shake, flash, fate } }
  K.recipes = {};
  function frame(q, t, back) {
    const e = q.e, live = e && HV.world.ents.includes(e) && !e.gone, b = live ? HV.stage.body(e) : q.b; if (live) q.b = { cx: b.cx, cy: b.cy, w: b.w, h: b.h, f: b.f, lift: e._h || 0 }; const w = min(b.w, 420), h = min(b.h, 420), lift = live ? e._h || 0 : q.b.lift || 0;
    return { ev: q.ev, e, x: b.cx, y: b.cy, w, h, top: b.cy - h / 2, foot: b.f, ground: b.f + lift, z: clamp(h / 105, .72, 2), seed: q.seed, t, calm: K.calm(), busy: hits.length > 14 ? 2 : hits.length > 7 ? 1 : 0, back };
  }
  const CUT = .16; // 同じ体に次の着弾が来たら、前の絵はこの秒数で引く
  const paint = (c, q, t, back) => { const h = frame(q, t, back); if (q.cut) c.globalAlpha *= clamp(1 - (t - q.cut) / CUT, 0, 1); c.lineCap = c.lineJoin = 'round'; const list = h.busy > 1 ? q.r.parts.slice(0, 3) : q.r.parts; /* 全員へ同時のときは、先頭の3つ（主な絵）だけ */ for (const [name, at, dur, o] of list) { const u = (t - q.t - at) / dur; if (u >= 0 && u < 1) P[name](c, h, u, o || {}); } };
  // 体の寸法だけが渡されたとき（ぶつかった直後など）は、同じ場所にいる相手を探して、動きについていけるようにする
  const owner = b => HV.world.ents.find(e => { if (e.gone || Math.abs(e.x - b.cx) > 400) return false; const q = HV.stage.body(e); return Math.abs(q.cx - b.cx) < .6 && Math.abs(q.cy - b.cy) < .6; });
  const lengthOf = r => r.life ||= max(.01, ...r.parts.map(p => p[1] + p[2]));
  K.impact = (ev, b) => {
    const r = K.recipes[ev]; if (!r || !b || r.keep === 1 || r.keep === 'body' && b.entity) return false; const S = HV.stage, e = b.entity || owner(b); if (r.shake) S.shake = max(S.shake, r.shake); if (r.flash) S.flash = r.flash; if (r.fate && e) K.fate(e, r.fate); r.also?.(b);
    if (r.parts.length) { hits = hits.filter(q => !(q.e === e && q.ev === ev && S.t - q.t < .05)); if (e) for (const q of hits) if (q.e === e && !q.cut && S.t - q.t > .05) q.cut = S.t; hits.push({ ev, e, r, t: S.t, seed: (hits.length * 7 + floor((b.cx || 0) * 1.7)) % 61 + 1, b: { cx: b.cx, cy: b.cy, w: b.w, h: b.h, f: b.f ?? b.cy + b.h / 2, lift: 0 } }); if (hits.length > LIMIT) hits.shift(); } return true;
  };
  // 体の奥。K.wear が、その体を描く直前に呼ぶ
  K.behind = (g, e) => { if (!hits.length) return; const t = HV.stage.t; for (const q of hits) if (q.e === e && t >= q.t) { g.save(); g.setTransform(HV.stage.matrix); g.globalAlpha = 1; paint(g, q, t, true); g.restore(); } };
  // 体の手前。全員を描き終えたあと、文字の表示より前に呼ばれる
  K.finish = (c, t) => { if (!K.on) return; if (hits.length) hits = hits.filter(q => t >= q.t && t - q.t < lengthOf(q.r) && !(q.cut && t - q.cut > CUT)); c.save(); for (const q of hits) { c.save(); paint(c, q, t, false); c.restore(); } K.seals(c, t); c.restore(); };
  K.clearHits = () => { hits = []; K.dropSeals(); };
  K.hits = () => hits.length;
})(MagicArt);

// ==== events.js ====
/* 着弾 123 種の組み立て。1行が1つのできごと
     名前: [分類, 見出し, ねらい, [[部品, 始まり, 長さ, 設定], …], その他]
   分類  A 専用の絵をそのまま使う／B 新しい専用の組み立て／C 改善した共通の部品を、色や量を変えて使う
         D いまの絵で十分（言葉がしみこむ絵だけ）／E 演出を足さないほうが自然（言葉がはね返る・素通りする）／F 将来の候補
   その他 shake, flash  画面の揺れと光。値は本編の X と同じ（増やしていない）
         fate  飛んできた字の行方。bounce はじかれる／pass 素通り／crumble くずれる
         on, pre, post  研究室で試すときの対象と、前後の状態。本編では使わない */
(K => {
  'use strict';
  const FIRE = ['#ffb84a', '#ff8a3a', '#fff0a8'], ICE = ['#ffffff', '#c8ecff', '#a8dcf6'], AIR = ['#ffffff', '#b8f6ea', '#8ae0d0'], VIO = ['#ffffff', '#e8c8ff', '#d09cf2'], ROSE = ['#ffffff', '#ffd0dc', '#ff9ab4'], GOLD = ['#ffffff', '#fff0b0', '#ffd860'], PEACH = ['#fff0d0', '#ffcf8a', '#ff9ab4'], BLOOM = ['#ffd0e2', '#ff9ab8', '#fff2c0', '#e6c8ff'], ZAP = ['#ffffff', '#fff29a', '#ffe04a'], NIGHT = ['#ffffff', '#c8d0ff', '#9aa4e8'], SKY = ['#ffffff', '#c4f2ff', '#7fd8f4'], ICEROCK = ['#ffffff', '#c4ecfc', '#5a9cc8'], STONE = ['#f0ebe2', '#b8b0bc', '#5c5468'], CLAY = ['#f2dcc0', '#c49c78', '#6a4c3a'];
  const ring = (col, edge, o) => ({ col, edge, ...o }), up = (shape, cols, n, o) => ({ shape, cols, n, move: 'up', ...o }), out = (shape, cols, n, o) => ({ shape, cols, n, move: 'out', ...o }), pop = (shape, cols, n, o) => ({ shape, cols, n, move: 'burst', ...o }), into = (shape, cols, n, o) => ({ shape, cols, n, move: 'in', ...o }), fall = (shape, cols, n, o) => ({ shape, cols, n, move: 'down', ...o });
  const BLOCK = [['dust', 0, .5, { n: 6, far: .3, r: .7 }]];
  const E = {
    // ---- 火と熱 ----
    burn: ['C', '火がつく', '足もとから炎が立ち、体の炎へつながる', [['flames', 0, .62, { n: 7, size: .8 }], ['motes', .04, .8, up('ember', FIRE, 11, { size: 5 })]], { on: 'mokujin', post: [['fire', 1]] }],
    blaze: ['B', '一気に燃えひろがる', '炎の輪が大きく開き、火の粉がはじける', [['ring', 0, .5, ring('#ffd27a', '#d8481c', { w: 9, r1: 1.05 })], ['flames', 0, .85, { n: 11, size: 1.28 }], ['motes', .05, 1, pop('ember', FIRE, 18, { size: 6 })]], { shake: 5, on: 'tree', post: [['fire', 2]] }],
    scorch: ['B', 'あちち', '小さな炎と湯気がぱっと上がる。人にはこわくない大きさ', [['flames', 0, .42, { n: 5, size: .55 }], ['lines', .04, .4, { n: 7, top: 1, col: '#fff0c0', edge: '#c8502a', far: .5, w: 4 }], ['steam', .1, .7, { n: 5, a: .5 }], ['motes', 0, .6, pop('ember', FIRE, 8, { size: 5 })]], { on: 'lotta', post: [['fire', 1]] }],
    bigfire: ['C', 'もっと大きな炎', '炎の輪を、量と高さだけ増やす', [['flames', 0, .8, { n: 10, size: 1.35 }], ['ring', .05, .5, ring('#ffc05a', '#c8401c', { w: 7, at: 'mid' })], ['motes', .05, .9, up('ember', FIRE, 16, { size: 6 })]], { on: 'mokujin', pre: [['fire', 1]], post: [['fire', 2]] }],
    hotstone: ['A', '石が赤く焼ける', '4.2 の専用の絵を維持', [['flames', 0, .6, { n: 6, size: .6 }], ['motes', 0, .8, up('ember', FIRE, 10)]], { on: 'rock', pre: [['stone', 1]], post: [['fire', 1]] }],
    boil: ['B', '湯がわく', '泡がのぼり、湯気がたちこめる', [['bubbles', 0, .9, { n: 12 }], ['steam', .1, 1, { n: 10 }]], { on: 'pond', post: [['fire', 1]] }],
    melt: ['A', '氷がとける', '4.2 の専用の絵を維持', [['steam', .1, .8, { n: 5, a: .5 }], ['motes', 0, .8, fall('drop', ICE, 12)]], { on: 'mokujin', pre: [['ice', 1]], post: [['ice', 0], ['wet', 1]] }],
    steam: ['A', 'いっきに湯気', '4.2 の専用の絵を維持', [['steam', 0, 1, { n: 13 }]], { on: 'mokujin', pre: [['wet', 1]], post: [['wet', 0]] }],
    skyfire: ['B', '空とぶちょうちん', '浮いた体の下に炎の輪がともり、灯がのぼる', [['flames', 0, .7, { n: 6, size: .72 }], ['rays', 0, .8, { col: '#ffc27a', n: 10, r: .8 }], ['motes', .05, 1, { shape: 'ember', cols: FIRE, n: 12, move: 'orbit', size: 6 }]], { on: 'barrel', pre: [['up', 1]], post: [['fire', 1]] }],
    balloon: ['F', '熱い空気でふくらむ', '第一章には、気球になる対象（d.bag）がまだいない。出てきたときのために、あたたかい風で用意してある', [['flames', 0, .5, { n: 5, size: .5 }], ['wind', .05, .9, { col: '#fff0d4', edge: 'rgba(232,140,70,.75)', n: 3 }], ['motes', .1, .8, up('ember', FIRE, 8, { size: 4 })]], { on: 'barrel', post: [['fire', 1], ['up', 1]] }],
    douse: ['B', '火が消える', '炎があった所に熱がしぼみ、灰と煙がひとすじ残る', [['close', 0, .4, ring('#ffb070', '#7a3428')], ['steam', .06, .9, { n: 7, tone: '#a49cb0', a: .62 }], ['motes', .05, .8, up('ash', FIRE, 9, { size: 7 })]], { on: 'mokujin', pre: [['fire', 1]], post: [['fire', 0]] }],
    freeze: ['A', '水が凍る', '4.2 の専用の絵を維持', [['close', 0, .5, ring('#f0fcff', '#4a9ccc')], ['motes', 0, .8, into('flake', ICE, 12, { size: 8 })]], { on: 'mokujin', pre: [['wet', 1]], post: [['ice', 1]] }],
    chill: ['A', 'ひんやり冷える', '4.2 の専用の絵を維持', [['motes', 0, .8, fall('flake', ICE, 10, { size: 7 })]], { on: 'mokujin', post: [['cold', 1]] }],
    icy: ['D', 'もう冷えきっている', '霜の絵が見えているので、雪の粒が少し舞うだけにする', [['motes', 0, .6, out('flake', ICE, 5, { size: 6, far: .5 })]], { fate: 'bounce', on: 'mokujin', pre: [['cold', 1]] }],
    // ---- 水 ----
    wet: ['A', 'びしょぬれ', '4.2 の専用の絵を維持', [['crown', 0, .6, {}], ['motes', 0, .8, pop('drop', SKY, 12, { size: 7 })]], { on: 'mokujin', post: [['wet', 1]] }],
    sizzle: ['B', 'じゅうっと消える', '水の冠が炎を包み、湯気へ変わる', [['crown', 0, .46, { size: .8 }], ['steam', .1, 1, { n: 12 }], ['motes', .02, .7, pop('drop', SKY, 8, { size: 6 })], ['motes', .12, .8, up('ash', FIRE, 5, { size: 6 })]], { on: 'mokujin', pre: [['fire', 1]], post: [['fire', 0], ['wet', 1]] }],
    crack: ['A', '焼けた石が割れる', '4.2 の専用の絵を維持', [['shards', 0, .8, { cols: STONE }], ['steam', .05, .9, { n: 8 }]], { shake: 10, on: 'rock', pre: [['stone', 1], ['fire', 1]], post: [['fire', 0], ['hurt', 1]] }],
    sprout: ['B', '水をすってのびる', 'しずくが吸いこまれ、足もとから芽がのびる', [['motes', 0, .5, into('drop', SKY, 9, { size: 6 })], ['shoots', .14, 1, { n: 7, tall: .55 }], ['ring', .16, .6, ring('#dcf6a8', '#4f9a44')]], { on: 'tree', post: [['wet', 1]] }],
    drink: ['C', '水をすってつやつや', 'しずくが中へ吸いこまれ、葉先が光る', [['crown', 0, .4, { size: .5 }], ['motes', 0, .6, into('drop', SKY, 11, { size: 6 })], ['motes', .3, .6, out('star', ['#ffffff', '#d8f8a8'], 7, { far: .4, size: 6 })]], { on: 'pumpkin', post: [['wet', 1]] }],
    splash: ['C', 'しずくがはねる', '小さな水の冠だけ', [['crown', 0, .46, { size: .62 }], ['motes', 0, .65, pop('drop', SKY, 9, { size: 6, far: .8 })]], { on: 'mokujin', pre: [['wet', 1]] }],
    slick: ['B', '氷が厚くなる', '水が当たったそばから、氷の粒になって貼り付く', [['crown', 0, .4, { size: .6 }], ['motes', .06, .7, into('flake', ICE, 9, { size: 6 })], ['close', .1, .5, ring('#f2fdff', '#4a9ccc')]], { on: 'mokujin', pre: [['ice', 1]] }],
    rainbow: ['B', '小さな虹', '本編の虹をそのまま使い、七色の水玉を足す', [['crown', 0, .46, { size: .6 }], ['motes', 0, .9, pop('dot', ['#ff9a9a', '#ffd88a', '#a8e8a0', '#9ad0ff', '#d0a8ff'], 16, { size: 6 })]], { also: b => { HV.fx.rainbow = { x: b.cx, y: b.cy, r: 90 + b.w * .5, a: 0 }; }, on: 'rlamp', pre: [['light', 1]], post: [['wet', 1]] }],
    soggy: ['B', '毛がしょんぼり', '大きなしずくが、重たく真下へ落ちる', [['crown', 0, .46, { size: .7 }], ['motes', .05, .9, fall('drop', SKY, 14, { size: 9 })]], { on: 'hokori', post: [['wet', 1]] }],
    wetwake: ['B', 'つめたくて起きる', '水の冠と、おどろきの線', [['crown', 0, .5, {}], ['lines', .06, .42, { n: 9, top: 1, col: '#ffffff', edge: '#2f86cc', far: .6 }], ['motes', 0, .7, pop('drop', SKY, 10, { size: 7 })]], { on: 'lotta', pre: [['sleep', 1]], post: [['sleep', 0], ['wet', 1]] }],
    dry: ['B', 'からりとかわく', 'かわいた風が回り、しずくをさらっていく', [['whirl', 0, .75, { col: '#fff6e0', edge: 'rgba(210,170,110,.7)' }], ['motes', 0, .7, out('drop', SKY, 8, { size: 5 })]], { on: 'mokujin', pre: [['wet', 1]], post: [['wet', 0]] }],
    icedry: ['B', '氷がしゅわっと消える', '結晶がのぼりながら、うすい湯気にほどける', [['steam', 0, .9, { n: 9, a: .6, tone: '#eefaff' }], ['motes', 0, .8, up('flake', ICE, 9, { size: 5 })]], { on: 'mokujin', pre: [['ice', 1]], post: [['ice', 0]] }],
    wilt: ['C', '水をなくしてしおれる', 'かわいた葉が落ちる', [['motes', 0, .9, fall('dry', FIRE, 8, { size: 6 })]], { on: 'tree', pre: [['wet', 1]], post: [['wet', 0]] }],
    drain: ['B', '水がなくなる', '水が渦になって引いていく', [['close', 0, .5, ring('#d8f4ff', '#2f86cc', { at: 'ground', w: 7 })], ['close', .14, .5, ring('#a8e2f8', '#2f86cc', { at: 'ground', w: 5 })], ['motes', 0, .6, into('drop', SKY, 9, { size: 6 })]], { on: 'pond', pre: [['wet', 1]], post: [['wet', 0]] }],
    already: ['E', 'もう効き目がない', '同じことは二度起きない。字が素通りして消えるだけ', [], { fate: 'pass', on: 'mokujin', pre: [['stone', 1]] }],
    drynow: ['E', 'はじめからかわいている', '何も起きないことが答え。字が素通りする', [], { fate: 'pass', on: 'mokujin' }],
    // ---- 浮く・落ちる・重さ ----
    float: ['B', 'ふわりとうかぶ', '風が足もとから巻き上がり、体を持ち上げる', [['wind', 0, .85, { n: 3 }], ['ring', 0, .5, ring('#d8fff6', '#43a9a8', { w: 6 })], ['motes', .1, .8, up('dot', AIR, 8, { size: 4 })]], { on: 'mokujin', post: [['up', 1]] }],
    higher: ['C', 'もっと高く', '風だけを強めて、もう一度', [['wind', 0, .8, { n: 4, w: 6 }], ['motes', .05, .7, up('dot', AIR, 8, { size: 4 })]], { on: 'mokujin', pre: [['up', 1]], post: [['up', 2]] }],
    dreamfloat: ['B', '眠ったままうかぶ', '風のらせんに、夢の月と星がまじる', [['wind', 0, 1, { col: '#eeeaff', edge: 'rgba(120,112,204,.7)', n: 2 }], ['sleep', .1, 1, { n: 2 }], ['motes', .1, .9, up('star', ['#ffffff', '#d8d4ff'], 8, { size: 5 })]], { on: 'lotta', pre: [['sleep', 1]], post: [['up', 1]] }],
    rattle: ['C', 'がたがた揺れる', '持ち上げる風が足もとで止まり、土けむりだけが立つ', [['wind', 0, .5, { n: 2, w: 4 }], ['dust', .05, .6, { n: 9, far: .4 }], ['lines', .05, .4, { n: 6, top: 1, far: .3, w: 4 }]], { on: 'bigtree' }],
    unheavy: ['C', 'もとの重さにもどる', '重さの輪がほどけて上へ抜ける', [['unravel', 0, .8, { col: '#e6fff8', edge: 'rgba(70,150,150,.6)' }]], { on: 'mokujin', pre: [['heavy', 1]], post: [['heavy', 0]] }],
    bigballoon: ['B', '空の小島', '太い風の柱と、大きく広がる輪', [['ring', 0, .7, ring('#d8fff6', '#43a9a8', { w: 10, r1: 1.05 })], ['wind', 0, 1.05, { n: 5, w: 8 }], ['dust', .05, .8, { n: 10, far: .5 }]], { on: 'dragonbone', post: [['up', 1]] }],
    land: ['C', 'とすんとおりる', '小さな土けむりの輪', [['dust', 0, .6, { n: 9, far: .5 }], ['ring', 0, .4, ring('#f6ead2', 'rgba(150,120,80,.6)', { w: 4 })]], { on: 'mokujin', pre: [['up', 1]], post: [['up', 0]] }],
    slam: ['B', '地面にたたきつける', '地面が放射に割れ、土けむりが走る', [['cracks', 0, 1.05, { n: 9 }], ['ring', 0, .42, ring('#fff4d8', '#8a6040', { w: 11, r1: 1.2 })], ['dust', 0, .85, { n: 13, far: 1 }], ['shards', 0, .75, { n: 9, cols: CLAY, size: 6 }]], { shake: 12, on: 'mokujin', pre: [['up', 2]], post: [['up', 0]] }],
    bounce: ['B', 'ぼよーんとはずむ', '体の両わきに、はずむ弧がゆれる', [['boing', 0, .8, {}], ['ring', 0, .4, ring('#ffe8f2', '#b05a88', { w: 5 })], ['dust', 0, .5, { n: 6, far: .4 }]], { on: 'mokujin', pre: [['up', 1], ['soft', 1]], post: [['up', 0]] }],
    heavy: ['B', 'ずっしり重くなる', '輪が上から下へ押しつけ、足もとがきしむ', [['scan', 0, .42, { col: '#f0e2cc', edge: '#6a5a78', down: 1 }], ['cracks', .28, .8, { n: 6 }], ['dust', .28, .6, { n: 9, far: .4 }]], { shake: 4, on: 'mokujin', post: [['heavy', 1]] }],
    grounded: ['B', 'とべなくなる', '羽根が散り、風が下へ押さえる', [['wind', 0, .5, { down: 1, col: '#efe6f6', edge: 'rgba(106,90,120,.7)' }], ['motes', .05, 1, fall('feather', ['#ffffff', '#d8d0e8'], 9, { size: 6 })], ['dust', .2, .7, { n: 11, far: .7 }]], { shake: 7, on: 'dake', pre: [['up', 1]], post: [['up', 0], ['heavy', 1]] }],
    sunk: ['D', 'これ以上重くならない', '重さの絵が見えている。字がはね返るだけ', BLOCK, { fate: 'bounce', on: 'mokujin', pre: [['heavy', 1]] }],
    // ---- 大きさ ----
    grow: ['B', 'ぐんと大きくなる', '光の輪が3重に押しひろがり、線が外へ走る', [['ring', 0, .5, ring('#f8e6ff', '#9157c4', { w: 8, r1: 1.05 })], ['ring', .12, .5, ring('#e6c0fa', '#9157c4', { w: 6, r1: 1.1, at: 'mid' })], ['ring', .24, .5, ring('#f8e6ff', '#9157c4', { w: 5, r1: 1.1, at: 'top' })], ['lines', .04, .55, { n: 14, col: '#fbeeff', edge: 'rgba(120,64,170,.7)' }], ['motes', .1, .7, out('star', VIO, 8, { size: 6 })]], { on: 'mokujin', post: [['size', 2]] }],
    shrink: ['B', 'きゅっと小さくなる', '輪と線が内へ縮み、最後に点が光る', [['close', 0, .5, ring('#f8e6ff', '#9157c4', { w: 7 })], ['lines', 0, .5, { n: 14, inward: 1, col: '#fbeeff', edge: 'rgba(120,64,170,.7)' }], ['motes', .34, .5, out('star', VIO, 6, { size: 6, far: .3, from: .6 })]], { on: 'cow', post: [['size', 0]] }],
    capbig: ['B', 'これ以上大きくならない', 'ふくらみかけた輪が、途中で縮んでもどる', [['ring', 0, .26, ring('#e6d4f2', '#8a70a4', { w: 5, r1: .6, at: 'mid' })], ['close', .2, .34, ring('#e6d4f2', '#8a70a4', { w: 4 })]], { fate: 'bounce', on: 'bigtree' }],
    capsmall: ['B', 'これ以上小さくならない', '縮みかけた輪が、押しもどされる', [['close', 0, .3, ring('#e6d4f2', '#8a70a4', { w: 4 })], ['ring', .24, .32, ring('#e6d4f2', '#8a70a4', { w: 4, r1: .6, at: 'mid' })]], { fate: 'bounce', on: 'teacup' }],
    burstice: ['B', '氷をやぶって大きくなる', '広がる輪が、内から氷をはじき飛ばす', [['ring', 0, .45, ring('#f8e6ff', '#9157c4', { w: 9, r1: 1.1, at: 'mid' })], ['shards', 0, .85, { n: 16, cols: ICEROCK, size: 7, v: 1.15, slim: .5 }], ['motes', 0, .8, out('flake', ICE, 6, { size: 5 })]], { shake: 6, on: 'mokujin', pre: [['ice', 1]], post: [['ice', 0], ['wet', 1], ['size', 2]] }],
    // ---- 眠り ----
    sleep: ['B', 'すうすう眠る', '月がのぼり、寝息と小さな星がおりてくる', [['sleep', 0, 1.15, { n: 3 }], ['motes', 0, 1, fall('star', ['#ffffff', '#d4d0ff'], 9, { size: 5 })]], { on: 'mokujin', post: [['sleep', 1]] }],
    silent: ['E', '眠るものではない', 'はじめから静かなものには、字が素通りする', [], { fate: 'pass', on: 'rock' }],
    deeper: ['C', 'もっと深く眠る', '寝息をもう一度', [['sleep', 0, 1, { n: 3, moon: 0 }]], { on: 'mokujin', pre: [['sleep', 1]] }],
    toohot: ['B', '熱くて眠れない', '出かけた月が、炎に押しもどされる', [['sleep', 0, .4, { n: 0 }], ['motes', .1, .6, pop('ember', FIRE, 7, { size: 5 })]], { fate: 'bounce', on: 'mokujin', pre: [['fire', 1]] }],
    tooshock: ['B', 'びりびりして眠れない', '出かけた月が、火花に散らされる', [['sleep', 0, .4, { n: 0 }], ['arcs', .1, .4, { n: 4, far: .4, at: 'mid' }]], { fate: 'bounce', on: 'mokujin', pre: [['shock', 1]] }],
    wake: ['B', '目をさます', '眠りの色が払われ、頭の上に気づきの線が立つ', [['unravel', 0, .5, { col: '#dcd8ff', edge: 'rgba(90,82,170,.55)', n: 4 }], ['lines', .12, .45, { n: 7, top: 1, col: '#fff8d8', edge: 'rgba(170,110,40,.7)', far: .4, w: 5 }]], { on: 'mokujin', pre: [['sleep', 1]], post: [['sleep', 0]] }],
    awake: ['C', '目がかがやく', '気づきの線だけ', [['lines', 0, .45, { n: 7, top: 1, col: '#fff8d8', edge: 'rgba(170,110,40,.7)', far: .35, w: 5 }]], { on: 'mokujin' }],
    drowsy: ['C', 'うとうとする', '寝息を1つだけ（戦闘）', [['sleep', 0, .95, { n: 1, moon: 0 }]], { on: 'mokujin' }],
    // ---- 光 ----
    shine: ['B', '光りだす', '光がひらき、粒が体をめぐってのぼる', [['rays', 0, .8, {}], ['motes', 0, .9, { shape: 'star', cols: GOLD, n: 12, move: 'orbit', size: 6 }]], { on: 'mokujin', post: [['light', 1]] }],
    dazzle: ['B', '目もくらむ光', '光の帯を大きく。白い画面の光は本編の値のまま', [['rays', 0, 1, { n: 20, r: 1.5 }], ['ring', 0, .5, ring('#fffbe0', '#e9b13a', { w: 9, r1: 1.2, at: 'mid' })], ['motes', 0, .9, out('star', GOLD, 14, { size: 9 })]], { flash: .8, on: 'mokujin', pre: [['light', 1]], post: [['light', 2]] }],
    jewel: ['B', '石の中に光がともる', '石のすきまから、色のちがう光がもれる', [['rays', 0, .95, { cols: ['#c8e8ff', '#ffd0f0', '#fff0b8'], col: '#dceaff', n: 12 }], ['motes', .05, .9, out('star', ['#ffffff', '#c8e8ff', '#ffd0f0'], 11, { size: 8, far: .6 })]], { on: 'rock', pre: [['stone', 1]], post: [['light', 1]] }],
    icelight: ['B', '氷が光をちらす', '氷を通った光が、七色に分かれて広がる', [['rays', 0, 1.05, { cols: ['#ffd8f4', '#c8f0ff', '#d8ffe0', '#fff4c0'], col: '#e4f8ff', n: 18, r: 1.25 }], ['motes', 0, 1, out('star', ['#ffffff', '#c8f0ff', '#ffd8f4', '#d8ffe0'], 16, { size: 8 })]], { on: 'mokujin', pre: [['ice', 1]], post: [['light', 1]] }],
    dim: ['B', '光が消える', '灯がしぼんで、点になって消える', [['snuff', 0, .6, {}]], { on: 'mokujin', pre: [['light', 1]], post: [['light', 0]] }],
    shade: ['B', '夕方みたいに暗くなる', 'うすい影のとばりが上からおりる', [['dusk', 0, .9, { n: 11 }]], { on: 'mokujin', post: [['dim', 1]] }],
    // ---- なおす・こわす ----
    mend: ['B', 'もとどおりになおる', 'かけらが集まって、貼り付いて光る', [['shards', 0, .7, { inward: 1, n: 13, size: 7 }], ['scan', .3, .6, { col: '#ffe6ee', edge: '#dd5c86' }], ['motes', .45, .6, out('star', ROSE, 7, { size: 6, far: .4 })]], { on: 'barrel', pre: [['hurt', 1]], post: [['hurt', 0]] }],
    heal: ['B', '傷がふさがる', 'やさしい光の輪が、足もとから頭へなでる', [['scan', 0, .85, { col: '#ffe6ee', edge: '#e8708f', grain: 'sana', n: 9 }], ['motes', .2, .8, up('heart', ROSE, 5, { size: 5 })]], { on: 'mokujin', pre: [['hurt', 1]], post: [['hurt', 0]] }],
    refresh: ['C', 'すみずみまでつやつや', 'なでる光だけ。傷がないので軽く', [['scan', 0, .65, { col: '#fff2f6', edge: '#f0a0b8' }], ['motes', .3, .5, out('star', ROSE, 5, { size: 6, far: .3 })]], { on: 'mokujin' }],
    regrow: ['B', '焼けあとから芽', '灰が落ち、そこから若い芽と花がのびる', [['motes', 0, .6, fall('ash', FIRE, 9, { size: 7 })], ['shoots', .12, 1.05, { n: 8, tall: .5, bloom: 1 }], ['ring', .12, .6, ring('#eaffc0', '#4f9a44')]], { on: 'tree', pre: [['burnt', 1]], post: [['burnt', 0]] }],
    brk: ['B', 'ばきっとこわれる', 'ひびの走る線と、素材のかけら', [['hit', 0, .3, { size: .9, col: '#fff0f4', edge: '#8a4a68' }], ['shards', 0, .85, { n: 14 }], ['dust', .04, .6, { n: 7, far: .5 }]], { shake: 6, on: 'barrel', post: [['hurt', 1]] }],
    shatter: ['B', '氷ごとくだける', '大きな氷のかけらと、散る結晶', [['hit', 0, .3, { size: 1.1, col: '#f4fdff', edge: '#4a9ccc' }], ['shards', 0, .95, { n: 22, cols: ICEROCK, size: 8.5, v: 1.2, slim: .5 }], ['motes', 0, .9, out('flake', ICE, 7, { size: 5.5 })], ['ring', 0, .45, ring('#e8faff', '#4a9ccc', { w: 8, r1: 1.1 })]], { shake: 10, on: 'mokujin', pre: [['ice', 1]], post: [['ice', 0], ['hurt', 1]] }],
    tough: ['C', 'びくともしない', '字がはね返り、足もとに小さなほこり', BLOCK, { fate: 'bounce', on: 'rock' }],
    ouch: ['C', 'いたそうな顔', '小さな星だけ。こわい絵にしない', [['hit', 0, .3, { size: .62, col: '#fff2f6', edge: '#e07a98' }], ['motes', .02, .5, out('star', ROSE, 5, { size: 6, far: .4 })]], { on: 'mokujin', post: [['hurt', 1]] }],
    cannot: ['B', '言葉がのどで止まる', '飛ばした字が、とどく前にくずれて落ちる', [], { fate: 'crumble', on: 'lotta' }],
    // ---- 石・かたさ ----
    petrify: ['B', '石になる', '石のかけらが足もとから集まり、体に貼り付く', [['shards', 0, .72, { inward: 1, n: 18, cols: STONE, size: 9 }], ['scan', .06, .62, { col: '#efeae2', edge: '#6e6478' }], ['dust', .42, .6, { n: 9, tone: '#c8c0cc', far: .4 }]], { on: 'mokujin', post: [['stone', 1]] }],
    stonefall: ['B', '石になって落ちる', '貼り付いた重みで、地面にひびが入る', [['shards', 0, .4, { inward: 1, n: 10, cols: STONE, size: 8 }], ['cracks', .16, .95, { n: 8 }], ['dust', .16, .8, { n: 13, tone: '#c8c0cc', far: .9 }]], { shake: 8, on: 'mokujin', pre: [['up', 1]], post: [['up', 0], ['stone', 1]] }],
    harden: ['C', 'かたくなる', '石化の部品を、量を減らして使う', [['shards', 0, .6, { inward: 1, n: 10, cols: STONE, size: 7 }], ['dust', .36, .5, { n: 6, tone: '#c8c0cc', far: .3 }]], { on: 'barrel', post: [['stone', 1]] }],
    unstone: ['B', '石からもどる', '石の殻が割れて落ち、中から光がもれる', [['rays', 0, .6, { col: '#fff0c8', n: 10, r: .8 }], ['shards', 0, .9, { n: 20, cols: STONE, size: 9, v: .85 }], ['dust', .1, .7, { n: 8, tone: '#c8c0cc', far: .5 }]], { on: 'mokujin', pre: [['stone', 1]], post: [['stone', 0]] }],
    soften: ['C', 'おもちみたい', 'はずむ弧だけ', [['boing', 0, .75, {}]], { on: 'mokujin', post: [['soft', 1]] }],
    floppy: ['C', 'ふにゃふにゃ', 'はずむ弧だけ', [['boing', 0, .75, {}]], { on: 'broom', post: [['soft', 1]] }],
    petal: ['B', '石の花', '花びらが石に変わりながら集まる', [['motes', 0, .6, into('petal', ['#ffd0e2', '#d8c4d4', '#c0b8c4'], 12, { size: 8 })], ['shards', .2, .6, { inward: 1, n: 8, cols: STONE, size: 6 }], ['dust', .45, .5, { n: 6, tone: '#c8c0cc', far: .3 }]], { on: 'pumpkin', post: [['stone', 1]] }],
    // ---- 草木 ----
    vines: ['B', 'つるがからまる', '地面から芽が立ち、葉が舞う', [['shoots', 0, .95, { n: 8, tall: .62 }], ['motes', .1, .9, out('leaf', FIRE, 8, { size: 6, far: .6 })]], { on: 'cow', post: [['vine', 1]] }],
    bloom: ['B', 'つぎつぎと花がさく', '芽がのび、花が順に開き、花びらが舞う', [['shoots', 0, 1.1, { n: 8, tall: .5, bloom: 1 }], ['motes', .15, 1, out('petal', BLOOM, 14, { size: 8, far: .8 })]], { on: 'tree', post: [['flower', 1]] }],
    leafshade: ['B', '葉が光をかくす', '大きな葉が、上からおおいかぶさる', [['canopy', 0, .95, {}], ['snuff', 0, .5, {}]], { on: 'mokujin', pre: [['light', 1], ['flower', 1]], post: [['light', 0]] }],
    flowerhead: ['B', '頭に花がさく', '頭の上で、花びらがぽんとはじける', [['motes', 0, .85, up('petal', BLOOM, 12, { size: 7, spread: .7 })], ['motes', .04, .7, up('leaf', FIRE, 5, { size: 5, spread: .6 })]], { on: 'mokujin', post: [['flower', 1]] }],
    moss: ['B', '苔がひろがる', '緑の輪が、足もとから上へひろがる', [['scan', 0, .85, { col: '#d4f29a', edge: '#3f7c3a', grain: 'sil', n: 10 }]], { on: 'rock', pre: [['wet', 1], ['stone', 1]], post: [['vine', 1]] }],
    ashes: ['B', '草がすぐ燃える', '出かけた芽が、炎に包まれて灰になる', [['shoots', 0, .36, { n: 6, tall: .34 }], ['flames', .18, .55, { n: 7, size: .7 }], ['motes', .3, .8, up('ash', FIRE, 11, { size: 7 })]], { on: 'mokujin', pre: [['fire', 1]] }],
    coldseed: ['B', '寒くて芽が出ない', '小さな芽が出かけて、霜で止まる', [['shoots', 0, .4, { n: 4, tall: .16, dry: 1 }], ['motes', .1, .6, fall('flake', ICE, 6, { size: 6 })]], { fate: 'bounce', on: 'mokujin', pre: [['ice', 1]] }],
    wither: ['C', 'かさかさに枯れる', 'かれ葉が、量を増して落ちる', [['motes', 0, 1.1, fall('dry', FIRE, 15, { size: 8 })], ['dust', .2, .6, { n: 5, far: .3 }]], { on: 'tree', post: [['burnt', 1]] }],
    unvine: ['C', 'つるが落ちる', '葉がはなれて落ちる', [['motes', 0, 1, fall('leaf', FIRE, 11, { size: 7 })]], { on: 'cow', pre: [['vine', 1]], post: [['vine', 0]] }],
    noplant: ['E', '枯れるところがない', '草木ではないので、字が素通りする', [], { fate: 'pass', on: 'rock' }],
    // ---- 飛ばす・止める ----
    fly: ['B', 'びゅんと飛ぶ', '動く向きに合わせて風の線を引く。飛んでいる間の尾も付く', [['speed', 0, .5, {}], ['dust', 0, .5, { n: 7, far: .5 }]], { on: 'barrel' }],
    crash: ['B', '飛んでぶつかる', '衝撃の星と、走る土けむり', [['hit', 0, .34, { size: 1.15 }], ['ring', 0, .42, ring('#fff4d0', '#c8642c', { w: 9, r1: 1.1, at: 'mid' })], ['motes', 0, .7, out('star', ['#ffffff', '#ffd45e'], 9, { size: 8 })], ['dust', .04, .7, { n: 9, far: .8 }]], { shake: 8, on: 'barrel' }],
    stuck: ['C', '根が生えたように動かない', '風が当たって割れ、足もとにほこり', [['whirl', 0, .4, { n: 1, turn: 3 }], ['dust', .05, .5, { n: 7, far: .35 }]], { fate: 'bounce', on: 'bigtree' }],
    spin: ['F', 'ごうごうと動きだす', '回る風で知らせる。車輪や水車が自分で回る絵ができれば、そちらが主役になる', [['whirl', 0, .9, { n: 3 }], ['motes', .05, .7, out('dot', SKY, 6, { size: 4, far: .5 })]], { on: 'cart', post: [['move', 1]] }],
    stop: ['D', 'ぴたりと止まる', '動きが止まることが答え', [], { on: 'cart', pre: [['move', 1]], post: [['move', 0]] }],
    still: ['E', 'はじめからじっとしている', '字が素通りする', [], { fate: 'pass', on: 'rock' }],
    pin: ['B', 'その場でかたまる', '輪が腰の高さで縮み、時間が止まったように光る', [['close', 0, .4, ring('#e4fcff', '#3a9fd0', { w: 7 })], ['ring', .3, .4, ring('#e4fcff', '#3a9fd0', { w: 4, r0: .5, r1: .62 })]], { on: 'mokujin' }],
    nowhere: ['B', '行き先がない', '風がまわりをくるくる回って消える', [['whirl', 0, .95, { n: 3, turn: 14 }]], { fate: 'pass', on: 'barrel' }],
    // ---- 命 ----
    born: ['B', '目がひらく', '光が胸へ集まり、2回打って、命の輪がひろがる', [['motes', 0, .5, into('dot', ['#ffffff', '#ffd0e4', '#ff9cc8'], 14, { size: 6 })], ['beat', .1, 1.05, {}], ['motes', .62, .7, up('heart', ['#ffd0e4', '#ff9cc8'], 7, { size: 6 })]], { on: 'bowl', post: [['born', 1], ['life', 1]] }],
    lively: ['C', '元気いっぱい', '鼓動を1回と、のぼるハート', [['beat', 0, .8, {}], ['motes', .1, .8, up('heart', ['#ffd0e4', '#ff9cc8'], 7, { size: 6 })]], { on: 'mokujin' }],
    quiet: ['B', '静かなものにもどる', '命の光がひとつ、体からのぼって帰っていく', [['motes', 0, 1.15, up('dot', ['#ffffff', '#ffd0e4'], 5, { size: 7, spread: .4 })], ['unravel', 0, .8, { col: '#ffe4f0', edge: 'rgba(170,80,130,.45)', n: 3 }]], { on: 'bowl', pre: [['born', 1], ['life', 1]], post: [['born', 0], ['life', 0]] }],
    forbid: ['B', '命にはとどかない', '字がくずれて落ちる。暗い絵や、こわい音の絵にはしない', [], { fate: 'crumble', on: 'lotta' }],
    lifeless: ['E', 'はじめから命がない', '字が素通りする', [], { fate: 'pass', on: 'rock' }],
    // ---- 雷 ----
    zap: ['B', '毛がさかだつ', '細い雷が落ち、体から短い線が立つ', [['bolt', 0, .36, {}], ['lines', .06, .42, { n: 12, col: '#fffbd0', edge: '#8a5a1c', far: .5 }], ['motes', .04, .5, out('star', ZAP, 8, { size: 6, far: .7 })]], { on: 'mokujin', post: [['shock', 1]] }],
    bigzap: ['B', 'ぬれた体に大きな雷', '太い雷が水を走り、地面へ枝分かれして広がる。単発の雷とは、水しぶきと地面の電気でちがいを出す', [['bolt', 0, .46, { w: 1.7 }], ['crown', .02, .5, { size: .9 }], ['arcs', .06, .62, { n: 6, far: 1.3 }], ['arcs', .2, .55, { n: 5, far: .8 }], ['motes', .02, .8, pop('drop', SKY, 12, { size: 7 })], ['ring', .04, .5, ring('#fff6b0', '#cf9a1c', { w: 9, r1: 1.3 })]], { shake: 12, flash: .7, on: 'mokujin', pre: [['wet', 1]], post: [['shock', 1]] }],
    spark: ['C', '雷がやどる', '細い雷と、物のまわりの火花', [['bolt', 0, .36, { w: .9 }], ['arcs', .08, .45, { n: 4, far: .35, at: 'mid' }], ['motes', .04, .5, out('star', ZAP, 7, { size: 6, far: .6 })]], { on: 'barrel', post: [['shock', 1]] }],
    ground: ['B', '石が雷を受けつけない', '当たった雷が、地面へ逃げて消える', [['bolt', 0, .28, { w: .8 }], ['arcs', .08, .4, { n: 6, far: .9 }], ['dust', .1, .5, { n: 6, far: .4 }]], { fate: 'bounce', on: 'rock', pre: [['stone', 1]] }],
    thunderlamp: ['B', '雷雲みたいに鳴る', '浮いた体のまわりを、電気の輪がめぐる', [['bolt', 0, .34, {}], ['steam', .05, .9, { n: 6, tone: '#8c86a8', a: .6 }], ['arcs', .08, .6, { n: 5, far: .5, at: 'mid' }], ['arcs', .3, .5, { n: 4, far: .3, at: 'mid' }]], { on: 'barrel', pre: [['up', 1]], post: [['shock', 1]] }],
    calmdown: ['B', '雷がぬけていく', '電気が地面へ流れて消える', [['arcs', 0, .5, { n: 5, far: .9 }], ['unravel', 0, .7, { col: '#fff8c8', edge: 'rgba(170,120,30,.5)', n: 4 }]], { on: 'mokujin', pre: [['shock', 1]], post: [['shock', 0]] }],
    nozap: ['E', '雷をおびていない', '字が素通りする', [], { fate: 'pass', on: 'mokujin' }],
    // ---- 心・見え方 ----
    pal: ['B', 'なかまになる', 'あたたかい輪がひろがり、大きなハートがのぼる', [['rays', 0, .9, { col: '#ffd9a4', n: 12, r: .9 }], ['ring', 0, .6, ring('#fff0d4', '#e87a4c', { w: 7 })], ['motes', .05, 1.1, up('heart', PEACH, 10, { size: 9 })]], { on: 'mokujin', post: [['pal', 1]] }],
    warm: ['C', '胸があたたかくなる', '胸の鼓動だけを、灯の色で', [['beat', 0, .9, { col: '#ffb574' }], ['motes', .1, .8, up('heart', PEACH, 4, { size: 6 })]], { on: 'lotta' }],
    notyet: ['F', '心はまだひらかない', '小さなハートがともって消える。ちらりと見る表情がそろえば、そちらが主役になる', [['motes', .1, .8, up('heart', ['#e8d8dc', '#d8c0cc'], 2, { size: 7, spread: .3 })]], { fate: 'pass', on: 'yoroi' }],
    unpal: ['F', 'そっぽを向く', '字がはね返る。そっぽを向く動きがそろえば、そちらが主役になる', [['motes', 0, .7, fall('heart', ['#d8c8d4', '#b8a8bc'], 3, { size: 6, spread: .4 })]], { fate: 'bounce', on: 'mokujin', pre: [['pal', 1]] }],
    stranger: ['E', 'まだなかまではない', '字が素通りする', [], { fate: 'pass', on: 'mokujin' }],
    vanish: ['B', '影だけがのこる', '夜の色の帯が体を包み、影へ沈む', [['shade', 0, .85, {}], ['motes', 0, .9, fall('dot', NIGHT, 11, { size: 5 })], ['dusk', 0, .6, { n: 7, tone: '#4a4a90' }]], { on: 'mokujin', post: [['hid', 1]] }],
    reveal: ['B', 'すがたをあらわす', '影から光の帯がのぼり、姿をほどき出す', [['shade', 0, .7, { up: 1 }], ['rays', .1, .85, { col: '#d4dcff', n: 14 }], ['motes', .05, .9, up('star', NIGHT, 14, { size: 7 })]], { on: 'mokujin', pre: [['hid', 1]], post: [['hid', 0]] }],
    plain: ['E', 'はじめから見えている', '字が素通りする', [], { fate: 'pass', on: 'mokujin' }],
    hidden: ['E', 'もうかくれている', '影の上を字が素通りする', [], { fate: 'pass', on: 'mokujin', pre: [['hid', 1]] }],
    regain: ['B', '字と色がもどる', '七色の帯が体からあふれる。物語のだいじな場面なので、いちばん大きく', [['flood', 0, 1.15, {}], ['rays', 0, 1.1, { cols: ['#ffd0d0', '#fff0b8', '#d8f8d0', '#d0e8ff', '#ecd8ff'], col: '#fff4d0', n: 18, r: 1.3 }], ['ring', 0, .7, ring('#fff8dc', '#e9b13a', { w: 9, r1: 1.3 })], ['motes', .05, 1.1, out('star', ['#ff9a9a', '#ffd88a', '#a8e8a0', '#9ad0ff', '#d0a8ff', '#ffffff'], 22, { size: 8 })]], { on: 'mokujin' }],
    // ---- 戦闘だけのできごと ----
    resist: ['C', '効きにくい', 'うすい輪で受け流す', [['ring', 0, .4, ring('#e4e0f0', '#7a7296', { w: 5, at: 'mid', r1: .62 })], ['motes', 0, .4, out('dot', ['#ffffff', '#d4d0e4'], 5, { size: 4, far: .4 })]], { fate: 'bounce', on: 'yoroi' }],
    hit: ['C', '当たる', '衝撃の星。丸みのある形で、痛々しくしない', [['hit', 0, .32, {}], ['motes', 0, .45, out('star', ['#ffffff', '#ffd45e'], 6, { size: 6, far: .6 })]], { shake: 5, on: 'mokujin' }],
    smash: ['C', '強く当たる', '星を大きくし、土けむりを足す', [['hit', 0, .4, { size: 1.4, n: 11 }], ['ring', 0, .4, ring('#fff4d0', '#c8642c', { w: 8, r1: 1 })], ['motes', 0, .55, out('star', ['#ffffff', '#ffd45e'], 9, { size: 8 })], ['dust', .02, .6, { n: 9, far: .7 }]], { shake: 8, on: 'mokujin' }],
    sneak: ['C', 'すきをつく', '衝撃の星を、夜の色で小さく', [['hit', 0, .28, { size: .8, col: '#eef2ff', edge: '#6a70cc', n: 7 }], ['motes', 0, .5, out('star', NIGHT, 6, { size: 6, far: .6 })]], { on: 'mokujin' }],
    burning: ['C', '火が少しずつ熱い', '小さな炎だけ。毎ターン出るので控えめに', [['flames', 0, .45, { n: 4, size: .5 }], ['motes', 0, .55, up('ember', FIRE, 6, { size: 4 })]], { on: 'mokujin', pre: [['fire', 1]] }],
    guard: ['D', '身をまもる', '盾の絵が、輪よりもはっきり伝わる。現行の絵をそのまま使う', [], { keep: 1, on: 'mokujin' }]
  };
  // 着弾の表にはなく、物語や戦闘の区切りで magic.accent から直接呼ばれるもの
  const EXTRA = {
    calm: ['B', 'おだやかに解決する', 'あたたかい輪と、ほどけていく緊張', [['unravel', 0, .9, { col: '#fff2d0', edge: 'rgba(210,150,80,.45)', n: 5 }], ['ring', .05, .7, ring('#fff4d8', '#e9a86a', { w: 6 })], ['motes', .1, 1.1, up('heart', PEACH, 6, { size: 6 })], ['motes', .1, 1.1, up('petal', BLOOM, 8, { size: 6 })]], { on: 'mokujin' }],
    victory: ['B', '勝ってよろこぶ', '金の輪と、舞う花びら', [['ring', 0, .7, ring('#fff4c0', '#e9b13a', { w: 7 })], ['motes', 0, 1.1, pop('star', GOLD, 9, { size: 7, far: .8 })], ['motes', .1, 1.1, pop('petal', BLOOM, 9, { size: 7, far: .8 })]], { on: 'mokujin' }]
  };
  for (const [ev, [cls, name, why, parts, o]] of Object.entries({ ...E, ...EXTRA })) K.recipes[ev] = { parts, keep: cls === 'A' && 'body', cls, ...o };
  // 研究室と資料のための一覧
  const NAMES = { A: 'A 専用の絵を維持', B: 'B 新しい専用', C: 'C 改善した共通', D: 'D いまの絵で十分', E: 'E 足さないほうが自然', F: 'F 将来の候補' };
  K.catalog = () => Object.entries(E).map(([ev, [c, name, why, parts, o]]) => ({ ev, name, cls: NAMES[c], why, parts: parts.map(p => p[0]), life: parts.length ? Math.max(...parts.map(p => p[1] + p[2])) : 0, fate: o.fate || 'sink', shake: o.shake || 0, flash: o.flash || 0, on: o.on, pre: o.pre, post: o.post }));
})(MagicArt);
