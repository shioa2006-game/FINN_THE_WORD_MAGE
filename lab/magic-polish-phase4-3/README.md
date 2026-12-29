# 魔法の研究室（Phase 4.3）

第一章の魔法を、「状態変化」と「発動・飛翔・着弾」の両方から作り直す研究室です。Canvas 2D のコードだけで描いています。[Phase 4.4](../../docs/phase4-4/README.md) で本編に統合しました。この研究室は独立した舞台を使い、遊んだ記録には触れません。

- 作画・動き・検証：Claude Opus 5.6
- 人物と魔物の動作：GPT-6.3 Astra（この研究室では変えていません）

![状態変化の比較](images/states-1.webp)

![発動から着弾まで](images/launch.webp)

## 見くらべ方

[index.html](index.html) をブラウザーで開きます。左は旧描画、右は統合後の魔法です。舞台の共通処理は最新のものを使います。左右は同じ場面・同じ時刻・同じ乱数で動きます。

- **状態変化**：状態をいくつでも重ねて、付けるところから外すところまで見られます
- **重なりと移り変わり**：本編の法則のとおりに、魔法を順にかけます
- **発動から結果**：杖に字が集まり、飛んで、当たり、変わるまでを通して見られます
- **複合魔法**：ぬらして雷、石を熱して飛ばす、など、重ねたときの違いを見られます
- **着弾の一覧**：123 種を分類ごとに並べ、1つずつ再生できます
- **場面で同時に**：場面にいる全員へ、同じ魔法をかけます
- 止める、1コマずつ送る、1/10 の速さ、好きな時刻へ移る、くりかえす、に対応しています
- 対象は第一章の人物・魔物・動物・物・自然の全部から選べます。大きさと場面も変えられます
- `index.html#tab=state&kind=yoroi&on=fire,vine` のように、最初に見る内容を指定できます

## 資料

| 資料 | 内容 |
|---|---|
| [STATES.md](STATES.md) | 状態変化の対応一覧、重なりの順番、見送ったもの |
| [IMPACTS.md](IMPACTS.md) | 着弾 123 種の分類と対応一覧、発動と飛翔 |
| [INTEGRATION_GUIDE.md](INTEGRATION_GUIDE.md) | 本編への統合手順、公開関数、第二章以降の足しかた |
| [VERIFICATION.md](VERIFICATION.md) | 検査の内容と結果 |
| [PERFORMANCE.md](PERFORMANCE.md) | 描画時間の比較と測り方 |

## 作り直すとき

Python 3・Playwright・Microsoft Edge・Node.js が要ります。すべてこのフォルダーで実行します。

| 手順 | コマンド |
|---|---|
| 舞台のページを、いまの本編の読み込み順から作り直す | `python -B tools/page.py` |
| 統合済みの本編4ファイルと研究室の写しを同期する | `python -B tools/host.py` |
| 配布用の1ファイルにまとめる | `python -B tools/bundle.py` |
| 比較画像を作る | `python -B tools/sheet.py release` |
| 検査する | `node tools/reach.mjs` のあと `python -B tools/check.py` |
| 着弾の一覧を作り直す | `node tools/impacts.mjs` |
| 検査用の本編の写しを手もとに作る | `python -B tools/trial.py` |
| 描画時間を測る | `python -B tools/bench.py 0/2`、続けて `1/2`、`long`、`peak` |

## 置き場所

| フォルダー | 中身 |
|---|---|
| `kit/` | **本編へ渡すもの**。`magic.js` の1ファイル |
| `art/` | kit のもとになる部品。直すときはこちら |
| `gallery/` | 研究室だけのもの。本編には持ち込まない（`host/` は統合済み本編4ファイルの写し） |
| `tools/` | 作り直し・検査・測定の道具 |
| `images/` `docs/` | 比較画像と、測定の生の値 |
