/* 七　冬の終わり（x1〜x2、章末のあと xx） */
(function (root) {
  'use strict';
  const C = root.Ch2 || (typeof require !== 'undefined' && require('./ch2.js'));
  C.asks.bed = { by: '', opts: [{ k: 'sleep', t: '眠る', set: 'slept', txt: '' }, { k: 'awake', t: 'まだ 起きている', again: 1, txt: '' }] };
  C.scene({ id: 'x1', ph: 'thaw', at: 'class', title: '春休みの前の日', cap: 10, parts: [{
    any: 1, go: '地図から「ウル語教室」へ 行く', goal: 'したいことを して、談話室の 毛布で 眠る', hints: ['談話室に、自分の 毛布が ある。', '眠ると、学年の さいごの朝に なる。のこした 寄り道は、そのあとも 遊べる。'],
    intro: `
      -|雪が、ゆるみはじめた。あしたは、学年の さいごの日。
      morten:normal|ニルス君。
      nils:smile|はい。
      -|その声は、いちばん うしろの席まで とどいた。
      pupilB:sleepy|フィン。うでの字、書いてくれよ。おまえの字の ほうが、消えなそうだから。
      -|フィンは、大きく 書いた。「オーケ」。
      -|ろうかを 行く ロッタの鼻歌に、ブリュン先生の 足が 止まった。
      brun:think|……その歌、どこで 覚えた。
      -|答えを 待たずに、先生は 行ってしまった。`,
    test: w => w.F('slept'), outro: '' }] });

  C.scene({ id: 'x2', ph: 'spring', at: 'class', title: '返事', cap: 16, parts: [{
    goal: 'オーケを、呼ぶ', hints: ['名札帳の、一枚目。', '「どれを」に オーケの名札。言葉は、なんでも いい。'],
    intro: `
      -|学年の、さいごの朝。窓の霜が とけて、すじに なっている。
      morten:happy|では、さいごの 点呼だ。……オーケ君。
      -|返事が ない。
      pupilA:laugh|もう、また 寝てる！ オーケ、ほら！
      -|リヴが 肩を ゆすった。……オーケは、起きていた。
      pupilB:blank|……おれ、だれだっけ。
      -|きのう フィンが 書いた、うでの字が、消えていた。
      @if !openedbook
      nils:worry|（だまって、名札帳の 一枚目を ひらいてくれた）
      @end
      @open tagbook`,
    calls: ['-|……返事が、ない。', '-|もう一度、呼んだ。……返事が、ない。'],
    test: w => w.n('call_pupilB') >= 2,
    outro: `
      @cue tag_white
      -|名札の字が、フィンの手の中で うすくなって……白く なった。
      @set white_pupilB
      @bookmark -pupilB
      pupilB:sleepy|……ねむいな。
      -|オーケは、いつものように 眠ってしまった。
      -|戸口に、校長先生が 立っていた。なにも、言わなかった。
      -|モルテン先生は、そっと 出席簿を 閉じた。
      @cue curtain` }] });

  // 章末のあと。同じ日の午後。必ず通る場面には数えない
  C.asks.next = { by: '', opts: [{ k: 'go', t: '第三章『うたう砂丘』へ 進む', set: 'go3', txt: '' }, { k: 'stay', t: 'もう少し、学院に いる', again: 1, txt: '' }] };
  C.scene({ id: 'xx', ph: 'after', at: 'lounge', title: 'おなじ日の午後', cap: 0, extra: 1, parts: [{
    goal: 'もう少し、学院に いる', hints: ['のこした 寄り道は、いつでも 遊べる。', '第三章へは、しるべから いつでも 進める。'],
    intro: '@ask next', test: () => false, outro: '' }] });
  if (typeof module !== 'undefined') module.exports = C;
})(typeof window !== 'undefined' ? window : globalThis);
