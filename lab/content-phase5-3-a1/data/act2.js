/* 名の塔　なくしたもの、言えなかった言葉 */
(function (root) {
  'use strict';
  const C = root.Ch2 || require('./ch2.js');
  C.LOST=['lostsock','lostglove','lostcrown','lostflute','lostlens','losthammer','lostreel','lostspoon'];
  C.backs=w=>C.LOST.filter(i=>w.F('back_'+i)).length;
  C.vials={
    vialbread:{to:'pupilB',flag:'v_bread',voice:'寝たふりして、ぼくにも パンを一つ 残してくれたね。ありがとう。'},
    vialseven:{to:'lotta',flag:'v_seven',voice:'朝いちばんの 大声で、ぼくまで 寝ぼうしないで すんでるよ。ありがとう。'},
    vialsea:{to:'fin',flag:'v_sea',voice:'ぼくの「平民」に、いつも「アクセル」って 返してくれて。……ありがとう。'},
    vialhush:{to:'nils',flag:'v_hush',voice:'入学式の日。……これは、ぼくが じかに 渡す。'}
  };
  C.scene({id:'o1',ph:'night1',at:'lounge',title:'名前を聞く扉',parts:[{
    goal:'ゆうべの 塔のことを 聞いてみよう',test:()=>true,
    intro:`-|次の朝。
      @cue dutySheet
      fin:happy|オーケ、当番表に ランタン 描いたんだね。塔のほうのも 描こうよ。
      pupilB:normal|これ、おれたちの「ここにいるよ」だろ。……塔って、どこの？
      lotta:wow|えっ！　ゆうべ、いっしょに 見てたじゃない！
      nils:think|……リヴも、アクセルも 覚えてないんだ。校長先生に 聞いてみよう。`
  },{at:'hall',go:'大広間で 校長に 会おう',goal:'校長に ゆうべの話をしよう',test:()=>true,
    intro:`-|昼になっても 塔を覚えていたのは、三人と モルテン先生と 校長だけだった。
      odile:think|……七つ目の塔の 灯りが、きみたちの まねを？
      fin:brave|はい。上げたときも、下ろしたときも。ぼくたち、あの人に 会いに行きたいんです。
      odile:normal|「影を数えるな」は、うちに伝わる 言いつけでね。守らなかったら 何が起きるか、わたしにも 怖かった。
      odile:think|あの文箱の中に、続きが残っていないか、調べてみよう。
      fin:think|先生は、だれが あそこにいるか、ごぞんじですか？
      odile:normal|わたしは、あの塔に だれもいないと思っていた。……返事が あったのなら、確かめに行こう。`
  },{at:'court',goto:true,hush:true,goal:'塔の扉に さわって 三人で 名のろう',
    hints:['「もう一度」と 言ったのは、だれだろう。','三人とも そろってる。札のない子も 一緒に。','石の枠の 扉に さわって「三人で名のる」を えらぼう。'],
    intro:`@cue dusk
      -|日暮れ。昼間、噴水があったところに、石の枠の 扉が 立っていた。校長が 手を当てても、びくともしない。
      @cue door_night
      -:normal:塔の扉|……名前を。
      fin:brave|フィン！
      lotta:happy|ロッタ！
      nils:normal|……ニルス。
      -:normal:塔の扉|……もう一度。
      lotta:happy|ティルダちゃんの ひも、三本そろった！　ここ、重ねよう！`,
    test:w=>w.F('doorOpen'),
    outro:`-:normal:三人|フィン！　ロッタ！　ニルス！
      @se open
      -|三つの手形が 石の枠に 残った。いったん外に出て、もう一度。今度は そっと押すだけで 開いた。
      odile:normal|ここで 帰り道を 見ているよ。夕ごはんに 呼びに来た子と 一緒に もどるんだよ。
      odile:happy|会えたら 聞いておくれ。何か、足りないものはないか、と。`
  }]});
  C.scene({id:'o2',ph:'night1',at:'tw1',title:'なくしたもの',parts:[{
    goto:true,goal:'棚に並んだ 八つの影の 持ち主をあらわそう',
    hints:['棚の上。影だけあるのは、秋の塔と 同じだ。','一つずつでも 同じ性質で まとめてもいい。','「言葉で えらぶ」で ニル → ノン・ニル。'],
    intro:`nils:think|……棚に 影が八つ。上に乗ってるはずのものは、どこだろう。`,
    test:w=>C.LOST.every(id=>w.g(id)&&!w.s(id).hid),
    near:(w,c)=>C.isCast(c)?['fin','think','棚に残った影は、あと '+C.LOST.filter(id=>w.s(id).hid).length+'つだ。']:null,
    outro:`@cue shelf_color
      lotta:wow|笛、片眼鏡、花のスプーン……うわっ、左右の手袋だけ 飛びだした！`
  },{goal:'離ればなれの 手袋を 止めよう',fight:'katappo',test:w=>w.F('f_katappo')},
  {goal:'「オ」のくつ下を 送るか、かごに 入れよう',
    hints:['緑の大きな手袋は 別の品。くつ下の刺しゅうは「オ」。','くつ下に ヴェル。「どこへ」に 名札を置くと、つま先が 動くかも。','オーケの札へ 飛ばそう。あとで 手渡すなら、くつ下に さわって「かごに入れる」。'],
    intro:`nils:normal|片方だけの くつ下。はき口に「オ」って 縫ってある。
      fin:think|ヴェルの 行き先に、あの子の札を 置いてみようか。`,
    test:w=>w.F('packed')||w.F('sentSock'),
    outro:`@if sentSock
      @set back_lostsock
      -|くつ下が、つま先を ぴんと伸ばして、寮のほうへ 飛んでいった。
      @end
      @cue basket
      @set took
      -|花のスプーンを いちばん上に、かごに おさめた。
      -:normal:上の階から|……ありが……。`
  }]});
  C.scene({id:'o3',ph:'night1',at:'tw2',title:'二十六本のありがとう',parts:[{
    go:'声をたどって 塔の二層へ',goal:'びんから逃げた 声を つかまえよう',fight:'mogomogo',
    intro:`fin:wow|小びんが しゃべってる。金色の前髪の印だけで……二十六本！
      @cue thanks26
      axel:angry|見るなーーーーっ！！
      lotta:wow|アクセル！　朝は、塔のこと 忘れてたのに！
      axel:normal|暗くなったら 思い出したんだ。先生に、夕食に呼びにいくって……おい、そのふた！`,
    test:w=>w.F('f_mogomogo')
  },{hush:true,goal:'声を聞いて、言えなかった お礼を一つ 送ろう',
    intro:w=>w.F('voice_sent')?'':`axel:think|一本だけ……ふたが ゆるんでる。聞いてしまったなら、きみに 頼む。`,
    hints:['小びんの 声を聞いてみよう。','パンを残して 寝たふりをする子。朝に 大声で呼ぶ子。平民と呼ばれる子。','一つ選んで ヴェル。パンなら「どこへ」に オーケの名札を。'],
    test:w=>w.F('voice_sent'),
    outro:`axel:normal|あとは ぼくが 書いて渡す。二十六本とも、ぼくが 言いそびれた「ありがとう」だから。
      @set v_bread
      @set v_seven
      @set v_sea
      axel:think|でも、最後の一本は……ニルス、受け取れ。
      -:normal:びんの声|入学式の日。ロッタが きみの名前を 呼んだだろう。ぼくにも、ちゃんと聞こえていたんだ。きみの返事。
      -:normal:びんの声|……黙っていて、悪かった。ぼくの名前を 覚えていてくれて、ありがとう。
      nils:wow|……アクセル。
      axel:normal|なんだ。
      nils:happy|……どういたしまして。
      @set v_hush
      -|ニルスは 名札帳の空欄を 指でなぞって、閉じた。
      lotta:brave|三層の戸に、鍵穴が四つ。……よし、この金具の型、取れた！
      @set towermap
      @cue towermap
      axel:wow|しまった！　夕食に 呼びに来たんだった！　急げ！
      -|帰りぎわ、ニルスが 赤い革を巻いた ハンマーを ひょいと拾った。`
  }]});
  C.scene({id:'o4',ph:'night1',at:'lounge',title:'スープを三回あたためた',parts:[{
    goto:true,goal:'四人で 晩ごはん',test:()=>true,
    intro:`@if sentSock
      pupilB:happy|ほら。ちゃんと、届いたぞ。
      @else
      @set back_lostsock
      fin:happy|オーケ、はい。これ、きみの くつ下だろ。
      @end
      pupilB:normal|おまえら、おそい。スープ、三回 あっためたぞ。
      lotta:wow|まだ こっち見てないのに、なんで わかったの？
      pupilB:normal|廊下の最後で 走るのが ロッタ。戸の前で 靴の雪を落とすのが フィン。
      pupilB:normal|一度 通り過ぎて、二人の忘れものを 取りに戻るのが、ニルス。
      nils:normal|……きょうは、忘れてないよ。
      lotta:wow|あっ。ハンマー。
      nils:happy|……はい。
      pupilB:happy|ほらな。
      @cue soup
      fin:think|オーケ、腕の名前、最後の線が……。
      pupilB:normal|おれ、寝ぼけると 自分の名前が 出てこないんだ。前に 点呼で「パン」って 答えてさ。
      lotta:laugh|はいっ、パン君！
      pupilB:happy|だから 毎晩、ここに 書いて寝る。朝、手を上げたら、読んで 返事が できるだろ？
      pupilB:think|……いつも 朝まで くっきりなのに。もう、最後の線が 消えかけてる。
      -|書き足したオーケが 食卓に戻る。片づけながら、ロッタが 四つの音を 口ずさんだ。
      @if ch1:music
      -|秋に直した オルゴールも、同じ節で 歌いだした。
      @end
      @cue tune
      nils:think|塔の窓、まだ明るい。……上の人は、いつ寝るんだろう。
      -|ロッタが ふたつきの器を、一つ 余分に出した。
      lotta:normal|この器なら、上まで 運んでも 冷めないかな。`
  }]});
})(typeof window !== 'undefined' ? window : globalThis);
