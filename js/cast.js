/* 第一章の配役。進行・保存に触れず、舞台から渡される時刻と役の状態を演技に翻訳する。
 * 足元原点。向き・遠近・浮遊の高さ・装飾効果は舞台、骨格と接点はこの層で一度だけ扱う。 */
HV.castArt = (() => {
  'use strict';
  const heroes = new Set(Folio.chapter);
  const height = {
    mokujin:180, hokori:72, shimi:79, usagi:125, kaeru:96, kabu:91, dake:146,
    hino:126, mogu:116, shika:324, yoroi:246, kage:165, cow:166, sheep:97,
    cat:57, owl:82, birds:56, jarfrog:74, lion:162, portrait:159, chainbook:118,
    scarecrow:201, door:263, libra:384
  };
  const key = e => e.kind === 'stonecat' ? 'cat' : (HV.S.ch === 2 && heroes.has(e.d?.art) ? e.d.art : e.kind);
  const winter = e => HV.S.ch === 2 && HV.winter?.actor?.(e);
  const has = e => !!winter(e) || heroes.has(key(e)) || Object.hasOwn(height,key(e));
  const {sin,cos,PI,abs,min,max} = Math;
  const {smooth,clamp} = Uniform;
  const memory = new WeakMap();
  // 2.11 劇場の演目と件数は当時のまま。本編だけに駆け寄りを登録。
  for (const id of ['yorn','axel']) Motion.actions[id]=[...Motion.actions[id],'walk'];

  // 状態の判定は既にゲーム側が行っている。同じ絵を使う二個体も同一視しない。
  function variant(id,e) {
    const s = e.s || {};
    switch (id) {
      case 'cat': return s.stone ? 'stone' : s.sleep ? 'base' : 'awake';
      case 'owl': case 'sheep': return s.sleep ? 'sleep' : 'base';
      case 'jarfrog': case 'chainbook': return s.sleep ? 'base' : 'awake';
      case 'scarecrow': return e.lost?.length ? 'lost' : s.life ? 'life' : 'base';
      case 'door': return e.open ? 'open' : s.sleep ? 'base' : 'awake';
      case 'portrait': return s.life || e.talk || HV.world?.get('fin')?.x<e.x ? 'watch' : 'base';
      case 'lion': return !s.stone ? 'living' : s.sleep ? 'base' : 'awake';
      case 'kaeru': return s.wet ? 'wet' : 'base';
      case 'dake': return !s.light || s.sleep || e.calmed ? 'dark' : 'base';
      case 'hino': return !s.fire ? 'cold' : s.fire >= 2 ? 'warm' : 'base';
      case 'mogu': return s.up || !s.stone ? 'bare' : 'base';
      case 'libra': return e.m?.fed || e.mood==='calm' || e.gone==='calm' ||
        HV.S.ch===2 && HV.world?.place==='library' && !HV.world.fighting && e.mood!=='sad' && !s.hurt ||
        e.calmed && !s.hurt && e.mood!=='sad' ? 'calm' : 'base';
      default: return 'base';
    }
  }
  function dim(e) {
    const a = winter(e); if (a) return [a.w,a.h];
    const id = key(e);
    if (heroes.has(id)) {
      const d = Folio.data[id], h = 265 * d.scale;
      return [h*d.width/1000, h];
    }
    const state = variant(id,e), b = Atlas.bounds(id,state);
    const h = id === 'cat' && state !== 'base' ? 104 : height[id];
    return [h*b.width/b.height,h];
  }

  // 台詞の手掛かりは姿勢にだけ使う。同一の役でも、何を言ったかで仕草を変える。
  const direction = {
    fin: [[/なぜ|もしか|たぶん|考|だろう|……？/,'think'], [/どうし|平気|ごめん/,'worry'], [/やった|できた/,'joy']],
    lotta: [[/はは|あは|笑/,'laugh'], [/ハンマー|たた|まかせ/,'raise'], [/うれし|やった|すごい/,'joy']],
    nils: [[/さっきも言い|ひとつだけじゃ/,'tired'], [/ならべた順|ノン・アク|本なら/,'study'], [/辞典|本に|書いて|読む|文字/,'page'], [/つまり|おそらく|法則|そうか/,'think'], [/ぼくの|この本/,'hug']],
    yorn: [[/なんじゃった|思い出せ|ひらひら/,'lost'], [/行って|行っといで|元気で|気をつけ/,'farewell'], [/空|凧/,'point'], [/ほう|そうじゃ/,'nod']],
    tilda: [[/牛|ういて|浮い/,'point'], [/おにい|兄ちゃん/,'call'], [/やった|わあ/,'jump']],
    morten: [[/もぐ|むぐ|パンを食/,'eat'], [/よろしい|みごと|正解|そのとおり/,'admire'], [/見て|この石|黒板|目の前|そこ/,'point'], [/ことば|言葉|魔法|ウル語|文字/,'explain']],
    odile: [[/ようこそ|三人だ/,'spread'], [/この学院で|全員、中庭/,'survey'], [/新入生の数|教師全員/,'speech'], [/ぽた|……なぜか/,'tilt'], [/数え|もう一度|おや|はて/,'recount'], [/一、|二百|ひとつ|六つ|六本/,'count'], [/行きなさい|帰りなさい|頼みます/,'farewell'], [/入学|みなさん|諸君/,'speech'], [/帽子|火が|あたたか/,'flame']],
    brun: [[/実技だ|身がまえ/,'ready'], [/おさらい/,'windup'], [/さあ、はじめ/,'strike'], [/いつからいた/,'tired'], [/はじめ|かまえ|構え|勝負/,'order'], [/よろし|よくや|合格/,'assess'], [/相手|あれ|木人|行き先/,'point']],
    axel: [[/ぼくの……前髪/,'duel'], [/一対一|湿度/,'cross'], [/光栄|またいつでも/,'smug'], [/このぼく|当然|ふん|前髪/,'comb'], [/勝負|負け|君なんか/,'taunt'], [/ごめん|すまな/,'duel']],
    mogo: [[/腰を/,'bend'], [/つやつや|三本ぴったり|にぎやかな夕方/,'relief'], [/……む？/,'tilt'], [/大カブさま/,'gaze'], [/土|根っこ/,'soil'], [/芽|苗|この子/,'guard'], [/花が|よかった/,'joy']],
    uncle: [[/言える、言える/,'raise'], [/鍛|ハンマー/,'strike'], [/まかせ|おれ/,'chest']],
    borg: [[/ローブ|おまけ/,'pocket'], [/ネコ|ミケ/,'bend'], [/ありがとう|いらっしゃ/,'bow'], [/道具|これを/,'point']],
    hegel: [[/よい質問|あの本ですか/,'tilt'], [/しー|静か|しずか|だめ|禁/,'warn'], [/大辞典|大切/,'hug']]
  };
  function gesture(id,line,mood) {
    const a = direction[id]?.find(([re])=>re.test(line))?.[1];
    if (a) return a;
    const list = Motion.actions[id] || [];
    const m = ({happy:'joy',cry:'worry',smug:'comb',pain:'hit',brave:'serious',sad:'worry'})[mood] || mood;
    if (m && list.includes(m)) return m;
    if (m === 'joy' && list.includes('laugh')) return 'laugh';
    return id === 'cow' ? 'moo' : 'talk';
  }
  // 行の途中で早送りしても予約を残さない。背景の聞き手には短く、一度だけ反応させる。
  function cue(e,action,seconds=1.25,mood,delay=0) {
    if (!e || e.gone || e.down) return;
    const m = memory.get(e) || {};
    m.cue = {action,seconds,mood,start:HV.stage.t+delay};
    memory.set(e,m);
  }
  function line(speaker,words) {
    const get=HV.world.get, text=words.replace(/\s/g,'');
    const listen=(id,action,seconds,mood)=>cue(get(id),action,seconds,mood);
    // 直前の聞き手が話し始めたら、反応の続きを打ち切って話者の仕草へ。
    const m=memory.get(get(speaker));
    if (m) m.cue=null;
    if (speaker==='yorn' && text.includes('ひらひら')) {
      listen('tilda','sky',1.9); listen('fin','look',1.7);
    } else if (speaker==='fin' && text.includes('凧だよ')) {
      listen('yorn','sky',1.25); listen('tilda','tiptoe',1.2);
    } else if (speaker==='lotta' && text.includes('もえろ』？')) {
      listen('morten','listen',1.55); listen('nils','study',2.6);
    } else if (speaker==='nils' && text.includes('ならべた順')) {
      listen('lotta','wow',1,'wow');
    } else if (speaker==='fin' && text.includes('もどせるんだ')) {
      listen('lotta','joy',1.4,'happy');
    } else if (speaker==='nils' && text.includes('棚のおく')) {
      listen('hegel','look',1.5);
    } else if (speaker==='brun' && text.includes('実技だ')) {
      listen('lotta','ready',1.55,'brave');
    } else if (speaker==='odile' && text.includes('ようこそ')) {
      listen('morten','serious',1.6);
    } else if (speaker==='fin' && text.includes('ぼくが、魔法学院に')) {
      listen('morten','listen',1.3);
    } else if (!speaker && text.includes('三代ぶんの炎')) {
      listen('uncle','ready',1.35); listen('lotta','wow',1.25,'wow');
    }
  }
  // 戦闘開始と同時に構える。行動を入力したら詠唱・被弾を優先する。
  function opening(ents) {
    for (const e of ents) {
      switch(e.kind) {
        case 'fin': cue(e,'ready',1.25,'brave'); break;
        case 'lotta': cue(e,'ready',1.48,'brave',.08); break;
        case 'axel': cue(e,'comb',1.55,'smug'); break;
        case 'yoroi': case 'shika': cue(e,'alert',1.25); break;
      }
    }
  }
  // 受け手の反応は、実際に起きた出来事から選ぶ。状態の付け外し・成否には触れない。
  function react(e,event) {
    if (!e || !has(e) || e.gone || e.down) return;
    const id=key(e), m=memory.get(e)||{};
    memory.set(e,m);
    switch (event) {
      case 'wet': case 'splash': case 'wetwake': case 'sizzle':
      case 'scorch': case 'blaze': case 'zap': case 'bigzap':
        m.hit=HV.stage.t;
        if (id==='axel') cue(e,'panic',1.1,'worry');
        else if (id==='hokori') cue(e,'shrink',.78);
        else if (id==='odile') cue(e,'tilt',1.1,'calm');
        else if (id==='lotta' && event==='scorch') cue(e,'laugh',.92,'laugh');
        else if (heroes.has(id)) {
          const zap=event==='zap'||event==='bigzap';
          cue(e,zap || !Motion.actions[id]?.includes('wow') ? 'hit':'wow',zap?.48:.67,zap?'pain':'wow');
        }
        break;
      case 'heal': case 'refresh': case 'wake': case 'unstone': case 'melt': case 'dry':
        if (heroes.has(id)) cue(e,({fin:'joy',lotta:'joy',nils:'smile',mogo:'relief',morten:'admire'})[id]||'talk',.94,'smile');
        break;
      case 'shrink': if(id==='hokori') cue(e,'shrink',.76); break;
      case 'pal': if (id==='cow') cue(e,'pal',1.2); break;
    }
  }
  function result(fin,events) {
    if(!events.length || fin?.down) return;
    if(events.every(r=>HV.laws.EV[r.ev]?.bad)) cue(fin,'fail',.62,'worry',.02);
    else if(events.some(r=>r.ev==='regain')) cue(fin,'joy',1.15,'happy',.25);
  }
  const attacks = {mokujin:'thrust', hokori:'ram', shimi:'eat', shika:'bolt', yoroi:'strike',
    lotta:'raise', nils:'cast', fin:'cast', brun:'strike', uncle:'strike', axel:'cast'};
  function performanceOf(e,id,t) {
    const s=e.s || {}, calm=!!(e.calmed || e.gone === 'calm');
    const frozen=!!(s.ice || (s.stone && !/tera/.test(e.d?.tags || '')));
    const m=memory.get(e) || {};
    memory.set(e,m);
    // 同種の群れも個体ごとに呼吸とまばたきの位相をずらす。
    const n=m.seed??=(e.no || e.seed || [...(e.id || id)].reduce((q,ch)=>(q*7+ch.charCodeAt(0))%43,0));
    let mood=e.down ? 'pain' : s.sleep ? 'sleepy' : e.temp && e.tempT>t ? e.temp :
      s.shock || frozen ? 'wow' : s.fire && id!=='odile' && heroes.has(id) ? 'pain' :
      e.talk && e.mood ? e.mood :
      s.up && heroes.has(id) ? id==='lotta' ? 'laugh' : id==='nils' ? 'worry' : 'wow' :
      e.mood || (heroes.has(id) ? 'normal' : 'auto');
    const history=HV.ui?.history, line=history?.at(-1);
    // 詠唱後のひとことも口と仕草を連動。進行用の e.talk は書き換えない。
    const remark=e.name && e.tempT>t && m.temp!==e.tempT && !e.talk && !e.cast &&
      history?.slice(-3).reverse().find(q=>q[0]===e.name);
    m.temp=e.tempT;
    if (remark || e.talk && (!m.speaking || m.line !== line)) {
      m.line=remark || line; m.lineTime=t;
      const text=(m.line?.[1] || '').replace(/\s/g,'');
      m.gesture=gesture(id,text,mood);
      m.muttering=remark ? min(1.27,text.length*.071) : 0;
    }
    const speaking=t-(m.lineTime??-Infinity);
    if (e.down && m.fell===undefined) m.fell=t;
    if (!e.down) m.fell=undefined;
    const fall=e.down ? smooth((t-m.fell)/(HV.opts?.calm?.16:.34)) : 0;
    if (s.up && !m.air) m.rise=t;
    if (m.air && !s.up) m.land=t;
    if (e.act && !m.act) m.attack=t;
    if (e._sh>0 && e._sh>(m.sh || 0)) m.hit=t;
    if (calm && !m.calm) m.end=t;
    if (!e.cast && m.cast) m.release=t;
    m.air=!!s.up; m.act=e.act; m.cast=e.cast; m.sh=e._sh || 0;
    m.speaking=!!e.talk; m.calm=calm;
    const clock=frozen || e.down ? 0 : t+n*.493;
    const talking = !e.down && !s.sleep && !frozen && (e.talk || speaking<m.muttering) && (m.gesture!=='lost' || speaking<1.1);
    const talk = talking ? (.16+.82*abs(sin(speaking*17)))*(.78+.22*sin(speaking*11)) : 0;
    const state = e.down ? 'none' : s.sleep ? 'sleep' : s.wet ? 'wet' : s.fire ? 'fire' :
      s.flower ? 'flower' : s.light ? 'light' : s.up ? 'float' : 'none';
    let action='idle', a=clock%6;
    const set=(name,u)=>{ if(Motion.actions[id]?.includes(name)){action=name;a=6*clamp(u);} };
    const attack=clamp((t-m.attack)/.48) || 0;
    const landing=t-m.land;
    const air=e.down||frozen ? 0 : s.up ? smooth((t-m.rise)/.24) : landing<.18 ? 1-smooth(landing/.18) : 0;
    const land=!e.down && !frozen && !s.up && landing<.46 ? Uniform.wave(landing,.05,.16,.18,.46) : 0;
    const progress=e._tw ? clamp(e._tw.a/e._tw.d) : 0;
    const move=e._walk && e._tw;
    const study=u=>{
      // 本が開ききった区間で読む。閉じ始めも見開きのまま受け渡す。
      if (u<.31) set('open',u/.31);
      else if (u<.71) set('read',.4+.62*(u-.31));
      else set('close',(u-.71)/.29);
    };
    const perform=(key,u)=>key==='study' ? study(u) : set(key,u);
    const beat=m.cue, age=t-beat?.start;
    // シカの治療前は、地の文を読み終えるまで膝をついたまま待つ。
    if (beat && ((age>=beat.seconds && beat.action!=='kneel') || e.cast || e.act || e.down || frozen || s.sleep)) m.cue=null;
    const chest=HV.world?.place==='court' && !HV.world.fighting && HV.world.get('trunk');
    const reach=chest && id==='nils' && e._tw?.x1===850 ? clamp(e._tw.a/e._tw.d) : 0;
    const pull=id==='nils' && chest && chest.s.up && (reach || e.x===850) ? (reach ? smooth((reach-.37)/.61) : 1) : 0;
    const lunge=HV.world?.fighting && e._tw?.arc===40 && e._tw.x1>e._tw.x0;
    if (lunge && m.dash!==e._tw) {m.dash=e._tw;m.lunge=t;}
    if (frozen || s.sleep || e.down) set('stop',.55);
    else if (e.cast) set('cast',.545*min(1,(e._cast || 0)*1.3));
    else if (attack<1 && m.attack!==undefined) set(attacks[id],attack);
    else if (e._walk) set(id==='shika'?'leave':id==='fin' && abs(move?.x1-move?.x0)>390 ? 'run' : 'walk',move?progress:(clock*.37)%1);
    else if (id==='shimi' && e.id==='bug' && e._tw) set(e._tw.x1<0?'escape':'approach',progress);
    else if (m.cue && age>=0) {
      const u=age/beat.seconds;
      perform(beat.action,beat.action==='kneel' ? min(.56,u) : beat.action==='fail' ? .5+.5*u : u);
      if (beat.mood) mood=beat.mood;
    }
    else if (t-m.release<.29) set('cast',.545+.455*smooth((t-m.release)/.29));
    else if (id==='hokori' && t-m.hit<.48) set('shrink',(t-m.hit)/.48);
    else if (t-m.hit<.43) set('hit',(t-m.hit)/.43);
    else if (t-m.lunge<.48) set(id==='lotta'?'raise':'hug',(t-m.lunge)/.48);
    else if (id==='hokori' && s.up && t-m.rise<.64) set('drift',(t-m.rise)/.64);
    else if (calm) set(id==='mokujin'?'finish':'calm',min(.78,(t-m.end)*.72));
    else if (s.up && Motion.actions[id]?.includes('float')) set('float',.47+.13*sin(clock*3));
    else if (landing<.48 && Motion.actions[id]?.includes('land')) set('land',.23+.77*landing/.48);
    else if (speaking<2.25 || e.talk) perform(m.gesture,min(1,speaking/2.25));
    else if (id==='mokujin' && t-m.hit<1) set('sway',(t-m.hit-.43)/.57);
    else if (id==='mokujin' && e.intent?.k==='idle') set('bow',clock%4/4);
    else if (id==='mokujin' && e.intent?.k==='hit') set('windup',.42+.035*sin(clock*4));
    else if (id==='yoroi') {
      const stance=e.t?.bind||e.t?.blind ? 'guard' : e.intent?.big ? 'raise' :
        e.intent?.k==='charge' ? 'windup' : e.intent ? 'ready' : 'alert';
      set(stance,.43+.04*sin(clock*3));
    }
    else if (id==='axel' && e.side==='e') {
      const fin=HV.world.get('fin');
      if (e.intent?.k==='idle') set('comb',clock%4/4);
      else if (e.hp<e.max*.35) {set('ready',.5);mood='worry';}
      else if (fin && fin.hp/fin.max < e.hp/e.max) {set('smug',.5);mood='smug';}
      else set('chant',.4+.07*sin(clock*2));
    }
    else if (id==='shika' && e.intent?.k==='hit') set('threat',.42+.06*sin(clock*3));
    else if (e.m?.charge || e.intent?.k==='charge') set(id==='shika'?'charge':'windup',.43+.06*sin(t*4));
    else if (id==='shika' && e.s.hurt) set('limp',clock%6/6);
    else if (id==='cow') set(clock%18>14?'look':'chew',clock%18>14?(clock%18-14)/4:clock%7/7);
    else if (id==='shimi') set('search',clock%6/6);
    else if (id==='hokori' && e.intent?.k==='idle') set('roll',clock%3/3);
    else if (id==='hokori') set('look',clock%6/6);
    else if (id==='morten' && e.tilt && !e.noBun) set('eat',clock%3/3);
    const face=id==='fin' || (id==='nils' && chest) || (id==='lotta' && HV.world?.fighting) ? 1 : 0;
    const gear = id==='morten' ? !e.noBun : id==='fin' ? e.staff!=='none' : true;
    // 動作研究室で共通表情に丸めていた三人の涙・照れ・痛みは制服原画の固有表情を使う。
    let expression;
    if (id==='fin'||id==='lotta'||id==='nils') {
      const native=state==='sleep'?'sleepy':action==='hit'?'pain':
        id==='nils' && mood==='calm' && !e.talk ? 'smile' :
        action==='cast' || action==='raise' ? 'brave' : mood;
      if (Object.hasOwn(Uniform.moods,native)) expression={from:native,to:native,weight:1};
    }
    return {action,t:a,clock,level:HV.opts?.calm?1:2,lod:HV.stage?.quality<1?1:2,
      mirrored:!!e.flip,bodyScale:e._k||1,walk:move||null,speaking,land,fall,words:m.line?.[1]||'',
      rising:id==='shika' && m.cue?.action==='calm',
      travel:move && id==='shika' ? (move.x1-move.x0)*Atlas.data.shika.height/(height.shika*(e._k||1)) : 0,
      look:e.look ? e.look*(face?-1:1) : undefined, talk,mood,face,gear,
      expression, trunk:!!chest && id==='lotta', tether:pull, approach:reach,
      fluster:chest && id==='fin' && chest.s.up===2 && !e.cast ? .74 : 0,
      state,amount:state==='none'?0:1,raw:true,directed:true,shadow:false,altitude:0,
      float:air, flame:!!s.fire, calm, phase:attack%1, attack:attack<1?sin(attack*PI):0, hit:max(0,1-(t-m.hit)/.43)||0,
      frozen, index:n};
  }

  // 原画の顔と同じ局所座標で、瞼・頬・口を上書きする。手に持つパン・灯し棒・凧糸も体の傾きに追随。
  const expressions = {
    pupilA:[32,20,17,42,15,-.055,'#ffdebf'], pupilB:[33,20,12,42,11,.057,'#ffc799'],
    pupilC:[33,20,16,39,15,-.025,'#ffdebf'], petter:[42,25,21,51,26,0,'#ffcf9d'],
    inga:[35,21,17,43,17,0,'#ffc28e'], hanne:[36,22,15,39,24,0,'#ffdfb8'], lamper:[29,18,11,36,16,0,'#ffdbab']
  };
  function supporting(c,id,h,o) {
    const [x,w,r,dy,lip,,skin]=expressions[id];
    const {e,p,at}=HV.pen, t=o.clock, blink=clamp(1-abs(t%3.49-1.67)*9);
    const f=FamilyAct.face({...o,manual:true,blink,look:o.look||0},o.mood,1);
    const nod=sin(t*2+o.index)*.004, happy=/happy|laugh|smile/.test(o.mood);
    const lean=(o.look||0)*(.012+.016*o.talk)+nod-.035*o.hit;
    c.save();
    c.transform(1,0,-lean,1+nod-o.talk*.008-.03*o.hit,0,0);
    // 原画が頭を回した直後の局所座標で描く。表情だけが元の位置に残らないようにする。
    const points=Folio.actor(c,id,0,0,h,{lod:o.lod,acting:o,paintFace:()=>{
      for (const s of [-1,1]) at(c,s*x,0,[s,1],0,()=>{
        if (f.eye<.44) {
          e(c,0,0,w+3,r+4,skin);
          const q=happy?-13:10;
          p(c,'M-'+(w-4)+' 0 Q0 '+q+' '+(w-2)+' -3 l4 -3',null,'#402031',4.1);
        }
        if (o.mood==='cry') e(c,8,22+sin(t*5)*8,4,8,'#b5edff','#5f8b9f',1.4);
        if (happy || o.mood==='shy') e(c,12,r+6,14,5,'#ff83845e');
      });
      if (o.talk || o.mood!=='normal') at(c,0,dy,1,0,()=>{
        e(c,0,0,lip+7,13,skin);
        FamilyAct.lips(c,f,lip,15);
      });
    }});
    c.restore();
    return points;
  }

  // 生き物図鑑の目の局所支点。白目ごと閉じ、まぶたのカーブは残す。
  const lids={
    usagi: (x,y)=>y===-211 && 24, kaeru: (x,y)=>x===71 && y===-218 && 31,
    kabu: (x,y)=>x===45 && y===-141 && 13, mogu: (x,y)=>(y===-209||y===-195) && 16,
    kage: (x,y)=>y===-13 && (x===-64||x===18) && 23, sheep: (x,y)=>x===28 && y===2 && 12,
    cat: (x,y)=>x===36 && y===-12 && 18, owl: (x,y)=>x===65 && y===129 && 42,
    birds: (x,y)=>x===222 && y===65 && 15, jarfrog: (x,y)=>x===61 && y===172 && 22,
    lion: (x,y)=>x===39 && y===-7 && 10, chainbook: (x,y)=>x===51 && y===-261 && 10,
    door: (x,y)=>x===59 && y===-260 && 10, scarecrow: (x,y)=>x===35 && y===12 && 10
  };
  function closedEyes(b,w,smile) {
    const d='M-'+w+' -1 Q0 '+(w*(smile?-.73:.68))+' '+w+' -1';
    b.l(d,'#2b1836',max(3,w*.23));
  }
  // リブラは背の分節ごとに遅らせてうねる。顔の支点内で発話、空腹、安堵の形を描き分ける。
  function libraFace(b,paint,a) {
    const {p,e,l,g}=b;
    paint();
    const v=a.talk, tired=a.sad || a.sleeping;
    if (a.restored) {
      if (v) p('M-67 45Q-45 65-8 47Q-40 '+(67+v*22)+' -67 45Z','#732957',b.ink,3);
      return;
    }
    if (tired) {
      e(-39,51,40,19,g(-37,31,-41,72,'#fdf2ef','#fff1ef','#f4e7ee'));
      p('M-64 54Q-41 39-12 55Q-36 '+(41+v*34)+' -64 54Z','#803862',b.ink,4);
      if (!a.sleeping) {
        l('M-2 32Q-8 40-6 49','#c0eeff',3);
        e(-6,51+2*sin(a.t*2),4,6,'#bde6ff','#6497ca',1);
      }
    } else if (a.strike || v || a.eating) {
      const gap=max(v*.7,a.strike,a.eating ? .81+.14*sin(a.t*9) : 0);
      p('M-75 51Q-42 '+(11-gap*29)+' -4 49Q-36 '+(86+gap*24)+' -75 51Z','#351e42',b.ink,3);
      const y=37-gap*12;
      p('M-62 '+(y+5)+'L-48 '+y+'L-56 '+(y+16)+'ZM-28 '+y+'L-14 '+(y+4)+'L-22 '+(y+17)+'Z','#fcf7ea');
      e(-38,57+gap*10,15,4,'#d7788b');
    }
  }

  // 身体の重心は足裏、瓶や台座は動かさない。可動部は各原画が使う局所支点を介して動かす。
  const brush=Atlas.brush;
  function actingBrush(c,o) {
    const b=brush(c,o), a=o?.acting;
    if (!a) return b;
    const {id,t,strike,rest}=a, at=b.at;
    b.at=(x,y,k,angle,paint)=>{
      const wave=sin(t*3+x*.019);
      const w=lids[id]?.(x,y);
      if (w && a.blink) {
        if (a.blink>.69) return at(x,y,k,angle,()=>closedEyes(b,w,rest && !a.sleeping));
        k=Array.isArray(k) ? [k[0],k[1]*(1-a.blink)] : [k,k*(1-a.blink)];
      }
      switch (id) {
        case 'usagi': if(y===-260 || y===-281) angle+=.1*wave+.36*strike+.23*a.charge; break;
        case 'kaeru': if (y===-218) y-=2*wave+8*strike; break;
        case 'kabu': if (y<=-185 && y>=-194) angle+=.13*wave-.41*strike; break;
        case 'hino':
          if (x===200 && y===-150) angle+=.12*wave-.23*a.charge;
          break;
        case 'mogu': if (x===-137 || x===65) angle+=.04*wave-.22*strike; break;
        case 'kage': if (x===-174 && y===-209) angle+=.033*wave-.14*strike; break;
        case 'sheep': if (x===99 && y===118) angle+=.055*wave; break;
        case 'cat': if (x===112 && y===143 || x===165 && y===128) angle+=.04*wave; break;
        case 'birds': if (x===222 && y===65) angle+=.09*wave; break;
        case 'jarfrog': if (x===0 && y===-6) y-=5+5*wave; break;
        case 'lion': if (!rest && x===-116) angle+=.052*wave+.1*a.talk; break;
        case 'door':
          if (y===-365) {
            const s=1+.035*wave;
            return at(x,y,s,angle,()=>{
              paint();
              if (a.sleeping) b.glow(0,0,53,'#85eaff',.13+.09*wave);
            });
          }
          break;
        case 'portrait': if (y===-207) x+=2.7*wave; break;
        case 'scarecrow': if (!rest && x===56 && y===-273) angle+=.27*wave; break;
        case 'chainbook': if (x===0 && (y===-146 || y===-178)) y-=4*wave; break;
        case 'libra':
          if ((x===-79 && y===1 || x===16 && y===10) && !a.restored) {
            const left=x===-79;
            if (a.sleeping || a.blink>.72) return at(x,y,k,0,()=>closedEyes(b,19,false));
            if (a.sad) return at(x,y,k,left?.14:-.14,()=>{
              lonesomeEye(b,left);
            });
          }
          if (y< -160) {
            const swell=sin(t*2.3+x*.011);
            y+=swell*(9+strike*10);
            angle+=.032*cos(t*2.3+x*.011);
            if (x===-285) {
              angle+=strike*.16-(a.sad?.17:0)+.06*a.talk;
              return at(x,y,k,angle,()=>libraFace(b,paint,a));
            }
            if (x===-92 && k===1) return at(x,y,k,angle,()=>{
              paint();b.glow(0,0,79,a.restored?'#ffab30':'#9d8dea',.09+.09*wave+.28*strike);
            });
          } else if (x===54 && y===-28 || x===85 && y===1) angle+=.09*wave+.21*strike;
          break;
      }
      at(x,y,k,angle,paint);
    };
    return b;
  }
  function lonesomeEye(b,left) {
    const {e,g,l}=b;
    l(left?'M-21-23Q0-19 20-37':'M-22-38Q-5-18 23-21','#514174',4.5);
    e(0,4,20,22,g(0,-18,0,30,'#25163f','#4b3885','#9674e1','#7bf7ff'),b.ink,3);
    e(-3,6,10,16,'#201636');
    e(-10,-5,6,5,'white');b.star(6,16,5,'#fff3b7');
    l('M-20 22Q1 32 18 22','#88d8ff',4);
    e(-8,25,9,2,'#f4feff');
  }
  function companion(c,e,id,h,o) {
    const state=variant(id,e), rest=o.state==='sleep' || o.calm || (id==='scarecrow' && state!=='life');
    const still=o.frozen || id==='cat' && state==='stone';
    const t=still ? 0 : o.clock*(rest?.5:1), strike=still ? 0 : o.attack;
    const mounted=['door','scarecrow','portrait','jarfrog','chainbook'].includes(id);
    const breath=still || mounted ? 0 : sin(t*2.7)*(rest?.005:.012);
    const charge=!still && e.m?.charge ? .8+.2*sin(t*10) : 0;
    const sleeping=!!e.s?.sleep;
    const blink=still?0:sleeping?1:clamp(1-abs(t%4.1-2.36)*8);
    const spring=['usagi','kaeru','kabu'].includes(id);
    c.save();
    if (!mounted) {
      if (spring && o.phase>.13 && o.phase<.9) c.translate(0,-h*.26*sin(PI*(o.phase-.13)/.77));
      const crouch=charge*(id==='kage'?.2:id==='mogu'?.29:.08);
      c.transform(1-breath*.6+crouch*.17,0,strike*.14-.08*o.hit,1+breath-.08*strike-.04*o.hit-crouch,0,0);
    }
    const acting=still?null:{id,t,peek:e.id==='hk7' && HV.winter?.peeking===e,strike,rest,blink,sleeping,charge,talk:o.talk,restored:state==='calm',
      phase:id==='kaeru' && state==='wet' && e._tw?.arc===90 ? clamp(e._tw.a/e._tw.d) : o.phase,
      float:o.float,land:o.land,hit:o.hit,intent:e.intent?.k,
      sad:o.mood==='sad' || o.mood==='pain' || e.s?.hurt || o.mood==='daze', eating:e.act&&!rest};
    let points;
    // 図鑑の筆を借りるのは当該個体を描き終わるまで。
    Atlas.brush=actingBrush;
    try {
      points=Atlas.draw(c,id,0,0,h,{lod:o.lod,index:o.index,state,acting});
    } finally {
      Atlas.brush=brush;
      c.restore();
    }
    if (id==='dake' && state!=='dark') {
      HV.pen.glow(c,0,-h*.79,.29*h,'#baffda',.21+.14*sin(t*4)+.38*strike);
    }
    if (id==='hino' && state!=='cold' && charge) HV.pen.glow(c,-.47*h,-.38*h,h*.27,'#ff8130',.83*charge);
    return points;
  }
  const staves={none:'none',plain:'mebae',oak:'kashi',fire:'hiuchi',wind:'kazakiri',bolt:'inazuma',shade:'kage',ice:'tsurara',mirror:'mizukagami'};
  function drawStaff(c,o) {
    if (o.staff!=='tsurara' && o.staff!=='mizukagami') return false;
    WinterIcons.staff(c,o.staff,0);
    return true;
  }
  const robes={cape:'seifuku',tabi:'tabi',moss:'koke',seven:'seven',sail:'hofu',snow:'yukiwatari'};
  // 屋内の肩布と屋外の外套の色を、もちものの原画とそろえる。
  Uniform.robes.hofu=['#fff1bb','#dfab6d','#ae603e','#78412f','#25325a'];
  Uniform.robes.yukiwatari=['#82ced3','#58a6b0','#236b86','#223659','#e4f8ff'];
  function draw(c,e,t,pose) {
    const a = winter(e);
    if (a && !a.trio) return HV.winter.draw(c,e,a,t,pose);
    const id=key(e), h=dim(e)[1], o=performanceOf(e,id,t), previous=Uniform.gear;
    if (a?.trio && HV.winter.cloaked()) o.outfit = WinterPeople.coat;
    if (a?.trio && HV.world.place==='tw7' && !HV.world.fighting && !e.portrait)
      HV.winter.mirrorPose?.(e,o,t);
    if (a?.trio && HV.world.place==='lounge' && HV.S.step==='o4') o.gear=false;
    // 会話窓には舞台座標がない。文字が出そろった後も指定表情を保つ。
    if (!e.portrait && (a?.trio||id==='pupilA') && HV.S.step==='x2' && (HV.F('awake')||HV.F('white_pupilB')) && !e.talk) {
      const mood=id==='lotta'?'sad':'worry';
      o.mood=mood;
      if(id==='pupilA'&&!HV.F('white_pupilB'))
        o.steady=e._tw?HV.ease(HV.clamp((e._tw.a/e._tw.d-.6)*2.5,0,1)):1;
      o.expression={from:mood,to:mood,weight:1};
      const l=HV.world.get('pupilB')?.x;
      if(Number.isFinite(l)&&Number.isFinite(e.x))o.look=HV.clamp((l-e.x)/240,-1,1)*(o.face?-1:1)*(e.flip?-1:1);
    }
    if (a?.trio && id==='lotta' && HV.world.get('lottaHat')?.s.returned) Uniform.gear={...previous,hat:false};
    if (a?.trio && HV.S.step==='j7b' && HV.F('dawn') && id!=='nils' && !e.talk)
      Object.assign(o,{state:'sleep',action:'idle',amount:1,blink:1,mood:'sleepy',manual:true});
    // 入学前の村でだけ、杖とローブの両方が明示的に「なし」になる。
    if (id==='fin' && e.robe==='none' && e.staff==='none') o.outfit=Uniform.villageFin;
    if (id==='fin') {
      Uniform.gear={...previous,staff:staves[e.staff]||previous.staff,robe:robes[e.robe]||previous.robe};
      if (HV.S?.ch===2 && window.WinterIcons) Object.assign(Uniform.gear,{drawStaff});
    }
    try {
      if (a?.trio && (e.winterPose || !e.portrait && HV.winter.seated?.(e))) return HV.winter.draw(c,e,a,t,pose);
      const exchange=a?.trio&&!HV.world.fighting&&HV.winter.art.hammerPose?.(c,e);
      if(exchange)o.adjustArms=exchange.adjustArms;
      const pts=Motion.rigs[id] ? Motion.draw(c,id,0,0,h,o).pts :
        heroes.has(id) ? supporting(c,id,h,o) : companion(c,e,id,h,o);
      // 魔法が避ける位置は帽子の先ではなく、姿勢を反映した両目の中心。
      if (pose) pose.eyes=pts.eyes;
      if(exchange)exchange.grip(pts);
      if (a?.trio && !HV.world.fighting) HV.winter.art.cord(c,id,pts);
      if (id==='fin' && e.staff==='shade' && pts.tip) {
        const {x,y}=pts.tip;
        HV.pen.glow(c,x,y,11,'#8363ff',.62);
        HV.pen.e(c,x,y,3,3,'#301840','#e9d0ff',.8);
        HV.pen.star(c,x,y,2.5,'#c4bdff',o.clock);
      }
      if (o.trunk || o.tether) memory.get(e).hand=pts.hand;
      return pts.tip || pts.hand || pts.grip || pts.mouth || null;
    } finally {
      Uniform.gear=previous;
    }
  }
  const faces=new Map();
  // 台詞のある生き物。身長に対する顔の中心と円形窓の幅を原画ごとに決める。
  const speakers={
    cow:[-.382,-.556,.762], lion:[-.337,-.544,.89], door:[0,-.456,.616],
    chainbook:[0,-.51,.87], shika:[-.23,-.594,.391], yoroi:[0,-.671,.472],
    libra:[-.513,-.633,.534]
  };
  // 話者の小窓も同じ原画。呼び出し元が 100×100 の範囲を中心原点で切り抜く。
  function portrait(c,k,m,t,talk=false) {
    const who=HV.world?.get?.(k), id=who?.kind || k;
    const a = winter(who || {kind:id});
    if (!heroes.has(id) && !Object.hasOwn(speakers,id) && !a) return false;
    const d=Folio.data[id];
    if (!faces.has(id)) faces.set(id,{kind:id,id,portrait:true});
    const model=faces.get(id);
    Object.assign(model,{mood:m,talk,s:who?.s || {},staff:who?.staff,robe:who?.robe,noBun:who?.noBun,
      d:who?.d,open:who?.open,calmed:who?.calmed,m:who?.m});
    c.save();
    const [cx,cy,span]=speakers[id] || (!d && a ? [0,-.803,.49] : null) || [0,(d.eye-1004)/1000,d.face*.00139];
    const scale=100/span/dim(model)[1];
    // 顔の位置をずらす前に円窓の中心で反転し、舞台の話者と向きをそろえる。
    if (who?.flip) c.scale(-1,1);
    c.translate(-cx*100/span,-cy*100/span);
    c.scale(scale,scale);
    try { draw(c,model,t); }
    finally { c.restore(); }
    return true;
  }
  // トランクの引きひも。三人の座標や向きは台本に任せ、両端の支点だけを骨格から取る。
  function links(c) {
    const w=HV.world, g=HV.stage;
    if (w.place!=='court' || w.fighting) return;
    const chest=w.get('trunk'), l=w.get('lotta'), n=w.get('nils');
    if (!chest || !l || !n || chest.gone || l.gone || chest.s.hid || l.s.hid) return;
    function pin(e,p) {
      const b=g.box(e), k=e._k, rot=e._r||0, sq=e._sq||0;
      const x=p.x*k*(e.flip?-1:1)*(1+sq*.5), y=p.y*k*(1-sq)+b.h/2;
      return {x:b.x+x*cos(rot)-y*sin(rot),y:b.y-b.h/2+x*sin(rot)+y*cos(rot)};
    }
    function tie(a,b,sag) {
      for (const [color,line] of [['#452534',4.8],['#edb46a',2.45],['#ffecb0',.78]]) {
        c.strokeStyle=color;c.lineWidth=line;c.beginPath();c.moveTo(a.x,a.y);
        c.quadraticCurveTo((a.x+b.x)/2,(a.y+b.y)/2+sag,b.x,b.y);c.stroke();
      }
    }
    const box=g.box(chest), left=memory.get(l)?.hand, right=memory.get(n)?.hand;
    if (!left) return;
    c.save();c.lineCap='round';
    const {grip,rope}=HV.objects.anchors(chest);
    tie(pin(l,left),HV.objects.point(chest,grip),l.s.up?10:25);
    const caught=chest.s.up && (n.x<=850 || n._tw && n._tw.a/n._tw.d>.75);
    const end=caught && right ? pin(n,right) : {x:box.x+box.w*.72,y:box.y-box.h*.36};
    tie(HV.objects.point(chest,rope),end,caught?8:24);
    if (!caught) HV.pen.e(c,end.x,end.y-3,4,5,null,'#62311e',2.3);
    c.restore();
  }
  return {has,dim,draw,portrait,cue,links,line,opening,react,result};
})();
