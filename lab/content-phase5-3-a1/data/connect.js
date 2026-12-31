/* つなぎ口。二章の決まりを「世界の窓口 w」と 本編の法則 HV.laws だけで うごかす、描画に よらない関数。
 *   C.cast(HV, w, spell) … 名ざし・遠よび・ミラ・持ち主へのヴェルを ふくむ 文を 一つ 唱え、できごと c を返す
 *   C.marks(w, c)        … c のあとに 立てる印と 台詞。[{set, txt}]
 *   C.build(HV, port)    … HV.chapters.provide(2, …) に わたす八つの表（PH places scenes sides access steps talks fightCfg）
 * tools/walk.cjs は、これを使って 26場面を 最後まで 通す。 */
(function (root) {
  'use strict';
  const C = root.Ch2 || (typeof require !== 'undefined' && require('./ch2.js'));
  const isMira = t => t.w === 'mira';
  // 写せる字。lab/magic-phase5-2-b/mira.js の options と おなじ。ニルスの札には いつも「ニル」が ある（SIDE.md s4）。名札で 呼んだ人だけは「名前」も（鏡にだけ とどく）
  C.letters = (HV, e, named) => { if (!e || e.gone) return []; const l = e.s.hid ? ['nil'] : HV.laws.wordsOf(e).filter(k => k !== 'vita' && k !== 'mira' && !(e.lost || []).includes(k)); if (e.id === 'nils' && !l.includes('nil')) l.push('nil'); return named ? l.concat('name') : l; };
  C.LASTS = 45; // 写した字の のこる秒数（濃い字は 75）
  C.copyTo = (HV, src, e, letter) => {
    const L = HV.laws, s = e.s; if (e === src) return 'already'; if (C.ghost(e)) return 'already'; if (e.copies && e.copies[letter]) return 'renew';
    if (e.d.want) return e.d.want === letter ? 'copy' : 'already'; // うすれた本。字が もどるだけで、本は ぬれたり かくれたり しない
    if (e.d.kind === 'greatmirror' && letter === 'nil') return 'blackout';
    if (e.d.house && letter === 'ig') { s.burnt = 1; return 'singe'; } if (L.has(e, letter)) return 'already';
    // もとが 氷なら、アクの写しは 氷として 写る（5.2-B の写しに足す ただ一つの きまり）
    if (letter === 'gran') e.size = Math.max(e.size, 2); else if (letter === 'ak' && src.s.ice) s.ice = s.wet = 1; else s[L.TAG[letter]] = 1;
    (e.copies = e.copies || {})[letter] = 1; return 'copy';
  };
  // 読みものを ひらく。{ t 本文（\n で 改行）, art, charm 読むと おぼえる まじない, set 立てる印 }
  C.readOf = (w, id) => { const r = C.reads[id]; if (!r) return null; const q = Array.isArray(r) ? { t: r.find(([x]) => C.when(w, x))[1] } : r; return Object.assign({ set: 'read_' + id }, q); };
  // その人が いま いる場所（行ける所だけ）。名札帳の「どこに いる」と、しるべに つかう
  C.where = (w, id) => Object.keys(C.places).filter(p => C.openNow(w, p) && ((C.places[p].keep || []).includes(id) || C.entsOf(w, p).some(e => e.id === id)));
  // 「どれを」に ならぶ かごの中
  C.bagged = w => Object.keys(C.lost).filter(i => w.F('took') && !w.F('back_' + i) && !(i === 'lostspoon' && w.F('spoon_kept')));
  // 「どれを」に ならぶ 名前。持っている名札、かりの名札（子ネコ）、その場面だけの 名前（お客の間）
  C.callable = w => { const p = C.part(w.step), l = C.TAGS.filter(w.has).map(k => ({ name: k, label: C.tags[k].label })); if (w.F('q_kittens') && !w.F('q_kittens2')) C.sides.kittens.names(w).forEach(q => { if (!w.has(q.name)) l.push(q); }); Object.keys(C.names).forEach(k => { const q = C.names[k]; if (q.only && p && q.only.includes(p.id)) l.push({ name: k, label: q.label }); }); return l; };
  // 名札で呼ばれた人。そばに いれば本人、かくれていれば その場所のもの、どこにも いなければ null（とおい返事）
  C.callee = (HV, w, name) => {
    if (name === 'kittenX') name = 'kitten2'; // ロッタの 聞きまちがい。返事をするのは「コイシ」
    const near = w.ents.filter(e => !e.gone && (e.id === name || e.d.inside === name || name === 'hidekids' && /^hk[1-6]$/.test(e.id))); const hide = C.sides.kittens.hide[name]; if (hide && w.F('q_kittens')) { const e = w.g(hide); if (e) near.push(e); }
    return near.map(e => { if (e.id === name || name === 'hidekids') return e; if (!e.calledAs) { const d = HV.things[name] || HV.things.kitten, p = e.calledAs = HV.laws.make(HV.thing(d === HV.things.kitten ? 'kitten' : name, name, e.x, e.y), name); p.in = e; } return e.calledAs; });
  };
  C.cast = (HV, w, sp) => {
    const L = HV.laws, words = HV.lang.read(typeof sp.fx === 'string' ? sp.fx.split(' ') : sp.fx).list, last = words[words.length - 1] || {}, who = sp.who || {}, c = { kind: 'cast', R: [], who, to: sp.to || null, letter: sp.letter, words, place: w.place };
    const put = (e, ev, tok) => c.R.push({ e, ev, tok, to: sp.to });
    if (who.place || who.map || who.gap) { // 地図の絵
      const k = words.map(t => (t.neg ? '-' : '') + t.w).join('+'); if (who.place) { words.forEach(t => { c.far = C.farHit(w, who.place, t); }); if (c.far === 'far:ok') c.ok = 1; } if (who.map) c.ok = C.mapArt[who.map].ok.includes(k); return c;
    }
    const Y = who.bag ? [L.make(HV.thing(who.bag, who.bag, 0, 0), who.bag)] : null; // かごの中の 落としもの。その場に 出して、言葉を かける
    let T; if (Y) T = Y; else if (who.name) { if (C.names[who.name]) { c.named = 1; return c; } T = C.callee(HV, w, who.name); if (!T.length) { c.faint = w.has(who.name); put({ id: who.name, d: HV.things[who.name] || {}, s: {} }, c.faint ? 'faint' : 'noname', last); return c; } } else T = L.targets(w.ents.filter(e => !e.gone), who.sel ? { sel: who.sel } : { id: who.id });
    const Z = !sp.to || sp.to.name || sp.to.place ? [] : L.targets(w.ents.filter(e => !e.gone), sp.to.sel ? { sel: sp.to.sel } : { id: sp.to.id });
    words.forEach(tok => T.forEach(e => {
      if (e.gone) return;
      if (isMira(tok)) {
        if (tok.neg) { if (C.ghost(e)) { e.s.mira = 0; e.s.real = 1; put(e, 'real', tok); } else if (e.copies) { Object.keys(e.copies).forEach(k => { if (k !== 'gran') e.s[L.TAG[k]] = 0; }); e.copies = null; put(e, 'clear', tok); } else put(e, 'already', tok); return; }
        if (!C.letters(HV, e, !!who.name).includes(sp.letter)) { put(e, 'nocopy', tok); return; }
        if (sp.to && sp.to.place) { c.far = C.farHit(w, sp.to.place, { w: sp.letter }, 1); if (c.far === 'far:ok') { c.ok = 1; c.who = Object.assign({ place: sp.to.place }, who); } put(e, 'copy', tok); return; }
        Z.filter(z => z !== e).forEach(z => { if (sp.letter === 'name') { put(z, z.id === 'greatmirror' ? 'copy' : 'nocopy', tok); return; } const ev = C.copyTo(HV, e, z, sp.letter); put(z, ev, tok); }); return;
      }
      if (tok.w === 'vel' && !tok.neg && sp.to && sp.to.name) { // 「どこへ」に 名札
        const own = C.lost[e.id] ? C.lost[e.id].owner : C.vials[e.id] ? C.vials[e.id].to : null; put(e, own && own === sp.to.name || e.id === 'korobi' && sp.to.name === 'pupilA' ? 'drawn' : 'undrawn', tok); return;
      }
      const z = Z[0], sv = C.special(e, tok, { to: z }); let ev = sv || L.apply(e, tok, z ? { dest: z.id } : {});
      if (!sv && tok.w === 'vel' && !tok.neg && z && !['stuck', 'already', 'nowhere'].includes(ev)) { if (C.places[w.place].ice) ev = 'glide'; e.x = z.x - 70; e.y = z.y + 20; }
      put(e, ev, tok);
    }));
    return c;
  };
  C.marks = (w, c) => {
    const o = [], add = (set, txt) => { if (!w.F(set)) o.push({ set, txt: txt || '' }); }; if (c.kind !== 'cast') return o; const hit = (id, ev) => c.R.some(r => r.e.id === id && (!ev || r.ev === ev));
    if (c.ok && c.who.place) add('far_' + c.who.place); if (c.who.name === 'lamper' && c.R.some(r => r.ev !== 'noname')) add('far_town'); if (c.ok && c.who.map === 'compass') add('lake');
    if (c.letter === 'name' && c.who.name === 'nils' && hit('greatmirror', 'copy')) add('mirror3');
    Object.keys(C.vials).forEach(k => { if (hit(k, 'drawn')) add(C.vials[k].flag, C.vials[k].after); }); Object.keys(C.lost).forEach(k => { if (hit(k, 'drawn')) add('own_' + k); });
    Object.keys(C.mirages).forEach(k => { if (hit(k, 'real')) add(C.mirages[k].flag || k, C.mirages[k].txt + '\n' + C.mirages[k].give); }); if (hit('oldmirror', 'real')) add('staff_real');
    for (let i = 1; i <= 5; i++) { const r = c.R.find(q => q.e.id === 'heap' + i); if (r && (r.e.gone || C.heaps.clear(r.e))) add('dug' + i, C.heaps.txt + '\n@coin ' + C.heaps.coin); }
    Object.keys(C.sides).forEach(k => { if (w.F('q_' + k)) (C.sides[k].on || []).forEach(q => { if (q.when(w, c)) add(q.set, q.txt); }); });
    const id = C.asCharm(c.words); if (id && !w.F('charm_' + id) && c.R.length) add('charm_' + id); return o;
  };
  // たのまれなくても はじまる 寄り道（auto）。場所へ 入った時と、進行が かわった時に 見る
  C.autoSides = w => Object.keys(C.sides).filter(k => C.sides[k].auto && !w.F('q_' + k) && C.when(w, C.sides[k].open));
  /* 話しかけた時に おこること。上から順に、はじめに合った 一つ。{ kind, txt, set, tag, side } を返す
   *   場面の会話 → 落としものを返す → 寄り道の 途中・さいご → 名札を 書いてもらう → 寄り道の たのみ → いつもの会話 */
  C.talkPlan = (w, id) => {
    const p = C.part(w.step), here = p && (p.at || C.scenes.find(s => s.id === p.scene).at) === w.place, c = { kind: 'talk', who: id, R: [], words: [], to: null, place: w.place }, q = here && p.talks && p.talks[id];
    if (q && !w.F(q.set)) return { kind: 'scene', txt: q.txt, set: q.set };
    const give = Object.keys(C.lost).find(k => C.canGive(w, k, id)); if (give) return { kind: 'back', txt: C.lost[give].back || '', set: 'back_' + give, lost: give };
    for (const k of Object.keys(C.sides)) { const s = C.sides[k]; if (!w.F('q_' + k) || w.F('q_' + k + '2')) continue; const on = (s.on || []).find(o => o.when(w, c)); if (on) return { kind: 'sideOn', side: k, txt: on.txt, set: on.set }; if (s.done && s.done(w, c)) return { kind: 'sideEnd', side: k, txt: s.end, set: 'q_' + k + '2', exp: s.exp }; }
    const t = C.tags[id]; if (t && !w.has(id)) { if (t.ask && !/^side:/.test(t.askBy || '') && C.order(w.step) >= C.order(t.from)) return { kind: 'tag', txt: t.ask, tag: id }; }
    const s = Object.keys(C.sides).find(k => C.sides[k].who === id && !w.F('q_' + k) && C.when(w, C.sides[k].open)); if (s) return { kind: 'sideAsk', side: s, txt: C.sides[s].ask, set: 'q_' + s };
    if (t && t.refuse && !w.has(id) && !w.F('refused_' + id)) return { kind: 'refuse', txt: t.refuse, set: 'refused_' + id };
    const g = (C.talk[id] || []).find(([x]) => C.when(w, x)); return g ? { kind: 'talk', txt: g[1][w.n('t_' + id) % g[1].length].replace('{kindw}', C.kindWord(w)) } : null;
  };
  /* 本編の章の表へ。port は 5.3-B が 用意する： world() 窓口w ／ run(行の配列) 台本（既存の ST.play に、追加の命令を足したもの） ／ ask(key) ／ coach(お手本) ／ sides・access（第一章の js/sides.js・js/places.js の HV.access と おなじ関数の組） */
  C.build = (HV, port) => {
    const say = txt => port.run(C.flow(typeof txt === 'function' ? txt(port.world()) : txt, port.world())), val = (x, w) => typeof x === 'function' ? x(w) : x;
    const steps = C.scenes.flatMap(s => s.parts.map(p => ({ id: p.id, ph: s.ph, get at() { return p.any && (!p.intro || port.world().F('in_' + p.id)) ? undefined : p.at || s.at; }, scene: s.id, title: s.title, goal: () => val(p.goal, port.world()) || '', go: p.go, hints: () => val(p.hints, port.world()) || [], coach: p.coach ? () => port.coach(p.coach) : undefined, intro: p.intro ? () => say(p.intro) : undefined, fight: p.fight, ask: p.ask, stay: p.stay ? () => 1 : undefined, reset: p.reset,
      skip: p.skip ? () => p.skip(port.world()) : undefined, test: (R, sp, c) => !!p.test && !!p.test(port.world(), c), near: (R, sp, c) => p.near ? p.near(port.world(), c) : null, outro: p.outro ? () => say(p.outro) : undefined })));
    const art = root.ObjectArt && root.ObjectArt.tower; // 絵の 番号（いすの向き・雪だるまの顔など）は、作画の側が 知っている
    const places = {}, scenes = {}; Object.keys(C.places).forEach(id => { const p = C.places[id], old = HV.places[id] || {}, at = p.tower ? C.towerMap(p.tower) : p.door ? HV.places[p.door] : null; // 戸口から入る所（家）は、地図では 戸口の場所と おなじ
     
      places[id] = { map: p.map || old.map || at.map, landmark: p.landmark || old.landmark || at.landmark, open: () => C.openNow(port.world(), id), time: () => val(p.time, port.world()) || 'day', points: p.points, ents: () => HV.party3(...p.party).concat(old.ents && p.winter ? old.ents().filter(e => e && (p.keep || []).includes(e.id)) : [], C.entsOf(port.world(), id).map(e => HV.thing(e.kind, e.id, e.x, e.y, Object.assign({}, e.o, art ? { seed: art.seedOf(e.kind, e.id, e.o) } : {})))) }; scenes[id] = Object.assign({}, HV.scenes && HV.scenes[id], p.name ? { name: p.name } : {}); });
    const TALK = {}; Object.keys(C.talk).forEach(k => { TALK[k] = () => { const w = port.world(), q = C.talk[k].find(([x]) => C.when(w, x)); return q ? q[1].map(t => t.replace('{kindw}', C.kindWord(w))) : []; }; });
    return { PH: C.PH, places, scenes, sides: port.sides, access: port.access, steps, talks: { TALK, PALTALK: port.palTalk || {} }, fightCfg: id => C.fights[id] || { env: ['stone'] } };
  };
  // 塔は 絵地図では 一か所（札と絵の位置は Astra の WinterMaps.places と おなじ）。層は 断面図の窓で えらぶ
  C.towerMap = n => ({ map: [513, 147], landmark: [455, 48, 36, 60], floor: n });
  if (typeof module !== 'undefined') module.exports = C;
})(typeof window !== 'undefined' ? window : globalThis);
