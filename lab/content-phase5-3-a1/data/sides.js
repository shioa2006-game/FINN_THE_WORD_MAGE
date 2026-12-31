/* 寄り道、落としもの、小びん、うつりもの、遠よび、まじない、じっけん記録、隠しもの。
 * どれも期限で消えない。w と c は docs/FORMAT.md の窓口。印は q_名前＝ひきうけた、q_名前2＝はたした */
(function (root) {
  'use strict';
  const C = root.Ch2 || (typeof require !== 'undefined' && require('./ch2.js'));
  const seenBy = (c, name) => C.isCast(c) && c.who && c.who.name === name && c.R.some(r => !['vanish', 'hidden', 'faint', 'noname'].includes(r.ev));
  C.vis = seenBy;
  // いまの 手がかり。now … 進みぐあいで かわる 手がかり（なければ hints の まま）
  C.hintsOf = (w, id) => { const s = C.sides[id]; return s.now && s.now(w) || s.hints || []; };

  // ================= 寄り道 八つ =================
  const Q = C.sides = {};
  Q.kittens = { name: 'ミケの三匹', at: 'town', who: 'borg', open: 'step>=m1', t: 'いなくなった 子ネコ三匹を、名前で 呼んで さがす。（道具屋の ボルグ）',
    ask: `
      borg:cry|……子ネコ……三びき……。雪の朝……いなく……。
      lotta:brave|（耳を くっつけて）……うん、うん！ 名前はね、「コケ」と「コイシ」と……「コイシ」！
      borg:worry|……。……え……と……。
      nils:think|……いま、二回 おなじ名前 言った？`,
    /* 仮の名札。どれを に ならぶ。はじめの三つ目は、ロッタの 聞きまちがい */
    names: w => [{ name: 'kitten1', label: 'コケ' }, { name: 'kitten2', label: 'コイシ' }, w.F('kit_right') ? { name: 'kitten3', label: 'コショウ' } : { name: 'kittenX', label: 'コイシ（もう一ぴき）', answers: 'kitten2' }],
    hide: { kitten1: 'roofsnow', kitten2: 'barrel', kitten3: 'olad' },
    hints: ['名前で 呼べば、見えなくても 返事を する。ひかる、うく、くしゃみ。どれでも。', '三匹目を 呼ぶと、二匹目が 返事を する。……名前が、ちがうのかも しれない。', 'ボルグに もう一度 聞こう。こんどは、小さな声を 聞くのが 上手な人と。'],
    on: [
      { when: (w, c) => seenBy(c, 'kitten1') && !w.F('kit1'), set: 'kit1', txt: '-|屋根の雪が もこっと うごいて、苔玉みたいな 子ネコが 顔を 出した。' },
      { when: (w, c) => seenBy(c, 'kitten2') && !w.F('kit2'), set: 'kit2', txt: '-|空の樽の なかから「ミャ！」。小石もようの 子ネコが、ころんと 出てきた。' },
      { when: (w, c) => seenBy(c, 'kittenX') && !w.F('kit_ask'), set: 'kit_ask', txt: `
        -|「ミャ！」……返事をしたのは、さっきの コイシ だった。
        lotta:think|あれ？ この子、だれを 呼んでも 返事 する。
        nils:calm|……三びき目の 名前。もう一回、聞いてみよう。` },
      { when: (w, c) => c.kind === 'talk' && c.who === 'borg' && w.F('kit_ask') && !w.F('kit_right'), set: 'kit_right', txt: `
        borg:shy|……さいごの子は……こ……しょ……。
        nils:calm|……「コショウ」。
        lotta:shy|こしょう！？ ……わたし、「こいし」って 聞こえた……。` },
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

  Q.reel = { name: 'とどかない糸まき', at: 'hill', who: 'petter', open: 'step>=m1&took', t: '遠い港の 兄に、凧の糸まきを とどける。（ペッテル）',
    ask: `
      petter:wow|それ、兄ちゃんの 糸まきだ！ 名前、半分 ほって あきちゃった やつ！
      petter:sad|……でも、兄ちゃん、いま 港なんだ。船で 五日。
      fin:think|名前が あれば、とどくかも しれない。
      petter:happy|名前なら ある！ 兄ちゃんに 書いてもらったやつ！ ……貸すだけ だからな！
      @tag petterbro lend`,
    hints: ['「どこへ」に、遠くの人の名札を 置いても いい。', '「どれを」かごの 糸まき、「どうする」ヴェル、「どこへ」トマス。'],
    now: w => !w.F('back_lostreel') ? null : w.later('back_lostreel') ? ['丘の ペッテルに、話しかけてみよう。返事が とどいている ころだ。'] : ['糸まきは、いま 海の上。返事が とどくのは、早くても つぎの日。', C.canRest(w) ? '談話室の 暖炉に さわると、「ひと晩 休む」ことが できる。' : '話が 先へ 進めば、日も かわる。'],
    on: [{ when: (w, c) => C.isCast(c) && c.to && c.to.name === 'petterbro' && c.R.some(r => r.e.id === 'lostreel' && r.ev === 'drawn') && !w.F('back_lostreel'), set: 'back_lostreel', txt: `
        @cue reel_fly
        -|糸まきは からからと まわって、糸を ひとすじ のばしながら、海の ほうの 空へ 消えた。
        petter:wow|……いった。すっげー。……ほんとに、いった。` }],
    done: (w, c) => w.F('back_lostreel') && c.kind === 'talk' && c.who === 'petter' && w.later('back_lostreel'),
    end: `
      petter:laugh|来た！ 小包！ 海の におい！ 兄ちゃんから！！
      @read broletter
      petter:happy|名札、やるよ！ おれは、また 書いてもらう。……つぎに 帰ってきた時に！
      @tag petterbro
      @item cookie 1`, exp: 15 };

  Q.crown = { name: '七本の髪かざり', at: 'hall', who: 'odile', open: 'step>=m1&back_lostcrown', auto: 1, t: '校長先生の おじいさんの 声を さがす。（オーディル校長）',
    ask: `
      odile:sad|影を 七つ 見て、七つ 作った。祖父は、だまって 取りあげた。……理由は、聞けなかった。
      nils:think|……二層の棚に、塔が 七本の びんが あった。`,
    hints: ['塔の 二層に、蝋の塔が 七本 おしてある 小びんが ある。', '「どれを」古い 小びん、「どうする」ヴェル、「どこへ」オーディル。'],
    done: (w, c) => w.F('v_seven') && c.kind === 'talk' && c.who === 'odile',
    end: `
      -|話を 聞いて、校長は しばらく 窓の外を 見ていた。
      odile:calm|……「わしにも、七つ、見えていた」。そう 言ったのだな。
      odile:smile|わたしは、五十年、ひとりで 数えていると 思っていた。……礼を させなさい。
      @give rousoku
      -|次の日から、校長の 髪かざりは、七本に なった。だれも、気づかなかった。`, exp: 15 };

  Q.libra = { name: '見習い司書の冬', at: 'library', who: 'libra', open: 'knows:mira', t: 'うすれた字を、おなじ字のある ものから 写す。三か所。（見習い司書 リブラ）',
    ask: `
      libra:sad:リブラ|……ジガ、ウスイ。ワタシノ 字、キッテ、ハッタ。……ワタシ、ヘッタ。
      hegel:worry|また、やせたのですか！ ……どうか、あなたの 体を つかわないで ください。
      fin:think|おなじ字が、ほかの所に のこっていれば。……写して あげられる。`,
    hints: ['うすれた本の まえに、なんの 字の本かが 分かる 手がかりが ある。', '水鉢には「みず」、読書ランプには「ひかり」。……かくれんぼの本には？', '「ニル」の字は、どの本にも ない。……三人の なかに、ひとり。'],
    on: ['pale1', 'pale2', 'pale3'].map((id, i) => ({
      when: (w, c) => C.isCast(c) && c.R.some(r => r.e.id === id && r.ev === 'copy') && c.letter === ['ak', 'lumi', 'nil'][i] && !w.F(id), set: id,
      txt: ['libra:happy:リブラ|……「ミズ」。ヨメル。……ヨメル！', 'libra:happy:リブラ|……「ヒカリ」。……マブシクナイ。アタタカイ。', `
        -|ニルスの 札から 写した字が、かくれんぼの 本に、すっと なじんだ。
        nils:shy|……ぼくの字で、よければ。
        libra:calm:リブラ|……「ナイ」。コノ字、シッテル。……ナガイコト、オナカニ、イタ。`][i] })),
    done: w => w.F('pale1') && w.F('pale2') && w.F('pale3'),
    end: `
      libra:calm:リブラ|ナフダ。……ジハ、カケナイ。ダカラ、オッタ。
      -|四つに 折った、羽の かたちの 紙。ひらいても、なにも 書いていない。でも、だれの ものかは すぐ 分かる。
      @tag libra
      hegel:happy|……目録に、新しい らんを 作りましょう。「折り紙」と。`, exp: 15 };

  Q.hide = { name: 'かくれんぼの七人目', at: 'court', who: 'hidekids', open: 'step>=m1', t: '一年生の かくれんぼの、おにに なる。（かくれんぼ組）',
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
        lotta:think|六人、ぜんいん いるよ？ ……じゃあ、七つ目の声は？
        @if shown:hk7
        nils:wow|……ほら。六人の うしろに、もう ひとり。
        @else
        nils:calm|……あそこ。灯りの つかない 影が、ある。
        @end` }],
    done: w => w.F('hide6') && C.cond.shown(w, 'hk7'), // 六人と 七つめが、どんな 順ばんで あらわれても いい
    end: `
      -|ぶわっと 影が ふくらんで、大きな猫が、しっぽを ぱたぱた ふっていた。
      @if step>=q4
      lotta:laugh|塔の 猫！ また、ついてきたの？
      @else
      @if ch1:kagemet
      lotta:laugh|森の カゲヒョウ！ ……あそびたかったの！？
      @else
      lotta:wow|おっきい！ ……ねこ！？ ……あそびたかったの！？
      @end
      @end
      hidekids:laugh:かくれんぼ組|「「しちにんめーーー！」」
      hidekids:happy:かくれんぼ組|「「おしえてあげる！ かくれて、でてくると つよいの！」」「「もういいかい、って いうの！」」
      @charm moiikai
      @set kage_friend`, exp: 15 };

  const memoLast = w => { const c = w.F('ch1') || {}; return c.duelN > 0 ? '負けたままだ。' + (c.duelN > 1 ? '（線が ' + '一二三四五六七八九'[Math.min(c.duelN, 9) - 1] + '本 引いてある）' : '') : c.side && c.side.duel ? '決着が、まだだ。' : '一度も、やっていない。'; };
  C.memo = {
    1: '「塔がある」\n——ぼくの字だ。つまり、ぼくが 書いた。', 2: '「だれも信じるな。ぼくも 信じるな」\n——うらに、小さく。「だが、ぼくの字は 信じろ」', 3: '「二層。読むな」\n——インクが にじむほど、強く 線が 引いてある。',
    4: '「三人は、知っている。聞けば いい。……聞けるか、ぼくに」', 5: w => `フィンへ。\n${memoLast(w)}\n冬至の あと、中庭で 待つ。\nわすれていたら、この紙を 見せてくれ。\nアクセル`
  };
  Q.memo = { name: 'アクセルの覚え書き', at: 'court', who: 'memo', open: 'step>=m1', auto: 1, t: '学院じゅうに 落ちている、アクセルの字の 紙きれを 集める。',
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
    on: [{ early: 1, when: (w, c) => C.isCast(c) && !w.F('c_korobi') && (c.to && c.to.name === 'pupilA' && c.R.some(r => r.e.kind === 'korobi')), set: 'c_korobi', txt: `
        @set f_korobi
        -|雪だるまが、ぴたりと とまった。それから、学院の ほうへ、まっすぐ ころがりだした。
        @if q_korobi2${MEET}
        @end` }],
    done: w => w.F('c_korobi') || w.F('f_korobi') && !w.later('f_korobi'), // 前の日に 止めてあっても、また 立っているうちは おわらない
    end: `
      @if c_korobi${MEET}
      @else
      -|雪だるまは 雪の山に なった。……つぎの朝には、また おなじ所に 立っている。さがしものは、まだ 見つからない。
      @end
      @item hoshi 1`, exp: 15 };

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
  Q.snow = { name: '雪像くらべ', at: 'town', who: 'lamper', open: 'step>=j3b', t: '広場の雪に 三つまで 言葉を かけて、作品に する。何度でも。（点灯夫の オーレ）',
    ask: `
      lamper:happy|雪像くらべだ。言葉は 三つまで。審査は、わしと、ハンネと、バルドル。
      lotta:happy|題名は わたしが つける！ ぜったい、わたし！`,
    hints: ['オーレは 灯り、ハンネは ふくらみ、バルドルは かたさが すき。', '雪は、はじめから 少し かたい。もう 一度 冷やすと、もっと しまる。', '「ルフ」で ふわり、「ノン・イグ」で かたく、灯りは 街灯から『ミラ』で。'],
    family: ['einar:calm|……足もとが、いい。くずれん。', 'greta:laugh|うちの子の！ あれ、うちの子の！', 'tilda:happy|一等！ ぜったい 一等！', 'yorn:smile|おお、これは……ええのう。', 'maren:smile|ニルスも 手つだったの？ ……そう。'],
    done: w => w.F('snowbest') >= 1,
    end: '@item ringo 1', perfect: `
      lamper:wow|三人とも まるを つけるとは。……十年ぶりだ！
      @give yukidama`, exp: 15 };

  // ================= 落としもの 八つ =================
  C.lost = {
    lostsock: { owner: 'pupilB', clue: ['fin:think|はき口に「オ」。……書きかけだ。', 'lotta:think|ちょっと ねむそうな におい。', 'nils:calm|……影が、ころんと 横に なってる。'] },
    lostglove: { owner: 'borg', clue: ['fin:think|内がわに 刺しゅうが ある。手が、二つ ならんだ もよう。', 'lotta:wow|頭が 入った！ 前が 見えない！', 'nils:calm|……影のほうが、岩より 大きい。'], back: `
      borg:cry|……これ……ちいさいころ……なくした……。
      -|小さいころの 手袋なのに、いまの手に ぴったり だった。苔の編み目は、のびるらしい。
      borg:smile|……対の 手袋……片方が あったかいと……もう片方も あったかい……。……まじない……あげる……。
      @charm futatsu` },
    lostcrown: { owner: 'odile', clue: ['fin:think|紙と 針金の 塔。……七本 ある。', 'lotta:happy|ちっちゃい子が 作ったんだね。のりが はみ出てる。', 'nils:calm|……数えて、作ったんだ。七つ。'], back: `
      odile:blank|………………。
      -|校長は、髪かざりを 手のひらに のせたまま、だいぶ 長いあいだ、だまっていた。
      odile:calm|……六つの時に、作った。` },
    lostflute: { owner: 'morten', clue: ['fin:think|パンの かたち。……名前は、けずれて 読めない。', 'lotta:laugh|ぷう！ ……あはは、ぷうだって！', 'nils:calm|……影から、いいにおいが する。'], back: `
      morten:wow|おお……！ ぷう。……ぷう！ この音だ！
      morten:shy|家の言葉が 言えない子でね。パン屋の子なのに、「ふくらめ」だけが、どうしても。……姉が 焼いて、わたしは 横で、これを 吹いていた。
      morten:smile|吹くと、生地が ふくらむ 気が したんだ。……気が しただけ、だがね。
      @item cookie 1` },
    lostlens: { owner: 'hegel', clue: ['fin:think|のぞくと、字が 大きく見える。', 'lotta:wow|「しーっ」って 言った！ めがねが！', 'nils:calm|……影が、片足で 立ってる。'], back: `
      hegel:wow|三つ目の 予備！ ……二つ目は、どこかと さがしておりました。
      nils:calm|……頭の、上。
      hegel:shy|……。……しーっ。
      @item cookie 1` },
    losthammer: { owner: 'uncle', clue: ['fin:think|柄に ほってある。「高いところ きんし」。', 'lotta:think|この にぎり、うちの 店のだ。……でも、わたしのじゃ ない。', 'nils:calm|……影が、屋根の上に ある。'], back: `
      uncle:wow|おおっ！？ こりゃ、じいさまの 金づちじゃねえか！
      uncle:laugh|屋根から おりられなくなって、泣きながら 落としたやつだ！ わはは！ ……言うなよ。
      uncle:happy|礼だ。杖を 一本、ただで 鍛えて やる。星鉄も いらねえ！
      @set freeforge` },
    lostreel: { owner: 'petterbro', clue: ['fin:think|ほった字が、半分で 終わってる。「ト」……。', 'lotta:think|くんくん。……海！ 海の においだ！', 'nils:calm|……影が、遠くを 向いてる。'] },
    lostspoon: { owner: null, clue: ['fin:think|花の ほりもの。……じいちゃんが、名前を 思いだせなかった 花だ。', 'lotta:sad|どの名札を 置いても、ぴくりとも しないね。', 'nils:calm|……影が、ない。……ううん。すごく、うすい。'], note: 'まだ 返せない' }
  };
  C.lostCount = w => Object.keys(C.lost).filter(i => C.lost[i].owner && w.F('back_' + i)).length;
  // 返す会話が はじまる時：本人に 話しかけて、その品の持ち主だと 分かっている（名札で引かれた）か、手がかりを三つ とも見た
  C.canGive = (w, id, who) => C.lost[id].owner === who && w.F('took') && !w.F('back_' + id) && (w.F('own_' + id) || w.F('clue_' + id));

  // ================= 小びん 四本 =================
  C.vials = {
    vialbread: { to: 'morten', flag: 'v_bread', voice: '「言えなくても、いいのよ。……そう 言えば、よかった」', after: 'fin:think|（パン屋さんの 声だ。……モルテン先生に、聞かせて あげられたかな）' },
    vialseven: { to: 'odile', flag: 'v_seven', voice: '「……わしにも、七つ、見えていた」', after: 'nils:calm|……ずっと、言えなかったんだ。' },
    vialsea: { to: 'fin', flag: 'v_sea', voice: '「言葉を、渡してやれなくて……すまん」', after: 'fin:blank|（……父さんの、声だ）' },
    vialhush: { to: null, flag: 'v_hush', voice: '（小さく、息を すう音。……それきり）', only: '棚に もどす', after: `
      nils:blank|……これ。
      -|ニルスは びんの札を 見て、すぐに うらがえした。それから、棚の いちばん おくに、そっと もどした。
      nils:calm|……いいんだ。まだ。` }
  };

  // ================= うつりもの 五つ =================
  C.mirages = {
    m_star: { at: 'court', what: '小さな星', give: '@item hoshi 1', txt: '-|氷の中で 光っていた 星が、ことんと 手の中に 落ちた。……つめたくて、少し あたたかい。鉄の においが する。' },
    m_cock: { at: 'hill', what: '風見どり', give: '@item hoshi 1', txt: '-|池の氷の上に、鉄の 風見どりが 立っていた。風車の屋根には、むかしから なにも ない。……尾羽の 先が、星の 鉄だ。' },
    m_bread: { at: 'town', what: 'かごいっぱいのパン', give: '@item toji 5', txt: '-|窓の下に、かごが あらわれた。冬至パンが、五つ。……まだ、あたたかい。' },
    m_book: { at: 'library', what: '一冊の本', give: '@read winterbook', txt: '-|窓ぎわの 机に、うすい本が 一冊 のっていた。題は『冬至の席の したく』。' },
    iceboat: { at: 'lake', flag: 'm_boat', what: '小舟', give: '', txt: '-|氷の上に、小舟が ことんと あらわれた。これなら、沖まで すべって 行ける。' }
  };

  // ================= 遠よび =================
  C.far = {
    town: { ok: ['ig', 'lumi', 'copy:ig', 'copy:lumi'], next: 'lamper:wow|ゆうべ、だれか わしの町を 呼んだかね。', late: 'lamper:wow|このあいだ、だれか わしの町を 呼んだかね。',
      stop: (w, words) => w.step === 'j2' && words.some(t => t.w === 'nil' && !t.neg) }, village: { ok: ['vel', '-vel'], next: 'tilda:happy|きのう、一分 はやかった！', late: 'tilda:happy|このあいだ、一分 はやかった！' },
    court: { ok: ['ig', 'som'], next: '-|かくれんぼ組が、噴水の ふちに ならんで、足湯を していた。' }, library: { ok: ['som', 'ami'], next: 'hegel:calm|大辞典が、よく 眠っております。……お礼に、ひざかけを どうぞ。' },
    hill: { ok: ['vel', 'ak'], next: 'inga:happy|朝いちばんの 風だったよ！ ほら、パンを 持ってきな！\n@item pan 1' }, forest: { ok: ['som', 'lumi'], next: '-|フクロウの大木の 下に、羽根が 一枚 落ちていた。とても やわらかい。' },
    ruin2: { ok: [], never: 1 } // 名のない間。どの言葉でも 呼べない
  };
  /* 呼んだ所へ 行った時の お礼。次の日から 一度だけで、夜の あいだは まつ。late は、二日より あとに 行った時の 言いかた */
  C.farNext = (w, id) => { const f = C.far[id], k = 'far_' + id; return !f || !f.next || !w.later(k) || w.F('heard_' + k) || C.night(w) ? '' : f.late && w.F('day') - w.F(k) > 1 ? f.late : f.next; };
  C.farHit = (w, place, tok, copied) => { const f = C.far[place]; if (!f) return 'far'; if (f.never) return 'noname'; const k = (copied ? 'copy:' : tok.neg ? '-' : '') + tok.w; return f.ok.includes(k) ? 'far:ok' : 'far'; };
  /* 冬至の夜、この 一文で 町の街灯が ともったか。町の絵に 灯り（じかに、または 写して）、または オーレの名札に 灯りの言葉か 目をさます言葉。
   * 前に 呼んだことの 有る無し（far_town）は 見ない。その夜の 一文だけで きまる */
  C.rouse = ['ig', 'lumi', 'tor', '-som'];
  C.townLit = c => C.isCast(c) && !!c.who && (!!c.ok && c.who.place === 'town' || c.who.name === 'lamper' && c.R.some(r => r.ev !== 'noname') && !c.words.some(t => t.w === 'nil' && !t.neg) && c.words.reduce((on, t) => C.rouse.includes((t.neg ? '-' : '') + t.w) || on && !(t.w === 'som' && !t.neg), false));
  // 地図の絵。羅針盤は どかすと 湖が あらわれる。from より前は、どの言葉でも うごかない
  C.mapHit = (w, id, k) => { const m = C.mapArt[id]; return C.order(w.step) >= C.order(m.from) && m.ok.includes(k); };
  C.mapArt = { compass: { from: 'y1', ok: ['vel', '-nil', '-gran', 'ruf'], set: 'lake', else: '羅針盤は、すまして 北を さしている。' } };

  // ================= まじない 四つ =================
  C.charms = {
    itaino: { name: 'いたいの とんでいけ', words: ['sana', 'vel'], on: 'pal', to: 'foe', by: 'maren', t: '傷が なおり、なおった分の いたみが 相手へ 飛ぶ。', early: 'maren:wow|あら。……どこで、それを。うちの 母の、母の おまじないよ。', clue: ['医務室の 貼り紙。「いたいところに 手を。それから……→」。矢じるしの 先が、消えかけている。'] },
    nenneko: { name: 'ねんねこ ほい', words: ['som', 'ami'], on: 'foe', by: 'pupilB', by2: 'pupilA', t: '眠りが 一巡 長くなる。目をさました あとも、しばらく ぼんやり。', early: 'pupilB:wow|……どこで、それを。……うちの ばあちゃんしか、知らないのに。', clue: ['オーケは『ソム』の あと、かならず 手を にぎる。'] },
    moiikai: { name: 'もういいかい', words: ['nil', 'nil-'], on: 'pal', by: 'hidekids', t: 'かくれて、出てくる。つぎの一手が 二倍。', early: 'hidekids:wow:かくれんぼ組|「「なんで しってるのーー！？」」', clue: ['影だけに なった子が、とび出してくると、みんな びっくりする。'] },
    futatsu: { name: 'ふたつで ひとつ', words: ['ami', 'mira'], on: 'pal', to: 'pal', by: 'borg', t: 'しばらくの あいだ、片方を なおすと、もう片方も なおる。', early: 'borg:wow|……！ ……それ……うちの……。', clue: ['手袋の 内がわの 刺しゅう。二つの手が、おなじ字を にぎっている。'] }
  };
  C.asCharm = fx => Object.keys(C.charms).find(k => { const q = C.charms[k].words; return fx.length === q.length && fx.every((t, i) => t.w + (t.neg ? '-' : '') === q[i]); }) || null;

  // ================= じっけん記録 ふえる十六 =================
  C.records = [
    ['c_fire', '写しの火', '燃えないものにも、火を 持たせられる。もとの 火は、へらない。'], ['c_ice', '写しの氷', '氷の つめたさは、だれかに 分けられる。'], ['c_light', '写しの光', '灯りは、いくつにでも なる。'], ['c_sleep', '写しの眠り', '先に 眠った だれかの、眠けを 借りる。'],
    ['c_heavy', '写しの重さ', '重いものの となりに、軽いものが いたら。'], ['c_stone', '写しの石', 'まだ 言えない字の 力も、ものから 借りられる。'], ['c_copy', '写しの写し', '写した字を、もう一度 写すと？'], ['fade', '字のうすれ', '写した字は、しばらくすると……。'],
    ['real', 'うつっているのに ない', '鏡や 氷を、よく 見てみよう。'], ['futatsu', 'ふたつで ひとつ', '「なかま」を、「うつす」。'], ['itaino', 'いたいの とんでいけ', 'なおした いたみは、どこへ 行くのだろう。'], ['nenneko', 'ねんねこ ほい', '眠らせて、手を にぎる。'],
    ['moiikai', 'もういいかい', 'かくれて、出てくる。'], ['noname', '返事のない名前', '名前の 書いていない 場所を、呼んでみたら。'], ['faint', 'とおい返事', 'ここに いない人の 名札で 呼ぶと。'], ['drawn', '持ち主のほうへ', '「どこへ」に、ものの 持ち主を。']
  ];
  C.recOf = (ev, letter, copied) => ev === 'copy' ? { ig: 'c_fire', ak: 'c_ice', ice: 'c_ice', lumi: 'c_light', som: 'c_sleep', heavy: 'c_heavy', ruf: 'c_heavy', tera: 'c_stone' }[copied ? 'copied' : letter] || (copied ? 'c_copy' : null) : ev;

  // ================= だれにも言わない、隠しもの =================
  C.secrets = {
    snowball_odile: { at: 'court', do: '中庭で、校長先生に 雪玉を 当てる', txt: '-|ぼふっ。……校長先生は、よけなかった。「よろしい」とも、言わなかった。', later: { at: 'class', txt: '-|フィンの 机に、完ぺきに まるい 雪玉が 一つ、のっていた。' } },
    seventh_lamp: { at: 'town', do: '街灯を 六本 しらべてから、もう一本 しらべる', set: 'm_seven', txt: 'fin:think|（一、二、三、四、五、六。……あれ、もう 一本）' },
    windowsill: { at: 'tw7', do: 'お礼の品を 持って、七層へ 行く', txt: '-|窓べに、みんなの お礼の品が、一つずつ ならんでいる。影の人が、名前を 声に出して、順に さわった。' },
    never_opened: { at: 'class', do: '名札帳を 一度も ひらかずに x2 へ', txt: 'nils:worry|（だまって、名札帳の 一枚目を ひらいてくれた）' },
    fluff_cat: { at: 'town', do: '冬毛の ふわふわを、ネコに 見せる', txt: '-|ミケが、ふわふわの 上で 三回 まわって、眠った。……起きるまで、返してもらえない。' }
  };
  // 雪かきの山 五つ。片づけると コインと、だれかの 手ぶくろ
  C.heaps = { heap1: 'court', heap2: 'hill', heap3: 'town', heap4: 'town', heap5: 'village', coin: 6, clear: e => !e || !e.s.ice || e.s.up > 0 || C.moved(e) || e.size < e.size0, txt: '-|雪の下から、だれかの 手ぶくろと、コインが 六まい。' };
  if (typeof module !== 'undefined') module.exports = C;
})(typeof window !== 'undefined' ? window : globalThis);
