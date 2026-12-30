/* 名の塔・三つの実習。部屋の外の章進行、セーブ、設定を読み込まない。 */
(function (root) {
  'use strict';
  const {laws:L, WORD_ORDER, WORDS:W, lang} = root.HV;
  const S = root.Spells;
  const optional = ['gran', 'som', 'tera', 'lumi', 'vita'];
  const known = (full, mira) => WORD_ORDER.filter(w => w === 'mira' ? mira : full || !optional.includes(w));
  const names = {
    johanna:['ヨハンナ','骨の爪あとが、紙を三つ突き抜けている。','tera'],
    oke:['オーケ','最後の「ケ」が、紙のはしまで伸びている。','som'],
    liv:['リヴ','おさげの絵の下に、びっくり印が二つ。','ig'],
    signe:['シグネ','花のような、丸い字。','sil'],
    hegel:['ヘーゲル','行のまんなかに、小さく、きちんと。','ruf'],
    mogo:['モグ翁','土のついた指のあと。','sil'],
    lotta:['ロッタ','紙の裏まで、筆のあとがくっきり。','ig'],
    fin:['フィン','杖の絵のそばに、書き直したあと。','sana'],
    morten:['モルテン','すみっこにパンくずがついている。','gran']
  };
  const classmates = ['liv','signe','hegel','mogo'];
  const extra = ['lotta','fin','morten','johanna'];
  const rooms = {w3:'五つの箱', w4:'眠る同級生', q2:'九軒の灯り'};
  const series = (n, f) => Array.from({length:n}, (_, i) => f(i+1));
  const pick = n => 1 + Math.floor(Math.random()*n);
  const thing = (id,kind,name,tags='',d={}) => Object.assign(L.make({kind,name,tags,...d},id), {copies:{}});
  const person = (id, tags='') => thing(id,id,names[id][0]+(id==='morten'?'先生':''),'vita '+tags,{person:true,stoneArmor:id==='fin'});
  const bones = () => series(5,i=>thing('bone'+i,'bone','箱 '+i,'tera'));
  const get = (g,id) => g.world.find(e=>e.id===id);
  const lit = g => g.world.filter(e=>e.kind==='house' && e.s.light).length;
  const dest = (g,key) => key==='johanna' && g.johanna ? g.johanna : key;
  const keys = g => g.room==='w3' ? (g.loan?['johanna']:[]) : g.pages;
  const title = (g,e) => e.id===g.johanna && g.done ? 'ヨハンナ' : e.name;
  function create(room, pages=[]) {
    const g = {room,world:[],pages:[],now:0,done:false};
    if (room==='w3') {
      g.johanna='bone'+pick(5);
      g.world=[person('morten'), ...bones(), thing('bread','bread','パン')];
      g.msg='先生「五つとも、竜の骨だよ。同じ字を持つものに、いっぺんに声をかけてごらん」';
    } else if (room==='w4') {
      g.spot='basket'+pick(3);
      g.world=[person('liv'),person('fin','ami'),person('oke','som'),
        ...series(3,i=>thing('basket'+i,'basket',['左','真ん中','右'][i-1]+'のかご','sil')),
        thing('sock','sock','くつ下','',{fluff:true})];
      get(g,'oke').away=true;
      g.msg='ニルス「名札帳、作ったんだ。……一枚目、リヴが預かってるって」';
    } else {
      g.pages=pages.length>=7?[...pages]:['oke','liv','signe',...extra];
      g.world=[person('fin','ami'),thing('rock','rock','小石','tera'),
        thing('candle','candle','ろうそく','ig lumi',{fixed:true}),
        thing('basin','basin','水盤','ak',{mirror:true,water:true,fixed:true}),
        ...series(9,i=>thing('house'+i,'house','家 '+i))];
      g.msg='小さな村の窓は、どれも真っ暗。ろうそくの向こう、水盤の中でも火が揺れている。';
    }
    return g;
  }
  function demo(g) {
    const bone=get(g,g.johanna);
    // 先生の見本だけは全員が同じ初期状態で観察できるようにする。
    g.world.splice(1,5,...bones());
    S.cast(g.world,{who:{tag:bone.id},fx:['som']},g.now);
    g.shown=true;
    g.msg='先生「ヨハンナ、ソム」　'+bone.name+' だけが、ふわぁっとあくびをした。';
  }
  function borrow(g) {
    g.loan=true;
    g.johanna='bone'+((Number(g.johanna.slice(-1))+pick(4)-1)%5+1);
    g.world.splice(1,5,...bones());
    g.msg='先生「箱を入れかえたよ。授業の札を貸そう。さっきとちがう言葉でもいいよ」';
  }
  function sign(g,id) {
    if (!classmates.includes(id) || g.pages.includes(id) || !g.pages.length) return;
    g.pages.push(id);
    if (g.pages.length===3) {
      g.pages.push(...extra);
      g.msg='三枚そろった！　ロッタとフィン、先生とヨハンナも書いてくれた。ニルスは「ぼくのは、いいよ」。';
    } else g.msg=names[id][0]+'が名前を書いてくれた。'+names[id][1];
  }
  const voices = {
    oke:{ruf:'ふわぁ……まだ、夢の中だぞ……',ig:'あちっ！　おれの毛布！',ak:'つめたっ！　雨か？',som:'ぐぅうう……すぴー！',sana:'うでの字、うすくなってないか？',ami:'おれのぶんも、席、とっといて……'},
    johanna:{ruf:'パタパタッ！　小さな翼の音。',ig:'くしゅん！　火の粉がひとつ。',ak:'シャカシャカ！　骨が水を切る。',som:'くぁあ……かたん。',sana:'こき、こきっ。骨が背伸びした。',ami:'きゅるる。甘えた声だ。'},
    liv:{ruf:'わっ、おさげが先に飛んでった！',ig:'火、見た？　ねえ、見た？',ak:'もう、髪、結い直しだよ！',som:'あと一つだけ、話が……すぅ。',sana:'ありがとう！　もう平気！',ami:'うん、みんなに知らせてくる！'}
  };
  function reply(g,id,spell,result) {
    const key=id===g.johanna?'johanna':id;
    const tok=lang.read(spell.fx).list[0];
    const ev=result.events.find(r=>r.id===id);
    const line=(!tok.neg && ev && !L.EV[ev.ev]?.bad && voices[key]?.[tok.w]) || ({
      oke:'ん……おれ、ここ……',johanna:'カタ、カタン！',liv:'うん、聞こえたよ！',fin:'……ぼくの声だ！',morten:'はっはっは、よく届いたね。'
    })[key];
    return line ? names[key][0]+'「'+line+'」' : '';
  }
  // 課題は届いた返事、見つけた場所、持ち主の手元、全窓の光で判定する。
  function observe(g,spell,r,to) {
    const pulse=[...r.hit];
    let msg=r.text;
    const wasDone=g.done, called=spell.who?.tag;
    if (g.room==='w3') {
      const count=r.hit.filter(id=>id.startsWith('bone')).length;
      if (count===5) {
        g.chorus=true;
        msg='ガタ、ガタガタッ！　五つの箱がいっせいに返事をした。'+r.text;
      } else if (count===1 && g.loan && r.hit.includes(g.johanna)) {
        g.done=true;
        msg=reply(g,g.johanna,spell,r)+'　'+get(g,g.johanna).name+' から、ひと声だけ。'+r.text;
      } else if (count && !g.done) msg=count+'つの箱から音がした。'+msg;
    } else if (g.room==='w4') {
      const here=get(g,g.spot), oke=get(g,'oke');
      // 中が見えないうちは、返事の位置だけを示す。かごを動かせば別の手掛かりにもなる。
      if (!g.found && (pulse.includes('oke') || (pulse.includes(g.spot) && (here.s.up || here.s.hid || here.s.hurt)))) {
        g.heard=true;
        pulse.splice(0,pulse.length,g.spot);
        msg=reply(g,'oke',spell,r)+'　'+here.name+' のあたりから声がする。';
      } else if (called && r.hit.includes(called)) msg=reply(g,called,spell,r)+'　'+r.text;
      if (r.flew.includes('sock')) {
        const owner=to?.id;
        if (owner==='oke') {
          g.delivered=true;
          msg='くつ下が、もう片方にぴたり。オーケ「おれの？　……ほんとだ、オって書いたあとがある」';
          if (!g.found) { g.heard=true; pulse.push(g.spot); msg+='　'+here.name+' が揺れた。'; }
        } else msg='くつ下は、するりと戻ってきた。口のところに、書きかけの「オ」。';
      }
      if (oke.away) {
        const i=pulse.indexOf('oke');
        if (i>=0) pulse.splice(i,1,g.spot);
      }
    } else {
      if (lit(g)===9) g.done=true;
      if (g.done && !wasDone) msg='九つの窓が一緒に光った！　小さな村に、夜の道が浮かびあがる。';
    }
    g.msg=msg;
    return pulse;
  }
  function inspectBasket(g,id) {
    if (id!==g.spot || !g.heard) return false;
    g.found=true;
    get(g,'oke').away=false;
    g.msg='洗濯物の山に、オーケがいた！　うでに書いた名前の「ケ」も、やっぱり長い。';
    return true;
  }
  root.Lessons={names,rooms,classmates,create,get,keys,title,lit,known,dest,demo,borrow,sign,observe,inspectBasket};
})(typeof window==='undefined'?globalThis:window);
