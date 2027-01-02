/* 061　母の両手が雪を払う。フィンの顔は本編の人物原画で描く。 */
(() => {
  'use strict';
  const {p,e,l,r,at,clip,line,edge,ink,gold,skin,nail,jewel,ramp,seed,plate}=Studio.winter;
  function hand(g,touch,wipe){
    p(g,'M-400 189Q-289 135-282 51L-268-21Q-258-74-239-70Q-226-66-230-25L-213-52Q-195-63-190-21L-189 91Q-172 168-267 214L-375 307Z',
      skin(g,-246,45,189),edge,2);
    line(g,'M-229-30Q-239 29-248 40M-266-14L-252-16M-270-4L-259-5','#b66248');
    p(g,'M-623 274L-375 122C-328 115-236 206-259 269L-411 419H-700Z',
      l(g,-387,145,-288,297,'#ce8b62','#9a5242','#6c3941','#422238'),ink,2.6);
    line(g,'M-405 142Q-314 151-292 294',gold(g,-398,143,-289,288),7);
    p(g,'M-378 125L-349 105Q-274 107-235 243L-260 269Q-290 158-378 125',
      l(g,-362,112,-253,249,'#fffbe1','#efcba6','#a3664d'),edge,2);
    jewel(g,-373,235,12);
    const x=-119-58*wipe,y=56-27*wipe;
    e(g,x-23,y+19,66,29,r(g,x-21,y+23,65,'#8a393860','#73212600'),null,0,-.36);
    const d=`M-317 127Q-291 100-264 72Q-244 51 ${x-58} ${y-3}
      C${x-28} ${y-35} ${x+15} ${y-33} ${x+18} ${y-4}
      Q${x+23} ${y+18} ${x-19} ${y+31}L-190 131Q-220 179-269 185`;
    p(g,d,skin(g,-190,76,184),edge,2.4);
    nail(g,x-16,y,42,28,-.49);
    line(g,`M${x-59} ${y+2}q14 1 17 19m-24-12q12 2 15 14`,'#c67253');
  }
  plate('2-j2-cheek',(g,t,rev,s)=>{
    at(g,512,213,1.69,0,()=>{
      s.drawActor(g,'fin',0,806+7*ramp(t,.35,.68),1000,
        {action:'idle',mood:t>.65?'happy':'normal',gear:false,shadow:false,clock:1.7,t:1.7,look:.22});
    });
    for(const dir of [-1,1])at(g,512,213,[-dir,1],0,()=>{
      const u=t-(dir>0?.12:0),touch=ramp(u,0,.46),wipe=ramp(u,.45,1.18);
      const rnd=seed(dir+36);
      for(let i=0;i<16;i++){
        const x=-153+48*(rnd()-.5),y=51+rnd()*27;
        const size=(4+6*rnd())*(1-wipe);
        if(size>0)e(g,x-40*wipe,y-10*wipe,size,size*.75,'#fbfcff','#afd2ed',1.3);
      }
      at(g,-145*(1-touch),64*(1-touch),1,0,()=>hand(g,touch,wipe));
    });
  });
})();
