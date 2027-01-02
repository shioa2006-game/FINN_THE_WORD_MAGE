/* 冬至の三作、座標は採用原画と同じ1024×512。 */
(() => {
  'use strict';
  const {path:p,ellipse:e,rect,at,clip,linear:l,radial:r,ramp,mix}=HandStudy;
  const line=(g,d,color,w=1.5)=>p(g,d,null,color,w);
  const edge='#52252a', ink='#201932';
  const gold=(g,x,y,u,v)=>l(g,x,y,u,v,'#994a23','#ffbf47','#fff7bb','#e39931','#8c4123','#ffe193');
  function jewel(g,x,y,s,aqua){
    e(g,x+1,y+s*.26,s*1.17,s*1.14,'#170f2877');
    e(g,x,y,s,s,gold(g,x,y-s,x,y+s),ink,1.5);
    e(g,x,y,s*.73,s*.73,r(g,x-s*.25,y-s*.5,s*1.28,'#fffee0',...(aqua?
      ['#78ecfa','#289dc3','#243468']:['#ffc656','#e08022','#713121'])),'#7d4829',1);
    e(g,x-s*.28,y-s*.38,s*.23,s*.15,'#fffce5',null,0,-.36);
  }
  function seed(n){return ()=>((n=Math.imul(1664525,n)+1013904223>>>0)/4294967296);}
  HandStudy.winter={p,e,rect,at,clip,l,r,line,edge,ink,gold,jewel,seed,ramp,mix};
})();
