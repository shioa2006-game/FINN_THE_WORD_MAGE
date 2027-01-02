/* 短い演出を、本編のコードと台本のまま一つずつ映す。
 * ここには絵も台詞も持たない。作品台帳（ch01.js・ch02.js）が指す場面を試写用の記録で作り、
 * 本編の台本を流し、始まりの合図が来たところを 0 秒として止める。 */
(() => {
  'use strict';
  const stamp=Date.now().toString(36), STOP=Symbol('試写の中止'), STEP=1/60;
  const $=s=>document.querySelector(s);
  let H,C,B,U,G,W,view;
  const J=window.Projector={
    get place(){return W?.scene?.name||'';},
    ready:false, entry:null, time:0, mode:'art', options:{calm:false,fast:false,sound:false},
    lines:[], beats:[], lens:{z:1,x:0,y:0}, onpaint:null, open, seek, tick, draw, paint, still, resize, listen, boot,
    record
  };

  // ---- 本編の読み込み ----
  // 読み込む順は index.html にだけ書く。並行作業でスクリプトが増えても、ここは直さない。
  async function boot(){
    const reply=await fetch('index.html',{cache:'no-store'});
    if(!reply.ok)throw Error('本編の index.html を読めません（'+reply.status+'）');
    const page=new DOMParser().parseFromString(await reply.text(),'text/html');
    // 簡易再生は本編の配信版をキャッシュから再利用。個別試写だけは毎回最新の原画を取る。
    const quick=new URLSearchParams(location.search).has('quick');
    const fresh=src=>quick?src:src+(src.includes('?')?'&':'?')+'studio='+stamp;
    const sheets=[...page.querySelectorAll('link[rel=stylesheet]')].map(l=>fresh(l.getAttribute('href')));
    // 表紙と記録を開く main.js だけは動かさない。
    const files=[...page.querySelectorAll('script[src]')].map(s=>s.getAttribute('src')).filter(s=>!/^js\/main\.js/.test(s));
    await gather([...sheets,...files.map(fresh)]);
    await Promise.all(sheets.map(src=>new Promise((ok,ng)=>{
      const link=document.createElement('link');link.rel='stylesheet';link.href=src;
      link.onload=ok;link.onerror=()=>ng(Error(src+' を読めません'));document.head.append(link);
    })));
    const app=document.importNode(page.querySelector('#app'),true);
    app.querySelector('#prelude')?.remove();
    view=document.createElement('canvas');view.id='solo';view.width=1600;view.height=900;
    const look=document.createElement('style');
    look.textContent='html,body{overflow:hidden}#solo{position:fixed;inset:0;width:100%;height:100%;z-index:999;display:none;background:#0d1322}'+
      '.solo #solo{display:block}.solo #app{visibility:hidden}';
    document.head.append(look);document.body.append(app,view);
    await Promise.all(files.map(src=>new Promise((ok,ng)=>{
      const s=document.createElement('script');s.src=fresh(src);s.async=false;
      s.onload=ok;s.onerror=()=>ng(Error(src+' を読めません'));document.head.append(s);
    })));
    H=window.HV;U=H.ui;G=H.stage;W=H.world;C=window.Ch2;B=H.winter;
    H.noSave=true;H.title=H.begin=()=>{};
    U.init();G.init();
    hook();
    await Clock.ready();
    Clock.booting=false;
    J.ready=true;
  }

  // 手元の小さな配信サーバーは、百本あまりを一度に頼むと取りこぼす。四本ずつ先に受け取っておく。
  async function gather(list){
    const rest=list.slice();
    const worker=async()=>{
      for(let src;src=rest.shift();)for(let left=5;;left--){
        try{const r=await fetch(src);if(!r.ok)throw Error(r.status);await r.arrayBuffer();break;}
        catch(e){
          if(!left)throw Error(src.split('?')[0]+' を読めません（'+e.message+'）');
          await Clock.nap(200);
        }
      }
    };
    await Promise.all([1,2,3,4].map(worker));
  }

  // ---- 本編の呼び出し口で、始まりの合図と台詞の時刻をひろう ----
  let job=null,phase='idle',start=0,gate=null,aborting=false,shown=0,picture=null,probe=null;
  const main=()=>$('#view').getContext('2d');
  const halt=()=>{if(aborting)throw STOP;};
  const at=()=>+((Clock.now-start)/1000).toFixed(3);
  // 合図は台帳の start。line＝その台詞の直前、after＝その台詞を送った直後、cue＝台本の @cue、
  // call＝本編の関数、top＝場面の頭。
  function match(kind,name){
    if(phase!=='lead')return null;
    const want=J.entry.start[kind];
    if(want===undefined||(kind==='line'||kind==='after'?!name.includes(want):name!==want))return null;
    phase='cue';
    return new Promise(r=>{gate=r;}).then(halt);
  }
  async function mark(kind,name){halt();await match(kind,name);}
  const note=q=>{J.lines.push({t:phase==='play'?at():-1,...q});};
  function hook(){
    const line=U.line,title=U.title,fade=U.fade,modal=U.modal,wait=H.wait,move=G.move;
    U.line=async(k,m,text,o)=>{
      await mark('line',text);
      note({who:k?(o?.name||H.things[k]?.name||H.beasts[k]?.name||k):'',mood:m,text:text.replace(/[【】]/g,'')});
      const p=line(k,m,text,o);
      if(phase==='play')turnPage(o);
      const answer=await p;
      await mark('after',text);
      return answer;
    };
    U.title=async(...a)=>{halt();await mark('title',a[1]);return title(...a);};
    U.fade=async(...a)=>{halt();return fade(...a);};
    U.modal=(...a)=>{halt();return modal(...a);};
    H.wait=ms=>{halt();return wait(ms);};
    G.move=(...a)=>{halt();return move(...a);};
    const I=H.illustrations,rope=I.rope,frame=I.window;
    I.rope=async()=>{await mark('call','rope');if(phase==='play')J.beats.push({t:at(),ms:754});return rope();};
    // 全作品の金枠を本編と共用する。単独で映すときに枠の中心を画面へ合わせる。
    I.window=(g,alpha,draw)=>frame(g,alpha,()=>{if(probe)Object.assign(probe,{m:g.getTransform(),alpha});draw();});
    const se=H.audio.se,blip=H.audio.blip;
    const loud=()=>J.options.sound&&phase==='play'&&!J.silent;
    H.audio.se=n=>{if(held)held.push(()=>H.audio.se(n));else if(loud())se(n);};
    H.audio.blip=f=>{if(held)held.push(()=>H.audio.blip(f));else if(loud())blip(f);};
    H.audio.play=()=>{};
    // 長いムービーの上映は通常ムービー側で確認する。ここでは台詞だけを続ける。
    Object.assign(H.movie,{prepare(){},show:async()=>({reason:'skip'})});
    const act=H.castArt.cue;
    H.castArt.cue=(e,action,...rest)=>{
      const wait=match('call','cast:'+action);
      return wait?wait.then(()=>act(e,action,...rest)):act(e,action,...rest);
    };
    // 背景の原画は読み終えるまで待つ。実時間の早い遅いで、幕の明けるコマが変わらないようにする。
    const prepare=WinterGrounds.prepare;
    WinterGrounds.prepare=(...a)=>Clock.hold(prepare(...a));
    const A=B.art,cue=B.cue,cut=A.cut,beat=A.beat;
    B.cue=async id=>{halt();await mark('cue',id);if(phase==='play')note({cue:id});return cue(id);};
    A.cut=(g,id,t)=>{if(g===main())picture=[id,t];return cut(g,id,t);};
    A.beat=ms=>{if(phase==='play')J.beats.push({t:at(),ms});return beat(ms);};
  }
  // 読み終えた台詞を送る。作品の最後の台詞は、絵を見られるように開いたままにする。
  function turnPage(o){
    const e=J.entry,index=++shown;
    if(o?.opts){setTimeout(()=>U._pick?.(e.pick||0),900);return;}
    if(index>=(e.lines||1))return;
    const look=()=>{
      if(phase!=='play')return;
      if($('#talk p s:not(.v)')||!U._next){setTimeout(look,40);return;}
      setTimeout(()=>{if(phase==='play'&&shown===index)U._next?.();},(e.read||.7)*1000);
    };
    setTimeout(look,40);
  }

  // ---- 試写用の記録 ----
  // 第二章は、そこまでの台本の印・名札・品をなぞって「その場面に来た時」の記録を作る。
  // 台詞にない遊び手の結果（集めた札、選んだ飾りなど）だけを done に書く。
  const done={
    w3c:{lessonDone:1},w4:{found:1,okeReply:1,nilsBlank:1},o1c:{doorOpen:1},o2c:{packed:1},o3b:{voice_sent:1},
    m1:{starLit:1,pale2:1,stars:[{light:1,fly:1},{light:1,fly:1},{light:1,fly:1}]},
    q2:{copiedLight:1,catchLight:1},q4:{staff_real:1},j2:{passed1:1,passed2:1},j3:{shownMagic:1},j3b:{depart:1},
    j5b:{signed:1},j6b:{mirror3:1},j7:{staffWorn:1},y2:{leaveHome:1},x1:{lastDay:1},x1b:{wroteArm:1},x2:{awake:1,white_pupilB:1}
  };
  const mornings=['o1','m1','e1','j1','y1','x1','x1b','x2'];
  function winterRecord(e){
    const s=H.chapters.get(2).carry(H.newState()),w=B.world();
    H.chapters.select(s);H.S=s;
    const put=(k,v)=>{if(s.f[k]===undefined)s.f[k]=v??(s.f.day||1);};
    const tag=id=>{if(!s.tags.includes(id))s.tags.push(id);};
    const complete=id=>{
      for(const k in done[id])put(k,done[id][k]);
      if(id==='w4'){tag('fin');tag('lotta');}
    };
    const follow=txt=>{
      for(const line of C.flow(typeof txt==='function'?txt(w):txt||'',w)){
        const {cmd,a}=C.parse(line);
        if(cmd==='set')put(a[0]);
        if(cmd==='tag')tag(a[0]);
        if(cmd==='give'&&!s.bag.includes(a[0]))s.bag.push(a[0]);
      }
    };
    s.exp=2050;s.words=H.WORD_ORDER.filter(k=>k!=='mira');
    for(const part of C.parts()){
      if(mornings.includes(part.id))s.f.day=(s.f.day||1)+1;
      Object.assign(s,{step:part.id,phase:part.ph,place:part.at||C.scenes.find(q=>q.id===part.scene).at});
      put('in_'+part.id);
      if(part.id==='m1'&&!s.words.includes('mira'))s.words.push('mira');
      if(part.id===e.step){
        // 場面の終わりを映すときは、この場面の始まりの会話まで済ませておく。
        if(e.run.part!=='intro'){follow(part.intro);if(part.fight)put('f_'+part.fight);}
        if(e.run.part==='outro')complete(part.id);
        break;
      }
      follow(part.intro);if(part.fight)put('f_'+part.fight);
      complete(part.id);
      follow(part.outro);put('ok_'+part.id);
    }
    if(s.step!==e.step)throw Error('進行ID '+e.step+' が本編にありません');
    for(const id of e.fixture?.tags||[])tag(id);
    // 魔法をかけた直後の台本。向こうの反応は本編側で進行段階と合図から描く。
    if(['w5b','w5c','w5d'].includes(e.step))
      s.ents.lounge={marketLamp:{s:{fire:1,up:+(e.step!=='w5c')}}};
    if(e.step==='j2'&&e.id!=='2-j2-arrow'){
      s.ents.west=Object.fromEntries(C.ARROWS.map(k=>[k,{s:{light:1}}]));
      if(e.run.cue==='sleigh')put('passed1');
    }
    if((e.step==='j7'&&e.run.part==='outro')||e.step==='j7b')
      s.ents.tw7={towerLamp:{s:{fire:1,up:1}}};
    if(e.step==='x1'||e.step==='x1b')
      s.ents.lounge={marketLamp:{s:{fire:1,up:+(e.step!=='x1')}}};
    return s;
  }
  function record(e){
    let s;
    if(e.chapter===2)s=winterRecord(e);
    else{
      s=H.newState();H.chapters.select(s);
      const step=H.story.steps.find(q=>q.id===e.step);
      if(!step)throw Error('進行ID '+e.step+' が本編にありません');
      Object.assign(s,{step:e.step,phase:step.ph});
    }
    s.place=e.place;
    const f=e.fixture||{};
    for(const k of f.flags||[])s.f[k]=s.f.day||1;
    for(const k of f.without||[])delete s.f[k];
    Object.assign(s.f,f.values);Object.assign(s.side,f.side);Object.assign(s.beasts,f.beasts);
    for(const k of f.words||[])if(!s.words.includes(k))s.words.push(k);
    return s;
  }
  // 台本は本編の表から取り出す。分岐も本編の判定で決まる。
  function script(e){
    const r=e.run;
    if(r.side)return r.on===undefined?C.sides[r.side][r.part||'end']:C.sides[r.side].on[r.on].txt;
    if(r.secret)return C.secrets[r.secret].txt;
    return C.part(e.step)[r.part];
  }
  // 挿絵の合図を拾うため通常は一行ずつ渡す。長編だけは字幕の原文も同じ B.run に渡し、
  // スキップした台詞を本編と同じくログへ送り、次のショートの手前で再演しない。
  async function read(source){
    const w=B.world(),lines=C.flow(typeof source==='function'?source(w):source,w);
    for(let i=0;i<lines.length;){
      const q=C.parse(lines[i]);
      if(q.text)await mark('line',q.text);
      const end=i+1+(q.cmd==='movie'?Number(q.a[1])||0:0);
      await B.run(lines.slice(i,end));
      i=end;
    }
  }
  function action(e){
    const r=e.run,top=()=>mark('top',true);
    if(r.act)return ()=>B.act(r.act,W.get(r.who)||{id:r.who});
    if(r.call)return ()=>r.call(H,C,top,read);
    if(r.cue)return ()=>H.hold(()=>U.show(()=>B.cue(r.cue)));
    if(e.chapter===1){
      const part=H.story.steps.find(q=>q.id===e.step)[r.part];
      return ()=>H.hold(()=>U.show(async()=>{await top();await part({});}));
    }
    const text=script(e);
    if(!text)throw Error(e.id+' の台本が見つかりません');
    return ()=>H.hold(()=>U.show(()=>r.gift?gift(r.gift,text):read(text)));
  }
  async function gift(id,text){
    await mark('top',true);
    B.showGift={id,start:G.t};
    try{await read(text);}finally{B.showGift=null;}
  }

  // ---- 準備と片づけ ----
  const finishMoves=()=>{for(const e of W.ents)if(e._tw)e._tw.a=e._tw.d;};
  async function clear(){
    if(job){
      aborting=true;H.speed=40;hush(true);
      gate?.();gate=null;
      const done=await Clock.drain(6000,()=>{
        finishMoves();
        if(W.scene)G.draw(.05);
        if(U._next){U._next();U._next?.();}
        U._pick?.(0);
        return job.over;
      });
      aborting=false;
      if(!done)throw Error('演出を止められませんでした');
      job=null;
    }
    phase='idle';shown=0;gate=null;picture=null;
    for(const id of ['#toast','#log','#bubs','#top'])$(id).replaceChildren();
    for(const id of ['#top','#over','#fade'])$(id).classList.remove('on');
    H.lock=0;U.cine=0;U._next=U._pick=null;H.illustrations.lineFrame=null;
    G.flash=G.shake=G.tower7=G.win7=0;G.look();G.snap();G.t=5;G.time='day';H.fx.clear();
    W.place='';W.scene=null;W.ents=[];U.talkClose();U.closeCard();
  }
  const ticks=async(n,stop)=>{for(let i=0;i<n;i++){if(stop?.())return true;await Clock.frame();}return !!stop?.();};
  const canvases=new Map();
  const mutes=['fill','stroke','fillRect','strokeRect','clearRect','drawImage','fillText','strokeText','clip',
    'beginPath','closePath','moveTo','lineTo','arc','arcTo','ellipse','rect','bezierCurveTo','quadraticCurveTo'];
  // 途中の時刻へ急ぐ間は、見えない画面の塗りを省く。動きと時計は省かない。
  // グラデーションは作品をまたいで使い回されるため、急ぐ間も本物を作る。
  function hush(on){
    Clock.quiet=on;
    for(const cv of document.querySelectorAll('#app canvas')){
      const g=cv.getContext('2d');
      if(!g||!!canvases.get(g)===on)continue;
      for(const key of mutes)if(on)g[key]=()=>{};else delete g[key];
      for(const key of ['fillStyle','strokeStyle','lineWidth','lineCap','lineJoin','font'])
        if(on)Object.defineProperty(g,key,{value:g[key],writable:true,configurable:true});else delete g[key];
      canvases.set(g,on);
    }
  }
  // 始まりと同時に鳴る音は、開いただけでは鳴らさず、最初の一コマを送る時まで取っておく。
  let held=null;
  async function open(entry){
    J.entry=entry;held=null;
    await clear();
    // 描画の周期は前のコマとの差で進む。空の一コマで差をそろえ、何度開いても同じ絵から始める。
    Clock.rewind();await Clock.frame();Clock.rewind();
    G.t=5;births=new WeakMap();
    J.lines=[];J.beats=[];J.time=0;
    Object.assign(H.opts,{fast:0,calm:0,bgm:0});
    H.auto=true;H.autoPick=entry.pick||0;H.speed=40;U.ff=false;
    hush(true);
    H.S=record(entry);
    let ready=false,failure=null;
    Y().then(()=>{ready=true;},e=>{failure=e;});
    async function Y(){
      await H.play.enter(entry.place,{fresh:true,noTitle:true,quick:true,noStory:true});
      if(entry.chapter===2)B.sync();
      await entry.fixture?.stage?.(H,C);
    }
    await ticks(3000,()=>ready||failure);
    if(failure)throw failure;
    G.resize();U.refresh();
    phase='lead';
    job={over:false,error:null};
    const mine=job;
    action(entry)().then(()=>{mine.over=true;},e=>{mine.over=true;if(e!==STOP)mine.error=e;});
    const cued=await ticks(9000,()=>gate||mine.over);
    if(mine.error)throw mine.error;
    if(!gate)throw Error(cued?'始まりの合図「'+Object.values(entry.start)[0]+'」が台本に見つかりません':'始まりの合図まで進めません');
    // 直前までの移動・カメラ・揺れを落ち着かせてから、作品の一コマ目とする。
    finishMoves();G.snap();
    await ticks(6);finishMoves();
    for(let i=0;i<50;i++){G.t+=.05;G.draw(.05);}
    G.snap();H.fx.clear();
    for(const id of ['#toast','#log'])$(id).replaceChildren();
    H.auto=false;H.speed=1;
    H.opts.fast=+J.options.fast;H.opts.calm=+J.options.calm;
    settleStyles();
    phase='play';start=Clock.now;
    held=[];
    const go=gate;gate=null;go();
    await Clock.ready();
    hush(false);draw();
  }

  // ---- 時刻を動かす ----
  async function tick(count=1){
    const first=held;held=null;first?.forEach(f=>f());
    for(let i=0;i<count;i++){
      // 複数コマを送る遅い画面でも、塗るのは最後の一コマだけでよい。
      const last=i===count-1;
      if(Clock.quiet===last)hush(!last);
      picture=null;
      await Clock.frame();
      styles();
      if(!last)hush(true);
      J.time=at();
    }
    if(job?.error)throw job.error;
    paint();
  }
  async function seek(t){
    const aim=Math.round(Math.max(0,Math.min(J.entry.dur,t))/STEP);
    let here=Math.round(J.time/STEP);
    if(aim<here){await open(J.entry);here=0;}
    J.silent=true;
    try{if(aim>here)await tick(aim-here);}finally{J.silent=false;}
    Clock.hands();paint();
  }
  function draw(){picture=null;G.draw(0);Clock.hands();paint();}

  // 札や幕の CSS の動きも、同じ時計の位置で止める。
  let births=new WeakMap();
  const styles=()=>document.getAnimations().map(a=>{
    if(!births.has(a)){births.set(a,Clock.now);a.pause();}
    return [a,a.effect?.getComputedTiming().endTime];
  });
  function freeze(){
    for(const [a,end] of styles()){
      const u=Clock.now-births.get(a);
      a.currentTime=Number.isFinite(end)?Math.min(end,u):u;
    }
  }
  // 始まりの合図より前に動きだした幕や札は、動き終えた姿から映す。
  const settleStyles=()=>{for(const [a,end] of styles())if(Number.isFinite(end))births.set(a,Clock.now-end);};

  // ---- 挿絵だけを映す ----
  // 本編で今コマを描いた関数をもう一度呼び、枠のまわりへ寄せて描きなおす。
  const inset=()=>H.illustrations.lineFrame||(picture&&picture[1]>0&&picture[1]<.995?c=>B.art.cut(c,...picture):null);
  function frameBox(g,insert){
    probe={};
    g.save();g.setTransform(1,0,0,1,0,0);g.globalAlpha=0;insert(g);g.restore();
    const {m,alpha}=probe;probe=null;
    return m&&alpha>0?[m.e-432*m.a,m.f-212*m.a,864*m.a,424*m.a]:null;
  }
  function solo(target,lens=J.lens){
    const e=J.entry,g=target.getContext('2d'),w=target.width,h=target.height;
    g.setTransform(1,0,0,1,0,0);g.globalAlpha=1;g.globalCompositeOperation='source-over';
    g.fillStyle='#0d1322';g.fillRect(0,0,w,h);
    const look=(x,y,width,height)=>{
      const k=Math.min(w/width,h/height);
      g.setTransform(1,0,0,1,0,0);
      g.translate(w/2+lens.x*w,h/2+lens.y*h);g.scale(k*lens.z,k*lens.z);g.translate(-x-width/2,-y-height/2);
    };
    const sheet=e.canvas&&$(e.canvas), insert=e.kind!=='stage'&&inset(), box=insert&&frameBox(g,insert);
    g.save();g.lineCap=g.lineJoin='round';
    if(sheet){
      look(0,0,sheet.width,sheet.height);g.drawImage(sheet,0,0);
    }else if(box){
      look(...box);g.save();insert(g);g.restore();
    }else{
      // 舞台の芝居と、枠がまだ出ていないコマは、操作画面を除いた本編の画布から切り出す。
      const q=G.view,cv=$('#view'),s=q.S*cv.width/q.w,[x,y,fw,fh]=e.kind==='stage'&&e.focus||[0,q.oy,1600,(q.h-G.ph)/q.S];
      look(x,y,fw,fh);
      g.imageSmoothingQuality='high';
      g.drawImage(cv,0,0,cv.width,cv.height,q.ox,q.oy,cv.width/s,cv.height/s);
    }
    g.restore();
    return target;
  }
  function paint(){
    document.body.classList.toggle('solo',J.mode==='art');
    if(J.mode==='art')solo(view);else freeze();
    J.onpaint?.(J);
  }
  // 挿絵は枠まで拡大して描きなおす。本編相当は画布の画素をそのまま渡す。
  function still(width=3200){
    if(J.mode!=='art')return $('#view');
    const out=document.createElement('canvas');out.width=width;out.height=width*9/16;
    return solo(out,{z:1,x:0,y:0});
  }
  // 音は、押した操作の中で一度だけ開く。
  function listen(on){J.options.sound=on;if(on)H.audio.start();}
  let density=window.devicePixelRatio||1;
  Object.defineProperty(window,'devicePixelRatio',{get:()=>density,configurable:true});
  function resize(ratio){
    density=ratio||density;
    view.width=Math.round(innerWidth*density);view.height=Math.round(innerHeight*density);
    if(G?.view){G.resize();if(phase==='play')draw();}
  }
})();
