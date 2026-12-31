/* 六　あくる朝（y1〜y2） */
(function (root) {
  'use strict';
  const C = root.Ch2 || (typeof require !== 'undefined' && require('./ch2.js'));
  const found = (c, id) => ['seen', 'talk'].includes(c.kind) && c.who === id || C.hitBy(c, id), other = (w, c) => c.kind === 'seen' && !!w.g(c.who) && !w.g(c.who).d.person; // 人に さわっただけなら、だまっている
  C.scene({ id: 'y1', ph: 'morrow', at: 'town', title: '羅針盤の下', cap: 12, parts: [{
    go: '町で、家族と 落ちあう', goal: '地図の 羅針盤を、どかす',
    hints: ['地図の 絵にも、字が ある。しらべてみよう。', 'どかす。とばす。小さくする。……かくれているものを、あらわしても いい。', '地図の 羅針盤に『ヴェル』。'],
    intro: `
      greta:worry|さあ 帰りましょ、と 言いたいけど……街道が、雪で うまっちゃって。
      fin:think|塔の窓から、西に 大きな 白い野原が 見えた。……でも、地図だと、ここは 羅針盤の絵だ。
      @map`,
    test: w => w.F('lake'),
    near: (w, c) => c.kind === 'cast' && c.who && c.who.map === 'compass' ? ['lotta', 'think', '絵のくせに、びくとも しない。じゃまなんだから、どかしちゃえば？'] : null,
    outro: `
      @cue compass_off
      -|羅針盤は くるくる まわって、東のはしへ 引っこした。その下に、湖が あった。
      greta:normal|ああ、湖ね。凍ってるなら、わたれるわ。
      nils:worry|……はじめから、知ってたみたいに 言ってる。` }, {
    at: 'lake', go: '湖へ 行く', goal: '荷車を、むこう岸へ すべらせる', hints: ['氷の上では、重いものも よく すべる。', '『ヴェル』で、行き先を さす。', '「どれを」港からの 荷車、「どうする」ヴェル、「どこへ」むこう岸。'],
    intro: `
      -|見わたすかぎりの 氷。馬も 荷車も、つるつる すべって 進めない。`,
    test: w => { const e = w.g('wintercart'); return !e || C.moved(e) || e.s.up > 0; },
    outro: `
      @cue slide
      -|つーーーーーっ。みんな すべって、みんな ころんだ。……ロッタだけ、一度も ころばない。
      lotta:laugh|あはは！ なんで みんな、ころぶの？
      nils:think|……ねえ。この湖、なんて いう名前？
      einar:blank|……湖は、湖だろう。` }] });

  C.scene({ id: 'y2', ph: 'morrow', at: 'home', title: 'フィンの家', cap: 28, parts: [{
    go: '村へ、フィンの家へ', goal: 'じいちゃんの「あれ」を さがす', hints: ['札のついた ものを、しらべてみよう。', '湯気の 出る、あれ。火の そばに ある。'],
    intro: `
      -|村に ついたのは、日の暮れるころ。戸口で、じいちゃんが 両手を ひろげた。
      yorn:happy|……お……
      @wait 700
      yorn:blank|……ほれ、はいれ。さむいじゃろ。
      -|だれも、なにも 言わなかった。
      lotta:happy|……おじゃまします！
      fin:think|（家じゅうに、札が はってある。「なべ」「まど」「とけい」。……ティルダの字だ）
      yorn:smile|フィン。ほれ、あれを 頼む。……湯気の 出る、あれじゃ。`,
    test: (w, c) => found(c, 'taggedpot'),
    near: (w, c) => other(w, c) ? ['yorn', 'laugh', 'ほっほ。それも ええが、ちがうのう。'] : null,
    outro: `
      yorn:happy|それじゃ、それじゃ。……つぎは、あれじゃ。ちっく、たっくの。` }, {
    goal: 'じいちゃんの つぎの「あれ」を さがす', hints: ['ちっく、たっくと 鳴るもの。……いまは、止まっている。', '壁を 見あげてみよう。'],
    test: (w, c) => found(c, 'wallclock'),
    near: (w, c) => other(w, c) ? ['yorn', 'think', 'もっと こう、ちっく、たっくと。'] : null,
    outro: `
      yorn:laugh|おお、おお。……あとは、あれじゃ。スープを すくう。……ばあさんの、花の。` }, {
    goal: '家の どこにも ない「あれ」を、じいちゃんに 見せる', hints: ['家の中の スプーンは、どれも ちがう。', '花の……。どこかで、見なかっただろうか。', 'かごの中の「花のスプーン」を、じいちゃんに 見せる。'],
    intro: `
      tilda:sad|スプーンなら、もう ぜんぶ 見せたの。……どれも、ちがうって。`,
    test: (w, c) => c.kind === 'show' && c.bag === 'lostspoon' && c.who === 'yorn',
    near: (w, c) => c.kind === 'show' ? ['yorn', 'think', '……いや。それでは ないのう。'] : null,
    outro: `
      yorn:wow|……これじゃ。
      yorn:calm|ばあさんの……。この花の、名は……。
      @wait 700
      -|じいちゃんは 長いこと、スプーンを 見ていた。それから、フィンの手に にぎらせた。
      yorn:smile|あずかっといてくれ。名前を、思い出してから もらう。
      @set spoon_kept
      @cue home_night
      tilda:angry|……おにいちゃんが いないとき、わたしが ぜんぶ おぼえてるんだよ。なべも、まども、じいちゃんの 薬の時間も。ぜんぶ！
      -|それから、ティルダは 泣いた。
      fin:calm|……名札帳、いっしょに 書こう。きみの ページに。ものの名前、ぜんぶ。
      -|その夜、ティルダの ページは、うらも おもても 字で いっぱいに なった。` }, {
    goal: '父さんと 母さんを、見おくる', hints: ['父さんか 母さんに、話しかける。'],
    intro: `
      @time day
      -|朝。港へ もどる荷車が、雪の上で 待っている。`,
    test: (w, c) => c.kind === 'talk' && ['einar', 'greta'].includes(c.who),
    outro: `
      einar:shy|……これを。字は、へただが。
      @tag einar
      greta:cry|わたしのも！ ……あはは、にじんじゃった。
      @tag greta
      @if v_sea
      einar:calm|……フィン。うちには、渡してやれる 言葉が なくてな。
      fin:smile|……ううん。聞いたよ。小びんの、なかで。
      @end
      fin:happy|いってらっしゃい！
      -|いつも 言われる ほうだった。言うほうに なったのは、はじめてだった。` }] });
  if (typeof module !== 'undefined') module.exports = C;
})(typeof window !== 'undefined' ? window : globalThis);
