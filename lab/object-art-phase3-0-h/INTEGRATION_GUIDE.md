# 最終統合ガイド（Astra 向け・Phase 4.1 用）

第一章の環境オブジェクト58件が、すべて制作済みになりました。これは、本編 v0.2.0（667e441）に、まだ入っていない26件を入れるための資料です。
**本編・人物・背景・UI のコードには、一切手を入れていません。** 下の変更はすべて提案で、入れるかどうかは Astra の判断です。

読む順番：1〜3節で動きます。4節以降は、仕上げるときに要る所だけ見てください。

## 1. いちばん短い手順

1. `index.html` の読み込みを、方法Aか方法Bに変える（2節）
2. `js/objects.js` の4行を変える（3節）
3. `python -B lab/object-art-phase3-0-h/tools/check.py game` と、本編の検査を通す

この検査は `index.html` を見て、自分で切り替わります。まだ統合していなければ、差し替えた試運転を、**統合したあとは、本編そのものを**調べます。3節の1〜3が抜けていると、「接続の行が…」の項目が、足りない物の名前を出して不合格になります。置き場所の座標を動かしても、不合格にはなりません。統合したあとは、差し込む前後の比較画像（`capture.py game`）は撮り直せません。

この手順どおりに通信の途中で差し替えた試運転で、七つの場所の25種が自動で切り替わり、462通りの姿がエラーなく描けることを確かめています（`tools/rehearse.py`）。また、このガイドの文面だけを使って本編の一時コピーに適用し、**物語を最初から結末まで通して、誤り0**でした（本編の `tools/play.py`。[検証記録](VERIFICATION.md) の4節）。

`js/objects.js` の `owns` は `A.SCALE` に種類があるかどうかで判断しているので、**26件の名前を一つずつ登録する必要はありません**。元に戻すには、読み込みを戻すだけです（3節の変更を残したままでも、前の絵でエラーなく動くことを確かめました）。

![試運転。左が今、右が差し込んだあと](docs/images/game.webp)

## 2. 読み込み

### 方法B（おすすめ）：1ファイルにまとめた一式

`index.html` の `lab/object-art…` の43行を、次の1行に置きかえます。場所は同じ（`js/core.js` と `js/pen.js` のあと、`js/objects.js` の前）です。

```html
<script defer src="lab/object-art-phase3-0-h/kit/objects.js"></script>
```

- 中身は方法Aの61ファイルを順番につないだものです（約856KB、圧縮なし）。検査で、元のファイルとの一致と、描いた絵の一致を確かめています
- 複数の研究室にまたがる読み込みと順番の管理が要らなくなります。[確認票](../../docs/phase4/INTEGRATION.md) にある「版を固定した描画モジュール」としても使えます。その場合は、本編のフォルダーに写し、工程の名前（`A.releaseH`）を記録してください
- 要るのは `js/core.js`（`HV`）と `js/pen.js`（`HV.pen`）だけです。使い方のいちばん小さい例は [kit/sample.html](kit/sample.html) にあります

### 方法A：個別のファイル

今の43行を、次の61行に置きかえます。**順番に意味があります。** 26件の本体は 3.0-G の3件のあと・3.0-F の `studio.js` の前、`link.js` と `tables.js` は 3.0-G の `join.js` のあとです。

<details><summary>61行</summary>

