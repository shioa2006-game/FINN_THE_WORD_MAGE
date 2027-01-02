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

  // ---- F-2
  // 左右で同じ手の寸法を持つ。右の指先だけ、パンの底から二本のぞく。
  function behind(g,right){
    const d='M35 330Q106 312 122 282L192 196Q202 180 216 178C265 167 277 150 312 155L368 166L350 275Q313 346 250 346Q211 363 174 368L72 407Z';
    p(g,d,r(g,175,221,287,'#ffdab7','#ffc097','#f6ad81','#d77950','#ba593b'),edge,2.1);
    clip(g,d,()=>{
      p(g,'M296 166Q252 182 237 216Q223 249 237 280L317 225Z',
        l(g,231,215,284,229,'#b2583b','#753329','#743126'));
      p(g,'M193 193L305 142L258 180Q241 193 231 214L219 205Q213 219 188 245L133 282Z','#ffe2bd67');
      p(g,'M218 217Q234 222 235 254L245 279L231 268Q221 246 218 217Z','#bc654447');
      line(g,'M124 282L197 191Q202 182 221 179L277 161','#fff4d7b0',3);
      line(g,'M226 229Q226 250 238 265M243 196Q255 206 255 220','#ad5337',1.35);
      line(g,'M235 207Q236 195 248 190','#ffd8aa',2);
      p(g,'M235 299Q306 347 340 327L184 414L105 425Z','#89402d80');
    });
    if(right){
      for(const [x,y,a] of [[305,348,-.26],[340,354,-.18]]){
        at(g,x,y,.93,a,()=>{
          p(g,'M-23-35Q-21-4-14 12C-6 30 20 24 21 7Q23-17 17-32Z',
            l(g,0,-13,0,25,'#752820','#bf5834','#e68e5f'),edge,1.8);
          line(g,'M-11 15Q-10 8 0 7','#a14a33',1.25);
        });
      }
    }
  }
  function cuffs(g,blue){
    const linen='M29 315L78 296C104 283 154 425 129 448L44 485Z';
    p(g,linen,l(g,108,300,139,443,'#fff6e5','#ffe5bc','#dfb387','#a66d4a'),ink,2);
    clip(g,linen,()=>{
      p(g,'M88 304Q118 337 131 410L111 440Z','#fff8e36e');
      line(g,'M99 398L145 382','#b4764f59',2);
    });
    const d='M-153 347L56 299C92 295 129 472 101 503L-80 592Z';
    p(g,d,l(g,51,296,107,500,'#56456a','#2a2850','#181836','#101129','#2d2947'),ink,2.5);
    clip(g,d,()=>{
      p(g,'M-97 333L57 299L76 318L-61 366Z','#a387ad65');
      p(g,'M-60 481Q35 395 92 373L82 390Q20 420-28 501Z','#77739938');
      line(g,'M50 299C88 311 120 491 89 519',gold(g,63,307,126,495),9);
      line(g,'M46 300C86 315 113 492 85 517','#ffeda5',1.4);
    });
    jewel(g,62,452,17,blue);
  }
  function hold(g,press,right){
    // 人差し指が皮の裏に回る支点を固定し、親指の腹だけを押し込む。
    const x=366+5*press, y=232+6*press;
    const d=`M88 319Q167 283 208 267Q245 261 275 244
      C294 232 303 234 ${x-32} ${y-9}Q${x-4} ${y-18} ${x+2} ${y+5}
      C${x+10} ${y+28} ${x-19} ${y+44} 312 285
      C286 290 272 307 250 337Q220 386 174 397Q139 403 109 430L67 363Z`;
    // 手前に落ちる影は輪郭と同じ曲線で描く。
    clip(g,'M239 260Q258 284 276 324L388 287V190H239Z',()=>at(g,5,10,1,0,()=>p(g,d,'#58231a7d')));
    p(g,d,r(g,175,221,287,'#ffdab7','#ffc097','#f6ad81','#d77950','#ba593b'));
    clip(g,d,()=>{
      p(g,'M108 369C173 374 193 357 236 322L294 284Q316 269 342 264Q367 253 373 233L386 301L234 405L116 433Z',
        l(g,210,336,250,390,'#cb5e385e','#b24f328f'));
      p(g,'M141 364C201 321 230 291 274 275Q297 264 316 226Q292 232 251 255Q174 292 141 364Z','#ffdfae25');
      p(g,'M277 245Q281 271 300 283Q287 257 291 246Z','#d36a451d');
      line(g,'M287 246Q287 256 294 263M292 245Q292 251 298 256','#c5664459',1.4);
      line(g,'M119 381Q172 394 212 355','#b4503029',2);
      at(g,x-19,y+9,1,-.35,()=>{
        p(g,'M-19-13Q-18-20 0-18Q22-18 21-3Q22 11 13 15Q3 18-11 16Q-23 15-19-13Z',
          l(g,0,-17,4,17,'#ffe2bc','#ffbf99','#f8a57c'),'#c76542',1.5);
        line(g,'M-16-10Q-4-18 12-13Q18-11 17-6','#ffebcf',2.25);
        line(g,'M-15 16Q-6 20 9 17','#ffe0b1',1.3);
        e(g,11,-10,4,1.4,'#fff3d9');
      });
    });
    line(g,`M188 279Q201 269 222 265Q250 261 275 244
      C294 232 303 234 ${x-32} ${y-9}Q${x-4} ${y-18} ${x+2} ${y+5}
      C${x+10} ${y+28} ${x-19} ${y+44} 312 285C286 290 272 307 250 337Q220 386 174 397Q139 403 109 430`,edge,2);
    line(g,'M190 279Q217 264 240 263','#ffdab082',1.3);
    line(g,'M214 371Q246 338 252 315','#ad492e73',1.4);
    cuffs(g,right);
  }
  const oval='M502 111C384 108 279 166 251 246C225 323 300 374 502 373C688 380 775 338 750 253C724 166 622 110 502 111Z';
  function bake(g){
    const rnd=seed(434);
    p(g,oval,r(g,478,110,345,'#ffb842','#e78421','#bb5513','#843113','#642117'),edge,3);
    clip(g,oval,()=>{
      p(g,'M226 296Q282 315 337 293Q385 273 430 300Q491 309 534 278L610 279Q711 319 778 278Q717 380 485 386Q264 371 226 296Z',
        l(g,403,229,447,376,'#f8a33077','#ffd15c97','#9c3b0d88'));
      p(g,'M319 300Q372 275 411 293C439 302 511 274 530 279L505 290C546 305 598 263 630 290Q646 316 538 335L550 321Q433 355 373 339Q331 333 319 300Z',
        l(g,314,283,617,345,'#e58017','#ffb432','#f59216'));
      p(g,'M287 236C362 121 514 104 618 150Q569 101 495 111C400 109 291 162 287 236Z','#ffb83a83');
      line(g,'M304 197Q333 160 392 143M602 136L634 151M654 184Q682 181 704 205','#ffce66',3.4);
      const slashes=[
        ['M347 216Q401 117 511 118Q448 128 347 216Z','M349 215Q397 121 494 119Q422 150 349 215Z'],
        ['M437 251Q489 122 634 143Q569 147 437 251Z','M439 248Q497 129 619 142Q555 150 439 248Z'],
        ['M543 255Q602 140 698 192Q649 163 543 255Z','M546 252Q599 153 686 187Q641 171 546 252Z']
      ];
      for(const [outer,inner] of slashes){
        p(g,outer,'#a4440d','#984211',2);
        p(g,inner,l(g,510,117,537,249,'#ffd475','#ffbe54','#ffdf8d'));
        line(g,inner,'#fff6c76b',1.4);
      }
      for(let i=0;i<640;i++){
        const x=249+rnd()*503,y=111+rnd()*260;
        e(g,x,y,.35+rnd()*1.8,.3+rnd()*1.32,i%3?'#ffeba83d':'#73231736',null,0,-.44);
      }
      line(g,'M308 174C362 128 484 91 616 134','#ffe39ecc',3);
    });
  }
  // 断面の縁は高さごとに割れ始める時刻をずらす。左右の皮の間は最後まで同じ生地。
  function half(g,side,t,apart){
    const rnd=seed(450+side),tip=[],rim=[];
    for(let i=0;i<=32;i++){
      const v=i/32,y=111+v*263,start=.27+.42*v;
      const width=ramp(t,start,start+.34);
      const open=ramp(t,start+.082,start+.55);
      const lump=Math.sin(Math.PI*v)**.6;
      const x=502+side*(open*(50-lump*13+(rnd()-.5)*19+12*Math.exp(-Math.min(i,32-i)*1.4))-apart);
      tip.push([x,y]);
      rim.push([x+side*width*(4+68*lump+11*Math.sin(10*v+side)+(rnd()-.5)*17),y]);
    }
    const arc=(points,begin=true)=>{
      const path=new Path2D();
      path.moveTo(...points[0]);
      for(let i=1;i<points.length-1;i++){
        const [x,y]=points[i],[u,v]=points[i+1];
        path.quadraticCurveTo(x,y,(x+u)/2,(y+v)/2);
      }
      path.lineTo(...points.at(-1));
      if(begin){
        path.lineTo(points.at(-1)[0],400);
        path.lineTo(side<0?140:860,400);
        path.lineTo(side<0?140:860,88);
        path.lineTo(points[0][0],88);
        path.closePath();
      }
      return path;
    };
    const outside=arc(tip);
    clip(g,outside,()=>{
      bake(g);
      clip(g,oval,()=>{
        const body=new Path2D();
        body.moveTo(...rim[0]);
        for(let i=1;i<32;i++){
          const [x,y]=rim[i],[a,b]=rim[i+1];
          body.quadraticCurveTo(x,y,(x+a)/2,(y+b)/2);
        }
        body.lineTo(...rim.at(-1));
        body.lineTo(502-side*100,380);
        body.lineTo(502-side*100,106);
        body.closePath();
        p(g,body,l(g,360,140,379,370,'#ffedb0','#ffe0a0','#ffd887','#eba040'));
        clip(g,body,()=>{
          for(let i=0;i<100;i++){
            const y=116+252*rnd(),v=Math.floor((y-111)/263*32);
            const x=rim[v][0]-side*rnd()*72, sz=1+rnd()**3*6;
            e(g,x,y+2,sz,sz*1.43,'#ffebb070',null,0,.35);
            e(g,x,y,sz,sz*1.26,l(g,x,y-sz,x,y+sz,'#df902e85','#ffc7626b'),null,0,.35);
          }
          for(let i=0;i<31;i+=4){
            const [x,y]=rim[i];
            at(g,x,y,[-side,1],0,()=>p(g,'M-4-2Q18 4 13 12Q1 21 9 36L-4 44Z','#e28a2b81'));
          }
        });
        if(t>.27){
          g.save();g.globalAlpha=ramp(t,.27,.42);
          // 割れ目の先だけを縁取る。
          const limit=Math.min(33,Math.max(2,Math.floor((t-.27)/.42*32)+1));
          p(g,arc(rim.slice(0,limit),false),null,'#a9561d',2);
          p(g,arc(tip.slice(0,limit),false),null,'#8f491e',1.7);
          g.restore();
        }
      });
    });
  }
  function split(g,t){
    const press=ramp(t,.03,.33)*(1-ramp(t,.5,.92));
    const apart=32*ramp(t,.33,1.17),rise=10*ramp(t,.22,.54);
    const pose=(side,fn)=>at(g,side*apart,-rise+side*4*ramp(t,.94,1.22),1,0,fn);
    const hand=(side,fn)=>pose(side,()=>at(g,side===1?1004:0,side===1?13:0,[-side,1],0,fn));
    for(const side of [-1,1])hand(side,()=>behind(g,side===1));
    if(t<=.27)pose(0,()=>bake(g));
    else for(const side of [-1,1])pose(side,()=>half(g,side,t,apart));
    for(const side of [-1,1])hand(side,()=>hold(g,press,side===1));
    for(let i=0;i<3;i++)at(g,419+91*i+(i-1)*apart,121-rise,1,0,()=>{
      const drift=15*Math.sin(3*t+.8*i);
      line(g,`M0 0C-42-65 ${31+drift} -71 ${drift} -147`,
        l(g,0,0,0,-144,'#fff6d006','#fff3d730','#fffaee00'),8+i*2);
    });
    for(const [i,c] of crumbs.entries()){
      const dt=t-c.birth;
      const y=c.y+787*dt*dt-c.vy*dt;
      if(dt<=0||y>526)continue;
      at(g,502+.68*c.x+c.vx*dt,y,c.size*ramp(dt,0,.044)*(i%6?1:1.8),dt*c.spin,()=>{
        p(g,'M-5-1L1-5L6-2L3 4L-4 5Z',l(g,0,-5,0,5,'#fff7c6','#e99d41'),'#bb6027',1);
        line(g,'M-4-1L1-4L3-2','#fff4c4',1);
      });
    }
  }
  plate('2-j3-share',(g,t,revision)=>(revision?split:breakBread)(g,t),[.37,.84]);
})();
