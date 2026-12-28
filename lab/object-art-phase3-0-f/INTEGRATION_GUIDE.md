# 接続・統合ガイド（Astra 向け）

本編にも、3.1・3.2・3.2.1 の研究室にも手を入れていません。本編側と研究室側の変更は、すべて提案です。
3.0-D・3.0-E の呼び方はそのまま使えます。前の版の説明は [3.0-E の統合ガイド](../object-art-phase3-0-e/INTEGRATION_GUIDE.md) にあり、ここには**増えたことと変わったこと**を書きます。

## 1. 読み込む順番

```html
<!-- 本編の js/core.js と js/pen.js のあと。必要な土台はこの2つだけ -->
<script src="lab/object-art/art/material.js"></script>
<script src="lab/object-art/art/foliage.js"></script>
<script src="lab/object-art/art/tree.js"></script>
<script src="lab/object-art/art/stone.js"></script>
<script src="lab/object-art/art/bush.js"></script>
<script src="lab/object-art/art/log.js"></script>
<script src="lab/object-art/art/compose.js"></script>
<!-- 3.0-D。matter が最初、bank が最後 -->
<script src="lab/object-art-phase3-0-d/art/matter.js"></script>
<script src="lab/object-art-phase3-0-d/art/tree.js"></script>
<script src="lab/object-art-phase3-0-d/art/log.js"></script>
<script src="lab/object-art-phase3-0-d/art/bush.js"></script>
<script src="lab/object-art-phase3-0-d/art/stone.js"></script>
<script src="lab/object-art-phase3-0-d/art/timber.js"></script>
<script src="lab/object-art-phase3-0-d/art/town.js"></script>
<script src="lab/object-art-phase3-0-d/art/study.js"></script>
<script src="lab/object-art-phase3-0-d/art/bank.js"></script>
<!-- 3.0-E。stuff が最初、link が最後。間の順番は自由 -->
<script src="lab/object-art-phase3-0-e/art/stuff.js"></script>
<script src="lab/object-art-phase3-0-e/art/kite.js"></script>
<script src="lab/object-art-phase3-0-e/art/basket.js"></script>
<script src="lab/object-art-phase3-0-e/art/trunk.js"></script>
<script src="lab/object-art-phase3-0-e/art/flowerbed.js"></script>
<script src="lab/object-art-phase3-0-e/art/broom.js"></script>
<script src="lab/object-art-phase3-0-e/art/globe.js"></script>
<script src="lab/object-art-phase3-0-e/art/dragon.js"></script>
<script src="lab/object-art-phase3-0-e/art/dict.js"></script>
<script src="lab/object-art-phase3-0-e/art/lamp.js"></script>
<script src="lab/object-art-phase3-0-e/art/bowl.js"></script>
<script src="lab/object-art-phase3-0-e/art/ladder.js"></script>
<script src="lab/object-art-phase3-0-e/art/candle.js"></script>
<script src="lab/object-art-phase3-0-e/art/link.js"></script>
<!-- 3.0-F。この順番で、いちばん最後に読む -->
<script src="lab/object-art-phase3-0-f/art/studio.js"></script>
<script src="lab/object-art-phase3-0-f/art/break.js"></script>
<script src="lab/object-art-phase3-0-f/art/nature.js"></script>
<script src="lab/object-art-phase3-0-f/art/frost.js"></script>
<script src="lab/object-art-phase3-0-f/art/craft.js"></script>
<script src="lab/object-art-phase3-0-f/art/glow.js"></script>
<script src="lab/object-art-phase3-0-f/art/state.js"></script>
<script src="lab/object-art-phase3-0-f/art/catalog.js"></script>
<script src="lab/object-art-phase3-0-f/art/reach.js"></script>
```

この順番と次の節の呼び方だけで全素材が描けることは、`tools/check.py guide` が確かめます。

- 3.0-D・3.0-E を読み込んだ場所に、最後の9行を足すだけで切り替わります。外せば元の絵に戻ります
- `object-render-bench/core/source.js` を使う研究室では、3.0-F をそれより後に読んでください
- 3.2.1 の教室と大図書館にこの9行を通信の途中で差しこみ、エラーなく動くことを確かめました（`check.py swap`。3.2.1 のファイルは変えていません）

## 2. 呼び出し方

太字の3つが増えた指定です。渡さなければ通常の絵になります。

```js
const A = ObjectArt;
A.bank.enter(場面のID); // 場面が変わったとき
A.bank.tick();          // 毎フレームの最初に1回

const r = A.resolve(e.kind, e.s, { pale: e.lost.length > 0 });
const o = { state: r.state, up: r.up, role: 'target', lod: 2, mag: 1.46 ** (e.size - e.size0),
            dark: 夜か暗い部屋, small: A.isSmall(1単位が画面の何画素か, いま小さい表示か) };
c.save(); c.translate(x, y); c.scale(k * 向き, k); // k = A.scaleOf(e.kind, 人物の高さ) × 奥行き
A.paint(c, e.kind, 番号, o);
A.live(c, e.kind, 番号, { ...o, t });
c.restore();
// 共通演出には r.rest、色の重ね塗りには r.veil を渡す（e.s を直接渡さない）
```

