/* 章と演出で絞る。簡易再生は、個別試写と同じ映写機を必要な間だけ一台置く。 */
(() => {
  'use strict';
  const $=id=>document.getElementById(id), all=window.GalleryEntries;
  const kinds={all:'すべて',film:'長編',stage:'舞台',window:'ポップアップ'};
  const chapters=new Map(all.map(e=>[String(e.chapter),e.chapterName.split('　')[0]]));
  const make=(tag,cls='',text='')=>{
    const el=document.createElement(tag);el.className=cls;el.textContent=text;return el;
  };
  const icon=name=>{
    const svg=document.createElementNS('http://www.w3.org/2000/svg','svg');
    const use=document.createElementNS(svg.namespaceURI,'use');
    use.setAttribute('href','#i-'+name);svg.setAttribute('aria-hidden','true');svg.append(use);
    return svg;
  };
  const code=e=>e.chapter+'-'+e.number;
  const identify=e=>code(e)+'　'+e.name+'　'+kinds[e.kind]+(e.legacy?'　旧'+e.legacy:'');
  const normalize=s=>s.normalize('NFKC').toLowerCase().replace(/[‐‑–−ー](?=\d)/g,'-');
  const index=new Map(all.map(e=>[e.id,normalize([e.name,e.id,code(e),e.chapterName,e.scene,
    kinds[e.kind],e.kind==='film'?'通常':'ショート',e.kind==='window'?'金枠 挿絵':'',...e.tags].join(' '))]));
  function matches(e,word){
    if(/^旧?[①-⑳]$/.test(word))return e.legacy===word.at(-1);
    const w=normalize(word);
    if(/^(?:旧)?\d{3}$/.test(w))return e.legacy===w.slice(-3);
    if(/^\d+-\d{1,}$/.test(w))return code(e)===w.replace(/-(\d)$/,'-0$1');
    if(/^\d{1,2}$/.test(w))return Number(e.number)===Number(w);
    return index.get(e.id).includes(w);
  }

  // 詳細からの明示的な復帰にはフラグメント、ブラウザの「戻る」には履歴を使う。
  const query=new URLSearchParams(location.hash.slice(1));
  const state=query.has('gallery')?Object.fromEntries(query):history.state||{};
  let chapter=chapters.has(state.c)?state.c:'all',kind=Object.hasOwn(kinds,state.k)?state.k:'all';
  const search=$('search'), box=$('preview'), screen=$('screen');
  search.value=state.q||'';
  const current=()=>({c:chapter,k:kind,q:search.value,y:Math.round(scrollY)});
  if(query.has('gallery'))history.replaceState(state,'',location.pathname+location.search);
  history.scrollRestoration='manual';
  let shown=[],active,origin,reel,at=0;
  const cards=new Map(), sections=new Map();
  document.title='ギャラリー｜ムービー制作室｜言葉の魔法使いフィン';
  $('total').textContent=all.length;
  for(const [id,label] of [['all','全作品'],...chapters]){
    const b=make('button','',label);b.dataset.chapter=id;
    b.append(make('span','count',id==='all'?all.length:all.filter(e=>String(e.chapter)===id).length));
    b.onclick=()=>{chapter=id;filter();};
    $('chapters').append(b);
  }
  for(const [id,label] of Object.entries(kinds)){
    const b=make('button','',label);b.dataset.kind=id;
    b.prepend(icon(id==='all'?'grid':id));
    b.onclick=()=>{kind=id;filter();};
    $('kinds').append(b);
  }
  function shelf(e){
    const section=make('section'),h=make('h2'),grid=make('div','shelf'),count=make('span','tally');
    const [n,...title]=e.chapterName.split('　');
    const chapterLabel=make('span','chapter',n);
    chapterLabel.prepend(icon('star'));
    h.append(chapterLabel,title.join('　'),make('span','rule'),count);
    section.append(h,grid);$('shelves').append(section);
    sections.set(e.chapter,{section,count,grid});
  }
  function card(e){
    if(!sections.has(e.chapter))shelf(e);
    const b=make('button','work'), frame=make('span','poster'),img=new Image(320,180);
    b.dataset.id=e.id;b.dataset.style=e.kind;b.title=identify(e);
    b.setAttribute('aria-label',identify(e)+' '+e.tags.join(' ')+' を再生');
    b.setAttribute('aria-haspopup','dialog');
    img.alt='';img.loading='lazy';img.decoding='async';
    let retries=2;
    img.onerror=()=>{
      if(retries-- > 0)setTimeout(()=>{img.src=e.image;},600);
      else {img.hidden=true;frame.classList.add('missing');}
    };
    img.src=e.image;
    const mark=make('span','badge',kinds[e.kind]);mark.prepend(icon(e.kind));
    frame.append(img,mark,make('span','runtime',e.dur+'秒'),make('span','triangle'));
    const label=make('span','label');label.append(make('span','num',code(e)),make('strong','',e.name));
    for(const t of e.tags)label.append(make('small','tag',t));
    b.append(frame,label);b.onclick=()=>open(e,b);
    cards.set(e.id,b);sections.get(e.chapter).grid.append(b);
  }
  for(const e of all)card(e);
  function filter(reset=true){
    const words=search.value.trim().split(/\s+/);
    shown=all.filter(e=>{
      const ok=(chapter==='all'||String(e.chapter)===chapter)&&(kind==='all'||e.kind===kind)
        &&words.every(w=>matches(e,w));
      cards.get(e.id).hidden=!ok;
      return ok;
    });
    for(const [ch,s] of sections){
      const n=shown.filter(e=>e.chapter===ch).length;
      s.section.hidden=!n;s.count.textContent=n+'作品';
    }
    for(const b of $('chapters').children)b.setAttribute('aria-pressed',b.dataset.chapter===chapter);
    for(const b of $('kinds').children)b.setAttribute('aria-pressed',b.dataset.kind===kind);
    $('result').textContent=shown.length+'作品';$('empty').hidden=shown.length>0;
    // ページを読み進めたところで絞ったら、見出しの直下に先頭の結果を置く。
    if(reset&&scrollY>document.querySelector('.mast').offsetHeight)scrollTo(0,document.querySelector('.mast').offsetHeight);
  }
  search.oninput=()=>filter();
  $('reset').onclick=()=>{chapter=kind='all';search.value='';filter();search.focus();};
  $('top').onclick=()=>{scrollTo(0,0);$('chapters').firstChild.focus({preventScroll:true});};
  filter(false);
  const restore=y=>scrollTo(0,Number(y)||0);
  restore(state.y);

  function open(e,button){
    origin=button;
    history.replaceState(current(),'');
    history.pushState({...current(),preview:true},'');
    box.showModal();show(shown.indexOf(e));
  }
  function show(i){
    if(!shown[i])return;
    at=i;
    const e=shown[i], isFilm=e.kind==='film', reuse=!isFilm&&active&&active.kind!=='film'&&reel?.contentWindow?.nextShort;
    active=e;box.dataset.id=e.id;
    $('heading').textContent=e.name;$('no').textContent=code(e);
    $('position').textContent=(at+1)+' / '+shown.length;
    $('previous').disabled=at===0;$('next').disabled=at===shown.length-1;
    const href=(isFilm?'index.html?movie=':'shorts.html?id=')+encodeURIComponent(e.id);
    $('detail').href=href+'#gallery&'+new URLSearchParams(current());
    if(reuse){
      reel.title=e.name;reuse(e.id);return;
    }
    screen.replaceChildren();
    reel=make('iframe');reel.title=e.name;
    reel.src=href+'&quick=1&play=1';
    reel.onload=event=>event.target.contentDocument?.addEventListener('keydown',keys);
    screen.append(reel);
  }
  function close(){
    screen.replaceChildren();reel=active=null;
    box.close();origin?.focus({preventScroll:true});
  }
  function dismiss(){
    if(!box.open)return;
    close();
    if(history.state?.preview)history.back();
  }
  function keys(ev){
    if(!box.open||ev.altKey||ev.ctrlKey||ev.metaKey)return;
    if(ev.key==='Escape'){ev.preventDefault();dismiss();return;}
    if(ev.target.matches('input,select'))return;
    if(ev.key==='ArrowLeft'||ev.key==='ArrowRight'){
      ev.preventDefault();show(at+(ev.key==='ArrowLeft'?-1:1));
    }
  }
  $('previous').onclick=()=>show(at-1);$('next').onclick=()=>show(at+1);
  $('dismiss').onclick=dismiss;
  $('detail').onclick=event=>{
    if(event.metaKey||event.ctrlKey||event.shiftKey||event.altKey)return;
    event.preventDefault();
    const target=new URL($('detail').href), w=reel.contentWindow;
    const player=w.studio?.player||w.document.querySelector('#stage iframe')?.contentWindow?.Projector;
    if(player&&(player.film||player.entry)?.id===active.id&&player.time>0&&player.time<active.dur-.01){
      target.searchParams.set('t',player.time.toFixed(3));
    }
    close();location.replace(target.href);
  };
  box.oncancel=e=>{e.preventDefault();dismiss();};
  box.onclick=e=>{if(e.target===box)dismiss();};
  document.addEventListener('keydown',keys);
  window.addEventListener('popstate',e=>{
    if(box.open)close();
    if(e.state?.y!==undefined)restore(e.state.y);
  });
  window.addEventListener('pagehide',()=>{if(box.open)close();});
  window.addEventListener('pageshow',e=>{if(e.persisted)restore(history.state?.y);});
})();
