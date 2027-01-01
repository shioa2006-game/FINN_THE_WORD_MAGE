# 素材・データ一覧

[制作室の説明](../README.md) ・ [データの書式](FORMAT.md) ・ [統合実装ガイド](INTEGRATION.md) ・ [検証記録](VERIFICATION.md)

`tools/catalog.py` が定義と作画の登録から作る。手で直さない。第二章の内容をふくむ。

## 数

| もの | 数 |
|---|---|
| 必須の場面／部分 | 23（ほかに 任意の S10、章末のあと xx）／46 |
| 環境オブジェクト | 55 種 |
| 名札 | 31 枚 |
| 反応文 | 1129 件（もの 453、本人 145、そばの人 208、戦い 94、写し 16、名札の返事 213） |
| 寄り道 | 10 件 |
| 戦い | 必須 7、任意 7 |
| じっけん記録 | 10 件（第一章の 39 に つづく） |
| 演出（@cue） | 54 種 |

<a id="objects"></a>
## 環境オブジェクト

種類 ID は `ObjectArt.kinds` と `Ch2.things` で共通。寸法は舞台（1600×900）の画素。「姿」は `A.paint` の `state`。凍る・焦げる・石・ぬれる・割れる・光る・目ざめは全種共通なので省く。

### 一層　なくしたもの

棚に、一つずつ。どれも持ち主が ちがう

| ID | 名 | 番号 | 姿 | 寸法 | 置く所 |
|---|---|---|---|---|---|
| `lostsock` | 片方のくつ下 | 1 | `normal` 片方だけ、`wet` ぬれる | 58×56 | `tw1` |
| `lostglove` | 片方の手袋 | 1 | `normal` 巨人の手袋 | 92×84 | `tw1` |
| `lostcrown` | 塔の髪かざり | 1 | `normal` 七本の塔 | 74×46 | `tw1` |
| `lostflute` | 木の笛 | 1 | `normal` パンの形 | 70×38 | `tw1` |
| `lostlens` | 片眼鏡 | 1 | `normal` 棚にもたせてある | 46×60 | `tw1` |
| `losthammer` | 金づち | 1 | `normal` 柄に ほった字 | 66×72 | `tw1` |
| `lostreel` | 凧の糸まき | 1 | `normal` 名前は 半分だけ | 58×52 | `tw1` |
| `lostspoon` | 花のスプーン | 1 | `normal` 使いこんである | 34×76 | `tw1` |

### 塔の扉と、二層の小びん

扉は声で開く。小びんは、言いかけて やめた言葉

| ID | 名 | 番号 | 姿 | 寸法 | 置く所 |
|---|---|---|---|---|---|
| `towerdoor` | 塔の扉 | 1 | `normal` 閉じている。取っ手がない、`hear` 耳をすましている、`open` 開いている | 170×250 | `court` |
| `vialrow` | 前髪のしるしの 小びん | 1 | `normal` 二十六本が、すきまなく、`fallen` 落ちたあと。三本に一本だけ のこる | 250×110 | `tw2` |
| `vialbread` | 粉のついた 小びん | 1 | `normal` 「ほんとうは、」、`open` ふたが あいている | 44×70 | `tw2` |
| `vialseven` | 古い 小びん | 1 | `normal` 「ほんとうは、」、`open` ふたが あいている | 44×70 | `tw2` |
| `vialsea` | 潮のしみた 小びん | 1 | `normal` 「ほんとうは、」、`open` ふたが あいている | 44×70 | `tw2` |
| `vialhush` | 札のない 小びん | 1 | `normal` 札がない、`open` ふたが あいている | 44×70 | `tw2` |

### 三層　鐘

水が多いほど、大きいほど、音はひくい

| ID | 名 | 番号 | 姿 | 寸法 | 置く所 |
|---|---|---|---|---|---|
| `bell1` | 一の鐘 | 1 | `lv0` 水なし。いちばん高い音、`lv1` 水 一、`lv2` 水 二、`lv3` 水 三。いちばん低い音、`lv2+ring` 鳴っている | 84×99 | `tw3` |
| `bell2` | 二の鐘 | 1 | `lv0` 水なし。いちばん高い音、`lv1` 水 一、`lv2` 水 二、`lv3` 水 三。いちばん低い音、`lv2+ring` 鳴っている | 88×103 | `tw3` |
| `bell3` | 三の鐘 | 1 | `lv0` 水なし。いちばん高い音、`lv1` 水 一、`lv2` 水 二、`lv3` 水 三。いちばん低い音、`lv2+ring` 鳴っている | 92×108 | `tw3` |
| `bell4` | 四の鐘 | 1 | `lv0` 水なし。いちばん高い音、`lv1` 水 一、`lv2` 水 二、`lv3` 水 三。いちばん低い音、`lv2+ring` 鳴っている | 96×112 | `tw3` |
| `bell5` | 五つ目の鐘 | 1 | `lv0` 水なし。いちばん高い音、`lv1` 水 一、`lv2` 水 二、`lv3` 水 三。いちばん低い音、`lv2+ring` 鳴っている | 80×95 | `tw3` |
| `bellbeam` | 鐘つり台 | 1 | `normal` 鐘を おろした台 | 112×104 | `tw3` |

### 四層　模型の家と、灯り

灯りの字は写る。火の字を写すと、こげる

| ID | 名 | 番号 | 姿 | 寸法 | 置く所 |
|---|---|---|---|---|---|
| `housea` | 模型の家 | 1 | `normal` 灯りがない、`lit` 窓に灯り、`singe` 屋根がこげた、`lit+singe` こげたあとに、灯り | 84×78 | `tw4` |
| `houseb` | 模型の 二階家 | 1 | `normal` 灯りがない、`lit` 窓に灯り、`singe` 屋根がこげた、`lit+singe` こげたあとに、灯り | 84×78 | `tw4` |
| `housec` | 模型の 船小屋 | 1 | `normal` 灯りがない、`lit` 窓に灯り、`singe` 屋根がこげた、`lit+singe` こげたあとに、灯り | 84×78 | `tw4` |
| `everflame` | 消えないろうそく | 1 | `burning` 燃えている。へらない | 44×92 | `tw4` |
| `basin` | 石の水盤 | 1 | `normal` 炎が うつっている、`alone` 何も うつっていない、`empty` 水がない、`boil` 湯になった | 128×66 | `tw4` |

### 踊り場と七層　鏡と灯り

鏡に うつるもの、うつらないもの。灯りの字は、だれにも読めない

| ID | 名 | 番号 | 姿 | 寸法 | 置く所 |
|---|---|---|---|---|---|
| `oldmirror` | 立てかけた 古い鏡 | 1 | `mirage` 鏡の中にだけ、杖がある、`normal` 杖を とりだしたあと | 128×208 | `landing` |
| `greatmirror` | 塔の 大鏡 | 1 | `normal` 夜の窓と灯り。人は うつらない、`ripple` 戦いの前。鏡面が 波うつ、`dim` 見えなくなった、ひと呼吸、`dawn` 夜明けの海 | 250×330 | `tw7` |
| `lampwindow` | 窓の灯り | 1 | `lit` 芯に、読めない字、`lit+weak` 弱っている、`out` 消えている | 120×170 | `tw7` |
| `greyletters` | 灰色の 小さな字 | 1 | `normal` 眠っている、`stir` 目をさまして、うきあがる | 118×48 | 演出・会話 |

