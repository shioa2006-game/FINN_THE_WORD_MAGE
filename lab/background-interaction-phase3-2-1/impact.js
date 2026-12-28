/* 着弾後だけの芝居。出来事の名前は HV.laws.apply の結果、時刻は着弾からの秒。
   物を変える責任は呼び出し元に残す。石の表面の霜だけは3.0-D版の不足分を補う。 */
window.Impact321=((P)=>{
  'use strict';
  const {sin,cos,PI,min,max,sqrt}=Math;
  const {p,at,e,glow,star,lg,rg}=P;
  const cut=t=>min(1,max(0,t));
  const ease=t=>{const f=cut(t);return f*f*(3-2*f);};
  const fade=(t,a,b)=>1-ease((t-a)/(b-a));
  function ink(c,opacity,paint){
    if(opacity<=0)return;
    const prior=c.globalAlpha;
    c.globalAlpha=prior*cut(opacity);
    paint();
    c.globalAlpha=prior;
  }
  // ふちは輪郭、中心は透過色。水の重さを下端に寄せる。
  function drop(c,x,y,r,angle=0){
    at(c,x,y,r/7,angle,()=>{
      p(c,'M0-12C-2-8-11 2-4 6Q0 9 4 6C11 2 2-8 0-12Z',lg(c,0,-10,0,9,'#e3ffff','#55d9fb','#2d7acb'),'#285d9a',1.5);
      p(c,'M-1-6Q-6 1-3 3Q-1 4-1-6M1 5Q4 4 4 1Q6 5 1 5','#ffffff');
    });
  }
  function wet(c,t,r,h){
    // 低い水冠と上方へ跳ねてから落ちる粒。水滴の常時表示は surface 側。
    const u=cut(t/.7),a=1-(1-u)**3;
    ink(c,fade(t,.32,.70),()=>{
      for(const d of [-1,1]){
        at(c,d*r*.53*a,-h*.17,[d*a*r/43,sin(PI*u)**.75*min(1.3,r/42)],0,()=>{
          p(c,'M-14 0Q3-6 5-44Q16-41 15-24Q25-36 40-34Q29-30 26-13Q36-19 48-11Q30-11 30-1Q8 4-14 0Z',
            lg(c,0,-44,0,4,'#feffff','#71e6ff','#318fe3af'),'#2974b6',2.5);
          p(c,'M-6-1Q5-6 6-42Q12-38 10-23Q5-4-6-1M16-18Q23-30 34-31Q22-28 22-17Z','#f7ffff');
        });
      }
      for(let j=0;j<8;j++){
        const f=cut((t-.028*(j%3))/.55);
        if(f>0&&f<1){
          const x=(j%2?1:-1)*r*(.3+(.6+.2*(j%4))*f);
          const y=-h*.52-(.85+.41*cos(j*3.9))*r*sin(PI*f)+h*.56*f;
          drop(c,x,y,(5.5+2.3*cos(j*2))*sin(PI*f)**.4,cos(j*4)*.78);
        }
      }
      e(c,0,0,r*1.56*a,r*.23*a,null,'#eaffff',2.2);
    });
  }
  function hot(c,t,r,h){
    const a=cut(t/.74);
    ink(c,fade(t,.33,.75),()=>{
      glow(c,0,-h*.42,r*1.95,'#ff6e25',.51);
      for(let i=0;i<11;i++){
        const u=cut((t-(i%4)*.045)/.59);
        if(!u||u===1)continue;
        const x=r*(sin(i*1.73)*(.38+u)+.1*sin(9*u+i)), y=-h*.42-r*u*(.65+.92*sin(i*2.3)**2);
        at(c,x,y,sin(PI*u)**.54,.4*sin(i*9-.9*a),()=>{
          p(c,'M-4 0L0-12L4-1L0 8Z','#ffb82a','#bd3d15',1.7);
          e(c,0,0,1.8,4,'#ffffd5');
        });
      }
      for(const d of [-1,1]){
        at(c,d*r*(.64+.5*a),-h*.35-r*a*.42,[d*r/48,r/48],a*.17,()=>{
          p(c,'M-6-32Q12-13 3-6Q1 2 4 14Q-4 6-1-6Q4-19-6-32Z','#ff903b','#ffe373',1.2);
        });
      }
    });
  }
  // 湯気の断面。ふくらむ白い腹と、薄紫の反射光を持つ巻き返し。
  function billow(c,x,y,r,w,tilt){
    at(c,x,y,[r*w,r],tilt,()=>{
      e(c,0,0,1.48,1.48,rg(c,0,0,0,1.48,'#fffefcea','#e4dbe998','#dde2ed00'));
      p(c,'M-.62 .71C-.53 .23-1.03 .1-.79-.36Q-.61-.78-.22-.64C.22-1.36 1.36-.47 .76 .18Q.67 .48 .04 .65Z',
        lg(c,0,-.9,0,.8,'#fffefac7','#f5f6fa8f','#d2c8dc00'));
      p(c,'M-.72-.33Q-.61-.7-.19-.56C.19-1.22 .99-.58 .71-.16C.6-.78 .18-.73-.08-.44Q-.48-.57-.72-.33Z','#ffffff96');
    });
  }
  function steam(c,t,r,h){
    // 残った粒がしぼむ最初の約0.2秒。着弾と同時に本体は既に乾く。
    for(let i=-2;i<=2;i++){
      const f=cut(t/(.095+.028*(i+2)));
      if(f<1)drop(c,r*.36*i,-h*(.62+.16*cos(i*2))-.22*r*f,5*(1-f),i*.32);
    }
    const speed=min(r/43,1.36);
    ink(c,fade(t,.1,.34),()=>glow(c,0,-h*.72,1.18*r,'#fff4d2',.65));
    // 左右に逃げる噴き出し。上昇するほど輪郭を失い、持ち上がった空気に渦を残す。
    for(const d of [-1,1]){
      const u=cut(t/.57);
      ink(c,ease(u/.09)*fade(u,.36,1),()=>{
        at(c,d*r*.46,-h*.63,[d*speed*sqrt(u),speed*sqrt(u)],0,()=>{
          p(c,'M-7 8Q3-24 24-31Q47-43 36-60Q62-41 33-25Q12-14 6 7Z',lg(c,0,1,0,-60,'#fffefb','#fff8f5ce','#fffc'));
        });
      });
    }
    // 温度差のある三筋を交互に立てる。初速の強い柱が抜けた後も、根元は少し遅れて立ち上る。
    for(let i=0;i<3;i++){
      const d=[-1,1,0][i],u=cut((t-[.045,.092,0][i])/1.37);
      if(!u||u===1)continue;
      const rise=(1-(1-u)**2.7)*(d?103:145);
      const baseX=d*r*.36,baseY=-h*.67-(i?0:2),v=t*5+i*2.4;
      const drift=d*speed*(18*u+8)+speed*8*sin(v);
      ink(c,ease(u/.08)*fade(u,.35,.97),()=>{
        at(c,baseX,baseY,[speed,speed],0,()=>{
          const sink=ease((u-.3)/.55)*rise*.64;
          const span=rise-sink,y=-sink,side=d||1;
          c.beginPath();c.moveTo(-5,y);
          c.bezierCurveTo(21*sin(v),y-span*.47,drift-26*side,-rise+span*.31,drift,-rise);
          c.bezierCurveTo(drift-14*side+12,-rise+span*.32,20*sin(v)+19,y-span*.48,5,y);
          c.fillStyle=lg(c,0,y,0,-rise,'#ffffff17','#fffefde6','#fffdf0be','#ffffff00');c.fill();
        });
      });
      for(let j=0;j<4;j++){
        const f=cut((t-[.045,.092,0][i]-.148*j)/(1.48-.054*j));
        if(!f||f===1)continue;
        const up=(1-(1-f)**2.15)*(d?119+16*d:158)*(1-.053*j);
        const x=baseX+speed*(d*(f*36+6)+20*sin(1.85*i+7.1*f+j*.94)*sqrt(f)+11*f*f);
        const y=baseY-up*speed;
        ink(c,ease(f/.092)*fade(f,.24,.97)*(.81-.11*j),()=>{
          billow(c,x,y,speed*(7+31*sqrt(f)+7*f),(1+.33*cos(j+i+f*5))*(d||1),sin(6*f+i+j)*.9);
        });
      }
    }
  }
  function crack(c,t,r,h){
    const a=cut(t/.44);
    ink(c,fade(t,.12,.39),()=>{
      for(let i=0;i<7;i++){
        const angle=i*(2*PI/7)+.12;
        const k=(.58+.18*cos(7*i))*r/33;
        at(c,0,-h*.45,sin(angle)>.2?k*.49:k,angle,()=>{
          p(c,'M34-1L73-9 68-2 110-3 58 7 62 0Z','#fffad3','#984637',2.6);
        });
      }
      star(c,2,-h*.59,(1-a)*21,'#fff1b6',.12);
    });
    for(let j=0;j<12;j++){
      const u=cut((t-.02*(j%3))/.64);
      if(!u||u===1)continue;
      const d=j%2?1:-1,x=d*r*(.22+u*(1.25+.4*cos(j*7.3)));
      const y=-h*.44*(1-u)-(1+.58*cos(j*2.4))*r*4*u*(1-u);
      ink(c,fade(u,.52,.99),()=>{
        at(c,x,y,.7+.31*sin(j*2.3),d*5*u+j,()=>{
          p(c,'M0-7L7-1 3 6-6 3-5-3Z','#8a7381','#443043',1.8);
          p(c,'M0-7L7-1 0 1-5-3Z','#ffdfb6');
        });
      });
    }
  }
  function crystal(c,x,y,k,angle){
    at(c,x,y,k,angle,()=>{
      c.beginPath();
      for(let j=0;j<6;j++){
        c.rotate(PI/3);c.moveTo(0,0);c.lineTo(0,-16);
        c.moveTo(-5,-13);c.lineTo(0,-8);c.lineTo(5,-13);
      }
      P.fs(c,null,'#2875ae',5);
      P.fs(c,null,'#f6ffff',2.65);
      star(c,0,0,6,'#ffffff');
    });
  }
  function freeze(c,t,r,h,mild){
    const u=cut(t/1.19);
    ink(c,fade(u,.28,.82),()=>{
      glow(c,0,-h*.51,r*1.8,'#90f5ff',.48);
      for(const d of [-1,1]){
        const a=1-(1-u)**4;
        at(c,d*r*a,-h*.35+.6*r*u,[d*(.4+a)*r/65,r/67],0,()=>{
          p(c,'M-22 0Q-11-12 18-5Q50 1 68-9Q54 7 14 4Q-16 6-22 0Z',lg(c,-22,0,68,0,'#d0ffff00','#c6f5ff','#fffe'));
        });
      }
    });
    if(mild)return;
    for(let i=0;i<6;i++){
      const v=cut((t-.044*i)/1.02);
      if(v===0||v===1)continue;
      const theta=i*2.4,reach=(.54+1.06*sqrt(v))*r;
      const x=cos(theta)*reach,y=-h*.56+sin(theta)*reach*.75-r*.28+v*v*r*.72;
      ink(c,fade(v,.54,.98),()=>crystal(c,x,y,ease(v/.13)*(.95+.28*sin(i*4.7)),theta+1.13*v));
    }
  }
  function melt(c,t,r,h,bowl){
    // 水鉢の浮き氷は 3.0-E live が描く。こちらは解ける音を落ちる滴と波紋で伝える。
    ink(c,fade(t,.18,.65),()=>glow(c,0,-h*.51,r*1.55,'#ffdf98',.43));
    const base=bowl?-h*.72:0;
    for(let i=0;i<5;i++){
      const u=cut((t-[.08,.294,0,.187,.38][i])/.8),d=i%2?1:-1;
      const x=r*(bowl?.20:.36)*(i-2);
      if(!u||u===1)continue;
      const y=base-(bowl?r*.91:h*.75)*(.97+.21*cos(i*2.3))*(1-cut((u-.18)/.56)**2);
      ink(c,fade(u,.05,.32),()=>crystal(c,x,y,.81*(1-u),d*u*.8));
      ink(c,ease(u/.25)*fade(u,.58,.77),()=>drop(c,x,y,7+1.72*cos(i*2.7),.07*d));
      if(u>.7){
        const f=(u-.7)/.3;
        ink(c,1-f,()=>e(c,x,base,r*.52*f,r*.10*f,null,'#efffff',2.6));
      }
    }
  }
  const lengths={wet:.70,hotstone:.75,steam:1.8,crack:.70,chill:1,freeze:1.25,melt:1.2};
  function draw(c,it,ev,t){
    if(!Object.hasOwn(lengths,ev))return false;
    // 演出終了後も担当済みを返す。汎用の飛沫などを後から重ねない。
    if(t<0||t>=lengths[ev])return true;
    const r=min(86,max(38,it.w*.55)),h=it.actor?min(it.h*.4,90):it.h;
    c.save();c.translate(it.x,it.y-it.lift);c.lineCap=c.lineJoin='round';
    if(HV.opts?.calm)c.globalAlpha*=.65;
    switch(ev){
      case 'wet':wet(c,t,r,h);break;
      case 'hotstone':hot(c,t,r,h);break;
      case 'steam':steam(c,t,r,h);break;
      case 'crack':crack(c,t,r,h);break;
      case 'chill':case 'freeze':freeze(c,t,r,h,ev==='chill');break;
      case 'melt':melt(c,t,r,h,it.kind==='bowl');break;
    }
    c.restore();
    return true;
  }

  // Opus の石の輪郭に沿わせる。素材側で ice を処理する版に替われば rest.ice が消え、この補助も外れる。
  function frost(c,it,t){
    if(it.kind!=='stone'||!it.rest?.ice)return false;
    const G=ObjectArt.kinds.stone.shape(it.seed??it.options?.seed??IndoorProps.seeds.stone);
    if(!G.body)return false;
    const {body,w,h}=G;
    c.save();c.scale(it.k,it.k);
    if(!it.up){c.beginPath();c.rect(-w,-h,w*2,h+3.6);c.clip();}
    c.clip(body);
    c.fillStyle=lg(c,0,6-h,0,6,'#f4ffffed','#6cc9f785','#2194dc55');c.fill(body);
    c.strokeStyle='#8ae8ff';c.lineWidth=5.3;c.stroke(body);
    c.strokeStyle='#efffff';c.lineWidth=2.65;c.stroke(body);
    for(const i of [-1,1])crystal(c,w*.23*i,6-h*(i<0?.55:.71),.39,.45*i);
    star(c,0,6-h*.68,3.5+1.8*sin(3*t),'#ffffff');
    c.restore();
    return true;
  }
  return {draw,frost,lengths};
})(HV.pen);
