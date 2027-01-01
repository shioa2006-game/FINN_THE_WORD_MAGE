/* 第二章 戦闘の規則と本編側のつなぎ目。node tools/check53battle.cjs */
'use strict';
const assert = require('node:assert/strict');
const {C,HV:H} = require('../lab/content-phase5-3-a1/tools/load.cjs');
const B = H.battle, G = H.gear;
global.window = global;
Object.assign(H.beasts,C.beasts(H)); Object.assign(G.EQ,C.gear); Object.assign(G.ITEMS,C.items);
for (const [kind,d] of Object.entries(C.things)) H.things[kind] = {kind,...d};
H.WORDS.mira={id:'mira',kana:'ミラ'}; H.laws.TAG.mira='mira';
let script = [], records = [];
H.winter = {world:()=>({F:k=>H.S.f[k],has:k=>H.S.tags.includes(k)}),run:async l=>script.push(...l)};
H.ui = {log(){},tip(){},toast(){},talkClose(){},say(){}};
H.stage = {move:async (q,x,y)=>Object.assign(q,{x,y})};
H.play = {record:l=>records.push(...l.map(q=>q.ev)),hud(){}};
H.setF = (k,v=1)=>H.S.f[k]=v; H.F=k=>!!H.S.f[k];
H.audio = {se(){}}; H.wait = async()=>{}; H.gain = n=>H.S.exp+=n;
require('../js/ch2-battle.js');
const A = H.winterFight;
const state = () => Object.assign(C.carry({exp:1650,eq:{staff:'mebae',robe:'seifuku',charm:'none'},words:C.MUST,coin:20,bag:[],hist:[],items:{},beasts:{},wins:0,calms:0}),{tags:C.TAGS});
H.S = state();
function battle(id, options={}) {
  const s = H.S, cfg = A.setup(id,s), hero = G.hero(s);
  H.bt = B.create({hero,lotta:!cfg.solo&&G.lotta(hero.lv),nils:!cfg.solo&&G.nils(hero.lv),opt:cfg.opt,foes:cfg.foes,
    env:cfg.env.map((k,i)=>H.thing(k==='lamp'?'rlamp':k,'env'+i,700,500)),...options});
  A.arrange(H.bt,cfg);
  return H.bt;
}
const cast = (b,id,words,to,letter)=>[...A.cast(b,{who:typeof id==='string'?{id}:id,fx:words.split(' '),to,letter})].slice(1).flatMap(st=>st.hits);
const get = id=>B.get(H.bt,id);
async function main(){
  assert.equal(Object.keys(C.fights).length,14);
  assert.equal(Object.keys(C.fights).filter(id=>C.fights[id].must).length,7);
  assert.equal(G.lvOf(3000,1),10); assert.equal(G.lvOf(3000,2),15); assert.equal(G.lvOf(1400,2),11);
  assert.equal(G.base(13).breath,11); assert.equal(G.NEED[15],2600);
  assert.equal(G.base(11).breath,10);
  assert.deepEqual(Object.keys(C.voices).sort(),['fin','lotta','pupilB']);
  assert(!C.charms && !C.forge && !C.rules.tag && !C.fights.brun1);
  H.S.ch=1; assert.equal(G.MAXLV,10); assert.equal(G.hero(H.S).lv,10);
  assert.deepEqual(G.stock(),['pan','drop','kona']);
  H.S.ch=2; assert.equal(G.MAXLV,15); assert.equal(G.stock().includes('fluff'),true);
  let xp = 0, side = 0;
  for (const [id,f] of Object.entries(C.fights)){
    H.S=state();
    if (f.must) xp+=C.expOf(id,H.beasts); else side+=C.expOf(id,H.beasts);
    let b = battle(id);
    assert.equal(B.foes(b).length, f.foes.length);
    assert.equal(b.ents.filter(e=>e.side==='a').length,f.solo?1:3);
    for(let i=0;i<10;i++){
      await A.setup(id,H.S).onTurn(b);
      B.party(b).forEach(p=>{p.hp=p.max=9000;});
      for(const u of B.foes(b)) {
        const act=B.enemyAct(b,u);
        for(const h of act.hits) assert(Number.isFinite(h.dmg??0));
        assert(u.d.w>0 && u.d.h>0);
      }
      B.endRound(b);
    }
    const attempt = async (result)=>{
      H.fight={last:f.foes.map(k=>({k,g:'ko'})),start:async()=>{ for(const k of f.foes) H.S.beasts[k]={w:0,c:0}; return result; }};
      return A.start(id);
    };
    const old=H.S.exp;
    if (!f.anyEnd) {
      await attempt('flee'); assert(!H.F('f_'+id)); assert.equal(old,H.S.exp);
      await attempt('lose'); assert(!H.F('f_'+id)); assert.equal(old,H.S.exp);
    }
    await attempt('win'); await attempt('win'); assert(H.F('f_'+id)); assert.equal(H.S.exp,old+C.expOf(id,H.beasts));
    if(f.anyEnd){H.S=state(); await attempt('lose'); assert(H.F('l_'+id)); assert(H.F('f_'+id)); assert.equal(H.S.exp,old+C.expOf(id,H.beasts));}
  }
  assert.equal(xp,767);
  assert.equal(side,1020);
  H.S=state();
  const flying=b=>C.rules.find(H,b,{sel:['ruf']}).map(q=>q.id);
  const snow=battle('snowball');
  assert.deepEqual(flying(snow),['snow1','snow2','snow3']);
  assert.equal(cast(snow,{sel:['ruf']},'ig').length,3);
  for(const u of B.foes(snow))assert.equal(B.enemyAct(snow,u).k,'skip');
  B.endRound(snow);
  const snowCfg=A.setup('snowball',H.S);
  await snowCfg.onTurn(snow);
  assert.deepEqual(flying(snow),[]);
  assert.equal(get('bigSnow').size,3);
  cast(snow,'bigSnow','ruf');
  assert.equal(B.enemyAct(snow,B.foes(snow)[0]).k,'skip');
  B.endRound(snow);
  await snowCfg.onTurn(snow);
  assert(flying(snow).includes('bigSnow'));
  assert(get('morten')&&H.F('snow_morten')&&!get('odile'));
  const toHat=cast(snow,'bigSnow','gran vel','morten');
  assert.equal(get('bigSnow').size,4);
  assert.equal(await A.afterCast(snow,{},toHat,snowCfg),'win');
  assert(H.F('snowball_morten'));

  H.S = state();
  let b = battle('katappo'); cast(b,'katappo1','vel','katappo2');
  assert.equal(B.outcome(b),'win'); assert(b.ents.filter(e=>e.side==='e').every(e=>e.gone==='calm'));
  b=battle('mogomogo');
  assert.equal(new Set(b.opt.voices).size,3);
  assert.equal(flying(b).length,3);
  const wrong=cast(b,'mogomogo1','vel',{name:b.opt.voices[2]})[0];
  assert.match(wrong.note,/オーケ|フィン|ロッタ/);
  assert.equal(B.foes(b).length,3);
  for(const name of Object.keys(C.voices)){
    b=battle('mogomogo');
    const u=B.foes(b).find(e=>e.m.to===name);
    const h=cast(b,u.id,'vel',{name})[0];
    assert.equal(h.say,C.voices[name].read); assert.equal(u.gone,'calm');
    assert.equal(B.outcome(b),'win');
    assert.equal(b.ents.filter(e=>e.m?.read).length,1);
  }
  b=battle('tsurara');
  assert.deepEqual(flying(b),['tsurara2','tsurara4']);
  cast(b,'tsurara1','ruf');
  assert(!get('tsurara1').s.perch);
  assert.equal(flying(b).length,3);
  B.endRound(b);
  assert.equal(flying(b).length,4);
  cast(b,'env0','ak'); assert.equal(B.outcome(b),'win');
  b=battle('karasu');
  assert.deepEqual(flying(b),['karasu1','karasu2']);
  cast(b,'karasu1','non ruf');
  assert.deepEqual(flying(b),['karasu2']);
  cast(b,'karasu1','mira','karasu2','heavy');
  assert.equal(flying(b).length,0);
  cast(b,'karasu2','non mira');
  assert.deepEqual(flying(b),['karasu2']);
  cast(b,'karasu1','ruf');
  assert.equal(flying(b).length,2);
  cast(b,'env0','mira','karasu1','ig');
  assert.equal(B.foes(b).length,2);
  const hits=cast(b,'env0','mira',{sel:['ruf']},'lumi');
  assert(hits.length>=2); assert.equal(B.outcome(b),'win');
  b=battle('yubikiri');
  assert.match(cast(b,'yubikiriL1','tor')[0].note,/手首/);
  b=battle('yubikiri');
  const u=get('yubikiriR1'), z=get('yubikiriL1');
  cast(b,'env1','mira',u.id,'ig'); B.endRound(b); assert(z.s.fire);
  cast(b,z.id,'non mira'); assert(!z.s.fire);
  B.strike(b,u,300); B.endRound(b); assert(b.canName);
  assert.equal(await A.command(b),'win'); assert.equal(z.gone,'calm'); assert(H.F('c_yubikiri'));
  assert.match(script.slice(-3).join(),/ごめん/,'傷つけてから 告げた時の 結び');
  // 紙を読む一手では終わらず、つぎの巡に 部屋の名を告げて、傷つけずに おさめる
  delete H.S.f.read_halfpaper;delete H.S.f.c_yubikiri;
  b=battle('yubikiri');
  assert(!C.fights.yubikiri.command.when(b)&&A.orders(b).includes('紙の字を 読む'));
  assert.equal(await A.command(b),undefined);
  assert(b.canName&&H.F('read_halfpaper')&&!H.F('c_yubikiri')&&A.orders(b).includes('部屋の名を 告げる'));
  assert.equal(B.foes(b).length,2);
  assert.equal(await A.command(b),'win');
  assert(B.foes(b).length===0&&!/ごめん/.test(script.slice(-2).join())&&H.F('c_yubikiri'));
  for(const order of [['R','L'],['L','R']]){
    b=battle('yubikiri');
    const [first,last]=order.map(hand=>get('yubikiri'+hand+'1'));
    B.strike(b,first,first.hp-1);B.endRound(b);assert(!b.canName);
    B.strike(b,first,1);B.endRound(b);assert(b.canName);
    assert.deepEqual(B.foes(b).map(u=>u.id),[last.id]);
    B.strike(b,last,last.hp);assert.equal(B.outcome(b),'win');
  }
  b=battle('yubikiri');
  B.foes(b).forEach(q=>{q.hp=4;});
  cast(b,{sel:['vita','non','ami']},'tor');
  assert.equal(B.outcome(b),'win');
  H.S.hist=[{fx:['tor','tor']}];
  b=battle('kagami');
  const mirror=get('kagami1'), cfg=A.setup('kagami',H.S);
  cast(b,'fin','sana'); B.enemyAct(b,mirror);
  assert.equal(mirror.m.copy,null);
  for(let i=0;i<2;i++){B.endRound(b);B.enemyAct(b,mirror);}
  B.endRound(b);
  cast(b,mirror.id,'sana'); B.enemyAct(b,mirror); B.endRound(b); assert.deepEqual(mirror.intent.back,['sana']);
  get('fin').hp=10; B.enemyAct(b,mirror); assert.equal(get('fin').hp,36);
  B.endRound(b); B.enemyAct(b,mirror); B.endRound(b); cast(b,mirror.id,'ig ig');
  B.enemyAct(b,mirror); B.endRound(b); assert(mirror.m.copy);
  cast(b,mirror.id,'non mira'); assert(!mirror.m.copy); assert.equal(B.enemyAct(b,mirror).k,'skip');
  B.endRound(b);
  assert.equal(mirror.m.open,true);
  assert.equal(B.strike(b,mirror,20,{w:'tor'}),27);
  B.strike(b,mirror,999);assert(mirror.m.phase2);B.strike(b,mirror,999);assert.equal(cfg.after1(b),'win');
  // 反射を役立てる決着。一度に晴れる曇りは二つまで。くり返しと、とげの混じる文では晴れない
  const reflect=(u,...says)=>{
    for(const fx of says){
      while(u.intent.mirror!=='copy'){B.enemyAct(b,u);B.endRound(b);}
      cast(b,u.id,fx);B.enemyAct(b,u);B.endRound(b);B.enemyAct(b,u);B.endRound(b);
    }
    return u.m.glad.length;
  };
  const bright=()=>{b=battle('kagami');return get('kagami1');};
  let g=bright();
  assert.equal(reflect(g,'sana'),1);assert.equal(reflect(g,'sana'),1,'おなじ言葉');
  assert.equal(reflect(g,'sana ig'),1);assert.equal(reflect(g,'ami tor'),1,'攻めの まじった文');
  assert.equal(cfg.after1(b),null);assert(g.hp>1);
  assert.equal(reflect(g,'ami'),2);assert.equal(cfg.after1(b),null);
  assert.equal(reflect(g,'nil'),3);assert.equal(cfg.after1(b),'win');assert.equal(g.gone,'calm');
  g=bright();assert.equal(reflect(g,'sana ami nil'),2,'三つ並べても 二つまで');
  assert.equal(cfg.after1(b),null);reflect(g,'nil');assert.equal(cfg.after1(b),'win');
  g=bright();B.strike(b,g,g.hp-260);assert(g.m.phase2);
  assert.equal(reflect(g,'sana'),1);reflect(g,'ami');assert.equal(cfg.after1(b),'win','力が半分なら 二つ');
  g=bright();assert.equal(reflect(g,'ig ig','tor','ak'),0,'攻めの言葉だけ');
  b=battle('korobi');cast(b,'korobi1','vel',{name:'pupilA'});assert.equal(B.outcome(b),'win');
  H.S.hist=[{fx:['sana']},{fx:['ig']}];
  b=battle('three');H.S.hist[0].fx[0]='ig';assert.equal(get('mirrorFin1').intent.k,'idle');
  const hidden=get('mirrorNils1'); assert(!hidden.s.hid); B.enemyAct(b,hidden);assert(hidden.s.hid);
  B.endRound(b);assert.equal(get('mirrorFin1').intent.k,'breath');
  b=battle('nushi');B.endRound(b);B.endRound(b);
  const fish=get('nushi1'); B.enemyAct(b,fish); B.endRound(b); assert(fish.m.under);
  cast(b,'env0','mira',fish.id,'ice'); assert.equal(B.enemyAct(b,fish).k,'skip');
  H.S=state();
  H.S.eq.staff='mizukagami'; H.S.ink.mira=2; b=battle('brun2');
  const field = {who:{id:'env2'},fx:['mira'],to:{sel:['non','ak']}};
  assert.equal(B.cost(field),3); assert.equal(B.voiceCost(b,field),1);
  H.S.eq.charm='rousoku';b=battle('brun2');get('fin').hp=1;
  B.strike(b,get('fin'),100);assert.equal(get('fin').hp,1);B.strike(b,get('fin'),100);assert(get('fin').down);
  H.setF('skill_nanori');
  b=battle('brun2');A.order(b,'nils');assert.match(A.orders(b),/よやく/);
  A.order(b,'nils');assert(!b.request.nils && !b.nextNanori);
  A.order(b,'nils');A.friend(b,'nils');
  assert.equal(get('brun21').intent.t,'nils');assert.equal(B.enemyAct(b,get('brun21')).hits[0].ev,'dodge');
  for(const left of [2,1]){
    B.endRound(b);
    assert.match(A.orders(b),/data-i="nils" disabled/);
    assert(A.orders(b).includes('あと '+left+'巡'));
    A.order(b,'nils');assert(!b.request.nils);assert.equal(C.rules.nanori(b),null);
  }
  B.endRound(b); A.order(b,'nils'); assert.equal(b.request.nils,'nanori');
  get('nils').s.sleep=1;
  assert.equal(A.friend(b,'nils').act,'skip');
  assert.equal(b.nextNanori,4,'眠って動けなければ消費しない');
  b=battle('brun2'); A.order(b,'nils'); A.friend(b,'nils');
  // 不発だった回避は次の全体攻撃へ持ち越さない。
  B.endRound(b);
  assert(B.enemyAct(b,get('brun21')).hits.every(h=>h.dmg>0));
  b=battle('yubikiri');
  const right=get('yubikiriR1'),left=get('yubikiriL1');
  right.m=left.m={weak:1}; B.endRound(b); B.endRound(b);
  assert.equal(right.intent.k,'breath'); assert.equal(left.intent.k,'hit');
  A.order(b,'nils'); A.friend(b,'nils');
  assert(B.enemyAct(b,right).hits.every(h=>h.dmg>0));
  assert.equal(B.enemyAct(b,left).hits[0].ev,'dodge');
  b=battle('kagami'); const glass=get('kagami1');
  cast(b,glass.id,'tor tor tor'); B.enemyAct(b,glass); B.endRound(b);
  assert.equal(glass.intent.mirror,'back');
  assert.match(A.orders(b),/data-i="nils" disabled.*唱えた本人/);
  A.order(b,'nils');assert(!b.request?.nils);
  assert.equal(C.rules.nanori(b),null);
  assert.equal(glass.intent.t,'fin'); assert(B.enemyAct(b,glass).hits[0].dmg>0);
  B.endRound(b); A.order(b,'nils'); A.friend(b,'nils');
  assert.equal(B.enemyAct(b,glass).hits[0].ev,'dodge');
  b=battle('brun2');cast(b,'brun21','som som');assert.equal(get('brun21').t.sleep,2);
  b.request={lotta:'sing'};A.friend(b,'lotta');assert.equal(get('brun21').t.sleep,3);
  b=battle('karasu');const words=A.cast(b,{who:{id:'env0'},fx:['ak','mira'],letter:'ig',to:'karasu1'});
  words.next();
  assert(get('env0').s.fire);
  assert.equal(words.next().value.hits[0].ev,'sizzle');
  assert(!get('env0').s.fire);
  assert.equal(words.next().value.hits[0].ev,'nocopy');
  assert(!get('karasu1').s.fire);
  console.log('合格　必須7戦 '+xp+'経験、任意7戦 '+side+'経験、雪玉・飛行・配達・手の左右と同時・鎮静・鏡・仲間2技・複合文・報酬の一回性');
}
main().catch(e=>{console.error(e);process.exitCode=1;});