### 五層・六層　七人の部屋

七つの席と、七つの茶わん。紙は、半分だけ

| ID | 名 | 番号 | 姿 | 寸法 | 置く所 |
|---|---|---|---|---|---|
| `roundtable` | 円い卓 | 1 | `normal` 七つの くぼみ | 330×120 | `tw5` `tw6` |
| `sevenchair` | 塔のしるしの いす | 1〜7 | `normal` 向きと 布の色が、七つとも ちがう | 70×116 | `tw6` `tw7` |
| `halfpaper` | 半分に やぶれた紙 | 1 | `normal` 右半分がない | 92×62 | `tw5` |
| `seventea` | 七つの茶わん | 1 | `full` まだ 湯気が 立っている、`empty` 飲みほした、または かわいた | 278×82 | `tw6` |
| `guestbook` | 来客の帳面 | 1 | `normal` 右のページは まっしろ、`signed` 三人の名前が 入った | 110×60 | `tw6` |

### 凍った湖

氷の中に うつるもの、氷の上を すべるもの

| ID | 名 | 番号 | 姿 | 寸法 | 置く所 |
|---|---|---|---|---|---|
| `iceboat` | 小舟 | 1 | `mirage` 氷の中に、うつっているだけ、`normal` 氷の上に、ほんものの小舟 | 214×82 | `lake` |
| `icehole` | 釣りの穴 | 1 | `open` 水が見える。糸は たれていない、`shut` 氷が はった | 124×46 | `lake` |
| `sledge` | 紺の そり | 1 | `normal` 薬箱と毛布 | 150×74 | `west` |
| `iceblock` | 氷の かたまり | 1 | `cold` 切りだした氷、`melt` とけて、角が丸くなった | 120×92 | `lake` |
| `wintercart` | 港からの 荷車 | 1 | `normal` 船の板で なおしてある、`snowy` 雪をかぶっている | 214×128 | `west` |

### フィンの家

すりへった所が、だれの場所かを 教えてくれる

| ID | 名 | 番号 | 姿 | 寸法 | 置く所 |
|---|---|---|---|---|---|
| `homehearth` | 炉 | 1 | `lit` 燃えている、`out` 消えて、灰だけ | 196×170 | `home` |
| `grandchair` | じいちゃんの いす | 1 | `normal` 右の ひじかけだけ つやつや | 108×134 | `home` |
| `oneseat` | だれの席でもない いす | 1 | `normal` ほこりが ない | 78×112 | `home` |
| `heightpost` | 背くらべの 柱 | 1 | `normal` 青はフィン、赤はティルダ | 74×236 | `home` |
| `taggedpot` | なべ | 1〜2 | `boil` ぐつぐつ いっている、`still` 火が 消えた、`empty` からっぽ | 98×86 | `home` |
| `wallclock` | とけい | 1 | `normal` 止まっている、`run` ちっく、ちっく | 74×128 | `home` |

### 冬だけのもの

春には、なくなる

| ID | 名 | 番号 | 姿 | 寸法 | 置く所 |
|---|---|---|---|---|---|
| `frostpane` | 霜の窓 | 1〜2 | `cold` 霜の花の中に、ミラの字、`melt` 霜がとけて、字だけ うすく残る | 150×168 | `lounge` `class` |
| `laundry` | 洗濯かごの 山 | 1〜2 | `normal` ゆっくり、上がったり 下がったり、`still` 動かない | 190×134 | `lounge` |
| `bonebox` | 標本の箱 | 1 | `normal` ふたが のっている、`open` ふたを あけた | 96×78 | `class` |
| `icefountain` | 凍った 噴水 | 1 | `cold` しぶきの かたちのまま。芯の氷に、ミラの字、`melt` また、水がまわりだした | 210×176 | `court` |
| `snowheap` | 雪かきの山 | 1〜2 | `cold` スコップが さしてある、`melt` とけた | 128×82 | `west` `court` `hill` `town` `village` |
| `snowman` | 雪だるま | 1〜7 | `cold` どれも、顔が ちがう、`melt` 少し やせた | 88×122 | `court` `village` |
| `snowwork` | 広場の 雪の山 | 1 | `cold` これから、作品になる、`hard` かたく しまった、`bloom` 花が さいた、`melt` とけて ひくくなった | 190×130 | `town` |
| `feastseat` | だれも すわらない席 | 1 | `normal` 灯りが 一つ、`bright` 灯りが 大きくなった、`out` 灯りが 消えている | 128×128 | `town` |
| `icefall` | 氷の柱 | 1 | `cold` 奥に、ミラの字、`icelight` 光が すけて、うらの ぬぐったあとが見える、`melt` また 流れだした | 132×280 | `gorge` |

### うつりもの

うつっているのに、どこにも ない物

| ID | 名 | 番号 | 姿 | 寸法 | 置く所 |
|---|---|---|---|---|---|
| `reflection` | うつりもの | 1〜4 | `normal` 氷や窓に、うつっているだけ、`real` あらわれた、本物 | 74×62 | `court` `library` `hill` `town` |

### 本編の小道具

本編で独自に描く小道具のうち、舞台上で選べるもの。七層の `lampwindow` は道の灯りとして常に点灯する。

| ID | 名 | 寸法 | 場所 / 対象 |
|---|---|---|---|
| `mittenL` | 左の手袋 | 58×72 | class / pupilAL、class / lottaL、class / axelL |
| `mittenR` | 右の手袋 | 58×72 | class / lottaR、class / axelR、class / pupilAR |
| `woolHat` | 毛糸の帽子 | 94×76 | class / axelHat、class / pupilAHat、class / lottaHat |
| `starPaper` | 厚紙の星 | 104×100 | class / star1、class / star2、class / star3、town / giftStar |
| `featherPen` | 浮いている羽根 | 64×89 | class / featherPen |
| `wall5` | 壁の継ぎ目 | 196×155 | tw5 / wall5 |
| `arrowNear` | 手前の氷の矢印 | 165×95 | west / arrowNear |
| `arrowFar` | 奥の氷の矢印 | 165×95 | west / arrowFar |
| `marketLantern` | ランタン | 108×166 | tw7 / towerLamp、lounge / marketLamp |

<a id="places"></a>
## 場所

背景の姿は A-2 の `WinterGrounds` の動作 ID。どれを出すかは `Ch2.view(w, 場所)`。

