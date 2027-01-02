/* 音楽を持たない小さな音場。風は本編の環境音と同じ帯域通過ノイズ方式。 */
(() => {
  'use strict';
  Film.Sound=class {
    // 制作室では自前、本編では貸し出された効果音の出力だけを使う。null は無音。
    route(output){this.output=output;}
    enable(){
      if(this.output===null)return false;
      const Audio=window.AudioContext || window.webkitAudioContext;
      if(!Audio)return false;
      const a=this.ctx ||= this.output?.context || new Audio();
      if(a.state==='closed')return false;
      if(!document.hidden&&a.state!=='running')a.resume().catch(()=>{});
      if(!this.noise){
        const buf=this.noise=a.createBuffer(1,a.sampleRate*2,a.sampleRate);
        const d=buf.getChannelData(0);
        for(let i=0;i<d.length;i++)d[i]=HV.hash(i*1.1)*2-1;
      }
      return true;
    }
    nodes=new Map();
    cue(name,t){
      const a=this.ctx;
      if(!a||a.state==='closed')return;
      const now=a.currentTime;
      const layer=(node,out,delay,d,level,attack)=>{
        const g=a.createGain(),s=now+delay;
        g.gain.setValueAtTime(0,s);g.gain.linearRampToValueAtTime(level,s+attack);
        g.gain.exponentialRampToValueAtTime(.00001,s+d);
        out.connect(g).connect(this.output || a.destination);
        const release=()=>{
          this.nodes.delete(node);node.onended=null;
          if(node!==out)node.disconnect();
          out.disconnect();g.disconnect();
        };
        this.nodes.set(node,release);
        node.onended=release;
        node.start(s);node.stop(s+d+.01);
      };
      if(name==='breeze'||name==='cloth'){
        // 木立を渡る風。肩ひもの衣ずれだけ短く、少し上の帯域に寄せる。
        const cloth=name==='cloth',src=a.createBufferSource(),f=a.createBiquadFilter();
        src.buffer=this.noise;src.loop=true;src.connect(f);
        f.type='bandpass';f.Q.value=cloth?.68:.94;
        f.frequency.setValueAtTime(cloth?690:465,now);
        f.frequency.exponentialRampToValueAtTime(cloth?2080:1070,now+(cloth?.11:1.9));
        f.frequency.exponentialRampToValueAtTime(cloth?740:371,now+(cloth?.42:5));
        layer(src,f,0,cloth?.49:8,cloth?.086:.094,cloth?.092:2.2);
      }else if(name==='birds'){
        for(let i=0;i<3;i++){
          const n=a.createOscillator(),r=HV.hash(t*20+i),delay=i*.19+r*.063,s=now+delay;
          n.frequency.setValueAtTime(2240+540*r,s);
          n.frequency.exponentialRampToValueAtTime(3400+510*r,s+.039);
          n.frequency.exponentialRampToValueAtTime(1900+670*r,s+.13);
          layer(n,n,delay,.19,.017-i*.003,.031);
        }
      }else if(name==='harness'||name==='answer'){
        // 乾いた小さな鈴が二つ。帰り道へ向きを変えた時だけ、近くで長く響かせる。
        const close=name==='answer';
        for(const [delay,hz] of [[0,1314],[.136,1743]])for(const ratio of [1,1.49,2.15]){
          const n=a.createOscillator();
          n.frequency.value=hz*ratio;
          layer(n,n,delay,(close?1.88:.67)/ratio,(close?.045:.017)/(ratio*ratio),.012);
        }
      }else if(name==='foot'){
        // 一歩ごとに、靴底が雪を押す低い音から、足を抜く細かな雪の擦れへ。
        const weight=.85+HV.hash(t*17)*.3;
        for(const [delay,from,to,len,level,attack] of [[0,480,125,.32,.198,.036],[.044,2410,780,.39,.046,.09]]){
          const src=a.createBufferSource(),f=a.createBiquadFilter();
          src.buffer=this.noise;src.playbackRate.value=weight;src.connect(f);
          f.type='bandpass';f.Q.value=.82;
          f.frequency.setValueAtTime(from,now+delay);
          f.frequency.exponentialRampToValueAtTime(to,now+delay+len*.64);
          layer(src,f,delay,len,level*weight,attack);
        }
      }else if(name==='hoof'||name==='runner'){
        // 蹄の沈み込みと後ろに抜ける粉雪。橇の刃は高い成分だけを残す。
        const glide=name==='runner';
        for(const d of glide?[0]:[0,.095,.264,.39]){
          const n=a.createBufferSource(),f=a.createBiquadFilter();
          n.buffer=this.noise;n.loop=true;n.connect(f);
          f.type='bandpass';f.Q.value=glide?.5:1.4;
          f.frequency.setValueAtTime(glide?2060:532,now+d);
          f.frequency.exponentialRampToValueAtTime(glide?620:112,now+d+(glide?1.27:.13));
          layer(n,f,d,glide?2.42:.26,glide?.099:d===0?.32:.218,glide?.33:.012);
        }
      }else if(name==='bell'){
        // 遠い鐘一打。倍音をわずかに外し、高い成分から先に消す。
        for(const [hz,d,g] of [[202,5.6,.045],[406,4.6,.056],[483,3.9,.021],[609,3.2,.015],[818,2.4,.013],[1104,1.2,.01]]){
          const n=a.createOscillator();
          n.frequency.value=hz;
          layer(n,n,0,d,g,.034);
        }
      }else if(name==='wind'||name==='air'){
        const src=a.createBufferSource(),f=a.createBiquadFilter(),up=name==='air';
        src.buffer=this.noise;src.loop=true;src.connect(f);
        f.type='bandpass';f.Q.value=up?1.3:.8;
        f.frequency.setValueAtTime(up?450:325,now);
        f.frequency.exponentialRampToValueAtTime(up?2450:570,now+1.7);
        layer(src,f,0,up?3.1:7,up?.075:.107,up?.75:1.9);
      }else{
        const faint=name==='last';
        for(let j=0;j<(faint?2:7);j++){
          const node=a.createOscillator(),r=HV.hash(t*41+j);
          node.frequency.value=1290+2150*r;
          layer(node,node,j*.079+r*.066,faint?1.14:1.7,(faint?.014:.028)*(1-r*.56),.022);
        }
      }
    }
    stop(){
      // タブが隠れ、共有音源が停止中でも、終了イベントを待たずに切り離す。
      for(const [node,release] of this.nodes){node.stop();release();}
    }
    close(){
      this.stop();
      if(this.ctx&&this.output===undefined)this.ctx.close().catch(()=>{});
      this.ctx=this.noise=null;
    }
  };
})();
