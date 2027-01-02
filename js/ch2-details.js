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
      draw(g,t);
    };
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
  function crown(g,t){
    const teacher=w.g('odile');
    if(!teacher)return;
    const b=G.box(teacher),u=part(t,0,.53),x=b.x+b.h*.083,y=b.y-b.h*.96;
    at(g,x+49*(1-u),y-24*(1-u),1,0,()=>{
      glow(g,0,0,58,'#ffe88c',.92);
      glassStar(g,0,0,14);
      for(let i=0;i<5;i++){
        const a=i*Math.PI*.4,r=22+15*u;
        star(g,r*Math.sin(a),r*Math.cos(a),3+(i%2)*3,cream);
      }
    });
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
    if(w.step==='j3'&&q.who==='nils'&&text.includes('半分こ'))B.art.hands?.line('share');
    if(W.place==='hall'&&w.F('m_star')&&text.includes('星を つけた 七本目'))insert(crown);
    if(W.place==='class'&&text.includes('黒板に'))B.holdBoard=false;
    if(W.place==='court'){
      if(text.includes('六人が いっせいに'))replyAt=beat();
      if(text.includes('左の目だけ'))B.peeking=w.g('hk7');
    }
    if(W.place==='town'){
      const n=text.includes('屋根の雪が')?1:/樽の|空の樽/.test(text)?2:text.includes('はしごの てっぺん')?3:0;
      if(n && w.F('q_kittens'))kit={n,at:beat()};
      if(text.includes('フィンの帳面に'))insert((g,t)=>{
        const cat=w.g('mike');
        if(!cat)return;
        const b=G.box(cat);
        at(g,b.x+161,b.y-96,.51,-.05,()=>paws(g,t));
      });
    }
    if(W.place==='hill'&&text.includes('ころがりだした')){
      const o=w.g('korobi');
      if(o)leaving={o,at:beat()};
    }
  };
  B.endDetail=()=>{
    if(B.art.followPaper){G.look();B.art.followPaper=false;}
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
