/* 秋から初雪へ。中庭を落ちる葉、寮の窓の三枚の同じ構図。
 * 風の向きと、葉・一ひらの雪が通る空間を共通にする。 */
(()=>{
  'use strict';
  const A=CineArt.autumn={}, P=HV.pen;
  const {p,at,e,rr,lg,rg,poly,line,glow,mix,star}=P;
  const {PI,sin,cos,abs,max,min,pow}=Math;
  const ease=t=>(t=max(0,min(1,t)),t*t*(3-2*t));
  function dice(n){return ()=>((n=Math.imul(n,1664525)+1013904223|0)>>>0)/4294967296;}
  function fill(c,x,y,w,h,col){c.fillStyle=col;c.fillRect(x,y,w,h);}
  function halo(c,x,y,w,h,col){
    at(c,x,y,[w,h],0,()=>fill(c,-1,-1,2,2,rg(c,0,0,0,1,col,col.slice(0,7)+'00')));
  }
  function ray(c,x,y,w,angle,color){
    at(c,x,y,1,angle,()=>{
      const clear=color.slice(0,7)+'00';
      fill(c,-w,0,w*2,1270,lg(c,-w,0,w,0,clear,color,clear));
    });
  }
  // 切れこみの深い葉。柄を原点に、葉裏が見えたら葉脈も反転。
  const shape='M0 6Q-11 3-19 8L-17 12L-36 17L-24 21L-26 25L-12 25L-31 38L-26 39L-30 52L-14 46L-15 51L-6 40L-9 60L-5 58L0 74L7 55L10 58L7 38L17 48L16 43L33 50L28 34L34 34L14 24L33 21L30 18L40 14L19 10L22 7L8 5Z';
  function maple(c,x,y,s,a,k=1,honey=false){
    // 葉が真横を向いた瞬間も、反った縁と葉柄には厚みを残す。
    if(abs(k)<.19)at(c,x,y,s,a,()=>{
      p(c,'M-1 -12Q6 18 -4 69Q-1 38 -3 29Z',honey?'#ffa334':'#ac2925');
      p(c,'M0 -8Q4 21 -2 66',null,'#ffc15e',1.1);
    });
    at(c,x,y,[s*k,s],a,()=>{
      const ink=k<0?'#d57832':'#98271d';
      p(c,shape,honey?lg(c,0,8,16,63,'#ec7315','#ffd43b','#fff7aa'):
        k<0?lg(c,0,0,5,80,'#ffc047','#ff7031','#db432a'):
          lg(c,-14,12,24,70,'#981426','#e53118','#ff6c16','#ffbf42'),ink,1.3);
      c.save();c.clip(P.path(shape));
      p(c,'M-43 4L0 5L0 73L-9 47L-26 57L-23 45L-2 25L-39 20Z','#ffde6750');
      p(c,'M-38 17L0 8L34 16M-24 46L0 12L30 45M0 9L0 66M0 19L-9 30M0 25L6 32M-14 16L-26 21M16 15L29 20',
        null,honey?'#fffcb3':'#ffbf57',1.3);
      p(c,shape,null,'#ffe38a',2.8);
      c.restore();
      p(c,'M0 10Q2 -6-4 -13',null,ink,2.1);
      p(c,'M-1 9Q1 -3-5 -13',null,'#ffe596',1);
    });
  }
  function spray(c,x,y,size,seed){
    const r=dice(seed);
    for(let i=0;i<90;i++){
      const u=r()*2*PI,h=Math.sqrt(r()),d=cos(u)*size*h,y0=sin(u)*size*h*.62;
      const w=(.9+r()*.8)*size/180;
      at(c,x+d,y+y0,[w,w*(.5+r()*.4)],r()*4-2,()=>{
        const f=mix('#aa1434','#ffbb0f',max(0,min(1,.46+y0/size*.64+r()*.54)));
        p(c,shape,f,'#96203597',1);
        p(c,'M-30 42L-6 25L0 6L0 72L-13 30Z','#ffc1385b');
        line(c,[[0,0],[0,57]],'#ffe48a77',1.5);
      });
    }
  }

  // 第一章「旅立ち」の六つの屋根と中庭。
  // 空と屋根の色は保ち、緑の絵の具だけを紅葉させる。
  function copper(c,y,h){
    const ink=c.getImageData(0,y,1600,h),data=ink.data;
    for(let n=0;n<data.length;n+=4){
      const r=data[n],g=data[n+1],b=data[n+2];
      const green=ease((g-b)/45)*ease((g-r+33)/69);
      if(!green)continue;
      data[n]=r+(g*1.26+51-r)*green;
      data[n+1]=g-(223-g*.79)*.38*green;
      data[n+2]=b+(g*.09+17-b*.64)*green;
    }
    c.putImageData(ink,0,y);
  }
  function canopy(c){
    fill(c,0,0,1600,900,lg(c,0,0,0,900,'#ffbf802e','#ffdc8c41','#d3491921'));
    halo(c,1270,94,618,557,'#fff3967f');
    for(const x of [1320,1489,1621])ray(c,x,-34,84,.59,'#ffecba46');
    const r=dice(72);
    for(let i=0;i<308;i++){
      const u=r(),x=802+(r()-.51)*(253+726*u),y=610+u*278;
      e(c,x,y,1+r()*(2+u*8),.5+u*2,['#e65b25','#fff4bb','#ffc137','#aa2739'][i%4],null,0,r()-.5);
    }
    // 手前の枝。柄の終端は (450,166) の小枝に接する。
    p(c,'M-15 96Q93 73 245 75L361 111L415 115L454 169L410 124L359 119L234 98Q72 98 -16 140Z',
      lg(c,0,79,0,142,'#bc4830','#602035','#3c1b31'),'#56233b',2);
    p(c,'M218 89L317 34L341 -3M133 103Q197 136 229 232L265 250M366 112L441 53L529 33',
      null,'#732c31',6);
    for(const [x,y,s,i] of [[48,198,156,36],[69,46,201,225],[266,17,109,9],[399,-34,118,30],
      [204,153,65,5],[1538,100,126,198],[1608,231,98,39],[1481,4,132,82],[1344,-59,105,87]])spray(c,x,y,s,i);
    for(const [x,y,s,a] of [[407,122,1.08,.93],[390,84,.9,-1.82],[356,118,1.21,.4],[460,50,1.2,-.59],
      [237,191,1,.26],[251,239,1.22,-.48],[1421,33,1.1,.21],[1469,57,1.48,-.42]])maple(c,x,y,s,a,1,x>408);
  }
  A.court=(c,v)=>{
    // 旗と鳥は「旅立ち」の時計でそのまま動かす。丘を越えた直後の構図を起点にする。
    CineArt.academy(c,{...v,t:7.4+v.t,cache:(key,paint,w,h)=>v.cache(key,g=>{
      paint(g);
      if(key==='academy')copper(g,365,535);
      if(key==='blossoms')copper(g,0,252);
    },w,h)});
    c.drawImage(v.cache('canopy',canopy),0,0);
  };
  A.leaf=(c,v)=>{
    const t=v.still?1.92:v.t,s=max(0,t-.61),u=ease(s/3.17);
    const x=457+644*u+173*sin(s*3.12)*sin(PI*u);
    const y=186+119*s+20*(1-cos(s*4.3));
    at(c,x,y,1,.06*sin(t*8)-.38*sin(s*3)-.55*u,()=>{
      const k=cos(3.04*s);
      maple(c,0,0,1.39+.32*sin(u*PI),.12+sin(3.4*s)*.75,k);
    });
  };
  function pollen(c,t,n){
    const r=dice(5214);
    for(let i=0;i<n;i++){
      const x=(r()*1600+t*(53+r()*63))%1600;
      const y=25+(t*47+760*r())%795+34*sin(t*1.4+i);
      const w=1+5*pow(r(),3);
      glow(c,x,y,w*3.9,'#ffbd5c',.27+.17*sin(i+t*.8));
      e(c,x,y,w,.49*w,'#fffac4df',null,0,i+t);
    }
  }
  A.morning=(c,v)=>{
    const t=v.still?1.92:v.t;
    pollen(c,t,56);
    glow(c,1283,124,408,'#ffd57e',.13+.075*sin(t));
    star(c,808,397,(v.still?0:13)*ease(1-abs(t-2.14)*1.7),'#fffbe4',t*.52);
  };


  // 同じ庭の、光・収穫・枝だけが変わる。夕景にはまだ積雪がない。
  function hillside(c,j){
    const r=dice(2348),a=j===0,z=j===2;
    const sky=[
      ['#378ccb','#7cc8f2','#ffebad','#ffd477'],
      ['#89b6da','#b7d7f1','#fff3d8','#f4bb92'],
      ['#19224e','#374375','#985d94','#ffad84']
    ][j];
    fill(c,0,0,1600,900,lg(c,0,0,0,390,...sky));
    for(let i=0;i<58;i++){
      const x=200+r()*1180,y=50+r()*271,w=22+r()**2*142;
      for(let n=0;n<5;n++){
        const u=x+r()*w-w*.5,h=2+r()*8;
        e(c,u,y+r()*11,w*r(),h,z?'#f0b0bf16':'#fff9f022',null,0,(x-800)*.00014);
      }
    }
    halo(c,1012,233,376,252,z?'#ff8b8332':'#ffda8c9b');
    if(!z)e(c,1012,233,46,46,'#fffad5');
    else for(let i=0;i<43;i++)e(c,180+1130*r(),r()*185,.6+r(),.9,'#fff9f3c4');
    // 湖の向こうの稜線。雪を戴いた山肌、裾野、湖面。
    const rock=[['#7b8fb3','#d4c6bb','#ffeac3'],['#7290b6','#d3e2ec','#ffffff'],['#424473','#745887','#d296a3']][j];
    for(const [x,y,k] of [[316,191,.96],[500,269,.87],[948,313,.41],[1235,202,.88],[1348,216,1],[716,238,.75],[592,207,.89]]){
      at(c,x,y,k,0,()=>{
        const top=[[-218,202],[-141,118],[-119,113],[-53,44],[-34,44],[-21,21],[0,0],[16,24],[23,21],[44,55],[61,60],[105,100],[138,104],[231,207]];
        poly(c,[...top,[231,284],[-218,284]],lg(c,0,15,0,156,rock[2],rock[1],rock[0]));
        poly(c,[...top.slice(0,7),[-12,61],[6,74],[-22,75],[-100,175],[-134,222],[-218,254]],rock[0]);
        poly(c,[[0,0],[-22,48],[-63,89],[-52,69],[-75,73],[-87,84],...top.slice(3,7)],rock[1]);
        for(let i=0;i<36;i++){
          const x=r()*180-90,y=abs(x)*.87+18+68*r();
          poly(c,[[x,y],[x+6,y+7],[x-13,y+10+25*r()]],i%2?rock[0]+'6b':rock[2]+'80');
        }
      });
    }
    halo(c,841,381,718,137,z?'#ef968975':'#ffcba8ca');
    P.hill(c,360,31,3,['#af9366','#8198a7','#45406d'][j]);
    P.hill(c,393,24,1.1,['#c89657','#91a0af','#474879'][j]);
    fill(c,150,409,1300,150,lg(c,0,408,0,480,...[['#92bcc2','#7dbaea'],['#bfcfdf','#618bb3'],['#a76e91','#414577']][j]));
    for(let i=0;i<166;i++){
      const x=160+r()*1260,y=409+r()*64;
      e(c,x,y,1+r()**2*33,.3+r()*.85,z?'#ffe4db49':'#fffde598');
    }
    // 丘の畑の畝を地形に沿わせる。刈ったあとも同じ角度で地面に筋が残る。
    const edge=x=>449+27*cos((x-671)*.006);
    const field=[[229,512]];
    for(let i=225;i<=1410;i+=9)field.push([i,edge(i)]);
    field.push([1410,509]);
    poly(c,field,lg(c,0,429,0,491,...[['#ffcb4d','#cf7025'],['#c5a695','#9a7682'],['#694674','#464477']][j]));
    for(let i=255;i<=1370;i+=17){
      const y=edge(i);
      line(c,[[i,y],[i+(i-510)*.15,510]],z?'#cb83a141':'#fff3ad5a',1.8);
      for(let n=0;n<19;n++){
        const x=i+r()*17,v=edge(x)+32*r(),h=(a?5:1)+r()*(a?9:2);
        line(c,[[x,v],[x+2,v-h]],z?'#ae7e9954':'#fff3c381',1.4);
      }
    }
    // 低い屋根。その灯りが宵の窓に先に映る。
    for(const [x,y,k] of [[660,483,.79],[911,461,.61],[946,454,.58],[996,452,.62],[1074,463,.96],[526,451,.95]]){
      at(c,x,y,k,0,()=>{
        const tile=z?'#362550':'#823942',wall=z?'#825471':'#fcdeaa';
        p(c,'M-32 0V-25L-21 -43L-6 -25L31 -26V0Z',wall,tile,1.4);
        p(c,'M-5 0V-28H31V0Z',z?'#634068':'#cc896f');
        p(c,'M-29 -39V-56H-22V-39M-39 -26L-22 -48H21L39 -25H-7L-21 -42L-34 -23Z',tile);
        line(c,[[-39,-26],[-22,-48],[21,-48]],'#ffcb98ad',2);
        for(const u of [-21,4,19]){
          rr(c,u-3,-18,6,9,1,z?'#ffedaa':'#52304b');
          if(z)glow(c,u,-13,21,'#ff993a',.59);
        }
      });
    }
    for(let i=0;i<67;i++){
      const x=196+r()*1190;
      if(abs(x-811)<90||abs(x-951)<95)continue;
      const y=468+cos(x*.013)*18,h=22+r()**2*65;
      P.pine(c,x,y,h,['#80763c','#4f6575','#303361'][j]);
    }
    const ground=[['#c3873a','#f9c253','#8c3928'],['#a89994','#e8c9af','#6b627d'],['#3e3158','#555780','#292c53']][j];
    p(c,'M0 452C433 514 605 440 885 489S1390 427 1600 458V800H0Z',lg(c,0,460,0,675,...ground));
    for(let i=0;i<262;i++){
      const x=r()*1550,y=486+r()*128;
      e(c,x,y,2+r()*48,.54+r()*3,i%2?'#5d143921':'#fff0ce20',null,0,.17*sin(i));
    }
    p(c,'M824 476C705 487 643 509 790 520S1044 570 670 680L412 661C728 567 923 555 762 531S703 483 824 476Z',
      lg(c,0,477,0,626,...[['#ffdaa5','#f5c886','#d8834c'],['#e4d0ce','#fae2c9','#cc9e98'],['#875971','#756287','#444571']][j]));
    for(let i=0;i<245;i++){
      const x=r()*1520,y=488+r()*130;
      e(c,x,y,1+r()*6,.55+r()*2,a?['#e87121','#fbab33','#fff6a2','#ca3421'][i%4]:z?'#f498673f':'#85575883',null,0,r()-.5);
    }
    halo(c,1010,298,326,244,z?'#e88a7417':a?'#ffdd8359':'#fff7c094');
  }

  // 葉を落としたあと、枝一本ずつに朝の縁取りを残す。
  function orchard(c,j,x,y,s,seed){
    const r=dice(seed),buds=[];
    const ink=['#673342','#664559','#232245'][j],rim=['#fda743','#ecae82','#996088'][j];
    function limb(x,y,h,w,a,n){
      const u=x+sin(a)*h,v=y-cos(a)*h;
      const m=(x+u)*.5+9*r(),k=(y+v)*.5;
      const d=cos(a)*w*.5,f=sin(a)*w*.5;
      poly(c,[[x-d,y-f],[m-.9*d,k-.9*f],[u-.7*d,v-.7*f],[u+.7*d,v+.7*f],[m+.86*d,k+.86*f],[x+d,y+f]],ink);
      e(c,u,v,w*.37,w*.37,ink);
      line(c,[[x+d*.84,y+f*.84],[m+d*.7,k+f*.7],[u+d*.5,v+f*.5]],rim,w*.14);
      if(n<1){buds.push([u,v]);return;}
      const tilt=(r()-.5)*.81;
      limb(u,v,h*(.73+r()*.16),w*.69,a+tilt,n-1);
      limb(u,v,h*(.51+r()*.25),w*.49,a+.41+r()*.78,n-1);
      if(n>1)limb(m,k,h*(.52+r()*.2),w*.44,a-.38-r()*.82,n-2);
    }
    at(c,x,y,s,0,()=>{
      const wind=dice(seed+111);
      const hue=['#cb702e','#997163','#52406a'][j];
      e(c,-13,3,96,13,'#39133046');
      p(c,'M15 -52Q26 -11 52 6Q22 5 9 0Q-28 8-57 4Q-26 -7 -22 -46Z',ink);
      limb(0,0,173,47,-.11,6);
      p(c,'M13 -46Q19 -2 48 5Q22 3 13 -11M-14 -28Q-16 -3 -30 3L-15 0Z',rim);
      for(let i=0;i<19;i++){
        const a=(wind()-.5)*110,h=2+10*wind();
        e(c,a,h,5+7*wind(),2+wind(),mix(hue,rim,wind()),null,0,wind()-.5);
      }
      if(j!==0)return;
      for(let layer=0;layer<3;layer++){
        for(const [u,v] of buds){
          const color=mix(['#74213b','#d1341f','#ff7118'][layer],['#ce3222','#ff8f19','#ffdc46'][layer],r());
          const w=14+16*r();
          for(let i=0;i<7;i++){
            const a=u+(r()-.54)*w*2.6,b=v+(r()-.38)*w*1.8-layer*17;
            e(c,a,b,w*.86*r()+1,w*.37,color,null,0,r()-.5);
            e(c,a+6,b-8,4+r()*6,3,color,null,0,r()*PI);
          }
        }
      }
    });
  }


  const dark='#2f172e',gilt='#ffde94';
  function arch(c,d,width){
    p(c,d,null,dark,width+5);
    p(c,d,null,'#763b37',width);
    p(c,d,null,'#331932',width*.67);
    p(c,d,null,'#ad5e34',width*.51);
    p(c,d,null,'#522331',width*.31);
    p(c,d,null,'#ffca64',width*.07);
  }
  function column(c,x,y,h,w){
    const grain=lg(c,x-w/2,0,x+w/2,0,'#311a30','#ae5b36','#713432','#361932','#cf7737','#512130');
    const metal=lg(c,x-w,0,x+w,0,'#6d352f','#ffd682','#f2963e','#8d3626','#c88444');
    rr(c,x-w/2,y,w,h,2,grain,dark,3);
    fill(c,x-1.8,y,3.6,h,'#efaf5b');
    for(const [dy,s,b] of [[0,1,13],[14,.7,7],[21,.91,6],[h-35,.8,5],[h-29,.7,9],[h-19,1,20]]){
      rr(c,x-w*s,y+dy,w*s*2,b,2,metal,dark,2);
      fill(c,x-w*s+2,y+dy+1,w*s*1.8,1.3,gilt);
    }
    at(c,x,y+32,w/32,0,()=>{
      p(c,'M-18 -4H18L7 9L0 33L-8 9Z',metal,dark,1.9);
      p(c,'M-7 4L0 -3L7 4L0 16Z','#4bb3ba','#833038',1.6);
      p(c,'M-4 3L0 -1L-1 8Z','#fffad0');
    });
  }
  function roundel(c){
    at(c,800,87,1,0,()=>{
      const rim=lg(c,0,-87,0,87,'#fff4c7','#eeb053','#85333e','#ffd780');
      e(c,0,0,82,82,rim,dark,4);
      e(c,0,0,75,75,'#342140','#914132',3);
      e(c,0,0,69,69,'#172555','#ffae44',2.5);
      for(let i=0;i<12;i++)at(c,0,0,1,i*PI/6,()=>{
        p(c,'M0 -67Q32 -46 0 -12Q-32 -46 0 -67Z',lg(c,0,-66,2,-33,'#9ffcff','#257d9b','#372765'),dark,2);
        p(c,'M0 -66Q0 -51 9 -44L0 -34L-8 -44Z',i%2?'#ffcf76':'#ff9e51',dark,1.6);
        star(c,0,-46,5.5,'#fff9c7');
        e(c,0,-73,3,3,'#ffdb78');
      });
      e(c,0,0,34,34,'#4b2538','#f3af58',3.8);
      for(const d of [-1,1])at(c,0,0,[d,1],0,()=>{
        p(c,'M0 -13Q12 -20 24 -14V15Q12 13 0 19Z','#c95037','#3a1e35',2);
        p(c,'M0 -13Q12 -20 22 -15V9Q12 7 0 14Z','#fff2b9','#cc7d34',1.4);
        for(let i=0;i<4;i++)at(c,0,i*4.4,1,0,()=>p(c,'M3 -9Q9 -12 18 -11',null,'#b9723f',1));
      });
    });
  }
  function velvet(c){
    const fabric=lg(c,-30,0,341,92,'#160d2d','#3a244e','#122047','#1c2549','#634463','#21234a','#181332');
    const fold='M-18 -12H381C350 119 310 260 176 381C202 484 258 547 299 709L317 921H-18Z';
    p(c,fold,fabric,dark,5);
    c.save();c.clip(P.path(fold));
    p(c,'M127 401C259 210 233 191 282 -22H341C293 278 246 212 127 401M182 393Q283 251 368 196L358 454L307 675Z',
      lg(c,86,80,266,299,'#eb836357','#251c4966','#f4985342'));
    for(let i=0;i<11;i++){
      const dx=31*i,mid=17+13.7*i,bottom=i*21,g=i%3===1?'#ffd38e43':'#130e2866';
      p(c,`M${dx} -12Q${dx+45} 143 ${mid} ${431-4*i}Q${bottom} 557 ${bottom+39} 936`,null,g,4+10*(i%2));
    }
    for(const [col,w] of [['#b47c40',29],['#f7be61',24],[dark,19],['#ffa456',11],['#ffeb9a',5]])p(c,fold,null,col,w);
    for(let i=0;i<13;i++){
      const y=32+i*26,x=334-145*(y/352)**1.9;
      star(c,x,y,6,'#ffe9a1ae');
    }
    c.restore();
    const braid='M-12 430Q90 391 173 381';
    p(c,braid,null,dark,32);p(c,braid,null,'#c7763e',26);
    for(const n of [-8,0,8])at(c,0,n,1,0,()=>p(c,braid,null,gilt,2.6));
    at(c,171,380,1,0,()=>{
      const gold=lg(c,0,0,36,0,'#8c3d24','#ffba3a','#ffe790','#cb722e','#70302e');
      p(c,'M-4 1Q8 33 5 87M11 5Q30 38 22 73',null,dark,11);
      p(c,'M-4 1Q8 33 5 87M11 5Q30 38 22 73',null,gold,6);
      for(const [x,y] of [[25,62],[5,85]])at(c,x,y,.91,-.12,()=>{
        p(c,'M-7 8L-17 70Q4 81 19 69L8 6Z',gold,dark,2);
        for(let m=-2;m<=2;m++)line(c,[[m*2,17],[m*6,70]],'#f9ad3c',1.8);
        e(c,0,0,9,10,'#ffca53',dark,2);
        rr(c,-11,8,22,6,2,gilt,dark,2);
      });
      e(c,0,0,21,21,gold,dark,3);
      e(c,0,0,14,14,rg(c,-6,-7,0,24,'#fff9d9','#27c6c4','#113261'),dark,2);
    });
  }
  function frame(c,j){
    for(const d of [1,-1])at(c,800,0,[d,1],0,()=>{
      c.translate(-800,0);
      p(c,'M0 -30H794Q394 10 263 199V737H0Z',lg(c,200,0,567,120,'#2a1432','#602836','#b36334'),dark,2);
      arch(c,'M226 666V276Q231 85 625 -14',67);
      arch(c,'M261 336Q281 151 404 97Q528 143 547 271M548 274Q564 125 800 89',20);
      arch(c,'M267 654V266Q288 131 800 -9',27);
      arch(c,'M263 536V272H545',11);
      arch(c,'M269 459H546',9);
      column(c,416,263,407,16);
      column(c,546,220,460,26);
      p(c,'M563 259Q568 223 605 184Q637 146 741 116',null,'#995333',4);
      p(c,'M552 242L592 204L604 229L619 178L644 204L668 152L699 173L743 121',null,'#62333e',4);
      for(const [x,y] of [[604,228],[644,201],[700,171]]){
        e(c,x,y,7,8,'#d28a38',dark,1.8);star(c,x,y,5,gilt);
      }
    });
    roundel(c);
    // 窓台の面取りと木目。葉が窓のむこうにいるようにガラスの反射を分ける。
    const grain=lg(c,0,660,0,763,'#431b2a','#a35430','#f2a650','#602735','#2a142b');
    fill(c,0,665,1600,235,lg(c,0,662,0,882,'#5a2638','#38162b','#211328'));
    rr(c,207,656,1186,91,6,grain,dark,4);
    poly(c,[[278,659],[1322,659],[1405,703],[201,703]],lg(c,194,671,1329,671,'#77283b','#e28a43','#ffc86b','#d3743b','#752b35'),dark,2.5);
    const r=dice(561);
    for(let i=0;i<76;i++)fill(c,245+r()*914,661+r()*40,6+r()*190,1+r(),'#75263447');
    for(let k=0;k<11;k++){
      const x=290+102*k;
      p(c,`M${x-42} 888V792Q${x-42} 773 ${x} 762Q${x+42} 774 ${x+42} 792V888Z`,
        lg(c,x-46,0,x+43,0,'#29142c','#703036','#22142b'),'#8d4336',4);
      star(c,x,806,14,'#daa04d');
    }
    for(const d of [1,-1])at(c,800,0,[d,1],0,()=>{c.translate(-800,0);velvet(c);});
    fill(c,0,0,1600,900,rg(c,789,372,246,898,'#160b2700','#1b103564'));
    if(j)fill(c,0,0,1600,900,lg(c,0,0,0,900,...(j===1?['#bed8ff29','#8897ce16','#26295f4a']:['#0b164864','#17235646','#38142a40'])));
  }
  function undergrowth(c,j){
    const r=dice(2141),tints=[['#a7482a','#b43324','#ffb62c','#ffcf53'],['#927b8f','#b77154','#cec4af','#f8d8a3'],['#282850','#984f6a','#544c83','#b46e68']][j];
    for(let i=0;i<22;i++){
      const x=(i%2?376:1206)+(r()-.55)*393,y=486+169*r(),w=3+22*r();
      for(let n=0;n<18;n++){
        const u=x+w*(r()-.5)*3,h=1+w*r();
        line(c,[[u,y],[u+4*r(),y-h]],tints[n%4]+'7f',.82+r());
      }
    }
    for(let i=0;i<13;i++){
      const x=263+79*i,y=619+24*sin(i*5)+r()*34;
      for(let n=0;n<42;n++){
        const u=x+(r()-.5)*124;
        e(c,u,y+26*r(),r()*9+2,r()*4,tints[n%4]+'96',null,0,r()-.5);
      }
    }
    // 逆光の斑とガラスの照り返しを、飾り縁より奥へ。
    const k=j===0?'#fff7d8':j===1?'#dcfaff':'#bcb6ff';
    for(const [x,w] of [[439,84],[1285,92],[750,38]]){
      ray(c,x,-11,w,.37,k+'1c');ray(c,x+39,-11,11,.37,k+'1b');
    }
    fill(c,174,534,1253,125,lg(c,0,534,0,659,k+'00',k+'2b'));
    if(j===1){
      // 氷になる前。ガラスの縁にごく小さな雫が連なる。
      for(let n=0;n<510;n++){
        const x=274+r()*1047,y=657-123*r()**4;
        const w=.3+2.1*r()**3;
        e(c,x,y,w,w*1.53,'#3954845b');
        e(c,x+.09,y-w*.28,.6*w,.76*w,'#f1fbffca');
      }
    }
  }
  function* build(c,j){
    hillside(c,j);yield;
    for(const [x,y,s,seed] of [[502,554,.64,156],[1222,553,.71,285],[317,646,.99,528],[1279,624,1.01,632]]){
      orchard(c,j,x,y,s,seed);yield;
    }
    if(!j){
      for(const [x,y,s,i] of [[242,88,128,62],[423,90,116,56],[318,176,158,134],[513,145,72,9],
        [1173,99,86,9],[1360,161,179,51],[1295,284,119,55]])spray(c,x,y,s,i);
      halo(c,995,231,468,427,'#ffe38199');
    }
    undergrowth(c,j);
    fill(c,0,605,1600,99,lg(c,0,605,0,670,'#39213a00','#50234867'));
  }
  for(const [j,key,scene] of [[0,'gold','garden'],[1,'cold','mist'],[2,'blue','twilight']]){
    A[key]={key,build:c=>build(c,j)};
    A[scene]=(c,v)=>{
      c.drawImage(v.cache(key,g=>{for(const step of build(g,j)){/* 直接シーク */}}),0,0);
      if(!v.light)c.drawImage(v.cache('sash',g=>frame(g,j)),0,0);
    };
  }
  function panes(c,v,j){
    if(v.light)c.drawImage(v.cache('sash',g=>frame(g,j)),0,0);
  }


  // 寮からは小さな紙の影。朝の光を返す腹と、運んでいるひと色。
  function visitor(c,t){
    const u=ease((t+.32)/4.55),x=445+689*u,y=562+12*sin(5*u)+6*u;
    e(c,x-7,y+13,56,6,'#632d494f');
    at(c,x,y-9,.87,0,()=>{
      for(let j=10;j>=0;j--){
        const a=j/10,w=1-.7*a;
        at(c,35-j*8.2,4*sin(5*t-j*.61),w,.18*cos(5*t-j*.61),()=>{
          for(const d of [-1,1])at(c,0,0,[1,d],0,()=>{
            if(j>=9)p(c,'M0 0L-82 -33L-31 1Z','#8983aa','#5b425d',2);
            if(j%2)p(c,'M5 0Q-8 -28 -23 -28L-12 0Z','#e8dcde','#5b425d',2);
          });
          e(c,0,0,12,13,lg(c,0,-13,0,12,'#fff9ec','#d1d6eb','#8b80a1'),'#59405c',1.7);
          e(c,-3,-6,4,2,'#fff4cd');
        });
      }
      // 紙のひれに、秋のひと色。第一景の葉と同じ輪郭で。
      at(c,4,4*sin(t*5-2),1,0,()=>{
        glow(c,0,-29,39,'#ff2b35',.53);
        maple(c,7,-14,.62,PI-.64+.17*sin(4*t));
        star(c,-10,-36,5,'#ffddd0');
      });
      at(c,42,4*sin(t*5),1,0,()=>{
        p(c,'M2 -6Q10 -33 29 -20M1 -7Q-4 -25 12 -30',null,'#572f4a',1.8);
        p(c,'M-9 -11L-12 -23L-4 -18L-1 -27L3 -17L8 -22L6 -10Z',gilt,'#823e3d',1.6);
        e(c,1,1,17,15,lg(c,0,-8,0,18,'#fff6f2','#a9a6c4'),'#52314e',2);
        e(c,8,-1,2,3,'#40264d');
        p(c,'M6 6Q9 10 15 5',null,'#883c54',1.6);
        e(c,3,4,3,1.7,'#ec8094');
      });
    });
  }
  function sparrows(c,t){
    for(let i=0;i<5;i++){
      const u=max(0,t-.84-i*.103),f=1-Math.exp(-1.6*u);
      const x=652+58*i+min(1,u)*64*u+(i+28)*u;
      const y=501+18*sin(i*1.8)-109*u-131*f+12*f*sin(i+6*u);
      if(u<.48){
        c.save();c.globalAlpha=1-ease(u/.48);
        e(c,x,512+18*sin(i*1.8),15,3,'#70273865');c.restore();
      }
      at(c,x,y,(.91+.19*sin(i*8))*(1-.46*ease(u/2.8)),-.45*f,()=>{
        if(u<.27)p(c,'M-2 0V9L2 10M4 0V9L9 10',null,'#6d2531',1.6);
        const w=sin(u*22)*f;
        at(c,7,-4,f,-.76+w*1.2,()=>{
          p(c,'M0 3Q-14 -6 -28 -8L-23 -4L-25 1Q-8 12 0 3Z','#4c2845');
        });
        p(c,'M-2 0L-29 -7L-26 0L-28 5L-5 4Z','#5b3543');
        e(c,0,0,14,8,'#543345');e(c,10,-5,7,7,'#673940');
        p(c,'M14 -6L24 -3L14 -1M-7 5Q6 3 12 -2Q9 11 -7 5','#ffd480');
        e(c,12,-7,1.5,1.5,'#231930');
        at(c,3,0,1,-.22+.09*f+w*1.23,()=>{
          p(c,'M3 2Q-16 -4 -32 -13L-26 -4L-32 -5Q-13 11 3 3Z','#623546','#482635',1);
          p(c,'M-28 -9Q-6 -5 1 1Q-13 0 -28 -9','#ea9758');
        });
      });
    }
  }
  A.flight=(c,v)=>{
    const t=v.still?2.1:v.t;
    sparrows(c,t);visitor(c,t);
  };
  A.sun=(c,v)=>{
    const t=v.still?2.1:v.t;
    for(let i=0;i<14;i++){
      const u=(t*.21+HV.hash(i*9))%1;
      maple(c,248+HV.hash(162+i)*790+u*240+45*sin(u*7+i),58+600*u,
        .18+.17*HV.hash(i+9),i+t*3,cos(t*4+i),i%3===1);
    }
    panes(c,v,0);
    for(const [x,w] of [[1101,206],[1248,42],[1429,149]])ray(c,x,-80,w,.47,'#ffedac36');
    halo(c,1012,211,589,417,'#fff79b44');
    glow(c,1015,227,291,'#ffc958',.31+.065*cos(t*1.32));
    pollen(c,t*.31,35);
  };

  // 晩秋の朝。二度の白い息が消え、ガラスにだけ曇りと小さな雫が残る。
  function fog(c){
    const r=dice(170);
    const alpha=rg(c,809,478,23,210,'#f9fcffd9','#ebfaff81','#f4fbfe00');
    fill(c,535,243,530,435,alpha);
    for(let i=0;i<310;i++){
      const u=132*Math.sqrt(r()),a=PI*2*r(),x=814+cos(a)*u*1.41,y=469+u*sin(a);
      e(c,x,y,7+r()*23,7+r()*24,'#ffffff0e');
    }
    for(let i=0;i<220;i++){
      const u=r(),a=PI*2*r(),x=816+cos(a)*u*168,y=481+u*131*sin(a),w=.5+r()**6*3;
      e(c,x,y+1,w,w*1.13,'#4974a456');
      e(c,x+.2*w,y-.3*w,w*.69,w*.64,'#ffffffba');
    }
  }
  A.breath=(c,v)=>{
    const t=v.still?2.43:v.t;
    for(const [start,x] of [[.59,784],[1.92,835]]){
      const u=(t-start)/2.24;
      if(u<=0||u>=1)continue;
      const k=ease(u*3.4)*(1-ease((u-.44)*1.8));
      for(let i=0;i<4;i++)halo(c,x+63*sin(i*1.7+u)+u*61,582-u*(163+i*47),
        53+73*u,33+67*u,'#fafeff'+Math.floor(137*k).toString(16).padStart(2,'0'));
    }
    c.save();c.globalAlpha=ease((t-.83)/1.16)*(.72-.24*ease((t-3)/1.3));
    c.drawImage(v.cache('glass',fog,1072,668),0,0);c.restore();
    panes(c,v,1);
    halo(c,921,224,505,392,'#fcf7fb35');
  };
  function crystal(c,x,y,s,a){
    at(c,x,y,s,a,()=>{
      glow(c,0,0,67,'#95ecff',.56);
      for(let i=0;i<6;i++)at(c,0,0,1,i*PI/3,()=>{
        p(c,'M0 0V-32M-9 -29L0 -21L9 -29M-5 -16L0 -12L5 -16',null,'#a6d9f7',4);
        p(c,'M0 0V-32M-9 -29L0 -21L9 -29M-5 -16L0 -12L5 -16',null,'#fffdfc',2.7);
        e(c,0,-34,2,2,'#ffffff');
      });
      star(c,0,0,17,'#fffeef',a);
    });
  }
  A.first=(c,v)=>{
    const t=v.still?2.66:v.t,lit=ease((t-.1)/.88);
    // ひと粒を先に。遠くの粒が続いて、庭の端から輪郭がほどける。
    const u=ease((t-.46)/3.53),x=801+87*cos(6.5*u+.3)-23*u,y=29+578*u;
    for(let i=0;i<228;i++){
      const d=t-1.67-HV.hash(20+i)*1.58;
      if(d<=0)continue;
      const k=1+HV.hash(i*66)**4*4;
      const a=177+1196*HV.hash(i+60)+27*sin(i+d*2.4),b=61+529*HV.hash(i*27+1)+d*(27+k*21);
      c.globalAlpha=ease(d/1.27);
      e(c,a,b,k,k*.91,'#effaffdc');
      if(k>4.3)glow(c,a,b,k*4,'#b2ddff',.25);
    }
    c.globalAlpha=1;
    crystal(c,x,y,.24+u*1.05,2.1*t);
    panes(c,v,2);
    c.save();c.globalAlpha=lit;
    halo(c,314,662,444,481,'#ff8b3e63');
    halo(c,1221,619,211,322,'#ffb14729');
    halo(c,209,757,263,286,'#ffb1473e');
    halo(c,1184,673,580,488,'#ff9d3971');
    glow(c,901,683,324,'#ffb65d',.33);
    c.restore();
    c.save();c.globalAlpha=ease((v.t-3.17)/1.23);
    fill(c,0,0,1600,900,'#fffcf2');c.restore();
  };
  A.chapter=(c,v)=>{
    fill(c,0,0,1600,900,'#fffcf2');
    c.globalAlpha=ease((v.t-.2)/.35);
    c.textAlign='center';c.fillStyle='#372846';
    c.font='bold 36px serif';c.fillText('第二章',800,390);
    c.font='bold 92px serif';c.fillText('名の塔',800,508);
  };
})();
