/* 手元の寄りと、場面の中だけの姿勢。章の進行・保存用の座標は動かさない。 */
((H,B) => {
  'use strict';
  if(!B?.ready||!B.art)return;
  const W=H.world, G=H.stage, w=B.world(), A=B.art, {at,p,e,lg,rr,line,glow,star}=H.pen;
  const {sin,cos,PI}=Math;
  const ink='#261832',gold='#f2be64',pearl='#fff5d1',outline='#743d40';
  const shade=(g,y,h,...colors)=>lg(g,0,y,0,y+h,...colors);
  const skin=(g,y,h)=>shade(g,y,h,'#cc7854','#ffca92','#ffddaf','#e99769','#be664c');
  const ease=u=>H.ease(H.clamp(u,0,1));

  // 与えられた待ち時間と同じ時計。コマ落ち時も最後の静止画が残る。
  A.beat=ms=>{
    const start=performance.now(),duration=ms/H.speed*(H.opts.fast?.45:1);
    let finished=false;
    return ()=>{
      if(finished)return 1;
      const ratio=(performance.now()-start)/duration;
      if(H.opts.calm||H.ui.ff||ratio>=1){finished=true;return 1;}
      return ratio;
    };
  };
  let parents,maren,principal,hammer,handoff;
  A.resetActing=()=>{
    A.principalWaiting=false;
    parents=maren=principal=hammer=handoff=A.footsteps=A.walkToSeat=A.seatMaster=A.settle=null;
  };
  // 中庭に着いたフィンへの一球。雪玉は絵だけで、舞台の物には加えない（選択にも記録にも残らない）。
  const flakes=(c,x,y,f)=>{
    for(let i=0;i<13;i++){
      const a=H.hash(i*7+3)*PI*2,v=46+H.hash(i*13+5)*96,r=3+H.hash(i*3+1)*6;
      const k=1-ease((f-.45)*1.9);
      if(k)e(c,x+cos(a)*v*f*1.5,y+sin(a)*v*f-52*f+310*f*f,r*k,r*.8*k,i%3?'#ffffff':'#d3ecff','#8fb2dc',1);
    }
  };
  // 髪と頬に はりついた雪。slide で ずり落ちて消える。
  const caked=(c,fin,slide=0)=>{
    const b=G.box(fin),k=b.h/300,drop=ease(slide);
    c.save();c.globalAlpha*=1-drop;
    at(c,b.x,b.y-b.h*.94+40*drop,k,0,()=>{
      // 髪の上と、片ほおの ひとかたまり。目はふさがない。
      H.winterFight.snowCap(c);
      const x=fin.flip?-27:27;
      p(c,`M${x-11} 54Q${x-14} 44 ${x-4} 43Q${x+5} 37 ${x+10} 46Q${x+16} 52 ${x+9} 59Q${x+2} 66 ${x-4} 60Q${x-12} 61 ${x-11} 54Z`,
        lg(c,0,40,0,64,'#ffffff','#c3dff6'),'#56719f',2.3);
    });
    c.restore();
  };
  A.snowThrow=async show=>{
    const axel=w.g('axel'),fin=w.g('fin');
    if(!axel||!fin)return;
    const calm=H.opts.calm,rate=(H.opts.fast?.45:1)/H.speed,cue=H.castArt.cue;
    const ball={d:{snowShot:1,w:44},s:{}};
    const draw=(c,x,y,t,k=1)=>at(c,x,y+22*k,k,0,()=>H.winterFight.paint(c,ball,t));
    // 杖を持たない方の手。基準は足元と身長で、画面の大きさにも追随する。
    const hand=(dx,dy)=>{const b=G.box(axel);return [b.x+dx*b.h,b.y+dy*b.h];};
    const face=()=>{const b=G.box(fin);return [b.x+b.w*.1,b.y-b.h*.8];};
    const mix=(a,b,u)=>[H.lerp(a[0],b[0],u),H.lerp(a[1],b[1],u)];
    const flip=axel.flip,mood=fin.mood;
    try{
      // 一、雪をにぎって振りかぶる。
      axel.flip=1;cue(axel,'comb',1.25*rate,'smug');
      if(calm){
        show((c,t)=>draw(c,...hand(-.15,-.86),t));
        await H.wait(420);
      }else{
        const pack=A.beat(640);
        show((c,t)=>{const u=pack();draw(c,...mix(hand(-.1,-.55),hand(-.15,-.86),ease(u*1.5)),t,.5+.5*ease(u*2));});
        await H.wait(640);
      }
      // 二、腕を振り切る。雪玉は大きな弧でフィンへ。
      cue(axel,'taunt',1.5*rate,'smug',-.3*rate);H.audio.se('whoosh');
      const from=hand(-.3,-.68);
      if(calm){
        const mid=mix(from,face(),.62);
        show((c,t)=>draw(c,mid[0],mid[1]-62,t));
        await H.wait(380);
      }else{
        ball.s.move=1;
        const fly=A.beat(540);
        show((c,t)=>{const u=fly(),[x,y]=mix(from,face(),u);draw(c,x,y-118*4*u*(1-u),t);});
        await H.wait(540);
      }
      // 三、顔に命中。よろけて、雪が飛び散り、ずり落ちる。
      H.audio.se('hit');H.audio.se('snowstep');
      const [x,y]=face();
      H.fx.burst('smoke',x,y,16,{v:190,r:19,col:['#fff','#d3f2ff','#f4fdff']});
      fin.mood='wow';fin.winterPose='hit';fin.winterStart=G.t-1.3/H.speed;
      const scatter=A.beat(900);
      show(c=>{caked(c,fin);if(!calm)flakes(c,x,y,scatter());});
      if(!calm){
        G.shake=Math.max(G.shake,5);G.poke(fin,.1,6);
        await G.move(fin,fin.x-20,fin.y,110*H.speed**-1,0);
        await G.move(fin,fin.x+20,fin.y,260*H.speed**-1,0);
      }
      await H.wait(calm?700:720);
    }finally{
      delete fin.winterStart;delete fin.winterPose;
      fin.mood=mood;axel.flip=flip;
      show(null);
    }
    // 次の一行までは雪をかぶったまま。送ると落ちる。
    const fall=A.beat(1500);
    H.illustrations.lineFrame=c=>caked(c,fin,calm?0:(fall()-.45)*1.8);
  };
  A.stop={wintercart:[1256,547,1],sledge:[1014,329,.84]};
  A.disembarking=id=>!!(id==='wintercart'?parents:maren);
  A.welcome=async pose=>{
    parents=A.beat(2170);
    await Promise.all([pose('einar','smile',2160),pose('greta','greet',2170),pose('fin','happy',2160)]);
  };
  A.meet=async pose=>{
    maren=A.beat(1810);
    await Promise.all([pose('maren','run',2360),pose('nils','beam',2310)]);
  };
  // 乗り口と乗客の肩を静止画に合わせる。そりは奥から回り込み、父は踏み板から飛び降りる。
  const riders={
    einar:[1196,593,1088,602,.625,0,.55],greta:[1258,587,925,626,.638,.23,.77],
    maren:[1007,370,565,624,.564,0,1]
  };
  function descent(id){
    const [x,y,u,v,z,delay,length]=riders[id], clock=id==='maren'?maren:parents;
    const f=clock?H.clamp((clock()-delay)/length,0,1):0;
    // 足元の基準を地面に置いたまま体だけを跳ね上げる。影と着地点を一致させる。
    const lift=(id==='maren'?18:id==='einar'?67:39)*sin(PI*f);
    return {x:H.lerp(x,u,ease(f)),y:H.lerp(y,v,ease(f)),z,clock,f,lift};
  }
  // 夜明けの直後に場面を再構築しても、腰と椅子は同じ支点に戻す。
  const seatX=1190;
  const finalPose=()=>w.F('dawn')?1:0;
  const seatedTime=()=>A.settle?.()??finalPose();
  A.towerServing=()=>{
    const u=A.seatMaster?.()??finalPose();
    // ニルスが先に椅子を引く。ロッタは窓の前を横切って器を置き、主の着席に合わせて戻る。
    return {reach:ease(u/.29),pull:ease((u-.25)/.43),back:ease((u-.68)/.32),
      lift:ease(u/.28),carry:ease((u-.24)/.76),leave:ease(seatedTime())};
  };
  A.stagePoint=q=>{
    if(W.place==='west'&&w.step==='j2'&&riders[q.id]){
      const {x,y,clock}=descent(q.id);
      if(!clock)return (q.id==='maren'?A.stop.sledge:A.stop.wintercart).slice(0,2);
      return [x,y];
    }
    if(W.place==='class'&&w.step==='x2'){
      if(q.id==='odile'&&A.principalWaiting){
        // 白い札を見ている間は、横長の端末でも校長を教室の外で待たせる。
        const door=Math.max(1670,1600-G.view.ox+90);
        return [H.lerp(door,1480,ease(principal?.()||0)),611];
      }
      if(q.id==='nils'&&A.walkToSeat){
        const u=ease(A.walkToSeat());
        return [H.lerp(q.d.x,1158,u),H.lerp(q.d.y,608,u)-12*sin(PI*u)];
      }
    }
    if(W.place==='tw7'&&w.step==='j7b'){
      const {reach,pull,back,carry,leave}=A.towerServing(),x=seatX+156*(1-pull);
      if(q.id==='watchChair')return [x,626];
      if(q.id==='kagebito')return [H.lerp(q.d.x,seatX,leave),H.lerp(q.d.y,628,leave)];
      if(q.id==='nils')return [H.lerp(896,x-76,reach*(1-back)),617];
      if(q.id==='lotta')return [445+608*carry*(1-leave),627+21*sin(PI*(carry+leave))];
    }
  };
  B.seated=q=>W.place==='class'&&!W.fighting&&q.id==='nils'&&!q._tw&&
    !q.s.up&&!q.s.hid&&!q.s.sleep&&q.x===q.d.x&&q.y===q.d.y&&
    (w.step==='xx'||w.step==='x2'&&A.seated);

  // 腰より上は会話の原画そのまま。腿からひざに張る布と、座面から垂れる靴・裾を別に描く。
  function sit(g,id,t,pose){
    const shadow=id==='kagebito';
    const dx=shadow?-16:3,dy=shadow?42:36;
    e(g,0,-65,45,9,'#160e29a8');
    if(!shadow){
      for(const s of [-1,1])at(g,22*s,-63,[s,1],0,()=>{
        p(g,'M-13-16Q18-26 13 3L12 40H-7L-16 4Z',shade(g,-19,62,'#131a30','#465275','#171a32'),ink,2.8);
        p(g,'M-11 19L16 16L13 40Q17 48 28 48Q37 57 22 62H-9Z',shade(g,18,44,'#925044','#462436','#1b1426'),ink,3);
        p(g,'M-10 25L15 22M-8 55H27M1 34L12 33',null,gold,2);
      });
    }
    g.save();
    g.beginPath();g.rect(-160,-370,320,shadow?301:298);g.clip();g.translate(dx,dy);
    const pts=WinterPeople.draw(g,id,t,shadow?'lamp':'worry',{indoor:true,gear:false})?.pts;
    if(pts){
      A.cord(g,id,pts);
      if(pose&&pts.eyes)pose.eyes={x:pts.eyes.x+dx,y:pts.eyes.y+dy};
    }
    g.restore();
    if(shadow){
      p(g,'M-41-87Q-75-85-77-57L-88-19L-97-5Q-62 1-42-12L-36-5Q13-9 29-46L25-91',
        shade(g,-91,89,'#191832','#302448','#141327'),'#ffd684',1.8);
      p(g,'M-68-77Q-46-85-18-78M-52-63Q-52-41-72-18M-31-67Q-32-31-55-18',null,'#72587a',2.1);
      p(g,'M-38-78L-71-56L-59-79Z M-13-65Q-21-23-47-14Q-24-43-13-65Z','#0d0d24');
    }else{
      p(g,'M-39-88L-47-65Q-21-56 4-68Q28-54 44-67L38-88',
        shade(g,-88,27,'#262d54','#4d568a','#182042'),ink,2);
      p(g,'M-42-69Q-21-62 2-73Q26-61 41-71',null,gold,2);
    }
  }
  A.perform=(g,q,a,t,pose)=>{
    if(B.seated(q)){
      sit(g,'nils',t,pose);return true;
    }
    if(a.id==='kagebito'&&W.place==='tw7'){
      glow(g,0,-174,161,'#ffcb68',.43);
      if(w.step==='j7b'&&seatedTime()>.72){
        at(g,0,-8*sin(PI*(seatedTime()-.72)/.28),1,0,()=>sit(g,a.id,t,pose));
        return true;
      }
    }
    if(W.place==='west'&&w.step==='j2'&&riders[a.id]){
      const {z,clock,f,lift}=descent(a.id);
      if(!clock)return true;
      if(f<1){
        const k=H.lerp(z/(q._k||1),1,ease(f));
        at(g,0,-lift/(q._k||1),k,-.07*sin(PI*f),()=>{
          g.beginPath();g.rect(-149,-343,298,175+168*ease(f*2.3));g.clip();
          // 既存の駆け足の膝と腕を使い、父は踏み板を蹴る一歩を大きくする。
          WinterPeople.draw(g,a.id,a.id==='einar'?1.33*f:2.3*f,'run');
        });return true;
      }
    }
    return false;
  };

  // 見せたい所に寄る。指のつけ根が袖口から離れないよう、両方とも指先を原点に描く。
  function thumb(g,x,y,scale,angle,cloth='#3d426a'){
    at(g,x,y,scale,angle,()=>{
      p(g,'M155 106L198 39Q154-10 102-15L45-21Q1-28-5-3Q-10 24 37 26L76 31Q91 78 155 106Z',
        skin(g,-24,124),outline,4);
      p(g,'M11-12Q30-18 42-11Q48 6 38 15Q14 15 8 9Z','#ffddb9','#bf7756',2.4);
      p(g,'M14-6Q19-11 31-9',null,'#fff4dd',3);
      p(g,'M62-14Q55-5 60 6M70-10Q65-2 68 7M89 27Q95 40 127 45',null,'#b75f47',2.3);
      p(g,'M131 107Q137 56 187 16L406 68L398 251L132 133Z',shade(g,10,160,cloth,'#21182f'),ink,5);
      p(g,'M129 121Q137 55 187 15L202 19Q153 67 150 130Z',shade(g,14,108,'#fff4d6','#d58b58',pearl),ink,3);
      p(g,'M166 141Q179 69 218 26',null,gold,4);
      e(g,209,74,8,9,gold,ink,3);
    });
  }
  function cheek(g,u){
    const touch=ease(u*2.4),wipe=ease((u-.27)*1.8);
    Motion.draw(g,'fin',0,806+9*touch,1000,{action:'idle',mood:touch>.65?'happy':'normal',gear:false,shadow:false,clock:1.7,t:1.7,look:.22});
    for(const side of [-1,1]){
      const x=side*(63+114*(1-touch)+15*wipe);
      at(g,side*97,31+13*wipe,1,0,()=>{
        g.globalAlpha*=1-wipe;
        for(let i=0;i<6;i++)e(g,17*cos(i*2.3),13*sin(i*1.7),6+i,4+i,'#effaff','#a2cae6',1.6);
        star(g,9,-3,11,'#fff');
      });
      at(g,x,52-18*wipe,[side*.83,.83],.16*side,()=>{
        p(g,'M137 60Q72 113 35 84Q20 74 15 17L33-36Q50-60 79-46L139-9Z',skin(g,-47,132),outline,4);
        for(let i=0;i<4;i++)at(g,37+16*i,-15+i*8,1-.06*i,-.22,()=>{
          rr(g,-11,-59,23,83,12,skin(g,-55,82),outline,2.7);
          rr(g,-6,-50,10,17,5,'#ffe4be','#cc8060',1.5);
        });
      });
      thumb(g,x,42-17*wipe,[side*.97,.97],side*(.35-.26*wipe),'#b5674a');
    }
  }
  function blank(g,u){
    rr(g,-261,-129,474,256,23,'#813e42',gold,5);
    rr(g,-240,-111,433,222,7,shade(g,-111,221,pearl,'#f8d48b'),ink,3);
    rr(g,-223,-96,397,192,6,null,'#c08243',2.8);
    for(const y of [-71,-10,57])line(g,[[-195,y],[124,y]],'#b78c67',2.5);
    for(const y of [-38,28]){
      star(g,-174,y,11,'#985947');
      for(let i=0;i<3;i++)rr(g,-128+i*58,y-6,43,11,4,'#c09368');
    }
    const a=ease(u*2.8);
    at(g,-31-80*(1-a),48-46*(1-a),.88,-.19,()=>{
      g.save();g.globalAlpha*=1-.58*ease((u-.46)*2.3);
      A.penHand(g);g.restore();
    });
    e(g,-31,56,8,2.7,'#8d674b99');
  }
  function label(g,u,faces){
    const f=ease(u*1.9);
    const curl=faces?0:1-ease((u-.24)*2.45);
    g.save();g.beginPath();
    g.moveTo(-300,-120);g.lineTo(284,-120);g.lineTo(284,90-62*curl);
    g.lineTo(248,90-62*curl);g.lineTo(248-67*curl,90);g.lineTo(248-67*curl,125);g.lineTo(-300,125);g.clip();
    rr(g,-249,-79,498,169,17,shade(g,-79,169,'#dfa466',pearl,'#e2aa6a'),ink,5);
    rr(g,-233,-65,466,138,10,null,'#9c5c41',3);
    g.restore();
    if(curl)at(g,248,90,curl,0,()=>{
      p(g,'M0-62L-69 0L-78-52Z','#8b523777');
      p(g,'M0-62Q-30-58-64-64Q-56-26-67 0Z',lg(g,-58,-56,-33,-28,'#ae6043','#fdedb1','#c98055'),outline,3);
    });
    g.font=H.pen.font(79);g.textAlign='center';g.fillStyle=ink;g.fillText('なべ',-31,29);
    if(faces){
      for(const sign of [-1,1])at(g,123+sign*31,12+sign*6,.78,0,()=>{
        e(g,0,6,34,37,null,outline,3);
        p(g,'M-31 0L-21-13L-15-6L-3-15L5-9L17-16L32-2M-18 5V11M15 6V11M-6 25Q0 29 9 23',null,outline,4);
        if(sign<0)p(g,'M-45-12L-6-66L13-60L43-12Z',null,outline,4);
        else for(const s of [-1,1])e(g,s*34,2,9,19,null,outline,4);
      });
    }
    for(const s of [-1,1])thumb(g,s*((faces?173:122)+134*(1-f)),16-16*f,[s*(s<0?.92:.76),s<0?.92:.76],s*-.17,s<0?'#394778':'#bf6740');
  }
  function spoon(g,u,hold){
    const t=ease(u*1.4);
    thumb(g,-7,34,[-1.12,1.12],.12);
    at(g,-217,8,5.55,PI/2,()=>ObjectArt.paint(g,'lostspoon',1,{state:'normal',mag:1,lod:2,role:'target',dark:false}));
    for(let i=0;i<4;i++)at(g,-90+22*i,41,1,.12,()=>{
      rr(g,-12,-22+i*1.5,27,53,11,skin(g,-21,53),outline,2.5);
      rr(g,-8,-17+i*1.5,17,18,6,'#ffdfbc','#c78360',1.6);
    });
    const x=hold?107-157*t:148+24*cos(t*PI*2),y=hold?107-69*t:43+17*sin(t*PI*2);
    thumb(g,x,y,1.29,.02,'#8b5541');
    if(hold)for(let j=0;j<3;j++)at(g,43-111*t,70+j*18,1-j*.07,-.16,()=>{
      rr(g,0,-10,151,34,17,skin(g,-10,33),outline,3);
      rr(g,10,-4,27,16,7,'#f9c598','#a85b45',2);
    });
  }
  function finger(g,u){
    const bend=sin(PI*ease((u-.1)*1.35));
    // オーケの袖を起点に、最後の音にだけ指先がほんの少し動く。
    p(g,'M-392-50L-112-47Q-53-89 30-66L175-36Q199 2 134 11L46 61L-97 45L-432 90Z',skin(g,-71,145),outline,4);
    p(g,'M-44-58Q-18-80 23-76L94-92Q137-98 124-70L78-48Q57-34 34-37',skin(g,-95,68),outline,3);
    for(let j=3;j>=0;j--)at(g,68-j*11,-14+j*17,1-j*.04,j*.08-.17*(j===0?bend:0),()=>{
      p(g,'M-22-19Q40-28 103-12L161 2Q185 17 162 31L92 24Q47 13-19 16',skin(g,-20,53),outline,3);
      p(g,'M84-9L81 0M90-7L88 2M146 4Q171 5 169 16L145 16Z',null,'#b36c4e',2.5);
    });
    p(g,'M-118-61Q-156 8-116 66L-391 113V-80Z',shade(g,-65,153,'#526495','#181b39'),ink,4);
    p(g,'M-157-61Q-195 12-156 64M-171-62Q-209 12-171 66',null,gold,4);
    e(g,-190,-11,10,11,pearl,ink,3);
    glow(g,223,-12-21*bend,81,'#ffd97c',.32*bend);
  }
  function hammers(g,u){
    const f=ease(u*1.53),x=-61+136*f,y=6-27*sin(PI*f);
    thumb(g,x+9-130*ease((u-.57)*3),y+22,[-1.05,1.05],-.05);
    at(g,x,y,.94,.29-.54*f,()=>{
      rr(g,-19,-85,38,222,9,lg(g,-19,0,19,0,'#582439','#c23936','#ff8362','#77263a'),ink,4);
      for(let i=-72;i<=119;i+=15)line(g,[[-16,i],[15,i+10]],'#ffbd78',2.5);
      rr(g,-95,-117,191,63,12,shade(g,-116,63,'#fff8c9','#8cabc5','#344370'),ink,5);
      for(const i of [-72,72])rr(g,i-6,-115,12,59,3,gold,ink,2);
      e(g,0,-87,18,17,gold,ink,4);star(g,0,-87,12,pearl);
    });
    at(g,x+110*(1-f),y,1,.29-.54*f,()=>{
      for(let i=0;i<3;i++)rr(g,-31,8+17*i,64,21,10,skin(g,8+17*i,21),outline,2.5);
      thumb(g,-21,-6,1,.16);
    });
  }
  function press(g,u){
    const trio=u<.56, approach=trio?ease(u*4):ease((u-.58)*4);
    p(g,'M-380-173H380V174H-380Z',shade(g,-175,350,'#60415b','#3d1b2b','#9b5840'));
    for(let i=-4;i<=4;i++)rr(g,74*i-32,-176,71,362,3,null,'#32152c',4);
    const gap=trio?0:42*approach;
    rr(g,293-gap,-172,gap+1,351,2,'#fff1ad');
    if(gap)glow(g,269,0,132,'#ffdf77',gap/50);
    for(const i of [-1,0,1])at(g,i*141,2,1,0,()=>{
      e(g,0,2,52,59,'#32162d',gold,4);
      e(g,0,0,24,28,'#eaba68');
      for(let j=-2;j<=2;j++)e(g,j*11,-31+j*j*3,5,14,'#eaba68');
      if(!trio&&i!==0)return;
      at(g,0,94*(1-approach),1,i*.18,()=>{
        for(let j=-2;j<=1;j++)rr(g,j*17,-65+6*Math.abs(j),17,76,9,skin(g,-65,76),outline,3);
        p(g,'M-34-22L-51-38Q-73-44-50-11L-37 21Q-30 42-22 47L26 45Q36 17 34-20',skin(g,-31,75),outline,3);
        rr(g,-35,39,69,143,11,'#182040',ink,4);
        rr(g,-39,36,77,18,7,['#ef7a7c','#f6ce5c','#85e4ed'][i+1],ink,3);
      });
    });
  }
  function scroll(g,u){
    const spread=47+147*ease(u*1.65);
    at(g,0,0,[spread/194,1],0,()=>{
      p(g,'M-206-114H26L39-108L45-114H197V112H-83L-100 103L-107 112H-208Z',
        lg(g,-206,0,197,0,'#894537','#f0bc6f','#fff2bc','#e8b461','#813d34'),outline,4);
      rr(g,-179,-101,357,193,7,null,'#c78749',2);
      for(let j=0;j<6;j++)for(let i=0;i<10;i++){
        const x=-154+i*31,y=-71+j*26,l=H.hash(i+j*71);
        if(l>.84||i>6&&j>2)continue;
        p(g,`M${x} ${y}l6 ${-7*l}l-3 11l${19*l+2} -6`,null,'#84503d',2.9);
      }
      e(g,116,39,29,31,shade(g,9,58,'#ff9272','#aa373e','#682039'),outline,3);
      e(g,116,39,23,24,null,'#ffc276',2.2);star(g,116,39,18,'#ffbd71');
    });
    for(const side of [-1,1])at(g,side*spread,0,[side,1],0,()=>{
      rr(g,-18,-132,41,264,13,lg(g,-18,0,23,0,'#a1653e','#ffdc8e','#fff1bd','#bd7547','#763936'),outline,4);
      for(const y of [-120,113])rr(g,-19,y,43,9,4,gold,ink,2);
      thumb(g,-31,12,.86,.23,'#765789');
    });
  }
  function uncover(g,u){
    const f=ease(u*1.73);
    thumb(g,-79,62,[-1,1],-.28,'#445388');
    A.plateOfSoup(g,-50,98,3.36,u*1.41,false,3);
    at(g,-50+119*f,-13-49*f,1,.37*f,()=>{
      e(g,0,0,129,46,shade(g,-46,92,pearl,'#ffe8a9','#c78145'),ink,5);
      p(g,'M-117 14Q-73 52 51 36Q100 27 113 14',null,'#1b817d',6);
      p(g,'M-101-9Q-77-29-55-29',null,'#fff9e1',7);
      e(g,0,-47,24,25,shade(g,-72,50,'#fffdfc','#9ee5ff','#374581'),ink,4);
      thumb(g,-7,-48,.91,-.21,'#85546a');
    });
  }
  function soup(g,u){
    // 四人と四皿の中心をそろえる。オーケはニルスの隣で、腕を見た時の姿勢。
    const seats=['lotta','fin','nils','pupilB'],place=i=>(i-1.5)*161;
    for(const [i,id] of seats.entries()){
      const x=place(i);
      rr(g,x-69,-37,138,181,32,shade(g,-37,181,'#843a42','#412336'),gold,4);
      at(g,x,203-8*ease(u*2),1.24,i===0?.05:i===3?-.05:0,()=>WinterPeople.draw(g,id,2.15,id==='pupilB'?'blank':'worry',{gear:false,indoor:true}));
    }
    p(g,'M-373 58H376L415 170H-424Z',shade(g,56,121,'#482333','#9f5b39','#63363a'),ink,5);
    const t=H.opts.calm?1.25:H.stage.t;
    for(const [i,id] of seats.entries()){
      const x=place(i);
      A.plateOfSoup(g,x,127,1.47,t+i,false,i);
      if(id==='pupilB'){
        // 待っている間も最後の皿から湯気が続く。顔にかからないよう、両脇へ逃がす。
        for(const s of [-1,1])at(g,x+24*s,78,[s,1],0,()=>{
          const shift=6*sin(2.3*t+s);
          p(g,`M0 0Q-13-16 3-32T${shift+8}-68`,null,'#fff6dbac',4.5);
        });
      }
    }
  }
  function insert(draw,ms=1120){
    const clock=A.beat(ms);
    H.illustrations.lineFrame=g=>H.illustrations.window(g,1,()=>draw(g,clock()));
  }
  // 台詞本文に依存しない、合図から次の一行だけの寄り。
  A.beside=()=>insert(soup,2020);
  A.finger=()=>insert(finger,1200);
  A.blank=()=>insert(blank);
  // 挿絵は該当の一行だけ。送りやすさと発生条件を保ち、台詞が変わっても別の行へ持ち越さない。
  B.stageLine=({text,who})=>{
    if(!text)return;
    switch(w.step){
      case 'x1b':
        // 二人目の台詞「最後の線」でも、同じ腕の静止画をそのまま残す。
        if(A.hands&&who==='fin'&&w.F('wroteArm'))H.illustrations.lineFrame=g=>A.cut(g,'writeArm',1);
        break;
      case 'x2':
        if(who==='odile'&&!principal)principal=A.beat(690);
        break;
      case 'xx':
        if(W.place==='class'&&who==='-'&&text.includes('指が'))A.finger();
        break;
      case 'j2':
        if(text.includes('頬の雪'))insert(cheek,1540);
        break;
      case 'j3b':
        if(text.includes('古い紙'))insert(scroll,1160);
        break;
      case 'j7b':
        if(text.includes('ふたを取り'))insert(uncover,1240);
        break;
      case 'o1c':
        if(text.includes('手形'))insert(press,2210);
        break;
      case 'o4':
        if(who==='lotta'&&text.includes('ハンマー'))hammer=true;
        if(hammer&&who==='nils'){
          hammer=false;
          if(A.hands){
            const clock=A.beat(A.hands.cuts.hammer.ms);
            const show=g=>{
              const t=clock();
              if(t>=.5)A.handed=true;
              A.hands.draw(g,'hammer',t);
            };
            handoff=()=>clock()<1?show:null;
            H.illustrations.lineFrame=show;
          }else{A.handed=true;insert(hammers);}
        }else if(handoff){
          // 「……はい。」が短いので、早く送られたら「ほらな。」まで同じ時計で続ける。
          if(who==='pupilB')H.illustrations.lineFrame=handoff();
          handoff=null;
        }
        if(text.includes('余分に出した'))A.served=A.beat(520);
        break;
      case 'q2':
        if(text.includes('カラス')){
          const clock=A.beat(790);
          H.illustrations.lineFrame=g=>{
            const f=ease(clock()),x=1340-411*f,y=136+244*f;
            glow(g,880,310,54,'#fff4af',.65);
            H.pen.glyph(g,'lumi',880,310,40,pearl,4);
            at(g,x,y,.77,-.13*sin(PI*f),()=>WinterCreatures.draw(g,'karasu',1.4+f*1.65,'steal'));
          };
        }
        break;
    }
    if(W.place==='home'){
      if(text.includes('親指で 花びら'))insert((g,u)=>spoon(g,u,false),1540);
      if(text.includes('スプーンごと'))insert((g,u)=>spoon(g,u,true));
      if(text.includes('紙の両はし'))insert((g,u)=>label(g,u,false));
      if(text.includes('似顔絵'))insert((g,u)=>label(g,u,true));
    }
  };
})(HV,HV.winter);
