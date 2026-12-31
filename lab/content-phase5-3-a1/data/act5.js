/* 五　冬至の夜（j1〜j7） */
(function (root) {
  'use strict';
  const C = root.Ch2 || (typeof require !== 'undefined' && require('./ch2.js'));
  C.scene({ id: 'j1', ph: 'eve', at: 'tw5', title: 'わすれられた約束', cap: 16, parts: [{
    go: '冬至の夕方、塔の 五層へ のぼる', confirm: '冬至の夕方に なります。夜が明けるまで、学院へは もどれません。', goal: 'つくえの上の 紙を 読む', hints: ['まるい つくえの上に、紙が ある。'],
    intro: `
      -|冬至の夕方。市が にぎわうのは、日が 暮れてから。……もう一層だけ、のぼる 時間が ある。
      lotta:happy|まるい つくえ！ いすが……七つ！
      fin:think|六つには、塔の しるし。……一つだけ、なにも ない。
      nils:think|……紙が、ある。半分だけ。`,
    test: w => w.F('read_halfpaper'),
    outro: `
      @cue halfpaper
      -|「わすれても、お客の間だけは、あけておくこと」……その先は、やぶれて ない。
      lotta:think|すみっこに、紙の虫の 落書き。……まんなかの字、まるく にじんでる。
      fin:calm|（……雨の しずくじゃ ない。これは）
      @tag room` }, {
    goal: '石の両手を、ほどいてあげる', fight: 'yubikiri',
    hints: ['右手は 三人へ、左手は 一人へ。大技の番が、ずれている。', '小指が つながっている。片方に うつした字は、もう片方へも うつる。', '力が 半分を切ると、「部屋の名を 告げる」が 出る。紙に 書いてあった、あの名だ。'],
    intro: `
      -|つくえの上の 石の彫りものが、うごいた。大きな 右手と 左手。小指を、からめたまま。
      nils:worry|……ゆびきり、してる。
      lotta:brave|通して くれないみたい！`,
    test: w => w.F('f_yubikiri'),
    outro: `
      @if c_yubikiri
      -|「お客の間」。その名を 聞くと、石の小指が、そっと ほどけた。
      @else
      -|石の小指が、つかれたように ほどけた。フィンは 小さな声で、「お客の間」と 言ってあげた。
      @end
      nils:calm|……もう いいよって、だれも 言って あげなかったんだ。
      -|ひらいた手が、窓の よろい戸を そっと 押した。` }] });

  C.scene({ id: 'j2', ph: 'solstice', at: 'tw5', title: '町が、返事をする', cap: 18, parts: [{
    stay: 1, goal: '町に、灯りを とどける',
    hints: ['地図に、町の絵が ある。絵の下には、名札が。', '名前で呼べば、遠くても とどく。まっくらな町に、いるものは？', '地図の「ソルベリの町」に、『イグ』。'],
    intro: `
      @cue blizzard
      -|窓の外は、まっしろだった。いつのまにか、吹雪に なっている。
      lotta:worry|……ねえ、下。街道に、灯りが 二つ。
      fin:worry|おなじ所を まわってる。……あの荷車。うちのだ。
      nils:worry|……もう一つは、母さんの そり。
      lotta:worry|町の街灯が、見えないんだ。雪で、消えちゃってる！
      fin:worry|走っても……間に合わない。
      @map
      -|ニルスが 地図を ひらいた。町の絵に、そっと 指を 置く。
      nils:think|……町にも、名前、あるよね。
      @if far_town
      fin:think|（まえに 呼んだ時は、灯りが ともった。……今夜も、とどけ）
      @end`,
    test: (w, c) => C.townLit(c),
    near: (w, c) => { if (!C.isCast(c) || !c.who) return null; if (c.who.name === 'lamper') return ['lotta', 'think', 'オーレさんに、とどいた！ ……でも、灯りは まだ。灯りの 言葉か、目の さめる 言葉なら？'];
      if (c.who.place !== 'town' && !(c.to && c.to.place === 'town')) return null; return c.letter === 'nil' || c.words.some(t => t.w === 'nil' && !t.neg) ? ['nils', 'brave', '（フィンの手を おさえて）……それは、だめ。……なんでか、わかんないけど。だめ。'] : ['fin', 'think', '（とどいた。……でも、いま いるのは 灯りだ）']; },
    outro: `
      @cue town_lights
      -|ぽつん。
      -|一つ。また 一つ。吹雪の底で、町じゅうの 灯りが ともっていく。
      lotta:wow|町が……返事、した！
      -|迷っていた 二つの灯りが、まっすぐに 動きだした。
      nils:smile|……うん。こっちだよ。
      fin:brave|行こう！` }] });

  C.scene({ id: 'j3', ph: 'solstice', at: 'town', title: '冬至の市', cap: 34, parts: [{
    goal: w => '家族と 話す' + (w.F('tk_maren') ? '' : '　・マーレンさん') + (w.F('tk_yorn') ? '' : '　・じいちゃん'), hints: ['ニルスの母さんは、ニルスの そばに いる。', 'じいちゃんと ティルダは、広場の 右のほうに いる。'],
    intro: `
      @cue market
      -|冬至の市。一年で いちばん、人の多い夜。どの屋台からも、湯気が のぼっている。
      greta:cry|フィン！ ……あはは、いやだ、もう！ 背が のびてる！
      einar:calm|……まめが、できたな。
      -|父さんは、フィンの手を ひっくり返して、それだけ 言った。父さんの手は、その三倍 かたい。
      greta:laugh|これでも、よろこんでるのよ、この人。
      fin:smile|……うん。知ってる。
      -|そのとき、人ごみの むこうから、紺の 外とうの人が 走ってきた。
      @cue maren_run
      -|何十人もの 人の なかを、まよわず、まっすぐに。……ニルスの まえで、止まった。
      maren:cry|……いた。ニルス。
      nils:shy|……母さん。`,
    talks: {
      maren: { set: 'tk_maren', txt: `
        maren:smile|フィンくんと、ロッタちゃんね。いつも、手紙に 書いてあるの。
        lotta:happy|きょう、フィンの 誕生日なんです！ 十七！
        maren:wow|あら、フィンくんも？ ……うちの子も、今日なのよ。
        nils:calm|……ぐうぜんだね。
        -|そばで 聞いていた じいちゃんの手が、少し 止まった。
        maren:normal|名札？ ええ、よろこんで。……ニルスには、いつものを もう一枚ね。
        @tag maren
        @set help_maren` },
      yorn: { set: 'tk_yorn', txt: `
        yorn:happy|名前か。書けるとも。……ほれ。
        -|「フィンの　じい」。そこまで 書いて、じいちゃんは 首を かしげた。
        tilda:calm|（小さな声で）……ヨルン、だよ。
        yorn:laugh|おお、そうじゃった。ヨルンじゃ。ほっほ。
        @tag yorn
        tilda:happy|わたしのも あげる！ ね、字、うまくなったでしょ！
        @tag tilda` } },
    test: w => w.F('tk_maren') && w.F('tk_yorn'),
    outro: `
      greta:happy|はい、誕生日。父さんと 二人で ぬったの。船の 帆の布よ！
      @give hofu
      einar:shy|……海の 水も、とおさん。
      lotta:laugh|においまで 海だー！` }, {
    goal: '市を まわって、空いている席の となりに すわる', hints: ['どの卓にも 一つ、だれも すわらない席が ある。', '広場の まん中。灯りの 置いてある いす。……すわると、市の夜は おわりに むかう。'],
    confirm: '市を もう少し まわりますか。すわると、話が 先へ 進みます。',
    test: (w, c) => c.kind === 'talk' && c.who === 'feastseat',
    outro: `
      fin:think|オーレさん。この席……だれか、来るんですか。
      lamper:calm|来られなかった人の 席さ。灯りと、おなじだよ。だれかの『帰ってこい』なんだ。
      -|三人は、空いた席の となりに すわった。スープの湯気が、四人ぶん のぼっていた。` }] });

  C.asks.j4 = { by: '', need: 1, opts: [
    { k: 'lotta', t: 'ロッタに 聞く', txt: 'lotta:worry|こわくないって 言ったら、うそだよ。……でも あの灯り、ずーっと ついてるんだよね。' },
    { k: 'nils', t: 'ニルスに 聞く', txt: 'nils:think|……（塔のある ほうを、見ている）' },
    { k: 'fin', t: 'ひとりで 考える', txt: 'fin:think|（知らないままなら、だれも こまらない。……ほんとうに、そうかな）' }] };
  C.scene({ id: 'j4', ph: 'solstice', at: 'town', title: 'もどるもの', cap: 18, parts: [{
    goal: 'どうするか、三人で 決める', hints: ['だれの 話から 聞いても いい。'],
    intro: `
      -|空いた席の むかいに、だれかが すわった。校長先生だった。
      odile:sad|祝いの夜に、すまない。……分かったことを、話しに来た。
      odile:normal|わたしの家は 三百年、「影を 数えるな」と 言いつたえてきた。数えるのを やめた朝、古い文箱を あけた。
      odile:sad|言いつけには、つづきが あった。
      -|「思い出せば、病も もどる」。
      lotta:worry|病って……なんの？
      odile:calm|書いていない。……だから、わたしは 命じない。きみたちが 決めなさい。
      fin:worry|（……）どうする？
      @ask j4`,
    test: w => w.F('asked_j4'),
    outro: `
      nils:calm|……でも、上に、ひとりで いるんだ。
      -|だれも、なにも 言わなかった。ロッタが 立って、ふたりの 手を ひいた。
      odile:calm|……三人で、帰りなさい。こんども、待っている。` }] });

  C.scene({ id: 'j5', ph: 'solstice', at: 'tw5', title: 'だれも来ない部屋', cap: 22, parts: [{
    go: '夜の塔へ もどる', goal: 'ないはずの部屋を、あらわす',
    hints: ['五層の 上に、もう一つ。塔の形を 書いた時、すきまが あった。', '名前が 分かっていれば、見えなくても とどく。', '「どれを」に「お客の間」。「どうする」は、すきな言葉で いい。'],
    intro: `
      @cue door_welcome
      towerdoor:happy:塔の扉|「ニルス。おはいり」
      nils:wow|……いま、先に 言った。
      -|五層。この上は、もう 灯りの窓の はず。……それなのに、天井が ずいぶん 高い。
      fin:think|五つ目と 七つ目の、あいだ。……紙に 書いてあった部屋って。`,
    test: (w, c) => C.isCast(c) && c.who && (c.who.name === 'room' || c.who.gap && (c.words || []).some(t => t.w === 'nil' && t.neg)),
    near: (w, c) => C.isCast(c) ? ['lotta', 'think', '天井に むかって 言っても、返事 ないね。……名前、なんだっけ？'] : null,
    outro: `
      @cue room6
      -|床が、壁が、暖炉が、呼ばれた順に あらわれた。` }, {
    at: 'tw6', goto: 'tw6', goal: '来客の帳面に、名前を 書く', hints: ['まるい つくえの そばに、ひらいた帳面が ある。'],
    intro: `
      -|茶わんが、七つ。……お茶から、まだ 湯気が 立っている。
      lotta:wow|いま いれた みたい。……だれか、いる？
      nils:calm|……いない。ずっと、来てないんだ。だれも。
      @heal
      -|三人は 少しだけ、火に あたった。ここには、三百年ぶん 時間が とどいていないらしい。`,
    test: w => w.F('read_guestbook'),
    outro: `
      -|ロッタが 大きく、フィンが その下に 書いた。ペンを わたされて、ニルスは 長いこと 考えていた。
      -|それから、ゆっくり 書いた。「ニルス」。
      @cue nils_tag
      -|うつむいた ニルスの、胸の札。「ニル」の字の 下に、もう一つ、にじんだ 字が あった。
      fin:blank|（……読めない。なんの字だろう）
      nils:think|……どうしたの？
      fin:calm|ううん。……なんでもない。
      -|ニルスは おなじペンで、小さな紙に、もう一枚 書いた。
      nils:shy|……これ。持ってて、くれる？
      @tag nils
      lotta:happy|うん！ フィン、なくしたら 怒るからね！
      @wait 500
      kagebito:calm:？？？|「あいてるの？ ……その とびら、わたしには あけられないの」` }] });

  C.scene({ id: 'j6', ph: 'solstice', at: 'tw7', title: '鏡', cap: 30, parts: [{
    go: '声のした、上の扉へ', goal: '鏡の むこうの 灯りへ、近づく', fight: 'kagami',
    hints: ['鏡は、フィンの言葉を 写して、つぎの番に 返してくる。', '写される番には、返ってきても いたくない言葉を。『サナ』を 写させると……。', '返ってくる前に、鏡に『ノン・ミラ』。写した言葉が 消える。だれかが 写されたら、その人の 名札で 呼ぶ。'],
    intro: `
      @cue tower7
      -|窓に、灯りが 一つ。その前に、影だけの 女の人が 立っていた。
      lotta:brave|あの！ わたしたち——
      -|大きな鏡が、くるりと まわった。灯りと 人を かばうように、三人の まえに 立ちふさがる。
      fin:wow|……ぼくの 言葉を、写してる！`,
    test: w => w.F('f_kagami'),
    outro: `
      -|鏡は、もう 打ちかかって こなかった。ロッタと、フィンが うつっている。……その となりだけ、だれも いない。
      nils:calm|……ぼくも、うつして。` }, {
    goal: '鏡に、三人 そろって うつる',
    hints: ['ニルスだけが、鏡に うつっていない。', 'ニルスは さっき、名札を くれた。写せる字は、二つ ある。', '「どれを」に ニルスの名札、「どうする」に ミラ、写す字は「名前」、「どこへ」に 大鏡。'],
    test: w => w.F('mirror3'),
    near: (w, c) => c.kind === 'cast' && c.letter === 'nil' ? ['nils', 'blank', '（鏡が、まっくらに なった）……これじゃ、いないのと おなじだ。もう一回。'] : c.kind === 'cast' && c.who && c.who.name && c.who.name !== 'nils' ? ['lotta', 'think', 'その名前は、もう うつってる。……いないのは、ひとりだけ。'] : null,
    outro: `
      @cue mirror3
      -|銀の髪の 男の子が、鏡の中に 立っていた。
      -|ロッタと、フィンと、ニルス。三人、ならんで。
      nils:wow|……ぼくだ。
      lotta:laugh|ニルス、髪 はねてるよ！
      @cue mirror_song
      -|鏡が、しゃりん、と わらった。どこからか、かすかに 曲が ながれる。
      lotta:think|……やっぱり この歌、知ってる気が する。
      @cue shadow_face
      -|鏡の光が、窓べを てらした。影の人の 顔が、ひと呼吸だけ 見えた。` }] });

  C.scene({ id: 'j7', ph: 'solstice', at: 'tw7', title: '灯りのぬし', cap: 30, parts: [{
    goal: '影の人に、名札帳の 白いページを ひらいて 見せる', hints: ['影の人に 話しかける。', '名前を 聞くときは、本人に 書いてもらう。宿題と、おなじだ。'],
    intro: `
      lotta:happy|ロッタです！ こっちが フィンで、こっちが……。
      nils:shy|……ニルス、です。
      kagebito:smile:影のひと|フィン。ロッタ。……ニルス。
      -|一度だった。扉が 三度 聞きかえした 名前を。
      fin:think|あなたは、だれですか。
      kagebito:calm:影のひと|この学院を 建てたの。六人と、いっしょに。
      lotta:wow|七人目……！
      nils:think|……あの灯りは？
      kagebito:smile:影のひと|帰ってくる人の ためのもの。……だれが、いつ 帰るのかは、わからないの。だから、消せなくて。`,
    test: (w, c) => c.kind === 'talk' && c.who === 'kagebito',
    outro: `
      fin:calm|名前を、書いて もらえますか。
      -|影の人の 口が、うごいた。……声は、出なかった。ペンの先にも、なにも。
      kagebito:sad:影のひと|……あした、ね。
      @set asked_name` }, {
    goal: '窓べを しらべる', hints: ['灯りの窓の そばに、なにか ある。'],
    intro: `
      lotta:think|この、灰色の 字の山は？
      kagebito:smile:影のひと|秋に、帰ってきたの。ながいこと、あずかってもらって いたのね。
      -|影の人は、ニルスを 長いあいだ 見ていた。
      kagebito:worry:影のひと|……さむく、ない？`,
    test: (w, c) => (c.kind === 'seen' || c.kind === 'talk') && ['lampwindow', 'greyletters'].includes(c.who),
    outro: `
      -|ニルスは、少し うつむいた。灯りが 待っているのは、自分だけでは なかった。
      -|それから、ひざかけを たたんで、窓べに 置いた。
      nils:calm|……また、来ます。
      @look 1190 400 1.6
      -|灯りの芯に、字が ひとつ、ゆれている。
      fin:blank|（……さっきの札の下と、おなじ字だ）
      @look
      nils:think|……フィン？
      fin:calm|……ううん。きれいだな、って。
      @cue mirage
      @set dawn
      -|夜が 明ける。海の上に、塔だらけの都が、さかさまに 立っていた。……日が のぼると、雪の 野原だけが のこった。
      kagebito:smile:影のひと|ニルス。言葉を、一つ あげる。「ぼくは、ここだ」。……こわい時に、言ってごらん。
      @set skill_nanori
      kagebito:calm:影のひと|フィン。うつすものは、えらんでね。……それと、その杖。よく 折れるのよ。` }] });
  if (typeof module !== 'undefined') module.exports = C;
})(typeof window !== 'undefined' ? window : globalThis);
