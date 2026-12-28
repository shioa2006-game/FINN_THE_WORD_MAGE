# 統合ガイド（Astra 向け）

本編にはまだ手を入れていません。ここに書いた本編側の変更は提案です。行番号は 2026-12-28 時点の `js/stage.js` のものです。

## 1. 登録名と寸法

| ID | 名前 | 登録寸法（変更なし） | 推奨倍率 `k` | 選べる番号の例 |
|---|---|---|---:|---|
| `rock` `stone` `bush` `log` | 岩・石・しげみ・丸太 | 126×84、66×46、100×64、170×48 | 1.00 | 1〜 |
| `tree` | 広葉樹（背景用） | 登録なし（約270×312） | 1.00 | 1〜 |
| `well` | 井戸 | 128×162 | 1.34 | 1〜 |
| `pole`（`lamp` も同じ絵） | 街灯 | 48×172 | 1.66 | 1〜 |
| `signpost` `cart` | 道しるべ・荷車 | 92×98、126×70 | 1.34 | 1〜 |
| `crate` `barrel` `barrels` `chair` | 木箱・樽・積まれた樽・いす | 62×56、64×70、170×176、60×106 | 1.34（**提案**） | 1〜 |
| `book` `bookpile` `pot` `teacup` | 本・本の山・鉢植え・茶わん | 78×44、74×74、50×90、50×30 | 1.00 | 1〜 |

クリックできる範囲は登録寸法×`k` のままです。絵が収まる範囲は `ObjectArt.bounds(kind, 番号)` で分かります。葉先やつららは登録寸法の外へ少し出ます。

## 2. 読み込む順番

```html
<!-- 本編の js/core.js と js/pen.js のあと。必要な土台はこの2つだけ -->
<script src="lab/object-art/art/material.js"></script>
<script src="lab/object-art/art/foliage.js"></script>
<script src="lab/object-art/art/tree.js"></script>
<script src="lab/object-art/art/stone.js"></script>
<script src="lab/object-art/art/bush.js"></script>
<script src="lab/object-art/art/log.js"></script>
<script src="lab/object-art/art/compose.js"></script>
<!-- 3.0-D。matter が最初、timber は town より先、bank が最後 -->
<script src="lab/object-art-phase3-0-d/art/matter.js"></script>
<script src="lab/object-art-phase3-0-d/art/tree.js"></script>
<script src="lab/object-art-phase3-0-d/art/log.js"></script>
<script src="lab/object-art-phase3-0-d/art/bush.js"></script>
<script src="lab/object-art-phase3-0-d/art/stone.js"></script>
<script src="lab/object-art-phase3-0-d/art/timber.js"></script>
<script src="lab/object-art-phase3-0-d/art/town.js"></script>
<script src="lab/object-art-phase3-0-d/art/study.js"></script>
<script src="lab/object-art-phase3-0-d/art/bank.js"></script>
```

3.0-B の部品（乱数、葉、色の計算）を土台にしているので、`object-art/art/` は残してください。
この順番と次の節の呼び方だけで全素材が描けることは、`tools/check.py guide` が毎回確かめます。

## 3. 呼び出し方

原点は足もとの中央、上が負の y です。倍率と左右反転は呼ぶ側が掛けます。

```js
const A = ObjectArt;
A.bank.enter(場面のID);            // 場面が変わったとき。不要な画像を減らす
A.bank.tick();                     // 毎フレームの最初に1回。必ず呼ぶ

const r = A.resolve(e.kind, e.s, { pale: e.lost.length > 0 });
const o = { state: r.state, up: r.up, role: 'target', lod: 2, mag: 1.46 ** (e.size - e.size0) };
c.save(); c.translate(x, y); c.scale(k * 向き, k);
A.paint(c, e.kind, 番号, o);        // 保存した画像を使う
A.live(c, e.kind, 番号, { ...o, t }); // 炎・湯気など、毎フレーム動く部分
c.restore();
```

| `resolve` の戻り値 | 使い道 |
|---|---|
| `state` | 素材が自分で描く姿。`'ice+hurt'` のように `+` でつながる。`paint` へ渡す |
| `up` | 浮いているか。底の土や、根もとの草の有無が変わる |
| `rest` | 共通の魔法演出（`HV.magic.surface`、花、ひび線、炎）へ渡す旗 |
| `veil` | 色の重ね塗り（`tintOf`）へ渡す旗 |

