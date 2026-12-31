/* 魔法書と店の挿絵。札を開くときだけ描き、装備・買い物の処理は book.js に残す。 */
((H,U)=>{
  'use strict';
  const P=H.pen,{p,e,lg,rg,at,star,rr}=P;
  const ink='#2e1930',brown='#6a2f24',cream='#fff1bd';
  const gold=(c,x,y,w,h)=>lg(c,x,y,x+w,y+h,'#bd652c','#fff5ab','#ffbf55','#ac5125','#f9c469');
  function frame(c,light){
    // 小さい表示でも輪郭を追えるよう、濃い布には明るい地を敷く。
    e(c,0,1,60,60,lg(c,-36,-44,36,48,'#ffebb2','#eda84b','#9e4c31','#ffe398'),brown,2.6);
    e(c,0,0,55,55,light?rg(c,-8,-13,5,72,'#fffbea','#f1dca8','#b5754a'):
      rg(c,-8,-12,4,73,'#6484a0','#32456d','#191535'),'#fff0ac',2);
    e(c,0,0,51,51,null,light?'#97603599':'#dfbe906e',1.1);
    for(const s of [-1,1]){
      star(c,-s*33,-s*21,6,light?'#925131':cream);
      e(c,-s*38,-s*11,1.5,1.5,light?brown:cream);
      star(c,0,56*s,5,cream);
    }
  }

  // 襟と左右の前身頃。舞台と同じ表地・裏地と留め具を、平置きにして見せる。
  const mantle={
    seifuku:{panel:'M0-15L5-30Q24-27 29-19L45 15Q36 24 13 27Z',edge:'M2-13L14 24Q36 21 42 15'},
    tabi:{panel:'M0-20L9-33Q28-26 29-15Q31 6 39 27L19 37L13 34Z',edge:'M2-17L15 32L19 34L36 26'},
    koke:{panel:'M0-19L11-33Q31-26 33-13L29 1L36 20Q42 32 27 31Q23 42 10 36Z',edge:'M2-17L12 33Q22 38 25 28Q39 31 33 20'},
    seven:{panel:'M0-21L17-29L31-21Q27-5 42 18L32 19L23 40L13 27Z',edge:'M2-18L15 26L22 35L30 16L38 16'}
  };
  function robe(c,k){
    const col=U.robes[k],{panel,edge}=mantle[k],short=k==='seifuku',y=short?-10:-17;
    const lining=col[4],lo=col[3];
    p(c,short?'M-25-14L25-14L33 19Q0 39-33 19Z':'M-22-21H22L31 28Q0 46-31 28Z',
      lg(c,-25,0,25,1,lining,ink,lining,ink,lining),ink,3);
    if(k==='tabi'||k==='koke'){
      p(c,'M-24-22Q-22-45 0-42Q22-44 24-22L0-8Z',lg(c,-22,-27,21,-40,...col.slice(0,4)),ink,2.6);
      p(c,'M-14-29Q-3-39 14-31L0-9Z',lo,ink,2);
      p(c,'M-18-31Q-12-42 6-39',null,'#ffefc285',2.5);
    }
    for(const s of [-1,1])at(c,0,0,[s,1],0,()=>{
      p(c,panel,lg(c,4,-18,32,10,col[2],col[0],col[1],lo),ink,2.8);
      c.save();c.clip(P.path(panel));
      p(c,'M4-14L26-26L17-13L29-15L5-6ZM16 43L15-4L25 24L23 1L36 38Z','#130e2873');
      p(c,'M11-26L26-23L30-13L25-19L10-15L19-22ZM13-1L22 20L16 13Z','#fff2d72c');
      c.restore();
      p(c,edge,null,brown,4);p(c,edge,null,U.gold(c,4,-14,26,41),2.8);
      if(!short)at(c,23,15,.32,-.31,()=>U.embroidery(c,k));
      if(k==='koke'){
        p(c,'M7-23Q25-17 29-27Q27-12 9-11Z','#87b270',ink,2);
        p(c,'M24-8L30-1L25 5L19-2Z',null,'#b7c980',2);
      }else if(k==='tabi'){
        p(c,'M3-21L17-34L29-23L7-12Z',lg(c,7,-31,24,-17,'#edbf75','#935636','#5b3328'),ink,2.2);
        p(c,'M15-16L25-21',null,'#ffe3a4',1.8);
      }else{
        p(c,short?'M0-12L10-35L21-30L16-18Z':'M0-17L9-38L26-41L19-24Z',
          short?lg(c,4,-34,12,-18,'#fffbeb','#ffdfc4','#ad7860'):lg(c,0,-34,26,-19,'#35235c','#9562bf','#432259'),ink,2.4);
        if(!short)p(c,'M5-22L11-36L23-39',null,'#ffe59c',2.4);
      }
    });
    at(c,0,y,k==='seven'?.39:.46,0,()=>U.clasp(c,2,k));
  }

  // 中庭の獅子のたてがみを一房。額と同じ菱形で束ねる。
  function mane(c){
    at(c,0,0,1,.48,()=>{
      e(c,0,-36,10,10,null,brown,9);
      e(c,0,-36,10,10,null,gold(c,-6,-47,13,20),5);
      p(c,'M-11-21C-28-6-35 20-22 35L-20 23Q-10 40 8 46L5 32Q18 39 31 27Q21 16 28-2L19 3L10-23Z',
        lg(c,-16,-10,12,35,'#ffda72','#ee823d','#b03d2a','#682332'),ink,3);
      p(c,'M-13-19Q-28 6-13 24L-14 10Q-6 32 15 34Q1 21 8 3L20 19Q16 3 11-19Z',
        lg(c,-14,0,14,14,'#ed873d','#ffda72','#ffad41','#ce5426'),brown,2.3);
      p(c,'M-5-13Q-12 1-3 14M3-12L3-5M16-10Q22 5 20 12M-23 4L-23 14',null,'#ffef94',2.6);
      rr(c,-14,-30,28,14,3,gold(c,-14,-28,28,4),ink,2.3);
      p(c,'M0-33L8-23L0-13L-8-23Z','#c33429',brown,2);
      star(c,-2,-25,4,'white');
    });
  }
  function muffler(c){
    // 一方は首の奥、もう一方は手前から長いS字に垂れる。
    const red=lg(c,0,-36,0,42,'#ff9b60','#dd3239','#942035','#ff563c','#b0253d');
    const stripes=(x,y,a)=>at(c,x,y,1,a,()=>{
      p(c,'M-9-5H9M-9 2H9',null,cream,3.2);
      for(let j=-2;j<=2;j++)p(c,'M'+(j*4)+' 6l-1 7',null,j%2?'#f55239':cream,2.7);
    });
    p(c,'M-17-19C-19-8-27-1-41 1L-37 17Q5 9 3-19Z',red,ink,3);
    stripes(-32,7,1.19);
    p(c,'M8-25C24-7-11-1-21 15C-37 40-7 48 27 36L36 17C14 22-13 27 6 16C26 5 41-11 23-25Z',red,ink,3);
    p(c,'M16-9C16 1-19 10-21 24M-15 30Q-9 41 26 32',null,'#ffbf7a',2.3);
    stripes(26,27,-1.22);
    p(c,'M-30-13Q-39-35-10-39Q29-42 33-23L27-6Q-7 14-30-13Z',
      lg(c,-25,-33,26,-7,'#a22c38','#ff834d','#f3393c','#b32138'),ink,3.3);
    p(c,'M-19-27Q-4-37 21-29Q9-17-19-27Z','#701f30',brown,2);
    p(c,'M-28-22Q-12-3 28-20',null,'#ffe492',4.2);
    p(c,'M-20-11Q-4-3 12-8',null,'#ffc181',2);
  }
  function honey(c){
    at(c,0,1,1,.24,()=>{
      rr(c,-15,-45,30,16,4,lg(c,-14,-44,12,-32,'#ffd38b','#b96c35','#793927'),ink,2.8);
      p(c,'M-15-31H15V-19C47-6 36 36 14 40Q0 44-14 40C-39 35-44-7-15-19Z',
        lg(c,-34,-5,31,14,'#98b5d8','#f6ffff','#a0d7d2','#e4ffff'),ink,3.1);
      p(c,'M-28 5Q-2 4 25-8C40 15 21 40-4 37C-22 35-32 23-28 5Z',
        lg(c,-16,1,5,37,'#fff77e','#ffb723','#db650e','#8f3318'),brown,1.7);
      p(c,'M-26 5Q1 13 26-7Q3-4-26 5Z','#ffe676','#ed9328',1.2);
      rr(c,-19,-36,38,10,4,lg(c,-20,-29,15,-33,'#6696c3','#fff','#80c2d5'),ink,2.1);
      p(c,'M-17-26H17L19-14L9-17L3-9L-10-16L-20-13Z',gold(c,-20,-25,29,7),brown,2);
      p(c,'M-18-21H18',null,'#ad3826',3.8);
      p(c,'M-24-2Q-25-10-16-12M-25 8L-23 16M5 36Q19 34 23 25',null,'#fffce1',3.4);
      e(c,2,15,10,7,'#fff1b0',brown,1.7,-.17);
      p(c,'M-2 10L0 21M5 9L7 20',null,brown,3.6);
      e(c,-3,6,5,4,'#fff',brown,1.6,.52);e(c,5,5,4,5,'#fff',brown,1.6,.57);
    });
  }
  function cords(c){
    // ティルダが三人へ編んだ、少しずつ長さも色も異なるひも。
    for(const [x,y,a,w,h,col,light] of [[-17,-11,.57,18,28,'#ff6157','#ffdeb0'],
      [16,-9,-.5,19,27,'#5acbeb','#e0fff7'],[0,16,1.58,19,29,'#e9972a','#fff59e']]){
      at(c,x,y,1,a,()=>{
        e(c,0,0,w,h,null,ink,13);
        e(c,0,0,w,h,null,col,9);
        for(let i=0;i<24;i++){
          const t=i*Math.PI/12;
          at(c,w*Math.cos(t),h*Math.sin(t),1,t+.54,()=>p(c,'M-3 0L2-1',null,light,2.6));
        }
        p(c,'M0 25L-6 38M1 25L6 38',null,ink,7);
        p(c,'M0 25L-6 38M1 25L6 38',null,col,4);
        e(c,0,h,6,6,col,ink,2);
        e(c,-2,h-2,2,2,light);
      });
    }
  }
  function bread(c){
    for(const x of [-18,0,18])at(c,x,-33,x===0?1:.76,0,()=>{
      p(c,'M0 8C-13-3 9-5 0-16C17-4-3-3 0 8Z','#fffbe5de');
    });
    at(c,0,6,1,-.34,()=>{
      p(c,'M-45 10C-49-10-30-31 2-31C27-31 54-11 46 12C40 32-40 37-45 10Z',
        lg(c,-5,-29,7,29,'#ffe08b','#ec8f2b','#aa421c','#f19e38','#8a341c'),ink,3.4);
      p(c,'M-41 9Q-39 21-4 21Q29 20 43 5Q35 25-4 26Q-34 26-41 9Z','#ffce6f');
      for(const [x,y] of [[-23,-25],[-4,-30],[15,-28]])at(c,x,y,1,-.27,()=>{
        p(c,'M0 1Q15 7 9 24Q6 13-5 6Z',lg(c,0,0,5,21,'#bd501c','#ffb749','#fff3a4'),brown,1.3);
        p(c,'M-3 5Q7 8 9 21',null,'#fff9ca',3.1);
      });
      for(const [x,y] of [[-32,-2],[-26,2],[-21,6],[4,1],[11,-5],[28,-2],[16,4],[33,3]])e(c,x,y,2,1,'#ffecad',null,0,-.49);
    });
  }
  function drop(c){
    at(c,0,0,1,.76,()=>{
      for(const s of [1,-1])at(c,0,0,[s,1],0,()=>{
        p(c,'M15-8L41-20L38-9L46 0L40 8L42 19L15 9Z',
          lg(c,23,-12,42,19,'#ffffbb','#d7792e','#ffe279','#ab4f2b'),ink,2.7);
        p(c,'M23-4L40-15M24 4L40 12M27 0H40',null,'#fff39c',2);
      });
      e(c,0,0,27,27,rg(c,-7,-12,3,41,'#ccffff','#40dce4','#166db4','#0a2967','#9bf6ff'),ink,3.2);
      e(c,0,0,24,24,null,'#aaf9ff',1.7);
      p(c,'M-19-6Q-15-17-5-18M6 20Q17 17 19 7',null,'#fff',3.2);
      at(c,0,1,1,-.76,()=>{
        p(c,'M-3 8V-11Q6-10 11-6L11-1L0-4V8',cream,cream,1.8);
        e(c,-7,8,7,5,cream,null,0,-.4);
      });
    });
  }
  function powder(c){
    // 粉は口をひもで結んだ紫の巾着。小瓶とは輪郭から変える。
    p(c,'M-14-15L-26-29L-13-41L-2-35L10-44L25-35L13-14C36-3 46 27 21 36Q0 46-23 34C-43 25-35-4-14-15Z',
      lg(c,-28,-10,33,13,'#6e4f9d','#e2a4ff','#ac5ab8','#582673','#914ca4'),ink,3.2);
    p(c,'M-15-15L-12-34L-3-17L8-35L6-15L21-3L8-6L23 18L6 34L21 32L29 15L22 32Q-4 43-21 31Q-9 17-10 0L-20 8Z','#58286896');
    p(c,'M-24 13Q-24 1-14-3M-13-19L-18-29M10-20L17-31',null,'#f9b8ff',2.8);
    rr(c,-17,-20,34,9,4,gold(c,-15,-20,34,5),brown,2.1);
    p(c,'M12-17Q32-23 33-5L37 6M14-14Q30-14 23 2',null,brown,6);
    p(c,'M12-17Q32-23 33-5L37 6M14-14Q30-14 23 2',null,'#ffcb65',3);
    e(c,37,7,5,5,'#ffca58',brown,1.4);
    star(c,-2,15,19,'#ffe087');star(c,-2,15,11,'#fffce3',.78);
    star(c,-31,-21,10,cream);star(c,31,-24,6,cream);e(c,-35,-9,2,2,'#fff');
  }
  const ornaments={tategami:mane,muffler,ame:honey,ring:cords,pan:bread,drop,kona:powder};
  // 冬毛のふわふわ。兎の耳の先と同じ青みの白に、抜けた毛を二本。
  function fluff(c){
    p(c,'M-32 13Q-51-4-30-18Q-31-32-13-31Q-6-45 9-33Q25-39 27-22Q44-18 36-2Q48 15 26 23Q18 39 4 33Q-13 46-21 29Q-41 29-32 13Z',
      lg(c,-14,-26,16,33,'#fffde9','#edfbff','#b5d5ef','#83a6d6'),ink,3);
    p(c,'M-28 1Q-24-14-12-10Q-8-25 3-20M-12 25Q-6 30 2 20Q12 24 17 15M19-9Q27-12 26 0',null,'#fffef2',4);
    p(c,'M-10-23Q-19-45-37-36M10 26Q19 45 39 35',null,'#d1edff',2.4);
    star(c,36,-32,8,cream); star(c,-38,29,5,'white');
  }
  function draw(c,k){
    if(H.S?.ch===2 && window.WinterIcons?.list.some(q=>q.id===k)){
      const n=H.S.mods?.[k];
      window.WinterIcons.draw(c,k,0,n?'forge'+n:'idle');
      return;
    }
    const slot=H.gear.EQ[k]?.slot;
    c.translate(64,64);
    frame(c,slot==='robe');
    if(k==='fluff')fluff(c);
    else if(slot==='staff')U.staffIcon(c,k);
    else if(slot==='robe')robe(c,k);
    else ornaments[k]?.(c);
  }
  // 装備変更では同じページ内で札を作り直す。絵はその間だけ使い回し、
  // ページを閉じれば画布も回収できるよう、常設の #over はキーに使わない。
  const pages=new WeakMap();
  H.paintItems = root => {
    const page=root.querySelector('.sheet')||root;
    if(!pages.has(page))pages.set(page,new Map());
    const icons=pages.get(page);
    for(const card of page.querySelectorAll('.it[data-e],.it[data-i],.it[data-stock]')){
      const k=card.dataset.e||card.dataset.i||card.dataset.stock;
      if(k==='none') continue;
      if(!icons.has(k)){
        const icon=P.canvas(128,128);
        icon.className='goods'; icon.setAttribute('aria-hidden','true');
        draw(icon.getContext('2d'),k);
        icons.set(k,icon);
      }
      card.prepend(icons.get(k));
    }
  };
})(HV,Uniform);
