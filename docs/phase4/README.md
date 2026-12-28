# 言葉の魔法使いフィン　第一章 v0.2.0

[本編を遊ぶ](https://shioa2006-game.github.io/FINN_THE_WORD_MAGE/) ・ [制作台帳](PROGRESS.md) ・ [画面設計と操作](UI.md) ・ [検証記録](VERIFICATION.md) ・ [描画性能](PERFORMANCE.md)

![フィンとロッタとニルス、学院前で](images/title.webp)

**遊び方**　人物や物に触れると、その相手に書かれた字が分かります。同じ字を持つものを見比べ、言葉を読めたら、札を一枚ずつ並べてみてください。下の帯は、授業のときには台詞に、魔法を試すときには札と訳文に切り替わります。

## 左が v0.1.0、右が v0.2.0

![上からタイトル、教室、魔法の組み立て、会話、戦闘、地図](images/before-after.webp)

|原寸|旧版|刷新版|見比べるところ|
|---|---|---|---|
|タイトル|[旧](images/old-title.webp)|[新](images/title.webp)|紋章の下に開始と再開。三人の表情と装備|
|探索|[旧](images/old-class.webp)|[新](images/class.webp)|足元、黒板、実験台の手掛かり|
|魔法|[旧](images/old-spell.webp)|[新](images/spell.webp)|札の意味、選択数、並べた順と日本語訳|
|会話|[旧](images/old-talk.webp)|[新](images/talk.webp)|人物と円窓の顔、魔法卓と紙面の高さ|
|戦闘|[旧](images/old-battle.webp)|[新](images/battle.webp)|木人くん二体、行動予告、HPと足元|
|地図|[旧](images/old-map.webp)|[新](images/map.webp)|現在地と行き先を示す紙面|

## 第一章の背景

![場所別の画面。右下は扉絵](images/places.webp)

|区分|画面と構図|
|---|---|
|旅立ち|[市の広場](images/village.webp) は家と家の間に風が抜ける路地を作り、目線を空へ。|
|学院の外|[中庭](images/court.webp) は六つの塔と本の円窓。トランクから校舎まで見通せるようにする。|
|式と授業|[大広間](images/hall.webp) は六色の旗と金具。[ウル語教室](images/class.webp) は黒板の上下二列と中央の実験台。|
|校外|[風車の丘](images/hill.webp) は池と草原。[ソルベリの町](images/town.webp) は街灯の列、炉と軒先。|
|学院の室内|[大図書館](images/library.webp) は階段からアオサギの窓へ。[大温室](images/greenhouse.webp) は葉脈と丸窓。[談話室](images/lounge.webp) は三人の間から暖炉が見える配置。|
|旅路|[シダルの森](images/forest.webp) は枝のトンネルと木立の切れ目。[石橋の谷](images/gorge.webp) は両岸の橋頭と谷川。|
|後半2か所・時間差分|[終盤専用資料](story/README.md) に分離。**結末を含む**。|

## 同じ石に違う言葉を試す

[杖先から放つところ](images/cast.webp) ・ [効かない言葉](images/miss.webp) ・ [文を作りかけのとき](images/incomplete.webp)

|イグ → アク|アク → イグ|
|---|---|
|![石にひび](images/crack.webp)|![白い蒸気](images/steam.webp)|

## 画面寸法

|条件|呪文|会話|戦闘|地図|
|---|---|---|---|---|
|PC 1920×1080|[札](images/pc-spell.webp)|[台詞](images/pc-talk.webp)|[戦闘](images/pc-battle.webp)|[地図](images/pc-map.webp)|
|タブレット相当 1180×820、DPR 2|[札](images/pad-spell.webp)|[台詞](images/pad-talk.webp)|[戦闘](images/pad-battle.webp)|[地図](images/pad-map.webp)|

基本比較は1366×768、Edgeの新しいプロファイル。画面を比べるため進行と習得語数を独立に準備した。全15語で初期の場所を表示した図もある。戦闘は同じ敵を指定して本編の戦闘開始処理を通した。静止点の舞台時刻は原則2.25秒。発射と台詞の文字送り、粒子の時刻にはずれがあり得る。実際の進行結果は[通し検証](VERIFICATION.md)を参照。

## 開発者向け

[描画と魔法](RENDERING.md) ・ [屋外の制作と検査](LANDS.md) ・ [配役と演技](CAST.md) ・ [Phase 4.1への申し送り](INTEGRATION.md)。開発資料には後半の設定を含む。
