/* 法則の評価は HV.laws に渡し、返答は js/react.js の先頭候補から固定して再生する。 */
window.Acting=((M,T)=>{
  'use strict';
  const {wave,smooth,clamp}=Uniform;
  const effects={none:'なし',float:'ルフ・浮遊',wet:'アク・水',fire:'イグ・火',sleep:'ソム・睡眠',light:'ルミ・発光',
    flower:'シル・草木',big:'グラン・拡大',small:'ノン・グラン・縮小'};
  const words={float:'ruf',wet:'ak',fire:'ig',sleep:'som',light:'lumi',flower:'sil',big:'gran',small:'gran'};
  const profiles={
    yorn:   ['smile','think','wow','idle','sky','lost','nod','think'],
    tilda:  ['laugh','wow','wow','idle','call','laugh','tiptoe','wow'],
    morten: ['worry','wow','admire','listen','explain','laugh','think','wow'],
    brun:   ['order','tired','assess','ready','serious','tired','ready','order'],
    odile:  ['count','recount','flame','tilt','survey','smile','speech','tilt'],
    axel:   ['panic','panic','comb','idle','smug','smug','cross','pout'],
    mogo:   ['worry','joy','hit','bend','wow','relief','guard','gaze'],
    cow:    ['float','look','hit','idle','moo','chew','pal','look'],
    mokujin:['sway','sway','hit','stop','bow','sway','windup','sway'],
    hokori: ['drift','shrink','hit','idle','look','roll','ram','shrink']
  };
  const results=new Map();
  function result(id,key){
    if(!words[key])return {key:'none',line:'',action:'idle'};
    const code=id+'-'+key;
    if(!results.has(code)){
      const e=HV.laws.make(HV.thing(id,id,0,0)),word={w:words[key],neg:key==='small'};
      const event=HV.laws.apply(e,word),table=HV.react.T[id],bad=!!HV.laws.EV[event]?.bad;
      const message=HV.laws.text(event,e,word);
      const line=bad?message:table?.[event]?.[0]||table?.['']?.[0]||message;
      const action=profiles[id]?.[Object.keys(words).indexOf(key)]||'idle';
      results.set(code,{event,key:bad?'none':key,message,line,bad,action:bad?'idle':action,vines:event==='vines'});
    }
    return results.get(code);
  }
  function reaction(id,key,t){
    const r=result(id,key),state=r.key,u=t/6;
    const talks=!!(HV.react.T[id]?.[r.event]||HV.react.T[id]?.['']);
    const a=wave(u,.04,.22,.72,.96);
    const mood=state==='sleep'?'sleepy':state==='fire'&&id==='cow'?'pain':state==='wet'&&id==='axel'?'worry':'auto';
    const opt={action:r.action,t,state,flame:state==='fire'&&id==='odile'&&a>.18,
      vines:r.vines,mood,talk:talks&&!r.bad&&t>1?M.speak(r.line,clamp((t-1)/3.4)).talk:0};
    return {opt,r};
  }
  // 中断した姿勢の時刻を保ったまま主動作を抜き、呼吸を続ける。復帰時に同じ姿勢から時計を再開。
  const hold=1.2;
  function local(t,at){
    if(at<0)return {t,clock:t,strength:1};
    const d=t-at;
    return {t:t-HV.clamp(d,0,hold),clock:t,strength:1-wave(d,0,.38,.82,hold)};
  }
  for(const id of T.ids){
    const rig=M.rigs[id];
    if(!rig)continue;
    M.rigs[id]=(c,o,pin)=>{
      if(o.mood==='sleepy')o.blink=Math.max(o.blink,.77);
      if(o.state==='sleep')o.blink=Math.max(o.blink,o.amount);
      if(o.strength<1)o.talk*=o.strength;
      rig(c,o,pin);
    };
  }
  return {effects,result,reaction,local,hold};
})(Motion,Troupe);
