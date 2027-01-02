/* 061　母の両手が雪を払う。フィンの顔は本編の人物原画で描く。 */
(() => {
  'use strict';
  const {p,e,l,r,at,clip,line,edge,ink,gold,skin,nail,jewel,ramp,seed,plate}=Studio.winter;
  function hand(g,touch,wipe){
    p(g,'M-400 189Q-289 135-282 51L-268-21Q-258-74-239-70Q-226-66-230-25L-213-52Q-195-63-190-21L-189 91Q-172 168-267 214L-375 307Z',
      skin(g,-246,45,189),edge,2);
    line(g,'M-229-30Q-239 29-248 40M-266-14L-252-16M-270-4L-259-5','#b66248');
    p(g,'M-623 274L-375 122C-328 115-236 206-259 269L-411 419H-700Z',
      l(g,-387,145,-288,297,'#ce8b62','#9a5242','#6c3941','#422238'),ink,2.6);
    line(g,'M-405 142Q-314 151-292 294',gold(g,-398,143,-289,288),7);
    p(g,'M-378 125L-349 105Q-274 107-235 243L-260 269Q-290 158-378 125',
      l(g,-362,112,-253,249,'#fffbe1','#efcba6','#a3664d'),edge,2);
    jewel(g,-373,235,12);
    const x=-119-58*wipe,y=56-27*wipe;
    e(g,x-23,y+19,66,29,r(g,x-21,y+23,65,'#8a393860','#73212600'),null,0,-.36);
    const d=`M-317 127Q-291 100-264 72Q-244 51 ${x-58} ${y-3}
      C${x-28} ${y-35} ${x+15} ${y-33} ${x+18} ${y-4}
      Q${x+23} ${y+18} ${x-19} ${y+31}L-190 131Q-220 179-269 185`;
    p(g,d,skin(g,-190,76,184),edge,2.4);
    nail(g,x-16,y,42,28,-.49);
    line(g,`M${x-59} ${y+2}q14 1 17 19m-24-12q12 2 15 14`,'#c67253');
  }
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
  plate('2-j2-cheek',(g,t,rev,s)=>{
    if(rev)return embrace(g,t,s);
    at(g,512,213,1.69,0,()=>{
      s.drawActor(g,'fin',0,806+7*ramp(t,.35,.68),1000,
        {action:'idle',mood:t>.65?'happy':'normal',gear:false,shadow:false,clock:1.7,t:1.7,look:.22});
    });
    for(const dir of [-1,1])at(g,512,213,[-dir,1],0,()=>{
      const u=t-(dir>0?.12:0),touch=ramp(u,0,.46),wipe=ramp(u,.45,1.18);
      const rnd=seed(dir+36);
      for(let i=0;i<16;i++){
        const x=-153+48*(rnd()-.5),y=51+rnd()*27;
        const size=(4+6*rnd())*(1-wipe);
        if(size>0)e(g,x-40*wipe,y-10*wipe,size,size*.75,'#fbfcff','#afd2ed',1.3);
      }
      at(g,-145*(1-touch),64*(1-touch),1,0,()=>hand(g,touch,wipe));
    });
  });
})();
