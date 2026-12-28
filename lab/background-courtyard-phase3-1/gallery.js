/* 進行や保存から切り離した専用の再生時計。URL もこの画面だけの状態。 */
window.lab=(()=>{
  'use strict';
  const $=id=>document.getElementById(id),canvas=$('view'),c=canvas.getContext('2d',{alpha:false});
  const modes={A:'参考画像',B:'背景',C:'環境物',D:'人物',E:'探索',F:'会話',G:'トランク',H:'魔法実験',I:'物語後半',J:'計測'};
  const hints={
    A:'比較専用の原画です。B を選ぶと Canvas で描いた背景に替わります。',
    B:'左の絵を選ぶと、境目を動かして同じ画角を比べられます。',
    C:'手前の木や石は独立した素材です。物のチェックを外すと固定の庭園と見比べられます。',
    D:'100% は動作室のフィンの基準高 183。動作を「動作の接続」にすると歩行から着地までを続けて確認できます。',
    E:'人や物を選んで、下の札で魔法を選び「となえる」を押すと実験に移ります。',
    F:'同じ頭身のまま、話し手の表情と聞き手の目を近くで見ます。研究室用の会話です。',
    G:'第一章より抜粋。停止して、ニルスの指とひもの重なりや、ロッタの足元を確認できます。',
    H:'相手を複数選んで「となえる」。選んだ相手をもう一度押すと外れます。過去に戻って別の魔法を試すと、その先の履歴が入れ替わります。',
    I:'この展示は第一章の核心に触れます。後半の状態を通常の展示へは引き継ぎません。',
    J:'この端末で準備から描画までを計ります。ほかのタブへ移動せずにお待ちください。'
  };
  const params=new URLSearchParams(location.search);
  const preset=mode=>({mode,people:'DEFGHJ'.includes(mode),objects:'CDEFGHJ'.includes(mode),ui:'EFGHJ'.includes(mode),
    action:'idle',t:0,selected:mode==='H'?[]:['stone'],spell:'ruf',dusk:mode==='I',story:'shadows',fx:{history:[]},compare:'none',
    count:3,layout:'garden',play:!matchMedia('(prefers-reduced-motion: reduce)').matches&&'DEFGI'.includes(mode),zoom:1,dx:0,dy:0,split:50});
  const clamp=HV.clamp;
  function input(q){
    const pick=(key,allowed,fallback)=>allowed.includes(q.get(key))?q.get(key):fallback;
    const num=(key,lo,hi,d)=>q.has(key)&&Number.isFinite(+q.get(key))?clamp(+q.get(key),lo,hi):d;
    const mode=pick('mode',Object.keys(modes),'D'),s=preset(mode);
    for(const k of ['people','objects','ui','play','dusk'])if(q.has(k))s[k]=q.get(k)==='1';
    s.compare=mode==='A'?'none':pick('compare',['old','ref'],'none');
    s.action=pick('action',Object.keys(Crew.actions),'idle');
    s.spell=pick('spell',Object.keys(Crew.spells),'ruf');
    s.size=+pick('size',['100','115','130','145'],'145');
    s.count=+pick('count',['3','6','9'],'3');
    s.layout=pick('layout',['load'],'garden');
    s.story=pick('story',['shadows','rise','lit'],'shadows');
    s.way=pick('way',['C'],'B');s.speed=+pick('speed',['0.1','0.25','0.5','1','2','4'],'1');
    s.t=num('t',0,86400,0);s.zoom=num('zoom',1,4,1);s.dx=num('dx',-4800,4800,0);s.dy=num('dy',-2700,2700,0);
    s.split=num('split',0,100,50);
    const ids=v=>Array.isArray(v)?v.filter(k=>typeof k==='string'&&/^[a-zA-Z]{1,14}$/.test(k)).slice(0,20):[];
    if(q.has('selected'))s.selected=ids(q.get('selected').split(','));
    if(mode==='H'&&q.has('fx')){
      try{
        const list=JSON.parse(q.get('fx'));
        if(Array.isArray(list))s.fx.history=list.filter(o=>Number.isFinite(o?.at)&&o.at>=0&&Object.hasOwn(Crew.spells,o.spell))
          .map(o=>({at:o.at,ids:ids(o.ids),spell:o.spell})).sort((a,b)=>a.at-b.at);
      }catch{ /* 不正な履歴は空の実験に戻す */ }
    }
    if(mode==='I')s.dusk=true;
    return s;
  }
  const s=input(params),lab={canvas,s};
  const fixed=clamp(Math.round(Number(params.get('width'))||0),0,2560);
  let painting=false,bench=false,then=0,raf=0,note,ref,last,drag,resizeId,screenTime=0;
  const width=()=>fixed?Math.max(320,fixed):Math.min(2560,Math.max(640,Math.round(canvas.clientWidth*Math.min(2,devicePixelRatio))));
  function url(){
    const u=new URL(location.href);u.search='';
    for(const [key,v] of Object.entries(s)){
      if(key==='fx'){if(v.history.length)u.searchParams.set(key,JSON.stringify(v.history));}
      else if(key!=='play')u.searchParams.set(key,typeof v==='boolean'?+v:v);
    }
    u.searchParams.set('play','0');
    if(fixed)u.searchParams.set('width',fixed);
    return u.href;
  }
  function message(t){
    clearTimeout(note);$('toast').textContent=t;$('toast').hidden=false;
    note=setTimeout(()=>$('toast').hidden=true,3200);
  }
  function end(){
    return s.mode==='H'?Math.max(12,Math.ceil((s.fx.history.at(-1)?.at||0)+6),Math.ceil(s.t)):
      s.mode==='G'?22:s.mode==='F'?12:s.mode==='I'?7:s.action==='relay'?18:6;
  }
  function inside(){
    s.dx=clamp(s.dx,-800*(s.zoom-1),800*(s.zoom-1));
    s.dy=clamp(s.dy,-450*(s.zoom-1),450*(s.zoom-1));
    s.t=clamp(s.t,0,end());
  }
  function camera(){
    const v=Layers.camera(s);
    c.translate(v.x,v.y);c.scale(v.z,v.z);
    c.lineCap=c.lineJoin='round';
  }
  function paint(t=s.t){
    s.t=t; const k=canvas.width/1600;
    c.setTransform(k,0,0,canvas.height/900,0,0);
    c.save();camera();
    let res={moving:0,targets:[],models:[]};
    if(s.mode==='A')c.drawImage(ref,0,0,1600,900);
    else {
      Layers.behind(c,s);
      if(s.people||s.objects)res=Crew.draw(c,s);
      Layers.finish(c,s);
    }
    c.restore();
    if(s.mode!=='A'){c.save();Desk.draw(c,s,res);c.restore();}
    // 比較は左側に限る。コード画の各層と人物を準備する段階では原画を一切読まない。
    if(s.mode!=='A'&&s.compare!=='none'){
      c.save();c.beginPath();c.rect(0,0,s.split*16,900);c.clip();camera();
      if(s.compare==='ref')c.drawImage(ref,0,0,1600,900);
      else{Layers.behind(c,s,true);Layers.finish(c,s,true);}
      c.restore();
    }
    last=res;return res;
  }
  const marks=()=>s.mode==='G'?[[0,'構え'],[3.27,'発射'],[4.6,'浮く'],[8,'笑う'],[11,'困る'],[12.57,'ひも'],[13.4,'引く'],[20.68,'着地']]:
    s.mode==='F'?[[0,'一言目'],[3,'返事'],[6,'三言目'],[9,'結び']]:
    s.mode==='I'&&s.story==='rise'?[[0,'見上げる'],[2.3,'出現開始'],[4.1,'途中'],[6.5,'出現後']]:
    s.action==='relay'?[[0,'歩行'],[3,'会話'],[4.9,'表情'],[6,'構え'],[9.27,'発射'],[12.4,'浮遊'],[15.5,'着地']]:[];
  function timeUI(){
    $('play').textContent=s.play?'停止':'再生';$('time').max=end();$('time').value=s.t;
    $('clock').textContent=s.t.toFixed(2)+' / '+end()+' 秒';
  }
  function start(){
    cancelAnimationFrame(raf);then=0;
    if(s.play&&!painting&&!bench&&!document.hidden&&s.mode!=='A')raf=requestAnimationFrame(step);
  }
  function step(now){
    if(!s.play||painting||bench)return;
    const delta=then?Math.max(0,now-then)/1000:0;then=now;
    const duration=end();
    s.t+=delta*s.speed;
    if(s.t>=duration&&s.mode!=='H'){
      if(['F','G','I'].includes(s.mode)||s.action==='relay'){s.t=duration;s.play=false;}
      else s.t%=duration;
    }
    paint();
    if(now-screenTime>=60||!s.play){timeUI();screenTime=now;}
    if(s.play)raf=requestAnimationFrame(step);
  }
  function button(label,fn,selected=false,id=''){
    const b=document.createElement('button');b.textContent=label;b.onclick=fn;
    if(id)b.id=id;
    if(selected){b.className='active';b.setAttribute('aria-pressed','true');}
    return b;
  }
  function row(parent,items,fn,value){
    parent.replaceChildren(...items.map(([k,v])=>button(v,()=>fn(k),value===k)));
  }
  const options=(list,n)=>$(n).replaceChildren(...Object.entries(list).map(([k,label])=>new Option(label,k)));
  function update(){
    if(bench)return;
    for(const el of $('tabs').children){el.classList.toggle('active',el.dataset.id===s.mode);el.setAttribute('aria-pressed',String(el.dataset.id===s.mode));}
    const isA=s.mode==='A',isI=s.mode==='I',close='FG'.includes(s.mode);
    $('general').hidden=isA;$('cast').hidden=isA||close;$('compare').value=s.compare;
    $('dusk').hidden=isI;$('divider').hidden=$('splitLabel').hidden=isA||s.compare==='none';
    $('split').value=s.split;$('divider').style.left=s.split+'%';
    $('way').value=s.way;$('way').hidden=isA;
    for(const k of ['people','objects','ui'])$(k).checked=s[k];
    $('load').checked=s.layout==='load';
    $('ui').disabled=isI;
    $('action').value=s.action;$('action').disabled=s.mode==='H';
    $('speed').value=String(s.speed);
    row($('dusk'),[[false,'昼'],[true,'夕暮れ']],dusk=>apply({dusk}),s.dusk);
    row($('sizes'),[100,115,130,145].map(v=>[v,v+'%']),size=>apply({size,people:true}),s.size);
    row($('counts'),[3,6,9].map(v=>[v,v+'人']),count=>apply({count,people:true}),s.count);
    row($('marks'),marks(),seek,-1);
    $('title').textContent=s.mode+'　'+modes[s.mode];
    $('hint').textContent=hints[s.mode];
    $('info').textContent=isA?'原画　1672 × 941':(s.people?(close?3:s.count)+'人・動作 '+last.moving+'人　':'')+canvas.width+' × '+canvas.height+(s.compare==='none'?'':'　左 '+(s.compare==='ref'?'参考画像':'本編背景'));
    $('stats').hidden=isA;
    $('transport').querySelector('.player').hidden=isA;
    $('zoom').value=s.zoom;$('scale').textContent=Math.round(s.zoom*100)+'%';
    canvas.style.cursor='EH'.includes(s.mode)?'pointer':s.zoom>1?'grab':'default';
    const box=$('local');box.replaceChildren();
    function el(tag,label,id){
      const node=document.createElement(tag);node.textContent=label;if(id)node.id=id;
      box.append(node);return node;
    }
    if(isI){
      el('h2','後半の演出');
      const sel=el('select','','story');sel.setAttribute('aria-label','後半の状態');
      options({shadows:'七つの影',rise:'七番目の塔の出現',lit:'最上階の点灯'},'story');
      sel.value=s.story;sel.onchange=()=>apply({story:sel.value,t:0,play:true});
      el('small','窓は最後の状態でだけ点灯します。');
    }else if('EH'.includes(s.mode)){
      el('h2','魔法の実験');
      const set=el('div','','choices');set.className='row';
      for(const it of last.targets)set.append(button(it.name,()=>select(it.id),s.selected.includes(it.id)));
      const sel=el('select','','spell');sel.setAttribute('aria-label','どうする');
      options(Object.fromEntries(Object.entries(Crew.spells).map(([k,v])=>[k,v+'　'+Desk.verbs[k]])),'spell');
      sel.value=s.spell;sel.onchange=()=>redraw({spell:sel.value});
      const b=el('div','');b.className='row';
      b.append(button('となえる',cast,true,'castNow'),button('選択解除',()=>redraw({selected:[]})),button('初期化',reset,false,'reset'));
      el('small','実験例を選ぶと対象と呪文が入ります。');
      const ex=el('div','');ex.className='row';
      for(const [label,spell,ids] of [['石を浮かす','ruf','stone'],['石を拡大','gran','stone'],['開花','sil','bush'],['着火','ig','tree'],['凍結','cold','puddle'],['一緒に浮く','ruf','lotta,nils,stone']]){
        ex.append(button(label,()=>apply({people:true,objects:true,spell,selected:ids.split(',')})));
      }
    }else if(s.mode==='J'){
      el('h2','この端末の計測');
      box.append(button('5条件を計測',measure,false,'run'));
      el('pre',lab.report||'各60枚。終了後に結果を表示します。','report');
    }
    timeUI();
  }
  function redraw(patch={}){
    if(painting||bench)return;
    Object.assign(s,patch);inside();paint();update();start();
  }
  async function apply(patch={},opts={}){
    if(painting)return;
    const startAt=performance.now();
    painting=true;cancelAnimationFrame(raf);
    Object.assign(s,patch); inside();
    $('busy').hidden=false;$('busy').textContent='描画を準備中…';
    if(!bench)$('controls').inert=$('tabs').inert=$('transport').inert=true;
    try{
      const w=opts.width||width(),h=Math.round(w*9/16);
      // 異なる原点の画像を file:// で表示した後も、コード画へ戻れば書き出せる。
      if(canvas.width!==w||canvas.height!==h||location.protocol==='file:'){canvas.width=w;canvas.height=h;}
      if(s.mode==='A'||s.compare==='ref'){
        if(!ref){ref=new Image();ref.src='reference.png';}
        await ref.decode();
      }
      let m;
      if(s.mode==='A'){Layers.clear();m={bytes:0};s.play=false;}
      else m=await Layers.load(s,w,!!opts.cold);
      const a=performance.now();paint();m.first=performance.now()-a;
      update();
      await Layers.tick();await Layers.tick();
      $('busy').hidden=true;
      m.total=performance.now()-startAt;lab.metrics=m;
      if(!bench)$('stats').textContent=(m.fallback?'画像なし・B′で代替　':'')+'準備 '+Math.round(m.total)+' ms ／ 静止面 '+(m.bytes/1048576).toFixed(1)+' MiB相当';
      return m;
    }catch(err){
      $('busy').textContent='準備できませんでした。'+err.message;
      throw err;
    }finally{
      painting=false;
      if(!bench)$('controls').inert=$('tabs').inert=$('transport').inert=false;
      start();window.dispatchEvent(new Event('courtready'));
    }
  }
  function seek(t){redraw({t,play:false});}
  function select(id){
    const selected=s.mode==='H'?(s.selected.includes(id)?s.selected.filter(k=>k!==id):[...s.selected,id]):[id];
    redraw({selected});
  }
  function cast(){
    if(painting||bench||!'EH'.includes(s.mode))return;
    const next={...s,mode:'H',people:true,action:'idle'};
    if(!Crew.cast(next)){message('相手を選んで、前の魔法が終わってから唱えてください。');return;}
    apply({...next,play:true});
  }
  function reset(){Crew.reset(s);apply({t:0,play:false,selected:[],spell:'ruf'});}
  function choose(mode){
    if(painting||bench)return;
    if(mode==='I'&&s.mode!=='I'){$('warn').returnValue='';$('warn').showModal();return;}
    apply(preset(mode));
  }
  function toggle(){if(s.mode!=='A')redraw({play:!s.play,t:s.t>=end()&&s.mode!=='H'?0:s.t});}
  async function measure(){
    if(bench||painting)return;
    bench=true;cancelAnimationFrame(raf);
    $('tabs').inert=$('controls').inert=$('transport').inert=true;
    try{lab.report=await Meter.run(lab,t=>$('report').textContent=t);}
    catch(err){lab.report=err.message;}
    finally{
      bench=false;$('tabs').inert=$('controls').inert=$('transport').inert=false;
      update();start();
    }
  }
  for(const [k,label] of Object.entries(modes)){
    const b=button(label,()=>choose(k));b.dataset.id=k;
    const i=document.createElement('i');i.textContent=k;b.prepend(i);$('tabs').append(b);
  }
  $('warn').onclose=()=>{if($('warn').returnValue==='open')apply(preset('I'));};
  options(Crew.actions,'action');
  $('speed').replaceChildren(...[.1,.25,.5,1,2,4].map(k=>new Option(k+'倍',k)));
  for(const k of ['objects','people','ui'])$(k).onchange=()=>apply({[k]:$(k).checked});
  for(const k of ['way','compare'])$(k).onchange=()=>apply({[k]:$(k).value});
  $('load').onchange=()=>apply({layout:$('load').checked?'load':'garden',objects:true});
  $('action').onchange=()=>apply({people:true,t:0,action:$('action').value,play:true});
  $('split').oninput=()=>split(+$('split').value);
  $('time').oninput=()=>seek(+$('time').value);
  $('speed').onchange=()=>redraw({speed:+$('speed').value});
  $('restart').onclick=()=>seek(0);$('prev').onclick=()=>seek(s.t-1/60);$('next').onclick=()=>seek(s.t+1/60);
  $('play').onclick=toggle;
  $('home').onclick=()=>redraw({zoom:1,dx:0,dy:0});
  $('zoom').oninput=()=>zoom(+$('zoom').value);
  $('link').onclick=async()=>{
    const link=url();
    try{await navigator.clipboard.writeText(link);message('停止位置のURLをコピーしました。');}
    catch{prompt('このURLをコピーしてください。',link);}
  };
  $('png').onclick=()=>{
    if(bench||painting)return;
    try{
      canvas.toBlob(blob=>{
        if(!blob)return;
        const a=document.createElement('a');a.href=URL.createObjectURL(blob);
        a.download='court-'+s.mode+'-'+s.t.toFixed(2)+'.png';a.click();
        setTimeout(()=>URL.revokeObjectURL(a.href),3000);
      });
    }catch{message('画像を含むPNG保存は HTTP または公開ページからお試しください。');}
  };
  const fit=()=>{if(!bench&&!painting&&width()!==canvas.width)apply();};
  function fullscreen(){
    if(bench||painting)return;
    $('exit').hidden=!document.body.classList.toggle('full');fit();
  }
  $('full').onclick=$('exit').onclick=fullscreen;
  function split(v){
    if(painting||bench)return;
    s.split=clamp(v,0,100);$('split').value=s.split;$('divider').style.left=s.split+'%';paint();
  }
  function zoom(n,x=800,y=450){
    n=clamp(n,1,4);
    redraw({zoom:n,dx:(x-800)-(x-800-s.dx)*n/s.zoom,dy:(y-450)-(y-450-s.dy)*n/s.zoom});
  }
  function point(e){
    const r=canvas.getBoundingClientRect();return [(e.clientX-r.x)/r.width*1600,(e.clientY-r.y)/r.height*900];
  }
  $('stage').onwheel=e=>{e.preventDefault();zoom(s.zoom*(e.deltaY>0?.9:1.11),...point(e));};
  $('stage').onpointerdown=e=>{
    if(bench||painting)return;
    const [x,y]=point(e);$('stage').setPointerCapture(e.pointerId);
    drag={x,y,dx:s.dx,dy:s.dy,split:e.target!==canvas&&s.compare!=='none',moved:false};
  };
  $('stage').onpointermove=e=>{
    if(!drag||painting||bench)return;
    const [x,y]=point(e);
    if(drag.split)return split(x/16);
    if(Math.hypot(x-drag.x,y-drag.y)*canvas.clientWidth/1600>5)drag.moved=true;
    if(drag.moved&&s.zoom>1){s.dx=drag.dx+x-drag.x;s.dy=drag.dy+y-drag.y;inside();paint();}
  };
  $('stage').onpointercancel=()=>drag=null;
  $('stage').onpointerup=e=>{
    const d=drag;drag=null;
    if(!d||d.split||d.moved||painting||bench)return;
    const [x,y]=point(e);
    if(!'EH'.includes(s.mode)){if('FG'.includes(s.mode))toggle();return;}
    if(s.compare!=='none'&&x<s.split*16)return;
    if(s.ui&&y>=676){
      const k=Desk.hit(x,y);
      if(k==='go')cast();else if(k==='clear')redraw({selected:[]});else if(k)redraw({spell:k});
      return;
    }
    const v=Layers.camera(s),id=Crew.pick((x-v.x)/v.z,(y-v.y)/v.z,canvas.clientWidth/1600*v.z);
    if(id&&last.targets.some(o=>o.id===id))select(id);
  };
  addEventListener('keydown',e=>{
    if(bench||painting||$('warn').open||e.ctrlKey||e.metaKey||e.altKey)return;
    if(e.key==='Escape'&&document.body.classList.contains('full'))return fullscreen();
    if(e.key.toLowerCase()==='h')return fullscreen();
    if(e.target.matches('select,input')||e.key==='Enter'&&e.target.matches('button'))return;
    if(e.key===' '){e.preventDefault();toggle();}
    if(e.key==='ArrowRight'||e.key==='ArrowLeft'){e.preventDefault();seek(s.t+(e.key==='ArrowLeft'?-1:1)/60);}
    if(e.key==='Enter')cast();
  });
  addEventListener('resize',()=>{clearTimeout(resizeId);resizeId=setTimeout(fit,200);});
  document.addEventListener('visibilitychange',start);
  Object.assign(lab,{apply,paint,seek,url,end});
  lab.ready=apply().then(m=>lab.initial=m);
  return lab;
})();
