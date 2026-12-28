/* 本編と独立した比較室。カメラ・時計と再生位置の扱いは中庭の展示に合わせる。 */
window.lab=(()=>{
  'use strict';
  const $=id=>document.getElementById(id),canvas=$('view'),c=canvas.getContext('2d',{alpha:false});
  const rooms={class:'ウル語教室',library:'大図書館',court:'中庭'};
  const modes={A:'背景',B:'教材・蔵書',C:'三人',D:'探索',E:'会話',F:'登場人物',G:'魔法',H:'新旧比較',I:'物語'};
  const opts=new URLSearchParams(location.search),clamp=HV.clamp;
  const indoor=room=>room!=='court';
  const available=(r,k)=>indoor(r)||'AFH'.includes(k);
  const defaults=matchMedia('(prefers-reduced-motion: reduce)').matches;
  function preset(room,k){
    const mode=available(room,k)?k:'F';
    const book=room==='library',id=book?'bowl':room==='class'?'cstone':'stone';
    const spell=book?'cold':mode==='G'?'ig':'ruf';
    return {room,mode,people:'CDEFGI'.includes(mode),objects:!'AH'.includes(mode),
      ui:'DEGI'.includes(mode)||room==='court'&&mode==='F',action:'idle',count:3,layout:'garden',target:false,
      size:mode==='F'&&room!=='court'?130:145,compare:mode==='H',split:50,selected:[id],spell,
      fx:{history:mode==='G'?[{at:0,ids:[id],spell}]:[]},t:0,zoom:1,dx:0,dy:0,
      play:!defaults&&!'BH'.includes(mode),speed:1};
  }
  const pick=(name,legal,d)=>legal.includes(opts.get(name))?opts.get(name):d;
  const number=(key,lo,hi,d)=>opts.has(key)&&Number.isFinite(+opts.get(key))?clamp(+opts.get(key),lo,hi):d;
  const s=preset(pick('room',Object.keys(rooms),'class'),pick('mode',Object.keys(modes),'D'));
  const valid=v=>typeof v==='string'&&/^[a-zA-Z0-9]{1,18}$/.test(v);
  for(const k of ['people','objects','ui','target','compare','play'])if(opts.has(k))s[k]=opts.get(k)==='1';
  for(const [k,lo,hi] of [['split',0,100],['zoom',1,4],['dx',-3200,3200],['dy',-1700,1700],['t',0,86400]])s[k]=number(k,lo,hi,s[k]);
  s.size=+pick('size',['100','115','130','145'],s.size);
  s.speed=+pick('speed',['0.25','0.5','1','2','4'],1);
  s.spell=pick('spell',Object.keys(Crew.spells),s.spell);
  if(opts.has('selected'))s.selected=opts.get('selected').split(',').filter(valid).slice(0,1);
  if(s.mode==='G'&&opts.has('fx')){
    try{
      const list=JSON.parse(opts.get('fx'));
      if(Array.isArray(list))s.fx.history=list.filter(f=>Number.isFinite(f?.at)&&f.at>=0&&Array.isArray(f.ids)&&valid(f.ids[0])&&Object.hasOwn(Crew.spells,f.spell))
        .map(({at,spell,ids})=>({at,spell,ids:[ids[0]]})).sort((a,b)=>a.at-b.at);
    }catch{s.fx.history=[];}
  }
  const examples={
    class:[['pot','鉢を2倍強に','pot','gran gran',6],['sky','拡大・浮遊','pot','gran gran ruf',9.4],
      ['crack','イグ → アク','cstone','ig ak',5.31],['steam','アク → イグ','cstone','ak ig',5.72],
      ['ice','石に霜','cstone','ak cold',5.53],['melt','解凍','cstone','ak cold ig',8.46]],
    library:[['bowl','水鉢を拡大','bowl','gran gran',6],['air','拡大・浮遊','bowl','gran gran ruf',9.4],
      ['thaw','水鉢の解凍','bowl','cold ig',5.46],['stairs','踊り場','A','',0],
      ['fish','紙魚たち','I','',12.5],['page','最後の一枚','E','',14.6]],
    court:[['window','本の円窓','F','',5],['room','会話のはじめ','F','',.9]]
  };
  function demo(room,[key,,id,sequence,t]){
    const isCast=!!sequence,mode=isCast?'G':id;
    const p=preset(room,mode);
    if(isCast){
      p.selected=[id];p.spell=sequence.split(' ').at(-1);
      p.fx.history=sequence.split(' ').map((spell,i)=>({at:i*3,spell,ids:[id]}));
    }
    if(key==='stairs')Object.assign(p,{zoom:2.15,dx:310,dy:340});
    return {...p,t,play:false};
  }
  const example=examples[s.room].find(([key])=>key===opts.get('demo'));
  if(example)Object.assign(s,demo(s.room,example));
  const fixed=number('width',0,2560,0);
  const lab={s,canvas};
  let painting=false,last,then=0,raf=0,drag,resizeId,note,screenTime=0;
  const width=()=>Math.round(fixed?Math.max(320,fixed):clamp(canvas.clientWidth*Math.min(2,devicePixelRatio),640,2560));
  function url(){
    const u=new URL(location.href);u.search='';
    for(const [key,v] of Object.entries(s)){
      if(['action','layout','count'].includes(key))continue;
      if(key==='fx'){if(s.mode==='G')u.searchParams.set(key,JSON.stringify(v.history));}
      else u.searchParams.set(key,key==='play'?0:typeof v==='boolean'?+v:v);
    }
    if(fixed)u.searchParams.set('width',fixed);
    return u.href;
  }
  function end(){return indoor(s.room)?Company.duration(s):12;}
  function inside(){
    s.dx=clamp(s.dx,-800*(s.zoom-1),800*(s.zoom-1));
    s.dy=clamp(s.dy,-450*(s.zoom-1),450*(s.zoom-1));s.t=clamp(s.t,0,end());
  }
  function lens(){
    const z=s.zoom;
    return {x:(1-z)*800+s.dx,y:(1-z)*450+s.dy,z};
  }
  function camera(){
    const v=lens();c.translate(v.x,v.y);c.scale(v.z,v.z);c.lineCap=c.lineJoin='round';
  }
  function paint(t=s.t){
    s.t=t;
    c.setTransform(canvas.width/1600,0,0,canvas.height/900,0,0);
    c.save();camera();last=Rooms.paint(c,s);c.restore();
    if(s.ui){c.save();Panels.draw(c,s,last);c.restore();}
    if(s.compare){
      c.save();c.beginPath();c.rect(0,0,s.split*16,900);c.clip();camera();Rooms.oldPaint(c);c.restore();
    }
    return last;
  }
  const clock=()=>{
    const name=interactive()?last.targets.find(o=>s.selected.includes(o.id))?.name:'';
    const line=last.line||(name?name+'　'+Crew.spells[s.spell]:'')+(last.message?'　'+last.message:'');
    if($('notice').textContent!==line)$('notice').textContent=line;
    $('play').textContent=s.play?'停止':'再生';$('time').max=end();$('time').value=s.t;
    $('clock').textContent=s.t.toFixed(2)+' / '+end().toFixed(1)+' 秒';
    $('info').textContent=(s.people?'動作 '+last.moving+'人　':'')+canvas.width+' × '+canvas.height;
  };
  function start(){
    cancelAnimationFrame(raf);then=0;
    if(s.play&&!painting&&!document.hidden)raf=requestAnimationFrame(step);
  }
  function step(now){
    if(!s.play||painting)return;
    const delta=then?Math.max(0,now-then)/1000:0;then=now;
    const duration=end();s.t+=delta*s.speed;
    if(s.t>=duration){
      if('EGI'.includes(s.mode)||s.room==='court'&&s.mode==='F'){s.t=duration;s.play=false;}
      else s.t%=duration;
    }
    paint();
    if(now-screenTime>=80||!s.play){clock();screenTime=now;}
    if(s.play)raf=requestAnimationFrame(step);
  }
  function message(t){
    clearTimeout(note);$('toast').textContent=t;$('toast').hidden=false;
    note=setTimeout(()=>$('toast').hidden=true,3200);
  }
  function button(label,fn,on=false,id=''){
    const b=document.createElement('button');b.textContent=label;b.onclick=fn;
    if(id)b.id=id;
    if(on){b.className='active';b.setAttribute('aria-pressed','true');}
    return b;
  }
  const interactive=()=>indoor(s.room)&&'DG'.includes(s.mode);
  const marks=()=>s.room==='court'&&s.mode==='F'?[[1,'最初の声'],[5,'円窓'],[8,'ニルス'],[11,'フィン']]:s.mode==='G'?[[0,'最初から'],...s.fx.history.slice(-1).flatMap(q=>[[q.at+1.88,'発射'],[q.at+3.4,'結果']])]:Company.marks(s);
  function update(){
    $('stack').hidden=true;
    const story='EI'.includes(s.mode)||s.room==='court'&&s.mode==='F',isClass=s.room==='class',court=!indoor(s.room);
    for(const b of $('tabs').children){
      if(b.dataset.id==='F')b.lastChild.textContent=court?'会話':'登場人物';
      b.hidden=!available(s.room,b.dataset.id);
      b.classList.toggle('active',b.dataset.id===s.mode);
      b.setAttribute('aria-pressed',String(b.dataset.id===s.mode));
    }
    for(const b of $('rooms').children){
      b.classList.toggle('active',b.dataset.room===s.room);
      b.setAttribute('aria-pressed',String(b.dataset.room===s.room));
    }
    for(const k of ['people','objects','ui','compare','target'])$(k).checked=s[k];
    $('target').parentElement.hidden=!story&&!interactive();
    $('target').parentElement.lastChild.textContent=interactive()?'調べられる物のしるし':'会話・実演の注目範囲';
    $('divider').hidden=$('splitLabel').hidden=!s.compare;
    $('split').value=s.split;$('divider').style.left=s.split+'%';
    $('speed').value=String(s.speed);
    $('cast').hidden=s.mode==='E'||court;
    $('sizes').replaceChildren(...[100,115,130,145].map(v=>button(v+'%',()=>apply({size:v,people:true}),v===s.size)));
    $('marks').replaceChildren(...marks().map(([t,name])=>button(name,()=>seek(t))));
    $('title').textContent=rooms[s.room]+'　／　'+(court&&s.mode==='F'?'会話':modes[s.mode]);
    $('examples').replaceChildren(...examples[s.room].map(q=>button(q[1],()=>apply(demo(s.room,q)))));
    before();
    $('zoom').value=s.zoom;$('scale').textContent=Math.round(s.zoom*100)+'%';
    canvas.style.cursor=interactive()?'pointer':s.zoom>1?'grab':'default';
    const box=$('local');box.replaceChildren();
    function add(type,text,id){
      const el=document.createElement(type);if(id)el.id=id;el.textContent=text;box.append(el);return el;
    }
    if(interactive()){
      add('h2',s.mode==='G'?'魔法の実験':'魔法を試す');
      const set=add('div','','choices');set.className='row';
      for(const v of last.targets){
        const label=v.name+(v.id==='rl1'?'（左）':v.id==='rl2'?'（右）':'');
        set.append(button(label,()=>select(v.id),s.selected.includes(v.id)));
      }
      const sel=add('select','','spell');sel.setAttribute('aria-label','どうする');
      for(const [k,name] of Object.entries(Crew.spells))sel.add(new Option(name+'　'+Panels.verbs[k],k));
      sel.value=s.spell;sel.onchange=()=>redraw({spell:sel.value});
      const r=add('div','');r.className='row';
      r.append(button('となえる',cast,true,'go'),button('一手戻す',undo,false,'undo'),button('初期化',reset,false,'reset'));
      $('undo').disabled=!s.fx.history.length;
      add('small',isClass?'石に「イグ」を唱え、続けて「アク」を試そう。':'硝子の水鉢に「ノン・イグ」を試そう。');
    }else{
      add('h2',court?'中庭との比較':isClass?'言葉を並べる授業':'辞典から消えた字');
      add('p',court?'ロッタの視線と、本の形の円窓を見比べてください。':
        isClass?'黒板の二つの文を見比べよう。先に焼くのと、先にぬらすのでは、何が違う？':
        '鷺の翼の下には、文字の消えた大辞典。棚の奥から何かをかじる音が……。');
      if(court){const a=add('a','中庭の研究室を開く ↗');a.href='../background-courtyard-phase3-1/';}
      else if(!story)box.append(button('この場所の物語を見る',()=>apply({mode:'I',play:true})));
    }
    $('hint').textContent=court?'Fで会話を再生。「本の円窓」で5秒の画角を確認できます。':
      story?'台本からの抜粋です。場面名を押すと停止して、その瞬間を確認できます。「注目範囲」で話題の位置を表示。':
      interactive()?'「しるし」で候補を表示。絵を押し、言葉を選んで「となえる」。重なるときは長押し、隠れたときは「どれを ▾」から選べます。':
      s.mode==='H'?'左は本編、右は今回の背景。境目をドラッグすると同じ画角で比較できます。':
      s.mode==='F'?'人物130%。教室には生徒、図書館には紙魚たちが加わります。':
      '人物と物は別々に切り替えられます。拡大してから画面をドラッグすると、窓や教材の細部を確認できます。';
    clock();
  }
  function before(){
    const link=$('before'),u=new URL(url());
    u.pathname=u.pathname.replace('background-interaction-phase3-2-1',indoor(s.room)?'background-interior-phase3-2':'background-courtyard-phase3-1');
    if(!indoor(s.room)){u.searchParams.delete('room');u.searchParams.set('mode',s.mode==='F'?'F':'A');}
    link.href=u.href;
  }
  $('before').onpointerdown=before;
  $('before').onfocus=before;
  function redraw(patch){
    if(painting)return;
    Object.assign(s,patch);inside();paint();update();start();
  }
  async function apply(patch={},options={}){
    if(painting)return;
    const t0=performance.now();painting=true;cancelAnimationFrame(raf);
    if(patch.room||patch.mode){
      const room=patch.room||s.room,mode=patch.mode||s.mode;
      Object.assign(s,preset(room,mode));
    }
    Object.assign(s,patch);inside();
    $('busy').hidden=false;$('busy').textContent=rooms[s.room]+'を準備中…';
    $('controls').inert=$('tabs').inert=$('transport').inert=$('rooms').inert=true;
    try{
      const w=options.width||width(),h=Math.round(w*9/16);
      if(canvas.width!==w||canvas.height!==h){canvas.width=w;canvas.height=h;}
      const m=await Rooms.prepare(s,w,options.cold);
      const a=performance.now();paint();m.first=performance.now()-a;
      update();
      await Rooms.tick();await Rooms.tick();
      $('busy').hidden=true;lab.metrics=m;
      m.total=performance.now()-t0;
      $('stats').textContent='B′　'+(m.hit?'再表示 ':'準備 ')+Math.round(m.total)+' ms　／　静止3層 '+(m.bytes/1048576).toFixed(1)+' MiB 相当';
      return m;
    }catch(err){$('busy').textContent='準備できませんでした。'+err.message;throw err;}
    finally{
      $('controls').inert=$('tabs').inert=$('transport').inert=$('rooms').inert=false;
      painting=false;start();window.dispatchEvent(new Event('roomready'));
    }
  }
  function seek(t){redraw({t,play:false});}
  function select(id){redraw({selected:[id]});}
  function cast(){
    if(painting||!interactive())return;
    if(!last.targets.some(v=>v.id===s.selected[0])){message('画面にいる相手を選んでください。');return;}
    const next={...s,mode:'G',people:true};
    if(!Company.cast(next)){message('対象を選び、前の魔法が終わってから唱えてください。');return;}
    apply({...next,play:true});
  }
  function undo(){
    const history=s.fx.history.filter(e=>e.at<=s.t).slice(0,-1);
    apply({...s,mode:history.length?'G':'D',fx:{history},t:history.length?history.at(-1).at+4.4:0,play:false});
  }
  function reset(){apply({mode:'D',size:s.size,play:false});}
  function toggle(){redraw({play:!s.play,t:s.t>=end()?0:s.t});}
  for(const [room,name] of Object.entries(rooms)){
    const b=button(name,()=>apply({room,mode:room==='court'?'F':s.room==='court'?'D':s.mode}));b.dataset.room=room;$('rooms').append(b);
  }
  for(const [mode,name] of Object.entries(modes)){
    const b=button(name,()=>{if(mode===s.mode)return;apply({mode});});b.dataset.id=mode;
    const i=document.createElement('i');i.textContent=mode;b.prepend(i);$('tabs').append(b);
  }
  for(const k of ['people','objects','ui','compare','target'])$(k).onchange=()=>apply({[k]:$(k).checked});
  $('speed').replaceChildren(...[.25,.5,1,2,4].map(k=>new Option(k+'倍',k)));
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
    if(painting)return;
    try{
      canvas.toBlob(blob=>{
        if(!blob)return;
        const a=document.createElement('a');a.href=URL.createObjectURL(blob);
        a.download=s.room+'-'+s.mode+'-'+s.t.toFixed(2)+'.png';a.click();
        setTimeout(()=>URL.revokeObjectURL(a.href),3000);
      });
    }catch{message('画像を含むPNG保存は HTTP または公開ページからお試しください。');}
  };
  function fit(){
    if(painting){clearTimeout(resizeId);resizeId=setTimeout(fit,180);return;}
    if(width()!==canvas.width)apply();
  }
  function fullscreen(){
    if(painting)return;
    $('exit').hidden=!document.body.classList.toggle('full');fit();
  }
  $('full').onclick=$('exit').onclick=fullscreen;
  function split(v){
    if(painting)return;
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
  const stack=$('stack');
  for(const key of ['pointerdown','pointerup','pointermove','wheel'])stack.addEventListener(key,e=>e.stopPropagation());
  $('stage').oncontextmenu=e=>e.preventDefault();
  function menu(list,local){
    const done=()=>stack.hidden=true;
    const rows=list.map(({id,name})=>{
      const label=name+(id==='rl1'?'（左）':id==='rl2'?'（右）':'');
      const el=button(label,()=>select(id),s.selected.includes(id));el.dataset.pick=id;return el;
    });
    const label=document.createElement('strong');
    label.textContent=local?'この場所の候補':'どれを選ぶ？';
    stack.replaceChildren(label,...rows,button('閉じる',done));
    stack.hidden=false;
  }
  $('stage').onpointerdown=e=>{
    if(!stack.hidden){stack.hidden=true;drag=null;return;}
    if(painting)return;
    const [x,y]=point(e);$('stage').setPointerCapture(e.pointerId);
    drag={at:performance.now(),x,y,dx:s.dx,dy:s.dy,split:e.target!==canvas&&s.compare,moved:false};
  };
  $('stage').onpointermove=e=>{
    if(!drag||painting)return;
    const [x,y]=point(e);
    if(drag.split)return split(x/16);
    if(Math.hypot(x-drag.x,y-drag.y)*canvas.clientWidth/1600>5)drag.moved=true;
    if(drag.moved&&s.zoom>1){s.dx=drag.dx+x-drag.x;s.dy=drag.dy+y-drag.y;inside();paint();}
  };
  $('stage').onpointercancel=()=>drag=null;
  $('stage').onpointerup=e=>{
    const d=drag;drag=null;
    if(!d||d.split||d.moved||painting)return;
    const [x,y]=point(e);
    if(!interactive()){if('EI'.includes(s.mode)||s.mode==='F'&&s.room==='court')toggle();return;}
    if(s.compare&&x<s.split*16)return;
    if(s.ui&&y>=20&&y<=90&&x>=1275&&x<=1580){redraw({target:!s.target});return;}
    if(s.ui&&y>=676){
      const k=Panels.hit(x,y);
      if(k==='go')cast();else if(k==='list')menu(last.targets,false);else if(k)redraw({spell:k});
      return;
    }
    const v=lens(),args=[(x-v.x)/v.z,(y-v.y)/v.z,canvas.clientWidth/1600*v.z,e.pointerType!=='mouse'];
    if(performance.now()-d.at>=430){
      const list=Company.candidates(...args);
      return menu(list.length?list:last.targets,!!list.length);
    }
    const id=Company.pick(...args);
    if(id)select(id);
    else if(s.selected.length)redraw({selected:[]});
  };
  addEventListener('keydown',e=>{
    if(painting||e.ctrlKey||e.metaKey||e.altKey)return;
    if(e.key==='Escape'&&!stack.hidden){stack.hidden=true;return;}
    if(e.key==='Escape'&&document.body.classList.contains('full'))return fullscreen();
    if(e.key.toLowerCase()==='h')return fullscreen();
    if(e.target.matches('select,input')||e.key==='Enter'&&e.target.matches('button'))return;
    if(e.key===' '){e.preventDefault();toggle();}
    if(e.key==='ArrowRight'||e.key==='ArrowLeft'){e.preventDefault();seek(s.t+(e.key==='ArrowLeft'?-1:1)/60);}
    if(e.key==='Enter')cast();
  });
  addEventListener('resize',()=>{clearTimeout(resizeId);resizeId=setTimeout(fit,200);});
  document.addEventListener('visibilitychange',start);
  Object.assign(lab,{apply,paint,seek,url,end,lens,cast,undo,reset});
  lab.ready=apply().then(m=>lab.initial=m);
  return lab;
})();
