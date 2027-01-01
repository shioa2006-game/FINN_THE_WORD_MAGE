/* 第二章『名の塔』。机の上の小物から遠い合図まで同じ型紙を使う。
 * 小道具は人物と同じ指先のサンプリングで、輪郭のすき間も判定する。
 * 西口の町並み、寮の窓は場面の静止層に焼き、変化する明かりをあとから重ねる。 */
((H,C,B) => {
  'use strict';
  if(!B?.ready) return;
  const G=H.stage,W=H.world,w=B.world(),P=H.pen;
  const {p,e,at,rr,lg,rg,star,glow,line}=P, {PI,sin,cos}=Math, {gilt,white,ink}=NorthPaint;
  const rim='#38203c', ice='#caf4ff', honey='#ffb94e', gold='#fff4b4';
  const props=new Map(), A=B.art={props};
  function define(id,draw,width,height){
    const d=C.things[id];
    props.set(id,{draw,id,w:width||d.w,h:height||d.h});
  }
  const low=(g,y,h,...cs)=>lg(g,0,y,0,y+h,...cs);
  const shine=(g,x,width,...cs)=>lg(g,x,0,x+width,0,...cs);
  const letter=(g,t,x,y,n,col=ink)=>{
    g.font=P.font(n);g.fillStyle=col;g.textAlign='center';g.fillText(t,x,y);
  };
  const metal=(g,x,width)=>shine(g,x,width,'#603044','#f3b466','#ffe993','#d99242','#733246');
  const bead=(g,x,y,r,col=ice)=>{
    e(g,x,y,r,r,rg(g,x,y-r/3,0,r*1.35,white,col,'#184168'),ink,1.5);
    e(g,x-r*.29,y-r*.37,r*.25,r*.26,'#fffbd9');
  };
  const mask=(g,d,fn)=>{g.save();g.clip(P.path(d));fn();g.restore();};
  const glowAt=(g,x,y,n,f)=>{glow(g,x,y,n,'#ffa130',f*.6);glow(g,x,y,n*.56,gold,f*.8);};
  const points=['M0-35 A35 35 0 1 1 -0.01 -35Z','M11-40C-41-40-51 29-8 38Q25 47 38 14C4 34-22-13 11-40Z',
    'M0-44L12-15 44-13 20 8 27 39 0 22 -27 39 -20 8 -44-13 -12-15Z'];
  const shape=(g,i,x,y,r,on=true,stroke=2)=>at(g,x,y,r/40,0,()=>{
    p(g,points[i],on?low(g,-40,80,'#fff8d4','#fffffd','#ffe878'):'#192b56',on?'#ffc151':'#759fcc',stroke);
    if(on)glowAt(g,0,0,89,.53);
  });
  function strip(g,n,x,y,width,rev=false){
    for(let i=0;i<3;i++)shape(g,i,x+(rev?1-i:i-1)*width*.339,y,width*.139,n&(1<<i),4);
  }
  const thread={pupilA:'#6ee3ff',lotta:'#ff8867',axel:'#ffd65d'};
  const ribbons={fin:'#f9c352',lotta:'#ff6e73',nils:'#8ce8ff'};
  A.cord=(g,id,pts)=>{
    const {wrist2:a,elbow2:b}=pts;
    if(!a||!b)return;
    at(g,a.x,a.y,1,Math.atan2(b.y-a.y,b.x-a.x)+PI/2,()=>{
      const d='M-10-3Q-2 0 7-3Q13-12 15-7Q17-3 6-2L13 7M8-2L16 3';
      p(g,d,null,ink,5.8);p(g,d,null,ribbons[id],3.4);e(g,7,-2,2.6,2.6,gold);
    });
    // ニルスが拾った小槌。立ち位置からの固定差ではなく袖口の先へ。
    if(id==='nils'&&W.place==='tw2'&&w.step==='o3b'&&w.F('towermap')||
      id===(A.handed?'lotta':'nils')&&W.place==='lounge'&&w.step==='o4'&&!A.served){
      at(g,a.x,a.y+9,.87,.59,()=>{
        rr(g,-7,-46,14,78,4,metal(g,-7,14),rim,2);
        rr(g,-7,-19,14,44,3,'#aa3647',rim,2);
        for(let i=-17;i<23;i+=7)line(g,[[-6,i],[6,i+3]],'#ff9473',1.8);
        rr(g,-27,-63,56,21,4,low(g,-63,22,'#ddf5ff','#7689b5','#273455'),ink,2);
        bead(g,0,-52,5,honey);
        for(let i=-1;i<=1;i++)e(g,1,i*5,8-i,3.6,'#ffc491','#914a42',1);
      });
    }
  };
  // 同じ編み目を選択判定のたびに描き直さず、水滴だけを手前に動かす。
  const pieces=new Map(),shades=new Map();
  A.clearRoom=()=>{pieces.clear();shades.clear();A.served=A.handed=false;};
  function knit(g,q,t){
    const key=q.kind+'/'+q.d.owner+'/'+!!q.s.wet;
    let tile=pieces.get(key);
    if(!tile){
      tile=P.canvas(160,144);
      const c=tile.getContext('2d');
      c.setTransform(1.6,0,0,1.6,80,133);
      c.lineJoin=c.lineCap='round';
      stitch(c,q);
      pieces.set(key,tile);
    }
    // 床では指先が上。返したときだけ袖口を手首に当てて、親指を内側に。
    if(q.s.returned&&q.kind!=='woolHat'){
      g.translate(0,-56);g.rotate(PI);
    }
    g.drawImage(tile,-50,-83.125,100,90);
    if(q.s.wet)at(g,q.kind==='woolHat'?39:q.kind==='mittenR'?-19:19,-12-4*sin(t*3),1,0,()=>{
      p(g,'M0-13Q-13 2-2 4Q10 6 0-13Z','#58ceff','#e0fdff',2);
    });
  }
  // 二段の棚には最大十四個。輪郭は一度取り、objects.js の逆変換と同じ傾きで投影する。
  A.shelfShadow=(g,q,t,art)=>{
    let tile=shades.get(q);
    const {x,y}=H.objects.pos(q);
    if(!tile){
      const [w,h]=G.dim(q);
      tile=P.canvas(w*2+64,h*2+64);
      const c=tile.getContext('2d');
      c.setTransform(2,0,0,2,tile.width/2,tile.height-32);
      art(c,q,t,true);
      c.setTransform(1,0,0,1,0,0);c.globalCompositeOperation='source-in';
      c.fillStyle='#19163a';c.fillRect(0,0,tile.width,tile.height);
      shades.set(q,tile);
    }
    const k=q._k||1;
    at(g,x,y,1,0,()=>{
      g.globalAlpha*=.81+.09*sin(t*2+x);
      g.transform(k,0,-.75*k,-.42*k,0,0);
      g.drawImage(tile,-tile.width/4,16-tile.height/2,tile.width/2,tile.height/2);
    });
  };
  function stitch(g,q){
    const hat=q.kind==='woolHat',ref=q.kind==='mittenR'?-1:1,w=hat?42:22,
      col=thread[q.d.owner],wet=q.s.wet;
    const cloth=shine(g,-w,w*2,...(wet?['#1e2c52','#446797','#224f7d','#161d44']:['#285685','#82c5e3','#5197c6','#24507f']));
    const d=hat?'M-42 -19Q-38 -65 0 -64Q35 -66 42 -19Z':
      'M-20 -13Q-44 -43 -25 -47Q-19 -47 -17 -40Q-22 -72 2 -70Q28 -71 17 -13Z';
    at(g,0,0,[ref,1],0,()=>{
      p(g,d,cloth,rim,3.7);
      mask(g,d,()=>{
        for(let i=-6;i<=6;i++)for(let j=-65;j<-12;j+=10){
          at(g,i*8,j,1,0,()=>p(g,'M-3 -3L0 1 3 -3',null,'#defaff5c',1.5));
        }
        p(g,'M-44 -35L-31 -28 -19 -35 -7 -28 5 -35 17 -28 29 -35 41 -28',null,'#fcf1cf',3);
        if(!hat)p(g,'M-18 -42Q-10 -30-16 -23',null,'#122442',2);
      });
      rr(g,-w,-21,w*2,20,5,shine(g,-w,w*2,'#996270','#ffffdf','#e1b9a1','#996270'),rim,3);
      for(let u=-w+6;u<w;u+=5)line(g,[[u,-18],[u,-5]],'#7c41485a',1.7);
      rr(g,-10,-20,20,17,3,col,rim,2);
      p(g,q.d.owner==='pupilA'?'M-5 -16L5 -6M5 -16L-5 -6':q.d.owner==='axel'?'M-5 -8L0 -15L5 -8':'M-5 -13L0 -7L5 -13',null,rim,2.5);
      if(hat){
        e(g,1,-65,10.6,10.5,'#fff7d2',rim,2.5);
        p(g,'M-9 -62Q2 -57 10 -64',null,'#e3b397',3);
      }
    });
  }
  for(const id of ['mittenL','mittenR','woolHat'])define(id,knit);
  const plaid=(g,x,y,s)=>at(g,x,y,s,0,()=>{
    const cloth='M-121 0C-114-15 -118-56 -85-69Q-35-99 33-76Q85-97 101-63Q113-48 121 0C61 17 -2 -10 -49 1Q-96 9 -121 0Z';
    p(g,cloth,low(g,-100,115,'#effffe','#5e9ab3','#405984','#1a2045'),rim,4);
    mask(g,cloth,()=>{
      for(let i=-7;i<=7;i++)at(g,i*25,0,1,0,()=>p(g,'M-1 10Q14-44-8-102',null,'#a8eced55',8));
      for(let i=0;i<5;i++)at(g,0,-i*21,1,0,()=>p(g,'M-130 -2Q-72 -17-28 -8T130-8',null,'#ffdeb5b3',3));
      p(g,'M-65 -44Q-78 -10-37 8L-78 14ZM-95 -19L-123 11 -106 -21Z','#1d275173');
    });
    p(g,'M46-80Q24-48 38 3L64 5Q43-45 66-78Z',low(g,-79,87,'#ffffeb','#ecc9a4','#ab6664'),rim,2.5);
  });
  define('sleepingBlanket',(g,q,t)=>{
    if(!q.s.up)e(g,0,-3,127,11,'#290f3266');
    at(g,0,0,[1,1+(H.opts.calm?0:.025*sin(t*2.1))],0,()=>{
      p(g,'M39-59Q42-94 71-87L74-96L84-89L99-94L97-87Q136-73 112-42L105-54Q93-37 87-40L76-55Z','#573541',ink,3.3);
      p(g,'M50-76Q65-92 85-80M99-78L111-69',null,'#b56f45',3);
      plaid(g,0,-7,1);
      // 折った毛布の端。寝息で胸が上下しても座面に留める。
      p(g,'M-120-9C-67 0-57-15-7-10S80-2 119-10L120-5Q80 4 3-4T-120-5Z',
        low(g,-11,11,'#94d8d5','#356381','#282446'),rim,1.6);
      g.save();g.setLineDash([3,3]);
      p(g,'M-117-7C-67 3-57-12-7-7S80 1 116-7M51-84Q30-50 43-5',null,'#ffe4b8',1.7);
      g.restore();
      for(let i=0;i<6;i++){
        const x=-113+i*8;
        p(g,`M${x}-7q-3 7 -1 10`,null,'#c4dad4',2);
      }
      p(g,'M91-63Q80-69 70-86Q88-111 113-92L123-102L119-91Q136-82 126-60L120-68Q120-54 111-50L108-73L99-55Z',
        low(g,-100,48,'#9c6370','#543963','#36274b'),ink,3);
      p(g,'M78-87Q94-95 103-86M111-87Q121-84 122-77',null,'#d8a078',2.5);
    });
  },259,103);
  function paper(g,s,t){
    const on=s.light;
    e(g,0,-97,6,6,null,honey,2.6);
    at(g,0,-51,1.12,.03*sin(t*3),()=>{
      p(g,points[2],low(g,-38,75,...(on?['#fffcec','#fff9b1','#ffcb42']:['#f1dbc5','#cf9773','#ab5349'])),rim,3.3);
      for(let i=0;i<5;i++)at(g,0,0,1,i*PI*.4,()=>{
        p(g,'M0 0L0-41L10-14Z',on?'#fffdfd':'#fff6d9');
        p(g,'M0-36V0L11 -13',null,on?'#f8b434':'#ac7148',1.3);
      });
      bead(g,0,0,7,on?honey:'#5bcddc');
      if(s.burnt||s.fire)p(g,'M0 -43L7 -22L-3 -24 -9 -25Z','#562e34','#983c35',2);
      if(on)glowAt(g,0,0,112,.67);
    });
  }
  define('starPaper',(g,q,t)=>{
    paper(g,q.s,t);
    // 預かった三つに、フィンの名札と同じスプーンの留め具。
    if(C.stars.includes(q.id))at(g,0,-51,1,0,()=>{
      e(g,0,0,14,14,q.s.light?gold:ice,rim,2.1);
      e(g,0,-4,4,5,null,'#26546b',2.6);
      p(g,'M0 1V9',null,'#26546b',3);
    });
  });
  define('featherPen',g=>{
    p(g,'M-25 -2C-24 -41-6 -83 25 -88Q24-59 11-44L21-48Q19-29 1-24L9-24Q0 -8-25-2Z',low(g,-88,83,'#f2fdff','#c2e9ff','#4899bf'),ink,2.8);
    p(g,'M-29 7L15-76M-8-30L-7-56M-12-21L9-37',null,'#2b5285',2.6);
    p(g,'M-27 8L17-77',null,'#ffe7a0',2);
    P.glyph(g,'ruf',3,-53,22,ink,2);
  });
  const shining=q=>C.lit(q.s) && !(A.shadow && Math.abs(q.x-A.shadow.x)<85);
  function station(g,q,t){
    const index=q.d.bit>>1,on=shining(q);
    const d='M-52-14V-61A52 52 0 1 1 52-61V-14Q2 1 -52-14Z';
    p(g,d,low(g,-115,110,'#246188','#18284d','#40254e'),ink,5);
    p(g,d,null,gilt,2);
    e(g,0,-60,45,45,on?'#9a533b':'#15223d','#dd8954',3.5);
    shape(g,index,0,-60,34,on);
    rr(g,-53,-14,106,14,6,metal(g,-50,100),rim,3);
    for(const x of [-43,43])bead(g,x,-10,4);
    if(on){
      glowAt(g,0,-53,110,.44+.06*sin(t*3));
      if(q.s.fire){
        // 外枠は燃やさず、ガラスの奥の芯を見せる。
        at(g,0,-18,[1,1+.14*sin(t*7)],0,()=>{
          p(g,'M0 4Q-8 1-4 -6L-2-3L1-11Q10 1 0 4Z','#ffe67d','#c65222',1.5);
          e(g,0,0,2,3,white);
        });
      }
    }
    else p(g,'M-39-87L-16-105M22-22L41-47',null,'#ecfaff8a',2.9);
  }
  for(const k of ['lampRound','lampMoon','lampStar'])define(k,station);
  define('wall5',g=>{
    const {arch,molding}=NorthPaint.brush(g,81),d=arch(0,-177,95,177);
    p(g,d,low(g,-175,175,'#391b3b','#da6758','#ffb044'),ink,4);
    molding(d,20,true);
    p(g,'M-63-19Q-28-26-28-93L-10-64L13-136L24-82L42-94Q61-35 43-19Z',low(g,-110,97,'#df5733','#fff694'));
  });
  // 西口の二台と氷の矢印。鈴は大きさにかかわらず必ず二個。
  define('keeper',(g,q,t)=>{
    // 点灯竿を持たず、両袖でプレイヤーが触れるランプを守る。動かしたあとは手が開く。
    const lamp=w.g('handLamp'),holding=lamp&&!lamp.s.hid&&!lamp.s.up&&!C.moved(lamp);
    mask(g,'M-106-362H106V-291H49L34-249V-203L32-157L43-97H53V9H-53V-97H-43L-32-157L-34-203L-49-291H-106Z',
      ()=>Folio.actor(g,'lamper',0,0,340,{paintFace:()=>{if(sin(t*2.4)<-.99)for(const s of [-1,1]){
        e(g,29*s,-1,19,11,'#ffdbab');e(g,29*s,-1,18,3,rim);
      }}}));
    for(const s of [-1,1])at(g,0,0,[s,1],0,()=>{
      p(g,'M27-240Q41-246 48-222L63-163Q57-147 42-154L29-194Z',shine(g,26,36,'#242039','#4e5179','#15152f'),ink,1.8);
      p(g,'M39-224L49-181',null,'#8c9fc6',1.8);
      at(g,49,-160,1,holding?0:-1.49,()=>{
        p(g,'M9-12Q24 9 3 14L-21 17L-23-7Z',low(g,-13,27,'#575877','#303258','#28243d'),rim,2);
        p(g,'M-15-9L-13 17M-18-9L-16 17',null,gilt,2);bead(g,-10,12,2,honey);
        p(g,'M-22-5Q-38-20-36-9L-35-3Q-43 13-34 15Q-26 19-20 12Z',low(g,-10,27,'#fcedc8','#df8b4f'),rim,1.8);
        p(g,'M-38 0L-32 1M-38 5L-32 6',null,'#b36642',1.4);
      });
    });
    if(holding)glowAt(g,0,-158,118,.32);
  },151,340);
  const yoke=(g,x,y,sz,t)=>at(g,x,y,sz,.12*sin(5*t),()=>{
    p(g,'M-8 -29L-5-18M7-28L3-17',null,'#ffce89',3);
    p(g,'M-13-2Q-11-4-10-14A10 10 0 0 1 10-14Q10-5 14-2Z',metal(g,-13,26),ink,2);
    e(g,0,-1,13,3,'#8f553a',white,1.5);
    bead(g,0,2,3.8,honey);star(g,-5,-17,5,white);
  });
  // 先に台を空けてから、銅の帯が付いた予備を台の溝に落とす。
  A.replaceArrow=async q=>{
    if(H.opts.calm)return;
    q.replacing=performance.now();
    try{await H.wait(1120);}finally{delete q.replacing;}
  };
  const arrow=(g,q,t)=>{
    if(q.replacing==null)return iceSign(g,q,t);
    const u=H.clamp((performance.now()-q.replacing)*H.speed/(1120*(H.opts.fast ? .45 : 1)),0,1);
    if(u<.28){
      const f=u/.28;
      at(g,0,0,[1-f*.14,1-f*f],0,()=>{g.globalAlpha*=1-f;iceSign(g,q,t,true);});
    }
    if(u<.59)for(let i=0;i<9;i++){
      const v=(u-.018*i)/.44;
      if(v<=0||v>=1)continue;
      const x=-66+i*16,y=-48+v*v*64+6*cos(i*2);
      at(g,x,y,1,.14*sin(i),()=>{
        g.globalAlpha*=1-v*v;
        p(g,'M0-13Q11 4 0 6Q-10 4 0-13Z','#56bdf4','#edffff',2);
        e(g,-2,-1,1.6,3,white);
      });
    }
    if(u>.56){
      const f=(u-.56)/.44, fall=1-f;
      at(g,-42*fall,-92*fall*fall-8*Math.abs(sin(PI*f*2))*fall,.98+.02*f,-.18*fall,()=>{
        g.globalAlpha*=Math.min(f*4,1);iceSign(g,q,t);
      });
    }
  };
  const iceSign=(g,q,t,melting=false)=>{
    const on=q.s.light||q.s.fire,far=q.id==='arrowFar',light=on?gold:ice;
    const d='M-81-47L-23 -94V-72L73-69L81-59V-28L73-22L-23-21V-1Z';
    p(g,d,low(g,-94,94,...(on?['#ffcf65','#fff9c3','#fffef8','#eda541']:['#86c1ef','#f6fafc','#59aeda','#599acc','#274277'])),ink,4);
    p(g,'M-73-47L-28-83V-65L71-64M-65-41L-32-14V-26L67-29',null,light,3.3);
    p(g,'M-40-49L-21-61V-54H58V-40H-21V-33Z',on?'#ce6f29':'#244879',on?white:'#70d6ff',2.3);
    for(let i=0;i<3;i++)star(g,-35+i*53,-63+sin(i*9)*7,4+2*sin(5*t+i),white);
    if(on)glowAt(g,0,-48,127,.51);
    if(q.s.spare&&!melting){
      p(g,'M-24-71L72-69L81-59V-28L73-22H-22',null,'#82372a',5);
      p(g,'M-24-71L72-69L81-59V-28L73-22H-22',null,'#ffbe66',2.5);
      rr(g,14,-77,19,61,5,shine(g,14,19,'#83392c','#ffc984','#da703c','#8c3929'),rim,2);
      for(const y of [-68,-26])bead(g,23,y,4,gold);
      p(g,'M23-56L31-46L23-36L15-46Z',ice,rim,2);
    }
    if(far)for(const dx of [40,61])yoke(g,dx,-11,.66,t);
    else p(g,'M47-78H69L56-37L51-46L38-38Z','#cd3639',rim,2.2);
  };
  define('arrowNear',arrow); define('arrowFar',arrow);
  const traveller=(g,id,x,y,z,t,bright)=>at(g,x,y,z,0,()=>{
    g.save();g.beginPath();g.rect(-110,-329,220,id==='maren'?170:161);g.clip();
    WinterPeople.draw(g,id,t,bright?'smile':'worry');g.restore();
  });
  const wagon=(g,q,t)=>{
    const on=q.s.light||q.s.fire;
    const rear='M-98-64Q-106-167-21-172H63Q116-155 123-47L-91-55Z';
    p(g,rear,shine(g,-88,212,'#781e36','#992a40','#ec5742','#bf3447','#721a36'),rim,4);
    p(g,'M43-160Q79-144 88-71M84-143Q111-109 108-64M8-150L40-67',null,'#ffbe79',3);
    p(g,'M-98-66Q-98-158-35-159Q30-167 39-62Z',low(g,-151,87,'#130d20','#301328','#763440'),rim,4);
    rr(g,-100,-78,132,22,6,low(g,-78,23,'#f6b660','#733938'),rim,3);
    p(g,'M-95-74H33M-95-69H33',null,'#ffdd95',1.3);
    if(!q.empty){
      traveller(g,'einar',-60,46,.625,t,on);
      traveller(g,'greta',2,40,.638,t,on);
    }
    p(g,'M-72-131Q-55-165-32-166H66Q84-165 102-141Q77-151 48-145L-20-145Q-54-144-72-131Z',low(g,-169,39,'#fffaff','#c9e0ec','#79b1df'),rim,2);
    p(g,'M-134-56L-77-79L121-67L111-33H-69Z',low(g,-80,48,'#f4c782','#904634','#553042'),rim,4);
    p(g,'M-115-53L-74-65L117-56M-71-75V-38M90-66L87-34',null,gilt,3);
    rr(g,-79,-44,171,18,5,low(g,-45,18,'#201329','#d79458','#3f1b33'),rim,3);
    rr(g,-123,-33,48,10,3,metal(g,-123,48),rim,2.4);
    for(const x of [-65,80])at(g,x,-34,1.11,q._tw?t*6:0,()=>{
      e(g,0,0,31,31,'#46263d',ink,3);e(g,0,0,24,24,'#413449',gilt,4);
      for(let i=0;i<4;i++)at(g,0,0,1,i*PI/4,()=>p(g,'M0-24V24',null,'#ac7757',3.5));
      for(let k=0;k<24;k++)at(g,0,0,1,k*PI/12,()=>line(g,[[0,-30],[3,-26]],'#d89d63',1.6));
      e(g,0,0,11,11,metal(g,-11,22),ink,2);bead(g,0,0,6,honey);
    });
    rr(g,-125,-86,23,31,6,gold,ink,3);glowAt(g,-111,-73,on?115:53,.67);
    if(on)glowAt(g,-32,-107,133,.54);
  };
  define('coveredCart',wagon,263,169);
  const sleigh=(g,q,t)=>{
    const on=q.s.light||q.s.fire;
    p(g,'M-98-32Q-38-84 33-91L115-126L91-16Z','#344577',ink,5);
    rr(g,-61,-74,120,19,4,low(g,-75,24,'#ffcd88','#93503e'),rim,2);
    if(!q.empty)traveller(g,'maren',-8,49,.672,t,on);
    for(const x of [-66,0,68])at(g,x,-21,1,0,()=>{
      p(g,'M-11-7H3L14 19H-2Z',metal(g,-9,22),rim,2);
      bead(g,3,12,3,honey);
    });
    p(g,'M-136-33Q-132-12-96-11H110M-108-7Q-101 2-77 2H103',null,rim,11);
    p(g,'M-136-33Q-132-12-96-11H110M-108-7Q-101 2-77 2H103M-61-22V0M68-20V0',null,'#be774e',5);
    p(g,'M-124-73Q-66-43 42-71L108-100L98-18H-82Z',low(g,-95,95,'#4186ac','#26356d','#131930'),rim,4);
    p(g,'M-107-61Q-53-30 49-62L103-86M-87-28H94',null,'#fff5bd',3.1);
    for(const dx of [-43,5,53])star(g,dx,-39,10,ice,.2);
    p(g,'M-116-61V-124L-69-115',null,gilt,5);
    for(const dx of [-104,-79])yoke(g,dx,-88,1.08,t);
    bead(g,-116,-50,14,honey);glowAt(g,-116,-50,67,.6);
    if(on)glowAt(g,-12,-97,129,.66);
  };
  define('bellSleigh',sleigh,258,136);

  function shelter(g,x,y,z){
    at(g,x,y,z,0,()=>{
      const b=NorthPaint.brush(g,61);
      for(const x of [-171,166]){
        b.pillar(x,-152,24,153);
        p(g,`M${x} -100 l${x<0?56:-56} -46`,null,ink,11);
      }
      const roof='M-202-176L-124-218H135L201-176L182-146H-192Z';
      p(g,roof,low(g,-217,76,'#40385a','#263560','#6d667d','#171234'),ink,4);
      for(let i=-6;i<=6;i++)line(g,[[i*18,-214],[i*31,-165]],'#96aad3',2);
      p(g,'M-203-178Q-154-222-112-221L31-224Q169-223 201-178Q104-197 70-187L-37-190L-98-177L-149-188Z',low(g,-229,46,'#fcfcff','#bad7f8','#82acdb'),ink,2.5);
      b.beam(-198,-163,396,19);
      for(let i=-6;i<=6;i++)at(g,i*30,-143,[1,.6+H.hash(i)*.95],0,()=>p(g,'M-4 0H5L0 27Z',ice));
      b.rosette(0,-194,17);
    });
  }
  function village(g,x,y,z,dark){
    at(g,x,y,z,0,()=>{
      const b=NorthPaint.brush(g,817);
      for(let j=0;j<2;j++)for(let i=-4;i<=4;i++){
        const h=64+b.rand()*56,roof=(i+j+6)%3;
        at(g,i*87+j*35,-65+j*75,1,0,()=>{
          const roan=['#8f5261','#cb8657','#be7759','#6f6880'][(i+4+j)%4];
          const side=dark?'#301f45':'#624354',timber=dark?'#271d38':'#402740';
          const wall=dark?'#48334d':roan;
          at(g,0,-h,1,0,()=>{
            b.fill(-46,0,92,h+16,low(g,0,h,side,wall,wall,side));
            b.fill(31,0,15,h,side);
            for(const x of [-43,30])rr(g,x,0,5,h,1,timber);
            if(roof!==1){
              p(g,'M-35 5L-7-39 29 5Z',wall,timber,3);
              p(g,'M-6-38V8M-33-3H22',null,timber,4);
              e(g,-6,-14,6,6,dark&&roof?gold:'#294664',timber,2);
            }
            if(roof===2){
              rr(g,19,-52,13,47,1,'#6e3f42',timber,2);
              for(let k=0;k<4;k++)line(g,[[20,-47+k*6],[31,-47+k*6]],'#d78e6d',1.4);
              rr(g,16,-55,19,6,2,ice,timber,1.4);
            }
            const slope=roof===1?'M-53 0L-23-36H28L55 0Z':
              'M-53 1L-7-48H11L55 1H29L-6-36L-38 1Z';
            p(g,slope,low(g,-48,50,'#a7cbea','#5277a1','#263b66'),timber,3);
            if(roof===1)p(g,'M-26-32L-35-4M29-33L39-3M-15-29L-23-3M18-24L20-3',null,'#264687',2);
            p(g,roof===1?'M-53-2L-27-35Q-19-41 30-36L54-2Q28-14 0-9T-53-2Z':
              'M-54 0L-11-49Q-6-54 15-48L56-2Q40 0 31-13L-6-41Q-35-4-54 0Z',
              low(g,-49,51,white,'#e5f3ff','#90b4d8'),'#d8f3ff',2);
            b.beam(-48,1,96,5);
            b.fill(-45,6,90,8,low(g,6,8,'#160f297a','#160f2900'));
            for(let k=0;k<2+(roof===1);k++){
              const x=(k-(roof===1?1:.5))*24-5,warm=dark&&H.hash(405+i*7+j*41+k)<.76;
              rr(g,x-9,15,18,27,3,'#45283d',timber,2);
              rr(g,x-6,17,12,21,2,warm?low(g,17,21,'#ffad4b','#fff7c9'):'#274468');
              line(g,[[x-7,25],[x+7,25]],timber,1.4);
              line(g,[[x,17],[x,39]],timber,1.4);
              rr(g,x-11,39,22,4,2,ice);
              if(warm)glowAt(g,x,28,32,.55);
            }
          });
          p(g,'M-49 7Q-17-11 18 0Q49-7 50 10V20H-49Z','#abc4e3');
        });
      }
    });
  }
  function west(g,style){
    const dark=style!=='day',b=NorthPaint.brush(g,72);
    b.sky(dark);
    P.hill(g,183,43,4,dark?'#444e83':'#709ed1');
    P.hill(g,212,47,6,dark?'#303e65':'#74b5dd');
    village(g,332,338,.94,dark);
    for(let i=0;i<20;i++)b.pine(699+b.rand()*900,268,.5+b.rand()*.7,b.rand());
    b.fill(0,284,1600,616,b.vert(285,615,...(dark?['#65759e','#96b1d2','#6986ae','#173052']:['#9cb8dd','#d0ebff','#bfd7fc','#5276a2'])));
    for(const [d,col] of [
      ['M1643 294Q997 273 844 342Q757 400 978 474L1670 470L1650 663Q391 544 105 320L330 291Q595 383 756 342Q905 236 1568 249Z','#7994b9'],
      ['M-22 407Q394 496 799 431L1598 475V440Q1032 433 819 406Q490 343 255 320Z','#c8dee1']]){
      p(g,d,col+'66',dark?'#99afd2':'#c7daf6',7);
    }
    // 厚い雪を押し分けた轍。路肩の盛り上がりと車輪の溝を別々に描く。
    for(const [d,n] of [['M1599 580Q997 571 680 432Q584 351 289 310',1],['M1580 318Q1000 297 667 356Q529 378 289 310',.58]]){
      for(const side of [-1,1])at(g,0,7+side*17*n,1,0,()=>{
        for(const [dy,w,col] of [[6,18,'#34487535'],[-2,15,'#ebfaff6e'],[-4,5,'#faffff96'],[0,1.3,'#6c87b049']])
          at(g,0,dy*n,1,0,()=>p(g,d,null,col,w*n));
      });
    }
    for(let k=0;k<29;k++){
      const x=456+k*39,y=419+Math.sin(k*.092)*179+(k%2?8:-3),r=.36+k*.023;
      at(g,x,y,r,.4+.26*cos(k*.13),()=>{
        e(g,0,0,11,5,'#55719875','#ddf3ffb5',1.5);
        e(g,-14,0,3.5,4,'#506b9180');
      });
    }
    for(let i=0;i<220;i++){
      const x=b.rand()*1600,y=282+b.rand()*433;
      e(g,x,y,3+b.rand()*27,b.rand()*2,'#f9ffff37',null,0,.04);
    }
    for(let i=0;i<13;i++)b.pine(b.rand()*374,430+b.rand()*68,1+b.rand()*2,b.rand());
    for(let i=0;i<15;i++){
      let x=780+i*67,y=405+30*sin(i*.46);
      rr(g,x,y-26,10,43,3,'#744352',rim,1.7);e(g,x+5,y-25,8,4,ice);
      p(g,`M${x} ${y-9}l67 ${14*cos(i*.46)}`,null,ink,4);
    }
    for(const [x,y,z] of [[992,534,1],[830,341,.87]])at(g,x,y,z,0,()=>{
      e(g,0,10,75,15,'#44548caa');b.pillar(0,-20,34,68);
      rr(g,-84,-12,168,19,4,metal(g,-84,168),rim,3);
      p(g,'M-87-12Q-72-28-23-15H62Q112-10 90-3Q42-9-87-4Z',ice);
    });
    shelter(g,1189,344,.82);shelter(g,1361,565,1.05);
    // 西口の灯りの奥は、市の屋根と飾り。二台が来る前から店は開いている。
    b.fill(0,0,1600,900,b.vert(118,475,'#bde0fb06',dark?'#7298c54c':'#ddf4ff25','#cceaff00'));
    for(let row=0;row<2;row++){
      for(let i=0;i<12;i++){
        const x=373+i*28, y=144+33*row+35*sin(i*.265);
        if(i<11)line(g,[[x,y],[x+28,y+9*cos(i*.265)]],rim,2);
        star(g,x,y+8,9,gold,.21);
        if(dark)glowAt(g,x,y+9,39,.75);
      }
    }
    b.finish();
  }
  const nearWindow=290;
  // 二方から見る寮。厚い雪庇と破風、窓台の下の方杖を共通にする。
  function gable(g,width,top,height,half){
    at(g,0,top,[width/160,height/80],0,()=>{
      const slope='M-169 4L0-78L169 4';
      p(g,slope,null,'#120e25',20);p(g,slope,null,'#965944',12);
      p(g,'M-163 9L0-68L164 10',null,'#eab87b',2.4);
      p(g,'M-173 4L-18-77Q-3-89 16-80L175 2L131-9Q119-5 107-20Q86-18 66-39L5-66Q-47-34-66-41Q-83-26-109-21Q-119-8-147-6Z',
        low(g,-80,83,white,'#d3eeff','#81a0ce'),'#bed6ee',2.1);
      for(const s of [-1,1])at(g,0,0,[s,1],0,()=>{
        p(g,'M111-18L115-1L119-16M137-8L140 19L144-6',ice);
        p(g,'M18-58L57 2M91-22L76 0',null,'#b28258',4.5);
      });
    });
    for(const s of [-1,1])at(g,s*(width-22),top+6,[s,1],0,()=>{
      rr(g,-6,0,13,145,2,metal(g,-6,13),ink,2.4);
      p(g,'M-8 21L-23 42M-7 83L-38 115M-7 110L-30 139',null,'#130f2a',6);
      p(g,'M-10 22L-24 42M-9 84L-39 115',null,'#cc8b5a',2.5);
    });
    rr(g,-half-6,top+4,half*2+12,74,10,'#120e28');
  }
  function dorm(g,dark){
    const b=NorthPaint.brush(g,406), d=b.arch(1197,35,257,404);
    mask(g,d,()=>{
      b.sky(dark);
      b.fill(770,323,725,126,b.vert(323,120,'#7693b7','#3f5888','#89b3d6'));
      village(g,1102,395,.46,dark);
      for(let i=0;i<14;i++)b.pine(813+b.rand()*640,410,.33+b.rand()*.44);
      // 廊下の向こうの窓と、さらに高い塔の窓。天窓の明かりは独立。
      at(g,1058,nearWindow+9,1,0,()=>{
        p(g,'M-142 128V-47L0-90 123-52V127Z',b.horiz(-133,240,'#172544','#48335a','#172442'),ink,4);
        gable(g,128,-49,53,77);
        b.beam(-123,25,238,12);
        p(g,'M-114 40Q-35 21 7 33T107 34L74 44Q28 36-30 42Z',ice);
        rr(g,-77,-42,154,65,9,'#172038',gilt,4);
      });
      at(g,1309,243,1,0,()=>{
        b.pillar(0,-87,167,376);
        p(g,'M-115-74L0-236L115-74Z',b.horiz(-113,227,'#114069','#88abed','#304574','#0e2046'),ink,4);
        p(g,'M-58-88L0-229L65-88M0-214V-90',null,'#203254',4);
        p(g,'M-113-82L0-236L112-82L50-143L6-213Q-2-193-22-177L-43-152L-69-124Z',ice);
        for(let j=0;j<9;j++){
          const y=-69+27*j;
          line(g,[[-82,y],[82,y]],'#1b143f6c',2.4);
          line(g,[[-82,y+2],[82,y+2]],'#fff6cd32',1.6);
          for(let i=0;i<3;i++){
            const x=-69+(j%2)*29+i*51;
            line(g,[[x,y],[x,y+27]],'#1e18346c',2.2);
          }
        }
        b.beam(-102,-91,204,18);
        p(g,'M-82-73H82V-54L-82-68Z','#160e2966');
        b.beam(-89,33,178,10);
        rr(g,-76,-38,152,69,14,'#16213e',gilt,4);
        e(g,0,-72,15,16,gold,ink,3); glowAt(g,0,-72,89,.98);
      });
    });
    b.molding(d,37,true);b.beam(920,447,556,29);
    b.rosette(1197,93,21);
  }
  A.firstSnow=(g,s)=>{
    // ガラスの同じ一枚の中で、屋根の雪だけが増えていく。
    mask(g,'M815 254H994V426H815Z',()=>at(g,909,345,.62,0,()=>{
      const b=NorthPaint.brush(g,572);
      b.pillar(0,-26,133,208);
      p(g,'M-92-18L0-140L92-18Z',shine(g,-90,177,'#352244','#7c638f','#365083','#191835'),ink,4);
      p(g,'M-57-24L0-137L55-24M0-135V-16',null,gilt,3);
      b.beam(-90,-26,180,19);
      const k=H.clamp((s-9)*.2,0,1);
      if(k)p(g,'M-93-18L0-140L92-18M-85-27H85',null,ice,12*k);
      p(g,'M-28 76V37A28 28 0 0 1 28 37V76Z',low(g,21,57,gold,'#ffab41'),ink,4);
      p(g,'M0 10V75M-29 40H29',null,ink,5);
      glowAt(g,0,43,108,.63);
    }));
  };
  // 窓と西口の専用静止層は表示中の一面だけを持つ。
  A.plate=async(id,style)=>{
    if(id==='tw7'&&style==='dawn')return WinterGrounds.prepare(id,'watch');
    if(id!=='west'&&!style?.startsWith('signal'))return WinterGrounds.prepare(id,style);
    const result=P.canvas(1600,900),g=result.getContext('2d');
    g.lineCap=g.lineJoin='round';
    if(id==='west')west(g,style);
    else{
      g.drawImage(await WinterGrounds.prepare('lounge','day'),0,0);
      if(style==='signal'){g.fillStyle='#1424576e';g.fillRect(0,0,1600,900);}
      dorm(g,style==='signal');
    }
    return result;
  };
  function group(g,stars,x,y,z,t){
    if(!Array.isArray(stars))return;
    stars.forEach((s,i)=>{
      const h=y-(s.fly||s.up?36:0)*z;
      at(g,x+(i-1)*113*z,h,z,0,()=>{
        p(g,'M0-91V-170',null,'#493454',3);p(g,'M0-91V-170',null,gilt,1.2);
        paper(g,s,t+i);
      });
    });
  }
  function corner(g,q){
    if(!q)return;
    const on=q.s.light||q.s.fire,h=w.F('passed1')||on,far=w.F('passed2')||on;
    for(const [d,lit] of [['M1588 574Q1005 570 680 432Q584 351 289 310',h],['M1550 318Q1000 297 667 356Q529 378 289 310',far]]){
      for(const y of [0,15])at(g,0,y,1,0,()=>{
        p(g,d,null,'#39517b60',9);at(g,0,4,1,0,()=>p(g,d,null,'#dcf4ff8c',2.5));
      });
      g.save();g.setLineDash([21,9,4,10]);g.lineDashOffset=-7;
      for(const y of [0,15])at(g,0,y,1,0,()=>{p(g,d,null,'#323b654a',5);if(lit)p(g,d,null,'#fff3aa',2.5);});
      g.restore();
    }
    if(on)at(g,750,553,[1,.35],0,()=>glowAt(g,0,0,315,.51));
    // 轍とは別に、奥の矢印の光はそりに届く前に雪の左斜面で止まる。
    const snow=w.g('roadSnow'),arrow=w.g('arrowFar');
    if(snow&&!snow.s.hid&&arrow&&!w.F('passed2')&&C.arrive(w,2)==='blocked'){
      const x=arrow.x+51,y=arrow.y-36,dx=snow.x-x-28,dy=snow.y-y-50;
      at(g,x,y,1,0,()=>{
        p(g,`M0 -8L${dx+6} ${dy-18}l-17 34L0 8Z`,lg(g,0,0,dx,dy,'#ffba591c','#ffdc72c0'));
        glowAt(g,dx-2,dy-2,37,.83);
        p(g,`M${dx-11} ${dy+12}q8-19 21-25`,null,'#fffaac',5);
      });
    }
  }
  // 遠くの寮は丸・月・星。足元の光は、それぞれの小窓から落ちる。
  function lens(g,t){
    const signal=w.F('signal')||0, dark=C.night(w);
    const start=w.F('answered');
    if(!signal||!dark)return;
    at(g,816,264,1,0,()=>{
      const b=NorthPaint.brush(g,84);
      p(g,'M-328 160Q-255 54-19 62Q226 33 311 138Q63 177-328 160Z',low(g,61,100,'#d4edff','#718ec2','#15264800'));
      for(let i=0;i<5;i++)for(const s of [-1,1])b.pine(s*(133+28*i),109+.9*i,.38+b.rand()*.38);
      p(g,'M-169 111V-46L8-122 155-46V111Z',b.horiz(-150,304,'#2b264b','#684869','#193351'),ink,5);
      gable(g,165,-44,88,124);
      b.rosette(3,-77,19);
      rr(g,-126,-46,251,113,17,'#183359',gilt,4);
      strip(g,signal,0,6,218);
      at(g,-157,82,.39,0,()=>{
        if(!start)return WinterPeople.draw(g,'pupilB',t,'awake');
        mask(g,'M-76-315H76V-184H31L28-99H56V0H-56V-99H-28L-31-184H-76Z',
          ()=>WinterPeople.draw(g,'pupilB',t,'happy'));
        for(const side of [-1,1])at(g,side*24,-163,[side,1],side*(.18+.27*sin(t*7)),()=>{
          for(const [col,r] of [[ink,25],['#384777',19]])p(g,'M-2 0L43-32L50-75',null,col,r);
          p(g,'M38-61L58-58M39-66L59-63',null,gilt,3);
          e(g,51,-82,12,16,'#fee1ab',ink,4);
        });
      });
      b.beam(-183,70,357,17);
      p(g,'M-207 112Q-183 98-98 109T45 106T171 103L188 122H-210Z',low(g,96,29,'#f3fbff','#92a4ce','#7488bf70'));
      if(start)group(g,w.F('stars'),0,111,.37,t);
    });
    for(const id of C.lamps){
      const q=w.g(id);
      if(!q || !shining(q))continue;
      at(g,q.x,q.y+36,[1.45,.48],-.04,()=>shape(g,q.d.bit>>1,0,0,38,true));
    }
  }
  // 二層正面の戸。柱の間に納め、奥のびんの棚とは独立に描く。
  function bellDoor(g,opened){
    at(g,800,401,1,0,()=>{
      const arch='M-143 0V-142Q-143-219 0-249Q143-219 143-142V0Z';
      const leaf='M-127 0V-141Q-127-207 0-232Q127-207 127-141V0Z';
      const b=NorthPaint.brush(g,42);
      // 柱のあいだの石のまぐさ。旧壁の星は半端にのぞかせない。
      p(g,'M-142-214Q-109-250-80-260L0-235L80-269Q116-255 142-219V-85H-142Z',
        low(g,-252,174,'#161933','#33334b','#535274'),ink,3);
      p(g,arch,shine(g,-143,286,'#8a7990','#4a465e','#312344'),ink,5);
      p(g,'M-136 0V-142Q-136-212 0-240Q136-212 136-142V0',null,gilt,2.3);
      for (const side of [-1,1])at(g,0,0,[side,1],0,()=>{
        for(let i=0;i<4;i++)line(g,[[127,-i*35-30],[144,-i*35-30]],ink,1.7);
        p(g,'M101-193L115-207M53-217L60-231',null,ink,1.8);
      });
      p(g,leaf,'#171631',ink,4);
      if(opened)mask(g,leaf,()=>{
        for(let i=6;i>=0;i--){
          const x=-126+6*i*i,y=-28-i*20;
          p(g,`M${x} ${y}L127 ${y-7}v25H${x}Z`,low(g,y-7,27,'#857b93','#322f58'),ink,2);
          line(g,[[x,y],[127,y-7]],'#dbcbaa',1.7);
        }
        glowAt(g,112,-171,89,.42);
      });
      g.save();
      if(opened){g.clip(P.path(leaf));g.translate(-127,0);g.transform(.28,-.09,0,1,0,0);g.translate(127,0);}
      mask(g,leaf,()=>{
        p(g,leaf,low(g,-220,220,'#321935','#803e39','#492039'));
        for(let i=0;i<9;i++){
          const x=i*28-126;
          const col=['#613344','#62283a','#743440'][i%3];
          rr(g,x,-235,28,236,2,shine(g,x,28,col,'#874740',col),ink,1.8);
          line(g,[[x+2,-228],[x+2,0]],'#dda25f87',1.2);
          for(let j=0;j<4;j++){
            const a=x+6+H.hash(i*8+j)*16,h=-205+j*47;
            p(g,`M${a} ${h}q-5 21 1 42`,null,'#37173685',.95);
          }
        }
        p(g,leaf,null,'#190c2677',15);
        for(const y of [-147,-39]){
          p(g,`M-128 ${y-6}H-67l14 6 -14 6H-128Z M128 ${y-6}H67l-14 6 14 6H128Z`,
            low(g,y-6,12,'#b6a6a2','#594959','#35283f'),ink,2);
          for(const x of [-114,-74,74,114])bead(g,x,y,3.3,honey);
        }
        // 四つの座金を支える帯鉄と、内側に落ちる影。
        rr(g,-126,-122,252,40,4,low(g,-122,40,'#aa8190','#36314a','#241c37','#685062'),ink,3);
        p(g,'M-125-119H125M-125-86H125',null,'#ffc27b',1.5);
        for(const x of [-116,-57,0,57,116])bead(g,x,-102,3,honey);
        for(const x of [-87,-29,29,87])at(g,x,-102,1,0,()=>{
          p(g,'M-17-15L0-25 17-15V14L0 26 -17 14Z',metal(g,-17,34),ink,2.5);
          e(g,0,0,14,17,low(g,-18,36,'#7a4236','#e6963a','#ffe68f'),rim,1.5);
          const hole='M-3 0A6 6 0 1 1 3 0L5 10H-5Z';
          p(g,hole,'#170d29','#ffda81',1.6);
          p(g,'M-4-1Q-7-11 2-10M-4 9L-2 1',null,'#83422f',2.2);
          p(g,'M-9-10Q-5-16 2-15',null,gold,1.8);
        });
      });
      g.restore();
      b.beam(-148,-4,296,12);
      p(g,'M-16-246L0-257 16-246 10-224 0-216 -10-224Z',metal(g,-16,32),rim,2);
      bead(g,0,-238,7,'#5ddada');
    });
    // 一列目は既設棚。上段だけ奥に一段上げ、落ちた後にも板を残す。
    at(g,789,430,1,0,()=>{
      for(const x of [-106,106])rr(g,x,-1,7,44,2,'#573039',ink,2);
      p(g,'M-117-5H116L123 2H-123Z','#b88051',ink,1.6);
      rr(g,-123,2,246,9,2,low(g,2,9,'#e5a05b','#8d4c3d','#3f2639'),ink,1.8);
      for(const x of [-106,0,106])bead(g,x,6,2.7,honey);
    });
  }
  // 落とし物のかご。品を挟んで取っ手と手前の編み地を描き分ける。
  function basket(g,front){
    at(g,578,580,1,0,()=>{
      if(!front){
        e(g,4,46,112,15,'#120c2a70');
        const handle='M-102 0C-81-155 78-150 102 0';
        p(g,handle,null,ink,13);
        p(g,handle,null,shine(g,-90,180,'#bb7246','#ffdc8c','#aa6239'),8);
        p(g,'M-80-64C-58-103-19-111 0-110',null,gold,1.6);
        e(g,0,-4,108,23,low(g,-28,47,'#62373c','#30162b'),'#d19554',6);
        return;
      }
      const body='M-110-6Q0 30 110-6L95 37Q0 61-95 37Z';
      p(g,body,shine(g,-110,220,'#80412f','#d79257','#ba7045','#612d31'),ink,3);
      mask(g,body,()=>{
        for(let i=-11;i<=11;i++){
          line(g,[[i*10,-7],[i*8,55]],'#552835',3);
        }
        for(let i=-6;i<=6;i++){
          for(let j=0;j<6;j++){
            const x=(i*2+(j%2))*9.5,y=j*7+14-x*x*.0014;
            p(g,`M${x-9} ${y}q10 6 19 0`,null,'#663127',4);
            p(g,`M${x-8} ${y-1}q10 4 17 0`,null,'#ffcc7b',2);
          }
        }
      });
      p(g,'M-109-6Q0 30 109-6',null,rim,12);
      p(g,'M-109-6Q0 30 109-6',null,'#d49356',8);
      for(let i=-13;i<=13;i++){
        const x=i*8,y=12-.00152*x*x;
        line(g,[[x-3,y+3],[x+3,y-3]],'#793e32',2.6);
        line(g,[[x-1,y+3],[x+4,y-2]],'#fee19c',1.6);
      }
      for(const x of [-102,102])bead(g,x,-3,6,honey);
      p(g,'M-19 11Q-24 26-6 23L-16 42L0 33L12 44L9 22Q23 28 19 10L0 17Z','#ad3e43',rim,2);
      bead(g,0,19,5,'#8ae4db');
    });
  }
  function table(g,x,y,z){
    const b=NorthPaint.brush(g,125);
    at(g,x,y,z,0,()=>{
      for(const s of [-1,1])b.pillar(s*174,18,29,47,true);
      p(g,'M-194-28H194L224 6H-224Z',b.vert(-29,35,'#97593a','#ffc57d'),ink,3);
      b.beam(-224,5,448,18);
      p(g,'M-135-27H135L167 4V44L149 57L131 44H-170V4Z',b.vert(-27,85,'#6f223e','#cf4c45','#832545'),rim,2.5);
      p(g,'M-165 36H126L149 48L164 38',null,gilt,3);
    });
  }
  function bowl(g,x,y,z,t,lid=false,place=0){
    at(g,x,y,z,0,()=>{
      e(g,0,3,53,8,'#21123163');
      e(g,0,3,22,5,low(g,-1,10,'#9a7b6d','#e8d2aa'),rim,2);
      p(g,'M-43-28Q-32 5 0 2Q34 5 43-28Z',shine(g,-42,84,'#b58570','#fff7d9','#e6cdad','#917080'),ink,3);
      p(g,'M-36-14Q0 0 36-14',null,'#187289',4);
      p(g,'M-31-10Q-23-2-12-2',null,'#fff6dc',1.8);
      e(g,0,-27,44,11,'#fffcdf',rim,3);
      p(g,'M-35-22Q-42-29-23-34',null,white,2.5);
      p(g,'M-38-22Q0-11 38-22',null,'#daa156',1.3);
      e(g,0,-27,37,7,low(g,-34,14,'#ba501f','#f69941','#ffd076'));
      for(let i=0;i<4;i++){
        const x=-24+15*i+H.hash(place+12*i)*4,y=-29+H.hash(7*place+i)*5;
        e(g,x,y,5,2.4,(i+place)%3?'#ffe890':'#dd6431');
        e(g,x+4,y-1,3,1.7,'#667e30',null,0,.31*sin(x));
      }
      p(g,'M-29-29Q-25-32-12-31',null,'#fffdd0',1.4);
      e(g,-20+place*5,-13,4.5,1.6,'#ffffedbd');
      if(lid){
        e(g,0,-33,38,15,'#ffecad',rim,2);
        bead(g,0,-49,7);
      }else steam(g,0,-41,t);
    });
  }
  function supper(g,t){
    // 奥の四人の足を卓の向こうへ。五つ目の器はロッタが用意してから置く。
    e(g,800,604,407,34,'#170e264d');
    at(g,800,548,[1.75,1.15],0,()=>table(g,0,0,1));
    for(const [i,x] of [543,697,862,1017].entries()){
      const y=529+[1,-1,3,0][i], side=i===0||i===2?-1:1;
      e(g,x,y+8,64,10,'#47192980');
      e(g,x,y+5,57,10,low(g,y-4,20,'#ffeac2','#b48867'),rim,2);
      e(g,x,y+4,52,8,null,'#fff7dc',1.6);
      bowl(g,x,y,.92,t+x,false,i);
      at(g,x+side*55,y-15,[side*.9,.9],[.5,-.35,.27,-.48][i],()=>{
        p(g,'M-1 0L-3 31Q0 36 3 31L1 0Z',shine(g,-3,6,'#915338','#ffd990','#994e3e'),ink,1.8);
        e(g,0,-4,6.6,9,low(g,-13,18,'#f9d398','#934636'),rim,1.7);
        e(g,0,-5,4.6,6.4,low(g,-12,12,'#844232','#eead67'));
        p(g,'M-4-4Q-3 1 1 1',null,'#f6d997',1.1);
      });
    }
    if(A.served){
      const f=H.ease(A.served());
      at(g,1121,540-42*(1-f),.91,0,()=>{
        g.globalAlpha*=f;bowl(g,0,0,1,t,true);
      });
    }
  }
  function steam(g,x,y,t){
    for(let i=0;i<4;i++){
      const u=(i*.25+t*.36)%1;
      at(g,x+12*sin(6*u+i),y-u*76,1+.26*u,0,()=>p(g,'M0 0Q14-18 0-24T0-51',null,P.a(white,.51*sin(PI*u)),4.1));
    }
  }
  function shop(g,t){
    const b=NorthPaint.brush(g,229),festival=w.step!=='e1'&&w.step!=='e1b'&&w.step!=='e1c';
    at(g,w.step==='j3'?741:1169,188,1,0,()=>{
      e(g,0,303,201,21,'#100d297a');
      for(const s of [-1,1]){
        b.pillar(s*151,-32,20,334,true);
        rr(g,s*151-16,282,32,20,3,metal(g,s*151-16,31),ink,2);
        rr(g,s*151-13,-31,26,117,5,low(g,-32,120,'#170e2de8','#110e2100'));
      }
      b.beam(-173,-12,346,29);
      p(g,'M-174 -33L-124 -80H131L178 -33L157 19H-150Z',low(g,-47,62,'#19112e','#6d3d48'),ink,3);
      // ひさしの垂れ布。裏地、折り目、縁取りの順で夜の灯りを拾う。
      p(g,'M-168 7H168L155 34Q0 16-155 34Z','#110d2b90');
      for(let i=-4;i<=4;i++)at(g,35*i,0,1,0,()=>{
        const col=i%2?['#591f36','#ca4642','#9b2639','#541736']:['#96554a','#ffe0a2','#ecb068','#9b5f53'];
        p(g,'M-18-47H18V8Q0 34-18 8Z',shine(g,-18,36,...col),rim,1.8);
        p(g,'M-15 6Q0 27 15 6M-12-24V1',null,i%2?'#e78f66':'#fff2b9',1.6);
      });
      const hem='M-175-27Q-129-44-76-32Q-18-42 39-26Q70-16 94-28Q124-35 144-22Q163-16 176-26';
      p(g,hem+'L157-6Q122-20 96-13Q50-7 8-16Q-71-27-159-11Z','#1e173371');
      p(g,hem+'L174-15Q151-7 129-19Q113-26 95-18Q55-2 23-17Q-20-26-76-23Q-121-31-173-16Z',
        low(g,-38,29,'#456a9f','#799ac9','#e2edf9'),ink,2.2);
      p(g,hem+'Q172-44 146-56Q131-85 108-82Q78-90 35-83Q6-91-53-81Q-137-94-154-54Q-177-45-175-27Z',
        low(g,-89,74,'#d7eeff','#96b7db','#9db7e4','#dae9fc'),ink,2.6);
      p(g,'M-157-46Q-130-90-52-72Q3-86 43-74Q130-93 159-43Q116-61 75-45Q8-36-60-53Q-132-61-157-46Z',
        low(g,-90,51,'#fffdf1','#daedff','#a5c2e000'));
      p(g,hem,null,'#e6f8ff',2.4);
      for(const x of [-147,-123,-67,-14,114,138]){
        const y=-29+6*cos(x*.05);
        p(g,'M'+x+' '+y+'l6 0 -3 '+(13+16*H.hash(x+187))+'Z',ice,'#426388',1);
      }
      if(festival)glowAt(g,0,24,186,.27);
      group(g,w.F('stars'),0,129,.71,t);
      if(!festival)return;
      table(g,0,262,.7);
      for(let i=-2;i<3;i++)at(g,i*43,249,1,.1*i,()=>{
        e(g,0,0,23,13,'#cc753b',rim,2);
        p(g,'M-13-5L-7 1M-3-6L3 0M7-5L13 1',null,white,3);
      });
    });
  }
  function villageTable(g){
    const b=NorthPaint.brush(g,491);
    e(g,817,681,467,28,'#100d2699');
    for(const x of [462,1162]){
      b.pillar(x,650,41,54,true);
      rr(g,x-28,682,56,11,4,metal(g,x-27,54),rim,3);
    }
    p(g,'M382 640H1246L1241 660Q1206 660 1189 674H441Q422 662 391 660Z',
      low(g,640,35,'#603146','#b97045','#64323e','#281b33'),ink,5);
    for(const y of [644,651,668])line(g,[[422,y],[1206,y]],y===651?'#633241':gilt,2.1);
    for(let i=0;i<5;i++)bead(g,465+i*175,655,6,i%2?gold:ice);
    p(g,'M464 361H1175L1246 641H382Z',low(g,364,282,'#653649','#80422d','#9d573a','#473047'),ink,6);
    p(g,'M464 366H1173L1235 633H394Z',null,gilt,4);
    const lit=w.F('village_lit');
    const h=C.HOMES.map(id=>w.g(id));
    for(const [l,r] of [[0,1],[1,2],[2,3],[3,4],[4,8],[8,7],[7,6],[6,5],[5,0],[1,6],[3,7]]){
      const a=h[l],b=h[r];if(!a||!b)continue;
      const pts=[[a.x,a.y],[b.x,b.y]];
      line(g,pts.map(([x,y])=>[x,y+2]),'#e3a765',14);
      line(g,pts,ink,12);line(g,pts,lit||a.s.light&&b.s.light?'#ffe491':'#bb8154',7);
      if(lit)line(g,pts,'#fffad6',2);
    }
    for(const q of h)if(q&&!q.s.hid){
      const {x,y}=H.objects.pos(q);
      e(g,x+4,y+1,49,10,'#24122d88');e(g,x+3,y-1,35,7,'#10092877');
    }
  }
  // 初めての夕暮れ。昼夜を同じ円形の石畳に重ねる。昼の噴水は絵だけで選択対象には加えない。
  A.twilight=async()=>{
    const day=await A.plate('court','day');
    const d=H.thing('icefountain','icefountain',800,502);
    const fountain=H.laws.make(d,d.id);Object.assign(fountain.s,d.st);
    return {day,w:170,h:250,u:0,draw(g,door,t){
      const v=this.u, progress=H.ease(H.clamp((v-.22)*2.05,0,1));
      const shine=sin(PI*progress);
      if(progress<1){
        const info=H.objects.info(fountain);
        info.o.dark=v>.38;
        g.save();g.globalAlpha*=1-progress;
        at(g,0,-46,.968,0,()=>H.objects.draw(g,fountain,t,info));
        g.restore();
      }
      if(progress>0){
        g.save();g.globalAlpha*=progress;
        H.objects.draw(g,door,t);g.restore();
      }
      if(shine>0&&!H.opts.calm){
        glow(g,0,-108,204,'#a3ceff',shine*.84);
        for(let i=0;i<24;i++){
          const u=(H.hash(i+204)+progress*.77)%1;
          const x=cos(i+u*2)*92,y=-20-249*u;
          star(g,x,y,(4+4*H.hash(i))*shine*sin(u*PI),i%2?gold:white,u);
        }
      }
    }};
  };
  function paving(g,style){
    const q=A.dusk;
    if(q){
      q.u=q.start?H.clamp((performance.now()-q.start)*H.speed/(1620*(H.opts.fast?.45:1)),0,1):0;
      g.save();
      g.globalAlpha*=1-H.ease(H.clamp(q.u*1.25,0,1));g.drawImage(q.day,0,0);
      g.restore();
      g.fillStyle=low(g,0,470,'#dc647113','#fc945c53','#ffd19900');
      g.save();g.globalAlpha*=sin(q.u*PI);g.fillRect(0,0,1600,470);g.restore();
    }
    const a=q?q.u:style==='day'?0:1;
    at(g,800,507+14*a,[1,.295],0,()=>{
      e(g,0,13,137,135,P.a('#23315c',.19+.32*a));
      e(g,0,0,134,134,P.mix('#d8e5ec','#3e4b74',a),'#546188',3.4);
      e(g,0,0,120,120,null,P.mix('#91acc0','#ddb581',a),3.6);
      for(let i=0;i<18;i++)at(g,0,0,1,PI*i/9,()=>line(g,[[0,119],[0,132]],'#46507d',2.8));
      for(const x of [-94,0,94]) star(g,x,x?82:124,11,P.mix('#7f94af',gold,a));
    });
  }
  // 会話中も世界の状態を直接読む。点灯予告や別の場面で保存した印とは分けている。
  let echo=0,replied=0,since=-1,firstTime=0;
  A.under=(g,t,style)=>{
    const id=W.place,step=w.step;
    if(C.night(w)&&!C.places[id]?.tower&&!['night','lit','festival','storm','signal'].includes(style)){
      g.fillStyle=low(g,25,678,'#091746ae','#24356f84','#4d42754c');g.fillRect(0,0,1600,900);
      if(id==='lounge')glowAt(g,801,428,472,.47);
    }
    if(W.fighting)return;
    if(id==='court')paving(g,style);
    if(id==='west'){
      corner(g,w.g('westPole'));
      // 先着側も乗客を待機させる。どちらを先に通しても、同じ停車位置から降りる。
      for(const [id,key,draw] of [['sledge','passed2',sleigh],['wintercart','passed1',wagon]]){
        if(step==='j2'&&A.stop&&w.F(key)&&!w.g(id)){
          const [x,y,z]=A.stop[id];
          at(g,x,y,z,0,()=>{
            e(g,0,1,129,13,'#27345d66');
            draw(g,{s:{},empty:A.disembarking(id)},t);
          });
        }
      }
    }
    if(style?.startsWith('signal')){
      const current=C.lights(w);
      if(current!==echo){echo=current;since=t;}
      const delta=(t-since)*H.speed;
      if(delta>.52||H.opts.calm)replied=echo;
      strip(g,delta>.17?echo:replied,1058,nearWindow,137);
      strip(g,replied,1309,241,140);
      if(step!=='o4')table(g,1118,545,1.04);
    }else{since=t;echo=replied=0;}
    if(id==='lounge'){
      // 旧談話室は星空が原画に含まれる。昼のみカーテンの開口内に冬空を戻す。
      if(style==='signalDay'||style!=='signal'&&!C.night(w))for(const x of style==='signalDay'?[288]:[288,1312])at(g,x,0,1,0,()=>{
        mask(g,'M-38 140H38Q47 201 74 288L60 359H-60L-74 288Q-47 201-38 140Z',()=>{
          g.fillStyle=low(g,140,218,'#709eda','#bae2ff','#fbfbeb');g.fillRect(-83,135,166,232);
          p(g,'M-91 309Q-50 244-8 286Q53 241 89 292V361H-85Z',low(g,266,95,'#bdd6f1','#5781aa'));
          for(let j=-6;j<=6;j++){
            const h=267+j*32;
            line(g,[[-82,h-82],[82,h+82]],'#4a6d8e4d',1.7);
            line(g,[[-82,h+82],[82,h-82]],'#4a6d8e4d',1.7);
          }
          rr(g,-4,138,8,225,2,metal(g,-4,8),rim,1);
          rr(g,-91,285,182,8,2,gilt,rim,1.7);
        });
      });
      if(step==='o4'&&!B.actor)supper(g,t); // 背景だけを見る制作室
      if(['x1','x1b','x2','xx'].includes(step))group(g,w.F('stars'),552,236,.65,t);
    }
    if(id==='class'&&w.F('q_reading2')&&!B.holdBoard){
      rr(g,557,152,499,185,10,low(g,152,185,'#19473e','#28574d','#113435'),'#c9ebd5',2);
      letter(g,'春は？',790,224,41,white);letter(g,'雪に花はさく？',807,289,36,ice);
      p(g,'M927 205V245M899 220L955 233M907 247L947 204M657 223V248L670 252M646 231L668 230',null,white,3);
      for(let i=0;i<5;i++)at(g,656,204,1,2*PI*i/5,()=>e(g,0,-12,7,11,'#ffc6b5'));
      e(g,656,204,7,7,'#fff1b3');
    }
    if(id==='class'&&(step==='x2'&&(A.seated||A.walkToSeat?.()>.48)||step==='xx')){
      const boy=w.g('nils'),n=boy&&H.objects.pos(boy);
      if(n)at(g,n.x+(step==='x2'&&!A.seated?69*(1-A.walkToSeat()):0),n.y,1,0,()=>{
        const b=NorthPaint.brush(g,141);
        for(const s of [-1,1])b.pillar(s*38,-82,12,82);
        rr(g,-44,-148,88,62,16,low(g,-148,62,'#996043','#592540'),ink,4);
        p(g,'M-39-89H39L49-67H-49Z','#d0925f',rim,3);b.beam(-49,-67,98,12);
      });
    }
    if(id==='court'&&step==='w2'&&w.F('f_snowball')){
      for(let i=0;i<6;i++)at(g,719+i*27,610-23*(i%2),1,.76*sin(i*7),()=>{
        knit(g,{kind:['mittenL','woolHat','mittenR'][i%3],s:{wet:1},d:{owner:C.owners[i%3]}},t);
      });
    }
    if(id==='court'&&step==='j4'&&w.s('nils').hid){
      const n=G.box(w.g('nils'));
      for(const s of [-1,1])at(g,n.x+s*25,n.y+s*8,1,.33*s,()=>{
        if(A.footsteps&&A.footsteps()<(s<0?.18:.62))return;
        // 二つの窪みには別々の踵とつま先。印の光を下に残す。
        const sole='M-4-11Q12-17 18-9Q25 1 16 7Q5 13-4 8Q-10 1-4-11Z';
        at(g,0,2,1,0,()=>p(g,sole,'#83abdc','#99b8e8',3.2));
        p(g,sole,low(g,-12,21,'#273367','#3d5683','#80a6d3'),'#cfeeff',2.3);
        rr(g,-20,-8,11,15,4,'#324472','#c4e2ff',2.1);
        p(g,'M1-6L7-3L3 4M9-7L15-4L12 4',null,'#a9cdf0',1.8);
        e(g,21,-8,2.5,2.1,white);e(g,14,-14,1.6,1.2,ice);
      });
    }
    if(id==='tw1'){
      if(w.g('lostspoon')?.basket)basket(g,false);
      for(const q of W.ents)if(q.s.hid&&(C.LOST.includes(q.id)||q.d.high)){
        const b=H.objects.pos(q);
        at(g,b.x+12,b.y+12,[1,.47],0,()=>{
          const high=q.d.high;
          glow(g,0,-12,88,high?'#96bbff':'#ffe5af',high?.27:.57);
          e(g,0,1,52,29,high?'#bad9ff49':'#ffdeb88a',high?'#91abcd':'#ffd995',2);
        });
      }
      if(step==='o2c')for(const s of [-1,1])at(g,823+s*44,333,[s,1],0,()=>p(g,'M-20 -13Q-44 -43 -25 -47Q-19 -47 -17 -40Q-22 -72 2 -70Q28 -71 17 -13Z','#14123484','#ffe2ae',2));
    }
    if(id==='tw2')bellDoor(g,C.order(step)>=C.order('q1'));
    if(id==='tw4')villageTable(g);
    if(id==='tw5'&&w.g('wall5')){
      const b=NorthPaint.brush(g,81),d=b.arch(1235,278,105,202);
      b.path(d,'#1616359f','#211735',7);b.path(d,null,'#dd9163',2);
      b.path(b.arch(1235,289,94,185),null,'#ffdaa275',2);
      for(let i=0;i<2;i++)at(g,1235+i*46,472,1,.05+.18*i,()=>{
        p(g,'M-95 0L86 0L124 43Q42 89-46 44Z','#0f10285e');
        p(g,'M-95 0H79',null,'#ffc183',3);
      });
      glowAt(g,1233,467,80,.42);
    }
    if(id==='tw7'&&w.g('lampRound'))lens(g,t);
    if(id==='tw7'&&step==='j7b'){
      // 腰と同じ高さに小卓を置き、器を支える。
      at(g,1114,629,1,0,()=>{
        e(g,0,-1,51,9,'#160e2977');
        for(const s of [-1,1])rr(g,s*29-6,-82,12,80,4,metal(g,s*29-6,12),ink,2);
        rr(g,-51,-91,102,15,4,low(g,-91,15,'#9f5b40','#3e1d32'),ink,3);
        e(g,0,-90,50,10,low(g,-100,20,'#582837','#bb7658'),gilt,2.3);
      });
    }
    if(id==='town'&&w.F('stars')&&C.when(w,'step>=e1&!step>=j3b'))shop(g,t);
    if(id==='town'&&['j3','y1'].includes(step))table(g,876,633,1.19);
  };
  function crest(g,x,y,z=1){
    at(g,x,y,z,0,()=>{
      p(g,'M0-25L8-9 16-8 12-1 21 4 13 8 14 21 0 12 -16 19 -12 2 -25-8 -8-10Z',metal(g,-19,40),ink,2);
      bead(g,0,0,10,'#6fd4f6');
    });
  }
  function clasp(g,x,y,z=1){
    at(g,x,y,z,0,()=>{
      p(g,'M-24 0Q-10-8-5-19L5-19Q10-8 24 0Q10 8 5 19L-5 19Q-10 8-24 0Z',shine(g,-24,48,'#7493c7',ice,'#fffefa','#5983af'),rim,2);
      bead(g,0,0,8);
    });
  }
  // 戦いでも、冠の欠けと銀の留め金は同じ型。鏡を動かしたときは縁ごと動く。
  A.mirrorFrame=(g,top,bottom,z)=>{crest(g,0,top,z);clasp(g,0,bottom,z);};
  // 右手は画面の左。小指を結んだまま、一枚の紙を親指の下から通す。
  A.promisePaper=(g,x,y,k,t,held)=>{
    at(g,x,y,k,0,()=>{
      const left=held[0]?0:22,right=held[1]?0:22;
      const edge=`M-145 ${-134-left}L-74-136Q-26-142 25-133L67-138L135 ${-136-right}L145 ${-125-right}L139-112L145-99L136-93L142-82L82-73L66-55Q8-64-27-57L-79-58L-89-77L-146-88Z`;
      at(g,0,5,1,0,()=>p(g,edge,'#20133363'));
      p(g,edge,shine(g,-145,290,'#a86942','#f4d390','#fff6d6','#fde3ae','#9b5a39'),rim,3);
      p(g,'M-92-128L-79-123Q-11-130 45-124L97-128M-78-72Q-12-79 68-70',null,'#bb764b',1.6);
      p(g,'M-54-135L-38-59L-50-59L-58-135ZM46-134L36-63L41-63L51-134Z','#c57c4c34');
      for(const s of [-1,1])at(g,0,0,[s,1],0,()=>{
        p(g,'M73-115L86-102L73-89L60-102Z','#a85e36',rim,1.1);
        star(g,73,-102,8,'#fff9c2');
        p(g,'M90-113Q108-125 125-118M94-95Q113-104 122-98',null,'#9d6542',1.9);
      });
      g.textBaseline='middle';
      letter(g,'お客の間',0,-100,27,'#471e2f');
      for(const [i,s] of [-1,1].entries()){
        if(held[i]){
          at(g,s*102,0,1,0,()=>WinterCreatures.draw(g,'yubikiri',t,'idle',{left:s===1,thumbOnly:true}));
        }else at(g,0,0,[s,1],0,()=>{
          p(g,'M113-135L136-158Q126-135 142-122L118-117Z',low(g,-155,40,'#fffadc','#d49756'),rim,1.9);
          p(g,'M116-132L119-119L136-123',null,'#fff8ce',2);
        });
      }
    });
  };
  A.over=(g,t,style)=>{
    if(W.fighting){H.winterFight?.front?.(g,t);return;}
    H.winterFight?.epilogue?.(g,t);
    const id=W.place,step=w.step;
    if(id==='west'&&w.g('lamper')){
      const lamp=w.g('handLamp'),man=w.g('lamper');
      if(lamp&&!lamp.s.hid&&!lamp.s.up&&!lamp._h&&!C.moved(lamp)&&!man.s.hid){
        const b=G.box(man),l=G.box(lamp);
        if(Math.abs(b.x-l.x)<25&&Math.abs(b.y-l.y-124)<28){
          for(const s of [-1,1])at(g,b.x,b.y,[s*b.h/340,b.h/340],0,()=>{
            p(g,'M30-165Q26-175 16-175Q10-174 13-168L17-164Q10-164 12-156Q12-145 24-147L29-149',
              low(g,-174,29,'#fff4d4','#f6ac67','#b15d40'),rim,1.9);
            p(g,'M17-164L24-162M13-158L22-156M14-153L21-152',null,'#a64f3e',1.5);
          });
        }
      }
    }
    if(id==='west'&&step==='j2'){
      const pole=w.g('westPole');
      if(G.box && pole && !pole.s.hid && pole.s.wet && !pole.s.ice){
        const b=G.box(pole);
        at(g,b.x,b.y-b.h*.69,1,0,()=>{
          for(let i=0;i<3;i++){
            const u=H.opts.calm ? .21*i : (t*.72+i*.38)%1;
            at(g,(i-1)*17,36*u*u-3,1-.38*u,0,()=>{
              g.globalAlpha*=1-u*u;
              p(g,'M0-12Q-14 5 0 7Q14 5 0-12Z','#55bbec','#13385c',2);
              p(g,'M-3-4Q-7 2-3 3',null,white,2);
            });
          }
        });
      }
    }
    if(id==='west'&&step==='j2'||id==='court'&&step==='j3b'){
      const elapsed=H.opts.calm?1.2:t;
      g.save();
      for(let i=0;i<4;i++){
        const y=75+i*154+23*cos(i*3+elapsed*2);
        at(g,0,y,1,.10,()=>{
          g.fillStyle=low(g,-72,144,'#e1f5ff00','#e1f5ff38','#e1f5ff00');
          g.fillRect(0,-72,1770,144);
        });
        g.beginPath();
        for(let j=0;j<92;j++){
          const k=H.hash(j+12*i+918);
          const x=(H.hash(j+821*i)*1800+elapsed*(355+91*i+220*k))%1800-100;
          const y=(H.hash(j+386*i+8)*900+elapsed*(72+36*i+61*k))%900;
          g.moveTo(x,y);g.lineTo(x+6+27*k,y+1.6+4*k);
        }
        g.lineWidth=1.8+.58*i;g.strokeStyle=['#d2e5ff54','#f7ffff9c','#d8eefe6e','#ffffffc2'][i];g.stroke();
      }
      g.restore();
    }
    if(id==='town'&&step==='j3'){
      bowl(g,854,625,.8,t,true);bowl(g,1096,616,.83,t);
    }
    if(id==='class'&&w.F('q_reading2')&&w.g('classbowl')?.s.ice&&!w.s('classbowl').hid){
      const b=G.box(w.g('classbowl'));
      at(g,b.x,b.y-b.h*.5,.64,.14,()=>p(g,points[2],ice,'#3869ac',4));
    }
    if(id==='lounge'&&step==='o4')supper(g,t);
    if(id==='court'&&step==='j4'){
      for(const e of W.ents.filter(e=>['fin','lotta','nils'].includes(e.id)&&e.s.pal)){
        const b=G.box(e);
        at(g,b.x,e.s.hid?e.y+20:b.y+16,1,0,()=>{
          glow(g,0,0,43,'#44dbbd',.68);P.glyph(g,'ami',0,0,34,ink,5);P.glyph(g,'ami',0,0,34,'#9bf5db',2.8);
        });
      }
    }
    if(id==='tw1'&&w.g('lostspoon')?.basket)basket(g,true);
    const door=w.g('towerdoor');
    if(door&&!door.s.hid&&(!A.dusk||A.dusk.u>.73)){
      const b=G.box(door);
      strip(g,w.F('signal')||0,b.x,b.y-b.h*.73,132);
      if(w.F('doorOpen')){
        const first=step==='o1c'&&!H.opts.calm;
        if(door.printTime==null)door.printTime=t;
        const s=G.scaleOf?.(door)??1;
        at(g,b.x,b.y,s,0,()=>{
          p(g,'M-87-9H87L94 7H-94Z',low(g,-9,16,'#9799be','#646089'),ink,1.7);
          p(g,'M-91 6H91',null,'#ece7cb',1.4);
          for(let i=0;i<3;i++){
            const k=first?H.clamp((t-door.printTime)*H.speed*4-i*.65,0,1):1;
            if(!k)continue;
            at(g,(i-1)*36,3,[.79,.54],.12*(i-1),()=>{
              g.globalAlpha*=k;
              glowAt(g,0,-5,25,first?1.2:.46);
              p(g,'M-6 5Q-10 4-15-5Q-15-10-11-7L-8-4L-10-16Q-9-21-6-17L-4-9V-20Q-2-24 0-20L1-10L2-19Q5-22 6-18V-9L8-15Q12-18 12-13L9 0Q5 7-6 5Z',gold,rim,1.3);
            });
          }
        });
      }
    }
    if(id==='tw1'&&step==='o2c'&&H.sp.to?.name==='pupilB'&&H.sp.who?.id==='lostsock'){
      const a=w.g('lostsock');
      if(a){const b=G.box(a);glowAt(g,b.x+30,b.y-12,62,.58);star(g,b.x+33,b.y-16,10+3*sin(t*5),gold);}
    }
    if(id==='tw5'&&w.step==='j1b'&&!w.F('f_yubikiri')){
      const paper=w.g('halfpaper'),b=paper&&G.box(paper);
      if(b&&!paper.s.hid){
        const x=b.x,y=b.y+42,k=.76;
        for(const s of [-1,1]){
          e(g,x+s*102*k,y,49,11,'#2716377a');
          at(g,x+s*102*k,y,k,0,()=>WinterCreatures.draw(g,'yubikiri',t,'idle',{promise:true,left:s===1}));
        }
        A.promisePaper(g,x,y,k,t,[true,true]);
      }
    }
    if(id==='tw6'&&w.g('guestbook')){
      const b=G.box(w.g('guestbook'));
      if(!w.s('guestbook').hid){clasp(g,b.x,b.y-16,.7);crest(g,b.x-28,b.y-51,.52);}
    }
    if(id==='tw7'&&step==='j7b'&&!w.F('dawn')){
      const {lift,carry,leave}=A.towerServing(),x=481+633*carry,y=512+27*carry+8*sin(PI*carry);
      bowl(g,x,y,.91,t,!lift);
      if(lift>0&&carry<1)at(g,481-85*lift+608*carry,482+11*lift+27*carry,.91,-.58*lift,()=>{
        g.globalAlpha*=1-carry;
        e(g,0,0,38,15,'#ffecad',rim,2);bead(g,0,-16,7);
        e(g,-7,-18,9,5,'#ffcf9a',rim,1.4);
      });
      if(leave<.33)at(g,x-28,y-5,.91,0,()=>{
        g.globalAlpha*=1-3*leave;
        e(g,0,0,14,9,'#ffca93',rim,2);
        for(let i=0;i<3;i++)e(g,i*4-4,-3+i*3,9,3.7,'#ffdcaa','#8b4c3a',1);
      });
    }
    if(id==='tw7'&&step==='j7'&&w.F('master')&&!w.F('answered')){
      if(!firstTime)firstTime=t;
      for(let j=0;j<6;j++){
        const a=H.clamp((t-firstTime)*.27-.19*j,0,1);
        if(!a)continue;
        const x=524+j*57+252*a,y=350+j*5+46*sin(PI*a);
        glowAt(g,x,y,31,.86);star(g,x,y,6,gold);
      }
    }else firstTime=0;
    if((id==='lounge'&&['x1b','xx'].includes(step))||(id==='class'&&['x2','xx'].includes(step))){
      for(let i=0;i<6;i++){
        const y=229+156*(((H.opts.calm?0:t)*.38+i*.23)%1);
        at(g,id==='class'?153+i*24:1210+i*37,y,.46,0,()=>p(g,'M0-13Q-13 2-2 4Q10 6 0-13Z','#58ceff','#e0fdff',2));
      }
    }
  };
  A.plateOfSoup=bowl;
  // 物語の途中の手元。持ち上げた袖の筆跡は、書くときも消えるときも同じ線をたどる。
  // 一画ずつ、実際に筆先が通った所だけにインクを置く。
  const strokes=[
    [[-97,-12],[-67,-14],[-41,-16]], [[-66,-34],[-63,0],[-61,30],[-73,22]],
    [[-64,-12],[-78,6],[-99,18]], [[-27,-2],[-5,-3],[14,-6]],
    [[48,-32],[42,-15],[30,-4]], [[42,-17],[65,-19],[94,-23]],
    [[76,-19],[72,1],[63,19],[47,31]]
  ];
  function writing(g,n=1,last=1,card=false){
    const step=n*strokes.length;
    let tip;
    for(const [i,base] of strokes.entries()){
      const final=i===strokes.length-1;
      const points=!card&&final?base.concat([[38,40],[39,46],[60,47],[128,35]]):base;
      const count=points.length-1, f=H.clamp((step-i)*1.12,0,1)*count;
      const j=Math.min(Math.floor(f),count-1), a=points[j],b=points[j+1];
      tip=[H.lerp(a[0],b[0],f-j),H.lerp(a[1],b[1],f-j)];
      const path=points.slice(0,j+1).concat([tip]);
      if(final&&card)path.push([39,48],[42,59],[35,72],[38,93]);
      if(f)line(g,path,P.a('#41203e',final?last:1),i===2?5.4:6.1);
      if(step<i+1)break;
    }
    return tip;
  }
  // ペン軸を人差し指と親指で挟む。原点はペン先と肌の接点。
  function penHand(g){
    const shade='#8b4139';
    e(g,7,5,11,3,'#5423334c');
    p(g,'M65-103Q78-127 119-158L208-238L272-171L185-77Q159-26 110-25L80-17Q53-29 62-47Z',
      low(g,-142,126,'#ea936f','#ffd8a3','#d07453'),shade,4);
    for(let i=0;i<3;i++)at(g,60+27*i,-33-i*4,1-.1*i,-.37-.22*i,()=>{
      p(g,'M-11-32Q-18 23 6 30Q25 36 34 9L32-16',
        low(g,-29,55,'#b25641','#ffbd81','#e5835f'),shade,3);
    });
    p(g,'M0 0L13-43L34-27Z',low(g,-42,43,'#713443','#ffc359','#482639'),rim,2);
    p(g,'M16-14L0 0',null,rim,2);
    e(g,15,-15,3,3,rim);
    at(g,23,-34,1,.62,()=>{
      rr(g,-10,-283,20,284,6,shine(g,-10,20,'#44213b','#996151','#c48248','#482239'),rim,3);
      for(const h of [-116,-53,-18,-8])rr(g,-11,h,22,6,2,metal(g,-11,22),rim,1.3);
    });
    p(g,'M136-151Q119-156 79-136L38-105Q25-94 15-74Q13-58 27-51Q41-48 53-67L69-84L109-101',
      low(g,-144,91,'#eda270','#ffe0b1','#e29166'),shade,3.6);
    p(g,'M18-67Q16-72 25-83L37-78Q37-65 25-60Z','#ffdbb2','#b35a48',2);
    p(g,'M186-105Q157-104 139-92Q107-76 80-68Q58-65 41-47Q32-37 43-25Q55-12 86-27L107-37Q134-27 153-47',
      low(g,-84,65,'#ffbc84','#ffdeaf','#da7e51'),shade,3.4);
    p(g,'M43-40Q52-54 65-54Q73-49 70-37Q59-25 48-28Q42-30 43-40Z','#ffe0bf','#c27454',2);
    p(g,'M95-62L103-52M91-61L96-54M59-112L68-106',null,'#b56049',2);
  }
  A.penHand=penHand;
  // 名札帳の一枚目。紙の縁まで続いた最後の線と手首の黄色いひもを点呼でも使う。
  function card(g,erase,u){
    const fade=erase?H.ease(H.clamp((u-.13)*2,0,1)):0;
    const grip=erase?H.ease(H.clamp((u-.59)*3.25,0,1)):0;
    for(const s of [-1,1])at(g,215*s,75,[s,1],0,()=>{
      p(g,'M155 85L100 15L59-44Q52-83 5-100Q-35-121-56-75L-53 60Q-33 82 39 88Z',
        low(g,-85,161,'#eda477','#fbb17e','#ca6b4a'),rim,4);
      for(let j=0;j<4;j++)at(g,-19-grip*13,-105+j*34,1-.07*j,-.07-.11*j,()=>{
        p(g,'M5-17Q58-17 58 14Q55 33 40 30L-33 12Q-63-28 5-17Z',
          low(g,-14,46,'#ffe5bc','#f4b284','#b75a45'),rim,3);
      });
      p(g,'M57-11Q19 27 1 94L131 191L220 85L144 34Z',
        shine(g,44,129,'#17132e','#32466c','#132548'),ink,4);
      p(g,'M69-21Q24 13 7 81L54 100Q59 63 119 9Z',low(g,0,98,'#fff7d5','#db9c6f','#7c4754'),rim,4);
      p(g,'M82-11Q53 9 22 82M128 17Q80 58 72 102',null,gilt,3);
      bead(g,94,33,10,honey);
      if(s<0)at(g,65,25,1,-.34,()=>{
        const tie='M-47 53Q-17-6 20-16Q47-51 55-27Q56-17 20-16Q67-9 49 4Q37 11 20-16L12-42M23-14L67-8';
        p(g,tie,null,rim,12);p(g,tie,null,ribbons.fin,8);p(g,tie,null,gold,2.5);
      });
    });
    nameSheet(g,grip,fade);
    for(const s of [-1,1])at(g,(207-38*grip)*s,41-9*grip,[s,1],-.08-grip*.17,()=>{
      p(g,'M33 36Q11 71-46 53Q-102 29-77-7Q-56-29-19-5Z','#6b3e554a');
      p(g,'M68-10Q44-44 15-31L-16-18Q-68-8-72 13Q-77 45-34 47L-2 45Q21 69 49 68Q47 32 68-10Z',
        low(g,-29,96,'#ea9f70','#ffdfa9','#ffba84','#bf5a43'),'#8c443b',4);
      p(g,'M-63 18Q-56-3-30 0Q-22 13-28 28Q-53 35-61 26Z','#ffdfbf','#c47256',2.3);
      p(g,'M-53 14Q-49 7-39 7',null,white,3.6);
      p(g,'M-5-15Q3-7 2 13M0-18L7-5M18 40Q32 53 47 49',null,'#c37552',2);
    });
  }
  // 霜の窓の寄り。中庭の絵の上の霜を、にじむ穴で抜く。字の一枚だけは最後まで白い。
  let yard,rime,hole;
  const spot=[0,-34];
  A.yard=async()=>{
    yard=await WinterGrounds.prepare('court',C.view(w,'court'));
    if(rime)return;
    rime=P.canvas(1032,428);hole=P.canvas(1032,428);
    const c=rime.getContext('2d');
    c.setTransform(4/3,0,0,4/3,516,214);c.lineCap='round';
    c.fillStyle=rg(c,0,-10,20,430,'#dcecf8','#eaf5fc','#ffffff');c.fillRect(-390,-163,780,326);
    const fern=(x,y,a,l,n)=>{
      for(const [dx,col,k] of [[1.4,'#86aed6aa',2.5],[0,'#ffffff',1.9]]){
        let px=x,py=y,t=a;
        for(let i=0;i<9;i++){
          const s=l/9,nx=px+cos(t)*s,ny=py+sin(t)*s,b=(9-i)*l*.034;
          line(c,[[px+dx,py+dx],[nx+dx,ny+dx]],col,k);
          for(const q of [-1,1])line(c,[[nx+dx,ny+dx],[nx+cos(t+q*.88)*b+dx,ny+sin(t+q*.88)*b+dx]],col,k*.66);
          px=nx;py=ny;t+=(H.hash(n*9+i)-.5)*.34;
        }
      }
    };
    for(let i=0;i<46;i++){
      const side=i%4,u=H.hash(i*11+2),x=side<2?-388+776*u:side===2?-388:388,y=side===0?161:side===1?-161:-160+320*u;
      fern(x,y,Math.atan2(-y*.8,-x*.5)+(H.hash(i*5)-.5)*1.5,64+H.hash(i*17)*104,i);
    }
    for(let i=0;i<26;i++){
      const x=H.hash(i*23+1)*720-360,y=H.hash(i*31+4)*280-140,r=9+H.hash(i*3)*15;
      for(let k=0;k<6;k++)fern(x,y,k*PI/3+i,r*1.5,i+k);
    }
  };
  function mira(g,x,y,n,last,glow){
    // 霜のあいだは、白に白でほとんど見えない。まわりが溶けるほど輪郭が立つ。
    // 明るい空の前でも白い字を読めるよう、まわりのガラスだけを少し沈める。
    e(g,x,y,n*1.2,n*1.2,rg(g,x,y,n*.2,n*1.2,P.a('#1d3c78',.56*last),P.a('#1d3c78',0)));
    if(glow)P.glow(g,x,y,n*.8,'#bfe6ff',glow);
    g.save();g.globalAlpha*=.12+.88*last;P.glyph(g,'mira',x,y+1.2,n,'#2b5590',3.3,.5);g.restore();
    P.glyph(g,'mira',x,y,n,'#ffffff',2.05);
  }
  // 字の線のふちにだけ霜が残る。
  function fringe(g,a){
    g.save();g.globalAlpha*=a;
    for(let i=0;i<34;i++){
      const t=H.hash(i*7)*PI*2,r=50+H.hash(i*3+2)*22,x=spot[0]+cos(t)*r,y=spot[1]+sin(t)*r*.96;
      star(g,x,y,2+H.hash(i*5)*4,'#ffffff',t);
    }
    g.restore();
  }
  function frostView(g,u,near=0){
    const z=1+.5*near;
    at(g,-spot[0]*.9*near,26*near,z,0,()=>{
      const open=H.clamp((u-.13)/.62,0,1);
      // 窓が現れるあいだは霜だけ。溶け始めてから、外が見える。
      if(yard&&open)g.drawImage(yard,566,70,1000,413,-390,-161,780,322);
      else rr(g,-392,-163,784,326,0,'#e9f5ff');
      for(let i=0;i<30;i++){
        const y=(H.hash(i*13)*330+u*(70+i%5*16))%330-165;
        e(g,H.hash(i*29)*780-390+7*sin(u*5+i),y,1.5+i%3*.8,1.5+i%3*.8,'#ffffffe0');
      }
      if(rime&&open<1){
        const c=hole.getContext('2d');
        c.setTransform(1,0,0,1,0,0);c.globalCompositeOperation='copy';c.drawImage(rime,0,0);
        c.setTransform(4/3,0,0,4/3,516,214);c.globalCompositeOperation='destination-out';
        for(let i=0;i<22;i++){
          const a=H.hash(i*19+7)*PI*2,far=i<5?60:120+H.hash(i*3)*290,x=cos(a)*far*1.15-40,y=sin(a)*far*.48+14;
          const f=H.ease(H.clamp((open-far/900-H.hash(i*41)*.2)*1.75,0,1)),r=f*168;
          if(!r)continue;
          const q=c.createRadialGradient(x,y,r*.52,x,y,r);
          q.addColorStop(0,'#000');q.addColorStop(.72,'#000000b0');q.addColorStop(1,'#0000');
          c.fillStyle=q;c.beginPath();c.arc(x,y,r,0,PI*2);c.fill();
        }
        g.save();g.globalAlpha*=1-H.ease(H.clamp((open-.78)*4.6,0,1));g.drawImage(hole,-387,-160.5,774,321);g.restore();
      }
      // 桟。字は中央の一枚にある。
      for(const x of [-134,134])rr(g,x-6,-170,12,340,3,metal(g,x-7,14),ink,2);
      rr(g,-392,-112,784,10,3,low(g,-112,10,'#ffe29a','#b06f3b','#5f3044'),ink,2);
      const last=H.clamp((u-.66)*3.4,0,1);
      fringe(g,.28+.72*last);
      mira(g,...spot,78,last,.13*last+.2*near);
    });
  }
  A.frostLetter=()=>{
    const beat=A.beat(1150);
    H.illustrations.lineFrame=g=>H.illustrations.window(g,1,()=>frostView(g,1,H.ease(beat())));
  };
  // フィンとロッタの一枚。描き終えるまで、筆跡と手を同じ点から動かす。
  const own={
    fin:{strokes:[
      [[-122,-37],[-100,-39],[-74,-41],[-78,-14],[-92,15],[-116,34]],
      [[-21,-22],[-33,-8],[-49,3]],[[-34,-5],[-33,13],[-34,34]],
      [[43,-32],[56,-22],[65,-14]],[[96,-33],[84,-4],[63,19],[40,31]]
    ],width:6,tilt:-.018,shake:1.7},
    lotta:{strokes:[
      [[-186,-64],[-187,0],[-182,62]],[[-186,-62],[-120,-67],[-64,-62],[-66,2],[-69,60]],[[-183,58],[-122,60],[-66,57]],
      [[-26,-16],[-17,3]],[[3,-22],[11,-4]],[[50,-24],[37,16],[5,45]],
      [[140,-76],[120,-37],[88,-6]],[[130,-56],[184,-60],[240,-63],[214,-8],[162,68]],[[138,-16],[170,2],[196,20]]
    ],width:10.5,tilt:.03,shake:0}
  };
  const seal={fin:()=>{},lotta:()=>{}};
  seal.fin=(g,a)=>at(g,150,74,1,-.5,()=>{
    g.globalAlpha*=a;
    p(g,'M-4-26Q-17-25-16-9Q-15 4-3 5Q9 4 10-9Q11-25-4-26Z',null,'#41203e',4);
    p(g,'M-3 5L-2 37M-9-15Q-9-20-4-20',null,'#41203e',4);
  });
  seal.lotta=(g,a)=>at(g,-166,97,.8,.12,()=>{
    g.globalAlpha*=a;
    p(g,'M-20-16H19V-1H-20ZM-4-1V31H4V-1',null,'#41203e',5.5);
  });
  function ownTag(g,id,u){
    const q=own[id],n=H.clamp((u-.06)/.72,0,1)*q.strokes.length;
    let tip=null;
    const write=()=>at(g,0,0,1,q.tilt,()=>{
      for(const [i,base] of q.strokes.entries()){
        const f=H.clamp((n-i)*1.14,0,1)*(base.length-1);
        if(!f)break;
        const pts=base.map(([x,y],j)=>[x+q.shake*sin(i*5+j*3.1),y+q.shake*cos(i*3+j*4.7)]);
        const j=Math.min(Math.floor(f),base.length-2);
        tip=[H.lerp(pts[j][0],pts[j+1][0],f-j),H.lerp(pts[j][1],pts[j+1][1],f-j)];
        line(g,pts.slice(0,j+1).concat([tip]),'#41203e',q.width);
      }
    });
    // ロッタの最後の一字は、紙を越えて机へ続く。
    p(g,'M-400-170H400V170H-400Z',low(g,-170,340,'#6d3a3c','#9c5a44','#5a2c3b'));
    for(let i=0;i<7;i++)p(g,'M-400'+(-134+46*i)+'Q-120'+(-150+46*i)+' 90'+(-132+46*i)+'T400'+(-140+46*i),null,'#4c243844',3);
    nameSheet(g,0,0,false);
    write();
    const done=H.clamp((u-.8)*7,0,1);
    if(done)g.save(),seal[id](g,done),g.restore();
    if(tip&&done<1)at(g,tip[0]+150*done,tip[1]-230*done,1.02,-.03,()=>penHand(g));
  }
  A.ownTag=(g,id,u)=>ownTag(g,id,u);
  function nameSheet(g,grip=0,fade=0,oke=true){
    at(g,-3,1,[1-.105*grip,1],-.063+.035*grip,()=>{
      const sheet='M-220-108Q-220-124-198-124H201Q222-124 222-104L222 98Q222 120 201 120H-199Q-220 119-220 101Z';
      at(g,3,9,1,0,()=>p(g,sheet,'#32193285'));
      p(g,sheet,lg(g,-205,20,204,-60,'#bf8463','#fff6d6','#fffbec','#fff5db','#d8aa7a'),rim,5);
      g.save();g.clip(P.path(sheet));g.globalAlpha*=fade;
      p(g,sheet,shine(g,-218,440,'#dbdaeb','#ffffff','#f7f8ff','#ffffff','#d5d3e5'));
      g.restore();
      rr(g,-203,-108,408,212,11,null,P.mix('#a86643','#a3a3bf',fade),2.5);
      for(const s of [-1,1])for(const y of [-92,89])star(g,s*188,y,8,'#c69260',.3);
      // 指に力が入るにつれて、紙にしわが寄る。
      g.save();g.globalAlpha*=grip*.5;
      for(const s of [-1,1])at(g,s*158,43,[s,1],0,()=>{
        p(g,'M8 14L-72-11L12 24L-23-51L21 18L40-21L29 21L-21 71Z','#b5a7b0');
        p(g,'M18 17L-41-83L20 8L64-51L37 23L-52 72Z','#ece8f0');
      });
      g.restore();
      if(!oke)return;
      g.save();g.globalAlpha*=1-fade;
      at(g,0,-77,.9,0,()=>{
        p(g,'M-35-17Q0-10 36-17Q26 0 36 17Q0 9-35 17Q-27 0-35-17Z','#eddec4','#a1674b',3);
        p(g,'M-22-5H-10L-21 5H-8',null,'#884b48',3);
      });
      at(g,1,-4,1.31,.013,()=>writing(g,1,1,true));
      g.restore();
    });
  }
  // ふたつの場所で、名前も読みも出さずに同じ輪郭を一度ずつ見せる。
  function sign(g,color){
    p(g,'M-23 -7L0 -24L23 -7L15 9L0 -2L-15 9ZM0-2V27L12 16M-7 -26L-19 -33',null,color,4);
    e(g,0,-13,3,3,color);
  }
  function armView(g,id,u){
    const isWriting=id==='writeArm', t=isWriting?H.clamp((u-.12)*1.54,0,1):1;
    // 代筆が成立するのは一枚目を選んだ時だけ。最後の一画を追ってから、同じ札と並べる。
    const compare=isWriting?H.ease(H.clamp((u-.73)*4.2,0,1)):0;
    at(g,145*compare,0,1-.37*compare,-.073,()=>{
      const skin=low(g,-99,206,'#cd734b','#ffc883','#ffdcab','#e8a174','#b45d40');
      p(g,'M-454-112L-185-92C-110-85 96-67 149-49Q176-46 209-68Q244-94 263-91L345-82Q363-79 365-53Q387-36 376-9Q390 8 370 37Q368 73 339 78L259 98Q215 104 172 66L113 62Q-95 80-184 89L-457 114Z',
        skin,rim,5);
      p(g,'M152-36Q134-5 150 15M169-34Q164-17 169-8M188 31Q210 63 240 62',null,'#b96b47',3);
      p(g,'M257 66Q282 8 294-41L339-58L367-45L370 36Q361 77 293 76Z','#bf6644');
      for(let i=0;i<4;i++)at(g,305-9*i,-52+36*i,1-.06*i,-.11,()=>{
        p(g,'M4-17Q57-30 73-7Q88 20 54 22L4 19Q-25 6 4-17Z',
          low(g,-20,42,'#eea777','#ffddab','#d37956'),rim,3.7);
        p(g,'M9-10Q22-5 17 9M31-15L38-8',null,'#bd6a49',2);
      });
      p(g,'M221-57Q251-92 281-79L329-45Q345-32 331-16Q318-3 292-14L263-28Q243 7 208-2',
        low(g,-87,85,'#ffa870','#ffdeae','#db8159'),'#934331',4);
      p(g,'M320-43Q340-34 327-22Q310-19 302-36Q306-48 320-43Z','#ffd1aa','#b96042',2.2);
      at(g,-163,0,[-1,1],0,()=>{
        p(g,'M16-124L384-153V148L11 122Q-16 8 16-124Z',low(g,-130,250,'#152648','#394c70','#272a50','#120f2f'),ink,3);
        p(g,'M-16-86Q-38-5-20 84L38 90Q19-26 45-94Z',low(g,-81,166,'#ae7158','#fff5bd','#eabb85','#9c5443'),ink,4);
        p(g,'M-6-81Q-24-6-7 80M65-112Q54-8 69 120',null,white,4);
        bead(g,12,42,13,honey);
      });
      if(id!=='awake'){
        const tip=writing(g,t,id==='soup'?1-H.ease(H.clamp((u-.2)*2.4,0,1))*.92:1);
        const lift=H.ease(H.clamp((u-.77)*5,0,1));
        if(isWriting&&lift<1)at(g,tip[0]+lift*72,tip[1]-lift*200,1.09,-.03,()=>penHand(g));
      }
    });
    if(compare)at(g,-222-49*(1-compare),-5,.63,0,()=>{
      g.globalAlpha*=compare;nameSheet(g);
    });
  }
  function paperFrame(g,x,y,z,angle,fn){
    at(g,x,y,z,angle,()=>{
      rr(g,-171,-133,353,290,13,'#100f2575');
      rr(g,-179,-144,358,288,10,low(g,-144,289,'#ffedb5','#fff8d8','#ebc18d'),ink,5);
      rr(g,-163,-128,326,256,7,null,'#b47745',3);
      for(const x of [-151,151])for(const y of [-114,114])star(g,x,y,9,'#ba7e58');
      fn();
    });
  }
  function smallSeal(g,x,y,z){
    at(g,x,y,z,0,()=>{
      rr(g,-72,-123,144,232,11,low(g,-100,200,'#d2b08a','#fff5c9','#b18063'),ink,6);
      g.setLineDash([5,7]);rr(g,-59,-109,118,207,6,null,'#834336',3.6);g.setLineDash([]);
      P.glyph(g,'nil',0,-57,87,rim,2.5);
    });
  }
  function eyeLine(g,u){
    const p=.5+.5*sin(PI*(u-.5));
    // 帽子のつばより下の顔を円窓に収め、瞳だけを追わせる。
    at(g,188,24,1,0,()=>{
      e(g,0,0,102,102,'#212342',honey,6);
      g.save();g.beginPath();g.arc(0,0,96,0,PI*2);g.clip();
      Motion.draw(g,'fin',0,425,502,{action:'think',level:2,gear:false,shadow:false,lod:2,clock:3,t:1.8,look:-.8*p});
      g.restore();
    });
  }
  function token(g,id,u){
    at(g,-110,0,1,0,()=>{
      if(id==='chest'){
        p(g,'M-330-187H217V182H-330Z',shine(g,-322,540,'#142b53','#384272','#211e3b'));
        p(g,'M-153-150L-87-4L23-156M93-170L-1 176',null,gilt,7);
        p(g,'M-154 -195Q-190-136 0-97L121 -210',null,ice,6);
        smallSeal(g,0,0,1.15);
        at(g,0,37,1.19,0,()=>sign(g,P.a('#7c565b',.38+.43*sin(PI*u))));
      }else{
        p(g,'M-87 143Q-139 -73 -58-118H59Q163-19 80 139Z',low(g,-121,247,'#7d303f','#ffbd65','#fffac0','#b8633a'),gilt,8);
        for(const y of [-125,101])rr(g,-112,y,224,30,12,metal(g,-113,226),ink,4);
        p(g,'M0 98V32',null,rim,14);
        at(g,0,6,1,.08*sin(19*u),()=>p(g,'M0 -105Q-20 -44-50 -17Q-68 44 1 47Q79 34 37-49Q43 -17 21-14Q29 -55 0 -105Z',low(g,-99,143,'#fc741a','#ffe077','#fffbd3')));
        glowAt(g,0,0,192,.41);
        at(g,0,1,1.26,0,()=>sign(g,P.a('#8d4332',.89*sin(PI*u))));
      }
    });
    eyeLine(g,u);
  }
  function music(g,u){
    for(let i=0;i<4;i++)at(g,101*i-145,13*i,1,0,()=>{
      const on=u>.205*i;
      e(g,0,0,34,34,metal(g,-38,76),rim,3);e(g,0,0,28,28,on?'#1e4a76':'#272340',gilt,2);
      for(let k=0;k<=i;k++)rr(g,-16,12-9*k,32,5,2,on?gold:'#4d6790');
      if(on)glowAt(g,0,0,59,.62);
    });
  }
  function road(g,u,lowEye){
    const b=NorthPaint.brush(g,84);
    b.fill(-382,-162,764,324,b.vert(-166,330,'#162045','#415382','#8daacb','#284279'));
    village(g,-99,39,.65,true);
    if(lowEye){
      p(g,'M-443 173Q-409-63-290-65Q-205-124 -109-78Q0-141 96-89Q257-138 417-6L447 180Z',
        b.vert(-127,302,'#eafcff','#a6cce4','#477092','#203569'),ink,4);
      glowAt(g,0,-72,139,.64);
      for(let i=0;i<2;i++)yoke(g,147*i-77,107,2,u);
    }else{
      p(g,'M-181 27Q-110 112 170 106L374 49M339-49L173-35Q33-38-38 67',null,'#acc1e0',28);
      at(g,-98+56*cos(6*u),129,.91,0,()=>wagon(g,{s:{}},u));
      at(g,170+27*sin(6*u),34,.76,0,()=>sleigh(g,{s:{}},u));
    }
    for(let i=0;i<130;i++){
      const d=H.hash(i);
      e(g,(d*750+u*390)%750-375,H.hash(i+12)*316-155,5,2,'#e5ffffb4',null,0,.37);
    }
  }
  function closeUp(g,id,u){
    const b=NorthPaint.brush(g,96);
    rr(g,-401,-174,802,355,97,'#100d276b');
    rr(g,-395,-177,790,346,92,low(g,-178,344,'#1c3257','#263056','#16172d'),rim,7);
    rr(g,-388,-170,776,331,87,null,gilt,4);
    g.save();g.clip();
    if(id==='letters'){
      paperFrame(g,-176,-2,.93,-.126,()=>{wagon(g,{s:{}},1);letter(g,'エイナル',0,91,28);});
      paperFrame(g,167,-1,.98,.08,()=>{sleigh(g,{s:{}},1);letter(g,'マーレン',0,91,28);});
    }
    if(id==='clasp'){
      paperFrame(g,-155,0,1,.033,()=>{
        for(let i=0;i<3;i++)letter(g,['フィン','ロッタ','ニルス'][i],0,-51+i*67,37);
      });
      clasp(g,26,-6,2.18);
      rr(g,92,-143,222,279,34,'#304368',gilt,4);
      g.save();g.clip();g.globalAlpha*=H.clamp(u*3,0,1);
      at(g,204,247,1.5,0,()=>WinterCreatures.draw(g,'mirrorNils',2.4,'idle'));
      g.restore();
    }
    if(id==='mark'){
      paperFrame(g,0,-2,1,.08,()=>{
        letter(g,'冬至　・　夜の当番',0,-61,28);
        rr(g,-131,-22,262,100,16,'#17284d',rim,3);strip(g,w.F('signal')||0,0,28,230);
      });
    }
    if(id==='chest'||id==='wick')token(g,id,u);
    if(id==='low'||id==='blizzard')road(g,u,id==='low');
    if(id==='meal'){
      p(g,'M-370 144L-212-21H195L360 145Z',low(g,-21,165,'#764349','#af5c39','#64333b'),rim,7);
      glowAt(g,0,0,236,.63);
      // 片側だけ引かれた椅子と、温かいスープ。町であけておく一席と同じ形。
      for(const x of [67,204])b.pillar(x,-114,21,257,true);
      rr(g,64,-107,161,107,34,low(g,-128,99,'#5c3231','#9f5540','#542434'),ink,5);
      p(g,'M162-95Q116-98 87-73Q75-20 144-20Q209-21 203-70Q178-89 162-95Z',null,gilt,4);
      star(g,144,-61,24,gold);
      rr(g,54,-7,173,31,8,metal(g,56,167),rim,4);
      table(g,-79,61,1.13);bowl(g,-157,54,1.39,u*2.2);
      e(g,1,48,65,14,'#fff8cf',ink,3);
      e(g,1,48,47,8,'#d4985c','#7bbebd',3);
    }
    if(id==='sea'){
      const b=NorthPaint.brush(g,201);
      b.fill(-385,-162,770,324,b.vert(-162,322,'#132145','#4e68a6','#202d51'));
      e(g,101,-75,35,35,white);glowAt(g,96,-70,83,.41);
      for(let i=0;i<120;i++)e(g,b.rand()*762-380,151-b.rand()*161,4+b.rand()*50,1.6,'#c3efff45');
      g.globalAlpha*=.71*sin(PI*u);at(g,0,0,[1,-1],0,()=>village(g,0,-9,.69,true));
      for(let j=0;j<52;j++){
        const x=(b.rand()-.5)*545+9*sin(j+3*u),y=b.rand()*144;
        e(g,x,y,12+b.rand()*37,1+b.rand()*.6,j%5?'#3c5393ad':'#d5eefff2');
      }
    }
    g.restore();rr(g,-382,-164,764,319,82,null,'#fbd98c',1.8);
    for(const s of [-1,1])b.rosette(s*384,-1,22,6);
  }
  A.cut=(g,id,t)=>{
    if(['firstTag','bleach','soup','writeArm','awake','frost','finTag','lottaTag'].includes(id)){
      const u=H.opts.calm?(t>.56?1:0):t;
      H.illustrations.window(g,Math.min(1,t*9),()=>{
        if(id==='frost')frostView(g,u);
        else if(id==='finTag'||id==='lottaTag')ownTag(g,id.slice(0,-3),u);
        else if(id==='firstTag'||id==='bleach')card(g,id==='bleach',u);
        else armView(g,id,u);
      });
      return;
    }
    const u=H.opts.calm&&id!=='tune'?.68:t;
    if(id==='panes'){
      mask(g,'M1234 205H1384V272H1234Z',()=>at(g,1207+204*u,310,.47,0,()=>WinterPeople.draw(g,'kagebito',t,'idle')));
      return;
    }
    if(id==='tune'){
      at(g,800,260,1,0,()=>music(g,u));return;
    }
    g.save();g.globalAlpha*=H.clamp(Math.min(t*8,14-14*t),0,1);
    g.fillStyle='#13112a88';g.fillRect(0,0,1600,900);
    at(g,800,394,1,0,()=>closeUp(g,id,u));g.restore();
  };
})(HV,Ch2,HV.winter);
