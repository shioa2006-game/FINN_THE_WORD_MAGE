/* 冬の短い芝居。会話の一行を送るまで見せる絵と、目の前の物を結ぶ。
 * 目印や退場の座標は絵だけに使い、発見や依頼の判定は変えない。 */
((H,C,B)=>{
  'use strict';
  if(!B?.ready)return;
  const G=H.stage,W=H.world,w=B.world(),I=H.illustrations;
  const {at,rr,p,e,lg,rg,line,star,glow,poly}=H.pen;
  const ink='#321e39',skin='#ffce99',cream='#fff1ce',gold='#e9a33a';
  const part=(v,start=0,length=1)=>H.ease(H.clamp((v-start)/length,0,1));
  const beat=()=>performance.now()/1000;
  const rate=()=>H.speed*(H.opts.fast?2.2:1);
  function insert(draw){
    const start=beat();
    I.lineFrame=g=>{
      const t=H.opts.calm?2:Math.max(0,beat()-start)*rate();
      I.window(g,1,()=>draw(g,t),true,W.place==='hall'?417:335);
    };
  }

  // 袖の金線、掌、パンの陰、手前の親指の順。左からフィン、右からニルス。
  function share(g,t){
    const split=part(t,.19,.65),lift=Math.sin(Math.PI*split);
    for(const sign of [-1,1])at(g,sign*(2+split*64),10-14*lift,[-sign,1],.08*sign*split,()=>{
      p(g,'M-230-4Q-123-31-96-43L-23-55Q1-56-13-37L-50-13L-18 20Q-2 48-33 73L-82 91Q-138 95-158 72L-232 88Z',
        lg(g,-100,-61,-90,91,'#ffebbe',skin,'#cf775e'),ink,5);
      p(g,'M-397-37L-206-32Q-183 22-200 102L-400 161Z',
        lg(g,-275,-32,-253,126,'#544674','#332c5e','#171a3a'),ink,6);
      p(g,'M-229-31Q-197 27-223 105M-250-30Q-220 36-245 111',null,gold,6);
      p(g,'M-189-10Q-163 36-178 81L-201 85Q-184 18-205-13Z',cream,ink,3.5);
      e(g,-235,32,12,13,sign<0?'#e69732':'#3d9dc8','#ffdf86',4);
      e(g,-84,50,69,24,'#9e493c99');
      const loaf='M0-92C-84-99-153-58-153 0Q-149 51-104 60Q-77 70 0 66L-6 39L0 27L-7 2L0-21L-5-35L0-53Z';
      p(g,loaf,rg(g,-58,-60,12,143,'#ffdd88','#ec9037','#a74c2c','#663032'),ink,5);
      p(g,'M-139-24Q-110-81-24-83M-133 24Q-93 53-17 47',null,'#ffe197',4);
      p(g,'M-111-23Q-96-61-44-65Q-80-40-87-7Z','#ac5326');
      p(g,'M-105-24Q-91-54-61-58Q-90-33-90-18Z',cream);
      if(split>0){
        p(g,'M-13-88L-36-65L-26-49L-38-16L-27 3L-40 23L-23 56L-6 62L-10 40L-4 27L-12 2L-4-20L-9-35L-4-53Z',
          lg(g,-33,0,-4,0,'#e39842',cream,'#ffcd7e'));
        for(let i=0;i<9;i++)e(g,-15-9*(i%2),-54+i*13,3+i%3,4,'#ae592e77');
      }
      for(let i=0;i<12;i++)e(g,-43-9*(i%9),6+10*Math.sin(i*38),2.6,4,'#ffdf92',null,0,i);
      for(let i=0;i<3;i++)at(g,-43-28*i,66-i*3,1,-.24,()=>{
        rr(g,-14,-21,29,40,14,skin,ink,3);e(g,-3,-10,8,6,'#ffe8c6');
      });
      p(g,'M-177 6Q-152-31-107-11L-89-4C-57 4-74 35-95 31L-138 24Q-144 43-154 50',
        lg(g,-140,-16,-144,51,'#ffe8bd',skin,'#db8868'),ink,4);
      e(g,-91,11,13,9,'#ffebd3','#da8d73',2,.2);
      for(let i=0;i<2;i++)p(g,'M'+(-78-29*i)+' -92q-14-12 0-27t1-23',null,'#fff9cc91',3);
    });
    for(let i=0;i<8&&split>0&&split<1;i++)e(g,Math.sin(i*7)*22,-19+i*12+96*split**2,2+i%4,3,cream);
  }
  function glassStar(g,x,y,r){
    const a=[];
    for(let i=0;i<10;i++){
      const q=Math.PI*i/5,l=i%2?.45*r:r;
      a.push([x+Math.sin(q)*l,y-Math.cos(q)*l]);
    }
    glow(g,x,y,r*1.8,'#66cdff',.5);
    poly(g,a,'#8edaf6','#4b4a89',5);
    a.forEach((v,i)=>poly(g,[[x,y],v,a[(i+1)%10]],['#fff9cf','#9bc6ff','#cfffff','#78b6dd'][i%4]));
    poly(g,a,null,'#fff1b0',2.8);
    star(g,x-3,y-3,r*.48,'white',.05);
  }
  function crown(g,t,restored){
    const u=restored?part(t,.08,.51):0;
    // 七本目は紫の塔。針金の先と噴水の星を合わせる。
    at(g,-67,98,5.2,0,()=>ObjectArt.paint(g,'lostcrown',1,
      {state:'normal',role:'target',lod:2,mag:1,dark:false,calm:true,t:1.3}));
    line(g,[[114,-10],[123,-48],[121,-57]],'#502b4d',8);
    line(g,[[114,-10],[123,-48],[121,-57]],'#ffe095',4);
    if(restored){
      const x=232-111*u,y=-100+35*u;
      glassStar(g,x,y,36);
      at(g,x+26-10*part(t,.6,.5),y+9,1,0,()=>{
        p(g,'M318 21Q222-13 176-9L30-22Q8-24-2-12Q-16 14 16 18L100 32L83 51Q76 68 99 78L155 110L241 99L316 156Z',
          lg(g,110,-18,111,111,'#fff2d4','#ffc899','#bc6661'),ink,5);
        e(g,15,-2,14,10,'#ffe7cb','#dc967e',2);
        p(g,'M98 31L137 41M89 48L130 65M116 16L119 26',null,'#af6254',3);
      });
    }else star(g,121,-55,7,cream);
  }
  function paws(g,t){
    const shade=lg(g,0,-102,0,128,'#794146','#512643','#291933');
    rr(g,-288,-129,576,274,33,shade,ink,6);
    for(const s of [-1,1])at(g,0,0,[s,1],0,()=>{
      p(g,'M0-97Q115-141 263-104V112Q109 92 0 126Z',lg(g,0,0,258,34,'#ce9659','#fff3cb','#f5da9d'),ink,4);
      for(let i=0;i<5;i++)p(g,'M20 '+(-73+39*i)+'q108-25 223-7',null,'#b78d666e',2);
      p(g,'M15-89Q114-115 250-94V99Q117 81 15 111Z',null,'#b98a50',2);
    });
    [[-147,6,1.1],[70,40,.62],[144,-34,.68],[200,33,.54]].forEach(([x,y,k],i)=>{
      const u=part(t,.12+i*.22,.17);
      if(!u)return;
      at(g,x,y,k*(1+.2*(1-u)),i%2?-.21:.22,()=>{
        g.globalAlpha*=u;
        const dye=['#704568','#486a66','#856042','#453756'][i];
        p(g,'M-35 13Q-11-23 0-17Q18-18 35 10C59 46 20 46 0 39C-25 47-54 39-35 13Z',dye);
        for(const s of [-1,1]){
          e(g,s*17,-43,12,19,dye,null,0,s*.24);e(g,43*s,-20,10,16,dye,null,0,s*.54);
        }
      });
    });
  }

  const spots=[[68,629,.65],[248,674,.63],[481,665,.62],[732,627,.6],[876,634,.63],[1295,621,.65],[1093,667,.76]];
  B.seekSpot=o=>spots[+o.id[2]-1];
  let replyAt=0,kit,leaving;
  B.detailLine=q=>{
    if(!q.text)return;
    const text=q.text;
    if(w.step==='j3'&&q.who==='nils'&&text.includes('半分こ'))insert(share);
    if(W.place==='hall'&&text.includes('七本目'))insert((g,t)=>crown(g,t,w.F('m_star')));
    if(W.place==='class'&&text.includes('黒板に'))B.holdBoard=false;
    if(W.place==='court'){
      if(text.includes('六人が いっせいに'))replyAt=beat();
      if(text.includes('左の目だけ'))B.peeking=w.g('hk7');
    }
    if(W.place==='town'){
      const n=text.includes('屋根の雪が')?1:/樽の|空の樽/.test(text)?2:text.includes('はしごの てっぺん')?3:0;
      if(n && w.F('q_kittens'))kit={n,at:beat()};
      if(text.includes('フィンの帳面に'))insert(paws);
    }
    if(W.place==='hill'&&text.includes('ころがりだした')){
      const o=w.g('korobi');
      if(o)leaving={o,at:beat()};
    }
  };
  B.endDetail=()=>{
    B.peeking=null;kit=null;
    if(leaving)leaving.done=true;
  };
  B.depart=o=>{
    if(o!==leaving?.o)return;
    const u=leaving.done?1:part((beat()-leaving.at)*rate(),.2,H.opts.calm?.22:1.08);
    return [o.x+900*u,o.y-140*u-21*Math.sin(4*Math.PI*u),1-.46*u];
  };
  B.details=(g,t)=>{
    if(W.place==='court' && w.F('hide6'))for(let i=1;i<=6;i++){
      const o=w.g('hk'+i);
      if(!o)continue;
      const b=G.box(o),u=H.opts.calm?1:part((beat()-replyAt)*rate(),.089*(i-1),.21);
      if(!u)continue;
      at(g,b.x,b.y-(o.s.hid?11:b.h+13),u,0,()=>{
        glow(g,0,0,46,'#f59935',.64);
        e(g,0,0,17,17,'#563354','#ffdc88',3);
        g.fillStyle=cream;g.font=H.pen.font(22);g.textAlign='center';g.textBaseline='middle';
        g.fillText(i,0,0);star(g,14,-13,9,cream);
      });
    }
    if(kit&&W.place==='town'){
      const n=kit.n,o=w.g(C.sides.kittens.hide['kitten'+n]);
      if(!o)return;
      const b=G.box(o),u=H.opts.calm?1:part((beat()-kit.at)*rate(),0,.38);
      const x=H.clamp(b.x,58,1542),y=b.y-b.h+12;
      g.save();g.beginPath();g.rect(x-79,y-132,158,134);g.clip();
      glow(g,x,y-38,85,'#ffce78',.5);
      at(g,x,y+85*(1-u),1.96,0,()=>WinterCreatures.draw(g,'kitten'+n,t,n===3?'sneeze':'call'));
      g.restore();
      e(g,x,y+2,36,4,'#39213d77');
      for(const s of [-1,1])e(g,x+s*19,y,9,6,cream,ink,2);
    }
  };
})(window.HV,window.Ch2,HV.winter);
