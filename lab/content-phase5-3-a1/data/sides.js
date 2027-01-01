/* 任意の学院生活と町の手伝い。q_名前 は受けた、q_名前2 ははたした印。
 * 休憩や移動で日が進まなくても、最終日の午後にすべて遊べる。 */
(function (root) {
  'use strict';
  const C = root.Ch2 || (typeof require !== 'undefined' && require('./ch2.js'));
  const seenBy = (c, name) => c.kind === 'cast' && c.who && c.who.name === name && c.R.some(r => !['vanish', 'hidden', 'faint', 'noname'].includes(r.ev));
  C.vis = seenBy;
  // いまの 手がかり。now … 進みぐあいで かわる 手がかり（なければ hints の まま）
  C.hintsOf = (w, id) => { const s = C.sides[id]; return s.now && s.now(w) || s.hints || []; };

  // 以前の八つに、S10 の実演と S23 の手伝いを加える。
  const Q = C.sides = {};
  Q.reading = {
    name: 'ロッタの朗読の時間', at: 'class', who: 'pupilA', open: 'step>=m1&at:class&stars&!step=x2',
    t: '火の魔法で、教室の水を 氷にできる？（リヴ）',
    ask: `
      -|本を とじたまま、ロッタが 教科書の つづきを 話している。
      lotta:happy|「火の字が あれば、夏も 冬も すぐそこに」……はい、ここまで！　しつもん！
      pupilA:wow|火の魔法で、氷って 作れるの？
      lotta:brave|できるよ！ ……フィン、やってみせて！
      nils:smile|……水を 入れておいたよ。星の 型も、ある。`,
    hints: ['教室の 水ばち。水は、たっぷり ある。', '水を 熱くするのと 反対のことを したい。', '水ばちに「ノン・イグ」。熱を うばおう。'],
    on: [{ when: (w,c) => c.R.some(r => r.e.id === 'classbowl' && !r.e.s.ice && ['boil', 'steam'].includes(r.ev)),
      set: 'hotbowl', txt: 'pupilA:wow|わっ、湯気！　……冬を 呼ぶには、どうするんだろ？' }],
    now: w => !w.s('classbowl').wet && w.g('classbowl') ? ['水ばちに 水が なくなった。アクで もどそう。'] :
      w.s('classbowl').fire ? ['まだ 沸いている。いったん 熱を 取ってから、冷やしてみよう。'] : null,
    done: w => w.place === 'class' && !!w.s('classbowl').ice,
    end: `
      -|ニルスが 氷を 星の型に 合わせた。五つの 角が、ぴたり。
      pupilA:happy|氷の星だ！　火の言葉で、夏も 冬も！　……ねえ、春は？　草の字とか？
      lotta:laugh|はい！　つぎの回に やります！
      fin:think|（……また、ぼく？）
      -|黒板に「春は？」。その下に「雪に 花はさく？」と、リヴの字。`, exp: 20
  };
  Q.homework = {
    name: 'なべのふだ', at: 'home', who: 'tilda', open: 'step>=y2&at:home',
    t: '湯気でしめった「なべ」の札を 乾かす。（ティルダ）',
    ask: `
      tilda:think|なべに「なべ」って 書いてもね、湯気で すぐ はがれるの。
      tilda:happy|にいちゃん、これ かわかせる？　わたし、のり 作ってくる！`,
    hints: ['「なべ」と 書いた紙は、鍋の おなかに はってある。','濡れた紙の 水だけ 取れれば、字が 残る。','なべに「ノン・アク」。火で あぶらずに、かわかせる。'],
    done: (w,c) => w.place === 'home' && !!w.g('taggedpot') && !w.s('taggedpot').wet,
    end: `
      -|くるんと めくれた すみが、ぴんと のびた。兄妹で 紙の両はしを おさえる。
      yorn:happy|……なべ。フィンと ティルダの、なべ。
      tilda:happy|そうそう！　おじいちゃん、それで いいよ。
      -|ティルダが すみっこに、二人の 小さな 似顔絵を かき足した。`, exp: 15
  };

  Q.kittens = { name: 'ミケの三匹', at: 'town', who: 'borg', open: 'step>=m1', t: 'いなくなった 子ネコ三匹を、名前で 呼んで さがす。（道具屋の ボルグ）',
    ask: `
      borg:cry|……子ネコ……三びき……。雪の朝……いなく……。
      lotta:brave|足あとが 三つ。……これ、三びきが 書いた名札！？　「コケ」と「コイシ」と……「コイシ」！
      borg:worry|……。……え……と……。
      nils:think|……いま、二回 おなじ名前 言った？　最後の足あと、ちょっと かすれてる。`,
    /* 仮の名札。どれを に ならぶ。はじめの三つ目は、ロッタの 読みまちがい */
    names: w => [{ name: 'kitten1', label: 'コケ' }, { name: 'kitten2', label: 'コイシ' }, w.F('kit_right') ? { name: 'kitten3', label: 'コショウ' } : { name: 'kittenX', label: 'コイシ（もう一ぴき）', answers: 'kitten2' }],
    hide: { kitten1: 'roofsnow', kitten2: 'barrel', kitten3: 'olad' },
    hints: ['名前で 呼べば、見えなくても 返事を する。ひかる、うく、くしゃみ。どれでも。', '三匹目を 呼ぶと、二匹目が 返事を する。……名前が、ちがうのかも しれない。', 'ボルグに もう一度 聞こう。こんどは、小さな声を 聞くのが 上手な人と。'],
    on: [
      { when: (w, c) => seenBy(c, 'kitten1') && !w.F('kit1'), set: 'kit1', txt: '-|屋根の雪が もこっと うごいて、苔玉みたいな 子ネコが 顔を 出した。' },
      { when: (w, c) => seenBy(c, 'kitten2') && !w.F('kit2'), set: 'kit2', txt: '-|空の樽の なかから「ミャ！」。小石もようの 子ネコが、ころんと 出てきた。' },
      { when: (w, c) => seenBy(c, 'kittenX') && !w.F('kit_ask'), set: 'kit_ask', txt: `
        -|「ミャ！」……返事をしたのは、樽の中の コイシ だった。
        lotta:think|あれ？ この子、だれを 呼んでも 返事 する。
        nils:calm|……三びき目の 名前。もう一回、聞いてみよう。` },
      { when: (w, c) => c.kind === 'talk' && c.who === 'borg' && w.F('kit_ask') && !w.F('kit_right'), set: 'kit_right', txt: `
        borg:shy|……さいごの子は……こ……しょ……。
        nils:calm|……「コショウ」。ほら、小さい つめの あとが、ここにも。
        lotta:shy|こしょう！？ ……そう読むの！？　てっきり「こいし」かと……。` },
      { when: (w, c) => seenBy(c, 'kitten3') && !w.F('kit3'), set: 'kit3', txt: '-|はしごの てっぺんで「くしゅん！」。黒い つぶつぶ もようの 子ネコが、びっくりした 顔を していた。' }],
    done: w => w.F('kit1') && w.F('kit2') && w.F('kit3'),
    end: `
      borg:cry|……コケ……コイシ……コショウ……。
      -|ミケが 三びきを ひとなめずつ して、フィンの帳面に、ぺたりと 前足を のせた。子ネコたちも、まねを した。
      @tag mike
      @tag kitten1
      @tag kitten2
      @tag kitten3
      borg:smile|……これ……ミケの……おさがり……。
      @give suzu`, exp: 15 };

  Q.reel = { name: 'とどかない糸まき', at: 'hill', who: 'petter', open: 'step>=m1&took&at:hill', t: '遠い港の 兄に、凧の糸まきを とどける。（ペッテル）',
    ask: `
      petter:wow|それ、兄ちゃんの 糸まきだ！ 名前、半分 ほって あきちゃった やつ！
      petter:sad|……でも、兄ちゃん、いま 港なんだ。船で 五日。
      fin:think|名前が あれば、とどくかも しれない。
      petter:happy|名前なら ある！ 兄ちゃんに 書いてもらったやつ！ ……貸すだけ だからな！
      @tag petterbro lend`,
    hints: ['「どこへ」に、遠くの人の名札を 置いても いい。', '「どれを」かごの 糸まき、「どうする」ヴェル、「どこへ」トマス。'],
    now: w => w.F('back_lostreel') ? ['糸が ぴんと 張っている。丘の ペッテルに、糸の先を 見てもらおう。'] : null,
    on: [{ when: (w, c) => c.kind === 'cast' && c.to && c.to.name === 'petterbro' && c.R.some(r => r.e.id === 'lostreel' && r.ev === 'drawn') && !w.F('back_lostreel'), set: 'back_lostreel', txt: `
        -|糸まきは からからと まわって、糸を ひとすじ のばしながら、海の ほうの 空へ 消えた。
        fin:wow|（糸が……引っぱられてる。丘の ペッテルのとこまで！）` }],
    done: (w, c) => w.place === 'hill' && w.F('back_lostreel') && c.kind === 'talk' && c.who === 'petter',
    end: `
      petter:laugh|糸の先に、なにか ついてきた！　小包だ！　海の におい！　兄ちゃんから！！
      @read broletter
      petter:happy|名札、やるよ！ おれは、また 書いてもらう。……つぎに 帰ってきた時に！
      @tag petterbro
      @item ringo 1`, exp: 15 };

  Q.crown = {
    name: '七本の髪かざり', at: 'hall', who: 'odile', open: 'step>=m1&back_lostcrown&at:hall',
    t: 'かざりの先の 小さな星。中庭で 見かけたら 校長先生へ。',
    ask: `
      odile:think|七本目の先。針金だけ 出てるだろう？　小さな星を つけたんだよ。
      odile:calm|中庭で なくしてね。噴水に うつったのが、さいごだった。`,
    hints: ['昼の中庭で、噴水を のぞいてみよう。','氷に うつるのに、本物が 見あたらない。','氷の中の 星に「ノン・ミラ」。大広間で 校長に 渡そう。'],
    now: w => w.F('m_star') ? ['あの星なら、もう持っている。大広間の 校長先生に 見せてみよう。'] : null,
    done: (w,c) => w.place === 'hall' && w.F('m_star') && c.kind === 'talk' && c.who === 'odile',
    end: `
      -|校長は、星を つけた 七本目を、指のはらで そっと なでた。
      odile:smile|ああ。……こうだ。六つの時の わたしと、同じ 手つきだ。
      odile:calm|それじゃ、わたしの とっておきも 一つ。ポケットに 入れておきなさい。
      @give rousoku`, exp: 15
  };

  Q.libra = { name: '見習い司書の冬', at: 'library', who: 'libra', open: 'knows:mira', t: 'うすれた本に、おなじ字のある ものから 写す。（見習い司書 リブラ）',
    ask: `
      libra:sad:リブラ|……ジガ、ウスイ。ワタシノ 字、キッテ、ハッタ。……ワタシ、ヘッタ。
      fin:worry|……ちょっと 待って。体の紙が、もう そんなに うすいよ。
      @if pale2
      nils:happy|借りた本、ありがとう。「ひかり」、読めるように なったよ。
      libra:happy:リブラ|……ヨメル。……アト、ニサツ。
      fin:smile|うん。同じ字を さがして、写してくる。
      @else
      fin:think|おなじ字が、ほかの所に のこっていれば。……写して あげられる。
      @end`,
    hints: ['うすれた本の まえに、なんの 字の本かが 分かる 手がかりが ある。', '「みず」なら 水鉢、「ひかり」なら 読書ランプ。……かくれんぼの本には？', '「ニル」の字は、どの本にも ない。……三人の なかに、ひとり。'],
    on: ['pale1', 'pale2', 'pale3'].map((id, i) => ({
      when: (w, c) => c.kind === 'cast' && c.place === 'library' && c.R.some(r => r.e.id === id && r.ev === 'copy') && c.letter === ['ak', 'lumi', 'nil'][i] && !w.F(id), set: id,
      txt: ['libra:happy:リブラ|……「ミズ」。ヨメル。……ヨメル！', 'libra:happy:リブラ|……「ヒカリ」。……マブシクナイ。アタタカイ。', `
        -|薄い「ニル」の字が、かくれんぼの 本に、すっと なじんだ。
        nils:shy|……だいじょうぶ。きれいに 写ってる。
        libra:calm:リブラ|……「カクレル」。コノ字、シッテル。……ナガイコト、オナカニ、イタ。`][i] })),
    done: w => w.F('pale1') && w.F('pale2') && w.F('pale3'),
    end: `
      libra:calm:リブラ|ナフダ。……ツメノ サキデ、カイタ。ヨメル？
      -|四つに 折った、羽の かたちの 紙。ひらくと 折り目が「リブラ」の 三文字に なる。
      @tag libra
      @if !step>=y2
      hegel:happy|……目録に、新しい らんを 作りましょう。「折り紙」と。
      @else
      fin:smile|……ちゃんと 読めるよ。リブラ。
      @end`, exp: 15 };

  Q.hide = { name: 'かくれんぼの七人目', at: 'court', who: 'hidekids', open: 'step>=m1&at:court', t: '一年生の かくれんぼの、おにに なる。（かくれんぼ組）',
    ask: `
      hidekids:happy:かくれんぼ組|「「おにー！」」「「おに、やってー！」」
      -|六人は、一枚の紙に まるく 名前を 書いて、フィンに わたした。字が かさなって、一人ずつは 読めない。
      @tag hidekids
      hidekids:laugh:かくれんぼ組|「「百 かぞえてー！」」
      @wait 500
      -|「もう いいかい」「もう いいよーー！」
      nils:think|……いまの声、七つ あった。`,
    hints: ['かくれんぼ組の 名札で 呼べば、六人とも 返事を する。', '六人は 見つかる。……返事を しない影が、もう 一つ。', '灯りの つかなかった 影に、『ノン・ニル』。'],
    on: [
      { when: (w, c) => seenBy(c, 'hidekids') && !w.F('hide6'), set: 'hide6', txt: `
        -|「「わーーっ！」」 雪の下から、木の かげから、六人が いっせいに 返事を した。
        hidekids:happy:かくれんぼ組|「「みつかったー！」」
        lotta:think|六人とも、返事したよ？ ……じゃあ、七つ目の声は？
        @if shown:hk7
        nils:wow|……ほら。六人の うしろに、もう ひとり。
        @else
        nils:calm|……あそこ。灯りの つかない 影が、ある。
        @end` }],
    done: w => w.F('hide6') && C.cond.shown(w, 'hk7'), // 六人と 七つめが、どんな 順ばんで あらわれても いい
    end: `
      -|ぶわっと 影が ふくらんで、大きな猫が、しっぽを ぱたぱた ふっていた。
      @if step>q4
      lotta:laugh|塔の 猫！ また、ついてきたの？
      @else
      @if ch1:kagemet
      lotta:laugh|森の カゲヒョウ！ ……あそびたかったの！？
      @else
      lotta:wow|おっきい！ ……ねこ！？ ……あそびたかったの！？
      @end
      @end
      hidekids:laugh:かくれんぼ組|「「しちにんめーーー！」」
      hidekids:happy:かくれんぼ組|「「こんどは おにね！」」
      -|大きな猫が 目をつぶった。左の目だけ、うっすら あいている。
      @set kage_friend`, exp: 15 };

  const memoLast = w => { const c = w.F('ch1') || {}; return c.duelN > 0 ? '負けたままだ。' + (c.duelN > 1 ? '（線が ' + ('一二三四五六七八九'[c.duelN - 1] || c.duelN) + '本 引いてある）' : '') : c.side && c.side.duel ? '決着が、まだだ。' : '一度も、やっていない。'; };
  C.memo = {
    1: '「塔がある」\n——ぼくの字だ。つまり、ぼくが 書いた。', 2: '「だれも信じるな。ぼくも 信じるな」\n——うらに、小さく。「だが、ぼくの字は 信じろ」', 3: '「二層。読むな」\n——インクが にじむほど、強く 線が 引いてある。',
    4: '「三人は、知っている。聞けば いい。……聞けるか、ぼくに」', 5: w => `フィンへ。\n${memoLast(w)}\n冬至の あと、中庭で 待つ。\nわすれていたら、この紙を 見せてくれ。\nアクセル`
  };
  Q.memo = { name: 'アクセルの覚え書き', at: 'court', who: 'memo', open: 'memo1|memo2|memo3|memo4', auto: 1, t: '学院じゅうに 落ちている、アクセルの字の 紙きれを 集める。',
    ask: '', hints: ['中庭、談話室、大図書館、大広間に 一枚ずつ。', '四枚 そろうと、教室に 五枚目が ある。五枚 そろったら、本人に 見せよう。'],
    done: (w, c) => [1, 2, 3, 4, 5].every(i => w.F('memo' + i)) && c.kind === 'talk' && c.who === 'axel',
    end: `
      axel:angry|だれだ、ぼくの字を……。……いや。これは、ぼくの字だ。
      -|アクセルは 五枚を 順に 読んで、手のひらの 字と 見くらべた。
      axel:pout|……読むなと 書いてあるのに、なぜ 読んだ。……ふん。五枚目だけは、おぼえておく。
      @set duel2_open`, exp: 15 };

  // 作った人に 会わせた時。たのまれごとを 力で おわらせた あとに 会わせても、おなじ
  const MEET = `
      pupilA:wow|なに この子！ ……え？ わたしが 作ったの？ うそ、かわいい！ さすが わたし！
      -|雪だるまは、春まで 寮のまえに 立つことに なった。リヴは 毎朝、はじめて 会ったように よろこぶ。
      @set korobi_home`;
  Q.korobi = { name: 'だれの雪だるま', at: 'hill', who: 'inga', open: 'step>=m1', t: 'ころがりつづける 雪だるまを、作った人に 会わせる。（粉ひきの インガ）',
    ask: `
      @if c_korobi
      inga:happy|あの雪だるま、学院の ほうへ まっすぐ ころがってったよ。……作った人に、会えたんだねえ。
      @else
      @if stands:korobi
      inga:worry|あれだよ、あの雪だるま。だれかを さがしてる みたいなんだよ。ころんでは、ふとってさ。
      fin:think|（頭の枝が、二本。……おさげ、みたいだ）
      nils:calm|……ボタンが、青い 髪どめ。
      lotta:think|胸に 字が ある！ 「火、見た？」だって！
      @else
      inga:worry|あの雪だるま、とまっちまったねえ。だれかを さがしてる みたいだったんだよ。
      nils:calm|……雪の山に、青い 髪どめ。
      @end
      @end`,
    hints: ['枝の おさげ、青い 髪どめ、「火、見た？」。……だれの くちぐせだったろう。', '作った人の 名札で 呼ぶ。戦いの まえでも、とちゅうでも いい。', '「どれを」ころび雪だるま、「どうする」ヴェル、「どこへ」リヴ。'],
    on: [{ early: 1, when: (w, c) => c.kind === 'cast' && !w.F('c_korobi') && (c.to?.name === 'pupilA' && c.R.some(r => r.e.kind === 'korobi' && r.ev === 'drawn')), set: 'c_korobi', txt: `
        @set f_korobi
        -|雪だるまが、ぴたりと とまった。それから、学院の ほうへ、まっすぐ ころがりだした。
        @if q_korobi2${MEET}
        @end` }],
    done: w => w.F('c_korobi') || w.F('f_korobi') && !w.later('f_korobi'),
    end: `
      @if c_korobi${MEET}
      @else
      -|雪だるまは 少し 休んでいる。……また 動きだしたら、作った人に 会わせてあげよう。
      @end
      @item toji 2`, exp: 15 };

  // 雪像くらべ。三つまで 言葉を かけて、三人が 点を つける
  const show = C.snowshow = {
    words: 3,
    judges: {
      lamper: { likes: '灯り', score: (e, n) => (e.s.light ? 8 : e.s.fire ? 6 : 0) + (e.s.light && e.s.ice ? 2 : 0), good: '見たまえ！ 雪の なかから 光っとる！', so: 'もう少し、明るい ところが あるとねえ。' },
      hanne: { likes: 'ふくらみ', score: (e, n) => Math.min(10, Math.max(0, e.size - e.size0) * 6 + (e.s.up ? 6 : 0) + (e.s.plant ? 2 : 0)), good: 'ふっくら！ ふんわり！ 焼きたて みたい！', so: 'ぺたんこねえ。ふくらみが ほしいわ！' },
      uncle: { likes: 'かたさ', score: (e, n) => (e.s.stone ? 9 : e.s.ice ? 5 : 0) + 3 * Math.min(1, n.hard), good: 'こいつは かてえ！ いい仕事だ！', so: 'やわらけえ！ もっと たたけ！' }
    },
    // n.hard … かたく しめた回数（ノン・イグ、テラ、氷や石の写し）
    hard: ['icy', 'chill', 'freeze', 'petrify', 'harden', 'copy:ice', 'copy:tera'], like: 6,
    judge: (e, n) => { const o = {}; let sum = 0, liked = 0; for (const k in show.judges) { const v = o[k] = show.judges[k].score(e, n); sum += v; if (v >= show.like) liked++; } return { by: o, sum, liked }; },
    // 題名は 上から見て、はじめに合ったもの。かならず つく
    titles: [
      [e => e.s.life, '『こんばんは』'], [e => e.s.hid, '『なにも ない、と 見せかけて』'], [e => e.s.light && e.s.up && e.s.ice, '『つきが もう一つ あったら』'], [e => e.s.light && e.s.up, '『とんでる ちょうちん』'], [e => e.s.light && e.size > e.size0, '『まぶしい おじさん』'], [e => e.s.light && e.s.plant, '『はるの まちあわせ』'], [e => e.s.light && e.s.stone, '『ほうせき、たべられません』'], [e => e.s.light, '『まいごの おほしさま』'],
      [e => e.s.fire && e.s.up, '『もえる くも』'], [e => e.s.fire, '『とけるまえに 見て！』'], [e => e.s.up && e.size > e.size0, '『くじらの ひるね』'], [e => e.s.up && e.s.stone, '『おとしたら ごめんね』'], [e => e.s.up, '『わすれものを とりに いく くも』'], [e => e.s.plant && e.size > e.size0, '『おおきな かぶ（しろ）』'], [e => e.s.plant, '『ゆきの なかの いえで』'], [e => e.s.stone && e.size > e.size0, '『どすん』'], [e => e.s.stone, '『はるに なっても いる』'],
      [e => e.size > e.size0 + 1, '『でっかい！』'], [e => e.size > e.size0, '『ふゆの パン』'], [e => e.size < e.size0, '『ちいさい けど つよい』'], [e => e.s.sleep, '『オーケ』'], [e => e.s.shock, '『びりびり だるま』'], [e => e.s.wet && !e.s.ice, '『ないてる わけじゃ ない』'], [e => e.s.ice, '『かちんこちん さん』'], [() => 1, '『ゆきの やま』']],
    title: e => show.titles.find(t => t[0](e))[1]
  };
  Q.snow = { name: '雪像くらべ', at: 'town', who: 'lamper', open: 'step>=j3b&at:town', t: '広場の雪に 三つまで 言葉を かけて、作品に する。何度でも。（点灯夫の オーレ）',
    ask: `
      lamper:happy|雪像くらべだ。言葉は 三つまで。審査は、わしと、ハンネと、バルドル。
      lotta:happy|題名は わたしが つける！ ぜったい、わたし！`,
    hints: ['オーレは 灯り、ハンネは ふくらみ、バルドルは かたさが すき。', '雪は、はじめから 少し かたい。もう 一度 冷やすと、もっと しまる。', '「ルフ」で ふわり、「ノン・イグ」で かたく、灯りは 街灯から『ミラ』で。'],
    done: w => w.F('snowbest') >= 1,
    end: 'hanne:happy|がんばり賞の 焼きリンゴよ。あついうちに どうぞ！\n@item ringo 1', perfect: `
      lamper:wow|三人とも まるを つけるとは。……十年ぶりだ！
      @give yukidama`, exp: 15 };

  // ================= 落としもの 八つ =================
  C.lost = {
    lostsock: { owner: 'pupilB', clue: ['fin:think|はき口に「オ」。……書きかけだ。', 'lotta:think|ちょっと ねむそうな におい。', 'nils:calm|……影が、ころんと 横に なってる。'] },
    lostglove: { owner: 'borg', clue: ['fin:think|内がわに 刺しゅうが ある。手が、二つ ならんだ もよう。', 'lotta:wow|頭が 入った！ 前が 見えない！', 'nils:calm|……影のほうが、岩より 大きい。'], back: `
      borg:cry|……これ……ちいさいころ……なくした……。
      -|小さいころの 手袋なのに、いまの手に ぴったり だった。苔の編み目は、のびるらしい。
      borg:smile|……対の 手袋……片方が あったかいと……もう片方も あったかい……。……きみたちも……。
      -|大きな 両手が、三人の 指先を いっぺんに 包んだ。苔の においが した。` },
    lostcrown: { owner: 'odile', clue: ['fin:think|紙と 針金の 塔。……七本 ある。', 'lotta:happy|ちっちゃい子が 作ったんだね。のりが はみ出てる。', 'nils:calm|……数えて、作ったんだ。七つ。'], back: `
      odile:blank|………………。
      -|校長は、髪かざりを 手のひらに のせたまま、だいぶ 長いあいだ、だまっていた。
      odile:calm|……六つの時に、作った。` },
    lostflute: { owner: 'morten', clue: ['fin:think|パンの かたち。……名前は、けずれて 読めない。', 'lotta:laugh|ぷう！ ……あはは、ぷうだって！', 'nils:calm|……影から、いいにおいが する。'], back: `
      morten:wow|おお……！ ぷう。……ぷう！ この音だ！
      morten:shy|家の言葉が 言えない子でね。パン屋の子なのに、「ふくらめ」だけが、どうしても。……姉が 焼いて、わたしは 横で、これを 吹いていた。
      morten:smile|吹くと、生地が ふくらむ 気が したんだ。……気が しただけ、だがね。
      -|お礼の しょうがクッキーを かじると、フィンの おなかが、ぷう、と 鳴った。
      @item ringo 1` },
    lostlens: { owner: 'hegel', clue: ['fin:think|のぞくと、字が 大きく見える。', 'lotta:wow|「しーっ」って 言った！ めがねが！', 'nils:calm|……影が、片足で 立ってる。'], back: `
      hegel:wow|三つ目の 予備！ ……二つ目は、どこかと さがしておりました。
      nils:calm|……頭の、上。
      hegel:shy|……。……しーっ。
      @item ringo 1` },
    losthammer: { owner: 'uncle', clue: ['fin:think|柄に ほってある。「高いところ きんし」。', 'lotta:think|この にぎり、うちの 店のだ。……でも、わたしのじゃ ない。', 'nils:calm|……影が、屋根の上に ある。'], back: `
      uncle:wow|おおっ！？ こりゃ、じいさまの 金づちじゃねえか！
      uncle:laugh|屋根から おりられなくなって、泣きながら 落としたやつだ！ わはは！ ……言うなよ。
      uncle:happy|礼だ。おれの 型で 焼いた パンを 持ってけ。「高いところ きんし」って、字も 出るぞ！
      @item toji 3` },
    lostreel: { owner: 'petterbro', clue: ['fin:think|ほった字が、半分で 終わってる。「ト」……。', 'lotta:think|くんくん。……海！ 海の においだ！', 'nils:calm|……影が、遠くを 向いてる。'] },
    lostspoon: { owner: null, clue: ['fin:think|花の ほりもの。……じいちゃんが、名前を 思いだせなかった 花だ。', 'lotta:sad|どの名札を 置いても、ぴくりとも しないね。', 'nils:calm|……影が、ない。……ううん。すごく、うすい。'], note: 'まだ 返せない' }
  };
  C.lostCount = w => Object.keys(C.lost).filter(i => C.lost[i].owner && w.F('back_' + i)).length;
  // 返す会話が はじまる時：本人に 話しかけて、その品の持ち主だと 分かっている（名札で引かれた）か、手がかりを三つ とも見た
  C.canGive = (w, id, who) => id !== 'lostsock' && C.lost[id].owner === who && w.F('took') && !w.F('back_' + id) && (w.F('own_' + id) || w.F('clue_' + id));

  // ================= うつりもの 五つ =================
  C.mirages = {
    m_star: { at: 'court', what: '小さな星', give: '', txt: '-|氷の中で 光っていた 星が、ことんと 手の中に 落ちた。針金を 通す、小さな 穴が ある。' },
    m_cock: { at: 'hill', what: '風見どり', give: '@item ringo 2', txt: '-|池の氷の上に、風見どりが 立った。ぐるりと 回って、雪の下で ほかほか していた 焼きリンゴを 指した。' },
    m_bread: { at: 'town', what: 'かごいっぱいのパン', give: '@item toji 5', txt: '-|窓の下に、かごが あらわれた。冬至パンが、五つ。……まだ、あたたかい。' },
    m_book: { at: 'library', what: '一冊の本', give: '@read winterbook', txt: '-|窓ぎわの 机に、うすい本が 一冊 のっていた。題は『冬至の席の したく』。' },
    iceboat: { at: 'lake', flag: 'm_boat', what: '小舟', give: '', txt: '-|氷の上に、小舟が ことんと あらわれた。これなら、沖まで すべって 行ける。' }
  };

  // 地図の絵。羅針盤は どかすと 湖が あらわれる。from より前は、どの言葉でも うごかない
  C.mapHit = (w, id, k) => { const m = C.mapArt[id]; return C.order(w.step) >= C.order(m.from) && m.ok.includes(k); };
  C.mapArt = { compass: { from: 'y1', ok: ['vel', '-nil', '-gran', 'ruf'], set: 'lake', else: '羅針盤は、すまして 北を さしている。' } };

  C.records = [
    ['c_fire', '写しの火', '燃えないものにも、火を 持たせられる。もとの 火は、へらない。'], ['c_ice', '写しの氷', '氷の つめたさは、だれかに 分けられる。'], ['c_light', '写しの光', '灯りは、いくつにでも なる。'], ['c_sleep', '写しの眠り', '先に 眠った だれかの、眠けを 借りる。'],
    ['c_float', '写しの羽', '羽根はなくても、同じように 浮かべる。'], ['c_stone', '写しの石', 'まだ 言えない字の 力も、ものから 借りられる。'], ['c_copy', '写しの写し', '写した字を、もう一度 写すと？'], ['fade', '字のうすれ', '写した字は、しばらくすると……。'],
    ['real', 'うつっているのに ない', '鏡や 氷を、よく 見てみよう。'], ['drawn', '持ち主のほうへ', '「どこへ」に、ものの 持ち主を。']
  ];
  C.recOf = (ev, letter, copied) => ev === 'copy' ? { ig: 'c_fire', ice: 'c_ice', lumi: 'c_light', som: 'c_sleep', ruf: 'c_float', tera: 'c_stone' }[copied ? 'copied' : letter] || (copied ? 'c_copy' : null) : ev;

  // ================= だれにも言わない、隠しもの =================
  C.secrets = {
    spoon: { at: 'home', do: 'ヨルンに 花のスプーンを 見せる', txt: `
      -|祖父は、さじの えを 長いこと 見ていた。親指で 花びらを 一まいずつ たどる。
      yorn:think|ここに 咲く 花でな。……なんと、いうたかのう。
      fin:normal|……じいちゃんの？
      yorn:smile|名前を 思い出したら、もらおうかの。それまで、頼んだぞ。
      -|祖父の あたたかい 手が、スプーンごと フィンの手を 包んだ。` },
    lesson: { at: 'court', do: 'ブリュン先生に 二人の手本を 見せてもらう', txt: `
      brun:brave|そこの二人、やってごらん。フィンが 眠らせた相手が、もう 起きるよ。
      lotta:happy|だったら こう！　ねーむれ、ねーむれ、ねむれーーーー！
      brun:sleepy|……ふぁ。目が あかない。うん、いい 長さだ。
      nils:brave|先生。……ニルスは、ここです！
      -|木剣が 一せん。ニルスの えりまきの 先が、ふわっと ゆれた。
      brun:smile|ひきつけて、すっと かわしたね。二人の 出番は フィンが 決めな。
      -|戦いの「作戦」で、ロッタの「のばし歌」と ニルスの「名のり」を たのめる。` },

    seventh_lamp: { at: 'town', do: '六本の街灯を しらべて、振り返る', set: 'm_seven', txt: 'fin:think|（一、二、三、四、五、六。……あの いちばん高い光は、塔の窓だ）' },
    fluff_cat: { at: 'town', do: '冬毛の ふわふわを、ネコに 見せる', txt: '-|ミケが、ふわふわの 上で 三回 まわって、眠った。……起きるまで、返してもらえない。' }
  };
  // 雪かきの山 五つ。片づけると コインと、だれかの 手ぶくろ
  C.heaps = { heap1: 'court', heap2: 'hill', heap3: 'town', heap4: 'town', heap5: 'village', coin: 6, clear: e => !e || !e.s.ice || e.s.up > 0 || (e.x !== e.d.x || e.y !== e.d.y) || e.size < e.size0, txt: '-|雪の下から、だれかの 手ぶくろと、コインが 六まい。' };
  C.bagged = w => Object.keys(C.lost).filter(i => w.F('took') && !w.F('back_' + i) &&
    !(i === 'lostspoon' && w.F('spoon_kept')));

  // 所有者に引かれたことと手渡したことを分ける。手元から離れる糸まきは依頼の on で扱う。
  C.marks = (w, c) => {
    const marks = [];
    if (c.kind !== 'cast') return marks;
    const add = (set, txt = '') => {
      if (!w.F(set) && !marks.some(m => m.set === set)) marks.push({ set, txt });
    };
    const hit = (id, ev) => c.R.some(r => r.e.id === id && r.ev === ev);
    if (c.ok && c.who?.map === 'compass') add('lake');
    if (hit('oldmirror', 'real')) add('staff_real');
    for (const k of Object.keys(C.lost)) if (hit(k, 'drawn')) add('own_' + k);
    for (const [k, m] of Object.entries(C.mirages))
      if (hit(k, 'real')) add(m.flag || k, m.txt + '\n' + m.give);
    for (const {e} of c.R) {
      if (C.heaps[e.id] === w.place && (e.gone || C.heaps.clear(e)))
        add('dug' + e.id.slice(-1), C.heaps.txt + '\n@coin ' + C.heaps.coin);
    }
    for (const [id, side] of Object.entries(Q)) {
      for (const action of side.on || []) {
        if ((action.early || w.F('q_' + id) && !w.F('q_' + id + '2')) && action.when(w,c))
          add(action.set, action.txt);
      }
    }
    return marks;
  };
  C.autoSides = w => Object.keys(Q).filter(id => Q[id].auto && !w.F('q_' + id) && C.when(w,Q[id].open));
  C.sideAt = (w,who) => Object.keys(Q).find(k => Q[k].who === who && !w.F('q_' + k) && C.when(w,Q[k].open));
  // 最初の名札集め。オーケの返事のあと、まだ頼んでいない人を返す。ニルスはフィンとロッタのあと。
  C.signers = w => {
    if (w.step !== 'w4' || w.place !== 'lounge' || !w.F('okeReply') || w.F('nilsBlank')) return [];
    const two = ['fin','lotta'].filter(id => !w.has(id));
    return two.length ? two : ['nils'];
  };
  C.canSign = (w,id) => {
    const t = C.tags[id];
    if (C.signers(w).length) return id === 'nils' || C.signers(w).includes(id);
    return t?.ask && !w.has(id) && C.done(w,'w4') && C.order(w.step) >= C.order(t.from) && w.step !== 'x2';
  };
  // 一度に一件だけ。場面の台詞・返却・進行中の相談を、日常の挨拶より先に。
  C.talkPlan = (w, id) => {
    const p = C.part(w.step), c = {kind:'talk',who:id,R:[],words:[],place:w.place};
    const local = p && (p.at || C.scenes.find(s => s.id === p.scene).at) === w.place && p.talks?.[id];
    if (local && !w.F(local.set)) return {kind:'scene',txt:local.txt,set:local.set};
    if (w.step === 'x2') {
      const line = C.talk[id]?.find(([x]) => x === 'step=x2');
      return {kind:'talk',txt:line?.[1][0] || '-|教室は、水の音まで 聞こえるほど しずかだ。'};
    }
    const lost = Object.keys(C.lost).find(k => C.canGive(w,k,id));
    if (lost) return {kind:'back',txt:C.lost[lost].back,set:'back_' + lost,lost};
    for (const [k,s] of Object.entries(Q)) {
      if (!w.F('q_' + k) || w.F('q_' + k + '2')) continue;
      const on = s.on?.find(a => a.when(w,c));
      if (on) return {kind:'sideOn', side:k, txt:on.txt, set:on.set};
      if (s.done(w,c)) return {kind:'sideEnd', side:k, txt:s.end, set:'q_' + k + '2', exp:s.exp};
    }
    const ask = C.sideAt(w,id);
    if (ask) return {kind:'sideAsk', side:ask, txt:Q[ask].ask, set:'q_' + ask};
    const t = C.tags[id];
    if (t?.refuse && !w.has(id) && !w.F('refused_' + id)) return {kind:'refuse',txt:t.refuse,set:'refused_' + id};
    const line = C.talk[id]?.find(([x]) => C.when(w,x));
    return line ? {kind:'talk',txt:line[1][w.n('t_' + id) % line[1].length].replace('{kindw}',C.kindWord(w))} : null;
  };
  if (typeof module !== 'undefined') module.exports = C;
})(typeof window !== 'undefined' ? window : globalThis);
