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
  let parents,maren,principal,hammer;
  A.resetActing=()=>{
    A.principalWaiting=false;
    parents=maren=principal=hammer=A.followPaper=A.footsteps=A.walkToSeat=A.seatMaster=A.settle=null;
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
  A.stop=H.west.stop;
  A.welcome=async pose=>{
    parents=A.beat(2570);
    await Promise.all([pose('einar','smile',2570),pose('greta','greet',2570),pose('fin','happy',2570)]);
  };
  A.meet=async pose=>{
    maren=A.beat(1970);
    await Promise.all([pose('maren','run',2460),pose('nils','beam',2410)]);
  };
  // 着席原画の顔の中心から逆算した足位置。父が左に抜けてから、母が手前へ降りる。
  const riders={
    einar:[693,382,382,628,.53,0,.60],greta:[749,386,676,639,.56,.36,.64],
    maren:[1263,400,1100,632,.57,0,1]
  };
  function descent(id){
    const [seatX,seatY,u,v,scale,delay,length]=riders[id], blue=id==='maren',clock=blue?maren:parents;
    const [cx,cy,k]=H.west.dock(blue,A.roadDrop());
    const [,base,h]=H.west.dock(blue), ratio=k/h;
    const x=cx+(seatX-cx)*ratio,y=cy+(seatY-base)*ratio,z=scale*ratio;
    const f=clock?H.clamp((clock()-delay)/length,0,1):0;
    const jump=ease((f-.08)/.54),hit=Math.sin(PI*ease((f-.6)/.16));
    const lift=(id==='einar'?73:32)*sin(PI*jump)-10*hit;
    return {x:H.lerp(x,u,ease(f)),y:H.lerp(y,v,.62*jump+.38*ease(f)),z,clock,f,lift,hit};
  }
  A.riding=()=>({
    father:1-ease(descent('einar').f*9),mother:1-ease(descent('greta').f*9),
    maren:1-ease(descent('maren').f*9)
  });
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
      const {z,clock,f,lift,hit}=descent(a.id);
      if(!clock||!f)return true;
      if(f>=1){
        // 台詞を待つ間も到着時の笑顔を保つ。
        WinterPeople.draw(g,a.id,2.57+.19*sin(t*2),a.id==='einar'?'smile':'greet');
        return true;
      }
      const k=H.lerp(z/(q._k||1),1,ease(f*1.22));
      at(g,0,-lift/(q._k||1),[k,k*(1-.06*hit)],.11*sin(PI*f),()=>{
        g.globalAlpha*=ease(f*9);
        g.beginPath();g.rect(-165,-354,330,235+128*ease(f*4.5));g.clip();
        WinterPeople.draw(g,a.id,2.52*f,'run');
      });
      if(hit>0)for(let i=-3;i<=3;i++)e(g,i*14,-hit*(10+9*cos(i*8)),hit*7,hit*4,'#f2fcffcb');
      return true;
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
  // 同じ空欄と同じペンを、二度ともニルスの手首を支点に置く。
  A.stillPen=(g,x,y,u)=>{
    at(g,x-12,y+23,1,-.08,()=>{
      rr(g,-46,-10,91,47,5,shade(g,-10,47,'#fffbdf','#f5cc87'),ink,2.7);
      rr(g,-40,-5,79,36,3,'#fff7de','#ac6946',1.6);
      line(g,[[-29,22],[28,22]],'#bb8952',1.6);
      star(g,-33,3,4,gold);
    });
    at(g,x-19+4*u,y+19+6*u,1,.64,()=>{
      rr(g,-4,-76,8,64,4,lg(g,-4,0,4,0,'#102440','#5597a4','#141b3b'),ink,1.7);
      p(g,'M-5-14H5L0 0Z',gold,outline,1.5);
      rr(g,-5,-65,10,6,2,gold,ink,1.4);
    });
    e(g,x+3,y,10,8,skin(g,y-7,14),outline,1.7);
    for(let j=0;j<3;j++)rr(g,x-6+j*4,y-5,5,11,2.5,'#ffcc9d',outline,1);
  };
  A.vanish=(g,x,y,u)=>{
    glow(g,x,y,38,'#c0faff',.49*u);
    for(let i=0;i<5;i++)star(g,x+24*cos(i*2),y+14*sin(i*2)-16*u,(2+i%3)*u,'#eeffff');
  };
  function spoon(g,u){
    const t=ease(u*1.4);
    thumb(g,-7,34,[-1.12,1.12],.12);
    at(g,-217,8,5.55,PI/2,()=>ObjectArt.paint(g,'lostspoon',1,{state:'normal',mag:1,lod:2,role:'target',dark:false}));
    for(let i=0;i<4;i++)at(g,-90+22*i,41,1,.12,()=>{
      rr(g,-12,-22+i*1.5,27,53,11,skin(g,-21,53),outline,2.5);
      rr(g,-8,-17+i*1.5,17,18,6,'#ffdfbc','#c78360',1.6);
    });
    const x=148+24*cos(t*PI*2),y=43+17*sin(t*PI*2);
    thumb(g,x,y,1.29,.02,'#8b5541');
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
  function soup(g,u){
    // 教室の四人はそのまま。椅子の足元に同じ机を一本だけ足す。
    const seats=['lotta','fin','nils','pupilB'].map(id=>w.g(id));
    if(seats.some(q=>!q))return;
    const xs=seats.map(q=>G.box(q).x),x=xs[0]-56,y=562+14*(1-ease(u*3));
    const width=xs[3]+60-x;
    rr(g,x,y,width,49,9,shade(g,y,49,'#eca269','#804039','#432438'),ink,3);
    rr(g,x,y,width,24,8,shade(g,y,24,'#ffce8a','#b96b43'),outline,2);
    line(g,[[x+7,y+32],[x+width-7,y+32]],gold,2);
    xs.forEach((v,i)=>A.plateOfSoup(g,v,y+15,.95,H.opts.calm?1.2:G.t+i,false,i));
  }
  function insert(draw,ms=1120){
    const clock=A.beat(ms);
    H.illustrations.lineFrame=g=>H.illustrations.window(g,1,()=>draw(g,clock()));
  }
  // 台詞本文に依存しない、合図から次の一行だけの寄り。
  A.beside=()=>{
    const clock=A.beat(730);
    H.illustrations.lineFrame=g=>soup(g,clock());
  };
  A.finger=()=>insert(finger,1200);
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
        if(text.includes('頬の雪'))A.hands?.line('cheek');
        break;
      case 'e1b':
        if(A.unfold&&['nils','fin'].includes(who))H.illustrations.lineFrame=g=>A.letters(g,A.unfold());
        break;
      case 'j1b':
        if(A.followPaper){
          const paper=w.g('halfpaper');
          if(paper){const b=G.body(paper);G.look(b.cx,b.cy-385,1.38);}
        }
        break;
      case 'o1c':
        if(text.includes('手形')){
          const door=w.g('towerdoor');
          if(door)door.imprint=true;
        }
        if(text==='……名前を。'){
          const clock=A.beat(1060);
          H.illustrations.lineFrame=g=>{
            const b=G.box(w.g('towerdoor')),u=clock();
            glow(g,b.x,b.y-b.h*.48,148,'#ffcc65',.22+.56*sin(PI*u));
          };
        }
        break;
      case 'o4':
        if(who==='lotta'&&text.includes('ハンマー'))hammer=true;
        if(hammer&&who==='nils'){
          hammer=false;
          A.transfer=A.beat(740);
        }else if(A.transfer&&who==='pupilB')A.handed=true;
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
      if(text.includes('親指で 花びら'))insert(spoon,1540);
    }
  };
})(HV,HV.winter);