| 増えたもの | はたらき |
|---|---|
| **`dark`** | 夜の縁の光。灯りの点いた物には付かない |
| **`small`** | 小さい表示用の線と明るさ |
| **`deep`** | 岩の深い割れ目（背景用）。`role:'scenery'` の岩には付けなくても出る |
| `A.scaleOf(種類, 人物の高さ, 手に持つか)` | 推奨倍率 |
| `A.contactOf(種類, 何番目)`・`A.CONTACT` | 体がふれる所の高さ（背丈の割合） |
| `A.classOf(種類, 場所, 背景か)` | A〜D の分類 |
| `A.blend(c, 種類, 番号, 前, 後, 0〜1)` | 凍る・解ける・光が消える途中 |
| `A.reach`・`A.reaching`・`A.reach.pick`・`A.body` | 選ぶための形（4節） |
| `A.placeLamps`・`A.lampCover`・`A.lampHides` | 街灯の置き方（6節） |

### `state` の文字列が変わります

3.0-F では `hurt`・`ice`・`aglow` なども素材が引き受けるので、`resolve` の返す `state` が `hot+hurt` のようにつながります。`state === 'hot'` のような完全一致で判定している所は、`state.split('+').includes('hot')` に変えてください。

## 3. 担当の境目

| Astra | Opus |
|---|---|
| 発動、軌道、命中の光と冷気、飛び散る破片、消えるまで | 命中後に残る霜・つらら・割れ目・断面・足もとの破片・石の粒 |
| 炎、しずく、浮く輪、光の星、ハート、つる | 灯りの火、水面、湯、浮き氷（`live`） |
| 氷塊。「動けない」の合図に限る | 通常の凍結。氷塊は重ねない |

- 形が変わる状態（割れる、咲く）は、**命中の光がいちばん強い瞬間に切り替える**と、つなぎ目が見えません
- 凍結と解凍は `A.blend` で0.3〜0.6秒かけてつなげます。長さは演出側で決めてください
- `rest` に残るのは、共通演出が描くものだけです。残った旗を描けば、二重にも描き忘れにもなりません

## 4. 選ぶための形

選択の仕組みは作っていません。3.2.1 の選び方に合わせて、素材から渡せる情報を増やしました。

### 画素の面で選ぶとき（3.2.1 の方式）

```js
const m = A.body(kind, 番号, { state: r.state, up: r.up }, { scale: 2, glass: true });
// { x, y, w, h, scale, alpha }  picking.js の mask() と同じ形。alpha は 0 か 255
```

足もとの影、床の薄い氷、湯気、炎、にじむ光は入っていません。`mask()` の中身をこれに置き換えると、いすや荷車の足もとの影で奥の物をふさぐことがなくなる見込みです。形式が同じことは確かめましたが、3.2.1 の選択に実際に組み込んだ試験はしていません。

### 形で選ぶとき

```js
const q = A.reach(kind, 番号, { state: r.state, up: r.up }, { x, y, k, flip });
```

| 項目 | 内容 |
|---|---|
| `outline`・`simple` | 輪郭と、点を減らした輪郭 |
| `parts` | 離れた部分の輪郭 |
| `holes` | すき間（6×6相当より大きいものだけ） |
| `clear` | 硝子ごしに奥が見える範囲 |
| `box` | 描いた範囲 |
| `ground` | 接地点。拡大・縮小の中心も同じ点 |
| `hit` | 魔法が命中する点。必ず本体の上にある |
| `hold` | 手や体がふれる点 |
| `slim` | 細い物の補助半径の目安 |

`A.reaching(q, x, y, 指の太さ)` は `solid`・`clear`・`hole`・`near` のどれかを返します。`A.reach.pick` は見本の選び方で、「見えている所 → 硝子・すき間ごしの奥 → 近い物」の順です。

### 選びやすさの比較

見えている画素を基準に、違う物が選ばれる割合と、いちばん選びにくい物を選べる割合です。研究室の「選択」と同じ、作りものの配置での計算で、人が触った結果ではありません。

| 配置 | 現在の本編：違う物 / 選べる | 3.0-E の輪郭 | 3.0-F |
|---|---:|---:|---:|
| 2回大きくした鉢植え | 2.2% / 96% | 0.1% / 100% | 0.1% / 100% |
| はしごの奥のかご | 26.0% / 68% | 3.8% / 9% | 0.7% / 82% |
| いすの脚の奥の石 | 36.3% / 58% | 1.3% / 85% | 3.2% / 83% |
| 荷車の車輪の奥 | 42.1% / 41% | 2.5% / 0% | 2.3% / 83% |
| 水鉢の奥の本 | 29.0% / 58% | 1.3% / 95% | 1.5% / 94% |
| 葉のすき間と岩 | 13.6% / 57% | 0.6% / 98% | 0.6% / 99% |

