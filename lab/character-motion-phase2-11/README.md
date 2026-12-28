# 言葉の魔法使いフィン　動作劇場

[劇場を開く](https://shioa2006-game.github.io/FINN_THE_WORD_MAGE/lab/character-motion-phase2-11/) ｜ [十体から選ぶ](https://shioa2006-game.github.io/FINN_THE_WORD_MAGE/lab/character-motion-phase2-11/?mode=all&action=special) ｜ [前回の九体](https://shioa2006-game.github.io/FINN_THE_WORD_MAGE/lab/character-motion-phase2-11/?mode=prior&action=special) ｜ [静止図録と比較](https://shioa2006-game.github.io/FINN_THE_WORD_MAGE/lab/character-motion-phase2-11/?mode=still&id=morten&action=eat&t=1.7&play=0)

Phase 2.11 は第一章の主要人物7人と生き物・魔物3種を動かす独立した研究室。10対象の111動作・延べ103表情を収録。待機と通常顔を含む。服の揺れ、瞬き、装備、魔法の重ね合わせは別の動作に数えない。人物ごとの長短を生かすため、演技を見比べる画面では枠に合わせ、探索、劇場、自由比較では身長差を保つ。

[![十体の演技](docs/ten.webp)](https://shioa2006-game.github.io/FINN_THE_WORD_MAGE/lab/character-motion-phase2-11/?mode=all&action=special&t=3.3&play=0)

## 五つの短い場面

|演目|時間|注目したいところ|
|---|---:|---|
|[A　ミルデ村の異変](https://shioa2006-game.github.io/FINN_THE_WORD_MAGE/lab/character-motion-phase2-11/?mode=A&play=1)|24秒|空を指す手、言葉を探す間、妹と牛の反応|
|[B　魔法学院の入学式](https://shioa2006-game.github.io/FINN_THE_WORD_MAGE/lab/character-motion-phase2-11/?mode=B&play=1)|19秒|校長の両手と帽子、二人の魔法の違い|
|[C　ウル語教室の授業](https://shioa2006-game.github.io/FINN_THE_WORD_MAGE/lab/character-motion-phase2-11/?mode=C&play=1)|16秒|先生の指と目線、二語の実験|
|[D　実技訓練](https://shioa2006-game.github.io/FINN_THE_WORD_MAGE/lab/character-motion-phase2-11/?mode=D&play=1)|17秒|二体の予告、突き、反動|
|[E　大図書館の騒動](https://shioa2006-game.github.io/FINN_THE_WORD_MAGE/lab/character-motion-phase2-11/?mode=E&play=1)|15秒|紙魚と二匹の綿毛、司書の一喝|

第一章の台詞を抜粋・短縮し、手元と魔法を見やすい位置に振り付けた。実演用の時間と配置を使い、本編の進行、戦闘結果、セーブ、設定には触れない。音声なし。ネタバレを含む詳細は個別の資料に分けた。

## 見方

- 「十体一覧」で姿を押すと、その役の見せ場で停止する。「個別動作」で動作、表情、向き、構図、重ねる魔法を変更できる。校長の火は別スイッチ。新しい十体は「今の姿勢から中断・復帰」も試せる。
- [表情](https://shioa2006-game.github.io/FINN_THE_WORD_MAGE/lab/character-motion-phase2-11/?mode=faces&id=axel&action=talk&t=2.3&play=0)では発話と待機を比較。[魔法反応](https://shioa2006-game.github.io/FINN_THE_WORD_MAGE/lab/character-motion-phase2-11/?mode=magic&id=brun&state=wet)では中央の相手を選ぶ。左右は同じ術を受けた比較相手。魔法は毎回、初期状態から一回だけ試す。
- 「並べて比較」で先頭に選んだ役を基準に最大9体を配置。共通動作がない役は待機。「それぞれの見せ場」なら全員に固有の動作を割り当てる。「図録と演技」「装備」もここにある。
- 「探索」と「演出劇場」の倍率はフィンの高さ183を100%とする。初期値は145%。「動作量・画質」で動作量4段階と画質3段階を比較する。
- スペースで停止・再開、左右キーで1/60秒送り、秒数入力、速度0.1〜4倍。演目の節目ボタンはそこで停止する。ループを外すと最終姿勢を保てる。端末で動きを減らす設定なら初期停止。
- ドラッグで移動、ホイールか表示倍率で拡縮。「全画面」で操作を隠し、Escか「操作に戻る」で復帰。幅720px以下では台詞全文も舞台下に表示。
- リンクのコピーで現在の時刻と設定を停止状態で共有。PNGは2560×1440、連続8コマは全尺を等間隔にした比較用。保存物は端末内に残る。

## 記録と再現

[動作設計](MOTION_DESIGN.md) ｜ [台本との対応](MAPPING.md) ｜ [連続図・表情・改善前後](VISUAL_COMPARISON.md) ｜ [技術設計](TECHNICAL_DESIGN.md) ｜ [検証](VERIFICATION.md) ｜ [性能](PERFORMANCE.md) ｜ [統合](INTEGRATION_GUIDE.md) ｜ [44対象の計画](PRODUCTION_PLAN.md)

ローカルではリポジトリ直下で `python -m http.server 8000 --bind 127.0.0.1` を起動し、[研究室](http://127.0.0.1:8000/lab/character-motion-phase2-11/) を開く。単独フォルダの配布は想定していない。テストの専用サーバーは各スクリプトが自動で用意する。
