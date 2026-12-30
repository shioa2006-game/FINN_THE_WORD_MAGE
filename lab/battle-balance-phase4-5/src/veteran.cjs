/* 経験者の遊びかた A・B（Phase 4.5-D）。仕様は phase4-5d/PLAYER_MODELS.md
 *   A … 何度も遊んだ人。複合魔法・状態の変化・まわりのものを よく使う。敵の予告は 見ない。道具は 使わない。
 *   B … A と 同じ人が、予告も 見る。知識・好み・迷い・体力の気にしかたは まったく同じで、「予告から わかる痛み」を 手えらびに 足すだけ。
 * どちらも、敵の行動や つぎの巡の結果は 計算しない。使うのは
 *   1) 手ごたえの記憶：この相手・この見ための状態に、この呪文が どれだけ効いたか（下の recall）
 *   2) 画面に出ている 体力・声・状態・もっている物  3)（B だけ）頭上の予告 */
const S = require('./spells.cjs'), R = require('./round.cjs');
const frac = u => u.hp / u.max, SHOW = ['fire', 'wet', 'ice', 'up', 'heavy', 'light', 'sleep', 'stone', 'plant', 'hurt', 'shock', 'hid', 'soft', 'vine', 'burnt', 'cold'];
const SET = {
  know: .5,                                   // 基本いがいの 技を 身につけている割合
  noise: .45,                                 // 迷い・好みの ゆれ（いちばん よさそうな手の 点数に対する割合）
  taste: 8, reveal: 14, finish: 6,            // 状態の変化・すがたを あらわさせる・とどめ への好み（点）
  same: .55, last2: .85, rest: .55,           // 同じ手を つづける・一つ おいて くり返すときの 割引、声が 足りず ここまで劣る手しか ないなら 息をつく
  healAt: .4, heed: .9,                       // 体力が これを 切ったら なおす、気づく割合
  notice: .95, big: .2, spare: .45, early: .65, pal: .5, // B だけ：予告に 気づく割合、大技とみる痛み（最大HPに対して）、受けたあと これだけ のこるなら 攻める、ためている間に なおす体力、仲間への大技も 止めようとする割合
};

/* 手持ちの技。人によって 得意な組み合わせが ちがう：基本の技は だれでも、のこりは know の確率で 身についている（一戦のはじめに 一度だけ きめる）。
 * A と B は 同じ種から きめるので、「同じ人が 予告を見るか 見ないか」の くらべに なる。 */
const CORE = ['ig', 'ak', 'tor', 'ig,ig', 'ak,tor', 'ak,non,ig', 'non,sana', 'ruf,non,ruf', 'ruf', 'lumi', 'non,gran', 'non,nil', 'non,lumi', '@ig,ak', '@gran,vel', '@ig,vel', '@vel'];
const EVERY = [...new Set(S.T1.concat(S.T2, S.T3, S.PAL).map(fx => fx.join()).concat(S.ENV.map(([fx]) => '@' + fx.join())))].sort();
const learn = (rng, know) => new Set(EVERY.filter(k => { const r = rng(); return CORE.includes(k) || r < know; }));

/* 手ごたえの記憶。相手を「元気で、まだ何にも なれていない」状態に もどした写しに 呪文だけを かけて、痛み・止まるか・弱るか を おぼえる。
 * 仲間の追い打ちの ぶん（凍った相手への ハンマー など）も、見て知っているものとして ふくめる。
 * 敵の番は 進めない。いまの予告・のこり体力・なれ・声は 入れない（だから、この戦いの先の結果は わからない）。 */
