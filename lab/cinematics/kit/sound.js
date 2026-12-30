/* 音楽を持たない小さな音場。風は本編の環境音と同じ帯域通過ノイズ方式。 */
(() => {
  'use strict';
  Film.Sound=class {
    enable(){
      const Audio=window.AudioContext || window.webkitAudioContext;
      if(!Audio)return false;
      const a=this.ctx ||= new Audio();
      a.resume().catch(()=>{});
      if(!this.noise){
        const buf=this.noise=a.createBuffer(1,a.sampleRate*2,a.sampleRate);
        const d=buf.getChannelData(0);
        for(let i=0;i<d.length;i++)d[i]=HV.hash(i*1.1)*2-1;
      }
      return true;
    }
    nodes=new Set();
    cue(name,t){
      const a=this.ctx;
      if(!a||a.state==='closed')return;
      const now=a.currentTime;
      const layer=(node,out,delay,d,level,attack)=>{
        const g=a.createGain(),s=now+delay;
        g.gain.setValueAtTime(0,s);g.gain.linearRampToValueAtTime(level,s+attack);
        g.gain.exponentialRampToValueAtTime(.00001,s+d);
        out.connect(g).connect(a.destination);
        this.nodes.add(node);
        node.onended=()=>{this.nodes.delete(node);out.disconnect();g.disconnect();};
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
      for(const n of this.nodes){n.disconnect();n.stop();}
      this.nodes.clear();
    }
    close(){
      this.stop();
      if(this.ctx){this.ctx.close().catch(()=>{});this.ctx=this.noise=null;}
    }
  };
})();
