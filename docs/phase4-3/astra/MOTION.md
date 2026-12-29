# 第一章の動作対応表　人物20人と生き物24種

[4.2 統合後の調査](../../phase4-1/REMAINING_ART.md)と同じ基準で、`4d85232` の登録・台本・個別分岐・共通分岐を[再集計](../../../tools/motion_audit43.py)した。19対象の222動作のうち、169に呼び出す条件があり、53にはなかった。ここでは同名でも役が違えば別の動作として数える。共通分岐から選べる動作も含み、一度の通しプレイで見た回数とは異なる。

4.3-A で **50動作を採用、3動作を保留**。これにヨルンとアクセルの新作の歩行 `walk` を加え、本編の登録数は224、呼び出し条件のある動作は221。採用した50と新作2は[本編で描画を記録する試験](../../../tools/acting43.py)でも確認した。後半の25対象は別の描画方式で、登録数には含めていない。

## 関節で動く人物13人

|役|従来から条件あり|未使用から採用|今回の見どころ|
|---|---|---|---|
|フィン `fin`|idle walk run talk think wow joy worry cast float hit|look ready fail|凧へ視線を移す。開戦時は杖を構え、魔法の結果がすべて失敗のときだけ慌てる。復元や解読を喜ぶ。|
|ロッタ `lotta`|idle walk talk joy laugh think angry wow raise cast float land hit|ready|実技と開戦でハンマーを構える。仲間の発見に驚き、回復を喜ぶ。|
|ニルス `nils`|idle walk talk think wow smile hug page cast float hit|tired open read close|語順・反転を確かめるときは辞典を開く、読む、閉じる。言い直すときに疲れを見せる。|
|バルドルおじさん `uncle`|idle talk laugh chest strike smile wow float hit|ready raise|炉の炎が戻ったときに腕を構えてから振り上げる。|
|ボルグ `borg`|idle walk talk smile bow bend point wow float laugh hit|pocket|売り物やおまけの話でポケットに手を伸ばす。|
|ヘーゲル司書 `hegel`|idle talk hug warn wow smile hit|look tilt|棚の奥に視線を送り、質問を聞くと首をかしげる。|
|ヨルンじいちゃん `yorn`|idle talk nod point lost think wow smile farewell|sky|凧を見上げる。樽の前へ踏み出す歩行を新作。|
|ティルダ `tilda`|idle talk call point wow laugh jump land|sky tiptoe|ひらひらするものに気づき、空を見上げて背伸びをする。|
|モルテン先生 `morten`|idle talk eat explain point think wow admire laugh worry hit|listen serious|生徒に耳を傾け、入学式で表情を引き締める。浮遊中はパンを守る。|
|ブリュン先生 `brun`|idle talk order serious laugh point strike assess hit|tired ready windup|号令に合わせて構える、振りかぶる、振り下ろす。意外な生徒の出現にため息。|
|オーディル校長 `odile`|idle talk speech count recount wow worry smile farewell flame|survey spread tilt|入学式で両手を広げ、生徒を見渡す。水が滴ると首をかしげる。浮遊中は靴と裾をずらして動かす。|
|アクセル `axel`|idle talk comb taunt wow shy pout cast hit duel|smug cross panic ready chant|腕組みと自信のある笑み。決闘は予告と体力比で構えを変え、被弾で慌てる。中庭の駆け足を新作。|
|モグ翁 `mogo`|idle talk guard soil worry wow joy hit|tilt bend gaze relief|腰をかがめ、芽や大カブを見つめる。温室が戻ると安堵する。|

## 関節で動く生き物6種

|役|従来から条件あり|未使用から採用|今回の見どころ|
|---|---|---|---|
|紙魚 `shimi`|idle search walk eat wow hit calm|approach escape|丘の場面で飛来と逃走を移動に同期。|
|カミナリジカ `shika`|idle walk limp charge bolt hit calm wow|alert threat lower kneel leave|開戦と攻撃前を描き分ける。谷ではうなずくか膝をつき、治療後に立って歩き去る。|
|さまようよろい `yoroi`|idle walk windup strike hit calm stop wow|alert ready raise guard|警戒から構えへ。大技の前に振り上げ、目くらましや拘束中は身を守る。|
|牛 `cow`|idle chew moo walk float land hit|look pal|咀嚼の合間に顔を上げる。なでると親しみを示す。|
|木人くん `mokujin`|idle bow windup thrust hit stop finish|sway|打撃を受けた直後の揺り戻し。|
|ホコリン `hokori`|idle look ram hit calm|shrink roll drift|待機の予告で転がる。打撃ですくみ、浮き始めに流される。|

