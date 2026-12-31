/* 冬の舞台。背景は入室前に一面用意し、昼夜の調整は人物と物の層だけに行う。 */
((H,C,B) => {
  'use strict';
  if (!B?.ready) return;
  const W=H.world, G=H.stage, U=H.ui, P=H.pen, w=B.world();
  const outdoors = new Set(['court','town','hill','forest','gorge','lake','village']);
  B.cloaked = () => outdoors.has(W.place);
  const grounds = WinterGrounds, roles = new Map();
  for(const art of [WinterPeople,WinterCreatures]) for(const a of art.list)
    roles.set(a.id,{...a,art,trio:['fin','lotta','nils'].includes(a.id)});
  // 接地点の補正。物語の座標や移動したあとの位置は変えない。
  const feet={bed:[148,618],pupilA:[684,562],hiding:[735,637],hidekids:[1158,645]};
  B.point = e => {
    if(W.place==='lounge' && e.id==='bed' && e.d.x===300 && e.d.y===600)return feet.bed;
    if(W.place!=='court')return;
    if(e.id==='pupilA' && e.d.x===1000 && e.d.y===560 && W.get('brun'))return W.get('hk3')?feet.hiding:feet.pupilA;
    if(e.id==='hidekids' && e.d.x===1120 && e.d.y===620)return feet.hidekids;
  };
  B.actor = e => {
    const id = e.kind==='hidekids' ? (/^hk[1-6]$/.test(e.id)?'hide'+e.id.slice(2):'hide5') :
      e.kind==='kitten' ? 'kitten'+(e.d?.look||1) : e.d?.art || e.kind;
    return roles.get(id);
  };
  B.draw = (c,e,a,t,pose) => {
    let action=e.winterPose || e.temp || e.mood || 'idle';
    if (a.art===WinterCreatures) {
      if (e.gone || e.down || e.calmed) action='finish';
      else if(e.s?.ice || e.s?.sleep) action=e.s.ice?'ice':'sleep';
      else if(e.hit || e.hurtT>t) action='hit';
      else if(!e.winterPose) action=e._tw || e.cast?'attack':e.kind==='yubikiriL'?'left':'idle';
    } else if (!e.winterPose && a.id==='pupilB' && w.step==='x2') action=w.F('call2')?'fade':'awake';
    if(!a.actions.includes(action)) action='idle';
    const sec=e.winterStart!=null?Math.min(5.9,(t-e.winterStart)*H.speed):t;
    const pts=a.art.draw(c,a.id,sec,action,{indoor:!B.cloaked(),ice:e.s?.ice,left:a.id==='katappo'&&e.no===2})?.pts;
    if(pose&&pts) pose.eyes=pts.eyes;
    return pts?.tip || pts?.hand || null;
  };
  // 大鏡の反射は台詞を読んでいる間も残す。反転・銀色化した人物を人数が変わった時だけ合成。
  let reflection,staffStart;
  function reflect(three) {
    if(reflection?.three===three)return reflection.img;
    const img=P.canvas(376,558), c=img.getContext('2d');
    c.scale(2,2);c.translate(94,305);
    c.fillStyle='rgba(16,19,54,.47)';c.fillRect(-94,-305,188,279);
    const stand=(id,x,y,k)=>P.at(c,x,y,k,0,()=>WinterCreatures.draw(c,id,1,'idle'));
    stand('mirrorLotta',-58,-52,.58);
    stand('mirrorFin',0,-36,.62);
    if(three){
      P.glow(c,57,-162,76,'#83e6ff',.6);
      stand('mirrorNils',57,-48,.63);
    }
    P.p(c,'M-90 -80L44 -305H70L-90 -42Z M-24 -26L94 -225V-211L-15 -26Z','#e5fbff19');
    reflection={three,img};return img;
  }
  B.mirror = (c,e,t) => {
    if(e.kind==='greatmirror' && (w.F('f_kagami')||w.step==='j6b') &&
        !e.s.dim && !e.s.hid && !e.s.dawn && !w.F('dawn') && cueGround!=='dawn'){
      c.save();c.clip(ObjectArt.tower.GLASS.greatmirror);
      c.drawImage(reflect(!!w.F('mirror3')),-94,-305,188,279);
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
    const {x,y}=G.box(e), level=e.s.level||0;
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
    cueGround=null; B.clock=0; pending=null; staffStart=null;
    const style=variant(id);
    shown=id.startsWith('ruin')?null:{id,style,plate:await grounds.prepare(id,style)};
    for(const next of nextPlates[id]?.[style]||[])await grounds.prepare(id,next);
    if(id==='lake' && (w.step==='y1'||w.step==='y1b'))await grounds.prepare(id,style==='morning'?'reflection':'morning');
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
      grounds.prepare(id,style).then(plate=>{
        if(request!==pending)return;
        pending=null;
        if(W.place===id && variant(id)===style)shown={id,style,plate};
      });
    }
    if(shown){
      view=shown.style;
      grounds.draw(c,shown.id,t,view,{snow:false,plate:shown.plate});
    }
    return true;
  };
  B.foreground = (c,t) => {
    if(W.place==='tw3' && w.step==='q1' && !W.fighting)
      for(const e of W.ents)if(e.d.bell && !e.gone && !e.s.hid)water(c,e);
    if(B.cloaked() && !H.opts.calm) NorthPaint.flakes(c,t,view==='night'||view==='lit'||view==='festival');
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
  const light=async (id,style) => { await grounds.prepare(id,style); cueGround=style; G.flash=.43; await wait(750); cueGround=null; };
  const spread=async (ids,sound='light') => {for(const id of ids){glow(id);se(sound);await wait(145);}};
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
    boxes:async()=>{for(let i=1;i<=5;i++){G.poke(get('box'+i),.14,8);se('tap');await wait(95);}},
    johanna_yawn:async()=>{const e=get('box3');if(e)e.open=1;await focus('box3');},
    oke_found:async()=>{
      const e=get('laundry'); if(!e)return;
      await pulse('laundry','still',320);
      const boy=W.add(H.thing('pupilB','pupilB',e.x,e.y-30,{temp:1,mood:'sleepy'}));
      await G.move(boy,e.x+180,590,760,84); await pose('pupilB','wake');
    },
    sunset:()=>U.fade(1,650),
    door_night:async()=>{await U.fade(0,600);await Promise.all([pulse('towerdoor','life',1450),focus('towerdoor',1400)]);},
    shelf_color:()=>spread(C.LOST),
    basket:async()=>{se('item');await Promise.all(C.LOST.map((k,i)=>G.move(get(k),470+i*10,603,580+i*55,54)));},
    thanks26:()=>pulse('vialrow','down'),
    towermap:()=>B.atlas('tower','visited'),
    mapwindow:()=>B.atlas('region','returned'),
    bells4:async()=>{for(let i=1;i<=4;i++){se('bell'+i);await pulse('bell'+i,'ring',420);}},
    lotta_fifth:async()=>{se('bell5'); await pose('lotta','sing',1550);},
    village_lit:async()=>{await spread(C.HOMES);await light('tw4','lit');},
    staff_real:async()=>{staffStart=G.t;await focus('oldmirror');staffStart=0;},
    field_gold:()=>{staffStart=null;return light('landing','dawn');},
    halfpaper:()=>focus('halfpaper'),
    blizzard:()=>light('tw5','storm'),
    town_lights:()=>light('tw5','road'),
    market:()=>spread(['pole1','pole2','pole3','pole4','pole5','pole6']),
    maren_run:async()=>{const e=get('maren');if(!e)return;const x=e.x;e.x=40;await Promise.all([G.move(e,x,e.y,1000,5,1),pose('maren','run',1680)]);},
    door_welcome:()=>focus('fire5'),
    room6:async()=>{se('open');await U.fade(1,650);},
    nils_tag:()=>pose('nils','name',2850),
    tower7:()=>Promise.all([pulse('lampwindow','weak',1200),focus('lampwindow',1150)]),
    mirror3:async()=>{se('light');await Promise.all([pulse('greatmirror','ripple',1450),pose('nils','beam',1500)]);},
    mirror_song:async()=>{H.audio.play('reunion');await wait(3550);H.audio.play('lampwindow');},
    shadow_face:async()=>{G.look(1080,-16,H.opts.calm?1:1.7);await pose('kagebito','breath',4680);G.look();},
    mirage:()=>light('tw7','dawn'),
    compass_off:()=>se('page'),
    slide:async()=>{se('slide');await Promise.all(['fin','lotta','nils'].map((id,i)=>{
      const e=get(id);if(!e)return;
      return Promise.all([pose(id,'glide',1420),G.move(e,850-i*150,e.y,1400,0,1)]);
    }));},
    home_night:async()=>{await U.fade(1,620);H.audio.stop();await wait(720);await U.fade(0,700);},
    tag_white:()=>B.bleach(),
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
    H.audio.stop(); const start=G.t;
    curtain = (c,t) => {
      c.save();c.fillStyle='#fff9dc'; c.fillRect(628,294,344,138);c.strokeStyle='#c28a46';c.lineWidth=3;c.strokeRect(634,300,332,126);
      c.fillStyle='#2c2750';c.font='bold 56px serif';c.textAlign='center';
      c.globalAlpha=H.clamp(1-(t-start)*.55,0,1);c.fillText(C.tags.pupilB.label,800,380);c.restore();
    };
    await wait(2720); curtain=null;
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
          if(s<14){
            c.save();c.shadowColor='#fffde9';c.shadowBlur=14;
            title(s<9?'ニルーーース！！ おはよーーー！！':'ニルーース！ さむーーい！！',743,46);
            c.restore();
            if(s<9){
              c.save();c.translate(474+(s-4)*115,518+4*Math.sin(s*11));c.rotate(Math.sin(s*8)*.2);
              c.fillStyle='#342546';c.fillRect(-9,-21,18,23);P.star(c,5,-14,6,'#ffc148',s);c.restore();
            }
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
