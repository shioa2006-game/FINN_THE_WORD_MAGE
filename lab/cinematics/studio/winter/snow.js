/* 061　母の両手が雪を払う。フィンの顔は本編の人物原画で描く。 */
(() => {
  'use strict';
  const {p,e,l,r,at,clip,line,edge,ink,gold,skin,nail,jewel,ramp,seed,plate}=Studio.winter;
  // 耳の向こうに入る四指を先に描き、髪と頬を遮蔽に用いる。
  function cradle(g,reach){
    p(g,'M-377 209Q-282 147-256 46L-232-34Q-218-71-187-86Q-162-89-169-63L-194 6L-138 68L-161 144Q-233 235-309 266Z',
      skin(g,-234,-19,203),edge,2);
    for(let i=0;i<3;i++)at(g,-238-i*13,17+i*38,1,reach*.15,()=>{
      p(g,'M-12 37Q-5-14 25-32L72-48C99-59 112-33 88-16L51 6Q22 22 24 48Q-3 75-12 37Z',
        l(g,0,-27,12,31,'#ffd8b7','#ec936d','#954739'),edge,1.8);
      line(g,'M-3 6Q6-11 19-15M-5 14L8 5','#ffe3be91',2.5);
    });
  }
  function sleeve(g){
    const coat='M-632 294L-359 142C-312 119-214 224-241 283L-404 427H-700Z';
    p(g,coat,l(g,-409,166,-310,317,'#eca782','#b5654e','#873c35','#632f3b','#40223a'),ink,2.7);
    clip(g,coat,()=>{
      p(g,'M-570 224Q-436 206-362 170L-429 235L-329 185Q-416 265-491 270Z','#ffe2a337');
      p(g,'M-509 351L-301 226Q-421 337-418 353Z','#46193066');
      line(g,'M-390 150Q-282 179-274 312',gold(g,-386,160,-282,292),9);
      line(g,'M-403 158Q-298 188-287 313','#ffc782',1.8);
    });
    p(g,'M-366 144L-332 117C-285 98-189 213-208 256L-240 284Q-246 178-366 144Z',
      l(g,-309,122,-239,265,'#fff8de','#f8d9b7','#cd9172','#92544a'),edge,2.1);
    line(g,'M-343 131Q-267 139-221 251','#aa6b54',1.3);
    line(g,'M-340 127Q-256 140-216 249','#fff0cf',2.6);
    jewel(g,-383,230,14);
  }
  function sweep(g,wipe,soft,dir,touch){
    const x=-54-60*wipe+9*soft, y=60-19*Math.sin(wipe*Math.PI)+15*soft+(dir>0?3:0);
    // 掌から親指まで輪郭をひと続きにする。関節は押したまま回る。
    const palm=`M-336 164C-284 129-266 91-246 48Q-230 11-204 42
      C-187 59 ${x-92} ${y+17} ${x-64} ${y-3}
      C${x-34} ${y-32} ${x-3} ${y-29} ${x+3} ${y-7}
      C${x+9} ${y+16} ${x-23} ${y+28} ${x-39} ${y+39}
      C${x-68} ${y+57} -160 145-192 169Q-222 196-259 209L-296 246Z`;
    g.save();g.globalAlpha*=touch;at(g,x-38,y+25,1,-.43,()=>{g.scale(1,.4);e(g,0,0,92,92,r(g,0,0,92,'#8c35309e','#ac554200'));});
    g.restore();
    p(g,palm,r(g,-162,72,184,'#ffe3c0','#ffd0a7','#f09f74','#b96449','#883943'),edge,2.2);
    clip(g,palm,()=>{
      p(g,`M${x+6} ${y}Q${x-14} ${y+16} ${x-36} ${y+26}C-188 132-212 124-292 159L-330 267L-97 200Z`,
        l(g,-191,113,-172,155,'#b5482f16','#a5423166','#913736a6'));
      p(g,'M-264 80Q-240 124-197 121Q-246 126-281 112Z','#be5e3e41');
      line(g,'M-243 42Q-228 26-207 47','#fff3c8ba',4);
      line(g,'M-258 104Q-237 141-201 139M-272 112Q-252 135-250 151','#b65c4166',1.65);
      e(g,-202,91,44,14,'#ffebc52b',null,0,-.26);
      at(g,x,y,1,-.45+.15*wipe,()=>{
        p(g,'M-82-11Q-69-20-59-18Q-48-17-41-6Q-63-15-82 3Z','#ffeac580');
        line(g,'M-60-16Q-51-9-54 5M-53-18Q-44-12-46-3','#ae593d91',1.6);
        line(g,'M-69-15Q-56-11-58 2','#fff5ce9c',2);
        line(g,'M-41-17Q-14-28-3-13','#fff8de',2.3);
        nail(g,-22,-4,35,24,-.05);
        line(g,'M-8 12Q-18 16-33 16','#da8258',1.5);
      });
    });
    sleeve(g);
  }
  function powder(g,u,dir){
    const rand=seed(712+dir),wipe=ramp(u,.42,1.05);
    for(let i=0;i<24;i++){
      const x=-84+39*(rand()-.5),y=51+25*(rand()-.5);
      const lift=ramp(wipe,(-x-77)/70,(-x-50)/70);
      const fall=Math.max(0,u-.65-rand()*.22),a=rand(),s=(2+a*6)*(1-ramp(fall,.05,.42));
      if(!s)continue;
      const X=x-lift*(50+a*19)-fall*(113+a*130);
      const Y=y-lift*(9+a*37)+fall*fall*880;
      e(g,X,Y+2,s,s*.73,'#95708d68');
      e(g,X,Y,s,s*.8,l(g,X,Y-s,X,Y+s,'#fff','#f0fcff','#a5d4f5'));
      if(i%8===0)at(g,X,Y-4,s*.92,.2,()=>p(g,'M0-2L.25-.3L1 0L.2 .2L0 2L-.2 .2L-1 0L-.25-.3Z','#fff'));
    }
  }
  function embrace(g,t,s){
    const mood=ramp(t,.57,1.13), dip=ramp(t,.22,.7)*(1-ramp(t,.83,1.4));
    const rand=seed(31);
    for(let i=0;i<41;i++){
      const x=rand()*1024,y=rand()*512,size=3+rand()*43;
      e(g,x,y,size,size,r(g,x,y,size,i%3?'#9adeff2e':'#ffd1884d','#ccdded00'));
    }
    function sides(fn){
      for(const dir of [-1,1]){
        const u=t-(dir===1?.095:0),reach=ramp(u,-.06,.43),soft=ramp(u,1.03,1.48);
        at(g,512,206+11*dip,[-dir,1],0,()=>{
          const local=draw=>at(g,-70*(1-reach)+7*soft,73*(1-reach)+8*soft,1,.10*(1-reach),draw);
          fn(local,u,dir,reach,soft);
        });
      }
    }
    sides((local,u,dir,reach)=>local(()=>cradle(g,reach)));
    at(g,512,206+11*dip,2.37,.036*dip-.022*mood,()=>{
      s.drawActor(g,'fin',0,806,1000,{action:'idle',mood:t>.83?'happy':'normal',
        gear:false,shadow:false,clock:.54+.68*ramp(t,.38,1.23),t:1.7,look:.18-.24*mood});
    });
    sides((local,u,dir,reach,soft)=>{
      powder(g,u,dir);
      local(()=>sweep(g,ramp(u,.42,1.05),soft,dir,reach));
    });
  }

  // ---- F-2
  // 左手の座標系で「届く前・拭い始め・耳の下」の三姿勢を結ぶ。
  // 甲と母指のふくらみは前、曲げた四指と指の間の影は髪より奥。
  function cup(g,time,right,front){
    const u=time-(right?.085:0),reach=ramp(u,.08,.60),wipe=ramp(u,.60,1.20);
    const easeOff=ramp(u,1.17,1.52);
    const k=(a,b,c)=>a+(b-a)*reach+(c-b)*wipe;
    const wrist=k(188,219,240), low=k(441,437,431)+6*easeOff;
    const knuckle=k(161,211,231);
    const base=k(251,288,307);
    const tx=k(341,405,355)+3*easeOff,ty=k(267,240,218)+6*easeOff-(right?8:0);
    const rootX=k(281,316,323),rootY=k(315,290,285);
    const jointX=k(318,362,340),jointY=k(297,271,259);
    const outer=k(204,246,271),high=k(242,199,181);
    const palm=k(301,337,346);
    if(!front){
      const rear=`M${wrist-29} ${low}Q${knuckle-6} 340 ${knuckle+21} 309L${base} 305Q${palm+14} 375 ${wrist+30} ${low+16}Z`;
      p(g,rear,l(g,wrist,315,base+55,352,'#f2aa81','#974639','#622632'),edge,2.1);
      // 小指から順に、第一関節より先が髪の裏へ巻き込まれる。
      for(let i=3;i>0;i--){
        const x=knuckle+6+5*(3-i), y=328-25*(3-i);
        const top=high+39*i, tipX=outer+94+15*reach-i*i*5;
        const finger=`M${x-6} ${y+42}Q${x-13} ${y+21} ${x+10} ${y-1}
          L${outer+4} ${top+2}Q${outer+18} ${top-5} ${tipX-14} ${top-35}
          C${tipX+10} ${top-51} ${tipX+22} ${top-20} ${tipX} ${top-6}
          Q${tipX-15} ${top+8} ${outer+34} ${top+24}L${x+39} ${y+58}Z`;
        p(g,finger,l(g,outer,top-19,tipX,top+7,'#ffcca3','#e89d74','#bb7257','#914937'),edge,2.1);
        line(g,`M${tipX-38} ${top-17}q8 2 10 16`,'#7939268f',1.5);
      }
      const tip=outer+73, y=high-30;
      const index=`M${knuckle+16} 350Q${knuckle+14} 309 ${knuckle+22} 284
        L${outer-2} ${high+14}Q${outer+2} ${high} ${outer+11} ${high-4}
        L${tip-8} ${y}C${tip+11} ${y-7} ${tip+21} ${y+15} ${tip-3} ${y+33}
        L${outer+28} ${high+22}L${knuckle+69} 306L${base} 355Z`;
      p(g,index,l(g,outer-5,high-12,tip,high+18,'#ffe9ce','#f5b68c','#c47254','#76302c'),edge,2);
      line(g,`M${outer} ${high+6}Q${outer+19} ${high-9} ${tip-4} ${y+2}`,'#fff2d5',3.5);
      line(g,`M${outer+26} ${high-4}q8 6 6 21`,'#92402f9e',2);
      return;
    }
    const angle=k(-.91,-.90,-1.32);
    g.save();g.globalAlpha*=reach;
    at(g,tx+9,ty+14,[1,.55],angle,()=>e(g,0,0,57,57,r(g,0,0,57,'#9c442f87','#a44f2800')));
    g.restore();
    const ax=knuckle+5, ay=k(303,282,263), webY=k(335,312,297);
    const hand=`M${wrist-32} ${low}
      C${wrist-17} 395 ${knuckle-18} ${ay+60} ${knuckle-10} ${ay+40}
      Q${knuckle-4} ${ay+29} ${knuckle-4} ${ay+15}Q${knuckle-4} ${ay+6} ${ax} ${ay}
      Q${outer-18} ${ay-27} ${outer-3} ${high+13}
      Q${outer+8} ${high-11} ${outer+25} ${high+9}
      C${outer+33} ${high+24} ${outer+12} ${ay+12} ${base-6} ${webY-5}
      Q${base} ${webY+1} ${base+8} ${webY-6}
      Q${rootX-2} ${rootY-3} ${jointX-15} ${jointY-10}
      L${tx-17} ${ty-10}
      C${tx-6} ${ty-29} ${tx+19} ${ty-23} ${tx+19} ${ty-3}
      C${tx+21} ${ty+13} ${jointX+30} ${jointY+17} ${jointX+19} ${jointY+28}
      C${palm+10} ${rootY+21} ${palm+14} ${rootY+51} ${palm-3} ${rootY+85}
      C${palm-21} 418 ${wrist+56} 418 ${wrist+42} ${low+45}Z`;
    p(g,hand,r(g,base+5,webY-32,225,'#ffe6c9','#ffd3af','#f3ac86','#c67154','#99453a'),edge,2.2);
    clip(g,hand,()=>{
      p(g,`M${wrist-30} ${low-17}C${base-43} ${webY+60} ${base-27} ${webY-4} ${jointX+4} ${jointY-15}
        C${base-19} ${webY+38} ${base+29} ${webY+51} ${wrist+12} ${low-8}Z`,
        l(g,base-51,webY+6,base,webY+52,'#fff6d8c2','#ffd49700'));
      p(g,`M${wrist+15} ${low+19}C${palm-42} 399 ${palm} ${rootY+80} ${jointX+10} ${jointY+21}
        L${tx+20} ${ty-14}L535 223V510H${wrist+7}Z`,'#bc54353f');
      p(g,`M${ax} ${ay}Q${outer-12} ${ay-42} ${outer+10} ${high+23}Q${outer} ${ay-33} ${base} ${webY}Q${ax} ${ay-6} ${wrist-20} ${low+12}Z`,'#db7e5f47');
      line(g,`M${wrist-30} ${low-14}Q${knuckle-7} ${ay+43} ${ax+4} ${ay}L${outer+1} ${high+9}`,'#ffe6c585',4);
      line(g,`M${outer-12} ${ay-18}Q${outer+6} ${ay-21} ${base-12} ${webY-10}M${base-26} ${webY+13}Q${base-17} ${webY+7} ${base+5} ${webY-2}`,'#a54d3a66',1.6);
      line(g,`M${outer+9} ${ay-12}Q${outer+29} ${ay-3} ${base-4} ${webY-8}`,'#ffebcb9e',3);
      p(g,`M${base-23} ${webY+15}Q${base+15} ${webY-2} ${jointX-16} ${jointY-11}
        Q${base+20} ${webY+10} ${base-14} ${webY+26}Z`, '#ffe3be6b');
      line(g,`M${knuckle+5} ${ay+10}q12 1 19 6M${knuckle-8} ${ay+38}q5-6 16-3`, '#bb654834',1.8);
      line(g,`M${jointX-10} ${jointY-6}Q${jointX+5} ${jointY-9} ${jointX+17} ${jointY+6}M${jointX-13} ${jointY}Q${jointX-1} ${jointY-3} ${jointX+10} ${jointY+7}`,'#b9563887',1.6);
      line(g,`M${jointX-14} ${jointY-2}Q${jointX+3} ${jointY-6} ${jointX+9} ${jointY+2}`,'#fff0c999',2.2);
      line(g,`M${wrist+61} ${low-6}Q${palm-16} ${rootY+88} ${palm-9} ${rootY+83}`,'#ac503754',1.6);
      line(g,`M${ax+4} ${ay}Q${ax+10} ${ay-9} ${outer+3} ${high+11}`,'#fff2d7a6',3);
      at(g,tx,ty,1,angle,()=>{
        p(g,'M-14-13Q-4-16 10-11Q20-5 13 6Q8 13-13 11Q-10 0-14-13Z',
          l(g,-5,-14,2,12,'#ffe6c9','#f9bc98','#e99176'),'#bf694f',1.3);
        line(g,'M-11-11Q-2-13 10-9Q15-6 14-2','#fff2df',2);
        line(g,'M-9 12Q9 13 14 6','#ffe9c9',1.45);
        e(g,6,-7,3.7,1.4,'#fff4ee');
      });
    });
    at(g,wrist,low,1,0,()=>{
      p(g,'M-131 52Q-89-32-17-21Q52-17 82 59L95 123H-193Z',
        l(g,-81,15,68,42,'#d49265','#fff9df','#ffdebb','#b36e56'),ink,2);
      p(g,'M-253 144C-157 49-93-1-26 3C36 6 65 46 87 133Z',
        l(g,-125,45,50,122,'#e69f67','#b55738','#83342e','#452139'),ink,2.5);
      line(g,'M-156 70Q-24-48 50 49L85 131',gold(g,-116,19,52,80),10);
      line(g,'M-146 68Q-24-42 46 53','#ffeda7',1.6);
      p(g,'M-188 111Q-97 44-60 39L-124 117Z','#fff3b923');
    });
  }
  function snowfall(g,t,side){
    const rand=seed(611+side);
    const u=t-(side>0?.085:0);
    for(let i=0;i<116;i++){
      const a=rand(),b=rand(),size=.85+3.1*rand();
      const x=375+57*a+10*(b-.5), y=226+34*(b-.5)+20*(.6-a);
      const delay=.65+(1-a)*.17;
      const brush=ramp(u,delay,delay+.32),fall=Math.max(0,u-delay-.23-.17*rand());
      const X=x-brush*(62+rand()*29)-fall*(190+rand()*345);
      const Y=y-brush*(8+rand()*21)+fall*fall*1060;
      const radius=size*(1-ramp(fall,.05,.38));
      if(radius>.05){
        e(g,X,Y+1.9,radius,radius*.77,'#894d5538');
        e(g,X,Y,radius,radius*.9,i%3?'#fff9f0ed':'#d6ecfd');
        e(g,X-1,Y-1,radius*.61,radius*.5,'#fff');
      }
    }
  }
  function winter(g,t,s){
    const rnd=seed(651);
    for(let i=0;i<82;i++){
      const x=(rnd()*1024+1024-17*t)%1024,y=(rnd()*512+23*t)%512,size=2+rnd()**2*17;
      at(g,x,y,[.52,1],.61,()=>e(g,0,0,size,size,r(g,0,0,size,i%5?'#ceeaff89':'#fff3d66e','#bbdfff00')));
    }
    const dip=10*ramp(t,.21,.68)*(1-ramp(t,.91,1.4));
    function sides(draw){
      for(const dir of [-1,1])at(g,dir===1?1024:0,dip+(dir===1?-8:0),[-dir,1],0,()=>draw(dir));
    }
    sides(dir=>cup(g,t,dir===1,false));
    const clock=.57+.36*ramp(t,.37,.63)+.32*ramp(t,.82,1.08);
    at(g,512,183+dip,2.77,.021*Math.sin(t*4),()=>{
      s.drawActor(g,'fin',0,806,1000,{action:'idle',mood:t>.83?'happy':'normal',
        gear:false,shadow:false,clock,t:1.7,look:.18-.24*ramp(t,.65,1.08)});
    });
    sides(dir=>{
      snowfall(g,t,dir);
      cup(g,t,dir===1,true);
    });
  }
  plate('2-j2-cheek',(g,t,revision,s)=>(revision?winter:embrace)(g,t,s),[.39,1.03]);
})();