| ID | 名 | 開く条件 | 三人の位置 | 背景の姿 | 置く物（条件） | 第一章から残す物 |
|---|---|---|---|---|---|---|
| `tw1` | 一層　なくしたもの | step>=o2 | 400, 610 | idle | lostsock〔!took〕 lostglove〔!took〕 lostcrown〔!took〕 lostflute〔!took〕 lostlens〔!took〕 losthammer〔!took〕 lostreel〔!took〕 lostspoon〔!took〕 granstone terapost brooch〔left:brooch〕 chair〔left:chair〕 duck〔left:duck〕 easel〔left:easel〕 gravestone〔left:gravestone〕 nameplate〔left:nameplate〕 |  |
| `tw2` | 二層　言いそびれた言葉 | step>=o3 | 400, 610 | idle | vialrow〔!vialfall〕 axel〔step=o3\|step=o3b〕 vialbread〔!v_bread〕 vialseven〔!v_seven〕 vialsea〔!v_sea〕 vialhush〔f_mogomogo&!v_hush〕 lumilamp tw2cat |  |
| `tw3` | 三層　歌われなくなった歌 | step>=q1 | 345, 620 | idle | bell1 bell2 bell3 bell4 bell5 tubwater bellbeam |  |
| `tw4` | 四層　消えた村 | step>=q2 | 340, 597 | dark lit | house1 house2 house3 house4 house5 house6 house7 house8 house9 everflame basin |  |
| `tw5` | 五層　忘れられた約束 | step>=j1b | 382, 607 | idle storm road | roundtable halfpaper wall5〔step>=j5〕 fire5 |  |
| `tw6` | 六層　だれも来ない部屋 | step>=j5b | 382, 607 | idle | fire6 table6 chair1 chair2 chair3 chair4 chair5 chair6 chair7 seventea guestbook |  |
| `tw7` | 七層　灯りの窓 | step>=j6 | 363, 618 | night mirror dawn morning | greatmirror〔!step>=j7〕 lampwindow〔!step>=j7〕 lampwindow〔step>=j7〕 kagebito〔step>=j7〕 towerLamp〔step>=j7〕 watchChair〔step>=j7b〕 |  |
| `landing` | 影の踊り場 | step>=q4 | 360, 640 | idle dawn | oldmirror kage |  |
| `lake` | みずうみ | lake | 330, 640 | morning reflection | icehole hegel〔step>=y2〕 iceboat〔!m_boat〕 boat〔m_boat〕 iceblock hidekids〔step>=y2〕 |  |
| `west` | ソルベリの西口 | step>=e1b | 380, 620 | day night storm | lamper〔step=e1b\|step=j2〕 handLamp〔step=e1b\|step=j2〕 westPole arrowNear arrowFar roadSnow〔step=j2&!snowclear〕 wintercart〔step=j2&!passed1〕 sledge〔step=j2&!passed2〕 einar〔step=j2&passed1&passed2〕 greta〔step=j2&passed1&passed2〕 maren〔step=j2&passed1&passed2〕 |  |
| `home` | フィンの家 | step>=y2 | 379, 610 | evening morning | homehearth taggedpot grandchair oneseat heightpost wallclock yorn tilda einar〔step=y2〕 greta〔step=y2〕 maren〔step=xx〕 |  |
| `lounge` | 談話室 | はじめから | 542, 592 | day original | frostpane tildaletter〔step=w1〕 memo2〔step>=m1&!memo2〕 laundry〔step=w4&!found〕 pupilA〔step=w4〕 pupilB〔step=w4&found\|step=o1\|step=o4\|step>=m1&!step>=e1\|step=x1&!night\|step=x1b〕 pupilB〔step>=w5&!step>=o1\|step>=e1&!step>=j1\|step>=j4&!step>=y1\|step=x1&night〕 marketLamp〔step>=w5&!step>=o1\|step>=e1&!step>=j1\|step>=j4&!step>=y1\|step=x1\|step=x1b\|step=xx〕 | fireplace musicbox lcup lcan |
| `court` | 学院の中庭 | step>=w2 | 434, 593 | lit day night original | icefountain〔!night〕 memo1〔step>=m1&!memo1〕 m_star〔!night&knows:mira&!m_star〕 sm1〔step>w2〕 sm2〔step>w2〕 sm3〔step>w2〕 sm4〔step>w2〕 sm5〔step>w2〕 sm6〔step>w2〕 sm7〔step>w2〕 heap1〔!dug1〕 pupilA〔step=w2\|step>=w5&!step>=m1&!night〕 pupilC〔step=w2〕 axel〔step=w2\|step>=m1&!night&!step=x2&!step=xx〕 axel〔step=xx〕 morten〔step=w2&f_snowball&snow_morten〕 odile〔step=o1c\|step=j3b〕 brun〔step>=m1&!night〕 hidekids〔free&!q_hide&!night〕 hk1〔q_hide&!q_hide2&!night〕 hk2〔q_hide&!q_hide2&!night〕 hk3〔q_hide&!q_hide2&!night〕 hk4〔q_hide&!q_hide2&!night〕 hk5〔q_hide&!q_hide2&!night〕 hk6〔q_hide&!q_hide2&!night〕 hk7〔q_hide&!q_hide2&!night〕 towerdoor〔night&step>=o1c〕 noticeboard〔step>w2〕 | lion |
| `hall` | 大広間 | step>=o1b | 430, 580 | day original | pupilC〔step>=m1〕 odile〔!step=o1c&!step=j3b&!step=x2〕 morten〔step=o1b〕 hallfire memo4〔step>=m1&!memo4〕 coldseat | hooks portrait soup |
| `class` | ウル語教室 | step>=w3 | 393, 594 | day original | morten〔!step=o1b〕 axel〔step>=w3&!step>=w4〕 pupilA〔step>=w3&!step>=w4〕 pupilAL〔step>=w3&!step>=w4〕 axelHat〔step>=w3&!step>=w4〕 lottaR〔step>=w3&!step>=w4〕 axelR〔step>=w3&!step>=w4〕 lottaL〔step>=w3&!step>=w4〕 pupilAHat〔step>=w3&!step>=w4〕 lottaHat〔step>=w3&!step>=w4〕 pupilAR〔step>=w3&!step>=w4〕 axelL〔step>=w3&!step>=w4〕 classpane〔step=m1〕 readLamp〔step=m1&!stars〕 featherPen〔step=m1&!stars〕 pale2〔step=m1&!stars&paleAsk〕 star1〔step=m1&!stars〕 star2〔step=m1&!stars〕 star3〔step=m1&!stars〕 pupilA〔step>=m1&stars&!step=x2〕 classbowl〔step>=m1&stars&!step=x2〕 teacup〔step>=m1&stars&!step=x2〕 dragonbone〔step>=m1&stars&!step=x2〕 jarfrog〔step>=m1&stars&!step=x2〕 globe〔step>=m1&stars&!step=x2〕 boxj〔step>=m1&stars&!step=x2〕 memo5〔memo1&memo2&memo3&memo4&!memo5〕 axel〔step=x2〕 pupilA〔step=x2〕 pupilB〔step=x2〕 pupilB〔step=xx〕 odile〔step=x2&white_pupilB〕 | broom |
| `library` | 大図書館 | step>=w5 | 400, 590 | day original | hegel〔!step>=y2〕 libra m_book〔knows:mira&!m_book〕 pale1〔q_libra&!pale1〕 pale2〔q_libra&!pale2&!step=m1〕 pale3〔q_libra&!pale3〕 bowl memo3〔step>=m1&!memo3〕 | dict rl1 rl2 lpile ladder chainbook |
| `greenhouse` | 大温室 | step>=w5 | 380, 590 | day original | seedling | mogo sunflower tulip fern cactus sack can bigkabu |
| `hill` | 風車の丘 | step>=m1 | 350, 590 | day original | pond m_cock〔knows:mira&!m_cock〕 petter heap2〔!dug2〕 korobi〔stands:korobi〕 fubuki〔step>=x1&!f_fubuki〕 | windmill inga hcat scarecrow signpost |
| `town` | ソルベリの町 | step>=m1 | 450, 611 | festival day after original | pole1〔!step=j3&!step=y1〕 pole2〔!step=j3&!step=y1〕 pole3〔!step=j3&!step=y1〕 pole4〔!step=j3&!step=y1〕 pole5〔!step=j3&!step=y1〕 pole6〔!step=j3&!step=y1〕 uncle〔!step=j3&!step=y1〕 borg〔!step=j3&!step=y1〕 well〔!step=j3&!step=y1〕 hanne〔!step=j3&!step=y1〕 lamper〔!step=e1b&!step=j2&!step=j3&!step=y1〕 mike〔!step=j3&!step=y1〕 m_bread〔knows:mira&!m_bread&!step=j3&!step=y1〕 heap3〔!dug3&!step=j3&!step=y1〕 heap4〔!dug4&!step=j3&!step=y1〕 snowwork〔step>=j3b&!step=y1〕 feastseat〔step=j3\|step=y1〕 barrel〔!step=j3&!step=y1〕 olad〔!step=j3&!step=y1〕 roofsnow〔!step=j3&!step=y1〕 einar〔step=j3\|step=y1〕 greta〔step=j3\|step=y1〕 yorn〔step=j3\|step=y1〕 tilda〔step=j3\|step=y1〕 maren〔step=j3〕 pupilB〔step=j3〕 giftStar〔step=j3〕 readLamp〔step=j3〕 |  |
| `village` | ミルデ村 | step>=y2 | 400, 580 | day original | vsnow heap5〔!dug5〕 | cow vcat cart |
| `forest` | シダルの森 | step>=m1 | 350, 590 | day original | u1〔!f_usagi3〕 u2〔!f_usagi3〕 u3〔!f_usagi3〕 | bigtree owl mr1 mr2 log |
| `gorge` | 石橋の谷 | step>=m1 | 350, 590 | day original | icefall | bridge grock gpillar gbush |
| `ruin1` | しずかな書庫 | step>=m1 | 350, 595 | 第一章の背景 | papers | tor1 tor2 tor3 tor4 oldlamp door rpil |
| `ruin2` | 名のない間 | step>=m1 | 400, 590 | 第一章の背景 |  | nest |

