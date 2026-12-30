# Phase 5.3-B への受け渡し　冬の画室

制作資料。第二章の場面差分を含む。[原画台帳](CATALOG.md)には種類・絵の ID・寸法・動作 ID と公開画室へのリンクがある。人物は[顔と関節](people/README.md)、生き物は[動作と支点](creatures/ART.md)、地図と装備は[位置と重ね方](atlas/ART.md)も参照。

## 読み込みと境界

- 基準は第一章 `8216b17` の [描画順](../../index.html)、[人物配置](../../js/cast.js)、[背景層](../../js/plates.js)、[魔法書](../../js/inventory.js)、[地図](../../js/map-art.js)。[画室の HTML](index.html) に実際の依存順がある。旧人物の `js/chars.js` は読んでいない。
- 本編側では第一章の依存がそろった後に、必要な原画だけを [画室の末尾](index.html) の順で読める。`base.js` は画室だけの下準備。`studio.js`、HTML、CSS、検査コードも本編に持ち込まない。現行コードの登録表への追記・保存処理はしていない。
- 共通の入口は `list` と `draw(ctx,id,秒,動作ID,オプション)`。絵ごとの `actions` と `labels` を調べる。`tsurara` のように同じ ID を別の種類でも使うので、呼び出す原画群を区別する。描画に使う秒は進行側から渡す。時刻固定で一時停止できる。
- 全体は 1600×900。背景と地図とアイコンは左上、人物と生き物は足裏中央が原点。会話のカメラも同じ全身原画を拡縮する。会話用の別の頭身はない。描画後の変換やクリップを残さない。奥から背景、環境物の奥、人物と選択対象、前景、文字の順に分ける。屋外の雪だけを最前層へ回す例を示す。

```js
// あらかじめ部屋を開く時に一度だけ準備する。
await WinterGrounds.prepare('court','lit');

// 場面側の時刻を渡す。原画にはセーブやイベントの判定がない。
WinterGrounds.draw(ctx,'court',t,'lit',{snow:false});
ctx.save();
ctx.translate(430,580);
WinterPeople.draw(ctx,'fin',t,'idle',{indoor:false});
ctx.restore();
NorthPaint.flakes(ctx,t,true);
```

### 背景の作り方

`grounds/palette.js → tower.js → north.js → season.js → index.js`。第一章の屋外・屋内を流用する冬景色は Canvas 原画で再現し、植生・建築・ガラスの画素処理を含む15面は C′ の WebP にしておく。URL は `grounds/index.js` を基準に解決する。`prepare` 後は `draw` を呼ぶ。WebP を読めない場合や直接 `draw` を呼んだ時には原画から作る。直近三面の上限は RGBA 換算 17,280,000 B。部屋を離れて不要なら `WinterGrounds.clear()`。湖・家・寮・塔の静止層は入室時に必要な一枚だけを作る。`bake` は表示キャッシュに触れない原画出力用。建物と足元に動的な環境物を重ねる前の静止層で、操作対象の当たり判定は持たない。

`WinterGrounds.party` は並行制作中の `lab/content-phase5-3-a1/data/places.js` にあるフィンの立ち位置、`marks` は原画の調整に使った主な足元。配置ガイドは y=55〜684 と、対象の中心下端を示す。全対象や同時に出る組合せを表すものではない。建築を焼いた背景に第一章の建物・机を再度重ねない。谷は第一章 `lands` の橋頭を含むため、統合側で可動橋頭を描く場合は同等の描画条件で静止層を再出力する。

| 原画 | 場所・状態 | 配置方針 |
|---|---|---|
| A | `tw1` `tw2` | 高い棚 y=234、下段は一層 y=472 と二層 y=474。上段六点、下段八点またはびん五本と明かりの足元。中身は置かない |
| B | `tw3` `landing` | 鐘の脚は (520,500) から (1250,262)。踊り場は同じ階段の上を 1.45 倍。`dawn` は朝日の麦畑 |
| C | `tw4` | `dark / lit`。模型の家は二列、中央の炎 (805,548)、水盤 (1330,610)。床の寄木と踊り場の窓に同じ二筆の麦畑 |
| D | `tw5` `tw6` | 同一の窓と床。卓 (800,590)、いす y=462〜640、暖炉 (1240,470)。五層の `storm` は迷う二灯、`road` は街灯がついた遠景 |
| E | `tw7` | `night / mirror / dawn / morning`。鏡 (800,560)、人 (1080,560)、灯り (1190,470)。夜明けの都は遠景の輪郭まで |
| 湖 | `lake` | `morning / reflection` はともに朝。穴 (1240,600) と小舟 (760,610)。氷に一塔が映る長さは場面側で指定 |
| 家 | `home` | `evening / morning`。戸口は村。炉 (1120,480)、柱 (300,500)、時計 (640,330) の背後に壁を残す |
| 季節 | `dorm` | `autumn / bare / first`。光、落ち葉、枝、曇り、初雪。同じ窓と枝を同一画角で用意。映像・章題・声・切替時間は含めない |
| 屋外 | `court / town / village / hill / forest / gorge` | `day` が冬の昼。中庭の `night / lit` は夜の消灯と点灯。町の `festival / after` は市と翌朝。`original` は第一章比較 |
| 窓 | `class / hall / library / greenhouse / lounge` | `day` が冬。第一章 `original` の窓の範囲だけを描き替える。温室の葉や金具を窓の手前に残す |

