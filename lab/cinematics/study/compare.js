/* 手元3作品の試写。時計は制作室と同じ60分の1秒。見本の画素は作画に渡さない。 */
(() => {
  'use strict';
  const $=id=>document.getElementById(id), all=s=>document.querySelectorAll(s);
  const {clamp,draw}=HandStudy, fps=60;
  const films=[
    ['043','2-o4-hammer',[
      [.04,'手を伸ばす','指先と柄の間隔'],
      [.34,'二人で支える','手前の親指と柄を包む四指'],
      [.85,'手を離す','掌の向きを保ったまま開く']
    ]],
    ['087','2-x1b-write',[
      [.04,'ペンを構える','指の掛かりとペン先の高さ'],
      [.235,'「オー」を書く','ペン先と書きかけの線'],
      [182/276,'ペンを上げて静止','手首まで伸びる最後の払い']
    ]],
    ['090','2-x2-white',[
      [.10,'名札を支える','紙の端と指の重なり'],
      [1.9/4.2,'白紙のまま静止','両端をそっと支える手']
    ]]
  ].map(([key,id,poses])=>{
    const entry=Shorts.get(id), last=Math.round(entry.dur*fps);
    return {key,entry,last,poses:poses.map(([t,label,note])=>({frame:Math.round(t*last),label,note}))};
  });

  const source=document.body.dataset, refs=JSON.parse(source.samples||'{}');
  const old=$('old').getContext('2d'), art=$('new').getContext('2d');
  const params=new URLSearchParams(location.search);
  const sec=f=>(f/fps).toFixed(3)+' s';
  const pressed=(el,on)=>el.setAttribute('aria-pressed',String(on));
  let film, frame=0, pose=-1, playing=false, repeat=false, speed=1;
  let layout='all', focus='', zoom=1, x=0, y=0;
  function status(message,warn=false){
    $('status').textContent=message;
    $('status').classList.toggle('warn',warn);
  }

  // 採用前の欄だけが既存の舞台を所有する。持ち出し版は同じ舞台から記録した連番を使う。
  let projector, sheet, opened, pending=false, busy=false, failure='';
  const cache=new Map();
  function still(key,f){
    const src=source.frames+'/'+key+'/'+f+'.webp';
    if(!cache.has(src)){
      const image=new Image();
      image.src=src;
      cache.set(src,image);
      if(cache.size>14)cache.delete(cache.keys().next().value);
    }
    return cache.get(src);
  }
  async function original(work,f){
    if(source.frames){
      const image=still(work.key,f);
      for(let i=f+1;i<=Math.min(f+4,work.last);i++)still(work.key,i);
      if(!image.complete||!image.naturalWidth)await image.decode();
      return image;
    }
    if(!projector){
      if(location.protocol==='file:')throw Error('採用前の絵の試写には HTTP 配信または QA 版が必要です');
      const reel=document.createElement('iframe');
      reel.id='reel';reel.tabIndex=-1;reel.title='採用前の試写舞台';
      reel.setAttribute('aria-hidden','true');
      reel.src='shorts/stage.html';
      const loaded=new Promise(resolve=>{reel.onload=resolve;});
      document.body.append(reel);
      await loaded;
      projector=reel.contentWindow.Projector;
      await projector.boot();
      // 左欄は採用前の v0.8.2 の描画。比較用の独立した舞台だけ旧経路を使う。
      reel.contentWindow.HV.winter.art.hands=null;
      projector.mode='art';
      sheet=reel.contentDocument.getElementById('solo');
    }
    if(opened!==work){
      await projector.open(work.entry);
      opened=work;
    }
    // 等速・スローの送りは通常試写と同じ tick を使い、進めたコマを二度塗らない。
    const steps=f-Math.round(projector.time*fps);
    if(playing&&steps>0)await projector.tick(steps);
    else if(steps)await projector.seek(f/fps);
    return sheet;
  }
  // 早いスクラブでも舞台を並行で巻き戻さない。作品を越えた描画の持ち越しを防ぐ。
  async function refresh(){
    pending=true;
    if(busy)return;
    busy=true;
    try{
      while(pending){
        pending=false;
        const work=film, f=frame;
        let image;
        if(!failure){
          try{image=await original(work,f);}
          catch(e){failure='採用前の絵を表示できません。'+e.message;console.error(e);}
        }
        if(work!==film||(!playing&&f!==frame))continue;
        if(image)old.drawImage(image,0,0,old.canvas.width,old.canvas.height);
        draw(art,work.key,f/work.last);
        if($('follow').checked)showPose(closest(f));
        $('new').dataset.frame=f;
        $('new').dataset.work=work.key;
        status(failure||(playing?'再生中':f===work.last?'終端':'一時停止'),!!failure);
      }
    }finally{busy=false;}
  }

  function closest(f){
    const i=film.poses.findIndex((a,i,p)=>!p[i+1]||f<(a.frame+p[i+1].frame)/2);
    return i;
  }
  function showPose(i){
    if(pose===i)return;
    pose=i;
    const n=film.poses.length, url=refs[film.key];
    $('stageNo').textContent=(i+1)+' / '+n;
    $('empty').hidden=!!url;
    $('crop').hidden=!url;
    if(url){
      const img=$('model');
      if(img.getAttribute('src')!==url)img.src=url;
      img.style.height=n*100+'%';
      img.style.transform='translateY('+(-i*100/n)+'%)';
      img.alt=film.entry.name+'の見本 第'+(i+1)+'段';
    }
    all('#poses button').forEach((b,k)=>pressed(b,i===k));
  }
  function buttons(){
    $('poses').replaceChildren();
    $('marks').replaceChildren();
    film.poses.forEach(({frame:f,label,note},i)=>{
      const button=document.createElement('button'), dot=document.createElement('i');
      button.innerHTML='<canvas width="420" height="210"></canvas><div><small>0'+(i+1)+' · '+sec(f)+'</small><b>'+label+'</b><span>'+note+'</span></div>';
      draw(button.firstChild.getContext('2d'),film.key,f/film.last);
      button.onclick=()=>jump(i);
      $('poses').append(button);
      dot.style.left=f*100/film.last+'%';
      $('marks').append(dot);
    });
  }
  function select(work,f){
    pause();
    film=work;
    failure='';
    pose=-1;
    setZoom(1);
    $('scene').textContent=work.entry.scene;
    $('back').href=(source.frames?'https://shioa2006-game.github.io/FINN_THE_WORD_MAGE/lab/cinematics/':'')+'shorts.html?id='+work.entry.id;
    if(location.protocol!=='file:')history.replaceState(null,'','?id='+work.entry.id);
    all('#works button').forEach((b,i)=>pressed(b,films[i]===work));
    $('time').max=$('frame').max=work.last;
    $('end').textContent=sec(work.last);
    old.clearRect(0,0,old.canvas.width,old.canvas.height);
    buttons();
    status('採用前の絵を準備しています…');
    const initial=clamp(Math.round(Number.isFinite(f)?f:work.poses[1].frame),0,work.last);
    showPose(closest(initial));
    draw(art,work.key,initial/work.last);
    seek(initial);
  }
  films.forEach(work=>{
    const button=document.createElement('button');
    button.innerHTML='<small>'+work.key+'</small>'+work.entry.name;
    button.onclick=()=>select(work);
    $('works').append(button);
  });

  function seek(f){
    frame=clamp(Math.round(f),0,film.last);
    $('time').value=$('frame').value=frame;
    $('time').style.setProperty('--pct',frame*100/film.last+'%');
    $('now').textContent=sec(frame);
    refresh();
  }
  function stopAt(f){pause();seek(f);}
  function jump(i){
    if(film.poses[i]){
      showPose(i);
      stopAt(film.poses[i].frame);
    }
  }
  let origin, raf;
  function playLabel(){
    const b=$('play'), label=playing?'一時停止':'再生';
    Studio.icon(b,playing?'pause':'play',label+'（スペース）');
    b.lastChild.nodeValue=label;
  }
  function pause(){
    playing=false;
    cancelAnimationFrame(raf);
    playLabel();
    if(film&&!busy&&!failure)status(frame===film.last?'終端':'一時停止');
  }
  function clock(now){
    if(!playing)return;
    const next=Math.max(0,Math.floor((now-origin)*fps*speed/1000));
    if(next>=film.last){
      if(!repeat){stopAt(film.last);return;}
      origin=now;seek(0);
    }else if(next>frame)seek(next);
    raf=requestAnimationFrame(clock);
  }
  function play(){
    if(playing){pause();return;}
    if(frame===film.last)seek(0);
    playing=true;playLabel();
    // 巻き戻しで舞台を再構築している間は再生時間に含めない。
    function begin(){
      if(!playing)return;
      if(busy){raf=requestAnimationFrame(begin);return;}
      origin=performance.now()-frame*1000/(fps*speed);
      raf=requestAnimationFrame(clock);
    }
    begin();
  }
  $('play').onclick=play;
  $('start').onclick=()=>stopAt(0);
  $('prev').onclick=()=>stopAt(frame-1);
  $('next').onclick=()=>stopAt(frame+1);
  $('loop').onclick=()=>pressed($('loop'),repeat=!repeat);
  $('time').oninput=e=>stopAt(+e.target.value);
  $('frame').onchange=e=>stopAt(+e.target.value);
  $('speed').onchange=e=>{
    speed=+e.target.value;
    origin=performance.now()-frame*1000/(fps*speed);
  };
  $('follow').onchange=e=>{if(e.target.checked)showPose(closest(frame));};
  document.addEventListener('visibilitychange',()=>{if(document.hidden&&playing)pause();});

  function arrange(){
    const board=$('boards');
    board.dataset.mode=layout;
    board.classList.toggle('solo',!!focus);
    all('[data-layout]').forEach(b=>pressed(b,!focus&&b.dataset.layout===layout));
    all('article[data-id]').forEach(box=>{
      const id=box.dataset.id;
      box.hidden=focus?id!==focus:layout==='pair'?id==='old':layout==='change'&&id==='model';
      const b=box.querySelector('button');
      if(!b.dataset.desc)b.dataset.desc=b.title;
      Studio.icon(b,'full',focus?'比較に戻る':b.dataset.desc);
      pressed(b,focus===id);
    });
  }
  all('[data-layout]').forEach(b=>b.onclick=()=>{
    layout=b.dataset.layout;focus='';arrange();
  });
  all('[data-focus]').forEach(b=>b.onclick=()=>{
    focus=focus?'':b.dataset.focus;arrange();
  });
  function transform(){
    const limit=(zoom-1)/2;
    x=clamp(x,-limit,limit);y=clamp(y,-limit,limit);
    for(const el of [old.canvas,art.canvas,$('crop')])
      el.style.transform='translate('+x*100+'%,'+y*100+'%) scale('+zoom+')';
    $('boards').classList.toggle('zoomed',zoom>1);
    $('factor').textContent=Number(zoom.toFixed(2))+'×';
    $('zoom').value=zoom;
  }
  function setZoom(k,cx=0,cy=0){
    const z=clamp(k,1,5);
    x=cx-(cx-x)*z/zoom;y=cy-(cy-y)*z/zoom;
    zoom=z;transform();
  }
  $('zoom').oninput=e=>setZoom(+e.target.value);
  $('fit').onclick=()=>setZoom(1);
  all('.view').forEach(view=>{
    let drag;
    const zoomAt=(k,e)=>{
      const r=view.getBoundingClientRect();
      setZoom(k,(e.clientX-r.left)/r.width-.5,(e.clientY-r.top)/r.height-.5);
    };
    view.addEventListener('wheel',e=>{
      if(e.ctrlKey)return;
      e.preventDefault();
      zoomAt(zoom-Math.sign(e.deltaY)*.25,e);
    },{passive:false});
    view.onpointerdown=e=>{
      if(e.target.closest('#empty')||e.button!==0||!e.isPrimary)return;
      view.setPointerCapture(e.pointerId);
      drag={u:e.clientX,v:e.clientY,x,y,move:false};
    };
    view.onpointermove=e=>{
      if(!drag||!e.isPrimary)return;
      const dx=e.clientX-drag.u, dy=e.clientY-drag.v;
      if(Math.abs(dx)+Math.abs(dy)>4)drag.move=true;
      if(drag.move){
        x=drag.x+dx/view.clientWidth;y=drag.y+dy/view.clientHeight;
        transform();
      }
    };
    view.onpointerup=e=>{
      if(!drag||!e.isPrimary)return;
      if(!drag.move)zoomAt(zoom>=5?1:zoom+1,e);
      drag=null;
    };
    view.onpointercancel=()=>{drag=null;};
    view.ondblclick=()=>setZoom(1);
  });

  // 見本は別欄の img にだけ表示する。ファイル選択はページを閉じるまで有効。
  function load(files){
    let count=0;
    for(const f of files){
      if(!/^image\/(png|jpeg|webp)$/.test(f.type))continue;
      const key=/043|hammer|ハンマー/i.test(f.name)?'043':
        /087|writing|金ペン|代筆/i.test(f.name)?'087':
        /090|namecard|オーケ|白くなる/i.test(f.name)?'090':files.length===1?film.key:'';
      if(!key)continue;
      if(refs[key]?.startsWith('blob:'))URL.revokeObjectURL(refs[key]);
      refs[key]=URL.createObjectURL(f);
      count++;
    }
    const i=pose;
    pose=-1;showPose(i);
    status(count===files.length?count+' 枚の見本を読み込みました':'対応しない見本は1枚ずつ選択してください',count!==files.length);
  }
  $('model').onerror=()=>{
    $('empty').hidden=false;$('crop').hidden=true;
    status('見本の画像を確認してください',true);
  };
  $('pick').onclick=$('import').onclick=()=>{pause();$('files').click();};
  $('files').onchange=e=>{load(e.target.files);e.target.value='';};
  document.ondragover=e=>e.preventDefault();
  document.ondrop=e=>{e.preventDefault();pause();load(e.dataTransfer.files);};
  $('save').onclick=()=>{
    pause();
    const canvas=document.createElement('canvas');
    canvas.width=3072;canvas.height=1536;
    draw(canvas.getContext('2d'),film.key,frame/film.last);
    const a=document.createElement('a');
    a.download='FINN-'+film.key+'-'+String(frame).padStart(3,'0')+'.png';
    canvas.toBlob(blob=>{
      a.href=URL.createObjectURL(blob);a.click();
      setTimeout(()=>URL.revokeObjectURL(a.href),10000);
    });
  };
  document.onkeydown=e=>{
    if(e.altKey||e.ctrlKey||e.metaKey||e.target.matches('input,select'))return;
    switch(e.key){
      case ' ':play();break;
      case 'ArrowLeft':case ',':stopAt(frame-1);break;
      case 'ArrowRight':case '.':stopAt(frame+1);break;
      case 'Home':stopAt(0);break;
      case 'End':stopAt(film.last);break;
      case '1':case '2':case '3':jump(+e.key-1);break;
      case 'l':case 'L':$('loop').click();break;
      case 'Escape':focus='';arrange();setZoom(1);break;
      default:return;
    }
    e.preventDefault();
  };
  arrange();
  const id=params.get('id');
  select(films.find(w=>w.key===id||w.entry.id===id)||films[0],parseFloat(params.get('t'))*fps);
})();