<a id="steps"></a>
## 進行

段階 `snow` → `tagging` → `night1` → `errand` → `night2` → `eve` → `solstice` → `morrow` → `thaw` → `spring` → `after`。自由に歩ける段階は `errand` `eve` `thaw` `after`。

| 進行 ID | 段階 | 場所 | 題・めあて | 成立の判定 |
|---|---|---|---|---|
| `w1` | snow | lounge | **雪だ！** 窓の霜を とかして、外を見よう | `w=>!w.s('frostpane').ice\|\|!!w.s('frostpane').hid` |
| `w2` | snow | court | **魔法使いの雪合戦** 飛んでくる 雪玉を なんとかしよう | 戦いが終わる（snowball） |
| `w3` | snow | class | **名前を使う魔法** リヴが 書いた札で、リヴを 浮かせよう | `(w,c)=>C.named(c,'pupilA')&&w.s('pupilA').up` |
| `w3b` | snow | class | リヴの札で 持ち物三つを 一度に浮かせよう | `(w,c)=>c.who?.owner==='pupilA'&&c.words.some(t=>t.w==='ruf'&&!t.neg)&&C.clothes(w,'pupilA').every(e=>e.s.up)` |
| `w3c` | snow | class | （進みぐあいで かわる） | morten「授業を終える」 `w=>w.F('lessonDone')` |
| `w4` | snow | lounge | **一枚目の名札** （進みぐあいで かわる） | `w=>w.F('nilsBlank')&&w.has('fin')&&w.has('lotta')` |
| `w5` | tagging | lounge | **ここにいるよ** 塔の人に 気づいてもらおう | `w=>C.lanternLit(w.g('marketLamp'))` |
| `w5b` | tagging | lounge | 灯した ランタンを 浮かせてみよう | `w=>C.lanternAnswer(w)` |
| `w5c` | tagging | lounge | ランタンを 下ろして 塔の窓を 見よう | `w=>C.lanternAnswer(w)` |
| `w5d` | tagging | lounge | もう一度 ランタンを 浮かせよう | `w=>C.lanternAnswer(w)` |
| `o1` | night1 | lounge | **名前を聞く扉** ゆうべの 塔のことを 聞いてみよう | 到着して会話を読む |
| `o1b` | night1 | hall | 校長に ゆうべの話をしよう | 到着して会話を読む |
| `o1c` | night1 | court | 塔の扉に さわって 三人で 名のろう | towerdoor「三人で名のる」 `w=>w.F('doorOpen')` |
| `o2` | night1 | tw1 | **なくしたもの** 棚に並んだ 八つの影の 持ち主をあらわそう | `w=>C.LOST.every(id=>w.g(id)&&!w.s(id).hid)` |
| `o2b` | night1 | tw1 | 離ればなれの 手袋を 止めよう | 戦いが終わる（katappo） |
| `o2c` | night1 | tw1 | 「オ」のくつ下を 送るか、かごに 入れよう | lostsock「かごに入れる」 `w=>w.F('packed')\|\|w.F('sentSock')` |
| `o3` | night1 | tw2 | **二十六本のありがとう** びんから逃げた 声を つかまえよう | 戦いが終わる（mogomogo） |
| `o3b` | night1 | tw2 | 声を聞いて、言えなかった お礼を一つ 送ろう | `w=>w.F('voice_sent')` |
| `o4` | night1 | lounge | **スープを三回あたためた** 四人で 晩ごはん | 到着して会話を読む |
| `m1` | errand | class | **火を使わずに、星を光らせる** （進みぐあいで かわる） | star1 / star2 / star3「三つの星を仕上げる」 `w=>w.F('stars')` |
| `q1` | night2 | tw3 | **歌われなくなった歌** 段の順に 四つの鐘を 低くしよう | `w=>sorted(w).every((e,i,a)=>!e.s.ice&&!e.s.hid&&(!i\|\|C.pitch(e)>C.pitch(a[i-1])))` |
| `q1b` | night2 | tw3 | コウモリを しずめよう | 戦いが終わる（tsurara） |
| `q2` | night2 | tw4 | **灯りのない村** （進みぐあいで かわる） | `w=>C.HOMES.every(id=>w.s(id).light&&!w.s(id).hid)` |
| `q3` | night2 | tw4 | **光を集めるカラス** 光を集める カラスを 止めよう | 戦いが終わる（karasu） |
| `q4` | night2 | landing | 鏡にしかない 杖を 本物にしよう | `w=>w.s('oldmirror').real\|\|w.F('staff_real')` |
| `e1` | eve | town | **市のしたく** 屋台に 星を飾ろう | 到着して会話を読む |
| `e1b` | eve | west | 西口の曲がり角を 覚えておこう | 到着して会話を読む |
| `e1c` | eve | lounge | 明日の当番を 確かめよう | 到着して会話を読む |
| `j1` | solstice | town | **忘れられた約束** 冬至の市が 始まった！ | 到着して会話を読む |
| `j1b` | solstice | tw5 | 紙を握っている 石の指を ほどこう | 戦いが終わる（yubikiri） |
| `j2` | solstice | west | **灯りが、道になる夜** （進みぐあいで かわる） | `w=>w.F('passed1')&&w.F('passed2')` |
| `j3` | solstice | town | **父さんと母さんに見せたい魔法** 家族に 見せたい魔法を 唱えよう | `w=>w.F('shownMagic')` |
| `j3b` | solstice | court | 中庭で ロッタか ニルスと 話して 塔へ | lotta / nils「三人で塔へ」 `w=>w.F('depart')` |
| `j4` | solstice | court | **名札帳の空欄** ニルスの姿を 戻そう | `(w,c)=>C.hitBy(c,'nils')&&!w.s('nils').hid` |
| `j5` | solstice | tw5 | **だれも来ない部屋** 五層の中に 隠れている部屋を あらわそう | `w=>w.g('wall5')&&!w.s('wall5').hid` |
| `j5b` | solstice | tw6 | 来客帳に さわって 三人で 名前を 書こう | guestbook「三人で署名する」 `w=>w.F('signed')` |
| `j6` | solstice | tw7 | **大鏡** 大鏡が 写す番に 注意しよう | 戦いが終わる（kagami） |
| `j6b` | solstice | tw7 | 大鏡に ニルスを 映そう | `w=>w.F('mirror3')` |
| `j7` | solstice | tw7 | **影の人の、最初の冬** 窓辺の ランタンで オーケに 返事をしよう | `w=>C.lanternAnswer(w)` |
| `j7b` | solstice | tw7 | 今夜は 三人が 灯り番 | 到着して会話を読む |
| `y1` | morrow | town | **ミルデ村から、雪どけまで** 店先で 家族と合流しよう | 到着して会話を読む |
| `y2` | morrow | home | 学院へ 戻るときは 家で 家族と 話そう | einar / greta / yorn / tilda「学院へ戻る」 `w=>w.F('leaveHome')` |
| `x1` | thaw | lounge | （進みぐあいで かわる） | fireplace「春休み前の最後の登校日へ」 `w=>w.F('lastDay')` |
| `x1b` | thaw | lounge | オーケと 話して 名札帳から お手本を えらぼう | pupilB「ペンを 受け取る」 `w=>w.F('wroteArm')` |
| `x2` | spring | class | **点呼** 名札帳の 一枚目で オーケを 呼ぼう | `w=>w.F('white_pupilB')` |
| `xx` | after | class | 砂丘へ発つ 春休みまで、自由に 歩こう | クリア後の自由探索 |

