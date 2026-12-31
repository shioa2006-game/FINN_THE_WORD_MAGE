# 名の塔の制作室　Phase 5.3-A-1

[制作室をひらく](https://shioa2006-game.github.io/FINN_THE_WORD_MAGE/lab/content-phase5-3-a1/)

第二章のために作った、環境オブジェクト56種と、台本・会話・反応・戦い・成長などのデータ。本編にはまだつながっていない。**制作担当向けで、第二章の結末をふくむ。** セーブも設定も読み書きしない。

| 部屋 | できること |
|---|---|
| もの | 56種を一覧から選び、姿・夜・小さい表示・動きを見る。言葉をかけると、第一章と同じ法則で姿と結果の文が変わる |
| 場面 | 二十三か所に、進みぐあいごとの置き物を並べる。背景は並行制作の[冬の画室](../visual-phase5-3-a2/)の絵。人物は背丈の影で示す |
| 台本と資料 | 二十六場面の台本、会話、名札、反応、寄り道、戦い、成長、謎と別解を読む |

`#things/bell1`、`#scenes/tw4/q2c`、`#book/tags` のように、番地で直接ひらける。

## 資料

- [統合実装ガイド](docs/INTEGRATION.md)　6.3 Astra 向け。本編へのつなぎかた
- [素材・データ一覧](docs/CATALOG.md)　ID、寸法、姿、条件、印、演出の名
- [データの書式](docs/FORMAT.md)　台本と条件の書きかた、窓口、命令
- [検証記録](docs/VERIFICATION.md)　確かめたこと、設計からの変更、残っていること
- 原文は [本筋](../../story/chapters/ch02/SCRIPT.md)・[寄り道](../../story/chapters/ch02/OPTIONAL.md)・[反応](../../story/chapters/ch02/REACTIONS.md)

## 中身

| 置き場所 | 中身 | 本編へ |
|---|---|---|
| `data/` | 台本と定義。描画によらない | 入れる |
| `kit/ch2-objects.js` | `art/` を一つにつないだ生成物 | 入れる |
| `art/` | オブジェクトの原画（コード） | 元 |
| `gallery/`、`index.html` | 制作室の画面 | 入れない |
| `tools/` | 検査と撮影 | 入れない |

## 手元で

リポジトリのルートで `python -m http.server 8000 --bind 127.0.0.1` を起動し、`http://127.0.0.1:8000/lab/content-phase5-3-a1/` を開く。

検査（この場所から）

| 命令 | 見ること |
|---|---|
| `node tools/check.cjs` | 文字・表記・使わない語・参照・行の数 |
| `node tools/walk_test.cjs` | 必須の語だけで、二十六場面を最後まで。解きかた七通り |
| `node tools/sides_test.cjs` | 寄り道、名札三十一枚、落としもの、任意の戦い |
| `node tools/gate_test.cjs` | 進行の判定。冬至の夜、名ざしの授業、先にしたことで後の謎が終わらないか、一語で終わる組み合わせの表 |
| `node tools/copy_test.cjs` | ミラの写し。全部の字の解除・時間切れ・写しなおし・重なり、戦いの中 |
| `node tools/battle.cjs` | 戦いの試算 |
| `node tools/build_test.cjs` | 本編の章の登録検査、入りなおした時の姿 |
| `node tools/crowd.cjs` | 人物と物の重なり |
| `node tools/story.cjs --check`、`python -B tools/catalog.py --check` | 生成した資料が最新か |
| `python -B tools/art_check.py`、`python -B tools/studio_check.py` | 絵の全状態、制作室の全画面（Playwright と Edge） |
