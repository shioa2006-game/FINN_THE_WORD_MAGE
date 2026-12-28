# 状態変化の対応表

`python -B tools/tables.py` が、本編の法則（`js/laws.js`）で作った状態を `ObjectArt.resolve` に通して書き出した表です。その物に成り立たない変化は載せていません。

- **素材が描く**：保存する絵、または `live` が描き切る姿（`state`）
- **共通演出へ渡す**：`rest` に残る旗。本編の `HV.magic.surface` などが描く
- 大きさは段数。1段で1.46倍
- 魔法の成立条件は変えていません

## 凧（`kite`）

| 状態 | 法則の旗 | 大きさ | 素材が描く | 共通演出へ渡す |
|---|---|---:|---|---|
| 空をおよぐ | `up` | — | `normal`（浮いた姿） | `up` 浮く輪と影 |
| 地面 | — | — | `normal` | — |
| 巨大化 | `up` | 1 | `normal`（浮いた姿） | `up` 浮く輪と影 |
| 縮小 | `up` | -1 | `normal`（浮いた姿） | `up` 浮く輪と影 |
| 発火 | `fire`、`up` | — | `warm`（浮いた姿） | `fire` 炎、`up` 浮く輪と影 |
| 焦げ | `up`、`burnt` | — | `burnt`（浮いた姿） | `up` 浮く輪と影 |
| 水ぬれ | `wet`、`up` | — | `wet`（浮いた姿） | `wet` しずく、`up` 浮く輪と影 |
| 凍結 | `wet`、`ice`、`up` | — | `ice`（浮いた姿） | `up` 浮く輪と影 |
| 石化 | `stone` | — | `stone` | — |
| 発光 | `up`、`light` | — | `normal`（浮いた姿） | `up` 浮く輪と影、`light` 光る色と星 |
| ひび | `up`、`hurt` | — | `hurt`（浮いた姿） | `up` 浮く輪と影 |
| 命が宿る | `up`、`life`、`born` | — | `awake`（浮いた姿） | `up` 浮く輪と影、`life` （絵なし） |
| 言葉を失う | `up`＋言葉を失う | — | `pale`（浮いた姿） | `up` 浮く輪と影 |
| 影だけ | `up`、`hid` | — | `normal`（浮いた姿） | `up` 浮く輪と影、`hid` 姿を消す |

## パンのかご（`basket`）

| 状態 | 法則の旗 | 大きさ | 素材が描く | 共通演出へ渡す |
|---|---|---:|---|---|
| 通常 | — | — | `normal` | — |
| 浮遊 | `up` | — | `normal`（浮いた姿） | `up` 浮く輪と影 |
| 巨大化 | — | 1 | `normal` | — |
| 発火 | `fire` | — | `warm` | `fire` 炎 |
| 焦げ | `burnt` | — | `burnt` | — |
| 水ぬれ | `wet` | — | `wet` | `wet` しずく |
| 凍結 | `wet`、`ice` | — | `ice` | — |
| 石化 | `stone` | — | `stone` | — |
| 発光 | `light` | — | `normal` | `light` 光る色と星 |
| ひび | `hurt` | — | `hurt` | — |
| 命が宿る | `life`、`born` | — | `awake` | `life` （絵なし） |
| 言葉を失う | —＋言葉を失う | — | `pale` | — |
| 影だけ | `hid` | — | `normal` | `hid` 姿を消す |

## ロッタのトランク（`trunk`）

