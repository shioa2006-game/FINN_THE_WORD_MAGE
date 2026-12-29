"""v0.2.0 と統合後の描画を同じ Edge で測る。実時間での場面転換、選択、飛行、状態の往復。"""
import argparse
import json
from playwright.sync_api import sync_playwright
from compare41 import open_game, PREP

MEASURE = """async () => {
  const H=HV,G=H.stage,W=H.world,O=H.objects,A=ObjectArt,B=A.bank;
  // タイトルの初期化が初回移動の見積もりに入らないよう、描画後のフレームを待つ。
  const titleAt=performance.now();
  for(let i=0;i<3;i++)await new Promise(requestAnimationFrame);
  const titleMs=performance.now()-titleAt;
  const boot=[titleAt,performance.getEntriesByType('navigation')[0].loadEventEnd,performance.now()];
  // 起動直後の扉絵と、すでに遊んでいる最中の移動を分ける。
  await new Promise(resolve=>setTimeout(resolve,1600));
  H.noSave=true;H.lock=0;H.S=H.newState();H.speed=1;
  Object.assign(H.S,{step:'zz',phase:'free',words:H.WORD_ORDER.slice(),exp:520});
  document.querySelector('.ttl').remove();
  H.$('#panel').hidden=H.$('#hud').hidden=false;
  G.resize();G.stop=false;
  const now=()=>performance.now(),raf=()=>new Promise(requestAnimationFrame),r=v=>+v.toFixed(2);
  const records=[],times=[],loads=[],pauses=[],last=G.draw;
  const mem=()=>[r(B.bytes/1048576),r(O.bytes()/1048576),r(H.plates.stats().used/1048576),
    B.meter.misses,B.meter.hits,B.meter.evicted,B.meter.direct];
  G.draw=dt=>{const a=now();last(dt);const d=now()-a;if(d>33.4)pauses.push([W.place,r(d)])};
  for (const room of ['greenhouse','forest','ruin1','forest','greenhouse','town','hall','forest']){
    const t=now(),miss=B.meter.misses;
    await H.play.enter(room,{noStory:true,noTitle:true});
    await raf();
    if(H.busy()||W.place!==room)throw Error(room);
    const ms=r(now()-t),a=now();
    const e=W.get(({greenhouse:'can',forest:'hedge',ruin1:'tor2',town:'roofkite',hall:'roast'})[room]);
    const {cx,cy}=G.body(e);
    G.hitList(cx,cy,6);
    const cost=r(now()-a),b=now();
    for(let j=0;j<35;j++)G.hitList(cx,cy,6);
    loads.push([room,ms,B.meter.misses-miss,cost,r((now()-b)/35),...mem()]);
  }
  const target=W.get('hedge'),fin=W.get('fin');
  const before=mem(),state=()=>JSON.stringify([target.s,target.lost,target.size]);
  const warm=A.warm;
  let warming=0;
  if(warm)A.warm=(list,k)=>{
    const was=state(),t=now(),result=warm(list,k);
    warming+=now()-t;
    if(state()!==was)throw Error('先読みが状態を変えた');
    return result;
  };
  let prev=await raf(),running=true;
  const observe=async()=>{while(running){const t=await raf();times.push(t-prev);prev=t}};
  const pending=observe();
  for(let i=0;i<3;i++){
    for(const word of ['ak','-ig','ig','ig','-sana','sana','-ak','sil']){
      const w=word.replace('-',''),neg=word[0]==='-',n=B.meter.misses,m=times.length,was=state();
      warming=0;fin.cast=1;
      await H.play.fly(w,[target],neg);
      if(state()!==was)throw Error('飛行中の状態が変わった');
      const landed=B.meter.misses,t=now();
      fin.cast=0;
      const events=await H.play.applyWord([target],{w,neg});
      await raf();await raf();
      records.push([word,events[0].ev,r(warming),landed-n,B.meter.misses-landed,r(now()-t),r(Math.max(...times.slice(m)))]);
      await new Promise(resolve=>setTimeout(resolve,120));
    }
  }
  running=false;await pending;G.draw=last;
  const fps=r(times.length*1000/times.reduce((x,y)=>x+y,0));
  times.sort((x,y)=>x-y);
  const intervals=[.5,.95,.99,1].map(n=>r(times[Math.ceil(times.length*n)-1]));
  const end=mem();
  if(B.bytes>B.limit.pixels*4||O.bytes()>6*1048576)throw Error('保持上限');
  B.clear();A.reach.clear();A.studio.clear();
  if(B.bytes||B.size)throw Error('場面の画像が残った');
  return {boot,titleMs,loads,before,records,fps,intervals,over:times.filter(n=>n>33.4).length,pauses,end};
}"""

# 新旧それぞれでブラウザーを起動し直し、初回の水・火とその反復を比較する。
COLD = """async ()=>{
  const H=HV,G=H.stage,F=H.world.get('fin'),T=H.world.get('cstone'),now=()=>performance.now();
  const raf=()=>new Promise(requestAnimationFrame),stats=[],long=[],timeline=[],wrap=(o,k)=>{
    const fn=o[k];
    o[k]=function(...args){
      const t=now(),ret=fn.apply(this,args),cost=now()-t;
      if(cost>25)long.push([k,Math.round(t),Math.round(cost)]);
      return ret;
    };
  };
  for(const [o,k] of [[H.objects,'draw'],[ObjectArt,'body'],[H.magic,'trail'],[H.fx,'ev'],[G,'draw']])wrap(o,k);
  G.stop=false;
  for(let i=0;i<158;i++)await raf();
  let prev=await raf();
  for(let i=0;i<205;i++){
    if(i%57===0){
      const w=i%114?'ig':'ak';
      F.cast=1;H.play.fly(w,[T],false).then(()=>{F.cast=0;H.play.applyWord([T],{w,neg:false})});
    }
    const t=await raf();
    if(t-prev>33.4)timeline.push([i,Math.round(t),Math.round(t-prev)]);
    stats.push(t-prev);prev=t;
  }
  stats.sort((a,b)=>a-b);
  return {fps:1000*stats.length/stats.reduce((s,t)=>s+t,0),max:stats.at(-1),p95:stats[194],timeline,long:long.slice(0,12)};
}"""

if __name__ == '__main__':
    args = argparse.ArgumentParser()
    args.add_argument('--cold',action='store_true')
    cold = args.parse_args().cold
    with sync_playwright() as pw:
        for old in [True, False]:
            browser = pw.chromium.launch(channel='msedge', args=[
                '--use-angle=d3d11', '--enable-gpu', '--ignore-gpu-blocklist'])
            p = open_game(browser, old)
            if cold:
                p.evaluate(PREP, ['class','k1','class',{},False])
            result = p.evaluate(COLD if cold else MEASURE)
            assert not p.errors, p.errors
            print(json.dumps(result, ensure_ascii=False), flush=True)
            p.context.close()
            browser.close()
