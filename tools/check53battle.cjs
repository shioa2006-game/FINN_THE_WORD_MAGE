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
H.ui = {log(){},tip(){},toast(){},talkClose(){}};
H.play = {record:l=>records.push(...l.map(q=>q.ev)),hud(){}};
H.setF = (k,v=1)=>H.S.f[k]=v; H.F=k=>!!H.S.f[k];
H.audio = {se(){}}; H.wait = async()=>{}; H.gain = n=>H.S.exp+=n;
require('../js/ch2-battle.js');
const A = H.winterFight;
const state = () => Object.assign(C.carry({exp:1650,eq:{staff:'mebae',robe:'seifuku',charm:'none'},words:C.MUST,coin:20,bag:[],hist:[],items:{},beasts:{},wins:0,calms:0}),{tags:C.TAGS,slots:['pupilB','brun','mike']});
H.S = state();
function battle(id, options={}) {
  const s = H.S, cfg = A.setup(id,s), hero = G.hero(s);
  H.bt = B.create({hero,lotta:!cfg.solo&&G.lotta(hero.lv),nils:!cfg.solo&&G.nils(hero.lv),opt:cfg.opt,foes:cfg.foes,slots:s.slots,
    env:cfg.env.map((k,i)=>H.thing(k==='lamp'?'rlamp':k,'env'+i,700,500)),...options});
  A.arrange(H.bt,cfg);
  return H.bt;
}
const cast = (b,id,words,to,letter)=>[...A.cast(b,{who:typeof id==='string'?{id}:id,fx:words.split(' '),to,letter})].slice(1).flatMap(st=>st.hits);
const get = id=>B.get(H.bt,id);
async function main(){
  assert.equal(Object.keys(C.fights).length,15);
  assert.equal(Object.keys(C.fights).filter(id=>C.fights[id].must).length,8);
  assert.equal(G.lvOf(3000,1),10); assert.equal(G.lvOf(3000,2),15); assert.equal(G.lvOf(1400,2),11);
  assert.equal(G.base(13).breath,10); assert.equal(G.NEED[15],2600);
  for (const [k,words] of Object.entries(C.forge.best)){
    const s = state(); s.eq.staff=k;
    const before=G.hero(s); s.mods[k]=2;
    const after=G.hero(s);
    assert.equal(after.power,before.power+2);
    for (const w of words) assert.equal(after.gear['+'+w],(before.gear['+'+w]||0)+2);
  }
  H.S.ch=1; assert.equal(G.MAXLV,10); assert.equal(G.hero(H.S).lv,10);
  assert.deepEqual(G.stock(),['pan','drop','kona']);
  H.S.ch=2; assert.equal(G.MAXLV,15); assert.equal(G.stock().includes('fluff'),true);
  let xp = 0;
  for (const [id,f] of Object.entries(C.fights)){
    H.S=state();
    if (f.must) xp+=C.expOf(id,H.beasts);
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
  assert.equal(xp,837);
  H.S = state();
  let b = battle('katappo'); cast(b,'katappo1','vel','katappo2');
  assert.equal(B.outcome(b),'win'); assert(b.ents.filter(e=>e.side==='e').every(e=>e.gone==='calm'));
  b=battle('mogomogo');
  assert.equal(new Set(b.opt.voices).size,3);
  for(const u of B.foes(b)){
    const h=cast(b,u.id,'vel',{name:u.m.to})[0];
    assert.equal(h.say,C.voices[u.m.to].read); assert.equal(u.gone,'calm');
  }
  b=battle('tsurara'); cast(b,'env0','ak'); assert.equal(B.outcome(b),'win');
  b=battle('karasu');
  const hits=cast(b,'env0','mira',{sel:['vita','non','ami']},'lumi');
  assert(hits.length>=2); assert.equal(B.outcome(b),'win');
  b=battle('yubikiri');
  const u=get('yubikiriR1'), z=get('yubikiriL1');
  cast(b,'env1','mira',u.id,'ig'); B.endRound(b); assert(z.s.fire);
  cast(b,z.id,'non mira'); assert(!z.s.fire);
  B.strike(b,u,300); B.endRound(b); assert(b.canName);
  assert.equal(await A.command(b),'win'); assert.equal(z.gone,'calm'); assert(H.F('c_yubikiri'));
  b=battle('kagami');
  const mirror=get('kagami1'), cfg=A.setup('kagami',H.S);
  cast(b,'fin','sana'); B.enemyAct(b,mirror); B.endRound(b); assert.deepEqual(mirror.intent.back,['sana']);
  get('fin').hp=10; B.enemyAct(b,mirror); assert.equal(get('fin').hp,36);
  B.endRound(b); B.enemyAct(b,mirror); B.endRound(b); cast(b,mirror.id,'ig ig');
  B.enemyAct(b,mirror); B.endRound(b); assert(mirror.m.copy);
  cast(b,mirror.id,'non mira'); assert(!mirror.m.copy); assert.equal(B.enemyAct(b,mirror).k,'skip');
  B.strike(b,mirror,340); await cfg.onTurn(b);
  assert(get('lotta').t.still); assert.equal(A.friend(b,'lotta'),null);
  const call=cast(b,{name:'lotta'},'sana'); assert.equal(call[0].ev,'called');
  await A.afterCast(b,{},call,cfg); assert.equal(get('lotta').t.still,0);
  for (let i=1;i<=6;i++){
    B.endRound(b); await cfg.onTurn(b);
    if(i===3) assert(get('fin').t.still); if(i===4) assert(!get('fin').t.still); if(i===6) assert.equal(b.face,'nils');
  }
  B.strike(b,mirror,999);assert.equal(cfg.after1(b),'win');
  b=battle('korobi');cast(b,'korobi1','vel',{name:'pupilA'});assert.equal(B.outcome(b),'win');
  H.S.hist=[{fx:['sana']},{fx:['ig']}];
  b=battle('three');H.S.hist[0].fx[0]='ig';assert.equal(get('mirrorFin1').intent.k,'idle');
  B.endRound(b);assert.equal(get('mirrorFin1').intent.k,'breath');
  b=battle('nushi');B.endRound(b);B.endRound(b);
  const fish=get('nushi1'); B.enemyAct(b,fish); B.endRound(b); assert(fish.m.under);
  cast(b,'env0','mira',fish.id,'ice'); assert.equal(B.enemyAct(b,fish).k,'skip');
  H.S=state();
  for (const name of C.TAGS) {
    b=battle('brun1'); b.slots=[name,'lotta'];
    const reply=Rtag(b,name);
    assert(!reply.why); assert(A.tagWhy(name)); assert(A.tagWhy('lotta'));
    B.endRound(b); assert(A.tagWhy(name));
    A.item(b,'cookie',name); assert.equal(A.tagWhy(name),'');
  }
  b=battle('brun2'); Rtag(b,'borg'); B.endRound(b); const half=B.enemyAct(b,get('brun21'));
  assert(half.shield);assert(!b.shield);
  b=battle('brun1');Rtag(b,'brun');b.voice=0;
  assert.equal(B.check(b,{who:{id:'fin'},fx:['sana']}),'');cast(b,'fin','sana');assert.equal(b.voice,0);
  H.S.eq.staff='mizukagami'; H.S.ink.mira=2; b=battle('brun1');
  const field = {who:{id:'env2'},fx:['mira'],to:{sel:['non','ak']}};
  assert.equal(B.cost(field),3); assert.equal(B.voiceCost(b,field),1);
  H.S.eq.charm='rousoku';b=battle('brun1');get('fin').hp=1;
  B.strike(b,get('fin'),100);assert.equal(get('fin').hp,1);B.strike(b,get('fin'),100);assert(get('fin').down);
  b=battle('brun1');b.request={nils:'nanori'};A.friend(b,'nils');
  assert.equal(get('brun11').intent.t,'nils');assert.equal(B.enemyAct(b,get('brun11')).hits[0].ev,'dodge');
  b=battle('brun1');cast(b,'brun11','som ami');assert.equal(get('brun11').t.sleep,3);
  b.request={lotta:'sing'};A.friend(b,'lotta');assert.equal(get('brun11').t.sleep,4);
  b=battle('brun1');get('fin').hp-=5;assert.equal(cast(b,'fin','sana vel','brun11')[1].dmg,5);
  b=battle('brun1');cast(b,'fin','ami mira','lotta');get('lotta').hp-=40;get('fin').hp-=10;cast(b,'fin','sana');assert.equal(get('lotta').hp,get('lotta').max-30);
  b=battle('brun1');const n=cast(b,'brun11','tor')[0].dmg;
  b=battle('brun1');cast(b,'fin','nil non nil');assert.equal(cast(b,'brun11','tor')[0].dmg,2*n);
  for (const k of Object.keys(C.charms)) assert(records.includes(k),k);
  console.log('合格　必須8戦 '+xp+'経験、任意7戦、名札'+C.TAGS.length+'枚、仲間2技、まじない4つ、杖8本、章別上限・報酬・鏡・しおり');
}
function Rtag(b,name){return C.rules.tag(H,b,name,true);}
main().catch(e=>{console.error(e);process.exitCode=1;});
