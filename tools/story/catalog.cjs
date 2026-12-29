'use strict';
const equal = (x,y) => JSON.stringify(x)===JSON.stringify(y);
const scope = x => [x.part,x.group,x.file,x.tag,x.kind];
const content = ({line,definition,id,...rest})=>rest;
const groupBy = (rows,key) => Object.groupBy(rows,x=>JSON.stringify(key(x)));

// 出典の行移動で参照が切れないよう、旧版との一致を強い順に探す。
function reconcile(chapter,previous,fresh) {
  const [meta,...old] = previous;
  let next=meta?.next ?? 1;
  const pool = new Set(old), matched=new Map(), changes=[];
  if (meta && (meta.chapter!==chapter || !Number.isSafeInteger(next) ||
      new Set(old.map(r=>r.id)).size!==old.length || old.some(r=>
        !r.id?.startsWith(chapter+'-') || !(Number(r.id.split('-')[1])<next))))
    throw Error('台帳の章・採番・重複を確認してください');
  function pass(key,duplicates=false) {
    const before = groupBy([...pool],key), after = groupBy(fresh.filter(r=>!matched.has(r)),key);
    for (const [s,rows] of Object.entries(after)) {
      const prev=before[s];
      if (!prev || (!duplicates && (rows.length!==1 || prev.length!==1))) continue;
      for (let i=0;i<Math.min(rows.length,prev.length);i++) {
        pool.delete(prev[i]); matched.set(rows[i],prev[i]);
      }
    }
  }
  pass(content,true);
  pass(x=>[...scope(x),x.text,x.who]);
  pass(x=>[x.file,x.group,x.tag,x.text]);
  pass(x=>[x.part,x.file,x.kind,x.text]);
  pass(x=>[...scope(x),x.when,x.who,x.mood]);
  pass(scope);
  const rows = fresh.map(r=>{
    const p=matched.get(r);
    const id=p?.id || chapter+'-'+String(next++).padStart(5,'0');
    if (!p) changes.push({op:'追加',id,after:r});
    else if (!equal(content(p),content(r))) changes.push({op:'変更',id,before:p,after:r});
    else if (p.line!==r.line || p.definition!==r.definition) changes.push({op:'行移動',id});
    return {id,...r};
  });
  for (const p of pool) changes.push({op:'削除',id:p.id,before:p});
  const order = rows.filter(r=>matchedId(r.id)).map(r=>r.id);
  function matchedId(id) { return Number(id.split('-')[1]) < (meta?.next||1); }
  if (!equal(order,old.filter(p=>!pool.has(p)).map(p=>p.id))) changes.push({op:'順序変更',id:chapter});
  return {rows,changes,ledger:[{chapter,next},...rows].map(r=>JSON.stringify(r)).join('\n')+'\n'};
}
module.exports={reconcile};
