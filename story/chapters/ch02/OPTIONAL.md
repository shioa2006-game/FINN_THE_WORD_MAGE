# 第二章　任意会話・名札・寄り道・読みもの

[章の索引](README.md) ・ [進行台本](SCRIPT.md) ・ [反応](REACTIONS.md) ・ [寄り道の設計](SIDE.md)

引用には `OPTIONAL.md#ch02-番号` を使う。条件は右端。

以下は自動生成。

<!-- story:auto:start -->

[いつもの会話](#talk) ・ [人どうしの会話](#duo) ・ [名札（字・おぼえ書き・もらう会話）](#tags) ・ [寄り道](#sides) ・ [雪かざりの審査](#snow) ・ [落としもの・小びん・うつりもの](#lost) ・ [読みもの・紙きれ](#reads) ・ [かくれた小さなできごと](#secrets) ・ [成長・装備・記録](#growth) ・ [物と場所の説明](#things)

<a id="talk"></a>

## いつもの会話

| ID・出典 | 区分／話者 | 原文・指示 | 呼出箇所・条件 |
|---|---|---|---|
| <a id="ch02-03551"></a>[ch02-03551](../../../lab/content-phase5-3-a1/data/talks.js#L11) | ロッタ / lotta / worry | オーケ？　……フィン。あの札、持ってる？ | lotta<br>step=x2 |
| <a id="ch02-03552"></a>[ch02-03552](../../../lab/content-phase5-3-a1/data/talks.js#L12) | ロッタ / lotta / think | ほら。鏡の ここのすきま、ちょうど ニルス一人ぶんだよ。 | lotta<br>step=j6b |
| <a id="ch02-03885"></a>[ch02-03885](../../../lab/content-phase5-3-a1/data/talks.js#L13) | ロッタ / lotta / brave | スープ、まだ あったかいよ。よしっ、ふたも しっかり しまってる！ | lotta<br>step=j3b&amp;at:court |
| <a id="ch02-03553"></a>[ch02-03553](../../../lab/content-phase5-3-a1/data/talks.js#L14) | ロッタ / lotta / brave | そりの人からも 見えるかな？　わたし、しゃがんで 見てみる。 | lotta<br>step=j2&amp;at:west |
| <a id="ch02-04050"></a>[ch02-04050](../../../lab/content-phase5-3-a1/data/talks.js#L15) | ロッタ / lotta / happy | ここからなら、わたしの声、届くかな！ | lotta<br>step=j7&amp;at:tw7 |
| <a id="ch02-03886"></a>[ch02-03886](../../../lab/content-phase5-3-a1/data/talks.js#L16) | ロッタ / lotta / happy | いくよ……あっ、待って！　まばたき しとく！ | lotta<br>step=w5d&amp;at:lounge |
| <a id="ch02-04051"></a>[ch02-04051](../../../lab/content-phase5-3-a1/data/talks.js#L17) | ロッタ / lotta / wow | 見た？　オーケの目、あんなに まんまるになるんだ！ | lotta<br>step=w5c&amp;at:lounge |
| <a id="ch02-04052"></a>[ch02-04052](../../../lab/content-phase5-3-a1/data/talks.js#L18) | ロッタ / lotta / think | 手が見えないなら、灯りで 手を振るとか！ | lotta<br>step=w5b&amp;at:lounge |
| <a id="ch02-04053"></a>[ch02-04053](../../../lab/content-phase5-3-a1/data/talks.js#L19) | ロッタ / lotta / happy | 窓のとこの ランタン、市で 使うやつだよ。ひと晩 ぐらい いいよね！ | lotta<br>step=w5&amp;at:lounge |
| <a id="ch02-03554"></a>[ch02-03554](../../../lab/content-phase5-3-a1/data/talks.js#L20) | ロッタ / lotta / happy | 帽子も 手袋も 名前入りだよ。ぬれてるのは、ほしといてね！ | lotta<br>step=w3c |
| <a id="ch02-03555"></a>[ch02-03555](../../../lab/content-phase5-3-a1/data/talks.js#L21) | ロッタ / lotta / laugh | リヴの点々、ころころして かわいい！　手袋みたい。 | lotta<br>step=w3&#124;step=w3b |
| <a id="ch02-00791"></a>[ch02-00791](../../../lab/content-phase5-3-a1/data/talks.js#L22) | ロッタ / lotta / sad | あの歌、もうちょっとで 続きが 出るの。……オーケにも 聞いてほしいな。 | lotta<br>step=xx |
| <a id="ch02-00792"></a>[ch02-00792](../../../lab/content-phase5-3-a1/data/talks.js#L22) | ロッタ / lotta / brave | あした、はやおきする。いつもより、大きい声で さけぶから！ | 同上 |
| <a id="ch02-00793"></a>[ch02-00793](../../../lab/content-phase5-3-a1/data/talks.js#L22) | ロッタ / lotta / think | 字は、消えちゃうんだね。……じゃあ、歌は？ | 同上 |
| <a id="ch02-00794"></a>[ch02-00794](../../../lab/content-phase5-3-a1/data/talks.js#L23) | ロッタ / lotta / happy | 雪がっせん、あと何回 できるかな！ | lotta<br>step&gt;=x1 |
| <a id="ch02-00795"></a>[ch02-00795](../../../lab/content-phase5-3-a1/data/talks.js#L23) | ロッタ / lotta / think | ……わたしの鼻歌？ じいさまの歌の、どれかだと 思うんだけど。三百番まで さがしても、ないんだよね。 | 同上 |
| <a id="ch02-00796"></a>[ch02-00796](../../../lab/content-phase5-3-a1/data/talks.js#L24) | ロッタ / lotta / smile | ティルダ、すごいね。わたしより、字 きれい。 | lotta<br>step&gt;=y2 |
| <a id="ch02-00797"></a>[ch02-00797](../../../lab/content-phase5-3-a1/data/talks.js#L24) | ロッタ / lotta / think | ……さっき。じいちゃん、なんて 言おうとしたのかな。 | 同上 |
| <a id="ch02-00798"></a>[ch02-00798](../../../lab/content-phase5-3-a1/data/talks.js#L25) | ロッタ / lotta / laugh | 氷って、なんで みんな ころぶの？ 足を 置くだけだよ？ | lotta<br>step&gt;=y1 |
| <a id="ch02-00799"></a>[ch02-00799](../../../lab/content-phase5-3-a1/data/talks.js#L26) | ロッタ / lotta / calm | ナイショだよ。字の けいこ、毎晩 してるの。次の当番表、わたしが 書こうかな。 | lotta<br>step&gt;=j6b |
| <a id="ch02-00800"></a>[ch02-00800](../../../lab/content-phase5-3-a1/data/talks.js#L27) | ロッタ / lotta / laugh | 焼きリンゴ！ しょうがクッキー！ 串やき！ ……どれから！？ | lotta<br>step&gt;=j3&amp;!step&gt;=j4 |
| <a id="ch02-00801"></a>[ch02-00801](../../../lab/content-phase5-3-a1/data/talks.js#L27) | ロッタ / lotta / happy | おじさんがね、「ひとり娘みたいなもんだ」って！ となりの店の人に！ 七回も！ | 同上 |
| <a id="ch02-00802"></a>[ch02-00802](../../../lab/content-phase5-3-a1/data/talks.js#L28) | ロッタ / lotta / brave | ここまで 来たんだもん。灯りの人に、こんばんはって 言うんだ！ | lotta<br>step&gt;=j1 |
| <a id="ch02-00803"></a>[ch02-00803](../../../lab/content-phase5-3-a1/data/talks.js#L29) | ロッタ / lotta / think | あの村、だれが 作ったのかな。……カーテンまで 縫ってある。 | lotta<br>step&gt;=q2 |
| <a id="ch02-00804"></a>[ch02-00804](../../../lab/content-phase5-3-a1/data/talks.js#L29) | ロッタ / lotta / happy | ミラって、いいよね！ 半分こじゃ なくて、ふたつに なるの！ | 同上 |
| <a id="ch02-00805"></a>[ch02-00805](../../../lab/content-phase5-3-a1/data/talks.js#L30) | ロッタ / lotta / happy | 返しに いくの、楽しい！ これって、どろぼうの はんたいだよね！ | lotta<br>step&gt;=m1 |
| <a id="ch02-00806"></a>[ch02-00806](../../../lab/content-phase5-3-a1/data/talks.js#L30) | ロッタ / lotta / brave | つぎ、だれの！？ かご、重いほうから いこ！ | 同上 |
| <a id="ch02-00807"></a>[ch02-00807](../../../lab/content-phase5-3-a1/data/talks.js#L31) | ロッタ / lotta / brave | よるの塔、こわくない！ ……うしろ、だれか いない？ いないよね？ | lotta<br>step&gt;=o1 |
| <a id="ch02-00808"></a>[ch02-00808](../../../lab/content-phase5-3-a1/data/talks.js#L32) | ロッタ / lotta / happy | 「ロッタ」って 書くの、ちょっと とくいに なった！ 毎晩 十回……ううん、なんでもない！ | lotta<br>step&gt;=w4 |
| <a id="ch02-00809"></a>[ch02-00809](../../../lab/content-phase5-3-a1/data/talks.js#L32) | ロッタ / lotta / think | 名前って、ひとりに 一つずつ くばるの、だれが 決めたのかな。 | 同上 |
| <a id="ch02-00810"></a>[ch02-00810](../../../lab/content-phase5-3-a1/data/talks.js#L33) | ロッタ / lotta / laugh | 雪だるま、作ろ！ ハンマーで かためるの！ | lotta<br>いつでも |
| <a id="ch02-00811"></a>[ch02-00811](../../../lab/content-phase5-3-a1/data/talks.js#L33) | ロッタ / lotta / happy | けさの「ニルス！」、最高記録だよ。鳥が 二わ 落ちた！ | 同上 |
| <a id="ch02-03556"></a>[ch02-03556](../../../lab/content-phase5-3-a1/data/talks.js#L35) | ニルス / nils / normal | ……オーケ。ここに いるよ。 | nils<br>step=x2 |
| <a id="ch02-03557"></a>[ch02-03557](../../../lab/content-phase5-3-a1/data/talks.js#L36) | ニルス / nils / calm | ……さっきの留め金には、ちゃんと 顔が映ったんだ。 | nils<br>step=j6b |
| <a id="ch02-03887"></a>[ch02-03887](../../../lab/content-phase5-3-a1/data/talks.js#L37) | ニルス / nils / calm | ……あの窓、ここからも 見えるね。 | nils<br>step=j3b&amp;at:court |
| <a id="ch02-03558"></a>[ch02-03558](../../../lab/content-phase5-3-a1/data/talks.js#L38) | ニルス / nils / think | ……これ、母さんの 鈴の音。風が吹くと、すぐ 聞こえなくなる。 | nils<br>step=j2&amp;at:west |
| <a id="ch02-04054"></a>[ch02-04054](../../../lab/content-phase5-3-a1/data/talks.js#L39) | ニルス / nils / calm | ……あの灯り、ずっと 上げて 待ってる。 | nils<br>step=j7&amp;at:tw7 |
| <a id="ch02-04055"></a>[ch02-04055](../../../lab/content-phase5-3-a1/data/talks.js#L40) | ニルス / nils / smile | ……今度は、ぼくも 手を振ってみようかな。 | nils<br>step=w5d&amp;at:lounge |
| <a id="ch02-04056"></a>[ch02-04056](../../../lab/content-phase5-3-a1/data/talks.js#L41) | ニルス / nils / think | ……うつってるだけなら、同時に 動くはずだよね。 | nils<br>step=w5c&amp;at:lounge |
| <a id="ch02-04057"></a>[ch02-04057](../../../lab/content-phase5-3-a1/data/talks.js#L42) | ニルス / nils / think | ……もう少し 高ければ、どうかな。 | nils<br>step=w5b&amp;at:lounge |
| <a id="ch02-04058"></a>[ch02-04058](../../../lab/content-phase5-3-a1/data/talks.js#L43) | ニルス / nils / think | ……この ランタンなら、遠くからも 見えそう。 | nils<br>step=w5&amp;at:lounge |
| <a id="ch02-03559"></a>[ch02-03559](../../../lab/content-phase5-3-a1/data/talks.js#L44) | ニルス / nils / think | ……ぼくなら、同じ名前を まとめて 呼ぶ。 | nils<br>step=w3c |
| <a id="ch02-03560"></a>[ch02-03560](../../../lab/content-phase5-3-a1/data/talks.js#L45) | ニルス / nils / calm | ……リヴは、自分で 書いたんだね。 | nils<br>step=w3&#124;step=w3b |
| <a id="ch02-00812"></a>[ch02-00812](../../../lab/content-phase5-3-a1/data/talks.js#L46) | ニルス / nils / sad | ……ぼくのときは、みんなが わすれた。オーケは、オーケが わすれた。……どっちが、こわいかな。 | nils<br>step=xx&amp;!nilsAsked |
| <a id="ch02-03822"></a>[ch02-03822](../../../lab/content-phase5-3-a1/data/talks.js#L46) | ニルス / nils / calm | ……毛布、かけてきた。 | 同上 |
| <a id="ch02-03823"></a>[ch02-03823](../../../lab/content-phase5-3-a1/data/talks.js#L46) | ニルス / nils / think | ……なにか、できること。さがそう。 | 同上 |
| <a id="ch02-00813"></a>[ch02-00813](../../../lab/content-phase5-3-a1/data/talks.js#L47) | ニルス / nils / calm | ……毛布、かけてきた。 | nils<br>step=xx |
| <a id="ch02-03824"></a>[ch02-03824](../../../lab/content-phase5-3-a1/data/talks.js#L47) | ニルス / nils / think | ……あのとき、フィンたちは さがしてくれた。こんどは、ぼくも さがす番。 | 同上 |
| <a id="ch02-00814"></a>[ch02-00814](../../../lab/content-phase5-3-a1/data/talks.js#L47) | ニルス / nils / think | ……なにか、できること。さがそう。 | 同上 |
| <a id="ch02-00815"></a>[ch02-00815](../../../lab/content-phase5-3-a1/data/talks.js#L48) | ニルス / nils / smile | ……さいきん、一回で 聞こえるんだ。返事。 | nils<br>step&gt;=x1 |
| <a id="ch02-00816"></a>[ch02-00816](../../../lab/content-phase5-3-a1/data/talks.js#L48) | ニルス / nils / calm | ……窓、きのうより 明るい。 | 同上 |
| <a id="ch02-00817"></a>[ch02-00817](../../../lab/content-phase5-3-a1/data/talks.js#L49) | ニルス / nils / calm | ……だれの席でもない いす、うちにも ある。母さんが、なんとなく 置いてるって。 | nils<br>step&gt;=y2 |
| <a id="ch02-00818"></a>[ch02-00818](../../../lab/content-phase5-3-a1/data/talks.js#L50) | ニルス / nils / calm | ……夜の 窓からも、ぼくたちの 寮が 見えたんだね。 | nils<br>step&gt;=j7 |
| <a id="ch02-00819"></a>[ch02-00819](../../../lab/content-phase5-3-a1/data/talks.js#L51) | ニルス / nils / shy | ……名前、自分で 書いたの。ひさしぶり。 | nils<br>step&gt;=j5 |
| <a id="ch02-00820"></a>[ch02-00820](../../../lab/content-phase5-3-a1/data/talks.js#L52) | ニルス / nils / smile | ……母さん、いま 四人ぶん 買った。 | nils<br>step&gt;=j3&amp;!step&gt;=j4 |
| <a id="ch02-00821"></a>[ch02-00821](../../../lab/content-phase5-3-a1/data/talks.js#L52) | ニルス / nils / calm | ……どの卓にも、灯りが あるね。 | 同上 |
| <a id="ch02-00822"></a>[ch02-00822](../../../lab/content-phase5-3-a1/data/talks.js#L53) | ニルス / nils / think | ……いすが 一つ 多いの、数えまちがいかな。……九けんとも。 | nils<br>step&gt;q2 |
| <a id="ch02-00823"></a>[ch02-00823](../../../lab/content-phase5-3-a1/data/talks.js#L54) | ニルス / nils / calm | ……影が ないのに、ものが ある。返すと、影も もどるんだ。 | nils<br>step&gt;=m1 |
| <a id="ch02-00824"></a>[ch02-00824](../../../lab/content-phase5-3-a1/data/talks.js#L54) | ニルス / nils / think | ……花のスプーンだけ、だれの名前を 置いても、うごかない。 | 同上 |
| <a id="ch02-00825"></a>[ch02-00825](../../../lab/content-phase5-3-a1/data/talks.js#L55) | ニルス / nils / calm | ……だいじょうぶ。なれてるから。……ううん。うそ。ちょっとだけ。 | nils<br>step&gt;=o1 |
| <a id="ch02-00826"></a>[ch02-00826](../../../lab/content-phase5-3-a1/data/talks.js#L56) | ニルス / nils / shy | ……その帳面、糸が あまってたから。 | nils<br>step&gt;=w4 |
| <a id="ch02-00827"></a>[ch02-00827](../../../lab/content-phase5-3-a1/data/talks.js#L56) | ニルス / nils / calm | ……最後のページ？ 紙が、一まい 足りなくて。そこだけ、あたらしい。 | 同上 |
| <a id="ch02-00828"></a>[ch02-00828](../../../lab/content-phase5-3-a1/data/talks.js#L57) | ニルス / nils / calm | ……雪の音、すき。みんな、小さい声に なるから。 | nils<br>いつでも |
| <a id="ch02-00829"></a>[ch02-00829](../../../lab/content-phase5-3-a1/data/talks.js#L57) | ニルス / nils / sleepy | ……毎朝、六時。……うれしいけど、ねむい。 | 同上 |
| <a id="ch02-03561"></a>[ch02-03561](../../../lab/content-phase5-3-a1/data/talks.js#L62) | モルテン / morten / worry | オーケ君。……こっちを、見てくれるかい。 | morten<br>step=x2 |
| <a id="ch02-03562"></a>[ch02-03562](../../../lab/content-phase5-3-a1/data/talks.js#L63) | モルテン / morten / smile | みんな、書いた札は そのままに。フィン君に 貸してあげよう。 | morten<br>step=w3 |
| <a id="ch02-03563"></a>[ch02-03563](../../../lab/content-phase5-3-a1/data/talks.js#L64) | モルテン / morten / think | その子の名前で、その子の ものも 呼べるかな。 | morten<br>step=w3b |
| <a id="ch02-03564"></a>[ch02-03564](../../../lab/content-phase5-3-a1/data/talks.js#L65) | モルテン / morten / happy | うまくいったら、ぜひ ほかの言葉でも！　……こげると いけない、火は 気をつけてね。 | morten<br>step=w3c |
| <a id="ch02-00830"></a>[ch02-00830](../../../lab/content-phase5-3-a1/data/talks.js#L66) | モルテン / morten / sad | ……パンの味が しないね。きょうは。 | morten<br>step=xx |
| <a id="ch02-00831"></a>[ch02-00831](../../../lab/content-phase5-3-a1/data/talks.js#L66) | モルテン / morten / calm | 出席簿には、オーケ君の 名前を 書いておいたよ。消えたら、また 書く。それだけの ことだ。 | 同上 |
| <a id="ch02-00832"></a>[ch02-00832](../../../lab/content-phase5-3-a1/data/talks.js#L67) | モルテン / morten / happy | 二枚ずつ めくれるんだよ。冬の出席簿は、手が かじかんでね。 | morten<br>step&gt;=x1 |
| <a id="ch02-00833"></a>[ch02-00833](../../../lab/content-phase5-3-a1/data/talks.js#L68) | モルテン / morten / think | 冬に なると、口が さびしくてね。むかし、なにか 吹いていた 気が するんだが。 | morten<br>step&gt;=m1&amp;!back\_lostflute&amp;took |
| <a id="ch02-00834"></a>[ch02-00834](../../../lab/content-phase5-3-a1/data/talks.js#L69) | モルテン / morten / smile | 「だれが 言った」より、「だれに 言いたかった」のほうが、ずっと むずかしい 問いだ。 | morten<br>step&gt;=m1 |
| <a id="ch02-00835"></a>[ch02-00835](../../../lab/content-phase5-3-a1/data/talks.js#L69) | モルテン / morten / think | 塔の話が できるのは、きみたちと 校長先生だけでね。……正直に 言うと、朝は わたしも、あやしい。手帳を 見て 思い出している。 | 同上 |
| <a id="ch02-00836"></a>[ch02-00836](../../../lab/content-phase5-3-a1/data/talks.js#L70) | モルテン / morten / happy | 書いた人の くせが あるだろう。字の へた うまいは、見ないよ。 | morten<br>step&gt;=w4 |
| <a id="ch02-00837"></a>[ch02-00837](../../../lab/content-phase5-3-a1/data/talks.js#L70) | モルテン / morten / normal | ヨハンナに、毎日 ちがう言葉を かけてやってくれないか。退屈で、箱を かじるんだ。 | 同上 |
| <a id="ch02-03565"></a>[ch02-03565](../../../lab/content-phase5-3-a1/data/talks.js#L72) | オーディル / odile / calm | 行くなら、今からだ。どうするか、三人で お決め。 | odile<br>step=j3b |
| <a id="ch02-00838"></a>[ch02-00838](../../../lab/content-phase5-3-a1/data/talks.js#L73) | オーディル / odile / sad | ……三人で、来たか。いま、文箱を ぜんぶ ひらいている。書いてあるなら、見つける。 | odile<br>step=xx |
| <a id="ch02-00839"></a>[ch02-00839](../../../lab/content-phase5-3-a1/data/talks.js#L73) | オーディル / odile / calm | 数えるのは、やめた。……名前を、一人ずつ 声に出すことに した。二百八人ぶん。 | 同上 |
| <a id="ch02-00840"></a>[ch02-00840](../../../lab/content-phase5-3-a1/data/talks.js#L74) | オーディル / odile / calm | 帰ってきたな。……よろしい。それだけ 聞ければ、よろしい。 | odile<br>step&gt;=y2 |
| <a id="ch02-00841"></a>[ch02-00841](../../../lab/content-phase5-3-a1/data/talks.js#L75) | オーディル / odile / smile | この 髪かざりか？ ……七本だ。気づいたのは、きみたちだけだよ。 | odile<br>q\_crown2 |
| <a id="ch02-00842"></a>[ch02-00842](../../../lab/content-phase5-3-a1/data/talks.js#L76) | オーディル / odile / think | 六つの時に、作ったものが ある。……祖父に、取りあげられた。どこへ いったのだろう。 | odile<br>step&gt;=m1&amp;!back\_lostcrown&amp;took |
| <a id="ch02-00843"></a>[ch02-00843](../../../lab/content-phase5-3-a1/data/talks.js#L77) | オーディル / odile / calm | 冬至の かざりが、一つ 足りない。……数えたのではない。目に 入ったのだ。 | odile<br>いつでも |
| <a id="ch02-00844"></a>[ch02-00844](../../../lab/content-phase5-3-a1/data/talks.js#L77) | オーディル / odile / normal | 雪玉を 投げるなら、わたしの いない方向へ。……よけるのは、好まない。 | 同上 |
| <a id="ch02-00845"></a>[ch02-00845](../../../lab/content-phase5-3-a1/data/talks.js#L79) | ヘーゲル / hegel / sad | 目録に「オーケ」と 書きました。貸し出しでは なく。……わすれないように、です。 | hegel<br>step=xx |
| <a id="ch02-00846"></a>[ch02-00846](../../../lab/content-phase5-3-a1/data/talks.js#L80) | ヘーゲル / hegel / calm | 釣りです。……えさは、つけて おりません。本が、よく 読めますので。 | hegel<br>step&gt;=y2&amp;at:lake |
| <a id="ch02-00847"></a>[ch02-00847](../../../lab/content-phase5-3-a1/data/talks.js#L80) | ヘーゲル / hegel / think | 湖の名、ですか。……目録には「みずうみ」とだけ。はて。 | 同上 |
| <a id="ch02-00848"></a>[ch02-00848](../../../lab/content-phase5-3-a1/data/talks.js#L81) | ヘーゲル / hegel / think | 片眼鏡の 予備を さがしております。二つ目は、ここに。（頭の上）……三つ目が、どうしても。 | hegel<br>step&gt;=m1&amp;!back\_lostlens&amp;took |
| <a id="ch02-00849"></a>[ch02-00849](../../../lab/content-phase5-3-a1/data/talks.js#L82) | ヘーゲル / hegel / smile | あの見習いは、一日に 三ページずつ 直します。……一ページは、わたくしの 羽で うめてあります。ないしょです。 | hegel<br>step&gt;=m1 |
| <a id="ch02-00850"></a>[ch02-00850](../../../lab/content-phase5-3-a1/data/talks.js#L82) | ヘーゲル / hegel / calm | 塔の本、ですか？ ……はて。いま、なにを 聞かれましたか。しーっ。 | 同上 |
| <a id="ch02-00851"></a>[ch02-00851](../../../lab/content-phase5-3-a1/data/talks.js#L83) | ヘーゲル / hegel / smile | 見習いが、あなたの くれた言葉を おぼえています。……「{kindw}」。ねむる前に、一度だけ 言うのです。 | hegel<br>ch1:kindw |
| <a id="ch02-00852"></a>[ch02-00852](../../../lab/content-phase5-3-a1/data/talks.js#L84) | ヘーゲル / hegel / calm | 冬は、ひざかけを お貸ししています。返却期限は、春。 | hegel<br>いつでも |
| <a id="ch02-00853"></a>[ch02-00853](../../../lab/content-phase5-3-a1/data/talks.js#L86) | リブラ / libra / sad | アノコノ 字、タベテ イナイ。……ダレモ、タベテ イナイ。……ナノニ、ナイ。 | libra<br>step=xx |
| <a id="ch02-00854"></a>[ch02-00854](../../../lab/content-phase5-3-a1/data/talks.js#L86) | リブラ / libra / calm | ナオシカタ、サガス。ワタシ、ホンヲ ナオス 係。 | 同上 |
| <a id="ch02-00855"></a>[ch02-00855](../../../lab/content-phase5-3-a1/data/talks.js#L87) | リブラ / libra / calm | シロイページ、キョウモ、シロイ。……デモ、カルクナイ。 | libra<br>q\_libra2 |
| <a id="ch02-00856"></a>[ch02-00856](../../../lab/content-phase5-3-a1/data/talks.js#L87) | リブラ / libra / happy | 「しーっ」、オボエタ。……シーーーッ！！（とても 大きい） | 同上 |
| <a id="ch02-00857"></a>[ch02-00857](../../../lab/content-phase5-3-a1/data/talks.js#L88) | リブラ / libra / calm | ……「{kindw}」。オボエテ、イル。アタタカイ 言葉。 | libra<br>ch1:kindw |
| <a id="ch02-00858"></a>[ch02-00858](../../../lab/content-phase5-3-a1/data/talks.js#L89) | リブラ / libra / calm | ワタシ、ミナライ。……ホン、カジラナイ。ニオイダケ、カグ。 | libra<br>いつでも |
| <a id="ch02-00859"></a>[ch02-00859](../../../lab/content-phase5-3-a1/data/talks.js#L91) | モグ翁 / mogo / sad | 名前の札を さしといても、だめな時が あるのかのう。……根っこは、のこっとる はずじゃ。 | mogo<br>step=xx |
| <a id="ch02-00860"></a>[ch02-00860](../../../lab/content-phase5-3-a1/data/talks.js#L92) | モグ翁 / mogo / think | 西の土は、しめった におい じゃと 思うとった。湖が あるんじゃ、あたりまえじゃな。……はて、いつから 知っとったかの。 | mogo<br>lake |
| <a id="ch02-00861"></a>[ch02-00861](../../../lab/content-phase5-3-a1/data/talks.js#L93) | モグ翁 / mogo / think | 七つ目の……なんじゃったか。あの下の土はな、ずっと 冬の味じゃった。それだけは、舌が おぼえとる。 | mogo<br>step&gt;=m1 |
| <a id="ch02-00862"></a>[ch02-00862](../../../lab/content-phase5-3-a1/data/talks.js#L93) | モグ翁 / mogo / happy | 大カブさまの 大きさを、苗に 写したら……ひええ、鉢が われるのう！ | 同上 |
| <a id="ch02-00863"></a>[ch02-00863](../../../lab/content-phase5-3-a1/data/talks.js#L94) | モグ翁 / mogo / laugh | 外は 雪、中は 夏！ 冬の温室は、学院で いちばん こむんじゃ。 | mogo<br>いつでも |
| <a id="ch02-00864"></a>[ch02-00864](../../../lab/content-phase5-3-a1/data/talks.js#L94) | モグ翁 / mogo / smile | 日の光が よわいと、黒めがねが いらん。冬は ええのう。 | 同上 |
| <a id="ch02-00865"></a>[ch02-00865](../../../lab/content-phase5-3-a1/data/talks.js#L96) | ブリュン / brun / sad | ……あの子は、稽古を 休んだことが ない。ぜんぶ 寝てたがね。 | brun<br>step=xx |
| <a id="ch02-00866"></a>[ch02-00866](../../../lab/content-phase5-3-a1/data/talks.js#L96) | ブリュン / brun / brave | 体を うごかしな。考えるのは、そのあとだ。 | 同上 |
| <a id="ch02-00867"></a>[ch02-00867](../../../lab/content-phase5-3-a1/data/talks.js#L97) | ブリュン / brun / think | ……歌？ なんの話だ。足が とまってるよ。 | brun<br>step&gt;=x1&amp;!w\_brun2 |
| <a id="ch02-00868"></a>[ch02-00868](../../../lab/content-phase5-3-a1/data/talks.js#L98) | ブリュン / brun / laugh | 五つの型、ぜんぶ 見切ったのは、おまえたちが 三組目さ。……はじめの ひと組は、もう 孫が いる。 | brun<br>w\_brun2 |
| <a id="ch02-00869"></a>[ch02-00869](../../../lab/content-phase5-3-a1/data/talks.js#L99) | ブリュン / brun / smug | 本気の 五つの型を 見たきゃ、いつでも おいで。骨は ひろってやる。 | brun<br>step&gt;=j3 |
| <a id="ch02-00870"></a>[ch02-00870](../../../lab/content-phase5-3-a1/data/talks.js#L100) | ブリュン / brun / normal | あんたが 手を 休める間も、仲間は 動ける。「作戦」で たのんでみな。 | brun<br>skill\_nobashi |
| <a id="ch02-00871"></a>[ch02-00871](../../../lab/content-phase5-3-a1/data/talks.js#L101) | ブリュン / brun / smug | あの二人、手本に なるよ。……見てくかい？ | brun<br>いつでも |
| <a id="ch02-03566"></a>[ch02-03566](../../../lab/content-phase5-3-a1/data/talks.js#L103) | アクセル / axel / think | そんな……字は、消えても 書きなおせば……。 | axel<br>step=x2 |
| <a id="ch02-03567"></a>[ch02-03567](../../../lab/content-phase5-3-a1/data/talks.js#L104) | アクセル / axel / smug | 縫い取りも 得意だ。見たまえ、この……。ぼくのは どれだ。 | axel<br>step=w3&#124;step=w3b&#124;step=w3c |
| <a id="ch02-00872"></a>[ch02-00872](../../../lab/content-phase5-3-a1/data/talks.js#L105) | アクセル / axel / calm | ……ぼくの手のひらに、「オーケ」と 書いてある。ぼくの字だ。……今度は、信じる。 | axel<br>step=xx |
| <a id="ch02-00873"></a>[ch02-00873](../../../lab/content-phase5-3-a1/data/talks.js#L106) | アクセル / axel / shy | 負けたのは、雪で すべったからだ。……つぎは 春に。わすれるなよ。いや、ぼくが 書いておく。 | axel<br>w\_axel2 |
| <a id="ch02-00874"></a>[ch02-00874](../../../lab/content-phase5-3-a1/data/talks.js#L107) | アクセル / axel / smug | 手紙？　そうとも、ぼくが 書いた。……書いたことは、おぼえている。 | axel<br>step&gt;=o4 |
| <a id="ch02-00875"></a>[ch02-00875](../../../lab/content-phase5-3-a1/data/talks.js#L107) | アクセル / axel / pout | さっきから、手のひらの字が 気になる。「二層。読むな」？ ……読むだろう、ふつう。 | 同上 |
| <a id="ch02-00876"></a>[ch02-00876](../../../lab/content-phase5-3-a1/data/talks.js#L108) | アクセル / axel / smug | 名札？ ふん、ぼくの名は 安くない。そのうち、しかるべき 場所で わたそう。 | axel<br>step&gt;=w4 |
| <a id="ch02-00877"></a>[ch02-00877](../../../lab/content-phase5-3-a1/data/talks.js#L108) | アクセル / axel / pout | リヴの やつ、もう 三枚 書いたらしいぞ。……一枚で いいんだ、ああいうものは。 | 同上 |
| <a id="ch02-00878"></a>[ch02-00878](../../../lab/content-phase5-3-a1/data/talks.js#L109) | アクセル / axel / smug | 寒さで、前髪が いつもより 立つな。 | axel<br>いつでも |
| <a id="ch02-03568"></a>[ch02-03568](../../../lab/content-phase5-3-a1/data/talks.js#L111) | リヴ / pupilA / worry | ……ねえ。寝てるときは いつも、こうやって、くち あけるんだけど……。 | pupilA<br>step=x2 |
| <a id="ch02-03569"></a>[ch02-03569](../../../lab/content-phase5-3-a1/data/talks.js#L112) | リヴ / pupilA / happy | はい！　呼ばれたら、手 あげるね！ | pupilA<br>step=w3 |
| <a id="ch02-03570"></a>[ch02-03570](../../../lab/content-phase5-3-a1/data/talks.js#L113) | リヴ / pupilA / think | けっこう うまく ぬえたと思う。ほら、ここ、まるが 二つ！ | pupilA<br>step=w3b&#124;step=w3c |
| <a id="ch02-00879"></a>[ch02-00879](../../../lab/content-phase5-3-a1/data/talks.js#L114) | リヴ / pupilA / sad | オーケって 呼ぶとね、いつも、起きるまえに まゆが ぴくって 動くの。……いつもは、ね。 | pupilA<br>step=xx |
| <a id="ch02-00880"></a>[ch02-00880](../../../lab/content-phase5-3-a1/data/talks.js#L114) | リヴ / pupilA / worry | 起こすの、わたしの係なのに。 | 同上 |
| <a id="ch02-00881"></a>[ch02-00881](../../../lab/content-phase5-3-a1/data/talks.js#L115) | リヴ / pupilA / happy | 春休み、どこ行く？ わたしは 寝る！ オーケと 競争！ | pupilA<br>step&gt;=x1&amp;!korobi\_home |
| <a id="ch02-03571"></a>[ch02-03571](../../../lab/content-phase5-3-a1/data/talks.js#L116) | リヴ / pupilA / happy | 雪だるまの 髪どめ、わたしと おそろい！　ね、だれが つけたんだろう？ | pupilA<br>korobi\_home |
| <a id="ch02-00882"></a>[ch02-00882](../../../lab/content-phase5-3-a1/data/talks.js#L117) | リヴ / pupilA / happy | ねえ、火、見た？ ……あれ、それ いつの話だっけ。 | pupilA<br>step&gt;=m1 |
| <a id="ch02-00883"></a>[ch02-00883](../../../lab/content-phase5-3-a1/data/talks.js#L117) | リヴ / pupilA / think | 丘の 大きな雪だるま？ しらなーい。だれが 作ったのかしらね。おさげ なんて つけて。 | 同上 |
| <a id="ch02-00884"></a>[ch02-00884](../../../lab/content-phase5-3-a1/data/talks.js#L118) | リヴ / pupilA / laugh | 雪だるまの ボタン、髪どめで つけるの。かわいいわよ！ | pupilA<br>いつでも |
| <a id="ch02-00885"></a>[ch02-00885](../../../lab/content-phase5-3-a1/data/talks.js#L118) | リヴ / pupilA / pout | オーケったら、点呼の 前に もう 寝てるの。 | 同上 |
| <a id="ch02-00886"></a>[ch02-00886](../../../lab/content-phase5-3-a1/data/talks.js#L120) | シグネ / pupilC / sad | ……うわさって、言うほうは 楽しいのよね。……きょうは、やめとく。 | pupilC<br>step=xx |
| <a id="ch02-00887"></a>[ch02-00887](../../../lab/content-phase5-3-a1/data/talks.js#L121) | シグネ / pupilC / smug | 湖で スケートするなら、手袋は 赤。むかしから そう決まってるんですって。 | pupilC<br>lake |
| <a id="ch02-00888"></a>[ch02-00888](../../../lab/content-phase5-3-a1/data/talks.js#L122) | シグネ / pupilC / think | あなたたち、夜中に どこか 行ってない？ うわさよ。……どこって、ほら。……どこだったかしら。 | pupilC<br>step&gt;=m1 |
| <a id="ch02-00889"></a>[ch02-00889](../../../lab/content-phase5-3-a1/data/talks.js#L122) | シグネ / pupilC / smile | 冬至の夜に 名前を 三回 呼ぶと、会いたい人が 来るんですって。 | 同上 |
| <a id="ch02-00890"></a>[ch02-00890](../../../lab/content-phase5-3-a1/data/talks.js#L123) | シグネ / pupilC / smug | 雪だるまにも、流行が あるのよ。今年は、首を かしげるの。 | pupilC<br>いつでも |
| <a id="ch02-03572"></a>[ch02-03572](../../../lab/content-phase5-3-a1/data/talks.js#L125) | 地の文 | 目は あいている。いつもの 返事が ない。 | pupilB<br>step=x2 |
| <a id="ch02-00891"></a>[ch02-00891](../../../lab/content-phase5-3-a1/data/talks.js#L126) | 地の文 | オーケの 目は、あいたままだ。フィンが あの四つの音を 口ずさむと、指が、ほんのすこし 動いた。 | pupilB<br>step=xx |
| <a id="ch02-03889"></a>[ch02-03889](../../../lab/content-phase5-3-a1/data/talks.js#L127) | オーケ / pupilB / happy | おれの字、まねできそうか？　最後の線、長いぞ。 | pupilB<br>step=x1b&amp;at:lounge |
| <a id="ch02-00892"></a>[ch02-00892](../../../lab/content-phase5-3-a1/data/talks.js#L128) | オーケ / pupilB / happy | あの晩、おれ、何回 ランタン 上げたっけ。……途中から、数えてないや。 | pupilB<br>step&gt;=x1 |
| <a id="ch02-00893"></a>[ch02-00893](../../../lab/content-phase5-3-a1/data/talks.js#L128) | オーケ / pupilB / sleepy | ……さいきん、夢のほうが よく おぼえてるんだ。 | 同上 |
| <a id="ch02-03573"></a>[ch02-03573](../../../lab/content-phase5-3-a1/data/talks.js#L129) | オーケ / pupilB / sleepy | おれ、窓だけは 見はってるよ。おまえらが 帰るまでな。 | pupilB<br>step&gt;=j4 |
| <a id="ch02-00894"></a>[ch02-00894](../../../lab/content-phase5-3-a1/data/talks.js#L130) | オーケ / pupilB / sleepy | 冬至？ ……長い夜だろ。いちばん いい日だよ。 | pupilB<br>step=j3 |
| <a id="ch02-03574"></a>[ch02-03574](../../../lab/content-phase5-3-a1/data/talks.js#L131) | オーケ / pupilB / sleepy | おまえらの 足音、ちょっと 速くなったな。……きょうは 二回で すみそうだ。スープ。 | pupilB<br>step&gt;=m1 |
| <a id="ch02-00896"></a>[ch02-00896](../../../lab/content-phase5-3-a1/data/talks.js#L131) | オーケ / pupilB / sleepy | くつ下、二つ そろうと あったかいな。……知らなかった。 | 同上 |
| <a id="ch02-04059"></a>[ch02-04059](../../../lab/content-phase5-3-a1/data/talks.js#L132) | オーケ / pupilB / normal | ……しっ。おれ、今、向こうの窓 見てる。 | pupilB<br>step=w5d&amp;at:lounge |
| <a id="ch02-04060"></a>[ch02-04060](../../../lab/content-phase5-3-a1/data/talks.js#L133) | オーケ / pupilB / think | ……今度は 目ぇ つぶらないで 見とく。 | pupilB<br>step=w5c&amp;at:lounge |
| <a id="ch02-04061"></a>[ch02-04061](../../../lab/content-phase5-3-a1/data/talks.js#L134) | オーケ / pupilB / sleepy | ……遠くから 見たら、星と まちがうかもな。 | pupilB<br>step=w5b&amp;at:lounge |
| <a id="ch02-04062"></a>[ch02-04062](../../../lab/content-phase5-3-a1/data/talks.js#L135) | オーケ / pupilB / normal | ……声は 届いたぞ。おれの耳に。 | pupilB<br>step=w5&amp;at:lounge |
| <a id="ch02-00897"></a>[ch02-00897](../../../lab/content-phase5-3-a1/data/talks.js#L136) | オーケ / pupilB / sleepy | ……ぐう。 | pupilB<br>いつでも |
| <a id="ch02-00898"></a>[ch02-00898](../../../lab/content-phase5-3-a1/data/talks.js#L136) | オーケ / pupilB / sleepy | ……ん。うでの字？ 水で、すぐ 落ちるんだ。 | 同上 |
| <a id="ch02-00899"></a>[ch02-00899](../../../lab/content-phase5-3-a1/data/talks.js#L138) | 石の獅子 / lion / calm | 鐘が 七つ 鳴ってな。……三百年ぶりに、目が さめた。ねぼけて ひとつ ぬけたのだ。もって いけ。 | lion<br>at:court&amp;!liongift&amp;!ch1:lion |
| <a id="ch02-00900"></a>[ch02-00900](../../../lab/content-phase5-3-a1/data/talks.js#L138) | 指示 | @give tategami | 同上 |
| <a id="ch02-00901"></a>[ch02-00901](../../../lab/content-phase5-3-a1/data/talks.js#L138) | 指示 | @set liongift | 同上 |
| <a id="ch02-00903"></a>[ch02-00903](../../../lab/content-phase5-3-a1/data/talks.js#L139) | 石の獅子 / lion / calm | 塔は あった。ずっと あった。……見ていないのは、人のほうだ。 | lion<br>step&gt;=o4 |
| <a id="ch02-00904"></a>[ch02-00904](../../../lab/content-phase5-3-a1/data/talks.js#L140) | 石の獅子 / lion / calm | 雪は いい。せなかが あたたかい。……冷たすぎて、あたたかい。 | lion<br>いつでも |
| <a id="ch02-00905"></a>[ch02-00905](../../../lab/content-phase5-3-a1/data/talks.js#L141) | 地の文 | びんの中で、カエルが 冬眠している。寝言が「けろ」から「け」に なった。 | jarfrog<br>いつでも |
| <a id="ch02-00906"></a>[ch02-00906](../../../lab/content-phase5-3-a1/data/talks.js#L142) | 地の文 | からん。箱の中の しっぽが、いちど ゆれた。 | johanna<br>いつでも |
| <a id="ch02-00907"></a>[ch02-00907](../../../lab/content-phase5-3-a1/data/talks.js#L143) | かくれんぼ組 / hidekids / happy | 「「見て見て！」」「「手、はなさないで！」」「「あーーー！」」（六人とも ころんだ） | hidekids<br>step&gt;=y1&amp;at:lake |
| <a id="ch02-00908"></a>[ch02-00908](../../../lab/content-phase5-3-a1/data/talks.js#L143) | かくれんぼ組 / hidekids / happy | 「「もういいかい！」」「「まーだだよ！」」……だれが おにか、だれも 知らない。 | hidekids<br>いつでも |
| <a id="ch02-03575"></a>[ch02-03575](../../../lab/content-phase5-3-a1/data/talks.js#L144) | 地の文 | カゲヒョウが 両の前足で 目を おおった。左の目だけ、ちらり。……今も、おにの つもりらしい。 | kage<br>kage\_friend |
| <a id="ch02-00909"></a>[ch02-00909](../../../lab/content-phase5-3-a1/data/talks.js#L144) | 地の文 | カゲヒョウが、三人の 足もとで まるくなった。……三人とも、しばらく うごけなかった。 | kage<br>w\_three |
| <a id="ch02-00910"></a>[ch02-00910](../../../lab/content-phase5-3-a1/data/talks.js#L144) | 地の文 | 影の猫は、杖を 見て、フィンを 見て、それから 大きな あくびをした。 | kage<br>いつでも |
| <a id="ch02-00911"></a>[ch02-00911](../../../lab/content-phase5-3-a1/data/talks.js#L144) | 地の文 | ごろごろ。階段が、少し ふるえる。 | 同上 |
| <a id="ch02-00912"></a>[ch02-00912](../../../lab/content-phase5-3-a1/data/talks.js#L148) | バルドル / uncle / sad | ロッタが 「名前の消えない 鉄は ないの」って 聞くんだ。……ねえんだよなあ。考えとくって 言ったが。 | uncle<br>step=xx&amp;!back\_losthammer |
| <a id="ch02-00913"></a>[ch02-00913](../../../lab/content-phase5-3-a1/data/talks.js#L149) | バルドル / uncle / laugh | うちの姪だ！ なに？ 知ってる？ わはは、もう一回 言っとく！ うちの姪だ！ | uncle<br>step&gt;=j3&amp;!step&gt;=j4 |
| <a id="ch02-00914"></a>[ch02-00914](../../../lab/content-phase5-3-a1/data/talks.js#L150) | バルドル / uncle / think | 小さいころ、じいさまの 金づちを 持って、屋根に のぼってな。……おりられなく なって、金づちだけ なくした。 | uncle<br>step&gt;=m1&amp;!back\_losthammer&amp;took |
| <a id="ch02-03576"></a>[ch02-03576](../../../lab/content-phase5-3-a1/data/talks.js#L151) | バルドル / uncle / happy | しーっ。金づちは 今度こそ、いちばん 低いとこに しまったぞ。……何 笑ってる、ロッタ！ | uncle<br>back\_losthammer |
| <a id="ch02-00915"></a>[ch02-00915](../../../lab/content-phase5-3-a1/data/talks.js#L152) | バルドル / uncle / happy | ここの つららは とけないんだ。杖にして、手の とこにだけ 革を 巻いてやった。 | uncle<br>いつでも |
| <a id="ch02-00916"></a>[ch02-00916](../../../lab/content-phase5-3-a1/data/talks.js#L152) | バルドル / uncle / laugh | 雪の日の 炉ばたは、町じゅうの じじいが 集まるんだ。おれも じじいか？ わはは！ | 同上 |
| <a id="ch02-00917"></a>[ch02-00917](../../../lab/content-phase5-3-a1/data/talks.js#L154) | ハンネ / hanne / worry | 学院に、パンを たくさん 届けておいたわ。……オーケの ぶんも。 | hanne<br>step=xx |
| <a id="ch02-00918"></a>[ch02-00918](../../../lab/content-phase5-3-a1/data/talks.js#L155) | ハンネ / hanne / wow | 冬至パン、やっと 数が 合ったの！ ……でも、だれが 五つ 焼いたのかしら？ | hanne<br>m\_bread |
| <a id="ch02-00919"></a>[ch02-00919](../../../lab/content-phase5-3-a1/data/talks.js#L156) | ハンネ / hanne / laugh | 空いてる席にも、パンは 置くのよ。帰ってきた時、おなかが すいてるでしょ！ | hanne<br>step&gt;=j3&amp;!step&gt;=j4 |
| <a id="ch02-00920"></a>[ch02-00920](../../../lab/content-phase5-3-a1/data/talks.js#L157) | ハンネ / hanne / think | 冬至パンの 数が、合わないのよねえ。いつも 五つ。……わたしが 食べたんじゃ ないわよ？ | hanne<br>いつでも |
| <a id="ch02-00921"></a>[ch02-00921](../../../lab/content-phase5-3-a1/data/talks.js#L157) | ハンネ / hanne / laugh | 「ふくらめ」！ ……ほら、寒い日ほど よく ふくらむの！ | 同上 |
| <a id="ch02-00922"></a>[ch02-00922](../../../lab/content-phase5-3-a1/data/talks.js#L159) | ボルグ / borg / sad | ……ミケが……学院のほう……ずっと 見てる……。 | borg<br>step=xx&amp;!back\_lostglove |
| <a id="ch02-00923"></a>[ch02-00923](../../../lab/content-phase5-3-a1/data/talks.js#L160) | ボルグ / borg / smile | ……両方……ある……。……あったかいの……二倍じゃ なくて……もっと……。 | borg<br>back\_lostglove |
| <a id="ch02-00924"></a>[ch02-00924](../../../lab/content-phase5-3-a1/data/talks.js#L161) | ボルグ / borg / worry | ……ミケの……子ネコ……けさから……。 | borg<br>step&gt;=m1&amp;!q\_kittens&amp;!q\_kittens2 |
| <a id="ch02-00925"></a>[ch02-00925](../../../lab/content-phase5-3-a1/data/talks.js#L161) | ボルグ / borg / shy | ……片方の手……つめたい……。 | 同上 |
| <a id="ch02-00926"></a>[ch02-00926](../../../lab/content-phase5-3-a1/data/talks.js#L162) | ボルグ / borg / shy | ……いらっしゃい……（やっぱり とても ちいさい声） | borg<br>いつでも |
| <a id="ch02-03577"></a>[ch02-03577](../../../lab/content-phase5-3-a1/data/talks.js#L164) | オーレ / lamper / happy | ちりん、ちりん。うん、いい音だ。……あとは、大きな車輪の音が するぞ！ | lamper<br>step=j2&amp;passed2&amp;at:west |
| <a id="ch02-03578"></a>[ch02-03578](../../../lab/content-phase5-3-a1/data/talks.js#L165) | オーレ / lamper / calm | 赤い帆は 通ったよ。そりの人には、雪の壁が どれほど 高く 見えるかねえ。 | lamper<br>step=j2&amp;passed1&amp;at:west |
| <a id="ch02-03579"></a>[ch02-03579](../../../lab/content-phase5-3-a1/data/talks.js#L166) | オーレ / lamper / think | 荷車は 上、そりは 下。どっちの目からも 光が 見えるといいんだが。 | lamper<br>step=j2&amp;at:west |
| <a id="ch02-00927"></a>[ch02-00927](../../../lab/content-phase5-3-a1/data/talks.js#L167) | オーレ / lamper / calm | 西口の 灯りは、今も わしが 見てる。鈴の音、町まで 届くよ。 | lamper<br>step=xx |
| <a id="ch02-00928"></a>[ch02-00928](../../../lab/content-phase5-3-a1/data/talks.js#L168) | オーレ / lamper / wow | あの曲がり角に、けさ、ちっちゃい 鈴が 二つ 結んであってね。風が 吹くたび、ちりん。 | lamper<br>step&gt;=y1&amp;!step&gt;=x1 |
| <a id="ch02-00929"></a>[ch02-00929](../../../lab/content-phase5-3-a1/data/talks.js#L169) | オーレ / lamper / calm | 空いた席の となりは、いい席だよ。話しかけて ごらん。返事は なくても、灯りが ゆれる。 | lamper<br>step&gt;=j3&amp;!step&gt;=y1 |
| <a id="ch02-00930"></a>[ch02-00930](../../../lab/content-phase5-3-a1/data/talks.js#L170) | オーレ / lamper / laugh | 六つだよ。毎晩、わしが ともすんだから。 | lamper<br>m\_seven |
| <a id="ch02-00931"></a>[ch02-00931](../../../lab/content-phase5-3-a1/data/talks.js#L171) | オーレ / lamper / happy | 冬は 仕事が 早い。昼の四時から、はしごを かついで いるよ。 | lamper<br>いつでも |
| <a id="ch02-00932"></a>[ch02-00932](../../../lab/content-phase5-3-a1/data/talks.js#L171) | オーレ / lamper / think | 六つ ともして、ふりむくと、道が 思ったより 明るい。……ふしぎと、毎晩ね。 | 同上 |
| <a id="ch02-00933"></a>[ch02-00933](../../../lab/content-phase5-3-a1/data/talks.js#L173) | インガ / inga / happy | 秋に、大きな 紙の虫が 来てねえ。「カエス」って 言って、風車の言葉を 置いていったんだよ。……あんたたちの 知り合いだろ？ これ、とっときな。 | inga<br>!ch1:windmill&amp;!ingagift |
| <a id="ch02-00934"></a>[ch02-00934](../../../lab/content-phase5-3-a1/data/talks.js#L173) | 指示 | @give muffler | 同上 |
| <a id="ch02-00935"></a>[ch02-00935](../../../lab/content-phase5-3-a1/data/talks.js#L173) | 指示 | @set ingagift | 同上 |
| <a id="ch02-00936"></a>[ch02-00936](../../../lab/content-phase5-3-a1/data/talks.js#L174) | インガ / inga / wow | 風見どり？ うちの風車には、そんなもの……。……あれ。屋根に、とまってた あとが あるねえ。 | inga<br>m\_cock |
| <a id="ch02-00937"></a>[ch02-00937](../../../lab/content-phase5-3-a1/data/talks.js#L175) | インガ / inga / worry | 吹雪が、ひとつだけ のこってるんだよ。丘の むこうを、行ったり 来たり。帰り道を さがすみたいにさ。 | inga<br>step&gt;=x1&amp;!f\_fubuki |
| <a id="ch02-00938"></a>[ch02-00938](../../../lab/content-phase5-3-a1/data/talks.js#L176) | インガ / inga / worry | 大きな雪だるまが、丘を ころがりまわってるんだよ。ころぶたび、ふとるのさ。 | inga<br>stands:korobi |
| <a id="ch02-03116"></a>[ch02-03116](../../../lab/content-phase5-3-a1/data/talks.js#L176) | インガ / inga / laugh | 池は 凍っても、風車は まわる！ これが なきゃ、朝が 来ないよ！ | 同上 |
| <a id="ch02-00939"></a>[ch02-00939](../../../lab/content-phase5-3-a1/data/talks.js#L177) | インガ / inga / laugh | 池は 凍っても、風車は まわる！ これが なきゃ、朝が 来ないよ！ | inga<br>いつでも |
| <a id="ch02-03580"></a>[ch02-03580](../../../lab/content-phase5-3-a1/data/talks.js#L179) | ペッテル / petter / sad | 友だちに 元気、ないんだろ。……おれの 兄ちゃんの手紙、読んであげようか。すっげー ねむくなるよ。 | petter<br>step=xx&amp;q\_reel2 |
| <a id="ch02-00941"></a>[ch02-00941](../../../lab/content-phase5-3-a1/data/talks.js#L180) | ペッテル / petter / laugh | 兄ちゃんから 小包！ 海の におい！ すっげー くせえ！ | petter<br>q\_reel2 |
| <a id="ch02-00942"></a>[ch02-00942](../../../lab/content-phase5-3-a1/data/talks.js#L180) | ペッテル / petter / happy | 送ったら、かえってきた！ なあ、ヴェルって すっげーな！ | 同上 |
| <a id="ch02-00943"></a>[ch02-00943](../../../lab/content-phase5-3-a1/data/talks.js#L181) | ペッテル / petter / happy | 雪像くらべ、おれ 三年連続「参加賞」！ | petter<br>step&gt;=j3&amp;!step&gt;=j4 |
| <a id="ch02-00944"></a>[ch02-00944](../../../lab/content-phase5-3-a1/data/talks.js#L182) | ペッテル / petter / sad | 兄ちゃん、冬は 帰ってこないんだ。船が 出せないから。 | petter<br>いつでも |
| <a id="ch02-00945"></a>[ch02-00945](../../../lab/content-phase5-3-a1/data/talks.js#L182) | ペッテル / petter / happy | 凧の糸、足りないんだよなー。糸まきが 一つ、どっか いっちゃってさ。 | 同上 |
| <a id="ch02-00946"></a>[ch02-00946](../../../lab/content-phase5-3-a1/data/talks.js#L183) | かかし / scarecrow / smile | 雪の日は、だれも 来ないね。……きみは、来たね。 | scarecrow<br>いつでも |
| <a id="ch02-03581"></a>[ch02-03581](../../../lab/content-phase5-3-a1/data/talks.js#L187) | マーレン / maren / smile | ここまで くる道、ニルスが かいた 地図で 来たの。角を 曲がるたび、ちっちゃな 矢じるしが 二つずつ。 | maren<br>at:home |
| <a id="ch02-03582"></a>[ch02-03582](../../../lab/content-phase5-3-a1/data/talks.js#L188) | マーレン / maren / happy | そりに ついてた 鈴、知ってる？　あの子が 転ばないように、靴に つけてたの。 | maren<br>いつでも |
| <a id="ch02-03583"></a>[ch02-03583](../../../lab/content-phase5-3-a1/data/talks.js#L188) | マーレン / maren / calm | あら、今度は あの子が わたしを 見つけたのね。 | 同上 |
| <a id="ch02-00951"></a>[ch02-00951](../../../lab/content-phase5-3-a1/data/talks.js#L205) | グレタ / greta / happy | この いす？ ずっと あるのよ。だれの席でも ないけど、かたづけると 部屋が へんなの。 | greta<br>step&gt;=y2 |
| <a id="ch02-00952"></a>[ch02-00952](../../../lab/content-phase5-3-a1/data/talks.js#L205) | グレタ / greta / smile | ティルダの札、いいでしょう。わたしの せなかにも「おかあさん」って はられたわ。 | 同上 |
| <a id="ch02-00953"></a>[ch02-00953](../../../lab/content-phase5-3-a1/data/talks.js#L205) | グレタ / greta / laugh | 見て、この 雪だるま！ 父さんに そっくり！ しゃべらないとこまで！ | greta<br>いつでも |
| <a id="ch02-00955"></a>[ch02-00955](../../../lab/content-phase5-3-a1/data/talks.js#L206) | エイナル / einar / calm | ……手を 見せろ。……杖の まめか。わるくない。 | einar<br>step&gt;=y2 |
| <a id="ch02-00956"></a>[ch02-00956](../../../lab/content-phase5-3-a1/data/talks.js#L206) | エイナル / einar / think | ……風が、北だ。あしたは 晴れる。 | 同上 |
| <a id="ch02-00957"></a>[ch02-00957](../../../lab/content-phase5-3-a1/data/talks.js#L206) | エイナル / einar / calm | ……屋台の 柱。ほぞが、あまい。（なおしはじめた） | einar<br>いつでも |
| <a id="ch02-00960"></a>[ch02-00960](../../../lab/content-phase5-3-a1/data/talks.js#L207) | ヨルン / yorn / calm | ばあさんはな、春に なると、あの花を……。……うむ。もう少しで、出てくる。 | yorn<br>spoon\_kept |
| <a id="ch02-00961"></a>[ch02-00961](../../../lab/content-phase5-3-a1/data/talks.js#L207) | ヨルン / yorn / happy | 火の そばへ おいで。ほれ、ここが いちばん……ぬくい。ぬくい、は 言えたぞ。 | yorn<br>step&gt;=y2 |
| <a id="ch02-00962"></a>[ch02-00962](../../../lab/content-phase5-3-a1/data/talks.js#L207) | ヨルン / yorn / laugh | 人が 多いのう。ほっほ。ティルダ、手を はなすでないぞ。……はなさんでくれ。 | yorn<br>いつでも |
| <a id="ch02-03584"></a>[ch02-03584](../../../lab/content-phase5-3-a1/data/talks.js#L208) | ティルダ / tilda / smile | ここ、見て！　にいちゃんの ほっぺに、じいちゃんが そばかす かき足したの！ | tilda<br>q\_homework2 |
| <a id="ch02-00965"></a>[ch02-00965](../../../lab/content-phase5-3-a1/data/talks.js#L208) | ティルダ / tilda / happy | これは「なべ」。これは「とけい」。……これは、「じいちゃん」。うごくから、はりにくいの。 | tilda<br>step&gt;=y2 |
| <a id="ch02-00966"></a>[ch02-00966](../../../lab/content-phase5-3-a1/data/talks.js#L208) | ティルダ / tilda / laugh | おにいちゃん、りんごあめ！ りんごあめ！ りんごあめ！ | tilda<br>いつでも |
| <a id="ch02-03585"></a>[ch02-03585](../../../lab/content-phase5-3-a1/data/talks.js#L209) | 名の塔の主 / kagebito / smile | フィン。ロッタ。ニルス。……きょうも、三人。 | kagebito<br>step&gt;=y1 |
| <a id="ch02-03586"></a>[ch02-03586](../../../lab/content-phase5-3-a1/data/talks.js#L209) | 名の塔の主 / kagebito / calm | こんなに しずかだとね、戸口で 靴の雪を 落とす音まで 聞こえるの。 | 同上 |
| <a id="ch02-00970"></a>[ch02-00970](../../../lab/content-phase5-3-a1/data/talks.js#L209) | 名の塔の主 / kagebito / calm | ……あの子、まだ 窓のそばに いるわ。 | kagebito<br>いつでも |
| <a id="ch02-00971"></a>[ch02-00971](../../../lab/content-phase5-3-a1/data/talks.js#L210) | 地の文 | フィンは、だれも いない席に、小さく おじぎを した。 | feastseat<br>いつでも |

<a id="duo"></a>

## 人どうしの会話

| ID・出典 | 区分／話者 | 原文・指示 | 呼出箇所・条件 |
|---|---|---|---|
| <a id="ch02-03587"></a>[ch02-03587](../../../lab/content-phase5-3-a1/data/talks.js#L191) | グレタ / greta / happy | 道が 見えたら、すぐ 後ろで、ちりん、ちりん！ | duo.g\_m<br>ソルベリの町　step=j3 |
| <a id="ch02-03588"></a>[ch02-03588](../../../lab/content-phase5-3-a1/data/talks.js#L192) | マーレン / maren / smile | やっと 曲がれたって、ほっとしちゃって。気づいたら わたしまで 口で、ちりんって。 | 同上 |
| <a id="ch02-03589"></a>[ch02-03589](../../../lab/content-phase5-3-a1/data/talks.js#L194) | ティルダ / tilda / happy | おとうさん、にいちゃんの まね できる？ | duo.e\_t<br>ソルベリの町　step=j3 |
| <a id="ch02-03590"></a>[ch02-03590](../../../lab/content-phase5-3-a1/data/talks.js#L195) | エイナル / einar / think | ……こうか。 | 同上 |
| <a id="ch02-03591"></a>[ch02-03591](../../../lab/content-phase5-3-a1/data/talks.js#L196) | 地の文 | パンを さす指の 先が、フィンの 杖と そっくりに 曲がった。 | 同上 |
| <a id="ch02-00981"></a>[ch02-00981](../../../lab/content-phase5-3-a1/data/talks.js#L198) | ヘーゲル / hegel / calm | ……しーっ。 | duo.h\_l<br>大図書館　step&gt;=m1&amp;!step&gt;=y2 |
| <a id="ch02-00982"></a>[ch02-00982](../../../lab/content-phase5-3-a1/data/talks.js#L87) | リブラ / libra / happy | シーーーッ！！ | 同上 |
| <a id="ch02-00983"></a>[ch02-00983](../../../lab/content-phase5-3-a1/data/talks.js#L200) | ヘーゲル / hegel / happy | ……たいへん、けっこうです。（目に 羽を あてている） | 同上 |
| <a id="ch02-00984"></a>[ch02-00984](../../../lab/content-phase5-3-a1/data/talks.js#L202) | ブリュン / brun / smug | アクセル。受け身が 二語 おそい。 | duo.a\_b<br>中庭　step&gt;=x1&amp;w\_axel2 |
| <a id="ch02-00985"></a>[ch02-00985](../../../lab/content-phase5-3-a1/data/talks.js#L203) | アクセル / axel / pout | 雪の せいです。 | 同上 |
| <a id="ch02-00986"></a>[ch02-00986](../../../lab/content-phase5-3-a1/data/talks.js#L204) | ブリュン / brun / smile | あしたは 雪が ないぞ。言いわけを 考えときな。 | 同上 |

<a id="tags"></a>

## 名札（字・おぼえ書き・もらう会話）

| ID・出典 | 区分／話者 | 原文・指示 | 呼出箇所・条件 |
|---|---|---|---|
| <a id="ch02-00987"></a>[ch02-00987](../../../lab/content-phase5-3-a1/data/tags.js#L11) | 名札 | オーケ | tag.pupilB<br>w4　談話室 |
| <a id="ch02-00988"></a>[ch02-00988](../../../lab/content-phase5-3-a1/data/tags.js#L11) | 字の様子 | ねむそうな字。さいごの一画が、紙のはしまで のびている | tag.pupilB |
| <a id="ch02-00989"></a>[ch02-00989](../../../lab/content-phase5-3-a1/data/tags.js#L11) | しるし | まくら | 同上 |
| <a id="ch02-00990"></a>[ch02-00990](../../../lab/content-phase5-3-a1/data/tags.js#L13) | おぼえ書き | 一枚目の名札。書きながら 寝てしまった。 | 同上 |
| <a id="ch02-00991"></a>[ch02-00991](../../../lab/content-phase5-3-a1/data/tags.js#L13) | おぼえ書き | 家の言葉は『ソム』。言うと、自分が 寝てしまう。 | 同上 |
| <a id="ch02-00992"></a>[ch02-00992](../../../lab/content-phase5-3-a1/data/tags.js#L13) | おぼえ書き | スープの 温めなおしが じょうず。 | 同上 |
| <a id="ch02-00993"></a>[ch02-00993](../../../lab/content-phase5-3-a1/data/tags.js#L13) | おぼえ書き | 起きているところを、だれも あまり 見たことが ない。 | 同上 |
| <a id="ch02-00994"></a>[ch02-00994](../../../lab/content-phase5-3-a1/data/tags.js#L14) | 名札 | ロッタ | tag.lotta<br>w4　談話室 |
| <a id="ch02-00995"></a>[ch02-00995](../../../lab/content-phase5-3-a1/data/tags.js#L14) | 字の様子 | 大きすぎて、紙から はみだした字 | tag.lotta |
| <a id="ch02-00996"></a>[ch02-00996](../../../lab/content-phase5-3-a1/data/tags.js#L14) | しるし | ハンマー | 同上 |
| <a id="ch02-00997"></a>[ch02-00997](../../../lab/content-phase5-3-a1/data/tags.js#L16) | おぼえ書き | 毎朝、ニルスの名前を 大声で 呼ぶ。 | 同上 |
| <a id="ch02-00998"></a>[ch02-00998](../../../lab/content-phase5-3-a1/data/tags.js#L16) | おぼえ書き | 字は にがて。でも、名前は だれより 大きく 書いた。 | 同上 |
| <a id="ch02-00999"></a>[ch02-00999](../../../lab/content-phase5-3-a1/data/tags.js#L16) | おぼえ書き | じいさまの歌を、三百番まで 歌える。 | 同上 |
| <a id="ch02-01000"></a>[ch02-01000](../../../lab/content-phase5-3-a1/data/tags.js#L16) | おぼえ書き | 氷の上で、一度も ころばない。 | 同上 |
| <a id="ch02-03918"></a>[ch02-03918](../../../lab/content-phase5-3-a1/data/tags.js#L15) | ロッタ / lotta / laugh | まかせて！　いちばん 大きく 書くからね！ | tag.lotta.ask<br>名札を書いてもらう |
| <a id="ch02-03919"></a>[ch02-03919](../../../lab/content-phase5-3-a1/data/tags.js#L15) | 指示 | @cue lottaTag | 同上 |
| <a id="ch02-03920"></a>[ch02-03920](../../../lab/content-phase5-3-a1/data/tags.js#L15) | 地の文 | 「ロッ」で、紙が いっぱいに なった。「タ」は、半分 はみだした。 | 同上 |
| <a id="ch02-03921"></a>[ch02-03921](../../../lab/content-phase5-3-a1/data/tags.js#L15) | ニルス / nils / smile | ……「タ」の 続き、机に 書いてあるよ。 | 同上 |
| <a id="ch02-01001"></a>[ch02-01001](../../../lab/content-phase5-3-a1/data/tags.js#L17) | 名札 | フィン | tag.fin<br>w4　談話室 |
| <a id="ch02-01002"></a>[ch02-01002](../../../lab/content-phase5-3-a1/data/tags.js#L17) | 字の様子 | ていねいで、少し ふるえた字 | tag.fin |
| <a id="ch02-01003"></a>[ch02-01003](../../../lab/content-phase5-3-a1/data/tags.js#L17) | しるし | スプーン | 同上 |
| <a id="ch02-01004"></a>[ch02-01004](../../../lab/content-phase5-3-a1/data/tags.js#L19) | おぼえ書き | 自分の名札。自分に わたした。 | 同上 |
| <a id="ch02-01005"></a>[ch02-01005](../../../lab/content-phase5-3-a1/data/tags.js#L19) | おぼえ書き | 十七歳の 誕生日は、冬至の夜。 | 同上 |
| <a id="ch02-01006"></a>[ch02-01006](../../../lab/content-phase5-3-a1/data/tags.js#L19) | おぼえ書き | 港の 父さんと 母さんは、船大工。 | 同上 |
| <a id="ch02-03922"></a>[ch02-03922](../../../lab/content-phase5-3-a1/data/tags.js#L18) | フィン / fin / think | 自分の名前か。……なんだか、きんちょうする。 | tag.fin.ask<br>名札を書いてもらう |
| <a id="ch02-03923"></a>[ch02-03923](../../../lab/content-phase5-3-a1/data/tags.js#L18) | 指示 | @cue finTag | 同上 |
| <a id="ch02-03924"></a>[ch02-03924](../../../lab/content-phase5-3-a1/data/tags.js#L18) | 地の文 | 一画ずつ ていねいに。それでも、字は 少し ふるえた。 | 同上 |
| <a id="ch02-03925"></a>[ch02-03925](../../../lab/content-phase5-3-a1/data/tags.js#L18) | ロッタ / lotta / think | 横のこれ、おたまじゃくし？ | 同上 |
| <a id="ch02-03926"></a>[ch02-03926](../../../lab/content-phase5-3-a1/data/tags.js#L18) | フィン / fin / shy | ……スプーン。 | 同上 |
| <a id="ch02-01007"></a>[ch02-01007](../../../lab/content-phase5-3-a1/data/tags.js#L20) | 名札 | モルテン | tag.morten<br>w5　ウル語教室 |
| <a id="ch02-01008"></a>[ch02-01008](../../../lab/content-phase5-3-a1/data/tags.js#L20) | 字の様子 | まるくて、パンくずの ついた字 | tag.morten |
| <a id="ch02-01009"></a>[ch02-01009](../../../lab/content-phase5-3-a1/data/tags.js#L20) | しるし | まるパン | 同上 |
| <a id="ch02-01010"></a>[ch02-01010](../../../lab/content-phase5-3-a1/data/tags.js#L22) | おぼえ書き | ウル語の先生。失敗は 加点。 | 同上 |
| <a id="ch02-01011"></a>[ch02-01011](../../../lab/content-phase5-3-a1/data/tags.js#L22) | おぼえ書き | パン屋の子なのに、「ふくらめ」が 言えなかった。 | 同上 |
| <a id="ch02-01012"></a>[ch02-01012](../../../lab/content-phase5-3-a1/data/tags.js#L22) | おぼえ書き | 昼でも、七つ目の塔を おぼえている。 | 同上 |
| <a id="ch02-03592"></a>[ch02-03592](../../../lab/content-phase5-3-a1/data/tags.js#L21) | モルテン / morten / happy | わたしのも 一枚？　……しまった。字の上に、パンくずまで ついてしまった。 | tag.morten.ask<br>名札を書いてもらう |
| <a id="ch02-01013"></a>[ch02-01013](../../../lab/content-phase5-3-a1/data/tags.js#L23) | 名札 | ヨハンナ | tag.johanna<br>m1　ウル語教室 |
| <a id="ch02-01014"></a>[ch02-01014](../../../lab/content-phase5-3-a1/data/tags.js#L23) | 字の様子 | 骨の爪あとが、三本。「ヨ」と 読める | tag.johanna |
| <a id="ch02-01015"></a>[ch02-01015](../../../lab/content-phase5-3-a1/data/tags.js#L23) | しるし | （しっぽの先の あと） | 同上 |
| <a id="ch02-01016"></a>[ch02-01016](../../../lab/content-phase5-3-a1/data/tags.js#L25) | おぼえ書き | 手のひら竜の 骨。モルテン先生の 古い友だち。 | 同上 |
| <a id="ch02-01017"></a>[ch02-01017](../../../lab/content-phase5-3-a1/data/tags.js#L25) | おぼえ書き | 生きていたころは、よく パンを 盗んだらしい。 | 同上 |
| <a id="ch02-03593"></a>[ch02-03593](../../../lab/content-phase5-3-a1/data/tags.js#L24) | モルテン / morten / smile | ヨハンナ、フィン君が 来たよ。 | tag.johanna.ask<br>名札を書いてもらう |
| <a id="ch02-03594"></a>[ch02-03594](../../../lab/content-phase5-3-a1/data/tags.js#L24) | 地の文 | 骨のしっぽが とん、とん、とん。紙の上に、小さな「ヨ」が 残った。 | 同上 |
| <a id="ch02-01018"></a>[ch02-01018](../../../lab/content-phase5-3-a1/data/tags.js#L26) | 名札 | オーディル | tag.odile<br>o1b　大広間 |
| <a id="ch02-01019"></a>[ch02-01019](../../../lab/content-phase5-3-a1/data/tags.js#L26) | 字の様子 | 細くて、まっすぐな字。肩書は ない | tag.odile |
| <a id="ch02-01020"></a>[ch02-01020](../../../lab/content-phase5-3-a1/data/tags.js#L26) | しるし | 七本の 線（一本だけ 短い） | 同上 |
| <a id="ch02-01021"></a>[ch02-01021](../../../lab/content-phase5-3-a1/data/tags.js#L28) | おぼえ書き | ハルヴェルン魔法学院の 校長。 | 同上 |
| <a id="ch02-01022"></a>[ch02-01022](../../../lab/content-phase5-3-a1/data/tags.js#L28) | おぼえ書き | 長いあいだ、影を 数えないように、数えていた。 | 同上 |
| <a id="ch02-01023"></a>[ch02-01023](../../../lab/content-phase5-3-a1/data/tags.js#L28) | おぼえ書き | さいきん、数えるのを やめた。 | 同上 |
| <a id="ch02-03595"></a>[ch02-03595](../../../lab/content-phase5-3-a1/data/tags.js#L27) | オーディル / odile / think | ここに「校長」と 書くのかい？　……そうか。オーディル、とだけ。ひさしぶりだね。 | tag.odile.ask<br>名札を書いてもらう |
| <a id="ch02-01024"></a>[ch02-01024](../../../lab/content-phase5-3-a1/data/tags.js#L29) | 名札 | アクセル | tag.axel<br>m1　中庭 |
| <a id="ch02-01025"></a>[ch02-01025](../../../lab/content-phase5-3-a1/data/tags.js#L29) | 字の様子 | はねと はらいが、やけに りっぱな字。うらに「借りは 返す」 | tag.axel |
| <a id="ch02-01026"></a>[ch02-01026](../../../lab/content-phase5-3-a1/data/tags.js#L29) | しるし | 前髪 | 同上 |
| <a id="ch02-01027"></a>[ch02-01027](../../../lab/content-phase5-3-a1/data/tags.js#L31) | おぼえ書き | 手のひらに、夜の自分からの 手紙を 書いている。 | 同上 |
| <a id="ch02-01028"></a>[ch02-01028](../../../lab/content-phase5-3-a1/data/tags.js#L31) | おぼえ書き | 「ありがとう」が 言えなかった びんが、二十六本。 | 同上 |
| <a id="ch02-01029"></a>[ch02-01029](../../../lab/content-phase5-3-a1/data/tags.js#L31) | おぼえ書き | 昼になると、塔のことを わすれる。 | 同上 |
| <a id="ch02-03596"></a>[ch02-03596](../../../lab/content-phase5-3-a1/data/tags.js#L30) | アクセル / axel / smug | 名札？ ……一枚だけだぞ。 | tag.axel.ask<br>名札を書いてもらう |
| <a id="ch02-03597"></a>[ch02-03597](../../../lab/content-phase5-3-a1/data/tags.js#L30) | 地の文 | 裏には 細い字で「借りは 返す」。 | 同上 |
| <a id="ch02-01030"></a>[ch02-01030](../../../lab/content-phase5-3-a1/data/tags.js#L32) | 名札 | マーレン | tag.maren<br>j3　ソルベリの町 |
| <a id="ch02-01031"></a>[ch02-01031](../../../lab/content-phase5-3-a1/data/tags.js#L32) | 字の様子 | 小さくて、いそいで 書きなれた字 | tag.maren |
| <a id="ch02-01032"></a>[ch02-01032](../../../lab/content-phase5-3-a1/data/tags.js#L32) | しるし | 編みかけの 手袋 | 同上 |
| <a id="ch02-01033"></a>[ch02-01033](../../../lab/content-phase5-3-a1/data/tags.js#L34) | おぼえ書き | ニルスの母さん。看護人。 | 同上 |
| <a id="ch02-01034"></a>[ch02-01034](../../../lab/content-phase5-3-a1/data/tags.js#L34) | おぼえ書き | 人ごみの中で、まよわず ニルスの まえに 立った。 | 同上 |
| <a id="ch02-01035"></a>[ch02-01035](../../../lab/content-phase5-3-a1/data/tags.js#L34) | おぼえ書き | 毎朝、お弁当に 名札を つける。 | 同上 |
| <a id="ch02-03598"></a>[ch02-03598](../../../lab/content-phase5-3-a1/data/tags.js#L33) | マーレン / maren / smile | いつもはね、お弁当に あの子の名前を 書くの。……今日は 母さんの番ね。 | tag.maren.ask<br>名札を書いてもらう |
| <a id="ch02-01036"></a>[ch02-01036](../../../lab/content-phase5-3-a1/data/tags.js#L35) | 名札 | ヨルン | tag.yorn<br>j3　ソルベリの町 |
| <a id="ch02-01037"></a>[ch02-01037](../../../lab/content-phase5-3-a1/data/tags.js#L35) | 字の様子 | 大きな「じい」。その横に、ゆっくり なぞった「ヨルン」 | tag.yorn |
| <a id="ch02-01038"></a>[ch02-01038](../../../lab/content-phase5-3-a1/data/tags.js#L35) | しるし | （なにか 描こうとして、やめた あと） | 同上 |
| <a id="ch02-01039"></a>[ch02-01039](../../../lab/content-phase5-3-a1/data/tags.js#L37) | おぼえ書き | フィンの じいちゃん。 | 同上 |
| <a id="ch02-01040"></a>[ch02-01040](../../../lab/content-phase5-3-a1/data/tags.js#L37) | おぼえ書き | ものの名前が、また 少し へった。 | 同上 |
| <a id="ch02-01041"></a>[ch02-01041](../../../lab/content-phase5-3-a1/data/tags.js#L37) | おぼえ書き | 春になると、花の話を してくれる。 | 同上 |
| <a id="ch02-03599"></a>[ch02-03599](../../../lab/content-phase5-3-a1/data/tags.js#L36) | ヨルン / yorn / think | ほれ、「じい」。……そうじゃった、ヨルンじゃ。二つ 書いても ええかの。 | tag.yorn.ask<br>名札を書いてもらう |
| <a id="ch02-01042"></a>[ch02-01042](../../../lab/content-phase5-3-a1/data/tags.js#L38) | 名札 | ティルダ | tag.tilda<br>j3　ソルベリの町 |
| <a id="ch02-01043"></a>[ch02-01043](../../../lab/content-phase5-3-a1/data/tags.js#L38) | 字の様子 | 枠から はみださない、よく けいこした字 | tag.tilda |
| <a id="ch02-01044"></a>[ch02-01044](../../../lab/content-phase5-3-a1/data/tags.js#L38) | しるし | 花（花びらが 六まい） | 同上 |
| <a id="ch02-01045"></a>[ch02-01045](../../../lab/content-phase5-3-a1/data/tags.js#L40) | おぼえ書き | フィンの妹。八つ。 | 同上 |
| <a id="ch02-01046"></a>[ch02-01046](../../../lab/content-phase5-3-a1/data/tags.js#L40) | おぼえ書き | 家じゅうの ものに、名前の札を はっている。 | 同上 |
| <a id="ch02-01047"></a>[ch02-01047](../../../lab/content-phase5-3-a1/data/tags.js#L40) | おぼえ書き | おにいちゃんが いない時、ぜんぶ おぼえている。 | 同上 |
| <a id="ch02-03600"></a>[ch02-03600](../../../lab/content-phase5-3-a1/data/tags.js#L39) | ティルダ / tilda / happy | にいちゃん、見てて。線から ぜったい はみださないんだから。 | tag.tilda.ask<br>名札を書いてもらう |
| <a id="ch02-01048"></a>[ch02-01048](../../../lab/content-phase5-3-a1/data/tags.js#L10) | 名札 | ニルス | tag.nils<br>j4　中庭 |
| <a id="ch02-01049"></a>[ch02-01049](../../../lab/content-phase5-3-a1/data/tags.js#L41) | 字の様子 | 小さくて、しずかで、まっすぐな字 | tag.nils |
| <a id="ch02-01050"></a>[ch02-01050](../../../lab/content-phase5-3-a1/data/tags.js#L41) | しるし | （なにも 描いていない。すこしだけ、余白が 広い） | 同上 |
| <a id="ch02-03601"></a>[ch02-03601](../../../lab/content-phase5-3-a1/data/tags.js#L42) | おぼえ書き | 名札を 帳面に とじてくれた。 | 同上 |
| <a id="ch02-03602"></a>[ch02-03602](../../../lab/content-phase5-3-a1/data/tags.js#L42) | おぼえ書き | 扉に、名前を 聞きかえされた。 | 同上 |
| <a id="ch02-03603"></a>[ch02-03603](../../../lab/content-phase5-3-a1/data/tags.js#L42) | おぼえ書き | この一枚は、自分から 書いてくれた。 | 同上 |
| <a id="ch02-01054"></a>[ch02-01054](../../../lab/content-phase5-3-a1/data/tags.js#L43) | 名札 | エイナル | tag.einar<br>y2　フィンの家 |
| <a id="ch02-01055"></a>[ch02-01055](../../../lab/content-phase5-3-a1/data/tags.js#L43) | 字の様子 | 板に けずったような、かたい字 | tag.einar |
| <a id="ch02-01056"></a>[ch02-01056](../../../lab/content-phase5-3-a1/data/tags.js#L19) | しるし | 船 | 同上 |
| <a id="ch02-01057"></a>[ch02-01057](../../../lab/content-phase5-3-a1/data/tags.js#L43) | おぼえ書き | フィンの父さん。船大工。 | 同上 |
| <a id="ch02-01058"></a>[ch02-01058](../../../lab/content-phase5-3-a1/data/tags.js#L43) | おぼえ書き | 口より 先に、手が うごく。 | 同上 |
| <a id="ch02-01059"></a>[ch02-01059](../../../lab/content-phase5-3-a1/data/tags.js#L43) | おぼえ書き | 言葉を 渡してやれなかったと、気に している。 | 同上 |
| <a id="ch02-01060"></a>[ch02-01060](../../../lab/content-phase5-3-a1/data/tags.js#L44) | 名札 | グレタ | tag.greta<br>y2　フィンの家 |
| <a id="ch02-01061"></a>[ch02-01061](../../../lab/content-phase5-3-a1/data/tags.js#L44) | 字の様子 | 笑いながら 書いて、にじんだ字 | tag.greta |
| <a id="ch02-01062"></a>[ch02-01062](../../../lab/content-phase5-3-a1/data/tags.js#L44) | しるし | 船と、四人 | 同上 |
| <a id="ch02-01063"></a>[ch02-01063](../../../lab/content-phase5-3-a1/data/tags.js#L44) | おぼえ書き | フィンの母さん。船大工。 | 同上 |
| <a id="ch02-01064"></a>[ch02-01064](../../../lab/content-phase5-3-a1/data/tags.js#L44) | おぼえ書き | 笑いながら 泣く。 | 同上 |
| <a id="ch02-01065"></a>[ch02-01065](../../../lab/content-phase5-3-a1/data/tags.js#L44) | おぼえ書き | ティルダと おなじ くせっ毛。 | 同上 |
| <a id="ch02-01066"></a>[ch02-01066](../../../lab/content-phase5-3-a1/data/tags.js#L47) | 名札 | リヴ | tag.pupilA<br>w5　中庭 |
| <a id="ch02-01067"></a>[ch02-01067](../../../lab/content-phase5-3-a1/data/tags.js#L47) | 字の様子 | はしりがきで、点が ぜんぶ まる | tag.pupilA |
| <a id="ch02-01068"></a>[ch02-01068](../../../lab/content-phase5-3-a1/data/tags.js#L47) | しるし | 青い 髪どめ | 同上 |
| <a id="ch02-01069"></a>[ch02-01069](../../../lab/content-phase5-3-a1/data/tags.js#L49) | おぼえ書き | おさげの 同級生。「火、見た？」が くちぐせ。 | 同上 |
| <a id="ch02-01070"></a>[ch02-01070](../../../lab/content-phase5-3-a1/data/tags.js#L49) | おぼえ書き | 雪だるまを 作ったことも、わすれる。 | 同上 |
| <a id="ch02-01071"></a>[ch02-01071](../../../lab/content-phase5-3-a1/data/tags.js#L49) | おぼえ書き | オーケを 起こす係。 | 同上 |
| <a id="ch02-01072"></a>[ch02-01072](../../../lab/content-phase5-3-a1/data/tags.js#L48) | リヴ / pupilA / happy | 名札？ 書く書く！ ……ねえ、この紙、だれと だれのが あるの？ | tag.pupilA.ask<br>名札を書いてもらう |
| <a id="ch02-01073"></a>[ch02-01073](../../../lab/content-phase5-3-a1/data/tags.js#L49) | リヴ / pupilA / think | あっ、もう三枚も！　ね、わたしの点々、みんな まんまるに してみたの。 | 同上 |
| <a id="ch02-01074"></a>[ch02-01074](../../../lab/content-phase5-3-a1/data/tags.js#L50) | 名札 | シグネ | tag.pupilC<br>m1　大広間 |
| <a id="ch02-01075"></a>[ch02-01075](../../../lab/content-phase5-3-a1/data/tags.js#L50) | 字の様子 | 細くて おしゃれな字。はしに、金の インク | tag.pupilC |
| <a id="ch02-01076"></a>[ch02-01076](../../../lab/content-phase5-3-a1/data/tags.js#L50) | しるし | ケープの すそ | 同上 |
| <a id="ch02-01077"></a>[ch02-01077](../../../lab/content-phase5-3-a1/data/tags.js#L52) | おぼえ書き | うわさに くわしい 同級生。 | 同上 |
| <a id="ch02-01078"></a>[ch02-01078](../../../lab/content-phase5-3-a1/data/tags.js#L52) | おぼえ書き | 雪だるまにも、流行が あるという。 | 同上 |
| <a id="ch02-01079"></a>[ch02-01079](../../../lab/content-phase5-3-a1/data/tags.js#L51) | シグネ / pupilC / smug | いいわよ。ただし、金の インクで 書かせてね。 | tag.pupilC.ask<br>名札を書いてもらう |
| <a id="ch02-01080"></a>[ch02-01080](../../../lab/content-phase5-3-a1/data/tags.js#L52) | シグネ / pupilC / smile | 名前は、毎日 着るもの。……って、わたしが いま 考えたの。 | 同上 |
| <a id="ch02-01081"></a>[ch02-01081](../../../lab/content-phase5-3-a1/data/tags.js#L53) | 名札 | ヘーゲル | tag.hegel<br>w5　大図書館 |
| <a id="ch02-01082"></a>[ch02-01082](../../../lab/content-phase5-3-a1/data/tags.js#L53) | 字の様子 | 目録と おなじ、かざりの ない字 | tag.hegel |
| <a id="ch02-01083"></a>[ch02-01083](../../../lab/content-phase5-3-a1/data/tags.js#L53) | しるし | 羽 | 同上 |
| <a id="ch02-01084"></a>[ch02-01084](../../../lab/content-phase5-3-a1/data/tags.js#L55) | おぼえ書き | 大図書館の 司書。青サギ。 | 同上 |
| <a id="ch02-01085"></a>[ch02-01085](../../../lab/content-phase5-3-a1/data/tags.js#L55) | おぼえ書き | 見習いが できて、うれしいのを かくしている。 | 同上 |
| <a id="ch02-01086"></a>[ch02-01086](../../../lab/content-phase5-3-a1/data/tags.js#L55) | おぼえ書き | 片眼鏡の 予備は、三つ。二つ目は、頭の上。 | 同上 |
| <a id="ch02-01087"></a>[ch02-01087](../../../lab/content-phase5-3-a1/data/tags.js#L54) | ヘーゲル / hegel / think | わたくしの 名前を、ですか。……目録の ほかに 書くのは、はじめてです。 | tag.hegel.ask<br>名札を書いてもらう |
| <a id="ch02-01088"></a>[ch02-01088](../../../lab/content-phase5-3-a1/data/tags.js#L55) | ヘーゲル / hegel / smile | 貸し出し期限は、つけないで おきましょう。 | 同上 |
| <a id="ch02-01089"></a>[ch02-01089](../../../lab/content-phase5-3-a1/data/tags.js#L56) | 名札 | モグ翁 | tag.mogo<br>w5　大温室 |
| <a id="ch02-01090"></a>[ch02-01090](../../../lab/content-phase5-3-a1/data/tags.js#L56) | 字の様子 | 土の ついた指で、ぐいと 書いた字 | tag.mogo |
| <a id="ch02-01091"></a>[ch02-01091](../../../lab/content-phase5-3-a1/data/tags.js#L56) | しるし | 大カブ | 同上 |
| <a id="ch02-01092"></a>[ch02-01092](../../../lab/content-phase5-3-a1/data/tags.js#L58) | おぼえ書き | 温室の あるじ。日の光が まぶしい。 | 同上 |
| <a id="ch02-01093"></a>[ch02-01093](../../../lab/content-phase5-3-a1/data/tags.js#L58) | おぼえ書き | 「あの塔の下は、ずっと 冬の味じゃった」と 言う。 | 同上 |
| <a id="ch02-01094"></a>[ch02-01094](../../../lab/content-phase5-3-a1/data/tags.js#L57) | モグ翁 / mogo / laugh | わしの名か！ 手で 書いて ええかの。 | tag.mogo.ask<br>名札を書いてもらう |
| <a id="ch02-01095"></a>[ch02-01095](../../../lab/content-phase5-3-a1/data/tags.js#L58) | モグ翁 / mogo / happy | ほれ。畑の札と おなじじゃ。書いとけば、なにが 植わっとるか 分かる。 | 同上 |
| <a id="ch02-01096"></a>[ch02-01096](../../../lab/content-phase5-3-a1/data/tags.js#L59) | 名札 | かくれんぼ組 | tag.hidekids<br>m1　中庭 |
| <a id="ch02-01097"></a>[ch02-01097](../../../lab/content-phase5-3-a1/data/tags.js#L59) | 字の様子 | まるく 書いた、六人ぶんの 名前。字が かさなって、一人ずつは 読めない | tag.hidekids |
| <a id="ch02-01098"></a>[ch02-01098](../../../lab/content-phase5-3-a1/data/tags.js#L59) | しるし | 六つの 手のひら | 同上 |
| <a id="ch02-01099"></a>[ch02-01099](../../../lab/content-phase5-3-a1/data/tags.js#L59) | おぼえ書き | 一年生の 六人組。 | 同上 |
| <a id="ch02-01100"></a>[ch02-01100](../../../lab/content-phase5-3-a1/data/tags.js#L59) | おぼえ書き | 六人で 一枚の 名札。呼ぶと、いっせいに 返事を する。 | 同上 |
| <a id="ch02-01101"></a>[ch02-01101](../../../lab/content-phase5-3-a1/data/tags.js#L59) | おぼえ書き | 「もういいよ」の声は、七つ 聞こえた。 | 同上 |
| <a id="ch02-01102"></a>[ch02-01102](../../../lab/content-phase5-3-a1/data/tags.js#L60) | 名札 | ブリュン | tag.brun<br>x1　中庭 |
| <a id="ch02-01103"></a>[ch02-01103](../../../lab/content-phase5-3-a1/data/tags.js#L60) | 字の様子 | 刀で 切ったような、みじかい字 | tag.brun |
| <a id="ch02-01104"></a>[ch02-01104](../../../lab/content-phase5-3-a1/data/tags.js#L60) | しるし | 眼帯 | 同上 |
| <a id="ch02-01105"></a>[ch02-01105](../../../lab/content-phase5-3-a1/data/tags.js#L60) | おぼえ書き | 実技の 先生。 | 同上 |
| <a id="ch02-01106"></a>[ch02-01106](../../../lab/content-phase5-3-a1/data/tags.js#L60) | おぼえ書き | ロッタの 鼻歌に、足を 止めた。 | 同上 |
| <a id="ch02-01107"></a>[ch02-01107](../../../lab/content-phase5-3-a1/data/tags.js#L60) | ブリュン / brun / smug | 名前が ほしけりゃ、勝ってからに しな。 | tag.brun.refuse<br>ことわられる |
| <a id="ch02-01108"></a>[ch02-01108](../../../lab/content-phase5-3-a1/data/tags.js#L61) | 名札 | リブラ | tag.libra<br>m1　大図書館 |
| <a id="ch02-01109"></a>[ch02-01109](../../../lab/content-phase5-3-a1/data/tags.js#L61) | 字の様子 | 羽の かたちに 折った紙。折り目が 三文字に なる | tag.libra |
| <a id="ch02-01110"></a>[ch02-01110](../../../lab/content-phase5-3-a1/data/tags.js#L61) | しるし | 紙の 羽 | 同上 |
| <a id="ch02-01111"></a>[ch02-01111](../../../lab/content-phase5-3-a1/data/tags.js#L61) | おぼえ書き | 本を なおす 見習い司書。もとは 大紙魚。 | 同上 |
| <a id="ch02-01112"></a>[ch02-01112](../../../lab/content-phase5-3-a1/data/tags.js#L61) | おぼえ書き | 「シロイページ、キョウモ、シロイ。……デモ、カルクナイ」 | 同上 |
| <a id="ch02-01113"></a>[ch02-01113](../../../lab/content-phase5-3-a1/data/tags.js#L61) | リブラ / libra / calm | ナフダ？ ……インク、ニガテ。シゴトガ オワッタラ、カンガエル。 | tag.libra.refuse<br>ことわられる |
| <a id="ch02-01114"></a>[ch02-01114](../../../lab/content-phase5-3-a1/data/tags.js#L64) | 名札 | ハンネ | tag.hanne<br>m1　ソルベリの町 |
| <a id="ch02-01115"></a>[ch02-01115](../../../lab/content-phase5-3-a1/data/tags.js#L64) | 字の様子 | ふっくらした、粉まみれの字 | tag.hanne |
| <a id="ch02-01116"></a>[ch02-01116](../../../lab/content-phase5-3-a1/data/tags.js#L64) | しるし | 食パン | 同上 |
| <a id="ch02-01117"></a>[ch02-01117](../../../lab/content-phase5-3-a1/data/tags.js#L66) | おぼえ書き | パン屋。「ふくらめ」が 家の言葉。 | 同上 |
| <a id="ch02-01118"></a>[ch02-01118](../../../lab/content-phase5-3-a1/data/tags.js#L66) | おぼえ書き | 冬至パンの 数が、いつも 五つ 合わない。 | 同上 |
| <a id="ch02-01119"></a>[ch02-01119](../../../lab/content-phase5-3-a1/data/tags.js#L65) | ハンネ / hanne / happy | わたしの名前？ いいわよ、手が 粉だらけだけど！ | tag.hanne.ask<br>名札を書いてもらう |
| <a id="ch02-01120"></a>[ch02-01120](../../../lab/content-phase5-3-a1/data/tags.js#L66) | ハンネ / hanne / laugh | あら、ふっくら 書けた！ 見てちょうだい、この「ハ」！ | 同上 |
| <a id="ch02-01121"></a>[ch02-01121](../../../lab/content-phase5-3-a1/data/tags.js#L67) | 名札 | バルドル | tag.uncle<br>m1　ソルベリの町 |
| <a id="ch02-01122"></a>[ch02-01122](../../../lab/content-phase5-3-a1/data/tags.js#L67) | 字の様子 | 筆より 金づちが にあう、ごつい字 | tag.uncle |
| <a id="ch02-01123"></a>[ch02-01123](../../../lab/content-phase5-3-a1/data/tags.js#L67) | しるし | 金づち | 同上 |
| <a id="ch02-01124"></a>[ch02-01124](../../../lab/content-phase5-3-a1/data/tags.js#L69) | おぼえ書き | ロッタの おじさん。鍛冶屋。 | 同上 |
| <a id="ch02-01125"></a>[ch02-01125](../../../lab/content-phase5-3-a1/data/tags.js#L69) | おぼえ書き | 高いところが、にがて。 | 同上 |
| <a id="ch02-01126"></a>[ch02-01126](../../../lab/content-phase5-3-a1/data/tags.js#L69) | おぼえ書き | 子どものころ、じいさまの 金づちを なくした。 | 同上 |
| <a id="ch02-01127"></a>[ch02-01127](../../../lab/content-phase5-3-a1/data/tags.js#L68) | バルドル / uncle / laugh | おれの名前か！ わはは、伝票いがいに 書くのは ひさしぶりだ！ | tag.uncle.ask<br>名札を書いてもらう |
| <a id="ch02-01128"></a>[ch02-01128](../../../lab/content-phase5-3-a1/data/tags.js#L69) | バルドル / uncle / happy | ほらよ、ぼうず。……紙、やぶけたな。まあ いいか！ | 同上 |
| <a id="ch02-01129"></a>[ch02-01129](../../../lab/content-phase5-3-a1/data/tags.js#L70) | 名札 | ボルグ | tag.borg<br>m1　ソルベリの町 |
| <a id="ch02-01130"></a>[ch02-01130](../../../lab/content-phase5-3-a1/data/tags.js#L70) | 字の様子 | 虫めがねが いるほど 小さな字 | tag.borg |
| <a id="ch02-01131"></a>[ch02-01131](../../../lab/content-phase5-3-a1/data/tags.js#L70) | しるし | 苔の もよう | 同上 |
| <a id="ch02-01132"></a>[ch02-01132](../../../lab/content-phase5-3-a1/data/tags.js#L73) | おぼえ書き | 道具屋の トロル。声が とても 小さい。 | 同上 |
| <a id="ch02-01133"></a>[ch02-01133](../../../lab/content-phase5-3-a1/data/tags.js#L73) | おぼえ書き | 片方だけの 手袋を、ずっと はめている。 | 同上 |
| <a id="ch02-01134"></a>[ch02-01134](../../../lab/content-phase5-3-a1/data/tags.js#L71) | ボルグ / borg / shy | ……名前……？ ……いいよ……。 | tag.borg.ask<br>名札を書いてもらう |
| <a id="ch02-01135"></a>[ch02-01135](../../../lab/content-phase5-3-a1/data/tags.js#L72) | 地の文 | ペンが 見えないほど 大きな手で、見えないほど 小さな字を 書いてくれた。 | 同上 |
| <a id="ch02-01136"></a>[ch02-01136](../../../lab/content-phase5-3-a1/data/tags.js#L73) | ロッタ / lotta / wow | えっ、いま なんて？ 「へたで ごめんね」だって。……ぜんぜん！ | 同上 |
| <a id="ch02-01137"></a>[ch02-01137](../../../lab/content-phase5-3-a1/data/tags.js#L74) | 名札 | オーレ | tag.lamper<br>m1　ソルベリの町 |
| <a id="ch02-01138"></a>[ch02-01138](../../../lab/content-phase5-3-a1/data/tags.js#L74) | 字の様子 | 灯りの下で 書いた、ゆれのある字 | tag.lamper |
| <a id="ch02-01139"></a>[ch02-01139](../../../lab/content-phase5-3-a1/data/tags.js#L74) | しるし | 街灯が 六つ | 同上 |
| <a id="ch02-01140"></a>[ch02-01140](../../../lab/content-phase5-3-a1/data/tags.js#L76) | おぼえ書き | 点灯夫。毎晩、六つの街灯を ともす。 | 同上 |
| <a id="ch02-01141"></a>[ch02-01141](../../../lab/content-phase5-3-a1/data/tags.js#L76) | おぼえ書き | 「灯りは、だれかの『帰ってこい』なんだ」 | 同上 |
| <a id="ch02-01142"></a>[ch02-01142](../../../lab/content-phase5-3-a1/data/tags.js#L75) | オーレ / lamper / happy | わしの名前かね。見たまえ、灯りの下で 書くと、字が 少し ゆれる。 | tag.lamper.ask<br>名札を書いてもらう |
| <a id="ch02-01143"></a>[ch02-01143](../../../lab/content-phase5-3-a1/data/tags.js#L76) | オーレ / lamper / calm | 夜に 読むと、ちょうど よく見えるよ。 | 同上 |
| <a id="ch02-01144"></a>[ch02-01144](../../../lab/content-phase5-3-a1/data/tags.js#L77) | 名札 | インガ | tag.inga<br>m1　風車の丘 |
| <a id="ch02-01145"></a>[ch02-01145](../../../lab/content-phase5-3-a1/data/tags.js#L77) | 字の様子 | 風で 紙が めくれて、二段に なった字 | tag.inga |
| <a id="ch02-01146"></a>[ch02-01146](../../../lab/content-phase5-3-a1/data/tags.js#L77) | しるし | 風車 | 同上 |
| <a id="ch02-01147"></a>[ch02-01147](../../../lab/content-phase5-3-a1/data/tags.js#L79) | おぼえ書き | 粉ひき。家の言葉は「まわれ」。 | 同上 |
| <a id="ch02-01148"></a>[ch02-01148](../../../lab/content-phase5-3-a1/data/tags.js#L79) | おぼえ書き | 風車の上には、むかしから なにも ついていない。 | 同上 |
| <a id="ch02-01149"></a>[ch02-01149](../../../lab/content-phase5-3-a1/data/tags.js#L78) | インガ / inga / happy | あたしの名前？ いいよ、いいよ。ほら、風が 紙を おさえてくれないかねえ。 | tag.inga.ask<br>名札を書いてもらう |
| <a id="ch02-01150"></a>[ch02-01150](../../../lab/content-phase5-3-a1/data/tags.js#L79) | インガ / inga / laugh | おっと、めくれた！ ……まあ、二枚ぶんの つもりで とっときな。 | 同上 |
| <a id="ch02-01151"></a>[ch02-01151](../../../lab/content-phase5-3-a1/data/tags.js#L80) | 名札 | ペッテル | tag.petter<br>m1　風車の丘 |
| <a id="ch02-01152"></a>[ch02-01152](../../../lab/content-phase5-3-a1/data/tags.js#L80) | 字の様子 | えんぴつを ぎゅっと にぎった字 | tag.petter |
| <a id="ch02-01153"></a>[ch02-01153](../../../lab/content-phase5-3-a1/data/tags.js#L80) | しるし | 凧 | 同上 |
| <a id="ch02-01154"></a>[ch02-01154](../../../lab/content-phase5-3-a1/data/tags.js#L82) | おぼえ書き | 町の子ども。凧が 宝もの。 | 同上 |
| <a id="ch02-01155"></a>[ch02-01155](../../../lab/content-phase5-3-a1/data/tags.js#L82) | おぼえ書き | 兄は、遠い港で はたらいている。 | 同上 |
| <a id="ch02-01156"></a>[ch02-01156](../../../lab/content-phase5-3-a1/data/tags.js#L81) | ペッテル / petter / happy | 書ける 書ける！ 兄ちゃんに 習ったから！ | tag.petter.ask<br>名札を書いてもらう |
| <a id="ch02-01157"></a>[ch02-01157](../../../lab/content-phase5-3-a1/data/tags.js#L82) | ペッテル / petter / laugh | すっげー かっこよく 書けた！ な！ | 同上 |
| <a id="ch02-01158"></a>[ch02-01158](../../../lab/content-phase5-3-a1/data/tags.js#L83) | 名札 | トマス | tag.petterbro<br>m1　風車の丘 |
| <a id="ch02-01159"></a>[ch02-01159](../../../lab/content-phase5-3-a1/data/tags.js#L83) | 字の様子 | 半分だけ、潮で にじんだ字 | tag.petterbro |
| <a id="ch02-01160"></a>[ch02-01160](../../../lab/content-phase5-3-a1/data/tags.js#L83) | しるし | 糸まき | 同上 |
| <a id="ch02-01161"></a>[ch02-01161](../../../lab/content-phase5-3-a1/data/tags.js#L83) | おぼえ書き | ペッテルの 兄。遠い港に いる。 | 同上 |
| <a id="ch02-01162"></a>[ch02-01162](../../../lab/content-phase5-3-a1/data/tags.js#L83) | おぼえ書き | 糸まきを 送ったら、小包が かえってきた。 | 同上 |
| <a id="ch02-01163"></a>[ch02-01163](../../../lab/content-phase5-3-a1/data/tags.js#L86) | 名札 | ミケ | tag.mike<br>m1　ソルベリの町 |
| <a id="ch02-01164"></a>[ch02-01164](../../../lab/content-phase5-3-a1/data/tags.js#L86) | 字の様子 | 肉球の あとが、ぺたり | tag.mike |
| <a id="ch02-01165"></a>[ch02-01165](../../../lab/content-phase5-3-a1/data/tags.js#L86) | しるし | （肉球） | 同上 |
| <a id="ch02-01166"></a>[ch02-01166](../../../lab/content-phase5-3-a1/data/tags.js#L86) | おぼえ書き | ボルグの 猫。 | 同上 |
| <a id="ch02-01167"></a>[ch02-01167](../../../lab/content-phase5-3-a1/data/tags.js#L86) | おぼえ書き | 子ネコが 三匹 うまれた。 | 同上 |
| <a id="ch02-01168"></a>[ch02-01168](../../../lab/content-phase5-3-a1/data/tags.js#L87) | 名札 | コケ | tag.kitten1<br>m1　ソルベリの町 |
| <a id="ch02-01169"></a>[ch02-01169](../../../lab/content-phase5-3-a1/data/ch2.js#L1) | 字の様子 | 小さな 肉球の あとが、一つ | tag.kitten1 |
| <a id="ch02-01170"></a>[ch02-01170](../../../lab/content-phase5-3-a1/data/tags.js#L87) | しるし | （とても 小さな 肉球） | 同上 |
| <a id="ch02-01171"></a>[ch02-01171](../../../lab/content-phase5-3-a1/data/tags.js#L87) | おぼえ書き | コケ。まるくなると、苔玉に 見える。 | 同上 |
| <a id="ch02-01172"></a>[ch02-01172](../../../lab/content-phase5-3-a1/data/tags.js#L87) | 名札 | コイシ | tag.kitten2<br>m1　ソルベリの町 |
| <a id="ch02-01173"></a>[ch02-01173](../../../lab/content-phase5-3-a1/data/ch2.js#L1) | 字の様子 | 小さな 肉球の あとが、二つ | tag.kitten2 |
| <a id="ch02-01174"></a>[ch02-01174](../../../lab/content-phase5-3-a1/data/tags.js#L87) | しるし | （とても 小さな 肉球） | 同上 |
| <a id="ch02-01175"></a>[ch02-01175](../../../lab/content-phase5-3-a1/data/tags.js#L87) | おぼえ書き | コイシ。だれの名前を 呼んでも、返事を する。 | 同上 |
| <a id="ch02-01176"></a>[ch02-01176](../../../lab/content-phase5-3-a1/data/tags.js#L87) | 名札 | コショウ | tag.kitten3<br>m1　ソルベリの町 |
| <a id="ch02-01177"></a>[ch02-01177](../../../lab/content-phase5-3-a1/data/ch2.js#L1) | 字の様子 | 小さな 肉球の あとが、三つ | tag.kitten3 |
| <a id="ch02-01178"></a>[ch02-01178](../../../lab/content-phase5-3-a1/data/tags.js#L87) | しるし | （とても 小さな 肉球） | 同上 |
| <a id="ch02-01179"></a>[ch02-01179](../../../lab/content-phase5-3-a1/data/tags.js#L87) | おぼえ書き | コショウ。呼ぶと、返事の かわりに くしゃみを する。 | 同上 |
| <a id="ch02-01188"></a>[ch02-01188](../../../lab/content-phase5-3-a1/data/tags.js#L98) | 名札帳 | （なにも 書いていない。ここだけ、紙が すこし 新しい） | lastPage<br>さいごのページ |
| <a id="ch02-01189"></a>[ch02-01189](../../../lab/content-phase5-3-a1/data/tags.js#L94) | 石の獅子 / lion / calm | 名前か。……ない。わしは、獅子だ。それで 三百年、こまっとらん。 | noTag.lion<br>名札の ないもの |
| <a id="ch02-01190"></a>[ch02-01190](../../../lab/content-phase5-3-a1/data/tags.js#L95) | 地の文 | カゲヒョウは、さしだした紙を くわえて、うれしそうに どこかへ 行ってしまった。……書いては、くれないらしい。 | noTag.kage<br>名札の ないもの |

<a id="sides"></a>

## 寄り道

| ID・出典 | 区分／話者 | 原文・指示 | 呼出箇所・条件 |
|---|---|---|---|
| <a id="ch02-03604"></a>[ch02-03604](../../../lab/content-phase5-3-a1/data/sides.js#L14) | 題 | ロッタの朗読の時間 | side.reading<br>ウル語教室　リヴ　step&gt;=m1&amp;at:class&amp;stars&amp;!step=x2 |
| <a id="ch02-03605"></a>[ch02-03605](../../../lab/content-phase5-3-a1/data/sides.js#L15) | めあて | 火の魔法で、教室の水を 氷にできる？（リヴ） | side.reading.t |
| <a id="ch02-03606"></a>[ch02-03606](../../../lab/content-phase5-3-a1/data/sides.js#L22) | しるべ | 教室の 水ばち。水は、たっぷり ある。 | side.reading.hints |
| <a id="ch02-03607"></a>[ch02-03607](../../../lab/content-phase5-3-a1/data/sides.js#L22) | しるべ | 水を 熱くするのと 反対のことを したい。 | 同上 |
| <a id="ch02-03608"></a>[ch02-03608](../../../lab/content-phase5-3-a1/data/sides.js#L22) | しるべ | 水ばちに「ノン・イグ」。熱を うばおう。 | 同上 |
| <a id="ch02-03609"></a>[ch02-03609](../../../lab/content-phase5-3-a1/data/sides.js#L25) | しるべ | 水ばちに 水が なくなった。アクで もどそう。 | side.reading.now<br>（進みぐあいで かわる） |
| <a id="ch02-03610"></a>[ch02-03610](../../../lab/content-phase5-3-a1/data/sides.js#L26) | しるべ | まだ 沸いている。いったん 熱を 取ってから、冷やしてみよう。 | 同上 |
| <a id="ch02-03611"></a>[ch02-03611](../../../lab/content-phase5-3-a1/data/sides.js#L17) | 地の文 | 本を とじたまま、ロッタが 教科書の つづきを 話している。 | side.reading.ask<br>たのまれる |
| <a id="ch02-03612"></a>[ch02-03612](../../../lab/content-phase5-3-a1/data/sides.js#L18) | ロッタ / lotta / happy | 「火の字が あれば、夏も 冬も すぐそこに」……はい、ここまで！　しつもん！ | 同上 |
| <a id="ch02-03613"></a>[ch02-03613](../../../lab/content-phase5-3-a1/data/sides.js#L19) | リヴ / pupilA / wow | 火の魔法で、氷って 作れるの？ | 同上 |
| <a id="ch02-03614"></a>[ch02-03614](../../../lab/content-phase5-3-a1/data/sides.js#L20) | ロッタ / lotta / brave | できるよ！ ……フィン、やってみせて！ | 同上 |
| <a id="ch02-03615"></a>[ch02-03615](../../../lab/content-phase5-3-a1/data/sides.js#L21) | ニルス / nils / smile | ……水を 入れておいたよ。星の 型も、ある。 | 同上 |
| <a id="ch02-03616"></a>[ch02-03616](../../../lab/content-phase5-3-a1/data/sides.js#L24) | リヴ / pupilA / wow | わっ、湯気！　……冬を 呼ぶには、どうするんだろ？ | side.reading.on<br>とちゅう hotbowl |
| <a id="ch02-03617"></a>[ch02-03617](../../../lab/content-phase5-3-a1/data/sides.js#L29) | 地の文 | ニルスが 氷を 星の型に 合わせた。五つの 角が、ぴたり。 | side.reading.end<br>おわり |
| <a id="ch02-03618"></a>[ch02-03618](../../../lab/content-phase5-3-a1/data/sides.js#L30) | リヴ / pupilA / happy | 氷の星だ！　火の言葉で、夏も 冬も！　……ねえ、春は？　草の字とか？ | 同上 |
| <a id="ch02-03619"></a>[ch02-03619](../../../lab/content-phase5-3-a1/data/sides.js#L31) | ロッタ / lotta / laugh | はい！　つぎの回に やります！ | 同上 |
| <a id="ch02-03620"></a>[ch02-03620](../../../lab/content-phase5-3-a1/data/sides.js#L32) | フィン / fin / think | （……また、ぼく？） | 同上 |
| <a id="ch02-03621"></a>[ch02-03621](../../../lab/content-phase5-3-a1/data/sides.js#L33) | 地の文 | 黒板に「春は？」。その下に「雪に 花はさく？」と、リヴの字。 | 同上 |
| <a id="ch02-03622"></a>[ch02-03622](../../../lab/content-phase5-3-a1/data/sides.js#L36) | 題 | なべのふだ | side.homework<br>フィンの家　ティルダ　step&gt;=y2&amp;at:home |
| <a id="ch02-03623"></a>[ch02-03623](../../../lab/content-phase5-3-a1/data/sides.js#L37) | めあて | 湯気でしめった「なべ」の札を 乾かす。（ティルダ） | side.homework.t |
| <a id="ch02-03624"></a>[ch02-03624](../../../lab/content-phase5-3-a1/data/sides.js#L41) | しるべ | 「なべ」と 書いた紙は、鍋の おなかに はってある。 | side.homework.hints |
| <a id="ch02-03625"></a>[ch02-03625](../../../lab/content-phase5-3-a1/data/sides.js#L41) | しるべ | 濡れた紙の 水だけ 取れれば、字が 残る。 | 同上 |
| <a id="ch02-03626"></a>[ch02-03626](../../../lab/content-phase5-3-a1/data/sides.js#L41) | しるべ | なべに「ノン・アク」。火で あぶらずに、かわかせる。 | 同上 |
| <a id="ch02-03627"></a>[ch02-03627](../../../lab/content-phase5-3-a1/data/sides.js#L39) | ティルダ / tilda / think | なべに「なべ」って 書いてもね、湯気で すぐ はがれるの。 | side.homework.ask<br>たのまれる |
| <a id="ch02-03628"></a>[ch02-03628](../../../lab/content-phase5-3-a1/data/sides.js#L40) | ティルダ / tilda / happy | にいちゃん、これ かわかせる？　わたし、のり 作ってくる！ | 同上 |
| <a id="ch02-03629"></a>[ch02-03629](../../../lab/content-phase5-3-a1/data/sides.js#L44) | 地の文 | くるんと めくれた すみが、ぴんと のびた。兄妹で 紙の両はしを おさえる。 | side.homework.end<br>おわり |
| <a id="ch02-03630"></a>[ch02-03630](../../../lab/content-phase5-3-a1/data/sides.js#L45) | ヨルン / yorn / happy | ……なべ。フィンと ティルダの、なべ。 | 同上 |
| <a id="ch02-03631"></a>[ch02-03631](../../../lab/content-phase5-3-a1/data/sides.js#L46) | ティルダ / tilda / happy | そうそう！　おじいちゃん、それで いいよ。 | 同上 |
| <a id="ch02-03632"></a>[ch02-03632](../../../lab/content-phase5-3-a1/data/sides.js#L47) | 地の文 | ティルダが すみっこに、二人の 小さな 似顔絵を かき足した。 | 同上 |
| <a id="ch02-01191"></a>[ch02-01191](../../../lab/content-phase5-3-a1/data/sides.js#L50) | 題 | ミケの三匹 | side.kittens<br>ソルベリの町　ボルグ　step&gt;=m1 |
| <a id="ch02-01192"></a>[ch02-01192](../../../lab/content-phase5-3-a1/data/sides.js#L50) | めあて | いなくなった 子ネコ三匹を、名前で 呼んで さがす。（道具屋の ボルグ） | side.kittens.t |
| <a id="ch02-01193"></a>[ch02-01193](../../../lab/content-phase5-3-a1/data/sides.js#L59) | しるべ | 名前で 呼べば、見えなくても 返事を する。ひかる、うく、くしゃみ。どれでも。 | side.kittens.hints |
| <a id="ch02-01194"></a>[ch02-01194](../../../lab/content-phase5-3-a1/data/sides.js#L59) | しるべ | 三匹目を 呼ぶと、二匹目が 返事を する。……名前が、ちがうのかも しれない。 | 同上 |
| <a id="ch02-01195"></a>[ch02-01195](../../../lab/content-phase5-3-a1/data/sides.js#L59) | しるべ | ボルグに もう一度 聞こう。こんどは、小さな声を 聞くのが 上手な人と。 | 同上 |
| <a id="ch02-01196"></a>[ch02-01196](../../../lab/content-phase5-3-a1/data/sides.js#L52) | ボルグ / borg / cry | ……子ネコ……三びき……。雪の朝……いなく……。 | side.kittens.ask<br>たのまれる |
| <a id="ch02-01197"></a>[ch02-01197](../../../lab/content-phase5-3-a1/data/sides.js#L53) | ロッタ / lotta / brave | 足あとが 三つ。……これ、三びきが 書いた名札！？　「コケ」と「コイシ」と……「コイシ」！ | 同上 |
| <a id="ch02-01198"></a>[ch02-01198](../../../lab/content-phase5-3-a1/data/sides.js#L54) | ボルグ / borg / worry | ……。……え……と……。 | 同上 |
| <a id="ch02-01199"></a>[ch02-01199](../../../lab/content-phase5-3-a1/data/sides.js#L55) | ニルス / nils / think | ……いま、二回 おなじ名前 言った？　最後の足あと、ちょっと かすれてる。 | 同上 |
| <a id="ch02-01200"></a>[ch02-01200](../../../lab/content-phase5-3-a1/data/sides.js#L61) | 地の文 | 屋根の雪が もこっと うごいて、苔玉みたいな 子ネコが 顔を 出した。 | side.kittens.on<br>とちゅう kit1 |
| <a id="ch02-01201"></a>[ch02-01201](../../../lab/content-phase5-3-a1/data/sides.js#L62) | 地の文 | 空の樽の なかから「ミャ！」。小石もようの 子ネコが、ころんと 出てきた。 | side.kittens.on<br>とちゅう kit2 |
| <a id="ch02-01202"></a>[ch02-01202](../../../lab/content-phase5-3-a1/data/sides.js#L64) | 地の文 | 「ミャ！」……返事をしたのは、樽の中の コイシ だった。 | side.kittens.on<br>とちゅう kit\_ask |
| <a id="ch02-01203"></a>[ch02-01203](../../../lab/content-phase5-3-a1/data/sides.js#L65) | ロッタ / lotta / think | あれ？ この子、だれを 呼んでも 返事 する。 | 同上 |
| <a id="ch02-01204"></a>[ch02-01204](../../../lab/content-phase5-3-a1/data/sides.js#L66) | ニルス / nils / calm | ……三びき目の 名前。もう一回、聞いてみよう。 | 同上 |
| <a id="ch02-01205"></a>[ch02-01205](../../../lab/content-phase5-3-a1/data/sides.js#L68) | ボルグ / borg / shy | ……さいごの子は……こ……しょ……。 | side.kittens.on<br>とちゅう kit\_right |
| <a id="ch02-01206"></a>[ch02-01206](../../../lab/content-phase5-3-a1/data/sides.js#L69) | ニルス / nils / calm | ……「コショウ」。ほら、小さい つめの あとが、ここにも。 | 同上 |
| <a id="ch02-01207"></a>[ch02-01207](../../../lab/content-phase5-3-a1/data/sides.js#L70) | ロッタ / lotta / shy | こしょう！？ ……そう読むの！？　てっきり「こいし」かと……。 | 同上 |
| <a id="ch02-01208"></a>[ch02-01208](../../../lab/content-phase5-3-a1/data/sides.js#L71) | 地の文 | はしごの てっぺんで「くしゅん！」。黒い つぶつぶ もようの 子ネコが、びっくりした 顔を していた。 | side.kittens.on<br>とちゅう kit3 |
| <a id="ch02-01209"></a>[ch02-01209](../../../lab/content-phase5-3-a1/data/sides.js#L74) | ボルグ / borg / cry | ……コケ……コイシ……コショウ……。 | side.kittens.end<br>おわり |
| <a id="ch02-01210"></a>[ch02-01210](../../../lab/content-phase5-3-a1/data/sides.js#L75) | 地の文 | ミケが 三びきを ひとなめずつ して、フィンの帳面に、ぺたりと 前足を のせた。子ネコたちも、まねを した。 | 同上 |
| <a id="ch02-01211"></a>[ch02-01211](../../../lab/content-phase5-3-a1/data/sides.js#L76) | 指示 | @tag mike | 同上 |
| <a id="ch02-01212"></a>[ch02-01212](../../../lab/content-phase5-3-a1/data/sides.js#L77) | 指示 | @tag kitten1 | 同上 |
| <a id="ch02-01213"></a>[ch02-01213](../../../lab/content-phase5-3-a1/data/sides.js#L78) | 指示 | @tag kitten2 | 同上 |
| <a id="ch02-01214"></a>[ch02-01214](../../../lab/content-phase5-3-a1/data/sides.js#L79) | 指示 | @tag kitten3 | 同上 |
| <a id="ch02-01215"></a>[ch02-01215](../../../lab/content-phase5-3-a1/data/sides.js#L80) | ボルグ / borg / smile | ……これ……ミケの……おさがり……。 | 同上 |
| <a id="ch02-01216"></a>[ch02-01216](../../../lab/content-phase5-3-a1/data/sides.js#L81) | 指示 | @give suzu | 同上 |
| <a id="ch02-01217"></a>[ch02-01217](../../../lab/content-phase5-3-a1/data/sides.js#L83) | 題 | とどかない糸まき | side.reel<br>風車の丘　ペッテル　step&gt;=m1&amp;took&amp;at:hill |
| <a id="ch02-01218"></a>[ch02-01218](../../../lab/content-phase5-3-a1/data/sides.js#L83) | めあて | 遠い港の 兄に、凧の糸まきを とどける。（ペッテル） | side.reel.t |
| <a id="ch02-01219"></a>[ch02-01219](../../../lab/content-phase5-3-a1/data/sides.js#L90) | しるべ | 「どこへ」に、遠くの人の名札を 置いても いい。 | side.reel.hints |
| <a id="ch02-01220"></a>[ch02-01220](../../../lab/content-phase5-3-a1/data/sides.js#L90) | しるべ | 「どれを」かごの 糸まき、「どうする」ヴェル、「どこへ」トマス。 | 同上 |
| <a id="ch02-03633"></a>[ch02-03633](../../../lab/content-phase5-3-a1/data/sides.js#L91) | しるべ | 糸が ぴんと 張っている。丘の ペッテルに、糸の先を 見てもらおう。 | side.reel.now<br>（進みぐあいで かわる） |
| <a id="ch02-01221"></a>[ch02-01221](../../../lab/content-phase5-3-a1/data/sides.js#L85) | ペッテル / petter / wow | それ、兄ちゃんの 糸まきだ！ 名前、半分 ほって あきちゃった やつ！ | side.reel.ask<br>たのまれる |
| <a id="ch02-01222"></a>[ch02-01222](../../../lab/content-phase5-3-a1/data/sides.js#L86) | ペッテル / petter / sad | ……でも、兄ちゃん、いま 港なんだ。船で 五日。 | 同上 |
| <a id="ch02-01223"></a>[ch02-01223](../../../lab/content-phase5-3-a1/data/sides.js#L87) | フィン / fin / think | 名前が あれば、とどくかも しれない。 | 同上 |
| <a id="ch02-01224"></a>[ch02-01224](../../../lab/content-phase5-3-a1/data/sides.js#L88) | ペッテル / petter / happy | 名前なら ある！ 兄ちゃんに 書いてもらったやつ！ ……貸すだけ だからな！ | 同上 |
| <a id="ch02-01225"></a>[ch02-01225](../../../lab/content-phase5-3-a1/data/sides.js#L89) | 指示 | @tag petterbro lend | 同上 |
| <a id="ch02-01227"></a>[ch02-01227](../../../lab/content-phase5-3-a1/data/sides.js#L93) | 地の文 | 糸まきは からからと まわって、糸を ひとすじ のばしながら、海の ほうの 空へ 消えた。 | side.reel.on<br>とちゅう back\_lostreel |
| <a id="ch02-01228"></a>[ch02-01228](../../../lab/content-phase5-3-a1/data/sides.js#L94) | フィン / fin / wow | （糸が……引っぱられてる。丘の ペッテルのとこまで！） | 同上 |
| <a id="ch02-01229"></a>[ch02-01229](../../../lab/content-phase5-3-a1/data/sides.js#L97) | ペッテル / petter / laugh | 糸の先に、なにか ついてきた！　小包だ！　海の におい！　兄ちゃんから！！ | side.reel.end<br>おわり |
| <a id="ch02-01230"></a>[ch02-01230](../../../lab/content-phase5-3-a1/data/sides.js#L98) | 指示 | @read broletter | 同上 |
| <a id="ch02-01231"></a>[ch02-01231](../../../lab/content-phase5-3-a1/data/sides.js#L99) | ペッテル / petter / happy | 名札、やるよ！ おれは、また 書いてもらう。……つぎに 帰ってきた時に！ | 同上 |
| <a id="ch02-01232"></a>[ch02-01232](../../../lab/content-phase5-3-a1/data/sides.js#L89) | 指示 | @tag petterbro | 同上 |
| <a id="ch02-01233"></a>[ch02-01233](../../../lab/content-phase5-3-a1/data/sides.js#L101) | 指示 | @item ringo 1 | 同上 |
| <a id="ch02-01234"></a>[ch02-01234](../../../lab/content-phase5-3-a1/data/sides.js#L104) | 題 | 七本の髪かざり | side.crown<br>大広間　オーディル　step&gt;=m1&amp;back\_lostcrown&amp;at:hall |
| <a id="ch02-01235"></a>[ch02-01235](../../../lab/content-phase5-3-a1/data/sides.js#L105) | めあて | かざりの先の 小さな星。中庭で 見かけたら 校長先生へ。 | side.crown.t |
| <a id="ch02-03634"></a>[ch02-03634](../../../lab/content-phase5-3-a1/data/sides.js#L109) | しるべ | 昼の中庭で、噴水を のぞいてみよう。 | side.crown.hints |
| <a id="ch02-03635"></a>[ch02-03635](../../../lab/content-phase5-3-a1/data/sides.js#L109) | しるべ | 氷に うつるのに、本物が 見あたらない。 | 同上 |
| <a id="ch02-03636"></a>[ch02-03636](../../../lab/content-phase5-3-a1/data/sides.js#L109) | しるべ | 氷の中の 星に「ノン・ミラ」。大広間で 校長に 渡そう。 | 同上 |
| <a id="ch02-03637"></a>[ch02-03637](../../../lab/content-phase5-3-a1/data/sides.js#L110) | しるべ | あの星なら、もう持っている。大広間の 校長先生に 見せてみよう。 | side.crown.now<br>（進みぐあいで かわる） |
| <a id="ch02-03638"></a>[ch02-03638](../../../lab/content-phase5-3-a1/data/sides.js#L107) | オーディル / odile / think | 七本目の先。針金だけ 出てるだろう？　小さな星を つけたんだよ。 | side.crown.ask<br>たのまれる |
| <a id="ch02-03639"></a>[ch02-03639](../../../lab/content-phase5-3-a1/data/sides.js#L108) | オーディル / odile / calm | 中庭で なくしてね。噴水に うつったのが、さいごだった。 | 同上 |
| <a id="ch02-03640"></a>[ch02-03640](../../../lab/content-phase5-3-a1/data/sides.js#L113) | 地の文 | 校長は、星を つけた 七本目を、指のはらで そっと なでた。 | side.crown.end<br>おわり |
| <a id="ch02-01242"></a>[ch02-01242](../../../lab/content-phase5-3-a1/data/sides.js#L114) | オーディル / odile / smile | ああ。……こうだ。六つの時の わたしと、同じ 手つきだ。 | 同上 |
| <a id="ch02-01241"></a>[ch02-01241](../../../lab/content-phase5-3-a1/data/sides.js#L115) | オーディル / odile / calm | それじゃ、わたしの とっておきも 一つ。ポケットに 入れておきなさい。 | 同上 |
| <a id="ch02-01243"></a>[ch02-01243](../../../lab/content-phase5-3-a1/data/sides.js#L116) | 指示 | @give rousoku | 同上 |
| <a id="ch02-01245"></a>[ch02-01245](../../../lab/content-phase5-3-a1/data/sides.js#L119) | 題 | 見習い司書の冬 | side.libra<br>大図書館　リブラ　knows:mira |
| <a id="ch02-01246"></a>[ch02-01246](../../../lab/content-phase5-3-a1/data/sides.js#L119) | めあて | うすれた本に、おなじ字のある ものから 写す。（見習い司書 リブラ） | side.libra.t |
| <a id="ch02-01247"></a>[ch02-01247](../../../lab/content-phase5-3-a1/data/sides.js#L130) | しるべ | うすれた本の まえに、なんの 字の本かが 分かる 手がかりが ある。 | side.libra.hints |
| <a id="ch02-01248"></a>[ch02-01248](../../../lab/content-phase5-3-a1/data/sides.js#L130) | しるべ | 「みず」なら 水鉢、「ひかり」なら 読書ランプ。……かくれんぼの本には？ | 同上 |
| <a id="ch02-01249"></a>[ch02-01249](../../../lab/content-phase5-3-a1/data/sides.js#L130) | しるべ | 「ニル」の字は、どの本にも ない。……三人の なかに、ひとり。 | 同上 |
| <a id="ch02-01250"></a>[ch02-01250](../../../lab/content-phase5-3-a1/data/sides.js#L121) | リブラ / libra / sad | ……ジガ、ウスイ。ワタシノ 字、キッテ、ハッタ。……ワタシ、ヘッタ。 | side.libra.ask<br>たのまれる |
| <a id="ch02-01251"></a>[ch02-01251](../../../lab/content-phase5-3-a1/data/sides.js#L122) | フィン / fin / worry | ……ちょっと 待って。体の紙が、もう そんなに うすいよ。 | 同上 |
| <a id="ch02-03825"></a>[ch02-03825](../../../lab/content-phase5-3-a1/data/sides.js#L124) | ニルス / nils / happy | 借りた本、ありがとう。「ひかり」、読めるように なったよ。 | side.libra.ask<br>たのまれる　もし pale2 |
| <a id="ch02-03826"></a>[ch02-03826](../../../lab/content-phase5-3-a1/data/sides.js#L125) | リブラ / libra / happy | ……ヨメル。……アト、ニサツ。 | 同上 |
| <a id="ch02-03827"></a>[ch02-03827](../../../lab/content-phase5-3-a1/data/sides.js#L126) | フィン / fin / smile | うん。同じ字を さがして、写してくる。 | 同上 |
| <a id="ch02-01252"></a>[ch02-01252](../../../lab/content-phase5-3-a1/data/sides.js#L128) | フィン / fin / think | おなじ字が、ほかの所に のこっていれば。……写して あげられる。 | side.libra.ask<br>たのまれる　ちがえば（pale2） |
| <a id="ch02-01253"></a>[ch02-01253](../../../lab/content-phase5-3-a1/data/sides.js#L133) | リブラ / libra / happy | ……「ミズ」。ヨメル。……ヨメル！ | side.libra.on<br>とちゅう pale1 |
| <a id="ch02-01254"></a>[ch02-01254](../../../lab/content-phase5-3-a1/data/sides.js#L133) | リブラ / libra / happy | ……「ヒカリ」。……マブシクナイ。アタタカイ。 | side.libra.on<br>とちゅう pale2 |
| <a id="ch02-01255"></a>[ch02-01255](../../../lab/content-phase5-3-a1/data/sides.js#L134) | 地の文 | 薄い「ニル」の字が、かくれんぼの 本に、すっと なじんだ。 | side.libra.on<br>とちゅう pale3 |
| <a id="ch02-01256"></a>[ch02-01256](../../../lab/content-phase5-3-a1/data/sides.js#L135) | ニルス / nils / shy | ……だいじょうぶ。きれいに 写ってる。 | 同上 |
| <a id="ch02-01257"></a>[ch02-01257](../../../lab/content-phase5-3-a1/data/sides.js#L136) | リブラ / libra / calm | ……「カクレル」。コノ字、シッテル。……ナガイコト、オナカニ、イタ。 | 同上 |
| <a id="ch02-01258"></a>[ch02-01258](../../../lab/content-phase5-3-a1/data/sides.js#L139) | リブラ / libra / calm | ナフダ。……ツメノ サキデ、カイタ。ヨメル？ | side.libra.end<br>おわり |
| <a id="ch02-01259"></a>[ch02-01259](../../../lab/content-phase5-3-a1/data/sides.js#L140) | 地の文 | 四つに 折った、羽の かたちの 紙。ひらくと 折り目が「リブラ」の 三文字に なる。 | 同上 |
| <a id="ch02-01260"></a>[ch02-01260](../../../lab/content-phase5-3-a1/data/sides.js#L141) | 指示 | @tag libra | 同上 |
| <a id="ch02-01261"></a>[ch02-01261](../../../lab/content-phase5-3-a1/data/sides.js#L143) | ヘーゲル / hegel / happy | ……目録に、新しい らんを 作りましょう。「折り紙」と。 | side.libra.end<br>おわり　もし !step&gt;=y2 |
| <a id="ch02-03641"></a>[ch02-03641](../../../lab/content-phase5-3-a1/data/sides.js#L145) | フィン / fin / smile | ……ちゃんと 読めるよ。リブラ。 | side.libra.end<br>おわり　ちがえば（!step&gt;=y2） |
| <a id="ch02-01262"></a>[ch02-01262](../../../lab/content-phase5-3-a1/data/sides.js#L148) | 題 | かくれんぼの七人目 | side.hide<br>中庭　かくれんぼ組　step&gt;=m1&amp;at:court |
| <a id="ch02-01263"></a>[ch02-01263](../../../lab/content-phase5-3-a1/data/sides.js#L148) | めあて | 一年生の かくれんぼの、おにに なる。（かくれんぼ組） | side.hide.t |
| <a id="ch02-01264"></a>[ch02-01264](../../../lab/content-phase5-3-a1/data/sides.js#L157) | しるべ | かくれんぼ組の 名札で 呼べば、六人とも 返事を する。 | side.hide.hints |
| <a id="ch02-01265"></a>[ch02-01265](../../../lab/content-phase5-3-a1/data/sides.js#L157) | しるべ | 六人は 見つかる。……返事を しない影が、もう 一つ。 | 同上 |
| <a id="ch02-01266"></a>[ch02-01266](../../../lab/content-phase5-3-a1/data/sides.js#L157) | しるべ | 灯りの つかなかった 影に、『ノン・ニル』。 | 同上 |
| <a id="ch02-01267"></a>[ch02-01267](../../../lab/content-phase5-3-a1/data/sides.js#L150) | かくれんぼ組 / hidekids / happy | 「「おにー！」」「「おに、やってー！」」 | side.hide.ask<br>たのまれる |
| <a id="ch02-01268"></a>[ch02-01268](../../../lab/content-phase5-3-a1/data/sides.js#L151) | 地の文 | 六人は、一枚の紙に まるく 名前を 書いて、フィンに わたした。字が かさなって、一人ずつは 読めない。 | 同上 |
| <a id="ch02-01269"></a>[ch02-01269](../../../lab/content-phase5-3-a1/data/sides.js#L152) | 指示 | @tag hidekids | 同上 |
| <a id="ch02-01270"></a>[ch02-01270](../../../lab/content-phase5-3-a1/data/sides.js#L153) | かくれんぼ組 / hidekids / laugh | 「「百 かぞえてー！」」 | 同上 |
| <a id="ch02-01271"></a>[ch02-01271](../../../lab/content-phase5-3-a1/data/sides.js#L154) | 指示 | @wait 500 | 同上 |
| <a id="ch02-01272"></a>[ch02-01272](../../../lab/content-phase5-3-a1/data/sides.js#L155) | 地の文 | 「もう いいかい」「もう いいよーー！」 | 同上 |
| <a id="ch02-01273"></a>[ch02-01273](../../../lab/content-phase5-3-a1/data/sides.js#L156) | ニルス / nils / think | ……いまの声、七つ あった。 | 同上 |
| <a id="ch02-01274"></a>[ch02-01274](../../../lab/content-phase5-3-a1/data/sides.js#L160) | 地の文 | 「「わーーっ！」」 雪の下から、木の かげから、六人が いっせいに 返事を した。 | side.hide.on<br>とちゅう hide6 |
| <a id="ch02-01275"></a>[ch02-01275](../../../lab/content-phase5-3-a1/data/sides.js#L161) | かくれんぼ組 / hidekids / happy | 「「みつかったー！」」 | 同上 |
| <a id="ch02-01276"></a>[ch02-01276](../../../lab/content-phase5-3-a1/data/sides.js#L162) | ロッタ / lotta / think | 六人とも、返事したよ？ ……じゃあ、七つ目の声は？ | 同上 |
| <a id="ch02-03126"></a>[ch02-03126](../../../lab/content-phase5-3-a1/data/sides.js#L164) | ニルス / nils / wow | ……ほら。六人の うしろに、もう ひとり。 | side.hide.on<br>とちゅう hide6　もし shown:hk7 |
| <a id="ch02-01277"></a>[ch02-01277](../../../lab/content-phase5-3-a1/data/sides.js#L166) | ニルス / nils / calm | ……あそこ。灯りの つかない 影が、ある。 | side.hide.on<br>とちゅう hide6　ちがえば（shown:hk7） |
| <a id="ch02-01278"></a>[ch02-01278](../../../lab/content-phase5-3-a1/data/sides.js#L170) | 地の文 | ぶわっと 影が ふくらんで、大きな猫が、しっぽを ぱたぱた ふっていた。 | side.hide.end<br>おわり |
| <a id="ch02-01279"></a>[ch02-01279](../../../lab/content-phase5-3-a1/data/sides.js#L172) | ロッタ / lotta / laugh | 塔の 猫！ また、ついてきたの？ | side.hide.end<br>おわり　もし step&gt;q4 |
| <a id="ch02-01280"></a>[ch02-01280](../../../lab/content-phase5-3-a1/data/sides.js#L175) | ロッタ / lotta / laugh | 森の カゲヒョウ！ ……あそびたかったの！？ | side.hide.end<br>おわり　ちがえば（step&gt;q4）　もし ch1:kagemet |
| <a id="ch02-01281"></a>[ch02-01281](../../../lab/content-phase5-3-a1/data/sides.js#L177) | ロッタ / lotta / wow | おっきい！ ……ねこ！？ ……あそびたかったの！？ | side.hide.end<br>おわり　ちがえば（step&gt;q4）　ちがえば（ch1:kagemet） |
| <a id="ch02-01282"></a>[ch02-01282](../../../lab/content-phase5-3-a1/data/sides.js#L180) | かくれんぼ組 / hidekids / laugh | 「「しちにんめーーー！」」 | side.hide.end<br>おわり |
| <a id="ch02-01283"></a>[ch02-01283](../../../lab/content-phase5-3-a1/data/sides.js#L181) | かくれんぼ組 / hidekids / happy | 「「こんどは おにね！」」 | 同上 |
| <a id="ch02-03642"></a>[ch02-03642](../../../lab/content-phase5-3-a1/data/sides.js#L182) | 地の文 | 大きな猫が 目をつぶった。左の目だけ、うっすら あいている。 | 同上 |
| <a id="ch02-01285"></a>[ch02-01285](../../../lab/content-phase5-3-a1/data/sides.js#L183) | 指示 | @set kage\_friend | 同上 |
| <a id="ch02-01286"></a>[ch02-01286](../../../lab/content-phase5-3-a1/data/sides.js#L190) | 題 | アクセルの覚え書き | side.memo<br>中庭　memo　memo1&#124;memo2&#124;memo3&#124;memo4 |
| <a id="ch02-01287"></a>[ch02-01287](../../../lab/content-phase5-3-a1/data/sides.js#L190) | めあて | 学院じゅうに 落ちている、アクセルの字の 紙きれを 集める。 | side.memo.t |
| <a id="ch02-01288"></a>[ch02-01288](../../../lab/content-phase5-3-a1/data/sides.js#L191) | しるべ | 中庭、談話室、大図書館、大広間に 一枚ずつ。 | side.memo.hints |
| <a id="ch02-01289"></a>[ch02-01289](../../../lab/content-phase5-3-a1/data/sides.js#L191) | しるべ | 四枚 そろうと、教室に 五枚目が ある。五枚 そろったら、本人に 見せよう。 | 同上 |
| <a id="ch02-01290"></a>[ch02-01290](../../../lab/content-phase5-3-a1/data/sides.js#L194) | アクセル / axel / angry | だれだ、ぼくの字を……。……いや。これは、ぼくの字だ。 | side.memo.end<br>おわり |
| <a id="ch02-01291"></a>[ch02-01291](../../../lab/content-phase5-3-a1/data/sides.js#L195) | 地の文 | アクセルは 五枚を 順に 読んで、手のひらの 字と 見くらべた。 | 同上 |
| <a id="ch02-01292"></a>[ch02-01292](../../../lab/content-phase5-3-a1/data/sides.js#L196) | アクセル / axel / pout | ……読むなと 書いてあるのに、なぜ 読んだ。……ふん。五枚目だけは、おぼえておく。 | 同上 |
| <a id="ch02-01293"></a>[ch02-01293](../../../lab/content-phase5-3-a1/data/sides.js#L197) | 指示 | @set duel2\_open | 同上 |
| <a id="ch02-01294"></a>[ch02-01294](../../../lab/content-phase5-3-a1/data/sides.js#L204) | 題 | だれの雪だるま | side.korobi<br>風車の丘　インガ　step&gt;=m1 |
| <a id="ch02-01295"></a>[ch02-01295](../../../lab/content-phase5-3-a1/data/sides.js#L204) | めあて | ころがりつづける 雪だるまを、作った人に 会わせる。（粉ひきの インガ） | side.korobi.t |
| <a id="ch02-01296"></a>[ch02-01296](../../../lab/content-phase5-3-a1/data/sides.js#L219) | しるべ | 枝の おさげ、青い 髪どめ、「火、見た？」。……だれの くちぐせだったろう。 | side.korobi.hints |
| <a id="ch02-01297"></a>[ch02-01297](../../../lab/content-phase5-3-a1/data/sides.js#L219) | しるべ | 作った人の 名札で 呼ぶ。戦いの まえでも、とちゅうでも いい。 | 同上 |
| <a id="ch02-01298"></a>[ch02-01298](../../../lab/content-phase5-3-a1/data/sides.js#L219) | しるべ | 「どれを」ころび雪だるま、「どうする」ヴェル、「どこへ」リヴ。 | 同上 |
| <a id="ch02-03127"></a>[ch02-03127](../../../lab/content-phase5-3-a1/data/sides.js#L207) | インガ / inga / happy | あの雪だるま、学院の ほうへ まっすぐ ころがってったよ。……作った人に、会えたんだねえ。 | side.korobi.ask<br>たのまれる　もし c\_korobi |
| <a id="ch02-01299"></a>[ch02-01299](../../../lab/content-phase5-3-a1/data/sides.js#L210) | インガ / inga / worry | あれだよ、あの雪だるま。だれかを さがしてる みたいなんだよ。ころんでは、ふとってさ。 | side.korobi.ask<br>たのまれる　ちがえば（c\_korobi）　もし stands:korobi |
| <a id="ch02-01300"></a>[ch02-01300](../../../lab/content-phase5-3-a1/data/sides.js#L211) | フィン / fin / think | （頭の枝が、二本。……おさげ、みたいだ） | 同上 |
| <a id="ch02-01301"></a>[ch02-01301](../../../lab/content-phase5-3-a1/data/sides.js#L212) | ニルス / nils / calm | ……ボタンが、青い 髪どめ。 | 同上 |
| <a id="ch02-01302"></a>[ch02-01302](../../../lab/content-phase5-3-a1/data/sides.js#L213) | ロッタ / lotta / think | 胸に 字が ある！ 「火、見た？」だって！ | 同上 |
| <a id="ch02-03128"></a>[ch02-03128](../../../lab/content-phase5-3-a1/data/sides.js#L215) | インガ / inga / worry | あの雪だるま、とまっちまったねえ。だれかを さがしてる みたいだったんだよ。 | side.korobi.ask<br>たのまれる　ちがえば（c\_korobi）　ちがえば（stands:korobi） |
| <a id="ch02-03129"></a>[ch02-03129](../../../lab/content-phase5-3-a1/data/sides.js#L216) | ニルス / nils / calm | ……雪の山に、青い 髪どめ。 | 同上 |
| <a id="ch02-01303"></a>[ch02-01303](../../../lab/content-phase5-3-a1/data/sides.js#L221) | 指示 | @set f\_korobi | side.korobi.on<br>とちゅう c\_korobi |
| <a id="ch02-01304"></a>[ch02-01304](../../../lab/content-phase5-3-a1/data/sides.js#L222) | 地の文 | 雪だるまが、ぴたりと とまった。それから、学院の ほうへ、まっすぐ ころがりだした。 | 同上 |
| <a id="ch02-03130"></a>[ch02-03130](../../../lab/content-phase5-3-a1/data/sides.js#L201) | リヴ / pupilA / wow | なに この子！ ……え？ わたしが 作ったの？ うそ、かわいい！ さすが わたし！ | side.korobi.on<br>とちゅう c\_korobi　もし q\_korobi2 |
| <a id="ch02-03131"></a>[ch02-03131](../../../lab/content-phase5-3-a1/data/sides.js#L202) | 地の文 | 雪だるまは、春まで 寮のまえに 立つことに なった。リヴは 毎朝、はじめて 会ったように よろこぶ。 | 同上 |
| <a id="ch02-03132"></a>[ch02-03132](../../../lab/content-phase5-3-a1/data/sides.js#L203) | 指示 | @set korobi\_home | 同上 |
| <a id="ch02-01305"></a>[ch02-01305](../../../lab/content-phase5-3-a1/data/sides.js#L201) | リヴ / pupilA / wow | なに この子！ ……え？ わたしが 作ったの？ うそ、かわいい！ さすが わたし！ | side.korobi.end<br>おわり　もし c\_korobi |
| <a id="ch02-01306"></a>[ch02-01306](../../../lab/content-phase5-3-a1/data/sides.js#L202) | 地の文 | 雪だるまは、春まで 寮のまえに 立つことに なった。リヴは 毎朝、はじめて 会ったように よろこぶ。 | 同上 |
| <a id="ch02-01307"></a>[ch02-01307](../../../lab/content-phase5-3-a1/data/sides.js#L203) | 指示 | @set korobi\_home | 同上 |
| <a id="ch02-01308"></a>[ch02-01308](../../../lab/content-phase5-3-a1/data/sides.js#L229) | 地の文 | 雪だるまは 少し 休んでいる。……また 動きだしたら、作った人に 会わせてあげよう。 | side.korobi.end<br>おわり　ちがえば（c\_korobi） |
| <a id="ch02-01309"></a>[ch02-01309](../../../lab/content-phase5-3-a1/data/sides.js#L231) | 指示 | @item toji 2 | side.korobi.end<br>おわり |
| <a id="ch02-01310"></a>[ch02-01310](../../../lab/content-phase5-3-a1/data/sides.js#L233) | 題 | 雪像くらべ | side.snow<br>ソルベリの町　オーレ　step&gt;=j3b&amp;at:town |
| <a id="ch02-01311"></a>[ch02-01311](../../../lab/content-phase5-3-a1/data/sides.js#L251) | めあて | 広場の雪に 三つまで 言葉を かけて、作品に する。何度でも。（点灯夫の オーレ） | side.snow.t |
| <a id="ch02-01312"></a>[ch02-01312](../../../lab/content-phase5-3-a1/data/sides.js#L255) | しるべ | オーレは 灯り、ハンネは ふくらみ、バルドルは かたさが すき。 | side.snow.hints |
| <a id="ch02-01313"></a>[ch02-01313](../../../lab/content-phase5-3-a1/data/sides.js#L255) | しるべ | 雪は、はじめから 少し かたい。もう 一度 冷やすと、もっと しまる。 | 同上 |
| <a id="ch02-01314"></a>[ch02-01314](../../../lab/content-phase5-3-a1/data/sides.js#L255) | しるべ | 「ルフ」で ふわり、「ノン・イグ」で かたく、灯りは 街灯から『ミラ』で。 | 同上 |
| <a id="ch02-01315"></a>[ch02-01315](../../../lab/content-phase5-3-a1/data/sides.js#L253) | オーレ / lamper / happy | 雪像くらべだ。言葉は 三つまで。審査は、わしと、ハンネと、バルドル。 | side.snow.ask<br>たのまれる |
| <a id="ch02-01316"></a>[ch02-01316](../../../lab/content-phase5-3-a1/data/sides.js#L254) | ロッタ / lotta / happy | 題名は わたしが つける！ ぜったい、わたし！ | 同上 |
| <a id="ch02-03643"></a>[ch02-03643](../../../lab/content-phase5-3-a1/data/sides.js#L257) | ハンネ / hanne / happy | がんばり賞の 焼きリンゴよ。あついうちに どうぞ！ | side.snow.end<br>おわり |
| <a id="ch02-01317"></a>[ch02-01317](../../../lab/content-phase5-3-a1/data/sides.js#L257) | 指示 | @item ringo 1 | 同上 |
| <a id="ch02-01318"></a>[ch02-01318](../../../lab/content-phase5-3-a1/data/sides.js#L258) | オーレ / lamper / wow | 三人とも まるを つけるとは。……十年ぶりだ！ | side.snow.perfect<br>みごとな おわり |
| <a id="ch02-01319"></a>[ch02-01319](../../../lab/content-phase5-3-a1/data/sides.js#L259) | 指示 | @give yukidama | 同上 |

<a id="snow"></a>

## 雪かざりの審査

| ID・出典 | 区分／話者 | 原文・指示 | 呼出箇所・条件 |
|---|---|---|---|
| <a id="ch02-01320"></a>[ch02-01320](../../../lab/content-phase5-3-a1/data/sides.js#L157) | すきなもの | 灯り | snowshow.lamper |
| <a id="ch02-01321"></a>[ch02-01321](../../../lab/content-phase5-3-a1/data/sides.js#L237) | ほめ言葉 | 見たまえ！ 雪の なかから 光っとる！ | 同上 |
| <a id="ch02-01322"></a>[ch02-01322](../../../lab/content-phase5-3-a1/data/sides.js#L237) | おしい時 | もう少し、明るい ところが あるとねえ。 | 同上 |
| <a id="ch02-01323"></a>[ch02-01323](../../../lab/content-phase5-3-a1/data/sides.js#L238) | すきなもの | ふくらみ | snowshow.hanne |
| <a id="ch02-01324"></a>[ch02-01324](../../../lab/content-phase5-3-a1/data/sides.js#L238) | ほめ言葉 | ふっくら！ ふんわり！ 焼きたて みたい！ | 同上 |
| <a id="ch02-01325"></a>[ch02-01325](../../../lab/content-phase5-3-a1/data/sides.js#L238) | おしい時 | ぺたんこねえ。ふくらみが ほしいわ！ | 同上 |
| <a id="ch02-01326"></a>[ch02-01326](../../../lab/content-phase5-3-a1/data/sides.js#L239) | すきなもの | かたさ | snowshow.uncle |
| <a id="ch02-01327"></a>[ch02-01327](../../../lab/content-phase5-3-a1/data/sides.js#L239) | ほめ言葉 | こいつは かてえ！ いい仕事だ！ | 同上 |
| <a id="ch02-01328"></a>[ch02-01328](../../../lab/content-phase5-3-a1/data/sides.js#L239) | おしい時 | やわらけえ！ もっと たたけ！ | 同上 |

<a id="lost"></a>

## 落としもの・小びん・うつりもの

| ID・出典 | 区分／話者 | 原文・指示 | 呼出箇所・条件 |
|---|---|---|---|
| <a id="ch02-01329"></a>[ch02-01329](../../../lab/content-phase5-3-a1/data/sides.js#L263) | フィン / fin / think | はき口に「オ」。……書きかけだ。 | lost.lostsock.clue<br>片方のくつ下の手がかり |
| <a id="ch02-01330"></a>[ch02-01330](../../../lab/content-phase5-3-a1/data/sides.js#L263) | ロッタ / lotta / think | ちょっと ねむそうな におい。 | 同上 |
| <a id="ch02-01331"></a>[ch02-01331](../../../lab/content-phase5-3-a1/data/sides.js#L263) | ニルス / nils / calm | ……影が、ころんと 横に なってる。 | 同上 |
| <a id="ch02-01332"></a>[ch02-01332](../../../lab/content-phase5-3-a1/data/sides.js#L264) | フィン / fin / think | 内がわに 刺しゅうが ある。手が、二つ ならんだ もよう。 | lost.lostglove.clue<br>片方の手袋の手がかり |
| <a id="ch02-01333"></a>[ch02-01333](../../../lab/content-phase5-3-a1/data/sides.js#L264) | ロッタ / lotta / wow | 頭が 入った！ 前が 見えない！ | 同上 |
| <a id="ch02-01334"></a>[ch02-01334](../../../lab/content-phase5-3-a1/data/sides.js#L264) | ニルス / nils / calm | ……影のほうが、岩より 大きい。 | 同上 |
| <a id="ch02-01335"></a>[ch02-01335](../../../lab/content-phase5-3-a1/data/sides.js#L265) | ボルグ / borg / cry | ……これ……ちいさいころ……なくした……。 | lost.lostglove.back<br>ボルグへ 返す |
| <a id="ch02-01336"></a>[ch02-01336](../../../lab/content-phase5-3-a1/data/sides.js#L266) | 地の文 | 小さいころの 手袋なのに、いまの手に ぴったり だった。苔の編み目は、のびるらしい。 | 同上 |
| <a id="ch02-01337"></a>[ch02-01337](../../../lab/content-phase5-3-a1/data/sides.js#L267) | ボルグ / borg / smile | ……対の 手袋……片方が あったかいと……もう片方も あったかい……。……きみたちも……。 | 同上 |
| <a id="ch02-03644"></a>[ch02-03644](../../../lab/content-phase5-3-a1/data/sides.js#L268) | 地の文 | 大きな 両手が、三人の 指先を いっぺんに 包んだ。苔の においが した。 | 同上 |
| <a id="ch02-01339"></a>[ch02-01339](../../../lab/content-phase5-3-a1/data/sides.js#L269) | フィン / fin / think | 紙と 針金の 塔。……七本 ある。 | lost.lostcrown.clue<br>塔の髪かざりの手がかり |
| <a id="ch02-01340"></a>[ch02-01340](../../../lab/content-phase5-3-a1/data/sides.js#L269) | ロッタ / lotta / happy | ちっちゃい子が 作ったんだね。のりが はみ出てる。 | 同上 |
| <a id="ch02-01341"></a>[ch02-01341](../../../lab/content-phase5-3-a1/data/sides.js#L269) | ニルス / nils / calm | ……数えて、作ったんだ。七つ。 | 同上 |
| <a id="ch02-01342"></a>[ch02-01342](../../../lab/content-phase5-3-a1/data/sides.js#L270) | オーディル / odile / blank | ………………。 | lost.lostcrown.back<br>オーディルへ 返す |
| <a id="ch02-01343"></a>[ch02-01343](../../../lab/content-phase5-3-a1/data/sides.js#L271) | 地の文 | 校長は、髪かざりを 手のひらに のせたまま、だいぶ 長いあいだ、だまっていた。 | 同上 |
| <a id="ch02-01344"></a>[ch02-01344](../../../lab/content-phase5-3-a1/data/sides.js#L272) | オーディル / odile / calm | ……六つの時に、作った。 | 同上 |
| <a id="ch02-01345"></a>[ch02-01345](../../../lab/content-phase5-3-a1/data/sides.js#L273) | フィン / fin / think | パンの かたち。……名前は、けずれて 読めない。 | lost.lostflute.clue<br>木の笛の手がかり |
| <a id="ch02-01346"></a>[ch02-01346](../../../lab/content-phase5-3-a1/data/sides.js#L273) | ロッタ / lotta / laugh | ぷう！ ……あはは、ぷうだって！ | 同上 |
| <a id="ch02-01347"></a>[ch02-01347](../../../lab/content-phase5-3-a1/data/sides.js#L273) | ニルス / nils / calm | ……影から、いいにおいが する。 | 同上 |
| <a id="ch02-01348"></a>[ch02-01348](../../../lab/content-phase5-3-a1/data/sides.js#L274) | モルテン / morten / wow | おお……！ ぷう。……ぷう！ この音だ！ | lost.lostflute.back<br>モルテンへ 返す |
| <a id="ch02-01349"></a>[ch02-01349](../../../lab/content-phase5-3-a1/data/sides.js#L275) | モルテン / morten / shy | 家の言葉が 言えない子でね。パン屋の子なのに、「ふくらめ」だけが、どうしても。……姉が 焼いて、わたしは 横で、これを 吹いていた。 | 同上 |
| <a id="ch02-01350"></a>[ch02-01350](../../../lab/content-phase5-3-a1/data/sides.js#L276) | モルテン / morten / smile | 吹くと、生地が ふくらむ 気が したんだ。……気が しただけ、だがね。 | 同上 |
| <a id="ch02-03645"></a>[ch02-03645](../../../lab/content-phase5-3-a1/data/sides.js#L277) | 地の文 | お礼の しょうがクッキーを かじると、フィンの おなかが、ぷう、と 鳴った。 | 同上 |
| <a id="ch02-01351"></a>[ch02-01351](../../../lab/content-phase5-3-a1/data/sides.js#L101) | 指示 | @item ringo 1 | 同上 |
| <a id="ch02-01352"></a>[ch02-01352](../../../lab/content-phase5-3-a1/data/sides.js#L279) | フィン / fin / think | のぞくと、字が 大きく見える。 | lost.lostlens.clue<br>片眼鏡の手がかり |
| <a id="ch02-01353"></a>[ch02-01353](../../../lab/content-phase5-3-a1/data/sides.js#L279) | ロッタ / lotta / wow | 「しーっ」って 言った！ めがねが！ | 同上 |
| <a id="ch02-01354"></a>[ch02-01354](../../../lab/content-phase5-3-a1/data/sides.js#L279) | ニルス / nils / calm | ……影が、片足で 立ってる。 | 同上 |
| <a id="ch02-01355"></a>[ch02-01355](../../../lab/content-phase5-3-a1/data/sides.js#L280) | ヘーゲル / hegel / wow | 三つ目の 予備！ ……二つ目は、どこかと さがしておりました。 | lost.lostlens.back<br>ヘーゲルへ 返す |
| <a id="ch02-01356"></a>[ch02-01356](../../../lab/content-phase5-3-a1/data/sides.js#L281) | ニルス / nils / calm | ……頭の、上。 | 同上 |
| <a id="ch02-03646"></a>[ch02-03646](../../../lab/content-phase5-3-a1/data/sides.js#L282) | ヘーゲル / hegel / shy | ……。……しーっ。 | 同上 |
| <a id="ch02-01358"></a>[ch02-01358](../../../lab/content-phase5-3-a1/data/sides.js#L257) | 指示 | @item ringo 1 | 同上 |
| <a id="ch02-01359"></a>[ch02-01359](../../../lab/content-phase5-3-a1/data/sides.js#L284) | フィン / fin / think | 柄に ほってある。「高いところ きんし」。 | lost.losthammer.clue<br>金づちの手がかり |
| <a id="ch02-01360"></a>[ch02-01360](../../../lab/content-phase5-3-a1/data/sides.js#L284) | ロッタ / lotta / think | この にぎり、うちの 店のだ。……でも、わたしのじゃ ない。 | 同上 |
| <a id="ch02-01361"></a>[ch02-01361](../../../lab/content-phase5-3-a1/data/sides.js#L284) | ニルス / nils / calm | ……影が、屋根の上に ある。 | 同上 |
| <a id="ch02-01362"></a>[ch02-01362](../../../lab/content-phase5-3-a1/data/sides.js#L285) | バルドル / uncle / wow | おおっ！？ こりゃ、じいさまの 金づちじゃねえか！ | lost.losthammer.back<br>バルドルへ 返す |
| <a id="ch02-01363"></a>[ch02-01363](../../../lab/content-phase5-3-a1/data/sides.js#L286) | バルドル / uncle / laugh | 屋根から おりられなくなって、泣きながら 落としたやつだ！ わはは！ ……言うなよ。 | 同上 |
| <a id="ch02-01364"></a>[ch02-01364](../../../lab/content-phase5-3-a1/data/sides.js#L287) | バルドル / uncle / happy | 礼だ。おれの 型で 焼いた パンを 持ってけ。「高いところ きんし」って、字も 出るぞ！ | 同上 |
| <a id="ch02-01365"></a>[ch02-01365](../../../lab/content-phase5-3-a1/data/sides.js#L288) | 指示 | @item toji 3 | 同上 |
| <a id="ch02-01366"></a>[ch02-01366](../../../lab/content-phase5-3-a1/data/sides.js#L289) | フィン / fin / think | ほった字が、半分で 終わってる。「ト」……。 | lost.lostreel.clue<br>凧の糸まきの手がかり |
| <a id="ch02-01367"></a>[ch02-01367](../../../lab/content-phase5-3-a1/data/sides.js#L289) | ロッタ / lotta / think | くんくん。……海！ 海の においだ！ | 同上 |
| <a id="ch02-01368"></a>[ch02-01368](../../../lab/content-phase5-3-a1/data/sides.js#L289) | ニルス / nils / calm | ……影が、遠くを 向いてる。 | 同上 |
| <a id="ch02-01369"></a>[ch02-01369](../../../lab/content-phase5-3-a1/data/sides.js#L290) | フィン / fin / think | 花の ほりもの。……じいちゃんが、名前を 思いだせなかった 花だ。 | lost.lostspoon.clue<br>花のスプーンの手がかり |
| <a id="ch02-01370"></a>[ch02-01370](../../../lab/content-phase5-3-a1/data/sides.js#L290) | ロッタ / lotta / sad | どの名札を 置いても、ぴくりとも しないね。 | 同上 |
| <a id="ch02-01371"></a>[ch02-01371](../../../lab/content-phase5-3-a1/data/sides.js#L290) | ニルス / nils / calm | ……影が、ない。……ううん。すごく、うすい。 | 同上 |
| <a id="ch02-03647"></a>[ch02-03647](../../../lab/content-phase5-3-a1/data/act2.js#L8) | びんの声 | 寝たふりして、ぼくにも パンを一つ 残してくれたね。ありがとう。 | vial.vialbread<br>粉のついた 小びん |
| <a id="ch02-03648"></a>[ch02-03648](../../../lab/content-phase5-3-a1/data/act2.js#L9) | びんの声 | 朝いちばんの 大声で、ぼくまで 寝ぼうしないで すんでるよ。ありがとう。 | vial.vialseven<br>古い 小びん |
| <a id="ch02-03649"></a>[ch02-03649](../../../lab/content-phase5-3-a1/data/act2.js#L10) | びんの声 | ぼくの「平民」に、いつも「アクセル」って 返してくれて。……ありがとう。 | vial.vialsea<br>潮のしみた 小びん |
| <a id="ch02-03650"></a>[ch02-03650](../../../lab/content-phase5-3-a1/data/act2.js#L11) | びんの声 | 入学式の日。……これは、ぼくが じかに 渡す。 | vial.vialhush<br>札のない 小びん |
| <a id="ch02-01382"></a>[ch02-01382](../../../lab/content-phase5-3-a1/data/beasts.js#L10) | とぎれた声 | 「寝たふり……」 | voice.pupilB<br>オーケあて |
| <a id="ch02-01383"></a>[ch02-01383](../../../lab/content-phase5-3-a1/data/beasts.js#L10) | 手がかり | 「寝たふりして、パンを……」。おなかが 鳴った。 | 同上 |
| <a id="ch02-01384"></a>[ch02-01384](../../../lab/content-phase5-3-a1/data/beasts.js#L10) | 読めた声 | 「寝たふりして、ぼくにも パンを 一つ 残してくれたね。……ありがとう」 | 同上 |
| <a id="ch02-01385"></a>[ch02-01385](../../../lab/content-phase5-3-a1/data/beasts.js#L11) | とぎれた声 | 「朝の大声……」 | voice.lotta<br>ロッタあて |
| <a id="ch02-01386"></a>[ch02-01386](../../../lab/content-phase5-3-a1/data/beasts.js#L11) | 手がかり | 「朝いちばんの 大声で……」。声が 高くはねた。 | 同上 |
| <a id="ch02-01387"></a>[ch02-01387](../../../lab/content-phase5-3-a1/data/beasts.js#L11) | 読めた声 | 「朝いちばんの 大声で、ぼくまで 寝ぼうしないで すんでるよ。ありがとう」 | 同上 |
| <a id="ch02-01388"></a>[ch02-01388](../../../lab/content-phase5-3-a1/data/beasts.js#L12) | とぎれた声 | 「平民に……」 | voice.fin<br>フィンあて |
| <a id="ch02-01389"></a>[ch02-01389](../../../lab/content-phase5-3-a1/data/beasts.js#L12) | 手がかり | 「ぼくの『平民』に、いつも……」。すました声だ。 | 同上 |
| <a id="ch02-01390"></a>[ch02-01390](../../../lab/content-phase5-3-a1/data/beasts.js#L12) | 読めた声 | 「ぼくの『平民』に、いつも『アクセル』って 返してくれて。……ありがとう」 | 同上 |
| <a id="ch02-01400"></a>[ch02-01400](../../../lab/content-phase5-3-a1/data/sides.js#L298) | 地の文 | 氷の中で 光っていた 星が、ことんと 手の中に 落ちた。針金を 通す、小さな 穴が ある。 | mirage.m\_star<br>あらわした時 |
| <a id="ch02-01402"></a>[ch02-01402](../../../lab/content-phase5-3-a1/data/sides.js#L299) | 地の文 | 池の氷の上に、風見どりが 立った。ぐるりと 回って、雪の下で ほかほか していた 焼きリンゴを 指した。 | mirage.m\_cock<br>あらわした時 |
| <a id="ch02-01403"></a>[ch02-01403](../../../lab/content-phase5-3-a1/data/sides.js#L299) | 指示 | @item ringo 2 | mirage.m\_cock |
| <a id="ch02-01404"></a>[ch02-01404](../../../lab/content-phase5-3-a1/data/sides.js#L300) | 地の文 | 窓の下に、かごが あらわれた。冬至パンが、五つ。……まだ、あたたかい。 | mirage.m\_bread<br>あらわした時 |
| <a id="ch02-01405"></a>[ch02-01405](../../../lab/content-phase5-3-a1/data/sides.js#L300) | 指示 | @item toji 5 | mirage.m\_bread |
| <a id="ch02-01406"></a>[ch02-01406](../../../lab/content-phase5-3-a1/data/sides.js#L301) | 地の文 | 窓ぎわの 机に、うすい本が 一冊 のっていた。題は『冬至の席の したく』。 | mirage.m\_book<br>あらわした時 |
| <a id="ch02-01407"></a>[ch02-01407](../../../lab/content-phase5-3-a1/data/sides.js#L301) | 指示 | @read winterbook | mirage.m\_book |
| <a id="ch02-01408"></a>[ch02-01408](../../../lab/content-phase5-3-a1/data/sides.js#L302) | 地の文 | 氷の上に、小舟が ことんと あらわれた。これなら、沖まで すべって 行ける。 | mirage.iceboat<br>あらわした時 |
| <a id="ch02-01409"></a>[ch02-01409](../../../lab/content-phase5-3-a1/data/sides.js#L337) | 地の文 | 雪の下から、だれかの 手ぶくろと、コインが 六まい。 | heaps<br>雪かき |

<a id="reads"></a>

## 読みもの・紙きれ

| ID・出典 | 区分／話者 | 原文・指示 | 呼出箇所・条件 |
|---|---|---|---|
| <a id="ch02-03651"></a>[ch02-03651](../../../lab/content-phase5-3-a1/data/talks.js#L214) | 読みもの | おとうさんと おかあさん、ことしも とうじに かえってくるって！　にいちゃんの まほう、たのしみだって！ | read.tildaletter |
| <a id="ch02-01418"></a>[ch02-01418](../../../lab/content-phase5-3-a1/data/talks.js#L215) | 読みもの | ニルスへ<br>明日の夕方、西口で 会おう。<br>マーレン<br><br>絵には そり。小さな鈴が、二つ ついている。 | read.marenletter |
| <a id="ch02-03652"></a>[ch02-03652](../../../lab/content-phase5-3-a1/data/talks.js#L216) | 読みもの | お客の間　帰ってくる人のために | read.halfpaper<br>f\_yubikiri |
| <a id="ch02-01410"></a>[ch02-01410](../../../lab/content-phase5-3-a1/data/talks.js#L216) | 読みもの | お客の間　……この先は 石の指に かくれている。 | read.halfpaper |
| <a id="ch02-03653"></a>[ch02-03653](../../../lab/content-phase5-3-a1/data/talks.js#L218) | 読みもの | 六つの 塔の印。七つ目は、先の欠けた星。<br>名の塔　帰り道の灯り<br>名前　＿＿＿＿＿＿<br><br>「フィン」ていねいな字。<br>「ロッタ」紙の はしから はみだした字。<br>「ニルス」小さくて、まっすぐな字。 | read.guestbook<br>step&gt;j5b |
| <a id="ch02-01411"></a>[ch02-01411](../../../lab/content-phase5-3-a1/data/talks.js#L218) | 読みもの | 名の塔　帰り道の灯り<br>名前　＿＿＿＿＿＿ | read.guestbook |
| <a id="ch02-01412"></a>[ch02-01412](../../../lab/content-phase5-3-a1/data/talks.js#L221) | 読みもの | 息をするものには、はじめから書いてある | read.bellbeam |
| <a id="ch02-01413"></a>[ch02-01413](../../../lab/content-phase5-3-a1/data/talks.js#L223) | 読みもの | 「雪どけ注意。上から 来ます」<br>「ロッタの 朗読。実演も あり（ウル語教室の リヴまで）」<br>「春休みの 宿題：なし（モルテン）」<br>「春休みの 宿題：あり（ブリュン）」 | read.noticeboard<br>step&gt;=x1 |
| <a id="ch02-01414"></a>[ch02-01414](../../../lab/content-phase5-3-a1/data/talks.js#L223) | 読みもの | 「冬至の あいだ、大広間の スープは おかわり 七杯まで（校長）」<br>「噴水で すべるな（ブリュン）」<br>「すべりました（六名）」 | read.noticeboard<br>step&gt;=j3 |
| <a id="ch02-01415"></a>[ch02-01415](../../../lab/content-phase5-3-a1/data/talks.js#L223) | 読みもの | 「噴水で すべるな（ブリュン）」<br>「かくれんぼの おに、ぼしゅう（一年）」<br>「語る係は ロッタ。実演は ウル語教室で、リヴに 声をかけてね」 | read.noticeboard<br>step&gt;=m1&amp;stars |
| <a id="ch02-01416"></a>[ch02-01416](../../../lab/content-phase5-3-a1/data/talks.js#L224) | 読みもの | 「雪かきの 当番：オーケ」<br>「雪かきの 当番：オーケ（寝ている）」<br>「雪かきの 当番：リヴ（おこっている）」 | read.noticeboard |
| <a id="ch02-03654"></a>[ch02-03654](../../../lab/content-phase5-3-a1/data/sides.js#L301) | 読みもの | 『冬至の席の したく』<br>一、いすを 一つ、よぶんに 出すこと。<br>一、皿と、さじと、灯りを 置くこと。<br>一、だれのための 席かは、たずねないこと。<br>一、朝まで、灯りを 消さないこと。<br>……「だれのための 席か」の 頁だけ、はじめから 白い。 | read.winterbook |
| <a id="ch02-01419"></a>[ch02-01419](../../../lab/content-phase5-3-a1/data/talks.js#L226) | 読みもの | ペッテルへ。<br>糸まき、とどいた。空から 来て、頭に 当たった。<br>たんこぶを さわるたび、うちを 思いだす。<br>新しい糸まきを 送る。こんどは 船の綱と おなじ糸だ。切れない。<br>凧、まだ あるか。<br>トマス | read.broletter |
| <a id="ch02-03655"></a>[ch02-03655](../../../lab/content-phase5-3-a1/data/sides.js#L187) | 紙きれ | 「塔がある」<br>——ぼくの字だ。つまり、ぼくが 書いた。 | memo.1 |
| <a id="ch02-01421"></a>[ch02-01421](../../../lab/content-phase5-3-a1/data/sides.js#L187) | 紙きれ | 「だれも信じるな。ぼくも 信じるな」<br>——うらに、小さく。「だが、ぼくの字は 信じろ」 | memo.2 |
| <a id="ch02-03656"></a>[ch02-03656](../../../lab/content-phase5-3-a1/data/sides.js#L187) | 紙きれ | 「二層。読むな」<br>——インクが にじむほど、強く 線が 引いてある。 | memo.3 |
| <a id="ch02-01423"></a>[ch02-01423](../../../lab/content-phase5-3-a1/data/sides.js#L188) | 紙きれ | 「三人は、知っている。聞けば いい。……聞けるか、ぼくに」 | memo.4 |
| <a id="ch02-01424"></a>[ch02-01424](../../../lab/content-phase5-3-a1/data/sides.js#L188) | 紙きれ | フィンへ。<br>${memoLast(w)}<br>冬至の あと、中庭で 待つ。<br>わすれていたら、この紙を 見せてくれ。<br>アクセル | memo.5<br>（進みぐあいで かわる） |

<a id="secrets"></a>

## かくれた小さなできごと

| ID・出典 | 区分／話者 | 原文・指示 | 呼出箇所・条件 |
|---|---|---|---|
| <a id="ch02-03657"></a>[ch02-03657](../../../lab/content-phase5-3-a1/data/sides.js#L318) | きっかけ | ヨルンに 花のスプーンを 見せる | secret.spoon |
| <a id="ch02-03658"></a>[ch02-03658](../../../lab/content-phase5-3-a1/data/sides.js#L319) | 地の文 | 祖父は、さじの えを 長いこと 見ていた。親指で 花びらを 一まいずつ たどる。 | 同上 |
| <a id="ch02-03659"></a>[ch02-03659](../../../lab/content-phase5-3-a1/data/sides.js#L320) | ヨルン / yorn / think | ここに 咲く 花でな。……なんと、いうたかのう。 | 同上 |
| <a id="ch02-03660"></a>[ch02-03660](../../../lab/content-phase5-3-a1/data/sides.js#L321) | フィン / fin / normal | ……じいちゃんの？ | 同上 |
| <a id="ch02-03661"></a>[ch02-03661](../../../lab/content-phase5-3-a1/data/sides.js#L322) | ヨルン / yorn / smile | 名前を 思い出したら、もらおうかの。それまで、頼んだぞ。 | 同上 |
| <a id="ch02-03662"></a>[ch02-03662](../../../lab/content-phase5-3-a1/data/sides.js#L323) | 地の文 | 祖父の あたたかい 手が、スプーンごと フィンの手を 包んだ。 | 同上 |
| <a id="ch02-03663"></a>[ch02-03663](../../../lab/content-phase5-3-a1/data/sides.js#L324) | きっかけ | ブリュン先生に 二人の手本を 見せてもらう | secret.lesson |
| <a id="ch02-03664"></a>[ch02-03664](../../../lab/content-phase5-3-a1/data/sides.js#L325) | ブリュン / brun / brave | そこの二人、やってごらん。フィンが 眠らせた相手が、もう 起きるよ。 | 同上 |
| <a id="ch02-03665"></a>[ch02-03665](../../../lab/content-phase5-3-a1/data/sides.js#L326) | ロッタ / lotta / happy | だったら こう！　ねーむれ、ねーむれ、ねむれーーーー！ | 同上 |
| <a id="ch02-03666"></a>[ch02-03666](../../../lab/content-phase5-3-a1/data/sides.js#L327) | ブリュン / brun / sleepy | ……ふぁ。目が あかない。うん、いい 長さだ。 | 同上 |
| <a id="ch02-03667"></a>[ch02-03667](../../../lab/content-phase5-3-a1/data/sides.js#L328) | ニルス / nils / brave | 先生。……ニルスは、ここです！ | 同上 |
| <a id="ch02-03668"></a>[ch02-03668](../../../lab/content-phase5-3-a1/data/sides.js#L329) | 地の文 | 木剣が 一せん。ニルスの えりまきの 先が、ふわっと ゆれた。 | 同上 |
| <a id="ch02-03669"></a>[ch02-03669](../../../lab/content-phase5-3-a1/data/sides.js#L330) | ブリュン / brun / smile | ひきつけて、すっと かわしたね。二人の 出番は フィンが 決めな。 | 同上 |
| <a id="ch02-03670"></a>[ch02-03670](../../../lab/content-phase5-3-a1/data/sides.js#L331) | 地の文 | 戦いの「作戦」で、ロッタの「のばし歌」と ニルスの「名のり」を たのめる。 | 同上 |
| <a id="ch02-01428"></a>[ch02-01428](../../../lab/content-phase5-3-a1/data/sides.js#L333) | きっかけ | 六本の街灯を しらべて、振り返る | secret.seventh\_lamp |
| <a id="ch02-01429"></a>[ch02-01429](../../../lab/content-phase5-3-a1/data/sides.js#L333) | フィン / fin / think | （一、二、三、四、五、六。……あの いちばん高い光は、塔の窓だ） | 同上 |
| <a id="ch02-01434"></a>[ch02-01434](../../../lab/content-phase5-3-a1/data/sides.js#L334) | きっかけ | 冬毛の ふわふわを、ネコに 見せる | secret.fluff\_cat |
| <a id="ch02-01435"></a>[ch02-01435](../../../lab/content-phase5-3-a1/data/sides.js#L334) | 地の文 | ミケが、ふわふわの 上で 三回 まわって、眠った。……起きるまで、返してもらえない。 | 同上 |
| <a id="ch02-01436"></a>[ch02-01436](../../../lab/content-phase5-3-a1/data/talks.js#L58) | フィン / fin / think | （知りたいことが、また ふえた） | look.fin<br>自分を しらべる |
| <a id="ch02-01437"></a>[ch02-01437](../../../lab/content-phase5-3-a1/data/talks.js#L58) | フィン / fin / smile | （手のひらの まめ、かたくなってきたな） | 同上 |

<a id="growth"></a>

## 成長・装備・記録

| ID・出典 | 区分／話者 | 原文・指示 | 呼出箇所・条件 |
|---|---|---|---|
| <a id="ch02-01439"></a>[ch02-01439](../../../lab/content-phase5-3-a1/data/growth.js#L11) | 知らせ | 息が 十に のびた。言葉を もう一つ つなげる。 | level.11<br>Lv11 |
| <a id="ch02-01440"></a>[ch02-01440](../../../lab/content-phase5-3-a1/data/growth.js#L13) | ロッタ / lotta / happy | ねえ、フィンの声、ちょっと 大きくなった！ | level.12<br>Lv12 |
| <a id="ch02-01441"></a>[ch02-01441](../../../lab/content-phase5-3-a1/data/growth.js#L14) | ニルス / nils / calm | ……遠くまで、とどくように なった。 | 同上 |
| <a id="ch02-01442"></a>[ch02-01442](../../../lab/content-phase5-3-a1/data/growth.js#L15) | フィン / fin / shy | そうかな。……じゃあ、ひそひそ話も？ | 同上 |
| <a id="ch02-01443"></a>[ch02-01443](../../../lab/content-phase5-3-a1/data/growth.js#L16) | ロッタ / lotta / laugh | それは へたに なった！ | 同上 |
| <a id="ch02-01444"></a>[ch02-01444](../../../lab/content-phase5-3-a1/data/growth.js#L17) | 知らせ | 息が 十一に のびた。長い文も、ひと息で とどく。 | level.13<br>Lv13 |
| <a id="ch02-01446"></a>[ch02-01446](../../../lab/content-phase5-3-a1/data/growth.js#L19) | ニルス / nils / think | ……数えてみた。フィンが 今年 となえた 言葉。 | level.15<br>Lv15 |
| <a id="ch02-01447"></a>[ch02-01447](../../../lab/content-phase5-3-a1/data/growth.js#L20) | ロッタ / lotta / wow | 数えてたの！？ いくつ！？ | 同上 |
| <a id="ch02-01448"></a>[ch02-01448](../../../lab/content-phase5-3-a1/data/growth.js#L21) | ニルス / nils / shy | ……とちゅうで、寝た。 | 同上 |
| <a id="ch02-01449"></a>[ch02-01449](../../../lab/content-phase5-3-a1/data/growth.js#L22) | フィン / fin / laugh | ぼくも、あの晩は 眠かったよ。 | 同上 |
| <a id="ch02-01450"></a>[ch02-01450](../../../lab/content-phase5-3-a1/data/growth.js#L23) | ロッタ / lotta / happy | じゃあ、「いっぱい」！ それで いい！ | 同上 |
| <a id="ch02-01451"></a>[ch02-01451](../../../lab/content-phase5-3-a1/data/growth.js#L70) | 装備 | つららの杖 | gear.tsurara |
| <a id="ch02-01452"></a>[ch02-01452](../../../lab/content-phase5-3-a1/data/growth.js#L70) | 説明 | 魔法の力 +3。「アク」は さらに +3。とけない つららが、先に 一本。 | 同上 |
| <a id="ch02-01453"></a>[ch02-01453](../../../lab/content-phase5-3-a1/data/growth.js#L71) | 装備 | 影ぼうしの杖 | gear.kage |
| <a id="ch02-01454"></a>[ch02-01454](../../../lab/content-phase5-3-a1/data/growth.js#L71) | 説明 | 魔法の力 +4。だれのものだったのか、だれも おぼえていない杖。 | 同上 |
| <a id="ch02-01455"></a>[ch02-01455](../../../lab/content-phase5-3-a1/data/growth.js#L72) | 装備 | 水かがみの杖 | gear.mizukagami |
| <a id="ch02-01456"></a>[ch02-01456](../../../lab/content-phase5-3-a1/data/growth.js#L72) | 説明 | 魔法の力 +4。「ミラ」の入った文は、声が 一つ 少なくて すむ。 | 同上 |
| <a id="ch02-01457"></a>[ch02-01457](../../../lab/content-phase5-3-a1/data/growth.js#L73) | 装備 | 帆布の上着 | gear.hofu |
| <a id="ch02-01458"></a>[ch02-01458](../../../lab/content-phase5-3-a1/data/growth.js#L73) | 説明 | HP +24、声 +4。帆の布で 母さんが 縫って、父さんが 結んだ。 | 同上 |
| <a id="ch02-01459"></a>[ch02-01459](../../../lab/content-phase5-3-a1/data/growth.js#L74) | 装備 | 雪わたりのコート | gear.yukiwatari |
| <a id="ch02-01460"></a>[ch02-01460](../../../lab/content-phase5-3-a1/data/growth.js#L74) | 説明 | HP +30、声 +4。着ていると、雪が 道を あけてくれる。 | 同上 |
| <a id="ch02-01461"></a>[ch02-01461](../../../lab/content-phase5-3-a1/data/growth.js#L75) | 装備 | 猫の鈴 | gear.suzu |
| <a id="ch02-01462"></a>[ch02-01462](../../../lab/content-phase5-3-a1/data/growth.js#L75) | 説明 | HP +10、息 +1、声のもどり +1。ミケの おさがり。 | 同上 |
| <a id="ch02-01463"></a>[ch02-01463](../../../lab/content-phase5-3-a1/data/growth.js#L76) | 装備 | 冬至のろうそく | gear.rousoku |
| <a id="ch02-01464"></a>[ch02-01464](../../../lab/content-phase5-3-a1/data/growth.js#L76) | 説明 | 一戦に 一度だけ、たおれるところを HP1で こらえる。 | 同上 |
| <a id="ch02-01465"></a>[ch02-01465](../../../lab/content-phase5-3-a1/data/growth.js#L77) | 装備 | とけない雪玉 | gear.yukidama |
| <a id="ch02-01466"></a>[ch02-01466](../../../lab/content-phase5-3-a1/data/growth.js#L77) | 説明 | HP +10、「アク」 +3。ポケットに 入れても、とけない。 | 同上 |
| <a id="ch02-01467"></a>[ch02-01467](../../../lab/content-phase5-3-a1/data/growth.js#L78) | 装備 | みなぞこの うろこ | gear.uroko |
| <a id="ch02-01468"></a>[ch02-01468](../../../lab/content-phase5-3-a1/data/growth.js#L78) | 説明 | HP +14、声 +8。耳に あてると、水の音が する。 | 同上 |
| <a id="ch02-01469"></a>[ch02-01469](../../../lab/content-phase5-3-a1/data/growth.js#L81) | 道具 | 冬至パン | item.toji |
| <a id="ch02-01470"></a>[ch02-01470](../../../lab/content-phase5-3-a1/data/growth.js#L81) | 説明 | みんなのHPを 40 回復 | 同上 |
| <a id="ch02-01471"></a>[ch02-01471](../../../lab/content-phase5-3-a1/data/growth.js#L82) | 道具 | 焼きリンゴ | item.ringo |
| <a id="ch02-01472"></a>[ch02-01472](../../../lab/content-phase5-3-a1/data/growth.js#L82) | 説明 | 声を 24 回復 | 同上 |
| <a id="ch02-01475"></a>[ch02-01475](../../../lab/content-phase5-3-a1/data/growth.js#L83) | 道具 | 冬毛の ふわふわ | item.fluff |
| <a id="ch02-01476"></a>[ch02-01476](../../../lab/content-phase5-3-a1/data/growth.js#L83) | 説明 | HPを 8 回復。ふかふか。 | 同上 |
| <a id="ch02-01498"></a>[ch02-01498](../../../lab/content-phase5-3-a1/data/sides.js#L310) | じっけん記録 | 写しの火 | rec.c\_fire |
| <a id="ch02-01499"></a>[ch02-01499](../../../lab/content-phase5-3-a1/data/sides.js#L310) | しるべ | 燃えないものにも、火を 持たせられる。もとの 火は、へらない。 | 同上 |
| <a id="ch02-01500"></a>[ch02-01500](../../../lab/content-phase5-3-a1/data/sides.js#L310) | じっけん記録 | 写しの氷 | rec.c\_ice |
| <a id="ch02-01501"></a>[ch02-01501](../../../lab/content-phase5-3-a1/data/sides.js#L310) | しるべ | 氷の つめたさは、だれかに 分けられる。 | 同上 |
| <a id="ch02-01502"></a>[ch02-01502](../../../lab/content-phase5-3-a1/data/sides.js#L310) | じっけん記録 | 写しの光 | rec.c\_light |
| <a id="ch02-01503"></a>[ch02-01503](../../../lab/content-phase5-3-a1/data/sides.js#L310) | しるべ | 灯りは、いくつにでも なる。 | 同上 |
| <a id="ch02-01504"></a>[ch02-01504](../../../lab/content-phase5-3-a1/data/sides.js#L310) | じっけん記録 | 写しの眠り | rec.c\_sleep |
| <a id="ch02-01505"></a>[ch02-01505](../../../lab/content-phase5-3-a1/data/sides.js#L310) | しるべ | 先に 眠った だれかの、眠けを 借りる。 | 同上 |
| <a id="ch02-03671"></a>[ch02-03671](../../../lab/content-phase5-3-a1/data/sides.js#L311) | じっけん記録 | 写しの羽 | rec.c\_float |
| <a id="ch02-03672"></a>[ch02-03672](../../../lab/content-phase5-3-a1/data/sides.js#L311) | しるべ | 羽根はなくても、同じように 浮かべる。 | 同上 |
| <a id="ch02-01508"></a>[ch02-01508](../../../lab/content-phase5-3-a1/data/sides.js#L311) | じっけん記録 | 写しの石 | rec.c\_stone |
| <a id="ch02-01509"></a>[ch02-01509](../../../lab/content-phase5-3-a1/data/sides.js#L311) | しるべ | まだ 言えない字の 力も、ものから 借りられる。 | 同上 |
| <a id="ch02-01510"></a>[ch02-01510](../../../lab/content-phase5-3-a1/data/sides.js#L311) | じっけん記録 | 写しの写し | rec.c\_copy |
| <a id="ch02-01511"></a>[ch02-01511](../../../lab/content-phase5-3-a1/data/sides.js#L311) | しるべ | 写した字を、もう一度 写すと？ | 同上 |
| <a id="ch02-01512"></a>[ch02-01512](../../../lab/content-phase5-3-a1/data/sides.js#L311) | じっけん記録 | 字のうすれ | rec.fade |
| <a id="ch02-01513"></a>[ch02-01513](../../../lab/content-phase5-3-a1/data/sides.js#L311) | しるべ | 写した字は、しばらくすると……。 | 同上 |
| <a id="ch02-01514"></a>[ch02-01514](../../../lab/content-phase5-3-a1/data/sides.js#L312) | じっけん記録 | うつっているのに ない | rec.real |
| <a id="ch02-01515"></a>[ch02-01515](../../../lab/content-phase5-3-a1/data/sides.js#L312) | しるべ | 鏡や 氷を、よく 見てみよう。 | 同上 |
| <a id="ch02-01528"></a>[ch02-01528](../../../lab/content-phase5-3-a1/data/sides.js#L312) | じっけん記録 | 持ち主のほうへ | rec.drawn |
| <a id="ch02-01529"></a>[ch02-01529](../../../lab/content-phase5-3-a1/data/sides.js#L312) | しるべ | 「どこへ」に、ものの 持ち主を。 | 同上 |

<a id="things"></a>

## 物と場所の説明

| ID・出典 | 区分／話者 | 原文・指示 | 呼出箇所・条件 |
|---|---|---|---|
| <a id="ch02-03673"></a>[ch02-03673](../../../lab/content-phase5-3-a1/data/things.js#L10) | 名 | 左の手袋 | thing.mittenL |
| <a id="ch02-03674"></a>[ch02-03674](../../../lab/content-phase5-3-a1/data/things.js#L10) | 説明 | 親指が左。手首の縫い取りに、持ち主の印。 | 同上 |
| <a id="ch02-03675"></a>[ch02-03675](../../../lab/content-phase5-3-a1/data/things.js#L11) | 名 | 右の手袋 | thing.mittenR |
| <a id="ch02-03676"></a>[ch02-03676](../../../lab/content-phase5-3-a1/data/things.js#L11) | 説明 | 親指が右。手首の縫い取りに、持ち主の印。 | 同上 |
| <a id="ch02-03677"></a>[ch02-03677](../../../lab/content-phase5-3-a1/data/things.js#L12) | 名 | 毛糸の帽子 | thing.woolHat |
| <a id="ch02-03678"></a>[ch02-03678](../../../lab/content-phase5-3-a1/data/things.js#L12) | 説明 | ふちに手袋とおそろいの糸。 | 同上 |
| <a id="ch02-04063"></a>[ch02-04063](../../../lab/content-phase5-3-a1/data/things.js#L13) | 名 | ランタン | thing.marketLantern |
| <a id="ch02-04064"></a>[ch02-04064](../../../lab/content-phase5-3-a1/data/things.js#L13) | 説明 | 冬至の市に 飾るランタン。真ちゅうの取っ手に、細いリボンが 結んである。 | 同上 |
| <a id="ch02-03685"></a>[ch02-03685](../../../lab/content-phase5-3-a1/data/things.js#L14) | 名 | 厚紙の星 | thing.starPaper |
| <a id="ch02-03686"></a>[ch02-03686](../../../lab/content-phase5-3-a1/data/things.js#L14) | 説明 | 銀紙と厚紙を貼り合わせた星。火を近づけると焦げそうだ。 | 同上 |
| <a id="ch02-03687"></a>[ch02-03687](../../../lab/content-phase5-3-a1/data/things.js#L15) | 名 | 浮いている羽根 | thing.featherPen |
| <a id="ch02-03688"></a>[ch02-03688](../../../lab/content-phase5-3-a1/data/things.js#L15) | 説明 | 机の上をふわふわ。羽根の軸に、ういている字。 | 同上 |
| <a id="ch02-03689"></a>[ch02-03689](../../../lab/content-phase5-3-a1/data/things.js#L16) | 名 | 手前の氷の矢印 | thing.arrowNear |
| <a id="ch02-03690"></a>[ch02-03690](../../../lab/content-phase5-3-a1/data/things.js#L16) | 説明 | 赤い帆布の荷車からよく見える。市へ曲がる方を向いている。 | 同上 |
| <a id="ch02-03691"></a>[ch02-03691](../../../lab/content-phase5-3-a1/data/things.js#L17) | 名 | 奥の氷の矢印 | thing.arrowFar |
| <a id="ch02-03692"></a>[ch02-03692](../../../lab/content-phase5-3-a1/data/things.js#L17) | 説明 | そりの鈴と同じしるし。低い座席からも見えるだろうか。 | 同上 |
| <a id="ch02-03693"></a>[ch02-03693](../../../lab/content-phase5-3-a1/data/things.js#L18) | 名 | 壁の継ぎ目 | thing.wall5 |
| <a id="ch02-03694"></a>[ch02-03694](../../../lab/content-phase5-3-a1/data/things.js#L18) | 説明 | かすかな曲線が壁をふちどっている。向こうから薪のはぜる音。 | 同上 |
| <a id="ch02-01530"></a>[ch02-01530](../../../lab/content-phase5-3-a1/data/things.js#L21) | 名 | 塔の扉 | thing.towerdoor |
| <a id="ch02-01531"></a>[ch02-01531](../../../lab/content-phase5-3-a1/data/things.js#L21) | 説明 | 取っ手が ない。まんなかに、耳のような まるい もようが 一つ。 | 同上 |
| <a id="ch02-01532"></a>[ch02-01532](../../../lab/content-phase5-3-a1/data/things.js#L22) | 名 | 片方のくつ下 | thing.lostsock |
| <a id="ch02-01533"></a>[ch02-01533](../../../lab/content-phase5-3-a1/data/things.js#L22) | 説明 | はき口に、書きかけの「オ」。 | 同上 |
| <a id="ch02-01534"></a>[ch02-01534](../../../lab/content-phase5-3-a1/data/things.js#L23) | 名 | 片方の手袋 | thing.lostglove |
| <a id="ch02-01535"></a>[ch02-01535](../../../lab/content-phase5-3-a1/data/things.js#L23) | 説明 | 苔の編み目。フィンの頭が、すっぽり 入る。 | 同上 |
| <a id="ch02-01536"></a>[ch02-01536](../../../lab/content-phase5-3-a1/data/things.js#L24) | 名 | 塔の髪かざり | thing.lostcrown |
| <a id="ch02-01537"></a>[ch02-01537](../../../lab/content-phase5-3-a1/data/things.js#L24) | 説明 | 子どもの作った、紙と針金の 塔の列。……七本 ある。 | 同上 |
| <a id="ch02-01538"></a>[ch02-01538](../../../lab/content-phase5-3-a1/data/things.js#L25) | 名 | 木の笛 | thing.lostflute |
| <a id="ch02-01539"></a>[ch02-01539](../../../lab/content-phase5-3-a1/data/things.js#L25) | 説明 | パンの形。吹くと「ぷう」と 鳴る。 | 同上 |
| <a id="ch02-01540"></a>[ch02-01540](../../../lab/content-phase5-3-a1/data/things.js#L26) | 名 | 片眼鏡 | thing.lostlens |
| <a id="ch02-01541"></a>[ch02-01541](../../../lab/content-phase5-3-a1/data/things.js#L26) | 説明 | のぞくと、どこかで「しーっ」と 言う。 | 同上 |
| <a id="ch02-01542"></a>[ch02-01542](../../../lab/content-phase5-3-a1/data/things.js#L27) | 名 | 金づち | thing.losthammer |
| <a id="ch02-01543"></a>[ch02-01543](../../../lab/content-phase5-3-a1/data/things.js#L27) | 説明 | 柄に ほってある。「高いところ きんし」 | 同上 |
| <a id="ch02-01544"></a>[ch02-01544](../../../lab/content-phase5-3-a1/data/things.js#L28) | 名 | 凧の糸まき | thing.lostreel |
| <a id="ch02-01545"></a>[ch02-01545](../../../lab/content-phase5-3-a1/data/things.js#L28) | 説明 | 名前が 半分だけ ほってある。海の においが する。 | 同上 |
| <a id="ch02-01546"></a>[ch02-01546](../../../lab/content-phase5-3-a1/data/things.js#L29) | 名 | 花のスプーン | thing.lostspoon |
| <a id="ch02-01547"></a>[ch02-01547](../../../lab/content-phase5-3-a1/data/things.js#L29) | 説明 | 柄の先に、小さな花の ほりもの。よく 使いこんである。 | 同上 |
| <a id="ch02-01548"></a>[ch02-01548](../../../lab/content-phase5-3-a1/data/things.js#L32) | 名 | 前髪のしるしの 小びん | thing.vialrow |
| <a id="ch02-01549"></a>[ch02-01549](../../../lab/content-phase5-3-a1/data/things.js#L32) | 説明 | 棚の一列が、まるごと 金色の前髪の印。二十六本。 | 同上 |
| <a id="ch02-01550"></a>[ch02-01550](../../../lab/content-phase5-3-a1/data/things.js#L33) | 名 | 粉のついた 小びん | thing.vialbread |
| <a id="ch02-01551"></a>[ch02-01551](../../../lab/content-phase5-3-a1/data/things.js#L33) | 説明 | 札の字は「ほんとうは、」。ふたに、パン粉が ついている。 | 同上 |
| <a id="ch02-01552"></a>[ch02-01552](../../../lab/content-phase5-3-a1/data/things.js#L34) | 名 | 古い 小びん | thing.vialseven |
| <a id="ch02-01553"></a>[ch02-01553](../../../lab/content-phase5-3-a1/data/things.js#L34) | 説明 | 札の字は「ほんとうは、」。ふたの蝋に、塔が 七本 おしてある。 | 同上 |
| <a id="ch02-01554"></a>[ch02-01554](../../../lab/content-phase5-3-a1/data/things.js#L35) | 名 | 潮のしみた 小びん | thing.vialsea |
| <a id="ch02-01555"></a>[ch02-01555](../../../lab/content-phase5-3-a1/data/things.js#L35) | 説明 | 札の字は「ほんとうは、」。ひもの結びかたが、船の綱と おなじだ。 | 同上 |
| <a id="ch02-01556"></a>[ch02-01556](../../../lab/content-phase5-3-a1/data/things.js#L36) | 名 | 札のない 小びん | thing.vialhush |
| <a id="ch02-01557"></a>[ch02-01557](../../../lab/content-phase5-3-a1/data/things.js#L36) | 説明 | ふたの内がわで、だれかが 小さく 息をすった。……それきり。 | 同上 |
| <a id="ch02-01558"></a>[ch02-01558](../../../lab/content-phase5-3-a1/data/things.js#L40) | 名 | 一の鐘 | thing.bell1 |
| <a id="ch02-01559"></a>[ch02-01559](../../../lab/content-phase5-3-a1/data/things.js#L40) | 説明 | いちばん うすい段の 上に つってある。 | 同上 |
| <a id="ch02-01560"></a>[ch02-01560](../../../lab/content-phase5-3-a1/data/things.js#L41) | 名 | 二の鐘 | thing.bell2 |
| <a id="ch02-01561"></a>[ch02-01561](../../../lab/content-phase5-3-a1/data/things.js#L41) | 説明 | 二ばんめに うすい段の 上に つってある。 | 同上 |
| <a id="ch02-01562"></a>[ch02-01562](../../../lab/content-phase5-3-a1/data/things.js#L42) | 名 | 三の鐘 | thing.bell3 |
| <a id="ch02-01563"></a>[ch02-01563](../../../lab/content-phase5-3-a1/data/things.js#L42) | 説明 | 三ばんめの段の 上に つってある。 | 同上 |
| <a id="ch02-01564"></a>[ch02-01564](../../../lab/content-phase5-3-a1/data/things.js#L43) | 名 | 四の鐘 | thing.bell4 |
| <a id="ch02-01565"></a>[ch02-01565](../../../lab/content-phase5-3-a1/data/things.js#L43) | 説明 | いちばん あつい段の 上に つってある。 | 同上 |
| <a id="ch02-01566"></a>[ch02-01566](../../../lab/content-phase5-3-a1/data/things.js#L44) | 名 | 五つ目の鐘 | thing.bell5 |
| <a id="ch02-01567"></a>[ch02-01567](../../../lab/content-phase5-3-a1/data/things.js#L44) | 説明 | 段の印が、すりきれて 読めない。……どの高さが 正しいのだろう。 | 同上 |
| <a id="ch02-01568"></a>[ch02-01568](../../../lab/content-phase5-3-a1/data/things.js#L45) | 名 | 鐘つり台 | thing.bellbeam |
| <a id="ch02-01569"></a>[ch02-01569](../../../lab/content-phase5-3-a1/data/things.js#L45) | 説明 | ほってある。「息をするものには、はじめから書いてある」 | 同上 |
| <a id="ch02-01570"></a>[ch02-01570](../../../lab/content-phase5-3-a1/data/things.js#L49) | 名 | 模型の家 | thing.housea |
| <a id="ch02-01571"></a>[ch02-01571](../../../lab/content-phase5-3-a1/data/things.js#L49) | 説明 | 手のひらに のる家。のぞくと、食卓に いすが 並んでいる。……人の数より、一つ 多い。 | 同上 |
| <a id="ch02-01572"></a>[ch02-01572](../../../lab/content-phase5-3-a1/data/things.js#L50) | 名 | 模型の 二階家 | thing.houseb |
| <a id="ch02-01573"></a>[ch02-01573](../../../lab/content-phase5-3-a1/data/things.js#L50) | 説明 | 二階の窓に、小さな小さな カーテン。食卓の いすは、やっぱり 一つ 多い。 | 同上 |
| <a id="ch02-01574"></a>[ch02-01574](../../../lab/content-phase5-3-a1/data/things.js#L51) | 名 | 模型の 船小屋 | thing.housec |
| <a id="ch02-01575"></a>[ch02-01575](../../../lab/content-phase5-3-a1/data/things.js#L51) | 説明 | 船が 一そう 入る家。いすが 一つ、海のほうを 向いている。 | 同上 |
| <a id="ch02-01576"></a>[ch02-01576](../../../lab/content-phase5-3-a1/data/things.js#L52) | 名 | 消えないろうそく | thing.everflame |
| <a id="ch02-01577"></a>[ch02-01577](../../../lab/content-phase5-3-a1/data/things.js#L52) | 説明 | 蝋が へっていない。「ひ」と「ひかり」、二つの字が 書いてある。 | 同上 |
| <a id="ch02-01578"></a>[ch02-01578](../../../lab/content-phase5-3-a1/data/things.js#L53) | 名 | 石の水盤 | thing.basin |
| <a id="ch02-01579"></a>[ch02-01579](../../../lab/content-phase5-3-a1/data/things.js#L53) | 説明 | 水の中に、ろうそくが もう一本 ともっている。……うつっているだけだ。 | 同上 |
| <a id="ch02-01580"></a>[ch02-01580](../../../lab/content-phase5-3-a1/data/things.js#L56) | 名 | 立てかけた 古い鏡 | thing.oldmirror |
| <a id="ch02-01581"></a>[ch02-01581](../../../lab/content-phase5-3-a1/data/things.js#L56) | 説明 | 鏡の中に、杖が 一本 立てかけてある。鏡の前には、なにも ない。 | 同上 |
| <a id="ch02-01582"></a>[ch02-01582](../../../lab/content-phase5-3-a1/data/things.js#L57) | 名 | 円い卓 | thing.roundtable |
| <a id="ch02-01583"></a>[ch02-01583](../../../lab/content-phase5-3-a1/data/things.js#L57) | 説明 | まんなかが すりへって、七つの くぼみが ある。 | 同上 |
| <a id="ch02-01584"></a>[ch02-01584](../../../lab/content-phase5-3-a1/data/things.js#L58) | 名 | 塔のしるしの いす | thing.sevenchair |
| <a id="ch02-01585"></a>[ch02-01585](../../../lab/content-phase5-3-a1/data/things.js#L58) | 説明 | 背もたれに、塔の しるし。 | 同上 |
| <a id="ch02-01586"></a>[ch02-01586](../../../lab/content-phase5-3-a1/data/things.js#L59) | 名 | 約束の紙 | thing.halfpaper |
| <a id="ch02-01587"></a>[ch02-01587](../../../lab/content-phase5-3-a1/data/things.js#L59) | 説明 | 端から「お客の間」と読める。 | 同上 |
| <a id="ch02-01588"></a>[ch02-01588](../../../lab/content-phase5-3-a1/data/things.js#L60) | 名 | 七つの茶わん | thing.seventea |
| <a id="ch02-01589"></a>[ch02-01589](../../../lab/content-phase5-3-a1/data/things.js#L60) | 説明 | まだ 湯気が 立っている。だれも、口を つけていない。 | 同上 |
| <a id="ch02-01590"></a>[ch02-01590](../../../lab/content-phase5-3-a1/data/things.js#L61) | 名 | 来客の帳面 | thing.guestbook |
| <a id="ch02-01591"></a>[ch02-01591](../../../lab/content-phase5-3-a1/data/things.js#L61) | 説明 | 古い名前は、にじんで 読めない。新しい ページは、まっしろだ。 | 同上 |
| <a id="ch02-01592"></a>[ch02-01592](../../../lab/content-phase5-3-a1/data/things.js#L62) | 名 | 道の灯り | thing.lampwindow |
| <a id="ch02-01593"></a>[ch02-01593](../../../lab/content-phase5-3-a1/data/things.js#L62) | 説明 | 雪で道を見失っても、この灯りだけは遠くから見える。 | 同上 |
| <a id="ch02-01594"></a>[ch02-01594](../../../lab/content-phase5-3-a1/data/things.js#L63) | 名 | 塔の 大鏡 | thing.greatmirror |
| <a id="ch02-01595"></a>[ch02-01595](../../../lab/content-phase5-3-a1/data/things.js#L63) | 説明 | 灯りと 窓を うつしている。……その前に 立っているはずの人だけ、うつっていない。 | 同上 |
| <a id="ch02-01596"></a>[ch02-01596](../../../lab/content-phase5-3-a1/data/things.js#L64) | 名 | 灰色の 小さな字 | thing.greyletters |
| <a id="ch02-01597"></a>[ch02-01597](../../../lab/content-phase5-3-a1/data/things.js#L64) | 説明 | 窓辺に、ひと山。まるくなって、眠っているようだ。 | 同上 |
| <a id="ch02-01598"></a>[ch02-01598](../../../lab/content-phase5-3-a1/data/things.js#L67) | 名 | 小舟 | thing.iceboat |
| <a id="ch02-01599"></a>[ch02-01599](../../../lab/content-phase5-3-a1/data/things.js#L67) | 説明 | 氷の中に、小舟が うつっている。氷の上には、なにも ない。 | 同上 |
| <a id="ch02-01600"></a>[ch02-01600](../../../lab/content-phase5-3-a1/data/things.js#L68) | 名 | 釣りの穴 | thing.icehole |
| <a id="ch02-01601"></a>[ch02-01601](../../../lab/content-phase5-3-a1/data/things.js#L68) | 説明 | まるく あけた穴。ヘーゲル先生の いすと、読みかけの本。糸は、たれていない。 | 同上 |
| <a id="ch02-01602"></a>[ch02-01602](../../../lab/content-phase5-3-a1/data/things.js#L69) | 名 | 紺の そり | thing.sledge |
| <a id="ch02-01603"></a>[ch02-01603](../../../lab/content-phase5-3-a1/data/things.js#L69) | 説明 | マーレンさんの そり。薬箱が きっちり つんである。 | 同上 |
| <a id="ch02-01604"></a>[ch02-01604](../../../lab/content-phase5-3-a1/data/things.js#L70) | 名 | 氷の かたまり | thing.iceblock |
| <a id="ch02-01605"></a>[ch02-01605](../../../lab/content-phase5-3-a1/data/things.js#L70) | 説明 | 切りだした まま 忘れられた 氷。中に、泡が 一列 ならんでいる。 | 同上 |
| <a id="ch02-01606"></a>[ch02-01606](../../../lab/content-phase5-3-a1/data/things.js#L71) | 名 | 港からの 荷車 | thing.wintercart |
| <a id="ch02-01607"></a>[ch02-01607](../../../lab/content-phase5-3-a1/data/things.js#L71) | 説明 | 船の 板で なおした 荷車。車輪に、わらの ひもが まいてある。 | 同上 |
| <a id="ch02-01608"></a>[ch02-01608](../../../lab/content-phase5-3-a1/data/things.js#L74) | 名 | 炉 | thing.homehearth |
| <a id="ch02-01609"></a>[ch02-01609](../../../lab/content-phase5-3-a1/data/things.js#L74) | 説明 | 自在かぎに、なべが つってある。火のそばの石が、三人ぶん すりへっている。 | 同上 |
| <a id="ch02-01610"></a>[ch02-01610](../../../lab/content-phase5-3-a1/data/things.js#L75) | 名 | じいちゃんの いす | thing.grandchair |
| <a id="ch02-01611"></a>[ch02-01611](../../../lab/content-phase5-3-a1/data/things.js#L75) | 説明 | ひじかけの 右だけ、つやつやしている。 | 同上 |
| <a id="ch02-01612"></a>[ch02-01612](../../../lab/content-phase5-3-a1/data/things.js#L76) | 名 | だれの席でもない いす | thing.oneseat |
| <a id="ch02-01613"></a>[ch02-01613](../../../lab/content-phase5-3-a1/data/things.js#L76) | 説明 | むかしから ここにある。どうして 置いてあるのか、じいちゃんも 知らない。 | 同上 |
| <a id="ch02-01614"></a>[ch02-01614](../../../lab/content-phase5-3-a1/data/things.js#L77) | 名 | 背くらべの 柱 | thing.heightpost |
| <a id="ch02-01615"></a>[ch02-01615](../../../lab/content-phase5-3-a1/data/things.js#L77) | 説明 | 「フィン 六つ」「ティルダ 三つ」……いちばん上に、「じいちゃん（ちぢんだ）」。 | 同上 |
| <a id="ch02-01616"></a>[ch02-01616](../../../lab/content-phase5-3-a1/data/things.js#L74) | 名 | なべ | thing.taggedpot |
| <a id="ch02-01617"></a>[ch02-01617](../../../lab/content-phase5-3-a1/data/things.js#L78) | 説明 | 「なべ」と、ティルダの字の札。ぐつぐつ いっている。 | 同上 |
| <a id="ch02-01618"></a>[ch02-01618](../../../lab/content-phase5-3-a1/data/things.js#L79) | 名 | とけい | thing.wallclock |
| <a id="ch02-01619"></a>[ch02-01619](../../../lab/content-phase5-3-a1/data/things.js#L79) | 説明 | 「とけい」と、ティルダの字の札。ふりこが 止まっている。 | 同上 |
| <a id="ch02-01622"></a>[ch02-01622](../../../lab/content-phase5-3-a1/data/things.js#L82) | 名 | 霜の窓 | thing.frostpane |
| <a id="ch02-01623"></a>[ch02-01623](../../../lab/content-phase5-3-a1/data/things.js#L82) | 説明 | 霜の花が、びっしり。……一つだけ、花ではない かたちが ある。 | 同上 |
| <a id="ch02-01624"></a>[ch02-01624](../../../lab/content-phase5-3-a1/data/things.js#L83) | 名 | ソファの毛布 | thing.laundry |
| <a id="ch02-01625"></a>[ch02-01625](../../../lab/content-phase5-3-a1/data/things.js#L83) | 説明 | ……ゆっくり、上がったり 下がったり している。はしから、髪がひと房。 | 同上 |
| <a id="ch02-01626"></a>[ch02-01626](../../../lab/content-phase5-3-a1/data/things.js#L84) | 名 | 標本の箱 | thing.bonebox |
| <a id="ch02-01627"></a>[ch02-01627](../../../lab/content-phase5-3-a1/data/things.js#L84) | 説明 | 「骨・われもの」。わらを つめた、そっくりな 木箱。 | 同上 |
| <a id="ch02-01628"></a>[ch02-01628](../../../lab/content-phase5-3-a1/data/things.js#L85) | 名 | 凍った 噴水 | thing.icefountain |
| <a id="ch02-01629"></a>[ch02-01629](../../../lab/content-phase5-3-a1/data/things.js#L85) | 説明 | 水しぶきの かたちのまま、凍っている。中に、霜の窓と おなじ字。 | 同上 |
| <a id="ch02-01630"></a>[ch02-01630](../../../lab/content-phase5-3-a1/data/things.js#L86) | 名 | 雪かきの山 | thing.snowheap |
| <a id="ch02-01631"></a>[ch02-01631](../../../lab/content-phase5-3-a1/data/things.js#L86) | 説明 | だれかが かきよせた 雪。道が せまくなっている。 | 同上 |
| <a id="ch02-01632"></a>[ch02-01632](../../../lab/content-phase5-3-a1/data/things.js#L87) | 名 | 雪だるま | thing.snowman |
| <a id="ch02-01633"></a>[ch02-01633](../../../lab/content-phase5-3-a1/data/things.js#L87) | 説明 | 六つと、一つ。どれも、顔が ちがう。 | 同上 |
| <a id="ch02-01634"></a>[ch02-01634](../../../lab/content-phase5-3-a1/data/things.js#L88) | 名 | 広場の 雪の山 | thing.snowwork |
| <a id="ch02-01635"></a>[ch02-01635](../../../lab/content-phase5-3-a1/data/things.js#L88) | 説明 | 雪像くらべの 雪。三つまで 言葉を かけて、作品にする。 | 同上 |
| <a id="ch02-01636"></a>[ch02-01636](../../../lab/content-phase5-3-a1/data/things.js#L89) | 名 | だれも すわらない席 | thing.feastseat |
| <a id="ch02-01637"></a>[ch02-01637](../../../lab/content-phase5-3-a1/data/things.js#L89) | 説明 | いすと、皿と、灯りが 一つ。来られなかった人の席。 | 同上 |
| <a id="ch02-01638"></a>[ch02-01638](../../../lab/content-phase5-3-a1/data/things.js#L90) | 名 | 氷の柱 | thing.icefall |
| <a id="ch02-01639"></a>[ch02-01639](../../../lab/content-phase5-3-a1/data/things.js#L90) | 説明 | 滝が、半分だけ 凍っている。奥に、霜の窓と おなじ字。うらに、だれかが ぬぐった あと。 | 同上 |
| <a id="ch02-01640"></a>[ch02-01640](../../../lab/content-phase5-3-a1/data/things.js#L2) | 名 | うつりもの | thing.reflection |
| <a id="ch02-01641"></a>[ch02-01641](../../../lab/content-phase5-3-a1/data/things.js#L91) | 説明 | うつっている。……けれど、うつっているはずの ものが、どこにも ない。 | 同上 |
| <a id="ch02-01642"></a>[ch02-01642](../../../lab/content-phase5-3-a1/data/things.js#L95) | 名 | 父さん | thing.einar |
| <a id="ch02-01643"></a>[ch02-01643](../../../lab/content-phase5-3-a1/data/things.js#L95) | 説明 | フィンの父。遠い港の 船大工。口より、手が よく動く。 | 同上 |
| <a id="ch02-01644"></a>[ch02-01644](../../../lab/content-phase5-3-a1/data/things.js#L96) | 名 | 母さん | thing.greta |
| <a id="ch02-01645"></a>[ch02-01645](../../../lab/content-phase5-3-a1/data/things.js#L96) | 説明 | フィンの母。船大工。笑いながら 泣く。 | 同上 |
| <a id="ch02-01646"></a>[ch02-01646](../../../lab/content-phase5-3-a1/data/things.js#L69) | 名 | マーレンさん | thing.maren |
| <a id="ch02-01647"></a>[ch02-01647](../../../lab/content-phase5-3-a1/data/things.js#L97) | 説明 | ニルスの母。看護人。手編みの 手袋。 | 同上 |
| <a id="ch02-01648"></a>[ch02-01648](../../../lab/content-phase5-3-a1/data/things.js#L98) | 名 | 影のひと | thing.kagebito |
| <a id="ch02-01649"></a>[ch02-01649](../../../lab/content-phase5-3-a1/data/things.js#L98) | 説明 | 灯りの前に いる、影だけの 女の人。 | 同上 |
| <a id="ch02-01650"></a>[ch02-01650](../../../lab/content-phase5-3-a1/data/things.js#L99) | 名 | かくれんぼ組 | thing.hidekids |
| <a id="ch02-01651"></a>[ch02-01651](../../../lab/content-phase5-3-a1/data/things.js#L99) | 説明 | 一年生の 六人組。いつも いっしょ。 | 同上 |
| <a id="ch02-01652"></a>[ch02-01652](../../../lab/content-phase5-3-a1/data/things.js#L100) | 名 | 子ネコ | thing.kitten |
| <a id="ch02-01653"></a>[ch02-01653](../../../lab/content-phase5-3-a1/data/things.js#L100) | 説明 | ミケの 三匹の だれか。 | 同上 |
| <a id="ch02-01654"></a>[ch02-01654](../../../lab/content-phase5-3-a1/data/places.js#L17) | 場所の名 | 一層　なくしたもの | place.tw1 |
| <a id="ch02-01655"></a>[ch02-01655](../../../lab/content-phase5-3-a1/data/places.js#L20) | 名 | ふくらんだ小石 | place.tw1.granstone |
| <a id="ch02-01656"></a>[ch02-01656](../../../lab/content-phase5-3-a1/data/places.js#L20) | 説明 | 小石のはずなのに、ひと抱え ある。どまんなかに、字が 一つ。 | 同上 |
| <a id="ch02-01657"></a>[ch02-01657](../../../lab/content-phase5-3-a1/data/places.js#L20) | 説明 | 棚を ささえる 石の柱。三百年、びくとも しない。 | place.tw1.terapost |
| <a id="ch02-01658"></a>[ch02-01658](../../../lab/content-phase5-3-a1/data/places.js#L24) | 場所の名 | 二層　言いそびれた言葉 | place.tw2 |
| <a id="ch02-01659"></a>[ch02-01659](../../../lab/content-phase5-3-a1/data/places.js#L27) | 名 | 書庫のあかり | place.tw2.lumilamp |
| <a id="ch02-01660"></a>[ch02-01660](../../../lab/content-phase5-3-a1/data/places.js#L27) | 説明 | 火ではない。光の字が、そのまま ともっている。 | 同上 |
| <a id="ch02-01661"></a>[ch02-01661](../../../lab/content-phase5-3-a1/data/places.js#L27) | 名 | 眠りこけた 影の猫 | place.tw2.tw2cat |
| <a id="ch02-01662"></a>[ch02-01662](../../../lab/content-phase5-3-a1/data/places.js#L27) | 説明 | 影だけの猫。おなかに、字が 一つ。寝息に あわせて ふくらんだり、しぼんだり。 | 同上 |
| <a id="ch02-01663"></a>[ch02-01663](../../../lab/content-phase5-3-a1/data/places.js#L28) | 場所の名 | 三層　歌われなくなった歌 | place.tw3 |
| <a id="ch02-01664"></a>[ch02-01664](../../../lab/content-phase5-3-a1/data/places.js#L30) | 名 | 水おけ | place.tw3.tubwater |
| <a id="ch02-01665"></a>[ch02-01665](../../../lab/content-phase5-3-a1/data/places.js#L30) | 説明 | 鐘の下に置いてある 水おけ。ふちに、水の字が 見える。 | 同上 |
| <a id="ch02-01666"></a>[ch02-01666](../../../lab/content-phase5-3-a1/data/places.js#L32) | 場所の名 | 四層　消えた村 | place.tw4 |
| <a id="ch02-03695"></a>[ch02-03695](../../../lab/content-phase5-3-a1/data/places.js#L33) | 説明 | 窓の金具は開いている。油皿はない。中には小さな食卓。 | place.tw4.house1 |
| <a id="ch02-03696"></a>[ch02-03696](../../../lab/content-phase5-3-a1/data/places.js#L33) | 説明 | 窓の金具は開いている。油皿はない。中には小さな食卓。 | place.tw4.house2 |
| <a id="ch02-03697"></a>[ch02-03697](../../../lab/content-phase5-3-a1/data/places.js#L33) | 説明 | 窓の金具は開いている。油皿はない。中には小さな食卓。 | place.tw4.house3 |
| <a id="ch02-03698"></a>[ch02-03698](../../../lab/content-phase5-3-a1/data/places.js#L33) | 説明 | 窓の金具は開いている。油皿はない。中には小さな食卓。 | place.tw4.house4 |
| <a id="ch02-03699"></a>[ch02-03699](../../../lab/content-phase5-3-a1/data/places.js#L33) | 説明 | 窓の金具は開いている。油皿はない。中には小さな食卓。 | place.tw4.house5 |
| <a id="ch02-03700"></a>[ch02-03700](../../../lab/content-phase5-3-a1/data/places.js#L33) | 説明 | 窓の金具は開いている。油皿はない。中には小さな食卓。 | place.tw4.house6 |
| <a id="ch02-03701"></a>[ch02-03701](../../../lab/content-phase5-3-a1/data/places.js#L33) | 説明 | 窓の金具は開いている。油皿はない。中には小さな食卓。 | place.tw4.house7 |
| <a id="ch02-03702"></a>[ch02-03702](../../../lab/content-phase5-3-a1/data/places.js#L33) | 説明 | 窓の金具は開いている。油皿はない。中には小さな食卓。 | place.tw4.house8 |
| <a id="ch02-03703"></a>[ch02-03703](../../../lab/content-phase5-3-a1/data/places.js#L33) | 説明 | 窓の金具は開いている。油皿はない。中には小さな食卓。 | place.tw4.house9 |
| <a id="ch02-01667"></a>[ch02-01667](../../../lab/content-phase5-3-a1/data/places.js#L34) | 場所の名 | 五層　忘れられた約束 | place.tw5 |
| <a id="ch02-01670"></a>[ch02-01670](../../../lab/content-phase5-3-a1/data/places.js#L37) | 名 | 持ってきたろうそく | place.tw5.fire5 |
| <a id="ch02-01672"></a>[ch02-01672](../../../lab/content-phase5-3-a1/data/places.js#L38) | 場所の名 | 六層　だれも来ない部屋 | place.tw6 |
| <a id="ch02-01673"></a>[ch02-01673](../../../lab/content-phase5-3-a1/data/places.js#L39) | 説明 | 三百年前の薪が、まだ燃えている。 | place.tw6.fire6 |
| <a id="ch02-01668"></a>[ch02-01668](../../../lab/content-phase5-3-a1/data/places.js#L42) | 名 | しるしのない いす | place.tw6.chair7 |
| <a id="ch02-03704"></a>[ch02-03704](../../../lab/content-phase5-3-a1/data/places.js#L42) | 説明 | 高さはほかの六つと同じ。背もたれになにも彫っていない。 | 同上 |
| <a id="ch02-01674"></a>[ch02-01674](../../../lab/content-phase5-3-a1/data/places.js#L44) | 場所の名 | 七層　灯りの窓 | place.tw7 |
| <a id="ch02-04065"></a>[ch02-04065](../../../lab/content-phase5-3-a1/data/places.js#L49) | 説明 | 窓辺の 小さなランタン。真ちゅうの取っ手が、何度も みがかれている。 | place.tw7.towerLamp<br>step&gt;=j7 |
| <a id="ch02-03708"></a>[ch02-03708](../../../lab/content-phase5-3-a1/data/places.js#L50) | 名 | 窓辺のいす | place.tw7.watchChair<br>step&gt;=j7b |
| <a id="ch02-03709"></a>[ch02-03709](../../../lab/content-phase5-3-a1/data/places.js#L50) | 説明 | ニルスが窓辺に寄せたいす。今度もここで話せる。 | 同上 |
| <a id="ch02-01675"></a>[ch02-01675](../../../lab/content-phase5-3-a1/data/places.js#L52) | 場所の名 | 影の踊り場 | place.landing |
| <a id="ch02-03748"></a>[ch02-03748](../../../lab/content-phase5-3-a1/data/places.js#L53) | 説明 | 影に かくれるのが じょうずな けもの。 | place.landing.kage |
| <a id="ch02-01676"></a>[ch02-01676](../../../lab/content-phase5-3-a1/data/places.js#L56) | 場所の名 | みずうみ | place.lake |
| <a id="ch02-01677"></a>[ch02-01677](../../../lab/content-phase5-3-a1/data/places.js#L57) | 名 | 小舟 | place.lake.boat<br>m\_boat |
| <a id="ch02-01678"></a>[ch02-01678](../../../lab/content-phase5-3-a1/data/places.js#L57) | 説明 | 氷の上でも、よく すべる 小舟。これなら、沖まで 行ける。 | 同上 |
| <a id="ch02-03710"></a>[ch02-03710](../../../lab/content-phase5-3-a1/data/places.js#L60) | 場所の名 | ソルベリの西口 | place.west |
| <a id="ch02-03711"></a>[ch02-03711](../../../lab/content-phase5-3-a1/data/places.js#L62) | 名 | オーレのランプ | place.west.handLamp<br>step=e1b&#124;step=j2 |
| <a id="ch02-03712"></a>[ch02-03712](../../../lab/content-phase5-3-a1/data/places.js#L62) | 説明 | 手の中の、小さな光。火は使っていない。 | 同上 |
| <a id="ch02-03713"></a>[ch02-03713](../../../lab/content-phase5-3-a1/data/places.js#L63) | 名 | 西口の街灯 | place.west.westPole |
| <a id="ch02-03714"></a>[ch02-03714](../../../lab/content-phase5-3-a1/data/places.js#L63) | 説明 | 芯が乾けば火がつく。轍を照らせそうだ。 | 同上 |
| <a id="ch02-03715"></a>[ch02-03715](../../../lab/content-phase5-3-a1/data/places.js#L66) | 名 | そりの前の吹きだまり | place.west.roadSnow<br>step=j2&amp;!snowclear |
| <a id="ch02-03716"></a>[ch02-03716](../../../lab/content-phase5-3-a1/data/places.js#L66) | 説明 | そりのすわる所より高い。 | 同上 |
| <a id="ch02-03717"></a>[ch02-03717](../../../lab/content-phase5-3-a1/data/places.js#L67) | 説明 | 荷台に赤い帆布。すぐ先の角で道が二つに分かれている。 | place.west.wintercart<br>step=j2&amp;!passed1 |
| <a id="ch02-03718"></a>[ch02-03718](../../../lab/content-phase5-3-a1/data/places.js#L68) | 説明 | 鈴が二つ。座席は赤い荷車よりずっと低い。 | place.west.sledge<br>step=j2&amp;!passed2 |
| <a id="ch02-01679"></a>[ch02-01679](../../../lab/content-phase5-3-a1/data/things.js#L73) | 場所の名 | フィンの家 | place.home |
| <a id="ch02-03719"></a>[ch02-03719](../../../lab/content-phase5-3-a1/data/places.js#L84) | 名 | ティルダの手紙 | place.lounge.tildaletter<br>step=w1 |
| <a id="ch02-03720"></a>[ch02-03720](../../../lab/content-phase5-3-a1/data/places.js#L84) | 説明 | おとうさんと おかあさん、ことしも とうじに かえってくるって！　にいちゃんの まほう、たのしみだって！ | 同上 |
| <a id="ch02-01680"></a>[ch02-01680](../../../lab/content-phase5-3-a1/data/places.js#L85) | 名 | アクセルの字の紙きれ | place.lounge.memo2<br>step&gt;=m1&amp;!memo2 |
| <a id="ch02-01685"></a>[ch02-01685](../../../lab/content-phase5-3-a1/data/places.js#L94) | 名 | アクセルの字の紙きれ | place.court.memo1<br>step&gt;=m1&amp;!memo1 |
| <a id="ch02-01686"></a>[ch02-01686](../../../lab/content-phase5-3-a1/data/places.js#L95) | 名 | 氷の中の星 | place.court.m\_star<br>!night&amp;knows:mira&amp;!m\_star |
| <a id="ch02-01687"></a>[ch02-01687](../../../lab/content-phase5-3-a1/data/places.js#L96) | 説明 | ほかの六つと、少し離れて立っている。胸に、指で「ニ」。 | place.court.sm7<br>step&gt;w2 |
| <a id="ch02-03744"></a>[ch02-03744](../../../lab/content-phase5-3-a1/data/places.js#L80) | 説明 | 学院の校長先生。ひとりずつ、顔を 見ている。 | place.court.odile<br>step=o1c&#124;step=j3b |
| <a id="ch02-01688"></a>[ch02-01688](../../../lab/content-phase5-3-a1/data/places.js#L104) | 名 | 七つめの「もういいよ」 | place.court.hk7<br>q\_hide&amp;!q\_hide2&amp;!night |
| <a id="ch02-03749"></a>[ch02-03749](../../../lab/content-phase5-3-a1/data/places.js#L104) | 説明 | 影に かくれるのが じょうずな けもの。 | 同上 |
| <a id="ch02-01689"></a>[ch02-01689](../../../lab/content-phase5-3-a1/data/places.js#L106) | 名 | 掲示板 | place.court.noticeboard<br>step&gt;w2 |
| <a id="ch02-01690"></a>[ch02-01690](../../../lab/content-phase5-3-a1/data/places.js#L106) | 説明 | 学院の掲示板。紙が何枚も重なって、はってある。 | 同上 |
| <a id="ch02-03745"></a>[ch02-03745](../../../lab/content-phase5-3-a1/data/places.js#L80) | 説明 | 学院の校長先生。ひとりずつ、顔を 見ている。 | place.hall.odile<br>!step=o1c&amp;!step=j3b&amp;!step=x2 |
| <a id="ch02-01691"></a>[ch02-01691](../../../lab/content-phase5-3-a1/data/places.js#L110) | 名 | アクセルの字の紙きれ | place.hall.memo4<br>step&gt;=m1&amp;!memo4 |
| <a id="ch02-01692"></a>[ch02-01692](../../../lab/content-phase5-3-a1/data/places.js#L110) | 名 | 石の腰かけ | place.hall.coldseat |
| <a id="ch02-01693"></a>[ch02-01693](../../../lab/content-phase5-3-a1/data/places.js#L110) | 説明 | すきま風の通り道。先生たちが、だれもすわりたがらない。 | 同上 |
| <a id="ch02-03828"></a>[ch02-03828](../../../lab/content-phase5-3-a1/data/places.js#L124) | 名 | うすれた 灯りの本 | place.class.pale2<br>step=m1&amp;!stars&amp;paleAsk |
| <a id="ch02-03829"></a>[ch02-03829](../../../lab/content-phase5-3-a1/data/places.js#L124) | 説明 | リブラが 紙を 貼りなおした本。見出しの一字だけ、うすい。さし絵は、ランプ。 | 同上 |
| <a id="ch02-03721"></a>[ch02-03721](../../../lab/content-phase5-3-a1/data/ch2.js#L1) | 名 | 左の星 | place.class.star1<br>step=m1&amp;!stars |
| <a id="ch02-03784"></a>[ch02-03784](../../../lab/content-phase5-3-a1/data/places.js#L125) | 説明 | フィンが あずかった 市の星。留め具のスプーンは 名札と同じ印だ。銀紙の下は、火に弱い 厚紙だ。 | 同上 |
| <a id="ch02-03722"></a>[ch02-03722](../../../lab/content-phase5-3-a1/data/ch2.js#L1) | 名 | 中央の星 | place.class.star2<br>step=m1&amp;!stars |
| <a id="ch02-03785"></a>[ch02-03785](../../../lab/content-phase5-3-a1/data/places.js#L125) | 説明 | フィンが あずかった 市の星。留め具のスプーンは 名札と同じ印だ。銀紙の下は、火に弱い 厚紙だ。 | 同上 |
| <a id="ch02-03723"></a>[ch02-03723](../../../lab/content-phase5-3-a1/data/ch2.js#L1) | 名 | 右の星 | place.class.star3<br>step=m1&amp;!stars |
| <a id="ch02-03786"></a>[ch02-03786](../../../lab/content-phase5-3-a1/data/places.js#L125) | 説明 | フィンが あずかった 市の星。留め具のスプーンは 名札と同じ印だ。銀紙の下は、火に弱い 厚紙だ。 | 同上 |
| <a id="ch02-03724"></a>[ch02-03724](../../../lab/content-phase5-3-a1/data/places.js#L126) | 名 | 実演用の水鉢 | place.class.classbowl<br>step&gt;=m1&amp;stars&amp;!step=x2 |
| <a id="ch02-03725"></a>[ch02-03725](../../../lab/content-phase5-3-a1/data/places.js#L126) | 説明 | こちらはただの水。星の型はもうできている。 | 同上 |
| <a id="ch02-01699"></a>[ch02-01699](../../../lab/content-phase5-3-a1/data/places.js#L129) | 名 | ヨハンナの箱 | place.class.boxj<br>step&gt;=m1&amp;stars&amp;!step=x2 |
| <a id="ch02-01700"></a>[ch02-01700](../../../lab/content-phase5-3-a1/data/places.js#L129) | 名 | フィンへ、と書いた紙 | place.class.memo5<br>memo1&amp;memo2&amp;memo3&amp;memo4&amp;!memo5 |
| <a id="ch02-03746"></a>[ch02-03746](../../../lab/content-phase5-3-a1/data/places.js#L80) | 説明 | 学院の校長先生。ひとりずつ、顔を 見ている。 | place.class.odile<br>step=x2&amp;white\_pupilB |
| <a id="ch02-03747"></a>[ch02-03747](../../../lab/content-phase5-3-a1/data/places.js#L134) | 説明 | 本を なおす 見習い司書。紙の羽を そっと たたんでいる。 | place.library.libra |
| <a id="ch02-01701"></a>[ch02-01701](../../../lab/content-phase5-3-a1/data/places.js#L134) | 名 | 窓の中の 本 | place.library.m\_book<br>knows:mira&amp;!m\_book |
| <a id="ch02-01702"></a>[ch02-01702](../../../lab/content-phase5-3-a1/data/places.js#L135) | 名 | うすれた 水の本 | place.library.pale1<br>q\_libra&amp;!pale1 |
| <a id="ch02-01703"></a>[ch02-01703](../../../lab/content-phase5-3-a1/data/places.js#L135) | 説明 | 「　」の字だけ、うすれて ほとんど 見えない。となりの行は「みず」。 | 同上 |
| <a id="ch02-01704"></a>[ch02-01704](../../../lab/content-phase5-3-a1/data/places.js#L135) | 名 | うすれた 灯りの本 | place.library.pale2<br>q\_libra&amp;!pale2&amp;!step=m1 |
| <a id="ch02-01705"></a>[ch02-01705](../../../lab/content-phase5-3-a1/data/places.js#L135) | 説明 | 見出しの一字が うすい。さし絵は、ランプ。 | 同上 |
| <a id="ch02-01706"></a>[ch02-01706](../../../lab/content-phase5-3-a1/data/places.js#L135) | 名 | うすれた かくれんぼの本 | place.library.pale3<br>q\_libra&amp;!pale3 |
| <a id="ch02-01707"></a>[ch02-01707](../../../lab/content-phase5-3-a1/data/places.js#L135) | 説明 | 見出しの一字が ない。どの本にも、おなじ字が 残っていないという。 | 同上 |
| <a id="ch02-01708"></a>[ch02-01708](../../../lab/content-phase5-3-a1/data/places.js#L136) | 名 | アクセルの字の 紙きれ | place.library.memo3<br>step&gt;=m1&amp;!memo3 |
| <a id="ch02-01709"></a>[ch02-01709](../../../lab/content-phase5-3-a1/data/places.js#L137) | 名 | やせた 苗 | place.greenhouse.seedling |
| <a id="ch02-01710"></a>[ch02-01710](../../../lab/content-phase5-3-a1/data/places.js#L137) | 説明 | ひょろりとした 苗。「ふとれ、ふとれ」と、モグ翁の 札。 | 同上 |
| <a id="ch02-01711"></a>[ch02-01711](../../../lab/content-phase5-3-a1/data/places.js#L139) | 説明 | 一面の 氷。空と、風車が うつっている。……風車の 上の、鳥も。 | place.hill.pond |
| <a id="ch02-01712"></a>[ch02-01712](../../../lab/content-phase5-3-a1/data/places.js#L139) | 名 | 池の中の 風見どり | place.hill.m\_cock<br>knows:mira&amp;!m\_cock |
| <a id="ch02-03726"></a>[ch02-03726](../../../lab/content-phase5-3-a1/data/ch2.js#L1) | 名 | 街灯Ａ | place.town.pole1<br>!step=j3&amp;!step=y1 |
| <a id="ch02-03727"></a>[ch02-03727](../../../lab/content-phase5-3-a1/data/ch2.js#L1) | 名 | 街灯Ｂ | place.town.pole2<br>!step=j3&amp;!step=y1 |
| <a id="ch02-03728"></a>[ch02-03728](../../../lab/content-phase5-3-a1/data/ch2.js#L1) | 名 | 街灯Ｃ | place.town.pole3<br>!step=j3&amp;!step=y1 |
| <a id="ch02-03729"></a>[ch02-03729](../../../lab/content-phase5-3-a1/data/ch2.js#L1) | 名 | 街灯Ｄ | place.town.pole4<br>!step=j3&amp;!step=y1 |
| <a id="ch02-03730"></a>[ch02-03730](../../../lab/content-phase5-3-a1/data/ch2.js#L1) | 名 | 街灯Ｅ | place.town.pole5<br>!step=j3&amp;!step=y1 |
| <a id="ch02-03731"></a>[ch02-03731](../../../lab/content-phase5-3-a1/data/ch2.js#L1) | 名 | 街灯Ｆ | place.town.pole6<br>!step=j3&amp;!step=y1 |
| <a id="ch02-01713"></a>[ch02-01713](../../../lab/content-phase5-3-a1/data/things.js#L100) | 名 | ミケ | place.town.mike<br>!step=j3&amp;!step=y1 |
| <a id="ch02-01714"></a>[ch02-01714](../../../lab/content-phase5-3-a1/data/places.js#L146) | 名 | 窓の中のかご | place.town.m\_bread<br>knows:mira&amp;!m\_bread&amp;!step=j3&amp;!step=y1 |
| <a id="ch02-01715"></a>[ch02-01715](../../../lab/content-phase5-3-a1/data/places.js#L149) | 名 | オーレのはしご | place.town.olad<br>!step=j3&amp;!step=y1 |
| <a id="ch02-01716"></a>[ch02-01716](../../../lab/content-phase5-3-a1/data/places.js#L149) | 説明 | 街灯の火を見るためのはしご。いちばん上に、だれかいる気配。 | 同上 |
| <a id="ch02-01717"></a>[ch02-01717](../../../lab/content-phase5-3-a1/data/places.js#L150) | 名 | 屋根の雪 | place.town.roofsnow<br>!step=j3&amp;!step=y1 |
| <a id="ch02-03732"></a>[ch02-03732](../../../lab/content-phase5-3-a1/data/places.js#L153) | 名 | 小さな星飾り | place.town.giftStar<br>step=j3 |
| <a id="ch02-01718"></a>[ch02-01718](../../../lab/content-phase5-3-a1/data/places.js#L159) | 名 | 紙くず | place.ruin1.papers |
| <a id="ch02-01719"></a>[ch02-01719](../../../lab/content-phase5-3-a1/data/places.js#L159) | 説明 | リブラが いたところの 紙くず。まだ 少し、あたたかい。 | 同上 |

<!-- story:auto:end -->
