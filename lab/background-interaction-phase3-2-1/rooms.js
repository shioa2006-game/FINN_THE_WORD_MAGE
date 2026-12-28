/* 三層の所有者。現在と直前の二場面まで、静止層の合計は 64 MiB まで。 */
window.Rooms = (()=>{
  'use strict';
  const order=['back','mid','front'],bank=new Map(), limit=64*1024*1024;
  const clock=()=>performance.now(),tick=()=>new Promise(requestAnimationFrame);
  let active=null;
  function discard(id){
    const plate=bank.get(id);
    if(!plate)return;
    for(const layer of order){
      const img=plate[layer];
      if(img?.close)img.close();
      else if(img)img.width=img.height=0;
    }
    bank.delete(id);
  }
  function clear(){
    for(const id of [...bank.keys()])discard(id);
    active=null;Company.clear();ObjectArt.bank.clear();
  }
  const amount=()=>[...bank.values()].reduce((v,f)=>v+f.bytes,0);
  function paper(w){
    const cv=HV.pen.canvas(w,Math.round(w*9/16)),c=cv.getContext('2d');
    c.scale(cv.width/1600,cv.height/900);c.lineCap=c.lineJoin='round';return c;
  }
  // 層の生成を独立させておく。重い層の書き出しも同じ入口から行える。
  async function layer(id,part,width){
    const c=paper(width),art={class:Classroom,library:Library,court:Garden}[id];
    let cpu=0,books=0,volumes=0;
    const tasks=art[part]().map(draw=>()=>{
      c.save();
      try{
        const time=clock(),sub=draw(c);
        cpu+=clock()-time;
        if(sub?.volumes){books+=sub.books;volumes+=sub.volumes;}
      }finally{c.restore();}
    });
    const batch=await RenderBench.slices(tasks,8);
    return {image:c.canvas,cpu,books,volumes,batch};
  }
  async function get(id,width,cold=false){
    if(cold||active&&width!==active.width)clear();
    const m={back:0,mid:0,front:0,books:0,volumes:0,wall:0,hit:bank.has(id),make:0};
    let plate=bank.get(id);
    if(!plate){
      const t=clock(),bytes=width*Math.round(width*9/16)*12;
      while(bank.size&&(bank.size>=2||amount()+bytes>limit))discard(bank.keys().next().value);
      plate={id,width,bytes,volumes:0};
      for(const key of order){
        const v=await layer(id,key,width);
        plate[key]=v.image;m[key]=v.cpu;m[key+'Batch']=v.batch;
        m.books+=v.books;plate.volumes+=v.volumes;
      }
      m.wall=clock()-t;
    }
    bank.delete(id);bank.set(id,plate);
    active=plate;
    Object.assign(m,{volumes:plate.volumes,bytes:plate.bytes,retained:amount()});
    return m;
  }
  function old(id,on){
    if(active.old&&!on){active.old.width=active.old.height=0;active.old=null;}
    if(on&&!active.old){
      const c=paper(active.width);HV.stage.time='day';
      for(const key of order){c.save();HV.scenes[id][key](c);c.restore();}
      active.old=c.canvas;
    }
  }
  async function prepare(s,width,cold){
    if(active&&active.id!==s.room)old(active.id,false);
    const m=await get(s.room,width,cold);
    old(s.room,s.compare);
    m.comparison=active.old?width*active.old.height*4:0;
    const a=clock();
    ObjectArt.bank.enter(s.room);
    if(s.room!=='court'&&(s.objects||s.people))await Company.prepare(s,width/1600);
    m.make=clock()-a;
    return m;
  }
  function paint(c,s){
    const show=img=>c.drawImage(img,0,0,1600,900);
    ObjectArt.bank.tick();
    const court=s.room==='court';
    c.save();
    if(court&&s.mode==='F')Court321.camera(c,s);
    show(active.back);show(active.mid);
    c.restore();
    if(!court){
      const isClass=s.room==='class';
      for(let j=0;j<23;j++){
        const t=(s.t/12+HV.hash(j*4.7))%1;
        const x=(isClass?86:551)+461*HV.hash(11.2+j)+12*Math.sin(t*6.28+j);
        const y=369-340*t;
        HV.pen.e(c,x,y,1.7,1.7,HV.pen.a('#fff6b5',.7*Math.sin(Math.PI*t)));
      }
    }
    // 会話では舞台前の机を越えて人物に寄る。引きの絵だけ机で下端を縁取る。
    if(s.mode==='E')show(active.front);
    const res=!court?Company.draw(c,s):s.mode==='F'?Court321.draw(c,s):{moving:0,models:[],targets:[]};
    if(s.mode!=='E')show(active.front);
    if(s.target){
      const f=court?s.mode==='F'&&Court321.focus(s):Company.focus(s);
      if(f){
        c.save();c.setLineDash([10,6]);
        HV.pen.rr(c,f.x,f.y,f.w,f.h,5,null,'#39233d',5);
        HV.pen.rr(c,f.x,f.y,f.w,f.h,5,null,'#fff771',2.5);c.restore();
      }
    }
    return res;
  }
  return {prepare,paint,clear,layer,oldPaint:c=>c.drawImage(active.old,0,0,1600,900),tick};
})();
