/* 今回の素材の舞台（Phase 3.0-H）。3.0-D〜G の舞台を読み込み、状態と置き場所だけを足す。本編のファイルは読むだけ。 */
((A, H) => {
  'use strict';
  const W = A.stage; W.VERS.f = '3.0-H';
  // ---- 状態 ---- 言葉の列を本編の法則に渡して作る。起きない変化は一覧に入らない。[名前, 言葉, 追加の条件]
  const S = { up: ['浮遊', 'ruf'], big: ['巨大化', 'gran'], small: ['縮小', 'gran-'], fire: ['発火', 'ig'], burnt: ['焦げ', 'sil ig ig- sil-'], wet: ['水ぬれ', 'ak'], ice: ['凍結', 'ak ig-'], stone: ['石化', 'tera'], light: ['発光', 'lumi'], hurt: ['割れ', 'sana-'], icehurt: ['割れて凍結', 'sana- ak ig-'], wetburnt: ['焦げてぬれた', 'sil ig ig- sil- ak'], vine: ['つる', 'sil'], life: ['命が宿る', 'vita'], hid: ['影だけ', 'nil'] };
  const only = (...k) => Object.fromEntries(k.map(q => [q, S[q]])), ALL = ['up', 'big', 'small', 'fire', 'burnt', 'wet', 'ice', 'stone', 'light', 'hurt', 'icehurt', 'life', 'hid'], N = (t = '通常') => ({ normal: [t, ''] });
  const OWN = W.OWN_H = {
    box: { ...N('閉じている'), open: ['開いている', '', { open: 1 }], openice: ['開いたまま凍結', 'ak ig-', { open: 1 }], ...only(...ALL) },
    easel: { ...N('描きかけ'), ...only(...ALL) }, nameplate: { ...N('束ねてある'), ...only(...ALL) }, scroll: { ...N('ほどけている'), ...only(...ALL) }, feather: { ...N('びんに差す'), ...only(...ALL) },
    torch: { normal: ['消えている', ''], fire: ['点灯', 'ig'], fire2: ['火が大きい', 'ig ig'], relit: ['ぬれて、また点灯', 'ig ak ig ig'], ...only('up', 'big', 'small', 'wet', 'ice', 'stone', 'light', 'hurt'), firehurt: ['折れて灯る', 'sana- ig'], ...only('icehurt', 'life', 'hid') },
    soup: { ...N('なべいっぱい'), boil: ['ぐつぐつ', 'ig'], empty: ['からっぽ', 'ak-'], ...only('up', 'big', 'small', 'ice', 'stone', 'light', 'hurt', 'icehurt', 'life', 'hid') },
    roast: { ...N('焼きたて'), ...only(...ALL) },
    dough: { ...N('ぺたんこ'), risen: ['ふっくら', 'gran'], proud: ['はちきれそう', 'gran gran'], baked: ['焼けている', 'ig'], flybaked: ['うかんで焼ける', 'ruf ig'], risenice: ['ふくらんで凍結', 'gran ak ig-'], ...only('up', 'small', 'burnt', 'wet', 'ice', 'stone', 'light', 'hurt', 'icehurt', 'life', 'hid') },
    cactus: { ...N('水をためている'), dry: ['かわいてほっそり', 'ak-'], bloom: ['花ざかり', 'sil'], fire: ['発火', 'ig ig'], burnt: ['枯れ', 'sil-'], regrow: ['焼けて、なおした', 'ig ig ig- sana'], ice: ['凍結', 'ig-'], bloomice: ['咲いたまま凍結', 'sil ig-'], ...only('up', 'big', 'small', 'stone', 'light', 'hurt'), icehurt: ['割れて凍結', 'sana- ig-'], life: S.life, hid: S.hid },
    ...Object.fromEntries(['sunflower', 'tulip', 'fern'].map(k => [k, { ...N('かわいてしおれる'), wet: ['水をすって育つ', 'ak'], bloom: ['花ざかり', 'sil'], wetbloom: ['育って花ざかり', 'ak sil'], fire: ['発火', 'ig'], burnt: ['枯れ', 'sil-'], regrow: ['焼けて、なおした', 'ig ig- sana'], ice: ['凍結', 'ak ig-'], bloomice: ['咲いたまま凍結', 'ak sil ig-'], up: S.up, big: ['巨大化', 'ak gran'], small: S.small, stone: S.stone, bloomstone: ['咲いたまま石化', 'sil tera'], light: S.light, hurt: S.hurt, wethurt: ['割れて水をすう', 'sana- ak'], icehurt: S.icehurt, life: S.life, hid: S.hid }])),
    anvil: { ...N('ぴかぴか'), ...only(...ALL) }, can: { ...N('穴があいている'), ...only(...ALL) },
    sack: { ...N('しばってある'), wet: ['ぬれて芽が出る', 'ak'], sprout: ['草木の言葉で芽が出る', 'sil'], sproutice: ['芽が出て凍結', 'ak ig-'], bloom: ['花が咲く', 'ak sil sil'], ...only('up', 'big', 'small', 'fire', 'burnt', 'stone', 'light', 'hurt', 'icehurt', 'life', 'hid') },
    musicbox: { ...N('回っている'), pale: ['言葉を失った', '', { pale: 1 }], stop: ['止まった', 'vel-'], ...only(...ALL) },
    brooch: { ...N('塔が七本'), ...only(...ALL) }, duck: { ...N('ひもつき'), ...only(...ALL) },
    gravestone: { ...N('花がある'), ...only('up', 'big', 'small', 'fire'), bloom: ['花がふえる', 'sil sil'], ...only('burnt', 'wet', 'ice', 'light', 'hurt', 'icehurt', 'life', 'hid') },
    pillar: { ...N('けずられた名前'), pale: ['言葉を失った（綿）', '', { pale: 1 }], ...only('big', 'small', 'fire', 'burnt', 'wet', 'ice', 'light'), hurt: ['熱して冷やして、ひび', 'ig ak'], icehurt: ['ひびのまま凍結', 'ig ak ak ig-'], ...only('life', 'hid') },
    bigkabu: { pale: ['しなびている', '', { pale: 1 }], ...N('冠の葉'), ...only('big'), bloom: ['花ざかり', 'sil'], fire: S.fire, burnt: ['枯れ', 'sil-'], wet: S.wet, ice: S.ice, bloomice: ['咲いたまま凍結', 'sil ak ig-'], stone: S.stone, light: S.light, hurt: ['熱して冷やして、ひび', 'tera ig ak'], life: S.life, hid: S.hid },
    mushroom: { ...N('光っている'), dim: ['光を失った', 'lumi-'], wet: ['ぬれて育つ', 'ak'], bloom: ['花がそえる', 'sil'], ...only('up', 'big', 'small', 'fire'), burnt: ['枯れ', 'sil-'], ice: S.ice, dimice: ['消えて凍結', 'lumi- ak ig-'], stone: S.stone, hurt: S.hurt, icehurt: S.icehurt, life: S.life, hid: S.hid },
    mushring: { pale: ['言葉を失った', '', { pale: 1 }], ...N('光っている'), dim: ['光を失った', 'lumi-'], wet: ['ぬれて育つ', 'ak'], bloom: ['花がそえる', 'sil'], ...only('big', 'small', 'fire'), burnt: ['枯れ', 'sil-'], ice: S.ice, stone: S.stone, hurt: ['熱して冷やして、折れる', 'tera ig ak'], life: S.life, hid: S.hid },
    hedge: { ...N('道をふさぐ'), wet: ['ぬれて育つ', 'ak'], bloom: ['花ざかり', 'sil'], up: ['浮遊（根が見える）', 'ruf'], ...only('big'), small: ['小さくなる', 'gran- gran-'], fire: S.fire, burnt: ['枯れて透ける', 'sil-'], ice: S.ice, stone: S.stone, light: S.light, hurt: ['まん中が開く', 'sana-'], icehurt: S.icehurt, wetburnt: ['焦げてぬれた', 'sil- ak'], soft: ['やわらかい', 'tera-'], life: S.life, hid: S.hid },
    bigtree: { ...N('千年の木'), bloom: ['花ざかり', 'sil'], fire: S.fire, burnt: ['枯れ', 'sil-'], wet: S.wet, ice: S.ice, bloomice: ['咲いたまま凍結', 'sil ak ig-'], stone: S.stone, light: S.light, hurt: ['熱して冷やして、さける', 'tera ig ak'], life: S.life, hid: S.hid }
  };
  // 言葉をかけても、その状態にならない物がある（石は焦げない など）。名前どおりの旗が立たないものは一覧に入れない
  const NEED = { up: ['up'], fire: ['fire'], burnt: ['burnt'], wet: ['wet'], ice: ['ice'], stone: ['stone'], light: ['light'], hurt: ['hurt'], icehurt: ['ice', 'hurt'], wetburnt: ['wet', 'burnt'], life: ['born'], hid: ['hid'], bloom: ['flower'], bloomice: ['flower', 'ice'], bloomstone: ['flower', 'stone'], soft: ['soft'], boil: ['fire', 'wet'], baked: ['fire'] };
  const FLAG = {}, flags0 = W.flags, cast0 = W.cast;
  // 「かくれている物」（表札・画架など）は、現してから言葉をかける。もとから立つ旗を本編どおりに残す
  const START = { easel: 'nil-', nameplate: 'nil-', brooch: 'nil-', duck: 'nil-', gravestone: 'nil-' };
  W.addState = (kind, st, [label, words, extra]) => { const w = st === 'hid' && START[kind] ? '' : [START[kind], words].filter(Boolean).join(' '), f = { ...cast0(kind, w, extra), ...(extra || {}) }; if (f.bad || (NEED[st] || []).some(k => !f.s[k])) return false; W.STATES[kind][st] = [label, w, extra]; FLAG[kind][st] = f; return true; };
  W.join = () => { for (const kind in OWN) { if (!A.kinds[kind] || W.KINDS[kind]) continue; W.KINDS[kind] = { name: A.kinds[kind].name, now: 1, k0: 1, k: A.SCALE[kind]?.k || 1, seed: 1, set: 'h' }; W.NAMES[kind] = A.kinds[kind].name; W.STATES[kind] = {}; FLAG[kind] = {}; for (const st in OWN[kind]) W.addState(kind, st, OWN[kind][st]); } };
  W.flags = (kind, st) => FLAG[kind] ? FLAG[kind][st] || FLAG[kind].normal : flags0(kind, st);
  W.join();
  const shadow0 = W.shadow; W.shadow = (c, it, t) => { if (it.kind !== 'torch' && it.kind !== 'mushring') shadow0(c, it, t); }; // 壁の物は、地面に影を落とさない
})(ObjectArt, HV);
/* 倍率は tables.js の値に合わせる。古木のフクロウは別の対象なので、本編の今の絵を、本編と同じ所に添える（素材には含まない） */
((A, H) => {
  'use strict';
  const W = A.stage; A.UNITS_H.forEach(k => { W.KINDS[k].k = A.SCALE[k].k; });
  const draw0 = W.draw; W.draw = (c, it, t, o) => { draw0(c, it, t, o); if (!it.owl) return; const v = W.view(it, t); c.save(); c.translate(it.x - 33 * v.k, it.y - 155 * v.k); c.scale(v.k / (it.ver === 'now' ? 1 : A.SCALE.bigtree.k), v.k / (it.ver === 'now' ? 1 : A.SCALE.bigtree.k)); H.beastArt.owl(c, { t: 0, s: { sleep: 1 }, d: H.things.owl, seed: 0, size: 1, mood: 'calm' }); c.restore(); };
})(ObjectArt, HV);
/* 本編 v0.2.0 の舞台。背景（js/scenes/lands.js・halls.js）と、見た目の接地点（js/objects.js の座標表）を、本編のファイルから読んで使う。
   ゲームの進行は動かさない。objects.js が参照する「世界」だけ、空の物を渡す */
