/* 晴天の遠景と中庭の地面。乱数は房や段ごとに独立。中断の前後で筆順を変えない。 */
window.Garden = ((P) => {
  'use strict';
  const {e,lg,rg,p,poly,line,at,mix,a}=P;
  const {sin,cos,PI,abs,max,min,pow,sqrt,floor}=Math, tau=2*PI;
  function dice(n) {
    return () => ((n=Math.imul(n,1664525)+1013904223>>>0)/4294967296);
  }
  function sky(c) {
    c.fillStyle=lg(c,0,0,0,295,'#298ffd','#439ffd','#72bcfc','#a8d9ff','#def6fc');
    c.fillRect(0,0,1600,900);
    c.fillStyle=rg(c,196,182,0,603,'#d1edff2a','#c4eeff00');
    c.fillRect(0,0,1600,360);
  }
  // 積雲。尾流から順に重ね、光の側の縁だけを細かく崩す。
  const formations=[
    [[45,119,32,8],[101,122,47,12],[135,86,26,13],[156,95,26,21],[137,109,51,28],[161,54,35,33],[180,86,42,32],[203,126,56,27],[232,97,35,30],[262,57,35,26],[244,132,49,12],[186,121,39,13]],
    [[400,195,74,18],[472,174,49,29],[545,176,59,34],[584,155,42,37],[608,177,31,26],[645,195,45,13],[663,202,13,9],[692,210,27,8]],
    [[886,98,32,9],[927,83,43,20],[925,73,29,24],[952,76,49,32],[967,106,25,15],[974,95,40,22],[994,139,58,26],[1031,148,101,25],[1080,104,51,26],[1107,96,50,39],[1153,50,59,43],[1133,54,35,22],[1177,52,41,34],[1197,6,45,32],[1144,99,39,41],[1042,135,40,31],[978,133,37,29],[960,151,53,17],[920,170,39,8],[1020,161,58,8]],
    [[1187,144,32,10],[1253,125,75,17],[1288,111,29,15],[1315,113,32,9],[1317,125,24,9],[1341,116,22,6]],
    [[1313,214,68,10],[1375,191,39,10],[1407,185,50,26],[1456,170,64,21],[1509,156,42,29],[1540,137,49,47],[1588,104,54,51],[1592,146,53,25],[1640,111,37,28]]
  ];
  function cloud(c,arr,seed,opacity=1) {
    const rand=dice(seed);
    // 高いところほど影の青が深い。吹き流された小さな塊も同じ筆致にする。
    for(const [x,y,w,h] of arr){
      const tilt=-.08-rand()*.12;
      at(c,x,y,1,tilt,()=>{
        c.globalAlpha=opacity;
        const shade=lg(c,-.29*w,-.91*h,.24*w,h,'#ffffff','#f6f9ff','#e6f0ff','#c1ddff','#abd3fc');
        const puff=(x,y,rx,ry,tint,angle=0)=>e(c,x,y,rx,ry,tint,null,0,angle);
        puff(0,0,w*.92,h*.87,shade);
        // 輪郭は大きい房→小さい房。影側と光側のあいだにちぎれ雲を置く
        for(let i=0;i<27;i++){
          const v=tau*i/27, x=w*.82*cos(v),y=h*.8*sin(v);
          const r=(.10+.28*rand())*h;
          puff(x,y,r+w*.08,r*.87,shade);
          for(let j=0;j<8;j++){
            const b=tau*j/8, px=x+(r+w*.07)*cos(b),py=y+r*.77*sin(b);
            puff(px,py,.85+r*.43*rand(),.7+r*.39*rand(),shade);
          }
        }
        for(let i=0;i<24;i++){
          const v=rand()*tau, d=sqrt(rand()),cx=w*.83*cos(v)*d,cy=h*.78*sin(v)*d;
          const k=h*(rand()*.33+.11);
          const tint=cy/h+cx/w*.45<-.12?'#ffffff96':'#a3c7f642';
          puff(cx,cy,k*1.1,k*.78,tint);
          for(let j=0;j<9;j++){
            const phi=rand()*tau;
            puff(cx+cos(phi)*k,cy+sin(phi)*k*.72,.4+rand()*k*.41,.4+rand()*k*.33,tint);
          }
          puff(cx-k*.83,cy+k*.27,k*.68,k*.44,tint);
          puff(cx+k*.8,cy,k*.46,k*.38,tint);
        }
        for(let i=0;i<16;i++){
          const u=rand()-.5, px=u*w*1.7, py=-h*(.32+.55*sqrt(1-u*u*4)),r=(.03+.18*rand())*h;
          puff(px,py,r*1.6,r,'#ffffffb8');
          puff(px-1.65*r,py+.34*r,r*.84,r*.62,'#ffffffa8');
        }
      });
    }
  }
  function wisps(c) {
    const r=dice(713);
    for(const [x,y,w,h] of [[35,97,17,3],[115,151,38,6],[206,163,49,5],[281,134,49,5],[359,165,31,4],[413,138,32,7],[453,154,16,4],[694,206,32,6],[779,148,38,4],[814,137,20,5],[897,113,27,4],[1217,165,72,5],[1272,77,32,4],[1350,109,19,4],[1390,173,44,5],[1576,66,25,3]]){
      for(let i=0;i<48;i++){
        const d=r()-.5, k=r();
        e(c,x+d*w*2,y-d*w*.45+(r()-.5)*h*2,(.15+r()*.21)*w*k,h*(.13+.46*r())*k,'#ffffff70',null,0,-.21);
      }
    }
    const cl=[];
    for(let i=0;i<54;i++)cl.push([30*i,198+74*sin(i/54*PI)-r()*25,12+r()*29,5+14*r()]);
    cloud(c,cl,448,.72);
  }
  // 三筋の稜線。陰になる尾根、日向の木立、樹冠の筆あとを別々に置く。
  function ridge(c,z) {
    const r=dice(4081+123*z), phase=z*3.65;
    const profile=x=>191+64*max(0,1-abs(x-800)/783)+z*18+
      sin(.016*x+phase)*11+sin(.006*x+phase-.5)*10+sin(.036*x+phase)*4+sin(.071*x-2*phase)*2;
    const pal=[['#4c92ab','#539eb2','#6eafab','#91c2a0','#acd48f'],['#24668a','#267e92','#409789','#74b676','#adce66'],['#165775','#186d76','#398e68','#64a956','#94c453']][z];
    c.fillStyle=lg(c,0,182,0,355,pal[2],pal[0]); c.beginPath();c.moveTo(0,390);
    for(let i=0;i<=1600;i+=3)c.lineTo(i,profile(i)+r()*3);
    c.lineTo(1600,390);c.fill();
    for(let i=0;i<860;i++){
      const x=r()*1620-10, y=profile(x)+r()*53,lit=.74+.24*sin(x*.057+y*.15)+.27*cos(x*.023-y*.08)+r()*.44;
      const radius=2.5+r()*5+z*1.1;
      const k=min(3,max(0,floor((lit-.28)*3)));
      e(c,x,y,radius*1.14,radius*.77,pal[k],null,0,-.32);
      for(let j=0;j<11;j++){
        const u=r()*2-1,v=abs(u)*.48+r()*.85-.85;
        const sx=x+radius*u,sy=y+radius*v;
        const col=pal[min(4,max(0,k+floor(.68+r()*.65-u*.48-v*.97)))];
        e(c,sx,sy,1+r()*radius*.28,1.3+r()*radius*.26,col,null,0,-.67+u);
      }
    }
    c.fillStyle=rg(c,792,305,0,396,'#bcf6ff18','#ccfdff00');
    c.fillRect(0,0,1600,356);
  }
  // 石灰岩の細粒と雲状の鉱物のむら。採石面だけに使う周期ノイズを一度用意。
  function mineral(){
    const r=dice(3017),n=256,cv=P.canvas(n,n),g=cv.getContext('2d');
    const pixels=g.createImageData(n,n), v=new Float32Array(n*n);
    for(const [grid,weight] of [[8,.32],[16,.29],[32,.25],[64,.3],[128,.22],[256,.14]]){
      const field=Float32Array.from({length:grid*grid},()=>r()*2-1);
      const get=(x,y)=>field[(y%grid)*grid+x%grid];
      for(let j=0;j<n;j++){
        const y=j*grid/n,iy=floor(y),dy=y-iy;
        for(let i=0;i<n;i++){
          const x=i*grid/n,ix=floor(x),dx=x-ix;
          v[j*n+i]+=weight*((get(ix,iy)*(1-dx)+get(ix+1,iy)*dx)*(1-dy)+(get(ix,iy+1)*(1-dx)+get(ix+1,iy+1)*dx)*dy);
        }
      }
    }
    for(let i=0;i<v.length;i++){
      const k=4*i,hi=v[i]>0;
      pixels.data[k]=hi?255:174; pixels.data[k+1]=hi?254:96; pixels.data[k+2]=hi?239:43;
      pixels.data[k+3]=abs(v[i])*(hi?240:82);
    }
    g.putImageData(pixels,0,0); return cv;
  }
  function paving() {
    // 透視の強さは遠端ほど抑え、各段の長辺を少しずつずらす。
    const rows=[];let y=491,i=0;
    while(y<904){
      const h=8.4*pow((y-320)/171,1.74);
      rows.push([i++,y,h]); y+=h;
    }
    const stoneRow=([index,y,h])=>c=>{
      const r=dice(index*137+294);
      const k=(y-320)/171, gap=.37+.26*k;
      let u=-990/k-r()*56;
      const point=(u,v)=>[800+u*(v-320)/171,v];
      while(u<850/k) {
        const j=u+40+r()*28, b=y+gap*.4, a1=y+h-gap*.5;
        const w=.23+r()*.72,t=gap/k;
        const q=[point(u+t,b+w),point(u+t+1.2,b),point(j-t-1,b+r()*.3),point(j-t,b+.8),
          point(j-t,a1-w),point(j-1.1,a1),point(u+1.45,a1),point(u+t,a1-w)];
        const tint=mix('#efc099','#fff0d5',.31+r()*.62);
        poly(c,q,lg(c,0,y,0,y+h,mix(tint,'#fffaee',.19),tint));
        line(c,q.slice(0,4),'#fffcecce',.45+.32*k);
        line(c,q.slice(4,7),'#b783586e',.21+k*.12);
        const n=floor(h/3);
        for(let z=0;z<n;z++){
          const [x,y1]=point(u+2+r()*(j-u-4),y+h*(.07+r()*.86));
          const l=r()*2.6*k;
          poly(c,[[x-l,y1],[x,y1-k*.7],[x+.52*l,y1-.23*k],[x+1.2*l,y1],[x-.2*l,y1+k*.39]],r()>.31?'#fffde844':'#bf75421c');
        }
        if(r()<.35){
          const [x1,y2]=q[4];
          poly(c,[[x1,y2],[x1-1.6*k,y2+.62*k],[x1-.83*k,y2-.15*k],[x1-k,y2-1.24*k]],'#ad733b60');
        }
        u=j;
      }
    };
    return [c=>{c.fillStyle=lg(c,0,490,0,900,'#c59c7c','#af7b42'); c.fillRect(0,490,1600,410);},
      ...rows.map(stoneRow), c=>{
        const texture=mineral();
        c.save(); c.beginPath();c.rect(0,490,1600,410); c.clip();
        for(const [x,y,alpha] of [[1.43,.79,.53],[.71,.46,.49]]){
          c.save(); c.scale(x,y); c.globalAlpha=alpha;
          c.fillStyle=c.createPattern(texture,'repeat'); c.fillRect(0,490/y,1600/x,410/y); c.restore();
        }
        c.restore(); texture.width=0;
        c.fillStyle=lg(c,0,490,0,917,'#fff1e67a','#fff7dc22','#ffd78908');c.fillRect(0,490,1600,410);
      }];
  }
  function lawns(c,side){
    const r=dice(1931+side*43);
    at(c,side===1?0:1600,0,[side,1],0,()=>{
      const d='M-5 541L272 521Q321 519 325 527Q337 539 227 551L-5 578Z';
      p(c,'M-5 542L310 530L326 528Q337 543 229 557L-5 584Z',lg(c,0,518,0,583,'#886c4b','#d1ab82','#b48b60'),'#81644f',1);
      p(c,d,lg(c,0,516,0,580,'#86ac1c','#a9cc28','#c7e443'),'#fff5de',6.9);
      p(c,'M-6 571L220 546Q347 533 312 522',null,'#778721',1.2);
      for(let x=0;x<329;x+=12+(1-x/330)*22) {
        let y=577-.12*x-max(0,pow((x-235)/90,3))*9;
        line(c,[[x-5,y-3],[x,y+2],[x,y+6]],'#866344',.94);
      }
      c.save();c.clip(P.path(d));
      for(let i=0;i<1900;i++){
        const x=r()*330,y=518+61*r(),k=r()*4;
        poly(c,[[x-1,y],[x+r()*2-1,y-k],[x+1,y]],['#ffff938c','#688a1745','#e3ed7577'][i%3]);
        if(i%18===0)e(c,x,y,1+r()*1.2,.5+r()*1.1,'#fffef2');
      }
      c.restore();
    });
  }
  function bed(c,side) {
    const r=dice(side*849+770);
    at(c,side===1?0:1600,0,[side,1],0,()=>{
      p(c,'M395 515L407 501H674L678 515Z','#47321e65');
      const palettes=[['#244b39','#2b6621','#609722','#98c92c','#cae844'],['#164e54','#4167b0','#648eea','#89bcff','#d8f7ff'],['#315529','#88ab55','#f6e9bc','#fffbeb','#fff'],['#52511b','#b37b0b','#f6af08','#ffe112','#fff981']];
      function mass(x,y,w,h,tone,n){
        const pal=palettes[tone];
        e(c,x,y,w,h,pal[0]);
        for(let i=0;i<n;i++){
          const v=r()*tau,rad=sqrt(r()),u=rad*cos(v),z=rad*sin(v),a=x+w*u,b=y+h*z;
          const k=HV.clamp(floor(2.6-z*1.7-u*.56+r()*1.8-.83),1,4);
          if(!tone){
            const d=3+r()*5, s=u*4+r()*6-3;
            poly(c,[[a,b],[a+s*.24-2.8,b-d*.6],[a+s,b-d],[a+s*.78+1.7,b-d*.48]],pal[k]);
          } else {
            const size=.93+1.54*r();
            e(c,a,b,size*1.55,size*1.23,pal[k-1]);
            for(let j=0;j<4;j++)e(c,a+size*cos(v+j*1.57),b-1+size*.81*sin(v+j*1.57),size*.84,size*.63,pal[k],null,0,v+j*1.57);
            e(c,a,b-1,size*.42,size*.4,tone===1?'#eefbff':'#eca722');
          }
        }
      }
      c.save();c.beginPath();c.rect(396,444,283,64);c.clip();
      for(let j=0;j<13;j++)mass(419+j*20,501,16+r()*7,6+r()*13,0,104);
      for(let j=0;j<6;j++)mass(416+j*8,485+r()*11,8.5,6.7,1,21);
      for(let j=0;j<10;j++)mass(460+j*6,497+r()*6,6,4,2,8);
      for(let j=0;j<12;j++)mass(515+j*6,492+r()*10,6,5.6,3,9);
      for(let j=0;j<11;j++)mass(594+j*6,497+r()*6,6,4,2,7);
      mass(660,497,13,19,0,93);c.restore();
      for(let j=0;j<13;j++){
        const x=400+j*21;
        poly(c,[[x,508],[x+21,508],[x+20,514],[x-1,514]],mix('#c89161','#f6deb8',r()),'#74563b',.6);
        poly(c,[[x+3,505],[x+24,505],[x+21,508],[x,508]],'#ffe8c3','#96704b',.5);
      }
      line(c,[[400,514],[672,514]],'#7b6142',1.3);
    });
  }
  return {
    back:()=>[sky,...formations.map((arr,i)=>c=>cloud(c,arr,1048+i*163)),wisps,...[0,1,2].map(z=>c=>ridge(c,z))],
    mid:()=>[...paving(),...Academy.jobs(),c=>lawns(c,1),c=>lawns(c,-1),c=>bed(c,1),c=>bed(c,-1)],
    // 広場は手前まで開く。わずかな周辺の色だけを前景面に保持。
    front:()=>[c=>{c.fillStyle=rg(c,802,429,544,977,'#8c372000','#914e1913');c.fillRect(0,0,1600,900);}]
  };
})(HV.pen);
