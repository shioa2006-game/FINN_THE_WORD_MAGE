/* ハルヴェルン魔法学院への旅立ち・第三景
   南の丘を越え、北の雪山に囲まれた中庭へ。街道を隠す手前の稜線と
   遠い山・校舎を別の面に描き、六色の屋根から順に視界を開く。 */
(() => {
  'use strict';
  const A=window.CineArt, P=HV.pen;
  const {p,at,e,rr,lg,rg,poly,line,glow,mix,star}=P;
  const {PI,sin,cos,abs,max,min,exp}=Math;
  const smooth=t=>(t=max(0,min(1,t)), t*t*(3-2*t));
  function dice(n){
    return ()=>((n=Math.imul(n,1664525)+1013904223|0)>>>0)/4294967296;
  }
  const box=(c,x,y,w,h,fill)=>{c.fillStyle=fill;c.fillRect(x,y,w,h);};
  function bloom(c,x,y,w,h,col){
    at(c,x,y,[w,h],0,()=>box(c,-1,-1,2,2,rg(c,0,0,0,1,col,col.slice(0,7)+'00')));
  }

  // 雲の腹は冷たい薄青、天頂に向けて霞を掃き、輪郭だけ光で拾う。
  function clouds(){
    const k=P.canvas(512,213),c=k.getContext('2d'),r=dice(9812);
    c.translate(251,155);
    for(let j=0;j<3;j++){
      for(let i=0;i<20;i++){
        const x=-175+18*i+r()*26;
        const h=sin((i+1)*PI/21),y=20-h*h*79+r()*17;
        const w=12+r()*50*h;
        for(let a=0;a<3;a++){
          const u=x-a*4,v=y+a*11;
          const color=['#ffffff','#e5f6ff','#aad4fc'][a];
          e(c,u,v,w*1.24,w,color);
          for(let b=0;b<12;b++){
            const m=r()*PI*2,l=2+r()*8;
            e(c,u+w*1.14*cos(m),v+w*.94*sin(m),l*1.6,l,color,null,0,-.36);
          }
        }
      }
    }
    c.globalCompositeOperation='source-atop';
    box(c,-253,-162,512,219,lg(c,0,-88,0,64,'#ffffff77','#d0edff55','#5299eaa6'));
    c.globalCompositeOperation='destination-in';
    box(c,-253,-162,512,219,lg(c,0,5,0,56,'#ffffff','#ffffff73','#ffffff00'));
    return k;
  }
  function air(c){
    const r=dice(4328);
    box(c,0,0,1600,900,lg(c,0,0,0,415,'#256ad8','#3a9fee','#69c9ff','#bbecff','#fffce0'));
    for(let i=0;i<45;i++){
      const x=r()*1720,y=r()*306,h=r()*3;
      e(c,x,y,12+r()*r()*135,h,'#d3f7ff27',null,0,(800-x)*.00012);
    }
    const brush=clouds();
    for(const [x,y,s] of [[49,176,1.92],[386,214,.59],[592,255,.36],[1158,170,.69],[1600,216,1.62],[1462,234,1.09],[981,226,.56],[72,25,.49],[1310,48,.38]]){
      c.drawImage(brush,x-251*s,y-155*s,512*s,213*s);
    }
    brush.width=brush.height=0;
    bloom(c,1366,62,600,486,'#ffffcf9b');
    bloom(c,1358,41,229,194,'#fffbe8a1');
  }
  // 奥の雪を三角形の断面で刻む。近い森ほど、青から濃い緑へ。
  function mountain(c,r,x,y,s){
    at(c,x,y,s,0,()=>{
      const edge=[[-178,205],[-108,108],[-81,107],[-67,73],[-52,74],[-24,23],[-15,19],[0,0],[37,56],[47,53],[96,119],[104,109],[176,202]];
      const scale=v=>v.map(([u,t])=>[u,t+r()*6]);
      poly(c,[...scale(edge),[149,278],[-166,267]],lg(c,0,0,0,191,'#f2fbff','#7cb8e3','#6fb6e2'));
      poly(c,scale([[0,0],[-7,63],[14,104],[-22,90],[-44,147],[-82,166],[-92,242],[-180,214],...edge.slice(0,7)]),
        lg(c,0,0,0,150,'#89b6e5','#709ad7','#86bcdc'));
      for(let j=0;j<edge.length-1;j++){
        const [u,v]=edge[j], [w,z]=edge[j+1];
        if(abs(u)>122)continue;
        const dx=(w-u)*.5, h=14+r()*47;
        poly(c,scale([[u,v],[w,z],[w-dx*.7,z+h*.51],[w-dx,z+8],[u+dx*.48,v+h],[u+dx*.34,v+21],[u-10,v+29]]),u<-20?'#d4f0ff':'#f8fcff');
        for(let k=0;k<5;k++){
          const b=r()*21+min(u,w),a=max(v,z)+r()*75;
          poly(c,[[b,a],[b+5,a+7],[b-9,a+18+r()*28]],r()>.5?'#d9f5ff8c':'#547cc857');
        }
      }
    });
  }
  function distance(c){
    const r=dice(761);
    for(const [x,y,s] of [[-15,210,1.3],[249,264,.78],[695,258,1.24],[905,218,1],[1240,237,1.1],[1452,212,1.5],[1635,280,1.1],[168,188,1.16],[1385,268,.92]]){
      mountain(c,r,x,y,s);
    }
    box(c,0,269,1600,269,lg(c,0,269,0,454,'#e8feff00','#d6f7ff81','#a8d5ff'));
    for(let i=0;i<17;i++)bloom(c,r()*1610,272+84*r(),50+150*r(),3+r()*10,'#ffffffb3');
    for(let j=0;j<4;j++){
      const ridge=x=>352+48*j-sin(.004*x+1.1*j)*44+36*sin(.009*x+2.3*j)+4*sin(.047*x);
      const color=['#7aafdc','#61acc1','#4093a5','#347f83'][j],spine=[];
      for(let x=-10;x<1615;x+=4){
        const y=ridge(x),h=r()*r()*(6+j*4);
        spine.push([x,y],[x+1,y-h]);
      }
      poly(c,[...spine,[1615,900],[0,900]],lg(c,0,320,0,642,color,mix(color,'#deffdd',.64)));
      for(let i=0;i<128;i++){
        const x=r()*1600;
        e(c,x,ridge(x)+r()*9,3+r()*16,2+r()*5,mix(color,'#e0ffae',r()*.26));
      }
    }
    // 湖面に返る光と、左手に小さな白い帆。
    p(c,'M-20 475Q206 493 457 467V683H-20Z',lg(c,0,473,0,622,'#c6fffb','#73deec','#389bce','#3999c1'));
    for(let i=0;i<230;i++){
      const x=r()*400,y=491+r()*108;
      e(c,x,y,1+13*r(),.4+r(),i%4?'#ffffe4ab':'#57a2c979');
    }
    for(const [x,y,s] of [[130,527,1],[245,506,.62],[110,511,.45]]){
      at(c,x,y,s,0,()=>{
        p(c,'M-7 0H5L1 2H-5Z','#335681');
        p(c,'M1 -1L0 -16L-6 -2ZM2 -1V-11L6 -2','#fffdf3');
        e(c,-1,4,1.4,4,'#dcfffe97');
      });
    }
  }
  // 枝葉のタッチを小さな筆にまとめる。明るい面を右上へそろえる。
  function treeBrush(){
    const k=P.canvas(512,256),c=k.getContext('2d'), r=dice(905);
    for(let kind=0;kind<8;kind++){
      const cols=[['#234d73','#246882','#429991','#94c889'],['#14495b','#257866','#55a655','#d5df6f'],
        ['#16495c','#266b4e','#89b52f','#f7e960'],['#21435c','#466f89','#bf8c89','#ffe7b2']][kind%4];
      at(c,kind%4*128+64,kind<4?63:191,1,0,()=>{
        e(c,0,6,48,44,cols[0]);
        for(let i=0;i<24;i++){
          const a=i*2.399,h=Math.sqrt(r()),x=44*h*cos(a),y=43*h*sin(a),w=10+8*r();
          const colors=y-x*.48>14?cols.slice(0,2):y-x*.6>-15?cols.slice(0,3):cols;
          for(let j=0;j<colors.length;j++){
            const u=x+j*2.6,v=y-j*3.7;
            e(c,u,v,w-j*2,w*.88-j*2,colors[j]);
            for(let n=0;n<14;n++){
              const fw=r()*3+1,q=r()*2*PI;
              e(c,u+cos(q)*(w-j*2),v+sin(q)*(w*.84-j*2),fw*1.4,fw,colors[j],null,0,r()*PI);
            }
            if(j===colors.length-1)for(let u=0;u<8;u++){
              const l=3.4+r()*2.8;
              e(c,x+9+r()*22-l,y-10+r()*15,l*.59,1.1,j===3?'#fff88b':'#89c936',null,0,r()*PI);
            }
          }
        }
      });
    }
    return k;
  }
  function grove(c,brush,x,y,w,h,n){
    c.drawImage(brush,128*(n%4),n>=4?128:0,128,128,x-w,y-h,w*2,h*2);
  }
  function forest(c,brush){
    const r=dice(123);
    p(c,'M0 582Q208 572 305 477L607 414H1411L1600 377V900H0Z',lg(c,0,439,0,794,'#2c8580','#204970'));
    for(let j=0;j<5;j++){
      for(let i=0;i<100;i++){
        const x=r()*1650-25,y=424+22*j+26*r()+154*exp(-x*x/45000)-45*exp(-((x-1500)**2)/25000);
        if((x>438&&x<1168)||(x<242&&y<598))continue;
        const w=15+j*5+35*r();grove(c,brush,x,y,w,w*(.7+.79*r()),i%5?0:1);
      }
      bloom(c,319,476,381,153,'#aadcff37');
    }
  }
  const ink='#5e4964',marble='#ffedba',shade='#9b6b69',slate='#263969',gold='#ffca45';
  const arches=(x,y,w,h)=>'M'+(x-w/2)+' '+y+' v'+(-h+w*.65)+'q0 '+(-w*.38)+' '+(w/2)+' '+(-w*.65)+'q'+(w/2)+' '+(w*.27)+' '+(w/2)+' '+(w*.65)+'V'+y+'Z';
  function lancet(c,x,y,w,h,light,large=false){
    p(c,arches(x,y,w+5,h+4),marble,shade,1.32);
    p(c,arches(x,y,w,h),lg(c,x,y-h,x+w*.4,y,slate,'#2c4877',light?'#fbb666':'#5c94c6'),ink,1.25);
    if(large){
      for(const k of [-1,1]){
        p(c,arches(x+k*w*.232,y,w*.428,h*.713),lg(c,x,y-h*.65,x,y,'#162855','#28578e','#649bcb'),'#f7b75e',1.28);
        p(c,'M'+(x+k*w*.232)+' '+y+'v'+(-h*.705),null,'#facb76',1);
      }
      e(c,x,y-h*.787,w*.13,w*.13,'#348dc2',gold,1.4);
      star(c,x,y-h*.787,w*.1,'#fff6a2');
    }
    line(c,[[x,y-h+1.5],[x,y]],'#ffbf74',1.25);
    for(const k of [.32,.62]){
      line(c,[[x-w*.5,y-k*h],[x+w*.5,y-k*h]],'#fbbe73',1.18);
    }
    box(c,x-w*.48,y-h*.57,w*.234,h*.53,'#f2ffff3e');
    rr(c,x-w*.72,y-1,w*1.44,max(3,w*.11),1,'#ffedbc',shade,1);
  }
  function tiles(c,x,y,w,h,col){
    // 屋根の反りに沿って、中心から端へ瓦を詰めていく。
    const r=dice(x);
    const z=t=>w*(.05+.95*(.7*t+.3*t*t));
    const xy=(v,t)=>[x+z(t)*sin(v),y+h*t-4.4*t*cos(v)];
    const rows=Math.round(h/9);
    for(let i=rows-1;i>=0;i--){
      const n=6+Math.round(z((i+1)/rows)*.244);
      for(let j=0;j<n;j++){
        const a=-PI/2+j*PI/n,b=a+PI/n,t=i/rows,u=(i+1)/rows;
        const sh=sin(a+.19)-.24;
        const fill=mix(col,sh<-.35?'#201853':'#fff7e5',sh<-.35?.38+r()*.2:.09+r()*.22+sin(a*2+.5)*.16);
        const q=[xy(a,t),xy(b,t),xy(b,u),xy(a,u)];
        poly(c,q,fill,'#33265091',.9);
        line(c,[q[2],q[3]],'#fffddb85',.8);
      }
    }
    const L=[xy(-1.57,0),xy(-1.57,.5),xy(-1.57,1)],R=[xy(1.57,0),xy(1.57,.5),xy(1.57,1)];
    line(c,L,slate,1.84);line(c,R,'#fffcca',2.3);
    line(c,[xy(.4,.03),xy(.4,.49),xy(.4,1)],'#fffec993',1.5);
  }
  const towers=[
    [372,196,76,108,'#ef4d46'],[500,143,85,129,'#4283dc'],[638,89,98,141,'#af61c5'],
    [962,105,97,138,'#19af96'],[1100,157,83,126,'#ffab13'],[1228,201,76,108,'#ec4886']
  ];
  function turret(c,x,t,w,h,col){
    const y=t+h,a=x-w/2;
    const dark=lg(c,a,y,a+w,y,'#86738b','#c69787','#ffdda0','#fff5d9','#fffad2','#fdd19a');
    rr(c,a,y,w,440-y,1,dark,ink,2);
    for(let i=0;i<13&&y+i*15<419;i++){
      const b=y+i*15;
      const q='M'+a+' '+b+'q'+(w/2)+' -7 '+w+' 0';
      p(c,q,null,'#a66c524a',1);
      for(let j=0;j<4;j++){
        const u=(j+.5+.33*(i%2))*PI/4,v=x-w*.5*cos(u),yy=b-3.4*sin(u);
        box(c,v,yy,1,15,'#89595f49');
      }
    }
    for(const b of [y,y+9,y+78,y+133]){
      if(b>400)continue;
      p(c,'M'+(a-3)+' '+b+'v7q'+(w*.5+3)+' -9 '+(w+6)+' 0v-7q'+(-w*.5-3)+' -9 '+(-w-6)+' 0',dark,shade,1.1);
      p(c,'M'+(a-3)+' '+(b+1)+'q'+(w*.5+3)+' -9 '+(w+6)+' 0',null,'#fffad9',1.7);
    }
    for(let j=0;j<2;j++){
      const b=y+68+j*60;
      if(b>384)continue;
      for(const k of [-1,0,1]){
        const q=k*.376*w;
        const h=k?32:41;
        lancet(c,x+q,b-abs(k)*4,(k?.10:.19)*w,h,(x+k+j)%4===0);
      }
    }
    box(c,a,y,w,36,lg(c,0,y,0,y+36,'#432542c4','#582f4b00'));
    e(c,x,y,w*.626,7.6,'#573955',ink,1.4);
    tiles(c,x,t,w*.62,h,col);
    p(c,'M'+(x-w*.628)+' '+y+'q'+(w*.628)+' -12 '+w*1.256+' 0',null,'#f9c76d',2.9);
    for(let k=0;k<13;k++){
      const a=.12+k*.24;
      box(c,x-w*.553*cos(a)-1.67,y+4-5*sin(a),3,4,'#f0bf87');
    }
    e(c,x,t,5.6,5.6,rg(c,x+2,t-2,0,6,'#fff','#ffc734','#a95020'),ink,1);
    p(c,'M'+x+' '+(t-4)+'v-12',null,shade,1.8);
    star(c,x,t-16,3.5,gold);
  }
  function roof(c,r,x,y,w,h,over=30){
    const q=[ [x,y],[x+w,y],[x+w+over,y+h],[x-over,y+h] ];
    poly(c,q,lg(c,0,y,0,y+h,'#6db3de','#38598c','#253266'),slate,2);
    for(let j=0;j<h/9;j++){
      const b=y+j*9.5,edge=x-over*(b-y)/h,ww=w+2*(x-edge);
      box(c,edge,b,ww,1.4,'#b7daee8f');
      for(let i=0;i<ww-13;i+=16){
        const a=edge+i;
        const d=8*(a-x-w/2)*over*2/(ww*h);
        poly(c,[[a,b],[a+16,b],[a+16+d,b+9],[a+d,b+9]],r()<.8?'#8bbbec37':'#edfffa4c','#26356f62',.82);
      }
    }
    rr(c,x-2,y-2,w+4,4,2,'#fff1c1',shade,1);
    rr(c,x-over,y+h-2,w+over*2,6,2,'#ffd394',ink,1.2);
    box(c,x-over,y+h-2,w+over*2,2,'#fffde9');
  }
  function masonry(c,x,y,w,h,side){
    box(c,x,y,w,h,side?'#d7af9e':'#ffdfa2');
    const r=dice(x*5+y);
    for(let j=0;j<h/11;j++){
      for(let i=-1;i<=w/25;i++){
        const a=x+i*25+(j%2)*12,b=y+j*11;
        const l=max(x,a),right=min(x+w,a+25);
        if(right>l)box(c,l+.7,b+1,right-l-.7,10,side?mix('#e5b69a','#78678b',.22+r()*.32):mix('#ffdeb2','#fff7cf',r()));
      }
    }
    box(c,x,y,w,26,lg(c,0,y,0,y+26,'#77425983','#63386600'));
  }
  function crest(c,x,y,s){
    at(c,x,y,s,0,()=>{
      e(c,0,0,45,45,lg(c,-30,-44,14,43,'#8e544b','#fff4cb','#e7a756','#fff4cb'),shade,2.2);
      e(c,0,0,39,39,rg(c,0,0,8,40,'#19b4ef','#1862ab','#182155'),'#55294a',1.5);
      for(let k=0;k<12;k++){
        at(c,0,0,1,k*PI/6,()=>{
          p(c,'M0 -38L5 -25L0 -19L-5 -25Z',gold,shade,1);
          p(c,'M0 -38V-20L-4 -25Z','#fffeda');
          p(c,'M7 -18L10 -34L4 -33Z','#67edff91');
        });
      }
      for(const side of [-1,1])at(c,0,0,[side,1],0,()=>{
        p(c,'M0 -9Q10 -14 20 -11L21 12Q12 11 0 14Z','#d78628','#4e2443',2.3);
        p(c,'M0 -9Q10 -14 18 -11L18 8Q8 8 0 11Z','#fffbd4','#bd6541',1.25);
        for(let k=0;k<6;k++)p(c,'M3 '+(-7+k*3)+'q8 -2 12 -1',null,'#c7835b',.74);
      });
    });
  }
  function hall(c,r){
    masonry(c,299,399,1002,139,false);
    roof(c,r,341,344,918,65,58);
    for(let x=374;x<=1226;x+=71){
      if(abs(x-800)<111)continue;
      lancet(c,x,511,42,81,true,true);
      rr(c,x-38,417,5,116,1,'#ffd9aa',shade,.7);
      box(c,x-35,421,3,108,'#fff5cd');
    }
    box(c,299,409,1002,10,lg(c,0,409,0,419,'#431c4288','#53456f00'));
    for(let i=-2;i<=2;i++){
      if(!i)continue;
      const x=800+173*i+Math.sign(i)*27;
      rr(c,x-6,360,12,19,2,'#f5bc87',ink,1.3);
      p(c,'M'+(x-12)+' 364l12 -11l12 11l-4 2l-8 -6l-8 6Z',slate,ink,1);
      box(c,x-3,366,6,11,'#364672');
    }
    // 大扉、本を抱く円窓、左右の天文器具。
    at(c,800,534,1,0,()=>{
      p(c,'M-106 2V-145L0 -217L106 -145V2Z','#ffe3b5',shade,2.5);
      for(let k=0;k<10;k++)box(c,-103,-k*15,206,1,'#d0927566');
      for(const [shift,col,w] of [[5,ink,12],[5,'#e9a868',9],[0,'#fff7d6',6],[11,'#ffedbd',2]]){
        line(c,[[-119,-146+shift],[0,-222+shift],[119,-146+shift]],col,w);
      }
      p(c,arches(0,0,85,104),marble,shade,2.4);
      p(c,arches(0,0,72,93),lg(c,0,-93,0,0,'#4e2941','#80432f','#a75529'),ink,2);
      p(c,arches(0,0,63,84),'#854630','#ecac5f',1.65);
      box(c,-1.5,-82,3,82,'#58252e');
      for(const i of [-1,1])at(c,0,0,[i,1],0,()=>{
        rr(c,5,-63,22,56,1,'#9d5632','#60324a',1.5);box(c,6,-63,1.6,55,'#ffe3aa');
        e(c,8,-29,2.8,2.8,'#ffcf84','#6f4349',1.1);
        rr(c,49,-87,17,88,1,lg(c,49,0,66,0,'#bb7860','#fff8d4','#f6b774'),shade,1);
        for(const a of [-89,-83,-13,-6])rr(c,44,a,27,6,.5,marble,shade,1.3);
        e(c,73,-118,21,21,null,'#bc682c',3.6);
        for(let j=0;j<8;j++)at(c,73,-118,1,j*PI/4,()=>{
          p(c,'M-2 0L0 -28L2 0',gold,'#9e5936',1);e(c,0,-27,2,2,marble,shade,.7);
        });
        e(c,73,-118,4.8,4.8,'#ffffd8','#9b5326',1.58);
        p(c,'M80 -53L76 -73L85 -84L94 -73L90 -53Z',slate);
        p(c,'M80 -71L82 -56H88L90 -71Z',marble);
      });
      crest(c,0,-136,.95);
    });
    for(let i=0;i<6;i++)rr(c,685-i*5,529+i*4,230+10*i,6,1,'#ffebd1',shade,1);
  }
  function ivy(c,r,x,y,w,h,d){
    const q=d<0?-1:1;
    for(let i=0;i<3;i++){
      const a=x+r()*w-.5*w;
      const b=y+8*r(),steps=h*(1+r())*.55;
      const path=t=>a+q*t*d*.09+sin(t*.14+i*2)*(4.4+.1*w);
      let last=[a,b];
      for(let j=0;j<steps;j+=3){
        const u=path(j),v=b+j;
        line(c,[last,[u,v]],'#584d35',1.25);last=[u,v];
        const side=j%2?-1:1;
        const sz=(1-j/steps*.45)*(.5+r()*.55);
        at(c,u,v,[sz*side,sz],.3*sin(i+j),()=>{
          p(c,'M0 0Q3 -4 6 -2L10 -3L8 1L11 2L10 7L6 5L2 6Z',side<0?'#4a852c':'#98be29','#345934',1);
          p(c,'M0 0L7 -1L8 3Z','#e2f57c');
        });
      }
    }
  }
  // 回廊を張り出して奥と手前の縮尺をずらす。端に切妻の石積み。
  function wings(c,r,side){
    at(c,800,0,[side,1],0,()=>{
      const color=side===-1?'#ffe4b6':'#c58d87';
      p(c,'M284 382L411 426V584L284 538Z',color,ink,1.65);
      for(let j=0;j<2;j++){
        const y=416+32*j;
        line(c,[[283,y],[422,y+45]],shade,4);
        line(c,[[283,y-1],[422,y+44]],marble,2);
      }
      p(c,'M279 378L318 341H387L539 377L409 425Z',lg(c,353,345,337,429,'#5ca7d0','#24477e','#253466'),ink,2);
      for(let j=0;j<6;j++)line(c,[[282+j*6,377-j*6],[421+j*7,419-j*8]],'#8cadd2ad',1.5);
      for(let i=0;i<6;i++){
        const x=296+i*20,y=532+i*6;
        p(c,arches(x,y,19,79),lg(c,0,487,0,555,'#452942','#4c4162','#764350'),shade,2.6);
        box(c,x-11,y-64,4,65,marble);
        rr(c,x-6,y-124,12,27,1,slate,shade,1.54);
        box(c,x-1,y-123,1.7,26,marble);
      }
      masonry(c,407,413,160,176,side===-1);
      p(c,'M407 420L488 355L567 420Z',color,ink,2);
      p(c,'M392 421L486 341L582 417L578 430L487 365L396 431Z',lg(c,0,348,0,420,'#95cce9','#425483','#2c366b'),ink,2);
      line(c,[[396,423],[487,356],[579,423]],marble,5);
      e(c,487,407,18,18,'#ffe0a2',shade,1.44);
      e(c,487,407,12,12,slate,gold,2.2);star(c,487,407,9,marble);
      for(let j=-1;j<=1;j++){
        lancet(c,487+j*44,493,24,54,false,true);
        p(c,arches(487+j*44,581,37,69),lg(c,0,524,0,582,'#342443','#68516b'),shade,2);
      }
      for(const y of [422,498,502,580]){
        rr(c,399,y,177,5,.7,color,shade,1.2);box(c,400,y,174,1.4,marble);
      }
      for(const u of [410,559]){
        rr(c,u-5,425,10,158,2,color,shade,1);
        box(c,u-5,425,2,158,'#fff7cf');
        for(const y of [428,492,504,575])rr(c,u-10,y,20,6,1,marble,shade,1);
      }
      for(const x of [287,341,429,548]){
        ivy(c,r,x,x<399?391+(x-287)*.3:419,22,r()*42+42,1);
      }
    });
  }
  function yard(c,r,trees){
    p(c,'M0 629Q375 546 469 537H1058Q1346 524 1600 639V900H0Z',
      lg(c,0,564,0,823,'#c0d95e','#8eb64a','#6eaf58'));
    p(c,'M520 530H1080L1260 631L799 674L341 631Z',lg(c,0,528,0,634,'#d69878','#fff7c8','#ffdc9a'));
    for(let i=0;i<5;i++)e(c,800,579,250+i*11,33+i*2.1,null,'#c394689f',1.4);
    for(let x=-402;x<=402;x+=52)line(c,[[800+.33*x,549],[800+x,638]],'#dcac7a93',1);
    // 外階段から街道へ。石ごとに空の青を返す。
    p(c,'M704 619C896 702 455 811 238 930H1021C1320 691 950 658 900 619Z',
      lg(c,0,625,0,912,'#ddd2ab','#ffe9a4','#ecc787'));
    p(c,'M711 621C897 706 460 813 248 930M900 622C944 664 1318 693 1011 928',null,'#677d4f',5);
    for(let j=0;j<165;j++){
      const t=r(),u=.2+r()*.54,k=1-t;
      const x=(1-u)*(704*k*k*k+3*896*k*k*t+3*455*t*t*k+238*t*t*t)+u*(900*k*k*k+3*950*k*k*t+3*1320*k*t*t+1021*t*t*t);
      const y=619*k*k*k+3*688*k*k*t+3*793*t*t*k+930*t*t*t;
      e(c,x,y,1+r()*21,1+r()*4,j%3?'#fff4c561':'#c5926754',null,0,(t-.4)*.1);
    }
    for(const d of [-1,1])at(c,800,0,[d,1],0,()=>{
      for(let i=0;i<2;i++){
        const x=i?193:165, y=i?604:557;
        e(c,x,y,95,12,'#744350','#cf8a5b',3.5);
        e(c,x,y-5,94,12,'#8eb74d','#ffedab',3);
        for(let k=0;k<19;k++){
          const s=sin(k*4)*.34+.94;
          grove(c,trees,x+(k-9)*9,y-9,16,13*s,k%2+1);
        }
        P.flowers(c,x-82,x+78,y-19,y-8,['#fffbe1','#ffc550','#a0b7ff','#ff936c'],x,60,2.2);
      }
    });
    for(let j=0;j<11;j++){
      const w=286+7*j;
      rr(c,800-w*.5,609+4.6*j,w,6,1,j%4?'#ffe4bc':'#fff2d3','#ac795b',1.15);
      box(c,800-w*.5,609+4.6*j,w,1.8,'#fffbe0');
    }
    for(const side of [1,-1]){
      for(let j=0;j<10;j++){
        const x=800+side*(176+53*j),y=642-j*2-(j*j*.47);
        rr(c,x-30,y-14,57,25,2,'#dca17a','#915d50',1.6);
        rr(c,x-30,y-17,59,8,1,'#ffdcac',shade,1);
        box(c,x-30,y-17,58,2.8,marble);
        if(j%2===0){
          const u=x-side*3;
          rr(c,u-12,y-38,24,51,1,'#ffd9a1',shade,1.5);
          box(c,u-9,y-33,5,42,side===1?'#c49385':marble);
          rr(c,u-14,y-39,28,7,.5,marble,ink,1);
          e(c,u,y-48,8.4,9,lg(c,u-8,y,u+10,y,'#93667a','#feb75a','#fff1da'),shade,1.52);
        }
      }
    }
  }
  function spring(c){
    at(c,800,572,1,0,()=>{
      e(c,0,4,59,10,'#ac7f735f');
      for(const [y,w] of [[3,52],[-1,48],[-6,46],[-31,20]]){
        if(y===-31)p(c,'M-4 -53H4L10 -8Q0 -4 -10 -8Z','#90b7d0','#325a81',1.45);
        e(c,0,y,w,w*.163,y===-1?'#729bd6':'#fff1af','#996240',1.4);
        if(y<-3)e(c,0,y-2,w*.88,w*.123,'#35bfee','#d3ffff',1.7);
      }
      e(c,0,-54,5,5,'#ffc152','#af7135',1.4);
      for(const s of [-1,1])at(c,0,0,[s,1],0,()=>{
        p(c,'M6 -48Q14 -58 13 -33M10 -32Q32 -29 31 -7M18 -31Q34 -32 41 -7',null,'#e4fdff',2);
        e(c,39,-8,5,2,'#fcffff');
      });
    });
  }
  function gardens(c,trees){
    const r=dice(211);
    for(let i=0;i<18;i++){
      const x=356+i*52+26*r();
      if(abs(x-800)<122)continue;
      if(i%3===2)ivy(c,r,x,416,23,58,1);
    }
    for(const side of [-1,1]){
      for(let i=0;i<3;i++){
        const x=800+side*(117+i*55);
        ivy(c,r,x,411,17,50,side);
        for(let j=0;j<22;j++){
          const u=x+j*2.8*side,h=414+8*sin(j*PI/22)+r()*2;
          e(c,u,h,4.2,3.5,j%3?'#4e8326':'#a9b732',null,0,r()*PI);
        }
      }
    }
    for(let j=0;j<3;j++){
      for(let i=0;i<34;i++){
        const d=i%2?1:-1,u=r();
        const x=800+d*(265+u*616-j*9),y=592+49*j+33*r(),w=r()*46+38;
        if(j===0&&u<.55)continue;
        if(x<185&&y<638)continue;
        e(c,x,y+16,w*1.5,w*.32,'#24474755');
        grove(c,trees,x,y-w*.4,w,w*(1+r()*.75),1+4*(i%3===2));
      }
      for(let i=0;i<7;i++){
        const x=800+(i%2?1:-1)*(610+r()*220),w=r()*44+82;
        if(x<212&&j===0)continue;
        grove(c,trees,x,619+72*j,w,w*(.65+r()*.33),i%4===0?2:1);
      }
    }
    for(let i=0;i<33;i++){
      const side=i%2?1:-1;
      const x=800+side*(395+r()*402),h=30+42*r();
      const y=656+r()*80;
      e(c,x,y+h*.86,73,14,'#224c4157');
      grove(c,trees,x,y,31+r()*51,h,2);
    }
  }
  function lawns(c,brush){
    const r=dice(341);
    // 遠い庭園から連なる花壇。前後の段でいったん土の色を挟む。
    for(const side of [-1,1]){
      const x=side===1?1129:473,u=side===1?1:-1;
      for(let j=0;j<48;j++){
        const cx=x+u*(r()*285-37),cy=668+r()*131;
        if(cx<1182&&cx>657)continue;
        e(c,cx,cy,4+r()*44,1+r()*4,j%3===2?'#fff6a477':'#243e4d65');
      }
      for(let j=0;j<31;j++){
        const k=r(),x=side===1?1145+k*501:564-k*624;
        const y=705+k*94+13*r();
        e(c,x-5,y,44,9,'#2e623f59');
        grove(c,brush,x,y-23,48+r()*22,34+r()*13,1+j%2);
      }
      const bed=[];
      for(let j=0;j<=36;j++){
        const k=j/25,a=side===1?1022+179*sin(k*1.70):677-388*k*k,b=679+164*k;
        bed.push([a,b]);
        e(c,a,b,26,4+k*8,'#433b5031');
      }
      line(c,bed,'#70504b',13);line(c,bed,marble,7);
      for(let j=0;j<=36;j++){
        const [a,b]=bed[j],h=21+j*.41;
        grove(c,brush,a+u*13,b-h*.68,h*1.34,h,j%3===2?1:2);
        P.flowers(c,a-7,a+13,b-h*1.37,b-h*.71,['#fff7cb','#ffd441','#f97548','#769bee'],b+j,6,1.6+j*.09);
      }
    }
    for(let i=0;i<125;i++){
      const x=210+460*r(),y=716+r()*98;
      if(x+2.1*(y-705)>714)continue;
      e(c,x,y,3+r()*8,.6+r(),i%3===1?'#f5fc97a8':'#397c385e');
    }
  }
  function* build(c){
    const brush=treeBrush(),r=dice(901);
    try{
      yield;
      distance(c);yield;
      forest(c,brush);yield;
      for(const t of towers){turret(c,...t);yield;}
      yard(c,r,brush);yield;
      hall(c,r);yield;
      wings(c,r,-1);wings(c,r,1);yield;
      spring(c);gardens(c,brush);yield;
      lawns(c,brush);yield;
      bloom(c,1310,192,550,442,'#fff7ae42');
      bloom(c,216,476,315,172,'#c5eaff38');
    }finally{brush.width=brush.height=0;}
  }
  function scenery(c){
    for(const _ of build(c)){ /* シーク時も同じ原画を同期して完成させる。 */ }
  }
  // 手前の丘。草が朝日を受ける片側だけ、長く黄色い筋を置く。
  const crestY=x=>87+160*sin(x/1600*PI)-40*sin(.005*x)+16*sin(.009*x+2);
  function daisy(c,r,x,y,s,type){
    const a=r()*1.17-.58;
    at(c,x,y,s,a,()=>{
      c.save();c.scale(1,.82);
      const col=['#fffdf1','#ffdf58','#bacaff','#ff9481'][type];
      const petal=['#a7dffa','#f27815','#634ee0','#db346f'][type];
      for(let i=0;i<8;i++){
        at(c,0,0,1,i*PI/4,()=>{
          const h=r()*.24+.94;
          p(c,'M-2 -1Q-8 -9 -4 -14Q-1 -18 0 -15Q5 -19 5 -10Q4 -5 2 0Z',
            lg(c,0,-15,0,0,col,col,mix(col,petal,.62)),petal,.66);
          p(c,'M0 -4L2 -11L1 -2Z',h>1.05?'#ffffff79':'#fcfca18a');
        });
      }
      e(c,0,0,6,5.5,rg(c,3,-3,0,8,'#fff891','#ffc409','#ac5e11'),'#fb812a',.7);
      for(let k=0;k<14;k++)e(c,r()*7-3,r()*6-4,.75,.75,k%2?'#fffb2f':'#ff8c00');
      c.restore();
    });
  }
  function meadow(c){
    const r=dice(129),paint=P.canvas(256,256),g=paint.getContext('2d');
    for(let i=0;i<6;i++){
      const j=i%3,k=Math.floor(i/3);
      for(let n=0;n<89;n++){
        const x=5+r()*75,y=46+50*r();
        const dx=10*r(),h=11+29*r(),w=1.5+3*r();
        const color=[['#acbd1b','#f7e64c','#e2ef7b'],['#629225','#a7ce2b','#8db32c'],['#297140','#70ac38','#339452']][j][n%3];
        poly(g,[[x+84*j-w,y+108*k],[x+84*j+dx,y+108*k-h],[x+84*j+w,y+108*k]],color+'c4');
      }
    }
    P.flowers(g,7,247,223,251,['#fcf698','#fff8dd','#fafaef','#ff776b'],62,66,2.8);
    const q=[[0,900]];
    for(let x=-10;x<=1610;x+=4)q.push([x,crestY(x)]);
    poly(c,[...q,[1600,900]],lg(c,0,90,0,837,'#e7ed60','#b5d939','#8bc343','#49904c','#116052','#103e4f'));
    P.grass(c,-5,1605,x=>crestY(x)+4,12,['#e5e85b','#c7d439','#abc736'],661,665);
    for(let j=0;j<9;j++){
      for(let i=0;i<75;i++){
        const x=r()*1632-32,d=(j+r())*95,y=crestY(x)+d;
        const h=49+39*r()+max(0,d)*.17,w=45+r()*43+d*.09;
        const l=min(2,Math.floor(j*.45+r()));
        c.drawImage(paint,84*l,108*(i%2),84,104,x-w*.5,y-h*.4,w,h);
        if(j<5&&i%4===0)c.drawImage(paint,0,215,256,41,x,y+57,154+j*19,34+j*3);
      }
    }
    paint.width=paint.height=0;
    for(let i=0;i<370;i++){
      const x=1600*r(),y=crestY(x)+42+r()*607;
      e(c,x,y,9+r()*23,2+4*r(),i%3?'#e3f8813d':'#03353842',null,0,-.24+r()*.38);
    }
    for(let i=0;i<73;i++){
      const x=1600*r(),y=crestY(x)+12+r()*510;
      if(y>900)continue;
      const w=r()*17+5;
      bloom(c,x,y,w*1.8,w,'#ffef774a');
    }
    const clusters=[[95,46,1.34],[200,130,1.04],[262,71,.8],[1575,92,1.5],[1426,58,1.25],[1340,153,.9],[950,32,.54],[500,53,.74],[748,39,.52],[1198,25,.58],[132,291,1.69],[1120,407,2.3],[534,268,1.85],[259,428,2.83]];
    const petals=P.canvas(192,52),fc=petals.getContext('2d');
    for(let i=0;i<4;i++)daisy(fc,r,24+48*i,26,1.27,i);
    for(const [x,d,s] of clusters){
      for(let i=0;i<7;i++){
        const u=x+r()*158-79,dy=(r()-.5)*68;
        const h=s*(.45+.69*r()),v=max(26,crestY(u)+dy+d-h*48);
        const shift=r()*23-28;
        at(c,u,v,h,0,()=>{
          p(c,'M0 0Q7 44 '+shift+' 136',null,lg(c,0,46,0,136,'#21553d','#21553d00'),3.2);
          p(c,'M1 0Q8 44 '+(shift+1)+' 136',null,lg(c,0,46,0,136,'#b1cd2a','#b1cd2a00'),1.5);
          for(const j of [-1,1])at(c,shift*.18,j===1?74:50,[j,1],0,()=>{
            p(c,'M0 0Q9 -33 30 -40Q16 -8 0 0Z',lg(c,0,0,23,-33,'#598731','#c4de37'),'#477339',.7);
            p(c,'M0 0L21 -30L16 -18Z','#70912c');
          });
        });
        const ty=[0,2,0,0,3,1,0][i];
        at(c,u,v,h,r()*.6-.32,()=>c.drawImage(petals,48*ty,0,48,52,-19,-20,38,40));
      }
    }
    petals.width=petals.height=0;
  }
  // 旗と翼は一コマごとに輪郭が変わる。固定の原画を共有する絵筆のパス表に残さない。
  function pennant(c,t){
    const a=sin(t*4)*4;
    box(c,637,43,2,45,'#785148');
    e(c,638,43,3.5,3.5,gold,shade,.8);
    const flag=new Path2D('M639 46Q655 '+(38+a)+' 680 48T742 '+(45-a)+'L722 63L744 '+(76+a)+'Q715 70 698 76T663 73Q647 69 639 77Z');
    c.fillStyle=lg(c,643,0,730,0,'#eb4954','#ff8153','#b61a4c','#f13555','#ef2945');
    c.fill(flag);
    c.strokeStyle='#ffe988';c.lineWidth=2;c.lineCap=c.lineJoin='round';c.stroke(flag);
    star(c,660,58+a*.4,11,'#ffed81',.04*a);
    e(c,660,58+a*.4,3.5,3,'#fffde7');
  }
  function swallows(c,t){
    for(let i=0;i<6;i++){
      const x=1295-i*59-t*(40+i*1.3),y=103+32*sin(i*3+t*.47)+22*cos(i*1.35);
      const h=4*sin(i*8+t*8);
      at(c,x,y,.53+.41*sin(1+i*1.3),-.3,()=>{
        const bird=new Path2D();
        bird.moveTo(-20,-5+h);bird.quadraticCurveTo(-7,-8+h,0,0);bird.quadraticCurveTo(9,-7+h,21,-5+h);
        bird.quadraticCurveTo(4,-1,0,4);bird.quadraticCurveTo(-5,-1,-20,-5+h);bird.closePath();
        c.fillStyle='#304788';c.fill(bird);
      });
    }
  }
  A.academyBake={key:'academy',build};
  A.academy=function(c,v){
    const t=v.still?7.4:v.t;
    const view=smooth(t/4.7),back=272*(1-view);
    // 山の不透明な帯は y=454 から下を覆い、最も沈んでも 454+272=726。
    c.drawImage(v.cache('sky',air,1600,736),0,0);
    swallows(c,t);
    c.drawImage(v.cache('academy',scenery),0,back);
    at(c,0,back,1,0,()=>pennant(c,t));
    c.drawImage(v.cache('blossoms',meadow),0,648*smooth(t/4.13));
  };
  A.academyLight=function(c,v){
    const t=v.still?7.4:v.t;
    const view=smooth(t/4.7),back=272*(1-view);
    if(t>1){
      for(const [x,y,time] of [[638,88,1.65],[962,108,2.23],[1228,199,3],[800,400,5.26],[852,371,6.47],[648,235,7.4],[1106,152,8.1],[305,419,9.74],[955,313,11.86]]){
        const a=max(0,1-abs(t-time)*1.35);
        if(a===0)continue;
        glow(c,x,y+back,72,'#fff199',.54*a);
        star(c,x,y+back,a*20,'#fffdea',t*.2);
      }
    }
    const shine=.038+.017*cos(t*.84);
    bloom(c,1370,39,570,400,'#fff4d32a');
    c.save();c.globalCompositeOperation='lighter';c.globalAlpha=shine;
    for(const [x,w] of [[1360,62],[1490,22],[1410,140],[1152,114]]){
      at(c,x,0,1,.54,()=>box(c,-w,0,w*2,1170,lg(c,-w,0,w,0,'#ffffef00','#fffeb6c4','#fffffd00')));
    }
    c.restore();
    const r=dice(167);
    for(let i=0;i<85;i++){
      const x=(1750*r()+t*(38+22*r()))%1750-80;
      const y=930-((r()*760+t*20)%770)+26*cos(i+t*.88);
      const h=.55+sin(i+t*.9)*.42, s=r()**3*6+1.5;
      if(i%3===0){
        e(c,x,y,s*1.17,s*.42,i%2?'#fffedfba':'#fff5a96f',null,0,t*.85+i);
      }else{
        glow(c,x,y,s*2.87,'#ffe984',h*.54);
        e(c,x,y,s*.34,s*.34,'#fff8cfb0');
      }
    }
  };
})();
