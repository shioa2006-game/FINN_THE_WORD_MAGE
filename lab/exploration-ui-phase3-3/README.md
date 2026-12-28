# ウル語の魔法卓　Phase 3.3

[比較室を開く](https://shioa2006-game.github.io/FINN_THE_WORD_MAGE/lab/exploration-ui-phase3-3/) ｜ [画面集](VISUAL_COMPARISON.md) ｜ [比較と推奨](UI_COMPARISON.md) ｜ [7課題](SCENARIOS.md)

教室の黒板に、火と水の順番を入れ替えた式が二つ。手前の石をさわって、その通りに札を置いてみよう。羽根ペンの横に出るのは、今書いた文の意味。何が起こるかは、唱えてからのお楽しみ。

本編 v0.1.0 と別に動く探索の比較室。学習や進行を保存せず、同じ二つの部屋と魔法文を三つの道具で試す。上の帯で案だけを切り替えると、相手・入力中の文・習得段階・部屋・変化した世界を引き継ぐ。

|比較パネルを隠して始める|常時展開|魔法書|常設ミニ|
|---|---|---|---|
|ウル語教室・序盤|[A案](https://shioa2006-game.github.io/FINN_THE_WORD_MAGE/lab/exploration-ui-phase3-3/?ui=A&room=class&level=early&panel=0)|[B案](https://shioa2006-game.github.io/FINN_THE_WORD_MAGE/lab/exploration-ui-phase3-3/?ui=B&room=class&level=early&panel=0)|[C案](https://shioa2006-game.github.io/FINN_THE_WORD_MAGE/lab/exploration-ui-phase3-3/?ui=C&room=class&level=early&panel=0)|
|ウル語教室・全15語|[A案](https://shioa2006-game.github.io/FINN_THE_WORD_MAGE/lab/exploration-ui-phase3-3/?ui=A&room=class&level=all&panel=0)|[B案](https://shioa2006-game.github.io/FINN_THE_WORD_MAGE/lab/exploration-ui-phase3-3/?ui=B&room=class&level=all&panel=0)|[C案](https://shioa2006-game.github.io/FINN_THE_WORD_MAGE/lab/exploration-ui-phase3-3/?ui=C&room=class&level=all&panel=0)|
|大図書館・序盤|[A案](https://shioa2006-game.github.io/FINN_THE_WORD_MAGE/lab/exploration-ui-phase3-3/?ui=A&room=library&level=early&panel=0)|[B案](https://shioa2006-game.github.io/FINN_THE_WORD_MAGE/lab/exploration-ui-phase3-3/?ui=B&room=library&level=early&panel=0)|[C案](https://shioa2006-game.github.io/FINN_THE_WORD_MAGE/lab/exploration-ui-phase3-3/?ui=C&room=library&level=early&panel=0)|
|大図書館・全15語|[A案](https://shioa2006-game.github.io/FINN_THE_WORD_MAGE/lab/exploration-ui-phase3-3/?ui=A&room=library&level=all&panel=0)|[B案](https://shioa2006-game.github.io/FINN_THE_WORD_MAGE/lab/exploration-ui-phase3-3/?ui=B&room=library&level=all&panel=0)|[C案](https://shioa2006-game.github.io/FINN_THE_WORD_MAGE/lab/exploration-ui-phase3-3/?ui=C&room=library&level=all&panel=0)|

## 探索から詠唱まで

1. 絵の人や物を押す。空白で選択解除。「しるし」は相手の位置を示す。「調べる」は一人選んでからでも先に押してもよい。複数を点灯して一つずつ追加し、同じ物を押すとその物だけ外れる。
2. 奥を選びにくいときは重なりを約0.43秒押して放す。完全に隠れていたら空白を長押しするか「どれを ▾」を使う。Bでは魔法書を開くと「どれを」が出る。
3. 札を順に押して「どうする」を書く。Aは全語を下に常設。Bは魔法書の右ページに全語、左に文を置く。Cはルフ・イグ・アク、習得後はノンまで手前に固定し、「全ての札」で残りを出す。
4. 「言葉で選ぶ」では札が性質を表す。条件を並べて「どうする」を押し、同じ札で命令を書く。ノンは次の一語を反転する。必要な時は「どこへ」で行き先を指定する。訳を押せば長い文と対象名も確認できる。
5. 文の中の札を押して、左右へ移動・除去。「戻す」は入力操作を一つ戻し、「消す」は言葉を空にする。相手だけ、文だけの変更もできる。
6. 「となえる」で実行。光が届き終わるまで次の文は待つ。結果を押すと相手ごとの内訳、右上の巻物で過去の反応を読める。直前の文は残る。Bは本を閉じた状態でも短い文から再詠唱できる。連続編集するときは「開いたまま」を点灯する。

## 比較の条件

- 右上の矢印か H キーで比較パネルを出し入れ。全画面から戻るには Esc、または帯を戻して全画面ボタン。ブラウザーによって全画面の制限あり。
- 人物は145%から開始。100・115・130%にも変更可能。序盤は3語でひと息3語、全語は15語でひと息9語。習得段階を替えると文を消す。部屋の変更で世界を作り直す。
- 帯の「世界を戻す」は検証専用の詠唱前復元。「初期化」は現在の部屋で最初から。「•••」にURLコピー、絵だけの確認、性能表示、遊び方。絵だけの時は絵を押すと戻る。
- [石に二語を置いたA](https://shioa2006-game.github.io/FINN_THE_WORD_MAGE/lab/exploration-ui-phase3-3/?ui=A&who=cstone&fx=ig,ak) ／ [大図書館で開いたB](https://shioa2006-game.github.io/FINN_THE_WORD_MAGE/lab/exploration-ui-phase3-3/?ui=B&room=library&open=1&pin=1&who=bowl&fx=non,ig) ／ [複数対象のC](https://shioa2006-game.github.io/FINN_THE_WORD_MAGE/lab/exploration-ui-phase3-3/?ui=C&marks=1&multi=1&who=teacup,jarfrog&fx=ruf)
- 検証環境ではリポジトリ直下から `python -m http.server 8000 --bind 127.0.0.1`。その後 [ローカルの比較室](http://127.0.0.1:8000/lab/exploration-ui-phase3-3/) へ。[再検査手順](VERIFICATION.md) に試験ごとのコマンドを記載。

[UI設計](UI_DESIGN.md) ／ [構造](TECHNICAL_DESIGN.md) ／ [文法と本編との差](GRAMMAR.md) ／ [舞台](STAGE.md) ／ [性能](PERFORMANCE.md) ／ [統合ガイド](INTEGRATION_GUIDE.md)
