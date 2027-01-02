# 言葉の魔法使いフィン　ムービー制作室

**本編 v0.8.11**　[ギャラリー](https://shioa2006-game.github.io/FINN_THE_WORD_MAGE/lab/cinematics/) ・ [長編の個別試写](https://shioa2006-game.github.io/FINN_THE_WORD_MAGE/lab/cinematics/?movie=departure) ・ [ショートの個別試写](https://shioa2006-game.github.io/FINN_THE_WORD_MAGE/lab/cinematics/shorts.html)

> 「言葉が帰る夜」は第一章の終盤に触れる。「旅立ち」と「言葉が帰る夜」は [v0.4.0](../../docs/phase4-8/README.md) から、「言葉のある世界」は v0.8.7 から本編で上映。この制作室では引き続き任意のカットを試写できる。

## ギャラリーで探す

**両章の結末を含みます。** 第一章21作品、第二章76作品を物語順に掲載。金のフィルムは長編、青緑の幕は舞台型ショート、紫の額はポップアップ型ショート。「任意」「分岐」「代替」は、その場面が本編で現れる条件を示す。

1. 章と種類を選ぶ。検索は章内番号（`1-06`）、旧番号（`②`・`043`）、タイトル、管理ID、場面の言葉に対応。空白で区切るとすべてを含む作品に絞る。番号は絞り込みで変わらない。
2. サムネイルを押すと、その場で一本だけ再生する。時刻バーで移動し、音はスピーカーで入れる。前後のボタンと左右キーは、絞り込んだ結果の順に送る。閉じるボタンか Esc で一覧へ戻る。
3. 「個別試写・作画比較」を押す。途中で開けば、その時刻で停止する。時刻バーの「作画比較」で原画を見比べられる。左上の本の印から、絞り込みと表示位置を保った一覧に戻れる。共有には個別試写の「この時刻のURLをコピー」を使う。

[物語順・番号・ラベルの決め方と追加手順](docs/SEQUENCE.md) ・ [ギャラリーの検証記録](../../VERIFICATION.md#gallery516)

- 通常ムービー　第一章3作品・第二章3作品（計6作品、すべて本編で上映）
- ショートムービー　第一章18作品・第二章73作品（計91作品、[統合と欠番](../../docs/phase5-16-b2/README.md)） → [試写を開く](shorts.html) ・ [一覧・確かめかた・足しかた](docs/SHORTS.md)

## 第二章の冒頭と回想

v0.8.9 から本編で上映。[④ 秋から初雪へ](https://shioa2006-game.github.io/FINN_THE_WORD_MAGE/lab/cinematics/?movie=autumn&view=1&play=1) ・ [⑥ 七人の魔法使いと、最初の冬](https://shioa2006-game.github.io/FINN_THE_WORD_MAGE/lab/cinematics/?movie=founders&view=1&play=1)

右の一覧で各カットの代表時刻へ移り、再生・コマ送り・拡大を行う。⑤と⑥の第4景は [⑤](index.html?movie=road&cut=4&play=1) ・ [⑥](index.html?movie=founders&cut=4&play=1) で見比べられる。本編の前後の会話や上映失敗時の代替を手元で確かめるには、[絵コンテ・接続・試写手順](../../docs/phase5-15/README.md#winter-films) を参照。

## 第二章「灯りが、道になる夜」

v0.8.8 から本編で上映。西口の場面を個別に確認する場合は、手元のリポジトリのルートで `python -B tools/west515_preview.py` を実行する。

- [長編⑤を鑑賞](https://shioa2006-game.github.io/FINN_THE_WORD_MAGE/lab/cinematics/?movie=road&view=1&play=1) ・ [7カットの試写](https://shioa2006-game.github.io/FINN_THE_WORD_MAGE/lab/cinematics/?movie=road) ・ [手元で西口の本編・関連ショートを場面ごとに開く](http://127.0.0.1:8153/review/)
- [絵コンテ・本編との接続・検証](../../docs/phase5-15/README.md#screening) ・ [演目](chapters/ch02/road.js) ・ [原画](art/backgrounds/snowfield.js)
- ショートは一覧で3桁の番号を検索できる。057 は欠番で、058 以降の番号と管理IDを維持した。058・059 は長編を上映できなかった場合の舞台を再現する。

## 冬至の3作品を再生する

[067 自分で書く名前](https://shioa2006-game.github.io/FINN_THE_WORD_MAGE/lab/cinematics/shorts.html?id=2-j4-name&play=1) ・ [063 パンの半分こ](https://shioa2006-game.github.io/FINN_THE_WORD_MAGE/lab/cinematics/shorts.html?id=2-j3-share&play=1) ・ [061 頬の雪をぬぐう母の手](https://shioa2006-game.github.io/FINN_THE_WORD_MAGE/lab/cinematics/shorts.html?id=2-j2-cheek&play=1)

本編と同じ原画を再生する。[採用と検証の記録](docs/WINTER_513F3.md)に本編での表示時刻と過去の比較方法をまとめた。

## 制作と採用のルール

- 制作・修正・確認はすべて `lab/cinematics/` で行う。通常・ショートとも一覧から選び、コードで再生する。動画の用意は不要。
- 時刻バー右の「作画比較」を押す。作業ブランチに改善版があれば「改善版と比較」から現行版と同期再生できる。右側は初稿・固定したコマ・手元の参考画像にも切り替えられる。案のない作品では現在のコマを固定して始める。
- **制作責任者（ユーザー）が確認し、採用を決めた案だけ**を本編に反映する。反映後は本編と制作室で原画を共有し、不要な比較用コードや登録を外す。過去版はGit履歴から確認する。
- MP4、連番画像、大量のスクリーンショットは原則保存しない。必要な検査の中間出力は作業ごとの `tmp/` に置き、記録は再現手順と結果を文章で残す。QAフォルダは今後、全編プレイ録画の一時保管に限る。本編・制作室・通常の検証にQAは使わない。

[同期比較・検証手順と採用記録](docs/COMPARISON.md) ・ [全110作品の原評価と改善候補](docs/REVIEW_513C.md) ・ [Opus 5.6へのQA整理申し送り](docs/QA_HANDOFF.md)

## はじめかた

リポジトリの直下で配信を始める。

```powershell
python -m http.server 8000 --bind 127.0.0.1
```

| 開くもの | URL |
|---|---|
| ギャラリー | http://127.0.0.1:8000/lab/cinematics/ |
| 長編の個別試写 | http://127.0.0.1:8000/lab/cinematics/?movie=departure |
| ショートムービー | http://127.0.0.1:8000/lab/cinematics/shorts.html |
| 一つの作品 | http://127.0.0.1:8000/lab/cinematics/shorts.html?id=2-j2-cheek |

ショートムービーは本編のコードと台本をそのまま読んで映すため、配信が必要。

### ショートムービーを直す・足す

1. 一覧から作品を開き、「絵のコードと本編の呼び出し位置」で直すファイルを見る。
2. 作業ブランチで [作画案](studio/drafts.js) を登録し、時刻付きURLで制作室を再読み込みする。変更前後を比較する。
3. 新しい作品は `shorts/ch01.js`・`shorts/ch02.js` に一件足す。項目は[台帳の手引き](docs/SHORTS.md#足す)。
4. `node lab/cinematics/tools/shorts_audit.cjs` と `python -B lab/cinematics/tools/shorts.py <管理ID>` を通す。
5. 採用決定後に本編へ反映し、必要な一覧画像だけ `--images <管理ID>` で更新する。[制作の原則](docs/GUIDE.md#制作の原則)

## 通常ムービーについて

重要な場面を数枚の専用原画と短い字幕で描く独立した研究室。原画から各時刻の光・人物・文字まで Canvas 2D で描く。画像ファイルは制作室のサムネイルと検証資料にだけ使用する。本編の記録、設定、進行は読み書きしない。

## 第一章「言葉のある世界」

4カット、22.4秒、字幕6区間。[制作室](https://shioa2006-game.github.io/FINN_THE_WORD_MAGE/lab/cinematics/?movie=words) の作品欄で「言葉のある世界」を選ぶ。

[絵コンテ・試写と検証の記録](docs/WORDS.md) ・ [最初から鑑賞](https://shioa2006-game.github.io/FINN_THE_WORD_MAGE/lab/cinematics/?movie=words&view=1&play=1)

## 第一章「ハルヴェルン魔法学院への旅立ち」

4カット、43秒、字幕5区間。風や鳥の声、衣ずれ、鐘を聞くには、個別試写でスピーカーを押してから「鑑賞モード」へ。上の作品名から演目を切り替えられる。

| 00:00　[旅立ちの朝](https://shioa2006-game.github.io/FINN_THE_WORD_MAGE/lab/cinematics/?movie=departure&cut=1) | 00:10　[小さくなる村](https://shioa2006-game.github.io/FINN_THE_WORD_MAGE/lab/cinematics/?movie=departure&cut=2) |
|---|---|
| [![戸口の二人](images/departure-01.webp)](images/departure-01.webp) | [![街道](images/departure-02.webp)](images/departure-02.webp) |
| 00:20　[丘のむこうに](https://shioa2006-game.github.io/FINN_THE_WORD_MAGE/lab/cinematics/?movie=departure&cut=3) | 00:33　[はじめての制服](https://shioa2006-game.github.io/FINN_THE_WORD_MAGE/lab/cinematics/?movie=departure&cut=4) |
| [![魔法学院](images/departure-03.webp)](images/departure-03.webp) | [![学院を見上げるフィン](images/departure-04.webp)](images/departure-04.webp) |

[旅立ちの絵コンテ・字幕・接続案と検証結果](docs/DEPARTURE.md)　・　[花の丘から学院が現れる瞬間を再生](https://shioa2006-game.github.io/FINN_THE_WORD_MAGE/lab/cinematics/?movie=departure&cut=3&view=1&play=1)

## 第一章「言葉が帰る夜」

4カット、48秒、字幕6区間。最初は消音。風や文字の音を聞くときは制作室でスピーカーを押し、「鑑賞モード」へ。サムネイルを押すと、その絵を見やすい時刻で停止する。

| 00:00　[夜空へ飛び立つ言葉](https://shioa2006-game.github.io/FINN_THE_WORD_MAGE/lab/cinematics/?movie=home&cut=1) | 00:10　[それぞれの帰るところへ](https://shioa2006-game.github.io/FINN_THE_WORD_MAGE/lab/cinematics/?movie=home&cut=2) |
|---|---|
| [![書庫](images/home-01.webp)](images/home-01.webp) | [![地方の夜景](images/home-02.webp)](images/home-02.webp) |
| 00:21　[夜空を見上げる三人](https://shioa2006-game.github.io/FINN_THE_WORD_MAGE/lab/cinematics/?movie=home&cut=3) | 00:34　[見つからなかった言葉](https://shioa2006-game.github.io/FINN_THE_WORD_MAGE/lab/cinematics/?movie=home&cut=4) |
| [![三人](images/home-03.webp)](images/home-03.webp) | [![フィン](images/home-04.webp)](images/home-04.webp) |

## 通常ムービーの使いかた

- ルートで `python -m http.server 8000 --bind 127.0.0.1` を実行し、[手元の個別試写](http://127.0.0.1:8000/lab/cinematics/?movie=departure)を開く。負荷に応じた人物の並列描画はHTTP配信で利用できる。
- 上部で章と演目を選ぶ。各章3本を収録。時刻のバーを動かすと停止し、その時刻へ移動する。下の左側は先頭から再生、前の絵、再生・停止、次の絵、スキップ、カット内の繰り返し。
- オートを切ると、字幕が消える前に待つ。画面タップで続ける。再生中のタップは次の字幕へ進む。字幕を消すと読み待ちをしない。速度は0.5〜2倍。全画面が使えない環境では鑑賞モードに切り替える。
- 重ねた紙のアイコンで、人物、背景、光と文字、カメラ、三分割線、しずかな演出を切り替える。拡大は最大3倍、ドラッグで移動。PNG出力は表示中の字幕・レイヤーを含む1600×900。確認用ガイドと拡大率は含まない。
- 鑑賞中はポインターを動かして「戻る」、または Esc。タッチでは画面に触れると操作が再表示される。タブを離れたときは一時停止する。
- キー操作はスペースで再生・停止、左右でカット、Home で最初から、Enter で送り、コンマ・ピリオドで1/30秒ずつ、C で字幕、M で鑑賞表示、F で全画面。フォームにフォーカスがある間はその操作を優先する。
- 「この時刻のURLをコピー」で時刻と字幕の有無を共有できる。例として[最後の光が消えた後](https://shioa2006-game.github.io/FINN_THE_WORD_MAGE/lab/cinematics/?movie=home&t=45.8&text=0)。URLの `cut` は1始まり、`t` は全体の秒数で優先。ほかに `chapter=ch01`、`play=1`、`view=1`、`auto=0`、`calm=1` が使える。

## 制作資料

| 資料 | 内容 |
|---|---|
| [ギャラリーの台帳](docs/SEQUENCE.md) | 長編とショートを物語順に並べる基準、旧番号、追加手順 |
| [作画・演出設計](docs/ART.md) | 絵コンテ、原画との比較、初稿からの修正、評価のお願い |
| [制作ガイド](docs/GUIDE.md) | 全章に共通の制作の原則、登録、カメラ、作画、字幕、音、撮影 |
| [ショートムービー](docs/SHORTS.md) | 91作品の一覧、確かめかた、足しかた、検査、v0.8.2の統合結果 |
| [技術検証](docs/VERIFICATION.md) | 動作、測定条件、メモリ、未確認点 |
| [Phase 4.8-B-2の軽量化](docs/PERFORMANCE.md) | 2作品の同条件比較、画素検査、先読みの条件とメモリの上限 |
| [本編統合ガイド](docs/INTEGRATION.md) | 本編からの呼び出し、終了時の復帰、失敗時の扱い |

`kit/` は共通の読み込みと再生、`studio/` は確認用UI、`chapters/` は登録と演出、`shorts/` はショートムービーの台帳と試写の舞台、`art/` は人物・背景・効果。検査・出力は `tools/`、代表画像は `images/` に置く。
