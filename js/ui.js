/* 画面の部品：呪文のパネル、会話、札、ふきだし、知らせ */
(function () {
  'use strict';
  const HV = window.HV, P = HV.pen, G = HV.stage, W = HV.world, L = HV.laws, $ = HV.$, el = HV.el, U = HV.ui = {}; const WD = HV.WORDS, INK = P.INK;
  const esc = s => String(s).replace(/[&<>]/g, m => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;' }[m])); U.esc = esc;
  const se = n => HV.audio.se(n);
  const SVOICE = '<svg viewBox="0 0 24 24" class="gl" aria-hidden="true"><path d="M4 10v4M8 7v10M12 4v16M16 7v10M20 10v4" fill="none" stroke="#c0502a" stroke-width="2.4" stroke-linecap="round"/></svg>';
  // ---- 呪文の いまの かたち ----
  const {icon,mark}=HV.inlay;
  const trim='<div class="binding4" aria-hidden="true">'+icon('trim').repeat(2)+'</div>';
  const Q=HV.sp={who:null, fx:[], to:null, focus:'fx'};
  const winter=()=>HV.S?.ch===2 && HV.winterMagic;
  U.clearSpell=keep=>{
    if(!keep)Q.who=null;
    Q.fx=[];Q.to=null;Q.focus='fx';Q.pop=null;Q.letter=null;
    previous=null;U.multi=U.inspect=false;
    U.refresh();
  };
  U.spell=()=>winter()?winter().spell():{who:Q.who && (Q.who.id ? source(ids().slice()) : {sel:Q.who.sel.slice()}),fx:Q.fx.slice(),to:Q.to};
  // 条件もノンも一語。入力上限・予告と castG の消費は同じ数え方にそろえる。
  U.cost=()=>HV.battle.cost(Q);
  const allowance=hero=>W.fighting?HV.bt.breath:(hero||HV.gear.hero(HV.S)).breath;
  const pool=()=>W.ents.filter(e=>!e.gone&&!e.ghost&&!e.down&&!e.noPick);
  const targets=()=>{
    if(!Q.who)return [];
    if(winter() && winter().remote(Q.who))return winter().targets(Q.who);
    const all=pool();
    return Q.who.ids ? ids().map(id=>all.find(e=>e.id===id)).filter(Boolean) : L.targets(all,Q.who);
  };
  // 翻訳と詠唱では、その時点で読み取った命令と候補だけで判定する。回転のみなら行き先不要。
  U.needTo=(tokens=HV.lang.read(Q.fx).list,T)=>!!(winter()&&winter().needTo(tokens)) ||
    tokens.some(t=>t.w==='vel'&&!t.neg)&&(T||targets()).some(e=>!e.d.wheel);
  U.targets=targets;U.pool=pool;
  const chip=(t,i,mode)=>'<button type="button" class="chip" data-m="'+mode+'" data-i="'+i+'" aria-label="'+WD[t].kana+'を編集">'+mark(t)+'<b>'+WD[t].kana+'</b></button>';
  // 複数の指名は性質を使う授業が終わってから。戦闘は従来どおり、一体か性質で指定する。
  const mayGroup = () => !W.fighting && HV.access.group();
  const nameOf = e => e.s.hid ? '影' : e.name;
  const canSee = e => !e.gone && !e.ghost && !e.down && !e.noPick && !e.s.hid &&
    (!e.d.hideBy||HV.F(e.d.hideBy)) && (e.kind!=='shadow7'||HV.F('tower7')||HV.S.sight.nil?.includes('shadow7'));
  const source = ids => ids.length > 1 ? {id:ids[0], ids} : ids.length ? {id:ids[0]} : null;
  const ids = () => Q.who?.ids || (Q.who?.id ? [Q.who.id] : []);
  const setMode = () => {
    for(const k of ['marks','inspect','multi']){
      const b=$('[data-k='+k+']');
      if(!b)continue;
      b.setAttribute('aria-pressed',String(!!U[k]));
      if(k==='multi')b.hidden=!mayGroup();
    }
  };
  function select(e) {
    Q.pop=null; Q.focus='fx';
    const list=ids();
    Q.who=!e ? null : U.multi && mayGroup() ? source(list.includes(e.id) ? list.filter(x=>x!==e.id) : [...list,e.id]) : {id:e.id};
    if(!U.needTo() || ids().includes(Q.to))Q.to=null;
    U.closeCard(); U.refresh(); HV.play.preview();
    if(e&&winter()&&Q.focus!=='who'&&winter().copies())winter().pickLetter();
  }
  const expandCard=()=>{
    $('#card').classList.remove('peek');
    placeCard();
  };
  const inspect=e=>{HV.play.showCard(e,true);};
  U.point = e => {
    if(!e){
      if(Q.pop){Q.pop=null;U.refresh();return true;}
      U.inspect=false;select(null);return true;
    }
    if(U.inspect){U.inspect=false;setMode();se('page');inspect(e);return true;}
    if(Q.focus==='to' || U.needTo() && !Q.to){
      if(winter()&&winter().copies()&&!Q.letter){winter().pickLetter();return true;}
      if(!W.fighting && Q.who?.ids?.includes(e.id)){se('ng');U.tip('飛ばすものとは べつの場所を えらぼう。');return true;}
      return false;
    }
    if(U.multi && mayGroup()){se('tap');select(e);return true;}
    // 文を組んでからの指名では、獲得した語や調査イベントを暗黙に進めない。
    if(Q.fx.length && !Q.who?.sel && (HV.S.ch===2 || W.fighting || Q.who || e.mark!=='!')){
      se('tap');select(e);return true;
    }
    return false;
  };
  U.candidates = list => {
    if(HV.busy())return;
    const direct=list && list.length;
    const candidates=direct ? list.filter(e=>pool().includes(e)) : pool().filter(canSee);
    if(!candidates.length){U.tip('この場所には えらべるものがない。');return;}
    const title=Q.focus==='to'?(winter()&&winter().copies()?'どこへ 写す？':'どこへ 飛ばす？'):direct?'ここに重なるもの':'どれを えらぶ？';
    const buttons=candidates.map((e,i)=>{
      const twin=candidates.filter(o=>nameOf(o)===nameOf(e)).sort((a,b)=>a.x-b.x || a.y-b.y);
      const note=twin.length>1 ? ' ・左から'+(twin.indexOf(e)+1) : '';
      return '<button class="it" data-pick="'+i+'" aria-pressed="'+ids().includes(e.id)+'">'+esc(nameOf(e))+note+'</button>';
    });
    const modal=U.modal('<h2>'+title+'</h2><div class="list picker">'+buttons.join('')+'</div>');
    if(!direct&&winter())winter().candidates(modal);
    for(const b of modal.querySelectorAll('[data-pick]'))b.onclick=ev=>{
      ev.stopPropagation();
      modal.close();HV.onStage(candidates[+b.dataset.pick]);
    };
  };
  // 最後の入力を覚えるのは同じ舞台の間だけ。対象や状況が変われば詠唱条件を再確認する。
  let previous;
  U.remember = sp => { previous = sp; };
  function repeat(){
    if(!previous || W.fighting || HV.busy())return;
    if(!Q.who && previous.who.sel)Q.who={sel:previous.who.sel.slice()};
    Q.fx=previous.fx.slice();Q.to=winter()?null:previous.to;
    Q.focus='fx';Q.pop=null;
    const need=U.needTo();
    if(!need || ids().includes(Q.to) || !pool().some(e=>e.id===Q.to))Q.to=null;
    if(need&&!Q.to)Q.focus='to';
    U.closeCard(); U.refresh(); HV.play.preview();se('tap');
    if(winter()&&winter().copies()&&Q.who)winter().pickLetter();
  }
  function controls(k){
    if(k==='map')HV.book.map();
    else if(k==='book')HV.book.open();
    else if(k==='opt')HV.book.opt();
    else if(k==='marks')U.marks=!U.marks;
    else if(k==='inspect'){
      if(U.cardOf){if(!$('#card').classList.contains('peek'))U.closeCard();else expandCard();return;}
      if(targets().length===1){inspect(targets()[0]);return;}
      U.inspect=!U.inspect;
      if(U.inspect)U.tip('調べたい人やものを さわろう。');
    }else if(k==='multi'){
      if(!mayGroup())return;
      U.multi=!U.multi;U.inspect=false;U.closeCard();
      if(U.multi){if(Q.who?.sel)select(null);U.tip('押すと追加、もう一度で外せるよ。');}
      U.refresh();
    }
    setMode();
  }
  U.init = () => {
    $('#tools').innerHTML = ['marks:しるし','inspect:調べる','multi:複数','map:地図','book:魔法書','opt:設定'].map(q => {
      const [k,n]=q.split(':');
      return '<button type="button" class="tool" data-k="'+k+'" aria-label="'+n+'">'+(ICON[k]||icon(k==='marks'?'spark':k==='inspect'?'lens':'multi'))+'<span>'+n+'</span><i hidden></i></button>';
    }).join('');
    // 幕を出す前の押下が、背後のボタンや舞台への入力として届くのを防ぐ。
    for(const event of ['pointerdown','pointerup','click'])$('#app').addEventListener(event,e=>{
      const front=frontModal();
      if(front&&!front.contains(e.target)){e.preventDefault();e.stopImmediatePropagation();}
    },true);
    document.addEventListener('focusin',e=>{
      const front=frontModal();
      if(front&&!front.contains(e.target))focusModal(front);
    });
    $('#app').addEventListener('pointerdown',e=>{
      if(!e.target.closest('.tst.victory'))$('.tst.victory')?.remove();
      $('#log .tip')?.remove();
    },{capture:true});
    $('#log').setAttribute('role','status');
    $('#tools').onclick = e => { const b=e.target.closest('.tool'); if(!b||HV.busy())return; se('open');controls(b.dataset.k); };
    $('#where').insertAdjacentHTML('beforeend',icon('crest'));
    $('#where').onclick = () => { if (!HV.busy() && HV.book) { se('open'); HV.book.guide(); } };
    $('#panel').innerHTML = trim+'<div class="stat"></div><div class="mid"><div class="r1"><div class="boxes"><div class="box who" data-b="who"></div><div class="box fx" data-b="fx"></div><div class="box to" data-b="to" hidden></div></div><button type="button" class="cast">'+icon('seal')+'<b>となえる</b><small></small></button></div><button class="tr" type="button" data-s="translation"></button><div class="tiles"></div></div><div class="side"></div><div class="first">'+icon('crest').replaceAll('gold33','first-gold')+'<div><b>まだ知らない字を 見つけよう</b><p>人やものを さわって、同じ字が書かれたものを 三つ集めよう。</p></div><button data-s="guide">しるべを読む</button></div>';
    $('#panel').onclick = panelClick; document.addEventListener('keydown', key);
    $('#card').onclick = e => {
      const b=e.target.closest('[data-a]');if(!b)return;
      const a=b.dataset.a;
      if(a==='x'||a==='back'){se('tap');U.closeCard();return;}
      if(HV.busy())return;
      if(a==='more'){expandCard();se('page');return;}
      if(a==='aim'){se('tap');select(U.cardOf);return;}
      HV.play.cardAct(a,U.cardOf,b.dataset.w);
    };
    $('#talk').onclick = e => { const b = e.target.closest('button'); if (b && b.dataset.t === 'log') { U.showLog(); e.stopPropagation(); return; } if (b && b.dataset.t === 'ff') { U.ff = !U.ff; b.classList.toggle('on', U.ff); if (U.ff && U._next) U._next(); return; } if (b && b.dataset.c) { U._pick && U._pick(+b.dataset.c); return; } if (U._next) U._next(); };
    if(window.ResizeObserver){
      const layout=new ResizeObserver(()=>{
        G.resize();
        U.fitTiles();
        if(U.cardOf)placeCard();
      });
      layout.observe($('#panel'));
      layout.observe($('#app'));
      layout.observe($('#panel .tiles'));
    }
    document.fonts?.ready.then(()=>U.fitTiles());
  };
  const ICON = U.ICON = { del: '<svg viewBox="0 0 24 24"><path d="M9 6h11v12H9l-6-6zM12 9.500l5 5M17 9.500l-5 5" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round" stroke-linecap="round"/></svg>',
    map: '<svg viewBox="0 0 24 24"><path d="M3 6l6-2 6 2 6-2v14l-6 2-6-2-6 2zM9 4v14M15 6v14" fill="none" stroke="currentColor" stroke-width="1.900" stroke-linejoin="round"/></svg>', book: '<svg viewBox="0 0 24 24"><path d="M12 6C9 4 6 4 3 5v14c3-1 6-1 9 1 3-2 6-2 9-1V5c-3-1-6-1-9 1zM12 6v14" fill="none" stroke="currentColor" stroke-width="1.900" stroke-linejoin="round"/></svg>', opt: '<svg viewBox="0 0 24 24"><path d="M4 7h9M17 7h3M4 17h3M11 17h9" stroke="currentColor" stroke-width="2" stroke-linecap="round"/><circle cx="15" cy="7" r="2.500" fill="none" stroke="currentColor" stroke-width="2"/><circle cx="9" cy="17" r="2.500" fill="none" stroke="currentColor" stroke-width="2"/></svg>',
    undo: '<svg viewBox="0 0 24 24"><path d="M8 5L4 9l4 4M4 9h10a5 5 0 010 10H9" fill="none" stroke="currentColor" stroke-width="2.100" stroke-linecap="round" stroke-linejoin="round"/></svg>', hist: '<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="8.500" fill="none" stroke="currentColor" stroke-width="2"/><path d="M12 7v5l3.500 2" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>', breath: '<svg viewBox="0 0 24 24"><path d="M3 9h11a3 3 0 10-3-3M3 14h15a3 3 0 11-3 3M3 19h6" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>', bag: '<svg viewBox="0 0 24 24"><path d="M8 8V6a4 4 0 018 0v2M5 8h14l1 12H4z" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/></svg>', flag: '<svg viewBox="0 0 24 24"><path d="M6 21V4h12l-3 4 3 4H6" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/></svg>', run: '<svg viewBox="0 0 24 24"><path d="M4 12h12M11 6l6 6-6 6M20 5v14" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>',
  };
  function key(e) {
    if(e.defaultPrevented || e.ctrlKey || e.metaKey || e.altKey)return;
    const modal=frontModal();
    if(modal){
      // 開いたときの長押しで、すぐ「とじる」や次の解答まで押さない。
      if(e.repeat&&['Enter',' ','Escape'].includes(e.key)){e.preventDefault();return;}
      if(e.key==='Escape'){
        e.preventDefault();
        modal.querySelector('[data-x]')?.click();
      }else if(e.key==='Tab'){
        // 装備変更・誤答などで、開いたままボタンと有効状態が変わる。
        e.preventDefault();
        const list=modalControls(modal),i=list.indexOf(document.activeElement);
        const j=e.shiftKey?(i<=0?list.length-1:i-1):(i+1>=list.length?0:i+1);
        (list[j]||$('.sheet',modal)).focus();
      }else if(!modal.contains(e.target)){
        e.preventDefault();
        focusModal(modal);
      }
      return;
    }
    if(e.key==='Escape'){
      if(U.cardOf)U.closeCard();
      else if(Q.pop){Q.pop=null;U.refresh();}
      else if(U.inspect||U.multi){U.inspect=U.multi=false;setMode();}
      return;
    }
    if(e.key==='Enter'||e.key===' '){
      if(!$('#talk').hidden){
        if(!e.target.closest('#talk button')){e.preventDefault();U._next?.();}
        return;
      }
      // フォーカスされたボタンはブラウザーに任せる。詠唱と札の入力を二重に発生させない。
      if(e.key==='Enter'&&!HV.busy()&&!e.target.closest('button')&&!U.cardOf){
        e.preventDefault();
        $('.cast')?.click();
      }
    }
    if(e.key==='Backspace'&&!HV.busy()){
      e.preventDefault();
      if(U.cardOf)U.closeCard();else del();
    }
  }
  function del() { const a = Q.focus === 'who' && Q.who && Q.who.sel ? Q.who.sel : Q.fx; if (a.length) { a.pop(); se('del'); } else if (Q.who) { Q.who = null; se('del'); } Q.pop = null; if (!U.needTo()) { Q.to = null; if (Q.focus === 'to') Q.focus = 'fx'; } U.refresh(); HV.play.preview(); }
  U.del = del;
  function panelClick(e) {
    if(HV.busy())return;
    // 対象を外す・履歴を選ぶ・状態を戻す操作でも、古い説明やボタンを残さない。
    if(U.cardOf)U.closeCard();
    const command=e.target.closest('[data-s]')?.dataset.s;
    if(winter()&&winter().button(e))return;
    if(command==='translation'){reviewSpell();return;}
    if(command==='guide'){HV.book.guide();return;}
    if(command==='pick'||command==='destination'){Q.focus=command==='pick'?'fx':'to';U.candidates([]);return;}
    if(command==='repeat'){repeat();return;}
    const drop=e.target.closest('[data-drop]');
    if(drop){Q.who=source(ids().filter(i=>i!==drop.dataset.drop));U.refresh();HV.play.preview();return;}
    const pop = e.target.closest('[data-p]'); if (HV.busy()) return;
    if (pop) { const { m, i } = Q.pop, a = m === 'who' ? Q.who.sel : Q.fx, k = pop.dataset.p; e.stopPropagation(); if (k === 'x') a.splice(i, 1); else { const j = i + (k === 'l' ? -1 : 1); if (j >= 0 && j < a.length) { [a[i], a[j]] = [a[j], a[i]]; Q.pop = { m, i: j }; se('tap'); U.refresh(); HV.play.preview(); return; } } Q.pop = null; se('del'); if (!U.needTo()) Q.to = null; U.refresh(); HV.play.preview(); return; }
    const ch = e.target.closest('.chip'); if (ch && ch.dataset.i !== undefined) { const m = ch.dataset.m, i = +ch.dataset.i; Q.pop = Q.pop && Q.pop.m === m && Q.pop.i === i ? null : { m, i }; Q.focus = m; se('tap'); U.refresh(); return; }
    const sw = e.target.closest('[data-sw]'); if (sw) { se('tap'); Q.pop=null; U.multi=false;if (sw.dataset.sw === 'sel') { Q.who = { sel: [] }; Q.focus = 'who'; } else { Q.who = null; Q.focus = 'fx'; } Q.to = null; U.closeCard(); U.refresh(); HV.play.preview(); return; }
    const bx = e.target.closest('[data-b]'); if (bx) { const b = bx.dataset.b; if (b === 'who' && !(Q.who && Q.who.sel)) { U.tip('ものを さわると、それが「どれを」に入る。'); return; } Q.focus = b; Q.pop = null; se('tap'); U.refresh(); return; }
    const tl = e.target.closest('.tile'); if (tl) { tile(tl.dataset.w); return; }
    const ct = e.target.closest('.cast'); if (ct) { if (ct.dataset.no) { se('ng'); U.tip(ct.dataset.no); return; } HV.play.cast(); return; }
    const s = e.target.closest('[data-s]'); if (s) { const k = s.dataset.s; if (k === 'del') { del(); return; } if (k === 'clear') { se('del');Q.fx=[];Q.to=null;Q.pop=null;Q.focus='fx';if(Q.who?.sel)Q.who=null;U.refresh(); HV.play.preview(); return; } HV.play.side(k); }
  }
  function tile(w) {
    const max = allowance(); if (Q.focus === 'to') Q.focus = 'fx';
    if (U.cost() >= max) { se('ng'); U.tip(`ひと息で 唱えられるのは、${max}語まで。`); return; } if (W.fighting && HV.bt.eaten[w]) { se('ng'); U.tip(`「${WD[w].kana}」の字は、食べられている！`); return; }
    const a = Q.focus === 'who' && Q.who && Q.who.sel ? Q.who.sel : Q.fx; a.push(w); Q.pop = null; HV.audio.word(w, HV.lang.read(a).list.at(-1)?.neg || false); if (Q.focus !== 'who' && w === 'vel' && a[a.length - 2] !== 'non' && U.needTo() && !Q.to) { Q.focus = 'to'; U.tip('どこへ 飛ばす？ 行き先を さわって。'); } U.closeCard(); U.refresh(); HV.play.preview();
    if(winter()&&w==='mira'&&Q.focus!=='who'&&winter().copies())winter().pickLetter();
  }
  const ER = { breath: m => `ひと息で 唱えられるのは ${m}語まで。`, voice: () => '声が 足りない。「息をつく」で ととのえよう。', eaten: () => '食べられた字が、まじっている！' };
  // 習得語の順序と配置の判定を分離。幅を測る時は4通りの表記に必要な最大幅を渡す。
  U.tileLayout=(n,{compact=false,width=Infinity,gap=0,minTile=0}={})=>{
    const full=n>8;
    const wrap=full&&(compact||n*minTile+(n-1)*gap>width);
    return {full,rows:wrap?2:1,columns:wrap?Math.max(8,Math.ceil(n/2)):Math.max(1,n)};
  };
  // 幅は回転前の CSS 座標で計る。通常・条件・各否定のどれに変えても列を動かさない。
  U.fitTiles=()=>{
    const tiles=$('#panel .tiles'), app=$('#app');
    if(!tiles?.offsetWidth||!tiles.dataset.order)return;
    const all=tiles.dataset.order.split(','), width=tiles.clientWidth;
    const compact=app.classList.contains('mid')||app.classList.contains('small');
    const gap=parseFloat(getComputedStyle(tiles).columnGap)||0;
    let minTile=0;
    if(all.length>8&&!compact){
      const measure=el('div','tile');
      measure.style.cssText='position:absolute;visibility:hidden;display:flex;width:max-content;padding:0;border:0;gap:0;pointer-events:none';
      const captions=new Set();
      for(const id of all){
        const {cmd,ncmd,as,nas}=WD[id];
        for(const word of [cmd,ncmd,as,nas])captions.add(word||'打ち消す');
      }
      measure.innerHTML=[...captions].map(s=>'<small class="'+(s.length>5?'lg':'')+'">'+esc(s)+'</small>').join('');
      tiles.append(measure);
      minTile=measure.offsetWidth+3;
      measure.remove();
    }
    const layout=U.tileLayout(all.length,{compact,width,gap,minTile});
    tiles.classList.toggle('wrapped',layout.rows===2);
    tiles.style.setProperty('--n',layout.columns);
  };
  // ---- パネルを描きなおす ----
  // 作戦は参加者で決める。行動可能な味方だけを数えると、仲間が倒れたときにも消えてしまう。
  U.hasPartner = b => b.ents.some(e => e.side === 'a' && e.id !== 'fin');
  const there = i => { const e = W.get(i); return !!e && !e.gone; };
  U.refresh = () => {
    const pn=$('#panel'), S=HV.S;
    if(!pn || !pn.firstChild)return;
    const f=W.fighting, b=HV.bt, busy=HV.busy();
    if(Q.pop && !(Q.pop.m==='who' ? Q.who?.sel : Q.fx)?.[Q.pop.i])Q.pop=null;
    if(Q.who?.id)Q.who=source(ids().filter(id=>pool().some(e=>e.id===id)));
    const extra=winter();
    if(Q.to && typeof Q.to==='string' && !there(Q.to))Q.to=null;
    if(extra)extra.validate();
    if(Q.focus==='who'&&!Q.who?.sel)Q.focus='fx';
    const T=targets(),action=HV.lang.read(Q.fx),need=U.needTo(action.list,T);
    if(!need){Q.to=null;if(Q.focus==='to')Q.focus='fx';}
    pn.classList.toggle('busy',busy);
    // 冬の連続場面では、移動前に次の段階を設定する。操作を返すまでは目標欄を伏せる。
    $('#where').classList.toggle('waiting',S.ch===2 && !f && busy);
    $('#app').classList.toggle('fight',!!f);
    $('#tools').classList.toggle('off',!!f);
    pn.classList.toggle('none',!S.words.length);
    setMode();
    const hero=f?null:HV.gear.hero(S),max=allowance(hero),cost=U.cost(),who=Q.who,sel=who?.sel;
    if(!busy)Q.marks=who?.name ? T.filter(e=>!e.in&&!e.s.hid) : T;
    const pop=m=>Q.pop && Q.pop.m===m ? '<span class="pop"><button data-p="l">◀ 左</button><button data-p="x">外す</button><button data-p="r">右 ▶</button></span>' : '';
    const canSel=HV.access.select();
    const subject=sel ? sel.length ? sel.map((t,i)=>chip(t,i,'who')).join('') : '<em>なにもかも</em>' :
      T.length ? T.map(e=>'<button class="pt" type="button" data-drop="'+e.id+'">'+esc(nameOf(e))+' ×</button>').join('') :
      '<em>'+(U.multi?'複数をえらぶ':'ものを さわる')+'</em>';
    const sw=canSel ? '<button class="sw" data-sw="'+(sel?'pt':'sel')+'">'+(sel?'ゆびさす':'言葉で えらぶ')+'</button>':'';
    $('.who',pn).innerHTML='<label><button data-s="pick">どれを ▾</button>'+sw+'</label><div class="in">'+subject+'</div>'+pop('who');
    const again=previous&&!f&&!Q.fx.length&&previous.fx.every(HV.knows);
    const act=Q.fx.length ? Q.fx.map((t,i)=>chip(t,i,'fx')).join('') :
      again ? '<button class="repeat" data-s="repeat">'+ICON.hist+' 前の文　'+esc(HV.lang.kana(previous.fx))+'</button>' : '<em>言葉を ならべる</em>';
    $('.fx',pn).innerHTML='<label>どうする<span>'+cost+' ／ '+max+' 語</span></label><div class="in">'+act+'</div>'+pop('fx');
    const tb=$('.to',pn);
    tb.hidden=!need;
    tb.innerHTML='<label><button data-s="destination">どこへ ▾</button></label><div class="in">'+(Q.to && W.get(Q.to)?esc(nameOf(W.get(Q.to))):'<em>行き先</em>')+'</div>';
    for(const k of ['who','fx','to']){
      const box=$('.'+k,pn);
      box.classList.toggle('on',Q.focus===k&&(k!=='who'||!!sel));
      const contents=$('.in',box);contents.scrollLeft=contents.scrollWidth;
    }
    // 意味は性質と命令からのみ。法則の適用は詠唱時に一度。
    const w1=!who?'':sel?HV.lang.phrase(sel):T.map(nameOf).join('、');
    const d1=HV.lang.deed(Q.fx,Q.to&&W.get(Q.to)?nameOf(W.get(Q.to)):'',
      {fly:need,spin:T.some(e=>e.d.wheel)});
    const ln=w1||d1?'「'+esc(w1||'……')+'を、'+esc(d1||'……')+'」':'';
    const cnt=sel?'<i class="cnt">'+(T.length?T.length+'つに 当てはまる':'該当なし')+'</i>':'';
    const coach=!extra&&!busy&&HV.story?.coach ? HV.story.coach():'';
    $('.tr',pn).innerHTML=icon('quill')+(coach?'<span class="co">'+esc(coach)+'</span>':'')+
      '<span class="ln">'+(ln||(coach?'':f?'フィンの番。だれに、どんな言葉を かける？':'相手をさわって、札をならべよう。'))+'</span>'+cnt;
    const mode=Q.focus==='who'&&sel?'who':'fx',arr=mode==='who'?sel:Q.fx;
    const neg=HV.lang.read(arr.concat('ruf')).list.at(-1).neg;
    const know=HV.WORD_ORDER.filter(HV.knows);
    const tiles=$('.tiles',pn);
    const keys=know.join(), changed=keys!==tiles.dataset.order;
    if(changed){
      tiles.dataset.order=keys;
      tiles.classList.toggle('two',know.length>8);
      if(!know.length)tiles.classList.remove('wrapped');
      tiles.style.setProperty('--n',Math.max(1,know.length));
    }
    const stamp=[keys,mode,neg,f && JSON.stringify([b.eaten,b.gold])].join('|');
    if(stamp!==tiles.dataset.stamp){
      tiles.dataset.stamp=stamp;
      tiles.dataset.m=mode;
      tiles.innerHTML=know.map(w=>{
        const o=WD[w],r=(mode==='who'?(neg?o.nas:o.as):(neg?o.ncmd:o.cmd))||'打ち消す',et=f&&b.eaten[w],gd=f&&b.gold.includes(w);
        return '<button type="button" class="tile'+(et?' eaten':'')+(gd?' gold':'')+'" data-w="'+w+'" style="--h:'+o.hue+'">'+
          (et===9?'':gd?SVOICE:mark(w))+'<b>'+o.kana+'</b><small class="'+(r.length>5?'lg':'')+'">'+r+'</small></button>';
      }).join('');
    }
    if(changed)U.fitTiles();
    const words=[...(sel||[]),...Q.fx];
    for(const tile of tiles.children){
      const n=words.filter(w=>w===tile.dataset.w).length;
      tile.classList.toggle('used',n>0);tile.dataset.count=n||'';
    }
    const issue=extra?extra.panel(pn,T,need):'';
    if(cost>=4 || $('.tr .ln',pn).textContent.length>=22)$('.tr',pn).insertAdjacentHTML('beforeend','<span class="full">全文</span>');
    const cb = $('.cast', pn), er = f ? HV.battle.check(b,Q) : cost>max?'breath':''; const no = !who ? '「どれを」が まだ 決まっていない。ものを さわろう。' : !Q.fx.length ? '「どうする」に、言葉を ならべよう。' : action.dangling ? '「ノン」は、つぎの 一語を 裏がえす。あとに もう一語 つづけよう。' : issue ? issue : need && !Q.to ? '「どこへ」を きめよう。行き先を さわって。' : !T.length && !(extra&&extra.remote(who)) ? '当てはまるものが、ここには ない。' : er ? ER[er](max) : ''; const ready = !no; cb.disabled = busy; cb.dataset.no = no; cb.classList.toggle('ready', ready && !busy); const hm = ready && !busy ? HV.play.harm() : []; cb.classList.toggle('warn', hm.length > 0); if (!hm.length) Q.sure = ''; $('small', cb).textContent = hm.length ? hm.length > 1 ? `${hm.length}人も 入る！` : `${hm[0].name.length > 4 ? 'ひと' : hm[0].name}も 入る！` : busy ? '…' : ready ? '詠唱できる' : !who ? '相手をえらぶ' : !Q.fx.length ? '言葉をえらぶ' : need && !Q.to ? '行き先をえらぶ' : '文をたしかめる';
    $('.side',pn).innerHTML=sb('del','1字けす',ICON.del)+sb('clear','文を消す',icon('erase'),!cost)+
      sb('hist','まえの呪文',ICON.hist,!S.hist.length)+(f ?
        sb('breath','息をつく',ICON.breath)+(b.opt.noItem?'':sb('item','どうぐ',ICON.bag))+
        (U.hasPartner(b)?sb('party','作戦',ICON.flag):'')+(b.opt.noFlee?'':sb('flee','にげる',ICON.run)):
        sb('undo','もとに もどす',ICON.undo,!HV.play.undo.length));
    const stat=$('.stat',pn);
    if(extra&&f&&b.canName)$('[data-s="party"]',pn)?.classList.add('callRoom');
    if(f){
      const u=HV.battle.get(b,'fin');
      stat.innerHTML=bar('HP',u.hp,u.max,'#fe926a')+bar('声',b.voice,b.maxVoice,'#70deff',extra?HV.battle.voiceCost(b,Q):cost);
    }else{
      const lv=hero.lv,a=HV.gear.NEED[lv],z=HV.gear.NEED[lv+1]||a;
      stat.innerHTML='<b>Lv '+lv+'</b>'+(lv>=HV.gear.MAXLV ? '<b>★ 最高レベル</b>' : bar('経験',S.exp-a,z-a,'#f0c04e'))+'<span>'+S.coin+' コイン</span>';
    }
  };
  const sb = (k, n, ic, off) => `<button type="button" data-s="${k}" ${off ? 'disabled' : ''}>${ic}<span>${n}</span></button>`;
  const bar = (n, v, m, col, use) => `<div class="bar"><b>${n}</b><i><u style="width:${HV.clamp(v / m * 100, 0, 100)}%;background:${col}"></u>${use ? `<u class="use" style="width:${HV.clamp(use / m * 100, 0, v / m * 100)}%;left:${HV.clamp((v - use) / m * 100, 0, 100)}%"></u>` : ''}</i><em>${v}/${m}</em></div>`;

  // ---- 知らせ ----
  const entry=(nm,text)=>{
    U.history.push([nm,text]);
    if(U.history.length>200)U.history.splice(0,60);
  };
  U.log = (lines, ms) => {
    const b=$('#log');
    lines=[].concat(lines).filter(Boolean);
    if(!lines.length)return;
    // 足元の変化が読めるよう、詠唱先が一か所なら反対側に結果を寄せる。
    const subject=Q.marks?.length===1&&Q.marks[0];
    b.dataset.edge=!W.fighting && subject ? (G.box(subject).x>800?'left':'right') : '';
    if(!W.fighting)b.replaceChildren();
    for(const text of lines){
      const d=el('div','ln',esc(text));
      b.appendChild(d);entry('',text);
      setTimeout(()=>{d.classList.add('out');setTimeout(()=>d.remove(),500);},ms||3600+text.length*45);
    }
    while(b.children.length>3)b.firstChild.remove();
  };
  U.tip = t => { const b = $('#log'); b.dataset.edge=''; [...b.querySelectorAll('.tip')].forEach(q => q.remove()); const d = el('div', 'ln tip', esc(t)); b.appendChild(d); setTimeout(() => { d.classList.add('out'); setTimeout(() => d.remove(), 400); }, 2600); while (b.children.length > 4) b.firstChild.remove(); };
  // 表示する権利だけを待たせる。報酬の計算・付与は呼び出し側で既に済んでいる。
  const notices=[];
  function updateNotices(){
    if(!notices.length)return;
    const now=performance.now();
    // 調査中の札を覆わず、閉じたあとで残りの時間だけ読めるようにする。
    const pause=W.fighting||U.cine||U.cardOf||HV.busy()||!$('#talk').hidden||frontModal()||$('#fade.on')||document.hidden;
    let visible=0;
    for(let i=0;i<notices.length;){
      const n=notices[i], {d,win}=n;
      if(n.owner!==HV.S || !W.place || n.sent && !d.isConnected || n.left<=0){
        d.remove();notices.splice(i,1);continue;
      }
      // 操作の戻る短い間にも、鏡と点呼の途中で戦果や成長の音を出さない。
      const defer=(win||d.classList.contains('level')) && HV.winterFight?.hushed?.();
      const show=!pause && !defer && visible<(win?1:2);
      d.hidden=!show;
      if(show){
        if(!n.sent){
          $('#toast').appendChild(d);
          n.sent=true;
          n.onShow?.();
        }
        visible+=win?2:1;
        if(n.last)n.left-=Math.min(now-n.last,150);
        if(n.left<450)d.classList.add('out');
      }
      n.last=show?now:0;
      i++;
    }
  }
  U.toast = (html, cls, ms, onShow) => {
    const d=el('div','tst '+(cls||''),html),win=d.classList.contains('victory');
    if(win){
      entry('戦いの記録',d.innerText);
      d.onclick=()=>d.remove();
    }
    if(HV.S.ch===2 && W.place){
      // 冬は次に操作できる時点で出すので、詠唱盤を覆わない小さな戦果欄にする。
      if(win)d.classList.replace('victory','winter-win');
      notices.push({d,win,onShow,owner:HV.S,left:(ms||2800)+450});
      return;
    }
    $(win?'#app':'#toast').appendChild(d);
    onShow?.();
    setTimeout(()=>{d.classList.add('out');setTimeout(()=>d.remove(),500);},ms||2800);
  };
  U.history = [];
  U.rememberLine = (k,text,o) => entry(o.name || (k ? NAME(k) : ''),text);

  // ---- ふきだし（話の流れを 止めない ひとこと） ----
  let bubs = [], bubbleTimers;
  U.say = (e, text, ms) => {
    e = typeof e === 'string' ? W.get(e) : e;
    if (!e || e.gone) return;
    bubs = bubs.filter(b => {
      if (b.e !== e) return true;
      b.d.remove(); return false;
    });
    while (bubs.length >= 3) bubs.shift().d.remove();
    const d = el('div', 'bub', esc(text));
    // 頭の真上からずらすときも、発言者を取り違えないようにする。
    if(e.name)d.dataset.speaker = e.s.hid ? '？？？' : e.name;
    d.style.visibility = 'hidden';
    $('#bubs').appendChild(d);
    entry(e.name, text);
    bubs.push({e, d, t: performance.now() + (ms || 2200 + text.length * 70) / (HV.speed > 1 ? 3 : 1)});
    // 同時の発言をまとめ、次の入力より先に初回の位置を確定する。
    queueMicrotask(()=>{if(G.view && bubs.at(-1)?.d===d)U.frame();});
  };
  U.hush = reason => {
    bubs.forEach(b => b.d.remove()); bubs = [];
    if(reason==='move'){
      $('#toast .arrival')?.remove();
      for(const n of notices)if(n.d.classList.contains('arrival'))n.left=0;
      if(HV.S.ch===2)$('#log').replaceChildren();
    }
  };

  // 画面と障害物の上下の縁を候補にし、各段の空きから頭に最も近い位置を選ぶ。
  // 先端も吹き出しの高さに含める。座標は回転後の #app 内の CSS px。
  function bubbleSpot(q, w, h, blocks, floor, facesOnly=false) {
    const pad=6, target=q.y-h, center=q.x-w/2, right=G.view.w-pad;
    const bottom=r=>facesOnly && r.face!=null ? r.face : r.b;
    let best;
    function row(y) {
      if(y<pad || y+h>floor || (best && Math.abs(y-target)>best.cost))return;
      let left=pad;
      function gap(end) {
        if(end-left<w)return;
        const x=HV.clamp(center,left,end-w);
        const off=Math.max(x+16-q.x,q.x-(x+w-16),0);
        const cost=Math.abs(y-target)+Math.abs(x-center)*.24+off+Math.max(0,y-target)*.8;
        if(!best || cost<best.cost)best={x,y,cost};
      }
      for(const r of blocks){
        if(y>=bottom(r)+pad || y+h<=r.t-pad)continue;
        gap(Math.min(right,r.l-pad));
        left=Math.max(left,r.r+pad);
        if(left+w>right)return;
      }
      gap(right);
    }
    row(HV.clamp(target,pad,floor-h));
    for(const r of blocks){row(r.t-pad-h);row(bottom(r)+pad);}
    return best;
  }

  U.frame = () => {
    updateNotices();
    if(!bubs.length)return;
    const now=performance.now(),v=G.view;
    bubs=bubs.filter(b=>{
      if(now<=b.t && !b.e.gone && W.ents.includes(b.e))return true;
      b.d.remove();return false;
    });
    if(!bubs.length)return;
    if(frontModal() || !$('#talk').hidden){
      for(const {d} of bubs)d.style.visibility='hidden';
      return;
    }
    const panel=$('#panel'), floor=Math.min(v.h-G.ph,panel.hidden?v.h:stageRect(panel).t)-6;
    const blocks=[];
    const avoid=(l,t,r,b,face)=>{
      const a=G.screen(l,t),z=G.screen(r,b);
      blocks.push({l:a.x,t:a.y,r:z.x,b:z.y,face:face==null?null:G.screen(l,face).y});
    };
    for(const node of document.querySelectorAll('#app:not(.fight) #hud:not(.away) #where,#hud:not(.away) #tools,#card:not([hidden]),#log .ln,#toast .tst,.tst.victory')){
      const r=stageRect(node);
      // しるべの下の未保存表示は、親の実測範囲に入らない。
      if(node.id==='where' && node.classList.contains('unsaved'))r.b+=parseFloat(getComputedStyle(node).fontSize)*2.2;
      if(r.r>r.l && r.b>r.t)blocks.push(r);
    }
    for(const o of W.ents){
      if(o.gone||o.ghost||o.alpha===0)continue;
      if(!o.s.hid && (o.d.person || W.fighting && o.max)){
        const b=G.box(o);
        avoid(b.x-b.w/2,b.y-b.h,b.x+b.w/2,b.y,b.y-b.h*.58);
      }
      // 選択矢印は上下に揺れる範囲をまとめて空ける。
      if(!U.cine && (!W.fighting || !o.max) && Q.marks?.includes(o)){
        const {x,y}=G.head(o);
        avoid(x-18,y-57,x+18,y-10);
      }
      const sign=U.questSign(o)||U.sign(o);
      if(sign)avoid(sign.x-sign.r,sign.y-sign.r,sign.x+sign.r,sign.y+sign.r);
      const label=W.fighting && o.max && HV.fight.labelBox(o);
      if(label)avoid(label.x-label.half,label.top,label.x+label.half,label.y);
    }
    for(const r of bubbleTimers||[])avoid(r.l,r.t,r.r,r.b);
    // 全件を実測してから配置。入らない一言は期限内に空きができれば戻し、履歴にも残す。
    const sizes=bubs.map(({d})=>({w:d.offsetWidth,h:d.offsetHeight+12}));
    for(let i=bubs.length-1;i>=0;i--){
      const {e,d}=bubs[i],{w,h}=sizes[i],head=G.head(e);
      const label=W.fighting && e.max && HV.fight.labelBox(e);
      const q=G.screen(head.x,Math.min(head.y,label?label.top:Infinity)-9);
      // まず全身を空ける。混み合っても顔とHP・予告の領域は譲らない。
      blocks.sort((a,b)=>a.l-b.l);
      const spot=bubbleSpot(q,w,h,blocks,floor) || bubbleSpot(q,w,h,blocks,floor,true);
      if(!spot){
        d.style.visibility='hidden';continue;
      }
      const x=Math.round(spot.x),y=Math.round(spot.y);
      blocks.push({l:x,t:y,r:x+w,b:y+h});
      d.style.transform='translate('+x+'px,'+y+'px)';
      d.style.setProperty('--a',HV.clamp(q.x-x,16,w-16)+'px');
      d.classList.toggle('aside',q.x<x+6 || q.x>x+w-6 || Math.abs(q.y-y-h)>24);
      d.style.visibility='visible';
    }
  };

  // ---- 会話 ----
  let pc, pg, cur = null; const typeV = () => HV.speed > 1 ? 9999 : HV.opts.fast ? 130 : 48;
  U.talkOpen = () => { const t = $('#talk'); if (!t.hidden) return; t.hidden = false; t.innerHTML = '<div class="tb">'+trim+'<div class="speaker"><canvas width="320" height="320"></canvas><div class="nm"></div></div><div class="lines"><p></p><div class="ch"></div></div><span class="nx">つぎへ ▾</span></div><div class="tbt"><button type="button" data-t="log">会話ログ</button><button type="button" data-t="ff">早送り ▶▶</button></div>'; pc = $('canvas', t); pg = pc.getContext('2d'); if (U.ff) $('[data-t=ff]', t).classList.add('on'); $('#panel').classList.add('away'); $('#hud').classList.add('away'); U.closeCard(); U.hush(); };
  // 見せ場のあいだは、呪文の盤を さげておく
  U.cine = 0; U.show = async f => { U.cine++; if(HV.S.ch===2 && !W.fighting){ U.hush(); $('#log').replaceChildren(); } if (!W.fighting) { $('#panel').classList.add('away'); $('#hud').classList.add('away'); } try { return await f(); } finally { U.cine--; U.talkClose(); } };
  U.talkClose = () => { $('#talk').hidden = true; cur = null; const q = !!U.cine && !W.fighting; $('#panel').classList.toggle('away', q); $('#hud').classList.toggle('away', q); W.ents.forEach(e => { e.talk = 0; }); U.ff = false; };
  const face=()=>{
    if(!cur||!cur.k||!pg||$('#talk').hidden)return;
    pg.setTransform(1,0,0,1,0,0);pg.clearRect(0,0,320,320);
    pg.save();pg.translate(160,160);pg.scale(3.2,3.2);
    const has=HV.castArt?.portrait?.(pg,cur.k,cur.m,G.t,!!cur.typing);
    pg.restore();pc.hidden=!has;
    $('#talk').classList.toggle('noart',!has);
  };
  const NAME = k => k === 'fin' ? 'フィン' : (HV.things[k] || HV.beasts[k] || {}).name || k; const VOICE = { fin: 330, lotta: 440, nils: 392, morten: 175, brun: 494, odile: 233, hegel: 196, mogo: 147, axel: 349, inga: 392, hanne: 370, uncle: 110, borg: 98, yorn: 165, tilda: 587, petter: 554, lamper: 185, pupilA: 466, pupilB: 294, pupilC: 494 };
  setInterval(() => { if (cur && !document.hidden) face(); }, 40);
  // k: 人の名前（'' なら 地の文） m: 表情
  U.line = (k, m, text, o) => new Promise(res => {
    U.talkOpen(); o = o || {}; const t = $('#talk'), p = $('p', t); W.ents.forEach(e => { e.talk = e.id === k; if (e.id === k && m) e.mood = m; else if (e.d.person && k && W.get(k) && !e._tw) e.look = HV.clamp((HV.objects.pos(W.get(k)).x - HV.objects.pos(e).x) / 260, -1, 1) * (e.flip ? -1 : 1); });
    const nm = o.name || (k ? NAME(k) : ''); t.classList.toggle('nar', !k); t.classList.toggle('noart', !k); $('.nm', t).textContent = nm; $('.nm', t).style.display = nm ? '' : 'none'; cur = { k, m: m || 'normal', typing: 1, pop: 1 }; entry(nm,o.historyText ?? text); HV.castArt.line(k,text); face(); $('.ch', t).innerHTML = ''; $('.nx', t).style.opacity = 0;
    const paper=$('.lines',t),more=$('.nx',t);
    const hasRest=()=>paper.scrollHeight-paper.clientHeight-paper.scrollTop>1;
    const prompt=()=>{more.textContent=hasRest()?'つづきを読む ▾':'つぎへ ▾';};
    paper.onscroll=prompt;
    paper.style.maxHeight='';
    paper.style.paddingBlock='';
    paper.scrollTop=0; p.innerHTML = [...text].map(c => c === '\n' ? '<br>' : `<s>${esc(c)}</s>`).join('').replace(/<s>【<\/s>(.*?)<s>】<\/s>/g, '<mark>$1</mark>'); const cs = p.querySelectorAll('s'); let i = 0, t0 = performance.now(), done = false, v = 0;
    // 巻紙の上下に行の一部が残らないよう、表示窓を行高の整数倍にする。
    if(!o.opts && hasRest() && paper.clientHeight){
      const row=parseFloat(getComputedStyle(p).lineHeight)||24;
      const rows=Math.max(1,Math.floor(paper.clientHeight/row));
      paper.style.maxHeight=`min(100%, ${rows*row}px)`;
      paper.style.paddingBlock='0';
    }
    const fin = () => { done = true; cs.forEach(c => c.classList.add('v')); if (cur) cur.typing = 0; const q = W.get(k); if (q) q.talk = 0; if (o.opts) { U._next = null; U.ff = false; $('[data-t=ff]', t).classList.remove('on'); $('.ch', t).innerHTML = o.opts.map((q2, i2) => `<button type="button" data-c="${i2}">${esc(q2)}</button>`).join(''); U._pick = i2 => { U._pick = null; se('ok'); $('.ch', t).innerHTML = ''; entry('→',o.opts[i2]); res(i2); }; if (HV.autoPick !== undefined) setTimeout(() => U._pick && U._pick(HV.autoPick % o.opts.length), 0); return; } prompt(); more.style.opacity = 1; autoNext(); };
    function autoNext(){
      if(U.ff||HV.auto)setTimeout(()=>{if(U.ff||HV.auto)next();},HV.speed>1?0:160);
    }
    const next = () => {
      if (!done) { fin(); return; }
      if (U._next !== next) return;
      // クリック・キー送りも巻紙の下端を通す。手でスクロールした分は戻さない。
      if(hasRest() && paper.clientHeight){
        const row=parseFloat(getComputedStyle(p).lineHeight)||24;
        paper.scrollTop+=Math.max(1,Math.round(paper.clientHeight/row)-1)*row;
        prompt();autoNext();return;
      }
      paper.onscroll=null;
      U._next = null; res();
    }; U._next = next; if (U.ff) { fin(); return; }
    (function tick() { if (done) return; const n = Math.min(cs.length, Math.floor((performance.now() - t0) / 1000 * typeV())); while (i < n) { cs[i].classList.add('v'); i++; if (k && ++v % 3 === 0) HV.audio.blip(VOICE[k] || 260); } if (i >= cs.length) fin(); else setTimeout(tick, 16); })();
  });
  U.ask = (k, m, text, opts) => U.line(k, m, text, { opts });
  U.journal = () => `<h2>会話ログ<small>この冒険で読んだ、さいきんの言葉</small></h2><div class="logs">${U.history.slice(-80).map(q => `<div><b>${esc(q[0])}</b><span>${esc(q[1]).replace(/[【】]/g, '')}</span></div>`).join('')}</div>`;
  U.showLog = () => { U.ff=false;$('#talk [data-t=ff]')?.classList.remove('on');const o = U.modal(U.journal(), 'wide', 'top'); const l = $('.logs', o); l.scrollTop = l.scrollHeight; };

  // ---- かさなる紙 ----
  const frontModal=()=>$('#top.on')||$('#over.on');
  const modalControls=o=>[...o.querySelectorAll('button,input,select,textarea,a[href],[tabindex]')]
    .filter(b=>b.tabIndex>=0&&!b.disabled&&b.getClientRects().length&&getComputedStyle(b).visibility==='visible');
  U.rejectChoice=b=>{
    // 選んだ答えを無効にすると、ブラウザーのフォーカスが幕の外へ外れる。
    const options=[...b.parentElement.querySelectorAll('button:enabled')],i=options.indexOf(b);
    b.disabled=true;
    if(options.length>1)options[(i+1)%options.length].focus({preventScroll:true});
  };
  function focusModal(o,previous){
    const list=modalControls(o);
    // 設定変更や魔法書のページ切替で、同じボタンを描きなおすことがある。
    const attr=previous?.getAttributeNames().find(k=>k.startsWith('data-'));
    const same=attr&&list.find(b=>b.getAttribute(attr)===previous.getAttribute(attr));
    (same||list[0]||$('.sheet',o)).focus({preventScroll:true});
  }
  const blocked=new Set();
  function syncModal(){
    const front=frontModal();
    for(const node of blocked)if(!front||front===node){
      node.inert=false;blocked.delete(node);
    }
    if(front)for(const node of $('#app').children)if(node!==front&&!node.inert){
      node.inert=true;blocked.add(node);
    }
  }
  U.modal=(html,cls,layer,onClose)=>{
    const o=$(layer==='top'?'#top':'#over'),active=document.activeElement;
    if(!o.classList.contains('on'))o.opener=active;
    const previous=o.contains(active)?active:null;
    o.hidden=false;
    o.innerHTML=`<div class="sheet ${cls||''}" role="dialog" aria-modal="true" tabindex="-1"><button type="button" class="x" data-x aria-label="とじる">✕</button>${html}</div>`;
    o.classList.add('on');
    o.classList.toggle('lesson',!!$('.learn .faces',o));
    syncModal();
    // 呼び出し側で地図や装備を組み立て、敗北時は閉じるボタンを除いた後に選ぶ。
    queueMicrotask(()=>{
      if(frontModal()!==o||o.close!==close)return;
      const title=$('h2,.tabs .on',o);
      if(title)$('.sheet',o).setAttribute('aria-label',title.textContent);
      focusModal(o,previous);
    });
    const close=(notify=true)=>{
      if(o.close!==close||!o.classList.contains('on'))return;
      const back=o.opener;
      o.opener=null;
      o.classList.remove('on','lesson');
      o.hidden=layer!=='top';o.innerHTML='';o.onclick=null;
      syncModal();
      if(notify)onClose?.();
      U.refresh();
      queueMicrotask(()=>{
        const front=frontModal();
        if(front){
          if(front.contains(back))back.focus({preventScroll:true});
          else if(!front.contains(document.activeElement))focusModal(front);
          return;
        }
        // 呪文パネルは更新時に作り直すので、同じ操作を指す新しいボタンへ戻す。
        const target=back?.isConnected?back:back?.dataset?.s&&$('#panel [data-s="'+back.dataset.s+'"]');
        target?.focus({preventScroll:true});
      });
    };
    o.close=close;
    o.onclick=e=>{
      if(e.target===o||e.target.closest('[data-x]')){se('tap');close();}
    };
    return o;
  };
  U.fade = async (on, ms, col) => { const f = $('#fade'); f.style.background = col || '#1c1430'; // 「はやい」でも暗転の待ちとCSSを揃え、背景を替える前に最後のコマまで送る。
    f.style.transitionDuration = (ms || 400) / HV.speed * (HV.opts.fast ? .45 : 1) + 'ms';
    void f.offsetWidth; f.classList.toggle('on', !!on); await HV.wait(ms || 400);
    if (on && f.classList.contains('on')) for (const anim of f.getAnimations()) anim.finish();
  };
  U.title = async (a, b) => { const d = el('div', 'chap', `<small>${esc(a)}</small><b>${esc(b)}</b>`); $('#top').appendChild(d); await HV.wait(2300); d.classList.add('out'); await HV.wait(600); d.remove(); };

  // ---- 札 ----
  // 要点・詳細ともに舞台内で置き直す。調査や字の発見は繰り返さない。
  function placeCard(){
    const d=$('#card'), e=U.cardOf, v=G.view;
    // 端末の縦持ちでも #app の論理的な横画面にそろえる。
    const edge=7, gap=12, bottom=$('#panel').offsetTop-gap;
    const bars=W.fighting?[]:[$('#where'),$('#tools')].filter(b=>b.offsetHeight).map(b=>({
      l:b.offsetLeft-edge,r:b.offsetLeft+b.offsetWidth+edge,b:b.offsetTop+b.offsetHeight+6
    }));
    const rect=(l,t,r,b,pad=0)=>{
      const p=G.screen(l,t),q=G.screen(r,b);
      return {l:p.x-pad,t:p.y-pad,r:q.x+pad,b:q.y+pad};
    };
    const bounds=o=>{
      const b=G.box(o);
      if(o.s.hid){
        const f=HV.objects.pos(o);
        return rect(f.x,f.y,f.x,f.y,10);
      }
      return rect(b.x-b.w/2,b.y-b.h,b.x+b.w/2,b.y);
    };
    const a=bounds(e),cx=(a.l+a.r)/2,cy=(a.t+a.b)/2;
    const avoid=[],labels=[];
    for(const o of W.ents){
      if(o.gone||o.ghost||o.d.art==='none')continue;
      if(o!==e){
        const b=bounds(o);
        avoid.push({...b,weight:200});
        if(o.d.person&&!o.s.hid){
          const h=b.b-b.t;
          avoid.push({...b,t:b.t+h*.09,b:b.t+h*.38,weight:1450});
        }
      }
      // HPと予告は混雑に合わせて描画側で位置をずらしている。選択した相手の分も避ける。
      const q=W.fighting&&o.max&&HV.fight.labelBox(o);
      if(q)labels.push(rect(q.x-q.half,q.top,q.x+q.half,q.y,5));
    }
    for(const line of document.querySelectorAll('#log .ln:not(.out), #toast .tst:not(.out), #bubs .bub')){
      const box=stageRect(line);
      if(box.r<=box.l)continue;
      avoid.push({...box,weight:line.classList.contains('tst')?1900:480});
    }

    // 通常・横長の紙を比べ、戦闘では敵味方の間に収められる縦長の紙も試す。
    let best;
    const small=$('#app').matches('.small,.mid');
    const layouts=small?['strip','normal']:['normal','strip'];
    if(W.fighting)layouts.push('slim');
    d.style.removeProperty('--card-limit');
    delete d.dataset.scroll;
    for(const layout of layouts){
      d.dataset.layout=layout;
      const w=d.offsetWidth, full=Math.ceil(d.getBoundingClientRect()[v.port?'width':'height']);
      const left=edge,right=v.w-edge-w;
      function tryAt(x,y,side,belowLabels=false){
        x=Math.round(HV.clamp(x,left,right));
        let top=edge;
        for(const bar of bars)if(x<bar.r&&x+w>bar.l)top=Math.max(top,bar.b);
        if(belowLabels){
          for(const b of labels)if(x<b.r&&x+w>b.l)top=Math.max(top,Math.ceil(b.b));
          if(bottom-top<80)return;
        }
        const h=Math.min(full,bottom-top);
        if(h<=0)return;
        y=Math.round(HV.clamp(y,top,bottom-h));
        // 余白を探して移した場合も、対象が正面にあれば紙の先をそちらに向ける。
        if(side==='free'){
          if(cx>=x&&cx<=x+w && y+h<=a.t-gap)side='above';
          else if(cx>=x&&cx<=x+w && y>=a.b+gap)side='below';
          else if(cy>=y&&cy<=y+h && x+w<=a.l-gap)side='left';
          else if(cy>=y&&cy<=y+h && x>=a.r+gap)side='right';
        }
        const vertical=side==='above'||side==='below';
        const tip=vertical?cx-x:cy-y,span=vertical?w:h;
        if(side!=='free'&&(tip<0||tip>span))return;
        if(side==='above'&&y+h>a.t-8 || side==='below'&&y<a.b+8 ||
           side==='left'&&x+w>a.l-8 || side==='right'&&x<a.r+8)return;
        const overlap=b=>{
          const dx=Math.min(x+w,b.r)-Math.max(x,b.l),dy=Math.min(y+h,b.b)-Math.max(y,b.t);
          return dx>0&&dy>0 ? dx*dy/((b.r-b.l)*(b.b-b.t)) : 0;
        };
        // 離れた位置では矢印を出さず、まず舞台の上中央を候補にする。
        let cost=side==='free'?240+Math.abs(x+w/2-v.w/2)*.15+y-top:
          Math.abs(tip-span/2)*.38+(vertical?0:55)+Math.hypot(x+w/2-cx,y+h/2-cy)*.14;
        cost+=overlap(a)*5000+(full-h)*14+(layout==='slim'?100:0);
        if(h<full&&h<112)cost+=25*(112-h);
        for(const b of avoid)cost+=b.weight*overlap(b);
        for(const b of labels){
          const area=overlap(b);
          if(area>0)cost+=3000+area*7000;
        }
        if(!best||cost<best.cost)best={x,y,h,side,layout,cost,scroll:h<full,tip:HV.clamp(tip,22,span-22)};
      }
      for(const f of [.5,.12,.88]){
        tryAt(cx-w*f,a.t-full-gap-54*v.S,'above');
        tryAt(cx-w*f,a.b+gap+24*v.S,'below');
        tryAt(a.r+gap,cy-full*f,'right');
        tryAt(a.l-gap-w,cy-full*f,'left');
      }
      if(best&&best.cost<125)break;
      for(const x of [(left+right)/2,left,right,cx-w/2,cx-w-gap,cx+gap]){
        tryAt(x,edge,'free');
        tryAt(x,bottom-full,'free');
        if(labels.length)tryAt(x,edge,'free',true);
      }
      for(const b of labels){
        for(const x of [b.l-w-1,b.r+1]){
          tryAt(x,edge,'free');
          tryAt(x,bottom-full,'free');
          tryAt(x,edge,'free',true);
        }
        tryAt(cx-w/2,b.t-full-1,'free');
        tryAt(cx-w/2,b.b+1,'free');
      }
    }
    // 極端に低い画面でも筆写台に重ねず、紙の内側だけをスクロールする。
    best??={x:edge,y:edge,h:Math.max(1,bottom-edge),side:'free',layout:'strip',tip:0};
    d.dataset.layout=best.layout;
    d.dataset.side=best.side;
    d.toggleAttribute('data-scroll',!!best.scroll);
    d.style.setProperty('--card-limit',best.h+'px');
    d.style.setProperty('--peek-x',best.x+'px');
    d.style.setProperty('--peek-y',best.y+'px');
    d.style.setProperty('--tip',best.tip+'px');
  }
  U.closeCard=()=>{ $('#card').hidden=true;U.cardOf=null; };
  U.card=(e,info,detail=false)=>{
    const d=$('#card');U.cardOf=e;Q.pop=null;
    d.classList.toggle('peek',!detail&&!!HV.S.words.length);
    const words=info.words.map(w=>w.k?'<span class="kn">'+mark(w.w)+'<b>'+esc(WD[w.w].as || '逆にする')+'</b></span>':
      '<span class="un">'+P.svg(w.w,'#6b5d7f')+'<b>？</b><small>'+esc(w.n)+'</small></span>').join('');
    const actions=info.acts.map(a=>'<button type="button" class="'+(a.c||'')+'" data-a="'+a.a+'" data-w="'+(a.w||'')+'">'+esc(a.n)+'</button>');
    const selected=targets().includes(e);
    if(HV.S.words.length){
      const aim=selected || U.needTo()&&!Q.to || U.multi ? 'back' : 'aim';
      actions.push('<button type="button" class="more" data-a="more">'+(info.note?'手がかりを読む':'くわしく')+'</button>');
      actions.push('<button type="button" class="aim" data-a="'+aim+'">'+icon('seal')+(aim==='aim'?'魔法の相手にする':'魔法の札へ')+'</button>');
    }
    d.innerHTML='<button type="button" class="x" data-a="x" aria-label="とじる">✕</button>'+
      '<div class="cardBody"><h3>'+icon('quill')+esc(nameOf(e))+'</h3><div class="ac">'+actions.join('')+'</div>'+
      '<div class="notes"><p>'+esc(info.text)+'</p>'+(info.note?'<p class="nt">'+esc(info.note)+'</p>':'')+'</div>'+
      '<div class="gw">'+words+'</div></div>';
    d.hidden=false;
    updateNotices();
    placeCard();
  };
  U.sign=e=>{
    if(!U.marks||!canSee(e)||e.mark||W.fighting||U.cine||HV.busy()||!$('#talk').hidden)return null;
    const h=G.head(e);
    return {x:h.x,y:h.y-fs(16),r:fs(12)};
  };

  // ---- 舞台の上の しるし ----
  const fs = n => Math.max(n, 13 / G.view.S);
  U.under = (c, t) => { if (!HV.sp || U.cine || !$('#talk').hidden) return; const T = Q.marks || []; T.forEach(e => { if (e.gone) return; const b = G.box(e), k = 1 + Math.sin(t * 5) * .04; c.save(); c.translate(b.x,b.y+2); c.scale(Math.max(34,b.w*.64)*k/60, Math.max(11,b.w*.18)*k/18);
      P.e(c,0,0,60,18,'rgba(255,226,120,.28)','#5e392f',6);
      P.e(c,0,0,60,18,null,'#ffdb68',4);
      P.e(c,0,0,52,14,null,'#fff7ca',1.8);
      for (const side of [-1,1]) P.star(c,60*side,0,11,'#fff8cc');
      c.restore(); }); if (Q.to) {
      const destinations=winter()?winter().destinations():[W.get(Q.to)].filter(Boolean);
      for(const e of destinations) { const b = G.box(e); c.save(); c.setLineDash([12, 8]); c.lineDashOffset = -t * 40; P.e(c, b.x, b.y + 2, Math.max(36, b.w * .66), Math.max(12, b.w * .18), null, '#4ad0d8', 5); c.restore(); } } };
  const arrow = (c, x, y, col, t) => { const h = Math.abs(Math.sin(t * 4)) * 8; P.at(c, x, y - 12 - h, 1, 0, () => {
    P.p(c,'M-16-21L0-16L16-21L0 0Z',col,INK,3);
    P.p(c,'M0-35L7-27L0-19L-7-27Z','#56e1d8',INK,2.8);
  }); };
  // 案内の印も、対象本体と同じ入口で選べるようにする。
  U.questSign = e => {
    if(!e.mark || W.fighting || HV.busy())return null;
    const h=G.head(e), r=fs(20);
    const shift=(!U.cine && $('#talk').hidden && Q.marks?.includes(e)) ? 34 : 0;
    return {x:h.x+shift, y:h.y-20-Math.abs(Math.sin(G.t*3+e.x))*7-r*.6, r};
  };
  U.over = (c, t) => {
    const T = U.cine || !$('#talk').hidden ? [] : Q.marks || [], v = G.view; T.forEach(e => { if (e.gone || W.fighting && e.max) return; const h = G.head(e); arrow(c, h.x, h.y, '#ffd84e', t); });
    if(U.marks && !W.fighting){
      for(const e of pool()){
        const point=U.sign(e);
        if(!point || T.includes(e))continue;
        const {x,y,r}=point;
        P.e(c,x,y,r,r,'#192747','#ffdd96',1.6);
        P.star(c,x,y,r*.78,'#fff4ad');
      }
    }
    if (!HV.busy() && !W.fighting) W.ents.forEach(e => {
      if(e.gone || !e.mark)return;
      const {x,y,r}=U.questSign(e);
      P.e(c,x,y,r,r,e.mark==='!'?'#ffcf3e':'#fffaf0',INK,3);
      c.fillStyle=INK; c.font=P.font(r*1.3,800); c.textAlign='center';
      c.fillText(e.mark==='!'?'!':'…',x,y+r*(e.mark==='!'?.47:.3));
    });
    const timers=winter()&&!U.cine&&$('#talk').hidden&&winter().timers(c);
    bubbleTimers=bubs.length && timers ? timers.slice() : null;
    if (W.fighting && HV.fight.over && !HV.bt?.showEnding) HV.fight.over(c, t, fs);
    // HP・予告の今の位置が決まってから、名前札を置く。
    const hot = G.hot || (U.cardOf && !T.includes(U.cardOf) && $('#card').dataset.side==='free' && U.cardOf);
    if(hot&&!hot.gone&&W.ents.includes(hot)&&!HV.busy()&&!$('#over.on,#top.on')&&$('#talk').hidden)
      nameTag(c,hot,T.includes(hot),timers);
  };
  // DOMの実測を、縦持ちでも回転後の舞台と同じ横向きCSS座標にする。
  function stageRect(node){
    const v=G.view,b=node.getBoundingClientRect();
    return v.port ? {l:b.top,r:b.bottom,t:v.h-b.right,b:v.h-b.left}
                  : {l:b.left,r:b.right,t:b.top,b:b.bottom};
  }

  // 名前札は足元が第一候補。頭上・側面でも置けないときは、手前のUIの縁も候補にする。
  function nameTag(c,e,marked,timers){
    const v=G.view, r=fs(20), text=e.s.hid?'？？？':e.name;
    c.save();
    c.font=P.font(r);c.textAlign='center';c.textBaseline='alphabetic';
    const w=c.measureText(text).width+r*.9,h=r*1.42;
    const unit=1/(v.S*G.cam.z),gap=4*unit;
    const point=(x,y)=>G.pt({offsetX:x,offsetY:y});
    const origin=point(0,0), panel=$('#panel');
    const floor=panel.hidden?v.h-G.ph:stageRect(panel).t;
    const edge=point(v.w-5,floor-7);
    const left=origin.x+5*unit,top=origin.y+5*unit;
    const bars=timers||[], bodies=[];
    for(const node of document.querySelectorAll('#hud:not(.away) #where,#hud:not(.away) #tools,#card:not([hidden]),#log .ln:not(.out),#toast .tst:not(.out),#bubs .bub')){
      const d=stageRect(node);
      if(d.r<=d.l||d.b<=d.t)continue;
      const p=point(d.l-4,d.t-4),q=point(d.r+4,d.b+4);
      bars.push({l:p.x,r:q.x,t:p.y,b:q.y});
    }
    for(const o of W.ents){
      if(o.gone||o.ghost||o.alpha===0)continue;
      const q=W.fighting&&o.max&&HV.fight.labelBox(o);
      if(q)bars.push({l:q.x-q.half-gap,r:q.x+q.half+gap,t:q.top-gap,b:q.y+gap});
      const b=G.box(o),l=b.x-b.w/2,right=b.x+b.w/2;
      if(o!==e&&o.d.art!=='none'&&!o.s.hid)bodies.push({l,r:right,t:b.y-b.h,b:b.y,weight:5});
      if(o.d.person&&!o.s.hid)bodies.push({l,r:right,t:b.y-b.h*.94,b:b.y-b.h*.6,weight:40});
      const sign=U.questSign(o)||U.sign(o);
      if(sign)bodies.push({l:sign.x-sign.r,r:sign.x+sign.r,t:sign.y-sign.r,b:sign.y+sign.r,weight:20});
    }
    const b=G.box(e), f=e.s.hid?HV.objects.pos(e):b;
    const head=f.y-(e.s.hid?8:b.h), mid=f.y-(e.s.hid?0:b.h*.32);
    const cx=HV.clamp(f.x-w/2,left,edge.x-w);
    let best;
    function test(x,y,base){
      if(y<top||y+h>edge.y||x<left||x+w>edge.x)return;
      const overlap=d=>Math.max(0,Math.min(x+w,d.r)-Math.max(x,d.l))*
                       Math.max(0,Math.min(y+h,d.b)-Math.max(y,d.t));
      if(bars.some(d=>overlap(d)>0))return;
      let cost=base;
      for(const d of bodies)cost+=d.weight*overlap(d)/(w*h);
      if(!best||cost<best.cost)best={x,y,cost};
    }
    test(cx,f.y+8+r*.02,0);
    if(best?.cost!==0){
      const sign=U.questSign(e)||U.sign(e);
      const ceiling=sign ? sign.y-sign.r : head-(marked?48:0);
      test(cx,ceiling-gap-h,.45);
      const y=HV.clamp(mid-h/2,top,edge.y-h);
      for(const side of [-1,1])test(f.x+side*((e.s.hid?12:b.w/2)+gap+w/2)-w/2,y,.85);
      if(!best||best.cost>1){
        // ひどく混み合うときも、別の相手より本人の足・胴に寄せる。
        test(cx,HV.clamp(f.y-h,top,edge.y-h),1);
        const xs=[cx,left,edge.x-w],ys=[y,top,edge.y-h];
        for(const d of bars){xs.push(d.l-w,d.r);ys.push(d.t-h,d.b);}
        for(const l of xs)for(const t of ys)test(l,t,2+Math.hypot(l-cx,t-y)/h);
      }
    }
    if(best)label(c,text,best.x+w/2,best.y+r*.98,r);
    c.restore();
  }
  const label = (c, s, x, y, r, bg, fg) => { c.font = P.font(r); c.textAlign = 'center'; const w = c.measureText(s).width + r * .9; P.rr(c, x - w / 2, y - r * .98, w, r * 1.42, r * .5, bg || 'rgba(40,28,62,.82)'); c.fillStyle = fg || '#fffaf0'; c.fillText(s, x, y + r * .08); }; U.label = label;
  U.badge = (k, on) => {
    // 移動先がないとき、地図に新着の印は出さない。
    if (k === 'map' && on) on = Object.keys(HV.places).some(id => id !== W.place && HV.places[id].open());
    const b = $(`.tool[data-k=${k}] i`); if (b) b.hidden = !on; };
  // 入力中の札と訳を一緒に読み直す。押しても文・照準・手番は変えない。
  function reviewSpell(){
    const line=$('#panel .tr .ln').textContent, coach=$('#panel .tr .co')?.textContent;
    const labels=winter()?.reviewLabels?.() || {};
    const row=(label,body)=>body?'<dt>'+label+'</dt><dd>'+body+'</dd>':'';
    const chips=a=>a?.length?'<div class="chips">'+a.map(HV.play.chipS).join('')+'</div>':'';
    const names=targets().map(e=>nameOf(e)).join('、');
    const condition=Q.who?.sel;
    const to=labels.to || (typeof Q.to==='string' && W.get(Q.to) ? nameOf(W.get(Q.to)) : '');
    const rows=row('どれを',condition?chips(condition)||'なにもかも':esc(labels.who||names))+
      row('どうする',chips(Q.fx))+row('写す字',esc(labels.letter||''))+
      row('どこへ',Q.to?.sel?chips(Q.to.sel)||'なにもかも':esc(to))+
      row('当てはまるもの',condition?esc(names||'なし'):'');
    U.modal('<h2>言葉の意味</h2>'+(coach?'<p>'+esc(coach)+'</p>':'')+(rows?'<dl>'+rows+'</dl>':'')+
      (line?'<p class="meaning">'+esc(line)+'</p>':'')+'<div class="opts"><button class="btn" data-x>文に もどる</button></div>','spell-review');
  }
})();
