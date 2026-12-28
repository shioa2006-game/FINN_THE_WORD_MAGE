/* 静止面三枚。事前画像も同じ mid の手順から作る。比較用の原画はここでは参照しない。 */
window.Layers = ((P,R) => {
  'use strict';
  const names=['back','mid','front'], fresh=()=>({back:0,mid:0,front:0,scan:0,make:0,bytes:0,fallback:false});
  const tick=()=>new Promise(requestAnimationFrame), clock=()=>performance.now();
  let sheets={},current='',legacy,top,lit;
  const free=img=>{if(img?.close)img.close();else if(img)img.width=img.height=0;};
  function clear(){
    for(const n of names)free(sheets[n]);
    for(const cv of [legacy,top,lit])free(cv);
    sheets={};current='';legacy=top=lit=null;
    R.keep.clear();
  }
  function blank(w){
    const cv=P.canvas(w,Math.round(w*9/16)),c=cv.getContext('2d');
    c.scale(cv.width/1600,cv.height/900);
    c.lineCap=c.lineJoin='round';return c;
  }
  function steps(w,n){
    const c=blank(w);
    const jobs=Garden[n]().map(fn=>()=>{
      c.save(); try{fn(c);}finally{c.restore();}
    });
    return {jobs,cv:c.canvas};
  }
  // 層ごとの命令だけを計時。次のフレームを待つ時間は入場の総時間に含める。
  async function generate(w,n){
    const {cv,jobs}=steps(w,n);
    let cpu=0;
    const batch=await R.slices(jobs.map(fn=>()=>{const t=clock();fn();cpu+=clock()-t;}),8);
    return {cv,cpu,batch};
  }
  async function file(w) {
    const img=new Image(); img.src='academy.webp'; await img.decode();
    if(img.naturalWidth!==2560||img.naturalHeight!==1440)throw Error('中景画像の寸法が違います');
    return createImageBitmap(img,{resizeWidth:w,resizeHeight:Math.round(w*9/16),resizeQuality:'high'});
  }
  async function load(s,w,cold){
    const m=fresh(), key=w+s.way;
    if(cold||key!==current)clear();
    const q=w/1600;
    if(current!==key){
      const t0=clock();
      // 3層の内訳。生成している間も直前の舞台は表示用Canvasに残す。
      for(const n of names){
        if(s.way==='C'&&n==='mid'){
          const start=clock();
          try{sheets[n]=await file(w);m[n]=clock()-start;continue;}
          catch(err){m.fallback=true;console.warn('中景をコードで補います',err);}
        }
        const result=await generate(w,n);
        sheets[n]=result.cv;m[n]=result.cpu;m[n+'Batch']=result.batch;
      }
      current=m.fallback?'':key;m.wall=clock()-t0;
    }
    if(s.compare==='old'&&!legacy){
      const g=blank(w);HV.stage.time='day';
      for(const n of names){g.save();HV.scenes.court[n](g);g.restore();}
      legacy=g.canvas;
    }else if(s.compare!=='old'&&legacy){free(legacy);legacy=null;}
    // 異なる配置のときだけ素材を入れ替える。時間帯・倍率表示の変更は同じ絵を保持。
    if(s.mode==='I'&&s.story!=='shadows'&&!top){
      const make=light=>{
        const g=P.canvas(Math.ceil(320*q),Math.ceil(360*q)).getContext('2d');
        g.scale(q,q);g.translate(-640,0);g.lineCap=g.lineJoin='round';
        Academy.seventh(g,light,0);return g.canvas;
      };
      top=make(false); lit=make(true);
    }else if(s.mode!=='I'&&top){free(top);free(lit);top=lit=null;}
    m.bytes=[...Object.values(sheets),legacy,top,lit].reduce((n,k)=>n+(k?k.width*k.height*4:0),0);
    if(s.mode!=='A'){
      const res=await Crew.prepare(s,q);
      m.scan=res?.scan||0;m.make=res?.make||0;
    }
    return m;
  }
  const duskSky=c=>{
    c.save();c.globalCompositeOperation='source-over';
    c.fillStyle=P.lg(c,0,0,0,294,'#4c356c4f','#fa81788f','#ffb67396','#ffd68200');
    c.fillRect(0,0,1600,299);
    c.globalCompositeOperation='screen';
    c.fillStyle=P.rg(c,380,232,4,302,'#ffe283','#ff933582','#f5511200');c.fillRect(0,0,700,320);
    c.restore();
  };
  function light(c) {
    c.save();c.globalCompositeOperation='multiply';
    c.fillStyle=P.lg(c,0,0,0,897,'#9966b7','#ffb09b','#ffc8a4','#e79d87','#ae849f');
    c.fillRect(0,0,1600,900);c.restore();
  }
  const ease=x=>{x=HV.clamp(x,0,1);return x*x*(3-2*x);};
  function camera(s){
    const rise=s.mode==='I'&&s.story!=='shadows',u=rise?(s.story==='lit'?1:ease(s.t/1.47)):0;
    const z=s.zoom*(1+.06*u);
    return {z,x:(1-z)*800+s.dx,y:(1-s.zoom)*450+s.dy};
  }
  function shadows(c,s){
    const xs=[234,352,473,800,1114,1237,1358];
    c.save();
    for(const [i,x] of xs.entries()){
      const width=[39,46,52,59,52,45,39][i], h=[172,211,257,282,241,196,167][i];
      const dx=(x-800)*.12+120, y=520;
      const f=(v,u)=>[x+v*width*(.8+.67*u)+u*dx, y+u*h];
      // 塔身、石の帯、軒先、金の玉まで同じ光の方向へ倒す。根元は石に溶かす。
      const edge=[ [.59,0],[.59,.07],[.53,.08],[.53,.37],[.57,.38],[.57,.40],
        [.53,.41],[.53,.615],[.59,.62],[.59,.645],[.67,.65],[.67,.67],[.56,.716],
        [.056,.962],[.044,.976],[.093,.989],[.087,1.012],[0,1.024] ];
      const outline=[...edge.map(([v,u])=>f(v,u)),...edge.slice(0,-1).reverse().map(([v,u])=>f(-v,u))];
      const ink=P.lg(c,0,y,0,y+h,'#48355325','#43356888','#382c618c','#31275174');
      for(const [offset,alpha] of [[-2,.23],[2,.21],[0,.77]]){
        c.save();c.translate(offset,offset*.4);c.globalAlpha=alpha;P.poly(c,outline,ink);c.restore();
      }
    }
    c.restore();
    if(s.story==='shadows'){
      const x=875,y=681;
      P.glow(c,x,y,66,'#ab89ff',.36);P.glyph(c,'nil',x,y,53,'#fcefff',2.2,.57+.22*Math.sin(s.t*1.7));
    }
  }
  function behind(c,s,old=false){
    const full=cv=>c.drawImage(cv,0,0,1600,900);
    if(old){full(legacy);return;}
    full(sheets.back);
    if(s.dusk)duskSky(c);
    const special=s.mode==='I', k=s.story==='lit'?1:s.story==='rise'?HV.clamp((s.t-2.3)/3.6,0,1):0;
    if(special&&k>0){
      const bmp=s.story==='lit'?lit:top;
      c.save();c.globalAlpha=k;
      c.drawImage(bmp,640,0,320,360);c.restore();
    }
    full(sheets.mid);
    if(special)shadows(c,s);
  }
  function finish(c,s,old=false){
    if(s.dusk)light(c);
    if(old)return;
    c.drawImage(sheets.front,0,0,1600,900);
    if(s.dusk){
      for(const [x,y] of [[709,420],[891,420],[69,434],[141,440],[202,447],[255,451],[298,453],[1302,453],[1345,451],[1398,447],[1459,440],[1531,434]]){
        P.glow(c,x,y,31,'#ffae3d',.49);
        P.glow(c,x,y,10,'#ffdd92',.42);
      }
    }
    if(s.mode!=='I'||s.story==='shadows')return;
    const k=s.story==='lit'?1:HV.clamp((s.t-2.3)/3.6,0,1);
    if(k>0){
      P.glow(c,800,24,44,'#d4f0ff',.6*k);
      if(s.story==='lit')P.glow(c,800,156,63,'#ffcd71',.65+.12*Math.sin(s.t*3));
      if(k<1){
        for(let i=0;i<26;i++){
          const q=(s.t*.23+HV.hash(i))%1;
          P.star(c,729+HV.hash(i+87)*142,293-q*325,6*(1-q)*k,'#fff1b4',s.t+i);
        }
        P.glow(c,800,184,273,'#ffdfa7',.42*Math.sin(k*Math.PI));
      }
      if(s.story==='rise'&&s.t>=5.9&&s.t<6.3){
        c.save();c.globalAlpha=(6.3-s.t)*.95;c.fillStyle='#fffce3';c.fillRect(0,0,1600,900);c.restore();
      }
    }
  }
  return {generate,load,clear,behind,finish,camera,tick};
})(HV.pen,RenderBench);
