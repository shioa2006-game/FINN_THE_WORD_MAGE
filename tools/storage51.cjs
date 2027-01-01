// 章ごとの記録と、v0.6.3 までの記録の移しかえ。障害を決めた一手にだけ注入する。実ブラウザの保存領域は使わない。
'use strict';
const assert = require('node:assert/strict');
const H = require('./load.cjs');
global.window = global;
const db = new Map();
let fail = '', mismatch = '', denied = false;
global.localStorage = {
  getItem(k) {
    if (denied) throw Error('読取拒否');
    if (mismatch === k && db.has(k)) { mismatch = ''; return '違う文字列'; }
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
H.chapters={get:n=>n<=3 ? {steps,PH:H.PH,places:H.places} : undefined};
const pre='opw.beyond9.finn.', old=H.SAVE_KEY, k=x=>pre+x;
const ch=(n,x={})=>({...H.newState(),step:'zz',phase:'free',exp:515,ch:n,...x});
const text=(n,x)=>JSON.stringify(ch(n,x));
const own=()=>Object.fromEntries([...db].filter(([key])=>/^(ch\d(\.bak)?|col|last)$/.test(key.slice(pre.length))).map(([key,v])=>[key.slice(pre.length),v]));
const set=rows=>{ db.clear(); for(const [key,v] of Object.entries(rows)) db.set(key===old?key:k(key),v); };
const same=f=>{ const before=new Map(db); const r=f(); assert.deepEqual(db,before); return r; };

// ---- v1（v0.1.0〜v0.4.0）の取りこみ
const legacy=ch(1); delete legacy.ch; delete legacy.hist;
const original=JSON.stringify(legacy,null,1), imported=JSON.stringify({...legacy,ch:1});
set({[old]:original}); db.set(H.OPT_KEY,'{"se":0.25}');
for (const key of ['ch1','last','読戻し']) {
  mismatch=key==='読戻し'?k('ch1'):''; fail=key==='読戻し'?'':k(key);
  const r=same(()=>S.title());
  assert.equal(r.now.state.exp,515); assert.deepEqual(r.now.state.hist,[]); assert(r.pending);
}
fail='';
// 移せないまま遊び、途中で書けるようになった時
fail=k('last'); let r=S.title(); S.open(S.resume(r,1)); H.S=r.now.state; H.S.coin=77;
same(()=>assert.equal(H.save(),'failed')); fail='';
assert.equal(H.save(),'ok'); assert.equal(S.read(1).state.coin,77); assert.equal(db.get(old),original);
set({[old]:original});
assert.equal(S.title().now.n,1);
assert.deepEqual(own(),{ch1:imported,last:'1'}); assert.equal(db.get(old),original);
// 旧ページでその後に進んでも、二度と取りこまない
db.set(old,JSON.stringify({...legacy,exp:1})); assert.equal(S.title().now.state.exp,515);
// 章を書いた直後に閉じた場合は、同じ原文から続ける。進んだ記録には重ねない
set({[old]:original,ch1:imported}); S.title(); assert.equal(own().last,'1');
set({[old]:original,ch1:text(1,{exp:900})}); assert.equal(S.title().now.state.exp,900);
for (const raw of ['{','{}']) { set({[old]:raw}); assert.equal(same(()=>S.title()).kind,'broken'); }
for (const raw of ['{"v":7}',text(2)]) { set({[old]:raw}); assert.equal(same(()=>S.title()).kind,'future'); }
console.log('v1 の取込、書けない時・途中で閉じた時・再取込防止、原文保持 OK');

// ---- v0.6.3 の二面（a・b）
const A=text(1,{exp:932}), W=text(2,{exp:1200}), B=text(1,{exp:40,step:'v1',phase:'village'});
const two={set:'a','a.now':W,'a.ch1':A,'a.bak':W,'a.col':'{}','b.now':B,'b.bak':B};
set(two); r=S.title();
assert.deepEqual(own(),{ch1:A,'ch1.bak':A,ch2:W,'ch2.bak':W,col:'{}',last:'2'});
assert.equal(r.now.n,2);
for (const [key,v] of Object.entries(two)) assert.equal(db.get(k(key)),v);
for (const key of ['ch1','ch1.bak','ch2','ch2.bak','col','last']) {
  set(two); fail=k(key); r=same(()=>S.title()); fail=''; assert(r.pending && r.list[0].state.exp===932 && r.now.n===2,key);
}
set({...two,set:'b'}); S.title(); assert.deepEqual(own(),{ch1:B,'ch1.bak':B,last:'1'});
// 進む途中で閉じた下書きは使わない
set({set:'a','a.now':A,'a.ch1':B}); S.title(); assert.deepEqual(own(),{ch1:A,last:'1'});
// 面の指定がない、こわれている時。片方だけ読めれば移し、両方読めれば選ぶまで書かない
for (const marker of [undefined,'?','']) {
  const rows={...(marker===undefined?{}:{set:marker})};
  set({...rows,'b.now':A}); assert.equal(S.title().now.state.exp,932);
  set({...rows,'a.now':'{','b.now':A}); assert.equal(S.title().now.state.exp,932);
  set({...rows,'a.now':A,'b.col':'{}'}); assert.equal(S.title().now.state.exp,932);
  set({...rows,'a.now':W,'a.ch1':A,'b.now':B});
  r=same(()=>S.title()); assert(r.kind==='choose' && !r.now);
  same(()=>{ assert(!S.restart(r,1,H.newState())); assert(!S.replace(r,{ch1:A,last:'1'})); });
  db.set(k('b.now'),A); same(()=>assert(!S.adopt(r,0))); db.set(k('b.now'),B);
  fail=k('last'); same(()=>assert(!S.adopt(r,0))); fail='';
  assert(S.adopt(r,0)); assert.equal(own().last,'2'); assert.equal(db.get(k('b.now')),B);
}
set({set:'a','a.now':'{','a.ch1':A,'a.bak':W}); r=S.title();
assert(r.now.n===2 && r.now.saved.raw===W && !r.now.state);
set({set:'a','a.now':'{','a.ch1':A}); r=S.title();
assert(r.now.n===1 && r.list[1].kind==='broken'); assert.equal(own().ch2,'{');
set({set:'a','a.now':'{"v":9}'}); assert.equal(same(()=>S.title()).kind,'future');
console.log('二面の移しかえ、原文保持、書込失敗、指定の消失・破損、下書き・破損・未知版 OK');

// ---- 続きから、控え
const three={ch1:A,'ch1.bak':A,ch2:W,'ch2.bak':W,ch3:text(3),'ch3.bak':text(3),col:'{"rec":{"x":1,"y":2},"words":{"ig":3},"white":{"pond":{"ch":1,"word":"ak"}}}',last:'3'};
set(three); r=S.title(); assert.equal(r.now.n,3);
let q=S.resume(r,1); assert.equal(q.raw,A); assert.equal(own().last,'1');
S.open(q); H.S=q.state; H.S.coin=25; assert(S.inPast());
assert.equal(H.save(),'ok'); assert.equal(S.read(1).state.coin,25); assert.equal(H.load().coin,25);
assert.equal(own().ch2,W); assert.equal(own()['ch1.bak'],A); assert.equal(S.title().now.n,1);
for (const last of ['?','9','']) { db.set(k('last'),last); assert.equal(S.title().now.n,3); }
set({...three,ch3:'{'}); r=S.title(); assert(r.now.n===3 && r.now.saved);
fail=k('ch3'); same(()=>assert(!S.resume(r,3))); fail='';
q=S.resume(r,3); assert.equal(q.state.ch,3); assert.equal(own()['ch3.bak'],'{'); assert.equal(own().ch3,three.ch3);
const lost={...three}; delete lost.ch3; set(lost);
assert(S.resume(S.title(),3).state); assert.equal(own()['ch3.bak'],three.ch3);
set({...three,ch3:W}); r=S.title(); assert.equal(r.list[2].kind,'broken'); // 章番号の食いちがい
set({...three,ch2:'{','ch2.bak':'{'}); r=S.title(); assert(r.now.n===3 && r.list[1].kind==='broken' && !r.list[1].saved);
console.log('章ごとの自動保存と再開、最後に遊んだ章、控えからの復旧 OK');

// ---- 最初から
set(three); db.set(H.OPT_KEY,'{"se":0.25}'); db.set(old,original);
r=S.title(); const two2=ch(2,{step:'v1',phase:'village',exp:932}), raw2=JSON.stringify(two2);
for (const key of ['ch2','ch2.bak','last']) { fail=k(key); same(()=>assert(!S.restart(r,2,two2),key)); } fail='';
assert(!S.restart(r,2,ch(1)));
q=S.restart(r,2,two2);
assert.equal(q.raw,raw2);
assert.deepEqual(own(),{ch1:A,'ch1.bak':A,ch2:raw2,'ch2.bak':raw2,last:'2'});
assert.equal(db.get(H.OPT_KEY),'{"se":0.25}'); assert.equal(db.get(old),original);
same(()=>assert(!S.restart(r,1,H.newState()))); // 確認中に別の画面で変わった
// 前章の控えが古くても、次章を始める時にクリア済みへそろえる
set({...three,'ch1.bak':B}); assert(S.restart(S.title(),2,two2)); assert.equal(own()['ch1.bak'],A);
set(three); r=S.title(); S.open(S.resume(r,3)); H.S=ch(3);
const blank=JSON.stringify(H.newState());
assert(S.restart(S.look(),1,H.newState()));
assert.deepEqual(own(),{ch1:blank,'ch1.bak':blank,last:'1'});
same(()=>assert.equal(H.save(),'conflict')); // 消した章を開いていた古い画面
assert.equal(S.title().now.state.step,'v1');
set({...three,ch3:'{"v":9}'}); r=same(()=>S.title()); assert.equal(r.kind,'future'); same(()=>assert(!S.restart(r,1,H.newState())));
// 合本は、やり直す章より前に見つけた印だけを残す
H.flow={ready:()=>true,validState:()=>true,collect:raw=>JSON.parse(raw||'{}')};
set(three); assert(S.restart(S.title(),2,two2));
assert.deepEqual(JSON.parse(own().col),{rec:{x:1},white:{pond:{ch:1,word:'ak'}}});
delete H.flow;
console.log('第二章からの再開始、第一章からの全消去、書込失敗、競合、未知版の保護、印の整理 OK');

// ---- 丸ごと消えた時、読めない時
set(three); r=S.title(); q=S.resume(r,2); S.open(q); H.S=q.state; H.S.exp=1300; db.clear();
assert.equal(H.save(),'ok'); assert.equal(S.read(2).state.exp,1300); assert.equal(own().ch1,A); assert.equal(own().ch3,three.ch3);
H.S.exp=1301; denied=true;
assert.equal(H.save(),'failed'); assert.equal(S.title().kind,'blocked'); assert.equal(S.read().kind,'blocked');
let file=JSON.parse(R.file(true)); denied=false;
assert.equal(JSON.parse(file.rows.ch2).exp,1301); assert.equal(file.rows.ch1,A); assert.equal(file.rows.last,'2');
console.log('保存領域の消失からの復帰、読取拒否中の書出し OK');

// ---- ファイル
set({...three,ch3:'{'}); db.set(H.OPT_KEY,'{"se":0.25}'); db.set(old,original);
file=R.file(false); let data=JSON.parse(file), f=R.parse(file);
assert.deepEqual(Object.keys(data.rows),['ch1','ch2','ch3','last']); assert.equal(data.version,2);
assert.equal(data.rows.ch3,three['ch3.bak']); assert(!file.includes('0.25'));
set({ch1:B,'ch1.bak':B,last:'1'}); r=S.title();
for (const key of ['ch1','ch2','ch3','last']) { fail=k(key); same(()=>assert(!S.replace(r,f.rows),key)); } fail='';
assert(S.replace(r,f.rows)); assert.deepEqual(own(),data.rows);
same(()=>assert(!S.replace(r,{ch1:B,last:'1'})));
// v0.6.3 までの形式
const v1=rows=>JSON.stringify({game:'opw.beyond9.finn',version:1,date:'2026-12-31',rows});
assert.deepEqual(R.parse(v1({now:A})).rows,{ch1:A,last:'1'});
assert.deepEqual(R.parse(v1({now:W,ch1:A,col:'{"words":{"ig":1}}'})).rows,{ch1:A,ch2:W,col:'{"words":{"ig":1}}',last:'2'});
assert.deepEqual(R.parse(v1({now:W})).rows,{ch2:W,last:'2'});
for (const rows of [{now:A,ch1:A},{now:W,ch1:W},{now:W,ch1:B},{now:W,bak:W},{now:W,ch2:W},{now:W,col:'{'},{ch1:A},{now:'{'}])
  assert(!R.parse(v1(rows)),JSON.stringify(Object.keys(rows)));
const v2=rows=>JSON.stringify({...data,rows});
for (const rows of [{},{last:'1'},{ch1:A},{ch1:A,last:'2'},{ch1:A,last:1},{ch1:W,last:'1'},{ch1:B,ch2:W,last:'2'},
  {ch1:A,now:A,last:'1'},{ch1:A,'ch1.bak':A,last:'1'},{ch1:A,ch8:A,last:'1'},{ch1:A,ch2:'{',last:'1'},{ch1:A,col:'[]',last:'1'}])
  assert(!R.parse(v2(rows)),JSON.stringify(Object.keys(rows)));
console.log('全章の一括書出し、控えでの補完、復元と失敗、旧形式の読込、不正な章立ての拒否 OK');

const edit = x=>v2({ch1:text(1,x),last:'1'});
const removed={sight:{ruf:['fluff','removed','kite']},shade:{former:1,brooch:1}};
const intact=R.parse(edit(removed)).rows.ch1, record=S.decode(intact);
assert.equal(record.raw,intact); assert.deepEqual(JSON.parse(intact).sight,removed.sight);
assert.deepEqual(record.state.sight,{ruf:['fluff','kite']});
assert.deepEqual(record.state.shade,{brooch:1});
console.log('登録から外れた目撃先・影だけを除外。原文保持 OK');
for (const entry of [{words:[{toString:1}]}, {place:{toString:1}}, {eq:{...H.newState().eq,staff:{toString:1}}}, {v:{toString:1}},
  {ents:{court:{cst:{lost:null}}}},...['eq','white','items','sight','hist','talk','ents'].map(key=>({[key]:null}))])
  assert.equal(S.decode(text(1,entry)).kind,'broken');
same(()=>{
  for(const bad of ['{','',file+' '.repeat(5242880),JSON.stringify({...data,version:3}),JSON.stringify({...data,date:'2026-13-41'}),
     JSON.stringify({...data,game:'other'}),JSON.stringify({...data,extra:1}),
     ...[{v:7},{ch:8},{place:'constructor'},{f:{a:'<a>'}},{bag:['fake']},{items:{fake:2}},
        {words:['none']},{eq:{staff:'pan'}},{sight:{ig:'x'}},{sight:{ig:[null]}},{sight:{ig:['<a>']}},
        {shade:{'constructor':1}},{shade:{removed:'<b>'}},{sight:{unknown:['fluff']}},{hist:[{fx:['foo']}]},
        {ents:{court:{foo:{d:{name:'x'}}}}},{unknown:1},{f:JSON.parse('{"__proto__":{}}')}].map(edit)]) {
    assert(!R.parse(bad),bad.slice(0,120));
  }
});
console.log('過大・未知版・未知キー・未知ID・HTML・入れ子・余計な差分の拒否 OK');
