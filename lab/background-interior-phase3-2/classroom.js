/* ハルヴェルン魔法学院　ウル語教室
   モルテンの板書と、奥壁を照らす高窓。素材の温度を床・梁・石で描き分ける。
   生徒、実験机や魔法で変わる教材は舞台側で重ねる。 */
window.Classroom=((P)=>{
  'use strict';
  const {cos,sin,sqrt,PI,floor}=Math, TAU=PI*2;
  const ink='#422938',wood='#613233',sun='#fff5bc',brass='#8c4a1d';
  const mix=P.mix;
  function painter(c,n){
    const r=()=>((n=Math.imul(n,1664525)+1013904223>>>0)/4294967296);
    const choose=a=>a[floor(r()*a.length)];
    const at=(x,y,f,s=1,h=s,rot=0)=>P.at(c,x,y,[s,h],rot,f);
    const p=(d,f,b,w=1)=>P.p(c,d,f,b,w);
    const ellipse=(x,y,a,b,f,l,w=1,t)=>P.e(c,x,y,a,b,f,l,w,t);
    const disc=(x,y,d,f,b,w)=>ellipse(x,y,d,d,f,b,w);
    const rect=(x,y,w,h,f,b,l=.9)=>{if(f){c.fillStyle=f;c.fillRect(x,y,w,h);}if(b){c.lineWidth=l;c.strokeStyle=b;c.strokeRect(x,y,w,h);}};
    const round=(x,y,w,h,d,f,b,l=1)=>P.rr(c,x,y,w,h,d,f,b,l);
    const line=(x,y,u,v,col,w=1)=>P.line(c,[[x,y],[u,v]],col,w);
    const poly=(a,f,b,w=1)=>P.poly(c,a,f,b,w);
    const clip=(d,fn)=>{c.save();if(typeof d==='string')c.clip(P.path(d));else if(d)c.clip(d);else c.clip();fn();c.restore();};
    const down=(y,h,...cols)=>P.lg(c,0,y,0,y+h,...cols);
    const across=(x,w,...cols)=>P.lg(c,x,0,x+w,0,...cols);
    const gold=(x,w)=>across(x,w,'#7c3519','#e59231','#fff7af','#ffc454','#a7682a','#803719');
    const edge=(y,h)=>down(y,h,'#fdf3b4','#d28a2a','#814421','#dda03c','#7e4026');
    const oak=(x,w)=>across(x,w,'#723727','#a55634','#c87942','#89412a','#51212a');
    const chestnut=(y,h)=>down(y,h,'#ce7641','#a1482e','#87372a','#532535');
    function nail(x,y,d=2.6){
      disc(x,y,d,'#c9812f',wood,.9);disc(x-.22*d,y-.33*d,d*.56,'#ffefa7');
    }
    function grain(x,y,w,h,vert=false,density=.85){
      at(x,y,()=>{
        if(vert)c.transform(0,1,1,0,0,0);
        const length=vert?h:w, width=vert?w:h;
        for(let i=0;i<length*width*density/160;i++){
          const u=r()*length,v=r()*width,m=Math.min(5+101*r(),length-u);
          const tone=choose(['#4f162453','#56202144','#ffbf6749','#ffe6a34a']);
          if(i%26===0&&m>32){
            ellipse(u+13,v,10,1.5,null,tone,.75);ellipse(u+13,v,5,.84,tone);
          }else{
            poly([[u,v],[u+m*.48,v+r()-.3],[u+m,v+r()*1.3],[u+.52*m,v+r()*1.4+.5]],tone);
          }
        }
      });
    }
    function ledge(x,y,w,h,f=chestnut(y,h)){
      rect(x+1,y+h,w,h*.74,down(y+h,h*.74,'#3012238a','#30122300'));
      rect(x,y,w,h,f,ink,1.3);
      line(x+1,y+1,x+w-1,y+1,'#ffce84',1.5);
      line(x+1,y+h*.64,x+w-1,y+h*.64,'#52202a',1);
      line(x+1,y+h*.72+1,x+w-1,y+h*.72+1,'#ffb7508a',.9);
      grain(x,y+1,w,h-2);
    }
    function sunstone(x,y,w,h){
      c.beginPath();c.rect(x,y,w,h);
      clip(null,()=>{
        for(let j=0;j<h/30;j++){
          let u=x-66*r();const v=y+j*30;
          while(u<x+w){
            const m=45+44*r(),tint=mix('#dfa682','#fff0c6',.45+.5*r());
            rect(u,v,m+.5,30.5,down(v,30,mix(tint,'#fff5df',.32),tint),'#b3744bae',.82);
            line(u+1,v+1.5,u+m-1,v+1.5,'#fff6d9',1);
            line(u+1,v+1,u+1,v+29,'#fff9d484');
            if(r()<.45)poly([[u,v+2],[u+4,v],[u+1,v+4]],'#91543973');
            for(let k=0;k<8;k++){
              const a=u+m*r(),b=v+29*r(),t=1+11*r();
              poly([[a,b],[a+t*.6,b-1],[a+t,b],[a+t*.4,b+.4+2*r()]],choose(['#ffecc66d','#b26b4027','#ffffff52']));
            }
            u+=m;
          }
        }
      });
    }
    // 木組みのくぼんだ鏡板。上と右に枠の影を落とす。
    function panel(x,y,w,h){
      rect(x,y,w,h,oak(x,w),wood,1);
      rect(x+4,y+4,w-8,h-8,across(x,w,'#441825','#723329','#b96932','#ffb964'),ink,1.2);
      rect(x+8,y+9,w-16,h-19,across(x,w,'#57212b','#723227','#803626','#753027'),'#ec9e4c',.6);
      grain(x+10,y+11,w-21,h-22,true);
      poly([[x+9,y+10],[x+w-9,y+10],[x+w-9,y+15],[x+14,y+17],[x+12,y+h-11],[x+9,y+h-11]],'#3d102770');
    }
    function walls(){
      sunstone(0,-12,1600,500);
      rect(0,0,1600,490,across(0,1600,'#60334460','#fffdc54d','#ffea9c11','#a5423730','#5d385776'));
      rect(0,0,1600,191,down(0,191,'#431e2ac7','#733d2d49','#89503b00'));
      rect(0,375,1600,116,'#4f2931');
      for(let i=0;i<23;i++)panel(-5+i*72,389,68,81);
      ledge(-1,369,1602,18);
      ledge(-1,467,1602,22);
      rect(0,482,1600,8,'#3a17287a');
      // 斜光は板壁と石壁の中で止める。
      rect(170,254,628,232,P.rg(c,468,384,20,345,'#ffcb6952','#ffe69109','#ffc56600'));
    }
    function shaft(x,scale=1){
      at(x,0,()=>{
        rect(-25,3,64,487,across(-25,64,'#370d2518','#40101e9c','#62212600'));
        rect(-22,0,44,487,oak(-22,44),ink,1.8);
        grain(-21,0,41,486,true);
        rect(-15,4,29,468,null,'#612029',1.5);
        rect(-13,4,25,469,null,'#ffc4679c',1);
        for(const [y,h] of [[65,18],[86,6],[368,14],[448,11],[460,28]])ledge(-28,y,56,h);
        for(const y of [95,356,393,437])nail(0,y);
        p('M-20 105H20L11 127L5 132L0 151L-5 132L-11 127Z',gold(-20,40),wood,1.4);
        p('M-5 120L0 112L5 120L0 130Z','#10576d',wood);
      },scale,1);
    }
    // 鉛線の窓。アーチの内側に雲、山、近い木立の三つの距離を置く。
    const lancet='M-71 348V174Q-71 119 0 80Q71 119 71 174V348Z';
    function view(x){
      at(x,0,()=>clip(lancet,()=>{
        rect(-75,70,150,288,down(87,239,'#3a9aff','#74cdff','#e0fbff','#fff9d8'));
        for(let i=0;i<6;i++){
          const a=r()*180-90,b=r()*114+114;
          for(let k=0;k<33;k++){
            const xx=a+68*(r()-.5),yy=b+11*r()-12*cos((xx-a)/24),m=r()*16;
            ellipse(xx,yy,5+m,2+m*.64,down(yy-m,m*2,'#ffffff','#fffeff','#c0e8ffb8'));
          }
        }
        for(let z=0;z<3;z++){
          const tint=['#5ca4b7','#378c93','#35776b'][z],lit=['#b8e4ac','#95d574','#b1d849'][z];
          const profile=u=>236+z*31+12*cos((u+x)*.034+z*6.7)+7*sin((u+x)*.083+z);
          for(let i=-76;i<=75;i+=3)rect(i,profile(i),4,144,tint);
          for(let i=0;i<185;i++){
            const a=154*r()-77,b=profile(a)+r()*41-2,d=2+r()*(4+z*2);
            ellipse(a,b,d,d*.86,mix(tint,lit,r()*.8));
            for(let j=0;j<3;j++)ellipse(a+(r()-.5)*d*2,b-d*r(),.8+d*r()*.46,1+d*r()*.32,mix(tint,lit,.46+.54*r()));
          }
        }
        rect(-75,74,150,300,across(-72,144,'#feffdfb8','#fffbe115','#b3f2ff2b','#b7e3ff96'));
        for(let j=-3;j<=3;j++){
          for(let k=0;k<9;k++){
            const a=j*34,b=136+k*48;
            poly([[a,b-24],[a+17,b],[a,b+24],[a-17,b]],choose(['#cbfffb00','#74d9ff10','#ffffff16','#fff4a61d']),'#2464945c',.72);
          }
        }
      }));
    }
    // 高窓 の石を楔に分ける。石目の縦線はアーチで回り込む。
    function voussoirs(){
      for(const d of [1,-1])at(0,0,()=>{
        const hue=()=>choose(['#f2cf97','#e6ac75','#f4dbab','#ffdfaa','#e2ae78']);
        const block=(a,b,A,B)=>{
          poly([a,A,B,b],hue(),'#976143',.9);
          line(...a,...A,'#fffbc8',1.1);
          line(...A,...B,'#ffe7b2',.8);
          line(...b,...B,'#8849349a',1.25);
          const dx=A[0]-a[0],dy=A[1]-a[1],ex=b[0]-a[0],ey=b[1]-a[1];
          for(let i=0;i<13;i++){
            const u=r(),v=r();
            const x=a[0]+u*dx+v*ex,y=a[1]+u*dy+v*ey;
            line(x,y,x+r()*3-1,y+r()*1.2,r()<.4?'#a7653852':'#fff4c2c9',r()*1.32);
          }
        };
        const arc=(u,dist)=>{
          const t=1-u;
          const x=71*(1-t*t),y=174-110*t+16*t*t;
          const angle=Math.atan2(142*t,110-32*t);
          return [x+dist*cos(angle),y-dist*sin(angle)];
        };
        for(let j=0;j<7;j++){
          const a=j/7,b=(j+1)/7;
          block(arc(a,11),arc(b,11),arc(a,21),arc(b,21));
        }
        for(let j=0;j<6;j++){
          const y=174+j*28;
          block([82,y],[82,y+28],[91,y],[91,y+28]);
        }
        ledge(80,167,15,9,edge(167,9));
        line(82,176,82,342,'#884731',1.3);
      },d,1);
      p('M-7 62L0 56L7 62L5 82L0 85L-5 82Z',down(62,23,'#b77c4f','#f8d78f','#ffefbf'),wood);
      nail(0,72);
    }
    function windowFrame(x){
      at(x,0,()=>{
        for(const [w,col] of [[35,'#775043'],[32,'#f4c894'],[28,'#ffefc1'],[24,'#bd875d'],[21,'#8d5842'],[17,'#4e3143'],[12,'#874529'],[8,'#ce7d3f'],[5,'#61332b']])p(lancet,null,col,w);
        voussoirs();
        // 二つの尖頭と雫の形の小窓を組む。
        const frame='M-70 199Q-72 161 -35 139Q0 160 0 199V348M0 199Q0 160 35 139Q72 161 70 199M-71 204H71M-71 292H71M-35 140V348M35 140V348';
        for(const [w,col] of [[8,'#56313b'],[5.6,'#b76e38'],[1.4,'#ffe488']])p(frame,null,col,w);
        disc(0,130,21,'#338fbb','#632e30',3);
        disc(0,130,18,'#79e0df','#ffea95',1.8);
        for(let j=0;j<8;j++)at(0,130,()=>{
          p('M0 -1 Q-9 -6 0 -17 Q9 -6 0 -1','#f7cf65','#8f5429',1);
        },1,1,j*PI/4);
        disc(0,130,6,'#ffffff',brass);
        clip(lancet,()=>{
          poly([[-100,135],[60,89],[-13,354],[-92,353]],'#fff7bb29');
          poly([[74,92],[88,117],[27,351],[12,354]],'#ffffff5c');
          rect(-80,289,160,61,down(289,61,'#ffd5ae00','#fff2a396'));
        });
        rect(-82,342,164,12,edge(342,12),wood,1.5);
        ledge(-89,352,178,15);
        P.glow(c,-36,208,101,'#ffedaf',.22);
      });
    }
    function rafters(){
      // 梁に挟まれた天井を、教室の奥へ向かって短く折り上げる。
      poly([[-4,0],[1604,0],[1388,69],[212,69]],down(0,69,'#6a3431','#995132','#68332b'),ink);
      for(let i=0;i<31;i++){
        const q=i*48-25;
        line(q*1.25-192,0,q,69,'#45222ba9',1.5);
        line(q*1.25-191,0,q+1,69,'#f5ac5278',1);
      }
      grain(0,0,1600,50,false,.69);
      for(const x of [0,264,538,1062,1336,1600]){
        const u=(x-800)*1.29+800;
        poly([[u-22,-5],[u+22,-5],[x+16,62],[x-16,62]],'#4b2730',ink);
        poly([[u-17,-5],[u+14,-5],[x+10,59],[x-9,59]],chestnut(-5,66),ink,1.4);
        line(u,0,x,59,'#fbb565b8',1.6);
      }
      ledge(0,52,1600,22);ledge(0,73,1600,6,edge(73,6));
      for(const x of [87,487,1133,1487])shaft(x);
      for(const x of [487,1133]){
        for(const dir of [-1,1])at(x,59,()=>{
          p('M15 1H193L176 24Q85 37 22 148L15 132Z','#4f2730',ink,2);
          p('M19 2H181L173 18Q83 30 21 134Z',chestnut(2,135),wood);
          p('M23 97Q61 45 115 19H24Z','#59202b',ink);
          p('M31 77Q56 44 92 25Q61 29 31 25Z','#975236','#ecad5c',1.5);
          p('M19 124Q80 23 176 14',null,'#ffc765',2.1);
          for(let i=0;i<3;i++)nail(37+i*9,34,2);
        },(x<800?dir===1:dir===-1)?dir*.65:dir,1);
      }
    }

    function jar(x,y,w,h,col){
      at(x,y,()=>{
        const shape=choose([
          'M-4 -38H4V-30Q4 -26 10 -23C19 -19 16 -4 11 -1Q0 1 -11 -1C-16 -4 -19 -19 -10 -23Q-4 -26 -4 -30Z',
          'M-4 -38H4V-22L16 -4Q17 -1 12 -1L-13 -1Q-17 -1 -16 -4L-4 -22Z',
          'M-6 -38H6V-32L13 -27V-4Q13 -1 10 -1H-10Q-13 -1 -13 -4V-27L-6 -32Z']);
        ellipse(1,1,18,3,'#220c2059');
        p(shape,across(-15,30,'#417e8f','#f6ffff','#779aa4','#335567','#bee9df'),ink,1.6);
        clip(shape,()=>{
          rect(-18,-16,37,18,across(-15,30,mix(col,ink,.71),col,mix(col,ink,.35),col));
          ellipse(0,-16,16,3,mix(col,'#ffffff',.58));
          p('M-2 -26Q-11 -19 -9 -12L-13 -7Q-15 -21 -2 -26Z M10 -6L12 -12L13 -7Z','#ffffeee3');
          ellipse(-6,-7,2,2,'#fffdec');
          if(r()<.31){
            rect(-12,-16,24,8,'#fff0b9','#8f4640');
            rect(-6,-13,10,1,'#9b5a33');
          }
        });
        round(-8,-40,16,5,2,gold(-8,16),ink);
        rect(-6,-45,12,6,oak(-6,12),ink);
      },w/32,h/45);
    }
    function volumes(x,y,w,h){
      const hues=['#225572','#ac4531','#8c3135','#0f6662','#724660','#af6a2c','#233865'];
      let i=x,col;
      while(i<x+w-8){
        const a=6+r()*11,b=h*(.54+.4*r());
        if(!col||r()<.6)col=choose(hues);
        at(i,y,()=>{
          round(0,-b,a,b,2,across(0,a,mix(col,ink,.4),mix(col,'#ffe8a5',.25),col,mix(col,ink,.6)),ink,1);
          rect(1,-b+4,a-2,2,gold(0,a));rect(1,-8,a-2,2,gold(0,a));
          if(r()<.6){
            rect(2,-b*.74,a-4,b*.19,choose(['#ddbf8f','#51272c','#2c3f49']),'#d59953',.6);
          }else P.star(c,a*.45,-b*.56,a*.36,'#ffcf6f');
        },1,1,r()<.07?-.125:0);
        i+=a+.45;
      }
    }
    function apothecary(){
      // 壁付けの教材戸棚。
      rect(1176,120,284,351,'#441b2277');
      rect(1180,117,275,364,oak(1180,275),wood,2.2);
      for(const x of [1192,1328]){
        rect(x,141,117,226,down(141,212,'#2a1630','#4a2933','#924836'),ink,3);
        for(let j=1;j<3;j++){
          const y=208+71*j;
          rect(x,y-61,116,29,down(y-61,29,'#270c21b0','#36162800'));
          if((j===1&&x===1192)||(j===2&&x===1328))volumes(x+2,y,108,62);
          else for(let i=0;i<4;i++)jar(x+15+29*i,y,18+r()*12,31+r()*27,choose(['#ff9941','#abdd76','#43cacc','#ef6069','#a899f7']));
          ledge(x-3,y+1,122,10);
        }
      }
      for(const x of [1189,1254,1319,1384])for(let j=0;j<2;j++){
        const y=370+j*46;
        round(x,y,62,43,3,chestnut(y,43),ink);
        rect(x+4,y+5,54,33,null,'#c58843',.85);
        rect(x+16,y+11,30,10,'#f4d499',ink);
        for(let k=0;k<2;k++)line(x+21,y+14+k*3,x+24+r()*14,y+14+k*3,'#735332',.75);
        nail(x+31,y+28,4.3);
      }
      // 真鍮の天球儀をはめ込んだ棚の最上段。
      round(1188,138,259,71,3,down(138,71,'#301731','#644049'),ink,2);
      for(const x of [1197,1438])rect(x,140,6,65,gold(x,6),ink);
      for(let j=0;j<86;j++){
        const a=1202+r()*229,b=143+r()*56;
        P.star(c,a,b,.45+r()*2,'#ffd795bd');
      }
      at(1317,172,()=>{
        for(const [a,b,z] of [[100,17,.07],[71,24,-.22],[43,26,.16]]){
          ellipse(0,0,a,b,null,'#341b2b',3.3,z);
          ellipse(0,0,a,b,null,'#eeb464',1.85,z);
        }
        for(const [x,y,d,col] of [[0,0,16,'#ffb837'],[-93,-11,6,'#eb7154'],[-50,24,8,'#61cabe'],[44,7,7,'#77adce'],[83,-6,11,'#b18deb']]){
          disc(x,y,d,P.rg(c,x-d*.48,y-d*.47,.3,d*1.45,'#fffee9',col,mix(col,ink,.72)),ink,1.4);
          if(x===0){P.glow(c,x,y,29,'#ff9948',.5);P.star(c,-4,-5,8,'#ffffdd');}
          if(x===83)ellipse(x,y,19,3.3,null,'#ffdd87',1.7,-.44);
        }
      });
      for(const x of [1181,1310,1444]){
        const top=x===1310?217:135;
        rect(x,top,10,367-top,oak(x,10),ink,1);
        grain(x,top+10,9,349-top,true);
        for(const y of [top+12,342])rect(x-2,y,14,9,gold(x,10),ink);
      }
      ledge(1185,208,269,10);
      ledge(1173,108,286,19);ledge(1178,127,278,11,edge(127,11));
      ledge(1171,357,288,11);
      ledge(1177,461,280,21);
    }
    function drape(x,side){
      at(x,0,()=>{
        const cloth='M-33 -10H115Q79 118 47 177Q36 200 3 220Q33 244 50 330L28 349L4 337L-11 345L-35 323Z';
        p(cloth,across(-30,138,'#202641','#225568','#5fa6a3','#26707b','#153759','#317187'),ink,2);
        for(const i of [0,1,2,3]){
          at(0,0,()=>{
            const d='M18 0Q32 127 0 219Q19 89 6 0Z';
            p(d,'#11153668');
            p('M3 0Q16 110 -1 213',null,'#d7ffc782',2);
          },.82+i*.33,1,.08-i*.128);
        }
        p('M3 216Q21 296 27 344L17 342Z M-4 220L2 333L-15 341Z','#1b2e46c4');
        p('M-35 311L-11 334L5 327L26 339L48 320M98 0Q65 155 6 209',null,'#ffc967',3);
        p('M-30 202L15 215L13 227L-30 219Z',gold(-30,45),ink);
        p('M4 225Q45 239 38 266',null,'#ffd270',3);
        p('M38 257L45 267L48 286L27 287L32 267Z',gold(27,20),ink);
        nail(38,264,5);
      },side,1);
    }
    function botanical(){
      // 窓際の朝顔。茎と花は一度描いた向きを保つ。
      for(const x of [125,434]){
        const side=x===125?1:-1;
        at(x,0,()=>{
          const vine='M0 350Q-5 304 18 260T12 157Q0 120 49 87';
          p(vine,null,'#315442',3);
          const stem=(a,b,s)=>at(a,b,()=>{
            p('M0 0Q12 -29 29 -17Q29 -6 37 -1Q20 6 0 0Z',across(0,36,'#29614d','#5f9444','#adc74b'),'#304a33',1);
            p('M0 0L27 -11M13 -5L19 -15M20 -8L28 -6',null,'#c6eb81',.8);
          },s*.78,.72,r()*.37-.23);
          for(let i=0;i<27;i++){
            const t=i/26;stem(7+sin(t*8)*11+t*15,348-244*t,(.53+.6*r())*(i%3?1:-1));
          }
          for(let i=0;i<10;i++){
            const u=14+r()*23,v=128+r()*197,m=r()*4+5;
            ellipse(u,v,m,m,'#2f6da4','#405263',1.5);
            for(let j=0;j<5;j++)ellipse(u+m*.66*cos(j*TAU/5),v+m*.66*sin(j*TAU/5),m*.51,m*.55,'#70baf2','#86e4ff',.65);
            P.star(c,u,v,m*.8,'#fff6c2');
            disc(u,v,m*.23,'#eaa44b');
          }
        },side,1);
      }
    }
    function lamp(x,y,s){
      at(x,y,()=>{
        rect(-2,-230,4,193,gold(-2,4),ink);
        for(let i=-45;i>=-111;i-=11)ellipse(0,i,3.5,6.4,null,'#efa646',1.5);
        p('M-29 -12L-8 -30L0 -54L9 -30L29 -12L16 25L0 42L-16 25Z',gold(-29,58),ink,2);
        p('M-23 -11H23L14 22L0 27L-14 22Z',down(-11,38,'#ee9434','#fff7bc','#fffbd5','#ffa538'),wood,2);
        p('M-13 -12L-7 25M13 -12L7 25M-26 -10L-6 -32H7L26 -10',null,'#562634',2.5);
        round(-31,-16,62,6,2,edge(-16,6),ink);
        round(-17,22,34,6,2,edge(22,6),ink);
        nail(0,-35,6);nail(0,41,5);
        P.glow(c,0,4,79,'#ffbd54',.46);
      },s);
    }
    function seal(){
      // 円窓の本を、小さな二重環の天文器の中に収める。
      at(807,89,()=>{
        for(const sign of [1,-1])at(0,0,()=>{
          const shape='M36 19C74 -19 180 20 236 -30Q216 19 139 13Q178 16 204 9Q182 35 113 27C65 20 66 40 37 38Z';
          p(shape,edge(-30,75),wood,2);
          p('M39 29C77 -8 172 26 221 -13Q198 11 116 9C82 8 59 22 39 29Z','#355c76',brass);
          p('M57 27Q73 12 115 14L181 20C132 33 103 7 57 27Z','#fff2ab',brass);
          for(const [x,y] of [[78,15],[128,7],[167,5],[197,-2]])nail(x,y,3.3);
          P.star(c,230,26,8,'#f7b446');
        },sign,1);
        for(let i=0;i<16;i++)at(0,0,()=>{
          const h=i%2?58:72;
          poly([[0,-h],[7,-40],[-7,-40]],gold(-7,14),wood,1.5);
        },1,1,TAU*i/16);
        disc(0,0,53,gold(-53,106),wood,2);
        disc(0,0,48,'#1f445e',brass,1.5);
        disc(0,0,42,P.rg(c,7,-17,0,55,'#5fb6be','#346092','#182446'),'#f9b957',1);
        for(let j=0;j<28;j++)nail(45*cos(j*TAU/28),45*sin(j*TAU/28),1.6);
        for(let j=0;j<12;j++)at(0,0,()=>{
          p('M0 -41L9 -28L0 -21L-9 -28Z',j%2?'#2d8aa4':'#3583cc','#ebaf53');
          P.star(c,0,-32,j%3?3:7,'#fff8ae');
        },1,1,j*TAU/12);
        for(const sign of [1,-1])at(0,0,()=>{
          p('M0 -11Q12 -22 31 -18V19Q15 16 0 22Z','#f5af36',ink,1.6);
          p('M0 -13Q15 -22 28 -20V15Q14 13 0 19Z',across(0,28,'#db9563','#fff7ad','#fff9da','#e6c183'),wood,1.5);
          for(let j=0;j<5;j++)p('M5 '+(-11+j*5)+'q8 -4 17 -3',null,'#ab6241',1.15);
        },sign,1);
      });
    }

    function board(){
      const pale='#fff7d1',chalk='#fff9dc',lemon='#ffd976';
      // 黒板の上桟、粉受け、板書の順。消した跡と書き直した線はずらす。
      round(532,139,568,238,9,'#52233966');
      round(527,131,564,237,7,oak(527,564),ink,2.5);
      round(534,138,550,225,5,null,'#ffcf69',1.2);
      ledge(517,126,583,14);
      ledge(528,139,561,5,edge(139,5));
      grain(530,138,13,218,true);
      grain(1076,138,12,220,true);
      const slate=P.rg(c,668,262,18,405,'#387470','#236264','#175152','#134248','#0c313b');
      round(545,145,528,207,3,slate,ink,2);
      for(let j=0;j<450;j++){
        const x=554+r()*461,y=164+r()*171;
        line(x,y,x+r()*52,y+r()*16-11,choose(['#fff9d308','#609e8b19','#51bab609','#4ed2a805']),r()*12);
      }
      rect(546,146,526,23,down(146,23,'#17203887','#122b3900'));
      rect(547,147,521,203,null,'#ffd465',1.2);
      rect(554,154,506,189,null,'#ffd4657f',.91);
      for(let i=0;i<950;i++){
        const x=554+r()*508,y=155+r()*193;
        rect(x,y,.45+1.5*r(),1.85*r(),choose(['#ffffff2c','#1033375c','#77e0bc4d']));
      }
      for(const x of [536,1082]){
        for(const y of [143,354])nail(x,y,4);
        for(const y of [160,329])p('M'+x+' '+y+'l4 8 -4 8 -4 -8Z',gold(x-4,8),wood);
      }
      ledge(519,353,581,19);ledge(527,373,565,6);
      for(const [i,col] of [chalk,'#ff9a8a','#c0f4b5','#91d9fd'].entries()){
        round(601+i*34,346+i%2,23+8*r(),6,2,col,'#412738',1.2);
        rect(602+i*34,347,11,2,'#fffad580');
      }
      round(959,337,66,15,4,'#586886',ink,1.7);
      round(958,337,68,6,2,'#c77035',ink,1);
      for(let i=0;i<86;i++)rect(583+463*r(),349-6*r(),r()*4,.5+1.8*r(),'#ffffd77a');
      function scratch(d,col=chalk,w=2){
        p(d,null,col,w);
        at(.85,.9,()=>p(d,null,col+'6b',w*.62));
      }
      c.textAlign='center';c.textBaseline='middle';
      c.font=P.font(22,700,'"Yu Mincho","Hiragino Mincho ProN",serif');
      c.fillStyle=pale;c.fillText('言葉は、ならべた順に 聞かれる',807,180,391);
      scratch('M629 198Q814 194 983 198',lemon,1.6);
      scratch('M770 201L887 202',lemon,1.1);
      for(let i=0;i<2;i++){
        const y=235+i*67;
        at(809,y,()=>{
          // 「どれを」「どうする」の手前、同じ石に二種類の語順で問いかける。
          scratch('M-164 10L-158 -7L-145 -15L-122 -12L-114 -1L-113 11L-126 15L-155 15Z M-158 -7L-137 -3L-122 -12M-137 -3L-142 12 M-165 20L-116 19');
          scratch('M-98 -5H-80M-98 1H-80M-85 -11L-72 -2L-85 7',lemon,2.3);
          for(let j=0;j<2;j++){
            const k=(i+j)%2,key=k?'ak':'ig',tone=k?'#8edfff':'#ff9377',x=j*88-34;
            at(x,0,()=>{
              ellipse(0,0,27.1,26.2,null,'#e0fff6a0',1.45,.37);
              ellipse(1,-.4,26.8,27.5,null,'#ffffff5a',.84,-.1);
              P.glyph(c,key,.7,-.5,43,tone,3.1,.34);
              P.glyph(c,key,0,0,43,tone,2.15);
            },1,1,(r()-.5)*.19);
          }
          scratch('M1 1H17M12 -5L20 1L12 8M92 -4H123M91 2H123M115 -10L127 0L115 10',lemon,2.2);
          // 先に答えを書かず、二つの問いを残す。
          scratch('M144 -8Q145 -17 155 -17C167 -17 169 -3 159 1Q154 3 154 7 M154 14V15',pale,3.4);
        },1,1,i?.011:-.009);
      }
      // 余白の落書き。モルテン先生のパンと、空を飛ばすための羽根。
      at(598,265,()=>{
        scratch('M-16 -6Q-25 -19 -36 -15Q-35 -7 -29 -4L-32 -3Q-30 7 -17 7M18 -9Q24 -27 39 -29Q38 -19 32 -16L36 -16Q35 -7 21 -2',chalk,1.3);
        scratch('M-23 6C-29 -8 -2 -18 12 -15C27 -11 23 6 15 9Q-7 18 -23 6Z M-13 -8Q-5 -5 -6 2 M-4 -13Q4 -10 4 -3 M5 -14Q12 -11 12 -4',lemon,1.8);
        P.glyph(c,'ruf',3,38,29,'#a4f6cd',1.7);
      },.96,.96,-.21);
      at(1014,260,()=>{
        scratch('M-7 -29C5 -22 -20 -19 -5 -11 M6 -36C21 -26 -3 -21 7 -14 M-17 -5L17 -6L13 10Q3 19 -12 14Z M-14 1L15 0 M17 -2Q36 -9 22 5L14 8 M-22 18L23 17M-16 22L8 21',chalk,1.8);
        P.star(c,-19,-25,6,lemon);
        P.star(c,21,-32,3,pale);
      },1,1,.16);
      for(const x of [574,1039])for(const y of [172,319])P.star(c,x,y,7,lemon);
    }
    function floorboards(){
      rect(0,488,1600,417,'#704030');
      const vp=277, scale=y=>(y-vp)/(488-vp);
      const point=(u,y)=>[800+u*scale(y),y];
      let y=489;
      while(y<901){
        let u=-835/scale(y)-122*r();
        const h=13.3*scale(y)**1.68,b=y+h;
        while(u<852/scale(y)){
          const w=72+192*r(),d=1/scale(y);
          const tone=mix('#ba6741','#ffd384',r()*.45+.26);
          const shape=new Path2D();
          shape.moveTo(...point(u,y));shape.lineTo(...point(u+w,y));shape.lineTo(...point(u+w,b));shape.lineTo(...point(u,b));shape.closePath();
          c.fillStyle=down(y,h,mix(tone,'#fff6ca',.16),tone,mix(tone,'#782139',.065));c.fill(shape);
          c.strokeStyle='#784234';c.lineWidth=.5+.47*scale(y);c.stroke(shape);
          clip(shape,()=>{
            line(...point(u+d,y+1),...point(u+w-d,y+1),'#ffe6a5e5',1.1);
            line(...point(u+d,b-1),...point(u+w,b-1),'#6f2b2877',1.25);
            for(let j=0;j<w*h/99;j++){
              const v=y+r()*h,u0=u+w*r()*.85,size=5+r()*w*.45;
              const tint=choose(['#fff8bf54','#fdc78d4f','#a0552e26','#7f381428']);
              poly([point(u0,v),point(u0+.72*size,v+r()),point(u0+size,v+r()*.78),point(u0+size*.4,v+1.95*r())],tint);
              if(j===3&&r()<.38)ellipse(...point(u0,v),8*scale(y),1.8,null,'#7739234b',1.1);
            }
            for(let i=0;i<2;i++){
              const sx=u+(i?w-2:3),sv=y+h*.57;
              ellipse(...point(sx,sv),1.5*scale(y),.9,'#8a5235');
            }
          });
          u+=w;
        }
        y=b;
      }
      rect(0,489,1600,54,down(489,54,'#4c192e83','#81361d24','#76262000'));
      rect(0,490,1600,411,P.rg(c,445,552,7,1252,'#ffeab44a','#fff4cd33','#9126471c'));
    }
    // 長く伸ばして挽き板にする小さな繊維模様。乱数から描き起こす。
    function oakTint(){
      const side=192;
      const tile=P.canvas(side,side),ctx=tile.getContext('2d');
      const pixel=ctx.createImageData(side,side),a=pixel.data;
      const raw=Float32Array.from({length:4096},()=>r()-.5);
      const lut=(x,y)=>(raw[(x&63)+64*(y&63)]);
      const sample=(a,b)=>{
        const x=floor(a),y=floor(b),i=a-x,j=b-y;
        return ((1-i)*lut(x,y)+i*lut(x+1,y))*(1-j)+((1-i)*lut(x,y+1)+i*lut(x+1,y+1))*j;
      };
      for(let y=0;y<side;y++){
        const phase=TAU*y/side;
        for(let x=0;x<side;x++){
          const u=x/side,v=y/side,bend=sample(u*4,v*4),pipe=sample(u*16,v*32);
          const t=.6*sample(u*8,v*64)+.51*pipe+.26*sin(phase*54+19*bend+1.5*pipe)+.45*(r()-.5);
          const i=4*(side*y+x);
          a[i]=t>0?255:89;a[i+1]=t>0?245:32;a[i+2]=t>0?198:29;a[i+3]=Math.abs(t)*(t>0?68:38);
        }
      }
      ctx.putImageData(pixel,0,0);
      const grain=c.createPattern(tile,'repeat');
      grain.setTransform(new DOMMatrix().scale(2.8,1.1));
      rect(0,490,1600,410,grain);
      // 木目と直角の反射。明度の低い場所を少し冷たくする。
      rect(0,490,1600,410,across(0,1600,'#72273726','#ffdf8a1e','#fff8ba18','#c05b3217','#48184032'));
      for(let j=0;j<2;j++){
        const x=275+j*211;
        rect(x-222,500,428,400,P.rg(c,x,654,24,201,'#fffddc37','#fef2a920','#ffe69400'));
      }
    }
    function marquetry(){
      // 床の象嵌は視点を下げ、遠近で奥側を圧縮。
      const map=(x,y)=>{
        const z=1/(1-y/1680);
        return [800+x*z,277+381*z];
      };
      const polar=(a,radius)=>map(radius*cos(a),radius*sin(a));
      function ring(radius,tone,w){
        const q=Array.from({length:181},(_,i)=>polar(i*TAU/180,radius));
        P.line(c,q,tone,w);
      }
      const stain='#923c265d',ivory='#ffeba07e',dark='#7934218f';
      for(const [d,f,w] of [[536,dark,2],[528,stain,6],[512,dark,1.5],[472,dark,2],[469,ivory,1.8],[461,stain,3],[235,stain,2],[229,ivory,2],[99,stain,3]])ring(d,f,w);
      for(let j=0;j<48;j++){
        const a=TAU*j/48,b=TAU/48;
        poly([polar(a-b*.5,492),polar(a,510),polar(a+b*.5,492),polar(a,475)],j%3?stain:'#72372f85',ivory,1.2);
        if(j%3)continue;
        const h=j%6?304:426;
        poly([polar(a,h),polar(a-.24,96),polar(a,156),polar(a+.24,96)],stain,'#f4dda05e');
        poly([polar(a,h),polar(a-.24,96),polar(a,156)],ivory);
        poly([polar(a+.196,217),polar(a,420),polar(a+.196,254),polar(a+.392,420)],'#863e211f',stain,.95);
      }
      for(let i=0;i<8;i++){
        const a=TAU*i/8;
        poly([polar(a,88),polar(a-.43,31),polar(a+PI,22),polar(a+.43,31)],stain,ivory);
      }
    }

    function sideWall(){
      for(const sign of [1,-1])at(sign===1?0:1600,0,()=>{
        poly([[0,-5],[87,58],[86,485],[0,522]],oak(0,86),ink,2);
        for(let i=0;i<4;i++){
          const x=i*22;line(x,5,x,522-x*.44,'#482025',1.3);
          line(x+3,5,x+3,521-x*.44,'#ec995395',2.4);
        }
        for(const y of [126,364,459])poly([[0,y*1.18-45],[89,y],[89,y+15],[0,y*1.18-29]],chestnut(y-6,42),ink);
        poly([[0,516],[89,484],[89,492],[0,525]],'#361625',ink);
      },sign,1);
    }
    function notebook(){
      at(0,0,()=>{
        c.transform(1,0,-.34,.55,0,0);
        round(-136,-81,272,181,7,'#431a267e');
        round(-134,-88,271,180,6,'#693d30',ink,3);
        for(const d of [1,-1])at(0,0,()=>{
          p('M0 -77Q38 -100 122 -87L128 76Q58 65 0 86Z',down(64,28,'#fedc98','#e5934b','#b67342'),wood,2);
          for(let i=0;i<4;i++)p('M0 '+(83-i*4)+'q55 -21 127 -11',null,'#fffabb',1.4);
          p('M0 -80Q33 -111 122 -89L122 58Q42 46 0 73Z',across(0,120,'#d28b4a','#fff0bf','#fffbde','#f5cb85'),wood,1.5);
          p('M9 -77Q32 -99 114 -82V52Q46 40 9 63Z',null,'#bf8656',1.8);
          for(let i=0;i<14;i++){
            if(d===1&&i<8)continue;
            let x=17;
            while(x<102){
              const w=Math.min(107-x,3+15*r());
              const y=-74+9*i+(x-60)**2*.005;
              line(x,y,x+w,y+(x-60)*.092,'#7a3b34',1+r()*1.5);
              x+=w+2+4*r();
            }
          }
          if(d===1){
            for(const a of [25,29,33])disc(63,-45,a,null,'#9f5439',1.5);
            P.glyph(c,'ruf',63,-45,39,'#236c6b',2.3);
          }
        },d,1);
        p('M0 20Q3 64 17 115L6 105L-2 116Q-7 85 0 20Z','#af2339',wood);
      },.84,.84,-.08);
    }
    function quill(tilt){
      ellipse(7,6,36,9,'#380e2463');
      p('M-18 -31H18L25 -20L21 3Q0 10 -21 3L-25 -20Z',across(-25,50,'#2f4351','#6095a0','#122940','#081129','#41768c'),ink,2);
      round(-19,-39,38,11,4,gold(-19,38),ink,2);
      ellipse(0,-38,18,4,'#37344f','#ffe9ae',1.5);
      p('M-18 -22L-12 -26L-14 -6L-18 -5Z','#b6ebed');
      nail(0,-15,6);
      c.save();c.translate(0,-39);c.rotate(tilt);c.translate(0,39);
      p('M0 -39Q4 -72 44 -153',null,'#f9c775',4);
      p('M9 -72Q4 -113 20 -139L21 -125Q29 -154 70 -174Q63 -140 41 -123L52 -128Q45 -107 27 -99L35 -100Q24 -76 9 -72Z',P.lg(c,20,-130,47,-111,'#fff9d8','#fff6be','#e4bc8b','#bc7145'),wood,1.5);
      p('M9 -72Q24 -123 65 -168',null,'#8b4131',1.4);
      for(let j=0;j<19;j++){
        const t=j/19,x=10+25*t+29*t*t,y=-76-90*t;
        line(x,y,x+13*sin(t*PI),y-6,'#b96d326b',1.1);
        line(x,y,x-3,y-10*sin(t*PI),'#c1814e77',1);
      }
      c.restore();
    }
    function exercise(){
      // 金箔の教則本。左右の机を描き分ける。
      at(0,0,()=>{
        c.transform(1,0,-.24,.52,0,0);
        round(-81,-70,174,181,8,'#36182570');
        round(-80,-80,166,187,3,'#712739',ink,2);
        rect(-74,68,153,31,down(68,31,'#fff4bf','#d59956','#ffcf81'),ink);
        for(let v=85;v<97;v+=3)line(-68,v,74,v,'#884434',1);
        round(-82,-93,171,173,4,across(-82,171,'#512234','#a64140','#b4533a','#862837'),ink,2);
        rect(-64,-86,142,159,null,'#dba151',3);
        rect(-59,-80,131,147,null,'#fadc6b');
        for(const u of [-54,66])for(const v of [-74,61])P.star(c,u,v,9,'#ffcf70');
        const x=7,y=-7;
        for(const a of [47,42,30])disc(x,y,a,null,'#ffe483',2);
        P.star(c,x,y,41,'#ffc45e',PI*.25);
        P.star(c,x,y,41,'#ffe88b');
        disc(x,y,19,'#215968','#ffe483',2);
        P.star(c,x,y,17,'#ffd754');
        p('M39 82L39 132L30 123L20 132L20 82Z','#20667a',wood,2);
        poly([[-80,-93],[-68,-93],[-68,80],[-80,80]],gold(-80,12),ink,1.4);
        for(const v of [-71,45])rect(-83,v,19,9,edge(v,9),ink);
      },1,1,.1);
    }
    function desk(sign,far){
      // 手前の机は視線に合わせて天板・小口・脚を遠近別に組む。
      const x=sign>0?0:1600;
      at(x,far?576:754,()=>{
        const h=190;
        for(const u of [230,299]){
          rect(u-10,18,25,h,oak(u-10,25),ink,2);
          grain(u-8,24,20,h-20,true);
          for(const v of [61,147])ledge(u-14,v,32,12);
        }
        panel(-20,16,329,75);
        ledge(-16,80,330,14);
        ledge(-13,16,338,31,chestnut(16,31));
        for(const u of [218,281])nail(u,31,4.4);
        poly([[329,17],[228,-67],[228,-46],[329,46]],'#75412b',wood,2);
        poly([[-15,-72],[232,-72],[330,18],[-15,18]],down(-70,93,'#a55831','#cd7c45','#ecac61','#ce703c'),ink,2);
        c.beginPath();c.moveTo(0,-71);c.lineTo(231,-71);c.lineTo(329,16);c.lineTo(0,16);c.closePath();
        clip(null,()=>{
          grain(0,-70,325,91,false,1.6);
          for(const u of [-41,-11])line(0,u,330,u,'#61312f91',1.7);
        });
        line(0,15,326,15,'#ffe99c',3.2);
        line(231,-71,328,16,'#ffd776',2.4);
        if(far&&sign>0){
          for(let i=0;i<3;i++){
            const tint=['#7a3d47','#164d63','#c27137'][i];
            round(40+i*6,-27-i*14,119-i*9,16,2,tint,ink,1.7);
            rect(49+i*6,-24-i*14,105-i*9,10,down(-24-i*14,10,'#c07850','#fff2ba','#e8bc81'),wood);
            poly([[37+i*6,-26-i*14],[20+i*6,-37-i*14],[139-i*3,-37-i*14],[155-i*3,-26-i*14]],tint,ink);
          }
        }else if(far){
          at(109,-11,notebook,-.54,.54);
        }else if(sign===1){
          at(168,-22,notebook,.91);
          at(41,-16,()=>quill(-.26),.78);
        }else{
          at(171,-26,exercise,.87);
          at(57,-21,()=>quill(.13),.8);
        }
      },sign*(far?.396:1.13),far?.6:1.12);
    }
    function light(){
      // 左窓の光は机の奥側と宿題の上にだけ映す。人物を横切る帯を床に置かない。
      for(const [a,b,w] of [[103,290,120],[248,411,33],[305,483,89],[411,578,41]]){
        const q=(b-a)/358,dx=w/(1+q*q);
        const tint=P.lg(c,a,130,a+dx,130-dx*q,'#ffcf6700','#f7ea8d1e','#fff3b72d','#fef2b322','#ffde7600');
        poly([[a,130],[a+w,130],[b+w,488],[b,488]],tint);
      }
      for(const [x,w] of [[4,101],[469,46],[1110,43],[1465,128]]){
        rect(x,0,w,490,across(x,w,'#62302200','#ffc98f1b','#ffe6ae1f','#4a112700'));
      }
      for(const [x,y,w] of [[39,369,428],[1189,108,238],[523,353,570],[22,54,1078],[1176,357,288],[136,468,823]]){
        for(let i=0;i<47;i++){
          const u=x+r()*w,v=y+1+4*r();
          line(u,v,Math.min(x+w,u+r()*40),v+r()*1.2,'#fff5bf59',.39+r()*.74);
        }
        const m=x+(.145+r()*.51)*w;
        line(x,y+1,x+w,y+1,across(x,w,'#ffe0a100','#fff8b4','#fff59f00','#ffe89d73','#ffe5a200'),1.6);
        P.glow(c,m,y+2,26,'#ffd584',.27);
      }
      rect(82,350,394,141,down(350,141,'#49142500','#f9b03d1c','#913d2109'));
      // 奥の机の下と壁際に限って弱い接地色を加える。
      for(const x of [0,1600])at(x,695,()=>{
        c.scale(1,.22);disc(0,0,216,P.rg(c,0,0,40,216,'#64312e96','#582d2a44','#48102700'));
      });
    }
    function ambience(){
      c.save();c.globalCompositeOperation='screen';
      rect(0,0,715,647,P.rg(c,238,221,31,410,'#ffe9a133','#ffd6681c','#fc892000'));
      rect(0,479,391,421,P.rg(c,166,699,5,219,'#fffcb44c','#ffdc9430','#ec780200'));
      for(let i=0;i<66;i++){
        const x=117+446*r(),y=105+330*r();
        disc(x,y,.55+1.35*r(),'#fff5c47a');
      }
      c.restore();
      rect(0,0,1600,900,P.rg(c,786,364,498,952,'#41223900','#4916310c','#320e215c'));
    }
    return {walls,sideWall,view,windowFrame,rafters,apothecary,botanical,board,seal,
      drape,lamp,floorboards,oakTint,marquetry,desk,light,ambience};
  }
  const job=(seed,fn)=>c=>{
    c.save();
    c.lineJoin=c.lineCap='round';
    try{fn(painter(c,seed));}finally{c.restore();}
  };
  return {
    back:()=>[job(396,a=>a.walls()),job(992,a=>a.view(195)),job(137,a=>a.view(376))],
    mid:()=>[
      job(609,a=>a.floorboards()),job(5937,a=>a.oakTint()),job(753,a=>a.marquetry()),
      job(462,a=>a.sideWall()),job(108,a=>a.windowFrame(195)),job(109,a=>a.windowFrame(376)),
      job(540,a=>a.rafters()),job(531,a=>a.apothecary()),job(213,a=>a.botanical()),
      job(732,a=>a.board()),job(667,a=>a.seal()),
      job(808,a=>{a.drape(0,1);a.drape(1600,-1);a.lamp(71,146,.94);a.lamp(1528,147,.94);}),
      job(240,a=>a.light()),job(177,a=>{a.desk(1,true);a.desk(-1,true);})
    ],
    front:()=>[
      job(593,a=>a.desk(1,false)),job(691,a=>a.desk(-1,false)),job(988,a=>a.ambience())
    ]
  };
})(HV.pen);
