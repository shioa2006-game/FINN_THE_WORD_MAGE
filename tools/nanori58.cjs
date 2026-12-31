/* 名のりを使う間隔と反射の比較。node tools/nanori58.cjs [各条件の戦数]
 * 0327480 と現在の本編を別々に読み込む。戦いの進め方・計測と乱数は第一章の検証室と共通。
 * 「間隔だけ」は旧版の入力を三巡ごとに絞った対照。製品に比較用スイッチは持たせない。 */
'use strict';
const assert = require('node:assert/strict');
const fs = require('node:fs'), path = require('node:path'), vm = require('node:vm');
const { execFileSync } = require('node:child_process');
const { STAGE, gearOf } = require('../lab/content-phase5-3-a1/tools/battle.cjs');
const lab = '../lab/battle-balance-phase4-5/src/';
const M = require(lab+'meter.cjs'), P = require(lab+'strategies.cjs'), rng = require(lab+'rng.cjs');
const root = path.join(__dirname,'..');
function load(ref) {
  const box = vm.createContext({console});
  box.window = box;
  const run = filename => {
    const src = ref ? execFileSync('git',['show',ref+':'+filename],{cwd:root,encoding:'utf8'}) :
      fs.readFileSync(path.join(root,filename),'utf8');
    vm.runInContext(src,box,{filename});
  };
  for(const k of ['lexicon','laws','battle','bestiary','gear','things'])run('js/'+k+'.js');
  for(const k of ['ch2','things','puzzles','growth','beasts','fights'])run('lab/content-phase5-3-a1/data/'+k+'.js');
  const {HV:H, Ch2:C}=box, B=H.battle;
  Object.assign(H.beasts,C.beasts(H));
  for(const [kind,d] of Object.entries(C.things)) H.things[kind]={kind,...d};
  Object.assign(H.gear.EQ,C.gear);
  H.ui={tip(){}};
  H.F=k=>k==='skill_nanori';
  run('js/ch2-battle.js');
  H.gear.hero=s=>C.hero(s,H.gear.EQ);
  B.cast=(b,sp)=>C.rules.run(H,b,sp);
  return {H,C};
}

const old=load('0327480'), now=load();
const variants = {
  'なし': [old,()=>false], '毎巡': [old,()=>true], '間隔だけ': [old,b=>b.turn%3===1],
  '修正版': [now,()=>true], '旧手助け':[old,()=>true,true], '手助け': [now,()=>true,true],
  '手助け単独':[now,()=>false,true],
  '反射に合わせる旧': [old,b=>b.turn%3===2], '反射に合わせる新': [now,b=>b.turn%3===2],
  '修正版なし':[now,()=>false]
};
const first = 'P4-attack';
function run(id,rich,variant,i,style=first) {
  const [{H,C},ask,help]=variants[variant], B=H.battle, A=H.winterFight;
  const f=C.fights[id], S=H.S={ch:2,exp:STAGE[id][rich],eq:gearOf(id,rich),
    words:rich?C.MUST.concat('som','lumi','gran','tera','vita'):C.MUST,
    ami:1,ink:rich||['brun2','nushi'].includes(id)?{ig:1,ak:1,tor:1,sana:1,nil:1}:{}};
  const spec={S,foes:f.foes,env:f.env.filter(k=>H.things[k]&&!H.things[k].fixed).slice(0,3),first:false,help};
  let calls=0,dodge=0,back=0,backDodge=0;
  const {create,autoFriend,enemyAct,outcome}=B;
  B.create=cfg=>{cfg.opt.winter=id;return create(cfg);};
  B.outcome=b=>f.after1?.(H,b)||outcome(b);
  B.autoFriend=(b,k)=>{
    if(k==='nils' && b.request?.nils) {
      delete b.request.nils;
      calls++;
      return 'nanori';
    }
    return autoFriend(b,k);
  };
  B.enemyAct=(b,u)=>{
    const reflection=u.intent?.mirror==='back' && u.intent.k==='hit';
    const s=enemyAct(b,u);
    const avoids=s.hits.filter(h=>h.ev==='dodge').length;
    dodge+=avoids;
    if(reflection && s.hits.length){back++;backDodge+=avoids;}
    return s;
  };
  const policy=(g,r,mem)=>{
    const b=g.b;
    C.rules.turn(H,b);
    if(ask(b) && !A.orders(b).match(/data-i="nils"\s+disabled/)) A.order(b,'nils');
    if(style===first) return P.list[first](g,r,mem);
    const mirror=B.foes(b)[0], fx=style==='read' && mirror.intent.mirror==='copy'?['sana']:['tor','tor','tor'];
    const sp={who:{id:mirror.id},fx};
    return B.check(b,sp)?{k:'breath'}:{k:'cast',sp};
  };
  policy.words=S.words;
  try {
    const q=M.play(H,spec,policy,{rng:rng(rng.hash(id+'/'+first)+i*7919),cap:160,quick:1});
    assert.notEqual(q.res,'cap');
    return {win:+(q.res==='win'),turns:q.turns,taken:q.taken,calls,dodge,back,backDodge};
  } finally { Object.assign(B,{create,autoFriend,enemyAct,outcome}); }
}
const cap=Number(process.argv[2]||16);
assert(Number.isInteger(cap)&&cap>0);
const repeat=run('kagami',0,'毎巡',0,'tor'), timed=run('kagami',0,'反射に合わせる旧',0,'tor');
assert(repeat.win && repeat.taken===0);
assert(timed.back>1 && timed.backDodge===timed.back);
assert(!run('kagami',0,'修正版',0,'tor').win);
assert(run('kagami',0,'修正版',0,'read').win);
for(const style of ['tor','read']) {
  for(const v of ['なし','毎巡','間隔だけ','反射に合わせる旧','反射に合わせる新','修正版']) {
    console.log(style,v,JSON.stringify(run('kagami',0,v,0,style)));
  }
}
console.log('相手 語数 条件 勝数 平均手数 平均総被害 平均名のり 平均回避 反射回避/反射');
for(const id of ['kagami','yubikiri','brun2','nushi']) for(const rich of [0,1]) {
  for(const v of ['なし','毎巡','間隔だけ','修正版','旧手助け','手助け','手助け単独']) {
    const rows=Array.from({length:cap},(_,i)=>run(id,rich,v,i));
    if(v==='なし') rows.forEach((q,i)=>assert.deepEqual(run(id,rich,'修正版なし',i),q));
    const sum=k=>rows.reduce((a,q)=>a+q[k],0), mean=k=>(sum(k)/cap).toFixed(1);
    if(v==='修正版'||v==='手助け')assert.equal(sum('backDodge'),0);
    if(v==='手助け'&&!rich)assert(sum('win')>0);
    console.log(id,rich?15:10,v,sum('win'),mean('turns'),mean('taken'),mean('calls'),mean('dodge'),sum('backDodge')+'/'+sum('back'));
  }
}
