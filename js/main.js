/* はじまり：扉、はじめから・つづきから */
(function (H) {
  'use strict';
  const U = H.ui, G = H.stage, W = H.world, $ = H.$, store = H.store;
  const app = $('#app');
  let ttl = null, starting = false, notice = '', timer = 0, failed = false;

  // 保存の直後は戦いや会話が続くこともある。進行を止めない所で一度だけ知らせる。
  store.notify = result => {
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
      const o = U.modal('<h2>記録</h2><p>いま、記録が のこせません。このまま あそべますが、とじると ここからが きえてしまいます。</p><div class="opts"><button type="button" data-x class="btn gold">このまま あそぶ</button><button type="button" class="btn" data-copy>ファイルに ひかえる</button></div>');
      o.querySelector('[data-copy]').onclick = () => H.records.download(true);
    } else U.toast('記録できるように なりました。');
  }

  // 古い場所を空にしてから状態を渡す。通常の場所移動では呼ばない。
  function detach() {
    clearTimeout(timer); timer = 0; notice = ''; failed = false;
    $('#where').classList.remove('unsaved');
    H.audio.stop();
    W.scene = null; W.place = ''; W.ents = []; W.fighting = 0; H.bt = null;
    G.order = []; G.hot = G.amb = null; G.time = 'day'; G.tower7 = G.win7 = G.flash = G.shake = 0;
    H.fx.clear(); H.play.undo.length = 0; H.play._g = null; H.play.lvup = 0;
    U.closeCard(); U.hush(); U.history = []; H.sp.marks = []; U.clearSpell();
    for (const k of ['log','toast']) $('#' + k).replaceChildren();
    for (const b of document.querySelectorAll('.tool i')) b.hidden = true;
  }
  const messages = {
    blocked: 'この画面では、記録が のこせません。',
    future: 'もっと あたらしい版の 記録です。ページを 読みこみなおしてください。',
    broken: '記録が 読めません。もとの記録は、そのままです。'
  };
  H.title = () => {
    ttl?.remove(); H.lock = 1;
    $('#hud').hidden = $('#panel').hidden = true;
    detach(); W.scene = H.scenes.title;
    G.look(); G.snap(); G.resize(); H.audio.play('title');
    const r = store.title(), sv = r.state;
    const recovery = r.face && r.kind === 'broken' && store.read('bak').state;
    const primary = recovery ? '<button type="button" class="btn gold" data-g="recover">前に ひらいた時から つづける</button>' :
      sv ? '<button type="button" class="btn gold" data-g="cont">つづきから</button>' : '';
    const fresh = r.invalid ? '<button type="button" class="btn gold" data-g="choose">記録を たしかめる</button>' :
      r.kind === 'future' ? '<button type="button" class="btn" data-g="reload">読みこみなおす</button>' :
      r.pending ? '' : `<button type="button" class="btn ${primary ? '' : 'gold'}" data-g="new">はじめから</button>`;
    $('#fade').classList.remove('on');
    const note = r.pending ? '記録を うつせません。いまは 記録を のこせません。' : sv ? `Lv${H.gear.lvOf(sv.exp)}　おぼえた言葉 ${sv.words.length}　${H.scenes[sv.place]?.name || ''}` :
      r.invalid ? 'どの記録を ひらくか、たしかめてください。' : messages[r.kind] || '音が 出ます。イヤホンも おすすめ。';
    ttl = H.el('div', 'ttl', `<div class="binding">${H.coverLogo}<nav>${primary}${fresh}<button type="button" class="btn" data-g="opt">設定</button></nav></div><div class="m">${note}</div><small class="version">BEYOND 09　v0.4.0</small>`);
    app.appendChild(ttl);
    ttl.onclick = e => {
      const b = e.target.closest('[data-g]');
      if (!b || starting) return;
      H.audio.start(); H.audio.play('title'); H.audio.se('ok');
      if (b.dataset.g === 'opt') return H.book.opt(1);
      if (b.dataset.g === 'reload') return location.reload();
      const now = store.read();
      if (!store.same(now, r)) return H.title();
      if (b.dataset.g === 'choose') return H.records.choose(now);
      if (b.dataset.g === 'recover') {
        if (!store.recover(now)) return U.modal('<p>記録を もどせませんでした。</p>');
        const saved = store.read();
        return begin(saved.state, saved);
      }
      if (b.dataset.g === 'cont') {
        store.continue(now);
        return begin(now.state, now);
      }
      if (now.kind === 'empty') return begin(null, now);
      H.records.restart(now, source => begin(null, source));
    };
  };
  async function begin(sv, source = store.read()) {
    if (starting) return;
    starting = true;
    try {
      const fresh = !sv;
      await U.fade(1, 500);
      ttl?.remove(); ttl = null; detach();
      store.open(source);
      const next = sv || H.newState();
      next.ch ??= 1;
      H.chapters.select(next);
      H.S = next;
      if (fresh) H.S.step = H.story.steps[0].id;
      $('#hud').hidden = $('#panel').hidden = false; H.lock = 0;
      const place = H.S.place;
      await H.play.enter(place, { noTitle: 1, noStory: 1, fresh: 1, quick: fresh, dark: H.story.dark(place) });
      G.resize(); await H.story.enter(place); H.play.hud(); U.refresh(); H.save();
    } finally { starting = false; }
  }
  H.begin = begin; U.init(); G.init(); H.title();
  requestAnimationFrame(() => $('#prelude')?.remove());
  document.addEventListener('visibilitychange', () => {
    if (W.place && !H.noSave) {
      if (document.hidden && !H.busy()) H.save();
      else if (!document.hidden && store.check() === 'conflict') store.notify('conflict');
    }
    H.audio.hide?.(document.hidden);
  });
})(window.HV);
