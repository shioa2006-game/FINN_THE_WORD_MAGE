/* 名の塔　返事のない朝 */
(function (root) {
  'use strict';
  const C = root.Ch2 || require('./ch2.js');
  C.quietBoy = (w,e) => e.id==='pupilB' && (w.step==='x2'||w.step==='xx');
  C.scene({id:'y1',ph:'morrow',at:'town',title:'ミルデ村から、雪どけまで',parts:[{
    goto:true,goal:'店先で 家族と合流しよう',test:()=>true,
    intro:`greta:happy|灯り番さん、よく がんばったね。
      tilda:happy|にいちゃん、早く！　じいちゃんちまで いっしょに 帰ろ！`
  },{id:'y2',at:'home',goto:true,goal:'学院へ 戻るときは 家で 家族と 話そう',
    intro:`-|ミルデ村。先に 玄関の鍵を開けた じいちゃんが、ふりむいた。
      yorn:normal|……お……。
      yorn:happy|……よく、帰ってきたなあ。
      tilda:happy|鍋にも 戸棚にも ちゃんと 書いたよ。じいちゃん、忘れたって これなら 探せるでしょ？`,
    hints:['家での 手伝いは、あとでもいい。','かごの中に、じいちゃんが 知っているものが あるかも。','父さん、母さん、じいちゃん、ティルダ。家で だれか一人に 話しかけて「学院へ戻る」を えらぼう。'],
    test:w=>w.F('leaveHome'),
    outro:`-|港へ戻る朝。父さんと 母さんが 名前を書いてくれた。
      @tag einar
      @tag greta
      einar:happy|今度は その手で、どんな魔法を 見せてくれるかな。`
  },{id:'x1',ph:'thaw',at:'lounge',goto:true,goal:w=>C.night(w)?'談話室の暖炉で 昼まで休むか、最後の登校日へ':'談話室の暖炉で 夜まで休むか、最後の登校日へ',
    intro:`@cue waitingWindow
      -|三人が 学院に戻った夜。談話室には、あの 三つの星。
      pupilB:happy|ほら、見てろよ。
      @cue welcomeLight
      pupilB:happy|……きょうも、いるな。`,
    hints:['昼の中庭も、夜の塔の窓も 訪ねられるよ。','昼と夜を 行き来するなら、談話室の暖炉で 休もう。','寄り道を 終えたら、談話室の暖炉に さわって「春休み前の最後の登校日へ」を えらぼう。'],
    test:w=>w.F('lastDay')
  },{id:'x1b',ph:'thaw',at:'lounge',hush:true,goal:'オーケと 話して 名札帳から お手本を えらぼう',
    intro:`-|雪がゆるんで、軒から しずくが 落ちる。最後の点呼の前夜。
      pupilB:normal|このごろ、書いても 朝までに 消えてさ。点呼で 手を上げても、なんて 返事するのか、読めないんだ。
      pupilB:normal|今日は、おまえが 書いてくれよ。おまえの字なら、消えなさそうだから。
      fin:normal|……じゃあ、お手本は きみの札だ。いちばん はじめに もらったやつ。`,
    hints:['オーケが ペンを 差し出している。','名札帳の 一枚目。オーケが 自分で書いた 名前が ある。','オーケに 話しかけて「ペンを 受け取る」。名札帳から オーケの札を えらんで、腕に 名前を 書こう。'],
    test:w=>w.F('wroteArm'),outro:`@cue writeArm
      pupilB:happy|おー、くっきり。朝は これ 読んで、いちばんに 返事するよ。
      fin:happy|最後の線、きみの札みたいに、手首まで。……おやすみ、オーケ。`
  }]});
  C.scene({id:'x2',ph:'spring',at:'class',title:'点呼',hush:'all',parts:[{
    goto:true,goal:'名札帳の 一枚目で オーケを 呼ぼう',
    intro:`-|朝。先生が 出席簿をめくった。重なった二枚の間から、いちばん上の名前が のぞいた。
      axel:brave|先生。……ニルスが、まだだ。
      pupilA:brave|そうですよ！
      lotta:happy|ニルスー！
      morten:happy|うん。次のページの、いちばん上だよ。
      morten:normal|ニルス君。
      nils:happy|はい！
      -|教室の いちばん後ろまで、届く声だった。
      morten:normal|オーケ君。
      pupilA:normal|もう。また 寝て……。
      @cue awake
      -|リヴが 肩をゆすった。目は、開いている。
      @cue bareArm
      -|オーケは、自分の腕を 見た。
      pupilB:normal|……なあ。オーケって、だれだっけ。
      -|ゆうべ フィンが 手首まで のばした線は、一本も 残っていなかった。`,
    hints:['毛布の下にいたとき、どうやって 呼んだっけ。','最後の線が 紙の端までのびた、あの札。','名札帳の オーケを選んで、好きな言葉を 一度 唱えよう。'],
    test:w=>w.F('white_pupilB'),
    outro:`@cue tag_white
      -|フィンは、白くなった札を じっと 見つめた。
      odile:normal|モルテン先生。医務室へ 連絡を。
      odile:think|「病も もどる」……。いや。まだ、決めつけては いけない。
      fin:think|（腕の字が うすくなったのは、冬至より 前だ。……でも）
      @cue seat
      -|ニルスが オーケの隣に いすを引いた。
      nils:normal|……フィン。スープ、頼める？
      nils:brave|……今日は、ぼくが ここにいる。
      @cue tune
      lotta:sad|オー……ケ。
      @cue finger
      -|談話室で 歌った節だった。オーケの指が、ほんの少し 動いた。
      morten:think|歌には、動いた。……砂丘にね、名前を 字じゃなく、歌で残す人たちが いるんだ。
      fin:brave|会いに行こう。オーケを 呼ぶ方法を、聞きに。
      -|ロッタが 息を吸って、もう一度、同じ節で 呼んだ。
      @cue curtain`
  },{id:'xx',ph:'after',at:'class',hush:w=>w.place==='class',goal:'砂丘へ発つ 春休みまで、自由に 歩こう',hints:['教室で オーケのそばに 座れる。塔の窓にも 会いに行けるよ。'],intro:`-|その日の午後。医務室の先生は、オーケの 脈と 目を たしかめて、「そばに いてあげて」と 言った。
      -|砂丘へ 発つのは、春休みの 最初の朝。それまで、もう少し 時間がある。
      nils:sad|……ぼくのときは、みんなが わすれた。オーケは、オーケが わすれた。
      nils:think|……どっちが、こわいかな。
      fin:think|……わからない。だから、いまは となりに いよう。
      @set nilsAsked`}]});
})(typeof window !== 'undefined' ? window : globalThis);
