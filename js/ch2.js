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
    if (k.startsWith('q_')) H.S.side[k.slice(2).replace(/2$/, '')] = k.endsWith('2') ? 2 : 1;
  };
  const access = {
    readable: k => k === 'mira' ? H.F('inkMira') : k !== 'vita' || H.F('vitaOpen'),
    select: () => true, group: () => true, pals: () => true, palKnown: () => true, showPal: () => true
  };
  const sides = {
    acts: e => B.acts(e), act: (a,e) => B.act(a,e), talk: e => B.talk(e), after: c => B.after(c),
    dress() {}, keep: () => false,
    marks() {
      const teacher=w.g('morten');
      if(teacher && !teacher.s.hid && C.lesson(w) && C.decision(w,'morten')) teacher.mark='!';
    },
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
      S.tags = S.tags.filter(k => k !== id); return;
    }
    if (S.tags.includes(id)) return;
    S.tags.push(id);
    H.audio.se('page');
    U.toast('名札帳に　<b>' + U.esc(C.tags[id].label) + '</b>' + (mode === 'lend' ? '　を かりた' : ''), 'gold');
  }
  B.tag = tag;
  const value = v => typeof v === 'function' ? v(w) : v;
  B.read = async id => {
    const r = C.readOf(w,id);
    if (!r) return;
    await U.line('', 'normal', value(r.t));
    set(r.set);
  };
  async function run(txt) {
    const lines = Array.isArray(txt) ? txt : C.flow(value(txt), w);
    let shown = 0;
    for (const line of lines) {
      const q = C.parse(line), S = state(), [id,arg] = q.a || [];
      if (shown && !q.cmd) { shown--; U.rememberLine(q.who === '-' ? '' : q.who,q.text,q); continue; }
      switch (q.cmd) {
        case 'look': if(id && !H.opts.calm) G.look(+id,+arg-382,+q.a[2]); else G.look(); break;
        case 'set': set(id); B.sight(); break;
        case 'tag': tag(id,arg); break;
        case 'coin': S.coin += +id; U.toast('コイン ＋' + id); break;
        case 'read': await B.read(id); break;
        case 'cue': await B.cue(id); break;
        case 'movie': shown = await film(id,+arg || 0); break;
        case 'map': case 'open': B.paper = q.cmd; break;
        case 'heal': H.audio.se('heal'); break; // 戦闘終了時に全快する
        case 'give': if (!S.bag.includes(id)) await ST.play(line); break;
        case 'item': S.items[id] = (S.items[id] || 0) + (+arg || 1); H.audio.se('item');
          U.toast((H.gear.ITEMS[id]?.name || '冬毛の ふわふわ') + ' ×' + (+arg || 1)); break;
        default:
          B.stageLine?.(q);
          try { B.detailLine?.(q); await ST.play(line); }
          finally { B.endDetail?.(q); B.art?.endWave?.(); }
      }
    }
  }
  B.run = run;
  // 上映は第一章と同じ js/movie.js。未登録・取得失敗・描画停止のときは、舞台の合図で同じ結果へ進める。
  // 「@movie 演目 行数」の行数は、演目の中で話す続きの台詞。上映できた時は会話にせず、ログへだけ残す。
  async function film(id,count) {
    const q = C.films[id];
    U.talkClose();
    const r = await H.movie?.show(id), played = ['end','skip'].includes(r?.reason);
    if (!played) for (const key of q.stage) await B.cue(key);
    q.set.forEach(k => set(k));
    sync();
    // 第二章は原文一行につき字幕一枚。途中で止まったら、読み終えた行だけログに送る。
    return played ? count : Math.min(count,r?.read?.length || 0);
  }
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
  // 会話から直接完了する依頼と、魔法で完了する依頼の両方で、手元の品を台詞の間だけ見せる。
  B.giftScene=async(id,txt)=>{
    if(id!=='reel'&&id!=='libra')return B.scene(txt);
    B.showGift={id,start:G.t};
    try { await B.scene(txt); }
    finally { B.showGift=null; }
  };
  async function finish(id,s) {
    set('q_' + id + '2');
    if (s.end) {
      // 完了印は先に立つ。水鉢の星を見せ、板書だけを最後の行まで待つ。
      if(id==='reading')B.holdBoard=true;
      try { await B.giftScene(id,s.end); }
      finally { if(id==='reading')B.holdBoard=false; }
    }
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
      if (d.seed !== e.d.seed) e.seed = d.seed; // 鍋の似顔絵など、同じ場面で替わる絵柄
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
    H.$('#log').replaceChildren();
    sync(); H.save(); return context('fight',{id});
  }
  B.fight = id => H.hold(async () => progress(await battle(id)));
  function advance(step) {
    const S = state(), next = ST.steps[ST.steps.indexOf(step)+1];
    if (!next) return;
    set('ok_' + step.id);
    const exp={w1:8,w3c:12,w4:10,w5d:10,o2:15,o3b:15,m1:20,q1:25,q2:25,q4:15,j2:30,j4:15,j5b:15,j6b:15,j7:10};
    if(exp[step.id])H.gain(exp[step.id]);
    if(step.fight)H.$('#log').replaceChildren();
    if (['o1','m1','e1','j1','y1','x1','x1b','x2'].includes(next.id)) set('day',day()+1);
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
          if(C.places[p.at].tower)set('tower_'+p.at);
          await Y.enter(p.at,{noStory:1}); await B.visit(); c = enter(); continue;
        }
        U.badge('map',1); break;
      }
      if (fresh) {
        set('in_' + p.id);
        if(p.id==='j7'){
          set('staffWorn',+(H.S.eq.staff==='kage'));
          H.movie?.prepare?.('founders');
        }
        sync(p.reset);
        // 章題の前後とも教室にいる。場所移動を伴わないため、ここで午後の教室を開ける。
        if (p.id==='xx' && H.$('#fade.on')) await U.fade(0,760);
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
  // 季節の幕を開く前に、まだ見せていない談話室を一度映すのを防ぐ。
  route('dark',place=>(w.step==='w1' && place==='lounge' && !H.F('in_w1')) || first.dark(place));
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
  route('hints', () => {
    if(w.step==='xx')return [ST.cur().hints()[0]];
    const hints=first.hints(), d=C.decisions[w.step];
    if(!d || ST.cur().at!==w.place)return hints;
    const ids=d.people||d.objects;
    if(!C.decision(w,ids[0]))return hints;
    if(ids.every(id=>w.g(id)?.s.hid))
      return ['姿が 見えないときは、影に ノン・ニルを かけて もどそう。',...hints.slice(1)];
    if(U.multi || H.sp.fx.length)
      return ['魔法を えらんでいるときも、「調べる」を 押せば 話したり、ものを 調べたりできるよ。',...hints.slice(1)];
    return hints;
  });
  route('where', () => w.step === 'xx' ? undefined : first.where());
  route('goal', () => w.step === 'xx' ? ST.cur().goal() : ST.cur()?.fight && W.place === ST.cur().at && H.F('l_' + ST.cur().fight) && !H.F('f_' + ST.cur().fight)
    ? 'しるべから もう一度 いどむ' : first.goal());
  const port = {world:B.world, run, access, sides, coach: q => H.winterMagic.coach(q)};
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
  // 絵は寮と共通。発見記録では教室の窓を三つ目として数える。
  H.things.classpane={...H.things.frostpane,name:'教室の霜の窓'};
  H.autumnBeasts = new Set(Object.keys(H.beasts));
  Object.assign(H.beasts,C.beasts(H)); Object.assign(H.gear.EQ,C.gear);
  Object.assign(H.gear.ITEMS,C.items); Object.assign(H.laws.EV,C.EV);
  const table = C.build(H,port);
  table.title = '名の塔';
  // 秋の記録から、冬のはじめの状態を作る。旧版で説明済みの印がなくても、二章では条件指定を知っている。
  table.carry = autumn => {
    const s = C.carry(autumn);
    s.f.sel = s.sel = 1;
    return s;
  };
  // 成長のときの雑談。いつ流すかは js/play.js の Y.chat が決める。
  table.chats = Object.fromEntries(Object.entries(C.level.up).filter(([,u]) => u.talk).map(([n,u]) =>
    ['lv'+n, { who:[...new Set(C.lines(u.talk).map(ln => C.parse(ln).who))], play:() => B.scene(u.talk) }]));
  for (const [id,sc] of Object.entries(table.scenes)) sc.bgm = C.places[id].bgm || sc.bgm || 'winter';
  H.chapters.register(2,table);
  B.ready = !!H.chapters.get(2);
})(window.HV, window.Ch2);
