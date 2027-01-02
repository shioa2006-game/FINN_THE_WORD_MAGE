'use strict';
// 本編のファイル・セーブ・生成資料は変更しない。Node の中だけで UI を差し替える。
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const {build}=require('../story.cjs');
const {start,end,replace}=require('./render.cjs');
const {source,visit,get,vals}=require('./source.cjs');
const root=path.join(__dirname,'../..'), dir=path.join(root,'story/chapters/ch01');
const read=f=>fs.readFileSync(path.join(root,'js',f+'.js'),'utf8').replace(/\r\n?/g,'\n');
const base=build('ch01',dir,read);
assert.deepEqual(base.changed,[],'先に --diff で資料を確認してください');
const {rows,steps}=base.doc;
// 共通 JS の冬の枝は原文・分岐・埋め込み式のいずれにも混ぜない。
for (const r of rows) {
  assert(!/HV\.winter|\.opt\.winter|cfg\.winter|HV\.S\.ch\s*(?:!==|===)\s*2/.test(r.text+r.when),r.id);
  if (r.file==='fight' || r.file==='battle') {
    assert(!/雪玉を 投げた|指に 力が もどった|鏡に うつされて|カラスが 名札を|小指を つたって|つららが とけた|のばし歌|手のひらが、みんなを|ぜんたいこうげき|鏡の中|ひらりと かわした/.test(r.text),r.id);
  }
  assert(r.tag!=='TR.mira' && !(r.tag==='G.desc' && r.text.includes('鍛え')),r.id);
}
for (const test of ['fin.s.sleep || fin.s.ice','b.stance']) {
  assert(rows.some(r=>r.file==='fight' && r.when.includes(test)),test);
}
const inGroup=k=>rows.filter(r=>r.group===k);
const dialogue=k=>inGroup(k).filter(r=>r.kind==='台詞'||r.kind==='地の文');
// v1 の地の文とフィンの内心には出ても、見送りのヨルンにはまだ呼べない。
assert(dialogue('v1').some(r=>r.kind==='地の文'&&r.text.includes('「スプーン」が なくなった')));
assert(![...dialogue('v1'),...dialogue('v2')].some(r=>r.who==='yorn'&&r.text.includes('スプーン')));
assert.deepEqual(dialogue('v2').filter(r=>r.tag==='outro').slice(-2).map(r=>[r.who,r.mood,r.text]),[
  ['yorn','smile','では、ほれ……スープを すくう、あれから 頼む。'],
  ['fin','happy','……うん！']
]);
// 旅立ちの朝。題字と上映のあいだで、両親が港の船大工で 冬至に帰ることだけを伝える。
{
  const a1=inGroup('a1'), talk=['tilda','fin','yorn'].map(who=>a1.findIndex(r=>r.kind==='台詞'&&r.who===who));
  const order=[a1.findIndex(r=>r.text.includes('旅立ちの朝')),...talk,a1.findIndex(r=>r.when.includes('上映 departure'))];
  assert(order[0]>=0&&order.every((n,i)=>!i||n>order[i-1]),'旅立ちの朝の順');
  const words=talk.map(i=>a1[i].text);
  assert.deepEqual([/遠い港の おとうさんと おかあさん/,/冬至に 帰ってきたら/,/船大工が ふたり/].map((re,i)=>re.test(words[i])),[true,true,true]);
  // 二章まで だれも言わないこと。
  for(const r of rows) assert(!/エイナル|グレタ|誕生日/.test(r.text),r.id);
}
assert(inGroup('e1').some(r=>r.tag==='letter'&&r.text.includes('「スプーン」って いいました。')));
assert(dialogue('talk').some(r=>r.who==='yorn'&&r.text.includes('スプーンじゃ。')));
assert.equal(new Set(rows.map(r=>r.id)).size,rows.length);
const scenes=fs.readFileSync(path.join(dir,'SCENES.md'),'utf8');
assert.deepEqual([...scenes.matchAll(/<a id="([a-z0-9]+)"><\/a>/g)].map(m=>m[1]),steps.map(s=>s.id));
assert(!rows.some(r=>r.kind==='要確認'));
// 映像内の改行だけを除き、話者・空白・区切りを会話ログと突き合わせる。
function subtitles() {
  const story=source(read('story')), ids=[];
  visit(story.ast,(n,pathNodes)=>{
    if (n.type!=='CallExpression'||story.raw(n.callee)!=='movie') return;
    const [key,,split]=n.arguments, id=key.value;
    const {group}=story.context(n,pathNodes);
    ids.push([group,id]);
    const log=dialogue(group).filter(r=>r.when.includes('上映 '+id+'・会話ログ'));
    const counts=split?vals(split):log.map(()=>1);
    assert.deepEqual(counts,{words:[1,3,1,1],home:[2,1,1,2],departure:[1,1,1,1,1]}[id],id);
    assert.equal(counts.length,log.length,id);
    const film=source(read('../lab/cinematics/chapters/ch01/'+id));
    const lines=[];
    visit(film.ast,c=>{
      if(c.type!=='CallExpression'||film.raw(c.callee)!=='Film.register')return;
      assert.equal(c.arguments[0].value,id);
      for(const cut of c.arguments[1].elements)
        lines.push(...get(cut,'lines').elements.map(vals));
    });
    for(const [i,row] of log.entries()) {
      const part=lines.splice(0,counts[i]);
      assert.equal(part.length,counts[i],row.id);
      for (const [,,text,name] of part) {
        assert.equal(typeof text,'string',row.id);
        assert.equal(name||'',row.alias||base.doc.names[row.who]||'',row.id);
      }
      assert.equal(part.map(l=>l[2]).join('').replaceAll('\n',''),row.text.replaceAll('\n',''),row.id);
    }
    assert.equal(lines.length,0,id);
  });
  assert.deepEqual(ids,[['v1','words'],['a1','departure'],['b2','home']]);
  console.log('ムービー　冒頭・旅立ち・夜の字幕17区間と本編ログ13行の話者・原文・順序 OK');
}
function diffTest() {
  const change=fn=>build('ch01',dir,k=>k==='story'?fn(read(k)):read(k));
  const row=dialogue('v1').find(x=>x.who==='fin');
  const head=row.who+':'+row.mood+'|', line=head+row.text;
  const changes=out=>out.changes.filter(c=>c.op!=='行移動').map(c=>[c.op,c.id]);
  const inserted=change(s=>s.replace(line,'fin:smile|検証用の追記\n'+line));
  assert.deepEqual(changes(inserted).map(c=>c[0]),['追加']);
  assert.deepEqual(changes(change(s=>s.replace(line,line+'【変更】'))),[['変更',row.id]]);
  assert.deepEqual(changes(change(s=>s.replace(line,''))),[['削除',row.id]]);
  const shifted=change(s=>'\n'+s);
  assert(shifted.changes.length>0 && !changes(shifted).length);
  const hidden=change(s=>s+'\n// 検査対象の制御フローを見直すための差分\n');
  assert.deepEqual(hidden.changed,['generated/REVIEW.md']);
  assert.deepEqual(changes(change(s=>s.replace(line,'fin:wow|'+row.text))),[['変更',row.id]]);
  const manual='前書き\n'+start+'\n旧版\n'+end+'\n手動注記';
  assert.equal(replace(manual,'新版'),'前書き\n'+start+'\n\n新版\n\n'+end+'\n手動注記');
  for (const bad of [manual+end,manual+start,'',end+start]) assert.throws(()=>replace(bad,'新版'));
  console.log('差分　追加・変更・削除・表情・行移動・抽出外の差分・手書き保護 OK');
}
async function runtime() {
  const H=require('../load.cjs'), noop=()=>{};
  const events=[];
  global.window=global;
  Object.assign(H,{S:{step:'zz',phase:'free',side:{},f:{},white:{},talk:{},items:{},coin:0},
    F:k=>!!H.S.f[k],setF:k=>{H.S.f[k]=1;},gain:noop,wait:noop,hold:async f=>f(),
    ui:{line:(who,mood,text,o)=>events.push([who,who?mood:'',o.name||'',text]),
      talkClose:noop,show:f=>f(),closeCard:noop,refresh:noop,toast:noop},
    play:{},world:{place:'court',ents:[],get:noop},stage:{},audio:{se:noop}});
  require('../../js/story.js');require('../../js/sides.js');
  H.story.check=noop;
  const step=k=>H.story.steps.find(s=>s.id===k);
  assert.deepEqual(steps.map(s=>s.id),H.story.steps.map(s=>s.id));
  assert.deepEqual(Object.values(H.sides.Q).map(q=>q.name),inGroup('quest').filter(r=>r.kind==='名称').map(r=>r.text));
  const triple=r=>[r.who,r.tag,r.text];
  const targets=Object.entries(H.react.T).flatMap(([who,tab])=>Object.entries(tab)
    .flatMap(([ev,lines])=>lines.map(t=>[who,who+'.'+(ev||'既定'),t])));
  assert.deepEqual(inGroup('target').map(triple),targets);
  assert.deepEqual(inGroup('observer').map(triple),H.react.O.map(([who,kind,ev,t])=>[who,(kind||'共通')+'.'+(ev||'任意'),t]));
  for(const [k,def] of Object.entries(H.things)) {
    const actual=inGroup('things').filter(r=>r.tag===k).map(r=>r.text);
    assert.deepEqual(actual,[def.name,def.t].filter(Boolean),k);
  }
  const advice=inGroup('advice');
  for(const [k,d] of Object.entries(H.beasts)) {
    for (const ev of ['see','hint']) if(d[ev])
      assert(advice.some(r=>r.tag===k+'.'+ev&&r.text===d[ev]));
    for (const [ev,[who,t]] of Object.entries(d.near||{}))
      assert(advice.some(r=>r.who===who&&r.tag===k+'.near.'+ev&&r.text===t));
  }
  console.log('実装表　進行・依頼・対象の説明・本人と周囲の反応・魔物別の助言 OK');
  const tuple=r=>[r.who,r.mood,r.alias,r.text];
  const check=expected=>assert.deepEqual(events.splice(0),expected.map(tuple));
  const say=async (k,context)=>{await step(k).outro(context);};
  for (const [k,tests] of [['k1',['crack','steam','skyfire','sizzle','other']],['k2',[[],['ig'],undefined]]]) {
    const list=dialogue(k).filter(x=>x.tag==='outro');
    for (let i=0;i<tests.length;i++) {
      await say(k,k==='k1'?{R:[{ev:tests[i]}]}:{sp:{who:{sel:tests[i]}}});
      check([list[i],...list.slice(tests.length)]);
    }
  }
  await step('k2').intro();
  check(dialogue('k2').filter(x=>x.tag==='intro'));
  const owl=dialogue('quest').filter(x=>x.tag.startsWith('Q / owl.'));
  await H.story.play(H.sides.Q.owl.ask);await H.sides.Q.owl.end();
  check(owl);
  H.world.place='forest';
  for(const n of [1,2]) {
    H.S.side.owl=n;
    await H.sides.talk({id:'owl',kind:'owl'});
    check(dialogue('quest').filter(r=>r.who==='owl'&&r.tag==='SD.talk').slice(n-1,n));
  }
  H.world.place='ruin2';
  for(let i=0;i<4;i++) {
    await H.sides.talk({kind:'libra',id:'libra'});
    check([dialogue('after')[i%3]]);
  }
  H.world.place='court';
  const lines=dialogue('talk').filter(r=>r.who==='nils'&&r.when==="HV.at('free')");
  assert(lines.length);
  for(let i=0;i<=lines.length;i++) {
    await H.story.talk({s:{},id:'nils',kind:'nils'});
    check([lines[i%lines.length]]);
  }
  const feast=inGroup('e1');
  const first=feast.findIndex(x=>x.kind==='手紙');
  assert.equal(feast.filter(x=>x.kind==='手紙').length,7);
  assert(first>0&&feast.slice(first+7).some(x=>x.who==='fin'));
  const last=inGroup('s2');
  assert(last.findLastIndex(r=>r.kind==='台詞')<last.findIndex(r=>r.kind==='終幕'));
  assert.equal(inGroup('f2').filter(r=>r.kind==='地の文').length,11);
  assert.equal(inGroup('r2').filter(r=>r.kind==='地の文').length,10);
  console.log('台本　k1 5通り・k2 3通りと置換・フクロウ・リブラ・自由探索のニルスの巡回・手紙と終幕の順・別解数 OK');
}
function links() {
  const docs=path.join(root,'story'), cache=new Map();
  const load=file=>{
    if(!cache.has(file)) {
      const s=fs.readFileSync(file,'utf8');
      const ids=[...s.matchAll(/<a id="([^"]+)"><\/a>/g)].map(m=>m[1]);
      assert.equal(ids.length,new Set(ids).size,'参照先の重複 '+file);
      cache.set(file,{s,ids:new Set(ids),lines:s.trimEnd().split('\n').length});
    }
    return cache.get(file);
  };
  let count=0;
  for(const rel of fs.readdirSync(docs,{recursive:true}).filter(f=>f.endsWith('.md'))) {
    const file=path.join(docs,rel);
    for(const m of load(file).s.matchAll(/\]\((?!https?:)([^#)]*)(?:#([^)]+))?\)/g)) {
      const target=m[1]?path.resolve(path.dirname(file),m[1]):file;
      const label=rel+' → '+m[0];
      assert(fs.existsSync(target),label); count++;
      if (!m[2]) continue;
      const line=m[2].match(/^L(\d+)(?:-L(\d+))?$/);
      if (line) {
        const first=+line[1],last=+(line[2]||first);
        assert(first>0 && last>=first && last<=load(target).lines,label);
      } else assert(load(target).ids.has(m[2]),label);
    }
  }
  console.log('資料のリンク・明示アンカー・出典行の範囲',count,'件 OK');
}
diffTest();
subtitles();
links();
runtime().catch(e=>{console.error(e);process.exitCode=1;});