| 状態 | 法則の旗 | 大きさ | 素材が描く | 共通演出へ渡す |
|---|---|---:|---|---|
| 通常 | — | — | `normal` | — |
| 浮遊 | `up` | — | `normal`（浮いた姿） | `up` 浮く輪と影 |
| 巨大化 | — | 1 | `normal` | — |
| 縮小 | — | -1 | `normal` | — |
| 発火 | `fire` | — | `warm` | `fire` 炎 |
| 焦げ | `burnt` | — | `burnt` | — |
| 水ぬれ | `wet` | — | `wet` | `wet` しずく |
| 凍結 | `wet`、`ice` | — | `ice` | — |
| 石化 | `stone` | — | `stone` | — |
| 発光 | `light` | — | `normal` | `light` 光る色と星 |
| ひび | `hurt` | — | `hurt` | — |
| 命が宿る | `life`、`born` | — | `awake` | `life` （絵なし） |
| 言葉を失う | —＋言葉を失う | — | `pale` | — |
| 影だけ | `hid` | — | `normal` | `hid` 姿を消す |

## 花壇（`flowerbed`）

| 状態 | 法則の旗 | 大きさ | 素材が描く | 共通演出へ渡す |
|---|---|---:|---|---|
| 水が足りない | `plant` | — | `normal` | `plant` |
| 水をもらう | `wet`、`plant` | 1 | `wet` | `wet` しずく、`plant` |
| 満開 | `plant`、`flower` | — | `bloom` | `plant` |
| 燃焼 | `fire`、`plant`、`burnt` | — | `burnt` | `fire` 炎、`plant` |
| 枯れ | `plant`、`burnt` | — | `burnt` | `plant` |
| 凍結 | `wet`、`ice`、`plant` | 1 | `ice` | `plant` |
| 花ごと凍結 | `wet`、`ice`、`plant`、`flower` | 1 | `ice+bloom` | `plant` |
| 石化 | `stone`、`plant` | — | `stone` | `plant` |
| 石の花 | `stone`、`plant`、`flower` | — | `stone+bloom` | `plant` |
| 発光 | `light`、`plant` | — | `normal` | `light` 光る色と星、`plant` |
| 言葉を失う | `plant`＋言葉を失う | — | `pale` | `plant` |
| 命が宿る | `plant`、`life`、`born` | — | `awake` | `plant`、`life` （絵なし） |
| 影だけ | `plant`、`hid` | — | `normal` | `plant`、`hid` 姿を消す |

## ほうき（`broom`）

| 状態 | 法則の旗 | 大きさ | 素材が描く | 共通演出へ渡す |
|---|---|---:|---|---|
| 通常 | — | — | `normal` | — |
| 浮遊 | `up` | — | `normal`（浮いた姿） | `up` 浮く輪と影 |
| 巨大化 | — | 1 | `normal` | — |
| 縮小 | — | -1 | `normal` | — |
| 発火 | `fire` | — | `warm` | `fire` 炎 |
| 焦げ | `burnt` | — | `burnt` | — |
| 水ぬれ | `wet` | — | `wet` | `wet` しずく |
| 凍結 | `wet`、`ice` | — | `ice` | — |
| 石化 | `stone` | — | `stone` | — |
| 発光 | `light` | — | `normal` | `light` 光る色と星 |
| ひび | `hurt` | — | `hurt` | — |
| 命が宿る | `life`、`born` | — | `awake` | `life` （絵なし） |
| 言葉を失う | —＋言葉を失う | — | `pale` | — |
| 影だけ | `hid` | — | `normal` | `hid` 姿を消す |

## 地球儀（`globe`）

| 状態 | 法則の旗 | 大きさ | 素材が描く | 共通演出へ渡す |
|---|---|---:|---|---|
| 通常 | — | — | `normal` | — |
| 回る | `move` | — | `spin` | — |
| 浮遊 | `up` | — | `normal`（浮いた姿） | `up` 浮く輪と影 |
| 巨大化 | — | 1 | `normal` | — |
| 縮小 | — | -1 | `normal` | — |
| 発火 | `fire` | — | `warm` | `fire` 炎 |
| 焦げ | `burnt` | — | `burnt` | — |
| 水ぬれ | `wet` | — | `wet` | `wet` しずく |
| 凍結 | `wet`、`ice` | — | `ice` | — |
| 石化 | `stone` | — | `stone` | — |
| 発光 | `light` | — | `normal` | `light` 光る色と星 |
| ひび | `hurt` | — | `hurt` | — |
| 命が宿る | `life`、`born` | — | `awake` | `life` （絵なし） |
| 言葉を失う | —＋言葉を失う | — | `pale` | — |
| 影だけ | `hid` | — | `normal` | `hid` 姿を消す |

