/* 比較器は一つ。形を替えても、世界・魔法文・命中時計を作り直さない。 */
window.lab=(()=>{
  'use strict';
  const $=id=>document.getElementById(id),{icon,mark}=Inlay,W=HV.WORDS;
  const view=$('view'),ctx=view.getContext('2d',{alpha:false}),game=$('game'),dock=$('dock'),pop=$('popover');
  const params=new URLSearchParams(location.search),opt=k=>params.get(k);
  const one=(v,choices,d)=>choices.includes(v)?v:d;
  const sizes=[100,115,130,145],labels={class:'ウル語教室',library:'大図書館'};
  const s={ui:one(opt('ui'),['A','B','C'],'A'),room:one(opt('room'),Object.keys(labels),'class'),
    panel:opt('panel')!=='0',level:opt('level')==='early'?'early':'all',size:one(+opt('size'),sizes,145),
    open:opt('open')==='1',pinned:opt('pin')==='1',mode:'D',objects:true,people:true,selected:[],
    multi:opt('multi')==='1',target:opt('marks')==='1',inspect:false,focus:'fx',to:null,t:0,cast:null};
  let g,pre,lens,loading=false,casting=false,last=0,frameId=0,edits=[],trail=[],logs=[],timer,notice;
  let width=0,painted,artOnly=false,paused=false,meter=[],fitTimer,scheduled=false;
  const lab={s,rate:1,get game(){return g;},get busy(){return casting||loading;},lens:()=>lens};
  const dims=()=>Math.max(640,Math.min(2560,Math.round(game.clientWidth*Math.min(devicePixelRatio,2))));
  const active=(el,on)=>el.setAttribute('aria-pressed',String(!!on));
  const disabled=()=>lab.busy||artOnly;
  const copy=()=>({ids:g.ids.slice(),sel:g.sel?.slice()||null,fx:g.fx.slice(),to:g.to});
  const english=k=>W[k].kana;
  const held=()=>s.focus==='who'&&g.sel?'sel':'fx';
  const animate=(el,frames,ms=250)=>{
    if(!matchMedia('(prefers-reduced-motion: reduce)').matches)
      el.animate(frames,{duration:ms,easing:'cubic-bezier(.2,.8,.4,1)'});
  };
  function toast(str){
    clearTimeout(notice);
    $('toast').textContent=str;$('toast').hidden=false;
    notice=setTimeout(()=>$('toast').hidden=true,2650);
  }
  function close(){
    pop.hidden=true;pop.replaceChildren();$('extras').hidden=true;
  }
  function hideResult(){clearTimeout(timer);$('result').hidden=true;}
  function overlay(title,body,anchor=null){
    close();hideResult();$('toast').hidden=true;
    pop.innerHTML='<div class="heading"><strong>'+title+'</strong><button data-close aria-label="閉じる">'+icon('close')+'</button></div>'+body;
    pop.hidden=false;
    const rect=game.getBoundingClientRect(),p=anchor?.getBoundingClientRect(),w=pop.offsetWidth,h=pop.offsetHeight;
    const x=p?p.left-rect.left+p.width/2:rect.width/2;
    const y=p?p.top-rect.top:rect.height/2;
    pop.style.left=Math.max(6,Math.min(rect.width-w-6,x-w/2))+'px';
    pop.style.top=Math.max(6,Math.min(rect.height-h-6,p?(y>h+10?y-h-8:y+p.height+8):y-h/2))+'px';
    animate(pop,[{opacity:.1,transform:'translateY(6px)'},{opacity:1,transform:'none'}],155);
  }
  function available(){
    return g.ents.filter(e=>!e.gone&&!e.ghost&&!e.down&&!e.noPick&&!e.s.hid);
  }
  function choices(items,title){
    const set=items.filter(q=>g.name(q.id));
    overlay(title,'<div class="choices">'+set.map(({id})=>
      '<button data-pick="'+id+'" aria-pressed="'+s.selected.includes(id)+'">'+g.name(id)+'</button>').join('')+
      '</div><button data-deselect>選択を外す</button>');
  }
  function inspection(id){
    const e=g.ents.find(q=>q.id===id);
    const words=e.s.hid?[]:HV.laws.wordsOf(e).filter(k=>g.words.includes(k));
    overlay(icon('lens')+g.name(id),'<p>'+g.inspect(id)+'</p><div class="chips">'+
      words.map(w=>mark(w)+W[w].as).join('　')+'</div><button data-pick="'+id+'">魔法の相手にする</button>');
  }
  function description(){
    overlay('ウル語の使い方','<p>人や物を押して「どれを」を決め、下の札で「どうする」を書こう。魔法書が閉じていたら本を押して開こう。</p>'+
     '<p>「複数」を灯すと、押すたびに相手が加わったり外れたりする。長押しで重なった相手を選び、「どれを ▾」で隠れた相手を探せる。</p>'+
     '<p>「言葉で選ぶ」で共通する性質を書き、「どうする」に戻って命令する。文の中の札を押すと順番を替えられる。訳を押せば文全体を読める。</p>'+
     '<p>「消す」は言葉だけを消す。世界を戻す操作は比較パネルにあるよ。</p>');
  }
  function sync(){
    const d=game.dataset;d.ui=s.ui;d.level=s.level;d.open=+s.open;
    d.pick=s.inspect?'inspect':s.multi?'multi':s.target?'marks':'normal';
    document.body.classList.toggle('hidebar',!s.panel);
    game.classList.toggle('art',artOnly);
    $('panelToggle').innerHTML=icon(s.panel?'up':'down');
    document.querySelectorAll('#plans button').forEach(el=>active(el,el.dataset.ui===s.ui));
    $('room').value=s.room;$('level').value=s.level;$('size').value=s.size+'%';
    $('place').querySelector('h1').textContent=labels[s.room];
    $('pin').hidden=s.ui!=='B'||!s.open;active($('pin'),s.pinned);
    $('book').hidden=s.ui==='A'||s.ui==='C'&&g.words.length<=4;
    $('book').innerHTML=s.ui==='B'?(s.open?icon('down')+'閉じる':icon('atlas')+'<span>魔法書をひらく</span><small>'+g.words.length+' の言葉</small>'):
      icon(s.open?'down':'book')+'<span>'+(s.open?'閉じる':'全ての札')+'</span>';
    $('book').setAttribute('aria-expanded',s.open);
    $('back').disabled=!g.canUndo||lab.busy;
    for(const id of ['marks','multi','inspect'])active($(id),id==='marks'?s.target:s[id]);
  }
  function chips(k){
    const arr=k==='fx'?g.fx:g.sel;
    return arr.map((w,i)=>'<button class="chip" data-line="'+k+'" data-index="'+i+'">'+mark(w)+'<b>'+english(w)+'</b></button>').join('');
  }
  function tiles(){
    const line=held(),a=g[line],neg=HV.lang.read([...a,'ruf']).list.at(-1).neg;
    const key=s.ui+g.words.join()+line+neg;
    if($('words').dataset.key!==key){
      $('words').dataset.key=key;
      const tile=w=>{
        const o=W[w],desc=line==='sel'?(neg?o.nas:o.as):(neg?o.ncmd:o.cmd);
        const meaning=desc||'打ち消す';
        return '<button data-w="'+w+'" style="--hue:'+o.hue+'">'+mark(w)+'<b>'+o.kana+'</b><small class="'+(meaning.length>5?'long':'')+'">'+meaning+'</small></button>';
      };
      const n=s.ui==='C'?4:g.words.length;
      $('words').innerHTML=g.words.slice(0,n).map(tile).join('');
      $('moreWords').innerHTML=g.words.slice(n).map(tile).join('');
    }
    for(const b of dock.querySelectorAll('[data-w]')){
      const w=b.dataset.w,count=[...(g.sel||[]),...g.fx].filter(q=>q===w).length;
      b.classList.toggle('used',count>0);b.dataset.count=count||'';
    }
    for(const k of ['phrase','names'])$(k).scrollLeft=$(k).scrollWidth;
  }
  function render(){
    pre=g.preview();
    if(!pre.needTo){g.to=null;if(s.focus==='to')s.focus='fx';}
    s.selected=casting?s.cast.ids:pre.ids;s.to=g.to;
    game.classList.toggle('casting',casting);
    sync();
    $('switch').textContent=g.sel?'指さしに戻す':'言葉で選ぶ';
    $('list').textContent='どれを'+(g.sel?'・'+pre.ids.length:'')+' ▾';
    $('names').innerHTML=g.sel?(chips('who')||'<em>なにもかも</em>'):
      (pre.ids.map(id=>'<button class="person" data-remove="'+id+'" aria-label="'+g.name(id)+'を外す">'+g.name(id)+' ×</button>').join('')||
       '<em>'+(s.multi?'複数の相手を選ぶ':'人や物をさわる')+'</em>');
    $('phrase').innerHTML=chips('fx')||'<em>札を選んで言葉をつなぐ</em>';
    $('fx').classList.toggle('on',s.focus==='fx');$('who').classList.toggle('on',s.focus==='who');
    $('cost').textContent=pre.cost+'／'+g.max+' 語';
    $('to').hidden=!pre.needTo;$('to').textContent='どこへ ▾　'+(g.name(g.to)||'選ぶ');
    $('translate').querySelector('span').textContent=pre.cost||pre.ids.length||g.sel?pre.translation:'相手と言葉を選ぶと、ここに訳が出ます';
    $('translate').title=pre.translation;
    $('clear').disabled=!pre.cost;$('undo').disabled=!edits.length;
    $('cast').classList.toggle('ready',!pre.error&&!casting);
    $('cast').classList.toggle('warn',!!pre.warning);
    $('cast').querySelector('small').textContent=casting?'魔法を届けています':pre.warning||
      (!pre.error?'詠唱できる':pre.needTo&&!g.to?'行き先を指定':!pre.ids.length?'相手を選ぶ':g.fx.length?'次の一語を':'言葉を選ぶ');
    $('quick').hidden=s.ui!=='B'||s.open||!pre.ids.length&&!g.sel&&!pre.cost;
    $('quick').innerHTML='<b>'+(pre.ids.length?g.name(pre.ids[0])+(pre.ids.length>1?' ほか'+(pre.ids.length-1):''):'どれを ▾')+
      '</b><span>'+(g.fx.length?HV.lang.kana(g.fx):'魔法をつくる')+'</span>'+(pre.error?'':'<strong>となえる</strong>');
    if(lens&&s.ui==='B'&&!s.open)fit();
    tiles();
    for(const el of [$('words'),$('moreWords')])el.style.setProperty('--n',el.children.length);
  }
  function edit(fn){
    if(disabled())return;
    close();hideResult();
    edits.push({...copy(),focus:s.focus});if(edits.length>60)edits.shift();
    fn();render();
  }
  function add(w){
    if(disabled()||!g.words.includes(w))return;
    if(pre.cost>=g.max)return toast('ひと息は '+g.max+' 語まで。文の札を押すと書き直せます。');
    if(s.focus==='to')s.focus='fx';
    edit(()=>{
      g[held()].push(w);
      if(!g.to&&g.preview().needTo){s.focus='to';toast('「どこへ」に行き先を指定しよう。');}
    });
    const chip=$(held()==='sel'?'names':'phrase').lastElementChild;
    animate(chip,[{transform:'translateY(7px)',filter:'brightness(1.9)'},{transform:'none',filter:'none'}]);
    animate($('translate'),[{opacity:.6},{opacity:1}]);
  }
  function choose(id){
    if(disabled()||!g.name(id))return;
    if(s.inspect){s.inspect=false;render();inspection(id);return;}
    if(s.focus==='to'){
      if(!g.canAim(id))return toast('飛ばす相手とは別の行き先を選ぼう。');
      edit(()=>{g.to=id;s.focus='fx';});return;
    }
    edit(()=>{
      g.sel=null;
      if(s.multi){
        if(g.ids.includes(id))g.ids.splice(g.ids.indexOf(id),1);
        else g.ids.push(id);
      }else g.ids=[id];
      s.focus=g.preview().needTo&&!g.to?'to':'fx';
    });
  }
  function chipMenu(b){
    const k=b.dataset.line==='fx'?'fx':'sel',i=Number(b.dataset.index),a=g[k];
    overlay('「'+W[a[i]].kana+'」を編集','<div class="choices"><button data-move="-1" '+(!i?'disabled':'')+'>'+icon('left')+'左へ</button>'+
      '<button data-move="0">外す</button><button data-move="1" '+(i===a.length-1?'disabled':'')+'>右へ'+icon('right')+'</button></div>',b);
    for(const el of pop.querySelectorAll('[data-move]'))el.onclick=()=>edit(()=>{
      const v=+el.dataset.move;
      if(v)[a[i],a[i+v]]=[a[i+v],a[i]];else a.splice(i,1);
      s.focus=b.dataset.line;
    });
  }
  const reasons={success:'変化',same:'すでにその状態',miss:'変化なし',resist:'効かない'};
  function explain(log){
    overlay(icon('scroll')+log.phrase,log.rows.map(r=>'<p><b class="type '+r.type+'">'+reasons[r.type]+'</b> '+r.text+
      (r.reply?'<br><b>'+g.name(r.id)+'</b> 「'+r.reply+'」':'')+'</p>').join(''));
  }
  function result(shot){
    const rows=s.cast.hits.flatMap(h=>h.results);
    const current=shot.results;
    for(const r of current){
      const e=g.ents.find(q=>q.id===r.id),lines=HV.react.T[e?.kind]?.[r.ev];
      if(lines?.length&&!e.s.hid)r.reply=lines[logs.length%lines.length];
    }
    const done=!g.hitsLeft;
    const changed=current.filter(r=>r.type==='success').length,partial=changed>0&&changed<current.length;
    const label=partial?'一部に変化':current.length>1?changed?'変化 '+changed+'件':'変化なし':reasons[current[0]?.type]||'結果';
    if(done){
      logs.unshift({phrase:s.cast.phrase,rows});if(logs.length>20)logs.pop();
    }
    const out=$('result'),r=current[0];
    out.innerHTML='<b>'+label+'</b><span>'+(r?.reply&&current.length===1?g.name(r.id)+'「'+r.reply+'」':r?.text||'')+'</span>'+icon('right');
    out.className=partial?'partial':r?.type||'';
    out.onclick=()=>explain({phrase:s.cast.phrase,rows});
    clearTimeout(timer);out.hidden=false;
    animate(out,[{transform:'translate(-50%, -6px)',opacity:.5},{transform:'translate(-50%, 0)',opacity:1}]);
    timer=setTimeout(hideResult,done?4500:1600);
  }
  function hit(at,quiet=false){
    const before=g.ents.map(e=>({id:e.id,x:e.x,y:e.y,size:e.size,s:{...e.s},lost:e.lost.slice()}));
    const shot={at,before,results:g.hit()};
    s.cast.hits.push(shot);
    if(!quiet)result(shot);
  }
  const flash=(from)=>{
    if(!painted?.tip||matchMedia('(prefers-reduced-motion: reduce)').matches)return;
    const tip=painted.charge||painted.tip,r=view.getBoundingClientRect(),k=r.width/1600;
    const dx=(tip.x*lens.z+lens.x)*k+r.left-from.x-from.width/2;
    const dy=(tip.y*lens.z+lens.y)*k+r.top-from.y-from.height/2;
    for(let j=0;j<4;j++){
      const dot=document.createElement('i');dot.className='mote';document.body.append(dot);
      dot.style.left=from.x+from.width/2+'px';dot.style.top=from.y+from.height/2+'px';
      const motion=dot.animate([{transform:'scale(.4)'},{transform:'translate('+dx*.5+'px,'+(dy*.47-86)+'px) scale(1)',offset:.48},
        {transform:'translate('+dx+'px,'+dy+'px) scale(.22)'}],{delay:36*j,duration:475,easing:'ease-in-out',fill:'backwards'});
      motion.onfinish=()=>dot.remove();
    }
  };
  function cast(){
    if(disabled())return;
    if(pre.error)return toast(pre.error);
    const from=$(s.ui==='B'&&!s.open?'quick':'cast').getBoundingClientRect();
    if(!g.begin())return;
    close();hideResult();$('toast').hidden=true;
    casting=true;
    trail.push({...copy(),level:g.level});
    s.cast={at:s.t,ids:pre.ids.slice(),tokens:pre.tokens,to:g.to,hits:[],phrase:pre.translation};
    s.inspect=false;
    if(s.ui==='B'&&s.open&&!s.pinned)toggle(false);else render();
    paint();flash(from);
  }
  function tickCast(){
    const a=s.cast;
    if(!casting||!a)return;
    const elapsed=s.t-a.at;
    while(g.hitsLeft&&elapsed>=.98+.6*a.hits.length)hit(a.at+.98+.6*a.hits.length);
    if(elapsed>=1.56+.6*(a.tokens.length-1)){
      casting=false;
      render();
    }
  }
  function fit(){
    if(!width)return;
    const w=game.clientWidth,h=game.clientHeight;
    const mobile=w<680&&h>w,upper=mobile?52:0;
    const closed=s.ui==='B'&&!s.open;
    // 収納時の本は手前の床に載せ、画面が浅い時だけ足元を空ける。
    const margin=h<w*.405+dock.offsetHeight+24?26-w*.022:6-w*.098;
    const bottom=artOnly?0:closed?Math.max(0,dock.offsetHeight+margin):dock.offsetHeight;
    const space=h-bottom-upper;
    const height=Math.min(w*9/16,Math.max(1,space)),vh=height*1600/w;
    // 高さに余裕がない場合、上端を切り詰める。棚の左右と人物の靴を残す。
    const z=Math.min(1,vh/526);
    const y=Math.min(0,vh-681*z);
    lens={x:(1-z)*800,y,z};
    view.style.top=upper+Math.max(0,(space-height)*(closed?.41:.48))+'px';
    view.style.height=height+'px';
    const H=Math.max(1,Math.round(height*width/w));
    if(view.width!==width)view.width=width;
    if(view.height!==H)view.height=H;
  }
  function paint(){
    if(!lens||!g||loading)return;
    const k=width/1600;
    ctx.setTransform(k,0,0,k,0,0);
    if(lens.z<1){ctx.fillStyle='#14233e';ctx.fillRect(0,0,1600,view.height/k);}
    ctx.save();
    ctx.translate(lens.x,lens.y);ctx.scale(lens.z,lens.z);ctx.lineCap=ctx.lineJoin='round';
    painted=Rooms.paint(ctx,artOnly?{...s,ui:false,target:false}:s);
    ctx.restore();
  }
  function run(now){
    frameId=0;
    if(paused||loading||document.hidden)return;
    const delta=last?Math.min(.15,(now-last)/1000):0;
    s.t+=delta*lab.rate;last=now;
    tickCast();paint();
    if(!$('fps').hidden){
      meter.push(now);
      if(meter.length>30){
        $('fps').textContent=(30000/(now-meter[0])).toFixed(1)+' fps · '+width+'×'+view.height+' · '+(lab.metrics.retained/1048576).toFixed(1)+' MiB 静止層';
        meter=[now];
      }
    }
    frameId=requestAnimationFrame(run);
  }
  function start(){
    cancelAnimationFrame(frameId);last=0;
    if(!document.hidden&&!paused&&!loading)frameId=requestAnimationFrame(run);
  }
  function toggle(on=!s.open){
    if(s.ui==='A')return;
    const foot=()=>view.offsetTop+(lens.y+600*lens.z)*game.clientWidth/1600;
    const before=foot();
    s.open=on;close();render();fit();paint();
    const dy=before-foot();
    if(Math.abs(dy)>1)animate(view,[{transform:'translateY('+dy+'px)'},{transform:'none'}],190);
    animate(s.ui==='B'?dock:$('moreWords'),[{transform:'translateY(26px)',opacity:.18},{transform:'translateY(0)',opacity:1}],210);
  }
  function fresh(){
    g=Grimoire.create(s.room,s.level,Company.layout(s.room,s.size));s.game=g;
    s.cast=null;s.to=null;s.focus='fx';s.t=0;edits=[];trail=[];logs=[];casting=false;
  }
  const decode=a=>(a||'').split(',').filter(w=>g.words.includes(w)).slice(0,g.max);
  function restore(){
    const valid=id=>g.ents.some(e=>e.id===id);
    function load(q){
      g.ids=Array.isArray(q.ids)?[...new Set(q.ids.filter(valid))]:[];
      g.to=valid(q.to)?q.to:null;
      g.sel=Array.isArray(q.sel)?decode(q.sel.join(',')):null;
      g.fx=Array.isArray(q.fx)?decode(q.fx.join(',')).slice(0,g.max-(g.sel?.length||0)):[];
    }
    let hist;
    try{hist=JSON.parse(opt('past'));}catch{}
    if(Array.isArray(hist))for(const q of hist.slice(0,120)){
      if(!q||!Array.isArray(q.fx))continue;
      g.levelTo(q.level);load(q);
      const p=g.preview();
      if(!g.begin())continue;
      trail.push({...copy(),level:g.level});s.cast={at:-10,ids:p.ids,tokens:p.tokens,hits:[],to:g.to,phrase:p.translation};
      while(g.hitsLeft)hit(-10,true);
      logs.unshift({phrase:p.translation,rows:s.cast.hits.flatMap(h=>h.results)});
    }
    g.levelTo(s.level);
    load({ids:(opt('who')||'').split(','),fx:decode(opt('fx')),sel:params.has('sel')?decode(opt('sel')):null,to:opt('to')});
    s.focus=opt('focus')==='who'&&g.sel?'who':g.preview().needTo&&!g.to?'to':'fx';
  }
  function url(){
    const u=new URL(location.href);u.search='';
    const qs={ui:s.ui,room:s.room,level:s.level,size:s.size,open:+s.open,panel:+s.panel,marks:+s.target,multi:+s.multi,pin:+s.pinned,
      who:g.ids.join(','),fx:g.fx.join(','),focus:s.focus};
    if(g.sel)qs.sel=g.sel.join(',');
    if(g.to)qs.to=g.to;
    if(trail.length)qs.past=JSON.stringify(trail);
    for(const [k,v] of Object.entries(qs))u.searchParams.set(k,v);
    return u.href;
  }
  async function apply(p={},first=false){
    if(loading)return;
    if(casting&&(p.room||p.level||p.size)){toast('最後の言葉が届くまで待ってね。');sync();return;}
    close();$('toast').hidden=true;
    const room=p.room&&p.room!==s.room,level=p.level&&p.level!==s.level;
    if(p.ui&&p.ui!==s.ui&&p.open===undefined)p.open=false;
    for(const k of ['ui','room','level','size','panel','open','pinned','target','multi'])
      if(k in p)s[k]=p[k];
    if(first||room||p.reset){
      fresh();hideResult();s.inspect=false;
      if(first)restore();
    }else if(level){
      g.levelTo(s.level);edits=[];s.focus='fx';hideResult();
    }
    if(p.size)g.relayout?.(Company.layout(s.room,s.size));
    if(s.ui==='C'&&s.level==='early')s.open=false;
    render();
    const w=dims();
    if(first||room||w!==width){
      loading=true;$('load').hidden=false;cancelAnimationFrame(frameId);
      try{
        width=w;lab.metrics=await Rooms.prepare(s,width);
      }catch(err){
        $('load').textContent='準備ができませんでした。再読み込みしてください。';
        throw err;
      }
      loading=false;$('load').hidden=true;start();
    }
    fit();paint();
  }
  function resize(){
    if(!g)return;
    if(!loading){fit();paint();}
    clearTimeout(fitTimer);
    fitTimer=setTimeout(()=>{if(loading)resize();else if(width!==dims())apply();},190);
  }
  // 画面内の操作。検証パネルがなくても相手と文は自由に変更できる。
  function switchMode(){
    edit(()=>{g.sel=g.sel?null:[];g.ids=[];g.to=null;s.focus=g.sel?'who':'fx';s.multi=false;});
  }
  function unselect(){
    edit(()=>{g.sel=null;g.ids=[];g.to=null;s.focus='fx';s.inspect=false;});
  }
  function undo(){
    if(disabled()||!edits.length)return;
    const {focus,...a}=edits.pop();Object.assign(g,a);s.focus=focus;
    close();hideResult();render();
  }
  function clear(){
    edit(()=>{g.fx=[];if(g.sel)g.sel=[];g.to=null;s.focus='fx';});
  }
  async function back(){
    if(!disabled()&&g.undo()){
      trail.pop();logs.shift();s.cast=null;
      close();hideResult();render();paint();toast('検証用に世界を一手戻しました。');
    }
  }
  const reset=()=>apply({reset:true,multi:false,target:false});
  function expand(){
    if(!disabled())toggle();
  }
  const showing=()=>s.ui!=='B'||s.open;
  pop.onclick=e=>{
    const b=e.target.closest('button');if(!b)return;
    if(b.hasAttribute('data-close'))close();
    if(b.hasAttribute('data-pick')){close();choose(b.dataset.pick);}
    if(b.hasAttribute('data-deselect'))unselect();
    if(b.dataset.log)explain(logs[+b.dataset.log]);
  };
  function inspect(){
    if(disabled())return;
    if(pre.ids.length===1&&!s.inspect)return inspection(pre.ids[0]);
    s.inspect=!s.inspect;close();render();
    if(s.inspect)toast('調べたい人や道具をさわろう。');
  }
  function record(){
    overlay(icon('scroll')+'魔法の記録',logs.slice(0,20).map((q,i)=>'<button data-log="'+i+'">'+q.phrase+icon('right')+'</button>').join('')||'<p>魔法を唱えると、ここに相手の反応が残ります。</p>');
  }
  const controls={
    marks(){s.target=!s.target;sync();},
    multi(){if(disabled())return;s.multi=!s.multi;s.inspect=false;
      if(g.sel)edit(()=>{g.sel=null;g.ids=[];s.focus='fx';});else render();
      if(s.multi)toast('相手を押して追加。もう一度で外れます。');},
    inspect,record,undo,clear,cast,book:expand,quick(){if(pre.error)expand();else cast();},
    pin(){s.pinned=!s.pinned;sync();},switch:switchMode,
    list(){choices(available(),'どれを選ぶ？');},
    write(){s.focus='fx';render();},
    to(){s.focus='to';choices(available(),'どこへ飛ばす？');},
    translate(){overlay('言葉の意味','<p>'+pre.translation+'</p><p>'+pre.ids.map(g.name).join('、')+'</p>');}
  };
  game.onclick=e=>{
    const b=e.target.closest('button');
    if(pop.contains(e.target))return;
    if(b?.dataset.w)return add(b.dataset.w);
    if(b?.dataset.line&&!disabled())return chipMenu(b);
    if(b?.dataset.remove)return edit(()=>{g.ids=g.ids.filter(id=>id!==b.dataset.remove);});
    if(b&&controls[b.id]){
      if(!casting||b.id==='record'||b.id==='marks')controls[b.id]();
      else toast('最後の言葉が届くと、次の魔法を使えます。');
    }else if(e.target.closest('#fx')&&!casting){s.focus='fx';render();}
    else if(e.target.closest('#who')&&!casting){
      if(g.sel){s.focus='who';render();}
      else controls.list();
    }
  };
  let press;
  document.addEventListener('pointerdown',e=>{
    if(!pop.hidden&&!pop.contains(e.target)){
      close();if(e.target===view)e.stopPropagation();
    }
    if(!e.target.closest('#more,#extras'))$('extras').hidden=true;
  },true);
  view.oncontextmenu=e=>e.preventDefault();
  view.onpointerdown=e=>{
    if(disabled()||e.button!==0)return;
    view.setPointerCapture(e.pointerId);
    press={t:performance.now(),x:e.clientX,y:e.clientY,id:e.pointerId};
  };
  view.onpointercancel=()=>press=null;
  view.onpointerup=e=>{
    const a=press;press=null;
    if(disabled()||!a||a.id!==e.pointerId||Math.hypot(e.clientX-a.x,e.clientY-a.y)>10)return;
    const r=view.getBoundingClientRect(),k=r.width/1600;
    const args=[((e.clientX-r.left)/k-lens.x)/lens.z,((e.clientY-r.top)/k-lens.y)/lens.z,k*lens.z,e.pointerType!=='mouse'];
    if(performance.now()-a.t>=430){
      const list=Company.candidates(...args);
      return choices(list.length?list:available(),list.length?'ここに重なる相手':'どれを選ぶ？');
    }
    const id=Company.pick(...args);
    if(id)choose(id);else unselect();
  };
  function panel(){apply({panel:!s.panel});}
  function art(){
    artOnly=!artOnly;close();render();fit();paint();
    $('art').textContent=artOnly?'UIを戻す':'絵だけを見る';
    if(artOnly)toast('絵を押すと操作を戻せます。');
  }
  view.onclick=()=>{if(artOnly)art();};
  async function full(){
    close();
    try{
      if(document.fullscreenElement)await document.exitFullscreen();
      else await $('shell').requestFullscreen();
    }catch{document.body.classList.toggle('wide');}
    if(document.fullscreenElement||document.body.classList.contains('wide'))apply({panel:false});
  }
  document.addEventListener('fullscreenchange',()=>{if(!document.fullscreenElement)apply({panel:true});resize();});
  for(const b of document.querySelectorAll('#plans button'))b.onclick=()=>apply({ui:b.dataset.ui});
  for(const k of ['room','size','level'])$(k).onchange=e=>apply({[k]:k==='size'?parseInt(e.target.value):e.target.value});
  $('panelToggle').onclick=panel;$('full').onclick=full;$('reset').onclick=reset;$('back').onclick=back;
  $('more').onclick=()=>{$('extras').hidden=!$('extras').hidden;};
  $('meter').onclick=()=>{$('fps').hidden=!$('fps').hidden;meter=[];close();};
  $('help').onclick=description;$('art').onclick=art;
  $('share').onclick=async()=>{
    close();if(casting)return toast('魔法が終わってからコピーしてください。');
    if(trail.length>120)return toast('再現用の履歴は120手までです。');
    const link=url();
    try{await navigator.clipboard.writeText(link);toast('魔法文と世界の状態をURLに写しました。');}
    catch{prompt('URLをコピー',link);}
  };
  addEventListener('keydown',e=>{
    if(e.ctrlKey||e.altKey||e.metaKey||e.target.matches('select,input'))return;
    if(e.key==='Escape'){
      if(artOnly)art();else if(!pop.hidden||!$('extras').hidden)close();else if(s.open)toggle(false);else if(s.inspect){s.inspect=false;sync();}
    }else if(e.key.toLowerCase()==='h')panel();
    else if(e.key==='Enter'&&!e.target.matches('button,a')&&pop.hidden)cast();
    else if(e.key==='Backspace'&&!disabled()){
      e.preventDefault();const k=held();if(g[k].length)edit(()=>g[k].pop());else undo();
    }
  });
  addEventListener('resize',()=>{close();resize();});
  document.addEventListener('visibilitychange',start);
  // 図版・検査用の時計。再生速度や停止位置は実体の状態を変えない。
  function freeze(t=s.t){
    paused=true;cancelAnimationFrame(frameId);s.t=t;tickCast();paint();
  }
  function resume(){paused=false;start();}
  Object.assign(lab,{apply,reset,choose,add,cast,back,freeze,resume,url,paint});
  $('binding').innerHTML=icon('trim').repeat(2);
  lab.ready=apply({},true);
  return lab;
})();
