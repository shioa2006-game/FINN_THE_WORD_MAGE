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
    goal:'窓の霜を とかして、外を見よう',
    hints:['左の窓を さわってみよう。','霜は、うすい氷。とかす？　水ごと なくす？','「どれを」に 霜の窓。イグか、ノン・アク。'],
    intro:`
      @cue white
      @cue winterdorm
      lotta:laugh|ニルーーーーース！！
      nils:sleepy|……はい。
      lotta:happy|ゆきーーーーーー！！
      nils:sleepy|……それは、ぼくの名前じゃないよ。
      lotta:happy|初雪だよ！　わたしの部屋から 見えたの！
      fin:wow|ほんと！？　どこ、どこ？
      fin:think|……だめだ。霜で まっしろ。なんにも 見えない。
      -|袖をまくると、ティルダが 三人にくれた 色ちがいのひもが のぞいた。`,
    // 霜そのものが無くなるか、見えなくなれば外が見える。窓を動かしたり割ったりはしない。
    test:w=>!w.s('frostpane').ice||!!w.s('frostpane').hid,
    near:(w,c)=>!C.hitBy(c,'frostpane')?null:c.R.some(r=>r.e.id==='frostpane'&&['slick','freeze'].includes(r.ev))?
      ['lotta','wow','わっ、もっと ぶあつくなった！']:['lotta','think','うーん、まだ まっしろ。……外、見たい！'],
    outro:`
      @set snowout
      @cue frost
      fin:wow|うわあ……。塔も 屋根も、まっしろだ！
      nils:smile|……ほんとだ。雪のほうを 呼んでたんだね。
      @cue frostLetter
      @set seen_frost
      fin:think|あれ。ここだけ 消えない。……見たことのない字だ。うつしておこう。
      @set read_tildaletter
      -|うつした帳面には、けさ届いた手紙が はさんである。
      -:normal:ティルダの手紙|おとうさんと おかあさん、ことしも とうじに かえってくるって！　にいちゃんの まほう、たのしみだって！
      fin:happy|あと 二週間。……どの魔法を 見せようかな。
      lotta:laugh|あっ、もう だれか 雪玉 作ってる！　行こう、行こう！`
  }]});
  C.scene({id:'w2',ph:'snow',at:'court',title:'魔法使いの雪合戦',parts:[{
    go:'中庭へ！　初雪を つかまえに',goal:'飛んでくる 雪玉を なんとかしよう',
    intro:`
      @cue snowthrow
      fin:wow|つめたっ！
      axel:smug|平民。冬の魔法には、まだ 慣れていないようだな。
      lotta:wow|今の、手で 投げたよね！？`,
    fight:'snowball',test:w=>w.F('f_snowball'),
    // 三巡しないうちに終わった時だけ、ここで先生が歩いてくる。
    outro:`
      @cue mortenIn
      @set seen_ice
      fin:think|噴水の氷にも、朝の霜と 同じ字だ。
      pupilA:wow|わたしの手袋、どれ！？
      axel:smug|ぼくのは ひと目で分かる。……これだ。……いや、こっちか？
      morten:think|おやおや。手袋も 帽子も、ぜんぶ 同じ色だ。
      morten:happy|ちょうどいい。きょうの授業は、これにしよう。その山を、教室へ 持っておいで。`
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
    go:'談話室で 市の飾り当番の 相談をしよう',
    goal:w=>!w.F('okeReply')?'名札帳の 一枚目で オーケを 呼んでみよう':
      w.has('fin')&&w.has('lotta')?'ニルスにも 名札を たのもう':
      w.has('fin')?'ロッタに 名札を たのもう':
      w.has('lotta')?'フィンの 名札を 書こう':'フィンと ロッタの 名札も 作ろう',
    hints:w=>{
      if(!w.F('okeReply'))return ['当番は四人。ここにいるのは 三人……かな？','同じ部屋の中なら、見えなくても 本人に届く。','「どれを」から 名札帳 → オーケ。ルフで 浮かせてみよう。'];
      const left=C.signers(w);
      return [left.some(id=>w.s(id).hid)?'姿が 見えないときは、影に ノン・ニルを かけて もどそう。':'「！」の ついた人に さわってみよう。',
        left.includes('nils')?'オーケ、ロッタ、フィン。あと ひとりは？':'フィンは 自分で書く。ロッタには たのむ。どちらが 先でも いい。',
        left.includes('nils')?'ニルスに さわって「名札を たのむ」。':'フィンは「名前を 書く」、ロッタは「名札を たのむ」。'];
    },
    intro:`lotta:think|市の飾り当番、フィンと わたしと ニルスと……あと一人は？
      pupilA:happy|オーケなら 先に来てるはずよ。当番の名札、あずかってきたの。
      @tag pupilB
      @cue firstTag
      fin:happy|最後の線、紙の端まで 来てる。まさか、書きながら……。`,
    // オーケの返事のあとは、フィンとロッタの札を好きな順で。ニルスに頼むところで終わる。
    test:w=>w.F('nilsBlank')&&w.has('fin')&&w.has('lotta'),
    calls:[`pupilB:sleepy|おれ、夜の係がいい。
      lotta:think|どうして？
      pupilB:normal|朝よりは、起きてる。
      lotta:happy|一枚目、できた！　ね、わたしたちの札も 作ろうよ！`,
      // ふたりの札より先に、ニルスへ頼んだとき
      'nils:calm|……ぼくは、とじる係。先に、ふたりの。'],
    outro:`fin:happy|つぎは、ニルスのぶん。
      nils:normal|……うん。
      @cue sleeve
      -|フィンの ペンを 受けとったニルスが、自分の欄で 手を止めた。袖の先が、すうっと 透けた。
      fin:think|ニルス、手が……。
      nils:normal|……あ。隠れたくなると、ここから 消えちゃうんだ。ぼくのとこ、空けといて。
      @cue sleeveEnd
      fin:happy|うん。空けておくね。
      @set evening`
  }]});
  C.scene({id:'w5',ph:'tagging',at:'lounge',title:'ここにいるよ',hush:true,parts:[{
    reset:['pupilB','fin','lotta','nils'],goal:'塔の人に 気づいてもらおう',hints:w=>C.lanternHint(w),
    intro:`@cue solsticeDusk
      -|四人で 冬至の市の 飾りを作っているうちに、日が暮れた。
      nils:normal|……きょうも、ついてる。
      fin:think|何が？
      @cue towerWindow
      nils:normal|あの塔の、いちばん上の窓。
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
