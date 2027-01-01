/* 試写の舞台だけで使う、記録の隔離と手送りの時計。
 * 本編の演出は performance.now・setTimeout・requestAnimationFrame で進む。
 * 同じコードを止めたり一コマずつ送ったりできるよう、この窓の中の時計だけを差しかえる。 */
(() => {
  'use strict';
  // ---- 記録の隔離 ----
  // 本編と制作室は同じ配信元に置かれる。本物の localStorage には読み書きとも届かせない。
  function memory(){
    const map=new Map();
    return Object.freeze({
      getItem:k=>map.has(String(k))?map.get(String(k)):null,
      setItem:(k,v)=>{map.set(String(k),String(v));},
      removeItem:k=>{map.delete(String(k));},
      clear:()=>map.clear(), key:i=>[...map.keys()][i]??null,
      get length(){return map.size;}
    });
  }
  for(const key of ['localStorage','sessionStorage'])
    Object.defineProperty(window,key,{value:memory(),configurable:false});

  // ---- 時計 ----
  const nap=window.setTimeout.bind(window);
  const START=10000, FRAME=1000/60;
  const channel=new MessageChannel(), turns=[];
  channel.port1.onmessage=()=>turns.shift()?.();
  // 続きの Promise をすべて流してから次の予定へ進む。
  const settle=()=>new Promise(r=>{turns.push(r);channel.port2.postMessage(0);});
  let now=START,serial=0,timers=[],frames=[],due=START+FRAME,errors=[];
  const holding=new Set();
  const report=e=>{errors.push(e);console.error(e);};
  const call=(f,...a)=>{try{f(...a);}catch(e){report(e);}};

  performance.now=()=>now;
  const add=(fn,ms,args,every)=>{
    const wait=Math.max(every?1:0,+ms||0), id=++serial;
    timers.push({id,at:now+wait,fn:typeof fn==='function'?()=>fn(...args):()=>{},every:every?wait:0,home:Clock.booting});
    return id;
  };
  window.setTimeout=(fn,ms,...args)=>add(fn,ms,args,false);
  window.setInterval=(fn,ms,...args)=>add(fn,ms,args,true);
  window.clearTimeout=window.clearInterval=id=>{timers=timers.filter(t=>t.id!==id);};
  window.requestAnimationFrame=fn=>{const id=++serial;frames.push({id,fn,home:Clock.booting});return id;};
  window.cancelAnimationFrame=id=>{frames=frames.filter(f=>f.id!==id);};

  // 位置を戻しても同じ粒や揺れになるように、乱数の列も作品ごとに始めからそろえる。
  let seed=1;
  Math.random=()=>{
    seed=seed+0x6D2B79F5|0;
    let t=Math.imul(seed^seed>>>15,1|seed);
    t=t+Math.imul(t^t>>>7,61|t)^t;
    return ((t^t>>>14)>>>0)/4294967296;
  };

  const Clock=window.Clock={
    FRAME, booting:true, quiet:false,
    get now(){return now;}, get errors(){return errors;},
    settle,
    // 試写の時刻と関係のない、実時間の小休止。読み込みのやり直しに使う。
    nap:ms=>new Promise(r=>nap(r,ms)),
    // 背景画像の復号など、実時間でしか終わらない準備。終わるまで試写の時刻を進めない。
    hold(p){
      holding.add(p);
      const done=()=>holding.delete(p);
      p.then(done,done);
      return p;
    },
    async ready(){
      await settle();
      while(holding.size){await Promise.allSettled([...holding]);await settle();}
    },
    // 起動時に登録された時計の針（立ち絵の更新など）だけを残して、時刻を始めへ戻す。
    rewind(){
      timers=timers.filter(t=>t.home&&t.every);
      frames=frames.filter(f=>f.home||f.fn.home);
      now=START;due=START+FRAME;errors=[];seed=1;
      for(const t of timers)t.at=now+t.every;
    },
    // 一コマぶん、予定を時刻の順に進める。quiet の間、くりかえしの針は最後に一度だけ動かす。
    async frame(){
      for(;;){
        await Clock.ready();
        let next=null;
        for(const t of timers)if(t.at<=due&&!(t.every&&Clock.quiet)&&(!next||t.at<next.at||t.at===next.at&&t.id<next.id))next=t;
        if(!next)break;
        now=Math.max(now,next.at);
        if(next.every)next.at+=next.every;
        else timers=timers.filter(t=>t!==next);
        call(next.fn);
      }
      now=due;due+=FRAME;
      const list=frames;frames=[];
      for(const f of list){
        const before=frames.length;
        call(f.fn,now);
        // 舞台の描画ループは自分を登録しなおす。起動時からの持ち主を引き継ぐ。
        if(f.home)for(const g of frames.slice(before))if(g.fn===f.fn)g.home=true;
      }
      await Clock.ready();
    },
    hands(){
      for(const t of timers)if(t.every&&t.at<=now){call(t.fn);while(t.at<=now)t.at+=t.every;}
    },
    // 途中で止めた台本の片づけ。残った予定を待たずに流し、each が true を返したら終える。
    async drain(limit,each){
      for(let n=0;n<limit;n++){
        await Clock.ready();
        if(each())return true;
        const next=timers.filter(t=>!t.every).sort((a,b)=>a.at-b.at||a.id-b.id)[0];
        if(next){timers=timers.filter(t=>t!==next);now=Math.max(now,next.at);call(next.fn);continue;}
        const list=frames.filter(f=>!f.home);
        frames=frames.filter(f=>f.home);now+=FRAME;
        for(const f of list)call(f.fn,now);
      }
      return false;
    }
  };
})();
