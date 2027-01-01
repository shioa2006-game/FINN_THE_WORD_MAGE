# ショートムービーの台帳と手引き

[制作室](../README.md) ・ [制作ガイド](GUIDE.md) ・ [通常ムービーの接続](INTEGRATION.md)

会話やイベントの中で流れる短い動きと挿絵を、ゲームを進めずに一つずつ確かめるための台帳。第一章18作品、第二章77作品。

絵も台詞も制作室には写していない。試写の舞台は本編の `index.html` が並べたスクリプトをそのまま読み、場面を試写用の記録で作り、本編の台本を流して、始まりの合図が来たところを0秒にする。本編の原画や台本を直せば、次に映した時から直った姿になる。

## 確かめかた

リポジトリの直下で配信を始め、[ショートムービーの一覧](http://127.0.0.1:8000/lab/cinematics/shorts.html)を開く。

```powershell
python -m http.server 8000 --bind 127.0.0.1
```

一つの作品だけを開くときは `shorts.html?id=<管理ID>`。例：`http://127.0.0.1:8000/lab/cinematics/shorts.html?id=2-j2-cheek`

| URLの項目 | 意味 |
|---|---|
| `id` | 管理ID |
| `t` | 秒。指定するとその時刻で止めて開く |
| `mode` | `art`＝挿絵単独、`play`＝本編相当 |
| `size` | 本編相当の画面。`1600x900`・`1366x768`・`1024x768`・`844x390` |
| `play`・`loop`・`speed`・`view` | `1` で再生・くりかえし・鑑賞モード。速さは `.1`〜`2` |
| `calm`・`fast` | `1` でゲームの設定「しずかな演出」「はやい」と同じ動き |
| `chapter` | `1`・`2` で一覧を絞る |

- **挿絵単独**は、金枠の挿絵なら枠いっぱいに描きなおし、舞台の芝居なら見どころへ寄る。PNGは3200×1800。
- **本編相当**は、会話窓も含めて本編の画面をそのまま組む。PNGに入るのは絵の部分だけで、会話窓と文字は入らない。
- キーはスペースで再生・停止、← → で前後の作品、`,` `.` で1/60秒ずつ、Home で最初から、1・2・3 で開始・中間・終了、L くりかえし、V 映しかた、M 鑑賞、F 全画面、P PNG、R 描き直し、Esc 戻る。
- 「絵のコードと本編の呼び出し位置」を開くと、直すファイルと今の行番号が出る。

## 作品一覧

並びは物語の順。いつ起きてもよい寄り道（◇）は章の終わりにまとめた。秒は通常の速さでの長さ。進行は `H.story` または台本の場面ID。**この表は `node lab/cinematics/tools/shorts_audit.cjs --write` が台帳から書く。**手で直さない。

### 第一章

<!-- 一覧1 ここから -->
| 管理ID | 名称 | 場面 | 映しかた | 秒 | 進行 | 本編の呼び出し位置 |
|---|---|---|---|---:|---|---|
| `1-v2-rope` | 樽の綱が切れる | 初めて「ルフ」と声に出した直後。荷車の樽をしばる綱が切れ、六つの樽が崩れはじめる。 | 金枠 | 2.6 | `v2` | [story.js:110](../../../js/story.js#L110)<br>[story.js:12](../../../js/story.js#L12) |
| `1-v2-fall` | 落ちてくる樽、止まる世界 | 樽の山がティルダの頭上へかたむき、じいちゃんが駆け寄る。 | 舞台 | 3.6 | `v2` | [story.js:114](../../../js/story.js#L114) |
| `1-v2-float` | みんな浮いた | 「ルフ」が広場じゅうに効く。人も牛も順に浮き、さかさまのモルテンが現れる。 | 舞台 | 4.8 | `v2` | [story.js:129](../../../js/story.js#L129) |
| `1-v2-land` | 「ノン・ルフ」で降りる | モルテンの一言で、みんなが地面に戻る。空に残るのは、わたげ・凧・シャボン玉だけ。 | 舞台 | 2.6 | `v2` | [story.js:138](../../../js/story.js#L138) |
| `1-a1-fly` | トランクごと飛ぶロッタ | 軽くなったトランクから手が離れず、ロッタが中庭の空へ昇っていく。 | 舞台 | 3.4 | `a1` | [story.js:201](../../../js/story.js#L201) |
| `1-a1-string` | ひもをつかむニルス | いつのまにかいたニルスが駆け寄り、トランクのひもをつかむ。 | 舞台 | 2.6 | `a1` | [story.js:205](../../../js/story.js#L205) |
| `1-c1-hat` | 校長の帽子に火 | 張りきったロッタの「イグ」が校長の帽子に飛ぶ。話を続ける校長。 | 舞台 | 4.6 | `c1` | [story.js:248](../../../js/story.js#L248) |
| `1-k1-fire` | 教室が燃える | 「イグ・イグ・イグ」。机の上の物とロッタに、いっせいに火がつく。 | 舞台 | 2.8 | `k1` | [story.js:307](../../../js/story.js#L307) |
| `1-h1-shimi` | 字をくわえて逃げる紙魚 | 風車の字をくわえた紙魚が、三人の頭上を横切って町のほうへ飛び去る。 | 舞台 | 4.6 | `h1` | [story.js:393](../../../js/story.js#L393) |
| `1-n1-pals` | 三人にうかぶ同じ字 | ココアを飲む三人の肩の上に、仲間の字「アミ」がうかぶ。 | 舞台 | 3.4 | `n1` | [story.js:588](../../../js/story.js#L588) |
| `1-n2-white` | 白くなる暖炉 | 暗転のあいだに火の字が抜け、明けると暖炉とオルゴールが白い。 | 舞台 | 5.0 | `n2` | [story.js:599](../../../js/story.js#L599) |
| `1-r3-kneel` | ひざをつくシカ | 力で止めたカミナリジカが、荒い息でひざをつく。 | 舞台 | 3.2 | `r3` | [story.js:718](../../../js/story.js#L718) |
| `1-r3-heal` | とげをぬいてもらうシカ | ニルスが足のとげをぬく。シカは折れた角をフィンの前へ押しやる。 | 舞台 | 4.2 | `r3` | [story.js:729](../../../js/story.js#L729)<br>[story.js:14](../../../js/story.js#L14) |
| `1-r3-bow` | 鼻先でふれるシカ | しずめて助けたときの分岐。なおった足で歩いたシカが、フィンのひたいに鼻をよせる。 | 舞台 | 4.0 | `r3` | [story.js:722](../../../js/story.js#L722)<br>[story.js:13](../../../js/story.js#L13) |
| `1-b2-words` | 飛び立つ百六十八の字 | リブラが返した字が、ぽつぽつと、やがて部屋いっぱいに昇る。このあと通常ムービー「言葉が帰る夜」へ続く。 | 舞台 | 5.0 | `b2` | [story.js:838](../../../js/story.js#L838) |
| `1-s2-tower` | 七つめの塔があらわれる | 鐘とともに中庭の空がひらけ、だれも見ていなかった七つめの塔が立つ。 | 舞台 | 8.4 | `s2` | [story.js:929](../../../js/story.js#L929) |
| `1-s2-window` | 塔の窓に灯りがともる | 塔のいちばん上の窓に、ぽっと灯りがひとつ。第一章の結び。 | 舞台 | 5.0 | `s2` | [story.js:940](../../../js/story.js#L940)<br>[story.js:17](../../../js/story.js#L17) |
| `1-s-cat` | ◇ 石からもどったミケ | 石のかけらをふりはらった猫が、ひょいひょいと飼い主ボルグの足もとへ帰る。 | 舞台 | 5.0 | `t2` | [sides.js:62](../../../js/sides.js#L62) |
<!-- 一覧1 ここまで -->

### 第二章

<!-- 一覧2 ここから -->
| 管理ID | 名称 | 場面 | 映しかた | 秒 | 進行 | 本編の呼び出し位置 |
|---|---|---|---|---:|---|---|
| `2-w1-season` | 秋から初雪へ | 第一章の中庭から、寮の窓ごしに葉が落ち、初雪がふるまで。そのまま章題へ。 | 舞台 | 22.0 | `w1` | [act1.js:27](../../../lab/content-phase5-3-a1/data/act1.js#L27) |
| `2-w4-found` | 毛布の下のオーケ | 洗いものの毛布がうき、下で寝ていたオーケが起きて出てくる。 | 舞台 | 4.2 | `w4` | [ch2-play.js:74](../../../js/ch2-play.js#L74) |
| `2-w4-first-tag` | 一枚目の名札 | オーケが書いた名札。最後の線が紙の端まで流れている。 | 金枠 | 2.6 | `w4` | [act1.js:104](../../../lab/content-phase5-3-a1/data/act1.js#L104)<br>[ch2-stage.js:289](../../../js/ch2-stage.js#L289) |
| `2-w4-sleeve` | 空欄と透ける袖 | 名札を書きかけたニルスの袖口が、すうっと透けていく。舞台の立ち姿の手も同時に透ける。 | 金枠 | 3.4 | `w4` | [act1.js:112](../../../lab/content-phase5-3-a1/data/act1.js#L112)<br>[ch2-stage.js:355](../../../js/ch2-stage.js#L355) |
| `2-o1c-dusk` | 日暮れに扉が立つ | 中庭が昼から夜へ沈み、噴水のあった場所に石の枠の扉があらわれる。校長が手を当てる。 | 舞台 | 3.0 | `o1c` | [act2.js:28](../../../lab/content-phase5-3-a1/data/act2.js#L28)<br>[ch2-stage.js:290](../../../js/ch2-stage.js#L290) |
| `2-o1c-door` | 名前を聞く扉 | 扉が脈うつように光り、三人に名前をたずねる。 | 舞台 | 2.8 | `o1c` | [act2.js:30](../../../lab/content-phase5-3-a1/data/act2.js#L30) |
| `2-o1c-press` | 三つの手形 | 三人が石の枠に手を重ねる。手形が残り、二度めはそっと押すだけで扉が開く。 | 金枠 | 3.4 | `o1c` | [ch2-acting.js:362](../../../js/ch2-acting.js#L362)<br>[act2.js:40](../../../lab/content-phase5-3-a1/data/act2.js#L40) |
| `2-o2-colors` | 落としものに色がもどる | 一層の棚。影から色をとりもどした八つの品が、左から順に光る。 | 舞台 | 2.6 | `o2` | [act2.js:50](../../../lab/content-phase5-3-a1/data/act2.js#L50) |
| `2-o2c-basket` | かごにおさまる八つの品 | 落としものが弧をえがいて、次々にかごへおさまる。花のスプーンがいちばん上。 | 舞台 | 2.8 | `o2c` | [act2.js:62](../../../lab/content-phase5-3-a1/data/act2.js#L62) |
| `2-o3-thanks` | 二十六本のありがとう | 二層の小びんの列がことりと沈み、アクセルが飛びこんでくる直前。 | 舞台 | 1.8 | `o3` | [act2.js:70](../../../lab/content-phase5-3-a1/data/act2.js#L70) |
| `2-o3b-map` | 塔の断面図 | ロッタが写しとった、塔の断面図がひろがる。 | 舞台 | 1.6 | `o3b` | [act2.js:93](../../../lab/content-phase5-3-a1/data/act2.js#L93) |
| `2-o4-hammer` | ハンマーの受け渡し | ニルスが拾っておいたロッタのハンマーを、手から手へ。 | 金枠 | 2.4 | `o4` | [ch2-acting.js:366](../../../js/ch2-acting.js#L366)<br>[act2.js:111](../../../lab/content-phase5-3-a1/data/act2.js#L111) |
| `2-o4-soup` | スープと腕の名前 | スープを受けとるオーケの腕に、自分で書いた名前。最後の線だけが消えかけている。 | 金枠 | 3.8 | `o4` | [act2.js:113](../../../lab/content-phase5-3-a1/data/act2.js#L113)<br>[ch2-stage.js:374](../../../js/ch2-stage.js#L374) |
| `2-o4-tune` | 食卓の四つの音 | 片づけながらロッタが口ずさむ、四つの音。塔の鐘と同じ節。 | 舞台 | 2.2 | `o4` | [act2.js:123](../../../lab/content-phase5-3-a1/data/act2.js#L123)<br>[ch2-stage.js:375](../../../js/ch2-stage.js#L375) |
| `2-o4-bowl` | 一つ余分のふたつき器 | ロッタが、上の人のぶんの器を食卓に一つ足す。 | 舞台 | 2.2 | `o4` | [ch2-acting.js:367](../../../js/ch2-acting.js#L367)<br>[act2.js:125](../../../lab/content-phase5-3-a1/data/act2.js#L125) |
| `2-q1-bells` | 四つの鐘 | 低い順に並んだ四つの鐘が、左から鳴る。 | 舞台 | 2.2 | `q1` | [act3.js:47](../../../lab/content-phase5-3-a1/data/act3.js#L47) |
| `2-q1-fifth` | 続きを歌うロッタ | 忘れられていた五つ目の音。ロッタが続きを歌い、鐘が光る。 | 舞台 | 2.2 | `q1` | [act3.js:49](../../../lab/content-phase5-3-a1/data/act3.js#L49) |
| `2-q2-village` | 灯りがともる村と九つの食卓 | 九軒の窓に順に灯りがともり、窓のむこうの食卓へ寄る。どの家にも空いたいすが一つ。 | 大きな挿絵 | 4.0 | `q2` | [act3.js:62](../../../lab/content-phase5-3-a1/data/act3.js#L62)<br>[ch2-stage.js:345](../../../js/ch2-stage.js#L345) |
| `2-q2-crow` | 光る字をつつくカラス | 灯りの字めがけて、カラスが舞いおりる。 | 舞台 | 2.0 | `q2` | [act3.js:65](../../../lab/content-phase5-3-a1/data/act3.js#L65) |
| `2-q4-staff` | 鏡から出てくる杖 | 鏡の中にしかなかった影ぼうしの杖が、こちらがわに出てくる。 | 舞台 | 2.2 | `q4` | [act3.js:75](../../../lab/content-phase5-3-a1/data/act3.js#L75)<br>[ch2-stage.js:346](../../../js/ch2-stage.js#L346) |
| `2-e1b-letters` | 二通の手紙 | 父の赤い荷車と、母の鈴のそり。明日の夕方に西口で、と書かれた手紙。 | 大きな挿絵 | 2.2 | `e1b` | [act4.js:12](../../../lab/content-phase5-3-a1/data/act4.js#L12)<br>[ch2-stage.js:380](../../../js/ch2-stage.js#L380) |
| `2-e1c-mark` | 当番表の四人の印 | 冬至の夜の当番の欄に、四人で決めた灯りの印。 | 大きな挿絵 | 1.5 | `e1c` | [act4.js:17](../../../lab/content-phase5-3-a1/data/act4.js#L17)<br>[ch2-stage.js:380](../../../js/ch2-stage.js#L380) |
| `2-e1c-panes` | 窓を横切る影 | 談話室の灯りで合図すると、遠い塔の窓を女の人の影が横切る。 | 舞台 | 1.6 | `e1c` | [ch2-play.js:317](../../../js/ch2-play.js#L317)<br>[ch2-stage.js:385](../../../js/ch2-stage.js#L385) |
| `2-j1b-fist` | 紙をにぎる石の手 | 五層の円卓に残る、半分の紙へ寄る。 | 舞台 | 1.8 | `j1b` | [act4.js:28](../../../lab/content-phase5-3-a1/data/act4.js#L28) |
| `2-j1b-unfold` | ほどけた指と開いた紙 | 戦いを終え、石の指がほどけて「お客の間」の紙がひらく。 | 舞台 | 3.0 | `j1b` | [ch2-battle.js:43](../../../js/ch2-battle.js#L43)<br>[ch2-battle.js:585](../../../js/ch2-battle.js#L585) |
| `2-j1b-blizzard` | 吹雪に迷う二つの灯り | よろい戸のむこう、吹雪の街道で小さな灯りが二つ、同じ角を行き来する。 | 大きな挿絵 | 2.8 | `j1b` | [act4.js:34](../../../lab/content-phase5-3-a1/data/act4.js#L34)<br>[ch2-stage.js:349](../../../js/ch2-stage.js#L349) |
| `2-j2-arrow` | 氷の矢印のつけかえ | 手前の氷の矢印がとけて台だけになり、銅の帯のついた予備が溝におさまる。 | 舞台 | 1.6 | `j2` | [ch2-play.js:247](../../../js/ch2-play.js#L247)<br>[ch2-art.js:244](../../../js/ch2-art.js#L244) |
| `2-j2-low` | 低いそりからの目線 | そりの高さから見た曲がり角。雪の山のむこうが、ぼんやり明るいだけ。 | 大きな挿絵 | 2.0 | `j2` | [ch2-play.js:398](../../../js/ch2-play.js#L398)<br>[ch2-stage.js:351](../../../js/ch2-stage.js#L351) |
| `2-j2-cart` | 動きだす赤い荷車 | 矢印が明るく見えると、父の赤い荷車が屋根の下から曲がり角へ進んでくる。 | 舞台 | 1.5 | `j2` | [ch2-play.js:401](../../../js/ch2-play.js#L401)<br>[ch2-stage.js:350](../../../js/ch2-stage.js#L350) |
| `2-j2-sleigh` | 動きだす鈴のそり | 鈴の音とともに、母のそりが奥の道の角へすべりだす。 | 舞台 | 1.5 | `j2` | [ch2-play.js:401](../../../js/ch2-play.js#L401)<br>[ch2-stage.js:350](../../../js/ch2-stage.js#L350) |
| `2-j2-family` | 荷車から飛びおりる父と母 | 父が踏み板から飛びおり、母がおりてくる。笑って迎えるフィン。 | 舞台 | 3.0 | `j2` | [act4.js:47](../../../lab/content-phase5-3-a1/data/act4.js#L47)<br>[ch2-stage.js:352](../../../js/ch2-stage.js#L352) |
| `2-j2-cheek` | 頬の雪をぬぐう母の手 | 母の両手が、フィンの頬の雪をぬぐう。 | 金枠 | 3.0 | `j2` | [ch2-acting.js:353](../../../js/ch2-acting.js#L353)<br>[act4.js:49](../../../lab/content-phase5-3-a1/data/act4.js#L49) |
| `2-j2-maren` | 駆けよるマーレン | そりをおりた母マーレンが、ニルスのもとへ走る。 | 舞台 | 3.2 | `j2` | [act4.js:50](../../../lab/content-phase5-3-a1/data/act4.js#L50)<br>[ch2-stage.js:353](../../../js/ch2-stage.js#L353) |
| `2-j3-share` | パンの半分こ | 同じ日が誕生日のフィンとニルスが、ひとつのパンを割る。 | 金枠 | 2.4 | `j3` | [ch2-details.js:111](../../../js/ch2-details.js#L111)<br>[act4.js:69](../../../lab/content-phase5-3-a1/data/act4.js#L69) |
| `2-j3b-scroll` | 言いつけの続き | 校長の手にある古い紙。「思い出せば、病ももどる」。 | 金枠 | 2.6 | `j3b` | [ch2-acting.js:356](../../../js/ch2-acting.js#L356)<br>[act4.js:79](../../../lab/content-phase5-3-a1/data/act4.js#L79) |
| `2-j4-sleeve` | もう一度、空欄の前で | 中庭の雪の上。ペン先が空欄で止まり、袖口からニルスの指が透けていく。 | 金枠 | 3.4 | `j4` | [act5.js:9](../../../lab/content-phase5-3-a1/data/act5.js#L9)<br>[ch2-stage.js:355](../../../js/ch2-stage.js#L355) |
| `2-j4-steps` | 二歩だけの足跡 | 姿の消えたニルスの足跡が、フィンのすぐとなりで止まる。 | 舞台 | 2.6 | `j4` | [act5.js:14](../../../lab/content-phase5-3-a1/data/act5.js#L14)<br>[ch2-stage.js:363](../../../js/ch2-stage.js#L363) |
| `2-j4-name` | 自分で書く名前 | ニルスが自分の手で名札を書く。 | 舞台 | 3.0 | `j4` | [act5.js:25](../../../lab/content-phase5-3-a1/data/act5.js#L25)<br>[ch2-stage.js:368](../../../js/ch2-stage.js#L368) |
| `2-j4-chest` | 胸にしまう名札 | ニルスの名札を受けとり、胸の帳面へ。 | 大きな挿絵 | 2.4 | `j4` | [act5.js:28](../../../lab/content-phase5-3-a1/data/act5.js#L28)<br>[ch2-stage.js:381](../../../js/ch2-stage.js#L381) |
| `2-j5b-clasp` | 留め金に映る顔 | 来客帳に三人の名前。銀の留め金に、ニルスの顔が字と重なって映る。 | 大きな挿絵 | 2.1 | `j5b` | [act5.js:46](../../../lab/content-phase5-3-a1/data/act5.js#L46)<br>[ch2-stage.js:383](../../../js/ch2-stage.js#L383) |
| `2-j6-crack` | 大鏡のひびがなおる | 戦いのあと、大鏡のひびが消え、光がすっと横切る。 | 舞台 | 3.0 | `j6` | [ch2-battle.js:43](../../../js/ch2-battle.js#L43) |
| `2-j6b-mirror` | 鏡にうつる三人目 | 波紋のあと、鏡の中にニルスがあらわれ、三人で笑う。 | 舞台 | 3.0 | `j6b` | [act5.js:74](../../../lab/content-phase5-3-a1/data/act5.js#L74)<br>[ch2-stage.js:369](../../../js/ch2-stage.js#L369) |
| `2-j7-shadow` | 影でする返事 | 塔の主が三つの窓の前をゆっくり横切り、灯りを影でさえぎって合図を返す。 | 舞台 | 4.0 | `j7` | [act5.js:107](../../../lab/content-phase5-3-a1/data/act5.js#L107) |
| `2-j7-wick` | いちばん遠い灯り | オーケの合図を見とどけて、窓のランプの芯に寄る。 | 大きな挿絵 | 2.5 | `j7` | [act5.js:123](../../../lab/content-phase5-3-a1/data/act5.js#L123)<br>[ch2-stage.js:382](../../../js/ch2-stage.js#L382) |
| `2-j7b-shift` | 塔の主のためのいす | ロッタが器を運び、ニルスがいすを引く。塔の主がはじめて腰をおろす。 | 舞台 | 3.0 | `j7b` | [act5.js:127](../../../lab/content-phase5-3-a1/data/act5.js#L127)<br>[ch2-stage.js:394](../../../js/ch2-stage.js#L394) |
| `2-j7b-uncover` | ふたを取ったスープ | 運んできた器のふたが開き、湯気があがる。 | 金枠 | 3.0 | `j7b` | [ch2-acting.js:359](../../../js/ch2-acting.js#L359)<br>[act5.js:128](../../../lab/content-phase5-3-a1/data/act5.js#L128) |
| `2-j7b-sunrise` | 灯り番の夜明け | 窓のむこうの雪原が、夜明けの色に変わる。 | 舞台 | 2.6 | `j7b` | [act5.js:133](../../../lab/content-phase5-3-a1/data/act5.js#L133)<br>[ch2-stage.js:402](../../../js/ch2-stage.js#L402) |
| `2-j7b-sea` | ◇ 窓辺のいすから見る海 | 後日、塔の窓辺のいすで「海を眺める」を選ぶと、雪原が一度だけ海に見える。 | 大きな挿絵 | 2.0 | `x1` | [ch2-play.js:84](../../../js/ch2-play.js#L84)<br>[ch2-stage.js:405](../../../js/ch2-stage.js#L405) |
| `2-y1-lake` | ◇ 羅針盤の下の湖 | 地図の羅針盤に言葉をかけると、かくれていた湖があらわれ、氷に塔がさかさに映る。 | 舞台 | 1.5 | `y1` | [ch2-play.js:290](../../../js/ch2-play.js#L290) |
| `2-y2-label` | ◇ なべの札をおさえる兄妹 | 湯気でめくれた札をかわかし、兄妹で紙の両はしをおさえる。 | 金枠 | 2.4 | `y2` | [ch2-acting.js:384](../../../js/ch2-acting.js#L384)<br>[sides.js:44](../../../lab/content-phase5-3-a1/data/sides.js#L44) |
| `2-y2-faces` | ◇ 札に足した似顔絵 | ティルダが札のすみに、二人の小さな似顔絵をかき足す。 | 金枠 | 2.4 | `y2` | [ch2-acting.js:385](../../../js/ch2-acting.js#L385)<br>[sides.js:47](../../../lab/content-phase5-3-a1/data/sides.js#L47) |
| `2-y2-spoon` | ◇ 花のスプーンをたどる指 | じいちゃんが、名前を思い出せない花のほりものを親指でたどる。 | 金枠 | 2.6 | `y2` | [ch2-acting.js:382](../../../js/ch2-acting.js#L382)<br>[sides.js:319](../../../lab/content-phase5-3-a1/data/sides.js#L319) |
| `2-y2-hands` | ◇ スプーンごと包む手 | 祖父のあたたかい手が、スプーンごとフィンの手を包む。 | 金枠 | 2.4 | `y2` | [ch2-acting.js:383](../../../js/ch2-acting.js#L383)<br>[sides.js:323](../../../lab/content-phase5-3-a1/data/sides.js#L323) |
| `2-x1b-write` | 腕への代筆 | フィンが、名札をお手本にオーケの腕へ名前を書く。最後の線を手首までのばす。 | 金枠 | 4.6 | `x1b` | [act6.js:33](../../../lab/content-phase5-3-a1/data/act6.js#L33)<br>[ch2-stage.js:406](../../../js/ch2-stage.js#L406) |
| `2-x2-wake` | 肩をゆするリヴ | 返事のないオーケに、リヴが歩みよって肩をゆする。 | 舞台 | 2.2 | `x2` | [act6.js:49](../../../lab/content-phase5-3-a1/data/act6.js#L49) |
| `2-x2-bare` | 線の消えた腕 | オーケが見おろした腕に、ゆうべの字は一本も残っていない。 | 金枠 | 2.6 | `x2` | [act6.js:51](../../../lab/content-phase5-3-a1/data/act6.js#L51)<br>[ch2-stage.js:414](../../../js/ch2-stage.js#L414) |
| `2-x2-white` | 白くなる名札 | 呼びかけた名札から、オーケの字が抜けて白くなる。 | 金枠 | 4.2 | `x2` | [act6.js:57](../../../lab/content-phase5-3-a1/data/act6.js#L57)<br>[ch2-stage.js:437](../../../js/ch2-stage.js#L437) |
| `2-x2-principal` | 教室へ入る校長 | 廊下にいた校長が、教室へ踏みこむ。 | 舞台 | 2.4 | `x2` | [ch2-acting.js:347](../../../js/ch2-acting.js#L347)<br>[act6.js:59](../../../lab/content-phase5-3-a1/data/act6.js#L59) |
| `2-x2-seat` | 隣にいすを引くニルス | ニルスがオーケの隣へ歩き、いすを引く。 | 舞台 | 2.6 | `x2` | [act6.js:62](../../../lab/content-phase5-3-a1/data/act6.js#L62)<br>[ch2-stage.js:418](../../../js/ch2-stage.js#L418) |
| `2-x2-tune` | 教室で歌う四つの音 | 談話室と同じ節で、ロッタがオーケを呼ぶ。 | 舞台 | 2.2 | `x2` | [act6.js:66](../../../lab/content-phase5-3-a1/data/act6.js#L66)<br>[ch2-stage.js:375](../../../js/ch2-stage.js#L375) |
| `2-x2-finger` | ほんの少し動く指 | 歌に、オーケの指先だけがこたえる。 | 金枠 | 2.8 | `x2` | [act6.js:68](../../../lab/content-phase5-3-a1/data/act6.js#L68)<br>[ch2-stage.js:416](../../../js/ch2-stage.js#L416) |
| `2-x2-end` | 第二章の結び | 暗転のあと、章の結びの題字。画面の文字（DOM）で出すため、本編相当だけで確認する。 | 舞台 | 3.8 | `x2` | [act6.js:73](../../../lab/content-phase5-3-a1/data/act6.js#L73)<br>[ch2-stage.js:425](../../../js/ch2-stage.js#L425) |
| `2-xx-beside` | 四皿のスープ | 自由時間。オーケのそばに座ると、四人の前に四皿のスープ。 | 金枠 | 3.4 | `xx` | [ch2-play.js:85](../../../js/ch2-play.js#L85)<br>[ch2-stage.js:415](../../../js/ch2-stage.js#L415) |
| `2-s-board` | ◇ 黒板の「春は？」 | 朗読の時間のあと、黒板にリヴの字が残る。 | 舞台 | 2.0 | `e1` | [ch2-details.js:113](../../../js/ch2-details.js#L113)<br>[sides.js:33](../../../lab/content-phase5-3-a1/data/sides.js#L33) |
| `2-s-kitten1` | ◇ 屋根の雪からコケ | 名前を呼ぶと、屋根の雪から子ネコが顔を出す。 | 舞台 | 1.8 | `e1` | [ch2-details.js:119](../../../js/ch2-details.js#L119)<br>[sides.js:61](../../../lab/content-phase5-3-a1/data/sides.js#L61) |
| `2-s-kitten2` | ◇ 空の樽からコイシ | 空の樽のなかから、小石もようの子ネコ。 | 舞台 | 1.8 | `e1` | [ch2-details.js:119](../../../js/ch2-details.js#L119)<br>[sides.js:62](../../../lab/content-phase5-3-a1/data/sides.js#L62) |
| `2-s-kitten3` | ◇ はしごの上のコショウ | はしごのてっぺんで、くしゃみをした子ネコ。 | 舞台 | 1.8 | `e1` | [ch2-details.js:119](../../../js/ch2-details.js#L119)<br>[sides.js:71](../../../lab/content-phase5-3-a1/data/sides.js#L71) |
| `2-s-paws` | ◇ 帳面にのこる足あと | ミケと三匹の子ネコが、名札帳に前足をのせる。 | 金枠 | 2.4 | `e1` | [ch2-details.js:121](../../../js/ch2-details.js#L121)<br>[sides.js:75](../../../lab/content-phase5-3-a1/data/sides.js#L75) |
| `2-s-reel` | ◇ 海へのびる糸まき | 糸まきが糸をひとすじのばしながら、遠い港の兄のもとへ飛ぶ。 | 舞台 | 1.7 | `e1` | [ch2-play.js:283](../../../js/ch2-play.js#L283)<br>[ch2-stage.js:274](../../../js/ch2-stage.js#L274) |
| `2-s-parcel` | ◇ 糸の先の小包 | 糸をたぐったペッテルの手に、兄からの小包がとどく。 | 舞台 | 2.4 | `e1` | [ch2.js:102](../../../js/ch2.js#L102)<br>[sides.js:97](../../../lab/content-phase5-3-a1/data/sides.js#L97) |
| `2-s-crown` | ◇ 星のない七本目 | 校長の髪かざり。七本目の先だけ、針金がむきだしになっている。 | 金枠 | 2.0 | `e1` | [ch2-details.js:112](../../../js/ch2-details.js#L112)<br>[sides.js:107](../../../lab/content-phase5-3-a1/data/sides.js#L107) |
| `2-s-crown-star` | ◇ 七本目にもどる星 | 氷の中で見つけた小さな星を、校長が七本目の先へつける。 | 金枠 | 2.6 | `e1` | [ch2-details.js:112](../../../js/ch2-details.js#L112)<br>[sides.js:113](../../../lab/content-phase5-3-a1/data/sides.js#L113) |
| `2-s-page` | ◇ もどった字と返る本 | うすれた見出しに「アク」の字がもどり、本が見習い司書リブラのもとへ飛んで帰る。 | 舞台 | 3.2 | `e1` | [ch2-play.js:285](../../../js/ch2-play.js#L285)<br>[ch2-play.js:287](../../../js/ch2-play.js#L287) |
| `2-s-folded` | ◇ 羽のかたちの名札 | 四つに折った紙をひらくと、折り目が「リブラ」の三文字になる。 | 舞台 | 5.0 | `e1` | [ch2.js:102](../../../js/ch2.js#L102)<br>[sides.js:140](../../../lab/content-phase5-3-a1/data/sides.js#L140) |
| `2-s-hide` | ◇ 六人いっせいの返事 | 名札で呼ばれたかくれんぼ組が、雪の下や木のかげから一度に返事をする。 | 舞台 | 2.2 | `e1` | [ch2-details.js:115](../../../js/ch2-details.js#L115)<br>[sides.js:160](../../../lab/content-phase5-3-a1/data/sides.js#L160) |
| `2-s-peek` | ◇ 片目をあけたカゲヒョウ | おにになった大きな猫。目をつぶったふりで、左の目だけうっすらあいている。 | 舞台 | 2.0 | `e1` | [ch2-details.js:116](../../../js/ch2-details.js#L116)<br>[sides.js:182](../../../lab/content-phase5-3-a1/data/sides.js#L182) |
| `2-s-korobi` | ◇ 学院へころがる雪だるま | 作った人の名を聞いた雪だるまが、学院のほうへまっすぐころがりだす。 | 舞台 | 2.4 | `e1` | [ch2-details.js:123](../../../js/ch2-details.js#L123)<br>[sides.js:222](../../../lab/content-phase5-3-a1/data/sides.js#L222) |
<!-- 一覧2 ここまで -->

### 作品にしていない演出

魔法の効果、戦闘の動き、暗転、地図の移動、まばたきや呼吸は汎用の部品なので対象外。合図や台詞で始まるもののうち、作品にしなかったものは次の通り。

<!-- 除外 ここから -->
| 合図・台詞 | 理由 |
|---|---|
| winterdorm | 白い幕を開けるだけの場面転換。絵は 2-w1-season の続きで確かめられる |
| room6 | 暗転だけの場面転換 |
| field_gold | 朝の背景への切り替えだけ。今の台本からは呼ばれない |
| ひらひら | 聞き手がうなずく・見上げるなど、どの会話でも使う短い仕草 |
| 凧だよ | 聞き手がうなずく・見上げるなど、どの会話でも使う短い仕草 |
| もえろ』？ | 聞き手がうなずく・見上げるなど、どの会話でも使う短い仕草 |
| ならべた順 | 聞き手がうなずく・見上げるなど、どの会話でも使う短い仕草 |
| もどせるんだ | 聞き手がうなずく・見上げるなど、どの会話でも使う短い仕草 |
| 棚のおく | 聞き手がうなずく・見上げるなど、どの会話でも使う短い仕草 |
| 実技だ | 聞き手がうなずく・見上げるなど、どの会話でも使う短い仕草 |
| ようこそ | 聞き手がうなずく・見上げるなど、どの会話でも使う短い仕草 |
| ぼくが、魔法学院に | 聞き手がうなずく・見上げるなど、どの会話でも使う短い仕草 |
| 三代ぶんの炎 | 聞き手がうなずく・見上げるなど、どの会話でも使う短い仕草 |
| ハンマー | 2-o4-hammer を出す条件。絵は次のニルスの台詞で出る |
| 指が | 2-x2-finger と同じ絵をクリア後にもう一度出す |
<!-- 除外 ここまで -->

第一章の「旅立ち」「言葉が帰る夜」は[通常ムービー](../README.md)として扱う。

## 直す

1. 一覧から作品を開き、「絵のコードと本編の呼び出し位置」で直す場所を見る。作品ごとに直す場所は分かれている。
2. 本編側の描画関数を直す。制作室に写しを作らない。
3. 画面で R を押す。同じ作品の同じ時刻が、直った絵で出る。
4. 挿絵単独、本編相当、スマホ横、しずかな演出、開始・中間・終了を見比べる。
5. 下の検査を通し、見た目が変わったら `--images` で一覧の絵を撮り直す。

描画関数を共有する作品がある（例：`2-w4-first-tag` と `2-x2-white`、`2-o4-tune` と `2-x2-tune`）。「絵」の目印が同じ作品は一緒に確かめる。

## 足す

1. 本編の台本と描画に演出を書く。
2. [ch01.js](../shorts/ch01.js) か [ch02.js](../shorts/ch02.js) の物語の順に合う所へ、一件足す。第三章からは `ch03.js` を作り、[shorts.html](../shorts.html) に一行加える。

```js
{
  id:'2-j2-cheek', name:'頬の雪をぬぐう母の手', place:'west', step:'j2', kind:'window',
  scene:'母の両手が、フィンの頬の雪をぬぐう。',
  run:{part:'outro'}, start:{line:'頬の雪'}, dur:3, poster:1.2,
  art:[acting+'cheek('], call:[acting+"text.includes('頬の雪')",data+'act4.js#頬の雪']
}
```

3. `python lab/cinematics/tools/shorts.py --images <管理ID>` で一覧の絵を撮り、`index.js` の `thumbs` を新しい印に替える。
4. 検査を通し、`shorts_audit.cjs --write` で上の一覧を書きなおす。

| 項目 | 書くこと |
|---|---|
| `id` | `章-進行ID-名`。寄り道は `章-s-名`。公開後は変えない |
| `name`・`scene` | 名称と、絵に何が見えるか |
| `place`・`step` | 場所のIDと進行ID |
| `side` | 寄り道の時だけ。一覧に ◇ が付く |
| `kind` | `window`＝金枠の挿絵、`cut`＝大きな挿絵、`stage`＝舞台の芝居 |
| `focus` | 挿絵単独で寄る範囲 `[x, y, 幅, 高さ]`（1600×900の座標） |
| `canvas` | 舞台ではなく別の画布に描く演出の時、その画布 |
| `view` | `'play'` なら最初から本編相当で開く。画面の文字だけの演出に使う |
| `run` | 何を流すか。`{part:'intro'／'outro'}` 場面の台本、`{side, on, part}` 寄り道、`{secret}` 秘密、`{act, who}` 調べる、`{cue}` 合図だけ、`{call}` 関数 |
| `start` | 0秒にする合図。`line` その台詞の直前、`after` その台詞の直後、`cue` `@cue`、`call` 本編の関数、`top` 場面の頭 |
| `dur`・`poster` | 長さと、中間・一覧に使う見どころの秒 |
| `lines`・`read` | 続けて送る台詞の数（省くと1）と、読み終えてから送るまでの秒 |
| `fixture` | 場面を整える再現データ。`flags`・`without`・`values`・`side`・`beasts`・`words` は記録に、`stage(H, C)` は舞台に効く |
| `art`・`call` | `ファイル#目印`。目印はそのファイルに一度は現れる文字列 |

第二章の記録は、その場面までの台本の `@set`・`@tag`・`@give` をなぞって作る。台本に書かれない遊び手の結果だけを [projector.js](../shorts/projector.js) の `done` に足す。

## 検査

```powershell
node lab/cinematics/tools/shorts_audit.cjs
python lab/cinematics/tools/shorts.py
python lab/cinematics/tools/shorts_screen.py
python lab/cinematics/tools/shorts_compare.py --out tmp/<工程>/<担当>/parity --part 0
python lab/cinematics/tools/shorts_compare.py --out tmp/<工程>/<担当>/parity --part 1
python lab/cinematics/tools/shorts_compare.py --out tmp/<工程>/<担当>/poster --poster
```

| 道具 | 調べること |
|---|---|
| `shorts_audit.cjs` | 目印切れ、本編に増えた合図・挿絵の登録漏れ、一覧の絵の不足 |
| `shorts.py` | 全作品を1コマずつ最後まで映し、巻き戻した絵が同じか。例外・読み込みの失敗・真っ暗な終わりがないか |
| `shorts_screen.py` | 一覧・再生・シーク・拡大・PNG・URL・画面の大きさを、実際のクリックとキーで操作 |
| `shorts_compare.py` | 手を加えていない本編を実時間で動かし、同じ台詞の画面と並べる。`--poster` は金枠と大きな挿絵を見どころの時刻で比べる。差が大きいものは画像を目で見る |

ブラウザを使う三つは Python、Playwright、Edge が要り、配信は自分で始めて自分で閉じる。作品IDを並べると、その作品だけを調べる（操作の検査を除く）。全作品の検査は一つずつ走らせる。重ねると Windows の接続の枠が尽き、`ERR_NO_BUFFER_SPACE` が出ることがある。

### Phase 5.13-A の結果（2027-01-01）

- 台帳：95作品、目印266件。切れ・登録漏れ0件。
- 再生：95作品すべてが最後まで映り、中間・終了へ戻した絵も一致。例外0件。
- 操作：42項目すべて合格。1920×1080から390×844まで8種の画面で、操作部品のはみ出しなし。
- 本編との照合：95作品すべてで台詞の文と会話窓の位置が一致。絵の差は91作品が4%未満で、雪・揺れ・まばたきの時計の違い。大きかった `1-b2-words`（16%）は飛ぶ字の乱数、`1-v2-float`（8%）は浮く人の揺れの位相、`2-j2-maren`（8%）と `2-j2-low`（6%）は雪の位置。四つとも画像で確かめた。金枠と大きな挿絵の32作品は、見どころの時刻でも挿絵そのものが一致（差は3.1%以下）。
- 記録：配信元が同じ `localStorage` に置いた試験用の記録と設定は、操作の前後で同じ。
- 通常ムービー：`check.py`・`departure.py` と、本編側の `tools/cinema_test.py` 14件が合格。

## しくみと制約

- [clock.js](../shorts/clock.js) は試写の舞台の中だけで、時計・乱数・`localStorage` を差しかえる。本物の記録には読み書きとも届かない。
- [projector.js](../shorts/projector.js) は本編の `U.line`・`B.cue`・`H.wait` などの入口を外から包み、合図と時刻を拾う。この名前を変えるときは一緒に直す。
- 演出は時計を進めて動くので、時刻を戻す時と、くりかえす時は場面を作りなおす。短くて0.3秒、長いもので2秒あまり待つ。
- `http.server` は機械が混むと接続を断ることがある。画面は部品と絵を自分で取りなおす。それでも開かなければ読みこみなおす。
- BGMは鳴らさない。効果音は速さを変えても音の高さや長さは変わらない。
- 直接 `shorts.html` を開いた時（`file:`）は本編を読めないため、配信の案内だけを出す。
- 大きな挿絵の、開く前と閉じた後のコマは、舞台全体を映す。

## 本編側への申し送り

今回、`js/` と章のデータは一行も変えていない。統合が落ち着いたら、次を移すと直しやすくなる。

| 場所 | いま | 移すなら |
|---|---|---|
| `js/ch2-art.js` の `closeUp`・`card`・`token`・`road` など | 背景・小物と同じファイルに挿絵が同居 | 挿絵だけを `js/ch2-cuts.js` へ |
| `js/ch2-acting.js`・`js/ch2-details.js` | 台詞の一節 `text.includes('…')` で挿絵を出す | 台本の `@cue` に移すと、台詞を直しても絵が外れない |
| `js/cast.js` の `line` | 第一章の仕草を台詞の一節で選ぶ | 同上 |

## 並行作業の取り込み

5.12-A-2（`phase5-12-a2/opening` d2023cf）と 5.12-A-3（`phase5-12-a3/lantern` ec47bf0）のコミット済みの状態に、この制作室を重ねて予行した。**`lab/cinematics/` はどちらも変えていないので、ファイルの競合はない。**台帳の追従だけが要る。

1. 2工程を統合した後に、このブランチを統合する。
2. `node lab/cinematics/tools/shorts_audit.cjs` を走らせる。「未登録」は足す、「目印が見つかりません」は直すか外す。
3. 下の表を台帳に反映し、`shorts.py --images <管理ID…>` で一覧の絵を撮る。
4. 検査を通し、`--write` で一覧を書きなおす。

| 取り込み元 | 予行の結果 | 台帳ですること |
|---|---|---|
| 5.12-A-2（序盤） | 今の95作品はすべてそのまま映る | 新しい合図 `frost`・`frostLetter`（霜の窓）、`snowthrow`（雪玉）、`mortenIn`（モルテン先生の登場）、`finTag`・`lottaTag`（名札）を `w1`〜`w3` あたりの物語の順に足す |
| 5.12-A-3（ランタン） | 92作品はそのまま映る。無くなった合図の3作品だけが映らない | `2-e1c-mark`・`2-e1c-panes`・`2-j7-shadow` を外し、`images/shorts/` の同じ名の絵も消す。新しい合図 `solsticeDusk`・`towerWindow`・`waveWindow`・`replyUp`・`replyDown`・`replyAgain`・`waitingWindow`・`dormCall`・`dormJoy`・`welcomeLight` と挿絵 `dutySheet` を足す |

- A-3 はランタンを上げる・下げる状態を記録に持つ。台本に書かれない結果が要る場面は、`fixture` か [projector.js](../shorts/projector.js) の `done` で整える。
- A-2 と A-3 は `js/ch2-stage.js`・`js/ch2-art.js`・`data/act1.js` などを両方が変えている。そこは2工程どうしの統合で解き、制作室はその結果を読むだけにする。
- 予行はコミット済みの内容で行った。その後に変わった分は、手順2の検査が挙げる。
