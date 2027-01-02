/* ショートムービーの一覧と試写。絵は shorts/stage.html の中で動く本編のコードが描く。 */
(() => {
  'use strict';
  const $=id=>document.getElementById(id), q=new URLSearchParams(location.search), {icon}=Studio;
  const STEP=1/60, CHAPTER={1:'第一章',2:'第二章'}, KIND={window:'金枠の挿絵',stage:'舞台の芝居'};
  for(const e of Shorts.list)CHAPTER[e.chapter]??='第'+e.chapter+'章';
  const SIZE={'1600x900':'PC　1600×900','1366x768':'PC　1366×768','1024x768':'タブレット　1024×768','844x390':'スマホ横　844×390'};
  const clamp=(v,a,b)=>Math.max(a,Math.min(b,v)), body=document.body, frame=$('frame'), glass=$('glass'), opts=$('inspect');
  const viewing=()=>body.classList.contains('watching');
  let J=null,reel=null,entry=null,shown=[],timer,fade;
  // choice は選んだ映しかた、mode は今の作品で使っている映しかた。画面の文字だけの作品は本編相当で始める。
  let choice=q.get('mode')==='play'?'play':'art',mode=choice,size=SIZE[q.get('size')]?q.get('size'):'1600x900';
  let playing=false,loop=q.get('loop')==='1',speed=+q.get('speed')||1,z=1,x=0,y=0;
  const options={calm:q.get('calm')==='1'||matchMedia('(prefers-reduced-motion: reduce)').matches,fast:q.get('fast')==='1',sound:false};

  const compare=Studio.comparison({
    read:active=>{
      if(!entry||J?.entry!==entry||doing||goal)return null;
      if(!active)return {id:entry.id};
      // 拡大中も案の座標系は固定し、左右に同じ表示変換を与える。
      const source=mode==='art'&&z===1?reel.contentDocument.getElementById('solo'):J.still(1600);
      return {id:entry.id,source,time:J.time,duration:entry.dur,fps:60,mode,options,drawActor:reel.contentWindow.Motion?.draw,
        transform:'translate('+100*x+'%,'+100*y+'%) scale('+z+')'};
    },
    resize:fit
  });
  function info(text,ms=1800,wait=0){
    clearTimeout(timer);
    const show=()=>{$('status').hidden=false;$('status').textContent=text;if(ms)timer=setTimeout(hush,ms);};
    if(wait)timer=setTimeout(show,wait);else show();
  }
  const hush=()=>{clearTimeout(timer);$('status').hidden=true;};

  // ---- 試写の舞台 ----
  async function mount(){
    for(let left=3;;left--){
      try{return await load();}
      catch(e){
        unmount();
        if(!left||!/読めません/.test(e.message))throw e;
        await new Promise(r=>setTimeout(r,500));
      }
    }
  }
  async function load(){
    unmount();
    reel=document.createElement('iframe');reel.title='試写の舞台';reel.tabIndex=-1;
    reel.src='shorts/stage.html?v=0.8.10'+(Studio.quick?'&quick=1':'');
    const loaded=new Promise(r=>{reel.onload=r;});
    $('stage').append(reel);fit();
    await loaded;
    const p=reel.contentWindow.Projector;
    if(!p)throw Error('試写の舞台を読めません');
    await p.boot();
    p.onpaint=update;J=p;drawn='';fit();
  }
  function unmount(){reel?.remove();reel=J=null;}
  // 舞台の中は実際の画面の大きさで組み、できた画面を枠に合わせて縮める。
  let drawn='';
  function fit(){
    if(!reel)return;
    const w=frame.clientWidth,h=frame.clientHeight,[vw,vh]=mode==='art'?[1600,900]:size.split('x').map(Number);
    const k=Math.min(w/vw,h/vh)*(mode==='play'?z:1),ratio=window.devicePixelRatio||1;
    reel.style.width=vw+'px';reel.style.height=vh+'px';
    reel.style.transform='translate('+((w-vw*k)/2+(mode==='play'?x*w:0))+'px,'+((h-vh*k)/2+(mode==='play'?y*h:0))+'px) scale('+k+')';
    if(!J)return;
    J.lens=mode==='art'?{z,x,y}:{z:1,x:0,y:0};
    const density=mode==='art'?1.6:clamp(k*ratio,1,2),key=[vw,vh,density.toFixed(2)].join();
    J.mode=mode;
    if(key!==drawn){drawn=key;J.resize(density);}
    if(!busy)J.paint();
  }
  function zoom(to,cx=0,cy=0){
    const next=clamp(to,1,6);
    x=cx-(cx-x)*next/z;y=cy-(cy-y)*next/z;z=next;
    const edge=(z-1)/2;x=clamp(x,-edge,edge);y=clamp(y,-edge,edge);
    glass.classList.toggle('zoomed',z>1);
    $('zoom').value=z;$('factor').value=z.toFixed(1)+'×';
    fit();
  }

  // ---- 進行 ---- 依頼は最後の一つだけを守る。開く・戻る・送るが重なって走ることはない。
  // doing は移動の途中の依頼。着くまでは途中の時刻ではなく、行き先の時刻を表示と操作の基準にする。
  let goal=null,doing=null,busy=false;
  const ask=g=>{goal=g;playing=!!g.play;update();drive();};
  async function drive(){
    if(busy)return;
    busy=true;
    let last=0,debt=0;
    try{
      while(goal||playing){
        if(goal){
          const g=doing=goal;goal=null;
          if(!J){info('舞台を準備しています…',0);await mount();}
          if(g.fresh||J.entry!==g.entry){
            info('「'+g.entry.name+'」を準備しています…',0,300);
            Object.assign(J.options,{calm:options.calm,fast:options.fast});
            await J.open(g.entry);
          }
          if(goal)continue;
          if(Math.abs(g.t-J.time)>STEP/2){info('その時刻まで進めています…',0,500);await J.seek(g.t);}
          doing=null;hush();update();last=debt=0;
        }else{
          const now=await new Promise(requestAnimationFrame);
          if(goal||!playing)continue;
          if(last)debt=Math.min(debt+(now-last)/1000*speed,.1);
          last=now;
          const left=Math.round((entry.dur-J.time)/STEP);
          if(left<=0){
            if(loop)goal={entry,t:0};else playing=false;
            continue;
          }
          const n=Math.min(left,Math.floor(debt/STEP+.02));
          if(n>0){debt-=n*STEP;await J.tick(n);}
        }
      }
    }catch(e){
      console.error(e);playing=false;
      info('「'+(entry?.name||'')+'」を映せませんでした　'+(e?.message||e),0);
      unmount();
    }finally{busy=false;doing=null;}
    update();
    if(!playing&&viewing())wake();
    if(goal)drive();
  }
  const pause=()=>{playing=false;update();};
  const here=()=>(goal||doing)?.t??(J&&J.entry===entry?J.time:0);
  const go=(t,play=false)=>ask({entry,t:clamp(t,0,entry.dur),play});
  function toggle(){
    if(playing)pause();
    else go(here()>=entry.dur-STEP/2?0:here(),true);
    wake();
  }
  const step=n=>go((Math.round(here()/STEP)+n)*STEP);

  // ---- 表示 ----
  const scripts=new Map();
  let written='',line=-1;
  function update(){
    if(!entry)return;
    compare.show();
    const t=here();
    frame.setAttribute('aria-busy',String(!!(goal||doing)));
    $('now').textContent=t.toFixed(2);$('time').value=t;
    $('time').style.setProperty('--pct',100*t/entry.dur+'%');
    $('frameNo').textContent=Math.round(t/STEP)+' f';
    icon($('play'),playing?'pause':'play',playing?'一時停止（スペース）':'再生（スペース）');
    if(J?.entry!==entry)return;
    if($('place')&&$('place').textContent!==J.place)$('place').textContent=J.place;
    const kept=scripts.get(entry.id),now=J.lines;
    if(!kept||now.length>kept.length)scripts.set(entry.id,now.slice());
    const list=scripts.get(entry.id),key=entry.id+':'+list.length;
    if(key!==written){
      written=key;line=-1;
      const before=list.filter(l=>l.t<0).slice(-2),during=list.filter(l=>l.t>=0);
      $('lines').replaceChildren(...[...before,...during].map(l=>{
        const li=document.createElement('li'),b=document.createElement('button');
        for(const [tag,text] of [['time',l.t<0?'直前':l.t.toFixed(2)],['b',l.cue?'合図':l.who||'（地の文）'],['span',l.cue?'@cue '+l.cue:l.text]]){
          const o=document.createElement(tag);o.textContent=text;b.append(o);
        }
        li.className=l.t<0?'before':'';li.dataset.t=l.t;
        b.disabled=l.t<0;b.title=l.t<0?'この作品が始まる前の台詞':'この台詞の時刻へ';b.onclick=()=>go(l.t);
        li.append(b);return li;
      }));
    }
    const rows=[...$('lines').children],at=rows.findLastIndex(r=>+r.dataset.t>=0&&+r.dataset.t<=t+1e-6);
    if(at!==line){line=at;rows.forEach((r,i)=>r.classList.toggle('on',i===at));}
  }
  function controls(){
    $('loop').setAttribute('aria-pressed',String(loop));
    $('sound').setAttribute('aria-pressed',String(options.sound));
    icon($('sound'),options.sound?'sound':'mute',options.sound?'効果音を消す':'効果音を出す');
    $('speed').value=String(speed);$('size').value=size;
    $('calm').checked=options.calm;$('fast').checked=options.fast;
    for(const b of document.querySelectorAll('[data-mode]'))b.setAttribute('aria-pressed',String(b.dataset.mode===mode));
  }
  function setMode(next,keep=true){
    mode=next;if(keep)choice=next;
    zoom(1);controls();address();
  }

  // ---- 一覧 ----
  const words=e=>[e.number,e.id,e.name,e.scene,e.place,e.step,e.side,KIND[e.kind],...Object.values(e.start)].join(' ').toLowerCase();
  function list(){
    const c=$('chapter').value,k=$('kind').value,find=$('find').value.trim().toLowerCase().split(/\s+/);
    shown=Shorts.list.filter(e=>(!c||String(e.chapter)===c)&&(!k||e.kind===k)&&find.every(w=>words(e).includes(w)));
    const box=$('cuts');box.replaceChildren();
    let chapter=null;
    for(const e of shown){
      if(e.chapter!==chapter){
        chapter=e.chapter;
        const h=document.createElement('h3');h.textContent=CHAPTER[chapter]+'　'+shown.filter(o=>o.chapter===chapter).length+'作品';box.append(h);
      }
      const b=document.createElement('button'),img=new Image(320,180),row=document.createElement('span');
      b.className='thumb';b.dataset.id=e.id;b.title=e.scene;
      img.loading='lazy';img.decoding='async';img.alt='';img.src='images/shorts/'+e.id+'.webp?v='+Shorts.thumbs;
      for(const [tag,text,to] of [['small',(e.number?e.number+'　':'')+e.id,row],['time',e.dur.toFixed(1)+'秒',row],['strong',(e.side?'◇ ':'')+e.name,b]]){
        const o=document.createElement(tag);o.textContent=text;to.append(o);
      }
      // 混んだサーバーに断られた絵は、少し待って取りなおす。
      let left=5;img.onerror=()=>{if(left--)setTimeout(()=>{img.src=img.src.split('&')[0]+'&again='+left;},600);};
      b.prepend(img,row);b.onclick=()=>select(e);box.append(b);
    }
    if(!shown.length){const p=document.createElement('p');p.textContent='条件に合う作品がありません。';box.append(p);}
    point();
  }
  function point(){
    const i=shown.indexOf(entry);
    for(const b of $('cuts').querySelectorAll('.thumb')){
      const on=b.dataset.id===entry?.id;
      b.setAttribute('aria-current',String(on));
      // 一覧の中だけを送る。ページ全体は動かさない。
      const box=$('cuts');
      if(on&&box.scrollHeight>box.clientHeight){
        const a=b.getBoundingClientRect(),r=box.getBoundingClientRect();
        if(a.top<r.top||a.bottom>r.bottom)box.scrollTop+=a.top-r.top-(r.height-a.height)/2;
      }
    }
    $('count').textContent=(i<0?'–':i+1)+' / '+shown.length;
    $('prev').disabled=i===0||!shown.length;$('next').disabled=i===shown.length-1||!shown.length;
  }
  const neighbor=n=>{const e=shown[clamp(shown.indexOf(entry)+n,0,shown.length-1)];if(e&&e!==entry)select(e);};
  function select(e,t=0,play=!options.calm){
    entry=e;
    setMode(e.view||choice,false);
    $('time').max=e.dur;$('duration').textContent=e.dur.toFixed(2);
    $('name').textContent=e.name;$('scene').textContent=e.scene;
    const code=document.createElement('code');code.textContent=e.id;
    const tags=[CHAPTER[e.chapter],e.side,e.place,'進行 '+e.step,KIND[e.kind]].filter(Boolean).map(text=>{
      const s=document.createElement('span');s.textContent=text;if(text===e.place)s.id='place';return s;
    });
    $('tags').replaceChildren(code,...tags);
    written='';$('lines').replaceChildren();
    document.title=e.id+' '+e.name+'｜ムービー制作室';
    point();address();if($('source').open)source();
    ask({entry:e,t:clamp(t,0,e.dur),play});
  }
  // 台帳の「ファイル#目印」から、今の行番号を引く。見つからない目印は本編側の変更の知らせになる。
  const texts=new Map();
  async function source(){
    const e=entry,dl=$('source').querySelector('dl'),rows=[];
    for(const [name,list] of [['絵',e.art],['呼び出し',e.call]])for(const ref of list){
      const cut=ref.indexOf('#'),file=ref.slice(0,cut),mark=ref.slice(cut+1);
      if(!texts.has(file))texts.set(file,fetch('../../'+file,{cache:'no-store'}).then(r=>r.ok?r.text():''));
      const text=await texts.get(file),i=text.indexOf(mark);
      const dt=document.createElement('dt'),dd=document.createElement('dd');
      dt.textContent=name;
      dd.textContent=i<0?file+'　目印「'+mark+'」が見つかりません':file+':'+text.slice(0,i).split('\n').length+(mark?'　'+mark:'');
      rows.push(dt,dd);
    }
    if(e===entry)dl.replaceChildren(...rows);
  }

  // ---- 個別URL ----
  function link(t){
    const u=new URL(location.href),p=new URLSearchParams({id:entry.id});
    if(t!==undefined)p.set('t',t.toFixed(3));
    if(Studio.drafts[entry.id]?.triple && (compare.triple() || (t===undefined && q.get('compare')==='3')))p.set('compare','3');
    if(mode!==(entry.view||'art'))p.set('mode',mode);
    if(mode==='play'&&size!=='1600x900')p.set('size',size);
    for(const key of ['calm','fast'])if(options[key]&&t!==undefined)p.set(key,'1');
    u.search=p;u.hash=t===undefined?Studio.back:'';return u.href;
  }
  const address=()=>{if(entry&&!Studio.quick)history.replaceState(null,'',link());};

  // ---- 操作 ----
  const idle=async()=>{pause();while(busy)await new Promise(requestAnimationFrame);};
  async function save(){
    await idle();
    if(!J)return;
    const name=[entry.id,Math.round(J.time*1000),mode].join('-')+'.png';
    J.still().toBlob(b=>{
      const a=document.createElement('a');a.href=URL.createObjectURL(b);a.download=name;
      a.click();setTimeout(()=>URL.revokeObjectURL(a.href),4000);
      info(name+' を書き出しました');
    });
  }
  // 直した台帳・原画・台本を読みなおし、同じ作品の同じ時刻を描く。
  async function redraw(){
    await idle();
    const id=entry.id,t=here(),play=t===0;
    unmount();scripts.clear();texts.clear();Shorts.list.length=0;
    for(const s of document.querySelectorAll('script[src*="shorts/ch"]')){
      await new Promise((ok,ng)=>{
        const n=document.createElement('script');n.onload=ok;n.onerror=()=>ng(Error(s.src+' を読めません'));
        n.src=s.src.split('?')[0]+'?'+Date.now();s.replaceWith(n);
      });
    }
    list();select(Shorts.get(id)||Shorts.list[0],t,play);
  }
  function full(){
    const doc=document.documentElement,f=doc.requestFullscreen||doc.webkitRequestFullscreen;
    if(document.fullscreenElement||document.webkitFullscreenElement)(document.exitFullscreen||document.webkitExitFullscreen).call(document);
    else if(f)Promise.resolve(f.call(doc)).catch(()=>view(true));
    else view(true);
  }
  function view(flag){
    if(flag)compare.close();
    shut();body.classList.toggle('watching',flag);
    $('guides').hidden=flag||!$('grid').checked;
    zoom(1);glass.focus({preventScroll:true});wake();
  }
  function wake(){
    clearTimeout(fade);body.classList.remove('dark');
    if(viewing()&&playing)fade=setTimeout(()=>body.classList.add('dark'),1800);
  }
  function shut(){opts.hidden=true;$('settings').setAttribute('aria-expanded','false');}
  const states=()=>[0,entry.poster,entry.dur];

  for(const [key,name] of [['','すべての章'],...Object.entries(CHAPTER)])$('chapter').add(new Option(name,key));
  for(const [key,name] of [['','すべての映しかた'],...Object.entries(KIND)])$('kind').add(new Option(name,key));
  for(const [key,name] of Object.entries(SIZE))$('size').add(new Option(name,key));
  $('chapter').onchange=$('kind').onchange=$('find').oninput=list;
  $('play').onclick=toggle;$('again').onclick=()=>go(0,true);
  $('prev').onclick=()=>neighbor(-1);$('next').onclick=()=>neighbor(1);
  $('time').oninput=e=>go(Math.round(+e.target.value/STEP)*STEP);
  $('back').onclick=()=>step(-1);$('forward').onclick=()=>step(1);
  for(const b of document.querySelectorAll('[data-state]'))b.onclick=()=>go(states()[+b.dataset.state]);
  for(const b of document.querySelectorAll('[data-mode]'))b.onclick=()=>setMode(b.dataset.mode);
  $('loop').onclick=()=>{loop=!loop;controls();};
  $('speed').onchange=e=>{speed=+e.target.value;};
  $('sound').onclick=()=>{options.sound=!options.sound;J?.listen(options.sound);controls();};
  $('size').onchange=e=>{size=e.target.value;setMode('play');};
  for(const key of ['calm','fast'])$(key).onchange=e=>{options[key]=e.target.checked;ask({entry,t:here(),fresh:true});};
  $('grid').onchange=e=>{$('guides').hidden=!e.target.checked;};
  $('zoom').oninput=e=>zoom(+e.target.value);
  $('settings').onclick=()=>{opts.hidden=!opts.hidden;$('settings').setAttribute('aria-expanded',String(!opts.hidden));};
  $('close').onclick=shut;$('redraw').onclick=redraw;$('full').onclick=full;
  $('watch').onclick=()=>{view(true);go(0,true);};$('leave').onclick=()=>view(false);
  $('download').onclick=save;
  $('source').ontoggle=()=>{if($('source').open)source();};
  $('share').onclick=async()=>{
    const s=link(here());
    try{await navigator.clipboard.writeText(s);info('この作品・時刻のURLをコピーしました');}catch{prompt('この作品・時刻のURL',s);}
  };
  let drag=null;
  glass.onpointerdown=e=>{
    if(z===1)return;
    drag=[e.clientX/frame.clientWidth-x,e.clientY/frame.clientHeight-y];glass.setPointerCapture(e.pointerId);
  };
  glass.onpointermove=e=>{if(drag){x=e.clientX/frame.clientWidth-drag[0];y=e.clientY/frame.clientHeight-drag[1];zoom(z);}};
  glass.onlostpointercapture=()=>{drag=null;};
  glass.onclick=()=>{if(z===1)toggle();};
  glass.ondblclick=()=>{if(z>1)zoom(1);};
  glass.addEventListener('wheel',e=>{
    e.preventDefault();
    const r=frame.getBoundingClientRect();
    zoom(z*Math.exp(-e.deltaY*.0015),(e.clientX-r.left)/r.width-.5,(e.clientY-r.top)/r.height-.5);
  },{passive:false});
  new ResizeObserver(fit).observe(frame);
  document.addEventListener('visibilitychange',()=>{if(document.hidden)pause();});
  document.addEventListener('pointerdown',e=>{if(!opts.contains(e.target)&&!$('settings').contains(e.target))shut();wake();});
  document.addEventListener('pointermove',wake);
  document.addEventListener('keydown',e=>{
    if(!entry||e.ctrlKey||e.altKey||e.metaKey)return;
    if(Studio.quick&&![' ','Enter'].includes(e.key))return;
    if(e.key==='Escape'){if(!opts.hidden)shut();else if(viewing())view(false);return;}
    if(e.target.matches('select,input')||e.target.matches('button,summary')&&[' ','Enter'].includes(e.key))return;
    const fn={' ':toggle,ArrowRight:()=>neighbor(1),ArrowLeft:()=>neighbor(-1),Home:()=>go(0,true),
      ',':()=>step(-1),'.':()=>step(1),1:()=>go(states()[0]),2:()=>go(states()[1]),3:()=>go(states()[2]),
      l:()=>$('loop').click(),v:()=>setMode(mode==='art'?'play':'art'),m:()=>view(!viewing()),f:full,r:redraw,p:save}[e.key];
    if(fn){e.preventDefault();fn();}
  });

  sessionStorage.removeItem('shorts-retry');
  // 旧019のブックマークからは、同じ場面を引き継いだ長編④を開く。
  if(q.get('id')==='2-w1-season'){
    const to=new URL('index.html?movie=autumn',location.href);
    for(const key of ['play','view','calm'])if(q.has(key))to.searchParams.set(key,q.get(key));
    location.replace(to);
    return;
  }
  const first=Shorts.get(q.get('id'));
  if(CHAPTER[q.get('chapter')])$('chapter').value=q.get('chapter');
  if(Studio.quick){
    // ギャラリーで隣のショートへ送るときは、台本と舞台を載せた映写機を使い回す。
    window.nextShort=id=>select(Shorts.get(id),0,true);
  }else list();
  controls();
  if(location.protocol==='file:'){
    info('ショートムービーは本編のコードを読み込んで映します。READMEの手順で配信を始め、http://127.0.0.1:8000/lab/cinematics/shorts.html を開いてください。',0);
    return;
  }
  const at=q.get('t')===null?NaN:+q.get('t');
  select(first||shown[0]||Shorts.list[0],Number.isFinite(at)?at:0,q.get('play')==='1'||!Number.isFinite(at)&&q.get('play')!=='0'&&!options.calm);
  if(q.get('view')==='1')view(true);
  if(q.get('id')&&!first)info('作品「'+q.get('id')+'」は台帳にありません',4000);
})();
