/* 名の塔　雪の朝と、七つ目の窓 */
(function (root) {
  'use strict';
  const C = root.Ch2 || require('./ch2.js');
  C.moved = e => Math.hypot(e.x-e.d.x,e.y-e.d.y)>60;
  C.isCast = c => c.kind==='cast';
  C.hitBy = (c,id) => C.isCast(c) && c.R.some(r=>r.e.id===id);
  C.named = (c,id) => C.isCast(c) && c.who?.name===id;
  C.lit = s => (s.light || s.fire) && !s.hid;
  C.lesson = w => w.place==='class' && ['w3','w3b','w3c'].includes(w.step);
  C.owners = ['pupilA','axel','lotta'];
  C.clothes = (w,k) => w.ents.filter(e=>e.d.owner===k&&!e.gone);
  const picked = (w,c,k) => {
    const group=C.clothes(w,k);
    return group.length===3 && group.every(e=>e.s.returned) ||
      group.length===3 && group.every(e=>e.s.up||e.s.returned) &&
      (c.who?.owner===k || !w.ents.some(e=>e.d.owner&&e.d.owner!==k&&e.s.up&&!e.s.returned&&C.hitBy(c,e.id)));
  };
  C.scene({id:'w1',ph:'snow',at:'lounge',title:'雪だ！',parts:[{
    goal:'雪で ふさがった戸を 開けよう',
    hints:['戸の下から こぼれてくるものに ふれてみよう。','雪が 戸を押している。軽くする？　水にする？','戸に ルフか イグ。ヴェルで 別の所に飛ばしてもいい。'],
    intro:`
      @cue white
      @cue winterdorm
      lotta:laugh|ニルーーーーース！！
      nils:sleepy|……はい。
      lotta:happy|ゆきーーーーーー！！
      nils:sleepy|……それは、ぼくの名前じゃないよ。
      @se slam
      lotta:wow|あれっ。……開かない！
      fin:think|下から 雪が こぼれてくる。戸のむこうに 積もったんだ。
      -|袖をまくると、ティルダが 三人にくれた 色ちがいのひもが のぞいた。`,
    test:w=>{const e=w.g('snowdoor');return !e||!e.s.ice||!e.s.wet||e.s.up||C.moved(e);},
    near:(w,c)=>C.hitBy(c,'snowdoor')?['lotta','wow',w.s('snowdoor').hid?'あれっ、見えないのに まだ つめたい！':'雪の重みで、つっかえてるみたい！']:null,
    outro:`
      @set snowout
      @se whoosh
      @set seen_frost
      @set read_tildaletter
      fin:think|窓の霜に、見たことのない字だ。……うつしておこう。
      -:normal:ティルダの手紙|おとうさんと おかあさん、ことしも とうじに かえってくるって！　にいちゃんの まほう、たのしみだって！
      fin:happy|あと 二週間。……どの魔法を 見せようかな。`
  }]});
  C.scene({id:'w2',ph:'snow',at:'court',title:'魔法使いの雪合戦',parts:[{
    go:'中庭へ！　初雪を つかまえに',goal:'飛んでくる 雪玉を なんとかしよう',
    intro:`
      @se slam
      axel:smug|平民。冬の魔法には、まだ 慣れていないようだな。
      lotta:wow|今の、手で 投げたよね！？`,
    fight:'snowball',test:w=>w.F('f_snowball'),
    outro:`
      @set seen_ice
      fin:think|噴水の氷にも、朝の霜と 同じ字だ。
      pupilA:wow|わたしの手袋、どれ！？
      axel:smug|ぼくのは ひと目で分かる。……これだ。……いや、こっちか？
      morten:happy|ちょうどいい。その山を、教室へ 持っていこう。`
  }]});
  C.scene({id:'w3',ph:'snow',at:'class',title:'名前を使う魔法',parts:[{
    goto:true,goal:'リヴが 書いた札で、リヴを 浮かせよう',
    hints:['同じ形のものが 混ざったら、名前で えらべる。','「どれを」の「授業の札」を 開こう。','リヴの「本人」を選んで ルフ。'],
    intro:`
      morten:happy|同じ色、同じ大きさ。ひとりずつ、縫い取りに 持ち主の印を つけようね。
      pupilA:happy|これ、わたしの字です。……先生、なにに 使うの？
      morten:normal|その子が 自分で書いた名前は、魔法の「どれを」に 置けるんだ。フィン君。リヴ君の札で、浮かせてみて。`,
    test:(w,c)=>C.named(c,'pupilA')&&w.s('pupilA').up,
    near:(w,c)=>C.isCast(c)?['morten','normal',w.s('pupilA').up?'指で えらぶことも できたね。今度は 札の本人を 呼んでごらん。':'リヴ君の 両足が ちょっと 浮くくらいにね。']:null,
    outro:`pupilA:wow|先生！　浮かせてほしいの、わたしの手袋です！
      @st pupilA up 0
      morten:happy|おっと。同じ札でもう一度。今度は「持ち物」で。`
  },{
    goal:'リヴの札で 持ち物三つを 一度に浮かせよう',
    hints:['縫い取りに 印をつけた品なら、札で まとめて選べる。','「授業の札」の リヴの横。本人と 持ち物を 切り替えて、光る枠を 見てみよう。','リヴの「持ち物 3つ」に ルフ。'],
    test:(w,c)=>c.who?.owner==='pupilA'&&c.words.some(t=>t.w==='ruf'&&!t.neg)&&C.clothes(w,'pupilA').every(e=>e.s.up),
    near:(w,c)=>{
      if(!C.isCast(c))return null;
      if(C.hitBy(c,'pupilA'))return ['pupilA','wow',w.s('pupilA').up?'また わたし！？　札のとなりの「持ち物」だよ！':'本人は こっち！　持ち物は、札の となりだよ。'];
      const up=C.clothes(w,'pupilA').filter(e=>e.s.up).length;
      if(up===3)return ['pupilA','happy','三つとも 浮いた！　このまま わたしの札で「持ち物」を選んで、一度に もう一回！'];
      return ['pupilA','think',['手袋と帽子、まとめて 呼んでみて！','一つ 浮いたね！　札なら 三つまとめて 呼べるよ。','二つ 浮いた！　わたしの札の「持ち物」なら、三つ いっぺんだよ。'][up]];
    },
    outro:`pupilA:happy|両手と 帽子！　あっ、三つとも 同じ縫い取りだ！`
  },{
    goal:w=>w.F('sorted')?'授業を 終えるなら モルテン先生と 話そう':'別のひとりの分を、選り分けよう',
    hints:w=>w.F('sorted')?
      ['もう 一人ぶん、選り分けられたね。','もっと 試したいなら、ほかの子にも 持ち物を 返してみよう。','「！」の モルテン先生に 話しかけて「授業を終える」を えらぼう。']:
      ['ほかの子の三つを 一緒に浮かせるか、本人に 返してみよう。','ぬれたものを 選んで 乾かすのは 自由。送り先は「どこへ」だよ。','アクセルの持ち物に ルフ。または 一つずつでも ヴェルで アクセルへ。'],
    intro:`morten:normal|では、ほかの子の分を お願いしよう。乾かしたり、本人のところへ 飛ばしたりしてもいいよ。`,
    test:w=>w.F('lessonDone'),
    sorted:(w,c)=>C.owners.slice(1).some(k=>picked(w,c,k)),
    outro:`-|借りた札を 先生に返すと、白いページが いっぱいの帳面を くれた。
      @set tagbook
      morten:happy|きみの 名札帳だ。だれに 最初の一枚を 書いてもらう？`
  }]});
  C.scene({id:'w4',ph:'snow',at:'lounge',title:'一枚目の名札',parts:[{
    go:'談話室で 市の飾り当番の 相談をしよう',goal:'名札帳の 一枚目で オーケを 呼んでみよう',
    hints:['当番は四人。ここにいるのは 三人……かな？','同じ部屋の中なら、見えなくても 本人に届く。','「どれを」から 名札帳 → オーケ。ルフで 浮かせてみよう。'],
    intro:`lotta:think|市の飾り当番、フィンと わたしと ニルスと……あと一人は？
      pupilA:happy|オーケなら 先に来てるはずよ。当番の名札、あずかってきたの。
      @tag pupilB
      @cue firstTag
      fin:happy|最後の線、紙の端まで 来てる。まさか、書きながら……。`,
    test:w=>w.F('okeReply'),
    outro:`pupilB:sleepy|おれ、夜の係がいい。
      lotta:think|どうして？
      pupilB:normal|朝よりは、起きてる。
      @tag fin
      @tag lotta
      @cue sleeve
      -|三枚の札を とじたニルスが、自分の欄で 手を止めた。袖の先が、すうっと 透けた。
      fin:think|ニルス、手が……。
      nils:normal|……あ。隠れたくなると、ここから 消えちゃうんだ。ぼくのとこ、空けといて。
      @cue sleeveEnd
      @set evening`
  }]});
  C.scene({id:'w5',ph:'tagging',at:'lounge',title:'ここにいるよ',parts:[{
    reset:['pupilB','fin','lotta','nils'],goal:'塔の人に 気づいてもらおう',hints:w=>C.lanternHint(w),
    intro:`@cue solsticeDusk
      -|四人で 冬至の市の 飾りを作っているうちに、日が暮れた。
      nils:normal|……きょうも、ついてる。
      fin:think|何が？
      nils:normal|あの塔の、いちばん上の窓。
      @cue towerWindow
      lotta:happy|あっ、ほんとだ！　秋に見つけた、七つ目の塔！
      lotta:think|ねえ。あそこにいる人って、こっちのことも 見えてるのかな？
      pupilB:normal|……手でも 振ってみたら。
      @cue waveWindow
      lotta:happy|おーーーーい！！
      fin:think|……さすがに、遠すぎるよ。
      nils:think|……灯りなら、見えるかも。`,
    test:w=>C.lanternLit(w.g('marketLamp'))
  },{goal:'灯した ランタンを 浮かせてみよう',hints:w=>C.lanternHint(w),test:w=>C.lanternAnswer(w),
    outro:`@cue replyUp
      lotta:wow|あっ！　今の、見た！？
      fin:wow|……ぼく、塔のほうには かけてないよ。
      pupilB:think|たまたまかもな。……下ろしてみろよ。`
  },{goal:'ランタンを 下ろして 塔の窓を 見よう',hints:w=>C.lanternHint(w),test:w=>C.lanternAnswer(w),
    outro:`@cue replyDown
      nils:wow|……また、ぼくたちの あとだ。
      lotta:brave|フィン、もう一回！`
  },{goal:'もう一度 ランタンを 浮かせよう',hints:w=>C.lanternHint(w),test:w=>C.lanternAnswer(w),
    outro:`@cue replyAgain
      pupilB:wow|……返事だ。
      lotta:happy|ねえ、これ、わたしたち四人の 合図にしようよ！
      fin:think|合図？
      lotta:happy|窓で ランタンを、ふわっと 上げるの！
      pupilB:happy|そしたら、見えたやつも、ふわっと 上げる。
      nils:think|……「ここにいるよ」って？
      lotta:happy|そう！　ここにいるよ！
      fin:happy|……会いに行きたいな。ぼくたちに 返事をくれた人に。`
  }]});
})(typeof window !== 'undefined' ? window : globalThis);
