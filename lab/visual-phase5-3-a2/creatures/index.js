/* 名の塔の生き物。絵の時刻だけを受け取り、台本・戦闘・記録には触れない。 */
window.WinterCreatures = (() => {
  'use strict';
  const {sin,cos,PI,min,max}=Math, P=HV.pen;
  const ink='#35233e', blue='#263354', deep='#1f1a35', cream='#fff1c2', white='#fffdfa';
  const labels={idle:'待機',attack:'攻撃',hit:'被弾',sleep:'眠り',ice:'氷結',finish:'決着',
    pair:'手をつなぐ',say:'声がほどける',fold:'羽を休める',steal:'名札をくわえる',lit:'灯りを写す',
    left:'左手',linked:'指切り',open:'手をひらく',copy:'うつす',warp:'ゆがむ',dark:'暗転',
    child:'囲炉裏の子',practice:'夜の練習',absent:'空の鏡',arrival:'銀の髪の子',roll:'ころがる',grown:'大きくなる',
    melt:'雪の山',dive:'潜る',shadow:'氷の下',gust:'視界を覆う',call:'返事',sneeze:'くしゃみ',float:'浮遊'};
  // 待機寸法は本編用。制作室の試写では杖・跳躍なども含む左右対称の余白を取る。
  const frames={
    katappo:[176,151,6],mogomogo:[166,140,10],tsurara:[253,172,5],karasu:[211,186,5],
    yubikiri:[326,275,10],kagami:[273,339,5],korobi:[340,289,42],nushi:[379,319,10],fubuki:[403,351,16],
    kitten:[50,46,3],snowUsagi:[148,164,6],mirrorFin:[278,289,6],mirrorLotta:[214,280,6],mirrorNils:[121,286,6]
  };
  const list=[], painters=new Map();
  function add(id,name,w,h,special,note,paint){
    const actions=['idle','attack','hit','sleep','ice',...special,'finish'];
    const [width,height,bottom]=frames[id]||frames.kitten;
    const frame={w:width,h:height,bottom};
    list.push({id,name,w,h,actions,labels,note,frame});
    painters.set(id,{paint,w,h});
  }
  const smooth=x=>x<=0?0:x>=1?1:x*x*(3-2*x);
  // 一動作は2.4秒で試写。統合時は進み具合を0～1で指定すれば停止・保持もできる。
  function motion(t,a,o){
    const u=o.phase??(t%2.4)/2.4;
    const pulse=(i,j,k)=>Atlas.pulse(u,i,j,k);
    const attack=a==='attack'?pulse(.16,.4,.77):0, prep=a==='attack'?pulse(0,.17,.34):0;
    const hit=a==='hit'?pulse(.08,.2,.64):0, sleep=a==='sleep'||!!o.sleep;
    const finish=a==='finish', rest=finish||sleep;
    return {a,t,u,attack,prep,hit,sleep,finish,rest,pulse,
      close:sleep||pulse(.05,.14,.33)*hit>.31||Math.abs(t%3.15-2.1)<.061,
      bob:sin(t*(rest?1.7:3.2)),end:finish?smooth(u*2.6):0};
  }
  function studio(c,o){
    const b=Atlas.brush(c,{lod:o.lod??2}), {e,p,g,r,at,l,star}=b;
    const gold=(x,y,d)=>g(x,y,x+d*.24,y+d,'#9e5129','#ffcd67','#fffaab','#cd7438','#fff7ac','#a05136');
    function eye(x,y,k=1,closed=false,color='#45c7e0',slit=false){
      at(x,y,k,0,()=>{
        if(closed){l('M-8 1Q0 8 8 0',deep,2.8);l('M-6 5Q-1 8 5 5','#ffe3bca1',1);return;}
        e(0,0,8.4,10.5,g(0,-10,1,10,deep,blue,color,'#fff1a2'),ink,1.7);
        e(-1,-1,slit?2.3:4.7,7,deep);
        p('M-7-3Q-2-10 6-5Q2-12-5-8Z','#abccff88');
        l('M-8-3Q-7-13 4-10L9-8',ink,1.8);
        e(-3,-5,2.6,2.6,white);e(2.8,5,1.3,1.3,cream);
      });
    }
    const jewel=(x,y,k=1)=>at(x,y,k,0,()=>{
      p('M0-12L10 0 0 13-10 0Z',gold(0,-12,23),ink,1.5);
      p('M0-8L6 0 0 9-6 0Z',g(0,-8,2,9,'#311957','#00a8c8','#b7fff8'),'#6f3934',1);
      p('M0-8L-6 0 0-3 5 0 0 8Z','#fff9d789');star(-2,-3,2.7,white);
    });
    const flake=(x,y,k,col=cream)=>at(x,y,k,0,()=>{
      for(let i=0;i<6;i++)at(0,0,1,i*PI/3,()=>l('M0 0V-12M-3-9L0-6 3-9',col,1.7));
      e(0,0,2.4,2.4,col);
    });
    return {...b,eye,gold,jewel,flake};
  }

  // オーロラ糸のミトン。親指だけを相棒の方に伸ばす。
  function mitten(b,m,o){
    const {p,l,e,g,r,at,eye,flake,clip,detail}=b;
    const joined=m.a==='pair'||m.finish, grip=joined?(m.finish?m.end:1):0;
    function one(){
      const yarn=g(-49,-20,41,19,'#722b4b','#c63e48','#ff7961','#c62b46','#6b2343');
      const shape='M-33 29Q-45 5-42-32C-39-82 27-88 34-38Q36-24 36-10C38 16 32 28 28 37Z';
      p(shape,yarn,ink,2.5);
      clip(shape,()=>{
        p('M-41-50Q-16-70 21-53L33-46C16-77-25-83-41-50', '#ffb77e');
        p('M-45-10Q-26 24 30 12L39 48H-45Z','#71214395');
        if(detail)for(let i=-8;i<=7;i++)for(let j=-9;j<=5;j++){
          const y=j*7+i*i*.21;
          l(`M${i*5-2} ${y}l2 3.8 2-3.8`,'#ffc7994b',1.15);
        }
        l('M-35-34Q-31-59-10-62M-32-44l-1 8','#ffcda5',2);
        flake(-2,-42,1.43);flake(-26,-40,.46);flake(22,-40,.48);
        for(let i=-3;i<=3;i++)p(`M${i*10}-22l4 4-4 3-4-3Z`,cream);
      });
      at(26,1,1,.28*grip-.47*m.prep+.22*m.attack,()=>{
        p('M-4 9C2-5 11-26 24-23C39-18 28 3 15 17L0 31',g(11,-19,22,18,'#ffbf87','#ee5960','#993449'),ink,2.4);
        l('M5-1Q22-31 27-14','#ffb28a',2);
        l('M10 12L18 1M9 7L12 3','#8d2b4e',1.2);
      });
      const sl=m.close||joined;
      eye(-18,-5,.69,sl);eye(7,-5,.69,sl);
      l('M-10 4Q-6 8-2 4',ink,1.7);
      e(-25,3,5,2,'#ffc2ab');e(14,3,5,2,'#ffc2ab');
      p('M-36 16Q-8 22 30 19Q40 23 34 48Q0 56-34 49Q-44 45-36 16Z',g(-38,20,35,32,'#875d5f','#fff2cf','#ffddab','#a2534d'),ink,2.5);
      for(let i=-4;i<=4;i++)at(i*7.2,i*i*-.19,1,-i*.012,()=>{
        l('M0 25Q-5 35-1 49','#a76b58',2);
        l('M2 26Q-1 36 2 47','#fff5d9',2.6);
      });
      l('M-35 25Q-11 33 34 27','#9e2c49',3.2);
      l('M-34 42Q-11 49 33 43','#9e2c49',3.2);
    }
    if(joined&&!o.single)for(const side of [-1,1])at(side*(35-5*grip),-56,[side*-.66,.66],side*.12,one);
    else at(-3-16*m.attack+6*m.prep+10*m.hit,-64+m.bob*4,[(o.left?-1:1)*(1+.06*m.prep),1-.1*m.prep],.12*m.bob-.68*m.attack+.36*m.hit,one);
  }
  add('katappo','かたっぽ',116,139,['pair'],'片方だけになった、雪柄の手袋。',mitten);

  // 糸のように細い尾を残した声の塊。口の開閉を最後のしずくへ伝える。
  function voice(b,m){
    const {p,l,e,g,r,at,eye,star,clip}=b;
    const speak=m.a==='say'||m.finish;
    const mouth=(.5+.5*sin(m.t*13))*(speak?1:.28)+m.attack;
    const fade=m.finish?m.end:0;
    // 最後の音が空へ。完全消去は場面の退場処理に任せる。
    if(m.finish)b.c.globalAlpha*=1-.79*smooth((m.u-.21)*2);
    at(-12*m.attack+10*m.hit,-57+4*m.bob-18*fade,1-.19*fade,.08*m.bob+.15*m.hit,()=>{
      const body='M-55-11C-60-29-42-51-18-46C-8-71 36-64 38-37C63-38 76-7 53 13C51 33 22 39 13 33Q22 51 47 43C18 66-10 52-17 32C-42 42-71 13-55-11Z';
      p(body,r(-22,-30,86,'#fff6ee','#fbc6d8','#b778c5','#614c98'),ink,2.3);
      clip(body,()=>{
        p('M-67 3Q-58 27-28 20Q-16 32 3 24Q42 10 43 26C91-30 60 55 10 63H-54Z','#6554a280');
        p('M-46-21Q-34-45-12-39Q-2-63 22-51L17-45C-5-48-1-28-18-31Q-34-35-46-21','#fff9dd');
        p('M42-30Q66-26 54-8Q54-23 42-24','#ffe3e9');
        l('M-50 13Q-43 28-28 24M-5 32Q4 47 23 46','#ffd6c7',2.6);
      });
      for(const s of [-1,1])at(s*19,-6,[s,1],0,()=>{
        eye(0,0,.93,m.close||m.finish,'#a376ff');
        l('M-7-18Q-3-13 7-14','#6b3469',2);
        e(6,13,7,3,'#fa859b');
      });
      e(0,8,5+mouth*5,2+mouth*9,'#6c244f',ink,1.7);
      if(mouth>.4)e(0,8+mouth*5,3+mouth*2,3,'#ff939b');
      for(const s of [-1,1]) at(s*(9+17*mouth),16+7*mouth,[s,1],-.31*m.bob,()=>{
        p('M14 8C3 10-4 6-8 1Q-12-11-1-8Q2-15 10-9C28-8 30 6 14 8Z',g(0,-11,0,9,'#fff2da','#ffc7de','#ae68b3'),ink,1.8);
        l('M1-7L5-3M10-8L12-4','#bd6e92',1.3);
      });
      for(let i=0;i<3;i++){
        const v=sin(5*m.t+i),px=-35+i*13,py=-50-i*4+v*4;
        e(px,py,4.5,4.5,'#724f98',ink,1.2);e(px-1,py-2,1.6,1.6,white);
      }
      star(38,-20,4,white);
      if(b.detail){
        for(let i=0;i<5;i++){
          const a=i*.2-.37;
          at(1,3,1,a,()=>e(46,-12,1.1,1.5,'#fff5e675'));
        }
        l('M-53 0Q-47 28-26 23M47 3Q56-3 58-24','#fff2e39e',1.5);
      }
    });
  }
  add('mogomogo','もごもご',145,136,['say'],'言いそびれた言葉が、口を両手で覆っている。',voice);


  function crystal(b,x,y,k,angle=0){
    const {p,l,g,at}=b;
    at(x,y,k,angle,()=>{
      p('M-8 0L-5-7 5-7 9 0 1 32Z',g(-6,1,5,26,'#d0faff','#51e0ee','#6992ea','#fbfdff'),blue,1.5);
      p('M-8 0H-1L1 32Z','#7590d7');
      p('M-1 0L4-5 7 1 1 27Z','#b2fff6');
      l('M-6-1L-1 0 1 22M2-3L5-3',white,1.4);
    });
  }
  // 前腕が先行し、指骨・薄膜・先から垂れたつららが順に追いつく。
  function bat(b,m){
    const {p,l,e,g,r,at,pair,eye,star,clip,detail}=b;
    const fold=m.rest||m.a==='fold', up=fold?0:sin(m.t*8);
    const ear=sin(4*m.t+.7);
    at(-13*m.attack+7*m.hit,-63-4*up+9*m.attack+8*Number(fold),1,.24*m.hit-.17*m.attack,()=>{
      pair(s=>{
        const bend=fold?.9:-.1+.27*up+.14*m.prep-.21*m.attack;
        at(13,4,[fold?.49:1,1],bend,()=>{
          const skin='M-1 4Q16-36 33-40L37-52L42-39Q65-38 89-53Q76-31 86-14Q73-13 71 3Q52-5 50 17Q36 4 30 22Q20 10 7 24Z';
          p(skin,g(14,-42,45,19,'#cdfaff','#69c0ef','#7772d3','#444988'),blue,2.6);
          clip(skin,()=>{
            p('M-4 8Q14-10 34-39Q14-25 18-4L7 24Z','#2837788c');
            p('M35-39Q58-28 84-50L77-21Q57-20 35-39M37-36Q58-18 45 8L34 0Z','#d2fffc64');
            p('M80-33L63-21L67-18L54-7L58-6L41 9H94Z','#31296453');
            if(detail)for(let i=0;i<7;i++)star(36+6*i,-23+9*sin(8*i),1.8,white);
          });
          l('M1 6Q24-39 34-38Q54-35 82-47M35-40Q58-27 71 0M34-38Q43-17 50 15M34-38Q36 0 30 19','#374078',3.1);
          l('M0 5Q21-39 34-39Q57-36 82-49M36-40Q59-30 68-8M34-39L48 7','#cafdf9',1.45);
          for(const [x,y,z] of [[80,-15,.59],[67,-1,.74],[48,13,.48],[29,19,.4]])
            crystal(b,x,y,z,-bend*.84+sin(m.t*8-x*.05)*.08);
          star(35,-39,5,white);
        });
      });
      const body='M-24-8Q-22-30 0-25Q24-22 25 1Q27 18 20 27L24 28L14 33L16 37L3 36L-2 42L-16 34H-22L-19 30Q-30 24-24-8Z';
      p(body,g(-26,-17,20,40,'#4976ac','#323260','#211d4e'),ink,2.2);
      p('M-15 7Q-10-6 7 0Q19 4 16 20Q10 35 1 35L-11 30L-10 28L-16 25Z',r(-2,8,30,'#fffced','#adf0ff','#6d8ed0'));
      pair(s=>at(11,32,[s,1],-.1,()=>{
        l('M0 0Q10 0 8 8M2 2Q5 5 3 11M0 1Q-2 5-3 7',ink,3.6);
        l('M-1 0Q6 1 7 5M1 2Q4 4 3 8','#adc8ec',1.25);
      }));
      at(0,-10+m.bob*1.25,1,-.13*m.prep+.12*m.hit,()=>{
        pair(s=>at(19,-13,[s,1],.11*ear+.24*m.hit+.28*Number(fold),()=>{
          p('M-8-8Q1-25 24-39C28-18 20 13 1 12Z',g(8,-37,9,7,'#dbfffc','#72baee','#484788'),blue,2);
          p('M1-9Q5-20 19-30Q19-9 6 4Z',g(2,-25,12,-5,'#474887','#e399c1','#ffa8ab'),blue,1.2);
          l('M-2-12Q5-24 19-34','#f4ffff',1.6);
        }));
        const face='M-31-8Q-26-29-9-25L-11-32Q-2-32 2-26L6-33Q10-32 12-24Q27-21 30-5L36-7L33 3L38 3Q31 19 6 23Q-23 25-35 11L-31 10L-38 1L-32 0Z';
        p(face,r(-12,-19,47,'#a7e5fa','#5276ad','#393968','#282345'),ink,2.3);
        p('M-25 9L-17 8Q-9 11-5 6L3 5L11 9L21 7Q19 22 1 21Q-13 21-25 9Z','#d0f2ff');
        p('M-15-20L-5-19L-4-23L2-17L8-21L3-12L1-6L-4-13Z','#daffff');
        pair(s=>{
          at(13,-3,[s,1],0,()=>eye(0,0,.92,m.close||fold,'#66d7f5'));
          e(20,8,5.6,2.5,'#ee98bd');
          p('M2 12L8 12L6 18Z',white,blue,1);
        });
        p('M-5 6Q0 4 5 6Q4 10 0 10Q-5 9-5 6Z','#f891b5',blue,1.4);
        if(m.attack>.1)e(0,15,4.3,3.7*m.attack,'#e36c89',blue,1);
        else l('M-6 12Q-4 14 0 10Q3 14 6 12',ink,1.5);
      });
    });
  }
  add('tsurara','つららコウモリ',226,145,['fold'],'羽の指骨の先から、短いつららが下がる。',bat);

  // 羽軸の左右で色温度を分ける。名札の紐は上嘴と下嘴の接点に固定する。
  function raven(b,m,o){
    const {p,l,e,g,r,at,eye,star,clip}=b;
    const light=m.a==='lit'||m.finish, take=m.a==='steal', flap=sin(m.t*5);
    function feather(x,y,k,rot,hue){
      at(x,y,k,rot,()=>{
        p('M-7-8Q-17 16-1 72L3 66L5 68C16 53 22-2 1-9Z',g(-12,0,7,65,'#292648',hue,'#1e1a3c'),deep,1.9);
        p('M0 61Q8 14 0-3Q8 6 11 22L8 19L13 32Q9 27 8 30Q8 49 0 61','#7eaad84f');
        l('M-2 53Q2 31-1 4','#1c1936',1);
      });
    }
    const fly=m.attack>.01||m.prep>.01;
    // 戦いでは、宙にいるあいだ爪を寄せて羽ばたき、降りると翼を畳む。
    const drift=fly?m.pulse(.065,.39,.8):o.airborne && !m.sleep ? .68+.31*flap : 0;
    at(-16*m.attack+5*m.hit,-drift*16,1,0,()=>{
      for(const s of [-1,1])at(s*14,-32,1,-.8*drift,()=>{
        l('M0-7L6 18L1 26',deep,7);l('M0-7L6 18L1 26','#836084',3.4);
        for(let i=0;i<3;i++)at(0,25,1,.14*i,()=>{
          const d=`M3 0q${-6-i*4} ${-8+i*2} ${-10-i*5} ${4+i*2}`;
          l(d,deep,4.7);l(d,'#ad7b89',1.7);
        });
        l('M2 0Q11-5 13 4',deep,4);
      });
      for(let i=0;i<4;i++)feather(31,-51+i*2,.83,-1.23+i*.12+.02*flap,'#514474');
      at(0,-77+m.bob*1.4,1,-.17*m.attack+.09*m.prep,()=>{
        p('M-38-19Q-24-46 11-34Q46-28 53 21L37 22Q29 49-10 45Q-44 43-38-19Z',g(-34,-26,39,40,'#241935','#454774','#213e63','#1d1532'),ink,2.7);
        p('M-36-5L-23 6L-10 3L-8 20L0 33L-9 30L-6 37Q-29 35-36-5','#a2d7e371');
        for(let i=0;i<4;i++)l(`M-32 ${6+i*5}q4 7 9 5`,'#6f9db0',1.2);
        at(13,-9,1,-drift*1.4-flap*(.026+drift*.16),()=>{
          for(let i=0;i<6;i++)feather(11,0,1-i*.076,-1.1+i*.145,i%2?'#5d5286':'#396e93');
          p('M-5-13Q17-26 41 8L40 11L53 21L34 21L41 27L22 24Q16 35 6 22Q-16 29-18 5Q-20-7-5-13Z',
            g(-13,-14,8,27,'#8086ac','#375984','#2b244c'),ink,2.2);
          for(let i=0;i<3;i++)at(i*10-4,i*3,1,-.61,()=>{
            p('M-7-1Q-9 13 0 18Q8 9 5 0','#96dce330');
            l('M-6 10L0 17L4 13','#7eafd4',1.5);
          });
        });
        at(-19,-25+5*Number(m.sleep),1,.05*m.bob+.32*Number(m.sleep)+.29*m.hit-.32*m.attack,()=>{
          const head='M-36 3C-43-30-17-51 13-40L9-47L27-37L36-38L33-33Q51-20 41 4L49 15L39 12L46 26L31 24L35 32L17 27L9 36L4 29L-5 37Q-29 31-36 3Z';
          p(head,r(-16,-32,77,'#7278ae','#394270','#262047','#171428'),ink,2.6);
          clip(head,()=>{
            p('M-38-7Q-28-40 6-35L15-30L10-29L28-24L14-24Q-14-34-38-7','#a7dbee7a');
            p('M-6-6Q15-17 36-9L24-9L35-6L9 0L1 7Z','#4c719c');
            for(let i=0;i<4;i++)l(`M${5+i*8} ${14-i*3}q6 4 9 1`,'#7789ac',1.5);
          });
          eye(-7,-9,1.18,m.close,'#faa53d');
          l('M-21-22Q-11-18 0-24','#c1d6eb',2.5);
          p('M-28 10Q-33 24-56 13L-45 5Z','#4b3656',deep,1.8);
          if(take)at(-49,12,1,.13*flap,()=>{
            l('M0 0Q-8 11 3 22Q9 2 0 0','#361836',4);
            l('M0 0Q-8 11 3 22Q9 2 0 0','#edad45',2);
            p('M-11 21L1 15L14 21V55H-11Z',g(-12,22,12,53,'#fffad9','#db8f49'),ink,1.8);
            e(1,21,2.2,2.2,deep);
            l('M-6 29H8M-6 50H8','#a65d43',1.3);
            P.glyph(b.c,HV.WORDS[o.word]?.glyph?o.word:'lumi',1,39,17,'#814931',2);
          });
          p('M-22 7C-22-6-39-10-57-1Q-70 5-68 21Q-61 12-50 12L-38 14Q-28 11-22 7Z',g(-53,-3,-50,15,'#c3c4c4','#73667f','#2a213f'),deep,2.4);
          l('M-61 4Q-54-3-43-3','#f4f1dc',1.8);
          e(-37,1,3.3,1.6,deep);
          if(light){
            star(17,9,12,cream);e(17,9,3,3,white);
            for(let i=0;i<4;i++)e(9+i*6,14-sin(i*.8)*6,1.5,1.5,'#ffe3a4');
          }
        });
      });
    });
  }
  add('karasu','わすれガラス',199,165,['steal','lit'],'字が好きな鳥。名札の紐を嘴の根元で挟む。',raven);


  // 小指を立てた右手の掌側。手首から見て左に親指。対のときは両腕を別々に動かさない。
  function hand(b,m,o){
    const {p,l,g,at,clip,gold,jewel,detail}=b;
    const release=o.release??(m.a==='open'?1:m.finish?m.end:m.prep*.55);
    const linked=m.a==='linked'||m.finish||o.linked;
    function one(side){
      const stone=(x,y,w)=>g(x,y,x+w,y+.2*w,'#767094','#cdcce0','#eee2c6','#afa6ae','#626382');
      if(o.thumbOnly){thumb();return;}
      // ひじ側の割れた断面と、張り出した手首の装飾。
      p('M-49-9L-47-84L41-78L55-16L40-3L18-6L1 0L-29-4Z',stone(-50,-13,106),ink,3.4);
      p('M-47-12L-22-6L-28-64L-42-68M25-5L44-12L35-73L20-65Z','#423b675c');
      p('M-53-69L-56-152Q-34-184 30-165L61-146L58-119Q55-94 41-69L26-43Q-11-29-45-48Z',stone(-51,-132,115),ink,3);
      p('M-59-110L-28-95L-16-88L33-87L57-122L47-71L23-43L-44-47Z','#65587691');
      l('M39-90L19-82L10-60M-41-94L-28-82L-26-72','#615874',2.5);
      // 小指は根元・中節・先端の順にひらく。指切り中は一方の指を相手の少し上へ通す。
      const bend=.86*m.attack+.57*Number(m.sleep);
      const height=linked?side*.16*(1-release):o.promise?(o.left ? .12 : -.12)*(1-release):.04*m.bob;
      const stretch=o.promise?1+.24*(1-release):1;
      at(44,-132,[stretch,1],.23+.3*release+height+.42*bend,()=>{
        p('M-17 7L-16-30L-12-42L1-46L13-41L16-33L14 0L8 11',stone(-16,-33,34),ink,2.8);
        p('M10-34L15-28L13 0L8 9L9-14Z','#62547185');
        l('M-12-22L-8-15L-10-9','#fff5de',2.1);
        at(0,-33,1,1.05-1.13*release+.34*bend,()=>{
          p('M-15-2L-14-29L-8-39L4-40L14-32L15-8L12 3L4 6L-7 5Z',stone(-15,-26,31),ink,2.6);
          p('M-14-27L-7-34L-10-9L-13-5Z','#fff3d4');
          l('M-9-4L-1-2L9-6','#635778',1.8);
          at(0,-30,1,1.03-1.15*release+.27*bend,()=>{
            p('M-14-4L-13-18L-7-25L5-25L13-17L13-1L2 5L-8 4Z',stone(-14,-23,28),ink,2.6);
            p('M-12-17L-5-24L7-22L11-17L-2-19L-11-10Z','#fff3d9');
            l('M-10-4L3-3L8-6','#736075',1.6);
          });
        });
      });
      // 丸めた指が伸びると、爪側が向こうへ回り、指の腹が現れる。
      for(let i=2;i>=0;i--)at(i*34-44,-122,1,(i-1)*(.09+.095*release),()=>{
        const h=release*(59-(i-1)**2*17);
        const d=`M-17 5L-18 ${-35-h*.45}L-16 ${-61-h}L-6 ${-70-h}L10 ${-68-h}L19 ${-55-h}L17-7L10 3L0 6Z`;
        p(d,stone(-21,-56-h,42),ink,2.8);
        clip(d,()=>{
          p(`M-16 ${-61-h}L-5 ${-67-h}L-9 ${-10-h*.5}L-19 ${-21-h*.5}Z`,'#fff3d9');
          p(`M7 ${-72-h}L12 ${-27-h*.45}L2 7L25 9L21 ${-63-h}Z`,'#665d7c7d');
          if(release<1)at(0,-9-h*.35,[1,1-release],0,()=>{
            p('M-8 2L-11-16L-6-22L5-22L11-15L8-1Z','#ede3da','#7c6980',1.5);
            l('M-6-13L-4-17L3-17',white,1.7);
          });
          for(const y of [-49-h*.67,-29-h*.38])l(`M-15 ${y}l12 3 15-2`,'#61546f',2);
          if(detail)l(`M-4 ${-70-h}l4 7-5 6 1 6`,'#81718b',1.4);
        });
      });
      // 親指は掌側のふくらみを残し、先の関節から人差し指を放す。
      function thumb(){at(-39,-81,1,-.42*release+.14*m.attack,()=>{
        p('M16 12L-10 26L-35 5L-45-24L-41-41L-30-50L-9-48L3-33L0-21L14-11',
          stone(-43,-28,65),ink,3);
        p('M-33 4L-18 0L-10-20L-26-14L-41-25Z','#6e608778');
        l('M-38-31L-32-36L-17-35M-27-1L-8 15','#fff2d8',2.1);
        at(-23,-35,1,1.44-1.6*release,()=>{
          p('M-16 7L-18-22L-11-40L1-46L13-42L18-33L15 0L2 11',
            stone(-17,-43,39),ink,2.9);
          p('M-16-22L-10-37L0-43L6-39L-4-25L-10-3Z','#fff0d5');
          l('M-13 0L-4 3L10-2M-10-27L2-24L12-28','#665a75',2);
          l('M-9-5L0-4L12-9','#fff2dc',1.4);
        });
      });}
      thumb();
      p('M-56-59L-22-52L6-53L43-62L51-39L9-23L-32-25L-59-32Z',g(-54,-52,50,-42,'#524367','#8588a8','#49446d','#2c3256'),ink,3);
      for(const dy of [-3,20])at(0,dy,1,0,()=>l('M-55-54L-23-48L6-49L44-57',gold(-40,-59,12),5));
      jewel(-4,-39,1.45);
      l('M-44-24L-25-13L-30-5M34-24L30-15L38-9','#67536c',2.2);
    }
    if(linked)for(const side of [-1,1]){
      at(side*(54+19*release),0,[-side*.59,.59],0,()=>one(side));
    }else at(0,0,[m.a==='left'||o.left?-1:1,1],-.2*m.attack+.11*m.hit+.02*m.bob,()=>one(1));
  }
  add('yubikiri','ゆびきり',253,266,['left','linked','open'],'右手の原画を反転。小指でつないだ両手と、ひらいた掌。',hand);

  function mirrorMemory(b,m){
    const {p,l,e,g,r,at,rr}=b;
    if(m.a==='practice'){
      // ロッタの記憶。書きかけの同じ字の行。指の間からペン先を出す。
      at(-4,3,1,-.18,()=>{
        rr(-80,-67,147,163,4,g(-64,-74,24,87,'#674b6d','#d5956a','#ffdb96'),ink,3);
        for(let j=0;j<6;j++)for(let i=0;i<(j===5?3:6);i++){
          P.glyph(b.c,'ig',-61+21*i,-48+j*22,16,'#622e40',1.65,.4+j*.08);
        }
        at(8+4*sin(m.t*7),62+4*cos(m.t*7),1,0,()=>{
          p('M7-14Q11-37 30-105Q61-140 60-133L56-91L45-92L48-83Q28-46 7-14Z',g(13,-63,56,-54,'#ffd891','#ffedc3','#d16b41'),ink,2);
          l('M0 0L45-109','#5a323b',3);
          p('M-2-9L4-24Q17-23 23-15L51-8L99 44L61 73L30 17L8 4L13-5Z',g(19,-17,10,19,'#f8ac78','#ffdfae','#ae5c55'),ink,2);
          l('M8-20L18-7L12 1M15-20L27-9L24 2M27-12L37-4L37 5','#984948',1.45);
        });
      });
    }else if(m.a==='child'){
      // いろりと看板。髪のはねと同じ瞳で、小さな頃を描き分ける。
      rr(-74,-58,102,49,4,g(-70,-48,26,-8,'#6f3840','#a15942','#592d38'),ink,2.4);
      for(let i=0;i<3;i++)P.glyph(b.c,['ig','ak','ruf'][i],-54+31*i,-33,21,cream,1.8);
      p('M-76 72L-62 18L-28 19L-7 74Z','#432738',ink,3);
      for(let i=0;i<4;i++)at(-63+i*11,52,[.59,.6+.25*sin(i+m.t*4)],0,()=>{
        p('M1 10Q-17 3-7-14Q-2-17-2-40C23-22 21 3 1 10',g(0,-24,0,7,'#ef5d2d','#fec444','#ffdead'));
      });
      at(35,5+m.bob,1,0,()=>{
        p('M-23 36Q4 16 22 34L34 98H-37Z',g(-27,46,24,72,'#fcaf59','#b54230','#60273e'),ink,2);
        p('M-25-24Q-37-7-29 12Q-27 27-4 26L14 17L30-20Z','#ffc88a',ink,2);
        p('M-39-16L-32-36L-40-33Q-30-53 1-51Q-13-61-5-71Q-2-58 10-55Q15-68 30-65L19-51Q51-40 34-6L38-9L28 21L16 17L-2 30L1 9L-14-14L-16-7L-24-24L-37-9Z',
          r(-20,-43,58,'#f39541','#ad5426','#552842'),ink,2.4);
        e(-3,7,7,8,'#fca875',ink,1.5);
        b.eye(-22,-2,.73,m.close,'#9acf66');l('M-27 13L-22 13',ink,1.7);
      });
    }else if(m.a==='arrival'){
      Motion.draw(b.c,'nils',0,85,176,{raw:true,shadow:false,action:'smile',clock:m.t,t:m.u*6,gear:false,lod:2});
    }else if(m.finish){
      for(const [id,x,h] of [['lotta',-47,109],['fin',0,127],['nils',49,113]]){
        at(x,56,[.93,.94],0,()=>{
          Motion.draw(b.c,id,0,0,h,{shadow:false,raw:true,gear:false,mood:'smile',clock:m.t,lod:1});
        });
      }
    }
  }
  function mirror(b,m,o){
    const {p,l,e,g,r,at,pair,star,clip,gold,jewel,detail}=b;
    const dark=m.a==='dark', empty=m.a==='absent', warp=m.a==='warp'?sin(m.t*5):0;
    const ray=m.a==='copy'||m.attack>.2;
    const word=HV.WORDS[o.word]?.glyph?o.word:m.attack>.2?'tor':'lumi';
    pair(s=>{
      p('M50-71Q66-47 94-39Q92-18 110-6L107-2H73Q52-16 59-28L31-59Z',gold(48,-61,58),ink,3.2);
      p('M55-30L74-32L92-3L73-5Q55-18 55-30','#67384e');
      l('M68-37L83-24L82-14L93-7',cream,2.5);
      jewel(70,-31,.74);
    });
    at(0,-164,1,.022*warp+.054*m.hit-.045*m.attack,()=>{
      const frame='M0-144Q109-111 103-15L100 79Q94 131 0 146Q-94 131-100 79L-103-15Q-109-111 0-144Z';
      p(frame,g(-89,-108,73,113,'#c06c29','#ffea95','#b16c44','#824139','#ffdb6e','#6f333c'),ink,3.7);
      at(0,0,.96,0,()=>p(frame,g(0,-147,0,147,'#112549','#482847','#12385a'),cream,2.2));
      at(0,0,.87,0,()=>p(frame,gold(-52,-111,225),ink,2));
      const glass='M0-118C66-96 83-61 81-9L79 68Q74 104 0 117Q-74 104-79 68L-81-9C-83-61-66-96 0-118Z';
      p(glass,dark?deep:r(0,37,139,'#dcf8ef','#77cede','#3867a2','#392754'),ink,3);
      if(!dark){
        clip(glass,()=>{
          p('M-70 101Q-77-68 0-105Q88-60 69 96L51 102Q85-49 0-90Q-68-51-57 102Z','#b8f8fc48');
          if(!empty){
            if(m.a==='practice'||m.a==='child'||m.a==='arrival'||m.finish)mirrorMemory(b,m);
            else{
              for(let j=0;j<7;j++)at(0,-6,1,j*2*PI/7+m.t*.17,()=>{
                const x=warp*12;
                p(`M0-64Q${32+x}-31 0-11Q${-32+x}-31 0-64Z`,'#8445b63a','#e4fffec2',1.35);
                star(0,-71,4,cream);
              });
              if(ray)P.glyph(b.c,word,0,-7,71,cream,1.8);
              else{
                b.eye(-17,-6,1.27,m.close,'#ce8cf9');
                b.eye(17,-6,1.27,m.close,'#ce8cf9');
              }
            }
          }
          at(sin(m.t*1.7)*25,0,1,0,()=>{
            p('M-127 33L-7-141H16L-113 56ZM-88 46L50-145H59L-93 67ZM-73 134L82-54L95-53L-47 136Z','#f9ffff36');
            l('M-72 70L67-97','#dcffff8c',2.5);
          });
        });
        if(m.finish)l('M-21 74Q0 92 21 74','#644066',3.6);
      }
      pair(s=>{
        p('M83-55Q139-81 112-6L118-13L98 41Q109 70 87 98Q100 73 77 62Q96 46 90 28L110-24L91-2Z',gold(100,-59,134),ink,2.8);
        p('M103-25Q113-54 122-49Q133-22 107 9L111-13L95 11Z','#784238',ink,1.8);
        l('M41-120Q101-85 92-21Q92 34 91 68M91 74Q74 115 32 118','#f3be6a',2.1);
        for(let i=0;i<4;i++)e(92,8+i*13,2.3,2.3,cream);
        jewel(101,8,.98);jewel(63,-89,.76);
        p('M0 128Q26 105 55 118Q78 121 90 87C94 118 52 145 25 132L12 146Z',gold(52,99,42),ink,2);
        l('M11 129Q63 143 84 107',cream,2);
        if(detail)for(let i=0;i<5;i++)at(0,-13,1,.15+i*.132,()=>e(0,-115,2,3,cream));
      });
      jewel(0,130,1.65);
      // 七つの窓を想起させる透かし彫り。
      for(let i=-3;i<=3;i++)at(0,0,1,i*.221,()=>{
        const k=i===0?1.2:i%2?.7:.87;
        at(0,-129,k,0,()=>{
          p('M0-21Q23-1 0 16Q-23-1 0-21Z',gold(1,-18,32),ink,2.1);
          jewel(0,-1,1);
        });
      });
    });
  }
  add('kagami','鏡',268,337,['copy','warp','child','practice','absent','dark','arrival'],'七つの透かし彫り。鏡面の記憶と曇りを差し替える。',mirror);

  // 二本のおさげは、編んだ細い枝の束。一度ころがっても手掛かりは消さない。
  function snow(b,m){
    const {p,l,e,r,g,eye,at,pair,clip,detail}=b;
    const large=m.a==='grown'?1:m.a==='roll'?smooth(m.u*1.33):0;
    const tumble=m.a==='roll'?smooth((m.u-.11)/.65):m.a==='attack'?smooth((m.u-.16)/.6):0;
    function hairpin(x,y,k=1,rot=0){
      at(x,y,k,rot,()=>{
        p('M-13-3Q-9-12 0-2Q10-12 13-4L11 5Q5 6 0 3Q-6 8-12 6Z',g(0,-7,3,6,'#7bf1fb','#228ee7','#334290'),blue,1.9);
        l('M-8-3L-1 1L9-2','#edfdff',1.3);
        e(0,0,3,4,'#3095df',blue,1.3);e(-1,-2,1,1,white);
      });
    }
    if(m.a==='melt'){
      p('M-99-6Q-93-30-62-23Q-45-52-12-45Q12-65 51-33Q91-33 103-8Q52 4-99-6Z',g(0,-51,0,-2,white,'#cceaff','#98b2d4'),blue,2.4);
      hairpin(-20,-17);hairpin(23,-32,.94,.17);
      return;
    }
    function twig(x,y,s){
      at(x,y,[s,1],s*(.15*m.bob+.32*m.attack),()=>{
        const lines=['M-9 26Q15 3 40-11L49-26','M27-2L29-23L25-31','M39-10L54-8L61-15'];
        for(const d of lines)l(d,ink,8);
        for(const d of lines)l(d,'#8a4a39',4);
        l('M9 9L27-4L25-26M39-14L48-24','#eaa06b',1.7);
        e(30,-9,4,3,'#d7edfb',blue,1.2);
      });
    }
    function braid(s){
      const swing=m.bob*.11+(m.attack+m.hit)*.36;
      at(37,-32,[s,1],s*swing,()=>{
        l('M-3 3Q22-33 41-5L53 21',ink,15);
        l('M-3 3Q22-33 41-5L53 21','#a65d3a',11);
        for(let i=0;i<6;i++){
          const a=-.89+i*.39;
          at(24+25*sin(a),9-25*cos(a),1,a,()=>{
            p('M-10-3Q0-10 11-1L-1 3Q-8 3-10-3Z',g(-8,-5,4,2,'#efb472','#744137'),ink,1.4);
            p('M-10 0Q-2-3 6 3L2 7Q-6 7-10 0','#975134',ink,1.2);
          });
        }
        for(let i=-1;i<=1;i++)at(52,16,1,i*.44,()=>{
          l('M0 0Q0 13 8 25L7 31',ink,6);l('M0 0Q0 13 8 25L7 31','#ae693f',3);
        });
        hairpin(52,15,.81,-.24);
      });
    }
    const mag=1+.13*large;
    // 底面と頭の両端のうち、最も地面に近い点を回転中の支点にする。
    const angle=-PI*2*tumble;
    const depth=max(84,
      104*cos(angle)+58*Math.abs(sin(angle)),
      58-42*cos(angle),
      -83*cos(angle)+85*Math.abs(sin(angle)),
      108*Math.abs(sin(angle))+12*cos(angle));
    at(-18*m.attack+9*m.hit,-(depth+4)*mag,[mag,mag],angle,()=>{
      at(0,108,1,0,()=>{
        twig(-56,-94,-1);twig(55,-94,1);
        const body='M-61-7C-82-15-89-50-80-86Q-68-129-22-143Q28-156 59-122Q98-81 81-33Q76-5 55-3Q-11 6-61-7Z';
        p(body,r(-34,-98,131,'#fffff4','#ecfbff','#b3d8ee','#829fce'),blue,2.7);
        clip(body,()=>{
          p('M-83-93Q-20-59 58-96L70-117H-77Z','#5c83bc60');
          p('M-86-65Q-85 6 24-19L9-13Q52-9 73-43L67-28L83-30L63 3H-87Z','#668ac061');
          if(detail)for(let i=0;i<58;i++)e(cos(i*7.2)*74,-69+sin(i*33)*55,i%3+1,1.4,i%2?'#739cc348':'#ffffffcf');
        });
        hairpin(-3,-87,1.17,.1);hairpin(-2,-28,.94,-.08);
        at(-8,-54,1,-.08,()=>{
          b.c.font=P.font(19,800);
          b.c.textAlign='center';
          b.c.fillStyle='#fffefa';b.c.fillText('火、見た？',1,1.7);
          b.c.fillStyle='#5f799d';b.c.fillText('火、見た？',0,0);
        });
        at(-7*m.hit,-150+4*m.bob+6*m.hit,1,-.11+.06*m.bob-.21*m.prep-.12*m.hit,()=>{
          for(const s of [-1,1])at(0,0,[s,1],0,()=>braid(1));
          const head='M-60-9Q-52-63-4-59Q45-64 54-24Q75 12 43 37Q23 54-22 47Q-70 42-60-9Z';
          p(head,r(-18,-24,85,'#fffff3','#e7f6ff','#bbddff','#8d9fcb'),blue,2.5);
          l('M-48-28Q-40-51-15-52M-55-11L-53-16',white,3.2);
          for(const s of [-1,1]){
            e(s*33,11,12,6,'#f3a4a582');
            eye(s*21,-8,1.1,m.close||m.finish,'#6899bb');
            l(`M${s*14}-24l${s*15} ${m.attack>0?-7:6}`,'#6a4a4b',3.5);
          }
          for(let i=-2;i<=2;i++){
            e(i*10,28-i*i*1.6,3.1,2.6,ink);
            e(i*10-1,27-i*i*1.6,.94,.94,'#e6d5bd');
          }
          p('M5 3Q2-4-6-1L-42 6Q-8 19 2 15Q7 10 5 3Z',g(0,0,-1,16,'#ffca54','#f68823','#b44928'),'#903e31',1.9);
          l('M-18 2L-19 6M-10 14L-10 10','#b36326',1.6);
        });
      });
    });
  }
  add('korobi','ころび雪だるま',282,271,['roll','grown','melt'],'雪を巻き込んで育つ。おさげ、青い留め具、胸の字。',snow);

  function lake(b,m){
    const {c,p,l,e,g,r,at,clip,star,eye,detail,jewel}=b;
    const dive=m.a==='dive'?m.pulse(.02,.52,.97):m.a==='shadow'?1:0;
    const tide=sin(m.t*3), fin=sin(m.t*4+.8);
    function fan(x,y,k,rot){
      at(x,y,k,rot,()=>{
        const d='M0 0Q27-78 97-86L75-61L96-72Q82-39 62-27L74-26Q36-13 21 0Z';
        p(d,g(83,-97,30,-7,'#fff0a4','#82ede7','#2a9db2','#32557a'),blue,2.8);
        l('M3-5Q32-62 91-83M8-6Q43-51 75-59M14-3L62-28M21-2L62-20','#40718f',2);
        l('M10-9Q45-66 86-79M22-15L75-50','#ceedfb',1.6);
        for(let i=0;i<4;i++)e(46+i*5,-55+i*8,3.4,2.4,'#fffbea',null,0,-.8);
      });
    }
    function scales(body,x1,y1,n,k){
      if(!detail)return;
      clip(body,()=>{
        at(x1,y1,k,0,()=>{
          for(let i=0;i<n;i++)for(let j=0;j<8;j++)at(i*19-9*(j%2),j*15,1,-.12,()=>{
            p('M-12-7Q-10 3 0 8Q8 6 12-7Q0 2-12-7Z','#15335a77');
            l('M-9-3Q-3 6 1 6Q6 4 9-2','#aefaf7a1',1.3);
          });
        });
      });
    }
    // 沖から戻る位置にだけ水中の影を描く。通常の足元影には使わない。
    e(1,-20,154,17,'#81f2fb41','#80f7ec',1.8);
    if(dive>.08){
      c.save();c.globalAlpha*=dive;
      at(18*tide,-27,[1,.57],-.03,()=>{
        p('M-128 0Q-63-51-9-39Q57-27 81-5L121-31L113 5L127 30L74 8Q-18 53-119 14Z','#153654cf','#6bf6fb',1.6);
        p('M-26-20L-6-51L24-24M-33 16L11 45L9 15','#273b6499');
        e(-94,-3,6,5,'#bfffee');
        l('M-108-10Q-43-41 8-26M48-8L65 1L108-19','#a5fbfa88',2.5);
      });
      c.restore();
    }
    if(dive<1){
      c.save();c.beginPath();c.rect(-240,-409,480,391);c.clip();
      at(0,324*dive,1,0,()=>{
        // 背びれを胴の裏側へ。尾を最後まで見せる。
        fan(71,-62,.91,.14*fin-.15);
        fan(80,-53,.76,.17*fin+.43);
        const body='M-125-11C-145-73-79-112-18-73Q55-30 57-87Q85-97 99-60Q106-12 56 3H-87Z';
        p(body,g(0,-99,1,-8,'#86fff3','#46c3c2','#176388','#23395d'),blue,3);
        scales(body,-132,-101,15,.92);
        const neck='M-4-8C-28-69 11-80-13-124C-33-157-85-125-90-174L-71-215Q37-212 59-137C90-39 43-40 69-7Z';
        for(let i=0;i<5;i++)fan(43+i*4,-145+i*22,.41-.045*i,.28+.18*fin);
        p(neck,g(-48,-86,62,-105,'#286593','#42c2c6','#167794','#20355f'),blue,3);
        scales(neck,-84,-216,10,1.01);
        const belly='M-89-170Q-78-126-27-134C28-138-47-62-9-10L25-4C6-41 65-129 9-166Z';
        p(belly,g(-72,-146,26,-49,'#8094a3','#f7ead5','#e8eacc','#9bbfc8'),blue,2);
        clip(belly,()=>{
          for(let i=0;i<10;i++)at(-3,-157+16*i,1,.03*i,()=>{
            l('M-37-2Q13 8 50-14','#55698a',1.95);
            l('M-35 1Q11 10 43-6','#fff5d9',1.7);
          });
        });
        fan(36,-90,[.77,.8],.97-.19*fin-.26*m.attack);
        at(-54-12*m.attack+12*m.hit,-187+tide*5+14*m.attack+12*Number(m.rest),1,-.05*tide-.19*m.attack+.16*m.hit,()=>{
          fan(31,-13,.86,.04+.09*fin);
          // 雪色の枝角は片側を短く。奥の角と手前のたてがみを離す。
          for(const i of [-1,1])at(i*26,-44,[i*.74,.84],i*.08,()=>{
            const horn='M-7 0Q4-28 28-41L32-62L39-57L36-44L60-50L75-69L72-55L88-59L65-38L36-26L20-4Z';
            p(horn,g(36,-68,19,4,'#fffdd2','#e9b768','#fff9bf','#78959d'),blue,2.8);
            l('M5-7Q16-35 49-41L64-43','#fffce9',2.5);
          });
          p('M18-40Q73-57 92-22L81-25L106-7L95-6L108 8L91 6L97 17Q59 17 31 9Z',
            g(45,-25,70,13,'#fff4ca','#82ecdf','#288aab'),blue,2.6);
          fan(48,-17,.64,.74+.14*fin);
          const head='M-86-4Q-65-14-55-42Q-31-68 5-58L18-66L15-54Q58-50 55-8L69-14L64 1L80 7Q59 34 34 30Q-5 55-71 36Q-105 26-86-4Z';
          p(head,r(-36,-41,101,'#c9fbef','#5cc8c6','#177890','#1e426b'),blue,3.2);
          p('M-82-5L-51-11L-33-4L-10 7L14 1L10 10L49-1L34 9L60 6Q33 42-46 32Q-79 36-95 13Z','#d1eee0');
          p('M-50-34Q-33-49-14-49L-28-41L-2-42L-9-34L15-37L-9-26L-14-27L-21-21L-38-22Z','#e4fff3');
          eye(-26,-14,1.58,m.close||m.finish,'#ffc03e',true);
          l('M-48-30Q-24-25-9-39L12-44',blue,4.5);
          l('M-47-33Q-24-29-11-42L7-45',cream,2.2);
          e(-75,5,6,3,blue);e(-79,1,3,2,white);
          at(-6,19,1,-.21*m.attack,()=>{
            p('M-80-1Q-58 9-20 6L5-6Q-13 24-62 22Q-79 21-80-1Z',g(-61,1,-52,25,'#f7d4b3','#fff7c9','#9cbcb3'),blue,2.1);
            l('M-73 11Q-44 20-17 8','#bbc2ad',1.8);
          });
          // 沖で見えるうろこの印。硬い顔のうろこは腹側のうろこより強く縁を取る。
          for(let i=0;i<3;i++)at(23+i*10,-21+i*5,1,-.39,()=>{
            p('M-7-7Q-10 1 0 11Q9 7 9-6Q0-9-7-7Z',g(1,-7,2,11,'#245585','#0aa0ac','#eeffed'),'#e4f7f2',1.55);
            e(-1,-3,2,1.4,white);
          });
          star(22,-25,4,white);
          for(const [s,k,y] of [[-1,.48,8],[1,.86,13]])at(-66,y,[s*k,k],.11*fin,()=>{
            const w='M1 0C14 35 79-2 88 45C93 83 52 72 63 53';
            l(w,blue,6);l(w,'#ffe4a6',3);e(64,52,4,6,cream,blue,1.4);
          });
          jewel(-8,-57,.82);
        });
      });
      c.restore();
    }
    for(let i=0;i<4;i++)at(-15+i*12,-18+i*2,[1-i*.16,1],0,()=>{
      l(`M-147-7Q-88 ${17+m.bob*3} 10 13T131-3`,i%2?'#aaffff':'#357795',i%2?2:3);
    });
  }
  add('nushi','湖の主',356,309,['dive','shadow'],'背びれ、ひげ、青緑のうろこ。潜ると氷の下に魚影が残る。',lake);

  // 行き先を忘れた風。翼にも顔にも見える風紋のすき間を、雪が通り抜ける。
  function gale(b,m){
    const {c,p,l,g,e,r,eye,star,flake,at,pair,detail}=b;
    const gust=m.a==='gust'?(.73+.23*m.bob):m.attack, lit=m.a==='lit';
    const t=m.t*(m.rest?.21:1)+gust*.63;
    const sky='#425584', edge='#7ff6f6', sun=lit?'#ffe16a':'#a9fbff';
    const frost=g(-122,-110,77,58,white,'#c8f7fa','#8ad4e9','#677cc3','#413271');
    // 暴れると輪をほどいて広がり、決着で一筋のそよ風になる。
    function stream(x,y,k,direction,i){
      const a=sin(t*2.1+i);
      at(x,y+a*7,[direction*k,k],a*.12-.08*direction,()=>{
        const ribbon='M-118 21C-62 43 106-45 87-62Q79-68 69-50Q75-86 98-71C149-21-112 57-129 11Q-100 21-71 11Q-88 24-118 21Z';
        p(ribbon,g(-45,-35,30,20,'#c8fafa80',sun,'#fefeff','#93bfde'),sky,1.8);
        l('M-111 22Q-47 39 71-30Q117-56 89-71',white,2);
        l('M-114 35Q-34 52 88-28','#a9fff5',1.65);
        l('M54-47C108-141 186-42 83 1',edge,2.4);
        star(74,-35,5+a*2,white);
      });
    }
    at(0,-25,1-.36*m.end,0,()=>stream(2,-29-23*m.end,.73,-1,1));
    c.save();c.globalAlpha*=1-m.end;
    at(-10*gust+17*m.hit,-163+9*m.bob+22*m.prep+23*m.hit+20*Number(m.sleep),
      [1+.075*gust,1-.15*m.prep+.05*gust],.16*m.hit-.08*m.prep,()=>{
      stream(8,61,1.06,1,1);
      stream(-13,-44,1,-1,3);
      const coil='M3 129Q-76 112-35 70L-56 78Q-52 54-11 52C-65 49-135 7-90-44Q-68-68-45-58Q7-127 67-64C137-39 119 41 52 45Q68 51 86 34C82 88-69 58 3 129Z';
      p(coil,g(14,-95,7,134,'#b1eaff','#6889c2','#374780','#70cef2','#caf7fe'),blue,3);
      l('M-13 113Q-52 73 0 78T70 56M94-42Q116 17 32 23M-70 17Q-102-35-57-44','#89e4f8',4);
      e(1,17,81,82,r(1,17,81,lit?'#fff7af':'#cffeff',lit?'#ffc53199':'#50c9f480','#4b9def00'));
      at(-3,25,1.2,t*.85,()=>flake(0,0,1.88,sun));
      // まゆの風切り羽は、先端にいくほど動きを遅らせる。
      at(-15*gust,-51+4*sin(t*3),1,-.1*gust,()=>{
        p('M-80-11C-67-80 61-74 80-11Q69 50 0 59Q-59 54-80-11Z',r(-24,-18,81,'#70b7d7','#486296','#2d285f'),blue,2.8);
        pair(s=>{
          for(let i=2;i>=0;i--)at(18,13-i*8,[1-i*.13,.84],.45-i*.42+.085*sin(t*4+i*.49+s*.2)-.15*gust,()=>{
            const plume='M-19 31C-2-34 96 9 128-53Q134-9 100 7L118 6Q91 37 51 26L62 38Q31 38 23 28L26 40Q5 23-19 31Z';
            p(plume,frost,sky,2.4);
            p('M-3 11C26-15 99 14 124-44Q111-4 85-2L89-7Q57 7 38 4L43 1Q17 2-3 11',white);
            l('M10 19Q29 7 77 15L69 9Q102 14 117-12','#4085ae',1.9);
            l('M11 22Q42 12 68 19','#cbfafd',2);
          });
          p('M2 7Q8-17 73-10Q50-1 65 17Q57 41 10 39Z',g(2,12,60,22,deep,'#264574','#4a81ac'));
          eye(31,18,1.39,m.close,lit?'#ffc139':'#80ffff');
          p('M7 7Q24-18 65-13Q55-5 40-2Q14-3 7 7Z',sun,sky,1.3);
          l('M19 39Q40 49 68 21M48 41L59 34',sun,2.4);
        });
        p('M0-72C-15-53-2-52-31-34Q-1-33 0 28Q7-30 29-35C9-34 5-53 0-72Z',g(-16,-47,11,-4,white,sun,'#539acb'),sky,1.8);
        flake(0,-29,1.4,white);
      });
      stream(0,61,1.11,1,6);
      if(detail)for(let i=0;i<19;i++){
        const a=t*(1+i%4*.13)+i*2.4, x=sin(a)*(117+18*cos(7*i)), y=cos(a)*51-45*sin(i)+48;
        if(y>-17||Math.abs(x)>70)at(x,y,.4+.12*(i%5),a,()=>i%3?e(0,0,3,3,white):flake(0,0,.71));
      }
    });
    c.restore();
  }
  add('fubuki','はぐれ吹雪',344,319,['lit','gust'],'名のない風。吹雪のすき間に灯りを受けると、雪の芯が金色に変わる。',gale);

  // ミケと同じ緑の瞳。三匹は額の分け目、耳の黒斑、尾の縞でも判別できる。
  const kittenCoats=[
    ['#eda457','#c55737','#d57436','#be6336'],
    ['#686287','#413559','#514365','#302945'],
    ['#e69555','#9e483e','#433957','#5a4159']
  ];
  function kitten(b,m,n){
    const {p,c,g,r,at,l,clip,e,eye}=b;
    const [a,z,ear,stripe]=kittenCoats[n];
    const lit=m.a==='lit', call=m.a==='call'?m.pulse(.085,.3,.66):0;
    const sniff=m.a==='sneeze'?m.pulse(.03,.23,.4):0;
    const sneeze=m.a==='sneeze'?m.pulse(.3,.39,.59):0;
    const stretch=m.a==='float'?1:0, curl=m.sleep?1:0;
    const paw=m.attack+.73*m.end+.33*stretch;
    const fur=g(0,-27,0,-3,'#c89087','#fff6dd','#dcafac'), light=lit?'#ffff98':'#fffdf0';
    const coat=g(-12,-17,16,-2,a,z,stripe);
    at(m.hit*5,-stretch*(19+3*sin(m.t*2)),[1,1-m.hit*.09+sniff*.023-.03*sneeze],-.09*m.attack,()=>{
      // 尾の根元は腿の中に隠す。
      at(13,-10,1,.14*sin(4*m.t+n)+.27*curl,()=>{
        const tail='M-1 8C13 11 31-4 23-16Q16-25 12-18C10-14 21-8-3-4Z';
        p(tail,coat,ink,1.45);
        clip(tail,()=>{
          p('M10-18Q16-22 22-8L31-25H13Z',light);
          l('M9-9L31-6M9-4L18 8',stripe,3.9);
          l('M19-17Q28-12 18-3','#fff4bb88',1.8);
        });
      });
      // 後脚、胸と前脚。片手をあげて返事をする。
      p('M-15-33C-21-29-24-14-20-5Q-17 2 1-1Q23 2 23-13L18-35Z',coat,ink,1.5);
      at(13,-9,1,-.17,()=>{
        e(1,0,9,8,coat,ink,1.15);
        e(-1,5,7,4,fur,ink,1.15);
        l('M-5 7L-5 6M-2 8L-2 6',z,.8);
      });
      p('M-17-31Q-20-20-15-11L-15-15Q-9-3 2-5L0-8Q10-7 11-14L14-13L12-31',fur);
      // 寄り道の呼び分け。コイシは丸い斑、コショウは胸と額に胡椒の粒。
      if(n===1){
        e(15,-12,4.8,3.7,'#b8b6c8',stripe,1,-.4);
        e(19,-17,2,1.5,'#dad7e7');
      }
      if(n===2)for(const [x,y,r] of [[-4,-10,2],[1,-14,1.8],[3,-9,1.3],[17,-12,2.2]])e(x,y,r,r,'#2c1f31');
      for(const s of [-1,1])at(s*8-4,-18,[s,1],s===-1?paw*1.3:-stretch*.49,()=>{
        p('M-6-4L-5 14Q-5 19 2 18Q9 18 6 12L5 0',fur,ink,1.2);
        l('M-1 17L-1 15M2 17L2 15','#9e6a6d',.8);
        if(s===-1&&paw>.35){
          e(0,12,2.6,2,'#e0808c');for(let i=-1;i<=1;i++)e(i*2.55,15.33,1,1,'#e0808c');
        }
      });
      at(-4-m.attack*3,-38+m.bob*.98+curl*5+7*sneeze-3*sniff-3*call,
        1,.056*sin(2*m.t+n)+sniff*.16-.08*sneeze-.13*m.end,()=>{
        const head='M-27-6Q-23-23-4-21Q19-24 25-6L30-5L28-2L32-3Q31 4 27 5L30 6Q26 14 20 15C12 23-14 24-23 14L-22 15Q-29 13-32 8L-29 8Q-33 6-33 0L-29 1L-32-4Z';
        const wool=lit?r(0,-9,32,white,light,'#ffa341'):r(-8,-6,32,white,light,'#ddb5ae');
        for(const s of [-1,1])at(18*s,-10,[s,1],m.rest?.52:.08*sin(6*m.t+s)+.32*sneeze,()=>{
          p('M-13-7Q0-22 10-25Q16-17 9 6L-7 6Z',s<0?a:ear,ink,1.5);
          p('M-6-6Q4-18 9-19Q11-9 7 0L5-4L4 1Z',g(0,-21,0,0,'#bc5663','#ffab94','#ffdcaf'),'#773f51',1);
          l('M2-4L2-9 5-6 7-10 8-4',light,1.3);
        });
        p(head,wool,ink,1.5);
        clip(head,()=>{
          p('M-31-3Q-14 4-8-4Q-6-12-1-21Q-3-1 9 4L25 0L39 1L25-30H-35Z',g(-3,-23,1,4,a,z));
          p(n===2?'M0-22L24-23L35 3Q24 12 9 6L10 3Q1-6 0-22Z':'M6-22L16-22L11-12Z',ear);
          l('M-17-20L-14-13M-10-22L-9-16',stripe,2.4);
          p('M-25-13Q-17-22-2-18L-9-15L-12-16Q-19-16-25-13','#ffeded6e');
          l('M-31 1Q-25 0-22 3M24 3L30 1',stripe,2);
          if(n===1){
            e(-14,-12,6.2,4.1,'#a7a1bf','#3d354d',.85,-.25);
            e(-6,-15,3.2,2.5,'#c8bfd2','#3d354d',.8,.5);
            e(12,-11,4,3.2,'#999bb9');
          }
          if(n===2)for(const [x,y,r] of [[-19,-9,2.1],[-12,-13,3],[-6,-8,1.8],[-2,-15,1.5],[9,11,1.9],[15,14,1.4],[-16,12,2.1]])e(x,y,r,r,'#24172c');
        });
        const shut=m.close||sneeze>.23;
        for(const s of [-1,1]){
          eye(13*s-2,1,.75,shut,'#45c484',true);
          at(19*s-1,8,[s,1],0,()=>{
            e(-5,0,5,2.7,'#ff857755');
            l('M0 0Q9-3 16-2M-1 2Q9 1 16 5','#774961',.81);
            e(1,1,.7,.7,ink);e(3,3,.6,.6,ink);
          });
        }
        p('M-6 5Q-4 3-1 5Q-3 10-6 5','#ff9992',ink,1);
        const yawn=call+sneeze*.66+m.end*.49;
        if(yawn>0)at(-3.5,10,[1,yawn],0,()=>{
          p('M-4 0Q-4 9 0 9T4 0Z','#673348',ink,1.2);
          e(0,6,2.7,1.75,'#ff9992');
        });
        l('M-3.5 7V9Q-7 12-9 9M-3.5 9Q0 12 2 9',ink,1.18);
      });
      if(lit)e(0,-37,40,40,r(0,-37,40,'#ffffff00','#ffe2602a','#ffdd0000'));
    });
  }
  ['茶と白','すみれと白','三毛'].forEach((coat,i)=>{
    add('kitten'+(i+1),['コケ','コイシ','コショウ'][i]+'（ミケの子）',46,34,['call','sneeze','lit','float'],
      '親譲りの緑の目。'+coat+'の子。'+['まるくなると苔玉。','誰の名でも返事をします。','返事のかわりにくしゃみをします。'][i],(b,m)=>b.at(0,0,[.48,.45],0,()=>kitten(b,m,i)));
  });

  // 第一章のツノウサギを原寸で参照。走り・跳躍の支点と着地は Atlas に任せる。
  function bunny({c,at,l,e},m,o){
    const u=m.a==='attack'?m.u:0;
    const hop=u>.13&&u<.9?32.5*sin(PI*(u-.13)/.77):0;
    const scale=125/497;
    const sink=m.a==='attack'?m.pulse(0,.12,.26)+m.pulse(.72,.89,1):0;
    const pose=fn=>at(7*m.hit,-hop,[1,1+.012*m.bob-.05*m.hit],.08*m.hit,fn);
    let stencil;
    pose(()=>{
      Atlas.draw(c,'usagi',0,0,125,{lod:o.lod??2,acting:{phase:u,t:m.t}});
      // 角と宝石、瞳の色はそのままにするため、原画と同じ位置で型を採る。
      at(0,0,[scale*(1+.057*sink),scale*(1-.115*sink)],0,()=>{
        stencil=c.getTransform();
      });
      if((m.close&&u===0)||m.finish)at(0,0,scale,0,()=>{
        for(const [x,s] of [[-120,.67],[-20,1]])at(x,-211,[s,1],0,()=>{
          e(0,1,29,35,'#ffefce');l('M-25-5Q-2 20 23-6',ink,6);
        });
      });
    });
    return {stencil,closed:(m.close&&u===0)||m.finish};
  }
  add('snowUsagi','冬毛のツノウサギ',110,125,[],'第一章と同じ形と蹴り出し。毛並みが冬の白に変わる。',bunny);

  // 本編の戦闘時に対する左右反転。Motion の同じ手・武器・まばたきの原画を使う。
  for(const [id,key,name] of [['fin','mirrorFin','フィン'],['lotta','mirrorLotta','ロッタ'],['nils','mirrorNils','ニルス']]){
    const d=Folio.data[id], h=265*d.scale;
    add(key,'鏡の中の'+name,Math.round(h*d.width/1000),Math.round(h),[],
      '戦闘時の'+name+'を反転し、明暗だけを映す。',({c},m,o)=>{
        const ready=id==='nils'?'idle':'ready';
        const action=o.smiling?'idle':m.a==='hit'?'hit':m.a==='attack'?(id==='lotta'?'raise':'cast'):m.finish?(id==='nils'?'smile':'joy'):m.rest?'idle':ready;
        c.save();
        c.globalAlpha*=1-.59*m.end;
        const motion=Motion.draw(c,id,0,0,h,{raw:true,shadow:false,action,
          clock:m.t,t:6*m.u,amount:1,state:m.sleep?'sleep':'none',lod:o.lod??2,face:id==='nils'?1:0,
          expression:o.smiling?{from:'laugh',to:'laugh',weight:1}:undefined});
        c.restore();
        return motion; // 戦いでは鏡のフィンの杖先と両目も使う
      });
  }

  // 私有の二面を全個体で使い回す。周囲を染めず、半透明の縁は元のアルファに戻す。
  let sheets;
  function tint(c,d,hue,ice,paint){
    if(!sheets)sheets=Array.from({length:2},()=>{
      const a=document.createElement('canvas');a.width=a.height=896;
      return a.getContext('2d');
    });
    const [src,out]=sheets, q=c.getTransform();
    const w=d.w+d.h*.83, h=d.h*1.61;
    const k=min(895/max(w,h),max(1.25,Math.hypot(q.a,q.b)*1.2));
    const W=Math.ceil(k*w),H=Math.ceil(k*h),x=W*.5,y=H*.82;
    src.clearRect(0,0,W+2,H+2);
    src.save();src.translate(x,y);src.scale(k,k);
    let maskData;
    try{maskData=paint(src);}finally{src.restore();}
    out.save();
    out.clearRect(0,0,W+2,H+2);
    out.beginPath();out.rect(0,0,W,H);out.clip();
    out.drawImage(src.canvas,0,0,W,H,0,0,W,H);
    out.globalCompositeOperation='color';out.fillStyle=hue;out.fillRect(0,0,W,H);
    if(ice){
      const sheen=out.createLinearGradient(0,H*.18,W,H*.72);
      for(const [stop,col] of [[0,'#459bee22'],[.34,'#efffff66'],[.345,'#baffff04'],[.51,'#268cdb27'],
        [.515,'#eaffff99'],[.6,'#eaffff66'],[.61,'#88edff11'],[1,'#00bdff20']])sheen.addColorStop(stop,col);
      out.globalCompositeOperation='source-over';out.fillStyle=sheen;out.fillRect(0,0,W,H);
    }
    out.globalCompositeOperation='destination-in';out.drawImage(src.canvas,0,0,W,H,0,0,W,H);
    if(maskData?.stencil&&!ice){
      out.save();
      out.setTransform(maskData.stencil);
      const jewel=P.path('M-101-411Q-109-369-109-292L-116-281L-104-262L-80-247L-53-268L-55-291Q-75-353-101-411Z');
      const mask=new Path2D(jewel);
      for(const [x,y,w,h] of (maskData.closed?[[-94,-181,9,6]]:[[-120,-211,16,25],[-22,-211,23,27],[-94,-181,9,6]])){
        mask.moveTo(x+w,y);mask.ellipse(x,y,w,h,0,0,PI*2);
      }
      out.clip(mask);out.resetTransform();
      out.globalCompositeOperation='source-over';
      out.drawImage(src.canvas,0,0,W,H,0,0,W,H);
      out.restore();
    }
    out.restore();
    c.drawImage(out.canvas,0,0,W,H,-x/k,-y/k,W/k,H/k);
    if(maskData?.pts)return maskData;
  }
  function draw(c,id,t=0,action='idle',options={}){
    if(id==='kitten')id='kitten'+(1+(options.index??((options.look??1)-1)));
    const d=painters.get(id);
    if(!d)throw RangeError('生き物の原画を確認 '+id);
    const ice=action==='ice'||!!options.ice;
    const hue=ice?'#299eee':id==='snowUsagi'?'#b6d3ee':id.startsWith('mirror')?'#aaaaaa':null;
    const m=motion(ice?.36:t,action,ice?{...options,phase:0}:options);
    function paint(ctx){
      ctx.lineCap=ctx.lineJoin='round';
      return d.paint(studio(ctx,options),m,options);
    }
    c.save();
    try{
      if(hue)return tint(c,d,hue,ice,paint);
      return paint(c);
    }finally{c.restore();}
  }
  return {list,draw};
})();
