/* 場面の原画を必要な解像度で保持。動くものが挟まらない層は合成してから持つ。 */
(function(H){
  'use strict';
  const P=H.pen,cache=new Map(),limit=64*1048576;
  let used=0,current,hits=[],lastMs=0;
  function layer(w=1600,h=900,q=1){
    const c=P.canvas(Math.round(w*q),Math.round(h*q)).getContext('2d');
    c.scale(q,q);c.lineCap=c.lineJoin='round';return c;
  }
  function make(id,q,battle){
    const started=performance.now(),c=layer(1600,900,q),room={class:Classroom,library:Library,court:Garden,title:Garden}[id];
    let wall=null;
    if(room){
      for(const part of ['back','mid','front']){
        if(part==='mid'&&id==='court')wall=layer(1600,900,q);
        const g=wall||c;
        for(const job of room[part]()){g.save();job(g);g.restore();}
      }
      if((id==='class'||id==='library')&&!battle){
        c.save();c.translate(id==='class'?946:805,id==='class'?550:559);IndoorProps.table(c,id==='library');c.restore();
      }
      if(id==='title')H.coverFrame(c);
    }else if(['village','town','hill','forest','gorge'].includes(id)){
      H.lands.paint(c,id,H.stage.time,battle);
    }else H.halls.paint(c,id,H.stage.time,battle);
    lastMs=performance.now()-started;
    return {id,q,base:c.canvas,wall:wall?.canvas,bytes:c.canvas.width*c.canvas.height*4*(wall?2:1)};
  }
  function drop(k){
    const d=cache.get(k);
    for(const a of [d.base,d.wall,d.tower])if(a)a.width=0;
    used-=d.bytes;cache.delete(k);
  }
  function get(id,w,battle){
    const q=Math.max(.65,Math.min(1.4,Math.ceil(w/160)*.1));
    // 橋頭を別に描く本編では、橋が影になっても同じ背景を使う。
    const bridgeLayer=id==='gorge'&&!battle
      ? window.ObjectArt?.vivid?.gorge ? 'live' : !!H.world.get('bridge')?.s.hid
      : false;
    const angle=['town','hill','village'].includes(id)?H.stage.time:'';
    const k=[id,q,angle,bridgeLayer,battle&&['gorge','library','class'].includes(id)].join('/');
    if(current?.key===k)return current;
    if(!cache.has(k)){
      while(cache.size&&(cache.size>=3||used+1600*900*q*q*4*(id==='court'?2:1)>limit))drop(cache.keys().next().value);
      const a=make(id,q,battle);a.key=k;cache.set(k,a);used+=a.bytes;
    }
    current=cache.get(k);cache.delete(k);cache.set(k,current);hits=[];
    return current;
  }
  // 謎解きの影は各尖塔の軸から、床の範囲内に七本。中央の影は出現前から触れられる。
  function shadows(c){
    const xs=[234,352,473,800,1114,1237,1358];
    xs.forEach((x,i)=>{
      const h=[108,121,139,153,142,120,108][i],r=[29,34,39,46,39,34,29][i];
      const f=([v,u])=>[x+v*r*(.75+u*.64)+u*(80+(x-800)*.061),516+u*h];
      const edge=[[.74,0],[.74,.1],[.65,.12],[.65,.55],[.79,.56],[.79,.65],[.67,.67],[.07,.94],[.09,.96],[0,1]];
      P.poly(c,edge.concat(edge.slice(0,-1).reverse().map(([v,u])=>[-v,u])).map(f),
        P.lg(c,0,516,0,516+h,'#39225341','#432e68aa','#221940bc'));
    });
  }
  function paint(c,w,title){
    const W=H.world,G=H.stage,t=G.t,id=title?'title':W.place;
    const a=get(id,w,!!W.fighting);
    c.drawImage(a.base,0,0,1600,900);
    if(title)return;
    if(a.wall){
      if(G.tower7){
        if(!a.tower||a.lit!==!!G.win7){
          const g=layer(320,360,a.q);g.translate(-640,0);Academy.seventh(g,G.win7,t);
          if(a.tower)a.tower.width=0;
          else {const n=g.canvas.width*g.canvas.height*4;a.bytes+=n;used+=n;}
          a.tower=g.canvas;a.lit=!!G.win7;
        }
        c.save();c.globalAlpha=G.tower7;c.drawImage(a.tower,640,50*(1-G.tower7)+(G.towerDrop||0),320,360);c.restore();
        if(G.tower7<1)P.glow(c,800,182,260,'#fff3bb',Math.sin(Math.PI*G.tower7)*.54);
      }
      c.drawImage(a.wall,0,0,1600,900);
      if(G.time==='dusk'&&W.get('shadow7'))shadows(c);
    }else if(['village','town','hill','forest','gorge'].includes(id)){
      c.save();H.lands.live(c,id,t,!!W.fighting);c.restore();
    }else {
      c.save();H.halls.live(c,id,t);c.restore();
    }
  }
  function impact(ev,b){
    if(!b.entity||!Impact321.lengths[ev])return false;
    hits.push({e:b.entity,ev,t:H.stage.t});return true;
  }
  function finish(c){
    const G=H.stage;
    window.MagicArt?.finish(c,G.t);
    hits=hits.filter(a=>G.t-a.t<Impact321.lengths[a.ev]&&H.world.ents.includes(a.e));
    for(const {e,ev,t} of hits){
      const b=G.box(e);
      Impact321.draw(c,{...b,kind:e.kind,actor:!!e.d.person,lift:0},ev,G.t-t);
    }
  }
  function clear(){
    for(const k of cache.keys())drop(k);
    current=undefined;hits=[];lastMs=0;
  }
  H.plates={paint,finish,impact,clear,stats:()=>({lastMs,used,entries:cache.size}),clearEffects:()=>{hits=[];}};
})(HV);
