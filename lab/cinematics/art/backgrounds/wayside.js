/* 夜明け前の路肩。火と石の間だけを一陣の風が渡る。続く三つの窓は同じ朝の別の家。 */
(()=>{
  'use strict';
  const A=CineArt,P=HV.pen,{p,e,lg,rg,rr,at,star,glow}=P,{sin,cos,PI}=Math,R=HV.hash;
  const ease=(x,a,b)=>Uniform.smooth((x-a)/(b-a));
  const ink='#1b162c',brass='#ffdb87';
  const trim=(c,x,w)=>lg(c,x,0,x+w,0,'#693133','#d99a4c','#fff5aa','#b2542b','#643142','#d58442');
  function night(c){
    c.fillStyle=lg(c,0,0,0,610,'#0c193b','#293b73','#8f7697','#ffa566','#fbce86');
    c.fillRect(0,0,1600,900);
    for(let j=0;j<380;j++){
      const x=R(j)*1600,y=R(j+63)*372;
      star(c,x,y,.4+R(j+350)**5*4,'#fff5dfad');
    }
    for(let i=0;i<45;i++){
      const x=R(i+55)*1680,y=240+R(i)*182;
      e(c,x,y,18+R(i+1)*145,1+R(i+23)*7,'#fbb4a81d',null,0,-.08);
    }
    glow(c,1090,355,433,'#ffa86c',.45);
    for(let k=0;k<4;k++){
      const y=341+k*53;
      P.hill(c,y,72-k*8,2.8+k*.77,['#62567b','#424670','#29395e','#1f2644'][k],1620,900);
    }
    // 針葉樹の梢を稜線にまばらに残す。
    for(let j=0;j<320;j++){
      const x=R(j+81)*1600,y=394+64*sin(x*.0037+3.57)+25*sin(x*.0091+3.57*2.3);
      P.pine(c,x,y+9,12+R(j+164)*39,'#424670','#424670');
    }
    // 霧の向こうの小さな集落。家の明かりは暖色を一筋だけ残す。
    const ridge=x=>439-28*cos(.009*x)+21*sin(.021*x);
    P.poly(c,[...Array.from({length:162},(_,i)=>[i*10,ridge(i*10)]),[1610,620],[0,620]],lg(c,0,384,0,582,'#332f51','#273453','#1c2d48'));
    for(let i=0;i<164;i++){
      const x=R(i+41)*1600;
      e(c,x,ridge(x)+5,9+R(i+2)*17,10+R(i+18)*20,'#282a4b');
    }
    for(let i=0;i<46;i++){
      const x=551+R(i+36)*872,y=ridge(x)-13+R(45+i)*29,z=.42+R(121+i)*.67;
      at(c,x,y,z,0,()=>{
        p(c,'M-26 33V0L-1-28L30 2V36Z',lg(c,0,-23,0,33,'#5d4256','#3d3551','#2d3254'));
        p(c,'M-31-4L-4-33L37-27L62 7L33 2Z','#31223b');
        p(c,'M30 2L60 6V37L30 33Z','#28273f');
        p(c,'M-30-2L-1-33L37-27',null,'#e89570',1.5);
        rr(c,42,13,7,9,2,'#ffc997');
        p(c,'M-35 0L-2-33L38 3L25 1L-1-27L-22 1Z M13-19V-31H20V-11Z','#23233f');
        for(const a of [-12,9]){
          rr(c,a,7,5,10,2,'#ffc38d');glow(c,a+3,10,24,'#ff8b4b',.68);
        }
      });
    }
    for(let i=0;i<85;i++){
      const x=425+R(i+32)*1047;
      e(c,x,ridge(x)+44,27,15+R(i+33)*14,'#252741');
    }
    P.tower(c,969,458,46,87,'#915f5d','#553955',true,{rh:75,win:1});
    e(c,969,396,13,13,'#ffdc96','#633344',2);p(c,'M962 393L969 396L968 385',null,'#59253b',2);
    glow(c,969,396,41,'#ff9c44',.32);
    c.fillStyle=lg(c,0,282,0,610,'#a2cbea00','#ae8ec335','#25507963','#142543');c.fillRect(0,282,1600,620);
    for(let j=0;j<26;j++)P.pine(c,j<14?R(j)*468:1430+R(j)*215,551+R(11+j)*65,110+R(115+j)*426,'#212849','#0d1934');
    p(c,'M0 535Q425 491 965 572L1600 492V900H0Z',lg(c,0,536,0,844,'#3b4250','#2b273c','#151b38'));
    for(let i=0;i<600;i++){
      const x=R(i)*1600,y=550+R(i+3)*300;
      e(c,x,y,2+R(i+99)*25,1+R(i+541)*6,i%2?'#fba58429':'#080e2344',null,0,-.061);
    }
    const blues=['#283350','#385672','#446978','#73a29b'];
    for(const [x,y,z] of [[30,183,1],[1488,506,.86],[1584,160,.7],[198,544,.54]]){
      P.leafMass(c,x,y,z*208,z*186,blues,x,97,29*z);
      for(let l=0;l<4;l++)P.leaves(c,x,y,z*222,z*214,blues[l],x+l*19,238,29*z);
    }
    P.grass(c,0,1599,558,72,blues,13,790);
    P.flowers(c,0,1599,494,557,['#7fa6ff','#debaff','#ede4d6'],11,87,4);
    glow(c,448,602,542,'#fd8048',.38);
    e(c,425,645,225,24,'#100e22a8');
    e(c,1109,664,242,26,'#0b1026be');
    // 路肩の石の面割り。苔、雲母、縁の照り返し。
    for(const [x,y,z] of [[1234,600,.54],[811,640,.27],[1076,589,1],[1296,671,.19],[647,711,.19],[759,744,.09]]){
      at(c,x,y,z,0,()=>{
        const rock='M-177 36Q-179 8-130-62L-61-113Q-35-127 77-100L153-37L179 33Q152 83 67 90L-120 78Z';
        p(c,rock,lg(c,-141,-91,95,70,'#fab37a','#836579','#4a4969','#252644'),ink,5);
        p(c,'M-177 36L-130-62L-61-113L-53-85L-100-38L-135 45Z','#ffe3a599');
        p(c,'M-130-62L-61-113Q-35-127 77-100L111-65L39-72L-76-50Z','#d0b3af');
        p(c,'M-135 45L25 63L124 19L102-59L153-37L179 33Q152 83 67 90L-120 78Z','#1d1f3980');
        p(c,'M58-63L91-40L74-18L76-40ZM-99 10L-91-24L-107-4Z','#3226386e');
        p(c,'M-165 3L-127-62L-62-111L-1-114M-119-54L-77-52L24-69',null,'#ffe4af',3);
        for(let i=0;i<116;i++)e(c,R(i+17)*220-116,R(i+3)*105-61,1+R(i)*4,1.4,i%2?'#17162c48':'#ffdaa84f');
        for(let i=0;i<4;i++)P.leafMass(c,63+24*i,-87+7*i*i,28,10,['#25314b','#376258','#8e9461'],22+i,15,10);
      });
    }
    for(let i=0;i<22;i++){
      const x=i%2?R(i)*260:1354+R(i)*277;
      at(c,x,745+R(i+19)*193,.62+R(i+8),R(i+67)-.55,()=>{
        p(c,'M0 0Q-51-141 2-246Q62-145 0 0Z',lg(c,0,-250,0,0,'#7daf94','#305063','#131c3d'),ink,2);
        p(c,'M0-1L2-234M2-128L-23-169M2-153L17-184',null,'#cae3b148',2);
      });
    }
    P.grass(c,0,1600,843,166,['#13142d','#161d35','#213957'],888,490);
    P.grass(c,0,729,739,110,['#233448','#2c4859','#4b6761'],339,295);
    P.grass(c,940,1530,722,76,['#233448','#2c4859','#4b6761'],409,285);
    P.flowers(c,0,1600,753,891,['#927bb7','#9098cb','#eda574'],44,70,8);
  }

  // 真鍮の手提げ灯。炎から遠い面には夜の青を残す。
  function lantern(c){
    const gold=trim(c,-159,318);
    for(const [w,col] of [[19,ink],[12,'#bf7341'],[5,brass]])
      p(c,'M-49-206C-157-383 157-383 49-206',null,col,w);
    p(c,'M-67-174L-59-243Q0-263 59-243L67-174Z',gold,ink,5);
    for(let x=-48;x<=48;x+=16)rr(c,x-4,-232,8,29,4,'#34162a',brass,1.5);
    p(c,'M-184-110Q-113-143-68-199H68Q113-143 184-110L165-86H-165Z',lg(c,-162,-160,138,-80,'#442238','#ec9d4e','#9e4834','#49233b','#ac5832'),ink,6);
    p(c,'M-162-119Q-110-145-67-193H-41L-93-119Z M31-191H53L100-119H80Z','#ffcc6938');
    p(c,'M-174-115Q-111-147-66-196M-110-123Q-83-142-58-181M117-119L85-152',null,'#ffe5a2',2);
    for(let j=0;j<15;j++){
      const x=(j-7)*18;
      e(c,x,-106,2.5,2.5,'#773a31',brass,1);
    }
    for(const x of [-139,-82,82,139])p(c,'M'+x+'-109L'+x*.4+'-192',null,'#ffd78988',3);
    for(const [y,w,h] of [[-250,71,13],[-203,84,14],[-116,190,18],[144,139,22],[170,156,26],[201,174,21]])
      rr(c,-w,y,w*2,h,h*.31,trim(c,-w,w*2),ink,4);
    p(c,'M-151-94H151L117 147H-117Z',rg(c,0,45,2,176,'#fffddf','#ffb553','#ff7c35','#9e3143'),ink,8);
    p(c,'M-151-94H-90L-63 145H-117Z M151-94H90L63 145H117Z','#fde49077');
    for(const s of [-1,1])at(c,0,0,[s,1],0,()=>{
      for(const [x,w] of [[157,17],[84,6]]){
        const d='M'+x+'-97L'+x*.76+' 146';
        p(c,d,null,ink,w+7);p(c,d,null,'#c26e34',w);p(c,d,null,'#fff0a1',2);
      }
      p(c,'M70-36L32-91H54Z M117-86L144-86L110 2Z','#fffad392');
    });
    rr(c,-93,94,186,45,14,'#71372d',ink,4);
    rr(c,-65,68,130,26,12,gold,ink,4);
    e(c,0,69,55,8,'#61212a');rr(c,-7,42,14,29,4,'#4b1723');
    for(let i=-4;i<=4;i++)star(c,19*i,114,7,'#ffb34e');
  }
  A.wayside=(c,v)=>{
    const t=v.still?2.7:v.t;
    c.drawImage(v.cache('dawn',night),0,0);
    at(c,416,411,1.06,0,()=>{
      c.drawImage(v.cache('lantern',g=>at(g,204,366,1,0,()=>lantern(g)),408,600),-204,-366);
      const x=9*sin(8*t)+4*cos(t*17);
      p(c,'M0 60Q-53 43-12-14Q0-39 '+x+' -60C50 10 32 42 0 60Z','#fffbd5');
      glow(c,0,0,217+sin(t*7)*14,'#ff913a',.45);
    });
  };
  function rune(c,id,x,y,s,color,a){
    if(a<=0)return;
    c.save();c.globalAlpha*=a;
    glow(c,x,y,s*1.22,color,.53);
    P.glyph(c,id,x,y,s,color,3.2,.8);
    P.glyph(c,id,x,y,s,'#fffdda',1.34);
    c.restore();
  }
  A.filament=(c,v)=>{
    const t=v.still?2.92:v.t;
    // 光の先が触れてはじめて地の色の下の字が見える。
    const u=ease(t,.72,2.77);
    for(let i=0;i<209;i++){
      const k=u+R(i)*.54-.54;
      if(k<0)continue;
      const d=(1-u+k)*.98,fade=(1-ease(t,2.65,3.68))*d;
      const x=416+658*k+sin(2*PI*k)*32,y=411+163*k-232*sin(PI*k)+cos(i*1.74+t*3)*35;
      glow(c,x,y,2+R(i+216)*14,'#ffd895',fade*.62);
      if(i%6===0)star(c,x,y,fade*7,'#fffdeb');
    }
    for(let j=0;j<3;j++){
      const a=ease(t,.38+.87*j,1.07+.92*j)*(1-ease(t,2.68+j*.35,3.98+j*.36));
      rune(c,['ig','vel','tera'][j],[416,758,1075][j],[407,251,574][j],j===2?121:100,['#ff6e23','#64e9ff','#ffae50'][j],a);
    }
    for(let i=0;i<61;i++){
      const x=(R(i)*1600+t*(22+R(95+i)*53))%1600,y=104+R(i+351)*536+19*sin(t*2+i);
      glow(c,x,y,3+10*R(i+21),'#ffd373',.4+.34*sin(t*2+i));
    }
  };

  const arch='M0 904V218Q0 103 250 23Q500 103 500 218V904Z';
  const starts=[.25,2.96,4.36];
  function tracery(c){
    const gilt=lg(c,0,0,0,640,'#ab5b29','#ffeda3','#cd8244','#7c3e31','#efc571','#c36f39','#773b32');
    for(let j=0;j<3;j++)at(c,26+j*524,0,1,0,()=>{
      for(const [w,col] of [[21,ink],[16,gilt],[9,'#552a36'],[4,gilt]])p(c,arch,null,col,w);
      for(const dir of [-1,1])at(c,250,0,[dir,1],0,()=>{
        p(c,'M5 11Q142 42 242 4Q201 65 237 128Q159 58 5 11Z','#522d42','#dc9453',2);
        p(c,'M66 25Q163 68 206 21Q198 35 161 49Q206 45 218 94Q192 55 162 58Z',gilt);
        for(let i=0;i<6;i++)e(c,150+13*i,20+4*cos(i*.72),2.1,2.1,'#ffe391');
        for(let i=0;i<3;i++)at(c,133+i*37,35+i*13,.78,.3+i*.26,()=>{
          p(c,'M-16 0Q-5-17 14 1Q2 11-16 0Z',gilt);
          p(c,'M-16 0H3',null,'#67373b',1.4);
        });
      });
      p(c,'M250 0L272 21L250 57L228 21Z',gilt,ink,3);
      p(c,'M250 9L263 22L250 44L237 22Z','#255475',ink,2);
      star(c,250,22,9,'#fff1ab');
      for(const x of [0,500])for(const y of [230,661]){
        p(c,'M'+x+' '+(y-73)+'l14 73 -14 73 -14-73Z',gilt,ink,2);
        e(c,x,y,12,15,'#1c4268','#ffdd94',3);star(c,x,y,7,brass);
      }
    });
  }
  A.houseWords=(c,v)=>{
    c.fillStyle='#201a32';c.fillRect(0,0,1600,900);
    [A.mill,A.loaf,A.forge].forEach((draw,j)=>at(c,26+j*524,0,1,0,()=>{
      c.clip(P.path(arch));
      const q=HV.clamp((v.t-starts[j])/1.65,0,1);
      draw(c,v,q);
      const wake=ease(v.t,starts[j]-.3,starts[j]+.55),past=ease(v.t,starts[j]+1.9,starts[j]+2.7);
      c.fillStyle=P.a('#110f2c',.64*(1-wake)+.23*past*(1-ease(v.t,5.98,6.65)));
      c.fillRect(0,0,500,900);
    }));
    c.drawImage(v.cache('gilt',tracery),0,0);
  };
  A.houseLight=(c,v)=>{
    starts.forEach((t,j)=>{
      const q=ease(v.t,t-.2,t+.68)*(1-ease(v.t,6.44,7.58));
      glow(c,276+524*j,25,91,'#ffe28b',.7*q);
      if(v.still)return;
      const f=(v.t-t)/1.1;
      if(f>0&&f<1){
        for(let i=0;i<24;i++){
          const k=f-i*.012;
          if(k<0)break;
          const x=276+j*524+34*sin(k*7),y=26+k*307;
          glow(c,x,y,24-i*.75,'#ffdf7f',.39*sin(f*PI));
          if(i===0)star(c,x,y,15*sin(f*PI),'#fffddb',k*2);
        }
      }
    });
    // 次の月明かりと同じ藍色を挟み、パンの輪郭と魔法使いの口元を分ける。
    c.globalAlpha*=ease(v.t,6.86,7.54);
    c.fillStyle=lg(c,0,0,0,900,'#171838','#3b3968','#181431');
    c.fillRect(0,0,1600,900);
  };
})();
