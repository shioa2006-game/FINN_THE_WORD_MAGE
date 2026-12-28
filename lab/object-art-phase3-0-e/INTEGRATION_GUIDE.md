# 統合ガイド（Astra 向け）

本編にはまだ手を入れていません。本編側の変更はすべて提案です。行番号は 2026-12-29 時点の `js/stage.js` のものです。
倍率・接地点・接続点の数値は [SCALE_AND_POINTS.md](SCALE_AND_POINTS.md)、状態の一覧は [STATE_TABLE.md](STATE_TABLE.md) にあります。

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
```

この順番と次の節の呼び方だけで全素材が描けることは、`tools/check.py guide` が確かめます。

**注意**：`object-render-bench/core/source.js` は `ObjectArt.paint` を古い保存方式に置き換えます。3.1・3.2 の研究室で一緒に使うときは、`bank.js` を `source.js` より後に読んでください。本編では `source.js` を使いません。

## 2. 呼び出し方

3.0-D と同じです。原点は足もとの中央、倍率と左右反転は呼ぶ側が掛けます。

```js
const A = ObjectArt;
A.bank.enter(場面のID);              // 場面が変わったとき
A.bank.tick();                       // 毎フレームの最初に1回

const r = A.resolve(e.kind, e.s, { pale: e.lost.length > 0 });
const o = { state: r.state, up: r.up, role: 'target', lod: 2, mag: 1.46 ** (e.size - e.size0) };
c.save(); c.translate(x, y); c.scale(k * 向き, k);
A.paint(c, e.kind, 番号, o);          // 保存した画像を使う
A.live(c, e.kind, 番号, { ...o, t });  // 炎、水面、回る球、目を覚ました骨
c.restore();
// 共通演出には r.rest、色の重ね塗りには r.veil を渡す（e.s を直接渡さない）
```

`live` を呼ばないと、**命の宿った竜の骨と、回っている地球儀の球が消えます**。この2つは保存する絵に含まれていません。

### この工程で増えた指定

| 指定 | 対象 | はたらき |
|---|---|---|
| `form:'table'` | 大辞典、卓上に置く物 | 大辞典は自分の台を省き、本だけになる |
| `form:'plain'` | トランク | 貼り紙などの持ち主のしるしを省く |
| `form:'used'`・`'short'` | ろうそく | 使いかけ・短い姿 |
| `ink` 0〜1 | 大辞典（`blank` のとき） | 残っている字の割合。字が浮いて消える・戻る |
| `since`・`ease` | 竜の骨（`life`） | 命が宿ってからの秒。`ease` を1→0にすると標本の姿へ戻る |
| `turn` | 地球儀（`spin`） | 角度を固定する。演出で白い所を正面に見せるとき |
| `melt` | 水鉢 | 氷がとけてからの秒。1.6秒まで浮き氷が残る |
| `out` | ろうそく | 消えてからの秒。煙が出て消える |
| `drop` | 凧（空） | 糸の端を足もとの高さまで伸ばし、杭につなぐ |

## 3. 人物の動きとつなぐ点

```js
const p = { x, y, k, flip, h: 浮く高さ, r: 傾き };
const { rope, grip } = A.anchors('trunk', 1, { up: true }, p); // 舞台の座標で返る
```

- トランクの `rope`（金具の輪）と `grip`（取っ手）は、2.10 の飛ぶ場面でひもを結んでいる位置に合わせてあります
- 2.10 はひもをトランクより先に描くので、ひもの端が本体の後ろへ隠れます。輪へつながって見せるなら、ひもを後に描いてください
- 2.10 のトランクは人物532に対して1.82倍（人物183なら0.63）、3.1 は人物265に対して1倍（0.69）です。推奨は0.80で、少し大きくなります。**演出の倍率を変えるかは Astra の判断です**
- はしごの `steps` は、下から7段の立つ位置です

## 4. 押したい物を押せるようにする

### いま起きていること

現在の `G.pick`（37行）は、登録寸法の四角と面積の小ささで選びます。巨大化した物は四角も大きくなり、奥の物をふさぎます。

### 素材が渡す情報

```js
const q = A.touch(kind, 番号, { state: r.state, up: r.up }, p);
// { outline 輪郭, clear 透ける範囲, drawn 見えている外枠, ground 接地点, slim 細い物の目安 }
const hit = A.touching(q, x, y, 指の太さ);
// { how: 'solid' | 'clear' | 'near', gap } または null
```

- 輪郭は、状態変化後の絵から作ります。影、光のにじみ、湯気は含みません
- 初回だけ1点につき数ミリ秒かかり、その後は保存した形を使います。場面に入るときに作っておくと安全です
- 光の位置は `A.lights`、つなぐ点は `A.anchors` が返します

### 選ぶ順番の提案

1. 手前の物から順に調べ、`solid`（見えている所）ならその物に決める
2. `clear`（硝子ごし）は候補として残し、奥の物を先に調べる
3. どれにも当たらなければ、`near` のうち `gap` が最も小さい物を選ぶ

見えている所を押して、その物が選ばれた割合です（研究室の「選択」と同じ配置での模擬。現在の選び方は、人物や戦闘の特例を除いて再現したもの）。

| 場面 | 物 | 現在の選び方 | 提案 |
|---|---|---:|---:|
| 2段大きくした水鉢 | 奥の眠る禁書 | 77% | 100% |
| | 水鉢 | 93% | 96% |
| 2段大きくした鉢植え | 奥のカエルの瓶 | 94% | 100% |
| | 鉢植え | 85% | 100% |

![選択の比較](docs/touch.webp)

**最終的な判定は Astra の担当です。** 人物・魔物の優先順位、戦闘中の扱い、指の太さは決めていません。3.0-D までの素材の輪郭も `A.touch` で取れます。

## 5. 机の上に置くとき

- y に天板の高さを入れ、床へ伸びる影は落とさない。素材の足もとの影だけで接地して見えます
- 浮いたときだけ、天板に小さな丸い影を落とす
- 描く順番は「机 → 机の上の物 → 手前の物」。y の大小で並べると、机の上の物が机の後ろへ回ります
- 見本は `gallery/stage.js` の `W.shadow` と `W.scene` です

## 6. 大辞典の字

`A.kinds.dictink` は、字だけの絵です。大辞典の上に重ねると、字だけを薄くする・色を変える演出ができます。
描いてある字は、読めない飾りの線です。物語の文や、言葉の答えになる字は入れていません。

## 7. 本編で必要な変更

1. **絵の差し替え**：`art`（40行）で、対象の種類だけ上の呼び方に置き換える
2. **`tintOf`（48行）**：`e.s` の代わりに `veil` を見る
3. **`drawEnt`（63行）**：花・ひび線・共通演出へ `rest` を渡す
4. **配置の倍率**：`A.fit(種類, 人物の背丈)` の値を `js/places.js` の `k` に入れる。登録寸法と法則は変えない
5. **照明 `lightmap`（102行）**：ランプとろうそくは `A.lights` の位置から照らす
6. **選択**：4節

## 8. 調整が必要なこと

| 項目 | 内容 | 決める人 |
|---|---|---|
| 推奨倍率 | 12点の値は提案。人物の大きさの方針と一緒に決める | 人間 |
| トランクの倍率 | 演技の1.82と推奨の差 | Astra |
| 選び方 | 4節の順番を採用するか | Astra |
| 大辞典の置き方 | 3.2 の書見台に載せるなら `form:'table'`。本編の配置（台なしの床）なら自分の台つき | Astra |
| 地球儀の回転 | 法則では `move` の旗で回る。速さは毎秒1.55ラジアン | Astra |
| 自然物の凍結 | 3.0-D の自然物は氷の塊、人工物と花は霜とつらら。まだ混在している | 人間・Opus |
