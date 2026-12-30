/* 冬の実験室。足もとと名札の位置は、選択用のボタンと絵で共有する。
 * 人物・標本・光の表現を第一章から借り、進行や保存は読み込まない。 */
window.Theatre = (() => {
  'use strict';
  const P = HV.pen, A = ObjectArt, {p, e, rr, lg, rg, at, glow, poly, line, star} = P;
  const {sin, cos, PI, min, max} = Math, {hash, clamp} = HV;
  const ink = '#38243c', snow = '#f3fcff', gold = '#ffe193';
  const box = (x, foot, w, h) => ({x, y:foot + 40 - h/2, w, h});
  const row = (name, xs, ...size) => Object.fromEntries(xs.map((x, i) => [name + (i+1), box(x, ...size)]));
  const classroom = {
    morten:box(135, 455, 240, 420), bread:box(1487, 448, 194, 157),
    ...row('bone', [368, 596, 824, 1052, 1280], 456, 218, 313)
  };
  const laundry = {
    liv:box(137, 460, 224, 352), fin:box(1448, 462, 240, 363), sock:box(348, 475, 161, 201),
    ...row('basket', [584, 872, 1160], 480, 261, 243)
  };
  const village = {
    fin:box(125, 452, 232, 366), rock:box(1454, 190, 223, 165),
    candle:box(778, 463, 208, 221), basin:box(1454, 450, 249, 213),
    ...row('house', [370, 574, 778, 982, 1186], 196, 183, 198),
    ...Object.fromEntries([384, 581, 975, 1172].map((x,i) => ['house'+(i+6), box(x, 463, 181, 202)]))
  };
  function layout(g) {
    if (g.room === 'w3') return classroom;
    if (g.room === 'q2') return village;
    if (!g.found) return laundry;
    const x=laundry[g.spot].x;
    return {
      ...laundry, oke:box(x, 229, 201, 238),
      sock:g.delivered ? box(x-194, 204, 172, 198) : laundry.sock
    };
  }

  // 教材は机の上。黒板には五つの同じしるしを描く。
  function lesson(c) {
    at(c, 0, -73, 1, 0, () => {
      [...Classroom.back(), ...Classroom.mid(), ...Classroom.front()].forEach(paint => paint(c));
      rr(c, 556, 157, 502, 178, 1, rg(c, 703, 221, 4, 380, '#266b67', '#104248'));
      for (let i=1; i<=90; i++) {
        const x=566+hash(i)*432, y=167+hash(i+100)*151;
        line(c, [[x,y],[x+43,y+3]], '#e5ffd60a', 10);
      }
      c.textAlign='center'; c.font=P.font(36);
      c.fillStyle='#fff8da'; c.fillText('名 ざ し の 授 業', 807, 204);
      p(c,'M656 220Q805 215 958 220M695 224L913 223',null,gold,2);
      for (const d of [-1,1]) {
        star(c,807+d*178,197,14,gold,.1);
        star(c,807+d*208,183,7,snow);
      }
      for(let i=0;i<5;i++) at(c,655+i*76,275,1,.06*sin(i*3),()=>{
        rr(c,-27,-27,54,55,6,null,'#bce7cd',2);
        P.glyph(c,'tera',0,0,43,'#ffe1a9',1.8);
      });
    });
    // 加工した木口の帯と三角の房がついた実験台
    poly(c,[[274,378],[1590,378],[1634,497],[232,497]],lg(c,0,378,0,500,'#864334','#d18142','#e9a65b'),ink,4);
    for(let i=0;i<6;i++) line(c,[[274-i*7,390+i*19],[1600,390+i*19]],'#58243655',2);
    rr(c,235,490,1430,147,4,lg(c,0,490,0,610,'#ffdb78','#89422f','#5d2d34',ink),ink,4);
    rr(c,270,381,1107,219,3,lg(c,0,381,0,600,'#482537','#97384b','#752d46','#421f36'),ink,3);
    for (const y of [388,495,536,545,584,589]) line(c,[[275,y],[1372,y]],'#fed489bd',y===584?4:1.7);
    for(let x=299;x<1370;x+=42) {
      poly(c,[[x,546],[x+17,565],[x,583],[x-17,565]],null,'#e7925d',1.5);
      star(c,x,565,9,gold);
    }
    for(const x of [267,1378,1580]) P.crest(c,x,532,1.75);
  }

  // 雪をかぶった学院。二つの部屋で光の温度を変える。
  function windows(c, night) {
    rr(c,0,0,1600,600,0,lg(c,0,0,0,325,...(night
      ? ['#171333','#30336d','#546399','#527ab1'] : ['#5c96c3','#acddf3','#f5efe0','#f5cc87'])));
    for(let i=1;i<80;i++) star(c,hash(i)*1600,hash(i+22)*236,1+hash(i+55)*3,'#ffffffcc');
    for(let i=0;i<2;i++) P.hill(c,184+i*61,42,1+i*18,night?['#3d4d8c','#253965'][i]:['#afd7ef','#7ba8c8'][i]);
    for(let i=0;i<55;i++){
      const h=48+hash(i+27)*87, x=hash(i+28)*1630, y=223+hash(i+711)*54;
      P.pine(c,x,y,h,night?'#293567':'#6e9fae');
      P.pine(c,x,y-h*.19,h*.82,night?'#5875ae':'#daeff8');
    }
    if(!night){
      for (const x of [326,437,1318]) P.tower(c,x,203,133,97,'#d4dfdb','#5d679b',true,{rh:x===437?99:133});
      P.hill(c,232,10,1,snow);
    }
    for(let x=0;x<=1600;x+=320){
      const pane=night?'#19183b':'#784532', trim=night?'#5c6096':'#d79457';
      for(let y=69;y<260;y+=97) rr(c,x,y,322,7,2,pane,trim,1.5);
      for(let u=x+80;u<x+320;u+=80) rr(c,u,0,6,270,1,pane,trim);
      rr(c,x-21,-20,42,305,1,lg(c,x-21,0,x+21,0,pane,trim,pane),ink,3);
      rr(c,x-29,205,58,30,3,pane,trim,2);
      for(const d of [-1,1]) at(c,x,0,[d,1],0,()=>{
        p(c,'M0 211Q13 28 165 -5H0Z',pane,trim,4);
        p(c,'M16 81Q32 48 81 15H16Z',null,trim,4);
      });
    }
    rr(c,-2,252,1604,360,1,lg(c,0,251,0,402,...(night?['#262041','#130e29']:['#8b4331','#472333'])));
    rr(c,-5,249,1610,21,3,night?'#433161':'#9a563c',night?'#8d87a4':gold,3);
  }
  function linens(c) {
    windows(c, false);
    P.planks(c,0,348,1600,260,7,'#c8804a',23,false);
    for(let i=-7;i<=7;i++) line(c,[[800+i*124,348],[800+i*290,600]],'#74333078',2);
    for(let i=1;i<5;i++) poly(c,[[54+320*i,347],[304+320*i,347],[99+320*i,600],[-223+320*i,600]],'#ffe38744');
    rr(c,0,320,1600,31,0,lg(c,0,320,0,350,'#ffdb83','#8e4f37','#673437'),ink,2);
    const rope='M-8 4Q794 138 1608 6';
    p(c,rope,null,'#713838',7); p(c,rope,null,gold,2);
    for(let i=0;i<12;i++){
      const x=17+i*143, color=['#fef4dc','#5f90ad','#c03749','#ecae44'][i%4];
      at(c,x,70-65*((x-800)/800)**2,1,(800-x)*.0002,()=>{
        const h=70+hash(i+10)*88;
        rr(c,-58,-5,116,h,5,lg(c,-58,0,58,0,'#b99188',color,P.mix(color,snow,.25),color,'#a16967'),'#63363c',2);
        for(const d of [-1,1]) {
          rr(c,d*45-5,-15,10,30,3,'#eaad62',ink,2);
          line(c,[[d*45,10],[d*42,h-9]],'#fff6ce94',2);
        }
        line(c,[[-57,h-21],[57,h-21]],'#7d3b4b80',5);
        line(c,[[-57,h-16],[57,h-16]],snow,2);
        P.crest(c,0,h-46,1.05);
      });
    }
    rr(c,0,0,1600,600,0,rg(c,641,300,150,939,'#ffeb9b1c','#ad6b4600','#46233177'));
  }
  function tower(c) {
    windows(c,true);
    P.bricks(c,0,326,1600,300,139,51,'#322949',57,'#191632','#533659','#201535');
    for (const [x,y,r] of [[1454,199,128],[1454,447,148],[778,334,585]]) at(c,x,y,[r/580,r/580],0,()=>{
      e(c,0,102,579,221,'#110c29a1');
      for(let i=61;i>=0;i-=4) e(c,0,i,580,217,i%24===1?'#b89064':'#3e3052');
      e(c,0,0,579,217,rg(c,0,0,20,573,'#51588f','#4a5683','#323e74','#252754'),'#e2b57f',6);
      e(c,0,0,562,211,null,gold,2);
      e(c,0,0,522,197,null,'#fff7b988',2);
      for(let i=0;i<36;i++) star(c,540*cos(i*PI/18),203*sin(i*PI/18),8,gold);
    });
    at(c,778,326,[1,.39],0,()=>{
      for (let i=1; i<5; i++) {
        e(c,0,0,104*i,104*i,null,'#b6ffff55',3);
        line(c,[[-430,0],[430,0]],'#b6ffff64',3);
        c.rotate(PI/4);
      }
    });
    for (const [x,y] of [[289,299],[477,274],[1097,281],[1258,315],[732,467],[830,481]]){
      P.pine(c,x,y,82,'#34466b');
      P.pine(c,x,y-13,71,'#a8bdee');
      e(c,x,y+4,34,8,'#bdd5ff5f');
    }
    for (const x of [0,1600]) at(c,x,0,[x?-1:1,1],0,()=>{
      p(c,'M0 0H266Q102 52 46 147L63 202L0 211Z',lg(c,14,0,140,130,'#63284c','#342046','#843054','#341934'),ink,4);
      p(c,'M220 0Q59 62 26 148Q55 185 38 192M253 1Q84 56 44 144M-1 148Q19 166 47 148M107 3Q45 30 14 82',null,'#dbad7b',3);
      star(c,44,39,21,gold);
      star(c,81,21,9,gold);
    });
    for (let i=0;i<250;i++) {
      const a=hash(i)*PI*2, r=Math.sqrt(hash(591+i));
      e(c,778+493*r*cos(a),333+184*r*sin(a),1.8,1,'#cff6ff5c');
    }
  }
  const roads = Object.entries(village).filter(([id])=>id.startsWith('house'));
  function lanterns(c,t) {
    // 全ての窓が同時に灯ったときだけ、小径が夜に浮かぶ。
    for (const [,b] of roads) {
      const y=b.y+b.h/2-29;
      for(let i=1;i<=27;i++) {
        const u=i/28;
        const x=b.x+(778-b.x)*u;
        const v=y+(370-y)*u+sin(u*2*PI)*17;
        const r=1.3+Math.sin((i-t*5)*.32);
        e(c,x,v,3+r,2+r,gold);
        if(i%4===0) glow(c,x,v,27,'#ffb245',.58);
      }
    }
  }

  // 物は本編と同じ場面キャッシュ。翼を広げる骨だけ、一時的に骨格を動かす。
  function object(c, kind, k, s, t, extra={}) {
    const {state,up}=A.resolve(kind,s);
    const opts={state,up,role:'target',lod:2,t,...extra};
    at(c,0,0,k,0,()=>{
      A.paint(c,kind,1,opts); A.live(c,kind,1,opts);
      if(kind==='candle'){
        c.globalAlpha*=.42;
        A.glow(c,kind,1,opts);
      }
    });
  }
  // 五つの箱がいっせいに鳴くときも、骨格を動かす計算は一コマに一度で足りる。
  const bonePose=P.canvas(254,233).getContext('2d');
  let boneAge;
  function crate(c,s,t,age) {
    rr(c,-95,-126,190,102,7,lg(c,0,-131,0,-36,'#ab663d','#503044'),ink,5);
    if(age<2.3 || s.born){
      const since=min(age,t+3);
      if(boneAge!==since){
        bonePose.clearRect(0,0,254,233);
        at(bonePose,127,201,1,0,()=>object(bonePose,'dragonbone',1.74,{life:1},t,{since}));
        boneAge=since;
      }
      c.drawImage(bonePose.canvas,-127,-256);
    } else at(c,0,-55,1,0,()=>object(c,'dragonbone',1.74,{},t));
    for(let i=-8;i<=8;i++) line(c,[[i*9,-61],[i*9+6*sin(i*7),-89-hash(i)*14]],'#f4c77f',3);
    rr(c,-91,-85,182,80,5,lg(c,0,-85,0,0,'#ffce83','#bb673a','#894333'),ink,4);
    for(const y of [-60,-35]){
      line(c,[[-87,y],[87,y]],'#6c3033',2);
      line(c,[[-87,y+3],[87,y+3]],'#ffdc8b99',2);
    }
    rr(c,-99,-92,198,16,3,'#ca7445',ink,4);
    rr(c,-99,-16,198,16,3,'#914629',ink,4);
    for(const x of [-75,75]) {
      rr(c,x-9,-92,18,91,1,lg(c,x-10,0,x+10,0,'#442b39','#8b6356','#412d42'),ink,2);
      for(const y of [-84,-9]) e(c,x,y,5,5,gold,ink,2);
    }
    rr(c,-32,-68,64,47,5,'#5e3842','#f3b64a',3);
    P.glyph(c,'tera',0,-44,39,gold);
  }
  function basket(c,index,s) {
    const color=['#5490cf','#cc5361','#328679'][index];
    for(let i=0;i<5;i++) {
      const tint=s.burnt?'#704853':i%2===0?color:'#fff4da';
      at(c,11*sin(i*3.7+index),-77-i*23,.97-i*.05,.075*sin(i*2.4+index),()=>{
        rr(c,-104,-39,208,42,19,lg(c,0,-39,0,2,P.mix(tint,snow,.4),tint,P.mix(tint,ink,.4)),ink,2);
        line(c,[[-94,-15],[94,-15]],'#fff9dd99',2);
        line(c,[[-57,-35],[-57,-1]],'#ffeabe',6);
      });
    }
    p(c,'M-112 -104L-94 -7Q0 7 94 -7L112 -104Z',lg(c,-109,0,107,0,'#8c4d31','#f4bc79','#cb7c49','#753932'),ink,5);
    for(let i=-6;i<=6;i++) line(c,[[i*17,-103],[i*15,-9]],'#88432a',5);
    for(let i=1;i<8;i++){
      const y=-103+i*12, w=106-i*2;
      line(c,[[-w,y],[w,y]],'#572838b0',4);
      line(c,[[-w,y-3],[w,y-3]],'#ffe5a6ac',2);
    }
    rr(c,-119,-110,238,20,8,'#eaa964',ink,4);
    for(let i=-5;i<=5;i++) line(c,[[i*20-4,-109],[i*20+5,-91]],'#864534',3);
    at(c,0,-57,1,0,()=>{
      p(c,'M-35 -52H35V3L0 29L-35 3Z',color,gold,3);
      star(c,0,-13,21,snow);
    });
  }
  function stocking(c,delivered){
    p(c,'M-31 -139H38L30 -38C25 -9 -16 2 -49 -4C-83 -11 -74 -54 -43 -58L-28 -62Z',lg(c,-41,-112,31,-9,'#684286','#a674bf','#674a99'),ink,5);
    p(c,'M-41 -56Q-20 -33 -42 -3C-80 -5 -82 -45 -41 -56M33 -57Q-11 -63 9 -15Q33 -27 33 -57',gold,ink,3);
    rr(c,-43,-153,90,37,10,'#fff2d5',ink,4);
    p(c,'M-18 -95H23M11 -108V-70M6 -93L-9 -77',null,snow,4);
    if(delivered){
      e(c,38,-130,28,28,'#196557',gold,3);
      p(c,'M22 -131L35 -117L55 -144',null,snow,5);
    }
  }
  function house(c,index,s,t) {
    const hue=['#78435f','#384371','#4b636f'][index%3];
    const roof=s.burnt?'#342434':hue;
    const paper=s.light?'#eeb978':'#9793bd';
    const lit=s.light?'#ffffac':'#232149';
    if(s.light) glow(c,0,-42,130,'#ff9545',.52);
    rr(c,-64,-81,128,80,3,lg(c,-53,-56,45,0,paper,P.mix(paper,ink,.38)),ink,4);
    rr(c,28,-133,23,68,2,'#8f5261',ink,3);
    rr(c,24,-139,31,13,2,'#cd8a80',ink,3);
    p(c,'M29 -121H51M38 -125V-121M26 -134H52',null,'#f5b485',2);
    rr(c,-69,-12,138,12,3,'#512e47',ink,3);
    p(c,'M-79 -61L-48 -115H48L79 -61Z',roof,ink,4);
    p(c,'M-54 -56L0 -116L54 -56V-10H-54Z',lg(c,-19,-115,12,-10,paper,P.mix(paper,snow,.31)),ink,4);
    p(c,'M-52 -54L-4 -107L52 -53L44 -47L12 -82L-22 -57Z','#38253952');
    p(c,'M-55 -58H55M-49 -56V-10M49 -56V-10M-18 -54V-12M18 -54V-12M-54 -16H54',null,'#6b4259',3);
    p(c,'M-52 -55L-7 -100M-51 -6H46',null,'#b38975',2);
    p(c,'M-64 -53L0 -131L64 -53L54 -47L0 -102L-54 -47Z',roof,ink,4);
    p(c,'M-75 -66L-62 -71L-54 -85L-49 -85L-39 -97M65 -76L59 -75L44 -96',null,'#ffb5ad66',2);
    if(s.burnt) {
      p(c,'M-61 -65L0 -137L57 -62L22 -85L10 -71L-7 -101L-31 -71L-34 -83Z','#211a2f');
      for(let i=0;i<3 && s.fire;i++) {
        const u=(t*.66+i/3)%1;
        e(c,10*sin(u*5),-145-u*43,8+u*8,9+u*8,P.a('#7a7696',1-u));
      }
    } else {
      p(c,'M-60 -100L-52 -115L-14 -115L-25 -101L-42 -103L-48 -91L-51 -101Z M56 -101L27 -104L16 -116H50Z',snow);
      p(c,'M-66 -59L0 -137L68 -57L61 -53L14 -101L8 -97L-4 -111L-22 -92L-23 -83L-32 -84L-55 -56Z',snow,'#534871',2);
    }
    rr(c,-13,-48,26,44,11,'#53314d',ink,3);
    p(c,'M-6 -42V-9M0 -44V-10M8 -42V-9',null,'#ea90934d',2);
    rr(c,-18,-5,36,6,2,'#9d8199',ink,2);
    for(const x of [-34,34]) {
      rr(c,x-11,-50,22,29,3,lit,ink,3);
      line(c,[[x,-49],[x,-23]],'#6a4556',2);
      line(c,[[x-11,-39],[x+11,-39]],'#6a4556',2);
      if(s.light) glow(c,x,-35,52,'#ffb24d',.79);
    }
    e(c,0,-72,14,14,lit,ink,3);
    if(s.light) {
      glow(c,0,-72,51,'#ffae37',.72);
      star(c,0,-72,17+sin(t*3),snow);
    }
    e(c,6,-20,2.6,2.6,gold);
  }

  function flame(c,x,y,t) {
    at(c,x,y,1,.1*sin(t*8),()=>{
      glow(c,0,-25,79,'#ff8033',.8);
      p(c,'M4 -69C8 -39 38 -34 23 -9C13 10 -25 9 -25 -15Q-28 -32 -12 -43Q-11 -27 -5 -32Q6 -49 4 -69Z',lg(c,0,-68,0,0,'#ff9d2e','#ff522c','#ffcb2c'),'#ffe5a6',2.7);
      p(c,'M1 -39Q27 -6 2 2Q-20 1 1 -39Z','#ffffa5');
    });
  }
  function paint(c,g,o,b,t,age,aspect) {
    const {s,id}=o, w=b.w*.84, h=b.h-55, moving=age<1.6;
    const actor={morten:'morten',fin:'fin',liv:'pupilA',oke:'pupilB'}[id];
    const high=id==='oke'||b.y<192;
    const k=clamp(1+.13*(o.size-o.size0),.68,high ? 1.105 : 1.19);
    const lift=s.up ? (high?14:29)+sin(t*2.8+b.x)*6 : 0, jolt=moving?sin(age*31)*(1-age/1.6):0;
    at(c,b.x,b.y+b.h/2-40,1,0,()=>{
      if(id==='oke') {
        p(c,'M-82 -5Q-29 -31 44 -9Q99 0 76 40L56 58H-23Z','#eacdb0','#704858',3);
        for(const d of [-1,1]) at(c,0,0,[d,1],0,()=>{
          p(c,'M-10 59L-49 53L-100 18L-78 -9L-8 28Z','#fff2ce','#704858',3);
          p(c,'M-91 18L-44 39L-29 54',null,'#cb8987',4);
        });
      }
      e(c,0,3,w*.55,14,'#170d2b69');
      if(s.hid) c.globalAlpha*=.25;
      if(s.light && id!=='candle') glow(c,0,-h/2,w,'#ffde86',.36);
      c.translate(jolt*7,-lift-Math.abs(jolt)*10);
      // 横長の画面でも顔や紋章を横に引き伸ばさない。
      c.scale(aspect,1);
      c.rotate(jolt*.06); c.scale(k,k);
      if(actor) {
        const size={morten:1.35,fin:1.29,liv:1.44,oke:.8}[id];
        at(c,0,0,size,id==='oke'&&s.sleep ? .13 : 0,()=>HV.chars[actor](c,{
          kind:actor,t,look:b.x<800 ? .7 : -.7,mood:s.sleep?'sleepy':moving?'wow':'smile',
          sleep:s.sleep,cast:moving ? .6 : 0,staff:'plain',noBun:true
        }));
      }
      if(id.startsWith('bone')) crate(c,s,t,age);
      if(id.startsWith('basket')) basket(c,+id.slice(-1)-1,s);
      if(id.startsWith('house')) house(c,+id.slice(-1),s,t);
      if(id==='sock') at(c,0,0,high ? .84 : 1,high ? -.15 : 0,()=>stocking(c,g.delivered));
      if(id==='bread') object(c,'dough',1.9,s,t,{state:'baked'});
      if(id==='rock') object(c,'rock',1.43,s,t);
      if(id==='candle') object(c,'candle',2.8,s,t);
      if(id==='basin') {
        object(c,'bowl',2.7,s,t);
        if(s.wet) at(c,0,-118,[.48,-.48],0,()=>flame(c,0,0,t));
      }
      if (s.fire && id!=='candle') flame(c,w*.22,15-h*.61,t);
      if(s.plant && !s.burnt && (s.vine || s.flower || !o.d.tags?.includes('sil'))) {
        P.grass(c,-w*.46,w*.46,0,33,['#3b9564','#9bc852'],83,22);
        P.flowers(c,-w*.38,w*.38,-29,-9,['#ff7a84','#ffc351'],5,7,7);
      }
      if(s.shock) p(c,'M67 -115L38 -71H56L32 -31L89 -87H67L99 -115Z','#ffe342',snow,3);
      if(s.sleep) at(c,w*(o.kind==='bone' ? .37 : -.41),-h*.73+5*sin(t*2),1,-.16,()=>{
        e(c,0,0,30,28,'#413968','#fcf6ed',2);
        P.glyph(c,'som',0,0,48,'#d6cfff');
      });
      if(s.stone && !id.startsWith('bone') && id!=='rock') {
        poly(c,[[-57,-17],[-41,-43],[-20,-34],[0,-58],[20,-44],[44,-48],[55,-14],[18,0],[-30,-2]],'#807fa3',ink,3);
        P.glyph(c,'tera',0,-27,40,snow);
      }
      if(s.hurt) p(c,'M31 -88L13 -55L28 -57L15 -24',null,ink,6);
      if (s.heavy) {
        p(c,'M-18 -37H18L24 -7H-24Z','#3c303f',gold,2);
        P.glyph(c,'ruf',0,-21,-29,snow);
      }
      HV.magic.surface(c,o,w,h,t);
      // 先に消える一字の残り時間を、写しの印のまわりに描く。
      const copies=Object.values(o.copies);
      if(copies.length) at(c,w*.42,-h*(o.kind==='bone' ? .46 : .68),1,0,()=>{
        const left=Math.min(...copies.map(q=>q.until))-g.now;
        const color=left<=5?'#ffba74':'#95fff7';
        e(c,0,0,22,22,'#34305c','#110f35',4);
        c.beginPath(); c.arc(0,0,21,-PI/2,PI*(2*clamp(left/Spells.duration,0,1)-.5));
        P.fs(c,null,color,4);
        P.glyph(c,'mira',0,0,32,color);
      });
    });
  }
  function ring(c,b,color,t) {
    const y=b.y+b.h/2-39;
    e(c,b.x,y,b.w*.49,21,'#fff6c41f',ink,8);
    e(c,b.x,y,b.w*.49,21,null,color,4);
    for(const d of [-1,1]) star(c,b.x+b.w*.48*d,y-3,12+sin(t*3),snow,t);
  }
  function arc(c,from,to,age,word,sock) {
    const u=clamp(age/.48,0,1), color=HV.WORDS[word]?.hue || '#ffd466';
    const xy=q=>[from.x+(to.x-from.x)*q,from.y+(to.y-from.y)*q-96*sin(PI*q)];
    if(u<1) {
      const tail=Array.from({length:10},(_,i)=>xy(max(0,u-(9-i)/29)));
      line(c,tail,color,7); line(c,tail,snow,2);
      glow(c,...xy(u),40,color,.8); star(c,...xy(u),16,snow);
      if(sock) at(c,...xy(u),.54,.55-u,()=>stocking(c,false));
    } else {
      const r=clamp((age-.48)/.82,0,1);
      c.save(); c.globalAlpha*=1-r;
      const size=48+56*r;
      for(let i=0;i<7;i++) {
        const theta=i*2*PI/7+r;
        star(c,to.x+cos(theta)*size,to.y+sin(theta)*size,11,gold,theta);
      }
      if(HV.WORDS[word]){
        P.glyph(c,word,to.x,to.y,size,ink,4.5);
        P.glyph(c,word,to.x,to.y,size,snow,2);
      }
      c.restore();
    }
  }
  let current, backdrop;
  function draw(c,g,v,t) {
    const l=layout(g);
    if(current!==g.room) {
      A.bank.enter(g.room);
      backdrop=P.canvas(1600,600);
      ({w3:lesson,w4:linens,q2:tower})[g.room](backdrop.getContext('2d'));
      current=g.room;
    }
    A.bank.tick();
    if(v.calm) t=2;
    c.drawImage(backdrop,0,0);
    if(g.room==='q2' && Lessons.lit(g)===9) lanterns(c,t);
    for(let i=0;i<86;i++){
      const x=hash(i)*1600+5*sin(t+i), y=(hash(i+43)*620+t*(i%7+12))%620;
      if(g.room==='w3'||y<245) e(c,x,y,i%3+1,i%3+1,g.room==='w3'?'#fff4b759':'#f9fdffbc');
    }
    for(const o of g.world) {
      const b=l[o.id];
      if(!b) continue;
      const target=v.to.includes(o.id), source=v.who.includes(o.id);
      if(target||source) ring(c,b,target?'#7affef':'#ffde70',t);
      paint(c,g,o,b,t,!v.calm && v.pulse.includes(o.id)?v.age:Infinity,v.aspect||1);
      if(g.heard && !g.found && o.id===g.spot) {
        // 返事を聞き逃しても、声を出したかごに金の波紋だけ残る。
        const y=b.y-b.h/2+37;
        for(let i=1;i<=3;i++){
          const u=(t*.64+i/3)%1;
          e(c,b.x,y-93*u,37*u+52,13+12*u,null,P.a(gold,.95-u*.8),6-u*4);
        }
        glow(c,b.x,y-38,109,'#ffc74d',.65);
        star(c,b.x,y-38,22+sin(t*3)*4,snow);
      }
    }
    if(!v.calm && v.age<1.3) {
      for(const id of v.pulse) {
        if(!l[id]) continue;
        const sock=v.from==='sock' && v.word==='vel' && id!=='sock';
        const from=sock && id==='oke' ? laundry.sock : l[v.from];
        arc(c,from||{x:800,y:602},l[id],v.age,v.word,sock);
      }
    }
  }
  return {layout,draw};
})();
