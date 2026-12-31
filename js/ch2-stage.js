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
  B.actor = e => {
    const id = e.kind==='hidekids' ? (/^hk[1-6]$/.test(e.id)?'hide'+e.id.slice(2):'hide1') :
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
    const pts=a.art.draw(c,a.id,sec,action,{indoor:!B.cloaked(),ice:e.s?.ice})?.pts;
    if(pose&&pts) pose.eyes=pts.eyes;
    return pts?.tip || pts?.hand || null;
  };
  let view,previous,cueGround,curtain;
  const variant = id => cueGround || (id==='landing' && C.done(w,'q4')?'dawn':C.view(w,id));
  B.prepare = async id => {
    cueGround=null; B.clock=0; previous=null;
    if(!id.startsWith('ruin')) await grounds.prepare(id,variant(id));
  };
  B.background = (c,t,dt) => {
    B.tick?.(dt);
    if(!W.place) return true;
    if(W.place.startsWith('ruin')) return false;
    view=variant(W.place);
    if(view!==previous){ previous=view; grounds.prepare(W.place,view); }
    grounds.draw(c,W.place,t,view,{snow:false}); return true;
  };
  B.foreground = (c,t) => {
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
    staff_real:()=>focus('oldmirror'),
    field_gold:()=>light('landing','dawn'),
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
