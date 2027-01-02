/* 冬至の三作、制作室専用。座標は採用原画と同じ1024×512。 */
(() => {
  'use strict';
  const {path:p,ellipse:e,rect,at,clip,linear:l,radial:r,ramp,mix,clamp}=HandStudy;
  const line=(g,d,color,w=1.5)=>p(g,d,null,color,w);
  const edge='#52252a', ink='#201932';
  const gold=(g,x,y,u,v)=>l(g,x,y,u,v,'#994a23','#ffbf47','#fff7bb','#e39931','#8c4123','#ffe193');
  const skin=(g,x,y,size)=>r(g,x,y,size,'#ffe4c7','#ffcea9','#eea17b','#bc624d','#71343a');
  function nail(g,x,y,w,h,a){
    at(g,x,y,[w/40,h/30],a,()=>{
      p(g,'M-19 6Q-22-5-15-11Q-4-16 11-13Q21-9 19 4Q18 13 11 14Q-15 17-19 6Z',
        l(g,0,-13,4,16,'#fff2dc','#ffc4a3','#ed9777'),'#af5943',1.15);
      p(g,'M-13-10Q-1-15 11-12Q19-8 17 5Q16-8 8-8Z','#fff8e5c9');
      line(g,'M-16 6Q-20 1-15-6','#fffce282',2.5);
      line(g,'M-10 15Q7 18 15 13','#bc534676');
      e(g,9,-7,4,1.5,'#fffbe7');
    });
  }
  function jewel(g,x,y,s,aqua){
    e(g,x+1,y+s*.26,s*1.17,s*1.14,'#170f2877');
    e(g,x,y,s,s,gold(g,x,y-s,x,y+s),ink,1.5);
    e(g,x,y,s*.73,s*.73,r(g,x-s*.25,y-s*.5,s*1.28,'#fffee0',...(aqua?
      ['#78ecfa','#289dc3','#243468']:['#ffc656','#e08022','#713121'])),'#7d4829',1);
    e(g,x-s*.28,y-s*.38,s*.23,s*.15,'#fffce5',null,0,-.36);
  }
  function seed(n){return ()=>((n=Math.imul(1664525,n)+1013904223>>>0)/4294967296);}
  function plate(id,draw,steps){
    const paint=revision=>(g,s)=>{
      const t=s.options.calm?s.duration:Math.min(s.duration,s.time*(s.options.fast?2.2:1));
      const alpha=id==='2-j4-name'&&!s.options.calm?1-ramp(t,2.58,2.91):1;
      if(!alpha)return;
      // 散らばる各層の透明度を変えず、完成した一枚を舞台に戻す。
      const layer=surfaces.get(g)||document.createElement('canvas');
      if(!surfaces.has(g)){
        layer.width=1536;layer.height=768;
        surfaces.set(g,layer);
      }
      const b=layer.getContext('2d');
      b.save();
      try{
        b.scale(1.5,1.5);b.lineCap=b.lineJoin='round';
        b.fillStyle=r(b,505,218,640,'#45547d','#233558','#101933','#080d21');
        b.fillRect(0,0,1024,512);
        draw(b,t,revision,s);
      }finally{b.restore();}
      g.globalAlpha=alpha;
      g.fillStyle='#0b0e20';g.fillRect(0,0,1600,900);
      at(g,32,66,1.5,0,()=>{
        rect(g,-5,-5,1034,522,51,'#251c37',gold(g,0,0,130,512),2.6);
        const mask=rect(g,0,0,1024,512,46);
        clip(g,mask,()=>g.drawImage(layer,0,0,1024,512));
        p(g,mask,null,'#ffdfa0',1.2);
      });
    };
    Studio.drafts[id]={first:paint(false),improved:paint(true),triple:true,steps,previous:'5.13-F 自己修正版',current:'再改善版'};
  }
  const surfaces=new WeakMap();
  Studio.winter={p,e,rect,at,clip,l,r,line,edge,ink,gold,skin,nail,jewel,seed,ramp,mix,clamp,plate};
})();
