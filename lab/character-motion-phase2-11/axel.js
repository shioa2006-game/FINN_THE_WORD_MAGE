/* Phase 2.6 pupils.js からアクセルの制服と髪、指、杖を移植。眼を原点とする頭部と、Phase 2 のベルトを基準にした身頃を分離。 */
((U,P)=>{
  'use strict';
  const {p,e,at,rr,lg,rg,glow,star,path}=P, {sin,cos,PI,hypot,atan2}=Math;
  const skin='#652d28',edge='#291b2b', lash='#3b2028';
  const gold=(c,x,y,w,h)=>U.gold(c,x,y,w,h);
  const line=(c,d,s,w=1.5)=>p(c,d,null,s,w);
  const clip=(c,d,f)=>{c.save();c.clip(path(d));f();c.restore();};
  const mix=(a,b,u)=>a+(b-a)*u;
  // 開眼、虹彩、眉の高さと内端、口の半幅・弧・開き、頬、視線の補正、口角差。
  const expressions={
      normal:[.93,1,0,3,16,3.4,0,.14,0,0,-3.4],
      smile:[.8,1,1,1,17,5.3,1,.22,.1,0,-1.8],
      happy:[1,1.03,-2,2,19,5.1,9,.23,0,-.7,-2.2],
      laugh:[0,1,-5,.5,21,6,18,.4,.1,-2,-1.8],
      wow:[1.35,.73,-5,-2,9,0,13,.13,.1,-1,0],
      sad:[.72,1.03,3,-4.7,13,-2.6,0,.18,-.3,3.2,.5],
      worry:[1.08,.9,-1,-4.1,11,-1.3,3,.28,.13,.3,2],
      angry:[.91,.88,5,6,16,-2,9,.36,0,-.3,-1],
      brave:[.98,.95,3.2,4.7,13,-.7,0,.12,0,0,0],
      think:[.72,1,2,1,8,-1.1,0,.13,-.4,-2,1.9],
      unique:[.7,.94,3,3.5,12,-2.2,0,.64,.76,-.1,3],
      calm:[.58,1,1,1,11,1.4,0,.13,.1,.4,-.8],
      relief:[.17,1,1,-2,16,4.7,3,.44,-.15,2,.7],
      tired:[.37,1,2,-.1,13,-1.3,0,.08,-.12,2.3,1.6],
      pain:[0,.89,4,6,13,-3,8,.41,0,.3,2.8],
      sleepy:[.16,.93,2,-1,7,.1,3,.32,0,3,1],
      smug:[.73,.95,-1,4,20,6.6,0,.18,.62,-1.4,-5.8],
      shy:[.81,.94,2,-3,10,1.45,.7,.78,-.93,4,3.7],
      pout:[.7,.91,5,5,8,-2.4,0,.48,.8,1.3,1.6]
  };
  function iris(c,o){
    const q=o.lod;
    const tone=['#282448','#2b4c8a','#499de0','#92fffd'];
    const rx=10.6, ry=12.7;
    e(c,0,0,rx,ry,lg(c,0,-ry,0,ry,...tone),'#252244',1.5);
    if(q){
      e(c,0,0,rx-1,ry-1,rg(c,0,ry-3,0,ry*1.54,tone[3],tone[2],tone[1],tone[0]));
      e(c,.5,ry-5,rx*.55,3.7,tone[3]+'bc');
      if(q===2)for(let j=1;j<11;j++){
        const a=j*PI/11, x=cos(a), y=sin(a);
        line(c,`M${x*rx*.57} ${y*ry*.57}L${x*(rx-1.5)} ${y*(ry-1.5)}`,j%2?'#fff6b67c':tone[0]+'4c',.7);
      }
    }
    e(c,0,-1,rx*.47,ry*.57,lg(c,0,-4,0,9,tone[0],tone[0],tone[1]));
    if(q===2){
      e(c,-1,-8,8.4,4.2,'#9ecbff53',null,0,-.21);
      e(c,-2,ry-4,2.5,1.25,'#d3fff8');
    }
    e(c,-4.1,-3.7,2.84,2.8,'#fffeef');
    if(q)e(c,5.7,3.7,1.4,1.45,'#fffcef');
  }
  function eye(c,o,s,v){
    const [open,size,by,rake,,,,,glance,down]=v, q=o.lod, m=o.mood;
    const laugh=m==='laugh', a=open*(1-o.blink);

    const roll=-.088, y=(1-a)*6;
    at(c,s*34.4,s*-.95,[s*(1-s*o.turn*.046),1],s*roll,()=>{
      const tilt=-2-Math.min(2.7,rake*.5);
      const h=14, l=-20, r=20;
      const top=`M${l} ${y-1.4*a} C-10 ${y-a*h} 7 ${y-a*(h+6)} ${r} ${y+a*(tilt-4)}`;
      const lid=top+` C${r+.6} ${y+a*10} -4 ${y+a*22} ${l} ${y-1.4*a}Z`;
      if(a>.05){
        p(c,lid,q?lg(c,0,y-h,0,y+h,'#c69285','#fff9ec','#fffefd'):'#fff7ea');
        clip(c,lid,()=>{
          const look=Math.max(-1,Math.min(1,o.look+glance));
          at(c,-2.8+5.35*s*look,.6+down,[s*size,size],-s*roll,()=>iris(c,o));
          p(c,top+`l0 6Q3 ${y-a*14} ${l} ${y+4}Z`,'#4b233831');
        });
        if(q){
          line(c,`M${l+2} ${y-4*a}Q-5 ${y-a*(h+9)} 12 ${y-13*a}`,'#a753398f',1.2);
          line(c,`M12 ${y+a*8} Q17 ${y+a*6} ${r} ${y+a*.8}`,'#93534c',1.25);
        }
      }
      const taper=6;
      const arch=laugh?'M-17 6 Q-1-14 18 4Q20 5 26 1 Q25 9 15 8 Q1-5-17 9Z':
        top+` q5 2 ${taper} -4 q-3 8 ${1-taper} 9 C8 ${y-a*(h+2)+2} -9 ${y-a*h+2} ${l} ${y-1.4*a+2}Z`;
      p(c,arch,lash,lash,.96);
      const lift=m==='think'?s*4:(m==='normal'||m==='unique')?-s*(2+3*o.unique):0;
      at(c,0,by-25+lift,1,-rake/17,()=>{
        p(c,'M-17 2Q-16-2-12-3L8-6Q14-6 20-1Q13-4 7-3L-12 3Q-15 4-17 2Z',lg(c,-16,0,18,0,'#884222','#c47831','#99511f'),'#79401d',.9);
      });
    });
  }
  function face(c,o,pin){
    const q=o.lod,table=expressions;
    const v=table.normal.map((n,i)=>mix(n,o.facial[i],i>=4&&i<=6?o.say:o.emote));
    pin('head',0,-167);
    // 払った房が戻ると、アクセルは先に片方の口角を持ち上げる。
    if(o.proud){
      v[4]+=4*o.proud;v[5]+=5.6*o.proud;
      v[10]=mix(v[10],-4.5,o.proud);
    }
    const [,,,,width,arc,open,pink,,,asym]=v;
    const cheek='M-66-24Q-67 8-57 28Q-47 55-9 72Q-2 76 4 75Q21 70 44 52Q60 38 64 7L69-31Q56-90 2-92Q-61-85-66-24Z';
    for(const s of [-1,1])at(c,60*s,7,[s,1],0,()=>{
      p(c,'M-6-9C13-28 27-15 19 4Q11 25-4 23Z',lg(c,1,-5,18,20,'#f69169','#ffdfbb','#f9b07e'),skin,2.1);
      p(c,'M0-6Q20-20 15 1Q9 17 0 18Q12 6 5 2Z','#be6149');
      if(q)line(c,'M6-7Q15-14 15-1M3 10Q0 2 9 1','#98462f',1.35);
    });
    p(c,cheek,lg(c,-51,-36,18,81,'#e39361','#ffe1bd','#ffe8ce','#ffd8b6'),skin,2.35);
    clip(c,cheek,()=>{
      p(c,'M-70 10L-51-33Q-30-25-14-46Q-6-36 13-47L20-53Q18-34 6-22Q37-25 48-44L66-6L66-79L-64-79Z','#d0755075');
      if(q)p(c,'M-73-41L-72 45L-19 74L0 81L67 59L70-15Q59 40 42 50Q5 78-9 69Q-60 51-73-41Z','#d5755152');
      for(const s of [-1,1]){
        const x=s*43;
        e(c,x,20,25,17,rg(c,x,20,1,17,P.a('#ff6861',pink),P.a('#fc8668',pink*.56),'#ff776000'));
        if(q===2||pink>.4)for(let j=-6;j<=6;j+=6)line(c,`M${x+j-2} 23l3-5`,P.a('#cc584b',pink+.09),1.1);
      }
      c.translate(o.turn*4,0);pin('eyes',0,0);
      for(const s of [-1,1])eye(c,o,s,v);
      line(c,'M1 17l-1 5 2 1','#c57356',1.4);
      if(q===2)line(c,'M-2 17l.4 2','#fff3cf',1.7);
      // 片方の口角がいつも先に上がる。
      at(c,0,41,1,asym/width,()=>{
        pin('mouth',0,3);
        const a=open+o.talk*(open>6?4:9),w=width+o.talk*2;
        const top=`M${-w} 0Q-1 ${arc*1.55-a*.2} ${w} 0`;
        if(a>1){
          const lip=top+` C${w*.72} ${arc+a*1.37} ${-w*.72} ${arc+a*1.32} ${-w} 0Z`;
          p(c,lip,'#64232b','#6f2a29',1.5);
          clip(c,lip,()=>{
            e(c,2,arc+a+1,w*.96,a*.76,lg(c,0,arc+a*.34,0,arc+a,'#ee755f','#ffb28e'));
            if(arc>1||o.mood==='angry')p(c,top+`L${w-2} 3Q0 ${arc*1.6+4} ${-w+1} 2Z`,'#fff7dc');
          });
        }else line(c,top,'#7e3025',1.8);
        if(q===2)line(c,`M-4 ${arc+a+4}h7`,'#fff2d8',1.3);
      });
      if(o.unique){
        const sweat=o.unique*(1-.85*o.proud);
        at(c,-53,10,sweat,0,()=>p(c,'M0 0Q-6 11 0 12Q5 12 0 0Z','#bbf9fe','#6493b4',1.1));
      }
    });
  }
  // 指で上げるのは額に落ちた一房だけ。根は (24,-96)、中指は (-40,-36) を通る。
  function comb(o){
    const wave=(...args)=>U.wave(...args)*o.gesture,t=o.t;
    const brush=wave(t,.99,1.75,1.85,2.32);
    const curl=wave(t,.99,1.75,2.04,2.61)+.094*wave(t,1.88,2.02,2.06,2.27)-.061*wave(t,2.32,2.64,2.67,2.98);
    const chin=wave(t,.38,1.39,2.31,3.51);
    o.nod-=chin;
    o.tilt+=.086*chin-.055*wave(t,.29,.8,.83,1.41);
    o.comb={brush,curl,reach:wave(t,.23,.99,2.27,3.48),leave:wave(t,1.85,2.32,2.41,3.48)};
  }
  function axel(c,o,pin){
    const q=o.lod,k='#683021', d='#a65425', m='#e09336', h='#ffcc5b', hi='#fff2ae';
    const g=(x,y,x2,y2,...stops)=>lg(c,x,y,x2,y2,...stops);
    p(c,'M-87-14Q-99-69-74-108Q-66-118-34-125Q14-157 76-117Q100-105 106-124Q110-97 91-88Q107-83 115-96Q113-72 94-65Q109-40 94-21Q91-15 100-7Q89-8 84-14Q92 5 82 20Q78 35 86 42Q75 40 70 32Q61 50 72 55Q61 54 55 45Q57 62 47 64L48 54Q40 57 37 67L30 61L-35 61Q-54 77-49 49Q-59 59-69 55Q-58 45-68 32Q-72 44-86 46Q-72 32-82 14Q-101 3-103-12Q-98-7-87-14Z',
      g(-38,-138,-14,63,h,m,d,'#833c21','#ba6429'),k,2.5);
    if(q){
      p(c,'M21-123Q72-102 84-108L77-103Q98-101 104-113Q97-88 68-92Q89-80 108-87Q95-63 69-78Q93-64 96-37L90-39L81-24L77-55Q63-79 39-77Z',g(93,-104,97,-40,hi,h,m));
      line(c,'M67-91Q86-72 109-87M75-76Q93-60 96-39M-74 13Q-66 32-80 43M73 8Q74 26 82 37',d,1.8);
    }
    face(c,o,pin);
    // すっと細く落ちるこめかみ。耳の上を刈り上げ、房の流れを右へ揃える。
    p(c,'M-86-33Q-82-71-39-92Q21-123 70-90Q80-74 93-67Q100-51 89-21Q82-37 73-38Q76-17 63 8L61-20L53-38L43-53Q33-49 16-56Q-2-45-17-52Q-34-34-46-41Q-60-31-64-1Q-71-10-69-28Q-81-25-83-18Z',g(38,-97,58,-7,'#b75a24','#e39942','#ab5824','#e49f48'),k,1.95);
    if(q){
      p(c,'M53-64Q65-46 82-41Q65-41 63-38Q73-40 66-10L61-26L49-46L27-59Z M-69-20Q-70-39-45-58L-43-44Q-60-38-69-20Z',d);
      line(c,'M-70-36Q-79-34-81-21M60-71Q74-54 85-56M69-53Q82-46 90-48',h,2.1);
      if(q===2)line(c,'M71-46Q78-35 89-35M62-64Q83-35 98-60M-78-34Q-75-61-55-71',k,1.35);
    }
    const curl=o.comb?.curl||0;
    const combed=U.clamp(curl);
    at(c,-65,-31,1,.018*o.sway,()=>{
      c.translate(65,31);
      // 表の束を押し上げた場所だけ下の髪の輪郭も少し退く。
      const crest=`M-87 ${-24-27*curl}
        Q-102 ${-39-32*curl} -99-88Q-98-130-51-148C-46-159-34-170-13-172Q-22-168-25-158C-3-174 46-168 69-143C94-117 94-92 71-77C59-69 45-72 38-83Q31-49 9-38Q15-53 12-64
        C-14 ${-31-22*curl} -44 ${-37-20*curl} -50 ${-24-20*curl}
        Q-51 ${-31-23*curl} -48 ${-39-21*curl}
        C-71 ${-25-17*curl} ${-102+14*curl} ${-29-14*curl} ${-115+27*curl} ${-59-6*curl}
        Q${-99+12*curl} ${-49-14*curl} ${-90+8*curl} ${-53-5*curl} Q-94 ${-28-22*curl} -106 ${-25-19*curl} Q-94 ${-23-19*curl} -87 ${-24-27*curl}Z`;
      p(c,crest,g(-42,-160,6,-38,'#df832d','#ffd86d','#ffce5b','#d87929','#efa343'),k,2.45);
      clip(c,crest,()=>{
        p(c,'M-98-53Q-78-129-13-145C38-158 72-121 64-105Q48-148 0-133Q-45-124-69-82L-59-105Q-91-44-98-53Z M-90-119Q-66-152-31-153Q-55-143-63-128Z',g(-66,-146,-42,-90,hi,h));
        p(c,'M-112-49Q-73-38-56-55Q-26-99-4-100L-23-82Q19-107 44-108Q19-101 3-84Q13-89 29-90L9-64L6-42L-109-8Z',g(-16,-98,-1,-31,'#e09b37','#c16822','#913814'));
        p(c,'M-86-33Q-67-38-51-57C-26-81-18-92 27-95Q-29-83-39-50Q-56-36-86-33Z',h);
        p(c,'M31-84Q25-111 51-116C69-117 66-99 54-97C67-91 85-103 80-124Q101-93 79-76Q45-59 39-76Z',g(44,-114,63,-64,'#ae4e1d','#b85c1e','#e99830'));
        line(c,'M-93-53C-75-60-68-107-20-120M-50-33Q-23-70 7-77M36-81Q31-93 42-102C53-110 62-104 54-97Q67-98 63-110M17-63Q30-86 24-100',k,1.55);
        if(q){
          p(c,'M-73-122L-56-136L-55-130L-26-146L-29-137L-13-145L-18-132L-4-141L-9-126L-31-117L-26-125L-57-107L-51-116L-73-103Z',g(-57,-118,-8,-138,'#fff8c9',hi,'#ffdf67'));
          p(c,'M18-138Q52-133 57-118Q48-122 43-119Q35-131 18-138Z M69-102Q76-108 72-124Q82-107 69-102Z M-17-45L4-66L-6-47Z',hi);
          line(c,'M-61-137Q-50-146-34-149M-93-94Q-79-129-55-137M-42-93Q4-131 39-107M78-115Q77-135 48-149',d,1.45);
          if(q===2){
            line(c,'M-80-82Q-49-153 13-145M-75-94L-71-100M45-141Q61-136 69-122M40-93Q42-78 57-80M-80-46Q-66-48-62-57','#fff6bf',1.55);
            line(c,'M-26-104Q7-126 42-109M-81-66Q-52-98-60-104M-64-57Q-52-80-33-88M43-100Q44-88 53-88','#c66a29',1.23);
          }
        }
      });
    });
    if(q){
      p(c,'M-24-149Q-59-164-85-130Q-93-120-88-106Q-72-130-24-149Z',g(-79,-138,-39,-139,'#ffc457','#ffe781','#f0a73c'),k,1.55);
      p(c,'M-95-66Q-79-97-42-105Q-76-94-78-81Q-86-69-95-66Z M-87-87Q-63-124-16-129Q-51-123-61-100Z','#b755213e');
      p(c,'M-94-64Q-82-73-76-94L-76-87L-58-100Q-72-82-94-64Z M-89-87L-78-99L-83-89ZM22-132Q53-126 59-118Q49-120 44-118Z','#fff6c585');
      line(c,'M-91-88Q-76-117-49-126M-37-140Q-61-134-69-112','#c76d2b',1.25);
      line(c,'M-82-124Q-71-137-63-139M-61-135L-54-140M-16-119Q-10-123-2-124M53-83Q73-85 76-98',hi,1.85);
    }
    if(q===2){
      line(c,'M-72-125Q-29-170 14-151M-50-142Q-15-178 41-160M17-157Q47-166 72-146M-80-71Q-80-88-65-98','#a04b25',1);
      line(c,'M-62-125L-55-129M-41-135L-33-138M22-143Q36-142 40-139','#fff9c7',2);
    }
    // 前髪の根元だけ固定し、毛先が指の前を離れたあと一度弾ませる。
    at(c,-65,-31,1,.018*o.sway,()=>{
      c.translate(65,31);
      c.translate(24,-96);
      c.transform(1+.13*curl,.495*curl,-.32*curl,1-.235*curl,0,0);
      c.translate(-24,96);
      pin('lock',-40,-36);
      const lock=`M-89-30Q-70-28 -57-42
        C-35 ${-50+10*combed} -5 ${-91+5*combed} 24-96
        C17-54-13-25-43-21Q-26-26-21-51Q-55-13-89-30Z`;
      p(c,lock,g(-22,-93,-9,-19,'#d97723',h,'#ffa53c'),k,1.9);
      if(q)clip(c,lock,()=>{
        p(c,'M-67-31Q-33-41-25-60Q-26-53-25-48Q-42-31-67-31ZM-33-28Q-14-41-9-73Q-8-58 3-67Q-13-38-33-28Z','#b85a26');
        line(c,'M-42-45Q-10-80 17-90M-12-49Q-7-58-7-62',hi,1.9);
        line(c,'M-18-47Q-2-31-26-22M-38-55C-17-79-6-79 32-98','#aa5027',1);
        if(q===2)p(c,'M-54-38L-32-53L-40-43L-36-43L-46-37ZM-7-75L-11-63L1-71L-8-69Z',hi);
      });
    });
  }
  // アクセルの杖。家伝の二語を硝子の青と焔の赤で並べる。
  function rod(c,o,pin){
    const q=o.lod;
    at(c,0,0,1,o.rodAngle,()=>{
      pin('grip',0,0);
      p(c,'M-7-39L6-39L5 106L-4 110Z',lg(c,-6,0,6,0,'#211b29','#743d31','#422330','#241927'),edge,2);
      for(const y of [-31,-20,32,79,86])rr(c,-8,y,16,5,1,gold(c,-6,y,14,4),skin,1);
      p(c,'M-6-29L-11-39L0-50L10-40L6-29Z',gold(c,-10,-41,22,3),edge,1.8);
      p(c,'M0-46L6-39L0-31L-7-39Z',lg(c,-6,-46,8,-33,'#9affff','#3581cb','#203465'),edge,1.4);
      p(c,'M0 153Q-12 135-15 111L-6 94L6 94L16 112Q13 132 0 153Z',gold(c,-17,115,30,17),edge,2.3);
      p(c,'M0 145L-11 113L0 101L11 113Z',lg(c,-9,119,9,124,'#b02d2a','#ff8031','#a3201a'),'#903321',1.4);
      p(c,'M0 142L-2 119L-10 113Z M-2 119L0 101L9 113Z','#ffcc68');
      for(const s of [-1,1])at(c,0,98,[s,1],0,()=>{
        p(c,'M0-6Q20 4 27-13Q31 4 23 16L24 8Q15 21 9 21Z',gold(c,8,0,25,13),skin,1.6);
        if(q)line(c,'M8 2Q22 9 26-6','#fff3a6',2);
      });
      if(q)line(c,'M-10 112L-2 119L9 113M-2 119L0 107','#fff2cc',1.35);
      pin('tip',0,153);
      if(o.cast)glow(c,0,148,48,'#ff743e',o.cast*.79);
    });
  }
  // 決闘で乱れた房は肩より少し遅れて跳ね、抗議のあと声を落とす。
  function prepare(v){
    const {action:a,state,u}=v,k=v.strength??1,t=u*4;
    const full=Math.min(1,v.amp)*k,gesture=a==='comb'?k:0;
    const phase=(yes,x=.06,y=.28,z=.72,w=.96)=>yes?full*U.wave(u,x,y,z,w):0;
    const wet=state==='wet'?v.amount:0,fire=state==='fire'?v.amount:0,float=v.float;
    const doze=state==='sleep'?v.amount:0,flower=state==='flower'?v.amount:0;
    const strike=phase(a==='hit',.08,.21,.3,.76), taunt=phase(a==='taunt'),cross=phase(a==='cross');
    const duel=a==='duel', lost=phase(duel,.03,.12,.23,.34);
    const wow=Math.max(lost,phase(a==='wow',.04,.19,.48,.9),wet*.51,fire*.38);
    const panic=Math.max(phase(a==='panic',.055,.19,.64,.9),wet,fire);
    const smug=phase(a==='smug'),shy=duel?phase(true,.55,.69,.82,.97):phase(a==='shy');
    const pout=duel?phase(true,.23,.34,.49,.64):phase(a==='pout');
    const stance=phase(['ready','chant','cast'].includes(a),.025,.19,.72,.965);
    const chant=phase(a==='chant'||a==='cast',.17,.36,a==='cast'?.47:.66,a==='cast'?.55:.88);
    const fireSpell=phase(a==='cast',.478,.545,.615,.829);
    const recoil=phase(a==='cast',.545,.58,.595,.676);
    const chin=phase(a==='cross'||a==='taunt'||a==='smug');
    const sway=v.amp*sin(v.beat*2+v.phase-.52)+.78*strike-.59*recoil+.54*panic*sin(31*u);
    const blink=Math.max(v.blink,phase(duel,.23,.25,.27,.3));
    const autoEffect={wet:'wow',fire:'worry',light:'smug',flower:'smug',sleep:'sleepy',float:'worry',small:'angry',big:'smug'};
    const moveMood={smug:'smug',taunt:'smug',cross:'smug',comb:'unique',talk:'smile',panic:'worry',
      wow:'wow',pout:'pout',shy:'shy',ready:'brave',chant:'brave',cast:'brave',hit:'pain'};
    const auto=autoEffect[state]||moveMood[a];
    const mood=v.manual?v.mood:duel?(u<.27?'wow':u<.6?'pout':'shy'):auto||'normal';
    const emote=v.manual?1:duel?phase(true,.015,.14,.8,.96):strike||phase(!!auto&&a!=='hit',.06,.215,.74,.956);
    const say=v.manual?1:duel?phase(true,.032,.161,.82,.98):strike||phase(!!auto&&a!=='hit',.092,.252,.79,.978);
    const table=expressions;
    const facial=duel&&!v.manual?table.wow.map((n,i)=>mix(mix(n,table.pout[i],U.smooth((u-.21)/.12)),
      table.shy[i],U.smooth((u-.54)/.13))):table[mood]||table.normal;
    const unique=v.manual?0:Math.max(mood==='unique'?emote:0,panic,.62*lost,.33*shy);
    const nod=-chin*.74+shy*.89+.4*pout+.13*sin(v.beat*5)*v.talk+.23*doze;
    const o={...v,t,gesture,wet,fire,panic,shy,pout,smug,taunt,cross,lost,stance,chant,fireSpell,recoil,
      talk:v.talk*(1-doze),mood,emote,say,facial,blink,unique,proud:v.manual?0:phase(a==='comb',.48,.63,.805,.957),
      breath:v.amp*v.breath,hit:strike,sway,nod,turn:-.72*shy+.58*pout+.43*stance+.21*taunt,
      cast:a==='ready'?0:Math.max(chant*.64,fireSpell),wow,joy:0,think:0,special:phase(a==='comb'),
      look:-v.look+.33*stance-.21*shy+.27*panic*sin(16*u)-.43*flower,
      tilt:.011*sway+.13*shy-.07*pout+.086*taunt-.061*smug-.096*wow-.072*chin+.085*doze+
         .07*strike+.074*float+.068*panic*sin(26*u)+.067*stance-.068*fireSpell,
      lean:-.03*chin+.054*taunt-.101*strike-.068*wow+.036*stance-.085*chant+.076*fireSpell-.097*recoil,
      lift:1.9*v.breath*v.amp+3*nod-5*wow+7*strike+6*recoil-5*chin-2*stance+4*chant+4*doze+3*flower,
      rodAngle:-.36+.026*sway-.3*taunt+1.53*cross-.88*stance-.97*chant-.46*fireSpell+
         .09*recoil-.21*panic+.4*pout+.36*shy-.19*strike-.31*float};
    if(a==='walk'){
      const gait=o.gaitPose=FamilyAct.steps(v,true);
      o.lean+=gait.facing*.105*gait.intensity;
      o.lift+=gait.bounce*.65;
      o.turn+=.32*gait.facing*gait.intensity;
      o.sway+=.72*gait.swing;
      o.rodAngle-=.22*gait.swing+.09*gait.intensity;
    }
    if(gesture)comb(o);
    else if(panic||strike||lost||pout){
      o.comb={brush:0,reach:0,leave:0,curl:panic*(.16*sin(31*u)+.44*fire-.53*wet)
          +.34*strike*sin(23*u)-.43*lost-.31*pout};
    }
    return o;
  }
  // 肩口の真下に肘を置いてから、前腕が胴の表に出る順番を決める。
  function plan(o,s){
    const left=s<0,S=o.special;
    let x=left?98:152,y=left?468:523,ex=left?159:126,ey=425;
    let roll=left?1.17:-.22;
    // 胸の内側で返す腕と、外へ投げ出す腕とで肘を回る側を選ぶ。
    // 手首を直線移動すると、途中で袖の中へ消えて袖口が半回転する。
    function move(t,X,Y,Ex,Ey,R,outward=false){
      if(!t)return;
      const from=atan2(y-ey,x-ex),to=atan2(Y-Ey,X-Ex);
      const throughChest=left?!outward:!!o.cross;
      const unwrap=a=>throughChest&&a<0?a+2*PI:a;
      const r=mix(hypot(x-ex,y-ey),hypot(X-Ex,Y-Ey),t);
      const angle=mix(unwrap(from),unwrap(to),t);
      ex=mix(ex,Ex,t);ey=mix(ey,Ey,t);
      x=ex+r*cos(angle);y=ey+r*sin(angle);roll=mix(roll,R,t);
    }
    const {cross,taunt,shy,pout,wow,panic,stance,chant,fireSpell,recoil,smug,float,hit,lost}=o;
    if(left){
      if(o.comb?.reach){
        // 前髪の局所行列を逆算して、中指を髪と同じ座標に置く。
        const {brush:b,reach:r,leave:l}=o.comb;
        const ax=-40-27.52*b,ay=-36-45.78*b;
        const w=.018*o.sway,a=o.tilt-.036*S;
        const X=-65+(ax+65)*cos(w)-(ay+31)*sin(w);
        const Y=-31+(ax+65)*sin(w)+(ay+31)*cos(w)-75;
        const px=-(o.turn*6+X/1.04*cos(a)-Y*sin(a));
        const py=258+o.nod*5+X/1.04*sin(a)+Y*cos(a);
        const angle=2.49+.18*b+.57*l;
        move(r,px+95*sin(angle)+93*l,py-95*cos(angle)-24*l,164+14*b+22*l,329-51*b-39*l,angle-.024*o.sway);
        x+=30*sin(r*PI);ex+=30*sin(r*PI);ey-=22*sin(r*PI);y-=22*sin(r*PI);
        y-=o.breath*2*r;
      }
      move(cross,-49,402,108,420,1.64);
      move(smug,112,449,178,406,1.32);
      move(taunt,229+8*sin(o.u*15),352+11*sin(o.u*15),152,410,-1.53-.11*sin(o.u*15),true);
      move(shy,151,267,185,360,3.14);
      move(pout,103,436,191,390,1.23);
      move(wow*(1-(o.comb?.reach||0)),186,322,169,411,2.49);
      move(lost,106,254,167,370,2.8);
      move(panic*(1-(o.comb?.reach||0)),156+19*sin(30*o.u),224+14*cos(30*o.u),190,334,2.19);
      move(stance,145,426,202,388,1.02);
      move(chant,60,345,146,414,1.97);
      move(fireSpell,199,445+16*recoil,178,380,.33);
      move(hit,84,362,162,399,2.17);
      move(float,189,351,173,417,2.39);
    }else{
      move(S,158,527,138,431,-.38);
      move(cross,-55,353,101,380,1.64);
      move(taunt,153,467,137,375,-.32);
      move(smug,155,461,146,393,-.37);
      move(shy,126,520,129,415,.1);
      move(pout,103,490,176,415,.36);
      move(wow,206,436,162,397,-.57);
      move(panic,204,424+24*sin(35*o.u),174,356,-.44);
      move(stance,214,387,151,417,-.89);
      move(chant,121,323,169,397,-1.69);
      move(fireSpell,272-21*recoil,330-17*recoil,169,368,-1.54);
      move(hit,192,444,167,387,-.44);
      move(float,224,406,173,374,-.95);
    }
    if(o.gaitPose){
      const {intensity,swing}=o.gaitPose;
      // 杖の腕は短く引き、空いた手は肘を曲げたまま反対脚と前に出す。
      const reach=U.clamp(.5+.5*s*swing)*2-1;
      const upper=(left?.83:.71)+.28*reach;
      const lower=left?-1.87+.77*reach:.18+.34*reach;
      const arm=left?123:116, fore=left?88:101;
      const u=76+arm*sin(upper),v=321+arm*cos(upper);
      move(intensity,u+fore*sin(lower),v+fore*cos(lower),u,v,-lower);
    }
    y+=o.breath*2;
    return {x,y,ex,ey,s,roll:roll+.024*o.sway,left};
  }
  function sleeve(c,o,x,y,x2,y2,lower){
    const q=o.lod, len=hypot(x2-x,y2-y);
    at(c,x,y,1,atan2(x-x2,y2-y),()=>{
      const tube=lower?`M-25 2C-19-26 22-26 25 2L22 ${len}H-20Z`:
        `M-28 0Q-9-38 28-4L24 ${len}Q0 ${len+38}-24 ${len}Z`;
      p(c,tube,lg(c,-26,-1,23,7,'#2a2338','#4b435e','#39334e','#272339'),edge,2.3);
      clip(c,tube,()=>{
        if(q){
          p(c,`M-25 ${len*.64}L12 ${len*.57}L-12 ${len*.7}L-21 ${len}Z M24 ${len*.42}L1 ${len*.83}L25 ${len*.63}Z`,'#1c16285e');
          line(c,`M-19 15L-15 ${len*.76}M-12 9L-14 51`,'#c19bc149',1.9);
        }
      });
    });
  }
  function hand(c,o,a,pin){
    const q=o.lod,{x,y,ex,ey,roll,left}=a;
    sleeve(c,o,ex,ey,x,y,true);
    // 握りを独立した回転軸にして道具と同じ変換を共有する。
    at(c,x,y,1,roll,()=>{
      const grip=!left&&o.gear, reach=left&&o.taunt>0;
      const f=lg(c,-12,-6,9,63,'#e99a75','#ffe2ba','#ffd8b3','#ef9e72');
      if(grip){
        p(c,'M-15-9Q-11 4-22 22L-20 47Q-18 64-1 65L17 61L24 51L21 22Q14 8 14-14Z',f,skin,2.3);
        at(c,2,39,[1/1.04,1],-roll,()=>{
          rod(c,o,pin);
        });
        p(c,'M-15 6Q-24 20-22 41L-17 52Q-2 62-5 41Q-2 29 9 35L19 39Q27 46 22 25L17 4',f,skin,2);
        line(c,'M-4 42Q-2 35 4 38M17 47L21 39M14 54Q15 51 20 48M6 61L11 57','#b46341',1.4);
      }else if(left&&o.comb?.reach){
        // 髪に沿わせた中指と人差し指。薬指と小指は順に折る。
        const fOpen=o.gesture*U.wave(o.t,.32,.93,2.13,3.2);
        const j=54+34*fOpen,k=68+27*fOpen,l=65+12*fOpen;
        pin('finger',0,k);
        p(c,`M-16-10L-16 10Q-24 17-23 30L-19 53Q-9 60-8 47L-10 32
          L${-13-4*fOpen} ${j-6}Q${-13-5*fOpen} ${j+3} -7 ${j}L-3 51
          L-5 ${k-5}Q-4 ${k+4} 4 ${k-1}L7 51L8 ${l-3}Q11 ${l+4} 16 ${l-2}
          L19 52L19 63Q23 69 26 57L25 31L16 3L15-11Z`,f,skin,1.75);
        if(q){
          p(c,'M-13 7L-10 35L-10 44Q-9 62-19 54L-24 31Z M17 10L18 43L17 58L24 56L25 27Z','#d66b422b');
          line(c,`M-13 ${j-11}L-14 ${j-5}M-1 ${k-12}L-1 ${k-6}M12 ${l-12}L12 ${l-7}`,'#ffedd0',1.9);
        }
        line(c,'M-17 44Q-16 41-11 43M5 43L7 55M17 44L19 55','#c17755',1.3);
      }else if(reach){
        // 手のひらを上に向けて二度招く。人差し指、中指、薬指、小指は少しずつ時差を付ける。
        const curl=U.smooth(o.taunt/.67);
        p(c,'M-15-9Q-12 4-23 27L-18 44Q-11 58 18 52L22 17L16-9Z',f,skin,1.9);
        for(let j=3;j>=0;j--){
          const bend=curl*(.56+.38*sin(o.u*27-j*.47));
          const base=11-j*8,len=[38,42,39,29][j],b=base-3+14*bend;
          const k=45+len-9*bend,h=b+3+15*bend;
          p(c,`M${base-6} 38 Q${b-11} 58 ${b-5} ${k-8} Q${b-3} ${k} ${h-3} ${k+2}
            C${h+3} ${k+3} ${h+8} ${k-5} ${h+1} ${k-8} L${b+5} ${k-14} L${base+6} 38`,
            f,skin,1.54);
          if(!j)pin('finger',h,k);
        }
        p(c,'M-20 33Q-24 20 11 13Q26 1 37 6Q41 11 36 14L25 19Q16 33 3 31',f,skin,1.9);
        line(c,'M-13 31Q4 29 8 45M-11 44Q-5 43-2 48','#bf634b',1.35);
      }else{
        p(c,'M-16-10L-16 10L-23 24L-18 52Q-8 60-7 50L-9 33L-2 46L-8 68Q-6 75 0 72L7 68Q8 72 16 66L26 36L16-11Z',f,skin,2.3);
        line(c,'M0 69L7 46L5 39M8 67L15 45L14 36M-19 49L-14 48','#bf6844',1.3);
      }
      if(!left&&!grip)pin('tip',0,48);
      if(q)line(c,'M8 12L14 23M-18 26L-18 32','#fff1d2',2.15);
    });
    at(c,x,y,1,atan2(ex-x,y-ey),()=>{
      p(c,'M-28 0Q-29 10-18 12L21 10Q30 8 29 0L10-11Z','#9b654f',skin,2);
      p(c,'M-28-4Q-34-17-30-42Q-15-50 27-43Q32-41 31-31L30 3Q29 9 25 6Q1-1-24 6Q-29 8-28-4Z',lg(c,-26,-25,29,-12,'#a7745e','#f6dac0','#fff1d8','#eac6a9'),'#4c2821',2.35);
      p(c,'M-29-38L-19-43L-22-25L-16 4L-26 6Z','#7a493349');
      U.stud(c,18,-20,6.5,q);
    });
  }
  function insignia(c,o){
    if(!o.gear)return;
    line(c,'M29 317Q56 350 86 324M31 324Q67 366 86 324','#6b3626',3.4);
      line(c,'M29 317Q56 350 86 324M31 324Q67 366 86 324','#ffce73',1.95);
      at(c,86,322,.97,0,()=>{
        p(c,'M-10-8L0-12L10-8L9 6L0 17L-10 6Z',gold(c,-9,-7,22,25),'#5a3426',2.1);
        p(c,'M-6-5L0-8L6-5L5 5L0 10L-6 5Z','#922744');
        star(c,0,0,5,'#fff8c8');
      });
  }
  // 制服の原画は正面歩行用。駆け足では袖のように膝までの中心線に沿って布を取る。
  // 半歩ずつ開く裾の下は既存のカフスとブーツをそのまま描く。
  function runningLegs(c,u,pin){
    for(const {s,ax,ay,offset,lift} of u.strides)at(c,0,0,[s,1],0,()=>{
      const x=53+.53*offset, y=721-31*lift;
      const cuff=ay-33;
      const a=x+32,b=x-32;
      const leg=`M-4 505L73 505 Q${a-12} ${y-92} ${a} ${y-15}
        Q${a+5} ${y-2} ${a} ${y+12}
        L${ax+30} ${cuff+6} H${ax-29}
        L${b} ${y+18} Q${b-4} ${y} ${b} ${y-13} L-3 562Z`;
      p(c,leg,lg(c,x-32,y,x+32,y-8,'#352839','#4b3d4b','#3e3342'),edge,2.4);
      clip(c,leg,()=>{
        p(c,`M${b-4} ${y-15}l33 21 -19 4 -7 21 -12 -4ZM${a+5} ${y-17}l-26 16 17 -4 -9 15 25 6Z`,'#291d2d96');
        line(c,`M42 546Q${x+5} ${y-5} ${x+1} ${y+4}L${ax+2} ${cuff+5}`,'#26182a96',1.7);
      });
      pin(s<0?'kneeR':'kneeL',x,y);
    });
  }
  function pupil(c,o,pin){
    if(!o.gaitPose){pin('footL',84,1004,!o.float);pin('footR',-84,1004,!o.float);}
    const d={skirt:false};
    const u={...o,d,robe:'seifuku',gait:0,back:0,rise:o.joy,surprise:o.wow};
    if(o.gaitPose){
      u.dy=0;
      u.strides=[-1,1].map(s=>{
        const {offset,lift,tilt,planted}=o.gaitPose.feet[s];
        // 制服の歩行で lift=1 は踵59、膝31。駆け足では膝を先に高くたたむ。
        return {s,offset:offset/1.02,lift:lift/45,ax:65+offset/1.02,ay:850-lift,pitch:tilt,planted};
      });
    }
    const a=[-1,1].map(s=>plan(o,s)), sx=1.04, sy=1, oy=-3;
    const up=fn=>at(c,0,oy+474*sy+o.lift,[sx,sy],o.lean-.01,()=>{
      c.translate(0,-474);fn();
    });
    up(()=>U.lining(c,u));
    at(c,0,1004,[1.02,1],0,()=>{
      c.translate(0,-1004);
      if(u.strides){
        runningLegs(c,u,pin);
        c.save();c.beginPath();
        for(const {s,ay} of u.strides)c.rect(0,ay-32,s*350,280);
        c.clip();
      }
      U.legs(c,{...u,turn:0},(side,x,y,planted)=>pin(side==='leftSole'?'footL':'footR',x,y,planted));
      if(u.strides)c.restore();
    });
    up(()=>{
      for(const arm of a)at(c,0,0,[arm.s,1],0,()=>sleeve(c,o,76,321,arm.ex,arm.ey,false));
      U.torso(c,u);
      U.cape(c,u);insignia(c,o);
      // 肩口はケープの下。前腕だけを重ねて、持ち物が胸元に来られるようにする。
      const front=arm=>arm.y<432;
      function paint(arm){
        at(c,0,0,[arm.s,1],0,()=>{
          const side=arm.left?'R':'L';
          pin('hand'+side,arm.x,arm.y);pin('elbow'+side,arm.ex,arm.ey);pin('shoulder'+side,76,321);
          if(!arm.left&&o.gear)pin('wrist',arm.x,arm.y);
          hand(c,o,arm,pin);
        });
      }
      for(const arm of a)if(!front(arm))paint(arm);
      const eyeY=180, chin=75;
      at(c,o.turn*6,(eyeY+chin-oy)/sy+o.nod*5,[1/sx,1/sy],o.tilt-.036*o.special,()=>{
        c.translate(0,-chin);
        axel(c,o,pin);
      });
      for(const arm of a)if(front(arm))paint(arm);
    });
  }
  Motion.rigs.axel=(c,v,pin)=>{
    // 2.10 の杖先に合わせ、初期向きでは画面左に放つ。
    at(c,0,-1004,[-1,1],0,()=>pupil(c,prepare(v),pin));
  };
})(Uniform,HV.pen);
