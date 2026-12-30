/* 三　返しに行く日（m1〜m2） */
(function (root) {
  'use strict';
  const C = root.Ch2 || (typeof require !== 'undefined' && require('./ch2.js'));
  C.backs = w => C.LOST.filter(i => w.F('back_' + i)).length;
  C.scene({ id: 'm1', ph: 'errand', at: 'lounge', title: '持ち主のところへ', cap: 18, parts: [{
    go: '談話室の オーケに、くつ下を 返しに 行く', goal: 'オーケに 話しかける', hints: ['オーケは、談話室。……たぶん、寝ている。'],
    test: (w, c) => c.kind === 'talk' && c.who === 'pupilB',
    outro: `
      lotta:happy|オーケ、おはよ！ これ、落とし物！
      pupilB:sleepy|……くつ下？ おれの？ ……覚えてないな。
      fin:smile|「オ」って 書いてあるよ。きみの字で。
      pupilB:think|ふうん。……ほんとだ。おれの字だ。
      @set back_lostsock
      pupilA:laugh|オーケったら、寝ぼけすぎよ！
      -|みんなが わらった。オーケも わらって、フィンも わらった。
      pupilB:happy|お礼に、うちの まじない 教えるよ。「ねんねこ ほい」。……『ソム』の あと、手を にぎるんだ。『アミ』って。
      @charm nenneko
      @set help_oke` }, {
    any: 1, goal: w => `落としものを、あと一つ 返す（返した数 ${C.backs(w)}）`,
    hints: ['かごの中の 落としものを しらべると、三人が 気づいたことを 言ってくれる。', '持ち主が 分かったら、会いに行って 話しかける。名札は、もう 持っている人の 分も ある。', '「木の笛」は パンの形。「塔の髪かざり」は、塔を 数えていた 人かも しれない。'],
    intro: `
      pupilC:think|ねえ、それ どこで 見つけたの？
      lotta:happy|塔！ 七つ目の——
      pupilC:blank|塔？ ……あら。なんの 話だったかしら。
      nils:calm|……ほかの 人にも、返しに いこう。`,
    test: w => C.backs(w) >= 2,
    outro: `
      @cue mapwindow
      -|地図の上で、返した人の 窓に、ぽつんと 灯りが ついた。
      lotta:happy|見て、見て！ ……なんか、いいね。
      nils:calm|……人は わすれても、物は おぼえてるんだ。だれの ものか。` }] });

  C.scene({ id: 'm2', ph: 'errand', at: 'court', title: 'ブリュン先生のけいこ', cap: 16, parts: [{
    go: '中庭の ブリュン先生の 所へ 行く', goal: 'けいこで、名札の人を 呼ぶ', fight: 'brun1',
    hints: ['戦いのとき、「しおり」の札を おすと、名札の人が こたえてくれる。声は 二つ、手番は 使わない。', 'オーケの返事は、相手を うとうと させる。大きな技の 予告が 出た時が、つかいどき。', '負けても、けいこは けいこ。先へ 進める。'],
    coach: { title: 'しおりの 名札', demo: [{ battle: 'brun1', call: 'pupilB' }], lines: ['先生が 大きく かまえた番に、しおりの オーケを 呼ぶ。', '先生まで うとうとして、つぎの一手が お休みに なる。'] },
    intro: `
      brun:smug|来たね。冬は 息が 白い。なにを 言うつもりか、相手に 丸見えだ。
      brun:normal|だから きょうは、これを 覚えな。……いない者の声が、いちばん遠くまで とどくことが ある。
      lotta:think|なぞなぞ？
      brun:normal|帳面を 出しな。この【しおり】を、一枚に はさむ。はじめは、あの ねぼすけで いい。
      @bookmark pupilB
      nils:think|……寝てる人を、呼ぶの？
      brun:brave|寝てるから 効くのさ。さあ、来な！`,
    test: w => w.F('f_brun1'),
    outro: `
      @if w_brun1
      brun:smile|……ふん。足も 耳も、よくなった。ほら、名札だ。ほしがってたろう。
      @tag brun
      @else
      brun:smug|いい 負けっぷりだ。名札は、つぎに 勝った時まで あずけておくよ。
      @end
      lotta:wow|ねえ、先生まで あくびしてる！
      brun:shy|……うるさい。あの子の返事は、うつるんだよ。
      brun:normal|覚えときな。名前を 呼ばれると、人は ちょっと 強くなる。呼んだほうも、だ。` }] });
  if (typeof module !== 'undefined') module.exports = C;
})(typeof window !== 'undefined' ? window : globalThis);
