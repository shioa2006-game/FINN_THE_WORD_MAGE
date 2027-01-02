/* 村のフィン。旅立ち前なので鞄・杖・制服は着けない。横顔は章末と同じ原画。 */
(()=>{
  'use strict';
  const A=CineArt,P=HV.pen,{at,e,lg,rg,p,star,glow}=P,{sin,cos}=Math;
  const ink='#422238',ease=(t,a,b)=>Uniform.smooth((t-a)/(b-a));

  // 村でひらひらする顔つきの凧。左右の色、尾のリボンの順は js/props.js と合わせる。
  function kite(c,t){
    const x=1237+41*sin(t*1.33),y=201+34*cos(1.56*t);
    p(c,'M'+x+' '+y+'Q'+(902+37*cos(t*1.36))+' 561 934 937',null,'#37385873',2);
    at(c,x,y,1.31,.19+.13*sin(t*1.72),()=>{
      const tail=new Path2D();tail.moveTo(0,34);
      for(let j=1;j<=59;j++){
        const dx=sin(.085*j-t*3)*j*.23,dy=34+j;
        tail.lineTo(dx,dy);
        if(j%19===0)at(c,dx,dy,1,sin(t*3-j*.095)*.53,()=>{
          p(c,'M0 0L-10-6V6ZM0 0L10-6V6Z',['#ffc35b','#5ec9e6','#ed6c4c'][j/19-1],ink,1.4);
          e(c,0,0,2,2,'#fff4cf');
        });
      }
      c.strokeStyle=ink;c.lineWidth=1.3;c.stroke(tail);
      p(c,'M0-45L32-5L0 34L-32-5Z',lg(c,0,-45,0,34,'#fff8ce','#ffedbf','#efa455'),ink,2.2);
      p(c,'M0-45L32-5H0Z',lg(c,0,-45,0,-5,'#ffb466','#df3546'),ink,1.6);
      p(c,'M0 34L-32-5H0Z',lg(c,0,-5,0,34,'#56dbf2','#3553a0'),ink,1.6);
      p(c,'M0-37L25-5L0 26L-25-5Z',null,'#fff6de',1.6);
      star(c,0,-24,8,'#fffadd');
      e(c,0,-2,16,10,'#fff7d4',ink,1.6);
      for(const s of [-1,1]){
        e(c,s*7,-2,2.6,3.8,ink);e(c,s*7-1,-3,1,1,'#fff');
        e(c,s*11,1,2,1,'#ff9574');
      }
    });
  }
  A.findSky=(c,v)=>{
    // 遠くの山と雲だけを切り取る。手前の人物と距離をつける。
    const t=v.still?2:v.t;
    const sky=v.cache('distance',g=>{
      g.filter='blur(5px)';
      at(g,-627,-12,3.27,0,()=>A.highroad(g,{...v,still:true}));
    });
    c.drawImage(sky,-11+t*2,-8,1622,922);
    c.fillStyle=lg(c,0,0,0,900,'#126fc024','#fff6d728','#fff8c4a1','#fde3ac4a');
    c.fillRect(0,0,1600,900);
    kite(c,t);
  };
  function clothes(c,wind){
    p(c,'M-52 56L-8 31L27 79Q73 100 86 184L91 241H-141Q-153 91-52 56Z',
      lg(c,-124,132,86,92,'#123544','#31705c','#27504b','#75a85c'),ink,2.3);
    p(c,'M-53 67Q-90 130-75 188L3 235H46L55 108L17 74Z','#173b42');
    p(c,'M15 86Q63 152 43 218L58 234M27 91Q70 153 50 217L65 234',null,'#e2ce81',1.7);
    for(let i=0;i<3;i++){
      const y=128+i*34;
      e(c,28,y,6,6,'#402524');e(c,28,y-1,5,5,lg(c,25,y-4,29,y+3,'#ffe9a3','#cf7448','#ffd176'));
    }
    // 麻の袖口より上、縫い目は肩から背に回る。
    p(c,'M-151 225Q-155 139-106 101Q-66 72-38 117Q-14 150-26 211L-40 230Z',
      lg(c,-121,195,-52,100,'#704450','#c67b59','#f7c486','#fff5cf'),ink,2.3);
    p(c,'M-110 113Q-99 137-112 172L-86 149L-91 175Q-50 147-45 122Q-58 151-67 162L-50 151L-80 190L-92 181L-136 216Z','#7a39473b');
    p(c,'M-133 156Q-119 110-82 101M-102 159Q-90 145-86 121M-42 134L-34 166',null,'#995344',1);
    p(c,'M-42 13L13 13L19 94L-54 83Z',lg(c,-21,58,21,70,'#7c3d46','#d27a53','#f8b17d'),ink,2.5);
    const scarf=lg(c,-39,58,-20,114,'#c05320','#ffc246','#ffe47a','#e88619','#9c4028');
    at(c,-71,70,1,.06*wind,()=>{
      p(c,'M0 2Q-54 5-93 45L-67 42L-75 60Q-27 49 0 19Z',scarf,ink,2);
      p(c,'M-5 13Q-36 18-71 37L-58 35L-66 48',null,'#fff49b',2);
    });
    p(c,'M-65 49Q-36 62 27 57Q39 69 34 89L22 117Q-4 102-63 101L-81 82Q-79 56-65 49Z',scarf,ink,2);
    p(c,'M-66 62Q2 83 34 67Q22 83-36 79L-21 87Q-56 82-69 68ZM-33 93L24 93L30 89L21 112Z','#af42265c');
    p(c,'M-63 60Q-9 81 27 66M-60 81Q-12 95 27 81',null,'#fff5ae',1.6);
    p(c,'M-72 85Q-24 98 15 98',null,'#b75623',1.2);
  }
  A.beforeKite=(c,v)=>{
    const t=v.t,up=ease(t,1.42,2.77),breath=v.still?0:sin(t*1.87),wind=v.still?0:.65*sin(t*3.46)+.26*cos(4*t);
    const blink=v.still?0:ease(t,1.3,1.4)*(1-ease(t,1.44,1.57));
    at(c,519,501+breath*2.5,2.9,0,()=>{
      clothes(c,wind);
      at(c,-24,49,1,.083-.346*up+.006*breath,()=>{
        c.translate(24,-49);
        A.finHead(c,{t,lamp:v.light?.79+up*.21:0,gaze:-1.42+2.8*ease(t,1.13,1.64),
          end:1-.76*ease(t,2.05,3.24),closed:blink,sway:wind,close:false});
      });
    });
  };
  A.sunDust=(c,v)=>{
    const t=v.still?0:v.t;
    // 寓話の空から白い日差しを受け継ぎ、台詞のない間に素顔を見せる。
    c.save();
    c.globalAlpha*=.8*(1-ease(v.t,0,.44));
    c.fillStyle=rg(c,1136,303,0,1380,'#fffde4','#ffedc4','#9cd8f8');
    c.fillRect(0,0,1600,900);c.restore();
    glow(c,1513,47,534,'#fff3cc',.63);
    for(let j=0;j<55;j++){
      const x=HV.hash(j)*1790-120+32*t,y=HV.hash(j+94)*931-17*t;
      if(x<844&&y<673)continue;
      glow(c,x,y,5+HV.hash(j*4)*13,'#fff2b7',.45+.43*sin(t*2+j));
    }
  };
})();
