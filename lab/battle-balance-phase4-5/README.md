# 戦闘バランスの研究室（Phase 4.5-A）

『言葉の魔法使いフィン』第一章の戦闘を、本編と同じ処理で計算し、調整案を比べる場所です。**V4 が採用され、手直しを加えて v0.3.1 で本編に入りました**（[変更と検証](../../docs/phase4-5/README.md)）。ここの資料は、採用を決める前の記録としてそのまま残しています。

- 対象：v0.3.0（コミット 32b0db5）
- 見る：[ダッシュボード](https://shioa2006-game.github.io/FINN_THE_WORD_MAGE/lab/battle-balance-phase4-5/)（本編からの入口はありません）

**続き（Phase 4.5-D）**：経験者の再プレイ評価を受けた V5〜V9 の比較は [phase4-5d/](phase4-5d/README.md) にあります（[ダッシュボード](https://shioa2006-game.github.io/FINN_THE_WORD_MAGE/lab/battle-balance-phase4-5/phase4-5d/)）。ここから下の V0〜V4 の記録は、比べられるようにそのまま残しています。

> 下の資料は、どれも攻略や結末にふれます。

## どれを読むか

| 知りたいこと | 資料 |
|---|---|
| 何を勧めるのか、何を決めればよいか | [RECOMMENDATION.md](RECOMMENDATION.md) |
| なぜ今は簡単なのか、見つけた不具合 | [CURRENT_ANALYSIS.md](CURRENT_ANALYSIS.md) |
| 比べた案と、採用しなかった理由 | [BALANCE_VARIANTS.md](BALANCE_VARIANTS.md) |
| 数字の表 | [RESULTS.md](RESULTS.md) |
| 戦闘ごとの内容と問題点 | [ENCOUNTERS.md](ENCOUNTERS.md) |
| 本編への入れかた（Phase 4.5-B） | [IMPLEMENTATION_GUIDE.md](IMPLEMENTATION_GUIDE.md) |
| 計算のしくみと、読むときの注意 | [SIMULATION_DESIGN.md](SIMULATION_DESIGN.md) |
| 遊びかたの定義 | [STRATEGIES.md](STRATEGIES.md) |
| 確かめたこと、確かめていないこと | [VERIFICATION.md](VERIFICATION.md) |

## 中身

| 場所 | 内容 |
|---|---|
| `index.html`・`view/` | ダッシュボード |
| `src/` | 計算の本体。`src/variants/*.json` が調整案 |
| `tools/` | 検査とデータ作り |
| `data/` | 結果。`results/*.csv` は表計算ソフトで開ける |
| `phase4-5b.patch`・`phase4-5b-tests.patch` | 推奨案を v0.3.0 へ入れる差分（v0.3.1 で適用ずみ） |

## 本編が変わったあとの使いかた

V0〜V4 は、いつも v0.3.0（コミット 32b0db5）の規則を履歴から読んで計算します。いまの本編を測るときは、案の名前に `main` を使います。

```powershell
node tools/parity.cjs 20 main
node tools/build_data.cjs results:main
node tools/release_table.cjs
node tools/habit.cjs
node tools/fix_table.cjs
```

`fix_table.cjs` は、敵の攻撃力の二重補正を直す前（履歴の 9e1c5ff）と、いまの `main` を比べます（[Phase 4.5-C の記録](../../docs/phase4-5/ATTACK_FIX.md)）。

本編の数字を一時的に変えて試すときは、`'{"main":1,"name":"試し","tune":{"firm":1}}'` のように書きます。`main` の結果は `data/results/main.json` に入っています。

## 作り直す

Node.js 20 以上で動きます。追加の部品はいりません。同じ手順なら、いつも同じ数字になります。

```powershell
cd lab/battle-balance-phase4-5
node tools/build_data.cjs results:V4
node tools/build_data.cjs meta
node tools/encounters_doc.cjs
node tools/results_doc.cjs
```

案の一部だけを変えて試す、一戦を文章で読む、などの使いかたは [SIMULATION_DESIGN.md](SIMULATION_DESIGN.md) の「動かしかた」にあります。

ダッシュボードを手元で見るときは、リポジトリの直下で配信してから開きます。

```powershell
python -m http.server 8745 --bind 127.0.0.1
```

`http://127.0.0.1:8745/lab/battle-balance-phase4-5/`
