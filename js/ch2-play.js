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
    seen_frost:'frostpane', seen_ice:'icefountain'
  };
  B.sight=()=>{
    for(const [flag,k] of Object.entries(marks)) if(w.F(flag)) giveClue('mira',k);
  };
  B.visit = async () => {
    const key='far_' + w.place, far=C.far[w.place];
    if(w.F(key) && !w.F('heard_'+key) && far?.next) {
      set('heard_'+key); await scene(far.next);
    }
    if(w.place==='class' && w.F('snowball_odile') && !w.F('desk')) {
      set('desk'); await scene(C.secrets.snowball_odile.later.txt);
    }
    if(w.place==='tw7' && C.done(w,'j7b') && !w.F('windowsill') && H.S.side && Object.values(H.S.side).includes(2)){
      set('windowsill'); await scene(C.secrets.windowsill.txt);
    }
    // 夜明け前に届かなかった高い棚。前の表示差分があっても、未回収の影を残す。
    if(w.place==='tw1')for(const id of C.SHADES)if(w.g(id)&&C.cond.left(w,id))w.g(id).s.hid=1;
    if(B.cloaked()) H.audio.se('snowstep');
  };
  B.acts = e => {
    const a=[], id=e.id, put=(key,n,c='')=>a.push({a:key,n,c});
    if(id==='towerdoor' && ['o1','o1b'].includes(w.step))put('door',w.step==='o1'?'名札を 見せる':'名前を 言う','gold');
    if(id==='bed')put('bed','毛布に くるまる','gold');
    if(id==='feastseat' && w.step==='j3b')put('seat','すわる','gold');
    if(id==='yorn' && w.step==='y2c')put('show','かごのものを 見せる','gold');
    if(e.d.read || C.reads[id])put('paper',id==='guestbook'?'名前を 書く':'読む','gold');
    if(e.d.memo)put('memo','拾って 読む','gold');
    if(C.vials[id]) {
      put('voice','ふたを 開ける');
      if(id==='vialhush')put('hush',C.vials[id].only);
    }
    if(id==='snowwork' && w.F('q_snow')){
      put('judge','雪像を 見せる','gold');put('remake','雪を つみなおす');
    }
    if(!e.d.person && (C.talk[id] || C.tags[id] || Object.values(C.sides).some(s=>s.who===id)))
      put('talk','話す','gold');
    if(id==='mike'&&H.S.items.fluff)put('fluff','ふわふわを 見せる');
    if(['borg','hanne','uncle'].includes(id))put('store',id==='uncle'?'鍛えなおす':'買いもの');
    if(w.place==='village' && id==='fin')put('home','家に 入る','gold');
    if(id==='fin')put('look','考える');
    if(id==='fireplace' && C.FREE.includes(w.ph) && w.step!=='x1')put('rest','ひと晩 休む');
    if(e.d.bell)put('ring','鳴らす');
    for(const [k,s] of Object.entries(C.starts)) if((id===s.who||e.kind===s.who) && s.at===w.place && C.when(w,s.if) && !w.F('f_'+k))
      put('fight_'+k,s.t||'たたかう','red');
    return a;
  };
  B.clue = id => H.hold(async()=>{
    if(!C.bagged(w).includes(id))return;
    await scene(C.lost[id].clue); set('clue_'+id); H.save();
  });
  B.talk = e => H.hold(async()=>{
    const id=e.id;
    const duo=C.duo.find(d=>d.at===w.place && d.near===id && C.when(w,d.if) && !w.F('duo_'+d.id));
    if(duo){await scene(duo.txt);set('duo_'+duo.id);}
    const p=C.talkPlan(w,id);
    if(p?.txt) await scene(p.txt);
    else if(!p && !['kagebito','morten','pupilB','einar','greta'].includes(id))
      U.say(e, C.noTag[id] || '……。');
    if(p?.tag)B.tag(p.tag);
    if(p?.set){ set(p.set);Y.undo.length=0; }
    if(p?.exp) H.gain(p.exp);
    set('n_t_'+id,1+w.n('t_'+id)); B.sync();
    await B.after(event('talk',{who:id}));
  });
  async function show() {
    const bag=await new Promise(resolve=>{
      const o=U.modal('<h2>かごの中から 見せる</h2><div class="opts">'+C.bagged(w).map(id=>
        `<button type="button" class="btn" data-show="${id}">${H.things[id].name}</button>`).join('')+'</div>','','',()=>resolve(null));
      for(const b of o.querySelectorAll('[data-show]'))b.onclick=()=>{o.close(false);resolve(b.dataset.show);};
    });
    if(!bag)return;
    if(bag!=='lostspoon')await scene(C.lost[bag].clue[0]);
    await B.after(event('show',{who:'yorn',bag}));
  }
  async function judge(e) {
    const show=C.snowshow, result=show.judge(e,{hard:e.s.hard||0});
    await U.show(async()=>{
      await U.line('','normal',show.title(e));
      for(const [id,n] of Object.entries(result.by)){
        const j=show.judges[id];await U.line(id,n>=show.like?'happy':'think',(n>=show.like?j.good:j.so)+'　'+n+'点');
      }
    });
    if(w.step==='j3b')await scene(C.sides.snow.family);
    if(result.liked===3 && C.owes(H.S,'yukidama'))await scene(C.sides.snow.perfect);
    set('snowbest',Math.max(w.F('snowbest')||0,result.liked));
    U.toast('合計 '+result.sum+'点　気に入った人 '+result.liked+'人');
    await B.complete(event('seen',{who:e.id}));
  }
  B.act = (a,e) => H.hold(async()=>{
    const id=e.id;
    if(a.startsWith('fight_'))return B.fight(a.slice(6));
    switch(a) {
      case 'home': return Y.enter('home');
      case 'store': return H.winterFight.shop(id);
      case 'look': return scene(C.look.fin[H.S.casts%2]);
      case 'rest': set('day',(w.F('day')||1)+1);await U.fade(1,480);await U.fade(0,460);break;
      case 'show': return show();
      case 'fluff': await scene(C.secrets.fluff_cat.txt);break;
      case 'door': case 'bed': await U.show(()=>B.ask(a));break;
      case 'seat': {
        const ans=await U.show(()=>U.ask('','normal',C.part(w.step).confirm,['すわる','もう少し まわる']));
        if(ans!==0)return;
        return B.after(event('talk',{who:id}));
      }
      case 'paper': await U.show(()=>B.read(e.d.read||id));break;
      case 'memo': {
        const t=C.memo[e.d.memo];await U.show(()=>U.line('','normal',typeof t==='function'?t(w):t));
        set(id);Y.undo.length=0;break;
      }
      case 'voice': e.open=1;await U.show(()=>U.line('','normal',C.vials[id].voice));break;
      case 'hush': set('v_hush');await scene(C.vials[id].after);break;
      case 'judge': await judge(e);break;
      case 'remake': W.drop(id);W.add(e.d);Y.undo.length=0;break;
      case 'ring': await ring(e);break;
    }
    await B.after(event('seen',{who:id}));
  });
  async function ring(e) {
    H.audio.se('bell'+H.clamp(1+Math.round(C.pitch(e)),1,5));
    e.s.ring=1;await H.wait(480);delete e.s.ring;
  }
  B.seen = e => {
    if(!e||W.fighting||H.busy())return;
    if(/^pole\d$/.test(e.id)){
      const k='seen_'+e.id, again=w.F(k);set(k);
      if(again && !w.F('m_seven') && [1,2,3,4,5,6].every(i=>w.F('seen_pole'+i))){
        set('m_seven');return H.hold(()=>scene(C.secrets.seventh_lamp.txt)).then(H.save);
      }
    }
    const c=event('seen',{who:e.id}), p=H.story.cur();
    if(p.at===W.place && p.test([],null,c))return B.after(c);
  };
  B.examine = (e,info) => {
    const k=e.id;
    const clue = C.miraSeen[k] ? 'mira' : Object.keys(C.sightOf).find(x=>C.sightOf[x].includes(k));
    if(clue && !info.words.some(x=>x.w===clue)) {
      const n=H.knows(clue);
      if(!n) info.fresh=Y.see(e,clue)||info.fresh;
      const count=Math.min(3,H.S.sight[clue]?.length||0);
      info.words.push(n?{w:clue,k:1}:{w:clue,n:Y.readable(clue)?count+'/3':'かすれて 読めない'});
      if(!n && count===3 && Y.readable(clue))info.acts.unshift({a:'read',w:clue,n:'この字を よみとく',c:'gold'});
    }
    if(e.copies)info.note=Object.entries(e.copies).map(([k,p])=>H.WORDS[k].kana+'　あと '+Math.ceil(p.until-w.now)+'秒').join('　');
    if(e.d.bell)info.note='水 '+e.s.level+'　音の ひくさ '+C.pitch(e);
    if(k==='snowwork')info.note='かけた言葉 '+(e.s.works||0)+'／3';
    return info;
  };

  const result = (r,src,letter) => {
    const {e,ev,tok}=r;
    const desc=C.itOf(e.kind,ev) || (ev==='copy' && C.react.copyOf[letter]);
    if(desc)return desc.replaceAll('{a}',src?.name||'もと').replaceAll('{n}',e.name||'相手').replaceAll('{w}',H.WORDS[letter]?.kana||'名');
    return L.text(ev,{...e,name:e.name||C.tags[e.id]?.label||'相手'},ev==='copy'||ev==='renew'?{w:H.WORDS[letter]?letter:'mira'}:tok);
  };
  function reply(c) {
    const k=c.who.name, last=c.words.at(-1), key=(last.neg?'-':'')+last.w;
    if(c.who.place || c.to?.place){
      const id=c.who.place||c.to.place;
      const msg=C.react.far[id]?.[c.letter?'copy':key];
      U.log(c.far==='noname'?C.EV.noname.t:msg||C.EV.far.t);
      if(c.far==='noname')Y.record([{ev:'noname'}]);
      return;
    }
    if(c.who.map&&!c.ok)U.log(C.mapArt[c.who.map]?.else||C.EV.far.t);
    if(k && !c.named && !(w.step==='x2' && k==='pupilB')){
      const card=C.tags[k], e=c.R[0]?.e, actor=e?.in||w.g(k);
      if(!card && !e)return;
      const group=k==='johanna'?'box':e?.d?.person?'person':'beast';
      const line=c.faint?C.faint.t:card?.say?.[key]||C.reply[group]?.[key]||C.reply.person[key];
      if(line){
        if(actor&&!c.faint && card?.say?.[key]) (H.S.tagLines[k] ||= {})[key]=1;
        const t=line.replaceAll('{n}',card?.label||e?.name||'');
        U.log(card && !line.includes('{n}') ? card.label+'　'+t : t);
        if(actor){U.say(actor,t,2600);G.poke(actor,.1,3);H.audio.reply?.(key,k);}
      }
      return;
    }
    for(const r of c.R) {
      const id=r.e.id, lines=C.react.self[id]?.[r.ev];
      if(lines){ U.say(r.e,lines[H.S.casts%lines.length],2600);return; }
      const see=C.react.see.find(([who,what,ev])=>w.g(who) && (what===id || what===r.e.kind) && ev===r.ev);
      if(see){ U.say(see[0],see[3],2700);return; }
    }
  }
  B.cast = (sp,T,toks) => H.hold(async()=>{
    const S=H.S, f=w.g('fin'), src=T[0], letter=sp.letter;
    const snow=w.g('snowwork');
    const sculpt=snow && (sp.letter && sp.to?.sel ? L.targets(w.ents,sp.to).includes(snow) :
      sp.letter ? (sp.to?.id||sp.to)==='snowwork' : T.includes(snow));
    if(sculpt && (snow.s.works||0)+toks.length>3){
      U.tip('雪像は 三語まで。作品を 見せるか、雪を つみなおそう。'); return;
    }
    U.closeCard(); U.remember(sp); Y.remember(sp); S.casts++;
    Y.undo.push(W.snap());if(Y.undo.length>20)Y.undo.shift();
    if(f)f.cast=1;
    const copying=src?.copies?.[letter], target=T.filter(e=>W.ents.includes(e)&&!e.in);
    if(target.length) for(const t of toks)await Y.fly(t.w,target,t.neg);
    else H.audio.se('cast');
    const before=new Map(W.ents.map(e=>[e,[e.x,e.y]]));
    const high=w.place==='tw1'&&!C.when(w,C.leftover.shade.if);
    const sourceWorld=high?Object.create(w,{ents:{value:w.ents.filter(e=>!e.d.high)}}):w;
    // 最後の点呼は二度とも無言。通常の返事も「遠い返事」の発見も起こさない。
    const c=w.step==='x2' && sp.who.name==='pupilB'
      ? event('cast',{who:sp.who,words:toks})
      : C.cast(H,sourceWorld,{...sp,lasts:S.ink[letter]===2?75:C.LASTS});
    if(high && !c.R.length)U.log('高い棚には、まだ 手が とどかない。');
    const copies=Array.from(new Set(c.R.filter(r=>r.ev==='copy'&&before.has(r.e)).map(r=>r.e)));
    if(copies.length && src && before.has(src))await Y.fly('mira',copies,false,src);
    const events=[], msgs=new Set(), moving=[];
    for(const r of c.R.slice()){
      const {e,ev}=r;
      if(ev==='bigzap')for(const z of W.ents){
        if(z!==e&&!z.gone&&!z.s.hid&&z.s.wet&&!z.s.ice&&!T.includes(z)){
          z.s.shock=1; C.syncCopies(H,z);c.R.push({e:z,ev:'zap',tok:r.tok});
          H.fx.ev('zap',H.objects.impact(z),1);
        }
      }
      if(r.by)events.push({ev:r.by});
      const copied=letter==='ak'&&src?.s.ice?'ice':letter;
      events.push({ev:C.recOf(ev,copied,copying)});
      if(before.has(e)){
        G.poke(e,.08,L.EV[ev]?.bad?5:0);H.fx.ev(ev,H.objects.impact(e));
        if(e.d.bell)moving.push(ring(e));
        if(C.SHADES.includes(e.id)&&ev==='reveal'&&C.when(w,C.leftover.shade.if)){
          set('shade_'+e.id);S.shade[e.id]=1;
        }
      }
      const line=result(r,src,copied);
      if(line)msgs.add(line);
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
    if(f){f.cast=0;H.castArt.result(f,c.R);}
    if(msgs.size) U.log([...msgs].slice(0,3));
    reply(c);
    await H.wait(350);
    const marks=C.marks(w,c);
    for(const m of marks){
      set(m.set);
      if(m.set.startsWith('charm_')){events.push({ev:m.set.slice(6)});U.toast('まじないを 見つけた！','gold');}
      if(m.txt)await scene(m.txt);
    }
    if(marks.length || c.R.some(r=>C.SHADES.includes(r.e.id)&&r.ev==='reveal'))Y.undo.length=0;
    if((c.ok&&(c.who.place||c.who.map))||w.step==='j2'&&C.townLit(c))await H.winterMagic.answer(c);
    if(w.place==='tw1' && C.shadeDone(w) && C.owes(S,'seven') && C.when(w,C.leftover.shade.if))await scene(C.leftover.shade.txt);
    Y.record(events);
    await H.chapters.get(1).sides.gifts(true);
    await B.complete(c);
    Q.fx=[];Q.to=null;Q.letter=null;Q.focus='fx';Q.marks=[];
    if(!Q.who?.id||!w.g(Q.who.id)) Q.who=null;
    B.sync(); await B.after(c);
  });
  B.tick = dt => {
    if(W.fighting || H.busy() || document.hidden || H.$('#over.on,#top.on') || Q.fx.length || Q.pop)return;
    B.clock+=dt;
    if(!W.ents.some(e=>e.copies))return;
    const faded=C.fade(H,w);
    if(!faded.length)return;
    U.log(faded.slice(0,3).map(r=>L.text('fade',r.e)));Y.record(faded);U.refresh();
  };
})(window.HV,window.Ch2,HV.winter);