<a id="tags"></a>
## 名札

`id` は人物・生きものの ID と同じ。必ずもらうものに ●。

| ID | 名 |  | いつから | 所 | もらいかた |
|---|---|---|---|---|---|
| `pupilB` | オーケ | ● | w4 | 談話室 | 必ず通る場面 |
| `lotta` | ロッタ | ● | w4 | 談話室 | 必ず通る場面 |
| `fin` | フィン | ● | w4 | 談話室 | 必ず通る場面 |
| `morten` | モルテン |  | w5 | ウル語教室 | 名札を たのむ |
| `johanna` | ヨハンナ |  | m1 | ウル語教室 | 名札を たのむ |
| `odile` | オーディル |  | o1b | 大広間 | 名札を たのむ |
| `axel` | アクセル |  | m1 | 学院の中庭 | 名札を たのむ |
| `maren` | マーレン |  | j3 | ソルベリの町 | 名札を たのむ |
| `yorn` | ヨルン |  | j3 | ソルベリの町 | 名札を たのむ |
| `tilda` | ティルダ |  | j3 | ソルベリの町 | 名札を たのむ |
| `nils` | ニルス | ● | j4 | 学院の中庭 | 必ず通る場面 |
| `einar` | エイナル | ● | y2 | フィンの家 | 必ず通る場面 |
| `greta` | グレタ | ● | y2 | フィンの家 | 必ず通る場面 |
| `pupilA` | リヴ |  | w5 | 学院の中庭 | 名札を たのむ |
| `pupilC` | シグネ |  | m1 | 大広間 | 名札を たのむ |
| `hegel` | ヘーゲル |  | w5 | 大図書館 | 名札を たのむ |
| `mogo` | モグ翁 |  | w5 | 大温室 | 名札を たのむ |
| `hidekids` | かくれんぼ組 |  | m1 | 学院の中庭 | 寄り道「かくれんぼの七人目」 |
| `brun` | ブリュン |  | x1 | 学院の中庭 | 勝つ |
| `libra` | リブラ |  | m1 | 大図書館 | 寄り道「見習い司書の冬」 |
| `hanne` | ハンネ |  | m1 | ソルベリの町 | 名札を たのむ |
| `uncle` | バルドル |  | m1 | ソルベリの町 | 名札を たのむ |
| `borg` | ボルグ |  | m1 | ソルベリの町 | 名札を たのむ |
| `lamper` | オーレ |  | m1 | ソルベリの町 | 名札を たのむ |
| `inga` | インガ |  | m1 | 風車の丘 | 名札を たのむ |
| `petter` | ペッテル |  | m1 | 風車の丘 | 名札を たのむ |
| `petterbro` | トマス |  | m1 | 風車の丘 | 寄り道「とどかない糸まき」 |
| `mike` | ミケ |  | m1 | ソルベリの町 | 寄り道「ミケの三匹」 |
| `kitten1` | コケ |  | m1 | ソルベリの町 | 寄り道「ミケの三匹」 |
| `kitten2` | コイシ |  | m1 | ソルベリの町 | 寄り道「ミケの三匹」 |
| `kitten3` | コショウ |  | m1 | ソルベリの町 | 寄り道「ミケの三匹」 |

名札をもらえない相手：石の獅子、kage。

<a id="fights"></a>
## 戦い

相手の数字は `data/beasts.js`、組は `data/fights.js`。`art` は A-2 の絵の ID。

