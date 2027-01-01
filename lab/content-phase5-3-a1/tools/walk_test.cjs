/* node tools/walk_test.cjs [-v]。本筋の操作を通し、項目ごとの取りこぼしも確認する。 */
'use strict';
const assert=require('node:assert/strict');
const {stage,C,BASE1}=require('./walk.cjs');
const fullWords=C.MUST.concat('gran','som','tera','lumi','vita');
async function walk({full=false,save,hook,lose=[],signal=full?3:2}={}) {
  const origin=save||{...BASE1,words:full?fullWords:C.MUST};
  const before=JSON.stringify(origin);
  const ctx=stage(origin,{lose}),{H,S,w,enter,cast,act,choose}=ctx;
  const copy=(id,to)=>cast(id,'mira',to,'lumi');
  const on=full?'lumi':'ruf';
  const signalAt=async bits=>{
    for(const [i,id] of C.lamps.entries())if((C.lights(w)^bits)&(1<<i)){
      await cast(id,bits&(1<<i)?on:'non ruf');
    }
  };
  await enter('lounge');
  for(let n=0;n<80&&w.step!=='xx';n++){
    const k=w.step,at=H.story.cur().at;
    if(at && at!==w.place){await enter(at);continue;}
    if(hook)await hook(k,ctx);
    if(w.step!==k)continue;
    switch(k){
      case 'w1':
        // 外が見えない魔法では進まない。
        await cast('frostpane','ak');assert.equal(w.step,k);
        await cast('frostpane',full?'non ak':'ig');break;
      case 'w3': await cast({name:'pupilA'},'ruf'); break;
      case 'w3b': await cast({owner:'pupilA'},'ruf'); break;
      case 'w3c':
        if(full){
          await cast(['ak'],'non ak');
          for(const e of C.clothes(w,'axel'))await cast(e.id,'vel',{name:'axel'});
          assert(C.clothes(w,'axel').every(e=>e.s.returned));
        }else await cast({owner:'lotta'},'ruf');
        await choose();break;
      case 'w4':
        if(full)await act('blanket','laundry');
        await cast({name:'pupilB'},'ruf');
        assert(w.step===k&&w.F('okeReply')&&!w.has('fin')&&!w.has('lotta'),'名ざしだけで 先へ進んだ');
        for(const id of full?['lotta','nils','fin']:['fin','lotta'])await act('signature',id);
        assert(w.step===k&&!w.F('nilsBlank'),'ふたりより先に ニルスの番に なった');
        assert.deepEqual(C.signers(w),['nils']);
        await act('signature','nils');
        assert(w.F('nilsBlank')&&!w.has('nils'),'ニルスが もう 書いている');
        assert.deepEqual(S.tags,full?['pupilB','lotta','fin']:['pupilB','fin','lotta']);break;
      case 'w5': await cast('lampRound','ig');break;
      case 'w5b': await cast('lampStar','ig');break;
      case 'w5c': await cast(['ig'],'non ig'); await cast('lampMoon','ig');break;
      case 'w5d': await signalAt(signal);await choose();assert.equal(S.f.signal,signal);break;
      case 'o1c':case 'j3b':case 'j5b':case 'y2':case 'x1b':await choose();break;
      case 'o2': await cast(['nil'],'non nil');break;
      case 'o2c':
        if(full)await choose();
        else await cast('lostsock','vel',{name:'pupilB'});
        break;
      case 'o3b': await cast(full?'vialsea':'vialbread','vel',{name:full?'fin':'pupilB'});break;
      case 'm1':
        assert(H.knows('mira')&&S.sight.mira.length===3);
        if(C.pale(w))await copy('readLamp','pale2');
        assert(w.F('pale2')&&w.step==='m1');
        if(full)await cast('star1','lumi');else await copy('readLamp','star1');
        await cast('featherPen','mira','star2','ruf');
        await choose();break;
      case 'q1':
        if(full){
          await cast('bell1','vel','bell2');await cast('bell3','vel','bell4');
        }else for(let i=1;i<=4;i++)await cast('bell'+i,i%2?'non ak':'ak');
        break;
      case 'q2':
        if(full)await cast(['non','ig'],'lumi');
        else await copy('everflame',{sel:['non','ig']});
        break;
      case 'q4': await cast('oldmirror','non mira');break;
      case 'j2':
        if(full){
          await cast('roadSnow','ig');await cast('arrowFar','lumi');
          assert(w.F('passed2')&&!w.F('passed1'));
          await cast('arrowNear','lumi');
        }else{
          await copy('handLamp','arrowNear');await copy('handLamp','arrowFar');
          assert(w.F('passed1')&&w.F('blocked')&&!w.F('passed2'));
          await cast('arrowFar','ruf');
        }
        break;
      case 'j3': await cast('giftStar','ruf');break;
      case 'j4': await cast(full?'nils':['ami','nil'],'non nil');break;
      case 'j5': await cast(['nil'],'non nil');break;
      case 'j6b': await cast({name:'nils'},'mira','greatmirror','name');break;
      case 'j7': await signalAt(signal);break;
      case 'x1':assert.equal(C.lights(w),signal);await choose();break;
      case 'x2': await cast({name:'pupilB'},'ami');break;
      default: assert.fail('未検査の進行 '+k);
    }
    assert.notEqual(w.step,k,'進行しない '+k);
  }
  assert.equal(w.step,'xx');
  for(const p of C.parts()){
    assert(w.F('in_'+p.id),'通らなかった進行 '+p.id);
    if(p.id!=='xx')assert(w.F('ok_'+p.id),'完了印がない '+p.id);
  }
  assert.deepEqual(ctx.fights,C.parts().filter(q=>q.fight).map(q=>q.fight));
  assert(w.F('cleared')&&w.F('answered')&&w.F('white_pupilB')&&!w.has('pupilB')&&w.F('village_lit'));
  assert.deepEqual(S.words,origin.words.concat('mira'));
  assert.equal(JSON.stringify(origin),before,'秋の原本が変わった');
  return ctx;
}
module.exports={walk,fullWords};
if(require.main===module)(async()=>{
  for(const full of [false,true]){
    const q=await walk({full,lose:full?['snowball']:[]});
    if(full)assert(q.w.F('l_snowball'));
    if(process.argv.includes('-v'))console.log(q.trace.join(' → '),q.log.join('\n'));
    console.log(full?'十五語':'十語',C.parts().length+'段、必須'+q.fights.length+'戦の進行、章末まで確認（戦闘結果を指定）');
  }
})().catch(e=>{console.error(e);process.exitCode=1;});
