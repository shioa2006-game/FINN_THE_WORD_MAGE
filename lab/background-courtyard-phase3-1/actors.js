/* 中庭の独立舞台。持ち物や視線は動作室、素材の形と接地は環境室を参照する。
   状態はこのページの履歴だけから復元。時刻を飛ばしても詠唱結果を重複適用しない。 */
window.Crew = ((H, A, R, M) => {
  'use strict';
  const P = H.pen, L = H.laws, { sin, cos, PI, min, max, pow } = Math;
  const { clamp, smooth, wave } = Uniform;
  const spells = { ruf:'ルフ', land:'ノン・ルフ', gran:'グラン', sil:'シル', ig:'イグ', ak:'アク', cold:'ノン・イグ', lumi:'ルミ' };
  const actions = { idle:'待機', talk:'会話', walk:'歩行', wow:'驚き', joy:'喜び', chant:'詠唱', cast:'発射', float:'浮遊', land:'着地', relay:'動作の接続' };
  const tok = k => ({ w: k==='land' ? 'ruf' : k==='cold' ? 'ig' : k, neg:k==='land'||k==='cold' });
  const palette = { ruf:'#5ff8ea', ig:'#ff8b38', gran:'#c680ff', sil:'#97e85b', ak:'#67cbff', land:'#dca7fc', cold:'#8be9ff', lumi:'#ffdb5d' };
  const members = ['fin','lotta','nils','hegel','brun','axel','morten','pupilA','pupilB'];
  const trio = members.slice(0,3);
  const layout = {
    // 三人の目線を揃えつつ、右手に実験の場所を空ける。
    3: [[497,645],[324,615],[662,611]],
    6: [[454,645],[294,615],[607,611],[1236,563],[1086,542],[934,561]],
    9: [[436,645],[284,620],[583,610],[1322,581],[1036,580],[895,621],[1177,593],[1468,617],[699,580]]
  };
  const isPerson = id => members.includes(id);
  const atTime = s => s.mode==='H' && Array.isArray(s.fx?.history) ? s.fx.history : [];
  const HIT = 2.1, RELEASE = 1.635;
  const valid = event => Number.isFinite(event?.at) && event.at>=0 &&
    Object.hasOwn(spells,event.spell) && Array.isArray(event.ids);

  function cast(s) {
    const all = locations(s);
    const ids = [...new Set(s.selected)].filter(id => all.some(o=>o.id===id));
    const history = atTime(s).filter(a=>valid(a)&&a.at<=s.t);
    if (!ids.length || !Object.hasOwn(spells,s.spell) || s.t-history.at(-1)?.at < 2.6) return false;
    s.fx = { history:[...history,{at:s.t, ids, spell:s.spell}] };
    return true;
  }
  function reset(s) { s.fx = {history:[]}; }
  function locations(s) {
    const count = layout[s.count] ? s.count : 3, crowd = count>3, load = s.layout==='load';
    const a = [], put = (id,x,y,k=1,seed=1) => a.push({id,x,y,k,seed});
    if (s.objects) {
      put('tree',load ? 323 : 53,load ? 636 : 545,load ? .96 : .93,15);
      put('lion',load ? 135 : 157,577,.97);
      put('bush',crowd ? 188 : 1340,crowd ? 632 : 559,1,3);
      put('flowerbed',1530,577,.89);
      put('crate',1529,645);
      if (!crowd || s.mode==='F' || s.mode==='G') put('fountain',1025,564,.89);
      else put('fountain',62,612,.58);
      put('stone',crowd ? 1331 : 1151,647);
      put('rock',crowd ? 1408 : 1228,630);
      put('puddle',crowd ? 1032 : 970,638);
      put('trunk',crowd ? 778 : 803,634);
      if (load) put('log',crowd ? 576 : 1400,656,.98,5);
    }
    if (s.people) layout[count].forEach(([x,y],i)=>put(members[i],x,y));
    return a;
  }

  // 木は本編の大木と同じ固定・草木の法則。姿と寸法は広葉樹のもの。
  function entry(it) {
    const {id,x,y} = it, person=isPerson(id);
    const def = id==='tree' ? H.thing('bigtree',id,x,y,{name:'広葉樹',w:270,h:312}) :
      H.thing(id,id,x,y,id==='lion'?{tags:'tera som'}:{});
    const e = L.make(def,id);
    if (id==='flowerbed') e.s.wet=1;
    return {...it, person, e, name:e.name, age:Infinity, oldUp:0, oldMag:1};
  }
  function restore(s) {
    const list = locations(s).map(entry);
    const byId = new Map(list.map(it=>[it.id,it]));
    let spell=null;
    for (const event of atTime(s)) {
      if (!valid(event) || s.t<event.at) continue;
      // 5.1−3 のような小数誤差で、着弾フレームだけが一コマ遅れないようにする。
      const age=Math.round((s.t-event.at)*1e6)/1e6;
      const ids=[...new Set(event.ids)].filter(id=>byId.has(id)), token=tok(event.spell);
      spell = {ids, age, at:event.at, token, key:event.spell, lines:[]};
      if (age<HIT) continue;
      for (const id of ids) {
        const it=byId.get(id), e=it.e;
        it.oldUp=e.s.up; it.oldMag=pow(1.46,e.size-e.size0);
        it.ev=L.apply(e,token); it.age=age-HIT;
        spell.lines.push(L.text(it.ev,e,token));
      }
    }
    for (const it of list) {
      const { id,e,age } = it, d=Folio.data[id];
      it.mag=pow(1.46,e.size-e.size0);
      const size=H.lerp(it.oldMag,it.mag,smooth(age/.46));
      it.k*=size;
      it.h=(d ? 183*s.size/100*d.scale : e.d.h)*it.k;
      it.w=d ? it.h*d.width/1000 : e.d.w*it.k;
      it.up=H.lerp(it.oldUp,e.s.up,smooth(age/.75));
      it.lift=(it.up>1 ? 1+(it.up-1)*.63 : it.up)*(it.person?it.h*.29:78)*(1+.052*sin(s.t*2+it.x));
      if (id==='bush' && it.ev==='bloom' && age<1.1) it.grow=age/1.1;
    }
    return {list:list.sort((a,b)=>a.y-b.y),spell};
  }

  function options(it) {
    const r=A.resolve(it.id,it.e.s);
    return {state:r.state,up:r.up,role:it.id==='tree'?'scenery':'target',mag:it.mag,lod:2,
      haze:it.id==='tree'?'#87978a':undefined, grow:it.grow};
  }
  // 表示の倍率で作る絵を列挙。3.0-Cの上限管理に任せ、処理中の花だけ毎回描く。
  async function prepare(s,q=1) {
    const start=performance.now();
    R.keep.enter('court');
    const wanted=new Map();
    const moments=[s.t];
    for(const event of atTime(s)) if (valid(event)&&event.at+HIT+1.1>s.t) moments.push(event.at+HIT+1.1);
    for(const t of moments) for (const it of restore({...s,t}).list) {
      if (!A.kinds[it.id] || ((s.mode==='F'||s.mode==='G')&&!['tree','bush'].includes(it.id))) continue;
      const opts=options(it);
      if (opts.grow<1) opts.grow=1;
      wanted.set(R.spec(it.id,it.seed,opts),{kind:it.id,seed:it.seed,o:opts,real:q*it.k});
    }
    const batch=[...wanted.values()].map(what=>()=>R.warm(what));
    const scan=performance.now()-start;
    const result=await R.slices(batch,8);
    return {scan,make:result.wall};
  }

  function shadow(c,x,y,r,lift) {
    const a=1-.7*clamp(lift/190);
    c.save(); c.translate(x,y+1); c.scale(1,.157);
    c.globalAlpha*=a;
    const d=r*(.78+.22*a);
    P.e(c,0,0,d,d,P.rg(c,0,0,0,d,'#331d37ae','#44233974','#6b3f4700'));
    c.restore();
  }
  function ring(c,x,y,r,t) {
    P.at(c,x,y,[1,.24],0,()=>{
      P.e(c,0,0,r,r,'#ffdc682b','#845029',7);
      P.e(c,0,0,r,r,null,'#fff391',4);
      c.setLineDash([r*.44,r*.19]); c.rotate(t*.5);
      P.e(c,0,0,r+8,r+8,null,'#fffdd1',3);
    });
  }
  function marker(c,it,t) {
    const {x,y,h,lift}=it, top=max(32,y-lift-h-30+4*sin(t*4));
    P.at(c,x,top,1,0,()=>{
      P.p(c,'M-16 -5L0 11 16 -5 0 21Z','#ffca50','#57304b',2.6);
      P.star(c,0,-3,13,'#482744'); P.star(c,0,-3,9,'#fff8bb');
    });
  }

  // 3.0-B の素材が担当する表現を除いた残りだけ、共通の重ね描きに回す。
  function surface(c,it,t,rest) {
    const {e,w,h,id}=it, st=rest||e.s;
    const tree=id==='tree';
    if (st.wet||st.ice||st.up||st.light) H.magic.surface(c,{s:st,d:e.d,kind:id},w,h,t);
    if (st.fire) {
      const n=tree?7:it.person?2:w>130?3:1;
      for(let i=0;i<n;i++){
        const x=w*((i+.5)/n-.5)*.8,y=-h*(tree?.52+.18*sin(i*2.5):it.person?.22:.35);
        if(e.d.water){
          const k=(t*.9+i*.31)%1;
          P.e(c,x,y-h*k*.44,9+k*8,14+k*10,P.a('#ffffff',.7*(1-k)));
        } else H.beastArt.flame(c,x,y,(tree?1.58:1)*(1+.2*(st.fire-1)),t+i);
      }
    }
    if (st.flower && !st.burnt) {
      if (it.person) return;
      for (let i=0;i<6;i++) {
        const r=smooth((it.age-.04*i)/.24);
        if (r>0) P.flowers(c,-w*.34,w*.34,-h*.86,-h*.48,['#ffd3ea','#fffadb','#fffffa'],i+14,3,(tree?8:5)*r);
      }
    }
    if(st.vine) {
      P.at(c,0,0,[w/105,h/100],0,()=>{
        P.p(c,'M-40 1C-57-41 11-27 14-71 Q21-93 46-81',null,'#418243',3);
        P.p(c,'M-34-21Q-42-44-48-27Q-45-21-34-21M9-54Q26-60 31-48Q16-40 9-54','#98d859','#3e7440',1.6);
      });
    }
  }
  function object(c,it,t) {
    const {id,e,x,y,k,lift}=it;
    c.save(); c.translate(x,y-lift);
    if (e.s.light || e.s.fire) P.glow(c,0,-it.h*.44,it.w*.9+42,e.s.fire?'#ff8530':'#fff4ad',.5);
    c.save(); c.scale(k,k);
    if (A.kinds[id]) A.paint(c,id,it.seed,options(it));
    else if (id==='lion') Atlas.draw(c,id,0,0,109,{state:e.s.sleep?'base':'awake'});
    else H.propArt[id](c,{t,s:e.s,d:e.d,seed:it.seed,size:e.size});
    c.restore();
    surface(c,it,t,A.kinds[id]?A.resolve(id,e.s).rest:e.s);
    c.restore();
  }

  // 一連の動作には、場面全体の時計と本人の動きの時計を別々に渡す。
  // 歩行の終わりは両足接地、待機への復帰は道具の振り戻しを待つ。
  function action(s,it,spell) {
    const {id}=it, idx=members.indexOf(id), t=s.t;
    let a=s.action||'idle', u=t%6;
    const opts={clock:t,level:2,lod:2,face:id==='fin'?1:0,
      look:(id==='lotta'?1:-1)*(.36+.21*sin(t*.89+idx))};
    if (s.mode==='H') {
      a='idle';
      if (id==='fin' && spell && spell.age<3) {
        a='cast'; u=spell.age*2; opts.directed=true;
        u=min(6,u+.8*smooth((u-3.27)/1.93));
      } else if (it.up>0 || (it.oldUp>0 && it.age<1.45)) {
        a=it.oldUp>it.e.s.up?'land':'float';
        u=a==='land'?min(6,it.age*3.68):min(3,it.age*2.6+1.2);
      } else if (it.age<1.1 && ['scorch','burn','sprout','wet','flowerhead'].includes(it.ev)) {
        a='wow'; u=it.age*6/1.1;
      }
      // 接地影・上昇量は同じ値を共有する。演技量と持ち上げる距離を別に指定。
      opts.float=clamp(it.up);
      opts.altitude=opts.float ? it.lift/(it.h*opts.float*(1+.043*sin(t*PI+M.ids.indexOf(id)*1.71))) : 0;
      if (it.e.s.flower) {opts.state='flower';opts.amount=1;}
    } else if (a==='relay') {
      if (t<3) { a='walk';u=2*t; }
      else if (t<6) {
        a='talk'; u=2*(t-3);
        const k=wave(t,4.56,4.95,5.52,5.94);
        opts.expression={from:'normal',to:['brave','laugh','smile'][idx]||'smile',weight:k};
        opts.talk=M.speak('今度は、どこまで、浮くかな？',(t-3)/2.65).talk;
      } else if (t<12) {
        a='cast'; u=t-6; opts.directed=true;
        // 浮き始める前に槌の振り戻しまで終える。発射時刻と杖先は維持。
        if (id==='lotta') u+=smooth((u-3.27)/1.73);
      } else {
        a='idle';u=t-12;
      }
      if(id==='lotta' && t>=11) {
        a=t<14.3?'float':'land';
        // 前腕の振り子が中央を通る位相で着地動作に渡す。
        u=t<14.3 ? min(PI*1.25,1.3*(t-11)) : min(6,(t-14.3)*2.3);
        opts.float=wave(t,11,12.3,14.3,15.5);
        opts.expression={from:'normal',to:'happy',weight:wave(t,11.7,12.4,16,17.3)};
      }
    }
    if (a==='joy' && id==='nils') a='smile';
    if (a==='chant' && id!=='fin') {
      a='cast'; u=min(2.8,u,6-u); opts.directed=true;
    }
    if (a==='land' && id!=='lotta') {opts.float=1-smooth(u/2.76);a='float';}
    if (!M.actions[id].includes(a)) a='idle';
    return {...opts,action:a,t:u};
  }

  function person(c,it,s,spell,out) {
    const {id,x,y,h}=it,t=s.t;
    let model;
    if (M.actions[id]) {
      const o=action(s,it,spell);
      model=M.draw(c,id,x,y,h,{...o,shadow:false});
      out.models.push(model); out.moving++;
      it.lift=y-model.pts.foot.y;
    } else {
      Folio.actor(c,id,x,y-it.lift,h);
    }
    if (s.mode==='H') {
      P.at(c,x,y-it.lift,1,0,()=>surface(c,it,t));
      if(it.e.s.flower&&!model) P.flowers(c,x-14,x+14,y-it.lift-h,y-it.lift-h+8,['#ff8ec0','#fff1a0'],8,3,7);
      if(it.e.s.light) P.glow(c,x,y-it.lift-h*.5,h*.54,'#fff6ab',.23);
    }
    return model;
  }

  const lines=[
    [0,'fin','……ここが、ハルヴェルン魔法学院。'],
    [3,'lotta','ほら、あの窓！　開いた本のかたちだよ！'],
    [6,'nils','……ほんとだ。文字まで、見える？'],
    [9,'fin','うん。もう少し、近くに行ってみよう。']
  ];
  function phrase(script,t,end) {
    const i=max(0,script.findLastIndex(row=>row[0]<=t)), [start,speaker,text]=script[i];
    const age=t-start, total=(script[i+1]?.[0]??end)-start;
    return {...M.speak(text,age/min(text.length*.097,total*.77)),speaker,age};
  }
  function dialogue(c,s,out) {
    const t=s.t, speech=phrase(lines,t,12);
    Object.assign(out,{speaker:speech.speaker,line:speech.line});
    if (!s.people) return;
    c.save();
    c.fillStyle='#18284452'; c.fillRect(0,0,1600,900);
    for (const [i,id] of ['lotta','fin','nils'].entries()) {
      const speaker=id===speech.speaker;
      const h=[1057,1121,1130][i], x=[288,796,1312][i], y=[1240,1208,1249][i];
      const smile=({fin:t>=9?'happy':'wow',lotta:'happy',nils:'think'})[id];
      const model=M.draw(c,id,x,y,h,{
        t:t%6,clock:t,action:speaker?'talk':'idle',shadow:false,
        face:id==='fin'?1:0,look:id==='lotta'?.86:id==='nils'?-.87:.8-1.63*smooth((t-5.55)/.54),
        expression:{from:id==='lotta'?'smile':'normal',to:smile,weight:speaker?wave(speech.age,0,.38,2.4,3):0},
        talk:speaker?speech.talk:0,listen:speaker?0:.65*wave(speech.age,.18,.34,.48,.88)
      });
      out.models.push(model); out.moving++;
    }
    c.restore();
  }

  // A の描画・ひも・手・接近歩は動作室を直接呼ぶ。字幕は外の画面へ渡す。
  const dummy=P.canvas(1,1).getContext('2d');
  function luggage(c,s,out) {
    const t=s.t, speech=phrase(Plays.scripts.A.lines,t,22);
    Object.assign(out,{speaker:speech.speaker,line:speech.line});
    if(s.objects){
      const move=(a,b)=>smooth((t-a)/(b-a));
      shadow(c,969,702,134,153*(move(3.85,5)-.49*move(12.7,13.65)-.51*move(19.56,20.65)));
    }
    const acting=s.people && s.objects;
    const plate=s.objects?c:dummy;
    // 人物を外した比較ではトランクと接地影だけ残し、空の手につながる紐を消す。
    if (!s.people) {
      if (s.objects) {
        const up=smooth((t-3.85)/1.15)-.49*smooth((t-12.7)/.95)-.51*smooth((t-19.56)/1.09);
        P.at(c,969,699-153*up,1.82,.044*up*sin(t*3),()=>H.propArt.trunk(c,{}));
      }
      return;
    }
    Plays.scene(plate,{mode:'A',t,level:2,power:1,gear:acting},(id,x,y,h,o)=>{
      shadow(c,x,y,h*.295,h*(o.float||0)*(o.altitude??.235));
      const model=M.draw(c,id,x,y,h,{level:2,power:1,lod:2,gear:true,shadow:false,...o});
      out.models.push(model);out.moving++;
      return model;
    });
  }

  // 発射の瞬間の杖先を保存し、以後は独立した軌道にする。逆送りでも位置を再現。
  const tipCache=new Map();
  function releaseTip(s,model,time) {
    const key=[s.mode,time,model.x,model.y,model.h,model.o.float,model.o.state].join('/');
    if (!tipCache.has(key)) {
      const at={...s,t:time}, {list,spell}=restore(at);
      const actor=list.find(it=>it.id==='fin');
      const o={...action(at,actor,spell),raw:true,shadow:false};
      if (tipCache.size>=8) tipCache.delete(tipCache.keys().next().value);
      tipCache.set(key,M.draw(dummy,'fin',actor.x,actor.y,actor.h,o).pts.tip);
    }
    return tipCache.get(key);
  }
  function ribbon(c,from,to,u,color,j) {
    const distance=Math.abs(to.x-from.x);
    const height=min(175,30+distance*.245+(j%3)*8);
    const point=b=>[H.lerp(from.x,to.x,b),H.lerp(from.y,to.y,b)-height*sin(b*PI)];
    const tail=Array.from({length:13},(_,i)=>point(max(0,u-(12-i)*.069)));
    c.save();
    c.lineCap='round';
    P.line(c,tail,'#2b205763',12);
    P.line(c,tail,color,8); P.line(c,tail,'#fffceb',3);
    const [x,y]=tail[12];
    P.glow(c,x,y,48,color,.85);
    P.star(c,x,y,19,'#fffdf3',u*4);
    for(let i=2;i<12;i+=2) P.star(c,tail[i][0],tail[i][1]+sin(u*7+i)*14,i*.72,'#fffef1');
    c.restore();
  }
  function magic(c,s,spell,out) {
    if (!spell) return;
    const {ids,key,age,token,lines}=spell, color=palette[key];
    out.results=lines;
    out.message=age<HIT ? spells[key]+'！' : lines.length>1 ? lines.length+'つの対象に'+spells[key]+'！' : lines[0]||'';
    if (age>HIT+1.03) return;
    const model=out.models.find(m=>m.o.id==='fin');
    const from=model && (age<RELEASE?model.pts.tip:age<HIT?releaseTip(s,model,spell.at+RELEASE):null);
    if (from && age>.68) {
      const u=wave(age,.68,1.31,RELEASE,1.94);
      if (u>0) {
        const letter={x:from.x,y:from.y,w:token.w,neg:token.neg,col:color,r:46};
        H.magic.seal(c,letter,1-u);
        if(token.neg) P.glyph(c,'non',from.x-48,from.y-29,35,'#f4daff',3,u);
      }
    }
    for (const [j,id] of ids.entries()) {
      const item=out.targets.find(a=>a.id===id);
      if (!item) continue;
      const {x,y,w,h,ev}=item, cy=y-h*.51;
      if(from && age>=RELEASE && age<HIT) ribbon(c,from,{x,y:cy},(age-RELEASE)/(HIT-RELEASE),color,j);
      if(age>=HIT){
        const u=age-HIT, bad=L.EV[ev]?.bad;
        if(u<.61) H.magic.seal(c,{x,y:cy,w:token.w,neg:token.neg,col:color,r:H.clamp(w*.6,38,79)},u/.61);
        const kind=bad?'fail':({freeze:'frost',melt:'surf',crack:'strike',wet:'surf',sprout:'surf',chill:'frost',slam:'strike',vines:'seed',bloom:'seed',flowerhead:'seed',float:'gust',higher:'gust',grow:'gust'})[ev]||'dust';
        H.magic.accentPaint(c,{kind,x,y,r:H.clamp(w*.6,31,120),h:H.clamp(h,52,230)},clamp(u/1.03));
      }
    }
  }

  // 人物は顔・肩・靴の多角形、旧小物は立面。自然物は3.0-Cの不透明輪郭。
  let targets=[];
  function outline(it) {
    const {id,x,y,w,h,k,seed}=it;
    if (A.kinds[id]) {
      const q=R.hit.outline(id,seed,it.options);
      return q.map((v,i)=>v*k+(i%2?y:x));
    }
    let path;
    if(isPerson(id)) path=[-.17,-1,.17,-1,.33,-.86,.24,-.71,.4,-.61,.43,-.35,.27,-.23,.27,0,-.27,0,-.27,-.23,-.43,-.35,-.4,-.61,-.24,-.71,-.33,-.86];
    else if(id==='fountain') path=[-.5,0,.5,0,.5,-.21,.2,-.55,.06,-.85,0,-.9,-.06,-.85,-.2,-.55,-.5,-.21];
    else if(id==='puddle') path=[-.5,-.1,-.35,-.45,0,-.57,.35,-.45,.5,-.1,.35,.25,0,.35,-.35,.25];
    else if(id==='lion') path=[-.51,0,-.51,-.55,-.34,-.87,.04,-.83,.16,-.56,.4,-.44,.53,-.16,.48,0];
    else path=[-.47,0,.47,0,.47,-.78,.12,-.8,.1,-1,-.1,-1,-.12,-.8,-.47,-.78];
    return path.map((v,i)=>i%2 ? y+v*h : x+v*w);
  }
  function pick(x,y,scale=1) {
    let near=14/max(.001,scale), result=null;
    for (let i=targets.length-1;i>=0;i--) {
      const item=targets[i], pad=item.id==='tree'?210:32;
      if (Math.abs(x-item.x)>item.w*.6+pad+near || y>item.y+pad+near || y<item.y-item.h-pad-near) continue;
      const q=item.contour ||= outline(item);
      if(R.hit.within(q,x,y)) return item.id;
      const d=R.hit.away(q,x,y);
      if(d<near){near=d;result=item.id;}
    }
    return result;
  }
  function draw(c,s) {
    const result={models:[],moving:0,speaker:'',line:'',message:'',results:[],targets:[]};
    targets=result.targets;
    const {list,spell}=restore(s), t=s.t;
    const close=s.mode==='F'||s.mode==='G';
    const active=list.filter(it=>!close||(!it.person && ['tree','lion','flowerbed','bush'].includes(it.id)));
    c.save();
    c.lineCap=c.lineJoin='round';
    R.keep.frame++;
    Object.assign(R.route,{mode:'keep',tree:null});
    const tagged=it=>s.ui && (s.mode==='H'||s.mode==='E') && s.selected?.includes(it.id);
    for (const it of active) {
      if (M.actions[it.id] && !spell) {
        const o=action(s,it,spell);
        it.lift=M.sample(it.id,o).float*it.h*.235;
      }
      if(it.id!=='tree' && it.id!=='puddle') shadow(c,it.x,it.y,it.person?it.h*.31:it.w*.71,it.lift);
      if(tagged(it)) ring(c,it.x,it.y,max(33,it.w*.62),t);
    }
    for (const it of active) {
      if(it.person) person(c,it,s,spell,result);
      else object(c,it,t);
      const {id,x,y,w,h,lift,e,k,seed,name,ev}=it;
      targets.push({id,name,x,y:y-lift,w,h,ground:y,k,seed,e,ev,options:A.kinds[id]?options(it):null});
    }
    active.filter(tagged).forEach(it=>marker(c,it,t));
    if(s.mode==='F') dialogue(c,s,result);
    if(s.mode==='G') luggage(c,s,result);
    if(s.mode==='H') magic(c,s,spell,result);
    if(!close && s.mode!=='H' && s.action==='relay' && t>=9.27 && t<11){
      const fin=result.models.find(m=>m.o.id==='fin'),lotta=result.models.find(m=>m.o.id==='lotta');
      if(fin&&lotta) M.projectile(c,releaseTip(s,fin,9.27),{x:lotta.x,y:lotta.y-lotta.h*.47},(t-9.27)/1.73,'wind',lotta.h);
    }
    c.restore();
    return result;
  }
  return {prepare,draw,pick,cast,reset,spells,actions};
})(HV,ObjectArt,RenderBench,Motion);