| 組 |  | 所 | 相手（art・HP・攻） | ほかの終わりかた |
|---|---|---|---|---|
| `snowball` | 必須 | 学院の中庭 | アクセル（`yukiaxel`・`axel`・80・12）、リヴ（`yukipupilA`・`pupilA`・52・9）、シグネ（`yukipupilC`・`pupilC`・52・9） | 宙の 小玉は まとめて、地面の 大玉は 直接。／宙の 小玉は まとめて、地面の 大玉は 直接。／宙の 小玉は まとめて、地面の 大玉は 直接。 |
| `katappo` | 必須 | 一層　なくしたもの | かたっぽ×2（`katappo`・`katappo`・92・18） | 大技の番が、二つ いっしょに 来る。 |
| `mogomogo` | 必須 | 二層　言いそびれた言葉 | もごもご×3（`mogomogo`・`mogomogo`・58・13） | 予告の とちゅうまでの 言葉から、だれに 言いたいのかを 考えよう。 |
| `tsurara` | 必須 | 三層　歌われなくなった歌 | つららコウモリ×4（`tsurara`・`tsurara`・50・16） | 四ひきとも、水の字を もっている。まとめて えらべば、一度に とどく。 |
| `karasu` | 必須 | 四層　消えた村 | わすれガラス×2（`karasu`・`karasu`・130・21） | 取られた言葉は、二巡で もどる。 |
| `yubikiri` | 必須 | 五層　忘れられた約束 | ゆびきりの 右手（`yubikiriR`・`yubikiri`・228・18）、ゆびきりの 左手（`yubikiriL`・`yubikiri`・228・19） | 「はりせんぼん」は、三人 みんなに 来る。／「げんまん」は、一人へ 重く 来る。 |
| `kagami` | 必須 | 七層　灯りの窓 | 大鏡（`kagami`・`kagami`・560・40） | 「うつす」番に 鏡にかけた言葉が、つぎの番に 返ってくる。 |
| `usagi3` | 任意 | シダルの森 | 冬毛のツノウサギ×3（`snowUsagi`・`snowUsagi`・20・5） | 秋と、おなじ くせ。……こちらは、強くなった。 |
| `korobi` | 任意 | 風車の丘 | ころび雪だるま（`korobi`・`korobi`・210・22） | ころぶたびに 大きくなる。小さくするか、とかすか。 |
| `axel2` | 任意 | 学院の中庭 | アクセル（`axel2`・`axel`・240・40） | こちらが 息をつくと、つぎに 大技を ためてくる。 |
| `brun2` | 任意 | 学院の中庭 | ブリュン先生（`brun2`・`brun`・520・42） | 五つの型は、いつも おなじ順。五の型のあとは、すきが できる。 |
| `nushi` | 任意 | みずうみ | 湖の主（`nushi`・`nushi`・780・49） | もぐった次は、氷の下から 大技が くる。 |
| `fubuki` | 任意 | 風車の丘 | はぐれ吹雪（`fubuki`・`fubuki`・715・46） | 「まっしろ」の番に、灯りが あれば 風は よわまる。 |
| `three` | 任意 | 影の踊り場 | 鏡のフィン（`mirrorFin`・`mirrorFin`・230・24）、鏡のロッタ（`mirrorLotta`・`mirrorLotta`・250・21）、鏡のニルス（`mirrorNils`・`mirrorNils`・210・16） | あなたが 最近 となえた、ちがう文を つかってくる。／四回目に、かついだら 大技。／かくれたら、つぎは 大技。『ノン・ニル』で 見つけられる。 |

<a id="sides"></a>
## 寄り道

| ID | 題 | たのむ人・所 | はじまる条件 | めあて | 経験 |
|---|---|---|---|---|---|
| `reading` | ロッタの朗読の時間 | リヴ・ウル語教室 | step>=m1&at:class&stars&!step=x2 | 火の魔法で、教室の水を 氷にできる？（リヴ） | 20 |
| `homework` | なべのふだ | ティルダ・フィンの家 | step>=y2&at:home | 湯気でしめった「なべ」の札を 乾かす。（ティルダ） | 15 |
| `kittens` | ミケの三匹 | ボルグ・ソルベリの町 | step>=m1 | いなくなった 子ネコ三匹を、名前で 呼んで さがす。（道具屋の ボルグ） | 15 |
| `reel` | とどかない糸まき | ペッテル・風車の丘 | step>=m1&took&at:hill | 遠い港の 兄に、凧の糸まきを とどける。（ペッテル） | 15 |
| `crown` | 七本の髪かざり | オーディル・大広間 | step>=m1&back_lostcrown&at:hall | かざりの先の 小さな星。中庭で 見かけたら 校長先生へ。 | 15 |
| `libra` | 見習い司書の冬 | リブラ・大図書館 | knows:mira | うすれた本に、おなじ字のある ものから 写す。（見習い司書 リブラ） | 15 |
| `hide` | かくれんぼの七人目 | かくれんぼ組・学院の中庭 | step>=m1&at:court | 一年生の かくれんぼの、おにに なる。（かくれんぼ組） | 15 |
| `memo` | アクセルの覚え書き | memo・学院の中庭 | memo1\|memo2\|memo3\|memo4 | 学院じゅうに 落ちている、アクセルの字の 紙きれを 集める。 | 15 |
| `korobi` | だれの雪だるま | インガ・風車の丘 | step>=m1 | ころがりつづける 雪だるまを、作った人に 会わせる。（粉ひきの インガ） | 15 |
| `snow` | 雪像くらべ | オーレ・ソルベリの町 | step>=j3b&at:town | 広場の雪に 三つまで 言葉を かけて、作品に する。何度でも。（点灯夫の オーレ） | 15 |

<a id="lost"></a>
## 落としもの・小びん・うつりもの

| ID | 名 | 持ち主・相手 | お礼・はたらき |
|---|---|---|---|
| `lostsock` | 片方のくつ下 | オーケ | 会話 |
| `lostglove` | 片方の手袋 | ボルグ | 会話 |
| `lostcrown` | 塔の髪かざり | オーディル | 会話 |
| `lostflute` | 木の笛 | モルテン | @item ringo |
| `lostlens` | 片眼鏡 | ヘーゲル | @item ringo |
| `losthammer` | 金づち | バルドル | @item toji |
| `lostreel` | 凧の糸まき | トマス | 会話 |
| `lostspoon` | 花のスプーン | まだ 返せない | 会話 |
| `vialbread` | 粉のついた 小びん | オーケ | `v_bread` |
| `vialseven` | 古い 小びん | ロッタ | `v_seven` |
| `vialsea` | 潮のしみた 小びん | フィン | `v_sea` |
| `vialhush` | 札のない 小びん | ニルス | `v_hush` |
| `m_star` | うつりもの | 小さな星 |  |
| `m_cock` | うつりもの | 風見どり | @item ringo 2 |
| `m_bread` | うつりもの | かごいっぱいのパン | @item toji 5 |
| `m_book` | うつりもの | 一冊の本 | @read winterbook |
| `iceboat` | うつりもの | 小舟 |  |

<a id="growth"></a>
## 成長・装備・道具

| Lv | いる経験 | HP | 声 | 息 |
|---|---|---|---|---|
| 10 | 1080 | 80 | 37 | 9 |
| 11 | 1330 | 86 | 39 | 10 |
| 12 | 1600 | 92 | 41 | 10 |
| 13 | 1900 | 98 | 43 | 11 |
| 14 | 2230 | 104 | 45 | 11 |
| 15 | 2600 | 110 | 47 | 11 |

