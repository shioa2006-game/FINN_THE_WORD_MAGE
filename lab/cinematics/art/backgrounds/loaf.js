/* 三連画の中央。打ち粉をした板の上、底を動かさずに生地が張って切れ目が開く。 */
(() => {
  'use strict';
  const P=HV.pen,{p,e,at,lg,rg,mix,rr,glow}=P,{sin,cos,PI}=Math,R=HV.hash;
  const ink='#411e2d';
  function grain(c,x,y,scale,angle){
    at(c,x,y,scale,angle,()=>{
      p(c,'M-1 118Q10 60 0 0',null,'#572126',5);
      p(c,'M-1 118Q10 60 0 0',null,'#ffce63',2.6);
      for(let i=0;i<6;i++)for(const s of [-1,1]){
        at(c,1,i*8-10,[s,1],0,()=>{
          p(c,'M0 5Q-3-5 12-13Q15 1 0 5','#efa442','#753429',1.5);
          p(c,'M1 1Q5-6 11-11L6-3Z','#ffe484');
          p(c,'M10-11L14-30',null,'#ffc462',1);
        });
      }
    });
  }

  function oven(c){
    P.bricks(c,-2,-1,505,920,108,51,'#9c4238',17,'#4b2432','#f69560','#462037');
    c.fillStyle=lg(c,0,15,0,235,'#1a1933d9','#4f15352b','#ffa06e3b');c.fillRect(0,0,500,520);
    // 窯の迫石と奥の熾火。光の筋はそれぞれ内側へ向ける。
    const mouth='M-8 500L-8 410A258 258 0 0 1 508 410L508 500Z';
    p(c,mouth,rg(c,242,489,20,352,'#ffc13c','#ee4826','#622031','#21172a'),ink,9);
    c.save(); c.clip(P.path(mouth));
    for(let i=0;i<6;i++)e(c,250,460,263-i*34,310-i*39,null,'#240c2e3d',5);
    for(let k=0;k<5;k++)for(let i=0;i<12;i++){
      const a=(i+.5*(k%2))*PI/11;
      const stone=n=>[250+(263-34*n)*cos(a),460-(310-39*n)*sin(a)];
      P.line(c,[stone(k),stone(k+1)],'#29102a52',3);
    }
    for(let i=0;i<350;i++){
      const x=R(i*9)*500,y=R(i+11)*280+160;
      e(c,x,y,R(i)*5+1,1,i%2?'#f9985c17':'#47102c38');
    }
    p(c,'M0 412Q250 391 500 412V465H0Z',lg(c,0,410,0,465,'#ffb538','#9b2133','#54182a'));
    for(let i=0;i<84;i++){
      const x=R(i*8)*540-20,y=419+R(i*7)*56;
      at(c,x,y,.5+R(i)*.8,R(i)*.8-.4,()=>{
        p(c,'M-19 4L-17-9L-5-14L12-9L21-1L17 9L-11 10Z',lg(c,1,-11,0,6,'#ffa124','#a82722','#3d1725'),'#ff7924',1.7);
        p(c,'M-17-7L-6-13L9-9L-6-9L-3-1L-9-8Z','#ffd45d');
      });
    }
    c.restore();
    for(let i=-5;i<=5;i++)at(c,250,410,1,i*.232,()=>{
      const b=i===0;
      at(c,0,-255,b?1.15:1,0,()=>{
        p(c,'M-28 1L-37-80L-31-84L27-83L37-77L30 0Q0-4-28 1Z',
          lg(c,0,-80,0,4,'#ef9457',mix('#ac4835','#89313d',R(i+7)),'#702239','#ffc373'),ink,3);
        p(c,'M-23-5L-34-77L-29-80L29-79L-29-73Z','#ffc1819c');
        p(c,'M-27-1Q-6-10 28-2L26 0Z','#ffdc83');
        for(let j=1;j<21;j++)e(c,R(j+i)*52-26,R(j*8)*67-74,R(j)*2+1,1,j%3?'#fde39a33':'#4a192742');
        if(b){
          c.save(); c.clip(new Path2D('M-20-77H20V-7H-20Z'));
          grain(c,0,-44,.63,0); c.restore();
        }
      });
    });
    // 窯床、板とその持ち手。縁に白い粉と焦げ跡を重ねる。
    c.fillStyle=lg(c,0,462,0,663,'#d86a2e','#73353c','#391c2b');c.fillRect(0,462,500,201);
    for(let x=-420;x<=420;x+=105)P.line(c,[[250+x*.64,463],[250+x,660]],ink,3);
    rr(c,-8,595,516,67,6,lg(c,0,597,0,665,'#ffb467','#9a4c43','#481f32'),ink,4);
    p(c,'M-10 599H511',null,'#ffea9d',3);
    for(let i=0;i<210;i++)e(c,R(i)*500,460+R(i*5)*179,1+R(i+3)*7,R(i+11)*2,i%3?'#ffd59155':'#4d223c70');
    const wood='M65 443Q250 422 435 443L475 556Q482 586 408 586H335Q303 586 314 627L384 908H260L232 623Q230 586 188 586H83Q15 586 26 554Z';
    at(c,0,18,1,0,()=>p(c,wood,lg(c,0,558,0,602,'#a35129','#4c2030'),ink,4));
    p(c,wood,lg(c,0,445,0,660,'#ed943f','#b05d34','#f8a758','#833733'),ink,4);
    c.save();c.clip(P.path(wood));
    for(let i=0;i<90;i++){
      const x=15+R(i)*465,y=421+R(i*3)*267;
      p(c,`M${x} ${y}q-2 26 13 57t23 107`,null,i%2?'#67253647':'#ffea9f55',R(i+5)*3);
    }
    for(let i=0;i<740;i++){
      const a=R(i)*PI*2,d=R(i*29);
      e(c,250+cos(a)*(133+91*d),504+sin(a)*(32+47*d),.3+R(i*3)*2,.8,i%5?'#ffe4a9a3':'#fff0cfb7');
    }
    c.restore();
    p(c,'M29 554Q17 581 82 581H207M321 581H417Q474 580 474 561',null,'#ffe89b',2.5);
    // 粉袋の藍色の耳と刈りたての麦。
    const cloth='M-10 619Q48 606 83 633T173 652L224 902H-15Z';
    p(c,cloth,lg(c,0,665,166,625,'#462d47','#ffdaa8','#9f7877','#ffdfab'),ink,4);
    c.save();c.clip(P.path(cloth));
    for(let i=0;i<6;i++)at(c,0,48*i,1,0,()=>p(c,'M-10 656Q48 643 83 670T194 689L250 710',null,'#395683ae',12));
    for(let x=-4;x<200;x+=37)P.line(c,[[x,610],[x+77,900]],'#3d4770a6',10);
    c.restore();
    for(let i=0;i<4;i++)grain(c,34+i*40,688+17*i,1.4,-1.1+.25*i);
    c.fillStyle=lg(c,0,643,0,884,'#25183100','#251831ac');
    c.fillRect(0,643,500,257);
  }
  const crust='M52 442C53 341 149 276 258 277C375 278 451 365 449 446C448 510 384 538 248 539C124 539 49 511 52 442Z';
  function texture(c){
    c.save();c.clip(P.path(crust));
    // 気泡、焼きむら、打ち粉。
    for(let i=0;i<1170;i++){
      const x=R(i)*415+44,y=R(i*7)*267+275,d=R(i*8)*1.75+.26;
      if(i%4===0)e(c,x,y,d*1.25,d,'#a42e162d');
      else e(c,x,y,d*.86,d*.61,i%3?'#fff2b168':'#9c30273d');
    }
    for(let i=0;i<30;i++){
      const x=R(i)*340+80,y=R(i*11)*121+310;
      e(c,x,y,4.7,2.2,'#b133235e',null,0,R(i)*3);
      e(c,x-1,y-1,4.3,1.9,'#ffedac',null,0,R(i)*3);
    }
    c.restore();
  }
  // 刀口の底は色白のまま。生地のふくらみに合わせて奥から開く。
  function score(c,x,y,size,q){
    at(c,x,y,[size,size*(.29+.71*q)],-.62,()=>{
      p(c,'M-83 15C-52-20 18-38 82-8C12-5-16 14-83 15Z','#8c341c');
      p(c,'M-81 14C-32-17 29-26 77-9C31-7-18 16-81 14Z',
        lg(c,0,-20,0,15,'#fffacd','#ffce69','#da7126'));
      p(c,'M-73 11Q-25-18 43-14L27-11L18-13L-2-7L-7-9L-31-2Z','#fffbd5');
      p(c,'M-69 16Q-29 21 36-1Q19 11-10 14Q-37 21-69 16','#ffe996b0');
      for(let i=0;i<25;i++){
        const t=R(i*7+size),a=t*103-52,b=1-9*t+11*(R(i+2)-.5);
        e(c,a,b,2.4,1,(i%2?'#b45b294d':'#fffad992'),null,0,-.45);
      }
    });
  }
  function rise(c,v,q){
    const h=q*q*(3-2*q),b=sin(PI*h),brown=h*h;
    e(c,250,520,152+50*h,19+22*h,'#42152e8a');
    at(c,250,538,[.74+.26*h-.05*b,.39+.61*h+.034*sin(2*PI*h)],0,()=>{
      c.translate(-250,-538);
      p(c,crust,rg(c,185,305,5,250,'#fff5b7',mix('#ffdfa0','#ffb327',brown),
        mix('#f3c282','#e96a0e',h),mix('#cf7040','#912a1e',h)),ink,4.5);
      c.save();c.clip(P.path(crust));
      p(c,'M51 411C91 543 351 565 451 406L469 567H38Z','#631f272c');
      p(c,'M57 422C95 259 335 231 431 383C334 257 117 266 57 422Z','#fff9c3');
      p(c,'M88 400Q140 376 170 405Q191 412 177 419Q211 433 286 401Q306 412 251 431Q83 459 88 400Z','#fff1a935');
      p(c,'M448 465Q451 363 346 309Q434 377 424 423L440 414Z','#ffdf728a');
      p(c,'M72 490C192 572 416 526 440 468L457 537H66Z','#ffae4599');
      c.globalAlpha*=.3+.7*h;
      c.drawImage(v.cache('loaf/crumb',texture,452,542),0,0);
      score(c,167,336,.74,h);
      score(c,248,352,1.06,h);
      score(c,339,380,.91,h);
      c.restore();
      p(c,crust,null,'#60252a',3.5);
    });
  }
  CineArt.loaf=(c,v,q)=>{
    const t=v.still?0:v.t;
    c.save(); c.beginPath(); c.rect(0,0,500,900); c.clip();
    c.drawImage(v.cache('loaf/oven',oven,500,900),0,0);
    if(v.light)glow(c,285,414,277,'#ff8531',.38+.057*sin(t*8)+.031*sin(t*11));
    for(let i=0;i<11;i++){
      const x=i*51,y=412+sin(i)*5;
      at(c,x,y,[.7,.48+sin(t*5+i)*.1+cos(3*t+i*4)*.2],.3*sin(i+.6*t),()=>{
        p(c,'M-28 14Q-34-5-24-48L-14-26Q-5-87-20-121C46-72 10-34 28 6Z',
          lg(c,0,-120,0,20,'#ff921400','#ff9a16ac','#fff790d1'));
      });
    }
    rise(c,v,q);
    if(!v.light){c.restore();return;}
    // 湯気を上向きの曲線でたなびかせる。生地が膨らむ間に粉の明るさが増す。
    for(let i=0;i<3;i++){
      const x=158+i*82,y=471-131*q*q*(3-2*q);
      at(c,x,y,.72+.25*sin(i*5),sin(2*t+i)*.13,()=>{
        const a=sin(i+t*3)*21;
        c.globalAlpha*=q*(.37+.08*sin(2*t+i));
        p(c,`M0 0C${a-35}-79 58-77 ${a}-148Q-42-192 0-245C-4-183 46-195 27-132C6-66 ${a-18}-93 0 0Z`,
          lg(c,0,0,0,-245,'#fff7bc00','#fff7db','#fff9dd00'));
      });
    }
    for(let i=0;i<50;i++){
      const f=(R(i)+t*(.15+R(i+7)*.12))%1;
      const x=R(8*i)*471+14+13*sin(t*3+i),y=577-f*352;
      c.save(); c.globalAlpha*=sin(PI*f)*(.35+.57*sin(PI*q));
      e(c,x,y,.7+R(i)*2,1.5,'#ffeeba');
      if(i%5===0)glow(c,x,y,17,'#ffb655',.88);
      c.restore();
    }
    c.restore();
  };
})();
