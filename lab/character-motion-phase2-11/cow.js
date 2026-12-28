/* 村の牛。図鑑 animals.js の体形と模様を使い、蹄・胸・首と、首輪から下がる鈴を分ける。 */
((A,M)=>{
  'use strict';
  const ink='#3a2839', warm='#53313a', deep='#261d33';
  const {sin,cos,PI,max,min}=Math, {smooth,wave}=Uniform;
  // 虹彩下縁に入る反射は、毛・羽の色に応じて残す幅を変える。
  function iris(b,x,y,s,col,light,pupil=.64){
    const {at,e,g,l,p,fine,detail}=b;
    at(x,y,s,0,()=>{
      e(0,0,14,16,g(0,-13,0,15,deep,col,light),deep,2.5);
      if(pupil>1)e(0,-1,12,6.5,deep);
      else e(0,-2,pupil*14,12,deep);
      if(detail){
        p('M-12 3Q-9 16 6 12Q-9 19-12 3','#fffde59c');
        e(-3,-9,10,5,'#dcdcff35',null,0,-.28);
        e(6,6,2,2,'#fff8c5');
      }
      if(fine)l('M-8 7l-1 2M-5 10l-1 2M5 10l1 2M8 8l1 1',light,1.1);
      e(-5,-7,4.1,4.4,'#fffef6');e(4,-10,1.5,1.5,'#fff');
    });
  }

  // 蹄が着いた位置は次に上げるまで固定。前脚の手根と後脚の飛節は反対向きに折れる。
  // phase は各脚の踏み替え順、ground は遠近を含む接地線。遊脚を次の支えへ送る。
  function gait(u,phase,ground,x,front,walk,air,step,period,splash){
    const n=period*u-phase, cycle=Math.floor(n), local=n-cycle;
    const reach=v=>-52*step*sin(PI*min(1,max(0,v)))**2;
    const support=k=>{
      const f=k+phase;
      return f<=.4||f>=period-1?0:reach((f+.285)/period);
    };
    const t=smooth((local-.58)/.42),swing=sin(t*PI)*walk;
    const current=support(cycle),next=support(cycle+1);
    const paddle=(.5+.5*sin(splash+phase*PI*2))*air;
    const sweep=sin(splash+phase*PI*2-1.24)*air;
    const arc=next<current?-11:next>current?9:-5;
    return {x:x+current+(next-current)*t+arc*swing+17*sweep+(front?6:-5)*air,
        y:ground-24*swing-26*paddle-4*air,
        turn:.35*swing*(.75-t)+(front?-.22:.18)*paddle+.16*sweep,
        bend:swing+paddle};
  }
  M.rigs.cow=(c,o,pin)=>{
    const b=A.brush(c,o), {u,beat,breath,amp,action,state}=o;
    const w=o.strength??1, swing=w*min(1.25,amp),air=o.float;
    const act=(key,...times)=>action===key?wave(u,...times)*swing:0;
    const wet=state==='wet'?o.amount:0;
    const hit=act('hit',.114,.22,.254,.49)+wet*.33*wave(u,.12,.21,.24,.44);
    const pal=act('pal',.1,.33,.64,.90), moo=act('moo',.18,.3,.58,.79);
    const look=act('look',.11,.29,.47,.68)-.7*act('look',.48,.67,.74,.95);
    const spin=act('chew',.05,.21,.8,.96);
    const touch=action==='land'?(o.touch??.46):action==='float'||state==='float'?.89:2;
    const cycle=((beat/(2*PI))%1+1)%1;
    const contact=wave(u,touch-.02,touch+.029,touch+.035,touch+.101)*swing*(1-air);
    const mood=(name,auto=0)=>o.manual?+(o.mood===name):min(1,max(auto,+(o.mood===name)));
    const trust=mood('happy',pal),calm=mood('calm',spin),pain=mood('pain',hit);
    const alert=mood('wow',air*.77),sad=mood('worry',wet);
    const sleep=max(mood('sleepy'),state==='sleep'?o.amount:0);
    const walk=act('walk',0,.14,.86,1),step=action==='walk'?swing:0;
    const locomotion=3, pace=u*2*PI*locomotion;
    const rootX=-52*step*sin(PI*u)**2+10*hit-6*pal;
    const rootY=amp*breath*2.6+10*contact+3.6*walk*cos(2*pace)+3.8*hit+4*sleep;
    const roll=.014*sin(pace)*walk+.03*hit-.018*pal+.021*air*sin(beat*3);
    c.translate(-258,-354);
    const world=(x,y)=>[263+rootX+(x-263)*cos(roll)-(y-170)*sin(roll),
      170+rootY+(x-263)*sin(roll)+(y-170)*cos(roll)];
    const bodyPart=fn=>b.at(263+rootX,170+rootY,1,roll,()=>{c.translate(-263,-170);fn();});
    const pivot=(x,y,turn,fn)=>b.at(x,y,1,turn,()=>{c.translate(-x,-y);fn();});
    const {p,l,g,e,r,at,pair,clip,fine,detail}=b;
    const white=g(0,57,0,264,'#fffff3','#fff1df','#dbb8b0');
    const saddle=g(350,64,330,249,'#e69753','#b65834','#813739');
    const brass=g(114,224,163,240,'#9f4c30','#ffd562','#fff4a4','#cf6a2d','#fabc56');
    function hoof(x,y,far){
      at(x,y,1,0,()=>{
        p('M-15-24L10-24L16-6Q17-1 9 0H-18Q-25-2-22-9Z',g(-8,-23,0,1,'#88696a','#583f50','#30233a'),ink,3);
        p('M-19-5Q-15-17-11-17L-14-8Z','#d0a594');
        l('M-7-13L-10 0',deep,2.5);
        if(far)e(0,-21,12,3,'#341b383b');
      });
    }
    // 支持点から肩まで一筆。近い後脚のみ太腿の斑を背の斑につなぐ。
    function leg(i,base,phase){
      const far=i>=2,front=i%2===0;
      const ground=far?334:354;
      const {x,y,turn,bend}=gait(u,phase,ground,base,front,walk,air,step,locomotion,beat*5);
      const ankleX=x+19*sin(turn),ankleY=y-19*cos(turn);
      const [sx,sy]=world(base+(front?4:8),front?215:173);
      const jointX=sx*.53+ankleX*.47+(front?-1:1)*(3+14*bend+7*contact);
      const jointY=sy*.46+ankleY*.54+(front?0:14);
      const start=(a,b)=>{c.beginPath();c.moveTo(a,b);};
      const ln=(...z)=>c.lineTo(...z), q=(...z)=>c.quadraticCurveTo(...z);
      const paint=(fill,size)=>HV.pen.fs(c,fill,size?ink:null,size);
      const skin=far?g(sx,sy,ankleX,ankleY,'#916568','#debeb5','#fee1c3'):white;
      if(!front&&!far){
        const [lx,ly]=world(346,161),[rx,ry]=world(431,124);
        start(lx,ly);
        q(sx-53,sy+26,sx-33,sy+66);
        q(jointX-14,jointY-11,jointX-16,jointY+5);
        ln(ankleX-15,ankleY+1);q(ankleX-1,ankleY+7,ankleX+14,ankleY+1);
        ln(jointX+14,jointY+9);
        q(jointX+25,jointY-3,jointX+20,jointY-19);
        q(sx+18,sy+64,...world(419,206));
        q(...world(441,160),rx,ry);
        paint(skin,3.5);
        bodyPart(()=>{
          p('M347 154Q340 185 347 205C358 194 373 209 391 199C414 186 405 173 433 163Q435 141 430 121Q426 108 406 112Z',saddle);
          l('M431 125Q441 160 419 206M346 161Q330 199 350 239',ink,3.6);
        });
        start(...world(428,133));
        q(sx+30,sy+17,sx-14,sy+48);
        q(jointX-13,jointY-28,jointX+6,jointY-16);
        q(jointX+14,jointY-6,jointX+4,jointY+8);
        ln(ankleX+2,ankleY-3);ln(ankleX+13,ankleY-3);
        ln(jointX+13,jointY+7);
        q(jointX+23,jointY-6,jointX+18,jointY-18);
        q(sx+15,sy+62,...world(417,205));
        q(...world(438,161),rx-3,ry);
        paint('#5c2a412f');
      }else{
        start(sx-19,sy);q(sx-25,sy+20,jointX-16,jointY+6);
        ln(ankleX-15,ankleY+2);
        q(ankleX,ankleY+6,ankleX+14,ankleY+1);
        ln(jointX+17,jointY+8);q(jointX+23,jointY-7,sx+24,sy+5);
        paint(skin,3.5);
        if(!far){
          start(sx-17,sy+4);q(sx-22,sy+28,jointX-14,jointY+7);
          ln(ankleX-13,ankleY-10);ln(ankleX+1,ankleY-10);
          q(jointX-5,jointY,sx+3,sy+34);ln(sx+10,sy+41);ln(sx+10,sy+26);
          q(sx+20,sy+27,sx+21,sy+5);paint('#76405344');
          const a=ankleX*.4+jointX*.6;
          start(a-14,jointY+22);q(a-8,jointY+14,a,jointY+19);
          q(a+7,jointY+22,a+14,jointY+17);
          ln(ankleX+13,ankleY+1);ln(ankleX-13,ankleY+1);paint(saddle);
        }
      }
      at(x,y,1,turn,()=>hoof(0,0,far));
      const grounded=air===0&&Math.abs(y-ground)<1e-7;
      pin('hoof'+i,x,y,grounded);
      pin('joint'+i,jointX,jointY);pin('ankle'+i,ankleX,ankleY);
      if(!i)pin('hoof',x,y);
    }
    leg(2,129,.25);leg(3,329,0);
    bodyPart(()=>{
      p('M284 235Q278 249 291 263L290 277Q298 284 301 274L304 268L322 267L326 277Q332 284 336 274L335 261Q349 250 342 230Z',g(0,245,0,279,'#cc736f','#fba59b','#ffd1ac'),warm,3);
      const swat=wave(cycle,.21,.28,.30,.42)+.82*wave(cycle,.63,.73,.74,.85);
      pivot(392,87,amp*(.096*sin(beat*2)-.45*swat)-.43*hit,()=>{
        p('M392 80C462 81 431 178 480 193L477 204C413 189 452 105 393 97Z',saddle,ink,3);
        pivot(470,195,.26*amp*sin(beat*2-.73)-.24*air-.41*swat,()=>{
          p('M460 187Q488 181 499 204L497 197Q511 208 512 228Q505 222 501 223L505 229Q471 224 465 205Q466 211 461 213Q465 198 460 187Z',saddle,ink,3);
          p('M470 192Q481 190 492 202L486 200L496 212Q482 207 470 192','#ffbe6f');
        });
      });
      const body='M119 137C134 70 174 58 232 68C299 81 356 49 404 80C455 113 433 208 401 231C361 259 321 251 287 257Q201 275 127 241Q81 206 119 137Z';
      p(body,white,ink,4);
      clip(body,()=>{
        p('M204 48C206 93 238 87 251 120C270 147 262 173 291 166C316 157 309 122 344 126C374 128 376 146 403 144Q444 146 468 110V37ZM234 223C248 177 266 190 274 212C284 226 316 216 324 253L290 278H212Z',saddle);
        p('M114 103Q182 76 224 94L199 84Q238 89 258 125L251 107Q233 78 215 78Q269 94 317 78Q359 68 390 84Q374 74 409 90Q352 45 241 68C152 44 111 93 114 103','#fff1ba78');
        p('M101 132L208 106Q225 198 175 214C204 253 318 249 358 209L387 166L432 142L462 261L177 287L73 253Z','#51203936');
        e(324,157,10,13,saddle,null,0,.62);e(339,144,4,5,saddle);
        if(fine)l('M270 91q8 8 10 21m-4-18l5 7M364 113l14 8m-7-9l7 4M285 228l11 4m-6-8l3 2','#ffd59570',2);
      });
    });
    leg(1,375,.50);leg(0,185,.75);
    const neck=-.135*pal+.102*moo+.086*air+.135*hit-.10*sleep+.021*amp*sin(2*beat+.6);
    const toss=wet*.09*sin(beat*11)+.18*look+.087*hit+.03*air*sin(beat*3);
    const open=max(0,min(1.16,(1-o.blink)*(1-.53*calm-.46*sad-.9*trust-.97*pain-.84*sleep+.16*alert)));
    const chew=(.12*amp+.85*spin)*(1-sleep)*(1-moo);
    const chewBeat=beat*7+.75*sin(beat*2);
    const lick=pal*(wave(u,.29,.37,.4,.52)+.92*wave(u,.47,.56,.61,.7));
    const yaw=look*9+o.look*2;
    bodyPart(()=>at(184-12*pal,157+3*walk*sin(pace*2)+7*contact+10*sleep,1,neck,()=>{
      c.translate(-184,-157);
      if(o.gear){
        // 首輪と鳴り子
        p('M87 171Q113 228 149 208Q191 196 199 134L205 98Q238 206 157 233Q116 247 87 200Z',g(90,172,196,221,'#551d38','#bc2642','#ee5241','#9d2031'),ink,3);
        l('M162 224Q199 207 209 164','#ffac67',2);e(186,207,4,4,'#fbd675',warm);
        const ring=swing*(1-air)*wave(u,touch-.03,touch+.02,touch+.05,min(.998,touch+.22))*sin(2*PI*11*(u-touch));
        const wag=.14+.084*amp*sin(beat*2-.5)+.28*air*sin(beat*4)+.24*walk*sin(pace*2-.4)+.36*hit-.47*ring;
        pin('collar',133,225);
        at(133,225,1,wag-neck-roll,()=>{
          pin('bellRoot',0,0);pin('bell',0,25);pin('clapper',0,36);
          e(0,0,7,13,brass,ink,2.5);e(0,36,7,8,'#bd622e',ink,2);
          p('M-24 31Q-16 24-16 12Q-16 0 0 1T16 12Q16 25 24 31Q21 37-21 36Z',g(-24,0,24,0,'#a34d2e','#f6b543','#ffe789','#ce6825','#fde053'),ink,3);
          p('M-14 12Q-12 4-2 5L-8 18L-7 14L-13 20Z','#fffac2');
          l('M-18 27Q0 24 19 27','#914233',2);
          if(fine)l('M-20 29Q0 26 20 29','#ffe778',1.5);
        });
      }
      at(129+yaw*.3,121-6*moo+5*pal+1.9*chew*cos(chewBeat),1,-.07+toss,()=>{
        pin('head',3,-108);
        pair(s=>{
          p('M57-64Q83-62 99-98C106-101 108-41 70-41Z',g(74,-83,97,-46,'#fff5ce','#f5c479','#b36a42'),ink,3.3);
          l('M79-62q9-4 13-13','#fdf8d1',3);
          const twitch=wave(cycle,.18+.024*s,.21+.024*s,.223+.024*s,.263+.024*s)
          +wave(cycle,.74-.035*s,.782-.035*s,.794-.035*s,.859-.035*s);
          pivot(68,-30,amp*(.09*sin(beat*3+s)-.55*twitch)+.34*sleep+.26*sad-.39*alert-.14*moo,()=>{
            p('M59-41Q97-65 124-43Q104 6 68-13Z',saddle,ink,3.8);
            p('M73-36Q98-49 117-41Q98-14 74-24Z',g(84,-41,95,-19,'#84333c','#ed8c7a','#ffc39a'),warm,2);
            p('M71-37L98-34L86-31L93-25L70-27Z','#fff0cc');
          });
        });
        const head='M-75-14Q-79-45-56-67Q-44-83-8-83C47-87 85-62 76-3C69 43 52 81 0 82C-49 84-69 50-75-14Z';
        p(head,r(-22,-38,113,'#fffef4','#ffeece','#dcafa3'),ink,3.8);
        clip(head,()=>{
          p('M-82-84L-20-94C-51-53-30-37-49-21Q-57-10-79-11ZM32-78C24-48 8-33 16-1C20 11 37 22 51 15L54 22L57 17L70 23L92-41Z',saddle);
          p('M-55-55Q-45-40-31-42L-36-38Q3-34 17-44L14-39Q49-42 63-56L48-96H-41Z','#7e354748');
        });
        p('M-56-61Q-64-97-18-94L-30-102Q-9-106 2-99Q-11-109 7-117Q5-106 16-103Q59-103 62-64Q48-72 40-68Q38-52 19-47Q28-55 24-63Q3-41-30-48Q-16-51-11-63Q-36-54-45-69Z',white,ink,3);
        p('M-48-80Q-29-98-7-87Q12-100 40-84L23-85L37-78Q15-81 5-74L7-80L-20-74L-14-79Z','#fff6db');
        p('M-45-71Q-18-66-6-80Q-8-60-24-53Q0-56 10-66L5-57Q23-63 31-76Q32-62 24-52L25-63Q3-41-30-48Q-16-51-11-63Q-36-54-45-69Z','#d3997455');
        at(yaw,-3*alert+1.6*sleep,1,0,()=>{
          pin('eyes',0,-4);pin('eye',0,-4);
          pair(s=>{
            at(37+s*(2*o.look-2*pal),-4+2.8*sleep,[s,1],0,()=>{
              if(open>.14){
                iris(b,0,0,[.93,1.07*open],'#904932','#ffbf68');
                at(0,-17*open,1,.1*sleep,()=>{
                  p('M-17 15Q-13-7 9-1L19-5L14 1L21 0Q17 5 12 6Q-9-2-17 15Z',deep);
                });
              }else if(pain>.6)l('M12-10L-12-3L12 7',deep,3.7);
              else l(trust>.4?'M-15 1Q0-18 16 2':'M-15-2Q-1 11 14-2',deep,3.7);
            });
            pivot(37,-33,.49*(sad+pain+.36*sleep)+.14*look*s,()=>{
              at(0,6*(1-open)-6*alert,1,0,()=>{
                l('M28-33q8-4 17 0',s<0?'#a25f4d':'#752e29',3);
              });
            });
            e(51,23,13,7,'#ee857a79',null,0,-.18);
            if(detail)l('M43 25l4-6m3 5l4-6m2 4l3-5','#fff0ce',1.4);
          });
          at(-6*pal+5*chew*sin(chewBeat),2*chew*cos(chewBeat)+.9*sleep,1,-.041*pal,()=>{
            p('M-52 54Q-48 20-8 24C21 20 51 30 53 51Q54 85-6 85C-39 85-58 71-52 54Z',g(0,25,0,87,'#ffceb2','#fca493','#d97472'),warm,3);
            p('M-47 52Q-43 27-14 29Q-39 36-47 52','#fff2d8');
            pair(()=>{e(25,47,6,9,'#8c4149',null,0,-.36);l('M23 57q12-2 8-14','#ffe3be',2);});
            const mouth=max(0,min(1,moo*(.77+.23*cos(beat*4))+air*.43+.22*alert+o.talk+lick+.28*pain));
            pin('mouth',0,66);
            if(mouth>.06){
              e(0,66,11+4*moo,1.2+mouth*10,deep,warm,1.8);
              e(0,66+6*mouth,8,3*mouth,'#da656f');
            }else if(sad>.5||pain>.5)l('M-10 69Q-2 61 11 69','#793444',3.2);
            else {
              p('M-13 65Q-3 70 10 64Q-3 75-13 65','#793444');
            }
            if(lick>.001)at(-4,68,[lick,lick],.05*sin(beat*7),()=>{
              p('M8 1Q6 25-13 22C-27 20-31 13-41 8Q-50 0-43-7C-36-14-18 8-10-1Z',
                g(-12,-12,-14,21,'#fff0c7','#f18b89','#ae434f'),warm,2.4);
              l('M-4 3Q-14 14-29 2','#b94458',1.6);
              pin('tongue',-43,-7);
            });
            if(fine){e(7,36,4,2,'#ffe4c3');e(16,36,2,1,'#fff7da');}
          });
        });
      });
    }));
  };
})(Atlas,Motion);
