# 第二章　台本原文

[章の索引](README.md) ・ [場面の設計](SCENES.md) ・ [任意会話](OPTIONAL.md) ・ [反応](REACTIONS.md)

各行の ID は出典へのリンク。引用には `SCRIPT.md#ch02-番号` を使う。話者は表示名・内部 ID・表情。右端は、台本のどこで流れるかと条件。「もし」は `@if`、条件の書き方は [データの書式](../../../lab/content-phase5-3-a1/docs/FORMAT.md) を参照。

原文は本編が直接参照する制作室の定義（`lab/content-phase5-3-a1/data/`）。修正はそちらへ行い、`node lab/content-phase5-3-a1/tools/story.cjs --write` で作り直す。

以下は自動生成。

<!-- story:auto:start -->

[w1　雪だ！](#w1) ・ [w2　魔法使いの雪合戦](#w2) ・ [w3　名前を使う魔法](#w3) ・ [w4　一枚目の名札](#w4) ・ [w5　ここにいるよ](#w5) ・ [o1　名前を聞く扉](#o1) ・ [o2　なくしたもの](#o2) ・ [o3　二十六本のありがとう](#o3) ・ [o4　スープを三回あたためた](#o4) ・ [m1　火を使わずに、星を光らせる](#m1) ・ [q1　歌われなくなった歌](#q1) ・ [q2　灯りのない村](#q2) ・ [q3　光を集めるカラス](#q3) ・ [e1　市のしたく](#e1) ・ [j1　忘れられた約束](#j1) ・ [j2　灯りが、道になる夜](#j2) ・ [j3　父さんと母さんに見せたい魔法](#j3) ・ [j4　名札帳の空欄](#j4) ・ [j5　だれも来ない部屋](#j5) ・ [j6　大鏡](#j6) ・ [j7　影の人の、最初の冬](#j7) ・ [y1　ミルデ村から、雪どけまで](#y1) ・ [x2　点呼](#x2)

<a id="w1"></a>

## w1　雪だ！　snow / lounge

| ID・出典 | 区分／話者 | 原文・指示 | 呼出箇所・条件 |
|---|---|---|---|
| <a id="ch02-00001"></a>[ch02-00001](../../../lab/content-phase5-3-a1/data/act1.js#L20) | めあて | 窓の霜を とかして、外を見よう | w1.goal |
| <a id="ch02-00002"></a>[ch02-00002](../../../lab/content-phase5-3-a1/data/act1.js#L21) | しるべ | 左の窓を さわってみよう。 | w1.hints<br>一つめ |
| <a id="ch02-00003"></a>[ch02-00003](../../../lab/content-phase5-3-a1/data/act1.js#L21) | しるべ | 霜は、うすい氷。とかす？　水ごと なくす？ | w1.hints<br>二つめ |
| <a id="ch02-00004"></a>[ch02-00004](../../../lab/content-phase5-3-a1/data/act1.js#L21) | しるべ | 「どれを」に 霜の窓。イグか、ノン・アク。 | w1.hints<br>三つめ |
| <a id="ch02-00005"></a>[ch02-00005](../../../lab/content-phase5-3-a1/data/act1.js#L23) | 指示 | @cue white | w1.intro<br>はじめ |
| <a id="ch02-00007"></a>[ch02-00007](../../../lab/content-phase5-3-a1/data/act1.js#L24) | 指示 | @cue winterdorm | 同上 |
| <a id="ch02-00006"></a>[ch02-00006](../../../lab/content-phase5-3-a1/data/act1.js#L25) | ロッタ / lotta / laugh | ニルーーーーース！！ | 同上 |
| <a id="ch02-03135"></a>[ch02-03135](../../../lab/content-phase5-3-a1/data/act1.js#L26) | ニルス / nils / sleepy | ……はい。 | 同上 |
| <a id="ch02-00010"></a>[ch02-00010](../../../lab/content-phase5-3-a1/data/act1.js#L27) | ロッタ / lotta / happy | ゆきーーーーーー！！ | 同上 |
| <a id="ch02-03136"></a>[ch02-03136](../../../lab/content-phase5-3-a1/data/act1.js#L28) | ニルス / nils / sleepy | ……それは、ぼくの名前じゃないよ。 | 同上 |
| <a id="ch02-03890"></a>[ch02-03890](../../../lab/content-phase5-3-a1/data/act1.js#L29) | ロッタ / lotta / happy | 初雪だよ！　わたしの部屋から 見えたの！ | 同上 |
| <a id="ch02-03891"></a>[ch02-03891](../../../lab/content-phase5-3-a1/data/act1.js#L30) | フィン / fin / wow | ほんと！？　どこ、どこ？ | 同上 |
| <a id="ch02-03139"></a>[ch02-03139](../../../lab/content-phase5-3-a1/data/act1.js#L31) | フィン / fin / think | ……だめだ。霜で まっしろ。なんにも 見えない。 | 同上 |
| <a id="ch02-00009"></a>[ch02-00009](../../../lab/content-phase5-3-a1/data/act1.js#L32) | 地の文 | 袖をまくると、ティルダが 三人にくれた 色ちがいのひもが のぞいた。 | 同上 |
| <a id="ch02-03892"></a>[ch02-03892](../../../lab/content-phase5-3-a1/data/act1.js#L36) | 惜しい時 | わっ、もっと ぶあつくなった！ | w1.near<br>惜しい結果のあと |
| <a id="ch02-03893"></a>[ch02-03893](../../../lab/content-phase5-3-a1/data/act1.js#L36) | 惜しい時 | うーん、まだ まっしろ。……外、見たい！ | 同上 |
| <a id="ch02-00029"></a>[ch02-00029](../../../lab/content-phase5-3-a1/data/act1.js#L38) | 指示 | @set snowout | w1.outro<br>できたあと |
| <a id="ch02-03894"></a>[ch02-03894](../../../lab/content-phase5-3-a1/data/act1.js#L39) | 指示 | @cue frost | 同上 |
| <a id="ch02-03895"></a>[ch02-03895](../../../lab/content-phase5-3-a1/data/act1.js#L40) | フィン / fin / wow | うわあ……。塔も 屋根も、まっしろだ！ | 同上 |
| <a id="ch02-03896"></a>[ch02-03896](../../../lab/content-phase5-3-a1/data/act1.js#L41) | ニルス / nils / smile | ……ほんとだ。雪のほうを 呼んでたんだね。 | 同上 |
| <a id="ch02-03897"></a>[ch02-03897](../../../lab/content-phase5-3-a1/data/act1.js#L42) | 指示 | @cue frostLetter | 同上 |
| <a id="ch02-00027"></a>[ch02-00027](../../../lab/content-phase5-3-a1/data/act1.js#L43) | 指示 | @set seen\_frost | 同上 |
| <a id="ch02-00025"></a>[ch02-00025](../../../lab/content-phase5-3-a1/data/act1.js#L44) | フィン / fin / think | あれ。ここだけ 消えない。……見たことのない字だ。うつしておこう。 | 同上 |
| <a id="ch02-03143"></a>[ch02-03143](../../../lab/content-phase5-3-a1/data/act1.js#L45) | 指示 | @set read\_tildaletter | 同上 |
| <a id="ch02-03898"></a>[ch02-03898](../../../lab/content-phase5-3-a1/data/act1.js#L46) | 地の文 | うつした帳面には、けさ届いた手紙が はさんである。 | 同上 |
| <a id="ch02-00023"></a>[ch02-00023](../../../lab/content-phase5-3-a1/data/act1.js#L47) | 地の文 | おとうさんと おかあさん、ことしも とうじに かえってくるって！　にいちゃんの まほう、たのしみだって！ | 同上 |
| <a id="ch02-00028"></a>[ch02-00028](../../../lab/content-phase5-3-a1/data/act1.js#L48) | フィン / fin / happy | あと 二週間。……どの魔法を 見せようかな。 | 同上 |
| <a id="ch02-03899"></a>[ch02-03899](../../../lab/content-phase5-3-a1/data/act1.js#L49) | ロッタ / lotta / laugh | あっ、もう だれか 雪玉 作ってる！　行こう、行こう！ | 同上 |

<a id="w2"></a>

## w2　魔法使いの雪合戦　snow / court

| ID・出典 | 区分／話者 | 原文・指示 | 呼出箇所・条件 |
|---|---|---|---|
| <a id="ch02-00030"></a>[ch02-00030](../../../lab/content-phase5-3-a1/data/act1.js#L52) | めあて | 飛んでくる 雪玉を なんとかしよう | w2.goal |
| <a id="ch02-03144"></a>[ch02-03144](../../../lab/content-phase5-3-a1/data/act1.js#L52) | 道案内 | 中庭へ！　初雪を つかまえに | w2.go |
| <a id="ch02-00037"></a>[ch02-00037](../../../lab/content-phase5-3-a1/data/act1.js#L54) | 指示 | @cue snowthrow | w2.intro<br>はじめ |
| <a id="ch02-03900"></a>[ch02-03900](../../../lab/content-phase5-3-a1/data/act1.js#L55) | フィン / fin / wow | つめたっ！ | 同上 |
| <a id="ch02-03145"></a>[ch02-03145](../../../lab/content-phase5-3-a1/data/act1.js#L56) | アクセル / axel / smug | 平民。冬の魔法には、まだ 慣れていないようだな。 | 同上 |
| <a id="ch02-03146"></a>[ch02-03146](../../../lab/content-phase5-3-a1/data/act1.js#L57) | ロッタ / lotta / wow | 今の、手で 投げたよね！？ | 同上 |
| <a id="ch02-03901"></a>[ch02-03901](../../../lab/content-phase5-3-a1/data/act1.js#L61) | 指示 | @cue mortenIn | w2.outro<br>できたあと |
| <a id="ch02-00050"></a>[ch02-00050](../../../lab/content-phase5-3-a1/data/act1.js#L62) | 指示 | @set seen\_ice | 同上 |
| <a id="ch02-00048"></a>[ch02-00048](../../../lab/content-phase5-3-a1/data/act1.js#L63) | フィン / fin / think | 噴水の氷にも、朝の霜と 同じ字だ。 | 同上 |
| <a id="ch02-03147"></a>[ch02-03147](../../../lab/content-phase5-3-a1/data/act1.js#L64) | リヴ / pupilA / wow | わたしの手袋、どれ！？ | 同上 |
| <a id="ch02-03148"></a>[ch02-03148](../../../lab/content-phase5-3-a1/data/act1.js#L65) | アクセル / axel / smug | ぼくのは ひと目で分かる。……これだ。……いや、こっちか？ | 同上 |
| <a id="ch02-03902"></a>[ch02-03902](../../../lab/content-phase5-3-a1/data/act1.js#L66) | モルテン / morten / think | おやおや。手袋も 帽子も、ぜんぶ 同じ色だ。 | 同上 |
| <a id="ch02-00054"></a>[ch02-00054](../../../lab/content-phase5-3-a1/data/act1.js#L67) | モルテン / morten / happy | ちょうどいい。きょうの授業は、これにしよう。その山を、教室へ 持っておいで。 | 同上 |

<a id="w3"></a>

## w3　名前を使う魔法　snow / class

| ID・出典 | 区分／話者 | 原文・指示 | 呼出箇所・条件 |
|---|---|---|---|
| <a id="ch02-00055"></a>[ch02-00055](../../../lab/content-phase5-3-a1/data/act1.js#L70) | めあて | リヴが 書いた札で、リヴを 浮かせよう | w3.goal |
| <a id="ch02-00056"></a>[ch02-00056](../../../lab/content-phase5-3-a1/data/act1.js#L71) | しるべ | 同じ形のものが 混ざったら、名前で えらべる。 | w3.hints<br>一つめ |
| <a id="ch02-00057"></a>[ch02-00057](../../../lab/content-phase5-3-a1/data/act1.js#L71) | しるべ | 「どれを」の「授業の札」を 開こう。 | w3.hints<br>二つめ |
| <a id="ch02-00058"></a>[ch02-00058](../../../lab/content-phase5-3-a1/data/act1.js#L71) | しるべ | リヴの「本人」を選んで ルフ。 | w3.hints<br>三つめ |
| <a id="ch02-00060"></a>[ch02-00060](../../../lab/content-phase5-3-a1/data/act1.js#L73) | モルテン / morten / happy | 同じ色、同じ大きさ。ひとりずつ、縫い取りに 持ち主の印を つけようね。 | w3.intro<br>はじめ |
| <a id="ch02-00062"></a>[ch02-00062](../../../lab/content-phase5-3-a1/data/act1.js#L74) | リヴ / pupilA / happy | これ、わたしの字です。……先生、なにに 使うの？ | 同上 |
| <a id="ch02-00063"></a>[ch02-00063](../../../lab/content-phase5-3-a1/data/act1.js#L75) | モルテン / morten / normal | その子が 自分で書いた名前は、魔法の「どれを」に 置けるんだ。フィン君。リヴ君の札で、浮かせてみて。 | 同上 |
| <a id="ch02-03149"></a>[ch02-03149](../../../lab/content-phase5-3-a1/data/act1.js#L77) | 惜しい時 | 指で えらぶことも できたね。今度は 札の本人を 呼んでごらん。 | w3.near<br>惜しい結果のあと |
| <a id="ch02-03150"></a>[ch02-03150](../../../lab/content-phase5-3-a1/data/act1.js#L77) | 惜しい時 | リヴ君の 両足が ちょっと 浮くくらいにね。 | 同上 |
| <a id="ch02-03151"></a>[ch02-03151](../../../lab/content-phase5-3-a1/data/act1.js#L78) | リヴ / pupilA / wow | 先生！　浮かせてほしいの、わたしの手袋です！ | w3.outro<br>できたあと |
| <a id="ch02-03152"></a>[ch02-03152](../../../lab/content-phase5-3-a1/data/act1.js#L79) | 指示 | @st pupilA up 0 | 同上 |
| <a id="ch02-03153"></a>[ch02-03153](../../../lab/content-phase5-3-a1/data/act1.js#L80) | モルテン / morten / happy | おっと。同じ札でもう一度。今度は「持ち物」で。 | 同上 |
| <a id="ch02-00073"></a>[ch02-00073](../../../lab/content-phase5-3-a1/data/act1.js#L82) | めあて | リヴの札で 持ち物三つを 一度に浮かせよう | w3b.goal |
| <a id="ch02-00074"></a>[ch02-00074](../../../lab/content-phase5-3-a1/data/act1.js#L83) | しるべ | 縫い取りに 印をつけた品なら、札で まとめて選べる。 | w3b.hints<br>一つめ |
| <a id="ch02-00075"></a>[ch02-00075](../../../lab/content-phase5-3-a1/data/act1.js#L83) | しるべ | 「授業の札」の リヴの横。本人と 持ち物を 切り替えて、光る枠を 見てみよう。 | w3b.hints<br>二つめ |
| <a id="ch02-00076"></a>[ch02-00076](../../../lab/content-phase5-3-a1/data/act1.js#L83) | しるべ | リヴの「持ち物 3つ」に ルフ。 | w3b.hints<br>三つめ |
| <a id="ch02-03750"></a>[ch02-03750](../../../lab/content-phase5-3-a1/data/act1.js#L87) | 惜しい時 | また わたし！？　札のとなりの「持ち物」だよ！ | w3b.near<br>惜しい結果のあと |
| <a id="ch02-03751"></a>[ch02-03751](../../../lab/content-phase5-3-a1/data/act1.js#L87) | 惜しい時 | 本人は こっち！　持ち物は、札の となりだよ。 | 同上 |
| <a id="ch02-03752"></a>[ch02-03752](../../../lab/content-phase5-3-a1/data/act1.js#L89) | 惜しい時 | 三つとも 浮いた！　このまま わたしの札で「持ち物」を選んで、一度に もう一回！ | 同上 |
| <a id="ch02-03753"></a>[ch02-03753](../../../lab/content-phase5-3-a1/data/act1.js#L90) | 惜しい時 | 手袋と帽子、まとめて 呼んでみて！ | 同上 |
| <a id="ch02-03754"></a>[ch02-03754](../../../lab/content-phase5-3-a1/data/act1.js#L90) | 惜しい時 | 一つ 浮いたね！　札なら 三つまとめて 呼べるよ。 | 同上 |
| <a id="ch02-03755"></a>[ch02-03755](../../../lab/content-phase5-3-a1/data/act1.js#L90) | 惜しい時 | 二つ 浮いた！　わたしの札の「持ち物」なら、三つ いっぺんだよ。 | 同上 |
| <a id="ch02-03156"></a>[ch02-03156](../../../lab/content-phase5-3-a1/data/act1.js#L92) | リヴ / pupilA / happy | 両手と 帽子！　あっ、三つとも 同じ縫い取りだ！ | w3b.outro<br>できたあと |
| <a id="ch02-03157"></a>[ch02-03157](../../../lab/content-phase5-3-a1/data/act1.js#L94) | めあて | 授業を 終えるなら モルテン先生と 話そう | w3c.goal<br>（進みぐあいで かわる） |
| <a id="ch02-03158"></a>[ch02-03158](../../../lab/content-phase5-3-a1/data/act1.js#L94) | めあて | 別のひとりの分を、選り分けよう | 同上 |
| <a id="ch02-03159"></a>[ch02-03159](../../../lab/content-phase5-3-a1/data/act1.js#L97) | しるべ | ほかの子の三つを 一緒に浮かせるか、本人に 返してみよう。 | w3c.hints<br>一つめ |
| <a id="ch02-03160"></a>[ch02-03160](../../../lab/content-phase5-3-a1/data/act1.js#L97) | しるべ | ぬれたものを 選んで 乾かすのは 自由。送り先は「どこへ」だよ。 | w3c.hints<br>二つめ |
| <a id="ch02-03161"></a>[ch02-03161](../../../lab/content-phase5-3-a1/data/act1.js#L97) | しるべ | アクセルの持ち物に ルフ。または 一つずつでも ヴェルで アクセルへ。 | w3c.hints<br>三つめ |
| <a id="ch02-03853"></a>[ch02-03853](../../../lab/content-phase5-3-a1/data/act1.js#L96) | しるべ | もう 一人ぶん、選り分けられたね。 | w3c.hints<br>一つめ |
| <a id="ch02-03854"></a>[ch02-03854](../../../lab/content-phase5-3-a1/data/act1.js#L96) | しるべ | もっと 試したいなら、ほかの子にも 持ち物を 返してみよう。 | w3c.hints<br>二つめ |
| <a id="ch02-03855"></a>[ch02-03855](../../../lab/content-phase5-3-a1/data/act1.js#L96) | しるべ | 「！」の モルテン先生に 話しかけて「授業を終える」を えらぼう。 | w3c.hints<br>三つめ |
| <a id="ch02-03162"></a>[ch02-03162](../../../lab/content-phase5-3-a1/data/act1.js#L98) | モルテン / morten / normal | では、ほかの子の分を お願いしよう。乾かしたり、本人のところへ 飛ばしたりしてもいいよ。 | w3c.intro<br>はじめ |
| <a id="ch02-03856"></a>[ch02-03856](../../../lab/content-phase5-3-a1/data/act7.js#L8) | モルテン / morten / happy | 同じ印の 三つが そろったね。もう少し、配ってみるかい？ | w3c.decision<br>morten |
| <a id="ch02-03857"></a>[ch02-03857](../../../lab/content-phase5-3-a1/data/act7.js#L9) | 選択肢 | もう少し試す | 同上 |
| <a id="ch02-03858"></a>[ch02-03858](../../../lab/content-phase5-3-a1/data/act7.js#L9) | 選択肢 | 授業を終える | 同上 |
| <a id="ch02-03163"></a>[ch02-03163](../../../lab/content-phase5-3-a1/data/act1.js#L101) | 地の文 | 借りた札を 先生に返すと、白いページが いっぱいの帳面を くれた。 | w3c.outro<br>できたあと |
| <a id="ch02-00096"></a>[ch02-00096](../../../lab/content-phase5-3-a1/data/act1.js#L102) | 指示 | @set tagbook | 同上 |
| <a id="ch02-03164"></a>[ch02-03164](../../../lab/content-phase5-3-a1/data/act1.js#L103) | モルテン / morten / happy | きみの 名札帳だ。だれに 最初の一枚を 書いてもらう？ | 同上 |

<a id="w4"></a>

## w4　一枚目の名札　snow / lounge

| ID・出典 | 区分／話者 | 原文・指示 | 呼出箇所・条件 |
|---|---|---|---|
| <a id="ch02-00097"></a>[ch02-00097](../../../lab/content-phase5-3-a1/data/act1.js#L107) | めあて | 名札帳の 一枚目で オーケを 呼んでみよう | w4.goal<br>（進みぐあいで かわる） |
| <a id="ch02-03903"></a>[ch02-03903](../../../lab/content-phase5-3-a1/data/act1.js#L108) | めあて | ニルスにも 名札を たのもう | 同上 |
| <a id="ch02-03904"></a>[ch02-03904](../../../lab/content-phase5-3-a1/data/act1.js#L109) | めあて | ロッタに 名札を たのもう | 同上 |
| <a id="ch02-03905"></a>[ch02-03905](../../../lab/content-phase5-3-a1/data/act1.js#L110) | めあて | フィンの 名札を 書こう | 同上 |
| <a id="ch02-03906"></a>[ch02-03906](../../../lab/content-phase5-3-a1/data/act1.js#L110) | めあて | フィンと ロッタの 名札も 作ろう | 同上 |
| <a id="ch02-00098"></a>[ch02-00098](../../../lab/content-phase5-3-a1/data/act1.js#L112) | しるべ | 当番は四人。ここにいるのは 三人……かな？ | w4.hints<br>一つめ |
| <a id="ch02-00099"></a>[ch02-00099](../../../lab/content-phase5-3-a1/data/act1.js#L112) | しるべ | 同じ部屋の中なら、見えなくても 本人に届く。 | w4.hints<br>二つめ |
| <a id="ch02-00100"></a>[ch02-00100](../../../lab/content-phase5-3-a1/data/act1.js#L112) | しるべ | 「どれを」から 名札帳 → オーケ。ルフで 浮かせてみよう。 | w4.hints<br>三つめ |
| <a id="ch02-03908"></a>[ch02-03908](../../../lab/content-phase5-3-a1/data/act1.js#L114) | しるべ | 「！」の ついた人に さわってみよう。 | w4.hints<br>一つめ |
| <a id="ch02-03910"></a>[ch02-03910](../../../lab/content-phase5-3-a1/data/act1.js#L115) | しるべ | フィンは 自分で書く。ロッタには たのむ。どちらが 先でも いい。 | w4.hints<br>二つめ |
| <a id="ch02-03912"></a>[ch02-03912](../../../lab/content-phase5-3-a1/data/act1.js#L116) | しるべ | フィンは「名前を 書く」、ロッタは「名札を たのむ」。 | w4.hints<br>三つめ |
| <a id="ch02-03907"></a>[ch02-03907](../../../lab/content-phase5-3-a1/data/act1.js#L114) | しるべ | 姿が 見えないときは、影に ノン・ニルを かけて もどそう。 | w4.hints<br>一つめ |
| <a id="ch02-03909"></a>[ch02-03909](../../../lab/content-phase5-3-a1/data/act1.js#L115) | しるべ | オーケ、ロッタ、フィン。あと ひとりは？ | w4.hints<br>二つめ |
| <a id="ch02-03911"></a>[ch02-03911](../../../lab/content-phase5-3-a1/data/act1.js#L116) | しるべ | ニルスに さわって「名札を たのむ」。 | w4.hints<br>三つめ |
| <a id="ch02-00101"></a>[ch02-00101](../../../lab/content-phase5-3-a1/data/act1.js#L106) | 道案内 | 談話室で 市の飾り当番の 相談をしよう | w4.go |
| <a id="ch02-03165"></a>[ch02-03165](../../../lab/content-phase5-3-a1/data/act1.js#L118) | ロッタ / lotta / think | 市の飾り当番、フィンと わたしと ニルスと……あと一人は？ | w4.intro<br>はじめ |
| <a id="ch02-03166"></a>[ch02-03166](../../../lab/content-phase5-3-a1/data/act1.js#L119) | リヴ / pupilA / happy | オーケなら 先に来てるはずよ。当番の名札、あずかってきたの。 | 同上 |
| <a id="ch02-00104"></a>[ch02-00104](../../../lab/content-phase5-3-a1/data/act1.js#L120) | 指示 | @tag pupilB | 同上 |
| <a id="ch02-03756"></a>[ch02-03756](../../../lab/content-phase5-3-a1/data/act1.js#L121) | 指示 | @cue firstTag | 同上 |
| <a id="ch02-03167"></a>[ch02-03167](../../../lab/content-phase5-3-a1/data/act1.js#L122) | フィン / fin / happy | 最後の線、紙の端まで 来てる。まさか、書きながら……。 | 同上 |
| <a id="ch02-03168"></a>[ch02-03168](../../../lab/content-phase5-3-a1/data/act1.js#L125) | オーケ / pupilB / sleepy | おれ、夜の係がいい。 | w4.calls<br>呼んだ時 1 |
| <a id="ch02-03169"></a>[ch02-03169](../../../lab/content-phase5-3-a1/data/act1.js#L126) | ロッタ / lotta / think | どうして？ | 同上 |
| <a id="ch02-03170"></a>[ch02-03170](../../../lab/content-phase5-3-a1/data/act1.js#L127) | オーケ / pupilB / normal | 朝よりは、起きてる。 | 同上 |
| <a id="ch02-03913"></a>[ch02-03913](../../../lab/content-phase5-3-a1/data/act1.js#L128) | ロッタ / lotta / happy | 一枚目、できた！　ね、わたしたちの札も 作ろうよ！ | 同上 |
| <a id="ch02-03914"></a>[ch02-03914](../../../lab/content-phase5-3-a1/data/act1.js#L130) | ニルス / nils / calm | ……ぼくは、とじる係。先に、ふたりの。 | w4.calls<br>呼んだ時 2 |
| <a id="ch02-03915"></a>[ch02-03915](../../../lab/content-phase5-3-a1/data/act1.js#L131) | フィン / fin / happy | つぎは、ニルスのぶん。 | w4.outro<br>できたあと |
| <a id="ch02-03916"></a>[ch02-03916](../../../lab/content-phase5-3-a1/data/act1.js#L132) | ニルス / nils / normal | ……うん。 | 同上 |
| <a id="ch02-03787"></a>[ch02-03787](../../../lab/content-phase5-3-a1/data/act1.js#L133) | 指示 | @cue sleeve | 同上 |
| <a id="ch02-00120"></a>[ch02-00120](../../../lab/content-phase5-3-a1/data/act1.js#L134) | 地の文 | フィンの ペンを 受けとったニルスが、自分の欄で 手を止めた。袖の先が、すうっと 透けた。 | 同上 |
| <a id="ch02-03757"></a>[ch02-03757](../../../lab/content-phase5-3-a1/data/act1.js#L135) | フィン / fin / think | ニルス、手が……。 | 同上 |
| <a id="ch02-03758"></a>[ch02-03758](../../../lab/content-phase5-3-a1/data/act1.js#L136) | ニルス / nils / normal | ……あ。隠れたくなると、ここから 消えちゃうんだ。ぼくのとこ、空けといて。 | 同上 |
| <a id="ch02-03788"></a>[ch02-03788](../../../lab/content-phase5-3-a1/data/act1.js#L137) | 指示 | @cue sleeveEnd | 同上 |
| <a id="ch02-03917"></a>[ch02-03917](../../../lab/content-phase5-3-a1/data/act1.js#L138) | フィン / fin / happy | うん。空けておくね。 | 同上 |
| <a id="ch02-03171"></a>[ch02-03171](../../../lab/content-phase5-3-a1/data/act1.js#L139) | 指示 | @set evening | 同上 |

<a id="w5"></a>

## w5　ここにいるよ　tagging / lounge

| ID・出典 | 区分／話者 | 原文・指示 | 呼出箇所・条件 |
|---|---|---|---|
| <a id="ch02-00146"></a>[ch02-00146](../../../lab/content-phase5-3-a1/data/act1.js#L142) | めあて | 塔の人に 気づいてもらおう | w5.goal |
| <a id="ch02-03933"></a>[ch02-03933](../../../lab/content-phase5-3-a1/data/act7.js#L38) | しるべ | 遠くからも 見えるようにするには？ | w5.hints<br>一つめ |
| <a id="ch02-03934"></a>[ch02-03934](../../../lab/content-phase5-3-a1/data/act7.js#L42) | しるべ | 窓辺の 小さなランタンに 灯りが いるね。 | w5.hints<br>二つめ |
| <a id="ch02-03935"></a>[ch02-03935](../../../lab/content-phase5-3-a1/data/act7.js#L41) | しるべ | ランタンに イグを かけよう。 | w5.hints<br>三つめ |
| <a id="ch02-03936"></a>[ch02-03936](../../../lab/content-phase5-3-a1/data/act7.js#L41) | しるべ | ランタンに イグを かけよう。　ルミの光でも いいよ。 | 同上 |
| <a id="ch02-03937"></a>[ch02-03937](../../../lab/content-phase5-3-a1/data/act7.js#L45) | しるべ | 灯りが 動いたら 気づいてくれるかも。 | w5.hints<br>二つめ |
| <a id="ch02-03938"></a>[ch02-03938](../../../lab/content-phase5-3-a1/data/act7.js#L45) | しるべ | ランタンに ルフを かけて、窓の外を 見よう。 | w5.hints<br>三つめ |
| <a id="ch02-03939"></a>[ch02-03939](../../../lab/content-phase5-3-a1/data/act7.js#L45) | しるべ | 重さを 取るのに ルフ。もう一度 ルフで 浮かべよう。 | 同上 |
| <a id="ch02-03940"></a>[ch02-03940](../../../lab/content-phase5-3-a1/data/act7.js#L42) | しるべ | 浮かんでいても、暗いと 見えないよ。 | w5.hints<br>二つめ |
| <a id="ch02-03941"></a>[ch02-03941](../../../lab/content-phase5-3-a1/data/act7.js#L41) | しるべ | イグで かわかして、もう一度 イグ。 | w5.hints<br>三つめ |
| <a id="ch02-03942"></a>[ch02-03942](../../../lab/content-phase5-3-a1/data/act7.js#L41) | しるべ | イグで かわかして、もう一度 イグ。　ルミの光でも いいよ。 | 同上 |
| <a id="ch02-03943"></a>[ch02-03943](../../../lab/content-phase5-3-a1/data/act7.js#L41) | しるべ | イグで とかし、かわかしてから 火を つけよう。 | 同上 |
| <a id="ch02-03944"></a>[ch02-03944](../../../lab/content-phase5-3-a1/data/act7.js#L41) | しるべ | イグで とかし、かわかしてから 火を つけよう。　ルミの光でも いいよ。 | 同上 |
| <a id="ch02-03945"></a>[ch02-03945](../../../lab/content-phase5-3-a1/data/act7.js#L39) | しるべ | 窓辺には 影だけが 残っている。 | w5.hints<br>二つめ |
| <a id="ch02-03946"></a>[ch02-03946](../../../lab/content-phase5-3-a1/data/act7.js#L39) | しるべ | 影に ノン・ニルを かけて、ランタンを もどそう。 | w5.hints<br>三つめ |
| <a id="ch02-03947"></a>[ch02-03947](../../../lab/content-phase5-3-a1/data/act1.js#L143) | 指示 | @cue solsticeDusk | w5.intro<br>はじめ |
| <a id="ch02-03948"></a>[ch02-03948](../../../lab/content-phase5-3-a1/data/act1.js#L144) | 地の文 | 四人で 冬至の市の 飾りを作っているうちに、日が暮れた。 | 同上 |
| <a id="ch02-03949"></a>[ch02-03949](../../../lab/content-phase5-3-a1/data/act1.js#L145) | ニルス / nils / normal | ……きょうも、ついてる。 | 同上 |
| <a id="ch02-03950"></a>[ch02-03950](../../../lab/content-phase5-3-a1/data/act1.js#L146) | フィン / fin / think | 何が？ | 同上 |
| <a id="ch02-03951"></a>[ch02-03951](../../../lab/content-phase5-3-a1/data/act1.js#L147) | ニルス / nils / normal | あの塔の、いちばん上の窓。 | 同上 |
| <a id="ch02-03952"></a>[ch02-03952](../../../lab/content-phase5-3-a1/data/act1.js#L148) | 指示 | @cue towerWindow | 同上 |
| <a id="ch02-03953"></a>[ch02-03953](../../../lab/content-phase5-3-a1/data/act1.js#L149) | ロッタ / lotta / happy | あっ、ほんとだ！　秋に見つけた、七つ目の塔！ | 同上 |
| <a id="ch02-03954"></a>[ch02-03954](../../../lab/content-phase5-3-a1/data/act1.js#L150) | ロッタ / lotta / think | ねえ。あそこにいる人って、こっちのことも 見えてるのかな？ | 同上 |
| <a id="ch02-03174"></a>[ch02-03174](../../../lab/content-phase5-3-a1/data/act1.js#L151) | オーケ / pupilB / normal | ……手でも 振ってみたら。 | 同上 |
| <a id="ch02-03955"></a>[ch02-03955](../../../lab/content-phase5-3-a1/data/act1.js#L152) | 指示 | @cue waveWindow | 同上 |
| <a id="ch02-03956"></a>[ch02-03956](../../../lab/content-phase5-3-a1/data/act1.js#L153) | ロッタ / lotta / happy | おーーーーい！！ | 同上 |
| <a id="ch02-03957"></a>[ch02-03957](../../../lab/content-phase5-3-a1/data/act1.js#L154) | フィン / fin / think | ……さすがに、遠すぎるよ。 | 同上 |
| <a id="ch02-03958"></a>[ch02-03958](../../../lab/content-phase5-3-a1/data/act1.js#L155) | ニルス / nils / think | ……灯りなら、見えるかも。 | 同上 |
| <a id="ch02-00157"></a>[ch02-00157](../../../lab/content-phase5-3-a1/data/act1.js#L157) | めあて | 灯した ランタンを 浮かせてみよう | w5b.goal |
| <a id="ch02-03959"></a>[ch02-03959](../../../lab/content-phase5-3-a1/data/act7.js#L38) | しるべ | 遠くからも 見えるようにするには？ | w5b.hints<br>一つめ |
| <a id="ch02-03960"></a>[ch02-03960](../../../lab/content-phase5-3-a1/data/act7.js#L45) | しるべ | 灯りが 動いたら 気づいてくれるかも。 | w5b.hints<br>二つめ |
| <a id="ch02-03961"></a>[ch02-03961](../../../lab/content-phase5-3-a1/data/act7.js#L45) | しるべ | ランタンに ルフを かけて、窓の外を 見よう。 | w5b.hints<br>三つめ |
| <a id="ch02-03962"></a>[ch02-03962](../../../lab/content-phase5-3-a1/data/act7.js#L45) | しるべ | 重さを 取るのに ルフ。もう一度 ルフで 浮かべよう。 | 同上 |
| <a id="ch02-03963"></a>[ch02-03963](../../../lab/content-phase5-3-a1/data/act7.js#L42) | しるべ | 窓辺の 小さなランタンに 灯りが いるね。 | w5b.hints<br>二つめ |
| <a id="ch02-03964"></a>[ch02-03964](../../../lab/content-phase5-3-a1/data/act7.js#L41) | しるべ | ランタンに イグを かけよう。 | w5b.hints<br>三つめ |
| <a id="ch02-03965"></a>[ch02-03965](../../../lab/content-phase5-3-a1/data/act7.js#L41) | しるべ | ランタンに イグを かけよう。　ルミの光でも いいよ。 | 同上 |
| <a id="ch02-03966"></a>[ch02-03966](../../../lab/content-phase5-3-a1/data/act7.js#L42) | しるべ | 浮かんでいても、暗いと 見えないよ。 | w5b.hints<br>二つめ |
| <a id="ch02-03967"></a>[ch02-03967](../../../lab/content-phase5-3-a1/data/act7.js#L41) | しるべ | イグで かわかして、もう一度 イグ。 | w5b.hints<br>三つめ |
| <a id="ch02-03968"></a>[ch02-03968](../../../lab/content-phase5-3-a1/data/act7.js#L41) | しるべ | イグで かわかして、もう一度 イグ。　ルミの光でも いいよ。 | 同上 |
| <a id="ch02-03969"></a>[ch02-03969](../../../lab/content-phase5-3-a1/data/act7.js#L41) | しるべ | イグで とかし、かわかしてから 火を つけよう。 | 同上 |
| <a id="ch02-03970"></a>[ch02-03970](../../../lab/content-phase5-3-a1/data/act7.js#L41) | しるべ | イグで とかし、かわかしてから 火を つけよう。　ルミの光でも いいよ。 | 同上 |
| <a id="ch02-03971"></a>[ch02-03971](../../../lab/content-phase5-3-a1/data/act7.js#L39) | しるべ | 窓辺には 影だけが 残っている。 | w5b.hints<br>二つめ |
| <a id="ch02-03972"></a>[ch02-03972](../../../lab/content-phase5-3-a1/data/act7.js#L39) | しるべ | 影に ノン・ニルを かけて、ランタンを もどそう。 | w5b.hints<br>三つめ |
| <a id="ch02-03973"></a>[ch02-03973](../../../lab/content-phase5-3-a1/data/act1.js#L158) | 指示 | @cue replyUp | w5b.outro<br>できたあと |
| <a id="ch02-03974"></a>[ch02-03974](../../../lab/content-phase5-3-a1/data/act1.js#L159) | ロッタ / lotta / wow | あっ！　今の、見た！？ | 同上 |
| <a id="ch02-03179"></a>[ch02-03179](../../../lab/content-phase5-3-a1/data/act1.js#L160) | フィン / fin / wow | ……ぼく、塔のほうには かけてないよ。 | 同上 |
| <a id="ch02-03975"></a>[ch02-03975](../../../lab/content-phase5-3-a1/data/act1.js#L161) | オーケ / pupilB / think | たまたまかもな。……下ろしてみろよ。 | 同上 |
| <a id="ch02-03181"></a>[ch02-03181](../../../lab/content-phase5-3-a1/data/act1.js#L162) | めあて | ランタンを 下ろして 塔の窓を 見よう | w5c.goal |
| <a id="ch02-03976"></a>[ch02-03976](../../../lab/content-phase5-3-a1/data/act7.js#L37) | しるべ | 塔の灯りは、まだ 上のほうに いるよ。 | w5c.hints<br>一つめ |
| <a id="ch02-03977"></a>[ch02-03977](../../../lab/content-phase5-3-a1/data/act7.js#L44) | しるべ | こちらが 下りたら、向こうは どうするかな？ | w5c.hints<br>二つめ |
| <a id="ch02-03978"></a>[ch02-03978](../../../lab/content-phase5-3-a1/data/act7.js#L44) | しるべ | 灯りは そのままで、ランタンに ノン・ルフ。 | w5c.hints<br>三つめ |
| <a id="ch02-03979"></a>[ch02-03979](../../../lab/content-phase5-3-a1/data/act7.js#L42) | しるべ | 窓辺の 小さなランタンに 灯りが いるね。 | w5c.hints<br>二つめ |
| <a id="ch02-03980"></a>[ch02-03980](../../../lab/content-phase5-3-a1/data/act7.js#L41) | しるべ | ランタンに イグを かけよう。 | w5c.hints<br>三つめ |
| <a id="ch02-03981"></a>[ch02-03981](../../../lab/content-phase5-3-a1/data/act7.js#L41) | しるべ | ランタンに イグを かけよう。　ルミの光でも いいよ。 | 同上 |
| <a id="ch02-03982"></a>[ch02-03982](../../../lab/content-phase5-3-a1/data/act7.js#L42) | しるべ | 浮かんでいても、暗いと 見えないよ。 | w5c.hints<br>二つめ |
| <a id="ch02-03983"></a>[ch02-03983](../../../lab/content-phase5-3-a1/data/act7.js#L41) | しるべ | イグで かわかして、もう一度 イグ。 | w5c.hints<br>三つめ |
| <a id="ch02-03984"></a>[ch02-03984](../../../lab/content-phase5-3-a1/data/act7.js#L41) | しるべ | イグで かわかして、もう一度 イグ。　ルミの光でも いいよ。 | 同上 |
| <a id="ch02-03985"></a>[ch02-03985](../../../lab/content-phase5-3-a1/data/act7.js#L41) | しるべ | イグで とかし、かわかしてから 火を つけよう。 | 同上 |
| <a id="ch02-03986"></a>[ch02-03986](../../../lab/content-phase5-3-a1/data/act7.js#L41) | しるべ | イグで とかし、かわかしてから 火を つけよう。　ルミの光でも いいよ。 | 同上 |
| <a id="ch02-03987"></a>[ch02-03987](../../../lab/content-phase5-3-a1/data/act7.js#L39) | しるべ | 窓辺には 影だけが 残っている。 | w5c.hints<br>二つめ |
| <a id="ch02-03988"></a>[ch02-03988](../../../lab/content-phase5-3-a1/data/act7.js#L39) | しるべ | 影に ノン・ニルを かけて、ランタンを もどそう。 | w5c.hints<br>三つめ |
| <a id="ch02-03185"></a>[ch02-03185](../../../lab/content-phase5-3-a1/data/act1.js#L163) | 指示 | @cue replyDown | w5c.outro<br>できたあと |
| <a id="ch02-03989"></a>[ch02-03989](../../../lab/content-phase5-3-a1/data/act1.js#L164) | ニルス / nils / wow | ……また、ぼくたちの あとだ。 | 同上 |
| <a id="ch02-03990"></a>[ch02-03990](../../../lab/content-phase5-3-a1/data/act1.js#L165) | ロッタ / lotta / brave | フィン、もう一回！ | 同上 |
| <a id="ch02-03188"></a>[ch02-03188](../../../lab/content-phase5-3-a1/data/act1.js#L166) | めあて | もう一度 ランタンを 浮かせよう | w5d.goal |
| <a id="ch02-03991"></a>[ch02-03991](../../../lab/content-phase5-3-a1/data/act7.js#L38) | しるべ | 偶然かな？　さっきと 同じことを もう一度。 | w5d.hints<br>一つめ |
| <a id="ch02-03992"></a>[ch02-03992](../../../lab/content-phase5-3-a1/data/act7.js#L45) | しるべ | 灯りが 動いたら 気づいてくれるかも。 | w5d.hints<br>二つめ |
| <a id="ch02-03993"></a>[ch02-03993](../../../lab/content-phase5-3-a1/data/act7.js#L45) | しるべ | ランタンに ルフを かけて、窓の外を 見よう。 | w5d.hints<br>三つめ |
| <a id="ch02-03994"></a>[ch02-03994](../../../lab/content-phase5-3-a1/data/act7.js#L45) | しるべ | 重さを 取るのに ルフ。もう一度 ルフで 浮かべよう。 | 同上 |
| <a id="ch02-03995"></a>[ch02-03995](../../../lab/content-phase5-3-a1/data/act7.js#L42) | しるべ | 窓辺の 小さなランタンに 灯りが いるね。 | w5d.hints<br>二つめ |
| <a id="ch02-03996"></a>[ch02-03996](../../../lab/content-phase5-3-a1/data/act7.js#L41) | しるべ | ランタンに イグを かけよう。 | w5d.hints<br>三つめ |
| <a id="ch02-03997"></a>[ch02-03997](../../../lab/content-phase5-3-a1/data/act7.js#L41) | しるべ | ランタンに イグを かけよう。　ルミの光でも いいよ。 | 同上 |
| <a id="ch02-03998"></a>[ch02-03998](../../../lab/content-phase5-3-a1/data/act7.js#L42) | しるべ | 浮かんでいても、暗いと 見えないよ。 | w5d.hints<br>二つめ |
| <a id="ch02-03999"></a>[ch02-03999](../../../lab/content-phase5-3-a1/data/act7.js#L41) | しるべ | イグで かわかして、もう一度 イグ。 | w5d.hints<br>三つめ |
| <a id="ch02-04000"></a>[ch02-04000](../../../lab/content-phase5-3-a1/data/act7.js#L41) | しるべ | イグで かわかして、もう一度 イグ。　ルミの光でも いいよ。 | 同上 |
| <a id="ch02-04001"></a>[ch02-04001](../../../lab/content-phase5-3-a1/data/act7.js#L41) | しるべ | イグで とかし、かわかしてから 火を つけよう。 | 同上 |
| <a id="ch02-04002"></a>[ch02-04002](../../../lab/content-phase5-3-a1/data/act7.js#L41) | しるべ | イグで とかし、かわかしてから 火を つけよう。　ルミの光でも いいよ。 | 同上 |
| <a id="ch02-04003"></a>[ch02-04003](../../../lab/content-phase5-3-a1/data/act7.js#L39) | しるべ | 窓辺には 影だけが 残っている。 | w5d.hints<br>二つめ |
| <a id="ch02-04004"></a>[ch02-04004](../../../lab/content-phase5-3-a1/data/act7.js#L39) | しるべ | 影に ノン・ニルを かけて、ランタンを もどそう。 | w5d.hints<br>三つめ |
| <a id="ch02-04005"></a>[ch02-04005](../../../lab/content-phase5-3-a1/data/act1.js#L167) | 指示 | @cue replyAgain | w5d.outro<br>できたあと |
| <a id="ch02-04006"></a>[ch02-04006](../../../lab/content-phase5-3-a1/data/act1.js#L168) | オーケ / pupilB / wow | ……返事だ。 | 同上 |
| <a id="ch02-04007"></a>[ch02-04007](../../../lab/content-phase5-3-a1/data/act1.js#L169) | ロッタ / lotta / happy | ねえ、これ、わたしたち四人の 合図にしようよ！ | 同上 |
| <a id="ch02-04008"></a>[ch02-04008](../../../lab/content-phase5-3-a1/data/act1.js#L170) | フィン / fin / think | 合図？ | 同上 |
| <a id="ch02-04009"></a>[ch02-04009](../../../lab/content-phase5-3-a1/data/act1.js#L171) | ロッタ / lotta / happy | 窓で ランタンを、ふわっと 上げるの！ | 同上 |
| <a id="ch02-04010"></a>[ch02-04010](../../../lab/content-phase5-3-a1/data/act1.js#L172) | オーケ / pupilB / happy | そしたら、見えたやつも、ふわっと 上げる。 | 同上 |
| <a id="ch02-04011"></a>[ch02-04011](../../../lab/content-phase5-3-a1/data/act1.js#L173) | ニルス / nils / think | ……「ここにいるよ」って？ | 同上 |
| <a id="ch02-04012"></a>[ch02-04012](../../../lab/content-phase5-3-a1/data/act1.js#L174) | ロッタ / lotta / happy | そう！　ここにいるよ！ | 同上 |
| <a id="ch02-04013"></a>[ch02-04013](../../../lab/content-phase5-3-a1/data/act1.js#L175) | フィン / fin / happy | ……会いに行きたいな。ぼくたちに 返事をくれた人に。 | 同上 |

<a id="o1"></a>

## o1　名前を聞く扉　night1 / lounge

| ID・出典 | 区分／話者 | 原文・指示 | 呼出箇所・条件 |
|---|---|---|---|
| <a id="ch02-00162"></a>[ch02-00162](../../../lab/content-phase5-3-a1/data/act2.js#L14) | めあて | ゆうべの 塔のことを 聞いてみよう | o1.goal |
| <a id="ch02-00166"></a>[ch02-00166](../../../lab/content-phase5-3-a1/data/act2.js#L15) | 地の文 | 次の朝。 | o1.intro<br>はじめ |
| <a id="ch02-04014"></a>[ch02-04014](../../../lab/content-phase5-3-a1/data/act2.js#L16) | 指示 | @cue dutySheet | 同上 |
| <a id="ch02-04015"></a>[ch02-04015](../../../lab/content-phase5-3-a1/data/act2.js#L17) | フィン / fin / happy | オーケ、当番表に ランタン 描いたんだね。塔のほうのも 描こうよ。 | 同上 |
| <a id="ch02-03195"></a>[ch02-03195](../../../lab/content-phase5-3-a1/data/act2.js#L18) | オーケ / pupilB / normal | これ、おれたちの「ここにいるよ」だろ。……塔って、どこの？ | 同上 |
| <a id="ch02-04016"></a>[ch02-04016](../../../lab/content-phase5-3-a1/data/act2.js#L19) | ロッタ / lotta / wow | えっ！　ゆうべ、いっしょに 見てたじゃない！ | 同上 |
| <a id="ch02-03197"></a>[ch02-03197](../../../lab/content-phase5-3-a1/data/act2.js#L20) | ニルス / nils / think | ……リヴも、アクセルも 覚えてないんだ。校長先生に 聞いてみよう。 | 同上 |
| <a id="ch02-00177"></a>[ch02-00177](../../../lab/content-phase5-3-a1/data/act2.js#L21) | めあて | 校長に ゆうべの話をしよう | o1b.goal |
| <a id="ch02-03198"></a>[ch02-03198](../../../lab/content-phase5-3-a1/data/act2.js#L21) | 道案内 | 大広間で 校長に 会おう | o1b.go |
| <a id="ch02-00189"></a>[ch02-00189](../../../lab/content-phase5-3-a1/data/act2.js#L22) | 地の文 | 昼になっても 塔を覚えていたのは、三人と モルテン先生と 校長だけだった。 | o1b.intro<br>はじめ |
| <a id="ch02-03199"></a>[ch02-03199](../../../lab/content-phase5-3-a1/data/act2.js#L23) | オーディル / odile / think | ……七つ目の塔の 灯りが、きみたちの まねを？ | 同上 |
| <a id="ch02-04017"></a>[ch02-04017](../../../lab/content-phase5-3-a1/data/act2.js#L24) | フィン / fin / brave | はい。上げたときも、下ろしたときも。ぼくたち、あの人に 会いに行きたいんです。 | 同上 |
| <a id="ch02-03200"></a>[ch02-03200](../../../lab/content-phase5-3-a1/data/act2.js#L25) | オーディル / odile / normal | 「影を数えるな」は、うちに伝わる 言いつけでね。守らなかったら 何が起きるか、わたしにも 怖かった。 | 同上 |
| <a id="ch02-03201"></a>[ch02-03201](../../../lab/content-phase5-3-a1/data/act2.js#L26) | オーディル / odile / think | あの文箱の中に、続きが残っていないか、調べてみよう。 | 同上 |
| <a id="ch02-03202"></a>[ch02-03202](../../../lab/content-phase5-3-a1/data/act2.js#L27) | フィン / fin / think | 先生は、だれが あそこにいるか、ごぞんじですか？ | 同上 |
| <a id="ch02-03203"></a>[ch02-03203](../../../lab/content-phase5-3-a1/data/act2.js#L28) | オーディル / odile / normal | わたしは、あの塔に だれもいないと思っていた。……返事が あったのなら、確かめに行こう。 | 同上 |
| <a id="ch02-03204"></a>[ch02-03204](../../../lab/content-phase5-3-a1/data/act2.js#L29) | めあて | 塔の扉に さわって 三人で 名のろう | o1c.goal |
| <a id="ch02-03205"></a>[ch02-03205](../../../lab/content-phase5-3-a1/data/act2.js#L30) | しるべ | 「もう一度」と 言ったのは、だれだろう。 | o1c.hints<br>一つめ |
| <a id="ch02-03206"></a>[ch02-03206](../../../lab/content-phase5-3-a1/data/act2.js#L30) | しるべ | 三人とも そろってる。札のない子も 一緒に。 | o1c.hints<br>二つめ |
| <a id="ch02-03207"></a>[ch02-03207](../../../lab/content-phase5-3-a1/data/act2.js#L30) | しるべ | 石の枠の 扉に さわって「三人で名のる」を えらぼう。 | o1c.hints<br>三つめ |
| <a id="ch02-03759"></a>[ch02-03759](../../../lab/content-phase5-3-a1/data/act2.js#L31) | 指示 | @cue dusk | o1c.intro<br>はじめ |
| <a id="ch02-03208"></a>[ch02-03208](../../../lab/content-phase5-3-a1/data/act2.js#L32) | 地の文 | 日暮れ。昼間、噴水があったところに、石の枠の 扉が 立っていた。校長が 手を当てても、びくともしない。 | 同上 |
| <a id="ch02-00165"></a>[ch02-00165](../../../lab/content-phase5-3-a1/data/act2.js#L33) | 指示 | @cue door\_night | 同上 |
| <a id="ch02-03209"></a>[ch02-03209](../../../lab/content-phase5-3-a1/data/act2.js#L34) | 地の文 | ……名前を。 | 同上 |
| <a id="ch02-03210"></a>[ch02-03210](../../../lab/content-phase5-3-a1/data/act2.js#L35) | フィン / fin / brave | フィン！ | 同上 |
| <a id="ch02-03211"></a>[ch02-03211](../../../lab/content-phase5-3-a1/data/act2.js#L36) | ロッタ / lotta / happy | ロッタ！ | 同上 |
| <a id="ch02-03212"></a>[ch02-03212](../../../lab/content-phase5-3-a1/data/act2.js#L37) | ニルス / nils / normal | ……ニルス。 | 同上 |
| <a id="ch02-03213"></a>[ch02-03213](../../../lab/content-phase5-3-a1/data/act2.js#L38) | 地の文 | ……もう一度。 | 同上 |
| <a id="ch02-03214"></a>[ch02-03214](../../../lab/content-phase5-3-a1/data/act2.js#L39) | ロッタ / lotta / happy | ティルダちゃんの ひも、三本そろった！　ここ、重ねよう！ | 同上 |
| <a id="ch02-03863"></a>[ch02-03863](../../../lab/content-phase5-3-a1/data/act7.js#L10) | 調べる | 三人で名のる | o1c.decision<br>towerdoor |
| <a id="ch02-03215"></a>[ch02-03215](../../../lab/content-phase5-3-a1/data/act2.js#L41) | 地の文 | フィン！　ロッタ！　ニルス！ | o1c.outro<br>できたあと |
| <a id="ch02-00200"></a>[ch02-00200](../../../lab/content-phase5-3-a1/data/act2.js#L42) | 指示 | @se open | 同上 |
| <a id="ch02-03216"></a>[ch02-03216](../../../lab/content-phase5-3-a1/data/act2.js#L43) | 地の文 | 三つの手形が 石の枠に 残った。いったん外に出て、もう一度。今度は そっと押すだけで 開いた。 | 同上 |
| <a id="ch02-03217"></a>[ch02-03217](../../../lab/content-phase5-3-a1/data/act2.js#L44) | オーディル / odile / normal | ここで 帰り道を 見ているよ。夕ごはんに 呼びに来た子と 一緒に もどるんだよ。 | 同上 |
| <a id="ch02-03218"></a>[ch02-03218](../../../lab/content-phase5-3-a1/data/act2.js#L45) | オーディル / odile / happy | 会えたら 聞いておくれ。何か、足りないものはないか、と。 | 同上 |

<a id="o2"></a>

## o2　なくしたもの　night1 / tw1

| ID・出典 | 区分／話者 | 原文・指示 | 呼出箇所・条件 |
|---|---|---|---|
| <a id="ch02-00201"></a>[ch02-00201](../../../lab/content-phase5-3-a1/data/act2.js#L48) | めあて | 棚に並んだ 八つの影の 持ち主をあらわそう | o2.goal |
| <a id="ch02-00202"></a>[ch02-00202](../../../lab/content-phase5-3-a1/data/act2.js#L49) | しるべ | 棚の上。影だけあるのは、秋の塔と 同じだ。 | o2.hints<br>一つめ |
| <a id="ch02-00203"></a>[ch02-00203](../../../lab/content-phase5-3-a1/data/act2.js#L49) | しるべ | 一つずつでも 同じ性質で まとめてもいい。 | o2.hints<br>二つめ |
| <a id="ch02-00204"></a>[ch02-00204](../../../lab/content-phase5-3-a1/data/act2.js#L49) | しるべ | 「言葉で えらぶ」で ニル → ノン・ニル。 | o2.hints<br>三つめ |
| <a id="ch02-00207"></a>[ch02-00207](../../../lab/content-phase5-3-a1/data/act2.js#L50) | ニルス / nils / think | ……棚に 影が八つ。上に乗ってるはずのものは、どこだろう。 | o2.intro<br>はじめ |
| <a id="ch02-03219"></a>[ch02-03219](../../../lab/content-phase5-3-a1/data/act2.js#L52) | 惜しい時 | 棚に残った影は、あと  | o2.near<br>惜しい結果のあと |
| <a id="ch02-03220"></a>[ch02-03220](../../../lab/content-phase5-3-a1/data/act2.js#L52) | 惜しい時 | つだ。 | 同上 |
| <a id="ch02-00213"></a>[ch02-00213](../../../lab/content-phase5-3-a1/data/act2.js#L53) | 指示 | @cue shelf\_color | o2.outro<br>できたあと |
| <a id="ch02-00215"></a>[ch02-00215](../../../lab/content-phase5-3-a1/data/act2.js#L54) | ロッタ / lotta / wow | 笛、片眼鏡、花のスプーン……うわっ、左右の手袋だけ 飛びだした！ | 同上 |
| <a id="ch02-00216"></a>[ch02-00216](../../../lab/content-phase5-3-a1/data/act2.js#L55) | めあて | 離ればなれの 手袋を 止めよう | o2b.goal |
| <a id="ch02-00222"></a>[ch02-00222](../../../lab/content-phase5-3-a1/data/act2.js#L56) | めあて | 「オ」のくつ下を 送るか、かごに 入れよう | o2c.goal |
| <a id="ch02-00223"></a>[ch02-00223](../../../lab/content-phase5-3-a1/data/act2.js#L57) | しるべ | 緑の大きな手袋は 別の品。くつ下の刺しゅうは「オ」。 | o2c.hints<br>一つめ |
| <a id="ch02-00224"></a>[ch02-00224](../../../lab/content-phase5-3-a1/data/act2.js#L57) | しるべ | くつ下に ヴェル。「どこへ」に 名札を置くと、つま先が 動くかも。 | o2c.hints<br>二つめ |
| <a id="ch02-00225"></a>[ch02-00225](../../../lab/content-phase5-3-a1/data/act2.js#L57) | しるべ | オーケの札へ 飛ばそう。あとで 手渡すなら、くつ下に さわって「かごに入れる」。 | o2c.hints<br>三つめ |
| <a id="ch02-03221"></a>[ch02-03221](../../../lab/content-phase5-3-a1/data/act2.js#L58) | ニルス / nils / normal | 片方だけの くつ下。はき口に「オ」って 縫ってある。 | o2c.intro<br>はじめ |
| <a id="ch02-00230"></a>[ch02-00230](../../../lab/content-phase5-3-a1/data/act2.js#L59) | フィン / fin / think | ヴェルの 行き先に、あの子の札を 置いてみようか。 | 同上 |
| <a id="ch02-03864"></a>[ch02-03864](../../../lab/content-phase5-3-a1/data/act7.js#L11) | 調べる | かごに入れる | o2c.decision<br>lostsock |
| <a id="ch02-03222"></a>[ch02-03222](../../../lab/content-phase5-3-a1/data/act2.js#L62) | 指示 | @set back\_lostsock | o2c.outro<br>できたあと　もし sentSock |
| <a id="ch02-03223"></a>[ch02-03223](../../../lab/content-phase5-3-a1/data/act2.js#L63) | 地の文 | くつ下が、つま先を ぴんと伸ばして、寮のほうへ 飛んでいった。 | 同上 |
| <a id="ch02-00239"></a>[ch02-00239](../../../lab/content-phase5-3-a1/data/act2.js#L65) | 指示 | @cue basket | o2c.outro<br>できたあと |
| <a id="ch02-00241"></a>[ch02-00241](../../../lab/content-phase5-3-a1/data/act2.js#L66) | 指示 | @set took | 同上 |
| <a id="ch02-03224"></a>[ch02-03224](../../../lab/content-phase5-3-a1/data/act2.js#L67) | 地の文 | 花のスプーンを いちばん上に、かごに おさめた。 | 同上 |
| <a id="ch02-03225"></a>[ch02-03225](../../../lab/content-phase5-3-a1/data/act2.js#L68) | 地の文 | ……ありが……。 | 同上 |

<a id="o3"></a>

## o3　二十六本のありがとう　night1 / tw2

| ID・出典 | 区分／話者 | 原文・指示 | 呼出箇所・条件 |
|---|---|---|---|
| <a id="ch02-00244"></a>[ch02-00244](../../../lab/content-phase5-3-a1/data/act2.js#L71) | めあて | びんから逃げた 声を つかまえよう | o3.goal |
| <a id="ch02-03226"></a>[ch02-03226](../../../lab/content-phase5-3-a1/data/act2.js#L71) | 道案内 | 声をたどって 塔の二層へ | o3.go |
| <a id="ch02-03227"></a>[ch02-03227](../../../lab/content-phase5-3-a1/data/act2.js#L72) | フィン / fin / wow | 小びんが しゃべってる。金色の前髪の印だけで……二十六本！ | o3.intro<br>はじめ |
| <a id="ch02-00272"></a>[ch02-00272](../../../lab/content-phase5-3-a1/data/act2.js#L73) | 指示 | @cue thanks26 | 同上 |
| <a id="ch02-03228"></a>[ch02-03228](../../../lab/content-phase5-3-a1/data/act2.js#L74) | アクセル / axel / angry | 見るなーーーーっ！！ | 同上 |
| <a id="ch02-03229"></a>[ch02-03229](../../../lab/content-phase5-3-a1/data/act2.js#L75) | ロッタ / lotta / wow | アクセル！　朝は、塔のこと 忘れてたのに！ | 同上 |
| <a id="ch02-03230"></a>[ch02-03230](../../../lab/content-phase5-3-a1/data/act2.js#L76) | アクセル / axel / normal | 暗くなったら 思い出したんだ。先生に、夕食に呼びにいくって……おい、そのふた！ | 同上 |
| <a id="ch02-00268"></a>[ch02-00268](../../../lab/content-phase5-3-a1/data/act2.js#L78) | めあて | 声を聞いて、言えなかった お礼を一つ 送ろう | o3b.goal |
| <a id="ch02-00269"></a>[ch02-00269](../../../lab/content-phase5-3-a1/data/act2.js#L80) | しるべ | 小びんの 声を聞いてみよう。 | o3b.hints<br>一つめ |
| <a id="ch02-00270"></a>[ch02-00270](../../../lab/content-phase5-3-a1/data/act2.js#L80) | しるべ | パンを残して 寝たふりをする子。朝に 大声で呼ぶ子。平民と呼ばれる子。 | o3b.hints<br>二つめ |
| <a id="ch02-00271"></a>[ch02-00271](../../../lab/content-phase5-3-a1/data/act2.js#L80) | しるべ | 一つ選んで ヴェル。パンなら「どこへ」に オーケの名札を。 | o3b.hints<br>三つめ |
| <a id="ch02-03231"></a>[ch02-03231](../../../lab/content-phase5-3-a1/data/act2.js#L79) | アクセル / axel / think | 一本だけ……ふたが ゆるんでる。聞いてしまったなら、きみに 頼む。 | o3b.intro<br>はじめ　（進みぐあいで かわる） |
| <a id="ch02-03232"></a>[ch02-03232](../../../lab/content-phase5-3-a1/data/act2.js#L82) | アクセル / axel / normal | あとは ぼくが 書いて渡す。二十六本とも、ぼくが 言いそびれた「ありがとう」だから。 | o3b.outro<br>できたあと |
| <a id="ch02-03233"></a>[ch02-03233](../../../lab/content-phase5-3-a1/data/act2.js#L83) | 指示 | @set v\_bread | 同上 |
| <a id="ch02-03234"></a>[ch02-03234](../../../lab/content-phase5-3-a1/data/act2.js#L84) | 指示 | @set v\_seven | 同上 |
| <a id="ch02-03235"></a>[ch02-03235](../../../lab/content-phase5-3-a1/data/act2.js#L85) | 指示 | @set v\_sea | 同上 |
| <a id="ch02-03236"></a>[ch02-03236](../../../lab/content-phase5-3-a1/data/act2.js#L86) | アクセル / axel / think | でも、最後の一本は……ニルス、受け取れ。 | 同上 |
| <a id="ch02-03237"></a>[ch02-03237](../../../lab/content-phase5-3-a1/data/act2.js#L87) | 地の文 | 入学式の日。ロッタが きみの名前を 呼んだだろう。ぼくにも、ちゃんと聞こえていたんだ。きみの返事。 | 同上 |
| <a id="ch02-03238"></a>[ch02-03238](../../../lab/content-phase5-3-a1/data/act2.js#L88) | 地の文 | ……黙っていて、悪かった。ぼくの名前を 覚えていてくれて、ありがとう。 | 同上 |
| <a id="ch02-03239"></a>[ch02-03239](../../../lab/content-phase5-3-a1/data/act2.js#L89) | ニルス / nils / wow | ……アクセル。 | 同上 |
| <a id="ch02-03240"></a>[ch02-03240](../../../lab/content-phase5-3-a1/data/act2.js#L90) | アクセル / axel / normal | なんだ。 | 同上 |
| <a id="ch02-03241"></a>[ch02-03241](../../../lab/content-phase5-3-a1/data/act2.js#L91) | ニルス / nils / happy | ……どういたしまして。 | 同上 |
| <a id="ch02-03242"></a>[ch02-03242](../../../lab/content-phase5-3-a1/data/act2.js#L92) | 指示 | @set v\_hush | 同上 |
| <a id="ch02-03243"></a>[ch02-03243](../../../lab/content-phase5-3-a1/data/act2.js#L93) | 地の文 | ニルスは 名札帳の空欄を 指でなぞって、閉じた。 | 同上 |
| <a id="ch02-03244"></a>[ch02-03244](../../../lab/content-phase5-3-a1/data/act2.js#L94) | ロッタ / lotta / brave | 三層の戸に、鍵穴が四つ。……よし、この金具の型、取れた！ | 同上 |
| <a id="ch02-00297"></a>[ch02-00297](../../../lab/content-phase5-3-a1/data/act2.js#L95) | 指示 | @set towermap | 同上 |
| <a id="ch02-00293"></a>[ch02-00293](../../../lab/content-phase5-3-a1/data/act2.js#L96) | 指示 | @cue towermap | 同上 |
| <a id="ch02-03245"></a>[ch02-03245](../../../lab/content-phase5-3-a1/data/act2.js#L97) | アクセル / axel / wow | しまった！　夕食に 呼びに来たんだった！　急げ！ | 同上 |
| <a id="ch02-03246"></a>[ch02-03246](../../../lab/content-phase5-3-a1/data/act2.js#L98) | 地の文 | 帰りぎわ、ニルスが 赤い革を巻いた ハンマーを ひょいと拾った。 | 同上 |

<a id="o4"></a>

## o4　スープを三回あたためた　night1 / lounge

| ID・出典 | 区分／話者 | 原文・指示 | 呼出箇所・条件 |
|---|---|---|---|
| <a id="ch02-00286"></a>[ch02-00286](../../../lab/content-phase5-3-a1/data/act2.js#L101) | めあて | 四人で 晩ごはん | o4.goal |
| <a id="ch02-03247"></a>[ch02-03247](../../../lab/content-phase5-3-a1/data/act2.js#L103) | オーケ / pupilB / happy | ほら。ちゃんと、届いたぞ。 | o4.intro<br>はじめ　もし sentSock |
| <a id="ch02-03248"></a>[ch02-03248](../../../lab/content-phase5-3-a1/data/act2.js#L105) | 指示 | @set back\_lostsock | o4.intro<br>はじめ　ちがえば（sentSock） |
| <a id="ch02-03249"></a>[ch02-03249](../../../lab/content-phase5-3-a1/data/act2.js#L106) | フィン / fin / happy | オーケ、はい。これ、きみの くつ下だろ。 | 同上 |
| <a id="ch02-03250"></a>[ch02-03250](../../../lab/content-phase5-3-a1/data/act2.js#L108) | オーケ / pupilB / normal | おまえら、おそい。スープ、三回 あっためたぞ。 | o4.intro<br>はじめ |
| <a id="ch02-03251"></a>[ch02-03251](../../../lab/content-phase5-3-a1/data/act2.js#L109) | ロッタ / lotta / wow | まだ こっち見てないのに、なんで わかったの？ | 同上 |
| <a id="ch02-03252"></a>[ch02-03252](../../../lab/content-phase5-3-a1/data/act2.js#L110) | オーケ / pupilB / normal | 廊下の最後で 走るのが ロッタ。戸の前で 靴の雪を落とすのが フィン。 | 同上 |
| <a id="ch02-03253"></a>[ch02-03253](../../../lab/content-phase5-3-a1/data/act2.js#L111) | オーケ / pupilB / normal | 一度 通り過ぎて、二人の忘れものを 取りに戻るのが、ニルス。 | 同上 |
| <a id="ch02-03254"></a>[ch02-03254](../../../lab/content-phase5-3-a1/data/act2.js#L112) | ニルス / nils / normal | ……きょうは、忘れてないよ。 | 同上 |
| <a id="ch02-03255"></a>[ch02-03255](../../../lab/content-phase5-3-a1/data/act2.js#L113) | ロッタ / lotta / wow | あっ。ハンマー。 | 同上 |
| <a id="ch02-03256"></a>[ch02-03256](../../../lab/content-phase5-3-a1/data/act2.js#L114) | ニルス / nils / happy | ……はい。 | 同上 |
| <a id="ch02-03257"></a>[ch02-03257](../../../lab/content-phase5-3-a1/data/act2.js#L115) | オーケ / pupilB / happy | ほらな。 | 同上 |
| <a id="ch02-03258"></a>[ch02-03258](../../../lab/content-phase5-3-a1/data/act2.js#L116) | 指示 | @cue soup | 同上 |
| <a id="ch02-00295"></a>[ch02-00295](../../../lab/content-phase5-3-a1/data/act2.js#L117) | フィン / fin / think | オーケ、腕の名前、最後の線が……。 | 同上 |
| <a id="ch02-03259"></a>[ch02-03259](../../../lab/content-phase5-3-a1/data/act2.js#L118) | オーケ / pupilB / normal | おれ、寝ぼけると 自分の名前が 出てこないんだ。前に 点呼で「パン」って 答えてさ。 | 同上 |
| <a id="ch02-03761"></a>[ch02-03761](../../../lab/content-phase5-3-a1/data/act2.js#L119) | ロッタ / lotta / laugh | はいっ、パン君！ | 同上 |
| <a id="ch02-03760"></a>[ch02-03760](../../../lab/content-phase5-3-a1/data/act2.js#L120) | オーケ / pupilB / happy | だから 毎晩、ここに 書いて寝る。朝、手を上げたら、読んで 返事が できるだろ？ | 同上 |
| <a id="ch02-03762"></a>[ch02-03762](../../../lab/content-phase5-3-a1/data/act2.js#L121) | オーケ / pupilB / think | ……いつも 朝まで くっきりなのに。もう、最後の線が 消えかけてる。 | 同上 |
| <a id="ch02-03260"></a>[ch02-03260](../../../lab/content-phase5-3-a1/data/act2.js#L122) | 地の文 | 書き足したオーケが 食卓に戻る。片づけながら、ロッタが 四つの音を 口ずさんだ。 | 同上 |
| <a id="ch02-03261"></a>[ch02-03261](../../../lab/content-phase5-3-a1/data/act2.js#L124) | 地の文 | 秋に直した オルゴールも、同じ節で 歌いだした。 | o4.intro<br>はじめ　もし ch1:music |
| <a id="ch02-03262"></a>[ch02-03262](../../../lab/content-phase5-3-a1/data/act2.js#L126) | 指示 | @cue tune | o4.intro<br>はじめ |
| <a id="ch02-03263"></a>[ch02-03263](../../../lab/content-phase5-3-a1/data/act2.js#L127) | ニルス / nils / think | 塔の窓、まだ明るい。……上の人は、いつ寝るんだろう。 | 同上 |
| <a id="ch02-03264"></a>[ch02-03264](../../../lab/content-phase5-3-a1/data/act2.js#L128) | 地の文 | ロッタが ふたつきの器を、一つ 余分に出した。 | 同上 |
| <a id="ch02-03763"></a>[ch02-03763](../../../lab/content-phase5-3-a1/data/act2.js#L129) | ロッタ / lotta / normal | この器なら、上まで 運んでも 冷めないかな。 | 同上 |

<a id="m1"></a>

## m1　火を使わずに、星を光らせる　errand / class

| ID・出典 | 区分／話者 | 原文・指示 | 呼出箇所・条件 |
|---|---|---|---|
| <a id="ch02-03791"></a>[ch02-03791](../../../lab/content-phase5-3-a1/data/act3.js#L14) | めあて | うすれた本に 見出しの字を 返そう | m1.goal<br>（進みぐあいで かわる） |
| <a id="ch02-03265"></a>[ch02-03265](../../../lab/content-phase5-3-a1/data/act3.js#L14) | めあて | 星の どれかに さわって 三つとも 仕上げよう | 同上 |
| <a id="ch02-03266"></a>[ch02-03266](../../../lab/content-phase5-3-a1/data/act3.js#L14) | めあて | 火を使わずに 紙の星を 光らせよう | 同上 |
| <a id="ch02-03792"></a>[ch02-03792](../../../lab/content-phase5-3-a1/data/act3.js#L23) | しるべ | さし絵を 見て。うすれたのは、なんの字だろう。 | m1.hints<br>一つめ |
| <a id="ch02-03793"></a>[ch02-03793](../../../lab/content-phase5-3-a1/data/act3.js#L23) | しるべ | その字は、この教室の どこかに まだ 残っている。光らせるだけでは、字は もどらない。 | m1.hints<br>二つめ |
| <a id="ch02-03794"></a>[ch02-03794](../../../lab/content-phase5-3-a1/data/act3.js#L23) | しるべ | 読書ランプ → ミラ → うすれた本。 | m1.hints<br>三つめ |
| <a id="ch02-00300"></a>[ch02-00300](../../../lab/content-phase5-3-a1/data/act3.js#L25) | しるべ | 紙は燃える。ほしいのは、明るさだけだね。 | m1.hints<br>一つめ |
| <a id="ch02-03267"></a>[ch02-03267](../../../lab/content-phase5-3-a1/data/act3.js#L25) | しるべ | 「どれを」は 明るいもの。三つまとめるなら、フィンの札の「持ち物」も使える。 | m1.hints<br>二つめ |
| <a id="ch02-03268"></a>[ch02-03268](../../../lab/content-phase5-3-a1/data/act3.js#L25) | しるべ | 読書ランプ → ミラ → 紙の星へ。ルミで直接でも。浮く高さも 写せるよ。 | m1.hints<br>三つめ |
| <a id="ch02-03865"></a>[ch02-03865](../../../lab/content-phase5-3-a1/data/act3.js#L24) | しるべ | 三つの星を どんなふうに 飾りたい？ | m1.hints<br>一つめ |
| <a id="ch02-03866"></a>[ch02-03866](../../../lab/content-phase5-3-a1/data/act3.js#L24) | しるべ | 光る星を ふやしても、ルフで 浮かせてもいい。今のままでも 仕上げられるよ。 | m1.hints<br>二つめ |
| <a id="ch02-03867"></a>[ch02-03867](../../../lab/content-phase5-3-a1/data/act3.js#L24) | しるべ | 左、中央、右。どの星に さわっても「三つの星を仕上げる」を えらべるよ。 | m1.hints<br>三つめ |
| <a id="ch02-00301"></a>[ch02-00301](../../../lab/content-phase5-3-a1/data/act3.js#L13) | 道案内 | 放課後、教室で 市の飾りを 作ろう | m1.go |
| <a id="ch02-03795"></a>[ch02-03795](../../../lab/content-phase5-3-a1/data/act3.js#L26) | お手本 | 字を写す | m1.coach<br>押した時だけ |
| <a id="ch02-03270"></a>[ch02-03270](../../../lab/content-phase5-3-a1/data/act3.js#L26) | お手本 | 写せる字が一つなら、そのまま行き先へ。 | 同上 |
| <a id="ch02-03796"></a>[ch02-03796](../../../lab/content-phase5-3-a1/data/act3.js#L26) | お手本 | 星に 写しても、ランプの字は 残る。 | 同上 |
| <a id="ch02-03850"></a>[ch02-03850](../../../lab/content-phase5-3-a1/data/act3.js#L15) | 地の文 | アクセルの お礼の手紙で 中庭が もちきりだったのは、もう 数日前。放課後の教室は、静かだった。 | m1.intro<br>はじめ |
| <a id="ch02-03274"></a>[ch02-03274](../../../lab/content-phase5-3-a1/data/act3.js#L16) | ロッタ / lotta / happy | 鍵、四つとも できたよ！　おじさんの 炉で、あの型から 打ったの。……フィン、市の星を 三つ あずかって。仕上げは いっしょにね！ | 同上 |
| <a id="ch02-03797"></a>[ch02-03797](../../../lab/content-phase5-3-a1/data/act3.js#L17) | ニルス / nils / think | リブラに 借りた本……見出しの 一字だけ、うすくて 読めない。紙は 貼れても、字は 書きたせないんだって。 | 同上 |
| <a id="ch02-03275"></a>[ch02-03275](../../../lab/content-phase5-3-a1/data/act3.js#L18) | フィン / fin / wow | この窓にも……寮の霜、噴水の氷と 同じ字。どれにも、向こうの灯りが 写ってる。 | 同上 |
| <a id="ch02-03276"></a>[ch02-03276](../../../lab/content-phase5-3-a1/data/act3.js#L19) | 指示 | @set inkMira | 同上 |
| <a id="ch02-03277"></a>[ch02-03277](../../../lab/content-phase5-3-a1/data/act3.js#L20) | 指示 | @word mira | 同上 |
| <a id="ch02-03798"></a>[ch02-03798](../../../lab/content-phase5-3-a1/data/act3.js#L21) | フィン / fin / think | ミラ。写す。……同じ字が どこかに 残ってたら、本に 返せるかな。 | 同上 |
| <a id="ch02-03799"></a>[ch02-03799](../../../lab/content-phase5-3-a1/data/act3.js#L22) | 指示 | @set paleAsk | 同上 |
| <a id="ch02-03800"></a>[ch02-03800](../../../lab/content-phase5-3-a1/data/act3.js#L30) | 惜しい時 | ……さし絵は、ランプ。その字とは、ちがうみたい。 | m1.near<br>惜しい結果のあと |
| <a id="ch02-03801"></a>[ch02-03801](../../../lab/content-phase5-3-a1/data/act3.js#L31) | 惜しい時 | 明るくは なった。……でも、字は うすいまま。同じ字、どこかに ないかな。 | 同上 |
| <a id="ch02-03868"></a>[ch02-03868](../../../lab/content-phase5-3-a1/data/act7.js#L13) | 調べる | 三つの星を仕上げる | m1.decision<br>star1 / star2 / star3 |
| <a id="ch02-03280"></a>[ch02-03280](../../../lab/content-phase5-3-a1/data/act3.js#L33) | ロッタ / lotta / brave | そのまま、そのまま！　針金で 高さを 合わせて……灯芯は これくらい。 | m1.outro<br>できたあと |
| <a id="ch02-00308"></a>[ch02-00308](../../../lab/content-phase5-3-a1/data/act3.js#L34) | 地の文 | 魔法が とけても、三つの星は 選んだとおり。市の飾りが できた。 | 同上 |
| <a id="ch02-03281"></a>[ch02-03281](../../../lab/content-phase5-3-a1/data/act3.js#L35) | ニルス / nils / happy | ……鍵、試しに行こう。あの窓まで、あと何階かな。 | 同上 |

<a id="q1"></a>

## q1　歌われなくなった歌　night2 / tw3

| ID・出典 | 区分／話者 | 原文・指示 | 呼出箇所・条件 |
|---|---|---|---|
| <a id="ch02-03282"></a>[ch02-03282](../../../lab/content-phase5-3-a1/data/act3.js#L39) | めあて | 段の順に 四つの鐘を 低くしよう | q1.goal |
| <a id="ch02-03283"></a>[ch02-03283](../../../lab/content-phase5-3-a1/data/act3.js#L44) | しるべ | 階段に沿って、左から 順番に 低く。 | q1.hints<br>一つめ |
| <a id="ch02-03284"></a>[ch02-03284](../../../lab/content-phase5-3-a1/data/act3.js#L44) | しるべ | 水が 多い鐘ほど、音が低い。足すか 減らすか。鐘を 入れ替えてもいい。 | q1.hints<br>二つめ |
| <a id="ch02-03285"></a>[ch02-03285](../../../lab/content-phase5-3-a1/data/act3.js#L44) | しるべ | 左から 水を 0、1、2、3 に。アクで一つ足し、ノン・アクで一つ減らす。 | q1.hints<br>三つめ |
| <a id="ch02-03286"></a>[ch02-03286](../../../lab/content-phase5-3-a1/data/act3.js#L39) | 道案内 | ロッタの鍵で 名の塔の三層へ | q1.go |
| <a id="ch02-03287"></a>[ch02-03287](../../../lab/content-phase5-3-a1/data/act3.js#L40) | 指示 | @se open | q1.intro<br>はじめ |
| <a id="ch02-03288"></a>[ch02-03288](../../../lab/content-phase5-3-a1/data/act3.js#L41) | ロッタ / lotta / happy | 四つめも ぴったり！　……あ、階段が 鐘に つながってる！ | 同上 |
| <a id="ch02-03289"></a>[ch02-03289](../../../lab/content-phase5-3-a1/data/act3.js#L42) | ニルス / nils / think | 四つ目までは、段が 上がるほど 印が厚い。五つ目だけ、すりきれてる。 | 同上 |
| <a id="ch02-03290"></a>[ch02-03290](../../../lab/content-phase5-3-a1/data/act3.js#L43) | フィン / fin / think | 同じ大きさの 鐘なのに、音の低さが ちがう。……中に、水が 入ってる？ | 同上 |
| <a id="ch02-03764"></a>[ch02-03764](../../../lab/content-phase5-3-a1/data/act3.js#L46) | 惜しい時 | あれ、鐘が 足りない！　影だけのところ、見える？ | q1.near<br>惜しい結果のあと |
| <a id="ch02-03291"></a>[ch02-03291](../../../lab/content-phase5-3-a1/data/act3.js#L46) | 惜しい時 | 凍ってると 鳴らないよ！ | 同上 |
| <a id="ch02-03292"></a>[ch02-03292](../../../lab/content-phase5-3-a1/data/act3.js#L46) | 惜しい時 | 耳で たどってみて。途中で 音が 高くなってるとこがある。 | 同上 |
| <a id="ch02-03293"></a>[ch02-03293](../../../lab/content-phase5-3-a1/data/act3.js#L47) | 指示 | @cue bells4 | q1.outro<br>できたあと |
| <a id="ch02-03294"></a>[ch02-03294](../../../lab/content-phase5-3-a1/data/act3.js#L48) | フィン / fin / wow | あの夜、スープを飲んだときの 歌だ！ | 同上 |
| <a id="ch02-03295"></a>[ch02-03295](../../../lab/content-phase5-3-a1/data/act3.js#L49) | 指示 | @cue lotta\_fifth | 同上 |
| <a id="ch02-03296"></a>[ch02-03296](../../../lab/content-phase5-3-a1/data/act3.js#L50) | ロッタ / lotta / happy | ……あれ、続きまで 歌えた。五つ目も 光ったよ。 | 同上 |
| <a id="ch02-03297"></a>[ch02-03297](../../../lab/content-phase5-3-a1/data/act3.js#L51) | 指示 | @set vitaOpen | 同上 |
| <a id="ch02-03298"></a>[ch02-03298](../../../lab/content-phase5-3-a1/data/act3.js#L52) | ニルス / nils / wow | 上！　つららに つかまってたのが、離れた！ | 同上 |
| <a id="ch02-03299"></a>[ch02-03299](../../../lab/content-phase5-3-a1/data/act3.js#L53) | めあて | コウモリを しずめよう | q1b.goal |

<a id="q2"></a>

## q2　灯りのない村　night2 / tw4

| ID・出典 | 区分／話者 | 原文・指示 | 呼出箇所・条件 |
|---|---|---|---|
| <a id="ch02-03300"></a>[ch02-03300](../../../lab/content-phase5-3-a1/data/act3.js#L55) | めあて | 九軒の窓に 灯りを　 | q2.goal<br>（進みぐあいで かわる） |
| <a id="ch02-03301"></a>[ch02-03301](../../../lab/content-phase5-3-a1/data/act3.js#L59) | しるべ | 家に油皿はない。紙の星に 借りたものは？ | q2.hints<br>一つめ |
| <a id="ch02-03302"></a>[ch02-03302](../../../lab/content-phase5-3-a1/data/act3.js#L59) | しるべ | 一軒ずつでも、「どこへ」の「まとめて」で 一度にでも。 | q2.hints<br>二つめ |
| <a id="ch02-03303"></a>[ch02-03303](../../../lab/content-phase5-3-a1/data/act3.js#L59) | しるべ | ろうそく → ミラ → 光を選ぶ。「まとめて」の条件を ノン・イグに。ルミも使える。 | q2.hints<br>三つめ |
| <a id="ch02-03304"></a>[ch02-03304](../../../lab/content-phase5-3-a1/data/act3.js#L55) | 道案内 | 階段の先、四層の村へ | q2.go |
| <a id="ch02-03305"></a>[ch02-03305](../../../lab/content-phase5-3-a1/data/act3.js#L56) | ロッタ / lotta / happy | 見て、机の上に 村がある！　わたし、あの赤い屋根の家がいい！ | q2.intro<br>はじめ |
| <a id="ch02-03306"></a>[ch02-03306](../../../lab/content-phase5-3-a1/data/act3.js#L57) | ニルス / nils / happy | ……じゃあ、ぼく、となり。 | 同上 |
| <a id="ch02-03307"></a>[ch02-03307](../../../lab/content-phase5-3-a1/data/act3.js#L58) | フィン / fin / think | 窓が暗いところで 道が切れてる。灯ってるのは、あの ろうそく 一本だけだ。 | 同上 |
| <a id="ch02-03308"></a>[ch02-03308](../../../lab/content-phase5-3-a1/data/act3.js#L61) | 指示 | @set village\_lit | q2.outro<br>できたあと |
| <a id="ch02-03309"></a>[ch02-03309](../../../lab/content-phase5-3-a1/data/act3.js#L62) | 指示 | @cue village\_lit | 同上 |
| <a id="ch02-03310"></a>[ch02-03310](../../../lab/content-phase5-3-a1/data/act3.js#L63) | 地の文 | 灯りが 道を走った。小さな窓のむこうに、湯気の立つ 食卓が 九つ。 | 同上 |
| <a id="ch02-03311"></a>[ch02-03311](../../../lab/content-phase5-3-a1/data/act3.js#L64) | ニルス / nils / think | どの家にも、だれも 座ってないいすが 一つ……。 | 同上 |
| <a id="ch02-03312"></a>[ch02-03312](../../../lab/content-phase5-3-a1/data/act3.js#L65) | ロッタ / lotta / wow | あっ、カラス！　光る字を つついてる！ | 同上 |

<a id="q3"></a>

## q3　光を集めるカラス　night2 / tw4

| ID・出典 | 区分／話者 | 原文・指示 | 呼出箇所・条件 |
|---|---|---|---|
| <a id="ch02-03313"></a>[ch02-03313](../../../lab/content-phase5-3-a1/data/act3.js#L68) | めあて | 光を集める カラスを 止めよう | q3.goal |
| <a id="ch02-03314"></a>[ch02-03314](../../../lab/content-phase5-3-a1/data/act3.js#L70) | めあて | 鏡にしかない 杖を 本物にしよう | q4.goal |
| <a id="ch02-03315"></a>[ch02-03315](../../../lab/content-phase5-3-a1/data/act3.js#L73) | しるべ | 魔法でできた 写しには 字がついている。 | q4.hints<br>一つめ |
| <a id="ch02-03316"></a>[ch02-03316](../../../lab/content-phase5-3-a1/data/act3.js#L73) | しるべ | ミラを打ち消すと、写しだけのものは どうなるだろう。 | q4.hints<br>二つめ |
| <a id="ch02-03317"></a>[ch02-03317](../../../lab/content-phase5-3-a1/data/act3.js#L73) | しるべ | 踊り場の鏡に ノン・ミラ。 | q4.hints<br>三つめ |
| <a id="ch02-03765"></a>[ch02-03765](../../../lab/content-phase5-3-a1/data/act3.js#L71) | 地の文 | カラスを追って 階段を上がると、踊り場に 古い鏡があった。 | q4.intro<br>はじめ |
| <a id="ch02-03318"></a>[ch02-03318](../../../lab/content-phase5-3-a1/data/act3.js#L72) | ニルス / nils / think | 鏡には 杖が立ってる。……こっちには 何もないのに。 | 同上 |
| <a id="ch02-03319"></a>[ch02-03319](../../../lab/content-phase5-3-a1/data/act3.js#L75) | 指示 | @cue staff\_real | q4.outro<br>できたあと |
| <a id="ch02-03320"></a>[ch02-03320](../../../lab/content-phase5-3-a1/data/act3.js#L76) | 指示 | @give kage | 同上 |
| <a id="ch02-03321"></a>[ch02-03321](../../../lab/content-phase5-3-a1/data/act3.js#L77) | フィン / fin / think | 星が彫ってある。先っぽが、ちょっと欠けてる。 | 同上 |
| <a id="ch02-03322"></a>[ch02-03322](../../../lab/content-phase5-3-a1/data/act3.js#L78) | 地の文 | 「冬至に、お客の間を あけます」 | 同上 |
| <a id="ch02-03323"></a>[ch02-03323](../../../lab/content-phase5-3-a1/data/act3.js#L79) | ロッタ / lotta / happy | 断面図に 書いておこう。冬至の前の日は、市に 星を届けに行く日！ | 同上 |
| <a id="ch02-03324"></a>[ch02-03324](../../../lab/content-phase5-3-a1/data/act3.js#L80) | 指示 | @set notice5 | 同上 |

<a id="e1"></a>

## e1　市のしたく　eve / town

| ID・出典 | 区分／話者 | 原文・指示 | 呼出箇所・条件 |
|---|---|---|---|
| <a id="ch02-03325"></a>[ch02-03325](../../../lab/content-phase5-3-a1/data/act4.js#L6) | めあて | 屋台に 星を飾ろう | e1.goal |
| <a id="ch02-03326"></a>[ch02-03326](../../../lab/content-phase5-3-a1/data/act4.js#L6) | 道案内 | 冬至の前日。星を ソルベリの町へ届けよう | e1.go |
| <a id="ch02-03327"></a>[ch02-03327](../../../lab/content-phase5-3-a1/data/act4.js#L7) | ロッタ / lotta / happy | そのまま持っててね。軒に ひっかけて……よしっ。明日の市は、ここが わたしたちの店じるし！ | e1.intro<br>はじめ |
| <a id="ch02-03328"></a>[ch02-03328](../../../lab/content-phase5-3-a1/data/act4.js#L8) | オーレ / lamper / happy | 道しるべも 見ておくかい？　明日は 西口へ 家族を迎えに 行くんだろう。 | 同上 |
| <a id="ch02-03329"></a>[ch02-03329](../../../lab/content-phase5-3-a1/data/act4.js#L9) | めあて | 西口の 道しるべを 覚えておこう | e1b.goal |
| <a id="ch02-03330"></a>[ch02-03330](../../../lab/content-phase5-3-a1/data/act4.js#L10) | オーレ / lamper / normal | 街道は ここで 曲がって、町へ 入る。氷の矢印 四つが、道しるべだよ。 | e1b.intro<br>はじめ |
| <a id="ch02-03331"></a>[ch02-03331](../../../lab/content-phase5-3-a1/data/act4.js#L11) | ニルス / nils / think | ……吹雪いたら、まっ白で 見えなくなりそう。 | 同上 |
| <a id="ch02-04079"></a>[ch02-04079](../../../lab/content-phase5-3-a1/data/act4.js#L12) | オーレ / lamper / calm | だから、そんな晩は わしが ランプを 持って 立つのさ。 | 同上 |
| <a id="ch02-03332"></a>[ch02-03332](../../../lab/content-phase5-3-a1/data/act4.js#L13) | 指示 | @cue letters | 同上 |
| <a id="ch02-03333"></a>[ch02-03333](../../../lab/content-phase5-3-a1/data/act4.js#L14) | 指示 | @set read\_marenletter | 同上 |
| <a id="ch02-03334"></a>[ch02-03334](../../../lab/content-phase5-3-a1/data/act4.js#L15) | フィン / fin / happy | 父さんの絵だ。赤い帆布の そり！　トナカイが 引いてる。 | 同上 |
| <a id="ch02-03335"></a>[ch02-03335](../../../lab/content-phase5-3-a1/data/act4.js#L16) | ニルス / nils / happy | 母さんのそりも、トナカイ。鈴が二つ。……明日の夕方、西口で会おう、だって。 | 同上 |
| <a id="ch02-03336"></a>[ch02-03336](../../../lab/content-phase5-3-a1/data/act4.js#L17) | めあて | 明日の当番を 確かめよう | e1c.goal |
| <a id="ch02-03338"></a>[ch02-03338](../../../lab/content-phase5-3-a1/data/act4.js#L18) | オーケ / pupilB / normal | あしたの 夜の当番、おれだからさ。市の片づけが 済んだら、寮の窓で 待ってるよ。 | e1c.intro<br>はじめ |
| <a id="ch02-04018"></a>[ch02-04018](../../../lab/content-phase5-3-a1/data/act4.js#L19) | フィン / fin / happy | じゃあ、あのランタン、窓辺に 置いとこう。 | 同上 |
| <a id="ch02-03339"></a>[ch02-03339](../../../lab/content-phase5-3-a1/data/act4.js#L20) | 地の文 | ロッタは 明日の荷物に、あの ふたつきの器を 入れた。 | 同上 |

<a id="j1"></a>

## j1　忘れられた約束　solstice / town

| ID・出典 | 区分／話者 | 原文・指示 | 呼出箇所・条件 |
|---|---|---|---|
| <a id="ch02-03340"></a>[ch02-03340](../../../lab/content-phase5-3-a1/data/act4.js#L23) | めあて | 冬至の市が 始まった！ | j1.goal |
| <a id="ch02-03341"></a>[ch02-03341](../../../lab/content-phase5-3-a1/data/act4.js#L24) | 地の文 | 冬至の昼。三つの星の下で、焼きたてのパンが どんどん 売れていく。 | j1.intro<br>はじめ |
| <a id="ch02-03802"></a>[ch02-03802](../../../lab/content-phase5-3-a1/data/act4.js#L25) | フィン / fin / wow | 学院のほう、見て。まだ 昼なのに、塔が 出てる。 | 同上 |
| <a id="ch02-03343"></a>[ch02-03343](../../../lab/content-phase5-3-a1/data/act4.js#L26) | ロッタ / lotta / brave | 今日だよ！　お客の間の戸が 開く日！ | 同上 |
| <a id="ch02-03803"></a>[ch02-03803](../../../lab/content-phase5-3-a1/data/act4.js#L27) | フィン / fin / happy | 家族が 着くまで、まだ 時間がある。先に のぞいてこよう。夕方には 西口で お迎えだ。 | 同上 |
| <a id="ch02-03344"></a>[ch02-03344](../../../lab/content-phase5-3-a1/data/act4.js#L28) | めあて | 紙を握っている 石の指を ほどこう | j1b.goal |
| <a id="ch02-03345"></a>[ch02-03345](../../../lab/content-phase5-3-a1/data/act4.js#L28) | 道案内 | お客の間へ。塔の五層が 開く日だ | j1b.go |
| <a id="ch02-03346"></a>[ch02-03346](../../../lab/content-phase5-3-a1/data/act4.js#L29) | 指示 | @cue halfpaper | j1b.intro<br>はじめ |
| <a id="ch02-03347"></a>[ch02-03347](../../../lab/content-phase5-3-a1/data/act4.js#L30) | ニルス / nils / think | 紙の端が出てる。「お客の間」……あの部屋の名前だ。 | 同上 |
| <a id="ch02-03348"></a>[ch02-03348](../../../lab/content-phase5-3-a1/data/act4.js#L31) | ロッタ / lotta / wow | 手が……！　右と左で、別々に 動くよ！ | 同上 |
| <a id="ch02-03349"></a>[ch02-03349](../../../lab/content-phase5-3-a1/data/act4.js#L33) | 地の文 | お客の間　帰ってくる人のために | j1b.outro<br>できたあと |
| <a id="ch02-03350"></a>[ch02-03350](../../../lab/content-phase5-3-a1/data/act4.js#L34) | 指示 | @se open | 同上 |
| <a id="ch02-03351"></a>[ch02-03351](../../../lab/content-phase5-3-a1/data/act4.js#L35) | 指示 | @cue blizzard | 同上 |
| <a id="ch02-03352"></a>[ch02-03352](../../../lab/content-phase5-3-a1/data/act4.js#L36) | 地の文 | よろい戸が開いた。夕方の街道に 吹雪。小さな灯りが 二つ、同じ道の上で 行ったり来たりしている。 | 同上 |
| <a id="ch02-03353"></a>[ch02-03353](../../../lab/content-phase5-3-a1/data/act4.js#L37) | フィン / fin / wow | 赤い帆布の そり。手綱を 持ってるの……父さん？ | 同上 |
| <a id="ch02-03354"></a>[ch02-03354](../../../lab/content-phase5-3-a1/data/act4.js#L38) | ニルス / nils / wow | 鈴が 二つ。……母さんだ。 | 同上 |
| <a id="ch02-03355"></a>[ch02-03355](../../../lab/content-phase5-3-a1/data/act4.js#L39) | ロッタ / lotta / brave | 二台とも 止まった！　道しるべが 雪で見えないんだ。西口へ行こう！ | 同上 |
| <a id="ch02-03356"></a>[ch02-03356](../../../lab/content-phase5-3-a1/data/act4.js#L40) | 地の文 | 塔をおりて、学院から町へ 続く 屋根つきの道を 走った。 | 同上 |

<a id="j2"></a>

## j2　灯りが、道になる夜　solstice / west

| ID・出典 | 区分／話者 | 原文・指示 | 呼出箇所・条件 |
|---|---|---|---|
| <a id="ch02-04080"></a>[ch02-04080](../../../lab/content-phase5-3-a1/data/act4.js#L43) | めあて | 街道の矢印を、吹雪の中でも 見えるように　 | j2.goal<br>（進みぐあいで かわる） |
| <a id="ch02-03360"></a>[ch02-03360](../../../lab/content-phase5-3-a1/data/act4.js#L49) | しるべ | 氷の矢印は 四つ。どれか一つでも 暗いと、そこで 道に 迷ってしまう。 | j2.hints<br>一つめ |
| <a id="ch02-04081"></a>[ch02-04081](../../../lab/content-phase5-3-a1/data/act4.js#L50) | しるべ | 火だと 氷が とける。オーレのランプは、熱くない光。模型の村を 思い出して。 | j2.hints<br>二つめ |
| <a id="ch02-03363"></a>[ch02-03363](../../../lab/content-phase5-3-a1/data/act4.js#L51) | しるべ | ランプ → ミラ → 光を選ぶ。「どこへ」は 矢印を 一つずつでも、「まとめて」の アクでも。ルミも使える。 | j2.hints<br>三つめ |
| <a id="ch02-04082"></a>[ch02-04082](../../../lab/content-phase5-3-a1/data/act4.js#L50) | しるべ | 影になった矢印は、ノン・ニルで もどそう。 | j2.hints<br>二つめ |
| <a id="ch02-04083"></a>[ch02-04083](../../../lab/content-phase5-3-a1/data/act4.js#L50) | しるべ | 光った矢印からも、次の矢印へ 光を 写せるよ。 | 同上 |
| <a id="ch02-03364"></a>[ch02-03364](../../../lab/content-phase5-3-a1/data/act4.js#L43) | 道案内 | 町の西口へ。家族の 帰り道を 照らそう | j2.go |
| <a id="ch02-04084"></a>[ch02-04084](../../../lab/content-phase5-3-a1/data/act4.js#L44) | オーレ / lamper / normal | 広場は こんなに 明るいのに……。街道の矢印が、四つとも 雪に まぎれちまった。 | j2.intro<br>はじめ |
| <a id="ch02-04085"></a>[ch02-04085](../../../lab/content-phase5-3-a1/data/act4.js#L45) | ニルス / nils / think | ……鈴の音。近づいて、また 遠くなる。 | 同上 |
| <a id="ch02-04086"></a>[ch02-04086](../../../lab/content-phase5-3-a1/data/act4.js#L46) | オーレ / lamper / normal | ランプは 守ったぞ。こいつの光が 使えるかい？ | 同上 |
| <a id="ch02-03366"></a>[ch02-03366](../../../lab/content-phase5-3-a1/data/act4.js#L47) | フィン / fin / think | 矢印が ぜんぶ 見えれば、父さんたちも、ニルスの母さんも 帰ってこられる。 | 同上 |
| <a id="ch02-04087"></a>[ch02-04087](../../../lab/content-phase5-3-a1/data/act4.js#L48) | ロッタ / lotta / brave | 模型の村の窓、ぜんぶ つけたもんね。今度は、ほんものの道だよ！ | 同上 |
| <a id="ch02-04088"></a>[ch02-04088](../../../lab/content-phase5-3-a1/data/act4.js#L53) | 地の文 | 四つの矢印が、雪の中に 一本の道を 描いた。 | j2.outro<br>できたあと |
| <a id="ch02-04089"></a>[ch02-04089](../../../lab/content-phase5-3-a1/data/act4.js#L54) | ニルス / nils / wow | ……鈴の音が、近づいてくる！ | 同上 |
| <a id="ch02-04090"></a>[ch02-04090](../../../lab/content-phase5-3-a1/data/act4.js#L55) | 指示 | @movie road 1 | 同上 |
| <a id="ch02-03368"></a>[ch02-03368](../../../lab/content-phase5-3-a1/data/act4.js#L56) | エイナル / einar / happy | フィン！　見えたぞ、おまえの灯り！ | 同上 |
| <a id="ch02-03367"></a>[ch02-03367](../../../lab/content-phase5-3-a1/data/act4.js#L57) | 指示 | @cue family | 同上 |
| <a id="ch02-04091"></a>[ch02-04091](../../../lab/content-phase5-3-a1/data/act4.js#L58) | 地の文 | 手綱を 置いて、父さんが そりから 飛び降りた。母さんの 両手が、フィンの頬の雪を ぬぐった。 | 同上 |
| <a id="ch02-03370"></a>[ch02-03370](../../../lab/content-phase5-3-a1/data/act4.js#L59) | 指示 | @cue maren\_run | 同上 |
| <a id="ch02-03371"></a>[ch02-03371](../../../lab/content-phase5-3-a1/data/act2.js#L41) | マーレン / maren / happy | ニルス！ | 同上 |
| <a id="ch02-03372"></a>[ch02-03372](../../../lab/content-phase5-3-a1/data/act4.js#L61) | ニルス / nils / happy | ……母さん。 | 同上 |
| <a id="ch02-03373"></a>[ch02-03373](../../../lab/content-phase5-3-a1/data/act4.js#L62) | オーレ / lamper / happy | 今年の灯り番は、ずいぶん 頼もしいなあ。 | 同上 |

<a id="j3"></a>

## j3　父さんと母さんに見せたい魔法　solstice / town

| ID・出典 | 区分／話者 | 原文・指示 | 呼出箇所・条件 |
|---|---|---|---|
| <a id="ch02-03374"></a>[ch02-03374](../../../lab/content-phase5-3-a1/data/act4.js#L65) | めあて | 家族に 見せたい魔法を 唱えよう | j3.goal |
| <a id="ch02-03375"></a>[ch02-03375](../../../lab/content-phase5-3-a1/data/act4.js#L70) | しるべ | 好きなものに、自分の好きな魔法を。 | j3.hints<br>一つめ |
| <a id="ch02-03376"></a>[ch02-03376](../../../lab/content-phase5-3-a1/data/act4.js#L70) | しるべ | 迷ったら 卓の小さな星を 使おう。 | j3.hints<br>二つめ |
| <a id="ch02-03377"></a>[ch02-03377](../../../lab/content-phase5-3-a1/data/act4.js#L70) | しるべ | ルフで 星を浮かせたり、ランプの光を ミラで 写したり。 | j3.hints<br>三つめ |
| <a id="ch02-03770"></a>[ch02-03770](../../../lab/content-phase5-3-a1/data/act4.js#L66) | 地の文 | 二台の そりを 連れて、市の星の下まで 戻ってきた。 | j3.intro<br>はじめ |
| <a id="ch02-03378"></a>[ch02-03378](../../../lab/content-phase5-3-a1/data/act4.js#L67) | ティルダ / tilda / happy | にいちゃーん！　じいちゃんと 席 とっといたよ！ | 同上 |
| <a id="ch02-03379"></a>[ch02-03379](../../../lab/content-phase5-3-a1/data/act4.js#L68) | エイナル / einar / happy | お、手に まめが できてる。船大工みたいな 手に なってきたな。 | 同上 |
| <a id="ch02-03380"></a>[ch02-03380](../../../lab/content-phase5-3-a1/data/act4.js#L69) | グレタ / greta / happy | 見せてくれるんでしょう？　学院で 覚えた魔法。 | 同上 |
| <a id="ch02-03381"></a>[ch02-03381](../../../lab/content-phase5-3-a1/data/act4.js#L72) | グレタ / greta / happy | 夏の終わりには、まさか この子の魔法を 見られるなんてねえ。 | j3.outro<br>できたあと |
| <a id="ch02-03382"></a>[ch02-03382](../../../lab/content-phase5-3-a1/data/act4.js#L73) | ティルダ / tilda / happy | パンが来た！　にいちゃん、十七歳 おめでとう！ | 同上 |
| <a id="ch02-03383"></a>[ch02-03383](../../../lab/content-phase5-3-a1/data/act4.js#L74) | グレタ / greta / happy | 帆の布で 縫ったの。高いところは、風が 冷たいでしょう。 | 同上 |
| <a id="ch02-03384"></a>[ch02-03384](../../../lab/content-phase5-3-a1/data/act4.js#L75) | 指示 | @give hofu | 同上 |
| <a id="ch02-03385"></a>[ch02-03385](../../../lab/content-phase5-3-a1/data/act4.js#L76) | マーレン / maren / happy | ニルスにも。ほら、今年は あなたの分も。 | 同上 |
| <a id="ch02-03386"></a>[ch02-03386](../../../lab/content-phase5-3-a1/data/act4.js#L77) | フィン / fin / wow | きみも、今日？ | 同上 |
| <a id="ch02-03387"></a>[ch02-03387](../../../lab/content-phase5-3-a1/data/act4.js#L78) | ニルス / nils / happy | ……じゃあ、半分こだね。 | 同上 |
| <a id="ch02-03388"></a>[ch02-03388](../../../lab/content-phase5-3-a1/data/act4.js#L79) | ロッタ / lotta / think | ねえ。あの空いてるいす……模型の村にも あったよね。 | 同上 |
| <a id="ch02-03389"></a>[ch02-03389](../../../lab/content-phase5-3-a1/data/act4.js#L80) | ヨルン / yorn / normal | 冬至の夜には、来られんかった人のぶんも 席をあけとくんじゃ。 | 同上 |
| <a id="ch02-03390"></a>[ch02-03390](../../../lab/content-phase5-3-a1/data/act4.js#L81) | ニルス / nils / think | ……上の人、今日も ひとりだ。 | 同上 |
| <a id="ch02-03391"></a>[ch02-03391](../../../lab/content-phase5-3-a1/data/act4.js#L82) | フィン / fin / brave | ぼくたちにも、できたね。灯り番。 | 同上 |
| <a id="ch02-03392"></a>[ch02-03392](../../../lab/content-phase5-3-a1/data/act4.js#L83) | ロッタ / lotta / happy | じゃ、今日は交代！　おばちゃん、この器に スープ、もう一杯！ | 同上 |
| <a id="ch02-03393"></a>[ch02-03393](../../../lab/content-phase5-3-a1/data/act4.js#L84) | フィン / fin / happy | オーケ、星を持って 寮に戻ったら、あの合図、頼むね。 | 同上 |
| <a id="ch02-04019"></a>[ch02-04019](../../../lab/content-phase5-3-a1/data/act4.js#L85) | オーケ / pupilB / happy | 今夜は、おれからか。 | 同上 |
| <a id="ch02-04020"></a>[ch02-04020](../../../lab/content-phase5-3-a1/data/act4.js#L86) | フィン / fin / brave | うん。ぼくたちが、塔の窓から 返すよ。 | 同上 |
| <a id="ch02-03394"></a>[ch02-03394](../../../lab/content-phase5-3-a1/data/act4.js#L87) | フィン / fin / normal | 父さん、母さん。今夜は 三人で、塔の窓にいる人に 会いに行くよ。 | 同上 |
| <a id="ch02-03395"></a>[ch02-03395](../../../lab/content-phase5-3-a1/data/act4.js#L88) | グレタ / greta / happy | じゃあ、朝、ここで 待ってる。みんなで じいちゃんの家に 帰ろう。 | 同上 |
| <a id="ch02-03396"></a>[ch02-03396](../../../lab/content-phase5-3-a1/data/act4.js#L89) | めあて | 中庭で ロッタか ニルスと 話して 塔へ | j3b.goal |
| <a id="ch02-03397"></a>[ch02-03397](../../../lab/content-phase5-3-a1/data/act4.js#L99) | しるべ | 町や学院で 支度してからでもいい。 | j3b.hints<br>一つめ |
| <a id="ch02-03398"></a>[ch02-03398](../../../lab/content-phase5-3-a1/data/act4.js#L99) | しるべ | 支度が できたら、中庭で 仲間に 声をかけよう。 | j3b.hints<br>二つめ |
| <a id="ch02-03399"></a>[ch02-03399](../../../lab/content-phase5-3-a1/data/act4.js#L99) | しるべ | ロッタか ニルスに 話しかけて「三人で塔へ」を えらぼう。 | j3b.hints<br>三つめ |
| <a id="ch02-03400"></a>[ch02-03400](../../../lab/content-phase5-3-a1/data/act4.js#L90) | 地の文 | 中庭で、校長が 古い紙を手に 待っていた。 | j3b.intro<br>はじめ |
| <a id="ch02-03401"></a>[ch02-03401](../../../lab/content-phase5-3-a1/data/act4.js#L91) | オーディル / odile / think | ……言いつけの続きが、やっと 読めた。「思い出せば、病ももどる」。 | 同上 |
| <a id="ch02-03804"></a>[ch02-03804](../../../lab/content-phase5-3-a1/data/act4.js#L92) | オーディル / odile / normal | なんの病か、何を 思い出すことなのか。そこは、どこにも 書いていない。……これを 聞いても、上るかい？ | 同上 |
| <a id="ch02-03403"></a>[ch02-03403](../../../lab/content-phase5-3-a1/data/act4.js#L93) | 地の文 | 三人は 立ち止まった。吹雪のむこうで、二台を見つけた あの窓が、今も光っている。 | 同上 |
| <a id="ch02-03805"></a>[ch02-03805](../../../lab/content-phase5-3-a1/data/act4.js#L94) | ロッタ / lotta / worry | ……こわいのは、こわいよ。でも あの人、こんな夜も ひとりで 灯りを 見てる。 | 同上 |
| <a id="ch02-03404"></a>[ch02-03404](../../../lab/content-phase5-3-a1/data/act4.js#L95) | フィン / fin / think | ここで 何があったのか、知ってるとしたら、あの人です。会って、聞いてみたい。 | 同上 |
| <a id="ch02-03405"></a>[ch02-03405](../../../lab/content-phase5-3-a1/data/act4.js#L96) | ニルス / nils / normal | それに、待ってる間くらい、ぼくたちが 代われる。 | 同上 |
| <a id="ch02-03806"></a>[ch02-03806](../../../lab/content-phase5-3-a1/data/act4.js#L97) | オーディル / odile / normal | なら、三人一緒に。だれかの 様子が 変わったら、すぐ 呼ぶんだよ。 | 同上 |
| <a id="ch02-03407"></a>[ch02-03407](../../../lab/content-phase5-3-a1/data/act4.js#L98) | 指示 | @set warned | 同上 |
| <a id="ch02-03869"></a>[ch02-03869](../../../lab/content-phase5-3-a1/data/act7.js#L14) | フィン / fin / normal | 二人とも、もう 塔へ 行けそう？ | j3b.decision<br>lotta / nils |
| <a id="ch02-03870"></a>[ch02-03870](../../../lab/content-phase5-3-a1/data/act7.js#L15) | 選択肢 | もう少し支度をする | 同上 |
| <a id="ch02-03871"></a>[ch02-03871](../../../lab/content-phase5-3-a1/data/act7.js#L15) | 選択肢 | 三人で塔へ | 同上 |

<a id="j4"></a>

## j4　名札帳の空欄　solstice / court

| ID・出典 | 区分／話者 | 原文・指示 | 呼出箇所・条件 |
|---|---|---|---|
| <a id="ch02-00552"></a>[ch02-00552](../../../lab/content-phase5-3-a1/data/act5.js#L6) | めあて | ニルスの姿を 戻そう | j4.goal |
| <a id="ch02-00553"></a>[ch02-00553](../../../lab/content-phase5-3-a1/data/act5.js#L18) | しるべ | 二歩の足跡。秋に結んだ 仲間の印は、消えてない。 | j4.hints<br>一つめ |
| <a id="ch02-03408"></a>[ch02-03408](../../../lab/content-phase5-3-a1/data/act5.js#L18) | しるべ | 「どれを」で 仲間の字と 隠れたものの字を 重ねよう。 | j4.hints<br>二つめ |
| <a id="ch02-03409"></a>[ch02-03409](../../../lab/content-phase5-3-a1/data/act5.js#L18) | しるべ | アミ・ニル → ノン・ニル。足跡の上に 直接かけてもいい。 | j4.hints<br>三つめ |
| <a id="ch02-03410"></a>[ch02-03410](../../../lab/content-phase5-3-a1/data/act5.js#L7) | フィン / fin / think | 上の人にも、名前を 書いてもらえるかな。 | j4.intro<br>はじめ |
| <a id="ch02-03411"></a>[ch02-03411](../../../lab/content-phase5-3-a1/data/act5.js#L8) | ロッタ / lotta / happy | あれ、ニルスの、まだだったね。今、書いてよ！ | 同上 |
| <a id="ch02-03789"></a>[ch02-03789](../../../lab/content-phase5-3-a1/data/act1.js#L137) | 指示 | @cue sleeve | 同上 |
| <a id="ch02-03771"></a>[ch02-03771](../../../lab/content-phase5-3-a1/data/act5.js#L10) | 地の文 | ペン先が 空欄の上で止まった。袖口から、指が 透けていく。 | 同上 |
| <a id="ch02-03772"></a>[ch02-03772](../../../lab/content-phase5-3-a1/data/act5.js#L11) | ニルス / nils / think | ……渡したら、あした、これ、だれのだっけって 聞かれるかも。 | 同上 |
| <a id="ch02-03413"></a>[ch02-03413](../../../lab/content-phase5-3-a1/data/act5.js#L12) | 指示 | @set hiding | 同上 |
| <a id="ch02-03414"></a>[ch02-03414](../../../lab/content-phase5-3-a1/data/act5.js#L13) | 指示 | @st nils hid 1 | 同上 |
| <a id="ch02-03790"></a>[ch02-03790](../../../lab/content-phase5-3-a1/data/act5.js#L14) | 指示 | @cue sleeveEnd | 同上 |
| <a id="ch02-03415"></a>[ch02-03415](../../../lab/content-phase5-3-a1/data/act5.js#L15) | 地の文 | 雪に 足跡が 二歩だけ。フィンの すぐとなりで 止まった。 | 同上 |
| <a id="ch02-03417"></a>[ch02-03417](../../../lab/content-phase5-3-a1/data/act5.js#L16) | ロッタ / lotta / sad | ……ごめん。急がせたね。 | 同上 |
| <a id="ch02-03418"></a>[ch02-03418](../../../lab/content-phase5-3-a1/data/act5.js#L17) | ニルス / nils / normal | ……ねえ。今、ぼくの札がなくても、ぼくのこと、見つけられる？ | 同上 |
| <a id="ch02-03419"></a>[ch02-03419](../../../lab/content-phase5-3-a1/data/act5.js#L20) | 惜しい時 | ……ここに いるよ。いつもと 同じとこ。 | j4.near<br>惜しい結果のあと |
| <a id="ch02-03420"></a>[ch02-03420](../../../lab/content-phase5-3-a1/data/act5.js#L21) | ロッタ / lotta / happy | 明日の朝、わたしが 一番に 呼ぶよ。 | j4.outro<br>できたあと |
| <a id="ch02-03421"></a>[ch02-03421](../../../lab/content-phase5-3-a1/data/act5.js#L22) | ニルス / nils / happy | ……毎朝、呼んでるよ。 | 同上 |
| <a id="ch02-03422"></a>[ch02-03422](../../../lab/content-phase5-3-a1/data/act5.js#L23) | ロッタ / lotta / laugh | じゃ、明日も！ | 同上 |
| <a id="ch02-03773"></a>[ch02-03773](../../../lab/content-phase5-3-a1/data/act5.js#L24) | ニルス / nils / happy | ……札がなくても、見つけてくれた。フィン、ペン、貸して。 | 同上 |
| <a id="ch02-00592"></a>[ch02-00592](../../../lab/content-phase5-3-a1/data/act5.js#L25) | 指示 | @cue nils\_tag | 同上 |
| <a id="ch02-00564"></a>[ch02-00564](../../../lab/content-phase5-3-a1/data/act5.js#L26) | 地の文 | ニルスが 自分で名前を書いて、空けてあった欄に とじた。 | 同上 |
| <a id="ch02-00599"></a>[ch02-00599](../../../lab/content-phase5-3-a1/data/act5.js#L27) | 指示 | @tag nils | 同上 |
| <a id="ch02-03423"></a>[ch02-03423](../../../lab/content-phase5-3-a1/data/act5.js#L28) | 指示 | @cue chest | 同上 |
| <a id="ch02-03424"></a>[ch02-03424](../../../lab/content-phase5-3-a1/data/act5.js#L29) | ニルス / nils / think | ……あの人にも、名前を呼んでくれる人、いるのかな。 | 同上 |

<a id="j5"></a>

## j5　だれも来ない部屋　solstice / tw5

| ID・出典 | 区分／話者 | 原文・指示 | 呼出箇所・条件 |
|---|---|---|---|
| <a id="ch02-00566"></a>[ch02-00566](../../../lab/content-phase5-3-a1/data/act5.js#L32) | めあて | 五層の中に 隠れている部屋を あらわそう | j5.goal |
| <a id="ch02-00567"></a>[ch02-00567](../../../lab/content-phase5-3-a1/data/act5.js#L35) | しるべ | まだ ここには 見えていないものがある。 | j5.hints<br>一つめ |
| <a id="ch02-00568"></a>[ch02-00568](../../../lab/content-phase5-3-a1/data/act5.js#L35) | しるべ | 壁の継ぎ目の 影を しらべよう。 | j5.hints<br>二つめ |
| <a id="ch02-00569"></a>[ch02-00569](../../../lab/content-phase5-3-a1/data/act5.js#L35) | しるべ | ニルで 選んで ノン・ニル。 | j5.hints<br>三つめ |
| <a id="ch02-00570"></a>[ch02-00570](../../../lab/content-phase5-3-a1/data/act5.js#L32) | 道案内 | 三人で 名の塔の五層へ もどろう | j5.go |
| <a id="ch02-00575"></a>[ch02-00575](../../../lab/content-phase5-3-a1/data/act5.js#L33) | フィン / fin / think | 「お客の間　帰ってくる人のために」。なのに、お茶の一つも ないね。 | j5.intro<br>はじめ |
| <a id="ch02-03425"></a>[ch02-03425](../../../lab/content-phase5-3-a1/data/act5.js#L34) | ニルス / nils / think | あの壁、継ぎ目のところ、影が 二重になってる。 | 同上 |
| <a id="ch02-00581"></a>[ch02-00581](../../../lab/content-phase5-3-a1/data/act5.js#L37) | 指示 | @cue room6 | j5.outro<br>できたあと |
| <a id="ch02-00583"></a>[ch02-00583](../../../lab/content-phase5-3-a1/data/act5.js#L38) | めあて | 来客帳に さわって 三人で 名前を 書こう | j5b.goal |
| <a id="ch02-00584"></a>[ch02-00584](../../../lab/content-phase5-3-a1/data/act5.js#L43) | しるべ | ぼくたちが、今日のお客だ。 | j5b.hints<br>一つめ |
| <a id="ch02-03426"></a>[ch02-03426](../../../lab/content-phase5-3-a1/data/act5.js#L43) | しるべ | 銀の留め金が ついた 帳面に、名前を 書くところが ある。 | j5b.hints<br>二つめ |
| <a id="ch02-03427"></a>[ch02-03427](../../../lab/content-phase5-3-a1/data/act5.js#L43) | しるべ | 「来客の帳面」に さわって「三人で署名する」を えらぼう。 | j5b.hints<br>三つめ |
| <a id="ch02-00586"></a>[ch02-00586](../../../lab/content-phase5-3-a1/data/act5.js#L39) | ロッタ / lotta / wow | いすが 七つ、茶わんが 七つ！　同じ部屋に 隠れてたんだ！ | j5b.intro<br>はじめ |
| <a id="ch02-03428"></a>[ch02-03428](../../../lab/content-phase5-3-a1/data/act5.js#L40) | 地の文 | 来客帳の最初のページ。六つの塔の印の下に、もう一行。 | 同上 |
| <a id="ch02-03429"></a>[ch02-03429](../../../lab/content-phase5-3-a1/data/act5.js#L41) | 地の文 | 名の塔　　帰り道の灯り　　　　名前　＿＿＿＿＿＿ | 同上 |
| <a id="ch02-00587"></a>[ch02-00587](../../../lab/content-phase5-3-a1/data/act5.js#L42) | フィン / fin / think | この欠けた星、杖と 同じだ。 | 同上 |
| <a id="ch02-03872"></a>[ch02-03872](../../../lab/content-phase5-3-a1/data/act7.js#L16) | 調べる | 三人で署名する | j5b.decision<br>guestbook |
| <a id="ch02-03430"></a>[ch02-03430](../../../lab/content-phase5-3-a1/data/act5.js#L45) | 指示 | @st guestbook signed 1 | j5b.outro<br>できたあと |
| <a id="ch02-03431"></a>[ch02-03431](../../../lab/content-phase5-3-a1/data/act5.js#L46) | 指示 | @cue clasp | 同上 |
| <a id="ch02-03432"></a>[ch02-03432](../../../lab/content-phase5-3-a1/data/act5.js#L47) | 地の文 | 三人が 名前を書いた。最後に ニルスが 札をかざすと、銀の留め金に 字と重なって 顔が映った。 | 同上 |
| <a id="ch02-03433"></a>[ch02-03433](../../../lab/content-phase5-3-a1/data/act2.js#L37) | 地の文 | ニルス。 | 同上 |
| <a id="ch02-03434"></a>[ch02-03434](../../../lab/content-phase5-3-a1/data/act5.js#L49) | ニルス / nils / happy | ……はい。 | 同上 |
| <a id="ch02-00600"></a>[ch02-00600](../../../lab/content-phase5-3-a1/data/act5.js#L50) | ロッタ / lotta / happy | 今度は、一度で 呼んだね。 | 同上 |
| <a id="ch02-03774"></a>[ch02-03774](../../../lab/content-phase5-3-a1/data/act5.js#L51) | フィン / fin / happy | 上の階に 灯りがもれたよ。スープ、あったかいうちに 届けよう。 | 同上 |

<a id="j6"></a>

## j6　大鏡　solstice / tw7

| ID・出典 | 区分／話者 | 原文・指示 | 呼出箇所・条件 |
|---|---|---|---|
| <a id="ch02-00603"></a>[ch02-00603](../../../lab/content-phase5-3-a1/data/act5.js#L54) | めあて | 大鏡が 写す番に 注意しよう | j6.goal |
| <a id="ch02-00607"></a>[ch02-00607](../../../lab/content-phase5-3-a1/data/act5.js#L54) | 道案内 | 頂上へ。七層の窓に スープを届けよう | j6.go |
| <a id="ch02-03435"></a>[ch02-03435](../../../lab/content-phase5-3-a1/data/act5.js#L55) | ニルス / nils / think | 鏡の中で、ぼくたちの 杖が 動いてる。一拍おくれて……！ | j6.intro<br>はじめ |
| <a id="ch02-03436"></a>[ch02-03436](../../../lab/content-phase5-3-a1/data/act5.js#L56) | フィン / fin / brave | 写す番に受けた魔法を、次に 返してくるんだ。 | 同上 |
| <a id="ch02-00618"></a>[ch02-00618](../../../lab/content-phase5-3-a1/data/act5.js#L58) | めあて | 大鏡に ニルスを 映そう | j6b.goal |
| <a id="ch02-00619"></a>[ch02-00619](../../../lab/content-phase5-3-a1/data/act5.js#L61) | しるべ | 来客帳に 顔が映ったのは、何を かざしたとき？ | j6b.hints<br>一つめ |
| <a id="ch02-00620"></a>[ch02-00620](../../../lab/content-phase5-3-a1/data/act5.js#L61) | しるべ | 今夜、ニルスが 自分で書いてくれたものが ある。 | j6b.hints<br>二つめ |
| <a id="ch02-00621"></a>[ch02-00621](../../../lab/content-phase5-3-a1/data/act5.js#L61) | しるべ | 名札帳の ニルス → ミラ → 名前 → 大鏡。 | j6b.hints<br>三つめ |
| <a id="ch02-03437"></a>[ch02-03437](../../../lab/content-phase5-3-a1/data/act5.js#L59) | 地の文 | 鏡にいるのは、フィンと ロッタだけ。縁に、来客帳と 同じ銀の留め金が 光った。 | j6b.intro<br>はじめ |
| <a id="ch02-03438"></a>[ch02-03438](../../../lab/content-phase5-3-a1/data/act5.js#L60) | ニルス / nils / normal | ……フィン。ぼくも、うつして。 | 同上 |
| <a id="ch02-03775"></a>[ch02-03775](../../../lab/content-phase5-3-a1/data/act5.js#L66) | 惜しい時 | 暗い鏡に ハートが浮かんだ。ニルスの顔は まだ見えない。 | j6b.near<br>惜しい結果のあと |
| <a id="ch02-03776"></a>[ch02-03776](../../../lab/content-phase5-3-a1/data/act5.js#L66) | 惜しい時 | 鏡に ハートが浮かんだ。映っているのは、まだ 二人だ。 | 同上 |
| <a id="ch02-03777"></a>[ch02-03777](../../../lab/content-phase5-3-a1/data/act5.js#L68) | 惜しい時 | ……気持ちは 写ったね。ぼくが 書いた字は、どこにあったっけ。 | 同上 |
| <a id="ch02-03778"></a>[ch02-03778](../../../lab/content-phase5-3-a1/data/act5.js#L69) | 惜しい時 | ……その子の名前、きれいだね。ぼくのも、そこに ある？ | 同上 |
| <a id="ch02-03779"></a>[ch02-03779](../../../lab/content-phase5-3-a1/data/act5.js#L70) | 惜しい時 | ……字は 写った。でも、来客帳に 書いたのは……。 | 同上 |
| <a id="ch02-03439"></a>[ch02-03439](../../../lab/content-phase5-3-a1/data/act5.js#L72) | 惜しい時 | ……それは、ぼくを 隠す字だね。 | 同上 |
| <a id="ch02-03440"></a>[ch02-03440](../../../lab/content-phase5-3-a1/data/act5.js#L72) | 惜しい時 | ……ぼくの字で、書いたほう。 | 同上 |
| <a id="ch02-00624"></a>[ch02-00624](../../../lab/content-phase5-3-a1/data/act5.js#L74) | 指示 | @cue mirror3 | j6b.outro<br>できたあと |
| <a id="ch02-00628"></a>[ch02-00628](../../../lab/content-phase5-3-a1/data/act5.js#L75) | ロッタ / lotta / laugh | あっはは！　ニルス、寝ぐせ！ | 同上 |
| <a id="ch02-03441"></a>[ch02-03441](../../../lab/content-phase5-3-a1/data/act5.js#L76) | 地の文 | 銀色の髪が ぴょんと はねている。三人が笑うと、鏡の中の三人も 笑った。奥に 窓が見えた。 | 同上 |

<a id="j7"></a>

## j7　影の人の、最初の冬　solstice / tw7

| ID・出典 | 区分／話者 | 原文・指示 | 呼出箇所・条件 |
|---|---|---|---|
| <a id="ch02-04021"></a>[ch02-04021](../../../lab/content-phase5-3-a1/data/act5.js#L79) | めあて | 窓辺の ランタンで オーケに 返事をしよう | j7.goal |
| <a id="ch02-04022"></a>[ch02-04022](../../../lab/content-phase5-3-a1/data/act7.js#L37) | しるべ | オーケが 見ているのは、こっちの窓だ。 | j7.hints<br>一つめ |
| <a id="ch02-04023"></a>[ch02-04023](../../../lab/content-phase5-3-a1/data/act7.js#L45) | しるべ | 道の灯りは そのまま。そばに 小さなランタンが あるよ。 | j7.hints<br>二つめ |
| <a id="ch02-04024"></a>[ch02-04024](../../../lab/content-phase5-3-a1/data/act7.js#L45) | しるべ | ランタンに ルフを かけて、窓の外を 見よう。 | j7.hints<br>三つめ |
| <a id="ch02-04025"></a>[ch02-04025](../../../lab/content-phase5-3-a1/data/act7.js#L45) | しるべ | 重さを 取るのに ルフ。もう一度 ルフで 浮かべよう。 | 同上 |
| <a id="ch02-04026"></a>[ch02-04026](../../../lab/content-phase5-3-a1/data/act7.js#L42) | しるべ | 窓辺の 小さなランタンに 灯りが いるね。 | j7.hints<br>二つめ |
| <a id="ch02-04027"></a>[ch02-04027](../../../lab/content-phase5-3-a1/data/act7.js#L41) | しるべ | ランタンに イグを かけよう。 | j7.hints<br>三つめ |
| <a id="ch02-04028"></a>[ch02-04028](../../../lab/content-phase5-3-a1/data/act7.js#L41) | しるべ | ランタンに イグを かけよう。　ルミの光でも いいよ。 | 同上 |
| <a id="ch02-04029"></a>[ch02-04029](../../../lab/content-phase5-3-a1/data/act7.js#L42) | しるべ | 浮かんでいても、暗いと 見えないよ。 | j7.hints<br>二つめ |
| <a id="ch02-04030"></a>[ch02-04030](../../../lab/content-phase5-3-a1/data/act7.js#L41) | しるべ | イグで かわかして、もう一度 イグ。 | j7.hints<br>三つめ |
| <a id="ch02-04031"></a>[ch02-04031](../../../lab/content-phase5-3-a1/data/act7.js#L41) | しるべ | イグで かわかして、もう一度 イグ。　ルミの光でも いいよ。 | 同上 |
| <a id="ch02-04032"></a>[ch02-04032](../../../lab/content-phase5-3-a1/data/act7.js#L41) | しるべ | イグで とかし、かわかしてから 火を つけよう。 | 同上 |
| <a id="ch02-04033"></a>[ch02-04033](../../../lab/content-phase5-3-a1/data/act7.js#L41) | しるべ | イグで とかし、かわかしてから 火を つけよう。　ルミの光でも いいよ。 | 同上 |
| <a id="ch02-04034"></a>[ch02-04034](../../../lab/content-phase5-3-a1/data/act7.js#L39) | しるべ | 窓辺には 影だけが 残っている。 | j7.hints<br>二つめ |
| <a id="ch02-04035"></a>[ch02-04035](../../../lab/content-phase5-3-a1/data/act7.js#L39) | しるべ | 影に ノン・ニルを かけて、ランタンを もどそう。 | j7.hints<br>三つめ |
| <a id="ch02-04036"></a>[ch02-04036](../../../lab/content-phase5-3-a1/data/act5.js#L80) | 指示 | @cue waitingWindow | j7.intro<br>はじめ |
| <a id="ch02-03447"></a>[ch02-03447](../../../lab/content-phase5-3-a1/data/act5.js#L81) | 地の文 | 欠けた星の 留め金が光った。窓の そばに、女の人の影が 立っていた。 | 同上 |
| <a id="ch02-03448"></a>[ch02-03448](../../../lab/content-phase5-3-a1/data/act5.js#L83) | 地の文 | 荷物の中でも 星が光った。フィンは 影ぼうしの杖を 取り出した。 | j7.intro<br>はじめ　もし !staffWorn |
| <a id="ch02-03449"></a>[ch02-03449](../../../lab/content-phase5-3-a1/data/act5.js#L85) | 女性 / kagebito / normal | あら。わたしの杖。……まだ、折れてない？ | j7.intro<br>はじめ |
| <a id="ch02-03450"></a>[ch02-03450](../../../lab/content-phase5-3-a1/data/act5.js#L86) | フィン / fin / think | ……お返ししますか？ | 同上 |
| <a id="ch02-03451"></a>[ch02-03451](../../../lab/content-phase5-3-a1/data/act5.js#L87) | 女性 / kagebito / happy | ううん。まだ、あなたが 使っていて。 | 同上 |
| <a id="ch02-03452"></a>[ch02-03452](../../../lab/content-phase5-3-a1/data/act5.js#L88) | フィン / fin / think | この学院を 建てたのは、七人だったんですか。 | 同上 |
| <a id="ch02-03453"></a>[ch02-03453](../../../lab/content-phase5-3-a1/data/act5.js#L89) | 女性 / kagebito / normal | ええ。六人が、あの六つの塔を 建てて。わたしが、ここを。 | 同上 |
| <a id="ch02-03454"></a>[ch02-03454](../../../lab/content-phase5-3-a1/data/act5.js#L90) | 指示 | @set master | 同上 |
| <a id="ch02-04103"></a>[ch02-04103](../../../lab/content-phase5-3-a1/data/act5.js#L91) | 指示 | @movie founders 5 | 同上 |
| <a id="ch02-03455"></a>[ch02-03455](../../../lab/content-phase5-3-a1/data/act5.js#L92) | 名の塔の主 / kagebito / normal | 学院ができた年の 冬ね。七人で、あそこまで 雪かきに行ったの。 | 同上 |
| <a id="ch02-03456"></a>[ch02-03456](../../../lab/content-phase5-3-a1/data/act5.js#L93) | 名の塔の主 / kagebito / happy | 帰りに吹雪いて、六人とも 道に迷った。自分で建てた学校が、見つからないのよ。 | 同上 |
| <a id="ch02-00643"></a>[ch02-00643](../../../lab/content-phase5-3-a1/data/act5.js#L94) | ロッタ / lotta / wow | 六人とも！？ | 同上 |
| <a id="ch02-03457"></a>[ch02-03457](../../../lab/content-phase5-3-a1/data/act5.js#L95) | 名の塔の主 / kagebito / happy | ふふ。わたしは 先に帰ってたから、この窓に ランプを置いたの。そしたらね……。 | 同上 |
| <a id="ch02-03458"></a>[ch02-03458](../../../lab/content-phase5-3-a1/data/act5.js#L96) | 名の塔の主 / kagebito / normal | 雪の中から、灯りが六つ、ひとつずつ、こっちへ 曲がってきたの。 | 同上 |
| <a id="ch02-03459"></a>[ch02-03459](../../../lab/content-phase5-3-a1/data/act5.js#L97) | フィン / fin / think | ……父さんと、ニルスの母さんの そりみたいに。 | 同上 |
| <a id="ch02-03460"></a>[ch02-03460](../../../lab/content-phase5-3-a1/data/act5.js#L98) | 名の塔の主 / kagebito / normal | それから何年かはね。最後のひとりが帰ったら、灯りを消して、わたしも 食堂に行ったわ。 | 同上 |
| <a id="ch02-00644"></a>[ch02-00644](../../../lab/content-phase5-3-a1/data/act5.js#L99) | ニルス / nils / think | ……今は？ | 同上 |
| <a id="ch02-03461"></a>[ch02-03461](../../../lab/content-phase5-3-a1/data/act5.js#L100) | 名の塔の主 / kagebito / normal | 三百年ほど前、わたしの名前も、この塔も 隠れたの。ここに残ったのは、この影だけ。 | 同上 |
| <a id="ch02-03462"></a>[ch02-03462](../../../lab/content-phase5-3-a1/data/act5.js#L101) | 名の塔の主 / kagebito / normal | まだ、帰ってきていない人たちがいるの。いつ帰るか、わからないでしょう？ | 同上 |
| <a id="ch02-03463"></a>[ch02-03463](../../../lab/content-phase5-3-a1/data/act5.js#L102) | フィン / fin / think | ……だから、毎晩。 | 同上 |
| <a id="ch02-03464"></a>[ch02-03464](../../../lab/content-phase5-3-a1/data/act5.js#L103) | 名の塔の主 / kagebito / happy | うん。もし、それが今夜だったら、困るもの。 | 同上 |
| <a id="ch02-03465"></a>[ch02-03465](../../../lab/content-phase5-3-a1/data/act5.js#L104) | フィン / fin / think | どうして、名前まで 隠れたんですか？　学院に、「思い出せば、病ももどる」って 言いつけが……。 | 同上 |
| <a id="ch02-03466"></a>[ch02-03466](../../../lab/content-phase5-3-a1/data/act5.js#L105) | 名の塔の主 / kagebito / normal | ……そこは、まだ、うまく 言えないの。 | 同上 |
| <a id="ch02-03467"></a>[ch02-03467](../../../lab/content-phase5-3-a1/data/act5.js#L106) | 地の文 | 名前を 言おうとする唇が動いた。音が出ない。紙にも 何も残らない。フィンは 名札帳を そっと閉じた。 | 同上 |
| <a id="ch02-04037"></a>[ch02-04037](../../../lab/content-phase5-3-a1/data/act5.js#L107) | ニルス / nils / wow | ……あっ。 | 同上 |
| <a id="ch02-04038"></a>[ch02-04038](../../../lab/content-phase5-3-a1/data/act5.js#L108) | ロッタ / lotta / think | どうしたの？ | 同上 |
| <a id="ch02-03468"></a>[ch02-03468](../../../lab/content-phase5-3-a1/data/act5.js#L109) | ニルス / nils / normal | 寮の窓。見て。 | 同上 |
| <a id="ch02-04039"></a>[ch02-04039](../../../lab/content-phase5-3-a1/data/act5.js#L110) | 指示 | @cue dormCall | 同上 |
| <a id="ch02-04040"></a>[ch02-04040](../../../lab/content-phase5-3-a1/data/act5.js#L111) | フィン / fin / happy | ……オーケだ。 | 同上 |
| <a id="ch02-03469"></a>[ch02-03469](../../../lab/content-phase5-3-a1/data/act5.js#L112) | 名の塔の主 / kagebito / happy | あの晩、わたしが お返事に使ったのは、こっちの 小さなランタンよ。 | 同上 |
| <a id="ch02-04041"></a>[ch02-04041](../../../lab/content-phase5-3-a1/data/act5.js#L113) | フィン / fin / brave | ……今度は、ぼくが。 | 同上 |
| <a id="ch02-03475"></a>[ch02-03475](../../../lab/content-phase5-3-a1/data/act5.js#L115) | 指示 | @set answered | j7.outro<br>できたあと |
| <a id="ch02-04042"></a>[ch02-04042](../../../lab/content-phase5-3-a1/data/act5.js#L116) | 指示 | @cue waveWindow | 同上 |
| <a id="ch02-04043"></a>[ch02-04043](../../../lab/content-phase5-3-a1/data/act5.js#L117) | ロッタ / lotta / happy | おーーーーい！　ここにいるよー！ | 同上 |
| <a id="ch02-04044"></a>[ch02-04044](../../../lab/content-phase5-3-a1/data/act5.js#L118) | 指示 | @cue dormJoy | 同上 |
| <a id="ch02-04045"></a>[ch02-04045](../../../lab/content-phase5-3-a1/data/act5.js#L119) | ニルス / nils / happy | ……あんなに、何回も。 | 同上 |
| <a id="ch02-04046"></a>[ch02-04046](../../../lab/content-phase5-3-a1/data/act5.js#L120) | 名の塔の主 / kagebito / happy | ふふ。……わたしも、もう一度 上げてくれたとき、ああしたかったわ。 | 同上 |
| <a id="ch02-03476"></a>[ch02-03476](../../../lab/content-phase5-3-a1/data/act5.js#L121) | 指示 | @cue wick | 同上 |
| <a id="ch02-00650"></a>[ch02-00650](../../../lab/content-phase5-3-a1/data/act5.js#L122) | めあて | 今夜は 三人が 灯り番 | j7b.goal |
| <a id="ch02-03477"></a>[ch02-03477](../../../lab/content-phase5-3-a1/data/act5.js#L123) | フィン / fin / normal | 校長先生が、何か、足りないものは ありませんか、って。 | j7b.intro<br>はじめ |
| <a id="ch02-03478"></a>[ch02-03478](../../../lab/content-phase5-3-a1/data/act5.js#L124) | 名の塔の主 / kagebito / happy | そうねえ。……話し相手を、三人。 | 同上 |
| <a id="ch02-03479"></a>[ch02-03479](../../../lab/content-phase5-3-a1/data/act5.js#L125) | 指示 | @cue shift | 同上 |
| <a id="ch02-03480"></a>[ch02-03480](../../../lab/content-phase5-3-a1/data/act5.js#L126) | 地の文 | ロッタが ふたを取り、ニルスが いすを引いた。フィンは 窓に立った。スープの湯気が、背もたれの 影を通り抜ける。 | 同上 |
| <a id="ch02-03481"></a>[ch02-03481](../../../lab/content-phase5-3-a1/data/act5.js#L127) | 名の塔の主 / kagebito / normal | ……あったかい。 | 同上 |
| <a id="ch02-03482"></a>[ch02-03482](../../../lab/content-phase5-3-a1/data/act5.js#L128) | ロッタ / lotta / wow | まだ、ひとくちも 飲んでないよ？ | 同上 |
| <a id="ch02-03483"></a>[ch02-03483](../../../lab/content-phase5-3-a1/data/act5.js#L129) | 名の塔の主 / kagebito / happy | うん。……こっちを向いて 座ると、みんなの顔が 見えるのね。 | 同上 |
| <a id="ch02-00666"></a>[ch02-00666](../../../lab/content-phase5-3-a1/data/act5.js#L130) | 指示 | @set dawn | 同上 |
| <a id="ch02-03484"></a>[ch02-03484](../../../lab/content-phase5-3-a1/data/act5.js#L131) | 指示 | @cue sunrise | 同上 |
| <a id="ch02-03485"></a>[ch02-03485](../../../lab/content-phase5-3-a1/data/act5.js#L132) | ニルス / nils / normal | ……つぎ、ぼくの番だから。 | 同上 |
| <a id="ch02-03486"></a>[ch02-03486](../../../lab/content-phase5-3-a1/data/act5.js#L133) | 地の文 | 夜が明けるまで 三人で交代した。窓の大きな灯りは、一度も 消えなかった。 | 同上 |
| <a id="ch02-03487"></a>[ch02-03487](../../../lab/content-phase5-3-a1/data/act5.js#L134) | フィン / fin / happy | いす、ここに 置いていきます。また、来てもいいですか？ | 同上 |
| <a id="ch02-03488"></a>[ch02-03488](../../../lab/content-phase5-3-a1/data/act5.js#L135) | 名の塔の主 / kagebito / happy | ……あしたも、窓、見てるから。 | 同上 |

<a id="y1"></a>

## y1　ミルデ村から、雪どけまで　morrow / town

| ID・出典 | 区分／話者 | 原文・指示 | 呼出箇所・条件 |
|---|---|---|---|
| <a id="ch02-00671"></a>[ch02-00671](../../../lab/content-phase5-3-a1/data/act6.js#L7) | めあて | 店先で 家族と合流しよう | y1.goal |
| <a id="ch02-03489"></a>[ch02-03489](../../../lab/content-phase5-3-a1/data/act6.js#L8) | グレタ / greta / happy | 灯り番さん、よく がんばったね。 | y1.intro<br>はじめ |
| <a id="ch02-03490"></a>[ch02-03490](../../../lab/content-phase5-3-a1/data/act6.js#L9) | ティルダ / tilda / happy | にいちゃん、早く！　じいちゃんちまで いっしょに 帰ろ！ | 同上 |
| <a id="ch02-03491"></a>[ch02-03491](../../../lab/content-phase5-3-a1/data/act6.js#L10) | めあて | 学院へ 戻るときは 家で 家族と 話そう | y2.goal |
| <a id="ch02-03492"></a>[ch02-03492](../../../lab/content-phase5-3-a1/data/act6.js#L15) | しるべ | 家での 手伝いは、あとでもいい。 | y2.hints<br>一つめ |
| <a id="ch02-03493"></a>[ch02-03493](../../../lab/content-phase5-3-a1/data/act6.js#L15) | しるべ | かごの中に、じいちゃんが 知っているものが あるかも。 | y2.hints<br>二つめ |
| <a id="ch02-03494"></a>[ch02-03494](../../../lab/content-phase5-3-a1/data/act6.js#L15) | しるべ | 父さん、母さん、じいちゃん、ティルダ。家で だれか一人に 話しかけて「学院へ戻る」を えらぼう。 | y2.hints<br>三つめ |
| <a id="ch02-03495"></a>[ch02-03495](../../../lab/content-phase5-3-a1/data/act6.js#L11) | 地の文 | ミルデ村。先に 玄関の鍵を開けた じいちゃんが、ふりむいた。 | y2.intro<br>はじめ |
| <a id="ch02-03496"></a>[ch02-03496](../../../lab/content-phase5-3-a1/data/act6.js#L12) | ヨルン / yorn / normal | ……お……。 | 同上 |
| <a id="ch02-03497"></a>[ch02-03497](../../../lab/content-phase5-3-a1/data/act6.js#L13) | ヨルン / yorn / happy | ……よく、帰ってきたなあ。 | 同上 |
| <a id="ch02-03498"></a>[ch02-03498](../../../lab/content-phase5-3-a1/data/act6.js#L14) | ティルダ / tilda / happy | 鍋にも 戸棚にも ちゃんと 書いたよ。じいちゃん、忘れたって これなら 探せるでしょ？ | 同上 |
| <a id="ch02-03873"></a>[ch02-03873](../../../lab/content-phase5-3-a1/data/act7.js#L17) | フィン / fin / normal | そろそろ 学院へ 戻ろうかな。 | y2.decision<br>einar / greta / yorn / tilda |
| <a id="ch02-03874"></a>[ch02-03874](../../../lab/content-phase5-3-a1/data/act7.js#L18) | 選択肢 | もう少し家族と話す | 同上 |
| <a id="ch02-03875"></a>[ch02-03875](../../../lab/content-phase5-3-a1/data/act7.js#L18) | 選択肢 | 学院へ戻る | 同上 |
| <a id="ch02-03499"></a>[ch02-03499](../../../lab/content-phase5-3-a1/data/act6.js#L17) | 地の文 | 港へ戻る朝。父さんと 母さんが 名前を書いてくれた。 | y2.outro<br>できたあと |
| <a id="ch02-00744"></a>[ch02-00744](../../../lab/content-phase5-3-a1/data/act6.js#L18) | 指示 | @tag einar | 同上 |
| <a id="ch02-00746"></a>[ch02-00746](../../../lab/content-phase5-3-a1/data/act6.js#L19) | 指示 | @tag greta | 同上 |
| <a id="ch02-03500"></a>[ch02-03500](../../../lab/content-phase5-3-a1/data/act6.js#L20) | エイナル / einar / happy | 今度は その手で、どんな魔法を 見せてくれるかな。 | 同上 |
| <a id="ch02-03876"></a>[ch02-03876](../../../lab/content-phase5-3-a1/data/act6.js#L21) | めあて | 談話室の暖炉で 昼まで休むか、最後の登校日へ | x1.goal<br>（進みぐあいで かわる） |
| <a id="ch02-03877"></a>[ch02-03877](../../../lab/content-phase5-3-a1/data/act6.js#L21) | めあて | 談話室の暖炉で 夜まで休むか、最後の登校日へ | 同上 |
| <a id="ch02-03502"></a>[ch02-03502](../../../lab/content-phase5-3-a1/data/act6.js#L27) | しるべ | 昼の中庭も、夜の塔の窓も 訪ねられるよ。 | x1.hints<br>一つめ |
| <a id="ch02-03503"></a>[ch02-03503](../../../lab/content-phase5-3-a1/data/act6.js#L27) | しるべ | 昼と夜を 行き来するなら、談話室の暖炉で 休もう。 | x1.hints<br>二つめ |
| <a id="ch02-03504"></a>[ch02-03504](../../../lab/content-phase5-3-a1/data/act6.js#L27) | しるべ | 寄り道を 終えたら、談話室の暖炉に さわって「春休み前の最後の登校日へ」を えらぼう。 | x1.hints<br>三つめ |
| <a id="ch02-04047"></a>[ch02-04047](../../../lab/content-phase5-3-a1/data/act6.js#L22) | 指示 | @cue waitingWindow | x1.intro<br>はじめ |
| <a id="ch02-03505"></a>[ch02-03505](../../../lab/content-phase5-3-a1/data/act6.js#L23) | 地の文 | 三人が 学院に戻った夜。談話室には、あの 三つの星。 | 同上 |
| <a id="ch02-04048"></a>[ch02-04048](../../../lab/content-phase5-3-a1/data/act6.js#L24) | オーケ / pupilB / happy | ほら、見てろよ。 | 同上 |
| <a id="ch02-04049"></a>[ch02-04049](../../../lab/content-phase5-3-a1/data/act6.js#L25) | 指示 | @cue welcomeLight | 同上 |
| <a id="ch02-03507"></a>[ch02-03507](../../../lab/content-phase5-3-a1/data/act6.js#L26) | オーケ / pupilB / happy | ……きょうも、いるな。 | 同上 |
| <a id="ch02-03878"></a>[ch02-03878](../../../lab/content-phase5-3-a1/data/act7.js#L20) | 調べる | 春休み前の最後の登校日へ | x1.decision<br>fireplace |
| <a id="ch02-03879"></a>[ch02-03879](../../../lab/content-phase5-3-a1/data/act7.js#L19) | フィン / fin / normal | 暖炉の前で 過ごせるのも あと少し。最後の点呼の 前の晩まで 進める？ | 同上 |
| <a id="ch02-03880"></a>[ch02-03880](../../../lab/content-phase5-3-a1/data/act7.js#L20) | 選択肢 | 自由時間を続ける | 同上 |
| <a id="ch02-03881"></a>[ch02-03881](../../../lab/content-phase5-3-a1/data/act7.js#L20) | 選択肢 | 進む | 同上 |
| <a id="ch02-03508"></a>[ch02-03508](../../../lab/content-phase5-3-a1/data/act6.js#L29) | めあて | オーケと 話して 名札帳から お手本を えらぼう | x1b.goal |
| <a id="ch02-03509"></a>[ch02-03509](../../../lab/content-phase5-3-a1/data/act6.js#L34) | しるべ | オーケが ペンを 差し出している。 | x1b.hints<br>一つめ |
| <a id="ch02-03510"></a>[ch02-03510](../../../lab/content-phase5-3-a1/data/act6.js#L34) | しるべ | 名札帳の 一枚目。オーケが 自分で書いた 名前が ある。 | x1b.hints<br>二つめ |
| <a id="ch02-03511"></a>[ch02-03511](../../../lab/content-phase5-3-a1/data/act6.js#L34) | しるべ | オーケに 話しかけて「ペンを 受け取る」。名札帳から オーケの札を えらんで、腕に 名前を 書こう。 | x1b.hints<br>三つめ |
| <a id="ch02-03512"></a>[ch02-03512](../../../lab/content-phase5-3-a1/data/act6.js#L30) | 地の文 | 雪がゆるんで、軒から しずくが 落ちる。最後の点呼の前夜。 | x1b.intro<br>はじめ |
| <a id="ch02-03808"></a>[ch02-03808](../../../lab/content-phase5-3-a1/data/act6.js#L31) | オーケ / pupilB / normal | このごろ、書いても 朝までに 消えてさ。点呼で 手を上げても、なんて 返事するのか、読めないんだ。 | 同上 |
| <a id="ch02-03809"></a>[ch02-03809](../../../lab/content-phase5-3-a1/data/act6.js#L32) | オーケ / pupilB / normal | 今日は、おまえが 書いてくれよ。おまえの字なら、消えなさそうだから。 | 同上 |
| <a id="ch02-03810"></a>[ch02-03810](../../../lab/content-phase5-3-a1/data/act6.js#L33) | フィン / fin / normal | ……じゃあ、お手本は きみの札だ。いちばん はじめに もらったやつ。 | 同上 |
| <a id="ch02-03882"></a>[ch02-03882](../../../lab/content-phase5-3-a1/data/act7.js#L21) | オーケ / pupilB / normal | ……なあ、フィン。ペン、ここに あるぞ。 | x1b.decision<br>pupilB |
| <a id="ch02-03883"></a>[ch02-03883](../../../lab/content-phase5-3-a1/data/act7.js#L22) | 選択肢 | もう少し話す | 同上 |
| <a id="ch02-03884"></a>[ch02-03884](../../../lab/content-phase5-3-a1/data/act7.js#L22) | 選択肢 | ペンを 受け取る | 同上 |
| <a id="ch02-03514"></a>[ch02-03514](../../../lab/content-phase5-3-a1/data/act6.js#L35) | 指示 | @cue writeArm | x1b.outro<br>できたあと |
| <a id="ch02-03811"></a>[ch02-03811](../../../lab/content-phase5-3-a1/data/act6.js#L36) | オーケ / pupilB / happy | おー、くっきり。朝は これ 読んで、いちばんに 返事するよ。 | 同上 |
| <a id="ch02-03515"></a>[ch02-03515](../../../lab/content-phase5-3-a1/data/act6.js#L37) | フィン / fin / happy | 最後の線、きみの札みたいに、手首まで。……おやすみ、オーケ。 | 同上 |

<a id="x2"></a>

## x2　点呼　spring / class

| ID・出典 | 区分／話者 | 原文・指示 | 呼出箇所・条件 |
|---|---|---|---|
| <a id="ch02-03516"></a>[ch02-03516](../../../lab/content-phase5-3-a1/data/act6.js#L40) | めあて | 名札帳の 一枚目で オーケを 呼ぼう | x2.goal |
| <a id="ch02-03517"></a>[ch02-03517](../../../lab/content-phase5-3-a1/data/act6.js#L57) | しるべ | 毛布の下にいたとき、どうやって 呼んだっけ。 | x2.hints<br>一つめ |
| <a id="ch02-03518"></a>[ch02-03518](../../../lab/content-phase5-3-a1/data/act6.js#L57) | しるべ | 最後の線が 紙の端までのびた、あの札。 | x2.hints<br>二つめ |
| <a id="ch02-03519"></a>[ch02-03519](../../../lab/content-phase5-3-a1/data/act6.js#L57) | しるべ | 名札帳の オーケを選んで、好きな言葉を 一度 唱えよう。 | x2.hints<br>三つめ |
| <a id="ch02-03520"></a>[ch02-03520](../../../lab/content-phase5-3-a1/data/act6.js#L41) | 地の文 | 朝。先生が 出席簿をめくった。重なった二枚の間から、いちばん上の名前が のぞいた。 | x2.intro<br>はじめ |
| <a id="ch02-03521"></a>[ch02-03521](../../../lab/content-phase5-3-a1/data/act6.js#L42) | アクセル / axel / brave | 先生。……ニルスが、まだだ。 | 同上 |
| <a id="ch02-03522"></a>[ch02-03522](../../../lab/content-phase5-3-a1/data/act6.js#L43) | リヴ / pupilA / brave | そうですよ！ | 同上 |
| <a id="ch02-03523"></a>[ch02-03523](../../../lab/content-phase5-3-a1/data/act6.js#L44) | ロッタ / lotta / happy | ニルスー！ | 同上 |
| <a id="ch02-03524"></a>[ch02-03524](../../../lab/content-phase5-3-a1/data/act6.js#L45) | モルテン / morten / happy | うん。次のページの、いちばん上だよ。 | 同上 |
| <a id="ch02-03525"></a>[ch02-03525](../../../lab/content-phase5-3-a1/data/act6.js#L46) | モルテン / morten / normal | ニルス君。 | 同上 |
| <a id="ch02-03526"></a>[ch02-03526](../../../lab/content-phase5-3-a1/data/act6.js#L47) | ニルス / nils / happy | はい！ | 同上 |
| <a id="ch02-03527"></a>[ch02-03527](../../../lab/content-phase5-3-a1/data/act6.js#L48) | 地の文 | 教室の いちばん後ろまで、届く声だった。 | 同上 |
| <a id="ch02-03528"></a>[ch02-03528](../../../lab/content-phase5-3-a1/data/act6.js#L49) | モルテン / morten / normal | オーケ君。 | 同上 |
| <a id="ch02-03529"></a>[ch02-03529](../../../lab/content-phase5-3-a1/data/act6.js#L50) | リヴ / pupilA / normal | もう。また 寝て……。 | 同上 |
| <a id="ch02-03530"></a>[ch02-03530](../../../lab/content-phase5-3-a1/data/act6.js#L51) | 指示 | @cue awake | 同上 |
| <a id="ch02-03531"></a>[ch02-03531](../../../lab/content-phase5-3-a1/data/act6.js#L52) | 地の文 | リヴが 肩をゆすった。目は、開いている。 | 同上 |
| <a id="ch02-03851"></a>[ch02-03851](../../../lab/content-phase5-3-a1/data/act6.js#L53) | 指示 | @cue bareArm | 同上 |
| <a id="ch02-03812"></a>[ch02-03812](../../../lab/content-phase5-3-a1/data/act6.js#L54) | 地の文 | オーケは、自分の腕を 見た。 | 同上 |
| <a id="ch02-03532"></a>[ch02-03532](../../../lab/content-phase5-3-a1/data/act6.js#L55) | オーケ / pupilB / normal | ……なあ。オーケって、だれだっけ。 | 同上 |
| <a id="ch02-03813"></a>[ch02-03813](../../../lab/content-phase5-3-a1/data/act6.js#L56) | 地の文 | ゆうべ フィンが 手首まで のばした線は、一本も 残っていなかった。 | 同上 |
| <a id="ch02-03534"></a>[ch02-03534](../../../lab/content-phase5-3-a1/data/act6.js#L59) | 指示 | @cue tag\_white | x2.outro<br>できたあと |
| <a id="ch02-03535"></a>[ch02-03535](../../../lab/content-phase5-3-a1/data/act6.js#L60) | 地の文 | フィンは、白くなった札を じっと 見つめた。 | 同上 |
| <a id="ch02-03536"></a>[ch02-03536](../../../lab/content-phase5-3-a1/data/act6.js#L61) | オーディル / odile / normal | モルテン先生。医務室へ 連絡を。 | 同上 |
| <a id="ch02-03814"></a>[ch02-03814](../../../lab/content-phase5-3-a1/data/act6.js#L62) | オーディル / odile / think | 「病も もどる」……。いや。まだ、決めつけては いけない。 | 同上 |
| <a id="ch02-03815"></a>[ch02-03815](../../../lab/content-phase5-3-a1/data/act6.js#L63) | フィン / fin / think | （腕の字が うすくなったのは、冬至より 前だ。……でも） | 同上 |
| <a id="ch02-03537"></a>[ch02-03537](../../../lab/content-phase5-3-a1/data/act6.js#L64) | 指示 | @cue seat | 同上 |
| <a id="ch02-03538"></a>[ch02-03538](../../../lab/content-phase5-3-a1/data/act6.js#L65) | 地の文 | ニルスが オーケの隣に いすを引いた。 | 同上 |
| <a id="ch02-03539"></a>[ch02-03539](../../../lab/content-phase5-3-a1/data/act6.js#L66) | ニルス / nils / normal | ……フィン。スープ、頼める？ | 同上 |
| <a id="ch02-03540"></a>[ch02-03540](../../../lab/content-phase5-3-a1/data/act6.js#L67) | ニルス / nils / brave | ……今日は、ぼくが ここにいる。 | 同上 |
| <a id="ch02-03541"></a>[ch02-03541](../../../lab/content-phase5-3-a1/data/act6.js#L68) | 指示 | @cue tune | 同上 |
| <a id="ch02-03542"></a>[ch02-03542](../../../lab/content-phase5-3-a1/data/act6.js#L69) | ロッタ / lotta / sad | オー……ケ。 | 同上 |
| <a id="ch02-03852"></a>[ch02-03852](../../../lab/content-phase5-3-a1/data/act6.js#L70) | 指示 | @cue finger | 同上 |
| <a id="ch02-03543"></a>[ch02-03543](../../../lab/content-phase5-3-a1/data/act6.js#L71) | 地の文 | 談話室で 歌った節だった。オーケの指が、ほんの少し 動いた。 | 同上 |
| <a id="ch02-03544"></a>[ch02-03544](../../../lab/content-phase5-3-a1/data/act6.js#L72) | モルテン / morten / think | 歌には、動いた。……砂丘にね、名前を 字じゃなく、歌で残す人たちが いるんだ。 | 同上 |
| <a id="ch02-03545"></a>[ch02-03545](../../../lab/content-phase5-3-a1/data/act6.js#L73) | フィン / fin / brave | 会いに行こう。オーケを 呼ぶ方法を、聞きに。 | 同上 |
| <a id="ch02-03546"></a>[ch02-03546](../../../lab/content-phase5-3-a1/data/act6.js#L74) | 地の文 | ロッタが 息を吸って、もう一度、同じ節で 呼んだ。 | 同上 |
| <a id="ch02-03547"></a>[ch02-03547](../../../lab/content-phase5-3-a1/data/act6.js#L75) | 指示 | @cue curtain | 同上 |
| <a id="ch02-03548"></a>[ch02-03548](../../../lab/content-phase5-3-a1/data/act6.js#L76) | めあて | 砂丘へ発つ 春休みまで、自由に 歩こう | xx.goal |
| <a id="ch02-03549"></a>[ch02-03549](../../../lab/content-phase5-3-a1/data/act6.js#L76) | しるべ | 教室で オーケのそばに 座れる。塔の窓にも 会いに行けるよ。 | xx.hints<br>一つめ |
| <a id="ch02-03816"></a>[ch02-03816](../../../lab/content-phase5-3-a1/data/act6.js#L76) | 地の文 | その日の午後。医務室の先生は、オーケの 脈と 目を たしかめて、「そばに いてあげて」と 言った。 | xx.intro<br>はじめ |
| <a id="ch02-03817"></a>[ch02-03817](../../../lab/content-phase5-3-a1/data/act6.js#L77) | 地の文 | 砂丘へ 発つのは、春休みの 最初の朝。それまで、もう少し 時間がある。 | 同上 |
| <a id="ch02-03818"></a>[ch02-03818](../../../lab/content-phase5-3-a1/data/act6.js#L78) | ニルス / nils / sad | ……ぼくのときは、みんなが わすれた。オーケは、オーケが わすれた。 | 同上 |
| <a id="ch02-03819"></a>[ch02-03819](../../../lab/content-phase5-3-a1/data/act6.js#L79) | ニルス / nils / think | ……どっちが、こわいかな。 | 同上 |
| <a id="ch02-03820"></a>[ch02-03820](../../../lab/content-phase5-3-a1/data/act6.js#L80) | フィン / fin / think | ……わからない。だから、いまは となりに いよう。 | 同上 |
| <a id="ch02-03821"></a>[ch02-03821](../../../lab/content-phase5-3-a1/data/act6.js#L81) | 指示 | @set nilsAsked | 同上 |

<!-- story:auto:end -->