| ID | 名 | 部位 | はたらき | 値・もらう所 |
|---|---|---|---|---|
| `tsurara` | つららの杖 | 杖 | 魔法の力 +3。「アク」は さらに +3。とけない つららが、先に 一本。 | 120コイン |
| `kage` | 影ぼうしの杖 | 杖 | 魔法の力 +4。だれのものだったのか、だれも おぼえていない杖。 | q4 |
| `mizukagami` | 水かがみの杖 | 杖 | 魔法の力 +4。「ミラ」の入った文は、声が 一つ 少なくて すむ。 | three |
| `hofu` | 帆布の上着 | 服 | HP +24、声 +4。帆の布で 母さんが 縫って、父さんが 結んだ。 | j3 |
| `yukiwatari` | 雪わたりのコート | 服 | HP +30、声 +4。着ていると、雪が 道を あけてくれる。 | fubuki |
| `suzu` | 猫の鈴 | お守り | HP +10、息 +1、声のもどり +1。ミケの おさがり。 | kittens |
| `rousoku` | 冬至のろうそく | お守り | 一戦に 一度だけ、たおれるところを HP1で こらえる。 | crown |
| `yukidama` | とけない雪玉 | お守り | HP +10、「アク」 +3。ポケットに 入れても、とけない。 | snow |
| `uroko` | みなぞこの うろこ | お守り | HP +14、声 +8。耳に あてると、水の音が する。 | nushi |

| ID | 名 | はたらき | 値 |
|---|---|---|---|
| `toji` | 冬至パン | みんなのHPを 40 回復 | 18 |
| `ringo` | 焼きリンゴ | 声を 24 回復 | 20 |
| `fluff` | 冬毛の ふわふわ | HPを 8 回復。ふかふか。 |  |

<a id="records"></a>
## じっけん記録

| ID | 名 | しるべ |
|---|---|---|
| `c_fire` | 写しの火 | 燃えないものにも、火を 持たせられる。もとの 火は、へらない。 |
| `c_ice` | 写しの氷 | 氷の つめたさは、だれかに 分けられる。 |
| `c_light` | 写しの光 | 灯りは、いくつにでも なる。 |
| `c_sleep` | 写しの眠り | 先に 眠った だれかの、眠けを 借りる。 |
| `c_float` | 写しの羽 | 羽根はなくても、同じように 浮かべる。 |
| `c_stone` | 写しの石 | まだ 言えない字の 力も、ものから 借りられる。 |
| `c_copy` | 写しの写し | 写した字を、もう一度 写すと？ |
| `fade` | 字のうすれ | 写した字は、しばらくすると……。 |
| `real` | うつっているのに ない | 鏡や 氷を、よく 見てみよう。 |
| `drawn` | 持ち主のほうへ | 「どこへ」に、ものの 持ち主を。 |

<a id="events"></a>
## できごとの名（第一章の EV に足すもの）

| ID | 文 |
|---|---|
| `called` | {n}から、返事が あった。 |
| `faint` | ……声が、とおい。{n}の返事は、かすれて 聞こえた。 |
| `noname` | 言葉は、あて先を さがして……もどってきた。名前が、書いてない。 |
| `far` | とおくて、字が かすれた。 |
| `copy` | {n}に「{w}」が 写った。もとの字は、消えていない。 |
| `renew` | {n}の「{w}」の写しが、また 濃くなった。 |
| `clear` | {n}から、写した字が 消えた。 |
| `fade` | {n}の 写した字が、うすれて 消えた。 |
| `real` | うつっていただけの ものが、ことん、と そこに あった。 |
| `nocopy` | その字は、写せない。 |
| `drawn` | {n}が、くいっと 引かれた！ |
| `undrawn` | {n}は、ぴくりとも しない。……ちがう人の ようだ。 |
| `lower` | {n}に 水が 入って、音が ひくくなった。 |
| `raise` | {n}の 水が へって、音が 高くなった。 |
| `brim` | {n}は もう いっぱい。水が こぼれた。 |
| `swap` | {n}と となりの鐘が、入れかわった。 |
| `nooil` | {n}の窓に、ぽっと ともって……すぐ 消えた。油が、ない。 |
| `singe` | {n}の 屋根が、ちりちり こげた！ |
| `unquenched` | {n}は、ゆれただけ。……消えない。 |
| `glide` | {n}が、氷の上を つーーーっと すべっていった！ |
| `tick` | {n}が、ちっく、ちっくと 動きだした。 |
| `blackout` | {n}が、ふっと まっくらに なって……また、もとに もどった。 |
| `deliver` | {n}が、ぴったり 持ち主のところへ！ |
| `returned` | 「それ、ぼくのじゃないよ！」　{n}が 飛んで戻った。 |
| `guideLight` | 道の灯りは 揺るがない。帰ってくる人を 待っている。 |
| `scorched` | {n}の端が ちりっと 焦げた。火は 熱すぎるみたい。 |
| `spare` | 氷の矢印が なくなった！　オーレが 予備を取りつけた。 |

<a id="cues"></a>
## 演出（`@cue`）

絵の対応は A-2 の [照合表](../../visual-phase5-3-a2/INTEGRATION.md)。