// 手帳は 仕事（一つの条件）ごとに 新しくする（forget）。前の仕事の記憶が のこると、仕事の割りふりしだいで 数字が ゆれるため。
const books = new WeakMap(), forget = HV => books.delete(HV), PROBE = { hit: { k: 'hit', n: 10, t: 'fin' }, reach: { k: 'hit', n: 10, t: 'fin', reach: 1 }, breath: { k: 'breath', n: 10 } };
const seen = e => e.kind + e.size + SHOW.map(k => (e.s[k] ? k + e.s[k] : '')).join('') + (e.side === 'o' ? '/' + (e.uses || 0) : '') + (e.m && e.m.phase2 ? '*' : '');
function recall(f, a) {
  const { HV, b } = f, B = HV.battle; let book = books.get(HV); if (!book) books.set(HV, (book = new Map()));
  const foes = B.foes(b), nm = id => { const i = foes.findIndex(u => u.id === id); if (i >= 0) return '#' + i; const e = B.get(b, id); return e ? e.side === 'a' ? e.id : seen(e) : id; };
  const key = [f.spec.S.lv || b.lv, b.power, JSON.stringify(b.gear), foes.map(u => seen(u) + ':' + u.max).join('|'), B.party(b).map(u => u.id[0] + (u.s.wet ? 'w' : '') + u.size).join(''), a.sp.who.id ? nm(a.sp.who.id) : '*' + a.sp.who.sel.join(), a.sp.fx.join(), a.sp.to ? nm(a.sp.to) : ''].join('~');
  const got = book.get(key); if (got) return got;
  const fresh = () => { const c = R.clone(f), q = c.b; q.voice = q.maxVoice = 99; q.eaten = {}; q.lastKey = ''; q.again = 0; q.turn = 2; q.opt.look = 0; q.stance = 'fight'; B.foes(q).forEach(u => { u.hp = u.max; u.t = {}; if (u.s.fire) u.t.fire = 2; if (u.s.up) u.t.up = 2; if (u.s.ice) u.t.ice = 1; if (u.s.sleep) u.t.sleep = 2; u.intent = null; }); return c; };
  const pals = c => ['lotta', 'nils'].forEach(k => { if (B.get(c.b, k) && B.foes(c.b).length) { B.friendAct(c.b, k, B.autoFriend(c.b, k)); } });
  const c0 = fresh(), c = fresh(), before = foes.map(u => { const q = B.get(c.b, u.id); return { hp: q.hp, atk: B.atkOf(q, 100), hid: q.s.hid }; }); pals(c0); R.finAct(c, a);
  const m = { foe: foes.map((u, i) => { const q = B.get(c.b, u.id), r = { stop: {} }; Object.keys(PROBE).forEach(k => { q.intent = PROBE[k]; r.stop[k] = q.gone ? 'gone' : B.blocked(c.b, q) || (k === 'breath' && u.d.stormBody && !q.s.shock ? 'law' : ''); }); q.intent = null; r.weak = q.gone ? 0 : B.atkOf(q, 100) / before[i].atk; r.show = before[i].hid && !q.s.hid ? 1 : 0; r.calm = q.gone === 'calm' || q.gone === 'flee' ? 1 : 0; return r; }) };
  pals(c); m.foe.forEach((r, i) => { const q = B.get(c.b, foes[i].id), z = B.get(c0.b, foes[i].id); r.dmg = Math.max(0, z.hp - q.hp); if (q.gone === 'calm' || q.gone === 'flee') r.calm = 1; }); m.calm = m.foe.some(r => r.calm); m.own = B.party(f.b).reduce((s, u) => s + Math.max(0, B.get(c0.b, u.id).hp - B.get(c.b, u.id).hp), 0);
  book.set(key, m); return m;
}
const gumbel = rng => -Math.log(-Math.log(Math.max(1e-9, rng())));
const kindOf = it => (it.k === 'breath' ? 'breath' : it.k === 'hit' ? (it.reach ? 'reach' : 'hit') : '');
const FEED = { tor: 8, som: 8, lumi: 8, sil: 8, gran: -8, sana: -8, tera: -8, vita: -8 }; // リブラに 食べさせて よい言葉・よくない言葉

