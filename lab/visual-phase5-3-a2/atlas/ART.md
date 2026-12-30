# 第二章　絵地図・小さな挿絵の原画

画室用。物語の先の景色を含む。基準は [PLACES の地図記録](../../../story/chapters/ch02/PLACES.md#mapmarks)、[MAP-022](../../../story/08_MAP_DESIGN.md#map-022)、[DEC-126](../../../story/07_DECISIONS.md#dec-126)、[装備と鍛冶](../../../story/chapters/ch02/BATTLE.md)、[寄り道](../../../story/chapters/ch02/SIDE.md)。

## 5.3-B への受け渡し

- 数式 `HV.hash / HV.clamp`、`js/pen.js`、`js/map-art.js → map-campus.js → map-country.js → map-gorge.js` を先に置く。`Uniform` と `Uniform.staffIcon` は第一章と同じ `lab/character-art-phase2/{motion,uniform,arms}.js` を使う。
- その後 `atlas/terrain.js → region.js → tower.js → icons.js → index.js` の順。`terrain.js` は第一章の地図表示関数が内包していた地形・道・方位・枠だけを 8216b17 から独立させた。校舎、峡谷、町と村、風車、樹木は現行の描画関数を使う。冬の色は一時的な描画先だけで置き換える。保存値や本編の描画関数には書き込まない。
- `WinterMaps` と `WinterIcons` はそれぞれ `list` に全 ID と日本語名、寸法、表示差分を持つ。`draw(ctx,id,t,action,options)` は左上原点、時間は秒。既定は `idle`。静止時は t を固定する。原画の見本状態は進行条件として扱わない。
- `WinterMaps.clear()` で静止層を破棄できる。`bytes()` は静止層の幅×高さ×4 の和。再描画が多い地形・空・塔の外皮に限り等倍または二倍で二面まで保持する。町・窓・人物の現在地を変えても地形を再生成しない。原画は Canvas 2D のみ。
- 既存の地図に挿し込む場合は `nameplates:false` で札を分離して描く。画室の札は画面上の位置を確認する見本。選択、移動、唱える操作、解放判定は今回の範囲外。地図を縮めるときは文字の大きさと操作域を個別に確保する。

## 地図三枚　1000 × 520

| ID | 差分 | 内容 |
|---|---|---|
| `region` | `idle / plain / campus / night` | 冬、札なし、学院のみ、夜の学院と塔。昼の塔は線が淡く、雪の帽子は旧来の屋根だけ。川の東は麦のまま |
| 同上 | `blackout / town / lit` | 冬至の街道、町の応答、灯った後。二つの灯りが町へ向かう |
| 同上 | `village / rest / court / library / hill / forest` | 時計の進みと休み、湯気とすずめ、静まる辞典、霜と風車、寝返りと羽根 |
| 同上 | `return / morrow / lake / end` | 返り先の窓、雪で埋まる街道、移った羅針盤、章末の学院 |
| `tower` | `idle / tw1〜tw7 / landing / plain` | 七層の断面。窓と札は訪れた層にだけ出す。六層を見つけるまでは壁のまま。最上層は夜と夜明けを比較できる |
| `seventh` | `idle / before` | 第一章の秋。七本目の有無だけを比較。ほかのふしぎと羅針盤を残す |

`WinterMaps.places` の値は「名前、札中心 x,y、絵の中心 x,y、幅、高さ」。第一章の十三地点は `js/places.js` の座標。名の塔の解放時だけ大広間の札を (397,147) に寄せ、名の塔は (513,147)。塔の絵は (455,48) の 36 × 60 内に置いた。大広間と重なる部分では札か塔の絵を優先する。第一章の結末で呼ぶ原画は `WinterMaps.seventh(ctx)`。中央の星の代わりに建物を描いた後、枠を重ねる。

湖は `lab/content-phase5-3-a1/data/places.js` と同じ札 (150,210)、絵 (150,170) の 210 × 120。湖面は旧来の木立に収まる西側、東端の余白に札がかかる。羅針盤は (92,190) から東端 (952,303) へ縮小。湖の絵の東端は温室の領域と重なるため、押す範囲の判定は札、実際の湖面、温室の順に切り分ける。家の札は増やしていない。

`region` の見本は `options` で上書きできる。`open` は札 ID の配列、`current / goal` は各一つ。`night / lake / lamps / end / drifts / travellers` は真偽値。`returned` は返した落としものの ID 配列、`windows` が窓座標を持つ。`call` は上表の遠よび差分名。`town` の見本は反復するため、実際の点灯後は `lamps:true` へ切り替える。名のない間の応答は描いていない。

`tower` の層中心は x=366、札の中心は約703。`WinterMaps.rooms` に名前と y 座標 (443 / 388 / 333 / 278 / 223 / 161 / 99) を下から収録した。`landing` は四層と五層の間の踊り場で、絵 (219,250) の 62 × 66、札 (105,250)。`visited` は訪れた場所 ID の配列。`landing / dawn` は真偽値、`current / goal` は現在地と目的地。四層の模型は九軒と、東の麦畑を縮めた形。背景の操作対象には使わない。

## 挿絵 38 種　128 × 128

中心 (64,64)。`frame:false` で丸枠を外す。第一章の魔法書の金枠を用い、小画面では余白を確保する。`idle` 以外の差分は杖の `forge1 / forge2`、びんの `open`。札のない小びんに開封差分はない。

| 区分 | ID と絵 |
|---|---|
| 既存の杖 | `mebae` 見習い、`kashi` 樫、`hiuchi` 火打ち、`kazakiri` 風切り、`inazuma` いかずちの枝、`kage` 影ぼうし |
| 新しい杖 | `tsurara` つらら、`mizukagami` 水かがみ |
| 服 | `hofu` 帆布の上着、`yukiwatari` 雪わたりのコート |
| おまもり | `suzu` 猫の鈴、`rousoku` 冬至のろうそく、`yukidama` とけない雪玉、`uroko` みなぞこの うろこ |
| 道具 | `toji` 冬至パン、`ringo` 焼きリンゴ、`cookie` しょうがクッキー、`hoshi` 星鉄 |
| 落としもの | `lostsock` くつ下、`lostglove` 手袋、`lostcrown` 紙と針金の七本の塔、`lostflute` 木の笛、`lostlens` 片眼鏡、`losthammer` 金づち、`lostreel` 糸まき、`lostspoon` 花のスプーン |
| 小びん | `vialrow` 前髪のしるし、`vialbread` 粉、`vialseven` 塔の印、`vialsea` 潮、`vialhush` 札なし |
| うつりもの | `m_star` 小さな星、`m_cock` 風見どり、`m_bread` かごいっぱいのパン、`m_book` 冬至の席のしたく、`iceboat` 小舟 |
| その他 | `broletter` 手紙、`feather` フクロウの羽根 |

`WinterIcons.staff(ctx,id,level)` は二本の新しい杖の原寸画。現行の道具座標に合わせ、握り (0,0)、先端の支点 (0,125)。`WinterIcons.forge(ctx,level,apprentice)` は同じ座標に星鉄の帯と見習いの若葉を重ねる。`level` は 0〜2。小びんや落としものは A-1 の `things.js`、うつりものは `places.js` の実体 ID と照合。帆布は `act5.js` の `@give hofu` に合わせた。`sides.js` の報酬 `suzu / rousoku / yukidama / toji / ringo / cookie / hoshi`、手紙 `broletter` と照合。`winterbook` は `m_book` の絵を使用。続いて `growth.js` の装備9件と道具4件を照合した。13件すべて同じ ID で呼べる。

## 検証記録

Playwright 専用の Edge 159.0.4402.78、Windows で確認。地図 29 状態を 1000 × 520、2000 × 1040 で、挿絵 58 状態を 128 角と 64 角で描いた。全 174 回で transform の漏れなし。`getImageData` で外周四辺を走査し、地図には透過、アイコンには着色がないことを確認した。初回に小さい金枠の下端が最外周に触れたので、縮小時だけ全体を 97% にして再検査。噴水の水柱、背景の継ぎ目、屋根の雪と湖の札の位置も画像を見て調整した。

全状態確認後にキャッシュを空にして、等倍で `idle` を 31 回、`t=i/30` で描画。最初の一回と残り 30 回の中央値は地域 41.0 / 0.4 ms、断面 4.0 / 0.8 ms、秋 23.8 / 0.1 ms、水かがみの杖は計時分解能未満 / 0.1 ms。描画命令を送る時間。GPU の完了・画面合成・通信を含まない。別試行で起動直後にソフトウェア描画と全画素の読戻しまでを含めた冬図の初回は 635 ms。初めて地図を開く直前に一度静止層を用意する余地がある。

地図の二倍二面は RGBA 換算 16,640,000 バイト、`clear()` 後は保持面ゼロ。描画 JS 五本の試写時は合計 58,608 バイト（帆布の ID 変更前、非圧縮）。地図の単独検査は PC の Edge。iPad 実機のメモリ・タッチ判定、小さな変化に気づけるか、未発見の壁をどう読むかは未評価。