すき間を見分けるはしごと荷車で、大きく良くなります。いすと水鉢では 3.0-E とほぼ同じか、わずかに下がります。すき間の縁で手前の物を選びそこねるためです。

![選ぶ形](docs/images/reach-shapes.webp)

### 3.2.1 からの相談への回答

| 相談 | 回答 |
|---|---|
| `clear` を外周と別に残す | 残しています。`outline` と `clear` は別の項目です |
| 空の器と水入りの器で優先度を変える試験 | `glass: true` で水鉢の全面を本体に、`false` で硝子の中を抜いた面になります。どちらを使うかは Astra が決めてください |
| 蒸気・淡い照り・影を除いた本体 | `A.body` で渡せます |
| 石の薄い霜（暫定の `Impact321.frost`） | 素材側が `ice` と `wet` を引き受けます。`rest.ice` が残らないので、補助の処理は自動で止まります |
| 氷塊は行動不能の強い合図にしたい | 賛成です。通常の凍結では使いません |
| 形の変わる版でも `box` が全姿を包む | 割れた破片と氷まで含めて広げました。28種類・全状態で調べています |
| 足もと・水面・柄・取っ手が同じ座標系で返る | `anchors`・`reach` とも素材の座標、または置いた場所を渡せば舞台の座標です。割れても接地点は動きません |
| 色の重ね塗りに `veil`、ランプに `lights` | その使い方で合っています。発光中の物も `lights` に光源を1つ返します |

## 5. 夜と前景

ソルベリの町で、昼に対する明るさを測りました。

| 物 | いまの順（照明のあとに前景） | 前景を照明の前に描く |
|---|---:|---:|
| 木箱・樽・岩・しげみ・道しるべ | 38〜40% | 38〜40% |
| 石畳（背景） | 39% | 39% |
| 左下の樽（旧背景の前景） | **100%** | 38% |
| 右下の草（旧背景の前景） | **100%** | 39% |

新しい素材は背景と同じ割合で暗くなっています。明るく残るのは、旧背景の前景を照明のあとに重ねているためです。**照明の合成の前に前景を描けば直ります。** 前景を作り直す必要はありません。

- 灯りの近くは `A.lights` の位置から照らせます。読書ランプのまわりへの光は、夜の床で白くとばないよう6割に弱めました
- 夕方は `dark` を渡さず、背景と同じ色合いを掛けるだけで足ります

![前景の描く順番](docs/images/light-front.webp)

## 6. ソルベリの町の街灯

`k=1.66` のまま、横の位置だけを動かす提案です。y は448で同じです。

| 街灯 | いまの x | 看板だけ避ける・井戸も避ける提案の x | 動く量 |
|---|---:|---:|---:|
| A | 239 | 320 | +81 |
| B | 375 | 432 | +57 |
| C | 608 | 608 | 0 |
| D | 899 | 1064 | +165 |
| E | 1040 | 1176 | +136 |
| F | 1230 | 1288 | +58 |

| 看板の隠れ方 | いま | 提案 |
|---|---:|---:|
| 鍛冶屋 | 31% | 0% |
| 道具屋 | 26% | 0% |
| パン屋 | 0% | 0% |

表は、井戸も避ける案（研究室の「看板と井戸を避ける」）の値です。右側に街灯が寄るので、背景の窓や木との見え方は Astra の判断で調整してください。計算は `A.placeLamps` に入っています。

![街灯の置き方](docs/images/lamp-plans.webp)

## 7. 倍率

3.2.1 で使っている倍率と、推奨値（人物145%、背丈265）の差です。奥行きや机の上での見え方を含めた配置だと思うので、合わせるかどうかは Astra が決めてください。

| 物 | 3.2.1 | 推奨 |
|---|---:|---:|
| ほうき | 1.45 | 1.45 |
| 地球儀 | 1.02 | 1.04 |
| 竜の骨 | 0.93 | 0.98 |
| 大辞典 | 1.54 | 1.64 |
| 読書ランプ | 1.23 | 1.40 |
| 水鉢 | 1.48 | 1.45 |
| はしご | 1.66 | 1.69 |
| 花壇 | 1.13 | 1.13 |
| トランク | 1.16 | 1.16 |

読書ランプは、提げたときに手の高さに来る値です。机の上に置くだけなら、1.23でも問題ありません。
いすを使う場面では、1.34倍ではなく**1.54倍**（145%で1.49）にしてください。

## 8. 決めてほしいこと

| 項目 | 内容 | 決める人 |
|---|---|---|
| 前景の描く順番 | 5節 | Astra |
| 街灯の位置 | 6節 | Astra |
| 選ぶ方式と順番 | 4節。硝子の優先度を含む | Astra |
| 氷塊の使いどころ | 「動けない」に限る提案 | 人間・Astra |
| いすの1.54倍 | 1.34倍からの変更 | 人間が採用（2026-12-29） |
| 橋のかけらの担当 | 形と材質を Opus にする提案（3.0-A から継続） | 人間 |
| つるの共用 | 背景のつると魔法のつるを同じ部品にするか | Astra・Opus |
