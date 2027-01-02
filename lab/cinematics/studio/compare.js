/* 通常・ショート共通。同じ描画完了通知で右の絵も更新し、別の再生時計を持たない。 */
Studio.comparison = hooks => {
  'use strict';
  const {read, resize}=hooks;
  const $ = id => document.getElementById(id);
  const frame = $('frame'), panel = document.createElement('div');
  panel.id = 'pair';
  frame.before(panel);
  panel.innerHTML = `
    <div id="original"><div class="pairName">本編現行版 <output id="pairTime"></output></div></div>
    <div id="firstView" hidden><div class="pairName" id="firstName"></div>
      <div class="pairCanvas"><canvas id="firstCanvas" width="1600" height="900"></canvas></div>
    </div>
    <div id="alternate" hidden><div class="pairName" id="pairName"></div>
      <div class="pairCanvas"><canvas id="proof" width="1600" height="900"></canvas></div>
    </div>`;
  $('original').append(frame);
  const bar = document.createElement('div');
  bar.id = 'pairTools';
  bar.hidden = true;
  bar.innerHTML = `
    <select id="variant" aria-label="比較する絵"></select>
    <button id="pin" type="button">このコマを固定</button>
    <button id="pickImage" type="button">参考画像を選ぶ</button>
    <input id="reference" type="file" accept="image/png,image/jpeg,image/webp" hidden>
    <button type="button" id="forget" hidden>画像を外す</button>
    <span id="pairNote" role="status"></span>`;
  panel.after(bar);
  const toggle = document.createElement('button');
  toggle.id = 'compare';
  toggle.textContent = '作画比較';
  toggle.title = '作画案・参考画像と並べる';
  toggle.setAttribute('aria-pressed','false');
  toggle.disabled = true;
  document.querySelector('.scale').append(toggle);

  const proof = $('proof'), pick = $('variant'), input = $('reference');
  const g = proof.getContext('2d');
  let id, held, image, lastStill, generation = 0;
  const opened = () => !bar.hidden;
  const triple = () => opened() && (pick.value==='triple'||pick.value==='sheet');
  let initial=new URLSearchParams(location.search).get('compare')==='3';
  function syncMenu(prefer){
    const drafts = Studio.drafts[id];
    pick.replaceChildren();
    if(drafts?.triple)pick.add(new Option('3列で比較','triple'));
    if(drafts?.improved)pick.add(new Option(drafts.current||'改善版','improved'));
    if(drafts?.first)pick.add(new Option(drafts.previous||'初稿','first'));
    if(image){
      pick.add(new Option('参考画像','image'));
      // 横長のポーズを縦に並べた見本は、必要な段だけ大きく映せる。
      const rows=2*image.height/image.width;
      if(drafts?.steps&&rows===3)pick.add(new Option('見本と比較（自動）','sheet'));
      if(rows===2||rows===3){
        for(let i=1;i<=rows;i++)pick.add(new Option('参考画像・'+i+'段目','row'+i));
      }
    }
    if(held)pick.add(new Option('固定したコマ','held'));
    if([...pick.options].some(o=>o.value===prefer))pick.value=prefer;
    $('forget').hidden=!image;
  }
  function forget(){
    generation++;
    image=null;
    input.value='';
  }
  function stamp(s){
    return s.time.toFixed(3)+' 秒  /  '+Math.round(s.time*s.fps)+' f';
  }
  function pin(s){
    const canvas=document.createElement('canvas');
    canvas.width=s.source.width; canvas.height=s.source.height;
    canvas.getContext('2d').drawImage(s.source,0,0);
    held={canvas,label:stamp(s)};
  }
  function show(){
    const s=read(opened());
    if(toggle.disabled===Boolean(s))toggle.disabled=!s;
    if(!s)return;
    if(id!==s.id){
      forget();held=lastStill=null;id=s.id;
      syncMenu();
    }
    if(initial){
      initial=false;
      if(pick.value==='triple')return toggle.click();
    }
    const title=opened()?'比較を閉じる':Studio.drafts[id]?.triple?'3列で比較':Studio.drafts[id]?.improved?'改善版と比較':'作画比較';
    if(toggle.textContent!==title)toggle.textContent=title;
    if(!opened())return;
    if(!pick.value){pin(s);syncMenu('held');}
    const draft=Studio.drafts[id];
    const sheet=pick.value==='sheet';
    const three=triple();
    panel.classList.toggle('triple',three);
    $('firstView').hidden=!three;
    const key=three?'improved':pick.value, label=three?(draft.current||'改善版'):pick.selectedOptions[0].text;
    const row=key.startsWith('row')?Number(key.slice(3)):0;
    const still=(row||key==='image')?image:key==='held'?held.canvas:null;
    $('pairTime').textContent=stamp(s);
    proof.style.transform=s.transform||'';
    if(still&&lastStill?.canvas===still&&lastStill.key===key)return;
    lastStill=still?{canvas:still,key}:null;
    $('pairName').textContent=label+(key==='held'?'　'+held.label:still?'':'　'+stamp(s));
    const note=sheet?'中央の見本は動きに合わせて切り替わります。':still?'右は静止画です。':three&&s.mode==='play'?'中央と右は作画の試写です。':s.mode==='play'?'右は舞台の作画のみです。':'同じ時刻を表示しています。';
    if($('pairNote').textContent!==note)$('pairNote').textContent=note;
    if(three){
      const center=$('firstCanvas');
      center.style.transform=proof.style.transform;
      if(sheet){
        const time=s.options.calm?s.duration:s.time*(s.options.fast?2.2:1);
        const row=1+draft.steps.filter(t=>time>=t).length;
        $('firstName').textContent='作画見本　'+row+' / 3';
        render(center.getContext('2d'),s,'image','見本',image,row);
      }else{
        const label=draft.previous||'初稿';
        $('firstName').textContent=label+'　'+stamp(s);
        render(center.getContext('2d'),s,'first',label);
      }
    }
    render(g,s,key,label,still,row);
  }
  function render(g,s,key,label,still,row){
    const {width:w,height:h}=proof;
    g.clearRect(0,0,w,h);
    g.save();
    try{
      const {source,time,duration,fps,mode,options}=s;
      const base=still||source, sh=row?base.width/2:base.height;
      const k=Math.min(w/base.width,h/sh), width=base.width*k, height=sh*k;
      g.drawImage(base,0,row?(row-1)*sh:0,base.width,sh,(w-width)/2,(h-height)/2,width,height);
      if(!still){
        // 現行版を下敷きにする。全面を描き直す場合は案の側で消去できる。
        Studio.drafts[id][key](g,{id,time,duration,fps,frame:Math.round(time*fps),mode,
          drawActor:s.drawActor,options:{...options},width:w,height:h});
      }
    }catch(e){
      lastStill=null;
      $('pairNote').textContent=label+'を描けません。'+e.message;
    }finally{g.restore();}
  }
  function close(){
    if(!opened())return;
    bar.hidden=$('alternate').hidden=true;
    lastStill=null;
    panel.classList.remove('paired','triple');
    $('firstView').hidden=true;
    toggle.setAttribute('aria-pressed','false');
    resize();show();
  }
  toggle.onclick=()=>{
    if(opened())return close();
    if(!read(false))return;
    syncMenu(pick.value);
    panel.classList.add('paired');
    bar.hidden=$('alternate').hidden=false;
    toggle.setAttribute('aria-pressed','true');
    resize();show();
  };
  pick.onchange=show;
  $('pin').onclick=()=>{
    const s=read(true);
    if(s){pin(s);syncMenu('held');show();}
  };
  $('pickImage').onclick=()=>input.click();
  input.onchange=async()=>{
    const file=input.files[0];
    if(!file)return;
    const ticket=++generation;
    const img=new Image(), url=URL.createObjectURL(file);
    try{
      if(!['image/png','image/jpeg','image/webp'].includes(file.type))throw Error();
      img.src=url;await img.decode();
      if(ticket!==generation)return;
      image=img;syncMenu(Studio.drafts[id]?.steps&&2*img.height===3*img.width?'sheet':'image');show();
    }catch{
      if(ticket===generation)$('pairNote').textContent='PNG・JPEG・WebPの画像を選んでください。';
    }finally{URL.revokeObjectURL(url);input.value='';}
  };
  $('forget').onclick=()=>{forget();syncMenu();show();};
  return {show,close,triple};
};
