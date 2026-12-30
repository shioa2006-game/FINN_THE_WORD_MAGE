/* 朝の戸口と見上げた空。窓の麦の穂と留め金を、遠くからでも分かる帰る場所の目印にする。 */
(() => {
  'use strict';
  const A=window.CineArt,P=HV.pen,R=HV.hash,{cos,sin,PI}=Math;
  const B=c=>({
    at:(...a)=>P.at(c,...a),e:(...a)=>P.e(c,...a),g:(...a)=>P.lg(c,...a),
    p:(...a)=>P.p(c,...a),l:(d,k,w=1)=>P.p(c,d,null,k,w),rect:(x,y,w,h,k)=>{c.fillStyle=k;c.fillRect(x,y,w,h);},
    clip:(d,f)=>{c.save();c.clip(P.path(d));f();c.restore();}
  });
  function clouds(c,x,y,scale,seed){
    const {e,at,g,p}=B(c);
    at(x,y,scale,0,()=>{
      const lumps=[[-285,-9,108,20],[-220,-30,72,37],[-158,-47,55,48],[-81,-67,77,75],[-9,-116,89,102],
        [51,-145,68,78],[114,-91,74,91],[187,-70,72,52],[247,-24,90,36],[340,-6,130,14]];
      for(let j=0;j<3;j++)for(let i=0;i<lumps.length;i++){
        const [xx,yy,w,h]=lumps[i],m=i*77+seed;
        const cy=yy+(R(m)-.52)*h*.52;
        if(!j)e(xx,cy,w,h,g(0,cy-h,0,cy+h,'#fffef7','#fffff9','#d4efff','#c6e2ff'));
        for(let k=0;k<17;k++){
          const f=m+k*9.1,a=PI*(1+R(f+68))+.05, r=(.06+R(f+44)*.24)*w;
          const dx=xx+w*cos(a)*(.77+.22*R(f)),dy=cy+h*sin(a)*(.78+.19*R(f+23));
          if(!j)e(dx,dy,r,.87*r,'#fffdf0');
          if(j===1&&dy>cy-h*.67)e(dx-4,dy+31,r*1.36,r,'#cadeff32');
          if(j===2&&dy<cy-h*.5)e(dx+4,dy,r*.97,r*.84,'#fffffccc');
        }
      }
      p('M-476 -8Q-288 -4 -210 -33Q-151 -39 -100 -31Q-36 -68 -2 -45Q45 -12 75 -24Q160 -56 195 -22Q278 -14 381 -8Q478 -7 550 2C338 8 225 1 94 10Q-169 5 -476 -8Z',
        g(0,-48,0,12,'#b3ddff00','#bddffcdd','#e4f6ffcc'));
      for(let i=0;i<37;i++)e(1100*R(seed+i)-530,12-R(20+i)*30,15+R(i)*115,1+R(201+i)*4,'#fffde481',null,0,-.052);
    });
  }
  // 野ぶどうの葉と花。葉の腹に落ちる光を、房の高さと葉の向きで変える。
  function leaf(c,x,y,size,angle,tint,back=false){
    const {at,p,l,g}=B(c);
    at(x,y,size,angle,()=>{
      const light=['#ffe686','#d7e867','#ffce5b','#95ca4f','#7ba546'][tint];
      const dark=['#6d8932','#427e43','#ca7333','#1c6245','#295447'][tint];
      p('M0 0C-22 -4 -27 -29 -14 -36L-2 -59Q2 -47 13 -41Q31 -22 13 -8Q10 0 0 0Z',
        g(-16,-26,13,-35,dark,light),'#35473774',1.6);
      p('M0 -2Q-3 -29 -2 -58Q6 -43 14 -38Q29 -17 0 -2Z',dark+'95');
      if(!back)l('M-1 4Q-3 -20 -2 -53M-2 -14L-12 -25M-2 -22L10 -33M-2 -29L-9 -37','#fcf5a67a',1.15);
      l('M-18 -27Q-20 -33 -14 -36L-3 -56','#ffffb796',1.6);
    });
  }
  function rose(c,x,y,size,angle,white){
    const {at,e,g,p,l}=B(c);
    at(x,y,[size,.84*size],angle,()=>{
      for(let i=0;i<5;i++)at(0,0,1,1.25664*i,()=>{
        p('M0 0Q-10 -2 -11 -14Q-8 -23 -2 -18Q7 -24 10 -16Q13 -9 0 0Z',
          g(0,0,-3,-19,...(white?['#ffc989','#fffad7','#fffef9']:['#b53532','#ff7050','#ffae77','#ffeac1'])),'#a34c414e',.56);
        l('M-3 -6L-7 -13M2 -3L3 -10','#dc643149',.92);
      });
      e(0,0,4.7,5,'#e78328');e(-1,-1,3.5,3.3,'#ffdb47');e(-1,-2,1.2,1.2,'#ffffcb');
    });
  }
  function sprays(c,x,y,w,h,n,seed,flower=false){
    const {e}=B(c);
    for(let i=0;i<n;i++){
      const f=seed+i*8,a=R(f)*PI*2,k=Math.sqrt(R(f+2)),xx=x+w*k*cos(a),yy=y+h*k*sin(a);
      const scale=.34+.72*R(f+4),tone=Math.min(4,Math.floor(1.8+.85*k*sin(a)+R(f+7)*2));
      if(i<n*.37)e(xx,yy,41*scale,34*scale,'#34462ac9');
      leaf(c,xx,yy,scale,a+R(f+1)*1.57+1.1,i%13===0?2:tone,n>120);
      if(flower&&i%8===1)rose(c,xx,yy,.41+.53*R(f+1),R(i)*3,i%3>0);
    }
  }
  function band(c,x,y,w,h){
    const {at,p,l,e,g}=B(c);
    at(x,y,[w/220,h/44],0,()=>{
      p('M0 -18L116 -12Q141 -35 160 -11Q139 -27 133 -8L180 -8L205 -16L221 0L205 16L180 8L133 8Q139 27 160 11Q141 35 116 12L0 18Z',
        g(0,-19,0,18,'#eaae5d','#64423b','#462e30','#734334'),'#341e21',2.5);
      l('M3 -14L116 -10M165 -5L184 -6L204 -14L216 -1','#fdb862',2);
      for(const x of [16,91,202]){e(x,1,6.5,6.5,'#331c1d');e(x-1,0,5,5,'#ab6950');e(x-2,-2,3,2,'#ffcb79');}
    });
  }
  function clock(c){
    const {p,l,e,rect,at,g}=B(c);
    at(1458,360,.82,-.035,()=>{
      rect(-86,-129,172,528,g(-87,0,86,0,'#e7a466','#ffe2a0','#fac98a','#cf8364'));
      for(let j=0;j<32;j++)rect(-86,-123+j*16,172,1.7,'#a9584936');
      for(const x of [-79,70])rect(x,-98,12,390,'#b9603d');
      for(const [y,h] of [[-106,18],[96,17],[114,5]]){rect(-99,y,198,h,'#974130');rect(-103,y-6,206,9,'#ffeaaa');}
      for(const x of [-59,0,59]){rect(x-7,-204,14,96,'#7e4b34');rect(x-7,-204,5,96,'#ffbb72');}
      p('M-24 -131Q-16 -134 -15 -155Q-15 -178 0 -178Q15 -178 16 -152Q18 -133 25 -131Z','#f2a842','#78444b',3);
      e(0,-130,26,3,'#854236');e(0,-125,4,5,'#9a4828');
      p('M-89 -194L-64 -256L0 -340L65 -256L89 -194Z',g(-78,-203,84,-253,'#b0e5e9','#4087ae','#40476e'),'#723d3d',3);
      l('M-89 -194H89M-69 -235H69M0 -333L-33 -194','#f4d396',3.6);
      l('M0 -367V-338','#8e5632',4);e(0,-363,8,8,'#ffc757');
      e(0,1,66,66,'#fcda84','#994835',5);e(0,1,57,57,'#fff4d2','#545071',6);
      for(let i=0;i<12;i++)at(0,1,1,i*.523599,()=>rect(-2,-51,4,i%3?6:12,'#684247'));
      l('M0 -43V1L-29 15','#623743',5);e(0,1,6,6,'#c47830');
      p('M-32 270V175C-32 132 32 132 32 175V270Z','#4f485d','#966642',6);
    });
  }
  function roof(c,x,y,s){
    const {p,rect,g,l,at}=B(c);
    at(x,y,s,0,()=>{
      rect(-180,128,370,340,'#ffdea0');rect(-160,261,350,10,'#8c4b3e');
      p('M-192 153L-95 15L123 4L218 147Z',g(7,13,-5,159,'#9c4436','#dd6940','#ffab68'),'#91332c',5);
      for(let i=0;i<7;i++)l('M'+(-96-i*13)+' '+(18+i*19)+'l'+(224+i*26)+' -9','#8f443a',3);
      p('M-64 303V144L51 10L161 151V303Z','#f6c78c','#9b503f',7);
      l('M-89 163L51 0L182 161M51 8L54 92M-65 170L162 170','#924635',13);
      for(const j of [3,89]){
        rect(j-18,202,45,85,'#754036');rect(j-14,205,37,78,'#51445b');
        l('M'+j+' 204v79m-12 -53h32','#ed9f61',4);
      }
    });
  }
  function lintel(c){
    const {rect,at,e,p,l,clip,g}=B(c);
    // 通りへ開いた木の扉。左の家と画面右の屋根を斜めに対置する。
    rect(0,0,838,900,g(0,0,754,160,'#4f3140','#412135','#2c2237','#6d3630'));
    rect(0,0,318,920,g(0,221,312,221,'#452436','#ae5e35','#e9a260','#90432a','#73312b'));
    for(let i=0;i<6;i++){
      const x=52*i;
      rect(x,0,3,900,'#57252a');rect(x+3,0,3,900,'#ffdc8787');
      for(let j=0;j<28;j++){
        const d=x+5+42*R(38*i+j), y=900*R(81*i+4*j);
        l('M'+d+' '+y+'q'+(17*R(j)-7)+' -41 2 -118',j%3?'#5d2a292f':'#fec37646',1+1.65*R(i+j));
      }
    }
    band(c,0,318,250,61);band(c,0,814,251,58);
    at(202,560,1,-.08,()=>{
      p('M-48 -5L1 -71L47 -7L0 62Z',g(-42,-62,38,37,'#ffc361','#a76237','#57292f','#8b4130'),'#58212c',4);
      l('M-41 -6L1 -62L41 -6','#ffda84',2.7);
      e(0,32,36,44,null,'#452831',14);e(0,29,36,44,null,'#d78743',9);
      l('M-33 21C-33 57 -21 68 -4 70M13 -9Q21 -7 26 2','#ffe08c',3.2);
      e(0,-15,22,21,P.rg(c,-9,-23,2,29,'#ffec9b','#ed983a','#783833','#c96a29'),'#3c2332',3);
    });
    p('M270 900L273 220C286 -19 667 -123 757 260L754 900H838V0H0V900Z','rgba(58,31,42,.09)');
    const arch='M256 905L256 278C256 -60 759 -60 759 278V905';
    for(const [k,w] of [['#472835',128],['#b37247',118],['#77412b',104],['#fec16f',96],['#ab5232',83],['#653037',53],['#462735',39]])
      l(arch,k,w);
    // 麦穂を彫った柱。外の壁は日の当たる漆喰と砂岩の隅石。
    rect(792,0,114,900,g(792,200,906,200,'#a34f33','#f7ce94','#ffe4b3'));
    for(let i=0;i<10;i++){
      const y=i*95-20;
      rect(803,y,98,91,g(827,y,870,y+98,'#d28755','#ffedb1','#eaa86b'));
      l('M814 '+(y+84)+'h74l5 -74','#e09362',4);
    }
    at(783,322,1,0,()=>{
      const grain='M0 0Q-20 -10 -14 -27Q-2 -19 0 0Z';
      for(let j=0;j<2;j++)at(0,158*j,1,0,()=>{
        l('M0 74V-44M-14 74L0 41L15 74','#f8ba67',3);
        for(let i=0;i<4;i++)for(const d of [-1,1])at(0,34-i*18,[d,1],0,()=>p(grain,'#ffcd73','#823721',1.7));
      });
    });
    p('M778 0H1033L941 93L827 121Z',g(881,0,902,126,'#703a2d','#bc6a30','#633632'),'#492037',5);
    l('M798 99L938 75L1029 0','#ffbc64',8);
    for(let i=0;i<3;i++)l('M900 '+(i*11+14)+'l72 -6','#8c4b32',3);
  }
  function village(c){
    const {rect,p,g,e,l}=B(c);
    rect(0,0,1600,900,g(0,0,0,695,'#55b1ec','#fffcd5','#ffe2a7'));
    clouds(c,1465,336,.81,311);
    p('M779 473L1085 240L1211 380L1358 320L1660 465V900H790Z','#8ba9b4');
    p('M850 499L1085 240L1190 358L1105 298L1113 339L1081 308L1051 366L1057 300Z','#fffee1');
    p('M701 524Q967 285 1127 455Q1297 326 1600 423V921H750Z','#6e9572');
    clock(c);roof(c,1210,391,.92);roof(c,1606,448,1.16);
    for(let i=0;i<3;i++)sprays(c,1082+i*236,751,248,162,118,45+i*347,true);
    rect(0,0,1600,900,g(1550,241,1025,734,'#ffe8be3a','#fff1c372','#ffd79133'));
    // 早朝の逆光で時計塔の外周を柔らかくする。
    P.glow(c,1296,326,306,'#fff6c4',.31);
    lintel(c);
    sprays(c,256,-15,338,86,176,105,true);
    sprays(c,6,138,94,249,127,11,true);
    sprays(c,767,-26,231,106,119,361,true);
    sprays(c,36,809,123,140,111,242,true);
    for(let i=0;i<4;i++){
      const x=45+R(i+3)*135,y=160+R(i)*167;
      l('M'+x+' 39q17 117 -15 '+y,'#5c753a',4);
      for(let j=0;j<7;j++){
        const f=j/7;
        leaf(c,x+12-27*f*f,47+(y-9)*f,.62-.23*f,(j%2?-1:1)*(1.9+R(i+j)),j%2?3:1);
      }
    }
    rect(0,0,1600,900,g(0,55,630,789,'#ffbe6732','#e7935516','#632a3600'));
    for(let i=0;i<80;i++)e(R(i)*764,R(i+23)*853,R(i*45)*25+5,R(i*34)*17+6,'#ffc27d18',null,0,-.83);
  }
  // 微粒子と風の向き。通り側だけをきらめかせ、人物の顔に当てない。
  function glints(c,v,seed){
    const t=v.still?0:v.t;
    for(let i=0;i<78;i++){
      const a=R(i+seed),x=(a*1850+(12+13*R(i))*t)%1810-81,y=(R(i+79)*1200+1113-6*t+8*sin(3*t+i))%1050-60;
      if(y>130&&y<630&&x>315&&x<1365)continue;
      const rad=1+R(i+917)*3.4,k=.53+.39*sin(t*1.92+i*2.99);
      P.glow(c,x,y,rad*7,'#ffe296',.38*k);
      P.e(c,x,y,rad,rad*.9,'rgba(255,255,215,'+k+')');
    }
  }
  A.porch=(c,v)=>c.drawImage(v.cache('village',village),0,0);
  A.morning=(c,v)=>{
    const t=v.still?0:v.t;
    P.glow(c,24,28,458,'#ffc787',.23+sin(.9*t)*.035);
    P.glow(c,860,18,424,'#ffd480',.18);
    glints(c,v,27);
    for(let i=0;i<6;i++){
      const p=(R(83+i)*12+t)%12;
      const x=1640-35*p-90*cos(p*.66+i),y=80+82*p+44*sin(i+p*1.11);
      c.save();c.globalAlpha=Math.max(0,Math.min(1,Math.max((x-1340)/76,(y-572)/73)));
      leaf(c,x,y,.16+.36*R(i*7.7),p*1.5,1+i%2);c.restore();
    }
  };
  // 最後のカットは門の内側からの切り返し。遠くの並木と雲は焦点を外す。
  function* gate(c){
    const {rect,p,l,at,g}=B(c);
    rect(0,0,1600,900,g(0,0,300,760,'#267ada','#65cbff','#ace2ff','#fff6c3'));
    clouds(c,1400,424,1.19,97);clouds(c,164,246,.93,42);
    clouds(c,1046,310,.43,403);
    p('M0 666Q220 527 410 658Q560 467 819 620L1138 480L1229 603Q1330 545 1640 501V900H0Z',
      g(900,480,900,846,'#729bbe','#5ca68d','#b7d475'));
    yield;
    for(let i=0;i<6;i++){
      sprays(c,i*310,783-48*cos(i*1.42),223,160,134,91+i*163);
      if(i%2)yield;
    }
    // 回廊の石柱と紺の垂れ幕。本の留め具と同じ形の紋。
    for(const side of [1,-1])at(side===1?0:1600,0,[side,1],0,()=>{
      const stone=g(0,100,223,60,'#865965','#d39778','#ffe0ac','#fff7c9','#d69167');
      rect(-52,0,183,900,stone);
      for(let j=0;j<12;j++)rect(0,90*j,132,3,'#85462d6b');
      for(const [y,w,h] of [[22,178,35],[62,156,28],[487,153,13],[542,167,45],[583,179,17]]){
        rect(-17,y,w,h,stone);rect(-16,y+h-8,w,8,'#a9653f');
      }
      l('M125 121L337 55','#804626',11);l('M126 117L337 51','#ffd56c',4);
      P.e(c,341,51,13,13,'#f3b054','#885628',2);
      p('M154 110L304 66L303 406L236 492L158 434Z',g(155,178,312,200,'#292846','#425296','#3967a8','#293267','#7665b4'),'#d89c59',9);
      l('M168 136L169 430L236 475L293 400V96M173 382L236 432L292 373','#ffc676',4);
      at(231,240,[1.51,1.73],-.15,()=>Uniform.clasp(c,2,'seifuku'));
      P.star(c,233,328,22,'#ffe1a1');
    });
    sprays(c,1581,77,167,164,130,84);
    sprays(c,1409,1,280,84,91,163);
    sprays(c,1513,746,250,90,150,883,true);
    sprays(c,43,133,158,171,111,22);
    P.glow(c,1259,79,331,'#fff7ca',.21);
  }
  function* gateway(out){
    const temp=P.canvas(640,360),g=temp.getContext('2d'),paper=P.canvas(640,360),soft=paper.getContext('2d');
    try{
      g.scale(.4,.4);yield* gate(g);
      yield;
      soft.filter='blur(2.7px)';soft.drawImage(temp,0,0);
      yield;
      out.drawImage(paper,-42,-26,1684,952);
    }finally{temp.width=temp.height=paper.width=paper.height=0;}
  }
  A.gateBake={key:'sky',build:gateway};
  A.beyond=(c,v)=>{
    const sky=v.cache('sky',out=>{for(const _ of gateway(out)){ /* 直接移動 */ }});
    c.drawImage(sky,0,0);
    const t=v.still?2:v.t;
    for(let i=0;i<41;i++){
      const x=1456+189*sin(8*i+t*.13),y=530+350*R(i)+20*cos(t+i),r=R(i+956)*37;
      P.e(c,x,y,r,r,i%3?'#fffac524':'#fffac547',null,0);
    }
  };
  A.sunfall=(c,v)=>{
    const t=v.still?0:v.t;
    P.glow(c,1180,18,480,'#ffffd9',.19+sin(t)*.043);
    glints(c,v,32);
    for(let i=0;i<13;i++){
      const k=(R(i+307)*14+t)%14,x=1760-k*156,y=89+k*52+160*sin(i*4.3+k*.39);
      if(x<350||x>1100||y<156||y>705){
        const size=.28+R(i)*.64;
        // 画角の左右で木の葉が風を拾う。
        c.save();c.globalAlpha=Math.max(.0,Math.min(1,Math.max((y-705)/72,(156-y)/85,(x-1100)/109,(350-x)/100)));
        leaf(c,x,y,size,k*.93+i,i%3);c.restore();
      }
    }
  };
})();