```html
<script defer src="lab/object-art/art/material.js"></script>
<script defer src="lab/object-art/art/foliage.js"></script>
<script defer src="lab/object-art/art/tree.js"></script>
<script defer src="lab/object-art/art/stone.js"></script>
<script defer src="lab/object-art/art/bush.js"></script>
<script defer src="lab/object-art/art/log.js"></script>
<script defer src="lab/object-art/art/compose.js"></script>
<script defer src="lab/object-art-phase3-0-d/art/matter.js"></script>
<script defer src="lab/object-art-phase3-0-d/art/tree.js"></script>
<script defer src="lab/object-art-phase3-0-d/art/log.js"></script>
<script defer src="lab/object-art-phase3-0-d/art/bush.js"></script>
<script defer src="lab/object-art-phase3-0-d/art/stone.js"></script>
<script defer src="lab/object-art-phase3-0-d/art/timber.js"></script>
<script defer src="lab/object-art-phase3-0-d/art/town.js"></script>
<script defer src="lab/object-art-phase3-0-d/art/study.js"></script>
<script defer src="lab/object-art-phase3-0-d/art/bank.js"></script>
<script defer src="lab/object-art-phase3-0-e/art/stuff.js"></script>
<script defer src="lab/object-art-phase3-0-e/art/kite.js"></script>
<script defer src="lab/object-art-phase3-0-e/art/basket.js"></script>
<script defer src="lab/object-art-phase3-0-e/art/trunk.js"></script>
<script defer src="lab/object-art-phase3-0-e/art/flowerbed.js"></script>
<script defer src="lab/object-art-phase3-0-e/art/broom.js"></script>
<script defer src="lab/object-art-phase3-0-e/art/globe.js"></script>
<script defer src="lab/object-art-phase3-0-e/art/dragon.js"></script>
<script defer src="lab/object-art-phase3-0-e/art/dict.js"></script>
<script defer src="lab/object-art-phase3-0-e/art/lamp.js"></script>
<script defer src="lab/object-art-phase3-0-e/art/bowl.js"></script>
<script defer src="lab/object-art-phase3-0-e/art/ladder.js"></script>
<script defer src="lab/object-art-phase3-0-e/art/candle.js"></script>
<script defer src="lab/object-art-phase3-0-e/art/link.js"></script>
<script defer src="lab/object-art-phase3-0-g/art/pumpkin.js"></script>
<script defer src="lab/object-art-phase3-0-g/art/roofkite.js"></script>
<script defer src="lab/object-art-phase3-0-g/art/oldlamp.js"></script>
<script defer src="lab/object-art-phase3-0-h/art/brush.js"></script>
<script defer src="lab/object-art-phase3-0-h/art/box.js"></script>
<script defer src="lab/object-art-phase3-0-h/art/easel.js"></script>
<script defer src="lab/object-art-phase3-0-h/art/plates.js"></script>
<script defer src="lab/object-art-phase3-0-h/art/scroll.js"></script>
<script defer src="lab/object-art-phase3-0-h/art/quill.js"></script>
<script defer src="lab/object-art-phase3-0-h/art/torch.js"></script>
<script defer src="lab/object-art-phase3-0-h/art/food.js"></script>
<script defer src="lab/object-art-phase3-0-h/art/greenhouse.js"></script>
<script defer src="lab/object-art-phase3-0-h/art/tools.js"></script>
<script defer src="lab/object-art-phase3-0-h/art/keepsake.js"></script>
<script defer src="lab/object-art-phase3-0-h/art/relics.js"></script>
<script defer src="lab/object-art-phase3-0-h/art/glowshroom.js"></script>
<script defer src="lab/object-art-phase3-0-h/art/briar.js"></script>
<script defer src="lab/object-art-phase3-0-h/art/oldtree.js"></script>
<script defer src="lab/object-art-phase3-0-h/art/scenery.js"></script>
<script defer src="lab/object-art-phase3-0-f/art/studio.js"></script>
<script defer src="lab/object-art-phase3-0-f/art/break.js"></script>
<script defer src="lab/object-art-phase3-0-f/art/nature.js"></script>
<script defer src="lab/object-art-phase3-0-f/art/frost.js"></script>
<script defer src="lab/object-art-phase3-0-f/art/craft.js"></script>
<script defer src="lab/object-art-phase3-0-f/art/glow.js"></script>
<script defer src="lab/object-art-phase3-0-f/art/state.js"></script>
<script defer src="lab/object-art-phase3-0-f/art/catalog.js"></script>
<script defer src="lab/object-art-phase3-0-f/art/reach.js"></script>
<script defer src="lab/object-art-phase3-0-g/art/join.js"></script>
<script defer src="lab/object-art-phase3-0-h/art/link.js"></script>
<script defer src="lab/object-art-phase3-0-h/art/tables.js"></script>
```

</details>

## 3. `js/objects.js` の変更

| | 今 | 変えたあと | 変えないとき |
|---|---|---|---|
| 1 | 古木を、普通の木で代用 | 古木の絵を使う | 今の木のまま |
| 2 | 付帯は `pale` だけ | ふた・大きさの段も渡す | 宝箱が開かず、生地がふくらまない |
| 3 | 松明とヒカリダケが同じ絵 | 個体ごとの番号を渡す | 同じ絵が並ぶ |
| 4 | フクロウの位置 | うろの中 | 幹の前に浮く |

```js
// 1. もと
// const type=e=>e.kind==='bigtree'?'tree':e.kind;
const type=e=>e.kind;

// 2. もと
// const r=A.resolve(k,e.s,{pale:!!e.lost?.length});
const r=A.resolve(k,e.s,{pale:!!e.lost?.length,open:!!e.open,grown:e.size-e.size0,size:e.size});

// 3. もと
// const k=type(e),seed=e.seed||({broom:2,ladder:2}[k]||1);
const k=type(e),seed=e.seed||({broom:2,ladder:2,tor2:2,tor3:3,tor4:4,mr2:2}[e.id]||{broom:2,ladder:2}[k]||1);

// 4. もと
// owl:[1035,332],bigtree:[1045,489,.9]
owl:[1017,360],bigtree:[1045,489,.9]
```

