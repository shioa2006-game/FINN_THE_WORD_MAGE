/* 秋の終わりの選択と、冬への引きつぎ。印の合本は表示専用で、章内の値は書き換えない。 */
(function (H, C) {
  'use strict';
  const U = H.ui, S = H.store, F = H.flow = {}, $ = H.$;
  const names = {rec:'じっけん記録', beasts:'いきもの', calmed:'おだやかに', white:'白いもの',
    shade:'影だけの忘れもの', side:'たのまれごと', words:'出会ったことば', tags:'名札',
    lost:'落としもの', vials:'小びん', mirages:'うつりもの'};
  const keys = Object.keys, size = x => keys(x).length, dict = o => !!o && typeof o === 'object' && !Array.isArray(o);
  const has = (o,k) => typeof k === 'string' && !!o && Object.hasOwn(o,k);
  const list = (a,ok) => Array.isArray(a) && a.every(ok) && a.length === new Set(a).size;
  const word = k => has(H.WORDS,k), tag = k => has(C?.tags,k);
  const first = H.chapters.get(1);
  // 一部の台本だけが通信失敗しても、読めない記録や段飛ばしとして扱わない。
  F.ready = () => !!(H.chapters.get(2)?.steps.length === 46 && H.winter?.ready && H.winter.season &&
    H.winter.art?.beat && H.winter.art.lanternCue && H.winter.sideMark && H.winter.cast && H.winter.guide && H.winterFight?.setup && H.winterMagic?.tags && H.WORDS.mira &&
    C?.carry && C.lanternAnswer && C.decision && C.cast && C.MUST && C.react && C.records && C.tags && C.talk && C.reply && C.fights && C.sides);
  F.fields = ['tags','tagLines','ink'];
  F.validState = s => {
    const a = s.f.ch1;
    const ranks = (o,ok) => dict(o) && keys(o).every(k => ok(k) && [0,1,2].includes(o[k]));
    return list(s.tags,tag) && s.f.winter===6 &&
      (!has(s.f,'lanternScene') || s.f.lanternScene===1) &&
      (!has(s.f,'signal') || Number.isInteger(s.f.signal) && s.f.signal>=1 && s.f.signal<=7) &&
      (!has(s.f,'stars') || Array.isArray(s.f.stars) && s.f.stars.length===3 &&
        s.f.stars.every(t=>dict(t) && [0,1].includes(t.light) && [0,1].includes(t.fly))) &&
      ranks(s.ink,word) &&
      dict(s.tagLines) && keys(s.tagLines).every(k => tag(k) && dict(s.tagLines[k]) &&
        keys(s.tagLines[k]).every(id => has(C.tags[k].say,id) && s.tagLines[k][id] === 1)) &&
      dict(a) && keys(a).every(k => ['white','shade','side','duelN','kage','kindw'].includes(k)) &&
      list(a.white,k=>typeof k === 'string') && dict(a.shade) && dict(a.side) &&
      Number.isInteger(a.duelN) && a.duelN >= 0 && ['','won','calm'].includes(a.kage) &&
      (a.kindw === '' || has(C.KIND,a.kindw));
  };
  // v0.8.1 までの記録は、プレイを開始するときにだけ移す。取込元や他の章は書き換えない。
  F.restoreLantern = s => {
    const f=s.f;
    if(f.lanternScene===1)return;
    f.lanternScene=1;
    // 旧合図の途中なら、最初の呼びかけから試せるようにする。名札・経験・日付は戻さない。
    const steps=['w5','w5b','w5c','w5d'];
    if(steps.includes(s.step)){
      for(const id of steps){delete f['in_'+id];delete f['ok_'+id];}
      s.step='w5';
    }
    if(s.step==='j7'&&!f.answered)delete f.in_j7;
    if(s.step==='x1' && f.in_x1){
      const room=s.ents.lounge ||= {};
      room.marketLamp={s:{fire:1,up:1}};
    }
    delete f.signal;
    delete f.silhouette;
    for(const room of [s.ents.lounge,s.ents.tw7]){
      if(room)for(const key of ['lampRound','lampMoon','lampStar'])delete room[key];
    }
    // 過去に暗くしたり隠したりできた大灯りには初期の光を戻す。
    if(s.ents.tw7)delete s.ents.tw7.lampwindow;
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
      return kind === 'white' ? dict(v) && size(v) === 2 && v.ch === 1 && word(v.word) : Number.isInteger(v) && v >= 1 && v <= ch;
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
      let q, begun;
      await H.hold(async () => {
        await first.sides.gifts();
        if (H.save() !== 'ok') return;
        const r = S.look(), autumn = r.list[0];
        if (!S.cleared(autumn.state)) return;
        // べつの画面で もう冬が始まっていれば、上書きせずに つづきへ案内する。
        if (r.list[1].kind !== 'empty') { S.open(autumn); begun = true; return; }
        q = S.restart(r,2,H.chapters.get(2).carry(autumn.state));
        // 演出中の visibilitychange が、秋を最後に遊んだ章として書き戻すのを防ぐ。
        if (q) S.close();
      });
      if (q) return await H.begin(q.state,q);
      if (begun) { F.showPast(); return issue('第二章は、もう はじまっています。しるべから つづきへ 行けます。'); }
      if (S.check() !== 'conflict') issue('冬の記録を のこせませんでした。まだ、秋にいます。空き容量をたしかめて、しるべから もう一度どうぞ。');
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
    o.querySelector('.opts').insertAdjacentHTML('beforeend',button(back?'back':'review',back?'第二章の つづきへ':forward));
    if (back) bind(o,'back',()=>{
      if (moving || H.busy() || H.save() !== 'ok') return;
      const q = S.resume(S.look(),2);
      if (!q) return issue('第二章の記録を 開けません。設定から タイトルへ もどってください。');
      o.close();
      H.begin(q.state,q);
    });
    else bind(o,'review',review);
  };
  F.showPast = () => {
    $('#where').classList.toggle('past',S.inPast());
    if (!S.inPast() || H.S.autumnVisit) return;
    const o = locked('<h2>これは、もう おわった秋</h2><p>ここで得た力や 持ちものは、すすめている冬には とどきません。<br>第二章を はじめからにすると、この秋の 今を引きつぎます。</p><p>しるべから、第二章の つづきへ 行けます。</p><div class="opts">'+button('walk','秋を 歩く')+'</div>');
    bind(o,'walk',()=>{ H.S.autumnVisit = 1; H.save(); o.close(); });
  };
  F.page = back => {
    const col = S.collection();
    const label = (kind,k) => {
      switch (kind) {
        case 'words': return H.WORDS[k].kana;
        case 'tags': return C.tags[k].label;
        case 'side': return (first.sides.Q[k] || C.sides[k]).name;
        case 'rec': return H.laws.REC.concat(C.records).find(e=>e[0]===k)?.[1];
        case 'white': return first.sides.nameOf(k)+'（'+H.WORDS[col.white[k].word].kana+'）';
        case 'beasts': case 'calmed': return H.beasts[k].name;
        case 'mirages': return C.mirages[k].what;
        default: return H.things[k]?.name;
      }
    };
    const rows = keys(names).filter(k=>size(col[k])).map(kind=>{
      const list = keys(col[kind]).map(k=>label(kind,k)).filter(Boolean).map(U.esc).join('、');
      return '<div class="it"><b>'+names[kind]+'　'+size(col[kind])+'</b>'+list+'</div>';
    });
    const o = U.modal('<h2>コレクション</h2><p>秋と冬、ふたつの季節で 見つけたもの。</p><div class="list">'+rows.join('')+'</div><div class="opts">'+button('chapters','章をえらぶへ')+'</div>','wide');
    bind(o,'chapters',back);
  };
})(window.HV,window.Ch2);
