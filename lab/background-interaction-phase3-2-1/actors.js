/* 中庭と同じ足元の尺度。時刻と命令の履歴だけで芝居を再現できる。 */
window.Company=((P,L,M,A,R,Props)=>{
  'use strict';
  const {sin,cos,min,max,pow,abs,hypot}=Math;
  const {clamp,smooth,wave}=Uniform;
  // 旧実験机・書見台の支点を残し、D・Eの絵を各一度だけ登録する。
  const layout={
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
  const trio=[['lotta',250,615],['fin',425,646],['nils',595,613]];
  const faculty={class:['morten',1320,598],library:['hegel',1320,598]};
  const scripts={
    // js/story.js k1、l1、l2 と libfight から抜粋。表示時間は展示用に調整。
    class:{
      E:[18,[
        [0,'授業','morten','happy','さて、魔法とはなにか。……世界に、話しかけることだ。'],
        [3.2,'一行目','morten','think','ロッタ君。教科書の一行目を、読んでくれるかな。'],
        [6.7,'ロッタ','lotta','worry','えっ。……え、えーと。えーと……。『もえろ』？'],
        [10,'語順','lotta','brave','「言葉は、ならべた順に 聞かれる」！'],
        [13,'黒板','morten','smile','そのとおり。焼いてから ぬらすのと、ぬらしてから 焼くのでは、ちがうことが 起きる。']
      ]],
      I:[14,[
        [0,'実験','morten','happy','教室のものは、なにに 話しかけてもいい。言葉を ふたつならべて、おもしろいことを 起こしてごらん。失敗は、加点だ。'],
        [3.5,'詠唱','fin','brave','イグ・アク！'],
        [5.6,'焼く','',null,''],[6.45,'ぬらす','',null,''],
        [7.3,'石の変化','morten','laugh','石が割れた！ 焼けた石は、急に ぬらすと 割れる。だれに習った？ ……石に 習ったのか。すばらしい。'],
        [11.8,'次の番','lotta','laugh','いいなー！ つぎ、わたし！ わたしの番！']
      ]]
    },
    library:{
      E:[16,[
        [0,'しーっ','hegel','calm','………………しーーーっ。'],
        [2.8,'ロッタ','lotta','wow','まだ なにも 言ってないよ！？'],
        [5,'名乗り','hegel','calm','言うところでしたね。……ヘーゲルと申します。司書です。'],
        [8.2,'大辞典','hegel','sad','おとといの夜から、本が まっしろに なってゆくのです。四十七冊。いちばん 立派な 大辞典まで。'],
        [12.2,'最後の一枚','hegel','think','あなたが、字を読む一年生ですね。では、これを ごらんなさい。辞典から ぬけおちた、最後の一枚です。']
      ]],
      I:[17,[
        [0,'司書の頼み','hegel','calm','よい質問です。……ところで、わたくしは 氷が ほしい。本を 冷やすのに。'],
        [3.2,'詠唱','fin','brave','ノン・イグ！'],
        [5.3,'氷','',null,'きいん、と すんだ音がして、水が 光るかたまりに なった。'],
        [7.4,'正解','hegel','smile','……美しい。水から 熱をひく。正解です。'],
        [9.7,'物音','nils','worry','……棚の おくで、なにか、かじってる。'],
        [11.6,'紙魚','',null,'ぱたぱたぱた！ 紙魚と ホコリンが とびだした！'],
        [13.6,'大声','hegel','angry','図書館では、お静かに！！！！'],
        [15.6,'ロッタ','lotta','wow','いちばん うるさい！']
      ]]
    }
  };
  const story={
    class:[{at:3.5,ids:['cstone'],spell:'ig'},{at:4.35,ids:['cstone'],spell:'ak'}],
    library:[{at:3.2,ids:['bowl'],spell:'cold'}]
  };
  const events=s=>s.mode==='I'?story[s.room]:s.mode==='G'?s.fx?.history||[]:[];
  const script=s=>scripts[s.room]?.[s.mode];
  const duration=s=>script(s)?.[0]??(s.mode==='G'?max(9,(events(s).at(-1)?.at||0)+5):12);
  const marks=s=>(script(s)?.[1]||[]).map(q=>q.slice(0,2));
  function speech(s){
    const play=script(s);
    if(!play)return {speaker:'',line:'',talk:0,age:0};
    const [end,rows]=play,i=max(0,rows.findLastIndex(q=>s.t>=q[0]));
    const [start,,speaker,mood,line]=rows[i],age=s.t-start,d=(rows[i+1]?.[0]??end)-start;
    return {...M.speak(line,age/min(d*.76,max(1.04,line.length*.079))),speaker,mood,age,d};
  }
  function focus(s){
    if(!script(s))return null;
    const box=(name,x,y,w,h)=>({name,x,y,w,h});
    if(s.room==='class')return s.mode==='E'||s.t<3.5?box('黒板',605,170,405,158):box('石',770,556,96,82);
    if(s.mode==='E')return s.t>12.2?box('大辞典と最後の一枚',697,165,372,282):box('大辞典',697,333,216,114);
    if(s.t<11.6)return box('硝子の水鉢',910,530,128,103);
    const {x,y}=swim(s);
    return box('紙魚',x-144,y-129,288,151);
  }

  const DELTA=2.1,SHOT=1.635;
  const color={ruf:'#45ffe1',land:'#cf8bfb',ig:'#ff8f43',cold:'#95eeff',gran:'#c990ff',small:'#ba99fd',ak:'#46ccff',lumi:'#ffe356',sil:'#bdff88'};
  const token=k=>({w:k==='cold'?'ig':k==='land'?'ruf':k==='small'?'gran':k,neg:k==='cold'||k==='land'||k==='small'});
  function positions(s){
    const all=[];
    const put=(kind,id,x,y,k=1,base='',actor=false,near=false)=>{
      const def=HV.thing(kind,id,x,y,kind==='dict'?{lost:['non']}:{});
      const e=L.make(def,id);
      const seed=seedOf[kind],size=seed?A.size(kind):Props.dimensions[kind];
      const h=actor?(near?810:183*s.size/100)*Folio.data[kind].scale:(size?.[1]||def.h);
      const w=actor?Folio.data[kind].width*h/1000:(size?.[0]||def.w);
      all.push({kind,id,x,y,k,base,actor,near,e,w,h,seed,name:e.name,lift:0,age:Infinity,mag:1,up:0});
    };
    if(s.objects)for(const a of layout[s.room])put(...a);
    if(s.people){
      const people=s.mode==='E'?[['lotta',255,969],[faculty[s.room][0],1344,1060]]:
        [...trio,...(s.mode==='C'?[]:[faculty[s.room]])];
      if(s.mode==='F'&&s.room==='class'){
        people.splice(0,3,['lotta',312,615],['fin',439,646],['nils',570,613]);
        people.push(['pupilA',176,599],['pupilB',689,615]);
      }
      for(const [id,x,y] of people)put(id,id,x,y,1,'',true,s.mode==='E');
    }
    return all;
  }
  function cast(s){
    const id=s.selected[0];
    if(!positions(s).some(q=>q.id===id)||!Object.hasOwn(color,s.spell))return false;
    const history=(s.fx?.history||[]).filter(e=>e.at<=s.t);
    if(history.length&&s.t-history.at(-1).at<2.6)return false;
    s.fx={history:[...history,{at:s.t,ids:[id],spell:s.spell}]};
    return true;
  }
  const reset=s=>{s.fx={history:[]};};
  function scene(s){
    const items=positions(s),fire=[];
    for(const event of events(s)){
      if(s.t<event.at||!Object.hasOwn(color,event.spell))continue;
      const item=items.find(it=>it.id===event.ids[0]);
      if(!item)continue;
      const age=Math.round((s.t-event.at)*1e6)/1e6,word=token(event.spell);
      const launch={...event,age,item,word};
      fire.push(launch);
      if(age<DELTA)continue;
      const e=item.e;
      item.before=e.s.up;
      item.prevSize=e.size;
      launch.ev=L.apply(e,word);
      item.ev=launch.ev;
      launch.result=L.text(launch.ev,e,word);
      item.age=age-DELTA;
    }
    for(const it of items){
      const {e,age}=it;
      it.up=HV.lerp(it.before||0,e.s.up,smooth(age/.73));
      const ratio=v=>pow(1.46,v-e.size0);
      it.mag=ratio(e.size);
      it.k*=HV.lerp(ratio(it.prevSize??e.size0),it.mag,smooth(age/.43));
      it.w*=it.k;it.h*=it.k;
      it.lift=(it.up>1?1+(it.up-1)*.57:it.up)*(it.actor?it.h*.27:82)*(1+.05*sin(2*s.t+it.x));
      if(it.seed){
        const a=A.resolve(it.kind,e.s,{pale:!!e.lost?.length});
        it.options={state:a.state,up:a.up,lod:2,role:'target',mag:it.mag,shadow:false,form:it.base?'table':''};
        it.rest=a.rest;
        if(it.ev==='melt'&&it.age<1.6)it.options.melt=it.age;
        if(it.kind==='dragonbone'&&e.s.life)it.options.since=it.age;
      }
    }
    return {items,fire};
  }

  // Opus の石と小物は、現在の姿と次の着弾後の姿を場面に持つ。
  const furniture=new Map();
  function build(stand,q){
    const w=stand?354:442,h=151;
    const cv=P.canvas(Math.ceil(w*q),Math.ceil(h*q)),ctx=cv.getContext('2d');
    ctx.scale(q,q);ctx.translate(w/2,143);
    ctx.lineJoin=ctx.lineCap='round';
    Props.table(ctx,stand);
    return {cv,w,h};
  }
  function clear(){
    for(const {cv} of furniture.values())cv.width=cv.height=0;
    furniture.clear();Selection321.clear();
  }
  async function prepare(s,q=1){
    // 初登場でリグの初期化が集中しないよう、上演前に小さな画面で一度組む。
    if(s.room==='library'&&s.mode==='I'&&s.people&&s.t<=11.6){
      const ctx=P.canvas(64,40).getContext('2d');
      ctx.setTransform(.1,0,0,.1,-80,0);
      visitors(ctx,{...s,t:12.7},{models:[],moving:0});
    }
    if(!s.objects)return;

    const prior=furniture.get(s.room);
    if(!prior||prior.q!==q){
      if(prior)prior.cv.width=prior.cv.height=0;
      furniture.set(s.room,{...build(s.room==='library',q),q});
    }
    const dummy=P.canvas(1,1).getContext('2d');
    function warm(it){
      dummy.setTransform(q*it.k,0,0,q*it.k,0,0);
      A.paint(dummy,it.kind,it.seed,it.options);
      if(s.mode==='D'||s.mode==='G')Selection321.prepare(it);
    }
    const now=scene(s).items.filter(it=>it.options);
    now.forEach(warm);
    for(const event of events(s)){
      const t=event.at+DELTA+.44,id=event.ids[0];
      if(t>s.t&&now.some(it=>it.id===id))warm(scene({...s,t}).items.find(it=>it.id===id));
    }
  }
  function table(c,s){
    const stand=s.room==='library',x=stand?805:946,y=stand?559:550;
    shadow(c,x,y,stand?209:252,0);
    const img=furniture.get(s.room);
    if(img)c.drawImage(img.cv,x-img.w/2,y-143,img.w,img.h);
    else P.at(c,x,y,1,0,()=>Props.table(c,stand));
  }
  function shadow(c,x,y,w,lift){
    const a=1-.7*clamp(lift/175),r=w*(.78+.22*a);
    P.at(c,x,y+1,[1,.14],0,()=>{
      c.globalAlpha*=a;
      P.e(c,0,0,r,r,P.rg(c,0,0,0,r,'#27112bc9','#43203163','#59362d00'));
    });
  }
  function act(it,s,phrase,cast){
    const {kind,e,age}=it,t=s.t;
    const speaks=kind===phrase.speaker;
    const o={action:speaks?'talk':'idle',talk:speaks?phrase.talk:0,
      look:kind==='fin'?-.65:kind==='lotta'||kind==='nils'?.58:-.62,t:t%6,clock:t,
      shadow:false,lod:2,level:2,face:kind==='fin'?1:0,listen:speaks?0:.63*wave(phrase.age,.06,.28,.45,.8)};
    if(speaks)o.mood=phrase.mood==='calm'?'normal':phrase.mood;
    if(kind==='morten'){
      o.face=1;
      if(s.mode==='I'){
        const laugh=t>=7.3&&t<11.8;
        o.action=laugh?'laugh':t<3.5?'explain':t<7.3?'point':'admire';
        o.t=6*clamp(laugh?(t-7.3)/4.5:t<3.5?t/3.5:t<7.3?(t-3.5)/3.8:(t-11.8)/2.2);
      }else if(s.mode==='E'){
        o.action=t<3.2?'explain':t<6.7?'think':t<13?'listen':'point';o.t=6*clamp(phrase.age/phrase.d);
      }else if(age<1.4){o.action='wow';o.t=age*6/1.4;}
    }else if(kind==='fin'&&cast&&cast.age<(s.mode==='I'&&s.room==='class'?3.85:3)){
      o.action='cast';o.t=cast.age*2;
      if(s.mode==='I'&&s.room==='class')o.t-=2*HV.clamp(cast.age-SHOT,0,.85);
      o.directed=true;o.mood='brave';
    }else if(kind==='hegel'){
      if(s.mode==='I'&&t>=13.6){
        o.action='warn';o.t=min(6,(t-13.6)*1.9);
      }else if(s.mode==='E'&&t>8.2){
        o.action=t<12.2?'hug':'tilt';o.t=(t<12.2?t-8.2:t-12.2)*1.5;
      }else if(s.mode==='I'&&t>=7.4&&t<9.7){
        o.action='smile';o.t=(t-7.4)*2.6;
      }
    }else if(s.mode==='I'&&kind==='lotta'&&speaks){
      o.action=s.room==='class'?'laugh':'wow';o.t=phrase.age*6/phrase.d;
    }else if(s.mode==='I'&&kind==='nils'&&s.room==='class'&&t>=6.45&&t<9){
      o.action='wow';o.t=(t-6.45)*2.3;
    }else if(it.up>0&&M.actions[kind]?.includes('float')){
      o.action='float';o.t=2;
    }else if(age<1&&M.actions[kind]?.includes('wow')){
      o.action='wow';o.t=age*6;
    }
    if(e.s.flower){o.state='flower';o.amount=1;}
    // 上昇量の計算は接地影と共通。動作室には表情・手足のポーズを委ねる。
    o.float=clamp(it.up);o.altitude=0;
    return o;
  }
  function person(c,it,s,phrase,cast,res){
    const {kind,x,y,lift,h}=it,ground=y-lift,o=act(it,s,phrase,cast);
    it.pose=o;
    if(M.actions[kind]){
      res.models.push(M.draw(c,kind,x,ground,h,o));
      res.moving++;
    }else Folio.actor(c,kind,x,ground,h);
  }
  function swim(s){
    const t=s.t,p=s.mode==='F'?1:smooth((t-11.6)/1.05);
    // 右の小天球灯の下に尾を通し、主役の顔を回廊側の柱の前まで運ぶ。
    return {p,x:1006+38*(1-p)+16*sin(t*1.17),y:321-18*(1-p)+8*cos(t*2)};
  }
  function visitors(c,s,res){
    const t=s.t,{x,y,p}=swim(s);
    if(!p)return;
    c.save();
    c.globalAlpha*=p;
    const sizes=.62+.38*p;
    // 一瞬だけ翼と毛先の背後に薄い藍。柱や照明そのものの輝度は変えない。
    const shade=(x,y,r)=>P.e(c,x,y,r,r,P.rg(c,x,y,0,r,'#1b1b50aa','#25265570','#2d285400'));
    for(const [side,dx,py,h] of [[-1,14,163,72],[1,231,288,77]]){
      const px=x+dx+8*sin(t*2+side),gy=py+8*cos(t*1.65+side);
      shade(px,gy-42,h*1.15);
      res.models.push(M.draw(c,'hokori',px,gy,h*sizes,{
        action:side<0?'look':'shrink',t:s.mode==='F'?(t+side+6)%6:clamp((t-11.6)/5.4)*6,
        clock:t+side*.93,shadow:false,level:2,lod:2,face:side<0?1:0
      }));
      res.moving++;
    }
    shade(x,y-51,142);
    const model=M.draw(c,'shimi',x,y,113*sizes,{
      action:s.mode==='F'?'search':'approach',t:s.mode==='F'?t%6:6*clamp((t-11.6)/5.4),
      clock:t,shadow:false,level:2,lod:2
    });
    res.models.push(model);res.moving++;
    c.restore();
  }

  function marker(c,it,t){
    const {x,y,w,h,lift}=it;
    const top=max(30,y-lift-h-29+3*sin(t*4));
    const r=max(31,w*.61);
    P.at(c,x,y,[1,.22],0,()=>{
      P.e(c,0,0,r,r,'#ffb54832','#693227',7);
      P.e(c,0,0,r,r,null,'#fff8ac',4);
      c.setLineDash([r*.33,r*.14]);c.rotate(t*.53);
      P.e(c,0,0,r+7,r+7,null,'#fffce6',3);
    });
    P.at(c,x,top,1,0,()=>{
      P.p(c,'M-15-4L0 8 15-4 0 19Z','#ffce45',1,2.8);
      P.star(c,0,-6,12,'#45314a');P.star(c,0,-6,8,'#fffbea');
    });
  }
  function surface(c,it,t){
    const {kind,actor,w,h,e,age}=it,s=it.rest||e.s;
    const frosted=Impact321.frost(c,it,t);
    if(s.up||s.ice||s.wet||s.light)
      HV.magic.surface(c,{kind,d:e.d,s:frosted?{...s,ice:0,wet:0}:s},w,h,t);
    if(s.fire){
      if(e.d.water){
        for(let j=0;j<6;j++){
          const k=(t*.79+j/6)%1;
          P.e(c,w*.29*sin(j*15+k),-h*(.72+.58*k),9*k,16*k,'#fff9');
        }
      }else for(let j=-1;j<2;j++)HV.beastArt.flame(c,j*w*.23,-h*(actor?.18:.37),.81+.19*(s.fire-1),t+j);
    }
    if(s.vine){
      P.at(c,0,0,[w/120,h/110],0,()=>{
        P.p(c,'M-51 1Q35-22 9-63Q-6-98 31-93',null,'#396132',4);
        for(let i=0;i<5;i++)P.at(c,3,-22-i*17,[i%2?1:-1,1],0,()=>{
          P.p(c,'M0 0Q7-28 31-20Q26-1 0 0Z','#9ad144','#28572c',1.8);
        });
      });
    }
    if(s.flower&&!s.burnt&&kind!=='pot'&&(!actor||!M.actions[kind])){
      const u=smooth(age/.46);
      if(u>0)P.flowers(c,-w*.33,w*.33,-h*1.19,-h*.92,['#fff9bd','#ff8a9d','#f8f7ff'],3,15,6*u);
    }
    if(s.cold&&!s.ice)P.glow(c,0,-h*.52,w*.89,'#62dbff',.45);
  }
  // 見開きに残った一枚。選択用の辞典とは別に、その場面の間だけ見せる。
  function leaf(c,t){
    const u=smooth((t-12.2)/1.07);
    if(u<=0)return;
    P.at(c,805+180*u+6*sin(t*2),386-125*u,.51+.49*u,-.13+.07*sin(t*2.3),()=>{
      c.globalAlpha*=u;P.glow(c,0,0,143,'#fff2a0',.62);
      P.p(c,'M-67-80Q0-70 64-82L68 75Q15 85-66 76Z',P.lg(c,-69,0,65,0,'#ffd788','#ffffed','#ffeba7'),'#804827',2);
      P.rr(c,-58,-70,115,139,2,null,'#c28a48',1.3);
      for(const [k,y] of [['ruf',-30],['ak',27]]){
        P.glyph(c,k,-34,y,26,'#257483',2.1,1);
        P.glyph(c,'non',7,y,21,'#63447e',1.9,1);
        P.glyph(c,k,34,y,26,'#257483',2.1,1);
      }
      P.star(c,-58,69,6,'#fff5ce');P.star(c,58,-71,7,'#fff5ce');
    });
  }
  const dummy=P.canvas(1,1).getContext('2d');
  function spellwork(c,s,res,fire){
    const last=fire.at(-1);
    if(!last)return;
    res.results=last.result?[last.result]:[];
    if(s.mode==='I'||last.age<DELTA||s.selected.includes(last.item.id)&&s.spell===last.spell){
      res.message=last.result||Crew.spells[last.spell]+'！';
    }
    const fin=res.models.find(a=>a.o.id==='fin');

    // 画布を巻き戻したときも、発射時の杖先から出る。
    for(const spell of fire.slice(-2)){
      const {age,item,word,ev,at}=spell;
      if(age>DELTA+2.1)continue;
      const x=item.x,y=item.y-item.lift-item.h*.55,col=color[spell.spell];
      if(age<DELTA&&fin){
        if(age>.66&&age<SHOT){
          const k=wave(age,.66,1.23,1.53,SHOT);
          HV.magic.seal(c,{...fin.pts.tip,w:word.w,neg:word.neg,r:42,col},1-k);
        }
        if(age>=SHOT){
          const clock=at+SHOT;
          const a=M.draw(dummy,'fin',fin.x,fin.y,fin.h,{...fin.o,action:'cast',raw:true,t:SHOT*2,clock}).pts.tip;
          const v=(age-SHOT)/(DELTA-SHOT);
          // 教材を狙う弧は、杖先と実験机の間でニルスの顔や辞典を横切らない。
          const arc=x>a.x+125&&y>a.y+40?58:min(73,abs(x-a.x)*.22);
          const point=f=>[HV.lerp(a.x,x,f),HV.lerp(a.y,y,f)-arc*sin(f*Math.PI)];
          const trail=Array.from({length:18},(_,i)=>point(max(0,v-(17-i)*.044)));
          const [tx,ty]=trail.at(-1);
          P.line(c,trail,'#34164a96',14);P.line(c,trail,col,10);P.line(c,trail,'#fffbee',4);
          P.glow(c,tx,ty,57,col,.9);P.star(c,tx,ty,19,'white',v*5);
          for(let j=2;j<15;j+=3)P.star(c,trail[j][0],trail[j][1]+13*sin(v*10+j),j*.51,col);
        }
      }else if(age>=DELTA){
        const k=age-DELTA;
        if(Impact321.draw(c,item,ev,k)||k>=1.05)continue;
        const kind=L.EV[ev]?.bad?'fail':({
          sprout:'surf',sizzle:'surf',
          crack:'strike',bloom:'seed',vines:'seed',float:'gust',higher:'gust',grow:'gust'
        })[ev]||'dust';
        if(k<.6)HV.magic.seal(c,{x,y,col,w:word.w,neg:word.neg,r:49},k/.6);
        HV.magic.accentPaint(c,{kind,x,y,r:62,h:min(200,item.h)},k/1.05);
      }
    }
  }
  let targets=[];
  const candidates=(x,y,scale=1,touch=false)=>Selection321.candidates(targets,x,y,scale,touch);
  const pick=(x,y,scale=1,touch=false)=>Selection321.candidates(targets,x,y,scale,touch,true)[0]?.id||null;
  function shape(c,it,t,testing=false){
    const {kind,seed,options:o}=it;
    if(!o)return Props.item(c,it,t);
    A.paint(c,kind,seed,testing?{...o,cache:false}:o);
    A.live(c,kind,seed,{...o,t});
  }
  function draw(c,s){
    const {items,fire}=scene(s),phrase=speech(s),res={models:[],targets:[],moving:0,
      speaker:phrase.speaker,line:phrase.line,message:'',results:[]};
    const cast=s.mode==='I'?fire[0]:fire.at(-1);
    targets=res.targets;
    c.save();
    c.lineCap=c.lineJoin='round';

    const active=s.ui&&['D','G'].includes(s.mode);
    const tagged=it=>active&&s.selected?.includes(it.id);
    if(s.objects)table(c,s);
    items.sort((a,b)=>a.y-b.y);
    for(const it of items){
      const {x,y,actor,w,h,lift}=it;
      if(!it.near)shadow(c,x,y,actor?h*.31:w*.69,lift);
      if(tagged(it))marker(c,it,s.t);
    }
    for(const it of items){
      const {x,y,w,h,k,id,e,lift,name}=it,top=y-lift,st=e.s;
      if(st.light||st.fire)P.glow(c,x,top-h*.5,w*.91+29,st.fire?'#ff8f33':'#ffec99',.44);
      if(it.actor)person(c,it,s,phrase,cast,res);
      else P.at(c,x,top,k,0,()=>shape(c,it,s.t));
      P.at(c,x,top,1,0,()=>surface(c,it,s.t));
      const t=s.t;
      targets.push({id,name,x,y:top,w,h,e,ground:y,item:it,redraw:ctx=>{
        if(!it.actor)P.at(ctx,x,top,k,0,()=>shape(ctx,it,t,true));
        else if(M.actions[it.kind])M.draw(ctx,it.kind,x,top,h,{...it.pose,raw:true});
        else Folio.actor(ctx,it.kind,x,top,h);
      }});
    }
    if(active&&s.target){
      for(const q of targets){
        if(q.item.actor||s.selected.includes(q.id))continue;
        const y=Math.max(35,q.y-q.h-15);
        P.e(c,q.x,y,12,12,'#15334ccc','#ffc866',2);
        P.star(c,q.x,y,9,'#fff7ae');
      }
    }
    if(s.room==='library'){
      if(s.people&&(s.mode==='F'||s.mode==='I'&&s.t>11.6))visitors(c,s,res);
      if(s.objects&&s.mode==='E')leaf(c,s.t);
    }
    spellwork(c,s,res,fire);
    c.restore();
    return res;
  }
  return {draw,pick,candidates,prepare,cast,reset,duration,marks,focus,clear};
})(HV.pen,HV.laws,Motion,ObjectArt,RenderBench,IndoorProps);
