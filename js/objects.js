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
    greenhouse:{mogo:[687,557],sunflower:[540,632],fern:[983,588],tulip:[826,632],cactus:[1132,623],sack:[1493,518],can:[705,628],bigkabu:[1295,583,.8]},
    hall:{hooks:[800,273],portrait:[441,270,.82],odile:[800,564],morten:[1002,546],candle:[607,605],pupilA:[1221,604],pupilB:[1370,610],hegel:[1290,520],mogo:[1414,631]},
    court:{fountain:[797,519],trunk:[695,598],lion:[1270,546],cpd:[1125,622],bed1:[560,521,.98],bed2:[1038,496],pupilC:[635,559],odile:[968,571],axel:[1457,580],cst:[694,621]},
    ruin1:{lotta:[226,532],tor1:[273,319],tor2:[628,318],tor3:[972,318],tor4:[1327,319],door:[800,451],oldlamp:[564,621]},
    ruin2:{libra:[1094,595],nest:[1289,573],rp1:[667,475]},
    village:{fin:[357,608],yorn:[848,609],tilda:[637,605],kite:[1028,412],fluff:[535,452],basket:[1005,633],cow:[1230,621],vcat:[1456,621]},
    lounge:{fin:[535,584],lotta:[948,553],nils:[1110,599],musicbox:[1281,597],lcan:[375,608],lcat:[218,598],easel:[1453,581]},
    town:{fin:[486,626],lotta:[340,592],nils:[199,620],uncle:[585,487,.9],borg:[827,527,.78],pole1:[190,441],pole2:[392,452],pole3:[655,450],pole4:[905,440],pole6:[1321,457],roofkite:[1123,316],well:[972,513],pumpkin:[1049,636],petter:[1202,592],dough:[1318,626],hanne:[1454,583],lamper:[704,599,.91],stonecat:[589,613],tcat:[865,645]},
    forest:{d1:[724,527],d2:[894,498],d3:[825,624],mr2:[580,467],owl:[1017,360],bigtree:[1045,489,.9],hedge:[1220,540]},
    gorge:{gpillar:[439,452,1.3],gbush:[54,494],gh1:[499,543],gm1:[643,639],gh2:[654,514],birds:[460,638]},
    hill:{sheep1:[625,467],sheep2:[486,468],inga:[1022,568],scarecrow:[1431,535]}
  };
  const first=()=>!H.chapters||H.chapters.current.id===1;
  function place(e){
    const w=H.world;
    if(w.fighting)return;
    // 同じ中庭でも第一章の足元補正を持ち越さない。未指定なら元の座標。
    if(!first())return H.winter?.point?.(e) || H.places[w.place]?.points?.[e.id];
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
    if(first()&&H.world.place==='court'&&H.ph('arrive')&&e.id==='nils'&&!H.world.fighting)
      return {x:e.x+85*H.clamp((1040-e.x)/190,0,1),y:e.y};
    const q=place(e),u=e._tw;
    if(!q)return e;
    if(u&&u.x0===e.d.x&&u.y0===e.d.y){
      const f=1-H.ease(H.clamp(u.a/u.d,0,1));
      return {x:e.x+(q[0]-u.x0)*f,y:e.y+(q[1]-u.y0)*f};
    }
    return e.x===e.d.x&&e.y===e.d.y?{x:q[0],y:q[1]}:e;
  };
  const type=e=>e.kind==='lamp'?'pole':e.kind;
  const owns=e=>!!A.SCALE[type(e)]&&!H.castArt?.has(e);
  const scale=e=>place(e)?.[2]??(owns(e)?A.scaleOf(type(e),265):e.d.k||1);
  function info(e){
    const k=type(e);
    // 同じ形を別の場所でも使う柱は1番。松明・ヒカリダケは配置表の順に固定する。
    const seed=e.seed||((k==='torch'||k==='mushroom')?A.WHERE_ID[k].indexOf(e.id)+1:0)||({broom:2,ladder:2}[k]||1);
    // 焼け落ちた茎や、自ら身をよけた茎も通路を空ける。破損の判定・保存には触れない。
    const gap=k==='hedge'&&(e.s.burnt||e.s.born||e.s.soft)&&!e.s.stone;
    const r=A.resolve(k,gap?{...e.s,hurt:1}:e.s,{pale:!!e.lost?.length,open:!!e.open,grown:e.size-e.size0,size:e.size});
    const dark=H.stage.time==='night'||H.world.place==='ruin1'&&!H.F('ruinlit');
    const o={state:r.state,up:r.up,role:'target',mag:1.46**(e.size-e.size0),lod:2,dark,small:H.stage.view?.S<.7};
    if(e.d.noVane)o.noVane=true;
    if(k==='roofkite'&&e.y>405&&!r.up)o.form='land';
    return {k,seed,r,o};
  }
  function lights({k,seed,o},t){
    return A.lights(k,seed,{...o,t});
  }
  function draw(c,e,t,view=info(e)){
    const {k,seed,o}=view;
    if(A.vivid?.kinds.includes(k))return A.vivid.shift(c,e,view,t);
    A.paint(c,k,seed,o);
    if(H.S.ch===2 && !H.world.fighting && (k==='greatmirror'||k==='oldmirror'))H.winter?.mirror?.(c,e,t);
    A.live(c,k,seed,{...o,t});
  }
  // 飛行中、古木といばらの次の絵を1コマ1枚まで。結果を本編に適用するのは着弾時だけ。
  function warm(e,w,neg){
    // 再開直後は舞台の初回描画より早く魔法が届くことがある。先読みだけを見送る。
    if(!H.stage.matrix)return;
    if(H.world.fighting||e.gone||!['hedge','bigtree'].includes(e.kind)||w==='vel')return;
    const copy={...e,s:{...e.s},lost:e.lost.slice()};
    H.laws.apply(copy,{w,neg},{});
    const {k,seed,o}=info(copy),now=info(e).o;
    if(o.state===now.state&&o.up===now.up&&o.mag===now.mag)return;
    A.warm([[k,seed,o]],H.stage.matrix.a*H.stage.scaleOf(copy));
  }
  // 物は状態別の面、人物と固有の構造物は指周辺だけを再描画する。
  const masks=new Map(),probe=P.canvas(43,43).getContext('2d',{willReadFrequently:true});
  let bytes=0,scene,pending=[];
  function clear(){
    // 川面と橋の大判の絵は、谷の探索画面にいる間だけ保持する。
    if(scene==='gorge:false'&&A.vivid?.gorge){
      A.vivid.gorge.clear();
      A.vivid.gorge.reset();
    }
    scene=undefined;pending=[];masks.clear();bytes=0;A.reach.clear();
  }
  function begin(){
    const key=H.world.place+':'+!!H.world.fighting;
    if(scene!==key){
      clear();scene=key;A.bank.enter(key);
      // 移動中にだけ大物の輪郭を1コマ1個ずつ準備し、最初の押下で待たせない。
      pending=H.world.ents.filter(e=>!e.gone&&(e.kind==='bigtree'||e.kind==='hedge'));
    }else if(pending.length){
      if(!H.busy())pending.length=0;
      else{
        const e=pending.pop();
        if(!e.gone&&H.world.ents.includes(e))mask(e,true);
      }
    }
    A.bank.tick();
  }
  function mask(e,glass,v=info(e)){
    const {k,seed,o}=v;
    // 自然物の濡れ色は原画の内側。足元の水滴を拾わず、濡れる前の同じ輪郭を使う。
    const shape=['stone','rock','log','tree','bush'].includes(k)&&o.state.includes('wet')
      ? {...o,state:o.state.split('+').filter(s=>s!=='wet').join('+')||'normal'}:o;
    // 原画の線幅も魔法の倍率に応じて変わる。拡大前に押した面を使い回さない。
    const key=A.reach.key(k,seed,shape)+'/'+shape.mag+'/'+glass;
    if(masks.has(key))return masks.get(key);
    const m=A.body(k,seed,shape,{scale:2,glass});
    while(masks.size&&bytes+m.alpha.byteLength>6*1048576){
      const old=masks.keys().next().value;bytes-=masks.get(old).alpha.byteLength;masks.delete(old);
    }
    bytes+=m.alpha.byteLength;masks.set(key,m);return m;
  }
  // 先に素材が宣言する実寸で絞る。上空の凧は尾を含む選択用の範囲を使う。
  function bounds({k,seed,o}){
    const b=o.up&&A.kinds[k].reach;
    if(b)return b;
    const q=A.bounds(k,seed,o);
    return {x0:q.x,x1:q.x+q.w,y0:q.y,y1:q.y+q.h};
  }
  function inRange(v,x,y,r){
    const b=bounds(v);
    return x>=b.x0-r&&x<=b.x1+r&&y>=b.y0-r&&y<=b.y1+r;
  }
  // 選択時の逆変換を戻すと、左右反転・揺れ・押しつぶし後の実際の位置が得られる。
  function point(e,[x,y]){
    if(e._inverse)return e._inverse.inverse().transformPoint({x,y});
    const b=H.stage.box(e),k=H.stage.scaleOf(e);
    return {x:b.x+x*k*(e.flip?-1:1),y:b.y+y*k};
  }
  function anchors(e){
    const {k,seed,o}=info(e);
    return A.anchors(k,seed,o);
  }
  function impact(e){
    const b=H.stage.body(e);
    if(!owns(e))return b;
    if(e.s.hid)return {...b,cx:pos(e).x,cy:pos(e).y};
    const v=info(e),m=mask(e,true,v);
    if(!m.hit){
      // A.reach と同じ支点を使い、開いた門などで空中に外れたら選択面の最寄りへ。
      const a=A.reach.HIT[v.k], aim=Array.isArray(a)?a:a&&anchors(e)[a];
      const [x,y]=aim||[0,-A.size(v.k)[1]/2];
      m.hit=[x,y];
      if(distance(m,x,y,0)!==0){
        let d=Infinity;
        for(let i=0;i<m.alpha.length;i++)if(m.alpha[i]){
          const u=m.x+(i%m.w+.5)/m.scale,t=m.y+((i/m.w|0)+.5)/m.scale;
          const q=(u-x)**2+(t-y)**2;
          if(q<d){d=q;m.hit=[u,t];}
        }
      }
    }
    const p=point(e,m.hit);
    return {...b,cx:p.x,cy:p.y};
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
  function sample(pt,r,paint){
    const z=Math.min(2,20/Math.max(1,r));
    probe.setTransform(1,0,0,1,0,0);probe.clearRect(0,0,43,43);probe.save();
    probe.setTransform(z,0,0,z,21.5-pt.x*z,21.5-pt.y*z);
    paint(probe);probe.restore();
    const p=probe.getImageData(0,0,43,43).data;
    let d=Infinity;
    for(let i=0;i<1849;i++)if(p[i*4+3]>58)d=Math.min(d,((i%43)-21)**2+((i/43|0)-21)**2);
    return Math.sqrt(d)/z;
  }
  const solidFace=e=>!(e.kind==='bowl'&&!e.s.wet&&!e.s.ice);
  // 拡大すると、二値化された輪郭の端が奥の小物の上に張り出す。
  // 両方の実体に当たった場合だけ、すぐ隣で奥の面が見えているかを描画時の変換で調べる。
  function exposedEdge(front,back,x,y,art){
    if(!owns(front)||front.size<=front.size0||front.s.hid||back.s.hid||!back._inverse)return false;
    const G=H.stage,face=mask(front,solidFace(front)),pt=front._inverse.transformPoint({x,y});
    if(distance(face,pt.x,pt.y,0)!==0)return false; // 動く部品の判定はそのまま
    // 原画の1単位以内、かつ画面で最大2px。マウス・タッチの近傍補正とは分ける。
    const r=Math.min(1,2/(front._k*G.view.S*G.cam.z));
    for(const [dx,dy] of [[r,0],[-r,0],[0,r],[0,-r]]){
      const u=pt.x+dx,v=pt.y+dy;
      if(distance(face,u,v,0)===0)continue;
      const q=back._inverse.transformPoint(point(front,[u,v]));
      if(owns(back) ? !distance(mask(back,solidFace(back)),q.x,q.y,0)
                    : !sample(q,0,c=>art(c,back,G.t,true)))return true;
    }
    return false;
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
          // 中央の押しやすさを保ち、新しい橋頭の影の両端と欠けた柱も絵から拾う。
          const center=Math.min(Math.abs(x-720),Math.abs(x-1100))<72+r&&Math.abs(y-510)<28+r;
          const gorge=A.vivid?.gorge;
          if(center||(gorge&&sample({x,y},0,c=>gorge.shadows(c,G.t))===0))hit.unshift(e);
          continue;
        }
        const foot=pos(e),dx=x-foot.x,dy=y-foot.y;
        // 五層の壁は影が二重になる継ぎ目からも調べられる。
        if(e.kind==='wall5'&&H.S.ch===2&&Math.abs(dx)<=108+r&&dy<=38+r&&
            (dy>=-96-r||Math.hypot(dx,dy+96)<=106+r)){hit.unshift(e);continue;}
        if(Math.abs(dx)<Math.max(23,b.w*.52)&&Math.abs(dy)<Math.max(7,b.w*.11))hit.unshift(e);
        else if(owns(e)){
          // ghost() で斜めに投影した影も、輪郭に沿って押せる。
          const v=info(e),k=e._k||G.scaleOf(e),ty=-dy/.42,tx=dx+.75*ty;
          if(inRange(v,tx/k,ty/k,3)&&!distance(mask(e,true,v),tx/k,ty/k,0))hit.unshift(e);
          else if(Math.abs(dx)<Math.max(23,b.w*.52)+r&&Math.abs(dy)<28+r)near.unshift({e,d:Math.abs(dy)});
        }else if(Math.abs(dx)<Math.max(23,b.w*.52)+r&&Math.abs(dy)<28+r)hit.unshift(e);
        continue;
      }
      if(!e._inverse)continue;
      const pt=e._inverse.transformPoint({x,y}),k=Math.max(.04,e._k),R=r/k;
      let d=Infinity;
      if(owns(e)){
        const v=info(e);
        if(!inRange(v,pt.x,pt.y,R+3))continue;
        const solid=solidFace(e);
        d=distance(mask(e,solid,v),pt.x,pt.y,R);
        // 動く実体だけを入力位置の周囲で補う。火・光・湯気までは拾わない。
        if(d&&(v.k==='musicbox'||(v.o.up&&(v.k==='kite'||v.k==='roofkite'))))
          d=Math.min(d,sample(pt,R,c=>A.live(c,v.k,v.seed,{...v.o,t:G.t})));
        if(!solid&&d&&distance(mask(e,true,v),pt.x,pt.y,0)===0){glass.unshift(e);continue;}
      }else if(H.world.place==='gorge'&&(e.kind==='bridge'||e.kind==='river')){
        if(H.lands.target(x,y)===e.id)glass.unshift(e);
      }else if(e.d.art==='none'){
        if(Math.abs(pt.x)<b.w/k*.5&&pt.y<=8&&pt.y>=-b.h/k)glass.unshift(e);
      }else{
        const [w,h]=G.dim(e);
        if(Math.abs(pt.x)>w+R+20||pt.y>R+h*.4||pt.y< -h*1.5-R)continue;
        d=sample(pt,R,c=>art(c,e,G.t,true));
      }
      if(!d)hit.unshift(e);else if(d*k<=r)near.unshift({e,d:d*k});
    }
    if(hit.length>1&&exposedEdge(hit[0],hit[1],x,y,art)) [hit[0],hit[1]]=[hit[1],hit[0]];
    return [...new Set([...mark,...hit,...glass,...near.sort((a,b)=>a.d-b.d).map(q=>q.e)])];
  }
  H.objects={begin,clear(){clear();A.bank.clear();},owns,draw,lights,pos,scale,info,bounds,mask,candidates,warm,impact,point,anchors,dim:e=>A.size(type(e)),bytes:()=>bytes};
})(HV,ObjectArt);
