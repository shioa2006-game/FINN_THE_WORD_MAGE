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
  const label = k => C.tags[k]?.label || H.things[k]?.name;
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
    // 二章は力で倒してもしずめても、同じ経験。教室と雪合戦は負けても同じ。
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
        u.d = { ...u.d, w:art?.w || d?.w || 142, h:art?.h || d?.h || 170 };
      } else if (u.side === 'o') {
        Object.assign(u.s, u.d.st);
        if (u.kind === 'candle') { u.s.fire = 1; u.s.light = 1; }
        if (cfg.winter === 'snowball') {
          if (u.kind === 'icefountain') { u.x = 700; u.y = 540; }
          else { u.x = 858; u.y = 601; }
        }
      }
    }
    if (cfg.helper) addPerson(b,cfg.helper.who,[610,535],true);
  };
  function addPerson(b,k,at,ghost=false) {
    const u = H.laws.make(H.things[k],k);
    Object.assign(u,{side:'o',x:at[0],y:at[1],t:{},ghost});
    b.ents.push(u);
  }
  async function face(b, name, back) {
    const f = C.fights.kagami.faces[name], u = b.ents.find(q => q.kind === 'kagami');
    u.winterPose = back ? '' : f.pose;
    await say(back ? f.back : f.txt);
  }
  async function turn(b) {
    // 返事は一手を使わない。二度目の入力で写しや休みの巡を進めない。
    if (b.seenTurn === b.turn) return;
    b.seenTurn = b.turn;
    const f = C.fights[b.opt.winter], stolen = Object.keys(b.away);
    const v = R.turn(H,b);
    for (const q of stolen) if (!b.away[q]) U.log(label(q)+'の 名札が もどってきた。');
    for (const q of b.faded) U.log(B.get(b,q.id).name+'に 写した「'+q.letters.map(kana).join('・')+'」が うすれた。');
    if (b.faded.length) H.play.record([{ev:'fade'}]);
    if (f.guest && b.turn === f.guest.from) addPerson(b,f.guest.kind,f.guest.at);
    if (b.face && !B.get(b,b.face)?.t.still) {
      if (b.face === 'fin') await face(b,b.face,true);
      b.ents.find(q => q.kind === 'kagami').winterPose = '';
      b.face = '';
    }
    if (v) { b.face = v.face; await face(b,v.face,false); }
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

  // 名札の返事と、名ざしの文は別。しおりを使う返事だけは手番を消費しない。
  A.tagWhy = name => {
    const b = H.bt;
    if (!b?.slots?.includes(name)) return '戦いの前に、しおりを はさもう。';
    if (name === 'pupilB' && H.F('white_pupilB')) return '白いままの 名札だ。';
    if (b.away[name]) return 'その名札は、カラスが くわえている。';
    return ({once:'もう この戦いで 呼んだ。',turn:'この巡は、もう 一人 呼んだ。',voice:'声が 二つ いる。',none:'名札が ない。'})[R.canTag(b,name)] || '';
  };
  A.tag = name => {
    const why = A.tagWhy(name);
    if (why) { U.tip(why); return false; }
    return H.fight.special({k:'tag',name});
  };
  A.reply = (b,name) => {
    const q = C.tags[name].battle, open = q && C.when(world(),q.open);
    const r = R.tag(H,b,name,open);
    if (r.why) return [];
    H.audio.se('pal');
    U.log(label(name)+'「'+r.say+'」');
    U.tip(open ? q.t : 'がんばれの声で、声が 三つ もどる。');
    return A.link(b,r.hits);
  };

  // 二人の間で手当てを一回だけ分ける。もらった側からは跳ね返さない。
  A.link = (b,hits) => {
    if (!b.link) return hits;
    const {a,z} = b.link;
    for (const h of hits.slice()) {
      if (!h.heal || (h.id !== a && h.id !== z)) continue;
      const t = B.get(b,h.id === a ? z : a);
      if (!t || t.gone || t.down) continue;
      const n = Math.min(t.max - t.hp,h.heal); t.hp += n;
      if (n) hits.push({id:t.id,heal:n,ev:'heal'});
    }
    return hits;
  };
  A.act = (b,id,work) => {
    if (b.twice !== id) return work();
    const u = B.get(b,id);
    if (u.down || u.t.still || u.s.sleep || u.s.ice) return work();
    b.twice = null; b.doubled = 1; u.t.might = 0;
    try { return work(); } finally { b.doubled = 0; }
  };
  A.cast = function* (b,sp) {
    const src = R.find(H,b,sp.who), before = B.foes(b);
    yield {type:'aim',targets:src.map(e=>e.id)};
    const charm = C.asCharm(H.lang.read(sp.fx).list), dest = typeof sp.to === 'string' ? {id:sp.to} : sp.to;
    const copied = src[0]?.copies?.[sp.letter];
    // 名ざしした本人がそこにいれば、通常の文の処理に渡す。A-1 の再帰で使用回数が二重になるのを避ける。
    if (sp.who.name && src[0] && !src[0].t.still && !before.some(e=>e.d.onCall)) sp = {...sp,who:{id:src[0].id}};
    if (charm && C.charms[charm].to) {
      const z = dest && R.find(H,b,dest)[0];
      b.charms = !!z && z !== src[0] && z.side === (C.charms[charm].to === 'pal' ? 'a' : 'e');
    }
    const out = A.act(b,'fin',()=>R.run(H,b,sp));
    b.charms = true;
    if (out.charm) {
      H.S.charms[charm] = 1; H.setF('charm_'+charm);
      H.play.record([{ev:charm}]); U.log('まじない「'+C.charms[charm].name+'」！');
    }
    const hits = out.steps.flatMap(q=>q.hits);
    for (const u of before.filter(q=>q.gone === 'calm')) {
      // 言葉が重なった時は、おさまった語のところで知らせる。
      const h = hits.filter(q=>q.id === u.id).at(-1);
      if (h) { h.calm = 1; if (u.d.calmText) h.note = u.d.calmText; }
      else (out.steps.filter(q=>q.hits.length).at(-1) || out.steps.at(-1))?.hits.push({id:u.id,calm:1,note:u.d.calmText});
    }
    if (hits.some(h=>h.ev === 'copy')) {
      const ev = C.recOf('copy',sp.letter,copied);
      if (ev) H.play.record([{ev}]);
    }
    for (const step of out.steps) {
      if (step.far && !step.hits.length) U.log('返事は とおい。ここには いないようだ。');
      for (const h of step.hits) {
        if (h.ev === 'copy' && !h.note) h.note = '{n}に「'+kana(h.letter)+'」が 写った。もとの字は、消えていない。';
        if (h.ev === 'renew') h.note = '{n}の「'+kana(h.letter)+'」の写しが、また 濃くなった。';
      }
      A.link(b,step.hits);
      yield step;
    }
  };
  A.afterCast = async (b,sp,hits,cfg) => {
    if (cfg.guest && sp.to === cfg.guest.kind && hits.some(h=>h.to === cfg.guest.kind)) {
      cfg.guestHit = true;
      H.setF('snowball_odile',today());
      await say(cfg.guest.hit.txt);
      return cfg.guest.hit.end;
    }
    if (b.face && hits.some(h=>h.ev==='called' && h.id===b.face)) {
      await face(b,b.face,true); b.face = '';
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
    const st = A.act(b,k,()=>B.friendAct(b,k,pick || B.autoFriend(b,k)));
    if (st) A.link(b,st.hits);
    return st;
  };
  A.orders = b => {
    const opts = [];
    const cmd = C.fights[b.opt.winter].command;
    if (cmd?.when(b)) opts.push(['command',cmd.label,'ふるえている 小指に、思い出してほしい。']);
    if (H.F('skill_nobashi')) opts.push(['lotta','ロッタ　のばし歌','この巡に、相手の ねむり・ぬれ・くらみを 一巡 のばす。']);
    if (H.F('skill_nanori')) opts.push(['nils','ニルス　名のり','この巡に、相手の目を ひきつけ、つぎの 一撃を かわす。']);
    return opts.map(([k,title,t])=>{
      const u = B.get(b,k), off = u && (u.down || u.t.still || u.s.ice || u.s.sleep);
      return '<button type="button" class="it '+(k==='command' || b.request?.[k] ? 'eqd':'')+'" data-i="'+k+'" '+(off?'disabled':'')+'><b>'+title+(b.request?.[k]?'（よやく）':'')+'</b>'+t+'</button>';
    }).join('');
  };
  A.order = (b,k) => {
    if (k === 'command') return H.fight.special({k});
    b.request ||= {};
    if (b.request[k]) delete b.request[k];
    else b.request[k] = k === 'lotta' ? 'sing' : 'nanori';
    U.tip(B.get(b,k).name+'への おねがいを '+(b.request[k]?'決めた。フィンの あとに 動く。':'とりけした。'));
  };
  A.item = (b,k,again) => {
    const info = C.items[k], hits = [];
    if (info.heal) {
      for (const u of info.heal === 8 ? [B.get(b,'fin')] : B.party(b)) {
        const heal = Math.min(info.heal,u.max - u.hp); u.hp += heal;
        hits.push({id:u.id,heal,ev:'heal'});
      }
      A.link(b,hits);
    } else if (info.voice) {
      b.voice = Math.min(b.maxVoice,b.voice + info.voice);
    } else if (info.again) delete b.tags[again];
    U.log(info.name+'！ '+(info.again ? label(again)+'を また 呼べる。' : info.t));
    return hits;
  };
  A.cookie = (b,done) => {
    const o = U.modal('<h2>もう一度 呼びたい人</h2><div class="list">'+Object.keys(b.tags).filter(k=>b.tags[k]).map(k=>'<button type="button" class="it" data-again="'+k+'">'+label(k)+'</button>').join('')+'</div>');
    o.querySelectorAll('[data-again]').forEach(q=>q.onclick=e=>{
      e.stopPropagation(); o.close(); done({k:'item',i:'cookie',again:q.dataset.again});
    });
  };

  // 装備の変更は魔法書の既存画面を使用。店に並べる品だけ場所・時期で分ける。
  // 日どりは台本が進める。端末の時計や読み直しでは品切れを解除しない。
  const today = () => H.S.f.day || 1;
  A.shop = (who='borg') => {
    const w = world(), s = H.S, forge = who === 'uncle', plan = C.forge;
    const stall = {borg:'ボルグの どうぐ屋',hanne:'ハンネの パン屋',uncle:'バルドルの 鍛冶場'}[who];
    const gear = Object.keys(G.EQ).filter(k=>{
      const e = G.EQ[k];
      return e.price && !s.bag.includes(k) && (e.at || 'borg') === who && C.when(w,e.open);
    });
    const items = G.stock().filter(k=>{
      const i = G.ITEMS[k];
      if (i.daily && w.step === 'j3b') return who === i.shop;
      return (i.shop || 'borg') === who && (i.price || i.daily) && C.when(w,i.open);
    });
    const offer = (k,slot) => {
      const e = (slot ? G.EQ : G.ITEMS)[k], have = !slot && itemCount(k);
      const got = e.daily && s.f.cookieDay === today();
      return '<button type="button" class="it" '+(slot?'data-e':'data-i')+'="'+k+'" '+(got || s.coin<e.price?'disabled':'')+'><b>'+e.name+'　'+(e.daily ? got?'今日は もらった':'日に ひとつ' : e.price+'コイン')+'</b>'+e.t+(slot?'':'（いま '+have+'こ）')+'</button>';
    };
    const smith = forge && C.when(w,plan.open);
    const cost = H.F(plan.free) ? '金づちの お礼で 一回無料' : '星鉄を 一つつかう';
    const menu = gear.map(k=>offer(k,true)).concat(items.map(k=>offer(k,false))).join('');
    const staffs = s.bag.filter(k=>G.EQ[k].slot==='staff').map(k=>{
      const n = s.mods[k] || 0;
      return '<button type="button" class="it" data-forge="'+k+'" data-e="'+k+'"><b>'+G.EQ[k].name+'　'+n+' / '+plan.per+'</b>'+G.desc(k)+'</button>';
    }).join('');
    const o = U.modal('<h2>'+stall+'<small>'+s.coin+' コイン</small></h2><div class="list">'+menu+'</div>'+
      (smith?'<h2>鍛えなおす<small>星鉄 ×'+itemCount('hoshi')+'　'+cost+'</small></h2><p>一回で 力 +1。二回目は 得意な 言葉も +2。</p><div class="list">'+staffs+'</div>':menu?'':'<p>いまは 品切れだ。</p>'),'wide');
    H.paintItems(o);
    o.querySelectorAll('[data-e],[data-i]').forEach(btn=>btn.onclick=async ev=>{
      ev.stopPropagation();
      if (btn.disabled) return;
      if (btn.dataset.forge) return forgeStaff(btn.dataset.forge,o);
      const k = btn.dataset.e || btn.dataset.i, d = (btn.dataset.e ? G.EQ : G.ITEMS)[k];
      if (s.coin < d.price || (d.daily && s.f.cookieDay === today())) return;
      s.coin -= d.price;
      if (btn.dataset.e) H.give(k);
      else {
        H.audio.se('item'); s.items[k] = itemCount(k) + 1;
        if (d.daily) H.setF('cookieDay',today());
      }
      const quest = d.bought && !H.F(d.bought.set);
      if (quest) H.setF(d.bought.set);
      U.refresh(); H.save();
      if (quest) { o.close(); await H.hold(()=>say(d.bought.txt)); }
      else A.shop(who);
    });
  };
  function forgeStaff(k,o) {
    const f = C.forge, s = H.S, n = s.mods[k] || 0, free = H.F(f.free);
    const reason = n >= f.per ? 'full' : !free && itemCount('hoshi') < f.cost.hoshi ? 'none' : '';
    if (reason) { o.close(); return H.hold(()=>say(f.say[reason].join('\n'))); }
    const price = free ? '金づちの お礼を 使う' : '星鉄を 一つ 使う';
    const q = U.modal('<h2>'+G.EQ[k].name+'を 鍛えなおす？</h2><p>'+price+'。魔法の力 +1。'+
      (n?'さらに '+f.best[k].map(kana).join('・')+' +2。':'')+'</p><div class="opts"><button class="btn gold" type="button" data-do>鍛えなおす</button><button class="btn" type="button" data-x>もどる</button></div>','','top');
    q.querySelector('[data-do]').onclick = ev=>{
      ev.stopPropagation(); q.close(); o.close();
      s.mods[k] = n+1;
      if (free) H.setF(f.free,0); else s.items.hoshi -= f.cost.hoshi;
      H.audio.se('item'); H.book.wear(); H.save();
      H.hold(()=>say((f.say[k] || f.say['']).join('\n')));
    };
  }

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
          if (r.t) U.toast('<b>Lv '+n+'</b><br>'+r.t,'gold',4500);
          if (r.talk) await say(r.talk);
        }
      });
    };
    if (levels.length) H.later(show,1600 / H.speed);
  };
})(window.HV,window.Ch2);
