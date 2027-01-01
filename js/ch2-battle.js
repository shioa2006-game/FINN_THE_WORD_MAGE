/* 冬の戦い。決まりと台詞は A-1b、巡を進めるのは第一章と共通の fight.js。 */
((H, C) => {
  'use strict';
  if (!C?.rules) return;
  const A = H.winterFight = {}, B = H.battle, U = H.ui, G = H.gear, R = C.rules;
  const world = () => H.winter.world();
  const say = async txt => {
    if (!txt) return;
    await H.winter.run(C.flow(txt, world()));
    U.talkClose();
  };
  Object.assign(G.NEED, C.level.need);
  const kana = k => H.WORDS[k]?.kana || ({ice:'氷', heavy:'重さ', small:'小ささ'})[k] || '字';
  const itemCount = k => H.S.items[k] || 0;

  // 三つの声と十四の文は戦いの前に選ぶ。やり直しても同じ相手。
  A.setup = (id, s) => {
    const f = C.fights[id], opt = { ...f.opt, winter:id, optional:!f.must, noItem:f.noItem };
    if (opt.hist === 'hist14') opt.hist = s.hist.slice(0,14).map(q => q.fx.slice());
    if (opt.voices === 'pick3') {
      const pool = Object.keys(C.voices);
      opt.voices = Array.from({length:3}, () => pool.splice(Math.floor(Math.random()*pool.length),1)[0]);
    }
    return { ...f, winter:id, opt, noFlee:opt.noFlee || f.anyEnd, noReward:true, steal:false,
      intro:f.intro ? () => say(f.intro) : null, onTurn:turn,
      after1:f.after1 ? b => f.after1(H, b) : null, lose:f.loseTip };
  };
  A.start = async id => {
    const cfg = A.setup(id, H.S), f = C.fights[id], won = H.F('f_'+id);
    if (won && f.must) return 'win';
    const result = await H.fight.start(cfg);
    if (result === 'flee') return result;
    const win = result === 'win', resolved = win || f.anyEnd;
    const calm = win && (H.fight.last.every(e => e.g === 'calm' || e.g === 'flee') || f.command && H.F(f.command.set));
    if (win && id==='mogomogo' && H.fight.last.some(e=>e.sent)) H.setF('voice_sent');
    if (resolved) H.setF('f_'+id, H.S.f['f_'+id] || today());
    H.setF((win ? (calm && !f.soft ? 'c_' : 'w_') : 'l_')+id, today());
    if (!cfg.guestHit) await say(win ? f.win : f.lose);
    if (!resolved) return result;
    const s = H.S;
    if (win) {
      s.wins++;
      H.fight.last.forEach(({k,g}) => {
        if (g === 'calm' || g === 'flee') { s.beasts[k].c++; s.calms++; }
        else s.beasts[k].w++;
      });
    }
    // 力で倒してもしずめても、同じ経験。雪合戦は負けても同じ。
    if (!won) {
      const xp = C.expOf(id,H.beasts), coins = f.foes.reduce((a,k) => a + H.beasts[k].coin,0);
      s.coin += coins; H.gain(xp,1);
      H.audio.se('win');
      U.toast('<b>'+(win ? calm ? 'おだやかに おさめた！' : 'きりぬけた！' : 'おつかれさま！')+'</b><br>経験 +'+xp+(coins?'　'+coins+' コイン':''),'gold victory',3000);
      await H.wait(600);
      if (win) {
        await say(f.prize);
        if (id === 'brun2' && !world().has('brun')) await say('@tag brun');
      }
    }
    H.play.showLv?.(); H.play.hud();
    return result;
  };

  // 第二章の定義は絵の鍵と敵の鍵を分けている。選択・図鑑には敵の鍵を残す。
  A.arrange = (b, cfg) => {
    for (const u of b.ents) {
      if (u.side === 'e') {
        const d = H.things[u.d.art], art = window.WinterCreatures?.list.find(q => q.id === u.d.art);
        // 反射は、直前の文がはめ込まれた鏡縁から放つ。
        if(u.kind==='kagami')u._tip={x:-99,y:-210};
        u.d = { ...u.d, w:art?.w || d?.w || 142, h:art?.h || d?.h || 170 };
      } else if (u.side === 'o') {
        Object.assign(u.s, u.d.st);
        if (u.kind === 'candle') { u.s.fire = 1; u.s.light = 1; }
        if (cfg.winter === 'snowball') {
          u.x = 727; u.y = 434;
        }
      }
    }
    if (cfg.winter==='snowball') {
      B.foes(b).forEach((u,i)=>{u.x=[1055,1196,1345][i];u.y=[548,480,586][i];});
      R.snowRound(H,b);
    }
    if (cfg.winter==='mogomogo') {
      B.foes(b).forEach((u,i)=>{u.x=962+191*i;u.y=i===1?477:592;});
      B.get(b,'env1').y=558;
    }
    if (cfg.winter==='katappo') B.foes(b).forEach((u,i)=>{u.x=982+290*i;u.y=563;});
    if (cfg.winter==='yubikiri') B.foes(b).forEach((u,i)=>{u.x=1033+185*i;u.y=560;});
    if (cfg.winter==='tsurara') B.foes(b).forEach((u,i)=>{
      u.x=908+182*i;u.y=i%2?611:443;
      u._h=u.s.perch?0:56;
    });
    if (cfg.helper) addPerson(b,cfg.helper.who,[594,568],true);
  };
  function addPerson(b,k,at,ghost=false) {
    const u = H.laws.make(H.things[k],k);
    Object.assign(u,{side:'o',x:at[0],y:at[1],t:{},ghost});
    b.ents.push(u);
  }
  // 上段の声・コウモリも、着地したときは塔の床まで下りる。
  function landing(b) {
    for(const u of B.foes(b)) {
      if (u.kind==='mogomogo' && u.no===2) u.y=u.s.heavy?558:477;
      if (u.kind==='tsurara' && u.no%2) u.y=u.s.heavy?568:443;
    }
  }
  async function turn(b) {
    const f = C.fights[b.opt.winter];
    R.turn(H,b);
    landing(b);
    for (const q of b.faded) U.log(B.get(b,q.id).name+'に 写した「'+q.letters.map(kana).join('・')+'」が うすれた。');
    if (b.faded.length) H.play.record([{ev:'fade'}]);
    if (f.guest && b.turn === f.guest.from) {
      addPerson(b,f.guest.kind,[1580,f.guest.at[1]-40]);
      const teacher=B.get(b,f.guest.kind);
      await H.stage.move(teacher,...f.guest.at,870,0,1);
      U.say(teacher,'そろそろ 授業の……',2200);
    }
    if (b.opt.winter==='snowball' && b.turn===2) {
      const u=B.get(b,'bigSnow');
      if (u) { H.audio.se('charge'); U.say('lotta','今度は ごろごろ 来た！',2800); }
    }
    if (f.command?.when(b) && !b.offered) {
      b.offered = true;
      await say(f.onHalf);
      U.tip('「作戦」で、'+f.command.label+'ことが できる。');
    }
  }
  A.command = async b => {
    const c = C.fights[b.opt.winter].command;
    if (!c?.when(b)) return;
    const result = c.run(b);
    if(result==='win')b.showEnding=true;
    H.setF(c.set);
    H.audio.se('pal');
    await say(c.txt);
    return result;
  };
  A.helper = async (b, f) => {
    const a = f.helper;
    if (!a || b.turn % a.every) return;
    const u = B.get(b,a.who), target = B.foes(b)[0];
    if (!target) return;
    U.say(u,a.say[(b.turn/a.every-1)%a.say.length]);
    u.cast = 1;
    await H.play.fly('tor',[target],false,u);
    u.cast = 0;
    return { id:target.id, dmg:B.strike(b,target,a.dmg(b),{w:'tor'}), ev:'zap' };
  };

  A.cast = function* (b,sp) {
    const from=R.find(H,b,sp.who)[0], copied=from?.copies?.[sp.letter];
    const to=typeof sp.to==='string'?{id:sp.to}:sp.to;
    const dest=sp.letter&&to ? R.find(H,b,to).filter(e=>e!==from) : [];
    const words=H.lang.read(sp.fx).list;
    let index=0,previous;
    for (const step of R.castSteps(H,b,sp)) {
      landing(b);
      // 直前の一語を表示してから、次の判定へ進む前に転写する。段数と消費は共通のまま。
      if(step.type==='word'){
        index++;
        const stationary=step.hits.length && step.hits.every(h=>!h.to && !h.calm && !h.say && !B.get(b,h.id)?.gone);
        const targets=stationary ? step.hits.map(h=>h.id).join(',') : '';
        step.quick=!!targets && previous===targets && step.tok.w!=='mira';
        previous=targets;
      }
      const next=words[index];
      if(next?.w==='mira' && !next.neg && from && !from.gone && !from.down && R.letters(from).includes(sp.letter))
        step.transfer=[from,dest.filter(e=>!e.gone&&!e.down),sp.letter];
      if (step.far) U.log('返事は とおい。ここには いないようだ。');
      for (const h of step.hits || []) {
        if (h.ev === 'copy') {
          const ev = C.recOf('copy',sp.letter,copied);
          if (ev) H.play.record([{ev}]);
          if (!h.note) h.note = '{n}に「'+kana(h.letter)+'」が 写った。もとの字は、消えていない。';
        }
        if (h.ev === 'renew') h.note = '{n}の「'+kana(h.letter)+'」の写しが、また 濃くなった。';
      }
      yield step;
    }
  };
  A.afterCast = async (b,sp,hits,cfg) => {
    if (cfg.guest && hits.some(h=>h.to === cfg.guest.kind && B.get(b,h.id)?.d.snowShot)) {
      cfg.guestHit = true;
      b.showEnding = true;
      H.setF('snowball_odile',today());
      await say(cfg.guest.hit.txt);
      return cfg.guest.hit.end;
    }
  };
  A.showReading = async h => {
    const u = B.get(H.bt,h.id);
    u.winterPose = 'say';
    await say('-|'+h.say);
    u.winterPose = '';
  };
  A.pose = u => {
    const it = u.intent, k = it.mirror || (it.gust ? 'gust' : it.dive ? 'dive' : it.roll ? 'roll' : it.k);
    return u.d.pose?.[k] || '';
  };

  A.friend = (b,k) => {
    const pick = b.request?.[k];
    if (pick) delete b.request[k];
    return B.friendAct(b,k,pick || B.autoFriend(b,k));
  };
  A.orders = b => {
    const opts = [];
    const cmd = C.fights[b.opt.winter].command;
    if (cmd?.when(b)) opts.push(['command',cmd.label,'ふるえている 小指に、思い出してほしい。']);
    if (H.F('skill_nobashi')) opts.push(['lotta','ロッタ　のばし歌','この巡に、相手の ねむり・つる・くらみを 一巡 のばす。']);
    if (H.F('skill_nanori')) {
      const reason=R.nanoriBlock(b);
      opts.push(['nils','ニルス　名のり',reason || '一人を ねらう攻撃を 引きつけ、最初の一撃を かわす。次の２巡は おやすみ。',reason]);
    }
    return opts.map(([k,title,t,reason])=>{
      const u = B.get(b,k), off = reason || u && (u.down || u.s.ice || u.s.sleep);
      return '<button type="button" class="it '+(k==='command' || b.request?.[k] ? 'eqd2':'')+'" data-i="'+k+'" '+(off?'disabled':'')+'><b>'+title+(b.request?.[k]?'（よやく）':'')+'</b>'+t+'</button>';
    }).join('');
  };
  A.order = (b,k) => {
    if (k === 'command') return H.fight.special({k});
    if (k === 'nils' && (!H.F('skill_nanori') || R.nanoriBlock(b))) return;
    b.request ||= {};
    if (b.request[k]) delete b.request[k];
    else b.request[k] = k === 'lotta' ? 'sing' : 'nanori';
    U.tip(B.get(b,k).name+'への おねがいを '+(b.request[k]?'決めた。フィンの あとに 動く。':'とりけした。'));
  };
  A.item = (b,k) => {
    const info = C.items[k], hits = [];
    if (info.heal) {
      for (const u of info.heal === 8 ? [B.get(b,'fin')] : B.party(b)) {
        const heal = Math.min(info.heal,u.max - u.hp); u.hp += heal;
        hits.push({id:u.id,heal,ev:'heal'});
      }
    } else if (info.voice) {
      b.voice = Math.min(b.maxVoice,b.voice + info.voice);
    }
    U.log(info.name+'！ '+info.t);
    return hits;
  };

  // 雪をはらう、手をつなぐ、指をほどく。選べる間は本体と同じ行列で描く。
  const P=H.pen;
  A.animate=async (b,st)=>{
    if(b.opt.winter==='snowball'){
      await Promise.all(st.hits.map(async h=>{
        const q=B.get(b,h.id);
        if(!q?.d.snowShot || !h.to)return;
        [q.x,q.y]=H.fight.pos[q.id];
        await A.throwBall(q,B.get(b,h.to));
      }));
    }
    if(b.opt.winter==='mogomogo' && st.hits.some(h=>h.say)){
      const axel=B.get(b,'axel');
      await Promise.all(b.ents.filter(e=>e.m?.collected || e.m?.read).map(e=>{
        e.fade=3;
        if(e.m.read) { e.winterPose='say'; return; }
        return H.stage.move(e,axel.x+42,axel.y-37,470,78);
      }));
      H.audio.se('pal');
    }
    if(b.opt.winter==='katappo' && st.hits.some(h=>h.to&&h.calm)){
      const pair=b.ents.filter(e=>e.d.pair==='katappo');
      await Promise.all(pair.map((e,i)=>{
        e.fade=3; e.flip=!!i; e.winterPose='pair';
        return H.stage.move(e,1093+i*78,560,500,48);
      }));
      H.audio.se('pal');
    }
  };
  A.toss=async (b,u,target)=>{
    const q=H.laws.make({kind:'winterBall',snowShot:1,size:1,w:54,h:54},'ourSnow');
    Object.assign(q,{x:u.x+52,y:u.y-79,side:'o',t:{},ghost:true});
    b.ents.push(q);
    H.castArt.cue(u,'joy',.78,'happy');
    try { await A.throwBall(q,target); }
    finally { b.ents.splice(b.ents.indexOf(q),1); }
  };
  A.throwBall=async (ball,target)=>{
    const principal=target.kind==='odile';
    ball.fade=3;
    H.audio.se('whoosh');
    const roll=ball.size0===3 && !ball.s.up;
    // 中庭の奥行きと浮いた雪玉の高さを戻す。弾の中心を冠の上へ。
    const head=H.stage.head(target),spot=H.objects.pos(target);
    const delta=principal?(spot.y-head.y-H.stage.box(ball).h*.45-(ball._h||0))/.76:roll?0:42;
    await H.stage.move(ball,target.x,target.y-delta,roll?510:355,roll?12:76);
    const q=H.stage.body(ball);
    ball.gone='used'; ball.fade=0;
    if(principal)target.snowHat=1;
    H.fx.burst('smoke',q.cx,principal?head.y:q.cy,roll?17:9,{v:185,r:18,col:['#fff','#d3f2ff','#f4fdff']});
  };
  function memory(c,e,fx){
    // 予告と同じ文の末尾は大きく。長文は直前二語と、それより前の字数を縁に残す。
    const all=H.lang.read(fx).list;
    const recent=all.slice(-3).reverse();
    P.at(c,e._tip.x,e._tip.y,1,0,()=>{
      P.p(c,'M0 0Q-42 48 2 137',null,'#381934',7);
      P.p(c,'M0 0Q-42 48 2 137',null,'#ebbf72',3);
      for(const [i,tok] of recent.entries()){
        const x=i?-21+i*5:0,y=i?21+42*i:0,r=i?20:33;
        P.e(c,x,y,r+3,r+3,'#ffdd93','#39213d',2.8);
        P.e(c,x,y,r,r,P.rg(c,x-6,y-16,3,r*1.6,'#645e96','#1d2244','#291641'),'#a16244',2);
        P.glyph(c,tok.w,x,y,r*1.47,'#fff8ec',4);
        P.glyph(c,tok.w,x,y,r*1.47,wordsColor(tok.w),2.45);
        if(tok.neg){
          P.e(c,x-r*.76,y-r*.78,r*.57,r*.57,'#43266c','#ffebac',2);
          P.glyph(c,'non',x-r*.76,y-r*.78,r*.85,'#fffbe4',2.9);
        }
      }
      if(all.length>3){
        P.rr(c,-24,128,49,27,11,'#29204a','#ffdb89',2);
        c.textAlign='center';c.font=P.font(19);c.fillStyle='#fffbe3';
        c.fillText('+'+(all.length-3),0,148);
      }
    });
  }
  const wordsColor=k=>H.WORDS[k]?.hue||'#a0eeff';
  A.paint=(c,e,t,probe)=>{
    if(e.d.snowShot){
      const r=e.d.w/2, calm=H.opts.calm;
      if(!probe && !e.hold && e.s.move) {
        P.at(c,0,-r,r/34,0,()=>{
          P.p(c,'M18 -14Q56 -14 76 -6M12 -4Q46 -4 66 3M15 6L52 11',null,'#f7ffffcc',3.2);
          for(let j=0;j<6;j++){
            const k=calm?j/6:(t*1.7+j/6)%1;
            P.e(c,28+56*k,5+12*Math.sin(j*7.9),3-k*2,2.8-k*2,'#fff');
          }
        });
      }
      P.at(c,0,-r,r/34,e.s.up||calm?0:-t*1.4,()=>{
        P.p(c,'M-32 -1Q-33 -20 -17 -26Q-8 -35 8 -32Q29 -29 31 -10Q36 4 27 19Q13 37 -5 32Q-29 28 -32 8Z',
          P.rg(c,-6,-12,1,50,'#fffef5','#f1fcff','#b9e5ff','#7094d2'),'#354472',2.7);
        P.p(c,'M-27 1Q-21 23 5 20L0 25Q12 25 24 18Q9 35 -7 29Q-25 24 -27 1Z','#6893d777');
        P.p(c,'M-23 -10Q-18 -27 2 -26L14 -21Q-6 -25 -23 -10Z','#fff');
        for(const [x,y,d] of [[9,13,2.6],[-5,17,2],[18,5,1.6],[22,11,1.9],[-20,1,2.1]]){
          P.e(c,x,y,d,d*.7,'#7599d2aa');P.e(c,x,y+1,d*.9,d*.5,'#fff');
        }
        P.star(c,-17,-16,7,'#fff');
      });
      return true;
    }
    if(e.snowHat){
      H.castArt.draw(c,e,t,{});
      P.at(c,0,-H.stage.dim(e)[1]+4,.89,.08,()=>{
        P.p(c,'M-31-3Q0-25 31-4L23 20Q0 26-23 20Z',P.lg(c,-29,0,30,0,'#392858','#645285','#34284f'),'#281939',2.6);
        P.p(c,'M-28 11Q1 19 27 11L23 21Q0 26-23 21Z',P.lg(c,-26,17,26,16,'#965130','#ffdc73','#fff4c5','#bd6b30'),'#3d2342',2.1);
        P.p(c,'M0 11L7 20L0 29L-7 20Z','#548ad5','#744229',2.2);
        P.star(c,-1,18,3,'#fff8d5');
        P.p(c,'M-45 5Q-44 -9 -30 -8Q-29 -28 -5 -24Q7 -31 21 -17Q38 -18 38 -5Q54 -1 43 8Q28 15 15 8L9 18Q0 24 -4 11Q-37 17 -45 5Z',
          P.lg(c,0,-26,0,17,'#fffefa','#f1ffff','#a1cef8'),'#384672',2.6);
        P.p(c,'M-33 0Q-30 6-17 4M15-6Q27-9 30-3',null,'#a3d1f5',2);
        P.star(c,11,-19,6,'white');
      });
      return true;
    }
    if(e.kind==='katappo' && e.winterPose==='pair'){
      WinterCreatures.draw(c,'katappo',t,'pair',{single:true});
      return true;
    }
    if(e.kind==='mogomogo' && e.winterPose==='say'){
      WinterCreatures.draw(c,'mogomogo',t,'say');
      return true;
    }
    if(e.kind==='kagami'){
      const action=e.s.ice?'ice':e.s.sleep?'sleep':e.m?.open?'warp':e.hit?'hit':'idle';
      WinterCreatures.draw(c,'kagami',t,action,{ice:!!e.s.ice});
      H.winter.art.mirrorFrame(c,-298,-34,1.03);
      if(e.m?.copy?.length&&!probe)memory(c,e,e.m.copy);
      return true;
    }
    if(e.kind==='karasu'){
      const action=e.gone?'finish':e.winterPose || (e.act?'attack':e.s.sleep?'sleep':'idle');
      WinterCreatures.draw(c,'karasu',t,action,{airborne:!!e.s.up,ice:!!e.s.ice,word:e.m?.ate});
      return true;
    }
    if(e.d.pair==='yubikiri'){
      const action=e.winterPose || (e.hit?'hit':e.s.sleep?'sleep':'idle');
      WinterCreatures.draw(c,'yubikiri',t,action,{left:e.kind==='yubikiriL',ice:!!e.s.ice,promise:true});
      return true;
    }
    if(e.kind==='tsurara' && (e.s.perch || e.s.heavy)){
      // 爪の支点を氷柱の下端に。地面に落とされた個体も翼を畳む。
      const roof=e.s.perch&&!e.s.heavy;
      P.at(c,0,roof?-148:11,1,roof?Math.PI:0,()=>{
        WinterCreatures.draw(c,'tsurara',t,'fold',{ice:!!e.s.ice});
      });
      return true;
    }
    return false;
  };
  const freed=new WeakMap();
  function released(e,t){
    if(!e.gone)return 0;
    if(H.opts.calm)return 1;
    if(!freed.has(e))freed.set(e,t);
    const beat=(t-freed.get(e))*H.speed*(H.opts.fast?2:1);
    return H.ease(H.clamp((beat-(e.kind==='yubikiriL' ? .23 : .07))/.52,0,1));
  }
  A.behind=(c,t)=>{
    const b=H.bt;
    if(b.opt.winter==='snowball'){
      const teacher=B.get(b,'odile');
      if(!teacher)return;
      for(let i=0;i<8;i++){
        const x=1595-i*15,y=490+4.35*i+5*(i%2);
        if(x<teacher.x)break;
        P.e(c,x,y,7,4,'#6886b978','#e5f7ff',1.5,-.2);
      }
    } else if(b.opt.winter==='tsurara'){
      for(const u of b.ents)if(u.kind==='tsurara' && u.no%2){
        const y=u.y-131*H.stage.scaleOf(u);
        P.at(c,u.x,y,1,0,()=>{
          P.p(c,'M-50 -360L-24 -117L-11 -68L-13 -46L0 2L23 -123L38 -161L62 -360Z',
            P.lg(c,-35,0,32,0,'#508cd9','#c2fcff','#5981c6','#93e7fe'),'#313767',2.4);
          P.p(c,'M-13 -129L-7 -54L1 -18L9 -141L-5 -229Z','#dbffffac');
          P.p(c,'M-20 -281L-13 -147L-5 -97M22 -154L3 -49',null,'#fffaf5',2.2);
        });
      }
    } else if(b.opt.winter==='yubikiri'){
      // 紙は指の下に残る。倒した手は判定・予告・体力から外し、台座に描く。
      const x=1125,y=561;
      P.at(c,x,y,1,0,()=>{
        P.e(c,0,17,241,46,'#170d3266');
        P.rr(c,-212,-9,424,43,14,P.lg(c,-208,0,208,0,'#38304e','#695f7a','#958680','#48345c'),'#282044',3);
        P.rr(c,-209,13,418,5,2,'#b98751');
        P.rr(c,-219,-18,438,31,13,P.lg(c,0,-18,0,13,'#5c5276','#bea68d','#716080'),'#342548',2);
      });
      for(const u of b.ents)if(u.d.pair==='yubikiri'){
        if(u.gone) P.at(c,u.x,560,H.stage.scaleOf(u),0,()=>{
          WinterCreatures.draw(c,'yubikiri',t,'open',{left:u.kind==='yubikiriL',promise:true,release:released(u,t)});
        });
        else if(u.s.hid) P.at(c,u.x,H.stage.box(u).y,H.stage.scaleOf(u),0,()=>{
          c.globalAlpha=.3;
          WinterCreatures.draw(c,'yubikiri',t,'idle',{left:u.kind==='yubikiriL'});
        });
      }
    }
  };
  A.front=(c,t)=>{
    if(H.bt?.opt.winter!=='yubikiri')return;
    let fall=1;
    const held=['yubikiriR','yubikiriL'].map((kind,i)=>{
      const e=H.bt.ents.find(a=>a.kind===kind);
      if(!e)return false;
      const release=released(e,t);
      fall=Math.min(fall,release);
      if(release>.2||e.s.hid||e.s.ice||e.s.sleep||e.act)return false;
      const b=H.stage.box(e);
      return Math.abs(b.x-(1033+185*i))<8&&Math.abs(b.y-560)<12;
    });
    H.winter.art.promisePaper(c,1125,560+53*fall*fall,.89,t,held);
  };

  // 装備の変更は魔法書の既存画面で。商店ごとに品を分け、用意済みの装備は除外。
  const today = () => H.S.f.day || 1;
  A.shop = (who='borg') => {
    const w = world(), s = H.S;
    const stall = {borg:'ボルグの どうぐ屋',hanne:'ハンネの パン屋',uncle:'バルドルの 鍛冶場'}[who];
    const gear = Object.keys(G.EQ).filter(k=>{
      const e = G.EQ[k];
      return e.price && !s.bag.includes(k) && (e.at || 'borg') === who && C.when(w,e.open);
    });
    const items = G.stock().filter(k=>{
      const i = G.ITEMS[k];
      return (i.shop || 'borg') === who && i.price && C.when(w,i.open);
    });
    const offer = (k,slot) => {
      const e = (slot ? G.EQ : G.ITEMS)[k];
      return '<button type="button" class="it" '+(slot?'data-e':'data-i')+'="'+k+'" '+(s.coin<e.price?'disabled':'')+'><b>'+e.name+'　'+e.price+'コイン</b>'+e.t+(slot?'':'（いま '+itemCount(k)+'こ）')+'</button>';
    };
    const menu = gear.map(k=>offer(k,true)).concat(items.map(k=>offer(k,false))).join('');
    const o = U.modal('<h2>'+stall+'<small>'+s.coin+' コイン</small></h2><div class="list">'+(menu||'<p>いまは 品切れだ。</p>')+'</div>','wide');
    H.paintItems(o);
    o.querySelectorAll('[data-e],[data-i]').forEach(btn=>btn.onclick=ev=>{
      ev.stopPropagation();
      const k = btn.dataset.e || btn.dataset.i, d = (btn.dataset.e ? G.EQ : G.ITEMS)[k];
      if (btn.disabled || s.coin < d.price || btn.dataset.e && s.bag.includes(k)) return;
      s.coin -= d.price;
      if (btn.dataset.e) H.give(k);
      else {
        H.audio.se('item'); s.items[k] = itemCount(k) + 1;
      }
      U.refresh(); H.save(); A.shop(who);
    });
  };

  // 物語や戦闘で会話中のときは区切りまで待つ。別の記録に移った時は H.later が止める。
  A.levelUp = (a,b) => {
    if (H.S.ch !== 2) return;
    const levels = Object.keys(C.level.up).filter(n=>a<n && n<=b);
    const show = async () => {
      if (H.busy() || H.world.fighting || H.$('#over.on,#top.on') || !H.$('#talk').hidden) {
        H.later(show,400); return;
      }
      await H.hold(async()=>{
        for (const n of levels) {
          const r = C.level.up[n];
          if (r.t || r.ink) U.toast('<b>Lv '+n+'</b><br>'+(r.ink?C.ink.note(H):r.t),'gold',4500);
          if (r.talk) await say(r.talk);
        }
      });
    };
    if (levels.length) H.later(show,1600 / H.speed);
  };
})(window.HV,window.Ch2);
