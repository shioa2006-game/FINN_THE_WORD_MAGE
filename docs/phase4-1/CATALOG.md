# 第一章の環境オブジェクトと描画先

**内部資料。章末・探索の発見に関する情報を含む。**

[素材台帳](../../lab/object-art-phase3-0-h/CATALOG.md)の58登録を、[本編の場所定義](../../js/places.js)と[実描画の検査](../../tools/objects41.py)に対応させた。分類の単位は `kind`。同じ種類の別個体や同じ場所の別の時刻は登録を増やさない。

|本編での扱い|登録数|照合方法|
|---|---:|---|
|探索に配置|55|第一章の13か所、出発・夕暮れ・祝宴、各地の自由行動を直接準備。実際に `HV.objects.draw` を通る個体を記録|
|教材で使用|1|大辞典の比較図の樽。探索にある樽の山とは別の登録|
|別名として共用|1|街灯 `lamp` は `pole` と同じ形。単独の `lamp` は置かない|
|登録のみ|1|羽ペン。第一章に個体・調査・取得の定義がないので、発見や依頼を追加しない|

## 58件の対応

「配置」の場所と個体IDは探索中のもの。戦闘だけに出る一時IDや、学習時に小図で描く場合は含めない。表示位置は[本編側の補正表](../../js/objects.js)から取得し、セーブや魔法には本編の論理座標を使う。個体番号は `e.seed` が優先、下記の例外以外は1。

|登録ID|本編の名前|用途、場所と個体ID|
|---|---|---|
| `kite` |凧|配置　村 `kite`|
| `barrels` |樽の山|配置　村 `barrels`。樽を組み合わせた形|
| `basket` |パンのかご|配置　村 `basket`|
| `cart` |カボチャの荷車|配置　村 `cart`|
| `flowerbed` |花だん|配置　中庭 `bed1`、`bed2`|
| `stone` |石|配置　中庭 `cst`、教室 `cstone`|
| `trunk` |ロッタのトランク|配置　中庭 `trunk`|
| `crate` |木箱|配置　中庭 `mark`。出発時の的|
| `soup` |かぼちゃのスープ|配置　大広間 `soup`|
| `roast` |ローストチキン|配置　大広間 `roast`|
| `candle` |ろうそく|配置　大広間 `candle` または `candle2`、談話室 `lcan`、名のない間 `rc1`|
| `brooch` |七番目の徽章|配置　大広間 `brooch`|
| `teacup` |茶わん|配置　教室 `teacup`、談話室 `lcup`|
| `pot` |鉢植え|配置　教室 `pot`|
| `dragonbone` |竜の骨の標本|配置　教室 `dragonbone`|
| `broom` |ほうき|配置　教室 `broom`（2番）|
| `globe` |地球儀|配置　教室 `globe`|
| `book` |本|配置　教室 `cbook`|
| `chair` |七つめの いす|配置　教室 `chair`|
| `signpost` |道しるべ|配置　丘 `signpost`|
| `bush` |しげみ|配置　丘 `hbush`、谷 `gbush`|
| `anvil` |金とこ|配置　町 `anvil`|
| `well` |井戸|配置　町 `well`|
| `pumpkin` |おばけカボチャ|配置　町 `pumpkin`|
| `roofkite` |屋根の凧|配置　町 `roofkite`。村の凧の派生、軒・浮遊・地上を区別|
| `dough` |パンの生地|配置　町 `dough`|
| `pole` |街灯|配置　町 `pole1`〜`pole6`|
| `dict` |大辞典|配置　大図書館 `dict`|
| `rlamp` |読書ランプ|配置　大図書館 `rl1`、`rl2`|
| `bookpile` |本の山|配置　大図書館 `lpile`、名のない間 `rp1`|
| `ladder` |はしご|配置　大図書館 `ladder`（2番）|
| `bowl` |硝子の水鉢|配置　大図書館 `bowl`|
| `sunflower` |ヒマワリ|配置　大温室 `sunflower`|
| `tulip` |チューリップ|配置　大温室 `tulip`|
| `fern` |シダの鉢|配置　大温室 `fern`。大辞典の比較図にも使用|
| `cactus` |サボテン|配置　大温室 `cactus`|
| `sack` |種のふくろ|配置　大温室 `sack`|
| `can` |じょうろ|配置　大温室 `can`|
| `bigkabu` |大カブさま|配置　大温室 `bigkabu`|
| `duck` |木のアヒル|配置　大温室 `duck`|
| `musicbox` |オルゴール|配置　談話室 `musicbox`|
| `easel` |描きかけの絵|配置　談話室 `easel`|
| `hedge` |いばらの壁|配置　森 `hedge`|
| `mushroom` |ヒカリダケ|配置　森 `mr1`、`mr2`（1、2番）|
| `mushring` |きのこの輪|配置　森 `mushring`。ヒカリダケの派生|
| `log` |倒れた丸太|配置　森 `log`|
| `bigtree` |森の古木|配置　森 `bigtree`。専用のうろと止まり木|
| `box` |宝箱|配置　森 `fbox`|
| `gravestone` |名のない石碑|配置　森 `gravestone`|
| `rock` |大きな岩|配置　谷 `grock`|
| `pillar` |石の柱|配置　谷 `gpillar`、しずかな書庫 `rpil`|
| `nameplate` |古い表札|配置　谷 `nameplate`|
| `torch` |壁の松明|配置　しずかな書庫 `tor1`〜`tor4`（1〜4番）|
| `oldlamp` |古いランプ|配置　しずかな書庫 `oldlamp`。読書ランプの派生|
| `scroll` |巻物|配置　しずかな書庫 `scr`|
| `barrel` |樽|教材　[大辞典の比較図](../../js/story.js)の「うかぶ」と「おもい」|
| `lamp` |街灯|共用　描画時に `pole` に解決。独立した配置はない|
| `feather` |羽ペン|登録のみ　選択対象・装飾とも今回追加しない|

