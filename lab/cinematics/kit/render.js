/* カットは絶対時刻で描く。次の構図は重なる直前に1枚だけ準備する。 */
(() => {
  'use strict';
  const W=1600,H=900;
  const unit=x=>Math.min(1,Math.max(0,x)), ease=x=>x*x*(3-2*x);
  const paper=()=>Object.assign(document.createElement('canvas'),{width:W,height:H});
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
      for(const d of [-1,1]){
        c.save();c.translate(800,cy);c.scale(d,1);
        c.fillRect(88,0,75,1.5);c.translate(76,0);c.rotate(Math.PI/4);c.fillRect(-4,-4,8,8);c.restore();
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
  class Render {
    constructor(canvas,film){
      this.canvas=canvas; canvas.width=W;canvas.height=H;
      this.ctx=canvas.getContext('2d',{alpha:false});
      this.film=film; this.layers=new Map();
    }
    get bytes(){return (1+this.layers.size+(this.next?1:0)+(this.job?1:0))*W*H*4;}
    release(keep=[]) {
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
      const cache=(key,paint)=>{
        const id=key.startsWith('*')?key:i+'/'+key;
        if(!this.layers.has(id)){
          const buffer=paper(); paint(buffer.getContext('2d'));this.layers.set(id,buffer);
        }
        return this.layers.get(id);
      };
      const v={p,t,cache,d:cut.d,still:opt.calm,light:opt.light};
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
      this.paint(c,i,t,opt);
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
      const opacity=(i===0 ? .22*unit(1-t/.95) : 0) + (i===cuts.length-1 ? .88*ease(unit(1-left/.9)) : 0);
      if(opacity){c.save();c.globalAlpha=opacity;c.fillStyle='#060919';c.fillRect(0,0,W,H);c.restore();}
    }
  }
  Film.Render=Render;
})();
