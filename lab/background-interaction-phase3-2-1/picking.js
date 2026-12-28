/* 候補の領域は描画時の足元が基準。判定に背景の画素や色を使わない。 */
window.Selection321=((A,P)=>{
  'use strict';
  const limit=3*1024*1024,cache=new Map();
  let bytes=0,builds=0,hits=0,patches=0;
  const clip=P.canvas(49,49),brush=clip.getContext('2d',{willReadFrequently:true});
  const stats=()=>({bytes,limit,count:cache.size,hits,builds,patches,scratch:clip.width*clip.height*4});
  function clear(){
    bytes=builds=hits=patches=0;cache.clear();
  }
  // 形の変わる状態だけをキーにする。足元・浮上量・ズームは参照時に逆変換。
  function mask(it){
    const {kind,seed,options:o}=it,T=A.kinds[kind];
    const key=[kind,seed,o.state,o.form,o.up,o.lod,o.mag].join('/');
    if(cache.has(key)){
      const v=cache.get(key);cache.delete(key);cache.set(key,v);hits++;return v;
    }
    // 大きく開いた葉の間では、一画素の端の丸めも背後の絵の選択を変える。
    const scale=kind==='pot'&&o.mag>1?4:2;
    const g=T.shape(seed,o),b=T.box(g,o),x=b.x0-3,y=b.y0-3;
    const w=Math.ceil((b.x1-x+3)*scale),h=Math.ceil((b.y1-y+3)*scale);
    const cv=P.canvas(w,h),c=cv.getContext('2d',{willReadFrequently:true});
    c.setTransform(scale,0,0,scale,-x*scale,-y*scale);
    c.save();T.draw(c,g,{...o,shadow:false,cache:false});c.restore();
    // Opus の硝子内部の輪郭。薄い膜の中央も対象にする。氷結後は素材自身の輪郭。
    const glass=T.clear?.(g,o);
    if(glass?.length){
      c.beginPath();for(const [u,v] of glass)c.lineTo(u,v);
      c.closePath();c.fillStyle='#fff';c.fill();
    }
    const rgba=c.getImageData(0,0,w,h).data,alpha=new Uint8Array(w*h);
    for(let i=0;i<alpha.length;i++)alpha[i]=rgba[4*i+3];
    cv.width=cv.height=0;
    const v={x,y,w,h,alpha,scale};
    while(bytes+w*h>limit&&cache.size){
      const [first,data]=cache.entries().next().value;
      bytes-=data.alpha.byteLength;cache.delete(first);
    }
    if(alpha.byteLength<=limit){cache.set(key,v);bytes+=alpha.byteLength;}
    builds++;return v;
  }
  function distance(buf,w,h,u,v,z,r,stride,offset){
    const X=Math.floor(u),Y=Math.floor(v);
    if(X>=0&&Y>=0&&X<w&&Y<h&&buf[(Y*w+X)*stride+offset]>=62)return 0;
    if(!r)return Infinity;
    let best=(r*z)**2;
    const a=Math.max(0,Math.floor(u-r*z)),b=Math.min(w-1,Math.floor(u+r*z));
    let found=false;
    for(let j=Math.max(0,Math.floor(v-r*z));j<=Math.min(h-1,v+r*z);j++){
      const dy=(j+.5-v)**2;
      if(dy>best)continue;
      for(let i=a;i<=b;i++){
        const d=dy+(i+.5-u)**2;
        if(d<=best&&buf[(j*w+i)*stride+offset]>=72){best=d;found=true;}
      }
    }
    return found?Math.sqrt(best)/z:Infinity;
  }
  // 人物、覚醒中の標本などは表示済みの動作を押した瞬間だけ小窓へ再描画。
  function dynamic(q,x,y,r){
    const z=Math.min(2,23/Math.max(1,r));
    brush.clearRect(0,0,49,49);brush.save();
    try{
      brush.setTransform(z,0,0,z,24.5-z*x,24.5-z*y);
      brush.lineCap=brush.lineJoin='round';
      q.redraw(brush);
    }finally{brush.restore();}
    patches++;
    return distance(brush.getImageData(0,0,49,49).data,49,49,24.5,24.5,z,r,4,3);
  }
  function gap(q,x,y,r){
    const it=q.item,dx=x-q.x,dy=y-q.y;
    // 早期除外だけに使う。腕、杖、翼などの張り出しを残す。
    const width=it.actor?q.h*.94:q.w*.95;
    if(Math.abs(dx)>width+r||dy>q.h*.25+r||dy< -q.h*1.5-r)return Infinity;
    if(!it.options||/(?:life|spin)/.test(it.options.state))return dynamic(q,x,y,r);
    const a=mask(it),scale=a.scale;
    return distance(a.alpha,a.w,a.h,(dx/it.k-a.x)*scale,(dy/it.k-a.y)*scale,scale/it.k,r,1,0);
  }
  // 接触した絵を前から順に。透明部にあった別の絵への直撃は近接補助より必ず優先。
  function candidates(rows,x,y,screen=1,touch=false,firstOnly=false){
    const radius=Math.min(56,(touch?14:6)/Math.max(.01,screen)),list=[];
    for(let i=rows.length-1;i>=0;i--){
      const q=rows[i],d=gap(q,x,y,radius);
      // 手前の絵への直撃が確定したら、短押しでは背後の素材に触れない。
      if(firstOnly&&d===0)return [{id:q.id,name:q.name,d}];
      if(d<=radius)list.push({id:q.id,name:q.name,d});
    }
    return list.sort((a,b)=>a.d-b.d);
  }
  // 操作が集中する机上だけ先に用意。残りの対象は初めて押した時に作る。
  function prepare(it){
    if(['pot','teacup','bowl'].includes(it.kind))mask(it);
  }
  return {candidates,gap,stats,prepare,clear};
})(ObjectArt,HV.pen);