| 名 | 場面 | すぐ後の文 |
|---|---|---|
| `white` | w1 はじめ | @cue winterdorm |
| `frost` | w1 おわり | fin:wow\|うわあ……。塔も 屋根も、まっしろだ！ |
| `frostLetter` | w1 おわり | @set seen_frost |
| `snowthrow` | w2 はじめ | fin:wow\|つめたっ！ |
| `mortenIn` | w2 おわり | @set seen_ice |
| `firstTag` | w4 はじめ | fin:happy\|最後の線、紙の端まで 来てる。まさか、書きながら……。 |
| `sleeve` | w4 おわり、j4 はじめ | フィンの ペンを 受けとったニルスが、自分の欄で 手を止めた。袖の先が、すうっと 透けた。 |
| `sleeveEnd` | w4 おわり、j4 はじめ | fin:happy\|うん。空けておくね。 |
| `solsticeDusk` | w5 はじめ | 四人で 冬至の市の 飾りを作っているうちに、日が暮れた。 |
| `towerWindow` | w5 はじめ | lotta:happy\|あっ、ほんとだ！　秋に見つけた、七つ目の塔！ |
| `waveWindow` | w5 はじめ、j7 おわり | lotta:happy\|おーーーーい！！ |
| `replyUp` | w5b おわり | lotta:wow\|あっ！　今の、見た！？ |
| `replyDown` | w5c おわり | nils:wow\|……また、ぼくたちの あとだ。 |
| `replyAgain` | w5d おわり | pupilB:wow\|……返事だ。 |
| `dutySheet` | o1 はじめ | fin:happy\|オーケ、当番表に ランタン 描いたんだね。塔のほうのも 描こうよ。 |
| `dusk` | o1c はじめ | 日暮れ。昼間、噴水があったところに、石の枠の 扉が 立っていた。校長が 手を当てても、びくともしない。 |
| `door_night` | o1c はじめ | -:normal:塔の扉\|……名前を。 |
| `shelf_color` | o2 おわり | lotta:wow\|笛、片眼鏡、花のスプーン……うわっ、左右の手袋だけ 飛びだした！ |
| `basket` | o2c おわり | @set took |
| `thanks26` | o3 はじめ | axel:angry\|見るなーーーーっ！！ |
| `towermap` | o3b おわり | axel:wow\|しまった！　夕食に 呼びに来たんだった！　急げ！ |
| `soup` | o4 はじめ | fin:think\|オーケ、腕の名前、最後の線が……。 |
| `tune` | o4 はじめ、x2 おわり | nils:think\|塔の窓、まだ明るい。……上の人は、いつ寝るんだろう。 |
| `bells4` | q1 おわり | fin:wow\|あの夜、スープを飲んだときの 歌だ！ |
| `lotta_fifth` | q1 おわり | lotta:happy\|……あれ、続きまで 歌えた。五つ目も 光ったよ。 |
| `village_lit` | q2 おわり | 灯りが 道を走った。小さな窓のむこうに、湯気の立つ 食卓が 九つ。 |
| `staff_real` | q4 おわり | @give kage |
| `letters` | e1b はじめ | @set read_marenletter |
| `halfpaper` | j1b はじめ | nils:think\|紙の端が出てる。「お客の間」……あの部屋の名前だ。 |
| `blizzard` | j1b おわり | よろい戸が開いた。夕方の街道に 吹雪。小さな灯りが 二つ、同じ角で 行ったり来たりしている。 |
| `family` | j2 おわり | einar:happy\|フィン！　見えたぞ、おまえの灯り！ |
| `maren_run` | j2 おわり | maren:happy\|ニルス！ |
| `nils_tag` | j4 おわり | ニルスが 自分で名前を書いて、空けてあった欄に とじた。 |
| `chest` | j4 おわり | nils:think\|……あの人にも、名前を呼んでくれる人、いるのかな。 |
| `room6` | j5 おわり | （場面の おわり） |
| `clasp` | j5b おわり | 三人が 名前を書いた。最後に ニルスが 札をかざすと、銀の留め金に 字と重なって 顔が映った。 |
| `mirror3` | j6b おわり | lotta:laugh\|あっはは！　ニルス、寝ぐせ！ |
| `waitingWindow` | j7 はじめ、x1 はじめ | 欠けた星の 留め金が光った。窓の そばに、女の人の影が 立っていた。 |
| `dormCall` | j7 はじめ | fin:happy\|……オーケだ。 |
| `dormJoy` | j7 おわり | nils:happy\|……あんなに、何回も。 |
| `wick` | j7 おわり | （場面の おわり） |
| `shift` | j7b はじめ | ロッタが ふたを取り、ニルスが いすを引いた。フィンは 窓に立った。スープの湯気が、背もたれの 影を通り抜ける。 |
| `sunrise` | j7b はじめ | nils:normal\|……つぎ、ぼくの番だから。 |
| `welcomeLight` | x1 はじめ | pupilB:happy\|……きょうも、いるな。 |
| `writeArm` | x1b おわり | pupilB:happy\|おー、くっきり。朝は これ 読んで、いちばんに 返事するよ。 |
| `awake` | x2 はじめ | リヴが 肩をゆすった。目は、開いている。 |
| `bareArm` | x2 はじめ | オーケは、自分の腕を 見た。 |
| `tag_white` | x2 おわり | フィンは、白くなった札を じっと 見つめた。 |
| `seat` | x2 おわり | ニルスが オーケの隣に いすを引いた。 |
| `finger` | x2 おわり | 談話室で 歌った節だった。オーケの指が、ほんの少し 動いた。 |
| `curtain` | x2 おわり | （場面の おわり） |
| `lottaTag` | tags.js |  |
| `finTag` | tags.js |  |
| `winterdorm` | act1.js |  |

<a id="flags"></a>
## 保存の印

`S.f` に立てる印。`q_寄り道`・`q_寄り道2`（ひきうけた・はたした）、`in_進行`・`ok_進行`、`tower_場所`、`w_戦い`・`c_戦い`・`f_戦い`（倒した・しずめた・終わった）、`back_落としもの`・`own_落としもの`・`clue_落としもの`、`ink_できごと`、`read_読みもの`、`n_…`（回数）は名前の決まりで作る。それ以外を下に。

| 印 | 立てる所 | 見る所 |
|---|---|---|
| `answered` | act5 |  |
| `axel_back` | fights |  |
| `blocked` | 進行側 | act4 |
| `ch1` | 進行側 | ch2 sides carry |
| `dawn` | act5 | ch2 places |
| `day` | 進行側 | act7 |
| `depart` | 進行側 | act4 |
| `doorOpen` | 進行側 | act2 |
| `duel2_open` | sides | fights |
| `dug2` | 進行側 | places |
| `evening` | act1 |  |
| `hide6` | sides | sides |
| `hiding` | act5 | connect |
| `hotbowl` | sides |  |
| `ingagift` | talks carry |  |
| `inkMira` | act3 |  |
| `kage_friend` | sides |  |
| `kit1` | sides | sides |
| `kit2` | sides | sides |
| `kit3` | sides | sides |
| `kit_ask` | sides | sides |
| `kit_right` | sides | sides |
| `korobi_home` | sides |  |
| `lake` | sides | places |
| `lastDay` | 進行側 | ch2 act6 |
| `leaveHome` | 進行側 | act6 |
| `lessonDone` | 進行側 | act1 |
| `liongift` | talks carry |  |
| `m_boat` | sides | places fights |
| `m_book` | 進行側 | places |
| `m_cock` | 進行側 | places |
| `m_seven` | sides |  |
| `m_star` | 進行側 | sides |
| `master` | act5 |  |
| `memo1` | 進行側 | sides |
| `memo2` | 進行側 | sides |
| `memo3` | 進行側 | places sides |
| `memo4` | 進行側 | sides |
| `mirror3` | 進行側 | act5 |
| `nilsAsked` | act6 |  |
| `nilsBlank` | 進行側 | act1 sides |
| `notice5` | act3 | places |
| `okeReply` | 進行側 | act1 sides |
| `packed` | 進行側 | act2 |
| `pale1` | 進行側 | sides places |
| `pale2` | 進行側 | act3 sides places |
| `pale3` | 進行側 | sides places |
| `paleAsk` | act3 | act3 |
| `passed1` | 進行側 | act4 |
| `passed2` | 進行側 | act4 |
| `seen_frost` | act1 |  |
| `seen_ice` | act1 |  |
| `sentSock` | 進行側 | act2 |
| `shownMagic` | 進行側 | act4 |
| `signed` | 進行側 | act5 |
| `snow_morten` | fights |  |
| `snowball_morten` | fights |  |
| `snowbest` | 進行側 | sides |
| `snowclear` | 進行側 | act7 |
| `snowout` | act1 |  |
| `sorted` | 進行側 | act1 act7 |
| `spoon_kept` | 進行側 | sides |
| `staffWorn` | 進行側 | act5 |
| `staff_real` | 進行側 | act3 |
| `starLit` | 進行側 | act3 act7 |
| `stars` | 進行側 | places act3 sides |
| `tagbook` | act1 |  |
| `thawDay` | 進行側 | ch2 |
| `took` | act2 | ch2 sides places |
| `towermap` | act2 | places |
| `v_bread` | act2 | places |
| `v_hush` | act2 | places |
| `v_sea` | act2 | places |
| `v_seven` | act2 | places |
| `vialfall` | 進行側 | places |
| `village_lit` | act3 | places |
| `vitaOpen` | act3 carry |  |
| `voice_sent` | 進行側 | act2 |
| `warned` | act4 |  |
| `white_pupilB` | 進行側 | act6 |
| `wroteArm` | 進行側 | act6 |
