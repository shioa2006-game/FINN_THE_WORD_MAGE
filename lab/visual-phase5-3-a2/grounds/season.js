/* 第一章の原画に結氷・積雪を重ねる。屋内は窓ガラスの範囲に限定。 */
((N,H)=>{
  'use strict';
  const P=H.pen,{e,at,glow,mix,star,line,poly}=P;
  const {sin,cos,abs,min,max,PI}=Math;
  const outdoors=['court','village','town','hill','forest','gorge'];
  N.original=(c,id,action='day')=>{
    const room={class:Classroom,library:Library,court:Garden}[id];
    const night=['night','festival','lit'].includes(action);
    if(room){
      for(const part of ['back','mid','front']){
        if(part==='mid'&&id==='court'){
          c.save();c.globalAlpha=night?1:.61;if(action!=='original')Academy.seventh(c,action==='lit',1);c.restore();
        }
        for(const job of room[part]()){c.save();job(c);c.restore();}
      }
      if(id==='class'||id==='library')at(c,id==='class'?946:805,550,1,0,()=>IndoorProps.table(c,id==='library'));
    }else if(outdoors.includes(id))H.lands.paint(c,id,night?'night':'day',false);
    else H.halls.paint(c,id);
  };

  // 地形の明度と葉の輪郭を残したまま、雪面と影の色を作り直す。
  function remap(c,id){
    const {width:w,height:h}=c.canvas,im=c.getImageData(0,0,w,h),d=im.data;
    const forest=id==='forest',hill=id==='hill',gorge=id==='gorge';
    const street={town:428,court:516,village:415}[id];
    const green=id==='court'?1.035:.95; // 学院の淡い黄土色の外壁を植え込みと区別する。
    for(let y=0;y<h;y++){
      const v=y*900/h;
      for(let x=0;x<w;x++){
        const u=x*1600/w,i=(y*w+x)*4;
        const r=d[i],g=d[i+1],b=d[i+2],m=(r+g*2+b)/4;
        const leaf=g>r*green&&g>b*.96&&g>36, hedge=(id==='village'||id==='town')&&v>630&&abs(u-800)>460;
        const ground=street&&v>street+(id==='court'?0:abs(u-800)*.04);
        const slope=hill&&v>272+sin(u*.015)*11||gorge&&v>444&&(r>b*.84||g>b*1.14);
        const floor=forest&&v>418+6*sin(u*.018)&&m>47;
        let f=0;
        if(ground)f=.71;
        if(leaf||hedge)f=.81;
        if(floor||slope)f=.9;
        if(forest&&!floor)f=m>90?.65:.18;
        if(floor){
          const a=abs(u-1050+(v-429)*1.1+sin(v*.032)*52),edge=139+(v-420)*.48+sin(u*.033)*28+cos(v*.041)*19;
          const snow=max(0,min(1,(edge-a+m-45)/120));
          f=.19+.71*snow;
          if(snow<1){const mix=.54+.46*snow;d[i]=r*mix;d[i+1]=g*mix;d[i+2]=b*mix;}
        }
        if(b>r*1.17&&b>g&&v<267)f=.29;
        const l=(floor||forest)?(m-54)*1.17:m*.78;
        const light=(ground?68:floor?133:hill&&slope?82:gorge&&slope?86:68)+l;
        d[i]=d[i]*(1-f)+f*light;
        d[i+1]=d[i+1]*(1-f)+f*(light+19);
        d[i+2]=d[i+2]*(1-f)+f*(light+43);
      }
    }
    c.putImageData(im,0,0);
  }
  function winter(c,id,state){
    const {rand,fill,vert,horiz,path,clip,mirror,pine,sky}=N.brush(c,1317);
    const night=['night','lit','festival'].includes(state),fest=state==='festival';
    N.original(c,id,state);
    if(state==='original')return;
    function iceFlower(x,y,r){
      at(c,x,y,r/35,rand(),()=>{
        for(let i=0;i<6;i++)at(c,0,0,1,i*PI/3,()=>{
          path('M0 0V36M-6 22L0 28 6 22 M-9 13L0 21 9 13',null,'#fffcf7cc',1.55);
          e(c,0,34,1.4,2,white);
        });
      });
    }
    const white='#fffdf7';
    function windows(){
      // 挟み込んだ窓の外の景色が窓枠・鉢・ステンドグラスを覆わないようにする。
      const old=c.getImageData(0,0,1600,422).data;
      const frames=[];
      if(id==='class')for(const x of [195,376])frames.push([x,77,66,263]);
      if(id==='hall')for(const x of [106,273,1327,1494])frames.push([x,124,61,228]);
      if(id==='library')for(let i=-3;i<=3;i++)frames.push([800+i*44,300-18*abs(i)-(abs(i)===3?20:0),16,96+abs(i)*14]);
      if(id==='lounge')for(const x of [288,1312])frames.push([x,121,84,236]);
      if(id==='greenhouse')for(let i=-5;i<=5;i++)frames.push([861+i*123,72+i*i*1.58,59,252-i*i*1.49]);
      for(const [x,y,w,h] of frames){
        const d=id==='greenhouse'?`M${x-w} ${y}h${w*2}v${h}h${-w*2}Z`:id==='lounge'?
          `M${x-34} 122Q${x-13} 202 ${x-70} 291L${x-49} 353H${x+49}L${x+70} 291Q${x+13} 202 ${x+34} 122Z`:
          `M${x-w} ${y+h}V${y+w*1.16}Q${x-w} ${y+w*.49} ${x} ${y}Q${x+w} ${y+w*.49} ${x+w} ${y+w*1.16}V${y+h}Z`;
        clip(d,()=>{
          fill(x-w,y,w*2,h,vert(y,h,'#216dc947','#b6dbff51','#effaffb6'));
          for(let i=0;i<12;i++){
            const q=x+(rand()*2-1)*w;
            at(c,q,y+h,.16+rand()*.24,0,()=>{c.globalAlpha=.33;pine(0,0,1,.4);});
          }
          for(let i=0;i<82;i++){
            const a=x+(rand()*2-1)*w,b=y+rand()*h;
            e(c,a,b,1+rand(),1+rand(),'#f7ffffb9');
            if(i<18)iceFlower(a,i<9?b:y+h-9,rand()*(id==='class'?21:11));
          }
          if(id==='class'){
            const X=x+26,Y=213;
            path(`M${X} ${Y-18}v36 m-6-27l-9 9 9 9z m12 0l9-9-9-9z`,null,'#e4fbffdb',3);
          }
        });
      }
      const pane=c.getImageData(0,0,1600,422),d=pane.data;
      for(let i=0;i<old.length;i+=4){
        const x=i/4%1600,y=Math.floor(i/6400),r=old[i],g=old[i+1],b=old[i+2];
        // 広間の下窓の緑は桟ではなく、第一章の丘。稜線の上辺にだけ雪を積もらせる。
        if(id==='hall' && y>243 && y<362 && g>r*1.08 && g>b*1.16 &&
          frames.some(([cx])=>abs(x-cx)<65)){
          const j=i-6400*6, edge=old[j+1]<=old[j]*1.08||old[j+1]<=old[j+2]*1.16;
          const light=(g-130)*.57;
          d[i]=(edge?212:63)+light;d[i+1]=(edge?228:113)+light;d[i+2]=(edge?244:142)+light;
          continue;
        }
        const frame= b<101 || g<94 || r>b*1.16 || g>b*1.3;
        if((frame&&!(id==='greenhouse'&&g>172&&b>103&&r>73&&r<168)) || (id==='greenhouse'&&((x-800)**2+(y-243)**2<106**2 || y<79+(x-800)**2*.000115 || (y>192&&b<114)))){
          d[i]=r;d[i+1]=g;d[i+2]=b;
        }
      }
      c.putImageData(pane,0,0);
    }
    if(!outdoors.includes(id)){windows();return;}
    remap(c,id);
    const blue='#7497c4';
    function bank(x,y,w,z,crystal=false){
      const n=max(6,Math.round(w/7)),p=[],q=[];
      for(let i=0;i<=n;i++){
        const a=x+w*i/n,b=y+sin(i*1.04)*z*.084;
        p.push([a,b-z*(.36+sin(i*PI/n)*.62+rand()*.17)]);
        q.unshift([a,b+z*rand()*.15]);
        if(crystal&&rand()<.4){
          const h=rand()*27+6;
          poly(c,[[a-3,b-2],[a+4,b-2],[a+3,b+h]],vert(b,h,'#e6faff','#7abcef','#fffefc'),'#d6f5ff',.9);
        }
      }
      poly(c,p.concat(q),vert(y-z,z,white,'#dcf3ff','#a7c9ef'),blue,1);
      line(c,p,'#ffffffde',2.4);
    }
    function roof(x,y,dx,dy,w=10){
      at(c,x,y,1,Math.atan2(dy,dx),()=>bank(0,0,Math.hypot(dx,dy),w));
    }
    function fir(x,y,s){
      c.save();c.globalAlpha=.76;pine(x,y,s,.76);c.restore();
    }
    function drifts(y,count){
      for(let i=0;i<count;i++){
        const x=rand()*1600,v=y+rand()*(887-y);
        e(c,x,v,8+rand()*81,2+rand()*5,i%3?'#fffeec26':'#4384c814',null,0,.014*sin(i));
        if(i%3===0)star(c,x,v,2+rand()*4,'#ffffffaf');
      }
    }
    if(id==='court'){
      // 空・瓦の色替えは全面。積雪だけを学院の原図（academy.js の turrets・cone）に
      // 合わせて六基に載せ、中央の名の塔は青い瓦のままにする。
      const scale=1600/1672;
      for(const [x,y,r,h] of [[245,197,34,70],[368,166,40,82],[494,120,44,98],
                              [1162,120,44,98],[1292,166,40,82],[1419,197,34,70]]){
        at(c,x*scale,(y+5)*scale,scale,0,()=>{
          const tile=(a,t)=>[(2+t*(r+3)+3*t**11)*sin(a),(h+6-12*cos(a))*t];
          // 陶器の色が残るよう、円錐に沿って手前に回り込む雪の裾を波打たせる。
          const snow=[],rim=[],phase=x*.21;
          for(let j=-36;j<=36;j++){
            const a=j*PI/72;
            const t=.68+.074*sin(4*a+phase)+.045*sin(10*a+phase)+.019*cos(22*a);
            snow.push(tile(a,t));
            rim.push(tile(a,.95+.013*sin(8*a+phase)+.01*sin(19*a)));
          }
          line(c,snow,'#354671ae',4.2);
          poly(c,[[-5,6],...snow,[5,6]],horiz(-r*.7,r*1.4,'#b1d9f6','#fffef8','#e7f7ff','#b7d7f8','#7d9dd2'),blue,1);
          line(c,snow,'#ebfaff',1.65);
          line(c,[[-3,7],tile(-1.55,.45)],white,1.5);
          // すそから落ちた雪が瓦の下端に残り、軒先のつららは窓の両側に。
          for(let j=0;j<6;j++){
            const a=-1.25+j*.44+rand()*.18,t=.84+rand()*.045;
            line(c,[tile(a,t),tile(a+.15,t-.008),tile(a+.27,t+.014)],'#edfbffe6',1.4+rand());
          }
          line(c,rim,'#6484ad',6);
          line(c,rim,'#c0dffa',5);
          line(c,rim.map(([u,v])=>[u,v-1.4]),white,2.4);
          for(const i of [6,9,58,64]){
            const [u,v]=rim[i],len=4+rand()*12;
            poly(c,[[u-2,v],[u+1.8,v],[u+.7,v+len]],vert(v,len,'#d2eaff','#7eb8e7',white),'#ebf8ff',.7);
          }
        });
      }
      mirror(()=>{
        // 回廊の軒先と窓台は消失線が違う。講堂の棟は水平で、破風だけ傾く。
        roof(-6,210,282,137,10);roof(-2,341,281,61,7);
        bank(280,404,133,8,true);bank(416,505,263,20);
        roof(419,345,111,-51,6);roof(527,294,258,0,11);roof(688,341,112,-56,7);
        bank(0,551,222,16);bank(222,540,123,13);
      });
      drifts(531,236);
    }
    if(id==='village'||id==='town'){
      const village=id==='village';
      const peaks=village?[[41,111,55,95,230],[1537,94,74,104,-234]]:[[73,14,77,121,251],[800,16,92,147,138],[1547,32,80,132,-261]];
      for(const [x,y,w,h,span] of peaks){
        roof(x-w,y+h,w,-h,12);roof(x,y,w,h,12);roof(x,y,span,11,14);
        bank(x+min(0,span),y+h,abs(span),8,true);
      }
      if(village){
        bank(224,314,164,12,true);bank(1030,307,166,12,true);
        bank(1215,325,166,11,true);roof(449,192,40,-94,12);
      }else{
        bank(38,229,224,14,true);bank(1327,331,238,15,true);
        roof(319,177,111,4);roof(981,251,171,-3);
        if(state==='after'){
          bank(0,491,243,62);bank(182,482,141,42);
          bank(1237,482,278,36);bank(1380,519,228,83);
        }
      }
      for(let i=0;i<14;i++){
        const x=rand()*1550;
        bank(x,416+abs(x-804)*.061,48+rand()*62,10+rand()*8);
      }
      for(let i=0;i<248;i++){
        const x=rand()*330,y=678+x*.45+78*rand();
        e(c,i%2?x:1600-x,y,6+rand()*27,4+rand()*8,i%5?'#deedffd3':'#f8fcff');
      }
      drifts(479,175);
    }
    if(id==='hill'){
      path('M-10 242Q340 394 738 335Q1116 316 1600 282V928H-9Z',vert(272,548,'#f6fafd06','#fafdffa9','#cfeaff84','#6094c461'));
      // 旧道の轍と朝の雪。池と風車を置く余地は右と左に残す。
      for(let i=0;i<54;i++){
        const y=391+rand()*506;
        e(c,850+204*sin(y*.008)+rand()*88,y,28+rand()*119,3+rand()*4,'#fffdf241',null,0,-.04);
      }
      for(let i=0;i<18;i++)fir(i*102,295+sin(i)*25,.19+rand()*.3);
      bank(1261,398,183,13);drifts(353,332);
    }
    if(id==='forest'){
      path('M-9 494Q354 381 821 442Q1012 408 1660 519V919H-9Z',vert(414,470,'#e9fbff22','#e5f3ff2e','#44548569'));
      for(let i=0;i<129;i++){
        const x=rand()*1600;
        bank(x,411+rand()*24,14+rand()*49,rand()*8+4);
        if(i<52)bank(x,25+42*sin(x*.012)+rand()*94,rand()*60,11);
      }
      for(let j=0;j<27;j++){
        const x=1040-j*13+sin(j*1.91)*9,y=439+j*8+j*j*.18;
        e(c,x,y,3+j*.09,4+j*.17,'#6b7da5','#e3f7ff',1,.53);
        e(c,x+5,y-4,1.5,1.4,'#7b88ab');
      }
      drifts(450,130);
    }
    if(id==='gorge'){
      for(const [x,y,w] of [[0,191,207],[242,214,132],[438,267,119],[1081,242,160],[1310,183,201],[0,452,545],[1179,448,407]])bank(x,y,w,20,true);
      for(let i=0;i<68;i++){
        const a=744+rand()*111,y=158+rand()*20,v=145+rand()*80;
        poly(c,[[a-2,y],[a+7,y],[a+3,y+v]],vert(y,v,'#fff','#c9f2ff','#71bbf0','#e8faff'),'#dbfcff80',.8);
      }
      for(let i=0;i<68;i++)star(c,750+rand()*102,165+rand()*174,rand()*5,'#eeffff');
      drifts(542,168);
    }

    if(night){
      // 先に石と雪を藍に染めてから、建物の中の光を戻す。
      fill(0,0,1600,900,vert(0,900,'#030d37e8','#170e40b7','#192569a5','#151d54a6'));
      for(let i=0;i<196;i++){
        const x=rand()*1600,y=rand()*(id==='court'?126:70),r=rand()**2*3+.5;
        // 空の手前にある尖塔の瓦に星が透けないようにする。
        if(id==='court'&&y>13&&abs(x-800)<(y-13)*.47+6)continue;
        star(c,x,y,r,'#fff0d8');
      }
      const glint=(x,y,r)=>{
        e(c,x,y,r*.25,r*.45,'#fff6c1ae');
        glow(c,x,y,r*2.5,'#ff9b33',.83);glow(c,x,y,r*.75,'#fff699',.61);
      };
      if(id==='court'){
        if(state==='lit')glint(800,163,34);
        for(const x of [531,621,978,1066]){
          for(let j=-1;j<=1;j++){
            const u=x+j*16,y=406+abs(j)*13;
            fill(u-5,y,10,461-y,vert(y,53,'#ffecca80','#f691404d'));
          }
          glow(c,x,432,101,'#ff9222',.5);
          at(c,x,542,[1,.43],0,()=>glow(c,0,0,175,'#ffc457',.29));
        }
        for(const [x,y] of [[236,282],[352,263],[476,251],[1114,251],[1236,263],[1358,282]])glint(x,y,15);
        for(const x of [59,178,1422,1541])glow(c,x,424,134,'#ffc35b',.37);
        glint(800,347,24);
      }else{
        for(const [x,y] of [[66,154],[132,155],[234,315],[310,306],[487,310],[672,305],[800,115],[934,305],[1110,340],[1308,245],[1465,149],[1516,178]])glint(x,y,23);
        if(fest){
          for(let j=0;j<3;j++){
            const a=j*543-14,b=a+558,y=96+j%2*24;
            for(let i=0;i<2;i++){
              const p=y+i*58;
              path(`M${a} ${p}Q${(a+b)/2} ${p+164} ${b} ${p}`,null,'#461733',4);
              for(let n=0;n<=16;n++){
                const t=n/16,x=a+(b-a)*t,v=p+328*t*(1-t);
                const color=['#ffb34e','#ffc27a','#8cf8f0','#ff795b'][n%4];
                if(n%4===2){line(c,[[x,v],[x,v+30]],gilt,1.8);star(c,x,v+35,12,white);glow(c,x,v+35,45,color,.7);}
                e(c,x,v+5,5,7,white);glow(c,x,v+6,26,color,.93);
              }
            }
          }
          for(let i=0;i<7;i++)at(c,103+230*i,450,[1,.37],0,()=>glow(c,0,0,242,'#ff9d5d',.42));
          for(const x of [87,805,1461])glow(c,x,339,243,'#ff9426',.29);
        }
      }
    }else{
      fill(0,0,1600,900,vert(0,900,'#d8f6ff18','#a8ccff12','#72a4e535'));
      if(id==='village')for(const x of [61,511,1522])glow(c,x,363,87,'#ffbd5b',.39);
    }
    fill(0,0,1600,900,P.rg(c,800,393,463,945,'#14153200','#0d143a4e'));
  }
  const {gilt}=N;
  N.winter=winter;
  N.flakes=(c,t,night)=>{
    c.save();c.fillStyle=night?'#fffadbb0':'#ffffffc6';
    for(let j=0;j<118;j++){
      const u=H.hash(193+j),x=(1600*H.hash(j+1)+17*t+51*sin(.5*t+12*u))%1600;
      const y=(H.hash(j+51)*906+(t+4)*(19+32*u))%906-3;
      e(c,x,y,u*2.25+.41,u*2.45+.4,c.fillStyle);
    }
    c.restore();
  };
})(NorthPaint,HV);
