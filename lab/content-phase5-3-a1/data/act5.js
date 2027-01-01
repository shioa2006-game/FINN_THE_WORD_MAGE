/* 名の塔　灯り番の休み時間 */
(function (root) {
  'use strict';
  const C = root.Ch2 || require('./ch2.js');
  C.scene({id:'j4',ph:'solstice',at:'court',title:'名札帳の空欄',parts:[{
    goal:'ニルスの姿を 戻そう',
    intro:`fin:think|上の人にも、名前を 書いてもらえるかな。
      lotta:happy|あれ、ニルスの、まだだったね。今、書いてよ！
      @cue sleeve
      -|ペン先が 空欄の上で止まった。袖口から、指が 透けていく。
      nils:think|……渡したら、あした、これ、だれのだっけって 聞かれるかも。
      @set hiding
      @st nils hid 1
      @cue sleeveEnd
      -|雪に 足跡が 二歩だけ。フィンの すぐとなりで 止まった。
      lotta:sad|……ごめん。急がせたね。
      nils:normal|……ねえ。今、ぼくの札がなくても、ぼくのこと、見つけられる？`,
    hints:['二歩の足跡。秋に結んだ 仲間の印は、消えてない。','「どれを」で 仲間の字と 隠れたものの字を 重ねよう。','アミ・ニル → ノン・ニル。足跡の上に 直接かけてもいい。'],
    test:(w,c)=>C.hitBy(c,'nils')&&!w.s('nils').hid,
    near:(w,c)=>C.isCast(c)?['nils','think','……ここに いるよ。いつもと 同じとこ。']:null,
    outro:`lotta:happy|明日の朝、わたしが 一番に 呼ぶよ。
      nils:happy|……毎朝、呼んでるよ。
      lotta:laugh|じゃ、明日も！
      nils:happy|……札がなくても、見つけてくれた。フィン、ペン、貸して。
      @cue nils_tag
      -|ニルスが 自分で名前を書いて、空けてあった欄に とじた。
      @tag nils
      @cue chest
      nils:think|……あの人にも、名前を呼んでくれる人、いるのかな。`
  }]});
  C.scene({id:'j5',ph:'solstice',at:'tw5',title:'だれも来ない部屋',parts:[{
    go:'三人で 名の塔の五層へ もどろう',goal:'五層の中に 隠れている部屋を あらわそう',
    intro:`fin:think|「お客の間　帰ってくる人のために」。なのに、お茶の一つも ないね。
      nils:think|あの壁、継ぎ目のところ、影が 二重になってる。`,
    hints:['まだ ここには 見えていないものがある。','壁の継ぎ目の 影を しらべよう。','ニルで 選んで ノン・ニル。'],
    test:w=>w.g('wall5')&&!w.s('wall5').hid,
    outro:`@cue room6`
  },{at:'tw6',goto:true,goal:'来客帳に さわって 三人で 名前を 書こう',
    intro:`lotta:wow|いすが 七つ、茶わんが 七つ！　同じ部屋に 隠れてたんだ！
      -|来客帳の最初のページ。六つの塔の印の下に、もう一行。
      -:normal:来客帳|名の塔　　帰り道の灯り　　　　名前　＿＿＿＿＿＿
      fin:think|この欠けた星、杖と 同じだ。`,
    hints:['ぼくたちが、今日のお客だ。','銀の留め金が ついた 帳面に、名前を 書くところが ある。','「来客の帳面」に さわって「三人で署名する」を えらぼう。'],
    test:w=>w.F('signed'),
    outro:`@st guestbook signed 1
      @cue clasp
      -|三人が 名前を書いた。最後に ニルスが 札をかざすと、銀の留め金に 字と重なって 顔が映った。
      -:normal:名の塔|ニルス。
      nils:happy|……はい。
      lotta:happy|今度は、一度で 呼んだね。
      fin:happy|上の階に 灯りがもれたよ。スープ、あったかいうちに 届けよう。`
  }]});
  C.scene({id:'j6',ph:'solstice',at:'tw7',title:'大鏡',parts:[{
    go:'頂上へ。七層の窓に スープを届けよう',goal:'大鏡が 写す番に 注意しよう',
    intro:`nils:think|鏡の中で、ぼくたちの 杖が 動いてる。一拍おくれて……！
      fin:brave|写す番に受けた魔法を、次に 返してくるんだ。`,
    fight:'kagami',test:w=>w.F('f_kagami')
  },{goal:'大鏡に ニルスを 映そう',
    intro:`-|鏡にいるのは、フィンと ロッタだけ。縁に、来客帳と 同じ銀の留め金が 光った。
      nils:normal|……フィン。ぼくも、うつして。`,
    hints:['来客帳に 顔が映ったのは、何を かざしたとき？','今夜、ニルスが 自分で書いてくれたものが ある。','名札帳の ニルス → ミラ → 名前 → 大鏡。'],
    test:w=>w.F('mirror3'),
    near:(w,c)=>{
      if(!C.isCast(c))return null;
      const mirror=c.R.filter(r=>r.e.id==='greatmirror');
      if(mirror.some(r=>r.ev==='warm'&&r.tok.w==='ami'))return ['','normal',w.s('greatmirror').dim?'暗い鏡に ハートが浮かんだ。ニルスの顔は まだ見えない。':'鏡に ハートが浮かんだ。映っているのは、まだ 二人だ。'];
      if(mirror.some(r=>r.ev==='copy'||r.ev==='renew')){
        if(c.letter==='ami')return ['nils','think','……気持ちは 写ったね。ぼくが 書いた字は、どこにあったっけ。'];
        if(c.letter==='name')return ['nils','normal','……その子の名前、きれいだね。ぼくのも、そこに ある？'];
        return ['nils','think','……字は 写った。でも、来客帳に 書いたのは……。'];
      }
      return ['nils','normal',c.letter==='nil'?'……それは、ぼくを 隠す字だね。':'……ぼくの字で、書いたほう。'];
    },
    outro:`@cue mirror3
      lotta:laugh|あっはは！　ニルス、寝ぐせ！
      -|銀色の髪が ぴょんと はねている。三人が笑うと、鏡の中の三人も 笑った。奥に 窓が見えた。`
  }]});
  C.scene({id:'j7',ph:'solstice',at:'tw7',title:'影の人の、最初の冬',parts:[{
    goal:w=>'寮の窓に「'+C.shape(w.F('signal'))+'」を 返そう',
    intro:`-|欠けた星の 留め金が光った。窓の そばに、女の人の影が 立っていた。
      @if !staffWorn
      -|荷物の中でも 星が光った。フィンは 影ぼうしの杖を 取り出した。
      @end
      kagebito:normal:女性|あら。わたしの杖。……まだ、折れてない？
      fin:think|……お返ししますか？
      kagebito:happy:女性|ううん。まだ、あなたが 使っていて。
      fin:think|この学院を 建てたのは、七人だったんですか。
      kagebito:normal:女性|ええ。六人が、あの六つの塔を 建てて。わたしが、ここを。
      @set master
      kagebito:normal:名の塔の主|学院ができた年の 冬ね。七人で、あそこまで 雪かきに行ったの。
      kagebito:happy:名の塔の主|帰りに吹雪いて、六人とも 道に迷った。自分で建てた学校が、見つからないのよ。
      lotta:wow|六人とも！？
      kagebito:happy:名の塔の主|ふふ。わたしは 先に帰ってたから、この窓に ランプを置いたの。そしたらね……。
      kagebito:normal:名の塔の主|雪の中から、灯りが六つ、ひとつずつ、こっちへ 曲がってきたの。
      fin:think|……赤い帆布と、鈴のそりみたいに。
      kagebito:normal:名の塔の主|それから何年かはね。最後のひとりが帰ったら、灯りを消して、わたしも 食堂に行ったわ。
      nils:think|……今は？
      kagebito:normal:名の塔の主|三百年ほど前、わたしの名前も、この塔も 隠れたの。ここに残ったのは、この影だけ。
      kagebito:normal:名の塔の主|まだ、帰ってきていない人たちがいるの。いつ帰るか、わからないでしょう？
      fin:think|……だから、毎晩。
      kagebito:happy:名の塔の主|うん。もし、それが今夜だったら、困るもの。
      fin:think|どうして、名前まで 隠れたんですか？　学院に、「思い出せば、病ももどる」って 言いつけが……。
      kagebito:normal:名の塔の主|……そこは、まだ、うまく 言えないの。
      -|名前を 言おうとする唇が動いた。音が出ない。紙にも 何も残らない。フィンは 名札帳を そっと閉じた。
      nils:normal|……寮の窓、見えますか？
      kagebito:happy:名の塔の主|ええ。あの晩、月だけにしたの、だあれ？
      @cue shadow
      kagebito:normal:名の塔の主|いつもは、こうやって、わたしの影で お返事するの。
      lotta:happy|じゃあ、今夜は こっち、座ってて！
      -|道の灯りは そのままに、三人で 小戸をおろした。遠い寮の窓に、四人の印。オーケだ。`,
    hints:w=>['寮から見たときと 左右が逆。雪に映った 形を見よう。','寮と同じ イグでも、小戸を上げても、光を借りてもいい。余分なところは 閉じよう。','「'+C.shape(w.F('signal'))+'」だけに ルフ。ノン・ルフで閉じる。光の写しは ノン・ミラでも消せる。'],
    test:w=>C.lights(w)===w.F('signal'),
    near:(w,c)=>{
      if(!C.isCast(c))return null;
      const now=C.lights(w), want=w.F('signal'), extra=now&~want, lack=want&~now;
      return !now?['lotta','think','三つとも 暗いよ。寮のときみたいに、一つ ともしてみよう。']:
        extra&&lack?['nils','think','……左右が 逆に なってるのかも。雪の上の 形で たしかめよう。']:
        extra?['lotta','think','オーケ、型を 掲げ直してる！　いらない光が あるかな？']:
        ['lotta','happy','もうちょっと。点いたところは、わたしが 押さえとく！'];
    },
    outro:`@set answered
      -|オーケが 両手を振った。足もとには、市から 持ち帰った 三つの星。
      @cue wick`
  },{goal:'今夜は 三人が 灯り番',test:()=>true,
    intro:`fin:normal|校長先生が、何か、足りないものは ありませんか、って。
      kagebito:happy:名の塔の主|そうねえ。……話し相手を、三人。
      @cue shift
      -|ロッタが ふたを取り、ニルスが いすを引いた。フィンは 窓に立った。スープの湯気が、背もたれの 影を通り抜ける。
      kagebito:normal:名の塔の主|……あったかい。
      lotta:wow|まだ、ひとくちも 飲んでないよ？
      kagebito:happy:名の塔の主|うん。……こっちを向いて 座ると、みんなの顔が 見えるのね。
      @set dawn
      @cue sunrise
      nils:normal|……つぎ、ぼくの番だから。
      -|夜が明けるまで 三人で交代した。窓の大きな灯りは、一度も 消えなかった。
      fin:happy|いす、ここに 置いていきます。また、来てもいいですか？
      kagebito:happy:名の塔の主|……あしたも、窓、見てるから。`
  }]});
})(typeof window !== 'undefined' ? window : globalThis);
