/* 実験机・書見台と、その上に載る交換式の教材。足元または天板上の接点を原点にする。 */
window.IndoorProps=((P)=>{
  'use strict';
  const {sin}=Math;
  const ink='#39233a', rim='#733624';
  const layout={
    // 種別、場所内の識別子、支点、表示倍率、載せる台
    class:[
      ['broom','broom',1482,525,1.33],
      ['dragonbone','dragonbone',905,430,.92,'bench'],
      ['globe','globe',790,431,1.02,'bench'],
      ['teacup','teacup',1001,434,1.30,'bench'],
      ['jarfrog','jarfrog',1098,433,1,'bench'],
      ['stone','cstone',817,626,1.23],
      ['pot','pot',1054,622,1.25]
    ],
    library:[
      ['ladder','ladder',1493,520,1.69],
      ['dict','dict',805,444,1,'stand'],
      ['rlamp','rl1',673,452,1,'stand'],
      ['rlamp','rl2',937,452,1,'stand'],
      ['bookpile','lpile',763,642,1.12],
      ['bowl','bowl',1015,633,1],
      ['chainbook','chainbook',1148,590,1]
    ]
  };
  const dimensions={dict:[212,107],rlamp:[54,100],bowl:[136,94],chainbook:[103,112]};
  // 3.0-B の石と 3.0-D の小物。表示倍率と支点は layout 側で決める。
  const seeds={stone:3,teacup:3,pot:3,bookpile:3};
  function brush(c){
    const g=(...args)=>P.lg(c,...args);
    const p=(d,f,s=ink,w=1.8)=>P.p(c,d,f,s,w),l=(d,s,w=1)=>P.p(c,d,null,s,w);
    const at=(...args)=>P.at(c,...args),e=(...args)=>P.e(c,...args),rr=(...args)=>P.rr(c,...args);
    const pair=f=>{for(const a of [-1,1])at(0,0,[a,1],0,()=>f(a));};
    const gold=(x,y,u,v)=>g(x,y,u,v,'#843b21','#ffad48','#fff6b0','#d08c35','#fed16b','#864532');
    const wood=(x,y,u,v)=>g(x,y,u,v,'#45202d','#9f4d2a','#cf7a37','#8d4027','#633137','#351c2b');
    const edge=(x,y,w,h,tint=gold(x,y,x,y+h))=>rr(x,y,w,h,1.7,tint,ink,1.5);
    return {g,p,l,at,e,rr,pair,gold,wood,edge};
  }
  function inlay(c,x,y,z){
    const {at,e,g,p,gold}=brush(c);
    at(x,y,z,0,()=>{
      p('M-9 0L0-13 9 0 0 13Z',gold(-8,-9,10,9),rim,1.4);
      p('M-5 0L0-8 5 0 0 8Z',g(0,-9,0,7,'#22435c','#2192ad','#9cfaff'),ink,1.1);
      e(-1,-3,1.4,2.3,'#efffff',null,0,.48);
    });
  }
  function table(c,stand){
    const {p,l,pair,at,g,rr,e,wood,gold,edge}=brush(c),w=stand?165:211;
    // 左右の束ね柱と真鍮の化粧金具。天板より暗い木。
    pair(()=>at(w-29,0,1,0,()=>{
      p('M-17-89H17V-76C6-66 10-47 13-43L16-34 10-25 13-9H-13L-10-25-16-34-13-43C-10-47-6-66-17-76Z',wood(-18,0,17,0));
      l('M-6-68C-3-56-5-46-8-41M-5-25L-6-14','#ffbd637d',2);
      for(const [y,r] of [[-69,15],[-44,14],[-29,12],[-14,14]])edge(-r,y,r*2,5);
      edge(-17,-10,34,10,wood(-17,0,17,0));
      edge(-19,-6,38,4);
      p('M-8-72H-68Q-40-68-20-30H-12Z',wood(-60,-70,-13,-51));
      l('M-46-66Q-27-57-19-42','#ffd673',1.8);
    }));
    const y=stand?-98:-109;
    rr(-w+19,y+6,2*w-38,41,4,wood(0,y,0,y+55),ink,1.8);
    rr(-w+25,y+14,2*w-50,27,3,g(0,y+14,0,y+41,'#361c2c','#773525','#592630'),rim,1);
    for(let i=-2;i<=2;i++){
      const dx=(2*w-55)/5;
      at(i*dx,y+28,dx/70,0,()=>{
        p('M-32 0L-13-8 0 0-13 8ZM32 0L13-8 0 0 13 8Z','#bd6a31','#462029',1);
        e(0,0,3,3,'#ffe291',rim,1);
      });
    }
    edge(-w+11,y+40,2*w-22,5,wood(0,y+41,0,y+45));
    const cloth=stand?'#26355f':'#145d5c';
    p('M-49 '+y+'H49V-44L0-12-49-44Z',g(-49,0,49,0,'#171b36',cloth,'#132239',cloth,'#152542'));
    pair(()=>{
      l('M44 '+(y+7)+'V-46L0-18M40 '+(y+7)+'V-49L0-23','#f9c666',1.4);
      l('M0-41C0-48 17-48 22-52V-70Q7-69 0-63Z','#edba6b',2);
      l('M4-57L18-62M5-52L17-57','#ffe697',.97);
    });
    inlay(c,0,-75,.73);
    p('M'+(-w)+' '+y+'l15-23h'+(w*2-30)+'l15 23Z',g(0,y-24,0,y,'#954a2b','#e6a357','#f0b971'));
    for(let i=0;i<7;i++)rr(-w+17,y-20+i*2.8,w*2-34,1,0,'#7833334d');
    edge(-w-2,y-1,w*2+4,13,wood(0,y-3,0,y+13));
    edge(-w-3,y-2,w*2+6,4);
    pair(()=>{edge(w-31,y-1,29,12); inlay(c,w-16,y+5,.63);});
  }
  function book(c){
    const {p,g,l,pair,rr,at,wood,gold}=brush(c);
    // 使い込まれた綴じ革、白く抜けた羊皮紙と金箔の小口。
    rr(-44,-8,88,11,3,wood(0,-9,0,3),ink,2);
    p('M-24-6L-15-32H15L24-6Z',wood(-21,0,21,0));
    pair(()=>{
      p('M0-8Q49-26 107-14L95-95Q37-113 0-91Z',g(0,-110,0,-8,'#7e2e38','#4e2033','#a5442c'),ink,3.1);
      p('M1-15Q46-34 102-20L91-93Q38-110 0-92Z',g(0,-28,90,-42,'#b77735','#fff5bd','#cb934c','#fce79c'),rim,1.7);
      for(let j=0;j<4;j++)at(0,-j*2,1,0,()=>l('M5-17Q50-34 101-22','#9d6737aa',.7));
      p('M0-23Q37-45 100-29L90-98Q37-115 0-92Z',g(0,0,100,0,'#bc976a','#ffe8b7','#fffbdf','#fffef4','#efdaa9'),'#956441',1.4);
      l('M9-36Q35-52 89-41L82-91Q41-103 8-87Z','#ce905690',1.1);
      l('M13-41Q36-55 85-45L79-88Q40-99 12-84Z','#d7a45c75',.72);
      l('M12-65Q15-81 30-87M58-91Q77-85 81-68M49-49Q77-53 82-60','#dc9c4094',1.15);
      p('M75-13L105-28 108-14Z',gold(75,-21,108,-14),rim,1.2);
      P.star(c,81,-86,4,'#c4965c');
    });
    p('M0-91Q3-48 6-20L9 19 0 11-7 19-2-20Z',g(-7,0,8,0,'#7d2731','#e86142','#831e31'),rim,1);
    inlay(c,0,-14,.84);
  }
  function lamp(c,on){
    const {p,e,l,g,gold,pair,edge}=brush(c);
    if(on)P.glow(c,0,-66,74,'#ffca65',.48);
    e(0,-4,23,5,gold(-23,0,23,0),ink,1.6);
    p('M-16-7Q-4-18-5-27L-13-43H13L5-27Q4-18 16-7Z',gold(-14,0,14,0));
    edge(-14,-18,28,4);
    p('M-17-77Q-24-57-14-41H14Q24-57 17-77Z',g(-23,-70,24,-47,'#466989','#cdf8ff','#ffffed','#77a3b0'));
    if(on) {
      e(0,-62,14,19,g(0,-81,0,-43,'#fb9d2f','#fff','#ffde73'));
      P.glyph(c,'lumi',0,-61,20,'#a44021',1.6,1);
    }
    pair(()=>l('M14-78Q19-58 11-42','#794326',2));
    p('M-24-76Q-14-79-6-90L0-95 6-90Q14-79 24-76Z',gold(-24,0,24,0));
    edge(-20,-44,40,6);edge(-23,-79,46,5);
    inlay(c,0,-92,.62);
  }
  function bowl(c,s,t){
    const {p,l,g,e,at,gold,pair}=brush(c);
    e(0,-8,43,10,gold(-43,0,43,0),ink,2);
    p('M-47-79C-95-42-52-9-35-7Q0 0 35-7C52-9 95-42 47-79Z',
      g(-69,-71,68,-31,'#40748fea','#c1e5efab','#ffffff80','#b9deeb77','#3b83a8c4'),'#343155',2.6);
    if(s.wet||s.ice){
      p('M-61-53Q-64-22-33-10Q0-3 33-10Q64-22 61-53Z',
        g(0,-53,0,-2,'#92eafa','#55bded','#2161af','#b8fdff'),'#24809c',1.35);
      e(0,-53,61,9,g(0,-62,0,-44,'#34aacc','#c7f7ff','#86d9ec'),'#227a9e',1.4);
      if(!s.ice){
        for(let i=0;i<7;i++){
          const k=(i*.37+t*.15)%1;
          e(29*Math.sin(i*1.9),-18-33*k,1+i%3,1+i%3,'#ecffff90','#fff',.7);
        }
        l('M-46-30Q-32-19-15-23M13-15Q27-14 41-26','#a2fffa',2);
      }else{
        P.glow(c,0,-52,95,'#9cdfff',.45);
        p('M-51-63L-45-79-28-64-13-109 9-86 18-65 39-90 50-47 28-19 0-11-41-19Z',
          g(0,-110,0,-12,'#fbffff','#9be8ff','#d6fdff','#5a95f1','#ddffff'),'#327fb2',1.5);
        l('M-51-63L-45-79-28-64-13-109 9-86 18-65 39-90 50-47 28-19 0-11-41-19Z M-28-64L-17-38 15-56 0-11 M-13-109L-2-57 -17-38 -41-19M39-90L34-42 15-56 50-47','#faffff',2);
        for(let j=0;j<4;j++)P.star(c,-36+j*27,-69+14*Math.sin(j*4.4),7+4*sin(t*3+j),'white');
      }
    }
    e(0,-79,50,10,g(0,-89,0,-69,'#6ea0b4ad','#d4ffff6b'),'#673539',1.8);
    e(0,-79,47,8,null,'#fffde7',2.3);
    pair(()=>{
      l('M50-69Q73-39 46-24','#e1ffffc9',3.8);
      l('M54-69Q69-55 58-35','#fff',1.7);
      p('M48-16Q36-15 35-33Q31-25 22-18L0-9 14-4 39-7Z',gold(19,-26,23,-4),rim,1);
    });
    l('M-53-54L-38-67M-46-46L-25-66M28-42L40-54','#ffffffbb',2.5);
    inlay(c,0,-12,.95);
  }
  function ladder(c){
    const {pair,at,g,wood,edge,rr,gold}=brush(c);
    at(0,0,1,.12,()=>{
      for(let i=1;i<8;i++){
        edge(-17,-i*24-2,34,5,g(0,-i*24-2,0,-i*24+3,'#ffc66e','#874225','#532334'));
      }
      pair(()=>{
        rr(13,-193,7,192,2.7,wood(13,0,20,0),ink,1.3);
        for(let i=1;i<8;i++)P.e(c,16.5,-i*24,1.5,1.5,'#f9db87',rim,.5);
        for(const y of [-190,-173,-16,-9])rr(12,y,9,5,1,gold(12,0,21,0),ink,1.1);
        inlay(c,16.5,-193,.54);
      });
    });
  }
  // 地球儀の緯線と海の欠けは本編の筆。傾いた天の子午環に金の目盛りを添える。
  function instrument(c,e,t){
    const {at,e:oval,p,gold,l}=brush(c);
    HV.propArt.globe(c,{...e,t});
    at(0,-46,1,.3,()=>{
      oval(0,0,30,30,null,'#f2ca74',.85);
      oval(-12,-15,9,4,'#fff9',null,0,-.43);
      oval(-22,-8,2,2,'#fff8');
      for(let i=0;i<13;i++){
        const a=-1.3+i*.214;
        at(0,0,1,a,()=>l('M33 0h'+(i%3?2:4),'#fff5b8',1.1));
      }
      for(const y of [-35,35])oval(0,y,3.5,4,gold(-3,y,3,y),rim,1);
    });
    p('M-23 1H23L19-4H-19Z',gold(-21,-3,22,0),ink,1);
    inlay(c,0,-5,.6);
  }
  function item(c,it,t){
    const {kind,e,options}=it,{s}=e;
    if(options){
      ObjectArt.paint(c,kind,seeds[kind],options);
      ObjectArt.live(c,kind,seeds[kind],{...options,t});
      return;
    }
    switch(kind){
      case 'globe': return instrument(c,e,t);
      case 'ladder': return ladder(c);
      case 'dict': return book(c);
      case 'bowl': return bowl(c,s,t);
      case 'rlamp': return lamp(c,s.light);
      case 'chainbook': return Atlas.draw(c,'chainbook',0,0,110,{state:s.sleep?'base':'awake'});
      default: HV.propArt[kind](c,{...e,t,seed:3});
    }
  }
  return {item,table,layout,dimensions,seeds};
})(HV.pen);
