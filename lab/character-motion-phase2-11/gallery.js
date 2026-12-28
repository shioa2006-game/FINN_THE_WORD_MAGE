/* 2.10 の再生盤と出力を継承。時間、割り込み、表示条件は URL だけで再現できる。 */
window.lab=((M,S,T,A)=>{
 'use strict';
 const $=id=>document.getElementById(id),canvas=$('stage'),c=canvas.getContext('2d',{alpha:false});
 const params=new URLSearchParams(location.search),entries=Object.entries;
 const pick0=(k,choices,d)=>choices.includes(params.get(k))?params.get(k):d;
 const read=(k,d,lo,hi)=>params.has(k)&&Number.isFinite(+params.get(k))?HV.clamp(+params.get(k),lo,hi):d;
 const bool=(k,d)=>params.has(k)?params.get(k)!=='0':d;
 const rates=[.1,.25,.5,1,1.5,2,4];
 const s={mode:pick0('mode',Object.keys(S.modes),'A'),id:pick0('id',M.ids,'yorn'),
   action:params.get('action'),mood:params.get('mood')||'auto',
   bg:pick0('bg',Object.keys(S.places),'paper'),state:pick0('state',Object.keys(A.effects),'none'),
   size:+pick0('size',['100','115','130','145'],'145'),level:Math.round(read('level',2,0,3)),
   power:+pick0('power',['0.7','1','1.18'],'1'),face:bool('face',false)?1:0,lod:Math.round(read('lod',2,0,2)),
   gear:bool('gear',true),flame:bool('flame',false),guides:bool('guides',false),names:bool('names',true),captions:bool('captions',true),
   crop:pick0('crop',['full','upper','face'],'full'),zoom:read('zoom',1,.45,4),dx:read('dx',0,-6000,6000),dy:read('dy',0,-6000,6000),
   group:[...new Set((params.get('group')||'yorn,tilda,fin,cow').split(',').filter(x=>M.ids.includes(x)))].slice(0,9),
   speed:+pick0('speed',rates.map(String),'1'),loop:bool('loop',true),play:bool('play',!matchMedia('(prefers-reduced-motion: reduce)').matches),
   t:read('t',0,0,60),cut:read('cut',-1,-1,6)};
 const tabs={A:'演出劇場',solo:'個別動作',all:'十体一覧',faces:'表情',magic:'魔法反応',group:'並べて比較',field:'探索',levels:'動作量・画質'};
 const tab=()=>S.scripts[s.mode]?'A':({still:'group',gear:'group',prior:'all',quality:'levels'})[s.mode]||s.mode;
 const playable=()=>s.mode==='magic'?T.ids:s.mode==='faces'?M.ids.filter(id=>T.faces(id).length):[...T.ids,...T.prior];
 const choices=()=>['all','prior','field'].includes(s.mode)?['special','idle','talk','hit']:
   s.mode==='faces'?['idle','talk']:s.mode==='group'?['special',...M.actions[s.id]]:M.actions[s.id];
 function normalize(){
   if(!s.group.length)s.group=[s.id];
   if(s.mode==='group')s.id=s.group[0];
   if(!playable().includes(s.id))s.id=playable()[0];
   if(!choices().includes(s.action))s.action=choices()[0];
   if(!T.faces(s.id).includes(s.mood))s.mood='auto';
   if(s.mode==='field'&&!S.casts[s.bg])s.bg='court';
   if(s.mode==='magic'&&s.state==='none')s.state='float';
   if(s.mode!=='solo'||!T.book[s.id]||s.cut<0)s.cut=-1;
   if(!S.scripts[s.mode])s.captions=true;
   s.t=HV.clamp(s.t,0,S.duration(s));
 }
  const options=(dict,current)=>entries(dict).map(([v,label])=>`<option value="${v}" ${String(current)===v?'selected':''}>${label}</option>`).join('');
 const pick=(key,title,dict)=>`<label>${title}<select id="${key}">${options(dict,s[key])}</select></label>`;
 const row=(...items)=>`<div class="row">${items.join('')}</div>`;
 const button=(key,value,label,active)=>`<button data-key="${key}" data-val="${value}" class="${active?'on':''}" aria-pressed="${!!active}">${label}</button>`;
 const menu=(ids,dict)=>Object.fromEntries(ids.map(id=>[id,dict[id]]));
 const stateUrl=()=>{
   const url=new URL(location.href);url.search='';
   for(const [k,v] of entries(s))url.searchParams.set(k,k==='play'?0:typeof v==='boolean'?+v:typeof v==='number'?+v.toFixed(7):v);
   return url.href;
 };

 const rowTabs=keys=>'<div class="steps">'+keys.map(k=>button('mode',k,S.modes[k],s.mode===k)).join('')+'</div>';
 const resizeSelect=()=>row(pick('size','人物の倍率',{'100':'100%','115':'115%','130':'130%','145':'145%'}));
 function panel(){
   $('tabs').innerHTML=entries(tabs).map(([key,str])=>button('mode',key,str,tab()===key)).join('');
   const story=S.scripts[s.mode],mode=s.mode;
   const solo=mode==='solo',individual=['solo','still','gear','levels','quality'].includes(mode);
   const person=pick('id','人物・魔物',Object.fromEntries(playable().map(x=>[x,M.name(x)])));
   const action=pick('action','動作',Object.fromEntries(choices().map(k=>[k,T.label(s.id,k)])));
   const mood=T.faces(s.id).length?pick('mood','表情',menu(['auto',...T.faces(s.id)],M.moods)):'';
   const direction=pick('face','向き',{0:'基本',1:s.id==='brun'?'視線を右へ':'反対'});
   const marks=story?.marks||[];
   let html='';
   if(story){
     html='<h3>第一章の五つの場面</h3><div class="list">'+entries(S.scripts).map(([k,q])=>
       button('mode',k,'<i>'+k+'</i>'+q.title+'<span>'+q.seconds+' 秒</span>',mode===k)).join('')+'</div>';
     html+='<p>'+S.places[story.place]+'　'+story.tag+'</p><div class="steps">'+marks.map(([a,n])=>button('seek',a,n,false)).join('')+'</div>';
     html+=resizeSelect()+'<div class="checks"><label><input id="captions" type="checkbox">台詞</label></div>';
   }else{
     if(tab()==='group')html+=rowTabs(['group','still','gear']);
     else if(tab()==='levels')html+=rowTabs(['levels','quality']);
     else if(tab()==='all')html+=rowTabs(['all','prior']);
     else html+='<h3>'+S.modes[mode]+'</h3>';
     if(individual){
       html+=row(person,action)+row(mood,direction);
       if(solo){
         html+=row(pick('crop','構図',{full:'全身',upper:'上半身',face:'顔'}),pick('state','重ねる魔法',A.effects));
         if(T.book[s.id])html+='<button class="mark" id="break">'+(s.cut>=0?'中断を解除':'今の姿勢から中断・復帰')+'</button>';
         if(s.cut>=0)html+='<p>'+s.cut.toFixed(2)+' 秒で演技を中断し、1.2 秒かけて復帰します。</p>';
         if(T.book[s.id])html+='<div class="steps">'+button('best',s.id,'見せ場')+button('mode','faces','表情一覧')+button('mode','magic','魔法反応')+'</div>';
       }
     }else if(mode==='group'){
       html+='<div class="group">'+[...T.ids,...T.prior].map(x=>'<label><input type="checkbox" data-person="'+x+'" '+(s.group.includes(x)?'checked':'')+'>'+M.name(x)+'</label>').join('')+'</div>';
       html+=row(action,mood)+'<p>選んだ順に最大9体。先頭の動作に未対応の人は待機します。</p>';
     }else if(mode==='magic'){
       html+=row(person,pick('state','魔法',menu(Object.keys(A.effects).slice(1),A.effects)))+'<p>中央の相手を替えると、返事と身振りも変わります。</p>';
     }else if(mode==='faces')html+=row(person,action)+'<p>動作を「話す」にすると同じ瞬間の口元を比べられます。</p>';
     else if(mode==='field')html+=row(action)+resizeSelect();
     else html+=row(action)+'<p>画面の人物を押すと個別の動作を開きます。</p>';
     html+=row(pick('bg','背景',mode==='field'?menu(Object.keys(S.casts),S.places):S.places));
   }
   $('panel').innerHTML=html;
   $('levels').innerHTML=S.levels.map((v,i)=>button('level',i,'<b>'+i+'</b>'+v,s.level===i)).join('');
   $('levels').hidden=mode==='levels';
   $('power').innerHTML=options({'0.7':'やわらかく',1:'標準','1.18':'力強く'},s.power);
   $('lod').innerHTML=[2,1,0].map(i=>'<option value="'+i+'" '+(s.lod===i?'selected':'')+'>'+S.quality[i]+'</option>').join('');
   $('speed').innerHTML=rates.map(n=>'<option value="'+n+'" '+(s.speed===n?'selected':'')+'>'+n+' 倍</option>').join('');
   $('time').max=$('seconds').max=S.duration(s);
   $('dots').innerHTML=marks.map(([at])=>'<i style="left:'+100*at/story.seconds+'%"></i>').join('');
   for(const x of ['loop','names','gear','guides','flame','captions'])if($(x))$(x).checked=s[x];
   $('firebox').hidden=!!story||mode==='magic';
   $('legend').hidden=!s.guides;
   $('title').textContent=story?.title||(individual?M.name(s.id)+'　／　'+T.label(s.id,s.action):mode==='magic'?M.name(s.id)+'　／　'+A.effects[s.state]:S.modes[mode]);
   sync();
 }
 let models=[],start=performance.now(),last=start,frames=0,cost=0,ms=0,raf=0,drag,busy=false;
 function sync(){
   const script=S.scripts[s.mode],reading=$('reading');
   let words='';
   if(s.captions&&script){
     const [,who,line]=script.lines.findLast(row=>row[0]<=s.t);
     if(line)words=(who?M.name(who)+'　':'')+line;
   }else if(s.mode==='magic')words=M.name(s.id)+'　'+A.result(s.id,s.state).line;
   if(reading.textContent!==words){reading.textContent=words;reading.hidden=!words;}
   $('zoom').value=s.zoom;$('zoomLabel').textContent=Math.round(s.zoom*100)+'%';
   $('play').textContent=s.play?'❚❚ 停止':'▶ 再生';
   $('time').value=s.t;
   if(document.activeElement!==$('seconds'))$('seconds').value=s.t.toFixed(2);
   $('time').style.setProperty('--played',s.t*100/S.duration(s)+'%');
   $('when').textContent=s.t.toFixed(2)+' / '+S.duration(s).toFixed(2)+' s';
 }
 function paint(){
   const before=performance.now();
   c.setTransform(canvas.width/1600,0,0,canvas.height/900,0,0);
   models=S.render(c,s);
   if(s.guides)$('legend').textContent='緑は接地、金は接点。破線は静止時の目安。　'+models.map(({o})=>M.name(o.id)+'・'+T.label(o.id,o.action)+' '+Math.round(100*o.u)+'%').join('　');
   ms=performance.now()-before;return models;
 }
 function tick(now){
   if(!s.play||busy||document.hidden)return;
   s.t+=Math.max(0,now-last)/1000*s.speed;last=now;
   if(s.t>=S.duration(s)){
     if(s.loop)s.t%=S.duration(s);
     else{s.t=S.duration(s);s.play=false;}
   }
   paint();sync();frames++;cost+=ms;
   if(!s.play||now-start>=650){
     $('fps').textContent=(s.play?Math.round(1000*frames/(now-start))+' fps · ':'')+(cost/frames).toFixed(1)+' ms';
     frames=0;cost=0;start=now;
   }
   if(s.play)raf=requestAnimationFrame(tick);
 }
 function refresh(full=false){
   if(busy)return;
   cancelAnimationFrame(raf);paint();if(full)panel();else sync();
   start=last=performance.now();cost=frames=0;
   if(s.play)raf=requestAnimationFrame(tick);
   else $('fps').textContent=ms.toFixed(1)+' ms';
 }
 async function show(patch={}){
   if(busy)return;
   busy=true;cancelAnimationFrame(raf);Object.assign(s,patch);normalize();
   $('loading').hidden=false;document.querySelector('main').inert=true;
   try{
     await S.prepare(s);
     busy=false;refresh(true);
     $('loading').hidden=true;
   }catch(error){$('loading').textContent='準備できませんでした。'+error.message;throw error;}
   finally{busy=false;document.querySelector('main').inert=false;}
 }
 const seek=t=>{s.t=HV.clamp(t,0,S.duration(s));s.play=false;refresh();};
 function toggle(){if(!s.play&&s.t>=S.duration(s))s.t=0;s.play=!s.play;refresh();}
 function home(){s.zoom=1;s.dx=s.dy=0;}
 function change(k,v){
   if(k==='seek')return seek(+v);
   if(k==='best')return show({mode:'solo',id:v,t:T.book[v]?.at??3,action:T.signature(v),play:false,cut:-1,mood:'auto',state:'none',crop:'full',zoom:1,dx:0,dy:0});
   if(k==='mode'){
     if(v===s.mode)return;
     home();s.t=0;s.state=v==='magic'?'float':'none';s.mood='auto';s.crop='full';s.face=0;s.cut=-1;
     s.action=['all','prior','field','group'].includes(v)?'special':'idle';
   }
   s[k]=typeof s[k]==='number'?+v:v;
   if(['id','action','crop'].includes(k)){
     home();if(k!=='crop'){s.cut=-1;s.t=s.play?0:2.6;}
     if(k==='id'){s.action='idle';s.mood='auto';}
   }
   show();
 }
 function resize(){
   const d=Math.min(2,devicePixelRatio),w=Math.min(2560,Math.max(640,Math.round(canvas.clientWidth*d)));
   if(canvas.width!==w){canvas.width=w;canvas.height=Math.round(w*9/16);refresh();}
 }
  const downloads={png:1,strip:8};
 function save(n){
   const el=document.createElement('canvas'),g=el.getContext('2d');
   const w=n===1?2560:800,h=w*9/16;
   el.width=n===1?w:w*2;el.height=n===1?h:(h+44)*4;
   for(let i=0;i<n;i++){
     const t=n===1?s.t:S.duration(s)*i/(n-1);
     g.save();g.translate(i%2*w,Math.floor(i/2)*(h+44));
     if(n>1){g.fillStyle='#172b42';g.fillRect(0,h,w,44);Plays.type(g,t.toFixed(2)+' s',17,h+20,20,'#fff2c7');}
     g.scale(w/1600,h/900);g.beginPath();g.rect(0,0,1600,900);g.clip();S.render(g,{...s,t});g.restore();
   }
   el.toBlob(blob=>{
     const a=document.createElement('a');a.href=URL.createObjectURL(blob);
     a.download=`Beyond9-${s.mode}-${s.id}-${n===1?s.t.toFixed(2):'8frames'}.png`;
     a.click();setTimeout(()=>URL.revokeObjectURL(a.href),20000);
   });
 }

 function wide(){ $('exit').hidden=!document.body.classList.toggle('wide');resize(); }
 document.addEventListener('click',async e=>{
   const b=e.target.closest('button');if(!b||busy)return;
   if(b.dataset.key)return change(b.dataset.key,b.dataset.val);
   switch(b.id){
     case 'prev':seek(s.t-1/60);break;
     case 'next':seek(s.t+1/60);break;
     case 'play':toggle();break;
     case 'reset':seek(0);break;
     case 'home':home();refresh();break;
     case 'wide':case 'exit':wide();break;
     case 'break':show(s.cut>=0?{cut:-1,t:0}:{cut:Math.min(6,s.t),play:true});break;
     case 'link':{
       const url=stateUrl();history.replaceState(null,'',url);
       try{await navigator.clipboard.writeText(url);$('msg').textContent='コピーしました';setTimeout(()=>$('msg').textContent='',2400);}
       catch{prompt('共有するURL',url);}break;
     }
     default:if(downloads[b.id])save(downloads[b.id]);
   }
 });
 document.addEventListener('change',e=>{
   const el=e.target,key=el.id;
   if(el.dataset.person){
     const id=el.dataset.person;
     if(el.checked&&s.group.length<9)s.group.push(id);
     else if(!el.checked&&s.group.length>1)s.group=s.group.filter(k=>k!==id);
     show();
   }else if(el.type==='checkbox')change(key,el.checked);
   else if(el.tagName==='SELECT')change(key,el.value);
 });
 $('time').oninput=e=>seek(+e.target.value);
 $('seconds').onchange=e=>{e.target.blur();seek(+e.target.value);};
 $('zoom').oninput=e=>{s.zoom=+e.target.value;refresh();};
 document.addEventListener('keydown',e=>{
   if(busy||e.ctrlKey||e.altKey||e.metaKey)return;
   if(e.key==='Escape'&&document.body.classList.contains('wide'))return wide();
   if(e.key==='Enter'&&e.target===$('seconds'))return e.target.blur();
   if(/SELECT|INPUT/.test(e.target.tagName))return;
   if(e.code==='Space'){e.preventDefault();toggle();}
   else if(['ArrowLeft','ArrowRight'].includes(e.code)){e.preventDefault();seek(s.t+(e.code==='ArrowLeft'?-1:1)/60);}
 });
 canvas.onpointerdown=e=>{canvas.setPointerCapture(e.pointerId);drag=[e.clientX,e.clientY,s.dx,s.dy];};
 canvas.onpointermove=e=>{
   if(!drag||Math.hypot(e.clientX-drag[0],e.clientY-drag[1])<4)return;
   s.dx=HV.clamp(drag[2]+(e.clientX-drag[0])*1600/canvas.clientWidth,-6000,6000);
   s.dy=HV.clamp(drag[3]+(e.clientY-drag[1])*900/canvas.clientHeight,-6000,6000);
   refresh();
 };
 canvas.onpointerup=e=>{
   if(drag&&Math.hypot(e.clientX-drag[0],e.clientY-drag[1])<4&&['all','prior'].includes(s.mode)){
     const x=(e.offsetX*1600/canvas.clientWidth-800-s.dx)/s.zoom+800,y=(e.offsetY*900/canvas.clientHeight-450-s.dy)/s.zoom+450;
     const cols=s.mode==='all'?5:3,list=s.mode==='all'?T.ids:T.prior;
     const who=list[Math.floor((x-10)*cols/1580)+cols*Math.floor((y-17)*list.length/cols/860)];
     if(who)change('best',who);
   }
   drag=null;
 };
 canvas.onlostpointercapture=()=>drag=null;
 canvas.onwheel=e=>{
   e.preventDefault();
   const z=HV.clamp(s.zoom*Math.exp(-e.deltaY*.001),.45,4);
   s.dx+=(1-z/s.zoom)*(e.offsetX*1600/canvas.clientWidth-800-s.dx);
   s.dy+=(1-z/s.zoom)*(e.offsetY*900/canvas.clientHeight-450-s.dy);
   s.zoom=z;refresh();
 };
 new ResizeObserver(resize).observe(canvas);
 document.addEventListener('visibilitychange',()=>refresh());
 const ready=show();
 return {s,paint,refresh,show,ready,stateUrl,seek,save,get models(){return models;},get cost(){return ms;},get busy(){return busy;}};
})(Motion,Stage,Troupe,Acting);
