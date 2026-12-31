/* 四　第二の夜（q1〜q4） */
(function (root) {
  'use strict';
  const C = root.Ch2 || (typeof require !== 'undefined' && require('./ch2.js'));
  const bells = w => [1, 2, 3, 4].map(i => w.g('bell' + i)).sort((a, b) => a.x - b.x).map(C.pitch), // 入れかえても、段の順に 見る
    inOrder = w => bells(w).every((p, i, a) => !i || p > a[i - 1]);
  const HOMES = C.HOMES = [1, 2, 3, 4, 5, 6, 7, 8, 9].map(i => 'house' + i), dark = w => HOMES.filter(i => !w.s(i).light);

  C.cond.lit = w => HOMES.some(i => (w.s(i) || {}).light);
  C.scene({ id: 'q1', ph: 'night2', at: 'tw3', title: '歌われなくなった歌', cap: 16, parts: [{
    go: '塔の 三層へ のぼる', reset: ['bell1', 'bell2', 'bell3', 'bell4'], goal: '四つの鐘を、うすい段から 順に 低くしていく',
    hints: ['段は 上へ行くほど あつい。鐘に さわると、音の高さが 帯の長さで 見える。', '中の水が 多いほど、音は ひくい。水を たす言葉と、ぬく言葉が ある。', '一の鐘は からっぽ、二の鐘は 少し、三の鐘は 半分、四の鐘は いっぱい。たすのは『アク』、ぬくのは『ノン・アク』。'],
    intro: `
      -|鐘が 五つ、階段の 一段ごとに つってある。段は、上へ行くほど あつい。
      lotta:think|あつい段は、ひくい音の はず。……なのに、めちゃくちゃ。
      fin:think|鐘の中に、水が 入ってる。多いほうが、ひくいみたいだ。
      nils:think|……五つ目の段だけ、すりきれてる。`,
    test: inOrder,
    near: (w, c) => { if (!C.isCast(c) || !c.R.some(r => r.e.d.bell)) return null; const p = bells(w), n = p.filter((x, i) => !i || x > p[i - 1]).length; return n >= 3 ? ['lotta', 'happy', 'もうちょっと！ あと 一か所だけ、へん！'] : ['lotta', 'think', 'うーん、まだ がたがた。うすい段が いちばん 高い音だよ！']; },
    outro: `
      @cue bells4
      -|ロッタが 段を のぼると、一段に ひとつ、鐘が 鳴った。四つの音が、はじめて ならんだ。
      -|……そこで、歌は 切れた。
      lotta:calm|——♪
      @cue lotta_fifth
      -|まだ 鳴っていない 五つ目の音を、ロッタが 先に 歌った。
      fin:wow|……いまの、どうして 分かったの？
      lotta:blank|……あれ？ なんで、知ってるんだろ。
      @set skill_nobashi` }, {
    goal: 'つららコウモリを、おちつかせる', fight: 'tsurara', hints: ['四ひきが かたまっている。「どれを」に 性質を 置くと、まとめて とどく。', '鐘が 高く 鳴って、おどろいただけ らしい。', '四ひきとも、つららを さげている。「アクなもの」に、イグ。'],
    intro: `
      -|天井で、つららが ばさりと 羽を ひろげた。四ひき。
      nils:worry|……起こしちゃった。`,
    test: w => w.F('f_tsurara'),
    outro: `
      lotta:happy|びっくりした だけだったんだね。ごめんね！
      fin:think|鐘つり台に、なにか ほってある。「息をするものには、はじめから 書いてある」……。
      @set vitaOpen
      @if knows:vita
      fin:think|（『ヴィタ』の ことだ。……だれが、ほったんだろう）
      @else
      nils:calm|……ほんとだ。フィンにも、ロッタにも。字が、見える。
      @end` }] });

  C.scene({ id: 'q2', ph: 'night2', at: 'tw4', title: '消えた村', cap: 18, parts: [{
    goal: '小さな家の 窓に、灯りを ともしてみる', hints: ['火の言葉は『イグ』。家に かけると、どうなるだろう。'],
    intro: `
      -|まっくらな部屋に、手のひらほどの 村が あった。家が 九つ。まん中に、ろうそくが 一本。
      lotta:wow|ちっちゃい！ ……ねえ、いすまで ある。
      nils:calm|……だれも、いないね。
      lotta:sad|まっくらだ。灯り、つけて あげようよ。`,
    test: (w, c) => C.isCast(c) && c.R.some(r => r.e.d.house && ['nooil', 'shine', 'singe', 'copy', 'blaze'].includes(r.ev)),
    near: (w, c) => C.isCast(c) && c.R.some(r => r.e.d.house) ? ['lotta', 'think', '灯り、灯り。火でも、光でも いいよ！'] : null,
    outro: `
      @if !lit:house
      fin:worry|すぐ 消えちゃった。……油が、ないんだ。
      @end` }, {
    goal: '水盤を しらべて、三つ目の字を 読む', skip: w => w.knows('mira'), hints: ['ろうそくの そばに、石の水盤が ある。', '霜の窓、凍った噴水、この水盤。三つに 共通しているのは？'],
    intro: `
      nils:think|……まん中の ろうそくは、消えないね。水にも、うつってる。`,
    test: w => w.knows('mira'),
    outro: `
      fin:happy|霜の窓。凍った噴水。この水。……『ミラ』。「うつす」だ！` }, {
    goal: 'ろうそくの 光の字を、家に 写す', skip: w => HOMES.some(i => w.s(i).light),
    hints: ['『ミラ』は、札に 出ている字を 一つ、ほかのものへ 写す。', 'ろうそくの字は 二つ。「ひ」と「ひかり」。……油が ない家に、火は 重たい。', '「どれを」ろうそく、「どうする」ミラ、写す字は ルミ、「どこへ」小さな家。'],
    coach: { title: '字を 写す', demo: [{ who: { id: 'everflame' }, words: 'mira', letter: 'lumi', to: { id: 'house1' } }], lines: ['「どれを」に ろうそく、「どうする」に ミラ。写す字を 一つ えらぶ。', '「どこへ」に 家を 置くと、光の字が 写る。もとの ろうそくは、そのまま。'] },
    intro: `
      nils:think|……ろうそくの 字。家に、写せないかな。`,
    test: w => HOMES.some(i => w.s(i).light),
    near: (w, c) => C.isCast(c) && c.R.some(r => r.ev === 'singe') ? ['lotta', 'wow', 'やねが こげた！ 火の字じゃ ないほう、ないほう！'] : null,
    outro: `
      -|小さな窓に、ぽっと 灯りが ともった。
      lotta:happy|ついた！ つぎ！ ……あれ。さっきの家、もう うすくなってる。` }, {
    goal: w => `九つの家を、いっぺんに 明るくする（あと ${dark(w).length}）`, // skip は つけない。一度に ぜんぶ ともした時も、終わりの台詞と village_lit が いる
    hints: ['一軒ずつだと、先の家から うすれていく。', '「どこへ」にも、性質を 置ける。ろうそくに あって、家に ない字は？', '「どれを」ろうそく、「どうする」ミラ（ルミ）、「どこへ」に ノン・イグ＝火でない もの、ぜんぶ。'],
    test: w => !dark(w).length,
    near: (w, c) => C.isCast(c) && c.R.some(r => r.e.d.house) ? c.R.some(r => r.ev === 'singe') ? ['lotta', 'wow', 'こげる こげる！ 火じゃなくて、光！'] : ['nils', 'think', `……あと ${dark(w).length}けん。「これに」じゃなくて、「こういう ものに」なら。`] : null,
    outro: `
      @cue village_lit
      @set village_lit
      -|村じゅうの窓に、いっせいに 灯りが ともった。
      lotta:laugh|わあ……！
      nils:calm|……だれか、帰ってきそう。
      fin:think|（どの家の 食卓にも、いすが 一つ 多い）` }] });

  C.scene({ id: 'q3', ph: 'night2', at: 'tw4', title: '字をぬすむカラス', cap: 8, parts: [{
    goal: 'カラスから、名札を 取りかえす', fight: 'karasu', hints: ['取られるのは、言葉と 名札。戦いが おわれば、かならず もどる。', 'カラスは、字が すきで あつめている。', '『ミラ』で 字を写してあげれば、どちらの手にも のこる。'],
    intro: `
      -|ばさっ。村の表札で 巣を つくっていた カラスが、灯りに おどろいて 飛びだした。
      lotta:angry|あーっ！ 名札、とった！`,
    test: w => w.F('f_karasu'),
    outro: `
      @if c_karasu
      -|カラスは、写した字を だいじそうに くわえて、名札を フィンの手に 落とした。
      nils:smile|……どっちにも、のこったね。
      @else
      -|カラスは、しぶしぶ 名札を はなした。つばさの下は、ひろった字で いっぱいだ。
      nils:calm|……字が、すきなだけなんだ。
      @end` }] });

  C.scene({ id: 'q4', ph: 'night2', at: 'landing', title: '雪のない畑', cap: 14, parts: [{
    goal: '鏡に うつっている 杖を、手に とる',
    hints: ['鏡の中には、杖が ある。鏡の前には、なにも ない。', '『ミラ』は「うつせ」。うらがえすと、「うつっている だけ」では なくなる。', '「どれを」立てかけた 古い鏡、「どうする」ノン・ミラ。'],
    intro: `
      -|四層と 五層の あいだ。朝の光が さす 踊り場に、影だけの 大きな猫が いた。
      @if ch1:kagecalm
      -|カゲヒョウは フィンを 見て、ごろごろと のどを 鳴らした。
      @else
      @if ch1:kagewon
      -|カゲヒョウは フィンを 見て、前足を 少し ひいた。……それから、すわった。
      @else
      -|猫は、三歩 はなれて すわった。金色の目で、じっと こちらを 見ている。
      @end
      @end
      nils:think|……鏡の前、なにも ないのに。中に、杖が ある。`,
    test: w => !w.s('oldmirror').mira,
    near: (w, c) => C.hitBy(c, 'oldmirror') ? ['fin', 'think', '（うつっているのに、ない。……本物に、もどせたら）'] : null,
    outro: `
      @cue staff_real
      -|ことん。鏡の前に、杖が 一本 立っていた。
      lotta:wow|出てきた！ ……持ち手の 名前、けずられてる。
      @give kage
      -|カゲヒョウが いちど だけ、杖に 頭を こすりつけた。
      @cue field_gold
      -|日が のぼった。見わたすかぎりの 雪。その まん中に、金色のままの 麦畑。
      fin:think|（四角い畑が 三つ。まがった道が 一本。……さっきの、村だ）
      nils:calm|……ねえ。
      @wait 700
      -|だれも、つづきを 言わなかった。` }] });
  if (typeof module !== 'undefined') module.exports = C;
})(typeof window !== 'undefined' ? window : globalThis);
