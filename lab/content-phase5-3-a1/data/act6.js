/* 名の塔　返事のない朝 */
(function (root) {
  'use strict';
  const C = root.Ch2 || require('./ch2.js');
  C.quietBoy = (w,e) => e.id==='pupilB' && (w.step==='x2'||w.step==='xx');
  C.scene({id:'y1',ph:'morrow',at:'town',title:'ミルデ村から、雪どけまで',parts:[{
    goto:true,goal:'店先で 家族と合流しよう',test:()=>true,
    intro:`greta:happy|灯り番さん、よく がんばったね。
      tilda:happy|にいちゃん、早く！　じいちゃんちまで いっしょに 帰ろ！`
  },{id:'y2',at:'home',goto:true,goal:'家族と過ごして「学院へ戻る」',
    intro:`-|ミルデ村。先に 玄関の鍵を開けた じいちゃんが、ふりむいた。
      yorn:normal|……お……。
      yorn:happy|……よく、帰ってきたなあ。
      tilda:happy|鍋にも 戸棚にも ちゃんと 書いたよ。じいちゃん、忘れたって これなら 探せるでしょ？`,
    hints:['家での 手伝いは、あとでもいい。','かごの中に、じいちゃんが 知っているものが あるかも。','「学院へ戻る」を 押そう。'],
    test:w=>w.F('leaveHome'),
    outro:`-|港へ戻る朝。父さんと 母さんが 名前を書いてくれた。
      @tag einar
      @tag greta
      einar:happy|今度は その手で、どんな魔法を 見せてくれるかな。`
  },{id:'x1',ph:'thaw',at:'lounge',goto:true,goal:w=>C.night(w)?'雪どけの自由時間　談話室の暖炉で 昼まで休める':'雪どけの自由時間　談話室の暖炉で 夜まで休める',
    intro:`-|三人が 学院に戻った夜。談話室には、あの 三つの星。
      -|オーケが 四人の印を ともした。少しおいて、七つ目の塔から 同じ形が 返ってきた。
      pupilB:happy|……きょうも、いるな。`,
    hints:['昼の中庭も、夜の塔の窓も 訪ねられるよ。','昼と夜を 行き来するなら、談話室の暖炉で 休もう。','寄り道を終えたら、談話室で「春休み前の最後の登校日へ」を押そう。'],
    test:w=>w.F('lastDay')
  },{id:'x1b',ph:'thaw',at:'lounge',goal:'オーケの腕に 名前を書こう',
    intro:`-|雪がゆるんで、軒から しずくが 落ちる。最後の点呼の前夜。
      pupilB:normal|なあ。このごろ、朝までもたなくてさ。今日は、おまえが 書いてくれよ。おまえの字なら、消えなさそうだから。`,
    hints:['オーケが ペンを 差し出している。','いつも 自分で書いてる場所だ。','「腕に名前を書く」を押そう。'],
    test:w=>w.F('wroteArm'),outro:`@cue writeArm
      fin:happy|最後の線、きみの札みたいに、手首まで。……おやすみ、オーケ。`
  }]});
  C.scene({id:'x2',ph:'spring',at:'class',title:'点呼',parts:[{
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
      pupilB:normal|……なあ。オーケって、だれだっけ。
      -|フィンが 手首までのばした 最後の線も、もう なかった。`,
    hints:['毛布の下にいたとき、どうやって 呼んだっけ。','最後の線が 紙の端までのびた、あの札。','名札帳の オーケを選んで、好きな言葉を 一度 唱えよう。'],
    test:w=>w.F('white_pupilB'),
    outro:`@cue tag_white
      -|フィンは、白くなった札を 握りしめた。
      odile:normal|モルテン先生。医務室へ 連絡を。
      @cue seat
      -|ニルスが オーケの隣に いすを引いた。
      nils:normal|……フィン。スープ、頼める？
      nils:brave|……今日は、ぼくが ここにいる。
      @cue tune
      lotta:sad|オー……ケ。
      -|談話室で 歌った節だった。オーケの指が、ほんの少し 動いた。
      morten:think|……砂丘にね、名前を 歌で残す人たちが いるんだ。
      fin:brave|その人たちに、会いに行こう。
      -|ロッタが 息を吸って、もう一度、同じ節で 呼んだ。
      @cue curtain`
  },{id:'xx',ph:'after',at:'class',goal:'春休み前の午後。自由に 歩こう',hints:['教室で オーケのそばに 座れる。塔の窓にも 会いに行けるよ。'],intro:`-|その日の午後。春休みが 始まるまで、もう少し 時間がある。`}]});
})(typeof window !== 'undefined' ? window : globalThis);
