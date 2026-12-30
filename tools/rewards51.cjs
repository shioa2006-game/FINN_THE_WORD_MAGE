// Phase 5.1-B A3。保存のたびに読み戻し、残高と完了印が同時に変わることを確かめる。
// 描画・音・待ち時間は代替。保存先はこのプロセス内だけ。台本、場所、復元、戦後処理は本編を通す。
'use strict';
const assert = require('node:assert/strict');
const H = require('./load.cjs'), noop = () => {};
global.window = global;
const disk = new Map();
global.localStorage = { getItem:k => disk.get(k) ?? null, setItem:(k,v) => disk.set(k,v) };
require('../js/core.js');
require('../js/storage.js');
let victory, flashes, writes, outcome, choice;
Object.assign(H, {
  scenes: Object.fromEntries(Object.keys(H.places).map(k=>[k, {name:k}])), sp: {}, speed: 1000,
  wait: () => { if (victory) { flashes.push(H.load()); victory = false; } },
  audio: {se:noop, stop:noop, play:noop}, pen:{svg:noop}, magic:{accent:noop},
  objects:{impact:noop}, fx:{burst:noop, clear:noop, ev:noop, add:noop, text:noop},
  castArt:{react:noop, opening:noop},
  ui: {esc:s=>s, line:noop, log:noop, show:f=>f(), closeCard:noop, say:noop, badge:noop,
    ask:()=>0, hush:noop, tip:noop, refresh:noop, talkClose:noop, clearSpell:noop, fade:noop,
    toast:(_,style)=>{ if (style === 'gold victory') victory = true; },
    modal:()=>{ const q={dataset:{r:choice}, remove:noop};
      setImmediate(()=>q.onclick({stopPropagation:noop}));
      return {close:noop, querySelector:()=>q, querySelectorAll:()=>[q]}; }}
});
for (const f of ['stage','play','story','sides','book','fight']) require('../js/'+f+'.js');
const W = H.world, Y = H.play, D = H.sides, start = H.fight.start, save = H.save;
Object.assign(H.stage,{head:()=>({}),body:()=>({}),look:noop,snap:noop});
Y.hud = noop;
H.save = () => { const r=save(); assert.equal(r,'ok'); writes.push(H.load()); return r; };
function begin(place, step='zz', edits={}) {
  disk.clear(); H.store.open(H.store.read());
  H.S = Object.assign(H.newState(), {place, step, phase:H.story.steps.find(s=>s.id===step).ph}, edits);
  Y.undo=[]; W.build(place); D.dress(); writes=[]; flashes=[]; outcome=['ko']; choice=2;
  H.save();
}
function resume() {
  const r = H.store.read();
  assert.equal(r.kind,'ok'); H.store.open(r);
  H.S = r.state; Y.undo=[]; W.build(H.S.place); D.dress();
}
// 最後の一手の直前まで進めて「息をつく」。描画されない状況でも敵ごとの結果を正しく集計する。
H.fight.start = cfg => start({...cfg, onTurn:b=>{
  const g = outcome.shift();
  assert(g, '余分な再戦');
  if (g==='lose') H.battle.get(b,'fin').down=1;
  else if (g!=='escape') for (const e of H.battle.foes(b)) e.gone=g;
  setImmediate(()=>H.fight.side(g==='escape'?'flee':'breath'));
}});
async function gifts() {
  begin('forest');
  const box=W.get('fbox'), mushroom=W.get('mushring');
  await D.act('open',box);
  assert.equal(H.S.coin,10); assert(!H.F('box_fbox'));
  H.setF('hedge');
  const snap=W.snap();
  for (let i=0;i<3;i++) {
    Y.undo.push(W.snap());
    await D.act('open',box);
    mushroom.lost=[]; await Y.regain(mushroom,'lumi');
    await D.after([{ev:'reveal',e:W.get('gravestone')}]);
    Y.side('undo');
    assert.equal(box.open,1);
    assert.deepEqual([H.S.coin,H.S.items.kona,H.S.exp],[45,1,20]);
  }
  W.back(snap); // 基準版と同じ生の巻き戻しでも、札と処理の両方で再取得を拒む。
  assert(!D.acts(box).some(o=>o.a==='open'));
  await D.act('open',box);
  await H.book.resetPlace(); resume();
  assert.deepEqual([W.get('fbox').open,H.S.coin,H.S.items.kona,H.S.exp],[1,45,1,20]);
  begin('hill','zz',{ents:{forest:{fbox:{open:1}}}});
  assert.equal(H.S.f.box_fbox,1); resume();
  W.build('forest'); D.dress(); await D.act('open',W.get('fbox'));
  assert.equal(H.S.coin,10);
  begin('forest');
  await D.talk(W.get('owl'));
  for (let i=0;i<3;i++) {
    Y.undo.push(W.snap());
    for (const id of ['mr1','mr2']) W.get(id).s.light=0;
    await D.check(); Y.side('undo');
    assert.deepEqual([H.S.side.owl,H.S.exp,H.S.coin,H.S.items.drop],[2,12,30,4]);
  }
  console.log('箱、白、影、依頼の3回の巻き戻し、場所初期化、再開、森以外から旧開封印を補完 OK');
}
async function groups() {
  for (const g of ['ko','calm','escape','lose','help','noReward']) {
    begin(g==='noReward'?'ruin2':'hill');
    const d=H.beasts.kaeru, win=!['escape','lose','noReward'].includes(g);
    if (g==='help') { choice=3; outcome=['lose','ko']; }
    else if (g!=='noReward') outcome=[g];
    const grp=g==='noReward'?'libra':'kaeru';
    Y.undo.push(W.snap());
    await H.hold(()=>Y.battle(grp));
    const xp=win?3*(g==='calm'?Math.round(d.exp*1.3):d.exp):0;
    assert.deepEqual([H.S.exp,H.S.coin,H.S.wins],[xp,10+(win?3*d.coin:0),+win],g);
    if (win) {
      assert.equal(flashes.length,1);
      for (const s of [...writes,...flashes]) {
        assert.deepEqual([s.wins,s.exp,s.coin],s.f.g_kaeru?[1,xp,H.S.coin]:[0,0,10],g);
      }
      assert.equal(H.load().f.g_kaeru,1);
      Y.side('undo'); await Y.battle(grp);
      assert.equal(H.S.wins,1);
      resume(); assert(!W.get('k1'));
    } else assert.equal(flashes.length,0);
  }
  begin('hill'); Y.undo.push(W.snap());
  await Y.calm(W.get('k1')); Y.side('undo');
  assert(!Y.isFoe(W.get('k1')));
  console.log('群れの勝利・和解・逃走・敗北・救済再挑戦・報酬なし・部分和解後の巻き戻し OK');
}
async function lessons() {
  for (const [place,step,after,flag,retry] of [
    ['court','d1','d1','drill'], ['library','l2','l3','libfight'], ['greenhouse','g1','g2','kabu'],
    ['court','d1','d1','drill',1], ['library','l3','l3','libfight',1], ['greenhouse','g2','g2','kabu',1]
  ]) {
    begin(place,step);
    if (step!=='d1' || retry) H.setF('in_'+step);
    if (step==='l2') W.get('fin').s.ice=1;
    if (step==='g1') for (const k of ['sunflower','tulip','fern']) W.get(k).s.wet=1;
    await H.story.enter();
    assert.equal(flashes.length,1,step);
    for (const s of [...writes,...flashes]) assert.equal(s.wins,+!!s.f[flag],step);
    const first=writes.find(s=>s.wins);
    assert.equal(first?.step,after,step);
    assert(first.exp>0);
    for (const s of [...writes,...flashes]) {
      if (!s.wins) assert.deepEqual([s.exp,s.coin],[0,10],step);
      else assert(s.exp>=first.exp && s.coin>=first.coin);
    }
    assert.equal(H.load().wins,1);
  }
  console.log('木人・図書館・大温室の初戦と再開、完了印・段送り・報酬の同時保存 OK');
}
async function duel() {
  begin('court');
  for (let n=1;n<=3;n++) {
    outcome=['ko']; await D.talk({kind:'axel',id:'axel'});
    assert.equal(H.load().f.duelN,n);
    resume();
  }
  assert.equal(flashes.length,3);
  for (const s of [...writes,...flashes]) {
    const n=s.f.duelN||0, d=H.beasts.axel;
    assert.equal(s.wins,n);
    assert.deepEqual([s.exp,s.coin,s.items.drop,s.side.duel,!!s.f.duelwon],
      n?[n*d.exp+14,10+n*d.coin+25,3,2,true]:[0,10,1,undefined,false]);
  }
  console.log('決闘の初回参加賞と、再開を挟んだ正規の再戦2回 OK');
}
(async()=>{ await gifts(); await groups(); await lessons(); await duel(); })()
  .catch(e=>{ console.error(e); process.exitCode=1; });
