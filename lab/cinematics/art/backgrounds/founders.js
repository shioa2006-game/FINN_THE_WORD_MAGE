/* 名の塔の主の記憶。最初の冬だけ、雪に長い影が映り、裾に雪がつく。
 * 人物の特定に使える顔・髪・しるしは見せない。現在の影はランプに触れない。 */
((A,H)=>{
  'use strict';
  const F=A.founders={}, {sin,cos,PI,abs,min,max,hypot,atan2,sqrt}=Math;
  const {p,e,poly,rr,at,path,star,line,glow,a,mix,lg,rg}=H.pen,R=H.hash;
  const u=x=>H.clamp(x,0,1),s=x=>u(x)**2*(3-2*u(x)),clock=v=>v.still?0:v.t;
  const box=(c,x,y,w,h,col)=>{c.fillStyle=col;c.fillRect(x,y,w,h);};
  const down=(c,y,z,...colors)=>lg(c,0,y,0,z,...colors);
  const across=(c,x,z,...colors)=>lg(c,x,0,z,0,...colors);
  const clip=(c,d,f)=>{c.save();c.clip(path(d));f();c.restore();};
  const loop=(c,n,f)=>{for(let i=0;i<n;i++)at(c,0,0,1,i*PI*2/n,()=>f(i));};
  const pool=(c,x,y,w,h,col,k)=>at(c,x,y,[1,h/w],0,()=>glow(c,0,0,w,col,k));
  const brass=(c,w)=>across(c,-w,w,'#823822','#ffce6e','#fff4bb','#d68235','#713221','#ffd676');
  const shadow='#271731',edges='#ffd99b',snow='#f8f7ff';

  // 屋根の小さな窓、袖窓の鉛桟と同じ四つ葉を、食堂の逆光にも入れる。
  function rose(c,x,y,z,warm){
    at(c,x,y,z,0,()=>{
      for(const [r,fill,stroke,b] of [[100,'#28172a','#a76243',6],[93,warm?'#e4783c':'#2261a0',edges,2],[78,'#181935','#e6bb84',4]]){
        e(c,0,0,r,r,fill,stroke,b);
      }
      loop(c,28,i=>{
        e(c,0,-86,4,4,i%2?'#ffd67c':'#fdf0d4','#6c4161',1.6);
      });
      loop(c,7,()=>{
        p(c,'M0-20Q-34-43 0-76Q34-43 0-20Z',down(c,-75,-18,...(warm?['#ffe2a5','#f66d39','#9e3e50']:['#80d9ff','#6b74c4','#232067'])),edges,2);
        p(c,'M0-20Q-18-41 0-59Q18-41 0-20Z',warm?'#fff8c3':'#2abcc8',shadow,1.5);
        p(c,'M0-68V-23',null,'#dfaa6b',2);
        star(c,0,-46,9,'#ffedb6');
        at(c,0,0,1,PI/7,()=>e(c,0,-63,6,9,'#f27c59',edges,2));
      });
      e(c,0,0,19,19,'#3b306b',edges,3);star(c,0,0,15,'#fff2b3');
    });
  }
  function fir(c,x,y,h,seed,day){
    const hi=day?'#ffdea1':'#c6e8ff',lo=day?'#503655':'#1b2956';
    at(c,x,y,h/240,0,()=>{
      p(c,'M-7 0L-2-222H2L8 0Z',lo);
      for(let j=7;j>=0;j--){
        const w=16+j*6.6,dy=-231+j*24;
        at(c,2*sin(seed+j),dy,[w/54,1],0,()=>{
          p(c,'M0-16Q-22 23-57 41L-35 40L-43 49L-9 38L-18 49L9 40L22 49L21 40L47 48L41 40L59 42Q15 17 0-16Z',
            down(c,0,48,day?'#c57a69':'#6d90bc',lo,'#151634'));
          p(c,'M0-14L-14 9L-12 10L-32 24L-26 22L-51 37L-25 33L-14 25L-15 30L0 22L11 32L14 27L48 37L26 20L32 21L10 6Z',
            across(c,-45,44,day?'#987593':'#476494',day?'#cc9398':'#95b2dc',hi));
          for(let j=0;j<9;j++){
            const dx=-36+j*9,dy=16+abs(dx)*.51;
            e(c,dx,dy,3+R(j+seed)*6,2.35,hi,null,0,dx*.015);
          }
          p(c,'M0-15Q12 12 24 13L21 11L46 31Q18 24 0-15Z',hi);
        });
      }
    });
  }
  function ridge(c,warm){
    box(c,0,0,1600,900,down(c,0,598,...(warm?
      ['#514184','#c05e77','#ff9966','#ffcc84','#fff0c2']:
      ['#0d1438','#273c71','#697ab2','#a7b9d8','#eff5ff'])));
    for(let i=0;i<105;i++){
      const x=R(i+68)*1580,y=R(i+152)*246;
      e(c,x,y,1+R(i),.94,'#fff3cd9c');
    }
    for(let i=0;i<42;i++){
      const x=R(i+472)*1800,y=R(i+359)*305;
      pool(c,x,y,67+R(i)*379,8+R(i+12)*31,warm?'#ff9b77':'#bdd8ff',.22);
      p(c,'M'+x+' '+y+'q80-9 175-1q-54-1-111 1l7-2Z',warm?'#ffca8d42':'#91aada42');
    }
    if(warm){glow(c,926,255,563,'#ff9650',.74);e(c,926,255,109,109,'#fff9ce');}
    else {
      glow(c,1141,143,264,'#8baaff',.57);
      p(c,'M1162 80A68 68 0 1 0 1205 161A64 64 0 0 1 1162 80','#f0f9ffcf');
    }
    for(let j=0;j<2;j++)for(let i=-1;i<8;i++){
      const x=264*i+80*(j-1)+sin(i*13)*58,y=140+201*R(i+j*58)+144*j;
      at(c,x,y,.74+R(x)*.69,0,()=>{
        const dark=warm?['#935078','#df7886','#fca272']:['#243363','#516598','#9aabd2'];
        p(c,'M-303 244L-130 95L-119 99L-49 44L-39 45L-5 3L4 0L28 27L36 23L92 72L104 68L141 110L352 254L291 361H-292Z',down(c,0,239,...dark));
        p(c,'M3 2L-16 32L-18 57L-40 62L-31 67L-50 74L-110 108L-65 59L-43 48L-36 49L-7 6ZM3 2L50 46L42 40L60 63L74 64L115 114L56 77L52 79L25 41L28 65Z',
            warm?'#ffe8be94':'#c8e6ff88');
        p(c,'M5 13L30 48L18 42L42 99L19 67L25 111L-2 54L-15 80L-6 37Z',warm?'#772f514f':'#29417e80');
      });
    }
    for(let j=0;j<3;j++){
      const ridge=[];
      for(let x=-4;x<=1608;x+=5){
        const y=380+j*43+25*sin(x*.015+j)+16*cos(x*.007+j);
        ridge.push([x,y],[x+1.8,y-(6+5*j)*R(x*56+j)]);
      }
      poly(c,[...ridge,[1600,910],[0,910]],warm?['#9f5471','#763f68','#3f3359'][j]:['#446296','#374379','#283057'][j]);
    }
    box(c,0,236,1600,310,down(c,238,530,'#efcdff00',warm?'#ffc88e8a':'#bee4ff55'));
  }
  function turret(c,x,y,k,col){
    at(c,x,y,k,0,()=>{
      const wall=across(c,-45,42,'#573150','#b9675a','#db885e','#ffe6a3');
      p(c,'M-43 184V-10H43V184Z',wall,shadow,2);
      for(let i=0;i<9;i++){
        const y=i*18;
        p(c,'M-41 '+y+'q43 3 81 0',null,'#391b424a',1);
        for(let j=0;j<4;j++)box(c,(j-2)*17+9*(i%2),y,1,17,'#71344248');
      }
      for(const y of [6,78,161]){
        rr(c,-47,y,94,8,1,wall,shadow,1.5);box(c,-44,y,91,2,'#ffeac1');
      }
      for(const y of [39,114])for(const x of [-27,0,27]){
        at(c,x,y,[x?.78:1,1],0,()=>{
          p(c,'M-8 23V0Q-7-9 0-14Q7-9 8 0V23Z',down(c,-14,22,'#6a2c5b','#ff8b43','#fff38c'),shadow,3);
          p(c,'M0-11V22M-8 5H8',null,'#6c2c45',1.8);
          box(c,-10,23,20,3,'#ffe39f');
        });
      }
      const roof='M-61 0Q-22-39 0-152Q24-35 61 0Q0 9-61 0Z';
      p(c,roof,across(c,-44,47,shadow,col,mix(col,'#ff9360',.46),'#ffd777'),shadow,3);
      clip(c,roof,()=>{
        for(let i=0;i<11;i++){
          const y=-11-12*i;
          p(c,'M-65 '+y+'q65 13 130 0',null,'#441c425a',2);
          for(let j=0;j<9;j++)box(c,(j-4)*12+5*(i%2),y+6,1,11,'#37133365');
        }
      });
      p(c,'M-62 1Q-25-35 0-151Q-12-63-38-16Q-9-8 38-15Q14-68 0-151Q24-40 62 0Q0 8-62 1Z','#ffecdd');
      p(c,'M0-155Q3-65 15 0M-63 4Q0 13 63 4',null,'#ffcf64',3);
      e(c,0,-152,6,6,'#fff5a9','#582638',2);star(c,0,-170,11,'#ffe796');
    });
  }
  function firstWinter(c){
    ridge(c,true);
    for(let i=0;i<23;i++)fir(c,i*77,501+26*sin(i),103+88*R(i+9),i,true);
    for(const [x,y,k,col] of [[811,221,1.10,'#4c3d77'],[667,235,.92,'#304683'],[965,246,.98,'#833552']])turret(c,x,y,k,col);
    box(c,370,333,876,125,down(c,341,453,'#ffce8c','#79385a'));
    p(c,'M325 349L439 266H1165L1279 349Z',down(c,262,350,'#feac75','#7c3559','#412449'),shadow,3);
    p(c,'M329 343L432 262H1167L1237 316L1162 279Q796 283 436 276Z','#fff1dd');
    for(let i=0;i<26;i++)at(c,390+i*33,404,1,0,()=>{
      p(c,'M-11 34V-10Q-11-22 0-31Q11-22 11-10V34Z',down(c,-31,34,'#441844','#fb7a4e','#fff5a1'),shadow,2);
      p(c,'M0-30V34M-11-7H11',null,'#8f3854',2);glow(c,0,15,18,'#ffb142',.3);
    });
    p(c,'M707 460V336L809 247L910 336V460Z',across(c,699,931,'#753551','#ffa670','#8e3454'),shadow,4);
    p(c,'M684 347L809 236L935 347',null,'#673050',15);
    p(c,'M683 340L809 228L936 340',null,'#fff2d2',7);rose(c,809,342,.56,true);
    for(const [x,y,k,col] of [[380,343,.86,'#6d4b83'],[536,299,1.08,'#623d7e'],[1092,301,1.06,'#704477'],[1242,347,.9,'#19648a']])turret(c,x,y,k,col);
    for(const side of [-1,1])for(let j=0;j<8;j++)fir(c,800+side*(477+j*51),489+26*cos(j),118+36*j+R(j)*130,j,true);
    p(c,'M-4 424Q147 458 393 438Q591 413 815 442Q1010 419 1603 444V906H-4Z',down(c,434,916,'#ffd19c','#fff2c1','#f09886','#99527c','#573367'));
    for(let i=0;i<510;i++){
      e(c,1600*R(i),451+449*R(i+682),2+54*R(i+49),R(i+413)*2,i%3?'#fff7dd52':'#54214f22');
    }
    glow(c,930,361,461,'#ff9c38',.8);pool(c,789,452,822,144,'#ffcc62',.42);
    for(const x of [-40,1589])fir(c,x,731,780,700+x,true);
  }
  F.campus=(c,v)=>c.drawImage(v.cache('firstWinter',firstWinter),0,0);
  // 雪野は人影に青をかぶせすぎない。吹雪と道を俯瞰する景で同じ山を使う。
  function night(c){
    ridge(c,false);
    for(let i=0;i<34;i++)fir(c,i*53,531+23*sin(i),100+R(i+529)*114,i,false);
    box(c,0,0,1600,610,down(c,0,560,'#0c17324d','#758dcb6d','#c4cfee80'));
    p(c,'M-4 476Q317 405 692 451Q1057 481 1602 435V908H-4Z',down(c,440,900,'#94aace','#7696bd','#566ea5','#242d67'));
    for(let i=0;i<790;i++){
      const k=R(i+543),x=1700*R(i+59),y=471+439*k;
      e(c,x,y,1+28*(1+k)*R(i+541),.7+R(i),i%3?'#d3f1ff59':'#15296736',null,0,.068*sin(i*.65));
    }
  }
  F.wilderness=(c,v)=>{
    c.drawImage(v.cache('night',g=>{
      night(g);
      for(const [x,y,h] of [[271,504,274],[185,526,387],[48,625,711],[1458,509,317],[1542,572,506]])fir(g,x,y,h,x,false);
      box(g,0,0,1600,900,down(g,0,793,'#0d173e50','#7f97c14d','#6782ae4f','#6889c865'));
    }),0,0);
  };

  // 雪よけの頭巾と長い外套。足先を基準に、腰の落ち込みを膝で吸収する。
  const plum='#25172e';
  function boot(c,x,lift,bend,rim){
    at(c,x,-lift,1,-lift*.031,()=>{
      p(c,'M-8-35L9-34L7-14Q18-10 20-6Q23 0 14 0H-8Q-12-2-10-11Z',plum,rim,1.1);
      p(c,'M-7-4L16-4M-8-16L7-15',null,'#9a5759',1.4);
    });
    const knee=6+x*.48+bend;
    line(c,[[0,-74],[knee,-49],[x,-lift-24]],plum,17);
  }
  function cloak(c,flutter,rim,lit){
    const b=-38-flutter;
    p(c,'M-6-148Q-27-147-33-114Q-34-78 '+b+'-49Q'+(b-8)+'-36 '+(b-18)+'-32Q-28-19 17-24L24-29L39-30Q26-61 25-96Q32-141 12-144Z',
      across(c,b,40,'#693044','#2b1b36','#211830','#392038','#502341'),rim,1.75);
    p(c,'M-18-124Q-12-64-42-30L-29-27Q-15-45-10-68L-14-32L-2-25Q17-51 8-94L24-34L15-27Q33-39 17-113Z','#130f257e');
    p(c,'M-18-122Q-11-75-26-54L-18-61L-28-40Q-3-63-11-113ZM19-101Q15-79 26-51L22-68Z',lit);
    p(c,'M'+(b-4)+'-35Q-18-23 13-29M23-34L34-36',null,lit,1.5);
    p(c,'M-12-145Q-33-139-37-108Q-8-110 8-122Q19-108 32-107L22-137Z',down(c,-142,-107,'#4a2032',plum),rim,1.2);
    p(c,'M-35-113Q-16-112 2-123',null,lit,1.45);
    p(c,'M-31-107Q-7-108 8-120L16-115L12-92L17-101L14-75L18-62L12-65L20-44L8-56Q6-91-2-111Z','#150e235e');
    p(c,'M14-99Q6-55 24-31M-12-96L-18-47M-13-32Q1-28 6-33',null,'#fff3ca21',.87);
  }
  function hood(c,rim,tilt,lit){
    at(c,1,-151,1,tilt,()=>{
      p(c,'M-27-9Q-21-43-4-46Q13-49 22-31Q28-22 26-11Q26 1 18 6L24 9Q1 23-32 9L-39 4Q-30 2-27-9Z',
          lg(c,-20,-32,6,15,'#612b39','#422239','#20172e','#482236'),rim,1.5);
      // 被り口から内側は逆光で落とす。髪と顔の造作は描かない。
      p(c,'M7 6Q1 0 4-17Q7-31 17-32Q23-31 25-22Q28 2 15 5Z','#231327');
      p(c,'M-24-17Q-15-57 13-39Q-2-45-14-30L-7-34L-14-27L-14-30ZM-22-3Q-12 4 3-4Q-9 8-30 4Z',lit);
      p(c,'M-29 5Q-7 14 17 1L23 7Q-4 22-28 11Z','#451a32');
      p(c,'M-23 10Q-7 13 10 8',null,lit,1.2);
      p(c,'M-29 0Q-16-14-18-27Q-21-9-38 4L-28 2Q-24 5-14 5ZM-16-22Q-15-30-5-35L-9-31Q1-34 11-32Q6-32 1-25Q-12-26-16-22Z','#ffc97b24');
      p(c,'M18-32Q10-30 6-22Q0-8 7 3',null,'#ffb15542',.86);
    });
  }
  // 肩と手を固定して、二本の骨をつなぐ。反対側の手と前腕が離れないようにする。
  function arm(c,sx,sy,x,y,rim,bow,mitt=true){
    const d=hypot(x-sx,y-sy)||1,m=min(33,sqrt(max(0,48**2-d*d/4)))*bow;
    const ex=(x+sx)*.5-(y-sy)/d*m,ey=(y+sy)*.5+(x-sx)/d*m;
    const elbow=atan2(ey-sy,ex-sx),fore=atan2(y-ey,x-ex);
    // 袖は二つの筒の輪郭を描かず、内肘にたるみの三角を残して一枚につなぐ。
    const sleeve=(x1,y1,x2,y2,r,edge)=>{
      const l=hypot(x2-x1,y2-y1);
      at(c,x1,y1,1,atan2(y2-y1,x2-x1),()=>{
        const shade=down(c,-12,15,'#532637','#2f182d','#1a1125');
        p(c,'M-1-11C-16-11-19 10-1 12L'+l+' '+r+'Q'+(l+9)+' 0 '+l+' '+(-r)+'Z',
          edge?rim:shade,edge?rim:null,1.1);
        if(!edge){
          p(c,'M-2-10Q4-11 '+(l*.92)+' '+(2-r)+'L'+(l*.42)+'-6L'+(l*.54)+'-8L5-6Z','#ab5c496d');
        }
      });
    };
    const dx=x-7*cos(fore),dy=y-7*sin(fore);
    for(const edge of [true,false]){
      sleeve(sx,sy,ex,ey,11,edge);sleeve(ex,ey,dx,dy,13,edge);
    }
    if(mitt){
      at(c,x,y,1,fore,()=>{
        p(c,'M-11-6L-4-6Q0-14 5-10L6-8Q14-7 13 1Q12 9-1 8L-11 7Z','#32182d',rim,.92);
        p(c,'M0-5Q2-6 6-7',null,'#b55948',1.1);
      });
    }
    at(c,dx,dy,1,fore,()=>{
      p(c,'M-9-12Q-1 1-9 12M-6-12Q0 2-6 12',null,'#8e4544',1);
      p(c,'M0-13Q4 0 0 13',null,'#af654e',1.6);
    });
    at(c,ex,ey,1,(fore+elbow)*.5,()=>p(c,'M-6-8Q-1-5 8-9L4-5L9-6Q-3 3-6-8Z','#a5483859'));
  }
  function shovel(c,x,y,angle){
    at(c,x,y,1,angle,()=>{
      rr(c,-2.8,-34,5.6,123,2,brass(c,3),plum,1.5);
      p(c,'M-2-34L-10-47H10L2-34Z',null,plum,5);
      p(c,'M-2-34L-10-47H10L2-34Z',null,'#e69754',2);
      p(c,'M-18 78Q0 72 18 78L21 109Q3 114-22 109Z',across(c,-22,22,'#a87677','#331d35','#683751','#e6ae84'),plum,2);
      p(c,'M-21 106Q0 110 20 105M0 82V100',null,edges,2);
    });
  }
  function handLight(c,v,x,y,ang){
    at(c,x,y,1,ang,()=>{
      p(c,'M-9 19V7A9 9 0 0 1 9 7V19M-9 20H9L14 26H-14Z',null,plum,3);
      rr(c,-11,26,22,28,4,down(c,23,54,'#ff8e38','#ffefa5','#fffedc'),plum,2.4);
      p(c,'M-14 55H14M-6 26V54M6 26V54',null,plum,2.4);
      if(v.light){glow(c,0,41,79,'#ff822d',.76);glow(c,0,41,27,'#ffcb40',.83);}
      star(c,0,40,8,'#fffef5');
    });
  }
  // 同じ型でも、歩幅・腕の行き先・頭巾の傾き・風の受け方を一人ずつ変える。
  function traveller(c,v,x,y,k,i,dir,o){
    const t=clock(v),ph=o.phase,step=o.step,tip=o.lean,wind=o.wind||0;
    const rim=o.cold?'#ffcd91ac':'#ffeab17b',lit=o.cold?'#ac65658c':'#c26f557d';
    const breathe=sin(t*2.4+i*8)*1.1;
    const width=.92+.051*(i%4),travel=o.distance/k/width;
    at(c,x,y,[k*dir*width,k],0,()=>{
      // 接地側の足を世界座標で止め、踏み出す側だけを一歩分進める。
      const n=travel>47?2:1,turn=o.q*2*n;
      for(const i of [0,1]){
        const forward=(s(turn-i)+(n===2?s(turn-i-2):0))/n;
        const lift=sin(PI*u(turn-i))+sin(PI*u(turn-i-2));
        boot(c,(i?9:-9)+(forward-o.q)*travel,lift*9,lift*7,rim);
      }
      const drop=abs(cos(PI*turn))*2.5+breathe;
      at(c,0,drop,1,tip,()=>{
        const [hx,hy]=o.hand;
        if(o.spade)shovel(c,hx,hy,o.spade-tip-.032*sin(ph));
        if(o.light)handLight(c,v,hx,hy,-tip+.125*step*sin(ph));
        arm(c,16,-128,hx,hy,rim,.75);
        const gust=wind*(1+.24*sin(t*6+i));
        const billow=step*4*cos(ph)+gust*16;
        cloak(c,billow,rim,lit);
        if(i%2){
          p(c,'M-13-128Q-36-97 '+(-38-billow)+'-48L-13-42Q-3-118 9-128Z',
            down(c,-142,-45,'#5a2132','#32192e','#2b1231'),rim,.65);
          p(c,'M'+(-35-billow)+'-52L-17-48M-25-94L-32-64',null,'#d89f693d',1.36);
        }
        if(o.cold||o.frost){
          for(let n=0;n<15;n++){
            const x=-32+23*R(i*33+n);
            e(c,x,-124-11*((x+32)/23)+3*sin(n),.62+R(n)*1.53,.8,'#ffe8cda1');
          }
        }
        if(wind&&dir===-1&&i%2===0){
          p(c,'M-18-149Q-43-154-55-137Q-71-125-94 '+(-130-10*gust)+'L-84 '+(-121-9*gust)+'Q-67-114-48-129Q-30-142-8-138Z',
            down(c,-150,-108,'#d55f43','#661f3c'),rim,1.5);
        }
        at(c,0,-151,[.98+.018*(i%3),.96+.04*(i%4)],0,()=>{
          c.translate(0,151);hood(c,rim,o.nod+.038*sin(t*1.7+i),lit);
        });
        if(o.other)arm(c,-13,-128,o.other[0],o.other[1],rim,o.arc??.32);
      });
    });
  }
  F.seven=(c,v)=>{
    const t=clock(v);
    for(const [i,x,y,z,dir] of [[3,741,553,.8,1],[2,547,549,.92,1],[4,1029,568,.94,-1],[1,347,599,1.03,1],[5,1222,612,1.07,-1],[0,160,660,1.27,1],[6,1429,676,1.31,-1]]){
      const march=s((v.t-.62-.151*(i%4))/4.6),ph=i*5.4+march*8.8,pace=sin(PI*march),xx=x+dir*march*58*z;
      const lift=s((v.t-.85-i*.27)/1.3)*(1-s((v.t-3-i*.29)/1.2));
      const pull=i%3===1?lift:0;
      poly(c,[[xx-24*z,y],[xx+24*z,y],[xx+67*z+(xx-800)*.39,y+262*z],[xx-81*z+(xx-800)*.39,y+262*z]],
           down(c,y,y+265*z,'#6b345b6a','#70356b00'));
      e(c,xx,y,56*z,7*z,'#6c355f73');
      traveller(c,v,xx,y,z,i,dir,{q:march,distance:58*z,lean:.03+.07*sin(i)+pull*.1,nod:-lift*.15,step:pace,phase:ph,
        hand:[43+pull*4,-116-7*lift],spade:-.08-.2*(i%3),
        other:i%3===2?[25+20*pull,-121-31*lift]:i===1?[27,-123-4*lift]:[-13+10*cos(ph),-64-10*lift]});
    }
    glow(c,964,411,384,'#ffb451',.36);
  };
  F.lost=(c,v)=>{
    const t=clock(v);
    for(const [i,x,y,z] of [[5,1440,505,.84],[4,1289,533,.89],[3,1146,551,1.12],[2,758,560,1.05],[1,703,604,1.38],[0,427,676,1.68]]){
      const j=v.t-i*.33,q=s((j+.92)/5.4),step=sin(PI*q),ph=i*2.5+q*7;
      const side=i===2?1:-1,distance=(i===2?24:91)*z;
      const xx=x+side*distance*q,shield=s((j-1.33-i*.21)/.89),reach=s((j-3.63)/1.37);
      const lean=[.14,.23,.04,.12,.23,.11][i]+.04*sin(2.53*t+i)-reach*.085;
      const gloved=[
        [17+25*shield,-81-95*shield+5*sin(t)],[-29-7*sin(2*t),-69+8*sin(ph)],
        [10+38*shield,-110-29*shield],[1+25*shield,-85-31*shield],
        [8+33*shield,-100-65*shield],[-26+11*sin(2*t),-98]
      ];
      for(let n=0;n<4;n++){
        const dx=37*n*z;
        if(dx>distance*q)break;
        e(c,x+side*dx,y+5*(n%2),13*z,3*z,'#37305574');
      }
      pool(c,xx+side*51*z,y-2,84*z,16*z,'#ffb256',.48);
      e(c,xx,y,50*z,6*z,'#35396780');
      traveller(c,v,xx,y,z,i,side,{cold:true,light:true,q,distance,step,phase:ph,lean,
        wind:.65+.11*i,nod:.12-[.34,.08,.49,.13,.26,.41][i]*reach,
        hand:[45+[22,1,8,13,3,14][i]*reach,-95-[31,-6,1,43,15,19][i]*reach+3*sin(ph)],
        other:gloved[i],arc:i%2?.26:.59});
    }
  };

  // 七層の高窓。左右の脇窓、星の鉛桟、七弁の薔薇窓を本編とそろえる。
  function frame(c,warm){
    const wood=down(c,0,694,...(warm?['#321832','#8b3d3c','#492139']:['#141638','#37305c','#13132c']));
    for(const dir of [1,-1])at(c,800,0,[dir,1],0,()=>{
      p(c,'M0-110Q526-68 526 474V620H813V-90Z',wood);
      for(let i=0;i<2;i++){
        const x=633+i*123;
        at(c,x,0,1,0,()=>{
          const slot='M-47 609V217Q-47 99 0 66Q47 99 47 217V609Z';
          p(c,slot,'#17112c',shadow,23);p(c,slot,down(c,30,609,...(warm?['#a33736','#ffb052','#e2675a','#face6e']:['#171736','#2585b7','#5d95cb','#1e315a'])),edges,5);
          clip(c,slot,()=>{
            for(let j=0;j<6;j++)at(c,0,106+j*102,1,0,()=>{
              p(c,'M0-52Q-84 0 0 52Q84 0 0-52Z',warm?j%2?'#ae3e42':'#f78c3e':j%2?'#245692':'#294380','#321f3d',9);
              p(c,'M0-52Q-84 0 0 52Q84 0 0-52Z',null,'#ffd087',2.6);
              p(c,'M0-44L30 0L0 44L-30 0Z',warm?'#fece66':'#368eb2','#e5b897',2);
              star(c,0,0,24,'#fff2b7');e(c,0,0,5,5,'#fff');
            });
          });
        });
      }
      for(let i=0;i<3;i++){
        const w=517+i*24,d='M'+w+' 605V467Q'+w+' 40 0 '+(-14-39*i);
        p(c,d,null,shadow,32);p(c,d,null,wood,24);p(c,d,null,i===1?'#d38b5c':'#976245',5);
      }
      const shaft=across(c,486,589,shadow,'#b88a70','#ffe2ad','#794662','#271c3a','#674461');
      box(c,489,405,104,206,shaft);
      for(const y of [394,405,425,570,580,596])rr(c,477,y,127,13,4,shaft,shadow,1.8);
      for(let j=0;j<6;j++){
        e(c,504+j*14,504,4,66,'#2c163565','#f4be866e',1);
      }
      for(const [x,i] of [[292,0],[114,1]]){
        const d='M'+x+' 617C'+(x-2)+' 381 '+x+' '+(167+40*i)+' 0 77';
        p(c,d,null,shadow,13);p(c,d,null,'#efad6f',3.4);
      }
      for(let i=0;i<12;i++){
        const l=i*.113;
        e(c,542*cos(l),420-492*sin(l),7.4,7.4,'#ffab63',shadow,2);
        e(c,542*cos(l)-2,417-492*sin(l),3,2,'#fff7d3');
      }
    });
    rose(c,800,57,1.04,warm);
    for(const y of [601,620,643]){
      box(c,0,y,1600,23,down(c,y,y+23,edges,'#956553','#452139','#110f28'));
    }
  }
  function dusk(c,warm){
    ridge(c,false);
    for(let i=0;i<2;i++){
      const hills=[];
      for(let x=0;x<1610;x+=8)hills.push([x,440+66*i+22*sin(x*.012+i)+16*cos(x*.017+i)]);
      poly(c,[...hills,[1609,655],[0,655]],down(c,414+77*i,620,'#95afdc','#3c5195','#182558'),snow,2);
    }
    if(warm){
      box(c,0,0,1600,614,down(c,0,627,'#6742846e','#f58a6288','#f8af878c','#fff1bc'));
      glow(c,932,350,615,'#ff843a',.39);
    }
    frame(c,warm);
    box(c,0,666,1600,256,down(c,638,900,...(warm?['#73374a','#c25f39','#4a1f34']:['#455781','#2e2955','#0e102b'])));
    for(let x=-5;x<=5;x++){
      const b=x*168+800;
      poly(c,[[b,667],[b+59,667],[b+x*151+151,904],[b+x*151-53,904]],down(c,675,901,warm?'#ffb95e98':'#95dcff4e','#e5d5ff00'));
      line(c,[[b,668],[b+x*151-45,904]],shadow,2);
    }
    for(const y of [710,782,872])box(c,0,y,1600,2,'#1b0e2d71');
    pool(c,800,665,676,104,warm?'#ffa152':'#8bcaff',.45);
  }
  // 石の台・真鍮の脚・丸いほやを一つの軸に通す。帰り道のランプには取っ手を足さない。
  function plinth(c,x,y,z){
    at(c,x,y,z,0,()=>{
      const stone=across(c,-43,42,'#3c2d49','#956773','#bf9c8d','#94685e','#62405a','#251a3b');
      p(c,'M-30 10L-34 56H34L30 10Z',stone,shadow,1.2);
      for(const [w,y,h] of [[49,55,11],[37,49,6],[33,11,6],[41,1,11]])rr(c,-w,y,w*2,h,1,stone,shadow,1);
      rr(c,-42,-.4,84,5,1,down(c,-1,5,'#ffe5a6','#fbab5f','#683339'),shadow,1);
      e(c,0,0,41,2.2,'#ffda89');
      p(c,'M-13 47V30Q-11 19 0 19Q11 19 13 30V47Z','#43304c',edges,.9);
      star(c,0,33,9,'#ffcf7e');e(c,0,33,2,2,'#ffffcd');
      for(let i=0;i<8;i++){
        p(c,'M'+(i-4)*10+' 6l5 4 5-4',null,edges,.6);
      }
      p(c,'M-30 12H30L31 26L-29 18Z','#24133655');
    });
  }
  function guide(c,v,x,y,z,strength=1){
    const t=clock(v),trem=.96+.06*sin(t*4)+.025*cos(t*8);
    at(c,x,y,z,0,()=>{
      const gold=brass(c,18),ink='#4a1f28';
      if(v.light)glow(c,0,-50,141,'#ff932b',.47*strength);
      p(c,'M-19-1Q-18-8-7-16H7Q18-8 19-1Z',gold,ink,1.2);
      rr(c,-20,-3,40,3.9,1.2,gold,ink,.74);
      rr(c,-8,-20,16,7,1.8,brass(c,9),ink,.75);
      p(c,'M-16-16Q-19-23-10-31H10Q19-23 16-16Z',gold,ink,1);
      rr(c,-17,-18,34,2.8,1,gold,ink,.65);
      const bowl='M-11-30C-27-41-26-56-19-65Q-9-78-9-84H9Q9-78 19-65C26-56 27-41 11-30Z';
      p(c,bowl,across(c,-24,24,'#ffc566','#fd783247','#fff8a8df','#fdb2438c','#be471e'),ink,1.5);
      p(c,'M-11-31C-25-40-25-57-18-65Q-12-71-11-80M10-80C12-70 26-64 21-47Q20-39 11-33',null,'#ffedab',1.2);
      p(c,'M-20-50Q-21-64-11-68L-13-60Q-16-58-17-50ZM16-42Q20-48 18-55L15-46Z','#fffce0ce');
      p(c,'M-10-80Q-1-62 21-56Q15-71 9-79Z','#fffde041');
      rr(c,-14,-33,28,3,1,brass(c,14),ink,.7);
      for(let i=-2;i<3;i++){star(c,i*5.7,-22,2.4,ink);}
      p(c,'M-13-83C-11-92-6-94-5-98H5C6-94 11-92 13-83Z',brass(c,14),ink,1);
      rr(c,-14,-86,28,4,1,gold,ink,.8);
      e(c,0,-102,4.8,4.8,null,ink,3.6);e(c,0,-102,4.8,4.8,null,'#f5b151',2);
      // 灯心の字は読めない。火花を外へ飛ばさず丸いガラスごしの光だけが揺らぐ。
      p(c,'M-1-31L-2-38',null,ink,1.8);
      at(c,0,-37,[1,trem],sin(t*3.4)*.084,()=>{
        p(c,'M0 1Q-10 0-8-10Q-6-18-1-20Q2-27 0-31C11-21 17 0 0 1Z',down(c,-30,3,'#ffad30','#ffea6e','#fffbe5'));
        p(c,'M-2 0Q-9-7 2-21Q12-6 2 0Z','#ffffed');
      });
      if(v.light){
        glow(c,0,-49,69,'#ffae38',.55*trem*strength);
        glow(c,0,-48,28,'#ffcd61',.46*trem*strength);
        for(let i=0;i<3;i++)at(c,0,-49,1,i*1.58,()=>{
          p(c,'M-6 '+(4*sin(i+t))+'q4-6 13-3',null,'#ffffed',.87);
        });
        star(c,-14,-85,3.5*trem,'#ffe9ac');
      }
    });
  }
  function windowScene(c,v,warm){
    c.drawImage(v.cache('dusk',g=>dusk(g,warm)),0,0);
    clip(c,'M320 600V465Q315 18 800 18Q1285 18 1280 465V600Z',()=>flakes(c,v,warm?.64:.34,1));
    plinth(c,800,566,2.91);
  }
  F.then=(c,v)=>windowScene(c,v,true);
  F.now=(c,v)=>windowScene(c,v,false);
  // 現在は灯の左に余白を残し、手を伸ばした先は何もつかめない。
  F.watch=(c,v)=>{
    const t=clock(v),w=sin(t*1.9)*4,h=sin(t*1.06)*3;
    guide(c,v,800,565,2.91);
    at(c,1162,876,.725,0,()=>{
      c.translate(0,-1000);
      const d='M-96 124Q-109 47-38 27Q-24 8 13 4L4 19Q106 22 96 132Q94 171 114 193L94 182Q89 211 132 245L113 241Q155 280 132 307L167 433L219 587L171 615Q167 641 154 633L142 640L125 615Q132 742 208 844Q235 900 281 893Q264 929 194 946L211 966L128 981L60 967L46 986Q-7 1019-73 992L-125 963Q-158 985-236 942L-215 943Q-271 934-292 904Q-201 920-153 739L-111 564Q-162 583-247 '+(494+w)+'L-228 '+(474+w)+'L-264 '+(441+w)+'Q-268 '+(430+w)+'-258 '+(433+w)+'L-243 '+(441+w)+'L-271 '+(408+w)+'Q-273 '+(398+w)+'-264 '+(399+w)+'L-241 '+(416+w)+'L-252 '+(397+w)+'Q-252 '+(387+w)+'-243 '+(392+w)+'L-216 '+(424+w)+'L-217 '+(410+w)+'Q-210 '+(401+w)+'-206 '+(414+w)+'L-195 '+(446+w)+'L-179 433L-146 454L-120 349Q-182 373-211 355Q-172 347-164 288Q-221 340-269 '+(306+h)+'Q-220 311-181 245C-137 198-85 191-96 124Z';
      p(c,d,null,'#ffa03055',11);
      p(c,d,lg(c,-173,37,120,954,'#14132b','#0b0d24','#1a1731','#242043','#100f20'),
        down(c,0,1000,'#fff2bf','#bc6a44','#ffd888','#fee5b5','#a85942','#ffde76'),4.1);
      p(c,'M-103 337Q-109 413-159 515L-90 505L-15 369ZM-97 546Q-113 825-188 913L-144 895L-168 939Q-57 889-39 648ZM40 590L83 932L110 886L174 939Q108 838 69 576Z','#07081971');
    });
  };
  F.offer=(c,v)=>{
    const t=clock(v),arrive=s((v.t-.38)/2.73),lower=s((v.t-2.39)/1.52),letGo=s((v.t-3.91)/1.31),rest=s((v.t-5.15)/1.34);
    const x=800+(1-arrive)*166,y=565-(1-lower)*84+sin(t*3.8)*(1-lower)*5,z=2.91;
    const cx=1205+(1-arrive)*127+29*rest,cy=897+(1-arrive)*16;
    const k=4.19;
    at(c,cx,cy,[-k,k],0,()=>{
      const px=(cx-x)/k,py=(y-cy)/k;
      // 遠い袖の指で裾を支えて、台に載る少し前から台の横へ避ける。
      const drawBack=s((v.t-3.05)/1.08);
      const hx=H.lerp(px-12,9,drawBack),hy=H.lerp(py-3,-83,drawBack);
      arm(c,21,-125,hx,hy,edges,.75);
      at(c,0,0,1,.021+.05*lower-.037*rest,()=>{
        cloak(c,3,'#ffd59596','#c875557e');
        hood(c,'#ffde86a3',.16+.12*lower-.42*rest+.012*sin(2*t),'#ffa86676');
      });
    });
    guide(c,v,x,y,z,1+.29*s((v.t-3.18)/1.8));
    // 上の指は環と同じ座標から放す。遠ざかってもほやの中心は一切動かさない。
    at(c,cx,cy,[-k,k],0,()=>{
      const px=(cx-x)/k,py=(y-cy-102*z)/k;
      const hx=H.lerp(px,35,letGo)-8*rest,hy=H.lerp(py,-114,letGo)-4*sin(PI*letGo)+6*rest;
      arm(c,4,-119,hx,hy,'#ffcf8491',.81,false);
      at(c,hx,hy,1,-.25+letGo*.024,()=>{
        p(c,'M-10-6Q-6-6-3-8Q-2-11 2-11L8-8Q12-7 11-3Q12 0 9 1L7 5Q3 10-4 7L-10 7Z',down(c,-13,8,'#86383b',plum),'#ffd58cbb',.74);
        p(c,'M-4-3Q0-5 6-4Q10-2 8 0L6 4Q3 6 1 2L-2 3',null,'#f8b36a9c',.61);
      });
    });
    if(v.light)glow(c,x,y-129,498,'#ff9238',.33);
  };


  // 第四景。⑤の見下ろす道へ戻す。雪を踏む一歩が光の高さにも映る。
  F.bend=(c,v)=>{
    c.drawImage(v.cache('bend',g=>{
      night(g);
      p(g,'M1600 421Q1180 373 809 430Q485 498 0 422V900H1600Z',down(g,388,913,'#607eae','#9db7dd','#5777a8','#283664'));
      const lane='M1660 445C1290 445 704 445 922 524C1050 605 436 614 112 935';
      p(g,lane,null,'#b3d7ff24',88);
      for(let j=0;j<437;j++){
        const x=1600*R(j*7),y=480+392*R(j+72);
        e(g,x,y,1+R(j+30)*33,1.04,j%3?'#d8f3ff1f':'#22386824');
      }
      for(const i of [0,1,2,3,4,5])fir(g,41+i*126,520+27*sin(i),418-44*i,651+i,false);
      fir(g,1492,684,612,21,false);
      box(g,0,0,1600,900,down(g,0,867,'#0c193b7a','#1a327575','#12203f40'));
      // 窓の右に視線が抜けるように、手前の縦桟だけを残す。
      for(const [width,col] of [[32,shadow],[19,'#875645'],[3,edges]])
        p(g,'M90 817Q48 287 444-27',null,col,width);
      p(g,'M0 763L1630 854V913H-4Z',down(g,749,888,'#cf8559','#532138','#271532'),shadow,8);
      p(g,'M0 803L1630 894',null,edges,6);
      plinth(g,287,699,1.82);
    }),0,0);
    guide(c,v,287,697,1.82);
  };
  F.six=(c,v)=>{
    const t=clock(v);
    for(let i=5;i>=0;i--){
      const after=v.t-2.25-i*.426;
      // 同じ折れを順に通る。等間隔に切り替えると先頭二灯が一つに重なるので、手前は弧に沿って開く。
      const before=max(0,-after),b=s(after/.57),q=u((after-.34)/3.2);
      const x=854+before*206+75*b-464*q**1.12;
      const y=445-min(26,before*5.78)+81*b+71*q+26*q*q;
      const k=(.72+.36*b+.29*q)*(.99+.05*cos(8*t+i)),height=y+2*sin(9*t+i);
      c.save();c.globalAlpha*=1-s((x-1280)/94);
      if(v.light){
        pool(c,x,y+23*k,68*k,11*k,'#ffb340',.58);
        glow(c,x,height,52*k,'#ff7928',.7);
        glow(c,x,height,23*k,'#ffd244',.98);
      }
      e(c,x,height,6.8*k,7.3*k,'#fffdbd');
      star(c,x,height,16*k,'#fffde7',.12);c.restore();
    }
  };
  // 食堂の回廊の暖かな逆光。足元の濡れた石畳に光を落とし、七人全員をここで見届ける。
  F.hall=(c,v)=>{
    c.drawImage(v.cache('hall',g=>{
      box(g,0,0,1600,900,down(g,0,900,'#411939','#944437','#ffd265','#fff5bb','#873041'));
      for(let i=0;i<3;i++){
        const x=249+i*552;
        at(g,x,0,[i===1?1:.77,1],0,()=>{
          const d='M-262 677V335Q-253 108 0 23Q253 108 262 335V677Z';
          for(const [w,color] of [[118,'#501e31'],[98,'#a24932'],[84,'#75312f'],[45,'#bd6532'],[21,'#ffbe69'],[13,'#852d20']])p(g,d,null,color,w);
          p(g,d,down(g,50,682,'#ff8c44','#ffdf88','#fffde6','#fff6a3'));
          clip(g,d,()=>{
            for(let j=-2;j<=2;j++){
              const x=j*112;
              p(g,'M'+x+' 652V338q4-97 56-121q56 26 56 121V652',null,'#bc641eb0',12);
              p(g,'M'+x+' 652V338q4-97 56-121q56 26 56 121V652',null,'#f5ad4764',4);
              box(g,x,424,110,5,'#c76d2c98');
            }
            for(let j=0;j<5;j++)rose(g,(j-2)*120,166+abs(j-2)*55,j===2?1.07:.57,true);
          });
          for(const side of [-1,1])at(g,side*266,343,1,0,()=>{
            const col=across(g,-46,46,'#331535','#a44428','#e79141','#692329','#471a28','#e57132');
            box(g,-36,-24,72,369,col);
            for(const y of [-16,7,31,266,289,306])rr(g,-54,y,108,21,2,col,'#703624',2);
          });
        });
      }
      box(g,0,614,1600,296,down(g,614,881,'#ff9949','#ffcf78','#c75b40','#71293c','#310e2c'));
      for(let j=-10;j<=10;j++)line(g,[[800+j*117,615],[800+j*255,907]],'#52203b88',2);
      for(const y of [644,686,759,848])box(g,0,y,1600,4,'#77223d65');
      for(let j=0;j<289;j++){
        const x=R(j+734)*1600,y=615+R(j+774)*285;
        e(g,x,y,3+R(j+581)*97,1+R(j+39)*5,j%2?'#fff7a93b':'#60233521');
      }
      for(const x of [274,813,1320])glow(g,x,414,461,'#ff9e39',.86);
    }),0,0);
  };
  F.together=(c,v)=>{
    const t=clock(v);
    // 迎えに出る手、歩みをゆるめて応える手、奥で肩を寄せ合う仲間。
    for(const [i,x,y,z,dir] of [[5,1098,643,1.83,1],[1,375,642,1.88,1],[2,544,628,1.7,-1],
      [6,1318,682,2.05,-1],[0,204,711,2.13,1],[3,907,741,2.36,-1],[4,701,751,2.15,1]]){
      const pair=i===3||i===4,q=s((v.t-.11*abs(i-3))/(pair?2.44:2.94)),pose=s((v.t-.16*i)/1.5),wave=sin(PI*s((v.t-.12*i)/3.46));
      const xx=x-dir*(1-q)*(pair?89:57),ph=i*1.8+q*6;
      const relax=sin(1.7*t+.5*i),greet=s((v.t-.24*i-.59)/1.14);
      const far=[
        [44+6*wave,-94-43*pose-9*relax],[36,-105-17*wave],[31,-100+4*relax],
        [32,-99-13*pose-17*wave],[32,-117-12*pose-18*wave],[46,-99-7*pose],[43,-100-6*pose]
      ];
      const near=[
        [-18+8*pose,-72-4*relax],[24,-81-14*wave],[12+5*wave,-94+6*relax],
        [26+13*pose,-84-16*pose-9*wave],[30+8*pose,-92-12*pose-10*wave],
        [-24,-62+8*wave],[11+27*greet,-89-66*greet-10*relax]
      ];
      const lean=pair?.076+.022*relax+.009*wave:[.045,.02,.133,0,0,.091,.034][i]+.042*wave;
      pool(c,xx,y,148,28,'#ffa663',.46);
      e(c,xx,y,55*z,7*z,'#45183199');
      poly(c,[[xx-35*z,y],[xx+35*z,y],[xx+73*z+(xx-812)*.27,909],[xx-85*z+(xx-812)*.27,909]],
        down(c,y,908,'#49203866','#2b11315a'));
      traveller(c,v,xx,y,z,i,dir,{q,distance:pair?89:57,phase:ph,step:sin(PI*q),lean,nod:.065+.08*sin(i+2*t)-.32*wave,
        hand:far[i],other:near[i],arc:pair?.66:.45,frost:i!==4});
    }
  };
  function flakes(c,v,opacity,gust){
    const t=clock(v);
    for(let j=0;j<3;j++){
      const z=1+j*.77;
      c.beginPath();
      for(let i=0;i<(gust>1?295:129)-31*j;i++){
        const n=i+j*372,x=(R(n+33)*1870+t*z*(54+85*R(n))*gust)%1870-110+14*sin(2.46*t+i);
        const y=(R(n+265)*1050+t*z*(39+53*R(n+9)))%1050-66+8*cos(i*64+t);
        c.moveTo(x,y);c.lineTo(x+z*(.23+R(n+5))*(gust>1?gust*2.7:1),y+z*1.71);
      }
      c.lineCap='round';c.lineWidth=z*1.2;c.strokeStyle=a(snow,(.44+j*.14)*opacity);c.stroke();
    }
  }
  function veil(c,v,k){
    const t=clock(v);
    for(let i=0;i<6;i++){
      const x=((t*1101+i*845)%3610)-951,y=113+i*118+76*sin(i*22+t*1.8);
      at(c,x,y,[1,.061+R(i)*.022],.105,()=>glow(c,0,0,1394,'#99c9ff',.31*k));
    }
    for(let i=0;i<16;i++){
      const x=(R(i+21)*2000+t*1134)%2000-100,y=(962*R(i+92)+t*80)%962-24;
      glow(c,x,y,16+38*R(i),'#d1eeff',.44*k);
    }
  }
  function border(c){
    box(c,0,0,1600,900,rg(c,800,419,412,948,'#0b092600','#10082920','#0c05256c'));
  }
  F.squall=(c,v)=>{flakes(c,v,.77,2.76);veil(c,v,.7);border(c);};
  F.whiteout=(c,v)=>{
    flakes(c,v,.94,3.23);veil(c,v,1.27);
    // 足元を先に隠す地吹雪。六つの灯りは吹き上がる層より上に残す。
    const t=clock(v);
    for(let j=0;j<72;j++){
      const x=(R(j+29)*2090+t*(500+610*R(j)))%2090-172,y=605+sin(j*1.3+t*1.1)*87+R(j+416)*179;
      at(c,x,y,[1,.082],-.148+.13*sin(j+t),()=>glow(c,0,0,117+200*R(j),'#afd8ff',.168));
    }
    const k=s((v.t-4.82)/1.66);
    box(c,0,0,1600,900,down(c,30,887,'#e2f8ff00',a('#e7faff',k*.47),'#bdd9ff0d'));border(c);
  };
  function dust(c,v,bright){
    const t=clock(v);
    for(let i=0;i<94;i++){
      const x=1620*R(i+9)-13+22*cos(t+i),y=(936*R(i+826)+t*(11+21*R(i)))%936-18;
      const k=1+R(i+712)**4*6;
      glow(c,x,y,3.77*k,'#ffb847',bright*.48);
      e(c,x,y,.61*k,.82*k,'#ffebb198');
    }
  }
  F.sunDust=(c,v)=>{
    flakes(c,v,.76,.37);dust(c,v,.89);border(c);
  };
  F.gilt=(c,v)=>{
    dust(c,v,1);glow(c,784,532,528,'#ff7429',.33);border(c);
  };
  F.ember=(c,v)=>{dust(c,v,.3);border(c);};
})(CineArt,HV);