function veteran(name, o) {
  const T = Object.assign({}, SET, o.set);
  return Object.assign((f, rng, mem) => {
    const { HV, b } = f, B = HV.battle, foes = B.foes(b), P = B.party(b), fin = B.get(b, 'fin'), know = w => f.words.includes(w) && !b.eaten[w], can = sp => !B.check(b, sp), self = fx => ({ who: { id: 'fin' }, fx });
    const cast = sp => { mem.k2 = mem.k1; mem.k1 = sp.fx.join() + (sp.to ? '>' : ''); return { k: 'cast', sp }; }, does = a => (a.k === 'cast' ? cast(a.sp) : a);
    if (!mem.arts) mem.arts = learn(rng, T.know);

    // ---- B だけ：頭上の予告を 読む。me … フィンに 来る痛みの合計（画面の数字）、big … 大技か、soon … ためている相手が いる ----
    let read = null; if (o.read && rng.chance(T.notice)) {
      read = foes.map(u => { const it = u.intent || {}, w = B.blocked(b, u), n = w || !kindOf(it) ? 0 : R.told(B, u); return { n, k: kindOf(it), me: n && (it.k === 'breath' || it.t === 'fin'), pal: it.k === 'hit' && it.t !== 'fin' && B.get(b, it.t), charge: it.k === 'charge' && !w, eat: it.k === 'eat' && u.d.boss && !u.m.phase2 }; });
      read.me = read.reduce((s, r) => s + (r.me ? r.n : 0), 0); read.big = read.me >= fin.max * T.big || read.me >= fin.hp; read.soon = read.some(r => r.charge); read.eat = read.some(r => r.eat);
      read.pal = !read.big && read.some(r => r.pal && r.n >= r.pal.hp * .5);
    }
    // その手の あとに のこる「フィンに来る痛み」。記憶（止まるか・弱るか）と 画面の「なれている」だけで 見つもる
    const left = (m, who) => read.reduce((s, r, i) => { if (!r.n || !(who === 'pal' ? r.pal : r.me)) return s; const q = m.foe[i], w = q.stop[r.k]; return s + (w && (w === 'gone' || w === 'law' || !B.firm(foes[i], w)) ? 0 : r.n * Math.min(1, q.weak)); }, 0);

    // ---- 共通：手えらび。記憶の手ごたえ ＋ 好み ＋ 迷い ----
    const rate = () => {
      const full = Object.assign({}, b, { voice: b.maxVoice }), sc = [];
      for (const a of S.list(HV, full, f.words, 3)) {
        const sp = a.sp, key = sp.fx.join() + (sp.to ? '>' : ''), on = sp.who.id && B.get(b, sp.who.id), pal = on && on.side === 'a';
        if (!mem.arts.has((on && on.side === 'o' ? '@' : '') + sp.fx.join()) || (pal && sp.fx.includes('sana')) || (!o.calm && sp.fx.includes('ami') && !pal)) continue;
        const m = recall(f, a); if (m.calm && !o.calm) continue; let v = -m.own * .8;
        m.foe.forEach((r, i) => { const u = foes[i], w = r.stop.reach || r.stop.hit; v += Math.min(r.dmg, u.hp) + (r.dmg >= u.hp ? T.finish : 0) + (w && w !== 'gone' && !B.firm(u, w) ? T.taste * (read && read.soon ? -1 : 1) : 0) + (r.weak < 1 ? T.taste * (1 - r.weak) * 1.5 : 0) + (r.show ? T.reveal : 0); }); // B は、ためている あいだは 止める手を とっておく
        if (b.opt.stale && sp.fx.join() === b.lastKey) v *= T.same; else if (key === mem.k2) v *= T.last2; // 同じ手は 弱くなると知っている。つづけて使うのも あきる
        if (read && read.eat) v += FEED[sp.fx[sp.fx.length - 1]] || 0;
        sc.push({ a, v, m });
      }
      const temp = Math.max(1, ...sc.map(s => s.v)) * T.noise; sc.forEach(s => { s.v += gumbel(rng) * temp; }); return sc.sort((p, q) => q.v - p.v);
    };
    const heal = Math.min(fin.max - fin.hp, 8 + b.power * 2), sana = know('sana') && can(self(['sana']));
    let sc = null;

    // ---- B だけ：大技が 来る巡 ----　1) 止める手が あれば その中から 好みで えらぶ  2) なければ、受けても 余裕なら 攻める。きびしければ 弱める・まもる・なおす のうち、いちばん 体力が のこるもの
    if (read && (read.big || (read.pal && rng.chance(T.pal)))) {
      const who = read.big ? 'me' : 'pal', all = read.big ? read.me : read.reduce((s, r) => s + (r.pal ? r.n : 0), 0); sc = rate(); const L = sc.filter(s => can(s.a.sp)).map(s => Object.assign(s, { left: left(s.m, who) })), stop = L.find(s => s.left <= all * .1);
      if (stop) return cast(stop.a.sp);
      if (o.items && f.items.kona && foes.every((u, i) => !read[i].n || (read[i].k !== 'breath' && !B.firm(u, 'blind')))) return { k: 'item', i: 'kona' };
      if (read.big && fin.hp - all < fin.max * T.spare) {
        const C = L.filter(s => s.left < all * .8).slice(0, 3).map(s => ({ a: s.a, rest: fin.hp - s.left })); C.push({ a: { k: 'breath' }, rest: fin.hp - all * (b.rested === b.turn - 1 ? 1 : B.TUNE.brace) }); if (sana) C.push({ a: { k: 'cast', sp: self(['sana']) }, rest: fin.hp + heal - all });
        if (know('tera') && can(self(['tera']))) C.push({ a: { k: 'cast', sp: self(['tera']) }, rest: fin.hp - all * .45 }); if (o.items && f.items.pan) C.push({ a: { k: 'item', i: 'pan' }, rest: fin.hp + Math.min(18, fin.max - fin.hp) - all });
        return does(C.sort((p, q) => q.rest - p.rest)[0].a);
      }
    }
    // ---- 共通：体力を見て なおす（画面の体力バー）。相手が ためている あいだに 早めに なおすのは B だけ ----
    const low = frac(fin) < T.healAt, early = read && read.soon && frac(fin) < T.early;
    if ((low && rng.chance(T.heed)) || (early && rng.chance(T.heed))) { if (o.items && f.items.pan && (!sana || P.filter(u => frac(u) < .5).length > 1)) return { k: 'item', i: 'pan' }; if (sana) return cast(self(['sana'])); if (low) return { k: 'breath' }; }
    const pal = P.find(u => u.id !== 'fin' && frac(u) < .3); if (pal && rng.chance(.5) && know('sana') && can({ who: { id: pal.id }, fx: ['sana'] })) return cast({ who: { id: pal.id }, fx: ['sana'] });
    // ---- 共通：攻める。声が 足りなければ 息をつく ----
    sc = sc || rate(); const best = sc[0], now = sc.find(s => can(s.a.sp));
    if (!now || (now !== best && now.v < best.v * T.rest)) return o.items && f.items.drop && b.voice < b.maxVoice * .35 ? { k: 'item', i: 'drop' } : { k: 'breath' };
    return cast(now.a.sp);
  }, { label: name, random: true, set: T, seed: 'V' });
}
const list = {
  VA: veteran('経験者A（予告を見ない）', {}), VB: veteran('経験者B（予告を見る）', { read: 1 }),
  'VA-i': veteran('経験者A＋道具', { items: 1 }), 'VB-i': veteran('経験者B＋道具', { read: 1, items: 1 }),
};
module.exports = { list, veteran, recall, forget, SET };
