/* つなぎ口。二章の決まりを「世界の窓口 w」と 本編の法則 HV.laws だけで うごかす、描画に よらない関数。
 *   C.cast(HV, w, spell) … 名ざし・ミラ・持ち主へのヴェルを ふくむ 文を 一つ 唱え、できごと c を返す
 *   C.marks(w, c)        … c のあとに 立てる印と 台詞。[{set, txt}]
 *   C.build(HV, port)    … HV.chapters.provide(2, …) に わたす八つの表（PH places scenes sides access steps talks fightCfg）
 */
(function (root) {
  'use strict';
  const C = root.Ch2 || (typeof require !== 'undefined' && require('./ch2.js'));
  const isMira = t => t.w === 'mira';
  // 写せる字。lab/magic-phase5-2-b/mira.js の options と おなじ。ニルスの札には いつも「ニル」が ある（SIDE.md s4）。名札で 呼んだ人だけは「名前」も（鏡にだけ とどく）
  C.letters = (HV, e, named) => { if (!e || e.gone) return []; const l = e.s.hid ? ['nil'] : HV.laws.wordsOf(e).filter(k => k !== 'vita' && k !== 'mira' && !(e.lost || []).includes(k)); if (e.id === 'nils' && !l.includes('nil')) l.push('nil'); return named ? l.concat('name') : l; };
  C.LASTS = 45; // 写した字の のこる秒数（濃い字は 75）
  /* 写し。e.copies[字] = { until 消える時刻, was: { 状態の名: { from もとの値, to 写した値 } }, from・up もとの大きさと ふえた分, dry もとは 氷で なかった, by 先に おきた反応 }。のこっている間は e.s.mira も 立つ。
   * 考えかたは lab/magic-phase5-2-b/mira.js と おなじ。写しが 書いた値が そのまま のこっている所だけを もどすので、もとからの 性質も、あとから かけた言葉も 消えない。
   * 5.2-B に 足した きまりは 四つ：もとが 氷なら 氷として 写る／大きさは ふえた分だけ もどす／おなじ言葉を あとから かければ その字は 本物に なる／解いたあとの すがた（then）は 消えない */
  const MEETS = { ig: ['ice', 'wet', 'sleep', 'cold'], ak: ['fire', 'sleep', 'cold'], ruf: ['heavy'], sil: ['fire', 'ice'], som: ['fire', 'shock'], tera: ['up', 'sleep', 'soft'], tor: ['stone', 'sleep'], lumi: ['dim'] }; // 写す前に、第一章の法則で 反応する相手
  const each = (e, f) => { if (!e.copies) return; Object.keys(e.copies).forEach(k => f(e.copies[k], k)); if (!Object.keys(e.copies).length) { e.copies = null; delete e.s.mira; } };
  C.copyTo = (HV, src, e, letter, now, lasts) => {
    const L = HV.laws, s = e.s, until = (now || 0) + (lasts || C.LASTS); if (e === src || C.ghost(e)) return 'already';
    if (e.copies && e.copies[letter]) { e.copies[letter].until = Math.max(e.copies[letter].until, until); return 'renew'; }
    if (e.d.want) return e.d.want === letter ? 'copy' : 'already'; // うすれた本。字が もどるだけで、本は ぬれたり かくれたり しない
    if (e.d.kind === 'greatmirror' && letter === 'nil') return 'blackout';
    if(e.kind==='starPaper'&&letter==='ig'){s.burnt=1;return 'scorched';} if (e.d.house && letter === 'ig') { s.burnt = 1; return 'singe'; } if ((e.lost || []).includes(letter)) return 'nocopy'; if (L.has(e, letter)) return 'already';
    const f0 = Object.assign({}, s), n0 = e.size, tag = L.TAG[letter], ice = letter === 'ak' && src.s.ice, p = { until, was: {} };
    if (letter === 'gran') { e.size = 2; p.from = n0; p.up = 2 - n0; } else {
      if ((MEETS[letter] || []).some(k => s[k])) { // 火と水のように 先に 反応するなら、第一章の結果。字が のこらなければ、写しも のこらない
        p.by = L.apply(e, { w: letter, neg: false }); C.syncCopies(HV, e); if (!L.has(e, letter)) return p.by;
        Object.keys(s).forEach(k => { if (s[k] > (f0[k] || 0)) s[k] = f0[k] || 0; }); e.size = n0; // 写るのは 字 一つ。燃えひろがりや のびた分までは 写らない
      }
      s[tag] = 1; p.was[tag] = { from: f0[tag] || 0, to: 1 }; if (ice) { s.ice = 1; p.was.ice = { from: f0.ice || 0, to: 1 }; } p.dry = !f0.ice;
    }
    (e.copies = e.copies || {})[letter] = p; s.mira = 1; return 'copy';
  };
  // 写しだけを 消す。now を わたせば、時間の きた字だけ。消えた字を 返す
  C.uncopy = (HV, e, now) => {
    const out = []; each(e, (p, k) => {
      if (now !== undefined && now < p.until) return; if (k === 'gran') e.size -= p.up; else Object.keys(p.was).forEach(f => { e.s[f] = p.was[f].from; });
      if (k === 'ak' && p.dry && !e.s.wet) e.s.ice = 0; /* 写した水が こおった氷は、水ごと 消える */ delete e.copies[k]; out.push(k);
    }); return out;
  };
  /* ほかの言葉が かかった あとに かならず 見なおす。値の かわった所は、もう 写しでは ない。
   * m は、写しが なかったら その言葉で どうなったか（alone）。写しが なくても ついた 性質や 大きさは、本物に なる（写した水の うえから 水を かけた、など） */
  C.syncCopies = (HV, e, m) => each(e, (p, k) => {
    if (k === 'gran') { if (!HV.laws.has(e, 'gran')) { e.size = Math.min(e.size, m ? m.size0 : p.from); delete e.copies[k]; } else if (m && (p.up = e.size - m.size) <= 0) delete e.copies[k]; return; }
    if (k === 'sil' && m && m.tok.w === 'sil' && m.tok.neg && e.s.burnt && !m.f0.burnt) p.was.burnt = { from: 0, to: e.s.burnt }; // 写した草の 枯れ色は、草ごと 消える
    Object.keys(p.was).forEach(f => { if (e.s[f] !== p.was[f].to || m && m.own.includes(f)) delete p.was[f]; }); if (!Object.keys(p.was).length) delete e.copies[k];
  });
  // 写しが 一つも なかったとしたら（べつの物として 返す）
  C.bare = (HV, e) => { const z = Object.assign({}, e, { s: Object.assign({}, e.s), lost: (e.lost || []).slice(), copies: e.copies ? JSON.parse(JSON.stringify(e.copies)) : null }); C.uncopy(HV, z); return z; };
  const alone = (HV, e, tok) => { if (!e.copies) return null; const z = C.bare(HV, e), f0 = Object.assign({}, z.s), size0 = z.size; C.special(z, tok, {}) || HV.laws.apply(z, tok, {}); return { tok, f0, own: Object.keys(z.s).filter(f => z.s[f] && !f0[f]), size0, size: z.size }; };
  // 解いたあとの すがた（places の then）に なった所は、写しでは なく その物の ものに する
  C.settle = (HV, w) => w.ents.forEach(e => { if (!e.copies || !C.places[w.place]) return; const q = C.places[w.place].ents.find(d => d[1] === e.id && C.when(w, (d[4] || {}).if)), st = Object.assign({}, ...((q && q[4] || {}).then || []).filter(([x]) => C.when(w, x)).map(x => x[1].st)); each(e, (p, k) => { Object.keys(p.was).forEach(f => { if (st[f]) delete p.was[f]; }); if (k !== 'gran' && !Object.keys(p.was).length) delete e.copies[k]; }); });
  // 舞台の時計が すすむたびに よぶ。うすれて 消えた字を [{ e, ev:'fade', letters }] で 返す
  C.fade = (HV, w) => { C.settle(HV, w); return w.ents.map(e => ({ e, ev: 'fade', letters: C.uncopy(HV, e, w.now || 0) })).filter(q => q.letters.length); };
  // 写しを はずした すがたで fn を する（場所の物の 保存）。すんだら 写しを もどす
  C.withoutCopies = (HV, ents, fn) => { const l = ents.filter(e => e.copies).map(e => [e, e.s, e.size, e.copies]); l.forEach(([e]) => { const z = C.bare(HV, e); e.s = z.s; e.size = z.size; e.copies = null; }); try { return fn(); } finally { l.forEach(([e, s, n, c]) => { e.s = s; e.size = n; e.copies = c; }); } };
  // 読みものを ひらく。{ t 本文（\n で 改行）, art, set 立てる印 }
  C.readOf = (w, id) => { const r = C.reads[id]; if (!r) return null; const q = Array.isArray(r) ? { t: r.find(([x]) => C.when(w, x))[1] } : r; return Object.assign({ set: 'read_' + id }, q); };
  // その人が いま いる場所（行ける所だけ）。名札帳の「どこに いる」と、しるべに つかう
  C.where = (w, id) => Object.keys(C.places).filter(p => C.openNow(w, p) && ((C.places[p].keep || []).includes(id) || C.entsOf(w, p).some(e => e.id === id)));
  // 授業の借り札は保存にも図鑑にも入れない。一枚目は必ずオーケ。
  C.callable = w => {
    const order = C.lesson(w) ? C.owners : ['pupilB', ...C.TAGS.filter(k=>k!=='pupilB')].filter(w.has);
    const l=order.map(name=>({name,label:C.tags[name].label}));
    if(w.F('q_kittens')&&!w.F('q_kittens2')) C.sides.kittens.names(w).forEach(q=>{if(!w.has(q.name))l.push(q);});
    return l;
  };
  // 名札で呼ばれた人。そばに いれば本人、かくれていれば その場所のもの、どこにも いなければ null（とおい返事）
  C.callee = (HV, w, name) => {
    if (name === 'kittenX') name = 'kitten2'; // ロッタの 聞きまちがい。返事をするのは「コイシ」
    const near = w.ents.filter(e => !e.gone && (e.id === name || e.d.inside === name || name === 'hidekids' && /^hk[1-6]$/.test(e.id))); const hide = C.sides.kittens.hide[name]; if (hide && w.F('q_kittens')) { const e = w.g(hide); if (e) near.push(e); }
    return near.map(e => { if (e.id === name || name === 'hidekids') return e; if (!e.calledAs) { const d = HV.things[name] || HV.things.kitten, p = e.calledAs = HV.laws.make(HV.thing(d === HV.things.kitten ? 'kitten' : name, name, e.x, e.y), name); p.in = e; } return e.calledAs; });
  };
  C.cast = (HV, w, sp) => {
    C.settle(HV, w); const L = HV.laws, words = HV.lang.read(typeof sp.fx === 'string' ? sp.fx.split(' ') : sp.fx).list, last = words[words.length - 1] || {}, who = sp.who || {}, c = { kind: 'cast', R: [], who, to: sp.to || null, letter: sp.letter, words, place: w.place };
    const put = (e, ev, tok) => {
      // 氷の矢印は写した火、破砕、水の打消しでも失われ得る。次の一語の前に取り替える。
      if(e.d.iceArrow && (!e.s.ice || ev==='spare')) {
        C.uncopy(HV,e);
        Object.assign(e.s,{wet:1,ice:1,hurt:0,up:0,light:0,fire:0,spare:1});
        e.size=e.d.size;
        ev='spare';
      }
      c.R.push({ e, ev, tok, to: sp.to });
    };
    if (who.map) {
      c.ok=C.mapHit(w,who.map,words.map(t=>(t.neg?'-':'')+t.w).join('+'));
      return c;
    }
    const Y = who.bag ? [L.make(HV.thing(who.bag, who.bag, 0, 0), who.bag)] : null; // かごの中の 落としもの。その場に 出して、言葉を かける
    let T; if (who.owner) T=C.belongings(w,who.owner); else if (Y) T = Y; else if (who.name) { T = C.callee(HV, w, who.name); if (!T.length) { c.faint = w.has(who.name); put({ id: who.name, d: HV.things[who.name] || {}, s: {} }, c.faint ? 'faint' : 'noname', last); return c; } } else if (who.ids) T = w.ents.filter(e => !e.gone && who.ids.includes(e.id));
    else T = L.targets(w.ents.filter(e => !e.gone), who.sel ? { sel: who.sel } : { id: who.id });
    // 点呼の名札の一回だけは本編の進行で扱う。複数指定のほかの相手は通常どおり。
    T = T.filter(e=>!C.quietBoy(w,e));
    const Z = !sp.to || sp.to.name || sp.to.place ? [] : sp.to.owner ? C.belongings(w,sp.to.owner) :
      L.targets(w.ents.filter(e => !e.gone && !C.quietBoy(w,e)), sp.to.sel ? { sel: sp.to.sel } : { id: sp.to.id });
    words.forEach(tok => T.forEach(e => {
      if (e.gone) return;
      if (isMira(tok)) {
        if (tok.neg) { if (C.lamps.includes(e.id)&&e.s.borrowed) {
          e.s.borrowed=e.s.light=e.s.fire=0; put(e,'clear',tok);return;
        } if (C.ghost(e)) { e.s.mira = 0; e.s.real = 1; put(e, 'real', tok); } else put(e, C.uncopy(HV, e).length ? 'clear' : 'already', tok); return; }
        if (!C.letters(HV, e, !!who.name).includes(sp.letter)) { put(e, 'nocopy', tok); return; }
        Z.filter(z => z !== e).forEach(z => { if (sp.letter === 'name') { put(z, z.id === 'greatmirror' ? 'copy' : 'nocopy', tok); return; } const ev = C.copyTo(HV, e, z, sp.letter, w.now, sp.lasts), q = ev === 'copy' && z.copies && z.copies[sp.letter]; put(z, ev, tok); if (q && q.by) c.R[c.R.length - 1].by = q.by; }); return;
      }
      if (tok.w === 'vel' && !tok.neg && sp.to && sp.to.name && !e.d.owner) { // 「どこへ」に 名札
        const own = C.lost[e.id] ? C.lost[e.id].owner : C.vials[e.id] ? C.vials[e.id].to : null; put(e, own && own === sp.to.name || e.id === 'korobi' && sp.to.name === 'pupilA' ? 'drawn' : 'undrawn', tok); return;
      }
      const z = Z[0], m = alone(HV, e, tok), sv = C.special(e, tok, {to:z,place:w.place,dest:z?.id||sp.to?.name}); let ev = sv || L.apply(e, tok, z ? { dest: z.id } : {});
      if (!sv && tok.w === 'vel' && !tok.neg && z && ev === 'fly') { if (C.places[w.place].ice) ev = 'glide'; const i=T.indexOf(e);
        e.x = z.x + (z.x>800?-1:1)*(76+95*(i%4)); e.y = z.y + 20 - 82*Math.floor(i/4);
        delete e.s.stand; }
      C.syncCopies(HV, e, m); put(e, ev, tok);
    }));
    return c;
  };
  /* 本編の章の表へ。port は 5.3-B が 用意する： world() 窓口w ／ run(行の配列) 台本（既存の ST.play に、追加の命令を足したもの） ／ ask(key) ／ coach(お手本) ／ sides・access（第一章の js/sides.js・js/places.js の HV.access と おなじ関数の組） */
  C.build = (HV, port) => {
    const say = txt => port.run(C.flow(typeof txt === 'function' ? txt(port.world()) : txt, port.world())), val = (x, w) => typeof x === 'function' ? x(w) : x;
    const steps = C.scenes.flatMap(s => s.parts.map(p => ({ id: p.id, ph: p.ph, get at() { return p.any && (!p.intro || port.world().F('in_' + p.id)) ? undefined : p.at || s.at; }, scene: s.id, title: s.title, goal: () => val(p.goal, port.world()) || '', go: p.go, hints: () => val(p.hints, port.world()) || [], coach: p.coach ? () => port.coach(p.coach) : undefined, intro: p.intro ? () => say(p.intro) : undefined, fight: p.fight, ask: p.ask, stay: p.stay ? () => 1 : undefined, reset: p.reset,
      skip: p.skip ? () => p.skip(port.world()) : undefined, test: (R, sp, c) => !!p.test && !!p.test(port.world(), c), near: (R, sp, c) => p.near ? p.near(port.world(), c) : null, outro: p.outro ? () => say(p.outro) : undefined })));
    const art = root.ObjectArt && root.ObjectArt.tower; // 絵の 番号（いすの向き・雪だるまの顔など）は、作画の側が 知っている
    function party(p) {
      const w=port.world(), trio=HV.party3(...p.party);
      if(w.step==='j4' && p.id==='court') for(const e of trio){
        e.st={...e.st,pal:1};
        if(e.id==='nils') e.st.hid=+!!w.F('hiding');
      }
      return trio;
    }
    const places = {}, scenes = {}; Object.keys(C.places).forEach(id => { const p = C.places[id], old = HV.places[id] || {}, at = p.tower ? C.towerMap(p.tower) : p.door ? HV.places[p.door] : null; // 戸口から入る所（家）は、地図では 戸口の場所と おなじ

      places[id] = { map: p.map || old.map || at.map, landmark: p.landmark || old.landmark || at.landmark, open: () => C.openNow(port.world(), id), time: () => val(p.time, port.world()) || 'day', points: p.points, ents: () => party(p).concat(C.kept(p, old), C.entsOf(port.world(), id).map(e => HV.thing(e.kind, e.id, e.x, e.y, Object.assign({}, e.o, art ? { seed: art.seedOf(e.kind, e.id, e.o) } : {})))) }; scenes[id] = Object.assign({}, HV.scenes && HV.scenes[id], p.name ? { name: p.name } : {}); });
    const TALK = {}; Object.keys(C.talk).forEach(k => { TALK[k] = () => { const w = port.world(), q = C.talk[k].find(([x]) => C.when(w, x)); return q ? q[1].map(t => t.replace('{kindw}', C.kindWord(w))) : []; }; });
    return { PH: C.PH, places, scenes, sides: port.sides, access: port.access, steps, talks: { TALK, PALTALK: port.palTalk || {} }, fightCfg: id => C.fights[id] || { env: ['stone'] } };
  };
  // 塔は 絵地図では 一か所（札と絵の位置は Astra の WinterMaps.places と おなじ）。層は 断面図の窓で えらぶ
  C.towerMap = n => ({ map: [513, 147], landmark: [455, 48, 36, 60], floor: n });
  if (typeof module !== 'undefined') module.exports = C;
})(typeof window !== 'undefined' ? window : globalThis);
