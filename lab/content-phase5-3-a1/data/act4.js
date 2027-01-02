/* 名の塔　ふたつの灯りが迷ってる */
(function (root) {
  'use strict';
  const C = root.Ch2 || require('./ch2.js');
  C.scene({id:'e1',ph:'eve',at:'town',title:'市のしたく',parts:[{
    go:'冬至の前日。星を ソルベリの町へ届けよう',goal:'屋台に 星を飾ろう',test:()=>true,
    intro:`lotta:happy|そのまま持っててね。軒に ひっかけて……よしっ。明日の市は、ここが わたしたちの店じるし！
      lamper:happy|道しるべも 見ておくかい？　明日は 西口へ 家族を迎えに 行くんだろう。`
  },{at:'west',goto:true,goal:'西口の 道しるべを 覚えておこう',test:()=>true,
    intro:`lamper:normal|街道は ここで 曲がって、町へ 入る。氷の矢印 四つが、道しるべだよ。
      nils:think|……吹雪いたら、まっ白で 見えなくなりそう。
      lamper:calm|だから、そんな晩は わしが ランプを 持って 立つのさ。
      @cue letters
      @set read_marenletter
      fin:happy|父さんの絵だ。赤い帆布の そり！　トナカイが 引いてる。
      nils:happy|母さんのそりも、トナカイ。鈴が二つ。……明日の夕方、西口で会おう、だって。`
  },{at:'lounge',goto:true,goal:'明日の当番を 確かめよう',test:()=>true,
    intro:`pupilB:normal|あしたの 夜の当番、おれだからさ。市の片づけが 済んだら、寮の窓で 待ってるよ。
      fin:happy|じゃあ、あのランタン、窓辺に 置いとこう。
      -|ロッタは 明日の荷物に、あの ふたつきの器を 入れた。`
  }]});
  C.scene({id:'j1',ph:'solstice',at:'town',title:'忘れられた約束',parts:[{
    goto:true,goal:'冬至の市が 始まった！',test:()=>true,
    intro:`-|冬至の昼。三つの星の下で、焼きたてのパンが どんどん 売れていく。
      fin:wow|学院のほう、見て。まだ 昼なのに、塔が 出てる。
      lotta:brave|今日だよ！　お客の間の戸が 開く日！
      fin:happy|家族が 着くまで、まだ 時間がある。先に のぞいてこよう。夕方には 西口で お迎えだ。`
  },{at:'tw5',go:'お客の間へ。塔の五層が 開く日だ',goal:'紙を握っている 石の指を ほどこう',
    intro:`@cue halfpaper
      nils:think|紙の端が出てる。「お客の間」……あの部屋の名前だ。
      lotta:wow|手が……！　右と左で、別々に 動くよ！`,
    fight:'yubikiri',test:w=>w.F('f_yubikiri'),
    outro:`-:normal:開いた紙|お客の間　帰ってくる人のために
      @se open
      @cue blizzard
      -|よろい戸が開いた。夕方の街道に 吹雪。小さな灯りが 二つ、同じ道の上で 行ったり来たりしている。
      fin:wow|赤い帆布の そり。手綱を 持ってるの……父さん？
      nils:wow|鈴が 二つ。……母さんだ。
      lotta:brave|二台とも 止まった！　道しるべが 雪で見えないんだ。西口へ行こう！
      -|塔をおりて、学院から町へ 続く 屋根つきの道を 走った。`
  }]});
  C.scene({id:'j2',ph:'solstice',at:'west',title:'灯りが、道になる夜',hush:true,parts:[{
    goto:true,go:'町の西口へ。家族の 帰り道を 照らそう',goal:w=>'街道の矢印を、吹雪の中でも 見えるように　'+C.arrowsLit(w)+' / 4',
    intro:`lamper:normal|広場は こんなに 明るいのに……。街道の矢印が、四つとも 雪に まぎれちまった。
      nils:think|……鈴の音。近づいて、また 遠くなる。
      lamper:normal|ランプは 守ったぞ。こいつの光が 使えるかい？
      fin:think|矢印が ぜんぶ 見えれば、父さんたちも、ニルスの母さんも 帰ってこられる。
      lotta:brave|模型の村の窓、ぜんぶ つけたもんね。今度は、ほんものの道だよ！`,
    hints:w=>['氷の矢印は 四つ。どれか一つでも 暗いと、そこで 道に 迷ってしまう。',
      C.ARROWS.some(id=>w.s(id).hid)?'影になった矢印は、ノン・ニルで もどそう。':C.arrowsLit(w)?'光った矢印からも、次の矢印へ 光を 写せるよ。':'火だと 氷が とける。オーレのランプは、熱くない光。模型の村を 思い出して。',
      'ランプ → ミラ → 光を選ぶ。「どこへ」は 矢印を 一つずつでも、「まとめて」の アクでも。ルミも使える。'],
    test:w=>C.arrowsLit(w)===4,
    outro:`-|四つの矢印が、雪の中に 一本の道を 描いた。
      nils:wow|……鈴の音が、近づいてくる！
      @movie road 1
      einar:happy|フィン！　見えたぞ、おまえの灯り！
      @cue family
      -|手綱を 置いて、父さんが そりから 飛び降りた。母さんの 両手が、フィンの頬の雪を ぬぐった。
      @cue maren_run
      maren:happy|ニルス！
      nils:happy|……母さん。
      lamper:happy|今年の灯り番は、ずいぶん 頼もしいなあ。`
  }]});
  C.scene({id:'j3',ph:'solstice',at:'town',title:'父さんと母さんに見せたい魔法',parts:[{
    goto:true,goal:'家族に 見せたい魔法を 唱えよう',
    intro:`-|二台の そりを 連れて、市の星の下まで 戻ってきた。
      tilda:happy|にいちゃーん！　じいちゃんと 席 とっといたよ！
      einar:happy|お、手に まめが できてる。船大工みたいな 手に なってきたな。
      greta:happy|見せてくれるんでしょう？　学院で 覚えた魔法。`,
    hints:['好きなものに、自分の好きな魔法を。','迷ったら 卓の小さな星を 使おう。','ルフで 星を浮かせたり、ランプの光を ミラで 写したり。'],
    test:w=>w.F('shownMagic'),
    outro:`greta:happy|夏の終わりには、まさか この子の魔法を 見られるなんてねえ。
      tilda:happy|パンが来た！　にいちゃん、十七歳 おめでとう！
      greta:happy|帆の布で 縫ったの。高いところは、風が 冷たいでしょう。
      @give hofu
      maren:happy|ニルスにも。ほら、今年は あなたの分も。
      fin:wow|きみも、今日？
      nils:happy|……じゃあ、半分こだね。
      lotta:think|ねえ。あの空いてるいす……模型の村にも あったよね。
      yorn:normal|冬至の夜には、来られんかった人のぶんも 席をあけとくんじゃ。
      nils:think|……上の人、今日も ひとりだ。
      fin:brave|ぼくたちにも、できたね。灯り番。
      lotta:happy|じゃ、今日は交代！　おばちゃん、この器に スープ、もう一杯！
      fin:happy|オーケ、星を持って 寮に戻ったら、あの合図、頼むね。
      pupilB:happy|今夜は、おれからか。
      fin:brave|うん。ぼくたちが、塔の窓から 返すよ。
      fin:normal|父さん、母さん。今夜は 三人で、塔の窓にいる人に 会いに行くよ。
      greta:happy|じゃあ、朝、ここで 待ってる。みんなで じいちゃんの家に 帰ろう。`
  },{at:'court',goto:true,hush:w=>w.place==='court',goal:'中庭で ロッタか ニルスと 話して 塔へ',
    intro:`-|中庭で、校長が 古い紙を手に 待っていた。
      odile:think|……言いつけの続きが、やっと 読めた。「思い出せば、病ももどる」。
      odile:normal|なんの病か、何を 思い出すことなのか。そこは、どこにも 書いていない。……これを 聞いても、上るかい？
      -|三人は 立ち止まった。吹雪のむこうで、二台を見つけた あの窓が、今も光っている。
      lotta:worry|……こわいのは、こわいよ。でも あの人、こんな夜も ひとりで 灯りを 見てる。
      fin:think|ここで 何があったのか、知ってるとしたら、あの人です。会って、聞いてみたい。
      nils:normal|それに、待ってる間くらい、ぼくたちが 代われる。
      odile:normal|なら、三人一緒に。だれかの 様子が 変わったら、すぐ 呼ぶんだよ。
      @set warned`,
    hints:['町や学院で 支度してからでもいい。','支度が できたら、中庭で 仲間に 声をかけよう。','ロッタか ニルスに 話しかけて「三人で塔へ」を えらぼう。'],test:w=>w.F('depart')
  }]});
})(typeof window !== 'undefined' ? window : globalThis);
