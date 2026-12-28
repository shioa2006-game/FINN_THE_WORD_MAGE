/* node tools/grammar.cjs。仮のセーブではなくプロセス内の配置と本編の法則を使う。 */
'use strict';
const assert=require('node:assert/strict');
for(const file of ['lexicon','gear','things','places','laws'])require('../../../js/'+file+'.js');
require('../magic.js');
const {laws:L,WORD_ORDER:all,lang}=HV;
HV.S={phase:'class1',eq:{},f:{}};
const layout=room=>HV.places[room].ents().filter(Boolean);
const start=(room='class',level='all')=>Grimoire.create(room,level,layout(room));
const obj=(g,id)=>g.ents.find(e=>e.id===id);
const bits=e=>[e.s,e.size,e.lost];
function point(g,ids,fx,to=null){
  Object.assign(g,{ids:Array.isArray(ids)?ids:[ids],sel:null,fx:fx.split(' '),to});
  return g.preview();
}
function apply(g,ids,fx,to){
  const p=point(g,ids,fx,to);
  assert.equal(p.error,'');
  assert.equal(g.begin(),true);
  const rows=[];
  for(let i=0;i<p.tokens.length;i++)rows.push(...g.hit());
  assert.deepEqual(g.hit(),[]);
  return rows;
}

// 2室の全対象 × ノンを除く全語の正・逆。法則の結果、フラグ、戻した世界を照合。
let total=0;
for(const room of ['class','library']){
  const g=start(room);
  assert.equal(g.ents.length,11);
  for(const def of layout(room)){
    for(const w of all.filter(w=>w!=='non'))for(const neg of [false,true]){
      const e=obj(g,def.id);
      const fresh=JSON.stringify(g.ents);
      const ref=L.make(def,def.id);
      const k={w,neg};
      const to=def.id==='fin'?'lotta':'fin';
      const directed=w==='vel'&&!neg&&!e.d.wheel;
      const q=L.apply(ref,k,directed?{dest:to,hit:true}:{});
      const [r]=apply(g,def.id,(neg?'non ':'')+w,directed?to:null);
      assert.equal(r.ev,q);
      assert.deepEqual(bits(e),bits(ref));
      assert.equal(typeof r.text,'string');
      assert.ok(['success','same','miss','resist'].includes(r.type));
      assert.equal(g.undo(),true);
      assert.equal(JSON.stringify(g.ents),fresh);
      assert.equal(g.canUndo,false);
      total++;
    }
  }
}
console.log('本編の一語適用との一致・取り消し',total);

// 並び順の全組、ノンの重なり、空の条件。
let pairs=0;
for(const room of ['class','library']){
  const g=start(room);
  for(const a of all)for(const b of all){
    const sel=[a,b],fx=[b,a];
    Object.assign(g,{sel,fx});
    const p=g.preview();
    assert.equal(p.cost,4);
    assert.equal(p.translation,lang.phrase(sel)+'を、'+lang.deed(fx));
    assert.deepEqual(p.tokens,lang.read(fx).list);
    assert.deepEqual(p.ids,L.targets(g.ents,{sel}).map(e=>e.id));
    pairs++;
  }
  Object.assign(g,{sel:[],fx:['ig']});
  assert.equal(g.preview().ids.length,11);
  assert.ok(g.preview().warning);
}
console.log('二語の条件・命令と翻訳',pairs);

const g=start('class','early');
assert.deepEqual(g.words,['ruf','ig','ak']);
assert.equal(g.max,3);
assert.ok(point(g,'pot','gran').error);
assert.ok(point(g,'pot','ig ak ig ak').error);
assert.equal(g.begin(),false);
assert.equal(point(g,'cstone','ig ak').translation,'石を、燃やして、ぬらす');
assert.equal(apply(g,'cstone','ig ak')[1].ev,'crack');
assert.equal(obj(g,'cstone').s.hurt,1);
assert.equal(g.undo(),true);
assert.equal(apply(g,'cstone','ak ig')[1].ev,'steam');
assert.equal(obj(g,'cstone').s.wet,0);
assert.equal(obj(g,'cstone').s.hurt,0);
assert.equal(g.levelTo('all'),true);
assert.deepEqual(g.words,all);
assert.equal(g.max,9);
assert.ok(point(g,'cstone','ak non').error);
assert.ok(point(g,'cstone','non non').error);
assert.equal(point(g,'cstone','non non ig').translation,'石を、燃やす');
assert.equal(point(g,'cstone','non ig').translation,'石を、熱をうばう');
assert.equal(point(g,'cstone','gran gran').translation,'石を、'+lang.deed(['gran','gran']));
assert.equal(apply(g,'cstone','ak non ig ig')[2].ev,'melt');
g.undo();
assert.equal(apply(g,'pot','gran gran gran')[2].type,'same');
assert.equal(apply(g,'cstone','som')[0].type,'resist');
assert.equal(apply(g,'cstone','sana')[0].type,'miss');
assert.deepEqual(apply(g,['cstone','cstone','lotta'],'som').map(r=>r.type),['resist','success']);
assert.ok(point(g,'pot','vel').error);
assert.equal(g.canAim('pot'),false);
assert.equal(g.canAim('teacup'),true);
g.sel=['sil'];
assert.equal(g.canAim('pot'),true);
// 先に行き先を決めて、指さしの相手をそのあと替えた場合は、詠唱自体は残る。
const potX=obj(g,'pot').x;
assert.equal(apply(g,'pot','vel','pot')[0].ev,'fly');
assert.equal(obj(g,'pot').x,potX);
assert.equal(point(g,'globe','vel').needTo,false);
assert.equal(apply(g,'globe','vel')[0].ev,'spin');
assert.equal(apply(g,'globe','non vel')[0].ev,'stop');