ほかの行（`draw`・`mask`・`candidates`・座標表）はそのままで動きます。

### 置き場所の提案（なくても動く）

| 物 | 今 | 提案 | 理由 |
|---|---|---|---|
| 大温室のじょうろ `can` | `[737,625]` | `[722,625]` | 注ぎ口が、チューリップの鉢に少し重なる。今の絵でも同じ |
| 谷の石の柱 `gpillar` | 指定なし（1.61倍） | 気になる場合は倍率だけ1.3へ | 人の約1.1倍の高さで、言葉を失った綿の姿が特に目立つ。橋を支える場面の見え方と合わせて決めてください |

## 4. 登録ID対応表

種類の名前（`e.kind`）は、本編の登録とすべて同じです。個体の名前（`e.id`）が種類と違うものだけ、番号と合わせて書きます。

| 個体 | 種類 | 場所 | 番号 |
|---|---|---|---:|
| `fbox` | `box` | 森 | 1 |
| `scr` | `scroll` | しずかな書庫 | 1 |
| `tor1`・`tor2`・`tor3`・`tor4` | `torch` | しずかな書庫 | 1・2・3・4 |
| `mr1`・`mr2` | `mushroom` | 森 | 1・2 |
| `gpillar`・`rpil` | `pillar` | 谷・しずかな書庫 | 1 |

ほかの物は番号1です。同じ値を `A.WHERE`・`A.WHERE_ID` から取れます。全58件は [CATALOG.md](CATALOG.md) にあります。

## 5. 呼び出し方

```js
const A = ObjectArt;
A.bank.enter(場面のID);   // 場面が変わったとき1回。古い場面の画像を捨てる
A.bank.tick();            // 毎コマの最初に1回

const r = A.resolve(e.kind, e.s, { pale, open, grown, size });   // 旗から姿を決める
const o = { state: r.state, up: r.up, role: 'target', lod: 2, mag: 1.46 ** 段, dark, small };
A.paint(c, e.kind, 番号, o);                 // 本体（保存した画像を貼る）
A.live(c, e.kind, 番号, { ...o, t });        // 動く所
// r.rest … 共通演出が描く旗　r.veil … 色の重ね塗りに使う旗
```

| 関数 | はたらき |
|---|---|
| `A.resolve(種類, 旗, 付帯)` | `{state, up, rest, veil}`。`state` は `ice+hurt` のように `+` でつながる。完全一致で比べず `split('+').includes('ice')` で調べる |
| `A.paint`・`A.live` | 本体と動く所。どちらも素材の座標（足もとが原点） |
| `A.lights(種類, 番号, o)` | 光の位置・半径・色・強さ・足もとの光。`A.glow` はそれを仮に描く |
| `A.scaleOf(種類, 背丈, 持つか)` | 推奨倍率。背丈265が145% |
| `A.body`・`A.reach`・`A.reaching` | 選ぶ形。[PICKING_SPEC.md](PICKING_SPEC.md) |
| `A.anchors(種類, 番号, o)`・`A.CONTACT` | 取っ手・注ぎ口・巣などの点と、体がふれる所 |
| `A.blend(c, 種類, 番号, 前, 後, 0〜1)` | 凍る・解ける・光が消える途中。割れる・咲くは、命中の光で切り替える |
| **`A.warm(一覧, 倍率)`** | 新しい関数。次の姿を先に作る（7節） |
| `A.bank.clear()`・`A.reach.clear()`・`A.studio.clear()` | 画像・輪郭・作業の紙を全部捨てる |

個体差は番号で選びます。大型植物は寸法も変えられます（[SCALE_AND_CONTACT.md](SCALE_AND_CONTACT.md) の4節）。

## 6. 素材で描いた物と、本編で足す物

| 場面 | 素材が描く | **本編で足す** | **重ねないでほしい物** |
|---|---|---|---|
| 火 | 焼けた色、松明の火 | 炎、火の粉、まわりの照明 | 松明への共通の炎（`rest.fire` は残らない） |
| 水 | ぬれた色、照り、立ち上がる草 | 命中の水しぶき、しずく | — |
| 凍結 | 霜、つらら、足もとの結晶、凍った水面 | 着弾の冷気 | 残り続ける結晶、氷塊（「動けない」の合図だけに使う） |
| 石化 | 石の色と粒 | 広がる途中 | 灰色の重ね塗り（`veil` に残らない） |
| 割れ | 割れ目、断面、足もとの破片 | 飛び散る破片、音 | 共通のひびの線（`rest.hurt` は残らない） |
| 発光 | 黄色い縁、`A.lights` | 光の星、画面の照らし | — |
| 花・芽 | 26件のうち植物と、種のふくろ、石碑、石の柱 | 芽ぶく粒 | 共通の花とつる（`rest` に残らない） |
| 浮遊 | 根や、びんから抜けた羽 | 輪、影、上下のゆれ | — |
| 影だけ | — | 今の `ghost` のまま | — |

