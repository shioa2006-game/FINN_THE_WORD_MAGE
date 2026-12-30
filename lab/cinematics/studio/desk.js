/* ここから先は制作室専用。本編からは読み込まない。 */
(() => {
  'use strict';
  const $=id=>document.getElementById(id), q=new URLSearchParams(location.search);
  const icons={
    play:'M6 3L21 12 6 21Z',pause:'M5 4H10V20H5ZM14 4H19V20H14Z',
    again:'M3 11a9 9 0 1 1 2 7 M3 4v7h7',
    prev:'M5 5V19 M19 5L9 12 19 19Z',next:'M19 5V19 M5 5L15 12 5 19Z',
    skip:'M21 5V19M3 5L11 12 3 19ZM12 5L20 12 12 19Z',
    loop:'M4 10V7Q4 5 7 5H19L16 2M19 5L16 8 M20 14V17Q20 19 17 19H5L8 22M5 19L8 16',
    link:'M10 14L14 10M8 10L6 12A4 4 0 0 0 12 18L15 15M9 9L12 6A4 4 0 0 1 18 12L16 14',
    full:'M4 10V4H10M14 4H20V10M20 14V20H14M10 20H4V14',
    layers:'M12 3L22 8L12 13L2 8ZM2 12L12 17L22 12M2 16L12 21L22 16',
    mute:'M3 9H7L12 5V19L7 15H3ZM16 9L22 15M22 9L16 15',
    sound:'M3 9H7L12 5V19L7 15H3ZM16 8Q20 12 16 16M18 5Q25 12 18 19',
    close:'M5 5L19 19M5 19L19 5',
    cc:'M2 5H22V19H2ZM10 10Q6 8 6 12T10 14M18 10Q14 8 14 12T18 14',
    save:'M12 3V15L7 10M12 15L17 10M3 15V20H21V15',
    view:'M2 12Q12 -3 22 12Q12 27 2 12ZM9 12a3 3 0 1 0 6 0a3 3 0 1 0-6 0'
  };
  function icon(b,key,desc){
    if(b.dataset.active!==key){
      b.querySelector('svg')?.remove();
      const svg=document.createElementNS('http://www.w3.org/2000/svg','svg');
      svg.setAttribute('viewBox','0 0 24 24');svg.setAttribute('aria-hidden','true');
      const path=document.createElementNS(svg.namespaceURI,'path');
      path.setAttribute('d',icons[key]);if(key==='play'||key==='pause')path.setAttribute('fill','currentColor');
      svg.append(path);b.prepend(svg);b.dataset.active=key;
    }
    if(desc&&desc!==b.title)b.title=desc;
    if(b.title&&b.getAttribute('aria-label')!==b.title)b.setAttribute('aria-label',b.title);
  }
  document.querySelectorAll('[data-icon]').forEach(b=>icon(b,b.dataset.icon));
  const pad=n=>String(n).padStart(2,'0'), time=t=>pad(Math.floor(t/60))+':'+pad(Math.floor(t%60));
  const frame=$('frame'),canvas=$('picture'), body=document.body, opts=$('inspect');
  let player,entry,opening=0,fade,timer,selected=-1,scale=1,x=0,y=0,drag;
  const viewing=()=>body.classList.contains('watching');
  function info(text,ms=1800){
    clearTimeout(timer); $('status').hidden=false;$('status').textContent=text;
    if(ms)timer=setTimeout(()=>$('status').hidden=true,ms);
  }
  function update(p){
    // 鑑賞中の非表示パネルは戻ったときに同期。字幕の読み上げと再開操作は常に有効。
    const watch=viewing(),hideResume=!watch||p.playing||p.waiting;
    if($('resume').hidden!==hideResume)$('resume').hidden=hideResume;
    const msg=p.options.text?p.film.lines.find(l=>p.time>=l.start&&p.time<l.end):null;
    const s=msg?(msg.who||'')+msg.text:'';
    if($('spoken').textContent!==s)$('spoken').textContent=s;
    if(watch)return;
    const i=p.index;
    if(selected!==i){
      selected=i;
      Array.from($('cuts').children).forEach((b,n)=>b.setAttribute('aria-current',String(i===n)));
      $('count').textContent=pad(i+1)+' / '+pad(p.film.cuts.length);
      $('prev').disabled=i===0;$('next').disabled=i===p.film.cuts.length-1;
    }
    const stamp=time(p.time);
    if($('now').textContent!==stamp)$('now').textContent=stamp;
    $('time').value=p.time;
    $('time').style.setProperty('--pct',(100*p.time/p.duration)+'%');
    if(!opts.hidden)$('frameNo').textContent=Math.round(p.time*30)+' f';
    icon($('play'),p.playing?'pause':'play',p.playing?'一時停止（スペース）':p.waiting?'字幕を送る':'再生（スペース）');
  }
  function controls(){
    for(const key of ['auto','sound','text','loop'])$(key).setAttribute('aria-pressed',String(player.options[key]));
    icon($('sound'),player.options.sound?'sound':'mute',player.options.sound?'消音':'音を入れる');
    $('speed').value=player.options.speed;
    document.querySelectorAll('[data-option]').forEach(el=>el.checked=player.options[el.dataset.option]);
  }
  function move(){
    const w=frame.clientWidth*(scale-1)*.5,h=frame.clientHeight*(scale-1)*.5;
    x=Math.max(-w,Math.min(w,x));y=Math.max(-h,Math.min(h,y));
    canvas.style.transform='translate('+x+'px,'+y+'px) scale('+scale+')';
    canvas.style.touchAction=scale===1?'manipulation':'none';canvas.style.cursor=scale===1?'':'grab';
    $('zoom').value=scale;$('factor').value=scale.toFixed(1)+'×';
  }
  function shut(){opts.hidden=true;$('settings').setAttribute('aria-expanded','false');}
  function wake(){
    clearTimeout(fade);body.classList.remove('dark');
    if(viewing()&&player?.playing)fade=setTimeout(()=>body.classList.add('dark'),1800);
  }
  // 一覧を初めて見せるときだけ資料画像を読む。上映用Canvasは原画コードだけで完結する。
  function thumbnails(){
    Array.from($('cuts').children).forEach((button,i)=>{
      if(button.firstElementChild?.tagName==='IMG')return;
      const image=new Image();image.alt='';image.decoding='async';image.fetchPriority='low';
      const src=new URL(Film.url('images/'+entry.id+'-'+pad(i+1)+'.webp'));
      if(entry.thumbVersion)src.searchParams.set('v',entry.thumbVersion);
      image.src=src.href;
      button.prepend(image);
    });
  }
  function view(flag){
    if(!flag)thumbnails();
    shut();scale=1;move();body.classList.toggle('watching',flag);
    $('guides').hidden=flag||!$('grid').checked;
    canvas.focus({preventScroll:true});wake();update(player);
  }
  const show=(i,poster=true)=>{
    const c=player.film.cuts[i]; if(!c)return;
    player.pause();player.seek(c.start+(poster?c.poster:0));
  };
  function toggle(){
    if(player.playing)player.pause();else player.play();
    wake();
  }
  function step(n){player.pause();player.seek((Math.round(player.time*30)+n)/30);}
  function full(){
    const doc=document.documentElement,f=doc.requestFullscreen||doc.webkitRequestFullscreen;
    if(document.fullscreenElement||document.webkitFullscreenElement)(document.exitFullscreen||document.webkitExitFullscreen).call(document);
    else if(f)Promise.resolve(f.call(doc)).catch(()=>view(true));
    else view(true);
  }
  function here(){
    const u=new URL(location.href);
    u.search=new URLSearchParams({chapter:entry.chapter,movie:entry.id,t:player.time.toFixed(3)});
    if(!player.options.text)u.searchParams.set('text','0');
    return u.href;
  }
  async function open(f,query){
    const n=++opening;
    player?.destroy();player=null;selected=-1;
    shut();scale=1;drag=null;move();
    $('grid').checked=false;$('guides').hidden=true;
    info('原画を準備しています…',0);document.querySelector('main').inert=true;
    try {
      const film=await Film.load(f);if(n!==opening)return;
      entry=f;
      const use=key=>query?.get(key);
      player=new Film.Player(canvas,film,{
        text:use('text')!=='0',auto:use('auto')!=='0',
        calm:matchMedia('(prefers-reduced-motion: reduce)').matches||use('calm')==='1',
        onFrame:update,onFinish:()=>{wake();if(viewing())view(false);}
      });
      window.studio={player,entry};
      $('duration').value=time(film.duration);$('time').max=film.duration;
      $('cuts').replaceChildren();$('track').querySelectorAll('i').forEach(i=>i.remove());
      film.cuts.forEach((cut,i)=>{
        const b=document.createElement('button');b.className='thumb';
        for(const [tag,val] of [['small','CUT '+pad(i+1)],['time',time(cut.start)],['strong',cut.title]]){
          const o=document.createElement(tag);o.textContent=val;b.append(o);
        }
        b.onclick=()=>show(i);$('cuts').append(b);
        if(i){const tick=document.createElement('i');tick.style.left=cut.start/film.duration*100+'%';$('track').append(tick);}
      });
      const cut=film.cuts[Number(use('cut'))-1],run=use('play')==='1';
      const pos=use('t')!==null&&use('t')!==undefined?Number(use('t')):cut?cut.start+(run?0:cut.poster):0;
      controls();player.seek(pos); $('status').hidden=true;
      if(use('view')==='1')view(true);
      else thumbnails();
      if(run){player.play();wake();}
      document.querySelector('main').inert=false;
      window.studio.ready=performance.now();
    } catch(e){if(n===opening){info('読み込みに失敗しました　'+e.message,0);console.error(e);}}
  }
  function choose(f,query){
    $('chapter').value=f.chapter;
    $('movie').replaceChildren(...Film.catalog.filter(x=>x.chapter===f.chapter).map(x=>new Option(x.name,x.id)));
    $('movie').value=f.id;
    if(!query)history.replaceState(null,'','?movie='+encodeURIComponent(f.id));
    open(f,query);
  }
  for(const [k,name] of new Map(Film.catalog.map(x=>[x.chapter,x.chapterName])))$('chapter').add(new Option(name,k));
  $('chapter').onchange=e=>choose(Film.catalog.find(x=>x.chapter===e.target.value));
  $('movie').onchange=e=>choose(Film.catalog.find(x=>x.id===e.target.value));
  $('play').onclick=toggle;$('again').onclick=()=>{player.seek(0);player.play();};
  $('resume').onclick=toggle;$('skip').onclick=()=>player.skip();
  $('prev').onclick=()=>show(player.index-1);$('next').onclick=()=>show(player.index+1);
  $('time').oninput=e=>{
    // pause の表示同期でスライダーが前の時刻に戻る前に、移動先を確保する。
    const target=+e.target.value;
    player.pause();player.seek(target);
  };
  $('speed').onchange=e=>player.set('speed',+e.target.value);
  for(const key of ['auto','text','sound','loop'])$(key).onclick=()=>{player.set(key,!player.options[key]);controls();};
  $('full').onclick=full;
  $('watch').onclick=()=>{if(player){view(true);player.play();wake();}};
  $('leave').onclick=()=>view(false);
  $('grid').onchange=e=>$('guides').hidden=!e.target.checked;
  $('zoom').oninput=e=>{scale=+e.target.value;move();};
  document.querySelectorAll('[data-option]').forEach(el=>el.onchange=()=>player.set(el.dataset.option,el.checked));
  $('settings').onclick=()=>{opts.hidden=!opts.hidden;$('settings').setAttribute('aria-expanded',String(!opts.hidden));update(player);};
  $('close').onclick=shut;
  $('forward').onclick=()=>step(1);$('back').onclick=()=>step(-1);
  $('share').onclick=async()=>{
    const s=here();
    try{await navigator.clipboard.writeText(s);info('この時刻のURLをコピーしました');}catch{prompt('この時刻のURL',s);}
  };
  $('download').onclick=()=>{
    if(!player)return;
    const name=entry.id+'-'+pad(player.index+1)+'-'+Math.round(player.time*1000)+'.png';
    canvas.toBlob(b=>{
      const link=document.createElement('a');link.href=URL.createObjectURL(b);link.download=name;
      link.click();setTimeout(()=>URL.revokeObjectURL(link.href),4000);
    });
  };
  window.addEventListener('resize',move);
  document.addEventListener('pointerdown',e=>{if(!opts.contains(e.target)&&!$('settings').contains(e.target))shut();wake();});
  document.addEventListener('pointermove',wake);
  canvas.onpointerdown=e=>{
    if(scale===1)return;
    drag=[e.clientX-x,e.clientY-y];canvas.setPointerCapture(e.pointerId);
  };
  canvas.onpointermove=e=>{if(drag){x=e.clientX-drag[0];y=e.clientY-drag[1];move();}};
  canvas.onlostpointercapture=()=>drag=null;
  canvas.onclick=()=>{if(scale===1){player.advance();wake();}};
  document.addEventListener('keydown',e=>{
    if(!player||e.ctrlKey||e.altKey||e.metaKey)return;
    if(e.key==='Escape'){if(!opts.hidden)shut();else if(viewing())view(false);return;}
    if(e.target.matches('select,input')||e.target.matches('button')&&[' ','Enter'].includes(e.key))return;
    const fn={' ':toggle,Enter:()=>player.advance(),ArrowRight:()=>show(player.index+1),ArrowLeft:()=>show(player.index-1),
      Home:()=>$('again').click(),',':()=>step(-1),'.':()=>step(1),m:()=>view(!viewing()),f:full,c:()=>$('text').click()}[e.key];
    if(fn){e.preventDefault();fn();}
  });
  window.addEventListener('pagehide',e=>{if(e.persisted)player?.pause();else player?.destroy();});
  choose(Film.catalog.find(f=>f.id===q.get('movie'))||Film.catalog.find(f=>f.chapter===q.get('chapter'))||Film.catalog[0],q);
})();
