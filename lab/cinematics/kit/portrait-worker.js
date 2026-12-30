/* 人物の透過原画だけを先に描く。時刻と合成は常に主画面が決める。 */
'use strict';
self.window=self;
importScripts('brush.js','../../../js/pen.js','../../character-art-phase2/motion.js',
  '../../character-art-phase2/uniform.js','../art/characters/trio.js?v=48b3');

// 一部のブラウザでは OffscreenCanvas.clip() の縁だけが二値になる。
// その場合は同じ輪郭を fill して、滑らかなアルファマスクとして使う。
function hardClip(){
  const c=new OffscreenCanvas(4,4).getContext('2d');
  c.beginPath();c.moveTo(0,0);c.lineTo(4,4);c.lineTo(4,0);c.closePath();
  c.clip();c.fillRect(0,0,4,4);
  return !c.getImageData(0,0,4,4).data.some((a,i)=>i%4===3&&a>0&&a<255);
}
const mask=hardClip(),paths=new WeakMap();
if(mask){
  const path=HV.pen.path;
  HV.pen.path=d=>{
    const shape=path(d);paths.set(shape,d);return shape;
  };
}
// この原画で使う絶対座標の曲線は制御点の包囲矩形に収まる。他の命令は面全体を使う。
function bounds(c,shape,m){
  const d=paths.get(shape)?.replace(/M(\d+) (\d+) H(\d+) V(\d+)/g,"M$1 $2 L$3 $2 L$3 $4"),{width:w,height:h}=c.canvas;
  if(!d||/[^MLQCZ0-9.e+\s-]/.test(d))return [0,0,w,h];
  const a=d.match(/[-+]?(?:\d*\.)?\d+(?:e[-+]?\d+)?/g)?.map(Number);
  if(!a||a.length%2)return [0,0,w,h];
  let l=w,t=h,r=0,b=0;
  for(let i=0;i<a.length;i+=2){
    const x=m.a*a[i]+m.c*a[i+1]+m.e,y=m.b*a[i]+m.d*a[i+1]+m.f;
    l=Math.min(l,x);t=Math.min(t,y);r=Math.max(r,x);b=Math.max(b,y);
  }
  l=Math.max(0,Math.floor(l)-1);t=Math.max(0,Math.floor(t)-1);
  return [l,t,Math.min(w,Math.ceil(r)+1)-l,Math.min(h,Math.ceil(b)+1)-t];
}
function soften(c){
  const save=c.save.bind(c),restore=c.restore.bind(c),clip=c.clip.bind(c);
  const stack=[],pool=[];
  scratch=()=>pool.reduce((sum,s)=>sum+s.width*s.height*4,0);
  let depth=0;
  c.save=()=>{depth++;save();};
  c.clip=shape=>{
    const m=c.getTransform(),[x,y,w,h]=bounds(c,shape,m);
    if(w<=0||h<=0)return clip(shape);
    const index=stack.length;
    const copy=pool[index]||=new OffscreenCanvas(w,h);
    if(copy.width<w)copy.width=w;
    if(copy.height<h)copy.height=h;
    const g=copy.getContext('2d');
    g.clearRect(0,0,w,h);g.drawImage(c.canvas,x,y,w,h,0,0,w,h);
    stack.push({depth,m,copy,shape,x,y,w,h});
    c.resetTransform();
    const box=new Path2D();box.rect(x,y,w,h);clip(box);
    c.clearRect(x,y,w,h);c.setTransform(m);
  };
  c.restore=()=>{
    while(stack.length&&stack[stack.length-1].depth===depth){
      const {m,copy,shape,x,y,w,h}=stack.pop();
      c.globalAlpha=1;c.setTransform(m);
      c.globalCompositeOperation='destination-in';c.fillStyle='#000';c.fill(shape);
      c.resetTransform();c.globalCompositeOperation='destination-over';
      c.drawImage(copy,0,0,w,h,x,y,w,h);
    }
    depth--;restore();
  };
}
let scratch=()=>0;
const layers=new Map();
function cache(key,paint,w,h=900){
  if(!layers.has(key)){
    const surface=new OffscreenCanvas(w,h);
    if(mask&&key==='portraits')soften(surface.getContext('2d',{willReadFrequently:true}));
    paint(surface.getContext('2d',{willReadFrequently:true}));
    layers.set(key,surface);
  }
  return layers.get(key);
}
self.onmessage=({data:{origin,pose,index,count,end}})=>{
  if(pose==='farewell')importScripts('../art/characters/sendoff.js?v=48b3');
  if(pose==='trio')importScripts('../../character-art-phase2/lotta.js','../../character-art-phase2/nils.js');
  const draw=pose==='farewell'?CineArt.farewell:v=>CineArt.portrait(v,pose==='close');
  // 演技と同じ毎秒30コマ。各担当は自分の番号だけを、表示の約0.1〜0.2秒前から用意する。
  const now=()=>(performance.timeOrigin+performance.now()-origin)*.03;
  const ahead=pose==='trio'?6.4:pose==='close'?4:3.2;
  let n=Math.ceil((now()+ahead-index)/count)*count+index, pending=0;
  function paint(){
    const tick=now();
    if(n<tick+ahead-count)n+=count*Math.ceil((tick+ahead-count-n)/count);
    if(n>end)return;
    if(n>tick+ahead){
      setTimeout(paint,(n-tick-ahead)/.03);
      return;
    }
    const layer=draw({t:n/30,still:false,light:true,cache});
    const image=layer.transferToImageBitmap();
    self.postMessage({n,image,scratch:scratch()},[image]);
    n+=count;
    if(++pending<2)setTimeout(paint,0);
  }
  // 主画面が一時停止しても転送待ちの列を伸ばさない。
  self.onmessage=()=>{if(pending--===2)paint();};
  paint();
};
