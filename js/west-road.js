/* 西口の共通原画。氷・支柱・轍に落ちる光、二台の走路と乗り口。
 * 本編と試写室の両方で同じ座標系を使う。進行の印は描画から操作しない。 */
((H)=>{
  'use strict';
  const {at,p,e,lg,rr,glow,star}=H.pen,{sin,cos,PI}=Math;
  const D=H.west={},unit=x=>H.clamp(x,0,1),smooth=x=>(x=unit(x),x*x*(3-2*x));
  D.stop={wintercart:[615,438,.35],sledge:[1140,448,.33]};
  D.dock=(blue,drop=0)=>{
    const [x,y,z]=D.stop[blue?'sledge':'wintercart'];
    return [x,y+.375*drop,z-.0007*drop];
  };
  D.posts=[[635,402,.878],[755,550,.996],[1010,574,1.015],[1245,455,.92]];
  const bronze=(c,x,w)=>lg(c,x,0,x+w,0,'#612933','#bb5e36','#ffe598','#ed9953','#8a3a28');
  const dark='#27203e';
  D.base=(c,on,t)=>{
    e(c,20,36,90,11,'#25396447');
    if(on)at(c,0,31,[1,.27],0,()=>glow(c,0,0,248,'#ffb337',.57+.06*sin(t*4)));
    rr(c,-11,-26,28,63,3,lg(c,-11,0,18,0,'#5d3541','#bc7755','#904633','#472535'),dark,3);
    p(c,'M-6 30V8L-3 17V28M10 32L8 4M2 11L4 25',null,'#57323a',2);
    for(const y of [1,22])rr(c,-14,y,33,6,2,bronze(c,-14,32),dark,2);
    p(c,'M-49 35Q-24 36-17 29Q-8 26 6 32Q19 25 37 32L64 36Q17 47-49 35Z',
      lg(c,0,28,0,42,'#ffffff',on?'#ffe09c':'#b3ceed','#6986b5'));
    // 溝は交換中にも残す。
    rr(c,-17,-27,37,25,4,bronze(c,-17,37),dark,3);
    p(c,'M-14-25H16',null,dark,4);
  };
  D.ice=(c,on,t,spare=false)=>{
    const d='M-82-48L-24-94L-17-91V-73H68L81-62V-33L69-22H-17V-6L-24-2Z';
    const col=on?'#a84a21':'#1e467b',core=on?'#fffbd5':'#c1f7ff';
    if(on)glow(c,0,-44,176,'#ffb835',.59+.05*sin(6*t));
    p(c,d,lg(c,0,-94,0,-5,...(on?['#ffffd8','#ffb52c','#fffed3','#ffa42e','#a7492b']:
        ['#8ff5ff','#edffff','#63c8ee','#4286ce','#4869a9'])),on?'#71311d':dark,4);
    p(c,'M-80-49L-25-92L-31-78L-64-48L-32-17L-25-6Z M-18-73H68L60-65H-29Z',core);
    p(c,'M-63-48L-26-13V-29H65L78-36L69-23H-18V-5L-24-3Z M68-72L80-62V-34L67-27Z',on?'#d86828':'#285a9b');
    p(c,'M-65-48L-28-78V-65H62L69-58V-36L62-30H-28V-17Z',
       lg(c,-6,-68,3,-29,...(on?['#ff9626','#fff386','#ffbb27']:['#3796c8','#95eaff','#309dd3'])),core,2);
    p(c,'M-45-62L-22-31L-4-31L-27-66ZM13-64L-3-31H9L27-64ZM29-64L13-31H18L37-64Z','#ffffff50');
    p(c,'M-56-48L-33-66V-55H47V-41H-33V-31Z',on?'#fffef8':'#205c91',on?'#d26a17':'#d5ffff',1.8);
    p(c,'M-79-49L-24-92M-17-71H67L78-62M-12-29H63',null,'#ffffffed',2.4);
    for(const x of spare?[14,57]:[57]){
      const w=x===14?19:13;
      rr(c,x-w/2,-76,w,57,3,bronze(c,x-w/2,w),dark,2.2);
      for(const y of [-69,-26])e(c,x,y,3,3,'#fff1ae','#85402a',1.6);
      p(c,'M'+x+' -58l8 10 -8 10 -8 -10Z',on?'#fffdd2':'#274a79','#71352b',1.6);
      star(c,x,-48,6,core);
    }
    for(let j=0;j<3;j++)star(c,[36,-45,-10][j],[-67,-72,-26][j],3+2*sin(4*t+2*j),'#fff');
    if(on){
      glow(c,-28,-48,68,'#fff2a1',.53);
      for(let i=0;i<6;i++){
        const u=(i/6+t*.34)%1;
        star(c,70-152*H.hash(i+44)-u*21,-57-u*72+sin(i*43)*17,4*sin(PI*u),'#fffac4');
      }
    }
  };
  // そりの座標は地面上の中心。原画は右向き、町へ進むときは左向き。
  D.sled=(c,blue,t,x,y,z,speed=0,options={})=>{
    at(c,x,y,[options.right?z:-z,z],options.tilt||0,()=>{
      e(c,12,2,771,38,'#202e5d38');
      c.translate(-768,-900);
      H.westSled(c,blue,t,speed,options);
    });
  };
  // 左の折れと右の折れでいったん減速する。旋回は雪けむりの奥、次の直線で手綱が張る。
  D.arrive=(c,blue,t,u,opts={},drop=0)=>{
    const [x,y,z]=D.dock(blue,drop);
    const nodes=[[blue?1410:1110,295+drop,.18-drop*.00029],[847,311+drop*.94,.193],[818,360+drop*.81,.205],
       [1050,399+drop*.67,.223],[1114,438+drop*.45,.25],[x,y,z]];
    const cuts=[0,.21,.33,.54,.67,1];
    let k=0;while(k<4&&u>cuts[k+1])k++;
    const f=smooth((u-cuts[k])/(cuts[k+1]-cuts[k])),[a,b,s]=nodes[k].map((r,i)=>H.lerp(r,nodes[k+1][i],f));
    const turn=Math.min(Math.abs(u-.27),Math.abs(u-.605));
    const spray=1-smooth(turn/.069),speed=smooth(u*9)*smooth((1-u)*7)*(1-.7*spray);
    c.save();c.globalAlpha*=1-smooth(spray*1.25);
    D.sled(c,blue,t,a,b,s,speed,{...opts,right:u>.27&&u<.605,tilt:.025*sin(u*4*PI),joy:1});
    c.restore();
    if(!spray)return;
    for(let i=0;i<13;i++){
      const X=a+(H.hash(500+i)-.5)*235,Y=b-34-H.hash(i+900)*92;
      glow(c,X,Y,124,'#c1e9ff',.18*spray);
    }
    // 手前へ向く間も、雪の奥を横切るランタンの位置を追えるようにする。
    const side=1-2*smooth((u-.201)/.138)+2*smooth((u-.536)/.138);
    const lx=a+side*(blue?89:121)*s,ly=b-(blue?350:307)*s;
    glow(c,lx,ly,69,'#ffb939',.94*spray);
    glow(c,lx,ly,23,'#fffbdc',spray);
  };
})(window.HV);
