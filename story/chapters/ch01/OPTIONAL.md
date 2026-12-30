# 第一章　任意会話・寄り道・読み物

[章の索引](README.md) ・ [本筋](SCRIPT.md) ・ [戦闘と反応](REACTIONS.md) ・ [章末の情報差](END_STATE.md) ・ [抽出点検表](generated/REVIEW.md)

**掲載単位**　依頼の会話、繰り返しの候補、説明の出典を集めた索引。調査が進行に必要な物も含む。表の ID からソースへ移れる。「同上」は直前と同じ箇所・条件。ID のリンク先でなくこの資料を引用する場合は `OPTIONAL.md#ch01-番号` を使う。

## 誰に、いつ話したか

- [話しかけ判定](../../../js/story.js#L1036) は睡眠・石・氷 → 進行専用の会話（[e2](SCRIPT.md#e2)）→ [依頼・個別処理](../../../js/sides.js#L93) → 通常の順。通常は種類ごとに候補を作り、対象 ID ごとの既読回数を候補数で割った余りで選ぶ。条件が変わっても同じ対象のカウンターは引き継ぐ。HV.ph はそのフェーズだけ、HV.at はその時点以降。[段階の定義](../../../js/places.js#L5)。
- [依頼](#quest) は Q の各キー単位。未受注で ask があれば会話後に開始し、すぐ達成判定も行う。進行中と完了後に別台詞があるのはフクロウなど個別分岐がある場合。通常会話に戻る相手に架空の報告台詞を補わない。[完了監視](../../../js/sides.js#L110) は場所・解放・未達成・受注または自己開始等・done を確認。end は完了時の一回。アクセルは出発フェーズ以外で別処理。初回／再度／勝利後の誘い、受諾・辞退、初勝利・再勝利・逃走を区別する。敗北画面は [戦闘](REACTIONS.md#fight)。
- [リブラ再会](#after) は [配置条件](../../../js/places.js#L37) を満たして話しかけたときの巡回。クリア後の他の人物は [通常会話](#talk) 内の free 条件を検索。自由探索の目的文には残数、隠れた相手の討伐状況が反映される。[隠し戦闘](REACTIONS.md#beasts) は kage を参照。

## 読み物と復元

- 手紙は必須イベントのため [祝宴の開封位置](SCRIPT.md#e1) に全文を掲載。石碑は [基本説明](#things) の gravestone、禁書は chainbook、大辞典は dict、影の持ち物は [ニルスの一言](#shade) と同じキーの基本説明を照合する。人物や物の表示は [Y.info](../../../js/play.js#L45) が場所別・状態別に変更する。
- 白いものは WN の12対象、lostText の描写、BACK の専用文を区別。復元ごとに専用文があるとは限らない。大カブと辞典は近くの人物がいると追加台詞。[復元処理](../../../js/sides.js#L116) は影が初めて姿を取り戻したとき、共通文に対象名、続いて説明、種類別のニルスの台詞を表示。6種目の後だけ追加の会話と授与がある。影の中でも本筋の shadow7 はこの6種に含めない。
- なでた台詞は種類ごとの候補と全体の回数で巡回。贈り物の n は実験記録数、w は復元済みの白いものの数。既取得の装備で報酬が変わる箇所は [gifts](../../../js/sides.js#L125) を参照。説明文に現れる HTML や式は生成前の形を残す。

以下は自動生成。条件の補足はこの説明か [照合記録](../../reviews/CH01.md) へ。

<!-- story:auto:start -->

[通常・繰り返し会話](#talk) ・ [依頼・決闘と前後の会話](#quest) ・ [リブラとの再会](#after) ・ [白いものの復元・対象名](#white) ・ [影だけの忘れものへの一言](#shade) ・ [復元の共通文・追加会話・六つの後](#restore) ・ [実験と復元の節目](#gifts) ・ [なでたとき](#pet) ・ [店・宝箱・通知・自由探索のしるべ](#side) ・ [人物・物の基本説明と碑文](#things) ・ [場所別の上書き・白いものの描写](#places) ・ [状態による説明・読解](#inspect) ・ [装備・持ち物](#gear) ・ [言葉の読みと説明](#words) ・ [実験記録](#records)

<a id="talk"></a>

## 通常・繰り返し会話

| ID・出典 | 区分／話者 | 原文・指示 | 呼出箇所・条件 |
|---|---|---|---|
| <a id="ch01-00905"></a>[ch01-00905](../../../js/story.js#L1017) | フィン / fin / think | （……自分と 話しても しかたないか） | fin |
| <a id="ch01-00906"></a>[ch01-00906](../../../js/story.js#L1018) | ロッタ / lotta / laugh | 朗読係、二回目やったよ！ みんな、しーんとして 聞いてた！ ……寝てたのは オーケだけ！ | lotta<br>HV.at('free') |
| <a id="ch01-00907"></a>[ch01-00907](../../../js/story.js#L1018) | ロッタ / lotta / think | 「イグ」しか言えないの、もう はずかしくないんだ。だって わたし、ぜんぶ 知ってるもん。 | 同上 |
| <a id="ch01-00908"></a>[ch01-00908](../../../js/story.js#L1018) | ロッタ / lotta / happy | ねえ、いろんなものに「ルフ」したら、いくつまで 浮くかな？ | 同上 |
| <a id="ch01-00909"></a>[ch01-00909](../../../js/story.js#L1018) | ロッタ / lotta / brave | こわいけど、こわいって言うと もっとこわいから、おなかすいたって 言うことにした。……おなかすいた！ | lotta<br>!(HV.at('free')) / HV.at('depart') |
| <a id="ch01-00910"></a>[ch01-00910](../../../js/story.js#L1018) | ロッタ / lotta / smile | 字は フィン。耳は わたし。手は ニルス。……さいきょうじゃない？ | 同上 |
| <a id="ch01-00911"></a>[ch01-00911](../../../js/story.js#L1018) | ロッタ / lotta / shy | ……読めないこと、言っちゃった。へへ。すっきりした。 | lotta<br>!(HV.at('free')) / !(HV.at('depart')) / HV.at('lounge') |
| <a id="ch01-00912"></a>[ch01-00912](../../../js/story.js#L1018) | ロッタ / lotta / smile | ニルスの名前、あしたの朝 さけぶからね！ | 同上 |
| <a id="ch01-00913"></a>[ch01-00913](../../../js/story.js#L1018) | ロッタ / lotta / laugh | ハンマーは、うらぎらない！ | lotta<br>!(HV.at('free')) / !(HV.at('depart')) / !(HV.at('lounge')) |
| <a id="ch01-00914"></a>[ch01-00914](../../../js/story.js#L1018) | ロッタ / lotta / smile | モルテン先生の声って、おぼえやすいんだ。一回聞いたら ぜったい わすれないの、わたし。 | 同上 |
| <a id="ch01-00915"></a>[ch01-00915](../../../js/story.js#L1018) | ロッタ / lotta / happy | わたしに かけても いいよ！ なんでも！ 火でも！ | 同上 |
| <a id="ch01-00916"></a>[ch01-00916](../../../js/story.js#L1019) | ニルス / nils / smile | ……けさ、母さんから 手紙が来た。名札のことは、なにも 書いてなかった。……書くのを、わすれたんだって。わすれなかったから。 | nils<br>HV.at('free') |
| <a id="ch01-00917"></a>[ch01-00917](../../../js/story.js#L1019) | ニルス / nils / calm | あの塔の窓、夜になると まだ ともるんだ。……よばれてる 気がする。 | 同上 |
| <a id="ch01-00918"></a>[ch01-00918](../../../js/story.js#L1019) | ニルス / nils / think | ……ぼくの『ニル』、裏がえしたら どうなるのかな。……まだ、いいや。もうすこし、このままで。 | 同上 |
| <a id="ch01-00919"></a>[ch01-00919](../../../js/story.js#L1019) | ニルス / nils / calm | ……ぼくの札、読んで。 | nils<br>!(HV.at('free')) / HV.at('dusk') |
| <a id="ch01-00920"></a>[ch01-00920](../../../js/story.js#L1019) | ニルス / nils / calm | ……敵にも、わすれられるんだ。便利だよ。……ちょっとだけ、さびしいけど。 | nils<br>!(HV.at('free')) / !(HV.at('dusk')) / HV.at('depart') |
| <a id="ch01-00921"></a>[ch01-00921](../../../js/story.js#L1019) | ニルス / nils / smile | 毎朝 さけばれるの、思ったより……わるくない。 | 同上 |
| <a id="ch01-00922"></a>[ch01-00922](../../../js/story.js#L1019) | ニルス / nils / calm | ……うん。さっきから いるよ。 | nils<br>!(HV.at('free')) / !(HV.at('dusk')) / !(HV.at('depart')) |
| <a id="ch01-00923"></a>[ch01-00923](../../../js/story.js#L1019) | ニルス / nils / think | ……札に、読めない字？ ……ふうん。 | 同上 |
| <a id="ch01-00924"></a>[ch01-00924](../../../js/story.js#L1019) | ニルス / nils / smile | ……話しかけられるの、きょう 二回目だ。わるくない日。 | 同上 |
| <a id="ch01-00925"></a>[ch01-00925](../../../js/story.js#L1020) | モルテン先生 / morten / happy | 食べているかね！ パンは 飲みものだよ。 | morten<br>HV.ph('feast') |
| <a id="ch01-00926"></a>[ch01-00926](../../../js/story.js#L1020) | モルテン先生 / morten / think | リブラに「頼んだ」のが 六人……。ふむ。この学院で 六人といえば……いや、まさかな。 | 同上 |
| <a id="ch01-00927"></a>[ch01-00927](../../../js/story.js#L1020) | モルテン先生 / morten / smile | 塔が ひとつ ふえた朝、校長は なにも 言わなかった。……ただ、数えるのを やめたんだ。 | morten<br>!(HV.ph('feast')) / HV.at('free') |
| <a id="ch01-00928"></a>[ch01-00928](../../../js/story.js#L1020) | モルテン先生 / morten / happy | じっけん記録は どこまで うまったかな。「言葉がない」ものほど、組み立てがいが ある。 | 同上 |
| <a id="ch01-00929"></a>[ch01-00929](../../../js/story.js#L1020) | モルテン先生 / morten / happy | もぐもぐ……質問かね？ | morten<br>!(HV.ph('feast')) / !(HV.at('free')) |
| <a id="ch01-00930"></a>[ch01-00930](../../../js/story.js#L1020) | モルテン先生 / morten / think | 「なぜ効かないか」を 考えるのは、「どうすれば効くか」を 考えるのと おなじことだよ。 | 同上 |
| <a id="ch01-00931"></a>[ch01-00931](../../../js/story.js#L1020) | モルテン先生 / morten / smile | 「どれを」に なにも 言わなければ、「なにもかも」だ。……先生にも かかるからね。先に 言っておくよ。 | 同上 |
| <a id="ch01-00932"></a>[ch01-00932](../../../js/story.js#L1021) | ブリュン先生 / brun / normal | 相手の 頭の上を見な。つぎに なにを するか、書いてある。 | brun |
| <a id="ch01-00933"></a>[ch01-00933](../../../js/story.js#L1021) | ブリュン先生 / brun / smug | 声が切れたら「息をつく」。身がまえるから、痛みも すこし へる。ただし、つづけると 身がまえる ひまが ないぞ。 | 同上 |
| <a id="ch01-00934"></a>[ch01-00934](../../../js/story.js#L1021) | ブリュン先生 / brun / calm | まわりの石や 水たまりも、おまえの 味方だよ。飛ばしな。焼きな。凍らせな。 | 同上 |
| <a id="ch01-00935"></a>[ch01-00935](../../../js/story.js#L1022) | オーディル校長 / odile / sad | ……わたしの 祖父の、そのまた祖父から 言いつけられていた。「塔は六つと、毎日 数えよ」と。……なぜかは、だれも 知らんのだ。 | odile<br>HV.at('free') |
| <a id="ch01-00936"></a>[ch01-00936](../../../js/story.js#L1022) | オーディル校長 / odile / calm | ……もう、数えるのは やめた。……かわりに、こんどは おぼえておくことにするよ。 | 同上 |
| <a id="ch01-00937"></a>[ch01-00937](../../../js/story.js#L1022) | オーディル校長 / odile / smile | スープは、おかわりが ある。六杯までにしなさい。 | odile<br>!(HV.at('free')) / HV.ph('feast') |
| <a id="ch01-00938"></a>[ch01-00938](../../../js/story.js#L1022) | オーディル校長 / odile / calm | 一、二、三、四、五、六。よろしい。 | odile<br>!(HV.at('free')) / !(HV.ph('feast')) |
| <a id="ch01-00939"></a>[ch01-00939](../../../js/story.js#L1022) | オーディル校長 / odile / normal | 廊下を 走るときは、曲がり角を 数えなさい。 | 同上 |
| <a id="ch01-00940"></a>[ch01-00940](../../../js/story.js#L1023) | ヘーゲル司書 / hegel / wow | 目録の 白いページに……線が 一本、出てきたのです。まだ、読めませんが。 | hegel<br>HV.at('free') |
| <a id="ch01-00941"></a>[ch01-00941](../../../js/story.js#L1023) | ヘーゲル司書 / hegel / calm | ……しーっ。本が、すこしずつ 目をさましています。 | 同上 |
| <a id="ch01-02407"></a>[ch01-02407](../../../js/story.js#L1024) | ヘーゲル司書 / hegel / smile | 大辞典の「〜でない もの」、二千項目。……ひとつずつ、おかえりと 言っているところです。 | hegel<br>!(HV.at('free')) / HV.at('greenhouse') / HV.S.white.dict |
| <a id="ch01-00942"></a>[ch01-00942](../../../js/story.js#L1025) | ヘーゲル司書 / hegel / calm | 大辞典は 白いままです。……ひとつだけ、ぬけた言葉が あるはずなのですが。 | hegel<br>!(HV.at('free')) / HV.at('greenhouse') / !(HV.S.white.dict) |
| <a id="ch01-00943"></a>[ch01-00943](../../../js/story.js#L1026) | ヘーゲル司書 / hegel / think | くさりで しばられた あの本ですか。わたくしの 前任の、その前任のころから 眠っています。……起こしても、責任は もちませんよ。 | hegel<br>!(HV.at('free')) / HV.at('greenhouse') |
| <a id="ch01-00944"></a>[ch01-00944](../../../js/story.js#L1027) | ヘーゲル司書 / hegel / calm | ………………しーっ。 | hegel<br>!(HV.at('free')) / !(HV.at('greenhouse')) |
| <a id="ch01-00945"></a>[ch01-00945](../../../js/story.js#L1028) | モグ翁 / mogo / laugh | 大カブさまが もどって、毎晩 スープじゃ！ ……食うとらん、食うとらん。葉っぱだけじゃ。 | mogo<br>HV.S.white.bigkabu |
| <a id="ch01-00946"></a>[ch01-00946](../../../js/story.js#L1028) | モグ翁 / mogo / sad | 大カブさまはな、見上げるほど……ほれ、なんというか……「大き」……うう、出てこん。 | mogo<br>!(HV.S.white.bigkabu) |
| <a id="ch01-00947"></a>[ch01-00947](../../../js/story.js#L1028) | モグ翁 / mogo / smile | 一本の世話は 手で。畑の世話は 言葉で。じゃ。 | 同上 |
| <a id="ch01-00948"></a>[ch01-00948](../../../js/story.js#L1029) | アクセル / axel / smug | ふん。前髪に 注目したまえ。 | axel |
| <a id="ch01-00949"></a>[ch01-00949](../../../js/story.js#L1030) | 同級生のリヴ / pupilA / happy | さっきの火、見た？ 校長先生、まばたきも しなかった！ | pupilA |
| <a id="ch01-00950"></a>[ch01-00950](../../../js/story.js#L1030) | 同級生のオーケ / pupilB / sleepy | 自分の名前、わすれかけてさ……。もう、うでに書いて 寝てる。オーケ。 | pupilB<br>HV.at('free') |
| <a id="ch01-00951"></a>[ch01-00951](../../../js/story.js#L1030) | 同級生のオーケ / pupilB / sleepy | ……ふぁ。おれの家の言葉？ 『ソム』。……言うと、自分が 寝ちゃうんだ。 | pupilB<br>!(HV.at('free')) |
| <a id="ch01-00952"></a>[ch01-00952](../../../js/story.js#L1030) | 同級生のシグネ / pupilC / smug | あの石の獅子、三百年 あのままなんですって。……ときどき 寝息が 聞こえるって うわさよ。 | pupilC |
| <a id="ch01-00953"></a>[ch01-00953](../../../js/story.js#L1030) | 同級生のシグネ / pupilC / smile | ケープの すそは、二センチ 短くするのが 今年ふうよ。 | 同上 |
| <a id="ch01-00954"></a>[ch01-00954](../../../js/story.js#L1031) | ヨルンじいちゃん / yorn / happy | おお、フィン！ ……ほれ、これ。スプーン。スプーンじゃ。ほっほっほ！ | yorn<br>HV.at('free') |
| <a id="ch01-00955"></a>[ch01-00955](../../../js/story.js#L1031) | ヨルンじいちゃん / yorn / smile | まだ、うちの家の言葉は 出てこんのう。……さがしとるのか。そうか。急がんでええ。わしは、待つのは 得意じゃ。 | 同上 |
| <a id="ch01-00956"></a>[ch01-00956](../../../js/story.js#L1031) | ヨルンじいちゃん / yorn / smile | きょうは ええ天気じゃ。……これは、言える。 | yorn<br>!(HV.at('free')) |
| <a id="ch01-00957"></a>[ch01-00957](../../../js/story.js#L1032) | ティルダ / tilda / happy | おにいちゃん、「ルフ」して！ 「ルフ」！ 村じゅう、また やって！ | tilda<br>HV.at('free') |
| <a id="ch01-00958"></a>[ch01-00958](../../../js/story.js#L1032) | ティルダ / tilda / laugh | ひも、ちゃんと つけてる？ みせて！ ……よし！ | 同上 |
| <a id="ch01-00959"></a>[ch01-00959](../../../js/story.js#L1032) | ティルダ / tilda / happy | おにいちゃん、あれ なんて書いてあるの？ | tilda<br>!(HV.at('free')) |
| <a id="ch01-00960"></a>[ch01-00960](../../../js/story.js#L1033) | 粉ひきのインガ / inga / laugh | 聞こえるかい、この音！ ごうん、ごうん！ これがなきゃ、朝が 来ないよ！ | inga<br>HV.S.white.windmill |
| <a id="ch01-00961"></a>[ch01-00961](../../../js/story.js#L1033) | 粉ひきのインガ / inga / sad | 風車の言葉……毎朝 言ってたのにねえ。「まわ……」うう。もどせたら、うちの とっておきを あげるんだけど。 | inga<br>!(HV.S.white.windmill) / HV.S.white.pond |
| <a id="ch01-00962"></a>[ch01-00962](../../../js/story.js#L1033) | 粉ひきのインガ / inga / cry | カエルも 気の毒でねえ。肌が ひびわれちまって。 | inga<br>!(HV.S.white.windmill) / !(HV.S.white.pond) |
| <a id="ch01-00963"></a>[ch01-00963](../../../js/story.js#L1034) | バルドルおじさん / uncle / laugh | わはは！ 炉が もえてりゃ、なんでも なおる！ | uncle |
| <a id="ch01-00964"></a>[ch01-00964](../../../js/story.js#L1034) | バルドルおじさん / uncle / happy | ロッタはな、字は にがてだが、うちの じいさまの歌を ぜんぶ 歌えるんだ。三百番まで あるやつを。 | 同上 |
| <a id="ch01-00965"></a>[ch01-00965](../../../js/story.js#L1035) | ボルグ / borg / shy | ……いらっしゃい……（とても ちいさい声） | borg |
| <a id="ch01-00966"></a>[ch01-00966](../../../js/story.js#L1035) | ボルグ / borg / smile | ……おばあちゃんが……苔で……編んでくれたの……ローブ……売りもの…… | 同上 |
| <a id="ch01-00967"></a>[ch01-00967](../../../js/story.js#L1036) | パン屋のハンネ / hanne / laugh | ふっくら！ 見てちょうだい、この ふっくら！ 町いちばんよ！ | hanne<br>HV.S.side.dough === 2 |
| <a id="ch01-00968"></a>[ch01-00968](../../../js/story.js#L1036) | パン屋のハンネ / hanne / sad | 家の言葉が 出てこなくて、生地が ぺたんこなの。「ふく……ふくら……」って、ここまで 来てるのに！ | hanne<br>!(HV.S.side.dough === 2) |
| <a id="ch01-00969"></a>[ch01-00969](../../../js/story.js#L1037) | ペッテル / petter / laugh | すっげー！ いま、あの雲より 高い！ | petter<br>HV.S.side.kite === 2 |
| <a id="ch01-00970"></a>[ch01-00970](../../../js/story.js#L1037) | ペッテル / petter / cry | おれの凧……。屋根に ひっかかって、とれないんだ。風が、ふいに 止んじゃってさ。 | petter<br>!(HV.S.side.kite === 2) |
| <a id="ch01-00971"></a>[ch01-00971](../../../js/story.js#L1038) | 点灯夫のオーレ / lamper / happy | 見たまえ、六つとも ともっている。こういう晩は、だれも 道に まよわない。 | lamper<br>HV.S.side.lamps === 2 |
| <a id="ch01-00972"></a>[ch01-00972](../../../js/story.js#L1038) | 点灯夫のオーレ / lamper / sad | 点灯夫の オーレだ。……面目ない。火の言葉が 出てこんのだ。六つの街灯が、もう 二晩 暗いまま。子どもたちが、夜道を こわがってね。 | lamper<br>!(HV.S.side.lamps === 2) |
| <a id="ch01-00973"></a>[ch01-00973](../../../js/story.js#L1040) | 地の文 | ぷいっ、と そっぽを向いた。……でも、逃げない。 | PALTALK.usagi |
| <a id="ch01-00974"></a>[ch01-00974](../../../js/story.js#L1040) | 地の文 | けろ〜ん♪ | PALTALK.kaeru |
| <a id="ch01-00975"></a>[ch01-00975](../../../js/story.js#L1041) | 吹き出し<br>e | ……すう……すう…… | ST.talk<br>e.s.sleep |
| <a id="ch01-00976"></a>[ch01-00976](../../../js/story.js#L1041) | 吹き出し<br>e | …………（石なので、しゃべれない） | ST.talk<br>!(e.s.sleep) / e.s.stone |
| <a id="ch01-00977"></a>[ch01-00977](../../../js/story.js#L1041) | 吹き出し<br>e | …………（かちこちだ） | ST.talk<br>!(e.s.sleep) / !(e.s.stone) / e.s.ice |
| <a id="ch01-00978"></a>[ch01-00978](../../../js/story.js#L1041) | 地の文 | ……。 | ST.talk<br>!(e.s.sleep) / !(e.s.stone) / !(e.s.ice) / !(st.talk &amp;&amp; st.talk\[id\] &amp;&amp; (!st.at &#124;&#124; st.at === W.place)) / !(await HV.sides.talk(e)) / !(TALK\[e.kind\]) / !(PALTALK\[e.kind\]) |

<a id="quest"></a>

## 依頼・決闘と前後の会話

| ID・出典 | 区分／話者 | 原文・指示 | 呼出箇所・条件 |
|---|---|---|---|
| <a id="ch01-00982"></a>[ch01-00982](../../../js/sides.js#L11) | 名称 | 六つの街灯 | Q / lamps.name<br>at='town' / who='lamper' / open=() =&gt; 1 |
| <a id="ch01-00983"></a>[ch01-00983](../../../js/sides.js#L11) | 説明 | 町の街灯を、六つとも ともしてほしい。（点灯夫のオーレ） | Q / lamps.t<br>at='town' / who='lamper' / open=() =&gt; 1 |
| <a id="ch01-00984"></a>[ch01-00984](../../../js/sides.js#L13) | 点灯夫のオーレ / lamper / sad | 点灯夫の オーレだ。……面目ない。火の言葉が、出てこんのだ。 | Q / lamps.ask<br>at='town' / who='lamper' / open=() =&gt; 1 |
| <a id="ch01-00985"></a>[ch01-00985](../../../js/sides.js#L14) | 点灯夫のオーレ / lamper / worry | 六つの街灯が、もう 二晩 暗いまま。子どもたちが 夜道を こわがってね。……ともして くれんか。火でも、光でもいい。 | 同上 |
| <a id="ch01-00986"></a>[ch01-00986](../../../js/sides.js#L15) | フィン / fin / think | （六つ……。ひとつずつ？ それとも、街灯だけを うまく言いあらわせるかな） | 同上 |
| <a id="ch01-00987"></a>[ch01-00987](../../../js/sides.js#L18) | 点灯夫のオーレ / lamper / wow | おお……！ 六つ、六つとも！ | Q / lamps.end<br>at='town' / who='lamper' / open=() =&gt; 1 / done=() =&gt; \[1, 2, 3, 4, 5, 6\].every(i =&gt; { const e = g('pole' + i); return e &amp;&amp; (e.s.fire &#124;&#124; e.s.light); }) |
| <a id="ch01-00988"></a>[ch01-00988](../../../js/sides.js#L19) | ペッテル / petter / happy | わあ、明るい！ これで おつかいに 行ける！ | 同上 |
| <a id="ch01-00989"></a>[ch01-00989](../../../js/sides.js#L20) | 点灯夫のオーレ / lamper / happy | ありがとうよ。灯りというのはな、だれかの「帰ってこい」なんだ。……これは、ほんの お礼だ。 | 同上 |
| <a id="ch01-00990"></a>[ch01-00990](../../../js/sides.js#L21) | 名称 | 屋根の凧 | Q / kite.name<br>at='town' / who='petter' / open=() =&gt; 1 |
| <a id="ch01-00991"></a>[ch01-00991](../../../js/sides.js#L21) | 説明 | 屋根に ひっかかった凧を とってほしい。（ペッテル） | Q / kite.t<br>at='town' / who='petter' / open=() =&gt; 1 |
| <a id="ch01-00992"></a>[ch01-00992](../../../js/sides.js#L23) | ペッテル / petter / cry | おれの凧……。屋根に ひっかかって、とれないんだ。 | Q / kite.ask<br>at='town' / who='petter' / open=() =&gt; 1 |
| <a id="ch01-00993"></a>[ch01-00993](../../../js/sides.js#L24) | ペッテル / petter / sad | 風が 急に やんじゃって、すとんって。兄ちゃんに 作ってもらった、さいごの 凧なのに。 | 同上 |
| <a id="ch01-00994"></a>[ch01-00994](../../../js/sides.js#L27) | ペッテル / petter / laugh | とんだ！ とんだーーー！！ | Q / kite.end<br>at='town' / who='petter' / open=() =&gt; 1 / done=() =&gt; { const e = g('roofkite'); return e &amp;&amp; (e.s.up &#124;&#124; Math.abs(e.x - e.d.x) &gt; 60 &#124;&#124; Math.abs(e.y - e.d.y) &gt; 60); } |
| <a id="ch01-00995"></a>[ch01-00995](../../../js/sides.js#L28) | ペッテル / petter / happy | ありがと！ これ、おれの 宝もの。きらきらして、投げると すっげー まぶしいんだ！ | 同上 |
| <a id="ch01-00996"></a>[ch01-00996](../../../js/sides.js#L29) | 指示 | @item kona 2 | 同上 |
| <a id="ch01-00997"></a>[ch01-00997](../../../js/sides.js#L30) | 名称 | ぺたんこの生地 | Q / dough.name<br>at='town' / who='hanne' / open=() =&gt; 1 |
| <a id="ch01-00998"></a>[ch01-00998](../../../js/sides.js#L30) | 説明 | パンの生地を ふくらませてほしい。（パン屋のハンネ） | Q / dough.t<br>at='town' / who='hanne' / open=() =&gt; 1 |
| <a id="ch01-00999"></a>[ch01-00999](../../../js/sides.js#L32) | パン屋のハンネ / hanne / sad | 家の言葉が 出てこなくて、生地が ずっと ぺたんこなの。 | Q / dough.ask<br>at='town' / who='hanne' / open=() =&gt; 1 |
| <a id="ch01-01000"></a>[ch01-01000](../../../js/sides.js#L33) | パン屋のハンネ / hanne / worry | 「ふく……ふくら……」って、ここまで 来てるのに！ このままじゃ、明日の パンが せんべいだわ。 | 同上 |
| <a id="ch01-01001"></a>[ch01-01001](../../../js/sides.js#L34) | フィン / fin / think | （「ふくらめ」は 知らないけど……。にた言葉なら、あるかな） | 同上 |
| <a id="ch01-01002"></a>[ch01-01002](../../../js/sides.js#L37) | パン屋のハンネ / hanne / wow | まあ、まあ、まあ！ ふくらんだ！ ふっくら！ | Q / dough.end<br>at='town' / who='hanne' / open=() =&gt; 1 / done=() =&gt; { const e = g('dough'); return e &amp;&amp; (e.size &gt; e.size0 &#124;&#124; e.s.up &amp;&amp; e.s.fire); } |
| <a id="ch01-01003"></a>[ch01-01003](../../../js/sides.js#L38) | パン屋のハンネ / hanne / laugh | 「ふくらめ」じゃなくても、いいのね！ ありがとう、焼きたて 持っていって！ | 同上 |
| <a id="ch01-01004"></a>[ch01-01004](../../../js/sides.js#L39) | 指示 | @item pan 3 | 同上 |
| <a id="ch01-01005"></a>[ch01-01005](../../../js/sides.js#L40) | 名称 | 止まった風車 | Q / windmill.name<br>at='hill' / who='inga' / open=() =&gt; HV.S.white.pond |
| <a id="ch01-01006"></a>[ch01-01006](../../../js/sides.js#L40) | 説明 | 白くなった風車に、ぬけた言葉を もどしてほしい。（粉ひきのインガ） | Q / windmill.t<br>at='hill' / who='inga' / open=() =&gt; HV.S.white.pond |
| <a id="ch01-01007"></a>[ch01-01007](../../../js/sides.js#L42) | 粉ひきのインガ / inga / sad | 風車の言葉……毎朝 言ってたのにねえ。「まわ……」うう、出てこない。 | Q / windmill.ask<br>at='hill' / who='inga' / open=() =&gt; HV.S.white.pond |
| <a id="ch01-01008"></a>[ch01-01008](../../../js/sides.js#L43) | 粉ひきのインガ / inga / worry | 日がな一日、休まず まわってたんだよ。……もどせたら、うちの とっておきを あげるよ。 | 同上 |
| <a id="ch01-01009"></a>[ch01-01009](../../../js/sides.js#L46) | 地の文 | ごうん。……ごうん、ごうん。<br>丘いっぱいに、粉をひく音が ひびきだした。 | Q / windmill.end<br>at='hill' / who='inga' / open=() =&gt; HV.S.white.pond / done=() =&gt; HV.S.white.windmill |
| <a id="ch01-01010"></a>[ch01-01010](../../../js/sides.js#L47) | 粉ひきのインガ / inga / cry | まわった……！ 『ヴェル』！ 『ヴェル』！ ああ、言える、言えるよ！ | 同上 |
| <a id="ch01-01011"></a>[ch01-01011](../../../js/sides.js#L48) | 粉ひきのインガ / inga / laugh | はい、とっておき！ 風車の羽根布で 編んだ マフラーさ。長いだろ？ 息も 長くなるよ！ | 同上 |
| <a id="ch01-01012"></a>[ch01-01012](../../../js/sides.js#L49) | 指示 | @give muffler | 同上 |
| <a id="ch01-01013"></a>[ch01-01013](../../../js/sides.js#L50) | 名称 | 石の獅子の 寝言 | Q / lion.name<br>at='court' / open=() =&gt; HV.at('class1') / self=1 |
| <a id="ch01-01014"></a>[ch01-01014](../../../js/sides.js#L50) | 説明 | 中庭の 石の獅子は、石のまま 眠っている。……起こしたら、どうなるだろう。 | Q / lion.t<br>at='court' / open=() =&gt; HV.at('class1') / self=1 |
| <a id="ch01-01015"></a>[ch01-01015](../../../js/sides.js#L53) | 石の獅子 / lion / happy | …………ふわあああ。……む。なんだ、朝か。 | Q / lion.end<br>at='court' / open=() =&gt; HV.at('class1') / self=1 / done=() =&gt; { const e = g('lion'); return e &amp;&amp; !e.s.sleep; } |
| <a id="ch01-01016"></a>[ch01-01016](../../../js/sides.js#L54) | ロッタ / lotta / wow | しゃ、しゃべったーーー！ | 同上 |
| <a id="ch01-01017"></a>[ch01-01017](../../../js/sides.js#L55) | 石の獅子 / lion / calm | 門番だ。しゃべるとも。……さて、鐘は いくつ鳴った？ 六つか、七つか。 | 同上 |
| <a id="ch01-01018"></a>[ch01-01018](../../../js/sides.js#L56) | フィン / fin / normal | 六つ、ですけど。 | 同上 |
| <a id="ch01-01019"></a>[ch01-01019](../../../js/sides.js#L57) | 石の獅子 / lion / think | 六つ？ ……妙だな。わしが 眠るまえは、たしかに……いや。わしが まだ、夢を 見ているのかもしれん。 | 同上 |
| <a id="ch01-01020"></a>[ch01-01020](../../../js/sides.js#L58) | 石の獅子 / lion / happy | 起こしてくれた礼に、たてがみを ひとふさ やろう。どうどうと していたい ときに、にぎるがいい。 | 同上 |
| <a id="ch01-01021"></a>[ch01-01021](../../../js/sides.js#L59) | 指示 | @give tategami | 同上 |
| <a id="ch01-01022"></a>[ch01-01022](../../../js/sides.js#L60) | 名称 | よくできた石像 | Q / stonecat.name<br>at='town' / open=() =&gt; HV.at('town') / self=1 |
| <a id="ch01-01023"></a>[ch01-01023](../../../js/sides.js#L60) | 説明 | 町に、やけに よくできた ネコの石像が ある。……彫ったのだろうか？ | Q / stonecat.t<br>at='town' / open=() =&gt; HV.at('town') / self=1 |
| <a id="ch01-01024"></a>[ch01-01024](../../../js/sides.js#L63) | 地の文 | 「にゃっ」<br>石像は、ぶるぶるっと 石のかけらを ふりはらった。 | Q / stonecat.end<br>at='town' / open=() =&gt; HV.at('town') / self=1 / done=() =&gt; { const e = g('stonecat'); return e &amp;&amp; !e.s.stone; } |
| <a id="ch01-01025"></a>[ch01-01025](../../../js/sides.js#L64) | ボルグ / borg / cry | ……ミケ……！ ……ミケだ……！ ……谷で……岩に まねっこ してから……もどれなく なってたの…… | 同上 |
| <a id="ch01-01026"></a>[ch01-01026](../../../js/sides.js#L65) | フィン / fin / wow | ボルグさんの ネコだったんだ！ | 同上 |
| <a id="ch01-01027"></a>[ch01-01027](../../../js/sides.js#L66) | ボルグ / borg / smile | ……ありがと……。……お店……ちょっと……おまけする…… | 同上 |
| <a id="ch01-01028"></a>[ch01-01028](../../../js/sides.js#L67) | 名称 | 眠る禁書 | Q / chainbook.name<br>at='library' / open=() =&gt; HV.at('library') / self=1 |
| <a id="ch01-01029"></a>[ch01-01029](../../../js/sides.js#L67) | 説明 | 図書館の すみで、くさりに しばられた本が 眠っている。 | Q / chainbook.t<br>at='library' / open=() =&gt; HV.at('library') / self=1 |
| <a id="ch01-01030"></a>[ch01-01030](../../../js/sides.js#L70) | 地の文 | くさりが じゃらりと 鳴って、本が 大きな あくびをした。 | Q / chainbook.end<br>at='library' / open=() =&gt; HV.at('library') / self=1 / done=() =&gt; { const e = g('chainbook'); return e &amp;&amp; !e.s.sleep; } |
| <a id="ch01-01031"></a>[ch01-01031](../../../js/sides.js#L71) | 眠る禁書 / chainbook / calm | …………だれだ。わしを 起こしたのは。……こどもか。こどもは、すきだ。落書きを するからな。 | 同上 |
| <a id="ch01-01032"></a>[ch01-01032](../../../js/sides.js#L72) | ヘーゲル司書 / hegel / wow | お、起き……！ し、しーっ！ しーーーっ！ | 同上 |
| <a id="ch01-01033"></a>[ch01-01033](../../../js/sides.js#L73) | 眠る禁書 / chainbook / calm | 禁書と 呼ばれてはいるが、書いてあるのは ひとことだけだ。……【いのち】の字。 | 同上 |
| <a id="ch01-01034"></a>[ch01-01034](../../../js/sides.js#L74) | 眠る禁書 / chainbook / calm | 見えなかった だろう？ だれの札にも、はじめから 書いてある。……知りたいなら、息をするものを 三つ、見てくるがいい。 | 同上 |
| <a id="ch01-01035"></a>[ch01-01035](../../../js/sides.js#L75) | 眠る禁書 / chainbook / calm | ひとつだけ、忠告だ。……その言葉には、『ノン』が きかない相手が いる。 | 同上 |
| <a id="ch01-01036"></a>[ch01-01036](../../../js/sides.js#L76) | ニルス / nils / calm | ……どんな相手？ | 同上 |
| <a id="ch01-01037"></a>[ch01-01037](../../../js/sides.js#L77) | 眠る禁書 / chainbook / calm | 生まれてきた、すべてだ。 | 同上 |
| <a id="ch01-01038"></a>[ch01-01038](../../../js/sides.js#L78) | 名称 | フクロウの 寝不足 | Q / owl.name<br>at='forest' / who='owl' / open=() =&gt; 1 |
| <a id="ch01-01039"></a>[ch01-01039](../../../js/sides.js#L78) | 説明 | ヒカリダケが まぶしくて、フクロウの夜が 来ない。（森のフクロウ） | Q / owl.t<br>at='forest' / who='owl' / open=() =&gt; 1 |
| <a id="ch01-01040"></a>[ch01-01040](../../../js/sides.js#L80) | フクロウ / owl / mad | ほう。……まぶしい。……ほう。……まぶしい。 | Q / owl.ask<br>at='forest' / who='owl' / open=() =&gt; 1 |
| <a id="ch01-01041"></a>[ch01-01041](../../../js/sides.js#L81) | フクロウ / owl / sad | わたしは 夜の鳥だ。なのに、この きのこどもが 光るせいで、ずっと 夕方だ。 | 同上 |
| <a id="ch01-01042"></a>[ch01-01042](../../../js/sides.js#L82) | フクロウ / owl / sad | 根もとの ふたつだけで いい。……夜を、くれないか。 | 同上 |
| <a id="ch01-01043"></a>[ch01-01043](../../../js/sides.js#L85) | フクロウ / owl / calm | …………夜だ。 | Q / owl.end<br>at='forest' / who='owl' / open=() =&gt; 1 / done=() =&gt; \['mr1', 'mr2'\].every(i =&gt; { const e = g(i); return !e &#124;&#124; e.gone &#124;&#124; !e.s.light &#124;&#124; e.s.hid; }) |
| <a id="ch01-01044"></a>[ch01-01044](../../../js/sides.js#L86) | 地の文 | フクロウは 音もなく 羽をひろげ、木のうろから、なにかを ころんと 落とした。 | 同上 |
| <a id="ch01-01045"></a>[ch01-01045](../../../js/sides.js#L87) | フクロウ / owl / calm | むかし、のどの いたい 旅人が 置いていったものだ。……ほう。 | 同上 |
| <a id="ch01-01046"></a>[ch01-01046](../../../js/sides.js#L88) | 指示 | @item drop 3 | 同上 |
| <a id="ch01-01047"></a>[ch01-01047](../../../js/sides.js#L89) | 名称 | アクセルとの決闘 | Q / duel.name<br>at='court' / who='axel' / open=() =&gt; HV.at('library') &amp;&amp; !HV.ph('depart', 'dusk') |
| <a id="ch01-01048"></a>[ch01-01048](../../../js/sides.js#L89) | 説明 | 前髪の かんぺきな アクセルに、一対一の決闘を いどまれた。 | Q / duel.t<br>at='court' / who='axel' / open=() =&gt; HV.at('library') &amp;&amp; !HV.ph('depart', 'dusk') |
| <a id="ch01-01050"></a>[ch01-01050](../../../js/sides.js#L94) | フクロウ / owl / sad | ……まぶしい。……根もとの、ふたつの きのこだ。 | SD.talk<br>!(!side(k) &amp;&amp; q.ask) / side(k) === 1 &amp;&amp; q.ask &amp;&amp; e.kind === 'owl' |
| <a id="ch01-01051"></a>[ch01-01051](../../../js/sides.js#L94) | フクロウ / owl / calm | ……ほう。よい夜だ。 | SD.talk<br>!(!side(k) &amp;&amp; q.ask) / !(side(k) === 1 &amp;&amp; q.ask &amp;&amp; e.kind === 'owl') / side(k) === 2 &amp;&amp; e.kind === 'owl' |
| <a id="ch01-01055"></a>[ch01-01055](../../../js/sides.js#L97) | 眠る禁書 / chainbook / calm | ……息をするものを、三つ。見てきたか？ | SD.talk<br>!(e.kind === 'axel' &amp;&amp; !HV.ph('depart')) / !(e.kind === 'libra') / e.kind === 'chainbook' / side('chainbook') === 2 |
| <a id="ch01-01056"></a>[ch01-01056](../../../js/sides.js#L97) | 地の文 | ……すう。……すう。 | SD.talk<br>!(e.kind === 'axel' &amp;&amp; !HV.ph('depart')) / !(e.kind === 'libra') / e.kind === 'chainbook' / !(side('chainbook') === 2) |
| <a id="ch01-01057"></a>[ch01-01057](../../../js/sides.js#L98) | 石の獅子 / lion / happy | 門番だ。ここを とおるものは、みな 顔を おぼえておる。……銀髪の子も、な。 | SD.talk<br>!(e.kind === 'axel' &amp;&amp; !HV.ph('depart')) / !(e.kind === 'libra') / !(e.kind === 'chainbook') / e.kind === 'lion' |
| <a id="ch01-01058"></a>[ch01-01058](../../../js/sides.js#L102) | アクセル / axel / smug | やあ、平民。教室を 燃やしたんだって？ ……どうだい、一対一で。名門の『イグ』と『アク』を 見せてあげよう。 | duel<br>n === 0 |
| <a id="ch01-01059"></a>[ch01-01059](../../../js/sides.js#L102) | アクセル / axel / smug | ……もう一度だ。前髪の セットも、変えてきた。 | duel<br>!(n === 0) / side('duel') === 2 |
| <a id="ch01-01060"></a>[ch01-01060](../../../js/sides.js#L102) | アクセル / axel / smug | また 負けに 来たのかい？ | duel<br>!(n === 0) / !(side('duel') === 2) |
| <a id="ch01-01061"></a>[ch01-01061](../../../js/sides.js#L102) | 選択肢 | いいよ、やろう。（ひとりで たたかう） | duel |
| <a id="ch01-01062"></a>[ch01-01062](../../../js/sides.js#L102) | 選択肢 | また こんど。 | 同上 |
| <a id="ch01-02404"></a>[ch01-02404](../../../js/sides.js#L102) | 演出 | bgm duel | duel<br>!(r) |
| <a id="ch01-01063"></a>[ch01-01063](../../../js/sides.js#L102) | 開戦 | アクセルは、前髪を さっと かきあげた。 | duel / open<br>!(r) |
| <a id="ch01-02409"></a>[ch01-02409](../../../js/sides.js#L102) | 敗北 | 杖に 水が あつまったら、次は 水の一撃。とめるなら、うってくる 番に。 | duel / lose<br>!(r) / n |
| <a id="ch01-01064"></a>[ch01-01064](../../../js/sides.js#L102) | 敗北 | アクセルは、前髪が くずれると 直すのに いそがしい。ぬらす、うかべる、凍らせる……。 | duel / lose<br>!(r) / !(n) |
| <a id="ch01-01065"></a>[ch01-01065](../../../js/sides.js#L103) | アクセル / axel / wow | ぼ、ぼくの……前髪が…………。 | duel<br>!(r) / o === 'win' / n === 0 |
| <a id="ch01-01066"></a>[ch01-01066](../../../js/sides.js#L104) | アクセル / axel / pout | ……ふん。きょうは 湿度が 高かっただけだ。 | 同上 |
| <a id="ch01-01067"></a>[ch01-01067](../../../js/sides.js#L105) | アクセル / axel / shy | …………その組み立てかた、どこで 習った。……自分で 考えた？ ……ふうん。 | 同上 |
| <a id="ch01-01068"></a>[ch01-01068](../../../js/sides.js#L106) | アクセル / axel / smug | これは 参加賞だ。ぼくが 渡すんだから、光栄に 思いたまえ。 | 同上 |
| <a id="ch01-01069"></a>[ch01-01069](../../../js/sides.js#L107) | 指示 | @item drop 2 | 同上 |
| <a id="ch01-01070"></a>[ch01-01070](../../../js/sides.js#L110) | アクセル / axel / shy | ……つぎは、負けない。 | duel<br>!(r) / o === 'win' / n |
| <a id="ch01-01071"></a>[ch01-01071](../../../js/sides.js#L110) | アクセル / axel / smug | ははは、また いつでも。 | duel<br>!(r) / !(o === 'win') / o === 'flee' |

<a id="after"></a>

## リブラとの再会

| ID・出典 | 区分／話者 | 原文・指示 | 呼出箇所・条件 |
|---|---|---|---|
| <a id="ch01-01052"></a>[ch01-01052](../../../js/sides.js#L96) | 大紙魚リブラ / libra / calm | ……オナカ、イッパイ。……「なかま」ハ、ヘラナイ。フシギ。 | SD.talk<br>!(e.kind === 'axel' &amp;&amp; !HV.ph('depart')) / e.kind === 'libra' |
| <a id="ch01-01053"></a>[ch01-01053](../../../js/sides.js#L96) | 大紙魚リブラ / libra / calm | ……アノ字ハ、モウ、ワタシノ ナカニ ナイ。……アノ子ノ トコロヘ、カエッタ。 | 同上 |
| <a id="ch01-01054"></a>[ch01-01054](../../../js/sides.js#L96) | 大紙魚リブラ / libra / sad | ……ロクニン ト イッタ。……デモ、ホントウハ、シチニン イタ。……シチニンメガ、「オネガイ」ッテ、ナイテ イタ。 | 同上 |

<a id="white"></a>

## 白いものの復元・対象名

| ID・出典 | 区分／話者 | 原文・指示 | 呼出箇所・条件 |
|---|---|---|---|
| <a id="ch01-01073"></a>[ch01-01073](../../../js/sides.js#L115) | 地の文 | 噴水が、ざあっと 六つの声で 歌いだした。 | BACK / fountain<br>regain |
| <a id="ch01-01074"></a>[ch01-01074](../../../js/sides.js#L115) | 地の文 | 三百年 もえつづけた火が、なにごともなかったように もえている。 | BACK / fireplace<br>regain |
| <a id="ch01-01075"></a>[ch01-01075](../../../js/sides.js#L115) | 地の文 | 踊り子が、くるくる まわりだす。……なつかしい曲だ。だれも 題名を おぼえていないけれど。 | BACK / musicbox<br>regain |
| <a id="ch01-01076"></a>[ch01-01076](../../../js/sides.js#L115) | 地の文 | いちばん ぶあつい章が、ばさばさと もどってきた。「〜でない もの」が、二千項目。 | BACK / dict<br>regain |
| <a id="ch01-01077"></a>[ch01-01077](../../../js/sides.js#L115) | 地の文 | きのこの輪が、ぽっ、ぽっと 順に ともった。まんなかに 立つと、すこし 眠くなる。 | BACK / mushring<br>regain |
| <a id="ch01-01078"></a>[ch01-01078](../../../js/sides.js#L115) | 地の文 | ぐぐぐっ！ 大カブさまが、天井まで 葉を ひろげた！ | BACK / bigkabu<br>regain |
| <a id="ch01-01079"></a>[ch01-01079](../../../js/sides.js#L115) | 地の文 | ずん、と 柱が 重くなった。……けずられた名前の、はしっこだけが 読める。『……ニル』。 | BACK / gpillar<br>regain |
| <a id="ch01-01080"></a>[ch01-01080](../../../js/sides.js#L115) | 地の文 | 消えないように、と だれかが 言葉をかけたランプ。その言葉も、いっしょに 帰ってきた。 | BACK / oldlamp<br>regain |
| <a id="ch01-01081"></a>[ch01-01081](../../../js/sides.js#L115) | 地の文 | かかしが、ぎこちなく 手をふった。……うわさは、本当だった。 | BACK / scarecrow<br>regain |
| <a id="ch01-01117"></a>[ch01-01117](../../../js/sides.js#L152) | 名称 | 池 | WN / pond |
| <a id="ch01-01118"></a>[ch01-01118](../../../js/sides.js#L152) | 名称 | 鍛冶の炉 | WN / forge |
| <a id="ch01-01119"></a>[ch01-01119](../../../js/sides.js#L152) | 名称 | 風車 | WN / windmill |
| <a id="ch01-01120"></a>[ch01-01120](../../../js/sides.js#L152) | 名称 | 噴水 | WN / fountain |
| <a id="ch01-01121"></a>[ch01-01121](../../../js/sides.js#L152) | 名称 | 暖炉 | WN / fireplace |
| <a id="ch01-01122"></a>[ch01-01122](../../../js/sides.js#L152) | 名称 | 大辞典 | WN / dict |
| <a id="ch01-01123"></a>[ch01-01123](../../../js/sides.js#L152) | 名称 | オルゴール | WN / musicbox |
| <a id="ch01-01124"></a>[ch01-01124](../../../js/sides.js#L152) | 名称 | きのこの輪 | WN / mushring |
| <a id="ch01-01125"></a>[ch01-01125](../../../js/sides.js#L152) | 名称 | 大カブさま | WN / bigkabu |
| <a id="ch01-01126"></a>[ch01-01126](../../../js/sides.js#L152) | 名称 | 谷の石柱 | WN / gpillar |
| <a id="ch01-01127"></a>[ch01-01127](../../../js/sides.js#L152) | 名称 | 古いランプ | WN / oldlamp |
| <a id="ch01-01128"></a>[ch01-01128](../../../js/sides.js#L152) | 名称 | かかし | WN / scarecrow |

<a id="shade"></a>

## 影だけの忘れものへの一言

| ID・出典 | 区分／話者 | 原文・指示 | 呼出箇所・条件 |
|---|---|---|---|
| <a id="ch01-01082"></a>[ch01-01082](../../../js/sides.js#L116) | ニルス / nils / sad | 「七番目の徽章。……落としたんじゃない。返しに来たんだ、だれかが」 | SHADE / brooch<br>初回 reveal |
| <a id="ch01-01083"></a>[ch01-01083](../../../js/sides.js#L116) | ニルス / nils / sad | 「七つめの いす。……ぼくの身長に、ちょうどいい」 | SHADE / chair<br>初回 reveal |
| <a id="ch01-01084"></a>[ch01-01084](../../../js/sides.js#L116) | ニルス / nils / sad | 「しっぽの名前……『リ』……『ナ』……。……ごめん、なんでもない」 | SHADE / duck<br>初回 reveal |
| <a id="ch01-01085"></a>[ch01-01085](../../../js/sides.js#L116) | ニルス / nils / sad | 「この都。……夢で、見たことがある」 | SHADE / easel<br>初回 reveal |
| <a id="ch01-01086"></a>[ch01-01086](../../../js/sides.js#L116) | ニルス / nils / sad | 「わすれてくれて、ありがとう……？ そんなの、うそだ」 | SHADE / gravestone<br>初回 reveal |
| <a id="ch01-01087"></a>[ch01-01087](../../../js/sides.js#L116) | ニルス / nils / sad | 「こんなに たくさん。……ひとつの村、ぜんぶだ」 | SHADE / nameplate<br>初回 reveal |

<a id="restore"></a>

## 復元の共通文・追加会話・六つの後

| ID・出典 | 区分／話者 | 原文・指示 | 呼出箇所・条件 |
|---|---|---|---|
| <a id="ch01-01088"></a>[ch01-01088](../../../js/sides.js#L118) | 案内 | 街灯は、あと ${n}本。 | SD.after<br>side('lamps') === 1 &amp;&amp; R.some(r =&gt; r.e.kind === 'pole') / n |
| <a id="ch01-01089"></a>[ch01-01089](../../../js/sides.js#L119) | モグ翁 / mogo / cry | 『グラン』！ そうじゃ、『グラン』じゃ！！ おかえり、大カブさま！！ | SD.after<br>BACK\[r.e.id\] / r.e.id === 'bigkabu' &amp;&amp; g('mogo') |
| <a id="ch01-01090"></a>[ch01-01090](../../../js/sides.js#L119) | ヘーゲル司書 / hegel / happy | ……ああ。しーっ……。いえ、わたくしが 泣いている音です。 | SD.after<br>BACK\[r.e.id\] / !(r.e.id === 'bigkabu' &amp;&amp; g('mogo')) / r.e.id === 'dict' &amp;&amp; g('hegel') |
| <a id="ch01-01091"></a>[ch01-01091](../../../js/sides.js#L120) | 地の文 | 影の上に、ものが そっと 色をとりもどす。――${r.e.name}。 | SD.after |
| <a id="ch01-01092"></a>[ch01-01092](../../../js/sides.js#L120) | 地の文 | ${r.e.d.t} | 同上 |
| <a id="ch01-01093"></a>[ch01-01093](../../../js/sides.js#L121) | ニルス / nils / calm | ……六つ。ぜんぶ、おなじ人たちの ものだと 思う。わすれられた、国の。 | SD.after<br>Object.keys(HV.S.shade).length === 6 &amp;&amp; !F('seven') |
| <a id="ch01-01094"></a>[ch01-01094](../../../js/sides.js#L122) | ニルス / nils / smile | これ……徽章と いっしょに、あったんだ。フィンに 似合うと 思う。 | 同上 |
| <a id="ch01-01095"></a>[ch01-01095](../../../js/sides.js#L123) | 指示 | @give seven | 同上 |
| <a id="ch01-01096"></a>[ch01-01096](../../../js/sides.js#L124) | 吹き出し<br>g('libra') &#124;&#124; 'nils' | クスグッタイ。 | SD.after<br>kab &amp;&amp; (HV.laws.EV\[kab.ev\] &#124;&#124; {}).bad !== 1 |

<a id="gifts"></a>

## 実験と復元の節目

| ID・出典 | 区分／話者 | 原文・指示 | 呼出箇所・条件 |
|---|---|---|---|
| <a id="ch01-01097"></a>[ch01-01097](../../../js/sides.js#L129) | 贈り物 | じっけん記録が 10こ たまった！&lt;br&gt;モルテン先生から「もっと こわしたまえ」 | gifts<br>g10 / n &gt;= 10 |
| <a id="ch01-01098"></a>[ch01-01098](../../../js/sides.js#L129) | 贈り物 | じっけん記録が 20こ たまった！&lt;br&gt;モルテン先生から 焼きたてパンと 40コイン | gifts<br>g20 / n &gt;= 20 |
| <a id="ch01-01099"></a>[ch01-01099](../../../js/sides.js#L129) | 贈り物 | じっけん記録が 30こ！&lt;br&gt;モルテン先生から「はちみつの こびん」 | gifts<br>g30 / n &gt;= 30 |
| <a id="ch01-01100"></a>[ch01-01100](../../../js/sides.js#L129) | 贈り物 | 言葉を 8つ もどした！&lt;br&gt;ソルベリの町から 60コインの お礼 | gifts<br>w8 / w &gt;= 8 |
| <a id="ch01-01101"></a>[ch01-01101](../../../js/sides.js#L129) | 贈り物 | ぜんぶの言葉を、呼びもどした！&lt;br&gt;学院から【言葉の番人】の 名が おくられた | gifts<br>w12 / w &gt;= 12 |

<a id="pet"></a>

## なでたとき

| ID・出典 | 区分／話者 | 原文・指示 | 呼出箇所・条件 |
|---|---|---|---|
| <a id="ch01-01102"></a>[ch01-01102](../../../js/sides.js#L132) | 吹き出し<br>ネコ / cat | ごろごろごろ…… | PET / cat |
| <a id="ch01-01103"></a>[ch01-01103](../../../js/sides.js#L132) | 吹き出し<br>ネコ / cat | にゃ。（もっと、という顔） | 同上 |
| <a id="ch01-01104"></a>[ch01-01104](../../../js/sides.js#L132) | 吹き出し<br>牛 / cow | もぉ〜（なめられた。べとべとだ） | PET / cow |
| <a id="ch01-01105"></a>[ch01-01105](../../../js/sides.js#L132) | 吹き出し<br>牛 / cow | もー。（満足そう） | 同上 |
| <a id="ch01-01106"></a>[ch01-01106](../../../js/sides.js#L132) | 吹き出し<br>ヒツジ / sheep | もこ……もこ……（手が しずむ） | PET / sheep |
| <a id="ch01-01107"></a>[ch01-01107](../../../js/sides.js#L132) | 吹き出し<br>ヒツジ / sheep | めぇ〜 | 同上 |
| <a id="ch01-01108"></a>[ch01-01108](../../../js/sides.js#L132) | 吹き出し<br>つがいのオシドリ / birds | くわっ♪ | PET / birds |
| <a id="ch01-01109"></a>[ch01-01109](../../../js/sides.js#L132) | 吹き出し<br>つがいのオシドリ / birds | （ふたりで 首を かしげた） | 同上 |
| <a id="ch01-01110"></a>[ch01-01110](../../../js/sides.js#L132) | 吹き出し<br>フクロウ / owl | ほう。……わるくない。 | PET / owl |
| <a id="ch01-01111"></a>[ch01-01111](../../../js/sides.js#L132) | 吹き出し<br>びんのカエル / jarfrog | （びんごしに、鼻を くっつけてきた） | PET / jarfrog |
| <a id="ch01-01112"></a>[ch01-01112](../../../js/sides.js#L132) | 吹き出し<br>カラカラガエル / kaeru | けろ〜ん♪ しっとり している。 | PET / kaeru |
| <a id="ch01-01113"></a>[ch01-01113](../../../js/sides.js#L132) | 吹き出し<br>ツノウサギ / usagi | ふんっ。（胸をはって なでさせてくれた） | PET / usagi |
| <a id="ch01-01114"></a>[ch01-01114](../../../js/sides.js#L132) | 吹き出し<br>大紙魚リブラ / libra | かさ……かさ……（紙の においがする） | PET / libra |

<a id="side"></a>

## 店・宝箱・通知・自由探索のしるべ

| ID・出典 | 区分／話者 | 原文・指示 | 呼出箇所・条件 |
|---|---|---|---|
| <a id="ch01-00979"></a>[ch01-00979](../../../js/sides.js#L6) | 案内 | たのまれごと&lt;br&gt;&lt;b&gt;${Q\[k\].name}&lt;/b&gt; | start<br>!side(k) |
| <a id="ch01-00980"></a>[ch01-00980](../../../js/sides.js#L7) | 案内 | &lt;b&gt;「${Q\[k\].name}」&lt;/b&gt; をはたした！ | finish<br>!(side(k) === 2) |
| <a id="ch01-00981"></a>[ch01-00981](../../../js/sides.js#L8) | 案内 | ${n}コイン もらった | coin |
| <a id="ch01-01049"></a>[ch01-01049](../../../js/sides.js#L92) | 案内 | … | SD.marks<br>!(q.at !== W.place &#124;&#124; !q.who &#124;&#124; side(k) &#124;&#124; !q.open() &#124;&#124; q.noTalkStart) / e &amp;&amp; !e.mark |
| <a id="ch01-01072"></a>[ch01-01072](../../../js/sides.js#L114) | 案内 | &lt;b&gt;「${q.name}」&lt;/b&gt; をはたした！ | q.endRun<br>q.end |
| <a id="ch01-01115"></a>[ch01-01115](../../../js/sides.js#L136) | 吹き出し<br>フィン / fin | いばらの むこうだ。手が とどかない。 | SD.act<br>!(a === 'shop') / !(a === 'pet') / a === 'open' &amp;&amp; canOpen(e) / W.place === 'forest' &amp;&amp; !F('hedge') |
| <a id="ch01-01116"></a>[ch01-01116](../../../js/sides.js#L136) | 案内 | &lt;b&gt;宝箱&lt;/b&gt;をあけた！&lt;br&gt;35コイン と めくらまし粉 | SD.act<br>!(a === 'shop') / !(a === 'pet') / a === 'open' &amp;&amp; canOpen(e) / !(W.place === 'forest' &amp;&amp; !F('hedge')) |
| <a id="ch01-01129"></a>[ch01-01129](../../../js/sides.js#L155) | 名称 | ミケ | mike / name |
| <a id="ch01-01130"></a>[ch01-01130](../../../js/sides.js#L164) | 案内 | すきなところへ（白いもの あと${Math.max(0, w)}・影だけの忘れもの あと${s}） | SD.freeGoal<br>w &gt; 0 &#124;&#124; s &gt; 0 |
| <a id="ch01-01131"></a>[ch01-01131](../../../js/sides.js#L164) | 案内 | すきなところへ、すきな言葉を | SD.freeGoal<br>!(w &gt; 0 &#124;&#124; s &gt; 0) / F('g\_kage') |
| <a id="ch01-01132"></a>[ch01-01132](../../../js/sides.js#L164) | 案内 | 森に、なにか ひそんでいる…… | SD.freeGoal<br>!(w &gt; 0 &#124;&#124; s &gt; 0) / !(F('g\_kage')) |
| <a id="ch01-01133"></a>[ch01-01133](../../../js/sides.js#L165) | 案内 | 地図の 場所の下に「白」「影」の数が 出ている。のこっている数だ。 | SD.freeHints |
| <a id="ch01-01134"></a>[ch01-01134](../../../js/sides.js#L165) | 案内 | 白いもの：もとは どんなものだったかを 読んで、ぬけた言葉を ひとつ かけ直す。 | 同上 |
| <a id="ch01-01135"></a>[ch01-01135](../../../js/sides.js#L165) | 案内 | 影だけの忘れもの：地面の 青い影を さわって「ノン・ニル」。中庭と 丘をのぞく、六つの場所に ひとつずつ。 | 同上 |
| <a id="ch01-01429"></a>[ch01-01429](../../../js/book.js#L74) | 店頭 | 「……いらっしゃい……（とても ちいさい声）」 | K.shop |

<a id="things"></a>

## 人物・物の基本説明と碑文

| ID・出典 | 区分／話者 | 原文・指示 | 呼出箇所・条件 |
|---|---|---|---|
| <a id="ch01-01136"></a>[ch01-01136](../../../js/things.js#L7) | 名称 | 大きな岩 | rock |
| <a id="ch01-01137"></a>[ch01-01137](../../../js/things.js#L7) | 説明 | どっしりした岩。おしても 引いても、びくともしない。 | 同上 |
| <a id="ch01-01138"></a>[ch01-01138](../../../js/things.js#L8) | 名称 | 石 | stone |
| <a id="ch01-01139"></a>[ch01-01139](../../../js/things.js#L8) | 説明 | ころころした石。ひざくらいの 高さがある。 | 同上 |
| <a id="ch01-01140"></a>[ch01-01140](../../../js/things.js#L9) | 名称 | 水たまり | puddle |
| <a id="ch01-01141"></a>[ch01-01141](../../../js/things.js#L9) | 説明 | 空がうつっている。 | 同上 |
| <a id="ch01-01142"></a>[ch01-01142](../../../js/things.js#L10) | 名称 | しげみ | bush |
| <a id="ch01-01143"></a>[ch01-01143](../../../js/things.js#L10) | 説明 | 白い花が ちらほら。中から、かさこそ 音がする。 | 同上 |
| <a id="ch01-01144"></a>[ch01-01144](../../../js/things.js#L11) | 名称 | 樽 | barrel |
| <a id="ch01-01145"></a>[ch01-01145](../../../js/things.js#L11) | 説明 | 中身は りんご酒。ちゃぷん、と鳴る。 | 同上 |
| <a id="ch01-01146"></a>[ch01-01146](../../../js/things.js#L12) | 名称 | 木箱 | crate |
| <a id="ch01-01147"></a>[ch01-01147](../../../js/things.js#L12) | 説明 | 「われもの」と 書いてある。 | 同上 |
| <a id="ch01-01148"></a>[ch01-01148](../../../js/things.js#L13) | 名称 | 街灯 | lamp |
| <a id="ch01-01149"></a>[ch01-01149](../../../js/things.js#L13) | 説明 | 夕方になると、点灯夫さんが ひとつずつ 火を入れてまわる。 | 同上 |
| <a id="ch01-01150"></a>[ch01-01150](../../../js/things.js#L14) | 名称 | ふわふわの わたげ | fluff |
| <a id="ch01-01151"></a>[ch01-01151](../../../js/things.js#L14) | 説明 | 風もないのに、いつまでも 落ちてこない。 | 同上 |
| <a id="ch01-01152"></a>[ch01-01152](../../../js/things.js#L15) | 名称 | 凧 | kite |
| <a id="ch01-01153"></a>[ch01-01153](../../../js/things.js#L15) | 説明 | 糸のさきで、気もちよさそうに 泳いでいる。 | 同上 |
| <a id="ch01-01154"></a>[ch01-01154](../../../js/things.js#L16) | 名称 | シャボン玉 | bubble |
| <a id="ch01-01155"></a>[ch01-01155](../../../js/things.js#L16) | 説明 | だれかが吹いた シャボン玉。虹色が くるくる まわる。 | 同上 |
| <a id="ch01-01156"></a>[ch01-01156](../../../js/things.js#L17) | 名称 | 樽の山 | barrels |
| <a id="ch01-01157"></a>[ch01-01157](../../../js/things.js#L17) | 説明 | 荷車に、むりやり 六つも つんである。 | 同上 |
| <a id="ch01-01158"></a>[ch01-01158](../../../js/things.js#L18) | 名称 | パンのかご | basket |
| <a id="ch01-01159"></a>[ch01-01159](../../../js/things.js#L18) | 説明 | 焼きたて。まだ ほかほかしている。 | 同上 |
| <a id="ch01-01160"></a>[ch01-01160](../../../js/things.js#L19) | 名称 | カボチャの荷車 | cart |
| <a id="ch01-01161"></a>[ch01-01161](../../../js/things.js#L19) | 説明 | となり村から来た 荷車。 | 同上 |
| <a id="ch01-01162"></a>[ch01-01162](../../../js/things.js#L20) | 名称 | 岩 | rockfall |
| <a id="ch01-01163"></a>[ch01-01163](../../../js/things.js#L22) | 名称 | ロッタのトランク | trunk |
| <a id="ch01-01164"></a>[ch01-01164](../../../js/things.js#L22) | 説明 | ずしっ……。なにが入っているのか、床が きしんでいる。 | 同上 |
| <a id="ch01-01165"></a>[ch01-01165](../../../js/things.js#L23) | 名称 | 噴水 | fountain |
| <a id="ch01-01166"></a>[ch01-01166](../../../js/things.js#L23) | 説明 | 六つの塔の創立者が、水をもちよって つくったという 噴水。 | 同上 |
| <a id="ch01-01167"></a>[ch01-01167](../../../js/things.js#L24) | 名称 | 花だん | flowerbed |
| <a id="ch01-01168"></a>[ch01-01168](../../../js/things.js#L24) | 説明 | 入学を いわう花。 | 同上 |
| <a id="ch01-01169"></a>[ch01-01169](../../../js/things.js#L25) | 名称 | 石の獅子 | lion |
| <a id="ch01-01170"></a>[ch01-01170](../../../js/things.js#L25) | 説明 | 前足を枕に、石のまま 目をとじている。りっぱな たてがみ。 | 同上 |
| <a id="ch01-01171"></a>[ch01-01171](../../../js/things.js#L26) | 名称 | ほうき | broom |
| <a id="ch01-01172"></a>[ch01-01172](../../../js/things.js#L26) | 説明 | 空を飛ぶための ほうき……ではなく、ただの そうじ用。 | 同上 |
| <a id="ch01-01173"></a>[ch01-01173](../../../js/things.js#L27) | 名称 | ろうそく | candle |
| <a id="ch01-01174"></a>[ch01-01174](../../../js/things.js#L27) | 説明 | 新入生のための ろうそく。まだ 火がない。 | 同上 |
| <a id="ch01-01175"></a>[ch01-01175](../../../js/things.js#L28) | 名称 | 肖像画 | portrait |
| <a id="ch01-01176"></a>[ch01-01176](../../../js/things.js#L28) | 説明 | 歴代の校長の絵。目だけが こちらを追ってくる。 | 同上 |
| <a id="ch01-01177"></a>[ch01-01177](../../../js/things.js#L29) | 名称 | 壁の鉤 | hooks |
| <a id="ch01-01178"></a>[ch01-01178](../../../js/things.js#L29) | 説明 | 旗が 六まい、ならんでいる。……その まんなかに、なにも かかっていない 鉤が ひとつ。 | 同上 |
| <a id="ch01-01179"></a>[ch01-01179](../../../js/things.js#L30) | 名称 | かぼちゃのスープ | soup |
| <a id="ch01-01180"></a>[ch01-01180](../../../js/things.js#L30) | 説明 | 大なべいっぱい。いい におい。 | 同上 |
| <a id="ch01-01181"></a>[ch01-01181](../../../js/things.js#L31) | 名称 | ローストチキン | roast |
| <a id="ch01-01182"></a>[ch01-01182](../../../js/things.js#L31) | 説明 | ニルスが、さっきから じっと見ている。 | 同上 |
| <a id="ch01-01183"></a>[ch01-01183](../../../js/things.js#L32) | 名称 | 茶わん | teacup |
| <a id="ch01-01184"></a>[ch01-01184](../../../js/things.js#L32) | 説明 | モルテン先生の 茶わん。底に パンくずが しずんでいる。 | 同上 |
| <a id="ch01-01185"></a>[ch01-01185](../../../js/things.js#L33) | 名称 | 鉢植え | pot |
| <a id="ch01-01186"></a>[ch01-01186](../../../js/things.js#L33) | 説明 | つぼみが ひとつ。水を まっている。 | 同上 |
| <a id="ch01-01187"></a>[ch01-01187](../../../js/things.js#L34) | 名称 | 竜の骨の標本 | dragonbone |
| <a id="ch01-01188"></a>[ch01-01188](../../../js/things.js#L34) | 説明 | 手のひら竜の 骨。先生の自慢。「生きていたころは、よく パンを盗んだんだ」 | 同上 |
| <a id="ch01-01189"></a>[ch01-01189](../../../js/things.js#L35) | 名称 | びんのカエル | jarfrog |
| <a id="ch01-01190"></a>[ch01-01190](../../../js/things.js#L35) | 説明 | 薬草びんの中で 冬眠中。 | 同上 |
| <a id="ch01-01191"></a>[ch01-01191](../../../js/things.js#L36) | 名称 | 地球儀 | globe |
| <a id="ch01-01192"></a>[ch01-01192](../../../js/things.js#L36) | 説明 | よく見ると、海のまんなかに けずりとられたような 白いところがある。 | 同上 |
| <a id="ch01-01193"></a>[ch01-01193](../../../js/things.js#L37) | 名称 | 羽ペン | feather |
| <a id="ch01-01194"></a>[ch01-01194](../../../js/things.js#L37) | 説明 | 羽ペン。 | 同上 |
| <a id="ch01-01195"></a>[ch01-01195](../../../js/things.js#L38) | 名称 | 本の山 | bookpile |
| <a id="ch01-01196"></a>[ch01-01196](../../../js/things.js#L38) | 説明 | 返す本の山。いちばん下の本が、つらそうだ。 | 同上 |
| <a id="ch01-01197"></a>[ch01-01197](../../../js/things.js#L39) | 名称 | 本 | book |
| <a id="ch01-01198"></a>[ch01-01198](../../../js/things.js#L39) | 説明 | ひらきっぱなしの本。 | 同上 |
| <a id="ch01-01199"></a>[ch01-01199](../../../js/things.js#L40) | 名称 | 大辞典 | dict |
| <a id="ch01-01200"></a>[ch01-01200](../../../js/things.js#L40) | 説明 | ウル語大辞典、第一巻。大人ふたりで やっと めくれる。 | 同上 |
| <a id="ch01-01201"></a>[ch01-01201](../../../js/things.js#L41) | 名称 | 眠る禁書 | chainbook |
| <a id="ch01-01202"></a>[ch01-01202](../../../js/things.js#L41) | 説明 | くさりで しばられた本。……寝息が 聞こえる。 | 同上 |
| <a id="ch01-01203"></a>[ch01-01203](../../../js/things.js#L42) | 名称 | はしご | ladder |
| <a id="ch01-01204"></a>[ch01-01204](../../../js/things.js#L42) | 説明 | 本棚の いちばん上まで とどく。 | 同上 |
| <a id="ch01-01205"></a>[ch01-01205](../../../js/things.js#L43) | 名称 | 読書ランプ | rlamp |
| <a id="ch01-01206"></a>[ch01-01206](../../../js/things.js#L43) | 説明 | 火ではなく、光の言葉で ともっている ランプ。 | 同上 |
| <a id="ch01-01207"></a>[ch01-01207](../../../js/things.js#L44) | 名称 | 硝子の水鉢 | bowl |
| <a id="ch01-01208"></a>[ch01-01208](../../../js/things.js#L44) | 説明 | 金魚が いた あとの 水鉢。水だけが 入っている。 | 同上 |
| <a id="ch01-01209"></a>[ch01-01209](../../../js/things.js#L45) | 名称 | 暖炉 | fireplace |
| <a id="ch01-01210"></a>[ch01-01210](../../../js/things.js#L45) | 説明 | ぱちぱちと 薪がはぜる。 | 同上 |
| <a id="ch01-01211"></a>[ch01-01211](../../../js/things.js#L46) | 名称 | オルゴール | musicbox |
| <a id="ch01-01212"></a>[ch01-01212](../../../js/things.js#L46) | 説明 | 小さな踊り子が くるくる まわる。 | 同上 |
| <a id="ch01-01213"></a>[ch01-01213](../../../js/things.js#L48) | 名称 | ヒマワリ | sunflower |
| <a id="ch01-01214"></a>[ch01-01214](../../../js/things.js#L48) | 説明 | かんかん照りは 好きだが、水がないと しおれる。 | 同上 |
| <a id="ch01-01215"></a>[ch01-01215](../../../js/things.js#L49) | 名称 | チューリップ | tulip |
| <a id="ch01-01216"></a>[ch01-01216](../../../js/things.js#L49) | 説明 | 三本 なかよく 植わっている。 | 同上 |
| <a id="ch01-01217"></a>[ch01-01217](../../../js/things.js#L50) | 名称 | シダの鉢 | fern |
| <a id="ch01-01218"></a>[ch01-01218](../../../js/things.js#L50) | 説明 | 森から 分けてもらった シダ。 | 同上 |
| <a id="ch01-01219"></a>[ch01-01219](../../../js/things.js#L51) | 名称 | サボテン | cactus |
| <a id="ch01-01220"></a>[ch01-01220](../../../js/things.js#L51) | 説明 | 体のなかに、たっぷり 水をためている。これ以上は、いらないそうだ。 | 同上 |
| <a id="ch01-01221"></a>[ch01-01221](../../../js/things.js#L52) | 名称 | 種のふくろ | sack |
| <a id="ch01-01222"></a>[ch01-01222](../../../js/things.js#L52) | 説明 | 来年の種。ぬらすと、いっせいに 芽が出てしまう。 | 同上 |
| <a id="ch01-01223"></a>[ch01-01223](../../../js/things.js#L53) | 名称 | じょうろ | can |
| <a id="ch01-01224"></a>[ch01-01224](../../../js/things.js#L53) | 説明 | モグ翁の じょうろ。穴があいている。 | 同上 |
| <a id="ch01-01225"></a>[ch01-01225](../../../js/things.js#L54) | 名称 | 大カブさま | bigkabu |
| <a id="ch01-01226"></a>[ch01-01226](../../../js/things.js#L54) | 説明 | 温室の ぬし。葉っぱが、王さまの冠みたいだ。 | 同上 |
| <a id="ch01-01227"></a>[ch01-01227](../../../js/things.js#L56) | 名称 | 風車 | windmill |
| <a id="ch01-01228"></a>[ch01-01228](../../../js/things.js#L56) | 説明 | ごうん、ごうん。丘のむこうまで 粉をひく音がする。 | 同上 |
| <a id="ch01-01229"></a>[ch01-01229](../../../js/things.js#L57) | 名称 | 池 | pond |
| <a id="ch01-01230"></a>[ch01-01230](../../../js/things.js#L57) | 説明 | すんだ水。底の石まで 見える。 | 同上 |
| <a id="ch01-01231"></a>[ch01-01231](../../../js/things.js#L58) | 名称 | かかし | scarecrow |
| <a id="ch01-01232"></a>[ch01-01232](../../../js/things.js#L58) | 説明 | 麦畑の番人。すこし さびしそうな顔。 | 同上 |
| <a id="ch01-01233"></a>[ch01-01233](../../../js/things.js#L59) | 名称 | ヒツジ | sheep |
| <a id="ch01-01234"></a>[ch01-01234](../../../js/things.js#L59) | 説明 | もこもこ。立ったまま 眠っている。 | 同上 |
| <a id="ch01-01235"></a>[ch01-01235](../../../js/things.js#L60) | 名称 | 牛 | cow |
| <a id="ch01-01236"></a>[ch01-01236](../../../js/things.js#L60) | 説明 | もー。 | 同上 |
| <a id="ch01-01237"></a>[ch01-01237](../../../js/things.js#L61) | 名称 | ネコ | cat |
| <a id="ch01-01238"></a>[ch01-01238](../../../js/things.js#L61) | 説明 | 日だまりで 丸くなっている。 | 同上 |
| <a id="ch01-01239"></a>[ch01-01239](../../../js/things.js#L62) | 名称 | 道しるべ | signpost |
| <a id="ch01-01240"></a>[ch01-01240](../../../js/things.js#L62) | 説明 | 「← ハルヴェルン　ソルベリ →」 | 同上 |
| <a id="ch01-01241"></a>[ch01-01241](../../../js/things.js#L63) | 名称 | 井戸 | well |
| <a id="ch01-01242"></a>[ch01-01242](../../../js/things.js#L63) | 説明 | のぞくと、ひんやり。 | 同上 |
| <a id="ch01-01243"></a>[ch01-01243](../../../js/things.js#L64) | 名称 | ネコの石像 | stonecat |
| <a id="ch01-01244"></a>[ch01-01244](../../../js/things.js#L64) | 説明 | 前足をあげた、やけに よくできた石像。ひげの先まで 彫ってある。……彫ったのだろうか？ | 同上 |
| <a id="ch01-01245"></a>[ch01-01245](../../../js/things.js#L65) | 名称 | おばけカボチャ | pumpkin |
| <a id="ch01-01246"></a>[ch01-01246](../../../js/things.js#L65) | 説明 | 品評会 三年連続一位。 | 同上 |
| <a id="ch01-01247"></a>[ch01-01247](../../../js/things.js#L66) | 名称 | 鍛冶の炉 | forge |
| <a id="ch01-01248"></a>[ch01-01248](../../../js/things.js#L66) | 説明 | 火の言葉で もえつづける、三代つづいた炉。 | 同上 |
| <a id="ch01-01249"></a>[ch01-01249](../../../js/things.js#L67) | 名称 | 金とこ | anvil |
| <a id="ch01-01250"></a>[ch01-01250](../../../js/things.js#L67) | 説明 | 百年 たたかれつづけて、ぴかぴかだ。 | 同上 |
| <a id="ch01-01251"></a>[ch01-01251](../../../js/things.js#L68) | 名称 | パンの生地 | dough |
| <a id="ch01-01252"></a>[ch01-01252](../../../js/things.js#L68) | 説明 | ぺたんこの生地。どうしても ふくらまないらしい。 | 同上 |
| <a id="ch01-01253"></a>[ch01-01253](../../../js/things.js#L69) | 名称 | 屋根の凧 | roofkite |
| <a id="ch01-01254"></a>[ch01-01254](../../../js/things.js#L69) | 説明 | 屋根に ひっかかっている。風が ぬけて、しょんぼり。 | 同上 |
| <a id="ch01-01255"></a>[ch01-01255](../../../js/things.js#L70) | 名称 | 街灯 | pole |
| <a id="ch01-01256"></a>[ch01-01256](../../../js/things.js#L70) | 説明 | 火の消えた街灯。 | 同上 |
| <a id="ch01-01257"></a>[ch01-01257](../../../js/things.js#L72) | 名称 | ヒカリダケ | mushroom |
| <a id="ch01-01258"></a>[ch01-01258](../../../js/things.js#L72) | 説明 | ぼうっと光る きのこ。さわっても 熱くない。 | 同上 |
| <a id="ch01-01259"></a>[ch01-01259](../../../js/things.js#L73) | 名称 | きのこの輪 | mushring |
| <a id="ch01-01260"></a>[ch01-01260](../../../js/things.js#L73) | 説明 | 妖精の輪。まんなかで 眠ると、いい夢を見るという。 | 同上 |
| <a id="ch01-01261"></a>[ch01-01261](../../../js/things.js#L74) | 名称 | 倒れた丸太 | log |
| <a id="ch01-01262"></a>[ch01-01262](../../../js/things.js#L74) | 説明 | 雷で たおれた大木。 | 同上 |
| <a id="ch01-01263"></a>[ch01-01263](../../../js/things.js#L75) | 名称 | いばらの壁 | hedge |
| <a id="ch01-01264"></a>[ch01-01264](../../../js/things.js#L75) | 説明 | 道いっぱいに からみあった いばら。とげが 指ほどもある。 | 同上 |
| <a id="ch01-01265"></a>[ch01-01265](../../../js/things.js#L76) | 名称 | 森の古木 | bigtree |
| <a id="ch01-01266"></a>[ch01-01266](../../../js/things.js#L76) | 説明 | 千年 ここに立っている木。 | 同上 |
| <a id="ch01-01267"></a>[ch01-01267](../../../js/things.js#L77) | 名称 | フクロウ | owl |
| <a id="ch01-01268"></a>[ch01-01268](../../../js/things.js#L77) | 説明 | 木のうろで 眠っている。 | 同上 |
| <a id="ch01-01269"></a>[ch01-01269](../../../js/things.js#L78) | 名称 | つがいのオシドリ | birds |
| <a id="ch01-01270"></a>[ch01-01270](../../../js/things.js#L78) | 説明 | いつも ふたりで いる。 | 同上 |
| <a id="ch01-01271"></a>[ch01-01271](../../../js/things.js#L79) | 名称 | 谷川 | river |
| <a id="ch01-01272"></a>[ch01-01272](../../../js/things.js#L79) | 説明 | 流れが速い。泳ぐのは むりそうだ。 | 同上 |
| <a id="ch01-01273"></a>[ch01-01273](../../../js/things.js#L80) | 名称 | 落ちた石橋 | bridge |
| <a id="ch01-01274"></a>[ch01-01274](../../../js/things.js#L80) | 説明 | まんなかが ごっそり 落ちている。 | 同上 |
| <a id="ch01-01275"></a>[ch01-01275](../../../js/things.js#L81) | 名称 | 橋のかけら | slab |
| <a id="ch01-01276"></a>[ch01-01276](../../../js/things.js#L81) | 説明 | 川のまんなかに 顔を出した 平たい石。 | 同上 |
| <a id="ch01-01277"></a>[ch01-01277](../../../js/things.js#L82) | 名称 | 壁の松明 | torch |
| <a id="ch01-01278"></a>[ch01-01278](../../../js/things.js#L82) | 説明 | ほこりをかぶった 松明。 | 同上 |
| <a id="ch01-01279"></a>[ch01-01279](../../../js/things.js#L83) | 名称 | 古いランプ | oldlamp |
| <a id="ch01-01280"></a>[ch01-01280](../../../js/things.js#L83) | 説明 | だれかが 消し忘れた……のではなく、消えないように 言葉を かけた ランプ。 | 同上 |
| <a id="ch01-01281"></a>[ch01-01281](../../../js/things.js#L84) | 名称 | 石の柱 | pillar |
| <a id="ch01-01282"></a>[ch01-01282](../../../js/things.js#L84) | 説明 | 太い柱。だれかの名前が けずりとられている。 | 同上 |
| <a id="ch01-01283"></a>[ch01-01283](../../../js/things.js#L85) | 名称 | 眠る扉 | door |
| <a id="ch01-01284"></a>[ch01-01284](../../../js/things.js#L85) | 説明 | 石の扉が、寝息を たてている。 | 同上 |
| <a id="ch01-01285"></a>[ch01-01285](../../../js/things.js#L86) | 名称 | 巻物 | scroll |
| <a id="ch01-01286"></a>[ch01-01286](../../../js/things.js#L86) | 説明 | ほとんど 白い。 | 同上 |
| <a id="ch01-01287"></a>[ch01-01287](../../../js/things.js#L87) | 名称 | 紙の巣 | nest |
| <a id="ch01-01288"></a>[ch01-01288](../../../js/things.js#L87) | 説明 | かじられた ページで できている。 | 同上 |
| <a id="ch01-01289"></a>[ch01-01289](../../../js/things.js#L88) | 名称 | 宝箱 | box |
| <a id="ch01-01290"></a>[ch01-01290](../../../js/things.js#L88) | 説明 | かぎは かかっていない。 | 同上 |
| <a id="ch01-01291"></a>[ch01-01291](../../../js/things.js#L90) | 名称 | 七番目の徽章 | brooch |
| <a id="ch01-01292"></a>[ch01-01292](../../../js/things.js#L90) | 説明 | 校章の塔が、七本。 | 同上 |
| <a id="ch01-01293"></a>[ch01-01293](../../../js/things.js#L91) | 名称 | 七つめの いす | chair |
| <a id="ch01-01294"></a>[ch01-01294](../../../js/things.js#L91) | 説明 | この教室に、いすは六つ……のはずだった。 | 同上 |
| <a id="ch01-01295"></a>[ch01-01295](../../../js/things.js#L92) | 名称 | 木のアヒル | duck |
| <a id="ch01-01296"></a>[ch01-01296](../../../js/things.js#L92) | 説明 | しっぽに、小さな子の字で 名前。よみとれない。 | 同上 |
| <a id="ch01-01297"></a>[ch01-01297](../../../js/things.js#L93) | 名称 | 描きかけの絵 | easel |
| <a id="ch01-01298"></a>[ch01-01298](../../../js/things.js#L93) | 説明 | 海のむこうの、塔だらけの都。どの地図にも ない。 | 同上 |
| <a id="ch01-01299"></a>[ch01-01299](../../../js/things.js#L94) | 名称 | 名のない石碑 | gravestone |
| <a id="ch01-01300"></a>[ch01-01300](../../../js/things.js#L94) | 説明 | 「わすれてくれて、ありがとう」と ほってある。 | 同上 |
| <a id="ch01-01301"></a>[ch01-01301](../../../js/things.js#L95) | 名称 | 古い表札 | nameplate |
| <a id="ch01-01302"></a>[ch01-01302](../../../js/things.js#L95) | 説明 | 消えた村の 表札が、まとめて 束ねてある。 | 同上 |
| <a id="ch01-01303"></a>[ch01-01303](../../../js/things.js#L96) | 名称 | 七つめの影 | shadow7 |
| <a id="ch01-01304"></a>[ch01-01304](../../../js/things.js#L96) | 説明 | 塔は六つ。影は……七つ。この一本だけ、根もとに 塔がない。だれも気にしていない。 | 同上 |
| <a id="ch01-01305"></a>[ch01-01305](../../../js/things.js#L99) | 名称 | フィン | fin |
| <a id="ch01-01306"></a>[ch01-01306](../../../js/things.js#L99) | 説明 | 自分。髪が はねている。 | 同上 |
| <a id="ch01-01307"></a>[ch01-01307](../../../js/things.js#L99) | 名称 | ロッタ | lotta |
| <a id="ch01-01308"></a>[ch01-01308](../../../js/things.js#L99) | 説明 | 鍛冶屋の子。声が大きい。 | 同上 |
| <a id="ch01-01309"></a>[ch01-01309](../../../js/things.js#L99) | 名称 | ニルス | nils |
| <a id="ch01-01310"></a>[ch01-01310](../../../js/things.js#L99) | 説明 | 銀の髪の男の子。ときどき、いるのを忘れそうになる。 | 同上 |
| <a id="ch01-01311"></a>[ch01-01311](../../../js/things.js#L100) | 名称 | モルテン先生 | morten |
| <a id="ch01-01312"></a>[ch01-01312](../../../js/things.js#L100) | 説明 | ウル語の先生。ポケットから いつも パンが のぞいている。 | 同上 |
| <a id="ch01-01313"></a>[ch01-01313](../../../js/things.js#L100) | 名称 | ブリュン先生 | brun |
| <a id="ch01-01314"></a>[ch01-01314](../../../js/things.js#L100) | 説明 | 実技の先生。ひとにらみで、中庭じゅうが しんとする。 | 同上 |
| <a id="ch01-01315"></a>[ch01-01315](../../../js/things.js#L100) | 名称 | オーディル校長 | odile |
| <a id="ch01-01316"></a>[ch01-01316](../../../js/things.js#L100) | 説明 | 「一、二、三、四、五、六。よろしい」いつも なにかを 数えている。 | 同上 |
| <a id="ch01-01317"></a>[ch01-01317](../../../js/things.js#L100) | 名称 | ヘーゲル司書 | hegel |
| <a id="ch01-01318"></a>[ch01-01318](../../../js/things.js#L100) | 説明 | 青サギの司書。しーっ。 | 同上 |
| <a id="ch01-01319"></a>[ch01-01319](../../../js/things.js#L100) | 名称 | モグ翁 | mogo |
| <a id="ch01-01320"></a>[ch01-01320](../../../js/things.js#L100) | 説明 | 温室のあるじ。日の光が まぶしいので、黒めがね。 | 同上 |
| <a id="ch01-01321"></a>[ch01-01321](../../../js/things.js#L101) | 名称 | アクセル | axel |
| <a id="ch01-01322"></a>[ch01-01322](../../../js/things.js#L101) | 説明 | 前髪が かんぺきな 同級生。 | 同上 |
| <a id="ch01-01323"></a>[ch01-01323](../../../js/things.js#L101) | 名称 | 同級生のリヴ | pupilA |
| <a id="ch01-01324"></a>[ch01-01324](../../../js/things.js#L101) | 説明 | おさげの同級生。 | 同上 |
| <a id="ch01-01325"></a>[ch01-01325](../../../js/things.js#L101) | 名称 | 同級生のオーケ | pupilB |
| <a id="ch01-01326"></a>[ch01-01326](../../../js/things.js#L101) | 説明 | ねむそうな同級生。 | 同上 |
| <a id="ch01-01327"></a>[ch01-01327](../../../js/things.js#L101) | 名称 | 同級生のシグネ | pupilC |
| <a id="ch01-01328"></a>[ch01-01328](../../../js/things.js#L101) | 説明 | おしゃれな同級生。 | 同上 |
| <a id="ch01-01329"></a>[ch01-01329](../../../js/things.js#L102) | 名称 | 粉ひきのインガ | inga |
| <a id="ch01-01330"></a>[ch01-01330](../../../js/things.js#L102) | 説明 | 風車の家の人。 | 同上 |
| <a id="ch01-01331"></a>[ch01-01331](../../../js/things.js#L102) | 名称 | パン屋のハンネ | hanne |
| <a id="ch01-01332"></a>[ch01-01332](../../../js/things.js#L102) | 説明 | ふくよかで、いいにおい。 | 同上 |
| <a id="ch01-01333"></a>[ch01-01333](../../../js/things.js#L102) | 名称 | バルドルおじさん | uncle |
| <a id="ch01-01334"></a>[ch01-01334](../../../js/things.js#L102) | 説明 | ロッタのおじさん。腕が 丸太みたいだ。 | 同上 |
| <a id="ch01-01335"></a>[ch01-01335](../../../js/things.js#L102) | 名称 | ボルグ | borg |
| <a id="ch01-01336"></a>[ch01-01336](../../../js/things.js#L102) | 説明 | 道具屋の トロル。声が とても ちいさい。 | 同上 |
| <a id="ch01-01337"></a>[ch01-01337](../../../js/things.js#L102) | 名称 | ヨルンじいちゃん | yorn |
| <a id="ch01-01338"></a>[ch01-01338](../../../js/things.js#L102) | 説明 | フィンの おじいちゃん。 | 同上 |
| <a id="ch01-01339"></a>[ch01-01339](../../../js/things.js#L102) | 名称 | ティルダ | tilda |
| <a id="ch01-01340"></a>[ch01-01340](../../../js/things.js#L102) | 説明 | フィンの妹。八つ。 | 同上 |
| <a id="ch01-01341"></a>[ch01-01341](../../../js/things.js#L102) | 名称 | ペッテル | petter |
| <a id="ch01-01342"></a>[ch01-01342](../../../js/things.js#L102) | 説明 | 町の子ども。 | 同上 |
| <a id="ch01-01343"></a>[ch01-01343](../../../js/things.js#L102) | 名称 | 点灯夫のオーレ | lamper |
| <a id="ch01-01344"></a>[ch01-01344](../../../js/things.js#L102) | 説明 | 町の街灯を まもっている。 | 同上 |

<a id="places"></a>

## 場所別の上書き・白いものの描写

| ID・出典 | 区分／話者 | 原文・指示 | 呼出箇所・条件 |
|---|---|---|---|
| <a id="ch01-01345"></a>[ch01-01345](../../../js/places.js#L21) | 白抜け | 色のない しぶきだけが、音もなく まわっている。……ぬれた においが、しない。 | court / fountain / lostText |
| <a id="ch01-01346"></a>[ch01-01346](../../../js/places.js#L24) | 名称 | 的の木箱 | court / mark / name<br>ph('depart') |
| <a id="ch01-01347"></a>[ch01-01347](../../../js/places.js#L25) | 名称 | 七番目の塔 | court / shadow7 / name<br>ph('dusk') &#124;&#124; FREE() / F('tower7') |
| <a id="ch01-01348"></a>[ch01-01348](../../../js/places.js#L25) | 名称 | 七つめの影 | court / shadow7 / name<br>ph('dusk') &#124;&#124; FREE() / !(F('tower7')) |
| <a id="ch01-01349"></a>[ch01-01349](../../../js/places.js#L25) | 説明 | 名の塔。三百年ぶりに、夕日を あびている。扉は、まだ かたく とじている。 | court / shadow7 / t<br>ph('dusk') &#124;&#124; FREE() / F('tower7') |
| <a id="ch01-01350"></a>[ch01-01350](../../../js/places.js#L28) | 白抜け | 見出しの字が 一文字も ない。……もとは「なになにで ない」を集めた、いちばん ぶあつい章だった。 | library / dict / lostText |
| <a id="ch01-01351"></a>[ch01-01351](../../../js/places.js#L29) | 白抜け | しわしわに しぼんで、白い。……もとは、見上げるほどだったと モグ翁は言う。 | greenhouse / bigkabu / lostText |
| <a id="ch01-01352"></a>[ch01-01352](../../../js/places.js#L30) | 白抜け | 薪は あるのに、白い。……三百年、いちども 消えたことのない暖炉だった。 | lounge / fireplace / lostText |
| <a id="ch01-01353"></a>[ch01-01353](../../../js/places.js#L30) | 白抜け | 踊り子が 白く かたまっている。……もとは、止まっているのを 見た人が いないほどだった。 | lounge / musicbox / lostText |
| <a id="ch01-01354"></a>[ch01-01354](../../../js/places.js#L31) | 白抜け | 羽根が まっしろに かたまって、風が吹いても 動かない。……もとは、日がな一日 まわりつづけていた。 | hill / windmill / lostText |
| <a id="ch01-01355"></a>[ch01-01355](../../../js/places.js#L31) | 白抜け | 底まで ひびわれて、色もない。……もとは、すんだ水を いっぱいに たたえていた。 | hill / pond / lostText |
| <a id="ch01-01356"></a>[ch01-01356](../../../js/places.js#L31) | 説明 | もこもこ。草を もぐもぐ。 | hill / sheep2 / t |
| <a id="ch01-01357"></a>[ch01-01357](../../../js/places.js#L31) | 白抜け | ……村の子が「むかしは 手をふってくれた」と言っていた。まさか。 | hill / scarecrow / lostText |
| <a id="ch01-01358"></a>[ch01-01358](../../../js/places.js#L33) | 白抜け | 炭は くべてあるのに、まっしろで つめたい。……もとは、三代 いちども 消えなかった 炉だ。 | town / forge / lostText |
| <a id="ch01-01359"></a>[ch01-01359](../../../js/places.js#L33) | 名称 | 街灯 | town / 'pole' + (i + 1) / name |
| <a id="ch01-01360"></a>[ch01-01360](../../../js/places.js#L34) | 白抜け | まるく ならんだ きのこが、白く かさかさ。……もとは、夜道を てらすほどだったらしい。 | forest / mushring / lostText |
| <a id="ch01-01361"></a>[ch01-01361](../../../js/places.js#L34) | 説明 | 木のうろの フクロウ。目が しょぼしょぼ している。 | forest / owl / t |
| <a id="ch01-01362"></a>[ch01-01362](../../../js/places.js#L35) | 白抜け | 白くて、綿みたいに ふわふわしている。……もとは、橋を ささえる かたい柱だった。 | gorge / gpillar / lostText |
| <a id="ch01-01363"></a>[ch01-01363](../../../js/places.js#L36) | 白抜け | ……「消えないように」と 言葉をかけられた ランプだったはずだ。 | ruin1 / oldlamp / lostText |

<a id="inspect"></a>

## 状態による説明・読解

| ID・出典 | 区分／話者 | 原文・指示 | 呼出箇所・条件 |
|---|---|---|---|
| <a id="ch01-01443"></a>[ch01-01443](../../../js/play.js#L40) | 説明 | 入学を いわう花……なのだが、水が たりなくて、しおれている。 | NOW / flowerbed<br>e =&gt; !e.s.wet &amp;&amp; !e.s.flower &amp;&amp; !e.s.burnt |
| <a id="ch01-01444"></a>[ch01-01444](../../../js/play.js#L41) | 説明 | 灯の ともった街灯。足もとまで、やわらかく 明るい。 | NOW / pole<br>lit |
| <a id="ch01-01445"></a>[ch01-01445](../../../js/play.js#L41) | 説明 | 小さな火が、ゆらゆら ゆれている。 | NOW / candle<br>lit |
| <a id="ch01-01446"></a>[ch01-01446](../../../js/play.js#L41) | 説明 | あかあかと 燃える松明。壁の影が おどっている。 | NOW / torch<br>lit |
| <a id="ch01-01447"></a>[ch01-01447](../../../js/play.js#L41) | 説明 | 火が 消えている。薪だけが、つんである。 | NOW / fireplace<br>e =&gt; !lit(e) |
| <a id="ch01-01448"></a>[ch01-01448](../../../js/play.js#L41) | 説明 | 火の消えた炉。炭が 黒い。 | NOW / forge<br>e =&gt; !lit(e) |
| <a id="ch01-01449"></a>[ch01-01449](../../../js/play.js#L42) | 説明 | もこもこ。目を ぱちくりさせている。 | NOW / sheep<br>e =&gt; !e.s.sleep |
| <a id="ch01-01450"></a>[ch01-01450](../../../js/play.js#L42) | 説明 | のびを して、こちらを 見ている。 | NOW / cat<br>e =&gt; !e.s.sleep |
| <a id="ch01-01451"></a>[ch01-01451](../../../js/play.js#L42) | 説明 | びんの中で、けろっと 目をあけている。 | NOW / jarfrog<br>e =&gt; !e.s.sleep |
| <a id="ch01-01452"></a>[ch01-01452](../../../js/play.js#L42) | 説明 | くさりで しばられた本。もう、寝息は 聞こえない。 | NOW / chainbook<br>e =&gt; !e.s.sleep |
| <a id="ch01-01453"></a>[ch01-01453](../../../js/play.js#L42) | 説明 | 石の獅子。目をあけて、たてがみを ふるわせている。 | NOW / lion<br>e =&gt; !e.s.sleep |
| <a id="ch01-01454"></a>[ch01-01454](../../../js/play.js#L42) | 説明 | 石の扉。寝息が 止まっている。 | NOW / door<br>e =&gt; !e.s.sleep |
| <a id="ch01-01455"></a>[ch01-01455](../../../js/play.js#L43) | 説明 | ふっくら！ ふとんみたいに ふくらんだ生地。 | NOW / dough<br>e =&gt; e.size &gt; e.size0 |
| <a id="ch01-01456"></a>[ch01-01456](../../../js/play.js#L43) | 説明 | 風をうけて、ゆらゆら 上がっている。 | NOW / roofkite<br>e =&gt; e.s.up |
| <a id="ch01-01457"></a>[ch01-01457](../../../js/play.js#L43) | 説明 | 流れが、ぴたりと 止まっている。 | NOW / river<br>e =&gt; !e.s.move |
| <a id="ch01-01458"></a>[ch01-01458](../../../js/play.js#L43) | 説明 | 踊り子が、つま先立ちのまま 止まっている。 | NOW / musicbox<br>e =&gt; !e.s.move |
| <a id="ch01-01459"></a>[ch01-01459](../../../js/play.js#L43) | 説明 | 羽根が 止まっている。粉ひきは お休みだ。 | NOW / windmill<br>e =&gt; !e.s.move |
| <a id="ch01-01460"></a>[ch01-01460](../../../js/play.js#L43) | 説明 | あの重さが うそみたいに、ふわふわ うかんでいる。 | NOW / trunk<br>e =&gt; e.s.up |
| <a id="ch01-01461"></a>[ch01-01461](../../../js/play.js#L47) | 調査 | 地面に、影だけが ある。……影の もちぬしは、どこにも いない。 | Y.info / text<br>e.s.hid |
| <a id="ch01-01462"></a>[ch01-01462](../../../js/play.js#L47) | 調査 | かすれて 読めない | Y.info / words.n<br>e.s.hid / !(S.words.includes('nil')) / !(Y.readable('nil')) |
| <a id="ch01-01463"></a>[ch01-01463](../../../js/play.js#L48) | 調査 | まっしろだ。${e.d.lostText &#124;&#124; ''} | Y.info<br>!(e.s.hid) / e.lost.length |
| <a id="ch01-01464"></a>[ch01-01464](../../../js/play.js#L48) | 調査 | 言葉が ひとつ ぬけている。ぬけた言葉を かけ直せば、色が もどるかもしれない。 | 同上 |
| <a id="ch01-01465"></a>[ch01-01465](../../../js/play.js#L49) | 調査 | かちこちの 石になっている。 | Y.info<br>!(e.s.hid) / !(e.lost.length) / e.s.stone &amp;&amp; !/tera/.test(e.d.tags &#124;&#124; '') |
| <a id="ch01-01466"></a>[ch01-01466](../../../js/play.js#L49) | 調査 | ぼうぼうと 燃えている。 | Y.info<br>!(e.s.hid) / !(e.lost.length) / !(e.s.stone &amp;&amp; !/tera/.test(e.d.tags &#124;&#124; '')) / e.s.burnt / e.s.fire |
| <a id="ch01-01467"></a>[ch01-01467](../../../js/play.js#L49) | 調査 | かさかさに かれて、ちぢれている。……ちょっと かわいそう。 | Y.info<br>!(e.s.hid) / !(e.lost.length) / !(e.s.stone &amp;&amp; !/tera/.test(e.d.tags &#124;&#124; '')) / e.s.burnt / !(e.s.fire) |
| <a id="ch01-01468"></a>[ch01-01468](../../../js/play.js#L49) | 調査 | ひんやり 凍っている。 | Y.info<br>!(e.s.hid) / !(e.lost.length) / !(e.s.stone &amp;&amp; !/tera/.test(e.d.tags &#124;&#124; '')) / !(e.s.burnt) / e.s.ice |
| <a id="ch01-01469"></a>[ch01-01469](../../../js/play.js#L50) | 調査 | かすれて 読めない | Y.info / n<br>!(e.s.hid) / !(S.words.includes(w)) / !(w === 'vita' &amp;&amp; !HV.F('vitaOpen')) / !(w === 'ami' &amp;&amp; !HV.at('lounge')) / !(e.d.person &amp;&amp; e.id !== 'nils' &amp;&amp; !\['ami', 'gran', 'vita'\].includes(w)) / !(Y.readable(w)) |
| <a id="ch01-01470"></a>[ch01-01470](../../../js/play.js#L51) | 調査 | かすれて 読めない | Y.info / n<br>!(e.s.hid) / e.kind === 'nils' &amp;&amp; !S.words.includes('nil') &amp;&amp; !words.some(q =&gt; q.w === 'nil') / !(Y.readable('nil')) |
| <a id="ch01-01471"></a>[ch01-01471](../../../js/play.js#L53) | 調査 | わけ： | Y.info<br>!(e.s.hid) / isFoe(e) &#124;&#124; W.fighting &amp;&amp; e.side === 'e' / S.beasts\[e.kind\] |
| <a id="ch01-01472"></a>[ch01-01472](../../../js/play.js#L53) | 調査 | たたかう | Y.info / n<br>!(e.s.hid) / isFoe(e) &#124;&#124; W.fighting &amp;&amp; e.side === 'e' / !W.fighting |
| <a id="ch01-01473"></a>[ch01-01473](../../../js/play.js#L54) | 調査 |  もう おこっていない。 | Y.info<br>!(e.s.hid) / !(isFoe(e) &#124;&#124; W.fighting &amp;&amp; e.side === 'e') / e.calmed |
| <a id="ch01-01474"></a>[ch01-01474](../../../js/play.js#L55) | 調査 | 話す | Y.info / n<br>!(e.s.hid) / !W.fighting / e.d.person / e.id !== 'fin' |
| <a id="ch01-01475"></a>[ch01-01475](../../../js/play.js#L56) | 調査 | おなじ字を もつものを 3つ見つければ、意味が 読めそうだ。 | Y.info<br>!(e.s.hid) / !(rd.length) / un.length &amp;&amp; un.some(w =&gt; Y.readable(w)) &amp;&amp; !note |
| <a id="ch01-01477"></a>[ch01-01477](../../../js/play.js#L66) | 読解 | うかんでいる | TR / ruf |
| <a id="ch01-01478"></a>[ch01-01478](../../../js/play.js#L66) | 読解 | 火をもつ | TR / ig |
| <a id="ch01-01479"></a>[ch01-01479](../../../js/play.js#L66) | 読解 | 水をもつ | TR / ak |
| <a id="ch01-01480"></a>[ch01-01480](../../../js/play.js#L66) | 読解 | 大きい | TR / gran |
| <a id="ch01-01481"></a>[ch01-01481](../../../js/play.js#L66) | 読解 | 眠っている | TR / som |
| <a id="ch01-01482"></a>[ch01-01482](../../../js/play.js#L66) | 読解 | 草木である | TR / sil |
| <a id="ch01-01483"></a>[ch01-01483](../../../js/play.js#L66) | 読解 | 石で できている | TR / tera |
| <a id="ch01-01484"></a>[ch01-01484](../../../js/play.js#L66) | 読解 | 光っている | TR / lumi |
| <a id="ch01-01485"></a>[ch01-01485](../../../js/play.js#L66) | 読解 | 動きつづけている | TR / vel |
| <a id="ch01-01486"></a>[ch01-01486](../../../js/play.js#L66) | 読解 | なかまである | TR / ami |
| <a id="ch01-01487"></a>[ch01-01487](../../../js/play.js#L66) | 読解 | 雷をおびている | TR / tor |
| <a id="ch01-01488"></a>[ch01-01488](../../../js/play.js#L66) | 読解 | 生きている | TR / vita |
| <a id="ch01-01489"></a>[ch01-01489](../../../js/play.js#L66) | 読解 | かくれて、わすれられている | TR / nil |
| <a id="ch01-01490"></a>[ch01-01490](../../../js/play.js#L66) | 読解 | ひとである | TR / hito |
| <a id="ch01-01491"></a>[ch01-01491](../../../js/play.js#L67) | 読解 | 人が つくった ものである | TR / made |
| <a id="ch01-01492"></a>[ch01-01492](../../../js/play.js#L67) | 読解 | おいしく 食べられる | TR / food |
| <a id="ch01-01493"></a>[ch01-01493](../../../js/play.js#L67) | 読解 | ふわふわ している | TR / fluffy |
| <a id="ch01-01494"></a>[ch01-01494](../../../js/play.js#L73) | 調査 | &lt;h2&gt;字を よみとく&lt;small&gt;三つに 共通する性質は？&lt;/small&gt;&lt;/h2&gt;&lt;div class="learn" style="--h:${WD\[w\].hue}"&gt;&lt;div class="g" style="width:84px;height:84px"&gt;${P.svg(w)}&lt;/div&gt;&lt;/div&gt;&lt;div class="read3"&gt;${kinds.map((k, i) =&gt; \`&lt;figure&gt;&lt;canvas width="296" height="248" data-k="${k}"&gt;&lt;/canvas&gt;${U.esc((HV.things\[k\] &#124;&#124; HV.beasts\[k\]).name)}&lt;/figure&gt;\`).join('')}&lt;/div&gt;&lt;div class="opts"&gt;${ord.map(i =&gt; \`&lt;button type="button" class="btn" data-i="${i}"&gt;${TR\[c\[i\]\]\[0\]}&lt;/button&gt;\`).join('')}&lt;/div&gt;&lt;p class="hintx" style="text-align:center;min-height:1.6em"&gt;&lt;/p&gt; | Y.read |
| <a id="ch01-01495"></a>[ch01-01495](../../../js/play.js#L74) | 調査 | ……ちがう。「${defOf(x\[0\]).name}」には 当てはまらない。${miss &gt; 1 ? 'なら、のこりは……。' : ''} | Y.read<br>!(+b.dataset.i === 0) |
| <a id="ch01-01496"></a>[ch01-01496](../../../js/play.js#L91) | 調査 | &lt;div class="learn" style="--h:${o.hue}"&gt;&lt;p&gt;${self ? '自分で よみといた！' : 'あたらしい 言葉'}&lt;/p&gt;&lt;div class="g"&gt;${P.svg(w)}&lt;/div&gt;&lt;h2&gt;${o.kana}&lt;/h2&gt;&lt;div class="faces"&gt;${w === 'non' ? \`&lt;div style="grid-column:1/-1"&gt;&lt;small&gt;直後の 一語を、裏がえす&lt;/small&gt;&lt;b&gt;〜で ない&lt;/b&gt;&lt;/div&gt;\` : \`&lt;div&gt;&lt;small&gt;「どれを」に おくと&lt;/small&gt;&lt;b&gt;${o.adj}もの&lt;/b&gt;&lt;/div&gt;&lt;div&gt;&lt;small&gt;「どうする」に おくと&lt;/small&gt;&lt;b&gt;${o.do}&lt;/b&gt;&lt;/div&gt;\`}&lt;/div&gt;&lt;p&gt;${o.gloss}&lt;/p&gt;&lt;button type="button" class="btn gold" data-x&gt;おぼえた！&lt;/button&gt;&lt;/div&gt; | Y.learn<br>!(S.words.includes(w)) |

<a id="gear"></a>

## 装備・持ち物

| ID・出典 | 区分／話者 | 原文・指示 | 呼出箇所・条件 |
|---|---|---|---|
| <a id="ch01-01364"></a>[ch01-01364](../../../js/gear.js#L12) | 名称 | 見習いの杖 | G.EQ / mebae |
| <a id="ch01-01365"></a>[ch01-01365](../../../js/gear.js#L12) | 説明 | だれもが はじめに もらう、まっすぐな枝。 | 同上 |
| <a id="ch01-01366"></a>[ch01-01366](../../../js/gear.js#L13) | 名称 | 樫の杖 | G.EQ / kashi |
| <a id="ch01-01367"></a>[ch01-01367](../../../js/gear.js#L13) | 説明 | 魔法の力 +1。ずっしりと たのもしい。 | 同上 |
| <a id="ch01-01368"></a>[ch01-01368](../../../js/gear.js#L14) | 名称 | 火打ちの杖 | G.EQ / hiuchi |
| <a id="ch01-01369"></a>[ch01-01369](../../../js/gear.js#L14) | 説明 | 魔法の力 +1。「イグ」は さらに +2。鍛冶場の仕事のあじ。 | 同上 |
| <a id="ch01-01370"></a>[ch01-01370](../../../js/gear.js#L15) | 名称 | 風切りの杖 | G.EQ / kazakiri |
| <a id="ch01-01371"></a>[ch01-01371](../../../js/gear.js#L15) | 説明 | 魔法の力 +2。「ヴェル」は さらに +3。 | 同上 |
| <a id="ch01-01372"></a>[ch01-01372](../../../js/gear.js#L16) | 名称 | いかずちの枝 | G.EQ / inazuma |
| <a id="ch01-01373"></a>[ch01-01373](../../../js/gear.js#L16) | 説明 | 魔法の力 +3。「トール」は さらに +3。カミナリジカの 落とし角。 | 同上 |
| <a id="ch01-01374"></a>[ch01-01374](../../../js/gear.js#L17) | 名称 | 影ぼうしの杖 | G.EQ / kage |
| <a id="ch01-01375"></a>[ch01-01375](../../../js/gear.js#L17) | 説明 | 魔法の力 +4。だれのものだったのか、だれも おぼえていない杖。 | 同上 |
| <a id="ch01-01376"></a>[ch01-01376](../../../js/gear.js#L18) | 名称 | 制服のケープ | G.EQ / seifuku |
| <a id="ch01-01377"></a>[ch01-01377](../../../js/gear.js#L18) | 説明 | ハルヴェルン魔法学院の、ぶどう色のケープ。 | 同上 |
| <a id="ch01-01378"></a>[ch01-01378](../../../js/gear.js#L19) | 名称 | 旅人のマント | G.EQ / tabi |
| <a id="ch01-01379"></a>[ch01-01379](../../../js/gear.js#L19) | 説明 | HP +12。雨にも風にも まけない。 | 同上 |
| <a id="ch01-01380"></a>[ch01-01380](../../../js/gear.js#L20) | 名称 | 苔のローブ | G.EQ / koke |
| <a id="ch01-01381"></a>[ch01-01381](../../../js/gear.js#L20) | 説明 | HP +20。トロルの おばあちゃんの 手編み。 | 同上 |
| <a id="ch01-01382"></a>[ch01-01382](../../../js/gear.js#L21) | 名称 | 七番目のケープ | G.EQ / seven |
| <a id="ch01-01383"></a>[ch01-01383](../../../js/gear.js#L21) | 説明 | HP +26、声 +6。校章の塔が、なぜか 七本。 | 同上 |
| <a id="ch01-01384"></a>[ch01-01384](../../../js/gear.js#L22) | 名称 | （なし） | G.EQ / none |
| <a id="ch01-01385"></a>[ch01-01385](../../../js/gear.js#L23) | 名称 | 獅子の たてがみ | G.EQ / tategami |
| <a id="ch01-01386"></a>[ch01-01386](../../../js/gear.js#L23) | 説明 | HP +8、声 +4。にぎると、どうどうと した気分になる。 | 同上 |
| <a id="ch01-01387"></a>[ch01-01387](../../../js/gear.js#L24) | 名称 | ながい ながい マフラー | G.EQ / muffler |
| <a id="ch01-01388"></a>[ch01-01388](../../../js/gear.js#L24) | 説明 | 息 +1。ひと息で 唱えられる言葉が、ひとつ ふえる。 | 同上 |
| <a id="ch01-01389"></a>[ch01-01389](../../../js/gear.js#L25) | 名称 | はちみつの こびん | G.EQ / ame |
| <a id="ch01-01390"></a>[ch01-01390](../../../js/gear.js#L25) | 説明 | 毎回の 声のもどりが +1。 | 同上 |
| <a id="ch01-01391"></a>[ch01-01391](../../../js/gear.js#L26) | 名称 | なかよしの ひも | G.EQ / ring |
| <a id="ch01-01392"></a>[ch01-01392](../../../js/gear.js#L26) | 説明 | HP +6、息 +1、声のもどり +1。三人で おそろい。 | 同上 |
| <a id="ch01-01393"></a>[ch01-01393](../../../js/gear.js#L29) | 名称 | 焼きたてパン | G.ITEMS / pan |
| <a id="ch01-01394"></a>[ch01-01394](../../../js/gear.js#L29) | 説明 | みんなのHPを 18 回復 | 同上 |
| <a id="ch01-01395"></a>[ch01-01395](../../../js/gear.js#L30) | 名称 | 声の ドロップ | G.ITEMS / drop |
| <a id="ch01-01396"></a>[ch01-01396](../../../js/gear.js#L30) | 説明 | 声を 12 回復 | 同上 |
| <a id="ch01-01397"></a>[ch01-01397](../../../js/gear.js#L31) | 名称 | めくらまし粉 | G.ITEMS / kona |
| <a id="ch01-01398"></a>[ch01-01398](../../../js/gear.js#L31) | 説明 | 相手すべての目を くらませ、ねらいを はずさせる（ぜんいんへの 大技には きかない） | 同上 |

<a id="words"></a>

## 言葉の読みと説明

| ID・出典 | 区分／話者 | 原文・指示 | 呼出箇所・条件 |
|---|---|---|---|
| <a id="ch01-01399"></a>[ch01-01399](../../../js/lexicon.js#L11) | 語彙 | ルフ | ruf.kana |
| <a id="ch01-01400"></a>[ch01-01400](../../../js/lexicon.js#L13) | 語彙 | 空気のように軽い。うかんでいるものは、みなこの字をもっている。 | ruf.gloss |
| <a id="ch01-01401"></a>[ch01-01401](../../../js/lexicon.js#L14) | 語彙 | イグ | ig.kana |
| <a id="ch01-01402"></a>[ch01-01402](../../../js/lexicon.js#L16) | 語彙 | 火と熱。燃えているもの、熱いものがもつ字。 | ig.gloss |
| <a id="ch01-01403"></a>[ch01-01403](../../../js/lexicon.js#L17) | 語彙 | アク | ak.kana |
| <a id="ch01-01404"></a>[ch01-01404](../../../js/lexicon.js#L19) | 語彙 | 水と、水をふくんだものがもつ字。 | ak.gloss |
| <a id="ch01-01405"></a>[ch01-01405](../../../js/lexicon.js#L20) | 語彙 | ノン | non.kana |
| <a id="ch01-01406"></a>[ch01-01406](../../../js/lexicon.js#L21) | 語彙 | すぐ後ろの一語を裏がえす。どの言葉の前にも置ける。 | non.gloss |
| <a id="ch01-01407"></a>[ch01-01407](../../../js/lexicon.js#L22) | 語彙 | グラン | gran.kana |
| <a id="ch01-01408"></a>[ch01-01408](../../../js/lexicon.js#L24) | 語彙 | 大きいものがもつ字。人よりも、ずっと大きなもの。 | gran.gloss |
| <a id="ch01-01409"></a>[ch01-01409](../../../js/lexicon.js#L25) | 語彙 | ソム | som.kana |
| <a id="ch01-01410"></a>[ch01-01410](../../../js/lexicon.js#L27) | 語彙 | 眠っているものがもつ字。じっとしているだけのものには、ない。 | som.gloss |
| <a id="ch01-01411"></a>[ch01-01411](../../../js/lexicon.js#L28) | 語彙 | シル | sil.kana |
| <a id="ch01-01412"></a>[ch01-01412](../../../js/lexicon.js#L30) | 語彙 | 草や木、花、きのこ。土から生えたものがもつ字。 | sil.gloss |
| <a id="ch01-01413"></a>[ch01-01413](../../../js/lexicon.js#L31) | 語彙 | テラ | tera.kana |
| <a id="ch01-01414"></a>[ch01-01414](../../../js/lexicon.js#L33) | 語彙 | 石や岩、かたいものがもつ字。 | tera.gloss |
| <a id="ch01-01415"></a>[ch01-01415](../../../js/lexicon.js#L34) | 語彙 | ルミ | lumi.kana |
| <a id="ch01-01416"></a>[ch01-01416](../../../js/lexicon.js#L36) | 語彙 | 熱くない光がもつ字。火とは、べつのもの。 | lumi.gloss |
| <a id="ch01-01417"></a>[ch01-01417](../../../js/lexicon.js#L37) | 語彙 | サナ | sana.kana |
| <a id="ch01-01418"></a>[ch01-01418](../../../js/lexicon.js#L39) | 語彙 | 傷のないもの、すこやかなものがもつ字。 | sana.gloss |
| <a id="ch01-01419"></a>[ch01-01419](../../../js/lexicon.js#L40) | 語彙 | ヴェル | vel.kana |
| <a id="ch01-01420"></a>[ch01-01420](../../../js/lexicon.js#L42) | 語彙 | まわり、流れ、走りつづけるものがもつ字。「飛んでゆけ」のときは、行き先も指さす。 | vel.gloss |
| <a id="ch01-01421"></a>[ch01-01421](../../../js/lexicon.js#L43) | 語彙 | アミ | ami.kana |
| <a id="ch01-01422"></a>[ch01-01422](../../../js/lexicon.js#L45) | 語彙 | 心をゆるしあったものどうしに、いつのまにか書かれている字。 | ami.gloss |
| <a id="ch01-01423"></a>[ch01-01423](../../../js/lexicon.js#L46) | 語彙 | トール | tor.kana |
| <a id="ch01-01424"></a>[ch01-01424](../../../js/lexicon.js#L48) | 語彙 | 雷をおびたものがもつ字。水が大好きで、石はきらい。 | tor.gloss |
| <a id="ch01-01425"></a>[ch01-01425](../../../js/lexicon.js#L49) | 語彙 | ヴィタ | vita.kana |
| <a id="ch01-01426"></a>[ch01-01426](../../../js/lexicon.js#L51) | 語彙 | 息をして、自分で動くものがもつ字。 | vita.gloss |
| <a id="ch01-01427"></a>[ch01-01427](../../../js/lexicon.js#L52) | 語彙 | ニル | nil.kana |
| <a id="ch01-01428"></a>[ch01-01428](../../../js/lexicon.js#L54) | 語彙 | わすれられて、だれの目にも見えなくなったものの字。影だけが、のこる。 | nil.gloss |

<a id="records"></a>

## 実験記録

| ID・出典 | 区分／話者 | 原文・指示 | 呼出箇所・条件 |
|---|---|---|---|
| <a id="ch01-02286"></a>[ch01-02286](../../../js/laws.js#L198) | 名称 | しゅうっ | steam |
| <a id="ch01-02287"></a>[ch01-02287](../../../js/laws.js#L198) | 説明 | ぬれたものに、火 | 同上 |
| <a id="ch01-02288"></a>[ch01-02288](../../../js/laws.js#L198) | 名称 | 氷という言葉は ない | freeze |
| <a id="ch01-02289"></a>[ch01-02289](../../../js/laws.js#L198) | 説明 | ぬれたものから、熱をうばう | 同上 |
| <a id="ch01-02290"></a>[ch01-02290](../../../js/laws.js#L198) | 名称 | 氷のもと | melt |
| <a id="ch01-02291"></a>[ch01-02291](../../../js/laws.js#L198) | 説明 | 凍ったものに、火 | 同上 |
| <a id="ch01-02292"></a>[ch01-02292](../../../js/laws.js#L198) | 名称 | じゅうっ | sizzle |
| <a id="ch01-02293"></a>[ch01-02293](../../../js/laws.js#L198) | 説明 | 燃えているものに、水 | 同上 |
| <a id="ch01-02294"></a>[ch01-02294](../../../js/laws.js#L198) | 名称 | 焼け石 | hotstone |
| <a id="ch01-02295"></a>[ch01-02295](../../../js/laws.js#L198) | 説明 | 石に、火 | 同上 |
| <a id="ch01-02296"></a>[ch01-02296](../../../js/laws.js#L198) | 名称 | 石のひび | crack |
| <a id="ch01-02297"></a>[ch01-02297](../../../js/laws.js#L198) | 説明 | 焼けた石に、水 | 同上 |
| <a id="ch01-02298"></a>[ch01-02298](../../../js/laws.js#L198) | 名称 | よく燃えるもの | blaze |
| <a id="ch01-02299"></a>[ch01-02299](../../../js/laws.js#L198) | 説明 | 草木や ふわふわに、火 | 同上 |
| <a id="ch01-02300"></a>[ch01-02300](../../../js/laws.js#L198) | 名称 | 空とぶ ちょうちん | skyfire |
| <a id="ch01-02301"></a>[ch01-02301](../../../js/laws.js#L198) | 説明 | ういたものに、火 | 同上 |
| <a id="ch01-02302"></a>[ch01-02302](../../../js/laws.js#L198) | 名称 | ずしん！ | slam |
| <a id="ch01-02303"></a>[ch01-02303](../../../js/laws.js#L198) | 説明 | うかべて、重くする | 同上 |
| <a id="ch01-02304"></a>[ch01-02304](../../../js/laws.js#L198) | 名称 | ぐんぐん | sprout |
| <a id="ch01-02305"></a>[ch01-02305](../../../js/laws.js#L198) | 説明 | 草木に、水 | 同上 |
| <a id="ch01-02306"></a>[ch01-02306](../../../js/laws.js#L198) | 名称 | いい湯かげん | boil |
| <a id="ch01-02307"></a>[ch01-02307](../../../js/laws.js#L198) | 説明 | 水をたたえたものに、火 | 同上 |
| <a id="ch01-02308"></a>[ch01-02308](../../../js/laws.js#L199) | 名称 | 空とぶ夢 | dreamfloat |
| <a id="ch01-02309"></a>[ch01-02309](../../../js/laws.js#L199) | 説明 | 眠っているものを、うかべる | 同上 |
| <a id="ch01-02310"></a>[ch01-02310](../../../js/laws.js#L199) | 名称 | 島みたい | bigballoon |
| <a id="ch01-02311"></a>[ch01-02311](../../../js/laws.js#L199) | 説明 | とても大きなものを、うかべる | 同上 |
| <a id="ch01-02312"></a>[ch01-02312](../../../js/laws.js#L199) | 名称 | 氷やぶり | burstice |
| <a id="ch01-02313"></a>[ch01-02313](../../../js/laws.js#L199) | 説明 | 凍ったものを、大きくする | 同上 |
| <a id="ch01-02314"></a>[ch01-02314](../../../js/laws.js#L199) | 名称 | 氷も 水 | icedry |
| <a id="ch01-02315"></a>[ch01-02315](../../../js/laws.js#L199) | 説明 | 凍ったものを、かわかす | 同上 |
| <a id="ch01-02316"></a>[ch01-02316](../../../js/laws.js#L199) | 名称 | 花ざかり | bloom |
| <a id="ch01-02317"></a>[ch01-02317](../../../js/laws.js#L199) | 説明 | 草木に、草木 | 同上 |
| <a id="ch01-02318"></a>[ch01-02318](../../../js/laws.js#L199) | 名称 | 頭に花 | flowerhead |
| <a id="ch01-02319"></a>[ch01-02319](../../../js/laws.js#L199) | 説明 | 人に、草木 | 同上 |
| <a id="ch01-02320"></a>[ch01-02320](../../../js/laws.js#L199) | 名称 | 苔のじゅうたん | moss |
| <a id="ch01-02321"></a>[ch01-02321](../../../js/laws.js#L199) | 説明 | ぬれた石に、草木 | 同上 |
| <a id="ch01-02322"></a>[ch01-02322](../../../js/laws.js#L199) | 名称 | 早すぎた春 | ashes |
| <a id="ch01-02323"></a>[ch01-02323](../../../js/laws.js#L199) | 説明 | 燃えているものに、草木 | 同上 |
| <a id="ch01-02324"></a>[ch01-02324](../../../js/laws.js#L199) | 名称 | かちこち | petrify |
| <a id="ch01-02325"></a>[ch01-02325](../../../js/laws.js#L199) | 説明 | いきものを、石に | 同上 |
| <a id="ch01-02326"></a>[ch01-02326](../../../js/laws.js#L199) | 名称 | 石は うかない | stonefall |
| <a id="ch01-02327"></a>[ch01-02327](../../../js/laws.js#L199) | 説明 | ういたいきものを、石に | 同上 |
| <a id="ch01-02328"></a>[ch01-02328](../../../js/laws.js#L199) | 名称 | 石が とけた | unstone |
| <a id="ch01-02329"></a>[ch01-02329](../../../js/laws.js#L199) | 説明 | 石になったものを、やわらかく | 同上 |
| <a id="ch01-02330"></a>[ch01-02330](../../../js/laws.js#L199) | 名称 | おもちの石 | soften |
| <a id="ch01-02331"></a>[ch01-02331](../../../js/laws.js#L199) | 説明 | 石を、やわらかく | 同上 |
| <a id="ch01-02332"></a>[ch01-02332](../../../js/laws.js#L199) | 名称 | ぼよーん | bounce |
| <a id="ch01-02333"></a>[ch01-02333](../../../js/laws.js#L199) | 説明 | やわらかくして、うかべて、落とす | 同上 |
| <a id="ch01-02334"></a>[ch01-02334](../../../js/laws.js#L199) | 名称 | 石の花 | petal |
| <a id="ch01-02335"></a>[ch01-02335](../../../js/laws.js#L199) | 説明 | 草木を、石に | 同上 |
| <a id="ch01-02336"></a>[ch01-02336](../../../js/laws.js#L200) | 名称 | 焼けあとの芽 | regrow |
| <a id="ch01-02337"></a>[ch01-02337](../../../js/laws.js#L200) | 説明 | 焼けた草木を、なおす | 同上 |
| <a id="ch01-02338"></a>[ch01-02338](../../../js/laws.js#L200) | 名称 | こなごな | shatter |
| <a id="ch01-02339"></a>[ch01-02339](../../../js/laws.js#L200) | 説明 | 凍ったものを、こわす | 同上 |
| <a id="ch01-02340"></a>[ch01-02340](../../../js/laws.js#L200) | 名称 | 手のひらの虹 | rainbow |
| <a id="ch01-02341"></a>[ch01-02341](../../../js/laws.js#L200) | 説明 | 光と、水 | 同上 |
| <a id="ch01-02342"></a>[ch01-02342](../../../js/laws.js#L200) | 名称 | 石のランプ | jewel |
| <a id="ch01-02343"></a>[ch01-02343](../../../js/laws.js#L200) | 説明 | 石に、光 | 同上 |
| <a id="ch01-02344"></a>[ch01-02344](../../../js/laws.js#L200) | 名称 | 氷のシャンデリア | icelight |
| <a id="ch01-02345"></a>[ch01-02345](../../../js/laws.js#L200) | 説明 | 凍ったものに、光 | 同上 |
| <a id="ch01-02346"></a>[ch01-02346](../../../js/laws.js#L200) | 名称 | まぶしい！ | dazzle |
| <a id="ch01-02347"></a>[ch01-02347](../../../js/laws.js#L200) | 説明 | とても強い光 | 同上 |
| <a id="ch01-02348"></a>[ch01-02348](../../../js/laws.js#L200) | 名称 | こんにちは | born |
| <a id="ch01-02349"></a>[ch01-02349](../../../js/laws.js#L200) | 説明 | ものに、いのち | 同上 |
| <a id="ch01-02350"></a>[ch01-02350](../../../js/laws.js#L200) | 名称 | とどかない言葉 | forbid |
| <a id="ch01-02351"></a>[ch01-02351](../../../js/laws.js#L200) | 説明 | 生まれたいのちに、ノン | 同上 |
| <a id="ch01-02352"></a>[ch01-02352](../../../js/laws.js#L200) | 名称 | ついてくる | pal |
| <a id="ch01-02353"></a>[ch01-02353](../../../js/laws.js#L200) | 説明 | ものを、なかまに | 同上 |
| <a id="ch01-02354"></a>[ch01-02354](../../../js/laws.js#L200) | 名称 | つたわる雷 | bigzap |
| <a id="ch01-02355"></a>[ch01-02355](../../../js/laws.js#L200) | 説明 | ぬれたものに、雷 | 同上 |
| <a id="ch01-02356"></a>[ch01-02356](../../../js/laws.js#L200) | 名称 | 雷雲ごっこ | thunderlamp |
| <a id="ch01-02357"></a>[ch01-02357](../../../js/laws.js#L200) | 説明 | ういたものに、雷 | 同上 |
| <a id="ch01-02358"></a>[ch01-02358](../../../js/laws.js#L200) | 名称 | 石は 雷を しらない | ground |
| <a id="ch01-02359"></a>[ch01-02359](../../../js/laws.js#L200) | 説明 | 石に、雷 | 同上 |
| <a id="ch01-02360"></a>[ch01-02360](../../../js/laws.js#L200) | 名称 | 影だけ | vanish |
| <a id="ch01-02361"></a>[ch01-02361](../../../js/laws.js#L200) | 説明 | ものを、かくす | 同上 |
| <a id="ch01-02362"></a>[ch01-02362](../../../js/laws.js#L200) | 名称 | そこに いた | reveal |
| <a id="ch01-02363"></a>[ch01-02363](../../../js/laws.js#L200) | 説明 | かくれたものを、あらわす | 同上 |

<!-- story:auto:end -->
