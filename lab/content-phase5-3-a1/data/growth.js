/* 冬の成長と装備。魔法書のじっけん記録に加え、初めて起きた身近な変化も字を育てる。
 * 戦いの規則（C.rules）は本編と数値検査で共有。 */
(function (root) {
  'use strict';
  const C = root.Ch2 || (typeof require !== 'undefined' && require('./ch2.js'));
  // ================= レベル =================
  C.level = {
    max: 15, need: { 11: 1330, 12: 1600, 13: 1900, 14: 2230, 15: 2600 },
    base: lv => ({ hp: 26 + 6 * (lv - 1), voice: 10 + 3 * (Math.min(lv, 10) - 1) + 2 * Math.max(0, lv - 10), breath: [3, 4, 5, 5, 6, 7, 7, 8, 8, 9, 10, 10, 11, 11, 11][lv - 1], power: 3 + Math.floor((lv - 1) * .75) }),
    up: {
      10: { ink: 1 }, 11: { t: '息が 十に のびた。言葉を もう一つ つなげる。' },
      12: { talk: `
        lotta:happy|ねえ、フィンの声、ちょっと 大きくなった！
        nils:calm|……遠くまで、とどくように なった。
        fin:shy|そうかな。……じゃあ、ひそひそ話も？
        lotta:laugh|それは へたに なった！` },
      13: { t: '息が 十一に のびた。長い文も、ひと息で とどく。' }, 14: { ink: 1 },
      15: { talk: `
        nils:think|……数えてみた。フィンが 今年 となえた 言葉。
        lotta:wow|数えてたの！？ いくつ！？
        nils:shy|……とちゅうで、寝た。
        fin:laugh|ぼくも、あの晩は 眠かったよ。
        lotta:happy|じゃあ、「いっぱい」！ それで いい！` }
    }
  };
  C.level.of = exp => { const N = [0, 0, 20, 80, 150, 215, 330, 470, 640, 840, 1080, ...Object.values(C.level.need)]; let l = 1; while (l < 15 && exp >= N[l + 1]) l++; return l; };

  // ================= 字の濃さ =================
  /* できごと → もとになる語。第一章の じっけん記録 三十九と、冬の記録 */
  C.ink = {
    from: {
      steam: ['ig', 'ak'], freeze: ['ig'], melt: ['ig'], sizzle: ['ak'], hotstone: ['ig'], crack: ['ak'], blaze: ['ig'], skyfire: ['ruf', 'ig'], slam: ['ruf'], sprout: ['ak'], boil: ['ig'], dreamfloat: ['som', 'ruf'], bigballoon: ['ruf', 'gran'], burstice: ['gran'], icedry: ['ak'], bloom: ['sil'], flowerhead: ['sil'], moss: ['sil'], ashes: ['sil'],
      petrify: ['tera'], stonefall: ['tera'], unstone: ['tera'], soften: ['tera'], bounce: ['ruf', 'tera'], petal: ['tera', 'sil'], regrow: ['sana', 'sil'], shatter: ['sana'], rainbow: ['lumi', 'ak'], jewel: ['lumi'], icelight: ['lumi'], dazzle: ['lumi'], born: ['vita'], forbid: ['vita'], pal: ['ami'], bigzap: ['tor'], thunderlamp: ['tor'], ground: ['tor'], vanish: ['nil'], reveal: ['nil'],
      c_fire: ['ig', 'mira'], c_ice: ['ak', 'mira'], c_light: ['lumi', 'mira'], c_sleep: ['som', 'mira'], c_float: ['ruf', 'mira'], c_stone: ['tera', 'mira'], c_copy: ['mira'], fade: ['mira'], real: ['mira'], drawn: ['vel']
    },
    // 記録に のらない できごとも、二章からは 数える（e.ev をそのまま）。語ごとに ちがう できごとの数
    more: { ig: ['burn', 'scorch', 'bigfire', 'douse', 'icy', 'chill'], ak: ['wet', 'splash', 'slick', 'drain', 'wilt', 'soggy'], ruf: ['float', 'higher', 'rattle', 'land', 'sunk', 'heavy'], gran: ['grow', 'shrink'], som: ['sleep', 'deeper', 'silent', 'wake'], sil: ['vines', 'leafshade', 'wither', 'coldseed'], tera: ['harden', 'floppy'], sana: ['heal', 'mend', 'refresh', 'tough', 'ouch', 'brk'], vel: ['fly', 'crash', 'spin', 'stop', 'stuck'], lumi: ['shine', 'dim'], ami: ['warm', 'unpal'], tor: ['zap', 'spark', 'calmdown'], vita: ['lively', 'quiet'], nil: ['hidden'], mira: ['copy'] },
    clear: { nil: 1, ami: 2, gran: 2, vita: 2 }, deep: { som: 4, vel: 4, tor: 4, gran: 3, ami: 3, vita: 3, nil: 2 },
    bonus: [0, 1, 2], less: 1, keep: { base: 45, deep: 75 }, names: ['うすい', 'くっきり', 'こい']
  };
  C.ink.count = seen => { const o = {}; Object.keys(seen || {}).forEach(ev => { if (!seen[ev]) return; (C.ink.from[ev] || Object.keys(C.ink.more).filter(w => C.ink.more[w].includes(ev))).forEach(w => { o[w] = (o[w] || 0) + 1; }); }); return o; };
  C.ink.stage = (w, n) => n >= (C.ink.deep[w] || 5) ? 2 : n >= (C.ink.clear[w] || 3) ? 1 : 0;
  C.ink.of = seen => { const n = C.ink.count(seen), o = {}; Object.keys(n).forEach(w => { o[w] = C.ink.stage(w, n[w]); }); return o; };

  // 図鑑に出る発見だけが経験になる。同じ変化を繰り返しても、濃さも経験も増えない。
  const ordinary = new Set(Object.values(C.ink.more).flat());
  C.ink.seen = S => {
    const seen = { ...S.rec };
    for (const k of ordinary) if (S.f['ink_' + k]) seen[k] = 1;
    return seen;
  };
  C.ink.record = (S, events) => {
    for (const { ev } of events) if (ordinary.has(ev)) S.f['ink_' + ev] = 1;
    S.ink = C.ink.of(C.ink.seen(S));
  };
  C.ink.effect = stage => ['', 'その字の力 ＋1', 'その字の力 ＋2。文の声を 1 節約'][stage];
  C.ink.note = H => {
    const S = H.S, ink = S.ink;
    const sample = S.hist.find(h => h.fx.some(k => ink[k] && H.knows(k)));
    const candidates = sample ? sample.fx : S.words;
    const k = candidates.filter(id => H.knows(id) && ink[id]).sort((a,b) => ink[b] - ink[a])[0];
    if (!k) return 'いろんな変化を 見つけると、魔法書の字が 濃くなる。';
    const phrase = sample && sample.fx.length <= 4 ? sample.fx : [k];
    return '「' + phrase.map(w => H.WORDS[w].kana).join('・') + '」の ' + H.WORDS[k].kana +
      'が ' + C.ink.names[ink[k]] + '。' + C.ink.effect(ink[k]) + '。';
  };

  // ================= 装備・持ちもの =================
  C.gear = {
    tsurara: { slot: 'staff', name: 'つららの杖', power: 3, '+ak': 3, price: 120, open: 'step>=m1', at: 'uncle', t: '魔法の力 +3。「アク」は さらに +3。とけない つららが、先に 一本。', look: 'ice' },
    kage: { slot: 'staff', name: '影ぼうしの杖', power: 4, at: 'q4', same: 1, t: '魔法の力 +4。だれのものだったのか、だれも おぼえていない杖。', look: 'shade' },
    mizukagami: { slot: 'staff', name: '水かがみの杖', power: 4, less: 'mira', at: 'three', t: '魔法の力 +4。「ミラ」の入った文は、声が 一つ 少なくて すむ。', look: 'mirror' },
    hofu: { slot: 'robe', name: '帆布の上着', hp: 24, voice: 4, at: 'j3', t: 'HP +24、声 +4。帆の布で 母さんが 縫って、父さんが 結んだ。', look: 'sail' },
    yukiwatari: { slot: 'robe', name: '雪わたりのコート', hp: 30, voice: 4, at: 'fubuki', t: 'HP +30、声 +4。着ていると、雪が 道を あけてくれる。', look: 'snow' },
    suzu: { slot: 'charm', name: '猫の鈴', hp: 10, breath: 1, regen: 1, at: 'kittens', t: 'HP +10、息 +1、声のもどり +1。ミケの おさがり。' },
    rousoku: { slot: 'charm', name: '冬至のろうそく', endure: 1, at: 'crown', t: '一戦に 一度だけ、たおれるところを HP1で こらえる。' },
    yukidama: { slot: 'charm', name: 'とけない雪玉', hp: 10, '+ak': 3, at: 'snow', t: 'HP +10、「アク」 +3。ポケットに 入れても、とけない。' },
    uroko: { slot: 'charm', name: 'みなぞこの うろこ', hp: 14, voice: 8, at: 'nushi', t: 'HP +14、声 +8。耳に あてると、水の音が する。' }
  };
  C.items = {
    toji: { name: '冬至パン', heal: 40, price: 18, open: 'step>=m1', shop: 'hanne', t: 'みんなのHPを 40 回復' },
    ringo: { name: '焼きリンゴ', voice: 24, price: 20, open: 'step>=m1', shop: 'borg', t: '声を 24 回復' },
    fluff: { name: '冬毛の ふわふわ', heal: 8, price: 0, t: 'HPを 8 回復。ふかふか。' }
  };
  // 第一章の装備と、冬の装備・字の濃さを足す。
  C.hero = (S, base) => {
    const lv = C.level.of(S.exp), b = C.level.base(lv), g = {}, EQ = Object.assign({}, base, C.gear);
    const put = e => { if (!e) return; ['hp', 'voice', 'breath', 'power'].forEach(q => { b[q] += e[q] || 0; }); Object.keys(e).forEach(q => { if (q[0] === '+') g[q] = (g[q] || 0) + e[q]; }); if (e.regen) g.regen = (g.regen || 0) + e.regen; if (e.endure) g.endure = 1; if (e.less) g.less = e.less; };
    ['staff', 'robe', 'charm'].forEach(k => put(EQ[S.eq[k]]));
    const ink = S.ink || {}; Object.keys(ink).forEach(w => { const n = C.ink.bonus[ink[w]]; if (n) g['+' + w] = (g['+' + w] || 0) + n; });
    return Object.assign({ lv, gear: g, ink }, b);
  };

  // ================= 戦いの規則の 足し分 =================
  const R = C.rules = {};
  const foes = b => b.ents.filter(e => e.side === 'e' && !e.gone);
  // 唱えるのに いる声。濃い字を ふくむ文は 一つ、水かがみの杖で ミラを ふくむ文も 一つ 少ない（いちばん少なくて 一）
  R.cost = (spell, hero) => { const n = (spell.who && spell.who.sel ? spell.who.sel.length : 0) + spell.fx.length, ws = spell.fx.concat(spell.who && spell.who.sel || []); return Math.max(1, n - (ws.some(w => (hero.ink || {})[w] === 2) ? C.ink.less : 0) - (hero.gear.less && ws.includes(hero.gear.less) ? 1 : 0)); };
  /* 戦いの中の ミラ。写せるのは、いま 見えている性質 一つ。二巡で うすれる（濃ければ 三巡） */
  R.letters = e => { const s = e.s, o = []; if (s.fire) o.push('ig'); if (s.ice) o.push('ice'); else if (s.wet) o.push('ak'); if (s.sleep) o.push('som'); if (s.light) o.push('lumi'); if (s.hid) o.push('nil'); if (s.up) o.push('ruf'); if (s.heavy) o.push('heavy'); if (s.stone) o.push('tera'); if (s.shock) o.push('tor'); if (s.plant || s.vine) o.push('sil'); if (s.pal) o.push('ami'); if (s.move) o.push('vel'); if (e.size >= 2) o.push('gran'); if (e.size === 0) o.push('small'); return o; };
  R.miraLasts = 2;
  /* 写した所だけを おぼえる。to.copies[字] = { until 消える巡, was: { 状態: { from, to } }, t 縛りや 重さの 数, size ふえた（へった）大きさ }。
   * ノン・ミラと 時間切れ（R.turn）は R.uncopy。はじめから あった 状態と、あとから かわった所には さわらない */
  const SETS = { ig: ['fire'], som: ['sleep'], ice: ['wet', 'ice'], ak: ['wet'], lumi: ['light'], tera: ['stone'], nil: ['hid'], tor: ['shock'], ruf: ['up'], heavy: ['heavy'] }, HOLD = { sil: 'bind', heavy: 'slow' };
  const own = e => { if (e.copies) e.copies = JSON.parse(JSON.stringify(e.copies)); }; // 先読みの 写し（B.clone）と 分ける
  const keepOf = (b, letter, to, s0, t0, n0) => {
    own(to); const old = (to.copies || {})[letter] || { was: {}, size: 0 }, p = { until: b.turn + R.miraLasts + ((b.ink || {})[letter === 'ice' ? 'ak' : letter] === 2 ? 1 : 0), was: old.was, size: old.size + to.size - n0, t: old.t };
    (SETS[letter] || []).forEach(f => { if (!s0[f] && to.s[f]) p.was[f] = { from: 0, to: to.s[f] }; }); if (HOLD[letter] && !t0[HOLD[letter]] && to.t[HOLD[letter]]) p.t = HOLD[letter]; if (Object.keys(p.was).length || p.size || p.t) { (to.copies = to.copies || {})[letter] = p; to.s.mira = 1; }
  };
  // かわった所を 写しから はずす。real は、ほんとうに かけた語が つけた 状態
  const bareIf = e => { if (e.copies && !Object.keys(e.copies).length) { e.copies = null; delete e.s.mira; } };
  R.syncCopies = (e, real) => { own(e); Object.keys(e.copies || {}).forEach(k => { const p = e.copies[k]; Object.keys(p.was).forEach(f => { if (e.s[f] !== p.was[f].to || real === f) delete p.was[f]; }); if (p.t && !e.t[p.t]) p.t = null; if (!Object.keys(p.was).length && !p.size && !p.t) delete e.copies[k]; }); bareIf(e); };
  R.uncopy = (b, e, all) => { const out = []; R.syncCopies(e); Object.keys(e.copies || {}).forEach(k => { const p = e.copies[k]; if (!all && b.turn < p.until) return; Object.keys(p.was).forEach(f => { e.s[f] = p.was[f].from; e.t[f] = 0; }); if (p.was.wet && e.s.ice) { e.s.ice = 0; e.t.ice = 0; } if (p.t) e.t[p.t] = 0; e.size = Math.max(0, Math.min(4, e.size - p.size)); delete e.copies[k]; out.push(k); }); bareIf(e); return out; };
  R.copy = (HV, b, from, letter, to) => { const s = to.s, s0 = Object.assign({}, s), t0 = Object.assign({}, to.t), n0 = to.size, pw = b.power + (b.gear['+' + letter] || 0) + (b.gear['+mira'] || 0), h = { id: to.id, ev: 'copy', letter }; if (!R.letters(from).includes(letter)) return { ev: 'nocopy' };
    // からだの状態を そのまま写す。「つかれるまで 眠らない」などの じゃまは うけない
    if (letter === 'ig') { s.fire = 1; to.t.fire = R.miraLasts; h.dmg = HV.battle.strike(b, to, pw + 2, { w: 'ig' }); } else if (letter === 'som') { s.sleep = 1; to.t.sleep = R.miraLasts; } else if (letter === 'ice') { s.ice = s.wet = 1; to.t.ice = 1; } else if (letter === 'ak') s.wet = 1; else if (letter === 'lumi') { s.light = 1; if (to.side === 'e') to.t.blind = 1; } else if (letter === 'tera') { s.stone = 1; to.t.stone = R.miraLasts; } else if (letter === 'nil') { s.hid = 1; to.t.hid = R.miraLasts; } else if (letter === 'tor') { s.shock = 1; h.dmg = HV.battle.strike(b, to, pw + 3, { w: 'tor' }); if (to.side === 'e' && !to.d.boss) to.t.stun = 1; } else if (letter === 'ruf') { s.up = 1; to.t.up = R.miraLasts; } else if (letter === 'heavy') { s.heavy = 1; if (to.side === 'e') to.t.slow = 2; } else if (letter === 'sil') { if (to.side === 'e' && !to.d.boss) to.t.bind = 1; } else if (letter === 'gran') to.size = Math.max(to.size, 2); else if (letter === 'small') to.size = 0;
    keepOf(b, letter, to, s0, t0, n0);
    if (to.d.onCopy) to.d.onCopy(to, b, letter, h); if (!to.gone && to.side === 'e' && to.d.calm && to.d.calm(to, b)) { to.gone = 'calm'; h.calm = 1; h.note = to.d.calmText; } return h; };
  // ロッタの のばし歌：効いている状態を 一巡のばす。ニルスの 名のり：つぎの一撃を ひきうけて、かならず かわす
  R.sing = b => foes(b).map(e => { const h = []; if (e.s.sleep) { e.t.sleep = (e.t.sleep || 1) + 1; h.push('sleep'); } if (e.t.blind) { e.t.blind++; h.push('blind'); } if (e.t.bind) { e.t.bind++; h.push('bind'); } return { id: e.id, long: h }; }).filter(h => h.long.length);
  // 反射は唱えた本人へ。鏡の体あたりや「ゆがむ」は、ほかの一人ねらいと同じ。
  const lurable = e => e.intent?.k === 'hit' && e.intent.mirror !== 'back';
  R.nanoriBlock = b => {
    const wait = (b.nextNanori || 0) - b.turn;
    if (wait > 0) return '息を ととのえている。あと ' + wait + '巡 おやすみ。';
    const targets = foes(b);
    if (targets.some(lurable)) return '';
    return targets.some(e => e.intent?.mirror === 'back') ?
      '鏡の言葉は、唱えた本人に 返る。' :
      'この巡は、一人を ねらう攻撃が ない。';
  };
  R.nanori = b => {
    const n = b.ents.find(e => e.id === 'nils');
    if (!n || n.down || n.s.sleep || n.s.ice || R.nanoriBlock(b)) return null;
    b.nextNanori = b.turn + 3;
    n.t.dodge = b.turn;
    for (const e of foes(b).filter(lurable)) e.intent = { ...e.intent, t: 'nils' };
    return { by: 'nils', say: '……ぼくは、ここだ。' };
  };
  if (typeof module !== 'undefined') module.exports = C;
})(typeof window !== 'undefined' ? window : globalThis);
