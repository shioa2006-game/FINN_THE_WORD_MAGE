/* はじまり：扉、はじめから・つづきから */
(function (H) {
  'use strict';
  const U = H.ui, G = H.stage, W = H.world, $ = H.$, store = H.store;
  const app = $('#app');
  let ttl = null, starting = false, notice = '', timer = 0, failed = false;

  // 保存の直後は戦いや会話が続くこともある。進行を止めない所で一度だけ知らせる。
  store.notify = result => {
    if (result === 'ok') H.flow?.schedule();
    if (H.noSave || ttl || notice === 'conflict') return;
    if (result === 'conflict') notice = result;
    else if (failed !== (result === 'failed')) {
      failed = !failed;
      notice = result;
    } else return;
    if (!timer) timer = setTimeout(inform, 60);
  };
  function inform() {
    timer = 0;
    if (!notice || ttl) return;
    if (starting || H.busy() || W.fighting || $('#over.on,#top.on') || document.hidden) {
      timer = setTimeout(inform, 250);
      return;
    }
    $('#where').classList.toggle('unsaved',failed);
    const kind = notice;
    notice = '';
    if (kind === 'conflict') {
      const o = U.modal('<h2>記録</h2><p>べつの画面で、この物語が さきへ すすんでいます。</p><div class="opts"><button type="button" data-x class="btn gold">あたらしいほうを ひらく</button></div>', '', '', () => H.title());
      o.querySelector('.x').remove();
    } else if (kind === 'failed') {
      const o = U.modal('<h2>記録</h2><p>いま、記録が のこせません。このまま あそべますが、とじると ここからが きえてしまいます。</p><div class="opts"><button type="button" data-x class="btn gold">このまま あそぶ</button><button type="button" class="btn" data-copy>ファイルに 書き出す</button></div>');
      o.querySelector('[data-copy]').onclick = () => H.records.download(true);
    } else U.toast('記録できるように なりました。');
  }

  // 古い場所を空にしてから状態を渡す。通常の場所移動では呼ばない。
  function detach() {
    clearTimeout(timer); timer = 0; notice = ''; failed = false;
    $('#where').classList.remove('unsaved');
    H.audio.stop();
    H.flow?.detach(); H.coverSeason();
    W.scene = null; W.place = ''; W.ents = []; W.fighting = 0; H.bt = null;
    G.order = []; G.hot = G.amb = null; G.time = 'day'; G.tower7 = G.win7 = G.flash = G.shake = 0;
    H.fx.clear(); H.play.undo.length = 0; H.play._g = null; H.play.lvup = 0;
    U.closeCard(); U.hush(); U.history = []; H.sp.marks = []; U.clearSpell();
    for (const k of ['log','toast']) $('#' + k).replaceChildren();
    for (const b of document.querySelectorAll('.tool i')) b.hidden = true;
  }
  const messages = {
    blocked: 'この画面では、記録が のこせません。',
    unavailable: '冬の物語を 読みこめませんでした。記録は、そのままです。',
    future: 'もっと あたらしい版の 記録です。ページを 読みこみなおしてください。',
    broken: '記録が 読めません。もとの記録は、そのままです。',
    retired: '古い冬の記録です。第一章から 始められます。',
    choose: 'どの記録を つづけるか、たしかめてください。',
    empty: '音が 出ます。イヤホンも おすすめ。'
  };
  H.title = () => {
    ttl?.remove(); H.lock = 1;
    $('#hud').hidden = $('#panel').hidden = true;
    detach(); W.scene = H.scenes.title;
    G.look(); G.snap(); G.resize(); H.audio.play('title');
    const r = store.title(), now = r.now, sv = now?.state || now?.saved.state;
    H.coverSeason(sv);
    const button = (id,text,gold) => `<button type="button" class="btn${gold ? ' gold' : ''}" data-g="${id}">${text}</button>`;
    // 読みこみなおすまで、どの記録にも触れない。
    const shut = ['future','unavailable'].includes(r.kind);
    const menu = shut ? [button('reload','読みこみなおす',1)] : r.kind === 'choose' ? [button('choose','記録を たしかめる',1)] : [
      sv ? button(now.state ? 'cont' : 'recover', now.state ? 'つづきから' : '前に ひらいた時から つづける',1) : button('new','はじめから',1),
      button('chapters','章をえらぶ'), button('data','セーブデータ管理')
    ];
    if (r.kind !== 'unavailable') menu.push(button('opt','設定'));
    $('#fade').classList.remove('on');
    const lost = r.list.some(q => q.kind === 'broken' && q !== now) ? '　読めない記録が あります' : '';
    const note = r.pending ? '記録を うつせません。いまは 記録を のこせません。' : sv ? H.chapters.name(sv.ch)+'　'+H.records.state(now)+'　おぼえた言葉 '+sv.words.length+lost : messages[r.kind];
    ttl = H.el('div','ttl',`<div class="binding">${H.coverLogo}<nav>${menu.join('')}</nav></div><div class="m">${note}</div><small class="version">BEYOND 09　v0.8.10</small>`);
    if (sv) $('.chapter',ttl).textContent = H.chapters.name(sv.ch)+'　'+H.chapters.get(sv.ch).title;
    if (r.kind === 'unavailable') $('.chapter',ttl).textContent = 'つづきの 物語';
    app.appendChild(ttl);
    ttl.onclick = e => {
      const b = e.target.closest('[data-g]');
      if (!b || starting) return;
      H.audio.start(); H.audio.play('title'); H.audio.se('ok');
      const id = b.dataset.g;
      if (id === 'opt') return H.book.opt(1);
      if (id === 'reload') return location.reload();
      // 扉を出してから別の画面で進んでいたら、先に表示を改める。
      if (!store.same(r)) return H.title();
      if (id === 'choose') return H.records.choose(r);
      if (id === 'chapters') return H.menu.chapters(r);
      if (id === 'data') return H.records.manage(r);
      if (id === 'new') return H.menu.start(r,1);
      H.menu.open(r,now.n);
    };
  };
  async function begin(sv, source = store.read(sv?.ch ?? 1), fresh = !sv) {
    if (starting) return;
    starting = true;
    H.lock = 1;
    try {
      // 第一章を新しく始めるときだけ、扉が閉まる間に冒頭の原画を読み始める。
      if (fresh && (sv?.ch ?? 1) === 1) H.movie?.prepare('words');
      await U.fade(1, 500);
      ttl?.remove(); ttl = null; detach();
      store.open(source);
      const next = sv || H.newState();
      next.ch ??= 1;
      if(next.ch===2)H.flow.restoreLantern(next);
      H.chapters.select(next);
      H.S = next;
      $('#where').classList.toggle('past',store.inPast());
      if (fresh) H.S.step = H.story.steps[0].id;
      $('#hud').hidden = $('#panel').hidden = false; H.lock = 0;
      const place = H.S.place;
      await H.play.enter(place, { noTitle: 1, noStory: 1, fresh: 1, quick: fresh, dark: H.story.dark(place) });
      G.resize(); await H.story.enter(place); H.play.hud(); U.refresh(); H.save();
      H.flow?.showPast();
    } finally { starting = false; }
  }
  H.begin = begin; U.init(); G.init(); H.title();
  requestAnimationFrame(() => $('#prelude')?.remove());
  document.addEventListener('visibilitychange', () => {
    if (W.place && !H.noSave) {
      // 第二章の任意戦は勝った時だけ道具を消費する。手番待ちでも戦闘前の記録を保つ。
      if (document.hidden && !H.busy() && !(W.fighting && H.bt?.opt.optional)) H.save();
      else if (!document.hidden && store.check() === 'conflict') store.notify('conflict');
    }
    H.audio.hide?.(document.hidden);
  });
})(window.HV);
