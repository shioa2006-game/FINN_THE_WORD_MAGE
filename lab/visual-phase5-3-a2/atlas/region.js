/* 冬の地方図と DEC-126。見本の開放状況は差し替え可能。保存・地図操作は扱わない。 */
((A,H)=>{
  'use strict';
  const P=H.pen,{p,e,at,star,lg,rg,glow,rr}=P, M=H.mapArt;
  const ink='#312948', gold='#ffdc84';
  const all=A.places={
    village:['ミルデ村',108,432,108,350,153,103],
    court:['中庭',455,294,455,227,146,92],
    hall:['大広間',455,147,455,71,194,102],
    class:['ウル語教室',275,147,275,78,147,89],
    library:['大図書館',635,294,635,222,150,95],
    greenhouse:['大温室',260,294,260,225,161,92],
    lounge:['談話室',635,147,635,78,147,89],
    hill:['風車の丘',276,433,276,361,139,84],
    town:['ソルベリの町',461,463,461,384,182,99],
    forest:['シダルの森',659,449,659,375,166,92],
    gorge:['石橋の谷',836,351,818,272,146,91],
    ruin1:['しずかな書庫',871,199,871,140,156,76],
    ruin2:['名のない間',882,55,882,107,54,50],
    tower:['名の塔',513,147,455,48,36,60],
    lake:['みずうみ',150,210,150,170,210,120]
  };
  // 同じ筆と勾配を使い、地形の色だけを変える。共用のペンや試し描き先には書き込まない。
  const pigments=new Map();
  function swap(src,dst){
    const colors=dst.split(' ');
    src.split(' ').forEach((k,i)=>pigments.set('#'+k,'#'+colors[i]));
  }
  swap('ffedbc ffe5a9 fce4b3 dba980 a68e76 7b6b85 8c7e8c 788479 ffe3aa fff9df ffeac084 f5dfa5 ffefc4aa',
       '8cc5f9 f6e8e1 ffffff c8dff5 a0b6ce 615a87 797eae 788dae f4fcff ffffff d8eeff80 f9fdff e6ecffaa');
  swap('82a378 aec578 e1d788 707f5d dcdc83 afc16c 94ad5d 879559 eee799 c4d476 9db85e 81934d',
       '86adcd c3dbfa ebecff 5e79a1 fcfbff c5e5fa 96b8dc 8c9dce fffbfa c7d9f2 8eacce 7a90b2');
  swap('feeb96 d4d878 dcd17a a5a359 f6ec98 c7d575 96b45d 99a157 eee084 c4c762 719450 a0a058',
       'fffefa d3eafa b4d4e7 93a7ce ffffff cadeff a3c2de 818cb2 fafbff c7def0 8eabc9 8a9eba');
  swap('7c9b61 c4ce78 98ba66 7f854b fff5a937 497c4122 6b883eb0 fff8be d58144 ffec9f88 fff7b62c 4983421c',
       'adc6e0 eef9ff cbe0f1 7e92af ffffffbf 577dab2e 728bb299 ffffff cbe4ff eefaff88 ffffffa0 577dab30');
  swap('517744 85ab49 c4cf58 f5e68a 386c50 62974a 98bf55 e1df71 6a843c a3b848 d8d65d f9eaa0 598e53 618f68 b4c864 9cb979',
       '2d5778 5087a4 92bdd8 ddecff 2a555e 4c7c90 9cc3df fff8ef 4e5580 856a99 c6becf ffffff 427b83 478e9f 91c8ca a2c9e5');
  swap('134648 166854 389450 81b843 c0d953','12394b 1b5165 2f7d81 75a9ba e3f2f4');
  function winterInk(c){
    const color=v=>pigments.get(v)||v;
    const gradients=(f)=>(...args)=>{
      const g=f.apply(c,args), add=g.addColorStop.bind(g);
      g.addColorStop=(k,col)=>add(k,color(col));
      return g;
    };
    const methods=new Map();
    return new Proxy(c,{
      set:(o,k,v)=>Reflect.set(o,k,k==='fillStyle'||k==='strokeStyle'?color(v):v),
      get(o,k){
        if(typeof o[k]!=='function')return o[k];
        if(!methods.has(k))methods.set(k,k==='createLinearGradient'?gradients(o[k]):o[k].bind(o));
        return methods.get(k);
      }
    });
  }

  function cap(c,x,y,h,seed,pine){
    at(c,x,y,[h/42*(pine?.85+H.hash(seed)*.36:1),h/42],0,()=>{
      const snow=lg(c,-7,-32,8,-12,'#ffffff','#d3eaff','#a1bddc');
      if(pine){
        p(c,'M0-43Q-4-32-7-30L-4-30Q-6-26-10-20L-4-21L-2-23L5-20L3-26L8-28L3-33ZM-6-18Q-7-14-13-10Q-6-10-3-14Q2-10 7-12L2-17L0-15L-4-18Z',snow,'#425978',.8);
        p(c,'M-7-29L0-43L2-30L-2-33Z M-5-25L-9-20L0-25Z M-6-18L-11-11L-3-15Z','#fff');
      }else{
        p(c,'M-14-26Q-18-32-12-34Q-12-40-5-39Q-1-45 5-40Q12-42 12-35Q18-32 11-29Q6-28 2-30Q0-25-7-28Z',snow,'#6984a6',.8);
        e(c,-1,-37,6,3,'#fff');
        e(c,-9,-23,5,2,'#f7fffa',null,0,-.17);
      }
    });
  }
  // 七本目は六本の間の小さな空に。冬もこの屋根には積もらない。
  A.seventh=function(c,night=false){
    at(c,455,53,1,0,()=>{
      p(c,'M-7-7H7L6 12L0 7L-6 12Z',lg(c,-6,0,7,0,'#d5c6e1','#8473ab','#342f62'),ink,1.3);
      p(c,'M-10-8Q-3-15 0-28Q3-15 10-8Q0-5-10-8Z',lg(c,-9,0,10,0,'#d2c8ea','#614881','#1c1b43'),ink,1.35);
      p(c,'M-9-8Q0-6 9-8M-5-16Q0-14 5-16M0-28V-31',null,gold,1);
      star(c,0,-29,3.6,gold);
      p(c,'M-2.6 5V-1L0-4L2.6-1V5Z','#fff5ac',ink,1);
      glow(c,0,1,night?18:9,'#ffd16b',night?.9:.5);
    });
  };
  function roofSnow(c){
    const snow=lg(c,0,29,0,89,'#fff','#d2e5ff','#fff');
    for(const [x,y] of [[382,47],[410,35],[439,25],[472,31],[501,38],[529,48]]){
      at(c,x,y,1,0,()=>{
        p(c,'M-10 20L0 1L9 18L2 14L0 18L-3 14L-6 20Z',snow,'#7591a8',.85);
        p(c,'M-9 19L0 2L-2 12L-6 16Z','#fff');
      });
    }
    for(const [x,y,scale,flip,tall] of [
      [76,367,.97],[138,365,.96,1],[61,389,1.1,1],[152,389,1.08],
      [425,389,.9],[460,394,1.04,1,1],[499,391,.94,0,1],[410,404,.98,1,1],
      [441,411,1.08],[482,407,1.08,1],[520,409,1.05,0,1],[401,426,1.22],[521,427,1.17,1]
    ])at(c,x,y-(tall?30:20)*scale,[flip?-scale:scale,scale],0,()=>{
      p(c,'M-25 0L-11-22L13-22L21-9Q17-5 13-9L12-3L7-6L4-1L-10-17L-22 1Z',
        lg(c,0,-22,0,2,'#fff','#d4e6ff','#b0cbe0'),'#747da1',.8);
      p(c,'M-22-1L-10-20H12',null,'#fff',2.4);
      p(c,'M-20 1H-7L-9 7L-11 2H-15L-16 5L-17 2Z','#dceeff');
    });
    for(const x of [275,635]){
      at(c,x,0,1,0,()=>{
        for(const sign of [-1,1])at(c,0,0,[sign,1],0,()=>{
          p(c,'M16 49H52L63 66L58 65L55 70L49 65Q43 70 36 63L26 66Z',snow,'#6989ac',1);
          p(c,'M18 50H52',null,'#fff',2.5);
        });
      });
    }
    p(c,'M368 89L383 75H425L421 81L404 82L397 87L395 83L380 87Z M484 75H529L540 87L532 83L525 88L521 82L501 85L496 80Z',snow,'#7f90b9',.9);
    p(c,'M216 214Q255 162 304 213L289 208Q284 214 272 204L264 210L252 201L245 206L235 204Z',snow,'#849bc1',1);
    p(c,'M570 210L584 196H617L605 205L596 202L590 207L583 205Z M656 197H686L696 208L688 205L682 210L679 204L671 206L666 203Z',snow,'#849bc1',1);
    p(c,'M612 201L635 181L659 202M583 198H607M659 198H686',null,'#fff',2.6);
    // 大木の葉の段、雪を抱えた生垣と花壇。温室の内側には花を残す。
    for(const [x,y,r] of [[653,331,20],[631,338,15],[676,338,16],[618,350,13],[687,349,14],
      [388,236,17],[402,260,13],[523,236,17],[508,260,13],[259,212,7],[311,252,13],[208,252,12],[220,106,6]]){
      at(c,x,y,r/18,0,()=>{
        p(c,'M-19 1Q-14-6-8-5Q-3-12 6-6Q13-7 19 1L12 2Q10 7 4 4Q-4 8-8 4Q-16 6-19 1Z',snow,'#7097bd',1);
        e(c,-4,-3,9,2.5,'#fff');
      });
    }
    p(c,'M94 310L101 300H111L118 312L111 309L108 314L101 308ZM253 338Q272 301 301 338L287 333L286 338L274 330L259 336Z',snow,'#7b8bad',1);
    for(let i=0;i<20;i++){
      const x=574+i*5,y=421-i*.43-Math.sin(i*.31)*5+(i%2)*3;
      e(c,x,y,1.8,.95,'#586488',null,0,-.6);
      e(c,x,y+.8,1.8,.55,'#f4fbff');
    }
    // 凍った噴水
    e(c,455,248,36,7,'#a4eafd','#f3ffff',2);
    p(c,'M428 248L439 245L445 248L483 247M443 250L458 250L471 248',null,'#fff',1.3);
    p(c,'M438 220Q455 215 472 220L469 234L466 222L458 222L456 226L445 222L442 238Z','#caefff','#70aad2',.9);
    p(c,'M451 220H465M438 219L443 218M442 221V229',null,'#fff',1.5);
  }
  function lake(c,t){
    // 神秘を明かす前の羅針盤の木立におさめる。A-1 の選択域の西側が湖面、東側が札。
    at(c,111,173,[1.09,.94],0,()=>{
      const outline='M-60 5Q-65-28-36-28Q-22-45 8-39Q29-36 32-28C65-18 68 7 49 12Q31 31 4 33Q-16 43-24 33Q-47 32-60 5Z';
      p(c,outline,'#fff','#6988ae',1.8);
      at(c,0,0,.91,0,()=>{
        p(c,outline,lg(c,11,-30,-6,35,'#376b9c','#7ec7e1','#b5eeff','#609fca'),'#507294',1.6);
        c.clip(P.path(outline));
        p(c,'M-66 13L40-31L70-31L-51 18ZM-27 30L65-7V1Z M-42 37L36 2L-9 26Z','#fff9e676');
        p(c,'M-60 10L-31 2L-25-8L-17-6L-12-13M-25-7L-38-18M18 40L15 21L7 14L22 6L32 9L45-1M7 14L-9 16L-7 22L-25 26',null,'#f3fafa',1.1);
        for(let i=0;i<26;i++)e(c,H.hash(i)*104-52,H.hash(i+33)*70-35,3+H.hash(i*4)*9,.7,'#fff9ed97');
        // 朝の短いあいだだけ、西側の氷の中に塔が倒立する。
        if(t!=null)at(c,-22,-10,[.86,-.86],-.09,()=>{
          c.globalAlpha*=Math.max(0,Math.sin(t%8*1.25))*.5;
          p(c,'M-7 0H7V-18H11L0-40L-11-18H-7Z','#2b4180');
          p(c,'M-2-6V-14H2V-6Z',gold);
        });
      });
      star(c,-27,2,6,'#fff');
      star(c,17,-12,5,'#fff');
    });
  }
  const scene={fire:true,wet:true,inner:true,crossed:true,tower7:false,mill:true};
  A.land=(c,winter)=>{
    const b=winter?winterInk(c):c;
    A.hills(b); A.fields(b,winter); A.woods(b,winter?cap:null); A.roads(b);
    M.campus(b,winter?{...scene,wet:false}:scene); M.gorge(b,scene); M.country(b,scene);
    if(winter)roofSnow(c);
  };

  function light(c,x,y,size=1,lit=true){
    at(c,x,y,size,0,()=>{
      rr(c,-3,-5,6,10,2.8,lit?'#ffe477':'#23345c','#312742',1);
      if(!lit)return;
      p(c,'M0-4V4M-2-1H2',null,'#fff8bd',1.2);
      glow(c,0,0,18,'#ffa83f',.88);
    });
  }
  const returns=A.returns={
    lostsock:[671,104],lostglove:[533,416],lostcrown:[400,104],lostflute:[241,104],
    lostlens:[597,246],losthammer:[386,415],lostreel:[76,379]
  };
  function lights(c,options,t){
    const {night,returned=[],end,lamps,call}=options;
    if(night){
      c.fillStyle=lg(c,0,0,0,520,'#10143ebd','#24275e9c','#14204cad');
      c.fillRect(0,0,1000,520);
      for(const [x,y] of [[153,381],[44,379],[216,103],[319,103],[590,104],[681,104],[663,245],[640,248],[418,104],[380,104],[534,104],[499,104],[410,395],[460,373],[511,394]])light(c,x,y,.87);
    }
    light(c,486,104,1,!end);
    for(const id of Object.keys(returns))light(c,...returns[id],1.05,returned.includes(id));
    const n=lamps?7:call==='town'?Math.min(7,Math.floor((t%6)*2.2)):0;
    for(const [i,[x,y]] of [[381,419],[409,424],[436,428],[462,429],[488,428],[514,424],[542,419]].entries()){
      at(c,x,y,1,0,()=>{
        p(c,'M0 8V-4M-3 8H3',null,ink,2.2);
        p(c,'M-3-2L-5-11L0-16L5-11L3-2Z',i<n?gold:'#48618a',ink,1.2);
        if(i<n){
          glow(c,0,-7,22+2*Math.sin(4*t+i),'#ff8432',.85);
          star(c,0,-7,6,'#fffbcc');
        }
      });
    }
    // 地図は北が上。風車から町への道に、東を指す氷の矢印を一つの目印として置く。
    // 本編の西口は南向きなので、同じ向きの矢印が画面の左を指す。
    if(options.west){
      const [x,y,cx,cy]=options.west;
      const lead=[[x,y+10],[cx,cy-11]];
      P.line(c,lead,ink,3.5);
      P.line(c,lead,gold,1.7);
      at(c,cx,cy,1,.26,()=>{
        rr(c,-2,-3,4,15,1,'#935032',ink,1.3);
        p(c,'M-12-8H1V-13L16-2L1 8V3H-12Z',options.arrived?gold:'#8ee7ff',ink,2);
        p(c,'M-10-6H3L4-9L10-4',null,'#fff',1.8);
      });
    }
    // 街灯がともるだけでは、二台は西口を通れない。画室の試写は演目に合わせて進める。
    if(options.travellers){
      const preview=lamps?1:call==='town'?H.clamp(((t%6)-2.4)*.42,0,1):0;
      const q=Number(options.arrived??preview);
      for(let i=0;i<2;i++){
        const x=327-15*i+67*q+2*Math.cos(2*t)*(1-q),y=394-3*i+22*q;
        glow(c,x,y,18,'#ff7e29',.9);
        e(c,x,y,3.1,3.1,'#fff9ab',ink,.9);
      }
    }
  }
  const cycle=(t,n)=>t/n%1;
  function reply(c,call,t){
    if(call==='village'||call==='rest'){
      at(c,106,343,1,0,()=>{
        const brake=call==='rest';
        glow(c,0,0,32,'#ffbc50',.5);
        e(c,0,0,7.9,7.9,'#fff7ce');
        p(c,'M-4-3L0 0',null,ink,2);
        at(c,0,0,1,.695+(brake?0:.105*Math.min(1,t%4)),()=>p(c,'M0 0V-8',null,'#91373a',2));
        if(brake)p(c,'M-3 3H3',null,'#91373a',1.4);
        e(c,0,0,1.6,1.6,gold,ink,.8);
      });
    }
    if(call==='court'){
      for(let i=0;i<16;i++){
        const k=cycle(t+i*.34,2.5);
        at(c,429+i*3.5+6*Math.sin(6*k),245-31*k,.6+k,0,()=>{
          c.globalAlpha*=Math.sin(k*Math.PI)*.55;
          e(c,0,0,7,11,rg(c,0,0,1,11,'#fff','#ffedd200'));
        });
      }
      for(const x of [-39,-31,33,43])at(c,455+x,249+4*Math.cos(x)-Math.max(0,5*Math.sin(t*5+x)),[Math.sign(x),1],0,()=>{
        p(c,'M-6-3L-3-4Q-1-9 2-6L4-4L8-6L6-2Q0 2-4-1Z','#ac6543',ink,1);
        e(c,-2,-5,1,1,ink);e(c,0,-2,2,1.5,'#ffeace');
      });
    }
    if(call==='forest'){
      at(c,654,373,[.8*Math.cos(t*1.4),.86],.12*Math.sin(t*1.4),()=>{
        p(c,'M-10-14L-4-10L4-10L10-14L9-5Q15 10 0 13Q-11 11-9-4Z','#985137',ink,1.8);
        e(c,-2,2,7,9,'#ffe6ac'); e(c,6,4,4,6,'#562f42');
        p(c,'M-7-3Q-5-1-3-3M0-3Q2-1 4-3',null,ink,1.7);
        p(c,'M-4-1H0L-2 3Z',gold,ink,.8);
      });
      const k=cycle(t,3.8);
      at(c,656+k*14+6*Math.sin(k*10),379+26*k,.75,k*4,()=>p(c,'M0-6Q-9 1 0 6Q5 1 0-6Z','#fff6de',ink,1));
    }
    if(call==='library'){
      // 羽根ペンに寄り添う大辞典。ふくらんだページが静かにとじる。
      const amount=Math.max(0,1-(t%6)*.52);
      at(c,635,250,1,0,()=>{
        rr(c,-16,-6,32,12,3,'#76353a',ink,1.4);
        rr(c,-11,-4,27,8,2,'#f8d98f',ink,1);
        p(c,'M-9-1H13M-8 1H7',null,'#b06a38',1.15);
        at(c,-13,-5,1,-.44*amount,()=>rr(c,0,-3,29,3,1,'#b33636',ink,1));
        if(amount>0){c.globalAlpha*=amount;e(c,19,-16,9,9,'#a5ecff70','#fff',1.2);star(c,15,-20,3,'#fff');}
      });
    }
    if(call==='hill')for(let i=0;i<12;i++){
      const k=cycle(t+i/4,2.5);
      at(c,277+i*2+22*k,358+22*k,1,0,()=>{
        c.globalAlpha*=1-k; e(c,0,0,1.6,3,'#9ce7ff','#fff',.7,-.56);
      });
    }
  }
  A.tag=function(c,name,x,y,current,goal){
    at(c,x,y,1,0,()=>{
      c.font='700 17px "Yu Gothic", "Hiragino Sans", sans-serif';
      c.textAlign='center'; c.textBaseline='middle';
      const w=Math.max(75,c.measureText(name).width+(name==='みずうみ'?16:24));
      rr(c,-w/2+1,-14,w,34,9,'#34263578');
      rr(c,-w/2,-17,w,34,9,current?'#1d3e66':'#612e27',ink,1.4);
      rr(c,-w/2+2,-15,w-4,30,7,current?'#1b3b63':lg(c,0,-13,0,15,'#fffde7','#ffe5a8'),gold,1.4);
      c.fillStyle=current?'#fff8cb':'#362032'; c.fillText(name,0,1.6);
      if(current){
        p(c,'M0-11Q-19-28 0-32Q19-28 0-11Z','#173454',gold,1.8);
        e(c,0,-24,3,3,gold);
      }
      if(goal){
        star(c,w/2-3,-12,14,ink);star(c,w/2-3,-12,11,'#f7ac2a');star(c,w/2-3,-12,6,'#fffddc');
      }
    });
  };
  const campus=['court','hall','class','library','greenhouse','lounge'];
  const area=Object.keys(all).filter(k=>k!=='lake');
  A.regionLabels={
    idle:'冬の地方図',plain:'札なし',campus:'学院',night:'夜の塔',blackout:'冬至の夜',
    town:'街灯のともり',lit:'点灯後',village:'急ぐ時計',rest:'休む時計',court:'湯気とすずめ',
    library:'静かな大辞典',hill:'霜と風車',forest:'寝返り',return:'帰る灯り',morrow:'ふさがる街道',
    lake:'羅針盤の下',end:'章末のあと'
  };
  A.region=(c,t,key,options,autumn)=>{
    const after=['lake','end'].includes(key);
    const call=['town','village','rest','court','library','hill','forest'].includes(key)?key:null;
    const opt={
      open:key==='campus'?campus:key==='night'?[...campus,'tower']:after?Object.keys(all):area,
      current:after?'lake':key==='night'?'tower':key==='morrow'?'town':'court',goal:key==='blackout'?'town':null,
      nameplates:key!=='plain',night:['night','blackout','town','lit','return','end'].includes(key),
      lamps:after||key==='lit'||key==='return'||key==='morrow',end:key==='end',lake:after,call,
      travellers:['town','lit','blackout'].includes(key),drifts:key==='morrow'||key==='lake',
      returned:after?Object.keys(returns):key==='return'?Object.keys(returns).slice(0,Math.floor(t%9)):[],
      ...options
    };
    A.cache(c,autumn?'autumn':'winter',b=>A.land(b,!autumn));
    if(!autumn){
      if(opt.lake)lake(c,opt.night?null:t);
      if(opt.drifts){
        for(const [x,y,s] of [[162,388,.82],[191,394,.69],[179,397,.9]])at(c,x,y,s,0,()=>{
          p(c,'M-23 3Q-21-6-10-6Q0-21 11-7Q21-6 24 3Q6 9-23 3Z',lg(c,0,-7,0,6,'#fff','#c7def5','#8ca6cf'),'#7586a6',1.2);
          p(c,'M-14-2L-8-3Q-1-12 5-9',null,'#fff',2.4);
        });
      }
      lights(c,opt,t);
    }
    M.sails(c,scene,.5+t*.74);
    if(!autumn||key!=='before'){
      c.save();
      if(!opt.night&&!autumn)c.globalAlpha*=.66;
      A.seventh(c,opt.night); c.restore();
    }
    if(!autumn){
      reply(c,opt.call,t);
      for(const [x,y] of [[667,46],[410,355],[151,351]])for(let i=0;i<2;i++){
        const k=cycle(t+i*2+x,4);
        at(c,x+k*13,y-k*31,1,0,()=>{c.globalAlpha*=(1-k)*.7;e(c,0,0,2+6*k,5+6*k,'#fffae2');});
      }
      for(let i=0;i<92;i++){
        const x=20+H.hash(i*4)*960, y=25+(H.hash(i*7)*469+t*14)%470;
        e(c,x+3*Math.sin(i+t),y,i%2?1:1.8,1.3,'#ffffffb3');
      }
      if(opt.nameplates)for(const id of opt.open){
        if(!all[id]||(id==='lake'&&!opt.lake))continue;
        const [name,x,y]=all[id];
        A.tag(c,name,id==='hall'&&opt.open.includes('tower')?397:x,y,opt.current===id,opt.goal===id);
      }
    }
    if(!autumn&&opt.lake)A.compass(c,952,303,.44); else A.compass(c);
    A.border(c);
  };
})(window.WinterMapArt,window.HV);
