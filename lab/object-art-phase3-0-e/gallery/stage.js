/* 学院の道具の舞台（Phase 3.0-E）。3.0-D の舞台（object-art-phase3-0-d/gallery/stage.js）を読み込み、
   今回の12種・状態・3.1と3.2の背景・3.2の仮素材を、外側から足す。元のファイルは書き換えない。 */
((A, H) => {
  'use strict';
  const W = A.stage, P = H.pen, { sin, cos, PI, max, min, abs, pow, round } = Math, BODY = W.TALL; // 274：本編の人物
  const SET = { kite: '村', basket: '村', trunk: '旅', flowerbed: '庭', broom: '教室', globe: '教室', dragonbone: '教室', dict: '図書館', rlamp: '図書館', bowl: '図書館', ladder: '図書館', candle: '大広間' };
  W.SCHOOL = A.SCHOOL; W.BODY = A.BODY;
  A.SCHOOL.forEach(k => { W.KINDS[k] = { name: A.kinds[k].name, now: 1, k: A.fit(k, BODY), seed: 1, set: 'school', area: SET[k] }; W.NAMES[k] = A.kinds[k].name; });
  Object.assign(W.VERS, { e: '3.0-E', now: '現在の本編', temp: '3.2の仮素材' });

  // ---- 状態 ---- 言葉の列を本編の法則に渡して作る。起きない変化は一覧に入らない
  const SPELL = { up: ['浮遊', 'ruf'], big: ['巨大化', 'gran'], small: ['縮小', 'gran-'], fire: ['発火', 'ig'], burnt: ['焦げ', 'sil ig ig- sil-'], wet: ['水ぬれ', 'ak'], ice: ['凍結', 'ak ig-'], stone: ['石化', 'tera'], light: ['発光', 'lumi'], hurt: ['ひび', 'sana-'], life: ['命が宿る', 'vita'], pale: ['言葉を失う', '', { pale: 1 }], hid: ['影だけ', 'nil'] }, only = (...k) => Object.fromEntries(k.map(q => [q, SPELL[q]]));
  const OWN = {
    kite: { normal: ['空をおよぐ', ''], land: ['地面', 'ruf-'], ...only('big', 'small', 'fire', 'burnt', 'wet', 'ice', 'stone', 'light', 'hurt', 'life', 'pale', 'hid') },
    basket: only('up', 'big', 'fire', 'burnt', 'wet', 'ice', 'stone', 'light', 'hurt', 'life', 'pale', 'hid'),
    trunk: only('up', 'big', 'small', 'fire', 'burnt', 'wet', 'ice', 'stone', 'light', 'hurt', 'life', 'pale', 'hid'),
    flowerbed: { normal: ['水が足りない', ''], wet: ['水をもらう', 'ak'], bloom: ['満開', 'sil'], fire: ['燃焼', 'ig'], burnt: ['枯れ', 'sil-'], ice: ['凍結', 'ak ig-'], icebloom: ['花ごと凍結', 'sil ak ig-'], stone: ['石化', 'tera'], stonebloom: ['石の花', 'sil tera'], ...only('light', 'pale', 'life', 'hid') },
    broom: only('up', 'big', 'small', 'fire', 'burnt', 'wet', 'ice', 'stone', 'light', 'hurt', 'life', 'pale', 'hid'),
    globe: { spin: ['回る', 'vel'], ...only('up', 'big', 'small', 'fire', 'burnt', 'wet', 'ice', 'stone', 'light', 'hurt', 'life', 'pale', 'hid') },
    dragonbone: { life: ['命が宿る', 'vita'], ...only('up', 'big', 'small', 'fire', 'wet', 'ice', 'stone', 'light', 'hurt'), lifeup: ['命と浮遊', 'vita ruf'], ...only('pale', 'hid') },
    dict: { fade: ['字が消えていく', '', { pale: 1 }], blank: ['白紙', '', { pale: 1 }], ...only('fire', 'burnt', 'wet', 'ice', 'stone', 'light', 'life', 'hid') },
    rlamp: { normal: ['点灯', ''], off: ['消灯', 'lumi-'], dazzle: ['まぶしく光る', 'lumi'], dim: ['暗くする', 'lumi- lumi-'], fire: ['火でともす', 'lumi- ig'], ...only('up', 'big', 'wet', 'ice', 'stone', 'hurt'), pale: ['光の言葉を失う', 'lumi-', { pale: 1 }], ...only('life', 'hid') },
    bowl: { empty: ['空', 'ak-'], ice: ['凍結', 'ig-'], melt: ['氷がとけた', 'ig- ig'], boil: ['湯がわく', 'ig'], up: ['浮遊', 'ruf'], upice: ['凍って浮く', 'ig- ruf'], big: ['巨大化', 'gran'], big2: ['もっと巨大化', 'gran gran'], shatter: ['氷ごと割れた', 'ig- sana-'], ...only('stone', 'light', 'pale', 'life', 'hid') },
    ladder: only('up', 'big', 'small', 'fire', 'burnt', 'wet', 'ice', 'stone', 'light', 'hurt', 'life', 'hid'),
    candle: { normal: ['まだ火がない', ''], fire: ['点灯', 'ig'], fire2: ['火が大きい', 'ig ig'], fire3: ['もっと大きい', 'ig ig ig'], out: ['消えた直後', 'ig ig-'], ...only('up', 'big', 'wet', 'ice', 'stone', 'light', 'hurt', 'pale', 'life', 'hid') }
  };
  const FLAGS = {}, base = { flags: W.flags, draw: W.draw, shadow: W.shadow, live: A.live };
  for (const kind of A.SCHOOL) { W.STATES[kind] = {}; FLAGS[kind] = {}; const all = { normal: ['通常', ''], ...OWN[kind] }; for (const st in all) { const [label, words, extra] = all[st], f = W.cast(kind, words, extra); if (f.bad) continue; W.STATES[kind][st] = [label, words]; FLAGS[kind][st] = { ...f, s: { ...f.s } }; } }
  FLAGS.pot = { big2x: W.cast('pot', 'gran gran') }; // 選びにくさの検討用
  W.flags = (kind, st) => FLAGS[kind]?.[st] || FLAGS[kind]?.normal || base.flags(kind, st);

  /* 時間で変わる絵への指定。still のときは、いちばん伝わる瞬間で止める。
     dragonbone.since＝命が宿ってからの秒、dict.ink＝残っている字の割合、candle.out＝消えてからの秒、bowl.melt＝とけてからの秒 */
  const loop = (t, n) => ((t % n) + n) % n;
  const extra = (it, t) => {
    const st = it.state, s = it.still; if (it.live) return it.live; if (it.kind === 'dragonbone' && /^life/.test(st)) return { since: s ? it.since ?? 1.500 : loop(t, 9) }; if (it.kind === 'dict' && st === 'fade') return { ink: s ? .450 : A.clamp(.5 + cos(t * .9) * .85, 0, .999) };
    if (it.kind === 'candle' && st === 'out') return { out: s ? .800 : loop(t, 3.400), form: 'used' }; if (it.kind === 'bowl' && st === 'melt') return { melt: s ? .450 : loop(t, 3) }; if (it.kind === 'globe' && st === 'spin' && s) return { turn: 1.350 }; return null;
  };
  let now = null; A.live = (c, kind, seed, o = {}) => base.live(c, kind, seed, now ? { ...o, ...now } : o);

  // ---- 3.2 の仮素材と机 ---- 描画は background-interior-phase3-2/props.js をそのまま呼ぶ
  W.TEMP = { globe: 1.020, ladder: 1.690, dict: 1, bowl: 1, rlamp: 1 }; // 3.2 での倍率（人物265）
  W.OLD = { broom: 1.330, dragonbone: .920, flowerbed: .890, trunk: 1 };   // 3.1・3.2 が本編の絵を置いた倍率
  const hoist = (c, it, v, h, fn) => { c.save(); c.translate(it.x, it.y - v.h); if (v.r) { c.translate(0, -h * v.k / 2); c.rotate(v.r); c.translate(0, h * v.k / 2); } c.scale(v.k * (it.flip ? -1 : 1), v.k); fn(); c.restore(); };
  function temp(c, it, t) { const v = W.view(it, t), T = it.still ? 0 : t, [w, h] = IndoorProps.dimensions[it.kind] || W.dim(it), d = H.things[it.kind]; hoist(c, it, v, h, () => { IndoorProps.item(c, { kind: it.kind, e: { s: v.s, d, t: T, seed: 3 } }, T); H.magic.surface(c, { s: { ...v.s, ice: 0, wet: 0 }, d, kind: it.kind }, w, h, T); }); }
  // 机・瓶・鎖の本。今回の対象ではない、背景側の物
  const EXTRA = { bench: (c, it) => P.at(c, it.x, it.y, 1, 0, () => IndoorProps.table(c, false)), stand: (c, it) => P.at(c, it.x, it.y, 1, 0, () => IndoorProps.table(c, true)), jarfrog: (c, it, t) => P.at(c, it.x, it.y, it.k || 1, 0, () => H.propArt.jarfrog(c, { s: {}, d: H.things.jarfrog, t: it.still ? 0 : t, seed: 3 })), chainbook: (c, it) => P.at(c, it.x, it.y, it.k || 1, 0, () => Atlas.draw(c, 'chainbook', 0, 0, 110, { state: 'base' })) };
  W.TOP = { bench: [946, 550, -109, 211], stand: [805, 559, -98, 165] }; // [横, 床, 天板の高さ, 半幅]

  W.draw = (c, it, t, o = {}) => {
    if (it.extra) return EXTRA[it.extra](c, it, t); if (it.who) return base.draw(c, it, t, o); if (it.ver === 'temp' && W.TEMP[it.kind]) return temp(c, it, t);
    const q = it.ver === 'temp' ? { ...it, ver: 'now' } : it; now = q.ver === 'now' ? null : extra(q, t); try { base.draw(c, now && now.form ? { ...q, form: [q.form, now.form].filter(Boolean).join('+') } : q, t, o); } finally { now = null; }
  };
  // 机の上の物。床の影は落とさず、浮いたときだけ天板に小さな影を残す
  W.shadow = (c, it, t) => { if (it.extra) { if (it.extra === 'bench' || it.extra === 'stand') P.e(c, it.x, it.y + 2, W.TOP[it.extra][3] * .98, 17, 'rgba(36,21,52,.3)'); return; } if (!it.on) return base.shadow(c, it, t); const v = W.view(it, t); if (v.h < 8) return; const r = W.rect(it, t), k = max(.4, 1 - v.h / 300); P.e(c, it.x, it.y, r.w * .34 * k, 5 * k, P.a('#1b1026', .34 * k)); };

  // ---- 人物の見本 ---- 使い回す絵は40画素きざみ。高さをその値にそろえてから渡し、小数の誤差で絵の幅が変わらないようにする
  const who0 = W.who;
  W.who = (c, id, x, y, h, flip, lod = 2) => { const m = c.getTransform(), px = max(40, Math.min(1600, round(Math.hypot(m.a, m.b) * h / 40) * 40)), k = h / px; c.save(); c.translate(x, y); c.scale(k, k); who0(c, id, 0, 0, px, flip, lod); c.restore(); };

  // ---- 3.1・3.2 の背景 ---- 三層の描画命令をそのまま実行し、1場面分だけ保持する
  const plates = new Map(), ART = { court: () => Garden, class: () => Classroom, library: () => Library };
  W.PLATES = Object.keys(ART);
  W.plate = (id, q = 1.500) => { const key = id + '|' + q; if (plates.has(key)) return plates.get(key); for (const [k, p] of plates) { ['back', 'mid', 'front'].forEach(n => { p[n].width = 0; }); plates.delete(k); } const p = { ms: 0 }, t0 = performance.now(); for (const n of ['back', 'mid', 'front']) { const cv = P.canvas(round(1600 * q), round(900 * q)), c = cv.getContext('2d'); c.scale(q, q); c.lineCap = c.lineJoin = 'round'; ART[id]()[n]().forEach(fn => { c.save(); fn(c); c.restore(); }); p[n] = cv; } p.ms = performance.now() - t0; plates.set(key, p); return p; };
  const clear0 = W.clearBoards; W.clearBoards = () => { clear0(); for (const p of plates.values()) ['back', 'mid', 'front'].forEach(n => { p[n].width = 0; }); plates.clear(); };
  W.plateBytes = () => [...plates.values()].reduce((n, p) => n + p.back.width * p.back.height * 12, 0);
  const scene0 = W.scene;
  W.scene = (c, o) => {
    if (!W.PLATES.includes(o.id)) return scene0(c, o); const { id, time, items, t, lod, cache, q = 1.500, bg = true } = o, p = bg && W.plate(id, q); if (p) { c.drawImage(p.back, 0, 0, 1600, 900); c.drawImage(p.mid, 0, 0, 1600, 900); }
    const list = items.slice().sort((a, b) => (a.z ?? a.y) - (b.z ?? b.y)); list.filter(it => !it.on).forEach(it => W.shadow(c, it, t)); list.forEach(it => { if (it.on) W.shadow(c, it, t); W.draw(c, it, t, { lod, cache }); });
    if (p) c.drawImage(p.front, 0, 0, 1600, 900); W.light(c, null, time, items.filter(it => !it.extra), t);
  };

  // ---- 選択の比較 ----
  /* 選ぶ順番の提案。手前から順に調べ、見えている所に当たればその物。硝子ごしなら、奥の物を先に当たる。
     どれにも当たらなければ、指の太さの範囲でいちばん近い輪郭。最終的な判定は Astra が決める */
  W.placeOf = (it, t = 0) => { const v = W.view(it, t); return { x: it.x, y: it.y, k: v.k, flip: it.flip, h: v.h, r: v.r }; };
  W.touchOf = (it, t = 0) => { const v = W.view(it, t); if (it.extra || !A.kinds[it.kind]?.draw || it.ver === 'now') { const w = (it.w || W.dim(it)[0]) * v.k / 2, h = (it.h || W.dim(it)[1]) * v.k; return { outline: [[it.x - w, it.y], [it.x - w, it.y - h], [it.x + w, it.y - h], [it.x + w, it.y]], clear: [], slim: 0, k: v.k }; } const r = A.resolve(it.kind, v.s, v); return A.touch(it.kind, it.seed || 1, { state: r.state, up: !!v.s.up && v.h > 4, form: it.form }, W.placeOf(it, t)); };
  W.pick = (items, x, y, how = 'shape', t = 0, finger = 14) => {
    if (how === 'now') { let best = -1, bs = 1e9; items.forEach((it, i) => { const r = W.rect(it, t), w = max(r.w, 52) / 2 + 14, h = max(r.h, 44); if (x < it.x - w || x > it.x + w || y < r.y + r.h - h - 14 || y > r.y + r.h + 28) return; const s = r.w * r.h - it.y * 4 + abs(x - it.x) / w * 2000; if (s < bs) { bs = s; best = i; } }); return best; }
    const order = items.map((_, i) => i).sort((a, b) => (items[b].z ?? items[b].y) - (items[a].z ?? items[a].y)); let through = -1, near = -1, gap = 1e9; for (const i of order) { const q = A.touching(W.touchOf(items[i], t), x, y, finger); if (!q) continue; if (q.how === 'solid') return i; if (q.how === 'clear') { if (through < 0) through = i; } else if (q.gap < gap) { gap = q.gap; near = i; } } return through >= 0 ? through : near;
  };
  void sin; void PI; void pow; void min;
})(ObjectArt, HV);
