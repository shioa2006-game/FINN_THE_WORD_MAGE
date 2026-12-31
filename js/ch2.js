/* 第二章の進行。台本・分岐・解の判定は A-1b の表に一本化する。 */
(function (H, C) {
  'use strict';
  const W = H.world, G = H.stage, U = H.ui, Y = H.play, ST = H.story;
  const B = H.winter = {}, state = () => H.S, winter = () => H.S.ch === 2;
  const w = {
    F: k => H.S.f[k], knows: H.knows, has: id => H.S.tags?.includes(id) && !H.F('white_' + id),
    g: id => W.ents.find(e => e.id === id && !e.gone), s: id => w.g(id)?.s || {},
    n: k => w.F('n_' + k) || 0, later: k => w.F(k) && w.F(k) < day(),
    get ents() { return W.ents; }, get ph() { return H.S.phase; }, get step() { return H.S.step; },
    get place() { return H.S.place; }, get now() { return B.clock; }
  };
  B.clock = 0;
  B.world = () => w;
  const day = () => H.S.f.day || 1;
  const set = B.set = (k, v = w.F(k) || day()) => {
    if (!k) return;
    H.setF(k, v);
    if (k.startsWith('charm_')) H.S.charms[k.slice(6)] = 1;
    if (k.startsWith('q_')) H.S.side[k.slice(2).replace(/2$/, '')] = k.endsWith('2') ? 2 : 1;
  };
  const access = {
    readable: k => k === 'mira' ? H.F('inkMira') : k !== 'vita' || H.F('vitaOpen'),
    select: () => true, group: () => true, pals: () => true, palKnown: () => true, showPal: () => true
  };
  const sides = {
    acts: e => B.acts(e), act: (a,e) => B.act(a,e), talk: e => B.talk(e), after: c => B.after(c),
    dress() {}, marks() {}, keep: () => false,
    list: () => Object.entries(C.sides).filter(([k]) => H.F('q_' + k)).map(([k,s]) =>
      ({ name: s.name, t: s.t, done: H.F('q_' + k + '2') })),
    badge: p => Object.entries(C.sides).some(([k,s]) => p === s.at && H.F('q_' + k) && !H.F('q_' + k + '2')),
    nameOf: k => H.things[k]?.name || H.chapters.get(1).sides.nameOf(k),
    nextFor: k => {
      const seen = H.S.sight[k] || [];
      for (const [id,p] of Object.entries(C.places)) {
        if (!H.S.seen?.[id] || !C.openNow(w,id)) continue;
        if (p.ents.some(([kind,e]) => !seen.includes(kind) && (k === 'mira' ? C.miraSeen[e] : C.sightOf[k]?.includes(e)))) return H.scenes[id].name;
      }
      return '';
    }
  };
  function tag(id, mode) {
    const S = state();
    if (mode === 'return') {
      S.tags = S.tags.filter(k => k !== id); S.slots = S.slots.filter(k => k !== id); return;
    }
    if (C.names[id] || S.tags.includes(id)) return;
    S.tags.push(id);
    H.audio.se('page');
    U.toast('名札帳に　<b>' + U.esc((C.tags[id] || C.names[id]).label) + '</b>' + (mode === 'lend' ? '　を かりた' : ''), 'gold');
  }
  B.tag = tag;
  const value = v => typeof v === 'function' ? v(w) : v;
  B.read = async id => {
    const r = C.readOf(w,id);
    if (!r) return;
    await U.line('', 'normal', value(r.t));
    set(r.set);
    if (r.charm) await charm(r.charm);
  };
  async function charm(id) {
    const q = C.charms[id];
    if (H.F('charm_' + id)) { if (!H.F('taught_' + id) && q.early) await run(q.early); }
    else {
      set('charm_' + id); H.audio.se('learn'); U.toast('まじない　<b>' + q.name + '</b>', 'gold');
    }
    set('taught_' + id);
  }
  async function ask(key) {
    if (key === 'next') return; // 次章の配信前は、同じ日の午後に残る。
    const q = C.asks[key], opts = q.opts.filter(o => C.when(w,o.if));
    let choice;
    if (key === 'door' && w.step === 'o1') {
      U.talkClose();
      const id = await new Promise(resolve => {
        const o = U.modal('<h2>扉に 名札を 見せる</h2><div class="opts">' +
          H.S.tags.map(k => `<button class="btn" data-offer="${k}">${C.tags[k].label}${w.F('door_' + k) ? '　✓' : ''}</button>`).join('') + '</div>', '', '', () => resolve(null));
        o.querySelectorAll('[data-offer]').forEach(b => b.onclick = () => { o.close(false); resolve(b.dataset.offer); });
      });
      if (!id) return;
      choice = q.tagsOf(w, id);
    } else {
      const i = await U.ask(q.by,'normal', key === 'bed' ? '毛布に くるまる？' : 'どうする？', opts.map(o => o.t));
      choice = opts[i];
    }
    if (choice.txt) await run(choice.txt);
    set(choice.set);
    // 校長と冬至の相談では、選ばなかった話も同じ場で順に聞ける。
    if (key === 'w5' || key === 'j4') {
      const rest = opts.filter(o => o !== choice);
      while (rest.length) {
        const i = await U.ask(q.by,'normal','ほかにも 聞いてみる？',[...rest.map(o => o.t),'先へ 進む']);
        if (i >= rest.length) break;
        const more = rest.splice(i,1)[0];
        await run(more.txt);
      }
    }
    if (q.need && !choice.again) set('asked_' + key);
  }
  B.ask = ask;
  async function run(txt) {
    const lines = Array.isArray(txt) ? txt : C.flow(value(txt), w);
    for (const line of lines) {
      const q = C.parse(line), S = state(), [id,arg] = q.a || [];
      switch (q.cmd) {
        case 'look': if(id && !H.opts.calm) G.look(+id,+arg-382,+q.a[2]); else G.look(); break;
        case 'set': set(id); B.sight(); break;
        case 'tag': tag(id,arg); break;
        case 'bookmark': S.slots = id.startsWith('-') ? S.slots.filter(k => k !== id.slice(1)) : [id,...S.slots.filter(k => k !== id)].slice(0,B.capacity()); break;
        case 'ask': await ask(id); break;
        case 'coin': S.coin += +id; U.toast('コイン ＋' + id); break;
        case 'read': await B.read(id); break;
        case 'charm': await charm(id); break;
        case 'cue': await B.cue(id); break;
        case 'map': case 'open': B.paper = q.cmd; break;
        case 'heal': H.audio.se('heal'); break; // 戦闘終了時に全快する
        case 'give': if (!S.bag.includes(id)) await ST.play(line); break;
        case 'item': S.items[id] = (S.items[id] || 0) + (+arg || 1); H.audio.se('item');
          U.toast((H.gear.ITEMS[id]?.name || '冬毛の ふわふわ') + ' ×' + (+arg || 1)); break;
        default: await ST.play(line);
      }
    }
  }
  B.run = run;
  B.capacity = () => C.level.slots(C.level.of(H.S.exp));
  B.scene = txt => U.show(() => run(txt));
  const context = (kind,extra) => ({kind, place:w.place, R:[], words:[], who:{}, to:null, ...extra});
  B.event = context;
  async function auto() {
    for (const id of C.autoSides(w)) {
      set('q_' + id);
      if (C.sides[id].ask) await B.scene(C.sides[id].ask);
    }
    for (const [id,s] of Object.entries(C.sides)) {
      if (H.F('q_' + id) && !H.F('q_' + id + '2') && s.done?.(w,context('enter'))) await finish(id,s);
    }
  }
  async function finish(id,s) {
    set('q_' + id + '2');
    if (s.end) await B.scene(s.end);
    if (s.exp) H.gain(s.exp);
    Y.undo.length = 0;
  }
  B.complete = async c => {
    for (const [k,s] of Object.entries(C.sides)) {
      if (w.F('q_' + k) && !w.F('q_' + k + '2') && s.done?.(w,c)) await finish(k,s);
    }
  };

  // 同じ場所で進行が変わっても、詠唱したものを作り直さない。
  // then の指定が増えた時だけ、その解決済みの姿を優先する。
  function sync(reset = []) {
    if (W.fighting || !C.places[W.place]) return;
    B.sight(); C.settle(H,w);
    const before = new Map(W.ents.map(e => [e.id,e])), p = H.places[W.place];
    W.ents = [];
    for (const d of p.ents().filter(Boolean)) {
      const e = before.get(d.id);
      if (!e || e.kind !== d.kind || reset.includes(d.id)) { W.add(d); continue; }
      if (d.x !== e.d.x || d.y !== e.d.y) { e.x = d.x; e.y = d.y; }
      for (const [k,v] of Object.entries(d.st || {})) if (e.d.st?.[k] !== v) e.s[k] = v;
      if (d.open !== e.d.open) e.open = d.open;
      if (d.mood !== e.d.mood) e.mood = d.mood;
      e.d = d; e.name = d.name; W.ents.push(e);
    }
    G.time = p.time(); G.order = []; ST.dress(); Y.hud();
  }
  B.sync = sync;
  const enter = () => context('enter');
  async function battle(id) {
    Y.undo.length = 0; U.closeCard(); U.clearSpell();
    const result = await H.winterFight.start(id);
    if (result === 'win' || C.fights[id].anyEnd) set('f_' + id);
    await H.chapters.get(1).sides.gifts?.(true);
    sync(); H.save(); return context('fight',{id});
  }
  B.fight = id => H.hold(async () => progress(await battle(id)));
  function advance(step) {
    const S = state(), next = ST.steps[ST.steps.indexOf(step)+1];
    if (!next) return;
    set('ok_' + step.id);
    if (S.phase !== next.ph) set('day',day()+1);
    S.step = next.id; S.phase = next.ph;
    if (next.id === 'xx') set('cleared');
    U.clearSpell(); H.sp.marks = []; Y.undo.length = 0; sync(); U.refresh();
    H.save();
  }
  // まだの時の一言。しらべた物には一つにつき一度だけ返し、二度目からは札をそのまま読めるようにする。
  const told = new Set();
  B.near = (p,c) => ['cast','seen','show'].includes(c.kind) && !(c.kind === 'seen' && told.has(p.id+' '+c.who)) && p.near?.(c.R,c.sp,c) || null;
  async function progress(c) {
    U.closeCard();
    for (;;) {
      const p = ST.cur();
      if (!p) break;
      const fresh = !H.F('in_' + p.id);
      if (fresh && p.skip?.()) { advance(p); c = enter(); continue; }
      await auto();
      if (p.id === 'xx' && !fresh) break;
      if (p.at && W.place !== p.at) {
        if (fresh && (C.part(p.id).goto || !C.openNow(w,W.place) || p.id === 'xx')) {
          await Y.enter(p.at,{noStory:1}); c = enter(); continue;
        }
        U.badge('map',1); break;
      }
      if (fresh) {
        set('in_' + p.id);
        sync(p.reset);
        if (p.intro) await U.show(p.intro);
        sync(); Y.undo.length = 0; U.refresh(); H.save();
      }
      if (p.fight && !w.F('f_' + p.fight) && (fresh || c.kind === 'enter' || c.kind === 'retry')) {
        c = await battle(p.fight);
      }
      if (!p.test(c.R,c.sp,c)) {
        const line = !fresh && B.near(p,c);
        if (line) {
          if (c.kind === 'seen') told.add(p.id+' '+c.who);
          await U.show(() => U.line(...line));
        }
        break;
      }
      if (p.outro) await U.show(p.outro);
      advance(p); c = enter();
    }
    sync(); U.refresh(); H.save();
    H.audio.play(ST.bgm() || W.scene.bgm);
    const sheet = B.paper; B.paper = '';
    if (sheet === 'map') await H.winterMagic.map();
    if (sheet === 'open') await H.winterMagic.tags();
  }
  B.after = c => H.hold(() => progress(c));
  const first = {};
  function route(k, fn) {
    first[k] = ST[k];
    ST[k] = (...args) => winter() ? fn(...args) : first[k](...args);
  }
  route('enter', () => H.hold(async () => {
    U.badge('map',0);
    if (C.places[w.place].tower) set('tower_' + w.place);
    await B.visit();
    await progress(enter());
  }));
  route('talk', e => B.talk(e));
  route('seen', e => B.seen(e));
  route('check', (kind,R,sp) => B.after(context(kind,{ R:R||[],sp })));
  route('bgm', () => B.music?.(w.place) || C.places[w.place]?.bgm || 'winter');
  route('stay', () => '');
  route('hints', () => w.step === 'xx' ? [ST.cur().hints()[0]] : first.hints());
  route('where', () => w.step === 'xx' ? undefined : first.where());
  route('goal', () => w.step === 'xx' ? ST.cur().goal() : ST.cur()?.fight && W.place === ST.cur().at && H.F('l_' + ST.cur().fight) && !H.F('f_' + ST.cur().fight)
    ? 'しるべから もう一度 いどむ' : first.goal());
  const port = {world:B.world, run, ask, access, sides, coach: q => H.winterMagic.coach(q)};
  if (!C?.build || !window.WinterPeople || !window.WinterGrounds || !window.WinterMaps ||
      !window.WinterCreatures || !window.WinterIcons || !window.ObjectArt?.tower) return;
  H.WORDS.mira = {
    id: 'mira', kana: 'ミラ', hue: '#4378bd', notes: [79, 86],
    glyph: 'M12 2v20M8.5 5L3 12l5.5 7zM15.5 5l5.5 7-5.5 7z',
    noun: '写し', adj: '写っている', te: '写っていて', nadj: '写っていない', nte: '写っていなくて',
    do: '写す', doTe: '写して', ndo: '写しを消す', ndoTe: '写しを消して',
    as: '写ってる', cmd: '写せ', nas: '写ってない', ncmd: '写しを消せ',
    gloss: '「どれを」の字を一つ、「どこへ」に写す。もとの字は消えない。写しは' + C.LASTS + '秒で消える。'
  };
  H.WORD_ORDER.push('mira');
  H.laws.TAG.mira = 'mira';
  // 本編の字形を描く筆、飛翔と着弾の演出には、この札の色を渡す。
  const art = globalThis.MagicArt;
  if (art) {
    art.INK.mira = ['#effeff', '#9bdafa', H.WORDS.mira.hue, '#22386e'];
    art.GRAIN.mira = art.GRAIN.lumi;
  }

  for (const [k,d] of Object.entries(C.things)) H.things[k] = {kind:k,...d};
  H.autumnBeasts = new Set(Object.keys(H.beasts));
  Object.assign(H.beasts,C.beasts(H)); Object.assign(H.gear.EQ,C.gear);
  Object.assign(H.gear.ITEMS,C.items); Object.assign(H.laws.EV,C.EV);
  const table = C.build(H,port);
  // 五つの標本を箱に入れた授業中は、机の竜の骨を重ねない。
  table.places.greenhouse.points = {...table.places.greenhouse.points,seedling:[1028,656]};
  const classroom = table.places.class.ents;
  table.places.class.ents = () => {
    const room = classroom().filter(e => e.id !== 'dragonbone' || !['w3','w3b','w4c'].includes(w.step));
    // 点呼の朝だけ、いつもの談話室から教室の先生のそばへ。
    if (w.step === 'x2') room.push(H.thing('pupilB','pupilB',1090,616,{mood:'blank'}));
    return room;
  };
  for (const [id,sc] of Object.entries(table.scenes)) sc.bgm = C.places[id].bgm || sc.bgm || 'winter';
  H.chapters.register(2,table);
  B.ready = !!H.chapters.get(2);
})(window.HV, window.Ch2);
