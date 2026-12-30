/* 自前の描画時計。UI、保存先、次の台詞を知らない。 */
(() => {
  'use strict';
  Film.Player=class {
    constructor(canvas,film,{onFrame,onFinish,onError,...options}={}){
      this.art=new Film.Render(canvas,film);
      this.sound=new Film.Sound();
      this.film=film;
      this.options={auto:true,text:true,camera:true,people:true,background:true,light:true,calm:false,sound:false,speed:1,loop:false,...options};
      this.clock=0; this.onFrame=onFrame;this.onFinish=onFinish;this.onError=onError;
      this.playing=false; this.waiting=false;
      this.visibility=()=>{if(document.hidden&&this.playing)this.pause();};
      document.addEventListener('visibilitychange',this.visibility);
    }
    get time(){return this.clock;}
    get duration(){return this.film.duration;}
    get index(){
      const i=this.film.cuts.findIndex(q=>this.time<q.end);
      return i<0?this.film.cuts.length-1:i;
    }
    get cut(){return this.film.cuts[this.index];}
    show(){
      this.art.frame(this.index,this.clock,this.options,this.waiting);
      this.onFrame?.(this);
    }
    set(k,value){
      if(k==='speed')value=Math.max(.1,Math.min(4,Number(value)||1));
      if(k!=='sound'&&this.options[k]===value)return;
      if(k==='sound'){
        if(value&&!this.finished)value=this.sound.enable();
        if(!value)this.sound.close();
        else if(this.playing && this.time<this.duration-4)this.sound.cue('wind',this.time);
      }
      const picture=['people','background','light','camera','calm'].includes(k);
      if(picture)this.art.release();
      this.options[k]=value;
      if(this.waiting&&(this.options.auto||!this.options.text))return this.play();
      if(!this.playing&&(picture||k==='text')){
        this.show();
        if(this.finished)this.art.release();
      }
    }
    seek(t){
      this.sound.stop();
      this.art.cancelAhead();
      this.clock=Math.min(this.duration,Math.max(0,Number(t)||0));
      this.finished=false; this.waiting=false; this.last=performance.now();
      this.show();
    }
    goto(index){
      const c=this.film.cuts[index];
      if(c)this.seek(c.start);
    }
    play(){
      if(this.playing)return;
      if(this.finished||this.time>=this.duration)this.seek(this.options.loop?this.cut.start:0);
      if(this.options.sound)this.options.sound=this.sound.enable();
      this.art.running=true;
      this.playing=true;this.waiting=false;this.last=performance.now();
      this.request=requestAnimationFrame(this.tick);
      this.onFrame?.(this);
    }
    stop(){
      cancelAnimationFrame(this.request);
      this.art.running=false;this.art.cancelAhead();
      this.playing=false;this.waiting=false;this.sound.stop();
    }
    pause(){this.stop();this.onFrame?.(this);}
    finish(reason){
      if(this.finished)return;
      this.stop();
      this.finished=true;
      if(reason==='skip'){this.clock=this.duration;this.show();}
      this.art.release();this.sound.close();
      this.onFrame?.(this);this.onFinish?.(reason);
    }
    skip(){this.finish('skip');}
    destroy(){
      this.stop();this.sound.close();this.art.release();
      document.removeEventListener('visibilitychange',this.visibility);
      this.onFrame=this.onFinish=this.onError=null;
    }
    advance(){
      const stamp=performance.now();
      if(stamp-this.tap<280)return;
      this.tap=stamp;
      if(this.waiting||!this.playing)return this.play();
      const next=this.film.lines.find(l=>l.start>this.time+.05);
      if(this.options.loop && next?.cut!==this.index)this.goto(this.index);
      else if(next)this.seek(next.start+.29);
      else this.finish('skip');
    }
    tick=now=>{
      // 非同期の作画失敗も、呼び出し元が元の台本へ戻れるように伝える。
      try{this.frame(now);}
      catch(e){if(!this.onError)throw e;this.onError(e);}
    };
    frame(now){
      if(!this.playing)return;
      const {speed,auto,text,loop,sound}=this.options, {lines}=this.film;
      const cut=this.cut, begin=this.time;
      let end=Math.min(this.duration,begin+Math.max(0,now-this.last)*.001*speed);
      this.last=now;this.art.stamp=now;
      if(!auto&&text){
        const line=lines.find(l=>begin<l.end-.4&&end>=l.end-.4);
        if(line){end=line.end-.4;this.stop();this.waiting=true;}
      }
      if(loop&&end>=cut.end-cut.fade-.02){
        this.seek(cut.start);
      }else{
        if(sound&&this.playing)for(const [t,name] of cut.sound||[]){
          if(begin<=cut.start+t&&end>cut.start+t)this.sound.cue(name,cut.start+t);
        }
        this.clock=end;
        this.show();
        if(end>=this.duration)return this.finish('end');
      }
      if(this.playing)this.request=requestAnimationFrame(this.tick);
    }
  };
})();