`rest` と `veil` からは、素材が引き受けた旗が抜いてあります。`e.s` をそのまま渡すと、焦げや霜が二重になります。

### 設定の一覧

| 名前 | 値 |
|---|---|
| `role` | `target` 調べられる物／`scenery` 背景の飾り（輪郭線なし、空気の色へ寄せる） |
| `lod` | 2 High／1 Standard／0 Light |
| `mag` | 魔法による拡大率。線の太さの調整に使う |
| `haze`・`fade`・`far` | 遠くの物を空気の色へ寄せる |
| `season` | 広葉樹の季節（`autumn`） |
| `grow` | 0〜1。花が咲いていく途中。1未満のときは保存せず毎回描く |
| `shadow`・`grass` | `false` で足もとの影・草を省く |
| `cache` | `false` で保存を使わない |

絵が変わる条件を新しく足すときは、必ず `state` に入れるか `keyOf`（`bank.js`）へ加えてください。漏れると古い絵が残ります。

## 4. 本編側で必要な変更

1. **絵の差し替え**：`art(g, e, t)`（`js/stage.js:40`）は `HV.propArt[種類](g, o)` を呼びます。対象の種類だけ、上の呼び方に置き換えます
2. **`tintOf(e)`（48行）**：`e.s` の代わりに `veil` を見る
3. **`drawEnt`（63行）**：花、ひび線、`HV.magic.surface` へ `rest` を渡す
4. **配置の倍率**：`js/places.js` の各配置に `k` を設定する
5. **照明 `lightmap`（102行）**：街灯は中心でなく火屋の位置から照らす。`A.lights(kind, 番号, o)` が位置・半径・色を返す

研究室では `gallery/stage.js` の `W.draw` と `common` が同じ役割をしています。そのまま参考にできます。

## 5. 影と光の受け持ち

| もの | 描く側 |
|---|---|
| 足もとのきわの暗がり | 素材（浮くと消える） |
| 地面に伸びる影、浮いたときの丸い影 | 本編の `shadow`。素材は描かない |
| 街灯の明かり、地面の光だまり | `A.glow` が光、`A.lights` が照明の計算用の値 |
| 炎、しずく、浮く輪、光の星、氷の塊 | 共通の魔法演出 |

## 6. 保存（B′）

- 上限は合計1,200万画素（約46 MiB）、1枚260万画素
- 直前のフレームで使った画像は捨てない。入りきらない分だけ直接描く
- `A.bank.meter` で使い回し・生成・直接描画・解放の回数が分かる
- `RenderBench` を一緒に読み込むと `ObjectArt.paint` が差し替わることがあります。本編では併用しないでください

## 7. 3.0-B からの変更点

- `paint`・`bounds`・`size`・`resolve` の名前と引数は同じ。`resolve` の戻り値に `veil` が増えた
- 自然物の形は変わる。**同じ番号でも 3.0-B とは別の姿**になるので、番号を選んで置いた場所は見直しが必要
- `A.old` に 3.0-B の素材が残る。`{ was: 'b' }` で呼べる
- 中庭の研究室（`background-courtyard-phase3-1`）に差し替えて読み込み、エラーが出ないことを確認した。見た目の調整はしていない

## 8. 未解決の課題

| 課題 | 提案 |
|---|---|
| 街灯を1.66にすると、町の看板「かじ屋 バルドル」「ボルグの どうぐ屋」に重なる | 街灯を数十ずらすか、看板を動かす。背景と配置の判断 |
| 前景の樽・木箱・草は背景に焼かれた旧来の絵で、夜も暗くならない | 新しい素材へ置き換え、照明より前に描く |
| 自然物の凍結は氷の塊、人工物は霜とつららで、表現が違う | 自然物にも霜を付けるか、量産前に決める |
| 木箱などは、本編の法則では燃やしても焦げが残らない | 法則は変えていない。焦げの絵は用意してある |
| 木箱・樽・いすの倍率 | 1.34 を提案。人間の判断が必要 |
