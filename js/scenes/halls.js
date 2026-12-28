/* ハルヴェルンの奥の部屋。輪郭はセピア、光は建具の面に受ける。
 * 作画時計とゲーム進行を分離し、同じ部屋なら同じ蔵書・石目・葉脈を生成する。 */
(function(H){
  'use strict';
  const P=H.pen,{mix}=P,{PI,sin,cos}=Math;
  const gold='#ffdc82',ink='#32213a',cream='#ffefbd';
  function paint(c,id){
    let seed=817;
    const r=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
    const rect=(x,y,w,h,f)=>{c.fillStyle=f;c.fillRect(x,y,w,h);};
    const lg=(...q)=>P.lg(c,...q),v=(y,h,...a)=>lg(0,y,0,y+h,...a),hz=(x,w,...a)=>lg(x,0,x+w,0,...a);
    const e=(...q)=>P.e(c,...q),path=(...q)=>P.p(c,...q),poly=(...q)=>P.poly(c,...q),rule=(...q)=>P.line(c,...q);
    const at=(x,y,s,f,a=0)=>P.at(c,x,y,s,a,f),clip=(d,f)=>{c.save();c.clip(P.path(d));f();c.restore();};
    const mirror=f=>{f();at(1600,0,[-1,1],f);};
    const dark=id==='ruin1'||id==='ruin2',warm=id==='lounge';
    const metal=(x,w)=>hz(x,w,'#58303b','#d5873c','#fff1a1','#d79041','#804246');
    const beam=(x,y,w,h,tone=0)=>{
      const a=[['#3f2330','#cd8051','#97513c','#532736'],['#7c4839',cream,'#db9d56','#96533a'],['#201c38','#a89eb6','#56516e','#282641']][tone];
      rect(x,y,w,h,v(y,h,...a));rect(x,y,w,1.4,a[1]);rect(x,y+h,w,2,ink);
      if(h>13){rect(x,y+h*.64,w,1.6,ink);rect(x,y+h*.64+2,w,1.2,a[1]);}
    };
    function wall(a,b,h){
      rect(0,0,1600,h,a);
      for(let j=0;j<h;j+=28){
        let x=-r()*66;
        while(x<1600){
          const w=34+53*r(),tone=mix(a,b,.16+r()*.84);
          rect(x,j,w-1.45,26.8,v(j,27,mix(tone,cream,.09),tone,mix(tone,ink,.1)));
          rect(x,j,w-1,1,'#fff6c53a');
          for(let n=0;n<12;n++)rect(x+r()*(w-9),j+r()*26,1+r()*8,r()+.4,r()<.5?'#fff7cd22':'#3c143322');
          x+=w;
        }
      }
    }
    function floor(y,base,edge){
      const van=y-217,f=(x,b)=>800+(x-800)*(b-van)/217;
      rect(0,y,1600,900-y,edge);
      let a=y,off=0;
      for(let j=0;a<900;j++){
        const b=a+12.5*((a-van)/217)**1.84;
        for(let x=-100+off;x<1740;x+=99){
          const u=f(x,a),w=f(x+99,a),i=f(x,b),m=f(x+99,b);
          if(w<0||u>1600)continue;
          const tone=mix(edge,base,.62+r()*.38);
          poly([[u+.7,a],[w-.5,a],[m-1,b-1],[i+.7,b-1]],v(a,b-a,tone,mix(tone,ink,.13)));
          rule([[i+1,b-1],[u+1,a+.6],[w-1,a+.6]],'#fffad23d',1.3);
          for(let d=0;d<9;d++){
            const Y=a+r()*(b-a),X=f(x+r()*75,Y);
            rect(X,Y,1+20*r(),.35+r(),d%3?'#32213c12':'#ffeac826');
          }
        }
        off=off?0:49.5;a=b;
      }
      rect(0,y,1600,460,v(y,430,'#35153148','#fff3a710','#1a113650'));
      beam(0,y-13,1600,12,dark?2:0);
    }
    function pillar(x,y,h,w,t=0){
      const a=t===0?['#513034','#c38658','#fff1c8','#e4ba83','#b58862','#6b4142']:
        t===1?['#281228','#804032','#d08349','#7a3c2c','#61302d','#24172a']:['#171931','#5b587b','#bcb8be','#777498','#393756','#17192c'];
      rect(x-w/2,y,w,h,hz(x-w/2,w,...a));
      for(let i=-2;i<=2;i++){
        const X=x+i*w*.16;
        rect(X-1,y,w*.075,h,'#29132d34');rect(X,y,1.2,h,'#ffe3b045');
      }
      for(const b of [0,1]){
        at(x,y+h*b,[1,b?-1:1],()=>{
          beam(-w*.78,0,w*1.56,10,t===2?2:1);
          poly([[-w*.72,10],[w*.72,10],[w*.45,37],[-w*.45,37]],hz(-w*.62,w*1.24,...a),ink,1.7);
          for(let i=-1;i<=1;i++)at(i*w*.36,12,w/52,()=>path('M0 21Q-13 6 -6 1Q0 -3 0 6Q2 -2 8 1Q14 7 0 21',t===2?'#6b6b91':'#dfa454',ink,1.4));
          for(const [u,z] of [[35,7],[45,3]])beam(-w*.58,u,w*1.16,z,t===2?2:1);
        });
      }
      at(x,y+h*.43,Math.min(1,w/36),()=>{
        path('M0 -26L11 0L0 26L-11 0Z',metal(-11,22),ink,1.3);
        path('M0 -14L5 0L0 14L-5 0Z',t===2?'#6bbfcd':'#176573',ink,1);
        P.star(c,-2,-4,4,cream,0);
      });
    }
    const arch=(w,h)=>'M'+(-w)+' '+h+'V0Q'+(-w)+' '+(-w*.71)+' 0 '+(-w*1.22)+'Q'+w+' '+(-w*.71)+' '+w+' 0V'+h+'Z';
    function lancet(x,y,w,h,night=false){
      at(x,y,1,()=>{
        const d=arch(w,h);
        for(const [a,b] of [[ink,25],['#bd8859',21],['#ffe9b2',15],['#995642',11],[ink,7]])path(d,null,a,b);
        path(d,v(-w,w+h,...(night?['#112752','#3563a0','#99789a']:['#489fda','#9be7fc','#fff7c6'])));
        clip(d,()=>{
          for(let i=0;i<61;i++)e((r()-.5)*2*w,(r()*1.4-.7)*h,night?1:19*r(),night?1:6*r(),night?cream:'#fff9d872');
          for(let j=0;j<3;j++){
            for(let X=-w;X<w;X+=7){
              const z=h*(.48+.18*j)+sin(X*.03+x)*12;
              e(X,z+48,19,48+r()*16,(night?['#354575','#26395c','#152941']:['#7fc2c1','#50a57c','#91ba4e'])[j]);
            }
          }
          for(let i=-10;i<=10;i++){
            rule([[-w,i*43],[w,i*43+w*2]],'#63455b75',1.3);
            rule([[w,i*43],[-w,i*43+w*2]],'#63455b75',1.3);
          }
          for(const a of [-1,1]){
            const t=w*.49;
            at(t*a,12,1,()=>path(arch(t,h),null,'#513948',7));
            rect(a*w*.52,38,3.5,h,'#5f4442');
          }
          rect(-3,6,7,h,metal(-3,7));rect(-w,h*.55,w*2,6,metal(-w,2*w));
          e(0,-w*.57,w*.26,w*.26,'#367db0',ink,6); e(0,-w*.57,w*.25,w*.25,null,gold,3);
          P.star(c,0,-w*.57,w*.25,cream,0);
        });
        beam(-w-16,h,w*2+32,14,1);
        if(!night)P.glow(c,-w*.5,21,w*1.65,'#fffac9',.46);
      });
    }
    function stacks(x,y,w,n,pale=false){
      const h=58*n;
      rect(x,y,w,h,'#1e1426');
      for(let j=0;j<n;j++){
        const Y=y+58*(j+1)-7;
        for(let X=x+5;X<x+w-12;){
          const t=5+11*r(),b=26+r()*23,d=r()<.08?-.23:0;
          const col=(pale?['#81778b','#856255','#827061','#786f7e','#594853','#bea991']:['#bc5442','#416677','#42614e','#cc9558','#77373a','#875278'])[r()*6|0];
          at(X,Y,1,()=>{
            P.rr(c,0,-b,t,b,2,hz(0,t,mix(col,ink,.7),col,mix(col,ink,.36)),ink,.9);
            if(pale){
              poly([[1,-b+5],[t-1,-b+6+r()*4],[t-2,-8],[t*.36,-4],[1,-8-r()*6]],mix(col,'#e5d2ba',.3+r()*.3));
              for(let m=0;m<5;m++)rect(r()*t,-b+r()*b,3,.7,'#ffe3cd68');
            }else{
              for(const v of [4,b-8,b-5])rect(1,-v,t-2,1.4,gold);
              if(t>10)P.star(c,t/2,-b*.55,3,cream);
            }
          },d);
          X+=t+1+(d?10:0);
        }
        rect(x,y+j*58,w,51,v(y+j*58,48,'#1a0f34bc','#4a224000','#250d2633'));
        beam(x-3,Y,w+6,7,pale?2:0);
      }
      beam(x-8,y-10,w+16,12,pale?2:0);
      for(const X of [x,x+w])pillar(X,y,h,16,pale?2:1);
    }
    function seal(x,y,r,col){
      at(x,y,r/100,()=>{
        e(0,0,100,100,col,ink,8);
        for(let i=0;i<24;i++){
          c.rotate(PI/12);
          path('M0 -96L-10 -81L0 -68L10 -81Z',i%2?'#338aaa':'#28617e',gold,1.4);
          if(i%3===0)path('M0 -71Q-32 -58 0 0Q32 -58 0 -71',i%6?'#378ba9':'#235992',gold,2);
        }
        for(const R of [99,93,71,68])e(0,0,R,R,null,gold,R===99?5:2.2);
        P.star(c,0,0,53,gold,0);P.star(c,0,0,31,cream,PI/4);
      });
    }
    function runner(col){
      const q=x=>800+x;
      function lane(w,color){
        poly([[q(-w),445],[q(w),445],[q(2.92*w),900],[q(-2.92*w),900]],color);
      }
      for(const [w,a] of [[177,ink],[173,gold],[170,col],[161,gold],[159,col],[152,'#ffdf8899'],[150,col]])lane(w,a);
      for(let i=0;i<17;i++){
        const y=449+10*i+i*i*1.15,t=(y-445)/455;
        for(const a of [-1,1])P.star(c,800+a*(1+1.92*t)*148,y,3+5*t,gold,0);
      }
      rect(0,445,1600,455,v(445,455,'#49233c36','#d2845409','#25153980'));
    }
    function hall(){
      wall('#885842','#ffdcac',453);
      floor(442,'#f7d697','#945349');
      runner('#933445');
      const shades=['#bd4144','#3576b0','#76448b','#1c957f','#e5a039','#a32f62'];
      for(const X of [106,273,1327,1494])lancet(X,205,66,157);
      for(let j=0;j<3;j++){
        const a=42+j*49;
        path('M0 '+(211-j*50)+'Q295 '+(7-j*30)+' 800 '+(a-145)+'Q1305 '+(7-j*30)+' 1600 '+(211-j*50),null,ink,25);
        path('M0 '+(211-j*50)+'Q295 '+(7-j*30)+' 800 '+(a-145)+'Q1305 '+(7-j*30)+' 1600 '+(211-j*50),null,'#9b4d35',21);
      }
      mirror(()=>{
        for(const x of [20,187,356,497])pillar(x,92,350,x===356?43:31);
        for(const w of [35,26,20,12])path('M350 159Q380 38 800 -45',null,({35:ink,26:'#ac6648',20:'#ebbc78',12:'#783a31'})[w],w);
        poly([[0,416],[298,399],[460,415],[590,444],[0,521]],'#522036',ink,2);
        for(let j=0;j<5;j++){
          const y=402+j*14;
          poly([[0,y],[297,398+j*8],[462,413+j*8],[506,424+j*10],[0,y+15]],v(y,18,'#ecaa59','#9a4f32'),ink,1.7);
        }
      });
      for(let X=520;X<1110;X+=45){
        rect(X,292,39,143,hz(X,39,'#562735','#ad6443','#874032'));
        path('M'+(X+5)+' 412v-85l14-14 14 14v85z','#573142',gold,1);
      }
      beam(500,280,600,17,1);beam(478,187,644,14,0);
      seal(800,116,71,'#284072');
      for(let j=0;j<6;j++){
        const x=800+[-255,-174,-92,92,174,255][j],tone=shades[j];
        at(x,207,1,()=>{
          path('M0 -23V7',null,ink,6);e(0,-9,6,8,null,gold,3);
          path('M-35 0H35V128L0 159L-35 128Z',hz(-35,70,mix(tone,ink,.42),tone,mix(tone,ink,.22),mix(tone,cream,.21),tone),ink,2);
          path('M-30 6V124L0 151L30 124V6 M-27 5V120L0 145L27 120V5',null,gold,1.4);
          e(0,69,23,23,null,gold,1.6);
          for(let n=0;n<6;n++)at(0,69,1,()=>path('M0 1Q-9 -11 0 -18Q9 -11 0 1',n%2?cream:gold),n*PI/3);
          e(0,69,6,6,tone,gold,1.4);
          P.star(c,0,30,7,gold);P.star(c,0,112,7,gold);
          beam(-39,-3,78,7,1);
        });
      }
      for(let j=0;j<3;j++)beam(549-j*19,421+j*9,502+j*38,8,1);
      // 料理の台を雛壇と分け、器の底を天板に乗せる
      mirror(()=>{
        chandelier(297,162,.92);
        path('M-18 441L174 441L143 495H-18Z',v(441,50,'#ffddb0','#d0946c'),ink,2);
        beam(-22,492,166,12);
        path('M-2 504H143V548L116 540L88 548L58 540L28 548L-2 540Z',hz(0,143,'#66243b','#b33e47','#7c2034','#a53742','#76223e'),ink,2);
        for(let j=0;j<5;j++){
          const x=15+29*j;
          path('M'+(x-14)+' 505v23l14 9 14-9v-23',null,gold,1.5);
          P.star(c,x,519,8,gold);
        }
        e(66,477,47,7,'#66243777');
        P.glow(c,150,206,210,'#ffedaf',.23);
      });
    }
    function chandelier(x,y,k){
      at(x,y,k,()=>{
        for(let i=-4;i<=4;i++){
          const a=i*.69;
          path('M0 -300L0 -70Q'+(a*9)+' -27 '+(sin(a)*61)+' -10',null,ink,3);
          if(i%2===0)path('M0 -95V-49L'+(sin(a)*59)+' -10',null,gold,1.2);
        }
        e(0,0,66,12,'#703533',ink,3);e(0,-3,67,12,null,gold,4);
        for(let j=0;j<10;j++){
          const a=j*PI*.2,X=64*sin(a),Y=11*cos(a)-6;
          rect(X-4,Y-23,8,23,metal(X-4,8));e(X,Y-29,3,8,cream);
          P.glow(c,X,Y-31,36,'#ffb937',.75);
          e(X,Y+12,2.2,7,gold);
        }
        P.glow(c,0,0,120,'#ffb955',.4);
      });
    }
    function leaf(x,y,k,a,col){
      at(x,y,k,()=>{
        path('M0 0C-29 -27 -3 -59 5 -75Q22 -28 0 0',lg(-15,-5,10,-55,mix(col,ink,.52),col,mix(col,'#f1ff93',.33)),'#234336',.95);
        path('M0 0Q-3 -32 5 -73',null,'#d2e986ad',1.7);
        for(let j=0;j<3;j++)path('M-9 '+(-25-j*10)+'l9 7 10 -13',null,'#feffb457',.9);
      },a);
    }
    function blossom(x,y,k,col){
      at(x,y,k,()=>{
        for(let j=0;j<5;j++){
          c.rotate(PI*.4);e(0,-5.4,4.2,6.4,v(-12,11,'#fff5ce',col,'#b3454a'),'#874344',.52);
        }
        e(0,0,2.8,2.8,'#ffde72','#923e35',1);
      },r()*PI);
    }
    function greenery(x,y,w,h,n,bloom){
      const hues=['#2c6360','#17594b','#377d57','#60933d','#97b33b'];
      for(let j=0;j<n;j++){
        const X=x+w*r(),Y=y-h*r();
        leaf(X,Y,.29+r()*.54,r()*2.66-1.33,hues[r()*5|0]);
      }
      if(bloom)for(let j=0;j<n/4;j++)
        blossom(x+w*r(),y-h*r()-22,.35+r()*.89,['#ec8491','#f7aa4d','#9277ef','#fcf3c2'][r()*4|0]);
    }
    function greenhouse(){
      rect(0,0,1600,478,v(0,400,'#329dcb','#81dfed','#fff9bb'));
      for(let i=0;i<145;i++)e(1600*r(),174*r(),10+108*r(),5+14*r(),'#fffbe667');
      for(let j=0;j<4;j++)for(let i=0;i<150;i++){
        const x=r()*1600,y=212+58*j+41*cos(x*.009+1.4*j);
        e(x,y+72,26+r()*64,100+r()*60,mix(['#80c8bc','#5bb597','#379472','#428441'][j],'#e5ed85',r()*.2));
      }
      // 緑青の温室の骨組み。中央の換気窓に向かって放射状に組む。
      for(let j=-9;j<=9;j++){
        const x=800+j*123,top=67+j*j*1.62;
        poly([[800,-120],[x,top],[x,412],[x+117,412],[x+117,top+2*j],[800,-120]],j%2?'#f3ffd426':'#75f5ea27');
        rule([[800+j*38,-53],[x,top],[x,424]],'#203f42',12);
        rule([[800+j*38,-53],[x,top],[x,424]],'#56887a',7);
        rule([[800+j*38,-53],[x-3,top],[x-3,424]],'#f8df87',2);
        path('M'+x+' '+(top+132)+'q10 -86 123 -126 M'+x+' '+(top+132)+'q-10 -86 -123 -126',null,'#284e45',4);
        for(const Y of [187,274,360])rule([[x,Y],[x+123,Y]],'#367060',4);
        e(x,187,5,5,gold,ink,1.5);
      }
      for(const [col,n] of [['#295047',18],['#ad713f',12],['#fff1a2',5]])path('M0 141Q800 -7 1600 141',null,col,n);
      floor(463,'#efd494','#956348');
      for(let i=0;i<3;i++){
        const y=333+i*46,x=474-i*18;
        beam(x,y,1600-2*x,34,0);
        greenery(x,y,1600-2*x,30,124,true);
        beam(x-6,y,1612-2*x,9,1);
      }
      mirror(()=>{
        for(let i=0;i<12;i++){
          const x=r()*300,h=100+r()*175;
          path('M'+x+' 432 q-90 -120 18 '+(-h),null,'#376b38',6);
          for(let j=0;j<6;j++)leaf(x+18,432-h,1.2+r()*1.6,r()*3.8-1.9,['#27794d','#37843c','#17654c'][j%3]);
        }
        pillar(401,86,367,43,0);
        for(const [x,y] of [[88,217],[525,192],[287,162]]){
          path('M'+x+' 0v'+(y-87)+'l-37 90m37 -90l37 90',null,'#413229',2.5);
          at(x,y,1,()=>{
            path('M-42 0Q0 70 42 0Z',metal(-44,88),ink,2);beam(-47,-6,94,9);
            for(let j=0;j<6;j++)for(let i=0;i<7;i++)
              leaf(13*j-36+7*sin(i),i*10, .19+r()*.18,PI+(i%2?1:-1)*1.2,'#66ad4d');
            greenery(-41,0,82,13,33,true);
          });
        }
        greenery(-52,447,482,134,472,true);beam(0,438,429,27,1);
        for(let j=0;j<79;j++)leaf(182*r(),878-153*r(),1.2+r()*2.2,1.1-r()*2,'#316941');
      });
      at(800,243,1,()=>{
        e(0,0,99,99,'#164f6061',ink,10);
        for(let j=0;j<12;j++){
          c.rotate(PI/6);
          path('M0 -97C-45 -50 0 -11 0 0Q39 -58 0 -97',j%2?'#fff5b4bf':'#96e9b8cf','#735032',2.4);
        }
        e(0,0,96,96,null,gold,4);seal(0,0,39,'#eaac47');
      });
      P.glow(c,1013,130,289,'#feffc0',.52);
    }
    function lounge(){
      wall('#753435','#c47743',450);
      floor(444,'#c58852','#602937');
      mirror(()=>{
        lancet(288,195,117,172,true);
        stacks(464,146,169,5);
        stacks(-55,85,183,6);
        for(const x of [142,437,638])pillar(x,84,360,45,1);
        for(const x of [135,434,650]){
          path('M'+x+' 220Q'+x+' 120 '+(x+208)+' -10',null,ink,25);
          path('M'+x+' 220Q'+x+' 120 '+(x+208)+' -10',null,'#905238',19);
          path('M'+x+' 220Q'+x+' 120 '+(x+208)+' -10',null,'#efad5a',3);
        }
        beam(-10,66,697,32);beam(30,100,619,5,1);
        for(const s of [-1,1])at(288+s*145,92,[-s,1],()=>{
          for(let i=0;i<6;i++)at(i*12,0,[1-i*.08,1-i*.024],()=>{
            path('M-18 0H55Q92 73 12 199L32 306Q16 319 -17 323Q-8 53 -18 0',hz(-20,77,'#311933','#b13b49','#671833','#3f1831'),ink,1.4);
            path('M53 0Q92 70 11 199L32 306',null,'#f9ba68',2);
          });
          path('M-8 210L47 184L50 193L-5 219Z',gold,ink,1.3);
          P.star(c,41,191,11,gold);
        });
        // 織り模様のある窓辺の長椅子
        P.rr(c,32,365,384,97,18,v(365,97,'#d88250','#7d1833','#3a1126'),ink,5);
        for(let i=0;i<8;i++)for(let j=0;j<2;j++){
          const x=43+i*47+j*22,y=375+j*26;
          path('M'+x+' '+y+'l23 26 -23 24 -22 -24Z','#821d384d','#36113485',1.3);
          e(x,y,3,3,gold,ink,1);
        }
        for(let i=0;i<3;i++)P.rr(c,57+111*i,421,112,34,11,v(421,34,'#ee9866','#c35339','#7b2935'),ink,2.5);
        beam(32,453,390,26);
        for(const X of [30,388])P.rr(c,X,400,40,81,19,metal(X,40),ink,3);
        for(const [x,a] of [[94,-.25],[337,.26]])at(x,398,1,()=>{
          path('M-34 -32Q0 -22 35 -32Q24 -2 35 30Q1 22 -34 30Q-26 -4 -34 -32',v(-33,66,'#398179','#16324b'),gold,2);
          seal(0,0,17,'#445d54');
        },a);
        chandelier(518,132,.56);
      });
      path('M606 419V277L710 -32H890L994 277V419',hz(610,380,'#4e252b','#cc7640','#f8cc7d','#c17a3f','#592a35'),ink,4);
      for(let i=0;i<13;i++)beam(699-i*6,-8+22*i,202+i*12,2,1);
      seal(800,165,82,'#882b37');
      beam(569,251,462,24);beam(590,276,420,9,1);
      rect(611,286,378,169,'#35192a');
      for(let j=0;j<3;j++)for(const x of [697,902])at(x,316+46*j,1,()=>{
        path('M-15 -23H15V23H-15Z',metal(-15,30),ink,2);
        path('M0 -17L11 0L0 17L-11 0Z','#93473d',ink,1);
        P.star(c,0,0,7,cream);
      });
      for(const x of [312,1288]){
        P.glow(c,x,180,81,'#a1ecef',.26);
        for(let i=0;i<8;i++)P.star(c,x+sin(i*16)*72,152+i*15,1+i%5,cream);
      }
      for(const a of [648,952])pillar(a,283,166,57);
      beam(559,446,482,21);beam(546,465,508,7,1);
      for(const [rx,b] of [[543,ink],[539,gold],[531,'#773342'],[512,'#efaa60'],[506,'#9d2f3a'],[481,'#d37648'],[476,'#8f2734']])e(800,664,rx,rx*.311,b);
      for(let j=0;j<36;j++){
        const a=j*PI/18;
        P.star(c,800+492*cos(a),664+152*sin(a),9,gold,a);
      }
      for(const x of [245,1355])P.glow(c,x,235,225,'#90adff',.25);

    }
    // 二つの遺構。字のない書架から、星空の見える大きな空洞へ
    function vault(x,y,w,h){
      at(x,y,1,()=>{
        const d=arch(w,h);
        for(const [a,b] of [[ink,58],['#494763',50],['#aba2bc',40],['#373451',36],['#777086',24],['#27203d',17]])path(d,null,a,b);
        for(const s of [-1,1])at(0,0,[s,1],()=>{
          for(let i=0;i<12;i++){
            const a=i/12,b=1-a,X=w*(1-a*a),Y=-w*(1.42*a-.2*a*a);
            rule([[X,Y],[X+23*b,Y-24*a]],'#29263f',2);
            rule([[X+2,Y],[X+25*b,Y-24*a]],'#bab3c266',1.5);
          }
          pillar(w,0,h,31,2);
        });
        path('M0 '+(-w*1.22-34)+'l19 18 -19 42 -19 -42Z',metal(-19,38),ink,2);
        P.star(c,0,-w*1.22-9,9,'#befcfb');
      });
    }
    function relics(){
      for(let i=0;i<150;i++){
        const x=r()*1600,y=448+r()*35,w=r()*21;
        poly([[x-w,y],[x-w*.5,y-w*.56],[x+w*.7,y-w*.4],[x+w,y],[x+w*.5,y+w*.17]],
          hz(x-w,2*w,'#1b1931','#706686','#352d49'),ink,1);
      }
      for(let i=0;i<17;i++){
        let x=r()*1600,y=448+r()*168;
        for(let j=0;j<6;j++){
          const xx=x+30*(r()-.5),yy=y+r()*11;
          rule([[x,y],[xx,yy]],'#28223b85',2);
          rule([[x,y+1.7],[xx,yy+1.7]],'#fbdbec4a',1);
          x=xx;y=yy;
        }
      }
    }
    function ruin1(){
      wall('#28213f','#61567e',454);
      floor(450,'#8f83a0','#3e395a');
      mirror(()=>{
        for(const x of [80,449]){
          const d=arch(145,175);
          at(x,253,1,()=>clip(d,()=>{
            stacks(-156,-175,313,6,true);
            rect(-150,-175,300,351,hz(-150,300,'#0a082ade','#27194532','#0c0d2ac8'));
          }));
          vault(x,253,145,175);beam(x-170,427,340,20,2);
          path('M'+(x-171)+' 161q90 -45 114 -162',null,'#292540',44);
        }
        for(const x of [271,628])pillar(x,46,407,66,2);
        for(const x of [268,627]){
          at(x,237,1,()=>{
            e(0,0,45,52,'#1a172f','#c7a678',3);
            path('M0 -63L36 -21L0 57L-36 -21Z','#343066','#88796c',4);
          });
        }
        for(let j=0;j<4;j++){
          const x=318+j*74;
          path('M'+x+' 0q20 88 -7 153t0 115',null,'#121b30',1.5);
          for(let k=0;k<7;k++)e(x+5,76+k*23,8+r()*7,7,'#324051',ink,1.3,k);
        }
      });
      vault(800,275,128,174);seal(800,116,61,'#40507c');
      for(let i=0;i<3;i++)beam(645-i*18,447+i*10,310+i*36,11,2);
      relics();
      rect(0,0,1600,545,v(0,545,'#211e52aa','#15183834','#10113283','#15234400'));
      P.glow(c,791,31,295,'#98b6ff',.4);
      mirror(()=>{
        for(const X of [271,628]){
          for(let i=0;i<12;i++)at(X,247,1,()=>{
            path('M-3 -58L0 -70L3 -58Z','#d6b987');
          },PI*i/6);
          P.glow(c,X,257,84,'#f6c26c',.22);
        }
        for(let i=0;i<11;i++){
          const x=124+137*r(),y=436+r()*34;
          at(x,y,.85,()=>{
            path('M-14 0L-12 -8L17 -9L14 -1Z','#baa695',ink,1.5);
            path('M-19 1L-18 -8L30 -10M-20 1L26 -1',null,'#572838',3);
          },r()*.66-.35);
        }
      });
    }
    function ruin2(){
      rect(0,0,1600,485,v(0,484,'#100f29','#222159','#534c86','#b08eaa'));
      for(let j=0;j<1165;j++){
        const x=r()*1600,y=r()*460;
        e(x,y,.3+r()*1.4,.8,'#ffffff99');
        if(j<61)P.star(c,x,y,2+r()*5,'#ffffdc');
      }
      for(let j=0;j<4;j++)for(let x=-20;x<1710;x+=19){
        const y=352+34*j+28*sin(x*.023)+22*sin(x*.014+j)-32*r();
        e(x,y,49,29,'#ac98cb20');e(x,y+28,39,44,'#fce1ff27');
      }
      // 穴のあいた天球儀。外周の小さな書板だけが光を返す
      at(788,147,1,()=>{
        P.glow(c,0,0,327,'#52d9ff',.49);
        for(const [w,t] of [[252,7],[240,1],[187,3],[175,2],[139,9],[130,2]]){
          e(0,0,w,w,null,'#17183e',t+3);e(0,0,w,w,null,'#efc886',t);
        }
        for(let j=0;j<72;j++){
          c.rotate(PI/36);
          if(j%9===0){
            path('M0 -273L15 -244L5 -175L0 -118L-5 -175L-15 -244Z',metal(-17,34),ink,2);
            seal(0,-214,19,'#efd9bb');
          }else{
            rect(-1,-239,2,j%3?10:22,cream);
            if(j%3===0)P.star(c,0,-201,7,'#d6fcff');
          }
        }
        e(0,0,111,111,v(-115,220,'#fdf8e7','#a6e9ff','#7ba8f3'),cream,3);
        P.glow(c,-53,-38,187,'#fffde5',.59);
        for(let j=0;j<11;j++)e(-73+r()*126,55+r()*42,31,3,'#fffce346');
        P.star(c,0,0,67,cream,0);P.star(c,0,0,42,'#b2e2ec',.78);
      });
      floor(448,'#827da5','#454262');
      mirror(()=>{
        for(const [x,w,a,y] of [[536,37,314,429],[384,58,6,449],[208,79,-21,469],[32,104,200,501]]){
          pillar(x,a,y-a,w,2);
          if(a>40)poly([[x-w*.7,a],[x-w*.39,a-16],[x-w*.2,a-12],[x+w*.3,a-32],[x+w*.7,a]],'#5b5486',ink,2);
          beam(x-w,y,w*2,17,2);
        }
        for(const [w,f] of [[92,ink],[83,'#575574'],[59,'#252347'],[12,'#c0a27a']])path('M-43 359Q106 -35 638 -62',null,f,w);
        for(let i=0;i<82;i++){
          const x=34+365*r(),y=r()*119;
          poly([[x,y],[x+22,y-13],[x+43,y+9],[x+16,y+24]],v(y-9,33,'#25243f','#494660'),ink,1.4);
        }
        for(const x of [81,105,252,310,342]){
          path('M'+x+' 0q23 286 180 21',null,'#1e1a30',3);
        }
      });
      for(const [w,f,t] of [[612,ink,9],[600,'#d2b387',4],[587,ink,2],[510,'#c6a185',2],[490,'#e0c398',6],[289,'#beb2c8',3],[281,'#c8c5e4',1]]){
        e(800,655,w,w*.306,null,f,t);
      }
      for(let i=0;i<32;i++){
        const a=PI*i/16;
        P.star(c,800+548*sin(a),655+167*cos(a),i%4?9:18,gold,a);
      }
      relics();
      P.glow(c,770,395,427,'#90e7ff',.36);
    }
    ({hall,lounge,greenhouse,ruin1,ruin2})[id]();
    rect(0,0,1600,900,hz(0,1600,'#23143642','#44132900','#34174500','#23143642'));
    rect(0,0,1600,166,v(0,166,'#0b0a2d77','#100f2900'));
  }
  function live(c,id,t){
    if(H.opts?.calm)t=0;
    const dark=id.startsWith('ruin');
    if(id==='lounge'&&H.world.get('fireplace')?.s.fire)P.glow(c,800,433,310,'#ff953c',.38+.05*sin(t*7));
    if(id==='ruin2'){
      for(let i=0;i<17;i++){
        const a=i*1.428+t*.067,x=800+574*sin(a),y=271+101*cos(a)+49*sin(a*6);
        P.at(c,x,y,.56+.35*cos(a),a*2,()=>{
          P.p(c,'M-19 -15Q1 -1 21 -18L14 9Q-6 21 -24 4Z','#eedebc','#b5847a',1.8);
          P.p(c,'M-13 -7Q0 -2 14 -9M-15 -1Q0 3 12 -3',null,'#8c665b',1.4);
        });
      }
    }
    for(let i=0;i<31;i++){
      const a=i*3.804+t*.72,x=72+((i*249)%1477)+sin(a)*9,y=120+((i*101)%323)+16*cos(a);
      c.globalAlpha=.22+.18*sin(a);
      P.e(c,x,y,1+i%3,1+i%3,dark?'#abffff':cream);
    }
  }
  H.halls={paint,live};
})(HV);
