/* 言葉が帰る夜・第一景。崖下から見上げた「しずかな書庫」。
 * 絵地図の袖廊と二階の扉、名のない間の天球儀を外側から描く。
 * 文字の軌跡とカメラは別の層。遠景と建物はまとめて一度だけ描く。 */
(() => {
  'use strict';
  const A = window.CineArt = window.CineArt || {};
  const {PI, sin, cos, abs} = Math, turn = PI * 2;
  function mist(c,x,y,w,h,col,k) {
    c.save(); c.translate(x,y); c.scale(w,h);
    const g=c.createRadialGradient(0,0,0,0,0,1);
    g.addColorStop(0,col); g.addColorStop(.52,col+'62'); g.addColorStop(1,col+'00');
    c.globalAlpha*=k; c.fillStyle=g; c.fillRect(-1,-1,2,2); c.restore();
  }
  function spark(c,x,y,r,col) {
    c.fillStyle=col; c.beginPath(); c.moveTo(x,y-r);
    c.quadraticCurveTo(x,y,x+r*.74,y); c.quadraticCurveTo(x,y,x,y+r);
    c.quadraticCurveTo(x,y,x-r*.74,y);c.quadraticCurveTo(x,y,x,y-r); c.fill();
  }

  function paint(c) {
    let seed = 4821;
    const rnd=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296);
    const ink='#101335', gold='#ffdc8a', mint='#9ef7e8';
    c.lineJoin='round'; c.lineCap='round';
    const fill=(x,y,w,h,f)=>{c.fillStyle=f;c.fillRect(x,y,w,h)};
    const line=(d,f,s,w=1)=>{
      if (typeof d==='string') d=new Path2D(d);
      if (f){c.fillStyle=f;c.fill(d)}
      if (s){c.lineWidth=w;c.strokeStyle=s;c.stroke(d)}
    };
    const ellipse=(x,y,w,h,f,a=0,s,b)=>{
      const d=new Path2D();d.ellipse(x,y,w,h,a,0,turn);line(d,f,s,b);
    };
    const range=(x,y,u,v,...cols)=>{
      const g=c.createLinearGradient(x,y,u,v);
      cols.forEach((col,i)=>g.addColorStop(i/(cols.length-1),col));return g;
    };
    const vert=(y,h,...a)=>range(0,y,0,y+h,...a);
    const horiz=(x,w,...a)=>range(x,0,x+w,0,...a);
    const at=(x,y,k,a,fn)=>{c.save();c.translate(x,y);c.scale(k,k);c.rotate(a);fn();c.restore()};
    const mirror=(fn)=>{fn();c.save();c.scale(-1,1);fn();c.restore()};
    const shine=(x,y,w,h,col,k)=>mist(c,x,y,w,h,col,k);

    // 雲海に続く群青の空。画面右ほど、地平の薄明を拾わせる。
    fill(0,0,1600,900,range(0,-80,100,746,'#050a29','#141952','#30327b','#8164ac','#ffc8b3'));
    shine(1200,210,900,340,'#415cdd',.55);
    shine(80,350,480,420,'#208cb7',.47);
    shine(1420,560,680,260,'#ffb8e5',.58);
    // 星の帯は大きな文字と競わないよう、淡く、細かく。
    for(let i=0;i<235;i++){
      const x=rnd()*1700-50, y=185+.17*x+sin(x*.007)*26+(rnd()-rnd())*114;
      ellipse(x,y,12+rnd()*95,6+rnd()*27,['#65c9ff08','#90b5fe08','#a574f40a','#13105f0e'][i%4],.2);
    }
    for(let i=0;i<2820;i++){
      const x=rnd()*1600, y=i<1300?185+x*.17+sin(x*.007)*26+(rnd()-rnd())*130:rnd()*615, r=.35+1.25*rnd()**8;
      fill(x,y,r,r,['#a5dbff7e','#b4eefa82','#ffcce980','#ffdaa070','#eeedffe4'][i%5]);
    }
    for(let i=0;i<115;i++){
      const x=rnd()*1600,y=rnd()*510,r=1+rnd()**5*5;
      shine(x,y,r*3,r*3,'#9ae5ff',.28);spark(c,x,y,r,'#effaff');
    }
    // 雲の輪郭に明暗の房を重ね、遠くなるほど筆を細かくする。
    function bank(x,y,k) {
      at(x,y,k,-.045,()=>{
        const moon=vert(-146,196,'#d1f5ff','#977fe6','#6870c2','#5b51a0','#51448200');
        const shade=vert(-126,173,'#8295ec','#4d51a0','#40428a','#4a428400');
        const ridges=[];
        for(let i=-330;i<350;i+=20){
          const r=18+rnd()*25;
          const d=16-82*Math.exp(-((i*.012)**2))-37*Math.exp(-(((i-114)*.013)**2))-29*Math.exp(-(((i+132)*.02)**2))+rnd()*17;
          for(let j=0;j<3;j++)ridges.push([i+rnd()*42,d+rnd()*32,r*(1-.16*j)]);
        }
        for(const [u,v,r] of ridges){
          ellipse(u,v,r*1.4,r,moon);
          ellipse(u-r*.4,v-r*.67,r*.61,r*.46,moon,.13);
          ellipse(u+r*.64,v-r*.6,r*.6,r*.33,moon,.23);
        }
        for(const [u,v,r] of ridges){
          ellipse(u+6,v+5+rnd()*12,r*1.5,r*.98,shade);
          ellipse(u-r*.38,v-r*.59,r*.55,r*.44,shade,.2);
          ellipse(u+r*.64,v-r*.53,r*.65,r*.34,shade,.15);
        }
        for(const [u,v,r] of ridges){
          ellipse(u+4,v+r*.4,r*1.8,r*.73,'#7783e815');
          ellipse(u,v+r,r*1.85,r*.62,'#252e7d19');
          ellipse(u+r,v+r*1.2,r*2,r*.29,'#9aa5ff13');
        }
        for(let i=0;i<45;i++)ellipse(rnd()*680-340,rnd()*98-43,9+rnd()*49,.54+rnd()*1.6,'#e4b5ff21');
      });
    }
    bank(102,330,1.22);bank(349,388,.58);bank(1616,313,1.32);bank(1396,387,.77);
    bank(960,488,.86);bank(1220,458,.55);bank(173,444,.71);
    shine(1240,536,650,172,'#ffc7fb',.54);
    // 谷の対岸。稜線、残雪、岩肌、手前の針葉樹を色温度で離す。
    function ridge(base,h,peaks,tone,light){
      const points=[];
      for(let i=0;i<peaks.length-1;i++){
        const [x,y]=peaks[i], [u,v]=peaks[i+1];
        for(let j=0;j<1;j+=.06)points.push([x+(u-x)*j,base+h*(y+(v-y)*j)+rnd()*12]);
      }
      line('M0 940L'+points.map(p=>p.join(' ')).join('L')+'L1640 960Z',tone);
      for(let i=0;i<points.length-1;i++){
        const [x,y]=points[i], [u,v]=points[i+1];
        if(v<y+2) {
          const t=17+rnd()**2*94;
          // 風を受けた斜面の雪。重なった筆致は中腹ほど小さく。
          for(let j=0;j<4;j++) {
            const d=.15+rnd()*.78,h=t*(1-j*.17),px=x+(u-x)*j*.25,py=y+(v-y)*j*.25;
            const slope=.35+rnd()*.83;
            line(`M${px} ${py}l${(u-x)*.53} ${(v-y)*.49} ${-slope*h*.36} ${h*.49} -3 -2 ${-slope*h*.34} ${h*.37} 3 -6 -15 9 Q${px-slope*h*d} ${py+h*d} ${px} ${py}Z`,light);
          }
        }else {
          line(`M${x} ${y}L${u} ${v}l${10+rnd()*34} 30 -15 -13 -5 5 -11 -9 -2 7Z`,'#35388132');
        }
      }
    }
    ridge(426,103,[[-20,1],[600,0],[814,.58],[990,.29],[1080,.69],[1182,.23],[1220,.4],[1328,-.52],[1440,.22],[1630,-.3]],
      vert(366,230,'#615dae','#8773b4','#b38ec0'),'#fff0ff2e');
    ridge(522,125,[[-20,0],[636,.8],[829,.14],[940,.66],[1072,-.06],[1148,.3],[1213,.19],[1294,.58],[1406,-.2],[1464,-.06],[1546,-.75],[1650,-.7]],
      vert(411,350,'#34447e','#363e7b','#56508c'),'#80a6eb26');
    shine(1264,608,436,135,'#b292f3',.49);
    // 針葉樹。尾根の木々は枝の縁を省き、近い枝にだけ青い光を置く。
    function fir(x,y,k,f,edge){
      at(x,y,k,0,()=>{
        fill(-1.4,-103,2.8,106,f);
        for(let i=1;i<13;i++){
          const q=-112+i*8,w=1+i*1.65;
          mirror(()=>{
            const r=w*(.75+rnd()*.45);
            const d=new Path2D();
            d.moveTo(-1,q-8);d.lineTo(r*.62,q+.2);d.lineTo(r*.47,q-.2);
            d.lineTo(r*.94,q+4);d.lineTo(r*.66,q+3);d.lineTo(r*1.12,q+10);
            d.lineTo(r*.73,q+7);d.lineTo(r*.85,q+10);d.lineTo(r*.45,q+8);
            d.lineTo(r*.5,q+11);d.lineTo(-1,q+8);d.closePath();
            line(d,f);
            if(edge&&rnd()>.36){
              line(`M1 ${q-6}l${r*.62} 6 -1 -1 ${r*.32} 4 -1 -1 ${r*.33} 6 q${-r*.65} -4 ${-r*.73} -7Z`,edge);
              line(`M3 ${q}l${r*.35} 5 1 2 -3 -3`,null,edge,.5);
            }
          });
        }
      });
    }
    const horizon=(x)=>683-abs(1190-x)*.28+sin(x*.024)*9;
    const coast=new Path2D();
    coast.moveTo(992,930);
    for(let x=992;x<1620;x+=9)coast.lineTo(x,horizon(x)+rnd()*10);
    coast.lineTo(1620,930);coast.closePath();line(coast,'#1b2551');
    for(let x=997;x<1630;x+=6+rnd()*8)fir(x,horizon(x)+22,.36+rnd()*.64,'#1b2551');
    shine(1235,687,436,132,'#6c9eda',.55);
    for(let x=1021;x<1620;x+=10+rnd()*18){
      const y=horizon(x)+152+rnd()*81;
      fir(x,y,.89+rnd()*.95,'#101b3b','#3d537b');
    }
    fir(1447,832,3.09,'#101a37','#3b537e'); fir(1528,830,3.53,'#0f162e','#405782');
    shine(1368,717,299,97,'#879ee9',.24);
    // 遠景の密度を変えても手前の旧石材と植生は同じ並びを保つ。
    seed=8216;
    // 石の継ぎ目、彫り込み、天球儀からの照り返し。
    const bronze=horiz(225,630,'#434872','#bd9161','#ffe4a1','#c79565','#55547b');
    function stones(path,y0,y1,f,step=29) {
      const clip=new Path2D(path);line(clip,f,ink,5);
      c.save();c.clip(clip);
      const [min,max]=y0<0 ? [-96,96] : step===33 ? [270,789] : step===36 ? [330,722] : y0===449?[18,436]:[676,1089];
      for(let row=0,y=y0;y<y1;y+=step,row++) {
        const w=step*2.37;
        for(let x=min+(row%2?-w*.5:0);x<max;x+=w){
          const f=['#22173b14','#7e88c532','#120f3321','#eea57014','#f0cba906'];
          fill(x,y,w,step,f[Math.floor(rnd()*f.length)]);
          fill(x,y,w,1.7,'#15163588');fill(x,y,1.7,step,'#15163588');
          fill(x+2,y+2,w-3,1,'#d2c8f54c');
          fill(x+2,y+2,1,step-4,'#bbcfff46');
          if (rnd()>.5)line(`M${x+w-9} ${y}l4 4 2 0 3 5V${y}Z`,'#1617366e');
          for(let j=0;j<4;j++)ellipse(x+rnd()*w,y+3+rnd()*step,rnd()*3,.4+rnd()*.9,'#17132d4d');
        }
      }
      c.restore();line(clip,null,ink,2.2);
    }
    function girder(x,y,w,h) {
      fill(x-1,y,w+2,h,ink);
      fill(x,y+1,w,h*.29,vert(y,h*.4,'#bdcbea','#8a86a3','#4b4b73'));
      fill(x+3,y+h*.41,w-6,h*.39,vert(y+h*.4,h*.4,'#5e5c8c','#303258'));
      fill(x,y+h*.85,w,1.6,'#a4aed5');
      fill(x+2,y+h*.95,w-4,h*.55,'#0c103669');
    }
    function diamond(x,y,w,h) {
      at(x,y,1,0,()=>{
        line(`M0 -${h}L${w} 0 0 ${h} -${w} 0Z`,horiz(-w,2*w,'#9f6047','#fff4ba','#af6946'),ink,1.5);
        line(`M0 -${h*.75}L${w*.67} 0 0 ${h*.75} -${w*.67} 0Z`,vert(-h,h*2,'#f5ffff','#30ded1','#2863bc'),ink,1);
        line(`M0 -${h*.75}V${h*.22}L${w*.67} 0Z`,'#f6ffffad');
      });
    }
    function pillar(x,y,w,h,side=1){
      at(x,y,w/64,0,()=>{
        c.scale(side,1); const bottom=h*64/w;
        const face=horiz(-32,64,'#aea5ac','#716e94','#55517f','#28294e','#121632','#464469');
        fill(-40,0,80,bottom,'#0f102c7a');
        fill(-32,0,64,bottom,face);
        for(let j=0;j<7;j++){
          const t=(j-3)*.46,u=27*sin(t);
          fill(u,58,cos(t)*5,bottom-72,'#090e2b6e');fill(u+cos(t)*5,58,1.1,bottom-72,'#fff7de6b');
        }
        for(let j=97;j<bottom;j+=82)fill(-32,j,64,2,'#10122955');
        line('M-44 12H44L35 46H-35Z',face,ink,1.7);
        for(let i=-2;i<=2;i++){
          const u=i*15;
          line(`M${u-7} 20q0 16 7 19q7 -4 7 -19l-7 4Z`,'#8683a3',ink,1.8);
        }
        girder(-49,-6,98,21);girder(-37,39,74,15);
        fill(-35,47,70,2,'#ffb979');diamond(0,86,12,26);
      });
    }
    // 門をはさんで崩れた両袖。列柱は空のほうへわずかに収束する。
    stones('M10 880L76 524 126 514 153 548 217 524 255 476 301 462 317 495 363 455 436 517 426 903Z',449,920,vert(430,288,'#666494','#35345e','#27274c'),26);
    stones('M674 859L709 428 736 447 757 441 799 505 836 509 858 542 899 532 917 545 935 490 977 475 1016 510 1083 871Z',419,889,vert(435,312,'#63608e','#434475','#222348'),26);
    // 屋根のない壁の奥行き。石の割れ口と、月光に向いた厚み。
    line('M917 545L935 490 977 475 1016 510 987 503 975 489 945 498 934 548Z',vert(472,74,'#a9a0c1','#4f5180','#23335a'),ink,2);
    line('M185 552L217 524 255 476 301 462 285 481 270 483 268 522Z M736 447L757 441 799 505 788 513 763 493 757 465Z',vert(446,94,'#aea7ca','#555580','#30355b'),ink,2);
    line('M970 530l-5 -21 2 -4 -12 -9 M765 525l-6 -28 12 7 -13 -40 M298 537l-4 -19 7 -13 -12 6 4 -15 -5 -10',null,'#181736',2);
    function wing(x,y,k,slant) {
      at(x,y,k,0,()=>{
        c.transform(1,slant*.28,slant,1,0,0);
        stones('M-94 -105H94V310H-94Z',-104,310,horiz(-90,180,'#212344','#77739a','#24244c'),27);
        girder(-96,-128,192,27);
        fill(-70,-93,140,18,'#11123499');
        for(let i=0;i<9;i++)fill(-73+i*17,-97,10,14,'#78719a');
        const win='M-52 150V-3Q-52 -50 0 -74Q52 -50 52 -3V150Z';
        line(win,'#0c1135',ink,17);line(win,null,'#c8af86',11);line(win,null,'#56517a',7);
        line(win,vert(-75,212,'#7275dc','#aff1f0','#39d8e6','#1a4883'),ink,3);
        for(const t of [-1,1]){
          c.save();c.scale(t,1);
          line('M0 128V-72M0 -15Q-14 -46 -26 -46Q-51 -32 -51 12M0 -58L-23 -24L0 8M-52 28H0M-28 -23V130',null,'#131a44',5);
          line('M-2 -57L-25 -23L-2 9M-52 26H0M-30 -23V99',null,'#fece9f',1.3);
          c.restore();
        }
        for (let i=-1;i<2;i++){
        const x=i*27;
        line(`M${x-12} 126V53l11 -19 11 19V126`,null,'#f9fafbbe',1.8);
        spark(c,x,57,9,'#e7ffff');
      }
      for (let i=1;i<9;i++) {
        const a=i*137;
        ellipse(42*sin(a),11+cos(a+.7)*18,1.2,1.2,'#fcfffe');
      }
      diamond(0,-23,9,21);
        shine(0,-5,114,164,'#4ffbed',.40);
        girder(-64,125,128,18);pillar(89,-122,40,424,1);
      });
    }
    wing(82,694,.83,-.28); wing(216,675,1,-.20);
    wing(880,671,1.04,.18);wing(1015,687,.83,.26);
    // 玄関の向こうに見える、星の窓の破風。
    const front='M271 940L334 522L371 494Q400 380 530 334Q660 380 689 494L726 522L789 940Z';
    stones(front,330,950,horiz(300,465,'#474d79','#706893','#514c74','#787094','#2b2d58'),33);
    const roof='M322 528L366 492Q389 386 530 327Q671 386 694 492L738 528';
    for(const [w,col] of [[47,'#11112c6e'],[35,ink],[30,'#454672'],[20,bronze],[11,'#362948'],[7,'#c18751'],[3,'#fff7c2']]){
      line(roof,null,col,w);
    }
    line('M315 518L353 484Q382 369 530 312Q678 369 707 484L745 518',null,'#fffae2',2.5);
    at(530,327,1,0,()=>{
      mirror(()=>{
        for(const [u,v,a] of [[47,24,.5],[86,52,.73],[119,86,.89],[143,122,1.16],[166,163,.7]]){
          at(u,v,1,a,()=>{fill(-1,-14,3,30,ink);fill(1,-14,1.4,30,'#fce7ab')});
        }
        at(177,188,1,-.132,()=>pillar(0,0,54,470));
        at(125,184,1,-.048,()=>pillar(0,0,30,238));
      });
    });
    const aperture='M414 675V504Q417 428 530 371Q643 428 646 504V675Z';
    for(const [w,col] of [[25,ink],[20,'#9a846e'],[15,'#353250'],[8,'#fed790'],[4,ink]])line(aperture,null,col,w);
    line(aperture,vert(379,296,'#201949','#443a86','#2b6291','#161337'));
    line('M458 459Q463 442 530 399Q597 442 602 459M472 444Q515 399 530 392Q562 413 588 444',null,'#ecb253',1.3);
    line('M530 393V421M513 403V412M547 403V412M492 422V428M568 422V428',null,'#ffd28a',2.2);
    diamond(530,333,21,35); shine(530,337,107,104,'#ffd584',.54);
    // 天球の環。コンパス状の八つの書板と星は名のない間の図案に合わせる。
    at(530,548,1,0,()=>{
      shine(0,0,192,218,'#49b4d6',.54);
      for(const r of [111,104,84,78,61,56]){
        ellipse(0,0,r,r,null,0,ink,r%2===1?8:4);
        ellipse(0,0,r,r,null,0,horiz(-110,220,'#b38c77','#ffdd89','#fff7e6','#edb879','#efcc8b'),r%2===1?5:1.8);
      }
      for(let i=0;i<72;i++){
        c.rotate(turn/72);
        if(i%9===0){
          line('M0 -126L7 -105 3 -74 0 -53 -3 -74 -7 -105Z',horiz(-7,14,'#d87748','#fffbc4','#c1824f'),ink,1.3);
          ellipse(0,-93,9,9,'#23678a',0,gold,1.9);spark(c,0,-93,7,'#e8ffff');
        } else {
          fill(-.65,-104,1.3,i%3?4:9,gold);
          if(i%3===0)spark(c,0,-89,4,mint);
        }
      }
      ellipse(0,0,51,51,vert(-55,110,'#382568','#277297','#32acca'),0,gold,3);
      ellipse(0,0,45,45,null,0,'#edffff9c',1.2);
      line('M-31 -31L0 -11 31 -31 11 0 31 31 0 11 -31 31 -11 0Z','#d2ffff','#318ac9',1.6);
      line('M0 -48L10 -10 48 0 10 10 0 48 -10 10 -48 0 -10 -10Z',vert(-45,95,'#fffed0','#ffed94','#fdb451'),ink,1.6);
      line('M0 0V-46L10 -10Z M0 0H46L10 10Z M0 0V46L-10 10Z M0 0H-46L-10 -10Z','#f6bc4c');
      spark(c,0,0,28,'#fffefa');shine(0,0,108,113,'#fff7c1',.19);
    });
    // 門と扉は光の輪の手前。
    stones('M335 910L375 675L477 655L529 634L578 655L676 675L722 910Z',639,940,vert(639,243,'#69597e','#38315d','#161734'),36);
    // 列柱やかさ石に沿って走る金の縁取り。
    line('M348 638L333 799M712 638L728 799M369 585L367 624M691 585L693 624',null,'#d0a36d',2.2);
    line('M375 679L472 660M685 679L588 660',null,'#e5b886',2.5);
    const door='M417 924V796Q417 698 530 653Q643 698 643 796V924';
    for(const [w,col] of [[42,ink],[35,'#776a82'],[27,bronze],[20,'#242443'],[8,'#66628b'],[4,'#d29a68']])line(door,null,col,w);
    line(door,vert(666,234,'#2c2953','#171839','#10132b'));
    line('M444 918V802Q444 729 530 683Q616 728 616 802V918M530 683V904M445 798H616',null,'#72668d',6);
    for(const side of [-1,1]){
      c.save();c.translate(530,798);c.scale(side,1);
      line('M19 92V-33Q22 -62 44 -78Q73 -54 72 -17V97M38 -59V97M55 -61V95',null,'#100e34',4);
      line('M19 92V-33Q22 -62 44 -78Q73 -54 72 -17V97M40 -58V97M57 -58V95',null,'#71607b',1.6);
      line('M0 -53Q14 -63 21 -86L0 -104Z',vert(-108,55,'#c78467','#765680','#514477'),ink,2);
      diamond(43,-43,9,21);
      line('M75 -53Q109 -8 101 84M66 -57L93 -83M36 -81L51 -110',null,'#232045',3);
      c.restore();
    }
    diamond(530,659,16,27);diamond(530,798,16,38);
    // 蔦は石の継ぎ目や柱頭からだけ出す。葉の片側に天球儀の色。
    function leaf(x,y,r,a,tone,light) {
      const u=cos(a)*r,v=sin(a)*r;
      c.beginPath();c.moveTo(x,y);
      c.bezierCurveTo(x+u*.12-v*.6,y+v*.12+u*.6,x+u*.55-v*.4,y+v*.55+u*.4,x+u,y+v);
      c.quadraticCurveTo(x+u*.7+v*.65,y+v*.7-u*.65,x,y);
      c.fillStyle=tone;c.fill();
      if(light) {
        c.beginPath();c.moveTo(x,y);c.lineTo(x+u,y+v);
        c.quadraticCurveTo(x+u*.8+v*.46,y+v*.8-u*.46,x,y);
        c.fillStyle=light;c.fill();
      }
    }
    function tuft(x,y,w,n,k=1,lit=true){
      for(let i=0;i<n;i++){
        const u=x+(rnd()-rnd())*w, v=y+rnd()*w*.38;
        const tone=i<n*.5?'#121839':i<n*.78?'#143452':'#235567';
        leaf(u,v,k*(5+rnd()*16),rnd()*turn,tone,lit&&i>n*.65?(i%4?'#428586':'#93c899'):null);
      }
    }
    function ivy(x,y,h,n) {
      for(let j=0;j<n;j++){
        const w=(rnd()-.5)*64,v=h*(.3+rnd()*.7),t=rnd()*5;
        let a=x+w,b=y;
        for(let i=0;i<v;i+=8){
          const u=x+w+sin(i*.068+t)*5+(x-530)*.00033*i;
          c.beginPath();c.moveTo(a,b);c.lineTo(u,y+i);c.strokeStyle='#142e44';c.lineWidth=2.1;c.stroke();
          const r=(9+rnd()*10)*(1-.43*i/v);
          leaf(u,y+i,r,i%16===0?.42+rnd()*.54:2.28+rnd()*.52,'#123952','#377a74');
          a=u;b=y+i;
        }
      }
      tuft(x,y-17,48,87,.86);
    }
    for(const [x,y,h,n] of [[87,518,173,7],[146,576,202,5],[243,484,90,4],[304,519,145,8],[365,478,90,5],[405,404,61,3],[339,688,140,4],[693,502,132,5],[745,462,73,3],[804,546,122,4],[960,484,122,7],[1000,568,181,5]]){
      ivy(x,y,h,n);
    }
    for(const [x,y] of [[217,672],[880,676],[1016,695]])shine(x,y,166,205,'#31bacc',.31);
    shine(547,535,357,310,'#ffbf57',.12);
    // 発光が石の輪郭や葉にあたる部分だけを、絹のような薄い逆光で包む。
    c.save(); c.globalCompositeOperation='screen';
    for(const [x,y,r,h,tone,a] of [
      [367,496,93,123,'#ffa34e',.23],[697,466,103,98,'#ff9669',.19],
      [521,335,154,91,'#ffb762',.24],[530,662,130,122,'#ffb353',.21],
      [298,629,111,92,'#34e1f1',.16],[773,679,124,125,'#6cd9fc',.19],
      [530,544,331,5,'#f8d798',.25],[530,548,397,1.7,'#ffc170',.37]
    ])shine(x,y,r,h,tone,a);
    for(const [x,y,w,r] of [[410,546,9,1],[647,553,10,1],[535,421,10,1],[342,585,8,0],[715,582,7,0],[530,653,12,1],[552,346,10,1],[870,652,8,0]]){
      shine(x,y,w*3,w*3,r?'#fff29d':'#acf8ff',.63);spark(c,x,y,w,'#fffad0');
    }
    c.restore();
    // 崖から見上げる手前の黒い枝。対岸の針葉樹とは大きさと輪郭を変える。
    line('M1600 865L944 906Q957 811 1028 794Q1127 741 1184 768Q1335 741 1378 652L1467 626L1600 718V930Z','#0a142f');
    line('M1600 56Q1569 121 1507 170L1433 201L1414 223L1370 252L1416 238L1445 212L1513 201L1562 178L1542 267L1472 333L1418 346L1371 401L1424 355L1465 352L1452 392L1390 448L1451 410L1521 335L1547 325L1551 381L1571 480L1600 515Z','#0a1532');
    line('M0 3L48 123L78 140L115 137L165 168L192 164L163 174L118 148L67 154L52 149L61 202L102 258L137 280L166 331L121 287L67 263L50 250L46 320L83 421L37 373L0 313Z','#0c1530');
    function bough(x,y,r,col,edge){
      for(let j=0;j<14;j++){
        const ang=rnd()*turn,bend=rnd()*r*.8;
        const x1=x+cos(ang)*bend,y1=y+sin(ang)*bend*.72,dx=cos(ang)*r*.4,dy=sin(ang)*r*.3;
        line(`M${x} ${y}Q${x1} ${y1-9} ${x1+dx} ${y1+dy}`,null,col,r*.032);
        for(let i=0;i<10;i++){
          const u=i*.1, a=ang+(-1)**i*(1.16-u*.5);
          leaf(x1+dx*u,y1+dy*u-4+u*4,r*(.19+rnd()*.24-u*.12),a,col,i%3===0?edge:null);
        }
      }
    }
    for(const [x,y,r] of [[1577,117,106],[1473,184,81],[1407,202,79],[1518,241,61],[1434,351,69],[1553,337,68],[1589,389,86],[62,122,107],[158,146,59],[117,278,83],[30,351,67],[66,406,53]]){
      bough(x,y,r,'#1b325b','#46759a');bough(x-5,y-12,r*.95,'#0b1633','#192f56');
    }
    for(let x=-80;x<1710;x+=49+rnd()*32){
      if(x<835 && x>200)continue;
      const y=958-abs(x-450)*.29+rnd()*64;
      bough(x,y,66+rnd()*41,'#101833','#224565');
      bough(x-27,y+48,95,'#091027','#142448');
    }
    // 小さな縁の光を、濃い枝の上に点在させる。
    for(let i=0;i<243;i++){
      const x=rnd()*1600, y=(980-abs(x-448)*.29)+rnd()*56;
      if(x<865 && x>200)continue;
      leaf(x,y,8+rnd()*17,rnd()*turn,'#1c3054','#3b6286');
    }
    bough(1427,413,39,'#17274b','#38507d');
    bough(1456,397,47,'#0d1836','#203762');
    shine(1190,817,560,119,'#76b2ec',.17);
    for(let i=0;i<46;i++){
      const x=880+rnd()*693,y=747+rnd()*72-(x-880)*.13;
      const r=.55+rnd()**2*1.6;
      ellipse(x,y,r,r,'#ffecc8b3');shine(x,y,r*5,r*5,'#ffd099',.27);
    }
    fill(0,673,1600,227,vert(673,227,'#070a2400','#060920a6'));
  }

  const points=Array.from({length:70},(_,i)=>[235+(i*367)%1065,17+(i*i*641)%285,i%4+2]);
  A.archive=(c,v)=>{
    c.drawImage(v.cache('archive',paint),0,0);
    // 光の層を隠したときはキャッシュした原画だけを表示する。
    if(v.light===false)return;
    const t=v.still?4:v.t;
    c.save();
    c.globalCompositeOperation='lighter';
    for(let j=0;j<points.length;j++){
      const [x,y,r]=points[j],a=.52+.44*sin(t*(1+j%3*.31)+j*227);
      c.globalAlpha=a;
      spark(c,x,y,r,'#c9e9ff');
    }
    c.globalAlpha=1;
    const k=.87+.06*sin(t*4.2)+.07*sin(t*2.6);
    mist(c,530,544,130,151,'#ffb452',k*.18);
    mist(c,530,334,72,62,'#ffd965',k*.24);
    mist(c,216,675,87,137,'#48d9e5',k*.31);
    mist(c,880,671,87,137,'#48d9e5',k*.31);
    c.restore();
  };
})();