今の `drawEnt` は `rest` を見ているので、上の「重ねない」はそのままで守られます。[STATE_SPEC.md](STATE_SPEC.md) に、物ごとの表があります。

### 前景・背景・影

- 26件とも、前と奥に分けずに1枚で描けます。古木とフクロウは、今の並び順（古木が先）のままで、フクロウがうろに入ります
- **いばらの壁**：開いたあと、まん中の人の幅の道を通れます。左右の茎の先は x ±118 より外へ出るので、背景の茂みを重ねると道いっぱいにつながって見えます
- **接地の暗がり**だけを素材が描きます。長く倒れる影は本編の担当です。松明は壁の物なので、影を付けません（今の `noShadow` のまま）
- **松明の金具**は (0, -22) です。背景の柱の飾りに合わせて `tor1`〜`tor4` を置けます

## 7. 画像の保存と、大型の物

- 画像は種類・番号・姿・大きさごとに1枚ずつ保存します。上限は45.8MB で、いま画面で使っている画像は捨てません。26種で10種類の状態を続けて変えても29.3MB でした
- 今の `begin()` の `A.bank.enter` と `A.bank.tick` のままで動きます
- **いばらの壁と古木**は、初めて描く1回だけ、この計算機で14〜57ms かかります。気になる場合は、言葉が飛んでいる間に先に作ってください

```js
// 詠唱を始めたとき：なりうる姿を並べる。o は draw と同じ物、k は 画面の倍率 × 素材の倍率
const next = [['hedge', 1, { ...o, state: 'ice' }], ['hedge', 1, { ...o, state: 'burnt' }]];
// 毎コマ1回：1枚だけ作る。残りがあれば true
if (next.length && !A.warm(next, k)) next.length = 0;
```

倍率は0.25きざみに丸めて保存するので、`k` は正確でなくても、同じきざみに入れば使い回されます。測った値は [TECHNICAL_NOTES.md](TECHNICAL_NOTES.md) にあります。

## 8. 背景に使える共通素材

`A.paint(c, 'bgGrass', 番号, {})` のように、同じ関数で描けます。選べる物の一覧（`A.SCALE`）には入らないので、選択の邪魔をしません。

![背景用の共通素材](docs/images/parts.webp)

種類と範囲は [CATALOG.md](CATALOG.md) の5節です。日よけの幅と布の色、旗の長さは `A.parts.scenery.preset` で変えられます。

## 9. 確認票への答え

[docs/phase4/INTEGRATION.md](../../docs/phase4/INTEGRATION.md) の項目のうち、素材側で答えられるものです。

| 確認票の項目 | 答え |
|---|---|
| 登録順と縮尺 | 2節の順番。倍率は `A.scaleOf(種類, 265)` で、26件とも人物の体の位置から決めました |
| 体の幅・接地・命中・握る点・選択面の座標系 | すべて素材の座標（足もとが原点）で同じです |
| `rest` だけ共通効果、`veil` だけ着色 | 26件とも守っています。素材が描いた旗は両方から抜けます |
| 金属・石・葉の霜に、着弾後の結晶を二重に残さない | 素材が `ice` を引き受けます |
| 場面リセットでキャッシュが残らないか | `A.bank.enter` で上限の半分まで捨て、`A.bank.clear()` で0になることを確かめました |
| 研究室への直接参照を、版を固定したモジュールに | `kit/objects.js` が使えます |
| 従来の絵を使っている例（金床・じょうろ・いばら・箱など） | 26件に含まれるものは、すべて差し替わります。炉・噴水・池・風車・暖炉・川・橋は Astra の担当のままです |

## 10. 未解決の課題

| 課題 | 決める人 |
|---|---|
| 26件の絵を採用するか | 人間・Dots |
| 羽ペンを選べる物として置くか。いまの本編には置き場所が無い | 人間・Astra |
| 谷の石の柱の大きさ、じょうろの位置（3節） | Astra |
| 机の上の料理を、皿ごと持ち上げる動作を作るか。作る場合の点と傾きは [SCALE_AND_CONTACT.md](SCALE_AND_CONTACT.md) の3節 | Astra |
| 橋のかけら（`slab`）の担当。形と材質を Opus にする提案を 3.0-A から続けている | 人間 |
| 実機・タッチ・Edge 以外での動作 | Astra・人間 |
