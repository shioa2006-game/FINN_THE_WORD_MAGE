/* 名の塔。床・窓・棚板までが建築。席、鐘、家、鏡、灯りは別の配置対象。 */
((N,P)=>{
  'use strict';
  const {at,p,e,poly,star,line,mix,glow,lg,rg}=P;
  const {tau,gilt,white,ink}=N,{cos,sin,PI}=Math;
  function tower(c,id,state) {
    const {rand,fill,vert,horiz,gem,path,clip,arch,mirror,molding,rosette,beam,pillar,sconce,field,inlay,sky,pine,finish}=N.brush(c,3709);
    const lit=state==='lit', warm=id==='tw6'||lit;
    function shaft(x,dir,col) {
      c.save();c.globalCompositeOperation='lighter';
      for(let j=0;j<12;j++){
        const a=x+rand()*163,b=rand()*38+10;
        poly(c,[[a,-10],[a+b,-10],[a+b*3+dir,655],[a+dir,655]],vert(0,650,col+'20',col+'10',col+'00'));
      }
      c.restore();
    }
    function wall(){
      fill(0,0,1600,496,vert(0,474,'#17132d','#4d4166','#2d324d','#170d27'));
      for(let j=0;j<=12;j++)for(let x=-165+74*(j%2);x<1600;x+=147){
        fill(x,j*39,145,37,rand()<.44?'#ffca8115':'#130d2228');
        fill(x,j*39,145,1,'#e2a39a26');
        for(let i=0;i<6;i++)fill(x+119*rand(),j*39+rand()*37,8+rand()*16,1.2,'#180d2925');
      }
    }
    function railing(x,y,w,h,n) {
      fill(x,y,w,h,'#3927428c');
      for(let i=0;i<n;i++){
        const a=x+i*w/n,b=w/n;
        poly(c,[[a,y+h*.5],[a+b/2,y],[a+b,y+h*.5],[a+b/2,y+h]],'#214361',gilt,1.4);
        gem(a+b/2,y+h*.5,4);
      }
      beam(x-2,y-9,w+4,10);beam(x-2,y+h,w+4,17);
    }
    function shelves(bottles) {
      wall();field(454);inlay(805,633,626,.235);
      const wood=bottles?'#15505c':'#5c3046';
      // 上二段は封印された引出し。下段の棚板には配置用の空間を残す。
      for(let j=0;j<10;j++){
        const x=j*160,off=(j-4.5)**2*2;
        const top=126+off-10*j;
        const d=arch(x+80,top+51,73,265);
        fill(x,0,160,457,horiz(x,160,'#201634',wood,'#201634'));
        for(let row=0;row<7;row++){
          const y=top-23-row*33;
          for(let i=0;i<4;i++){
            const a=x+7+37*i;
            fill(a,y,34,30,vert(y,30,mix(wood,'#f1bb7c',rand()*.28),'#2b1f38'));
            fill(a,y,34,1.4,'#f3b577');fill(a+9,y+8,15,6,rand()<.45?'#dba86e':'#a46d4c');
            e(c,a+17,y+20,5,2.7,'#1f1430',gilt,1);
          }
        }
        path(d,vert(top,280,'#08152a','#242a45',wood),'#29192a',11);
        path(d,null,'#ce8e5a',2);
        for(let i=0;i<5;i++)fill(x+15+i*31,top+121,1.5,143,'#1b113944');
        at(c,x+80,top+89,1,0,()=>{star(c,0,0,16,gilt);e(c,0,0,22,22,null,'#e7a45e',1);});
        beam(x,412,160,21);
        if(j%2===0)pillar(x,0,38,453,true);
      }
      // 側壁から中央に巻き込む欄干。
      const balcony=(upper)=>{
        for(let j=-3;j<26;j++){
          const x=80*j, y=upper?87-89*sin((x-190)*.0024):114+110*cos((x+230)*.0025);
          const k=upper?-89*.0024*cos((x-190)*.0024):-110*.0025*sin((x+230)*.0025);
          c.save();c.translate(x,y);c.transform(1,k,0,1,0,0);railing(0,0,81,25,2);c.restore();
        }
      };
      balcony(true);balcony(false);
      function bracket(x,y,w){
        for(const u of [x-w+23,x+w-23]){
          path(`M${u-14} ${y+12}q10 24 14 33q12-31 16-33Z`,'#613038',gilt,2);
          gem(u,y+22,4);
        }
        beam(x-w,y,2*w,16);gem(x,y+9,4);
      }
      // 厚い基壇を付けて、下段が床の手前に浮かないようにする。
      const left=bottles?442:398;
      fill(left,420,1401-left,115,vert(420,117,wood,'#341f38','#141328'));
      for(let x=left+7;x<1330;x+=62){
        fill(x,427,58,42,horiz(x,57,wood,'#341a33',wood));
        fill(x+29,427,1.4,42,'#ffc48f74');
      }
      beam(left,416,1401-left,10);beam(left-9,521,1420-left,20);
      if(bottles){
        for(const [x,w] of [[575,119],[800,93],[1014,121],[1268,124]])bracket(x,474,w);
      }else{
        for(const x of [330,500,680,880,1080,1270])bracket(x,234,82);
        for(const x of [470,600,730,850,970,1090,1210,1330])bracket(x,472,59);
      }
      mirror(()=>{pillar(62,-55,96,594,true);sconce(138,191,1.17,bottles);sconce(210,291,.72,bottles);});
      rosette(800,81,62,7,bottles?'#49c8cb':'#b8574d');
      shaft(bottles?1005:280,bottles?-390:390,bottles?'#81f7ff':'#ffda88');
      glow(c,bottles?971:607,333,356,bottles?'#59cfff':'#ffb648',.18);
    }
    // 朝焼けの踊り場。窓の下まで続く畝と、逆光で透ける手前の穂。
    function sunriseField(x){
      at(c,x,211,1,0,()=>{
        path('M-123 1Q-47-21 121-2V195H-123Z',vert(-6,167,'#fff7b5','#e7a844','#b66434','#76403e'));
        path('M-123 1Q-47-21 121-2',null,'#fffad1',2);
        for(let i=-5;i<=5;i++){
          const a=38+i*9.7,b=42+i*63;
          path(`M${a} -5Q${a} 35 ${b-14} 188L${b+5} 188Q${a+6} 48 ${a+1} -5Z`,vert(0,115,'#ffed9333','#a54b336e','#65323d9a'));
          path(`M${a+2} -3Q${a+11} 43 ${b+7} 188`,null,'#ffe19594',1.2);
        }
        for(let i=0;i<390;i++){
          const u=rand(),px=rand()*250-125,py=u*u*120;
          e(c,px,py,1.5+u*3,.7+u*.9,i%3?'#ffdd70ab':'#fffbcfa8',null,0,-.47);
        }
        for(let j=0;j<3;j++)for(let i=-125;i<=125;i+=5+j*4){
          const scale=.3+j*.39+rand()*.23,y=59+j*46+rand()*19;
          at(c,i,y,scale,-.35+rand()*.51,()=>{
            path('M0 0Q-6-47 0-78M-3-20Q12-61 22-62Q8-43-3-20',null,'#8e4826',2.5);
            path('M-1 0Q-7-47-1-78M-5-28L0-29',null,'#ffda62',1.6);
            path('M-2-20L-16-56Q-4-49-2-20','#e28c25','#ffde76',1);
            for(let h=0;h<4;h++)for(const s of [-1,1]){
              const v=-49-8*h+s*1.4;
              e(c,s*3,v,3.4,6.4,'#ffca45','#a84f25',1,-s*.47);
              line(c,[[s*1,v+4],[s*5,v-4],[s*8,v-14]],'#fff3a3',1.4);
            }
            e(c,0,-78,2.9,7,'#fff6b4');
          });
        }
        glow(c,29,-8,114,'#fff7b5',.45);
      });
    }
    // 四層の床には畝をかたどった寄木を残す。
    function wheat(x,y,sx,sy){
      at(c,x,y,[sx,sy],0,()=>{
        for(const [u,v,w,h,r] of [[-22,-19,125,35,.15],[21,18,132,37,-.12]]){
          at(c,u,v,1,r,()=>{
            const shape='M-61-18L71-15 55 16-68 14Z';
            path(shape,horiz(-65,w,'#bf6f1d','#ffe970','#d28324'),'#ffde81',2.7);
            clip(shape,()=>{for(let i=-60;i<97;i+=7)line(c,[[i,-18],[i-17,h/2]],'#794014a0',2);});
          });
        }
      });
    }
    function stair(landing){
      wall();field(478);inlay(813,640,570,.23);
      c.save();
      if(landing){c.translate(-478,9);c.scale(1.45,1.45);}
      for(let i=0;i<6;i++){
        const x=118+i*271;
        const d=arch(x,-79+38*Math.abs(i-2.5),114,440);
        path(d,vert(0,383,'#0c1943','#19689c','#84faf6','#ffe7aa'));
        clip(d,()=>{
          for(let j=0;j<180;j++)star(c,x-119+rand()*238,rand()*340,2.2*rand(),'#d5ffff');
          if(landing&&state==='dawn'){
            fill(x-120,0,240,412,vert(0,297,'#486eb6','#f49d84','#fffab1'));
            for(let j=0;j<3;j++){
              const crest=[[x-120,400]];
              for(let u=x-120;u<x+129;u+=6)crest.push([u,124+35*j+22*sin(u*.017+j)+rand()*3]);
              poly(c,[...crest,[x+131,400]],['#d2abc5','#e9dbec','#fff5fc'][j]);
            }
            if(i===2){
              glow(c,x+39,101,112,'#fff7b6',.96);e(c,x+39,101,19,19,white);
              sunriseField(x);
            }
          }
          for(let l=-5;l<=5;l++){path(`M${x+l*27} 0v402`,null,'#13274a66',1.7);}
          for(let l=0;l<7;l++){
            const a=x-95+l*30,y=31+rand()*133;
            path(`M${a} 0l12 ${y} 12 ${-y}Z`,'#8df4ff68','#bdffff',1.5);
          }
        });
        molding(d,22);pillar(x-135,-39,48,486);
      }
      // 二本の弧が中央で交差する、吹抜けの階段。手前ほど踏面を広く。
      function flight(x0,y0,dx,dy,n,z){
        const pos=i=>[x0+i*dx/n,y0+dy*i/n-(dx<0?41:0)*sin(i*PI/n)];
        const side=[];
        for(let i=0;i<n;i++){
          const [x,y]=pos(i),w=z*(1-.38*(i+1)/n);
          side.push([x-147*w,y+22*w]);
        }
        for(const [width,color] of [[23,ink],[17,'#563852'],[12,'#aa7044'],[4,white]])line(c,side,color,width);
        for(let i=n;i>0;i--){
          const [x,y]=pos(i),[u,v]=pos(i-1),w=z*(1-.38*i/n);
          const d=`M${u-152*w} ${v}L${x-108*w} ${y}H${x+114*w}L${u+166*w} ${v}Z`;
          fill(u-152*w,v,318*w,24*w,vert(v,24*w,'#bb895f','#384266','#10142e'));
          path(d,horiz(u-153*w,318*w,'#365070','#92c4cd','#385778'),ink,1.7);
          line(c,[[u-150*w,v],[u+165*w,v]],'#ffdf9a',2.6);
          if(i%2===0){const q=u+154*w;pillar(q,v-69*w,10*w,71*w);gem(q,v-72*w,6*w);}
        }
        const pts=[];
        for(let i=0;i<=n;i++){ const [x,y]=pos(i),w=z*(1-.38*i/n);pts.push([x+154*w,y-73*w]); }
        for(const [w,k] of [[9,ink],[5,'#c28049'],[1.8,white]])line(c,pts,k,w);
      }
      flight(1260,282,-773,-350,25,.8);
      flight(520,514,730,-238,16,.87);
      if(landing&&state!=='dawn')fill(0,0,1600,500,vert(0,500,'#57286d52','#1e113bc4'));
      c.restore();
      if(landing){field(474);inlay(780,590,652,.18);glow(c,944,300,350,'#b795ff',.26);}
      mirror(()=>{pillar(20,-63,123,630);sconce(161,151,1,true);});
      shaft(218,520,'#85e7ff');
    }
    function model(){
      wall();field(389);inlay(790,540,599,.275,lit);
      const d=arch(944,-103,519,473);
      path(d,vert(-40,456,'#210f38',lit?'#76596f':'#283267',lit?'#ffa850':'#4281a4'));
      clip(d,()=>{
        for(let i=0;i<483;i++){
          const x=390+rand()*1110,y=rand()*329;
          star(c,x,y,rand()**5*4+1,white);
          if(i%23===0)glow(c,x,y,13,'#ffcb72',.58);
        }
        for(let i=0;i<4;i++){
          const arr=[], shade=mix(lit?'#ac5d59':'#5364a2',ink,.19*i);
          for(let x=320;x<=1500;x+=5)arr.push([x,156+i*47+48*sin(x*.01+i)+21*sin(x*.019)+rand()*5]);
          poly(c,[[320,410],...arr,[1500,410]],i<2?mix(shade,lit?'#ffad74':'#939fd4',.14):shade);
          line(c,arr,i<2?'#c8c8ff24':'#e4f9ff51',1.6);
          if(i===3){
            for(let j=15;j<arr.length-17;j+=17){
              const [x,y]=arr[j];
              poly(c,[...arr.slice(j,j+9),[x-35,y+79],[x+8,y+25],[x-37,y+44]],lit?'#efa88b34':'#b6d6ff26');
            }
            for(let j=10;j<arr.length-10;j+=1+Math.floor(rand()*4)){
              const [x,y]=arr[j];
              if(sin(x*.031)<-.35)continue;
              at(c,x,y+8+rand()*25,.07+.16*rand(),0,()=>{
                c.globalAlpha*=.42;pine(0,0,1,.45);
              });
            }
          }
        }
      });
      molding(d,46);
      mirror(()=>{pillar(171,-80,88,555);pillar(32,-44,116,598);sconce(278,210,.78,!lit);});
      at(c,790,542,1,0,()=>{
        c.globalAlpha=lit?.28:.17;wheat(0,0,4.25,2.53);
      });
      // 地図で川の東に残った麦畑を床の寄木にする。
      for(let i=0;i<5;i++)at(c,640+i*155,403,(i%2?.8:1),0,()=>{
        for(let j=0;j<9;j++)line(c,[[-80+j*18,0],[-108+j*17,28]],'#ffcf6a55',4);
      });
      if(lit)glow(c,972,385,583,'#ffac59',.45);
    }

    function parlor() {
      const storm=state==='storm'||state==='road';
      wall();field(449,warm);inlay(804,626,674,.257,warm);
      for(let i=0;i<7;i++){
        const x=800+(i-3)*219, y=79-9*(i-3)**2;
        const d=arch(x,y,92,365-y);
        path(d,vert(y,365,warm?'#43213c':'#181941',storm?'#cedcfc':warm?'#cc6851':'#688abe'));
        clip(d,()=>{
          for(let j=0;j<165;j++){
            const a=x-92+184*rand(),b=y+rand()*288;
            if(storm)line(c,[[a,b],[a-14,b+7]],'#f5fcff98',1.2);else star(c,a,b,rand()*1.8,white);
          }
          for(let k=-3;k<=3;k++)pine(x+k*33,360,.33+rand()*.65,.84);
          for(let k=-2;k<=2;k++)fill(x+36*k-2,y,4,361,'#30233e');
          for(let k=1;k<=4;k++)fill(x-91,150+43*k,182,4,'#30233e');
          if(state==='road')for(let j=0;j<7;j++){
            const u=x-82+j*26,v=280+33*sin(u*.009);
            e(c,u,v,2,3,'#fffec0');glow(c,u,v,22,'#ffb747',.72);
          }
        });
        molding(d,24,warm);
        const back=warm?'#924544':'#27486a';
        fill(x-105,370,210,73,vert(370,73,back,'#341c33'));
        for(let j=-2;j<=2;j++){
          const u=x+j*37;
          path(`M${u} 380l17 28-17 27-17-27Z`,'#381c3570','#d1a46b',1.4);
          star(c,u,408,6,gilt);
        }
        beam(x-110,358,220,17);beam(x-108,438,216,15);
        pillar(x-109,-80,34,540,warm);
        if(i%2===0)rosette(x,y+73,35,7,warm?'#da6d42':'#5cccef');
      }
      for(let i=0;i<4;i++)molding(`M-60 ${104+i*15}Q800 ${-183+i*20} 1660 ${104+i*15}`,17,warm);
      mirror(()=>{
        pillar(43,-130,116,644,warm);
        for(let i=0;i<4;i++){
          path(`M${86+i*27} 0Q${216+i*19} 210 ${58+i*11} 393L${44+i*32} 428Q${276+i*19} 272 ${105+i*36} 0Z`,
            vert(0,427,warm?'#77233a':'#102344',warm?'#df6452':'#41728a','#301b3a'),gilt,1.4);
        }
        sconce(231,159,.96,!warm);sconce(581,103,.66,!warm);
      });
      if(warm)glow(c,805,399,484,'#ffa539',.42);
      else shaft(465,238,'#6fbeff');
    }
    function beacon(){
      const dawn=state==='dawn'||state==='watch',day=state==='morning',mirrorRoom=state==='mirror';
      sky(!day&&!dawn,dawn);
      if(dawn) {
        fill(0,270,1600,157,vert(270,152,'#fff9be','#e6979a','#3c558d'));
        for(let i=0;i<488;i++)fill(rand()*1600,270+rand()*154,5+rand()*89,1+rand()*2,i%7?'#ffd99979':'#bd78ac73');
        // 旧図版の夜明けには反転した街。本編の交代明けには出さず、後日の夜にだけ見せる。
        if(state==='dawn')for(let i=0;i<88;i++){
          const x=420+rand()*766,z=.3+rand()*.97;
          at(c,x,78+40*Math.cos(x*.007),[z,-z],0,()=>{
            const h=28+rand()*83,w=4+rand()*9;
            fill(-w,-h,w*2,h,'#5747739b');
            poly(c,[[-w-4,-h],[0,-h-37*z],[w+4,-h]],'#433565aa');
            for(let j=12;j<h;j+=11)fill(-w*.4,-j,3,6,white);
          });
        }
        glow(c,943,266,270,'#ffcb81',.76);
      }else{
        for(let i=0;i<4;i++){
          const a=[[0,459]];
          for(let x=0;x<=1600;x+=7)a.push([x,275+34*i+18*sin(x*.008+i)+sin(x*.02)*4+rand()*2]);
          poly(c,[...a,[1600,468]],day?mix('#bccce5','#fff8e6',i/3):mix('#343372','#7383bd',i/3),'#fffde4a6',2);
        }
        if(!day){
          at(c,983,202,1,0,()=>{
            glow(c,0,0,177,'#81eaff',.58);
            path('M-9-48A49 49 0 1 0 48 7A45 45 0 0 1-9-48','#fff8d1');
          });
        }
      }
      if(mirrorRoom)fill(0,0,1600,447,'#5546a570');
      field(444);inlay(800,636,674,.276);
      // 高窓の両袖をステンドグラスで閉じ、中央を物語のシルエットのために抜く。
      mirror(()=>{
        path('M0 0H800C515 0 386 174 386 365V453H0Z',horiz(0,460,'#1c1738','#58435e','#1f2143'));
        for(let i=0;i<3;i++){
          const x=96+109*i;
          const d=arch(x,28+i*56,43,414-i*56);
          path(d,vert(60,390,'#11244b','#1a68a1','#69deed','#172949'));
          clip(d,()=>{
            for(let j=0;j<9;j++){
              const y=61+j*51;
              path(`M${x} ${y}q-44 26 0 52q44-26 0-52Z`,j%2?'#1a447e':'#5186bb',gilt,2);
              star(c,x,y+26,12,'#ffeea9');
            }
          });
          molding(d,19);
        }
        for(let j=0;j<3;j++)molding(`M${333+j*29} 444Q${300+j*29} 68 800 ${-63+j*32}`,32);
        for(let j=0;j<12;j++){
          const u=j*.124;
          gem(800-425*cos(u),385-387*sin(u),5.8);
        }
        pillar(383,302,53,158);pillar(38,-96,108,650);
        path('M418 416Q416 183 693 62Q547 162 558 419 M558 417Q528 133 800 86',null,'#392448',9);
        path('M418 416Q416 183 693 62Q547 162 558 419 M558 417Q528 133 800 86',null,gilt,2.7);
        railing(0,355,371,81,11);
        sconce(185,177,.95,true);
      });
      beam(359,416,882,25);rosette(800,57,71,7,'#4079b9');
      for(const x of [515,624,810,920,1107])poly(c,[[x,448],[x+42,448],[x+(x-800)*1.32+68,804],[x+(x-800)*1.32,804]],vert(440,367,dawn?'#ffd4776b':'#9bfaff48','#eccdff00'));
      glow(c,800,392,420,dawn?'#ffb564':'#82bfff',.27);
    }
    switch(id){
      case 'tw1':case 'tw2':shelves(id==='tw2');break;
      case 'tw3':case 'landing':stair(id==='landing');break;
      case 'tw4':model();break;
      case 'tw5':case 'tw6':parlor();break;
      case 'tw7':beacon();break;
    }
    finish(warm);
  }
  N.tower=tower;
})(NorthPaint,HV.pen);
