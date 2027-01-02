/* 第二章・人物原画。共通の原画や Motion.rigs に登録せず、衣装の差し込み口を使う。
 * 位置は足元中央。原画は第一章と同じ 1000、足裏 y=1004。 */
window.WinterPeople = ((P,U,M,F,A)=>{
 'use strict';
 const {at,p,e,lg,rg,path}=P, {wave}=U, {PI,sin,cos,hypot,atan2}=Math;
 const ink='#27192e', seam='#532733', brass='#e4ad59', sides=[-1,1];
 function line(c,d,col,w=2){p(c,d,null,col,w);}
 function clip(c,d,fn){c.save();c.clip(path(d));fn();c.restore();}
 function pair(c,fn){for(const s of sides)at(c,0,0,[s,1],0,()=>fn(s));}
 function snow(c,x,y,r,color='#fff0c6'){
   at(c,x,y,r/12,0,()=>{
     for(let i=0;i<6;i++){
       line(c,'M0 0V-12M-3-9L0-6L3-9',color,1.55);c.rotate(PI/3);
     }
     e(c,0,0,2.7,2.7,color);
   });
 }
 function trim(c,x,y,l,w=1){
   at(c,x,y,[l/95,w],0,()=>{
     const d='M-7-8Q-6-18 5-18L4-23Q12-24 17-19Q29-28 38-18L42-23L45-19Q58-27 67-20Q82-26 89-18L95-21L96-16Q111-13 103 1L107 5Q105 14 97 13Q91 22 78 16L74 21L72 17Q62 23 53 17L47 21L46 16Q35 22 24 16L20 21L18 15Q5 20 1 12Q-11 14-7-8Z';
     p(c,d,lg(c,0,-19,4,22,'#fff9e5','#ebded5','#bb9eae','#715972'),ink,2.2);
     line(c,'M-3 0Q-1-14 10-12M19-11Q26-21 33-14M45-13Q51-19 59-16M71-12Q82-19 91-11','#fffef0',3);
     p(c,'M3 6L7-2L8 8L16 0L14 10L29 11L15 14ZM32 8L39 1L37 11L50 6L43 13ZM57 4L70 10L68 1L77 7L80-1L86 9L99 5Q92 19 73 13L68 16Z','#856c833d');
   });
 }
 // 裏地の赤と真鍮の本は制服のまま。襟と裏地の刺繍、袖口に個人色。
 const wool=[
   ['#49203b','#973048','#da5554','#ffaf74'],['#153c51','#137074','#39adaa','#91eee1'],
   ['#282756','#484686','#7c7abb','#c8d3ff'],['#412545','#763758','#b96678','#f8bf9b'],
   ['#393525','#83732c','#c8af40','#fff3a3'],['#183347','#265782','#5181b1','#abdef4']
 ];
 function sleeve(c,o,lower,L){
   const side=lg(c,-29,0,31,5,'#17182f','#343253','#534c6e','#352b4c','#231b31');
   p(c,lower?`M-29 4C-30-34 28-31 29-1L31 ${L-13}H-30Z`:
     `M-31 1C-29-42 27-43 33-3L30 ${L}Q0 ${L+44}-29 ${L}Z`,side,ink,2.7);
   p(c,lower?`M-25 32L9-2L-11 15L22 5L-13 24L-27 ${L-25}Z M22 21L6 51L20 39Z`:
     `M-30 42L27 35L-7 46L26 51L24 ${L}L-13 ${L-13}L-24 ${L-8}Z`,'#1716338f');
   line(c,`M17 34L18 ${L-23}`,'#b2aed84d',2.8);
 }
 function cuff(c,o){
   const colors=wool[o.color??o.i];
   p(c,'M-34-53Q-15-47 32-54L32-10H-31Z',lg(c,-32,-30,36,-37,...colors),ink,2.5);
   line(c,'M-33-47Q-5-42 31-48',brass,3.3);
   snow(c,4,-35,9);
   trim(c,-29,-8,57,.72);
 }
 function lining(c,o){
   const shift=o.sway*11;
   const d=`M-49 295Q-115 338-121 488Q-149 627 ${-216+shift} 713Q${-139+shift} 746 ${-64+shift} 761L${3+shift} 730L${56+shift} 762Q${158+shift} 749 ${207+shift} 708Q142 617 126 472L72 308Z`;
   p(c,d,lg(c,-176,692,165,680,'#283458','#423659','#8c4461','#783044','#351f39','#672739','#b54449','#313252','#2f2747'),ink,3);
   clip(c,d,()=>{
     at(c,shift,0,1,0,()=>pair(c,()=>{
       p(c,'M88 436Q108 616 63 771L106 673L116 749L135 595L171 749L184 625L168 564L217 738L249 745L123 398Z','#170f2b88');
       line(c,'M46 745L150 724L222 686M49 750L149 731L221 698',brass,3.2);
       line(c,'M118 534Q149 682 206 726','#cbbbe780',3.8);
       snow(c,163,697,15);
     }));
   });
 }
 function cape(c,o){
   U.cape(c,o);
   const col=wool[o.color??o.i];
   const cloth=['hofu','yukiwatari'].includes(o.robe) && U.robes[o.robe];
   at(c,0,o.d.skirt?12:0,1,0,()=>{
     pair(c,()=>{
       p(c,'M5 320L87 286L133 329L170 415Q141 392 78 428L49 434L22 365Z',
         lg(c,33,365,140,330,...(cloth?cloth.slice(0,4):['#171e36','#393859','#554f71','#231e39'])),ink,2.7);
       p(c,'M25 331L110 302L146 373L105 349L112 364L86 351L72 375L78 360L53 355L61 411Z','#160f30ac');
       line(c,'M24 357L53 426Q139 388 163 409',ink,10.5);
       line(c,'M24 357L53 426Q139 388 163 409',U.gold(c,32,359,129,402),6);
       line(c,'M32 361L55 418Q127 385 158 402','#ffe9ad',1.5);
       snow(c,91,381,20);snow(c,125,382,8);snow(c,65,397,7);
       at(c,7,334,1,-.18,()=>trim(c,0,0,117,1.15));
     });
     p(c,'M-80 274Q0 287 75 269L94 297Q72 323 9 338Q-51 329-90 305Z',lg(c,-84,315,85,275,...col,col[1]),ink,2.5);
     p(c,'M-71 298Q13 331 72 275Q42 313 3 315L26 322L59 312L9 335L-69 310Z','#190f334d');
     line(c,'M-75 301Q-30 323 12 319M14 313Q61 300 77 283',col[3],2.6);
     at(c,2,336,1.13,0,()=>U.clasp(c,2,'seifuku'));
   });
 }
 const coat={lining,cape,sleeve,cuff,torso:U.torso};
 function trio(c,id,t,action,h,opt){
   const u=t%6/6,a=wave(u,.02,.26,.76,.98);
   const v={clock:t,t:t%6,level:2,lod:2,action,outfit:opt.indoor?null:coat,raw:true,gear:opt.gear!==false,shadow:false};
   if(!M.actions[id].includes(action)&&U.moods[action]){
     v.action='idle';v.expression={from:'normal',to:action,weight:a};
   }
   if(action==='name')Object.assign(v,{action:'hug',expression:{from:'worry',to:'brave',weight:wave(u,.16,.38,.78,.96)},look:.7*a,
       talk:(wave(u,.30,.36,.4,.45)+wave(u,.48,.5,.62,.66))*(.71+.27*cos(8*PI*t))});
   if(action==='beam')Object.assign(v,{action:'smile',expression:{from:'shy',to:'happy',weight:a}});
   if(action==='reach')Object.assign(v,{action:'carry',tether:a,expression:{from:'worry',to:'smile',weight:a}});
   if(action==='listen')Object.assign(v,{action:'think',expression:{from:'normal',to:'worry',weight:a},look:.9*a});
   if(action==='glide')Object.assign(v,{action:'walk',expression:{from:'normal',to:'happy',weight:a},gear:false,clock:t*.48});
   if(opt.adjustArms)v.adjustArms=opt.adjustArms;
   const model=M.draw(c,id,0,0,h,v);
   // 見開き本は第一章の支え手専用の袖口を通る。同じ肘と手首から毛皮を重ねる。
   if(id==='nils'&&v.outfit&&v.gear&&['hug','read','open','page','close','cast'].includes(v.action)){
     for(const key of ['','2']){
       const w=model.pts['wrist'+key],b=model.pts['elbow'+key];
       at(c,w.x,w.y,h/1000,atan2(b.x-w.x,w.y-b.y),()=>cuff(c,{i:2}));
     }
   }
   return model;
 }
 // 目の光は左右どちらの眼球にも画面左上から落とす。瞼と涙は眼球の外。
 const iris={
   einar:['#251d20','#415f2a','#94b540','#e8f178'],greta:['#401925','#823421','#d6893c','#ffe6a1'],
   maren:['#192142','#2e667a','#66bfd2','#baf6ee'],kagebito:['#28204b','#80629f','#ddae6f','#fff5ab'],
   pupilB:['#231e2f','#757134','#b4ca60','#ffe999']
 };
 function eye(c,id,s,open,n,look,joy,tear=0){
   const dad=id==='einar',kid=id==='pupilB',col=iris[id];
   at(c,kid?33.5:32,0,dad?[1.08,.87]:1,0,()=>{
     const lid=`M-17 3Q-7 ${-27*open-2} 18 ${1-6*joy}`;
     if(open>.08){
       const shell=lid+`Q1 ${26*open+1} -17 3Z`;
       p(c,shell,lg(c,0,-12,0,11,'#86606a','#ffede2','#fffef2'),'#9c5344',1.6);
       clip(c,shell,()=>{
         at(c,-1+look*s,.9,[s,1],0,()=>{
           e(c,0,0,11.7,15.5,lg(c,1,-5,2,16,...col),col[0],2);
           e(c,0,-2,6.2,10,col[0]);e(c,-4,-5,4.2,3.8,'#ffffed');
           e(c,5,6,2.4,2.3,'#fffdd5');e(c,-6,8,1.1,1.5,col[3]);
         });
         line(c,lid,'#26162765',5);
       });
     }
     line(c,lid,'#371527',dad?4.1:3.7);
     p(c,dad?'M12-5Q17 0 23-2L15 3Z':'M10-5Q19-3 24-9Q23-1 17 1L23 0L17 4Z','#371527');
     if(!kid)line(c,'M19 6L24 8M13 12Q10 16 1 15M19 3L25 3','#ad625a9c',1.25);
     if(kid)return; // 前髪の下にある元の眉を活かす
     at(c,-1,-22-2*joy-3*n,1,n*.22+joy*.08,()=>{
       p(c,dad?'M-19-7Q-10-12 6-7L20-6L16-4L21-1Q-1-5-13 2L-19 0Z':'M-17 1Q-8-7 9-4L19 0Q3-4-10 2Z',
         kid?'#514260':dad?'#502531':'#803b34',dad?ink:'#673034',1.2);
     });
     if(tear>0){
       c.save();c.globalAlpha*=tear;
       const fall=20*tear;
       p(c,`M0 8Q10 9 16 4Q12 11 17 ${11+fall}Q14 ${19+fall} 11 ${11+fall}Q14 10 0 8Z`,'#a1e8ffc9','#6a8aa7',1.2);
       e(c,12,8,3,1.9,'#fff');e(c,15,9+fall,1.5,3,'#fff');c.restore();
     }
   });
 }
 function ake(c,t,action,h){
   const a=wave(t%6,.14,1.34,4.66,5.8),awake=action==='awake'||action==='blank',drowsy=action==='sleep';
   const armUp=['ink','fade','blank'].includes(action);
   const blink=wave((t+2.8)%3,1.4,1.51,1.57,1.69);
   const joy=action==='happy'?a:0,ponder=action==='think'?a:0,tired=action==='sleepy'?a:0;
   const alert=action==='wake'?a:awake?1:ponder*.48;
   const talk=action==='talk'?wave(t%2,0,.31,.89,1.54):0;
   const pts=F.actor(c,'pupilB',0,0,h,{acting:{speaking:armUp?.66:talk+.64*ponder+.9*tired,clock:t,float:0,level:2},
     paintFace(){
       if(alert||drowsy||talk||blink||joy||tired){
         pair(c,s=>{
           e(c,33,0,22,16.6,rg(c,32,0,0,23,'#ffcca3','#ffc79a','#ffc79900'));
           e(c,33,4,20.5,10.2,'#ffc99b');
           const z=drowsy?0:(.36+.68*alert)*(1-blink)*(1-joy)*(1-.81*tired);
           eye(c,'pupilB',s,z,alert*.54,-.7-3*ponder,joy);
         });
         if(talk||alert||joy||tired){
           e(c,0,42,17,9,rg(c,0,42,7,17,'#ffd5a8','#ffd3a5','#ffca9500'));
           at(c,0,42,1,0,()=>A.lips(c,{smile:-alert+5*joy,width:.76+.47*joy,talk:talk*(.5+.5*cos(t*19)),gap:alert*.75+.8*joy+.35*tired},11,11));
         }
       }
     }});
   if(armUp){
     // 第一章の肘から手首に沿って袖を巻き、肌に直接書いた三文字を置く。
     const {hand:w,elbow2:b}=pts,angle=atan2(b.y-w.y,b.x-w.x);
     at(c,w.x,w.y,[hypot(b.x-w.x,b.y-w.y)/128,h/1000],angle,()=>{
       p(c,'M-4-19Q12-23 38-23L108-29L109 28Q15 25-3 20Z',lg(c,7,-27,0,29,'#e18b61','#ffcf9f','#ffe2b4','#eb956b'),'#743b32',2.2);
       p(c,'M-9-30Q-18 0-8 31L14 33Q7 7 16-32Z',lg(c,-3,-30,-11,30,'#d5a78a','#fff0d4','#fff6d7','#d8aa85'),'#713827',2);
       p(c,'M92-35Q88-4 90 33L122 32Q114 8 122-31Z',lg(c,0,-35,0,33,'#dab088','#fff7dc','#e6b58b','#be855a'),'#643331',2.3);
       line(c,'M106-31Q101-10 105 28','#a97154',2.4);
       U.stud(c,112,15,5,2);
       c.globalAlpha*=action==='blank'?0:action==='fade'?1-wave(t%6,1.2,3.9,5.68,5.96):1;
       // 人物全体を反転しても文字は鏡文字にしない。
       const m=c.getTransform();
       if(m.a*m.d-m.b*m.c<0){c.translate(106,0);c.scale(-1,1);}
       line(c,'M20-6L38-8M31-13L33 10L28 7M31-6L21 7M44 0L61-2M71-10Q73-6 68 0M72-5L86-7M81-6Q80 7 73 12','#483654',3.6);
     });
   }
 }
 function pin(c){
   // ひとつ目は校長の六本。その隣の手作りの小さな七本だけを足す。
   at(c,85,-22,1,.89,()=>{
     p(c,'M-32 0Q0-17 34 0L31 7Q3-7-32 7Z',lg(c,-30,1,29,2,'#a75527','#f4b85c','#ffe395','#b25134'),seam,2);
     for(let i=-3;i<=3;i++){
       at(c,9.3*i,i*i*.8-7,1,i*.129,()=>{
         const y=-13-i%2*2;
         p(c,`M-3 3V${y+6}L-5 ${y+6}L0 ${y-1}L5 ${y+6}H3V3Z`,'#ffda76',seam,1.6);
         line(c,`M-4 ${y+5}L0 ${y}L4 ${y+5}`,'#ce4e42',2.3);
         e(c,0,-2,1.3,2.5,'#7a372e');
       });
     }
     e(c,0,-2,4,4,'#66b6b0',seam,1.6);e(c,-1,-4,1.5,1.5,'#fff7c1');
   });
 }
 function odile(c,t,action,h,doorReach){
   const mood=['normal','calm','sad','think'].includes(action)?action:null;
   const o=M.sample('odile',{clock:t,t:t%6,action:mood?'idle':action,mood,level:2,gear:true});
   if(doorReach)o.doorReach=doorReach;
   at(c,0,0,h/1000,0,()=>M.rigs.odile(c,o,k=>{if(k==='crown')pin(c);}));
 }
 // 手袋は親指と手首の軸を指先までひと続きにする。左右の腕で一緒に反転。
 function mitten(c,col){
   const d='M-18-5L18-4Q29 18 24 41C20 76-19 77-20 42Q-32 41-31 26C-31 11-22 18-19 22Z';
   p(c,d,lg(c,-30,24,25,33,col[0],col[1],col[2],col[1]),ink,2.3);
   line(c,'M-19 20Q-12 36-21 40',col[0],2);
   line(c,'M-16 45Q-3 64 17 45M-14 21L-9 25L-3 20L4 24L10 19L17 23L21 18',col[3],2.1);
   snow(c,3,37,13);
   p(c,'M-24-11H22L25 11Q9 18-24 13Z',lg(c,-21,1,24,4,...col),ink,2.3);
   for(let i=-18;i<22;i+=6)line(c,`M${i} -8l2 18`,col[0],1.7);
 }
 function arm(c,o,s,shoulder,elbow,wrist,cloth,hand,layer='both'){
   const [x,y]=shoulder,[ex,ey]=elbow,[wx,wy]=wrist;
   const up=atan2(x-ex,ey-y),down=atan2(ex-wx,wy-ey);
   if(layer!=='front')at(c,x,y,1,up,()=>cloth(c,o,false,hypot(x-ex,ey-y)));
   if(layer==='back')return;
   at(c,ex,ey,1,down,()=>cloth(c,o,true,hypot(ex-wx,ey-wy)));
   at(c,wx,wy,1,down,()=>hand(c,o,s));
 }
 function child(c,index,t,action){
   const kind=index%3,girl=kind!==1,id=['pupilA','pupilB','pupilC'][kind];
   const h=F.data[id].eye,phase=index*1.3+t*2.6,tilt=sin(phase);
   const lineUp=action==='link',skate=action==='skate'||lineUp;
   const reach=lineUp?1:action==='skate'?.74:action==='peek'?wave(t%6,.2,1,4.2,5.6):0;
   const o=U.frame(girl?1:0,{still:true,lod:2,gear:{staff:'none',hammer:false,bag:false,book:'none',hat:false}});
   o.color=index;o.sway=tilt;
   if(skate)o.strides=sides.map(s=>{
     const lift=sin(phase)*s,abs=Math.max(0,lift);
     return {s,ax:78+46*abs,ay:850-27*abs,lift:abs*.48,offset:46*abs,pitch:-.19*abs};
   });
   const rise=skate?7*tilt:2*tilt;
   at(c,0,rise,1,0,()=>lining(c,o));U.legs(c,o);
   at(c,0,rise,1,0,()=>{
     U.torso(c,o);
     const peek=action==='peek'?reach:0;
     const arms=layer=>pair(c,s=>{
       arm(c,o,s,[92,334],[134+50*reach-48*peek,463-153*peek],[143+134*reach-219*peek,568-166*reach-(lineUp?rise:0)-153*peek+(h-176)*peek],sleeve,
         ()=>{mitten(c,wool[index]);cuff(c,o);},layer);
     });
     arms('back');
     cape(c,o);
     // 原画の頭部を使い、肩から下は冬服の可動体。本編と同じ髪の輪郭を保つ。
     at(c,0,h,1,tilt*.037,()=>{
       c.translate(0,-h);
       const mask=[
         'M-160 0H160V239H103L91 349Q97 375 48 383L63 371L74 358L70 341L65 288L60 263H44L0 287L-44 263H-59L-68 297L-66 347Q-66 379-46 390Q-95 391-88 350L-103 229H-160Z',
         'M-160 0H160V231H63L27 243L0 252L-27 243L-63 231H-160Z',
         'M-160 0H160V217H106L111 291L101 311L75 334L48 332L20 319L30 295L22 268Q0 281-22 268L-31 288L-17 319L-53 334L-76 335L-104 316L-111 283L-88 263L-109 210H-160Z'
       ][kind];
       clip(c,mask,()=>F.data[id].draw(c,{lod:2,gear:index<3},()=>{}));
       // リヴと同じ青髪の一年生。手袋とおそろいのリボンを、二人で逆の側に結ぶ。
       if(kind===0)at(c,index?82:-82,110,.9,index ? .52 : -.52,()=>{
         const [edge,base,lit,thread]=wool[index];
         pair(c,()=>{
           p(c,'M4 0Q54 -48 52 -22Q63 50 6 9Z',lg(c,4,0,56,8,base,lit,base),edge,4);
           line(c,'M9 3L41 -11L35 -2',thread,3);
         });
         e(c,0,1,14,15,thread,edge,4);
       });
     });
     arms('front');
   });
 }
 // 新規四人。輪郭に沿う髪の二段の照りと、くぼみに落ちる影を分けておく。
 const hair={
   einar:['#311c29','#4f2730','#783929','#ae5731','#d6904a'],
   greta:['#461c2b','#79302a','#b7512b','#e88335','#ffca62'],
   maren:['#1f1b35','#362033','#543043','#7b4552','#c28277'],
   kagebito:['#403765','#766c97','#bdaed0','#eae5fc','#ffffee']
 };
 function lock(c,o,shape,shade,strands,light,glint){
   const h=hair[o.id];
   p(c,shape,rg(c,-25,-79,13,142,h[4],h[3],h[2],h[1]),h[0],2.8);
   clip(c,shape,()=>{
     p(c,shade,h[0]+'82');line(c,strands,h[0]+'98',1.58);
     p(c,light,h[4]+'96');line(c,glint,'#fff3bbba',2.3);
   });
 }
 function curl(c,o,x,y,scale,angle){
   at(c,x,y,scale,angle,()=>{
     const h=hair[o.id];
     const d='M-11-29C22-35 39 3 16 23Q8 31-4 24Q7 23 6 14C-2-2-25 7-21 23C-41 2-13-8-24-21Z';
     p(c,d,lg(c,-18,-25,13,16,h[1],h[3],h[2],h[1]),h[0],2.1);
     p(c,'M-23 2Q-2-13 11 2L6-5Q24 10 10 19Q13 6-6 5Z',h[0]+'8e');
     line(c,'M-10-25Q17-25 22-5M-20 5Q-5-4 3 2',h[1],1.7);
     p(c,'M-18-11Q2-22 15-11L4-11L11-8Q5-10-1-7L-11-9L-23-3Z',h[4]+'bd');
     line(c,'M-13-10L-6-12M-1-12L2-12','#ffe6a8',2.5);
   });
 }
 function hairBack(c,o){
   const h=hair[o.id];
   if(o.dad)return;
   if(o.id==='maren'){
     at(c,46,-98,1,.35,()=>{
       e(c,0,1,49,42,rg(c,-9,-12,0,61,h[4],h[2],h[1]),h[0],2.8);
       line(c,'M-45-3Q-12-39 27-32M-41-14Q4-49 34-20M-24-32Q15-25 29 6',h[1],2.3);
       p(c,'M-28-28Q-7-45 22-33L-3-34L7-31L-15-26Z',h[4]);
     });
   }
   p(c,'M-93-19C-103-145 98-145 94-22Q100 32 87 46L96 54Q80 73 72 66L73 73Q51 80 30 73H-57Q-113 72-93-19Z',lg(c,0,-74,5,67,h[3],h[2],h[0]),h[0],2.6);
   if(o.id==='maren'){
     line(c,'M8-104Q58-123 87-93M28-112Q72-98 82-64','#c79980',3);
     at(c,83,-85,.81,.52,()=>{snow(c,0,0,21,'#efdfba');U.stud(c,0,0,5,2);});
   }
   if(o.mom)pair(c,s=>{
     curl(c,o,81,46,[1.15,1.25],.42);curl(c,o,98,18,[1,1.1],-.3);
     curl(c,o,68,68,[1.1,1.1],.14+.07*s);curl(c,o,50,81,.85,.4);
   });
 }
 function hairFront(c,o){
   if(o.dad){
     lock(c,o,
       'M-76 17L-90 8L-93-19L-109-28L-99-31L-114-45Q-98-43-97-60L-106-72Q-93-67-78-94Q-65-124-29-121Q-12-126-3-140Q2-133-3-122Q15-132 23-130Q17-124 25-120Q61-121 74-91Q84-74 99-83Q99-69 91-65Q107-64 111-75Q108-56 96-50L105-24L95-29L88 7L76 20L68-33Q41-38 28-57Q20-41-6-40L3-54Q-17-39-38-41L-24-50L-62-44Q-66-18-74-9Z',
       'M-101-39Q-74-41-43-85L-63-58L-42-64L-35-47L-32-70Q-26-57-5-79Q-17-61-28-58L-2-64L-12-44L21-69L32-80L29-66L36-59L70-52L89-65L80-53L95-56L107-13L76 18L60-26L-73-35L-87 21Z',
       'M-84-74Q-59-104-21-96Q-35-106-53-100M-35-113Q-3-107-26-89M-81-53Q-65-72-63-84M-51-52Q-15-82-6-103M-16-55Q5-68 13-94M15-104Q50-80 88-90M37-94Q56-75 78-74M32-72Q54-53 76-55M94-57L83-35',
       'M-74-76L-45-99L-54-87L-24-92L-37-84L-24-81L-65-69ZM-4-109Q20-115 66-91L42-96L47-89L11-98ZM-18-71L-8-89L7-95L0-81ZM78-65L96-76L87-65L93-63Z',
       'M-67-77L-61-81M-49-85L-42-87M15-107L24-104M-5-86L-2-89');
     pair(c,()=>{
       p(c,'M72-27L91-46L88-31L97-38L79-6L78 13L73 9Z','#c59a86aa');
       line(c,'M80-19L84-31M78-5L81-11','#fad3ac',1.65);
     });
   }else{
     const sweep=o.mom?
       'M-83 18C-127-46-83-121-30-115Q4-138 39-115Q94-111 100-49Q105-4 74 23L67-18Q36-10 20-58Q13-28-32-30L-20-43Q-46-27-61-29Q-63 5-83 18Z':
       'M-78 18C-110-42-88-97-42-108Q12-130 40-106Q98-96 91-26L78 18L69-28Q48-29 30-65Q20-38-3-35L6-46Q-26-26-58-32L-69-24Z';
     lock(c,o,sweep,
       'M-94 16Q-87-52-45-69Q-70-46-68-32Q-42-65-10-65Q-31-53-32-46Q12-57 17-87L13-57L28-78Q36-55 55-49L51-59L74-44L93-63L75-35L85-14L67 25L-64-14L-75 29Z',
       'M-87-46Q-61-87-3-92M-85-37Q-76-55-56-64M-55-85Q-21-113 23-97M9-113Q33-99 11-76Q-7-53-38-44M12-91Q-8-72-27-69M-20-39Q23-58 23-90M35-95Q79-76 87-31M37-82Q47-46 74-43M48-85Q49-58 71-54',
       'M-84-61Q-50-110 4-102L-11-95L4-97L-18-84L-55-75L-44-84ZM-58-62L-19-76L-43-58ZM38-101Q76-94 86-58L66-73L70-65L56-72Z',
       'M-55-82L-43-87M-36-91L-31-93M-12-93L-7-95M52-85L57-81');
     if(o.mom){
       curl(c,o,-70,-70,[1.15,1.39],.84);curl(c,o,-82,-19,[.81,1.15],-.14);
       curl(c,o,79,-46,.94,-.6);curl(c,o,74,-8,[.76,.95],.25);
       at(c,55,-77,1,-.28,()=>{
         for(let i=0;i<5;i++){e(c,0,-9,5.7,9,'#fff2c7','#965040',1.55);c.rotate(PI*.4);}
         U.stud(c,0,0,6.5,2);
       });
     }else pair(c,()=>{
       const h=hair[o.id];
       p(c,'M74-51Q103-16 82 25Q69 42 79 56Q59 48 72 21Q81-9 65-38Z',lg(c,62,-27,88,22,h[2],h[3],h[1]),h[0],2.3);
       line(c,'M79-29Q88-8 79 11M72 32Q68 43 75 50',h[4],1.5);
     });
   }
 }
 function head(c,o){
   const {dad,mom,worry,joy,speak,tear}=o;
   const edge=dad?'#652c28':'#763537';
   const skin=dad?['#ffd29f','#f8b985','#da7e50','#954838']:['#fff1da','#ffd4b5','#fda580','#b96050'];
   const jaw=dad?'M-79-26Q-80 44-58 60L-24 77Q-14 82 16 80L58 60Q84 36 79-35Q76-100-4-96Q-80-96-79-26Z':
     'M-75-31Q-82 31-52 52Q-14 81 0 80Q13 81 54 50Q78 32 73-30C70-109-69-112-75-31Z';
   hairBack(c,o);
   pair(c,()=>{
     p(c,'M64 3C86-13 96 8 84 25Q77 36 64 29Z',lg(c,82,1,70,26,...skin),edge,2.2);
     line(c,'M73 10Q83 3 82 13Q82 17 76 21',skin[3],1.8);
     if(!dad)U.stud(c,78,31,5.4,2);
   });
   p(c,jaw,rg(c,-11,18,5,99,...skin),edge,2.6);
   clip(c,jaw,()=>{
     p(c,'M-78-9Q-53-29-37-23L-12-28Q1-24 24-46Q37-23 59-15L72 2L97-75L-14-112L-82-63Z','#6c263160');
     pair(c,s=>{
       at(c,45,23,[1,.59],0,()=>e(c,0,0,27,24,rg(c,0,0,0,27,'#e653438c','#e2524300')));
       if(dad||mom)for(const [x,y] of [[28,22],[39,26],[46,22],[52,27]])e(c,x,y,1.38,1.22,'#a73d2b9e');
       if(o.shy){
         c.save();c.globalAlpha*=o.shy;
         e(c,41,24,22,11,rg(c,41,24,2,22,'#e44555a1','#ef7d5c00'));
         line(c,'M30 27L34 21M38 27L42 21M46 27L50 21','#bd4e47',1.5);
         c.restore();
       }
       eye(c,o.id,s,(1-o.blink)*(1-.59*joy)*(o.openness??1),worry,o.look,joy,tear);
     });
     if(dad){
       p(c,'M-81 3Q-73 33-52 40L-57 34Q-28 65 12 62L48 48L51 38L54 43L81 5L76 94L-71 88Z','#7a353461');
       for(let i=0;i<21;i++){
         const x=5*i-50,y=70-Math.abs(x)*.39+sin(i*1.7)*3;
         line(c,`M${x} ${y}l${-x/20} 4`,'#7b3429ae',1.5);
       }
     }
   });
   p(c,'M-5 9L-9 24L-3 28L6 26L8 23L-2 23Z',skin[2]+'c9');
   line(c,'M-7 24L-3 27L3 26',skin[3],1.8);
   line(c,'M-6 19L-5 16','#fff7cb',2.4);
   at(c,0,45,1,0,()=>{
     A.lips(c,{width:o.width??(dad?1.1:1),smile:o.mouth??(6*joy-(tear?0:4*worry)+1),gap:o.gap??(mom?.63*tear:0),talk:speak},16,14);
     line(c,'M-5 10Q0 12 5 10',skin[2],1.6);
   });
   hairFront(c,o);
 }
 const outfits={
   einar:['#162433','#31444b','#53716d','#aab4a0'],
   greta:['#482039','#782640','#b54645','#dd7351'],
   maren:['#141530','#252648','#404776','#6e83af']
 };
 function boots(c,o){
   pair(c,s=>{
     const lift=Math.max(0,s*o.stride);
     at(c,(o.dad?78:59)+34*lift,-59*lift,o.dad?1:[.83,1],0,()=>{
       p(c,o.dad?'M-77 518H67L61 761L46 858H-40L-55 734Z':'M-45 694H51L46 858H-40Z',lg(c,-54,712,67,720,'#242033','#423d51','#534852','#322535'),ink,3);
       p(c,'M-56 708L31 738L-34 732L46 790L-40 812Z','#20162c9c');
       p(c,'M-55 769Q-8 776 58 766L42 930C44 948 95 937 98 976L93 991Q39 1008-44 990L-49 975L-41 936Z',
         lg(c,-48,880,52,879,'#301d2b','#5d3435','#8c5041','#603635','#392030'),ink,3);
       p(c,'M-40 851Q-6 887 32 866L-16 895L37 907L-27 918L-8 931L-38 955Z','#210e2294');
       p(c,'M-57 768Q2 784 59 768L56 814Q23 830-54 814Z',lg(c,-50,800,61,806,'#3a1d2e','#b56f46','#7a413a'),ink,2.9);
       p(c,'M-48 977Q29 992 99 976L99 996Q64 1006 12 1004L-8 998L-10 1004H-46Z','#211826',ink,2.8);
       line(c,'M-46 783Q-2 796 57 781M-37 970Q24 980 88 968','#e8af74',2.1);
       line(c,'M-5 835L-3 873M9 925L31 936M49 949Q76 945 84 957','#efab7d8c',4.6);
       U.stud(c,35,799,8,2);
     });
   });
 }
 function apron(c,o){
   const {dad}=o;
   const d=dad?'M-121 483Q-138 628-113 697L112 692Q128 637 121 482Z':
      'M-85 480Q-109 586-161 809Q-30 876 166 814Q115 658 87 482Z';
   p(c,d,lg(c,-114,590,133,600,...(dad?['#613330','#94503a','#bd7348','#9b5334','#74322c']:['#99635b','#d8a877','#ffe4b3','#ebbf8c','#c58255'])),seam,2.7);
   clip(c,d,()=>pair(c,()=>{
     p(c,dad?'M103 508Q62 578 105 698L66 679L62 575L36 527Z':'M47 504L67 670L52 845L81 836L72 747L83 789L94 838L115 806Z','#74372a42');
     line(c,dad?'M0 681L102 678L110 522':'M-1 832Q85 832 158 803M0 823Q85 820 157 795','#fff0bf',2.7);
     if(!dad)for(let i=0;i<6;i++){
       const x=9+i*24;
       at(c,x,800-x*x*.001,1,-.002*x,()=>{
         p(c,'M0-8L6 0L0 8L-6 0Z','#9e4635');e(c,11,-1,2,2,'#893f30');
       });
     }
   }));
   if(dad){
     p(c,'M-87 568Q18 577 71 561L74 641L57 659L-78 652Z',lg(c,-71,559,3,681,'#db924e','#a05132','#73332b'),seam,2.9);
     line(c,'M-83 579Q3 589 71 572M-23 587L-19 651M38 585L41 651','#f8c678',2.2);
     for(const x of [-75,-20,40,64])U.stud(c,x,584,4,2);
   }
 }
 function body(c,o){
   const col=outfits[o.id],{dad,mom}=o;
   const shape=dad?'M-120 264Q-82 249-10 246L120 264Q126 324 143 361L136 573Q0 587-138 574L-144 361Q-125 320-120 264Z':
     'M-92 265Q0 228 94 266L109 349Q97 422 95 472Q114 612 192 840Q95 892 0 873Q-109 890-192 845Q-127 690-93 475L-108 360Z';
   p(c,shape,lg(c,-148,363,118,421,col[0],col[1],col[2],col[1],col[0]),ink,3);
   clip(c,shape,()=>pair(c,()=>{
     p(c,'M102 314L80 413L48 463L108 452L126 421L85 439L134 388Z M65 487Q96 676 78 881L117 853L103 745L141 858L152 855Z',col[0]+'ae');
     line(c,'M90 363L87 405L57 451M89 549L142 772',col[3]+'99',3.4);
     line(c,'M-3 853Q65 867 189 825M-3 845Q65 859 189 817',mom?'#ffce87':'#93adcc',2.8);
     if(!mom&&!dad){
       for(let i=0;i<5;i++)snow(c,13+34*i,816-i*i*1.6,i%2?10:16,'#b5d7e3');
       line(c,'M6 460L11 854M14 488L18 841','#afb8d6',2.7);
       p(c,'M66 611L105 569L121 587L79 631Z',col[2],ink,2.6);
       line(c,'M74 615L112 576','#d9be85',2.5);
     }
   }));
   if(dad||mom)apron(c,o);
   if(dad){
     pair(c,()=>{
       p(c,'M68 257L99 260Q77 343 106 469L76 469Q47 328 68 257Z',lg(c,64,280,99,427,'#6b3329','#af6440','#884431','#55252d'),seam,2.4);
       line(c,'M93 266Q73 334 100 461M72 268Q57 345 80 462','#ebb168',1.6);
       P.rr(c,60,356,36,23,5,'#763025',brass,4);
       line(c,'M76 356L77 371','#ffeaa5',4.1);
       U.stud(c,80,395,5.2,2);U.stud(c,84,418,5.2,2);
       line(c,'M127 276Q128 319 145 361','#e8bc77',2.9);
     });
   }
   const belt=dad?136:103;
   at(c,0,470,[belt/100,1],0,()=>{
     p(c,'M-102-12Q-9-1 103-12L103 23Q0 34-103 23Z',lg(c,0,-10,0,24,'#472031','#955431','#421e2e'),ink,2.2);
     line(c,'M-97-6Q3 5 97-6M-97 17Q0 27 99 17','#de9955',1.8);
     P.rr(c,-24,-7,48,35,7,'#4f2830',brass,5.5);line(c,'M-25 9H3','#ffdfa0',4.4);
     for(const x of [43,56,69])e(c,x,10,2.5,3,ink,'#d89464',1.2);
   });
   p(c,'M-34 206H33L34 251L0 312L-37 256Z',lg(c,-17,211,6,281,'#994531','#e38c6c','#ffd299'),seam,2.8);
   pair(c,()=>{
     if(dad){
       p(c,'M29 248L75 253L43 350L23 330L-10 416L-9 322Z',lg(c,15,312,65,352,'#29344a','#487473','#3c5b5d'),ink,2.6);
       p(c,'M44 233L94 255L58 304L42 286L-6 330Z',lg(c,39,230,77,291,'#ffdf9f','#d59655','#774235'),seam,2.6);
       line(c,'M48 240L83 259L58 295','#fff4c1',2.2);
     }else{
       const d=mom?'M9 320L50 246Q120 240 146 345L118 371Q54 355 0 338Z':
         'M-6 289L55 239Q145 248 179 427L138 403L75 423L-8 329Z';
       p(c,d,lg(c,46,240,124,385,col[1],col[3],col[2],col[1]),ink,2.7);
       p(c,'M32 317Q41 286 116 293L91 308L46 341L60 319Z',col[0]+'93');
       line(c,mom?'M3 330Q98 356 106 369L139 343':'M3 324L76 415L134 395L171 417','#f7c584',4.8);
       if(!mom){
         at(c,5,300,1,-.22,()=>trim(c,0,0,118,1.35));
         snow(c,100,372,21);snow(c,139,371,9);
       }else{
         p(c,'M38 230Q80 243 85 267Q51 293 6 319L-3 290Z',lg(c,27,243,59,304,'#f2cb96','#fff2c1','#cc885c'),seam,2.3);
         line(c,'M66 255L42 272L37 267L30 282L14 291','#b36947',2.7);
         line(c,'M83 273Q104 289 111 340M75 350Q101 320 123 327','#fce2a4',2.7);
         p(c,'M87 341Q77 328 85 323Q96 329 87 341M96 337Q106 346 114 336Q105 330 96 337M109 329Q107 320 119 311Q124 323 109 329','#ffc575');
         U.stud(c,100,322,6.8,2);
       }
     }
   });
   for(const y of dad?[350,390,430]:[373,407,440])U.stud(c,0,y,7.5,2);
   if(!dad){
     e(c,0,317,21,22,lg(c,-19,302,18,337,'#f7e89b','#bc7531','#fdd676'),seam,2.8);
     e(c,0,316,15,16,rg(c,-4,310,0,21,'#f4ffff',mom?'#78c5ab':'#6292c0','#263351'),ink,2.1);
     snow(c,1,316,12);
   }
 }
 function cloth(c,o,lower,L){
   const palette=o.dad?['#884d3c','#bf7546','#fed18b','#f6d894']:outfits[o.id];
   const w=o.dad?44:36;
   at(c,0,0,[w/40,1],0,()=>{
     p(c,lower?`M-35 2C-35-32 33-27 35 3L39 16L35 19Q41 47 32 ${L}H-31Q-44 28-35 2Z`:
       `M-40 4C-35-44 34-42 42 0L44 52L36 57L42 61Q44 75 33 ${L}Q3 ${L+51}-35 ${L}L-37 121L-42 116L-34 91Z`,lg(c,-36,0,39,5,palette[0],palette[1],palette[2],palette[1]),ink,2.8);
     p(c,`M-32 13L18 30L-20 25L-11 30L-26 ${L-21}Z M32 27L8 41L25 35L20 ${L-25}L30 ${L-12}Z`,palette[0]+'9d');
     line(c,`M9 32L17 ${L-24}`,palette[3]+'6b',4);
     if(lower){
       line(c,'M-26 5L4 13L28 9M-4 26L27 14M-32 53L-27 67',palette[0]+'b8',2.7);
       p(c,'M-17 22L13 7L-19 14L-28 7L-18 5L-5 9L-26-2L21 4Z M3 35L21 29L7 43L21 40L17 62Z',palette[3]+'9c');
     }else{
       p(c,'M31 55L11 58L36 59L19 70L31 66L32 93L41 60ZM-35 110L-8 94L-30 115L21 123L-11 125L-35 117Z',palette[0]+'90');
       line(c,'M20 62L33 59M-18 114L11 119',palette[3],2.4);
     }
   });
 }
 function adultHand(c,o){
   const col=outfits[o.id];
   if(o.dad||o.mom){
     const f=.38+o.reach*.44;
     at(c,0,-2,o.dad?1.43:1.12,0,()=>A.palm(c,[f+.08,f+.06,f,f-.05,.55],!o.dad,.66));
   }else mitten(c,wool[3]);
   p(c,'M-38-42Q0-50 37-42L38 3Q7 12-38 4Z',lg(c,-39,-4,43,0,...col,col[0]),ink,2.8);
   line(c,'M-34-34Q10-39 37-33M-36-5Q0 1 37-5',brass,2.4);
   U.stud(c,17,-18,8,2);
   if(!o.dad&&!o.mom)trim(c,-32,-9,64,.89);
 }
 function adult(c,id,t,action){
   const u=t%6,dad=id==='einar',mom=id==='greta',greet=action==='greet';
   const a=wave(u,.18,1.5,4.4,5.94),run=action==='run'?wave(u,.03,.4,1.3,2.25):0;
   const air=sin(t*PI/1.5),step=sin(u*PI*2.5)*run;
   const offer=action==='hands'?a:0;
   const nod=action==='nod'?wave(u,.6,1.4,1.7,2.8):offer*.82;
   const o={id,dad,mom,stride:step,
     reach:greet||action==='hands'||action==='regret'?a:action==='run'?wave(u,1.74,2.53,4.31,5.8):0,
     joy:action==='cry'||action==='smile'||greet?a:action==='run'?wave(u,1.68,2.53,4.32,5.8):dad?0:.19,
     worry:action==='worry'||action==='cry'?a:dad?.3:0,tear:action==='cry'?wave(u,1.5,3.8,4.4,5.8):0,
     blink:wave(t%3,1.28,1.39,1.44,1.56),look:1.7*sin(u*PI/3)+3*offer,
     speak:action==='talk'?wave(u%2,.1,.49,1.35,1.9)*(.48+.43*cos(24*t)):0};
   // 同じ涙でも、笑いながら泣くグレタと、息をつくマーレンを分ける。
   if(action==='normal')Object.assign(o,{joy:.04,look:.25*air,speak:wave(u,.42,.86,3.4,4.16)*(.25+.18*sin(19*t))});
   if(action==='cry'&&!mom){
     const release=wave(u,1,2.8,4.5,5.94);
     Object.assign(o,{joy:.72*release,worry:.73*a,look:0,tear:.89*wave(u,1.2,3.2,4.3,5.84),
       mouth:5*release-2*a,width:.79,gap:.61*wave(u,.6,1.03,1.58,1.98),blink:Math.max(o.blink,wave(u,1.72,1.92,2.3,2.72))});
   }
   if(action==='wow')Object.assign(o,{joy:0,openness:1+.26*a,worry:.45*a,width:1-.53*a,mouth:0,gap:.87*a});
   if(action==='shy')Object.assign(o,{joy:.29*a,shy:a,look:-4*a,worry:.42*a,mouth:2.9*a,width:1-.32*a});
   if(action==='blank')Object.assign(o,{worry:0,joy:0,look:0,width:1-.43*a,mouth:0,openness:1+.13*a});
   if(action==='calm')Object.assign(o,{worry:.36*a,openness:1-.44*a,look:.41*air,mouth:1});
   if(action==='happy'||action==='laugh'){
     const laugh=action==='laugh';
     Object.assign(o,{joy:(laugh?1:.58)*a,openness:1-(laugh?1:.04)*a,width:1+.21*a,gap:a*(laugh?1.24+.21*air:.87)});
   }
   boots(c,o);
   at(c,0,air*3-10*Math.abs(step)+8*nod,1,.027*run,()=>{
     const arms=layer=>pair(c,s=>{
       const reach=o.reach*((action==='hands'||action==='regret')&&s===-1?.12:1),z=step*s;
       const x=dad?122:96,y=dad?299:293,ex=x+44+z*35+13*reach,ey=y+146-13*reach;
       const wx=x+49+z*61+(greet||action==='run'?78:offer?129:-143)*reach+6*s;
       const wy=y+294-56*Math.abs(z)-(greet||action==='run'?88:offer?135:183)*reach;
       arm(c,o,s,[x,y],[ex,ey],[wx,wy],cloth,adultHand,layer);
     });
     arms('back');body(c,o);arms('front');
     // 抱きとめる両手より顔を手前に描く。
     const shift=nod*17+10*o.worry+(action==='laugh'?5*a*sin(t*13):action==='shy'?8*a:0);
     const angle=.07*nod-.06*o.joy+.012*air+(action==='shy'?.081*a:action==='wow'?-.1*a:0);
     at(c,3*o.look,155+shift,dad?1.11:1,angle,()=>head(c,o));
   });
 }
 // 影は一枚の輪郭。灯りが消える時も内部を透かさず、顔が見えるのは一呼吸。
 function shadow(c,t,action,opt){
   const speaking=['calm','smile','worry','sad'].includes(action);
   const u=t%6,lamp=action==='lamp'||action==='breath'||(speaking&&opt.lamp!==false);
   const show=action==='breath'?wave(u,1.93,2.36,3.12,3.86):0;
   // 表情指定は手の高さと頭の傾きへ置き換え、光が走る一瞬以外は顔を隠す。
   const a=wave(u,.35,1.35,4.1,5.75),air=sin(u*PI*2/3),d=8*air;
   const fold=({listen:1,calm:.24,smile:-.39,worry:.66,sad:1.28}[action]||0)*a;
   if(speaking){
     const lean=({calm:.01,smile:.034,worry:-.047,sad:-.064})[action]*a;
     c.translate(0,980);c.transform(1,0,lean,1-Math.max(0,fold)*.029,0,0);c.translate(0,-980);
   }
   const col=lg(c,-75,54,171,949,'#151126','#111026','#191832','#302448','#171528');
   const gold=lg(c,12,19,46,1000,'#fffad0','#ce803d','#ffda6a','#fff8c2','#e39145','#ffdc70');
   // 後頭部で輪郭を閉じ、風になびく毛先から頭頂まで切れ目なくつなぐ。
   const outline=`M-96 123C-104 77-95 38-36 27Q-17 3 12 3Q-1 12 3 20Q107 24 94 132Q90 160 114 194Q97 191 94 182Q91 215 132 245L111 240Q149 267 131 307L169 438Q194 515 219 ${587+d}L171 ${615+d}Q170 635 155 635L150 629L144 638L123 612Q137 758 ${215+d} 856Q240 904 287 894Q272 926 199 948L210 966L132 978L60 967L47 983Q5 1014-65 995Q-103 986-126 964Q-172 983-238 942L-212 947Q-274 933-291 906Q-197 924-158 730L-115 569L-136 571Q-176 565-221 ${507+fold*57}L-250 ${478+fold*62}L-233 ${464+fold*62}Q-258 ${449+fold*63}-277 ${429+fold*63}Q-284 ${418+fold*63}-275 ${417+fold*63}L-257 ${428+fold*63}L-284 ${399+fold*63}Q-286 ${392+fold*63}-277 ${393+fold*63}L-258 ${408+fold*63}L-270 ${389+fold*63}Q-269 ${381+fold*63}-262 ${386+fold*63}L-231 ${415+fold*63}L-232 ${401+fold*63}Q-228 ${390+fold*63}-222 ${401+fold*63}L-209 ${434+fold*63}L-193 ${417+fold*58}L-153 ${446+fold*26}L-120 349Q-181 374-213 355Q-174 350-165 288Q-221 341-268 ${303+d}Q-221 319-179 245C-143 196-85 191-96 123Z`;
   at(c,0,d*.51,1,0,()=>{
     if(lamp)line(c,outline,'#efa02a77',10);
     p(c,outline,col,lamp?gold:'#0c0d21',lamp?4.8:2.8);
     p(c,'M-81 234Q-79 349-168 357Q-113 333-103 197ZM103 329L149 561L119 540L111 461L92 501L104 392ZM-92 557Q-107 821-182 901L-164 905L-213 938Q-86 890-48 686L-56 759L-10 543ZM37 526L93 934L103 873L164 946Q97 779 78 529ZM-103 307L-76 373L-160 511L-88 505L-20 382Z','#05071b87');
     line(c,'M-57 292L0 350L61 292M16 372Q60 506 61 519M-14 372Q-60 506-61 519M-102 721Q-123 886-188 924M125 805Q150 897 192 923','#7760953f',3);
     if(show){
       c.save();c.globalAlpha*=show;
       at(c,0,160,1,-.06+.022*air,()=>head(c,{id:'kagebito',mom:false,dad:false,worry:.05,joy:.6,
         blink:wave(u,2.89,3,3.04,3.14),look:0,tear:0,speak:0}));
       p(c,'M-69 220Q-88 353-204 350Q-82 320-87 213ZM92 161Q74 243 118 275L104 245Q140 287 124 323Q117 298 86 280L95 297Q58 243 73 202Z',
         lg(c,0,198,0,344,'#b6a7d4','#655d95','#34274b00'));
       c.restore();
     }
   });
 }
 const labels={...M.labels,listen:'返事を待つ',glide:'氷上の一歩',name:'名のり',beam:'こぼれる笑顔',reach:'手を伸ばす',awake:'起きた目',wake:'目を覚ます',sleep:'眠る',ink:'腕の字',fade:'薄れる字',blank:'きょとん',
   normal:'平常',calm:'静かに',happy:'うれしい',shy:'照れる',sad:'悲しむ',pout:'ふくれる',sleepy:'眠そう',brave:'決意',
   link:'手をつなぐ',peek:'顔を隠す',skate:'スケート',lamp:'灯りの前',breath:'ひと呼吸',hands:'手を見る',nod:'うなずく',
   greet:'迎える',cry:'笑って泣く',recount:'数え直す',speech:'挨拶',survey:'見渡す'};
 const list=[];
 // 6秒×毎秒8点の描画範囲。武器の振り抜きや浮遊に左右対称の余裕を足す。
 const frames={fin:[272,336],lotta:[248,332],nils:[170,344],kagebito:[196,280],
   einar:[266,322],greta:[180,294],maren:[180,298],pupilB:[112,278],odile:[204,309],hidekids:[990,265]};
 // 第一章の表情名を A-1 の会話行からそのまま引けるようにする。
 const dialogue={fin:'blank brave calm happy smile',lotta:'blank brave calm happy pout sad worry',
   nils:'brave calm shy sleepy worry',kagebito:'calm smile sad worry',einar:'calm shy blank',
   greta:'normal happy laugh worry',maren:'normal cry wow',pupilB:'sleepy happy think',odile:'normal calm sad think'};
 function add(id,name,w,h,actions,note,extraLabels={}){
   const ids=(actions+(dialogue[id]?' '+dialogue[id]:'')).split(' ');
   const [fw,fh]=frames[id]||[184,265];
   list.push({id,name,w,h,frame:{w:fw,h:fh,bottom:9},note,actions:ids,labels:Object.fromEntries(ids.map(key=>[key,extraLabels[key]||labels[key]||key]))});
 }
 const crew=['fin','lotta','nils'];
 for(const [i,id] of crew.entries()){
   const fresh=['listen glide','glide','name beam reach glide'][i];
   add(id,['フィン','ロッタ','ニルス'][i]+'の冬外套',[201,185,166][i],Math.round(F.data[id].scale*265),
     ['idle',fresh,...M.actions[id].filter(a=>a!=='idle')].join(' '),[
       '茜の襟と雪の刺繍。杖と鞄は制服の支点を使います。','青緑の襟。槌を肩から下ろす間も手元を隠しません。',
       '薄紫の襟。名のりでは月の本を抱き、ためらいからまっすぐな目へ。'][i]);
 }
 add('kagebito','影のひと',160,268,'idle listen lamp breath','灯りの前だけ輪郭に金の線。顔は一呼吸だけ現れます。');
 add('einar','エイナル',219,309,'idle hands regret worry nod talk smile','船大工の革前掛け。緑の目と、大きく節のある手。',{regret:'手を胸に',hands:'手を差し出す'});
 add('greta','グレタ',179,283,'idle cry greet talk smile','家族に似た銅色のくせ毛。笑ったあとに涙が一筋。');
 add('maren','マーレン',177,288,'idle run greet worry talk smile','そりの紺の外套と手編みの手袋。駆け寄って立ち止まり、両手を開きます。',{run:'駆け寄って止まる',cry:'安堵の涙'});
 add('pupilB','オーケ',107,268,'idle sleep wake awake talk ink fade blank','普段の伏し目と起きた目。腕の手書きの字は同じ位置で変化します。',{blank:'消えたあと'});
 add('odile','オーディル校長',159,297,'idle survey talk recount smile speech','もとの六本の横に小さな七本。耳元より少し上です。');
 add('hidekids','かくれんぼ組',972,252,'idle peek skate link','六人で一組。手をつなぐ時は、隣の手袋が重なる間隔に並びます。');
 for(let i=0;i<6;i++)add('hide'+(i+1),'かくれんぼ組 '+(i+1),180,252,'idle peek skate link','三種の生徒に六色の襟と手袋。湖では隣の子と手をつなぎます。');
 function draw(c,id,t=0,action='idle',options={}){
   const asset=list.find(a=>a.id===id);
   if(!asset)throw Error('人物原画のIDを確認してください '+id);
   c.save();c.lineCap=c.lineJoin='round';
   try{
     const h=asset.h;
     if(crew.includes(id))return trio(c,id,t,action,h,options);
     if(id==='odile')return odile(c,t,action,h,options.doorReach);
     if(id==='pupilB')return ake(c,t,action,h);
     if(id==='hidekids'){
       const dx=action==='link'?159.5:action==='idle'?114:153;
       for(let i=0;i<6;i++)at(c,(i-2.5)*dx,0,1,0,()=>draw(c,'hide'+(i+1),t,action));
       return;
     }
     c.scale(h/1000,h/1000);c.translate(0,-1004);
     if(id.startsWith('hide'))child(c,Number(id.slice(4))-1,t,action);
     else if(id==='kagebito')shadow(c,t,action,options);
     else adult(c,id,t,action);
   }finally{c.restore();}
 }
 return {list,draw,coat};
})(HV.pen,Uniform,Motion,Folio,FamilyAct);
