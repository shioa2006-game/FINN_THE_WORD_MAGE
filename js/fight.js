/* 戦い：規則は battle.js。ここでは見せかたと、手番の受けわたしだけ */
(function () {
  'use strict';
  const HV = window.HV, P = HV.pen, G = HV.stage, W = HV.world, B = HV.battle, L = HV.laws, U = HV.ui, X = HV.fx, WD = HV.WORDS, Q = HV.sp, F = HV.fight = {}, se = n => HV.audio.se(n), INK = P.INK;
  let turn = null, flash = {};
  const id = i => B.get(HV.bt, i);
  const envDef = { stone: ['stone', '石'], rock: ['rock', '岩'], puddle: ['puddle', '水たまり'], bush: ['bush', 'しげみ'], lamp: ['rlamp', 'ランプ'], barrel: ['barrel', '樽'], log: ['log', '丸太'], bookpile: ['bookpile', '本の山'], can: ['can', 'じょうろ'] };
  const SPOT = [[720, 590], [810, 500], [650, 490], [850, 610]];

  F.start = async cfg => {
    const S = HV.S, initialItems = { ...S.items }, keep = { ents: W.ents, bgm: HV.audio.now }; W.stow(); await swirl(); W.fighting = 1; U.talkClose(); const sc0 = W.scene; if (!cfg.winter && HV.scenes[W.place + 'B']) W.scene = HV.scenes[W.place + 'B']; let res;
    // 手助けの選択はこの挑戦だけ。台本の設定やセーブに持ち越さない。
    let help = false;
    for (;;) {
      res = await round(cfg, help);
      if (res !== 'lose' || cfg.anyEnd) break;
      if (cfg.winter && !cfg.must) S.items = { ...initialItems };
      const choice = await lost(cfg);
      if (choice === 2) break;
      help = choice === 3;
      if (choice === 1) await HV.book.gearModal();
    }
    if (cfg.winter && !cfg.must && res !== 'win') S.items = { ...initialItems };
    // タブ非表示などで最後の手が描画されなくても、今回の戦いの結果を一度だけ集計する。
    F.last = HV.bt.ents.filter(e => e.side === 'e').map(e => ({ k:e.kind, g:e.gone, ...(e.m?.read ? {sent:true} : {}) }));
    await U.fade(1, 260); W.fighting = 0; W.scene = sc0; HV.bt = null; W.ents = keep.ents; W.ents.forEach(e => { if (!cfg.winter && e.d.person) { e.s = L.make(e.d, e.id).s; e.size = e.size0; } }); G.look(); G.snap(); X.clear(); U.clearSpell(); Q.marks = []; HV.audio.play(cfg.after || keep.bgm); U.hush(); await U.fade(0, 300);
    // 報酬だけの保存はしない。呼び出し元で群れ・授業・決闘の完了印をそろえて保存する。
    if (res === 'win' && !cfg.noReward) { reward(); await HV.wait(500); }
    HV.play.hud(); return res;
  };
  const swirl = async () => { se('charge'); G.look(800, 0, 1.16); await U.fade(1, 340, '#fff8e8'); };
  const defs = cfg => (cfg.env || ['stone']).map((k, i) => { const e = (cfg.winter && k === 'lamp' ? null : envDef[k]) || [k, HV.things[k].name]; return HV.thing(e[0], 'env' + i, SPOT[i][0], SPOT[i][1], k === 'puddle' ? { size: 1 } : {}); });
  async function round(cfg, help) {
    const S = HV.S, hero = HV.gear.hero(S), solo = cfg.solo, lv = hero.lv, fresh = [...new Set(cfg.foes)].filter(k => HV.beasts[k].see && !((S.beasts[k] || {}).w || (S.beasts[k] || {}).c)); const b = HV.bt = B.create({ hero, lotta: solo ? null : HV.gear.lotta(lv), nils: solo ? null : HV.gear.nils(lv), foes: cfg.foes, env: defs(cfg), palKnown: HV.access.palKnown(), scale: cfg.scale, help, opt: { ...cfg.opt, help, noFlee: cfg.noFlee, steal: cfg.steal, look: !solo && fresh.length, stale: S.words.length >= 4 }, tags: cfg.tags });
    b.first = cfg.foes; W.ents = b.ents; b.ents.forEach(e => { if (e.d.person && e.side === 'a') { const k = e.kind, d = HV.things[k]; e.d = Object.assign({}, d, { hp: e.max, noShadow: 0 }); const q = HV.gear.EQ; if (k === 'fin') { e.staff = (q[S.eq.staff] || {}).look; e.robe = (q[S.eq.robe] || {}).look; } } if (e.side === 'e' && e.d.person) { const d = HV.things[e.kind]; if (d) { e.d = Object.assign({}, e.d, { w: d.w, h: d.h }); } } if (e.side === 'e') e.d.flyer && (e._h = 60); });
    (cfg.carry || []).forEach((q, i) => { const e = b.ents.filter(z => z.side === 'e')[i]; if (!e) return; Object.assign(e.s, q.s); e.size = Math.max(0, e.size0 + q.size); if (q.dmg) e.hp = Math.max(1, e.hp - q.dmg); if (e.s.up && !e.d.flyer) e.t.up = 2; if (e.s.fire && !e.d.fireBody) e.t.fire = 2; if (e.s.ice) e.t.ice = 1; if (e.s.sleep) e.t.sleep = 2; }); const carry = cfg.carry; cfg.carry = null;
    if (cfg.winter) HV.winterFight.arrange(b,cfg);
    if (!cfg.winter || carry) B.plan(b);
    HV.castArt.opening(b.ents);
    cfg.foes.forEach(k => { S.beasts[k] = S.beasts[k] || { w: 0, c: 0 }; }); X.clear(); U.clearSpell(); Q.marks = []; G.look(); G.snap(); HV.audio.play(cfg.bgm || 'battle'); U.refresh(); await U.fade(0, 320, '#fff8e8'); const names = [...new Set(cfg.foes.map(k => HV.beasts[k].name))]; U.log(cfg.open || `${names.join('と ')}が あらわれた！`); await HV.wait(500); if (cfg.intro && !cfg.seenIntro) { cfg.seenIntro = 1; await cfg.intro(b); U.talkClose(); }
    for (; ;) {
      if (cfg.onTurn) { await cfg.onTurn(b); U.talkClose(); }
      if (!cfg.winter || b.chatTurn !== b.turn) { await chat(b, fresh); b.chatTurn=b.turn; } const lk = HV.lock; HV.lock = 0; U.refresh(); const act = await new Promise(r => { turn = r; const fin = id('fin'); if (fin.s.sleep || fin.s.ice) { HV.lock++; setTimeout(async () => { U.log(fin.s.ice ? 'フィンは 凍りついて 声が出ない！' : 'フィンは 眠ってしまっている……'); if (fin.s.ice) { fin.s.ice = 0; fin.t.ice = 0; } await HV.wait(800); HV.lock--; go({ k: 'skip' }); }, 60); } });
      HV.lock = lk + 1; U.refresh(); let r = null; try { r = await play(b, cfg, act); } finally { HV.lock--; } U.refresh(); if (r) { b.over = r; return r; }
    }
  }
  // ---- 仲間の ひとこと（はじめての相手は「わけ」に気づき、長びくほど 手がかりが はっきりする） ----
  const known = (b, k) => ((HV.S.beasts[k] || {}).c || 0) > 0 || b.ents.some(e => e.kind === k && e.gone === 'calm');
  const can = d => !d.fix || !!HV.fixFor(d, HV.S.words); // いま 知っている言葉で、わけを とける相手か
  const kinds = b => [...new Set(B.foes(b).map(e => e.kind))], up = i => { const e = id(i); return e && !e.down && !e.gone && !e.s.sleep; };
  const tell = async (who, t, ms) => { if (!up(who)) who = who === 'lotta' ? 'nils' : 'lotta'; if (!up(who)) return; U.say(who, t, ms || 2600 + t.length * 90); await HV.wait(650); };
  async function chat(b, fresh) {
    if (!id('nils') || !id('lotta')) return; const k0 = fresh.find(k => kinds(b).includes(k)); if (k0) { fresh.splice(0, fresh.indexOf(k0) + 1); await tell('nils', HV.beasts[k0].see, 5600); return; }
    b.told = b.told || {}; const k = kinds(b).find(q => !known(b, q) && !HV.beasts[q].boss); if (!k) return; const d = HV.beasts[k];
    if (b.turn >= 5 && !b.told['f' + k]) { b.told['f' + k] = 1; const f = HV.fixFor(d, HV.S.words); if (f) { await tell('nils', `……${b.told['h' + k] ? '' : 'あのこには、'}『${HV.lang.kana(f)}』は、どうかな。`, 5600); return; } }
    if (b.turn >= 3 && d.hint && !b.told['h' + k]) { b.told['h' + k] = 1; if (can(d)) await tell('lotta', d.hint, 5600); else await tell('nils', '……いまの ぼくらの言葉だと、とどかないかも。……きょうは、追いはらうだけで いいと思う。', 5600); return; }
    if (b.turn === 2 && b.stance === 'fight' && !HV.F('watchTip')) { HV.setF('watchTip'); await tell('lotta', 'わたしたちに 待ってて ほしいときは、「作戦」で 言ってね！', 5200); }
  }
  async function near(b, sp, T, said) {
    if (!id('nils')) return; const toks = HV.lang.read(sp.fx).list, foe = T.filter(e => e.side === 'e'), F0 = foe.length ? foe : T.some(e => e.side === 'o') ? B.foes(b) : [];
    for (const e of F0) { if (e.gone || known(b, e.kind)) continue; const l = foe.length ? HV.nearLine(e.d, toks) : e.d.near && e.d.near.env; if (l && !said[l[1]]) { said[l[1]] = 1; await tell(l[0], l[1]); return; } }
  }
  F.special = act => { if (!turn || HV.busy() || !HV.bt?.opt.winter) return false; go(act); return true; };
  const go = a => { if (turn) { const t = turn; turn = null; t(a); } };
  F.cast = sp => { if (!turn) return; const er = B.check(HV.bt, sp); if (er) { se('ng'); U.tip({ breath: `ひと息で 唱えられるのは ${HV.bt.breath}語まで。`, voice: '声が 足りない。「息をつく」で ととのえよう。', eaten: '食べられた字が、まじっている！' }[er]); return; } go({ k: 'cast', sp }); };
  F.side = k => { if (!turn || HV.busy()) return; if (k === 'del') { U.del(); return; } if (k === 'hist') { HV.play.hist(); return; } if (k === 'breath') go({ k: 'breath' }); else if (k === 'flee' && !HV.bt.opt.noFlee) { const o = U.modal('<h2>にげる？</h2><p>にげても、なにも失わない。相手は その場所に のこる。</p><div class="opts"><button type="button" class="btn" data-y>にげる</button><button type="button" class="btn gold" data-x>つづける</button></div>'); o.querySelector('[data-y]').onclick = e => { e.stopPropagation(); o.close(); go({ k: 'flee' }); }; } else if (k === 'item' && !HV.bt.opt.noItem) items(); else if (k === 'party' && U.hasPartner(HV.bt)) party(); };
  const items = () => {
    const S = HV.S, I = HV.gear.ITEMS;
    const allowed = k => S.items[k];
    const o = U.modal(`<h2>どうぐ<small>つかうと、フィンの番が おわる</small></h2><div class="list">${HV.gear.stock().filter(k=>!I[k].stuff).map(k => `<button type="button" class="it ${allowed(k) ? '' : 'no'}" data-i="${k}" ${allowed(k) ? '' : 'disabled'}><b>${I[k].name} ×${S.items[k] || 0}</b>${I[k].t}</button>`).join('')}</div>`); if (S.ch===2) HV.paintItems(o);
    o.querySelectorAll('[data-i]').forEach(q => { q.onclick = e => { e.stopPropagation(); if (q.disabled) return; o.close(); go({ k: 'item', i: q.dataset.i }); }; }); };
  const party = () => { const b = HV.bt, o = U.modal(`<h2>作戦<small>ロッタとニルスへ</small></h2><div class="list">${b.opt.winter ? HV.winterFight.orders(b) : ''}<button type="button" class="it ${b.stance === 'fight' ? 'eqd2' : ''}" data-i="fight"><b>いっしょに たたかって！${b.stance === 'fight' ? '（いま）' : ''}</b>${b.opt.winter==='snowball'?'二人も 雪玉を 投げる。ニルスは 守りと 手当ても。':'ロッタは 火とハンマー、ニルスは 守りと手当てと 不意打ち。'}</button><button type="button" class="it" data-i="watch"><b>手を出さないで。${b.stance === 'watch' ? '（いま）' : ''}</b>相手を きずつけず、声の はげましと 守りに まわる。相手の「わけ」を なんとかしたいときに。</button></div>`); o.querySelectorAll('[data-i]').forEach(q => { q.onclick = e => { e.stopPropagation(); o.close(); if (!['fight','watch'].includes(q.dataset.i)) return HV.winterFight.order(b,q.dataset.i); b.stance = q.dataset.i; b.request = {}; se('ok'); if (id('lotta')) U.say('lotta', b.stance === 'watch' ? 'わかった。きみに まかせる！' : 'よーし、いくよ！'); }; }); };

  // ---- 一巡 ----
  async function play(b, cfg, act) {
    let T0 = []; const fin = id('fin'), done = async () => { if (cfg.after1) { const r = await cfg.after1(b); if (r) return r; } fell(); const o = B.outcome(b); if (o) { await HV.wait(500); return o; } return null; }; let r;
    const fell = why => { const K = b.ko || []; b.ko = []; if (!K.length) return; const own = K[0].d.koText, N = K.map(e => e.name), n = N.length > 3 ? N[0] + 'たち' : N.join('と '); U.log(own ? own.replace('{n}', n) : `${n}は、${why || '目をまわして'} 逃げていった。`); };
    if (act.k === 'command' && (r = await HV.winterFight.command(b))) return r; // 決着しない一手（紙を読む）は、仲間と相手の番へ続く
    if (act.k === 'flee') { se('whoosh'); U.log('うまく にげきった！'); await HV.wait(600); return 'flee'; }
    if (act.k === 'breath') { const q = B.breathe(b); if (q.brace) HV.magic.accent('guard',G.body(fin)); amount(fin, `声 +${q.n}`, '#a8dcff'); se('heal'); U.log('フィンは 大きく 息をすった。声が もどってくる。' + (q.brace ? '（身がまえて、痛みも すこし へる）' : '（つづけてなので、身がまえる ひまがない）')); await HV.wait(650); }
    else if (act.k === 'item') await item(b, act.i);
    else if (act.k === 'cast') {
      fin.cast = 1;
      const it=cfg.winter ? HV.winterFight.cast(b,act.sp) : B.castG(b,act.sp);
      const effects=[],repeat={},words=HV.lang.read(act.sp.fx).list;
      let index=0;
      U.say(fin, HV.lang.kana((act.sp.who.sel || []).concat(act.sp.fx)) + '！', 1200);
      const mark=()=>{ F.pos=Object.fromEntries(b.ents.map(e=>[e.id,[e.x,e.y]])); };
      mark();
      for(const st of it){
        if(st.type==='aim'){
          T0=st.targets.map(id).filter(Boolean);
          U.refresh();
          if(words.length && T0.length)await HV.play.fly(words[0].w,T0,words[0].neg);
          if(st.transfer)await HV.winterMagic.transfer(...st.transfer);
          continue;
        }
        index++;
        if(!st.hits.length){
          if(!cfg.winter)break;
          if(st.transfer)await HV.winterMagic.transfer(...st.transfer);
          continue;
        }
        if (b.stale && !it.told && st.hits.some(h => h.dmg && (id(h.id) || {}).side === 'e')) {
          it.told=1;
          U.log('おなじ呪文が つづいて、相手は 慣れてきたようだ。（痛みが 弱い）');
        }
        effects.push(...st.hits);
        await show(b,st,repeat);
        // 判定器を次へ進める前に、変化前の写し先まで光を運ぶ。
        if(st.transfer)await HV.winterMagic.transfer(...st.transfer);
        if(!st.quick && (!cfg.winter || index<words.length))await HV.wait(300);
        mark();
      }
      fin.cast = 0; HV.castArt.result(fin,effects);
      if (cfg.winter) {
        const win = await HV.winterFight.afterCast(b,act.sp,effects,cfg);
        if (win) return win;
        U.clearSpell();
      } Q.fx = []; Q.to = null; Q.focus = 'fx'; if (Q.who && Q.who.id && (!id(Q.who.id) || id(Q.who.id).gone)) Q.who = null; if (Q.who && Q.who.sel) Q.who = null; Q.marks = []; U.refresh();
    }
    if ((r = await done())) return r; if (act.k === 'cast') await near(b, act.sp, T0, b.said = b.said || {});
    for (const k of ['lotta', 'nils']) { if (!id(k)) continue; const st = cfg.winter ? HV.winterFight.friend(b,k) : B.friendAct(b, k, B.autoFriend(b, k)); if (st) { await showAct(b, st); if ((r = await done())) return r; } }
    if (cfg.helper) {
      const h = await HV.winterFight.helper(b,cfg);
      if (h) { hit(b,h); U.refresh(); await HV.wait(450); if ((r = await done())) return r; }
    }
    for (const st of B.allyActs(b)) { await showAct(b, st); } if ((r = await done())) return r;
    for (const u of B.foes(b)) { if (u.gone) continue; const st = B.enemyAct(b, u); if (st) {
      const old = u.winterPose;
      if (cfg.winter) { u.winterPose = HV.winterFight.pose(u) || old; }
      await showFoe(b, u, st);
      if (cfg.winter) u.winterPose = old;
    } if (cfg.onFoe) await cfg.onFoe(b, u, st); U.refresh(); if ((r = await done())) return r; }
    const tm = B.endRound(b); if (tm.hits.length) { for (const h of tm.hits) { if(h.linked) U.log('小指を つたって、もう片方にも 字が うつった。'); hit(b,h,null,1); } tm.hits.filter(h => h.calm && h.note).forEach(h => U.log(h.note.replace(/\{n\}/g, id(h.id).name))); const w = tm.hits.filter(h => h.ko); if (w.length) fell(w.every(h => h.ev === 'burning') ? '火の 熱さに 目をまわして' : w.every(h => h.ev === 'land') ? 'どすんと 落ちて、目をまわして' : ''); await HV.wait(420); } tm.notes.forEach(w => U.log(`「${WD[w].kana}」の字が もどってきた。`)); if ((r = await done())) return r; return null;
  }
  async function item(b, k) {
    HV.S.items[k]--; se('item');
    if (b.opt.winter && window.Ch2.items[k]) {
      HV.winterFight.item(b,k).forEach(h=>hit(b,h));
      U.refresh(); await HV.wait(750); return;
    } if (k === 'pan') { B.party(b).forEach(u => { const n = Math.min(18, u.max - u.hp); u.hp += n; amount(u, '+' + n, '#a8f0a0'); X.ev('heal', G.body(u), 1); }); U.log('みんなで 焼きたてパンを ほおばった！'); } else if (k === 'drop') { const n = Math.min(12, b.maxVoice - b.voice); b.voice += n; const u = id('fin'); amount(u, `声 +${n}`, '#a8dcff'); U.log('のどが すうっとした。声が もどった！'); } else { B.foes(b).forEach(u => { u.t.blind = 1; X.ev('dazzle', G.body(u), 1); }); se('flash'); U.log('ぱっと 粉が ひろがった！ 相手は 目が くらんでいる。'); } await HV.wait(750); }

  // できごとを ひとつ 見せる
  const note = (e, h) => { const t = h.note || (L.EV[h.ev] ? L.text(h.ev, e, h.tok || { w: 'ruf' }) : ''); return t ? t.replace(/\{n\}/g, e.name) : ''; };
  // 直前の描画で決まったHPと予告の上に数字を出す。画面上端や隣の札に
  // ぶつかるときだけ、両肩のうち隣の人物まで余裕のある方へ移す。
  const labels = new WeakMap(); F.labelBox = e => labels.get(e);
  function amount(e, value, col, r=34) {
    const h=G.head(e), label=labels.get(e), width=String(value).length*r*.33+9;
    let x=h.x, y=Math.min(h.y-36,label?.top??Infinity)-9;
    const others=W.ents.filter(u=>u!==e && u.max && !u.gone);
    const crowded=others.some(u=>{
      const q=labels.get(u);
      return q && Math.abs(q.x-x)<q.half+width && y>q.top && y-r-34<q.y;
    });
    if (crowded || y-r-34 < G.pt({offsetX:0,offsetY:0}).y+100) {
      const b=G.box(e), offset=HV.clamp(b.w*.45,40,100)+width;
      y=h.y+Math.min(115,Math.max(r+45,b.h*.39));
      let space=-Infinity;
      for(const sign of [e.side==='a'?1:-1,e.side==='a'?-1:1]){
        const dx=h.x+offset*sign;
        let gap=Math.min(dx,1600-dx);
        for(const u of others){
          const box=G.box(u);
          if(y>=box.y-box.h-70 && y-r-34<box.y) gap=Math.min(gap,Math.abs(dx-box.x)-box.w*.36);
        }
        if(gap>space){space=gap;x=dx;}
      }
    }
    X.text(HV.clamp(x,width,1600-width),y,value,col,r);
  }
  // 一つの着弾で静まった同種の相手は、一団の上に一度だけ表示する。
  // ダメージや別の効果、時間の異なる着弾は合わせない。
  const calmGroups=new Map();
  function calmText(b,e,msg){
    if(!b.opt.winter)return X.text(e.x,G.head(e).y-10,msg,'#ffd8a0',28,1.7);
    if(!calmGroups.size)queueMicrotask(()=>{
      const used=[];
      for(const group of calmGroups.values()){
        const heads=Array.from(group,u=>G.head(u));
        const x=HV.clamp(heads.reduce((n,h)=>n+h.x,0)/heads.length,156,1444);
        let y=Math.min(...heads.map(h=>h.y))-12;
        while(used.some(a=>Math.abs(a.x-x)<300&&Math.abs(a.y-y)<39))y-=42;
        used.push({x,y});
        X.text(x,y,msg+(group.size>1?' ×'+group.size:''),'#ffd8a0',28,1.7);
      }
      calmGroups.clear();
    });
    if(!calmGroups.has(e.kind))calmGroups.set(e.kind,new Set());
    calmGroups.get(e.kind).add(e);
  }
  function hit(b, h, lines, quiet) {
    const e = id(h.id); if (!e) return; HV.castArt.react(e,h.carry || h.ev);
    if (h.ev === 'dodge') { U.log(h.note.replace('{n}',e.name)); se('whoosh'); G.poke(e,.18,12); }
    if (e.m?.pop) { h.dmg = (h.dmg || 0) + e.m.pop; e.m.pop = 0; U.log('つららが とけた！'); }
    const bd = HV.objects.impact(e), big = h.dmg >= 20; const sound = h.ev && X.has(h.ev) && X.ev(h.ev, bd, quiet); if (h.boom) { X.ev('crack', bd); X.ev('blaze', bd); } if (h.dmg) { if (sound !== 'hit' && (!quiet || h.dmg > 3)) se('hit'); amount(e, h.dmg, e.side === 'a' ? '#ff9a8a' : '#fff6c8', big ? 58 : h.dmg >= 10 ? 46 : 36); G.poke(e, .1, big ? 14 : 8); flash[e.id] = .25; } if (h.heal) amount(e, '+' + h.heal, '#a8f0a0', 34);
    if (h.chain) h.chain.forEach(q => { if (q.id !== h.id || q.dmg) hit(b, q, null, 1); }); if (e.gone) { e.fade = e.d.pair === 'yubikiri' ? 0 : h.calm ? 1.9 : e.d.snowShot ? .45 : 1; if (h.calm || e.gone === 'calm') { HV.magic.accent('calm',bd); X.burst('spark', bd.cx, bd.cy, 16, { col: ['#ffcf8a', '#ff9ab4', '#fff'], v: 190, r: 12 }); se('pal'); calmText(b,e,'おだやかに なった'); } else if (e.gone === 'ko' && !e._ko) { e._ko = 1; (b.ko = b.ko || []).push(e); se('ko'); X.burst('smoke', bd.cx, bd.cy, 9, { col: ['#fff', '#e0d8f0'], v: 120, r: 20 }); } }
    if (h.grit) U.log('フィンは、ふみとどまった！');
    if (h.down || e.down) { if (!e._dn) { e._dn = 1; se('ko'); U.log(`${e.name}は、もう 立てない……！`); } }
    if (lines) { const t = note(e, h); if (t) lines.push({ t, k: h.ev + (h.note ? h.id : ''), n: e.name, h }); }
  }
  // 効いたように見えても、もう なれている（すぐ ふりほどく）ことを、その場で 知らせる
  const firm = hits => { const h = hits.find(q => q.firm && !(id(q.id) || {}).gone); if (h) U.log(B.FIRM[h.firm].replace('{n}', id(h.id).name)); };
  async function show(b, st, repeat) {
    if (b.opt.winter) await HV.winterFight.animate(b,st);
    for (const h of st.hits) if (h.say) await HV.winterFight.showReading(h);
    const L1 = []; st.hits.forEach((h, i) => { const e = id(h.id); if (h.to) { const D = id(h.to), sx = e.x, sy = e.y, o = F.pos[e.id] || [sx, sy]; se('whoosh'); if (e.side !== 'o' && !e.gone) { G.move(e, D.x - 60, D.y, 230, 90).then(() => G.move(e, sx, sy, 300, 60)); } else if (D && !e.gone) { e.x = o[0]; e.y = o[1]; G.move(e, sx, sy, 260, 130); } } hit(b, h, L1, i > 2); });
    const groups=new Map();
    for(const q of L1){
      const h=q.h;
      const same=b.opt.winter && h.calm && h.note?.includes('{n}') && !h.dmg && !h.heal;
      const k=same ? JSON.stringify([id(h.id).kind,h.ev,h.note]) : q.k;
      if(!groups.has(k))groups.set(k,[]);
      groups.get(k).push(q);
    }
    const out=Array.from(groups.values(),a=>{
      const {h,n}=a[0];
      if(a.length>1 && b.opt.winter && h.calm && h.note?.includes('{n}'))
        return h.note.replaceAll('{n}',n.replace(/[A-ZＡ-Ｚ]$/,'')+'たち');
      return a.length > 1 && !a[0].h.note && L.EV[a[0].h.ev]
        ? L.text(a[0].h.ev, { name: a.length > 3 ? a[0].n + 'たち' : a.map(z => z.n).join('と ') }, st.tok)
        : a[0].t;
    });
    const rows=[...new Set(out)].slice(0,3);
    const key=b.opt.winter && rows.length===1 && st.hits.every(h=>!h.dmg&&!h.heal&&!h.to&&!h.calm)
      ? JSON.stringify([st.hits.map(h=>[h.id,h.ev]),rows]) : '';
    if(key && key===repeat.key){
      repeat.node?.remove();
      rows[0]+=' ×'+(++repeat.n);
    }else repeat.n=1;
    U.log(rows);
    repeat.key=key;
    if(key)repeat.node=HV.$('#log').lastElementChild;
    firm(st.hits); HV.play.record(st.hits.filter(h => h.ev).map(h => ({ ev: h.ev })));
    U.refresh(); await HV.wait(st.quick ? 300 : 640);
  }
  const LN = { snow: ['{n}が 雪玉を 投げた！'], look: ['「まずは、よーく 見よう！」ロッタは 身がまえた。'], fire: ['「イグ！」ロッタの炎が とぶ！', '「燃えろーっ、イグ！」'], smash: ['「ハンマーの 時間だよ！」', '「どっせーい！」'], cheer: ['「声、出てるよ！ がんばれ！」'], guard: ['ニルスが、そっと 前に出た。'], heal: ['「……じっとして。すぐ すむから」'], sneak: ['いつのまにか、ニルスが 後ろにいた。'], bump: ['{n}の たいあたり！'] };
  async function showAct(b, st) {
    const u = id(st.by), h = st.hits[0], t = h && id(h.id); if (st.act === 'skip') { U.log(st.note.replace('{n}', u.name)); await HV.wait(500); return; } if (st.act==='sing' || st.act==='nanori') {
      u.winterPose = st.act==='sing' ? 'happy' : 'name';
      U.log(st.say || (st.hits.length ? 'ロッタの のばし歌！ もう一巡、つづく。' : 'ロッタの のばし歌。……のばせるものが ない。'));
      se('pal'); await HV.wait(900); u.winterPose = ''; return;
    }
    const ln = LN[st.act]; const soft = st.act === 'cheer' || st.act === 'guard'; b.did = b.did || {}; if (!soft || !b.did[st.act]) U.log(ln[b.turn % ln.length].replace('{n}', u.name)); b.did[st.act] = 1; const x = u.x, y = u.y; if (st.act === 'snow' && t) await HV.winterFight.toss(b,u,t); else if (st.act === 'fire' && t) { u.mood = 'brave'; u.cast = 1; await HV.play.fly('ig', [t], false, u); u.cast = 0; } else if (t && ['smash', 'sneak', 'bump'].includes(st.act)) { if (st.act === 'sneak') u.alpha = .35; await G.move(u, t.x - 95, t.y + 6, 190, 40); u.alpha = undefined; } if (st.voice !== undefined) { const f = id('fin'); if (st.voice) HV.castArt.cue(u,u.kind==='lotta'?'joy':'smile',.78,'happy'); if (st.voice) amount(f, `声 +${st.voice}`, '#a8dcff'); u.mood = 'laugh'; se('pal'); }
    const L1 = []; st.hits.forEach(q => hit(b, q, q.note ? L1 : null)); L1.forEach(q => U.log(q.t)); firm(st.hits); U.refresh(); await HV.wait(st.act === 'cheer' || st.act === 'guard' ? 300 : 340); if (u.x !== x) await G.move(u, x, y, 190, 20); u.mood = 'normal'; if (st.steal) { const c = 2 + b.lv; HV.S.coin += c; U.log(`「……これ、落ちてた」ニルスが ${c}コイン ひろってきた。`); se('item'); }
  }
  // なれた相手が、氷を くだき、しびれや つるを ふりほどいて 動きだすところ
  async function burst(u, st) {
    const bd = G.body(u); U.log(st.pre.replace('{n}', u.name)); G.poke(u, .2, 14);
    if (st.broke === 'ice') { X.ev('shatter', bd); G.shake = 8; } else { X.burst(st.broke === 'stun' ? 'spark' : 'smoke', bd.cx, bd.cy, 10, { col: st.broke === 'stun' ? ['#fff2a0', '#fff'] : ['#fff', '#e8dcc8'], v: 200, r: 13 }); se(st.broke === 'bind' ? 'tough' : 'whoosh'); }
    await HV.wait(620);
  }
  async function showFoe(b, u, st) {
    if (st.pre) await burst(u, st);
    const reflection = u.intent?.back;
    if (reflection && st.k!=='skip') {
      // ルミは味方の数値を変えないので、命中欄が空でも光だけは本人へ届く。
      const words=HV.lang.read(reflection).list;
      const tok=st.hits.length?words.at(-1):words.find(w=>w.w==='lumi'&&!w.neg);
      if(tok){
        const targets=st.hits.length?[...new Set(st.hits.map(h=>id(h.id)))]:[id('fin')];
        await HV.play.fly(tok.w,targets,tok.neg,u);
        if(u.kind==='kagami')HV.winterFight.reflected(b,u);
      }
    }
    if (st.k==='skip' && u.kind==='yoroi' && st.why==='blind') HV.castArt.cue(u,'guard',.64);
    if (st.k==='skip' && u.kind==='axel') HV.castArt.cue(u,'panic',.76,'worry');
    if (st.k === 'skip' || (st.note && !st.hits.length && !st.calm)) { U.log([st.note, st.hungry].filter(Boolean).map(t => t.replace(/\{n\}/g, u.name))); if (st.k === 'charge' || st.kept) { se('charge'); G.poke(u, .16, 6); if (u.kind === 'shika') X.ev('zap', G.body(u), 1); } else if (st.k === 'skip') G.poke(u, 0, 6); if (st.k === 'eatfail') { se('tough'); G.poke(u, .1, 12); } if (st.hungry) { await HV.wait(360); se('charge'); G.poke(u, .16, 12); G.shake = 6; } await HV.wait(560); return; }
    const x = u.x, y = u.y, t = st.hits[0] && id(st.hits[0].id); u.act = 1;
    if (st.k === 'hit' && t) {
      // 再戦の大技は、ぬれを与えるアクの字を杖から飛ばす。
      const water = u.kind === 'axel' && u.intent.big && u.intent.w === 'ak';
      if (reflection) { /* 鏡はその場で 文を 返す。 */ } else if (st.snow) {
        await HV.winterFight.throwBall(st.snow,t);
      } else if (b.opt.winter && u.intent.fx) {
        await HV.play.fly(u.intent.fx.at(-1),[t],false,u);
      } else if (water) {
        U.log('アクセルの 水の一撃！');
        await HV.play.fly(u.intent.w, [t], false, u);
      } else await G.move(u, t.x + 100, t.y, 240, 30);
      if (st.note) U.log(st.note.replace(/\{n\}/g,u.name));
      st.hits.forEach(h=>hit(b,h));
      await HV.wait(180);
      if (!water && !st.snow && !reflection && !(b.opt.winter && u.intent.fx)) await G.move(u, x, y, 260, 20);
    }
    else if (st.k === 'breath') { const w = u.intent.w; se(w === 'tor' ? 'thunder' : w === 'ig' ? 'blaze' : 'whoosh'); G.shake = 10; if (w === 'tor') G.flash = .6; st.hits.forEach(h => { const e = id(h.id), bd = G.body(e); for (let i = 0; i < 7; i++) X.add(w === 'ig' ? 'ember' : 'leaf', HV.lerp(G.body(u).cx, bd.cx, i / 7), HV.lerp(G.body(u).cy, bd.cy, i / 7), { col: w === 'ig' ? '#ff9040' : '#eef0ff', r: 12, life: .7, vx: -300 }); if (w === 'tor') X.ev('zap', bd, 1); }); U.log(b.opt.winter ? (st.note || u.name+'の '+(u.intent.sign || 'ぜんたいこうげき')+'！') : w === 'ig' ? `${u.name}が 炎を 吹いた！` : w === 'tor' ? `${u.name}の 落雷！` : `${u.name}が 無数の紙を 吹きつけた！`); await HV.wait(260); st.hits.forEach(h => hit(b, h, null, 1)); await HV.wait(330); }
    else if (st.k === 'eat') { u.mood = 'mad'; se('eat'); if (st.word) { X.add('glyph', G.body(u).cx - 70, G.body(u).cy, { w: st.word, r: 90, col: '#e2574c', life: 1.1 }); } if (st.note) U.log([st.note, st.hungry].filter(Boolean).map(t => t.replace(/\{n\}/g, u.name))); await HV.wait(500); st.hits.forEach(h => hit(b, h, null)); await HV.wait(500); }
    else { if (st.note) U.log(st.note.replace(/\{n\}/g, u.name)); if (st.k === 'spore') { X.burst('smoke', u.x - 200, u.y - 90, 26, { col: ['#c8f0e0', '#e0d0f8'], v: 260, r: 26, w: 400, h: 60, life: 1.4 }); se('sleep'); } st.hits.forEach(h => { hit(b, h, null, 1); const e = id(h.id); if (h.ev === 'drowsy') U.say(e, '……ふわあ', 900); }); await HV.wait(560); }
    u.act = 0; if (st.calm || u.gone === 'calm') { hit(b, { id: u.id, calm: 1 }); U.log((u.d.calmText || '').replace('{n}', u.name)); await HV.wait(700); }
  }
  // ---- 勝ち・負け ----
  function reward() {
    const S = HV.S; let xp = 0, co = 0, calm = 0; (F.last || []).forEach(q => { const d = HV.beasts[q.k]; if (q.g === 'calm' || q.g === 'flee') { xp += Math.round(d.exp * 1.3); calm++; S.beasts[q.k].c++; S.calms++; } else { xp += d.exp; S.beasts[q.k].w++; } co += d.coin; }); S.wins++; S.coin += co; se('win'); if (W.get('fin')) HV.magic.accent('victory', G.body(W.get('fin'))); U.toast(`<b>${calm === (F.last || []).length ? 'だれも きずつけずに おさめた！' : 'きりぬけた！'}</b>${calm && calm < F.last.length ? `<br>おだやかに ${calm}・目をまわした ${F.last.length - calm}` : ''}<br>経験 +${xp}${co ? `　${co} コイン` : ''}`, 'gold victory', 3000); HV.gain(xp, 1); if (!calm && HV.S.f.koTip !== 2 && (F.last || []).some(q => HV.beasts[q.k].calm && can(HV.beasts[q.k]))) { HV.S.f.koTip = (HV.S.f.koTip || 0) + 1; U.tip('相手の「わけ」を なんとかできれば、たたかわずに おさまることも ある。（経験も 多い）'); }
  }
  const lost = async cfg => {
    se('lose'); HV.audio.stop(); await HV.wait(500);
    const h = why(HV.bt, cfg);
    return new Promise(resolve => {
      const o = U.modal(`<h2>……まけてしまった。</h2>
        <p>フィンは ひざをついた。まだ、できることは あるはずだ。</p>
        <p class="nt" style="background:#fff;border:2px dashed #cdb48c;border-radius:12px;padding:9px 14px"><b>ふりかえり</b>　${h}</p>
        <div class="opts">
          <button type="button" class="btn gold" data-r="0">はじめから もう一度</button>
          <button type="button" class="btn" data-r="1">装備を かえて もう一度</button>
          <button type="button" class="btn" data-r="3">手を かりて もう一度<br><small>この一戦だけ、相手の攻撃の 痛みが4割に</small></button>
          ${cfg.noFlee ? '' : '<button type="button" class="btn" data-r="2">いったん 引きかえす</button>'}
        </div>`);
      o.querySelector('.x').remove();
      // 敗北画面は選択必須。外側を触っても幕を閉じず、キーボード操作を手前に保つ。
      o.onclick = () => {
        if (!o.contains(document.activeElement)) o.querySelector('[data-r]').focus({ preventScroll: true });
      };
      o.querySelectorAll('[data-r]').forEach(q => {
        q.onclick = e => {
          e.stopPropagation(); o.close();
          if (HV.auto) HV.lostN = (HV.lostN || 0) + 1;
          resolve(+q.dataset.r);
        };
      });
    });
  };
  const why = (b, cfg) => {
    const l = B.foes(b), d = l[0] && l[0].d;
    if (cfg.lose) return cfg.lose;
    if (l.some(u => u.d.keen && (u.intent?.big || u.intent?.k === 'charge'))) return '力を ためているあいだは、動きを とめても 力は たまる。とめるなら、大技を だす番に。「息をつく」で 身がまえる手も あるよ。';
    if (b.voice < 3) return '声を つかいきっていた。「息をつく」と、声がもどり、痛みも すこし へる。（つづけると、身がまえる ひまはない）';
    if (l.length > 2) return '数に おされた。「言葉で えらぶ」で、まとめて ねらえないだろうか。';
    if (l.some(u => u.intent && u.intent.k === 'charge')) return '相手が「ためている」ときは、大きな攻撃の まえぶれ。眠らせる、凍らせる、うかべる……動けなくする手がある。おなじ手には なれてしまうから、ちがう手を まぜてみよう。';
    return d ? d.name + '：' + d.tip : 'まわりのものも、魔法の相手になる。';
  };

  // ---- 頭の上の しるし ----
  const INT = (b, u) => { const it = u.intent, w = B.blocked(b, u);
    if (it?.k === 'breath' && u.d.stormBody && !u.s.shock && !w) return ['雷が ぬけている', '#8d86a0'];
    if (it?.sign && !w) {
      const n = B.threat(u), to = it.t && id(it.t);
      return [it.sign+(n?' '+n:'')+(to?' → '+to.name:''), it.big?'#c92e2a':it.k==='charge'?'#9c6212':it.k==='hit'?'#b95139':'#644798'];
    }
    if (w && w !== 'idle') return [{ sleep: 'ねむっている', ice: '凍っている', stun: 'くらくら', bind: 'うごけない', air: '空中で じたばた', fizzle: '火が でない', high: 'とどかない', lostsight: '見うしなった', blind: '目がくらんでいる' }[w] || '', '#8d86a0']; if (!it) return ['', '']; const g = it.t && id(it.t), n = B.threat(u) || ''; return { hit: [`${it.big ? '強い ' : ''}こうげき ${n} → ${g ? g.name : ''}`, it.big ? '#d8382e' : '#c8553a'], breath: [`ぜんいんに ${n}`, '#d8382e'], charge: ['力を ためている', '#c07a1e'], eat: ['言葉を 食べる', '#7a4ab0'], spore: ['眠りの 胞子', '#4a8a7a'], idle: ['ようすを 見ている', '#6a8a5a'] }[it.k] || ['', '']; };
  // 行動予告とHPを一組として積む。狭い時は左右へ少し離し、それでも重なる組だけ一段上げる。
  // 選択中はHPの左に星を置き、矢印が予告の文字を横切らないようにする。
  F.over = (c, t, fs) => {
    const b=HV.bt;
    if(!b||b.reading)return;

    for(const k of Object.keys(flash)){flash[k]-=.016;if(flash[k]<=0)delete flash[k];}
    const r=fs(19), top=G.pt({offsetX:0,offsetY:0}).y+r*.5, used=[];
    const foes=B.foes(b), units=b.ents.filter(e=>!e.gone&&e.max).map(e=>({e,h:G.head(e)}));

    c.save();
    c.textAlign='center';c.textBaseline='middle';
    for(const {e,h} of units.sort((a,b)=>a.h.y-b.h.y)){
      const foe=e.side==='e', selected=Q.marks?.includes(e)&&!U.cine&&HV.$('#talk').hidden;
      const threat=foes.some(u=>u.intent?.t===e.id&&!B.blocked(b,u));
      let [note,ink]=foe?INT(b,e):e.t.guard?['まもられている','#35668e']:threat?['ねらわれている','#a0373c']:[''];
      if (e.d.pair==='yubikiri') note=(e.kind==='yubikiriL'?'左手　':'右手　')+note;
      if (e.s.hid && foe && b.opt.winter) note='影　'+note;
      const hp=!foe||!e.d.boss||e.hp<e.max;
      const w=HV.clamp(G.box(e).w*.88,94,136), size=r*(foe ? .89 : .82);
      c.font=P.font(size);
      const text=note?c.measureText(note).width+r:0;
      const half=Math.max(text,w)*.5+r*.55, tall=r*(note?2.72:1.08);
      let x=h.x,y=h.y-r*.43,best=Infinity;
      for(const offset of [0,-.9,.9,-1.8,1.8]){
        const dx=HV.clamp(h.x+r*offset,half,1600-half);
        let dy=h.y-r*.43;
        for(const q of used){
          if(Math.abs(q.x-dx)<q.half+half&&dy>q.y-q.tall&&dy-tall<q.y)dy=q.y-q.tall-4;
        }
        const penalty=Math.max(0,top+tall-dy)*4+Math.abs(dx-h.x)*.9+h.y-dy;
        if(penalty<best){best=penalty;x=dx;y=Math.max(top+tall,dy);}
      }
      labels.set(e,{x,y,half,top:y-tall});
      used.push({x,y,half,tall});
      used.sort((a,b)=>b.y-a.y);
      if(Math.abs(h.x-x)>r||h.y-y>r){
        c.beginPath();c.moveTo(h.x,h.y);c.lineTo(x,y-r*.22);
        c.strokeStyle='#292342';c.lineWidth=4;c.stroke();
        c.strokeStyle='#ffe3a1';c.lineWidth=2;c.stroke();
      }
      const edge=selected?'#ffe47e':'#fff2ca';
      if(note){
        const ty=y-r*1.95;
        P.rr(c,x-text*.5,ty-r*.68,text,r*1.36,r*.49,ink,edge,selected?2.5:1.45);
        c.fillStyle='#fff';c.fillText(note,x,ty+r*.045);
      }
      if(hp){
        const k=e.hp/e.max, dh=r*.83, a=y-dh;
        P.rr(c,x-w/2,a,w,dh,dh/2,'#1a2037',edge,selected?3:1.8);
        if(k>0)P.rr(c,x-w/2+2,a+2,Math.max(8,(w-4)*k),dh-4,dh/2-2,
          P.lg(c,0,a,0,y,k<.35?'#ffdf80':foe?'#ffac7d':'#91f1cb',k<.35?'#d67a30':foe?'#d4444d':'#278b76'));
        if(flash[e.id])P.rr(c,x-w/2+2,a+2,(w-4)*k,dh-4,dh/2-2,'rgba(255,255,255,.7)');
        c.font=P.font(r*.8,800);
        c.lineWidth=4;c.strokeStyle=INK;c.strokeText(e.hp,x,y-dh*.41);
        c.fillStyle='#fff';c.fillText(e.hp,x,y-dh*.41);
      }
      if(selected){
        const xx=x-(hp?w/2:0),yy=y-r*.37;
        P.e(c,xx,yy,r*.61,r*.61,'#1c2b4b','#ffe47e',2);
        P.star(c,xx,yy,r*(.39+Math.sin(t*5)*.07),'#ffe986');
      }
    }
    c.restore();
  };
})();
