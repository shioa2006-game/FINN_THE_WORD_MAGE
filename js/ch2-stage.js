/* 冬の舞台。背景は入室前に一面用意し、昼夜の調整は人物と物の層だけに行う。 */
((H,C,B) => {
  'use strict';
  if (!B?.ready || !B.art) return;
  const W=H.world, G=H.stage, U=H.ui, P=H.pen, w=B.world();
  const A=B.art;
  const outdoors = new Set(['west','court','town','hill','forest','gorge','lake','village']);
  B.cloaked = () => outdoors.has(W.place);
  const grounds = WinterGrounds, roles = new Map();
  for(const art of [WinterPeople,WinterCreatures]) for(const a of art.list)
    roles.set(a.id,{...a,art,trio:['fin','lotta','nils'].includes(a.id)});
  // 接地点の補正。物語の座標や移動したあとの位置は変えない。
  const lesson={fin:[324,550],lotta:[553,551],nils:[135,568]};
  const near={fin:[421,604],lotta:[151,562],nils:[282,606]};
  const waiting={fin:[509,643],lotta:[245,609],nils:[375,622]};
  const family={fin:[552,650],lotta:[207,599],nils:[974,643]};
  const recess={lotta:[104,549],fin:[242,597],nils:[381,591],pupilB:[502,594],pupilA:[649,572],memo5:[1256,655]};
  const supper={nils:[543,590],lotta:[697,590],fin:[862,594],pupilB:[1017,598],lcup:[346,572]};
  const byWindow={pupilB:[602,563],lotta:[882,569],fin:[1052,592],nils:[1215,564],lcup:[736,624],memo2:[772,659]};
  // 横長では操作列の下まで遠景を下ろす。近い側の雪原で奥行きを吸収する。
  A.roadDrop=()=>H.clamp(G.view.oy-38,0,104);
  B.point = e => {
    if(W.place==='hill'&&e.id==='korobi'&&!W.fighting)return B.depart?.(e);
    const spot=A.stagePoint?.(e);
    if(spot)return spot;
    // 銀の輪郭と薔薇窓の縁を離し、返却する本と鎖付きの本を重ねない。
    if(W.place==='library'){
      if(e.id==='libra')return [1096,457,.397];
      if(e.id==='pale2')return [1247,635,1.23];
      if(e.id==='pale3')return [1420,621,1.23];
      if(e.id==='pale1')return [883,621,1.23];
    }
    if(W.place==='lounge'&&w.step==='o4')return supper[e.id];
    if(W.place==='lounge'&&!W.fighting&&w.g('marketLamp')){
      if(e.id==='lcup'&&G.view.oy>85&&/^w5/.test(w.step))return [736,608];
      return byWindow[e.id];
    }
    if(W.place==='class'&&['w3','w3b','w3c'].includes(w.step))return lesson[e.id];
    if(W.place==='class'&&w.step==='x2'&&e.id==='broom')return [55,531,1.24];
    if(W.place==='class'&&w.step==='x2'&&e.id==='pupilA'&&w.F('awake')&&!e._tw)return [876,581];
    if(W.place==='class'&&w.step==='xx'&&recess[e.id])return recess[e.id];
    if(W.place==='court'&&w.step==='j4')return near[e.id];
    if(W.place==='court'&&e.id==='hidekids')return [554,562];
    if(W.place==='court'&&/^hk[1-7]$/.test(e.id))return B.seekSpot?.(e);
    if(W.place==='court'&&e.id==='axel'&&w.step==='xx'&&!w.F('q_hide'))return [1118,585];
    if(W.place==='west'){
      const drop=A.roadDrop();
      if(e.id==='wintercart'||e.id==='sledge')return [e.x,e.y+drop,1-drop*.0016];
      if(e.id==='arrow4')return [e.x,e.y+drop*.53];
      if(e.id==='arrow1')return [e.x,e.y+drop*.28];
      const here=waiting[e.id],there=family[e.id];
      if(!here||!there)return;
      if(w.step==='j2'&&w.F('passed1')&&w.F('passed2'))return there;
      // 上映できない時は、後続のそりが着く間に出迎えの場所へ走る。
      if(A.approach?.sledge){
        const f=H.ease(H.clamp((A.approach.sledge()-.18)/.78,0,1));
        return [H.lerp(here[0],there[0],f),H.lerp(here[1],there[1],f)-Math.abs(Math.sin(f*19))*12];
      }
      return here;
    }
    if(W.place==='tw7'&&e.id==='lampwindow'&&w.g('towerLamp'))return [1218,414,1.34];
    if(W.place==='tw7'&&w.step==='j7b')return {fin:[695,624],lotta:[445,627],nils:[896,617]}[e.id];
    if(W.place==='tw1'&&e.id==='lostsock'&&H.sp.to?.name==='pupilB'&&H.sp.who?.id==='lostsock')
      return [e.d.x+14+7*Math.sin(G.t*6),e.d.y-6];
  };
  B.actor = e => {
    if(A.dusk&&e.id==='towerdoor')return A.dusk;
    const id = e.kind==='hidekids' ? (/^hk[1-6]$/.test(e.id)?'hide'+e.id.slice(2):'hide5') :
      e.kind==='kitten' ? 'kitten'+(e.d?.look||1) : e.d?.art || e.kind;
    return A.props.get(id)||roles.get(id);
  };
  // 署名の空欄でだけ、ニルスを一枚に描いてから手首の周囲を透かす。
  // 背景や、隣の生徒の絵を削らない。手首はその瞬間の姿勢から取る。
  let sleeve;
  B.draw = (c,e,a,t,pose) => {
    if(e.winterPose==='waveWindow'&&!e.portrait)return A.waveLotta(c,e,t,pose);
    if(!e.portrait&&!W.fighting&&A.perform?.(c,e,a,t,pose))return null;
    if(e.winterPose==='listen' && a.id==='nils' && sleeve){
      const s=sleeve;
      s.clearRect(-180,-410,360,450);
      const pts=a.art.draw(s,'nils',1.9+.25*Math.sin(t*1.7),'listen',{indoor:!B.cloaked()}).pts;
      A.cord(s,e.id,pts);
      const {x,y}=pts.wrist;
      const fade=s.createRadialGradient(x,y,7,x,y,26);
      fade.addColorStop(0,'#000e');fade.addColorStop(1,'#0000');
      s.save();s.globalCompositeOperation='destination-out';s.fillStyle=fade;
      s.globalAlpha=H.opts.calm?1:H.ease(H.clamp((t-e.winterStart)*H.speed*1.8,0,1));
      // 袖の端を中心に細長く抜き、抱えている本の背表紙を残す。
      s.beginPath();s.ellipse(x,y,15,26,-.28,0,Math.PI*2);s.clip();
      s.fillRect(x-26,y-26,52,52);s.restore();
      c.drawImage(s.canvas,-180,-410,360,450);
      if(pose)pose.eyes=pts.eyes;
      return pts.hand;
    }
    if(a.draw){a.draw(c,e,t);return null;}
    let action=e.winterPose || e.temp || e.mood || 'idle';
    const hurry=!e.portrait&&W.place==='west'&&a.id==='nils'&&A.approach?.sledge?.();
    if(hurry>.18&&hurry<.96)action='walk';
    if (a.art===WinterCreatures) {
      if (e.gone || e.down || e.calmed) action='finish';
      else if(e.s?.ice || e.s?.sleep) action=e.s.ice?'ice':'sleep';
      else if(e.hit || e.hurtT>t) action='hit';
      else if(!e.winterPose) action=e._tw || e.cast?'attack':e.kind==='yubikiriL'?'left':'idle';
    } else if (!e.winterPose && a.id==='pupilB' && w.step==='x2') action=w.F('awake')||w.F('white_pupilB')?'blank':'sleep';
    if(!a.actions.includes(action)) action='idle';
    const sec=action==='walk'&&hurry?(hurry-.18)*4:e.winterStart!=null?Math.min(5.9,(t-e.winterStart)*H.speed):t;
    const doorReach=e.doorReach?H.ease(H.clamp(((A.dusk?.u??1)-.58)*3,0,1)):0;
    if(a.id==='kagebito'&&!e.portrait&&w.step==='j7'&&action==='idle')action='lamp';
    const pts=a.art.draw(c,a.id,sec,action,{indoor:!B.cloaked(),ice:e.s?.ice,left:a.id==='katappo'&&e.no===2,
      doorReach,gear:W.place!=='lounge'||w.step!=='o4'})?.pts;
    if(a.trio&&pts&&!W.fighting)A.cord(c,e.id,pts);
    if(pose&&pts) pose.eyes=pts.eyes;
    return pts?.tip || pts?.hand || null;
  };
  // 本人と鏡像は同じ手の軌道。銀幕の側だけ一拍遅らせ、戦後は人数・表情の変化点で描き直す。
  const smiles=new WeakMap();
  const beforeDuel=()=>w.step==='j6'&&!w.F('f_kagami');
  const motionAt=t=>H.opts.calm?.44:((t+2.8)%2.8)/2.8;
  const wand=id=>id==='lotta'?'raise':'cast';
  const laugh={from:'laugh',to:'laugh',weight:1};
  B.mirrorPose=(e,o,t)=>{
    if(e.id==='nils'||e.id==='fin'||e.id==='lotta'){
      if(beforeDuel()&&e.id!=='nils'){
        o.action=wand(e.id);o.t=motionAt(t)*6;o.face=1;
      }else if(w.step==='j6b'&&w.F('mirror3')&&t>=(smiles.get(w.g('greatmirror'))??0)){
        o.expression=laugh;o.mood='laugh';
      }
    }
  };
  let reflection,staffStart;
  function reflect(three,trace,smiling,beat) {
    if(reflection?.three===three&&reflection.trace===trace&&reflection.smiling===smiling&&reflection.beat===beat)return reflection.img;
    const img=reflection?.img||P.canvas(376,558), c=img.getContext('2d');
    c.setTransform(2,0,0,2,188,610);c.clearRect(-94,-305,188,279);
    c.fillStyle='rgba(16,19,54,.47)';c.fillRect(-94,-305,188,279);
    const stand=(id,x,y,k)=>P.at(c,x,y,k,0,()=>{
      const wave=beat!=null,phase=wave?motionAt(beat/15):.43;
      const pose=WinterCreatures.draw(c,id,1,wave?'attack':'idle',{phase,smiling});
      if(wave&&pose?.pts?.tip){
        const p=pose.pts.tip;
        P.glow(c,p.x,p.y,35,'#87e3ff',.88);P.star(c,p.x,p.y,11,'#fffbd0');
      }
    });
    stand('mirrorLotta',beat==null?-58:-36,-52,.58);
    stand('mirrorFin',beat==null?0:43,-44,.62);
    if(three){
      P.glow(c,57,-162,76,'#83e6ff',.6);
      stand('mirrorNils',57,-48,.63);
    }else if(trace){
      // 名札をかざした時だけ留め金から輪郭を返す。顔がはっきりするのは詠唱のあと。
      const shade=P.canvas(img.width,img.height),s=shade.getContext('2d');
      s.setTransform(2,0,0,2,188,610);
      P.at(s,57,-48,.63,0,()=>WinterCreatures.draw(s,'mirrorNils',1,'idle'));
      s.globalCompositeOperation='source-in';
      s.fillStyle='#a5f3ff';s.fillRect(-94,-305,188,305);
      const edge=P.canvas(img.width,img.height),d=edge.getContext('2d');
      for(const [x,y] of [[-4,0],[4,0],[0,-4],[0,4]])d.drawImage(shade,x,y);
      d.globalCompositeOperation='destination-out';d.globalAlpha=.76;d.drawImage(shade,0,0);
      s.fillStyle='#22365d';s.fillRect(-94,-305,188,305);
      c.drawImage(shade,-94,-305,188,279);
      c.drawImage(edge,-94,-305,188,279);
      P.p(c,'M0-49Q27-73 46-60',null,'#94ecff',2.2);
      P.glow(c,0,-49,43,'#9bf8ff',.91);
    }
    P.p(c,'M-90 -80L44 -305H70L-90 -42Z M-24 -26L94 -225V-211L-15 -26Z','#e5fbff19');
    reflection={three,trace,img,smiling,beat};return img;
  }
  B.mirror = (c,e,t) => {
    if(e.kind==='greatmirror' && (beforeDuel()||w.F('f_kagami')||w.step==='j6b') &&
        !e.s.dim && !e.s.hid && !e.s.dawn && !w.F('dawn') && cueGround!=='dawn'){
      c.save();c.clip(ObjectArt.tower.GLASS.greatmirror);
      const beat=beforeDuel()?(H.opts.calm?0:Math.floor((t-.36)*15)):null;
      const smiling=w.step==='j6b'&&!!w.F('mirror3')&&t>=(smiles.get(e)??-1)+(H.opts.fast ? .15 : .33);
      c.drawImage(reflect(!!w.F('mirror3'),w.step==='j6b'&&H.sp.who?.name==='nils',smiling,beat),-94,-305,188,279);
      if(e.s.ripple && w.F('mirror3'))P.glow(c,54,-158,112,'#c0edff',.36);
      c.restore();
    }
    if(e.kind==='greatmirror')A.mirrorFrame(c,-318,-50,.96);
    if(e.kind==='oldmirror' && staffStart!=null){
      const u=H.opts.calm?1:H.ease(H.clamp((t-staffStart)*H.speed*2,0,1));
      const x=-66*u, y=-90+40*u;
      P.e(c,x,30,22,5,'rgba(39,24,54,'+(.5*u)+')');
      P.glow(c,x,y,114,'#ffd675',.5);
      P.at(c,x,y,[1.14,1.56],0,()=>{c.rotate(-Math.PI+2.36);Uniform.staffIcon(c,'kage');});
      P.star(c,x+14,y-59,5,'#fff7be',.2);
    }
  };
  function water(c,e){
    const {x,y,w:width,h}=G.box(e), level=e.s.level||0;
    const chosen=H.sp.marks?.includes(e) || H.sp.who?.id===e.id;
    if(chosen){
      const r=Math.max(51,width/2+6);
      P.rr(c,x-r,y-h-6,2*r,h+10,16,null,'#422946',7);
      P.rr(c,x-r,y-h-6,2*r,h+10,16,null,'#ffe180',4);
    }
    P.at(c,x-51,y-18,1,0,()=>{
      P.rr(c,-19,-18,38,36,10,chosen?'#ffdc78':'#16294a','#482f34',5);
      P.rr(c,-19,-18,38,36,10,null,chosen?'#fffbe2':'#f1cc87',2);
      c.font=P.font(22);c.textAlign='center';c.textBaseline='middle';
      c.fillStyle=chosen?'#291b32':'#fff5da';c.fillText('一二三四五'[e.d.bell-1],0,0);
    });
    P.at(c,x,y+20,1,0,()=>{
      P.rr(c,-47,-16,94,32,12,'#172844f5','#edce8a',2);
      if(e.s.ice)P.p(c,'M-31 -11V11M-40 -5L-22 5M-40 5L-22 -5',null,'#deffff',3);
      else P.p(c,'M-31 -11Q-46 9 -31 10Q-16 9 -31 -11Z',level?'#78e7ff':null,'#dfffff',2);
      for(let i=0;i<3;i++)P.rr(c,-16+19*i,-8,15,16,3,i<level?'#6bebff':'#11213b',i<level?'#efffff':'#7b90a6',1.8);
    });
  }
  let view,shown,pending,cueGround,curtain;
  const variant = id => cueGround || (id==='landing' && C.done(w,'q4')?'dawn':C.view(w,id));
  // 塔や家などの差分はコードで描く。上限三面の範囲で、暗転中に次の絵を用意。
  const nextPlates={tw4:{dark:['lit']},landing:{idle:['dawn']},home:{evening:['morning']},
    tw5:{idle:['storm','road'],storm:['road']},tw7:{night:['mirror','dawn'],mirror:['dawn']}};
  B.prepare = async id => {
    A.clearRoom();A.resetActing?.();
    cueGround=null; B.clock=0; pending=null; staffStart=null; sleeve=null; A.seated=false;
    const style=variant(id);
    shown=id.startsWith('ruin')?null:{id,style,plate:await A.plate(id,style)};
    A.dusk=null;
    if(id==='court'&&w.step==='o1c'&&!w.F('in_o1c'))A.dusk=await A.twilight();
    for(const next of nextPlates[id]?.[style]||[])await A.plate(id,next);
    view=style;
  };
  B.background = (c,t,dt) => {
    B.tick?.(dt);
    if(!W.place) return true;
    if(W.place.startsWith('ruin')) return false;
    // 同じ場所の絵替わりでは復号中も直前の一枚を描く。遅れて届いた古い絵には戻らない。
    const id=W.place, style=variant(id);
    if(shown?.id===id && shown.style===style) pending=null;
    else if(pending?.id!==id || pending.style!==style) {
      const request=pending={id,style};
      A.plate(id,style).then(plate=>{
        if(request!==pending)return;
        pending=null;
        if(W.place===id && variant(id)===style)shown={id,style,plate};
      });
    }
    if(shown){
      view=shown.style;
      if(shown.id==='west'){
        const d=A.roadDrop();
        c.drawImage(shown.plate,0,0,1600,300,0,d,1600,300);
        c.drawImage(shown.plate,0,300,1600,315,0,300+d,1600,315-d);
        c.drawImage(shown.plate,0,615,1600,285,0,615,1600,285);
      }
      else grounds.draw(c,shown.id,t,view,{snow:false,plate:shown.plate});
      A.under(c,t,view);
    }
    return true;
  };
  B.foreground = (c,t) => {
    if(W.place==='tw3' && !W.fighting)
      for(const e of W.ents)if(e.d.bell && !e.gone && !e.s.hid)water(c,e);
    if(B.cloaked() && !H.opts.calm && !['x1b','x2','xx'].includes(w.step)&&!(W.place==='west'&&w.step==='x1')) NorthPaint.flakes(c,t,view==='night'||view==='lit'||view==='festival');
    A.over(c,t,view);
    H.winterMagic?.foreground?.(c,t);
    if(!W.fighting)B.details?.(c,t);
    if(curtain) curtain(c,t);
    A.lanternFrame?.(c,t);
  };
  B.music = id => {
    const p=C.places[id];
    if(p?.tower) return id==='tw7'?'lampwindow':'tower'+Math.floor(p.tower);
    if(id==='town' && C.view(w,id)==='festival') return 'market';
    return ['court','class','hall','library','greenhouse','lake'].includes(id)?'winter':p?.bgm;
  };
  const wait=H.wait, se=k=>H.audio.se(k), get=W.get;
  const pose=async (id,action,ms=1050) => {
    const e=get(id); if(!e)return;
    e.winterPose=action; e.winterStart=G.t;
    await wait(ms); delete e.winterStart; delete e.winterPose;
  };
  const glow=(id,kind='victory')=>{const e=get(id); if(e)H.magic.accent(kind,G.body(e));};
  const pulse=async(id,k,ms=650)=>{
    const e=get(id); if(!e)return;
    const old=e.s[k]; e.s[k]=1; await wait(ms);
    if(old===undefined)delete e.s[k]; else e.s[k]=old;
  };
  const focus=async (id,ms=920,zoom=1.45)=>{
    const e=get(id); if(!e)return;
    const b=G.body(e);
    if(!H.opts.calm)G.look(b.cx,b.cy-385,zoom); glow(id); await wait(ms); G.look();
  };
  const light=async (id,style) => { await A.plate(id,style); cueGround=style; G.flash=.43; await wait(750); cueGround=null; };
  const spread=async (ids,sound='light') => {for(const id of ids){glow(id);se(sound);await wait(145);}};
  async function pass(id){
    // 上映不能時の二台。先に着いた赤いそりも、台本が両方の印を立てるまで待つ。
    A.approach ||= {};
    A.approach[id]=A.beat(2370);
    se(id==='sledge'?'bell3':'slide');
    await wait(2530);
  }
  async function vignette(id,ms,hold=false){
    // 待機と同じ実時間を使う。低いフレームレートでも「消え切る前に終わる」を避ける。
    const then=performance.now(), duration=ms/H.speed*(H.opts.fast?.45:1);
    curtain=g=>A.cut(g,id,H.clamp((performance.now()-then)/duration,0,1));
    try{await wait(ms);}finally{curtain=null;}
    if(hold)H.illustrations.lineFrame=g=>A.cut(g,id,1);
  }
  const cues={
    reel_fly:async()=>{
      // かごの中身は舞台の個体にならない。帳面を開いた本人の手元を出発点にする。
      const fin=get('fin'), start=performance.now(), ms=1730;
      const duration=ms/H.speed*(H.opts.fast ? .45 : 1);
      se('whoosh');
      curtain=c=>{
        const b=G.box(fin),tip=fin._tip&&fin._inverse?.inverse().transformPoint(fin._tip);
        const x=tip?.x??b.x+b.w*.32,y=tip?.y??b.y-b.h*.4;
        H.winterMagic.reel(c,x,y,H.clamp((performance.now()-start)/duration,0,1));
      };
      try {await wait(ms);}
      finally {curtain=null;}
    },
    white:()=>B.season(),
    winterdorm:()=>U.fade(0,950,'#fffcf2'),
    // 窓の霜。何で消しても同じ寄りで、雪景色のあとに字だけが残る。室内の窓は消えたままにせず、溶けた姿へそろえる。
    frost:async()=>{
      await A.yard();
      const e=get('frostpane');
      if(e){e.s.ice=0;e.s.hid=0;}
      se('reveal');
      await vignette('frost',2650,true);
    },
    frostLetter:()=>A.frostLetter(),
    snowthrow:async()=>{
      try{await A.snowThrow(draw=>{curtain=draw;});}
      finally{curtain=null;}
    },
    mortenIn:async()=>{
      // 外にいるあいだに窓の霜はまた降りる。次に談話室へ戻ると、もとの霜の窓。
      delete H.S.ents.lounge?.frostpane;
      const here=w.F('snow_morten');
      if(!here){B.set('snow_morten');se('bell2');B.sync();}
      const e=get('morten');
      if(!e)return;
      if(!here)e.x=1670;
      await G.move(e,1432,566,here?900:1150,0,1);
    },
    firstTag:()=>{H.illustrations.lineFrame=g=>A.cut(g,'firstTag',1);},
    finTag:()=>{se('page');return Promise.all([vignette('finTag',2050,true),pose('fin','think',2050)]);},
    lottaTag:()=>{se('page');return Promise.all([vignette('lottaTag',1900,true),pose('lotta','joy',1900)]);},
    dusk:async()=>{
      A.dusk ||= await A.twilight();
      A.dusk.start=performance.now();
      const e=get('odile');
      try{
        await wait(580);
        if(e){e.winterPose='think';e.doorReach=true;}
        await Promise.all([G.move(e,962,569,780,2,true),wait(1040)]);
      }finally{A.dusk=null;}
    },
    oke_found:async()=>{
      const old=get('pupilB'), duvet=get('laundry');
      if(duvet){await pulse('laundry','up',360);duvet.gone=1;}
      const boy=old||W.add(H.thing('pupilB','pupilB',1350,432,{temp:1,mood:'sleepy'}));
      await G.move(boy,1096,584,760,84); await pose('pupilB','wake',1490);
      if(!old)W.drop('pupilB');
    },
    door_night:()=>{
      const e=get('odile');
      if(e){delete e.winterPose;delete e.doorReach;}
      return Promise.all([pulse('towerdoor','life',1450),focus('towerdoor',1400),e&&G.move(e,e.d.x,e.d.y,850,2,true)]);
    },
    shelf_color:()=>spread(C.LOST),
    basket:async()=>{
      se('item');const list=C.LOST.filter(k=>k!=='lostsock'||!w.F('sentSock'));
      if(w.F('sentSock'))await G.move(get('lostsock'),1550,-128,730,145);
      // かごはこの場面の品といっしょに退場する。柄の花だけ一段高く。
      const spoon=get('lostspoon');
      if(spoon)spoon.basket=true;
      const pack={
        lostsock:[508,606,-.41], lostglove:[546,610,-.12], lostcrown:[585,606,.11],
        lostflute:[593,598,.14], lostlens:[551,609,.37], losthammer:[651,599,.39],
        lostreel:[642,608,-.09], lostspoon:[609,578,.24]
      };
      await Promise.all(list.map((k,i)=>{
        const [x,y,tilt]=pack[k], e=get(k);
        if(e)e.tilt=tilt;
        return G.move(e,x,y,580+i*55,k==='lostspoon'?108:54);
      }));
    },
    thanks26:()=>pulse('vialrow','down'),
    towermap:()=>B.atlas('tower','visited'),

    bells4:async()=>{
      // 判定と同じ四つを左から。交換しても音階と揺れる個体を分離しない。
      const row=[1,2,3,4].map(i=>get('bell'+i)).sort((a,b)=>a.x-b.x);
      for(const [i,e] of row.entries()){
        se('bell'+(i+1));glow(e.id,'guard');
        await pulse(e.id,'ring',420);
      }
    },
    lotta_fifth:async()=>{
      se('bell5');glow('bell5');
      await Promise.all([pose('lotta','sing',1550),pulse('bell5','ring',550)]);
    },
    village_lit:async()=>{await spread(C.HOMES);await light('tw4','lit');await vignette('meal',1890);},
    staff_real:async()=>{staffStart=G.t;await focus('oldmirror');staffStart=0;},
    field_gold:()=>{staffStart=null;return light('landing','dawn');},
    halfpaper:()=>focus('halfpaper'),
    blizzard:async()=>{await light('tw5','storm');await vignette('blizzard',1900);},
    cart:()=>pass('wintercart'), sleigh:()=>pass('sledge'),
    family:()=>A.welcome(pose),
    maren_run:()=>A.meet(pose),
    room6:async()=>{se('open');await U.fade(1,650);},
    sleeve:()=>{
      const e=get('nils');if(!e)return;
      const canvas=document.createElement('canvas');
      canvas.width=720;canvas.height=900;
      sleeve=canvas.getContext('2d');sleeve.setTransform(2,0,0,2,360,820);
      e.winterPose='listen';e.winterStart=G.t;
      A.blank();
    },
    sleeveEnd:()=>{
      const e=get('nils');if(e){delete e.winterPose;delete e.winterStart;}
      sleeve=null;
      if(w.step==='j4')A.footsteps=A.beat(620);
    },
    nils_tag:async()=>{
      // 舞台の動作は従来の長さ。最後の払いから札をとじるまでは次の一行にも同じ時計を渡す。
      const cut=A.hands?.cuts.sign;
      if(!cut)return pose('nils','name',2110);
      const clock=A.beat(cut.ms), show=g=>A.cut(g,'sign',clock());
      curtain=show;
      try{await pose('nils','name',2110);}finally{curtain=null;}
      H.illustrations.lineFrame=show;
    },
    mirror3:async()=>{
      const mirror=get('greatmirror');
      if(mirror)smiles.set(mirror,G.t+(H.opts.fast?.18:.42)/H.speed);
      se('light');await pulse('greatmirror','ripple',1410);
    },
    soup:()=>{A.handed=true;return Promise.all([pose('pupilB','fade',2010),vignette('soup',2060,true)]);},
    tune:async()=>{
      await Promise.all([vignette('tune',2140),pose('lotta','sing',1850),(async()=>{
        for(const i of [1,2,3,4]){se('bell'+i);await wait(438);}
      })()]);
    },
    letters:()=>vignette('letters',2200), dutySheet:()=>vignette('dutySheet',2100),
    chest:()=>Promise.all([vignette('chest',1900),pose('fin','listen',2240)]),
    wick:()=>Promise.all([vignette('wick',2100),pose('fin','listen',2420)]),
    clasp:()=>vignette('clasp',2020),
    solsticeDusk:()=>A.lanternCue('solsticeDusk'),
    waitingWindow:()=>A.lanternCue('waitingWindow'),
    towerWindow:()=>A.lanternCue('towerWindow'),
    waveWindow:()=>A.lanternCue('waveWindow'),
    replyUp:()=>A.lanternCue('replyUp'),
    replyDown:()=>A.lanternCue('replyDown'),
    replyAgain:()=>A.lanternCue('replyAgain'),
    dormCall:()=>A.lanternCue('dormCall'),
    dormJoy:()=>A.lanternCue('dormJoy'),
    welcomeLight:()=>{
      // 「ほら、見てろよ」の後、オーケがこちらから先に上げる。
      const lamp=w.g('marketLamp');
      if(lamp)lamp.s.up=1;
      return A.lanternCue('welcomeLight');
    },
    shift:async()=>{
      const e=get('kagebito'),chair=get('watchChair');
      if(!e||!chair)return;
      A.seatMaster=A.beat(1810);
      await Promise.all([pose('lotta','carry',1780),pose('nils','reach',1820)]);
      A.settle=A.beat(990);
      await pose('kagebito','listen',1250);
    },
    sunrise:async()=>{
      await light('tw7','dawn');await wait(1190);
    },
    sea:()=>vignette('sea',1980),
    writeArm:()=>{
      // 窓辺の並びではオーケは左端。舞台上の本人の隣まで歩いてから筆を上げる。
      const x=G.box(get('pupilB')).x, ms=A.hands?.cuts.writeArm.ms??2060;
      return Promise.all([vignette('writeArm',ms,true),pose('pupilB','ink',ms),
        G.move(get('fin'),x+(x<800?138:-138),587,860,4,true)]);
    },
    awake:async()=>{
      B.set('awake');
      // まず肩に触れる場面を見せる。腕の寄りは本人が目を落とす行まで待つ。
      await G.move(get('pupilA'),876,581,710,2,true);
      const e=get('pupilB');if(e&&!H.opts.calm)G.poke(e,.015,5);
    },
    bareArm:()=>{H.illustrations.lineFrame=g=>A.cut(g,'awake',1);},
    beside:()=>A.beside(),
    finger:()=>A.finger(),
    tag_white:()=>B.bleach(),
    seat:async()=>{
      // 椅子を引く間だけ舞台の接地点を移す。世界座標は午後にもロードにも持ち越さない。
      A.walkToSeat=A.beat(1180);
      await pose('nils','walk',1180);
      A.seated=true;
      await wait(240);
    },
    curtain:async()=>{U.talkClose();H.audio.stop();await U.fade(1,1100);await U.title('第二章','名の塔　おわり');}
  };
  B.cue = async id => {U.talkClose();await cues[id]();};

  B.atlas = async (id,style) => {
    se('page');
    curtain = (c,t) => {
      c.save(); c.fillStyle='rgba(22,19,50,.5)';c.fillRect(0,0,1600,900); c.translate(300,100);
      WinterMaps.draw(c,id,t,style,{...H.winterMagic.mapState(),nameplates:true}); c.restore();
    };
    await wait(1630); curtain=null;
  };
  B.bleach = async () => {
    H.audio.stop();await vignette('bleach',A.hands?.cuts.bleach.ms??2720,true);A.principalWaiting=true;B.sync();
  };
  // FLOW-007。白い幕の内側で上映し、初雪の朝の一声だけを w1 に残す。
  // 起動条件の season 自体は、制作室や原画が取得できない場合にも使える。
  B.season = async () => {
    H.audio.stop();
    const result=await H.movie?.show('autumn');
    const calls=['ニルーーース！！ おはよーーー！！','ニルーース！ さむーーい！！'];
    const elapsed=result?.lastCutTime || 0;
    const titleSeen=elapsed>=.55+(H.opts.fast?1.5:1);
    if(result?.reason==='end'||titleSeen)await U.fade(1,0,'#fffcf2');
    else {
      // 手送りで読んだ声を、途中の故障で繰り返さない。章題の鐘は冒頭0.2秒の一打だけ。
      const start=result?.reason==='skip'||elapsed>0?18:[0,9,14][result?.read?.length||0];
      await seasonFallback(calls,start,elapsed>.2);
    }
    for(const text of calls)U.rememberLine('lotta',text,{});
  };
  async function seasonFallback(calls,offset,rang) {
    const cv=H.el('canvas','turn-season'); cv.width=1600; cv.height=900;
    cv.tabIndex=0; cv.ariaLabel='季節の移りかわり。押すと章題へ';
    const c=cv.getContext('2d'), rate=H.speed*(H.opts.fast?2.2:1);
    H.$('#app').append(cv);cv.focus();
    let end=0, bell=rang, skip=offset===18;
    cv.onclick=()=>skip=true;
    cv.onkeydown=e=>{if(['Enter',' ','Escape'].includes(e.key))skip=true;};
    const title=(t,y,n=58)=>{
      c.font='bold '+n+'px serif';c.fillStyle='#372846'; c.textAlign='center'; c.fillText(t,800,y);
    };
    const court=offset===0 && grounds.bake('court','original');
    if(court)H.audio.play('school');
    const start=performance.now();
    await new Promise(resolve=>{
      function frame(time) {
        const s=offset+Math.max(0,time-start)*rate/1000;
        if(!end&&(skip||s>=18)){
          end=time+Math.max(1000/H.speed,(skip?1100:4000)/rate);H.audio.stop();
        }
        if(end) {
          if(!bell){se('bell2');bell=true;}
          c.fillStyle='#fffcf2'; c.fillRect(0,0,1600,900);title('第二章',390,36);title('名の塔',508,92);
          if(time>=end)return resolve();
        } else if(s<4){
          c.save(); const k=H.opts.calm?1:1+s*.07;c.scale(k,k);c.drawImage(court,-240*(k-1),-185*(k-1));
          c.translate(255+Math.sin(s*2)*54,105+s*92);c.rotate(s);c.fillStyle='#c15923';
          c.beginPath();c.ellipse(0,0,10,20,0,0,Math.PI*2);c.fill();c.restore();
        } else {
          if(s>4.2)H.audio.stop();
          grounds.draw(c,'dorm',s,s<9?'autumn':s<14?'bare':'first');
          A.firstSnow(c,s);
          if(s<14){
            c.save();P.rr(c,350,678,900,92,42,'#fff1cded','#ae603c',5);
            title(calls[s<9?0:1],743,46);
            c.restore();
          }else {c.fillStyle='rgba(255,252,242,'+H.clamp((s-15)/3,0,1)+')';c.fillRect(0,0,1600,900);}
        }
        requestAnimationFrame(frame);
      }
      requestAnimationFrame(frame);
    });
    await U.fade(1,0,'#fffcf2');cv.remove();
  }
})(window.HV,window.Ch2,HV.winter);
