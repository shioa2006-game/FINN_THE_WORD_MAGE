/* 朝の粉ひき。街道から見える、赤い屋根と白い帆の風車を麦畑から見上げる。 */
(() => {
  'use strict';
  const {p,e,at,lg,rg,line,rr,glow,path,poly}=HV.pen;
  const {sin,cos,PI}=Math, H=HV.hash;
  const ink='#613545', wood='#793e34';
  const wall='M183 351L315 351L352 596Q258 612 148 597Z';
  const cap='M159 348Q165 302 218 282Q240 269 252 246Q260 269 286 281Q333 301 339 348Q269 369 159 348Z';
  function box(g,x,y,w,h,col){g.fillStyle=col;g.fillRect(x,y,w,h);}
  function clip(g,d,fn){g.save();g.clip(path(d));fn();g.restore();}
  function sky(g){
    box(g,0,0,500,900,lg(g,32,0,75,530,'#1475c9','#48b2ef','#84d7ff','#fff5d2'));
    for(let i=0;i<74;i++) e(g,H(i*3)*500,350*H(i*5),18+72*H(i),.3+H(i*2),'#faf6e647',null,0,-.19);
    for(const [x,y,s] of [[-18,256,.85],[415,211,.47],[449,383,1.48],[35,427,1.25]]){
      at(g,x,y,s,0,()=>{
        for(const [cx,cy,r] of [[-125,8,30],[-83,0,42],[-49,-10,57],[15,-7,83],[82,1,47],[122,6,21]]){
          const shade=lg(g,0,cy-r*.79,0,20,'#fff9db','#fffef6','#f2faff','#b7dafb');
          e(g,cx,cy,r,.73*r,shade);
          for(let i=0;i<25;i++){
            const a=i*.13,z=r*(.075+H(i+cx)*.15);
            e(g,cx-cos(a)*r,cy-sin(a)*r*.72,z,z*.76,shade);
          }
        }
        for(let i=0;i<43;i++) e(g,380*(H(i)-.5),H(i*7)*24+11,10+42*H(i*9),H(i*6)*3,'#e1f6ff9c',null,0,-.055);
      });
    }
    box(g,0,0,500,540,rg(g,385,173,8,233,'#fffff9','#fffcecb2','#fff7c833','#fff1ad00'));
    for(let i=0;i<10;i++) at(g,385,173,1,.18+i*.57,()=>p(g,'M-5 0L-16 259L8 36L0 0',lg(g,0,0,0,241,'#fff8bf39','#ffffff00')));
    e(g,385,173,30,30,'#fffefa');
    for(let i=0;i<2;i++){
      const base=i?480:429;
      const q=[[0,640]];
      for(let x=0;x<=500;x+=5) q.push([x,base-29*cos(x*.017+i)-6*H(x+i*27)+14*sin(.052*x)]);
      poly(g,q.concat([[500,640]]),i?'#77abbb':'#97c7e0');
      for(let j=0;j<95;j++){
        const [x,y]=q[j+1];
        if(q[j+2][1]>y)poly(g,[[x,y],[x+6,q[j+2][1]],[x-24,y+29]],'#ffebc42e');
      }
    }
    box(g,0,388,500,162,lg(g,0,390,0,547,'#fff9d900','#fff9d96c','#ecf7dbd8'));
  }
  function orchard(g,x,y,s,n){
    const cols=n%3?['#446357','#8a9633','#d7c443','#ffe688']:['#73444a','#b35a32','#ee933a','#ffd954'];
    at(g,x,y,s,0,()=>{
      box(g,-2,-17,4,18,'#694531');
      HV.pen.leafMass(g,0,-31,16,21,cols,n,23,5);
      for(let i=1;i<41;i++) e(g,32*H(i+n)-13,-10-41*H(i+2*n),1.8,.9,cols[i%4],null,0,i*.76);
    });
  }
  function cottage(g,x,y,s){
    at(g,x,y,s,0,()=>{
      box(g,-26,-32,52,32,'#b28172');
      p(g,'M-6 0V-30L11-57L26-31V0Z','#fce8bb','#996153',1.2);
      p(g,'M-32-29L-20-57H11L-6-29Z',lg(g,0,-58,0,-29,'#e68843','#b5533e','#763d49'),'#784247',1);
      line(g,[[-10,-26],[11,-57],[30,-26]],'#653e47',4);
      line(g,[[-10,-28],[11,-59],[30,-28]],'#ffe894',1.6);
      for(const X of [-23,-14,1,16]) box(g,X,-22,5,10,'#61465a');
      box(g,8,-36,5,8,'#473951');
      box(g,-21,-64,6,18,'#975857');box(g,-22,-65,8,4,'#673e43');
    });
  }
  function stone(g){
    const body=lg(g,152,0,347,0,'#755165','#bc7862','#efd199','#fff7db','#ffedb1');
    p(g,wall,body,ink,3);
    clip(g,wall,()=>{
      for(let j=0;j<26;j++)for(let i=0;i<11;i++){
        const k=H(j*21+i+.34),x=127+i*24+(j%2)*12,y=350+j*10-((x-246)/89)**2*9;
        rr(g,x,y,21,8,2,k<.16?'#ac523949':k<.58?'#fffbe238':'#a95e3b1e');
      }
      p(g,'M153 375Q277 400 330 364V338H153Z','#71304587');
      p(g,'M145 471Q260 516 339 476V446H145Z','#71304574');
    });
    p(g,'M161 527Q265 545 340 527',null,'#bf7044',5);
    p(g,'M161 525Q265 543 340 525',null,'#ffe599',2);
    // 高窓、戸口と組み石。
    for(const [x,y,s] of [[212,441,.94],[286,441,.94],[245,521,.67],[255,602,1.48]]){
      at(g,x,y,s,0,()=>{
        const arch='M-15 0V-31A15 15 0 0 1 15-31V0Z';
        p(g,arch,'#5a3742','#ffe0a3',9);
        p(g,arch,lg(g,0,-45,0,-2,'#31253c',s>1?'#9b4830':'#679eac'),wood,3);
        if(s>1){
          for(let i=-3;i<=3;i++) box(g,i*4,-29,1,28,'#e0793b');
          box(g,-14,-11,26,3,ink);box(g,-14,-31,28,3,ink);
          e(g,8,-19,2,2,'#ffda78',ink,1);
        }else{
          p(g,'M0-44V0M-15-29H15M-14-14H15',null,'#ffdf91',2);
          p(g,'M-11-40L-13-33H-7L4-44Z','#d8f8ff99');
        }
      });
    }
    // 込み栓のある木の回廊。
    p(g,'M143 445Q247 469 356 445V456Q254 480 143 456Z',lg(g,143,0,356,0,'#472b3b','#b95c30','#fdc866'),ink,2);
    for(let i=0;i<=13;i++){
      const x=144+i*16.2,y=447+11*sin(i*PI/13);
      line(g,[[x,y],[x,y-17]],wood,3);
      line(g,[[x+1,y],[x+1,y-17]],'#ffdf90',1);
      e(g,x,y+6,1.5,1.5,'#ffd379');
      if(i%2&&i<13)line(g,[[x,y+12],[x-(x-250)*.12,y+26]],wood,4);
    }
    p(g,'M141 432Q247 455 358 432',null,ink,5);
    p(g,'M141 430Q247 453 358 430',null,'#f8bd64',2);
    p(g,'M163 354Q254 379 336 354L330 341H174Z',wood,ink,3);
    p(g,cap,lg(g,165,345,319,295,'#49304d','#8b383f','#d34727','#fe8528','#ffd765'),ink,3);
    clip(g,cap,()=>{
      for(let i=0;i<6;i++)at(g,0,292+i*12,1,0,()=>{
        p(g,'M155-18Q248 14 343-18',null,'#6f254285',3);
        p(g,'M155-20Q248 12 343-20',null,'#ffce795c',2);
      });
      for(let x=-2;x<=2;x++){
        const d='M252 256Q'+(252+x*31)+' 315 '+(252+x*38)+' 365';
        p(g,d,null,'#812f31',5);
        p(g,d,null,'#fc9e44',2);
      }
    });
    p(g,'M160 346Q269 367 339 346',null,'#ffd775',3);
    line(g,[[252,254],[252,208]],wood,4);
    e(g,252,207,4,4,'#ffcf67',wood,1.5);
    p(g,'M254 214Q274 217 298 224Q280 230 254 231Z','#c93931',wood,1.5);
    p(g,'M255 216L292 224L260 220Z','#ffcf53');
  }
  function ear(g){
    p(g,'M0 0Q-2 34-26 136',null,'#eab045',2.5);
    p(g,'M-12 71Q-4 34 22 15Q1 43-12 71Z','#c78625');
    for(let i=0;i<8;i++)for(const k of [-1,1]){
      at(g,0,-i*5,1,.57*k,()=>{
        line(g,[[0,-7],[k*2,-20]],'#ffe987',.9);
        e(g,0,-5,3.4,7,'#e78f27','#ae561b',.6);
        e(g,.85,-7,2.5,5,'#ffd04e');e(g,1.5,-9,1.4,3,'#fff49f');
      });
    }
  }
  function hill(g){
    sky(g);
    for(let i=0;i<63;i++)orchard(g,i*8,526+30*H(i),.35+H(4*i)*.6,i);
    for(let i=0;i<14;i++)cottage(g,i*39,563-35*H(i),.64+H(i*3)*.53);
    for(let i=0;i<30;i++)orchard(g,i*18,601-19*H(i),.55+H(i*3)*.4,i);
    box(g,0,444,500,160,lg(g,0,448,0,607,'#fffbde00','#ffeda346'));
    p(g,'M0 602Q215 540 500 595V900H0Z',lg(g,0,565,0,810,'#aab533','#efd536','#d6781c','#7f3629'));
    e(g,215,598,151,15,'#6a493b70');
    stone(g);
    for(const s of [-1,1])for(let i=0;i<8;i++)orchard(g,250+s*(73+20*i),599+12*H(i),.59+H(i+s)*1.13,i);
    p(g,'M233 602Q20 634 220 654T202 811L385 834Q498 658 273 640Q136 624 282 602Z','#ffdda2');
    for(let i=0;i<85;i++){
      const x=182+H(45*i)*86,y=604+.005*(x-226)**2+4*H(i+21);
      e(g,x,y,1+3*H(i*4),.3+H(i*2),i%2?'#fff1c499':'#bf835433');
    }
    for(let i=0;i<680;i++){
      const x=H(i)*500,y=615+271*H(i*3)-39*Math.abs((x-250)/250);
      if(y<687&&Math.abs(x-236)<63+40*sin(y*.074))continue;
      e(g,x,y,H(i*9)*9+1,1.5,H(i*7)<.53?'#fff6879c':'#943a2344',null,0,-.35);
    }
    box(g,0,680,500,220,lg(g,0,680,0,900,'#9d571300','#90451a','#75332b'));
    for(let i=0;i<260;i++){
      const x=H(i+94)*500,y=690+H(i*11.3)*250;
      at(g,x,y,.65+H(i*4),.5*H(i)-.24,()=>p(g,'M-12 38Q12-16 23-18Q3 12-12 38Z',i%3?'#ffc04299':'#eb8632'));
    }
    for(let i=0;i<92;i++){
      const x=H(i)*500;
      at(g,x,680+H(i*3.3)*155,.53+H(i*4.4),H(i*5)*1-.27,()=>ear(g));
    }
    box(g,0,610,500,290,lg(g,0,610,0,900,'#c0742700','#b84c182c','#4a173a8c'));
  }
  function sails(g){
    for(let i=0;i<4;i++){
      g.rotate(PI/2);
      const sail='M0-211L-59-211Q-39-125-36-44H0Z';
      p(g,sail,lg(g,-44,-50,-12,-211,'#e5a464','#fff3c4','#fffefd','#fff7d6'),ink,2.5);
      clip(g,sail,()=>{
        for(let j=0;j<9;j++)at(g,0,-46-j*19,1,0,()=>{
          p(g,'M-57-1Q-23 11 3-2V-16Q-21 6-56-11Z','#b4775835');
          p(g,'M-57-1Q-23 9 3-2',null,'#ac6544',1.5);
        });
        p(g,'M-65-210H0V-189L-63-185ZM-65-182H0V-177H-63Z','#b8352dd9');
        p(g,'M-55-208L-36-43M-30-208L-19-44',null,'#91604599',1.7);
      });
      for(let j=0;j<4;j++) {
        const y=-48-j*54;
        line(g,[[7,y],[-39-7*j,y]],wood,3.5);
        line(g,[[7,y-1],[-39-7*j,y-1]],'#ffb745',1.2);
      }
      p(g,'M-8 0L-4-214H4L9 0Z',lg(g,-6,0,6,0,'#612d2b','#ac5336','#d58941','#ffe397'),ink,2.2);
      for(const y of [-199,-167,-54,-30])rr(g,-6,y,13,5,1,'#ffde83',wood,1.4);
    }
    e(g,0,0,23,23,rg(g,9,-9,1,27,'#fff5ad','#f7ab46','#833237'),ink,3);
    e(g,0,0,16,16,'#833e33',ink,2);
    e(g,0,0,11,11,rg(g,4,-6,1,12,'#fff9c1','#e59627','#984434'),ink,1.6);
    HV.pen.star(g,0,0,9,'#fffada');
  }
  CineArt.mill=(g,v,q)=>{
    const u=Math.max(0,v.t-.25);
    // 帆は静止から加速し、その後は一定速度で回転を続ける。
    const a=.64+(v.still?0:.73*(u-.65*(1-Math.exp(-u/.65))));
    g.save();g.beginPath();g.rect(0,0,500,900);g.clip();
    g.drawImage(v.cache('mill-hill',hill,500,900),0,0);
    clip(g,wall+cap,()=>{
      at(g,231,378,.97,a,()=>{
        for(let j=0;j<4;j++){
          g.rotate(PI*.5);
          p(g,'M-59-211H6V0H-6L-8-44H-36Z','#42254247');
        }
      });
    });
    at(g,250,349,[.977,1],a,()=>g.drawImage(v.cache('mill-sails',c=>at(c,224,224,1,0,()=>sails(c)),448,448),-224,-224));
    const t=v.still?0:v.t;
    const wheat=v.cache('mill-ear',c=>at(c,62,122,2,0,()=>ear(c)),120,402);
    for(let j=0;j<14;j++){
      const x=H(j+.2)*500;
      at(g,x,685+H(j*9)*46-46*Math.abs((x-250)/250),1.2+.67*H(j*8),.12+.34*sin(j*5)+.139*sin(2.61*t+j*.47),()=>g.drawImage(wheat,-31,-61,60,201));
    }
    if(v.light){
      glow(g,385,173,140,'#ffe99d',.21);
      glow(g,330,286,184,'#fff595',.095);
      glow(g,250,349,101,'#ffd463',.5*sin(PI*q));
      for(let i=0;i<34;i++){
        const x=(H(i)*500+t*36)%500,y=580+109*H(i*6)+14*sin(i+t*2);
        e(g,x,y,2,1,'#fffcca',null,0,i+t);
      }
    }
    g.restore();
  };
})();
