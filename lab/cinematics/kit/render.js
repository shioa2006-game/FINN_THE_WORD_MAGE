/* カットは絶対時刻で描く。次の構図は重なる直前に1枚だけ準備する。 */
(() => {
  'use strict';
  const W=1600,H=900;
  const unit=x=>Math.min(1,Math.max(0,x)), ease=x=>x*x*(3-2*x);
  const paper=(width=W,height=H)=>Object.assign(document.createElement('canvas'),{width,height});
  const discard=c=>{c.width=c.height=0;};
  const shade=(c,y,start,end)=>{
    const g=c.createLinearGradient(0,y,0,H);
    g.addColorStop(0,'#05081c00'); g.addColorStop(.56,start); g.addColorStop(1,end);
    c.fillStyle=g;c.fillRect(0,y,W,H-y);
  };
  // 字幕はカメラの影響を受けない。送り待ちでも読める濃さを保つ。
  function caption(c,line,a,waiting) {
    const rows=line.text.split('\n');
    const y=rows.length>1?768:813;
    c.save();c.globalAlpha=a;
    shade(c,y-(line.who?182:155),'#04091eb8','#04081bef');
    c.textAlign='center';c.textBaseline='middle';
    c.shadowColor='#040922';c.shadowBlur=8;c.shadowOffsetY=3;
    if(line.who){
      const cy=y-53;
      c.font='bold 30px "Yu Mincho","Hiragino Mincho ProN",serif';
      c.fillStyle='#ffda92';c.fillText(line.who,800,cy);
      const mark=Math.max(76,Math.ceil(c.measureText(line.who).width/2)+20);
      for(const d of [-1,1]){
        c.save();c.translate(800,cy);c.scale(d,1);
        c.fillRect(mark+12,0,75,1.5);c.translate(mark,0);c.rotate(Math.PI/4);c.fillRect(-4,-4,8,8);c.restore();
      }
    }
    c.fillStyle='#fffbed';
    c.font='600 42px "Yu Mincho","Hiragino Mincho ProN","Noto Serif CJK JP",serif';
    rows.forEach((text,i)=>{
      const yy=y+i*61;
      c.lineWidth=3;c.strokeStyle='#0c112678';c.strokeText(text,800,yy,1430);c.fillText(text,800,yy,1430);
    });
    if(waiting){
      c.translate(1514,832); c.rotate(Math.PI/4);c.fillStyle='#fad498';c.fillRect(-8,-8,16,16);
    }
    c.restore();
  }
  // 重い人物だけ、作者が指定したコマを先に用意する。遅れたら同じ時刻を同期描画。
  class Portraits {
    constructor(i,pose,duration,origin){
      this.i=i;this.pose=pose;this.end=Math.round(duration*30);this.now=0;
      this.frames=new Map();this.workers=[];
      this.used=0;this.asked=0;
      const count=pose==='trio'?3:2;
      try{
        for(let index=0;index<count;index++){
          const worker=new Worker(Film.url('kit/portrait-worker.js?v=48b3'));
          this.workers.push(worker);
          worker.onerror=()=>this.release();
          worker.onmessage=({data:{n,image,scratch}})=>{
            worker.scratch=scratch;
            if(!this.workers.length){image.close();return;}
            worker.postMessage(null);
            if(n<this.now){image.close();return;}
            this.frames.set(n,image);
            // 上限は受け取り済み4枚。遅れた画面のために先の絵を溜め込まない。
            if(this.frames.size>4)this.remove(Math.min(...this.frames.keys()));
          };
          worker.postMessage({origin,index,count,end:this.end,pose});
        }
      }catch{this.release();}
    }
    get bytes(){
      const day=this.pose==='farewell',width=day?1536:this.pose==='close'?1200:1600;
      return (this.frames.size+this.workers.length*(day?2:1))*width*900*4+
        this.workers.reduce((sum,w)=>sum+(w.scratch||0),0);
    }
    remove(n){
      this.frames.get(n).close();this.frames.delete(n);
    }
    get(n){
      this.now=n;
      for(const j of this.frames.keys())if(j<n)this.remove(j);
      const image=this.frames.get(n);
      if(image)this.used++;
      // 低速な機器で先読みと同期描画の二重負荷が続く場合は、このカットでは打ち切る。
      if(++this.asked===90){
        if(this.used<36){this.release();return;}
        this.asked=this.used=0;
      }
      return image;
    }
    release(){
      for(const w of this.workers)w.terminate();
      this.workers.length=0;
      for(const image of this.frames.values())image?.close();
      this.frames.clear();
    }
  }
  class Render {
    constructor(canvas,film){
      this.canvas=canvas; canvas.width=W;canvas.height=H;
      this.ctx=canvas.getContext('2d',{alpha:false});
      this.film=film; this.layers=new Map();
    }
    // 実寸の異なる文字表・準備中の面も含めた RGBA の概算。
    get bytes(){
      const size=c=>c?c.width*c.height*4:0;
      let total=size(this.canvas)+size(this.next)+size(this.job?.surface);
      for(const layer of this.layers.values())total+=size(layer);
      return total+(this.ahead?.bytes||0);
    }
    cancelAhead(){
      this.ahead?.release();this.ahead=null;this.slow=0;
    }
    release(keep=[]) {
      if(!keep.length||this.ahead&&keep[0]!==String(this.ahead.i))this.cancelAhead();
      for (const [key,can] of this.layers) if(!keep.length||(!key.startsWith('*')&&!keep.includes(key.split('/')[0]))){
        discard(can); this.layers.delete(key);
      }
      if(this.job&&!keep.includes(String(this.job.i))){
        this.job.steps.return();discard(this.job.surface);this.job=null;
      }
      if(this.next&&(keep.length<2||String(this.ready)!==keep[1])){
        discard(this.next);this.next=null;this.ready=null;
      }
    }
    // 重い背景は前のカットの終盤から順に描く。飛び先の変更で描きかけを破棄する。
    bake(i,finish){
      const plan=this.film.cuts[i]?.bake;
      if(!plan)return;
      const id=i+'/'+plan.key;
      if(this.layers.has(id))return;
      if(!this.job){
        const surface=paper();
        this.job={i,surface,steps:plan.build(surface.getContext('2d'))};
      }
      do{
        if(this.job.steps.next().done){
          this.layers.set(id,this.job.surface);
          this.job=null;break;
        }
      }while(finish);
    }
    paint(c,i,t,opt){
      const cut=this.film.cuts[i],p=unit(t/cut.d);
      const cache=(key,paint,width=W,height=H)=>{
        const id=key.startsWith('*')?key:i+'/'+key;
        if(!this.layers.has(id)){
          const buffer=paper(width,height); paint(buffer.getContext('2d'));this.layers.set(id,buffer);
        }
        return this.layers.get(id);
      };
      const drop=key=>{
        const id=i+'/'+key;
        if(this.layers.has(id)){discard(this.layers.get(id));this.layers.delete(id);}
      };
      const v={p,t,cache,drop,d:cut.d,still:opt.calm,light:opt.light,
        ahead:this.ahead?.i===i?this.ahead:null};
      const k=opt.camera&&!opt.calm?ease(p):0;
      const [a,b]=cut.camera;
      const [z,x,y]=a.map((val,n)=>val+(b[n]-val)*k);
      c.save();c.fillStyle='#0b1331';c.fillRect(0,0,W,H);
      c.translate(x,y);c.scale(z,z);c.translate(-x,-y);
      for(const [show,art] of [[opt.background,cut.background],[opt.light,cut.behind],[opt.people,cut.people],[opt.light,cut.light]]){
        if(!show||!art)continue;
        c.save();art(c,v);c.restore();
      }
      c.restore();
    }
    frame(i,time,opt,waiting=false){
      const {cuts,lines}=this.film,cut=cuts[i], t=time-cut.start, left=cut.end-time,c=this.ctx;
      const prepare=cut.fade>0 && left<=cut.fade+2.8;
      this.release(prepare?[String(i),String(i+1)]:[String(i)]);
      if(this.job?.i===i)this.bake(i,true);
      // 通常速度で同じカットの作画が繰り返し20msを超えたときのみ並列化を試す。
      const artistic=cut.portraits&&opt.light&&opt.people&&!opt.calm&&opt.speed===1&&this.running;
      if(this.measured!==i){this.slow=0;this.measured=i;}
      if(!artistic&&this.ahead)this.cancelAhead();
      const start=artistic?performance.now():0;
      this.paint(c,i,t,opt);
      if(artistic&&!this.ahead&&left>2&&performance.now()-start>20&&++this.slow>=4&&
          /^https?:$/.test(location.protocol)&&navigator.hardwareConcurrency>=4&&(!navigator.deviceMemory||navigator.deviceMemory>=4)&&
          Number.isFinite(performance.timeOrigin+this.stamp)&&
          typeof Worker==='function'&&typeof self.OffscreenCanvas?.prototype.transferToImageBitmap==='function'){
        this.ahead=new Portraits(i,cut.portraits,cut.d,performance.timeOrigin+this.stamp-t*1000);
      }
      if(prepare&&opt.background)this.bake(i+1,left<=cut.fade+1.4);
      if(prepare && left<=cut.fade+1.4 && this.ready!==i+1){
        this.next=paper();
        this.paint(this.next.getContext('2d'),i+1,0,opt);
        this.ready=i+1;
      }
      if(prepare && left<cut.fade){
        c.save(); c.globalAlpha=ease(unit(1-left/cut.fade)); c.drawImage(this.next,0,0);c.restore();
      }
      if(opt.text){
        const line=lines.find(l=>time>=l.start&&time<l.end);
        if(line)caption(c,line,ease(unit(Math.min((time-line.start)/.28,(line.end-time)/.33))),waiting);
      }
      // 章題から白地へ戻す演目だけ、終端を本編の幕と同じ色で完全に覆う。
      const opacity=(i===0 ? .22*unit(1-t/.95) : 0) + (i===cuts.length-1 ? (cut.endColor?1:.88)*ease(unit(1-left/.9)) : 0);
      if(opacity){c.save();c.globalAlpha=opacity;c.fillStyle=cut.endColor||'#060919';c.fillRect(0,0,W,H);c.restore();}
    }
  }
  Film.Render=Render;
})();
