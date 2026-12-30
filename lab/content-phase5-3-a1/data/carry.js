/* 第一章からの引きつぎ。保存に残っている値（js/core.js の newState の形）だけで決め、もとの保存は 書きかえない。
 * 章を またぐ きまりは story/09_CHAPTER_FLOW.md、分かれかたは story/chapters/ch02/END_STATE.md。 */
(function (root) {
  'use strict';
  const C = root.Ch2 || (typeof require !== 'undefined' && require('./ch2.js'));
  const KEEP = ['exp', 'coin', 'eq', 'bag', 'items', 'words', 'sight', 'rec', 'beasts', 'hist', 'casts', 'wins', 'calms'], GIFTS = ['g10', 'g20', 'g30', 'sel', 'read1', 'watchTip', 'koTip'];
  const copy = x => x === undefined ? undefined : JSON.parse(JSON.stringify(x));
  C.START = { ph: 'snow', step: 'w1', place: 'lounge' };
  // 二章の はじまりの保存。s1 は 第一章を おえた時の保存
  C.carry = s1 => {
    const f1 = s1.f || {}, s = { v: 1, ch: 2, phase: C.START.ph, step: C.START.step, place: C.START.place, f: {}, ents: {}, white: {}, shade: {}, notes: {}, roam: {}, side: {}, time: 0 };
    KEEP.forEach(k => { s[k] = copy(s1[k]); }); GIFTS.forEach(k => { if (f1[k] !== undefined) s.f[k] = copy(f1[k]); });
    s.sel = s1.sel || f1.sel || 0; s.words = [...new Set([...(s.words || []), ...C.MUST])]; // 必須の十語は、かならず 持っている
    s.tags = []; s.slots = []; s.mods = {}; s.charms = {}; s.tagLines = {}; s.ink = {}; s.items = Object.assign({ pan: 0, drop: 0, kona: 0, toji: 0, ringo: 0, cookie: 0, hoshi: 0 }, s.items);
    // 前の章の 事実。二章の台本と会話は、ここだけを 見る
    const b = s1.beasts && s1.beasts.kage || {}, won = !!(b.w || f1.g_kage && !b.c);
    s.f.ch1 = { white: Object.keys(s1.white || {}), shade: copy(s1.shade || {}), side: copy(s1.side || {}), duelN: f1.duelN || 0, kage: b.c ? 'calm' : won ? 'won' : '', kindw: C.KIND[f1.kindw] ? f1.kindw : '' };
    s.ink = C.ink ? C.ink.of(s.rec) : {}; return s;
  };
  // リブラに かけた言葉。やさしい語だけを 台詞に 出す。ほか（打ち消しの語・知らない値）なら、語を言わない あいさつに なる
  C.KIND = { sana: 'サナ', ami: 'アミ', som: 'ソム', sil: 'シル', lumi: 'ルミ', ig: 'イグ', ruf: 'ルフ' };
  C.kindWord = w => C.KIND[(w.F('ch1') || {}).kindw] || '';
  const L = C.SHADES = ['brooch', 'chair', 'duck', 'easel', 'gravestone', 'nameplate'];
  C.cond.ch1 = (w, k) => { const c = w.F('ch1') || {}; return { leftshade: () => L.some(i => !(c.shade || {})[i]), duel: () => c.duelN > 0, kagecalm: () => c.kage === 'calm', kagewon: () => c.kage === 'won', kagemet: () => !!c.kage, kindw: () => !!C.KIND[c.kindw], lion: () => !!(c.side && c.side.lion === 2), windmill: () => (c.white || []).includes('windmill') || !!(c.side && c.side.windmill === 2) }[k](); };
  /* 第一章の やりのこし。物語は 止まらず、装備は なくならない。前に もらっていれば、二度は わたさない */
  C.leftover = {
    shade: { all: L, at: 'tw1', if: 'step>=m1', give: 'seven', txt: `
      nils:calm|……六つ。みんな、そろった。
      -|六つの影が あわさって、ケープが 一まい、ふわりと おりてきた。校章の塔が、なぜか 七本。
      @give seven` },
    lion: { give: 'tategami', flag: 'liongift' }, windmill: { give: 'muffler', flag: 'ingagift' }, vita: { flag: 'vitaOpen' }
  };
  C.shadeDone = w => L.every(i => !C.cond.left(w, i));
  C.owes = (s, item) => !(s.bag || []).includes(item);
  if (typeof module !== 'undefined') module.exports = C;
})(typeof window !== 'undefined' ? window : globalThis);
