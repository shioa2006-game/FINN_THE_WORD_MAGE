# 第二章　台本原文

[章の索引](README.md) ・ [場面の設計](SCENES.md) ・ [任意会話](OPTIONAL.md) ・ [反応](REACTIONS.md)

各行の ID は出典へのリンク。引用には `SCRIPT.md#ch02-番号` を使う。話者は表示名・内部 ID・表情。右端は、台本のどこで流れるかと条件。「もし」は `@if`、条件の書き方は [データの書式](../../../lab/content-phase5-3-a1/docs/FORMAT.md) を参照。

原文は制作室の定義（`lab/content-phase5-3-a1/data/`）。Phase 5.3-B で本編へ移すまで、修正はそちらへ行い、`node lab/content-phase5-3-a1/tools/story.cjs --write` で作り直す。

以下は自動生成。

<!-- story:auto:start -->

[w1　ニルス、雪だよ](#w1) ・ [w2　忘れられる塔](#w2) ・ [w3　名ざしの授業](#w3) ・ [w4　名札あつめ、一人目](#w4) ・ [w5　校長のゆるし](#w5) ・ [o1　名前を聞く扉](#o1) ・ [o2　なくしたもの](#o2) ・ [o3　言いそびれた言葉](#o3) ・ [o4　夜明けまでに](#o4) ・ [m1　持ち主のところへ](#m1) ・ [m2　ブリュン先生のけいこ](#m2) ・ [q1　歌われなくなった歌](#q1) ・ [q2　消えた村](#q2) ・ [q3　字をぬすむカラス](#q3) ・ [q4　雪のない畑](#q4) ・ [j1　わすれられた約束](#j1) ・ [j2　町が、返事をする](#j2) ・ [j3　冬至の市](#j3) ・ [j4　もどるもの](#j4) ・ [j5　だれも来ない部屋](#j5) ・ [j6　鏡](#j6) ・ [j7　灯りのぬし](#j7) ・ [y1　羅針盤の下](#y1) ・ [y2　フィンの家](#y2) ・ [x1　春休みの前の日](#x1) ・ [x2　返事](#x2) ・ [xx　おなじ日の午後](#xx)

<a id="w1"></a>

## w1　ニルス、雪だよ　snow / lounge

| ID・出典 | 区分／話者 | 原文・指示 | 呼出箇所・条件 |
|---|---|---|---|
| <a id="ch02-00001"></a>[ch02-00001](../../../lab/content-phase5-3-a1/data/act1.js#L11) | めあて | 戸を ふさいでいる 雪を、なんとかする | w1.goal |
| <a id="ch02-00002"></a>[ch02-00002](../../../lab/content-phase5-3-a1/data/act1.js#L12) | しるべ | 戸の むこうが、まっしろだ。さわると、札がひらく。 | w1.hints<br>一つめ |
| <a id="ch02-00003"></a>[ch02-00003](../../../lab/content-phase5-3-a1/data/act1.js#L12) | しるべ | 雪は 冷たくて、ぬれている。あたためるか、水の字を とってしまうか。それとも、どかすか。 | w1.hints<br>二つめ |
| <a id="ch02-00004"></a>[ch02-00004](../../../lab/content-phase5-3-a1/data/act1.js#L12) | しるべ | 「どれを」に 雪でふさがった戸、「どうする」に イグ。 | w1.hints<br>三つめ |
| <a id="ch02-00005"></a>[ch02-00005](../../../lab/content-phase5-3-a1/data/act1.js#L14) | 指示 | @cue white | w1.intro<br>はじめ |
| <a id="ch02-00006"></a>[ch02-00006](../../../lab/content-phase5-3-a1/data/act1.js#L15) | ロッタ / lotta / laugh | ニルーーース！！ ゆきーーー！！ | 同上 |
| <a id="ch02-00007"></a>[ch02-00007](../../../lab/content-phase5-3-a1/data/act1.js#L16) | 指示 | @cue winterdorm | 同上 |
| <a id="ch02-00008"></a>[ch02-00008](../../../lab/content-phase5-3-a1/data/act1.js#L17) | ニルス / nils / sleepy | ……おはよう、ロッタ。 | 同上 |
| <a id="ch02-00009"></a>[ch02-00009](../../../lab/content-phase5-3-a1/data/act1.js#L18) | 地の文 | 毛布の山が、あちこちで もぞもぞ動いた。「おはよう、ニルス」「おはよ……ニルス」 | 同上 |
| <a id="ch02-00010"></a>[ch02-00010](../../../lab/content-phase5-3-a1/data/act1.js#L19) | ロッタ / lotta / happy | ほらね！ みんな、おぼえてる！ 毎朝 さけんだ かいが あった！ | 同上 |
| <a id="ch02-00011"></a>[ch02-00011](../../../lab/content-phase5-3-a1/data/act1.js#L20) | オーケ / pupilB / sleepy | ……おれは、雪より 毛布……。 | 同上 |
| <a id="ch02-00012"></a>[ch02-00012](../../../lab/content-phase5-3-a1/data/act1.js#L21) | フィン / fin / wow | 見て、戸が。……雪で、ふさがってる。 | 同上 |
| <a id="ch02-00013"></a>[ch02-00013](../../../lab/content-phase5-3-a1/data/act1.js#L22) | ロッタ / lotta / brave | わたしのハンマー、中庭がわの 物置なのに！ フィン、言葉で あけて！ | 同上 |
| <a id="ch02-00014"></a>[ch02-00014](../../../lab/content-phase5-3-a1/data/act1.js#L24) | 惜しい時 | 見えなくなった！ ……けど、まだ つめたい！ | w1.near<br>惜しい結果のあと |
| <a id="ch02-00015"></a>[ch02-00015](../../../lab/content-phase5-3-a1/data/act1.js#L24) | 惜しい時 | びくとも しない！ もう一回！ | 同上 |
| <a id="ch02-00016"></a>[ch02-00016](../../../lab/content-phase5-3-a1/data/puzzles.js#L10) | 成立条件 | 戸の前に 雪が ない（とけた・消えた・浮いた・どいた） | w1.puzzle |
| <a id="ch02-03107"></a>[ch02-03107](../../../lab/content-phase5-3-a1/data/puzzles.js#L11) | 必須語の解 | とかす | w1.ways |
| <a id="ch02-00018"></a>[ch02-00018](../../../lab/content-phase5-3-a1/data/puzzles.js#L11) | 必須語の解 | 水気を なくす | 同上 |
| <a id="ch02-00019"></a>[ch02-00019](../../../lab/content-phase5-3-a1/data/puzzles.js#L11) | 必須語の解 | 浮かせる | 同上 |
| <a id="ch02-03108"></a>[ch02-03108](../../../lab/content-phase5-3-a1/data/puzzles.js#L11) | 必須語の解 | どかす | 同上 |
| <a id="ch02-00021"></a>[ch02-00021](../../../lab/content-phase5-3-a1/data/puzzles.js#L11) | 必須語の解 | なにもかも とかす | 同上 |
| <a id="ch02-00022"></a>[ch02-00022](../../../lab/content-phase5-3-a1/data/act1.js#L26) | 指示 | @se slam | w1.outro<br>できたあと |
| <a id="ch02-00023"></a>[ch02-00023](../../../lab/content-phase5-3-a1/data/act1.js#L27) | 地の文 | どさっ。朝の光と、つめたい風が、いっしょに 入ってきた。 | 同上 |
| <a id="ch02-00024"></a>[ch02-00024](../../../lab/content-phase5-3-a1/data/act1.js#L28) | 指示 | @look 300 300 1.35 | 同上 |
| <a id="ch02-00025"></a>[ch02-00025](../../../lab/content-phase5-3-a1/data/act1.js#L29) | フィン / fin / think | （窓の霜に……字？ 見たことのない かたちだ。……さむくて、目が あけていられない） | 同上 |
| <a id="ch02-00026"></a>[ch02-00026](../../../lab/content-phase5-3-a1/data/act1.js#L28) | 指示 | @look | 同上 |
| <a id="ch02-00027"></a>[ch02-00027](../../../lab/content-phase5-3-a1/data/act1.js#L31) | 指示 | @set seen\_frost | 同上 |
| <a id="ch02-00028"></a>[ch02-00028](../../../lab/content-phase5-3-a1/data/act1.js#L32) | ロッタ / lotta / laugh | いちばんのり、もーらった！ | 同上 |
| <a id="ch02-00029"></a>[ch02-00029](../../../lab/content-phase5-3-a1/data/act1.js#L33) | 指示 | @set snowout | 同上 |

<a id="w2"></a>

## w2　忘れられる塔　snow / court

| ID・出典 | 区分／話者 | 原文・指示 | 呼出箇所・条件 |
|---|---|---|---|
| <a id="ch02-00030"></a>[ch02-00030](../../../lab/content-phase5-3-a1/data/act1.js#L36) | めあて | アクセル組と 雪合戦をする | w2.goal |
| <a id="ch02-00031"></a>[ch02-00031](../../../lab/content-phase5-3-a1/data/act1.js#L37) | しるべ | 相手の頭の上に、つぎに することが 出ている。 | w2.hints<br>一つめ |
| <a id="ch02-00032"></a>[ch02-00032](../../../lab/content-phase5-3-a1/data/act1.js#L37) | しるべ | 「とくだいの 雪玉」が 出たら、つぎの番は「息をつく」。身がまえれば、いたくない。 | w2.hints<br>二つめ |
| <a id="ch02-00033"></a>[ch02-00033](../../../lab/content-phase5-3-a1/data/act1.js#L37) | しるべ | 雪合戦の相手に イグ。雪が とけて、うんと こまる。 | w2.hints<br>三つめ |
| <a id="ch02-00034"></a>[ch02-00034](../../../lab/content-phase5-3-a1/data/act1.js#L39) | 地の文 | 中庭は まっしろだった。六つの塔も、獅子の背中も、雪の ぼうしを かぶっている。 | w2.intro<br>はじめ |
| <a id="ch02-00035"></a>[ch02-00035](../../../lab/content-phase5-3-a1/data/act1.js#L40) | フィン / fin / wow | （七つ目の塔にだけ、雪が ひとつも つもっていない） | 同上 |
| <a id="ch02-00036"></a>[ch02-00036](../../../lab/content-phase5-3-a1/data/act1.js#L41) | リヴ / pupilA / happy | ゆき！ すごーい！ ……あれ？ ねえ、あの塔—— | 同上 |
| <a id="ch02-00037"></a>[ch02-00037](../../../lab/content-phase5-3-a1/data/act1.js#L42) | 指示 | @wait 500 | 同上 |
| <a id="ch02-00038"></a>[ch02-00038](../../../lab/content-phase5-3-a1/data/act1.js#L43) | リヴ / pupilA / blank | ……えっと、なに 話してたっけ。……そうだ、雪！ | 同上 |
| <a id="ch02-00039"></a>[ch02-00039](../../../lab/content-phase5-3-a1/data/act1.js#L44) | シグネ / pupilC / smile | あら ほんと。いちばん右の、あの……。……雪だるま、今年ふうね。 | 同上 |
| <a id="ch02-00040"></a>[ch02-00040](../../../lab/content-phase5-3-a1/data/act1.js#L45) | アクセル / axel / smug | ふん、平民は のんきだな。いいか、あの塔は ぼくが 先に——。……先に、なんだ？ | 同上 |
| <a id="ch02-00041"></a>[ch02-00041](../../../lab/content-phase5-3-a1/data/act1.js#L46) | フィン / fin / worry | アクセル。手のひらに、なにか 書いてあるよ。 | 同上 |
| <a id="ch02-00042"></a>[ch02-00042](../../../lab/content-phase5-3-a1/data/act1.js#L47) | アクセル / axel / angry | 「塔がある」？ ……だれだ、ぼくの字を まねたのは！ | 同上 |
| <a id="ch02-00043"></a>[ch02-00043](../../../lab/content-phase5-3-a1/data/act1.js#L48) | ロッタ / lotta / sad | ……三人とも、わすれちゃった。 | 同上 |
| <a id="ch02-00044"></a>[ch02-00044](../../../lab/content-phase5-3-a1/data/act1.js#L49) | ニルス / nils / calm | ……目の前で。 | 同上 |
| <a id="ch02-00045"></a>[ch02-00045](../../../lab/content-phase5-3-a1/data/act1.js#L50) | アクセル / axel / smug | さては きみたちだな！ 決闘だ。……いや、冬だから、雪合戦だ！ | 同上 |
| <a id="ch02-00046"></a>[ch02-00046](../../../lab/content-phase5-3-a1/data/act1.js#L53) | 地の文 | それた 雪玉が、凍った噴水に ぼふっと 当たった。 | w2.outro<br>できたあと |
| <a id="ch02-00047"></a>[ch02-00047](../../../lab/content-phase5-3-a1/data/act1.js#L54) | 指示 | @look 800 440 1.35 | 同上 |
| <a id="ch02-00048"></a>[ch02-00048](../../../lab/content-phase5-3-a1/data/act1.js#L55) | フィン / fin / think | （雪が落ちて……氷の中に、字。談話室の窓と、おなじ かたちだ） | 同上 |
| <a id="ch02-00049"></a>[ch02-00049](../../../lab/content-phase5-3-a1/data/act1.js#L30) | 指示 | @look | 同上 |
| <a id="ch02-00050"></a>[ch02-00050](../../../lab/content-phase5-3-a1/data/act1.js#L57) | 指示 | @set seen\_ice | 同上 |
| <a id="ch02-00051"></a>[ch02-00051](../../../lab/content-phase5-3-a1/data/act1.js#L58) | リヴ / pupilA / laugh | あー、たのしかった！ で、どっちが 勝ったの？ | 同上 |
| <a id="ch02-00052"></a>[ch02-00052](../../../lab/content-phase5-3-a1/data/act1.js#L59) | アクセル / axel / pout | 引き分けだ。……前髪を ぬらしたのは、きみたちが はじめてだ。 | 同上 |
| <a id="ch02-00053"></a>[ch02-00053](../../../lab/content-phase5-3-a1/data/act1.js#L60) | ロッタ / lotta / happy | 秋にも ぬらしたよ！ | 同上 |
| <a id="ch02-00054"></a>[ch02-00054](../../../lab/content-phase5-3-a1/data/act1.js#L61) | モルテン / morten / happy | おーい、風邪をひくよ。一時間目は、【名前】の 授業だ。 | 同上 |

<a id="w3"></a>

## w3　名ざしの授業　snow / class

| ID・出典 | 区分／話者 | 原文・指示 | 呼出箇所・条件 |
|---|---|---|---|
| <a id="ch02-00055"></a>[ch02-00055](../../../lab/content-phase5-3-a1/data/act1.js#L64) | めあて | 「シルなもの」を えらんで、五つの箱を いちどに さわがせる | w3.goal |
| <a id="ch02-00056"></a>[ch02-00056](../../../lab/content-phase5-3-a1/data/act1.js#L65) | しるべ | 「どれを」には、性質を置ける。秋に 教室の火を まとめて消した時と、おなじだ。 | w3.hints<br>一つめ |
| <a id="ch02-00057"></a>[ch02-00057](../../../lab/content-phase5-3-a1/data/act1.js#L65) | しるべ | 箱は 木で、中は わら。「シルなもの」で、五つとも えらべる。 | w3.hints<br>二つめ |
| <a id="ch02-00058"></a>[ch02-00058](../../../lab/content-phase5-3-a1/data/act1.js#L65) | しるべ | 「言葉で えらぶ」で シル。「どうする」は、すきな言葉を。 | w3.hints<br>三つめ |
| <a id="ch02-00059"></a>[ch02-00059](../../../lab/content-phase5-3-a1/data/act1.js#L64) | 道案内 | 地図から「ウル語教室」へ 行く | w3.go |
| <a id="ch02-00060"></a>[ch02-00060](../../../lab/content-phase5-3-a1/data/act1.js#L68) | モルテン / morten / happy | 冬の授業を はじめよう。……教壇が せまくて、すまないね。標本の 引っこしが、終わらないんだ。 | w3.intro<br>はじめ |
| <a id="ch02-00061"></a>[ch02-00061](../../../lab/content-phase5-3-a1/data/act1.js#L69) | 地の文 | そっくりな 木箱が、五つ。わらを つめて、どれも「骨・われもの」と 書いてある。 | 同上 |
| <a id="ch02-00062"></a>[ch02-00062](../../../lab/content-phase5-3-a1/data/act1.js#L70) | モルテン / morten / smile | 中身は、手のひら竜の骨だ。五体とも、おなじ大きさ。箱の外からは、見わけが つかない。 | 同上 |
| <a id="ch02-00063"></a>[ch02-00063](../../../lab/content-phase5-3-a1/data/act1.js#L71) | モルテン / morten / normal | まず、おさらいだ。「シルなもの」で、五つ まとめて 話しかけてごらん。 | 同上 |
| <a id="ch02-03112"></a>[ch02-03112](../../../lab/content-phase5-3-a1/data/act1.js#L75) | 惜しい時 | 見えなくなった 箱が ある！ さきに、出して あげなくちゃ。 | w3.near<br>惜しい結果のあと |
| <a id="ch02-00064"></a>[ch02-00064](../../../lab/content-phase5-3-a1/data/act1.js#L76) | 惜しい時 | 一つだけだね。こんどは「言葉で えらぶ」で、五つ まとめて。 | 同上 |
| <a id="ch02-03113"></a>[ch02-03113](../../../lab/content-phase5-3-a1/data/act1.js#L76) | 惜しい時 | いま さわいだのは、${\['', '', '二つ', '三つ', '四つ'\]\[n\]}。五つ とも「シルなもの」だよ。いちどに、五つだ。 | 同上 |
| <a id="ch02-00065"></a>[ch02-00065](../../../lab/content-phase5-3-a1/data/act1.js#L79) | 指示 | @cue boxes | w3.outro<br>できたあと |
| <a id="ch02-00066"></a>[ch02-00066](../../../lab/content-phase5-3-a1/data/act1.js#L80) | 地の文 | がたごと、がたごと。五つの箱が、いっせいに さわいだ。 | 同上 |
| <a id="ch02-00067"></a>[ch02-00067](../../../lab/content-phase5-3-a1/data/act1.js#L81) | モルテン / morten / think | うん。五つとも、返事をした。……じつは、この中に 一体、わたしの 古い友だちが いてね。名前は【ヨハンナ】。 | 同上 |
| <a id="ch02-00068"></a>[ch02-00068](../../../lab/content-phase5-3-a1/data/act1.js#L82) | ロッタ / lotta / worry | えーっ。どの箱？ | 同上 |
| <a id="ch02-00069"></a>[ch02-00069](../../../lab/content-phase5-3-a1/data/act1.js#L83) | モルテン / morten / calm | 名前で 呼べばいい。……「ヨハンナ、ソム」。 | 同上 |
| <a id="ch02-00070"></a>[ch02-00070](../../../lab/content-phase5-3-a1/data/act1.js#L84) | 指示 | @cue johanna\_yawn | 同上 |
| <a id="ch02-00071"></a>[ch02-00071](../../../lab/content-phase5-3-a1/data/act1.js#L85) | 地の文 | まん中の箱だけが、ふわぁ、と 大きな あくびをした。 | 同上 |
| <a id="ch02-00072"></a>[ch02-00072](../../../lab/content-phase5-3-a1/data/act1.js#L86) | ロッタ / lotta / wow | 一つだけ！ 見えないのに！ | 同上 |
| <a id="ch02-00073"></a>[ch02-00073](../../../lab/content-phase5-3-a1/data/act1.js#L87) | めあて | 「どれを」に 札「ヨハンナ」を 置いて、すきな言葉を かける | w3b.goal |
| <a id="ch02-00074"></a>[ch02-00074](../../../lab/content-phase5-3-a1/data/act1.js#L88) | しるべ | 「どれを」の横に、「名札」の ならびが ふえている。 | w3b.hints<br>一つめ |
| <a id="ch02-00075"></a>[ch02-00075](../../../lab/content-phase5-3-a1/data/act1.js#L88) | しるべ | 札「ヨハンナ」を えらぶと、どの箱にいても、その子にだけ とどく。 | w3b.hints<br>二つめ |
| <a id="ch02-00076"></a>[ch02-00076](../../../lab/content-phase5-3-a1/data/act1.js#L88) | しるべ | 「どれを」に ヨハンナ、「どうする」に ルフ。……ほかの言葉でも いい。 | w3b.hints<br>三つめ |
| <a id="ch02-00077"></a>[ch02-00077](../../../lab/content-phase5-3-a1/data/act1.js#L89) | お手本 | 名札で 呼ぶ | w3b.coach<br>押した時だけ |
| <a id="ch02-00078"></a>[ch02-00078](../../../lab/content-phase5-3-a1/data/act1.js#L89) | お手本 | 「どれを」に 名札を置くと、見えなくても とどく。 | 同上 |
| <a id="ch02-00079"></a>[ch02-00079](../../../lab/content-phase5-3-a1/data/act1.js#L89) | お手本 | 先生の 授業の札「ヨハンナ」に、「ルフ」。箱が 一つだけ 浮く。 | 同上 |
| <a id="ch02-00080"></a>[ch02-00080](../../../lab/content-phase5-3-a1/data/act1.js#L92) | モルテン / morten / smile | この 授業の札を 貸そう。「どれを」に 置いて、すきな言葉を かけてごらん。 | w3b.intro<br>はじめ |
| <a id="ch02-00081"></a>[ch02-00081](../../../lab/content-phase5-3-a1/data/act1.js#L93) | 指示 | @tag johanna lend | 同上 |
| <a id="ch02-00082"></a>[ch02-00082](../../../lab/content-phase5-3-a1/data/act1.js#L95) | 惜しい時 | 「どれを」の ならびに、貸した札が あるよ。 | w3b.near<br>惜しい結果のあと |
| <a id="ch02-00083"></a>[ch02-00083](../../../lab/content-phase5-3-a1/data/act1.js#L97) | 地の文 | 箱の すきまから、骨の しっぽが ぱたぱた のぞいた。 | w3b.outro<br>できたあと |
| <a id="ch02-00084"></a>[ch02-00084](../../../lab/content-phase5-3-a1/data/act1.js#L98) | モルテン / morten / laugh | よろこんでいる。……おや、わたしの パンが ない。さっきまで ここに。 | 同上 |
| <a id="ch02-00085"></a>[ch02-00085](../../../lab/content-phase5-3-a1/data/act1.js#L99) | ロッタ / lotta / brave | 名前で 呼べば いいんだ！ パーーン！！ | 同上 |
| <a id="ch02-00086"></a>[ch02-00086](../../../lab/content-phase5-3-a1/data/act1.js#L100) | 指示 | @wait 700 | 同上 |
| <a id="ch02-00087"></a>[ch02-00087](../../../lab/content-phase5-3-a1/data/act1.js#L101) | 地の文 | ……しーん。 | 同上 |
| <a id="ch02-00088"></a>[ch02-00088](../../../lab/content-phase5-3-a1/data/act1.js#L102) | モルテン / morten / smile | 「パン」は、世界じゅうの パンの 呼び名だ。その一つの 名前では、ないんだよ。 | 同上 |
| <a id="ch02-00089"></a>[ch02-00089](../../../lab/content-phase5-3-a1/data/act1.js#L103) | ニルス / nils / calm | ……先生。ポケット。 | 同上 |
| <a id="ch02-00090"></a>[ch02-00090](../../../lab/content-phase5-3-a1/data/act1.js#L104) | モルテン / morten / shy | ……おや。 | 同上 |
| <a id="ch02-00091"></a>[ch02-00091](../../../lab/content-phase5-3-a1/data/act1.js#L105) | モルテン / morten / normal | 宿題だ。名前を 三つ、本人に 書いてもらうこと。勝手に 書いては いけないよ。名前は、その人の ものだからね。 | 同上 |
| <a id="ch02-00092"></a>[ch02-00092](../../../lab/content-phase5-3-a1/data/act1.js#L106) | 指示 | @tag johanna return | 同上 |
| <a id="ch02-00093"></a>[ch02-00093](../../../lab/content-phase5-3-a1/data/act1.js#L107) | 地の文 | 札を 返して ろうかに出ると、ニルスが 小さな帳面を さしだした。糸でとじた、手づくりの。 | 同上 |
| <a id="ch02-00094"></a>[ch02-00094](../../../lab/content-phase5-3-a1/data/act1.js#L108) | ニルス / nils / shy | ……これ。名札帳。まだ、一枚も 書いてない。 | 同上 |
| <a id="ch02-00095"></a>[ch02-00095](../../../lab/content-phase5-3-a1/data/act1.js#L109) | ニルス / nils / calm | 名前、わすれないように。……ぼくが、じゃないよ。みんなのが。 | 同上 |
| <a id="ch02-00096"></a>[ch02-00096](../../../lab/content-phase5-3-a1/data/act1.js#L110) | 指示 | @set tagbook | 同上 |

<a id="w4"></a>

## w4　名札あつめ、一人目　tagging / lounge

| ID・出典 | 区分／話者 | 原文・指示 | 呼出箇所・条件 |
|---|---|---|---|
| <a id="ch02-00097"></a>[ch02-00097](../../../lab/content-phase5-3-a1/data/act1.js#L114) | めあて | どこかで 寝ている オーケを、名札で 呼ぶ | w4.goal |
| <a id="ch02-00098"></a>[ch02-00098](../../../lab/content-phase5-3-a1/data/act1.js#L115) | しるべ | 名札で呼べば、見えなくても とどく。授業の ヨハンナと、おなじだ。 | w4.hints<br>一つめ |
| <a id="ch02-00099"></a>[ch02-00099](../../../lab/content-phase5-3-a1/data/act1.js#L115) | しるべ | 「どれを」に オーケの名札。返事を見れば、どこにいるか 分かる。 | w4.hints<br>二つめ |
| <a id="ch02-00100"></a>[ch02-00100](../../../lab/content-phase5-3-a1/data/act1.js#L115) | しるべ | 「どれを」に オーケ、「どうする」に ルフ。浮かんだ所が、オーケの いる所。 | w4.hints<br>三つめ |
| <a id="ch02-00101"></a>[ch02-00101](../../../lab/content-phase5-3-a1/data/act1.js#L114) | 道案内 | 地図から「談話室」へ 行く | w4.go |
| <a id="ch02-00102"></a>[ch02-00102](../../../lab/content-phase5-3-a1/data/act1.js#L117) | リヴ / pupilA / worry | フィン！ これ、オーケから あずかったの。 | w4.intro<br>はじめ |
| <a id="ch02-00103"></a>[ch02-00103](../../../lab/content-phase5-3-a1/data/act1.js#L118) | 地の文 | しわくちゃの紙に、「オーケ」。……さいごの一画が、紙の はしまで のびている。 | 同上 |
| <a id="ch02-00104"></a>[ch02-00104](../../../lab/content-phase5-3-a1/data/act1.js#L119) | 指示 | @tag pupilB | 同上 |
| <a id="ch02-00105"></a>[ch02-00105](../../../lab/content-phase5-3-a1/data/act1.js#L120) | リヴ / pupilA / pout | 書きながら 寝ちゃってね。ちょっと 目を はなしたら、もう どこにも いないの！ | 同上 |
| <a id="ch02-00106"></a>[ch02-00106](../../../lab/content-phase5-3-a1/data/act1.js#L121) | ニルス / nils / think | ……見えなくても。名前なら、とどく。 | 同上 |
| <a id="ch02-00107"></a>[ch02-00107](../../../lab/content-phase5-3-a1/data/act1.js#L123) | 惜しい時 | どこか うごいたような……。もう一回、ちがう言葉で！ | w4.near<br>惜しい結果のあと |
| <a id="ch02-00108"></a>[ch02-00108](../../../lab/content-phase5-3-a1/data/act1.js#L123) | 惜しい時 | ……ねえ。いま、毛布の山が 寝言 いった。 | 同上 |
| <a id="ch02-00109"></a>[ch02-00109](../../../lab/content-phase5-3-a1/data/puzzles.js#L12) | 成立条件 | オーケが 返事を して、居場所が 分かった | w4.puzzle |
| <a id="ch02-00110"></a>[ch02-00110](../../../lab/content-phase5-3-a1/data/puzzles.js#L12) | 必須語の解 | 浮かぶ | w4.ways |
| <a id="ch02-00111"></a>[ch02-00111](../../../lab/content-phase5-3-a1/data/puzzles.js#L12) | 必須語の解 | 「あちっ」 | 同上 |
| <a id="ch02-00112"></a>[ch02-00112](../../../lab/content-phase5-3-a1/data/puzzles.js#L12) | 必須語の解 | びしょぬれ | 同上 |
| <a id="ch02-00113"></a>[ch02-00113](../../../lab/content-phase5-3-a1/data/puzzles.js#L12) | 必須語の解 | らくになる | 同上 |
| <a id="ch02-00114"></a>[ch02-00114](../../../lab/content-phase5-3-a1/data/puzzles.js#L12) | 必須語の解 | 「……おう」 | 同上 |
| <a id="ch02-00115"></a>[ch02-00115](../../../lab/content-phase5-3-a1/data/puzzles.js#L12) | 必須語の解 | びりっ | 同上 |
| <a id="ch02-00116"></a>[ch02-00116](../../../lab/content-phase5-3-a1/data/puzzles.js#L12) | 必須語の解 | ひんやり | 同上 |
| <a id="ch02-00117"></a>[ch02-00117](../../../lab/content-phase5-3-a1/data/puzzles.js#L12) | 別解 | いびきが 大きくなる | 同上 |
| <a id="ch02-00118"></a>[ch02-00118](../../../lab/content-phase5-3-a1/data/puzzles.js#L12) | 別解 | 光る | 同上 |
| <a id="ch02-00119"></a>[ch02-00119](../../../lab/content-phase5-3-a1/data/act1.js#L125) | 指示 | @cue oke\_found | w4.outro<br>できたあと |
| <a id="ch02-00120"></a>[ch02-00120](../../../lab/content-phase5-3-a1/data/act1.js#L126) | 地の文 | 洗濯かごの山が もぞっと うごいて、オーケが、寝たまま 出てきた。 | 同上 |
| <a id="ch02-00121"></a>[ch02-00121](../../../lab/content-phase5-3-a1/data/act1.js#L127) | 指示 | @set out\_oke | 同上 |
| <a id="ch02-00122"></a>[ch02-00122](../../../lab/content-phase5-3-a1/data/act1.js#L128) | ロッタ / lotta / laugh | いたー！ ……まだ 寝てる！ | 同上 |
| <a id="ch02-00123"></a>[ch02-00123](../../../lab/content-phase5-3-a1/data/act1.js#L129) | オーケ / pupilB / sleepy | ……んー。あと 五分……。 | 同上 |
| <a id="ch02-00124"></a>[ch02-00124](../../../lab/content-phase5-3-a1/data/act1.js#L130) | フィン / fin / think | （うでに、字。……自分の、名前？） | 同上 |
| <a id="ch02-00125"></a>[ch02-00125](../../../lab/content-phase5-3-a1/data/act1.js#L131) | オーケ / pupilB / sleepy | ……これ？ わすれるから。……冬は、すぐ うすくなるんだよな。 | 同上 |
| <a id="ch02-00126"></a>[ch02-00126](../../../lab/content-phase5-3-a1/data/act1.js#L132) | ロッタ / lotta / happy | あはは、自分の名前だよ？ ……よーし、あと 二枚！ | 同上 |
| <a id="ch02-00127"></a>[ch02-00127](../../../lab/content-phase5-3-a1/data/act1.js#L133) | めあて | 学院の人に、名札を 書いてもらう（あと ${Math.max(0, 2 - FIRST.filter(w.has).length)}人） | w4b.goal<br>（進みぐあいで かわる） |
| <a id="ch02-00128"></a>[ch02-00128](../../../lab/content-phase5-3-a1/data/act1.js#L134) | しるべ | 学院の だれかに 話しかけよう。書いてくれるかは、聞いてみれば 分かる。 | w4b.hints<br>一つめ |
| <a id="ch02-00129"></a>[ch02-00129](../../../lab/content-phase5-3-a1/data/act1.js#L134) | しるべ | 中庭に リヴとシグネ。大図書館に ヘーゲル先生。大温室に モグ翁。 | w4b.hints<br>二つめ |
| <a id="ch02-00130"></a>[ch02-00130](../../../lab/content-phase5-3-a1/data/act1.js#L134) | しるべ | ブリュン先生は、まだ 書いてくれない。ほかの 四人から、二人。 | w4b.hints<br>三つめ |
| <a id="ch02-00131"></a>[ch02-00131](../../../lab/content-phase5-3-a1/data/act1.js#L137) | ロッタ / lotta / brave | 三枚 そろった！ ……ねえ、あたしも 書く！ だれの字より、大きく！ | w4b.outro<br>できたあと |
| <a id="ch02-00132"></a>[ch02-00132](../../../lab/content-phase5-3-a1/data/act1.js#L138) | 指示 | @tag lotta | 同上 |
| <a id="ch02-00133"></a>[ch02-00133](../../../lab/content-phase5-3-a1/data/act1.js#L139) | フィン / fin / happy | じゃあ、ぼくも。……自分の名前を 自分に わたすの、へんな感じ。 | 同上 |
| <a id="ch02-00134"></a>[ch02-00134](../../../lab/content-phase5-3-a1/data/act1.js#L140) | 指示 | @tag fin | 同上 |
| <a id="ch02-00135"></a>[ch02-00135](../../../lab/content-phase5-3-a1/data/act1.js#L141) | ロッタ / lotta / happy | ニルスのは？ | 同上 |
| <a id="ch02-00136"></a>[ch02-00136](../../../lab/content-phase5-3-a1/data/act1.js#L142) | ニルス / nils / shy | ……ぼくのは、いいよ。 | 同上 |
| <a id="ch02-00137"></a>[ch02-00137](../../../lab/content-phase5-3-a1/data/act1.js#L143) | めあて | モルテン先生と 話す | w4c.goal |
| <a id="ch02-00138"></a>[ch02-00138](../../../lab/content-phase5-3-a1/data/act1.js#L143) | しるべ | モルテン先生は、ウル語教室に いる。 | w4c.hints<br>一つめ |
| <a id="ch02-00139"></a>[ch02-00139](../../../lab/content-phase5-3-a1/data/act1.js#L143) | 道案内 | 宿題を、モルテン先生に 見せに 行く | w4c.go |
| <a id="ch02-00140"></a>[ch02-00140](../../../lab/content-phase5-3-a1/data/act1.js#L146) | モルテン / morten / happy | どれも、本人の字だ。みごと！ ……では、わたしも 一枚。 | w4c.outro<br>できたあと |
| <a id="ch02-00141"></a>[ch02-00141](../../../lab/content-phase5-3-a1/data/act1.js#L147) | 指示 | @tag morten | 同上 |
| <a id="ch02-00142"></a>[ch02-00142](../../../lab/content-phase5-3-a1/data/act1.js#L148) | 地の文 | こつ、こつ。箱のすきまに 紙を入れると、骨の 爪あとが 三本 ついて もどってきた。 | 同上 |
| <a id="ch02-00143"></a>[ch02-00143](../../../lab/content-phase5-3-a1/data/act1.js#L149) | モルテン / morten / laugh | ヨハンナも、書きたかったそうだ。……「ヨ」と 読める。たぶん。 | 同上 |
| <a id="ch02-00144"></a>[ch02-00144](../../../lab/content-phase5-3-a1/data/act1.js#L93) | 指示 | @tag johanna | 同上 |
| <a id="ch02-00145"></a>[ch02-00145](../../../lab/content-phase5-3-a1/data/act1.js#L151) | モルテン / morten / calm | そうだ、校長先生が 広間で 待っているよ。……塔の ことだろう。 | 同上 |

<a id="w5"></a>

## w5　校長のゆるし　tagging / hall

| ID・出典 | 区分／話者 | 原文・指示 | 呼出箇所・条件 |
|---|---|---|---|
| <a id="ch02-00146"></a>[ch02-00146](../../../lab/content-phase5-3-a1/data/act1.js#L163) | めあて | 校長先生に、聞きたいことを 聞く | w5.goal |
| <a id="ch02-00147"></a>[ch02-00147](../../../lab/content-phase5-3-a1/data/act1.js#L163) | しるべ | どちらから 聞いても いい。二つとも 聞ける。 | w5.hints<br>一つめ |
| <a id="ch02-00148"></a>[ch02-00148](../../../lab/content-phase5-3-a1/data/act1.js#L163) | 道案内 | 地図から「大広間」へ 行く | w5.go |
| <a id="ch02-00149"></a>[ch02-00149](../../../lab/content-phase5-3-a1/data/act1.js#L165) | オーディル / odile / calm | 三人だ。……よろしい。入りなさい。 | w5.intro<br>はじめ |
| <a id="ch02-00150"></a>[ch02-00150](../../../lab/content-phase5-3-a1/data/act1.js#L166) | ニルス / nils / shy | ……あの。校長先生の 名前も、いただけますか。 | 同上 |
| <a id="ch02-00151"></a>[ch02-00151](../../../lab/content-phase5-3-a1/data/act1.js#L167) | 地の文 | 校長は ペンを とった。長いこと 紙を見て、それから ただ「オーディル」と 書いた。 | 同上 |
| <a id="ch02-00152"></a>[ch02-00152](../../../lab/content-phase5-3-a1/data/act1.js#L168) | 指示 | @tag odile | 同上 |
| <a id="ch02-00153"></a>[ch02-00153](../../../lab/content-phase5-3-a1/data/act1.js#L169) | オーディル / odile / smile | 肩書を つけずに 書いたのは……何十年ぶりだろう。 | 同上 |
| <a id="ch02-00154"></a>[ch02-00154](../../../lab/content-phase5-3-a1/data/act1.js#L170) | 指示 | @ask w5 | 同上 |
| <a id="ch02-00155"></a>[ch02-00155](../../../lab/content-phase5-3-a1/data/act1.js#L173) | ロッタ / lotta / brave | つまり、行って いいんですね！ | w5.outro<br>できたあと |
| <a id="ch02-00156"></a>[ch02-00156](../../../lab/content-phase5-3-a1/data/act1.js#L174) | オーディル / odile / calm | 「行くな」とは、言わなかった。……かならず、三人で 帰りなさい。 | 同上 |
| <a id="ch02-00157"></a>[ch02-00157](../../../lab/content-phase5-3-a1/data/act1.js#L175) | めあて | 中庭へ 出る | w5b.goal |
| <a id="ch02-00158"></a>[ch02-00158](../../../lab/content-phase5-3-a1/data/act1.js#L175) | しるべ | 地図をひらいて、中庭へ。外へ出るころには、日が落ちる。 | w5b.hints<br>一つめ |
| <a id="ch02-00159"></a>[ch02-00159](../../../lab/content-phase5-3-a1/data/act1.js#L175) | 道案内 | 地図から「中庭」へ 出る | w5b.go |
| <a id="ch02-00160"></a>[ch02-00160](../../../lab/content-phase5-3-a1/data/act1.js#L178) | 指示 | @cue sunset | w5b.outro<br>できたあと |
| <a id="ch02-00161"></a>[ch02-00161](../../../lab/content-phase5-3-a1/data/act1.js#L179) | 地の文 | 中庭へ 出ると、雪が 青くなっていた。冬の日は、すぐに 落ちる。 | 同上 |

<a id="o1"></a>

## o1　名前を聞く扉　night1 / court

| ID・出典 | 区分／話者 | 原文・指示 | 呼出箇所・条件 |
|---|---|---|---|
| <a id="ch02-00162"></a>[ch02-00162](../../../lab/content-phase5-3-a1/data/act2.js#L18) | めあて | 扉に、名前を こたえる | o1.goal |
| <a id="ch02-00163"></a>[ch02-00163](../../../lab/content-phase5-3-a1/data/act2.js#L18) | しるべ | 扉に さわると、名札を 見せられる。 | o1.hints<br>一つめ |
| <a id="ch02-00164"></a>[ch02-00164](../../../lab/content-phase5-3-a1/data/act2.js#L18) | しるべ | 名札帳に、フィンと ロッタの 名札が ある。 | o1.hints<br>二つめ |
| <a id="ch02-00165"></a>[ch02-00165](../../../lab/content-phase5-3-a1/data/act2.js#L20) | 指示 | @cue door\_night | o1.intro<br>はじめ |
| <a id="ch02-00166"></a>[ch02-00166](../../../lab/content-phase5-3-a1/data/act2.js#L21) | 地の文 | 七つ目の塔。扉には 取っ手が ない。かわりに、耳のような まるい もようが 一つ。 | 同上 |
| <a id="ch02-00167"></a>[ch02-00167](../../../lab/content-phase5-3-a1/data/act2.js#L22) | 塔の扉 / towerdoor / calm | 「……だれ？」 | 同上 |
| <a id="ch02-00168"></a>[ch02-00168](../../../lab/content-phase5-3-a1/data/act2.js#L23) | ロッタ / lotta / wow | しゃべった！ | 同上 |
| <a id="ch02-00169"></a>[ch02-00169](../../../lab/content-phase5-3-a1/data/act2.js#L24) | フィン / fin / think | 名前を 聞いてるんだ。……名札を、見せれば いいのかな。 | 同上 |
| <a id="ch02-00170"></a>[ch02-00170](../../../lab/content-phase5-3-a1/data/act2.js#L13) | 選択肢 | もう一度、ニルスが 言う | o1.ask<br>step=o1b |
| <a id="ch02-00171"></a>[ch02-00171](../../../lab/content-phase5-3-a1/data/act2.js#L14) | ニルス / nils / calm | ……ニルス。 | o1.ask<br>「もう一度、ニルスが 言う」 |
| <a id="ch02-00172"></a>[ch02-00172](../../../lab/content-phase5-3-a1/data/act2.js#L15) | 塔の扉 / towerdoor / calm | 「……え？」 | 同上 |
| <a id="ch02-00173"></a>[ch02-00173](../../../lab/content-phase5-3-a1/data/act2.js#L16) | 選択肢 | 三人で 言う | o1.ask<br>step=o1b |
| <a id="ch02-00177"></a>[ch02-00177](../../../lab/content-phase5-3-a1/data/act2.js#L27) | めあて | ニルスの 名前を、扉に とどける | o1b.goal |
| <a id="ch02-00178"></a>[ch02-00178](../../../lab/content-phase5-3-a1/data/act2.js#L27) | しるべ | ニルスには、名札が まだ ない。一人の声では、とどかなかった。 | o1b.hints<br>一つめ |
| <a id="ch02-00179"></a>[ch02-00179](../../../lab/content-phase5-3-a1/data/act2.js#L27) | しるべ | 一人で だめなら。……三本の ひもを、見てみよう。 | o1b.hints<br>二つめ |
| <a id="ch02-00180"></a>[ch02-00180](../../../lab/content-phase5-3-a1/data/act2.js#L29) | ロッタ / lotta / happy | つぎ、ニルス！ | o1b.intro<br>はじめ |
| <a id="ch02-00181"></a>[ch02-00181](../../../lab/content-phase5-3-a1/data/act2.js#L30) | ニルス / nils / worry | ……ぼくの名札、ない。……ニルス。 | 同上 |
| <a id="ch02-00182"></a>[ch02-00182](../../../lab/content-phase5-3-a1/data/act2.js#L31) | 塔の扉 / towerdoor / calm | 「……え？」 | 同上 |
| <a id="ch02-00183"></a>[ch02-00183](../../../lab/content-phase5-3-a1/data/act2.js#L32) | ニルス / nils / calm | ……ニルス、です。 | 同上 |
| <a id="ch02-00184"></a>[ch02-00184](../../../lab/content-phase5-3-a1/data/act2.js#L33) | 塔の扉 / towerdoor / think | 「いま、風が なにか 言った？」 | 同上 |
| <a id="ch02-00185"></a>[ch02-00185](../../../lab/content-phase5-3-a1/data/act2.js#L34) | ロッタ / lotta / laugh | あはは、耳が とおいんだ！ ニルス、もっと 大きく！ | 同上 |
| <a id="ch02-00186"></a>[ch02-00186](../../../lab/content-phase5-3-a1/data/act2.js#L35) | ニルス / nils / brave | ……ニルス！ | 同上 |
| <a id="ch02-00187"></a>[ch02-00187](../../../lab/content-phase5-3-a1/data/act2.js#L36) | 指示 | @wait 600 | 同上 |
| <a id="ch02-00188"></a>[ch02-00188](../../../lab/content-phase5-3-a1/data/act2.js#L37) | 塔の扉 / towerdoor / calm | 「……だれも、いないねえ」 | 同上 |
| <a id="ch02-00189"></a>[ch02-00189](../../../lab/content-phase5-3-a1/data/act2.js#L38) | 地の文 | ニルスは、小さく わらった。「……いいよ。二人で——」 | 同上 |
| <a id="ch02-00190"></a>[ch02-00190](../../../lab/content-phase5-3-a1/data/act2.js#L13) | 選択肢 | もう一度、ニルスが 言う | o1b.ask<br>step=o1b |
| <a id="ch02-00191"></a>[ch02-00191](../../../lab/content-phase5-3-a1/data/act2.js#L30) | ニルス / nils / calm | ……ニルス。 | o1b.ask<br>「もう一度、ニルスが 言う」 |
| <a id="ch02-00192"></a>[ch02-00192](../../../lab/content-phase5-3-a1/data/act2.js#L15) | 塔の扉 / towerdoor / calm | 「……え？」 | 同上 |
| <a id="ch02-00193"></a>[ch02-00193](../../../lab/content-phase5-3-a1/data/act2.js#L16) | 選択肢 | 三人で 言う | o1b.ask<br>step=o1b |
| <a id="ch02-00174"></a>[ch02-00174](../../../lab/content-phase5-3-a1/data/puzzles.js#L13) | 成立条件 | 三人とも 名のった | o1b.puzzle |
| <a id="ch02-00175"></a>[ch02-00175](../../../lab/content-phase5-3-a1/data/puzzles.js#L14) | 必須語の解 | フィンから | o1b.ways |
| <a id="ch02-00176"></a>[ch02-00176](../../../lab/content-phase5-3-a1/data/puzzles.js#L14) | 必須語の解 | ロッタから | 同上 |
| <a id="ch02-00194"></a>[ch02-00194](../../../lab/content-phase5-3-a1/data/act2.js#L41) | 地の文 | ロッタが 右手を、フィンが 左手を とった。三本の ひもが、かさなる。 | o1b.outro<br>できたあと |
| <a id="ch02-00195"></a>[ch02-00195](../../../lab/content-phase5-3-a1/data/act2.js#L42) | 三人 / lotta / brave | せーの。……ニルス！！ | 同上 |
| <a id="ch02-00196"></a>[ch02-00196](../../../lab/content-phase5-3-a1/data/act2.js#L43) | 指示 | @shake 6 | 同上 |
| <a id="ch02-00197"></a>[ch02-00197](../../../lab/content-phase5-3-a1/data/act2.js#L44) | 指示 | @wait 500 | 同上 |
| <a id="ch02-00198"></a>[ch02-00198](../../../lab/content-phase5-3-a1/data/act2.js#L45) | 塔の扉 / towerdoor / smile | 「……ああ。いた」 | 同上 |
| <a id="ch02-00199"></a>[ch02-00199](../../../lab/content-phase5-3-a1/data/act2.js#L46) | 地の文 | 扉が、音もなく ひらいた。 | 同上 |
| <a id="ch02-00200"></a>[ch02-00200](../../../lab/content-phase5-3-a1/data/act2.js#L47) | 指示 | @se open | 同上 |

<a id="o2"></a>

## o2　なくしたもの　night1 / tw1

| ID・出典 | 区分／話者 | 原文・指示 | 呼出箇所・条件 |
|---|---|---|---|
| <a id="ch02-00201"></a>[ch02-00201](../../../lab/content-phase5-3-a1/data/act2.js#L50) | めあて | 影だけの 落としものを、あらわす（あと ${LOST.filter(i =&gt; (w.s(i) &#124;&#124; {}).hid).length}） | o2.goal<br>（進みぐあいで かわる） |
| <a id="ch02-00202"></a>[ch02-00202](../../../lab/content-phase5-3-a1/data/act2.js#L51) | しるべ | 影が ある。でも、ものが 見えない。「ニル」の字が 書いてある。 | o2.hints<br>一つめ |
| <a id="ch02-00203"></a>[ch02-00203](../../../lab/content-phase5-3-a1/data/act2.js#L51) | しるべ | 秋に 七つ目の塔を あらわした時と、おなじ言葉。こんどは、八つ まとめて。 | o2.hints<br>二つめ |
| <a id="ch02-00204"></a>[ch02-00204](../../../lab/content-phase5-3-a1/data/act2.js#L51) | しるべ | 「言葉で えらぶ」で ニル。「どうする」に ノン・ニル。 | o2.hints<br>三つめ |
| <a id="ch02-00205"></a>[ch02-00205](../../../lab/content-phase5-3-a1/data/act2.js#L53) | 地の文 | らせんの棚が、上へ 上へと つづいている。棚は からっぽ。……なのに、影だけが ならんでいた。 | o2.intro<br>はじめ |
| <a id="ch02-00206"></a>[ch02-00206](../../../lab/content-phase5-3-a1/data/act2.js#L54) | ロッタ / lotta / wow | 影だけ！ 七つ目の塔と、おなじだ！ | 同上 |
| <a id="ch02-00207"></a>[ch02-00207](../../../lab/content-phase5-3-a1/data/act2.js#L55) | ニルス / nils / think | ……八つ、ある。かくれてる だけ。 | 同上 |
| <a id="ch02-00208"></a>[ch02-00208](../../../lab/content-phase5-3-a1/data/act2.js#L57) | 惜しい時 | ……あと ${n}つ。「かくれている もの」、ぜんぶに。 | o2.near<br>惜しい結果のあと |
| <a id="ch02-00209"></a>[ch02-00209](../../../lab/content-phase5-3-a1/data/act2.js#L57) | 惜しい時 | （かくれているものを、もとに もどす。……『ニル』を、うらがえす？） | 同上 |
| <a id="ch02-00210"></a>[ch02-00210](../../../lab/content-phase5-3-a1/data/puzzles.js#L15) | 成立条件 | 八つとも 影でなくなった | o2.puzzle |
| <a id="ch02-00211"></a>[ch02-00211](../../../lab/content-phase5-3-a1/data/puzzles.js#L16) | 必須語の解 | かくれているもの ぜんぶ | o2.ways |
| <a id="ch02-00212"></a>[ch02-00212](../../../lab/content-phase5-3-a1/data/puzzles.js#L16) | 必須語の解 | 一つずつ | 同上 |
| <a id="ch02-00213"></a>[ch02-00213](../../../lab/content-phase5-3-a1/data/act2.js#L59) | 指示 | @cue shelf\_color | o2.outro<br>できたあと |
| <a id="ch02-00214"></a>[ch02-00214](../../../lab/content-phase5-3-a1/data/act2.js#L60) | 地の文 | 棚いっぱいに、色が もどった。くつ下。笛。スプーン。……だれかの、なくしたもの。 | 同上 |
| <a id="ch02-00215"></a>[ch02-00215](../../../lab/content-phase5-3-a1/data/act2.js#L61) | ロッタ / lotta / wow | あれ？ あの手袋たち、いま うごいた？ | 同上 |
| <a id="ch02-00216"></a>[ch02-00216](../../../lab/content-phase5-3-a1/data/act2.js#L62) | めあて | 片方だけの 手袋たちを、しずめる | o2b.goal |
| <a id="ch02-00217"></a>[ch02-00217](../../../lab/content-phase5-3-a1/data/act2.js#L62) | しるべ | 二つの大技が かさなる番は、「息をつく」。 | o2b.hints<br>一つめ |
| <a id="ch02-00218"></a>[ch02-00218](../../../lab/content-phase5-3-a1/data/act2.js#L62) | しるべ | 片方が、片方を さがしている。近づけてあげたら？ | o2b.hints<br>二つめ |
| <a id="ch02-00219"></a>[ch02-00219](../../../lab/content-phase5-3-a1/data/act2.js#L62) | しるべ | 「どれを」かたっぽ、「どうする」ヴェル、「どこへ」もう一つの かたっぽ。 | o2b.hints<br>三つめ |
| <a id="ch02-00220"></a>[ch02-00220](../../../lab/content-phase5-3-a1/data/act2.js#L65) | 地の文 | 手袋は 二つ、指を からめて、ふわふわと 棚の おくへ 帰っていった。 | o2b.outro<br>できたあと |
| <a id="ch02-00221"></a>[ch02-00221](../../../lab/content-phase5-3-a1/data/act2.js#L66) | ニルス / nils / smile | ……相棒、さがしてたんだ。 | 同上 |
| <a id="ch02-00222"></a>[ch02-00222](../../../lab/content-phase5-3-a1/data/act2.js#L67) | めあて | くつ下を、持ち主の ほうへ 飛ばす | o2c.goal |
| <a id="ch02-00223"></a>[ch02-00223](../../../lab/content-phase5-3-a1/data/act2.js#L68) | しるべ | はき口に、書きかけの「オ」。名札帳に、「オ」の人は いるだろうか。 | o2c.hints<br>一つめ |
| <a id="ch02-00224"></a>[ch02-00224](../../../lab/content-phase5-3-a1/data/act2.js#L68) | しるべ | 『ヴェル』の 行き先には、名札も 置ける。合っていれば、ものが そちらへ 引かれる。 | o2c.hints<br>二つめ |
| <a id="ch02-00225"></a>[ch02-00225](../../../lab/content-phase5-3-a1/data/act2.js#L68) | しるべ | 「どれを」片方の くつ下、「どうする」ヴェル、「どこへ」オーケ。 | o2c.hints<br>三つめ |
| <a id="ch02-00226"></a>[ch02-00226](../../../lab/content-phase5-3-a1/data/act2.js#L69) | お手本 | 名札を、行き先に | o2c.coach<br>押した時だけ |
| <a id="ch02-00227"></a>[ch02-00227](../../../lab/content-phase5-3-a1/data/act2.js#L69) | お手本 | ためしに、フィンの名札を。……うごかない。フィンのでは ないらしい。 | 同上 |
| <a id="ch02-00228"></a>[ch02-00228](../../../lab/content-phase5-3-a1/data/act2.js#L69) | お手本 | オーケの名札を 置くと、くつ下が くいっと 引かれる。 | 同上 |
| <a id="ch02-00229"></a>[ch02-00229](../../../lab/content-phase5-3-a1/data/act2.js#L71) | ロッタ / lotta / think | このくつ下も、片方だね。だれのだろ。 | o2c.intro<br>はじめ |
| <a id="ch02-00230"></a>[ch02-00230](../../../lab/content-phase5-3-a1/data/act2.js#L72) | フィン / fin / think | はき口に、字が ある。「オ」……書きかけだ。 | 同上 |
| <a id="ch02-00231"></a>[ch02-00231](../../../lab/content-phase5-3-a1/data/act2.js#L73) | ニルス / nils / think | ……「持ち主の ところへ」って、言えたら いいのに。 | 同上 |
| <a id="ch02-00232"></a>[ch02-00232](../../../lab/content-phase5-3-a1/data/act2.js#L75) | 惜しい時 | 校長先生の くつ下！？ ……ちがう みたい。ちょっと ざんねん。 | o2c.near<br>惜しい結果のあと |
| <a id="ch02-00233"></a>[ch02-00233](../../../lab/content-phase5-3-a1/data/act2.js#L75) | 惜しい時 | ……うごかない。ちがう人だ。 | 同上 |
| <a id="ch02-00234"></a>[ch02-00234](../../../lab/content-phase5-3-a1/data/puzzles.js#L17) | 成立条件 | くつ下が 持ち主へ 引かれた | o2c.puzzle |
| <a id="ch02-00235"></a>[ch02-00235](../../../lab/content-phase5-3-a1/data/puzzles.js#L17) | 必須語の解 | オーケの名札へ | o2c.ways |
| <a id="ch02-00236"></a>[ch02-00236](../../../lab/content-phase5-3-a1/data/act2.js#L77) | 地の文 | くつ下が、窓のほうへ くいっと 引かれた。学院の、談話室の ほうだ。 | o2c.outro<br>できたあと |
| <a id="ch02-00237"></a>[ch02-00237](../../../lab/content-phase5-3-a1/data/act2.js#L78) | ロッタ / lotta / laugh | オーケのだ！ そういえば、いつも 片足 はだし！ | 同上 |
| <a id="ch02-00238"></a>[ch02-00238](../../../lab/content-phase5-3-a1/data/act2.js#L79) | フィン / fin / happy | 返して あげよう。……ほかの 七つも。 | 同上 |
| <a id="ch02-00239"></a>[ch02-00239](../../../lab/content-phase5-3-a1/data/act2.js#L80) | 指示 | @cue basket | 同上 |
| <a id="ch02-00240"></a>[ch02-00240](../../../lab/content-phase5-3-a1/data/act2.js#L81) | 地の文 | 八つの 落としものは、三人の かごに おさまった。 | 同上 |
| <a id="ch02-00241"></a>[ch02-00241](../../../lab/content-phase5-3-a1/data/act2.js#L82) | 指示 | @set took | 同上 |
| <a id="ch02-00242"></a>[ch02-00242](../../../lab/content-phase5-3-a1/data/act2.js#L84) | ロッタ / lotta / pout | 高い棚にも なにか あるのに、とどかなーい！ | o2c.outro<br>できたあと　もし ch1:leftshade |
| <a id="ch02-00243"></a>[ch02-00243](../../../lab/content-phase5-3-a1/data/act2.js#L86) | ニルス / nils / calm | ……階段、まだ 上に つづいてる。 | o2c.outro<br>できたあと |

<a id="o3"></a>

## o3　言いそびれた言葉　night1 / tw2

| ID・出典 | 区分／話者 | 原文・指示 | 呼出箇所・条件 |
|---|---|---|---|
| <a id="ch02-00244"></a>[ch02-00244](../../../lab/content-phase5-3-a1/data/act2.js#L90) | めあて | 小びんを 一本、言いたかった相手に とどける | o3.goal |
| <a id="ch02-00245"></a>[ch02-00245](../../../lab/content-phase5-3-a1/data/act2.js#L91) | しるべ | 札には、つづきが 書いていない。手がかりは、びんの ほうに ついている。 | o3.hints<br>一つめ |
| <a id="ch02-00246"></a>[ch02-00246](../../../lab/content-phase5-3-a1/data/act2.js#L91) | しるべ | 粉のついた 小びん。……ふたに、パン粉。名札帳の だれかに、にあわないだろうか。 | o3.hints<br>二つめ |
| <a id="ch02-00247"></a>[ch02-00247](../../../lab/content-phase5-3-a1/data/act2.js#L91) | しるべ | 「どれを」粉のついた 小びん、「どうする」ヴェル、「どこへ」モルテン先生。 | o3.hints<br>三つめ |
| <a id="ch02-00248"></a>[ch02-00248](../../../lab/content-phase5-3-a1/data/act2.js#L93) | 地の文 | 二つ目の層は、小びんの棚だった。ふたをすると、中に 声が のこる びんらしい。 | o3.intro<br>はじめ |
| <a id="ch02-00249"></a>[ch02-00249](../../../lab/content-phase5-3-a1/data/act2.js#L94) | フィン / fin / think | 札は どれも「ほんとうは、」で 止まってる。……だれに 言うはずだったんだろう。 | 同上 |
| <a id="ch02-00250"></a>[ch02-00250](../../../lab/content-phase5-3-a1/data/act2.js#L95) | ニルス / nils / calm | ……あて先が 分かれば、とどくのに。 | 同上 |
| <a id="ch02-00251"></a>[ch02-00251](../../../lab/content-phase5-3-a1/data/act2.js#L97) | 惜しい時 | ふたが あかない。この人あて じゃ ないんだ。 | o3.near<br>惜しい結果のあと |
| <a id="ch02-00252"></a>[ch02-00252](../../../lab/content-phase5-3-a1/data/act2.js#L97) | 惜しい時 | （びんを こわしたいんじゃ なくて、だれかに とどけたいんだ） | 同上 |
| <a id="ch02-00253"></a>[ch02-00253](../../../lab/content-phase5-3-a1/data/puzzles.js#L18) | 成立条件 | どれか一本の ふたが あいた（または、前髪のびんに 言葉を かけた） | o3.puzzle |
| <a id="ch02-00254"></a>[ch02-00254](../../../lab/content-phase5-3-a1/data/puzzles.js#L19) | 必須語の解 | パンの粉 → モルテン先生 | o3.ways |
| <a id="ch02-00255"></a>[ch02-00255](../../../lab/content-phase5-3-a1/data/puzzles.js#L19) | 必須語の解 | 蝋の塔 → 校長先生 | 同上 |
| <a id="ch02-00256"></a>[ch02-00256](../../../lab/content-phase5-3-a1/data/puzzles.js#L19) | 必須語の解 | 潮の結び目 → フィン | 同上 |
| <a id="ch02-00257"></a>[ch02-00257](../../../lab/content-phase5-3-a1/data/puzzles.js#L19) | 必須語の解 | まちがえてから | 同上 |
| <a id="ch02-00258"></a>[ch02-00258](../../../lab/content-phase5-3-a1/data/puzzles.js#L19) | 必須語の解 | 前髪のびんを さわがせる | 同上 |
| <a id="ch02-00259"></a>[ch02-00259](../../../lab/content-phase5-3-a1/data/act2.js#L99) | アクセル / axel / angry | 見るなーーー！！ | o3.outro<br>できたあと |
| <a id="ch02-00260"></a>[ch02-00260](../../../lab/content-phase5-3-a1/data/act2.js#L100) | 地の文 | 階段を かけあがってきた アクセルが、いちばん長い列の まえに 立った。ぜんぶ、おなじ字の 札。前髪の しるし。 | 同上 |
| <a id="ch02-00261"></a>[ch02-00261](../../../lab/content-phase5-3-a1/data/act2.js#L101) | ロッタ / lotta / happy | アクセル！ 塔のこと、おぼえてるの？ | 同上 |
| <a id="ch02-00262"></a>[ch02-00262](../../../lab/content-phase5-3-a1/data/act2.js#L102) | アクセル / axel / pout | 夜だけ だ。昼には わすれる。……いや、それより。これは ぼくの では ない。 | 同上 |
| <a id="ch02-00263"></a>[ch02-00263](../../../lab/content-phase5-3-a1/data/act2.js#L103) | ニルス / nils / calm | ……二十六本 ぜんぶ、「アクセル」って 書いてある。 | 同上 |
| <a id="ch02-00264"></a>[ch02-00264](../../../lab/content-phase5-3-a1/data/act2.js#L104) | 指示 | @se crack | 同上 |
| <a id="ch02-00265"></a>[ch02-00265](../../../lab/content-phase5-3-a1/data/act2.js#L105) | 指示 | @shake 12 | 同上 |
| <a id="ch02-00266"></a>[ch02-00266](../../../lab/content-phase5-3-a1/data/act2.js#L106) | 指示 | @set vialfall | 同上 |
| <a id="ch02-00267"></a>[ch02-00267](../../../lab/content-phase5-3-a1/data/act2.js#L107) | 地の文 | あっ、と ふりむいた ひじが 当たった。二十六本が、いっせいに 落ちた。 | 同上 |
| <a id="ch02-00268"></a>[ch02-00268](../../../lab/content-phase5-3-a1/data/act2.js#L108) | めあて | もごもごした 声の かたまりを、しずめる | o3b.goal |
| <a id="ch02-00269"></a>[ch02-00269](../../../lab/content-phase5-3-a1/data/act2.js#L108) | しるべ | 予告が、とちゅうで 切れている。だれに 言いたいのかが 分かれば……。 | o3b.hints<br>一つめ |
| <a id="ch02-00270"></a>[ch02-00270](../../../lab/content-phase5-3-a1/data/act2.js#L108) | しるべ | 「どれを」もごもご、「どうする」ヴェル、「どこへ」に 名札。あて先が合えば、つづきが 読める。 | o3b.hints<br>二つめ |
| <a id="ch02-00271"></a>[ch02-00271](../../../lab/content-phase5-3-a1/data/act2.js#L108) | しるべ | アクセルが、となりで 雷を 落としてくれる。まとめて ぬらすと、よく効く。 | o3b.hints<br>三つめ |
| <a id="ch02-00272"></a>[ch02-00272](../../../lab/content-phase5-3-a1/data/act2.js#L110) | 指示 | @cue thanks26 | o3b.intro<br>はじめ |
| <a id="ch02-00273"></a>[ch02-00273](../../../lab/content-phase5-3-a1/data/act2.js#L111) | 小びんの声 / axel / shy | ハンカチ……ありがとう。 | 同上 |
| <a id="ch02-00274"></a>[ch02-00274](../../../lab/content-phase5-3-a1/data/act2.js#L112) | 小びんの声 / axel / shy | ノートを、ひろってくれて……ありがとう。 | 同上 |
| <a id="ch02-00275"></a>[ch02-00275](../../../lab/content-phase5-3-a1/data/act2.js#L114) | 小びんの声 / axel / shy | 決闘、たのしかった。ありがとう。ありがとう。ありがとう……。 | o3b.intro<br>はじめ　もし ch1:duel |
| <a id="ch02-00276"></a>[ch02-00276](../../../lab/content-phase5-3-a1/data/act2.js#L116) | 小びんの声 / axel / shy | 名前で 呼んでくれて、ありがとう。ありがとう。ありがとう……。 | o3b.intro<br>はじめ　ちがえば（ch1:duel） |
| <a id="ch02-00277"></a>[ch02-00277](../../../lab/content-phase5-3-a1/data/act2.js#L118) | 地の文 | アクセルは、耳まで まっ赤に なった。「わ、わすれたまえ！！」 | o3b.intro<br>はじめ |
| <a id="ch02-00278"></a>[ch02-00278](../../../lab/content-phase5-3-a1/data/act2.js#L119) | 地の文 | 割れたびんから あふれた声が、もこもこと かたまって、こちらを 向いた。 | 同上 |
| <a id="ch02-00279"></a>[ch02-00279](../../../lab/content-phase5-3-a1/data/act2.js#L120) | アクセル / axel / brave | ……下がるな。ぼくの となりに、立ちたまえ。 | 同上 |
| <a id="ch02-00280"></a>[ch02-00280](../../../lab/content-phase5-3-a1/data/act2.js#L123) | アクセル / axel / calm | ……朝になれば、ぼくは これを ぜんぶ わすれる。 | o3b.outro<br>できたあと |
| <a id="ch02-00281"></a>[ch02-00281](../../../lab/content-phase5-3-a1/data/act2.js#L124) | ロッタ / lotta / worry | 言ったほうが、いい？ ……あした。 | 同上 |
| <a id="ch02-00282"></a>[ch02-00282](../../../lab/content-phase5-3-a1/data/act2.js#L125) | アクセル / axel / pout | しらん。昼の ぼくに 聞きたまえ。……それから、これ。あつめて いるんだろう。 | 同上 |
| <a id="ch02-00283"></a>[ch02-00283](../../../lab/content-phase5-3-a1/data/act2.js#L126) | 指示 | @tag axel | 同上 |
| <a id="ch02-00284"></a>[ch02-00284](../../../lab/content-phase5-3-a1/data/act2.js#L127) | 指示 | @set help\_axel | 同上 |
| <a id="ch02-00285"></a>[ch02-00285](../../../lab/content-phase5-3-a1/data/act2.js#L128) | フィン / fin / smile | （名札だ。うらに、小さな字で「借りは 返す」） | 同上 |

<a id="o4"></a>

## o4　夜明けまでに　night1 / tw3

| ID・出典 | 区分／話者 | 原文・指示 | 呼出箇所・条件 |
|---|---|---|---|
| <a id="ch02-00286"></a>[ch02-00286](../../../lab/content-phase5-3-a1/data/act2.js#L131) | めあて | 塔を 出て、学院へ 帰る | o4.goal |
| <a id="ch02-00287"></a>[ch02-00287](../../../lab/content-phase5-3-a1/data/act2.js#L131) | しるべ | 地図をひらいて、中庭へ。 | o4.hints<br>一つめ |
| <a id="ch02-00288"></a>[ch02-00288](../../../lab/content-phase5-3-a1/data/act2.js#L131) | 道案内 | 階段を、もう少しだけ のぼる | o4.go |
| <a id="ch02-00289"></a>[ch02-00289](../../../lab/content-phase5-3-a1/data/act2.js#L133) | 地の文 | 三つ目の層は、鐘の階段。足を のせるたび、段が 鳴る。……ぴー。ぼー。ひー。 | o4.intro<br>はじめ |
| <a id="ch02-00290"></a>[ch02-00290](../../../lab/content-phase5-3-a1/data/act2.js#L134) | フィン / fin / worry | 泣いてる みたいだ。 | 同上 |
| <a id="ch02-00291"></a>[ch02-00291](../../../lab/content-phase5-3-a1/data/act2.js#L135) | ロッタ / lotta / think | ううん。……この階段、歌いたいんだ。 | 同上 |
| <a id="ch02-00292"></a>[ch02-00292](../../../lab/content-phase5-3-a1/data/act2.js#L136) | ニルス / nils / sleepy | ……空、明るくなってきた。 | 同上 |
| <a id="ch02-00293"></a>[ch02-00293](../../../lab/content-phase5-3-a1/data/act2.js#L137) | 指示 | @cue towermap | 同上 |
| <a id="ch02-00294"></a>[ch02-00294](../../../lab/content-phase5-3-a1/data/act2.js#L138) | 地の文 | 外から見えた 窓を たよりに、フィンは 塔の形を 地図のすみに 書いた。一つ、二つ、三つ……。 | 同上 |
| <a id="ch02-00295"></a>[ch02-00295](../../../lab/content-phase5-3-a1/data/act2.js#L139) | フィン / fin / think | （五つ目と 七つ目の あいだだけ、ずいぶん 広い） | 同上 |
| <a id="ch02-00296"></a>[ch02-00296](../../../lab/content-phase5-3-a1/data/act2.js#L140) | 指示 | @set inkMira | 同上 |
| <a id="ch02-00297"></a>[ch02-00297](../../../lab/content-phase5-3-a1/data/act2.js#L141) | 指示 | @set towermap | 同上 |
| <a id="ch02-00298"></a>[ch02-00298](../../../lab/content-phase5-3-a1/data/act2.js#L144) | 地の文 | 外は、もう 朝だった。どこかの窓で、だれかが 大きな くしゃみを した。 | o4.outro<br>できたあと |

<a id="m1"></a>

## m1　持ち主のところへ　errand / lounge

| ID・出典 | 区分／話者 | 原文・指示 | 呼出箇所・条件 |
|---|---|---|---|
| <a id="ch02-00299"></a>[ch02-00299](../../../lab/content-phase5-3-a1/data/act3.js#L7) | めあて | オーケに 話しかける | m1.goal |
| <a id="ch02-00300"></a>[ch02-00300](../../../lab/content-phase5-3-a1/data/act3.js#L7) | しるべ | オーケは、談話室。……たぶん、寝ている。 | m1.hints<br>一つめ |
| <a id="ch02-00301"></a>[ch02-00301](../../../lab/content-phase5-3-a1/data/act3.js#L7) | 道案内 | 談話室の オーケに、くつ下を 返しに 行く | m1.go |
| <a id="ch02-00302"></a>[ch02-00302](../../../lab/content-phase5-3-a1/data/act3.js#L10) | ロッタ / lotta / happy | オーケ、おはよ！ これ、落とし物！ | m1.outro<br>できたあと |
| <a id="ch02-00303"></a>[ch02-00303](../../../lab/content-phase5-3-a1/data/act3.js#L11) | オーケ / pupilB / sleepy | ……くつ下？ おれの？ ……覚えてないな。 | 同上 |
| <a id="ch02-00304"></a>[ch02-00304](../../../lab/content-phase5-3-a1/data/act3.js#L12) | フィン / fin / smile | 「オ」って 書いてあるよ。きみの字で。 | 同上 |
| <a id="ch02-00305"></a>[ch02-00305](../../../lab/content-phase5-3-a1/data/act3.js#L13) | オーケ / pupilB / think | ふうん。……ほんとだ。おれの字だ。 | 同上 |
| <a id="ch02-00306"></a>[ch02-00306](../../../lab/content-phase5-3-a1/data/act3.js#L14) | 指示 | @set back\_lostsock | 同上 |
| <a id="ch02-00307"></a>[ch02-00307](../../../lab/content-phase5-3-a1/data/act3.js#L15) | リヴ / pupilA / laugh | オーケったら、寝ぼけすぎよ！ | 同上 |
| <a id="ch02-00308"></a>[ch02-00308](../../../lab/content-phase5-3-a1/data/act3.js#L16) | 地の文 | みんなが わらった。オーケも わらって、フィンも わらった。 | 同上 |
| <a id="ch02-00309"></a>[ch02-00309](../../../lab/content-phase5-3-a1/data/act3.js#L17) | オーケ / pupilB / happy | お礼に、うちの まじない 教えるよ。「ねんねこ ほい」。……『ソム』の あと、手を にぎるんだ。『アミ』って。 | 同上 |
| <a id="ch02-00310"></a>[ch02-00310](../../../lab/content-phase5-3-a1/data/act3.js#L18) | 指示 | @charm nenneko | 同上 |
| <a id="ch02-00311"></a>[ch02-00311](../../../lab/content-phase5-3-a1/data/act3.js#L19) | 指示 | @set help\_oke | 同上 |
| <a id="ch02-00312"></a>[ch02-00312](../../../lab/content-phase5-3-a1/data/act3.js#L20) | めあて | 落としものを、あと一つ 返す（返した数 ${C.backs(w)}） | m1b.goal<br>（進みぐあいで かわる） |
| <a id="ch02-00313"></a>[ch02-00313](../../../lab/content-phase5-3-a1/data/act3.js#L21) | しるべ | かごの中の 落としものを しらべると、三人が 気づいたことを 言ってくれる。 | m1b.hints<br>一つめ |
| <a id="ch02-00314"></a>[ch02-00314](../../../lab/content-phase5-3-a1/data/act3.js#L21) | しるべ | 持ち主が 分かったら、会いに行って 話しかける。名札は、もう 持っている人の 分も ある。 | m1b.hints<br>二つめ |
| <a id="ch02-00315"></a>[ch02-00315](../../../lab/content-phase5-3-a1/data/act3.js#L21) | しるべ | 「木の笛」は パンの形。「塔の髪かざり」は、塔を 数えていた 人かも しれない。 | m1b.hints<br>三つめ |
| <a id="ch02-00316"></a>[ch02-00316](../../../lab/content-phase5-3-a1/data/act3.js#L23) | シグネ / pupilC / think | ねえ、それ どこで 見つけたの？ | m1b.intro<br>はじめ |
| <a id="ch02-00317"></a>[ch02-00317](../../../lab/content-phase5-3-a1/data/act3.js#L24) | ロッタ / lotta / happy | 塔！ 七つ目の—— | 同上 |
| <a id="ch02-00318"></a>[ch02-00318](../../../lab/content-phase5-3-a1/data/act3.js#L25) | シグネ / pupilC / blank | 塔？ ……あら。なんの 話だったかしら。 | 同上 |
| <a id="ch02-00319"></a>[ch02-00319](../../../lab/content-phase5-3-a1/data/act3.js#L26) | ニルス / nils / calm | ……ほかの 人にも、返しに いこう。 | 同上 |
| <a id="ch02-00320"></a>[ch02-00320](../../../lab/content-phase5-3-a1/data/act3.js#L29) | 指示 | @cue mapwindow | m1b.outro<br>できたあと |
| <a id="ch02-00321"></a>[ch02-00321](../../../lab/content-phase5-3-a1/data/act3.js#L30) | 地の文 | 地図の上で、返した人の 窓に、ぽつんと 灯りが ついた。 | 同上 |
| <a id="ch02-00322"></a>[ch02-00322](../../../lab/content-phase5-3-a1/data/act3.js#L31) | ロッタ / lotta / happy | 見て、見て！ ……なんか、いいね。 | 同上 |
| <a id="ch02-00323"></a>[ch02-00323](../../../lab/content-phase5-3-a1/data/act3.js#L32) | ニルス / nils / calm | ……人は わすれても、物は おぼえてるんだ。だれの ものか。 | 同上 |

<a id="m2"></a>

## m2　ブリュン先生のけいこ　errand / court

| ID・出典 | 区分／話者 | 原文・指示 | 呼出箇所・条件 |
|---|---|---|---|
| <a id="ch02-00324"></a>[ch02-00324](../../../lab/content-phase5-3-a1/data/act3.js#L35) | めあて | けいこで、名札の人を 呼ぶ | m2.goal |
| <a id="ch02-00325"></a>[ch02-00325](../../../lab/content-phase5-3-a1/data/act3.js#L36) | しるべ | 戦いのとき、「しおり」の札を おすと、名札の人が こたえてくれる。声は 二つ、手番は 使わない。 | m2.hints<br>一つめ |
| <a id="ch02-00326"></a>[ch02-00326](../../../lab/content-phase5-3-a1/data/act3.js#L36) | しるべ | オーケの返事は、相手を うとうと させる。大きな技の 予告が 出た時が、つかいどき。 | m2.hints<br>二つめ |
| <a id="ch02-00327"></a>[ch02-00327](../../../lab/content-phase5-3-a1/data/act3.js#L36) | しるべ | 負けても、けいこは けいこ。先へ 進める。 | m2.hints<br>三つめ |
| <a id="ch02-00328"></a>[ch02-00328](../../../lab/content-phase5-3-a1/data/act3.js#L35) | 道案内 | 中庭の ブリュン先生の 所へ 行く | m2.go |
| <a id="ch02-00329"></a>[ch02-00329](../../../lab/content-phase5-3-a1/data/act3.js#L37) | お手本 | しおりの 名札 | m2.coach<br>押した時だけ |
| <a id="ch02-00330"></a>[ch02-00330](../../../lab/content-phase5-3-a1/data/act3.js#L37) | お手本 | 先生が 大きく かまえた番に、しおりの オーケを 呼ぶ。 | 同上 |
| <a id="ch02-00331"></a>[ch02-00331](../../../lab/content-phase5-3-a1/data/act3.js#L37) | お手本 | 先生まで うとうとして、つぎの一手が お休みに なる。 | 同上 |
| <a id="ch02-00332"></a>[ch02-00332](../../../lab/content-phase5-3-a1/data/act3.js#L39) | ブリュン / brun / smug | 来たね。冬は 息が 白い。なにを 言うつもりか、相手に 丸見えだ。 | m2.intro<br>はじめ |
| <a id="ch02-00333"></a>[ch02-00333](../../../lab/content-phase5-3-a1/data/act3.js#L40) | ブリュン / brun / normal | だから きょうは、これを 覚えな。……いない者の声が、いちばん遠くまで とどくことが ある。 | 同上 |
| <a id="ch02-00334"></a>[ch02-00334](../../../lab/content-phase5-3-a1/data/act3.js#L41) | ロッタ / lotta / think | なぞなぞ？ | 同上 |
| <a id="ch02-00335"></a>[ch02-00335](../../../lab/content-phase5-3-a1/data/act3.js#L42) | ブリュン / brun / normal | 帳面を 出しな。この【しおり】を、一枚に はさむ。はじめは、あの ねぼすけで いい。 | 同上 |
| <a id="ch02-00336"></a>[ch02-00336](../../../lab/content-phase5-3-a1/data/act3.js#L43) | 指示 | @bookmark pupilB | 同上 |
| <a id="ch02-00337"></a>[ch02-00337](../../../lab/content-phase5-3-a1/data/act3.js#L44) | ニルス / nils / think | ……寝てる人を、呼ぶの？ | 同上 |
| <a id="ch02-00338"></a>[ch02-00338](../../../lab/content-phase5-3-a1/data/act3.js#L45) | ブリュン / brun / brave | 寝てるから 効くのさ。さあ、来な！ | 同上 |
| <a id="ch02-00339"></a>[ch02-00339](../../../lab/content-phase5-3-a1/data/act3.js#L49) | ブリュン / brun / smile | ……ふん。足も 耳も、よくなった。ほら、名札だ。ほしがってたろう。 | m2.outro<br>できたあと　もし w\_brun1 |
| <a id="ch02-00340"></a>[ch02-00340](../../../lab/content-phase5-3-a1/data/act3.js#L50) | 指示 | @tag brun | 同上 |
| <a id="ch02-00341"></a>[ch02-00341](../../../lab/content-phase5-3-a1/data/act3.js#L52) | ブリュン / brun / smug | いい 負けっぷりだ。名札は、つぎに 勝った時まで あずけておくよ。 | m2.outro<br>できたあと　ちがえば（w\_brun1） |
| <a id="ch02-00342"></a>[ch02-00342](../../../lab/content-phase5-3-a1/data/act3.js#L54) | ロッタ / lotta / wow | ねえ、先生まで あくびしてる！ | m2.outro<br>できたあと |
| <a id="ch02-00343"></a>[ch02-00343](../../../lab/content-phase5-3-a1/data/act3.js#L55) | ブリュン / brun / shy | ……うるさい。あの子の返事は、うつるんだよ。 | 同上 |
| <a id="ch02-00344"></a>[ch02-00344](../../../lab/content-phase5-3-a1/data/act3.js#L56) | ブリュン / brun / normal | 覚えときな。名前を 呼ばれると、人は ちょっと 強くなる。呼んだほうも、だ。 | 同上 |

<a id="q1"></a>

## q1　歌われなくなった歌　night2 / tw3

| ID・出典 | 区分／話者 | 原文・指示 | 呼出箇所・条件 |
|---|---|---|---|
| <a id="ch02-00345"></a>[ch02-00345](../../../lab/content-phase5-3-a1/data/act4.js#L11) | めあて | 四つの鐘を、うすい段から 順に 低くしていく | q1.goal |
| <a id="ch02-00346"></a>[ch02-00346](../../../lab/content-phase5-3-a1/data/act4.js#L12) | しるべ | 段は 上へ行くほど あつい。鐘に さわると、音の高さが 帯の長さで 見える。 | q1.hints<br>一つめ |
| <a id="ch02-00347"></a>[ch02-00347](../../../lab/content-phase5-3-a1/data/act4.js#L12) | しるべ | 中の水が 多いほど、音は ひくい。水を たす言葉と、ぬく言葉が ある。 | q1.hints<br>二つめ |
| <a id="ch02-00348"></a>[ch02-00348](../../../lab/content-phase5-3-a1/data/act4.js#L12) | しるべ | 一の鐘は からっぽ、二の鐘は 少し、三の鐘は 半分、四の鐘は いっぱい。たすのは『アク』、ぬくのは『ノン・アク』。 | q1.hints<br>三つめ |
| <a id="ch02-00349"></a>[ch02-00349](../../../lab/content-phase5-3-a1/data/act4.js#L11) | 道案内 | 塔の 三層へ のぼる | q1.go |
| <a id="ch02-00350"></a>[ch02-00350](../../../lab/content-phase5-3-a1/data/act4.js#L14) | 地の文 | 鐘が 五つ、階段の 一段ごとに つってある。段は、上へ行くほど あつい。 | q1.intro<br>はじめ |
| <a id="ch02-00351"></a>[ch02-00351](../../../lab/content-phase5-3-a1/data/act4.js#L15) | ロッタ / lotta / think | あつい段は、ひくい音の はず。……なのに、めちゃくちゃ。 | 同上 |
| <a id="ch02-00352"></a>[ch02-00352](../../../lab/content-phase5-3-a1/data/act4.js#L16) | フィン / fin / think | 鐘の中に、水が 入ってる。多いほうが、ひくいみたいだ。 | 同上 |
| <a id="ch02-00353"></a>[ch02-00353](../../../lab/content-phase5-3-a1/data/act4.js#L17) | ニルス / nils / think | ……五つ目の段だけ、すりきれてる。 | 同上 |
| <a id="ch02-00354"></a>[ch02-00354](../../../lab/content-phase5-3-a1/data/act4.js#L19) | 惜しい時 | もうちょっと！ あと 一か所だけ、へん！ | q1.near<br>惜しい結果のあと |
| <a id="ch02-00355"></a>[ch02-00355](../../../lab/content-phase5-3-a1/data/act4.js#L19) | 惜しい時 | うーん、まだ がたがた。うすい段が いちばん 高い音だよ！ | 同上 |
| <a id="ch02-00356"></a>[ch02-00356](../../../lab/content-phase5-3-a1/data/puzzles.js#L20) | 成立条件 | 一の鐘から 四の鐘まで、だんだん ひくい | q1.puzzle |
| <a id="ch02-00357"></a>[ch02-00357](../../../lab/content-phase5-3-a1/data/puzzles.js#L21) | 必須語の解 | 水を ならす | q1.ways |
| <a id="ch02-00358"></a>[ch02-00358](../../../lab/content-phase5-3-a1/data/puzzles.js#L21) | 必須語の解 | 鐘を 入れかえる | 同上 |
| <a id="ch02-00359"></a>[ch02-00359](../../../lab/content-phase5-3-a1/data/puzzles.js#L21) | 必須語の解 | 熱で 水を とばす | 同上 |
| <a id="ch02-00360"></a>[ch02-00360](../../../lab/content-phase5-3-a1/data/puzzles.js#L21) | 別解 | 大きさを かえる | 同上 |
| <a id="ch02-00361"></a>[ch02-00361](../../../lab/content-phase5-3-a1/data/act4.js#L21) | 指示 | @cue bells4 | q1.outro<br>できたあと |
| <a id="ch02-00362"></a>[ch02-00362](../../../lab/content-phase5-3-a1/data/act4.js#L22) | 地の文 | ロッタが 段を のぼると、一段に ひとつ、鐘が 鳴った。四つの音が、はじめて ならんだ。 | 同上 |
| <a id="ch02-00363"></a>[ch02-00363](../../../lab/content-phase5-3-a1/data/act4.js#L23) | 地の文 | ……そこで、歌は 切れた。 | 同上 |
| <a id="ch02-00364"></a>[ch02-00364](../../../lab/content-phase5-3-a1/data/act4.js#L24) | ロッタ / lotta / calm | ——♪ | 同上 |
| <a id="ch02-00365"></a>[ch02-00365](../../../lab/content-phase5-3-a1/data/act4.js#L25) | 指示 | @cue lotta\_fifth | 同上 |
| <a id="ch02-00366"></a>[ch02-00366](../../../lab/content-phase5-3-a1/data/act4.js#L26) | 地の文 | まだ 鳴っていない 五つ目の音を、ロッタが 先に 歌った。 | 同上 |
| <a id="ch02-00367"></a>[ch02-00367](../../../lab/content-phase5-3-a1/data/act4.js#L27) | フィン / fin / wow | ……いまの、どうして 分かったの？ | 同上 |
| <a id="ch02-00368"></a>[ch02-00368](../../../lab/content-phase5-3-a1/data/act4.js#L28) | ロッタ / lotta / blank | ……あれ？ なんで、知ってるんだろ。 | 同上 |
| <a id="ch02-00369"></a>[ch02-00369](../../../lab/content-phase5-3-a1/data/act4.js#L29) | 指示 | @set skill\_nobashi | 同上 |
| <a id="ch02-00370"></a>[ch02-00370](../../../lab/content-phase5-3-a1/data/act4.js#L30) | めあて | つららコウモリを、おちつかせる | q1b.goal |
| <a id="ch02-00371"></a>[ch02-00371](../../../lab/content-phase5-3-a1/data/act4.js#L30) | しるべ | 四ひきが かたまっている。「どれを」に 性質を 置くと、まとめて とどく。 | q1b.hints<br>一つめ |
| <a id="ch02-00372"></a>[ch02-00372](../../../lab/content-phase5-3-a1/data/act4.js#L30) | しるべ | 鐘が 高く 鳴って、おどろいただけ らしい。 | q1b.hints<br>二つめ |
| <a id="ch02-00373"></a>[ch02-00373](../../../lab/content-phase5-3-a1/data/act4.js#L30) | しるべ | 四ひきとも、つららを さげている。「アクなもの」に、イグ。 | q1b.hints<br>三つめ |
| <a id="ch02-00374"></a>[ch02-00374](../../../lab/content-phase5-3-a1/data/act4.js#L32) | 地の文 | 天井で、つららが ばさりと 羽を ひろげた。四ひき。 | q1b.intro<br>はじめ |
| <a id="ch02-00375"></a>[ch02-00375](../../../lab/content-phase5-3-a1/data/act4.js#L33) | ニルス / nils / worry | ……起こしちゃった。 | 同上 |
| <a id="ch02-00376"></a>[ch02-00376](../../../lab/content-phase5-3-a1/data/act4.js#L36) | ロッタ / lotta / happy | びっくりした だけだったんだね。ごめんね！ | q1b.outro<br>できたあと |
| <a id="ch02-00377"></a>[ch02-00377](../../../lab/content-phase5-3-a1/data/act4.js#L37) | フィン / fin / think | 鐘つり台に、なにか ほってある。「息をするものには、はじめから 書いてある」……。 | 同上 |
| <a id="ch02-00378"></a>[ch02-00378](../../../lab/content-phase5-3-a1/data/act4.js#L38) | 指示 | @set vitaOpen | 同上 |
| <a id="ch02-00379"></a>[ch02-00379](../../../lab/content-phase5-3-a1/data/act4.js#L40) | フィン / fin / think | （『ヴィタ』の ことだ。……だれが、ほったんだろう） | q1b.outro<br>できたあと　もし knows:vita |
| <a id="ch02-00380"></a>[ch02-00380](../../../lab/content-phase5-3-a1/data/act4.js#L42) | ニルス / nils / calm | ……ほんとだ。フィンにも、ロッタにも。字が、見える。 | q1b.outro<br>できたあと　ちがえば（knows:vita） |

<a id="q2"></a>

## q2　消えた村　night2 / tw4

| ID・出典 | 区分／話者 | 原文・指示 | 呼出箇所・条件 |
|---|---|---|---|
| <a id="ch02-00381"></a>[ch02-00381](../../../lab/content-phase5-3-a1/data/act4.js#L46) | めあて | 小さな家の 窓に、灯りを ともしてみる | q2.goal |
| <a id="ch02-00382"></a>[ch02-00382](../../../lab/content-phase5-3-a1/data/act4.js#L46) | しるべ | 火の言葉は『イグ』。家に かけると、どうなるだろう。 | q2.hints<br>一つめ |
| <a id="ch02-00383"></a>[ch02-00383](../../../lab/content-phase5-3-a1/data/act4.js#L48) | 地の文 | まっくらな部屋に、手のひらほどの 村が あった。家が 九つ。まん中に、ろうそくが 一本。 | q2.intro<br>はじめ |
| <a id="ch02-00384"></a>[ch02-00384](../../../lab/content-phase5-3-a1/data/act4.js#L49) | ロッタ / lotta / wow | ちっちゃい！ ……ねえ、いすまで ある。 | 同上 |
| <a id="ch02-00385"></a>[ch02-00385](../../../lab/content-phase5-3-a1/data/act4.js#L50) | ニルス / nils / calm | ……だれも、いないね。 | 同上 |
| <a id="ch02-00386"></a>[ch02-00386](../../../lab/content-phase5-3-a1/data/act4.js#L51) | ロッタ / lotta / sad | まっくらだ。灯り、つけて あげようよ。 | 同上 |
| <a id="ch02-00387"></a>[ch02-00387](../../../lab/content-phase5-3-a1/data/act4.js#L53) | 惜しい時 | 灯り、灯り。火でも、光でも いいよ！ | q2.near<br>惜しい結果のあと |
| <a id="ch02-00393"></a>[ch02-00393](../../../lab/content-phase5-3-a1/data/act4.js#L56) | フィン / fin / worry | すぐ 消えちゃった。……油が、ないんだ。 | q2.outro<br>できたあと　もし !lit:house |
| <a id="ch02-00394"></a>[ch02-00394](../../../lab/content-phase5-3-a1/data/act4.js#L58) | めあて | 水盤を しらべて、三つ目の字を 読む | q2b.goal |
| <a id="ch02-00395"></a>[ch02-00395](../../../lab/content-phase5-3-a1/data/act4.js#L58) | しるべ | ろうそくの そばに、石の水盤が ある。 | q2b.hints<br>一つめ |
| <a id="ch02-00396"></a>[ch02-00396](../../../lab/content-phase5-3-a1/data/act4.js#L58) | しるべ | 霜の窓、凍った噴水、この水盤。三つに 共通しているのは？ | q2b.hints<br>二つめ |
| <a id="ch02-00397"></a>[ch02-00397](../../../lab/content-phase5-3-a1/data/act4.js#L60) | ニルス / nils / think | ……まん中の ろうそくは、消えないね。水にも、うつってる。 | q2b.intro<br>はじめ |
| <a id="ch02-00398"></a>[ch02-00398](../../../lab/content-phase5-3-a1/data/act4.js#L63) | フィン / fin / happy | 霜の窓。凍った噴水。この水。……『ミラ』。「うつす」だ！ | q2b.outro<br>できたあと |
| <a id="ch02-00399"></a>[ch02-00399](../../../lab/content-phase5-3-a1/data/act4.js#L64) | めあて | ろうそくの 光の字を、家に 写す | q2c.goal |
| <a id="ch02-00400"></a>[ch02-00400](../../../lab/content-phase5-3-a1/data/act4.js#L65) | しるべ | 『ミラ』は、札に 出ている字を 一つ、ほかのものへ 写す。 | q2c.hints<br>一つめ |
| <a id="ch02-00401"></a>[ch02-00401](../../../lab/content-phase5-3-a1/data/act4.js#L65) | しるべ | ろうそくの字は 二つ。「ひ」と「ひかり」。……油が ない家に、火は 重たい。 | q2c.hints<br>二つめ |
| <a id="ch02-00402"></a>[ch02-00402](../../../lab/content-phase5-3-a1/data/act4.js#L65) | しるべ | 「どれを」ろうそく、「どうする」ミラ、写す字は ルミ、「どこへ」小さな家。 | q2c.hints<br>三つめ |
| <a id="ch02-00403"></a>[ch02-00403](../../../lab/content-phase5-3-a1/data/act4.js#L66) | お手本 | 字を 写す | q2c.coach<br>押した時だけ |
| <a id="ch02-00404"></a>[ch02-00404](../../../lab/content-phase5-3-a1/data/act4.js#L66) | お手本 | 「どれを」に ろうそく、「どうする」に ミラ。写す字を 一つ えらぶ。 | 同上 |
| <a id="ch02-00405"></a>[ch02-00405](../../../lab/content-phase5-3-a1/data/act4.js#L66) | お手本 | 「どこへ」に 家を 置くと、光の字が 写る。もとの ろうそくは、そのまま。 | 同上 |
| <a id="ch02-00406"></a>[ch02-00406](../../../lab/content-phase5-3-a1/data/act4.js#L68) | ニルス / nils / think | ……ろうそくの 字。家に、写せないかな。 | q2c.intro<br>はじめ |
| <a id="ch02-00407"></a>[ch02-00407](../../../lab/content-phase5-3-a1/data/act4.js#L70) | 惜しい時 | やねが こげた！ 火の字じゃ ないほう、ないほう！ | q2c.near<br>惜しい結果のあと |
| <a id="ch02-00408"></a>[ch02-00408](../../../lab/content-phase5-3-a1/data/act4.js#L72) | 地の文 | 小さな窓に、ぽっと 灯りが ともった。 | q2c.outro<br>できたあと |
| <a id="ch02-00409"></a>[ch02-00409](../../../lab/content-phase5-3-a1/data/act4.js#L73) | ロッタ / lotta / happy | ついた！ つぎ！ ……あれ。さっきの家、もう うすくなってる。 | 同上 |
| <a id="ch02-00410"></a>[ch02-00410](../../../lab/content-phase5-3-a1/data/act4.js#L74) | めあて | 九つの家を、いっぺんに 明るくする（あと ${dark(w).length}） | q2d.goal<br>（進みぐあいで かわる） |
| <a id="ch02-00411"></a>[ch02-00411](../../../lab/content-phase5-3-a1/data/act4.js#L75) | しるべ | 一軒ずつだと、先の家から うすれていく。 | q2d.hints<br>一つめ |
| <a id="ch02-00412"></a>[ch02-00412](../../../lab/content-phase5-3-a1/data/act4.js#L75) | しるべ | 「どこへ」にも、性質を 置ける。ろうそくに あって、家に ない字は？ | q2d.hints<br>二つめ |
| <a id="ch02-00413"></a>[ch02-00413](../../../lab/content-phase5-3-a1/data/act4.js#L75) | しるべ | 「どれを」ろうそく、「どうする」ミラ（ルミ）、「どこへ」に ノン・イグ＝火でない もの、ぜんぶ。 | q2d.hints<br>三つめ |
| <a id="ch02-00414"></a>[ch02-00414](../../../lab/content-phase5-3-a1/data/act4.js#L77) | 惜しい時 | こげる こげる！ 火じゃなくて、光！ | q2d.near<br>惜しい結果のあと |
| <a id="ch02-00415"></a>[ch02-00415](../../../lab/content-phase5-3-a1/data/act4.js#L77) | 惜しい時 | ……あと ${dark(w).length}けん。「これに」じゃなくて、「こういう ものに」なら。 | 同上 |
| <a id="ch02-00388"></a>[ch02-00388](../../../lab/content-phase5-3-a1/data/puzzles.js#L22) | 成立条件 | 九つの家が、同時に 光っている | q2d.puzzle |
| <a id="ch02-00389"></a>[ch02-00389](../../../lab/content-phase5-3-a1/data/puzzles.js#L23) | 必須語の解 | 「イグでない もの」へ 写す | q2d.ways |
| <a id="ch02-00390"></a>[ch02-00390](../../../lab/content-phase5-3-a1/data/puzzles.js#L23) | 必須語の解 | 一けんずつ 写す | 同上 |
| <a id="ch02-00391"></a>[ch02-00391](../../../lab/content-phase5-3-a1/data/puzzles.js#L23) | 必須語の解 | 家から 家へ | 同上 |
| <a id="ch02-00392"></a>[ch02-00392](../../../lab/content-phase5-3-a1/data/puzzles.js#L23) | 別解 | ルミを じかに | 同上 |
| <a id="ch02-00416"></a>[ch02-00416](../../../lab/content-phase5-3-a1/data/act4.js#L79) | 指示 | @cue village\_lit | q2d.outro<br>できたあと |
| <a id="ch02-00417"></a>[ch02-00417](../../../lab/content-phase5-3-a1/data/act4.js#L80) | 指示 | @set village\_lit | 同上 |
| <a id="ch02-00418"></a>[ch02-00418](../../../lab/content-phase5-3-a1/data/act4.js#L81) | 地の文 | 村じゅうの窓に、いっせいに 灯りが ともった。 | 同上 |
| <a id="ch02-00419"></a>[ch02-00419](../../../lab/content-phase5-3-a1/data/act4.js#L82) | ロッタ / lotta / laugh | わあ……！ | 同上 |
| <a id="ch02-00420"></a>[ch02-00420](../../../lab/content-phase5-3-a1/data/act4.js#L83) | ニルス / nils / calm | ……だれか、帰ってきそう。 | 同上 |
| <a id="ch02-00421"></a>[ch02-00421](../../../lab/content-phase5-3-a1/data/act4.js#L84) | フィン / fin / think | （どの家の 食卓にも、いすが 一つ 多い） | 同上 |

<a id="q3"></a>

## q3　字をぬすむカラス　night2 / tw4

| ID・出典 | 区分／話者 | 原文・指示 | 呼出箇所・条件 |
|---|---|---|---|
| <a id="ch02-00422"></a>[ch02-00422](../../../lab/content-phase5-3-a1/data/act4.js#L87) | めあて | カラスから、名札を 取りかえす | q3.goal |
| <a id="ch02-00423"></a>[ch02-00423](../../../lab/content-phase5-3-a1/data/act4.js#L87) | しるべ | 取られるのは、言葉と 名札。戦いが おわれば、かならず もどる。 | q3.hints<br>一つめ |
| <a id="ch02-00424"></a>[ch02-00424](../../../lab/content-phase5-3-a1/data/act4.js#L87) | しるべ | カラスは、字が すきで あつめている。 | q3.hints<br>二つめ |
| <a id="ch02-00425"></a>[ch02-00425](../../../lab/content-phase5-3-a1/data/act4.js#L87) | しるべ | 『ミラ』で 字を写してあげれば、どちらの手にも のこる。 | q3.hints<br>三つめ |
| <a id="ch02-00426"></a>[ch02-00426](../../../lab/content-phase5-3-a1/data/act4.js#L89) | 地の文 | ばさっ。村の表札で 巣を つくっていた カラスが、灯りに おどろいて 飛びだした。 | q3.intro<br>はじめ |
| <a id="ch02-00427"></a>[ch02-00427](../../../lab/content-phase5-3-a1/data/act4.js#L90) | ロッタ / lotta / angry | あーっ！ 名札、とった！ | 同上 |
| <a id="ch02-00428"></a>[ch02-00428](../../../lab/content-phase5-3-a1/data/act4.js#L94) | 地の文 | カラスは、写した字を だいじそうに くわえて、名札を フィンの手に 落とした。 | q3.outro<br>できたあと　もし c\_karasu |
| <a id="ch02-00429"></a>[ch02-00429](../../../lab/content-phase5-3-a1/data/act4.js#L95) | ニルス / nils / smile | ……どっちにも、のこったね。 | 同上 |
| <a id="ch02-00430"></a>[ch02-00430](../../../lab/content-phase5-3-a1/data/act4.js#L97) | 地の文 | カラスは、しぶしぶ 名札を はなした。つばさの下は、ひろった字で いっぱいだ。 | q3.outro<br>できたあと　ちがえば（c\_karasu） |
| <a id="ch02-00431"></a>[ch02-00431](../../../lab/content-phase5-3-a1/data/act4.js#L98) | ニルス / nils / calm | ……字が、すきなだけなんだ。 | 同上 |

<a id="q4"></a>

## q4　雪のない畑　night2 / landing

| ID・出典 | 区分／話者 | 原文・指示 | 呼出箇所・条件 |
|---|---|---|---|
| <a id="ch02-00432"></a>[ch02-00432](../../../lab/content-phase5-3-a1/data/act4.js#L102) | めあて | 鏡に うつっている 杖を、手に とる | q4.goal |
| <a id="ch02-00433"></a>[ch02-00433](../../../lab/content-phase5-3-a1/data/act4.js#L103) | しるべ | 鏡の中には、杖が ある。鏡の前には、なにも ない。 | q4.hints<br>一つめ |
| <a id="ch02-00434"></a>[ch02-00434](../../../lab/content-phase5-3-a1/data/act4.js#L103) | しるべ | 『ミラ』は「うつせ」。うらがえすと、「うつっている だけ」では なくなる。 | q4.hints<br>二つめ |
| <a id="ch02-00435"></a>[ch02-00435](../../../lab/content-phase5-3-a1/data/act4.js#L103) | しるべ | 「どれを」立てかけた 古い鏡、「どうする」ノン・ミラ。 | q4.hints<br>三つめ |
| <a id="ch02-00436"></a>[ch02-00436](../../../lab/content-phase5-3-a1/data/act4.js#L105) | 地の文 | 四層と 五層の あいだ。朝の光が さす 踊り場に、影だけの 大きな猫が いた。 | q4.intro<br>はじめ |
| <a id="ch02-00437"></a>[ch02-00437](../../../lab/content-phase5-3-a1/data/act4.js#L107) | 地の文 | カゲヒョウは フィンを 見て、ごろごろと のどを 鳴らした。 | q4.intro<br>はじめ　もし ch1:kagecalm |
| <a id="ch02-00438"></a>[ch02-00438](../../../lab/content-phase5-3-a1/data/act4.js#L110) | 地の文 | カゲヒョウは フィンを 見て、前足を 少し ひいた。……それから、すわった。 | q4.intro<br>はじめ　ちがえば（ch1:kagecalm）　もし ch1:kagewon |
| <a id="ch02-00439"></a>[ch02-00439](../../../lab/content-phase5-3-a1/data/act4.js#L112) | 地の文 | 猫は、三歩 はなれて すわった。金色の目で、じっと こちらを 見ている。 | q4.intro<br>はじめ　ちがえば（ch1:kagecalm）　ちがえば（ch1:kagewon） |
| <a id="ch02-00440"></a>[ch02-00440](../../../lab/content-phase5-3-a1/data/act4.js#L115) | ニルス / nils / think | ……鏡の前、なにも ないのに。中に、杖が ある。 | q4.intro<br>はじめ |
| <a id="ch02-00441"></a>[ch02-00441](../../../lab/content-phase5-3-a1/data/act4.js#L117) | 惜しい時 | （うつっているのに、ない。……本物に、もどせたら） | q4.near<br>惜しい結果のあと |
| <a id="ch02-00442"></a>[ch02-00442](../../../lab/content-phase5-3-a1/data/puzzles.js#L24) | 成立条件 | 杖が、うつっているだけで なくなった | q4.puzzle |
| <a id="ch02-00443"></a>[ch02-00443](../../../lab/content-phase5-3-a1/data/puzzles.js#L24) | 必須語の解 | 本物に もどす | q4.ways |
| <a id="ch02-00444"></a>[ch02-00444](../../../lab/content-phase5-3-a1/data/act4.js#L119) | 指示 | @cue staff\_real | q4.outro<br>できたあと |
| <a id="ch02-00445"></a>[ch02-00445](../../../lab/content-phase5-3-a1/data/act4.js#L120) | 地の文 | ことん。鏡の前に、杖が 一本 立っていた。 | 同上 |
| <a id="ch02-00446"></a>[ch02-00446](../../../lab/content-phase5-3-a1/data/act4.js#L121) | ロッタ / lotta / wow | 出てきた！ ……持ち手の 名前、けずられてる。 | 同上 |
| <a id="ch02-00447"></a>[ch02-00447](../../../lab/content-phase5-3-a1/data/act4.js#L122) | 指示 | @give kage | 同上 |
| <a id="ch02-00448"></a>[ch02-00448](../../../lab/content-phase5-3-a1/data/act4.js#L123) | 地の文 | カゲヒョウが いちど だけ、杖に 頭を こすりつけた。 | 同上 |
| <a id="ch02-00449"></a>[ch02-00449](../../../lab/content-phase5-3-a1/data/act4.js#L124) | 指示 | @cue field\_gold | 同上 |
| <a id="ch02-00450"></a>[ch02-00450](../../../lab/content-phase5-3-a1/data/act4.js#L125) | 地の文 | 日が のぼった。見わたすかぎりの 雪。その まん中に、金色のままの 麦畑。 | 同上 |
| <a id="ch02-00451"></a>[ch02-00451](../../../lab/content-phase5-3-a1/data/act4.js#L126) | フィン / fin / think | （四角い畑が 三つ。まがった道が 一本。……さっきの、村だ） | 同上 |
| <a id="ch02-00452"></a>[ch02-00452](../../../lab/content-phase5-3-a1/data/act4.js#L127) | ニルス / nils / calm | ……ねえ。 | 同上 |
| <a id="ch02-00453"></a>[ch02-00453](../../../lab/content-phase5-3-a1/data/act4.js#L128) | 指示 | @wait 700 | 同上 |
| <a id="ch02-00454"></a>[ch02-00454](../../../lab/content-phase5-3-a1/data/act4.js#L129) | 地の文 | だれも、つづきを 言わなかった。 | 同上 |

<a id="j1"></a>

## j1　わすれられた約束　eve / tw5

| ID・出典 | 区分／話者 | 原文・指示 | 呼出箇所・条件 |
|---|---|---|---|
| <a id="ch02-00455"></a>[ch02-00455](../../../lab/content-phase5-3-a1/data/act5.js#L6) | めあて | つくえの上の 紙を 読む | j1.goal |
| <a id="ch02-00456"></a>[ch02-00456](../../../lab/content-phase5-3-a1/data/act5.js#L6) | しるべ | まるい つくえの上に、紙が ある。 | j1.hints<br>一つめ |
| <a id="ch02-00457"></a>[ch02-00457](../../../lab/content-phase5-3-a1/data/act5.js#L6) | 道案内 | 冬至の夕方、塔の 五層へ のぼる | j1.go |
| <a id="ch02-00458"></a>[ch02-00458](../../../lab/content-phase5-3-a1/data/act5.js#L8) | 地の文 | 冬至の夕方。市が にぎわうのは、日が 暮れてから。……もう一層だけ、のぼる 時間が ある。 | j1.intro<br>はじめ |
| <a id="ch02-00459"></a>[ch02-00459](../../../lab/content-phase5-3-a1/data/act5.js#L9) | ロッタ / lotta / happy | まるい つくえ！ いすが……七つ！ | 同上 |
| <a id="ch02-00460"></a>[ch02-00460](../../../lab/content-phase5-3-a1/data/act5.js#L10) | フィン / fin / think | 六つには、塔の しるし。……一つだけ、なにも ない。 | 同上 |
| <a id="ch02-00461"></a>[ch02-00461](../../../lab/content-phase5-3-a1/data/act5.js#L11) | ニルス / nils / think | ……紙が、ある。半分だけ。 | 同上 |
| <a id="ch02-00465"></a>[ch02-00465](../../../lab/content-phase5-3-a1/data/act5.js#L14) | 指示 | @cue halfpaper | j1.outro<br>できたあと |
| <a id="ch02-00466"></a>[ch02-00466](../../../lab/content-phase5-3-a1/data/act5.js#L15) | 地の文 | 「わすれても、お客の間だけは、あけておくこと」……その先は、やぶれて ない。 | 同上 |
| <a id="ch02-00467"></a>[ch02-00467](../../../lab/content-phase5-3-a1/data/act5.js#L16) | ロッタ / lotta / think | すみっこに、紙の虫の 落書き。……まんなかの字、まるく にじんでる。 | 同上 |
| <a id="ch02-00468"></a>[ch02-00468](../../../lab/content-phase5-3-a1/data/act5.js#L17) | フィン / fin / calm | （……雨の しずくじゃ ない。これは） | 同上 |
| <a id="ch02-00469"></a>[ch02-00469](../../../lab/content-phase5-3-a1/data/act5.js#L18) | 指示 | @tag room | 同上 |
| <a id="ch02-00470"></a>[ch02-00470](../../../lab/content-phase5-3-a1/data/act5.js#L19) | めあて | 石の両手を、ほどいてあげる | j1b.goal |
| <a id="ch02-00471"></a>[ch02-00471](../../../lab/content-phase5-3-a1/data/act5.js#L20) | しるべ | 右手は 三人へ、左手は 一人へ。大技の番が、ずれている。 | j1b.hints<br>一つめ |
| <a id="ch02-00472"></a>[ch02-00472](../../../lab/content-phase5-3-a1/data/act5.js#L20) | しるべ | 小指が つながっている。片方に うつした字は、もう片方へも うつる。 | j1b.hints<br>二つめ |
| <a id="ch02-00473"></a>[ch02-00473](../../../lab/content-phase5-3-a1/data/act5.js#L20) | しるべ | 力が 半分を切ると、「部屋の名を 告げる」が 出る。紙に 書いてあった、あの名だ。 | j1b.hints<br>三つめ |
| <a id="ch02-00474"></a>[ch02-00474](../../../lab/content-phase5-3-a1/data/act5.js#L22) | 地の文 | つくえの上の 石の彫りものが、うごいた。大きな 右手と 左手。小指を、からめたまま。 | j1b.intro<br>はじめ |
| <a id="ch02-00475"></a>[ch02-00475](../../../lab/content-phase5-3-a1/data/act5.js#L23) | ニルス / nils / worry | ……ゆびきり、してる。 | 同上 |
| <a id="ch02-00476"></a>[ch02-00476](../../../lab/content-phase5-3-a1/data/act5.js#L24) | ロッタ / lotta / brave | 通して くれないみたい！ | 同上 |
| <a id="ch02-00462"></a>[ch02-00462](../../../lab/content-phase5-3-a1/data/puzzles.js#L25) | 成立条件 | 手が ほどけた | j1b.puzzle |
| <a id="ch02-03109"></a>[ch02-03109](../../../lab/content-phase5-3-a1/data/puzzles.js#L25) | 必須語の解 | 部屋の名を 告げる | j1b.ways |
| <a id="ch02-00464"></a>[ch02-00464](../../../lab/content-phase5-3-a1/data/puzzles.js#L25) | 必須語の解 | さいごまで | 同上 |
| <a id="ch02-00477"></a>[ch02-00477](../../../lab/content-phase5-3-a1/data/act5.js#L28) | 地の文 | 「お客の間」。その名を 聞くと、石の小指が、そっと ほどけた。 | j1b.outro<br>できたあと　もし c\_yubikiri |
| <a id="ch02-00478"></a>[ch02-00478](../../../lab/content-phase5-3-a1/data/act5.js#L30) | 地の文 | 石の小指が、つかれたように ほどけた。フィンは 小さな声で、「お客の間」と 言ってあげた。 | j1b.outro<br>できたあと　ちがえば（c\_yubikiri） |
| <a id="ch02-00479"></a>[ch02-00479](../../../lab/content-phase5-3-a1/data/act5.js#L32) | ニルス / nils / calm | ……もう いいよって、だれも 言って あげなかったんだ。 | j1b.outro<br>できたあと |
| <a id="ch02-00480"></a>[ch02-00480](../../../lab/content-phase5-3-a1/data/act5.js#L33) | 地の文 | ひらいた手が、窓の よろい戸を そっと 押した。 | 同上 |

<a id="j2"></a>

## j2　町が、返事をする　solstice / tw5

| ID・出典 | 区分／話者 | 原文・指示 | 呼出箇所・条件 |
|---|---|---|---|
| <a id="ch02-00481"></a>[ch02-00481](../../../lab/content-phase5-3-a1/data/act5.js#L36) | めあて | 町に、灯りを とどける | j2.goal |
| <a id="ch02-00482"></a>[ch02-00482](../../../lab/content-phase5-3-a1/data/act5.js#L37) | しるべ | 地図に、町の絵が ある。絵の下には、名札が。 | j2.hints<br>一つめ |
| <a id="ch02-00483"></a>[ch02-00483](../../../lab/content-phase5-3-a1/data/act5.js#L37) | しるべ | 名前で呼べば、遠くても とどく。まっくらな町に、いるものは？ | j2.hints<br>二つめ |
| <a id="ch02-00484"></a>[ch02-00484](../../../lab/content-phase5-3-a1/data/act5.js#L37) | しるべ | 地図の「ソルベリの町」に、『イグ』。 | j2.hints<br>三つめ |
| <a id="ch02-00485"></a>[ch02-00485](../../../lab/content-phase5-3-a1/data/act5.js#L39) | 指示 | @cue blizzard | j2.intro<br>はじめ |
| <a id="ch02-00486"></a>[ch02-00486](../../../lab/content-phase5-3-a1/data/act5.js#L40) | 地の文 | 窓の外は、まっしろだった。いつのまにか、吹雪に なっている。 | 同上 |
| <a id="ch02-00487"></a>[ch02-00487](../../../lab/content-phase5-3-a1/data/act5.js#L41) | ロッタ / lotta / worry | ……ねえ、下。街道に、灯りが 二つ。 | 同上 |
| <a id="ch02-00488"></a>[ch02-00488](../../../lab/content-phase5-3-a1/data/act5.js#L42) | フィン / fin / worry | おなじ所を まわってる。……あの荷車。うちのだ。 | 同上 |
| <a id="ch02-00489"></a>[ch02-00489](../../../lab/content-phase5-3-a1/data/act5.js#L43) | ニルス / nils / worry | ……もう一つは、母さんの そり。 | 同上 |
| <a id="ch02-00490"></a>[ch02-00490](../../../lab/content-phase5-3-a1/data/act5.js#L44) | ロッタ / lotta / worry | 町の街灯が、見えないんだ。雪で、消えちゃってる！ | 同上 |
| <a id="ch02-00491"></a>[ch02-00491](../../../lab/content-phase5-3-a1/data/act5.js#L45) | フィン / fin / worry | 走っても……間に合わない。 | 同上 |
| <a id="ch02-00492"></a>[ch02-00492](../../../lab/content-phase5-3-a1/data/act5.js#L46) | 指示 | @map | 同上 |
| <a id="ch02-00493"></a>[ch02-00493](../../../lab/content-phase5-3-a1/data/act5.js#L47) | 地の文 | ニルスが 地図を ひらいた。町の絵に、そっと 指を 置く。 | 同上 |
| <a id="ch02-00494"></a>[ch02-00494](../../../lab/content-phase5-3-a1/data/act5.js#L48) | ニルス / nils / think | ……町にも、名前、あるよね。 | 同上 |
| <a id="ch02-03114"></a>[ch02-03114](../../../lab/content-phase5-3-a1/data/act5.js#L50) | フィン / fin / think | （まえに 呼んだ時は、灯りが ともった。……今夜も、とどけ） | j2.intro<br>はじめ　もし far\_town |
| <a id="ch02-03115"></a>[ch02-03115](../../../lab/content-phase5-3-a1/data/act5.js#L53) | 惜しい時 | オーレさんに、とどいた！ ……でも、灯りは まだ。灯りの 言葉か、目の さめる 言葉なら？ | j2.near<br>惜しい結果のあと |
| <a id="ch02-00495"></a>[ch02-00495](../../../lab/content-phase5-3-a1/data/act5.js#L54) | 惜しい時 | （フィンの手を おさえて）……それは、だめ。……なんでか、わかんないけど。だめ。 | 同上 |
| <a id="ch02-00496"></a>[ch02-00496](../../../lab/content-phase5-3-a1/data/act5.js#L54) | 惜しい時 | （とどいた。……でも、いま いるのは 灯りだ） | 同上 |
| <a id="ch02-00497"></a>[ch02-00497](../../../lab/content-phase5-3-a1/data/puzzles.js#L26) | 成立条件 | 町の街灯が 明るい | j2.puzzle |
| <a id="ch02-00498"></a>[ch02-00498](../../../lab/content-phase5-3-a1/data/puzzles.js#L27) | 必須語の解 | 町に イグ | j2.ways |
| <a id="ch02-00499"></a>[ch02-00499](../../../lab/content-phase5-3-a1/data/puzzles.js#L27) | 必須語の解 | 手もとの灯りを 写す | 同上 |
| <a id="ch02-00500"></a>[ch02-00500](../../../lab/content-phase5-3-a1/data/puzzles.js#L27) | 別解 | 町に ルミ | 同上 |
| <a id="ch02-00501"></a>[ch02-00501](../../../lab/content-phase5-3-a1/data/puzzles.js#L27) | 別解 | オーレを 起こす | 同上 |
| <a id="ch02-00502"></a>[ch02-00502](../../../lab/content-phase5-3-a1/data/puzzles.js#L27) | 必須語の解 | ニルを とめられてから | 同上 |
| <a id="ch02-00503"></a>[ch02-00503](../../../lab/content-phase5-3-a1/data/act5.js#L56) | 指示 | @cue town\_lights | j2.outro<br>できたあと |
| <a id="ch02-00504"></a>[ch02-00504](../../../lab/content-phase5-3-a1/data/act5.js#L57) | 地の文 | ぽつん。 | 同上 |
| <a id="ch02-00505"></a>[ch02-00505](../../../lab/content-phase5-3-a1/data/act5.js#L58) | 地の文 | 一つ。また 一つ。吹雪の底で、町じゅうの 灯りが ともっていく。 | 同上 |
| <a id="ch02-00506"></a>[ch02-00506](../../../lab/content-phase5-3-a1/data/act5.js#L59) | ロッタ / lotta / wow | 町が……返事、した！ | 同上 |
| <a id="ch02-00507"></a>[ch02-00507](../../../lab/content-phase5-3-a1/data/act5.js#L60) | 地の文 | 迷っていた 二つの灯りが、まっすぐに 動きだした。 | 同上 |
| <a id="ch02-00508"></a>[ch02-00508](../../../lab/content-phase5-3-a1/data/act5.js#L61) | ニルス / nils / smile | ……うん。こっちだよ。 | 同上 |
| <a id="ch02-00509"></a>[ch02-00509](../../../lab/content-phase5-3-a1/data/act5.js#L62) | フィン / fin / brave | 行こう！ | 同上 |

<a id="j3"></a>

## j3　冬至の市　solstice / town

| ID・出典 | 区分／話者 | 原文・指示 | 呼出箇所・条件 |
|---|---|---|---|
| <a id="ch02-00510"></a>[ch02-00510](../../../lab/content-phase5-3-a1/data/act5.js#L65) | めあて | 家族と 話す | j3.goal<br>（進みぐあいで かわる） |
| <a id="ch02-00511"></a>[ch02-00511](../../../lab/content-phase5-3-a1/data/act5.js#L65) | めあて | 　・マーレンさん | 同上 |
| <a id="ch02-00512"></a>[ch02-00512](../../../lab/content-phase5-3-a1/data/act5.js#L65) | めあて | 　・じいちゃん | 同上 |
| <a id="ch02-00513"></a>[ch02-00513](../../../lab/content-phase5-3-a1/data/act5.js#L65) | しるべ | ニルスの母さんは、ニルスの そばに いる。 | j3.hints<br>一つめ |
| <a id="ch02-00514"></a>[ch02-00514](../../../lab/content-phase5-3-a1/data/act5.js#L65) | しるべ | じいちゃんと ティルダは、広場の 右のほうに いる。 | j3.hints<br>二つめ |
| <a id="ch02-00515"></a>[ch02-00515](../../../lab/content-phase5-3-a1/data/act5.js#L67) | 指示 | @cue market | j3.intro<br>はじめ |
| <a id="ch02-00516"></a>[ch02-00516](../../../lab/content-phase5-3-a1/data/act5.js#L68) | 地の文 | 冬至の市。一年で いちばん、人の多い夜。どの屋台からも、湯気が のぼっている。 | 同上 |
| <a id="ch02-00517"></a>[ch02-00517](../../../lab/content-phase5-3-a1/data/act5.js#L69) | グレタ / greta / cry | フィン！ ……あはは、いやだ、もう！ 背が のびてる！ | 同上 |
| <a id="ch02-00518"></a>[ch02-00518](../../../lab/content-phase5-3-a1/data/act5.js#L70) | エイナル / einar / calm | ……まめが、できたな。 | 同上 |
| <a id="ch02-00519"></a>[ch02-00519](../../../lab/content-phase5-3-a1/data/act5.js#L71) | 地の文 | 父さんは、フィンの手を ひっくり返して、それだけ 言った。父さんの手は、その三倍 かたい。 | 同上 |
| <a id="ch02-00520"></a>[ch02-00520](../../../lab/content-phase5-3-a1/data/act5.js#L72) | グレタ / greta / laugh | これでも、よろこんでるのよ、この人。 | 同上 |
| <a id="ch02-00521"></a>[ch02-00521](../../../lab/content-phase5-3-a1/data/act5.js#L73) | フィン / fin / smile | ……うん。知ってる。 | 同上 |
| <a id="ch02-00522"></a>[ch02-00522](../../../lab/content-phase5-3-a1/data/act5.js#L74) | 地の文 | そのとき、人ごみの むこうから、紺の 外とうの人が 走ってきた。 | 同上 |
| <a id="ch02-00523"></a>[ch02-00523](../../../lab/content-phase5-3-a1/data/act5.js#L75) | 指示 | @cue maren\_run | 同上 |
| <a id="ch02-00524"></a>[ch02-00524](../../../lab/content-phase5-3-a1/data/act5.js#L76) | 地の文 | 何十人もの 人の なかを、まよわず、まっすぐに。……ニルスの まえで、止まった。 | 同上 |
| <a id="ch02-00525"></a>[ch02-00525](../../../lab/content-phase5-3-a1/data/act5.js#L77) | マーレン / maren / cry | ……いた。ニルス。 | 同上 |
| <a id="ch02-00526"></a>[ch02-00526](../../../lab/content-phase5-3-a1/data/act5.js#L78) | ニルス / nils / shy | ……母さん。 | 同上 |
| <a id="ch02-00527"></a>[ch02-00527](../../../lab/content-phase5-3-a1/data/act5.js#L81) | マーレン / maren / smile | フィンくんと、ロッタちゃんね。いつも、手紙に 書いてあるの。 | j3.talk<br>マーレンに話す |
| <a id="ch02-00528"></a>[ch02-00528](../../../lab/content-phase5-3-a1/data/act5.js#L82) | ロッタ / lotta / happy | きょう、フィンの 誕生日なんです！ 十七！ | 同上 |
| <a id="ch02-00529"></a>[ch02-00529](../../../lab/content-phase5-3-a1/data/act5.js#L83) | マーレン / maren / wow | あら、フィンくんも？ ……うちの子も、今日なのよ。 | 同上 |
| <a id="ch02-00530"></a>[ch02-00530](../../../lab/content-phase5-3-a1/data/act5.js#L84) | ニルス / nils / calm | ……ぐうぜんだね。 | 同上 |
| <a id="ch02-00531"></a>[ch02-00531](../../../lab/content-phase5-3-a1/data/act5.js#L85) | 地の文 | そばで 聞いていた じいちゃんの手が、少し 止まった。 | 同上 |
| <a id="ch02-00532"></a>[ch02-00532](../../../lab/content-phase5-3-a1/data/act5.js#L86) | マーレン / maren / normal | 名札？ ええ、よろこんで。……ニルスには、いつものを もう一枚ね。 | 同上 |
| <a id="ch02-00533"></a>[ch02-00533](../../../lab/content-phase5-3-a1/data/act5.js#L87) | 指示 | @tag maren | 同上 |
| <a id="ch02-00534"></a>[ch02-00534](../../../lab/content-phase5-3-a1/data/act5.js#L88) | 指示 | @set help\_maren | 同上 |
| <a id="ch02-00535"></a>[ch02-00535](../../../lab/content-phase5-3-a1/data/act5.js#L90) | ヨルン / yorn / happy | 名前か。書けるとも。……ほれ。 | j3.talk<br>ヨルンに話す |
| <a id="ch02-00536"></a>[ch02-00536](../../../lab/content-phase5-3-a1/data/act5.js#L91) | 地の文 | 「フィンの　じい」。そこまで 書いて、じいちゃんは 首を かしげた。 | 同上 |
| <a id="ch02-00537"></a>[ch02-00537](../../../lab/content-phase5-3-a1/data/act5.js#L92) | ティルダ / tilda / calm | （小さな声で）……ヨルン、だよ。 | 同上 |
| <a id="ch02-00538"></a>[ch02-00538](../../../lab/content-phase5-3-a1/data/act5.js#L93) | ヨルン / yorn / laugh | おお、そうじゃった。ヨルンじゃ。ほっほ。 | 同上 |
| <a id="ch02-00539"></a>[ch02-00539](../../../lab/content-phase5-3-a1/data/act5.js#L94) | 指示 | @tag yorn | 同上 |
| <a id="ch02-00540"></a>[ch02-00540](../../../lab/content-phase5-3-a1/data/act5.js#L95) | ティルダ / tilda / happy | わたしのも あげる！ ね、字、うまくなったでしょ！ | 同上 |
| <a id="ch02-00541"></a>[ch02-00541](../../../lab/content-phase5-3-a1/data/act5.js#L96) | 指示 | @tag tilda | 同上 |
| <a id="ch02-00542"></a>[ch02-00542](../../../lab/content-phase5-3-a1/data/act5.js#L99) | グレタ / greta / happy | はい、誕生日。父さんと 二人で ぬったの。船の 帆の布よ！ | j3.outro<br>できたあと |
| <a id="ch02-00543"></a>[ch02-00543](../../../lab/content-phase5-3-a1/data/act5.js#L100) | 指示 | @give hofu | 同上 |
| <a id="ch02-00544"></a>[ch02-00544](../../../lab/content-phase5-3-a1/data/act5.js#L101) | エイナル / einar / shy | ……海の 水も、とおさん。 | 同上 |
| <a id="ch02-00545"></a>[ch02-00545](../../../lab/content-phase5-3-a1/data/act5.js#L102) | ロッタ / lotta / laugh | においまで 海だー！ | 同上 |
| <a id="ch02-00546"></a>[ch02-00546](../../../lab/content-phase5-3-a1/data/act5.js#L103) | めあて | 市を まわって、空いている席の となりに すわる | j3b.goal |
| <a id="ch02-00547"></a>[ch02-00547](../../../lab/content-phase5-3-a1/data/act5.js#L103) | しるべ | どの卓にも 一つ、だれも すわらない席が ある。 | j3b.hints<br>一つめ |
| <a id="ch02-00548"></a>[ch02-00548](../../../lab/content-phase5-3-a1/data/act5.js#L103) | しるべ | 広場の まん中。灯りの 置いてある いす。……すわると、市の夜は おわりに むかう。 | j3b.hints<br>二つめ |
| <a id="ch02-00549"></a>[ch02-00549](../../../lab/content-phase5-3-a1/data/act5.js#L107) | フィン / fin / think | オーレさん。この席……だれか、来るんですか。 | j3b.outro<br>できたあと |
| <a id="ch02-00550"></a>[ch02-00550](../../../lab/content-phase5-3-a1/data/act5.js#L108) | オーレ / lamper / calm | 来られなかった人の 席さ。灯りと、おなじだよ。だれかの『帰ってこい』なんだ。 | 同上 |
| <a id="ch02-00551"></a>[ch02-00551](../../../lab/content-phase5-3-a1/data/act5.js#L109) | 地の文 | 三人は、空いた席の となりに すわった。スープの湯気が、四人ぶん のぼっていた。 | 同上 |

<a id="j4"></a>

## j4　もどるもの　solstice / town

| ID・出典 | 区分／話者 | 原文・指示 | 呼出箇所・条件 |
|---|---|---|---|
| <a id="ch02-00552"></a>[ch02-00552](../../../lab/content-phase5-3-a1/data/act5.js#L116) | めあて | どうするか、三人で 決める | j4.goal |
| <a id="ch02-00553"></a>[ch02-00553](../../../lab/content-phase5-3-a1/data/act5.js#L116) | しるべ | だれの 話から 聞いても いい。 | j4.hints<br>一つめ |
| <a id="ch02-00554"></a>[ch02-00554](../../../lab/content-phase5-3-a1/data/act5.js#L118) | 地の文 | 空いた席の むかいに、だれかが すわった。校長先生だった。 | j4.intro<br>はじめ |
| <a id="ch02-00555"></a>[ch02-00555](../../../lab/content-phase5-3-a1/data/act5.js#L119) | オーディル / odile / sad | 祝いの夜に、すまない。……分かったことを、話しに来た。 | 同上 |
| <a id="ch02-00556"></a>[ch02-00556](../../../lab/content-phase5-3-a1/data/act5.js#L120) | オーディル / odile / normal | わたしの家は 三百年、「影を 数えるな」と 言いつたえてきた。数えるのを やめた朝、古い文箱を あけた。 | 同上 |
| <a id="ch02-00557"></a>[ch02-00557](../../../lab/content-phase5-3-a1/data/act5.js#L121) | オーディル / odile / sad | 言いつけには、つづきが あった。 | 同上 |
| <a id="ch02-00558"></a>[ch02-00558](../../../lab/content-phase5-3-a1/data/act5.js#L122) | 地の文 | 「思い出せば、病も もどる」。 | 同上 |
| <a id="ch02-00559"></a>[ch02-00559](../../../lab/content-phase5-3-a1/data/act5.js#L123) | ロッタ / lotta / worry | 病って……なんの？ | 同上 |
| <a id="ch02-00560"></a>[ch02-00560](../../../lab/content-phase5-3-a1/data/act5.js#L124) | オーディル / odile / calm | 書いていない。……だから、わたしは 命じない。きみたちが 決めなさい。 | 同上 |
| <a id="ch02-00561"></a>[ch02-00561](../../../lab/content-phase5-3-a1/data/act5.js#L125) | フィン / fin / worry | （……）どうする？ | 同上 |
| <a id="ch02-00562"></a>[ch02-00562](../../../lab/content-phase5-3-a1/data/act5.js#L126) | 指示 | @ask j4 | 同上 |
| <a id="ch02-00563"></a>[ch02-00563](../../../lab/content-phase5-3-a1/data/act5.js#L129) | ニルス / nils / calm | ……でも、上に、ひとりで いるんだ。 | j4.outro<br>できたあと |
| <a id="ch02-00564"></a>[ch02-00564](../../../lab/content-phase5-3-a1/data/act5.js#L130) | 地の文 | だれも、なにも 言わなかった。ロッタが 立って、ふたりの 手を ひいた。 | 同上 |
| <a id="ch02-00565"></a>[ch02-00565](../../../lab/content-phase5-3-a1/data/act5.js#L131) | オーディル / odile / calm | ……三人で、帰りなさい。こんども、待っている。 | 同上 |

<a id="j5"></a>

## j5　だれも来ない部屋　solstice / tw5

| ID・出典 | 区分／話者 | 原文・指示 | 呼出箇所・条件 |
|---|---|---|---|
| <a id="ch02-00566"></a>[ch02-00566](../../../lab/content-phase5-3-a1/data/act5.js#L134) | めあて | ないはずの部屋を、あらわす | j5.goal |
| <a id="ch02-00567"></a>[ch02-00567](../../../lab/content-phase5-3-a1/data/act5.js#L135) | しるべ | 五層の 上に、もう一つ。塔の形を 書いた時、すきまが あった。 | j5.hints<br>一つめ |
| <a id="ch02-00568"></a>[ch02-00568](../../../lab/content-phase5-3-a1/data/act5.js#L135) | しるべ | 名前が 分かっていれば、見えなくても とどく。 | j5.hints<br>二つめ |
| <a id="ch02-00569"></a>[ch02-00569](../../../lab/content-phase5-3-a1/data/act5.js#L135) | しるべ | 「どれを」に「お客の間」。「どうする」は、すきな言葉で いい。 | j5.hints<br>三つめ |
| <a id="ch02-00570"></a>[ch02-00570](../../../lab/content-phase5-3-a1/data/act5.js#L134) | 道案内 | 夜の塔へ もどる | j5.go |
| <a id="ch02-00571"></a>[ch02-00571](../../../lab/content-phase5-3-a1/data/act5.js#L137) | 指示 | @cue door\_welcome | j5.intro<br>はじめ |
| <a id="ch02-00572"></a>[ch02-00572](../../../lab/content-phase5-3-a1/data/act5.js#L138) | 塔の扉 / towerdoor / happy | 「ニルス。おはいり」 | 同上 |
| <a id="ch02-00573"></a>[ch02-00573](../../../lab/content-phase5-3-a1/data/act5.js#L139) | ニルス / nils / wow | ……いま、先に 言った。 | 同上 |
| <a id="ch02-00574"></a>[ch02-00574](../../../lab/content-phase5-3-a1/data/act5.js#L140) | 地の文 | 五層。この上は、もう 灯りの窓の はず。……それなのに、天井が ずいぶん 高い。 | 同上 |
| <a id="ch02-00575"></a>[ch02-00575](../../../lab/content-phase5-3-a1/data/act5.js#L141) | フィン / fin / think | 五つ目と 七つ目の、あいだ。……紙に 書いてあった部屋って。 | 同上 |
| <a id="ch02-00576"></a>[ch02-00576](../../../lab/content-phase5-3-a1/data/act5.js#L143) | 惜しい時 | 天井に むかって 言っても、返事 ないね。……名前、なんだっけ？ | j5.near<br>惜しい結果のあと |
| <a id="ch02-00577"></a>[ch02-00577](../../../lab/content-phase5-3-a1/data/puzzles.js#L28) | 成立条件 | 部屋が あらわれた | j5.puzzle |
| <a id="ch02-00578"></a>[ch02-00578](../../../lab/content-phase5-3-a1/data/puzzles.js#L28) | 必須語の解 | 部屋の名を 呼ぶ | j5.ways |
| <a id="ch02-00579"></a>[ch02-00579](../../../lab/content-phase5-3-a1/data/puzzles.js#L28) | 必須語の解 | 断面図の すきまを あらわす | 同上 |
| <a id="ch02-00580"></a>[ch02-00580](../../../lab/content-phase5-3-a1/data/puzzles.js#L28) | 必須語の解 | なかまと 呼ぶ | 同上 |
| <a id="ch02-00581"></a>[ch02-00581](../../../lab/content-phase5-3-a1/data/act5.js#L145) | 指示 | @cue room6 | j5.outro<br>できたあと |
| <a id="ch02-00582"></a>[ch02-00582](../../../lab/content-phase5-3-a1/data/act5.js#L146) | 地の文 | 床が、壁が、暖炉が、呼ばれた順に あらわれた。 | 同上 |
| <a id="ch02-00583"></a>[ch02-00583](../../../lab/content-phase5-3-a1/data/act5.js#L147) | めあて | 来客の帳面に、名前を 書く | j5b.goal |
| <a id="ch02-00584"></a>[ch02-00584](../../../lab/content-phase5-3-a1/data/act5.js#L147) | しるべ | まるい つくえの そばに、ひらいた帳面が ある。 | j5b.hints<br>一つめ |
| <a id="ch02-00585"></a>[ch02-00585](../../../lab/content-phase5-3-a1/data/act5.js#L149) | 地の文 | 茶わんが、七つ。……お茶から、まだ 湯気が 立っている。 | j5b.intro<br>はじめ |
| <a id="ch02-00586"></a>[ch02-00586](../../../lab/content-phase5-3-a1/data/act5.js#L150) | ロッタ / lotta / wow | いま いれた みたい。……だれか、いる？ | 同上 |
| <a id="ch02-00587"></a>[ch02-00587](../../../lab/content-phase5-3-a1/data/act5.js#L151) | ニルス / nils / calm | ……いない。ずっと、来てないんだ。だれも。 | 同上 |
| <a id="ch02-00588"></a>[ch02-00588](../../../lab/content-phase5-3-a1/data/act5.js#L152) | 指示 | @heal | 同上 |
| <a id="ch02-00589"></a>[ch02-00589](../../../lab/content-phase5-3-a1/data/act5.js#L153) | 地の文 | 三人は 少しだけ、火に あたった。ここには、三百年ぶん 時間が とどいていないらしい。 | 同上 |
| <a id="ch02-00590"></a>[ch02-00590](../../../lab/content-phase5-3-a1/data/act5.js#L156) | 地の文 | ロッタが 大きく、フィンが その下に 書いた。ペンを わたされて、ニルスは 長いこと 考えていた。 | j5b.outro<br>できたあと |
| <a id="ch02-00591"></a>[ch02-00591](../../../lab/content-phase5-3-a1/data/act5.js#L157) | 地の文 | それから、ゆっくり 書いた。「ニルス」。 | 同上 |
| <a id="ch02-00592"></a>[ch02-00592](../../../lab/content-phase5-3-a1/data/act5.js#L158) | 指示 | @cue nils\_tag | 同上 |
| <a id="ch02-00593"></a>[ch02-00593](../../../lab/content-phase5-3-a1/data/act5.js#L159) | 地の文 | うつむいた ニルスの、胸の札。「ニル」の字の 下に、もう一つ、にじんだ 字が あった。 | 同上 |
| <a id="ch02-00594"></a>[ch02-00594](../../../lab/content-phase5-3-a1/data/act5.js#L160) | フィン / fin / blank | （……読めない。なんの字だろう） | 同上 |
| <a id="ch02-00595"></a>[ch02-00595](../../../lab/content-phase5-3-a1/data/act5.js#L161) | ニルス / nils / think | ……どうしたの？ | 同上 |
| <a id="ch02-00596"></a>[ch02-00596](../../../lab/content-phase5-3-a1/data/act5.js#L162) | フィン / fin / calm | ううん。……なんでもない。 | 同上 |
| <a id="ch02-00597"></a>[ch02-00597](../../../lab/content-phase5-3-a1/data/act5.js#L163) | 地の文 | ニルスは おなじペンで、小さな紙に、もう一枚 書いた。 | 同上 |
| <a id="ch02-00598"></a>[ch02-00598](../../../lab/content-phase5-3-a1/data/act5.js#L164) | ニルス / nils / shy | ……これ。持ってて、くれる？ | 同上 |
| <a id="ch02-00599"></a>[ch02-00599](../../../lab/content-phase5-3-a1/data/act5.js#L165) | 指示 | @tag nils | 同上 |
| <a id="ch02-00600"></a>[ch02-00600](../../../lab/content-phase5-3-a1/data/act5.js#L166) | ロッタ / lotta / happy | うん！ フィン、なくしたら 怒るからね！ | 同上 |
| <a id="ch02-00601"></a>[ch02-00601](../../../lab/content-phase5-3-a1/data/act5.js#L167) | 指示 | @wait 500 | 同上 |
| <a id="ch02-00602"></a>[ch02-00602](../../../lab/content-phase5-3-a1/data/act5.js#L168) | ？？？ / kagebito / calm | 「あいてるの？ ……その とびら、わたしには あけられないの」 | 同上 |

<a id="j6"></a>

## j6　鏡　solstice / tw7

| ID・出典 | 区分／話者 | 原文・指示 | 呼出箇所・条件 |
|---|---|---|---|
| <a id="ch02-00603"></a>[ch02-00603](../../../lab/content-phase5-3-a1/data/act5.js#L171) | めあて | 鏡の むこうの 灯りへ、近づく | j6.goal |
| <a id="ch02-00604"></a>[ch02-00604](../../../lab/content-phase5-3-a1/data/act5.js#L172) | しるべ | 鏡は、フィンの言葉を 写して、つぎの番に 返してくる。 | j6.hints<br>一つめ |
| <a id="ch02-00605"></a>[ch02-00605](../../../lab/content-phase5-3-a1/data/act5.js#L172) | しるべ | 写される番には、返ってきても いたくない言葉を。『サナ』を 写させると……。 | j6.hints<br>二つめ |
| <a id="ch02-00606"></a>[ch02-00606](../../../lab/content-phase5-3-a1/data/act5.js#L172) | しるべ | 返ってくる前に、鏡に『ノン・ミラ』。写した言葉が 消える。だれかが 写されたら、その人の 名札で 呼ぶ。 | j6.hints<br>三つめ |
| <a id="ch02-00607"></a>[ch02-00607](../../../lab/content-phase5-3-a1/data/act5.js#L171) | 道案内 | 声のした、上の扉へ | j6.go |
| <a id="ch02-00608"></a>[ch02-00608](../../../lab/content-phase5-3-a1/data/act5.js#L174) | 指示 | @cue tower7 | j6.intro<br>はじめ |
| <a id="ch02-00609"></a>[ch02-00609](../../../lab/content-phase5-3-a1/data/act5.js#L175) | 地の文 | 窓に、灯りが 一つ。その前に、影だけの 女の人が 立っていた。 | 同上 |
| <a id="ch02-00610"></a>[ch02-00610](../../../lab/content-phase5-3-a1/data/act5.js#L176) | ロッタ / lotta / brave | あの！ わたしたち—— | 同上 |
| <a id="ch02-00611"></a>[ch02-00611](../../../lab/content-phase5-3-a1/data/act5.js#L177) | 地の文 | 大きな鏡が、くるりと まわった。灯りと 人を かばうように、三人の まえに 立ちふさがる。 | 同上 |
| <a id="ch02-00612"></a>[ch02-00612](../../../lab/content-phase5-3-a1/data/act5.js#L178) | フィン / fin / wow | ……ぼくの 言葉を、写してる！ | 同上 |
| <a id="ch02-00616"></a>[ch02-00616](../../../lab/content-phase5-3-a1/data/act5.js#L181) | 地の文 | 鏡は、もう 打ちかかって こなかった。ロッタと、フィンが うつっている。……その となりだけ、だれも いない。 | j6.outro<br>できたあと |
| <a id="ch02-00617"></a>[ch02-00617](../../../lab/content-phase5-3-a1/data/act5.js#L182) | ニルス / nils / calm | ……ぼくも、うつして。 | 同上 |
| <a id="ch02-00618"></a>[ch02-00618](../../../lab/content-phase5-3-a1/data/act5.js#L183) | めあて | 鏡に、三人 そろって うつる | j6b.goal |
| <a id="ch02-00619"></a>[ch02-00619](../../../lab/content-phase5-3-a1/data/act5.js#L184) | しるべ | ニルスだけが、鏡に うつっていない。 | j6b.hints<br>一つめ |
| <a id="ch02-00620"></a>[ch02-00620](../../../lab/content-phase5-3-a1/data/act5.js#L184) | しるべ | ニルスは さっき、名札を くれた。写せる字は、二つ ある。 | j6b.hints<br>二つめ |
| <a id="ch02-00621"></a>[ch02-00621](../../../lab/content-phase5-3-a1/data/act5.js#L184) | しるべ | 「どれを」に ニルスの名札、「どうする」に ミラ、写す字は「名前」、「どこへ」に 大鏡。 | j6b.hints<br>三つめ |
| <a id="ch02-00622"></a>[ch02-00622](../../../lab/content-phase5-3-a1/data/act5.js#L186) | 惜しい時 | （鏡が、まっくらに なった）……これじゃ、いないのと おなじだ。もう一回。 | j6b.near<br>惜しい結果のあと |
| <a id="ch02-00623"></a>[ch02-00623](../../../lab/content-phase5-3-a1/data/act5.js#L186) | 惜しい時 | その名前は、もう うつってる。……いないのは、ひとりだけ。 | 同上 |
| <a id="ch02-00613"></a>[ch02-00613](../../../lab/content-phase5-3-a1/data/puzzles.js#L29) | 成立条件 | 鏡に、三人が そろって うつった | j6b.puzzle |
| <a id="ch02-00614"></a>[ch02-00614](../../../lab/content-phase5-3-a1/data/puzzles.js#L29) | 必須語の解 | ニルスの名前を 写す | j6b.ways |
| <a id="ch02-00615"></a>[ch02-00615](../../../lab/content-phase5-3-a1/data/puzzles.js#L29) | 必須語の解 | まちがえてから | 同上 |
| <a id="ch02-00624"></a>[ch02-00624](../../../lab/content-phase5-3-a1/data/act5.js#L188) | 指示 | @cue mirror3 | j6b.outro<br>できたあと |
| <a id="ch02-00625"></a>[ch02-00625](../../../lab/content-phase5-3-a1/data/act5.js#L189) | 地の文 | 銀の髪の 男の子が、鏡の中に 立っていた。 | 同上 |
| <a id="ch02-00626"></a>[ch02-00626](../../../lab/content-phase5-3-a1/data/act5.js#L190) | 地の文 | ロッタと、フィンと、ニルス。三人、ならんで。 | 同上 |
| <a id="ch02-00627"></a>[ch02-00627](../../../lab/content-phase5-3-a1/data/act5.js#L191) | ニルス / nils / wow | ……ぼくだ。 | 同上 |
| <a id="ch02-00628"></a>[ch02-00628](../../../lab/content-phase5-3-a1/data/act5.js#L192) | ロッタ / lotta / laugh | ニルス、髪 はねてるよ！ | 同上 |
| <a id="ch02-00629"></a>[ch02-00629](../../../lab/content-phase5-3-a1/data/act5.js#L193) | 指示 | @cue mirror\_song | 同上 |
| <a id="ch02-00630"></a>[ch02-00630](../../../lab/content-phase5-3-a1/data/act5.js#L194) | 地の文 | 鏡が、しゃりん、と わらった。どこからか、かすかに 曲が ながれる。 | 同上 |
| <a id="ch02-00631"></a>[ch02-00631](../../../lab/content-phase5-3-a1/data/act5.js#L195) | ロッタ / lotta / think | ……やっぱり この歌、知ってる気が する。 | 同上 |
| <a id="ch02-00632"></a>[ch02-00632](../../../lab/content-phase5-3-a1/data/act5.js#L196) | 指示 | @cue shadow\_face | 同上 |
| <a id="ch02-00633"></a>[ch02-00633](../../../lab/content-phase5-3-a1/data/act5.js#L197) | 地の文 | 鏡の光が、窓べを てらした。影の人の 顔が、ひと呼吸だけ 見えた。 | 同上 |

<a id="j7"></a>

## j7　灯りのぬし　solstice / tw7

| ID・出典 | 区分／話者 | 原文・指示 | 呼出箇所・条件 |
|---|---|---|---|
| <a id="ch02-00634"></a>[ch02-00634](../../../lab/content-phase5-3-a1/data/act5.js#L200) | めあて | 影の人に、名札帳の 白いページを ひらいて 見せる | j7.goal |
| <a id="ch02-00635"></a>[ch02-00635](../../../lab/content-phase5-3-a1/data/act5.js#L200) | しるべ | 影の人に 話しかける。 | j7.hints<br>一つめ |
| <a id="ch02-00636"></a>[ch02-00636](../../../lab/content-phase5-3-a1/data/act5.js#L200) | しるべ | 名前を 聞くときは、本人に 書いてもらう。宿題と、おなじだ。 | j7.hints<br>二つめ |
| <a id="ch02-00637"></a>[ch02-00637](../../../lab/content-phase5-3-a1/data/act5.js#L202) | ロッタ / lotta / happy | ロッタです！ こっちが フィンで、こっちが……。 | j7.intro<br>はじめ |
| <a id="ch02-00638"></a>[ch02-00638](../../../lab/content-phase5-3-a1/data/act5.js#L203) | ニルス / nils / shy | ……ニルス、です。 | 同上 |
| <a id="ch02-00639"></a>[ch02-00639](../../../lab/content-phase5-3-a1/data/act5.js#L204) | 影のひと / kagebito / smile | フィン。ロッタ。……ニルス。 | 同上 |
| <a id="ch02-00640"></a>[ch02-00640](../../../lab/content-phase5-3-a1/data/act5.js#L205) | 地の文 | 一度だった。扉が 三度 聞きかえした 名前を。 | 同上 |
| <a id="ch02-00641"></a>[ch02-00641](../../../lab/content-phase5-3-a1/data/act5.js#L206) | フィン / fin / think | あなたは、だれですか。 | 同上 |
| <a id="ch02-00642"></a>[ch02-00642](../../../lab/content-phase5-3-a1/data/act5.js#L207) | 影のひと / kagebito / calm | この学院を 建てたの。六人と、いっしょに。 | 同上 |
| <a id="ch02-00643"></a>[ch02-00643](../../../lab/content-phase5-3-a1/data/act5.js#L208) | ロッタ / lotta / wow | 七人目……！ | 同上 |
| <a id="ch02-00644"></a>[ch02-00644](../../../lab/content-phase5-3-a1/data/act5.js#L209) | ニルス / nils / think | ……あの灯りは？ | 同上 |
| <a id="ch02-00645"></a>[ch02-00645](../../../lab/content-phase5-3-a1/data/act5.js#L210) | 影のひと / kagebito / smile | 帰ってくる人の ためのもの。……だれが、いつ 帰るのかは、わからないの。だから、消せなくて。 | 同上 |
| <a id="ch02-00646"></a>[ch02-00646](../../../lab/content-phase5-3-a1/data/act5.js#L213) | フィン / fin / calm | 名前を、書いて もらえますか。 | j7.outro<br>できたあと |
| <a id="ch02-00647"></a>[ch02-00647](../../../lab/content-phase5-3-a1/data/act5.js#L214) | 地の文 | 影の人の 口が、うごいた。……声は、出なかった。ペンの先にも、なにも。 | 同上 |
| <a id="ch02-00648"></a>[ch02-00648](../../../lab/content-phase5-3-a1/data/act5.js#L215) | 影のひと / kagebito / sad | ……あした、ね。 | 同上 |
| <a id="ch02-00649"></a>[ch02-00649](../../../lab/content-phase5-3-a1/data/act5.js#L216) | 指示 | @set asked\_name | 同上 |
| <a id="ch02-00650"></a>[ch02-00650](../../../lab/content-phase5-3-a1/data/act5.js#L217) | めあて | 窓べを しらべる | j7b.goal |
| <a id="ch02-00651"></a>[ch02-00651](../../../lab/content-phase5-3-a1/data/act5.js#L217) | しるべ | 灯りの窓の そばに、なにか ある。 | j7b.hints<br>一つめ |
| <a id="ch02-00652"></a>[ch02-00652](../../../lab/content-phase5-3-a1/data/act5.js#L219) | ロッタ / lotta / think | この、灰色の 字の山は？ | j7b.intro<br>はじめ |
| <a id="ch02-00653"></a>[ch02-00653](../../../lab/content-phase5-3-a1/data/act5.js#L220) | 影のひと / kagebito / smile | 秋に、帰ってきたの。ながいこと、あずかってもらって いたのね。 | 同上 |
| <a id="ch02-00654"></a>[ch02-00654](../../../lab/content-phase5-3-a1/data/act5.js#L221) | 地の文 | 影の人は、ニルスを 長いあいだ 見ていた。 | 同上 |
| <a id="ch02-00655"></a>[ch02-00655](../../../lab/content-phase5-3-a1/data/act5.js#L222) | 影のひと / kagebito / worry | ……さむく、ない？ | 同上 |
| <a id="ch02-00656"></a>[ch02-00656](../../../lab/content-phase5-3-a1/data/act5.js#L225) | 地の文 | ニルスは、少し うつむいた。灯りが 待っているのは、自分だけでは なかった。 | j7b.outro<br>できたあと |
| <a id="ch02-00657"></a>[ch02-00657](../../../lab/content-phase5-3-a1/data/act5.js#L226) | 地の文 | それから、ひざかけを たたんで、窓べに 置いた。 | 同上 |
| <a id="ch02-00658"></a>[ch02-00658](../../../lab/content-phase5-3-a1/data/act5.js#L227) | ニルス / nils / calm | ……また、来ます。 | 同上 |
| <a id="ch02-00659"></a>[ch02-00659](../../../lab/content-phase5-3-a1/data/act5.js#L228) | 指示 | @look 1190 400 1.6 | 同上 |
| <a id="ch02-00660"></a>[ch02-00660](../../../lab/content-phase5-3-a1/data/act5.js#L229) | 地の文 | 灯りの芯に、字が ひとつ、ゆれている。 | 同上 |
| <a id="ch02-00661"></a>[ch02-00661](../../../lab/content-phase5-3-a1/data/act5.js#L230) | フィン / fin / blank | （……さっきの札の下と、おなじ字だ） | 同上 |
| <a id="ch02-00662"></a>[ch02-00662](../../../lab/content-phase5-3-a1/data/act5.js#L228) | 指示 | @look | 同上 |
| <a id="ch02-00663"></a>[ch02-00663](../../../lab/content-phase5-3-a1/data/act5.js#L232) | ニルス / nils / think | ……フィン？ | 同上 |
| <a id="ch02-00664"></a>[ch02-00664](../../../lab/content-phase5-3-a1/data/act5.js#L233) | フィン / fin / calm | ……ううん。きれいだな、って。 | 同上 |
| <a id="ch02-00665"></a>[ch02-00665](../../../lab/content-phase5-3-a1/data/act5.js#L234) | 指示 | @cue mirage | 同上 |
| <a id="ch02-00666"></a>[ch02-00666](../../../lab/content-phase5-3-a1/data/act5.js#L235) | 指示 | @set dawn | 同上 |
| <a id="ch02-00667"></a>[ch02-00667](../../../lab/content-phase5-3-a1/data/act5.js#L236) | 地の文 | 夜が 明ける。海の上に、塔だらけの都が、さかさまに 立っていた。……日が のぼると、雪の 野原だけが のこった。 | 同上 |
| <a id="ch02-00668"></a>[ch02-00668](../../../lab/content-phase5-3-a1/data/act5.js#L237) | 影のひと / kagebito / smile | ニルス。言葉を、一つ あげる。「ぼくは、ここだ」。……こわい時に、言ってごらん。 | 同上 |
| <a id="ch02-00669"></a>[ch02-00669](../../../lab/content-phase5-3-a1/data/act5.js#L238) | 指示 | @set skill\_nanori | 同上 |
| <a id="ch02-00670"></a>[ch02-00670](../../../lab/content-phase5-3-a1/data/act5.js#L239) | 影のひと / kagebito / calm | フィン。うつすものは、えらんでね。……それと、その杖。よく 折れるのよ。 | 同上 |

<a id="y1"></a>

## y1　羅針盤の下　morrow / town

| ID・出典 | 区分／話者 | 原文・指示 | 呼出箇所・条件 |
|---|---|---|---|
| <a id="ch02-00671"></a>[ch02-00671](../../../lab/content-phase5-3-a1/data/act6.js#L7) | めあて | 地図の 羅針盤を、どかす | y1.goal |
| <a id="ch02-00672"></a>[ch02-00672](../../../lab/content-phase5-3-a1/data/act6.js#L8) | しるべ | 地図の 絵にも、字が ある。しらべてみよう。 | y1.hints<br>一つめ |
| <a id="ch02-00673"></a>[ch02-00673](../../../lab/content-phase5-3-a1/data/act6.js#L8) | しるべ | どかす。とばす。小さくする。……かくれているものを、あらわしても いい。 | y1.hints<br>二つめ |
| <a id="ch02-00674"></a>[ch02-00674](../../../lab/content-phase5-3-a1/data/act6.js#L8) | しるべ | 地図の 羅針盤に『ヴェル』。 | y1.hints<br>三つめ |
| <a id="ch02-00675"></a>[ch02-00675](../../../lab/content-phase5-3-a1/data/act6.js#L7) | 道案内 | 町で、家族と 落ちあう | y1.go |
| <a id="ch02-00676"></a>[ch02-00676](../../../lab/content-phase5-3-a1/data/act6.js#L10) | グレタ / greta / worry | さあ 帰りましょ、と 言いたいけど……街道が、雪で うまっちゃって。 | y1.intro<br>はじめ |
| <a id="ch02-00677"></a>[ch02-00677](../../../lab/content-phase5-3-a1/data/act6.js#L11) | フィン / fin / think | 塔の窓から、西に 大きな 白い野原が 見えた。……でも、地図だと、ここは 羅針盤の絵だ。 | 同上 |
| <a id="ch02-00678"></a>[ch02-00678](../../../lab/content-phase5-3-a1/data/act6.js#L12) | 指示 | @map | 同上 |
| <a id="ch02-00679"></a>[ch02-00679](../../../lab/content-phase5-3-a1/data/act6.js#L14) | 惜しい時 | 絵のくせに、びくとも しない。じゃまなんだから、どかしちゃえば？ | y1.near<br>惜しい結果のあと |
| <a id="ch02-00680"></a>[ch02-00680](../../../lab/content-phase5-3-a1/data/puzzles.js#L30) | 成立条件 | 地図に 湖が 出た | y1.puzzle |
| <a id="ch02-00681"></a>[ch02-00681](../../../lab/content-phase5-3-a1/data/puzzles.js#L30) | 必須語の解 | 羅針盤を どかす | y1.ways |
| <a id="ch02-00682"></a>[ch02-00682](../../../lab/content-phase5-3-a1/data/puzzles.js#L30) | 必須語の解 | 羅針盤の下を あらわす | 同上 |
| <a id="ch02-00683"></a>[ch02-00683](../../../lab/content-phase5-3-a1/data/puzzles.js#L30) | 必須語の解 | 羅針盤を 浮かせる | 同上 |
| <a id="ch02-03110"></a>[ch02-03110](../../../lab/content-phase5-3-a1/data/puzzles.js#L30) | 別解 | 小さくする | 同上 |
| <a id="ch02-00685"></a>[ch02-00685](../../../lab/content-phase5-3-a1/data/act6.js#L16) | 指示 | @cue compass\_off | y1.outro<br>できたあと |
| <a id="ch02-00686"></a>[ch02-00686](../../../lab/content-phase5-3-a1/data/act6.js#L17) | 地の文 | 羅針盤は くるくる まわって、東のはしへ 引っこした。その下に、湖が あった。 | 同上 |
| <a id="ch02-00687"></a>[ch02-00687](../../../lab/content-phase5-3-a1/data/act6.js#L18) | グレタ / greta / normal | ああ、湖ね。凍ってるなら、わたれるわ。 | 同上 |
| <a id="ch02-00688"></a>[ch02-00688](../../../lab/content-phase5-3-a1/data/act6.js#L19) | ニルス / nils / worry | ……はじめから、知ってたみたいに 言ってる。 | 同上 |
| <a id="ch02-00689"></a>[ch02-00689](../../../lab/content-phase5-3-a1/data/act6.js#L20) | めあて | 荷車を、むこう岸へ すべらせる | y1b.goal |
| <a id="ch02-00690"></a>[ch02-00690](../../../lab/content-phase5-3-a1/data/act6.js#L20) | しるべ | 氷の上では、重いものも よく すべる。 | y1b.hints<br>一つめ |
| <a id="ch02-00691"></a>[ch02-00691](../../../lab/content-phase5-3-a1/data/act6.js#L20) | しるべ | 『ヴェル』で、行き先を さす。 | y1b.hints<br>二つめ |
| <a id="ch02-00692"></a>[ch02-00692](../../../lab/content-phase5-3-a1/data/act6.js#L20) | しるべ | 「どれを」港からの 荷車、「どうする」ヴェル、「どこへ」むこう岸。 | y1b.hints<br>三つめ |
| <a id="ch02-00693"></a>[ch02-00693](../../../lab/content-phase5-3-a1/data/act6.js#L20) | 道案内 | 湖へ 行く | y1b.go |
| <a id="ch02-00694"></a>[ch02-00694](../../../lab/content-phase5-3-a1/data/act6.js#L22) | 地の文 | 見わたすかぎりの 氷。馬も 荷車も、つるつる すべって 進めない。 | y1b.intro<br>はじめ |
| <a id="ch02-00695"></a>[ch02-00695](../../../lab/content-phase5-3-a1/data/puzzles.js#L31) | 成立条件 | 荷車が 岸を はなれた | y1b.puzzle |
| <a id="ch02-03111"></a>[ch02-03111](../../../lab/content-phase5-3-a1/data/puzzles.js#L31) | 必須語の解 | すべらせる | y1b.ways |
| <a id="ch02-00697"></a>[ch02-00697](../../../lab/content-phase5-3-a1/data/puzzles.js#L30) | 必須語の解 | 浮かせる | 同上 |
| <a id="ch02-00698"></a>[ch02-00698](../../../lab/content-phase5-3-a1/data/act6.js#L25) | 指示 | @cue slide | y1b.outro<br>できたあと |
| <a id="ch02-00699"></a>[ch02-00699](../../../lab/content-phase5-3-a1/data/act6.js#L26) | 地の文 | つーーーーーっ。みんな すべって、みんな ころんだ。……ロッタだけ、一度も ころばない。 | 同上 |
| <a id="ch02-00700"></a>[ch02-00700](../../../lab/content-phase5-3-a1/data/act6.js#L27) | ロッタ / lotta / laugh | あはは！ なんで みんな、ころぶの？ | 同上 |
| <a id="ch02-00701"></a>[ch02-00701](../../../lab/content-phase5-3-a1/data/act6.js#L28) | ニルス / nils / think | ……ねえ。この湖、なんて いう名前？ | 同上 |
| <a id="ch02-00702"></a>[ch02-00702](../../../lab/content-phase5-3-a1/data/act6.js#L29) | エイナル / einar / blank | ……湖は、湖だろう。 | 同上 |

<a id="y2"></a>

## y2　フィンの家　morrow / home

| ID・出典 | 区分／話者 | 原文・指示 | 呼出箇所・条件 |
|---|---|---|---|
| <a id="ch02-00703"></a>[ch02-00703](../../../lab/content-phase5-3-a1/data/act6.js#L32) | めあて | じいちゃんの「あれ」を さがす | y2.goal |
| <a id="ch02-00704"></a>[ch02-00704](../../../lab/content-phase5-3-a1/data/act6.js#L32) | しるべ | 札のついた ものを、しらべてみよう。 | y2.hints<br>一つめ |
| <a id="ch02-00705"></a>[ch02-00705](../../../lab/content-phase5-3-a1/data/act6.js#L32) | しるべ | 湯気の 出る、あれ。火の そばに ある。 | y2.hints<br>二つめ |
| <a id="ch02-00706"></a>[ch02-00706](../../../lab/content-phase5-3-a1/data/act6.js#L32) | 道案内 | 村へ、フィンの家へ | y2.go |
| <a id="ch02-00707"></a>[ch02-00707](../../../lab/content-phase5-3-a1/data/act6.js#L34) | 地の文 | 村に ついたのは、日の暮れるころ。戸口で、じいちゃんが 両手を ひろげた。 | y2.intro<br>はじめ |
| <a id="ch02-00708"></a>[ch02-00708](../../../lab/content-phase5-3-a1/data/act6.js#L35) | ヨルン / yorn / happy | ……お…… | 同上 |
| <a id="ch02-00709"></a>[ch02-00709](../../../lab/content-phase5-3-a1/data/act6.js#L36) | 指示 | @wait 700 | 同上 |
| <a id="ch02-00710"></a>[ch02-00710](../../../lab/content-phase5-3-a1/data/act6.js#L37) | ヨルン / yorn / blank | ……ほれ、はいれ。さむいじゃろ。 | 同上 |
| <a id="ch02-00711"></a>[ch02-00711](../../../lab/content-phase5-3-a1/data/act6.js#L38) | 地の文 | だれも、なにも 言わなかった。 | 同上 |
| <a id="ch02-00712"></a>[ch02-00712](../../../lab/content-phase5-3-a1/data/act6.js#L39) | ロッタ / lotta / happy | ……おじゃまします！ | 同上 |
| <a id="ch02-00713"></a>[ch02-00713](../../../lab/content-phase5-3-a1/data/act6.js#L40) | フィン / fin / think | （家じゅうに、札が はってある。「なべ」「まど」「とけい」。……ティルダの字だ） | 同上 |
| <a id="ch02-00714"></a>[ch02-00714](../../../lab/content-phase5-3-a1/data/act6.js#L41) | ヨルン / yorn / smile | フィン。ほれ、あれを 頼む。……湯気の 出る、あれじゃ。 | 同上 |
| <a id="ch02-00715"></a>[ch02-00715](../../../lab/content-phase5-3-a1/data/act6.js#L43) | 惜しい時 | ほっほ。それも ええが、ちがうのう。 | y2.near<br>惜しい結果のあと |
| <a id="ch02-00716"></a>[ch02-00716](../../../lab/content-phase5-3-a1/data/act6.js#L45) | ヨルン / yorn / happy | それじゃ、それじゃ。……つぎは、あれじゃ。ちっく、たっくの。 | y2.outro<br>できたあと |
| <a id="ch02-00717"></a>[ch02-00717](../../../lab/content-phase5-3-a1/data/act6.js#L46) | めあて | じいちゃんの つぎの「あれ」を さがす | y2b.goal |
| <a id="ch02-00718"></a>[ch02-00718](../../../lab/content-phase5-3-a1/data/act6.js#L46) | しるべ | ちっく、たっくと 鳴るもの。……いまは、止まっている。 | y2b.hints<br>一つめ |
| <a id="ch02-00719"></a>[ch02-00719](../../../lab/content-phase5-3-a1/data/act6.js#L46) | しるべ | 壁を 見あげてみよう。 | y2b.hints<br>二つめ |
| <a id="ch02-00720"></a>[ch02-00720](../../../lab/content-phase5-3-a1/data/act6.js#L48) | 惜しい時 | もっと こう、ちっく、たっくと。 | y2b.near<br>惜しい結果のあと |
| <a id="ch02-00721"></a>[ch02-00721](../../../lab/content-phase5-3-a1/data/act6.js#L50) | ヨルン / yorn / laugh | おお、おお。……あとは、あれじゃ。スープを すくう。……ばあさんの、花の。 | y2b.outro<br>できたあと |
| <a id="ch02-00722"></a>[ch02-00722](../../../lab/content-phase5-3-a1/data/act6.js#L51) | めあて | 家の どこにも ない「あれ」を、じいちゃんに 見せる | y2c.goal |
| <a id="ch02-00723"></a>[ch02-00723](../../../lab/content-phase5-3-a1/data/act6.js#L51) | しるべ | 家の中の スプーンは、どれも ちがう。 | y2c.hints<br>一つめ |
| <a id="ch02-00724"></a>[ch02-00724](../../../lab/content-phase5-3-a1/data/act6.js#L51) | しるべ | 花の……。どこかで、見なかっただろうか。 | y2c.hints<br>二つめ |
| <a id="ch02-00725"></a>[ch02-00725](../../../lab/content-phase5-3-a1/data/act6.js#L51) | しるべ | かごの中の「花のスプーン」を、じいちゃんに 見せる。 | y2c.hints<br>三つめ |
| <a id="ch02-00726"></a>[ch02-00726](../../../lab/content-phase5-3-a1/data/act6.js#L53) | ティルダ / tilda / sad | スプーンなら、もう ぜんぶ 見せたの。……どれも、ちがうって。 | y2c.intro<br>はじめ |
| <a id="ch02-00727"></a>[ch02-00727](../../../lab/content-phase5-3-a1/data/act6.js#L55) | 惜しい時 | ……いや。それでは ないのう。 | y2c.near<br>惜しい結果のあと |
| <a id="ch02-00728"></a>[ch02-00728](../../../lab/content-phase5-3-a1/data/act6.js#L57) | ヨルン / yorn / wow | ……これじゃ。 | y2c.outro<br>できたあと |
| <a id="ch02-00729"></a>[ch02-00729](../../../lab/content-phase5-3-a1/data/act6.js#L58) | ヨルン / yorn / calm | ばあさんの……。この花の、名は……。 | 同上 |
| <a id="ch02-00730"></a>[ch02-00730](../../../lab/content-phase5-3-a1/data/act6.js#L59) | 指示 | @wait 700 | 同上 |
| <a id="ch02-00731"></a>[ch02-00731](../../../lab/content-phase5-3-a1/data/act6.js#L60) | 地の文 | じいちゃんは 長いこと、スプーンを 見ていた。それから、フィンの手に にぎらせた。 | 同上 |
| <a id="ch02-00732"></a>[ch02-00732](../../../lab/content-phase5-3-a1/data/act6.js#L61) | ヨルン / yorn / smile | あずかっといてくれ。名前を、思い出してから もらう。 | 同上 |
| <a id="ch02-00733"></a>[ch02-00733](../../../lab/content-phase5-3-a1/data/act6.js#L62) | 指示 | @set spoon\_kept | 同上 |
| <a id="ch02-00734"></a>[ch02-00734](../../../lab/content-phase5-3-a1/data/act6.js#L63) | 指示 | @cue home\_night | 同上 |
| <a id="ch02-00735"></a>[ch02-00735](../../../lab/content-phase5-3-a1/data/act6.js#L64) | ティルダ / tilda / angry | ……おにいちゃんが いないとき、わたしが ぜんぶ おぼえてるんだよ。なべも、まども、じいちゃんの 薬の時間も。ぜんぶ！ | 同上 |
| <a id="ch02-00736"></a>[ch02-00736](../../../lab/content-phase5-3-a1/data/act6.js#L65) | 地の文 | それから、ティルダは 泣いた。 | 同上 |
| <a id="ch02-00737"></a>[ch02-00737](../../../lab/content-phase5-3-a1/data/act6.js#L66) | フィン / fin / calm | ……名札帳、いっしょに 書こう。きみの ページに。ものの名前、ぜんぶ。 | 同上 |
| <a id="ch02-00738"></a>[ch02-00738](../../../lab/content-phase5-3-a1/data/act6.js#L67) | 地の文 | その夜、ティルダの ページは、うらも おもても 字で いっぱいに なった。 | 同上 |
| <a id="ch02-00739"></a>[ch02-00739](../../../lab/content-phase5-3-a1/data/act6.js#L68) | めあて | 父さんと 母さんを、見おくる | y2d.goal |
| <a id="ch02-00740"></a>[ch02-00740](../../../lab/content-phase5-3-a1/data/act6.js#L68) | しるべ | 父さんか 母さんに、話しかける。 | y2d.hints<br>一つめ |
| <a id="ch02-00741"></a>[ch02-00741](../../../lab/content-phase5-3-a1/data/act6.js#L70) | 指示 | @time day | y2d.intro<br>はじめ |
| <a id="ch02-00742"></a>[ch02-00742](../../../lab/content-phase5-3-a1/data/act6.js#L71) | 地の文 | 朝。港へ もどる荷車が、雪の上で 待っている。 | 同上 |
| <a id="ch02-00743"></a>[ch02-00743](../../../lab/content-phase5-3-a1/data/act6.js#L74) | エイナル / einar / shy | ……これを。字は、へただが。 | y2d.outro<br>できたあと |
| <a id="ch02-00744"></a>[ch02-00744](../../../lab/content-phase5-3-a1/data/act6.js#L75) | 指示 | @tag einar | 同上 |
| <a id="ch02-00745"></a>[ch02-00745](../../../lab/content-phase5-3-a1/data/act6.js#L76) | グレタ / greta / cry | わたしのも！ ……あはは、にじんじゃった。 | 同上 |
| <a id="ch02-00746"></a>[ch02-00746](../../../lab/content-phase5-3-a1/data/act6.js#L77) | 指示 | @tag greta | 同上 |
| <a id="ch02-00747"></a>[ch02-00747](../../../lab/content-phase5-3-a1/data/act6.js#L79) | エイナル / einar / calm | ……フィン。うちには、渡してやれる 言葉が なくてな。 | y2d.outro<br>できたあと　もし v\_sea |
| <a id="ch02-00748"></a>[ch02-00748](../../../lab/content-phase5-3-a1/data/act6.js#L80) | フィン / fin / smile | ……ううん。聞いたよ。小びんの、なかで。 | 同上 |
| <a id="ch02-00749"></a>[ch02-00749](../../../lab/content-phase5-3-a1/data/act6.js#L82) | フィン / fin / happy | いってらっしゃい！ | y2d.outro<br>できたあと |
| <a id="ch02-00750"></a>[ch02-00750](../../../lab/content-phase5-3-a1/data/act6.js#L83) | 地の文 | いつも 言われる ほうだった。言うほうに なったのは、はじめてだった。 | 同上 |

<a id="x1"></a>

## x1　春休みの前の日　thaw / class

| ID・出典 | 区分／話者 | 原文・指示 | 呼出箇所・条件 |
|---|---|---|---|
| <a id="ch02-00751"></a>[ch02-00751](../../../lab/content-phase5-3-a1/data/act7.js#L7) | めあて | したいことを して、談話室の 毛布で 眠る | x1.goal |
| <a id="ch02-00752"></a>[ch02-00752](../../../lab/content-phase5-3-a1/data/act7.js#L7) | しるべ | 談話室に、自分の 毛布が ある。 | x1.hints<br>一つめ |
| <a id="ch02-00753"></a>[ch02-00753](../../../lab/content-phase5-3-a1/data/act7.js#L7) | しるべ | 眠ると、学年の さいごの朝に なる。のこした 寄り道は、そのあとも 遊べる。 | x1.hints<br>二つめ |
| <a id="ch02-00754"></a>[ch02-00754](../../../lab/content-phase5-3-a1/data/act7.js#L7) | 道案内 | 地図から「ウル語教室」へ 行く | x1.go |
| <a id="ch02-00755"></a>[ch02-00755](../../../lab/content-phase5-3-a1/data/act7.js#L9) | 地の文 | 雪が、ゆるみはじめた。あしたは、学年の さいごの日。 | x1.intro<br>はじめ |
| <a id="ch02-00756"></a>[ch02-00756](../../../lab/content-phase5-3-a1/data/act7.js#L10) | モルテン / morten / normal | ニルス君。 | 同上 |
| <a id="ch02-00757"></a>[ch02-00757](../../../lab/content-phase5-3-a1/data/act7.js#L11) | ニルス / nils / smile | はい。 | 同上 |
| <a id="ch02-00758"></a>[ch02-00758](../../../lab/content-phase5-3-a1/data/act7.js#L12) | 地の文 | その声は、いちばん うしろの席まで とどいた。 | 同上 |
| <a id="ch02-00759"></a>[ch02-00759](../../../lab/content-phase5-3-a1/data/act7.js#L13) | オーケ / pupilB / sleepy | フィン。うでの字、書いてくれよ。おまえの字の ほうが、消えなそうだから。 | 同上 |
| <a id="ch02-00760"></a>[ch02-00760](../../../lab/content-phase5-3-a1/data/act7.js#L14) | 地の文 | フィンは、大きく 書いた。「オーケ」。 | 同上 |
| <a id="ch02-00761"></a>[ch02-00761](../../../lab/content-phase5-3-a1/data/act7.js#L15) | 地の文 | ろうかを 行く ロッタの鼻歌に、ブリュン先生の 足が 止まった。 | 同上 |
| <a id="ch02-00762"></a>[ch02-00762](../../../lab/content-phase5-3-a1/data/act7.js#L16) | ブリュン / brun / think | ……その歌、どこで 覚えた。 | 同上 |
| <a id="ch02-00763"></a>[ch02-00763](../../../lab/content-phase5-3-a1/data/act7.js#L17) | 地の文 | 答えを 待たずに、先生は 行ってしまった。 | 同上 |

<a id="x2"></a>

## x2　返事　spring / class

| ID・出典 | 区分／話者 | 原文・指示 | 呼出箇所・条件 |
|---|---|---|---|
| <a id="ch02-00764"></a>[ch02-00764](../../../lab/content-phase5-3-a1/data/act7.js#L21) | めあて | オーケを、呼ぶ | x2.goal |
| <a id="ch02-00765"></a>[ch02-00765](../../../lab/content-phase5-3-a1/data/act7.js#L21) | しるべ | 名札帳の、一枚目。 | x2.hints<br>一つめ |
| <a id="ch02-00766"></a>[ch02-00766](../../../lab/content-phase5-3-a1/data/act7.js#L21) | しるべ | 「どれを」に オーケの名札。言葉は、なんでも いい。 | x2.hints<br>二つめ |
| <a id="ch02-00767"></a>[ch02-00767](../../../lab/content-phase5-3-a1/data/act7.js#L23) | 地の文 | 学年の、さいごの朝。窓の霜が とけて、すじに なっている。 | x2.intro<br>はじめ |
| <a id="ch02-00768"></a>[ch02-00768](../../../lab/content-phase5-3-a1/data/act7.js#L24) | モルテン / morten / happy | では、さいごの 点呼だ。……オーケ君。 | 同上 |
| <a id="ch02-00769"></a>[ch02-00769](../../../lab/content-phase5-3-a1/data/act7.js#L25) | 地の文 | 返事が ない。 | 同上 |
| <a id="ch02-00770"></a>[ch02-00770](../../../lab/content-phase5-3-a1/data/act7.js#L26) | リヴ / pupilA / laugh | もう、また 寝てる！ オーケ、ほら！ | 同上 |
| <a id="ch02-00771"></a>[ch02-00771](../../../lab/content-phase5-3-a1/data/act7.js#L27) | 地の文 | リヴが 肩を ゆすった。……オーケは、起きていた。 | 同上 |
| <a id="ch02-00772"></a>[ch02-00772](../../../lab/content-phase5-3-a1/data/act7.js#L28) | オーケ / pupilB / blank | ……おれ、だれだっけ。 | 同上 |
| <a id="ch02-00773"></a>[ch02-00773](../../../lab/content-phase5-3-a1/data/act7.js#L29) | 地の文 | きのう フィンが 書いた、うでの字が、消えていた。 | 同上 |
| <a id="ch02-00774"></a>[ch02-00774](../../../lab/content-phase5-3-a1/data/act7.js#L31) | ニルス / nils / worry | （だまって、名札帳の 一枚目を ひらいてくれた） | x2.intro<br>はじめ　もし !openedbook |
| <a id="ch02-00775"></a>[ch02-00775](../../../lab/content-phase5-3-a1/data/act7.js#L33) | 指示 | @open tagbook | x2.intro<br>はじめ |
| <a id="ch02-00776"></a>[ch02-00776](../../../lab/content-phase5-3-a1/data/act7.js#L34) | 地の文 | ……返事が、ない。 | x2.calls<br>呼んだ時 1 |
| <a id="ch02-00777"></a>[ch02-00777](../../../lab/content-phase5-3-a1/data/act7.js#L34) | 地の文 | もう一度、呼んだ。……返事が、ない。 | x2.calls<br>呼んだ時 2 |
| <a id="ch02-00778"></a>[ch02-00778](../../../lab/content-phase5-3-a1/data/act7.js#L37) | 指示 | @cue tag\_white | x2.outro<br>できたあと |
| <a id="ch02-00779"></a>[ch02-00779](../../../lab/content-phase5-3-a1/data/act7.js#L38) | 地の文 | 名札の字が、フィンの手の中で うすくなって……白く なった。 | 同上 |
| <a id="ch02-00780"></a>[ch02-00780](../../../lab/content-phase5-3-a1/data/act7.js#L39) | 指示 | @set white\_pupilB | 同上 |
| <a id="ch02-00781"></a>[ch02-00781](../../../lab/content-phase5-3-a1/data/act7.js#L40) | 指示 | @bookmark -pupilB | 同上 |
| <a id="ch02-00782"></a>[ch02-00782](../../../lab/content-phase5-3-a1/data/act7.js#L41) | オーケ / pupilB / sleepy | ……ねむいな。 | 同上 |
| <a id="ch02-00783"></a>[ch02-00783](../../../lab/content-phase5-3-a1/data/act7.js#L42) | 地の文 | オーケは、いつものように 眠ってしまった。 | 同上 |
| <a id="ch02-00784"></a>[ch02-00784](../../../lab/content-phase5-3-a1/data/act7.js#L43) | 地の文 | 戸口に、校長先生が 立っていた。なにも、言わなかった。 | 同上 |
| <a id="ch02-00785"></a>[ch02-00785](../../../lab/content-phase5-3-a1/data/act7.js#L44) | 地の文 | モルテン先生は、そっと 出席簿を 閉じた。 | 同上 |
| <a id="ch02-00786"></a>[ch02-00786](../../../lab/content-phase5-3-a1/data/act7.js#L45) | 指示 | @cue curtain | 同上 |

<a id="xx"></a>

## xx　おなじ日の午後　after / lounge

| ID・出典 | 区分／話者 | 原文・指示 | 呼出箇所・条件 |
|---|---|---|---|
| <a id="ch02-00787"></a>[ch02-00787](../../../lab/content-phase5-3-a1/data/act7.js#L48) | めあて | もう少し、学院に いる | xx.goal |
| <a id="ch02-00788"></a>[ch02-00788](../../../lab/content-phase5-3-a1/data/act7.js#L50) | しるべ | のこした 寄り道は、いつでも 遊べる。 | xx.hints<br>一つめ |
| <a id="ch02-00789"></a>[ch02-00789](../../../lab/content-phase5-3-a1/data/act7.js#L50) | しるべ | 第三章へは、しるべから いつでも 進める。 | xx.hints<br>二つめ |
| <a id="ch02-00790"></a>[ch02-00790](../../../lab/content-phase5-3-a1/data/act7.js#L51) | 指示 | @ask next | xx.intro<br>はじめ |

<!-- story:auto:end -->
