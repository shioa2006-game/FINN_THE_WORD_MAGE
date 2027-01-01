/* node tools/sides_test.cjs。実際に章末まで進めてから受注し、再訪と受け取り済みの贈り物も検査する。 */
'use strict';
const assert=require('node:assert/strict');
const {C,BASE1}=require('./walk.cjs');
const {walk,fullWords}=require('./walk_test.cjs');

async function check(full){
  const presents=['tategami','muffler','seven'];
  const save=full?{...BASE1,words:fullWords,bag:[...BASE1.bag,...presents],white:{windmill:'vel'},
    shade:Object.fromEntries(C.SHADES.map(k=>[k,1])),side:{windmill:2,lion:2},f:{kindw:'ami',duelN:12}}:BASE1;
  const {B,S,w,cast,act,talk,enter,fights}=await walk({save,full});
  const go=place=>{if(place!==w.place)return enter(place);};
  const meet=id=>{
    const [at]=C.where(w,id);
    assert(at,'行き先がない '+id);
    return go(at);
  };
  const until=async(id,k)=>{
    for(let i=0;i<6&&!w.F(k);i++)await talk(id);
    assert(w.F(k),id+'の会話 '+k);
  };
  async function tag(k){
    if(S.tags.includes(k))return;
    const id=k==='johanna'?'boxj':k;
    await meet(id);await act('signature',id);
    assert(S.tags.includes(k),'名札 '+k);
  }
  const jobs={
    reading:async()=>{
      await cast('classbowl','ig');assert(!w.F('q_reading2'));
      await cast('classbowl','non ig');
      if(!w.F('q_reading2'))await cast('classbowl','non ig');
    },
    homework:async()=>{
      await act('spoon','yorn');assert(w.F('spoon_kept'));
      await cast('taggedpot','non ak');
    },
    crown:async()=>{
      await go('court');await cast('m_star','non mira');
      assert(w.F('m_star'));await go('hall');await talk('odile');
      assert(S.bag.includes('rousoku'));
    },
    memo:async()=>{
      let i=1;
      for(const p of ['lounge','library','hall','class']){await go(p);await act('memo','memo'+(++i));}
      await go('court');await until('axel','duel2_open');
    },
    kittens:async()=>{
      for(const name of ['kitten1','kitten2','kittenX'])await cast({name},'ruf');
      await until('borg','kit_right');await cast({name:'kitten3'},'ruf');
      assert(S.bag.includes('suzu')&&['mike','kitten1','kitten2','kitten3'].every(w.has));
    },
    hide:async()=>{
      await cast({name:'hidekids'},'ruf');await cast(['nil'],'non nil');assert(w.F('kage_friend'));
    },
    libra:async()=>{
      await cast('bowl','mira','pale1','ak');
      // 灯りの本は 習った日の教室で 直してある。残りは 二冊
      assert(w.F('pale2')&&!w.g('pale2'));
      await cast('nils','mira','pale3','nil');assert(w.has('libra'));
    },
    reel:async()=>{
      const n=S.items.ringo;
      await cast({bag:'lostreel'},'vel',{name:'petterbro'});await talk('petter');
      assert(w.F('back_lostreel')&&w.F('read_broletter')&&S.items.ringo===n+1);
    },
    korobi:async()=>{
      const n=S.items.toji;
      if(full){
        await act('fight_korobi','korobi');
        assert(w.F('f_korobi')&&!w.F('c_korobi'));
      }
      await cast('korobi','vel',{name:'pupilA'});
      assert(w.F('c_korobi')&&w.F('f_korobi')&&S.items.toji===n+2);
    },
    snow:async()=>{
      const n=S.items.ringo;
      if(full)await cast('snowwork','lumi gran tera');
      else {await cast('snowwork','ruf non ig');await cast('pole1','mira','snowwork','lumi');}
      await act('judge','snowwork');await act('judge','snowwork');
      assert(w.F('snowbest')===3&&S.items.ringo===n+1&&S.bag.filter(id=>id==='yukidama').length===1);
    }
  };
  assert.deepEqual(Object.keys(jobs).sort(),Object.keys(C.sides).sort());
  for(const [k,job] of Object.entries(jobs)){
    const q=C.sides[k],done=()=>w.F('q_'+k+'2')&&S.side[k]===2;
    if(k==='korobi')await tag('pupilA');
    await go(q.at);
    if(k==='crown'){await B.clue('lostcrown');await until('odile','back_lostcrown');}
    if(!q.auto)await until(q.who,'q_'+k);
    if(k==='memo')await act('memo','memo1');
    assert(w.F('q_'+k),'受注 '+k);
    const before=S.exp;await job();
    assert(done()&&S.exp>=before+q.exp,'達成 '+k);
    const earned=S.exp;await go('lounge');await go(q.at);
    assert(done()&&S.exp===earned,'再訪 '+k);
  }
  await cast({map:'compass'},'ruf');
  assert(w.F('lake'));
  for(const [person,id] of [['borg','lostglove'],['uncle','losthammer'],['morten','lostflute'],['hegel','lostlens']]){
    await meet(person);await B.clue(id);await until(person,'back_'+id);
  }
  assert.equal(C.lostCount(w),7);
  await go('court');await act('lesson','brun');
  assert(w.F('skill_nanori')&&w.F('skill_nobashi'));
  for(const [k,m] of Object.entries(C.mirages)){
    if(!w.F(m.flag||k)){await go(m.at);await cast(k,'non mira');}
    assert(w.F(m.flag||k),'うつりもの '+k);
  }
  for(const [k,q] of Object.entries(C.starts)){
    if(w.F('f_'+k))continue;
    await go(q.at);
    const e=w.ents.find(e=>B.acts(e).some(a=>a.a==='fight_'+k));
    assert(e,'任意戦の入口 '+k);
    await act('fight_'+k,e.id);assert(w.F('f_'+k),'決着 '+k);
  }
  for(const k of C.TAGS)await tag(k);
  assert(S.tags.length===C.TAGS.length&&w.F('white_pupilB')&&!w.has('pupilB'));
  for(let i=1;i<=5;i++){await go(C.heaps['heap'+i]);await cast('heap'+i,'ig');assert(w.F('dug'+i));}
  await go('tw1');
  if(!full)for(const k of C.SHADES)await cast(k,'non nil');
  assert(C.shadeDone(w));
  for(const id of ['lion','inga']){await meet(id);for(let i=0;i<5;i++)await talk(id);}
  for(const k of presents)assert.equal(S.bag.filter(id=>id===k).length,1,'秋の贈り物 '+k);
  console.log(full?'十五語':'十語','依頼'+Object.keys(jobs).length+'件、落とし物7件、名札'+S.tags.length+'枚、戦闘'+fights.length+'戦、収集・再訪・贈り物 OK');
}
(async()=>{await check(false);await check(true);})().catch(e=>{console.error(e);process.exitCode=1;});
