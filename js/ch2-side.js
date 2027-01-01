/* 冬の寄り道。会話・名札・店は別々に選べる。主筋の操作は ch2-play.js で加える。 */
((H,C,B) => {
  'use strict';
  if (!B?.ready) return;
  const W=H.world, U=H.ui, Y=H.play, w=B.world(), {set,event,scene}=B;
  const speaker = e => e.id === 'boxj' ? 'johanna' : e.id;
  // 帰着の夜と、暖炉で昼から夜へ移ったときに、四人で決めた印を出す。
  B.showSignal=()=>C.lamps.forEach((id,i)=>{
    const e=w.g(id);
    if(e){e.s.fire=0;e.s.light=+!!(w.F('signal')&(1<<i));}
  });
  // 戦いに入る前に作った人へ送ったときも、鎮めた記録と同額の報酬を残す。
  B.sideMark = k => {
    if(k!=='c_korobi')return;
    const S=H.S, beast=H.beasts.korobi;
    (S.beasts.korobi ||= {c:0,w:0}).c++;
    S.calms++;
    if(!w.F('f_korobi')){
      S.coin+=beast.coin;
      H.gain(beast.exp);
      U.toast('ころび雪だるまを おだやかに　＋'+beast.coin+' コイン');
    }
  };
  B.acts = e => {
    if(w.step==='x2')return [];
    const a=[], id=e.id, who=speaker(e), put=(key,n,c='')=>a.push({a:key,n,c});
    if(!e.d.person && (C.talk[who] || C.tags[who] || C.noTag[who] || C.sideAt(w,who)))
      put('talk','話す','gold');
    if(C.canSign(w,who)) put('signature',who==='fin'?'名前を 書く':'名札を たのむ',C.signers(w).includes(who)?'gold':'');
    if(id==='yorn' && w.place==='home' && C.bagged(w).includes('lostspoon'))
      put('spoon','花のスプーンを 見せる','gold');
    if(id==='brun' && !w.F('skill_nobashi')) put('lesson','二人の 手本を見る');
    if((e.d.read || C.reads[id]) && !(id==='guestbook' && w.step==='j5b')) put('paper','読む','gold');
    if(e.d.memo) put('memo','拾って 読む','gold');
    if(id==='snowwork' && w.F('q_snow')){
      put('judge','雪像を 見せる','gold');
      put('remake','雪を つみなおす');
    }
    if(id==='mike' && H.S.items.fluff) put('fluff','ふわふわを 見せる');
    if(['borg','hanne','uncle'].includes(id)) put('store','買いもの');
    if(w.place==='village' && id==='fin') put('home','家に 入る','gold');
    if(id==='fin') put('look','考える');
    if(id==='fireplace') put('rest',C.canRest(w)?(C.night(w)?'昼まで 休む':'夜まで 休む'):'少し 休む');
    if(e.d.bell) put('ring','鳴らす');
    for(const [k,s] of Object.entries(C.starts)){
      if((id===s.who||e.kind===s.who) && s.at===w.place && C.when(w,s.if) && !w.F('f_'+k))
        put('fight_'+k,s.t||'たたかう','red');
    }
    return a;
  };
  // 札を頼める人に「！」。押したときは会話へ進めず、いつものカードから頼む。
  const table=H.chapters.get(2)?.sides, marks=table?.marks;
  if(table){
    table.marks=()=>{
      marks();
      if(H.F('in_w4'))for(const id of C.signers(w)){
        const e=w.g(id);
        if(e&&!e.s.hid)e.mark='!';
      }
    };
    table.card=e=>C.signers(w).includes(e.id);
  }
  B.clue = id => H.hold(async()=>{
    if(!C.bagged(w).includes(id)) return;
    await scene(C.lost[id].clue);
    set('clue_'+id);
    H.save();
  });
  B.talk = e => H.hold(async()=>{
    const id=speaker(e), p=C.talkPlan(w,id);
    const duo=C.duo.find(d=>d.at===w.place && d.near===id && C.when(w,d.if) && !w.F('duo_'+d.id));
    if(duo && (!p || p.kind==='talk')){
      await scene(duo.txt);
      set('duo_'+duo.id);
    }else{
      if(p?.txt&&p.kind==='sideEnd')await B.giftScene(p.side,p.txt);
      else if(p?.txt) await scene(p.txt);
      else if(C.noTag[id]) await scene(C.noTag[id]);
      else U.say(e,'……。');
      if(p?.set){
        set(p.set);
        Y.undo.length=0;
      }
      if(p?.exp) H.gain(p.exp);
    }
    set('n_t_'+id,1+w.n('t_'+id));
    B.sync();
    await B.after(event('talk',{who:id}));
  });
  async function judge(e) {
    const show=C.snowshow, result=show.judge(e,{hard:e.s.hard||0}), title=show.title(e);
    await U.show(async()=>{
      await U.line('lotta','happy',title);
      for(const [id,n] of Object.entries(result.by)){
        const j=show.judges[id];
        await U.line(id,n>=show.like?'happy':'think',(n>=show.like?j.good:j.so)+'　'+n+'点');
      }
    });
    if(result.liked===3 && C.owes(H.S,'yukidama')) await scene(C.sides.snow.perfect);
    set('snowbest',Math.max(w.F('snowbest')||0,result.liked));
    if(!w.F('snowtitle') || result.sum>w.F('snowscore')){
      set('snowtitle',title);
      set('snowscore',result.sum);
    }
    U.toast('合計 '+result.sum+'点　気に入った人 '+result.liked+'人');
    await B.complete(event('seen',{who:e.id}));
    Y.undo.length=0;
  }
  B.ring = async e => {
    H.audio.se('bell'+H.clamp(1+Math.round(C.pitch(e)),1,5));
    e.s.ring=1;
    await H.wait(480);
    delete e.s.ring;
  };
  B.act = (a,e) => H.hold(async()=>{
    const id=e.id, who=speaker(e);
    if(a.startsWith('fight_')) return B.fight(a.slice(6));
    switch(a) {
      case 'signature':
        if(!C.canSign(w,who)) return;
        if(who==='nils'&&w.step==='w4'){
          // ふたりが先。揃ったあとに頼むと、空欄を残す場面（w4 の結び）へ進む。
          if(!C.signers(w).includes(who)) return scene(C.part('w4').calls[1]);
          set('nilsBlank'); Y.undo.length=0;
          break;
        }
        await scene(C.tags[who].ask);
        B.tag(who);
        if(w.step==='w4')Y.undo.length=0;
        break;
      case 'spoon':
        if(w.place!=='home' || !C.bagged(w).includes('lostspoon')) return;
        await scene(C.secrets.spoon.txt);
        set('spoon_kept');
        break;
      case 'lesson':
        await scene(C.secrets.lesson.txt);
        set('skill_nobashi'); set('skill_nanori');
        break;
      case 'home': return Y.enter('home');
      case 'store': return H.winterFight.shop(id);
      case 'look': return scene(C.look.fin[H.S.casts%2]);
      case 'rest': {
        const change=C.canRest(w);
        await U.fade(1,260);
        H.audio.se('heal');
        if(change){
          set('thawDay',+C.night(w));
          Y.undo.length=0;
          U.clearSpell();
          B.sync();
          if(C.night(w))B.showSignal();
          const clock=B.clock;
          await B.prepare(w.place);
          B.clock=clock;
        }
        await U.fade(0,350);
        U.toast(change?(C.night(w)?'夜になった。灯りの向こうに、七つ目の塔。':'昼になった。中庭から みんなの声がする。'):'暖炉のそばで ひと休み。ぐっと 背のびをした。');
        break;
      }
      case 'fluff': await scene(C.secrets.fluff_cat.txt); break;
      case 'paper': await U.show(()=>B.read(e.d.read||id)); break;
      case 'memo': {
        const t=C.memo[e.d.memo];
        await U.show(()=>U.line('','normal',typeof t==='function'?t(w):t));
        set(id);
        break;
      }
      case 'judge': await judge(e); break;
      case 'remake': W.drop(id); W.add(e.d); break;
      case 'ring': await B.ring(e); break;
    }
    if(['spoon','memo','remake'].includes(a)) Y.undo.length=0;
    await B.after(event('seen',{who:id}));
  });
})(window.HV,window.Ch2,HV.winter);
