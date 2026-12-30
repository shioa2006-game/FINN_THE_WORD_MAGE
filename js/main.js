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
    const kind = notice;
    notice = '';
    if (kind === 'conflict') {
      const o = U.modal('<h2>記録</h2><p>べつの画面で、この物語が さきへ すすんでいます。</p><div class="opts"><button type="button" data-x class="btn gold">あたらしいほうを ひらく</button></div>', '', '', () => H.title());
      o.querySelector('.x').remove();
    } else if (kind === 'failed') {
      U.modal('<h2>記録</h2><p>いま、記録が のこせません。このまま あそべますが、とじると ここからが きえてしまいます。</p><div class="opts"><button type="button" data-x class="btn gold">このまま あそぶ</button></div>');
    } else U.toast('記録できるように なりました。');
  }

  // 古い場所を空にしてから状態を渡す。通常の場所移動では呼ばない。
  function detach() {
    clearTimeout(timer); timer = 0; notice = ''; failed = false;
    H.audio.stop();
    W.place = ''; W.ents = []; W.fighting = 0; H.bt = null;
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
    const r = store.read(), sv = r.state;
    $('#fade').classList.remove('on');
    const note = sv ? `Lv${H.gear.lvOf(sv.exp)}　おぼえた言葉 ${sv.words.length}　${H.scenes[sv.place]?.name || ''}` :
      messages[r.kind] || '音が 出ます。イヤホンも おすすめ。';
    ttl = H.el('div', 'ttl', `<div class="binding">${H.coverLogo}<nav>${sv ? '<button type="button" class="btn gold" data-g="cont">つづきから</button>' : ''}<button type="button" class="btn ${sv ? '' : 'gold'}" data-g="new">はじめから</button><button type="button" class="btn" data-g="opt">設定</button></nav></div><div class="m">${note}</div><small class="version">BEYOND 09　v0.4.0</small>`);
    app.appendChild(ttl);
    ttl.onclick = e => {
      const b = e.target.closest('[data-g]');
      if (!b || starting) return;
      H.audio.start(); H.audio.play('title'); H.audio.se('ok');
      if (b.dataset.g === 'opt') return H.book.opt(1);
      const now = store.read();
      if (now.kind !== r.kind || now.raw !== r.raw) return H.title();
      if (b.dataset.g === 'cont') return begin(now.state, now);
      if (now.kind === 'empty') return begin(null, now);
      const text = sv ? 'いまの記録は 消えて、あたらしい物語が はじまります。よろしいですか？' :
        '記録を のこさずに、はじめから あそびますか？';
      const o = U.modal(`<h2>はじめから</h2><p>${text}</p><div class="opts"><button type="button" class="btn gold" data-x>やめる</button><button type="button" class="btn" data-y>はじめから はじめる</button></div>`);
      o.querySelector('[data-y]').onclick = q => {
        q.stopPropagation(); o.close();
        const check = store.read();
        if (check.kind !== now.kind || check.raw !== now.raw) return H.title();
        begin(null, check);
      };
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
      H.S = sv || H.newState();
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