((A, H) => {
  'use strict';
  const W = A.stage, B = A.world, P = H.pen, LAND = ['village', 'town', 'hill', 'forest', 'gorge'], HALL = ['hall', 'lounge', 'greenhouse', 'ruin1', 'ruin2'], { round } = Math;
  H.world = H.world || { place: '', fighting: 0, ents: [], get() { } }; H.ph = H.ph || (() => false); H.F = H.F || (() => false); W.NEWBG = [...LAND, ...HALL];
  // 個体の、見た目の接地点と倍率。本編と同じ関数に聞く。古木だけは、本編の仮接続（木の素材）ではなく、この素材の倍率を使う
  W.spot = (place, kind, id, x, y, k = 1, own = true) => { H.world.place = place; const e = { id, kind, x, y, s: {}, size: 1, size0: 1, d: { x, y, k } }, q = H.objects.pos(e), v = H.objects.scale(e); return { x: q.x, y: q.y, k: own || v !== A.scaleOf(kind, 265) ? v : k }; };
  let held = null; const clear0 = W.clearBoards; W.clearBoards = () => { clear0(); if (held) held.cv.width = 0; held = null; };
  W.ground = (id, time, q) => { const key = [id, LAND.includes(id) ? time : '', q].join('|'); if (held && held.key === key) return held.cv; if (held) held.cv.width = 0; const t0 = performance.now(), cv = P.canvas(round(1600 * q), round(900 * q)), c = cv.getContext('2d'); c.scale(q, q); c.lineCap = c.lineJoin = 'round'; (LAND.includes(id) ? H.lands : H.halls).paint(c, id, time, false); held = { key, cv, ms: performance.now() - t0 }; return cv; };
  // 灯りの色。本編 lightmap() と同じ決め方
  const AMB = { day: null, dusk: '#f2b48e', night: '#5560a4' }, amb = (id, time, lit) => { if (id === 'ruin1') return lit ? null : '#78769b'; if (id === 'lounge' || id === 'ruin2' || id === 'hall' && time === 'day') return null; const d = H.scenes[id]; return d.out ? AMB[time] : time === 'night' ? P.mix(d.amb || '#ffffff', '#4a4e90', .6) : time === 'dusk' ? P.mix(d.amb || '#ffffff', '#f0a878', .4) : d.amb; };
  const scene0 = W.scene; W.scene = (c, o) => {
    if (!o.plate) return scene0(c, o); const { id, time, items, t, lod, cache, q = 1.4 } = o, dark = time === 'night' || id === 'ruin1' && !o.lit; c.drawImage(W.ground(id, time, q), 0, 0, 1600, 900); H.world.place = id; c.save(); (LAND.includes(id) ? H.lands : H.halls).live(c, id, t, false); c.restore();
    const low = it => it.kind === 'bigtree' || it.owl ? it.y - 150 : it.y, list = items.slice().sort((a, b) => low(a) - low(b)); list.forEach(it => W.shadow(c, it, t)); list.forEach(it => W.draw(c, it, t, { lod, cache, dark })); const a0 = B.ambient; B.ambient = () => amb(id, time, o.lit); try { W.light(c, id, time, items, t); } finally { B.ambient = a0; }
  };
})(ObjectArt, HV);
