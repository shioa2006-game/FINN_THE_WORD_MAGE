/* 中庭へ駆け込む一歩手前。制服は着慣れず、鞄の革だけが手になじむ。 */
(() => {
  'use strict';
  const A=window.CineArt,P=HV.pen,U=Uniform,{sin,cos}=Math;
  const ease=(v,a,b)=>U.smooth((v-a)/(b-a));
  const brush=c=>({
    at:(...a)=>P.at(c,...a),e:(...a)=>P.e(c,...a),g:(...a)=>P.lg(c,...a),
    p:(...a)=>P.p(c,...a),l:(d,k,w=1)=>P.p(c,d,null,k,w),
    clip:(d,f)=>{c.save();c.clip(P.path(d));f();c.restore();}
  });
  function cloak(c,h){
    const {p,l,g,at}=brush(c);
    const ink='#2a1826',gold=g(-130,10,114,128,'#87472c','#f2a54f','#fff3b2','#cd793a','#ffe883');
    // 前に傾く胸と風で外に逃げるケープ。首、折り返し、白い立ち襟。
    p('M-170 137Q-136 55 -108 42L-35 9Q21 -6 64 17Q138 49 166 84L180 145Z',g(-124,15,100,89,'#453c61','#211938','#393453','#877497'),ink,2);
    p('M-66 14L-23 -1L52 -2L93 21L37 131H-8Z','#211834',ink,1.2);
    p('M-32 -56Q-25 -11 -43 11L15 50L45 11Q33 -15 40 -61Z',
      g(1,-18,29,39,'#9a3d37','#db7651','#ffe5b5'),ink,1.8);
    p('M-26 -6Q3 15 33 -5Q15 26 13 40Z','#ab49418f');
    p('M-56 -1Q-48 9 13 33Q36 24 52 7L55 57L19 86L-42 45Z',g(-50,14,27,51,'#daab7d','#ffe2bf','#fff8db','#f1b979'),ink,1.7);
    l('M-43 15L2 34L14 81M23 78L27 33L46 18','#a95b3d',1.2);
    l('M-41 18L0 35L11 78M29 34L46 21','#fffce3',1.8);
    p('M-42 6L-108 31Q-121 33 -142 61Q-180 111 -199 106L-214 123Q-116 113 -89 139L-44 132L26 71Z',
      g(-135,40,-77,134,'#73648b','#403d69','#312a48','#201c3a'),ink,2.1);
    p('M-184 105Q-153 92 -131 62Q-111 33 -92 34Q-115 56 -122 73Q-104 61 -89 48Q-97 76 -139 92Q-153 91 -184 105Z','#9b91bc66');
    p('M-117 100Q-51 46 -48 34Q-49 69 -69 83Q-55 80 -37 71L-29 79L-53 120Z','#17132c91');
    p('M-45 7L-61 14Q-44 33 12 74L10 79Q-41 48 -69 17Z',gold,ink,1.35);
    p('M51 6L83 17Q118 26 138 45Q148 52 163 80Q187 116 209 112L212 126Q158 114 80 148L13 72Z',
      g(80,18,111,131,'#bba2aa','#6a5c82','#45406e','#242543'),ink,2.2);
    p('M167 89Q137 42 107 44L130 76Q105 65 96 40Q95 72 112 84Q111 95 157 90Z','#d4c4cf66');
    p('M58 8L70 12Q63 36 25 77L19 72Q54 35 58 8Z',gold,ink,1.3);
    l('M-139 59Q-121 39 -107 35L-69 21M61 14Q93 25 122 40Q135 49 158 78','#f4ce92',1.9);
    l('M69 24Q86 31 92 38M-90 33L-106 47M114 34Q135 39 148 64','#fff2b3',1.2);
    // 左肩に渡した革ひも。先に金具と革を描いてから指と手首を重ねる。
    at(94,28,1,.12+h*.02,()=>{
      const belt='M-15 -5Q-9 -13 11 -8Q19 -3 16 22L-3 115L-50 153Q-9 52 -15 -5Z';
      p(belt,g(-28,63,18,68,'#40202e','#854333','#a65e38','#562736'),ink,2);
      l('M-13 -2Q-9 38 -34 123M11 -4Q17 29 -10 117','#eeab58',1.6);
      c.save();c.setLineDash([2.1,3.25]);l('M-10 1Q-6 36 -31 123M8 0Q14 29 -14 117','#eabf87',.86);c.restore();
      P.rr(c,-20,4,39,24,3,null,ink,7);
      P.rr(c,-20,4,39,24,3,null,g(-18,0,17,32,'#ffecaa','#b67141','#fee4a2'),4);
      l('M-14 2H13M-1 14V29','#fff0a1',2);
      U.stud(c,-2,16,2.1,2);
    });
    at(15,70,.95,.04,()=>U.clasp(c,2,'seifuku'));
    l('M-9 57Q4 52 14 60M19 57Q29 52 38 56','#fffac3',1.26);
    P.glow(c,36,56,32,'#ffdc78',.44);
  }
  function grip(c,h,pull){
    const {at,p,l,g,e}=brush(c),ink='#633337';
    at(93-1.6*pull,72+3*h-6*pull,.88,-.05-.07*pull,()=>{
      const palm=g(32,-7,8,63,'#ffecbd','#ffd1a2','#ed915f','#bc6250');
      p('M23 84L11 55Q-3 46 -12 25Q-17 16 -19 -3Q-21 -16 -7 -22L8 -20Q23 -27 31 -9C43 10 36 33 41 46L57 75Z',palm,ink,2);
      p('M-7 23Q8 36 23 37Q19 44 28 59L15 62Z','#ca69577a');
      p('M-8 -19Q-13 -28 -26 -25C-31 -24 -34 -13 -26 4L-5 12Z',palm,ink,1.44);
      const fingers=[
        'M22 -9Q19 -20 6 -24L-18 -27C-26 -28 -33 -23 -28 -16Q-23 -12 -8 -11L5 -8L11 0',
        'M15 -4Q12 -10 3 -12L-21 -14C-30 -15 -34 -8 -29 -3Q-25 1 -14 1L-2 3L8 9',
        'M12 6Q6 1 -4 0L-22 -1C-30 -2 -32 5 -26 10Q-20 13 -13 13L0 17L8 21',
        'M8 17Q-2 14 -16 12C-27 10 -28 18 -20 22L-2 29Q8 34 14 29'];
      for(let i=0;i<4;i++){
        const y=-22+i*12.36;
        p(fingers[i],g(-6,y-3,-7,y+12,'#fff0c6','#ffdcae','#fac08d','#d67354'),ink,1.42);
        e(-21+i*1.95,y+2,3.9-i*.29,2.5,'#ffdfb5','#e69267',.57,.11);
        l('M-9 '+(y-1)+'q3 1 2 4','#d4855c',.79);
      }
      l('M23 -15Q35 -5 36 15M-24 -25L-12 -24M-20 1L-8 2','#fff3c0',1.8);
      p('M4 59Q30 57 45 35L63 58L15 91Z',g(12,67,46,45,'#ac7862','#f6d6b9','#fff9dc'),ink,1.82);
      l('M11 64Q29 63 48 44','#ac7656',.87);
      p('M4 80Q17 70 53 50L85 96L10 104Z',g(30,94,65,51,'#24203c','#605682','#afa3b8'),'#281a2b',2);
      l('M9 83L54 55','#f5cc83',3.4);
    });
  }
  // 虹彩の線は瞳の中で不動。両目と全コマで同じ座標を使う。
  const iris=Array.from({length:51},(_,j)=>{
    const a=j*.1232,b=5.7+1.76*sin(j*6.6);
    return `M${b*cos(a)} ${b*sin(a)*1.33}L${(b+3.4)*cos(a)} ${(b+3.4)*sin(a)*1.26}`;
  });
  // 目の開閉と前髪は既存原画と同時刻。塔の反射は瞳の下側にだけ置く。
  function reflected(c,x,y,right,o){
    const {at,e,g,p,l,clip}=brush(c);
    const f=right?-1:1,k=1.06*(1-o.blink),z=(1-k)*6.4;
    if(k<.15)return;
    at(x,y,[f*(1+f*o.turn*.034),1],-.045,()=>{
      const eye=`M-19 ${z-2*k} C-15 ${z-15*k} 9 ${z-21.2*k} 19.5 ${z-4.1*k} C20 ${z+14.3*k} -2 ${z+24.2*k} -16 ${z+8.3*k} Q-18 ${z+5*k} -19 ${z-2*k}Z`;
      clip(eye,()=>{
        at((right?3.95:4.4)+f*o.look*5.65,-.4,[f*1.06,1.06],-.04,()=>{
          c.save();c.beginPath();c.ellipse(0,0,10.73,13.19,0,0,7);c.clip();
          e(0,-2,12,17,g(0,-13,0,14,'#211a2b','#17282e','#537733','#bdde64','#fff38a'));
          for(let j=0;j<iris.length;j++)l(iris[j],j%3?'#34323855':'#fffcc461',.27);
          e(.62,-2,4.35,6.18,g(0,-8,0,5,'#181322','#242227','#3a4025'));
          e(-1,-8,14,6,g(0,-14,0,-1,'#180e20db','#37162c00'));
          if(o.lit){
            at(1.1-o.look*1.35,6.5,.91,-.07,()=>{
              c.globalAlpha*=.54;
              p('M-12 -1Q-1 3 12 -1V5Q0 10 -12 5Z',g(0,-1,0,7,'#b2ffff','#fcf89d','#fff8b700'));
              for(let j=0;j<6;j++){
                const dx=j*3.13-7.73,dy=-1-.91*(2.5-Math.abs(j-2.5));
                at(dx,dy,1,.028*dx,()=>{
                  p('M-1 5V0H1V5Z','#fff7d3');
                  p('M-1.35 0L0 -3.1L1.35 0Z',['#ae6757','#5443a4','#915599','#3b9583','#bb7b20','#b74f51'][j]);
                  e(0,-3.1,.29,.29,'#fffcc9');
                });
              }
            });
            e(7,-5,4.5,5.1,P.rg(c,7,-5,0,5,'#ffffad','#ffe05816'));
            P.star(c,6.7,-4.5,1.78+.6*sin(o.t*2),'#ffffd9');
          }
          e(-4.9,-6.5,2.85,2.18,'#fffefa',null,0,-.17);
          e(-7.1,-4.7,.79,.9,'white');e(5.24,7.35,1.41,1.02,'#fffede');
          e(-6,3,.77,.72,'#fffdad');
          c.restore();
        });
      });
    });
  }
  function smile(c,o){
    const {p,e,l,g,at,clip}=brush(c);
    const h=o.joy, w=7.4+h*10, height=11.4+1.9*h+sin(o.t*2.12)*.68;
    at(325.4,226,1,-.043,()=>{
      // 原画の頬の色になじませ、息をのんだ丸い口元から笑みに。
      e(0,2,30,20,P.rg(c,0,2,12,24,'#ffdfbd','#ffdcba','#ffdbb700'));
      const top=`M${-w} 0Q-2 ${-8+13.8*h} ${w} -1`;
      const mouth=top+`C${w+3-4*h} ${height} ${-w*(1.5-.76*h)} ${height*1.41} ${-w} 0Z`;
      p(mouth,g(0,-3,0,14,'#502031','#a33b36','#f68065'),'#72322a',1.07);
      clip(mouth,()=>{
        e(2,13,w*.81,6,g(0,7,0,16,'#ffb18c','#f67161'));
        if(h>.07){
          c.globalAlpha*=h;
          p(top+' Q0 8 -17 1Z','#fffcec');
        }
      });
      l(top,'#742627',1.21);
      l('M-5 16q3.5 1.7 8 .55','#fff0cf',1.14);
    });
  }
  function face(c,o){
    const {at,p,l,e,g}=brush(c);
    U.fin(c,o);
    c.save();
    // 額にかかる髪を除外。前髪の先を虹彩の映り込みが透過しないようにする。
    const m=c.getTransform();
    c.translate(o.turn*2+315+o.turn*3,69);c.rotate(-o.sway*.010);c.translate(-315,-69);
    c.clip(P.path('M259 167L280 164L298 132Q302 161 303 176Q309 170 312 156Q312 183 303 194Q319 188 329 170Q326 180 322 186C340 174 349 148 350 121Q366 134 377 159L380 173Q381 194 368 209L367 241L288 251L282 214L271 206Z'));
    c.setTransform(m);
    at(o.turn*7,-o.turn*.5,1,0,()=>{
      reflected(c,284,189,false,o);reflected(c,359,184,true,o);
      smile(c,o);
      l('M322 207Q326 206 327 210','#fff4c8',1.06);
      for(let j=0;j<2;j++){
        const x=j?361:283,y=j?207:213;
        e(x,y+1,21,12,P.rg(c,x,y,1,21,'#ff834627','#fd594300'));
        e(x-1,y-2,3.1,.73,'#fff1cf',null,0,-.08);
        e(x+4,y-2,.9,.64,'#fff6d3');
      }
    });
    c.restore();
    if(o.lit){
      // 縁だけを明るく起こし、頬に空の青い反射を拾う。
      l('M334 55Q364 57 388 91M409 131Q429 143 439 125M417 177Q425 183 432 180M383 204Q372 237 356 241','#ffe4a1b0',1.42);
      l('M217 186Q241 192 253 172M224 204Q219 210 220 217','#acc5f2ab',1.37);
      e(375,117,77,59,P.rg(c,378,115,0,68,'#ffce593d','#fff19500'));
      P.glow(c,394,96,55,'#fff47d',.45);
    }
  }
  // 右肩とケープは最大でも x=1250 まで。空白の列を人物・朝日とも確保しない。
  const width=1280,ticks=new WeakMap();
  A.firstSight=(out,v)=>{
    const target=v.cache('student',()=>{},width), c=target.getContext('2d');
    const frame=Math.round(30*v.t);
    if(ticks.get(target)!==frame){
      const t=frame/30,joy=ease(t,2.88,4.65),s=v.still?0:sin(t*1.8);
      const blink=a=>ease(t,a,a+.08)*(1-ease(t,a+.13,a+.24));
      const o={t,mood:'happy',turn:.94,lit:v.light,joy,lod:2,
        look:.48+(v.still?0:.33*ease(t,.62,.97)-.41*ease(t,2.55,2.82)+.3*ease(t,5.12,5.44)),
        blink:v.still?0:blink(2.68)+blink(7.42),
        sway:v.still?0:1.4*sin(t*2.8)+sin(t*1.8)+.27*sin(t*3.7)};
      c.clearRect(0,0,target.width,target.height);
      P.at(c,699,629+3*s-6*joy,2.46,-.068,()=>{
        cloak(c,s);
        P.at(c,7,7,1,-.06-.037*joy-.018*s,()=>{
          c.translate(-323,-253);face(c,o);
        });
        // まばたきのあと、手を少し滑らせて革ひもを握り直す。
        const pull=v.still?0:ease(t,2.86,3.29)-.77*ease(t,3.46,4.29)-.23*ease(t,4.43,5.31);
        grip(c,s,pull);
      });
      if(v.light){
        const sun=v.cache('sun',a=>{
          a.fillStyle=P.lg(a,202,479,1051,202,'#62276938','#bd573306','#ffea8c0a','#ffce6858');
          a.fillRect(0,0,1600,900);
          a.fillStyle=P.rg(a,1116,54,0,492,'#fffed9d1','#fff7b43a','#ffbd5300');a.fillRect(623,0,977,547);
        },width);
        c.save();c.globalCompositeOperation='source-atop';c.drawImage(sun,0,0);c.restore();
      }
      ticks.set(target,frame);
    }
    out.drawImage(target,0,0);
  };
})();