[戦闘](../../js/fight.js)では環境を `env0` 以降の一時IDで生成し、同じ種類別の描画に渡す。戦闘の入力名 `lamp` が指すのは読書ランプ `rlamp`。探索の街灯の別名とは区別する。背景装飾用の10種は台帳の外にあり、指名・調査の対象に含めない。

## 残る27登録の扱い

[本編の名簿](../../js/things.js)の環境と生き物等85登録から上記58件を除いた分。古い原画を保持しているだけで実際には呼ばれないものもあるため、ファイルの有無と描画経路を区別した。

|件数|登録|本編での描画経路|
|---:|---|---|
|12|`cow`、`sheep`、`cat`、`stonecat`、`owl`、`birds`、`jarfrog`、`lion`、`portrait`、`chainbook`、`scarecrow`、`door`|[人物・生き物](../../js/cast.js)。石像はネコの状態差分。瓶と禁書はこの経路で輪郭選択|
|11|`puddle`、`fluff`、`bubble`、`fountain`、`hooks`、`fireplace`、`windmill`、`pond`、`forge`、`slab`、`nest`|[本編固有の物](../../js/props.js)。水・火・動く装置・橋のかけら等を引き続き使用|
|2|`river`、`bridge`|[谷の背景と状態](../../js/scenes/lands.js)。位置・対象判定を共用|
|1|`shadow7`|[中庭の動的描画](../../js/plates.js)と専用の対象判定|
|1|`rockfall`|未配置・描画なし。新たに出現させない|

本編の小図は `HV.play.pic` を経由して58登録すべてを試した。旧描画を検出した `lamp` は別名を解決するよう直し、全登録について本編の新しい描画関数への到達と画素の存在を再確認した。詳細は[選択と状態の検証](PICKING.md)を参照。
