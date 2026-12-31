# 冬の人物原画と統合時の配置

[制作室](../) ・ [人物の設計](../../../story/chapters/ch02/ASSETS.md) ・ [第一章の動作](../../character-motion-phase2-10/CHARACTER_MOTION_GUIDE.md)

人物は 16 項目、延べ 154 動作・表情。六人の集合表示と単体表示を含む。原本は [index.js](index.js)。読み込み順は [制作室の HTML](../index.html) に合わせ、第一章の Uniform、Folio、Atlas、Motion、FamilyAct、js/cast.js を読み込んだ後に置く。本編の原画・動作表に追加登録する処理、進行・保存・音の処理は持たない。

## 接続方法

```js
const id = 'nils';
const art = WinterPeople.list.find(a => a.id === id);
ctx.save();
ctx.translate(740, 715); // 1600×900 上の足元
const k = targetHeight / art.h;
ctx.scale(facingLeft ? -k : k, k);
WinterPeople.draw(ctx, id, seconds, 'name', {indoor: true});
ctx.restore();
```

- 時刻は秒、全動作 6 秒で一周。制作室では繰り返し表示する。場面で一度だけ見せる時は必要な時刻で止め、次の姿に切り替える。
- 足裏中央を原点として上に立つ。足元影を描かない。探索も会話も同じ関節、同じ原画を使い、会話では全体を拡大して画角を決める。
- `list` の `w,h` は原寸配置用の目安。動作確認やレイヤー確保には `frame` を使う。左端は `-frame.w/2`、上端は `-frame.h`、高さは `frame.h+frame.bottom`。余白込みの外接枠を選択判定に流用すると、杖や袖の移動先まで選べてしまう。
- 三人のみ `indoor:true` で第一章の制服、`gear:false` で手ぶらになる。通常は冬外套、装備あり。杖・槌・月の本、顔・髪・脚と装備の接点は第一章の可動原画を使う。月の本を開く時の専用の支え手にも、同じ肘と手首を基準に冬の袖口を重ねる。
- 画面上の役名は「影のひと」。`kagebito` の `lamp` は金の輪郭のみ、`breath` は約 1.93～3.86 秒だけ顔が見える。初見を保つため通常の表示には `idle` を使う。影の中の顔は銀髪で小柄という設定から考えた本工程の案。
- `pupilB` の `ink` は袖をまくった腕に手書きの三文字、`fade` は同じ腕の字が薄れる動作、`blank` は消えた後。人物を左右反転しても字形だけは正立する。`odile` は七本の髪飾りを追加した後の見た目。追加前は第一章の校長をそのまま使う。
- `hidekids` は六人一組。手をつなぐ `link` の足元間隔は 159.5。人数に合わせて群れを組む時は `hide1`～`hide6` に同一時刻を渡す。組の通し番号は制作室の区別用で、画面に一人ずつの名前は出さない。滑走の位置移動、隠れる場所との前後関係は配置側で決める。

## 寸法・動作

第一章の `js/cast.js` は生徒と大人を基準高 265 に対する比率で描く。並行制作中の `lab/content-phase5-3-a1/data/things.js` を照合し、人物のキーは同じものを使った。そちらの `who` は論理幅 84、原画には別に授業・探索用の描画高を持たせている。統合時に `who` の高さへ合わせる場合は上記の `targetHeight` で調整する。相手役と並べて全員の尺度をそろえる。六人組の論理幅と集合表示の幅は特に差が大きい。

| ID | 原寸 w×h | A1 の who 高 | 動作 ID |
|---|---:|---:|---|
| fin | 201×265 | 既存 | idle listen glide look walk run talk think wow joy worry ready chant cast fail float hit blank brave calm happy smile |
| lotta | 185×258 | 既存 | idle glide walk talk joy laugh think angry wow ready raise cast float land hit blank brave calm happy pout sad worry |
| nils | 166×272 | 既存 | idle name beam reach glide walk talk think tired wow smile carry hug open read page close cast float hit brave calm shy sleepy worry |
| kagebito | 160×268 | 214 | idle listen lamp breath calm smile sad worry |
| einar | 219×309 | 246 | idle hands regret worry nod talk smile calm shy blank |
| greta | 179×283 | 218 | idle cry greet talk smile normal happy laugh worry |
| maren | 177×288 | 222 | idle run greet worry talk smile normal cry wow |
| pupilB | 107×268 | 既存 | idle sleep wake awake talk ink fade blank sleepy happy think |
| odile | 159×297 | 既存 | idle survey talk recount smile speech normal calm sad think |
| hidekids | 972×252 | 176 | idle peek skate link |
| hide1～hide6 | 各180×252 | 単体確認用 | idle peek skate link |

### 並行制作の台本との対応

`lab/content-phase5-3-a1/data/act1.js`～`act7.js` の台詞行で上記の個人 9 人を照合し、人物 ID と表情 ID の組み合わせ 52 通りに対応。今回 38 項目を加えた。発話文の指定をそのまま動作 ID に渡せる。中盤のポーズを確認するには、例えば時刻を 3.45 秒にする。

