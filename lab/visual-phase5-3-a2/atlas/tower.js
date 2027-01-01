/* 名の塔の断面。層の数字を置かず、窓と断面の間隔で手がかりを作る。 */
((A,H)=>{
  'use strict';
  const P=H.pen,{p,e,at,rr,lg,rg,glow,star}=P,ink='#29203e',gold='#f7ce82',ivory='#fff2bd';
  const rows=A.rooms={
    tw1:['なくしたもの',443],
    tw2:['言いそびれた言葉',388],
    tw3:['歌われなくなった歌',333],
    tw4:['消えた村',278],
    tw5:['わすれられた約束',223],
    tw6:['だれも来ない部屋',161],
    tw7:['灯りの窓',99]
  };
  const towerX=366;
  function landscape(c,day){
    if(day){
      c.fillStyle=lg(c,0,0,0,520,'#416dae','#86bad7','#d3eff5','#fff8cb','#fab577');
      c.fillRect(0,0,1000,520);
      glow(c,111,115,126,'#fffec2',.68);
      for(let j=0;j<12;j++)at(c,111,115,1,j*Math.PI/6,()=>{
        p(c,'M-5-35Q0-48 0-64Q1-48 5-35Z','#fff2a8');
      });
      e(c,111,115,31,31,ivory,'#ffdd76',2.6);
      e(c,111,115,26,26,'#fff8d5');
      for(let j=0;j<18;j++){
        const x=H.hash(j+73)*1000,y=17+H.hash(j+35)*190;
        e(c,x,y,22+H.hash(j+5)*54,3,'#ebffff60');
        e(c,x+9,y+4,40,1.6,'#fffadc88');
      }
    }else{
      c.fillStyle=lg(c,0,0,0,520,'#100f33','#263564','#6275a4','#f7bca7','#fff2ba');
      c.fillRect(0,0,1000,520);
      for(let i=0;i<410;i++){
        const x=H.hash(i*1.3)*1000,y=H.hash(i*3.7)*346;
        if(i%7===0)star(c,x,y,1.6+H.hash(i*3)*2.4,ivory);
        else e(c,x,y,.9,.9,'#fff7d695');
      }
      glow(c,111,115,138,'#ffe4a4',.39);
      p(c,'M124 77A40 40 0 1 0 148 126A34 34 0 0 1 124 77',ivory);
      star(c,143,95,9,'#ffd78b',.12);
    }
    // 地平の稜線は左右の挿絵の後ろでつなぐ。札を消しても紙面に継ぎ目を作らない。
    p(c,'M-10 321Q190 272 371 317T748 313Q885 279 1010 304V530H-10Z','#343e68');
    p(c,'M-10 356Q141 311 360 368T755 347Q833 315 1010 349V530H-10Z','#1b2747');
    p(c,'M-10 432Q303 398 463 438T1008 435V530H-10Z','#171c38');
    for(const side of [1,-1])at(c,side===1?0:1000,0,[side,1],0,()=>{
      for(let i=0;i<7;i++){
        const y=160+13*i,x=15+H.hash(i*side)*200;
        e(c,x,y,50+H.hash(i)*70,2,'#f8eff532');
        e(c,x-44,y-4,55,1,'#fff8ea51');
      }
      for(let i=0;i<7;i++)at(c,16+i*89,310+46*H.hash(i*side),.5+H.hash(i+12)*.5,0,()=>{
        p(c,'M-135 38L-62-45L-39-55L0-109L35-53L43-54L127 38Z','#545b8a','#383969',1.5);
        p(c,'M-130 33L-62-45L-39-55L0-109L-12-65L-4-68L-35-21L-29-44L-82 13L-64-22Z','#a1acce');
        p(c,'M-40-54L0-109L36-51L18-63L13-56L1-81L-17-60L-18-71Z','#fff1d6');
      });
      for(let layer=0;layer<2;layer++){
        const y0=layer?340:268;
        for(let i=0;i<45;i++){
          const x=H.hash(i*4+8+layer*2)*300,y=y0+.00046*x*x;
          P.pine(c,x,y,12+H.hash(i+layer)*38,layer?'#1e2b4c':'#394970');
        }
        const d=layer?'M-9 334Q150 334 300 375L520 385V462H-9Z':'M-9 262Q150 262 300 303L520 334V366H-9Z';
        p(c,d,layer?'#1b2747':'#343e68');
      }
      for(let i=0;i<13;i++)at(c,24+H.hash(i+side)*218,394+H.hash(i*2)*65,.6+H.hash(i)*.7,0,()=>{
        rr(c,-13,-39,26,96,3,'#263158','#161835',1.5);
        p(c,'M-18-38L0-81L18-38Z','#15203f',ink,2);
        p(c,'M-16-40L0-79L-1-59L-7-62L-9-50Z','#8da1be');
        rr(c,-4,-25,7,18,3,'#ffd47c');
        glow(c,0,-16,13,'#ffb852',.45);
      });
      p(c,'M0 383Q69 421 244 439L314 532H-9Z','#171c38');
      for(let i=0;i<14;i++){
        const x=8+i*17;
        P.pine(c,x,440+x*.32,40+H.hash(i)*90,'#12182d');
      }
      p(c,'M-10 426L280 504V530H-10Z','#12182d');
    });
    if(day){
      c.fillStyle=lg(c,0,210,0,520,'#ffdea700','#a4d6ff65','#7686bb59');
      c.fillRect(0,210,1000,310);
    }
  }
  const metal=(c,x,y,w,h)=>lg(c,x,y,x+w,y+h,'#966047','#ffdf9d','#a46547','#ffcc77');
  function facade(c){
    at(c,towerX,0,1,0,()=>{
      // 奥の尖塔、石積みの外皮、雨押さえ。
      for(const s of [-1,1])at(c,0,0,[s,1],0,()=>{
        rr(c,120,84,27,383,2,lg(c,120,0,147,0,'#323054','#766a85','#342c50'),ink,2);
        p(c,'M109 89Q129 65 133 38Q140 71 154 90Z','#293867',ink,2);
        p(c,'M111 88L133 41L125 88Z','#6277a2');
        p(c,'M112 88H153M116 81H149M133 41V31',null,gold,1.5);
        star(c,133,34,5,gold);
      });
      rr(c,-122,65,244,409,3,lg(c,-122,0,122,0,'#4b4168','#696084','#574667','#333454'),ink,2);
      for(let i=0;i<28;i++)for(let j=0;j<7;j++){
        const x=j*32-114+i%2*7,y=i*14+78;
        rr(c,x,y,30,12,2,'#bbaacf14','#35304b77',.7);
      }
      for(const s of [-1,1])at(c,0,0,[s,1],0,()=>{
        for(let i=0;i<17;i++){
          rr(c,95,74+i*23,22,22,2,lg(c,94,0,117,0,'#9f8799','#eac3a0','#928097'),ink,1.2);
          rr(c,122,93+i*22,21,3,1,'#aea3bc',ink,1);
        }
        p(c,'M105 450V89M100 449V87',null,'#503355',1.1);
        star(c,106,152,5,'#fff3c7');
      });
      p(c,'M-140 75Q-67 59 0 25Q73 60 140 75Z',lg(c,-90,0,107,0,'#223055','#4a6384','#2d3054'),ink,2);
      p(c,'M-127 73Q-58 57 0 26L-73 73Z','#91b1d0');
      for(let i=-4;i<=4;i++)P.line(c,[[0,27],[i*28,74]],ink,1.3);
      p(c,'M-137 75Q-68 59 0 25Q68 59 137 75M-134 75H134',null,gold,1.9);
      e(c,0,40,14,14,'#141936',gold,1.7);
      star(c,0,40,11,gold); star(c,0,40,8,ivory,.78);
      for(let i=0;i<4;i++)rr(c,-145-i*8,466+i*8,290+i*16,8,2,metal(c,0,464+i*8,0,12),ink,1.5);
    });
  }
  function shelf(c,glass){
    rr(c,-79,-14,158,33,3,'#663e3e',ink,1.4);
    for(const x of [-77,-39,0,39,77])rr(c,x-2,-14,4,32,1,'#b47543',ink,.8);
    for(const y of [-15,1,17])rr(c,-82,y-2,164,4,1,'#d79658',ink,1);
    if(glass){
      for(let i=0;i<20;i++)at(c,-70+i%10*15.5+(i%2)*2,i<10?-1:15,.78+(i%3)*.1,0,()=>{
        const tone=['#9ce8da','#b29ada','#fe9765','#a8dfff'][i%4];
        p(c,'M-3-13H3V-9Q9-1 3 0H-3Q-9-1-3-9Z',tone,ivory,.8);
        rr(c,-3,-15,6,4,1,'#d7a46c',ink,.8);
        e(c,-2,-4,1.5,2,'#fff');
      });
    }else{
      for(let i=0;i<8;i++)at(c,-59+(i%4)*39,i<4?-2:14,.82,0,()=>{
        const d=['M-7-14H3V-6Q14-5 11-1Q8 2-7 0Z','M-13-2Q-6-6-5-12Q0-16 6-11L9-4Q19 0 4 0H-8Z','M-14-1Q-17-10-8-11L6-10Q15-9 11-1Z','M-13-13H6L11-8H-1V0H-5V-8H-13Z','M-8-14H2V-6Q6-12 9-8L3 0H-7Z','M-11-12L5-11V-4L14 0H-12Z','M-15-12H13L10-4L-7-1Z','M-3-12Q-15-10-1-5L11-2L14 0L11-4L-1-8Z'][i];
        p(c,d,['#ce4644','#4f9a99','#ce8c49','#97a2bc','#69a17a','#c67474','#e8b37c','#ffe0a0'][i],ink,1.2);
        p(c,'M-5-11H1',null,ivory,1.2);
      });
    }
  }
  function room(c,i,dawn){
    if(i<3)return shelf(c,i===2);
    if(i===3)for(let j=0;j<5;j++)at(c,-62+j*31,0,1,0,()=>{
      p(c,'M0-21V-12',null,gold,1.5);
      const scale=1.05-j*.09;
      at(c,0,-11,scale,0,()=>{
        e(c,0,20,3.5,3.5,gold,ink,1);
        p(c,'M-12 20Q-8 16-8 7Q-7-5 0-3Q8-4 8 8Q8 16 12 20Z',metal(c,-10,0,17,0),ink,1.4);
        p(c,'M-10 16H10M-3 1Q-6 8-5 12',null,ivory,1.5);
      });
      rr(c,-14,15-j*1.5,28,9+j*1.5,1,'#c69474',ink,1);
    });
    if(i===4){
      e(c,0,10,86,12,'#dca65a',ink,1.3);
      for(let j=0;j<9;j++)at(c,-66+j%5*25+(j>4?12:0),j<5?1:14,.88,0,()=>{
        rr(c,-9,-12,18,12,1,'#ffe1a0',ink,1);
        p(c,'M-13-11L-4-22H6L12-11Z',j%2?'#a0353f':'#566797',ink,1);
        rr(c,-7,-8,5,4,1,'#ffffa7',ink,.7); rr(c,1,-8,5,8,1,'#674035');
      });
      for(let j=0;j<2;j++)at(c,43+j*8,1+j*11,.42,j?-.08:.2,()=>{
        p(c,'M-5 29Q4 17 6 1Q31-7 62 2Q61 13 52 33Q29 26-5 29Z','#efd061','#7e422c',2);
        for(let j=0;j<5;j++)at(c,j*9+12,0,1,0,()=>p(c,'M0 0L-6 27',null,'#a46930',2.4));
      });
    }
    if(i===5||i===6){
      const warm=i===6;
      if(warm){
        rr(c,-28,-21,56,35,3,'#a95c40',ink,1.4);rr(c,-21,-15,42,29,8,ink);
        p(c,'M-15 9L-10-6L-5 2L1-13L6 0L11-5L16 9Z','#ff9f31');
        glow(c,0,-2,33,'#ff793c',.95);
      }
      const chair=(x,y)=>at(c,x,y,1,0,()=>{
        rr(c,-8,-21,16,19,3,'#a66440',ink,1.4);rr(c,-5,-18,10,10,2,'#c1583d',gold,1);
        p(c,'M-6-4V4M6-4V4',null,ink,2);
      });
      if(!warm)for(let j=0;j<4;j++)chair(-55+j*36,6);
      e(c,0,10,65,9,'#5f3740',ink,1.4);
      e(c,0,6,65,9,'#bc6b47',ivory,1.4);
      if(warm){
        chair(-57,16);
        e(c,0,7,11,3,ivory,ink,1);
        p(c,'M-7-2Q-4 12 5 6L7-2Z',ivory,ink,1.1);
        p(c,'M6-2Q15-1 5 3M0-4Q-5-7 1-11',null,ivory,1.5);
      }else{
        p(c,'M-13-1L9 0L6 3L10 5L6 7L8 9L-16 7Z',ivory,ink,.8);
        for(let j=0;j<3;j++)chair(-41+j*41,18);
      }
    }
    if(i===7){
      for(const x of [-48,48])at(c,x,0,1,0,()=>{
        p(c,'M-19 20V-4Q0-34 19-4V20Z',dawn?lg(c,0,-14,0,19,'#6981aa','#ff9c65','#ffdc89','#549fbd'):lg(c,0,-14,0,19,'#151332','#28447a','#5777a6'),gold,1.8);
        if(!dawn)star(c,-8,1,4,ivory);
        p(c,'M-18 10H18M-18 17L16 13M0-17V20',null,'#fff0ce',1.3);
      });
      e(c,0,1,15,21,lg(c,-16,4,15,14,'#67a1d0','#e1ffff','#5586b9'),gold,2.7);
      p(c,'M-9 4L6-14M-7 10L10-9',null,'#fff9df',1.5);
      star(c,13,-9,5,ivory);
    }
  }

  const ids=Object.keys(rows);
  A.landing=['影の踊り場',105,250,219,250,62,66];
  A.towerLabels={idle:'七層の断面・夜明け',tw1:'一層まで',tw2:'二層まで',tw3:'三層まで',tw4:'四層まで',landing:'影の踊り場',tw5:'五層まで',tw6:'六層まで',tw7:'灯りの窓・夜',plain:'札なし'};
  A.tower=(c,t,key,options)=>{
    const k=key==='landing'?4:ids.includes(key)?ids.indexOf(key)+1:7;
    const {visited=ids.slice(0,k),current=key==='landing'?key:ids[k-1],nameplates=key!=='plain',
      goal,dawn=key==='idle'||key==='plain',landing=key==='landing'||visited.includes('tw5')||visited.includes('landing')}=options;
    // 本編の時刻を優先する。研究室の時刻未指定の見本は従来の夜景。
    const day=options.night===false;
    A.cache(c,day?'towerDay':'tower',b=>{landscape(b,day);facade(b);});
    for(const [i,id] of ids.entries()){
      const [name,y]=rows[id],seen=visited.includes(id);
      if(id==='tw6'&&!seen)continue;
      at(c,towerX,y,1,0,()=>{
        rr(c,-94,-23,188,46,3,seen?lg(c,0,-21,0,19,'#2b1e3c','#704044','#ab6848'):'#191930',ink,2.5);
        for(const sign of [1,-1])at(c,0,0,[sign,1],0,()=>{
          for(const x of [119,92])rr(c,x,-23,4,46,1,metal(c,x,0,4,0),ink,1);
          p(c,'M96-23H43Q84-21 91 11L93 20H96Z','#947584',ink,1);
          p(c,'M62-19Q82-17 90 0',null,gold,1);
          p(c,'M125 13V-6L132-17L139-6V13Z',seen?gold:'#221f37',ink,1.8);
          p(c,'M132-15V12M126-3H138',null,'#634356',1.7);
          if(seen)glow(c,132,-1,27+2*Math.sin(t*1.7+i),'#ffae38',.9);
        });
        if(seen)room(c,i+1,dawn);
        rr(c,-120,21,240,7,2,lg(c,0,21,0,28,'#ffdf9a','#8c5351','#5d4358'),ink,1.5);
        if(seen&&nameplates){
          p(c,'M155 0H237',null,ink,3); p(c,'M155 0H237',null,gold,1.2);
          star(c,157,0,6,gold);
          const present=current===id;
          p(c,'M213-19H465Q449-1 465 19H213L197 0Z',present?'#163655':lg(c,0,-19,0,18,'#fffbdd','#ffdca0'),'#562c30',1.7);
          p(c,'M215-16H459Q444-1 459 16H215L201 0Z',null,present?gold:'#bf7c48',1.3);
          e(c,218,0,6,6,present?gold:'#9a4d33',ink,1.2);
          star(c,218,0,present?12:4,present?gold:ivory);
          if(goal===id)star(c,466,0,13,gold);
          c.font='700 20px "Yu Gothic", "Hiragino Sans", sans-serif';c.textAlign='center';c.textBaseline='middle';
          c.fillStyle=present?ivory:ink; c.fillText(name,337,2);
        }
      });
    }
    // 裏側のらせん階段が村と円卓の間で半周だけ外に現れる。
    if(landing)at(c,towerX-124,250,1,0,()=>{
      p(c,'M0 26Q-67 17-46-8Q-31-28 6-29',null,ink,8);
      for(let j=0;j<13;j++){
        const a=j*Math.PI/12;
        at(c,-46*Math.sin(a),26*Math.cos(a),1,0,()=>rr(c,-10,-2,21,5,1,j%2?'#aa806f':'#dfb792',ink,1));
      }
      p(c,'M0 15Q-67 6-46-19Q-31-39 6-40',null,gold,1.8);
    });
    if(landing&&nameplates){
      p(c,'M154 250H186',null,gold,2);
      A.tag(c,...A.landing.slice(0,3),current==='landing',goal==='landing');
    }
    A.border(c);
  };
})(window.WinterMapArt,window.HV);