## 台本との照合と配置の注意

並行作業中の A-1 `things.js`、`places.js`、`tags.js`、`act1〜7.js` の写しを読んだ。依存関係や呼び出しは追加していない。以下は画室での組み合わせ例で、イベントの実装ではない。

| 場面の目印 | 絵・状態 |
|---|---|
| `winterdorm / door_night` | `dorm` の三差分、`court` の `lit` |
| `oke_found / bells4 / village_lit / field_gold` | `pupilB.wake`、`tw3.idle`、`tw4.lit`、`landing.dawn` |
| `blizzard / town_lights / market` | `tw5.storm`、`region.town` と `tw5.road`、`town.festival` |
| `maren_run / room6 / nils_tag` | `maren.run`、`tw6.idle`、`nils.name`。大きく笑う差分は `beam` |
| `tower7 / mirror3 / shadow_face / mirage` | `tw7.night` から `mirror`。`kagami` の記憶、`kagebito.breath`。窓を `dawn` から `morning` へ |
| `compass_off / slide / home_night` | `region.lake`、`lake.morning` と `glide`、`home.evening` |
| `towermap / mapwindow` | `tower` の `visited` と `region` の `returned`。第一章クリア直後の七本目は `seventh` |

- 三人は屋外で外套、室内で制服という画室の見本。場面に合わせ `indoor` を渡せる。台本上の表情と原画の対応は[人物記録](people/README.md)を参照。影のひとは `breath` でのみ顔を見せる。ペッテルの兄は設計どおり手紙だけ。
- 立ち位置はフィンが基準。第一章のロッタ (−128,−38)、ニルス (−250,+12) を保つと、原案の四層でニルスの中心が x=30 に来る。画室は横間隔 `d=min(125,(x−83)/2)` とし、ロッタを `x−d−3`、ニルスを `x−2d` に置いた。体格や原画は変えない。全員の動作範囲を保証する値ではない。会話・詠唱開始前に位置を確認する。
- `j3` の冬至の町ではマーレン (350,560) とロッタ (323,565)、ペッテル (1180,560) とグレタ (1190,580) が重なる。前後で見せる人を絞るか、再会の際だけ左右に立ち分ける。湖の `hidekids` を (980,560) に置くと手つなぎ中の六人で穴やヘーゲルが隠れる。滑る時は奥の列へ分ける。`who` の論理幅と見た目の幅を区別する。
- 子ネコは `kitten1 / kitten2 / kitten3`、または `kitten` に `look:1〜3`。名はコケ、コイシ、コショウ。`snowUsagi` は冬毛。`mirrorFin / mirrorLotta / mirrorNils` は絵の段階で反転済み。`yubikiri` で両手を描く際の二重反転を避ける。
- `growth.js` の `gear` 9件と `items` 4件はそのまま `WinterIcons` に渡せる。`sides.js` の手紙は `broletter`、本は `winterbook` と `m_book` の両方を受ける。地図は 1000×520、アイコンは 128 角。湖の札 (150,210)、絵の範囲 (150,170,210,120) を並行班とそろえた。塔と大広間、温室と湖の境界で絵の矩形が一部重なる。札を優先し、絵は見えている部分で切り分ける。
- [長編地図案](../../story/08_MAP_DESIGN.md)の都と、[第二章の場所](../../story/chapters/ch02/PLACES.md)の「朝だけ一塔」の読み分けは、湖に一本、七層の海に都とした。窓の寄木の形、外套の刺繍、見えた顔の細部は本工程の提案。設定資料の確定事項は変更していない。

## 統合前の照合

並行班の原画やデータがそろった段階で、装備・戦闘の ID、クリック範囲、席や鐘の接地、遠景に対する文字色、重なりの順を実際の場面で照合する。第一章では [DEC-126](../../story/07_DECISIONS.md#dec-126) に従いクリア後の絵地図にだけ `WinterMaps.seventh` を差し込む。現在の公開版には反映していない。
