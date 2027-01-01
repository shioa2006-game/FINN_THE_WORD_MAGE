/* 第二章の呪文パネル・名札帳・地図。5.2-B の入力を本編につなぐ。
 * 永続的な名札と、授業で借りた名・地図で選んだ絵・写す字を区別する。
 * 判定は Ch2.cast / Ch2.rules.run に任せ、ここでは詠唱前の候補だけを見る。 */
(function (H, C) {
  'use strict';
  const {ui:U, play:Y, sp:Q, world:W, stage:G, pen:P, laws:L, lang, $, WORDS:words} = H;
  const {esc} = U, M = H.winterMagic = {};
  const winter = () => H.S.ch === 2, world = () => H.winter.world();
  const se = k => H.audio.se(k), hint = t => { se('ng'); U.tip(t); };
  const name = e => e.s.hid ? '影' : e.name;
  const place = id => window.WinterMaps.places[id]?.[0] || H.scenes[id]?.name || '';
  const tagLabel = id => C.tags[id]?.label || C.callable(world()).find(t=>t.name===id)?.label || '名札';
  const called = q => q?.owner ? tagLabel(q.owner)+'の持ち物（'+(q===Q.to?M.destinations():M.targets(q)).length+'）' : q?.name ? tagLabel(q.name) : q?.map ? '羅針盤' :
    q?.bag ? H.things[q.bag].name : '';
  const letterWord = w => ({ice:'ak',heavy:'ruf',small:'gran'})[w] || w;
  const letterName = w => ({name:'名前',ice:'氷',heavy:'重さ',small:'小ささ'})[w] || words[w]?.kana || '';
  const positive = tok => tok.w === 'mira' && !tok.neg;
  M.copies = () => lang.read(Q.fx).list.some(positive);
  M.remote = q => !!(q?.name || q?.owner || q?.map || q?.bag);
  M.needTo = list => !!Q.who && (list.some(positive) || Q.who.bag && list.some(t=>t.w==='vel'&&!t.neg));
  M.targets = who => who?.owner ? (W.fighting?[]:C.belongings(world(),who.owner)) : !who?.name ? [] : W.fighting ? C.rules.find(H,H.bt,who) : C.callee(H,world(),who.name);
  const source = () => U.targets().length===1 ? U.targets()[0] : null;
  const letters = () => {
    const e=source();
    return !e ? [] : W.fighting ? C.rules.letters(e) : C.letters(H,e,!!Q.who?.name);
  };
  M.destinations = (to=Q.to) => {
    if(!to || to.place) return [];
    if(typeof to==='string') return [W.get(to)].filter(Boolean);
    const targets=to.name||to.owner ? M.targets(to) : W.fighting ? C.rules.find(H,H.bt,to) : L.targets(U.pool(),to);
    const e=source();
    return targets.filter(q=>q!==e&&!q.in);
  };
  M.spell = () => {
    let to=Q.to;
    if(!W.fighting){
      if(typeof to==='string') to={id:to};
      else if(to?.name && M.copies()) to={id:M.destinations()[0]?.id};
    }
    return {who:Q.who&&{...Q.who},fx:Q.fx.slice(),to,letter:Q.letter};
  };
  const hasTags = () => H.S.tags?.length || H.F('tagbook') || C.lesson(world());
  const listed = id => C.callable(world()).some(q=>q.name===id);
  // 入れ直しや時間切れで元の字が変わる。前の文の字・宛先をそのまま使わない。
  let lastSource;
  M.validate = () => {
    if(Q.who?.owner && !M.targets(Q.who).length) Q.who=null;
    if(Q.to?.owner && (!M.copies()||!M.targets(Q.to).length)) Q.to=null;
    if(Q.who?.name && !listed(Q.who.name) || Q.who?.bag && !C.bagged(world()).includes(Q.who.bag)) Q.who=null;
    if(Q.to?.name && !listed(Q.to.name)) Q.to=null;
    if(!M.copies()){
      Q.letter=lastSource=null;
      if(Q.to?.sel || Q.to?.place) Q.to=null;
      return;
    }
    const from=source(), choices=letters();
    if(lastSource!==from || !choices.includes(Q.letter)) Q.letter=null;
    lastSource=from;
    if(choices.length===1) Q.letter=choices[0];
  };
  function why(){
    if(!source()) return '「どれを」で、写すもとを一つえらぼう。';
    if(!letters().length) return 'いまは写せる字がないよ。いのちや、ぬけている字は写せない。';
    if(!Q.letter) return '「字をえらぶ」で、写す字を一つ決めよう。';
    if((Q.to?.sel||Q.to?.owner) && lang.read(Q.fx).list.some(t=>t.w==='vel'&&!t.neg)) return 'ヴェルの行き先は一つ。別々の文で試そう。';
    if(Q.to && !Q.to.place && !M.destinations().length) return 'その字は、ここにいる別の相手に写そう。';
    return '';
  }
  const button = (label, attr) => '<button type="button" class="sw extra" '+attr+'>'+label+'</button>';
  M.reviewLabels=()=>({who:called(Q.who),to:called(Q.to),letter:letterName(Q.letter)});
  M.panel = (pn,T,need) => {
    const prompt=H.$('#winterAction');
    const action=!H.busy()&&!W.fighting&&W.place&&H.story.cur()?.at===W.place&&C.prompt(world());
    prompt.hidden=!action;
    if(action)prompt.textContent=action[0]+' ›';
    const copy=M.copies(), from=called(Q.who), w=Q.letter;
    const dest=Q.to?.sel ? lang.phrase(Q.to.sel)+'（'+M.destinations().length+'）' : called(Q.to);
    if(hasTags()){
      const text=C.lesson(world())?'授業の札':'名札帳';
      $('.who label',pn).insertAdjacentHTML('beforeend',button(text,'data-names="who"'));
      if(need) $('.to label',pn).insertAdjacentHTML('beforeend',button(text,'data-names="to"'));
    }
    if(from) $('.who .in',pn).innerHTML='<button class="pt" data-drop="">'+(Q.who.name?'名札・':'')+esc(from)+' ×</button>';
    if(dest) $('.to .in',pn).textContent=(Q.to?.name?'名札・':'')+dest.replace(/すべて（(\d+)）$/,' ×$1');
    const line=$('.tr .ln',pn), who=from || (Q.who?.sel ? lang.phrase(Q.who.sel) : T.map(name).join('、'));
    const to=dest || (Q.to&&W.get(Q.to)?name(W.get(Q.to)):'');
    if(from||dest||copy){
      const action=lang.deed(Q.fx,to,{fly:need,spin:T.some(e=>e.d.wheel)});
      line.textContent='「'+(who||'……')+'を、'+(action||'……')+'」';
      if(!W.fighting && Q.who?.name&&!T.length) line.textContent=who+'は ここにはいない。返事だけなら 聞こえるかも。';
      if(!W.fighting && T.some(e=>e.id==='lostsock') && Q.to?.name==='pupilB')
        line.textContent+='　つま先が くいっと 引かれた！';
      if(copy && Q.who){
        $('.to label',pn).insertAdjacentHTML('beforeend',button('まとめて','data-condition'));
        $('.fx .in',pn).insertAdjacentHTML('beforeend',button(w?'写す字・'+letterName(w):'字をえらぶ','data-select'));
        $('.fx .in',pn).scrollLeft=$('.fx .in',pn).scrollWidth;
        const msg=why();
        const aim=to;
        const deed=action.replace(/写す|写して|うつす|うつして/g,m=>(aim||'どこか')+'へ'+m);
        line.textContent=msg || '「'+who+'の'+letterName(w)+'を、'+deed+'」';
        return msg;
      }
    }
    return '';
  };
  function accept(slot,q){
    se('page'); U.multi=U.inspect=false; Q.focus='fx'; Q.pop=null;
    if(slot==='to') Q.to=q;
    else {Q.who=q; Q.to=null; Q.letter=null;}
    U.closeCard(); U.refresh(); Y.preview();
    if(slot!=='to'&&M.copies()) M.pickLetter();
    else if(U.needTo()&&!Q.to){ Q.focus='to'; U.refresh(); }
  }
  M.pickLetter = (force=false) => {
    if(!M.copies())return;
    if(!source()||!letters().length) return hint(why());
    const options=letters();
    const choose = w => {
      Q.letter=w; Q.focus=Q.to?'fx':'to'; U.refresh();
      if(!Q.to) U.tip(letterName(w)+'を写すよ。行き先をさわるか「まとめて」で条件を選ぼう。');
    };
    if(options.length===1&&!force)return choose(options[0]);
    const o=U.modal('<h2>'+esc(called(Q.who)||name(source()))+'から、どの字を写す？<small>一つだけ。もとの字は消えないよ。</small></h2>'+
      '<div class="letters">'+options.map(w=>{
        const k=letterWord(w), word=words[k];
        return '<button class="btn" data-letter="'+w+'">'+(word?H.inlay.mark(k):H.inlay.icon('tag'))+
          '<b>'+letterName(w)+'</b>'+(word?(k===w?word.noun:'')+(H.knows(k)?'':'（借りる）'):'')+'</button>';
      }).join('')+'</div>');
    for(const b of o.querySelectorAll('[data-letter]')) b.onclick=ev=>{
      ev.stopPropagation(); o.close(); choose(b.dataset.letter);
    };
  };
  function conditions(){
    const a=Q.to?.sel?.slice()||[];
    const base=U.cost()-(Q.to?.sel?.length||0), max=W.fighting?H.bt.breath:H.gear.hero(H.S).breath;
    const o=U.modal('<h2>どこへ　条件でまとめて写す<small>写すもとを除いて、当てはまるものへ</small></h2>'+
      '<p class="result"></p><div class="conditions"></div><div class="confirm">'+
      '<button class="btn" data-back>１字けす</button><button class="btn gold" data-accept>行き先を決める</button></div>','wide');
    function paint(){
      const targets=M.destinations({sel:a}), {dangling}=lang.read(a), neg=lang.read([...a,'ruf']).list.at(-1).neg;
      $('.result',o).textContent=lang.phrase(a)+'　'+(dangling?'もう一語つづけよう':targets.length ?
        '→ '+targets.map(name).join('、'):'当てはまるものがないよ');
      $('[data-accept]',o).disabled=!targets.length||dangling;
      $('[data-back]',o).disabled=!a.length;
      $('.conditions',o).innerHTML=H.WORD_ORDER.filter(H.knows).map(w=>
        '<button class="btn" data-cond="'+w+'" aria-pressed="'+a.includes(w)+'" '+
        (base+a.length>=max||W.fighting&&H.bt.eaten[w]?'disabled':'')+'>'+H.inlay.mark(w)+'<b>'+words[w].kana+
        '</b><small>'+((neg?words[w].nas:words[w].as)||'打ち消す')+'</small></button>').join('');
    }
    paint();
    $('.conditions',o).onclick=ev=>{
      const b=ev.target.closest('[data-cond]');
      if(b){a.push(b.dataset.cond);se('tap');paint();}
    };
    $('[data-back]',o).onclick=()=>{a.pop();paint();};
    $('[data-accept]',o).onclick=ev=>{ev.stopPropagation();o.close();accept('to',{sel:a});};
  }
  M.button = ev => {
    const b=ev.target.closest('.extra');
    if(!b)return false;
    Q.pop=null; se('open');
    if(b.dataset.names) M.tags(b.dataset.names);
    else if(b.hasAttribute('data-condition')) conditions();
    else if(b.hasAttribute('data-select')) M.pickLetter(true);
    return true;
  };
  M.candidates = o => {
    const to=Q.focus==='to', slot=to?'to':'who';
    const menu=H.el('div','magicOptions');
    const entry=(caption,run)=>{
      const b=H.el('button','btn',caption);
      b.onclick=e=>{e.stopPropagation();o.close();run();};menu.append(b);
    };
    if(hasTags())entry('名札帳',()=>M.tags(slot));
    if(!W.fighting && !to && C.bagged(world()).length)entry('落としものの かご',()=>M.basket());
    if(to && M.copies())entry('条件で まとめて写す',conditions);
    $('.picker',o).before(menu);
  };

  // 紙のしるし。字の横に本人が書いた小さな印。白くなった札には何も描かない。
  const paw='M6 17Q12 5 18 17Q21 23 12 20Q3 23 6 17ZM4 10L3 8M9 7V4M15 7V4M20 10L21 8';
  const boat='M2 15H22L17 21H7ZM12 3V15M13 5L20 12H13M10 7L4 12H10';
  const hammer='M4 4H19V10H4ZM10 10V21H14V10';
  const signs={
    pupilB:'M2 5Q12 8 22 5Q19 12 22 19Q12 16 2 19Q5 12 2 5ZM7 10H11L7 14H11',
    lotta:hammer,fin:'M12 12V22M12 12C5 12 7 2 12 2S19 12 12 12',
    morten:'M2 15C2 1 22 1 22 15Q22 20 12 20T2 15ZM10 6L8 10M15 6L13 10',
    johanna:'M5 5L3 18M12 4L10 18M20 3L17 18',
    odile:'M3 5V19M6 5V19M9 5V19M12 5V19M15 5V19M18 5V19M21 11V19',
    axel:'M2 17Q3 8 9 5L8 12Q13 5 22 4L17 17L13 10L8 20',
    maren:'M8 20C4 17 1 10 4 10L7 12V6C7 0 18 0 18 6V20ZM7 17H18',
    tilda:'M10 7C8 0 17 0 14 7C21 2 24 10 17 12C24 14 21 22 14 17C17 24 8 24 10 17C3 22 0 14 7 12C0 10 3 2 10 7ZM12 11V13',
    einar:boat,greta:boat+'M7 16H17',mike:paw,kitten1:paw,kitten2:paw,kitten3:paw,
    pupilA:'M12 12L4 5V19ZM12 12L20 5V19Z',pupilC:'M9 4H15L22 20L12 18L2 20Z',
    hegel:'M3 21L16 8M6 18C6 7 10 3 21 3L18 10L13 12L16 13L6 18',
    mogo:'M11 9L7 4M12 9V2M13 9L17 3M12 22C10 18 4 18 4 13Q4 8 12 8T20 13Q20 17 12 22',
    hidekids:'M5 7V4M11 6V3M18 7V4M6 19V16M12 21V18M19 19V16',
    brun:'M2 4L8 12M22 4L16 12M6 9H18V14C17 22 7 22 6 14Z',
    libra:'M2 4L21 10L7 21L11 12ZM11 12L21 10',
    hanne:'M5 20V12C-3 1 27 1 19 12V20Z',uncle:hammer,
    borg:'M2 16Q7 5 10 13Q14 3 17 11L22 9M3 19L20 17',
    lamper:'M10 12L8 6L12 3L16 6L14 12ZM7 6H17M12 12V21M9 21H15',
    inga:'M12 12L16 2L9 4L12 12L2 8L4 15L12 12L8 22L15 20L12 12L22 16L20 9Z',
    petter:'M6 7L12 2L18 7L12 15ZM6 7H18M12 2V15Q7 19 13 21',
    petterbro:'M5 4H19M5 20H19M7 4V20M17 4V20M7 9L17 7M7 14L17 12M17 12L22 15'
  };
  function signature(id){
    if(!signs[id])return '';
    return '<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" d="'+signs[id]+'"/></svg>';
  }
  // 名札帳と同じ署名。本人を名ざしした時と、送り先を指定した時で札の位置を分ける。
  function tag(c,id,x,y,opacity=1){
    const label=tagLabel(id);
    c.save(); c.globalAlpha*=opacity; c.font=P.font(22,800); c.textBaseline='middle';c.textAlign='left';
    const width=Math.max(116,c.measureText(label).width+57);
    x=H.clamp(x,width*.5+16,1584-width*.5);
    c.translate(x-width*.5,H.clamp(y,148,628));
    P.rr(c,0,-19,width,43,10,'#351b39af');
    P.rr(c,0,-21,width,42,9,P.lg(c,0,-21,0,21,'#fffdea','#ffe5ae'),'#4c2942',2.6);
    P.rr(c,4,-17,width-8,34,6,null,'#cc9655',1.2);
    if(signs[id]){
      P.e(c,22,0,16,16,'#275784','#633344',2);
      P.at(c,10,-12,1,0,()=>P.p(c,signs[id],null,'#fff6cf',2));
    }else c.textAlign='center';
    c.fillStyle='#3c2343';c.fillText(label,signs[id]?43:width*.5,1);
    c.restore();
  }
  const pages=new WeakMap();
  let tracing;
  M.transfer=async (from,dest,letter)=>{
    if(!dest.length)return;
    const b=H.objects.impact(from), key=letterWord(letter), w=words[key]?key:'mira';
    const origin={x:b.cx,y:b.cy};
    const current=tracing={letter,from};
    try{
      se('page');
      await H.magic.launch(from,w,dest,letter==='small'||letter==='heavy',{origin});
    }finally{if(tracing===current)tracing=null;}
  };
  // 戻した字は返却の台詞が終わるまで紙に残す。次の場面に同じIDがあっても引き継がない。
  M.restorePage=async(e,letter)=>{
    pages.set(e,letter);
    se('page');
    await H.wait(610);
  };
  M.returnPage=async e=>{
    const librarian=W.get('libra');
    if(!librarian||!W.ents.includes(e))return;
    // 完了した本だけ。返却先は本人の下、選択に使う座標は変えない。
    const b=G.box(e),dst=G.box(librarian);
    const x=dst.x-22,y=dst.y+17;
    if(!H.opts.calm)for(let i=1;i<=14;i++){
      const q=H.ease(i/14);
      e._dx=(x-b.x)*q;
      e._dy=(y-b.y)*q-58*Math.sin(q*Math.PI);
      e.alpha=Math.min(1,(1-q)*5);
      await H.wait(37);
    }
    H.fx.add('spark',x,y-32,{r:14,col:'#fff0bd',life:.54});
  };
  // 右頁の挿絵は、調べたときの説明と同じ手がかりだけを置く。
  function page(c,b,w,letter){
    const k=b.w/110;
    P.at(c,b.x,b.y-b.h*.56,k,0,()=>{
      P.p(c,'M-45-16Q-26-21-7-19L-6 16Q-27 14-49 20Z',
        P.lg(c,-30,-16,-11,24,'#f6deb1','#fff3d8','#e4bc86'),'#ac7847',1.25);
      P.p(c,'M-44-12Q-26-18-10-15M-44 14Q-24 10-10 12',null,'#d0a167',1);
      P.p(c,'M4-15Q14-22 41-11L43 9Q23 2 4 10Z',
        P.lg(c,6,-16,35,11,'#e9c796','#fff7df','#f7e3bd'));
      if(w==='ak'){
        P.p(c,'M23-16Q39-1 25 3Q8 2 23-16Z',P.lg(c,18,-11,29,4,'#8edef6','#3976bd'),'#46355b',1.6);
        P.e(c,20,-4,1.8,2.3,'#fffced');
        P.p(c,'M9 2Q15 5 23 4Q35 6 39 3',null,'#457fa4',1.6);
      }else if(w==='lumi'){
        P.p(c,'M15-6L11-9L20-11L23-16L27-11L35-8L31-6L29 3L33 6H14L17 3Z',
          P.lg(c,15,-16,31,7,'#fde290','#a95234','#8c4939'),'#563450',1.5);
        P.p(c,'M17-6H29L27 2L19 1Z','#fff087','#593456',1.5);
        P.star(c,23,-2,5,'#fff');
      }else{
        P.p(c,'M11-3L13-15L21-10L29-10L36-14L37-3L32 4L16 3Z','#59395a','#3c304f',1.5);
        for(const x of [18,29])P.e(c,x,-4,2,2.6,'#ffe69b');
        P.p(c,'M11 6L7-1L16 3L23 0L31 4L38 0L36 7','#709576','#405653',1.5);
      }
      if(!letter)return;
      P.glow(c,-26,0,46,'#ffed9b',.53);
      P.glyph(c,letter,-26,0,30,words[letter].hue,3);
      P.star(c,-9,-17,6,'#fff9c2');
    });
  }
  function folded(c,start,t){
    const u=H.opts.calm?1:H.ease(H.clamp((t-start)*H.speed*(H.opts.fast?2:1),0,1));
    P.at(c,783,293,[.33+.67*u,1],-.22*(1-u),()=>{
      P.glow(c,0,0,215,'#fce7c1',.67);
      const edge='M-163 39L-132-17L-139-59L-40-47L18-73L82-53L154-63L132-29L152 15L90 45L31 37L-30 62L-92 41Z';
      P.at(c,0,7,1,0,()=>P.p(c,edge,'#30183083'));
      P.p(c,edge,P.lg(c,-12,-66,4,52,'#fffcdb','#fff9ea','#eab97a'),'#532750',3.7);
      P.p(c,'M-139-59L-40-47L-92 41L-94-34ZM18-73L31 37L-40-47ZM90 45L82-53L154-63L97-41Z','#c6774938');
      P.p(c,'M-91 39L-40-46L31 36L82-52M18-72L-40-46M90 44L82-52',null,'#ce955f',2);
      P.at(c,-129,-17,1.5,0,()=>P.p(c,signs.libra,'#b9d4ee','#4b4d7c',1.9));
      c.globalAlpha*=H.clamp((u-.55)/.45,0,1);
      c.fillStyle='#443757';c.textAlign='center';c.font=P.font(47,800);
      c.fillText('リブラ',6,14);
      P.star(c,119,-24,9,'#faad57');
    });
  }
  // 一筋の糸。始点は手、糸巻きの中心が終点。印を読み終えてからだけ、海の方へ伸ばす。
  M.reel=(c,x,y,u)=>{
    const t=H.ease(H.clamp((u-.22)/.61,0,1)), x0=x, y0=y;
    const dx=1550-x0,dy=165-y0;
    const line=Array.from({length:29},(_,i)=>{
      const a=t*i/28;
      return [x0+dx*a,y0+dy*a-Math.max(0,-dy)*4.1*a*(1-a)**2];
    });
    const [rx,ry]=line.at(-1),fade=H.clamp((1-u)*7,0,1);
    c.save();c.globalAlpha*=fade;
    if(t>0){
      P.line(c,line,'#16346d',7);P.line(c,line,'#86e5ff',4);P.line(c,line,'#fffced',1.6);
      for(const i of [4,13,21])P.star(c,...line[i],5,'#fff8c9');
    }
    tag(c,'petterbro',x0+54,y0-83);
    P.glow(c,x0,y0,38,'#fff2ac',.73);P.star(c,x0,y0,11,'#fff3ac');
    P.at(c,rx,ry,1.52-.69*t,H.opts.calm?0:t*Math.PI*4,()=>{
      c.globalAlpha*=H.clamp((.92-u)*10,0,1);
      P.glow(c,0,0,55,'#6ddaff',.68);
      c.translate(0,25);
      ObjectArt.paint(c,'lostreel',1,{state:'normal',role:'target',mag:1,lod:2,dark:false});
    });
    if(u>.77)P.star(c,rx,ry,Math.sin((u-.77)*Math.PI/.23)*24,'#fffcda');
    c.restore();
  };
  function parcel(c,b){
    const x=b.x-42,y=b.y-78;
    P.at(c,x,y,1,-.09,()=>{
      P.p(c,'M-31-8L-10-21L31-15L30 16L12 29L-31 22Z',
        P.lg(c,-20,-21,7,29,'#ffefbd','#db9f60','#a85332'),'#422541',2.4);
      P.p(c,'M-30-8L10-2L31-15L11-2L12 28L-30 22Z','#ecbf78','#6e3c36',1.4);
      P.p(c,'M-26 14L-26 2L-14 3L-14 15Z','#fffae3','#6e3938',1.2);
      P.p(c,'M-11 25V-5L10-18M-20-15L21-9V22M-31 8L11 13L31 1',null,'#17446a',4.1);
      P.p(c,'M-11 25V-5L10-18M-20-15L21-9V22M-31 8L11 13L31 1',null,'#86d4e8',1.7);
      P.e(c,-11,10,7,7,'#b53d41','#6d2b43',1.6);
      P.star(c,-11,9,4,'#ffeea2');
    });
  }
  M.foreground=(c,t)=>{
    if(W.fighting)return;
    const gift=H.winter.showGift;
    if(gift?.id==='reel'&&W.get('petter'))parcel(c,G.box(W.get('petter')));
    if(gift?.id==='libra')folded(c,gift.start,t);
    if(W.place==='library'||W.place==='class')for(const e of W.ents){
      if(!e.d.want||e.s.hid||e.gone)continue;
      c.save();c.globalAlpha*=e.alpha??1;
      const written=pages.get(e)||(W.place==='class'&&e.id==='pale2'&&H.F('pale2')?'lumi':null);
      page(c,G.box(e),e.d.want,written);c.restore();
    }
    // 札は二本目の飛翔でも同じ位置に留め、顔にはかぶせない。
    const name=Q.who?.name||(tracing?.letter==='name'&&tracing.from.id);
    if(name&&!H.F('white_'+name)&&H.busy()&&(tracing||W.get('fin')?.cast)){
      const e=W.get(name);
      if(e){
        const b=G.box(e),marked=Q.marks?.includes(e);
        tag(c,name,b.x,b.y-b.h-(marked?88:30));
      }
    }
  };
  const borrowed=id=>id==='johanna'&&!H.F('tagbook') || id==='petterbro'&&!H.F('q_reel2');
  // manage は帳面を読む時。copy は書き写すお手本を選ぶ時で、選んだ札を返す（呪文には入れない）
  M.tags=(slot='who',layer='')=>new Promise(resolve=>{
    const S=H.S, w=world(), battle=W.fighting&&slot!=='manage', manage=slot==='manage', copy=slot==='copy';
    let model;
    const visible=C.callable(w).filter(t=>!copy||S.tags.includes(t.name)&&!borrowed(t.name));
    const white=H.F('white_pupilB');
    // 呪文の相手を選ぶだけなら、まだ帳面の中の頁を読んでいない。
    function openBook(){
      if(H.F('tagbook')&&!H.F('openedbook')){ H.setF('openedbook'); if(!battle&&!H.busy()) H.save(); }
    }
    if(manage)openBook();
    if(white) visible.unshift({name:'pupilB',label:'白い名札'});
    const title=manage?'名前を 読む':copy?'お手本にする 札':slot==='who'?'どれを':M.copies()?'どこへ ・ 写す相手':'どこへ ・ 送り先の本人';
    const total=S.tags.filter(id=>C.tags[id]&&!borrowed(id)).length;
    const o=U.modal('<h2>'+(H.F('tagbook')?'名札帳':'授業の札')+'<small>'+title+
      (H.F('tagbook')?'　'+total+' / '+C.TAGS.length:'')+'</small></h2>'+
      '<div class="magicOptions"></div><div class="signatures"></div><div class="tagNote" hidden></div>'+
      (H.F('tagbook')?'<p class="blankPage">'+C.lastPage+'</p>':''),'big names',layer,()=>resolve(model));
    const grid=$('.signatures',o), note=$('.tagNote',o);
    function paint(){
      grid.innerHTML=visible.map(({name:id,label})=>{
        const blank=id==='pupilB'&&white;
        const lesson=C.lesson(w), has=S.tags.includes(id);
        const note=lesson||borrowed(id)?'借りた札':blank?'……':!has?'仮の名':'';
        const count=slot==='who'?M.targets({owner:id}).length:
          slot==='to'&&!lesson&&M.copies()?M.destinations({owner:id}).length:0;
        const option=(count?'<button class="btn gold" data-owner="'+id+'">持ち物 '+count+'つ</button>':'')+
          (lesson&&count?'':'<button data-note="'+id+'" aria-label="'+esc(label)+'の頁">'+H.inlay.icon('book')+'</button>');
        return '<div class="signature'+(lesson?' lesson':'')+'"><button data-tag="'+id+'" '+(blank&&!manage?'disabled':'')+'>'+
          (blank?'':signature(id))+'<b>'+esc(label)+(lesson?' 本人':'')+'</b>'+(note?'<small>'+note+'</small>':'')+'</button>'+option+'</div>';
      }).join('');
    }
    function detail(id){
      openBook();
      const d=C.tags[id], blank=id==='pupilB'&&white;
      const found=d&&S.tags.includes(id)&&!borrowed(id);
      const here=found&&!blank?C.where(w,id):[];
      const text=blank?'……':!found?'聞いた名前を、書きとめておいた。':d.hand+'。　'+d.sign;
      const n=1+(w.n('t_'+id)||0);
      const notes=found&&!blank?d.notes.slice(0,n).map(t=>'<p>'+esc(t)+'</p>').join(''):'';
      const lines=found&&!blank?Object.keys(S.tagLines[id]||{}).filter(k=>d.say[k]).map(k=>'<p>'+esc(words[k.replace('-','')]?.kana||'')+'　「'+esc(d.say[k])+'」</p>').join(''):'';
      grid.hidden=true;note.hidden=false;
      note.innerHTML='<button class="btn" data-all>← 一覧</button><h3>'+(blank?'白い名札':signature(id)+esc(tagLabel(id)))+'</h3>'+
        '<p>'+esc(text)+'</p>'+notes+lines+
        (here.length?'<p>いまいる所　'+here.map(place).map(esc).join('、')+'</p>':'');
      $('[data-all]',note).onclick=()=>{grid.hidden=false;note.hidden=true;$('[data-note="'+id+'"]',grid)?.focus();};
      $('[data-all]',note).focus();
    }
    const options=$('.magicOptions',o);
    if(battle&&H.bt.canName){
      const command=H.el('button','btn gold','部屋の名を 告げる');
      command.onclick=ev=>{ev.stopPropagation();o.close();H.fight.special({k:'command'});};options.append(command);
    }
    if(battle&&C.fights[H.bt.opt.winter]?.coach){
      const demo=H.el('button','btn gold','お手本を見る');
      demo.onclick=ev=>{ev.stopPropagation();o.close();M.coach(C.fights[H.bt.opt.winter].coach);};options.append(demo);
    }
    if(!battle&&!manage&&!H.busy()&&slot==='who'&&C.bagged(w).length){
      const bag=H.el('button','btn','落としものの かご');
      bag.onclick=ev=>{ev.stopPropagation();o.close();M.basket();};options.append(bag);
    }
    if(!manage)options.append(H.el('b','',copy?'腕に 書きたい 名前を えらぼう。':title+'　名前を押すと、呪文に入る。'));
    grid.onclick=ev=>{
      const b=ev.target.closest('button');if(!b||b.disabled)return;
      ev.stopPropagation();
      if(b.dataset.owner){o.close();accept(slot,{owner:b.dataset.owner});return;}
      if(b.dataset.note||manage)return detail(b.dataset.note||b.dataset.tag);
      if(copy){model=b.dataset.tag;o.close();return;}
      o.close();accept(slot,{name:b.dataset.tag});
    };
    paint();
  });
  M.basket=()=>{
    const all=C.bagged(world());
    const o=U.modal('<h2>落としものの かご<small>調べると、持ち主の手がかりが 見つかる。</small></h2>'+
      '<div class="list basket">'+all.map(id=>'<div class="it"><canvas width="128" height="128"></canvas><b>'+esc(H.things[id].name)+'</b>'+
      '<button class="btn" data-clue="'+id+'">調べる</button> <button class="btn gold" data-bag="'+id+'">どれを</button></div>').join('')+'</div>','wide');
    for(const b of o.querySelectorAll('[data-bag],[data-clue]')){
      if(b.dataset.bag)window.WinterIcons.draw($('canvas',b.parentNode).getContext('2d'),b.dataset.bag);
      b.onclick=ev=>{ev.stopPropagation();o.close();if(b.dataset.bag)accept('who',{bag:b.dataset.bag});else H.winter.clue(b.dataset.clue);};
    }
  };

  // 地図から現地へ移動する。魔法を試せる絵は、湖を探す羅針盤。
  function mapState(){
    const w=world();
    const open=Object.keys(window.WinterMaps.places).filter(id=>id==='tower'?
      Object.keys(window.WinterMaps.rooms).some(k=>C.openNow(w,k)):C.openNow(w,id));
    return {
      nameplates:false, current:W.place, goal:H.story.where(), open,
      night:C.night(w),
      travellers:w.step==='j2', lamps:C.when(w,'step>=j1'),
      lake:H.F('lake'), drifts:false, end:w.step==='xx', dawn:w.step==='y1',
      returned:Object.keys(window.WinterMaps.windows).filter(k=>H.F('back_'+k)),
      visited:Object.keys(window.WinterMaps.rooms).filter(k=>H.F('tower_'+k)||W.place===k),
      landing:H.F('tower_landing')||C.openNow(w,'landing')
    };
  }
  M.mapState=mapState;
  function sheetMap(o,tower,opt){
    const cv=P.canvas(H.opts.low?1000:2000,H.opts.low?520:1040), c=cv.getContext('2d');
    c.scale(cv.width/1000,cv.width/1000);cv.className='map-base';cv.setAttribute('aria-hidden','true');
    $('.mapw',o).replaceChildren(cv);
    return t=>window.WinterMaps.draw(c,tower?'tower':'region',t,'plain',opt);
  }
  function pin(o,id,[caption,x,y,cx,cy,width,height],here,goal,badge,select){
    const b=H.el('button','pin'+(here?' here':goal?' goal':''));
    b.id='map-'+id;b.dataset.p=id;
    b.innerHTML='<span class="place-name">'+esc(caption)+'</span>'+(badge?'<small>'+esc(badge)+'</small>':'');
    if(here)b.setAttribute('aria-current','location');
    b.style.left=x/10+'%';b.style.top=y/5.2+'%';
    b.onclick=ev=>{ev.stopPropagation();select(id);};
    const w=$('.mapw',o);
    if(width){
      const hit=H.el('label','landmark');
      hit.htmlFor=b.id;hit.setAttribute('aria-hidden','true');
      hit.style.left=(cx-width/2)/10+'%';hit.style.top=(cy-height/2)/5.2+'%';
      hit.style.width=width/10+'%';hit.style.height=height/5.2+'%';
      w.append(hit);
    }
    w.append(b);
  }
  M.map=forced=>new Promise(resolve=>{
    const A=window.WinterMaps,w=world(),here=W.place, step=H.story.cur(), opt=mapState();
    let tower=false;
    if(w.step==='x2' && here==='class'){
      U.say('lotta','点呼の途中だよ。フィン、一枚目の札を……。');
      return resolve();
    }
    const canVisit=id=>H.places[id]?.open();
    const area=id=>C.places[id]?.tower?'tower':id==='home'?'village':id;
    const goal=H.story.where();
    const o=U.modal('<h2></h2><div class="mapw"></div>','atlas winterAtlas','',resolve);
    const finish=id=>{
      o.close(); se('page');Y.enter(id);
    };
    function select(id){
      if(id==='tower'){tower=true;se('page');paint();return;}
      if(id==='compass'){o.close();accept('who',{map:id});return;}
      if(here===id||!canVisit(id))return;
      finish(id);
    }
    function paint(){
      const title=$('h2',o);
      title.textContent=tower?'名の塔':'地図';
      const mode=(text,k,on,fn)=>{
        const b=H.el('button','btn'+(on?' gold':''),text);
        b.dataset.mode=k;
        if(k!=='region')b.setAttribute('aria-pressed',String(on));
        b.onclick=ev=>{ev.stopPropagation();se('page');fn();paint();};title.append(b);
      };
      if(tower)mode('← 地図','region',false,()=>tower=false);
      title.append(H.el('small','',esc(H.story.goal()||'行きたい場所を えらぶ')));
      sheetMap(o,tower,opt)(1.4);
      const put=(id,data)=>{
        const current=tower?here:area(here), next=tower?goal:area(goal);
        const badge=id!=='tower'&&H.sides.badge(id)?'たのみごと':'';
        const reason=C.reason(w,id);
        pin(o,id,data,current===id,next===id,reason||badge,select);
        if(!canVisit(id)&&reason) H.$('#map-'+id,o).disabled=true;
      };
      if(tower){
        for(const [id,[label,y]] of Object.entries(A.rooms)){
          if(!canVisit(id)&&!C.reason(w,id))continue;
          put(id,[opt.visited.includes(id)?H.scenes[id].name:'第'+C.places[id].tower+'層へ',703,y,366,y,236,45]);
        }
        if(canVisit('landing'))put('landing',A.landing);
        return;
      }
      const showTower=Object.keys(A.rooms).some(canVisit)||canVisit('landing');
      for(const [id,row] of Object.entries(A.places)){
        if(id==='tower'?!showTower:!canVisit(id))continue;
        const data=row.slice();
        if(id==='hall'&&showTower)data[1]=397;
        put(id,data);
      }
      if(canVisit('home'))put('home',['フィンの家',108,484]);
      if(canVisit('west'))put('west',['町の西口',350,337]);
      if(!opt.lake&&C.when(w,'step>='+C.mapArt.compass.from))put('compass',['羅針盤',92,260,92,190,108,112]);
    }
    paint();
  });
  // 羅針盤そのものにかけた魔法で湖を発見する。
  M.answer=()=>new Promise(resolve=>{
    const opt={...mapState(),lake:true};
    const o=U.modal('<h2>羅針盤の下</h2><div class="mapw"></div>','atlas','',resolve);
    const draw=sheetMap(o,false,opt), start=performance.now(), done=o.close;
    const duration=1550/(H.speed*(H.opts.fast?2:1));
    let last=-100;
    function tick(now){
      if(o.close!==done||!o.classList.contains('on'))return;
      const dt=now-start;
      if(dt>=duration){done();return;}
      if(dt-last>45){
        draw(H.opts.low||H.opts.calm?4.8:4.9*dt/duration);last=dt;
      }
      requestAnimationFrame(tick);
    }
    tick(start);
    if(H.auto) setTimeout(done,duration);
  });

  // 重なった写しは残り時間の短い方を優先し、ほかの字は個数で知らせる。
  M.timers=c=>{
    if(W.fighting&&(!H.bt||H.bt.showEnding))return;
    const now=W.fighting?H.bt.turn:world().now, boxes=[];
    const lighting=!W.fighting&&W.place==='tw4'&&H.busy()&&W.ents.filter(e=>e.d.house&&e.copies?.lumi).length>2;
    for(const e of W.ents){
      if(!e.copies||e.gone||e.in||e.ghost||e.s.hid)continue;
      const all=Object.entries(e.copies).filter(([k])=>!lighting||k!=='lumi').sort((a,b)=>a[1].until-b[1].until);
      if(!all.length)continue;
      const [k,p]=all[0], b=G.box(e);
      const txt=letterName(k)+' '+Math.max(0,Math.ceil(p.until-now))+(W.fighting?'巡':'秒')+(all.length>1?' ＋'+(all.length-1):'');
      c.save(); c.font=P.font(19,800);c.textAlign='center';c.textBaseline='middle';
      const width=c.measureText(txt).width+17;
      const x=H.clamp(b.x,width/2+3,1597-width/2),y=Math.min(b.y+19,666);
      P.rr(c,x-width/2,y-14,width,28,11,'#172947ed','#97f0ec',2);
      boxes.push({l:x-width/2-3,r:x+width/2+3,t:y-17,b:y+17});
      c.fillStyle='#ddfffd';c.fillText(txt,x,y);c.restore();
    }
    return boxes;
  };

  // お手本はしるべから。本人の文と照準だけを一時的に預かり、台本・記録・時計には触れない。
  M.guide=o=>{
    if(!winter())return;
    const step=H.story.cur(), opts=$('.opts',o);
    const add=(k,text,fn)=>{
      const b=H.el('button','btn',text); b.dataset[k]='';
      b.onclick=ev=>{ev.stopPropagation();o.close();fn();};opts.append(b);
    };
    if(step?.coach&&(!step.at || step.at===W.place)&&H.F('in_'+step.id))add('coach','お手本を見る',step.coach);
    if(H.F('tagbook'))add('tagbook','名札帳を ひらく',()=>M.tags('manage'));
    if(C.bagged(world()).length)add('basket','落としものの かご',M.basket);
  };
  M.coach=async q=>{
    if(!winter()||!q||H.busy())return;
    const saved={...Q}, savedSource=lastSource, app=$('#app');
    const note=H.el('div','winterLesson','<b>お手本　'+esc(q.title)+'</b><span></span><button class="btn gold">やめる</button>');
    app.append(note);app.classList.add('showingWinter');
    let stop=false;
    $('button',note).onclick=()=>{stop=true;};
    const show=async (text,sel,ms=1150)=>{
      if(stop)return;
      U.refresh();
      $('span',note).textContent=text;
      const focus=$(sel); focus?.classList.add('lessonPoint');
      await H.wait(ms);
      focus?.classList.remove('lessonPoint');
    };
    const empty={who:null,fx:[],to:null,letter:null,pop:null,focus:'fx',marks:[]};
    try{
      await H.hold(async()=>{
        for(const [i,row] of q.demo.entries()){
          if(stop)break;
          Object.assign(Q,empty);
          const label=called(row.who)||W.get(row.who.id)?.name;
          await show('「どれを」に '+label+'。',row.who.name?'[data-names=who]':'.box.who');
          Q.who=row.who;
          const target=U.targets()[0];
          Q.marks=target&&!target.in&&!target.s.hid?[target]:[];
          if(!target)break;
          for(const k of row.words.split(' ')){
            await show('「どうする」に '+words[k].kana+'。','.tile[data-w="'+k+'"]');
            Q.fx=Q.fx.concat(k);
          }
          if(row.letter){
            await show(q.lines[0],'[data-select]',1900);
            Q.letter=row.letter;
          }
          if(row.to){
            const dest=called(row.to)||W.get(row.to.id)?.name;
            await show('「どこへ」に '+dest+'。',row.to.name?'[data-names=to]':'.box.to');
            Q.to=row.to.id||row.to;
          }
          await show('この文で、となえる。','.cast');
          if(stop)break;
          const from=target.in||target, end=row.to?.id&&W.get(row.to.id);
          await Y.fly(Q.fx[0],[from],false,W.get('morten')||W.get('fin'));
          if(end&&row.letter)await M.transfer(from,[end],row.letter);
          const effect=end||from;
          const before=effect.s, x=effect.x;
          try{
            if(row.letter)effect.s={...before,light:1};
            if(row.words==='ruf')effect.s={...before,up:1};
            if(row.ev==='drawn')effect.x+=45;
            if(row.ev!=='undrawn')G.poke(effect,.17,0);
            if(q.demo.length===1&&!row.letter)await show(q.lines[0],'.box.who',1700);
            await show(q.lines[q.demo.length>1?i:1],'.tr',2050);
          }finally{effect.s=before;effect.x=x;}
        }
      });
    }finally{
      note.remove();app.classList.remove('showingWinter');$('.demoRibbon')?.remove();
      Object.assign(Q,saved);lastSource=savedSource;U.refresh();
    }
  };
})(window.HV,window.Ch2);
