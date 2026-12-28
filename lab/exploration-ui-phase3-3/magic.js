/* 三つの表示で共有する、探索時の「どれを・どうする・どこへ」。
   文法と一語の効果は本編のまま。進行、保存、時計、描画には触らない。 */
((root) => {
  'use strict';
  const {laws:L,lang,WORDS,WORD_ORDER,gear,thing}=root.HV;
  const early=['ruf','ig','ak'];
  const harm=new Set(['ig','tor','som','vel','sana-','ig-']);
  const clamp=(x,lo,hi)=>Math.max(lo,Math.min(hi,x));
  const available=e=>e&&!e.gone&&!e.ghost&&!e.down&&!e.noPick;
  const title=e=>e.id==='rl1'?'左の読書ランプ':e.id==='rl2'?'右の読書ランプ':e.name;
  const label=e=>!e?'':e.s.hid?'影':title(e);
  const save=e=>({x:e.x,y:e.y,size:e.size,s:{...e.s},lost:e.lost.slice()});
  const changed=(e,b)=>e.x!==b.x||e.y!==b.y||e.size!==b.size||e.lost.length!==b.lost.length||
    Object.keys(e.s).some(k=>e.s[k]!==b.s[k]);
  // 同じ姿に届いた音と、相手の性質に阻まれた音を区別。これは結果の表示用。
  const same=new Set(['already','splash','deeper','awake','icy','drynow','sunk','capbig','capsmall',
    'still','lively','hidden','plain','stranger','lifeless','nozap']);
  const missed=new Set(['rattle','toohot','tooshock','stuck','ashes','coldseed','notyet','nowhere']);
  function outcome(e,ev,before){
    if(same.has(ev)||ev==='warm'&&e.s.pal)return 'same';
    if(missed.has(ev))return 'miss';
    if(L.EV[ev]?.bad)return 'resist';
    return changed(e,before)?'success':'miss';
  }
  function describe(e,words){
    if(!available(e))return '';
    const s=e.s;
    if(s.hid)return '地面に、影だけが ある。……影の もちぬしは、どこにも いない。';
    const known=L.wordsOf(e).filter(w=>words.includes(w)).map(w=>WORDS[w].kana);
    let body=e.d.t||e.d.desc||'';
    if(e.lost.length)body='まっしろだ。'+(e.d.lostText||'');
    else if(s.stone&&!(e.d.tags||'').split(' ').includes('tera'))body='かちこちの 石になっている。';
    else if(s.burnt)body=s.fire?'ぼうぼうと 燃えている。':'かさかさに かれて、ちぢれている。';
    else if(s.ice)body='ひんやり 冷たい。';
    else if(e.kind==='jarfrog'&&!s.sleep)body='びんの中で、けろっと 目をあけている。';
    else if(e.kind==='chainbook'&&!s.sleep)body='くさりで しばられた本。もう、寝息は 聞こえない。';
    else if(e.kind==='pot'&&(s.wet||s.flower))body='つぼみが ひらいた。';
    else if(e.kind==='bowl'&&!s.wet)body='金魚が いた あとの 水鉢。今は からっぽだ。';
    else if(e.kind==='rlamp'&&!s.light)body='灯りの 消えた 読書ランプ。';
    const notes=[s.hurt&&'傷がある',s.ice&&'凍っている',s.heavy&&'重くなっている'].filter(Boolean);
    if(notes.length)body+='　'+notes.join('。')+'。';
    if(known.length)body+='　読める字は「'+known.join('・')+'」。';
    return body;
  }

  function create(room,level,layout){
    const byId=new Map(layout.map(a=>[a.id,a]));
    const ents=layout.map(a=>{
      // 配置は舞台が持つ。法則のための固有寸法や重さは things.js の定義を保つ。
      const lost=a.kind==='dict'?{lost:['non'],lostText:'見出しの字が 一文字も ない。'}:{};
      return L.make(thing(a.kind,a.id,a.x,a.y,lost),a.id);
    });
    const objects=new Map(ents.map(e=>[e.id,e]));
    const get=id=>objects.get(id);
    const eligible=id=>available(get(id));
    const name=id=>label(get(id));
    const history=[];
    let cast=null;
    const game={room,ents,ids:[],sel:null,fx:[],to:null,name,
      preview,begin,hit,undo,levelTo,inspect:id=>describe(get(id),game.words),
      // 人物の比較倍率を変えた際は次のヴェルに用いる基準幅のみ更新し、着地済みの位置は保つ。
      relayout(rows){for(const a of rows)if(byId.has(a.id))byId.set(a.id,a);},
      // 本編 onStage で行き先を決める時だけ単独の指さしと同じIDを拒む。
      canAim:id=>eligible(id)&&(game.sel!==null||game.ids.length!==1||game.ids[0]!==id),
      get hitsLeft(){return cast?cast.tokens.length-cast.index:0;},
      get castingIds(){return cast?cast.targets.map(e=>e.id):[];},
      get canUndo(){return history.length>0;}
    };
    function levelTo(next){
      if(cast)return false;
      game.level=next==='all'?'all':'early';
      game.words=WORD_ORDER.filter(w=>game.level==='all'||early.includes(w));
      game.max=gear.base(game.level==='all'?gear.MAXLV:1).breath;
      game.sel=null;game.fx=[];game.to=null;
      return true;
    }
    levelTo(level);

    function preview(){
      const {ids,sel,fx,to,words,max}=game;
      const condition=Array.isArray(sel);
      const targets=condition?L.targets(ents.filter(available),{sel}):[...new Set(ids)].filter(eligible).map(get);
      const {list:tokens,dangling}=lang.read(fx);
      const cost=fx.length+(condition?sel.length:0);
      const needTo=tokens.some(t=>t.w==='vel'&&!t.neg)&&targets.some(e=>!e.d.wheel);
      const place=needTo&&eligible(to)?get(to):null;
      const names=targets.slice(0,2).map(label);
      if(targets.length>2)names.push('ほか'+(targets.length-2)+'件');
      const subject=condition?lang.phrase(sel):names.join('、');
      const action=lang.deed(fx,label(place));
      const translation=(subject||'……')+'を、'+(action||'……');
      const people=targets.filter(e=>e.d.person&&e.id!=='fin');
      const alert=(condition||targets.length>1)&&people.length&&tokens.some(k=>harm.has(k.w+(k.neg?'-':'')));
      const warning=alert?(people.length>1?people.length+'人':label(people[0]))+'も 入る！':'';
      let error='';
      if([...fx,...(sel||[])].some(w=>!words.includes(w)))error='まだ覚えていない言葉があります。';
      else if(cost>max)error='ひと息で唱えられるのは'+max+'語まで。';
      else if(!condition&&!targets.length)error='人や物をさわって、相手を選ぼう。';
      else if(!fx.length)error='「どうする」に言葉をならべよう。';
      else if(dangling)error='「ノン」のあとに、もう一語つづけよう。';
      else if(needTo&&!place)error='「どこへ」を決めよう。行き先をさわって。';
      else if(!targets.length)error='当てはまるものが、ここにはない。';
      return {ids:targets.map(e=>e.id),cost,needTo,warning,error,translation,tokens};
    }
    function begin(){
      if(cast)return false;
      const p=preview();
      if(p.error)return false;
      history.push(ents.map(save));
      if(history.length>20)history.shift();
      // 本編 play.cast と同じく、最初の一語で性質が変わっても対象を選び直さない。
      cast={targets:p.ids.map(get),tokens:p.tokens,index:0,dest:p.needTo?get(game.to):null};
      return true;
    }
    function undo(){
      const snap=history.pop();
      if(!snap)return false;
      cast=null;
      ents.forEach((e,i)=>{
        const b=snap[i];
        e.x=b.x;e.y=b.y;e.size=b.size;e.lost=b.lost;
        for(const k of Object.keys(e.s))if(!Object.hasOwn(b.s,k))delete e.s[k];
        Object.assign(e.s,b.s);
      });
      return true;
    }

    // ヴェルの着地点。3.2.1 の配置倍率で見た物の幅と、足元に合わせて寄せる。
    const width=e=>(byId.get(e.id).w||e.d.w)*Math.pow(1.46,e.size-e.size0);
    function hit(){
      if(!cast)return [];
      const {targets,dest}=cast,tok=cast.tokens[cast.index++];
      const out=[],landings=[];
      function record(e,k,ev,b,by){
        if(ev==='regain'&&k.neg)k={w:'non',neg:false};
        const name=e.s.hid&&b.s.hid?'影':title(e);
        const text=L.text(ev,{name,kind:e.kind},k);
        const r={id:e.id,tok:k,ev,text,type:outcome(e,ev,b)};
        if(by)r.by=by.id;
        out.push(r);
      }
      // js/play.js の applyWord と同じ順で一語を全員に適用し、接触後の伝播を最後に行う。
      targets.forEach((e,i)=>{
        if(e.gone)return;
        const b=save(e);
        const travel=tok.w==='vel'&&!tok.neg&&!e.d.wheel&&!e.lost.includes('vel');
        const ev=L.apply(e,tok,travel?{dest:dest?.id,hit:!!dest&&dest!==e}:{});
        if((ev==='crash'||ev==='fly')&&dest&&dest!==e){
          const sign=e.x<dest.x?-1:1;
          e.x=clamp(dest.x+sign*.4*(width(dest)+width(e))+(i%3)*16,150,1450);
          e.y=clamp(dest.y+8+(i%2)*14,446,630);
          landings.push(e);
        }
        record(e,tok,ev,b);
        if(ev==='bigzap'){
          for(const q of ents){
            if(q.gone||q.s.hid||!q.s.wet||q.s.ice||targets.includes(q))continue;
            const before=save(q);q.s.shock=1;record(q,tok,'zap',before,e);
          }
        }
      });
      for(const from of landings){
        for(const k of L.touch(from,dest)){
          if(dest.gone)break;
          const b=save(dest);
          record(dest,k,L.apply(dest,k,{}),b,from);
        }
      }
      if(!game.hitsLeft)cast=null;
      return out;
    }
    return game;
  }
  root.Grimoire={create};
})(globalThis);
