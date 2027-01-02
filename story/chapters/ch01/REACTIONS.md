# 第一章　魔法への反応・戦闘時の文章

[章の索引](README.md) ・ [進行台本](SCRIPT.md) ・ [任意会話・物の説明](OPTIONAL.md) ・ [点検表](generated/REVIEW.md)

**引き方**　ID は出典へ、資料内の参照は `REACTIONS.md#ch01-番号`。同上は直前の行の条件と同じ。戦闘の数値と演出結果を含む式は表示前の形を載せる。汎用の結果文や行動ログの引用符内は話者を推測して分割しない。区分欄の「助言」「吹き出し」は通常の顔付き会話と別の表示。

## 探索での発話順

1. [巻き込み警告](../../../js/play.js#L17) は選び方と言葉、人の有無、既に警告した組に依存。詠唱後は [反応処理](../../../js/react.js#L38) で直近の結果に反応できる対象を探す。本人表の右端は種類と出来事。専用候補がなければ人物は既定、生き物などでは確率で既定を試す。回数を候補数で割った余りで一つ選ぶ。
2. 最後の対象が人物なら一時表情は scorch・slam が pain、wet・sizzle が pout、float はニルスが worry で他は laugh、warm が shy、heal・refresh が happy、unpal が sad、forbid が worry、その他は wow。別対象も専用文で反応できるが、こちらに同じ表情を強制しない。表にない表情を normal と補わない。
3. 二人が既に話していれば終了。[周囲の人](../../../js/react.js#L43) は不在・睡眠・石・氷・発話済みを除外。対象指定を共通より優先し、同点なら巡回。共通文は既読と回数で抑止がある。「任意」には regain の除外と風車の条件がある。表示時は happy。
4. 先生たちの課題ごとの助言は [本筋の near・coach](SCRIPT.md)、復元に続く発話は [寄り道](OPTIONAL.md#restore) を参照。

## 戦闘での発話順

- [会話の配役](../../../js/fight.js#L32) は表の話者が倒れた、眠った、不在などの場合に相方へ交代し、どちらも発話できなければ省略。初見の see はニルス。未解決の相手では3ターン以降の hint、5ターン以降の既知語を使う提案に別の条件があり、後者を先に判定する。2ターン目の作戦の助言にも条件がある。
- [惜しい手](../../../js/fight.js#L41) は [nearLine](../../../js/bestiary.js#L79) が呪文の順で一致を探す。マイナス記号はノン、env は周辺の物を狙ったとき。同じ文は抑止され得る。[魔物別の表](#beasts) は why、tip、抵抗・和解・退場、敵の行動など。LN は仲間の行動時の候補。{n} などは実行時に差し替わる。
- [敗北理由](../../../js/fight.js#L137) は専用文 → 声の残量 → 敵の数 → 溜め → 個別の tip 等。専用戦闘の発話は [シカ](SCRIPT.md#r3)・[リブラ](SCRIPT.md#b1)・[決闘](OPTIONAL.md#quest) へ。分岐条件は静的に追える範囲の抜粋であり、到達や頻度を保証しない。

以下は自動生成。発話順と表情の注記は [検証記録](VERIFICATION.md) と合わせて更新する。

<!-- story:auto:start -->

[魔法を受けた本人](#target) ・ [周囲からの一言](#observer) ・ [共通の案内・戦闘設定](#guide) ・ [探索時の警告・反応](#explore) ・ [魔物別の仲間の助言](#advice) ・ [魔物の情報・戦闘時の個別文](#beasts) ・ [戦闘の会話・行動・敗北時の助言](#fight) ・ [戦闘結果・効かなかったとき](#battle) ・ [魔法の結果文](#laws)

<a id="target"></a>

## 魔法を受けた本人

| ID・出典 | 区分／話者 | 原文・指示 | 呼出箇所・条件 |
|---|---|---|---|
| <a id="ch01-01516"></a>[ch01-01516](../../../js/react.js#L8) | 吹き出し<br>フィン / fin | うわっ、自分に かけちゃった！ | fin.float |
| <a id="ch01-01517"></a>[ch01-01517](../../../js/react.js#L8) | 吹き出し<br>フィン / fin | ……すこしだけ、空が 近い。 | 同上 |
| <a id="ch01-01518"></a>[ch01-01518](../../../js/react.js#L8) | 吹き出し<br>フィン / fin | た、高い 高い！ | fin.higher |
| <a id="ch01-01519"></a>[ch01-01519](../../../js/react.js#L8) | 吹き出し<br>フィン / fin | あちちち！ なんで 自分に！？ | fin.scorch |
| <a id="ch01-01520"></a>[ch01-01520](../../../js/react.js#L8) | 吹き出し<br>フィン / fin | つめたっ。……目は さめた。 | fin.wet |
| <a id="ch01-01521"></a>[ch01-01521](../../../js/react.js#L8) | 吹き出し<br>フィン / fin | すう…………すう…… | fin.sleep |
| <a id="ch01-01522"></a>[ch01-01522](../../../js/react.js#L8) | 吹き出し<br>フィン / fin | ……はっ。いま、寝てた？ | fin.wake |
| <a id="ch01-01523"></a>[ch01-01523](../../../js/react.js#L8) | 吹き出し<br>フィン / fin | （……うごけない。しずかだ。） | fin.petrify |
| <a id="ch01-01524"></a>[ch01-01524](../../../js/react.js#L8) | 吹き出し<br>フィン / fin | ぷはっ！ 石になるって、こんな感じなんだ。 | fin.unstone |
| <a id="ch01-01525"></a>[ch01-01525](../../../js/react.js#L8) | 吹き出し<br>フィン / fin | うわ、みんなが ちいさい！ | fin.grow |
| <a id="ch01-01526"></a>[ch01-01526](../../../js/react.js#L8) | 吹き出し<br>フィン / fin | つくえの下って、こんなに 広かったのか。 | fin.shrink |
| <a id="ch01-01527"></a>[ch01-01527](../../../js/react.js#L8) | 吹き出し<br>フィン / fin | いてて……着地も 考えなきゃ。 | fin.slam |
| <a id="ch01-01528"></a>[ch01-01528](../../../js/react.js#L8) | 吹き出し<br>フィン / fin | さ、さ、さむ、い…… | fin.freeze |
| <a id="ch01-01529"></a>[ch01-01529](../../../js/react.js#L8) | 吹き出し<br>フィン / fin | ……頭、重い。花？ | fin.flowerhead |
| <a id="ch01-01530"></a>[ch01-01530](../../../js/react.js#L8) | 吹き出し<br>フィン / fin | まぶしい。……本を読むのには いいかも。 | fin.shine |
| <a id="ch01-01531"></a>[ch01-01531](../../../js/react.js#L8) | 吹き出し<br>フィン / fin | びりっと きた！ 髪が もっと はねた！ | fin.zap |
| <a id="ch01-01532"></a>[ch01-01532](../../../js/react.js#L8) | 吹き出し<br>フィン / fin | ぬれたまま 雷は、だめ、ぜったい…… | fin.bigzap |
| <a id="ch01-01533"></a>[ch01-01533](../../../js/react.js#L8) | 吹き出し<br>フィン / fin | ……あれ？ ぼくの手が、ない。 | fin.vanish |
| <a id="ch01-01534"></a>[ch01-01534](../../../js/react.js#L8) | 吹き出し<br>フィン / fin | あ、もどった。 | fin.reveal |
| <a id="ch01-01535"></a>[ch01-01535](../../../js/react.js#L8) | 吹き出し<br>フィン / fin | らくに なった。 | fin.heal |
| <a id="ch01-01536"></a>[ch01-01536](../../../js/react.js#L8) | 吹き出し<br>フィン / fin | うん、げんき！ | fin.refresh |
| <a id="ch01-01537"></a>[ch01-01537](../../../js/react.js#L8) | 吹き出し<br>フィン / fin | 胸が、ぽかぽかする。 | fin.warm |
| <a id="ch01-01538"></a>[ch01-01538](../../../js/react.js#L8) | 吹き出し<br>フィン / fin | ……自分にも、言えないや。 | fin.cannot |
| <a id="ch01-01539"></a>[ch01-01539](../../../js/react.js#L8) | 吹き出し<br>フィン / fin | うわああああっ！ | fin.fly |
| <a id="ch01-01540"></a>[ch01-01540](../../../js/react.js#L8) | 吹き出し<br>フィン / fin | うわああああっ！ | fin.crash |
| <a id="ch01-01541"></a>[ch01-01541](../../../js/react.js#L8) | 吹き出し<br>フィン / fin | ふう、かわいた。 | fin.dry |
| <a id="ch01-01542"></a>[ch01-01542](../../../js/react.js#L8) | 吹き出し<br>フィン / fin | か、体が……ずっしり…… | fin.heavy |
| <a id="ch01-01543"></a>[ch01-01543](../../../js/react.js#L8) | 吹き出し<br>フィン / fin | よっ……と。 | fin.land |
| <a id="ch01-01544"></a>[ch01-01544](../../../js/react.js#L8) | 吹き出し<br>フィン / fin | た、たすかった…… | fin.melt |
| <a id="ch01-01545"></a>[ch01-01545](../../../js/react.js#L8) | 吹き出し<br>フィン / fin | ぐにゃ〜〜…… | fin.floppy |
| <a id="ch01-01546"></a>[ch01-01546](../../../js/react.js#L8) | 吹き出し<br>フィン / fin | まわりが、夕方みたいだ。 | fin.shade |
| <a id="ch01-01547"></a>[ch01-01547](../../../js/react.js#L9) | 吹き出し<br>ロッタ / lotta | あははは！ 浮いてる！ もっと 高く！ | lotta.float |
| <a id="ch01-01548"></a>[ch01-01548](../../../js/react.js#L9) | 吹き出し<br>ロッタ / lotta | うわーい！ 見て見て、逆立ち！ | 同上 |
| <a id="ch01-01549"></a>[ch01-01549](../../../js/react.js#L9) | 吹き出し<br>ロッタ / lotta | いえーい！ 屋根、こえた！ | lotta.higher |
| <a id="ch01-01550"></a>[ch01-01550](../../../js/react.js#L9) | 吹き出し<br>ロッタ / lotta | うわーい、でっかく 浮いてる！ | lotta.bigballoon |
| <a id="ch01-01551"></a>[ch01-01551](../../../js/react.js#L9) | 吹き出し<br>ロッタ / lotta | 火？ へーき へーき。鍛冶屋の子だもん！ | lotta.scorch |
| <a id="ch01-01552"></a>[ch01-01552](../../../js/react.js#L9) | 吹き出し<br>ロッタ / lotta | あったかーい。 | 同上 |
| <a id="ch01-01553"></a>[ch01-01553](../../../js/react.js#L9) | 吹き出し<br>ロッタ / lotta | あーっ、せっかくの火が！ | lotta.sizzle |
| <a id="ch01-01554"></a>[ch01-01554](../../../js/react.js#L9) | 吹き出し<br>ロッタ / lotta | つめたーい！ やったなー！ | lotta.wet |
| <a id="ch01-01555"></a>[ch01-01555](../../../js/react.js#L9) | 吹き出し<br>ロッタ / lotta | ぶるぶるぶるっ！（しぶきが とんだ） | 同上 |
| <a id="ch01-01556"></a>[ch01-01556](../../../js/react.js#L9) | 吹き出し<br>ロッタ / lotta | もう びしょびしょだってば！ | lotta.splash |
| <a id="ch01-01557"></a>[ch01-01557](../../../js/react.js#L9) | 吹き出し<br>ロッタ / lotta | ぐおー……ハンマー……もう一本…… | lotta.sleep |
| <a id="ch01-01558"></a>[ch01-01558](../../../js/react.js#L9) | 吹き出し<br>ロッタ / lotta | むにゃ……それは……焼きすぎ…… | lotta.deeper |
| <a id="ch01-01559"></a>[ch01-01559](../../../js/react.js#L9) | 吹き出し<br>ロッタ / lotta | はっ！ ごはん！？ | lotta.wake |
| <a id="ch01-01560"></a>[ch01-01560](../../../js/react.js#L9) | 吹き出し<br>ロッタ / lotta | つめたっ！？ 朝！？ | lotta.wetwake |
| <a id="ch01-01561"></a>[ch01-01561](../../../js/react.js#L9) | 吹き出し<br>ロッタ / lotta | （かっこいいポーズのまま 石になっている） | lotta.petrify |
| <a id="ch01-01562"></a>[ch01-01562](../../../js/react.js#L9) | 吹き出し<br>ロッタ / lotta | ふーっ。いまの ポーズ、かっこよかった？ | lotta.unstone |
| <a id="ch01-01563"></a>[ch01-01563](../../../js/react.js#L9) | 吹き出し<br>ロッタ / lotta | （ずしん！ と 落ちた。石なので 平気らしい） | lotta.stonefall |
| <a id="ch01-01564"></a>[ch01-01564](../../../js/react.js#L9) | 吹き出し<br>ロッタ / lotta | おおお！ あたし、巨人！ どすーん！ どすーん！ | lotta.grow |
| <a id="ch01-01565"></a>[ch01-01565](../../../js/react.js#L9) | 吹き出し<br>ロッタ / lotta | ちょっと！ ハンマーのほうが 大きいんだけど！ | lotta.shrink |
| <a id="ch01-01566"></a>[ch01-01566](../../../js/react.js#L9) | 吹き出し<br>ロッタ / lotta | まだ いける！ ……いけない？ | lotta.capbig |
| <a id="ch01-01567"></a>[ch01-01567](../../../js/react.js#L9) | 吹き出し<br>ロッタ / lotta | いったーい！ もう、おしりが 割れた！ | lotta.slam |
| <a id="ch01-01568"></a>[ch01-01568](../../../js/react.js#L9) | 吹き出し<br>ロッタ / lotta | ずどん！ ……はあ、びっくりした。 | 同上 |
| <a id="ch01-01569"></a>[ch01-01569](../../../js/react.js#L9) | 吹き出し<br>ロッタ / lotta | よっ！ 着地、まんてん！ | lotta.land |
| <a id="ch01-01570"></a>[ch01-01570](../../../js/react.js#L9) | 吹き出し<br>ロッタ / lotta | あ、足が 地面に めりこむ……！ | lotta.heavy |
| <a id="ch01-01571"></a>[ch01-01571](../../../js/react.js#L9) | 吹き出し<br>ロッタ / lotta | か、か、かちこち…… | lotta.freeze |
| <a id="ch01-01572"></a>[ch01-01572](../../../js/react.js#L9) | 吹き出し<br>ロッタ / lotta | はー！ 生きかえった！ | lotta.melt |
| <a id="ch01-01573"></a>[ch01-01573](../../../js/react.js#L9) | 吹き出し<br>ロッタ / lotta | あつっ！ さうな みたい！ | lotta.steam |
| <a id="ch01-01574"></a>[ch01-01574](../../../js/react.js#L9) | 吹き出し<br>ロッタ / lotta | ひゃっ、せなかに 氷 入れた みたい！ | lotta.chill |
| <a id="ch01-01575"></a>[ch01-01575](../../../js/react.js#L9) | 吹き出し<br>ロッタ / lotta | え、花！？ 似合う？ 似合うよね！？ | lotta.flowerhead |
| <a id="ch01-01576"></a>[ch01-01576](../../../js/react.js#L9) | 吹き出し<br>ロッタ / lotta | 頭が お花畑！ | lotta.bloom |
| <a id="ch01-01577"></a>[ch01-01577](../../../js/react.js#L9) | 吹き出し<br>ロッタ / lotta | あたしの花、燃えた…… | lotta.ashes |
| <a id="ch01-01578"></a>[ch01-01578](../../../js/react.js#L9) | 吹き出し<br>ロッタ / lotta | まぶしっ！ あたし、光ってる！？ ついに！？ | lotta.shine |
| <a id="ch01-01579"></a>[ch01-01579](../../../js/react.js#L9) | 吹き出し<br>ロッタ / lotta | うわ、自分で 自分が まぶしい！ | lotta.dazzle |
| <a id="ch01-01580"></a>[ch01-01580](../../../js/react.js#L9) | 吹き出し<br>ロッタ / lotta | にじ！ あたしから にじ！ | lotta.rainbow |
| <a id="ch01-01581"></a>[ch01-01581](../../../js/react.js#L9) | 吹き出し<br>ロッタ / lotta | あばばばば！ ……たのしい かも。 | lotta.zap |
| <a id="ch01-01582"></a>[ch01-01582](../../../js/react.js#L9) | 吹き出し<br>ロッタ / lotta | あばばばばばば！！ ぬれてる ときは やめて！！ | lotta.bigzap |
| <a id="ch01-01583"></a>[ch01-01583](../../../js/react.js#L9) | 吹き出し<br>ロッタ / lotta | おおー、傷が すーっと！ ありがと！ | lotta.heal |
| <a id="ch01-01584"></a>[ch01-01584](../../../js/react.js#L9) | 吹き出し<br>ロッタ / lotta | げんき ばいぞう！ 腕ずもう しよ！ | lotta.refresh |
| <a id="ch01-01585"></a>[ch01-01585](../../../js/react.js#L9) | 吹き出し<br>ロッタ / lotta | えへへ……なに、急に。てれるじゃん。 | lotta.warm |
| <a id="ch01-01586"></a>[ch01-01586](../../../js/react.js#L9) | 吹き出し<br>ロッタ / lotta | え……うそ、だよね？ 冗談だよね？ | lotta.unpal |
| <a id="ch01-01587"></a>[ch01-01587](../../../js/react.js#L9) | 吹き出し<br>ロッタ / lotta | ……いまの、耳に のこるやつだよ。もう言わないで。 | 同上 |
| <a id="ch01-01588"></a>[ch01-01588](../../../js/react.js#L9) | 吹き出し<br>ロッタ / lotta | え？ あれ？ あたし どこ？ ここに いるよ！？ | lotta.vanish |
| <a id="ch01-01589"></a>[ch01-01589](../../../js/react.js#L9) | 吹き出し<br>ロッタ / lotta | ばあ！ | lotta.reveal |
| <a id="ch01-01590"></a>[ch01-01590](../../../js/react.js#L9) | 吹き出し<br>ロッタ / lotta | ……？ いま、なにか 言おうとした？ | lotta.cannot |
| <a id="ch01-01591"></a>[ch01-01591](../../../js/react.js#L9) | 吹き出し<br>ロッタ / lotta | ぴたっ。……はい、動きません。 | lotta.pin |
| <a id="ch01-01592"></a>[ch01-01592](../../../js/react.js#L9) | 吹き出し<br>ロッタ / lotta | ひゃっほーーう！ | lotta.fly |
| <a id="ch01-01593"></a>[ch01-01593](../../../js/react.js#L9) | 吹き出し<br>ロッタ / lotta | いっけえええ！ | lotta.crash |
| <a id="ch01-01594"></a>[ch01-01594](../../../js/react.js#L9) | 吹き出し<br>ロッタ / lotta | ふにゃあ〜〜。立てない〜〜。 | lotta.floppy |
| <a id="ch01-01595"></a>[ch01-01595](../../../js/react.js#L9) | 吹き出し<br>ロッタ / lotta | うおおお！ 走ってくる！ | lotta.lively |
| <a id="ch01-01596"></a>[ch01-01596](../../../js/react.js#L9) | 吹き出し<br>ロッタ / lotta | ……フィン？ いま、すごく こわい顔 してた。 | lotta.forbid |
| <a id="ch01-01597"></a>[ch01-01597](../../../js/react.js#L9) | 吹き出し<br>ロッタ / lotta | からっと したー！ | lotta.dry |
| <a id="ch01-01598"></a>[ch01-01598](../../../js/react.js#L9) | 吹き出し<br>ロッタ / lotta | ちえっ、もう 光らないの？ | lotta.dim |
| <a id="ch01-01599"></a>[ch01-01599](../../../js/react.js#L9) | 吹き出し<br>ロッタ / lotta | 急に 夕方？ | lotta.shade |
| <a id="ch01-01600"></a>[ch01-01600](../../../js/react.js#L9) | 吹き出し<br>ロッタ / lotta | かみなり雲 ロッタ、参上！ | lotta.thunderlamp |
| <a id="ch01-01601"></a>[ch01-01601](../../../js/react.js#L10) | 吹き出し<br>ニルス / nils | ……あ。浮いた。……ぼくの影、下に あるね。 | nils.float |
| <a id="ch01-01602"></a>[ch01-01602](../../../js/react.js#L10) | 吹き出し<br>ニルス / nils | ……ここなら、みんなの 顔が 見える。 | 同上 |
| <a id="ch01-01603"></a>[ch01-01603](../../../js/react.js#L10) | 吹き出し<br>ニルス / nils | ……ちょっと、高いな。 | nils.higher |
| <a id="ch01-01604"></a>[ch01-01604](../../../js/react.js#L10) | 吹き出し<br>ニルス / nils | あつ……っ。……ちいさく 悲鳴、あげたんだけど。 | nils.scorch |
| <a id="ch01-01605"></a>[ch01-01605](../../../js/react.js#L10) | 吹き出し<br>ニルス / nils | ……雨かと 思った。 | nils.wet |
| <a id="ch01-01606"></a>[ch01-01606](../../../js/react.js#L10) | 吹き出し<br>ニルス / nils | ……前髪から、しずくが。 | 同上 |
| <a id="ch01-01607"></a>[ch01-01607](../../../js/react.js#L10) | 吹き出し<br>ニルス / nils | ……もう、これ以上 ぬれないよ。 | nils.splash |
| <a id="ch01-01608"></a>[ch01-01608](../../../js/react.js#L10) | 吹き出し<br>ニルス / nils | ……すう。（寝息も しずかだ） | nils.sleep |
| <a id="ch01-01609"></a>[ch01-01609](../../../js/react.js#L10) | 吹き出し<br>ニルス / nils | ……忘れられて、置いていかれた夢 見た。 | nils.wake |
| <a id="ch01-01610"></a>[ch01-01610](../../../js/react.js#L10) | 吹き出し<br>ニルス / nils | ……！ ……おはよう。 | nils.wetwake |
| <a id="ch01-01611"></a>[ch01-01611](../../../js/react.js#L10) | 吹き出し<br>ニルス / nils | （石像に なった。だれかが 帽子を かけていきそうだ） | nils.petrify |
| <a id="ch01-01612"></a>[ch01-01612](../../../js/react.js#L10) | 吹き出し<br>ニルス / nils | ……石のときの ほうが、目立ってた 気がする。 | nils.unstone |
| <a id="ch01-01613"></a>[ch01-01613](../../../js/react.js#L10) | 吹き出し<br>ニルス / nils | ……大きいと、見つけてもらえる。……わるくないね。 | nils.grow |
| <a id="ch01-01614"></a>[ch01-01614](../../../js/react.js#L10) | 吹き出し<br>ニルス / nils | ……ふまないでね。 | nils.shrink |
| <a id="ch01-01615"></a>[ch01-01615](../../../js/react.js#L10) | 吹き出し<br>ニルス / nils | いた……。……うん、平気。 | nils.slam |
| <a id="ch01-01616"></a>[ch01-01616](../../../js/react.js#L10) | 吹き出し<br>ニルス / nils | ……ただいま、地面。 | nils.land |
| <a id="ch01-01617"></a>[ch01-01617](../../../js/react.js#L10) | 吹き出し<br>ニルス / nils | ……重い。……でも、ここに いる感じが する。 | nils.heavy |
| <a id="ch01-01618"></a>[ch01-01618](../../../js/react.js#L10) | 吹き出し<br>ニルス / nils | …………（まばたきだけ している） | nils.freeze |
| <a id="ch01-01619"></a>[ch01-01619](../../../js/react.js#L10) | 吹き出し<br>ニルス / nils | ……ありがとう。 | nils.melt |
| <a id="ch01-01620"></a>[ch01-01620](../../../js/react.js#L10) | 吹き出し<br>ニルス / nils | ……すずしい。 | nils.chill |
| <a id="ch01-01621"></a>[ch01-01621](../../../js/react.js#L10) | 吹き出し<br>ニルス / nils | ……花。……これなら、点呼で 気づかれるかな。 | nils.flowerhead |
| <a id="ch01-01622"></a>[ch01-01622](../../../js/react.js#L10) | 吹き出し<br>ニルス / nils | ……ふえた。 | nils.bloom |
| <a id="ch01-01623"></a>[ch01-01623](../../../js/react.js#L10) | 吹き出し<br>ニルス / nils | ……目立つ。……ちょっと、はずかしい。 | nils.shine |
| <a id="ch01-01624"></a>[ch01-01624](../../../js/react.js#L10) | 吹き出し<br>ニルス / nils | ……見えすぎ、じゃないかな。 | nils.dazzle |
| <a id="ch01-01625"></a>[ch01-01625](../../../js/react.js#L10) | 吹き出し<br>ニルス / nils | ……きれい。ぼくから 出たとは 思えない。 | nils.rainbow |
| <a id="ch01-01626"></a>[ch01-01626](../../../js/react.js#L10) | 吹き出し<br>ニルス / nils | ……っ！ ……髪、逆立ってる？ | nils.zap |
| <a id="ch01-01627"></a>[ch01-01627](../../../js/react.js#L10) | 吹き出し<br>ニルス / nils | ………………ひどい。 | nils.bigzap |
| <a id="ch01-01628"></a>[ch01-01628](../../../js/react.js#L10) | 吹き出し<br>ニルス / nils | ……うん。あったかい。母さんの声 みたい。 | nils.heal |
| <a id="ch01-01629"></a>[ch01-01629](../../../js/react.js#L10) | 吹き出し<br>ニルス / nils | ……ありがとう。元気だよ。 | nils.refresh |
| <a id="ch01-01630"></a>[ch01-01630](../../../js/react.js#L10) | 吹き出し<br>ニルス / nils | ……うん。……ここに いて、いいんだね。 | nils.warm |
| <a id="ch01-01631"></a>[ch01-01631](../../../js/react.js#L10) | 吹き出し<br>ニルス / nils | ……。……うん。慣れてる。 | nils.unpal |
| <a id="ch01-01632"></a>[ch01-01632](../../../js/react.js#L10) | 吹き出し<br>ニルス / nils | ……いまのは、聞こえなかった ことに する。 | 同上 |
| <a id="ch01-01633"></a>[ch01-01633](../../../js/react.js#L10) | 吹き出し<br>ニルス / nils | ……あ。これ、いつもと あんまり 変わらないな。 | nils.vanish |
| <a id="ch01-01634"></a>[ch01-01634](../../../js/react.js#L10) | 吹き出し<br>ニルス / nils | ……見つけてくれて、ありがとう。 | nils.reveal |
| <a id="ch01-01635"></a>[ch01-01635](../../../js/react.js#L10) | 吹き出し<br>ニルス / nils | ……もう、かくれてるよ。 | nils.hidden |
| <a id="ch01-01636"></a>[ch01-01636](../../../js/react.js#L10) | 吹き出し<br>ニルス / nils | ……いいんだ。言わなくて。 | nils.cannot |
| <a id="ch01-01637"></a>[ch01-01637](../../../js/react.js#L10) | 吹き出し<br>ニルス / nils | ……動かないのは、とくい。 | nils.pin |
| <a id="ch01-01638"></a>[ch01-01638](../../../js/react.js#L10) | 吹き出し<br>ニルス / nils | え、ぼく？ うわあああ…… | nils.fly |
| <a id="ch01-01639"></a>[ch01-01639](../../../js/react.js#L10) | 吹き出し<br>ニルス / nils | え、ぼく？ うわあああ…… | nils.crash |
| <a id="ch01-01640"></a>[ch01-01640](../../../js/react.js#L10) | 吹き出し<br>ニルス / nils | ……ふにゃ。 | nils.floppy |
| <a id="ch01-01641"></a>[ch01-01641](../../../js/react.js#L10) | 吹き出し<br>ニルス / nils | ……なんだか、走りたい。めずらしい。 | nils.lively |
| <a id="ch01-01642"></a>[ch01-01642](../../../js/react.js#L10) | 吹き出し<br>ニルス / nils | ……さらさら。 | nils.dry |
| <a id="ch01-01643"></a>[ch01-01643](../../../js/react.js#L10) | 吹き出し<br>ニルス / nils | ……ますます 見えなくなった かな。 | nils.shade |
| <a id="ch01-01644"></a>[ch01-01644](../../../js/react.js#L11) | 吹き出し<br>モルテン先生 / morten | ふむ、二度目だ。パンが 落ちないように 持っていてくれ。 | morten.float |
| <a id="ch01-01645"></a>[ch01-01645](../../../js/react.js#L11) | 吹き出し<br>モルテン先生 / morten | おっと！ ……うむ、トーストには ちょうどいい。 | morten.scorch |
| <a id="ch01-01646"></a>[ch01-01646](../../../js/react.js#L11) | 吹き出し<br>モルテン先生 / morten | ひげが しぼめるね。……いい 発音だ。 | morten.wet |
| <a id="ch01-01647"></a>[ch01-01647](../../../js/react.js#L11) | 吹き出し<br>モルテン先生 / morten | ぐう……それは……活用が……ちがう…… | morten.sleep |
| <a id="ch01-01648"></a>[ch01-01648](../../../js/react.js#L11) | 吹き出し<br>モルテン先生 / morten | ——であるからして！ ……寝ていないとも。 | morten.wake |
| <a id="ch01-01649"></a>[ch01-01649](../../../js/react.js#L11) | 吹き出し<br>モルテン先生 / morten | （石になっても、パンを にぎっている） | morten.petrify |
| <a id="ch01-01650"></a>[ch01-01650](../../../js/react.js#L11) | 吹き出し<br>モルテン先生 / morten | 貴重な体験だ。三十秒ほど、なにも考えずに すんだ。 | morten.unstone |
| <a id="ch01-01651"></a>[ch01-01651](../../../js/react.js#L11) | 吹き出し<br>モルテン先生 / morten | 天井が 近いな。ほこりが たまっている。 | morten.grow |
| <a id="ch01-01652"></a>[ch01-01652](../../../js/react.js#L11) | 吹き出し<br>モルテン先生 / morten | パンが 大きく見える。……すばらしい。 | morten.shrink |
| <a id="ch01-01653"></a>[ch01-01653](../../../js/react.js#L11) | 吹き出し<br>モルテン先生 / morten | （ひげに つららが できた） | morten.freeze |
| <a id="ch01-01654"></a>[ch01-01654](../../../js/react.js#L11) | 吹き出し<br>モルテン先生 / morten | おや。……妻が 見たら よろこぶな。 | morten.flowerhead |
| <a id="ch01-01655"></a>[ch01-01655](../../../js/react.js#L11) | 吹き出し<br>モルテン先生 / morten | これなら 夜でも 採点が できる。 | morten.shine |
| <a id="ch01-01656"></a>[ch01-01656](../../../js/react.js#L11) | 吹き出し<br>モルテン先生 / morten | ひげが！ ひげが ひろがった！ | morten.zap |
| <a id="ch01-01657"></a>[ch01-01657](../../../js/react.js#L11) | 吹き出し<br>モルテン先生 / morten | ……ぬらしてから、雷。よく 予習している。わたしで ためさなければ 満点だ。 | morten.bigzap |
| <a id="ch01-01658"></a>[ch01-01658](../../../js/react.js#L11) | 吹き出し<br>モルテン先生 / morten | 腰まで 治った！ 点を あげよう。 | morten.heal |
| <a id="ch01-01659"></a>[ch01-01659](../../../js/react.js#L11) | 吹き出し<br>モルテン先生 / morten | うん、いい 言葉だ。 | morten.refresh |
| <a id="ch01-01660"></a>[ch01-01660](../../../js/react.js#L11) | 吹き出し<br>モルテン先生 / morten | ……それでいい。言えない言葉が あるというのは、だいじな ことだ。 | morten.cannot |
| <a id="ch01-01661"></a>[ch01-01661](../../../js/react.js#L11) | 吹き出し<br>モルテン先生 / morten | その組み合わせだけは、声に ならない。……ならなくて、よかったと わたしは 思う。 | morten.forbid |
| <a id="ch01-01662"></a>[ch01-01662](../../../js/react.js#L11) | 吹き出し<br>モルテン先生 / morten | はは、先生は まだ 先生で いさせてくれ。 | morten.notyet |
| <a id="ch01-01663"></a>[ch01-01663](../../../js/react.js#L11) | 吹き出し<br>モルテン先生 / morten | うれしいね。では、パンを 半分。 | morten.pal |
| <a id="ch01-01664"></a>[ch01-01664](../../../js/react.js#L11) | 吹き出し<br>モルテン先生 / morten | おや、わたしが いない。……授業は 休みに しよう。 | morten.vanish |
| <a id="ch01-01665"></a>[ch01-01665](../../../js/react.js#L11) | 吹き出し<br>モルテン先生 / morten | おおおお、窓は あけて おいたかなーー | morten.fly |
| <a id="ch01-01666"></a>[ch01-01666](../../../js/react.js#L11) | 吹き出し<br>モルテン先生 / morten | おおおお！ | morten.crash |
| <a id="ch01-01667"></a>[ch01-01667](../../../js/react.js#L11) | 吹き出し<br>モルテン先生 / morten | ごほっ。……『着地』という言葉の 大切さだね。 | morten.slam |
| <a id="ch01-01668"></a>[ch01-01668](../../../js/react.js#L11) | 吹き出し<br>モルテン先生 / morten | パンを 食べすぎた ときの 感じだ。 | morten.heavy |
| <a id="ch01-01669"></a>[ch01-01669](../../../js/react.js#L12) | 吹き出し<br>ブリュン先生 / brun | ……ほう。わたしに。いい 度胸だ。 | brun.既定 |
| <a id="ch01-01670"></a>[ch01-01670](../../../js/react.js#L12) | 吹き出し<br>ブリュン先生 / brun | おろしな。……三つ 数えるうちにだ。 | brun.float |
| <a id="ch01-01671"></a>[ch01-01671](../../../js/react.js#L12) | 吹き出し<br>ブリュン先生 / brun | あとで 反省文。 | brun.sizzle |
| <a id="ch01-01672"></a>[ch01-01672](../../../js/react.js#L12) | 吹き出し<br>ブリュン先生 / brun | ……ぬれたね。校庭 十周。 | brun.wet |
| <a id="ch01-01673"></a>[ch01-01673](../../../js/react.js#L12) | 吹き出し<br>ブリュン先生 / brun | あまい。火は、もっと 腹から。 | brun.scorch |
| <a id="ch01-01674"></a>[ch01-01674](../../../js/react.js#L12) | 吹き出し<br>ブリュン先生 / brun | （立ったまま 眠っている。すきが ない） | brun.sleep |
| <a id="ch01-01675"></a>[ch01-01675](../../../js/react.js#L12) | 吹き出し<br>ブリュン先生 / brun | ふん。見晴らしが いいじゃないか。 | brun.grow |
| <a id="ch01-01676"></a>[ch01-01676](../../../js/react.js#L12) | 吹き出し<br>ブリュン先生 / brun | …………いま、なんと 思った？ | brun.shrink |
| <a id="ch01-01677"></a>[ch01-01677](../../../js/react.js#L12) | 吹き出し<br>ブリュン先生 / brun | ……。ま、わるくは ないね。 | brun.flowerhead |
| <a id="ch01-01678"></a>[ch01-01678](../../../js/react.js#L12) | 吹き出し<br>ブリュン先生 / brun | 気が きくじゃないか。 | brun.heal |
| <a id="ch01-01679"></a>[ch01-01679](../../../js/react.js#L12) | 吹き出し<br>ブリュン先生 / brun | （石になっても、にらまれている） | brun.petrify |
| <a id="ch01-01680"></a>[ch01-01680](../../../js/react.js#L12) | 吹き出し<br>ブリュン先生 / brun | ……よし。それを 言わない子に、わたしは 教えている。 | brun.cannot |
| <a id="ch01-01681"></a>[ch01-01681](../../../js/react.js#L13) | 吹き出し<br>オーディル校長 / odile | ふむ。 | odile.既定 |
| <a id="ch01-01682"></a>[ch01-01682](../../../js/react.js#L13) | 吹き出し<br>オーディル校長 / odile | 一、二、三……塔が よく 見える。 | odile.float |
| <a id="ch01-01683"></a>[ch01-01683](../../../js/react.js#L13) | 吹き出し<br>オーディル校長 / odile | ……また ぼうしかね。 | odile.scorch |
| <a id="ch01-01684"></a>[ch01-01684](../../../js/react.js#L13) | 吹き出し<br>オーディル校長 / odile | ……また ぼうしかね。 | odile.blaze |
| <a id="ch01-01685"></a>[ch01-01685](../../../js/react.js#L13) | 吹き出し<br>オーディル校長 / odile | （ぽた、ぽた）……うむ。よく 消えた。 | odile.sizzle |
| <a id="ch01-01686"></a>[ch01-01686](../../../js/react.js#L13) | 吹き出し<br>オーディル校長 / odile | （ぽた、ぽた）……雨の数も、数えておこう。 | odile.wet |
| <a id="ch01-01687"></a>[ch01-01687](../../../js/react.js#L13) | 吹き出し<br>オーディル校長 / odile | ……六……六……ろく……な…… | odile.sleep |
| <a id="ch01-01688"></a>[ch01-01688](../../../js/react.js#L13) | 吹き出し<br>オーディル校長 / odile | ——六つだ。……いま、わたしは なにか 言ったかね。 | odile.wake |
| <a id="ch01-01689"></a>[ch01-01689](../../../js/react.js#L13) | 吹き出し<br>オーディル校長 / odile | おお。塔の 高さに なってしまうな。 | odile.grow |
| <a id="ch01-01690"></a>[ch01-01690](../../../js/react.js#L13) | 吹き出し<br>オーディル校長 / odile | よいか。校長の えらさは、大きさでは ない。 | odile.shrink |
| <a id="ch01-01691"></a>[ch01-01691](../../../js/react.js#L13) | 吹き出し<br>オーディル校長 / odile | 花びらが、五まい。よろしい。 | odile.flowerhead |
| <a id="ch01-01692"></a>[ch01-01692](../../../js/react.js#L13) | 吹き出し<br>オーディル校長 / odile | （銅像に なる手間が はぶけた） | odile.petrify |
| <a id="ch01-01693"></a>[ch01-01693](../../../js/react.js#L13) | 吹き出し<br>オーディル校長 / odile | ……わたしを、消してはいけない。……消しては、いけないのだ。 | odile.vanish |
| <a id="ch01-01694"></a>[ch01-01694](../../../js/react.js#L14) | 吹き出し<br>ヘーゲル司書 / hegel | ……しーーっ。 | hegel.既定 |
| <a id="ch01-01695"></a>[ch01-01695](../../../js/react.js#L14) | 吹き出し<br>ヘーゲル司書 / hegel | ……本棚の 上の ほこりが 見えます。 | hegel.float |
| <a id="ch01-01696"></a>[ch01-01696](../../../js/react.js#L14) | 吹き出し<br>ヘーゲル司書 / hegel | …………水気は、本の 敵です。 | hegel.wet |
| <a id="ch01-01697"></a>[ch01-01697](../../../js/react.js#L14) | 吹き出し<br>ヘーゲル司書 / hegel | 火気 厳禁！！ ……しつれい。大きな声を。 | hegel.scorch |
| <a id="ch01-01698"></a>[ch01-01698](../../../js/react.js#L14) | 吹き出し<br>ヘーゲル司書 / hegel | （片足で 立ったまま 眠っている。いつもと 同じだ） | hegel.sleep |
| <a id="ch01-01699"></a>[ch01-01699](../../../js/react.js#L14) | 吹き出し<br>ヘーゲル司書 / hegel | ……。 | hegel.sil |
| <a id="ch01-01700"></a>[ch01-01700](../../../js/react.js#L14) | 吹き出し<br>ヘーゲル司書 / hegel | ……栞に しましょう。 | hegel.flowerhead |
| <a id="ch01-01701"></a>[ch01-01701](../../../js/react.js#L14) | 吹き出し<br>ヘーゲル司書 / hegel | ……読書灯が 一本 浮きますね。 | hegel.shine |
| <a id="ch01-01702"></a>[ch01-01702](../../../js/react.js#L14) | 吹き出し<br>ヘーゲル司書 / hegel | ……いちばん上の棚に、とどきます。すばらしい。 | hegel.grow |
| <a id="ch01-01703"></a>[ch01-01703](../../../js/react.js#L15) | 吹き出し<br>モグ翁 / mogo | ほっほ。 | mogo.既定 |
| <a id="ch01-01704"></a>[ch01-01704](../../../js/react.js#L15) | 吹き出し<br>モグ翁 / mogo | お、おろせ！ モグラは 土から はなれると いかん！ | mogo.float |
| <a id="ch01-01705"></a>[ch01-01705](../../../js/react.js#L15) | 吹き出し<br>モグ翁 / mogo | ええ しめりぐあいじゃ。 | mogo.wet |
| <a id="ch01-01706"></a>[ch01-01706](../../../js/react.js#L15) | 吹き出し<br>モグ翁 / mogo | まぶしい！！ 目が！！ 目が！！ | mogo.shine |
| <a id="ch01-01707"></a>[ch01-01707](../../../js/react.js#L15) | 吹き出し<br>モグ翁 / mogo | むにゃ……ことしの……カブは…… | mogo.sleep |
| <a id="ch01-01708"></a>[ch01-01708](../../../js/react.js#L15) | 吹き出し<br>モグ翁 / mogo | おお、わしの頭にも ようやく 毛が。 | mogo.flowerhead |
| <a id="ch01-01709"></a>[ch01-01709](../../../js/react.js#L15) | 吹き出し<br>モグ翁 / mogo | ほっ、穴が せまくなるのう。 | mogo.grow |
| <a id="ch01-01710"></a>[ch01-01710](../../../js/react.js#L15) | 吹き出し<br>モグ翁 / mogo | 落ちつく……。 | mogo.heavy |
| <a id="ch01-01711"></a>[ch01-01711](../../../js/react.js#L16) | 吹き出し<br>アクセル / axel | なっ……なにをする！ | axel.既定 |
| <a id="ch01-01712"></a>[ch01-01712](../../../js/react.js#L16) | 吹き出し<br>アクセル / axel | ぼ、ぼくの前髪がああああっ！ | axel.wet |
| <a id="ch01-01713"></a>[ch01-01713](../../../js/react.js#L16) | 吹き出し<br>アクセル / axel | まえっ、前髪が こげ……っ！ | axel.scorch |
| <a id="ch01-01714"></a>[ch01-01714](../../../js/react.js#L16) | 吹き出し<br>アクセル / axel | 前髪が！ 天を！ さしている！ | axel.zap |
| <a id="ch01-01715"></a>[ch01-01715](../../../js/react.js#L16) | 吹き出し<br>アクセル / axel | ふ、ふん。おろしたまえ。……はやく。 | axel.float |
| <a id="ch01-01716"></a>[ch01-01716](../../../js/react.js#L16) | 吹き出し<br>アクセル / axel | ……まあ、似合うがね。 | axel.flowerhead |
| <a id="ch01-01717"></a>[ch01-01717](../../../js/react.js#L16) | 吹き出し<br>アクセル / axel | すう……ママ…… | axel.sleep |
| <a id="ch01-01718"></a>[ch01-01718](../../../js/react.js#L16) | 吹き出し<br>アクセル / axel | い、いまの 寝言は 忘れたまえ！ | axel.wake |
| <a id="ch01-01719"></a>[ch01-01719](../../../js/react.js#L16) | 吹き出し<br>アクセル / axel | 大きさでは ない、家柄だ！ | axel.shrink |
| <a id="ch01-01720"></a>[ch01-01720](../../../js/react.js#L16) | 吹き出し<br>アクセル / axel | はっはっは！ 見おろす気分は、わるくない！ | axel.grow |
| <a id="ch01-01721"></a>[ch01-01721](../../../js/react.js#L16) | 吹き出し<br>アクセル / axel | ……礼は 言わないぞ。……ありがとう。 | axel.heal |
| <a id="ch01-01722"></a>[ch01-01722](../../../js/react.js#L16) | 吹き出し<br>アクセル / axel | ま、前髪が……ふにゃふにゃに…… | axel.floppy |
| <a id="ch01-01723"></a>[ch01-01723](../../../js/react.js#L17) | 吹き出し<br>粉ひきのインガ / inga | おやまあ！ | inga.既定 |
| <a id="ch01-01724"></a>[ch01-01724](../../../js/react.js#L17) | 吹き出し<br>粉ひきのインガ / inga | あれま！ 粉ひきが 粉みたいに 舞っちまうよ！ | inga.float |
| <a id="ch01-01725"></a>[ch01-01725](../../../js/react.js#L17) | 吹き出し<br>粉ひきのインガ / inga | きゃっ！ 粉が だんごに なっちまう！ | inga.wet |
| <a id="ch01-01726"></a>[ch01-01726](../../../js/react.js#L17) | 吹き出し<br>粉ひきのインガ / inga | あら、かわいいこと。 | inga.flowerhead |
| <a id="ch01-01727"></a>[ch01-01727](../../../js/react.js#L17) | 吹き出し<br>パン屋のハンネ / hanne | あらあら、まあまあ。 | hanne.既定 |
| <a id="ch01-01728"></a>[ch01-01728](../../../js/react.js#L17) | 吹き出し<br>パン屋のハンネ / hanne | あらー！ わたしが ふくらんだみたい！ | hanne.float |
| <a id="ch01-01729"></a>[ch01-01729](../../../js/react.js#L17) | 吹き出し<br>パン屋のハンネ / hanne | あつっ！ 焼けちゃう 焼けちゃう！ | hanne.scorch |
| <a id="ch01-01730"></a>[ch01-01730](../../../js/react.js#L17) | 吹き出し<br>パン屋のハンネ / hanne | まあ、もっと ふっくら！ | hanne.grow |
| <a id="ch01-01731"></a>[ch01-01731](../../../js/react.js#L18) | 吹き出し<br>バルドルおじさん / uncle | うおっ！？ | uncle.既定 |
| <a id="ch01-01732"></a>[ch01-01732](../../../js/react.js#L18) | 吹き出し<br>バルドルおじさん / uncle | へっ、ぬるい ぬるい！ 炉の火に くらべりゃ そよ風よ！ | uncle.scorch |
| <a id="ch01-01733"></a>[ch01-01733](../../../js/react.js#L18) | 吹き出し<br>バルドルおじさん / uncle | うおおお！ お、おろしてくれ！ 高いとこ だめなんだ！ | uncle.float |
| <a id="ch01-01734"></a>[ch01-01734](../../../js/react.js#L18) | 吹き出し<br>バルドルおじさん / uncle | ぶはっ！ ……顔を 洗う手間が はぶけた！ | uncle.wet |
| <a id="ch01-01735"></a>[ch01-01735](../../../js/react.js#L18) | 吹き出し<br>バルドルおじさん / uncle | ……だれにも 言うなよ。 | uncle.flowerhead |
| <a id="ch01-01736"></a>[ch01-01736](../../../js/react.js#L18) | 吹き出し<br>ボルグ / borg | ……わ……（ちいさい声） | borg.既定 |
| <a id="ch01-01737"></a>[ch01-01737](../../../js/react.js#L18) | 吹き出し<br>ボルグ / borg | ……わあ……軽い……はじめて…… | borg.float |
| <a id="ch01-01738"></a>[ch01-01738](../../../js/react.js#L18) | 吹き出し<br>ボルグ / borg | ……みんなと……おなじ大きさ……うれしい…… | borg.shrink |
| <a id="ch01-01739"></a>[ch01-01739](../../../js/react.js#L18) | 吹き出し<br>ボルグ / borg | ……おばあちゃんに……見せたい…… | borg.flowerhead |
| <a id="ch01-01740"></a>[ch01-01740](../../../js/react.js#L18) | 吹き出し<br>ボルグ / borg | ……（寝息も ちいさい） | borg.sleep |
| <a id="ch01-01741"></a>[ch01-01741](../../../js/react.js#L18) | 吹き出し<br>ボルグ / borg | ……苔が……よろこんでる…… | borg.wet |
| <a id="ch01-01742"></a>[ch01-01742](../../../js/react.js#L18) | 吹き出し<br>ボルグ / borg | ……や、屋根……こわしちゃう…… | borg.grow |
| <a id="ch01-01743"></a>[ch01-01743](../../../js/react.js#L19) | 吹き出し<br>ヨルンじいちゃん / yorn | ほっほっほ！ | yorn.既定 |
| <a id="ch01-01744"></a>[ch01-01744](../../../js/react.js#L19) | 吹き出し<br>ヨルンじいちゃん / yorn | おお、また 飛べるとはのう！ | yorn.float |
| <a id="ch01-01745"></a>[ch01-01745](../../../js/react.js#L19) | 吹き出し<br>ヨルンじいちゃん / yorn | ばあさんが 好きじゃった 花じゃ。……名前は、ええと。 | yorn.flowerhead |
| <a id="ch01-01746"></a>[ch01-01746](../../../js/react.js#L19) | 吹き出し<br>ヨルンじいちゃん / yorn | ぐう……フィン……パン…… | yorn.sleep |
| <a id="ch01-01747"></a>[ch01-01747](../../../js/react.js#L19) | 吹き出し<br>ティルダ / tilda | きゃはは！ | tilda.既定 |
| <a id="ch01-01748"></a>[ch01-01748](../../../js/react.js#L19) | 吹き出し<br>ティルダ / tilda | もういっかい！ もういっかい！ | tilda.float |
| <a id="ch01-01749"></a>[ch01-01749](../../../js/react.js#L19) | 吹き出し<br>ティルダ / tilda | ちっちゃくなった！ ねこに のれる！ | tilda.shrink |
| <a id="ch01-01750"></a>[ch01-01750](../../../js/react.js#L19) | 吹き出し<br>ティルダ / tilda | おにいちゃんより おっきい！ | tilda.grow |
| <a id="ch01-01751"></a>[ch01-01751](../../../js/react.js#L19) | 吹き出し<br>ティルダ / tilda | つめたーい！ おかえし！ | tilda.wet |
| <a id="ch01-01752"></a>[ch01-01752](../../../js/react.js#L19) | 吹き出し<br>ティルダ / tilda | おひめさま みたい！ | tilda.flowerhead |
| <a id="ch01-01753"></a>[ch01-01753](../../../js/react.js#L19) | 吹き出し<br>ペッテル / petter | すっげー！ | petter.既定 |
| <a id="ch01-01754"></a>[ch01-01754](../../../js/react.js#L19) | 吹き出し<br>ペッテル / petter | 凧に なったー！ | petter.float |
| <a id="ch01-01755"></a>[ch01-01755](../../../js/react.js#L19) | 吹き出し<br>点灯夫のオーレ / lamper | おっと、火が 消える 消える。 | lamper.既定 |
| <a id="ch01-01756"></a>[ch01-01756](../../../js/react.js#L19) | 吹き出し<br>点灯夫のオーレ / lamper | わしが 街灯に なってしまったか。 | lamper.shine |
| <a id="ch01-01757"></a>[ch01-01757](../../../js/react.js#L20) | 吹き出し<br>同級生のリヴ / pupilA | きゃっ、なに！？ | pupilA.既定 |
| <a id="ch01-01758"></a>[ch01-01758](../../../js/react.js#L20) | 吹き出し<br>同級生のリヴ / pupilA | おさげが びしょびしょ……。 | pupilA.wet |
| <a id="ch01-01759"></a>[ch01-01759](../../../js/react.js#L20) | 吹き出し<br>同級生のオーケ / pupilB | ……ふぁ。いま、なにか した？ | pupilB.既定 |
| <a id="ch01-01760"></a>[ch01-01760](../../../js/react.js#L20) | 吹き出し<br>同級生のオーケ / pupilB | （さいしょから 寝ていた気もする） | pupilB.sleep |
| <a id="ch01-01761"></a>[ch01-01761](../../../js/react.js#L20) | 吹き出し<br>同級生のオーケ / pupilB | ……まだ 五分…… | pupilB.wake |
| <a id="ch01-01762"></a>[ch01-01762](../../../js/react.js#L20) | 吹き出し<br>同級生のシグネ / pupilC | ちょっと、リボンが 曲がるじゃない！ | pupilC.既定 |
| <a id="ch01-01763"></a>[ch01-01763](../../../js/react.js#L20) | 吹き出し<br>同級生のシグネ / pupilC | あら。センス いいわね。 | pupilC.flowerhead |
| <a id="ch01-01764"></a>[ch01-01764](../../../js/react.js#L22) | 吹き出し<br>ネコ / cat | ……にゃあ？ | cat.wake |
| <a id="ch01-01765"></a>[ch01-01765](../../../js/react.js#L22) | 吹き出し<br>ネコ / cat | ふぎゃーーっ！ | cat.wetwake |
| <a id="ch01-01766"></a>[ch01-01766](../../../js/react.js#L22) | 吹き出し<br>ネコ / cat | ふぎゃーーっ！ | cat.wet |
| <a id="ch01-01767"></a>[ch01-01767](../../../js/react.js#L22) | 吹き出し<br>ネコ / cat | にゃ……にゃにゃ？ | cat.float |
| <a id="ch01-01768"></a>[ch01-01768](../../../js/react.js#L22) | 吹き出し<br>ネコ / cat | （眠ったまま、足だけ 走っている） | cat.dreamfloat |
| <a id="ch01-01769"></a>[ch01-01769](../../../js/react.js#L22) | 吹き出し<br>ネコ / cat | にゃおーーん（ひくい） | cat.grow |
| <a id="ch01-01770"></a>[ch01-01770](../../../js/react.js#L22) | 吹き出し<br>ネコ / cat | ごろごろごろ…… | cat.pal |
| <a id="ch01-01771"></a>[ch01-01771](../../../js/react.js#L22) | 吹き出し<br>ネコ / cat | ぷう…… | cat.sleep |
| <a id="ch01-01772"></a>[ch01-01772](../../../js/react.js#L22) | 吹き出し<br>ネコ / cat | にゃっ | cat.既定 |
| <a id="ch01-01773"></a>[ch01-01773](../../../js/react.js#L22) | 吹き出し<br>牛 / cow | も、もぉ〜〜？ | cow.float |
| <a id="ch01-01774"></a>[ch01-01774](../../../js/react.js#L22) | 吹き出し<br>牛 / cow | モォーーーー！！ | cow.grow |
| <a id="ch01-01775"></a>[ch01-01775](../../../js/react.js#L22) | 吹き出し<br>牛 / cow | もぉ……ぐう…… | cow.sleep |
| <a id="ch01-01776"></a>[ch01-01776](../../../js/react.js#L22) | 吹き出し<br>牛 / cow | もっ。 | cow.wet |
| <a id="ch01-01777"></a>[ch01-01777](../../../js/react.js#L22) | 吹き出し<br>牛 / cow | もぉ〜（なめられた） | cow.pal |
| <a id="ch01-01778"></a>[ch01-01778](../../../js/react.js#L22) | 吹き出し<br>牛 / cow | もー。 | cow.既定 |
| <a id="ch01-01779"></a>[ch01-01779](../../../js/react.js#L22) | 吹き出し<br>ヒツジ / sheep | めぇ？ | sheep.wake |
| <a id="ch01-01780"></a>[ch01-01780](../../../js/react.js#L22) | 吹き出し<br>ヒツジ / sheep | めぇぇ〜（雲と 見わけが つかない） | sheep.float |
| <a id="ch01-01781"></a>[ch01-01781](../../../js/react.js#L22) | 吹き出し<br>ヒツジ / sheep | （雲の夢を 見ているらしい） | sheep.dreamfloat |
| <a id="ch01-01782"></a>[ch01-01782](../../../js/react.js#L22) | 吹き出し<br>ヒツジ / sheep | めぇーーっ！！ | sheep.scorch |
| <a id="ch01-01783"></a>[ch01-01783](../../../js/react.js#L22) | 吹き出し<br>ヒツジ / sheep | メェーーーー | sheep.grow |
| <a id="ch01-01784"></a>[ch01-01784](../../../js/react.js#L22) | 吹き出し<br>ヒツジ / sheep | めぇ〜〜（もこもこ） | sheep.pal |
| <a id="ch01-01785"></a>[ch01-01785](../../../js/react.js#L22) | 吹き出し<br>ヒツジ / sheep | めぇ……（ぺしゃんこに なった） | sheep.wet |
| <a id="ch01-01786"></a>[ch01-01786](../../../js/react.js#L22) | 吹き出し<br>ヒツジ / sheep | めぇ。 | sheep.既定 |
| <a id="ch01-01787"></a>[ch01-01787](../../../js/react.js#L22) | 吹き出し<br>フクロウ / owl | ほう。 | owl.既定 |
| <a id="ch01-01788"></a>[ch01-01788](../../../js/react.js#L22) | 吹き出し<br>つがいのオシドリ / birds | くわっ くわっ | birds.既定 |
| <a id="ch01-01789"></a>[ch01-01789](../../../js/react.js#L22) | 吹き出し<br>つがいのオシドリ / birds | （もともと 飛べる、という顔） | birds.float |
| <a id="ch01-01790"></a>[ch01-01790](../../../js/react.js#L22) | 吹き出し<br>つがいのオシドリ / birds | くるる…… | birds.pal |
| <a id="ch01-01791"></a>[ch01-01791](../../../js/react.js#L22) | 吹き出し<br>びんのカエル / jarfrog | けろ！？ ……春？ | jarfrog.wake |
| <a id="ch01-01792"></a>[ch01-01792](../../../js/react.js#L22) | 吹き出し<br>びんのカエル / jarfrog | けろけろ〜♪ | jarfrog.wet |
| <a id="ch01-01793"></a>[ch01-01793](../../../js/react.js#L22) | 吹き出し<br>びんのカエル / jarfrog | （びんが みしみし いっている） | jarfrog.grow |
| <a id="ch01-01794"></a>[ch01-01794](../../../js/react.js#L22) | 吹き出し<br>びんのカエル / jarfrog | けろ。 | jarfrog.既定 |

<a id="observer"></a>

## 周囲からの一言

| ID・出典 | 区分／話者 | 原文・指示 | 呼出箇所・条件 |
|---|---|---|---|
| <a id="ch01-01795"></a>[ch01-01795](../../../js/react.js#L26) | 吹き出し<br>モルテン先生 / morten / happy | アイスティーか。悪くない。 | teacup.freeze |
| <a id="ch01-01796"></a>[ch01-01796](../../../js/react.js#L26) | 吹き出し<br>モルテン先生 / morten / happy | うむ、おかわりは 熱めが いい。 | teacup.burn |
| <a id="ch01-01797"></a>[ch01-01797](../../../js/react.js#L26) | 吹き出し<br>モルテン先生 / morten / happy | うむ、おかわりは 熱めが いい。 | teacup.boil |
| <a id="ch01-01798"></a>[ch01-01798](../../../js/react.js#L26) | 吹き出し<br>モルテン先生 / morten / happy | 風呂に 入れそうだ。 | teacup.grow |
| <a id="ch01-01799"></a>[ch01-01799](../../../js/react.js#L26) | 吹き出し<br>モルテン先生 / morten / happy | ……妻に もらった茶わんだったが。……『サナ』を おぼえたら、たのむよ。 | teacup.brk |
| <a id="ch01-01800"></a>[ch01-01800](../../../js/react.js#L26) | 吹き出し<br>モルテン先生 / morten / happy | ……ごきげんよう。きみの名は？ | teacup.born |
| <a id="ch01-01801"></a>[ch01-01801](../../../js/react.js#L26) | 吹き出し<br>モルテン先生 / morten / happy | ヨハンナ！！ ……三十年ぶりだ。パンを 食べるかい！？ | dragonbone.born |
| <a id="ch01-01802"></a>[ch01-01802](../../../js/react.js#L26) | 吹き出し<br>モルテン先生 / morten / happy | 骨まで 焼くと おこられるよ、だれかに。 | dragonbone.blaze |
| <a id="ch01-01803"></a>[ch01-01803](../../../js/react.js#L26) | 吹き出し<br>モルテン先生 / morten / happy | はは、生きていたころは 自分で 吹いたものさ。 | dragonbone.burn |
| <a id="ch01-01804"></a>[ch01-01804](../../../js/react.js#L26) | 吹き出し<br>モルテン先生 / morten / happy | 竜の骨に つる草。……詩だね。 | dragonbone.vines |
| <a id="ch01-01805"></a>[ch01-01805](../../../js/react.js#L26) | 吹き出し<br>モルテン先生 / morten / happy | 世界が 浮いた。……うん、本来の すがただ。 | globe.float |
| <a id="ch01-01806"></a>[ch01-01806](../../../js/react.js#L26) | 吹き出し<br>モルテン先生 / morten / happy | 一日が あっという間だ。 | globe.spin |
| <a id="ch01-01807"></a>[ch01-01807](../../../js/react.js#L26) | 吹き出し<br>モルテン先生 / morten / happy | ……その鉢は、週番が 泣くぞ。 | pot.blaze |
| <a id="ch01-01808"></a>[ch01-01808](../../../js/react.js#L26) | 吹き出し<br>モルテン先生 / morten / happy | ほう、みごとな 花だ！ | pot.bloom |
| <a id="ch01-01809"></a>[ch01-01809](../../../js/react.js#L26) | 吹き出し<br>モルテン先生 / morten / happy | よく のびたねえ。 | pot.sprout |
| <a id="ch01-01810"></a>[ch01-01810](../../../js/react.js#L26) | 吹き出し<br>モルテン先生 / morten / happy | 起こして しまったか。春まで あと 半年 あるのに。 | jarfrog.wake |
| <a id="ch01-01811"></a>[ch01-01811](../../../js/react.js#L26) | 吹き出し<br>モルテン先生 / morten / happy | そうじを 自分で してくれる ほうき！ ……教室に ひとつ 必要だった。 | broom.born |
| <a id="ch01-01812"></a>[ch01-01812](../../../js/react.js#L27) | 吹き出し<br>オーディル校長 / odile / happy | 冷製スープか。 | soup.freeze |
| <a id="ch01-01813"></a>[ch01-01813](../../../js/react.js#L27) | 吹き出し<br>オーディル校長 / odile / happy | 煮つまってしまうな。 | soup.boil |
| <a id="ch01-01814"></a>[ch01-01814](../../../js/react.js#L27) | 吹き出し<br>オーディル校長 / odile / happy | ……よく 焼けている。二度目だが。 | roast.burn |
| <a id="ch01-01815"></a>[ch01-01815](../../../js/react.js#L27) | 吹き出し<br>ニルス / nils / happy | ……ぼくの、おにく。 | 同上 |
| <a id="ch01-01816"></a>[ch01-01816](../../../js/react.js#L27) | 吹き出し<br>ニルス / nils / happy | ……ぼくの、おにくが。 | roast.fly |
| <a id="ch01-01817"></a>[ch01-01817](../../../js/react.js#L27) | 吹き出し<br>ニルス / nils / happy | ……ぼくの、おにくが。 | roast.crash |
| <a id="ch01-01818"></a>[ch01-01818](../../../js/react.js#L27) | 吹き出し<br>ニルス / nils / happy | ……とどかない。 | roast.float |
| <a id="ch01-01819"></a>[ch01-01819](../../../js/react.js#L27) | 吹き出し<br>ニルス / nils / happy | ……！（目が かがやいた） | roast.grow |
| <a id="ch01-01820"></a>[ch01-01820](../../../js/react.js#L27) | 吹き出し<br>ニルス / nils / happy | …………。もう、食べられないね。 | roast.born |
| <a id="ch01-01821"></a>[ch01-01821](../../../js/react.js#L27) | 吹き出し<br>オーディル校長 / odile / happy | 先代！ ……まだ 小言が 言いたりない と？ | portrait.born |
| <a id="ch01-01822"></a>[ch01-01822](../../../js/react.js#L27) | 吹き出し<br>オーディル校長 / odile / happy | そこは……なにも ない。はじめから、なにも。 | hooks.任意 |
| <a id="ch01-01823"></a>[ch01-01823](../../../js/react.js#L28) | 吹き出し<br>ヘーゲル司書 / hegel / happy | 本に 火！！！！（いちばん 大きな声） | bookpile.blaze |
| <a id="ch01-01824"></a>[ch01-01824](../../../js/react.js#L28) | 吹き出し<br>ヘーゲル司書 / hegel / happy | 本に 火！！！！（いちばん 大きな声） | bookpile.burn |
| <a id="ch01-01825"></a>[ch01-01825](../../../js/react.js#L28) | 吹き出し<br>ヘーゲル司書 / hegel / happy | …………（羽が ぜんぶ 逆立っている） | bookpile.wet |
| <a id="ch01-01826"></a>[ch01-01826](../../../js/react.js#L28) | 吹き出し<br>ヘーゲル司書 / hegel / happy | おや、棚に もどすのが らくですね。 | bookpile.float |
| <a id="ch01-01827"></a>[ch01-01827](../../../js/react.js#L28) | 吹き出し<br>ヘーゲル司書 / hegel / happy | ……字が 白く とびます。 | rlamp.dazzle |
| <a id="ch01-01828"></a>[ch01-01828](../../../js/react.js#L29) | 吹き出し<br>モグ翁 / mogo / happy | こりゃ！ サボテンは 腹いっぱいじゃと 言うたろうが！ | cactus.splash |
| <a id="ch01-01829"></a>[ch01-01829](../../../js/react.js#L29) | 吹き出し<br>モグ翁 / mogo / happy | あーっ！ 来年の種が！ ……まあ、ええ。ことし 食うか。 | sack.wet |
| <a id="ch01-01830"></a>[ch01-01830](../../../js/react.js#L29) | 吹き出し<br>モグ翁 / mogo / happy | ヒマワリーーっ！！ | sunflower.blaze |
| <a id="ch01-01831"></a>[ch01-01831](../../../js/react.js#L29) | 吹き出し<br>モグ翁 / mogo / happy | わしの チューリップが！！ | tulip.blaze |
| <a id="ch01-01832"></a>[ch01-01832](../../../js/react.js#L29) | 吹き出し<br>モグ翁 / mogo / happy | シダが……！ 『サナ』で なんとか ならんか！ | fern.blaze |
| <a id="ch01-01833"></a>[ch01-01833](../../../js/react.js#L29) | 吹き出し<br>モグ翁 / mogo / happy | 枯らしたな！？ 土に あやまれ！ | 共通.wither |
| <a id="ch01-01834"></a>[ch01-01834](../../../js/react.js#L29) | 吹き出し<br>モグ翁 / mogo / happy | おお！ ええ花じゃ、ええ花じゃ。 | 共通.bloom |
| <a id="ch01-01835"></a>[ch01-01835](../../../js/react.js#L29) | 吹き出し<br>モグ翁 / mogo / happy | ……よしよし。焼けあとから出る芽は、つよいぞ。 | 共通.regrow |
| <a id="ch01-01836"></a>[ch01-01836](../../../js/react.js#L30) | 吹き出し<br>粉ひきのインガ / inga / happy | ヒツジが 雲に！ | sheep.float |
| <a id="ch01-01837"></a>[ch01-01837](../../../js/react.js#L30) | 吹き出し<br>粉ひきのインガ / inga / happy | ヒツジが 雲に！ | sheep.dreamfloat |
| <a id="ch01-01838"></a>[ch01-01838](../../../js/react.js#L30) | 吹き出し<br>粉ひきのインガ / inga / happy | うーん、風車は うんとも すんとも……。 | windmill.任意 |
| <a id="ch01-01839"></a>[ch01-01839](../../../js/react.js#L30) | 吹き出し<br>バルドルおじさん / uncle / happy | 金とこが 浮いた！？ 百年 だれも 動かせなかったのに！ | anvil.float |
| <a id="ch01-01840"></a>[ch01-01840](../../../js/react.js#L30) | 吹き出し<br>バルドルおじさん / uncle / happy | いい色だ！ | anvil.hotstone |
| <a id="ch01-01841"></a>[ch01-01841](../../../js/react.js#L30) | 吹き出し<br>バルドルおじさん / uncle / happy | こら、金とこを もちに するな！ | anvil.soften |
| <a id="ch01-01842"></a>[ch01-01842](../../../js/react.js#L30) | 吹き出し<br>パン屋のハンネ / hanne / happy | パイが 百枚 焼けるわ！ | pumpkin.grow |
| <a id="ch01-01843"></a>[ch01-01843](../../../js/react.js#L30) | 吹き出し<br>ペッテル / petter / happy | かぼちゃが 飛んだー！ | pumpkin.float |
| <a id="ch01-01844"></a>[ch01-01844](../../../js/react.js#L30) | 吹き出し<br>ボルグ / borg / happy | ……井戸……つめたくて……すき…… | well.任意 |
| <a id="ch01-01845"></a>[ch01-01845](../../../js/react.js#L31) | 吹き出し<br>ヨルンじいちゃん / yorn / happy | おお、牛が 飛んどる。ええ日じゃ。 | cow.float |
| <a id="ch01-01846"></a>[ch01-01846](../../../js/react.js#L31) | 吹き出し<br>ティルダ / tilda / happy | ねこが とんだ！ | cat.float |
| <a id="ch01-01847"></a>[ch01-01847](../../../js/react.js#L31) | 吹き出し<br>ティルダ / tilda / happy | ねこが とんだ！ | cat.dreamfloat |
| <a id="ch01-01848"></a>[ch01-01848](../../../js/react.js#L32) | 吹き出し<br>ロッタ / lotta / happy | いい燃えっぷり！ | 共通.blaze |
| <a id="ch01-01849"></a>[ch01-01849](../../../js/react.js#L32) | 吹き出し<br>ロッタ / lotta / happy | もっと！ もっと 大きく！ | 共通.bigfire |
| <a id="ch01-01850"></a>[ch01-01850](../../../js/react.js#L32) | 吹き出し<br>ロッタ / lotta / happy | きれい……。星が ひとつ ふえたみたい。 | 共通.skyfire |
| <a id="ch01-01851"></a>[ch01-01851](../../../js/react.js#L32) | 吹き出し<br>ロッタ / lotta / happy | でっかいのが 浮くと、わくわくする！ | 共通.bigballoon |
| <a id="ch01-01852"></a>[ch01-01852](../../../js/react.js#L32) | 吹き出し<br>ロッタ / lotta / happy | こなごな！ すっきり！ | 共通.shatter |
| <a id="ch01-01853"></a>[ch01-01853](../../../js/react.js#L32) | 吹き出し<br>ロッタ / lotta / happy | いまの どかん、もう一回！ | 共通.crack |
| <a id="ch01-01854"></a>[ch01-01854](../../../js/react.js#L32) | 吹き出し<br>ロッタ / lotta / happy | ぼよんって！ あたしも やりたい！ | 共通.bounce |
| <a id="ch01-01855"></a>[ch01-01855](../../../js/react.js#L32) | 吹き出し<br>ロッタ / lotta / happy | うひゃー、地面が ゆれた！ | 共通.slam |
| <a id="ch01-01856"></a>[ch01-01856](../../../js/react.js#L32) | 吹き出し<br>ロッタ / lotta / happy | い、生きてる！？ 名前 つけなきゃ！ | 共通.born |
| <a id="ch01-01857"></a>[ch01-01857](../../../js/react.js#L32) | 吹き出し<br>ロッタ / lotta / happy | にじだ！ | 共通.rainbow |
| <a id="ch01-01858"></a>[ch01-01858](../../../js/react.js#L32) | 吹き出し<br>ロッタ / lotta / happy | 耳が きーんって した！ | 共通.bigzap |
| <a id="ch01-01859"></a>[ch01-01859](../../../js/react.js#L32) | 吹き出し<br>ロッタ / lotta / happy | ふふ、ついてきた！ かわいい！ | 共通.pal |
| <a id="ch01-01860"></a>[ch01-01860](../../../js/react.js#L32) | 吹き出し<br>ロッタ / lotta / happy | まぶしっ！ | 共通.dazzle |
| <a id="ch01-01861"></a>[ch01-01861](../../../js/react.js#L33) | 吹き出し<br>ニルス / nils / happy | ……しずかに なった。氷って、すきだな。 | 共通.freeze |
| <a id="ch01-01862"></a>[ch01-01862](../../../js/react.js#L33) | 吹き出し<br>ニルス / nils / happy | ……星を、近くで 見てるみたい。 | 共通.icelight |
| <a id="ch01-01863"></a>[ch01-01863](../../../js/react.js#L33) | 吹き出し<br>ニルス / nils / happy | ……石にも、灯りが ともるんだ。 | 共通.jewel |
| <a id="ch01-01864"></a>[ch01-01864](../../../js/react.js#L33) | 吹き出し<br>ニルス / nils / happy | ……枯れない花、か。 | 共通.petal |
| <a id="ch01-01865"></a>[ch01-01865](../../../js/react.js#L33) | 吹き出し<br>ニルス / nils / happy | ……石が、ふかふか。 | 共通.moss |
| <a id="ch01-01866"></a>[ch01-01866](../../../js/react.js#L33) | 吹き出し<br>ニルス / nils / happy | ……よかった。もどってきた。 | 共通.regrow |
| <a id="ch01-01867"></a>[ch01-01867](../../../js/react.js#L33) | 吹き出し<br>ニルス / nils / happy | ……いなくなった、んじゃないよ。見えなくなった だけ。 | 共通.vanish |
| <a id="ch01-01868"></a>[ch01-01868](../../../js/react.js#L33) | 吹き出し<br>ニルス / nils / happy | ……おかえり。 | 共通.reveal |
| <a id="ch01-01869"></a>[ch01-01869](../../../js/react.js#L33) | 吹き出し<br>ニルス / nils / happy | ……息、してる。よかった。 | 共通.unstone |
| <a id="ch01-01870"></a>[ch01-01870](../../../js/react.js#L33) | 吹き出し<br>ニルス / nils / happy | ……おやすみ。 | 共通.quiet |
| <a id="ch01-01871"></a>[ch01-01871](../../../js/react.js#L33) | 吹き出し<br>ニルス / nils / happy | ……起こさないように、しずかにね。 | 共通.dreamfloat |
| <a id="ch01-01872"></a>[ch01-01872](../../../js/react.js#L33) | 吹き出し<br>ニルス / nils / happy | ……まっしろ。 | 共通.steam |

<a id="guide"></a>

## 共通の案内・戦闘設定

| ID・出典 | 区分／話者 | 原文・指示 | 呼出箇所・条件 |
|---|---|---|---|
| <a id="ch01-00899"></a>[ch01-00899](../../../js/story.js#L17) | 案内 | &lt;b&gt;${HV.gear.ITEMS\[a\[0\]\].name}&lt;/b&gt; ×${+a\[1\] &#124;&#124; 1} を もらった | C / item |
| <a id="ch01-00900"></a>[ch01-00900](../../../js/story.js#L1009) | 案内 | 地図から「${HV.scenes\[st.at\].name.split('・').pop()}」へ | ST.goal<br>!(!HV.S.step) / st.at &amp;&amp; W.place &amp;&amp; W.place !== st.at / !(st.go) |
| <a id="ch01-00901"></a>[ch01-00901](../../../js/story.js#L1011) | 案内 | 右上の「地図」を ひらいて、★のついた 場所を おす。 | ST.hints<br>st.at &amp;&amp; W.place !== st.at |
| <a id="ch01-00902"></a>[ch01-00902](../../../js/story.js#L1011) | 案内 | まずは、あたりを よく見てみよう。 | ST.hints<br>!(st.at &amp;&amp; W.place !== st.at) / !(val(st.hints)) |
| <a id="ch01-00903"></a>[ch01-00903](../../../js/story.js#L1026) | 演出 | bgm duel | yoroi.bgm<br>grp = yoroi |
| <a id="ch01-00904"></a>[ch01-00904](../../../js/story.js#L1026) | 演出 | bgm duel | kage.bgm<br>grp = kage |

<a id="explore"></a>

## 探索時の警告・反応

| ID・出典 | 区分／話者 | 原文・指示 | 呼出箇所・条件 |
|---|---|---|---|
| <a id="ch01-01430"></a>[ch01-01430](../../../js/play.js#L16) | 吹き出し<br>ロッタ / lotta | ちょっと！ それ、わたしも 入ってる！ | WARN / lotta |
| <a id="ch01-01431"></a>[ch01-01431](../../../js/play.js#L16) | 吹き出し<br>ロッタ / lotta | ねえねえ、わたしまで まきこまれちゃう！ | 同上 |
| <a id="ch01-01432"></a>[ch01-01432](../../../js/play.js#L16) | 吹き出し<br>ニルス / nils | あの……ぼくも 入ってるよ。たぶん。 | WARN / nils |
| <a id="ch01-01433"></a>[ch01-01433](../../../js/play.js#L16) | 吹き出し<br>ニルス / nils | ……それ、ぼくにも かかるね。 | 同上 |
| <a id="ch01-01434"></a>[ch01-01434](../../../js/play.js#L16) | 吹き出し<br>ブリュン先生 / brun | ほう。わたしに かけるつもりかい。 | WARN / brun |
| <a id="ch01-01435"></a>[ch01-01435](../../../js/play.js#L16) | 吹き出し<br>モルテン先生 / morten | おや、先生も 当てはまっているね？ | WARN / morten |
| <a id="ch01-01436"></a>[ch01-01436](../../../js/play.js#L16) | 吹き出し<br>ヘーゲル司書 / hegel | ……しーっ。わたくしを ふくめないで いただきたい。 | WARN / hegel |
| <a id="ch01-01437"></a>[ch01-01437](../../../js/play.js#L16) | 吹き出し<br>ティルダ / tilda | おにいちゃん、わたしも？ | WARN / tilda |
| <a id="ch01-01438"></a>[ch01-01438](../../../js/play.js#L16) | 吹き出し<br>オーディル校長 / odile | ひとり、ふたり……わたしも 数に入っているのかね？ | WARN / odile |
| <a id="ch01-01439"></a>[ch01-01439](../../../js/play.js#L16) | 吹き出し<br>モグ翁 / mogo | わしも 入っとるぞ。 | WARN / mogo |
| <a id="ch01-01440"></a>[ch01-01440](../../../js/play.js#L16) | 吹き出し<br>バルドルおじさん / uncle | お、おい、おれも 入ってねえか？ | WARN / uncle |
| <a id="ch01-01441"></a>[ch01-01441](../../../js/play.js#L16) | 吹き出し<br>ヨルンじいちゃん / yorn | わしもかい。それは たのしみじゃ。 | WARN / yorn |
| <a id="ch01-01442"></a>[ch01-01442](../../../js/play.js#L19) | 吹き出し<br>警告対象 | あ、わたしも 入ってる！ | Y.preview<br>!(!Q.who &#124;&#124; !(Q.who.sel&#124;&#124;Q.who.ids) &#124;&#124; !Q.fx.length &#124;&#124; !(HV.lang.read(Q.fx).list.some(k =&gt; ROUGH.has(k.w + (k.neg ? '-' : ''))))) / !(!p.length) / !(warn === key) / !(WARN\[e.id\]) |
| <a id="ch01-01476"></a>[ch01-01476](../../../js/play.js#L61) | 通知 | この字を よみとく | readAct / n |
| <a id="ch01-01497"></a>[ch01-01497](../../../js/play.js#L98) | 通知 |  ほか | kan<br>L2.length &gt; 3 |
| <a id="ch01-01498"></a>[ch01-01498](../../../js/play.js#L98) | 通知 | つ | 同上 |
| <a id="ch01-01499"></a>[ch01-01499](../../../js/play.js#L98) | 通知 | と  | kan<br>!(L2.length &gt; 3) |
| <a id="ch01-01500"></a>[ch01-01500](../../../js/play.js#L122) | 通知 | じっけん記録 ${n}&lt;br&gt;&lt;b&gt;「${c\[1\]}」&lt;/b&gt; | Y.record<br>c &amp;&amp; !S.rec\[ev\] |
| <a id="ch01-01501"></a>[ch01-01501](../../../js/play.js#L126) | 通知 | 当てはまるものが、ここには ない。 | Y.cast<br>!(HV.busy()) / !(!sp.who &#124;&#124; !toks.length) / !T.length |
| <a id="ch01-01502"></a>[ch01-01502](../../../js/play.js#L127) | 通知 | ${kan(h.map(e =&gt; e.name))}も 入っている。それでも よければ、もう一度 「となえる」。 | Y.cast<br>!(HV.busy()) / !(!sp.who &#124;&#124; !toks.length) / !(!T.length) / !(U.needTo(toks, T) &amp;&amp; !sp.to) / W.fighting &amp;&amp; !HV.auto / key &amp;&amp; Q.sure !== key |
| <a id="ch01-01503"></a>[ch01-01503](../../../js/play.js#L131) | 吹き出し<br>フィン / fin | HV.lang.kana(sp.fx) + '！' | Y.cast<br>!(HV.busy()) / !(!sp.who &#124;&#124; !toks.length) / !(!T.length) / !(U.needTo(toks, T) &amp;&amp; !sp.to) / !(W.fighting) / !HV.F('read1') |
| <a id="ch01-01504"></a>[ch01-01504](../../../js/play.js#L133) | 通知 | ${r.e.name}は 白いままだ。……ぬけているのは、別の言葉らしい。 | Y.cast<br>!(HV.busy()) / !(!sp.who &#124;&#124; !toks.length) / !(!T.length) / !(U.needTo(toks, T) &amp;&amp; !sp.to) / !(W.fighting) |
| <a id="ch01-01505"></a>[ch01-01505](../../../js/play.js#L135) | 通知 | たち | Y.cast<br>!(HV.busy()) / !(!sp.who &#124;&#124; !toks.length) / !(!T.length) / !(U.needTo(toks, T) &amp;&amp; !sp.to) / !(W.fighting) / F.length &#124;&#124; W.ents.some(isFoe) / !(i) / l.length &gt; 1 |
| <a id="ch01-01506"></a>[ch01-01506](../../../js/play.js#L135) | 通知 | 守り手が 休むと、紙魚たちは きょろきょろして、棚のかげへ 帰っていった。 | Y.cast<br>!(HV.busy()) / !(!sp.who &#124;&#124; !toks.length) / !(!T.length) / !(U.needTo(toks, T) &amp;&amp; !sp.to) / !(W.fighting) / F.length &#124;&#124; W.ents.some(isFoe) / calm.some(e =&gt; e.kind === 'yoroi') &amp;&amp; Y.chief() |
| <a id="ch01-01507"></a>[ch01-01507](../../../js/play.js#L135) | 通知 | それを見て、${kan(\[...new Set(r.map(e =&gt; e.name))\])}も 帰っていった。 | Y.cast<br>!(HV.busy()) / !(!sp.who &#124;&#124; !toks.length) / !(!T.length) / !(U.needTo(toks, T) &amp;&amp; !sp.to) / !(W.fighting) / F.length &#124;&#124; W.ents.some(isFoe) / r.length &amp;&amp; r.length &lt; n |
| <a id="ch01-01508"></a>[ch01-01508](../../../js/play.js#L135) | 通知 | ${left\[0\].name}が、こちらに 気づいた！ | Y.cast<br>!(HV.busy()) / !(!sp.who &#124;&#124; !toks.length) / !(!T.length) / !(U.needTo(toks, T) &amp;&amp; !sp.to) / !(W.fighting) / F.length &#124;&#124; W.ents.some(isFoe) / left.length &amp;&amp; !HV.S.f\['g\_' + g\] / !kind |
| <a id="ch01-01509"></a>[ch01-01509](../../../js/play.js#L141) | 通知 | {n}は おとなしくなった。 | Y.calm<br>name / !(e.d.calmText) |
| <a id="ch01-01510"></a>[ch01-01510](../../../js/play.js#L151) | 通知 | &lt;b&gt;${U.esc(e.name)}&lt;/b&gt;に「${WD\[w\].kana}」が もどった&lt;br&gt;もどした言葉 ${n} | Y.regain |
| <a id="ch01-01511"></a>[ch01-01511](../../../js/play.js#L167) | 通知 | ひとつ前の すがたに もどした。 | Y.side<br>!(W.fighting) / k === 'undo' / !(!z) |
| <a id="ch01-01512"></a>[ch01-01512](../../../js/play.js#L170) | 通知 | &lt;h2&gt;まえの呪文&lt;small&gt;えらぶと、そのまま 使える&lt;/small&gt;&lt;/h2&gt;&lt;div class="hist"&gt;${H.map((h, i) =&gt; \`&lt;button type="button" data-h="${i}"&gt;${h.sel ? h.sel.length ? h.sel.map(chipS).join('') : 'なにもかも' : '☞'}&lt;span&gt;を&lt;/span&gt;${h.fx.map(chipS).join('')}&lt;small style="color:#8a6a6a"&gt;${h.sel ? HV.lang.phrase(h.sel) + 'を、' : ''}${HV.lang.deed(h.fx)}&lt;/small&gt;&lt;/button&gt;\`).join('') &#124;&#124; '&lt;p&gt;まだ なにも 唱えていない。&lt;/p&gt;'}&lt;/div&gt; | Y.hist |
| <a id="ch01-01513"></a>[ch01-01513](../../../js/play.js#L170) | 通知 | だれに 唱える？ ものを さわって。 | Y.hist<br>!Q.who |
| <a id="ch01-01514"></a>[ch01-01514](../../../js/play.js#L174) | 通知 | 経験 +${n} | HV.gain<br>!quiet |
| <a id="ch01-01515"></a>[ch01-01515](../../../js/play.js#L175) | 通知 | &lt;b&gt;レベル ${b} に あがった！&lt;/b&gt;&lt;br&gt;HP ${p.hp}→${q.hp}　声 ${p.voice}→${q.voice}${q.breath &gt; p.breath ? \`&lt;br&gt;ひと息で &lt;b&gt;${HV.gear.hero(HV.S).breath}語&lt;/b&gt; 唱えられる\` : ''}${q.power &gt; p.power ? \`　魔法の力 +${q.power - p.power}\` : ''} | Y.showLv<br>!(!Y.lvup) / !(b &lt;= a) |

<a id="advice"></a>

## 魔物別の仲間の助言

| ID・出典 | 区分／話者 | 原文・指示 | 呼出箇所・条件 |
|---|---|---|---|
| <a id="ch01-01967"></a>[ch01-01967](../../../js/bestiary.js#L74) | 助言<br>ニルス / nils | ……外の風に、のりたそう。 | hokori.see |
| <a id="ch01-01968"></a>[ch01-01968](../../../js/bestiary.js#L74) | 助言<br>ニルス / nils | ……下に いっちゃった。のりたいのは、風なのに。 | hokori.near.-ruf |
| <a id="ch01-01969"></a>[ch01-01969](../../../js/bestiary.js#L74) | 助言<br>ロッタ / lotta | もっと ちっちゃくなった！ ふーって したら、飛んでいきそう！ | hokori.near.-gran |
| <a id="ch01-01970"></a>[ch01-01970](../../../js/bestiary.js#L74) | 助言<br>ロッタ / lotta | ふくらんだ！ でも、まだ 床の上だよ。 | hokori.near.gran |
| <a id="ch01-01971"></a>[ch01-01971](../../../js/bestiary.js#L74) | 助言<br>ロッタ / lotta | 軽いんだから、ふわっと させてあげたら 外へ 出られるよね？ | hokori.hint |
| <a id="ch01-01972"></a>[ch01-01972](../../../js/bestiary.js#L75) | 助言<br>ニルス / nils | ……おなか、すいてるんだ。 | shimi.see |
| <a id="ch01-01973"></a>[ch01-01973](../../../js/bestiary.js#L75) | 助言<br>ニルス / nils | ……それより 先に、おなか、みたい。 | shimi.near.ami |
| <a id="ch01-01974"></a>[ch01-01974](../../../js/bestiary.js#L75) | 助言<br>ロッタ / lotta | 食べさせちゃうのも、手かも！ おなか いっぱいに なったら、帰るんでしょ？ | shimi.hint |
| <a id="ch01-01975"></a>[ch01-01975](../../../js/bestiary.js#L76) | 助言<br>ニルス / nils | ……ふるえてる。自分より 大きなものが、こわいんだ。 | usagi.see |
| <a id="ch01-01976"></a>[ch01-01976](../../../js/bestiary.js#L76) | 助言<br>ニルス / nils | ……もっと こわがってる。……逆、かな。 | usagi.near.-gran |
| <a id="ch01-01977"></a>[ch01-01977](../../../js/bestiary.js#L76) | 助言<br>ニルス / nils | ……まわりが さわがしいと、よけい おびえるみたい。 | usagi.near.env |
| <a id="ch01-01978"></a>[ch01-01978](../../../js/bestiary.js#L76) | 助言<br>ロッタ / lotta | 足が つかないと、もっと こわいよね……。 | usagi.near.ruf |
| <a id="ch01-01979"></a>[ch01-01979](../../../js/bestiary.js#L76) | 助言<br>ニルス / nils | ……ちぢこまっちゃった。 | usagi.near.-ruf |
| <a id="ch01-01980"></a>[ch01-01980](../../../js/bestiary.js#L76) | 助言<br>ニルス / nils | ……こわいうちは、なれないよ。 | usagi.near.ami |
| <a id="ch01-01981"></a>[ch01-01981](../../../js/bestiary.js#L76) | 助言<br>ロッタ / lotta | 大きいものが こわいんでしょ？ ……じゃあ、あの子が いちばん 大きければ いいんだ！ | usagi.hint |
| <a id="ch01-01982"></a>[ch01-01982](../../../js/bestiary.js#L77) | 助言<br>ニルス / nils | ……肌、ひびわれてる。かわいてるんだ。 | kaeru.see |
| <a id="ch01-01983"></a>[ch01-01983](../../../js/bestiary.js#L77) | 助言<br>ニルス / nils | ……もっと、かわいちゃう。 | kaeru.near.ig |
| <a id="ch01-01984"></a>[ch01-01984](../../../js/bestiary.js#L77) | 助言<br>ロッタ / lotta | 凍らないや。……水が ないと、氷に ならないんだっけ？ | kaeru.near.-ig |
| <a id="ch01-01985"></a>[ch01-01985](../../../js/bestiary.js#L77) | 助言<br>ニルス / nils | ……逆だよ。もう からから。 | kaeru.near.-ak |
| <a id="ch01-01986"></a>[ch01-01986](../../../js/bestiary.js#L77) | 助言<br>ニルス / nils | ……うかんでも、かわいたままだ。 | kaeru.near.ruf |
| <a id="ch01-01987"></a>[ch01-01987](../../../js/bestiary.js#L77) | 助言<br>ロッタ / lotta | のど、からからなんだよね？ だったら ほしいのは…… | kaeru.hint |
| <a id="ch01-01988"></a>[ch01-01988](../../../js/bestiary.js#L78) | 助言<br>ニルス / nils | ……土に、もぐりたいみたい。ふかく。 | kabu.see |
| <a id="ch01-01989"></a>[ch01-01989](../../../js/bestiary.js#L78) | 助言<br>ニルス / nils | ……水は、うれしそう。でも、まだ そわそわしてる。もぐりたいんだ。 | kabu.near.ak |
| <a id="ch01-01990"></a>[ch01-01990](../../../js/bestiary.js#L78) | 助言<br>ニルス / nils | ……葉っぱは ふえたけど、まだ そわそわしてる。もぐりたいんだ。 | kabu.near.sil |
| <a id="ch01-01991"></a>[ch01-01991](../../../js/bestiary.js#L78) | 助言<br>ロッタ / lotta | 土から はなれて、じたばたしてる！ これ、逆じゃない？ | kabu.near.ruf |
| <a id="ch01-01992"></a>[ch01-01992](../../../js/bestiary.js#L78) | 助言<br>ロッタ / lotta | むくむくした！ でも、まだ 走ってる！ | kabu.near.gran |
| <a id="ch01-01993"></a>[ch01-01993](../../../js/bestiary.js#L78) | 助言<br>ニルス / nils | ……土も やわらかいと、もぐりやすいかな。あとは、重さ、かも。 | kabu.near.-tera |
| <a id="ch01-01994"></a>[ch01-01994](../../../js/bestiary.js#L78) | 助言<br>ロッタ / lotta | ずぼって 土に うまりたいんだよね。……上から おしてあげる？ それとも、重くする？ | kabu.hint |
| <a id="ch01-01995"></a>[ch01-01995](../../../js/bestiary.js#L79) | 助言<br>ニルス / nils | ……自分の光が まぶしくて、眠れないんだ。 | dake.see |
| <a id="ch01-01996"></a>[ch01-01996](../../../js/bestiary.js#L79) | 助言<br>ニルス / nils | ……小さくなっても、光は そのままだ。まだ まぶしそう。 | dake.near.-gran |
| <a id="ch01-01997"></a>[ch01-01997](../../../js/bestiary.js#L79) | 助言<br>ロッタ / lotta | もっと まぶしくなっちゃった！ | dake.near.gran |
| <a id="ch01-01998"></a>[ch01-01998](../../../js/bestiary.js#L79) | 助言<br>ニルス / nils | ……まわりを かえても、光ってるのは あの子だ。あの子に かけないと。 | dake.near.env |
| <a id="ch01-01999"></a>[ch01-01999](../../../js/bestiary.js#L79) | 助言<br>ロッタ / lotta | ぬれても、ぴっかぴか！ | dake.near.ak |
| <a id="ch01-02000"></a>[ch01-02000](../../../js/bestiary.js#L79) | 助言<br>ニルス / nils | ……うかんでも、光は ついてくるね。 | dake.near.ruf |
| <a id="ch01-02001"></a>[ch01-02001](../../../js/bestiary.js#L79) | 助言<br>ニルス / nils | ……葉っぱの かげが できた。もうすこし しげれば、光が かくれそう。 | dake.near.sil |
| <a id="ch01-02002"></a>[ch01-02002](../../../js/bestiary.js#L79) | 助言<br>ニルス / nils | ……いま、うとうとした。もうひとこえ、かも。 | dake.near.som |
| <a id="ch01-02003"></a>[ch01-02003](../../../js/bestiary.js#L79) | 助言<br>ニルス / nils | ……石の かさの下でも、まだ 光ってる。 | dake.near.tera |
| <a id="ch01-02004"></a>[ch01-02004](../../../js/bestiary.js#L79) | 助言<br>ニルス / nils | ……眠くて、それどころじゃ ないみたい。 | dake.near.ami |
| <a id="ch01-02005"></a>[ch01-02005](../../../js/bestiary.js#L79) | 助言<br>ロッタ / lotta | 光が なければ 眠れるんだよね？ 消すか、なにかで おおうか、いっそ 寝かせちゃうか！ | dake.hint |
| <a id="ch01-02006"></a>[ch01-02006](../../../js/bestiary.js#L80) | 助言<br>ニルス / nils | ……寒そう。しっぽの火、いまにも 消えそうだ。 | hino.see |
| <a id="ch01-02007"></a>[ch01-02007](../../../js/bestiary.js#L80) | 助言<br>ニルス / nils | ……もっと 寒がってる。 | hino.near.ak |
| <a id="ch01-02008"></a>[ch01-02008](../../../js/bestiary.js#L80) | 助言<br>ニルス / nils | ……もっと 寒がってる。 | hino.near.-ig |
| <a id="ch01-02009"></a>[ch01-02009](../../../js/bestiary.js#L80) | 助言<br>ロッタ / lotta | 体は 大きくなったけど、火は ちっちゃいままだ！ | hino.near.gran |
| <a id="ch01-02010"></a>[ch01-02010](../../../js/bestiary.js#L80) | 助言<br>ロッタ / lotta | しっぽの火、もっと ぼうぼう 燃えてたら、あったかいよね！ | hino.hint |
| <a id="ch01-02011"></a>[ch01-02011](../../../js/bestiary.js#L81) | 助言<br>ニルス / nils | ……肩、こってる。岩の よろいが、重いんだ。 | mogu.see |
| <a id="ch01-02012"></a>[ch01-02012](../../../js/bestiary.js#L81) | 助言<br>ニルス / nils | ……肩に ずっしり。かわいそう。 | mogu.near.-ruf |
| <a id="ch01-02013"></a>[ch01-02013](../../../js/bestiary.js#L81) | 助言<br>ロッタ / lotta | よろいまで 大きくなった！ もっと 重そう！ | mogu.near.gran |
| <a id="ch01-02014"></a>[ch01-02014](../../../js/bestiary.js#L81) | 助言<br>ロッタ / lotta | やわらかくなった！ ……でも、重いのは おんなじみたい。 | mogu.near.-tera |
| <a id="ch01-02015"></a>[ch01-02015](../../../js/bestiary.js#L81) | 助言<br>ニルス / nils | ……まぶしがってる。つらいのは、目じゃなくて 肩だよ。 | mogu.near.lumi |
| <a id="ch01-02016"></a>[ch01-02016](../../../js/bestiary.js#L81) | 助言<br>ロッタ / lotta | 重いのが つらいなら、軽ーく してあげれば いいんだ！ | mogu.hint |
| <a id="ch01-02017"></a>[ch01-02017](../../../js/bestiary.js#L82) | 助言<br>ニルス / nils | ……足を、かばってる。あの子を みてあげなきゃ。 | shika.near.env |
| <a id="ch01-02018"></a>[ch01-02018](../../../js/bestiary.js#L82) | 助言<br>ニルス / nils | ……痛いうちは、だれも 信じられないよ。 | shika.near.ami |
| <a id="ch01-02019"></a>[ch01-02019](../../../js/bestiary.js#L82) | 助言<br>ロッタ / lotta | けが、なおしてあげたいのに、角の雷が じゃま！ ……雷って、水で 逃げなかったっけ？ | shika.hint |
| <a id="ch01-02020"></a>[ch01-02020](../../../js/bestiary.js#L83) | 助言<br>ニルス / nils | ……休みたいのに、休めないんだ。ずっと。 | yoroi.see |
| <a id="ch01-02021"></a>[ch01-02021](../../../js/bestiary.js#L83) | 助言<br>ニルス / nils | ……けがじゃ ない。つかれてるんだ。 | yoroi.near.sana |
| <a id="ch01-02022"></a>[ch01-02022](../../../js/bestiary.js#L83) | 助言<br>ニルス / nils | ……剣が、すこし 下がった。もうひとこえ。 | yoroi.near.som |
| <a id="ch01-02023"></a>[ch01-02023](../../../js/bestiary.js#L83) | 助言<br>ニルス / nils | ……命令のほうが、先みたい。 | yoroi.near.ami |
| <a id="ch01-02024"></a>[ch01-02024](../../../js/bestiary.js#L83) | 助言<br>ロッタ / lotta | 起こしちゃ だめだよ！ 休ませて あげるの！ | yoroi.near.-som |
| <a id="ch01-02025"></a>[ch01-02025](../../../js/bestiary.js#L83) | 助言<br>ロッタ / lotta | 休ませてあげよう。眠るのでも、動かなくなるのでも。 | yoroi.hint |

<a id="beasts"></a>

## 魔物の情報・戦闘時の個別文

| ID・出典 | 区分／話者 | 原文・指示 | 呼出箇所・条件 |
|---|---|---|---|
| <a id="ch01-01873"></a>[ch01-01873](../../../js/bestiary.js#L9) | 名称 | 木人くん | mokujin.name |
| <a id="ch01-01874"></a>[ch01-01874](../../../js/bestiary.js#L9) | 戦闘 | {n}は かくかくと 礼をした。 | mokujin.plan.note |
| <a id="ch01-01875"></a>[ch01-01875](../../../js/bestiary.js#L10) | 戦闘 | {n}は、かたんと 音をたてて 止まった。 | mokujin.koText |
| <a id="ch01-01876"></a>[ch01-01876](../../../js/bestiary.js#L10) | 説明 | 稽古場の 木の人形。先生の言葉で うごいている。 | mokujin.desc |
| <a id="ch01-01877"></a>[ch01-01877](../../../js/bestiary.js#L10) | 戦闘 | たたかうのが 仕事。うらみは ない。 | mokujin.why |
| <a id="ch01-01878"></a>[ch01-01878](../../../js/bestiary.js#L10) | 戦闘 | 木でできている。火と 相性がよい（燃えるほうの意味で）。 | mokujin.tip |
| <a id="ch01-01879"></a>[ch01-01879](../../../js/bestiary.js#L11) | 名称 | ホコリン | hokori.name |
| <a id="ch01-01880"></a>[ch01-01880](../../../js/bestiary.js#L11) | 戦闘 | {n}は ころころ ころがっている。 | hokori.plan.note |
| <a id="ch01-01881"></a>[ch01-01881](../../../js/bestiary.js#L12) | 戦闘 | {n}は 風にのって、うれしそうに 窓から とんでいった。 | hokori.calmText |
| <a id="ch01-01882"></a>[ch01-01882](../../../js/bestiary.js#L12) | 説明 | すみっこに たまった ほこりが、魔法の のこりかすで うごきだしたもの。 | hokori.desc |
| <a id="ch01-01883"></a>[ch01-01883](../../../js/bestiary.js#L12) | 戦闘 | ほうきが こわい。ほんとうは 風にのって 外へ出たい。 | hokori.why |
| <a id="ch01-01884"></a>[ch01-01884](../../../js/bestiary.js#L12) | 戦闘 | とても軽い。 | hokori.tip |
| <a id="ch01-01885"></a>[ch01-01885](../../../js/bestiary.js#L13) | 名称 | 紙魚（しみ） | shimi.name |
| <a id="ch01-01886"></a>[ch01-01886](../../../js/bestiary.js#L14) | 戦闘 | {n}は「けぷっ」と いって、まんぷくで 帰っていった。 | shimi.calmText |
| <a id="ch01-01887"></a>[ch01-01887](../../../js/bestiary.js#L15) | 説明 | 本の文字を食べる 銀の虫。近ごろは、ものに書かれた字まで 食べるという。 | shimi.desc |
| <a id="ch01-01888"></a>[ch01-01888](../../../js/bestiary.js#L15) | 戦闘 | はらぺこ。字を食べて まんぷくになると 帰る。 | shimi.why |
| <a id="ch01-01889"></a>[ch01-01889](../../../js/bestiary.js#L15) | 戦闘 | よく使われる言葉ほど、おいしいらしい。 | shimi.tip |
| <a id="ch01-01890"></a>[ch01-01890](../../../js/bestiary.js#L16) | 名称 | ツノウサギ | usagi.name |
| <a id="ch01-01891"></a>[ch01-01891](../../../js/bestiary.js#L16) | 戦闘 | {n}は 後ろ足で 地面を けっている……！ | usagi.plan.note<br>!(u.m &amp;&amp; u.m.charge) |
| <a id="ch01-01892"></a>[ch01-01892](../../../js/bestiary.js#L17) | 戦闘 | {n}は 大きくなった自分の影を見て、ふんっと胸をはった。もう なにも こわくないらしい。堂々と 帰っていった。 | usagi.calmText |
| <a id="ch01-01893"></a>[ch01-01893](../../../js/bestiary.js#L18) | 説明 | 丘の草むらに すむ、角のあるウサギ。 | usagi.desc |
| <a id="ch01-01894"></a>[ch01-01894](../../../js/bestiary.js#L18) | 戦闘 | こわがり。自分より大きなものが こわくて、先に とびかかってくる。 | usagi.why |
| <a id="ch01-01895"></a>[ch01-01895](../../../js/bestiary.js#L18) | 戦闘 | 力をためた次は、強い体当たりが くる。 | usagi.tip |
| <a id="ch01-01896"></a>[ch01-01896](../../../js/bestiary.js#L19) | 名称 | カラカラガエル | kaeru.name |
| <a id="ch01-01897"></a>[ch01-01897](../../../js/bestiary.js#L19) | 戦闘 | {n}は「けふっ」と かわいた せきをした。 | kaeru.plan.note |
| <a id="ch01-01898"></a>[ch01-01898](../../../js/bestiary.js#L20) | 戦闘 | 「けろ……けろろ〜ん」{n}の ひびわれた肌に 水がしみこんだ。うっとりした顔で、もう おこっていない。 | kaeru.calmText |
| <a id="ch01-01899"></a>[ch01-01899](../../../js/bestiary.js#L20) | 説明 | 池にすむ 気のいいカエル。……のはずが、池が干あがって カラカラ。 | kaeru.desc |
| <a id="ch01-01900"></a>[ch01-01900](../../../js/bestiary.js#L20) | 戦闘 | かわいていて、つらい。肌が ひびわれている。 | kaeru.why |
| <a id="ch01-01901"></a>[ch01-01901](../../../js/bestiary.js#L20) | 戦闘 | 水気が ないので、熱をうばっても 凍らない。 | kaeru.tip |
| <a id="ch01-01902"></a>[ch01-01902](../../../js/bestiary.js#L21) | 名称 | カブっこ | kabu.name |
| <a id="ch01-01903"></a>[ch01-01903](../../../js/bestiary.js#L21) | 戦闘 | {n}は 根っこで 足ぶみしている。 | kabu.plan.note |
| <a id="ch01-01904"></a>[ch01-01904](../../../js/bestiary.js#L22) | 戦闘 | {n}は ずぼっと 土にうまって、きもちよさそうに 目をとじた。 | kabu.calmText |
| <a id="ch01-01905"></a>[ch01-01905](../../../js/bestiary.js#L22) | 説明 | 温室の畑から 勝手にぬけだした カブ。土のかたまりを 投げてくる。 | kabu.desc |
| <a id="ch01-01906"></a>[ch01-01906](../../../js/bestiary.js#L22) | 戦闘 | 寝床の土が うすくて、落ちつかない。ふかく うまりたい。 | kabu.why |
| <a id="ch01-01907"></a>[ch01-01907](../../../js/bestiary.js#L22) | 戦闘 | 草木のなかま。数が多い。 | kabu.tip |
| <a id="ch01-01908"></a>[ch01-01908](../../../js/bestiary.js#L23) | 名称 | ネムレズダケ | dake.name |
| <a id="ch01-01909"></a>[ch01-01909](../../../js/bestiary.js#L24) | 戦闘 | {n}は まぶしくなくなった。「……ふわあ」やっと 眠れる、という顔で まるくなった。 | dake.calmText |
| <a id="ch01-01910"></a>[ch01-01910](../../../js/bestiary.js#L24) | 説明 | 森のきのこ。体が光りすぎて、もう何日も 眠っていない。 | dake.desc |
| <a id="ch01-01911"></a>[ch01-01911](../../../js/bestiary.js#L24) | 戦闘 | まぶしくて 眠れない。いらいらして、眠りの胞子を ふりまいている。 | dake.why |
| <a id="ch01-01912"></a>[ch01-01912](../../../js/bestiary.js#L24) | 戦闘 | 眠りの胞子は、うかんでいると 当たらない。 | dake.tip |
| <a id="ch01-01913"></a>[ch01-01913](../../../js/bestiary.js#L25) | 名称 | ヒノコトカゲ | hino.name |
| <a id="ch01-01914"></a>[ch01-01914](../../../js/bestiary.js#L25) | 戦闘 | {n}の のどが、赤く ふくらんだ……！ | hino.plan.note |
| <a id="ch01-01915"></a>[ch01-01915](../../../js/bestiary.js#L26) | 戦闘 | {n}の炎が、ぼうっと大きくなった。「くるる……」あったかくて、すっかり ごきげんだ。 | hino.calmText |
| <a id="ch01-01916"></a>[ch01-01916](../../../js/bestiary.js#L26) | 説明 | しっぽに火をともすトカゲ。火が小さくなると、体が冷えて 気が立つ。 | hino.desc |
| <a id="ch01-01917"></a>[ch01-01917](../../../js/bestiary.js#L26) | 戦闘 | 寒い。しっぽの火が、いまにも 消えそうだ。 | hino.why |
| <a id="ch01-01918"></a>[ch01-01918](../../../js/bestiary.js#L26) | 戦闘 | のどが赤くふくらんだら、次は 炎。しめっていると 吐けない。 | hino.tip |
| <a id="ch01-01919"></a>[ch01-01919](../../../js/bestiary.js#L27) | 名称 | イワモグラ | mogu.name |
| <a id="ch01-01920"></a>[ch01-01920](../../../js/bestiary.js#L27) | 戦闘 | {n}は 土にもぐった。地面が もりあがってくる……！ | mogu.plan.note |
| <a id="ch01-01921"></a>[ch01-01921](../../../js/bestiary.js#L28) | 戦闘 | {n}の 岩の よろいが、羽根のように 軽くなった。「おお……肩が らくじゃ……」と いいたげだ。 | mogu.calmText |
| <a id="ch01-01922"></a>[ch01-01922](../../../js/bestiary.js#L28) | 説明 | 岩のよろいを 着こんだモグラ。 | mogu.desc |
| <a id="ch01-01923"></a>[ch01-01923](../../../js/bestiary.js#L28) | 戦闘 | 岩が重くて 肩がこっている。だから きげんが悪い。 | mogu.why |
| <a id="ch01-01924"></a>[ch01-01924](../../../js/bestiary.js#L28) | 戦闘 | 岩のよろいは かたい。目は 光に弱い。 | mogu.tip |
| <a id="ch01-01925"></a>[ch01-01925](../../../js/bestiary.js#L29) | 名称 | カミナリジカ | shika.name |
| <a id="ch01-01926"></a>[ch01-01926](../../../js/bestiary.js#L29) | 戦闘 | {n}の角に、雷が あつまっていく……！ | shika.plan.note |
| <a id="ch01-01927"></a>[ch01-01927](../../../js/bestiary.js#L30) | 戦闘 | ばちっ！ {n}の雷が、言葉を はじきとばした。……先に、雷を なんとかしないと とどかない。 | shika.resistText |
| <a id="ch01-01928"></a>[ch01-01928](../../../js/bestiary.js#L31) | 戦闘 | {n}は 角をふった。……雷が、たまっていない！ | shika.act<br>u.intent.k === 'breath' &amp;&amp; !u.s.shock |
| <a id="ch01-01929"></a>[ch01-01929](../../../js/bestiary.js#L32) | 戦闘 | {n}の足の傷が ふさがった。あらい息が、しずかになっていく。……大きな目が、フィンを見ている。 | shika.calmText |
| <a id="ch01-01930"></a>[ch01-01930](../../../js/bestiary.js#L32) | 説明 | 雷雲とともに 旅をする、森の古い住人。 | shika.desc |
| <a id="ch01-01931"></a>[ch01-01931](../../../js/bestiary.js#L32) | 戦闘 | 足に けがをしている。近づくものは、みな 敵に見える。 | shika.why |
| <a id="ch01-01932"></a>[ch01-01932](../../../js/bestiary.js#L32) | 戦闘 | 角に雷があつまった次は、全員に 落雷。 | shika.tip |
| <a id="ch01-01933"></a>[ch01-01933](../../../js/bestiary.js#L33) | 名称 | さまようよろい | yoroi.name |
| <a id="ch01-01934"></a>[ch01-01934](../../../js/bestiary.js#L33) | 戦闘 | {n}は 剣を 高く ふりあげた……！ | yoroi.plan.note |
| <a id="ch01-01935"></a>[ch01-01935](../../../js/bestiary.js#L34) | 戦闘 | がしゃん……。{n}は 三百年ぶりに 剣をおろし、しずかに 休んだ。 | yoroi.calmText |
| <a id="ch01-01936"></a>[ch01-01936](../../../js/bestiary.js#L34) | 説明 | 書庫の番をする、中身のない よろい。 | yoroi.desc |
| <a id="ch01-01937"></a>[ch01-01937](../../../js/bestiary.js#L34) | 戦闘 | 「まもれ」という 命令を、わすれられずにいる。 | yoroi.why |
| <a id="ch01-01938"></a>[ch01-01938](../../../js/bestiary.js#L34) | 戦闘 | 休むことさえ できれば、命令も わすれられる。剣を とめるなら、ふりおろす 番に。 | yoroi.tip |
| <a id="ch01-01939"></a>[ch01-01939](../../../js/bestiary.js#L35) | 名称 | アクセル | axel.name |
| <a id="ch01-02410"></a>[ch01-02410](../../../js/bestiary.js#L42) | 戦闘 | アクセルは 前髪を はらった。杖の先に 水が あつまっていく……！ | axel.plan.note<br>u.m &amp;&amp; u.m.again |
| <a id="ch01-01940"></a>[ch01-01940](../../../js/bestiary.js#L43) | 戦闘 | アクセルは 前髪を なおしている。 | axel.plan.note<br>!(u.m &amp;&amp; u.m.again) |
| <a id="ch01-01941"></a>[ch01-01941](../../../js/bestiary.js#L44) | 戦闘 | {n}は、ぺたんと しりもちを ついた。 | axel.koText |
| <a id="ch01-01942"></a>[ch01-01942](../../../js/bestiary.js#L44) | 説明 | 名門の子。前髪に 命をかけている。 | axel.desc |
| <a id="ch01-01943"></a>[ch01-01943](../../../js/bestiary.js#L44) | 戦闘 | 負けず嫌い。 | axel.why |
| <a id="ch01-01944"></a>[ch01-01944](../../../js/bestiary.js#L44) | 戦闘 | はじめは 前髪を なおすのに いそがしい。再戦では、杖に 水をためた 次の一撃に 注意。 | axel.tip |
| <a id="ch01-01945"></a>[ch01-01945](../../../js/bestiary.js#L45) | 名称 | 大紙魚リブラ | libra.name |
| <a id="ch01-01946"></a>[ch01-01946](../../../js/bestiary.js#L47) | 戦闘 | {n}は 頭をふった。……まだ、眠るわけには いかない、というように。 | libra.resistText |
| <a id="ch01-01947"></a>[ch01-01947](../../../js/bestiary.js#L50) | 戦闘 | {n}の おなかが、ずっと 鳴っている。……もう これ以上ないほど、あばれている！ | libra.starve<br>r &gt;= .75 |
| <a id="ch01-01948"></a>[ch01-01948](../../../js/bestiary.js#L50) | 戦闘 | {n}の おなかが、また 鳴った。……もっと あばれだした！（痛みが さらに つよくなる） | libra.starve<br>!(r &gt;= .75) / r |
| <a id="ch01-01949"></a>[ch01-01949](../../../js/bestiary.js#L50) | 戦闘 | {n}の おなかが、ぐうう と 鳴った。……はらぺこで、あばれだした！（痛みが つよくなる） | libra.starve<br>!(r &gt;= .75) / !(r) |
| <a id="ch01-01950"></a>[ch01-01950](../../../js/bestiary.js#L55) | 戦闘 | {n}は 口をあけた。……食べる言葉が、見つからない。 | libra.act<br>!(it.k !== 'eat') / !w |
| <a id="ch01-01951"></a>[ch01-01951](../../../js/bestiary.js#L56) | 戦闘 | {n}は「 | libra.act<br>!(it.k !== 'eat') / !(!w) / b.gold.includes(w) &amp;&amp; w !== 'ami' |
| <a id="ch01-01952"></a>[ch01-01952](../../../js/bestiary.js#L56) | 戦闘 | 」に かみついた。……かみきれない！ 声の言葉は、紙には のっていない！ | 同上 |
| <a id="ch01-01953"></a>[ch01-01953](../../../js/bestiary.js#L57) | 戦闘 | {n}の おなかが、すこし ふくれた。……あばれかたが おさまった。（痛みが もとに もどる） | libra.act<br>!(it.k !== 'eat') / !(!w) / !(b.gold.includes(w) &amp;&amp; w !== 'ami') / u.m.rage |
| <a id="ch01-01954"></a>[ch01-01954](../../../js/bestiary.js#L57) | 戦闘 | {n}は「 | libra.act<br>!(it.k !== 'eat') / !(!w) / !(b.gold.includes(w) &amp;&amp; w !== 'ami') |
| <a id="ch01-01955"></a>[ch01-01955](../../../js/bestiary.js#L57) | 戦闘 | 」の字を 食べた！　その体が、言葉のとおりに かわっていく……！ | 同上 |
| <a id="ch01-01956"></a>[ch01-01956](../../../js/bestiary.js#L61) | 戦闘 | {n}は、声の「アミ」を そっと のみこんだ。　……長いしっぽが、ぴたりと 止まった。 | libra.act<br>!(it.k !== 'eat') / !(!w) / !(b.gold.includes(w) &amp;&amp; w !== 'ami') / !(w === 'ig') / !(w === 'ak') / !(w === 'som') / !(w === 'gran') / !(w === 'sana') / !(w === 'tera') / !(w === 'tor') / !(w === 'lumi') / !(w === 'sil') / !(w === 'vel') / !(w === 'vita') / !(w === 'ruf') / w === 'ami' / u.m.phase2 |
| <a id="ch01-01957"></a>[ch01-01957](../../../js/bestiary.js#L61) | 戦闘 | {n}は「アミ」の字を 食べた。　……かみくだくのを やめて、首を かしげている。 | libra.act<br>!(it.k !== 'eat') / !(!w) / !(b.gold.includes(w) &amp;&amp; w !== 'ami') / !(w === 'ig') / !(w === 'ak') / !(w === 'som') / !(w === 'gran') / !(w === 'sana') / !(w === 'tera') / !(w === 'tor') / !(w === 'lumi') / !(w === 'sil') / !(w === 'vel') / !(w === 'vita') / !(w === 'ruf') / w === 'ami' / !(u.m.phase2) |
| <a id="ch01-01958"></a>[ch01-01958](../../../js/bestiary.js#L65) | 戦闘 | {n}の目が、いっしゅん やわらいだ。……口が、その言葉を ほしがるように 動いた。 | libra.onPal |
| <a id="ch01-01959"></a>[ch01-01959](../../../js/bestiary.js#L66) | 説明 | 三百年 生きた 紙魚。体の奥で、だれも読めない字が ひとつ またたいている。 | libra.desc |
| <a id="ch01-01960"></a>[ch01-01960](../../../js/bestiary.js#L66) | 戦闘 | まだ、だれも 知らない。 | libra.why |
| <a id="ch01-01961"></a>[ch01-01961](../../../js/bestiary.js#L66) | 戦闘 | 最後に聞いた言葉を 食べ、その言葉のとおりに なる。 | libra.tip |
| <a id="ch01-01962"></a>[ch01-01962](../../../js/bestiary.js#L67) | 名称 | カゲヒョウ | kage.name |
| <a id="ch01-01963"></a>[ch01-01963](../../../js/bestiary.js#L67) | 戦闘 | 影が、低く かまえた……！ | kage.plan.note |
| <a id="ch01-01964"></a>[ch01-01964](../../../js/bestiary.js#L68) | 説明 | すがたの見えない けもの。影だけが 森を走る。 | kage.desc |
| <a id="ch01-01965"></a>[ch01-01965](../../../js/bestiary.js#L68) | 戦闘 | だれにも 見つけてもらえない。 | kage.why |
| <a id="ch01-01966"></a>[ch01-01966](../../../js/bestiary.js#L68) | 戦闘 | まず、見つけてあげること。それから、ひとりでは ないと 伝えること。 | kage.tip |

<a id="fight"></a>

## 戦闘の会話・行動・敗北時の助言

| ID・出典 | 区分／話者 | 原文・指示 | 呼出箇所・条件 |
|---|---|---|---|
| <a id="ch01-02026"></a>[ch01-02026](../../../js/fight.js#L7) | 戦闘 | 石 | envDef / stone |
| <a id="ch01-02027"></a>[ch01-02027](../../../js/fight.js#L7) | 戦闘 | 岩 | envDef / rock |
| <a id="ch01-02028"></a>[ch01-02028](../../../js/fight.js#L7) | 戦闘 | 水たまり | envDef / puddle |
| <a id="ch01-02029"></a>[ch01-02029](../../../js/fight.js#L7) | 戦闘 | しげみ | envDef / bush |
| <a id="ch01-02030"></a>[ch01-02030](../../../js/fight.js#L7) | 戦闘 | ランプ | envDef / lamp |
| <a id="ch01-02031"></a>[ch01-02031](../../../js/fight.js#L7) | 戦闘 | 樽 | envDef / barrel |
| <a id="ch01-02032"></a>[ch01-02032](../../../js/fight.js#L7) | 戦闘 | 丸太 | envDef / log |
| <a id="ch01-02033"></a>[ch01-02033](../../../js/fight.js#L7) | 戦闘 | 本の山 | envDef / bookpile |
| <a id="ch01-02034"></a>[ch01-02034](../../../js/fight.js#L7) | 戦闘 | じょうろ | envDef / can |
| <a id="ch01-02035"></a>[ch01-02035](../../../js/fight.js#L40) | 戦闘 | ${names.join('と ')}が あらわれた！ | round<br>!(cfg.open) |
| <a id="ch01-02036"></a>[ch01-02036](../../../js/fight.js#L43) | 戦闘 | フィンは 凍りついて 声が出ない！ | round<br>fin.s.sleep &#124;&#124; fin.s.ice / fin.s.ice |
| <a id="ch01-02037"></a>[ch01-02037](../../../js/fight.js#L43) | 戦闘 | フィンは 眠ってしまっている…… | round<br>fin.s.sleep &#124;&#124; fin.s.ice / !(fin.s.ice) |
| <a id="ch01-02038"></a>[ch01-02038](../../../js/fight.js#L55) | 助言<br>ニルス / nils | ……${b.told\['h' + k\] ? '' : 'あのこには、'}『${HV.lang.kana(f)}』は、どうかな。 | chat<br>!(!id('nils') &#124;&#124; !id('lotta')) / !(k0) / !(!k) / b.turn &gt;= 5 &amp;&amp; !b.told\['f' + k\] / f |
| <a id="ch01-02039"></a>[ch01-02039](../../../js/fight.js#L56) | 助言<br>ニルス / nils | ……いまの ぼくらの言葉だと、とどかないかも。……きょうは、追いはらうだけで いいと思う。 | chat<br>!(!id('nils') &#124;&#124; !id('lotta')) / !(k0) / !(!k) / b.turn &gt;= 3 &amp;&amp; d.hint &amp;&amp; !b.told\['h' + k\] / !(can(d)) |
| <a id="ch01-02040"></a>[ch01-02040](../../../js/fight.js#L57) | 助言<br>ロッタ / lotta | わたしたちに 待ってて ほしいときは、「作戦」で 言ってね！ | chat<br>!(!id('nils') &#124;&#124; !id('lotta')) / !(k0) / !(!k) / !(b.turn &gt;= 3 &amp;&amp; d.hint &amp;&amp; !b.told\['h' + k\]) / b.turn === 2 &amp;&amp; b.stance === 'fight' &amp;&amp; !HV.F('watchTip') |
| <a id="ch01-02041"></a>[ch01-02041](../../../js/fight.js#L65) | 戦闘 | ひと息で 唱えられるのは ${HV.bt.breath}語まで。 | F.cast / breath<br>!(!turn) / er / er = breath |
| <a id="ch01-02042"></a>[ch01-02042](../../../js/fight.js#L65) | 戦闘 | 声が 足りない。「息をつく」で ととのえよう。 | F.cast / voice<br>!(!turn) / er / er = voice |
| <a id="ch01-02043"></a>[ch01-02043](../../../js/fight.js#L65) | 戦闘 | 食べられた字が、まじっている！ | F.cast / eaten<br>!(!turn) / er / er = eaten |
| <a id="ch01-02044"></a>[ch01-02044](../../../js/fight.js#L66) | 戦闘 | &lt;h2&gt;にげる？&lt;/h2&gt;&lt;p&gt;にげても、なにも失わない。相手は その場所に のこる。&lt;/p&gt;&lt;div class="opts"&gt;&lt;button type="button" class="btn" data-y&gt;にげる&lt;/button&gt;&lt;button type="button" class="btn gold" data-x&gt;つづける&lt;/button&gt;&lt;/div&gt; | F.side<br>!(!turn &#124;&#124; HV.busy()) / !(k === 'del') / !(k === 'hist') / !(k === 'breath') / k === 'flee' &amp;&amp; !HV.bt.opt.noFlee |
| <a id="ch01-02045"></a>[ch01-02045](../../../js/fight.js#L70) | 戦闘 | &lt;h2&gt;どうぐ&lt;small&gt;つかうと、フィンの番が おわる&lt;/small&gt;&lt;/h2&gt;&lt;div class="list"&gt;${HV.gear.stock().filter(k=&gt;!I\[k\].stuff).map(k =&gt; \`&lt;button type="button" class="it ${allowed(k) ? '' : 'no'}" data-i="${k}" ${allowed(k) ? '' : 'disabled'}&gt;&lt;b&gt;${I\[k\].name} ×${S.items\[k\] &#124;&#124; 0}&lt;/b&gt;${I\[k\].t}&lt;/button&gt;\`).join('')}&lt;/div&gt; | items |
| <a id="ch01-02046"></a>[ch01-02046](../../../js/fight.js#L72) | 戦闘 | &lt;h2&gt;作戦&lt;small&gt;ロッタとニルスへ&lt;/small&gt;&lt;/h2&gt;&lt;div class="list"&gt;&lt;button type="button" class="it ${b.stance === 'fight' ? 'eqd2' : ''}" data-i="fight"&gt;&lt;b&gt;いっしょに たたかって！${b.stance === 'fight' ? '（いま）' : ''}&lt;/b&gt;ロッタは 火とハンマー、ニルスは 守りと手当てと 不意打ち。&lt;/button&gt;&lt;button type="button" class="it" data-i="watch"&gt;&lt;b&gt;手を出さないで。${b.stance === 'watch' ? '（いま）' : ''}&lt;/b&gt;相手を きずつけず、声の はげましと 守りに まわる。相手の「わけ」を なんとかしたいときに。&lt;/button&gt;&lt;/div&gt; | party |
| <a id="ch01-02047"></a>[ch01-02047](../../../js/fight.js#L72) | 吹き出し<br>ロッタ / lotta | わかった。きみに まかせる！ | party<br>!(!\['fight','watch'\].includes(q.dataset.i)) / id('lotta') / b.stance === 'watch' |
| <a id="ch01-02048"></a>[ch01-02048](../../../js/fight.js#L72) | 吹き出し<br>ロッタ / lotta | よーし、いくよ！ | party<br>!(!\['fight','watch'\].includes(q.dataset.i)) / id('lotta') / !(b.stance === 'watch') |
| <a id="ch01-02049"></a>[ch01-02049](../../../js/fight.js#L77) | 戦闘 | たち | play<br>!(!K.length) / N.length &gt; 3 |
| <a id="ch01-02050"></a>[ch01-02050](../../../js/fight.js#L77) | 戦闘 | と  | play<br>!(!K.length) / !(N.length &gt; 3) |
| <a id="ch01-02051"></a>[ch01-02051](../../../js/fight.js#L77) | 戦闘 | ${n}は、${why &#124;&#124; '目をまわして'} 逃げていった。 | play<br>!(!K.length) / !(own) |
| <a id="ch01-02052"></a>[ch01-02052](../../../js/fight.js#L79) | 戦闘 | うまく にげきった！ | play<br>act.k === 'flee' |
| <a id="ch01-02053"></a>[ch01-02053](../../../js/fight.js#L80) | 戦闘 | 声 +${q.n} | play<br>!(act.k === 'flee') / act.k === 'breath' |
| <a id="ch01-02054"></a>[ch01-02054](../../../js/fight.js#L80) | 戦闘 | フィンは 大きく 息をすった。声が もどってくる。 | 同上 |
| <a id="ch01-02055"></a>[ch01-02055](../../../js/fight.js#L80) | 戦闘 | （身がまえて、痛みも すこし へる） | play<br>!(act.k === 'flee') / act.k === 'breath' / q.brace |
| <a id="ch01-02056"></a>[ch01-02056](../../../js/fight.js#L80) | 戦闘 | （つづけてなので、身がまえる ひまがない） | play<br>!(act.k === 'flee') / act.k === 'breath' / !(q.brace) |
| <a id="ch01-02057"></a>[ch01-02057](../../../js/fight.js#L87) | 吹き出し<br>フィン / fin | HV.lang.kana((act.sp.who.sel &#124;&#124; \[\]).concat(act.sp.fx)) + '！' | play<br>!(act.k === 'flee') / !(act.k === 'breath') / !(act.k === 'item') / act.k === 'cast' |
| <a id="ch01-02058"></a>[ch01-02058](../../../js/fight.js#L106) | 戦闘 | おなじ呪文が つづいて、相手は 慣れてきたようだ。（痛みが 弱い） | play<br>!(act.k === 'flee') / !(act.k === 'breath') / !(act.k === 'item') / act.k === 'cast' / b.stale &amp;&amp; !it.told &amp;&amp; st.hits.some(h =&gt; h.dmg &amp;&amp; (id(h.id) &#124;&#124; {}).side === 'e') |
| <a id="ch01-02059"></a>[ch01-02059](../../../js/fight.js#L135) | 戦闘 | 火の 熱さに 目をまわして | play<br>!(act.k === 'flee') / !(r = await done()) / !(r = await done()) / tm.hits.length / w.length / w.every(h =&gt; h.ev === 'burning') |
| <a id="ch01-02060"></a>[ch01-02060](../../../js/fight.js#L135) | 戦闘 | どすんと 落ちて、目をまわして | play<br>!(act.k === 'flee') / !(r = await done()) / !(r = await done()) / tm.hits.length / w.length / !(w.every(h =&gt; h.ev === 'burning')) / w.every(h =&gt; h.ev === 'land') |
| <a id="ch01-02061"></a>[ch01-02061](../../../js/fight.js#L135) | 戦闘 | 「${WD\[w\].kana}」の字が もどってきた。 | play<br>!(act.k === 'flee') / !(r = await done()) / !(r = await done()) |
| <a id="ch01-02062"></a>[ch01-02062](../../../js/fight.js#L142) | 戦闘 | みんなで 焼きたてパンを ほおばった！ | item<br>k === 'pan' |
| <a id="ch01-02063"></a>[ch01-02063](../../../js/fight.js#L142) | 戦闘 | 声 +${n} | item<br>!(k === 'pan') / k === 'drop' |
| <a id="ch01-02064"></a>[ch01-02064](../../../js/fight.js#L142) | 戦闘 | のどが すうっとした。声が もどった！ | 同上 |
| <a id="ch01-02065"></a>[ch01-02065](../../../js/fight.js#L142) | 戦闘 | ぱっと 粉が ひろがった！ 相手は 目が くらんでいる。 | item<br>!(k === 'pan') / !(k === 'drop') |
| <a id="ch01-02066"></a>[ch01-02066](../../../js/fight.js#L198) | 戦闘 | おだやかに なった | hit<br>!(!e) / e.gone / h.calm &#124;&#124; e.gone === 'calm' |
| <a id="ch01-02411"></a>[ch01-02411](../../../js/fight.js#L199) | 戦闘 | フィンは、ふみとどまった！ | hit<br>!(!e) / h.grit |
| <a id="ch01-02067"></a>[ch01-02067](../../../js/fight.js#L200) | 戦闘 | ${e.name}は、もう 立てない……！ | hit<br>!(!e) / h.down &#124;&#124; e.down / !e.\_dn |
| <a id="ch01-02068"></a>[ch01-02068](../../../js/fight.js#L222) | 戦闘 | たち | show / name<br>a.length &gt; 1 &amp;&amp; !a\[0\].h.note &amp;&amp; L.EV\[a\[0\].h.ev\] / a.length &gt; 3 |
| <a id="ch01-02069"></a>[ch01-02069](../../../js/fight.js#L222) | 戦闘 | と  | show / name<br>a.length &gt; 1 &amp;&amp; !a\[0\].h.note &amp;&amp; L.EV\[a\[0\].h.ev\] / !(a.length &gt; 3) |
| <a id="ch01-02070"></a>[ch01-02070](../../../js/fight.js#L238) | 行動 | 「まずは、よーく 見よう！」ロッタは 身がまえた。 | LN / look |
| <a id="ch01-02071"></a>[ch01-02071](../../../js/fight.js#L238) | 行動 | 「イグ！」ロッタの炎が とぶ！ | LN / fire |
| <a id="ch01-02072"></a>[ch01-02072](../../../js/fight.js#L238) | 行動 | 「燃えろーっ、イグ！」 | 同上 |
| <a id="ch01-02073"></a>[ch01-02073](../../../js/fight.js#L238) | 行動 | 「ハンマーの 時間だよ！」 | LN / smash |
| <a id="ch01-02074"></a>[ch01-02074](../../../js/fight.js#L238) | 行動 | 「どっせーい！」 | 同上 |
| <a id="ch01-02075"></a>[ch01-02075](../../../js/fight.js#L238) | 行動 | 「声、出てるよ！ がんばれ！」 | LN / cheer |
| <a id="ch01-02076"></a>[ch01-02076](../../../js/fight.js#L238) | 行動 | ニルスが、そっと 前に出た。 | LN / guard |
| <a id="ch01-02077"></a>[ch01-02077](../../../js/fight.js#L238) | 行動 | 「……じっとして。すぐ すむから」 | LN / heal |
| <a id="ch01-02078"></a>[ch01-02078](../../../js/fight.js#L238) | 行動 | いつのまにか、ニルスが 後ろにいた。 | LN / sneak |
| <a id="ch01-02079"></a>[ch01-02079](../../../js/fight.js#L238) | 行動 | {n}の たいあたり！ | LN / bump |
| <a id="ch01-02080"></a>[ch01-02080](../../../js/fight.js#L245) | 戦闘 | 声 +${st.voice} | showAct<br>!(st.act === 'skip') / st.voice !== undefined / st.voice |
| <a id="ch01-02081"></a>[ch01-02081](../../../js/fight.js#L246) | 戦闘 | 「……これ、落ちてた」ニルスが ${c}コイン ひろってきた。 | showAct<br>!(st.act === 'skip') / st.steal |
| <a id="ch01-02412"></a>[ch01-02412](../../../js/fight.js#L279) | 戦闘 | アクセルの 水の一撃！ | showFoe<br>!(st.k === 'skip' &#124;&#124; (st.note &amp;&amp; !st.hits.length &amp;&amp; !st.calm)) / st.k === 'hit' &amp;&amp; t / water |
| <a id="ch01-02082"></a>[ch01-02082](../../../js/fight.js#L287) | 戦闘 | ${u.name}が 炎を 吹いた！ | showFoe<br>!(st.k === 'skip' &#124;&#124; (st.note &amp;&amp; !st.hits.length &amp;&amp; !st.calm)) / !(st.k === 'hit' &amp;&amp; t) / st.k === 'breath' / w === 'ig' |
| <a id="ch01-02083"></a>[ch01-02083](../../../js/fight.js#L287) | 戦闘 | ${u.name}の 落雷！ | showFoe<br>!(st.k === 'skip' &#124;&#124; (st.note &amp;&amp; !st.hits.length &amp;&amp; !st.calm)) / !(st.k === 'hit' &amp;&amp; t) / st.k === 'breath' / !(w === 'ig') / w === 'tor' |
| <a id="ch01-02084"></a>[ch01-02084](../../../js/fight.js#L287) | 戦闘 | ${u.name}が 無数の紙を 吹きつけた！ | showFoe<br>!(st.k === 'skip' &#124;&#124; (st.note &amp;&amp; !st.hits.length &amp;&amp; !st.calm)) / !(st.k === 'hit' &amp;&amp; t) / st.k === 'breath' / !(w === 'ig') / !(w === 'tor') |
| <a id="ch01-02085"></a>[ch01-02085](../../../js/fight.js#L289) | 吹き出し<br>e | ……ふわあ | showFoe<br>!(st.k === 'skip' &#124;&#124; (st.note &amp;&amp; !st.hits.length &amp;&amp; !st.calm)) / !(st.k === 'hit' &amp;&amp; t) / !(st.k === 'breath') / !(st.k === 'eat') / h.ev === 'drowsy' |
| <a id="ch01-02086"></a>[ch01-02086](../../../js/fight.js#L294) | 戦闘 | &lt;b&gt;${calm === (F.last &#124;&#124; \[\]).length ? 'だれも きずつけずに おさめた！' : 'きりぬけた！'}&lt;/b&gt;${calm &amp;&amp; calm &lt; F.last.length ? \`&lt;br&gt;おだやかに ${calm}・目をまわした ${F.last.length - calm}\` : ''}&lt;br&gt;経験 +${xp}${co ? \`　${co} コイン\` : ''} | reward |
| <a id="ch01-02087"></a>[ch01-02087](../../../js/fight.js#L294) | 戦闘 | 相手の「わけ」を なんとかできれば、たたかわずに おさまることも ある。（経験も 多い） | reward<br>!calm &amp;&amp; HV.S.f.koTip !== 2 &amp;&amp; (F.last &#124;&#124; \[\]).some(q =&gt; HV.beasts\[q.k\].calm &amp;&amp; can(HV.beasts\[q.k\])) |
| <a id="ch01-02088"></a>[ch01-02088](../../../js/fight.js#L300) | 戦闘 | &lt;h2&gt;……まけてしまった。&lt;/h2&gt;<br>        &lt;p&gt;フィンは ひざをついた。まだ、できることは あるはずだ。&lt;/p&gt;<br>        &lt;p class="nt" style="background:#fff;border:2px dashed #cdb48c;border-radius:12px;padding:9px 14px"&gt;&lt;b&gt;ふりかえり&lt;/b&gt;　${h}&lt;/p&gt;<br>        &lt;div class="opts"&gt;<br>          &lt;button type="button" class="btn gold" data-r="0"&gt;はじめから もう一度&lt;/button&gt;<br>          &lt;button type="button" class="btn" data-r="1"&gt;装備を かえて もう一度&lt;/button&gt;<br>          &lt;button type="button" class="btn" data-r="3"&gt;手を かりて もう一度&lt;br&gt;&lt;small&gt;この一戦だけ、相手の攻撃の 痛みが4割に&lt;/small&gt;&lt;/button&gt;<br>          ${cfg.noFlee ? '' : '&lt;button type="button" class="btn" data-r="2"&gt;いったん 引きかえす&lt;/button&gt;'}<br>        &lt;/div&gt; | lost |
| <a id="ch01-02413"></a>[ch01-02413](../../../js/fight.js#L326) | 戦闘 | 力を ためているあいだは、動きを とめても 力は たまる。とめるなら、大技を だす番に。「息をつく」で 身がまえる手も あるよ。 | why<br>!(cfg.lose) / l.some(u =&gt; u.d.keen &amp;&amp; (u.intent?.big &#124;&#124; u.intent?.k === 'charge')) |
| <a id="ch01-02089"></a>[ch01-02089](../../../js/fight.js#L327) | 戦闘 | 声を つかいきっていた。「息をつく」と、声がもどり、痛みも すこし へる。（つづけると、身がまえる ひまはない） | why<br>!(cfg.lose) / !(l.some(u =&gt; u.d.keen &amp;&amp; (u.intent?.big &#124;&#124; u.intent?.k === 'charge'))) / b.voice &lt; 3 |
| <a id="ch01-02090"></a>[ch01-02090](../../../js/fight.js#L328) | 戦闘 | 数に おされた。「言葉で えらぶ」で、まとめて ねらえないだろうか。 | why<br>!(cfg.lose) / !(l.some(u =&gt; u.d.keen &amp;&amp; (u.intent?.big &#124;&#124; u.intent?.k === 'charge'))) / !(b.voice &lt; 3) / l.length &gt; 2 |
| <a id="ch01-02091"></a>[ch01-02091](../../../js/fight.js#L329) | 戦闘 | 相手が「ためている」ときは、大きな攻撃の まえぶれ。眠らせる、凍らせる、うかべる……動けなくする手がある。おなじ手には なれてしまうから、ちがう手を まぜてみよう。 | why<br>!(cfg.lose) / !(l.some(u =&gt; u.d.keen &amp;&amp; (u.intent?.big &#124;&#124; u.intent?.k === 'charge'))) / !(b.voice &lt; 3) / !(l.length &gt; 2) / l.some(u =&gt; u.intent &amp;&amp; u.intent.k === 'charge') |
| <a id="ch01-02092"></a>[ch01-02092](../../../js/fight.js#L330) | 戦闘 | まわりのものも、魔法の相手になる。 | why<br>!(cfg.lose) / !(l.some(u =&gt; u.d.keen &amp;&amp; (u.intent?.big &#124;&#124; u.intent?.k === 'charge'))) / !(b.voice &lt; 3) / !(l.length &gt; 2) / !(l.some(u =&gt; u.intent &amp;&amp; u.intent.k === 'charge')) / !(d) |
| <a id="ch01-02414"></a>[ch01-02414](../../../js/fight.js#L335) | 戦闘 | 雷が ぬけている | INT<br>it?.k === 'breath' &amp;&amp; u.d.stormBody &amp;&amp; !u.s.shock &amp;&amp; !w |
| <a id="ch01-02093"></a>[ch01-02093](../../../js/fight.js#L340) | 戦闘 | ねむっている | INT / sleep<br>!(it?.k === 'breath' &amp;&amp; u.d.stormBody &amp;&amp; !u.s.shock &amp;&amp; !w) / w &amp;&amp; w !== 'idle' / w = sleep |
| <a id="ch01-02094"></a>[ch01-02094](../../../js/fight.js#L340) | 戦闘 | 凍っている | INT / ice<br>!(it?.k === 'breath' &amp;&amp; u.d.stormBody &amp;&amp; !u.s.shock &amp;&amp; !w) / w &amp;&amp; w !== 'idle' / w = ice |
| <a id="ch01-02095"></a>[ch01-02095](../../../js/fight.js#L340) | 戦闘 | くらくら | INT / stun<br>!(it?.k === 'breath' &amp;&amp; u.d.stormBody &amp;&amp; !u.s.shock &amp;&amp; !w) / w &amp;&amp; w !== 'idle' / w = stun |
| <a id="ch01-02096"></a>[ch01-02096](../../../js/fight.js#L340) | 戦闘 | うごけない | INT / bind<br>!(it?.k === 'breath' &amp;&amp; u.d.stormBody &amp;&amp; !u.s.shock &amp;&amp; !w) / w &amp;&amp; w !== 'idle' / w = bind |
| <a id="ch01-02097"></a>[ch01-02097](../../../js/fight.js#L340) | 戦闘 | 空中で じたばた | INT / air<br>!(it?.k === 'breath' &amp;&amp; u.d.stormBody &amp;&amp; !u.s.shock &amp;&amp; !w) / w &amp;&amp; w !== 'idle' / w = air |
| <a id="ch01-02098"></a>[ch01-02098](../../../js/fight.js#L340) | 戦闘 | 火が でない | INT / fizzle<br>!(it?.k === 'breath' &amp;&amp; u.d.stormBody &amp;&amp; !u.s.shock &amp;&amp; !w) / w &amp;&amp; w !== 'idle' / w = fizzle |
| <a id="ch01-02099"></a>[ch01-02099](../../../js/fight.js#L340) | 戦闘 | とどかない | INT / high<br>!(it?.k === 'breath' &amp;&amp; u.d.stormBody &amp;&amp; !u.s.shock &amp;&amp; !w) / w &amp;&amp; w !== 'idle' / w = high |
| <a id="ch01-02100"></a>[ch01-02100](../../../js/fight.js#L340) | 戦闘 | 見うしなった | INT / lostsight<br>!(it?.k === 'breath' &amp;&amp; u.d.stormBody &amp;&amp; !u.s.shock &amp;&amp; !w) / w &amp;&amp; w !== 'idle' / w = lostsight |
| <a id="ch01-02101"></a>[ch01-02101](../../../js/fight.js#L340) | 戦闘 | 目がくらんでいる | INT / blind<br>!(it?.k === 'breath' &amp;&amp; u.d.stormBody &amp;&amp; !u.s.shock &amp;&amp; !w) / w &amp;&amp; w !== 'idle' / w = blind |
| <a id="ch01-02102"></a>[ch01-02102](../../../js/fight.js#L340) | 戦闘 | ${it.big ? '強い ' : ''}こうげき ${n} → ${g ? g.name : ''} | INT / hit<br>!(it?.k === 'breath' &amp;&amp; u.d.stormBody &amp;&amp; !u.s.shock &amp;&amp; !w) / !(w &amp;&amp; w !== 'idle') / !(!it) / it.k = hit |
| <a id="ch01-02103"></a>[ch01-02103](../../../js/fight.js#L340) | 戦闘 | ぜんいんに ${n} | INT / breath<br>!(it?.k === 'breath' &amp;&amp; u.d.stormBody &amp;&amp; !u.s.shock &amp;&amp; !w) / !(w &amp;&amp; w !== 'idle') / !(!it) / it.k = breath |
| <a id="ch01-02104"></a>[ch01-02104](../../../js/fight.js#L340) | 戦闘 | 力を ためている | INT / charge<br>!(it?.k === 'breath' &amp;&amp; u.d.stormBody &amp;&amp; !u.s.shock &amp;&amp; !w) / !(w &amp;&amp; w !== 'idle') / !(!it) / it.k = charge |
| <a id="ch01-02105"></a>[ch01-02105](../../../js/fight.js#L340) | 戦闘 | 言葉を 食べる | INT / eat<br>!(it?.k === 'breath' &amp;&amp; u.d.stormBody &amp;&amp; !u.s.shock &amp;&amp; !w) / !(w &amp;&amp; w !== 'idle') / !(!it) / it.k = eat |
| <a id="ch01-02106"></a>[ch01-02106](../../../js/fight.js#L340) | 戦闘 | 眠りの 胞子 | INT / spore<br>!(it?.k === 'breath' &amp;&amp; u.d.stormBody &amp;&amp; !u.s.shock &amp;&amp; !w) / !(w &amp;&amp; w !== 'idle') / !(!it) / it.k = spore |
| <a id="ch01-02107"></a>[ch01-02107](../../../js/fight.js#L340) | 戦闘 | ようすを 見ている | INT / idle<br>!(it?.k === 'breath' &amp;&amp; u.d.stormBody &amp;&amp; !u.s.shock &amp;&amp; !w) / !(w &amp;&amp; w !== 'idle') / !(!it) / it.k = idle |
| <a id="ch01-02108"></a>[ch01-02108](../../../js/fight.js#L356) | 戦闘 | まもられている | F.over<br>!(!b&#124;&#124;b.reading) / !(foe) / e.t.guard |
| <a id="ch01-02109"></a>[ch01-02109](../../../js/fight.js#L356) | 戦闘 | ねらわれている | F.over<br>!(!b&#124;&#124;b.reading) / !(foe) / !(e.t.guard) / threat |

<a id="battle"></a>

## 戦闘結果・効かなかったとき

| ID・出典 | 区分／話者 | 原文・指示 | 呼出箇所・条件 |
|---|---|---|---|
| <a id="ch01-02110"></a>[ch01-02110](../../../js/battle.js#L22) | 戦闘 | ノン・ | tokName<br>t.neg |
| <a id="ch01-02111"></a>[ch01-02111](../../../js/battle.js#L34) | 戦闘 | フィン | B.create |
| <a id="ch01-02112"></a>[ch01-02112](../../../js/battle.js#L34) | 戦闘 | ロッタ | B.create<br>cfg.lotta |
| <a id="ch01-02113"></a>[ch01-02113](../../../js/battle.js#L34) | 戦闘 | ニルス | B.create<br>cfg.nils |
| <a id="ch01-02114"></a>[ch01-02114](../../../js/battle.js#L95) | 戦闘 | {n}は、言葉を ふりはらった！ | hitOne<br>e.d.resist &amp;&amp; e.d.resist(e, tok, b) / !(e.d.resistText) |
| <a id="ch01-02115"></a>[ch01-02115](../../../js/battle.js#L96) | 戦闘 | {n}は、ぱっちり 目がさめている。……まだ、眠れそうにない。 | hitOne<br>!(e.d.resist &amp;&amp; e.d.resist(e, tok, b)) / e.t.awake &amp;&amp; tok.w === 'som' &amp;&amp; !tok.neg &amp;&amp; e.side === 'e' &amp;&amp; !(e.d.sleepy &amp;&amp; e.d.sleepy(e)) |
| <a id="ch01-02116"></a>[ch01-02116](../../../js/battle.js#L98) | 戦闘 | {n}は うとうと している。もう ひとこえで 眠りそうだ。 | hitOne<br>!(e.d.resist &amp;&amp; e.d.resist(e, tok, b)) / !(e.t.awake &amp;&amp; tok.w === 'som' &amp;&amp; !tok.neg &amp;&amp; e.side === 'e' &amp;&amp; !(e.d.sleepy &amp;&amp; e.d.sleepy(e))) / tok.w === 'som' &amp;&amp; !tok.neg &amp;&amp; e.max &amp;&amp; e.s.life &amp;&amp; !e.s.sleep &amp;&amp; !e.s.fire &amp;&amp; !e.s.shock &amp;&amp; !(e.hp &lt;= e.max \* .5 &#124;&#124; e.t.drowsy &#124;&#124; (e.d.sleepy &amp;&amp; e.d.sleepy(e))) &amp;&amp; e.side === 'e' |
| <a id="ch01-02117"></a>[ch01-02117](../../../js/battle.js#L99) | 戦闘 | {n}は、たたかうのを やめた。……なかまに なってくれた！ | hitOne<br>!(e.d.resist &amp;&amp; e.d.resist(e, tok, b)) / !(e.t.awake &amp;&amp; tok.w === 'som' &amp;&amp; !tok.neg &amp;&amp; e.side === 'e' &amp;&amp; !(e.d.sleepy &amp;&amp; e.d.sleepy(e))) / !(tok.w === 'som' &amp;&amp; !tok.neg &amp;&amp; e.max &amp;&amp; e.s.life &amp;&amp; !e.s.sleep &amp;&amp; !e.s.fire &amp;&amp; !e.s.shock &amp;&amp; !(e.hp &lt;= e.max \* .5 &#124;&#124; e.t.drowsy &#124;&#124; (e.d.sleepy &amp;&amp; e.d.sleepy(e))) &amp;&amp; e.side === 'e') / tok.w === 'ami' &amp;&amp; !tok.neg &amp;&amp; e.side === 'e' / open &amp;&amp; !e.d.boss |
| <a id="ch01-02118"></a>[ch01-02118](../../../js/battle.js#L114) | 戦闘 | {n}は ちいさな声で「きゅう」と鳴いて、一目散に にげていった。 | hitOne<br>!(e.d.resist &amp;&amp; e.d.resist(e, tok, b)) / !(e.t.awake &amp;&amp; tok.w === 'som' &amp;&amp; !tok.neg &amp;&amp; e.side === 'e' &amp;&amp; !(e.d.sleepy &amp;&amp; e.d.sleepy(e))) / !(tok.w === 'som' &amp;&amp; !tok.neg &amp;&amp; e.max &amp;&amp; e.s.life &amp;&amp; !e.s.sleep &amp;&amp; !e.s.fire &amp;&amp; !e.s.shock &amp;&amp; !(e.hp &lt;= e.max \* .5 &#124;&#124; e.t.drowsy &#124;&#124; (e.d.sleepy &amp;&amp; e.d.sleepy(e))) &amp;&amp; e.side === 'e') / !(tok.w === 'ami' &amp;&amp; !tok.neg &amp;&amp; e.side === 'e') / !(e.side === 'o') / foe &amp;&amp; !e.d.boss &amp;&amp; e.size === 0 &amp;&amp; e.hp &lt;= e.max \* .45 |
| <a id="ch01-02119"></a>[ch01-02119](../../../js/battle.js#L115) | 戦闘 | {n}が 光りだした。まわりが よく見える。 | hitOne<br>!(e.d.resist &amp;&amp; e.d.resist(e, tok, b)) / !(e.t.awake &amp;&amp; tok.w === 'som' &amp;&amp; !tok.neg &amp;&amp; e.side === 'e' &amp;&amp; !(e.d.sleepy &amp;&amp; e.d.sleepy(e))) / !(tok.w === 'som' &amp;&amp; !tok.neg &amp;&amp; e.max &amp;&amp; e.s.life &amp;&amp; !e.s.sleep &amp;&amp; !e.s.fire &amp;&amp; !e.s.shock &amp;&amp; !(e.hp &lt;= e.max \* .5 &#124;&#124; e.t.drowsy &#124;&#124; (e.d.sleepy &amp;&amp; e.d.sleepy(e))) &amp;&amp; e.side === 'e') / !(tok.w === 'ami' &amp;&amp; !tok.neg &amp;&amp; e.side === 'e') / !(e.side === 'o') / !(foe) |
| <a id="ch01-02120"></a>[ch01-02120](../../../js/battle.js#L117) | 戦闘 | ばきん！ {n}の かたい よろいが くだけた！ | hitOne<br>!(e.d.resist &amp;&amp; e.d.resist(e, tok, b)) / !(e.t.awake &amp;&amp; tok.w === 'som' &amp;&amp; !tok.neg &amp;&amp; e.side === 'e' &amp;&amp; !(e.d.sleepy &amp;&amp; e.d.sleepy(e))) / !(tok.w === 'som' &amp;&amp; !tok.neg &amp;&amp; e.max &amp;&amp; e.s.life &amp;&amp; !e.s.sleep &amp;&amp; !e.s.fire &amp;&amp; !e.s.shock &amp;&amp; !(e.hp &lt;= e.max \* .5 &#124;&#124; e.t.drowsy &#124;&#124; (e.d.sleepy &amp;&amp; e.d.sleepy(e))) &amp;&amp; e.side === 'e') / !(tok.w === 'ami' &amp;&amp; !tok.neg &amp;&amp; e.side === 'e') / !(e.side === 'o') / before.stone &amp;&amp; foe |
| <a id="ch01-02121"></a>[ch01-02121](../../../js/battle.js#L118) | 戦闘 | {n}の体を、石の よろいが つつんだ！ | hitOne<br>!(e.d.resist &amp;&amp; e.d.resist(e, tok, b)) / !(e.t.awake &amp;&amp; tok.w === 'som' &amp;&amp; !tok.neg &amp;&amp; e.side === 'e' &amp;&amp; !(e.d.sleepy &amp;&amp; e.d.sleepy(e))) / !(tok.w === 'som' &amp;&amp; !tok.neg &amp;&amp; e.max &amp;&amp; e.s.life &amp;&amp; !e.s.sleep &amp;&amp; !e.s.fire &amp;&amp; !e.s.shock &amp;&amp; !(e.hp &lt;= e.max \* .5 &#124;&#124; e.t.drowsy &#124;&#124; (e.d.sleepy &amp;&amp; e.d.sleepy(e))) &amp;&amp; e.side === 'e') / !(tok.w === 'ami' &amp;&amp; !tok.neg &amp;&amp; e.side === 'e') / !(e.side === 'o') / !foe |
| <a id="ch01-02122"></a>[ch01-02122](../../../js/battle.js#L119) | 戦闘 | {n}の かたい よろいが、おもちのように やわらかくなった！ | hitOne<br>!(e.d.resist &amp;&amp; e.d.resist(e, tok, b)) / !(e.t.awake &amp;&amp; tok.w === 'som' &amp;&amp; !tok.neg &amp;&amp; e.side === 'e' &amp;&amp; !(e.d.sleepy &amp;&amp; e.d.sleepy(e))) / !(tok.w === 'som' &amp;&amp; !tok.neg &amp;&amp; e.max &amp;&amp; e.s.life &amp;&amp; !e.s.sleep &amp;&amp; !e.s.fire &amp;&amp; !e.s.shock &amp;&amp; !(e.hp &lt;= e.max \* .5 &#124;&#124; e.t.drowsy &#124;&#124; (e.d.sleepy &amp;&amp; e.d.sleepy(e))) &amp;&amp; e.side === 'e') / !(tok.w === 'ami' &amp;&amp; !tok.neg &amp;&amp; e.side === 'e') / !(e.side === 'o') / foe |
| <a id="ch01-02123"></a>[ch01-02123](../../../js/battle.js#L122) | 戦闘 | {n}は、もとの しずかな ものに もどった。 | 同上 |
| <a id="ch01-02124"></a>[ch01-02124](../../../js/battle.js#L124) | 戦闘 | {n}の胸のあたりが、ぽっと あたたかくなった。力が わいてくる！ | hitOne<br>!(e.d.resist &amp;&amp; e.d.resist(e, tok, b)) / !(e.t.awake &amp;&amp; tok.w === 'som' &amp;&amp; !tok.neg &amp;&amp; e.side === 'e' &amp;&amp; !(e.d.sleepy &amp;&amp; e.d.sleepy(e))) / !(tok.w === 'som' &amp;&amp; !tok.neg &amp;&amp; e.max &amp;&amp; e.s.life &amp;&amp; !e.s.sleep &amp;&amp; !e.s.fire &amp;&amp; !e.s.shock &amp;&amp; !(e.hp &lt;= e.max \* .5 &#124;&#124; e.t.drowsy &#124;&#124; (e.d.sleepy &amp;&amp; e.d.sleepy(e))) &amp;&amp; e.side === 'e') / !(tok.w === 'ami' &amp;&amp; !tok.neg &amp;&amp; e.side === 'e') / !(e.side === 'o') / !foe |
| <a id="ch01-02125"></a>[ch01-02125](../../../js/battle.js#L128) | 戦闘 | ばりばりばりっ！ ぬれた体に、自分の雷が まわってしまった！ {n}の角から 雷が 消えた！ | hitOne<br>!(e.d.resist &amp;&amp; e.d.resist(e, tok, b)) / !(e.t.awake &amp;&amp; tok.w === 'som' &amp;&amp; !tok.neg &amp;&amp; e.side === 'e' &amp;&amp; !(e.d.sleepy &amp;&amp; e.d.sleepy(e))) / !(tok.w === 'som' &amp;&amp; !tok.neg &amp;&amp; e.max &amp;&amp; e.s.life &amp;&amp; !e.s.sleep &amp;&amp; !e.s.fire &amp;&amp; !e.s.shock &amp;&amp; !(e.hp &lt;= e.max \* .5 &#124;&#124; e.t.drowsy &#124;&#124; (e.d.sleepy &amp;&amp; e.d.sleepy(e))) &amp;&amp; e.side === 'e') / !(tok.w === 'ami' &amp;&amp; !tok.neg &amp;&amp; e.side === 'e') / !(e.side === 'o') / e.d.stormBody &amp;&amp; foe &amp;&amp; e.s.wet &amp;&amp; e.s.shock &amp;&amp; ev !== 'bigzap' |
| <a id="ch01-02126"></a>[ch01-02126](../../../js/battle.js#L144) | 戦闘 | どかーん！！ 焼けた{n}が はじけて、かけらが 飛びちった！ | envEffect<br>ev === 'crack' |
| <a id="ch01-02127"></a>[ch01-02127](../../../js/battle.js#L145) | 戦闘 | {n}が いっきに 燃えあがった！ 熱い風が 相手を つつむ！ | envEffect<br>!(ev === 'crack') / ev === 'blaze' |
| <a id="ch01-02128"></a>[ch01-02128](../../../js/battle.js#L146) | 戦闘 | {n}が 目もくらむ光を はなった！ 相手は なにも見えない！ | envEffect<br>!(ev === 'crack') / !(ev === 'blaze') / ev === 'dazzle' |
| <a id="ch01-02129"></a>[ch01-02129](../../../js/battle.js#L147) | 戦闘 | もうもうと 湯気が あがった！ 相手は こちらを 見うしなった！ | envEffect<br>!(ev === 'crack') / !(ev === 'blaze') / !(ev === 'dazzle') / ev === 'boil' |
| <a id="ch01-02130"></a>[ch01-02130](../../../js/battle.js#L148) | 戦闘 | {n}に、目がひらいた！ いっしょに たたかってくれる！ | envEffect<br>!(ev === 'crack') / !(ev === 'blaze') / !(ev === 'dazzle') / !(ev === 'boil') / ev === 'born' |
| <a id="ch01-02131"></a>[ch01-02131](../../../js/battle.js#L149) | 戦闘 | ばきっ！ {n}が こわれた。 | envEffect<br>!(ev === 'crack') / !(ev === 'blaze') / !(ev === 'dazzle') / !(ev === 'boil') / !(ev === 'born') / ev === 'brk' |
| <a id="ch01-02132"></a>[ch01-02132](../../../js/battle.js#L150) | 戦闘 | {n}から のびた つるが、 | envEffect<br>!(ev === 'crack') / !(ev === 'blaze') / !(ev === 'dazzle') / !(ev === 'boil') / !(ev === 'born') / !(ev === 'brk') / ev === 'vines' &#124;&#124; ev === 'moss' &#124;&#124; ev === 'bloom' / f &amp;&amp; ev !== 'moss' |
| <a id="ch01-02133"></a>[ch01-02133](../../../js/battle.js#L150) | 戦闘 | の足に からみついた！ | 同上 |
| <a id="ch01-02134"></a>[ch01-02134](../../../js/battle.js#L151) | 戦闘 | {n}が 凍って、地面が つるつるに！ 相手は 足を すべらせている！ | envEffect<br>!(ev === 'crack') / !(ev === 'blaze') / !(ev === 'dazzle') / !(ev === 'boil') / !(ev === 'born') / !(ev === 'brk') / !(ev === 'vines' &#124;&#124; ev === 'moss' &#124;&#124; ev === 'bloom') / ev === 'freeze' &amp;&amp; e.d.water / f.length |
| <a id="ch01-02135"></a>[ch01-02135](../../../js/battle.js#L172) | 戦闘 | ざっぱーん！！ {n}が 大波になって おしよせた！ | fling<br>!(!to &#124;&#124; to === e) / !(ev !== 'crash') / e.d.wave |
| <a id="ch01-02136"></a>[ch01-02136](../../../js/battle.js#L172) | 戦闘 | 「いっけええええ！」ロッタが 砲弾みたいに 飛んでいった！ | fling<br>!(!to &#124;&#124; to === e) / !(ev !== 'crash') / !(e.d.wave) / e.id === 'lotta' |
| <a id="ch01-02137"></a>[ch01-02137](../../../js/battle.js#L172) | 戦闘 | 「えっ、ぼく？ うわあああ」ニルスが 飛んでいった！ | fling<br>!(!to &#124;&#124; to === e) / !(ev !== 'crash') / !(e.d.wave) / !(e.id === 'lotta') / e.id === 'nils' |
| <a id="ch01-02138"></a>[ch01-02138](../../../js/battle.js#L172) | 戦闘 | フィンは、自分で自分を 飛ばした！ | fling<br>!(!to &#124;&#124; to === e) / !(ev !== 'crash') / !(e.d.wave) / !(e.id === 'lotta') / !(e.id === 'nils') / e.id === 'fin' |
| <a id="ch01-02139"></a>[ch01-02139](../../../js/battle.js#L172) | 戦闘 | {n}が  | fling<br>!(!to &#124;&#124; to === e) / !(ev !== 'crash') / !(e.d.wave) / !(e.id === 'lotta') / !(e.id === 'nils') / !(e.id === 'fin') |
| <a id="ch01-02140"></a>[ch01-02140](../../../js/battle.js#L172) | 戦闘 | に ぶつかった！ | 同上 |
| <a id="ch01-02141"></a>[ch01-02141](../../../js/battle.js#L220) | 戦闘 | {n}は 凍りついて うごけない！ | B.friendAct<br>!(!u &#124;&#124; u.down &#124;&#124; u.gone &#124;&#124; !act) / u.s.sleep &#124;&#124; u.s.ice / u.s.ice |
| <a id="ch01-02142"></a>[ch01-02142](../../../js/battle.js#L220) | 戦闘 | {n}は ぐうぐう 眠っている… | B.friendAct<br>!(!u &#124;&#124; u.down &#124;&#124; u.gone &#124;&#124; !act) / u.s.sleep &#124;&#124; u.s.ice / !(u.s.ice) |
| <a id="ch01-02143"></a>[ch01-02143](../../../js/battle.js#L247) | 戦闘 | がきん！ {n}の よろいに ひびが入って、くだけた！ | B.friendAct<br>!(!u &#124;&#124; u.down &#124;&#124; u.gone &#124;&#124; !act) / !(u.s.sleep &#124;&#124; u.s.ice) / !(act === 'look') / !(act === 'cheer') / !(act === 'guard') / !(act === 'heal') / !(!F.length) / !(act === 'fire') / smash &amp;&amp; f.s.stone &amp;&amp; f.d.stoneArmor &amp;&amp; !f.gone |
| <a id="ch01-02144"></a>[ch01-02144](../../../js/battle.js#L270) | 戦闘 | {n}は すやすや 眠っている。 | BLOCK / sleep |
| <a id="ch01-02145"></a>[ch01-02145](../../../js/battle.js#L270) | 戦闘 | {n}は 凍っていて うごけない！ | BLOCK / ice |
| <a id="ch01-02146"></a>[ch01-02146](../../../js/battle.js#L270) | 戦闘 | {n}は くらくらして うごけない！ | BLOCK / stun |
| <a id="ch01-02147"></a>[ch01-02147](../../../js/battle.js#L270) | 戦闘 | {n}は 身うごきが とれない！ | BLOCK / bind |
| <a id="ch01-02148"></a>[ch01-02148](../../../js/battle.js#L270) | 戦闘 | {n}は 空中で 手足を ばたばたさせている。 | BLOCK / air |
| <a id="ch01-02149"></a>[ch01-02149](../../../js/battle.js#L270) | 戦闘 | 「ぷすん」……{n}の のどから、しめった けむりが 出た。 | BLOCK / fizzle |
| <a id="ch01-02150"></a>[ch01-02150](../../../js/battle.js#L270) | 戦闘 | {n}は とびあがったが、とどかない！ | BLOCK / high |
| <a id="ch01-02151"></a>[ch01-02151](../../../js/battle.js#L270) | 戦闘 | {n}は 相手を 見うしなって、きょろきょろしている。 | BLOCK / lostsight |
| <a id="ch01-02152"></a>[ch01-02152](../../../js/battle.js#L270) | 戦闘 | {n}は 目がくらんで、なにもない ところを おそった！ | BLOCK / blind |
| <a id="ch01-02153"></a>[ch01-02153](../../../js/battle.js#L272) | 戦闘 | {n}は 体の 氷を ばりんと くだいた！ | BREAK / ice |
| <a id="ch01-02154"></a>[ch01-02154](../../../js/battle.js#L272) | 戦闘 | {n}は 頭をふって、しびれを ふりはらった！ | BREAK / stun |
| <a id="ch01-02155"></a>[ch01-02155](../../../js/battle.js#L272) | 戦闘 | {n}は 力まかせに ふりほどいた！ | BREAK / bind |
| <a id="ch01-02156"></a>[ch01-02156](../../../js/battle.js#L272) | 戦闘 | {n}は 空中で 体を ひねって、むかってきた！ | BREAK / air |
| <a id="ch01-02157"></a>[ch01-02157](../../../js/battle.js#L272) | 戦闘 | {n}は 力いっぱい 地面を けって、とびあがった！ | BREAK / high |
| <a id="ch01-02158"></a>[ch01-02158](../../../js/battle.js#L272) | 戦闘 | {n}は けはいを たどって、さがしあてた！ | BREAK / lostsight |
| <a id="ch01-02159"></a>[ch01-02159](../../../js/battle.js#L272) | 戦闘 | {n}は 目をとじたまま、音を たよりに むかってきた！ | BREAK / blind |
| <a id="ch01-02160"></a>[ch01-02160](../../../js/battle.js#L273) | 戦闘 | {n}は、その手に もう なれている。……すぐに 動きだしそうだ。ちがう手なら、どうだろう？ | B.FIRM / used |
| <a id="ch01-02161"></a>[ch01-02161](../../../js/battle.js#L273) | 戦闘 | {n}は、ぐっと こらえている。……いまは、どんな手でも 止まりそうにない！ | B.FIRM / firm |
| <a id="ch01-02162"></a>[ch01-02162](../../../js/battle.js#L276) | 戦闘 | {n}は 様子を うかがっている。 | B.enemyAct<br>!(u.gone &#124;&#124; !B.party(b).length) / why === 'idle' / !(u.d.idleText) |
| <a id="ch01-02163"></a>[ch01-02163](../../../js/battle.js#L287) | 戦闘 | 　……でも、目の色が かわった。しばらくは、止められそうにない！ | B.enemyAct<br>!(u.gone &#124;&#124; !B.party(b).length) / !(why === 'idle') / why / KIND\[why\] &amp;&amp; t.held &gt;= K.hold |
| <a id="ch01-02415"></a>[ch01-02415](../../../js/battle.js#L288) | 戦闘 | 　……それでも、力は たまっていく！ | B.enemyAct<br>!(u.gone &#124;&#124; !B.party(b).length) / !(why === 'idle') / why / st.kept |
| <a id="ch01-02164"></a>[ch01-02164](../../../js/battle.js#L308) | 戦闘 | {n}は 力を ためている……！ | B.enemyAct<br>!(u.gone &#124;&#124; !B.party(b).length) / !(why === 'idle') / !(why) / !(it.k === 'hit') / !(it.k === 'breath') / it.k === 'charge' / !(it.note) |
| <a id="ch01-02165"></a>[ch01-02165](../../../js/battle.js#L309) | 戦闘 | ぱくっ！ {n}が「 | B.enemyAct<br>!(u.gone &#124;&#124; !B.party(b).length) / !(why === 'idle') / !(why) / !(it.k === 'hit') / !(it.k === 'breath') / !(it.k === 'charge') / it.k === 'eat' / w |
| <a id="ch01-02166"></a>[ch01-02166](../../../js/battle.js#L309) | 戦闘 | 」の字を 食べた！ | 同上 |
| <a id="ch01-02167"></a>[ch01-02167](../../../js/battle.js#L310) | 戦闘 | {n}が 眠りの 胞子を ふりまいた！ | B.enemyAct<br>!(u.gone &#124;&#124; !B.party(b).length) / !(why === 'idle') / !(why) / !(it.k === 'hit') / !(it.k === 'breath') / !(it.k === 'charge') / !(it.k === 'eat') / it.k === 'spore' |
| <a id="ch01-02168"></a>[ch01-02168](../../../js/battle.js#L311) | 戦闘 | {n}は 様子を うかがっている。 | B.enemyAct<br>!(u.gone &#124;&#124; !B.party(b).length) / !(why === 'idle') / !(why) / !(it.k === 'hit') / !(it.k === 'breath') / !(it.k === 'charge') / !(it.k === 'eat') / !(it.k === 'spore') / it.k === 'idle' / !(it.note &#124;&#124; u.d.idleText) |

<a id="laws"></a>

## 魔法の結果文

| ID・出典 | 区分／話者 | 原文・指示 | 呼出箇所・条件 |
|---|---|---|---|
| <a id="ch01-02169"></a>[ch01-02169](../../../js/laws.js#L40) | 魔法結果 | {n}に火がついた。 | EV / burn.t |
| <a id="ch01-02170"></a>[ch01-02170](../../../js/laws.js#L40) | 魔法結果 | {n}は よく燃える！ 炎がひろがった。 | EV / blaze.t |
| <a id="ch01-02171"></a>[ch01-02171](../../../js/laws.js#L40) | 魔法結果 | {n}は「あちちち！」と とびはねた。 | EV / scorch.t |
| <a id="ch01-02172"></a>[ch01-02172](../../../js/laws.js#L40) | 魔法結果 | {n}の炎が、もっと大きくなった！ | EV / bigfire.t |
| <a id="ch01-02173"></a>[ch01-02173](../../../js/laws.js#L41) | 魔法結果 | {n}は真っ赤に焼けた。石は燃えないが、熱をためる。 | EV / hotstone.t |
| <a id="ch01-02174"></a>[ch01-02174](../../../js/laws.js#L41) | 魔法結果 | {n}から湯気。いい湯かげんだ。 | EV / boil.t |
| <a id="ch01-02175"></a>[ch01-02175](../../../js/laws.js#L41) | 魔法結果 | {n}の氷がとけて、水になった。 | EV / melt.t |
| <a id="ch01-02176"></a>[ch01-02176](../../../js/laws.js#L41) | 魔法結果 | しゅうっ！ {n}の水が、いっきに湯気になった。 | EV / steam.t |
| <a id="ch01-02177"></a>[ch01-02177](../../../js/laws.js#L41) | 魔法結果 | {n}は、ういたまま燃えている。空とぶ ちょうちんだ。 | EV / skyfire.t |
| <a id="ch01-02178"></a>[ch01-02178](../../../js/laws.js#L41) | 魔法結果 | {n}の中の空気があたたまって、ふんわり もちあがった。 | EV / balloon.t |
| <a id="ch01-02179"></a>[ch01-02179](../../../js/laws.js#L42) | 魔法結果 | {n}の火が消えた。 | EV / douse.t |
| <a id="ch01-02180"></a>[ch01-02180](../../../js/laws.js#L42) | 魔法結果 | {n}の水が、かちんと凍った！ 氷とは、熱をうばわれた水のこと。 | EV / freeze.t |
| <a id="ch01-02181"></a>[ch01-02181](../../../js/laws.js#L42) | 魔法結果 | {n}は ひんやり冷えた。…かわいているから、凍らない。 | EV / chill.t |
| <a id="ch01-02182"></a>[ch01-02182](../../../js/laws.js#L42) | 魔法結果 | {n}は、もう これ以上なく冷えている。 | EV / icy.t |
| <a id="ch01-02183"></a>[ch01-02183](../../../js/laws.js#L44) | 魔法結果 | {n}は びしょぬれになった。 | EV / wet.t |
| <a id="ch01-02184"></a>[ch01-02184](../../../js/laws.js#L44) | 魔法結果 | じゅうっ！ 水が {n}の火を消した。 | EV / sizzle.t |
| <a id="ch01-02185"></a>[ch01-02185](../../../js/laws.js#L44) | 魔法結果 | びしっ！ 焼けた{n}に水がかかって、大きく ひびが入った！ | EV / crack.t |
| <a id="ch01-02186"></a>[ch01-02186](../../../js/laws.js#L44) | 魔法結果 | {n}は水をすって、ぐんと のびた！ | EV / sprout.t |
| <a id="ch01-02187"></a>[ch01-02187](../../../js/laws.js#L44) | 魔法結果 | {n}は水をすって、つやつやになった。 | EV / drink.t |
| <a id="ch01-02188"></a>[ch01-02188](../../../js/laws.js#L44) | 魔法結果 | {n}は もう びしょびしょ。しずくが はねただけだった。 | EV / splash.t |
| <a id="ch01-02189"></a>[ch01-02189](../../../js/laws.js#L44) | 魔法結果 | {n}の氷が、もっと ぶあつくなった。 | EV / slick.t |
| <a id="ch01-02190"></a>[ch01-02190](../../../js/laws.js#L44) | 魔法結果 | {n}の光と水がまざって、小さな虹がかかった！ | EV / rainbow.t |
| <a id="ch01-02191"></a>[ch01-02191](../../../js/laws.js#L44) | 魔法結果 | {n}は水をすって、しょんぼり重たくなった。 | EV / soggy.t |
| <a id="ch01-02192"></a>[ch01-02192](../../../js/laws.js#L44) | 魔法結果 | 「つめたっ！」{n}は とびおきた。 | EV / wetwake.t |
| <a id="ch01-02193"></a>[ch01-02193](../../../js/laws.js#L45) | 魔法結果 | {n}は からりと かわいた。 | EV / dry.t |
| <a id="ch01-02194"></a>[ch01-02194](../../../js/laws.js#L45) | 魔法結果 | {n}の氷が、しゅわっと消えた。氷も、水だから。 | EV / icedry.t |
| <a id="ch01-02195"></a>[ch01-02195](../../../js/laws.js#L45) | 魔法結果 | {n}は水をなくして、しおれた。 | EV / wilt.t |
| <a id="ch01-02196"></a>[ch01-02196](../../../js/laws.js#L45) | 魔法結果 | {n}の水が、すっかり なくなった。 | EV / drain.t |
| <a id="ch01-02197"></a>[ch01-02197](../../../js/laws.js#L45) | 魔法結果 | {n}には、もう効き目がなかった。 | EV / already.t |
| <a id="ch01-02198"></a>[ch01-02198](../../../js/laws.js#L45) | 魔法結果 | {n}は、はじめから かわいている。 | EV / drynow.t |
| <a id="ch01-02199"></a>[ch01-02199](../../../js/laws.js#L47) | 魔法結果 | {n}が ふわりと うかんだ。 | EV / float.t |
| <a id="ch01-02200"></a>[ch01-02200](../../../js/laws.js#L47) | 魔法結果 | {n}は もっと高く うかんだ。 | EV / higher.t |
| <a id="ch01-02201"></a>[ch01-02201](../../../js/laws.js#L47) | 魔法結果 | {n}は 眠ったまま うかんだ。空をとぶ夢を 見ているらしい。 | EV / dreamfloat.t |
| <a id="ch01-02202"></a>[ch01-02202](../../../js/laws.js#L47) | 魔法結果 | {n}は がたがた ゆれた。…でも、うかばない。（大きすぎるか、しっかり とめてある） | EV / rattle.t |
| <a id="ch01-02203"></a>[ch01-02203](../../../js/laws.js#L47) | 魔法結果 | {n}は、もとの重さに もどった。 | EV / unheavy.t |
| <a id="ch01-02204"></a>[ch01-02204](../../../js/laws.js#L47) | 魔法結果 | 大きな{n}が、ゆらりと うかんだ。まるで、空の小島だ。 | EV / bigballoon.t |
| <a id="ch01-02205"></a>[ch01-02205](../../../js/laws.js#L48) | 魔法結果 | {n}は、とすんと おりた。 | EV / land.t |
| <a id="ch01-02206"></a>[ch01-02206](../../../js/laws.js#L48) | 魔法結果 | ずしん！！ {n}が 地面に たたきつけられた！ | EV / slam.t |
| <a id="ch01-02207"></a>[ch01-02207](../../../js/laws.js#L48) | 魔法結果 | ぼよーん！ やわらかい{n}は、地面で はずんだ！ | EV / bounce.t |
| <a id="ch01-02208"></a>[ch01-02208](../../../js/laws.js#L48) | 魔法結果 | {n}は ずっしり重くなって、足もとが しずんだ。 | EV / heavy.t |
| <a id="ch01-02209"></a>[ch01-02209](../../../js/laws.js#L48) | 魔法結果 | {n}は 羽ばたいても、とべなくなった。 | EV / grounded.t |
| <a id="ch01-02210"></a>[ch01-02210](../../../js/laws.js#L48) | 魔法結果 | {n}は これ以上、重くならない。 | EV / sunk.t |
| <a id="ch01-02211"></a>[ch01-02211](../../../js/laws.js#L50) | 魔法結果 | {n}が ぐんと大きくなった！ | EV / grow.t |
| <a id="ch01-02212"></a>[ch01-02212](../../../js/laws.js#L50) | 魔法結果 | {n}が きゅっと小さくなった。 | EV / shrink.t |
| <a id="ch01-02213"></a>[ch01-02213](../../../js/laws.js#L50) | 魔法結果 | {n}は これ以上、大きくならない。 | EV / capbig.t |
| <a id="ch01-02214"></a>[ch01-02214](../../../js/laws.js#L50) | 魔法結果 | {n}は これ以上、小さくならない。 | EV / capsmall.t |
| <a id="ch01-02215"></a>[ch01-02215](../../../js/laws.js#L50) | 魔法結果 | {n}が大きくなって、氷が ぱりんと はじけた！ | EV / burstice.t |
| <a id="ch01-02216"></a>[ch01-02216](../../../js/laws.js#L52) | 魔法結果 | {n}は すうすうと 眠りはじめた。 | EV / sleep.t |
| <a id="ch01-02217"></a>[ch01-02217](../../../js/laws.js#L52) | 魔法結果 | {n}は、生まれてから ずっと 眠っているようなものだ。 | EV / silent.t |
| <a id="ch01-02218"></a>[ch01-02218](../../../js/laws.js#L52) | 魔法結果 | {n}は もっと深く眠った。寝言が聞こえる。 | EV / deeper.t |
| <a id="ch01-02219"></a>[ch01-02219](../../../js/laws.js#L52) | 魔法結果 | {n}は 熱くて、とても 眠れない！ | EV / toohot.t |
| <a id="ch01-02220"></a>[ch01-02220](../../../js/laws.js#L52) | 魔法結果 | {n}は びりびりして、眠るどころではない。 | EV / tooshock.t |
| <a id="ch01-02221"></a>[ch01-02221](../../../js/laws.js#L52) | 魔法結果 | {n}が 目をさました。 | EV / wake.t |
| <a id="ch01-02222"></a>[ch01-02222](../../../js/laws.js#L52) | 魔法結果 | {n}の目が、らんらんと かがやいた。もう起きている。 | EV / awake.t |
| <a id="ch01-02223"></a>[ch01-02223](../../../js/laws.js#L54) | 魔法結果 | {n}が 光りだした。 | EV / shine.t |
| <a id="ch01-02224"></a>[ch01-02224](../../../js/laws.js#L54) | 魔法結果 | {n}が 目もくらむほど かがやいた！ | EV / dazzle.t |
| <a id="ch01-02225"></a>[ch01-02225](../../../js/laws.js#L54) | 魔法結果 | {n}の中に光がともった。宝石みたいだ。 | EV / jewel.t |
| <a id="ch01-02226"></a>[ch01-02226](../../../js/laws.js#L54) | 魔法結果 | {n}の氷が 光をちらして、あたり一面が きらきらした！ | EV / icelight.t |
| <a id="ch01-02227"></a>[ch01-02227](../../../js/laws.js#L54) | 魔法結果 | {n}の光が消えた。 | EV / dim.t |
| <a id="ch01-02228"></a>[ch01-02228](../../../js/laws.js#L54) | 魔法結果 | {n}は 夕方みたいに暗くなった。 | EV / shade.t |
| <a id="ch01-02229"></a>[ch01-02229](../../../js/laws.js#L56) | 魔法結果 | {n}が、すっかり もとどおりに なおった！ | EV / mend.t |
| <a id="ch01-02230"></a>[ch01-02230](../../../js/laws.js#L56) | 魔法結果 | {n}の傷が、すうっと ふさがった。 | EV / heal.t |
| <a id="ch01-02231"></a>[ch01-02231](../../../js/laws.js#L56) | 魔法結果 | {n}は、すみずみまで つやつやになった。 | EV / refresh.t |
| <a id="ch01-02232"></a>[ch01-02232](../../../js/laws.js#L56) | 魔法結果 | 焼けた{n}から、新しい芽が ふきだした！ | EV / regrow.t |
| <a id="ch01-02233"></a>[ch01-02233](../../../js/laws.js#L56) | 魔法結果 | ばきっ！ {n}が こわれた。 | EV / brk.t |
| <a id="ch01-02234"></a>[ch01-02234](../../../js/laws.js#L56) | 魔法結果 | がしゃーん！ 凍った{n}が、氷ごと くだけちった！ | EV / shatter.t |
| <a id="ch01-02235"></a>[ch01-02235](../../../js/laws.js#L56) | 魔法結果 | {n}は、びくともしない。 | EV / tough.t |
| <a id="ch01-02236"></a>[ch01-02236](../../../js/laws.js#L56) | 魔法結果 | {n}は いたそうに 顔をしかめた。 | EV / ouch.t |
| <a id="ch01-02237"></a>[ch01-02237](../../../js/laws.js#L56) | 魔法結果 | 言葉が、のどで止まった。……こんなこと、言えない。 | EV / cannot.t |
| <a id="ch01-02238"></a>[ch01-02238](../../../js/laws.js#L58) | 魔法結果 | {n}は かちこちの石になった！ | EV / petrify.t |
| <a id="ch01-02239"></a>[ch01-02239](../../../js/laws.js#L58) | 魔法結果 | 石になった{n}は、ういていられず 落ちた！ | EV / stonefall.t |
| <a id="ch01-02240"></a>[ch01-02240](../../../js/laws.js#L58) | 魔法結果 | {n}は 石のように かたくなった。 | EV / harden.t |
| <a id="ch01-02241"></a>[ch01-02241](../../../js/laws.js#L58) | 魔法結果 | {n}が、石から もとの姿に もどった！ | EV / unstone.t |
| <a id="ch01-02242"></a>[ch01-02242](../../../js/laws.js#L58) | 魔法結果 | {n}は、おもちみたいに やわらかくなった。 | EV / soften.t |
| <a id="ch01-02243"></a>[ch01-02243](../../../js/laws.js#L58) | 魔法結果 | {n}は ふにゃふにゃになった。 | EV / floppy.t |
| <a id="ch01-02244"></a>[ch01-02244](../../../js/laws.js#L58) | 魔法結果 | {n}は 石の花になった。 | EV / petal.t |
| <a id="ch01-02245"></a>[ch01-02245](../../../js/laws.js#L60) | 魔法結果 | {n}に、するすると つるが からまった。 | EV / vines.t |
| <a id="ch01-02246"></a>[ch01-02246](../../../js/laws.js#L60) | 魔法結果 | {n}に、つぎつぎと 花がさいた！ | EV / bloom.t |
| <a id="ch01-02247"></a>[ch01-02247](../../../js/laws.js#L60) | 魔法結果 | しげった葉が {n}を すっぽり おおって、光が かくれた。 | EV / leafshade.t |
| <a id="ch01-02248"></a>[ch01-02248](../../../js/laws.js#L60) | 魔法結果 | {n}の頭に、ぽんっと 花がさいた。 | EV / flowerhead.t |
| <a id="ch01-02249"></a>[ch01-02249](../../../js/laws.js#L60) | 魔法結果 | ぬれた{n}に、みるみる 苔がひろがった。 | EV / moss.t |
| <a id="ch01-02250"></a>[ch01-02250](../../../js/laws.js#L60) | 魔法結果 | はえた草は、{n}の熱で すぐ燃えてしまった。 | EV / ashes.t |
| <a id="ch01-02251"></a>[ch01-02251](../../../js/laws.js#L60) | 魔法結果 | {n}は凍っていて、草の芽が出てこない。 | EV / coldseed.t |
| <a id="ch01-02252"></a>[ch01-02252](../../../js/laws.js#L60) | 魔法結果 | {n}は かさかさに枯れた。 | EV / wither.t |
| <a id="ch01-02253"></a>[ch01-02253](../../../js/laws.js#L60) | 魔法結果 | {n}の つるが、ぽろぽろと 落ちた。 | EV / unvine.t |
| <a id="ch01-02254"></a>[ch01-02254](../../../js/laws.js#L60) | 魔法結果 | {n}には、枯れるところがない。 | EV / noplant.t |
| <a id="ch01-02255"></a>[ch01-02255](../../../js/laws.js#L62) | 魔法結果 | {n}が びゅんっと 飛んでいった！ | EV / fly.t |
| <a id="ch01-02256"></a>[ch01-02256](../../../js/laws.js#L62) | 魔法結果 | {n}が びゅんっと飛んで、ぶつかった！ | EV / crash.t |
| <a id="ch01-02257"></a>[ch01-02257](../../../js/laws.js#L62) | 魔法結果 | {n}は 根が生えたように 動かない。…重すぎるみたいだ。 | EV / stuck.t |
| <a id="ch01-02258"></a>[ch01-02258](../../../js/laws.js#L62) | 魔法結果 | {n}が、ごうごうと 動きだした！ | EV / spin.t |
| <a id="ch01-02259"></a>[ch01-02259](../../../js/laws.js#L62) | 魔法結果 | {n}が、ぴたりと 止まった。 | EV / stop.t |
| <a id="ch01-02260"></a>[ch01-02260](../../../js/laws.js#L62) | 魔法結果 | {n}は、はじめから じっとしている。 | EV / still.t |
| <a id="ch01-02261"></a>[ch01-02261](../../../js/laws.js#L62) | 魔法結果 | {n}は、その場で ぴたっと かたまった。 | EV / pin.t |
| <a id="ch01-02262"></a>[ch01-02262](../../../js/laws.js#L62) | 魔法結果 | 行き先のない言葉が、{n}のまわりを くるくる回った。 | EV / nowhere.t |
| <a id="ch01-02263"></a>[ch01-02263](../../../js/laws.js#L64) | 魔法結果 | {n}に、目がひらいた。……生きている！ | EV / born.t |
| <a id="ch01-02264"></a>[ch01-02264](../../../js/laws.js#L64) | 魔法結果 | {n}は 元気いっぱいになった。 | EV / lively.t |
| <a id="ch01-02265"></a>[ch01-02265](../../../js/laws.js#L64) | 魔法結果 | {n}は、もとの しずかな ものに もどった。 | EV / quiet.t |
| <a id="ch01-02266"></a>[ch01-02266](../../../js/laws.js#L64) | 魔法結果 | 声が出なかった。……生まれてきた いのちに、この言葉は とどかない。 | EV / forbid.t |
| <a id="ch01-02267"></a>[ch01-02267](../../../js/laws.js#L64) | 魔法結果 | {n}には、はじめから いのちがない。 | EV / lifeless.t |
| <a id="ch01-02268"></a>[ch01-02268](../../../js/laws.js#L66) | 魔法結果 | ばりばりっ！ {n}の毛が さかだった！ | EV / zap.t |
| <a id="ch01-02269"></a>[ch01-02269](../../../js/laws.js#L66) | 魔法結果 | どーん！！ 雷が、ぬれたものを つぎつぎと つたわった！ | EV / bigzap.t |
| <a id="ch01-02270"></a>[ch01-02270](../../../js/laws.js#L66) | 魔法結果 | {n}に、ぱちぱちと 雷がやどった。 | EV / spark.t |
| <a id="ch01-02271"></a>[ch01-02271](../../../js/laws.js#L66) | 魔法結果 | 雷は、{n}に あたると すっと消えた。石は、雷を とおさない。 | EV / ground.t |
| <a id="ch01-02272"></a>[ch01-02272](../../../js/laws.js#L66) | 魔法結果 | ういている{n}が、雷雲みたいに ごろごろ鳴った！ | EV / thunderlamp.t |
| <a id="ch01-02273"></a>[ch01-02273](../../../js/laws.js#L66) | 魔法結果 | {n}から 雷が ぬけていった。 | EV / calmdown.t |
| <a id="ch01-02274"></a>[ch01-02274](../../../js/laws.js#L66) | 魔法結果 | {n}は 雷を おびていない。 | EV / nozap.t |
| <a id="ch01-02275"></a>[ch01-02275](../../../js/laws.js#L68) | 魔法結果 | {n}は、うれしそうに こちらを むいた。もう、なかまだ！ | EV / pal.t |
| <a id="ch01-02276"></a>[ch01-02276](../../../js/laws.js#L68) | 魔法結果 | {n}の胸のあたりが、ぽっと あたたかくなった。 | EV / warm.t |
| <a id="ch01-02277"></a>[ch01-02277](../../../js/laws.js#L68) | 魔法結果 | {n}は、ちらりと こちらを見た。……心は、まだ ひらかない。 | EV / notyet.t |
| <a id="ch01-02278"></a>[ch01-02278](../../../js/laws.js#L68) | 魔法結果 | {n}は、ぷいっと そっぽを向いた。 | EV / unpal.t |
| <a id="ch01-02279"></a>[ch01-02279](../../../js/laws.js#L68) | 魔法結果 | {n}とは、まだ なかまでは ない。 | EV / stranger.t |
| <a id="ch01-02280"></a>[ch01-02280](../../../js/laws.js#L70) | 魔法結果 | {n}が 消えた！ ……影だけが、のこっている。 | EV / vanish.t |
| <a id="ch01-02281"></a>[ch01-02281](../../../js/laws.js#L70) | 魔法結果 | 影の上に、{n}が すがたを あらわした！ | EV / reveal.t |
| <a id="ch01-02282"></a>[ch01-02282](../../../js/laws.js#L70) | 魔法結果 | {n}は、はじめから ちゃんと 見えている。 | EV / plain.t |
| <a id="ch01-02283"></a>[ch01-02283](../../../js/laws.js#L70) | 魔法結果 | {n}は、もう かくれている。 | EV / hidden.t |
| <a id="ch01-02284"></a>[ch01-02284](../../../js/laws.js#L72) | 魔法結果 | {n}に、「{w}」の字が もどった！ 色が あふれだす—— | EV / regain.t |
| <a id="ch01-02285"></a>[ch01-02285](../../../js/laws.js#L194) | 魔法結果 | 影の上に、その もちぬしが すがたを あらわした！ | text<br>ev === 'reveal' &amp;&amp; e.kind === 'shadow7' |

<!-- story:auto:end -->
