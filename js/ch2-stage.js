/* 冬の舞台。背景は入室前に一面用意し、昼夜の調整は人物と物の層だけに行う。 */
((H,C,B) => {
  'use strict';
  if (!B?.ready) return;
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
  const family={fin:[806,631],lotta:[278,581],nils:[434,617],lamper:[119,561],handLamp:[119,437]};
  const recess={lotta:[104,549],fin:[242,597],nils:[381,591],pupilB:[502,594],pupilA:[649,572],memo5:[1256,655]};
  const supper={nils:[543,590],lotta:[697,590],fin:[862,594],pupilB:[1017,598],lcup:[346,572]};
  B.point = e => {
    if(W.place==='lounge'&&w.step==='o4')return supper[e.id];
    if(W.place==='class'&&['w3','w3b','w3c'].includes(w.step))return lesson[e.id];
    if(W.place==='class'&&w.step==='x2'&&e.id==='broom')return [55,531,1.24];
    if(W.place==='class'&&w.step==='x2'&&e.id==='pupilA'&&w.F('awake')&&!e._tw)return [876,581];
    if(W.place==='class'&&w.step==='xx'&&recess[e.id])return recess[e.id];
    if(W.place==='court'&&w.step==='j4')return near[e.id];
    if(W.place==='court'&&e.id==='hidekids')return [554,562];
    if(W.place==='court'&&e.id==='axel'&&w.step==='xx'&&!w.F('q_hide'))return [1118,585];
    if(W.place==='west'&&w.step==='j2'&&w.F('passed1')&&w.F('passed2'))return family[e.id];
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
    if(e.winterPose==='listen' && a.id==='nils' && sleeve){
      const s=sleeve;
      s.clearRect(-180,-410,360,450);
      const pts=a.art.draw(s,'nils',1.9+.25*Math.sin(t*1.7),'listen',{indoor:!B.cloaked()}).pts;
      A.cord(s,e.id,pts);
      const {x,y}=pts.wrist;
      const fade=s.createRadialGradient(x,y,8,x,y,57);
      fade.addColorStop(0,'#000e');fade.addColorStop(1,'#0000');
      s.save();s.globalCompositeOperation='destination-out';s.fillStyle=fade;
      s.globalAlpha=H.opts.calm?1:H.ease(H.clamp((t-e.winterStart)*H.speed*1.8,0,1));
      s.fillRect(x-58,y-58,116,116);s.restore();
      c.drawImage(s.canvas,-180,-410,360,450);
      if(pose)pose.eyes=pts.eyes;
      return pts.hand;
    }
    if(a.draw){a.draw(c,e,t);return null;}
    let action=e.winterPose || e.temp || e.mood || 'idle';
    if (a.art===WinterCreatures) {
      if (e.gone || e.down || e.calmed) action='finish';
      else if(e.s?.ice || e.s?.sleep) action=e.s.ice?'ice':'sleep';
      else if(e.hit || e.hurtT>t) action='hit';
      else if(!e.winterPose) action=e._tw || e.cast?'attack':e.kind==='yubikiriL'?'left':'idle';
    } else if (!e.winterPose && a.id==='pupilB' && w.step==='x2') action=w.F('awake')||w.F('white_pupilB')?'blank':'sleep';
    if(!a.actions.includes(action)) action='idle';
    const sec=e.winterStart!=null?Math.min(5.9,(t-e.winterStart)*H.speed):t;
    const doorReach=e.doorReach?H.ease(H.clamp(((A.dusk?.u??1)-.58)*3,0,1)):0;
    const sitting=a.id==='kagebito'&&w.step==='j7b'&&e.x<=1190;
    if(sitting){c.save();c.translate(-7,0);c.scale(1,.81);c.transform(1,0,-.12,1,0,0);}
    const pts=a.art.draw(c,a.id,sec,action,{indoor:!B.cloaked(),ice:e.s?.ice,left:a.id==='katappo'&&e.no===2,
      doorReach,gear:W.place!=='lounge'||w.step!=='o4'})?.pts;
    if(sitting)c.restore();
    if(a.trio&&pts&&!W.fighting)A.cord(c,e.id,pts);
    if(pose&&pts) pose.eyes=pts.eyes;
    return pts?.tip || pts?.hand || null;
  };
  // 大鏡の反射は台詞を読んでいる間も残す。反転・銀色化した人物を人数が変わった時だけ合成。
  let reflection,staffStart;
  function reflect(three,trace) {
    if(reflection?.three===three&&reflection.trace===trace)return reflection.img;
    const img=P.canvas(376,558), c=img.getContext('2d');
    c.scale(2,2);c.translate(94,305);
    c.fillStyle='rgba(16,19,54,.47)';c.fillRect(-94,-305,188,279);
    const stand=(id,x,y,k)=>P.at(c,x,y,k,0,()=>WinterCreatures.draw(c,id,1,'idle'));
    stand('mirrorLotta',-58,-52,.58);
    stand('mirrorFin',0,-36,.62);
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
    reflection={three,trace,img};return img;
  }
  B.mirror = (c,e,t) => {
    if(e.kind==='greatmirror' && (w.F('f_kagami')||w.step==='j6b') &&
        !e.s.dim && !e.s.hid && !e.s.dawn && !w.F('dawn') && cueGround!=='dawn'){
      c.save();c.clip(ObjectArt.tower.GLASS.greatmirror);
      c.drawImage(reflect(!!w.F('mirror3'),H.sp.who?.name==='nils'),-94,-305,188,279);
      if(e.s.ripple && w.F('mirror3'))P.glow(c,54,-158,112,'#c0edff',.36);
      c.restore();
    }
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
  const variant = id => cueGround ||
    (id==='lounge' && (w.step==='o4'||C.places.lounge.ents.some(e=>e[1]==='lampRound'&&C.when(w,e[4].if)))?(C.night(w)?'signal':'signalDay'):
     id==='landing' && C.done(w,'q4')?'dawn':C.view(w,id));
  // 塔や家などの差分はコードで描く。上限三面の範囲で、暗転中に次の絵を用意。
  const nextPlates={tw4:{dark:['lit']},landing:{idle:['dawn']},home:{evening:['morning']},
    tw5:{idle:['storm','road'],storm:['road']},tw7:{night:['mirror','dawn'],mirror:['dawn']}};
  B.prepare = async id => {
    A.clearRoom();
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
      if(view?.startsWith('signal')||shown.id==='west')c.drawImage(shown.plate,0,0);
      else grounds.draw(c,shown.id,t,view,{snow:false,plate:shown.plate});
      A.under(c,t,view);
    }
    return true;
  };
  B.foreground = (c,t) => {
    if(W.place==='tw3' && !W.fighting)
      for(const e of W.ents)if(e.d.bell && !e.gone && !e.s.hid)water(c,e);
    if(B.cloaked() && !H.opts.calm && !['x1b','x2','xx'].includes(w.step)) NorthPaint.flakes(c,t,view==='night'||view==='lit'||view==='festival');
    A.over(c,t,view);
    if(curtain) curtain(c,t);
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
    const near=id==='wintercart',q=C.places.west.ents.find(e=>e[1]===id),prev=get(id);
    const e=prev||W.add(H.thing(q[0],id,q[2],q[3],q[4]));
    if(!near)se('bell3');
    await G.move(e,near?712:640,near?431:356,1220,5);
    await G.move(e,-242,335,940,4);
    if(!prev)W.drop(id);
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
      const e=W.add(H.thing('lostreel','flyingThread',443,514,{temp:1,noPick:1}));
      se('whoosh');
      curtain=c=>{
        c.save();c.strokeStyle='#ffe09a';c.lineWidth=2.5;
        c.beginPath();c.moveTo(443,514);c.quadraticCurveTo(745,527,e.x,e.y-28);c.stroke();c.restore();
      };
      try {await G.move(e,1570,72,1650,92,0);}
      finally {W.drop(e.id); curtain=null;}
    },
    white:()=>B.season(),
    winterdorm:()=>U.fade(0,950,'#fffcf2'),
    firstTag:()=>{H.illustrations.lineFrame=g=>A.cut(g,'firstTag',1);},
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
      await Promise.all(list.map((k,i)=>G.move(get(k),537+i*14,603,580+i*55,54)));
    },
    thanks26:()=>pulse('vialrow','down'),
    towermap:()=>B.atlas('tower','visited'),

    bells4:async()=>{for(let i=1;i<=4;i++){se('bell'+i);await pulse('bell'+i,'ring',420);}},
    lotta_fifth:async()=>{se('bell5'); glow('bell5'); await pose('lotta','sing',1550);},
    village_lit:async()=>{await spread(C.HOMES);await light('tw4','lit');await vignette('meal',1890);},
    staff_real:async()=>{staffStart=G.t;await focus('oldmirror');staffStart=0;},
    field_gold:()=>{staffStart=null;return light('landing','dawn');},
    halfpaper:()=>focus('halfpaper'),
    blizzard:async()=>{await light('tw5','storm');await vignette('blizzard',1900);},
    cart:()=>pass('wintercart'), sleigh:()=>pass('sledge'),
    low:()=>vignette('low',1950),
    family:async()=>{
      const father=get('einar'), mother=get('greta');
      if(father&&mother){
        father.x=1370;father.y=428;mother.x=1531;
        await Promise.all([G.move(father,1160,578,1170,93),G.move(mother,948,627,1500,8,1),pose('greta','greet',2070)]);
      }
    },
    maren_run:async()=>{
      const e=get('maren');if(!e)return;
      await Promise.all([G.move(e,567,632,1450,5,1),pose('maren','run',2450),pose('nils','beam',2110)]);
    },
    room6:async()=>{se('open');await U.fade(1,650);},
    sleeve:()=>{
      const e=get('nils');if(!e)return;
      const canvas=document.createElement('canvas');
      canvas.width=720;canvas.height=900;
      sleeve=canvas.getContext('2d');sleeve.setTransform(2,0,0,2,360,820);
      e.winterPose='listen';e.winterStart=G.t;
    },
    sleeveEnd:()=>{
      const e=get('nils');if(e){delete e.winterPose;delete e.winterStart;}
      sleeve=null;
    },
    nils_tag:()=>pose('nils','name',2110),
    mirror3:async()=>{se('light');await Promise.all([pulse('greatmirror','ripple',1450),pose('nils','beam',1500)]);},
    soup:()=>{A.handed=true;return Promise.all([pose('pupilB','fade',2010),vignette('soup',2060,true)]);},
    tune:async()=>{
      if(w.step==='o4')A.served=true;
      await Promise.all([vignette('tune',2140),pose('lotta','sing',1850),(async()=>{
        for(const i of [1,2,3,4]){se('bell'+i);await wait(438);}
      })()]);
    },
    letters:()=>vignette('letters',2200), mark:()=>vignette('mark',1420),
    chest:()=>Promise.all([vignette('chest',1900),pose('fin','listen',2240)]),
    wick:()=>Promise.all([vignette('wick',2100),pose('fin','listen',2420)]),
    clasp:()=>vignette('clasp',2020),
    shadow:async()=>{
      if(W.place==='lounge')return vignette('panes',1550);
      const e=get('kagebito');if(!e)return;
      e.x=507;
      const lights=C.lamps.map(k=>get(k).s);
      A.shadow=e;
      for(const s of lights)s.light=1;
      try {await G.move(e,1409,599,2390,0);}
      finally {A.shadow=null;for(const s of lights)s.light=0;}
    },
    shift:async()=>{
      const e=get('kagebito'),chair=get('watchChair');
      if(!e||!chair)return;
      chair.x=1466;await G.move(chair,1190,626,780,10);
      e.flip=false;await Promise.all([G.move(e,1139,628,960,0),pose('kagebito','listen',1900)]);
    },
    sunrise:async()=>{
      await light('tw7','dawn');await wait(1190);
    },
    sea:()=>vignette('sea',1980),
    writeArm:()=>Promise.all([vignette('writeArm',2060,true),pose('pupilB','ink',2090),
      G.move(get('fin'),958,587,860,4,true)]),
    awake:async()=>{
      B.set('awake');
      await Promise.all([vignette('awake',2290,true),G.move(get('pupilA'),876,581,710,2,true).then(()=>{
        const e=get('pupilB');if(e&&!H.opts.calm)G.poke(e,.015,5);
      })]);
    },
    tag_white:()=>B.bleach(),
    seat:async()=>{
      const e=get('nils');
      if(e)await G.move(e,1158,608,1200,4);
      A.seated=true;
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
    H.audio.stop();await vignette('bleach',2720,true);B.sync();
  };
  // FLOW-007。窓は同じ原点で描き、章題へはどこからでも進める。
  B.season = async () => {
    const cv=H.el('canvas','turn-season'); cv.width=1600; cv.height=900;
    cv.tabIndex=0; cv.ariaLabel='季節の移りかわり。押すと章題へ';
    const c=cv.getContext('2d'), rate=H.speed*(H.opts.fast?2.2:1);
    H.$('#app').append(cv);cv.focus();
    let end=0, bell=false, skip=false;
    cv.onclick=()=>skip=true;
    cv.onkeydown=e=>{if(['Enter',' ','Escape'].includes(e.key))skip=true;};
    const title=(t,y,n=58)=>{
      c.font='bold '+n+'px serif';c.fillStyle='#372846'; c.textAlign='center'; c.fillText(t,800,y);
    };
    const court=grounds.bake('court','original');
    H.audio.play('school');
    const start=performance.now();
    await new Promise(resolve=>{
      function frame(time) {
        const s=(time-start)*rate/1000;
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
            title(s<9?'ニルーーース！！ おはよーーー！！':'ニルーース！ さむーーい！！',743,46);
            c.restore();
          }else {c.fillStyle='rgba(255,252,242,'+H.clamp((s-15)/3,0,1)+')';c.fillRect(0,0,1600,900);}
        }
        requestAnimationFrame(frame);
      }
      requestAnimationFrame(frame);
    });
    await U.fade(1,0,'#fffcf2');cv.remove();
    // 次の台詞は白地で。@cue winterdorm で初めて談話室を見せる。
  };
})(window.HV,window.Ch2,HV.winter);
