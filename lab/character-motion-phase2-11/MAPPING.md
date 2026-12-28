# 第一章の表情・動作対応表

この資料は本編の分岐や戦闘内容に触れる。対象は Phase 2.11 の10人・種のみ。本編の呼び出し側は従来のまま。以下では本編に書かれた指示、研究室で選んだ演技、将来必要な変換を分けた。

## 1　台本の表情をそのまま指定できるか

[第一章](../../js/story.js) と [寄り道](../../js/sides.js) の話者ごとの表情を、会話行、選択肢、操作後のヒント、通常会話から拾った。話者名を併記した行や分岐内の指定も含む。各対象で同じ指定は一度だけ数える。[初期配置](../../js/places.js) の欄は明示された表情だけを示す。

**10対象で台本の指定は16種類、延べ45組。45組とも同名の顔を直接選べる。** [登録表](register.js) は延べ103組で、残る58組は汎用反応、待機、追加の演技に使える。台詞の数や、表情と身体の組み合わせ数はこの数に含めない。

|対象|台本の直接指定|初期配置の指定|追加で選べる顔|
|---|---|---|---|
|ヨルン `yorn`|smile happy wow brave|smile|normal worry sad think|
|ティルダ `tilda`|happy wow laugh|happy|normal smile worry sad|
|モルテン `morten`|happy laugh calm normal think wow smile worry sad cry|worry|angry brave relief tired pain sleepy|
|ブリュン `brun`|smug angry normal calm smile laugh brave|smile|happy wow worry sad think relief tired pain sleepy|
|オーディル `odile`|calm normal smile worry sad|calm|think wow brave|
|アクセル `axel`|shy pout smug wow|smug|normal smile happy laugh worry sad angry think brave relief tired calm pain sleepy|
|モグ翁 `mogo`|smile pain angry normal happy wow laugh think sad worry cry|—|relief|
|牛 `cow`|calm|—|normal happy wow worry sleepy pain|
|木人くん `mokujin`|—|—|normal brave wow happy sleepy|
|ホコリン `hokori`|—|—|normal wow worry happy pain sleepy|

