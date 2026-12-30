/* 冬の画室。原画と実寸配置だけを試写する。ハッシュは原画への直通リンク。 */
(() => {
  'use strict';
  if(new URLSearchParams(location.search).has('art'))return;
  const groups={
    grounds:['背景',WinterGrounds,'M3 4h18v16H3ZM3 16l5-6 5 6 3-3 5 5 M17 8a1.5 1.5 0 1 1-3 0 1.5 1.5 0 1 1 3 0'],
    people:['人物',WinterPeople,'M4 21c0-11 16-11 16 0ZM16 7a4 4 0 1 1-8 0 4 4 0 1 1 8 0'],
    creatures:['魔物・動物',WinterCreatures,'M5 15Q2 21 9 20L12 19 15 20Q22 21 19 15Q12 5 5 15ZM3 7q-3 1 0 5 4 0 0-5M8 3q-3 1 0 5 4 0 0-5M16 3q3 1 0 5-4 0 0-5M21 7q3 1 0 5-4 0 0-5'],
    maps:['地図',WinterMaps,'M2 5l7-3 6 3 7-3v17l-7 3-6-3-7 3ZM9 2v17M15 5v17'],
    icons:['アイコン',WinterIcons,'M7 5H17L22 11 12 22 2 11ZM2 11h20M12 22L8 11 12 5 16 11Z']
  };
  const $=s=>document.querySelector(s), el=name=>document.createElement(name);
  const icon=d=>`<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${d}"/></svg>`;
  const set=(b,on)=>b.setAttribute('aria-pressed',String(on));
  const button=(label,click,on)=>{
    const b=el('button');b.textContent=label;b.onclick=click;set(b,on);return b;
  };
  const art=$('#art'),c=art.getContext('2d',{alpha:false}),rail=$('#rail');
  const crew=['fin','lotta','nils'];
  const settings={party:true,snow:true,guides:false,flip:false,close:false,uniform:false,frame:true,night:false};
  const memory={},thumbs=new Map();
  let group='',item,action,t=0,playing=true,revision=0,duration=6,ready=false;
  let last=performance.now();
  const body=document.body;
  function insert(id,path,title){
    const b=$('#'+id);b.innerHTML=icon(path);
    if(title){b.title=title;b.setAttribute('aria-label',title);}
    return b;
  }
  insert('prev','M15 5L8 12 15 19').onclick=()=>step(-1);
  insert('next','M9 5L16 12 9 19').onclick=()=>step(1);
  const closeIcon='M5 5L19 19M19 5L5 19';
  function expand(on){
    body.classList.toggle('focus',on);
    insert('zoom',on?closeIcon:'M3 9V3h6M15 3h6v6M3 15v6h6M15 21h6v-6',on?'拡大を閉じる':'原画を拡大');
    window.scrollTo(0,0);
  }
  expand(false);
  $('#zoom').onclick=()=>expand(!body.classList.contains('focus'));
  function grid(on){
    body.classList.toggle('grid',on);
    insert('all',on?closeIcon:'M3 3H10V10H3ZM14 3H21V10H14ZM3 14H10V21H3ZM14 14H21V21H14Z',on?'一覧を閉じる':'一覧を広げる');
    window.scrollTo(0,0);
    if(!on&&item)reveal();
  }
  grid(false);
  $('#all').onclick=()=>grid(!body.classList.contains('grid'));
  // 描画座標は常に1600×900。探索中は各人物を足裏で立たせる。
  function party(ctx,id,seconds,first){
    const [x,y]=WinterGrounds.party[id]||[430,580];
    const dx=Math.min(125,(x-83)/2);
    const indoor=first||!item.outside;
    for(const [who,X,Y] of [['lotta',x-dx-3,y-38],['fin',x,y],['nils',x-2*dx,y+12]]){
      ctx.save();ctx.translate(X,Y);
      WinterPeople.draw(ctx,who,seconds,'idle',{indoor});ctx.restore();
    }
  }
  function lines(ctx,id){
    ctx.save();
    ctx.fillStyle='#04142bbd';
    ctx.fillRect(0,684,1600,216);ctx.fillRect(0,0,1600,55);
    ctx.strokeStyle='#ffda8b';ctx.fillStyle='#fff3bc';ctx.lineWidth=2;ctx.font='22px monospace';
    ctx.setLineDash([9,7]);ctx.strokeRect(1,55,1598,629);
    ctx.fillText('y = 684',20,722);
    for(const [x,y] of WinterGrounds.marks[id]||[]){
      ctx.beginPath();ctx.arc(x,y,10,0,2*Math.PI);ctx.stroke();ctx.fillRect(x-3,y-3,6,6);
    }
    ctx.restore();
  }
  const backdrops=new Map();
  function paper(ctx,night){
    if(!backdrops.has(night)){
      const a=HV.pen.canvas(1600,900),g=a.getContext('2d');
      const wash=g.createRadialGradient(800,356,50,800,433,950);
      wash.addColorStop(0,night?'#325073':'#f6f1d9');wash.addColorStop(1,night?'#0b162a':'#89bad4');
      g.fillStyle=wash;g.fillRect(0,0,1600,900);
      g.translate(800,450);g.strokeStyle=night?'#d3ebff42':'#295c832a';
      g.lineWidth=2;
      for(const r of [355,361,412,443,451,734]){
        g.beginPath();g.arc(0,0,r,0,2*Math.PI);g.stroke();
      }
      for(let j=0;j<36;j++){
        g.rotate(Math.PI/18);g.stroke(new Path2D('M0-393L11-379 0-365-11-379Z M0-407V-438'));
        if(j%3===0)g.stroke(new Path2D('M-67-447Q-8-564 0-726Q8-564 67-447'));
      }
      backdrops.set(night,a);
    }
    ctx.drawImage(backdrops.get(night),0,0);
  }
  function paint(ctx,kind,a,act,time,small=false){
    const {id,frame}=a, kit=groups[kind][1];
    ctx.save();ctx.lineJoin=ctx.lineCap='round';
    if(kind==='grounds'){
      kit.draw(ctx,id,time,act,settings);
      if(!small&&settings.party&&id!=='dorm')party(ctx,id,time,act==='original');
      if(!small&&settings.guides)lines(ctx,id);
    }else if(kind==='maps'){
      ctx.fillStyle='#0c1c29';ctx.fillRect(0,0,1600,900);
      ctx.translate(0,34);ctx.scale(1.6,1.6);kit.draw(ctx,id,time,act);
    }else{
      paper(ctx,small?false:settings.night);
      if(kind==='icons'){
        const side=small?760:530;
        const show=(x,y,size)=>{
          ctx.save();ctx.translate(x-size/2,y-size/2);ctx.scale(size/128,size/128);
          kit.draw(ctx,id,time,act,{frame:small||settings.frame});ctx.restore();
        };
        show(800,small?450:365,side);
        if(!small){
          ctx.font='24px monospace';ctx.textAlign='center';ctx.fillStyle=settings.night?'#edf8ff':'#183953';
          [128,64,36].forEach((size,i)=>{show(620+180*i,730,size);ctx.fillText(size+' px',620+180*i,837);});
        }
      }else{
        const zoom=!small&&kind==='people'&&settings.close&&id!=='hidekids';
        const k=zoom?1320/a.h:Math.min(1460/frame.w,(small?856:792)/(frame.h+frame.bottom));
        const top=zoom?a.h+13:frame.h;
        const y=zoom?46+top*k:450+(top-frame.bottom)*k/2;
        ctx.translate(800,y);ctx.scale(!small&&settings.flip?-k:k,k);
        kit.draw(ctx,id,time,act,{indoor:!small&&settings.uniform});
      }
    }
    ctx.restore();
  }
  function preview(){
    if(!ready)return;
    paint(c,group,item,action,t);
    $('#clock').value=t.toFixed(2)+' s';$('#time').value=Math.floor(t*1000);
    art.dataset.shown=[group,item.id,action].join('/');
  }
  function playback(on){
    playing=on;last=performance.now();
    insert('play',on?'M8 5v14m8-14v14M10 5v14m4-14v14':'M6 4L20 12 6 20Z',on?'一時停止':'再生');
  }
  $('#play').onclick=()=>playback(!playing);
  $('#time').oninput=e=>{playback(false);t=e.target.value/1000;preview();};
  function tick(now){
    if(playing&&ready&&!document.hidden&&!body.classList.contains('grid')&&now-last>=31){
      t=(t+Math.min((now-last)/1000,.12))%duration;last=now;
      if(group!=='icons')preview();
    }
    requestAnimationFrame(tick);
  }
  function controls(){
    const s=$('#switches');s.replaceChildren();
    const flag=(id,name)=>{
      const b=button(name,()=>{settings[id]=!settings[id];set(b,settings[id]);preview();},settings[id]);
      b.dataset.option=id;s.append(b);
    };
    if(group==='grounds'){
      if(item.id!=='dorm')flag('party','三人を置く');
      if(item.outside&&action!=='original')flag('snow','雪');
      flag('guides','配置ガイド');
    }else if(group==='icons'){
      flag('frame','飾り枠');flag('night','暗い背景');
    }else if(group==='creatures'||group==='people'){
      if(group==='people'&&item.id!=='hidekids')flag('close','会話の距離');
      if(crew.includes(item.id))flag('uniform','制服');
      flag('flip','左右反転');flag('night','暗い背景');
    }
    for(const id of ['time','play','clock'])$('#'+id).hidden=group==='icons';
    const area=$('#actions');
    area.replaceChildren(...item.actions.map(key=>{
      const b=button(item.labels[key]||key,()=>choose(group,item,key),action===key);b.dataset.action=key;
      b.title=key;return b;
    }));
  }
  // サムネイルは一度に一枚。タブを離れた時点で未着手の分を取り消す。
  const queue=new Set();
  let pumping=false;
  async function pump(){
    if(pumping||!queue.size)return;
    pumping=true;
    const tile=queue.values().next().value;
    queue.delete(tile);
    try{
      if(tile.isConnected&&tile.dataset.done!=='1'){
        const kind=tile.dataset.group, a=groups[kind][1].list[+tile.dataset.index];
        const ctx=tile.getContext('2d');
        ctx.setTransform(tile.width/1600,0,0,tile.height/900,0,0);
        if(kind==='grounds'){
          const plate=await WinterGrounds.prepare(a.id);
          ctx.drawImage(plate,0,0);
        }else paint(ctx,kind,a,a.actions[0],1.07,true);
        tile.dataset.done='1';observer.unobserve(tile);
      }
    }finally{
      pumping=false;
      if(queue.size)setTimeout(pump,30);
    }
  }
  const observer=new IntersectionObserver(changes=>{
    for(const e of changes){
      if(e.isIntersecting)queue.add(e.target);else queue.delete(e.target);
    }
    pump();
  },{rootMargin:'100px'});
  function menu(kind){
    const [name,kit]=groups[kind];
    queue.clear();observer.disconnect();rail.replaceChildren();
    if(kind!=='maps')WinterMaps.clear();
    if(kind!=='grounds')WinterGrounds.clear();
    $('#category').textContent=name;
    $('#count').textContent=kit.list.length+' 点';
    for(const b of $('nav').children)set(b,b.dataset.group===kind);
    kit.list.forEach((a,i)=>{
      const key=kind+'/'+a.id,b=button('',()=>{grid(false);choose(kind,a);},false);
      b.dataset.id=a.id;b.title=a.name;
      const label=el('span'),id=el('small');
      label.textContent=a.name;id.textContent=a.id;label.append(id);
      if(!thumbs.has(key)){
        const tile=HV.pen.canvas(320,180);
        tile.dataset.group=kind;tile.dataset.index=i;thumbs.set(key,tile);
      }
      const tile=thumbs.get(key);b.append(tile,label);rail.append(b);
      if(!tile.dataset.done)observer.observe(tile);
    });
    rail.scrollTop=0;
  }
  function reveal(){
    if(rail.scrollHeight<=rail.clientHeight)return;
    const b=rail.querySelector('[aria-pressed=true]');
    if(!b)return;
    const rect=b.getBoundingClientRect(),host=rail.getBoundingClientRect();
    if(rect.top<host.top||rect.bottom>host.bottom)rail.scrollTop+=rect.top-host.top-host.height*.3;
  }
  async function choose(kind,a,key=a.actions[0]){
    const token=++revision;
    if(group!==kind)menu(kind);
    group=kind;item=a;action=key;memory[group]=[a.id,key];
    const {list}=groups[group][1],pos=list.indexOf(a);
    const path=[kind,a.id,key].join('/');
    if(location.hash!=='#'+path)history.replaceState(null,'','#'+path);
    for(const b of rail.children)set(b,b.dataset.id===a.id);
    reveal();
    $('#title').textContent=a.name;
    $('#spec').textContent=`${a.id} · ${a.w} × ${a.h}`;
    $('#number').textContent=`${pos+1} / ${list.length}`;
    $('#note').textContent=a.note;
    art.setAttribute('aria-label',a.name+'　'+(a.labels[key]||key));
    duration=kind==='creatures'?2.4:6;
    $('#time').max=duration*1000-1;
    controls();ready=false;
    $('#loading').hidden=false;
    if(kind==='grounds')await WinterGrounds.prepare(a.id,key);
    if(token!==revision)return;
    $('#loading').hidden=true;
    ready=true;t=playing?0:Math.min(t,duration-.001);
    preview();last=performance.now();
  }
  function step(d){
    const {list}=groups[group][1];
    choose(group,list[(list.indexOf(item)+list.length+d)%list.length]);
  }
  function navigate(kind,id,key){
    if(!Object.hasOwn(groups,kind))kind='grounds';
    const {list}=groups[kind][1],a=list.find(x=>x.id===id)||list[0];
    choose(kind,a,a.actions.includes(key)?key:a.actions[0]);
  }
  for(const [kind,[label,,path]] of Object.entries(groups)){
    const b=button(label,()=>navigate(kind,...(memory[kind]||[])),false);
    b.insertAdjacentHTML('afterbegin',icon(path));b.dataset.group=kind;$('nav').append(b);
  }
  window.addEventListener('keydown',e=>{
    if(e.key==='Escape'){grid(false);expand(false);return;}
    if(e.altKey||e.metaKey||e.ctrlKey||e.target.tagName==='INPUT'||body.classList.contains('grid'))return;
    if(e.key==='ArrowRight'||e.key==='ArrowLeft'){e.preventDefault();step(e.key==='ArrowRight'?1:-1);}
    if(e.code==='Space'&&e.target===body){e.preventDefault();playback(!playing);}
  });
  const link=()=>{grid(false);expand(false);navigate(...location.hash.slice(1).split('/'));};
  window.addEventListener('hashchange',link);
  playback(true);link();requestAnimationFrame(tick);
})();