| 人物 | 描画時の使い分け |
|---|---|
| 三人 | 第一章の標準動作にある表情はその動作を使い、残りは同じ表情原画を待機姿勢で補間する。ニルスの `smile` は静かな微笑み、`beam` はこぼれる笑顔。 |
| 影のひと | `calm smile sad worry` は顔を見せず、身の傾きと指先の高さで演じ分ける。灯りの前にいない場面は `{lamp:false}` で金の輪郭を消す。鏡の光の瞬間だけ `breath` を使う。 |
| エイナル | `calm` は伏し目、`shy` は頬を赤らめ視線を外す。`blank` は目を丸くして言葉を止める。 |
| グレタ | `normal happy laugh worry` を加え、声を上げて笑う `laugh` と、うれし涙の `cry` を分けた。 |
| マーレン | `cry` は涙を浮かべ、一度目を閉じてから息をつく。`wow` で驚き、`normal` で穏やかな会話へ移る。 |
| オーケ | `sleepy` の半覚醒、`think` の頬に手をやる姿、`happy` のにっこり笑った目を追加。`blank` は起きた目と字の消えた腕を合わせる。 |
| 校長 | `normal calm sad think` は第一章の FamilyAct の目、眉、口を使う。髪飾りの入手前は本編の校長を表示する。 |

### 場面の演技

| 人 | 主な見せどころ |
|---|---|
| ニルス | `beam` は照れた目から笑顔へ。`name` は本を胸に抱き直しながら二息で名のる。戦闘効果を発生させる処理は含まない。 |
| エイナル | フィンと同じ緑の瞳、大きく節のある手、革前掛け。`hands` は画面右側へ手を差し出す。`regret` は胸に手を当てる。 |
| グレタ | ティルダの銅色のくせ毛と家族のそばかす。`cry` は笑って目を細めたあとに涙を浮かべる。 |
| マーレン | そりの紺の外套と編み込みの手袋。`run` は駆け寄る足取りから 2.25 秒で止まり、両手を開く。その場で足踏みする原画なので、歩行経路は場面側で渡す。 |

## 作画検証

専用の一時プロファイルの Edge を Playwright から起動。ローカル配信した制作室と同じ原画群を読み、独立した Canvas に全身、手元、顔の拡大と連結した六人を出して確認した。原寸の最大 4.2 倍で髪や顔も見比べた。オーケの重複した眉、子どもの三つ編みの切れ、マーレンの腰からの脚のはみ出し、袖の硬さ、本を支える袖口を修正。校長の六本と七本は拡大画で数えた。

`node --check lab/visual-phase5-3-a2/people/index.js` を実行。描画範囲は各 ID ごとに左右・上下 40 前後の余白を足した透明 Canvas を作り、全動作を `0, 0.125, …, 5.875` 秒の 48 点で描き重ね、`getImageData` のアルファが 0 より大きい領域を測った。当初の 116 動作で計 5,568 回を描画。台本の照合後は 154 動作・表情で計 7,392 回を再描画した。全員が `frame` 内に収まった。ニルスの袖口、オーケの文字の反転を調整した後で両者の当時の全動作を正向き・反転の両方で再測定し、ニルスの制服姿も重ねた。オーケの左端は反転を含めると −51 まで広がり、確保した幅 112 に収まった。

| ID | 左端～右端 | 上方向の最大 | 足元より下 |
|---|---:|---:|---:|
| fin | −128～77 | 325 | 0 |
| lotta | −116～69 | 319 | 0 |
| nils | −75～74 | 330 | 0 |
| kagebito | −83～79 | 271 | 1 |
| einar | −68～125 | 312 | 0 |
| greta | −78～81 | 279 | 0 |
| maren | −78～81 | 288 | 0 |
| pupilB | −44～50 | 264 | 0 |
| odile | −93～92 | 294 | 0 |
| hidekids | −484～483 | 250 | 0 |
| hide1～6 の合計範囲 | −86～85 | 250 | 0 |

実際の授業・会話とのタイミング、名のりの勇気や家族の再会が伝わるか、影の顔が見える長さ、携帯端末での小さな髪飾りの読みやすさは人による確認が必要。ここでの検証は原画と動作のテストで、本編のイベントや実機の動作は対象に含めていない。

### 影のひとの後ろ髪

画面左の毛束が頭から離れて見えるとの指摘を受け、根元の折り返しをなくし、後頭部から毛先へ輪郭をつなぎ直した。Edge で全8動作を左右両向き、各48時点（0〜5.875秒を0.125秒刻み）で比較。500×620 の透明画布に足元 (250,580)、倍率2で描き、y=83〜192 を毛束側の端から中央まで走査した。途中で背景が抜ける標本は修正前（`bd21d84`）の768件から0件になった。灯りの金線と顔が見える瞬間も拡大して確認した。
