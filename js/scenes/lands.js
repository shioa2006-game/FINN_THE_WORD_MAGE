/* ミルデの家並みから石橋の谷へ。地形と建物を場面ごとに焼き、森の光と川・橋の状態を別に動かす。 */
((HV) => {
  'use strict';
  const P=HV.pen,{cos,sin,sqrt,PI,abs,max,min,floor}=Math,tau=2*PI;
  const ink='#56333c', gold='#edaa45', cream='#ffe7af';
  const leaves=['#204c51','#23644c','#439341','#86bf3f','#d0e451'];
  const firs=['#14384d','#1e5858','#39937a','#80c186','#cce497'];
  const bloom=['#fffbe1','#f5b23c','#f07c5d','#bf9be8','#fdc5e0'];

  // 地形を構成する経路は、変化した川面と両岸の直接選択にも使う。
  // 主人公や石版との前後関係、隠れた候補の救済は共通の選択処理に任せる。
  const lip='M-68 3L77-17L102-12L94-5L108-2L107 7L126 16L117 28L105 29L108 39L80 47L46 38L-70 46Z';
  const archBase='M-49 18L37 11L123 23L106 55L89 57L73 84L65 114L28 151L-21 125Z';
  const riverPath='M719 503L735 536L750 505L771 502L777 493L797 467L748 441L1036 437L1018 468L1038 496L1069 507L1083 539L1102 508L1109 594L1092 653L1117 905H707L731 656L714 604L721 536Z';
  // 掛かりの張り出しが消えたときの、岸に沿う水際
  const openWater='M706 441L1117 441L1104 489L1102 538L1109 605L1091 663L1117 929H706L732 663L714 605L721 538L719 489Z';
  const vineSpan='M742 454Q899 533 1075 455L1082 475Q897 569 751 480Z';
  const rail='M668 405Q903 459 1143 405M746 455Q907 531 1068 454';
  const span='M749 435H1064V478Q945 469 928 504H892Q870 471 746 482Z';
  const heads=[[669,1],[1145,-1]];
  let probe;
  function target(x,y){
    if(HV.world?.place!=='gorge'||HV.world.fighting)return null;
    const b=HV.world.get('bridge'),gorge=window.ObjectArt?.vivid?.gorge;
    if(b&&gorge)return gorge.target(x,y,{bridge:b,river:HV.world.get('river')});
    if(!probe)probe=P.canvas(1,1).getContext('2d');
    const inside=(d,u=x,v=y)=>probe.isPointInPath(P.path(d),u,v);
    if(b&&!b.s.hid){
      for(const [base,dir] of heads){
        const u=(x-base)*dir,v=y-452;
        if(inside(lip,u,v)||inside(archBase,u,v)||
          inside('M-56 19H41V137H-54ZM-72 5V-76L-54-96L-37-76V8ZM12-6V-50L29-69L49-50V-5ZM-38-44L17-37V-25L-38-32Z',u,v))return 'bridge';
      }
      if(b.s.vine||b.s.plant){
        probe.lineWidth=11;
        if(inside(vineSpan)||probe.isPointInStroke(P.path(rail),x,y))return 'bridge';
      }else if(b.size>b.size0&&inside(span))return 'bridge';
    }
    return inside(b?.s.hid?openWater:riverPath)?'river':null;
  }

  // 同じ状態には同じ地形。人物の時計やシナリオの乱数から独立させる。
  function brushes(c,seed){
    const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
    const pick=a=>a[floor(rand()*a.length)];
    const roll=(low,high)=>low+(high-low)*rand();
    const off=m=>roll(-m,m);
    const times=(n,f)=>{for(let i=0;i<n;i++)f(i);};
    const mask=(d,f)=>{c.save();c.clip(P.path(d));f();c.restore();};
    const at=(x,y,k,f,rot=0)=>P.at(c,x,y,k,rot,f);
    const shape=(d,fill,edge,lw=1.4)=>P.p(c,d,fill,edge,lw);
    const dot=(x,y,w,h,fill,a=0,edge,lw=1)=>P.e(c,x,y,w,h,fill,edge,lw,a);
    const line=(x,y,u,v,col,w=1)=>{c.beginPath();c.moveTo(x,y);c.lineTo(u,v);c.strokeStyle=col;c.lineWidth=w;c.stroke();};
    const poly=(q,fill,edge,lw=1)=>P.poly(c,q,fill,edge,lw);
    const rect=(x,y,w,h,fill,edge,lw=1)=>{
      c.fillStyle=fill;c.fillRect(x,y,w,h);
      if(edge){c.lineWidth=lw;c.strokeStyle=edge;c.strokeRect(x,y,w,h);}
    };
    const vert=(a,b,...cols)=>P.lg(c,0,a,0,b,...cols);
    const horiz=(a,b,...cols)=>P.lg(c,a,0,b,0,...cols);
    const glow=(x,y,r,col)=>rect(x-r,y-r,r*2,r*2,P.rg(c,x,y,0,r,col,col.slice(0,7)+'00'));
    const dab=(x,y,w,h,col)=>{
      c.beginPath();c.moveTo(x-w,y);c.quadraticCurveTo(x+w*.34,y-h*1.1,x+w,y-h*.16);
      c.quadraticCurveTo(x+w*.18,y+h,x-w,y);c.fillStyle=col;c.fill();
    };
    const grit=(x,y,w,h,n,k=1)=>{
      // 短い色差を重ねて面の大きい塗りに残る筆跡を作る
      times(n,()=>{
        const px=x+w*rand(),py=y+h*rand(),s=k*(.3+rand());
        dab(px,py,5*s,1+s,pick(['#ffffff5e','#562d3d20','#fcf5ce73','#85362218']));
      });
    };
    const darken=(col,d)=>P.mix(col,'#2b2846',d);

    // 空・雲・稜線。雲は奥の面を描いてから房の上端だけ白く割る。
    function cloud(x,y,k){
      at(x,y,k,()=>{
        const puffs=[];
        times(19,i=>{
          const px=-168+i*18.5,outline=max(.07,1-abs(px)/171);
          const r=roll(16,67)*outline+9;
          puffs.push([px,y<90?off(10)-outline*52:off(8)-outline*33,r]);
        });
        const shade=vert(-88,16,'#f5fdff','#d5ecff','#adcbf8','#e6f3ff');
        for(const [x,y,r] of puffs)dot(x,y,r*1.45,r*.82,shade,-.13);
        for(const [x,y,r] of puffs){
          const high=vert(y-r,y+r*.4,'#fff','#fcffff','#e6f4ff','#b9d7fb33');
          times(12,()=>{
            const a=roll(-3.1,0),s=r*roll(.12,.45),u=x+cos(a)*r,v=y+sin(a)*r*.8;
            dot(u,v,s*1.3,s,high);
            dot(u+s,v-s*.82,s*.5,s*.28,'#ffffffe0');
          });
        }
        times(95,()=>dab(off(195),off(13),roll(2,21),roll(1,4),'#f4fcff60'));
      },-.09);
    }
    function sky(variant){
      rect(0,0,1600,900,vert(0,328,'#267ce2','#459ef2','#80caff','#c1ecff','#fff7de'));
      glow(476,145,480,'#e9faff33');
      const groups=variant?[[165,141,1.6],[620,84,.78],[976,182,1],[1465,114,1.52]]:
        [[210,172,1.2],[579,144,.72],[1000,104,1.34],[1468,174,.85]];
      groups.forEach(q=>cloud(...q));
      times(44,()=>dab(rand()*1600,roll(100,265),roll(3,79),roll(.6,2.6),'#f8ffff8c'));
    }
    function ridges(seedY,variants=0){
      // 折り返す峰。左右で面を分け、遠くの雪線から手前の木立へ色を移す
      const x0=variants?860:755;
      for(let j=0;j<2;j++){
        for(let i=-3;i<=3;i++){
          const x=x0+i*300+off(45),y=seedY+roll(-22,42)+j*67;
          const w=roll(125,240),h=roll(98,158),q=[];
          for(let z=-1;z<=1.02;z+=.05)q.push([x+z*w,y+abs(z)*h+off(6)+sin(z*15)*8]);
          const base=j?'#589eb8':'#8fb8de';
          poly([[x-w,423],...q,[x+w,423]],vert(y,y+140,base,j?'#a5c6c7':'#d5e8f1'));
          times(12,()=>{
            const px=floor(roll(4,33)),[u,v]=q[px];
            poly([[u,v],[u+roll(-18,11),v+44],[u+roll(18,96),v+86],q[px+1]],'#407baf29');
          });
          if(!j)for(let a=10;a<28;a++){
            const [u,v]=q[a];
            const length=roll(3,70)*max(0,(y+42-v)/57);
            poly([q[a],q[a+1],[u+off(13),v+length*.6],[u-10,v+length]],a<20?'#eaf8fc':'#c5e2f6');
          }
        }
      }
      for(let j=0;j<2;j++){
        const h=x=>seedY+103+26*j+sin(x*.009+j*3)*20+cos(x*.02+j)*7;
        const q=[[-15,529]];
        for(let x=-15;x<1625;x+=4)q.push([x,h(x)+off(2)]);
        poly([...q,[1630,529]],vert(seedY+90,seedY+181,j?'#378d82':'#5499ab',j?'#97c47c':'#83bda4'));
        times(1300,()=>{
          const x=rand()*1600,y=h(x)+rand()*34,s=roll(1,8),col=pick(j?['#74b675','#c6da70','#a2ca62','#64ad73']:['#c0dd961b','#7fd6a48c','#86dcbc88']);
          dot(x,y,s,s*.83,col);dot(x+s*.82,y-s*.34,s*.72,s*.7,col);
        });
      }
    }
    function swallows(x,y,k){
      times(5,i=>at(x+i*38*k,y+sin(i*1.7)*21*k,roll(.5,1.2)*k,()=>{
        shape('M-16-6Q-6-6 0 0Q8-8 17-8Q5-3 0 4Q-5-2-16-6','#465689');
      },off(.24)));
    }

    // 草木は葉の陰の面とその上に光を受ける房を描き分ける
    // 岩棚と林床の小さな房は場面を作る間だけ絵筆として使い回す
    const sprigs=new Map();
    function bunch(x,y,w,h,pal=leaves,detail=1){
      if(w>87||h>62||detail>.76)return leavesOf(c,x,y,w,h,pal,detail);
      const size=w>39||h>26?42:21;
      const idx=floor(rand()*7),key=pal[1]+'.'+size+'.'+idx;
      if(!sprigs.has(key)){
        const tile=P.canvas(size*6,size*6),g=tile.getContext('2d');
        g.translate(size*3,size*3);g.scale(1.36,1.36);
        const save=seed;seed=91513+idx*9421;
        leavesOf(g,0,0,size,size*.74,pal,size>30 ? .67 : .48);
        seed=save;
        sprigs.set(key,tile);
      }
      const w2=w*3/1.36,h2=h*3/1.36/.74;
      c.drawImage(sprigs.get(key),x-w2,y-h2,w2*2,h2*2);
    }
    function leavesOf(g,x,y,w,h,pal,detail){
      const dot=(x,y,w,h,col,a)=>P.e(g,x,y,w,h,col,null,0,a);
      dot(x,y,w,h,P.lg(g,0,y-h,0,y+h,pal[2],pal[1],pal[0]));
      const s=min(w,h);
      times(21,i=>{
        const a=i*2.4, r=s*roll(.17,.49), u=x+w*cos(a)*.84,v=y+h*sin(a)*.86;
        dot(u,v,r,r*.86,v<y?pal[1]:pal[0]);
      });
      times(floor(22*detail),i=>{
        const a=i*2.4,l=sqrt(rand()),r=s*roll(.15,.48),u=x+cos(a)*l*w*.91,v=y+sin(a)*l*h*.84-r*.43;
        const j=v>y?1:2;
        dot(u,v,r,r*.88,pal[j],off(.4));
        times(8,()=>{
          const z=off(PI),d=r*roll(.18,.63);
          const px=u+r*cos(z)*.87,py=v+r*sin(z)*.84;
          dot(px,py,d,d*.64,pal[j],off(.74));
          if(py<v)dot(px-d*.27,py-d*.4,d*.79,d*.46,pal[j+1],-.65);
        });
        times(r<5?3:12,()=>{
          const a=off(PI),l=roll(.36,1),px=u+cos(a)*l*r-r*.3,py=v+sin(a)*l*r-r*.64;
          const d=roll(1,1+r*.48);
          dot(px,py,d,d*roll(.32,.67),pal[rand()<.32&&v<y?4:j+1],off(1.2));
        });
      });
    }
    function tree(x,y,size,pal=leaves){
      at(x,y,size,()=>{
        shape('M-18 0Q-8-14-8-54L-11-90-59-152-16-112-36-190-9-126 1-202 9-115 47-177 24-114 71-140 22-91Q7-56 8-31Q10-7 24 2Z',
          horiz(-13,12,'#452e3b','#aa7046','#714238','#352c40'),'#343339');
        shape('M-11-3Q-1-35-7-95L-37-133M0-12L3-44 6-88 34-133',null,'#e7b273',2);
        for(const [u,v,q] of [[-43,-134,48],[48,-119,38],[5,-114,53],[44,-170,47],[-27,-187,52],[3,-219,45]])bunch(u+off(11),v+off(18),q,q*roll(.63,1),pal,size<.44 ? .74 : 1);
      });
    }
    function flowers(x,y,k,n=7,pal=bloom){
      times(n,i=>{
        const px=x+off(24*k),py=y-roll(1,12)*k,s=k*roll(.47,1.4),v=py-8*s;
        line(px+2,y,px,v,'#46632d',1.8*k);
        dot(px-1,py-1,6*k,2*k,'#80aa43',.6);
        dot(px+4,py+3,6*k,2*k,'#4b822d',-.67);
        const col=pick(pal);
        dot(px,v+1,4*s,3*s,'#392845aa');
        times(5,j=>dot(px+cos(j*1.257)*2.2*s,v+sin(j*1.257)*2*s,1.85*s,1.65*s,col));
        dot(px,v,s*1.28,s*1.17,'#f7ae19');
      });
    }
    function bank(x,y,w,k,pal=leaves){
      for(let i=0;i<w;i+=31*k){
        const u=x+i,v=y+off(4)*k;
        bunch(u,v-9*k,28*k,roll(12,25)*k,pal,.53);
        flowers(u,v,k);
      }
    }
    function fir(x,y,h,color){
      const w=h*roll(.17,.31);
      const lean=off(w*.26);
      line(x,y,x+lean,y-h*.95,color,w*.12);
      for(let i=10;i>=0;i--){
        const z=(i+1)/12,r=w*z*.82,v=y-h+h*z,h0=h*(.13+z*.13),u=x+(1-z)*lean;
        for(const dir of [1,-1]){
          const b=r*dir*roll(.64,1.2);
          const a=[[u-dir*.8,v-h0],[u+b*.26,v-h0*.58],[u+b*.47,v-.38*h0],[u+b*.54,v-.4*h0],[u+b*.74,v-.19*h0],[u+b,v-.12*h0],[u+b*.73,v],[u+b*.51,v-.06*h0],[u+b*.38,v],[u,v-.11*h0]];
          poly(a,color);
          if(i%2&&dir>0)line(u+b,v-.12*h0,u+b*.44,v-.33*h0,'#a7f3a956',max(.7,r*.14));
        }
      }
    }

    // 市の石畳。奥ほど目地の間隔を詰め、石を一つずつ微妙に傾ける
    function paving(town){
      const warm=town?['#c79f82','#e4bf94','#d9b79a','#cfaa91','#debba8','#e9c396']:
        ['#dbba95','#e4c29a','#f5d0a0','#f1c992','#ecc398','#efce9e'];
      rect(0,380,1600,540,vert(380,900,'#ab7b6c','#d5ab87','#987063'));
      let y=380;
      while(y<900){
        const h=5+((y-335)/365)**1.45*29,k=roll(.68,1.09);
        const dx=(31+(y-380)*.14)*k;
        const u=x=>x+(x-787)*h/(y-160)*.59;
        let x=-dx*rand()-20;
        while(x<1620){
          const b=x+dx*roll(.6,1.6),a=off(1.4),r=roll(.25,1.6),p=u(x),q=u(b),j=pick(warm);
          poly([[x+1,y+.5],[b-3,y+a],[b,y+2],[q-1,y+h-1],[q-5,y+h],[p+3,y+h-.2],[p,y+h-2]],j);
          line(x+r,y+1.4,b-3,y+1.8,'#ffefc3c7',max(.85,h*.083));
          line(x+1,y+1,p+2,y+h-2,'#fff3df76',r);
          if(h>9){
            line(p+6,y+h-1.6,q-4,y+h-2,'#ae685535',h*.095);
            grit(x,y+2,(b-x)*.91,h*.85,5,max(h*.08,.8));
          }
          x=b;
        }
        y+=h;
      }
      rect(0,380,1600,520,vert(380,900,'#5f415669','#fff6d459','#fff3c830','#80395822'));
      if(town)at(785,620,[1,.29],()=>{
        dot(0,0,380,380,'#fff9cf19',0,'#90654d77',4);
        dot(0,0,344,344,null,0,'#90654d88',3);
        times(96,i=>at(0,0,1,()=>{
          rect(-10,348,20,29,i%3?'#75404e26':'#fff2bb55');
        },i*tau/96));
        times(8,i=>at(0,0,1,()=>{
          shape('M0-56 -86-102 0-316 86-102Z','#fff4d659','#aa6b5866',3);
          shape('M0-56 -86-102 0-316Z','#705e6a39');
        },i*tau/8));
      });
    }
    // 梁と板張り。幅が画面で数ピクセルになっても太い縁と光を残す
    function beam(x,y,u,v,w,wood='#914d36'){
      line(x,y,u,v,'#512a35',w+1.7);line(x,y,u,v,wood,w);
      const d=Math.atan2(v-y,u-x);
      line(x+sin(d)*w*.29,y-cos(d)*w*.29,u+sin(d)*w*.29,v-cos(d)*w*.29,'#e0a369',max(.8,w*.17));
      if(w>=9){
        line(x-sin(d)*w*.19,y+cos(d)*w*.19,u-sin(d)*w*.19,v+cos(d)*w*.19,'#612e2d',w*.17);
        dot(u,v,1.4,1.5,'#ffcd85');
      }
    }
    function lime(x,y,w,h,col){
      rect(x,y,w,h,vert(y,y+h,darken(col,.18),col,P.mix(col,'#fffacf',.46),col),ink);
      times(w*h/95,()=>{
        const u=x+rand()*w,v=y+rand()*h;
        dab(u,v,roll(2,9),roll(1,4),pick(['#fff7df73','#ad76401c','#b76a2619']));
      });
    }
    function brick(x,y,w,h,size,colors){
      rect(x,y,w,h,'#866457');
      const rows=Math.ceil(h/size),s=h/rows;
      for(let i=0;i<rows;i++){
        let z=0;
        while(z<w){
          const u=x+z,v=y+i*s,r=min(w-z,roll(1.4,3.6)*s),col=pick(colors);
          rect(u+.6,v+.7,r-1,s-1,col);
          if(r>3){
            line(u+2,v+1.5,u+r-1,v+1,'#fff1b6a3',1.2);
            line(u+1,v+3,u+1,v+s*.84,'#fff0c087');
            dab(u+r*.46,v+s*.5,r*.37,s*.26,'#5630441d');
          }
          z+=r;
        }
      }
    }
    function arch(x,y,w,h,fill,edge,lw=1.6){
      c.beginPath();c.moveTo(x-w/2,y);c.lineTo(x-w/2,y-h+w*.42);
      c.bezierCurveTo(x-w/2,y-h-.15*w,x+w/2,y-h-.15*w,x+w/2,y-h+w*.42);
      c.lineTo(x+w/2,y);c.closePath();P.fs(c,fill,edge,lw);
    }
    function windowFrame(x,y,k,shutter,light){
      at(x,y,k,()=>{
        rect(-22,-61,44,66,'#56333c45');
        arch(0,0,39,65,'#ffe2a2',ink);
        arch(0,-2,33,60,light?vert(-65,-2,'#dc7338','#ffc571','#fff3b8'):
          vert(-61,-2,'#1a253f','#447897','#315177','#8eb8c8'),ink,2.4);
        for(const i of [-40,-21]){
          line(-16,i,16,i,ink,3.5);line(-15,i,15,i,'#d9a065',1.7);
        }
        line(0,-60,0,0,'#582d32',4);line(-.7,-60,-.7,-3,'#d09354',1.9);
        shape('M-15-34L-3-38V-31L-15-20ZM2-38L15-43V-35L2-23ZM-15-14L-4-19V-14L-15-9Z','#ffffdc68');
        line(-13,-48,-13,-44,'#fff6d2',1.5);line(3,-43,13,-52,'#fff6d28d');
        if(shutter)for(const dir of [1,-1])at(0,0,[dir,1],()=>{
          const high=dir===1?14:20;
          shape('M20-45V-3L'+(20+high)+'-7V-51Z',horiz(20,41,shutter,darken(shutter,.56)),ink,1.2);
          line(22,-43,20+high,-48,'#fff0a799',.9);
          for(let i=1;i<=3;i++)line(21+i*high*.21,-43-1.45*i,21+i*high*.21,-7-i,'#261d2a77');
          line(21,-32,20+high,-36,ink,2);line(21,-12,20+high,-15,ink,2);
          line(20+high,-35,22,-13,ink,1.5);
        });
        rect(-24,0,48,6,vert(0,6,'#ffe7ae','#9b523e'),ink);
        if(shutter){
          rect(-22,2,44,12,vert(2,14,'#aa5839','#87402e'),ink);
          beam(-24,4,24,4,3);
          flowers(-6,3,.66,12,['#f45e64','#fff4ce','#f59a2f','#ffe7af']);
          flowers(11,1,.48,10,['#fff7c6','#ec6167','#ffb87a']);
        }
      });
    }
    function door(x,y,w,h,color){
      at(x,y,[w/68,h/115],()=>{
        rect(-41,-91,81,92,'#502f3b3a');
        arch(0,0,78,121,'#b27e5c',ink,2);
        arch(0,0,65,114,'#311f32',ink);
        arch(1,0,59,109,horiz(-30,34,darken(color,.56),color,darken(color,.35)),ink);
        times(7,i=>line(-24+i*8,-80,-24+i*8,0,'#341f3a7c',1.25));
        shape('M-27-83Q-28-107 1-107Q26-106 29-83Z','#426488',ink);
        for(const d of [1,-1])at(0,0,[d,1],()=>{
          shape('M0-84L16-101M12-84L24-94M0-98L13-84',null,'#ffe5ac');
          for(let i=0;i<7;i++)at(0,-80,1,()=>{
            rect(-43,-6,10,11,vert(-6,7,'#fff1ca','#d8aa71'),ink);
          },i*.228);
        });
        beam(-30,-81,31,-81,4);beam(-30,-6,31,-6,3);
        for(const v of [-64,-23]){
          shape('M-28 '+v+'l22 -4 -4 4 4 4 -22 -1Z','#413142',ink);
          dot(-13,v,1.5,1.5,gold);
        }
        dot(18,-41,4.3,4.3,'#c68930',0,ink,1.5);dot(17,-42,2.2,1.9,'#ffffb5');
        rect(-44,-2,88,5,'#9e6b60',ink);line(-43,-1,43,-1,'#fde6b8',2);
      });
    }
    const roofRed=['#653040','#ad4635','#d66b42','#ff9a5a'];
    const roofBlue=['#303453','#374b75','#4e77a3','#8cb4dd'];
    const roofSea=['#1c344d','#216267','#2d8681','#67c9ba'];
    const roofGold=['#9a4731','#c58340','#e3aa4a','#ffdb7d'];
    // 斜面に沿って軒瓦の列を曲げる。角の照り返し、軒の厚み、留金を別々に描く
    function roof(x,y,w,h,colors,lean=0,hip=0){
      const [base,mid,light,hi]=colors;
      at(x,y,1,()=>{
        const left= -w*.5,right=w*.5,points=[[left,0],[left+lean+hip,-h],[right+lean-hip,-h],[right,0]];
        c.save();
        poly(points,vert(-h,2,hi,light,mid));c.clip();
        const n=max(4,Math.round(h/11)),sy=h/n;
        for(let i=0;i<n;i++){
          const v=-sy*i,shift=(lean*i/n);
          for(let j=-1;j<w/18+3;j++){
            const u=left+shift+(j-(i%2)*.5)*18,d=(lean+hip*(1-2*j*18/w))/n;
            const col=P.mix(mid,light,min(1,max(0,.26+rand()*.58+i*.31/n)));
            poly([[u,v],[u+d,v-sy-3],[u+17.7+d,v-sy-3],[u+18,v-2],[u+15,v+1],[u+5,v+2]],col,base,.94);
            line(u+3,v,u+15,v-.8,i%3===1?hi:light,1.4);
            line(u+d+3,v-sy,u+2,v-2.8,hi,1.3);
            if(rand()<.26)line(u+6,v-5,u+11,v-5.6,'#ffe3a463');
          }
        }
        rect(-w*.5-abs(lean),-h,w+2*abs(lean),h,vert(-h,1,'#fff3d43d','#ffd6ae06','#2c0d302e'));
        c.restore();
        poly(points,null,ink,1.9);
        beam(left,-1,right,-1,5,base);beam(left+lean+hip,-h,right+lean-hip,-h,5,light);
      });
    }
    function chimney(x,y,k){
      at(x,y,k,()=>{
        brick(-15,-62,30,71,8,['#a8513f','#a66547','#b46745','#ffbf82']);
        rect(-15,-62,30,71,horiz(-15,15,'#fff6bf63','#63234220','#4b19387a'),ink);
        rect(-19,-66,38,9,'#9f5442',ink,2);
        line(-18,-64,18,-64,'#ffd791',1.9);
        rect(-17,-57,34,5,'#71353e');
      });
    }
    function gable(x,y,w,h,col,roofCol,lit){
      at(x,y,[w/148,h/151],()=>{
        shape('M-69 0V-41L0-145L69-41V0Z',vert(-135,-2,darken(col,.32),col,'#ffedc5'),ink);
        for(const d of [1,-1])at(0,0,[d,1],()=>{
          beam(67,-39,67,0,7);beam(67,-26,43,0,5);
          beam(59,-43,21,-96,6);beam(50,-71,50,-3,4);
          beam(0,-140,80,-28,16,roofCol[0]);beam(0,-139,80,-29,10,roofCol[2]);
          beam(0,-118,64,-28,5);
        });
        beam(-32,-80,32,-80,4);beam(-59,-36,59,-36,6);beam(0,-145,0,-33,6);
        shape('M-15-92L0-119 15-92 0-78Z',roofCol[0],ink);
        P.star(c,0,-96,10,cream);
        windowFrame(0,-6,1,roofCol[2],lit);
      });
    }
    function ivy(x,y,len){
      let lastX=x,lastY=y;
      for(let i=0;i<len;i+=5){
        const u=x+sin(i*.16)*6+off(3),v=y+i,d=i%2?1:-1;
        line(lastX,lastY,u,v,'#4b552d',1.35);
        lastX=u;lastY=v;
        at(u,v,[d,1],()=>{
          shape('M0 0Q3-3 7 2L12 2 12 6 16 11 8 12 6 15 0 9Z',vert(0,15,'#4d9a30','#bdd549'),'#2e5533',.9);
          line(0,1,12,10,'#d7ed85',.9);
        },off(.3));
      }
    }
    function lodge(x,y,k,colors,lit,variant=0){
      // 二階のせり出しと梁。窓ごとに戸の開き、下端の草花を変える
      at(x,y,k,()=>{
        const col=['#fbe0a8','#fcebd3','#f2be89','#fddba3'][variant%4];
        const ww=156;
        lime(-ww,-213,ww*2,210,col);
        brick(-ww,-31,ww*2,32,11,['#d9a488','#cb9673','#f1d3a0','#a27061']);
        rect(-ww,-205,ww*2,200,horiz(-ww,ww,'#4b173642','#ffeeb714','#6032524a'));
        for(const u of [-151,-62,62,151])beam(u,-4,u,-212,9,variant%2?'#703438':'#894532');
        rect(-ww,-131,ww*2,28,vert(-131,-103,'#422035bb','#65393d00'));
        for(const u of [-103,103]){
          beam(u-41,-128,u+41,-36,7);beam(u-41,-36,u+41,-128,7);
          windowFrame(u,-42,1,colors[2],lit);
        }
        beam(-ww,-126,ww,-126,10);
        door(0,0,65,118,colors[2]);
        lime(-164,-235,328,101,col);
        for(const u of [-161,-76,76,161]){
          beam(u,-128,u,-231,9,variant%2?'#754238':'#84472f');
          beam(u,-120,u,-108,9);
        }
        for(const u of [-121,121]){
          beam(u-37,-220,u+37,-133,5);beam(u-37,-133,u+37,-220,5);
        }
        beam(-166,-134,166,-134,9);beam(-166,-214,166,-214,11);
        rect(-164,-220,328,42,vert(-220,-178,'#301930a3','#422a3900'));
        chimney(variant%2?-108:107,-273,1);
        roof(0,-217,366,92,colors,variant%2?-6:6,21);
        rect(-171,-214,342,8,'#33183b60');
        for(const u of [-120,-37,37,120])windowFrame(u,-148,.8,colors[variant%2?2:1],lit);
        gable(variant%2?-18:17,-206,127,132,col,colors,lit);
        for(const s of [-1,1]){
          ivy(144*s,-214,roll(20,64));
          ivy(150*s,-130,roll(49,102));
          bank(s*129-39,-5,97,.83);
        }
      });
    }
    // 画面両端の側壁を消失点に向けて折る
    function flank(x,y,k,side,col,lit,variant){
      at(x,y,[side*k,k],()=>{
        // 接地線と軒を別々に消失させる。上階と下階をまとめて傾けると奥の梁が浮く
        at(158,0,1,()=>{
          dot(59,-6,79,7,'#582c4452',-.12);
          const wall='M-13 1L130-16V-187L-11-218Z';
          shape(wall,horiz(0,129,'#c88a68','#f1c596','#d8a07d'),ink);
          mask(wall,()=>{
            grit(-5,-210,142,235,438,.61);
            rect(0,-224,131,228,vert(-217,0,'#3924338c','#79425226','#44335135'));
            for(const u of [54,125])beam(u,-217,u,-4,8);
            for(const [u,v] of [[0,-19],[-122,-112],[-214,-182]])beam(-8,u,133,v,9);
            shape('M-8-119L135-108L131-89L-9-90Z','#471d342e');
            for(const u of [24,91]){
              c.save();c.transform(1,-.054,0,1,0,0);
              windowFrame(u,-36,.9-.0017*u,false,lit);
              c.restore();c.save();c.transform(1,.112,0,1,0,0);
              windowFrame(u,-140,.81-.001*u,false,lit);c.restore();
            }
            if(variant!==1)ivy(56,-151,95);
          });
          beam(128,-178,128,-18,7);
          c.save();c.transform(1,.24,0,1,0,0);
          roof(65,-216,153,90,col,-24,10);c.restore();
        });
        lodge(0,0,1,col,lit,variant);
      });
    }

    function tent(x,y,k,col,produce){
      at(x,y,k,()=>{
        dot(0,1,122,8,'#783e5080');
        rect(-107,-120,216,100,vert(-120,-30,'#3b2238','#ad654d','#c9855c'),ink);
        beam(-103,-122,-103,0,9);beam(103,-122,103,0,9);
        beam(-103,-114,-75,-90,6);beam(103,-114,75,-90,6);
        beam(-102,-112,103,-112,5);
        for(let i=0;i<10;i++){
          const a=-128+i*25.6, b=a+25.6,v=darken(col,.17);
          const dye=i%2?col:'#fff3d2',fold=i%2?v:'#e5bc8e';
          poly([[a,-108],[a*.76,-158],[b*.76,-158],[b,-108]],
            vert(-158,-107,dye,fold,dye),ink,1);
          line(a+2,-110,a*.76+1,-156,'#fff6dca8',1.6);
          at(a,-110,1,()=>{
            shape('M0 0H26V16Q13 35 0 16Z',vert(0,24,dye,fold),ink);
            shape('M2 11V15Q13 29 24 15V10',null,'#ffdfa6',2.2);
            dot(13,23,1.6,2.7,gold);
          });
        }
        beam(-102,-158,102,-158,5);
        rect(-104,-46,208,44,horiz(-104,104,'#8c402f','#bf6e42','#86452d'),ink);
        brick(-102,-34,204,32,16,['#855028','#914728','#aa5530']);
        for(let i=0;i<3;i++){
          at(-68+68*i,0,1,()=>{
            if(produce==='fruit'){
              times(17,j=>{
                const x=-25+j%6*10+off(3),y=-61+floor(j/6)*7+off(3),color=['#f16847','#e7b037','#a5bd49'][i];
                dot(x,y,6,5.7,color,.1,darken(color,.63));
                dot(x+1,y-5,3,1.5,'#4a8838',-.6);dot(x-2,y-3,1.7,1.3,'#fff7d5');
              });
            }else if(produce==='bread'){
              times(8,j=>{
                at(off(21),-43,1,()=>{
                  dot(0,-9,6,18,'#f0a139',0,'#793c22');
                  for(let z=0;z<3;z++)line(-3,-21+z*5,1,-24+z*5,'#ffe7a6',2.5);
                },off(.6));
              });
            }else{
              for(let j=-2;j<=2;j++)at(j*12,-45,roll(.62,1),()=>{
                shape('M-5 0V-15L-2-21V-29H2V-21L5-15V0Z',pick(['#47bdd0','#79af59','#c46997','#f4ca6d']),ink,1);
                rect(-3,-31,6,4,'#ffd178',ink);line(-2,-14,-2,-6,'#fffdd4',1.7);
              });
            }
            rect(-32,-46,64,13,'#ad5830',ink);line(-31,-44,30,-44,'#ffc979',2);
            for(const d of [-30,30])line(d,-45,d,-34,ink,2);
          });
        }
        beam(-110,-33,110,-33,6);beam(-110,-5,110,-5,6);
      });
    }
    // 市の知らせを告げる塔。管の背後を空に抜いた鐘室と、教会時計の琺瑯盤
    function belfry(x,y,k,lit){
      at(x,y,k,()=>{
        brick(-41,-209,82,214,11,['#f6d899','#f4c984','#efbc7d','#f5d6a0']);
        rect(-41,-209,82,214,horiz(-41,41,'#8d486639','#fff9cd6e','#54264042'),ink,2);
        for(const u of [-41,41])rect(u-2,-216,4,212,'#ca8154',ink);
        windowFrame(0,-33,1.16,false,lit);
        rect(-48,-213,96,13,'#dc9451',ink);line(-46,-211,46,-211,'#fff2a1',3);
        for(const u of [-38,38]){
          rect(u-5,-275,10,60,horiz(u-5,u+5,'#e5b479','#ffdfad','#ad5741'),ink);
          rect(u-8,-221,16,8,'#b8754f',ink);
        }
        line(0,-268,0,-248,ink,5);dot(0,-226,5,5,ink);
        shape('M-17-230Q-12-232-10-245Q0-262 10-245Q12-232 17-230Z',horiz(-17,17,'#efb857','#ffed84','#b46121','#f4ba48'),ink,2.5);
        rect(-19,-232,38,6,gold,ink);line(-18,-230,15,-230,'#ffe991',2.2);
        shape('M-45-266Q0-239 45-266V-279H-45Z',ink);
        times(7,i=>{
          const w=58-i*7.5,v=-268-i*12;
          poly([[-w,v],[0,v-119+i*12],[w,v],[0,v+5]],horiz(-w,w,'#4576a8','#8bbfdb','#3e6b97','#2e345f'),ink,1.3);
          line(-w,v,0,v+5,'#bbdcef',1.6);
        });
        line(0,-359,0,-405,'#743428',3.5);dot(0,-364,6,6,'#ffdf53',0,ink,2);
        shape('M0-399C17-416 40-383 58-397Q51-376 0-382Z','#d43d44',ink);
        P.star(c,11,-393,7,'#ffe78b');
        dot(0,-154,36,36,'#a8652d',0,ink,2.4);dot(0,-155,33,33,'#284969',0,'#ffe497',2);
        dot(0,-155,27,27,'#ffffd9',0,ink,1.3);
        for(let i=0;i<12;i++)at(0,-155,1,()=>{
          line(0,-26,0,-20,'#a06130',i%3===0?3.4:1.3);
          dot(0,-30,1.3,1.3,'#ffe076');
        },i*PI/6);
        shape('M-13-163L0-155 12-171',null,'#33223c',3);dot(0,-155,3,3,'#d6862a');
      });
    }
    function flags(x1,y1,x2,y2,bow,n){
      const q=(v)=>[x1+(x2-x1)*v,y1+(y2-y1)*v+4*v*(1-v)*bow];
      P.line(c,Array.from({length:32},(_,i)=>q(i/31)),'#4a2633',2.2);
      const dye=['#d83f42','#f1c04a','#3480ba','#faf0c0','#39a383'];
      for(let i=0;i<n;i++){
        const t=(i+.5)/n,[x,y]=q(t),col=dye[i%5];
        at(x,y,min(1.1,(x2-x1)/(n*32)),()=>{
          shape('M-11 1H11L5 32-1 25-9 34Z',horiz(-10,11,P.mix(col,'#ffffff',.38),col,darken(col,.24)),ink,1);
          line(-10,5,10,5,cream,1.35);P.star(c,0,15,5,i%5===3?'#db994b':'#ffe48c');
        },Math.atan2(y2-y1+4*(1-2*t)*bow,x2-x1)+off(.07));
      }
    }
    function hamlet(x,y,k){
      at(x,y,k,()=>{
        for(let i=0;i<14;i++){
          const u=off(115),v=off(18),w=roll(19,39),h=roll(19,37);
          rect(u,v-h,w,h,pick(['#e6ca96','#f0d5ac','#e7bb8d']),'#695159');
          rect(u+w*.62,v-h,w*.37,h,'#58234256');
          poly([[u-3,v-h],[u+6,v-h-12],[u+w-7,v-h-12],[u+w+3,v-h]],pick(['#b45b47','#a55b51','#587aa2']),'#703844');
          for(const a of [.16,.45,.72])rect(u+a*w,v-h+5,3,5,'#514052');
        }
      });
    }
    function nearFlowers(){
      // 下まで見える画角でも、前景の花が一列ずつ宙に浮かないよう土台でつなぐ
      for(const dir of [1,-1])at(dir===1?0:1600,0,[dir,1],()=>{
        shape('M-5 680L88 706 181 799 313 904H-5Z',vert(674,903,'#658444','#21584c','#1e3449'));
        for(let j=0;j<5;j++){
          const y=722+j*52;
          for(let i=0;i<=j+2;i++){
            const x=5+i*47+off(12),v=y+off(14);
            dot(x+6,v+2,47,9,'#3d302d30');
            bunch(x,v-22,roll(42,58),roll(28,59),leaves,.79);
            if(i%3!==2)flowers(x,v-31,roll(1.2,2.25),10);
          }
        }
      });
    }
    function village(lit){
      sky(0);ridges(207);
      hamlet(886,363,.76);hamlet(1200,363,.65);hamlet(338,372,.8);
      swallows(688,120,.64);
      rect(0,195,1600,208,vert(195,372,'#dbf1ff05','#fff9d735'));
      for(let i=0;i<15;i++)fir(420+i*56,382+off(8),roll(37,84),'#528776');
      tree(756,386,.53);tree(905,387,.42);
      paving(false);
      // 上空のわたげ、右の凧、中央の樽のため、広場奥には低い天幕だけを置く
      lime(423,375,716,20,'#d5b787');
      beam(425,374,1136,374,4,'#894434');
      bank(421,394,692,.71);
      lodge(371,395,.58,roofGold,lit,1);
      lodge(1204,401,.57,roofSea,lit,3);
      belfry(493,400,.79,lit);
      tree(296,423,1.08);tree(1308,417,.89);
      flank(53,450,1.06,1,roofRed,lit,3);
      flank(1560,449,1.11,-1,roofGold,lit,0);
      flags(-30,184,458,182,44,15);flags(531,182,1412,146,38,23);
      // 露店の果物と薬瓶。操作対象の荷車と籠より彩度を抑える
      tent(302,435,.82,roofSea[2],'bottles');
      tent(1108,406,.72,roofRed[2],'fruit');
      tent(1303,432,.86,'#4189ba','bread');
      bank(-6,462,157,.94);bank(390,423,94,.77);bank(925,410,113,.7);bank(1420,461,214,1.14);
      for(let i=0;i<140;i++){
        const x=rand()*1600,v=421+off(32)+abs(x-800)*.058;
        if(rand()<.57)dot(x,v,roll(1,5),1.1,'#895c4590',off(.65));
      }
      // 市場の色を少し空気に溶かし、宙の三つの手掛かりを手前に残す
      rect(0,182,1600,350,vert(182,532,'#ffe39700','#ffe7cd24','#f8dbab00'));
      nearFlowers();
    }
    // 町の三軒はハンマー、星の羅針盤、麦穂の看板
    function guild(x,y,k,which){
      at(x,y,k,()=>{
        for(const d of [-1,1]){
          line(42*d,-71,42*d,-33,ink,4);line(43*d,-71,43*d,-33,'#ffdfa2',1.3);
          dot(42*d,-35,5,5,gold,0,ink,2);
        }
        const color=['#a43831','#24527b','#417666'][which];
        const d='M-81 5L-70-8V-32L-26-36Q0-67 26-36L70-32V-8L81 5 70 19V30L24 33Q0 52-24 33L-70 30V19Z';
        shape(d,vert(-43,41,'#ffe493','#ac5e30','#ffed92'),ink,3.2);
        at(0,0,.90,()=>{
          shape(d,vert(-43,43,darken(color,.5),color,darken(color,.35)),ink,2.1);
          for(const side of [-1,1])at(0,0,[side,1],()=>{
            shape('M25-25L56-22 55-8 63 4 55 17 55 22 28 24',null,'#f1bb62',1.7);
            P.star(c,45,-1,9,'#f1bb62');
            dot(30,-9,2,2,cream);dot(30,7,2,2,cream);
          });
        });
        if(which===0){
          at(0,0,1,()=>{
            rect(-4,-13,8,45,'#e5a938',ink,2);
            shape('M-23-21L4-22 7-19Q20-18 23-10L15-12 4-6 -22-6Z',vert(-23,-6,'#ffffed','#bebcb7','#fff7cc'),ink,2);
          },.55);
        }else if(which===1){
          dot(0,0,24,24,'#274569',0,gold,2);
          times(8,i=>at(0,0,i%2 ? .57 : 1,()=>{
            shape('M-6-5L0-31 6-5Z','#fff6b8','#662c22',1);
            shape('M0-31L6-5H0Z','#ef9929');
          },i*PI/4));
          dot(0,0,6,6,'#69e9df',0,'#fff8c6',2.3);
        }else for(const d of [-1,0,1])at(0,22,.93,()=>{
          line(0,4,0,-38,'#ffb351',3);
          times(5,i=>dot(i%2?4:-4,-17-i*6,7,3.3,cream,i%2?-.88:.88,ink,.8));
          dot(0,-45,3.4,7,cream);
        },d*.44);
      });
    }
    function hall(lit){
      at(794,410,1,()=>{
        const stone=['#f9cf8b','#de9f68','#eeb778','#f8c781'];
        brick(-184,-237,368,239,14,stone);
        rect(-184,-236,368,236,horiz(-184,184,'#62254161','#ffe0b040','#69334768'),ink,2);
        for(const u of [-150,-75,75,150]){
          windowFrame(u,-134,1.07,false,lit);
          windowFrame(u,-35,.84,roofBlue[2],lit);
        }
        for(const d of [-1,1]){
          rect(176*d-13,-244,26,243,horiz(-13,13,'#d49b65','#ffe1a1','#bc774c'),ink,2);
          for(let j=0;j<10;j++)line(176*d-12,-235+j*24,176*d+11,-235+j*24,'#8d4939',1.3);
          rect(176*d-18,-245,36,11,'#ffcb89',ink);
          rect(176*d-17,-29,34,29,'#cf8456',ink);
        }
        rect(-198,-237,396,30,vert(-237,-207,'#21172e95','#4a294300'));
        roof(0,-237,427,95,roofBlue,0,61);
        for(const u of [-101,101])gable(u,-246,67,87,'#ffe6b1',roofBlue,lit);
        gable(0,-221,135,182,'#ffe6b1',roofBlue,lit);
        door(0,0,89,143,'#246884');
        guild(0,-191,1.19,1);
        for(const d of [-1,1]){
          ivy(169*d,-229,84);ivy(178*d,-118,64);
          ivy(45*d,-233,58);ivy(52*d,-230,88);
        }
        beam(-191,-124,-61,-124,8);beam(61,-124,191,-124,8);
        for(let i=0;i<3;i++)rect(-72-9*i,-6+i*7,144+i*18,8,vert(-6+i*7,2+i*7,'#fff6d4','#b58667'),ink,1.2);
      });
    }
    function town(lit){
      sky(1);ridges(185);
      for(const x of [350,527,975,1120]){
        hamlet(x,268,.76);hamlet(x,303,1.02);
      }
      rect(0,140,1600,300,vert(140,300,'#fffde700','#ffe9c145'));
      paving(true);
      for(const u of [358,1134]){
        for(let i=0;i<15;i++){
          const w=42+3.7*i,y=307+i*5+i*i*.17,dy=6+.34*i;
          rect(u-w,y,w*2,dy,vert(y,y+dy,'#fff5c4','#b4785d'),'#8e503e',.82);
        }
      }
      lodge(482,404,.77,roofSea,lit,2);
      lodge(1114,409,.74,roofRed,lit,1);
      tree(589,413,.61);tree(1211,410,.85);
      hall(lit);
      // 右の路地に屋根の凧の糸が掛かる小さな天蓋。絡む点は (1105,286)。
      at(1105,286,1,()=>{
        roof(0,-4,204,32,roofSea,0,11);beam(-106,0,106,0,9);
        for(const d of [-1,1]){beam(d*82,-1,d*82,120,7);beam(d*82,32,d*50,3,5);}
      });
      flank(49,438,1.31,1,roofBlue,lit,2);
      flank(1527,436,1.21,-1,roofRed,lit,1);
      // 炉の奥の陰と店先
      rect(4,268,195,168,horiz(0,192,'#372438','#76433b','#492538'),ink,3);
      brick(6,268,189,154,14,['#76463b','#492b37','#5c3232','#854e40']);
      arch(91,421,132,138,'#724038',ink,5);arch(91,421,106,126,'#261932',ink,4);
      rect(10,266,181,152,vert(267,414,'#1d173073','#3009273d','#87393347'));
      glow(83,380,125,'#ff641f80');
      for(let d=0;d<2;d++)beam(7+d*188,259,7+d*188,435,12);
      roof(94,267,253,53,roofBlue,13,16);
      guild(104,185,1.04,0);guild(1492,203,.96,2);
      tent(1450,436,1.04,'#ca5343','bread');
      bank(210,451,126,1);bank(565,431,141,.86);bank(864,427,107,.82);
      bank(1202,438,119,.78);
      flags(233,116,644,147,56,13);flags(944,132,1368,98,50,12);
      nearFlowers();
    }


    // 幅の違う筆をまとめて塗る。地形の等高線に沿う草の筋と足元の短い筆跡。
    function grass(x,y,w,h,n,palette,k=1){
      for(const color of palette){
        c.beginPath();
        for(let i=0;i<n/palette.length;i++){
          const u=x+rand()*w,v=y+rand()*h,r=roll(.45,1.7)*k;
          c.moveTo(u-r,v);c.lineTo(u-4*r,v-r*4);c.lineTo(u,v-1);
          c.lineTo(u+.7*r,v-6*r);c.lineTo(u+r,v-1);c.lineTo(u+6*r,v-4*r);
          c.lineTo(u+r,v+.3*r);c.closePath();
        }
        c.fillStyle=color;c.fill();
      }
    }
    const pasture=['#548947','#6ba544','#92b23a','#d5d943','#fff291'];
    function meadow(d,color,width=1600){
      shape(d,color);
      mask(d,()=>{
        times(1200,()=>{
          const x=rand()*width,y=roll(240,900),l=roll(.8,4)*(y-90)*.0032;
          dab(x,y,l*8,l,pick(['#54464413','#f8efbf29','#75b15421']));
        });
      });
    }
    function trail(d){
      shape(d,vert(354,871,'#fdec9e','#ffe5a1','#edc480','#d99666'));
      mask(d,()=>{
        grit(0,308,1600,620,4400,1.7);
        times(75,()=>{
          const x=rand()*1600,y=roll(376,860);
          const k=(y-236)*.009;
          dot(x+3,y+2,k*1.8,k*.58,'#8d563966');
          dot(x,y,k*1.45,k*.82,'#bf8855');
          dot(x-1,y-k*.5,k*1.25,k*.49,'#ffe4b3');
        });
      });
    }
    function fence(x,y,span,k,dir=1){
      at(x,y,[k*dir,k],()=>{
        for(let i=0;i<2;i++){
          beam(0,-33+i*20,span*83,-33+20*i,8,'#985238');
        }
        for(let i=0;i<=span;i++){
          const u=i*83,v=roll(-56,-44);
          at(u,0,1,()=>{
            rect(-6,v,12,-v,horiz(-6,6,'#783c2d','#ca834d','#825038'),ink);
            line(-3,v,-3,-2,'#f8bc75',.84);
            dot(0,v,6.5,2.2,'#ffda8c',.1,ink,1.2);
            dot(-1,-34,1.7,1.7,ink);dot(-1,-13,1.7,1.7,ink);
          },off(.04));
          grass(u-15,-3,28,9,36,pasture,1.7);
        }
      });
    }
    function cedar(x,y,h){
      at(x,y,h*.01,()=>{
        line(0,-82,0,1,'#584a3d',3);
        shape('M-10-13C-18-27-8-79-1-102Q16-61 10-16Q5 4-10-13',horiz(-13,10,'#7fa953','#1c7451','#194653'));
        times(65,i=>{
          const y=-12-i*1.22;
          dot(off(7)*(y+130)/105-4,y,roll(2,4)*(120+y)/84,roll(2,6),pick(['#8bba57','#579e42','#267b47']),off(.5));
        });
      });
    }
    function cocksfoot(x,y,k){
      at(x,y,k,()=>{
        // 野生の小麦の穂と小さな矢車菊
        for(let i=-2;i<5;i++)at(i*9,0,roll(.6,1.26),()=>{
          const col=pick(['#edd157','#ffcf48','#efba36']);
          shape('M0 0Q3-31 1-84M0-38Q-7-58-13-63',null,'#7c8729',1.3);
          for(let j=0;j<6;j++){
            const d=j%2===1?1:-1;
            dot(2+d*2,-58-j*4,5,1.9,col,-d, '#bb7733',.5);
            line(2+d*4,-58-j*4,2+d*9,-69-j*4,'#ffc934',.72);
          }
          dot(1,-82,5,1.9,'#ffea61',-1.5,'#b7763f',.5);
        },roll(-.1,.5));
        flowers(21,0,1,8,['#6046b5','#829aff','#fffad1']);
      });
    }
    function lake(){
      const water='M-5 269Q428 287 601 267L945 254Q1231 263 1605 318V397H-5Z';
      shape(water,vert(264,358,'#e3ffff','#5ebfd2','#419dc5'));
      mask(water,()=>{
        times(315,()=>dab(rand()*1600,roll(266,349),roll(5,43),roll(.52,2.5),pick(['#5aa5bb99','#ecfffe99','#edfff8de'])));
        for(let j=0;j<4;j++)at(461+167*j,roll(279,291),roll(.27,.49),()=>{
          shape('M-23 0H25L13 8H-10Z','#80423e');line(0,0,0,-61,'#70504a',2.3);
          shape('M-3-56V-5H-25Z M4-45L21-7H5Z','#fffcdd','#ab9176',1);
          dab(0,12,25,3,'#f9ffca');
        });
      });
    }
    function hill(lit){
      sky(1);ridges(154,1);lake();
      swallows(820,105,.82);
      // 田園の手前、遠い集落を振り返る。敷地を囲むように上り坂が麦畑を貫く
      shape('M0 210Q295 218 550 294L933 349V470H0Z',vert(208,343,'#429276','#86c472','#d5da6c'));
      for(let i=0;i<22;i++)bunch(i*22,225+i*2.33+off(7),22,11,firs,.27);
      hamlet(362,277,.7);hamlet(405,277,.56);
      for(let i=0;i<6;i++)cedar(290+i*31,282+off(10),roll(32,73));
      shape('M812 314Q1291 203 1600 241V444H912Z',vert(260,344,'#79b853','#b6cf67'));
      for(let i=0;i<34;i++)bunch(955+i*21,283-i*1.24+off(7),22,13,leaves,.32);
      rect(0,180,1600,157,vert(199,335,'#fffde100','#ffffeca3'));
      for(let j=0;j<3;j++){
        const v=304+j*27;
        const q=[[-10,458]];
        for(let u=-10;u<1620;u+=4)q.push([u,v+23*sin(u*.0053+j*3.45)+off(1.33)]);
        poly([...q,[1610,458]],vert(v-26,v+59,...[
          ['#c5d95c','#84ae41','#4c8a4c'],['#e9c04b','#ffdb54','#c69239'],['#c8db48','#7eb52f','#519a50']
        ][j]));
        for(let a=1;a<q.length;a++){
          const [x,y]=q[a],g=j===1?'#ffefa2':'#e6e88a';
          if(j===1)line(x,y,x+2,y-4,g,1.7);
          dab(x,y+rand()*23,roll(4,22),roll(.5,1.7),pick([g+'b7','#123e3a1c']));
        }
      }
      // 刈り終えた畑の麦束。遠いほど小さく淡くする
      for(const [x,y,k] of [[201,341,.91],[313,343,.56],[393,343,.67],[1362,329,.68],[1476,320,.56]]){
        at(x,y,k,()=>{
          dot(4,1,32,4,'#69384855');
          shape('M-27 0Q-21-32-4-33Q21-34 23-2Q14 3-27 0Z',horiz(-21,26,'#ffee8e','#fac757','#b07738'),'#a77129');
          for(let j=0;j<19;j++){
            const u=off(21),v=roll(-12,-3);
            line(u,v,u*.46,v-16,j%2?'#8e512860':'#fffa9f',2);
          }
          shape('M-14-24Q1-21 12-23',null,'#996039',2);
          dot(-4,-32,3,6,'#b77127',-.5);
        });
      }
      // 丘の斜面に沿う杏の木と生垣
      for(const [x,y,k] of [[570,331,.25],[647,332,.21],[687,336,.18],[772,343,.26],[973,366,.27],[1020,365,.18]])tree(x,y,k);
      for(const [x,y,h] of [[495,324,72],[531,328,55],[866,353,74],[910,349,89],[882,345,69]])cedar(x,y,h);
      tree(1587,408,.89);tree(107,413,.84);
      tree(-24,419,1.32);
      meadow('M-4 377Q378 329 760 393Q1360 305 1604 389V904H-4Z',
        vert(373,905,'#d5e555','#a5c340','#aecc58','#80b64a','#5e9247','#317757'));
      grass(0,389,1600,515,2150,['#effc835b','#27763b42','#ffffa057'],1.05);
      times(3300,i=>{
        const x=rand()*1600,y=384+rand()*137;
        dot(x,y,roll(.6,2.3),roll(.5,1.5),pick(['#e4d458','#aec441','#fac541','#ffd453','#fff1bb','#faf5e5']));
      });
      trail('M713 358Q688 371 782 381C903 391 898 418 1022 419C1173 414 1277 433 1275 466C1263 506 922 501 963 556S1212 795 963 914H94Q375 738 692 665C833 632 876 566 873 522C874 467 1161 469 1166 449Q1169 444 994 438C866 431 903 395 778 385Q668 371 713 358Z');
      // 曲がり角の砂粒、土の境の草の筋。歩く場所は明度を揃える
      const verge=(ax,ay,bx,by,cx,cy,dx,dy)=>{
        const curve=(a,b,c,d,t,j)=>a*j*j*j+3*t*j*(b*j+c*t)+d*t*t*t;
        for(let i=0;i<174;i++){
          const t=rand(),j=1-t,y=curve(ay,by,cy,dy,t,j),k=1+(y-360)*.007;
          const v=y+off(1.7*k),x=curve(ax,bx,cx,dx,t,j)+off(5*k);
          dab(x,v,roll(1,5)*k,roll(.3,1.4)*k,pick(['#ffe8a1b8','#d2ce57ad','#d8ca6499','#b69444bf']));
          if(i%7===0){
            line(x,v,x+off(2*k),v-roll(.52,3)*k,'#8eaa35',k*.76);
            line(x,v,x+3*k,v-roll(.8,2)*k,'#b9cb45',k*.54);
          }
        }
      };
      verge(1022,419,1173,414,1277,433,1275,466);
      verge(1275,466,1263,506,922,501,963,556);
      verge(963,556,1004,611,1212,795,963,914);
      verge(692,665,833,632,876,566,873,522);
      verge(873,522,874,467,1161,469,1166,449);
      verge(1166,449,1170,446,1169,445,994,438);
      verge(994,438,866,431,903,395,778,385);
      fence(-5,428,6,.81);fence(1580,414,5,.74,-1);
      fence(497,400,4,.44);
      grass(0,366,650,47,1041,pasture,.93);
      for(let i=0;i<124;i++){
        const x=rand()*1600;
        if(x<690||x>1288)flowers(x,382+rand()*68,roll(.24,.71),6);
        else flowers(x,374+rand()*15,roll(.19,.42),5);
      }
      for(const d of [1,-1])at(d===1?0:1600,0,[d,1],()=>{
        for(let i=0;i<18;i++)cocksfoot(i*8,roll(419,451),roll(.38,.72));
        bank(-7,465,86,.98);
        times(36,()=>{
          const x=rand()*307,v=roll(550,920)+x*.44;
          flowers(x,v,roll(.56,1.23),7);
        });
        grass(1,581,263,270,710,pasture,1.88);
        times(12,i=>cocksfoot(i*23,662+i*9+off(31),roll(.91,1.38)));
        for(let j=0;j<5;j++)bank(-7,738+j*51,102+j*49,1.83);
      });
    }

    // シダル。深い青緑の森に、白樺のあいだの細い抜け道を通す
    const shade=['#112844','#133852','#165660','#1c7b68','#55ae6e'];
    const fernP=['#143149','#134847','#186756','#48a65c','#84c972'];
    function fern(x,y,k,col='#388f6c'){
      at(x,y,k,()=>{
        for(let i=0;i<6;i++)at(0,0,roll(.63,1.14),()=>{
          shape('M0 4Q-11-42 18-76',null,col,1.6);
          for(let j=0;j<9;j++){
            const u=1-j/9,v=-9-j*7,w=(.4+u)*14,px=-5.7+u*u*2+(1-u)**2*18;
            dot(px-w*.27,v-5,w*.83,w*.21,col,.62);
            dot(px+w*.36,v-3,w*.6,w*.21,col,-.33);
            if(i===3)line(px-w*.76,v-8,px+1,v,'#a3ff9285',.85);
          }
        },i*.47-1.52);
      });
    }
    function spiritTree(x,y,k,pal,dir=1){
      at(x,y,[k*dir,k],()=>{
        // 根と幹、三本の枝を一体で描き、同じ流れに沿って樹皮の線を曲げる
        const d='M-175 18C-118-14-68-22-64-106Q-53-212-112-326Q-176-406-328-479L-311-499Q-158-426-123-408C-174-496-193-542-207-611H-26C-34-491-27-418-4-348Q33-400 116-468L199-610H250L172-485Q261-531 313-571L329-542Q220-454 161-392C68-320 56-224 61-157Q57-95 91-56C134-15 196-38 241-24Q180-20 132-12Q223 6 244 46Q165 16 107 23Q66 25 45 11Q47 36 62 44Q16 47 2 19Q-48 39-97 28L-45 7Z';
        shape(d,horiz(-111,88,pal[0],pal[1],pal[0],pal[1],pal[0],pal[2]),pal[0],3);
        mask(d,()=>{
          for(let i=0;i<68;i++){
            const u=roll(-100,84),v=roll(-412,-26),w=roll(4,12),a=roll(26,220);
            const col=pick([pal[0]+'c3',pal[1]+'c1',pal[2]+'70',pal[3]+'33']);
            const dx=(v< -258?-48:0)+off(30);
            c.beginPath();c.moveTo(u,v);
            c.bezierCurveTo(u-11,v-a*.4,u+dx-26,v-a*.81,u+dx,v-a);
            c.bezierCurveTo(u+dx-14,v-a*.79,u-8+w,v-a*.39,u,v);P.fs(c,col);
          }
          shape('M207 31Q150-4 73 1C-5 12 44-96 13-179Q31-112 43-101Q40-239 71-293C53-162 51-65 124-46Q163-24 244-27V-5L148-9Z',pal[2]+'77');
          shape('M-104 8Q-27-6-31-182C-7-113-29-103-8-60Q1-20-75 3 M-40 35Q6 19 5-5L15-63Q17 17-40 35',pal[3]+'55');
          shape('M66 35Q32 16 32-58Q38-9 90-2Q59-21 46-62M-97 19Q-45 13-32-76M153-35Q112-30 80-68Q36-136 60-226',null,pal[0],4.6);
          shape('M-14-38Q7-154-28-268Q18-212 21-306Q37-354 160-449L244-449L53-228Q11-121 28-55Z',pal[0]+'9f');
          shape('M-25-304Q-86-419-252-497M-45-269Q-67-353-229-436M-21-119Q-32-237-72-292',null,pal[0],5);
          shape('M186-430Q49-314 49-229C24-268 41-351 147-431Q187-466 217-553L172-478L297-573Z',pal[3]+'59');
          for(let i=0;i<9;i++){
            const u=roll(-76,46),v=roll(-427,-63);
            dot(u,v,7,14,pal[0]+'a9',off(.53));
            dot(u+2,v+4,3.8,6,pal[2]+'78');
          }
          times(180,()=>dab(off(109),roll(-476,-32),roll(.9,4.8),roll(1.2,9),pal[3]+'44'));
        });
        for(let i=0;i<8;i++)bunch(-110+34*i,off(14)-17,38,16,fernP,.45);
        // 苔は幹に沿わせ、露出した根の筋とつなぐ
        shape('M74-321Q35-261 42-184Q66-107 50-61Q37-27 145-9',null,fernP[1],5);
        for(let i=0;i<24;i++){
          const v=i*13-314,u=v< -209?43+(-209-v)**2*.0025:v< -73?49+sin(i*.6)*7:47+(v+73)**2*.02;
          if(i%5<3)bunch(u+off(4),v,roll(8,18),roll(5,12),fernP,.4);
        }
        for(let i=0;i<3;i++){
          const v=roll(-225,-116),u=off(45);
          dot(u,v,14,7,pal[0]);dot(u,v-2,14,5,pal[3],-.1);
          dot(u+3,v-4,11,3,pal[1],-.14);
        }
      });
    }
    function streamers(x,y,k){
      at(x,y,k,()=>{
        const n=floor(roll(11,35));
        for(let j=0;j<n;j++){
          const v=j*6,u=sin(v*.07)*6;
          line(u,v,sin((v+6)*.07)*6,v+6,'#102f40',2);
          const d=j%2===1?1:-1;
          dot(u+d*4,v+4,7,3.5,pick(['#17545c','#267c61','#64aa62']),d*.95);
        }
      });
    }
    function forest(){
      rect(0,0,1600,900,vert(0,473,'#102856','#155489','#31999c','#85c8a2','#fcda8d'));
      // 三段の遠近。細い高木の間から見える、谷へ下る明るい切れ目
      for(let j=0;j<3;j++){
        const col=['#589697','#3d8294','#285979'][j];
        times(36,i=>{
          const u=i*49+off(25),v=roll(351,420)+j*21,s=roll(2,7)+3*j;
          if(j===2&&u>763&&u<928)return;
          at(u,v,1,()=>{
            shape('M-24 8Q-3-19-15-77L-21-216Q-36-290-121-330Q-41-299-20-283L-40-538H44Q8-380 13-245Q20-300 102-358Q14-280 15-185Q4-28 27 6Z',col);
            for(let a=0;a<5;a++){
              const h=roll(-421,-62);line(6,h,roll(-80,80),h-roll(42,132),col,s*.4);
            }
          },off(.1));
        });
        for(let i=0;i<22;i++)bunch(i*79,400+j*13+off(20),77,34,shade,.35);
        rect(0,0,1600,471,vert(101,414,'#a4ffe900','#8ad4e268','#beffcd6c'));
      }
      glow(884,309,404,'#dbffafce');
      for(let i=0;i<6;i++){
        const x=[30,254,458,572,1261,1453][i];
        spiritTree(x,436,roll(.62,.85),['#133457','#254664','#35716f','#66ad79'],x>800?-1:1);
      }
      for(let i=0;i<19;i++){
        bunch(i*93,38+off(63),118,114,shade,.58);
        bunch(i*91,437+off(22),95,58,shade,.41);
      }
      glow(891,360,382,'#c6eb961a');
      // 大枝とその上を伝うシダの古い葉
      shape('M45 21Q315 226 624 130Q694 115 750 53L814 52Q758 139 685 150Q733 174 780 129Q721 197 656 164Q365 236-5 141Z',
        vert(36,203,'#328177','#275864','#15294c'),'#12304d',3);
      shape('M772 59Q705 157 532 162Q293 189 201 121M574 174Q416 211 331 168M759 149Q724 177 672 155',null,'#162e50',4);
      for(let i=0;i<31;i++){
        const x=i*22+7,v=135-((x-458)**2)*.00037+off(7);
        bunch(x,v,roll(20,45),roll(8,24),shade,.59);
        if(i%3===1)streamers(x,v+10,roll(.32,.84));
      }
      // 小道の曲がり角と淡い苔
      meadow('M-2 426Q322 422 729 399Q1062 428 1602 392V907H-2Z',
        vert(399,889,'#517d79','#508574','#678361','#437157','#284952','#172f51'));
      meadow('M774 391Q928 400 989 440Q1191 462 1337 427L1554 416Q1361 521 1076 534C1099 613 1247 674 1314 882H560Q894 625 884 557Q689 519 317 519Q64 537-4 618V495Q235 457 460 459Q644 448 795 473C938 495 1028 457 774 391Z',
        vert(404,824,'#9dc698','#918761','#b59d75','#8a7e72','#415a60'));
      for(let i=0;i<621;i++){
        const x=roll(0,1510),y=425+off(19)+39*sin(.003*x);
        dab(x,y,roll(1,8),roll(1,2),pick(['#5c8d6287','#96aa7977','#376b6578']));
      }
      grass(0,430,1600,393,1242,['#2343565e','#abe0874f','#548e6833']);
      times(464,()=>{
        const x=rand()*1600,y=roll(402,762),s=(y-306)/60;
        dot(x,y,s*1.33,s*.53,pick(['#b0b85f85','#f3cc7b9e','#63b597aa','#643e5083']),off(.67));
      });
      for(let j=0;j<25;j++)if(j<11||j>15)fern(j*68+off(32),446+off(17),roll(.43,.9));
      rect(0,0,1600,899,vert(298,676,'#24388124','#39497549','#2a246066'));
      // 古い根と、枝に溜まった湿った葉。右端にはいばらの向こうの小道
      spiritTree(85,461,1.17,['#101936','#292244','#553451','#74745b']);
      spiritTree(1543,452,1.04,['#131e3b','#222843','#3e3b54','#647360'],-1);
      for(let i=0;i<20;i++){
        const x=i*84,v=sin(x*.009)*42+off(33)+abs(x-850)*.08;
        bunch(x,v,140,78,fernP,.63);
        if(i%3!==0)streamers(x+off(49),v+44,roll(.4,1.3));
      }
      for(const [x,y,w] of [[4,160,218],[1528,156,186],[327,90,151],[1260,84,164]])bunch(x,y,w,w*.5,shade);
      for(let i=0;i<16;i++){
        const x=roll(644,1113),u=x-242,w=roll(6,75);
        poly([[x,66],[x+w,66],[u+w+79,433],[u,433]],
          vert(49,433,'#edfff700',i%4?'#e6ffce15':'#fff49728','#e3ffc800'));
      }
      glow(903,129,360,'#dbffbe56');
      // 明るい苔の小粒が手掛かりの発光と競合しないよう端に寄せる
      for(const dir of [1,-1])at(dir===1?0:1600,0,[dir,1],()=>{
        for(let i=0;i<16;i++){
          const x=306+i*32,v=405+off(8);
          if(x<724)bunch(x,v,42,16,fernP,.49);
        }
        for(let i=0;i<11;i++){
          const x=i*38,v=460+off(22);
          fern(x,v,roll(.45,1.22),pick(['#124858','#266c61','#175357','#2e8867']));
          if(i%3===0)flowers(x+12,v+8,.74,6,['#c2fffb','#75d7e1','#d6ec6e']);
        }
        for(let i=0;i<73;i++){
          const x=roll(0,349),y=430+71*sin(x*.0045)+off(16);
          dot(x,y,roll(1,6),roll(.4,1.5),'#15365675');
          if(i%9===0)fern(x,y,roll(.11,.25),'#248968');
        }
        for(let i=0;i<16;i++){
          const x=i*37,y=638+i*12+off(32);
          bunch(x,y+39,69,48,shade,.54);fern(x,y+6,roll(.89,1.55),i%3?'#106060':'#245860');
          flowers(x,y,1.4,6,['#acf8e4','#85c6ff','#56c9dc']);
        }
        shape('M-9 691Q259 719 499 819L588 919H-5Z',vert(693,904,'#163c53','#18234a'));
        for(let i=0;i<7;i++)bunch(i*82,761+i*18+off(44),105,91,shade,.74);
        for(let i=0;i<16;i++){
          const x=rand()*416,y=roll(289,458),k=roll(.34,1.34);
          dot(x,y,2.3*k,2*k,'#dcff9b');glow(x,y,16*k,'#a5ff8b77');
        }
      });
      // 道の縁に沈む大きな水滴の蕾。しるしやキノコと競わないよう端だけに置く
      for(const dir of [1,-1])at(dir===1?0:1600,0,[dir,1],()=>{
        for(let i=0;i<7;i++)fern(64+i*71,723+i*26+off(43),roll(.7,1.8),i%2?'#18636c':'#284960');
        for(let j=0;j<30;j++){
          const x=roll(1,470),y=615+x*.42+off(28);
          at(x,y,roll(.47,1.19),()=>{
            const b=roll(-27,27),h=roll(-39,-12);
            shape('M0 0Q-3 '+(h*.8)+' '+b+' '+h,null,'#298d6c',1.55);
            dot(-5,-7,10,2.5,'#27825e',.6);
            dot(6,-3,9,3,'#328473',-.5);
            glow(b,h,14,'#37cacc80');
            dot(b,h,3,6,'#6bded1',-.07);dot(b,h+2,2,3,'#cefff3');
          });
        }
      });
      rect(0,0,1600,900,P.rg(c,781,325,242,926,'#181d5300','#1714404a'));
    }

    // 石橋の谷。川の両岸、接ぎ木の向き、橋桁の端は元の魔法対象を支点に合わせる
    function crag(x,y,k,dir,far=false){
      const pal=far?['#3a607e','#5b7d93','#84a3b6','#a8c8c8']:['#3c3956','#504e67','#887885','#b3a699'];
      at(x,y,[dir*k,k],()=>{
        const d='M-410 5L-274 30-228 12-154 24-109 18-11 31 2 123 28 127 32 160 71 189 76 253 105 284 151 313 227 440H-410Z';
        shape(d,vert(22,393,pal[2],pal[1],pal[0]));
        mask(d,()=>{
          for(let i=-4;i<8;i++){
            const u=-76+i*54+off(21);
            const a=roll(14,46),v=off(33);
            poly([[u-9,v],[u+a,v+51],[u+a+37,146],[u+34,190],[u+86,293],[u+99,420],[u+20,382],[u+35,274],[u+21,231],[u-23,221],[u-7,142]],
              vert(v,388,pick(pal),pal[1],pal[0]),pal[0]+'55',1);
            poly([[u+13,v],[u+1,116],[u+29,214],[u+28,134],[u+31,120]],pal[3]+'58');
            poly([[u+30,251],[u+46,246],[u+99,418],[u+30,388]],pal[2]+'8f');
          }
          times(140,i=>{
            const u=roll(-386,159),v=roll(4,404),a=roll(3,21);
            poly([[u,v],[u-6,v+8],[u+a,v+42],[u+3,v+8]],pick([pal[3]+'39',pal[0]+'47']));
            if(i%2&&v>140)line(u,v,u+roll(3,27),v-4,pal[2]+'90',1.8);
          });
          times(64,i=>{
            const u=roll(-360,128),v=roll(14,350);
            if(i%2===0){
              poly([[u-32,v+8],[u,v],[u+35,v+7],[u+22,v+18],[u+6,v+6]],pal[3]+'41');
              line(u-30,v+8,u,v,pal[3]+'9b',1.2);
            }
          });
        });
        for(let i=-9;i<0;i++){
          const u=i*33,v=38+off(9);
          fir(u,v,roll(32,143),far?'#346a7b':'#204c5b');
        }
        for(let i=0;i<9;i++){
          const u=-i*36,v=i<2?43:26;
          if(i%2)streamers(u,v,.6);
          bunch(u,v+off(11),31,19,far?shade:firP,.66);
        }
        // 長い縦割れと陰のある段岩。棚を張り出し、その上の低木と滝筋を支える
        for(const [u,v] of [[-45,75],[38,170],[-71,197],[82,298],[-225,97],[-189,287],[-134,238]]){
          at(u,v+off(14),roll(.76,1.26),()=>{
            const rock='M-91 61L-77 11-67 0-33-8 1-2 15 21 9 35 16 73 5 126-37 175-59 119-58 58Z';
            shape(rock,vert(-7,115,pal[2],pal[1],pal[1]+'00'));
            mask(rock,()=>{
              shape('M-91 64L-48-14-6-11-69 12-38 25-21 112-31 120-62 34Z',pal[0]+'6e');
              shape('M0 12L14 9 15 56 3 68 0 109-12 60-6 42Z',pal[3]+'7c');
              shape('M-38 6L-7 17-38 33-18 91-43 41-58 35Z',pal[0]+'79');
              shape('M-39 5L-16 6-20 28-13 51-12 102M-7 20L-22 25M-18 45L-51 48',null,pal[0]+'af',1.3);
              times(85,()=>dab(roll(-84,12),roll(1,77),roll(1,3),roll(2,8),pick([pal[3]+'45',pal[0]+'3b'])));
            });
            shape('M-79 13L-77 4-56-7-24-6 3-3 8 6-19 11-42 9-61 17Z',pal[0]+'ca');
            poly([[-77,9],[-56,-8],[-14,-8],[8,3],[-46,8]],pal[3]);
            if(rand()<.82)streamers(-32,7,.44);
            if(rand()<.45)fir(-34,-3,roll(38,67),far?'#225b71':'#234e51');
            for(let i=0;i<3;i++)bunch(-8-21*i,-6+off(3),roll(15,22),roll(5,12),far?shade:firs,.38);
          });
        }
      });
    }
    const firP=['#284554','#205654','#437954','#80a83c','#d0c953'];
    function falls(x,y,w,h){
      // 滝口、上流で日の当たる浅瀬、岸沿いの岩
      const span=max(56,w*1.25);
      poly([[x-span*1.28,y-18],[x-span*.8,y-32],[x+span,y-29],[x+span,y+46],[x+span*.58,y+74],[x-span*.67,y+83]],
        vert(y-37,y+72,'#739cae','#305775','#48799300'));
      poly([[x-span*.77,y-9],[x-span*.37,y-17],[x+span*.63,y-16],[x+w*.5,y+2],[x-w*.49,y+2]],
        vert(y-17,y,'#327d9e','#a7e1e4','#d4faf2'));
      times(24,()=>dab(x+off(w*.38),y-2-rand()*11,roll(1,18),1.3,'#c0fbf4'));
      for(const dir of [-1,1])at(x+w*.47*dir,y,[dir,1],()=>{
        shape('M0-21L11-36L44-38 64-25 71 8 58 47 22 50 3 17Z',vert(-41,51,'#a3bbbc','#49718f','#385f7900'));
        shape('M53-28L96-6 77 42 71 61 56 118 26 91 55 71 44 29 51 22Z',vert(-29,113,'#699398','#4f839a','#38507900'));
        shape('M5-11L42-16 48 17 41 88 38 36 22 16 16 69Z','#22496180');
        shape('M14-16L28-29 44-29 55-11 42-15 21-7 26 17Z','#87a5b7');
        fir(28,-24,roll(36,88),'#255f75');
        for(let i=0;i<4;i++)bunch(13+i*15,-19+off(6),14,10,firs,.62);
      });
      at(x,y,[w*.01,h*.01],()=>{
        shape('M-50 0H50Q46 24 70 66L67 100H-65Q-44 64-50 0',
          horiz(-58,58,'#469bbd','#b2edff','#fdfef6','#8bdbe4','#5caad1','#e0fbfd'));
        times(58,()=>{
          const u=off(48),z=roll(.7,6);
          poly([[u,1],[u+z,0],[u*1.3+z,95],[u*1.22,94]],
            vert(0,98,pick(['#91dfef6a','#f6fffda9','#cefeff7a']),'#caffff00','#ffffffd0'));
        });
        rect(-49,-1,98,1.2,'#e8ffff');
        times(73,()=>{
          const u=off(118),v=99-rand()*(11-abs(u)*.068);
          dot(u,v,roll(3,24),roll(.8,3.1),pick(['#dbf9fd7f','#ecfffda9','#f7ffffff','#93e9f355']));
        });
      });
    }
    function bridge(x,dir){
      at(x,452,[dir,1],()=>{
        const edge='#4c3a4f',face=['#c19874','#b1947e','#e2bf89','#e5c894','#ecd5a0'];
        dot(35,21,107,19,'#25365055');
        shape(archBase,
          horiz(-28,106,'#524260','#785561','#463951','#57495a'),edge,2);
        shape('M-58 18L42 28L46 70L34 151L-43 127Z',vert(44,143,'#523b4f','#824d41','#60384400'));
        for(let i=0;i<8;i++)at(125,93,[1.2,1],()=>{
          const w=8;
          poly([[-91,-w],[-66,-w*.74],[-65,w*.7],[-88,w]],vert(-8,10,face[3],face[1]),edge,1.2);
          line(-89,-6,-68,-4,cream,1.3);
        },-.04+.164*i);
        brick(-53,27,87,58,15,['#a57056','#b98663','#9b725b','#8b5849']);
        rect(-55,84,95,24,vert(81,108,'#f2c176','#b28859','#85655a'),edge);
        rect(-57,103,99,15,vert(103,120,'#ffe0ad','#895f52'),edge);
        const s=lip;
        shape(s,vert(-16,46,'#ffe7af','#ffd796','#ba8756','#87574d'),edge,1.7);
        mask(s,()=>{
          for(let i=0;i<5;i++){
            const u=-58+i*39;
            poly([[u-4,23],[u+4,-25],[u+42,-15],[u+35,19]],pick(face),'#76574c');
            line(u,21,u+34,17,cream,2.8);
            line(u,21,u+4,47,edge,1.2);
          }
          grit(-52,-17,169,60,115);
        });
        shape('M-40 13L12 4L45 8L66-1L98 6M16 31L41 24L64 31L59 41',null,'#663d42',1.4);
        for(const u of [-54,31])at(u,u<0?2:-8,1,()=>{
          const a=u<0?81:43;
          rect(-13,-a,25,a+8,horiz(-13,12,'#f7c981','#efb466','#ae7555','#825c56'),edge);
          rect(-18,-a,35,10,vert(-a,-a+9,'#f8e3bb','#c6874f'),edge);
          rect(-17,-5,34,11,vert(-6,5,'#ffd6a3','#ad7451'),edge);
          rect(-21,3,41,7,vert(3,10,'#ffe3af','#8c7156'),edge);
          shape('M-16-'+a+'L-10-'+(a+8)+'L0-'+(a+17)+'L12-'+(a+8)+'L16-'+a+'Z',gold,edge);
          line(-2,-a-13,11,-a-1,'#fff0ba',1.5);
          if(u<0){
            rect(-10,-62,13,48,'#87524b',edge);
            dot(-4,-40,4,16,'#5c535d');
            P.star(c,-4,-40,5,'#ffda7c');
            ivy(-14,-69,42);ivy(18,-79,22);
          }
        });
        line(-38,-37,13,-31,'#5f4943',11);line(-38,-40,13,-34,'#ffd397',4);
        // 下の覆い土から基礎へ登る蔦。渡れない開口部は川の色を残す
        rect(-52,112,88,24,vert(110,139,'#c1966d','#996254','#593e4e'),edge);
        for(let i=0;i<6;i++)bunch(-54+i*14,129+off(7),17,13,firP,.46);
        for(const [u,v] of [[-50,77],[-24,98],[28,98],[67,41]]){
          streamers(u,v,.45);bunch(u,v,19,9,leaves,.38);
        }
        for(let j=0;j<5;j++){
          const u=roll(-126,-53),v=roll(39,84);
          dot(u,v+4,17,4,'#72454d8a');
          poly([[u-12,v+4],[u-16,v-3],[u+4,v-9],[u+13,v],[u+9,v+4]],'#ca9572','#865043');
          poly([[u-12,v+1],[u-16,v-3],[u+4,v-9],[u+8,v-5]],'#f6d190');
        }
      });
    }
    function shore(x,dir){
      at(x,444,[dir,1],()=>{
        // 岩礁の縁を流れる白い泡
        for(let i=0;i<91;i++){
          const v=roll(56,464),u=24+off(11)+6*sin(v*.013);
          dot(u,v,roll(1,16),roll(.7,4.5),pick(['#ebffffb3','#d4fffe8a','#598bcd77']));
        }
        const cliff='M-803-34L-448-31L-182-38L-54-20L2-2L14 45L16 94L9 161L27 219L1 485H-803Z';
        shape(cliff,horiz(-73,31,'#644650','#a3735c','#76636f','#534968'),'#483351',2.1);
        mask(cliff,()=>{
          for(let i=0;i<31;i++){
            const u=off(44),v=roll(62,457);
            poly([[u-93,v],[u,v-11],[u+10,v+4],[u-61,v+40]],'#dbc9a345');
            line(u-45,v-4,u+2,v-14,'#6e4b50',1.4);
          }
        });
        const earth='M-801-39L-374-42L-220-38Q-110-34-79-11L-42-2L-13 53L-18 88L-5 144L-21 202L-3 263L-36 489H-807Z';
        shape(earth,vert(-5,480,'#acbe68','#aeb058','#73944d','#407563'),'#493c49',1.7);
        mask(earth,()=>{
          shape('M-811 26Q-458 14-171 33L-14 7L-1 41Q-148 101-14 205L-18 257Q-286 149-481 216L-845 269Z',
            vert(20,247,'#f2c691','#e7bc81','#d9b06d','#dee080'));
          grit(-784,-33,776,453,1126,1.95);
          grass(-771,0,774,450,660,['#3e804042','#ffef7755'],1.45);
        });
        for(let i=0;i<14;i++){
          const u=-657+40*i,v=-25+off(10);
          bunch(u,v,27,18,i%2?firP:leaves,.55);
          flowers(u,v+16,.67);
        }
        for(let i=0;i<20;i++){
          const y=98+i*21,u=-16+off(8)-y*.043;
          bunch(u,y,roll(10,17),11,firP,.43);
          if(i%2===1)flowers(u-7,y+2,.77,5);
        }
      });
    }
    function gorge(battle){
      sky(1);ridges(136,1);swallows(645,121,.7);
      for(const d of [-1,1]){
        const x=d===-1?1018:624;
        crag(x,187,1,d,true);
      }
      shape('M466 182L610 160 692 124 734 121 802 135 827 121 891 118 949 130 1133 175V417H466Z',
        vert(100,398,'#668eac','#69a0af','#80c5cf'));
      for(let i=0;i<39;i++)fir(581+i*14,138+off(8),roll(21,63),'#42727d');
      for(let i=0;i<32;i++)bunch(615+i*13,135+off(4),19,13,firs,.34);
      crag(719,150,.81,1,true);crag(900,150,.86,-1,true);
      falls(797,175,109,254);
      for(let i=0;i<18;i++){
        const u=690+i*13;
        if(u<744||u>851)fir(u,184,roll(24,68),'#407e79');
      }
      glow(809,190,315,'#fffbe542');
      crag(436,115,1.09,1);crag(1175,121,1.13,-1);
      falls(543,207,21,229);falls(527,215,6,221);falls(1229,207,23,225);
      crag(164,61,1.24,1);crag(1457,66,1.28,-1);
      rect(0,213,1600,255,vert(213,461,'#59e9ff00','#89e1ed59','#caeff4a8'));
      rect(0,417,1600,489,vert(417,813,'#b2f7f7','#43cddc','#26a7c2','#247ab4','#235593'));
      for(let i=0;i<690;i++){
        const x=rand()*1600,y=417+rand()**2*490,s=roll(1,16)+(y-416)*.032;
        dab(x,y,s*2.2,s*.21,pick(['#36a4b768','#087cba73','#e9fffd85','#a4feff77']));
      }
      for(const x of [540,797,1229]){
        const m=x===797?1:.42;
        for(let i=0;i<134;i++){
          const u=x+off(112)*m,y=424-off(21)*m;
          dot(u,y,roll(2,37)*m,roll(2,12)*m,pick(['#e3ffff92','#dbfff790','#fffdfdd6']));
        }
        glow(x,388,200*m,'#edfffe77');
      }
      for(const dir of [1,-1])at(dir===1?0:1600,0,[dir,1],()=>{
        shape('M-6 378H362L408 418L474 443L380 456L-9 456Z',vert(397,459,'#2d6663','#30566c','#2ea69e'));
        for(let i=0;i<18;i++){
          const x=i*24,y=437+off(8),w=roll(12,46);
          dot(x,y+14,w+3,4,'#49aac7');
          poly([[x-w,y+7],[x-w*.8,y-15],[x+w*.38,y-22],[x+w,y+9],[x+w*.4,y+14]],'#446478');
          line(x-w*.73,y-10,x+w*.55,y-19,'#96b599',4);
          line(x-w*.16,y+15,x+w*1.14,y+14,'#c2ffffab',1.9);
        }
        times(13,i=>fir(i*31,425+off(12),roll(49,181),'#265659'));
        for(let i=0;i<8;i++)bunch(i*54,405+off(13),56,41,firs,.61);
      });
      if(!battle){
        shore(705,1);shore(1118,-1);
        if(window.ObjectArt?.vivid?.gorge){
          // 橋頭は川と一緒に動かす。草花の乱数列を保つため旧橋の筆だけを別の画布に逃がす。
          const bank=c;
          c=P.canvas(1,1).getContext('2d');
          for(const [x,dir] of heads)bridge(x,dir);
          c=bank;
        }else if(!HV.world?.get('bridge')?.s.hid)for(const [x,dir] of heads)bridge(x,dir);
      }else{
        meadow('M0 457Q411 485 720 459T1600 479V900H0Z',vert(455,856,'#c5cd78','#9ba14d','#428268'));
        trail('M-9 510Q354 533 792 503Q1051 480 1603 515V693C850 616 567 791-10 707Z');
        grass(0,467,1600,41,811,pasture,.87);
        bank(0,494,185,1);bank(1296,487,341,1);
      }
      nearFlowers();
    }
    function paint(place,time,battle){
      const lit=time==='night'||time==='dusk';
      c.save();c.lineJoin=c.lineCap='round';
      if(place==='village')village(lit);
      if(place==='town')town(lit);
      if(place==='hill')hill(lit);
      if(place==='forest')forest();
      if(place==='gorge'||place==='gorgeB')gorge(battle||place==='gorgeB');
      rect(0,0,1600,900,P.rg(c,800,390,480,943,'#64285500','#3e1e452a'));
      c.restore();
      for(const tile of sprigs.values())tile.width=0;
      sprigs.clear();
    }
    return {paint};
  }

  // 上流の飛沫と手前の谷川を分離。橋と川に同時にかけた場合でも各状態を併存させる
  function live(c,place,t,battle=false){
    const field=battle||place==='gorgeB',stillLife=HV.opts?.calm;
    if(stillLife)t=0;
    const H=i=>{const a=sin(138.46*i+932.132)*15214.942;return a-floor(a);};
    const trail=(x,y,w,h,col,lw)=>P.line(c,[[x,y],[x+w,y+h]],col,lw);
    if(place==='forest'){
      if(stillLife)return;
      c.save();
      for(let i=0;i<46;i++){
        const x=H(i)*1600+sin(t*.6+i)*14,y=86+H(i+7)*436-sin(t*.45+i*2)*31;
        c.globalAlpha=.25+.22*sin(t*1.24+i*.48);
        P.e(c,x,y,1.8,1.8,'#fffd95');if(i%3===1)P.glow(c,x,y,9,'#caff92',.54);
      }
      c.restore();return;
    }
    if(place!=='gorge'&&place!=='gorgeB')return;
    c.save();c.lineJoin=c.lineCap='round';
    if(!stillLife)for(let i=0;i<54;i++){
      const u=(t*(.81+H(i)*.32)+H(i+17))%1;
      const x=795+(H(i+39)-.5)*(95+u*26),y=188+189*u;
      trail(x,y,(x-795)*.021,10+H(i+81)*21,'#eaffff73',.91+H(i)*1.7);
      const v=(i*.17+t*.88)%1;
      P.e(c,793+(H(i+80)-.5)*183*(1+v*.2),422-sin(v*PI)*(7+H(i+21)*42),1.4,2.6,'#f4ffffc9');
    }
    const r=field?null:HV.world?.get('river'),b=field?null:HV.world?.get('bridge');
    const gorge=window.ObjectArt?.vivid?.gorge;
    if(b&&gorge){
      c.restore();
      return gorge.live(c,{river:r,bridge:b,slab:HV.world.get('slab')},t,{calm:!!stillLife});
    }
    const s=r?.s||{},ice=s.ice,dry=r&&!s.wet,rock=s.stone&&!dry,still=r&&!s.move;
    if(ice||rock||dry||still){
      c.save();
      const d=b?.s.hid?openWater:riverPath;
      const pal=ice?['#c7ffff','#87dbf3','#4d9cd3','#4073c3']:rock?['#cbcdd1','#9692a7','#8a7e8b','#645775']:dry?['#efd29d','#e8b583','#c68e63','#8b635b']:['#bafffb','#6eced7','#419bbc','#355090'];
      P.p(c,d,P.lg(c,0,441,0,745,...pal));c.clip(P.path(d));
      if(ice){
        for(let j=0;j<21;j++){
          const x=710+402*H(j),y=421+H(j+8)*408;
          P.poly(c,[[x-104,y+68],[x,y],[x+26,y],[x-91,y+68]],'#ecffff62');
          if(j%2===0)P.star(c,x,y,4+H(j+46)*5,'#faffff');
        }
        P.p(c,'M704 509L823 554L849 534L926 552L941 530L1000 555L1114 529M851 537L882 498M931 552L950 582L933 607L1016 639M949 582L980 591M714 614L834 593L891 691M855 637L855 673L796 743',null,'#f8ffffd8',2);
      }else if(rock){
        for(let j=0;j<14;j++)P.at(c,716,464+j*36,1,0,()=>{
          P.p(c,'M0 9Q42 33 102 16T222 7T426 10',null,'#594b70ad',4);
          P.p(c,'M0 4Q42 28 102 11T222 2T426 5',null,'#fae4c6b8',3.6);
          P.p(c,'M153 13L124 28L134 45M261 6L307 32L301 48',null,'#634a6386',1.6);
        });
      }else if(dry){
        for(let j=0;j<127;j++){
          const x=719+H(j)*393,y=431+H(j+42)*363,w=1+H(j+52)*9;
          P.e(c,x,y,w,w*.42,'#99604a');
          P.e(c,x,y-1,w*.87,w*.32,'#fbd398');
        }
        for(const [x,y] of [[848,475],[1027,622],[780,610]]){
          P.e(c,x,y,56,11,'#508db3','#b48b68',1.5);
          P.e(c,x-4,y-3,51,6,'#9bd8e7');
          const v=max(0,sin(t*3+x));
          P.at(c,x-4,y-2-v*8,.64,v*.79,()=>{
            P.p(c,'M-23 0Q-13-13 10-4L27-11L24 0L29 8L10 5Q-11 14-23 0Z','#ef883b','#653542',1.86);
            P.e(c,-12,-2,2.1,2.2,'#502840');
            P.p(c,'M-6-7L-2 8M4-6L8 6',null,'#fff6a9',3.8);
          });
        }
      }else for(let j=0;j<7;j++){
        const x=754+j*49,y=504+H(j)*47;
        P.e(c,x,y,27,11,'#305479');P.e(c,x,y-5,25,9,'#9aaea4','#506681',1.7);
        P.e(c,x-3,y-7,22,6,'#d8deb9');
      }
      c.restore();
    }else if(!stillLife){
      for(let j=0;j<38;j++){
        const a=(H(j)+t*(field ? .21 : .38+H(j+67)*.29))%1;
        const x=field?486+640*a:742+H(j+81)*339,y=field?425+H(j+80)*33:491+338*a;
        trail(x,y,field?51:24,field?1:2,P.a('#f0ffff',.87*sin(a*PI)),1.5+H(j));
      }
    }
    if(s.vine||s.plant)for(let j=0;j<6;j++){
      const x=j%2===0?1068:743,y=552+floor(j/2)*49;
      P.e(c,x,y,18,7,'#72ba5e','#316043',1.3);
      if(s.flower)P.star(c,x,y-3,10,'#ffffcb');
    }
    // ニルで橋が消えるときは、張り出しも、伸ばした床も、蔓や氷も見せない。
    // 両岸に落ちた短い影には、欠けた端と欄干の柱を写す。
    if(b?.s.hid){
      for(const [base,dir] of [[720,1],[1100,-1]])P.at(c,base,510,[dir,1],0,()=>{
        P.p(c,'M-78-6L42-8L51-4L48 0L66 5L52 10L56 16L18 13Q1 11-7 18L-62 17Z',
          '#211d4b8a');
        P.p(c,'M-73-4L-56-22L-34-22L-41-15L3-16L12-24L29-24L15-4H-2L1-12L-45-11L-51-5Z',
          '#22204d8f');
      });
      c.restore();
      return;
    }
    if(b&&(b.s.vine||b.s.plant)){
      P.p(c,vineSpan,'#457a41','#173c3c',2.8);
      P.p(c,rail,null,'#3c673d',5);
      for(let j=0;j<19;j++){
        const u=j/18,x=755+u*304,y=465+32*u*(1-u)*4;
        if(j%3===0)trail(x,428,1,y-421,'#345d38',3);
        P.at(c,x,y,.84,j%2===0?-.35:.3,()=>P.p(c,'M-7 6Q5-18 30-19Q25 12-7 6Z','#b4d544','#367133',1.7));
        P.e(c,x-4,y-6,13,5,'#73b23d','#35582f',1.5,.68);
      }
    }else if(b&&b.size>b.size0){
      P.p(c,span,'#a17765',ink,2);
      for(let j=0;j<10;j++){
        P.rr(c,744+j*32,435,32,35,1,P.lg(c,0,435,0,470,'#fff1b9','#d0a274'),ink,1.3);
        trail(745+j*32,437,29,0,'#fffae1',1.6);
      }
    }
    if(b&&b.s.ice)for(const [u,v] of heads)P.at(c,u,452,[v,1],0,()=>{
      P.p(c,'M-54 9L-14 2L95-15L124 16L114 38L108 55L102 34L77 31L65 59L61 24L-41 30Z','#b6f4ffb0','#f2ffff',2.1);
    });
    c.restore();
  }
  HV.lands={paint:(c,place,time='day',battle=false)=>brushes(c,6539).paint(place,time,battle),live,target};
})(window.HV);
