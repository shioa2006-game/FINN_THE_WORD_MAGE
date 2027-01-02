/* 本編と制作室で共有する手元の原画。見本のピクセルは使わず、1024×512の座標から描く。 */
(() => {
  'use strict';
  const painters = new Map();
  const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
  const mix = (a, b, t) => a + (b - a) * t;
  const ease = v => { const t = clamp(v); return t * t * (3 - 2 * t); };
  const ramp = (t, a, b) => ease((t - a) / (b - a));

  function stops(brush, colors) {
    colors.forEach((color, i) => {
      if (Array.isArray(color)) brush.addColorStop(...color);
      else brush.addColorStop(i / Math.max(1, colors.length - 1), color);
    });
    return brush;
  }
  const linear = (g, x, y, X, Y, ...cs) => stops(g.createLinearGradient(x,y,X,Y),cs);
  const radial = (g, x, y, r, ...cs) => stops(g.createRadialGradient(x,y,0,x,y,r),cs);
  const shape = d => typeof d === 'string' ? new Path2D(d) : d;
  function path(g, d, fill, stroke, width = 1) {
    const p = shape(d);
    if (fill) { g.fillStyle = fill; g.fill(p); }
    if (stroke && width > 0) { g.strokeStyle = stroke; g.lineWidth = width; g.stroke(p); }
    return p;
  }
  function line(g, points, color, width = 1) {
    const p = new Path2D();
    for (const [x,y] of points) p.lineTo(x,y);
    return path(g,p,null,color,width);
  }
  function ellipse(g,x,y,rx,ry,fill,stroke,width=1,angle=0) {
    const p = new Path2D();
    p.ellipse(x,y,rx,ry,angle,0,2*Math.PI);
    return path(g,p,fill,stroke,width);
  }
  function rect(g,x,y,w,h,r,fill,stroke,width=1) {
    const p = new Path2D();
    p.roundRect(x,y,w,h,r);
    return path(g,p,fill,stroke,width);
  }
  function at(g,x,y,scale,angle,fn) {
    g.save();
    g.translate(x,y);
    if (angle) g.rotate(angle);
    if (Array.isArray(scale)) g.scale(...scale);
    else if (scale !== 1) g.scale(scale,scale);
    fn(g);
    g.restore();
  }
  function clip(g,d,fn) {
    g.save();
    g.clip(shape(d));
    fn(g);
    g.restore();
  }
  // 固定した細かな紙目。コマごとに乱数を取り直すちらつきを防ぐ。
  let grain;
  function texture(g) {
    if (!grain) {
      grain = document.createElement('canvas');
      grain.width = grain.height = 192;
      const c = grain.getContext('2d'), pix = c.createImageData(192,192);
      let state = 1319;
      for (let i=0; i<pix.data.length; i+=4) {
        state = (Math.imul(state,1664525) + 1013904223) >>> 0;
        pix.data[i] = pix.data[i+1] = pix.data[i+2] = state >>> 31 ? 255 : 0;
        pix.data[i+3] = (state >>> 28 & 7) * .6;
      }
      c.putImageData(pix,0,0);
    }
    g.fillStyle = g.createPattern(grain,'repeat');
    g.fillRect(0,0,1024,512);
  }
  // 背景と紙目だけを同一寸法で再利用する。動く手や道具は毎回曲線から描く。
  const sheets = new WeakMap();
  function paper(g,id) {
    const {width:w,height:h}=g.canvas, blue=id==='090', winter=['061','063','067'].includes(id);
    let pair=sheets.get(g);
    if (pair && pair.w===w && pair.h===h && pair.blue===blue && pair.winter===winter) return pair;
    function surface() {
      const c=document.createElement('canvas');
      c.width=w; c.height=h;
      const ctx=c.getContext('2d');
      ctx.scale(w/1024,h/512);
      return ctx;
    }
    const bg=surface();
    if(winter){
      bg.fillStyle=radial(bg,505,218,640,'#45547d','#233558','#101933','#080d21');
      bg.fillRect(0,0,1024,512);
      pair={w,h,blue,winter,bg:bg.canvas};
      sheets.set(g,pair);
      return pair;
    }
    const flecks=surface();
    bg.fillStyle=radial(bg,495,271,594,...(blue
      ? ['#334d86','#172855','#0e1838','#080c21']
      : ['#344568','#1e2c4e','#0e1732','#060a1e']));
    bg.fillRect(0,0,1024,512);
    texture(flecks);
    pair={w,h,blue,winter,bg:bg.canvas,flecks:flecks.canvas};
    sheets.set(g,pair);
    return pair;
  }
  // 動作を止める作品は終わりの姿勢を一度だけ描く。終端へ直接移動しても同じ絵を使う。
  function holdAfter(fn,stop) {
    const stills=new WeakMap();
    return (g,t)=>{
      if(t<stop)return fn(g,t);
      const still=stills.get(g), {width,height}=g.canvas;
      if(still && still.width===width && still.height===height){
        g.drawImage(still,0,0,1024,512);
        return;
      }
      fn(g,stop);
      const image=document.createElement('canvas');
      image.width=width;
      image.height=height;
      image.getContext('2d').drawImage(g.canvas,0,0);
      stills.set(g,image);
    };
  }
  function register(id,fn,stop) {
    if (painters.has(id)) throw Error('作画の二重登録 '+id);
    painters.set(id,stop===undefined?fn:holdAfter(fn,stop));
  }
  function draw(g,id,t) {
    const paint = painters.get(id);
    if (!paint) throw Error('未登録の作画 '+id);
    const {bg,flecks,w,h}=paper(g,id);
    g.save();
    g.resetTransform();
    g.drawImage(bg,0,0);
    g.save();
    g.scale(w/1024,h/512);
    g.lineJoin = g.lineCap = 'round';
    paint(g,clamp(t));
    g.restore();
    if(flecks)g.drawImage(flecks,0,0);
    g.restore();
  }
  window.HandStudy = {path,line,ellipse,rect,at,clip,linear,radial,mix,clamp,ease,ramp,register,draw,has:id=>painters.has(id)};
})();
