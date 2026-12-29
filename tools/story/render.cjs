'use strict';
const sections={
  OPTIONAL:{talk:'通常・繰り返し会話',quest:'依頼・決闘と前後の会話',after:'リブラとの再会',white:'白いものの復元・対象名',
    shade:'影だけの忘れものへの一言',restore:'復元の共通文・追加会話・六つの後',gifts:'実験と復元の節目',pet:'なでたとき',
    side:'店・宝箱・通知・自由探索のしるべ',things:'人物・物の基本説明と碑文',places:'場所別の上書き・白いものの描写',
    inspect:'状態による説明・読解',gear:'装備・持ち物',words:'言葉の読みと説明',records:'実験記録'},
  REACTIONS:{target:'魔法を受けた本人',observer:'周囲からの一言',guide:'共通の案内・戦闘設定',explore:'探索時の警告・反応',
    advice:'魔物別の仲間の助言',beasts:'魔物の情報・戦闘時の個別文',fight:'戦闘の会話・行動・敗北時の助言',
    battle:'戦闘結果・効かなかったとき',laws:'魔法の結果文'}
};
const cell = s => String(s??'').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;')
  .replaceAll('|','&#124;').replace(/([\\\x60*_[\]~])/g,'\\$1').replaceAll('\n','<br>');
const anchor = id => '<a id="'+id+'"></a>';
const loc = (r,prefix='')=>prefix+'../../../js/'+r.file+'.js#L'+r.line;
const ref = (r,prefix='')=>'['+r.file+' '+r.line+']('+loc(r,prefix)+')';
const start='<!-- story:auto:start -->', end='<!-- story:auto:end -->';
function replace(old,body) {
  const a=old.split(start),b=old.split(end);
  if (a.length!==2 || b.length!==2 || !a[1].includes(end))
    throw Error('自動生成の境界が不正です。手書き部分を保護するため中止します');
  return a[0]+start+'\n\n'+body+'\n\n'+end+b[1];
}
function render(part,{rows,steps,names,places}) {
  const groups=Object.groupBy(rows.filter(r=>r.part===part),r=>r.group);
  const keys=part==='SCRIPT'?Object.fromEntries(steps.map(s=>[s.id,s.id])):sections[part];
  for(const k in groups) if (!Object.hasOwn(keys,k)) throw Error('未登録の節 '+k);
  const buf=[Object.entries(keys).map(([k,v])=>'['+v+'](#'+k+')').join(' ・ ')];
  for (const [k,title] of Object.entries(keys)) {
    const list=groups[k]||[];
    const step=part==='SCRIPT' && steps.find(s=>s.id===k);
    buf.push('',anchor(k),'','## '+title+(step?'　'+step.ph+' / '+(step.at||'場所指定なし'):'')+'','');
    if (step) {
      const place=places[step.at];
      const bgm=place?' ・ [場所の既定曲 '+place.bgm+']('+loc(place)+')':'';
      buf.push('[場面・分岐の解説](SCENES.md#'+k+') ・ ['+k+' の定義](../../../js/story.js#L'+step.line+')'+bgm,'');
      if (step.skip) buf.push('省略条件　'+cell(step.skip),'');
      buf.push('通過条件　'+cell(step.test),'');
      if (k==='zz') buf.push('常駐。目的とヒントは [SD.freeGoal・SD.freeHints](OPTIONAL.md#side) に委譲。','');
    }
    if (!list.length) continue;
    buf.push('| ID・出典 | 区分／話者 | 原文・指示 | 呼出箇所・条件 |','|---|---|---|---|');
    let prior;
    for(const r of list) {
      const from=anchor(r.id)+'['+r.id+']('+loc(r)+')'+(r.definition?'<br>[原文](../../../js/'+r.file+'.js#L'+r.definition+')':'');
      const speaker=r.who ? [r.alias||names[r.who],r.who,r.mood].filter(Boolean).map(cell).join(' / '):'';
      const label=(r.kind==='台詞' && speaker?'':r.kind)+(speaker&&(r.kind!=='台詞')?'<br>':'')+speaker;
      const condition=[r.tag,r.when].filter(Boolean).map(cell).join('<br>');
      buf.push('| '+[from,label,cell(r.text),condition && condition===prior?'同上':condition].join(' | ')+' |');
      prior=condition;
    }
  }
  return buf.join('\n').trim();
}
function audit({rows,review,steps,hashes}) {
  const tally = list => Object.entries(Object.groupBy(list,r=>r.kind)).map(([k,v])=>k+' '+v.length).join('、');
  const buf=['# 抽出点検表（自動生成）','','[章の索引](../README.md) ・ [手作業の検証](../VERIFICATION.md) ・ [更新方法](../../../README.md)',
    '','## 収録件数','','進行 ID '+steps.length+' 件。各レコードを一度ずつ集計。同一文の別発生箇所、分岐候補、演出や名称も個別。','',
    '| 資料 | 件数 | 内訳 |','|---|---:|---|'];
  for(const [k,list] of Object.entries(Object.groupBy(rows,r=>r.part)))
    buf.push('| ['+k+'](../'+k+'.md) | '+list.length+' | '+tally(list)+' |');
  buf.push('','## 動的な差し込み・要確認','','条件式、表示名、数値、読解結果などは実行時に決まる。置換前の原文・式に戻る。固定の改行や強調は台本で確認する。','',
    '| 参照 | 分類 | 対象・冒頭 |','|---|---|---|');
  for(const r of rows) {
    if (r.kind==='要確認' || /\$\{|\{\w+\}|HV\.lang\.kana/.test(r.text) || ['e','警告対象'].includes(r.who))
      buf.push('| ['+r.id+'](../'+r.part+'.md#'+r.id+') | '+cell(r.group+' / '+r.kind)+' | '+cell(r.tag+'　'+r.text.slice(0,52))+' |');
  }
  buf.push('','## 分類外・収録対象外の候補','','値の全文は出典を参照。語形・UI だけの追加と、物語上の新規文章を区別して点検する。','',
    '| 出典 | 理由・場所 | 冒頭 |','|---|---|---|');
  for(const r of review)
    buf.push('| '+ref(r,'../')+' | '+cell(r.reason+' / '+r.tag)+' | '+cell(r.text.slice(0,65))+' |');
  buf.push('','## 入力の照合','','改行を LF に揃えた UTF-8 の SHA-256。抽出に現れない分岐・呼び出しの変更も検査対象。','');
  for (const [f,h] of Object.entries(hashes)) buf.push('- ['+f+'.js](../../../../js/'+f+'.js)　'+h);
  return buf.join('\n')+'\n';
}
module.exports={render,audit,replace,start,end};
