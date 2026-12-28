/* このページにロードした Phase 2.10 の登録表と描画入口だけを拡張する。 */
window.Troupe=((M,P)=>{
  'use strict';
  const prior=M.ids.slice(), base=M.draw, oldName=M.name, oldCues=M.cues;
  const ids=[],book={};
  const teachers='normal smile happy laugh wow worry sad angry think brave relief tired calm pain sleepy';
  function add(id,actions,moods,signature,at){
    const list=actions.split(' ');
    book[id]={actions:list,moods:moods.split(' '),signature,at};
    M.actions[id]=list;
    M.ids.push(id);ids.push(id);
  }
  add('yorn','idle talk nod sky point lost think wow smile farewell',
    'normal smile happy wow brave worry sad think','lost',3.35);
  add('tilda','idle talk call sky point tiptoe wow laugh jump land',
    'normal smile happy laugh wow worry sad','jump',2.6);
  add('morten','idle talk listen eat explain point think wow admire laugh worry serious hit upside',
    teachers+' cry','eat',1.7);
  add('brun','idle talk order serious laugh tired ready point windup strike assess hit',
    teachers+' smug','strike',3.36);
  add('odile','idle talk speech survey spread count recount tilt wow worry smile farewell flame',
    'normal calm smile sad worry think wow brave','count',3.35);
  add('axel','idle talk smug comb cross taunt wow panic shy pout ready chant cast hit duel',
    teachers+' smug shy pout','comb',2.62);
  add('mogo','idle talk tilt bend gaze guard soil worry wow joy relief hit',
    'normal angry cry happy laugh pain sad smile think wow worry relief','guard',3.1);
  add('cow','idle chew look moo walk float land pal hit',
    'normal calm happy wow worry sleepy pain','float',3.5);
  add('mokujin','idle bow windup thrust hit sway stop finish',
    'normal brave wow happy sleepy','thrust',3.3);
  add('hokori','idle look shrink roll ram hit drift calm',
    'normal wow worry happy pain sleepy','ram',3.3);
  const names={cow:'牛',mokujin:'木人くん',hokori:'ホコリン'};
  M.name=id=>names[id]||Folio.data[id]?.name||oldName(id);
  const inherited={fin:'cast',lotta:'raise',nils:'page',uncle:'strike',borg:'point',hegel:'warn',shimi:'eat',shika:'bolt',yoroi:'guard'};
  const oldMoods=Object.keys(M.moods).filter(m=>m!=='auto');
  Object.assign(M.moods,{calm:'穏やか',cry:'泣く',pain:'痛み',sleepy:'眠気',smug:'得意げ',shy:'照れる',pout:'すねる'});
  Object.assign(M.labels,{
    nod:'うなずく',sky:'空を見上げる',lost:'言葉を探す',farewell:'見送る',call:'兄を呼ぶ',tiptoe:'背伸び',jump:'跳びはねる',
    listen:'生徒の話を聞く',explain:'指を立てて教える',admire:'感心する',serious:'真剣になる',upside:'逆さまの先生',
    order:'号令',assess:'生徒を評価する',speech:'演説する',survey:'見渡す',spread:'手を広げる',count:'塔を数える',
    recount:'数え直す',flame:'帽子を気にする',smug:'得意げに笑う',comb:'前髪をかき上げる',cross:'腕を組む',
    taunt:'挑発する',panic:'慌てる',shy:'照れる',pout:'悔しがる',duel:'決闘のあと',gaze:'芽を見つめる',soil:'土を調べる',
    relief:'ほっとする',chew:'反芻する',moo:'鳴く',pal:'手をなめる',thrust:'突き',sway:'ばねが揺れる',
    finish:'稽古の終わり',shrink:'すくむ',roll:'転がる',ram:'体当たり',drift:'風に乗る',special:'それぞれの見せ場'
  });
  const local={morten:{eat:'パンをかじって噛む',point:'黒板を示す'},brun:{point:'木剣で方向を示す',strike:'木剣を振って戻す'},
    mogo:{guard:'芽を包み込む'},tilda:{point:'浮いた牛を指す'},yorn:{point:'凧を指す'},cow:{look:'首を振る'},hokori:{calm:'鎮まって去る'}};
  const label=(id,a)=>local[id]?.[a]||M.labels[a]||a;
  const signature=id=>book[id]?.signature||inherited[id];
  const faces=id=>book[id]?.moods||(Atlas.data[id]?[]:prior.slice(0,3).includes(id)?Object.keys(M.moods).filter(m=>m!=='auto'):oldMoods);
  const cues={lost:{pause:3.35/6},jump:{leap:2.6/6},count:{six:3.35/6},comb:{touch:2.62/6},
    thrust:{windup:.3,contact:.55},ram:{windup:.3,contact:.55},guard:{protect:3.1/6},upside:{rotate:.63,land:.88}};
  M.cues=(id,a)=>id==='morten'&&a==='eat'?{bite:1.7/6}:book[id]&&cues[a]||oldCues(id,a);
  // 台本指定を失わないための近い演技。表情数には固有の描き分けだけを数える。
  const alias={pain:['worry','sad','wow'],cry:['sad','worry'],sleepy:['calm','think','sad'],smug:['smile','happy'],
    shy:['worry','smile'],pout:['angry','worry'],laugh:['happy','smile'],calm:['smile','think'],brave:['think','angry'],
    worry:['sad','wow'],angry:['brave','worry'],relief:['smile','happy'],sad:['worry','think'],happy:['smile','calm']};
  function moodOf(id,k){
    if(!k||k==='auto')return 'auto';
    const allowed=faces(id);
    return allowed.includes(k)?k:alias[k]?.find(q=>allowed.includes(q))||'wow';
  }
  const {smooth,clamp,wave}=Uniform;
  function draw(c,id,x,y,h,v={}){
    const strength=clamp(v.strength??1);
    const t=v.t??0, u=clamp(t/6),a=v.action||'idle';
    const k=clamp(v.amount??wave(u,.02,.19,.73,.975))*strength;
    // 牛・木人・綿毛のシルは蔓。共通エフェクトの頭花と重ねない。
    const opt={...v,raw:v.raw||v.vines,shadow:id==='hokori'&&v.level!==0?false:v.shadow,ownShadow:id==='hokori'&&v.shadow!==false,mood:moodOf(id,v.mood),strength,amount:k,flame:v.flame??false};
    if(id==='brun'&&v.face===1){opt.face=0;opt.look=v.look??.76;}
    if(v.state==='sleep')opt.talk=0;
    if(strength!==1){
      opt.float=(v.float??(a==='land'?1-smooth(u/.46):a==='float'||v.state==='float'?wave(u,.09,.31,.67,.89):0))*strength;
      // 中断で同じ術を繰り返さないよう、光跡は舞台の時計に任せる。
      if(a==='cast'||a==='bolt'||a==='fail')opt.raw=true;
      if(!strength)Object.assign(opt,{action:'idle',mood:'auto',talk:0,look:undefined,state:'none'});
    }
    const m=base(c,id,x,y,h,opt);
    m.events={...M.cues(id,m.o.action),end:1};
    if(!v.raw&&m.o.level&&k>0){
      const head=m.pts.head,eye=m.pts.eyes||head;
      if(v.state==='light'){
        c.save();c.globalAlpha*=k;
        P.glow(c,eye.x,eye.y,h*.38,'#ffda77',.34);
        for(let j=0;j<10;j++){
          const b=j*2.4+u*6.28;
          P.star(c,x+h*.31*Math.cos(b),y-h*(.64+.43*Math.sin(b)),h*(.007+.012*Math.sin(b*3)**2),'#ffe788');
        }
        c.restore();
      }
      if(v.state==='fire'&&id!=='odile'){
        c.save();c.globalAlpha*=k;
        for(let i=0;i<14;i++){
          const f=(u*5+i*.77)%1,px=x+Math.sin(i*4)*h*(.22+f*.09),py=y-h*(.13+.88*f);
          P.glow(c,px,py,h*.066,'#ff853d',.48*(1-f));
          P.e(c,px,py,h*.008,h*.024*(1-f),'#ffbf52','#b04729',.9,Math.sin(i));
        }
        c.restore();
      }
      if(v.state==='flower'&&v.vines){
        c.save();c.globalAlpha*=k;
        for(let i=0;i<5;i++)P.e(c,x+Math.sin(i*4)*h*.21,y-(.12+i*.092)*h,h*.034,h*.082,'#aaca59','#35593b',1.7,i%2?.8:-.8);
        c.restore();
      }
    }
    return m;
  }
  M.draw=draw;
  return {book,ids,prior,faces,signature,label,moodOf};
})(Motion,HV.pen);
