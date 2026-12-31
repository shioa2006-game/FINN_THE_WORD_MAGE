/* 成長・字の濃さ・まじない・名札の返事・装備・鍛えなおし。
 * 数字は story/chapters/ch02/BATTLE.md の試算の値。形は 第一章の js/gear.js・js/battle.js に合わせる。
 * 戦いの規則の足し分（C.rules）は 描画に よらない関数で、本編の HV.battle の部品だけを使う。検査の試算も この関数で行う */
(function (root) {
  'use strict';
  const C = root.Ch2 || (typeof require !== 'undefined' && require('./ch2.js'));
  // ================= レベル =================
  C.level = {
    max: 15, need: { 11: 1330, 12: 1600, 13: 1900, 14: 2230, 15: 2600 },
    base: lv => ({ hp: 26 + 6 * (lv - 1), voice: 10 + 3 * (Math.min(lv, 10) - 1) + 2 * Math.max(0, lv - 10), breath: [3, 4, 5, 5, 6, 7, 7, 8, 8, 9, 9, 9, 10, 10, 10][lv - 1], power: 3 + Math.floor((lv - 1) * .75) }),
    slots: lv => lv >= 13 ? 3 : lv >= 11 ? 2 : 1, // 名札帳の しおり
    up: { // 上がった時に 一つ見せる うれしいこと
      10: { ink: 1, t: '魔法書の字に、起きたことの 小さな絵が ふえた。' }, 11: { slot: 2, t: '名札帳の しおりが 二枚に なった。戦いで、二人まで 呼べる。' },
      12: { talk: `
        lotta:happy|ねえ、フィンの声、ちょっと 大きくなった！
        nils:calm|……遠くまで、とどくように なった。
        fin:shy|そうかな。……じゃあ、ひそひそ話も？
        lotta:laugh|それは へたに なった！` },
      13: { slot: 3, t: '息が 十に なった。ひと息で、長い言葉が 唱えられる。しおりも 三枚に。' }, 14: { ink: 1, t: '魔法書の字に、起きたことの 小さな絵が ふえた。' },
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
  /* できごと → もとになる語。第一章の じっけん記録 三十九と、二章で ふえる十六 */
  C.ink = {
    from: {
      steam: ['ig', 'ak'], freeze: ['ig'], melt: ['ig'], sizzle: ['ak'], hotstone: ['ig'], crack: ['ak'], blaze: ['ig'], skyfire: ['ruf', 'ig'], slam: ['ruf'], sprout: ['ak'], boil: ['ig'], dreamfloat: ['som', 'ruf'], bigballoon: ['ruf', 'gran'], burstice: ['gran'], icedry: ['ak'], bloom: ['sil'], flowerhead: ['sil'], moss: ['sil'], ashes: ['sil'],
      petrify: ['tera'], stonefall: ['tera'], unstone: ['tera'], soften: ['tera'], bounce: ['ruf', 'tera'], petal: ['tera', 'sil'], regrow: ['sana', 'sil'], shatter: ['sana'], rainbow: ['lumi', 'ak'], jewel: ['lumi'], icelight: ['lumi'], dazzle: ['lumi'], born: ['vita'], forbid: ['vita'], pal: ['ami'], bigzap: ['tor'], thunderlamp: ['tor'], ground: ['tor'], vanish: ['nil'], reveal: ['nil'],
      c_fire: ['ig', 'mira'], c_ice: ['ak', 'mira'], c_light: ['lumi', 'mira'], c_sleep: ['som', 'mira'], c_heavy: ['ruf', 'mira'], c_stone: ['tera', 'mira'], c_copy: ['mira'], fade: ['mira'], real: ['mira'], futatsu: ['ami', 'mira'], itaino: ['sana', 'vel'], nenneko: ['som', 'ami'], moiikai: ['nil'], noname: [], faint: [], drawn: ['vel']
    },
    // 記録に のらない できごとも、二章からは 数える（e.ev をそのまま）。語ごとに ちがう できごとの数
    more: { ig: ['burn', 'scorch', 'bigfire', 'douse', 'icy', 'chill'], ak: ['wet', 'splash', 'slick', 'drain', 'wilt', 'soggy'], ruf: ['float', 'higher', 'rattle', 'land', 'sunk', 'heavy'], gran: ['grow', 'shrink'], som: ['sleep', 'deeper', 'silent', 'wake'], sil: ['vines', 'leafshade', 'wither', 'coldseed'], tera: ['harden', 'floppy'], sana: ['heal', 'mend', 'refresh', 'tough', 'ouch', 'brk'], vel: ['fly', 'crash', 'spin', 'stop', 'stuck'], lumi: ['shine', 'dim'], ami: ['warm', 'notyet'], tor: ['zap', 'spark', 'calmdown'], vita: ['lively', 'quiet'], nil: ['hidden', 'rattle'], mira: ['copy'] },
    clear: { nil: 2 }, deep: { som: 4, vel: 4, tor: 4, gran: 3, ami: 3, vita: 3, nil: 2 },
    bonus: [0, 1, 2], less: 1, keep: { base: 45, deep: 75 }, names: ['うすい', 'くっきり', 'こい']
  };
  C.ink.count = seen => { const o = {}; Object.keys(seen || {}).forEach(ev => { if (!seen[ev]) return; (C.ink.from[ev] || Object.keys(C.ink.more).filter(w => C.ink.more[w].includes(ev))).forEach(w => { o[w] = (o[w] || 0) + 1; }); }); return o; };
  C.ink.stage = (w, n) => n >= (C.ink.deep[w] || 5) ? 2 : n >= (C.ink.clear[w] || 3) ? 1 : 0;
  C.ink.of = seen => { const n = C.ink.count(seen), o = {}; Object.keys(n).forEach(w => { o[w] = C.ink.stage(w, n[w]); }); return o; };

  // ================= 装備・持ちもの =================
  C.gear = {
    tsurara: { slot: 'staff', name: 'つららの杖', power: 3, '+ak': 3, price: 120, open: 'step>=j3b', at: 'uncle', t: '魔法の力 +3。「アク」は さらに +3。とけない つららが、先に 一本。', look: 'ice' },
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
    toji: { name: '冬至パン', heal: 40, price: 18, open: 'step>=j3b', shop: 'hanne', bought: { set: 'help_hanne', txt: 'hanne:laugh|まいど！ ……ねえ、おなかが すいたら、名前で 呼んで。どこへでも 投げてあげるから！' }, t: 'みんなのHPを 40 回復' },
    ringo: { name: '焼きリンゴ', voice: 24, price: 20, open: 'step>=j3b', shop: 'borg', t: '声を 24 回復' },
    cookie: { name: 'しょうがクッキー', again: 1, price: 0, open: 'free', shop: 'hanne', daily: 1, t: '使った 名札の返事を、もう一度' },
    fluff: { name: '冬毛の ふわふわ', heal: 8, price: 0, t: 'HPを 8 回復。ふかふか。' },
    hoshi: { name: '星鉄', stuff: 1, t: '空から 落ちてきた 鉄。バルドルが、杖を 鍛えなおして くれる。' }
  };
  /* 鍛えなおし：一回で 力+1。二回目は 得意な言葉も+2。一本に 二回まで。星鉄 五つ＋金づちのお礼 一回 */
  C.forge = {
    per: 2, power: 1, spell: 2, cost: { hoshi: 1 }, free: 'freeforge', at: 'town', open: 'step>=j3b',
    best: { mebae: ['ruf', 'ig', 'ak'], kashi: ['sil'], hiuchi: ['ig'], kazakiri: ['vel'], inazuma: ['tor'], kage: ['nil'], tsurara: ['ak'], mizukagami: ['mira'] },
    say: { '': ['uncle:happy|よし、この杖だな！ 耳を ふさいでろ！', 'uncle:laugh|どうだ！ 先が ちっと 光ってるだろ！'], mebae: ['uncle:blank|………………。', '-|バルドルは、なにも 言わなかった。いちばん 小さな金づちで、いちばん 長い時間、たたいていた。', 'uncle:smile|……いい枝だ。'], full: ['uncle:think|こいつは もう、これ以上 打つと 鳴いちまう。'], none: ['uncle:worry|星鉄が いるんだ。空から 落ちてくる やつ。……今年は、氷の中で 見たって 話を 聞くなあ。'] },
    stat: (id, n) => { const o = { power: n ? 1 * n : 0 }; if (n >= 2) C.forge.best[id].forEach(w => { o['+' + w] = 2; }); return o; }
  };
  // 実際に戦うときの数字。第一章の G.hero と おなじ形（mods＝鍛えた回数、ink＝語の濃さ）
  C.hero = (S, base) => {
    const lv = C.level.of(S.exp), b = C.level.base(lv), g = {}, EQ = Object.assign({}, base, C.gear);
    const put = e => { if (!e) return; ['hp', 'voice', 'breath', 'power'].forEach(q => { b[q] += e[q] || 0; }); Object.keys(e).forEach(q => { if (q[0] === '+') g[q] = (g[q] || 0) + e[q]; }); if (e.regen) g.regen = (g.regen || 0) + e.regen; if (e.endure) g.endure = 1; if (e.less) g.less = e.less; };
    ['staff', 'robe', 'charm'].forEach(k => put(EQ[S.eq[k]]));
    put(C.forge.stat(S.eq.staff, S.mods && S.mods[S.eq.staff] || 0));
    const ink = S.ink || {}; Object.keys(ink).forEach(w => { const n = C.ink.bonus[ink[w]]; if (n) g['+' + w] = (g['+' + w] || 0) + n; });
    return Object.assign({ lv, gear: g, ink }, b);
  };

  // ================= 戦いの規則の 足し分 =================
  const R = C.rules = { tagCost: 2, cheer: 3, sing: ['sleep', 'wet', 'blind'] };
  const foes = b => b.ents.filter(e => e.side === 'e' && !e.gone), pals = b => b.ents.filter(e => e.side === 'a' && !e.gone);
  // 唱えるのに いる声。濃い字を ふくむ文は 一つ、水かがみの杖で ミラを ふくむ文も 一つ 少ない（いちばん少なくて 一）
  R.cost = (spell, hero) => { const n = (spell.who && spell.who.sel ? spell.who.sel.length : 0) + spell.fx.length, ws = spell.fx.concat(spell.who && spell.who.sel || []); return Math.max(1, n - (ws.some(w => (hero.ink || {})[w] === 2) ? C.ink.less : 0) - (hero.gear.less && ws.includes(hero.gear.less) ? 1 : 0)); };
  /* 名札の返事。声 二つ。手番は 使わない。一巡に 一人、一人は 一戦に 一度。戻り＝{say, hits} */
  R.canTag = (b, name) => { b.tags = b.tags || {}; return b.tags[name] ? 'once' : b.tagTurn === b.turn ? 'turn' : b.voice < R.tagCost ? 'voice' : C.noTag && C.noTag[name] ? 'none' : ''; };
  R.tag = (HV, b, name, open) => {
    const why = R.canTag(b, name); if (why) return { why }; const T = C.tags[name], q = T && T.battle, B = HV.battle, out = { hits: [], say: q ? q.bark : 'がんばれー！' };
    b.voice -= R.tagCost; b.tags[name] = 1; b.tagTurn = b.turn; const F = foes(b), focus = F.find(f => f.id === b.focus) || F[0], hurt = (e, n, w) => { out.hits.push({ id: e.id, dmg: B.strike(b, e, n, { w }), ko: e.gone === 'ko' }); };
    if (!q || !open) { out.cheer = 1; out.say = 'がんばれー！'; b.voice = Math.min(b.maxVoice, b.voice + R.cheer); return out; }
    const P = b.power;
    if (name === 'pupilB' && focus) { focus.t.stun = 1; focus.t.drowsy = 2; out.hits.push({ id: focus.id, ev: 'drowsy' }); }
    else if (name === 'johanna') F.forEach(e => hurt(e, Math.round(P * .8), 'ig'));
    else if (name === 'axel' && focus) hurt(focus, P * 2 + 4, 'tor');
    else if (name === 'mike' && focus) { focus.t.lure = 1; if (focus.intent && focus.intent.k === 'hit') { focus.intent = Object.assign({}, focus.intent, { t: 'mike' }); focus.t.blind = Math.max(1, focus.t.blind || 0); } }
    else if (name === 'hanne') pals(b).filter(p => !p.down).forEach(p => { const n = Math.min(18, p.max - p.hp); p.hp += n; out.hits.push({ id: p.id, heal: n }); });
    else if (name === 'borg') b.shield = 1;
    else if (name === 'libra') F.forEach(e => { if (e.intent && !e.intent.big && e.intent.k !== 'breath') { e.t.blind = Math.max(1, e.t.blind || 0); out.hits.push({ id: e.id, ev: 'blind' }); } });
    else if (name === 'brun') b.freeCast = 1;
    else if (name === 'maren') { const d = b.ents.find(e => e.side === 'a' && e.down); if (d) { d.down = 0; d.hp = Math.round(d.max * .4); out.hits.push({ id: d.id, heal: d.hp }); } else { const p = pals(b).sort((x, y) => x.hp / x.max - y.hp / y.max)[0], n = Math.min(18, p.max - p.hp); p.hp += n; out.hits.push({ id: p.id, heal: n }); } }
    return out;
  };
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
  R.sing = b => foes(b).map(e => { const h = []; if (e.s.sleep) { e.t.sleep = (e.t.sleep || 1) + 1; h.push('sleep'); } if (e.t.blind) { e.t.blind++; h.push('blind'); } if (e.t.bind) { e.t.bind++; h.push('bind'); } if (e.s.wet && !e.s.ice) h.push('wet'); return { id: e.id, long: h }; }).filter(h => h.long.length);
  R.nanori = b => { const n = b.ents.find(e => e.id === 'nils'); if (!n || n.down) return null; n.t.dodge = 1; foes(b).forEach(e => { if (e.intent && e.intent.k === 'hit') e.intent = Object.assign({}, e.intent, { t: 'nils' }); }); return { by: 'nils', say: '……ぼくは、ここだ。' }; };
  /* まじない。文の形は C.asCharm が 見わける。戦いでの効きめ */
  R.charm = (HV, b, id, a, z) => { const pw = b.power + (b.gear['+sana'] || 0), h = { charm: id, hits: [] };
    if (id === 'itaino') { const n = Math.min(a.max - a.hp, 8 + pw * 2); a.hp += n; h.hits.push({ id: a.id, heal: n }); if (z && n) h.hits.push({ id: z.id, dmg: HV.battle.strike(b, z, n, { w: 'vel' }) }); }
    else if (id === 'nenneko' && a) { a.s.sleep = 1; a.t.sleep = 3; a.t.drowsy = 5; h.hits.push({ id: a.id, ev: 'sleep' }); }
    else if (id === 'moiikai' && a) { a.t.might = 1; b.twice = a.id; h.hits.push({ id: a.id, ev: 'reveal' }); }
    else if (id === 'futatsu' && a && z) { b.link = { a: a.id, z: z.id, t: 3 }; h.hits.push({ id: a.id, ev: 'pal' }, { id: z.id, ev: 'pal' }); }
    return h; };
  if (typeof module !== 'undefined') module.exports = C;
})(typeof window !== 'undefined' ? window : globalThis);
