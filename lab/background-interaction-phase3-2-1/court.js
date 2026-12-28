/* 中庭の会話。3.1 の台詞と三人の原寸を保ち、話題の円窓を二人の間に入れる。 */
window.Court321 = ((M,A,P)=>{
  'use strict';
  const {smooth,wave}=Uniform;
  const script=[
    ['fin','……ここが、ハルヴェルン魔法学院。'],
    ['lotta','ほら、あの窓！　開いた本のかたちだよ！'],
    ['nils','……ほんとだ。文字まで、見える？'],
    ['fin','うん。もう少し、近くに行ってみよう。']
  ];
  // Academy.medallion は幅1672の製図で中心 (836,360)、半径42。
  const unit=1600/1672, cx=836*unit, cy=360*unit;
  function view(s){
    const f=wave(s.t,2.45,3.94,8.18,9.82);
    return {x:994+12*f,y:307-75*f,z:1.32+.38*f,f};
  }
  function camera(c,s){
    const {x,y,z}=view(s);
    c.translate(x,y);c.scale(z,z);c.translate(-cx,-cy);
  }
  function focus(s){
    const {x,y,z}=view(s),r=49*unit*z;
    return {x:x-r,y:y-r,w:2*r,h:2*r};
  }
  function objects(c,s){
    c.save();camera(c,s);
    const prop=(kind,x,y,k,state={})=>{
      const {state:skin,up}=A.resolve(kind,state);
      const opt={state:skin,up,lod:2,role:'target',t:s.t};
      P.at(c,x,y,k,0,()=>{A.paint(c,kind,1,opt);A.live(c,kind,1,opt);});
    };
    // 手前の人物は会話用の寄り。道具の基準は同じ石畳に立つ探索時のフィン。
    const tall=183*1.45;
    prop('flowerbed',676,548,A.fit('flowerbed',tall),{wet:1});
    prop('trunk',834,596,A.fit('trunk',tall));
    c.restore();
  }
  function light(c,s){
    const {x,y,z,f}=view(s);
    const veil=c.createRadialGradient(x,y,50*z,x,y,473);
    veil.addColorStop(0,'#18284400');veil.addColorStop(1,'#18284449');
    c.fillStyle=veil;c.fillRect(0,0,1600,900);
    // ひと呼吸だけ真鍮の縁に日が返る。本の絵と鉛線は覆わない。
    const a=wave(s.t,3.57,3.94,3.98,4.57)*f;
    if(a>0){
      c.save();c.globalAlpha*=a;
      const u=x+24*z,v=y-28*z;
      P.glow(c,u,v,34,'#ffe8a2',.88);
      P.star(c,u,v,15*a,'#fffde8',s.t*.36);c.restore();
    }
  }
  function draw(c,s){
    const t=s.t,i=Math.min(3,Math.floor(t/3)),[speaker,text]=script[i];
    const age=t-i*3;
    const speech=M.speak(text,age/Math.min(text.length*.097,2.31));
    const out={speaker,line:speech.line,models:[],moving:0,targets:[],message:'',results:[]};
    c.save();c.lineCap=c.lineJoin='round';
    if(s.objects)objects(c,s);
    if(s.people){
      light(c,s);
      const glance=smooth((t-3.32)/.56);
      for(const [id,x,y,h,look,mood] of [
        ['lotta',241,1240,1057,.84,'happy'],
        ['fin',670,1208,1121,.81-1.66*glance,t>=9?'happy':'wow'],
        ['nils',1343,1249,1130,-.87,'think']
      ]){
        const speaking=id===speaker;
        out.models.push(M.draw(c,id,x,y,h,{
          t:t%6,clock:t,action:speaking?'talk':'idle',shadow:false,face:id==='fin'?1:0,look,
          expression:{from:id==='lotta'?'smile':'normal',to:mood,weight:speaking?wave(age,0,.38,2.4,3):0},
          talk:speaking?speech.talk:0,listen:speaking?0:.65*wave(age,.18,.34,.48,.88)
        }));
      }
      out.moving=out.models.length;
    }
    c.restore();
    return out;
  }
  return {camera,focus,draw};
})(Motion,ObjectArt,HV.pen);