## 保留した3動作

|動作|理由と次の候補|
|---|---|
|`fin.chant`|通常の詠唱は既存の `cast` に構えと放つ瞬間が入っている。長い詠唱を見せる場面ができたら前半に使う。|
|`nils.carry`|待機中もすでに本を持っている。中庭では荷物に手を伸ばす演技を優先。本を運んで歩く場面向き。|
|`morten.upside`|村の逆さまは舞台側で全身を回転している。二重に回さない。将来、宙返り自体を原画で扱う場面なら再検討。|

## 人物図録を使う7人

従来は会話・まばたき・被弾に共通の傾きを重ねる形だった。今回は[頭や腕が動く固有の身振り](people.md)を各原画に足した。待機中も続ける手振りにはせず、話し始めと話題を使う。

|役|追加した演技|
|---|---|
|リヴ `pupilA`|胸に手を寄せ、振り向いた後におさげが揺れる。|
|オーケ `pupilB`|首を傾けてあくびを手で隠す。|
|シグネ `pupilC`|指を開いて手首で振る。|
|インガ `inga`|風車と池を指す方向を変える。|
|ハンネ `hanne`|生地に手を伸ばす。喜ぶとめん棒が弾む。|
|オーレ `lamper`|傾けすぎずに灯し棒を掲げる。|
|ペッテル `petter`|凧の方を指し、喜ぶと跳ねる。|

## 生き物図鑑を使う18種

[前後の連続図と計測](fauna.md)。既存の姿の切り替えや、体を丸ごと傾ける動きを残しつつ、12種に部位ごとの新しい動きを加えた。残る6種は輪郭や状態の差が読み取れ、専用の動作を増やす理由が見当たらなかった。

|役|従来の見せ方|4.3-A|
|---|---|---|
|カラカラガエル `kaeru`|湿り、跳躍|腿、足首、前脚の着地。池へ戻る弧にも同期。|
|カゲヒョウ `kage`|身を低くする|後脚の蹴り出し、前脚をずらして飛びかかる。|
|ヒノコトカゲ `hino`|体温と火の強さ|口を開け、四肢で踏ん張り、尾を返す。|
|イワモグラ `mogu`|岩、構え|両肩から順に爪を振り下ろす。|
|ネムレズダケ `dake`|発光、休眠|胞子の予告で縮め、笠とひだを開いて沈む。|
|ツノウサギ `usagi`|跳躍|両踵の蹴り出しと着地に耳が遅れて付いてくる。|
|カブっこ `kabu`|跳躍、葉の傾き|根を使って蹴り、葉を開いて着地。|
|ヒツジ `sheep`|睡眠と覚醒|浮遊中の蹄、睡眠中は小さく動く。|
|ネコ `cat`|寝姿、覚醒、石像|浮遊中に前脚と尾が垂れる。石像では止める。|
|フクロウ `owl`|睡眠と覚醒|翼と風切羽を開き、爪を引く。|
|オシドリ `birds`|つがいの待機|翼と水かきを二羽でずらす。|
|石の獅子 `lion`|石像、覚醒、生身|生身になった後、前脚を伸ばし、たてがみと尾が揺れる。|
|大紙魚リブラ `libra`|戦闘、落ち着いた姿|維持|
|かかし `scarecrow`|白い姿、復元、命|維持|
|肖像画 `portrait`|視線の変化|維持|
|びんのカエル `jarfrog`|睡眠と覚醒|維持|
|眠る禁書 `chainbook`|睡眠と覚醒|維持|
|眠る扉 `door`|睡眠、覚醒、開扉|維持|

[検証と再現手順へ](README.md)