特に [モルテンの涙](../../js/story.js#L765)、[ブリュンの得意顔](../../js/story.js#L264)、[アクセルの決闘後の変化](../../js/sides.js#L102)、[モグ翁の腰の痛み](../../js/story.js#L426) と [大カブへの涙](../../js/sides.js#L116) は、本人の顔として描き分けている。`sleepy` は今回の10対象では主に状態由来。大広間の初期配置で眠そうなのは別の生徒。

## 2　場面ごとの身体の使い分け

[代表場面 A〜E](plays.js) は短く再編集した動作確認用の抜粋。表の中央は本編の出来事に合わせる動作の候補で、右列は個別に試せる補足。全員の `idle` と主要人物7人の `talk` を共通の土台とする。身体の `action` と顔の `mood` は別々に渡せる。話す人は [会話処理](../../js/ui.js#L100) から発話量を受け取る想定で、手の芝居中も口を動かせる。

|対象|場面と対応動作|別の演技・範囲|
|---|---|---|
|ヨルン|[村の空](../../js/story.js#L39) で `sky point lost`。言葉を探す間を置き、答えに `nod smile`。樽に `wow`、出発に `farewell`。|考え続けるときは `think`。身を寄せる移動は舞台側。|
|ティルダ|[兄を呼ぶ](../../js/story.js#L44) `call sky`、樽に `wow`、浮遊後の `land`。|Aで牛を示す `point` は演出の補足。本編の「ういてる」は樽への反応。背伸び `tiptoe`、二度跳ぶ `jump`、`laugh` も個別に試せる。|
|モルテン|[逆さで登場](../../js/story.js#L76) `upside eat`、驚き `wow`、入学式 `worry`、[授業](../../js/story.js#L210) `explain listen point think laugh admire`。|引き締める `serious`、被弾 `hit`。パンを落とす場面は未制作。|
|ブリュン|[実技](../../js/story.js#L264) の `order serious ready assess`、[方向の指導](../../js/story.js#L544) で `point`、後に `laugh`。|木剣の予告 `windup` と予備動作込みの `strike` は指導用の別演技。Dで実際に攻撃するのは木人。呆れ `tired`、被弾 `hit` もある。|
|オーディル|[入学式](../../js/story.js#L150) で `speech survey count`、帽子は `flame`。消火後 `smile`、[見送り](../../js/story.js#L543) に `worry farewell`。|両手を開く `spread`、数え直す `recount`、`tilt wow` は補足。炎の有無は顔と独立し、Bでは点火中も `calm`。|
|アクセル|[決闘](../../js/sides.js#L102) の `smug taunt comb`、[戦闘行動](../../js/bestiary.js#L35) の `ready chant cast`。終了後の `duel` は `wow pout shy` をまとめた芝居。|腕組み `cross`、前髪を気にする `panic`、被弾 `hit`。戦闘不能時のしりもちは未制作。|
|モグ翁|[温室](../../js/story.js#L425) で `bend` に顔 `pain`、水やりに `worry wow joy`。大カブには `relief` と顔 `cry` を合わせられる。|芽を守る `gaze guard`、土を調べる `soil`、`tilt hit` は補足。大カブ本体の変化は独立物側。|
|牛|[浮遊](../../js/story.js#L75) に `float moo land`。[なでる反応](../../js/sides.js#L128) に `pal`。|待機に `chew look`、移動に `walk`、驚いて身を引く `hit`。牛は [noHurt](../../js/things.js#L60) の対象。|
|木人くん|[実技の2体](../../js/story.js#L283) は [攻撃と礼を交互に繰り返す](../../js/bestiary.js#L9)。攻撃 `thrust`、休む手番 `bow`、被弾 `hit`、停止 `stop`。|予告だけなら `windup`。余振れ `sway`、稽古の締め `finish` は別演技。Dでは片方が突き、片方が礼をする。|
|ホコリン|[図書館の2体と紙魚](../../js/story.js#L396)。[二度の攻撃と転がり](../../js/bestiary.js#L11) に `ram roll`、被弾に `hit`。浮遊で風に乗る `drift`、鎮静して退く `calm`。|周囲をうかがう `look`、縮こまる `shrink`。Eは風に乗るところまで。退場は個別に再生できる。|

戦闘の `plan.k = hit` は攻撃する側の指示。描画の `action = hit` は受ける側の反応なので、攻撃者には上表の `thrust`、`ram`、`cast` を渡す。木人の突きとホコリンの体当たりは本編の通常攻撃に与えた形。アクセルのイグ・アクの選択、飛び先、威力は戦闘側が持つ。[教師とアクセルの支点・確認時刻](ACADEMY.md) も参照。

## 3　本編の汎用反応と代替顔

[react.js](../../js/react.js#L35) では本人の返答に一時表情を付け、周りで見ていた人に `happy` を付ける。[stage.js](../../js/stage.js#L40) は一時表情を優先し、その後に睡眠、石化、火、感電、負傷、浮遊、平常の顔を参照する。下表は本編の指定をそのまま [Troupe.moodOf](register.js) に渡したときの代替。研究室の魔法メニューは次節の演技を使う。

|入力と発生例|同名の登録がない人物で使う顔|
|---|---|
|`pain` 焦げ・衝突・負傷|ヨルン、ティルダ、オーディルは `worry`|
|`pout` 水・消火|モルテン、ブリュン、モグ翁は `angry`。ヨルン、ティルダ、オーディルは `worry`|
|`laugh` 浮遊への返答|ヨルンは `happy`、オーディルは `smile`|
|`shy` 温まる|アクセル以外の6人は `worry`|
|`happy` 回復・周囲の反応|オーディルは `smile`|
|`sleepy` 睡眠|ヨルン、モグ翁は `think`、ティルダは `sad`、オーディルは `calm`。睡眠状態でまぶたを閉じ、発話を止める|
|`sad worry wow` 別れ・禁止・驚き等|7人に同名登録あり|

旧動物・魔物の状態名は別途変換が必要。`sleep` は `state = sleep` と顔 `sleepy`、`daze` は暫定で `wow`、`mad` は木人なら `brave`、ホコリンなら攻撃動作の自動表情を提案する。`calm` は牛に同名の顔があり、ホコリンでは退場動作名。`open` は浮遊・鎮静に応じて身体の演技を選ぶ。旧名を一括で顔へ渡す接続は未実装。登録のない指定で代替候補もない場合は `wow` に落ちる。

## 4　魔法メニューで実際に再生する身体

[acting.js](acting.js) は [本編の法則](../../js/laws.js) を対象の初期状態で一度評価し、結果に合わせて身体、共通効果、返答を重ねる。表の見出しは実験操作、各セルは演技名。待機のまま眠る場合などは状態の効果が加わる。

|対象|浮遊|水|火|睡眠|発光|草木|拡大|縮小|
|---|---|---|---|---|---|---|---|---|
|ヨルン|smile|think|wow|idle|sky|lost|nod|think|
|ティルダ|laugh|wow|wow|idle|call|laugh|tiptoe|下限|
|モルテン|worry|wow|admire|listen|explain|laugh|think|wow|
|ブリュン|order|tired|assess|ready|serious|tired|ready|order|
|オーディル|count|recount|flame|tilt|survey|smile|speech|tilt|
|アクセル|panic|panic|comb|idle|smug|smug|cross|pout|
|モグ翁|worry|joy|hit|bend|wow|relief|guard|gaze|
|牛|float|look|hit|idle|moo|chew|pal|look|
|木人くん|sway|sway|hit|stop|bow|sway|windup|sway|
|ホコリン|drift|shrink|hit|idle|look|roll|ram|下限|

- Node で [規則の読み込み](../../tools/load.cjs) と `Acting.result(id,key)` を使い初期状態の80件を照合。78件成立。ティルダとホコリンの縮小は `capsmall` となり、`idle` に留まり縮まない。体をすくめる動作 `shrink` はサイズ変化とは独立。
- 人物の草木は `flowerhead`、牛・木人・ホコリンは `vines`。木人への水は `drink`、ホコリンへの水は `soggy`。同じ操作でも法則が返す出来事は異なる。睡眠は顔 `sleepy`、牛の火は `pain`、アクセルの水は `worry` を指定し、他は自動表情。
- [本人の返答](../../js/react.js) は該当する台詞、本人の汎用句、法則の説明文の順で選び、最初の候補に固定する。木人とホコリンは説明文を使う。周囲の台詞の抽選、複数語を重ねる連続変化、石化・凍結・感電の専用芝居、決闘全体の進行はこのメニューの対象外。
