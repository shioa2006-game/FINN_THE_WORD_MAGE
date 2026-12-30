// 障害を決めた一手にだけ注入する。実ブラウザの保存領域は使わない。
'use strict';
const assert = require('node:assert/strict');
const H = require('./load.cjs');
global.window = global;
const db = new Map();
let fail = '', mismatch = false;
global.localStorage = {
  getItem(k) {
    if (mismatch && db.has(k) && k === now) { mismatch = false; return '違う文字列'; }
    return db.get(k) ?? null;
  },
  setItem(k,v) {
    if (fail === k) throw Error('書込不可');
    db.set(k,v);
  },
  removeItem(k) { db.delete(k); }
};
require('../js/core.js'); require('../js/storage.js'); require('../js/records.js');
const S=H.store, R=H.records;
const steps=[{id:'v1',ph:'village'},{id:'zz',ph:'free'}];
H.story={steps};
H.world={stow(){}};
// 登録済みの仮の別章。物語や章を進める仕組みは代替しない。
H.chapters={get:n=>n===2 ? {steps,PH:H.PH,places:H.places} : undefined};
const prefix='opw.beyond9.finn.', set=prefix+'set', now=prefix+'a.now', bak=prefix+'a.bak',
  prev=prefix+'b.now', past=prefix+'a.ch1', old=H.SAVE_KEY;
const autumn={...H.newState(),step:'zz',phase:'free',exp:515};
const legacy={...autumn};
delete legacy.ch; delete legacy.hist;
const original=JSON.stringify(legacy,null,1);
db.set(old,original); db.set(H.OPT_KEY,'{"se":0.25}');
for (const key of [now,set,'読戻し']) {
  mismatch=key==='読戻し'; fail=key;
  const r=S.title();
  assert.equal(r.state.exp,515); assert.deepEqual(r.state.hist,[]);
  assert.equal(db.get(old),original); assert(!db.has(set) && !db.has(now));
}
fail='';
const imported=JSON.stringify({...legacy,ch:1});
db.set(now,JSON.stringify(autumn));
assert(S.read().invalid);
assert.equal(S.title().face,'a'); // 指定だけ復旧。旧鍵から取り込み直さない
assert.equal(db.get(now),JSON.stringify(autumn)); assert.equal(db.get(old),original);
db.delete(old); db.delete(set);
fail=set; const initial=new Map(db);
assert(S.title().invalid); assert.deepEqual(db,initial);
fail=''; assert.equal(S.title().face,'a');
db.set(set,'?'); db.set(prev,imported);
for (const marker of [null,'?','']) {
  if (marker===null) db.delete(set); else db.set(set,marker);
  const snapshot=new Map(db), blocked=S.title();
  assert(blocked.invalid && !S.plan(blocked,true) && !S.plan(blocked));
  assert(!S.relink(blocked,null)); assert(!S.relink(blocked,'z'));
  assert.deepEqual(db,snapshot);
  const plan=S.plan(blocked,false,'b');
  for (const [key,value] of [[set,'x'],[now,'{'],[prev,original],[bak,imported],[past,imported],[old,original]]) {
    db.set(key,value); const changed=new Map(db);
    assert(!S.relink(blocked,'a') && !S.replace(plan,{now:original}));
    assert.deepEqual(db,changed);
    if (snapshot.has(key)) db.set(key,snapshot.get(key)); else db.delete(key);
  }
  fail=set; assert(!S.replace(plan,{now:original})); assert.deepEqual(db,snapshot); fail='';
}
db.delete(prev); db.set(prefix+'b.col','{}');
assert(S.title().invalid); db.delete(prefix+'b.col');
db.set(prev,'{"v":7}'); assert(!S.plan(S.title(),false,'b'));
assert(!S.relink(S.title(),'b')); db.delete(prev);
db.delete(set); db.delete(now); db.set(prev,imported);
assert.equal(S.title().face,'b'); assert.equal(db.get(prev),imported);
db.delete(set); db.delete(prev);
db.set(now,imported); db.set(bak,'{"v":99}');
S.continue(S.title()); assert.equal(db.get(bak),'{"v":99}');
db.delete(set); db.delete(bak);
const wrong={toString:1};
for(const entry of [{words:[wrong]}, {place:wrong}, {eq:{...autumn.eq,staff:wrong}}, {v:wrong}]) {
  const raw=JSON.stringify({...autumn,...entry});
  db.set(now,raw); assert(S.title().invalid);
  assert(!db.has(set)); assert.equal(db.get(now),raw);
}
db.delete(now);
console.log('指定消失・破損の復旧、両面の競合と書込失敗、控え・未知版の保護 OK');
db.set(old,original);
db.set(now,imported); // now の直後に閉じた場合
const r=S.title();
assert.equal(db.get(now),imported); assert.equal(db.get(set),'a'); assert.equal(db.get(old),original);
db.set(old,JSON.stringify({...legacy,exp:1})); assert.equal(S.title().state.exp,515);
S.continue(r); assert.equal(db.get(bak),imported);
db.set(now,'{');
fail=bak; assert(!S.recover(S.read())); assert.equal(db.get(now),'{');
fail=''; assert(S.recover(S.read())); assert.equal(db.get(bak),'{');
assert.equal(db.get(now),imported);
console.log('旧原文・初期値、移行の失敗・中断・再取込防止、破損時の入替 OK');

