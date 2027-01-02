/* 第一章の三場面の舞台演出。ロッタの練習用紙（n1）・白い炉をすべる火（t1）・ティルダの三本のひも（e1）。
 * 台詞は js/story.js のまま。台本は「@act 場面 合図」で芝居を一つ先へ進めるだけで、判定と記録には触れない。
 * 場面ごとに一本の時間軸を持ち、絵はその時刻だけで決まる。台詞を早く送ると、次の合図までを急いで追いつく。 */
(H => {
  'use strict';
  const P=H.pen, G=H.stage, W=H.world, U=H.ui, X=H.fx, V=window.ObjectArt.vivid;
  const {p,e,at,lg,rg,rr,line,star,glow,glyph}=P, {sin,cos,PI,min,max,abs,hypot}=Math;
  const lerp=(a,b,k)=>a+(b-a)*k, clamp=(x,a=0,b=1)=>max(a,min(b,x)), smooth=x=>{x=clamp(x);return x*x*(3-2*x);};
  const mix2=(a,b,k)=>[lerp(a[0],b[0],k),lerp(a[1],b[1],k)];
  const ink='#2a1a30', rim='#532619', gold='#efb957', brass='#ffe29a';
  const calm=()=>!!H.opts.calm, get=id=>W.get(id), se=n=>H.audio.se(n);
  const chapter=()=>H.S?.ch===1&&!W.fighting;

  // ---- 時間軸 ----
  // beats は [合図, 秒数, 台詞を待たせるミリ秒]。並びの順にしか進まない。
  const plans={};
  let act=null, ctx=null, last=0;
  const live=id=>act?.id===id?act:null;
  // 合図からの経過秒。まだ来ていなければ負になる。
  const since=(q,beat)=>q.clock-q.plan.start[beat];
  const ramp=(q,beat,a,b)=>smooth((since(q,beat)-a)/(b-a));
  function define(id,plan){
    plan.start={};plan.end={};
    let n=0;
    for(const [beat,length] of plan.beats){plan.start[beat]=n;n+=length;plan.end[beat]=n;}
    plans[id]=plan;
  }
  async function cue(id,beat){
    const plan=plans[id];
    if(!plan||plan.start[beat]===undefined)throw new Error('第一章の場面：'+id+' '+beat);
    if(!live(id)||act.clock>plan.start[beat])
      act={id,plan,clock:plan.start[beat],fired:new Set(),actor:get('fin'),wrists:{}};
    const q=act;
    q.beat=beat;q.goal=plan.end[beat];
    q.rush=max(1,(plan.start[beat]-q.clock)/.3);
    await hold(plan.beats.find(b=>b[0]===beat)[2]||0);
  }
  // 台詞の前のひと間。早送りと検証の自動送りでは待たず、会話欄（閉じているときは画面）を押しても先へ進める。
  async function hold(ms){
    if(!ms||U.ff||H.auto)return;
    let on=true;
    const skip=()=>{on=false;};
    const bare=H.$('#talk').hidden, key=ev=>{if(ev.key==='Enter'||ev.key===' ')skip();};
    U._next=skip;
    if(bare){document.addEventListener('pointerdown',skip);document.addEventListener('keydown',key);}
    try{for(let n=0;on&&!U.ff&&n<ms;n+=60)await H.wait(60);}
    finally{
      if(U._next===skip)U._next=null;
      document.removeEventListener('pointerdown',skip);document.removeEventListener('keydown',key);
    }
  }
  function tick(t){
    const dt=clamp(t-last,0,.1);last=t;
    const q=act;
    if(!q)return;
    // 場所を移った、記録を開きなおした、試写を止めた。人物が作りなおされていれば片づける。
    if(get('fin')!==q.actor||!chapter()){act=null;return;}
    const {start}=q.plan, rushing=q.clock<start[q.beat];
    const pace=rushing?q.rush:(H.opts.fast?1/.6:1)*(U.ff?5:1);
    q.clock=min(rushing?start[q.beat]:q.goal,q.clock+dt*pace*max(1,H.speed));
    for(const [i,[beat,after,run]] of (q.plan.events||[]).entries()){
      if(q.fired.has(i)||start[beat]+after>q.clock||start[beat]>start[q.beat])continue;
      q.fired.add(i);
      if(!rushing||run.always)run(q);
    }
    q.plan.camera?.(q);
    if(q.beat===q.plan.over&&q.clock>=q.goal&&!q.plan.keep?.())act=null;
  }
  const always=f=>Object.assign(f,{always:true});
  const walk=(id,x,y,ms)=>{const who=get(id);if(who&&hypot(who.x-x,who.y-y)>3)G.move(who,x,y,ms,0,1)?.catch?.(()=>{});};
  const feel=(id,mood,towards)=>{
    const who=get(id);
    if(!who)return;
    who.mood=mood;
    if(towards!==undefined)who.look=clamp((towards-who.x)/260,-1,1)*(who.flip?-1:1);
  };
  // 見せたい範囲（中心・上・下・幅）から、画面の形に合う寄りを決める。しずかな演出では寄らない。
  // aside は、画面の幅に対して見せたい物を左へずらす割合。
  function frame(x,top,bottom,width,aside=0){
    if(calm())return;
    const {w,h,S,oy}=G.view, tall=(h-G.ph)/S, z=max(1,min(tall/(bottom-top),1600/width));
    G.look(x+aside*w/(S*z),z>1?top-470-(oy-470)/z:0,z);
  }

  // ---- 人物の腕と、手に持つ物 ----
  // 既存の骨格が決めた腕を、場面の時刻に合わせて寄せる。肩・肘・袖の形は制服の原画のまま。
  let now=null;
  const arms=Uniform.arms, armLayer=Uniform.armLayer, motion=Motion.draw;
  Uniform.arms=o=>{const a=arms(o);now?.arms?.(a,o);return a;};
  Uniform.armLayer=(c,o,plans,n,pin)=>{
    if(n===2)now?.held?.(c,o);
    return armLayer(c,o,plans,n,pin);
  };
  Motion.draw=(...a)=>{const m=motion(...a);if(now)now.pts=m.pts;return m;};
  function reach(a,k,x,y,roll){
    if(k<=0)return;
    a.x=lerp(a.x,x,k);a.y=lerp(a.y,y,k);a.roll=lerp(a.roll,roll,k);
    if(k>.4){a.hand='';a.open=0;}
    a.hip*=1-k;
    const dx=a.x-a.sx,dy=a.y-a.sy,len=max(1,hypot(dx,dy));
    const bend=min(111,Math.sqrt(max(0,115*115-len*len/4))), lift=clamp((475-a.y)/115), side=dx>0?-1:1;
    a.ex=lerp(a.ex,a.sx+dx*.51+dy/len*bend*(1-2*smooth((dx-29)/60))*lift,k);
    a.ey=lerp(a.ey,a.sy+dy*.51-dx/len*bend*side*lift,k);
    if(k>.25)a.front=true;
  }
  const draw=H.castArt.draw;
  H.castArt.draw=(c,who,t,pose)=>{
    const mine=chapter()&&!who.portrait&&get(who.id)===who;
    const play=mine?act?.plan.play?.(act,who,t):null;
    const worn=mine&&cord.has(who.id)&&wearing(who.id);
    if(!play&&!worn){
      const tip=draw(c,who,t,pose);
      if(mine&&c===ctx)after(c,who,t);
      return tip;
    }
    const q=now=play||{};
    c.save();
    try{
      if(q.duck){
        // 机のうしろへかがむ。床から下は敷物に隠れる。
        if(c===ctx){
          const m=c.getTransform();
          c.setTransform(G.matrix);c.beginPath();c.rect(-300,-500,2200,500+TABLE.floor-6);c.clip();c.setTransform(m);
        }
        c.translate(0,q.duck/(who._k||1));
      }
      const tip=draw(c,who,t,pose);
      if(q.pts&&c===ctx&&act)act.wrists[who.id]=spot(c,q.pts.wrist2);
      if(worn&&q.pts)H.winter?.art?.cord?.(c,who.id,q.pts);
      return tip;
    }finally{
      now=null;c.restore();
      if(c===ctx)after(c,who,t);
    }
  };
  // いまの変換で描く点を、舞台の座標にする。
  function spot(c,q){
    if(!q)return null;
    const m=G.matrix.inverse().multiply(c.getTransform()), d=m.transformPoint({x:q.x,y:q.y});
    return {x:d.x,y:d.y,k:hypot(m.a,m.b)};
  }

  // ======== 一　ロッタの練習用紙（n1・談話室） ========
  // 暖炉の前の低い机。第一章の談話室にいつもある家具で、選べる物には加えない。
  const TABLE={x:775,back:470,front:512,floor:572};
  function table(c){
    const {x,back,front,floor}=TABLE;
    c.save();c.translate(x,0);
    e(c,6,floor,182,13,'#2b102a66');e(c,0,floor-2,160,8,'#2b102a70');
    const skirt='M-154 506L-160 563Q-146 575-131 565Q-112 574-93 566Q-70 575-46 567Q-24 575 0 567Q24 575 46 567Q70 575 93 566Q112 574 131 565Q146 575 160 563L154 506Z';
    p(c,skirt,lg(c,-160,0,160,0,'#1b4150','#2c6c70','#37807d','#296469','#163343'),ink,3);
    c.save();c.clip(P.path(skirt));
    for(const [a,w] of [[-131,9],[-93,12],[-46,10],[0,13],[46,10],[93,12],[131,9]]){
      p(c,'M'+(a*.96)+' 512Q'+(a*1.01-3)+' 540 '+a+' 572L'+(a+w)+' 572Q'+(a+w*.4)+' 540 '+(a*.96)+' 512Z','#0f2a3b66');
      p(c,'M'+(a*.96-5)+' 514Q'+(a-10)+' 540 '+(a-9)+' 568',null,'#7cc2ad55',2.2);
    }
    p(c,'M-160 556Q-146 566-131 557Q-112 566-93 558Q-70 567-46 559Q-24 567 0 559Q24 567 46 559Q70 567 93 558Q112 566 131 557Q146 566 160 556',null,'#6b3d3a',6);
    p(c,'M-160 556Q-146 566-131 557Q-112 566-93 558Q-70 567-46 559Q-24 567 0 559Q24 567 46 559Q70 567 93 558Q112 566 131 557Q146 566 160 556',null,gold,3.4);
    for(const a of [-112,-69,-23,23,69,112])star(c,a,537,6.5,'#f4ca72');
    c.restore();
    const top='M-127 '+back+'H127Q136 '+back+' 140 478L154 503Q157 513 146 513H-146Q-157 513-154 503L-140 478Q-136 '+back+'-127 '+back+'Z';
    p(c,top,lg(c,0,back,0,front,'#63a597','#3b8482','#2f7174'),ink,3);
    p(c,'M-122 475H122Q131 476 134 482L145 502Q146 508 138 508H-138Q-146 508-145 502L-134 482Q-131 476-122 475Z',null,'#f0c16a',2);
    // 後ろの暖炉の火が、机の奥のふちを照らす。
    p(c,'M-120 '+(back+2)+'H122',null,'#ffd48a',2.6);
    c.restore();
  }

  // 一枚ごとの字。はじめのころほど大きくゆれ、書きなおしが多い。あとになるほど小さく、行の終わりでまた流れる。
  const SHEET={w:46,h:60,q:5};
  const letters=n=>{
    const cols=[3,3,4,4,5,5][n], rows=[4,4,5,6,6,7][n], out=[], wild=[.95,.8,.66,.5,.4,.34][n];
    const w=(SHEET.w-7)/cols,h=(SHEET.h-9)/rows,r=i=>H.hash(n*57.3+i*3.7)-.5;
    for(let y=0;y<rows;y++)for(let x=0;x<cols;x++){
      const i=y*cols+x;
      if(n<5&&i>=cols*rows-(n*5)%3)break;
      const tired=.55+.6*x/(cols-1)+.3*y/rows;
      out.push({x:4+w*(x+.5)+r(i)*w*.34*wild*tired,y:5+h*(y+.5)+r(i+40)*h*.42*wild*tired,
        size:min(w,h)*(1.02+r(i+80)*.4*wild),turn:r(i+120)*1.15*wild*tired,
        wide:(r(i+160)>.5-.13*wild?-1:1)*(1+r(i+200)*.44*wild),
        weight:2.5+r(i+240)*1.5,struck:i&&r(i+280)>.5-.15*wild,row:y,i});
    }
    return out;
  };
  const pages=[], written=[0,1,2,3,4,5].map(letters);
  function paperBase(g,n){
    const {w,h}=SHEET;
    p(g,'M1 1.4Q'+w*.5+' .2 '+(w-1)+' 1L'+(w-.6)+' '+(h-1.6)+'Q'+w*.5+' '+(h-.3)+' 1 '+(h-1)+'Z',
      lg(g,0,0,w,h,'#fffdf0','#fbefd4','#f1dcb6'),'#9a6f58',.9);
    for(let y=9;y<h-3;y+=7.6)p(g,'M3 '+y+'H'+(w-3),null,'#a9b9c640',.45);
    if(n%3===1)p(g,'M'+(w-9)+' 1L'+(w-1)+' 9',null,'#d8bf9a',.8);
  }
  function write(g,n,swim,t){
    for(const q of written[n]){
      let {x,y,turn,wide}=q;
      if(swim){
        // 字が泳ぎ、となりの字に寄って重なる。紙と行は動かない。
        x+=swim*(2.6*sin(t*1.25+q.i*.9)+1.7*sin(t*.7+q.row*1.9)+(q.i%3===1?5.4*(.5+.5*sin(t*.9+q.i)):0));
        y+=swim*2.2*sin(t*1.05+q.i*1.7);
        turn+=swim*.62*sin(t*1.15+q.i*1.3);
        wide*=1+swim*.3*sin(t*1.4+q.i*2.1);
      }
      at(g,clamp(x,3,SHEET.w-3),clamp(y,4,SHEET.h-4),[wide,1],turn,()=>glyph(g,'ig',0,0,q.size,q.i?'#3c2f55':'#a13c35',q.weight));
      if(q.struck&&!swim)p(g,'M'+(x-q.size*.5)+' '+(y+q.size*.2)+'L'+(x+q.size*.5)+' '+(y-q.size*.26),null,'#3c2f55',.9);
    }
    // こぼれたインクと、手のひらでこすれた跡。
    const r=i=>H.hash(n*31+i);
    if(n!==4){
      const x=8+r(1)*(SHEET.w-16),y=20+r(2)*(SHEET.h-30);
      e(g,x,y,1.6+r(3)*1.6,1.4+r(4)*1.4,'#372a50');e(g,x+3.4,y+1.5,.7,.6,'#372a50');
      p(g,'M'+(x-1)+' '+(y+1)+'q7 1.6 13 -.6',null,'#3c2f5533',3.2);
    }
    if(n%2===0)p(g,'M9 '+(SHEET.h-13)+'q12 4 25 1',null,'#3c2f5524',5);
  }
  function page(n,swim=0,t=0,slot=0){
    const key=swim?'swim'+slot:n;
    let k=pages[key];
    if(!k)k=pages[key]=P.canvas(SHEET.w*SHEET.q,SHEET.h*SHEET.q);
    else if(!swim)return k;
    const g=k.getContext('2d');
    g.setTransform(SHEET.q,0,0,SHEET.q,0,0);g.clearRect(0,0,SHEET.w,SHEET.h);g.lineCap=g.lineJoin='round';
    paperBase(g,n);write(g,n,swim,t);
    return k;
  }
  // 置き場所。top＝机の上、hang＝手前のふちから垂れる、floor＝じゅうたん。
  const places=[
    ['floor',-196,596,.5,2],['floor',-118,590,-.34,4],['floor',20,593,.22,1],['floor',128,598,-.5,3],['floor',208,589,.3,5],['floor',-232,574,-.2,0],
    ['top',-104,486,.32,3],['top',-62,482,-.22,1],['top',-20,483,.16,5],['top',28,482,-.3,2],['top',70,484,.2,4],['top',110,487,-.14,0],
    ['top',-82,496,-.4,5],['top',-40,497,.26,4],['top',6,497,-.1,0],['top',50,496,.36,3],['top',92,498,-.3,1],
    ['hang',-112,0,-.05,4],['hang',-54,7,.04,2],['hang',4,-4,-.03,5],['hang',60,6,.05,3],['hang',114,-2,-.04,4]
  ].map(([kind,x,y,turn,n],i)=>({kind,x,y,turn,n,i,late:.02*((i*7)%22)}));
  const SQUASH=.43, PILE=[-2,492];
  function leaf(c,img,x,y,turn,flat,shade=.24){
    const {w,h}=SHEET;
    c.save();c.translate(x,y);c.scale(1,flat);c.rotate(turn);
    if(shade){c.fillStyle='rgba(40,18,40,'+shade+')';c.fillRect(-w/2+2,-h/2+4,w,h);}
    c.drawImage(img,-w/2,-h/2,w,h);c.restore();
  }
  // ふちで折れて垂れる紙。上は机に寝て、下は正面を向く。
  function hanging(c,img,q,k){
    const {w,h,q:z}=SHEET,cut=.36,edge=TABLE.front-1,low=h*(1-cut)*.94+q.y*.5;
    at(c,q.x,edge,1,0,()=>{
      c.transform(1,0,q.turn*3,1,0,0);
      c.fillStyle='#14283a59';c.fillRect(-w/2+3,2,w,low*k+2);
      c.drawImage(img,0,h*cut*z,w*z,h*(1-cut)*z,-w/2,0,w,low*k);
      c.fillStyle=lg(c,0,0,0,low*k,'#fff8','#fff0','#6b3f5038');c.fillRect(-w/2,0,w,low*k);
      c.transform(1,0,-.35-q.turn*3,1,0,0);
      c.drawImage(img,0,0,w*z,h*cut*z,-w/2,-h*cut*SQUASH,w,h*cut*SQUASH+.5);
    });
  }
  function pile(c,x,y,thick,turn=-.06){
    if(thick<=0)return;
    const {w}=SHEET, d=SHEET.h*SQUASH/2;
    at(c,x,y,1.06,0,()=>{
      e(c,3,d+1,w*.62,5,'#1d142c55');
      p(c,'M'+(-w/2)+' '+(d-thick)+'V'+d+'H'+(w/2)+'V'+(d-thick)+'Z',lg(c,-w/2,0,w/2,0,'#b98f6c','#e6c99c','#c29a70'),'#8a5f51',1);
      for(let i=1;i<thick/1.7;i++)p(c,'M'+(-w/2+.5+sin(i*5)*.8)+' '+(d-i*1.7)+'H'+(w/2-.5+cos(i*3)*.9),null,i%3?'#a87a6177':'#fffbe6',.6);
      leaf(c,page(4),0,-thick,turn*.3,SQUASH,0);
      // 一番上の紙のふちを立てて、束の側面と見分ける。
      p(c,'M'+(-w/2)+' '+(d-thick)+'H'+w/2,null,'#8a5f51',1);
    });
  }
  // 机へ広がる割合。台本の前後と、読みこみなおした後も同じ姿になる。
  function papers(){
    const q=live('papers');
    if(q)return {
      q,spread:since(q,'bring')-3.05,gather:ramp(q,'gather',.1,1.5),
      pile:since(q,'bring')>=2.98?1:0,swim:ramp(q,'swim',.2,1.1)*(1-ramp(q,'still',0,.6))*(calm()?.5:1)
    };
    const step=H.S.step;
    // 導入の会話中は、合図が来るまで机の下にある。
    if(step==='n1'&&H.F('in_n1')&&!U.cine)return {spread:9,gather:0,pile:1,swim:0};
    if(step==='n2')return {spread:9,gather:1,pile:1,swim:0};
    return null;
  }
  function sheets(c,kinds,s,t){
    for(const d of places){
      if(!kinds.includes(d.kind))continue;
      const u=clamp((s.spread-d.late)/(d.kind==='floor'?1.25:.62)), back=smooth(s.gather*1.5-d.late);
      if(u<=0||back>=1)continue;
      const k=(1-(1-u)**3)*(1-back), drift=calm()?0:sin(u*PI)*(d.kind==='floor'?1:.35);
      const lively=s.swim&&d.kind!=='floor'&&(d.kind==='hang'||d.i>=12)?s.swim:0;
      const img=page(d.n,lively,t+d.i,d.i);
      if(d.kind==='hang'&&k>.72){hanging(c,img,d,smooth((k-.72)/.28));continue;}
      const aim=d.kind==='hang'?[d.x,TABLE.front-9]:[d.x,d.y], [x,y]=mix2(PILE,aim,k);
      leaf(c,img,x+drift*16*sin(u*7+d.i),y-drift*34,d.turn*k+drift*.5*cos(u*6+d.i),
        d.kind==='floor'?lerp(SQUASH,.4,k)+drift*.28:SQUASH,d.kind==='floor'?.2:.24);
    }
  }
  const tableHere=()=>chapter()&&W.place==='lounge';
  function desk(c,t){
    table(c);
    const s=papers();
    if(!s)return;
    c.save();c.translate(TABLE.x,0);
    if(s.pile)pile(c,...PILE,lerp(lerp(15,5,clamp(s.spread/.7)),13,s.gather));
    sheets(c,['top','hang'],s,t);
    c.restore();
  }
  // 腕に抱いた束。一番上の一枚が、こちらを向く。
  function bundle(c,k){
    if(k<=0)return;
    const z=4;
    at(c,0,452,z*.98,-.04,()=>{
      const {w,h}=SHEET;
      for(let i=6;i>=0;i--){
        const d=i*1.15;
        p(c,'M'+(-w/2+d)+' '+(-h/2-d*.9+sin(i*4)*.7)+'h'+w+'v'+h+'h'+(-w)+'Z',i%2?'#f6e3bf':'#dcbb92','#8a5f51',.5);
      }
      c.drawImage(page(3),-w/2,-h/2,w,h);
      c.globalAlpha*=.16;c.fillStyle='#4a2a48';c.fillRect(-w/2,h*.2,w,h*.3);
    });
  }
  function lottaPlay(q){
    const s=since(q,'bring');
    const stand=ramp(q,'rest',0,.7);
    const duck=118*smooth(s/.42)*(1-smooth((s-1.1)/.45))+46*smooth((s-1.1)/.45)*(1-stand);
    const busy=s>.35&&!ramp(q,'gather',1.5,1.9);
    const hug=s>=.9&&s<2.98, put=smooth((s-2.55)/.42), push=smooth((s-3)/.5)*(1-smooth((s-3.75)/.8));
    const shy=ramp(q,'hush',.15,.8)*(1-smooth(s/.3)), rest=smooth((s-3.7)/.8);
    const cover=ramp(q,'still',.1,.9), look=ramp(q,'healed',.1,.5)*(1-ramp(q,'healed',2,2.7));
    const sniff=calm()?0:sin(G.t*2.2)*.012;
    return {
      duck:duck+(calm()?0:smooth(s/.42)*(1-smooth((s-1)/.2))*4*sin(s*15)),
      held:hug?c=>{c.save();c.translate(0,lerp(0,92,put));c.scale(1,1-.5*put);bundle(c,1);c.restore();}:null,
      arms:(a,o)=>{
        const [right,left]=a;
        o.nod+=.95*shy+.8*smooth((s-1.5)/.4)*(1-put)+.55*rest*(1-stand)+.4*cover*(1-stand)+.5*look;
        o.tilt+=-.07*shy+sniff*rest-.1*look;
        if(busy){
          // 金づちは机のうしろに置いてくる。両手が空いてから束を持つ。
          right.hand='';right.open=0;
          reach(right,1,126,540,-.18);
        }
        reach(left,shy*.9,64,470,1.2);
        if(s>=.9&&s<4.6){
          const k=smooth((s-.9)/.2);
          for(const m of a){
            const wide=m.s*(push*1);
            reach(m,k,lerp(lerp(104,96,put),100+70*push,smooth((s-3)/.3)),lerp(lerp(520,548,put),540,push),lerp(.95,.1-.5*push,put)+wide*.02);
          }
        }
        if(rest>0&&stand<1){
          // 胸の前で手をにぎり、最後の一言では涙をぬぐう。
          const k=rest*(1-stand);
          reach(right,k,38,446,1.35);
          reach(left,k,lerp(30,64,cover),lerp(436,338,cover),lerp(1.45,2.5,cover));
        }
        if(stand>0&&busy){
          // けがをした手を、もう片方でそっと包む。
          const k=stand*(1-ramp(q,'healed',0,.5));
          reach(right,k,40,472,1.2);reach(left,k,30,466,1.3);
        }
        if(look>0)reach(left,look,62,352,2.5);
      }
    };
  }
  define('papers',{
    beats:[['hush',1.5,1250],['bring',5.3],['swim',2],['still',1.2],['rest',.9],['healed',2.8],['gather',2]],
    over:'gather', keep:()=>H.S.step==='n1',
    events:[
      ['hush',.05,()=>{feel('lotta','sad');feel('fin','worry',TABLE.x);feel('nils','calm',TABLE.x);}],
      ['hush',.5,always(()=>walk('lotta',TABLE.x,548,760))],
      ['hush',.9,always(()=>walk('nils',1002,598,800))],
      ['bring',.5,()=>se('slide')],
      ['bring',2.95,()=>{se('land');if(!calm())for(let i=0;i<7;i++)X.add('smoke',TABLE.x-34+i*11,500,{r:8,col:'#ffe9c4',vx:(i-3)*16,vy:-14,life:.7});}],
      ['bring',3.15,()=>se('page')],
      ['bring',3.55,()=>{se('page');feel('fin','wow',TABLE.x);feel('nils','sad',TABLE.x);}],
      ['bring',4.7,()=>feel('fin','sad',TABLE.x)],
      ['rest',0,always(()=>{walk('lotta',948,553,760);walk('nils',1110,599,700);feel('fin','normal');feel('nils','calm');G.look();})],
      ['gather',.15,()=>se('page')],['gather',1,()=>se('slide')]
    ],
    camera:q=>{
      const s=since(q,'hush');
      if(s>=0&&q.clock<q.plan.start.rest){
        if(since(q,'bring')<2.7)frame(TABLE.x,262,606,980);
        else if(since(q,'still')<.2)frame(TABLE.x,294,606,760);
        else frame(TABLE.x+20,262,610,880);
      }
    },
    play:(q,who)=>{
      if(who.id==='lotta')return lottaPlay(q);
      if(who.id==='fin'){
        // 声をかけられず、胸の前で手をにぎる。
        const k=ramp(q,'bring',4,4.7)*(1-ramp(q,'rest',0,.5));
        return k>0?{arms:(a,o)=>{o.nod+=.5*k;reach(a[1],k,40,404,1.9);}}:null;
      }
      if(who.id==='nils'){
        // 足もとの一枚を、だまって見ている。
        const k=ramp(q,'bring',3.7,4.5)*(1-ramp(q,'still',.4,1.1));
        return k>0?{arms:(a,o)=>{o.nod+=.75*k;o.tilt-=.05*k;}}:null;
      }
      return null;
    }
  });

  // ======== 二　白い炉をすべる火（t1・ソルベリの町） ========
  // 炉の原画の局所座標で描く。炭の山は y -36〜-16、炉口のまん中は (0,-42)。
  const MOUTH=P.path('M-41-14V-46C-41-80 41-80 41-46V-14Z');
  const FIRE=['#ff6a2a','#ffb03a','#fff3b4'];
  // 白い炭に乗れず、氷の上のようにすべって口の外へ落ちる。u は 0〜1、dir は落ちる向き。
  function slip(c,t,u,dir,size){
    if(u<=0||u>=1)return;
    const pop=smooth(u/.1), run=clamp((u-.24)/.62), out=smooth((u-.84)/.16);
    const wobble=calm()?0:sin(u*46)*1.6*(1-run);
    const track=run<.62?[lerp(0,33,smooth(run/.62)),lerp(-31,-23,run/.62)]
      :[lerp(33,43,(run-.62)/.38),lerp(-23,-1,((run-.62)/.38)**1.7)];
    const x=dir*track[0]+wobble, y=track[1], h=size*(1.25*pop)*(1-.62*out), w=size*.74*(1-.42*out);
    c.save();c.globalAlpha*=1-out**2;
    // 火の色は表面に映るだけで、白い炭には残らない。
    at(c,x,y+1,[1,-.34],0,()=>{c.globalAlpha*=.34;V.flame(c,0,0,w,h*.9,t,dir,{calm:calm(),ink:0});});
    e(c,x,y+.5,w*.6,1.7,'#fffdf4cc');
    glow(c,x,y-h*.35,size*1.6,'#ffa14a',.5*pop*(1-out));
    at(c,x,y,1,-dir*.5*sin(run*PI)*(calm()?.5:1),()=>V.flame(c,0,0,w,h,t*1.25,dir*2,{calm:calm(),ink:.4}));
    if(u<.2)e(c,x,y-h*.4,size*(.5+u*5),size*(.5+u*5),null,P.a('#ffd27a',.8*(1-u/.2)),1.6);
    c.restore();
    // すべった跡は、ひと筋の光だけ。すぐ消える。
    if(run>.05&&out<1)p(c,'M'+dir*max(0,track[0]-20)+' '+(y+.5)+'L'+(x-dir*4)+' '+(y+.5),null,P.a('#ffffff',.55*(1-out)),1.4);
  }
  const wisp=(c,t,x,y,u)=>{if(u>0&&u<1)V.smoke(c,x,y,30+18*u,3.4,t,1,.5*sin(u*PI));};
  // 字のぬけた所。形は見せず、火の粉が寄っても何もつかめない空きだけを示す。
  function hollow(c,t,a){
    if(a<=0)return;
    at(c,0,-43,1,0,()=>{
      c.globalAlpha*=a;
      e(c,0,0,19,19,rg(c,0,0,2,19,'#4d4378','#6d649a88','#a9a3c400'));
      for(let i=0;i<7;i++){
        const r=i*PI*2/7+(calm()?0:t*.22);
        c.beginPath();c.arc(0,0,15,r,r+.5);c.strokeStyle='#faf6ff';c.lineWidth=2;c.stroke();
      }
      if(!calm())for(let i=0;i<5;i++){
        const u=(t*.42+i*.2)%1,r=i*2.4+u*1.5,d=27*(1-u);
        e(c,d*cos(r),d*sin(r)*.8,1.5*(1-u)+.4,1.5*(1-u)+.4,P.a('#e9e2ff',sin(u*PI)));
      }
    });
  }
  // 字がもとの場所に収まり、炭の中から火が起きる。
  function awaken(c,t,s){
    if(s<=0||s>=5)return;
    const settle=smooth(s/.55), heat=smooth((s-.3)/.55), burst=smooth((s-.72)/.2)*(1-smooth((s-2.7)/1.9)), fade=1-smooth((s-4)/1);
    c.save();c.clip(MOUTH);
    const r=6+62*heat;
    c.save();c.globalAlpha*=.75*heat*fade;e(c,0,-24,r,r*.72,rg(c,0,-24,1,r,'#fff3b0','#ff9a34','#ff5a1c00'));c.restore();
    c.restore();
    if(burst>0){
      glow(c,0,-52,210*burst,'#ff9136',.62*burst);glow(c,0,-60,110*burst,'#ffe08a',.55*burst);
      c.save();c.translate(0,3);c.scale(1,.2);glow(c,0,0,250*burst,'#ff8a35',.6*burst);c.restore();
      for(const [x,w,h,n] of [[-28,30,74,0],[28,30,70,4],[-14,38,112,1],[15,38,106,3],[0,44,146,2]])
        V.flame(c,x,-16,w*(.7+.3*burst),h*burst*(calm()?1:1+.07*sin(t*9+n*2)),t*1.5,n*1.9,{calm:calm(),ink:.45,cols:n===2?FIRE:undefined});
      if(!calm())V.sparks(c,0,-70,120,190*burst,t*1.6,26,5);
    }
    // 迎えいれられた字は、火のまん中に残って光り、炭へしずむ。
    const a=settle*(1-smooth((s-2.9)/1.2));
    if(a>0)at(c,0,lerp(-58,-45,settle),1,0,()=>{
      glow(c,0,0,40,'#fff0a0',.9*a);
      glyph(c,'ig',0,0,lerp(46,31,settle),'#7a2418',5.6,a);glyph(c,'ig',0,0,lerp(46,31,settle),'#fffbe0',2.9,a);
    });
  }
  const call=(who,action,seconds,mood)=>H.castArt.cue(get(who),action,seconds,mood);
  // ロッタの金づちの先から、ニルスの頭の上をこえて炉口へ飛ぶ小さな火の粉。
  function ember(c,forge,u){
    const who=get('lotta');
    if(u<=0||u>=1||!who)return;
    const body=G.body(who), to=H.objects.point(forge,[0,-30]);
    const q=k=>({x:lerp(body.cx-58,to.x,k),y:lerp(body.cy-34,to.y,k)-132*sin(k*PI)});
    for(let i=8;i>=0;i--){
      const d=q(max(0,u-i*.028)), r=4.2-i*.4;
      e(c,d.x,d.y,r*1.9,r*1.9,P.a('#ff7a2c',.3));e(c,d.x,d.y,r,r,i?'#ffb24e':'#fffbe2');
    }
    star(c,q(u).x,q(u).y,8,'#ffe7a0',u*5);
  }
  define('hearth',{
    beats:[['ready',.9],['first',3.5,800],['again',3.1],['gap',2],['rest',.9],['wake',5.2,820]],
    over:'wake',
    events:[
      ['ready',0,()=>feel('fin','normal',96)],
      ['first',0,()=>{call('lotta','cast',1.05,'brave');se('cast');}],
      ['first',.95,()=>se('fire')],['first',2.9,()=>{se('sizzle');feel('fin','think',96);}],
      ['again',.45,()=>{call('lotta','cast',.8,'worry');se('fire');}],['again',1.25,()=>{call('lotta','cast',.8,'worry');se('fire');}],
      ['again',2.7,()=>se('sizzle')],
      ['gap',.3,()=>{for(const id of ['lotta','nils'])feel(id,'think',96);}],
      ['rest',0,always(()=>{G.look();for(const id of ['lotta','nils'])feel(id,id==='lotta'?'worry':'calm');})],
      ['wake',.1,()=>se('light')],
      ['wake',.74,()=>{se('fire');se('thunder');if(!calm()){G.shake=9;G.flash=.3;}}],
      ['wake',5.1,always(()=>G.look())]
    ],
    camera:q=>{
      if(q.clock<q.plan.start.rest||since(q,'wake')>0&&since(q,'wake')<4.9)
        since(q,'wake')>=.7?frame(330,196,612,1000):frame(250,226,560,850);
    },
    paint:(c,q,t)=>{
      const forge=get('forge');
      if(!forge)return;
      const o=H.objects.point(forge,[0,0]), k=H.objects.point(forge,[1,0]).x-o.x;
      const s=since(q,'first'), a=since(q,'again'), slow=2.15;
      ember(c,forge,(s-.35)/.55);ember(c,forge,(a-.5)/.3);ember(c,forge,(a-1.3)/.3);
      at(c,o.x,o.y,k,0,()=>{
        if(!H.S.white.forge){
          hollow(c,t,ramp(q,'gap',.1,.9)*(1-ramp(q,'rest',0,.7)));
          slip(c,t,(s-.86)/slow,1,23);wisp(c,t,43,-4,(s-2.85)/.65);
          slip(c,t,(a-.78)/1.15,-1,19);slip(c,t,(a-1.58)/1.1,1,16);
          wisp(c,t,-43,-4,(a-1.86)/.7);wisp(c,t,43,-4,(a-2.55)/.55);
        }
        awaken(c,t,since(q,'wake'));
      });
    }
  });

  // ======== 三　ティルダの三本のひも（e1・祝宴） ========
  const cord=new Map([['fin','#f9c352'],['lotta','#ff6e73'],['nils','#8ce8ff']]);
  // もらった後は、第二章と同じひもを、同じ手首につけている。
  function wearing(id){
    const q=live('cords');
    if(q)return since(q,'tie')>=arrive[id];
    return H.S.bag.includes('ring');
  }
  const arrive={lotta:1.15,nils:1.5,fin:1.85};
  // 手で編んだ三つ編み。太さも目もそろわず、糸のはしが出ている。
  function braid(g,id,z=1){
    const col=cord.get(id), dark=P.mix(col,'#4b2344',.5), light=P.mix(col,'#fffdf0',.62);
    const shape={fin:[78,9,.5,0],lotta:[66,11.5,-1.2,2],nils:[92,8.2,1.4,5]}[id], [len,fat,bow,seed]=shape;
    const at2=u=>[bow*9*sin(u*PI)+3*sin(u*9+seed),(u-.5)*len];
    const wide=u=>fat*(1+.22*sin(u*13+seed*2)+.12*sin(u*29+seed));
    const n=Math.round(len/6.2);
    g.save();g.scale(z,z);g.lineCap=g.lineJoin='round';
    const spine=[];for(let i=0;i<=24;i++)spine.push(at2(i/24));
    line(g,spine.map(([x,y])=>[x+1.6,y+2.6]),'#2a173055',fat*1.9);
    // はしのほつれ糸。
    for(const s of [0,1])for(let i=-2;i<=2;i++){
      const [x,y]=at2(s), d=s?1:-1, l=9+4*sin(i*3+seed);
      const q='M'+x+' '+y+'q'+i*1.6+' '+d*l*.6+' '+(i*3.1+sin(seed+i)*2)+' '+d*(l+3);
      p(g,q,null,dark,3);p(g,q,null,i%2?light:col,1.7);
    }
    line(g,spine,dark,fat*1.75);line(g,spine,P.mix(col,dark,.35),fat*1.35);
    // 左右の束を交互に重ねる。上の目が次の目を半分だけ隠す。
    for(let i=0;i<n;i++){
      const u=(i+.5)/n,[x,y]=at2(u),w=wide(u),s=i%2?1:-1,a=at2(min(1,u+.03)),b=at2(max(0,u-.03));
      at(g,x,y,1,Math.atan2(a[1]-b[1],a[0]-b[0])-PI/2,()=>{
        at(g,s*w*.36,0,1,s*(.72+.2*sin(i*2+seed)),()=>{
          e(g,0,0,w*.8,w*.47,i%3===2?P.mix(col,'#ffffff',.2):col,dark,1.5);
          p(g,'M'+(-w*.46)+' '+(-w*.1)+'Q0 '+(-w*.34)+' '+w*.46+' '+(-w*.1),null,light,1.5);
        });
      });
    }
    // 編みはじめと編みおわりの、大きすぎる結び目。
    for(const s of [0,1]){
      const [x,y]=at2(s), r=s?fat*.86:fat*.72;
      e(g,x,y,r,r*.82,rg(g,x-2,y-2,1,r*1.3,light,col,dark),dark,1.8,.4);
      p(g,'M'+(x-r*.5)+' '+(y+1)+'q'+r*.5+' -4 '+r+' -1',null,dark,1.3);
    }
    // 一目とばして輪になった所。直さずに、そのまま編んである。
    if(id!=='fin'){
      const [x,y]=at2(id==='nils'?.36:.63);
      p(g,'M'+(x+fat*.6)+' '+(y-4)+'q9 1 5 7q-3 4-7 0',null,dark,3.6);p(g,'M'+(x+fat*.6)+' '+(y-4)+'q9 1 5 7q-3 4-7 0',null,col,2);
    }
    g.restore();
  }
  // 包み紙の内側の絵。さじを持つ祖父と、まだ顔を知らない二人をふくむ三人。
  function crayon(g){
    const s=(d,col,w=3)=>{p(g,d,null,col,w);};
    at(g,-66,2,1,0,()=>{
      s('M-15 27Q-17 3 0 1Q17 3 15 27','#5b79b8',4.4);e(g,0,-13,11.5,12.5,'#ffe2bd','#8f563f',2.2);
      s('M-9-6Q-10 7 0 9Q10 7 9-6','#b9b4c4',4);s('M-5-15l1 1M4-15l1 1','#5b3545',3);s('M-4-8Q0-4 4-8','#c14a4a',2);
      s('M14 9L25-4','#5b79b8',4);s('M25-4L29-19','#b58a3a',3);e(g,30,-25,5,7,'#ffe08a','#b58a3a',2.2,.25);
      s('M37-33l3-4M40-25l5 0M24-35l-1-5','#f2a03c',2);
    });
    const kid=(x,shirt,hair,tall)=>at(g,x,8,tall,0,()=>{
      s('M-8 20L0 0L8 20Z',shirt,4.6);e(g,0,-10,9,9.5,'#ffe2bd','#8f563f',2);if(hair)s(hair,'#8a5430',3.6);
      s('M-3-11l.6 .8M3-11l.6 .8','#5b3545',2.6);s('M-3-6Q0-3 3-6','#c14a4a',1.8);
    });
    s('M8 12Q17 7 25 12M44 12Q52 7 61 12','#8f563f',3);
    kid(0,'#e8606a',0,.97);kid(35,'#e8a92e','M-8-15Q-2-24 8-16',1);kid(70,'#4aa9d6',0,1.03);
    at(g,35,-28,.9,-.1,()=>p(g,'M0 8C-13-2-8-12 0-6C8-12 13-2 0 8Z','#f58a94','#c14a5a',2));
  }
  function envelope(g,k){
    at(g,-4,lerp(430,452,1-k),1,-.08,()=>{
      rr(g,-62,-40,124,80,4,lg(g,-60,-40,60,40,'#fffdf0','#f6e3c0'),rim,3);
      p(g,'M-60-37L0 8L60-37',null,'#c9a077',3);
      p(g,'M0 12C-13 2-8-9 0-3C8-9 13 2 0 12Z','#f07a80','#a33c4c',2.4);
    });
  }
  function letterPaper(g,hug,shake){
    at(g,shake*2.4,lerp(424,396,hug),1,lerp(-.05,.1,hug)+shake*.02,()=>{
      const d='M-70-92Q0-98 70-92L72 88Q0 96-71 88Z';
      p(g,d,lg(g,-60,-90,60,90,'#fffdf2','#fcf0d6','#efd9b2'),rim,3);
      // 裏から透ける、行のそろわない字。読める言葉にはしない。
      for(let i=0;i<8;i++){
        const y=-68+i*19,w=[30,104,96,70,100,84,98,40][i];
        p(g,'M-52 '+y+'q'+w*.12+' -5 '+w*.25+' 0t'+w*.25+' 1t'+w*.25+' -2t'+w*.25+' 1',null,'#7a6a8a88',3.4);
      }
      p(g,'M44 60C34 52 38 43 44 48C50 43 54 52 44 60Z','#f58a94');
    });
  }
  function parcel(g,open){
    const lift=smooth(open/.45), flap=smooth((open-.3)/.7);
    if(open<=0){
      at(g,0,498,1,.03,()=>{
        rr(g,-58,-36,116,72,7,lg(g,-50,-36,50,40,'#e9bd83','#c98f56','#a86d43'),ink,3);
        p(g,'M-58-8H58M-6-36V36',null,'#7c3a3a',6);p(g,'M-58-8H58M-6-36V36',null,'#f0705f',3.6);
        p(g,'M-6-8Q-32-32-28-10Q-22 2-6-8Q18-32 20-12Q16 2-6-8L-20 14M-6-8L10 16',null,'#7c3a3a',5.4);
        p(g,'M-6-8Q-32-32-28-10Q-22 2-6-8Q18-32 20-12Q16 2-6-8L-20 14M-6-8L10 16',null,'#ff8b74',3);
      });
      return;
    }
    const w=lerp(58,184,lift), up=lerp(36,84,lift), down=lerp(36,58,lift);
    at(g,0,492,1,0,()=>{
      // 手前へ垂れる折り返しに、内側の絵が見える。
      if(flap>0)at(g,0,down-3,[1,flap],0,()=>{
        p(g,'M'+(-w+16)+' 0L'+(-w+28)+' 82Q0 92 '+(w-26)+' 83L'+(w-16)+' 0Z',lg(g,0,0,0,90,'#f0c684','#ffe3a4'),ink,3);
        at(g,4,45,[1.28,1.18],0,()=>crayon(g));
      });
      p(g,'M'+(-w)+' '+(-up+6)+'Q'+(-w*.4)+' '+(-up-5)+' 0 '+(-up)+'Q'+w*.5+' '+(-up-4)+' '+w+' '+(-up+8)+'L'+(w-8)+' '+down+'Q0 '+(down+7)+' '+(-w+8)+' '+down+'Z',
        lg(g,-w,-up,w,down,'#fff3d2','#f0cd98','#dcae74'),ink,3);
      for(const s of [-1,1])p(g,'M'+s*w*.34+' '+(-up+3)+'L'+s*w*.3+' '+(down+1),null,'#b98a5788',2.4);
      p(g,'M'+(-w+6)+' -6H'+(w-6),null,'#b98a5766',2.2);
    });
  }
  const laid={lotta:[-104,0,-.2],fin:[0,-4,.1],nils:[104,2,.24]}, SIZE=1.62;
  function finHands(q){
    const held=ramp(q,'arrive',.1,.7), read=since(q,'read')>0, hug=ramp(q,'hug',.1,.7)*(1-ramp(q,'open',0,.5));
    const open=clamp(since(q,'open')/1.5), tie=since(q,'tie'), shut=smooth((tie-1.9)/.5), paper=1-ramp(q,'open',.05,.55);
    const shake=calm()||!read||since(q,'hug')>0?0:sin(G.t*23)*smooth(since(q,'read')/.6);
    return {
      arms:(a,o)=>{
        const k=held*(1-shut);
        o.nod+=(.7*(read?1:.5)*(1-hug)+.25*smooth(open)+.35*hug)*(1-shut);
        o.tilt+=.07*hug*(1-shut);
        const wide=smooth(open/.45);
        for(const m of a)reach(m,k,lerp(lerp(read?112:98,70,hug*paper),202,wide),lerp(lerp(read?454:482,420,hug*paper),486,wide),lerp(lerp(.95,1.5,hug*paper),.95,wide));
        showWrist(q,a,'fin');
      },
      held:g=>{
        if(held<.55||shut>.6)return;
        g.save();g.globalAlpha*=smooth((held-.55)/.3)*(1-smooth(shut/.6));
        parcel(g,open);
        // 広間の夜に沈まないよう、開いた包みにだけ灯りを受ける。
        if(open>0&&g===ctx)glow(g,0,520,330,'#ffb65a',.3*smooth(open));
        if(!read)envelope(g,held);
        else if(paper>0){g.save();g.globalAlpha*=paper;letterPaper(g,hug,shake);g.restore();}
        if(ctx===g){
          q.tray=spot(g,{x:0,y:486});q.mirror=Math.sign(g.getTransform().a);
        }
        if(open>.25)for(const id of cord.keys()){
          if(tie>arrive[id]-.72)continue;
          const u=smooth((since(q,'open')-.75-{lotta:0,fin:.5,nils:1}[id])/.5);
          if(u<=0)continue;
          const [x,y,turn]=laid[id];
          // 左から順に、ふわりと持ちあがって目立つ。反転した姿でも並びは舞台の左右に合わせる。
          at(g,x*(q.mirror||1),472+y-20*sin(min(1,u)*PI)*(calm()?0:1),u,(turn+(calm()?0:.05*sin(G.t*1.6+x)))*(q.mirror||1),()=>braid(g,id,SIZE));
        }
        g.restore();
      }
    };
  }
  // 受けとって、手首を胸の前へ上げて見せあう。
  function showWrist(q,a,id){
    const s=since(q,'tie'), k=smooth((s-arrive[id]-.05)/.45)*(1-ramp(q,'share',1.5,2.2));
    if(k>0)reach(a[1],k,70,372,2.55);
  }
  define('cords',{
    beats:[['arrive',1.1,700],['read',1.2],['hug',1.1],['open',3.9,500],['tie',2.5,1500],['share',2.3,1900]],
    over:'share',
    events:[
      ['arrive',0,()=>{feel('fin','wow');}],['arrive',.35,()=>se('page')],
      ['arrive',.7,()=>{for(const id of ['lotta','nils'])feel(id,id==='lotta'?'smile':'calm',430);}],
      ['read',.1,always(()=>{const l=get('lotta'),f=get('fin');if(l&&f)walk('lotta',f.x-88,566,620);})],
      ['hug',.1,always(()=>{
        const n=get('nils'),f=get('fin');
        if(n&&f){walk('nils',f.x+92,566,1500);feel('nils','calm');}
      })],
      ['open',.05,always(()=>{const n=get('nils');if(n){n.flip=1;n.look=.4;}for(const id of ['lotta','nils'])feel(id,'smile',get('fin')?.x);})],
      ['open',.1,()=>se('page')],
      ...[0,.5,1].map(d=>['open',.85+d,()=>se('tap')]),
      ['open',2.4,()=>{feel('lotta','wow',get('fin')?.x);feel('nils','wow',get('fin')?.x);feel('fin','happy');}],
      ...Object.entries(arrive).map(([id,d])=>['tie',d,q=>{
        const s=q.wrists[id];
        se('find');feel(id,id==='nils'?'shy':id==='lotta'?'laugh':'happy');
        if(s)X.burst('spark',s.x,s.y,7,{col:[cord.get(id),'#fff6c8'],v:70,r:6});
      }]),
      ['share',2.1,always(()=>{for(const [id,mood] of [['fin','smile'],['lotta','smile'],['nils','smile']])feel(id,mood);G.look();})]
    ],
    camera:q=>{
      const x=q.actor.x;
      if(since(q,'share')>=2)return;
      if(since(q,'open')<=0)frame(x-30,262,596,820);
      else{
        // 品物の知らせが右に出る。画面が狭いほど三人を左へ寄せて、顔と手首を隠さない。
        const aside=G.view.w<900?.17:G.view.w<1200?.14:.08;
        if(since(q,'tie')<=0)frame(x,308,562,500,aside);else frame(x,290,592,620,aside);
      }
    },
    play:(q,who)=>{
      const tie=since(q,'tie');
      if(who.id==='fin')return finHands(q);
      if(who.id!=='lotta'&&who.id!=='nils')return null;
      const out=smooth((tie-arrive[who.id]+1)/.45)*(1-smooth((tie-arrive[who.id]+.1)/.3)), lean=ramp(q,'open',.4,1.2)*(1-smooth(tie/.8));
      return {arms:(a,o)=>{
        o.nod+=.6*lean;o.tilt+=.05*lean;
        reach(a[1],out,168,452,-1.05);
        showWrist(q,a,who.id);
      }};
    },
    paint:(c,q)=>{
      // 紙の上から、差しだした手へ。受けとった手首で、いつもの大きさのひもになる。
      const tie=since(q,'tie');
      if(tie<0||!q.tray)return;
      for(const id of cord.keys()){
        const u=clamp((tie-arrive[id]+.72)/.72), to=q.wrists[id];
        if(u<=0||u>=1||!to)continue;
        const k=smooth(u), from=laid[id], x=q.tray.x+from[0]*q.tray.k, y=q.tray.y+(from[1]-8)*q.tray.k;
        at(c,lerp(x,to.x,k),lerp(y,to.y,k)-16*sin(k*PI),q.tray.k*lerp(SIZE,.42,k),from[2]+k*1.2,()=>braid(c,id));
      }
    }
  });

  // ---- 本編の描画へ差しこむ所 ----
  // 机は、うしろに立つロッタのすぐ後に描く。ロッタがいないときは全員の奥。
  const seated=()=>{const l=get('lotta');return l&&!l.gone&&!l.s.hid&&(l._tw?.y1??l.y)<TABLE.floor;};
  function after(c,who,t){
    if(who.id!=='lotta'||!tableHere())return;
    c.save();c.setTransform(G.matrix);desk(c,t);c.restore();
  }
  const behind=G.behind;
  G.behind=(c,t)=>{
    behind?.(c,t);
    ctx=c;
    tick(t);
    if(!tableHere())return;
    const s=papers();
    if(s){c.save();c.translate(TABLE.x,0);sheets(c,['floor'],s,t);c.restore();}
    if(!seated())desk(c,t);
  };
  // 部屋の暗さは、横長の画面の分だけかかる。縦に長い画面へ寄ると、その下の床だけが明るく残るので、
  // 寄らないときと同じ地の色でふさぐ。会話中は会話欄の下に隠れている。
  function footer(c){
    const {width,height}=c.canvas, top=Math.floor(width*113/200);
    if(G.cam.z<=1.002||height-top<2)return;
    c.save();c.setTransform(1,0,0,1,0,0);c.globalAlpha=1;c.fillStyle='#17223c';c.fillRect(0,top,width,height-top);c.restore();
  }
  const links=H.castArt.links;
  H.castArt.links=c=>{
    links?.(c);
    if(!act||!chapter())return;
    act.plan.paint?.(c,act,G.t);
    footer(c);
  };
  H.ch1Scenes={cue};
})(HV);
