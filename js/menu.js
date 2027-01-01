/* 扉の「章をえらぶ」。章のつづきと、章のはじめから。 */
(function (H) {
  'use strict';
  const M = H.menu = {}, S = H.store, R = H.records, $ = H.$;
  // 章の入口の景色。まだ先の出来事が分かる絵は使わない。
  const views = {
    1: g => { for (const layer of ['back','mid','front']) for (const paint of Garden[layer]()) { g.save(); paint(g); g.restore(); } },
    2: g => WinterGrounds.draw(g,'dorm',4,'first')
  };
  const drawn = new Map();
  function picture(canvas, n) {
    if (!drawn.has(n)) {
      const c = H.pen.canvas(1600,900);
      try { views[n]?.(c.getContext('2d')); } catch { /* 絵が描けなくても、章はえらべる */ }
      drawn.set(n,c);
    }
    canvas.getContext('2d').drawImage(drawn.get(n),0,140,1600,500,0,0,canvas.width,canvas.height);
  }
  const name = H.chapters.name, title = n => H.chapters.get(n).title;
  // 前の章をクリアした記録が読める時だけ、次の章をはじめられる。
  const ready = (r, n) => !!H.chapters.get(n) && (n === 1 || (!!H.flow?.ready() && S.cleared(r.list[n-2].state)));

  M.open = (r, n) => {
    const q = S.resume(r,n);
    if (q) return H.begin(q.state,q);
    return S.same(r) ? R.message('記録を もどせませんでした。') : H.title();
  };
  function begin(r, n) {
    const state = n === 1 ? H.newState() : H.chapters.get(n).carry(r.list[n-2].state);
    const q = S.restart(r,n,state);
    if (q) return H.begin(q.state,q,n === 1);
    if (!S.same(r)) return H.title();
    // 消すものがなければ、書けない環境でも始められる。のこせないことは遊びはじめてから知らせる。
    if (n === 1 && r.list.every(q=>q.kind === 'empty'))
      return H.begin(state,{kind:r.kind === 'blocked' ? 'blocked' : 'empty',n,raw:null},true);
    R.failed();
  }
  // over は「章をえらぶ」。確認はその上に重ね、やめた時に扉の元のボタンへ戻れるようにする。
  M.start = (r, n, over) => {
    const gone = r.list.filter(q=>q.n >= n && q.kind !== 'empty'), prev = r.list[n-2], go = () => { over?.close(); begin(r,n); };
    if (r.kind === 'blocked') return R.confirm('はじめから','<p>記録を のこさずに、はじめから あそびますか？</p>','はじめから はじめる',go);
    if (n === 1 && !gone.length) return go();
    const from = n === 1 ? '' : '<p>'+name(n-1)+'の いまの力と 持ちもの（Lv'+H.gear.lvOf(prev.state.exp,prev.state.ch)+'）を 引きついで はじめます。</p>';
    if (!gone.length) return R.confirm(name(n)+'　'+title(n),from+'<p>'+name(n-1)+'の記録は そのまま のこります。</p>','はじめる',go);
    const keep = n === 1 ? '' : '<h3>のこる記録</h3>'+R.list(r.list.slice(0,n-1));
    R.confirm(name(n)+'を はじめから','<h3>消える記録</h3>'+R.list(gone)+
      '<p class="warn">'+(H.flow ? (n === 1 ? 'コレクションも 消えます。' : 'この章から後で 見つけた コレクションも 消えます。') : '')+
      'もとには もどせません。<br>とっておく時は、さきに「セーブデータ管理」で ファイルに 書き出してください。</p>'+keep+from,
      '消して はじめから',go);
  };

  M.chapters = r => {
    const cards = [];
    for (const q of r.list) {
      const n = q.n;
      if (!H.chapters.get(n)) {
        // まだない章は、題も数も見せず、次の一つだけを知らせる。
        cards.push('<section class="chapter-card later" aria-disabled="true"><b>'+name(n)+'</b><p>'+(H.flow?.ready() ? 'まだ 書かれていません。' : 'いまは ひらけません。ページを 読みこみなおしてください。')+'</p></section>');
        break;
      }
      const s = q.state || q.saved?.state, some = q.kind !== 'empty', open = ready(r,n);
      const note = some ? R.state(q)+(s ? '<br>おぼえた言葉 '+s.words.length : '') :
        open ? 'いつでも はじめられます。' : name(n-1)+'を クリアすると ひらきます。';
      const b = (id,text,gold) => '<button type="button" class="btn'+(gold?' gold':'')+'" data-'+id+'="'+n+'">'+text+'</button>';
      cards.push('<section class="chapter-card'+(some || open ? '' : ' later')+'" data-chapter="'+n+'">'+
        (some || open ? '<canvas width="640" height="200" aria-hidden="true"></canvas>' : '')+
        '<b>'+name(n)+'　'+title(n)+'</b><p>'+note+'</p>'+(s || open ? '<div>'+
        (s ? b('resume',q.state ? 'つづきから' : '前に ひらいた時から',true) : '')+
        (open ? b('start','はじめから',!some) : '')+'</div>' : '')+'</section>');
    }
    const col = H.flow?.page && r.list[1].kind !== 'empty' ? '<div class="opts"><button type="button" class="btn" data-col>コレクション</button></div>' : '';
    const o = H.ui.modal('<h2>章をえらぶ</h2><div class="chapter-list">'+cards.join('')+'</div>'+col,'wide');
    for (const card of o.querySelectorAll('[data-chapter]')) {
      const cv = $('canvas',card);
      if (cv) picture(cv,+card.dataset.chapter);
    }
    for (const b of o.querySelectorAll('[data-resume],[data-start]')) b.onclick = e => {
      e.stopPropagation(); H.audio.se('page');
      if (S.same(r) && b.dataset.start) return M.start(r,+b.dataset.start,o);
      o.close();
      S.same(r) ? M.open(r,+b.dataset.resume) : H.title();
    };
    const c = $('[data-col]',o);
    if (c) c.onclick = e => { e.stopPropagation(); H.audio.se('page'); H.flow.page(()=>M.chapters(r)); };
  };
})(window.HV);
