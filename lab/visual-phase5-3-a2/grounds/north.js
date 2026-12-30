/* 湖畔、船大工の家、寮の窓。空と木立を同じ季節の色で結ぶ。 */
((N,P)=>{
  'use strict';
  const {at,e,poly,mix,glow,lg,rg,line,star,rr} = P;
  const {sin,cos,abs,PI}=Math;
  const {ink,gilt,white,tau}=N;
  N.north=(c,id,state)=>{
    const {rand,fill,vert,horiz,gem,path,clip,arch,mirror,molding,rosette,beam,pillar,sconce,field,sky,pine,finish}=N.brush(c,8154);
    const sun=state==='evening'||state==='first', autumn=state==='autumn',bare=state==='bare';
    function mountains(y,level){
      let x=-250;
      const snow=level?'#f6f4f5':'#fff2da';
      while(x<1750){
        const w=100+rand()*170,h=(.46+rand()*.51)*w*.9;
        const a=x+w,top=y-h;
        const ridge=[[x-85,y]];
        for(let i=-23;i<=23;i++){
          const u=i/23;
          ridge.push([a+u*w,top+abs(u)*h+rand()*10+sin(i*.69)*4]);
        }
        ridge.push([a+w,y+60],[x-80,y+52]);
        poly(c,ridge,vert(top,h,snow,level?'#779ad0':'#ebc7ca',level?'#b7dafa':'#e8d6dd'));
        for(let j=0;j<8;j++){
          const l=a+w*(j*.09-.71),v=top+abs(l-a)*h/w;
          poly(c,[[l,v],[l+rand()*24,v+12],[l+rand()*14,v+36],[l+23,y+13],[l-w*.21,y+20],[l-8,v+24]],
            level?'#465aa653':'#b594ae66');
        }
        poly(c,[[a,top],[a+w*.92,y],[a+w*.38,y-30],[a+w*.5,y-14],[a+8,top+h*.45],[a+7,top+29]],snow+'cc');
        for(let j=0;j<13;j++){
          const dx=rand()*.69,b=a+dx*w,v=top+dx*h;
          line(c,[[b,v+11],[b-3,v+20],[b+rand()*19,v+33]],'#a080ad73',1+rand()*5);
        }
        x+=w*1.58;
      }
    }
    function frost(x,y,r,z){
      at(c,x,y,r/31,z,()=>{
        for(let i=0;i<6;i++)at(c,0,0,1,tau*i/6,()=>{
          path('M0 0V31 M-6 19L0 24L6 19 M-4 12L0 16L4 12',null,'#fafbffb3',1.6);
          e(c,0,31,1.8,1.8,'#ffffff99');
        });
      });
    }
    function lake() {
      sky(false,false);
      glow(c,904,157,243,'#fff4b6',.55);
      mountains(274,0);mountains(335,1);
      for(let j=0;j<3;j++){
        const color=['#b1a6c5','#859bcc','#4f6394'][j];
        for(let i=0;i<250;i++){
          const x=i*6.55,y=252+j*44+15*sin(x*.012+j)-15*cos(x*.006)+rand()*18;
          poly(c,[[x-15,390],[x-9,y+27],[x,y],[x+14,385]],color);
        }
      }
      for(let i=0;i<140;i++)pine(rand()*1600,387,.14+rand()*.39,.69);
      mirror(()=>{
        path('M-15 96Q190 243 267 235Q381 228 598 384H0Z',vert(139,245,'#405980','#294663'));
        for(let j=0;j<41;j++){
          const x=rand()*558;pine(x,264+.212*x+rand()*28,.23+rand()*(1-x/555)*1.19,.43);
        }
        path('M-10 273Q126 261 318 345Q420 373 570 366L714 388H-15Z',vert(307,112,'#fff8ec','#d6f1ff','#9bbddf'));
      });
      fill(0,366,1600,550,vert(366,543,'#dbeefd','#74b0d4','#547db0','#375184','#163159'));
      // 針葉樹と雲の映り込みを氷の下へ沈める。上の原画だけを切り返す。
      c.save();c.globalAlpha=.39;c.translate(0,732);c.scale(1,-1);
      const q=c.getTransform().a;
      c.drawImage(c.canvas,0,0,1600*q,365*q,0,0,1600,365);c.restore();
      if(state==='reflection'){
        at(c,938,382,[.74,-.74],0,()=>{
          c.globalAlpha=.48;
          fill(-46,-173,92,173,horiz(-46,91,'#32336e','#7e9fcc','#142759'));
          poly(c,[[-65,-167],[0,-345],[65,-167]],'#283672');
          for(let j=0;j<5;j++)beam(-48,-171+34*j,96,6);
          for(let i=-1;i<=1;i++)path(arch(i*25,-154,8,27),'#ffffdf');
          glow(c,0,-141,86,'#ffce74',.45);
        });
      }
      for(let i=0;i<1320;i++){
        const x=rand()*1600,y=365+rand()**2*535;
        fill(x,y,1+rand()*120,rand()*1.8,i%3?'#c9faff30':'#18396929');
        if(abs(x-894)<50+.17*(y-360))fill(x,y,rand()*60,rand()*3.4,'#fff4d490');
      }
      for(let i=0;i<27;i++){
        const x=rand()*1720,y=487+rand()*420;
        const crack=[[x,y],[x+42,y-30],[x+72,y-21],[x+136,y-51],[x+141,y-74],[x+222,y-86]];
        line(c,crack,'#11277b2d',3);line(c,crack,'#daffff80',1);
        line(c,[[x+72,y-21],[x+145,y-16],[x+174,y-25]],'#dbffff66',1.1);
      }
      for(let i=0;i<15;i++)e(c,rand()*1600,440+rand()*409,91+rand()*154,22+rand()*53,null,'#e4ffff42',1.3,rand()*.35-.18);
      mirror(()=>{
        for(let i=0;i<12;i++)pine(rand()*231,385+rand()*35,.63+rand()*.97,.27);
        pine(28,424,3.62,.16);pine(115,429,2.13,.36);
        path('M-10 396Q75 369 256 418Q316 429 454 418Q384 436 243 438Q145 454-18 492Z',vert(389,105,'#fffce8','#bbd4fa','#4b76a4'));
        path('M-10 581C66 607 50 697 228 707Q342 709 662 930H-10Z',vert(689,231,'#f1fdff','#95bdea','#54729e'));
        for(let i=0;i<49;i++){
          const x=rand()*326,y=708+.36*x+rand()*108;
          line(c,[[x,y],[x+6,y-63],[x+2,y-85]],'#723d4d',2.3);
          e(c,x+5,y-66,4,12,'#bc7954',ink,.9,.12);
          e(c,x+6,y-74,4,7,'#eefaff');
        }
      });
      for(let i=0;i<98;i++)star(c,rand()*1600,352+rand()*420,rand()**3*7,'#fffef8');
      glow(c,882,354,369,'#ffdda6',.3);
    }
    function outside(){
      sky(false,sun);
      if(!autumn)mountains(345,bare?1:0);
      for(let i=0;i<4;i++){
        const y=252+57*i;
        path(`M0 ${y} Q379 ${y-78} 810 ${y-5}T1650 ${y}V760H-10Z`,
          vert(y-47,126,...(autumn?['#f9d680','#c37547']:bare?['#c59272','#80504c']:['#f9f3df','#a2b8e0'])));
        for(let k=0;k<18;k++)line(c,[[k*108,y+60],[k*118-93,y+103]],'#74618e33',4);
      }
      const town=N.brush(c,144).rand;
      for(let i=0;i<28;i++){
        const x=town()*1600,y=374+town()*67,w=17+town()*32;
        fill(x-w,y,w*2,53,vert(y,52,'#593653','#e8a364'));
        poly(c,[[x-w-8,y+10],[x,y-42],[x+w+8,y+10]],'#77394c',ink,2);
        path(`M${x-w-7} ${y+7}l${w+7} -51 ${w+7} 51`,null,autumn?'#f0a84f':'#fff6dc',7);
        for(let j=-1;j<=1;j++){fill(x+j*13-4,y+22,8,14,white);glow(c,x+j*13,y+30,20,'#ff981a',sun?.64:.19);}
      }
      if(!autumn&&!bare) for(let i=0;i<45;i++)pine(rand()*1600,544,.4+rand()*.94,.6);
      for(let i=0;i<13;i++)e(c,rand()*1600,415+rand()*104,132,22,'#edf3ff2d');
    }
    function tree(x,y){
      const branch=N.brush(c,x).rand;
      function limb(h,d){
        const dx=branch()*44-22;
        line(c,[[0,0],[dx,-h*.56],[dx*.6,-h]],'#4a2c42',1.6+d*d*.94);
        line(c,[[1,0],[dx+2,-h*.56],[dx*.6+1,-h]],'#d990645e',1+d);
        if(d>0){
          for(const s of [-1,1])at(c,dx*.62,-h,1,s*(.25+branch()*.66),()=>limb(h*(.59+.21*branch()),d-1));
        }else if(autumn)for(let i=0;i<34;i++)e(c,rand()*96-48,-h+rand()*67-38,3+rand()*9,2+rand()*6,['#d46b2b','#ffc552','#d83a32','#ff9534','#ffdf76'][i%5],null,0,rand()*4);
      }
      at(c,x,y,1,.26,()=>limb(189,5));
    }
    function dorm() {
      outside();
      if(autumn){
        for(let j=0;j<345;j++)e(c,231+rand()*1164,470+190*rand(),4+rand()*10,1+rand()*3,
          ['#fa952e','#c03222','#ffcd5c','#6f3326'][j%4],null,0,rand()*.62);
      }
      tree(485,633);tree(1205,591);
      fill(0,100,1600,501,vert(100,501,'#fdedeb00',bare?'#ebf1fca1':'#efacac11'));
      for(let i=0;i<142;i++)if(!autumn)frost(rand()*1600,482+rand()*137,5+rand()*39,rand()*2);
      if(sun)frost(865,279,19,.2);
      fill(0,618,1600,282,vert(618,282,'#291534','#814739','#351c32'));
      for(let x=0;x<1600;x+=120){
        pillar(x,630,24,296,true);
        path(arch(x+60,699,48,239),horiz(x,120,'#4b1c32','#99563b','#481d31'),gilt,2);
        star(c,x+60,757,14,gilt);
      }
      mirror(()=>{
        path('M-10-10H795Q346-21 276 254V606H-10Z','#542435');
        molding('M274 634V263Q285 43 733-12',96,true);
        for(const x of [370,590,797]){pillar(x,-93,24,741,true);}
        for(let j=0;j<3;j++)path(`M${272+182*j} 248Q${272+182*j} 106 ${370+182*j} 75Q${460+182*j} 103 ${460+182*j} 226`,null,'#442439',10);
        for(const j of [0,1])beam(258,236+j*191,554,17);
        path('M0 0H366Q390 184 164 397L289 915H-10Z',horiz(0,360,'#182546','#514765','#692f49','#29203d'),ink,4);
        for(let i=0;i<11;i++)path(`M${28*i} -10Q${37*i} 193 ${31+i*12} 387L${12*i+40} 874`,null,i%2?'#fbd78732':'#230d2f68',13);
        for(let i=0;i<3;i++)path(`M0 ${421+i*7}L183 ${380+i*7}`,null,gilt,4);
      });
      beam(186,596,1228,64);rosette(800,98,94,7);
      glow(c,662,218,326,sun?'#ff9856':'#ffe7ad',bare?.17:.49);
    }
    function home(){
      // 造船所の竜骨と同じ曲げ材で屋根を支える。炉と家財は置かない。
      fill(0,0,1600,500,vert(0,490,'#402338','#bd6035','#794030'));
      for(let i=0;i<15;i++){
        const y=i*33;
        fill(0,y,1600,33,vert(y,33,'#e89352','#b95c31','#88402b','#512130'));
        for(let j=0;j<58;j++)fill(rand()*1600,y+rand()*30,rand()*178,2,j%2?'#63203248':'#f4b0584a');
      }
      c.save();c.translate(338,0);c.scale(.68,1);
      const win=arch(683,44,226,337);
      clip(win,()=>{
        outside();fill(400,0,549,410,vert(0,412,'#48216038','#f0e0ed35'));
        for(let i=0;i<24;i++)pine(394+rand()*626,380,.22+rand()*.72,.44);
        for(let i=0;i<69;i++)frost(rand()*493+420,341+rand()*45,rand()*19,.6);
      });
      molding(win,45,true);
      clip(win,()=>{
        for(let x=500;x<900;x+=93){fill(x,45,8,333,'#442238');fill(x+1,45,2,333,gilt);}
        for(let j=0;j<10;j++)for(const s of [-1,1])line(c,[[490,80+j*51],[871,80+j*51+s*381]],'#5b394b42',2);
      });
      beam(460,231,446,11);beam(456,315,455,11);beam(422,368,515,26);
      c.restore();
      // 柱時計を掛ける羽目板。窓と時計の中心を分ける。
      for(const x of [564,636]){
        fill(x,60,70,404,horiz(x,70,'#621f26','#8d4528','#774338','#592633'));
        fill(x+3,62,2,402,'#ffc382');
        for(let j=0;j<15;j++)fill(x+rand()*68,rand()*315+77,1,72,'#50121f73');
      }
      // 炉を置く面の石積み
      for(let j=0;j<13;j++)for(let i=0;i<5;i++){
        const x=983+i*82+(j%2)*12,y=j*37;
        rr(c,x,y,80,35,6,vert(y,36,'#d59671','#905049','#623139'),ink,1);
        for(let n=0;n<3;n++)fill(x+rand()*60,y+rand()*30,rand()*16,1.5,'#fbcb9044');
      }
      field(461,true);
      for(let y=486;y<900;y+=32)beam(0,y,1600,3);
      for(const x of [74,359,966,1416,1555])pillar(x,-110,68,587,true);
      mirror(()=>{
        for(let j=0;j<3;j++)molding(`M${j*65-88} 311Q${81+j*120} 27 ${391+j*147} -69`,59,true);
        sconce(254,165,.96);
      });
      beam(0,26,1600,43);
      for(let i=0;i<19;i++){
        const x=46+i*85;
        const y=89+21*sin(i*.7);
        line(c,[[x-37,62],[x,y],[x+47,69]],'#6b3131',3);
        for(let j=0;j<18;j++)e(c,x+rand()*65-32,y+rand()*18-15,11,3.5,j%2?'#40594a':'#52734a',null,0,rand()*3);
        for(let j=0;j<5;j++)e(c,x+rand()*33-17,y+rand()*11-6,3,3,'#d4402c',ink,.7);
      }
      rosette(803,74,53,6,'#3ebca6');
      at(c,760,625,[1,.26],0,()=>{
        for(let i=0;i<22;i++)e(c,0,0,559-i*7,534-i*7,i%4===1?'#ffd084':i%6===3?'#2b6868':'#9f3c37',ink,.78);
        e(c,0,0,392,378,'#984442');
        for(let i=0;i<42;i++)at(c,0,0,1,i*tau/42,()=>{
          star(c,0,345,25,gilt);
          path('M0 50Q-39 210 0 295Q39 210 0 50',i%2?'#623141':'#294451','#eaa971',3);
          path('M0 160L10 216L0 251L-10 216Z','#f6c678');
        });
        rosette(0,0,136,7);
      });
      if(sun)fill(0,0,1600,900,'#62173745');
      else for(let j=0;j<7;j++)poly(c,[[663+j*40,315],[686+j*40,315],[976+j*74,745],[890+j*74,742]],vert(305,558,'#ffefac47','#ffdf8133','#fff6dd00'));
      glow(c,1190,438,418,'#ff7926',sun?.62:.25);glow(c,694,250,350,'#ffb446',sun?.31:.5);
    }
    if(id==='lake')lake();else if(id==='home')home();else dorm();
    finish(id!=='lake');
  };
})(NorthPaint,HV.pen);
