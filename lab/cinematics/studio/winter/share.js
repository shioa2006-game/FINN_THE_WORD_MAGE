/* 063　同じ誕生日のふたり。金と青の袖留めで左右を分ける。 */
(() => {
  'use strict';
  const {p,e,l,r,rect,at,clip,line,edge,ink,gold,skin,nail,jewel,seed,ramp,plate}=Studio.winter;
  function palm(g,blue){
    p(g,'M-382 41Q-288-59-197-44L-53 73Q-30 125-114 148Q-187 207-274 185L-401 238Z',
      skin(g,-281,53,203),edge,2.6);
    p(g,'M-301 88Q-231 154-111 130Q-172 179-246 166Z','#b554405e');
    line(g,'M-291 110Q-237 129-225 163','#b96145',2);
    const sleeve='M-643 71L-365 15C-318 3-263 201-310 230L-683 368Z';
    p(g,sleeve,l(g,-390,21,-323,219,'#534d74','#262644','#11142c','#383452'),ink,3);
    clip(g,sleeve,()=>{
      p(g,'M-590 78Q-444 118-378 57Q-397 100-521 153Q-420 109-376 127L-519 240Z','#69608450');
      line(g,'M-412 15Q-339 78-365 252',gold(g,-400,20,-337,231),9);
      line(g,'M-428 15Q-355 78-381 252','#e9ab59',2);
    });
    jewel(g,-402,134,15,blue);
    p(g,'M-365 16L-331 6C-287 13-246 164-277 214L-310 230Q-280 121-365 16Z',
      l(g,-337,15,-270,213,'#fff8e5','#f5d5b2','#b2745b'),ink,2);
  }
  function crust(g,f){
    const loaf='M1-139C-149-144-258-77-253 26Q-243 100-161 111Q-82 124 1 114Z';
    p(g,loaf,r(g,-99,-110,248,'#ffdf85','#f6ad43','#c56a29','#853419'),null);
    clip(g,loaf,()=>{
      p(g,'M-277-20Q-196 106 2 64L4 144L-272 131Z','#70291e6e');
      p(g,'M-212-32Q-173-99-83-115Q-134-90-160-2Z','#983d19');
      p(g,'M-207-36Q-168-91-99-109Q-141-87-163-13Z',l(g,-184,-70,-130,-33,'#fff1b7','#ec9338'));
      const rand=seed(36);
      for(let i=0;i<160;i++){
        const x=-rand()*249,y=rand()*254-139;
        e(g,x,y,1+rand()*3,rand()*2,rand()>.5?'#9233164a':'#fff6b56b',null,0,-.3);
      }
      if(f>0)at(g,0,0,[f,1],0,()=>{
        const cut='M3-137L-30-113L-42-74L-38-43L-57-29L-51-7L-63 31L-50 49L-49 82L-25 109L2 112Z';
        p(g,cut,l(g,-55,-33,3,-24,'#ef9a3f','#fff1ba','#ffdc89'),'#9e5123',2);
        clip(g,cut,()=>{
          for(let i=0;i<62;i++)
            e(g,-rand()*54,rand()*240-130,rand()*5,rand()*7,'#a557283f',null,0,.25);
        });
      });
    });
    line(g,'M0-139C-149-144-258-77-253 26Q-243 100-161 111Q-82 124 0 114','#612522',3);
    line(g,'M-233-40Q-167-132-5-134','#ffe690',3);
  }
  function grip(g,squeeze){
    for(let i=3;i>=0;i--)at(g,-80-42*i,105-4*i,[1-i*.064,1-i*.04],-.2+i*.15,()=>{
      const d='M-27 2Q-25-34-3-36Q22-36 24-14L23 13Q21 42 0 44Q-29 45-27 2Z';
      p(g,d,skin(g,-8,-18,74),edge,2.1);
      nail(g,0,-18,31,23,0);
      line(g,'M-15 15Q0 21 10 16','#c56c51',1.5);
    });
    at(g,-4+7*squeeze,3+6*squeeze,1,0,()=>{
      p(g,'M-298 47Q-285 5-232 8L-143 25Q-108 38-127 62Q-153 87-212 68L-266 97Z','#6424208c');
      const d='M-322 38Q-285-8-245-9C-201-6-191 8-147 8Q-115 7-115 34C-118 68-154 66-185 57L-219 53Q-237 86-275 97';
      p(g,d,skin(g,-226,19,144),edge,2.6);
      line(g,'M-273 0Q-244-11-213 2L-162 12','#fff4cbaa',3);
      line(g,'M-191 9Q-204 18-198 37M-184 12Q-195 19-193 30','#c96a45');
      nail(g,-143,30,44,30,.12);
    });
  }
  // 生地の気泡と粉の位置は固定し、両端が離れる間に内側だけが見えてくる。
  function baked(g,side,tear){
    const rnd=seed(side+653);
    const path=new Path2D();
    path.moveTo(1,-128);
    path.bezierCurveTo(-135,-136,-248,-78,-253,18);
    path.bezierCurveTo(-256,91,-196,106,-140,110);
    path.quadraticCurveTo(-67,116,1,107);
    const shell=new Path2D(path);
    const edgeAt=i=>tear*Math.sin(Math.PI*i/32)*(6*Math.sin(i*1.35)+3.1*Math.sin(i*11+side)+2.5*Math.cos(i*8.1));
    for(let i=32;i>=0;i--)shell.lineTo(1+edgeAt(i),-128+235*i/32);
    shell.closePath();
    p(g,shell,r(g,-59,-114,248,'#ffe189','#f6ae49','#dd792b','#ad4820','#641f22'));
    clip(g,shell,()=>{
      p(g,'M-275 2Q-225 103 12 65L12 130H-275Z',l(g,0,64,0,110,'#9c341c3a','#4e1b1cc9'));
      line(g,'M-250 29Q-222 99-14 95','#ff9c4847',6);
      // 斜めの切れ目。光側の皮は薄くめくれ、奥に焼き色が残る。
      for(let i=0;i<2;i++)at(g,-159+i*101,-63-i*20,[1-i*.11,1],side*.17-i*.22,()=>{
        p(g,'M-65 62Q-41-17 57-50Q20-16 9 8L-17 32L-38 55Z','#963616');
        p(g,'M-61 57Q-24-21 55-48Q21-21 0 9L-21 33L-34 48Z',
          l(g,-29,-9,3,19,'#c35c21','#ffe39a','#fff2b8','#e59a37'));
        p(g,'M-36 42L-8 18L11-13L4-10L31-35L-6-10Z','#fff7c48a');
        line(g,'M-67 55Q-30-22 47-48','#ffdd78',4);
        line(g,'M-55 61Q-19 53 13 7','#ffb337',2.5);
      });
      for(let i=0;i<510;i++){
        const x=-rnd()*252,y=rnd()*245-132,a=rnd();
        e(g,x,y,.6+rnd()*2,.3+rnd()*1.6,a<.45?'#86291646':'#fff3be66',null,0,rnd()-.7);
        if(i%18===0&&y<30){
          const angle=rnd()*2;
          e(g,x,y+1.5,5,2.6,'#ab412280',null,0,angle);
          e(g,x,y,4.8,2.1,'#ffe5a8',null,0,angle);
        }
      }
      if(tear>0)at(g,0,0,[tear,1],0,()=>{
        let contour='M6-128L-18-121';
        for(let i=1;i<27;i++){
          const x=-18-44*Math.sin(i*Math.PI/27)**.62-rnd()*14;
          contour+='L'+x+' '+(-123+8.6*i);
        }
        contour+='L-11 105L6 105Z';
        p(g,contour,l(g,-72,1,0,0,'#d46f25','#f2ac43','#fff6c5','#ffdf94'),'#8e411f',2);
        clip(g,contour,()=>{
          for(let i=0;i<152;i++){
            const x=-rnd()*74,y=rnd()*232-126,w=.6+rnd()**3*4.3;
            e(g,x,y+.9,w,w*1.15,'#ffffd09a',null,0,.41);
            e(g,x,y,w,w*.99,l(g,x,y-w,x,y+w,'#ba661ea8','#eeaf527b'),null,0,.41);
          }
        });
      });
      e(g,-193,26,125,81,r(g,-190,23,94,'#6c1d18b3','#79290e00'));
    });
    p(g,path,null,'#612021',3.2);
    line(g,'M-214-61Q-137-130-7-122','#fff1ac',3.4);
    if(tear>.01){
      g.save();g.globalAlpha*=tear;
      line(g,shell,'#692513',1.6);g.restore();
    }
  }
  function curl(g,tight,side){
    // 小指はパンの裏。人差し指、中指、薬指は長さと掛かる高さが異なる。
    const fingers=[[-85,101,1.02,-.31],[-134,115,1,-.21],[-182,117,.85,-.35]];
    for(let i=2;i>=0;i--){
      const [x,y,z,a]=fingers[i];
      at(g,x+side*(3-i)*1.6,y-9*tight+side*(2-i)*2.7,z,a+.14*tight+.072*side,()=>{
        const d='M-27 50C-25 32-32 0-24-22Q-19-45 1-44Q22-43 24-19C29 13 36 30 20 55Q1 75-27 50Z';
        p(g,d,r(g,-12,-21,88,'#fff1d6','#ffcc9e','#dc805b','#984336'),edge,2);
        clip(g,d,()=>{
          p(g,'M14-40Q16 1 9 11Q24 29 2 60L33 54V-30Z','#98402952');
          line(g,'M-23 6Q-11 2 0 7M-17 12Q-5 8 5 13','#b46448ad',1.2);
          line(g,'M-19 18Q-14 14-9 15','#ffdbb3',2);
          line(g,'M-20-29Q-9-46 7-40','#fff6ce',2);
          nail(g,-2,-21,33,26,.05);
        });
      });
    }
    at(g,tight*8,7*tight,1,.037*side,()=>{
      p(g,'M-287 47Q-219-4-158 17L-134 32Q-129 72-192 64Q-235 54-253 94Z','#73291c77');
      const d='M-328 33C-277-10-268-18-221-13Q-195-11-161 0C-126 9-132 52-170 52Q-200 51-222 44C-232 76-265 110-302 103';
      p(g,d,skin(g,-244,17,161));
      clip(g,d,()=>{
        p(g,'M-303 103Q-251 81-236 36Q-211 33-179 42L-133 19V100Z','#9a392b50');
        p(g,'M-319 61Q-255 20-247 1L-211-5Q-224 43-319 61Z','#fff4c532');
        line(g,'M-223-5Q-236 14-229 24M-215-5Q-225 5-224 17','#b96248',1.25);
        line(g,'M-225 0Q-232 14-226 21','#fff1c5b5',2);
        nail(g,-167,21,43,31,.17);
      });
      line(g,d,edge,2.2);
      line(g,'M-285 3Q-261-24-205-7','#fff7c9',2.7);
      line(g,'M-220 44Q-244 40-260 48','#b56249',1.8);
    });
  }
  // 粒ごとに時刻と初速を固定し、途中のコマから見ても同じ放物線にする。
  const toss=seed(817643);
  const crumbs=Array.from({length:23},()=>{
    const pos=toss(), side=toss()<.5?-1:1;
    return {birth:.47+pos*.27+toss()*.16,y:133+pos*180,x:side*(7+pos*36),
      vx:162*(toss()-.5),vy:120*toss(),size:.39+.75*toss(),spin:toss()*12-6};
  });
  function breakBread(g,t){
    const press=ramp(t,.04,.31)*(1-ramp(t,.44,.94));
    const tear=ramp(t,.30,.78), spread=ramp(t,.38,1.07), lift=Math.sin(Math.PI*spread);
    const gap=99*spread, height=231-19*lift+8*press;
    for(const side of [-1,1]){
      const rot=side*spread*(.125+.035*side);
      at(g,512+side*gap,height+side*7*spread,[-side,1],rot,()=>{
        palm(g,side>0);
        at(g,0,0,[1-.045*press,1+.045*press],0,()=>baked(g,side,tear));
        curl(g,press,side);
        const dx=Math.cos(t*3+side)*14;
        at(g,-73,-118,1,0,()=>{
          line(g,`M0 0C${dx-23} -33 ${dx+32} -45 ${dx} -88`,l(g,0,0,0,-87,'#fff5ca00','#fff2c28a','#fffade00'),2.4);
        });
      });
    }
    if(t>.3&&t<.84){
      const rnd=seed(913);
      // 裂け口は上から下へ進み、数本だけ生地が残る。
      const y=-114+233*ramp(t,.35,.75),w=gap+10;
      at(g,512,height,1,.103*spread,()=>{
        if(y<106&&gap>.2){
          const d=`M${-w} ${y-12}L${-w*.69} ${y-9}L${-w*.47} ${y+4}L-6 ${y-1}L2 ${y+5}L${w*.57} ${y-4}L${w} ${y-21}
            L${w} 104L${w*.61} 100L${w*.4} 106L4 103L-6 108L${-w*.69} 102L${-w} 106Z`;
          p(g,d,l(g,-w,0,w,0,'#ffe39f','#ffe5a3','#ffecb6','#ffdf94'));
          clip(g,d,()=>{
            for(let i=0;i<135;i++)e(g,(rnd()-.5)*w*2,106-rnd()*235,1+rnd()*2,1+rnd(),'#bf6d3242');
            line(g,`M${-w} 103L${-w*.57} 100L-4 106L${w*.57} 102L${w} 104`,'#ba5921ae',8);
            // 割れ目の下にはまだ焼き色のついた皮がつながっている。
            const lip=y+17+gap*1.42;
            const crustFace=`M${-w} ${lip+24}Q${-w*.3} ${lip+5} -3 ${lip}L4 ${lip+7}L8 ${lip+1}L${w} ${lip+20}V114H${-w}Z`;
            p(g,crustFace,l(g,0,-129,0,108,'#ffd476','#ce692c','#8a391d','#682127'));
          });
        }
        for(const [level,off,stop] of [[-46,21,.515],[-4,-20,.59],[41,23,.68],[87,-14,.739]]){
          if(y<level||t>stop)continue;
          const a=level-off*.5,b=level+off*.5,mid=level+5,h=6*ramp(stop-t,0,.09);
          p(g,`M${-w} ${a-9}C-12 ${mid-h} 12 ${mid-h} ${w} ${b-11}L${w} ${b+6}C7 ${mid+h} -4 ${mid+h} ${-w} ${a+5}Z`,
            l(g,0,level-9,0,level+8,'#ffd689','#fff7cd','#f6bb66'));
        }
      });
    }
    for(const crumb of crumbs){
      const dt=t-crumb.birth, x=512+crumb.x+dt*crumb.vx;
      const y=crumb.y+dt*dt*810-dt*crumb.vy;
      if(dt>0&&y<520)at(g,x,y,crumb.size*ramp(dt,0,.035),dt*crumb.spin+crumb.x,()=>{
        p(g,'M-5-1L1-5L6-2L3 4L-4 5Z',l(g,0,-5,0,5,'#fff7c6','#e99d41'),'#bb6027',1);
      });
    }
  }
  plate('2-j3-share',(g,t,rev)=>{
    if(rev)return breakBread(g,t);
    const squeeze=ramp(t,.05,.28)*(1-ramp(t,.55,.91)),f=ramp(t,.31,.99);
    const lift=Math.sin(f*Math.PI);
    for(const side of [-1,1]){
      at(g,512+side*99*f,227-18*lift,[-side,1],side*f*.108,()=>{
        palm(g,side>0);
        crust(g,f);
        grip(g,squeeze);
      });
    }
    const rnd=seed(789);
    for(let i=0;i<19;i++){
      const u=Math.max(0,t-.45-rnd()*.38),x=512+(rnd()-.5)*u*329;
      if(u)e(g,x,254+u*u*675-rnd()*57,2+4*rnd(),2+3*rnd(),'#ffdc85','#ce8137',1,u*17);
    }
  });
})();