## 竜の骨の標本（`dragonbone`）

| 状態 | 法則の旗 | 大きさ | 素材が描く | 共通演出へ渡す |
|---|---|---:|---|---|
| 通常 | — | — | `normal` | — |
| 命が宿る | `life`、`born` | — | `life` | `life` （絵なし） |
| 浮遊 | `up` | — | `normal`（浮いた姿） | `up` 浮く輪と影 |
| 巨大化 | — | 1 | `normal` | — |
| 縮小 | — | -1 | `normal` | — |
| 発火 | `fire` | — | `warm` | `fire` 炎 |
| 水ぬれ | `wet` | — | `wet` | `wet` しずく |
| 凍結 | `wet`、`ice` | — | `ice` | — |
| 石化 | `stone` | — | `stone` | — |
| 発光 | `light` | — | `normal` | `light` 光る色と星 |
| ひび | `hurt` | — | `hurt` | — |
| 命と浮遊 | `up`、`life`、`born` | — | `life`（浮いた姿） | `up` 浮く輪と影、`life` （絵なし） |
| 言葉を失う | —＋言葉を失う | — | `pale` | — |
| 影だけ | `hid` | — | `normal` | `hid` 姿を消す |

## 大辞典（`dict`）

| 状態 | 法則の旗 | 大きさ | 素材が描く | 共通演出へ渡す |
|---|---|---:|---|---|
| 通常 | — | — | `normal` | — |
| 字が消えていく | —＋言葉を失う | — | `blank` | — |
| 白紙 | —＋言葉を失う | — | `blank` | — |
| 発火 | `fire` | — | `warm` | `fire` 炎 |
| 焦げ | `burnt` | — | `burnt` | — |
| 水ぬれ | `wet` | — | `wet` | `wet` しずく |
| 凍結 | `wet`、`ice` | — | `ice` | — |
| 石化 | `stone` | — | `stone` | — |
| 発光 | `light` | — | `normal` | `light` 光る色と星 |
| 命が宿る | `life`、`born` | — | `awake` | `life` （絵なし） |
| 影だけ | `hid` | — | `normal` | `hid` 姿を消す |

## 読書ランプ（`rlamp`）

| 状態 | 法則の旗 | 大きさ | 素材が描く | 共通演出へ渡す |
|---|---|---:|---|---|
| 点灯 | `light` | — | `shine` | — |
| 消灯 | — | — | `normal` | — |
| まぶしく光る | `light` | — | `dazzle` | — |
| 暗くする | `dim` | — | `normal` | `dim` |
| 火でともす | `fire` | — | `lit` | — |
| 浮遊 | `up`、`light` | — | `shine`（浮いた姿） | `up` 浮く輪と影 |
| 巨大化 | `light` | 1 | `shine` | — |
| 水ぬれ | `wet`、`light` | — | `wet+shine` | `wet` しずく |
| 凍結 | `wet`、`ice`、`light` | — | `ice+shine` | — |
| 石化 | `light`、`stone` | — | `stone+shine` | — |
| ひび | `light`、`hurt` | — | `shine+hurt` | — |
| 光の言葉を失う | —＋言葉を失う | — | `pale` | — |
| 命が宿る | `light`、`life`、`born` | — | `shine` | `life` （絵なし）、`born` 目と口 |
| 影だけ | `light`、`hid` | — | `shine` | `hid` 姿を消す |

## 硝子の水鉢（`bowl`）

