# 名の塔の制作室　Phase 5.3-A-1

[制作室を開く](https://shioa2006-game.github.io/FINN_THE_WORD_MAGE/lab/content-phase5-3-a1/) · [本編](../../index.html)

**制作者向け。第二章の結末を含む。** v0.6.0 からは刷新した第二章の台本と配置を読む。制作室は本編の進行を動かさず、セーブと設定を読み書きしない。

| 部屋 | 見られるもの |
|---|---|
| もの | オブジェクト原画56種の状態と動き。字をかけると第一章の規則で姿と結果の文が変わる |
| 場面 | 冬の背景22か所と、選んだ進行に応じた配置例。人物は背丈の影で示す。全24か所の登録には、ここにない第一章の遺跡も含む |
| 台本と資料 | 必須23場面、S10を含む任意の依頼、会話、名札、反応、戦い、成長、段階ヒント |

`#things/bell1`、`#scenes/tw4/q2`、`#scenes/west/j2`、`#book/tags` のように番地で直接開ける。場面は背景の状態を独立に選んで比較するためのもの。実際の時刻・魔法の結果・人物演技・重なり・選択位置は本編で確かめる。

## 現行資料と配置

- [素材・データ一覧](docs/CATALOG.md) · [本筋](../../story/chapters/ch02/SCRIPT.md) · [任意の台詞](../../story/chapters/ch02/OPTIONAL.md) · [反応](../../story/chapters/ch02/REACTIONS.md) · [寄り道と検証](../../docs/phase5-6/SIDE.md)
- 本編は `data/` の台本・定義と、`art/` の原画をまとめた `kit/ch2-objects.js` を直接読み込む。冬の追加作画は本編側の [ch2-art.js](../../js/ch2-art.js) も使う。`index.html`、`gallery/`、`tools/` は制作室用。
- [統合ガイド](docs/INTEGRATION.md)・[データの書式](docs/FORMAT.md)・[検証記録](docs/VERIFICATION.md) は Phase 5.3-A-1 当時の記録。一部のID、進行条件、報酬、初期化の手順は現行と異なる。

## 手元で開く

リポジトリのルートで `python -m http.server 8000 --bind 127.0.0.1` を起動し、[手元の制作室](http://127.0.0.1:8000/lab/content-phase5-3-a1/) を開く。

以下は `lab/content-phase5-3-a1/` で実行する。ブラウザー検査には Python、Playwright、Edge を使用。検査ごとに [一時出力の管理手順](../../docs/phase4-6/OPERATIONS.md) に従って作業用の一時フォルダを分ける。

| 命令 | 見ること |
|---|---|
| `node tools/check.cjs` | 表記、語句、参照、台本の行数 |
| `node tools/build_test.cjs` | 進行、各場所の配置と登録 |
| `node tools/copy_test.cjs` | ミラ単体の解除、時間切れ、写し直し、重なり、戦闘の写し |
| `node tools/walk_test.cjs` | v0.6.2 の秋の引継ぎから章末まで。十語と十五語、雪合戦の勝敗、必須7戦の進行 |
| `node tools/gate_test.cjs` | 名ざしと別解、鐘、四層の初点灯と転写、西口、七層の合図7通り、昼夜と点呼 |
| `node tools/sides_test.cjs` | 章末から依頼10件、落とし物7件、名札31枚、任意戦、秋の贈り物と再訪 |
| `node tools/story.cjs --check`、`python -B tools/catalog.py --check` | 台本と目録の生成結果を照合 |
| `python -B tools/studio_check.py` | 制作室の全画面、狭幅表示、動きを減らす設定、保存の有無 |

進行の検査3本は本編の制御と台本を Node で読み、戦闘の勝敗は指定する。描画、実時間、保存媒体を使わない。[比較結果と再現手順](../../docs/phase5-8/BATTLE-TESTS.md)に検証範囲をまとめた。

本編の操作と描画はルートの [winter56.py](../../tools/winter56.py)、[paths56.py](../../tools/paths56.py)、[side56.py](../../tools/side56.py)、[side58.py](../../tools/side58.py)、[visual56.py](../../tools/visual56.py) を使う。刷新前の検査結果は[当時の記録](docs/VERIFICATION.md)を参照。
