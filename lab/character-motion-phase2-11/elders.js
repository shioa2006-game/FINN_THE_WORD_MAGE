/* オーディルの六つの塔とモグ翁の芽。原画は2.7の school / keepers。
 * 袖は腕の動きに追従しつつ、垂れた先だけが重力で下を向く。 */
((M,U,P,H)=>{
 'use strict';
 const {p,e,at,lg,rg,rr,path}=P;
 const {gold}=U;
 const line=(c,d,ink,w=1.5)=>p(c,d,null,ink,w);
 const clip=(c,d,fn)=>{c.save();c.clip(path(d));fn();c.restore()};
 const pair=(c,fn)=>{for(const side of [-1,1])at(c,0,0,[side,1],0,()=>fn(side))};
 const goldEdge='#69342b', navy='#241829', skinEdge='#69352b';
 const ring=(c,x,y,r)=>e(c,x,y,r,r,gold(c,x-r,y-r,2*r,2*r),goldEdge,1.3);
 const principal={
  hair:['#4b3a5d','#797196','#aaa6c5','#d2d2ea','#fffbee','#fff'],
  iris:['#241c39','#3a3d74','#789cce','#aef8fa'], sclera:'#fff4e9',brows:'#776689',
  face:'M-68-45Q-72-1-63 22Q-58 38-39 53Q-19 71-7 74L7 74Q22 70 49 45Q76 25 67-49Q-8-85-68-45Z',
  lash:'M-18 3Q-8-11 17-5',rim:'Q14 11-5 10Q-14 9-18 3Z',
  thick:'Q21-5 24-11Q23-4 18-3L21-2Q17 1 14 0Q8-7-7-3Q-14 0-18 5Z',
  brow:'M-17-16Q-5-27 6-26Q14-26 19-22Q6-26-12-15Z',
  rx:9.8,ry:11.8,separation:31.7,tilt:.021,cheeks:.23,age:true
 };
 function jewel(c,x,y,rx,ry,colors){
  at(c,x,y,1,0,()=>{
   e(c,0,0,rx+3,ry+3,gold(c,-rx,-ry,2*rx,2*ry),goldEdge,1.7);
   e(c,0,0,rx,ry,rg(c,0,ry*.75,0,ry*1.8,...colors),navy,1.3);
   e(c,-rx*.31,-ry*.48,rx*.32,ry*.16,'#fffbe9',null,0,-.55);
   e(c,rx*.42,ry*.34,rx*.13,ry*.096,'#fff6a6');
  })
 }
 function iris(c,d,q){
  const r=d.rx,b=d.ry,i=d.iris;
  e(c,0,0,r,b,rg(c,0,b*.81,0,b*1.55,i[3],i[2],i[1],i[0]),i[0],1.5);
  if(q){
   e(c,0,b*.6,r*.61,b*.27,i[3]+'84');
   line(c,`M${-r*.7} ${b*.35}Q0 ${b*1.4} ${r*.76} ${b*.34}`,i[3]+'a3',1.15);
   if(q===2)for(let n=1;n<12;n++){
    const a=n*Math.PI/12,x=r*Math.cos(a),y=b*Math.sin(a);
    line(c,`M${x*.61} ${y*.61}L${x*.86} ${y*.86}`,n%2?i[0]+'56':'#fff6db89',.71);
   }
  }
  e(c,0,-1.2,r*.46,b*.56,lg(c,0,-5,0,b*.6,i[0],i[0],i[1]));
  if(q)e(c,-.6,-b*.51,r*.84,b*.28,'#f1c5ff3e',null,0,-.35);
  const glint=d.tan?2.06:d.age?2.45:3.36;
  e(c,-r*.38,d.tan?2:-b*.38,glint,glint,'#fffef0');
  if(q){
   e(c,r*.54,b*.3,1.54,1.52,'#fffff0');
   e(c,-r*.2,b*.66,r*.23,b*.091,'#ffffd9',null,0,.15);
   if(q===2&&!d.tan)e(c,-r*.66,-b*.08,.88,.86,'#ffefde');
  }
 }
 const {sin,cos,PI}=Math,{wave,smooth,clamp}=U;
 const {tag,clock,palm,lips}=H;
 function eyes(c,d,q,side){
  const f=d.f,lash='#371b27',shape=d.lash+d.rim;
  if(f.eye<.11)at(c,d.separation,0,1,d.tilt,()=>line(c,'M-16 2Q0 7 18 0',lash,2.7));
  else at(c,d.separation,0,[1,f.eye],d.tilt,()=>{
   p(c,shape,lg(c,0,-9,1,12,'#c49b92',d.sclera,'#fffdfc'));
   clip(c,shape,()=>{
    at(c,-1.9+side*f.look*6.4,-.78-4.2*f.up,[side,1],-side*d.tilt,()=>iris(c,d,q));
    p(c,d.lash+'L19 2Q-5-7-18 6Z','#39162837');
   });
   p(c,d.lash+d.thick,lash,lash,1.3);
   if(q)line(c,d.lash,'#5d2c3685',1.5);
   if(q){
    at(c,0,d.tan?-5:-4.2,[.89,1],0,()=>line(c,d.lash,'#913b3175',1.25));
    line(c,'M-2 10Q10 10 14 4','#963f3a',1.1);
   }
    line(c,'M21 2l6-2M20 5l5 1M-13 10Q-6 17 7 14','#a96457ac',1.22);
    line(c,'M-8 15Q-3 18 4 16','#fff5de',1.42);
  });
  at(c,d.separation,f.brow*.63+side*f.look*.66,1,.75*f.slant,()=>p(c,d.brow,d.brows,d.hair[0],.86));
 }
 function face(c,d,fringe,q,pin){
  const skin=['#c38175','#ffe2ce','#ffeddf'];
  pin('eyes',0,0);
  pair(c,()=>at(c,68,12,1,-.22,()=>{
   p(c,'M-8-19Q9-35 14-14Q17-1 5 11Q-5 18-11 8Z',lg(c,0,-19,-1,12,...skin),skinEdge,2);
   p(c,'M2-14Q12-22 10-10Q9-5 1 1Q3-5 0-6Z','#a74f3e');
   line(c,'M11-14Q13-6 8-2',skin[2],1.5);
  }));
  p(c,d.face,rg(c,-8,25,0,100,skin[2],skin[1],skin[1],skin[0]),skinEdge,2.5);
  clip(c,d.face,()=>{
   at(c,2.5,6,1,0,()=>p(c,fringe,'#ad565948'));
   if(q)at(c,1,-3,1,0,()=>line(c,d.face,'#d2765344',2.2));
   pair(c,()=>{
    at(c,44,20,[1.22,.65],0,()=>{
     e(c,0,0,20,20,rg(c,0,0,0,20,P.a('#f26455',.46*d.cheeks),'#fa795200'));
    });
   });
  });
  pair(c,side=>eyes(c,d,q,side));
   line(c,'M-1 9L-3 23L.2 25M-6 26l2-.5M4 26l2-.5','#ba6f62',1.17);
   e(c,0,20,1.8,3,'#fffbdf');
  at(c,0,43,1,0,()=>lips(c,d.f,15,14));
  line(c,'M-27 32L-26 36M25 34L26 38','#ba6f6c67',1.22);
  pin('mouth',0,43);
 }
 // 毛束は影の稜線を一本ずつ決め、髪の地色の上に線の先が細くなるように重ねる。
 function silk(c,d,shape,x,y,r,q,deep=false){
  const [ink,shadow,mid,light,rim]=d.hair;
  p(c,shape,rg(c,x,y,0,r,light,mid,shadow,deep?ink:mid),ink,2.5);
  if(q)clip(c,shape,()=>{
   at(c,1.4,1.92,1,0,()=>line(c,shape,rim+'81',1.42));
   at(c,-2,-2,1,0,()=>line(c,shape,ink+'55',2.4));
  });
 }
 function striae(c,d,q,shade,seams,lights,gloss,hairline){
  const [ink,dark,,light,rim,sun]=d.hair;
  p(c,shade,ink+'65');
  line(c,seams,dark,1.17);
  if(q){
   p(c,lights,rim+'79');
   p(c,gloss,sun+'a6');
   if(q===2)line(c,hairline,rim+'ca',1.17);
  }
 }
 function tower(c,q){
  p(c,'M-10 0V-17L-14-17L0-38L14-17H10V0Z',gold(c,-11,-38,18,36),goldEdge,1.9);
  p(c,'M-9-17L0-36L10-17H6L1-23L-6-17Z',lg(c,-6,-25,10,-24,'#fff8cb','#ffcd76','#b96438'));
  p(c,'M-3 0V-10Q0-17 3-10V0Z',navy,goldEdge,1);
  if(q){
   line(c,'M-8-13V-4M-9-19L0-34M0-34L2-25','#fff8c6',1.53);
   line(c,'M-10-16H10M-7-1H-4M5-1H8','#9d592c',1.07);
  }
 }
 function silverTrain(c,q){
  const d=principal,h=d.hair;
  pair(c,s=>at(c,0,0,1,.014*s,()=>{
   const train='M67-69C94-56 83 51 119 118Q162 176 180 262C198 341 174 430 210 528Q239 615 213 712Q220 674 201 645C209 733 158 750 143 806C140 770 156 740 162 704Q144 754 95 773L6 595L-7-12Z';
   silk(c,d,train,160,267,454,q);
   clip(c,train,()=>striae(c,d,q,
    'M67-33Q69 114 148 187L120 196Q183 228 170 372Q160 538 208 593L168 551Q194 648 149 749L59 724L29 17ZM156 191Q204 253 180 336Q177 417 207 514Q169 445 179 352Q180 268 156 191Z',
    'M78-21Q70 62 132 144Q176 201 179 280Q154 368 194 510Q219 585 192 680M168 419Q181 505 190 535Q217 633 154 739M201 642Q218 668 205 692',
    'M109 113Q164 171 174 285Q147 195 135 193L137 176L130 176ZM167 182Q197 256 182 356L190 305ZM178 383Q181 498 208 533L195 480L216 546Q178 408 187 345ZM168 466Q183 503 188 563L196 579L183 514ZM209 539Q234 623 210 645Q220 592 209 539M185 654L195 615Q189 703 155 743Z',
    'M164 231L168 215L174 258ZM214 576L218 609L211 596ZM172 705L189 666L182 689Z',
    'M172 224Q184 262 181 310M180 413Q182 471 206 528M217 578Q221 638 212 664M197 663Q179 721 153 755'));
   if(q)line(c,'M96 72Q196 212 189 335M204 487Q243 568 226 638M201 644C205 739 150 742 146 793',h[0],1.14);
   if(q)clip(c,train,()=>{
    p(c,'M101 95Q189 230 155 442Q174 610 125 758L159 719Q203 632 182 549Q158 387 172 333Q182 205 101 95Z',lg(c,118,225,162,534,'#fffbee00','#fffdfc74','#ebf0ff39','#c8d3f362'));
    p(c,'M165 282Q186 320 166 421L159 363L171 339ZM186 486Q218 518 207 629L198 577L197 608L190 551ZM195 679L169 740L176 698Z','#edf4ff76');
    line(c,'M103 110Q185 191 162 305Q148 433 175 561Q177 688 148 746M195 555Q212 651 183 711','#656188a8',1.78);
    line(c,'M136 163Q182 220 172 312M168 322Q146 414 182 535M215 576Q219 643 203 663','#f8f5f9ab',1.83);
   });
  }));
 }
 function odileHead(c,o,pin){
  const d={...principal,f:o.f},q=o.lod,h=d.hair;
  const cap='M-80 50Q-116-40-74-97C-48-134-16-135 0-128Q33-139 69-104Q105-65 90 40L70 26Q64-22 39-39C25-48 11-52 0-65C-16-47-43-46-56-24Q-70-6-74 35Z';
  face(c,d,cap,q,pin);
  silk(c,d,cap,-30,-101,127,q);
  clip(c,cap,()=>pair(c,()=>striae(c,d,q,
   'M1-124Q18-99 62-80Q70-72 78-59Q21-87 14-96Q43-62 78-39L74-49L90-31L86 31L70 35L53-10L2-57L4-75Q11-69 25-63Q9-77 1-124Z',
   'M1-126Q-2-97 8-85Q35-58 81-46M15-131Q42-120 57-107M10-119Q18-110 47-99M5-90Q37-55 48-51M5-81Q14-65 52-45',
   'M3-116L18-102L11-114L50-94L24-113Q48-102 75-71L36-95L40-89ZM3-83Q43-59 51-53L39-55L49-50L18-61L22-62ZM71-66Q98-55 86 5L80-51Z',
   'M3-109L23-94L16-94L4-101ZM19-85L29-77L40-75L34-81ZM55-85L66-75L57-80Z',
   'M8-121Q32-109 42-108M38-117Q74-95 86-57M3-77Q17-61 40-55')));
  pair(c,s=>{
   if(o.gear){
    ring(c,70,27,4);
    jewel(c,69,44,4,8,['#affffa','#5fb2db','#424689']);
   }
   const locks='M5-108C16-89 57-90 81-47Q99-12 86 62Q86 90 111 113Q98 112 91 104Q98 137 86 174Q76 195 84 211Q64 193 72 147Q53 204 69 220Q44 202 56 146Q74 91 73 70Q80 20 77-10Q70-52 38-67Q18-78 5-108Z';
   silk(c,d,locks,78,80,167,q);
   clip(c,locks,()=>striae(c,d,q,
    'M15-92Q75-38 72 16L59 155Q84 62 80-19Q73-61 15-92ZM86 43Q72 124 85 148Q74 123 76 108Q63 173 74 198L75 175L77 194L78 151L91 161L95 108L104 115Z',
    'M26-83Q88-48 84 7Q74 95 96 116M81 85Q71 151 62 167Q58 188 67 208M90 101Q96 129 83 184',
    'M24-85Q66-72 75-37Q59-63 24-85ZM77-32Q96-19 85 26L83-2L80 13ZM84 49Q88 76 96 94L89 91L80 66ZM63 145L74 104L70 138L60 175ZM87 122L89 139L77 180Z',
    'M81-23L86-12L84-9L81-11ZM80 6L85 1L84 14ZM80 71L82 66L87 85ZM62 151L66 143L64 161Z',
    'M24-82Q73-55 76-24M86-7Q90 14 86 27M74 97Q64 157 61 157M59 164Q55 193 64 206'));
   if(q)line(c,'M91 18Q81 80 108 100M74 107Q46 184 54 201',h[0],1.13);
  });
  pin('crown',0,-132);
  pin('head',0,-132);
  pin('flame',0,-124);
  pin('hat',0,-124);
  if(o.gear){
   p(c,'M-86-61Q-6-143 86-61L83-47Q1-124-83-47Z',gold(c,-81,-93,166,2),goldEdge,2.3);
   line(c,'M-83-57Q-3-135 83-57','#fff1be',1.9);
   for(let i=0;i<6;i++){
    const angle=(i-2.5)*.348;
    at(c,89*Math.sin(angle),-88*Math.cos(angle)-4,.92,angle,()=>tower(c,q));
   }
   jewel(c,0,-86,6.1,8.7,['#cbfaff','#6bade1','#343072']);
  }
  if(o.flame||o.state==='fire'&&o.amount>0){
    const t=o.beat,r=sin(t*11),v=o.flame?1:o.amount;
    at(c,0,-117,[v,v],-.05*sin(t*6),()=>{
      P.glow(c,0,-21,134,'#ff9227',.8);
      for(let j=-1;j<=1;j++){
        at(c,j*31,12+Math.abs(j)*17,j===0?1:.62,-j*.2+r*.14,()=>{
          const h=91+10*cos(t*8+j);
          p(c,'M-10 3Q-50-7-32-67Q-30-33-16-46Q-6-56-17-'+h+'Q16-81 17-43L30-63Q49-21 15 4Z',lg(c,0,-120,0,2,'#e02b25','#ff9313','#ffc72b'),'#a13a20',2);
          p(c,'M-13 1Q-30-8-6-30L-9-53Q34-10 10 2Z',lg(c,0,-42,1,3,'#ffc453','#fff9af','#fff'));
        });
      }
      for(let j=0;j<6;j++){
        const f=(t/PI*5+j*.32)%1;
        e(c,(j-2.5)*14+r*3,-50-70*f,3*(1-f),6*(1-f),'#ffdd4e');
      }
    });
  }
 }

 function robe(c,q,up,phase,pin){
  const shape='M-91 259Q-49 224 0 240Q54 225 93 257Q91 357 65 409L69 445C70 607 147 837 191 935Q127 982 0 981Q-112 985-191 935C-149 831-71 613-69 445L-65 409Q-92 351-91 259Z';
  pair(c,s=>{
   // 浮いている間は靴先が裾より先に揺れ、片方を引き込む。
   const kick=up*(.5+s*.36*sin(phase*3));
   c.translate(17*up+32*kick,-16*kick);
   c.translate(61,956);c.rotate(.4*kick-.21*up);c.translate(-61,-956);
   tag(pin,s,'foot',68,1004,up<.001);
   p(c,'M29 952H75L87 967Q102 973 100 1000Q68 1008 36 999L34 989L24 985Z',lg(c,50,966,70,1004,'#2a1826','#563745','#281929'),navy,2.6);
   line(c,'M35 992Q64 999 98 991','#e09b58',2.5);
   if(q)line(c,'M42 988Q64 975 85 979','#9c6961',2.42);
  });
  c.save();
  c.translate(0,442);c.transform(1+.086*up,0,.029*up*sin(phase*3-.6),1-.028*up,0,0);c.translate(0,-442);
  p(c,shape,lg(c,-171,560,179,532,'#392549','#604276','#2b1c40','#563979','#35234e','#4a2964','#271839'),navy,3);
  clip(c,shape,()=>{
   pair(c,s=>{
    p(c,'M15 426L56 392L109 565L74 912L65 765L61 862L47 634L32 867L34 584L13 851Z','#190f2f70');
    p(c,'M19 379L46 341L60 400L100 373L54 217H-2L2 377ZM64 477L69 572L130 834L76 756L124 909L170 884L97 535Z','#130f2c73');
    p(c,'M33 445L51 528L48 757L41 576L19 821L24 594Z','#c692e535');
    if(q){
     p(c,'M117 927L71 608L153 874L112 782L102 781Z',lg(c,92,655,139,861,'#9b72ba2e','#b191cc5c','#bfa1ed32'));
     line(c,'M51 578Q46 765 44 851M70 620Q90 803 100 851','#2618338e',1.6);
     line(c,'M79 688Q97 786 121 829M113 840L87 730','#dcbdff39',2.64);
    }
    const lapel='M39 358Q17 536 12 800L-2 842V357Z';
    p(c,lapel,lg(c,0,375,4,796,'#8564b3','#7554a0','#583b80','#654583'),navy,2.3);
    line(c,'M35 367Q14 539 9 796L0 828',gold(c,17,462,6,345),4);
    line(c,'M1 398V799','#c598ff6f',1.58);
   });
   if(q)pair(c,()=>{
    // 旧衣装の星。尖塔とは異なる四方に開く菱形にする。
    at(c,79,784,1,-.175,()=>{
     p(c,'M0-31Q3-5 15 0Q4 3 0 31Q-4 3-15 0Q-4-5 0-31Z',gold(c,-14,-20,25,31),goldEdge,1.46);
     line(c,'M0-16V12','#fff2bd',1.71);
    });
    for(const [x,y,r] of [[50,795,3],[59,761,2],[101,741,4],[121,789,2],[89,815,2.5]])ring(c,x,y,r);
   });
   const seam='M-184 825Q0 905 184 825',rim='M-199 915Q0 1004 199 915';
   p(c,seam+'L205 970V984H-211Z',lg(c,-172,857,182,927,'#3c284f','#604980','#4a336e','#5a3a7b','#291935'),navy,2.1);
   line(c,seam,gold(c,-166,870,321,6),5.62);
   line(c,rim,gold(c,-181,851,337,0),8.15);
   if(q){
    at(c,0,8,1,0,()=>line(c,seam,'#cb9656',1.8));
    at(c,0,-10,1,0,()=>line(c,rim,'#e3b965',2.1));
   }
   for(let i=0;i<6;i++){
    const x=(i-2.5)*49;
    at(c,x,932-.00114*x*x,1.36,-x*.00228,()=>tower(c,q));
   }
  });
  c.restore();
  const collar='M-56 243L-62 193Q0 168 62 193L56 243Q32 270 0 272Q-32 270-56 243Z';
  p(c,collar,lg(c,-60,193,66,238,'#a28fbe','#684f80','#3d2d57'),navy,2.35);
  p(c,'M-25 172L-29 232L0 271L31 229L26 179Z',lg(c,-7,212,1,247,'#92504a','#d08a6d','#ffe0c4'),skinEdge,2.3);
  pair(c,()=>{
   p(c,'M0 245Q34 231 55 203Q55 260 0 279Z',lg(c,0,226,62,245,'#bb95ae','#f6e6e6','#fff7de'),navy,1.9);
   line(c,'M1 251Q31 239 49 218','#91698095',1.57);
  });
 }
 function mantle(c,o){
  const col=lg(c,-135,236,157,306,'#574071','#775e95','#4b3270','#2e204b','#745491','#38254c');
  p(c,'M0 271L-54 226Q-118 232-156 363Q-110 365-62 393Q-34 364 0 317Q34 364 62 393Q110 365 156 363Q118 232 54 226Z',col,navy,2.83);
  pair(c,()=>{
   p(c,'M24 311Q63 354 62 393L98 358L84 369L102 311L92 329L105 296L88 248L28 287Z','#1f133377');
   p(c,'M0 275Q52 246 52 224Q96 228 111 263Q69 289 28 324Q61 280 75 260Z',lg(c,13,257,85,261,'#9678b3','#8566ac','#544079'),navy,2.1);
   line(c,'M0 279Q46 251 54 228Q88 236 106 261Q78 282 53 297',gold(c,1,250,91,4),5.2);
   line(c,'M0 307Q39 356 63 386Q109 362 152 359',gold(c,4,323,143,0),6);
   if(o.lod)line(c,'M31 333L64 377Q98 356 135 352','#f0c069',1.8);
   if(o.gear){
    line(c,'M16 283Q51 328 106 294',gold(c,18,319,72,-16),2.66);
    line(c,'M13 292Q57 344 106 294',gold(c,18,319,72,-16),2.48);
    ring(c,105,294,5.4);ring(c,64,315,3.8);
   }
  });
  if(o.gear){
   p(c,'M0 255L31 285L0 322L-31 285Z',gold(c,-25,269,45,34),goldEdge,2.13);
   jewel(c,0,286,14,18,['#ddfafa','#709fcf','#324876','#251e4d']);
   jewel(c,0,327,4,7,['#b7f9f4','#628ddb','#40276d']);
  }
 }
 function sleeve(c,s,z,pin){
  const {x,y,ex,ey,a,air,spread:fingers,q}=z;
  const d=(...v)=>p(c,...v);
  tag(pin,s,'shoulder',91,306);tag(pin,s,'elbow',ex,ey);
  tag(pin,s,'wrist',x,y);
  // 肩から袖山と肘へ。袖口が上がっても金刺繍は床へ垂れる。
  const base='M63 288 Q126 256 '+(ex+23)+' '+(ey-34)+' L'+(ex+37)+' '+ey+' Q'+(ex+2)+' '+(ey+66)+' '+(ex-38)+' '+(ey+4)+' Q82 405 59 327Z';
  d(base,lg(c,ex-56,ey-44,ex+35,ey,'#352150','#5c3972','#45305c'),navy,2.71);
  // 手首が肘を越えるときも輪郭の左右を逆転させない。
  const dy=222-26*air,tip=.48*x+.52*ex+10-13*air;
  const left=Math.min(ex-32,x-23),right=Math.max(ex+37,x+23);
  const zeta=smooth((x-ex+40)/80);
  const ly=y+(ey-y)*zeta-19,ry=ey+(y-ey)*zeta-19;
  const start=Math.min(y,ey)-25;
  const hem='M'+left+' '+ly+' Q'+((ex+x)/2)+' '+(2*start-(ly+ry)/2)+' '+right+' '+ry+
    ' Q'+(right+11)+' '+(Math.max(y,ey)+68)+' '+tip+' '+(dy+y)+
    ' Q'+(left-11)+' '+(Math.max(y,ey)+42)+' '+left+' '+ly+'Z';
  d(hem,lg(c,left,y,right,ey+51,'#613d7f','#402458','#563972','#2d1b46'),navy,2.4);
  clip(c,hem,()=>{
    d('M'+ex+' '+(ey+25)+'l-36 95 40-39-22 68 38-41 19-72Z','#211237a0');
    const lip='M'+x+' '+(y-20)+' Q'+x+' '+(y+92)+' '+tip+' '+(dy+y);
    line(c,lip,goldEdge,13);
    line(c,lip,gold(c,x,y,21,dy),9);
    line(c,'M'+(right-11)+' '+(ry+14)+' Q'+(right+2)+' '+(ry+72)+' '+(tip+17)+' '+(y+dy-17),'#ead07ca1',3);
    if(q)line(c,'M'+(x+28)+' '+(y+55)+' Q'+(x+20)+' '+(y+71)+' '+tip+' '+(y+dy-20),'#eed7fa77',2.8);
  });
  at(c,x,y,1,a,()=>{
    tag(pin,s,'palm',0,27);
    tag(pin,s,'finger',-13,44+28*fingers[0]);
    palm(c,fingers,true,.92);
    d('M-30-19Q-10-6 29-16L32 11Q5 18-31 10Z',lg(c,-27,-4,38,0,'#f0af68','#fff8d9','#dfa563','#9c6958'),navy,2.3);
    line(c,'M-27 3Q4 11 29 5','#b2774b',2);
    if(q)line(c,'M-28-3Q0 4 26 0','#fff8db',2.7);
    ring(c,-20,-1,4.8);
  });
 }
 function principalRig(c,o,pin){
  const {act,hit,rx,energy,breath,phase}=clock(o),{u,t,beat,amp}=o;
  const six=act('count',.025,.157,.725,.972),again=act('recount',.025,.16,.801,.968);
  const hands=six+again,hello=act('speech'),wide=act('spread');
  const send=act('farewell'),scan=act('survey'),tilt=act('tilt'),hush=act('worry');
  const wet=rx('wet'),sleep=rx('sleep'),flame=act('flame')+rx('fire')*.73;
  const flinch=act('wow',.08,.17,.4,.81),up=o.float,petal=rx('flower');
  const blink=hit('recount',.4,.55);
  // 最初の五つは片手、六つ目だけもう片方。数え直しではいったん指を開く。
  const step=i=>{
    const time=o.action==='recount'?(t<2.83?(t-1)*1.57:(t-3.05)*1.48):t-.92;
    return smooth((time-i*.445)/.185)*(o.action==='recount'&&t<2.83?1-smooth((t-2.52)/.31):1);
  };
  const ticks=Array.from({length:6},(_,i)=>step(i));
  const n=ticks.reduce((v,a)=>a+v,0),read=(n/3-1)*hands;
  const reach=o.doorReach||0; // 名の塔の石扉にだけ、向かって左の手と視線を向ける。
  const side=read+scan*sin(beat)+.69*hello*sin(beat*1.21)+.67*send*cos(beat*1.5)-.93*reach;
  const nod=.6*hit('speech',.17,.4)+hit('speech',.61,.83)+.85*hit('farewell',.46,.74)+.47*hit('talk',.22,.6);
  const turn=energy*(.009*sin(phase*2)*amp+.046*side+.178*tilt+.093*hush-.061*flame-.084*flinch-.156*blink+.026*wet);
  const y=2*breath+8*nod-5*flinch-6*flame+6*hush+8*sleep;
  const f=H.face(o,flinch?'wow':hush||blink?'worry':send?'sad':hands?'think':hello?'brave':act('smile')?'smile':'calm',
    Math.max(hello,hands,flinch,scan,tilt,send,hush,act('smile'),flame,petal,up,wet));
  f.look=Math.max(-1,Math.min(1,f.look+side));
  f.up=.46*hands-.7*blink+.82*flame+.54*petal-.68*up-.8*wet;
  f.eye*=1-blink;
  if(!o.manual&&hello)f.talk=Math.max(f.talk,hello*(.4+.31*sin(beat*18)));
  c.translate(0,-1004);
  at(c,6*side,152+y,1,turn*.64,()=>silverTrain(c,o.lod));
  robe(c,o.lod,up,phase,pin);
  pair(c,s=>{
    const right=s>0;
    const count=right?hands:hands*(.23+.77*smooth((n-4.4)/.88));
    const lift=clamp(count+.88*flame*(right?1:0)+.48*hush+.4*petal*(right?0:1));
    const open=Math.min(1-lift,wide+.76*hello+.78*send+.74*flinch+(.89+.09*s*sin(phase*3))*up+.27*wet+(right?0:.85*reach));
    const ex=112+60*lift+100*open,ey=442-59*lift-48*open;
    const x=39+161*lift+269*open;
    const y=443-146*lift-118*open+8*side+4*nod+2*breath+open*sin(phase*3)*7;
    const a=(right?1.21:1.58)*(1-lift-open)+3.18*lift-1.93*open+.026*sin(phase*3)*amp;
    const spread=ticks.slice(0,5).map((v,i)=>{
      const fold=right?v:i===0?ticks[5]:0;
      return Math.max(.01,.69*(1-lift-open)+lift*(1-fold*hands)+.99*open);
    });
    sleeve(c,s,{x,y,ex,ey,a,air:lift+open,spread,q:o.lod},pin);
  });
  at(c,1.6*side,breath,1,0,()=>mantle(c,o));
  at(c,7*f.look,152+y,1,turn,()=>odileHead(c,{...o,f},pin));
 }
 M.rigs.odile=principalRig;
})(Motion,Uniform,HV.pen,FamilyAct);
((M,P,H)=>{
 'use strict';
 const {tag,clock,pivot}=H,{sin,cos}=Math,{wave,smooth,clamp}=Uniform;
 function brush(c){
   const ink='#2b1d34',edge='#724238';
   const p=(d,f,s=ink,w=3.25)=>P.p(c,d,f,s,w),l=(d,f,w=1.8)=>P.p(c,d,null,f,w);
   const e=(...a)=>P.e(c,...a),g=(...a)=>P.lg(c,...a),r=(x,y,R,...a)=>P.rg(c,x,y,0,R,...a);
   const at=(...a)=>P.at(c,...a);
   const pair=fn=>{for(const s of [-1,1])at(0,0,[s,1],0,()=>fn(s));};
   const clip=(d,fn)=>{c.save();c.clip(P.path(d));fn();c.restore();};
   const gold=(x,y,u,v)=>g(x,y,u,v,'#ab5529','#ffcb65','#fff2a7','#df8c39','#9b4a2a','#ffd67b');
   const stud=(x,y,a=6)=>{
     e(x,y+1,a+1,a+1,'#35182b8a');
     e(x,y,a,a,gold(x-a,y-a,x+a*.65,y+a),edge,1.4);
     e(x-a*.31,y-a*.47,a*.34,a*.18,'#fff9d7',null,0,-.44);
   };
   const jewel=(x,y,z)=>at(x,y,z,0,()=>{
     p('M0-27L20-1 0 27-20-1Z',gold(-13,-20,17,23),ink,2.4);
     p('M0-20L14-1 0 19-14-1Z',g(0,-18,0,19,'#144c67','#17acb4','#b5ffef'),'#58383c',1.6);
     p('M-14-1L0-20-4-4 0 19Z','#9ffdf6a8',null);
     p('M14-1L0-20 5-2 0 19Z','#256e91aa',null);
     e(-3,-7,3.3,5,'#fff',null,0,.68);
   });
   return {c,p,l,e,g,r,at,pair,clip,ink,edge,gold,stud,jewel};
 }
 function earthFeet(B){
   const {p,l,g,r,e,at,pair,ink,gold,clip,stud}=B;
   pair(s=>at(124,928,1,.034,()=>{
     p('M-99 11L72-24Q139-1 171 43Q179 56 145 61Q128 75 95 69Q25 82-75 63Z',g(9,6,14,71,'#633444','#c57370','#f4ad8d','#b66b65'),ink,5.2);
     l('M89 66Q104 55 84 36M137 59Q143 52 116 29','#884445',3);
     for(let j=0;j<3;j++)at(81+38*j,63-7*j,1,-.27,()=>p('M-14-3Q-9-14 4-13Q16-10 20 9Z','#ffedc8','#592d40',2.7));
   }));
 }
 function earth(B){
   const {p,l,g,r,e,at,pair,ink,gold,clip,stud}=B;
   p('M-255 868Q-246 971-100 985L-29 972L0 941L36 979Q158 1004 252 918L246 816Z',g(0,878,0,980,'#181726','#372f46','#514660'),ink,5.4);
   p('M-276 839Q-347 509-136 448H110Q312 480 271 817Z',g(-260,563,238,715,'#63506f','#483450','#33243d'),ink,5.1);
   const apron='M-197 543Q1 612 189 544Q291 723 254 925Q187 967 55 943L6 927L-47 948Q-205 963-263 910Q-275 697-197 543Z';
   p(apron,g(-255,650,233,829,'#276073','#538c99','#70acac','#47798d','#284560'),ink,5);
   clip(apron,()=>{
     p('M-287 568L-125 579L-48 602Q-138 691-196 719L-137 710Q-222 822-140 998L-295 947ZM72 600Q240 703 203 951L284 935L221 538Z','#0f243f50',null);
     p('M-108 846Q-27 887 176 825L90 895L134 911L8 905L-28 936L-102 925L-39 911Z','#2443615c',null);
     for(const y of [0,9]){
       l(`M-260 ${877+y}Q-186 ${925+y}-55 ${911+y}L5 ${887+y}Q200 ${942+y} 261 ${885+y}`,'#b5d8cb',3);
     }
     for(const side of [-1,1])for(let i=0;i<4;i++){
       const x=side*(139+7*i);
       l(`M${x} ${844-i*7}l${side*4}-11`,'#05274766',2.9);
     }
     l('M-99 885Q-53 853 49 861M21 680Q130 709 159 687M-142 704L-131 672','#acd6c88c',4);
     const bib='M-171 526Q-83 559 167 526L171 688Q4 738-172 684Z';
     p(bib,g(0,554,-10,710,'#23435b','#4e8891','#699da2'),'#27354e',4);
     l('M-161 649Q9 700 162 651M-161 662Q0 710 166 662','#8fc2b9',2.7);
   });
   pair(()=>{
     p('M139 467Q223 487 221 591L176 654Q164 663 136 651L105 629Q149 547 95 501Z',g(115,514,173,623,'#235271','#34647d','#649d9c'),ink,4.5);
     l('M129 623Q171 560 131 517M193 549Q189 588 164 628','#b5d4bb',2.3);
     stud(157,620,17);
   });
 }
 function seeds(B){
   const {p,g,l,at,e,ink,stud,clip}=B;
   at(35,756,1,.1,()=>{
     p('M-33-20L-52-98L24-111L43-26Z','#d9aa71','#713e32',3);
     p('M-52-98L-9-75L24-111Z','#ffe5aa','#713e32',2.2);
     p('M-24-3L-24-95H76L72 3Z',g(-11,-88,66,0,'#fff1c9','#e8bb81','#ad794d'),'#663d39',3.2);
     l('M-19-84H72M22-40Q14-56 44-72','#815a3c',2.1);
     p('M31-60Q28-73 12-73Q11-55 31-60M33-62Q33-79 53-80Q52-64 33-62Z','#668b45','#3c562f',2);
   });
   // 短い移植ごてをポケットの縁で留める。
   at(-89,731,1,-.36,()=>{
     p('M-7 38L-8-51L10-53L12 36Z',g(-9,0,10,0,'#544157','#b8cbe0','#665469'));
     p('M-17-41L-20-93Q-19-111 0-111Q19-110 20-93L17-40Z',g(-20,-70,21,-69,'#723529','#d8914a','#ffcf74','#a95d3a'),ink,3.8);
     e(0,-91,6,6,'#382337');
     l('M-12-95L-10-56','#ffdb89',3);
     p('M-19-53H19V-36H-19Z',g(-18,-46,19,-47,'#5d5870','#ebeeee','#767089'));
   });
   p('M-140 714Q-35 733 135 708L124 841Q8 905-131 837Z','#1c3c5199',null);
   const pocket='M-139 705Q-23 721 128 697L122 828Q4 881-126 824Z';
   p(pocket,g(-115,719,68,852,'#5d9698','#387487','#28516a'),'#24283e',4.7);
   l('M-125 725L-114 816Q2 864 109 820L114 726M-136 720Q-14 737 126 713','#aad1b9',3);
   for(const s of [-1,1])stud(s*115-6,718-(s+1)*3,7);
   p('M-28 806Q-36 792-32 774Q-10 787-3 801Q-9 772 1 756Q16 772 5 800Q26 771 36 774Q37 795 18 806L0 814Z','#d6c281','#2b3947',2.8);
   l('M-1 808V824','#c7b883',3.2);
 }
 function paws(B,pin,arm){
   const {p,e,g,l,at,pair,ink,c}=B;
   pair(s=>at(245,602,1,s*.025,()=>{
     const {angle,wrist,splay}=arm(s);
     tag(pin,s,'shoulder',-1,-61);
     pivot(c,-1,-61,angle,()=>{
     p('M-6-85Q99-88 121 124L100 168L16 155Q-44 129-45 16Z',g(-23,10,83,147,'#483247','#7a5968','#553a56','#31273e'),ink,5.8);
     p('M-20-52Q41-71 87 56L60 39L68 57Q43 25 11 28Q17 4-20-52Z','#ae859569',null);
     l('M9-31Q42-21 58 10M79 40L88 60','#c49797',3.6);
     tag(pin,s,'elbow',34,72);
     pivot(c,34,72,wrist,()=>{
     p('M-38 68C-12 35 83 28 112 68L124 112Q39 85-27 132Z',g(-45,78,97,66,'#493739','#986043','#da9154','#784435'),ink,4.6);
     l('M-30 78Q31 32 104 76M-25 111Q39 77 113 99','#edb779',3.6);
     p('M-37 149Q-43 112 1 96Q85 75 116 123Q134 172 92 189Q31 215-24 184Z',g(1,96,64,200,'#ffe0b3','#f3ad94','#d57978','#873e54'),ink,5.6);
     p('M-9 128Q-54 126-60 159Q-60 181-34 187Q-16 186-12 160','#f3ac8b',ink,4.3);
     p('M-49 156Q-38 147-30 155L-34 185Q-52 175-49 156Z','#ffe0ae','#733e42',2.6);
     l('M28 104Q70 87 89 110M-4 112L11 108','#fff6c6',3.4);
     tag(pin,s,'wrist',28,105);
     tag(pin,s,'palm',36,145);
     for(let i=0;i<3;i++)at(1+42*i,164-6*i,1,-.2+.11*i+splay*(1-i),()=>{
       tag(pin,s,'nail'+i,-3,49);
       p('M-19 0Q-22-28 1-30Q25-34 22-2Q19 21 1 21Q-18 21-19 0Z',g(-17,-25,16,14,'#ffcc9f','#e99b83','#bf6b66'),'#743745',2.8);
       p('M-14 1Q-1-13 15 1Q10 34-3 49Q-17 19-14 1Z',g(-12,0,10,25,'#ae8d87','#fff4d8','#ffedba','#c49077'),ink,3.5);
     });
     });
     });
   }));
 }
 function spectacles(B,gear){
   const {p,g,e,l,ink,at,pair,clip,gold,stud}=B;
   pair(s=>at(104,365,1,-.05,()=>{
     const f=B.f;
     if(!gear){
      if(f.eye<.11)l('M-36 5Q2 '+(f.smile>0?-21:27)+' 36 5',ink,6);
      else at(0,0,[1,f.eye],0,()=>{
        p('M-37-5Q0-30 36-8Q24 25 0 29Q-28 30-37-5Z','#fff3d6','#592b34',4);
        at(13*s*f.look,-12*f.up,1,0,()=>{
          e(0,5,19,22,g(0,-20,0,24,'#231731','#673626','#d7863e'),ink,3);
          e(0,3,10,14,ink);e(-s*7,-6,6,6,'#fff');
        });
      });
       l('M-40 27Q-13 43 19 36','#90515c',3.5);
       return;
     }
     l('M50-14L132-53','#271732',21);l('M50-18L132-57','#e9ac58',6);
     e(4,8,72,68,'#29142e75');
     e(0,0,70,67,gold(-52,-54,44,65),ink,6);
     e(0,0,61,58,g(-33,-48,18,51,'#343554','#15142b','#0f1124','#382745'),ink,3.7);
     p('M-51-16Q-26-62 21-46Q43-40 47-19Q22-33 1-17Q-27 6-51-16Z',g(-15,-50,0,3,'#a3a7cd9c','#5e749627'),null);
     // 濃い遮光レンズを維持。光が動く位置だけをまぶたと視線に連動。
     at(6*s*f.look,-6*f.up+4*(1-f.eye),[s,.82+.18*f.eye],0,()=>{
       l('M-39-29L-23-41M-27-23L-17-31','#eef9ffaf',6);
       e(-9,-35,3.6,3.6,'#fff');
     });
     l('M-29 41Q3 61 42 29','#79659d9c',3.6);
     stud(70,-21,7);
     // 涙は口ひげの前に重ねる。
   }));
   if(gear){
     l('M-36 365Q1 338 36 365',ink,17);
     l('M-36 365Q1 341 36 365',gold(-26,355,12,368),9);
   }
 }
 function snout(B,pin){
   const {p,l,e,g,r,ink,pair,at,c,f}=B;
   const gap=Math.max(f.talk,f.gap),height=.39+.6*gap;
   at(0,462,[f.width,height],0,()=>at(0,-462,1,0,()=>{
   p('M-84 459Q0 484 85 459Q47 546 0 541Q-49 539-84 459Z',g(0,453,0,541,'#7b3e55','#ae7380','#edc1b1'),ink,4);
   p('M-57 474Q0 489 57 474Q38 516-5 517Q-37 516-57 474Z','#4e1f33',null);
   p('M-37 502Q-4 478 36 502Q6 530-37 502Z','#f78d81',null);
   }));
   pin('mouth',0,470+height*24);
   pair(()=>pivot(c,4,427,-.022*f.smile+B.wiggle+.04*gap,()=>{
     p('M-5 404Q71 376 124 428Q157 463 199 449Q181 480 157 476L168 490Q123 510 78 484L89 500Q22 506-6 461',g(28,399,66,504,'#ac8a8a','#ffe3bc','#ffefce','#cc9e92'),'#513044',3.5);
     l('M33 453Q105 494 154 473M72 418Q116 445 140 449','#bf8676',3);
     l('M86 455Q146 430 248 435M84 463Q155 452 227 494','#fff6cc',3);
     e(99,448,3.5,3.5,'#8e5956');e(113,455,3,3,'#8e5956');
   }));
   at(0,B.nose,1,0,()=>{
     pin('nose',0,416);
   p('M-72 416C-65 365 65 365 72 416C80 457 30 479 0 478Q-75 467-72 416Z',r(-22,391,85,'#ffccb2','#fe9990','#d46172','#86334a'),ink,4.7);
   p('M-20 479L-19 490Q-10 493-1 489V481L2 489Q12 492 18 486L19 475Z','#fff5d4','#6a3743',1.8);
   e(-24,402,24,9,'#fff2d5',null,0,-.21);e(10,397,7,4,'#ffd8b7');
   pair(()=>e(32,443,9,5,'#973d54',null,0,-.44));
   });
 }
 function hat(B){
   const {p,l,g,e,at,ink,clip,pair}=B;
   const crown='M-255 219Q-205 200-175 102Q-155 23-28 25Q34 28 72 12Q183 14 190 131Q209 183 249 208Z';
   p(crown,g(-200,22,186,201,'#c58a41','#ffde82','#fff3af','#efbb65','#ac6a39'),ink,5.7);
   clip(crown,()=>{
     for(let i=0;i<9;i++)l(`M-175 ${18+i*16}Q-18 ${81+i*16} 196 ${20+i*16}`,'#bd702943',3.1);
     l('M-122 75Q-69 25 26 54M-148 97L-123 84','#fff6b8',8);
     l('M83 25Q148 52 148 118M117 42Q157 74 158 110','#9f57305c',3.1);
   });
   p('M-206 138Q-94 182 190 117L214 179L-234 234Z',g(-208,174,194,137,'#95392e','#d94732','#ff8754','#d54130','#7e2831'),'#68293a',4.2);
   l('M-190 154Q-25 188 185 129','#ffd878',3);
   const brim='M-366 173Q-218 202-131 196C51 188 298 106 365 183C396 221 288 259 144 266Q-87 279-230 262Q-322 250-366 173Z';
   p(brim,g(-7,113,15,264,'#b37332','#ffd979','#ffefa4','#d79c51','#783f32'),ink,5.5);
   l('M-347 191Q-260 272-37 248Q249 232 324 208Q352 200 352 179','#ffeb96',5);
   l('M-319 194Q-270 230-198 228Q109 238 321 176','#b778343f',5);
   for(let i=0;i<19;i++)at(-289+33*i,222-Math.pow(i-8,2)*.24,1,0,()=>l('M-4-7L4 2','#b379397d',3));
   // 帽子の花は人物の装身具。葉の裏表と花弁を独立して描く。
   at(155,146,1,-.1,()=>{
     for(const a of [.21,.91,1.36])at(0,0,1,a,()=>{
       p('M0 5Q-36-85 18-117Q54-61 0 5Z',g(-14,-74,20,-43,'#dee774','#94bb56','#467449'),'#454331',3);
       l('M0-9L14-92','#f6e994',2.8);
     });
     pair(()=>p('M4-5Q-61-50-87-21L-76-11L-91 11Q-39 26 4 0Z','#c63c3a','#62293b',3.4));
     for(let i=0;i<5;i++)at(0,0,1,i*1.257,()=>p('M0 7C-52-31-22-67-1-49Q23-63 30-40Q37-19 0 7Z',g(0,-48,0,-7,'#ffddd2','#ffa093','#ec5d6a'),'#913c44',3));
     e(0,0,19,19,g(-5,-12,2,17,'#fff9ae','#ffc454','#d45d39'),'#85382c',3);
     e(-7,-8,7,4,'#fff6c3');
   });
 }
 function burrow(B,gear){
   const {p,g,r,l,e,ink,pair,stud}=B;
   pair(()=>{
     e(222,324,54,61,g(202,295,266,362,'#94757c','#463249'),ink,5);
     e(237,325,27,36,'#b76670','#412b42',4);
     l('M234 313Q261 322 239 349','#f9b184',5);
   });
   const face='M-242 365Q-237 203-107 181L-139 153L-54 160Q-25 116 55 116L25 136Q184 131 234 296L242 364L254 348Q271 398 247 412L267 421Q230 500 177 507L186 522C100 576-136 569-186 522L-173 510Q-239 490-267 425L-241 433Q-270 391-260 351Z';
   p(face,r(-45,275,310,'#a27883','#73526c','#583e58','#301f33'),ink,6);
   p('M-214 338Q-175 285-112 272L-116 298Q-69 266 12 268L-22 302Q128 239 211 322L160 240L-177 236Z','#351d3587',null);
   if(!gear)p('M-165 213Q-126 162-43 167Q13 84 98 118Q53 114 35 146Q109 129 180 223L118 187L140 229Q48 182-55 211L-32 187Z',g(-111,100,114,223,'#ead6c0','#b99b9b','#68495e'),ink,5);
   pair(()=>{
     e(169,424,70,50,r(165,412,66,'#fa957ca0','#f1738b00'));
     l('M211 359L218 342M217 374L231 355M145 453L158 449M177 468L196 461','#d8adb190',3.3);
     pivot(B.c,106,287,B.f.slant,()=>B.at(0,B.f.brow,1,0,()=>{
     p('M44 308Q69 242 183 293L160 300L171 318Q117 291 44 308Z',g(75,270,84,318,'#bc9d99','#fff5d8','#dcb795'),'#553447',4.1);
     l('M67 288Q101 268 133 284','#fffbe6',4);
     }));
   });
   spectacles(B,gear);
   snout(B,B.pin);
   if(B.f.mood==='cry')pair(()=>B.at(151,423+43*B.tear,1,0,()=>{
     p('M0-17C-31 11-6 37 12 21Q24 6 0-17Z',g(-6,-17,7,26,'#c6ffff','#4fafff','#5d8fd6'),'#3d5984',2.4);
     e(-6,7,3,6,'#fff');
   }));
   if(gear)hat(B);
 }
 // 小さな土塊に触れる芝居のみ。植栽を管理する処理は持たない。
 function shoot(B,a,sprout,t){
   const {c,p,g,l,e,at,r}=B;
   if(a<.001)return;
   c.save();c.globalAlpha*=a;
   e(6,1004,167,18,r(6,1004,168,'#1a1326ae','#33112d00'));
   p('M-143 987Q-126 935-103 942Q-77 915-50 924Q-9 890 46 916Q82 897 108 941Q135 939 141 988Q21 1014-143 987Z',
     g(-31,916,-17,1003,'#d59d5c','#966344','#523146'),'#3c2431',4.2);
   l('M-48 935Q-27 916-10 920M21 941l14-4M65 962l10 3M-72 974l7-6','#e4ac72',5);
   if(sprout>.01){
     at(0,921,1,-.04*sin(t*3),()=>{
       l('M0 1Q-2-54 9-101','#364328',16);
       l('M0 1Q-2-54 9-101','#95bd3e',9);
       for(const s of [-1,1])at(6,-82-s*16,[s,1],.07*s,()=>{
         p('M0 3Q-5-49 70-51Q61 5 0 3Z',g(29,-48,19,4,'#f3ff85','#a7db40','#48923b'),'#25312d',4.6);
         l('M0 2Q26-30 52-38','#f0f49d',3);
       });
       B.pin('sprout',7,-103);
     });
   }
   c.restore();
 }
 function rig(c,o,pin){
   const B=brush(c),{at}=B;
   const {act,hit,rx,breath,phase,energy}=clock(o),{beat,amp}=o;
   const tilt=act('tilt'),guard=act('guard',.1,.32,.74,.94),gaze=act('gaze'),soil=act('soil');
   const worry=act('worry'),surprise=act('wow',.07,.16,.44,.69),joy=act('joy'),relief=act('relief');
   const blink=hit('relief',.32,.78),pain=act('hit',.08,.17,.32,.7),wet=rx('wet');
   const flower=rx('flower'),light=rx('light'),fly=o.float,hot=rx('fire'),sleep=rx('sleep');
   const shiver=sin(beat*11),cheer=sin(beat*5)*joy,scare=surprise+.68*hot+.34*light;
   const bend=act('bend')+.67*guard+.61*gaze+.95*soil+.36*worry+.16*sleep;
   const mood=light||pain?'pain':scare?'wow':joy?'happy':relief?'relief':worry||fly?'worry':flower||wet||guard?'smile':'think';
   const f=B.f=H.face(o,mood,clamp(bend+tilt+relief+scare+flower+wet+fly+pain+worry+joy+light));
   f.up=flower+.4*light-.7*fly-.65*bend;
   f.eye*=1-blink;
   if(!o.manual)f.gap=Math.max(f.gap,.45*(1-Math.max(bend,worry,light,blink,sleep)));
   B.pin=pin;B.tear=.5+.5*sin(beat*3);
   B.wiggle=energy*(.018*sin(beat*7)*amp+.044*cheer+.032*fly*shiver-.11*pain);
   B.nose=4*sin(phase*5)*amp+6*soil*shiver-7*(scare+joy)+5*f.talk;
   const x=-24*tilt+19*soil+6*shiver*fly-16*pain,y=4*breath+43*bend-15*scare+10*pain+10*cheer;
   const head=5*breath+83*bend-24*scare+27*worry+12*cheer+19*blink+20*light;
   c.translate(0,-1004);
   earthFeet(B);
   for(const s of [-1,1])tag(pin,s,'foot',220*s,1004,!o.float);
   at(x*.26,y*.57,1,0,()=>{
     // 腰を折るときは足と前掛けの裾を同じ高さに保つ。
     at(0,950-y*.57,[1,1-y*.57/470],0,()=>at(0,-950,1,0,()=>earth(B)));
     if(o.gear)seeds(B);
     pin('bib',0,714);
     const angle=energy*(.009*breath+.201*tilt+.063*worry-.085*scare+.021*cheer+.065*pain-.06*soil);
     at(x,head,1,0,()=>{
       pivot(c,0,487,angle,()=>{
         pin('eyes',0,365);pin('head',0,o.gear?13:122);
         burrow(B,o.gear);
       });
     });
   });
   if(o.gear)shoot(B,guard+soil+gaze,guard+gaze,beat);
   at(x*.42,y+124*soil+49*guard,1,0,()=>{
     paws(B,pin,s=>{
       const dig=soil*(s>0?1:.77);
       return {angle:.02*breath+.65*guard+.28*bend+.58*dig-.72*scare-.49*joy-.27*cheer-.26*fly
         +.21*shiver*fly+.23*worry+.13*blink+.27*pain+.1*wet,
         wrist:.28*guard-.25*dig+.12*worry+.23*fly*shiver-.16*scare+.08*blink+.07*cheer,
         splay:.19*scare+.22*guard+.14*shiver*soil+.11*fly};
     });
   });
 }
 M.rigs.mogo=rig;
})(Motion,HV.pen,FamilyAct);
