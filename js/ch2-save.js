/* 秋の写し、冬への引きつぎ。印の合本は表示専用で、章内の値は書き換えない。 */
(function (H, C) {
  'use strict';
  const U = H.ui, S = H.store, F = H.flow = {}, $ = H.$;
  const names = {rec:'じっけん記録', beasts:'いきもの', calmed:'おだやかに', white:'白いもの',
    shade:'影だけの忘れもの', side:'たのまれごと', words:'出会ったことば', tags:'名札',
    lost:'落としもの', vials:'小びん', mirages:'うつりもの', charms:'まじない'};
  const keys = Object.keys, size = x => keys(x).length, dict = o => !!o && typeof o === 'object' && !Array.isArray(o);
  const has = (o,k) => typeof k === 'string' && !!o && Object.hasOwn(o,k);
  const list = (a,ok) => Array.isArray(a) && a.every(ok) && a.length === new Set(a).size;
  const word = k => has(H.WORDS,k), tag = k => has(C?.tags,k);
  const first = H.chapters.get(1);
  // 一部の台本だけが通信失敗しても、読めない記録や段飛ばしとして扱わない。
  F.ready = () => !!(H.chapters.get(2)?.steps.length === 49 && H.winter?.ready && H.winter.season &&
    H.winter.cast && H.winter.guide && H.winterFight?.setup && H.winterMagic?.tags && H.WORDS.mira &&
    C?.carry && C.MUST && C.react && C.records && C.tags && C.talk && C.reply && C.fights && C.sides);
  F.fields = ['tags','slots','mods','charms','tagLines','ink'];
  F.validState = s => {
    const a = s.f.ch1;
    const ranks = (o,ok) => dict(o) && keys(o).every(k => ok(k) && [0,1,2].includes(o[k]));
    return list(s.tags,tag) && list(s.slots,k => s.tags.includes(k)) && s.slots.length <= 3 &&
      ranks(s.ink,word) && ranks(s.mods,k => has(H.gear.EQ,k)) &&
      dict(s.tagLines) && keys(s.tagLines).every(k => tag(k) && dict(s.tagLines[k]) &&
        keys(s.tagLines[k]).every(id => has(C.tags[k].say,id) && s.tagLines[k][id] === 1)) &&
      dict(s.charms) && keys(s.charms).every(k => has(C.charms,k)) &&
      dict(a) && keys(a).every(k => ['white','shade','side','duelN','kage','kindw'].includes(k)) &&
      list(a.white,k=>typeof k === 'string') && dict(a.shade) && dict(a.side) &&
      Number.isInteger(a.duelN) && a.duelN >= 0 && ['','won','calm'].includes(a.kage) &&
      (a.kindw === '' || has(C.KIND,a.kindw));
  };
  // 集合ごとに「その印が初めてついた章」だけを残す。白いものは戻した語も記す。
  const knownMark = (kind,k) => {
    if (has(Object.prototype,k)) return false;
    switch (kind) {
      case 'words': return word(k);
      case 'tags': return tag(k);
      case 'beasts': case 'calmed': return has(H.beasts,k);
      case 'rec': return H.laws.REC.some(e=>e[0]===k) || !!C?.records?.some(e=>e[0]===k);
      case 'side': return has(first.sides.Q,k) || has(C?.sides,k);
      case 'white': return first.sides.nameOf(k) !== k;
      case 'shade': return !!C?.SHADES.includes(k);
      default: return has(C?.[kind],k);
    }
  };
  F.validCollection = (col,ch=2) => dict(col) && keys(col).every(kind => has(names,kind) && dict(col[kind]) &&
    keys(col[kind]).every(k => {
      const v = col[kind][k];
      if (!knownMark(kind,k)) return false;
      return kind === 'white' ? dict(v) && size(v) === 2 && v.ch === 1 && word(v.word) : v === 1 || (ch === 2 && v === 2);
    }));
  F.collect = (raw,...states) => {
    const col = Object.fromEntries(keys(names).map(k=>[k,{}]));
    if (raw) {
      try {
        const old = JSON.parse(raw);
        if (F.validCollection(old)) Object.assign(col,old);
      } catch { /* 壊れた合本は各章の原本から補う */ }
    }
    for (const s of states) {
      if (!s) continue;
      const add = (kind,k) => {
        if (knownMark(kind,k) && !has(col[kind],k)) col[kind][k] = kind === 'white' ? {ch:1,word:s.white[k]} : s.ch;
      };
      for (const k of s.words) add('words',k);
      for (const k of keys(s.beasts)) {
        add('beasts',k);
        if (s.beasts[k]?.c) add('calmed',k);
      }
      for (const kind of ['rec','white','shade','side']) for (const k of keys(s[kind]))
        if (kind === 'side' ? s.side[k] === 2 : s[kind][k]) add(kind,k);
      if (s.ch !== 2) continue;
      for (const k of s.tags) {
        // 授業や届けもののために借りた名札は、手元に迎えるまで数えない。
        if ((k==='johanna' && !s.f.tagbook) || (k==='petterbro' && !s.f.q_reel2)) continue;
        add('tags',k);
      }
      for (const k of C.SHADES) if (s.f['shade_'+k]) add('shade',k);
      for (const k of keys(C.sides)) if (s.f['q_'+k+'2']) add('side',k);
      for (const k of keys(C.lost)) if (s.f['back_'+k]) add('lost',k);
      for (const k of keys(C.charms)) if (s.charms[k] || s.f['charm_'+k]) add('charms',k);
      for (const kind of ['vials','mirages']) for (const [k,q] of Object.entries(C[kind]))
        if (s.f[q.flag || k]) add(kind,k);
    }
    return col;
  };
  F.collection = () => H.S.ch === 1 ? F.collect(null,H.S) : S.collection();

  const button = (id,label) => '<button type="button" class="btn" data-flow="'+id+'">'+label+'</button>';
  const bind = (o,id,fn) => {
    const b = o.querySelector('[data-flow="'+id+'"]');
    b.onclick = e => { e.stopPropagation(); H.audio.se('page'); fn(); };
  };
  const stay = 'もう少し、秋を楽しむ', forward = '第二章『名の塔』へ進む';
  const issue = text => U.modal('<h2>記録</h2><p>'+text+'</p><div class="opts"><button class="btn" data-x>とじる</button></div>');
  const locked = html => {
    const o = U.modal(html,'season');
    o.querySelector('.x').remove();
    o.onclick = null;
    return o;
  };
  const atEnd = () => H.S.ch === 1 && H.S.step === 'zz' && !S.inPast() && !H.world.fighting;
  let moving = false;
  async function advance(o) {
    if (moving || !atEnd() || H.busy()) return;
    if (!F.ready()) return issue('冬の物語を 読みこめませんでした。秋で記録して、画面を 読みこみなおしてください。');
    moving = true;
    o.close();
    try {
      let r;
      await H.hold(async () => {
        await first.sides.gifts();
        if (H.save() !== 'ok') return;
        const autumn = S.current();
        if (autumn.state?.step !== 'zz') return;
        const winter = C.carry(autumn.state);
        // 旧版で説明済みの印が省略されていても、二章では条件指定を知っている。
        winter.f.sel = winter.sel = 1;
        r = S.advance(autumn,winter);
      });
      if (r) return await H.begin(r.state,r);
      if (S.check() !== 'conflict') issue('秋の記録を 写せませんでした。まだ、秋にいます。空き容量をたしかめて、しるべから もう一度どうぞ。');
    } finally { moving = false; }
  }
  function review() {
    if (!atEnd()) return;
    const s = H.S, sides = first.sides.list();
    const row = (name,n,max) => '<div><dt>'+name+'</dt><dd>'+(max && n === max ? '<i>★</i> ' : '')+n+(max ? ' ／ '+max : '')+'</dd></div>';
    const o = locked('<h2>秋の ふりかえり</h2><dl>'+
      '<div><dt>ことば</dt><dd class="found">'+s.words.map(k=>H.pen.svg(k)).join('')+'　'+s.words.length+'</dd></div>'+
      row('白いもの',size(s.white),12)+row('影だけの忘れもの',size(s.shade),6)+
      row('じっけん記録',size(s.rec),39)+row('いきもの',size(s.beasts),s.beasts.kage?14:13)+
      row('たのまれごと',sides.filter(q=>q.done).length,sides.length)+
      '</dl><p>のこっていても、物語は つづきます。<br>この秋には、いつでも もどって来られます。</p>'+
      '<p>いまの力と 持ちものは、冬へ持っていきます。<br>このあと 秋で見つけたものは、図鑑にだけ のこります。</p>'+
      '<div class="fork">'+button('advance','第二章へ進む')+button('stay',stay)+'</div>');
    bind(o,'advance',()=>advance(o));
    bind(o,'stay',()=>o.close());
  }
  let wait;
  F.detach = () => { clearTimeout(wait); wait = 0; $('#where').classList.remove('past'); };
  F.schedule = () => {
    if (wait || H.auto || !atEnd() || H.S.autumnChoice || !H.world.place) return;
    wait = setTimeout(() => {
      wait = 0;
      if (H.busy() || $('#over.on,#top.on') || document.hidden) return F.schedule();
      if (!atEnd() || H.S.autumnChoice || !H.world.place) return;
      const o = locked('<h2>秋の おわりに</h2><div class="fork">'+button('review',forward)+button('stay',stay)+'</div>');
      const choose = f => { H.S.autumnChoice = 1; H.save(); f(); };
      bind(o,'review',()=>choose(review));
      bind(o,'stay',()=>choose(()=>o.close()));
    },120);
  };
  F.guide = o => {
    if (H.world.fighting || (!atEnd() && !S.inPast())) return;
    const back = S.inPast();
    o.querySelector('.opts').insertAdjacentHTML('beforeend',button(back?'back':'review',back?'いまの物語へ もどる':forward));
    if (back) bind(o,'back',()=>{
      if (moving || H.busy() || H.save() !== 'ok') return;
      const now = S.read();
      if (now.state?.ch !== 2) return issue('いまの物語を 読みこめません。設定から タイトルへ もどってください。');
      o.close();
      S.continue(now);
      H.begin(now.state,now);
    });
    else bind(o,'review',review);
  };
  F.showPast = () => {
    $('#where').classList.toggle('past',S.inPast());
    if (!S.inPast() || H.S.autumnVisit) return;
    const o = locked('<h2>これは、もう おわった秋</h2><p>ここで得た力や 持ちものは、この秋に のこります。<br>見つけたものは、図鑑にも のこります。</p><p>しるべから、いまの物語へ もどれます。</p><div class="opts">'+button('walk','秋を 歩く')+'</div>');
    bind(o,'walk',()=>{ H.S.autumnVisit = 1; H.save(); o.close(); });
  };
  F.past = current => {
    const past = S.past(1);
    if (!past) return issue('この秋の記録が 読めません。');
    const col = S.collection(current);
    const o = U.modal('<h2>第一章　塔は六つ、影は七つ</h2><canvas width="800" height="450" aria-label="秋の中庭"></canvas>'+
      '<p>図鑑　じっけん '+size(col.rec)+'　白いもの '+size(col.white)+'／12　影 '+size(col.shade)+'／6</p>'+
      '<div class="fork">'+button('open','この秋を 歩く')+button('col','コレクション')+'</div>'+
      '<div class="opts">'+button('export','記録を ファイルに ひかえる')+'</div>', 'season archive');
    const g = $('canvas',o).getContext('2d');
    g.scale(.5,.5);
    for (const layer of ['back','mid','front']) for (const paint of Garden[layer]()) { g.save(); paint(g); g.restore(); }
    bind(o,'open',()=>{
      const latest = S.past(1);
      if (!latest || !S.same(latest,past) || !S.same(current,S.read())) { o.close(); return H.title(); }
      o.close(); H.begin(latest.state,latest);
    });
    bind(o,'col',()=>collectionPage(current,col));
    bind(o,'export',()=>H.records.download(false));
  };
  function collectionPage(current,col) {
    const label = (kind,k) => {
      switch (kind) {
        case 'words': return H.WORDS[k].kana;
        case 'tags': return C.tags[k].label;
        case 'side': return (first.sides.Q[k] || C.sides[k]).name;
        case 'rec': return H.laws.REC.concat(C.records).find(e=>e[0]===k)?.[1];
        case 'white': return first.sides.nameOf(k)+'（'+H.WORDS[col.white[k].word].kana+'）';
        case 'beasts': case 'calmed': return H.beasts[k].name;
        case 'mirages': return C.mirages[k].what;
        case 'charms': return C.charms[k].name;
        default: return H.things[k]?.name;
      }
    };
    const rows = keys(names).filter(k=>size(col[k])).map(kind=>{
      const list = keys(col[kind]).map(k=>label(kind,k)).filter(Boolean).map(U.esc).join('、');
      return '<div class="it"><b>'+names[kind]+'　'+size(col[kind])+'</b>'+list+'</div>';
    });
    const o = U.modal('<h2>コレクション</h2><p>秋と冬、ふたつの季節で 見つけたもの。</p><div class="list">'+rows.join('')+'</div><div class="opts">'+button('archive','これまでの冒険へ')+'</div>','wide');
    bind(o,'archive',()=>F.past(current));
  }
})(window.HV,window.Ch2);
