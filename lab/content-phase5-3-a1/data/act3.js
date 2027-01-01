/* 名の塔　放課後、灯りを借りる */
(function (root) {
  'use strict';
  const C = root.Ch2 || require('./ch2.js');
  C.HOMES=Array.from({length:9},(_,i)=>'house'+(i+1));
  C.stars=['star1','star2','star3'];
  // 授業の品物と、市の当番で預かった星だけ。持ち主を探す忘れ物は含めない。
  // 習いたての一冊。途中から再開した前の記録には、借りた本の話がない。
  C.pale=w=>w.step==='m1'&&!!w.F('paleAsk')&&!w.F('pale2');
  C.belongings=(w,k)=>C.lesson(w)?C.clothes(w,k):
    w.place==='class'&&w.step==='m1'&&k==='fin'&&w.has(k)&&!w.F('stars')?C.stars.map(id=>w.g(id)).filter(Boolean):[];
  C.scene({id:'m1',ph:'errand',at:'class',title:'火を使わずに、星を光らせる',parts:[{
    go:'放課後、教室で 市の飾りを 作ろう',
    goal:w=>C.pale(w)?'うすれた本に 見出しの字を 返そう':w.F('starLit')?'星の どれかに さわって 三つとも 仕上げよう':'火を使わずに 紙の星を 光らせよう',
    intro:`-|アクセルの お礼の手紙で 中庭が もちきりだったのは、もう 数日前。放課後の教室は、静かだった。
      lotta:happy|鍵、四つとも できたよ！　おじさんの 炉で、あの型から 打ったの。……フィン、市の星を 三つ あずかって。仕上げは いっしょにね！
      nils:think|リブラに 借りた本……見出しの 一字だけ、うすくて 読めない。紙は 貼れても、字は 書きたせないんだって。
      fin:wow|この窓にも……寮の霜、噴水の氷と 同じ字。どれにも、向こうの灯りが 写ってる。
      @set inkMira
      @word mira
      fin:think|ミラ。写す。……同じ字が どこかに 残ってたら、本に 返せるかな。
      @set paleAsk`,
    hints:w=>C.pale(w)?['さし絵を 見て。うすれたのは、なんの字だろう。','その字は、この教室の どこかに まだ 残っている。光らせるだけでは、字は もどらない。','読書ランプ → ミラ → うすれた本。'] :
      w.F('starLit')?['三つの星を どんなふうに 飾りたい？','光る星を ふやしても、ルフで 浮かせてもいい。今のままでも 仕上げられるよ。','左、中央、右。どの星に さわっても「三つの星を仕上げる」を えらべるよ。'] :
      ['紙は燃える。ほしいのは、明るさだけだね。','「どれを」は 明るいもの。三つまとめるなら、フィンの札の「持ち物」も使える。','読書ランプ → ミラ → 紙の星へ。ルミで直接でも。浮く高さも 写せるよ。'],
    coach:{title:'字を写す',demo:[{who:{id:'readLamp'},words:'mira',letter:'lumi',to:{id:'star1'}}],lines:['写せる字が一つなら、そのまま行き先へ。','星に 写しても、ランプの字は 残る。']},
    test:w=>w.F('stars'),
    near:(w,c)=>{
      if(!C.pale(w)||!C.isCast(c)||!C.hitBy(c,'pale2'))return null;
      if(c.letter)return ['nils','think','……さし絵は、ランプ。その字とは、ちがうみたい。'];
      return w.s('pale2').light?['nils','think','明るくは なった。……でも、字は うすいまま。同じ字、どこかに ないかな。']:null;
    },
    outro:`lotta:brave|そのまま、そのまま！　針金で 高さを 合わせて……灯芯は これくらい。
      -|魔法が とけても、三つの星は 選んだとおり。市の飾りが できた。
      nils:happy|……鍵、試しに行こう。あの窓まで、あと何階かな。`
  }]});
  const sorted=w=>[1,2,3,4].map(i=>w.g('bell'+i)).sort((a,b)=>a.x-b.x);
  C.scene({id:'q1',ph:'night2',at:'tw3',title:'歌われなくなった歌',parts:[{
    go:'ロッタの鍵で 名の塔の三層へ',goal:'段の順に 四つの鐘を 低くしよう',
    intro:`@se open
      lotta:happy|四つめも ぴったり！　……あ、階段が 鐘に つながってる！
      nils:think|四つ目までは、段が 上がるほど 印が厚い。五つ目だけ、すりきれてる。
      fin:think|同じ大きさの 鐘なのに、音の低さが ちがう。……中に、水が 入ってる？`,
    hints:['階段に沿って、左から 順番に 低く。','水が 多い鐘ほど、音が低い。足すか 減らすか。鐘を 入れ替えてもいい。','左から 水を 0、1、2、3 に。アクで一つ足し、ノン・アクで一つ減らす。'],
    test:w=>sorted(w).every((e,i,a)=>!e.s.ice&&!e.s.hid&&(!i||C.pitch(e)>C.pitch(a[i-1]))),
    near:(w,c)=>C.isCast(c)?['lotta','think',sorted(w).some(e=>e.s.hid)?'あれ、鐘が 足りない！　影だけのところ、見える？':sorted(w).some(e=>e.s.ice)?'凍ってると 鳴らないよ！':'耳で たどってみて。途中で 音が 高くなってるとこがある。']:null,
    outro:`@cue bells4
      fin:wow|あの夜、スープを飲んだときの 歌だ！
      @cue lotta_fifth
      lotta:happy|……あれ、続きまで 歌えた。五つ目も 光ったよ。
      @set vitaOpen
      nils:wow|上！　つららに つかまってたのが、離れた！`
  },{goal:'コウモリを しずめよう',fight:'tsurara',test:w=>w.F('f_tsurara')}]});
  C.scene({id:'q2',ph:'night2',at:'tw4',title:'灯りのない村',parts:[{
    go:'階段の先、四層の村へ',goal:w=>'九軒の窓に 灯りを　'+C.HOMES.filter(id=>w.s(id).light).length+' / 9',
    intro:`lotta:happy|見て、机の上に 村がある！　わたし、あの赤い屋根の家がいい！
      nils:happy|……じゃあ、ぼく、となり。
      fin:think|窓が暗いところで 道が切れてる。灯ってるのは、あの ろうそく 一本だけだ。`,
    hints:['家に油皿はない。紙の星に 借りたものは？','一軒ずつでも、「どこへ」の「まとめて」で 一度にでも。','ろうそく → ミラ → 光を選ぶ。「まとめて」の条件を ノン・イグに。ルミも使える。'],
    test:w=>C.HOMES.every(id=>w.s(id).light&&!w.s(id).hid),
    outro:`@set village_lit
      @cue village_lit
      -|灯りが 道を走った。小さな窓のむこうに、湯気の立つ 食卓が 九つ。
      nils:think|どの家にも、だれも 座ってないいすが 一つ……。
      lotta:wow|あっ、カラス！　光る字を つついてる！`
  }]});
  C.scene({id:'q3',ph:'night2',at:'tw4',title:'光を集めるカラス',parts:[{
    goal:'光を集める カラスを 止めよう',fight:'karasu',test:w=>w.F('f_karasu')
  },{id:'q4',at:'landing',
    goto:true,goal:'鏡にしかない 杖を 本物にしよう',
    intro:`-|カラスを追って 階段を上がると、踊り場に 古い鏡があった。
      nils:think|鏡には 杖が立ってる。……こっちには 何もないのに。`,
    hints:['魔法でできた 写しには 字がついている。','ミラを打ち消すと、写しだけのものは どうなるだろう。','踊り場の鏡に ノン・ミラ。'],
    test:w=>w.s('oldmirror').real||w.F('staff_real'),
    outro:`@cue staff_real
      @give kage
      fin:think|星が彫ってある。先っぽが、ちょっと欠けてる。
      -:normal:五層の戸の 札|「冬至に、お客の間を あけます」
      lotta:happy|断面図に 書いておこう。冬至の前の日は、市に 星を届けに行く日！
      @set notice5`
  }]});
})(typeof window !== 'undefined' ? window : globalThis);
