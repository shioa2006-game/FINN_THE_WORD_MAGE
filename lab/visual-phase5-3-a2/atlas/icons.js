/* 128角の挿絵。枠は js/inventory.js と同じ。持ち物や鍛冶の数値は持たない。 */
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


  const silver=(c,x,y,w,h)=>lg(c,x,y,x+w,y+h,'#70719a','#d3f5ff','#fff','#77bed7','#5d608d');
  const ice=c=>lg(c,-17,-29,21,32,'#fff','#87e9ff','#4c83da','#174d89');
  const brass=c=>gold(c,-25,-31,48,61);
  const copper=c=>lg(c,-25,-29,11,32,'#f9b768','#bb6331','#7a2c28');
  const red=c=>lg(c,-25,-27,11,32,'#fc7042','#bc3434','#690e30');
  const twins=(c,f)=>{for(const s of [1,-1])at(c,0,0,[s,1],0,f);};
  const stamps={};
  function snow(c,x,y,s,color){
    for(let i=0;i<6;i++)at(c,x,y,s,Math.PI*i/3,()=>p(c,'M0 0V-18M-5-14L0-9L5-14',null,color,2.2));
  }
  function bow(c,x,y,s){
    at(c,x,y,s,0,()=>{
      twins(c,()=>{
        p(c,'M-1 1Q7 11 5 23L10 18L16 20L6 2Z',red(c),ink,2);
        p(c,'M0-3Q24-25 23-5Q24 11 1 4Z',red(c),ink,2);
        p(c,'M5 0Q18-8 18-4T6 2Z','#6b1731');
        p(c,'M8-7L16-11',null,'#ffb979',1.8);
      });
      rr(c,-5,-6,10,12,4,'#e65b3c',brown,2);
    });
  }
  // 手側の (0,0) と杖頭 (0,125) は arms.js と一致。杖ごとの絵を刻印の下に残す。
  function forge(c,level,apprentice){
    if(!level)return;
    for(let i=0;i<level;i++)at(c,0,76-i*14,1,0,()=>{
      rr(c,-11,-5.8,22,11.6,3,i?gold(c,-9,0,17,1):silver(c,-11,0,22,0),ink,2);
      p(c,'M0-8L6 0L0 8L-6 0Z',i?'#db444e':'#2856a1',ink,1.45);
      star(c,0,0,4.6,'#fff6cf');
    });
    if(apprentice)twins(c,()=>{
      p(c,'M6 87Q16 97 17 111Q5 105 6 87Z',gold(c,0,0,20,0),ink,1.7);
      p(c,'M7 91L15 107',null,cream,1.5);
    });
  }
  function staff(c,id,level=0,icon=false){
    const mirror=id==='mizukagami';
    at(c,0,0,[icon?1.29:1,1],0,()=>{
      const g=silver(c,-5,0,6,0);
      p(c,'M-5-27Q0-33 5-27L4 11L7 75H-7L-4 11Z',
        lg(c,-6,0,6,0,'#173060',mirror?'#7acabe':'#d2e9ff',mirror?'#105060':'#42669d','#19254b'),ink,2.3);
      for(const y of [-26,26,66,74])rr(c,-8,y-3,16,6,2,gold(c,-6,y,12,1),ink,1.6);
      if(mirror){
        p(c,'M-7 77Q-42 106 0 120Q42 106 7 77Z',gold(c,-18,75,33,33),ink,2);
        e(c,0,104,20,24,rg(c,8,114,0,39,'#e1ffff','#40c5da','#1e547e','#183352'),g,3);
        p(c,'M-15 98Q0 92 15 98M-16 102Q1 96 16 102M-11 111L8 120M-7 108L14 118',null,'#e4fffd',2.1);
        star(c,8,114,8,'#fff');
        twins(c,()=>{
          p(c,'M5 78Q18 74 29 102Q19 91 13 94Z',gold(c,5,77,22,22),ink,2);
          e(c,26,106,3,4,'#e0fbff',ink,1.4);
        });
      }else{
        twins(c,()=>{
          p(c,'M4 78L17 72L29 113L6 97Z',lg(c,0,88,28,103,'#20769e','#9defff','#efffff'),ink,2);
          p(c,'M16 76L28 112L15 95Z','#efffff');
        });
        p(c,'M0 73L14 91L0 132L-14 91Z',lg(c,-14,0,15,0,'#17469d','#65dcf9','#e3fdff'),ink,2.2);
        p(c,'M-14 91L0 96V130Z','#2386c3');
        p(c,'M0 130L0 95L14 91Z','#f7ffff');
        p(c,'M-11 91L0 95L11 91M0 79V129',null,'#fff',1.7);
        star(c,7,101,8,'#fff');
      }
      forge(c,level,false);
    });
  }
  const wands={
    mebae:'見習いの杖',kashi:'樫の杖',hiuchi:'火打ちの杖',kazakiri:'風切りの杖',inazuma:'いかずちの枝',
    kage:'影ぼうしの杖',tsurara:'つららの杖',mizukagami:'水かがみの杖'
  };
  function wandIcon(c,id,level){
    const old=!['tsurara','mizukagami'].includes(id);
    if(old)U.staffIcon(c,id);
    at(c,0,0,id==='kage'?.61:old?.68:.66,-2.36,()=>{
      c.translate(0,id==='kage'?-57:old?-48:-53);
      if(old)at(c,0,0,[1.32,1],0,()=>forge(c,level,id==='mebae'));
      else staff(c,id,level,true);
    });
  }
  function coat(c,frost){
    const cloth=lg(c,-24,-20,31,21,...(frost?
      ['#58a6b0','#236b86','#223659']:['#fff1bb','#dfab6d','#ae603e']));
    const trim=frost?'#e4f8ff':'#25325a';
    p(c,'M-13-32L-4-40L11-36L16-31Q34-30 35-15L44 14L29 22L23 6L30 32Q2 44-30 32L-23 6L-29 22L-44 14L-35-17Q-33-29-13-32Z',cloth,ink,3);
    twins(c,()=>{
      p(c,'M23 7L21-13M30-21L36 4',null,ink,1.7);
      p(c,'M28 11L42 5L46 14L29 22Z',trim,ink,2.3);
      p(c,'M11 18L22 14L23 19L12 23Z',trim,ink,1.6);
      p(c,'M4 32L14-9',null,'#2e193079',1.7);
    });
    p(c,'M-29 26Q0 37 29 26L31 33Q0 46-31 33Z',trim,ink,2);
    p(c,'M0-12L0 35',null,ink,2);
    p(c,'M-14-33Q0-43 14-33L0-13Z','#2f2341',ink,2);
    if(frost){
      twins(c,()=>{
        p(c,'M0-18Q12-24 11-37Q20-40 22-34Q28-35 26-28Q32-24 26-19Q28-13 20-13Q19-7 13-10Q8-4 0-8Z',
          lg(c,13,-31,13,-10,'#fff','#e3f9ff','#78accf'),ink,2);
        snow(c,19,29,.26,'#27588c');
      });
      snow(c,14,1,.52,'#fff');
    }else{
      twins(c,()=>p(c,'M0-16L13-36L25-28L11-8Z',red(c),ink,2.5));
      p(c,'M14-2V12M10 1H18M8 7Q14 14 20 7',null,trim,2);
    }
    for(let i=0;i<4;i++)e(c,0,i*10-11,i?2.6:4.7,i?2.5:4.7,brass(c),ink,1.5);
    star(c,0,-11,4,cream);
  }
  stamps.hofu=c=>coat(c,false);
  stamps.yukiwatari=c=>coat(c,true);
  stamps.suzu=c=>{
    e(c,0,-21,10,12,null,gold(c,-13,-32,15,18),5);
    e(c,0,10,28,28,rg(c,-10,-9,1,50,'#fffee2','#ffdc4d','#b85926','#f4c455'),ink,3);
    rr(c,-31,4,62,10,5,gold(c,-29,3,58,6),ink,2.5);
    e(c,0,24,6,6,ink);p(c,'M0 29V37',null,ink,4);
    bow(c,0,-24,1.12);star(c,-15,-1,9,'#fff');
  };
  stamps.rousoku=c=>{
    e(c,0,30,35,11,brass(c),ink,2.5);
    e(c,0,28,27,7,brown,ink,1.6);
    rr(c,-14,-13,28,45,6,lg(c,-14,0,13,0,'#d48645','#fff6bd','#e9ab60'),ink,2.5);
    p(c,'M-15-13Q0-19 15-12Q20 1 10 1Q7-6 4 3Q-1 11-4 1L-5-6Q-11 0-15-4Z',cream,brown,1.8);
    p(c,'M0-12V-20',null,ink,2.8);
    p(c,'M0-16Q-18-21 2-46Q2-36 9-30Q15-17 0-16Z','#ff7d29',ink,2);
    p(c,'M0-17Q-7-21 1-32Q10-19 0-17Z','#ffffb0');
    P.glow(c,0,-26,30,'#ffb53d',.7);
    twins(c,()=>p(c,'M6 26L17 16L20 19L28 12L26 23L32 24L20 30Z','#5a9e5b',ink,1.6));
    bow(c,0,22,.7);
  };
  stamps.yukidama=c=>{
    e(c,0,4,34,34,rg(c,-11,-9,6,46,'#fff','#eafcff','#87caef','#5265aa'),ink,3);
    for(let i=0;i<42;i++){
      const a=i*2.4,r=32*H.hash(i);
      e(c,Math.sin(a)*r,4+Math.cos(a)*r,1.4,1.4,i%2?'#fff':'#9ccee8');
    }
    snow(c,0,6,1.3,'#579acb');snow(c,-1,4,1.18,'#abdff8');
    star(c,-21,-15,11,'#fff');
    star(c,30,14,6,'#fff');
  };
  stamps.uroko=c=>at(c,0,0,1,.34,()=>{
    p(c,'M0-44Q19-29 28-13C46 19 23 39 0 41C-24 38-45 16-29-11Q-20-28 0-44Z',silver(c,-28,-23,52,55),ink,2.8);
    p(c,'M0-38Q24-17 27-3Q33 26 0 35Q-35 24-26-4Q-20-19 0-38Z',rg(c,-8,-13,4,47,'#90ede1','#177884','#103657','#2d7292'),ink,1.7);
    for(let i=0;i<4;i++)at(c,0,10-i*8,1-i*.12,0,()=>{
      p(c,'M-21-4Q-18 8 0 17Q17 8 21-4',null,'#9afcdf',1.5);
      p(c,'M-20-1Q-15 11 0 20Q16 10 19 0',null,'#133a5f',1.2);
    });
    p(c,'M0-37L-5-9L0 7L5-9Z','#fffdeb9e');
    star(c,-12,-17,10,'#fff');star(c,19,15,5,'#fff');
  });

  function loaf(c,flute=false){
    p(c,'M-34 9Q-38-13-15-23Q8-31 29-14Q46 4 33 17Q8 33-24 23Q-32 19-34 9Z',
      rg(c,-6,-15,2,44,'#ffe396','#e89440','#963824'),ink,2.8);
    p(c,'M-30 12Q1 27 35 10Q26 28-16 24Q-27 23-30 12Z','#8030207f');
    for(const i of [-16,0,16])at(c,i,Math.abs(i)*.4,1,-.35,()=>{
      p(c,'M-6-21Q-7-9 4-5Q2-17-6-21Z','#a94d23',brown,1.1);
      p(c,'M-8-19Q-8-10 1-5',null,cream,2.6);
      if(flute)e(c,0,7,3.2,3,ink,'#f5ba64',1.1);
    });
    if(!flute)for(let i=0;i<12;i++)e(c,H.hash(i)*42-19,H.hash(i+98)*11,1.8,1,cream,null,0,i*.2);
  }
  stamps.toji=c=>at(c,0,0,1.1,-.27,()=>loaf(c));
  stamps.ringo=c=>{
    e(c,0,27,40,12,silver(c,-17,19,47,15),ink,2.4);
    p(c,'M0 30Q-22 40-31 8Q-37-26-10-23Q0-18 9-23Q35-25 31 6Q26 36 7 32Z',
      rg(c,-14,-13,5,42,'#ffcd60','#f35029','#a71235','#61122d'),ink,2.6);
    p(c,'M-29-11Q-17-22-6-16Q1-10 20-17Q35-17 28 0L25-5Q18-7 16 8Q12 12 10-4Q5-11-4-4Q-10 7-13-5Q-17-15-28-3Z','#f9b441',brown,1.6);
    e(c,0,-16,11,4,brown);
    p(c,'M-1-16L6-37L15-34L2-14Z','#ad5a2f',ink,2.1);
    p(c,'M2-25Q-18-20-25-38Q-9-42 2-25Z','#7eb342',ink,2.4);
    p(c,'M-14-33L0-24',null,cream,1.5);
    for(let i=0;i<3;i++)e(c,14+i*4,-8+i*2,2,3,'#ffdfa4',brown,1,-.4);
    e(c,-21,4,3,7,'#ffd482',null,0,-.18);
    star(c,-16,11,6,'#fff');
  };
  stamps.cookie=c=>at(c,0,0,1.1,.32,()=>{
    p(c,'M-8-14C-35-42 31-49 9-13L26-14Q37-7 27 0L11 5L23 24Q24 35 10 32L0 19L-10 32Q-27 34-23 22L-12 5L-28 1Q-38-10-26-14Z',copper(c),ink,2.6);
    for(const s of [-1,1]){
      e(c,6*s,-25,2.6,2.6,cream);
      at(c,0,0,[s,1],0,()=>p(c,'M22-13L19-9L23-6L19-1M8 26L10 22L15 24L16 19L21 18',null,cream,2.8));
    }
    p(c,'M-5-20Q0-15 5-20',null,cream,2);
    for(const y of [2,11])e(c,0,y,3,3,'#ae2b37',cream,1.6);
    bow(c,0,-8,.39);
  });
  stamps.hoshi=c=>at(c,0,0,1,-.21,()=>{
    p(c,'M-36-8L-5-30L23-29L37-10L35 11L6 34L-25 26L-38 13Z',
      lg(c,-26,-26,28,25,'#d2f5ff','#6496c1','#302449','#635389'),ink,3);
    p(c,'M-35-8L-6-29L18-28L7-16L-10-6L-21-9Z','#d3edff');
    p(c,'M-34-7L-18 14L5 31L-25 23L-36 12Z','#241738');
    p(c,'M24-24L21 0L5 30L30 11L35-10Z','#35245b');
    p(c,'M5 30L-7 10L-11-7M22-28L17-11L33-9M21 4L33 9',null,'#aedffa',1.8);
    star(c,1,1,29,'#ffa334');star(c,0,0,20,'#fff4c5');star(c,-21,-24,10,'#fff');
  });
  stamps.lostsock=c=>at(c,0,0,1,-.23,()=>{
    p(c,'M-8-26L21-26L22 12Q24 23 10 30L-15 39Q-31 41-34 29Q-35 15-16 12L-8 9Z',red(c),ink,3);
    p(c,'M-8-5L0 0L7-6L15 0L20-6M-7 5L0 9L7 3L15 9L20 4',null,cream,2.5);
    p(c,'M-22 14Q-12 26-17 38Q-47 34-22 14ZM21 11Q5 11 9 29Q25 24 21 11Z',cream,ink,2);
    rr(c,-14,-37,41,18,5,cream,ink,2.5);
    p(c,'M-3-31H14M8-34V-23M5-30L-2-24',null,brown,2);
  });
  stamps.lostglove=c=>at(c,0,0,1,-.32,()=>{
    p(c,'M-12 29Q-31 7-36-2Q-37-19-26-15L-16-6L-18-22C-17-47 24-49 27-20Q29 6 17 31Z',
      lg(c,-26,-30,20,29,'#ccde69','#6e993b','#185444'),ink,2.8);
    for(const x of [-10,0,10,20])for(const y of [-25,-16,-7,2,11])at(c,x,y,1,0,()=>p(c,'M-3 0L0 4L3 0',null,y===-7?cream:'#c8df7c',2.5));
    rr(c,-20,22,44,15,4,'#367458',ink,2.5);
    for(let x=-14;x<=20;x+=6)at(c,x,25,1,0,()=>p(c,'M0 0L-1 9',null,'#bdd268',2.3));
  });
  stamps.lostcrown=c=>{
    p(c,'M-36 9Q0 36 36 9L36 18Q0 41-36 18Z',brass(c),ink,2.1);
    for(let i=-3;i<=3;i++)at(c,i*11.6,16-i*i*.6,.92,i*.085,()=>{
      const h=44-6*Math.abs(i);
      rr(c,-5,-h,10,h,1,lg(c,-5,0,5,0,'#af763f',cream,'#d19866'),ink,1.7);
      at(c,0,-h,1,0,()=>{
        p(c,'M-7 0L0-13L7 0Z',['#e45b42','#4ba7cd','#7a6daa','#37274e','#449881','#ddb043','#c74e72'][i+3],ink,1.6);
        rr(c,-2,5,4,10,2,ink);
      });
    });
    p(c,'M-39 10Q0 20 39 10L37 19Q0 30-37 19Z',brass(c),ink,2);
    star(c,0,19,10,cream);star(c,0,19,6,'#66c4cc');
  };
  stamps.lostflute=c=>at(c,-1,0,1,-.38,()=>{
    p(c,'M-41-4H-21V11L-44 6Z',copper(c),ink,2.5);
    at(c,4,0,1,0,()=>loaf(c,true));
  });
  stamps.lostlens=c=>{
    p(c,'M14 10Q4 44 29 37Q41 33 35 22',null,ink,5);
    p(c,'M14 10Q4 44 29 37Q41 33 35 22',null,brass(c),2.5);
    e(c,-5,-6,32,32,brass(c),ink,3);
    e(c,-5,-6,25,25,lg(c,-19,-20,15,24,'#bbeeff','#5587c6','#322c65'),brown,2);
    p(c,'M-27-14L-16-28L-7-29L-29-5ZM-26 4L2-28L9-25L-22 11Z','#fffaddc0');
    star(c,16,-22,12,'#fff');star(c,-17,7,5,cream);
  };
  stamps.losthammer=c=>at(c,0,-2,1,.65,()=>{
    rr(c,-7,-30,14,76,4,lg(c,-7,0,7,0,'#773826','#ffd272','#af5230'),ink,2.5);
    for(let i=0;i<5;i++)at(c,0,5+i*5,.85,0,()=>p(c,'M-3 1L2-1M2 1L0 3',null,brown,1.5));
    p(c,'M-30-32H-18L-15-29H12L30-22L33-11L16-16L12-9H-15L-18-6H-30Z',silver(c,-15,-30,0,27),ink,2.6);
    rr(c,-9,-32,18,25,3,brass(c),ink,2);
    star(c,0,-19,8,ink);star(c,0,-19,5,cream);
  });
  stamps.lostreel=c=>at(c,-2,-2,1.08,-.48,()=>{
    p(c,'M14 15Q32 15 26 35Q23 43 10 35',null,'#ffd890',3);
    rr(c,-25,-23,50,43,5,lg(c,-25,0,25,0,'#49788b','#e4ffff','#94d0dd','#396a9d'),ink,2.6);
    for(let j=0;j<10;j++)at(c,0,-17+j*3.9,1,j%2?.08:-.07,()=>p(c,'M-22 0Q0 7 22 0',null,j%2?'#31718a':'#fffedd',2));
    for(const y of [-26,18])rr(c,-31,y,62,10,4,copper(c),ink,2);
    p(c,'M-8-21L-6-25L-2-22L2-24M6-21L7-24',null,brown,1.7);
  });
  stamps.lostspoon=c=>at(c,0,0,1,.77,()=>{
    p(c,'M-6-35Q0-51 6-35L3 7C22 13 15 43 0 45C-15 43-22 13-3 7Z',silver(c,-9,-17,19,5),ink,2.8);
    e(c,0,26,9,14,lg(c,-8,14,5,35,'#2d3c5b','#8bbfdd','#e1f7fd'));
    p(c,'M-5 19Q-8 25-4 31',null,'#fff',1.8);
    for(let j=0;j<5;j++)at(c,0,-30,1,j*Math.PI*.4,()=>e(c,0,-5,2.8,4,'#ffe08d',brown,1.3));
    e(c,0,-30,3,3,'#965039');
  });

  const bottles={
    vialrow:['前髪のしるしの小びん','#cc4a48','#6f2149'],
    vialbread:['粉のついた小びん','#f5ac4e','#ad4532'],
    vialseven:['古い小びん','#9c79d9','#412372'],
    vialsea:['潮のしみた小びん','#3da5bc','#214583'],
    vialhush:['札のない小びん','#72c89c','#136684']
  };
  function vial(c,id,open){
    const [,a,b]=bottles[id];
    if(!open){
      rr(c,-10,-41,20,15,3,copper(c),ink,2.5);
      p(c,'M-7-38L6-39M-5-34L-3-34M4-36L7-36',null,cream,1.6);
    }
    p(c,'M-11-30H11L12-13C42 8 29 36 13 38H-13C-29 36-42 8-12-13Z',
      rg(c,-11,-4,0,42,'#d6fbff',a,b),'#172442',3);
    rr(c,-15,-32,30,9,3,silver(c,-10,0,15,0),ink,1.8);
    p(c,'M-12-17Q-2-13 12-17M-12-21Q-3-18 12-21',null,brass(c),3);
    e(c,-20,4,3,9,'#fffdda',null,0,.27);
    p(c,'M-15 27Q0 39 15 27M21 3Q27 10 22 15',null,'#fff4bf',2.1);
    if(id!=='vialhush')at(c,5,3,1,.31,()=>{
      p(c,'M-14-6L0-19L14-6V19H-14Z',cream,brown,1.8);
      e(c,0,-11,2.5,2.5,ink);
      p(c,'M-2-12L0-22',null,brown,1.8);
      if(id==='vialbread')at(c,0,6,.3,-.4,()=>loaf(c));
      if(id==='vialseven')at(c,0,6,.29,0,()=>stamps.lostcrown(c));
      if(id==='vialsea')p(c,'M0-3V15M-5 1H5M-8 8Q0 20 8 8',null,'#24628a',2.8);
      if(id==='vialrow')p(c,'M-11-3Q1-7 10 7L4 6L7 10L-1 7L-1 14L-8 4Z','#d86832',brown,1.3);
    });
    if(id==='vialhush'){
      p(c,'M-11 2Q13-7 11 6Q12 14-4 10Q-8 18 7 18',null,'#dfffea',2.3);
      star(c,-2,7,7,cream);
    }
    if(id==='vialbread'&&!open)for(let i=0;i<5;i++)e(c,i*4-8,-36+i%2*3,1.7,2,cream);
    if(id==='vialseven'&&!open)rr(c,-13,-41,26,8,4,red(c),ink,1.5);
    if(id==='vialsea')p(c,'M-7-15C-23-34-29-12-7-15C-3-35 11-16-7-15L-19-9',null,'#ffd784',2.3);
    star(c,-17,-4,7,'#fff');
  }
  stamps.m_star=c=>{
    for(let i=0;i<5;i++)at(c,0,0,1,Math.PI*.4*i,()=>{
      p(c,'M0-43L12-15L0 0L-12-15Z',gold(c,-11,-38,20,35),brown,1.9);
      p(c,'M0-40L0-2L-10-15Z',cream);
    });
    e(c,0,0,11,11,'#4da6d2',brown,2);
    star(c,-1,-1,10,'#fff');star(c,11,-23,8,'#fff');
  };
  stamps.m_cock=c=>{
    rr(c,-3,-18,6,59,2,brass(c),ink,2);
    p(c,'M-44 15L-28 6V12H26L34 7L42 7L36 15L42 23H34L26 18H-28V24Z',brass(c),ink,2.4);
    p(c,'M-9 11L-11 3Q-23-1-19-20L-30-24L-19-27Q-20-39-14-33Q-9-43-6-34Q2-37-3-28L-7-23L2-12Q8-31 27-26L15-21Q32-24 33-12L20-14Q32-8 26 1L12-9Q14-2 3 4L2 11Z',brass(c),ink,2.5);
    e(c,-14,-24,2.2,2.2,ink);
    p(c,'M-9-12Q-5-2 4-6M-7-8L1-5',null,brown,2);
    star(c,-8,-30,6,'#fff');
  };
  stamps.m_bread=c=>{
    p(c,'M-30 8C-40-50 40-50 30 8',null,ink,10);
    p(c,'M-30 8C-40-50 40-50 30 8',null,brass(c),5);
    for(const [x,y,r] of [[-17,-12,-1.9],[17,-12,-1.2],[1,-12,-1.3],[-17,-1,.5],[16,-1,-.5]])at(c,x,y,.57,r,()=>loaf(c));
    p(c,'M-36 4Q0 13 36 4L26 29Q0 39-26 29Z',copper(c),ink,2.5);
    rr(c,-38,2,76,9,4,brass(c),ink,2);
    for(let i=-2;i<=2;i++)at(c,i*10,0,1,.03*i,()=>p(c,'M0 12L0 29',null,cream,2));
    p(c,'M-30 15Q0 23 31 15M-27 22Q0 29 28 22',null,brown,2.5);
  };
  stamps.m_book=c=>at(c,0,0,1,.27,()=>{
    rr(c,-29,-36,58,76,5,'#752936',ink,2.7);
    rr(c,-24,19,49,17,4,cream,ink,2);
    p(c,'M-22 32H21M-21 28H23',null,'#d39d67',1.6);
    rr(c,-28,-38,57,63,4,lg(c,-26,-31,26,22,'#3e9a91','#204369'),ink,2.5);
    rr(c,-17,-32,40,52,3,null,'#ffd289',2);
    p(c,'M-20-37V24M-26-26H-20M-26 12H-20',null,brass(c),3);
    snow(c,3,-6,.96,cream);
    p(c,'M4 29H16V45L10 41L4 45Z',red(c),ink,1.5);
  });
  stamps.iceboat=c=>at(c,-1,4,1,-.3,()=>{
    p(c,'M-43-9Q-10-17 43-15Q46 10 26 21Q-10 33-43-9Z',copper(c),ink,2.8);
    p(c,'M-42-10Q2 9 43-15L40-3Q1 17-39-5Z',brass(c),ink,2);
    p(c,'M-38-10Q1-17 41-15Q9 4-38-10Z','#57262c',ink,2);
    p(c,'M16-17V-4M-10-15V-6M-24 6Q3 20 33 7',null,'#f7bc72',2.6);
    p(c,'M18-31L22-29L-7 11L-9 20L-20 34L-28 29L-20 12L-12 8Z',copper(c),ink,2);
    star(c,-37,-13,6,cream);
  });
  stamps.broletter=c=>at(c,0,0,1,-.25,()=>{
    rr(c,-36,-24,72,49,5,lg(c,-32,-25,39,25,'#fffcd6','#ce8046'),ink,2.7);
    p(c,'M-34 22L0-6L35 22',null,brown,2.1);
    p(c,'M-35-21L0 8L35-21Z',cream,brown,2);
    e(c,0,5,11,11,'#bc3737',brown,2.5);
    p(c,'M0-2V12M-5 1H5M-7 6Q0 16 7 6',null,cream,1.9);
  });
  stamps.feather=c=>at(c,0,0,1,.66,()=>{
    p(c,'M-1 31Q-23 20-20 0L-10 8L-19-7Q-18-28-2-43Q13-35 19-22L10-14L20-18Q26 3 10 14L17 13Q12 27-1 31Z',silver(c,-17,-32,28,52),ink,2.7);
    p(c,'M0 41L0-29M0 10L11-4M0-7L-9-18M0 21L-10 14',null,ink,2);
    p(c,'M2 41V-32',null,cream,1.8);
  });
  const singles={
    hofu:'帆布の上着',yukiwatari:'雪わたりのコート',suzu:'猫の鈴',rousoku:'冬至のろうそく',
    yukidama:'とけない雪玉',uroko:'みなぞこの うろこ',toji:'冬至パン',ringo:'焼きリンゴ',cookie:'しょうがクッキー',hoshi:'星鉄',
    lostsock:'片方のくつ下',lostglove:'片方の手袋',lostcrown:'塔の髪かざり',lostflute:'木の笛',
    lostlens:'片眼鏡',losthammer:'金づち',lostreel:'凧の糸まき',lostspoon:'花のスプーン',
    m_star:'小さな星',m_cock:'風見どり',m_bread:'かごいっぱいのパン',m_book:'冬至の席のしたく',iceboat:'小舟',
    broletter:'海のにおいのする手紙',feather:'フクロウの羽根'
  };
  const item=(id,name,labels,note)=>({id,name,w:128,h:128,actions:Object.keys(labels),labels,note});
  const list=[
    ...Object.entries(wands).map(([id,name])=>item(id,name,{idle:'原形',forge1:'鍛え一回',forge2:'鍛え二回'},'杖頭の根元に星鉄の帯。見習いの杖には若葉。')),
    ...Object.entries(bottles).map(([id,[name]])=>item(id,name,id==='vialhush'?{idle:'ふた'}:{idle:'ふた',open:'開封'},'二層の小びん。形、札と栓の違い。')),
    ...Object.entries(singles).map(([id,name])=>item(id,name,{idle:'原画'},id.startsWith('lost')?'一層の落としもの。':'魔法書用の挿絵。'))
  ];
  function draw(c,id,t=0,key='idle',options={}){
    if(id==='winterbook')id='m_book';
    // 64角では円枠の外端にも透明な一列を残す。128角では第一章の寸法のまま。
    const m=c.getTransform();
    at(c,64,64,Math.hypot(m.a,m.b)<.75?.97:1,0,()=>{
      const lit=['hofu','yukiwatari','lostglove','lostsock','m_book'].includes(id);
      if(options.frame!==false)frame(c,lit);
      if(Object.hasOwn(wands,id))wandIcon(c,id,key==='forge2'?2:key==='forge1'?1:0);
      else if(Object.hasOwn(bottles,id))vial(c,id,key==='open'&&id!=='vialhush');
      else if(Object.hasOwn(stamps,id))stamps[id](c);
    });
  }
  window.WinterIcons={list,draw,staff,forge};
})(window.HV,Uniform);
