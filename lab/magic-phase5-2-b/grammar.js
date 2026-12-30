/* 第一章の入力と詠唱を通し、名札・写す字・行き先の条件を補う。 */
(function (H, M) {
  'use strict';
  const { ui: U, play: Y, sp: Q, stage: G, world: W, laws: L, lang, $, WORDS: words } = H;
  const tags = ['fin', 'lotta', 'nils', 'morten'];
  const extra = () => ({ who: null, to: null, letter: null, from: null, condition: null });
  let x = extra(), seconds = 0, last = null, casting = null;
  const positive = t => t.w === 'mira' && !t.neg;
  const copies = () => lang.read(Q.fx).list.some(positive);
  const source = () => U.targets().length === 1 ? U.targets()[0] : null;
  const destinations = condition => {
    const selected = condition ? L.targets(U.pool(), { sel: condition }) : [W.get(Q.to)];
    return selected.filter(e => e && e !== source());
  };
  const { needTo, refresh, cost, clearSpell, candidates, over, under } = U;
  U.needTo = (list = lang.read(Q.fx).list, targets) => needTo(list, targets) || !!Q.who && list.some(positive);
  U.cost = () => cost() + (x.condition?.length || 0);
  U.clearSpell = () => {
    x = extra(); last = null; seconds = 0;
    clearSpell();
  };
  // お手本を見直す間は、生徒の呪文と写しの時計を預かる。
  U.suspendSpell = () => {
    const state = {x,last,seconds,q:{...Q},multi:U.multi,inspect:U.inspect};
    return () => {
      ({x,last,seconds} = state);
      U.multi = state.multi; U.inspect = state.inspect;
      Object.assign(Q,state.q);
      if (last) U.remember(last.spell);
      U.refresh();
    };
  };
  // 道具を写すもとにした場合も、実際の接地点から字を飛ばす。
  H.chars.tip = e => ({ x: 0, y: -G.dim(e)[1] / 2 });
  const hint = text => { H.audio.se('ng'); U.tip(text); };

  function names(slot) {
    const to = slot === 'to';
    const o = U.modal(`<h2>名札帳<small>${to ? 'どこへ' : 'どれを'}　本人が書いた名札だよ</small></h2>
      <div class="signatures">${tags.map(id => `<button data-tag="${id}" class="btn">
        <canvas width="230" height="236"></canvas>${W.get(id).name}</button>`).join('')}</div>`);
    for (const b of o.querySelectorAll('[data-tag]')) {
      const id = b.dataset.tag, e = W.get(id);
      const c = $('canvas', b).getContext('2d'), portrait = L.make(e.d,id);
      const scale = 215 / G.dim(portrait)[1];
      c.translate(115, 224); c.scale(scale, scale); H.castArt.draw(c, portrait, 1);
      b.onclick = ev => {
        ev.stopPropagation();
        if (to && U.targets().includes(e)) { $('h2 small',o).textContent = '行き先は別の人にしよう。'; return; }
        U.multi = U.inspect = false;
        Q.pop = null; Q.focus = 'fx';
        if (to) { Q.to = x.to = id; x.condition = null; }
        else {
          Q.who = {id}; x.who = id;
          if (id === Q.to) Q.to = null;
        }
        U.closeCard(); o.close(); Y.preview(); H.audio.se('page');
        U.say(e, e.s.hid ? (id === 'nils' ? '……ぼくなら、ここだよ。' : 'ここ、ここ！') :
          ({fin:'ぼくの名札だ。',lotta:'はーい、ロッタだよ！',nils:'うん、聞こえるよ。',morten:'おや、わしかい？'})[id], 2300);
        if (!to && copies()) pickLetter();
      };
    }
  }
  function pickLetter(force = false) {
    const from = source(), options = M.options(from);
    if (!from) return hint('「どれを」で、写すもとを一つえらぼう。');
    if (!options.length) return hint(from.name + 'に写せる字がないよ。いのちや名前は写せない。');
    const choose = w => {
      x.letter = w; x.from = from.id;
      Q.focus = Q.to ? 'fx' : 'to'; U.refresh();
      if (!Q.to) U.tip(words[w].kana + 'を写すよ。「どこへ」に相手をえらぼう。');
    };
    if (options.length === 1 && !force) return choose(options[0]);
    const o = U.modal(`<h2>${from.name}から、どの字を写す？<small>一つだけ。もとの字は消えないよ。</small></h2>
      <div class="letters">${options.map(w => `<button class="btn" data-letter="${w}">
        ${H.inlay.mark(w)}<b>${words[w].kana}</b>${words[w].noun}${H.knows(w) ? '' : '（借りる）'}</button>`).join('')}</div>`);
    for (const b of o.querySelectorAll('[data-letter]')) b.onclick = ev => {
      ev.stopPropagation(); o.close(); choose(b.dataset.letter);
    };
  }

  function conditions() {
    const a = x.condition?.slice() || [];
    const o = U.modal(`<h2>どこへ　言葉でえらぶ<small>写すもとを除いて、当てはまるものへ</small></h2>
      <p class="result"></p><div class="conditions"></div><div class="confirm">
      <button class="btn" data-back>１字けす</button><button class="btn gold" data-accept>行き先を決める</button></div>`,'wide');
    function paint() {
      const to = destinations(a), {dangling} = lang.read(a);
      const neg = lang.read([...a,'ruf']).list.at(-1).neg;
      $('.result',o).textContent = lang.phrase(a) + '　' + (dangling ? 'もう一語つづけよう' :
        to.length ? '→ ' + to.map(e => e.s.hid ? '影' : e.name).join('、') : '当てはまるものがないよ');
      $('[data-accept]',o).disabled = !to.length || dangling;
      $('[data-back]',o).disabled = !a.length;
      $('.conditions',o).innerHTML = H.WORD_ORDER.filter(H.knows).map(w =>
        `<button class="btn" data-cond="${w}" aria-pressed="${a.includes(w)}" ${cost()+a.length >= H.gear.hero(H.S).breath?'disabled':''}>
          ${H.inlay.mark(w)}<b>${words[w].kana}</b><small>${(neg ? words[w].nas : words[w].as) || '打ち消す'}</small></button>`).join('');
    }
    paint();
    $('.conditions',o).onclick = ev => {
      const b = ev.target.closest('[data-cond]');
      if (b) { a.push(b.dataset.cond); H.audio.se('tap'); paint(); }
    };
    $('[data-back]',o).onclick = () => { a.pop(); paint(); };
    $('[data-accept]',o).onclick = ev => {
      ev.stopPropagation(); x.to = null; x.condition = a;
      Q.to = destinations(a)[0].id; Q.focus = 'fx'; o.close(); Y.preview();
    };
  }
  // 人や物をじかに選び直したら、前の名札・条件を外す。
  const touch = H.onStage;
  H.onStage = e => {
    if (!e || U.inspect || H.busy()) return touch(e);
    const to = Q.focus === 'to' || U.needTo() && !Q.to;
    if (to) {
      if (copies() && !x.letter && source()) return pickLetter();
      if (copies() && U.targets().includes(e)) return hint('「どこへ」は別の相手にしよう。');
      x.condition = x.to = null;
    } else if (!Q.who?.sel) x.who = null;
    touch(e);
    if (!to && copies() && source() === e) pickLetter();
  };
  U.candidates = list => {
    candidates(list);
    if (Q.focus === 'to' && copies() && $('#over h2')) $('#over h2').textContent = 'どこへ 写す？';
  };
  const button = (label, attr) => `<button type="button" class="sw extra" ${attr}>${label}</button>`;
  U.refresh = () => {
    if (!$('#panel .who')) return refresh();
    const mirror = copies(), from = source();
    if (x.who !== Q.who?.id || Q.who?.ids) x.who = null;
    if (x.to !== Q.to) x.to = null;
    if (!mirror || !Q.to) x.condition = null;
    if (!mirror || from?.id !== x.from || !M.options(from).includes(x.letter)) x.from = x.letter = null;
    if (mirror && from && M.options(from).length === 1) {
      x.from = from.id; x.letter = M.options(from)[0];
    }
    if (x.condition) Q.to = destinations(x.condition)[0]?.id || null;
    refresh();
    if (H.practice.number >= 3) {
      $('.who label').insertAdjacentHTML('beforeend',button('名札帳','data-names="who"'));
      if (!$('.to').hidden) $('.to label').insertAdjacentHTML('beforeend',button('名札帳','data-names="to"'));
    }
    if (x.who && $('.who .pt')) $('.who .pt').textContent = '名札・' + W.get(x.who).name + ' ×';
    if (x.to) $('.to .in').textContent = '名札・' + W.get(x.to).name;
    if (x.who || x.to) {
      const line = $('#panel .tr .ln');
      if (x.who && W.get(x.who).s.hid) line.textContent = line.textContent.replace('影',W.get(x.who).name);
      if (x.to && W.get(x.to).s.hid) line.textContent = line.textContent.replace('影へ',W.get(x.to).name+'へ');
    }
    if (!mirror || !Q.who) return;
    const to = destinations(x.condition), w = x.letter;
    const dest = x.condition ? lang.phrase(x.condition) + '（'+to.length+'）' :
      x.to ? W.get(x.to).name : to.length ? (to[0].s.hid ? '影' : to[0].name) : 'どこか';
    $('.to label').insertAdjacentHTML('beforeend',button('条件','data-condition'));
    if (x.condition) $('.to .in').textContent = dest;
    $('.fx .in').insertAdjacentHTML('beforeend',button(w ? '写す字・'+words[w].kana : '字をえらぶ','data-select'));
    const name = from ? from.s.hid && !x.who ? '影' : from.name : 'もと一つ';
    const action = lang.deed(Q.fx,dest).replaceAll('写す',dest+'へ写す').replaceAll('写して',dest+'へ写して');
    const err = !from ? '写すもとは一つにしよう。' : !M.options(from).length ? name+'に写せる字がないよ。名前といのちは写せない。' :
      !w ? '「字をえらぶ」で写す字を一つ決めよう。' :
      x.condition && needTo() ? 'ヴェルの行き先は一つ。別々の文で試そう。' :
      Q.to && !to.length ? '別のものに写そう。' : '';
    $('#panel .tr .ln').textContent = err || '「'+name+'の'+words[w].kana+'を、'+action+'」';
    if (err) {
      const b = $('.cast'); b.dataset.no = err; b.classList.remove('ready');
      $('small',b).textContent = '文をたしかめる';
    }
  };

  // 入力済みの文を使い回すときにも、元と字と行き先を再検査する。
  $('#panel').addEventListener('click', ev => {
    if (H.busy()) return;
    const b = ev.target.closest('button');
    if (b?.matches('[data-s=repeat]') && last) x = structuredClone(last.extra);
    if (!b?.matches('.extra')) return;
    ev.stopPropagation(); U.closeCard(); Q.pop = null;
    H.audio.se('open');
    if (b.dataset.names) names(b.dataset.names);
    if (b.hasAttribute('data-condition')) conditions();
    if (b.hasAttribute('data-select')) pickLetter(true);
  },true);
  document.addEventListener('click', ev => {
    if (H.busy()) return;
    if (ev.target.closest('.tile[data-w=mira]') && Q.focus !== 'who' && copies()) pickLetter();
    if (ev.target.closest('[data-s=repeat]') && copies() && !x.letter) pickLetter();
  });
  const {cast, fly, applyWord, tell} = Y;
  Y.record = () => {}; // 実習では経験・褒賞を記録しない。
  Y.cast = async () => {
    if (H.busy() || $('.cast').dataset.no) return;
    last = {extra:structuredClone(x), spell:U.spell()};
    H.practice.address = {subject:x.who, destination:x.to, group:!!x.condition};
    casting = { letter:x.letter, to:destinations(x.condition), from:source() };
    try { await cast(); } finally { casting = null; }
  };
  Y.fly = async (w, targets, neg) => {
    const actor = W.get(H.practice.demo ? 'morten' : 'fin');
    if (H.practice.demo) {
      W.get('fin').cast = 0;
      actor.cast = 1;
      U.say(actor,lang.kana([...(neg?['non']:[]),w])+'！',1200);
    }
    if (w !== 'mira' || neg) return fly(w,targets,neg,actor);
    await fly('mira',targets,false,actor);
    await fly(casting.letter,casting.to,false,casting.from);
  };
  Y.applyWord = async (targets, tok, to) => {
    if (tok.w !== 'mira') {
      const rows = await applyWord(targets,tok,to);
      for (const r of rows) M.sync(r.e);
      return rows;
    }
    return (tok.neg ? targets : casting.to).map(e => {
      const result = tok.neg ? M.clear(e) : M.copy(casting.from,e,casting.letter,seconds);
      const ev = result.ev;
      G.poke(e,result.ok ? .17 : .06, result.ok ? 0 : 6);
      if (L.EV[ev]) H.fx.ev(ev,H.objects.impact(e));
      H.castArt.react(e,ev);
      return {e,tok,ev,message:result.text};
    });
  };
  Y.tell = rows => {
    if (!rows[0]?.message) return tell(rows);
    U.log(rows.map(r=>r.message).slice(0,3));
  };
  const { snap, back } = W;
  W.snap = () => {
    const z = snap();
    z.seconds = seconds;
    for (const q of z) q.copies = structuredClone(q.e.copies);
    return z;
  };
  W.back = z => {
    back(z); seconds = z.seconds;
    for (const q of z) q.e.copies = q.copies;
  };
  let stamp = performance.now();
  setInterval(() => {
    const now = performance.now(), elapsed = (now-stamp)/1000; stamp = now;
    if (document.hidden || H.busy() || H.practice.demo || $('#over.on,#top.on')) return;
    seconds += elapsed;
    if (M.tick(W.ents,seconds)) {
      U.closeCard(); U.refresh(); U.log('時間がたって、写した字が薄れた。');
    }
  },200);
  // 一人目は本編が描く。「どこへ」に当てはまる残りにも同じ水色の輪をつける。
  U.under = (c,t) => {
    under(c,t);
    if (!x.condition) return;
    for (const e of destinations(x.condition).slice(1)) {
      const b = G.box(e);
      c.save(); c.setLineDash([12,8]); c.lineDashOffset = -40*t;
      H.pen.e(c,b.x,b.y+2,Math.max(36,b.w*.66),Math.max(12,b.w*.18),null,'#4ad0d8',5);
      c.restore();
    }
  };
  U.over = (c,t) => {
    over(c,t);
    for (const e of W.ents) {
      if (!e.s.mira) continue;
      const b = G.box(e);
      let y = b.y + 17;
      for (const [w,copy] of Object.entries(e.copies)) {
        const label = words[w].kana + ' ' + Math.ceil(copy.until-seconds) + '秒';
        c.save(); c.font = H.pen.font(20,800); c.textAlign = 'center';
        const width = c.measureText(label).width + 24;
        c.beginPath(); c.roundRect(b.x-width/2, y-16, width, 31, 12);
        c.fillStyle = '#172947ed'; c.fill(); c.strokeStyle = '#97f0ec'; c.lineWidth=2; c.stroke();
        c.fillStyle = '#ddfffd'; c.fillText(label,b.x,y+6); c.restore();
        y += 32;
      }
    }
  };
})(window.HV, window.Mira);
