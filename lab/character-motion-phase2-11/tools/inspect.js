/* 開発用。Playwright から対象を1体ずつ指定する。描画命令、支点の有限性、装備と接触を検査。 */
(id)=>{
  const M=Motion,T=Troupe,name=M.name(id),actions=M.actions[id],added=T.ids.includes(id);
  const cv=HV.pen.canvas(340,236),c=cv.getContext('2d',{willReadFrequently:true});
  const dist=(p,q)=>Math.hypot(p.x-q.x,p.y-q.y);
  const check=(a,k)=>{if(!a)throw Error([id,doing,k].join(' '));};
  let doing='',n=0,checks=0,maxCut=0,maxLoop=0,lock=0,scans=0,turn=0,talk=0;
  const ends=[],duplicates=[],colors=new Map();
  for(const method of ['arc','arcTo','ellipse','moveTo','lineTo','quadraticCurveTo','bezierCurveTo','rect','fillRect','translate','rotate','scale','transform','createLinearGradient','createRadialGradient']){
    const fn=c[method].bind(c);
    c[method]=(...v)=>{
      if(!v.every(x=>typeof x==='boolean'||Number.isFinite(x)))throw Error(id+' '+doing+' '+method+' '+v);
      return fn(...v);
    };
  }
  function pose(action,t,extra={}){
    doing=action+' '+t;
    c.clearRect(0,0,340,236);
    const m=M.draw(c,id,170,199,125,{t,action,...extra});
    for(const [k,p] of Object.entries(m.pts))check(Number.isFinite(p.x+p.y),k);
    check(c.getTransform().isIdentity,'行列の復帰');
    n++;
    return m;
  }
  const image=()=>c.getImageData(0,0,340,236).data;
  const visible=()=>{const a=image();let q=0;for(let i=3;i<a.length;i+=4)if(a[i]>96)q++;return q;};
  function diff(a,b){
    let d=0;
    for(const k of Object.keys(a))if(b[k])d=Math.max(d,dist(a[k],b[k]));
    return d;
  }
  for(const action of actions){
    let first,prev;
    for(let j=0;j<=30;j++){
      const {pts:p}=pose(action,j/5);
      check(p.head&&p.eyes,'顔');
      if(j===0)first=p;
      if(j===30){
        const delta=diff(first,p);
        maxLoop=Math.max(maxLoop,delta);
        if(delta>.02)ends.push([action,+delta.toFixed(2)]);
      }
      if(id==='brun'){
        check(Math.abs(dist(p.tip,p.grip)-.326*125)<.001,'剣長');checks++;
      }
      if(id==='cow'){
        for(let i=0;i<4;i++){
          const k='hoof'+i;
          if(p[k].planted&&prev?.[k].planted){lock=Math.max(lock,dist(p[k],prev[k]));checks++;}
        }
      }
      if(id==='mokujin'){
        check(Math.abs(p.base.y-199)<.001,'台座');checks++;
      }
      prev=p;scans++;
    }
    for(const face of [0,1])for(const gear of [false,true])for(const level of [0,1,2,3]){
      const {pts:p}=pose(action,3,{gear,face,level,lod:level%3});
      check(visible()>140,'不透明部');
      if(level&&id==='brun')check(p.patch.x>p.eyes.x,'眼帯');
    }
    if(added){
      const at=2.83;
      for(const t of [at,at+.19,at+.38,at+.6,at+.82,at+1,at+1.2,6+1.2]){
        const local=Acting.local(t,at);
        const {pts, o}=pose(action,local.t,local);
        if(t===at+.6)check(o.action==='idle','中断');
        if(t===at+1.2){
          check(o.action===action,'復帰');
          maxCut=Math.max(maxCut,diff(pts,pose(action,at,{clock:t}).pts));
        }
      }
    }
  }
  if(id==='cow')check(lock<.001,'蹄の滑り '+lock);
  if(id==='axel'||id==='morten'){
    const hair=id==='axel';
    for(const face of [0,1]){
      const {pts:p}=pose(hair?'comb':'eat',hair?2.62:1.7,{face});
      const d=hair?dist(p.finger,p.lock):dist(p.bite,p.mouth);
      check(d<1,'接点 '+d);checks++;
    }
  }
  check(maxCut<.001,'再開の不一致');
  if(added){
    for(const mood of T.faces(id)){
      const m=pose('idle',2.31,{mood,talk:0});
      check(m.o.mood===mood&&m.o.manual,mood);
      const pic=image();
      for(const [key,a] of colors)if(a.every((v,i)=>v===pic[i]))duplicates.push([key,mood]);
      colors.set(mood,pic);
      pose('idle',2.31,{mood,talk:.8});
      if(image().some((v,i)=>v!==pic[i]))talk++;
      const seed=m.o.seed;
      const b=pose('talk',(.91-seed*.67+18)%6,{mood,talk:.76});
      check(b.o.blink>.99,'瞬き');
    }
    for(const state of Object.keys(Acting.effects).slice(1)){
      const {r,opt}=Acting.reaction(id,state,2.66);
      check(r.line&&r.message&&r.event,'反応 '+state);
      for(const t of [0,1.2,2.66,4.55,6]){
        const v=Acting.reaction(id,state,t).opt;
        pose(v.action,t,v);
      }
      turn++;
    }
  }
  return {id,name,actions:actions.length,moods:colors.size,duplicates,talk,n,scans,turn,checks,ends,lock,maxLoop,maxCut};
}
