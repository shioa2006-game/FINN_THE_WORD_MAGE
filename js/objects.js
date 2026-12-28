/* 学院の道具と舞台の接続。世界座標と進行用の個体IDは元のまま保つ。 */
(function(H,A){
  'use strict';
  const P=H.pen;
  // 台本や保存記録の位置から、絵の上の接地点への補正。元の場所を離れた物は着地先を使う。
  const charts={
    class:{lotta:[189,593],fin:[541,630],nils:[361,603],morten:[1314,587],broom:[1490,517,1.44],
      dragonbone:[898,427,.93],globe:[781,428,1.02],teacup:[1001,429,1.3],jarfrog:[1112,429,.95],
      cstone:[818,621,1.23],pot:[1056,620,1.24],cbook:[1466,622],chair:[1247,465]},
    library:{lotta:[173,602],fin:[516,632],nils:[345,602],hegel:[1317,582],ladder:[1496,514,1.66],
      dict:[805,446,1.54],rl1:[665,451,1.23],rl2:[944,451,1.23],lpile:[734,631,1.12],bowl:[968,630,1.48],chainbook:[1150,596,.92]},
    greenhouse:{mogo:[687,557],sunflower:[540,632],fern:[983,588],tulip:[826,632],cactus:[1147,618],sack:[1430,539],can:[737,625],bigkabu:[1295,583,.8]},
    hall:{hooks:[800,273],portrait:[441,270,.82],odile:[800,564],morten:[1002,546],candle:[607,605],pupilA:[1221,604],pupilB:[1370,610],hegel:[1290,520],mogo:[1446,616]},
    court:{fountain:[797,519],trunk:[695,598],lion:[1270,546],cpd:[1125,622],bed1:[560,521,.98],bed2:[1038,496],pupilC:[635,559],odile:[968,571],axel:[1457,580],cst:[694,621]},
    ruin1:{lotta:[226,532],tor1:[273,319],tor2:[628,318],tor3:[972,318],tor4:[1327,319],door:[800,451],oldlamp:[564,621]},
    ruin2:{libra:[1094,595],nest:[1289,573],rp1:[667,475]},
    village:{fin:[357,608],yorn:[848,609],tilda:[637,605],kite:[1028,412],fluff:[535,452],basket:[1005,633],cow:[1230,621],vcat:[1456,621]},
    lounge:{fin:[535,584],lotta:[948,553],nils:[1110,599],musicbox:[1281,597],lcan:[375,608],lcat:[218,598],easel:[1453,581]},
    town:{fin:[486,626],lotta:[340,592],nils:[199,620],uncle:[585,487,.9],borg:[827,527,.78],pole1:[190,441],pole2:[392,452],pole3:[655,450],pole4:[905,440],pole6:[1321,457],roofkite:[1123,316],well:[972,513],pumpkin:[1049,636],petter:[1202,592],dough:[1318,626],hanne:[1454,583],lamper:[704,599,.91],stonecat:[589,613],tcat:[865,645]},
    forest:{d1:[724,527],d2:[894,498],d3:[825,624],owl:[1035,332],bigtree:[1045,489,.9]},
    gorge:{gbush:[54,494],gh1:[499,543],gm1:[643,639],gh2:[654,514],birds:[460,638]},
    hill:{sheep1:[625,467],sheep2:[486,468],inga:[1022,568],scarecrow:[1431,535]}
  };
  function place(e){
    const w=H.world;
    if(w.fighting)return;
    if(w.place==='court'){
      if(e.kind==='shadow7')return H.stage.tower7?[800,276]:[890,657];
      if(H.ph('arrive')&&e.id==='lotta')return [580,591];
      if(H.ph('arrive')&&e.id==='cst')return [850,624];
      if(H.ph('arrive')&&e.id==='bed1')return;
      if(H.ph('dusk'))return {lotta:[199,591],nils:[375,613],fin:[536,622],cst:[645,599]}[e.id]||charts.court[e.id];
    }
    if(w.place==='village'&&e.id==='fin'&&!H.ph('village'))return;
    return charts[w.place]?.[e.id];
  }
  const pos=e=>{
    // 中庭の戦闘では奥列も石畳に立つ。手番計算や移動先の論理座標は従来のまま。
    if(H.world.place==='court'&&H.world.fighting)return {x:e.x,y:615+(e.y-565)*.76};
    if(H.world.place==='court'&&H.ph('arrive')&&e.id==='nils'&&!H.world.fighting)
      return {x:e.x+85*H.clamp((1040-e.x)/190,0,1),y:e.y};
    const q=place(e),u=e._tw;
    if(!q)return e;
    if(u&&u.x0===e.d.x&&u.y0===e.d.y){
      const f=1-H.ease(H.clamp(u.a/u.d,0,1));
      return {x:e.x+(q[0]-u.x0)*f,y:e.y+(q[1]-u.y0)*f};
    }
    return e.x===e.d.x&&e.y===e.d.y?{x:q[0],y:q[1]}:e;
  };
  const type=e=>e.kind==='bigtree'?'tree':e.kind;
  const owns=e=>!!A.SCALE[type(e)]&&!H.castArt?.has(e);
  const scale=e=>place(e)?.[2]??(owns(e)?A.scaleOf(type(e),265):e.d.k||1);
  function info(e){
    const k=type(e),seed=e.seed||({broom:2,ladder:2}[k]||1);
    const r=A.resolve(k,e.s,{pale:!!e.lost?.length});
    const dark=H.stage.time==='night'||H.world.place==='ruin1'&&!H.F('ruinlit');
    const o={state:r.state,up:r.up,role:'target',mag:1.46**(e.size-e.size0),lod:2,dark,small:H.stage.view?.S<.7};
    if(k==='roofkite'&&e.y>405&&!r.up)o.form='land';
    return {k,seed,r,o};
  }
  function draw(c,e,t){
    const {k,seed,o}=info(e);
    A.paint(c,k,seed,o);
    A.live(c,k,seed,{...o,t});
  }
  // 物は状態別の面、人物と仮素材は指周辺だけを再描画する。影・光・命中の粒は含めない。
  const masks=new Map(),probe=P.canvas(43,43).getContext('2d',{willReadFrequently:true});
  let bytes=0,scene;
  function begin(){
    const key=H.world.place+':'+!!H.world.fighting;
    if(scene!==key){
      scene=key;masks.clear();bytes=0;A.reach.clear();A.bank.enter(key);
    }
    A.bank.tick();
  }
  function mask(e,glass){
    const {k,seed,o}=info(e),key=A.reach.key(k,seed,o)+'/'+glass;
    if(masks.has(key))return masks.get(key);
    const m=A.body(k,seed,o,{scale:2,glass});
    while(masks.size&&bytes+m.alpha.byteLength>6*1048576){
      const old=masks.keys().next().value;bytes-=masks.get(old).alpha.byteLength;masks.delete(old);
    }
    bytes+=m.alpha.byteLength;masks.set(key,m);return m;
  }
  function distance(m,x,y,r){
    const X=Math.floor((x-m.x)*m.scale),Y=Math.floor((y-m.y)*m.scale),n=Math.ceil(r*m.scale);
    if(X < -n||Y < -n||X>=m.w+n||Y>=m.h+n)return Infinity;
    if(X>=0&&X<m.w&&Y>=0&&Y<m.h&&m.alpha[Y*m.w+X])return 0;
    let best=Infinity;
    for(let j=Math.max(0,Y-n);j<=Math.min(m.h-1,Y+n);j++){
      for(let i=Math.max(0,X-n);i<=Math.min(m.w-1,X+n);i++)
        if(m.alpha[j*m.w+i])best=Math.min(best,(i-X)**2+(j-Y)**2);
    }
    return Math.sqrt(best)/m.scale;
  }
  function candidates(x,y,r,art){
    const G=H.stage,hit=[],glass=[],near=[],mark=[];
    for(const e of G.order||[]){
      if(e.gone||e.ghost||e.noPick||e.down||e.alpha===0)continue;
      const sign=H.ui.questSign?.(e)||H.ui.sign?.(e),b=G.box(e);
      if(sign&&Math.hypot(x-sign.x,y-sign.y)<sign.r+r)mark.unshift(e);
      if(e.kind==='shadow7'){
        if(G.tower7?Math.abs(x-800)<66&&y<283:y>=515&&y<=672&&Math.abs(x-800-(y-520)*.64)<55)hit.unshift(e);
        continue;
      }
      if(e.s.hid){
        if(e.kind==='bridge'){
          if(Math.min(Math.abs(x-720),Math.abs(x-1100))<72+r&&Math.abs(y-510)<28+r)hit.unshift(e);
          continue;
        }
        if(Math.abs(x-b.x)<Math.max(23,b.w*.52)+r&&Math.abs(y-pos(e).y)<28+r)hit.unshift(e);
        continue;
      }
      if(!e._inverse)continue;
      const pt=e._inverse.transformPoint({x,y}),k=Math.max(.04,e._k),R=r/k;
      let d=Infinity;
      if(owns(e)){
        const solid=!(e.kind==='bowl'&&!e.s.wet&&!e.s.ice);
        d=distance(mask(e,solid),pt.x,pt.y,R);
        if(!solid&&d&&distance(mask(e,true),pt.x,pt.y,0)===0){glass.unshift(e);continue;}
      }else if(H.world.place==='gorge'&&(e.kind==='bridge'||e.kind==='river')){
        if(H.lands.target(x,y)===e.id)glass.unshift(e);
      }else if(e.d.art==='none'){
        if(Math.abs(pt.x)<b.w/k*.5&&pt.y<=8&&pt.y>=-b.h/k)glass.unshift(e);
      }else{
        const [w,h]=G.dim(e);
        if(Math.abs(pt.x)>w+R+20||pt.y>R+h*.4||pt.y< -h*1.5-R)continue;
        const z=Math.min(2,20/Math.max(1,R));
        probe.setTransform(1,0,0,1,0,0);probe.clearRect(0,0,43,43);probe.save();
        probe.setTransform(z,0,0,z,21.5-pt.x*z,21.5-pt.y*z);
        art(probe,e,G.t,true);probe.restore();
        const p=probe.getImageData(0,0,43,43).data;
        for(let i=0;i<1849;i++)if(p[i*4+3]>58)d=Math.min(d,((i%43)-21)**2+((i/43|0)-21)**2);
        d=Math.sqrt(d)/z;
      }
      if(!d)hit.unshift(e);else if(d*k<=r)near.unshift({e,d:d*k});
    }
    return [...new Set([...mark,...hit,...glass,...near.sort((a,b)=>a.d-b.d).map(q=>q.e)])];
  }
  H.objects={begin,owns,draw,pos,scale,info,mask,candidates,dim:e=>A.size(type(e)),bytes:()=>bytes};
})(HV,ObjectArt);
