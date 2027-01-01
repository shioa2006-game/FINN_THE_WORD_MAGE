/* 090 白くなる名札。試写だけに使う原画。
 * 1254×627。左右とも画面左の手の座標で設計し、名札の両端を軽く支える。
 * 紙を支える親指と、裏側に添える指を別の面に置く。手首から母指球への輪郭は途中で閉じない。
 */
(() => {
  'use strict';
  const H = window.HandStudy;
  const {path:p, ellipse:e, at, clip, linear:lg, radial:rg, mix, ramp, paper, face} = H;
  const edge='#532419', crease='#94402b', seam='#401f24';

  // 伸ばした関節と曲げた関節。各曲線の両端と接線を対にし、指の節を保つ。
  const joints=new Map();
  function flex(u,open,bent){
    const key=open+'|'+bent;
    let parts=joints.get(key);
    if(!parts){
      const parse=s=>s.match(/[MLCQZ][^MLCQZ]*/g).map(c=>[c[0],...c.slice(1).trim().split(/ +/).map(Number)]);
      const a=parse(open), b=parse(bent);
      parts=a.map(([op,...v],i)=>{
        if(op!==b[i][0]||v.length+1!==b[i].length)throw Error('名札の関節と接線 '+i);
        return [op,v,b[i].slice(1)];
      });
      joints.set(key,parts);
    }
    const d=new Path2D();
    for(const [op,a,b] of parts){
      switch(op){
        case 'M':d.moveTo(mix(a[0],b[0],u),mix(a[1],b[1],u));break;
        case 'L':d.lineTo(mix(a[0],b[0],u),mix(a[1],b[1],u));break;
        case 'Q':d.quadraticCurveTo(mix(a[0],b[0],u),mix(a[1],b[1],u),mix(a[2],b[2],u),mix(a[3],b[3],u));break;
        case 'C':d.bezierCurveTo(mix(a[0],b[0],u),mix(a[1],b[1],u),mix(a[2],b[2],u),mix(a[3],b[3],u),mix(a[4],b[4],u),mix(a[5],b[5],u));break;
        case 'Z':d.closePath();break;
      }
    }
    return d;
  }
  function rear(g,u){
    const f=(a,b)=>flex(u,a,b),dy=-32*u,dx=30*u;
    // 小指から手のひらまで。札の下端にできる影で厚みを出す。
    const back=f(
      'M128 490Q169 408 209 325Q245 228 329 248L386 262L380 406Q366 454 318 458Q295 509 230 526Z',
      'M173 454Q185 393 221 287Q255 197 337 215L382 245L371 430Q349 486 302 490Q289 496 247 518Z');
    p(g,back,lg(g,213,380,347,427,'#af5e44','#ed9d73','#bf674d','#ef996f'),edge,2.9);
    clip(g,back,()=>{
      p(g,f('M322 391Q312 428 319 455Q311 469 291 493Q294 455 322 391Z',
        'M334 378Q323 425 301 488Q288 496 269 504Q296 446 334 378Z'),'#7633255c');
      p(g,f('M319 399Q329 432 311 470','M321 386Q327 455 294 495'),null,'#763721b8',2.2);
      p(g,back,rg(g,322+13*u,385,90,'#441515cc','#5a1a1569','#712e1a00'));
      p(g,f('M328 427Q331 449 324 458L334 457Q334 435 340 428Z',
        'M333 436Q323 467 309 485L317 485Q326 457 345 441Z'),'#68231941');
    });
    // 紙を支える人差し指と内側の折れ目。
    const index=f(
      'M197 293Q196 275 217 249L261 201Q273 187 287 187L330 183Q353 194 337 234L300 237Q279 270 250 287L221 307Z',
      'M244 261Q249 234 259 184L261 178Q268 163 283 158L331 142Q355 158 343 202L313 202Q286 214 268 248L246 268Z');
    p(g,index,lg(g,251,214+dy,292,256+dy,'#fff0d0','#ffd4af','#e88e65','#aa5238','#6f2f24'),edge,2.7);
    clip(g,index,()=>{
      p(g,f('M275 197Q289 212 302 243L325 241L327 177L279 180Z',
        'M277 163Q293 175 303 207L337 200L339 141L293 152Z'),
        lg(g,282,189+dy,288,239+dy,'#ffe0be','#ffc298','#b55332'));
      p(g,f('M278 203Q286 216 297 241L302 241Q289 217 278 203Z',
        'M278 169Q289 182 294 200L303 199Q291 179 278 169Z'), '#8437216b');
      p(g,f('M285 212Q289 224 301 240','M281 168Q286 178 301 192'),null,'#84372190',1.4);
      p(g,index,lg(g,298,190,320,190,'#49212000','#6a311771','#4a140beb'));
      p(g,index,null,lg(g,253,207+dy,276,231+dy,'#ffecbfbe','#f8c58a05','#5621206d'),6);
      p(g,index,null,edge,2.2);
    });
    // 中指の付け根が折れ、握ると指の外側が少しせり出す。
    const knuckle=f(
      'M176 357Q183 318 193 290Q199 275 213 266L226 262Q244 251 258 261Q278 263 289 304L279 355Z',
      'M188 377Q194 352 201 305Q198 252 213 243L244 227Q266 211 273 225Q292 248 306 314L268 356Z');
    p(g,knuckle,lg(g,184+dx,285+dy,244+dx,321+dy,'#ffeac9','#ffc396','#d47c59','#7d3527'),edge,2.6);
    clip(g,knuckle,()=>{
      p(g,knuckle,null,lg(g,193,253,238,292,'#fff2ce','#ffdfaa00'),7.5);
      p(g,knuckle,null,'#63251c',2.5);
    });
    p(g,f('M269 275Q298 234 319 228L325 321L270 344Z',
      'M292 238Q305 207 334 180L339 305L312 324Z'),
      lg(g,272,285+dy,319,263+dy,'#94482e','#b46444','#6b2b20'),edge,2.6);
    p(g,f('M265 269Q293 284 302 330L258 351Z','M291 216Q323 238 328 279L287 298Z'),
      lg(g,277,278+dy,304,286+dy,'#b95d40','#803420'),crease,1.7);
  }

  function nail(g,x,y,u,phi){
    // 甲と爪の先は向きをそろえて沈む。白い先端と、爪の根元に反射する光。
    at(g,x,y,[1+.04*u,1+.075*u],phi,()=>{
      const d='M-21 -13Q-5 -20 12 -15C23 -13 24 2 18 11Q11 19 -10 17Q-18 16 -20 12Q-22 0 -21 -13Z';
      p(g,'M-24 -15Q0 -23 14 -16Q26 -14 24 6Q22 20 0 20Q-22 20 -24 11Z',
        lg(g,-20,-12,12,19,'#ad512c20','#ac41268a'));
      p(g,d,lg(g,7,-16,0,18,'#eba478','#ffe6c9','#ffbd99','#eb8865'),'#b66241',1.45);
      clip(g,d,()=>{
        p(g,'M-22 -18L-14 -16Q-7 -1 -16 16L-24 18Z',
          lg(g,-17,-14,-18,18,'#fff8df','#ffe4cb','#ffd7bd'));
        p(g,'M-12 -11Q2 -15 16 -10Q-1 -12 -11 -6Z','#fff7d8b8');
        p(g,'M-17 -11L-12 -8L-13 3L-18 2Z','#fff8ec');
        p(g,'M-2 16Q17 16 20 6Q20 16 12 18Z','#dd7b5b9c');
      });
    });
  }
  function front(g,u,s){
    const f=(a,b)=>flex(u,a,b);
    // 手の甲、第一関節、指腹、爪の三つの角度。右の親指は少し低く支える。
    const v=s*(1-u),q=u*(1-u), x=388+53*u-6*v, y=288+4*u+21*v-33*q;
    const dir=-.57+.59*u+.20*v;
    const bendX=326+54*u, bendY=293-42*u+13*v-29*q;
    const wx=257+52*u,wy=328-55*u+6*v-21*q;
    const a=x-19*Math.sin(dir),b=y+19*Math.cos(dir);
    function thumb(d){
      d.bezierCurveTo(wx+24,wy-6+6*u,bendX-19,bendY+4,bendX-8,bendY+1);
      d.bezierCurveTo(bendX+15,bendY-6,x-23,y-24+11*(1-u),x-4,y-22+2*(1-u));
      d.bezierCurveTo(x+20,y-27,x+36,y-7,x+26,y+12);
      d.bezierCurveTo(a+15,b+9,a-12,b+23+14*u,a-46,b+31+8*u);
      d.bezierCurveTo(a-60,b+34+6*u,315+40*u,363-14*u+9*v,301+49*u,386-31*u);
    }
    const hand=new Path2D();
    hand.moveTo(117+34*u,485-43*u);
    hand.quadraticCurveTo(151+33*u,420-27*u,161+33*u,384-23*u);
    hand.bezierCurveTo(174+31*u,342-43*u,179+32*u,326-26*u,187+35*u,290-36*u);
    hand.quadraticCurveTo(192+37*u,273-44*u,208+39*u,260-38*u);
    hand.quadraticCurveTo(222+47*u,247-38*u,232+54*u,242-48*u);
    hand.bezierCurveTo(253+51*u,236-63*u,279+47*u,260-71*u,wx+13-3*u,281-57*u);
    hand.quadraticCurveTo(wx+8,wy-21,wx,wy);
    thumb(hand);
    hand.bezierCurveTo(287+54*u,433-42*u,271+55*u,460-39*u,242+48*u,479-39*u);
    hand.quadraticCurveTo(226+34*u,509-41*u,211+29*u,545-25*u);
    hand.closePath();
    const pad=new Path2D();
    pad.moveTo(wx,wy);thumb(pad);
    pad.quadraticCurveTo(263+37*u,414-38*u,218+43*u,399-23*u);
    pad.lineTo(201+38*u,358-47*u);
    pad.quadraticCurveTo(wx-26,wy+6,wx,wy);
    pad.closePath();

    // 札のしわに重ねる接触影。
    at(g,x-7,y+18,[1,.64],dir,()=>{
      e(g,-11,4,82,76,rg(g,-7,5,73,'#39102390','#5d31474a','#61435a00'));
    });
    at(g,4-6*u,10-3*u,1,0,()=>{
      p(g,pad,lg(g,300+21*u,300,398,350,'#3d0f1900','#3b122c63','#49193b38'));
    });
    const dx=42*u,dy=-32*u;
    p(g,hand,rg(g,243+dx,333+dy,178,'#ffe2c3','#fcc09a','#e79066','#a24e34'));
    clip(g,hand,()=>{
      // くぼみにたまる赤み。視線が手の付け根に止まらないよう境目をぼかす。
      const depression=new Path2D();
      depression.moveTo(wx-64,wy-68);
      depression.quadraticCurveTo(wx-18,wy-54,wx-3,wy+1);
      depression.lineTo(wx,wy);
      depression.quadraticCurveTo(wx+8,wy-21,wx+13-3*u,281-57*u);
      depression.lineTo(wx+16,wy-98);
      depression.closePath();
      p(g,depression,rg(g,wx+4,wy-23,68,'#92281ba6','#df774d6c','#e5845b00'));
      p(g,hand,rg(g,wx-7,wy-18,69,'#ba4e2e6f','#cc764535','#e5845b00'));
      p(g,f('M228 254Q254 258 274 278M214 284Q243 296 259 326M217 313Q246 312 257 328',
        'M279 210Q303 215 318 254M247 225Q288 237 307 269M252 244Q282 249 307 272'),
        null,lg(g,218+dx,285+dy,264+dx,280+dy,'#a94f2c09','#963d28'),2);
      p(g,f('M185 314Q183 278 221 255Q200 274 197 297L153 413Z',
        'M214 278Q220 223 259 216Q228 233 230 255L189 394Z'),
        lg(g,205,239,161,415,'#ffecc4c9','#ffe6cd1a'));
      p(g,hand,rg(g,wx-14,wy+21,76,'#ffe4c699','#fcb79100'));
      p(g,pad,rg(g,x-11,y-7,139,'#ffdaaf','#ffc497c5','#ffb58100'));
      p(g,hand,rg(g,wx+1,wy+29,41,'#ffe6c6f3','#ffd7b692','#ffc99d00'));
      at(g,bendX-62,bendY+76,[1,.39],-.9,()=>{
        e(g,0,0,87,88,rg(g,0,0,76,`rgba(170,66,30,${.045+.14*u})`,`rgba(229,118,71,${.065+.16*u})`,'#d8754600'));
      });
      p(g,pad,rg(g,a-21,b+49,86,'#ac4f32b0','#c45a3e00'));
      p(g,`M${a+33} ${b-13} Q${a+10} ${b+18} ${a-26} ${b+18}
        Q${bendX} ${bendY+87} ${wx-28} ${wy+73}L${wx+5} ${wy+160}L${a+43} ${b+72}Z`,
        rg(g,a-19,b+32,102,'#a24a2f6c','#dd714700'));
      p(g,hand,rg(g,bendX-25,bendY+7,52,'#fff0cca2','#ffe7c500'));
      p(g,pad,null,lg(g,bendX-23,bendY-7,bendX-18,bendY+20,'#ffe1bdc8','#fff3cd00'),6);
      // 第二関節の小さなふくらみは押し込むにつれ高くなる。
      at(g,bendX+7-6*u,bendY+19+5*u,[1,1+.33*u],dir,()=>{
        e(g,0,4,36,40,rg(g,-1,0,34,'#ffdfbd','#ffbf93af','#e8875d00'));
        p(g,'M-11 -20Q-19 4 -5 21Q-15 -1 -6 -16ZM4 -17Q0 0 8 14Q6 0 10 -14Z','#d6744970');
        e(g,-3,0,3,10,'#fff3d752',null,1,-.22);
      });
      nail(g,x,y,u,dir);
      p(g,f('M304 383Q288 404 248 403Q284 412 302 394Z',
        'M359 349Q337 366 293 342Q328 366 355 360Z'),
        lg(g,261+dx,394+dy,294+dx,395+dy,'#8a381f00','#9531289a'));
      p(g,f('M314 370Q280 454 231 483Q275 458 304 433Z',
        'M355 352Q326 419 281 441Q322 427 354 407Z'),'#97412336');
      p(g,hand,null,lg(g,168+dx,258+dy,222+dx,259+dy,'#fff6db','#ffedbd16','#f5be7f2b'),7);
    });
    p(g,hand,null,rg(g,232+43*u,241-43*u,46,`rgba(93,37,16,${.05+.95*u})`,`rgba(117,40,22,${.21+.79*u})`,edge),2.5);
    const web=new Path2D();
    web.moveTo(wx-43,wy+20);web.quadraticCurveTo(wx-30,wy+7,wx,wy);
    p(g,web,null,lg(g,wx-42,wy,wx,wy,'#9b422400','#963724ae'),2.1);
    // 薬指の下に見える母指球の短い折れ目。
    p(g,f('M302 386Q287 405 263 403M267 459L249 477',
      'M350 354Q332 375 299 370M314 421L287 435'),null,'#9d392558',2.1);
  }
  function button(g,x,y){
    at(g,x,y,1,0,()=>{
      e(g,1,4,14,13,'#300a2859');
      e(g,0,0,13,13,lg(g,0,-11,0,12,'#fff6a3','#f4ab37','#773913'),seam,2.1);
      e(g,0,0,10,10,rg(g,-3,-5,15,'#fff7de','#ffd35b','#c06817'));
      e(g,-4,-5,4.4,3.4,'#fffada');
      p(g,'M6 -7Q14 2 4 8',null,'#ffcd73',1.5);
    });
  }
  function braid(g){
    // 黄色いひもはフィンの左だけ。手首の二周と結び目で太さと照りを分ける。
    const knot=rg(g,140,446,65,'#fff5a9','#ffbf38','#be6712','#f4a324','#ffc641','#a85915');
    function cord(d,width=9){
      p(g,d,null,'#512219',width+3);
      p(g,d,null,knot,width);
      at(g,-1,-1.5,1,0,()=>p(g,d,null,'#fff0a582',width*.34));
    }
    cord('M80 471C73 459 114 465 140 440C172 460 251 527 216 613');
    cord('M116 481C130 449 147 436 167 423Q181 408 186 419Q191 432 141 439');
    cord('M141 445C146 365 77 380 113 426Q129 443 141 445Z',8.6);
    cord('M141 443C80 399 69 464 108 451Q124 447 141 443Z',8);
    cord('M84 468Q124 455 139 445C158 451 224 521 211 619');
    at(g,141,446,1,.67,()=>{
      e(g,0,0,9,14,lg(g,-9,0,11,0,'#8e4714','#ffcf42','#ffec91','#b15809'),seam,1.7);
      p(g,'M-6 7Q-7 0 -5 -6',null,'#fffcce',2.2);
    });
    p(g,'M110 394Q122 385 132 400M101 427Q87 428 86 436M172 422L178 417',
      null,'#fff8bf',2.3);
  }
  function cuff(g,u,s){
    // ひもは向かって左。反対側は縫い込んだ一本の金線が見える。
    at(g,35*u-5*s,(-38+4*s)*u,1,-.012*s,()=>{
      const turn='M62 499Q91 445 139 430C174 416 251 475 255 549Q256 580 212 628L140 663L-25 594Z';
      p(g,turn,lg(g,210,469,140,550,'#f7d9b9','#fff3d7','#dfb592','#af7159'),seam,3);
      clip(g,turn,()=>{
        p(g,turn,rg(g,118,510,119,'#6a322ab0','#991c1300'));
        p(g,turn,null,'#fffbe7ac',6);
        p(g,turn,null,seam,2.6);
      });
      const stripe='M104 442C165 396 246 542 239 601';
      clip(g,turn,()=>{
        p(g,stripe,null,'#a35f2b',3.9);
        at(g,0,-.7,1,0,()=>p(g,stripe,null,'#ffde80',1.8));
      });
      const navy='M-112 644L82 477C110 454 166 508 194 581Q217 634 215 761H-123Z';
      p(g,navy,lg(g,28,516,154,639,'#111226','#23243c','#19192f','#080c20'),seam,2.8);
      clip(g,navy,()=>{
        p(g,'M-121 700Q83 462 122 472Q87 470 83 496L-60 678Z','#9fa8d01c');
        p(g,'M-102 603L-29 714L154 497L128 468Z','#9e8ed212');
        p(g,'M181 570Q122 588 76 730L214 701Z','#0a0b1b45');
        p(g,navy,null,'#f8d69b29',6);
      });
      const tape='M6 527Q43 475 85 500C145 526 195 618 195 715';
      clip(g,navy,()=>{
        p(g,tape,null,'#251422',8);
        p(g,tape,null,lg(g,42,509,177,616,'#f4ae41','#ffdf91','#ba6c2d','#ffcb62','#b46125'),5.4);
        at(g,.7,-1.6,1,0,()=>p(g,tape,null,'#fff7cb97',1.4));
      });
      if(!s)braid(g);
      button(g,s?127:111,s?505:491);
    });
  }
  // 白紙になった原画を画布ごとに一度だけ描く。再描画による輪郭の微細なちらつきも防ぐ。
  const stills=new WeakMap();
  H.register('090',(g,t)=>{
    const blank=.41;
    const still=stills.get(g);
    if(t>=blank && still && still.width===g.canvas.width && still.height===g.canvas.height){
      g.drawImage(still,0,0,1024,512);
      return;
    }
    const fade=ramp(t,.13,blank);
    // 白紙になる瞬間に見本の1.900秒の傾きへ。以後は指も紙も動かさない。
    const sway=Math.sin(2*Math.PI*(1.9/4.2)*Math.min(1,t/blank));
    at(g,512,256,1024/1254,-.006*sway,()=>{
      g.translate(-627,-313.5+2*sway);
      for(const side of [0,1])face(g,side,()=>rear(g,0));
      paper(g,0,0,fade);
      for(const side of [0,1])face(g,side,()=>{
        front(g,0,side);
        cuff(g,0,side);
      });
    });
    if(t>=blank){
      const image=document.createElement('canvas');
      image.width=g.canvas.width;
      image.height=g.canvas.height;
      image.getContext('2d').drawImage(g.canvas,0,0);
      stills.set(g,image);
    }
  });
})();
