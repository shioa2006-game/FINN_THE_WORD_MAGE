# ハルヴェルン魔法学院　ウル語教室と大図書館

『言葉の魔法使いフィン』背景美術研究室 Phase 3.2

[教室に入る](https://shioa2006-game.github.io/FINN_THE_WORD_MAGE/lab/background-interior-phase3-2/?room=class&mode=D) ｜ [大図書館に入る](https://shioa2006-game.github.io/FINN_THE_WORD_MAGE/lab/background-interior-phase3-2/?room=library&mode=D) ｜ [中庭から見る](https://shioa2006-game.github.io/FINN_THE_WORD_MAGE/lab/background-interior-phase3-2/?room=court&mode=A) ｜ [三景の一覧](docs/academy.webp)

教室で、一つの石に二通りの魔法を試す。図書館で、司書と一緒に白いページをのぞきこむ。第一章に登場する二つの部屋を、台本とこれまでの学院の絵から設計した。新しい参考画、画像生成、外部のイラストは使っていない。原画は Canvas 2D のコード。

![ウル語教室の探索](docs/class-explore.webp)
![大図書館の探索](docs/library-explore.webp)

## まず試すこと

1. 教室で **E 会話** を開き、先生が指を立てたら、黒板の上と下を見比べる。**I 物語** では実験を最初から見られる。
2. **D 探索** で画面の石を押し、イグを選んで「となえる」。結果が出たらアクを試す。「初期化」で戻し、逆順でも試す。画面の下の魔法盤と、画面外の対象一覧の両方を使える。
3. 上の「大図書館」に移動。**E** で大辞典を、**I** で水鉢とその奥を見比べる。会話や演技の途中のボタンでその瞬間に飛べる。「注目範囲」を入れると、演出で見せたい場所が点線で囲まれる。
4. **H 新旧比較** の縦線を動かす。左は本編の昼の背景、右は今回の背景。同じ画角で拡大し、材質や人が立つ余白を見比べられる。

| 展示 | 初期表示 |
|---|---|
| A 背景 | 静止三層と窓辺の小さな光。細部を見るときは停止 |
| B 教材・蔵書 | 各室の独立物7点と、それらを置く台 |
| C 三人 | フィン、ロッタ、ニルスと独立物 |
| D 探索 | 三人と先生または司書、独立物、試作用の魔法盤 |
| E 会話 | 二人に寄り、話題の場所を中央に残す |
| F 登場人物 | 教室は同級生も含め6人。図書館は紙魚とホコリンも登場。人数と動作数は[配役表](ACTORS.md)を参照 |
| G 魔法 | 代表例を自動再生。D・Gでは一度に1対象、8命令から1つを選び、続けて試せる |
| H 新旧比較 | 境目を動かす。別の展示でも「左に現行本編の背景」で比較可能 |
| I 物語 | [先生の授業](https://shioa2006-game.github.io/FINN_THE_WORD_MAGE/lab/background-interior-phase3-2/?room=class&mode=I&play=1) と [司書の一喝](https://shioa2006-game.github.io/FINN_THE_WORD_MAGE/lab/background-interior-phase3-2/?room=library&mode=I&play=1)。第一章の短い抜粋 |

本編の課題判定、戦闘、進行、保存機能は接続していない。台詞は一部を省略。魔法を続けて入力できる間隔は2.6秒。別の展示に移ると実験は初期化される。中庭は A・C・D・H の比較用。中庭での操作と演出は [Phase 3.1 の研究室](../background-courtyard-phase3-1/README.md) に残してある。

## 見たい一瞬を共有する

- 「人物」「物」「UI」を個別に切り替える。通常は145%、F は130%。100%はフィンの指定高183。E は同じモデルで寄るため固定。
- ホイールか「画角」で1〜4倍に拡大した後にドラッグ。全画面は操作欄を隠してブラウザー内に収める。H キーで切り替え、Esc で戻る。
- 空白キーで再生と停止、左右キーで1/60秒ずつ移動。速度は0.25〜4倍。E・G・I は最終位置で止まる。端末の動きを減らす設定で起動した場合は「再生」を押す。
- 「URLをコピー」で現在の時刻、倍率、表示、選択、魔法の履歴を停止状態で共有。「PNG保存」は画布を保存する。操作欄や比較のつまみは画像に入らない。
- 撮影用に画布の幅を指定する例は [大辞典の会話を幅1600で停止](https://shioa2006-game.github.io/FINN_THE_WORD_MAGE/lab/background-interior-phase3-2/?room=library&mode=E&t=14.6&width=1600&play=0)。通常は端末の表示寸法に合わせる。

## 設計と検証

[美術設計](BACKGROUND_DESIGN.md) ｜ [教室の設計メモ](CLASSROOM.md) ｜ [人物・教材・台本](ACTORS.md) ｜ [描画と操作の設計](TECHNICAL_DESIGN.md)

[比較図版22点](VISUAL_COMPARISON.md) ｜ [性能測定](PERFORMANCE.md) ｜ [検証記録と再現方法](VERIFICATION.md) ｜ [残りの背景への提案](PRODUCTION_GUIDE.md)

リポジトリ直下で `python -m http.server 8000 --bind 127.0.0.1` を実行し、[ローカルの研究室](http://127.0.0.1:8000/lab/background-interior-phase3-2/) を開く。本編と過去の研究室のスクリプトを相対パスで参照するため、フォルダ構成を保つ。
