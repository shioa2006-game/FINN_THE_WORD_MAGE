'use strict';
// 開発専用。ゲームとプレイヤーの記録は読み書きしない。
const fs=require('node:fs'), path=require('node:path'), {createHash}=require('node:crypto');
const {reconcile}=require('./story/catalog.cjs');
const {render,audit,replace}=require('./story/render.cjs');
const chapters={ch01:require('./story/extract.cjs')};
const root=path.join(__dirname,'..');
function build(chapter,dir,read) {
  const {extract,files}=chapters[chapter];
  const src=Object.fromEntries(files.map(k=>[k,read(k).replace(/\r\n?/g,'\n')]));
  const doc=extract(k=>src[k]);
  doc.hashes=Object.fromEntries(files.map(k=>[k,createHash('sha256').update(src[k]).digest('hex')]));
  const load=f=>fs.existsSync(path.join(dir,f))?fs.readFileSync(path.join(dir,f),'utf8').replace(/\r\n?/g,'\n'):'';
  const catalog='generated/lines.jsonl', prior=load(catalog);
  if (!prior && load('SCRIPT.md').includes('<a id=')) throw Error('旧台帳がありません。ID を振り直さず復旧してください');
  const {rows,changes,ledger}=reconcile(chapter,prior.trim().split('\n').filter(Boolean).map(s=>JSON.parse(s)),doc.rows);
  doc.rows=rows;
  const output={[catalog]:ledger,'generated/REVIEW.md':audit(doc)};
  for (const part of ['SCRIPT','OPTIONAL','REACTIONS']) {
    const file=part+'.md';
    output[file]=replace(load(file),render(part,doc));
  }
  const changed=Object.keys(output).filter(f=>output[f]!==load(f));
  return {doc,changes,changed,write(){
    fs.mkdirSync(path.join(dir,'generated'),{recursive:true});
    for(const file of changed) fs.writeFileSync(path.join(dir,file),output[file]);
  }};
}
function main(args) {
  const i=args.indexOf('--chapter'), chapter=i<0?'ch01':args.splice(i,2)[1];
  const [mode='--check',term]=args;
  if (!Object.hasOwn(chapters,chapter)||!['--find','--check','--write','--diff'].includes(mode)||
      (mode==='--find'?!term||args.length!==2:args.length>1)) {
    throw Error('使い方　node tools/story.cjs [--chapter ch01] [--check | --diff | --write | --find 検索語]');
  }
  const dir=path.join(root,'story','chapters',chapter);
  const out=build(chapter,dir,f=>fs.readFileSync(path.join(root,'js',f+'.js'),'utf8'));
  const {doc,changes,changed}=out;
  const show=r=>[r.part,r.group,r.tag,r.kind,r.alias,r.who,doc.names[r.who],r.mood,r.text,r.when,r.file+'.js#L'+r.line].filter(Boolean).join('　');
  if (mode==='--find') {
    const hits=doc.rows.filter(r=>r.id===term||show(r).includes(term));
    for(const r of hits) console.log(r.id,show(r));
    console.log(hits.length+' 件'+(changed.length?'（再生成前の差分あり）':''));
    return;
  }
  console.log(chapter,doc.steps.length+' 進行ID',doc.rows.length+' レコード');
  console.log(Object.entries(Object.groupBy(changes,c=>c.op)).map(([s,v])=>s+' '+v.length).join('、')||'台帳差分なし');
  if(mode==='--diff') for(const c of changes) {
    if(c.op==='行移動') continue;
    console.log(c.op,c.id);
    if(c.before) console.log('−',show(c.before));
    if(c.after) console.log('＋',show(c.after));
  }
  if(!changed.length) {console.log('全資料一致'); return;}
  console.log('更新対象　'+changed.join('、'));
  if(mode==='--write') out.write();
  else process.exitCode=1;
}
if (require.main===module) main(process.argv.slice(2));
module.exports={build};
