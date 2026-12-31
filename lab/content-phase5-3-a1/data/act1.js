/* 一　雪の朝（w1〜w5） */
(function (root) {
  'use strict';
  const C = root.Ch2 || (typeof require !== 'undefined' && require('./ch2.js'));
  const moved = e => Math.abs(e.x - e.d.x) > 60 || Math.abs(e.y - e.d.y) > 60, cast = c => c.kind === 'cast';
  const boxes = w => w.ents.filter(e => e.d.box && /^box\d$/.test(e.id) && !e.gone);
  const hitBy = (c, id) => cast(c) && c.R.some(r => r.e.id === id), named = (c, id) => cast(c) && c.who && c.who.name === id;
  Object.assign(C, { moved, hitBy, named, isCast: cast });

  C.scene({ id: 'w1', ph: 'snow', at: 'lounge', title: 'ニルス、雪だよ', cap: 10, parts: [{
    goal: '戸を ふさいでいる 雪を、なんとかする',
    hints: ['戸の むこうが、まっしろだ。さわると、札がひらく。', '雪は 冷たくて、ぬれている。あたためるか、水の字を とってしまうか。それとも、どかすか。', '「どれを」に 雪でふさがった戸、「どうする」に イグ。'],
    intro: `
      @cue white
      lotta:laugh|ニルーーース！！ ゆきーーー！！
      @cue winterdorm
      nils:sleepy|……おはよう、ロッタ。
      -|毛布の山が、あちこちで もぞもぞ動いた。「おはよう、ニルス」「おはよ……ニルス」
      lotta:happy|ほらね！ みんな、おぼえてる！ 毎朝 さけんだ かいが あった！
      pupilB:sleepy|……おれは、雪より 毛布……。
      fin:wow|見て、戸が。……雪で、ふさがってる。
      lotta:brave|わたしのハンマー、中庭がわの 物置なのに！ フィン、言葉で あけて！`,
    test: w => { const e = w.g('snowdoor'); return !e || !e.s.ice || e.s.up > 0 || moved(e); },
    near: (w, c) => !hitBy(c, 'snowdoor') ? null : w.s('snowdoor').hid ? ['lotta', 'wow', '見えなくなった！ ……けど、まだ つめたい！'] : ['lotta', 'laugh', 'びくとも しない！ もう一回！'],
    outro: `
      @se slam
      -|どさっ。朝の光と、つめたい風が、いっしょに 入ってきた。
      @look 300 300 1.35
      fin:think|（窓の霜に……字？ 見たことのない かたちだ。……さむくて、目が あけていられない）
      @look
      @set seen_frost
      lotta:laugh|いちばんのり、もーらった！
      @set snowout` }] });

  C.scene({ id: 'w2', ph: 'snow', at: 'court', title: '忘れられる塔', cap: 18, parts: [{
    goal: 'アクセル組と 雪合戦をする', fight: 'snowball',
    hints: ['相手の頭の上に、つぎに することが 出ている。', '「とくだいの 雪玉」が 出たら、つぎの番は「息をつく」。身がまえれば、いたくない。', '雪合戦の相手に イグ。雪が とけて、うんと こまる。'],
    intro: `
      -|中庭は まっしろだった。六つの塔も、獅子の背中も、雪の ぼうしを かぶっている。
      fin:wow|（七つ目の塔にだけ、雪が ひとつも つもっていない）
      pupilA:happy|ゆき！ すごーい！ ……あれ？ ねえ、あの塔——
      @wait 500
      pupilA:blank|……えっと、なに 話してたっけ。……そうだ、雪！
      pupilC:smile|あら ほんと。いちばん右の、あの……。……雪だるま、今年ふうね。
      axel:smug|ふん、平民は のんきだな。いいか、あの塔は ぼくが 先に——。……先に、なんだ？
      fin:worry|アクセル。手のひらに、なにか 書いてあるよ。
      axel:angry|「塔がある」？ ……だれだ、ぼくの字を まねたのは！
      lotta:sad|……三人とも、わすれちゃった。
      nils:calm|……目の前で。
      axel:smug|さては きみたちだな！ 決闘だ。……いや、冬だから、雪合戦だ！`,
    test: w => w.F('f_snowball'),
    outro: `
      -|それた 雪玉が、凍った噴水に ぼふっと 当たった。
      @look 800 440 1.35
      fin:think|（雪が落ちて……氷の中に、字。談話室の窓と、おなじ かたちだ）
      @look
      @set seen_ice
      pupilA:laugh|あー、たのしかった！ で、どっちが 勝ったの？
      axel:pout|引き分けだ。……前髪を ぬらしたのは、きみたちが はじめてだ。
      lotta:happy|秋にも ぬらしたよ！
      morten:happy|おーい、風邪をひくよ。一時間目は、【名前】の 授業だ。` }] });

  C.scene({ id: 'w3', ph: 'snow', at: 'class', title: '名ざしの授業', cap: 24, parts: [{
    go: '地図から「ウル語教室」へ 行く', goal: '「シルなもの」を えらんで、五つの箱を いちどに さわがせる',
    hints: ['「どれを」には、性質を置ける。秋に 教室の火を まとめて消した時と、おなじだ。', '箱は 木で、中は わら。「シルなもの」で、五つとも えらべる。', '「言葉で えらぶ」で シル。「どうする」は、すきな言葉を。'],
    reset: ['box1', 'box2', 'box3', 'box4', 'box5'],
    intro: `
      morten:happy|冬の授業を はじめよう。……教壇が せまくて、すまないね。標本の 引っこしが、終わらないんだ。
      -|そっくりな 木箱が、五つ。わらを つめて、どれも「骨・われもの」と 書いてある。
      morten:smile|中身は、手のひら竜の骨だ。五体とも、おなじ大きさ。箱の外からは、見わけが つかない。
      morten:normal|まず、おさらいだ。「シルなもの」で、五つ まとめて 話しかけてごらん。`,
    test: (w, c) => cast(c) && boxes(w).length > 0 && boxes(w).every(e => hitBy(c, e.id)),
    near: (w, c) => {
      const all = boxes(w), n = all.filter(e => hitBy(c, e.id)).length; if (!n) return null;
      if (all.some(e => e.s.hid)) return ['lotta', 'wow', '見えなくなった 箱が ある！ さきに、出して あげなくちゃ。'];
      return n === 1 ? ['morten', 'smile', '一つだけだね。こんどは「言葉で えらぶ」で、五つ まとめて。'] : ['morten', 'think', `いま さわいだのは、${['', '', '二つ', '三つ', '四つ'][n]}。五つ とも「シルなもの」だよ。いちどに、五つだ。`];
    },
    outro: `
      @cue boxes
      -|がたごと、がたごと。五つの箱が、いっせいに さわいだ。
      morten:think|うん。五つとも、返事をした。……じつは、この中に 一体、わたしの 古い友だちが いてね。名前は【ヨハンナ】。
      lotta:worry|えーっ。どの箱？
      morten:calm|名前で 呼べばいい。……「ヨハンナ、ソム」。
      @cue johanna_yawn
      -|まん中の箱だけが、ふわぁ、と 大きな あくびをした。
      lotta:wow|一つだけ！ 見えないのに！` }, {
    goal: '「どれを」に 札「ヨハンナ」を 置いて、すきな言葉を かける',
    hints: ['「どれを」の横に、「名札」の ならびが ふえている。', '札「ヨハンナ」を えらぶと、どの箱にいても、その子にだけ とどく。', '「どれを」に ヨハンナ、「どうする」に ルフ。……ほかの言葉でも いい。'],
    coach: { title: '名札で 呼ぶ', demo: [{ who: { name: 'johanna' }, words: 'ruf' }], lines: ['「どれを」に 名札を置くと、見えなくても とどく。', '先生の 授業の札「ヨハンナ」に、「ルフ」。箱が 一つだけ 浮く。'] },
    reset: ['box1', 'box2', 'box3', 'box4', 'box5'],
    intro: `
      morten:smile|この 授業の札を 貸そう。「どれを」に 置いて、すきな言葉を かけてごらん。
      @tag johanna lend`,
    test: (w, c) => named(c, 'johanna') && c.R.length > 0,
    near: (w, c) => cast(c) ? ['morten', 'think', '「どれを」の ならびに、貸した札が あるよ。'] : null,
    outro: `
      -|箱の すきまから、骨の しっぽが ぱたぱた のぞいた。
      morten:laugh|よろこんでいる。……おや、わたしの パンが ない。さっきまで ここに。
      lotta:brave|名前で 呼べば いいんだ！ パーーン！！
      @wait 700
      -|……しーん。
      morten:smile|「パン」は、世界じゅうの パンの 呼び名だ。その一つの 名前では、ないんだよ。
      nils:calm|……先生。ポケット。
      morten:shy|……おや。
      morten:normal|宿題だ。名前を 三つ、本人に 書いてもらうこと。勝手に 書いては いけないよ。名前は、その人の ものだからね。
      @tag johanna return
      -|札を 返して ろうかに出ると、ニルスが 小さな帳面を さしだした。糸でとじた、手づくりの。
      nils:shy|……これ。名札帳。まだ、一枚も 書いてない。
      nils:calm|名前、わすれないように。……ぼくが、じゃないよ。みんなのが。
      @set tagbook` }] });

  const FIRST = ['pupilA', 'pupilC', 'hegel', 'mogo'];
  C.scene({ id: 'w4', ph: 'tagging', at: 'lounge', title: '名札あつめ、一人目', cap: 18, parts: [{
    go: '地図から「談話室」へ 行く', goal: 'どこかで 寝ている オーケを、名札で 呼ぶ',
    hints: ['名札で呼べば、見えなくても とどく。授業の ヨハンナと、おなじだ。', '「どれを」に オーケの名札。返事を見れば、どこにいるか 分かる。', '「どれを」に オーケ、「どうする」に ルフ。浮かんだ所が、オーケの いる所。'],
    intro: `
      pupilA:worry|フィン！ これ、オーケから あずかったの。
      -|しわくちゃの紙に、「オーケ」。……さいごの一画が、紙の はしまで のびている。
      @tag pupilB
      pupilA:pout|書きながら 寝ちゃってね。ちょっと 目を はなしたら、もう どこにも いないの！
      nils:think|……見えなくても。名前なら、とどく。`,
    test: (w, c) => named(c, 'pupilB') && c.R.some(r => r.e.id === 'pupilB' && !['hidden', 'vanish', 'faint', 'noname'].includes(r.ev)),
    near: (w, c) => named(c, 'pupilB') ? ['lotta', 'think', 'どこか うごいたような……。もう一回、ちがう言葉で！'] : hitBy(c, 'laundry') ? ['lotta', 'wow', '……ねえ。いま、毛布の山が 寝言 いった。'] : null,
    outro: `
      @cue oke_found
      -|洗濯かごの山が もぞっと うごいて、オーケが、寝たまま 出てきた。
      @set out_oke
      lotta:laugh|いたー！ ……まだ 寝てる！
      pupilB:sleepy|……んー。あと 五分……。
      fin:think|（うでに、字。……自分の、名前？）
      pupilB:sleepy|……これ？ わすれるから。……冬は、すぐ うすくなるんだよな。
      lotta:happy|あはは、自分の名前だよ？ ……よーし、あと 二枚！` }, {
    any: 1, goal: w => `学院の人に、名札を 書いてもらう（あと ${Math.max(0, 2 - FIRST.filter(w.has).length)}人）`,
    hints: ['学院の だれかに 話しかけよう。書いてくれるかは、聞いてみれば 分かる。', '中庭に リヴとシグネ。大図書館に ヘーゲル先生。大温室に モグ翁。', 'ブリュン先生は、まだ 書いてくれない。ほかの 四人から、二人。'],
    test: w => FIRST.filter(w.has).length >= 2,
    outro: `
      lotta:brave|三枚 そろった！ ……ねえ、あたしも 書く！ だれの字より、大きく！
      @tag lotta
      fin:happy|じゃあ、ぼくも。……自分の名前を 自分に わたすの、へんな感じ。
      @tag fin
      lotta:happy|ニルスのは？
      nils:shy|……ぼくのは、いいよ。` }, {
    at: 'class', go: '宿題を、モルテン先生に 見せに 行く', goal: 'モルテン先生と 話す', hints: ['モルテン先生は、ウル語教室に いる。'],
    test: (w, c) => c.kind === 'talk' && c.who === 'morten',
    outro: `
      morten:happy|どれも、本人の字だ。みごと！ ……では、わたしも 一枚。
      @tag morten
      -|こつ、こつ。箱のすきまに 紙を入れると、骨の 爪あとが 三本 ついて もどってきた。
      morten:laugh|ヨハンナも、書きたかったそうだ。……「ヨ」と 読める。たぶん。
      @tag johanna
      morten:calm|そうだ、校長先生が 広間で 待っているよ。……塔の ことだろう。` }] });

  C.asks.w5 = { by: 'odile', need: 1, opts: [
    { k: 'tower', t: '塔のことを 聞く', txt: `
      odile:normal|夜に 行きなさい。昼のあいだ、あの扉は、ただの 石だ。
      odile:think|昼に 塔を 覚えていられるのは、きみたちと、わたし。それから モルテン先生だけ。
      fin:think|……どうして みんな、わすれるんですか。
      odile:sad|一つ、たしかめていることが ある。……分かったら、話す。` },
    { k: 'tag', t: '名札のことを 聞く', txt: `
      odile:normal|紙きれ一枚は 軽い。だが、名前を書けば、どんな大声より 遠くへ とどく。
      odile:calm|一枚ずつ、だいじに 持っていなさい。` }] };
  C.scene({ id: 'w5', ph: 'tagging', at: 'hall', title: '校長のゆるし', cap: 14, parts: [{
    go: '地図から「大広間」へ 行く', goal: '校長先生に、聞きたいことを 聞く', hints: ['どちらから 聞いても いい。二つとも 聞ける。'],
    intro: `
      odile:calm|三人だ。……よろしい。入りなさい。
      nils:shy|……あの。校長先生の 名前も、いただけますか。
      -|校長は ペンを とった。長いこと 紙を見て、それから ただ「オーディル」と 書いた。
      @tag odile
      odile:smile|肩書を つけずに 書いたのは……何十年ぶりだろう。
      @ask w5`,
    test: w => w.F('asked_w5'),
    outro: `
      lotta:brave|つまり、行って いいんですね！
      odile:calm|「行くな」とは、言わなかった。……かならず、三人で 帰りなさい。` }, {
    at: 'court', go: '地図から「中庭」へ 出る', goal: '中庭へ 出る', hints: ['地図をひらいて、中庭へ。外へ出るころには、日が落ちる。'],
    test: (w, c) => c.kind === 'enter' && c.place === 'court',
    outro: `
      @cue sunset
      -|中庭へ 出ると、雪が 青くなっていた。冬の日は、すぐに 落ちる。` }] });
  if (typeof module !== 'undefined') module.exports = C;
})(typeof window !== 'undefined' ? window : globalThis);
