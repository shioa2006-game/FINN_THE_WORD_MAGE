/* 灯りが、道になる夜。白い横風と橙の光が交わる冬の原画。 */
((A,H)=>{
  'use strict';
  const {p,e,lg,rg,glow,star,at}=H.pen,{sin,cos,PI}=Math,R=H.hash;
  const smooth=x=>(x=H.clamp(x,0,1),x*x*(3-2*x)),clock=v=>v.still?0:v.t;
  const D=H.west,W=A.road={};
  const fill=(c,x,y,w,h,color)=>{c.fillStyle=color;c.fillRect(x,y,w,h);};
  const vert=(c,y,h,...colors)=>lg(c,0,y,0,y+h,...colors);
  // 画面の上下で風速を変える。横切る近雪は小粒より先に画面を抜ける。
  function snow(c,v,power=1,fast=false){
    const t=clock(v);
    for(let j=0;j<4;j++){
      const z=1+j*.81;
      c.beginPath();
      for(let i=j*291;i<j*291+245-j*46;i++){
        const k=R(11*i+7),x=(R(i+9)*1730+t*(135+101*k+(fast?256:0))*z)%1730-65;
        const y=(R(425+i)*1000+sin(2*t+i)*16+t*z*(46+k*66))%1000-48;
        c.moveTo(x,y);c.lineTo(x+z*(2+6*k+(fast?8:0)),y+z*(.7+1.7*k));
      }
      c.lineWidth=.89*z;c.lineCap='round';
      c.strokeStyle=H.pen.a('#ebfaff',(.41+.095*j)*power);c.stroke();
    }
    for(let i=0;i<18;i++){
      const x=(R(i+114)*1900+t*(315+594*R(i+154)))%1900-150;
      const y=(R(i+900)*1000+t*(120+54*sin(i)))%1000-47;
      glow(c,x,y,9+28*R(96+i),'#ccedff',.53*power);
    }
    for(let i=0;i<3;i++){
      const y=165+282*i+61*cos(t*1.55+i*18);
      at(c,0,y,[1,.106],.133,()=>{
        glow(c,(t*725+1800*i)%3460-890,0,940,'#a8ccff',power*.24);
      });
    }
    fill(c,0,0,1600,900,rg(c,800,410,328,939,'#0c143000','#0e1b3b28','#090b265f'));
  }
  W.squall=(c,v)=>snow(c,v,.83);
  W.powder=(c,v)=>snow(c,v,.74,true);
  W.quiet=(c,v)=>snow(c,v,.4);
  function gate(c,v){
    c.drawImage(v.cache('*west',g=>H.westLand(g,{night:true,storm:true})),0,0);
    fill(c,0,0,1600,900,vert(c,16,872,'#12163845','#14285622','#16193976'));
    for(const [x,y,k] of D.posts)at(c,x,y,k,0,()=>{
      D.base(c,true,clock(v));D.ice(c,true,clock(v));
    });
  }
  W.gate=gate;
  W.first=(c,v)=>{
    const t=clock(v);
    for(const blue of [false,true])D.sled(c,blue,t,blue?1410:1110,295,.18);
    // 四つとも既に光っている。雪面を渡る反射だけが町から先へ走る。
    for(let i=0;i<4;i++){
      const [x,y]=D.posts[i],k=sin(PI*H.clamp((v.t-i*.54-.16)/1.7,0,1));
      if(!k)continue;
      glow(c,x,y-42,243,'#ffaf33',.53*k);
      for(let j=0;j<13;j++){
        const u=(t*.44+R(35*j))%1;
        star(c,x+u*119-42+j*4,y-52-u*118+sin(7*j)*37,k*9*sin(u*PI),'#fff6c0',u);
      }
    }
    // フィンの横顔。街道と同じ方向を見る。
    boy(c,v,197,741,2.42,0);
  };
  function boy(c,v,x,y,z,hope){
    const t=clock(v),b=smooth((t-1.1)/.09)*(1-smooth((t-1.22)/.14));
    const ink='#18162e';
    at(c,x,y+sin(t*1.7)*3,z,0,()=>{
      p(c,'M-140 195L-118 112Q-104 89-49 73L-52 20H16L14 80Q56 94 75 184Z',
         lg(c,-62,70,25,82,'#3e4167','#171b3b','#2b2547','#68638c'),ink,2);
      p(c,'M-81 59Q-53 39 21 65L39 92L17 113Q-84 105-110 79Z',
        vert(c,53,56,'#91384c','#e26649','#98354a','#481f3d'),ink,2);
      p(c,'M-89 69Q-45 92 25 82M-88 79Q-52 100 31 91',null,'#ffc66c',2);
      at(c,0,0,1,-.22-.104*hope+.018*cos(t*1.92),()=>{
        A.finHead(c,{lamp:.68+.32*hope,t,gaze:1+hope,closed:b,end:0,close:false,sway:.36*sin(t*3)});
      });
    });
  }
  // 山影と地吹雪の間に細い空の帯を残す。木立と地面を別々に横送り。
  function pine(c,x,y,s,k){
    at(c,x,y,s,0,()=>{
      fill(c,-4,-183,8,183,'#1f2340');
      for(let j=0;j<6;j++){
        const w=20+j*9;
        at(c,sin(k+j)*3,-185+j*27,[w/50,1],0,()=>{
          p(c,'M0-51Q-15-10-54 18L-21 12L-36 23L-7 14L0 23L37 16L24 11L55 15Q20-10 0-51Z',
             vert(c,-44,73,'#678bbf','#24385d','#141d40'));
          p(c,'M0-48L-21-13L-17-12L-50 13L-15-1L-7 1L0-11L16 0L28 1L49 10L23-14L19-13Z',
             vert(c,-43,62,'#acc8e3','#6989ba','#354974'));
        });
      }
    });
  }
  function ridge(c){
    fill(c,0,0,1600,900,vert(c,0,707,'#131636','#2e457a','#758cca','#a0bddd'));
    for(let i=0;i<122;i++)e(c,1600*R(i),282*R(i+85),R(10+i)*1.8,1.1,'#ddeeff90');
    glow(c,1162,165,397,'#799ffa',.63);e(c,1162,165,66,66,'#ecf8ffb0');
    for(let i=0;i<24;i++)at(c,480+1130*R(i+33),60+R(i)*235,[1,.096],.02,()=>{
      glow(c,0,0,200+R(i+17)*539,'#a5c9ff',.15);
    });
    for(let j=0;j<2;j++)for(let i=-1;i<7;i++){
      const x=322*i-197*j+70*sin(13*i),y=162+R(702+i*j+i)*171+126*j;
      at(c,x,y,1.2,0,()=>{
        p(c,'M-413 269L-170 133L-157 135L-53 34L-44 37L0 0L79 57L94 55L165 124L351 232L421 340H-433Z',
          vert(c,0,245,j?'#293968':'#4b6696',j?'#51669b':'#839fd0'));
        p(c,'M0 0L-39 72L-61 77L-147 145L-103 99L-7 9M0 0L64 56L67 69L131 120L44 63L37 38L14 29L25 88Z','#cce6ff55');
      });
    }
    fill(c,0,515,1600,385,vert(c,515,391,'#7d97c3','#bdd9f3','#7da0cd','#395580'));
    for(let i=0;i<54;i++)pine(c,i*31,554+sin(i)*14,.46+R(i+726)*.62,i);
  }
  function moving(c,v,offset){
    c.drawImage(v.cache('*ridge',ridge),0,0);
    const loop=(key,rate,y,paint)=>{
      const sheet=v.cache(key,paint,1600,900),x=offset*rate%1600;
      c.drawImage(sheet,x-1600,y);c.drawImage(sheet,x,y);
    };
    loop('*forest',.29,0,g=>{
      for(let i=0;i<16;i++)pine(g,87+i*94,603+R(i)*42,.6+R(i+22)*1.52,i);
      fill(g,0,380,1600,275,vert(g,380,275,'#849fe300','#aabdec40','#8bb5d9c0'));
    });
    loop('*furrows',1,0,g=>{
      fill(g,0,617,1600,283,vert(g,617,283,'#95b3db','#c7def0','#6e91bc','#445994'));
      for(let i=0;i<625;i++){
        const u=R(i),y=620+u*284;
        e(g,1600*R(i+44),y,7+u*R(i+19)*64,.6+u*1.6,i%4?'#e0f6ff40':'#34508e44');
      }
      for(const y of [735,756,807,830]){
        fill(g,0,y,1600,6,'#48538885');fill(g,0,y+6,1600,4,'#f5fcff8a');
      }
    });
  }
  W.field=(c,v)=>moving(c,v,0);
  function gleam(c,v,x,y,s){
    const t=clock(v);
    if(!v.light)return;
    glow(c,x,y,683*s,'#ffb647',.31);
    glow(c,x,y,185*s,'#ffd165',.33);
    for(let j=0;j<5;j++){
      const f=(R(j+631)+t*.12)%1;
      star(c,x+224*s*(R(j+62)-.5),y+s*(104-380*f),s*sin(PI*f)*9,'#fffed2',t*.5);
    }
  }
  W.parents=(c,v)=>{
    const t=clock(v),joy=smooth((v.t-.93)/1.84);
    D.sled(c,false,t,208-29*joy,1630-13*joy,2.10,.08*joy,{joy});
    if(v.light)glow(c,279,482,942,'#ffaf46',joy*.37);
    gleam(c,v,319,763,joy);
    // 道しるべはまだ遠い。幌の手前に光が差し込み、二人の目に映る。
    fill(c,0,0,1600,900,lg(c,0,511,711,318,'#ffdf9361','#ffcb7200'));
  };
  W.driver=(c,v)=>{
    const t=clock(v),joy=smooth((v.t-.38)/1.21);
    D.sled(c,true,t,359-79*joy,1022,1.26,.32*smooth((v.t-1.7)/1.3),{joy});
    gleam(c,v,356,676,.45+.52*joy);
  };
  // 曲線上の二点へ。⑥では雪原の道に同じ視線と一音を返す。
  W.pass=(c,v)=>{
    W.field(c,v);
    p(c,'M1600 421Q1180 373 809 430Q485 498 0 422V900H1600Z',vert(c,388,525,'#607eae','#9db7dd','#5777a8','#283664'));
    const lane='M1660 445C1290 445 691 445 922 542C1110 630 436 616 112 935';
    for(const [d,w,color] of [[0,88,'#badbff3b'],[-7,4,'#32386877'],[12,4,'#32386877']])
      at(c,0,d,1,0,()=>p(c,lane,null,color,w));
    for(const i of [0,1,2,3,4,5])pine(c,41+i*126,520+27*sin(i),1.8-.19*i,651+i);
    pine(c,1492,684,2.83,21);
    fill(c,0,0,1600,900,vert(c,0,867,'#0c193b7a','#1a327575','#12203f40'));
    at(c,287,817,2.69,-.045,()=>{D.base(c,true,clock(v));D.ice(c,true,clock(v));});
  };
  W.turn=(c,v)=>{
    const t=clock(v);
    for(const i of [1,0]){
      const u=H.clamp((v.t-1.1*i)/5,0,1);
      const x=1317-463*smooth(u/.45)+108*smooth((u-.45)/.31)-278*smooth((u-.76)/.29)+i*64;
      const y=432+107*smooth((u-.37)/.34)+61*smooth((u-.71)/.33);
      const k=(.75+.6*u)*(1+.05*sin(t*10+i));
      at(c,x,y+29,[1,.22],0,()=>glow(c,0,0,135*k,'#ffd76f',.77));
      glow(c,x,y,72*k,'#ff9d36',.75);
      glow(c,x,y,27*k,'#ffc642',.85);
      star(c,x,y,15*k,'#fffede',.12);
    }
  };
  W.tracking=(c,v)=>moving(c,v,clock(v)*754);
  W.run=(c,v)=>{
    const t=clock(v),u=smooth((v.t-.34)/6.28);
    // カメラを先頭の赤から紺へ送り、幌から蹄、また顔へ視線を渡す。
    D.sled(c,true,t+.27,1888-953*u,747,.707,.98,{joy:1,phase:2+12*t});
    D.sled(c,false,t,727-972*u,822,.854,1,{joy:1});
    if(v.light)glow(c,842-968*u,645,230,'#ffc565',.38);
    for(let i=0;i<42;i++){
      const x=(i*123.45+1428*t)%1830-115,y=842+55*R(i);
      e(c,x,y,72,2,'#b1d0f851');
    }
  };
  W.stop=(c,v)=>{
    const t=clock(v);
    for(const blue of [true,false]){
      const [x,y,z]=D.stop[blue?'sledge':'wintercart'];
      const u=H.clamp((v.t+(blue?.22:1.57))/4.63,0,1),speed=1-smooth((u-.62)/.38);
      const distance=1480*(1-u)**1.44;
      D.sled(c,blue,t,x+distance,y-distance*.044,z,speed,{phase:-distance/(102*z),joy:1});
      if(v.light)glow(c,x+distance+42,y-85,120,'#ffb253',.46);
    }
  };
  W.call=(c,v)=>{
    const t=clock(v),a=v.t,open=(s,d)=>smooth((a-s)*6)*(1-smooth((a-s-d)*6));
    D.sled(c,false,t,365,1403,1.675,0,{call:open(.74,.6)+open(1.66,1.09)+open(3.04,1.64),joy:1});
    boy(c,v,153,650,2.36,smooth((v.t-1)/1.3));
    gleam(c,v,488,798,.92);
  };
})(CineArt,HV);
