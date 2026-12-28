/* 今回の素材を、3.0-F の共通の仕上げへつなぐ（Phase 3.0-H）。3.0-G の join.js のあと、いちばん最後に読む。
   状態の対応・材質と霜・割れ方・縮尺・ふれる所・命中点・台帳だけを足す。これまでの32件の表は書き換えない。 */
(A => {
  'use strict';
  const K = A.kinds, T = A.TAKES, F = A.frost, C = A.craft.CHIP, N = A.craft.SNAP, B = A.broken, M = A.matter, { at, line: rule, shape: patch, el } = M, { fill, stroke, alpha } = A;
  const own = n => T.kite.skins.find(r => r[0] === n), [PALE, STONE, BURNT, ICE, WARM, WET] = ['pale', 'stone', 'burnt', 'ice', 'warm', 'wet'].map(own), PLAIN = [PALE, STONE, BURNT, ICE, WARM, WET], AWAKE = ['awake', s => s.born, ['born']];
  const LINK = A.LINK = { PLAIN, AWAKE, own, skins: (list, add = []) => ({ skins: list, add: [...add, AWAKE] }) }, TK = (k, list, add) => { T[k] = LINK.skins(list, add); };

  // ===== 単位2 =====
  TK('box', PLAIN, [['open', (s, e) => e.open, []]]); ['easel', 'nameplate', 'scroll', 'feather'].forEach(k => TK(k, PLAIN));
  TK('torch', [PALE, STONE, BURNT, ICE, WET], [['lit', s => s.fire, ['fire']], ['big', s => s.fire === 2, []], ['blaze', s => s.fire > 2, []]]);
  const S0 = (mat, ice, glint, foot, extra, bloom) => ({ mat, ice, glint, foot, extra, bloom });
  Object.assign(F.SPEC, {
    box: S0('wood', [[-38, 4, 10, -.32], [38, 6, 8, .3]], [[-22, -44, 12], [22, -16, 8]], 48), easel: S0('paper', [[-28, 3, 8, -.3], [29, 4, 7, .3]], [[-18, -72, 15]], 34), nameplate: S0('wood', [[-30, 2, 7.5, -.34], [31, 3, 6.5, .32]], [[-14, -36, 9]], 38),
    scroll: S0('paper', [[-34, 3, 7, -.36], [34, 4, 6, .34]], [[6, -12, 10]], 40), feather: S0('glass', [[-13, 3, 6, -.36], [13, 4, 5, .32]], [[15, -58, 10]], 20), torch: S0('metal', [], [[-5, -30, 8]], 0)
  });
  Object.assign(N, {
    easel: { line: [[-60, -17], [-26, -14], [-20, -18], [0, -13], [16, -17], [27, -12], [60, -15]], move: [6, 3, 7, -24, -16], bones: [[[-27, -15], [-21, -17]], [[23.5, -14], [28.5, -13]]], l: 6, chips: 1 }
  });
  Object.assign(C, {
    nameplate: { core: 'wood', plain: 1, thin: 1.1, hole: [[4, -46], [9, -36], [5, -31], [10, -26], [6, -20], [12, -17], [15, -22], [13, -28], [18, -33], [15, -40], [18, -48]], inner: (g, S) => { g.fillStyle = '#23151f'; g.fillRect(0, -50, 24, 40); g.fillStyle = at(S('oak'), 1); g.fillRect(0, -24, 24, 6); }, after: (g, S, ink, core, o) => { if (o.up) return; const p = patch([[20, 5], [36, 1.6], [37, 4.8], [31, 6], [33, 8], [21, 9]]); stroke(g, p, ink, 1.6); fill(g, p, at(S('oak'), 3)); rule(g, [[21, 5.4], [35, 2.4]], at(core, 4), .8); }, shards: [] },
    scroll: { core: 'paper', plain: 1, thin: .9, lip: 9, hole: [[1, -34], [5, -21], [1.6, -17], [7, -12.4], [4.4, -8.4], [9.6, -3.6], [10.4, -9.4], [14.6, -12.6], [11.4, -17.6], [19, -34]], shards: [], scraps: [[-6, 9, 9, 3], [36, 8, 7, -2], [10, 11, 6, 2]] },
    feather: { core: 'china', plain: 1, lip: 7, hole: [[16, -13], [8, -15.4], [5, -10], [8.6, -6], [4, -2], [8, 1], [6, 4], [16, 4]], inner: (g, S) => { g.fillStyle = S.stone ? '#3d3850' : '#160d2c'; g.fillRect(0, -20, 20, 26); }, after: (g, S, ink, core, o) => { if (o.up) return; const k = S.stone ? '#5d586e' : S.ice ? '#5b7fc0' : '#24153f'; el(g, 17, 4.4, 9, 2.6, k); el(g, 25, 6, 4.4, 1.5, k); el(g, 15, 3.7, 4, .8, alpha('#b7a4e0', .6)); }, shard: 'plum', shards: [[20, 6, 3.6], [-17, 5, 2.6]] }
  });

  // ===== 単位3 =====
  TK('soup', [PALE, ['stone', s => s.stone, ['stone', 'wet']], ICE, ['boil', s => s.fire && s.wet, ['fire', 'wet']], ['empty', s => !s.wet, []], ['normal', s => s.wet, ['wet']]]); TK('roast', PLAIN);
  // ふくらみは大きさの段で決まる。火の上では、大きさによらず焼けた姿
  TK('dough', [PALE, STONE, BURNT, ICE, ['baked', s => s.fire, []], WET], [['proud', (s, e) => e.grown > 1 && !s.fire && !s.burnt, []], ['risen', (s, e) => e.grown === 1 && !s.fire && !s.burnt, []]]);
  Object.assign(F.SPEC, { soup: S0('metal', [[-31, 3, 7.5, -.34], [31, 4, 6.5, .32]], [[-20, -20, 11]], 38), roast: S0('clay', [[-43, 1, 7, -.36], [42, 2, 6, .34]], [[-24, -30, 11]], 44), dough: S0('paper', [[-37, 3, 7, -.36], [36, 4, 6, .34]], [[-14, -14, 8]], 40) });

  // ===== 単位4 ===== 花は、石になっても凍っても形として残す。育った分の葉と芽は grown
  const PLANT = [PALE, ['stone', s => s.stone, ['stone']], BURNT, ICE, WARM, ['wet', s => s.wet, []]], GROW = [['bloom', s => s.flower && !s.burnt, ['flower']], ['grown', (s, e) => e.grown > 0 && !s.burnt, []], ['fresh', s => s.wet && (s.stone || s.fire), []]]; LINK.PLANT = PLANT; LINK.GROW = GROW;
  ['sunflower', 'tulip', 'fern'].forEach(k => TK(k, PLANT, GROW)); TK('cactus', PLANT.slice(0, 5), [...GROW.slice(0, 2), ['plump', s => s.wet && !s.burnt, ['wet']]]); // 本編では、はじめから水をためている
  Object.assign(F.SPEC, { sunflower: S0('clay', [[-24, 4, 9, -.34], [25, 5, 7.5, .3]], [[-15, -28, 10]], 32, null, -40), tulip: S0('clay', [[-26, 4, 8, -.34], [27, 5, 7, .3]], [[-18, -18, 9]], 34, null, -28), fern: S0('clay', [[-22, 4, 8.5, -.34], [23, 5, 7, .3]], [[-14, -28, 10]], 31, null, -38), cactus: S0('clay', [[-21, 4, 8, -.34], [22, 5, 7, .3]], [[-9, -66, 11]], 29, null, -31) });
  // 鉢の割れ：右の肩が欠けて、土がこぼれる
  const chipPot = (r, h) => { const X = x => x * r, Y = y => -h * y - 2.5; return { core: 'clay', plain: 1, lip: 7, hole: [[.2, 1.12], [.3, .86], [.44, .74], [.4, .56], [.62, .44], [.78, .58], [.92, .5], [1.3, .62], [1.3, 1.12]].map(([x, y]) => [X(x), Y(y)]), inner: (g, S) => { g.fillStyle = at(S('clay'), .3); g.fillRect(0, Y(1.2), r * 1.4, h * 1.2); el(g, X(.42), Y(.72), r * .8, h * .22, at(S('soil'), 2)); el(g, X(.5), Y(.84), r * .46, h * .1, at(S('soil'), 3.2)); }, after: (g, S, ink, core, o) => { if (o.up) return; el(g, X(.98), 3, r * .42, 2.6, at(S('soil'), 1.4)); el(g, X(.92), 1.6, r * .3, 2, at(S('soil'), 2.4)); }, shards: [[r * 1.18, 6, r * .2], [r * 1.42, 9, r * .12], [-r * .9, 9, r * .1]] }; };
  Object.assign(C, { sunflower: chipPot(26, 37), tulip: chipPot(29, 25), fern: chipPot(25, 36), cactus: chipPot(22.5, 29) });

  // ===== 単位5 =====
  ['anvil', 'can', 'brooch', 'duck'].forEach(k => TK(k, PLAIN)); TK('sack', PLAIN, [['sprout', s => (s.wet || s.plant) && !s.burnt && !s.stone, ['vine']], ['bloom', s => s.flower && !s.burnt, ['flower']]]); TK('musicbox', PLAIN, [['spin', s => s.move, []]]);
  Object.assign(F.SPEC, { anvil: S0('metal', [[-32, 3, 9, -.34], [30, 5, 7, .3]], [[-6, -42, 12], [18, -30, 8]], 40), can: S0('metal', [[-23, 3, 7.5, -.34], [23, 4, 6.5, .32]], [[-14, -28, 11]], 30), sack: S0('paper', [[-30, 4, 9, -.34], [31, 5, 7, .3]], [[-18, -28, 10]], 36), musicbox: S0('wood', [[-28, 3, 8, -.34], [30, 4, 6.5, .32]], [[-14, -12, 7], [10, -42, 8]], 34), brooch: S0('metal', [[-19, 4, 7, -.34], [20, 4, 6, .32]], [[-10, -40, 12]], 26), duck: S0('wood', [[-22, 5, 7, -.34], [24, 6, 5.5, .32]], [[-14, -18, 7]], 30) });

  // ===== 単位6・7 =====
  // もとから石の物。tera の旗は「もとの材質」なので、石化の姿にはせず、旗だけを引き受ける
  const NATIVE = ['native', s => s.stone, ['stone']]; ['gravestone', 'pillar'].forEach(k => TK(k, [PALE, BURNT, ICE, WARM, WET], [NATIVE, ['bloom', s => s.flower && !s.burnt, ['flower', 'vine']]]));
  const LUMI = ['lumi', s => s.light, ['light']]; TK('mushroom', PLANT, [LUMI, ...GROW]); TK('mushring', PLANT, [LUMI, ...GROW]);
  TK('bigkabu', PLANT, GROW); TK('hedge', PLANT, [...GROW.slice(0, 2), ['soft', s => s.soft && !s.stone, []]]); TK('bigtree', PLANT, GROW.slice(0, 1));
  Object.assign(F.SPEC, { gravestone: S0('stone', [[-32, 5, 11, -.32], [34, 6, 8.5, .3]], [[-18, -56, 15]], 42), pillar: S0('stone', [[-32, 5, 13, -.32], [33, 7, 10, .3]], [[-10, -140, 20], [6, -50, 14]], 42), bigkabu: S0('plant', [[-78, 8, 15, -.32], [76, 9, 12, .3]], [[-40, -66, 20]], 88), mushroom: S0('plant', [[-34, 6, 9, -.34], [35, 7, 7.5, .3]], [[-12, -56, 10]], 40), mushring: S0('plant', [[-84, 4, 9, -.34], [85, 5, 8, .3], [2, 22, 7, .1]], [], 0), hedge: S0('plant', [[-122, 8, 15, -.32], [120, 9, 13, .3], [-34, 13, 10, -.1]], [], 128), bigtree: S0('bark', [[-98, 10, 16, -.32], [99, 11, 13, .3], [-14, 19, 11, .05]], [[-18, -112, 20]], 104) });

  // ===== 命中点・石化の明るさ =====
  const HIT = { box: [0, -26], easel: 'picture', nameplate: 'center', scroll: 'center', feather: [2, -8], torch: [0, -48], soup: [0, -26], roast: [-4, -22], dough: [0, -14], sunflower: [0, -84], tulip: [0, -58], fern: [0, -56], cactus: 'face', anvil: [8, -32], can: [0, -20], sack: [0, -22], musicbox: [0, -12], brooch: 'center', duck: [-2, -16], gravestone: 'words', pillar: 'plate', bigkabu: 'face', mushroom: 'cap', mushring: [2, -12], hedge: [-12, -74], bigtree: 'trunk' }; A.HIT_H = HIT;
  Object.assign(A.reach.HIT || {}, HIT);
  const LIKE = LINK.LIKE = {}, petrify = A.light.petrify; A.light.petrify = (S, p, kind, G, o) => { const was = K[LIKE[kind]]; if (!was) return petrify(S, p, kind, G, o); const size = K[kind].size, keep = was.size; was.size = size; try { petrify(S, p, LIKE[kind], G, o); } finally { was.size = keep; } };

  /* 先に作っておく。list は [[種類, 番号, paint に渡すのと同じ指定], …]、k は実際に描くときの倍率（画面の倍率×素材の倍率）。
     1回の呼び出しで作る絵は1枚まで。まだ残りがあれば true。重い物（いばら・古木）の次の姿を、詠唱のあいだに用意するために使う */
  let desk = null;
  A.warm = (list, k = 1.2) => { desk = desk || Object.assign(document.createElement('canvas'), { width: 1, height: 1 }).getContext('2d'); for (const [i, [kind, seed, o]] of list.entries()) { const { misses, direct } = A.bank.meter; desk.setTransform(k, 0, 0, k, -9999, -9999); A.paint(desk, kind, seed, { ...o, cache: true }); if (A.bank.meter.direct > direct) return false; if (A.bank.meter.misses > misses) return i < list.length - 1; } return false; };
  void B;
})(ObjectArt);
