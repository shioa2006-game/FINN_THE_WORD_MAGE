/* 二　第一の夜（o1〜o4） */
(function (root) {
  'use strict';
  const C = root.Ch2 || (typeof require !== 'undefined' && require('./ch2.js'));
  const LOST = C.LOST = ['lostsock', 'lostglove', 'lostcrown', 'lostflute', 'lostlens', 'losthammer', 'lostreel', 'lostspoon'];

  /* 扉に見せる名札。tags は持っている名札の一枚ずつへの返事、opts はそのほかの手 */
  C.asks.door = { by: 'towerdoor', tagsOf: (w, id) => ({
    fin: { set: 'door_fin', txt: 'towerdoor:calm|「フィン。……おはいり」' },
    lotta: { set: 'door_lotta', txt: 'towerdoor:calm|「ロッタ。……げんきな字だねえ。おはいり」' }
  })[id] || { txt: 'towerdoor:calm|「そのひとは、いま そこに いないねえ」' },
  opts: [
    { k: 'voice', t: 'もう一度、ニルスが 言う', if: 'step=o1b', again: 1, txt: `
      nils:calm|……ニルス。
      towerdoor:calm|「……え？」` },
    { k: 'three', t: '三人で 言う', if: 'step=o1b', set: 'door_nils', txt: '' }] };
  C.scene({ id: 'o1', ph: 'night1', at: 'court', title: '名前を聞く扉', cap: 22, parts: [{
    goal: '扉に、名前を こたえる', hints: ['扉に さわると、名札を 見せられる。', '名札帳に、フィンと ロッタの 名札が ある。'],
    intro: `
      @cue door_night
      -|七つ目の塔。扉には 取っ手が ない。かわりに、耳のような まるい もようが 一つ。
      towerdoor:calm|「……だれ？」
      lotta:wow|しゃべった！
      fin:think|名前を 聞いてるんだ。……名札を、見せれば いいのかな。`,
    ask: 'door', test: w => w.F('door_fin') && w.F('door_lotta'),
    outro: '' }, {
    goal: 'ニルスの 名前を、扉に とどける', hints: ['ニルスには、名札が まだ ない。一人の声では、とどかなかった。', '一人で だめなら。……三本の ひもを、見てみよう。'],
    intro: `
      lotta:happy|つぎ、ニルス！
      nils:worry|……ぼくの名札、ない。……ニルス。
      towerdoor:calm|「……え？」
      nils:calm|……ニルス、です。
      towerdoor:think|「いま、風が なにか 言った？」
      lotta:laugh|あはは、耳が とおいんだ！ ニルス、もっと 大きく！
      nils:brave|……ニルス！
      @wait 600
      towerdoor:calm|「……だれも、いないねえ」
      -|ニルスは、小さく わらった。「……いいよ。二人で——」`,
    ask: 'door', test: w => w.F('door_nils'),
    outro: `
      -|ロッタが 右手を、フィンが 左手を とった。三本の ひもが、かさなる。
      lotta:brave:三人|せーの。……ニルス！！
      @shake 6
      @wait 500
      towerdoor:smile|「……ああ。いた」
      -|扉が、音もなく ひらいた。
      @se open` }] });

  C.scene({ id: 'o2', ph: 'night1', at: 'tw1', title: 'なくしたもの', cap: 18, parts: [{
    goal: w => `影だけの 落としものを、あらわす（あと ${LOST.filter(i => (w.s(i) || {}).hid).length}）`,
    hints: ['影が ある。でも、ものが 見えない。「ニル」の字が 書いてある。', '秋に 七つ目の塔を あらわした時と、おなじ言葉。こんどは、八つ まとめて。', '「言葉で えらぶ」で ニル。「どうする」に ノン・ニル。'],
    intro: `
      -|らせんの棚が、上へ 上へと つづいている。棚は からっぽ。……なのに、影だけが ならんでいた。
      lotta:wow|影だけ！ 七つ目の塔と、おなじだ！
      nils:think|……八つ、ある。かくれてる だけ。`,
    test: w => LOST.every(i => !(w.s(i) || {}).hid),
    near: (w, c) => { const n = LOST.filter(i => w.s(i).hid).length; return C.isCast(c) && c.R.some(r => LOST.includes(r.e.id)) ? n < 8 ? ['nils', 'calm', `……あと ${n}つ。「かくれている もの」、ぜんぶに。`] : ['fin', 'think', '（かくれているものを、もとに もどす。……『ニル』を、うらがえす？）'] : null; },
    outro: `
      @cue shelf_color
      -|棚いっぱいに、色が もどった。くつ下。笛。スプーン。……だれかの、なくしたもの。
      lotta:wow|あれ？ あの手袋たち、いま うごいた？` }, {
    goal: '片方だけの 手袋たちを、しずめる', fight: 'katappo', hints: ['二つの大技が かさなる番は、「息をつく」。', '片方が、片方を さがしている。近づけてあげたら？', '「どれを」かたっぽ、「どうする」ヴェル、「どこへ」もう一つの かたっぽ。'],
    test: w => w.F('f_katappo'),
    outro: `
      -|手袋は 二つ、指を からめて、ふわふわと 棚の おくへ 帰っていった。
      nils:smile|……相棒、さがしてたんだ。` }, {
    goal: 'くつ下を、持ち主の ほうへ 飛ばす',
    hints: ['はき口に、書きかけの「オ」。名札帳に、「オ」の人は いるだろうか。', '『ヴェル』の 行き先には、名札も 置ける。合っていれば、ものが そちらへ 引かれる。', '「どれを」片方の くつ下、「どうする」ヴェル、「どこへ」オーケ。'],
    coach: { title: '名札を、行き先に', demo: [{ who: { id: 'lostsock' }, words: 'vel', to: { name: 'fin' }, ev: 'undrawn' }, { who: { id: 'lostsock' }, words: 'vel', to: { name: 'pupilB' }, ev: 'drawn' }], lines: ['ためしに、フィンの名札を。……うごかない。フィンのでは ないらしい。', 'オーケの名札を 置くと、くつ下が くいっと 引かれる。'] },
    intro: `
      lotta:think|このくつ下も、片方だね。だれのだろ。
      fin:think|はき口に、字が ある。「オ」……書きかけだ。
      nils:think|……「持ち主の ところへ」って、言えたら いいのに。`,
    test: (w, c) => C.isCast(c) && c.R.some(r => r.e.id === 'lostsock' && r.ev === 'drawn'),
    near: (w, c) => C.isCast(c) && c.R.some(r => r.e.id === 'lostsock' && r.ev === 'undrawn') ? c.to.name === 'odile' ? ['lotta', 'laugh', '校長先生の くつ下！？ ……ちがう みたい。ちょっと ざんねん。'] : ['nils', 'calm', '……うごかない。ちがう人だ。'] : null,
    outro: `
      -|くつ下が、窓のほうへ くいっと 引かれた。学院の、談話室の ほうだ。
      lotta:laugh|オーケのだ！ そういえば、いつも 片足 はだし！
      fin:happy|返して あげよう。……ほかの 七つも。
      @cue basket
      -|八つの 落としものは、三人の かごに おさまった。
      @set took
      @if ch1:leftshade
      lotta:pout|高い棚にも なにか あるのに、とどかなーい！
      @end
      nils:calm|……階段、まだ 上に つづいてる。` }] });

  const OPEN = ['vialbread', 'vialseven', 'vialsea'];
  C.scene({ id: 'o3', ph: 'night1', at: 'tw2', title: '言いそびれた言葉', cap: 24, parts: [{
    goal: '小びんを 一本、言いたかった相手に とどける',
    hints: ['札には、つづきが 書いていない。手がかりは、びんの ほうに ついている。', '粉のついた 小びん。……ふたに、パン粉。名札帳の だれかに、にあわないだろうか。', '「どれを」粉のついた 小びん、「どうする」ヴェル、「どこへ」モルテン先生。'],
    intro: `
      -|二つ目の層は、小びんの棚だった。ふたをすると、中に 声が のこる びんらしい。
      fin:think|札は どれも「ほんとうは、」で 止まってる。……だれに 言うはずだったんだろう。
      nils:calm|……あて先が 分かれば、とどくのに。`,
    test: (w, c) => OPEN.some(i => w.F('v_' + i.slice(4))) || C.hitBy(c, 'vialrow'),
    near: (w, c) => C.isCast(c) && c.R.some(r => OPEN.includes(r.e.id)) ? c.R.some(r => r.ev === 'undrawn') ? ['lotta', 'think', 'ふたが あかない。この人あて じゃ ないんだ。'] : ['fin', 'think', '（びんを こわしたいんじゃ なくて、だれかに とどけたいんだ）'] : null,
    outro: `
      axel:angry|見るなーーー！！
      -|階段を かけあがってきた アクセルが、いちばん長い列の まえに 立った。ぜんぶ、おなじ字の 札。前髪の しるし。
      lotta:happy|アクセル！ 塔のこと、おぼえてるの？
      axel:pout|夜だけ だ。昼には わすれる。……いや、それより。これは ぼくの では ない。
      nils:calm|……二十六本 ぜんぶ、「アクセル」って 書いてある。
      @se crack
      @shake 12
      @set vialfall
      -|あっ、と ふりむいた ひじが 当たった。二十六本が、いっせいに 落ちた。` }, {
    goal: 'もごもごした 声の かたまりを、しずめる', fight: 'mogomogo', hints: ['予告が、とちゅうで 切れている。だれに 言いたいのかが 分かれば……。', '「どれを」もごもご、「どうする」ヴェル、「どこへ」に 名札。あて先が合えば、つづきが 読める。', 'アクセルが、となりで 雷を 落としてくれる。まとめて ぬらすと、よく効く。'],
    intro: `
      @cue thanks26
      axel:shy:小びんの声|ハンカチ……ありがとう。
      axel:shy:小びんの声|ノートを、ひろってくれて……ありがとう。
      @if ch1:duel
      axel:shy:小びんの声|決闘、たのしかった。ありがとう。ありがとう。ありがとう……。
      @else
      axel:shy:小びんの声|名前で 呼んでくれて、ありがとう。ありがとう。ありがとう……。
      @end
      -|アクセルは、耳まで まっ赤に なった。「わ、わすれたまえ！！」
      -|割れたびんから あふれた声が、もこもこと かたまって、こちらを 向いた。
      axel:brave|……下がるな。ぼくの となりに、立ちたまえ。`,
    test: w => w.F('f_mogomogo'),
    outro: `
      axel:calm|……朝になれば、ぼくは これを ぜんぶ わすれる。
      lotta:worry|言ったほうが、いい？ ……あした。
      axel:pout|しらん。昼の ぼくに 聞きたまえ。……それから、これ。あつめて いるんだろう。
      @tag axel
      @set help_axel
      fin:smile|（名札だ。うらに、小さな字で「借りは 返す」）` }] });

  C.scene({ id: 'o4', ph: 'night1', at: 'tw3', title: '夜明けまでに', cap: 8, parts: [{
    any: 1, go: '階段を、もう少しだけ のぼる', goal: '塔を 出て、学院へ 帰る', hints: ['地図をひらいて、中庭へ。'],
    intro: `
      -|三つ目の層は、鐘の階段。足を のせるたび、段が 鳴る。……ぴー。ぼー。ひー。
      fin:worry|泣いてる みたいだ。
      lotta:think|ううん。……この階段、歌いたいんだ。
      nils:sleepy|……空、明るくなってきた。
      @cue towermap
      -|外から見えた 窓を たよりに、フィンは 塔の形を 地図のすみに 書いた。一つ、二つ、三つ……。
      fin:think|（五つ目と 七つ目の あいだだけ、ずいぶん 広い）
      @set inkMira
      @set towermap`,
    test: (w, c) => c.kind === 'enter' && !C.places[c.place].tower,
    outro: `
      -|外は、もう 朝だった。どこかの窓で、だれかが 大きな くしゃみを した。` }] });
  if (typeof module !== 'undefined') module.exports = C;
})(typeof window !== 'undefined' ? window : globalThis);
