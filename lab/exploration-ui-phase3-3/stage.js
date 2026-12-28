/* 探索専用の Company。Rooms の静止三層、実体の状態、操作欄はそれぞれ別の所有者。
   本編の法則を再計算せず、最後の着弾前後の二姿から間を補う。単位は舞台1600×900、秒。 */
window.Company=((P,M,A,Props,Select)=>{
  'use strict';
  const {sin,PI,min,max,abs,pow}=Math;
  const {smooth,clamp}=Uniform;
  const {lerp,magic}=HV;
  const {at,p,e,glow,star,line}=P;
  const fixtures=new Map(),spare=P.canvas(1,1);
  let tint=null,targets=[],signs=[],launch=null;
  // 3.2.1の配置。描画とヴェルの着地点は同じ基本寸法を参照する。
  const plan={
    class:[
      ['broom','broom',1482,525,1.45],
      ['dragonbone','dragonbone',899,430,.93,'bench'],
      ['globe','globe',784,431,1.02,'bench'],
      ['teacup','teacup',1001,434,1.30,'bench'],
      ['jarfrog','jarfrog',1111,433,1,'bench'],
      ['stone','cstone',817,626,1.23],
      ['pot','pot',1054,622,1.25]
    ],
    library:[
      ['ladder','ladder',1496,520,1.66],
      ['dict','dict',805,445,1.54,'stand'],
      ['rlamp','rl1',666,452,1.23,'stand'],
      ['rlamp','rl2',944,452,1.23,'stand'],
      ['bookpile','lpile',747,642,1.12],
      ['bowl','bowl',974,633,1.48],
      ['chainbook','chainbook',1165,592,1]
    ]
  };
  const seedOf={...Props.seeds,broom:2,dragonbone:1,globe:1,ladder:2,dict:1,rlamp:1,bowl:1};
  function layout(room,size=145){
    const placed=plan[room].map(([kind,id,x,y,k,base])=>{
      const seed=seedOf[kind],d=HV.things[kind];
      const [w,h]=seed?A.size(kind):Props.dimensions[kind]||[d.w,d.h];
      return {kind,id,x,y,k,base,seed,w:w*k,h:h*k};
    });
    for(const [kind,x,y] of [['lotta',250,615],['fin',425,646],['nils',595,613],
        [room==='class'?'morten':'hegel',1320,598]]){
      const data=Folio.data[kind],h=183*size/100*data.scale;
      placed.push({kind,id:kind,x,y,actor:true,k:1,w:data.width*h/1000,h});
    }
    return placed;
  }

  function items(s){
    const all=[];
    for(const ref of layout(s.room,s.size)){
      const ent=s.game.ents.find(e=>e.id===ref.id);
      if(!ent||ent.gone||ent.ghost||(ref.actor?!s.people:!s.objects))continue;
      let from=ent,age=Infinity,last;
      const hits=s.cast?.hits||[];
      for(let i=hits.length-1;i>=0;--i){
        const shot=hits[i];
        if(s.t<shot.at)continue;
        last=shot.results.find(v=>v.id===ent.id);
        if(!last)continue;
        age=s.t-shot.at;
        from=shot.before.find(v=>v.id===ent.id)||ent;
        break;
      }
      const moving=from.x!==ent.x||from.y!==ent.y;
      const travel=smooth(age/.46),x=lerp(from.x,ent.x,travel),y=lerp(from.y,ent.y,travel);
      const mag=pow(1.46,ent.size-ent.size0);
      const scale=lerp(pow(1.46,from.size-ent.size0),mag,smooth(age/.36));
      const up=lerp(from.s.up,ent.s.up,smooth(age/.52));
      const k=ref.k*scale,h=ref.h*scale,w=ref.w*scale;
      // 鉢が最大に育っても、浮遊の上端で葉先が奥のカエルにかからない高さにする。
      const altitude=ref.actor?h*.27:ref.kind==='pot'?82-12*smooth((scale-1.46)/.66):82;
      const lift=(up>1?1+(up-1)*.57:up)*altitude*(1+.05*sin(2*s.t+x))
        +(moving?sin(PI*travel)*118:0);
      const it={...ref,e:ent,x,y,up,k,h,w,lift,mag,age,ev:last?.ev,rest:ent.s,veil:ent.s};
      if(it.seed){
        const a=A.resolve(it.kind,ent.s,{pale:!!ent.lost?.length});
        const o=it.options={state:a.state,up:a.up,lod:2,role:'target',mag,shadow:false,form:it.base?'table':''};
        it.rest=a.rest;it.veil=a.veil;
        if(it.ev==='melt'&&age<1.6)o.melt=age;
        if(it.kind==='dragonbone'&&ent.s.life)o.since=age;
      }
      all.push(it);
    }
    return all.sort((a,b)=>a.y-b.y);
  }

  // 天板の絵を部屋ごとに一度だけ作り、独立物の初期姿と混み合う部分の輪郭を用意する。
  function prepare(s,q=1){
    if(!s.objects)return;
    const prior=fixtures.get(s.room);
    if(!prior||prior.q!==q){
      if(prior)prior.cv.width=prior.cv.height=0;
      const stand=s.room==='library',w=stand?354:442,h=151;
      const cv=P.canvas(w*q,h*q),c=cv.getContext('2d');
      c.scale(q,q);c.translate(w/2,143);c.lineJoin=c.lineCap='round';
      Props.table(c,stand);
      fixtures.set(s.room,{cv,q,w,h,x:stand?805:946,y:stand?559:550});
    }
    const c=spare.getContext('2d');
    for(const it of items(s))if(it.options){
      c.setTransform(q*it.k,0,0,q*it.k,0,0);
      A.paint(c,it.kind,it.seed,it.options);
      Select.prepare(it);
    }
  }
  function clear(){
    for(const {cv} of fixtures.values())cv.width=cv.height=0;
    if(tint)tint.width=tint.height=0;
    tint=launch=null;targets=[];signs=[];fixtures.clear();Select.clear();
  }
  function stats(){
    let furniture=0;
    for(const {cv} of fixtures.values())furniture+=cv.width*cv.height*4;
    const {bytes:mask,scratch}=Select.stats();
    return {furniture,mask,objects:A.bank.bytes,scratch:scratch+4+(tint?tint.width*tint.height*4:0)};
  }
  function shadow(c,x,y,w,lift){
    const a=1-.7*clamp(lift/175),r=w*(.78+.22*a);
    at(c,x,y+1,[1,.14],0,()=>{
      c.globalAlpha*=a;
      e(c,0,0,r,r,P.rg(c,0,0,0,r,'#27112bc9','#43203163','#59362d00'));
    });
  }

  // みんなを毎回動かすと命中を見逃す。発見のある場面でだけ、少し遅れて一人が反応する。
  const witnesses={
    crack:['morten','admire'],steam:['nils','think'],freeze:['lotta','wow'],
    melt:['nils','smile'],flowerhead:['lotta','laugh'],sprout:['lotta','joy'],
    regain:['hegel','smile'],born:['lotta','wow'],bigzap:['nils','wow']
  };
  // フィンの「放つ」の合図は6秒中の54.5%。文が続く間は杖を下ろし切らない。
  const STEP=.6,FLIGHT=.38,HIT=.98,SHOT=HIT-FLIGHT;
  function pose(it,s){
    const {kind,e:{s:st},age,ev}=it,t=s.t;
    const o={action:'idle',clock:t,t:t%6,shadow:false,lod:2,level:2,
      look:kind==='fin'?-.65:kind==='lotta'||kind==='nils'?.58:-.62,
      face:kind==='fin'||kind==='morten'?1:0,float:clamp(it.up),altitude:0};
    const cast=s.cast;
    if(kind==='fin'&&cast){
      const dt=t-cast.at,last=SHOT+(cast.tokens.length-1)*STEP,release=6*M.cues('fin','cast').release;
      if(dt>=0&&dt<last+.75){
        const beat=((dt-SHOT)/STEP)%1;
        o.t=dt<SHOT?dt/SHOT*release:dt<last?release+.32*sin(beat*2*PI):lerp(release,6,(dt-last)/.75);
        o.action='cast';o.directed=true;o.mood='brave';
        return o;
      }
    }
    if(st.stone){o.t=o.clock=0;o.mood='wow';}
    else if(st.sleep){o.state='sleep';o.mood='sleepy';o.amount=1;}
    else if(age<1.06){
      const happy=kind==='lotta'?'laugh':kind==='morten'?'admire':kind==='fin'?'joy':'smile';
      const act=({scorch:'hit',zap:'hit',bigzap:'hit',ouch:'hit',slam:'hit',heal:happy,
        warm:happy,flowerhead:happy,regain:happy,refresh:happy,shine:happy,wet:kind==='hegel'?'warn':'wow'})[ev]||'wow';
      o.action=M.actions[kind].includes(act)?act:'wow';o.t=6*clamp(age/1.06);
    }else if(st.hurt||st.fire||st.shock)o.mood='pain';
    else if(cast?.hits.length&&cast.hits.length===cast.tokens.length){
      const hit=cast.hits.at(-1),delay=t-hit.at-.13;
      if(delay>0&&delay<1.35){
        const who=hit.results.find(r=>r.type==='success'&&witnesses[r.ev]&&!cast.ids.includes(witnesses[r.ev][0]));
        if(who&&witnesses[who.ev][0]===kind){
          o.action=witnesses[who.ev][1];o.t=6*delay/1.35;
        }
      }
    }
    if(it.up>0&&M.actions[kind].includes('float')){o.action='float';o.t=2.7+.3*sin(2*t);}
    if(st.flower&&!st.burnt&&!st.sleep){o.state='flower';o.amount=1;}
    return o;
  }

  function figure(c,it,t,raw=false){
    if(it.actor)return M.draw(c,it.kind,it.x,it.y-it.lift,it.h,raw?{...it.pose,raw:true}:it.pose);
    at(c,it.x,it.y-it.lift,it.k,0,()=>{
      if(it.options){
        A.paint(c,it.kind,it.seed,raw?{...it.options,cache:false}:it.options);
        A.live(c,it.kind,it.seed,{...it.options,t});
      }else Props.item(c,it,t);
    });
  }
  // 睡眠中の本や人物など、素材側で描かない状態色だけを1枚の作業面で重ねる。
  function body(c,it,t){
    const v=it.veil;
    const dye=v.stone&&!/\btera\b/.test(it.e.d.tags||'')?'#8e8ba4be':
      v.burnt?'#2019269e':v.dim?'#180f416e':v.soft?'#ffe0c658':'';
    if(!dye)return figure(c,it,t);
    if(!tint)tint=P.canvas(560,560);
    const g=tint.getContext('2d'),x=it.x,y=it.y-it.lift;
    const z=min(2,480/max(it.w*1.6,it.h*1.24)),dx=x-280/z,dy=y-472/z;
    g.save();g.clearRect(0,0,560,560);g.setTransform(z,0,0,z,-dx*z,-dy*z);
    g.lineJoin=g.lineCap='round';
    const model=figure(g,it,t);
    g.setTransform(1,0,0,1,0,0);g.globalCompositeOperation='source-atop';g.fillStyle=dye;
    g.fillRect(0,0,560,560);g.restore();c.drawImage(tint,dx,dy,560/z,560/z);
    return model;
  }

  function surface(c,it,t){
    const {kind,actor,w,h,rest:s,age}=it;
    const frosted=Impact321.frost(c,it,t);
    magic.surface(c,{kind,d:it.e.d,s:frosted?{...s,wet:0,ice:0}:s},w,h,t);
    if(s.fire&&!it.e.d.water&&!(s.stone&&!s.life)){
      const many=w>87?1:0;
      for(let i=-many;i<=many;i++){
        HV.beastArt.flame(c,i*w*.23,-h*(actor?.18:.4),(.64+.12*s.fire)*min(w/66,1.25),t+i);
      }
    }
    if(s.vine){
      at(c,0,0,[w/120,h/110],0,()=>{
        p(c,'M-51 1Q35-22 9-63Q-6-98 31-93',null,'#396132',4);
        for(let i=0;i<5;i++)at(c,3,-22-i*17,[i%2?1:-1,1],0,()=>{
          p(c,'M0 0Q7-28 31-20Q26-1 0 0Z','#9ad144','#28572c',1.8);
        });
      });
    }
    if(s.flower&&!s.burnt&&kind!=='pot'&&!actor&&age>0)
      P.flowers(c,-w*.33,w*.33,-h*1.19,-h*.92,['#fff9bd','#ff8a9d','#f8f7ff'],3,15,6*smooth(age/.46));
    if(s.cold&&!s.ice)glow(c,0,-h*.52,w*.89,'#62dbff',.45);
    if(s.shock){
      for(let j=0;j<3;j++)at(c,w*(j-1)*.4,-h*(.52+.28*sin(j*3+t*6)),.84,0,()=>{
        p(c,'M-4-13L10-13L2-2L9-2L-8 16L-3 3L-11 3Z','#fff9a3','#67326c',2);
      });
    }
    if(s.sleep&&!actor&&kind!=='chainbook'&&kind!=='jarfrog'){
      at(c,w*.33,-h*.94+sin(2*t)*4,.88,-.16,()=>{
        p(c,'M-7-16H7L-7 0H7',null,'#333263',7);
        p(c,'M-7-16H7L-7 0H7',null,'#f1e5ff',3.5);
      });
    }
    if(s.hurt&&!actor&&!it.options){
      const cut=[[w*-.1,h*-.64],[w*.06,h*-.49],[w*-.04,h*-.37],[w*.14,h*-.18]];
      line(c,cut,'#ffe4a788',6);line(c,cut,'#382238',3);
    }
  }

  // 影だけの姿も押せる。元の立ち姿を残さず、暗い輪と地面の星だけに判定を付ける。
  function shade(c,q,t){
    const r=q.w/2;
    e(c,q.x,q.y-q.h*.4,r,q.h*.4,'#231d4eb4','#9693e8',1.5);
    star(c,q.x,q.y-q.h*.4,6+1.8*sin(2*t),'#e4dffb');
  }
  function ring(c,it,t,to){
    const r=max(31,it.w*(it.actor?.5:.6)),col=to?'#80ffed':'#ffd474';
    at(c,it.x,it.y,[1,.23],0,()=>{
      e(c,0,0,r,r,col+'38','#371733bf',10);
      e(c,0,0,r,r,null,col,6);
      e(c,0,0,r-7,r-7,null,'#fffed6',2);
      c.rotate(-t*.47);
      c.setLineDash([r*.52,r*.2654]);
      e(c,0,0,r+7,r+7,null,'#fffbd7',3);
    });
    for(const dir of [-1,1])star(c,it.x+dir*r,it.y,6+sin(t*4),'#fffae2');
  }
  function badges(c,s){
    signs=[];
    if(!s.ui)return;
    for(const q of targets){
      const active=s.selected.includes(q.id),to=s.to===q.id,mark=active||to;
      if(!mark&&(!s.target||q.e.s.hid))continue;
      const x=q.x,y=max(30,q.y-q.h-(mark?30:21)+2.2*sin(s.t*3.6+x));
      const r=mark?18:12;
      signs.push({x,y,r,q});
      at(c,x,y,r/15,0,()=>{
        const halo=to?'#91fffa':mark?'#ffda68':'#fff3bf';
        if(mark){
          glow(c,0,0,38,halo,.42);
          p(c,'M-16-3L0 22L16-3Z',halo,'#402332',3);
        }
        e(c,0,-3,15,15,'#22203e','#302339',4);
        const jewel=mark&&!to?P.lg(c,-5,-17,7,10,'#fff7b1','#ffd46f','#bf6927'):
          P.lg(c,-5,-17,7,10,'#476599','#202045','#26163d');
        e(c,0,-3,15,15,jewel,halo,2.4);
        if(to){
          e(c,0,-3,7,7,null,halo,2);
          e(c,0,-3,3,3,'#fff2e0');
        }else{
          star(c,0,-3,mark?14:10,mark?'#402446':halo);
          star(c,0,-3,mark?8:6,'#fff',PI/4);
        }
      });
    }
  }
  function candidates(x,y,scale=1,touch=false,first=false){
    // 頭上の印そのものも押せる。補助半径は本体だけに使用し、印の近くにある小物を奪わない。
    const sign=signs.findLast(v=>(v.x-x)**2+(v.y-y-2)**2<=(v.r+1)**2);
    if(!sign)return Select.candidates(targets,x,y,scale,touch,first);
    const {id,name}=sign.q;
    const behind=first?[]:Select.candidates(targets,x,y,scale,touch).filter(a=>a.id!==id);
    return [{id,name,d:0},...behind];
  }
  const pick=(x,y,scale,touch)=>candidates(x,y,scale,touch,true)[0]?.id||null;

  // 同じ字は、札、フィンの杖先、着弾した場所に共通。ノンの時は紋章の回転も逆。
  function color(tok){
    if(tok.neg&&tok.w==='ig')return '#91f0ff';
    const hue=HV.WORDS[tok.w].hue;
    return P.mix(hue,tok.neg?'#ded3ff':'#fffbe7',tok.neg?.65:.31);
  }
  function arc(c,tip,q,v,col,n,j){
    const endX=q.x,endY=q.y-q.h*.54,dx=endX-tip.x,dy=endY-tip.y;
    const height=(dx>125&&dy>40?58:min(83,abs(dx)*.26+18))+j%3*9;
    const route=f=>[tip.x+dx*f,tip.y+dy*f-height*sin(PI*f)];
    const path=Array.from({length:16},(_,i)=>route(max(0,v-(15-i)*.045)));
    const [x,y]=path.at(-1);
    c.save();
    if(n>5)c.globalAlpha=.75;
    line(c,path,'#3114418c',n>5?7:13);
    line(c,path,col,n>5?5:9);
    line(c,path,'#fffdf0',n>5?2:3.7);
    glow(c,x,y,49,col,.9);star(c,x,y,16,'white',v*5);
    if(n<=5)for(let i=2;i<14;i+=3)star(c,path[i][0],path[i][1]+12*sin(v*10+i),i*.51,col);
    c.restore();
  }
  function effect(c,r,q,t,count){
    const {tok,ev,type}=r;
    const x=q.x,y=q.y,h=min(200,q.h),col=color(tok);
    c.save();
    if(count>5)c.globalAlpha=.78;
    if(!Impact321.draw(c,q.item,ev,t)&&t<.75){
      const kind=(type==='same'?'dust':type==='resist'||type==='miss'?'fail':({
        bloom:'seed',vines:'seed',moss:'seed',sprout:'seed',flowerhead:'seed',
        float:'gust',higher:'gust',grow:'gust',fly:'gust',spin:'gust',dreamfloat:'gust',
        heal:'heal',regain:'heal',mend:'heal',refresh:'heal',pal:'heal',born:'heal',
        zap:'strike',bigzap:'strike',shatter:'strike',smash:'strike',crash:'strike',
        douse:'surf',wetwake:'surf',drink:'surf',splash:'surf',burstice:'frost'
      })[ev]||'dust');
      if(t<.52)magic.seal(c,{x,y:y-h*.54,col,w:tok.w,neg:tok.neg,r:min(52,max(28,q.w*.48))},t/.52);
      magic.accentPaint(c,{kind,x,y,r:min(74,max(32,q.w*.56)),h},t/.75);
    }
    c.restore();
  }
  // 詠唱ボタンから集まる光は0.50秒時点の杖先へ。そこから出る光は各語の発射時点から始める。
  // ルフやヴェルが直前にフィンに当たった場合も、移動中の支点を時刻で再現する。
  function tipAt(s,i,tip){
    const {cast}=s;
    if(!launch||launch.i!==i||launch.size!==s.size){
      const frame={...s,t:cast.at+(i?i*STEP:.5)};
      const a=items(frame).find(it=>it.id==='fin');
      let point;
      if(a&&!a.e.s.hid){
        const sample={...pose(a,frame),raw:true};
        if(i)sample.t=6*M.cues('fin','cast').release;
        point=M.draw(spare.getContext('2d'),'fin',a.x,a.y-a.lift,a.h,sample).pts.tip;
      }
      launch={cast,i,size:s.size,point};
    }
    return launch.point||tip;
  }
  function magicDraw(c,s,tip){
    const {cast,t}=s;
    if(launch&&launch.cast!==cast)launch=null;
    if(!cast)return;
    const by=id=>targets.find(q=>q.id===id);
    const dt=t-cast.at;
    // 「杖を振り切った時点」のポーズを参照。先端が戻り始めても飛び出した文字は引き戻さない。
    const i=Math.floor(dt/STEP);
    const n=cast.ids.length;
    if(tip&&i>=0&&i<cast.tokens.length){
      const tok=cast.tokens[i],col=color(tok),u=dt-i*STEP;
      if(i===0||u>=FLIGHT){
        const pulse=clamp((SHOT-u)/(i?.22:.48));
        if(pulse<1){
          magic.seal(c,{...tip,w:tok.w,col,neg:tok.neg,r:38},pulse);
          if(tok.neg)P.glyph(c,'non',tip.x-29,tip.y-23,26,'#fffaf6',2.8,1-pulse);
        }
      }
    }
    if(tip&&i>=1&&i<=cast.tokens.length){
      const v=(dt-i*STEP)/FLIGHT;
      if(v>=0&&v<1){
        const origin=tipAt(s,i,tip);
        const col=color(cast.tokens[i-1]);
        cast.ids.forEach((id,j)=>{
          const q=by(id);
          if(q)arc(c,origin,q,v,col,n,j);
        });
      }
    }
    for(const hit of cast.hits){
      const age=t-hit.at;
      if(age<0||age>1.9)continue;
      for(const r of hit.results){
        const q=by(r.id);
        if(q)effect(c,r,q,age,n);
      }
    }
    if(tip&&i===0)return tipAt(s,0,tip);
  }

  function draw(c,s){
    const all=items(s),models=[];
    targets=[];
    c.save();c.lineJoin=c.lineCap='round';
    if(s.objects){
      const {x,y,w,h,cv}=fixtures.get(s.room);
      shadow(c,x,y,w*.58,0);c.drawImage(cv,x-w/2,y-143,w,h);
    }
    for(const it of all){
      if(!it.e.s.hid)shadow(c,it.x,it.y,it.actor?it.h*.31:it.w*.69,it.lift);
      if(s.ui&&(s.selected.includes(it.id)||s.to===it.id))ring(c,it,s.t,s.to===it.id);
    }
    let tip;
    for(const it of all){
      const {x,y,w,h,id,lift,e:ent}=it,top=y-lift,st=ent.s,name=s.game.name(id);
      let q;
      if(st.hid){
        const width=max(50,min(w*1.1,178));
        q={id,name,e:ent,item:{...it,options:null,actor:false,w:width,h:31,lift:0},x,y,w:width,h:31,ground:y};
        q.redraw=ctx=>shade(ctx,q,s.t);
        shade(c,q,s.t);
        if(id==='fin')tip={x,y:y-13};
      }else{
        if(st.light||st.fire)glow(c,x,top-h*.48,w*.9+29,st.fire?'#ff8f33':'#ffec99',.4);
        if(it.actor)it.pose=pose(it,s);
        const model=body(c,it,s.t);
        if(model){
          models.push(model);
          if(id==='fin')tip=model.pts.tip;
        }
        at(c,x,top,1,0,()=>surface(c,it,s.t));
        const t=s.t;
        q={id,name,x,y:top,w,h,e:ent,ground:y,item:it,redraw:ctx=>figure(ctx,it,t,true)};
      }
      if(!ent.down&&!ent.noPick)targets.push(q);
    }
    const charge=magicDraw(c,s,tip);
    badges(c,s);
    c.restore();
    return {targets,models,moving:models.length,tip,charge};
  }
  // Rooms の演出対象枠は会話用。ここでは選択のしるしを使う。
  return {layout,draw,prepare,clear,pick,candidates,targets:()=>targets,stats,focus:()=>null};
})(HV.pen,Motion,ObjectArt,IndoorProps,Selection321);
