# Phase 4.5-D　人のプレイ評価にもとづく再設計

v0.3.1 を再プレイした経験者の評価（まだ簡単すぎる、予告をほとんど見ない、道具が要らない、長さはちょうどよい）を受けて、戦闘の調整案 V5〜V9 を計算で比べた記録です。

- 見る：[ダッシュボード](https://shioa2006-game.github.io/FINN_THE_WORD_MAGE/lab/battle-balance-phase4-5/phase4-5d/)（本編からの入口はありません）
- **本編は変えていません。** 反映するかどうかと時期は、人が決めます。

> 下の資料は、どれも攻略や結末にふれます。勝率は、どれも計算上の行動モデルのもので、人の勝率ではありません。

## どれを読むか

| 知りたいこと | 資料 |
|---|---|
| 何を勧めるのか、なぜか、何が残っているか | [RECOMMENDATION.md](RECOMMENDATION.md) |
| V5〜V9 の中身と、採らなかった理由 | [VARIANTS.md](VARIANTS.md) |
| 数字の表 | [RESULTS.md](RESULTS.md) |
| 代表の一戦を、一巡ずつ追った分析 | [TURN_ANALYSIS.md](TURN_ANALYSIS.md) |
| 経験者A・B の決まり | [PLAYER_MODELS.md](PLAYER_MODELS.md) |
| 本編への入れかた（Phase 4.5-E） | [IMPLEMENTATION_4-5E.md](IMPLEMENTATION_4-5E.md) |
| 確かめたこと、確かめていないこと、計算の限界 | [VERIFICATION.md](VERIFICATION.md) |

## 作り直す

Node.js 20 以上で動きます。同じ手順なら、いつも同じ数字になります。研究室のフォルダー（`lab/battle-balance-phase4-5`）で実行します。

```powershell
$env:N=200; node tools/build_d.cjs results:V9
```

`results:V5`〜`results:V9`、`logs`、`help`、`ablation`、`sense`、`levels`、`alts`、`meta` の順に動かすと、`data/d/` がそろいます。16コアのPCで、全部で約20分です。表は次で作ります。

```powershell
node tools/results_doc_d.cjs
```

別の数字を試すときは、`src/variants/V9.json` を写して名前を変え、`node tools/neutral_d.cjs` で差しかえを、`node tools/parity.cjs 15 <案>` で本編の進行と同じ結果になるかを確かめてください。

| 場所 | 内容 |
|---|---|
| `../src/v45d.cjs` | 案の組み立て。ここの「前→後」が、そのまま本編への差分になる |
| `../src/variants/V5.json`〜`V9.json` | 案の数字 |
| `../src/veteran.cjs` | 経験者A・B |
| `../src/more.cjs` | 大技・ニルス・負けかたの集計 |
| `../data/d/` | 結果。`V5.csv`〜`V9.csv` は表計算ソフトで開ける |
| `phase4-5e.patch` | 本編への差分（当てていない） |

以前の V0〜V4 と v0.3.1 の結果は、[前の研究室](../README.md)にそのまま残しています。
