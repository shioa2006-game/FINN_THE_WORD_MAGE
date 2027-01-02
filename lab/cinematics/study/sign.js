/* 067　ためらいが消える一画。ペン先と染みの軌跡は同じ曲線。 */
(() => {
  'use strict';
  const {p,e,l,r,rect,at,line,edge,ink,gold,jewel,seed,ramp,mix}=HandStudy.winter;
  function album(g){
    rect(g,74,42,872,446,35,'#090e22');
    rect(g,74,31,872,445,35,l(g,0,30,0,475,'#c26b48','#773241','#482134'),ink,4);
    rect(g,84,41,852,424,27,null,gold(g,100,40,923,460),2);
    rect(g,98,55,823,398,15,'#642f30',ink,2);
    for(let j=3;j>=0;j--)rect(g,103,62-j*2,811,385-j*2,12,
      j?l(g,0,60,0,450,'#ffe69a','#bd7141'):l(g,0,60,0,440,'#f2c782','#fff0c0','#f6d694','#d69356'),'#8b4c32',1.3);
    rect(g,138,74,751,336,6,null,'#b67c45',2);
    for(const y of [109,172]){
      line(g,'M152 '+(y+29)+'H875','#ba8454',1.55);
      at(g,219,y,1,0,()=>{
        p(g,'M0-17Q2-2 16 0Q2 2 0 16Q-2 2-16 0Q-2-2 0-17','#a2673c');
        line(g,'M46 1h72m17 0h50m15 0h21','#b68c60',9);
      });
    }
    for(const y of [101,205,315,407]){
      e(g,148,y,10,14,'#623032','#ffe2a7',2);
      at(g,0,y,1,0,()=>{
        line(g,'M90 6Q118-14 148 4','#6c3c2a',13);
        line(g,'M90 3Q118-17 148 1',gold(g,0,-10,0,6),10);
      });
    }
  }
  const strokes=[
    [.32,.5,333,270,362,269,389,263,421,264],
    [.57,.77,315,334,350,334,391,322,435,326],
    [.87,1.08,492,269,495,307,475,332,455,344],
    [1.16,1.31,529,248,531,275,528,305,526,338],
    [1.31,1.47,526,338,560,329,575,316,592,293],
    [1.56,1.73,632,267,653,268,682,259,717,259],
    [1.73,1.97,717,259,702,305,654,337,612,351],
    [2.04,2.2,686,302,707,311,727,328,741,346]
  ];
  const xy=(s,t)=>[2,3].map(i=>s[i]*(1-t)**3+3*s[i+2]*t*(1-t)**2+3*s[i+4]*t*t*(1-t)+s[i+6]*t**3);
  function trace(g,t){
    let end=[322,253],prev=0;
    for(const s of strokes){
      const [a,b]=s;
      if(t<a){
        const u=ramp(t,prev,a);
        return [mix(end[0],s[2],u),mix(end[1],s[3],u),prev?10*Math.sin(u*Math.PI):30*(1-u)];
      }
      const f=ramp(t,a,b);
      stroke(g,s,f);
      end=xy(s,f);prev=b;
      if(t<b)return [...end,0];
    }
    const h=ramp(t,2.2,2.57);
    return [end[0]+85*h,end[1]-44*h,h*88];
  }
  // 筆圧は画ごとに変える。払いは穂先が抜ける側へ細く。
  function stroke(g,s,f){
    const index=strokes.indexOf(s),sweep=[2,4,6].includes(index);
    const radius=u=>5.2*(1-.23*Math.cos(Math.PI*u*2))*(sweep?1-.94*u**3:1);
    let from=xy(s,0);
    for(let i=1;i<=28;i++){
      const u=Math.min(f,i/28),to=xy(s,u);
      line(g,`M${from}L${to}`,'#302646',2*radius(u));
      if(u>=f)break;
      from=to;
    }
    if(index===0||index===1||index===5)
      at(g,s[2],s[3],1,0,()=>p(g,'M-6-7Q-1-4 4-4L1 4Q-5 3-6-7','#302646'));
  }
  function sign(g,t){
    const bind=ramp(t,2.22,2.51);
    const rand=seed(143);
    for(let i=0;i<35;i++){
      const x=rand()*1024,y=rand()*512;
      e(g,x,y,17,17,r(g,x,y,17,'#cee0ff55','#d1e6ff00'));
    }
    at(g,512,256,1.025,-.046,()=>{
      g.translate(-512,-256);
      album(g);
      rect(g,163,226,707,183,11,l(g,0,225,0,409,'#723827','#b16a3c','#7d402f'),edge,2);
      rect(g,170,231,693,171,8,null,'#f5b868',1.6);
      // ペンを離してから札を欄に収める。
      at(g,9*(1-bind),-19+40*bind,1,0,()=>{
        const y0=187;
        rect(g,181,y0+16,673,184,13,'#57212960');
        rect(g,177,y0,676,190,12,l(g,0,187,0,382,'#fffde9','#fff5d8','#fce7bb','#dfae71'),'#894a31',2.3);
        rect(g,189,199,652,165,6,null,'#b38749',1.8);
        for(const x of [211,816])for(const y of [221,342])at(g,x,y,.57,0,()=>{
          p(g,'M0-20Q2-3 18 0Q3 4 0 20Q-2 4-18 0Q-3-3 0-20',gold(g,0,-20,0,20),'#b1782e',1);
        });
        for(let i=0;i<390;i++)e(g,186+rand()*652,193+rand()*170,rand()*1.6,.47,'#95652a24');
        const [x,y,h]=trace(g,t);
        const tilt=-.035-(y-274)*.00135+.13*ramp(h,0,66);
        at(g,x,y-h,1,tilt,()=>{
          g.save();g.globalAlpha=1-ramp(h,0,65);
          at(g,49,6,[1,.21],-.16,()=>e(g,0,0,97,97,r(g,0,0,97,'#6e312c6b','#81342400')));
          at(g,7,3,[1,.29],0,()=>e(g,0,0,19,19,r(g,0,0,19,'#54322a9f','#53342000')));
          g.restore();
          // (0,0)が金のペン先。接筆中は字の終点と同じ変換で描く。
          const press=ramp(t,.14,.32)*(1-ramp(t,2.20,2.54));
          const angle=-.047*press+.045*(1-press)+.012*Math.sin(t*5);
          HandStudy.grip(g,0,0,.86-.035*press,angle,press,ramp(t,2.32,2.56));
        });
      });
      for(const side of [-1,1])at(g,side<0?163:870,404,[-side,1],0,()=>{
        p(g,'M0-62Q19-34 64 1H3Z',l(g,12,-49,31,9,'#a85339','#73303a','#3c1d33'),ink,2);
        line(g,'M4-51L56 0',gold(g,0,-50,40,2),3);
        jewel(g,14,-14,6,true);
      });
    });
  }
  HandStudy.register('067',(g,t)=>sign(g,t*3));
})();
