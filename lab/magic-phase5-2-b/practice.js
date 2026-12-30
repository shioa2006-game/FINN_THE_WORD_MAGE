/* モルテン先生の単発授業。シナリオ、成長、保存、場所の移動は持ち込まない。 */
(function (H) {
  'use strict';
  const { world: W, ui: U, stage: G, play: Y, $ } = H;
  const room = H.practice = { number:1, demo:false };
  const essential = 'ruf ig ak non sil sana vel ami tor nil'.split(' ');
  const nav = $('#lesson'), demo = $('#demo'), pointer = $('#pointer');
  let unit, mode = 15, passed = false, extra = false, level = 0, generation = 0;
  let paused = false, resume = null;
  const stamps = new Set();
  const speaker = (line, ms) => U.say('morten', line, ms || 5500);
  const controls = (id, label) => `<button type="button" class="tool" id="${id}">${label}</button>`;
  function hud() {
    const number = room.number;
    $('#where b').textContent = `実習 ${number} / 10　${unit.title}${extra ? '・応用' : ''}`;
    $('#where span').textContent = (passed ? 'できた！　' : '') + (extra ? unit.try : unit.goal);
    nav.classList.toggle('done', passed);
    nav.innerHTML = controls('show','お手本') +
      (passed ? (!extra && unit.more ? controls('more','応用へ') : '') : controls('hint','ヒント')) +
      controls('retry','やり直す') +
      (number < 10 ? controls(passed?'next':'skip',passed?'次へ ›':'スキップ') : '');
  }
  const props = {
    book:'book', cup:'teacup', p1:'pot', p2:'pot', lamp:'rlamp', candle:'candle', stone:'stone'
  };
  function classroom() {
    W.place = 'class'; W.scene = H.scenes.class;
    W.ents = []; W.fighting = 0; G.hot = null; G.order = [];
    for (const [id, x, y] of [['fin',541,630],['lotta',189,593],['nils',361,603],['morten',1314,587]]) {
      const member = id==='morten' ? {} : { tags:'vita ami', trueFriend:1, staff:id==='fin'?'plain':undefined };
      W.add(H.thing(id,id,x,y,member));
    }
    const final = room.number === 10;
    const points = final ? [[778,429],[945,429],[1110,429],[897,618],[731,618],[1074,618],[1424,620]] :
      unit.props.length===1 ? [[910,429]] :
      unit.props.includes('p1') ? (room.number===8 ? [[927,429],[784,618],[1052,618]] : [[784,618],[1052,618]]) :
      unit.props.length===2 ? [[825,429],[1050,429]] : [[770,429],[945,429],[1110,429]];
    unit.props.forEach((id,i) => {
      const e = W.add(H.thing(props[id], id, ...points[i]));
      if (id === 'p1' || id === 'p2') e.name = (id==='p1'?'左':'右')+'の鉢植え';
      if (id === 'candle') { e.s.fire = e.s.light = 1; e.d.t = '火と光の字を持つろうそく。'; }
    });
    unit.setup?.();
    H.fx.clear(); H.magic.reset(); G.look(); G.snap();
  }
  const restart = (number, more = false, show = false) => {
    demo.classList.remove('end'); generation++; room.number = number; unit = H.lessons[number-1];
    extra = more; passed = false; level = 0; room.demo = show;
    pointer.hidden = true; demo.hidden = !show; $('#stop').disabled = false;
    paused = false; $('#pause').textContent = '一時停止';
    $('#app').classList.toggle('showing',show);
    $('#over.on')?.close(false);
    U.hush(); U.closeCard(); $('#log').replaceChildren(); $('#toast').replaceChildren();
    H.S = H.newState(); H.S.place = 'class'; H.S.exp = 640;
    if (show) H.S.f.read1 = 1;
    H.S.words = H.WORD_ORDER.filter(w => w==='mira' ? number >= 6 :
      !(number===9 && w==='tera') && (mode===15 || essential.includes(w)));
    Y.undo = []; classroom(); H.sp.marks = []; U.clearSpell(); hud();
    if (show) demonstrate(generation);
    else speaker(extra ? '相手や言葉を変えて、やってごらん。' : unit.intro);
  };
  function replay() {
    const previous = { actors:W.ents, student:H.S, undo:Y.undo, passed, level, spell:U.suspendSpell() };
    resume = () => {
      W.ents = previous.actors; G.order = [];
      H.S = previous.student; Y.undo = previous.undo;
      passed = previous.passed; level = previous.level;
      previous.spell(); hud();
    };
    restart(room.number,extra,true);
  }
  function menu() {
    const o = U.modal(`<h2>モルテン先生の魔法実習<small>授業をえらぶと、教材はもとに戻るよ</small></h2>
      <div class="units">${H.lessons.map((q,i) => `<button class="btn ${i+1===room.number?'gold':''}"
      data-lesson="${i+1}">${i+1}　${q.title} ${stamps.has(mode+'-'+i)?'✓':''}</button>`).join('')}</div>
      <div class="confirm">第一章の手札　${[15,10].map(n=>`<button class="btn ${mode===n?'gold':''}" data-mode="${n}">${n}語</button>`).join('')}</div>
      <p class="hintx">手札の変更は検証用。どちらでも最後まで遊べます。記録はこの画面を閉じるまで。</p>`, 'wide');
    for (const b of o.querySelectorAll('[data-lesson],[data-mode]')) b.onclick = ev => {
      ev.stopPropagation(); o.close();
      if (b.dataset.mode) mode = +b.dataset.mode;
      restart(+b.dataset.lesson || room.number);
    };
  }
  const open = H.book.open;
  H.book.open = (tab='word') => {
    open(tab);
    for (const b of document.querySelectorAll('[data-tb]')) if (!['word','log'].includes(b.dataset.tb)) b.remove();
  };
  H.sides.nextFor = () => '';
  H.book.guide = menu;
  H.book.opt = () => {
    const o = U.modal(`<h2>実習の設定</h2><div class="opts"><button class="btn" id="sound">効果音　${H.opts.se?'あり':'なし'}</button>
      <button class="btn" id="calm">演出を抑える　${H.opts.calm?'入':'切'}</button><button class="btn" id="settings">授業・手札の選択</button></div>`);
    $('#sound').onclick = () => { H.opts.se = H.opts.se ? 0 : .8; H.audio.vol(); o.close(); };
    $('#calm').onclick = () => { H.opts.calm = !H.opts.calm; o.close(); };
    $('#settings').onclick = () => { o.close(); menu(); };
  };
  H.story = {
    talk(e) {
      U.say(e, e.id==='morten' ? unit.intro : {lotta:'あたしはロッタ！',nils:'ぼくはニルス。よろしくね。'}[e.id]);
    },
    check(reason, results, spell) {
      if (room.demo || passed || reason !== 'cast') return;
      if (!(extra ? unit.more() : unit.test())) {
        const s = id => W.get(id)?.s;
        if (room.number===7 && s(extra?'book':'cup').fire) speaker('イグは火だね。光だけなら、どの字かな？');
        else if (room.number===10 && (s('stone').up || s('stone').light))
          speaker(s('stone').light ? '石が光ったね。あと、うかべばいい。' : '石がうかんだね。あとは光だ。');
        else if (room.number===4 && !s(extra?'nils':'lotta').hid) speaker('二人のうち、もう一人は隠れたままだよ。');
        else if (!results.some(r=>H.laws.EV[r.ev]?.bad)) speaker(extra ? unit.try : unit.goal);
        return;
      }
      passed = true; stamps.add(mode+'-'+(room.number-1)); hud();
      H.audio.se('ok'); H.castArt.cue(W.get('morten'),'joy',1,'happy');
      // お手本と違う解き方は、達成を認めたうえで別の道も紹介する。
      const via = room.address;
      if (room.number===2 && !spell.who.sel) return speaker('できた！ 「言葉で えらぶ」なら、草木をひとまとめにできるよ。');
      if ((room.number===3 || room.number===4) && !via.subject) return speaker('できた！ 名札で呼べば、姿が見えなくても返事が聞こえるよ。');
      if (room.number===5 && !via.destination) return speaker('届いたね！ 行き先には、受け取る人の名札も使えるよ。');
      if (room.number===8 && !via.group) return speaker('二つともできたね！ ミラの「どこへ」に条件を置く方法もあるよ。');
      const copied = results.some(r=>r.tok.w==='mira' && r.e.s.mira);
      speaker(room.number===10 ? 'お見事！ 教室はこのまま。自由に試してごらん。' :
        copied ? '写ったね。45秒で薄れるよ。ノン・ミラでも消せる。' :
        room.number>=6 ? 'そのやり方でもできたね。ミラでも試してみよう。' :
        extra ? 'そう、その調子！' : 'できたね！ 「応用へ」で、もう一問どうかな。');
    }
  };

  // 名札帳などの紙を開いた時も「自分で試す」が押せるように、再生中だけ紙の中に置く。
  const modal = U.modal;
  U.modal = (html,cls,layer,onClose) => {
    if (!room.demo) return modal(html,cls,layer,onClose);
    const paper = modal(html,cls,layer,() => { $('#app').append(demo); onClose?.(); });
    paper.append(demo); demo.inert = false;
    return paper;
  };
  const selectors = {
    '!':'.cast','?':'[data-sw=sel]', '=':'.box.fx',
    '#':'.who [data-names]', '>':'.to [data-names]', '%':'[data-condition]', '&':'[data-accept]'
  };
  function stepButton(key) {
    const attr = {'#':'tag','+':'letter','%':'cond'}[key[0]];
    return $(selectors[key] || (attr ? '[data-'+attr+'='+key.slice(1)+']' : '.tile[data-w='+key+']'));
  }
  function point(e,b) {
    let p;
    if (e) {
      const {cx,cy} = G.body(e);
      p = G.screen(cx,cy);
    } else {
      const rect = b.getBoundingClientRect(), x = rect.x+rect.width/2, y = rect.y+rect.height/2;
      p = G.view.port ? {x:y,y:innerWidth-x} : {x,y};
    }
    pointer.style.left = p.x+'px'; pointer.style.top = p.y+'px'; pointer.hidden = false;
  }
  async function demonstrate(ticket) {
    async function wait(ms) {
      await H.wait(ms);
      while (paused && ticket === generation) await new Promise(done => setTimeout(done,80));
    }
    const line = $('#demo div');
    const text = str => {line.textContent = str;};
    text(room.number===1 ? '最初に、本をうかべてみせよう。' : unit.intro);
    H.castArt.cue(W.get('morten'),'study',1.4);
    await wait(2200);
    for (const [i,step] of unit.steps.entries()) {
      if (ticket !== generation) return;
      const [key, msg] = step.split(' ');
      const e = key.startsWith('@') ? W.get(key.slice(1)) : null;
      const b = e ? null : stepButton(key);
      text((i+1)+' / '+unit.steps.length+'　'+msg);
      point(e,b);
      await wait(1650);
      if (ticket !== generation) return;
      pointer.hidden = true;
      if (e) H.onStage(e);
      else if (key === '!') {
        $('#stop').disabled = true;
        await Y.cast();
        W.get('morten').cast = 0;
        $('#stop').disabled = false;
      } else b.click();
      await wait(700);
    }
    if (ticket !== generation) return;
    text(room.number===10 ? '例はここまで。石のほうは自分で考えてごらん。' : 'できたね。次はきみの番だよ。');
    demo.classList.add('end');
  }
  // 実際のパネルを動かす間だけ、手動入力との混線を防ぐ。
  for (const name of ['pointerdown','pointerup','click','keydown']) document.addEventListener(name, ev => {
    if (!room.demo || !ev.isTrusted || ev.target.closest('#stop,#pause')) return;
    if (ev.key==='Escape') $('#stop').click();
    ev.preventDefault(); ev.stopImmediatePropagation();
  },true);
  $('#pause').onclick = ev => {
    ev.stopPropagation(); paused = !paused;
    $('#pause').textContent = paused ? '再開' : '一時停止';
  };
  $('#stop').onclick = ev => {
    ev.stopPropagation();
    $('#app').append(demo);
    restart(room.number,extra);
    resume?.(); resume = null;
    speaker(passed ? '続きから、好きなことを試してごらん。' :
      extra ? '今度は相手や言葉を変えてみよう。' : 'きみの番だよ。'+unit.goal);
  };
  nav.onclick = ev => {
    const id = ev.target.closest('button')?.id;
    if (!id || H.busy()) return;
    H.audio.start(); H.audio.se('page');
    if (id==='show') replay();
    if (id==='retry') restart(room.number,extra);
    if (id==='more') restart(room.number,true);
    if (id==='next' || id==='skip') restart(room.number+1,false,id==='next' && room.number<9);
    if (id==='hint') {
      const hints = extra ? unit.clues : unit.hints;
      speaker(hints[level % hints.length]); level++;
      $('#hint').textContent = level%2 ? 'もう一声' : 'ヒント';
    }
  };
  U.init(); G.init();
  $('#panel').hidden = false;
  $('#where i').textContent = '授業一覧 ›';
  $('[data-k=map]').remove();
  $('#hud').insertBefore(nav, $('#tools'));
  document.addEventListener('visibilitychange', () => H.audio.hide?.(document.hidden));
  restart(1); G.resize();
  requestAnimationFrame(() => $('#prelude')?.remove());
})(window.HV);