fail=past; assert(!S.archive(S.read())); assert.equal(db.get(now),imported);
fail=''; assert(S.archive(S.read())); assert.equal(db.get(past),imported);
assert(!S.past(1)); // 同じ章の写しは下書き
const next=JSON.stringify({...autumn,ch:2,exp:605});
db.set(now,next);
const row=S.past(1);
assert.equal(row.raw,imported);
S.open(row); H.S=row.state; H.S.coin=25;
assert.equal(H.save(),'ok');
assert.equal(db.get(now),next); assert.equal(S.past(1).state.coin,25);
assert.equal(H.load().coin,25);
const file=R.file(true), data=JSON.parse(file);
assert.deepEqual(data.rows,{now:next,ch1:db.get(past)});
assert(!file.includes('se":0.25'));
console.log('写しと本編の分離、章の一致、現在と過去だけの書出し OK');

db.set(prev,imported); db.set(prefix+'b.col','{}');
db.set(prev,'{"v":9}');
assert.equal(S.plan(S.read(),true),null);
db.set(prev,imported);
const before = new Map(db);
const plan=S.plan(S.read(),true);
for (fail of [prev,set]) {
  assert(!S.replace(plan,{now:JSON.stringify(H.newState())}));
  assert.deepEqual(db,before);
}
fail='';
const blank=JSON.stringify(H.newState());
assert(S.replace(plan,{now:blank}));
assert.equal(H.save(),'conflict'); // 開いていた過去の画面
assert.equal(db.get(now),next);
assert(S.replace(S.plan(S.read(),true),{now:blank}));
assert.equal(S.previous().raw,next);
const all=new Map(db);
for(let i=0;i<2;i++) assert(S.swap(S.read(),S.previous()));
assert.deepEqual(db,all);
db.set(bak,imported); db.set(now,'{');
assert(S.swap(S.read(),S.previous()));
assert(S.recover(S.read()));
assert.equal(db.get(now),imported);
assert(S.swap(S.read(),S.previous()));
db.set(now,next); db.set(bak,'{');
const retry=S.plan(S.read());
db.set(now,imported); assert(!S.replace(retry,data.rows));
assert.equal(db.get(prev),blank);
assert(S.replace(S.plan(S.read()),data.rows));
assert.equal(db.get(now),next); assert.equal(S.past(1).state.coin,25);
assert.equal(db.get(H.OPT_KEY),'{"se":0.25}');
S.open(S.read()); H.S=S.read().state; db.clear();
assert.equal(H.save(),'ok'); assert.equal(S.read().state.exp,605);
console.log('容量不足・面の確定失敗・旧画面停止、村で連続新規、前の冒険の往復、復元、全消去後の再保存 OK');

const edit = x=>JSON.stringify({...data,rows:{now:JSON.stringify({...autumn,...x})}});
const snap=new Map(db);
const removed={sight:{ruf:['fluff','removed','kite']},shade:{former:1,brooch:1}};
const payload=edit(removed), intact=R.parse(payload).rows.now;
const record=S.decode(intact);
assert.equal(record.raw,intact); assert.deepEqual(JSON.parse(intact).sight,removed.sight);
assert.deepEqual(record.state.sight,{ruf:['fluff','kite']});
assert.deepEqual(record.state.shade,{brooch:1});
console.log('登録から外れた目撃先・影だけを除外。原文保持 OK');
assert.equal(S.decode(JSON.stringify({...autumn,ents:{court:{cst:{lost:null}}}})).kind,'broken');
for(const k of ['eq','white','items','sight','hist','talk','ents']) {
  assert.equal(S.decode(JSON.stringify({...autumn,[k]:null})).kind,'broken');
}
for(const bad of ['{','',file+' '.repeat(5242880),JSON.stringify({...data,version:2}),
   JSON.stringify({...data,game:'other'}),JSON.stringify({...data,rows:{...data.rows,bak:imported}}),
   JSON.stringify({...data,rows:{...data.rows,ch1:next}}),
   ...[{v:7},{ch:8},{place:'constructor'},{f:{a:'<a>'}},{bag:['fake']},{items:{fake:2}},
      {words:['none']},{eq:{staff:'pan'}},{sight:{ig:'x'}},{sight:{ig:[null]}},{sight:{ig:['<a>']}},
      {shade:{'constructor':1}},{shade:{removed:'<b>'}},{sight:{unknown:['fluff']}},{hist:[{fx:['foo']}]},
      {ents:{court:{foo:{d:{name:'x'}}}}},{unknown:1},{f:JSON.parse('{"__proto__":{}}')}].map(edit)]) {
  assert(!R.parse(bad),bad.slice(0,120));
}
assert.deepEqual(db,snap);
console.log('過大・未知版・未知キー・未知ID・HTML・入れ子・余計な差分の拒否 OK');
