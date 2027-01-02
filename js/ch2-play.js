/* 探索中の動作と反応。魔法の結果は A-1b の C.cast から受け取る。 */
((H,C,B) => {
  'use strict';
  if (!B?.ready) return;
  const W=H.world, G=H.stage, U=H.ui, Y=H.play, L=H.laws, Q=H.sp, w=B.world();
  const {set,event,scene}=B;
  const giveClue=(k,id)=>{
    if(!H.knows(k) && H.things[id]) Y.see({id,kind:id,d:H.things[id]},k);
  };
  const marks = {
    seen_frost:'frostpane', seen_ice:'icefountain', inkMira:'classpane'
  };
  B.sight=()=>{
    for(const [flag,k] of Object.entries(marks)) if(w.F(flag)) giveClue('mira',k);
  };
  B.visit = async () => {
    H.$('#log').replaceChildren();
    // v0.8.6 までの西口は、二台の通過を別々に記録した。片方だけの記録は、四つの矢印から始める。
    if(w.step==='j2'&&!w.F('passed1')!==!w.F('passed2')){
      delete H.S.f.passed1;delete H.S.f.passed2;B.sync();
    }
    if(w.place==='lounge'&&w.step==='x1'&&!w.F('in_x1')){
      const light=w.g('marketLamp');
      if(light){
        C.uncopy(H,light);
        Object.assign(light.s,{fire:1,up:0,hid:0,wet:0,ice:0,heavy:0});
      }
    }
    if(w.place==='tw1')for(const id of C.SHADES)if(w.g(id)&&C.cond.left(w,id))w.g(id).s.hid=1;
    if(B.cloaked()) H.audio.se('snowstep');
  };
  const actions=B.acts, act=B.act, talk=B.talk;
  const decision=e=>e && w.g(e.id)===e && H.story.cur()?.at===w.place && C.decision(w,e.id);
  B.acts = e => {
    const a=actions(e),id=e.id;
    const offer=(key,n)=>a.unshift({a:key,n,c:'gold'});
    if(C.vials[id])offer('voice','声を聞く');
    if(id==='vialrow'&&w.step==='o3b')offer('voices','まとめて開ける');
    if(id==='laundry'&&!w.F('found'))offer('blanket','毛布をめくる');
    if(id==='watchChair'&&C.night(w))offer('sea','海を眺める');
    if(id==='pupilB'&&w.step==='xx')offer('sit','そばに座る');
    if(C.reason(w,'tw5')&&id==='oldmirror')offer('door5','五層の戸を見る');
    const d=decision(e);
    if(d?.objects)offer(d.flag,d.label);
    return a;
  };
  // 授業の達成直後は詠唱側で保存・進行する。ほかは舞台で選び直すたびに条件を確かめる。
  async function confirmDecision(e,d){
    if(d.ask){
      const text=typeof d.ask==='function'?d.ask(w):d.ask;
      const n=await U.show(()=>U.ask(d.speaker||'fin',d.mood||'normal',text,[d.stay,d.accept||d.label]));
      if(n!==1){
        // 返事を聞くときは通常の会話に戻す。家族の依頼や仲間同士の会話も従来通り。
        if(d.chat)await talk(e);
        return false;
      }
    }
    if(d.flag==='wroteArm'){
      const id=await H.winterMagic.tags('copy');
      if(!id)return false;
      if(id!=='pupilB'){
        await scene('pupilB:happy|それ、'+C.tags[id].label+'の 札だろ。朝、おれ、そっちで 返事しちまうぞ。');
        return false;
      }
    }
    if(decision(e)!==d)return false;
    set(d.flag,d.value?.(w)??1);
    Y.undo.length=0;
    return true;
  }
  function decide(e,d){
    if(H.busy()||W.fighting)return;
    return H.hold(async()=>{
      U.closeCard(); U.hush();
      if(await confirmDecision(e,d))return B.after(event('choice'));
    });
  }
  B.talk=e=>{
    const d=decision(e);
    if(!d?.people)return talk(e);
    return decide(e,d);
  };
  async function findBoy(){
    await B.cue('oke_found');set('found');B.sync();
    await scene('lotta:happy|いた！　せっかくだから、札でも 呼んでみようよ。\npupilB:sleepy|……もう一回、寝てていい？');
  }
  B.act=(key,e)=>{
    const d=decision(e);
    if(d?.objects && key===d.flag)return decide(e,d);
    switch(key){
      case 'voice':e.open=1; return H.hold(()=>U.show(()=>U.line('','normal',C.vials[e.id].voice)));
      case 'voices':return H.hold(()=>scene(Object.values(C.vials).slice(0,3).map(q=>'-:normal:びんの声|'+q.voice)));
      case 'blanket':return H.hold(async()=>{await findBoy();H.save();});
      case 'sea':return H.hold(async()=>{await B.cue('sea');set('sea');H.save();});
      case 'sit':return H.hold(()=>scene('nils:normal|……ここ、あいてるよ。\n@cue beside\n-|スープは 四つ。オーケの 皿からも、湯気が 上がっている。'));
      case 'door5':return H.hold(()=>scene('-|'+C.reason(w,'tw5')));
      default:return act(key,e);
    }
  };
  B.seen = e => {
    if(!e||W.fighting||H.busy())return;
    if(/^pole\d$/.test(e.id)){
      const k='seen_'+e.id, again=w.F(k);set(k);
      if(again && !w.F('m_seven') && [1,2,3,4,5,6].every(i=>w.F('seen_pole'+i))){
        set('m_seven');return H.hold(()=>scene(C.secrets.seventh_lamp.txt)).then(H.save);
      }
    }
    const c=event('seen',{who:e.id}), p=H.story.cur();
    if(p.at===W.place && (p.test([],null,c) || B.near(p,c)))return B.after(c);
  };
  B.examine = (e,info) => {
    const k=e.id;
    if(e.s.hid && decision(e))info.note='影に ノン・ニルを かけて、姿を もどそう。';
    if(C.vials[k])info.text='「'+C.vials[k].voice+'」';
    if(e.d.owner) info.note=C.tags[e.d.owner].label+'の縫い取り　'+(e.s.returned?'返した':e.s.wet?'ぬれている':'乾いている');
    if(k==='frostpane'){
      if(e.s.hid)info.text='窓の 向こうに、雪の中庭が 見える。';
      else if(e.s.ice)info.text=C.things.frostpane.t;
      else if(!C.when(w,'step>=w5'))info.text='窓の むこうは、雪の中庭。……字だけが、ガラスに 残っている。';
    }
    if(k==='wall5'&&e.s.hid)info.text='石の壁に、扉の形をした影が 重なっている。';
    if(k==='greatmirror'&&w.step==='j6b')info.text=e.s.dim?'暗い鏡。来客帳と同じ 銀の留め金が 光っている。':'フィンと ロッタの顔。その横に、一人ぶんのすきま。来客帳と同じ 銀の留め金が 光っている。';
    if(k==='nils'&&w.step==='j4'&&e.s.hid){
      info.text='二歩ぶんの足跡。秋に結んだ 仲間の印が ここにも。';
      info.words.push({w:'ami',k:1});
    }
    if(e.d.house)info.text=(e.s.light?'窓の金具が 光を留めている。':'窓は暗い。油皿は ついていない。')+(e.s.burnt?' 屋根の端が 焦げている。':'');

    const clue = C.miraSeen[k] ? 'mira' : Object.keys(C.sightOf).find(x=>C.sightOf[x].includes(k));
    // 秋から続く物の札は、打ち消した字を発見用の一覧から補い直さない。
    const kept=C.places[w.place]?.keep?.includes(k);
    if(clue && (!kept || L.has(e,clue)) && !info.words.some(x=>x.w===clue)) {
      const n=H.knows(clue);
      if(!n) info.fresh=Y.see(e,clue)||info.fresh;
      const count=Math.min(3,H.S.sight[clue]?.length||0);
      info.words.push(n?{w:clue,k:1}:{w:clue,n:Y.readable(clue)?count+'/3':'かすれて 読めない'});
      if(!n && count===3 && Y.readable(clue))info.acts.unshift({a:'read',w:clue,n:'この字を よみとく',c:'gold'});
    }
    if(e.copies)info.note=Object.entries(e.copies).map(([k,p])=>H.WORDS[k].kana+'　あと '+Math.ceil(p.until-w.now)+'秒').join('　');
    if(e.kind==='marketLantern')info.note=e.s.hid?'姿が 見えないと、灯りも 届かない。':
      (e.s.fire?'芯に 火が ともっている。':e.s.light?'ガラスが 光っている。':e.s.wet?'芯が ぬれている。':'火の 気配は ない。')+(e.s.up?'　ふわふわ 浮かんでいる。':'');
    if(k==='westPole')info.text=e.s.ice?'芯が 凍りついている。':e.s.wet?'芯が ぐっしょり ぬれている。まずは 乾かさなくちゃ。':e.s.fire?'芯に火がともった。町の入口が 明るい。':'芯は 乾いている。火をともせば、町の入口を照らせそうだ。';
    if(e.d.iceArrow&&e.s.spare)info.note='銅の留め具が目印。オーレの 予備の氷だ。';
    if(e.d.bell)info.note='水 '+e.s.level+'　音の ひくさ '+C.pitch(e);
    if(k==='snowwork')info.note='かけた言葉 '+(e.s.works||0)+'／3';
    return info;
  };

  const result = (r,src,letter) => {
    const {e,ev,tok}=r;
    if(ev==='copy'&&e.d.want)return e.name+'の 見出しに、「'+H.WORDS[letter].kana+'」の字が もどった。';
    const desc=C.itOf(e.kind,ev) || (ev==='copy' && C.react.copyOf[letter]);
    if(desc)return desc.replaceAll('{a}',src?.name||'もと').replaceAll('{n}',e.name||'相手').replaceAll('{w}',H.WORDS[letter]?.kana||'名');
    return L.text(ev,{...e,name:e.name||C.tags[e.id]?.label||'相手'},ev==='copy'||ev==='renew'?{w:H.WORDS[letter]?letter:'mira'}:tok);
  };
  function reply(c,silent) {
    const mirror=w.step==='j6b' && c.letter && c.R.some(r=>r.e.id==='greatmirror');
    const k=c.who.name, last=c.words.at(-1), key=(last.neg?'-':'')+last.w;
    if(c.who.map&&!c.ok)U.log(C.mapArt[c.who.map].else);
    if(['xx','x2'].includes(w.step)&&c.R.some(r=>r.e.id==='pupilB'))return;
    if(c.who.owner||w.step==='w4'&&k==='pupilB'&&!w.F('okeReply'))return;
    if(k){
      const card=C.tags[k], e=c.R[0]?.e, actor=e?.in||w.g(k);
      if(!card && !e)return;
      const group=k==='johanna'?'box':e?.d?.person?'person':'beast';
      const line=c.faint?C.faint.t:card?.say?.[key]||C.reply[group]?.[key]||C.reply.person[key];
      if(line){
        if(actor&&!c.faint && card?.say?.[key]) (H.S.tagLines[k] ||= {})[key]=1;
        if(silent||mirror)return;
        const t=line.replaceAll('{n}',card?.label||e?.name||'');
        U.log(card && !line.includes('{n}') ? card.label+'　'+t : t);
        if(actor){U.say(actor,t,2600);G.poke(actor,.1,3);H.audio.reply?.(key,k);}
      }
      return;
    }
    if(silent||mirror)return;
    for(const r of c.R) {
      const id=r.e.id, lines=C.react.self[id]?.[r.ev];
      if(lines){ U.say(r.e,lines[H.S.casts%lines.length],2600);return; }
      const see=C.react.see.find(([who,what,ev])=>w.g(who) && (what===id || what===r.e.kind) && ev===r.ev);
      if(see){ U.say(see[0],see[3],2700);return; }
    }
  }
  B.cast = (sp,T,toks) => H.hold(async()=>{
    const S=H.S, f=w.g('fin'), src=T[0], letter=sp.letter;
    if(w.step==='x2'&&w.place==='class'&&sp.who.name==='pupilB'){
      U.closeCard();U.clearSpell();Y.undo.length=0;
      set('white_pupilB');await B.after(event('call'));return;
    }
    const quiet=e=>C.quietBoy(w,e);
    const to=sp.to;
    const hush=T.some(quiet) || (letter && to && L.targets(w.ents,to.sel?to:{id:to.id||to.name||to}).some(quiet));
    const answer=()=>{
      if(w.step==='x2') U.say('nils','……フィン。名札帳の、一枚目で 呼んでみて。',3500);
      else U.log('彼は 窓のほうを 見たまま、静かに 息をしている。');
    };
    if(hush){
      T=T.filter(e=>!quiet(e));
      if(!T.length || (letter && !to?.sel)){
        U.closeCard(); U.clearSpell(); U.refresh(); answer(); return;
      }
    }
    const snow=w.g('snowwork');
    const sculpt=snow && (sp.letter && sp.to?.sel ? L.targets(w.ents,sp.to).includes(snow) :
      sp.letter ? (sp.to?.id||sp.to)==='snowwork' : T.includes(snow));
    if(sculpt && (snow.s.works||0)+toks.length>3){
      U.tip('雪像は 三語まで。作品を 見せるか、雪を つみなおそう。'); return;
    }
    U.closeCard(); U.remember(sp); Y.remember(sp); S.casts++;
    Y.undo.push(W.snap());if(Y.undo.length>20)Y.undo.shift();
    // 詠唱先は確定済み。響いている間に触れた鐘は、次の文にだけ渡す。
    let next;
    if(w.place==='tw3' && w.step==='q1' && T.some(e=>e.d.bell))
      B.nextBell=e=>{if(!e.s.hid && !U.multi)next=e;};
    if(f)f.cast=1;
    const copying=src?.copies?.[letter], target=T.filter(e=>W.ents.includes(e)&&!e.in);
    const high=w.place==='tw1'&&!C.when(w,C.leftover.shade.if);
    const sourceWorld=high?Object.create(w,{ents:{value:w.ents.filter(e=>!e.d.high)}}):w;
    const lighting=w.place==='tw4' && toks.every(t=>!t.neg&&(t.w==='lumi'||t.w==='mira'&&letter==='lumi'));
    // 一斉点灯の光だけを村へ集める。人物や水鉢を含む指定と判定は元のまま。
    const lights=all=>{
      if(!lighting)return all;
      const homes=all.filter(e=>e.d.house);
      return homes.length>2?homes:all;
    };
    if(target.length){
      for(const [i,t] of toks.entries()){
        if(!i)await Y.fly(t.w,lights(target),t.neg);
        else await H.magic.launch(f,t.w,lights(target),t.neg,{quick:true});
      }
    }else H.audio.se('cast');
    // 先に移動させるのは光だけ。着弾時に一度だけ判定し、写しの時計もここから始める。
    if(letter && src && to && !to.name && !to.place && toks.some(t=>t.w==='mira'&&!t.neg)){
      const pool=sourceWorld.ents.filter(e=>!e.gone&&!quiet(e));
      const dest=to.owner ? C.belongings(sourceWorld,to.owner) : L.targets(pool,to);
      if(pool.includes(src.in||src))await H.winterMagic.transfer(src.in||src,lights(dest.filter(e=>e!==src&&!quiet(e))),letter);
    }
    const before=new Map(W.ents.map(e=>[e,[e.x,e.y]]));
    const c=C.cast(H,sourceWorld,{...sp,lasts:S.ink[letter]===2?75:C.LASTS});
    if(high && !c.R.length)U.log('高い棚には、まだ 手が とどかない。');
    const windows=lighting ? C.HOMES.filter(id=>w.s(id).light&&C.hitBy(c,id)) : [];
    const village=windows.length>2;
    const events=[], msgs=new Set(), moving=[];
    for(const r of c.R.slice()){
      const {e,ev}=r;
      if(ev==='bigzap')for(const z of W.ents){
        if(z!==e&&!quiet(z)&&!z.gone&&!z.s.hid&&z.s.wet&&!z.s.ice&&!T.includes(z)){
          z.s.shock=1; C.syncCopies(H,z);c.R.push({e:z,ev:'zap',tok:r.tok});
          H.fx.ev('zap',H.objects.impact(z),1);
        }
      }
      if(r.by)events.push({ev:r.by});
      const copied=letter==='ak'&&src?.s.ice?'ice':letter;
      events.push({ev:C.recOf(ev,copied,copying)});
      if(before.has(e)){
        if(village&&e.d.house){
          const b=G.body(e);
          H.fx.add('spark',b.cx,b.cy,{r:9,col:'#fffaba',life:.58});
        }else if(!village || L.EV[ev]?.bad){
          G.poke(e,.08,L.EV[ev]?.bad?5:0);H.fx.ev(ev,H.objects.impact(e));
        }
        if(e.d.bell&&!e.s.hid)moving.push(B.ring(e));
        if(ev==='spare'&&e.replacing==null)moving.push(B.art.replaceArrow(e, ['sana','gran'].includes(r.tok?.w)));
        if(C.SHADES.includes(e.id)&&ev==='reveal'&&C.when(w,C.leftover.shade.if)){
          set('shade_'+e.id);S.shade[e.id]=1;
        }
      }
      const line=result(r,src,copied);
      if(line&&(!village||L.EV[ev]?.bad))msgs.add(line);
    }
    for(const [e,[x,y]] of before) if(e.x!==x||e.y!==y){
      const tx=H.clamp(e.x,70,1530),ty=H.clamp(e.y,165,670);
      e.x=x;e.y=y;if(w.place==='lake')H.audio.se('slide');
      moving.push(G.move(e,tx,ty,w.place==='lake'?950:500,w.place==='lake'?0:47,0));
    }
    if(sculpt){
      snow.s.works=(snow.s.works||0)+toks.length;
      snow.s.hard=(snow.s.hard||0)+c.R.filter(r=>r.e===snow&&C.snowshow.hard.includes(r.ev==='copy'?'copy:'+(letter==='ak'&&src?.s.ice?'ice':letter):r.ev)).length;
    }
    await Promise.all(moving);
    if(c.R.some(r=>r.ev==='returned')){
      await Promise.all(c.R.filter(r=>r.ev==='returned').map(async({e})=>{
        const z=w.g(c.to.name||c.to.id);
        if(!z)return;
        const x=e.x,y=e.y;
        await G.move(e,z.x,z.y-30,300,80);await G.move(e,x,y,350,70);
      }));
    }
    if(f){f.cast=0;H.castArt.result(f,c.R);}
    if(village){
      H.audio.se('light');
      U.log([windows.length+'軒の 窓に 灯りがともった。',...msgs].slice(0,2),1550);
    }else if(msgs.size) U.log([...msgs].slice(0,3));
    if(hush)answer();else reply(c,village);
    await H.wait(350);
    const marks=C.marks(w,c);
    for(const m of marks){
      set(m.set); B.sideMark(m.set);
      if(m.set==='back_lostreel')await B.cue('reel_fly');
      const book=w.g(m.set),restored=book?.d.want && book.d.want===letter;
      if(restored)await H.winterMagic.restorePage(book,letter);
      if(m.txt)await scene(m.txt);
      if(restored)await H.winterMagic.returnPage(book);
    }
    if(marks.length || c.R.some(r=>C.SHADES.includes(r.e.id)&&r.ev==='reveal'))Y.undo.length=0;
    if(c.ok&&c.who.map)await H.winterMagic.answer(c);
    await mainReaction(c);
    if(w.place==='tw1' && C.shadeDone(w) && C.owes(S,'seven') && C.when(w,C.leftover.shade.if))await scene(C.leftover.shade.txt);
    Y.record(events);
    await H.chapters.get(1).sides.gifts(true);
    await B.complete(c);
    Q.fx=[];Q.to=null;Q.letter=null;Q.focus='fx';Q.marks=[];
    if(!Q.who?.id||!w.g(Q.who.id)) Q.who=null;
    B.nextBell=null;
    if(next && w.g(next.id)===next && !next.s.hid){
      Q.who={id:next.id}; Q.marks=[next];
    }
    B.sync(); await B.after(c);
  });
  // 写しそのものの寿命と、作品・金具・同行者が引き継いだ結果を分ける。
  function retain(e,key){
    if(!e.copies?.[key])return;
    delete e.copies[key];
    if(!Object.keys(e.copies).length){e.copies=null;delete e.s.mira;}
  }
  async function mainReaction(c){
    const hit=id=>C.hitBy(c,id),has=ev=>c.R.find(r=>r.ev===ev);
    const commit=(k,v)=>{set(k,v);Y.undo.length=0;};
    if(w.place==='tw3'&&C.pitch(w.g('bell5'))===2.5&&!w.F('fifth')){
      commit('fifth');H.audio.se('bell5');U.say('lotta','あっ、その続き！　それだよ！');
    }
    if(H.story.cur().at!==w.place)return;
    if(C.lesson(w)){
      const fire=w.ents.filter(e=>e.d.owner&&e.s.fire);
      if(fire.length){
        await scene('morten:wow|あっ、乾いた毛糸に火が！　水差し、水差し！');
        for(const e of fire){e.s.fire=e.s.burnt=0;e.s.wet=1;H.fx.ev('wet',H.objects.impact(e));}
      }
      if(w.step==='w3c'&&!w.F('sorted')&&C.part('w3c').sorted(w,c)){
        commit('sorted');
        await confirmDecision(w.g('morten'),C.decisions.w3c);
      }
    }
    switch(w.step){
      case 'w4':
        if(C.named(c,'pupilB')&&!w.F('okeReply')){
          if(!w.F('found'))await B.cue('oke_found');
          commit('found');commit('okeReply');B.sync();
          const t=c.words.at(-1);
          const answer=t.neg?'……毛布、返して。':({ruf:'……さむい。',ig:'……こたつに なってるぞ。',ak:'……雨もり、ここ。',tor:'……いまので 起きた。',sana:'……肩、らく。',som:'……すう。',lumi:'……まぶし。',gran:'……毛布、足りない。'})[t.w]||'……ここ。ソファの すみ。';
          await scene('pupilB:sleepy|'+answer+'\n'+C.part('w4').calls[0]);
        }else if(!w.F('found')&&hit('laundry'))await findBoy();
        break;
      case 'o2c':
        if(c.R.some(r=>r.e.id==='lostsock'&&r.ev==='drawn'))commit('sentSock');
        else if(has('undrawn'))U.say('nils','……戻ってきた。刺しゅうの「オ」は、だれの字だろう。');
        break;
      case 'o3b':
        for(const {e,ev} of c.R){
          const vial=C.vials[e.id];
          if(!vial||e.id==='vialhush')continue;
          if(ev==='drawn'){commit('voice_sent');await scene('axel:happy|……届いた。「どういたしまして」だって。');break;}
          if(ev==='undrawn'){
            const id=c.to.name;
            await scene(id+':think|'+(({pupilB:'……それ、おれじゃないぞ。',fin:'ぼくじゃないみたいだ。',lotta:'ちがうよ！　もう一度 聞いてみて！'})[id] || '人ちがいみたいだよ。'));
            break;
          }
        }
        break;
      case 'm1': {
        if(C.pale(w)&&c.letter==='lumi'&&c.R.some(r=>r.e.id==='pale2'&&r.ev==='copy')){
          // 授業では机の上で字を定着させる。図書室の返却演出は行わない。
          await H.winterMagic.restorePage(w.g('pale2'),'lumi');
          commit('pale2');B.sync();
          await scene('-|ランプの「ルミ」が、うすい線に すっと なじんだ。\nnils:happy|「ひかり」。……読める！　ランプの字も、減ってない。\nfin:happy|もとから あった字なら、写しても 消えないんだ。\nlotta:happy|それ、星にも やって！　光だけなら、紙も こげないよね？');
        }
        for(const id of C.stars){
          const e=w.g(id);
          if(e?.s.light||e?.s.up){retain(e,'lumi');retain(e,'ruf');}
        }
        if(has('scorched'))U.say('lotta','そこ、こげちゃった！　光だけ 借りられないかな。');
        if(!w.F('starLit')&&C.stars.some(id=>w.s(id).light)){
          commit('starLit');
          await scene('lotta:happy|羽根みたいに 浮かべてみる？　気に入った形で、わたしが 仕上げるよ。');
        }
        if(c.who.id==='lotta'&&c.letter==='ruf'&&C.stars.some(hit))set('lottaStar');
        if(w.F('lottaStar')&&!w.s('lotta').up&&C.stars.some(id=>w.s(id).up)&&hit('lotta'))U.say('lotta','わたし、もう降りてるのに！');
        break;
      }
      case 'q2': {
        if(has('singe'))U.say('lotta','そこ、わたしんち！！　火だと 屋根が こげちゃう！');
        else if(has('nooil'))U.say('nils','……油皿が ない。火以外で 明るくできる？');
        const lit=C.HOMES.map(id=>w.g(id)).filter(e=>e?.s.light);
        for(const e of lit)retain(e,'lumi');
        if(!w.F('copiedLight')&&c.letter==='lumi'&&c.R.some(r=>r.ev==='copy'&&lit.includes(r.e))){
          commit('copiedLight');set('catchLight');
          await scene('-|かちり。窓の金具が 光を留めた。写しが薄れても、光は ここに残る！');
        }else if(!w.F('catchLight')&&lit.some(e=>hit(e.id))){
          set('catchLight');
          await scene(lit.length===1?'-|一軒目の窓に、光が ともった！':'-|いっぺんに '+lit.length+'軒の窓が 明るくなった！');
        }
        break;
      }
      case 'j2': {
        // 模型の村の窓と同じ金具が光を留める。写しが薄れて消えるまでに急がせない。
        for(const id of C.ARROWS)if(w.s(id).light)retain(w.g(id),'lumi');
        const lit=C.arrowsLit(w);
        if(lit===4)break;
        H.movie?.prepare('road');
        if(has('spare'))U.say('lamper','氷だからなあ！　予備なら まだあるぞ。');
        else if(C.ARROWS.some(id=>hit(id)&&w.s(id).light)){
          if(!w.F('arrowGlow')){
            set('arrowGlow');
            await scene('-|かちり。銅の金具が 光を留めた。雪の中に、帰り道の はしっこが 見えた！\nnils:wow|……鈴の音。こっちを 向いた。');
          }
          U.say('lotta','あと '+['','一つ','二つ','三つ'][4-lit]+'！');
        }else if(hit('wintercart')||hit('sledge'))U.say('fin','顔が見えた！　あとは、帰り道が 見えれば……。');
        break;
      }
      case 'j3': {
        const r=c.R.find(r=>!r.e.gone&&W.ents.includes(r.e)&&!L.EV[r.ev]?.bad);
        if(!r){U.say('greta','あら、うまく いかなかった？　何度でも 見るわよ。');break;}
        commit('shownMagic');
        const e=r.e,s=e.s;
        const line=s.up?'ほんとに浮いた！　船も ひょいと 持ち上がりそうだ。':
          s.light?'あっ、あの曲がり角と 同じ光！':s.ice?'氷だ。港の魚を 新鮮なまま 運べるね。':
          s.hid?'あれっ、どこだ？　……影だけ 残ってるぞ。':s.wet?'しぶきが ここまで 来たぞ！':s.fire?'あったかい！　船のかまども 頼もうか。':L.text(r.ev,e,r.tok);
        await scene('einar:happy|'+line);
        break;
      }
      case 'j6b':
        if(c.letter==='name'&&c.who.name==='nils'&&c.R.some(r=>r.e.id==='greatmirror'&&r.ev==='copy')){
          // ノン・ルミで暗くしたあとでも、留め金が光ると三人の顔が見える。
          w.s('greatmirror').dim=0;
          commit('mirror3');
        }
        break;
    }
  }
  B.tick = dt => {
    if(W.fighting || H.busy() || document.hidden || H.$('#over.on,#top.on') || Q.fx.length || Q.pop)return;
    B.clock+=dt;
    if(!W.ents.some(e=>e.copies))return;
    const faded=C.fade(H,w);
    if(!faded.length)return;
    U.log(faded.slice(0,3).map(r=>L.text('fade',r.e)));Y.record(faded);U.refresh();
  };
})(window.HV,window.Ch2,HV.winter);