// 本編は命令の途中で条件を再解釈しない。詠唱後の入力変更でも対象を動かさない。
const h=start();
apply(h,'cstone','ak');
Object.assign(h,{sel:['ak'],fx:['non','ak','ig']});
assert.deepEqual(h.preview().ids,['cstone']);
assert.equal(h.begin(),true);
assert.equal(h.begin(),false);
h.sel=['sil'];h.fx=['ruf'];
assert.equal(h.hit()[0].ev,'dry');
assert.deepEqual(h.castingIds,['cstone']);
assert.equal(h.hit()[0].ev,'hotstone');
assert.deepEqual(h.castingIds,[]);
const original=obj(h,'cstone').s;
original.extraFlag=1;
h.undo();
assert.equal(original,obj(h,'cstone').s);
assert.equal(Object.hasOwn(original,'extraFlag'),false);
assert.equal(obj(h,'cstone').s.wet,1);
assert.deepEqual(h.fx,['ruf']);
assert.deepEqual(h.sel,['sil']);
apply(h,'pot','nil');
assert.equal(h.name('pot'),'影');
assert.ok(!h.inspect('pot').includes('つぼみ'));
h.sel=[];
assert.ok(!h.preview().ids.includes('pot'));
h.sel=['nil'];
assert.deepEqual(h.preview().ids,['pot']);
assert.equal(apply(h,'pot','non nil')[0].ev,'reveal');
assert.equal(h.name('pot'),'鉢植え');
const oldX=obj(h,'cstone').x;
const flight=apply(h,'cstone','vel','teacup');
assert.deepEqual(flight.map(r=>r.ev),['crash','wet']);
assert.equal(flight[1].by,'cstone');
assert.notEqual(obj(h,'cstone').x,oldX);
h.undo();
assert.equal(obj(h,'cstone').x,oldX);
assert.equal(obj(h,'teacup').s.wet,0);

const sizing=start();
const slots=layout('class').map(a=>({...a,w:a.id==='fin'?100:a.w}));
sizing.relayout(slots);
apply(sizing,'cstone','vel','fin');
const floor=obj(sizing,'cstone').x;
sizing.relayout(slots.map(a=>a.id==='fin'?{...a,w:150}:a));
assert.equal(obj(sizing,'cstone').x,floor);
sizing.undo();
apply(sizing,'cstone','vel','fin');
assert.ok(Math.abs(Math.abs(obj(sizing,'cstone').x-floor)-20)<1e-6);

const l=start('library');
assert.equal(l.inspect('dict').includes('ノン'),false);
const [regain]=apply(l,'dict','non ig');
assert.equal(regain.ev,'regain');
assert.equal(regain.tok.w,'non');
assert.deepEqual(obj(l,'dict').lost,[]);
l.undo();
assert.deepEqual(obj(l,'dict').lost,['non']);
assert.equal(apply(l,'bowl','non ig')[0].ev,'freeze');
assert.equal(apply(l,'bowl','ig')[0].ev,'melt');
apply(l,'hegel','ak');
const shock=apply(l,'bowl','tor');
assert.deepEqual(shock.map(r=>r.ev),['bigzap','zap']);
assert.equal(shock[1].by,'bowl');
assert.equal(obj(l,'hegel').s.shock,1);
assert.notEqual(l.name('rl1'),l.name('rl2'));
for(let i=0;i<21;i++)apply(l,'dict','gran');
for(let i=0;i<20;i++)assert.equal(l.undo(),true);
assert.equal(l.undo(),false);
console.log('訳・否定・語順・習得段階・語数・条件固定・重複・隠れ・移動・辞典・伝播・履歴　確認完了');
