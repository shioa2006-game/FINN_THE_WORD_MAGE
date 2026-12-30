/* 1600×900。石と真鍮は同じ左上の空を映す。静止画の筆に時刻を渡さない。 */
window.NorthPaint = ((P) => {
  'use strict';
  const {sin,cos,PI} = Math, tau=PI*2;
  const {p,e,lg,rg,at,glow,line,star,poly,mix,rr} = P;
  const ink='#20172f',gilt='#ffc878',white='#ffefbb';
  function brush(c,seed) {
    let k=seed;
    const rand=()=>((k=Math.imul(k,1664525)+1013904223>>>0)/4294967296);
    const fill=(x,y,w,h,col)=>{c.fillStyle=col;c.fillRect(x,y,w,h);};
    const vert=(y,h,...stops)=>lg(c,0,y,0,y+h,...stops);
    const horiz=(x,w,...stops)=>lg(c,x,0,x+w,0,...stops);
    const gem=(x,y,r,col='#42dbdd')=>{
      e(c,x,y,r,r,ink,gilt,1.5);
      e(c,x,y,r*.77,r*.77,rg(c,x-r*.18,y-r*.36,0,r*1.13,'#fffbd9',col,'#163054'));
      star(c,x-r*.32,y-r*.38,r*.55,'#fffdeb');
    };
    const path=(d,f,s,w)=>p(c,d,f,s,w);
    function clip(d,fn) { c.save(); c.clip(new Path2D(d));fn();c.restore(); }
    const mirror=fn=>{for(const s of [1,-1])at(c,s===1?0:1600,0,[s,1],0,()=>fn(s));};
    const arch=(x,y,w,h)=>`M${x-w} ${y+h}v${-(h-w)}q0 ${-w*.68} ${w} ${-w}q${w} ${w*.32} ${w} ${w}v${h-w}Z`;
    function molding(d,width=26,warm=false) {
      for(const [f,col] of [[1,ink],[.92,warm?'#854433':'#465878'],[.79,warm?'#cf7442':'#7488a0'],[.67,'#382842'],[.58,'#d88945'],[.52,'#ffe39a'],[.43,'#6c3943'],[.34,warm?'#a9562f':'#153450'],[.13,'#251836'],[.038,'#ffda8b']])path(d,null,col,width*f);
    }
    function rosette(x,y,r,n=8,color='#227e9a') {
      at(c,x,y,r/100,0,()=>{
        e(c,0,0,103,103,'#2d1b39',ink,7);
        for(const j of [102,96,86,79,39]) e(c,0,0,j,j,null,j===96?'#c37b3d':gilt,j===96?5:2);
        for(let i=0;i<n;i++)at(c,0,0,1,tau*i/n,()=>{
          path('M0-84Q42-56 0-13Q-42-56 0-84',vert(-82,70,'#fffdd1',color,'#16365b'),white,2);
          path('M0-80L9-51L0-25L-9-51Z',color,white,1.7);
          star(c,0,-54,10,white);gem(0,-92,3.8,color);
          at(c,0,0,1,PI/n,()=>{path('M0-73L7-59L0-33L-7-59Z','#b96049',gilt,1.8);star(c,0,-52,5,white);});
        });
        e(c,0,0,27,27,'#1f2e4a',gilt,4);star(c,0,0,28,white);gem(0,0,12,color);
      });
    }
    function beam(x,y,w,h=21) {
      fill(x,y,w,h,vert(y,h,'#fae2ae','#ac6746','#603048','#281c37','#ca854b','#f6bc64','#512e39'));
      fill(x,y+h,w,8,vert(y+h,8,'#160927a9','#16092700'));
      for(let i=x+10;i<x+w-3;i+=30)e(c,i,y+h*.45,1.6,1.5,'#ffe5a6');
    }
    function pillar(x,y,w,h,warm=false){
      const l=x-w*.5;
      const palette=warm?['#321b31','#975037','#e8a764','#813e32','#522340','#301428']:['#1c1837','#514467','#8c88a1','#475977','#282945','#121731'];
      fill(l,y,w,h,horiz(l,w,...palette));
      for(let i=1;i<=9;i++){
        const u=l+w*i/10;
        fill(u,y,.026*w,h,'#140e263d');
        fill(u+1.5,y,1.5,h,'#fff2cc41');
      }
      for(let i=0;i<42;i++){
        const u=l+w*rand(),v=y+h*rand();
        fill(u,v,1+rand()*2,rand()*(y+h-v)*.4,'#a866621d');
      }
      for(const s of [1,-1])at(c,x,s>0?y:y+h,[w/100,s*w/100],0,()=>{
        path('M-70 0H70L46 59H-46Z',horiz(-64,128,'#51314b','#e3b678','#a66450','#36203a'),ink,3);
        for(let i=-2;i<=2;i++)path(`M${i*21} 54l-10-33 10-16 10 16Z`,i%2?'#9a3944':'#1e5666',white,1.6);
        for(const [v,z] of [[-8,152],[47,117],[69,105]])beam(-z/2,v,z,v===69?8:20);
        star(c,0,29,13,white);
      });
    }
    function sconce(x,y,z=1,blue=false) {
      at(c,x,y,z,0,()=>{
        const color=blue?'#58dcff':'#ff952d';
        path('M0-420V-45M-8-402L-1-52 8-403',null,'#3b1c30',4);
        path('M-2-399V-52',null,gilt,1.4);
        path('M0-57L15-32 27-20 18 22 0 50-18 22-27-20-15-32Z',horiz(-27,54,'#3f2437','#bb6930','#ffde85','#834033','#3b2241'),ink,2.6);
        path('M-20-18L0-24 20-18 14 20 0 27-14 20Z',vert(-24,52,color,'#fffde2','#ffffea',color),white,2);
        path('M0-21V26M-22-18L-9-9-16 17M22-18L9-9 16 17M0 39V57',null,'#754033',2);
        beam(-29,-26,58,8);beam(-21,20,42,6);gem(0,54,4.5);
        glow(c,0,0,117,color,.36);glow(c,0,0,50,'#ffeab4',.45);
      });
    }
    function field(y=446,warm=false){
      fill(0,y,1600,900-y,vert(y,900-y,...(warm?['#573143','#ae6746','#ce9161','#95604d','#45243c']:['#171932','#41446b','#666889','#50587e','#202339'])));
      const perspective=t=>y+454*(t*t*.86+t*.14);
      for(let row=0;row<12;row++){
        const a=perspective(row/12), b=perspective((row+1)/12);
        for(let j=-13;j<13;j++){
          const dx=j*108, k=(a-y)/390+.66,m=(b-y)/390+.66;
          poly(c,[[800+dx*k,a],[800+(dx+108)*k,a],[800+(dx+108)*m,b],[800+dx*m,b]],
            rand()>.52?'#ffe3a50b':'#190e2711','#1c123c63',1.25);
          line(c,[[800+(dx+1)*k,a+2],[800+(dx+107)*k,a+2]],'#ffedcf42',1);
        }
      }
      for(let i=0;i<1000;i++)fill(rand()*1600,y+rand()*450,rand()*45,rand()*1.5,rand()<.5?'#fff5df18':'#210f241a');
      fill(0,y,1600,37,vert(y,37,'#1a0c2db5','#18152700'));
    }
    function inlay(x,y,r,ratio,warm=false) {
      at(c,x,y,[1,ratio],0,()=>{
        e(c,0,0,r,r,warm?'#8c3846b3':'#142a5366','#24142eb0',9);
        for(const v of [0,6,21,25,55,r*.52])e(c,0,0,r-v,r-v,null,v===21?'#ffcb80ac':'#ffeead83',v===21?6:2.5);
        for(let i=0;i<56;i++)at(c,0,0,1,i*tau/56,()=>{
          star(c,0,r-40,i%4?8:16,'#ffe396bc');
          if(i%4===0){
            path(`M0 38L${-r*.105} ${r*.56} 0 ${r-70} ${r*.105} ${r*.56}Z`,'#fff4af15','#f0c38e75',2);
            path(`M0 37V${r-70}L${r*.1} ${r*.56}Z`,'#0c123e41');
          }
        });
        e(c,0,0,56,56,'#203950',gilt,3);star(c,0,0,57,gilt);
      });
    }
    function sky(night=false,sunset=false) {
      fill(0,0,1600,900,vert(0,435,...(night?['#121231','#1c3065','#4168a1','#f3aebd']:sunset?['#475292','#c082ac','#ffbd88','#fff9d7']:['#356aba','#80ccf0','#ffe3c3','#fff5d6'])));
      for(let j=0;j<19;j++){
        const x=rand()*1600,y=40+rand()*281;
        for(let i=0;i<28;i++)e(c,x+(rand()-.5)*380,y+rand()*20,30+rand()*112,1+rand()*9,night?'#94ceff07':'#fff8d918',null,0,-.06);
      }
      if(night)for(let i=0;i<640;i++){
        const x=rand()*1600,y=rand()*390;
        star(c,x,y,rand()**6*4+.7,i%4?'#d6faff93':'#feefbe');
        if(i%15===0)glow(c,x,y,10,'#badbff',.55);
      }
    }
    function pine(x,y,z,tint=0){
      at(c,x,y,z,0,()=>{
        fill(-2,-110,4,111,'#292445');
        for(let j=0;j<10;j++){
          const w=9+j*2.6,v=j*10-110;
          for(const s of [-1,1]) {
            const a=w*s*(.7+rand()*.6);
            path(`M0 ${v-19}Q${a*.45} ${v} ${a} ${v+6}l${-a*.3} -1 3 4 -7 -3 2 5L0 ${v+7}Z`,mix('#152747','#44738f',tint));
            path(`M0 ${v-20}Q${a*.38} ${v-4} ${a} ${v+4}Q${a*.6} ${v+7} ${a*.46} ${v}L${a*.45} ${v+3} 0 ${v-8}Z`,s<0?'#ecfcff':'#96c6ec');
          }
        }
      });
    }
    function finish(warm=false){
      fill(0,0,1600,900,rg(c,800,410,290,933,'#14133500','#20133407',warm?'#26102195':'#0b0a2ca6'));
      for(let i=0;i<3600;i++)fill(rand()*1600,rand()*900,1+rand()*2,rand()*2,rand()>.5?'#fffacb16':'#160d2d19');
    }
    return {rand,fill,vert,horiz,gem,path,clip,arch,mirror,molding,rosette,beam,pillar,sconce,field,inlay,sky,pine,finish};
  }
  return {brush,ink,gilt,white,tau};
})(HV.pen);
