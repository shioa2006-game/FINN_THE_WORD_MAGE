# 環境オブジェクト研究室 3（Beyond9 Phase 3.0-E）

『言葉の魔法使いフィン』の序盤と魔法学院に登場する12種類の物を描き、人物・背景・魔法の状態で見比べる技術検証デモです。
制作は環境オブジェクト担当の Claude Opus 5.6。**人間と Dots による評価は、まだ受けていません。**

- 公開URL：https://shioa2006-game.github.io/FINN_THE_WORD_MAGE/lab/object-art-phase3-0-e/
- ミルデ村と中庭：凧（`kite`）、パンのかご（`basket`）、ロッタのトランク（`trunk`）、花壇（`flowerbed`）
- ウル語教室：ほうき（`broom`）、地球儀（`globe`）、竜の骨の標本（`dragonbone`）
- 大図書館：大辞典（`dict`）、読書ランプ（`rlamp`）、硝子の水鉢（`bowl`）、はしご（`ladder`）
- 灯り：ろうそく（`candle`）
- すべて Canvas 2D のコードで描いています。画像素材や画像生成は使っていません（`docs/` の画像は資料用）
- 本編と既存の研究室は読むだけで、変更していません。ゲーム本編には組み込んでいません

![全素材](docs/overview.webp)

## 見られるもの

| タブ | 内容 |
|---|---|
| 一覧 | 12種類を同じ縮尺で、人物と並べて見る |
| 個別 | 1点を拡大。状態・番号・画質を変える |
| 新旧 | 現在の本編、3.1・3.2 での表示、3.0-E を並べる |
| 個体差 | 番号ちがい12点。物語の品は番号を変えても同じ |
| 人物 | 持ち主や使う人との12組。最後の1組は、2.10 の演技に新しいトランクを持たせたもの |
| 場面 | ミルデ村、中庭、ウル語教室、大図書館。物を押して魔法をかけ、以前の絵と切り替える |
| 魔法 | 素材ごとに、成り立つ状態だけを一覧 |
| 選択 | 素材が渡す輪郭・透ける範囲・つなぐ点と、選びやすさの比較 |
| 計測 | 描画時間とフレーム間隔をその場で測る |

## 操作

| 操作 | はたらき |
|---|---|
| ドラッグ、ホイール、`−` `＋` | 移動、拡大・縮小。場面では物をつかんで動かせる |
| `0` | 倍率と位置を戻す |
| `←` `→` | 番号を変える |
| `Space` | 動きの再生・一時停止 |
| `H`、`Esc` | 操作欄を隠す・出す |
| PNG保存、URLコピー | 表示中の絵を保存、同じ条件を再現するURL |

## 手元で動かす

`index.html` を開くだけで動きます。検査と撮影には Python、Playwright、Pillow、Microsoft Edge が必要です。

```powershell
python -B tools/check.py
```

| 道具 | 役割 | 目安 |
|---|---|---|
| `tools/check.py` | 自動検査 | 約30秒 |
| `tools/bench.py` | 描画負荷。ほかの作業と同時に動かさない | 1分弱 |
| `tools/capture.py` | `docs/` の比較画像を作り直す | 1分以内 |
| `tools/tables.py` | 倍率・接続点・状態の表を、コードから書き出す | 数秒 |
| `tools/shot.py` | 条件を指定して1枚撮る | 数秒 |

## 資料

| 資料 | 内容 |
|---|---|
| [OBJECT_DESIGN.md](OBJECT_DESIGN.md) | 12点の役割と形の設計 |
| [MATERIAL_GUIDE.md](MATERIAL_GUIDE.md) | 今回増えた材質の描き方 |
| [SCALE_AND_POINTS.md](SCALE_AND_POINTS.md) | 推奨倍率、接地点、接続点、光 |
| [STATE_TABLE.md](STATE_TABLE.md) | 状態変化の対応表 |
| [VISUAL_COMPARISON.md](VISUAL_COMPARISON.md) | 新旧・個体差・人物・背景・魔法の比較画像 |
| [TECHNICAL_DESIGN.md](TECHNICAL_DESIGN.md) | 構成、保存、選択の情報 |
| [PERFORMANCE.md](PERFORMANCE.md) | 描画負荷の記録 |
| [VERIFICATION.md](VERIFICATION.md) | 検査の記録と、確認していないこと |
| [INTEGRATION_GUIDE.md](INTEGRATION_GUIDE.md) | Astra 向けの統合ガイド |
| [PRODUCTION_PLAN.md](PRODUCTION_PLAN.md) | 残り29件の制作計画 |

`art/` が素材（統合で使うのはここだけ）、`gallery/` と `index.html` が研究室の画面です。