| 状態 | 法則の旗 | 大きさ | 素材が描く | 共通演出へ渡す |
|---|---|---:|---|---|
| 通常 | `wet` | — | `normal` | — |
| 空 | — | — | `empty` | — |
| 凍結 | `wet`、`ice` | — | `ice` | — |
| 氷がとけた | `wet` | — | `normal` | — |
| 湯がわく | `fire`、`wet` | — | `boil` | — |
| 浮遊 | `wet`、`up` | — | `normal`（浮いた姿） | `up` 浮く輪と影 |
| 凍って浮く | `wet`、`ice`、`up` | — | `ice`（浮いた姿） | `up` 浮く輪と影 |
| 巨大化 | `wet` | 1 | `normal` | — |
| もっと巨大化 | `wet` | 2 | `normal` | — |
| 氷ごと割れた | `hurt` | — | `empty+hurt` | — |
| 石化 | `wet`、`stone` | — | `stone` | — |
| 発光 | `wet`、`light` | — | `normal` | `light` 光る色と星 |
| 言葉を失う | `wet`＋言葉を失う | — | `pale` | `wet` しずく |
| 命が宿る | `wet`、`life`、`born` | — | `normal` | `life` （絵なし）、`born` 目と口 |
| 影だけ | `wet`、`hid` | — | `normal` | `hid` 姿を消す |

## はしご（`ladder`）

| 状態 | 法則の旗 | 大きさ | 素材が描く | 共通演出へ渡す |
|---|---|---:|---|---|
| 通常 | — | — | `normal` | — |
| 浮遊 | `up` | — | `normal`（浮いた姿） | `up` 浮く輪と影 |
| 巨大化 | — | 1 | `normal` | — |
| 縮小 | — | -1 | `normal` | — |
| 発火 | `fire` | — | `warm` | `fire` 炎 |
| 焦げ | `burnt` | — | `burnt` | — |
| 水ぬれ | `wet` | — | `wet` | `wet` しずく |
| 凍結 | `wet`、`ice` | — | `ice` | — |
| 石化 | `stone` | — | `stone` | — |
| 発光 | `light` | — | `normal` | `light` 光る色と星 |
| ひび | `hurt` | — | `hurt` | — |
| 命が宿る | `life`、`born` | — | `awake` | `life` （絵なし） |
| 影だけ | `hid` | — | `normal` | `hid` 姿を消す |

## ろうそく（`candle`）

| 状態 | 法則の旗 | 大きさ | 素材が描く | 共通演出へ渡す |
|---|---|---:|---|---|
| まだ火がない | — | — | `normal` | — |
| 点灯 | `fire` | — | `lit` | — |
| 火が大きい | `fire` | — | `lit+big` | — |
| もっと大きい | `fire` | — | `lit+blaze` | — |
| 消えた直後 | — | — | `normal` | — |
| 浮遊 | `up` | — | `normal`（浮いた姿） | `up` 浮く輪と影 |
| 巨大化 | — | 1 | `normal` | — |
| 水ぬれ | `wet` | — | `wet` | `wet` しずく |
| 凍結 | `wet`、`ice` | — | `ice` | — |
| 石化 | `stone` | — | `stone` | — |
| 発光 | `light` | — | `normal` | `light` 光る色と星 |
| ひび | `hurt` | — | `hurt` | — |
| 言葉を失う | —＋言葉を失う | — | `pale` | — |
| 命が宿る | `life`、`born` | — | `awake` | `life` （絵なし） |
| 影だけ | `hid` | — | `normal` | `hid` 姿を消す |

## 二重に描かないための決まり

1. 素材が引き受けた旗は、`resolve` が `rest` と `veil` の両方から抜きます。`e.s` を共通演出へ直接渡さないでください
2. 凍結は、人工物・花・水鉢とも素材が霜とつららで描きます。氷の塊は重ねません
3. 命の目は、素材が置く場所を決めます。竜の骨は自分の目を使います。水鉢とランプは、共通演出の目が絵の中央に収まるので、そのまま任せます
4. 浮く輪、しずく、ふつうの炎、ハート、光の星は共通演出のままです。ランプとろうそくの火、水鉢の湯は素材が描きます
5. 大辞典が失うのは字だけです。紙と表紙は白くしません
