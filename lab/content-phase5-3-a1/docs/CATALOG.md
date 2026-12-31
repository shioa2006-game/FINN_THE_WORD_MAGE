# 素材・データ一覧

[制作室の説明](../README.md) ・ [データの書式](FORMAT.md) ・ [統合実装ガイド](INTEGRATION.md) ・ [検証記録](VERIFICATION.md)

`tools/catalog.py` が定義と作画の登録から作る。手で直さない。第二章の内容をふくむ。

## 数

| もの | 数 |
|---|---|
| 必須の場面／部分 | 26（ほかに 章末のあと xx）／49 |
| 環境オブジェクト | 56 種 |
| 名札 | 31 枚 |
| 反応文 | 1162 件（もの 461、本人 145、そばの人 211、遠よび 17、戦い 99、写し 16、名札の返事 213） |
| 寄り道 | 8 件 |
| 戦い | 必須 8、任意 7 |
| じっけん記録 | 16 件（第一章の 39 に つづく） |
| 演出（@cue） | 36 種 |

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
| `greyletters` | 灰色の 小さな字 | 1 | `normal` 眠っている、`stir` 目をさまして、うきあがる | 118×48 | `tw7` |

### 五層・六層　七人の部屋

七つの席と、七つの茶わん。紙は、半分だけ

| ID | 名 | 番号 | 姿 | 寸法 | 置く所 |
|---|---|---|---|---|---|
| `roundtable` | 円い卓 | 1 | `normal` 七つの くぼみ | 330×120 | `tw5` `tw6` |
| `sevenchair` | 塔のしるしの いす | 1〜7 | `normal` 向きと 布の色が、七つとも ちがう | 70×116 | `tw5` |
| `halfpaper` | 半分に やぶれた紙 | 1 | `normal` 右半分がない | 92×62 | `tw5` |
| `seventea` | 七つの茶わん | 1 | `full` まだ 湯気が 立っている、`empty` 飲みほした、または かわいた | 168×56 | `tw6` |
| `guestbook` | 来客の帳面 | 1 | `normal` 右のページは まっしろ、`signed` 三人の名前が 入った | 110×60 | `tw6` |

### 凍った湖

氷の中に うつるもの、氷の上を すべるもの

| ID | 名 | 番号 | 姿 | 寸法 | 置く所 |
|---|---|---|---|---|---|
| `iceboat` | 小舟 | 1 | `mirage` 氷の中に、うつっているだけ、`normal` 氷の上に、ほんものの小舟 | 214×82 | `lake` |
| `icehole` | 釣りの穴 | 1 | `open` 水が見える。糸は たれていない、`shut` 氷が はった | 124×46 | `lake` |
| `sledge` | 紺の そり | 1 | `normal` 薬箱と毛布 | 150×74 | `lake` |
| `iceblock` | 氷の かたまり | 1 | `cold` 切りだした氷、`melt` とけて、角が丸くなった | 120×92 | `lake` |
| `wintercart` | 港からの 荷車 | 1 | `normal` 船の板で なおしてある、`snowy` 雪をかぶっている | 214×128 | `lake` |

### フィンの家

すりへった所が、だれの場所かを 教えてくれる

| ID | 名 | 番号 | 姿 | 寸法 | 置く所 |
|---|---|---|---|---|---|
| `homehearth` | 炉 | 1 | `lit` 燃えている、`out` 消えて、灰だけ | 196×170 | `home` |
| `grandchair` | じいちゃんの いす | 1 | `normal` 右の ひじかけだけ つやつや | 108×134 | `home` |
| `oneseat` | だれの席でもない いす | 1 | `normal` ほこりが ない | 78×112 | `home` |
| `heightpost` | 背くらべの 柱 | 1 | `normal` 青はフィン、赤はティルダ | 74×236 | `home` |
| `taggedpot` | なべ | 1 | `boil` ぐつぐつ いっている、`still` 火が 消えた、`empty` からっぽ | 98×86 | `home` |
| `wallclock` | とけい | 1 | `normal` 止まっている、`run` ちっく、ちっく | 74×128 | `home` |

### 冬だけのもの

春には、なくなる

| ID | 名 | 番号 | 姿 | 寸法 | 置く所 |
|---|---|---|---|---|---|
| `snowdoor` | 雪で ふさがった戸 | 1 | `cold` ノブだけ 出ている、`melt` とけて、戸が見えた | 176×206 | `lounge` |
| `frostpane` | 霜の窓 | 1 | `cold` 霜の花の中に、ミラの字、`melt` 霜がとけて、字だけ うすく残る | 150×168 | `lounge` |
| `laundry` | 洗濯かごの 山 | 1〜2 | `normal` ゆっくり、上がったり 下がったり、`still` 動かない | 190×134 | `lounge` |
| `bonebox` | 標本の箱 | 1 | `normal` ふたが のっている、`open` ふたを あけた | 96×78 | `class` |
| `icefountain` | 凍った 噴水 | 1 | `cold` しぶきの かたちのまま。芯の氷に、ミラの字、`melt` また、水がまわりだした | 210×176 | `court` |
| `snowheap` | 雪かきの山 | 1〜2 | `cold` スコップが さしてある、`melt` とけた | 128×82 | `court` `hill` `town` `village` |
| `snowman` | 雪だるま | 1〜7 | `cold` どれも、顔が ちがう、`melt` 少し やせた | 88×122 | `court` `village` |
| `snowwork` | 広場の 雪の山 | 1 | `cold` これから、作品になる、`hard` かたく しまった、`bloom` 花が さいた、`melt` とけて ひくくなった | 190×130 | `town` |
| `feastseat` | だれも すわらない席 | 1 | `normal` 灯りが 一つ、`bright` 灯りが 大きくなった、`out` 灯りが 消えている | 128×128 | `town` |
| `icefall` | 氷の柱 | 1 | `cold` 奥に、ミラの字、`icelight` 光が すけて、うらの ぬぐったあとが見える、`melt` また 流れだした | 132×280 | `gorge` |

### うつりもの

うつっているのに、どこにも ない物

| ID | 名 | 番号 | 姿 | 寸法 | 置く所 |
|---|---|---|---|---|---|
| `reflection` | うつりもの | 1〜4 | `normal` 氷や窓に、うつっているだけ、`real` あらわれた、本物 | 74×62 | `court` `library` `hill` `town` |

<a id="places"></a>
## 場所

背景の姿は A-2 の `WinterGrounds` の動作 ID。どれを出すかは `Ch2.view(w, 場所)`。

| ID | 名 | 開く条件 | 三人の位置 | 背景の姿 | 置く物（条件） | 第一章から残す物 |
|---|---|---|---|---|---|---|
| `tw1` | 一層　なくしたもの | step>=o2 | 400, 610 | idle | lostsock〔!took〕 lostglove〔!took〕 lostcrown〔!took〕 lostflute〔!took〕 lostlens〔!took〕 losthammer〔!took〕 lostreel〔!took〕 lostspoon〔!took〕 granstone terapost brooch〔left:brooch〕 chair〔left:chair〕 duck〔left:duck〕 easel〔left:easel〕 gravestone〔left:gravestone〕 nameplate〔left:nameplate〕 |  |
| `tw2` | 二層　言いそびれた言葉 | step>=o3 | 400, 610 | idle | vialrow〔!vialfall〕 axel〔step=o3b〕 vialbread〔!v_bread〕 vialseven〔!v_seven〕 vialsea〔!v_sea〕 vialhush〔f_mogomogo〕 lumilamp tw2cat |  |
| `tw3` | 三層　歌われなくなった歌 | step>=o4 | 345, 620 | idle | bell1 bell2 bell3 bell4 bell5 tubwater bellbeam |  |
| `tw4` | 四層　消えた村 | step>=q2 | 345, 648 | dark lit | house1 house2 house3 house4 house5 house6 house7 house8 house9 everflame basin |  |
| `tw5` | 五層　わすれられた約束 | step>=j1 | 345, 640 | idle storm road | roundtable chair1 chair2 chair3 chair4 chair5 chair6 chair7 halfpaper fire5 |  |
| `tw6` | 六層　だれも来ない部屋 | step>=j5 | 360, 640 | idle | fire6 table6 seventea guestbook |  |
| `tw7` | 七層　灯りの窓 | step>=j6 | 330, 640 | night mirror dawn morning | greatmirror lampwindow kagebito〔step>=j6〕 greyletters |  |
| `landing` | 影の踊り場 | step>=q4 | 360, 640 | idle dawn | oldmirror kage |  |
| `lake` | みずうみ | lake | 330, 640 | morning reflection | icehole hegel〔step>=y2〕 iceboat〔!m_boat〕 boat〔m_boat〕 iceblock hidekids〔step>=y2〕 wintercart〔step=y1b〕 sledge〔step=y1b〕 |  |
| `home` | フィンの家 | step>=y2 | 360, 640 | evening morning | homehearth taggedpot grandchair oneseat heightpost wallclock yorn〔step>=y2〕 tilda〔step>=y2〕 einar〔step=y2／step=y2b／step=y2c／step=y2d〕 greta〔step=y2／step=y2b／step=y2c／step=y2d〕 |  |
| `lounge` | 談話室 | はじめから | 560, 590 | day original | snowdoor〔!snowout〕 frostpane memo2〔step>=m1&!memo2〕 bed〔step=x1〕 marenletter〔step>=x1&!charm_itaino〕 laundry〔step=w4〕 pupilB〔step=w1〕 pupilB〔step>w4&!step=x2〕 pupilA〔step=w4／step=xx〕 | fireplace musicbox lcup lcan lcat |
| `court` | 学院の中庭 | step>=w2 | 430, 580 | lit day night original | icefountain〔!night〕 memo1〔step>=m1&!memo1〕 m_star〔!night&knows:mira&!m_star〕 sm1 sm2 sm3 sm4 sm5 sm6 sm7 heap1〔!dug1〕 pupilA〔step=w2／phase:tagging&step>=w4b／free〕 pupilC〔step=w2／phase:tagging&step>=w4b／free〕 axel〔step=w2／free〕 brun〔step>=m1&!night〕 hidekids〔free&!q_hide〕 hk1〔q_hide&!q_hide2&!night〕 hk2〔q_hide&!q_hide2&!night〕 hk3〔q_hide&!q_hide2&!night〕 hk4〔q_hide&!q_hide2&!night〕 hk5〔q_hide&!q_hide2&!night〕 hk6〔q_hide&!q_hide2&!night〕 hk7〔q_hide&!q_hide2&!night〕 towerdoor〔night〕 noticeboard | lion |
| `hall` | 大広間 | step>=w5 | 430, 580 | day original | hallfire memo4〔step>=m1&!memo4〕 coldseat | hooks portrait soup odile |
| `class` | ウル語教室 | step>=w3 | 400, 585 | day original | box1〔step=w3／step=w3b／step=w4c〕 box2〔step=w3／step=w3b／step=w4c〕 box3〔step=w3／step=w3b／step=w4c〕 box4〔step=w3／step=w3b／step=w4c〕 box5〔step=w3／step=w3b／step=w4c〕 boxj〔step>=m1〕 memo5〔memo1&memo2&memo3&memo4&!memo5〕 | morten teacup dragonbone jarfrog broom globe |
| `library` | 大図書館 | step>=w4b | 400, 590 | day original | hegel〔!step>=y2〕 libra m_book〔knows:mira&!m_book〕 pale1〔q_libra&!pale1〕 pale2〔q_libra&!pale2〕 pale3〔q_libra&!pale3〕 bowl memo3〔step>=m1&!memo3〕 | dict rl1 rl2 lpile ladder chainbook |
| `greenhouse` | 大温室 | step>=w4b | 380, 590 | day original | seedling | mogo sunflower tulip fern cactus sack can bigkabu |
| `hill` | 風車の丘 | step>=m1 | 350, 590 | day original | pond m_cock〔knows:mira&!m_cock〕 petter heap2〔!dug2〕 korobi〔stands:korobi〕 fubuki〔step>=x1&!f_fubuki〕 | windmill inga hcat scarecrow signpost |
| `town` | ソルベリの町 | step>=m1 | 451, 603 | festival day after original | mike〔step>=m1〕 petter〔step=j3／step=j3b〕 m_bread〔knows:mira&!m_bread〕 heap3〔!dug3〕 heap4〔!dug4〕 snowwork〔step>=j3〕 feastseat〔step>=j3〕 barrel olad roofsnow einar〔step=j3／step=j3b〕 greta〔step=j3／step=j3b〕 maren〔step=j3／step=j3b〕 yorn〔step=j3／step=j3b〕 tilda〔step=j3／step=j3b〕 odile〔step=j4〕 | forge anvil uncle borg well hanne lamper pole1 pole2 pole3 pole4 pole5 pole6 |
| `village` | ミルデ村 | step>=y2 | 400, 580 | day original | yorn〔step>=x1〕 tilda〔step>=x1〕 vsnow heap5〔!dug5〕 | cow vcat cart |
| `forest` | シダルの森 | step>=m1 | 350, 590 | day original | u1〔!f_usagi3〕 u2〔!f_usagi3〕 u3〔!f_usagi3〕 | bigtree owl mr1 mr2 log |
| `gorge` | 石橋の谷 | step>=m1 | 350, 590 | day original | icefall | bridge grock gpillar gbush |
| `ruin1` | しずかな書庫 | step>=m1 | 350, 595 | 第一章の背景 | papers | tor1 tor2 tor3 tor4 oldlamp door rpil |
| `ruin2` | 名のない間 | step>=m1 | 400, 590 | 第一章の背景 |  | nest |

<a id="steps"></a>
## 進行

段階 `snow` → `tagging` → `night1` → `errand` → `night2` → `eve` → `solstice` → `morrow` → `thaw` → `spring` → `after`。自由に歩ける段階は `errand` `eve` `thaw` `after`。

| 進行 ID | 段階 | 場所 | 題・めあて | 成立の判定 |
|---|---|---|---|---|
| `w1` | snow | lounge | **ニルス、雪だよ** 戸を ふさいでいる 雪を、なんとかする | 戸の前に 雪が ない（とけた・消えた・浮いた・どいた） |
| `w2` | snow | court | **忘れられる塔** アクセル組と 雪合戦をする | 戦いが終わる（snowball） |
| `w3` | snow | class | **名ざしの授業** 「シルなもの」を えらんで、五つの箱を いちどに さわがせる | 話す・調べる・着く |
| `w3b` | snow | class | 「どれを」に 札「ヨハンナ」を 置いて、すきな言葉を かける | 話す・調べる・着く |
| `w4` | tagging | lounge | **名札あつめ、一人目** どこかで 寝ている オーケを、名札で 呼ぶ | オーケが 返事を して、居場所が 分かった |
| `w4b` | tagging | lounge（はじめの会話のあとは どこでも） | （進みぐあいで かわる） | 話す・調べる・着く |
| `w4c` | tagging | class | モルテン先生と 話す | 話す・調べる・着く |
| `w5` | tagging | hall | **校長のゆるし** 校長先生に、聞きたいことを 聞く | 話す・調べる・着く |
| `w5b` | tagging | court | 中庭へ 出る | 話す・調べる・着く |
| `o1` | night1 | court | **名前を聞く扉** 扉に、名前を こたえる | 選ぶ会話 |
| `o1b` | night1 | court | ニルスの 名前を、扉に とどける | 三人とも 名のった |
| `o2` | night1 | tw1 | **なくしたもの** （進みぐあいで かわる） | 八つとも 影でなくなった |
| `o2b` | night1 | tw1 | 片方だけの 手袋たちを、しずめる | 戦いが終わる（katappo） |
| `o2c` | night1 | tw1 | くつ下を、持ち主の ほうへ 飛ばす | くつ下が 持ち主へ 引かれた |
| `o3` | night1 | tw2 | **言いそびれた言葉** 小びんを 一本、言いたかった相手に とどける | どれか一本の ふたが あいた（または、前髪のびんに 言葉を かけた） |
| `o3b` | night1 | tw2 | もごもごした 声の かたまりを、しずめる | 戦いが終わる（mogomogo） |
| `o4` | night1 | tw3（はじめの会話のあとは どこでも） | **夜明けまでに** 塔を 出て、学院へ 帰る | 話す・調べる・着く |
| `m1` | errand | lounge | **持ち主のところへ** オーケに 話しかける | 話す・調べる・着く |
| `m1b` | errand | lounge（はじめの会話のあとは どこでも） | （進みぐあいで かわる） | 話す・調べる・着く |
| `m2` | errand | court | **ブリュン先生のけいこ** けいこで、名札の人を 呼ぶ | 戦いが終わる（brun1） |
| `q1` | night2 | tw3 | **歌われなくなった歌** 四つの鐘を、うすい段から 順に 低くしていく | 一の鐘から 四の鐘まで、だんだん ひくい |
| `q1b` | night2 | tw3 | つららコウモリを、おちつかせる | 戦いが終わる（tsurara） |
| `q2` | night2 | tw4 | **消えた村** 小さな家の 窓に、灯りを ともしてみる | 話す・調べる・着く |
| `q2b` | night2 | tw4 | 水盤を しらべて、三つ目の字を 読む | 話す・調べる・着く |
| `q2c` | night2 | tw4 | ろうそくの 光の字を、家に 写す | 話す・調べる・着く |
| `q2d` | night2 | tw4 | （進みぐあいで かわる） | 九つの家が、同時に 光っている |
| `q3` | night2 | tw4 | **字をぬすむカラス** カラスから、名札を 取りかえす | 戦いが終わる（karasu） |
| `q4` | night2 | landing | **雪のない畑** 鏡に うつっている 杖を、手に とる | 杖が、うつっているだけで なくなった |
| `j1` | eve | tw5 | **わすれられた約束** つくえの上の 紙を 読む | 話す・調べる・着く |
| `j1b` | eve | tw5 | 石の両手を、ほどいてあげる | 手が ほどけた |
| `j2` | solstice | tw5 | **町が、返事をする** 町に、灯りを とどける | 町の街灯が 明るい |
| `j3` | solstice | town | **冬至の市** （進みぐあいで かわる） | 話す・調べる・着く |
| `j3b` | solstice | town | 市を まわって、空いている席の となりに すわる | 話す・調べる・着く |
| `j4` | solstice | town | **もどるもの** どうするか、三人で 決める | 話す・調べる・着く |
| `j5` | solstice | tw5 | **だれも来ない部屋** ないはずの部屋を、あらわす | 部屋が あらわれた |
| `j5b` | solstice | tw6 | 来客の帳面に、名前を 書く | 話す・調べる・着く |
| `j6` | solstice | tw7 | **鏡** 鏡の むこうの 灯りへ、近づく | 戦いが終わる（kagami） |
| `j6b` | solstice | tw7 | 鏡に、三人 そろって うつる | 鏡に、三人が そろって うつった |
| `j7` | solstice | tw7 | **灯りのぬし** 影の人に、名札帳の 白いページを ひらいて 見せる | 話す・調べる・着く |
| `j7b` | solstice | tw7 | 窓べを しらべる | 話す・調べる・着く |
| `y1` | morrow | town | **羅針盤の下** 地図の 羅針盤を、どかす | 地図に 湖が 出た |
| `y1b` | morrow | lake | 荷車を、むこう岸へ すべらせる | 荷車が 岸を はなれた |
| `y2` | morrow | home | **フィンの家** じいちゃんの「あれ」を さがす | 話す・調べる・着く |
| `y2b` | morrow | home | じいちゃんの つぎの「あれ」を さがす | 話す・調べる・着く |
| `y2c` | morrow | home | 家の どこにも ない「あれ」を、じいちゃんに 見せる | 話す・調べる・着く |
| `y2d` | morrow | home | 父さんと 母さんを、見おくる | 話す・調べる・着く |
| `x1` | thaw | class（はじめの会話のあとは どこでも） | **春休みの前の日** したいことを して、談話室の 毛布で 眠る | 話す・調べる・着く |
| `x2` | spring | class | **返事** オーケを、呼ぶ | 話す・調べる・着く |
| `xx` | after | lounge | **おなじ日の午後** もう少し、学院に いる | 話す・調べる・着く |

<a id="tags"></a>
## 名札

`id` は人物・生きものの ID と同じ。必ずもらうものに ●。

| ID | 名 |  | いつから | 所 | もらいかた | 戦いの特別な返事 | ひらく条件 |
|---|---|---|---|---|---|---|---|
| `pupilB` | オーケ | ● | w4 | 談話室 | 必ず通る場面 | 相手 一体が うとうとして、つぎの一手を 休む。 | help_oke |
| `lotta` | ロッタ | ● | w4 | 談話室 | 必ず通る場面 |  |  |
| `fin` | フィン | ● | w4 | 談話室 | 必ず通る場面 |  |  |
| `morten` | モルテン | ● | w4 | ウル語教室 | 必ず通る場面 |  |  |
| `johanna` | ヨハンナ | ● | w4 | ウル語教室 | 必ず通る場面 | 相手みんなに、小さな火。 |  |
| `odile` | オーディル | ● | w5 | 大広間 | 必ず通る場面 |  |  |
| `axel` | アクセル | ● | o3 | 二層　言いそびれた言葉 | 必ず通る場面 | 相手 一体に、強い雷。 | help_axel |
| `maren` | マーレン | ● | j3 | ソルベリの町 | 必ず通る場面 | たおれた 一人が 起きあがる。 | help_maren |
| `yorn` | ヨルン | ● | j3 | ソルベリの町 | 必ず通る場面 |  |  |
| `tilda` | ティルダ | ● | j3 | ソルベリの町 | 必ず通る場面 |  |  |
| `nils` | ニルス | ● | j5 | 六層　だれも来ない部屋 | 必ず通る場面 |  |  |
| `einar` | エイナル | ● | y2 | フィンの家 | 必ず通る場面 |  |  |
| `greta` | グレタ | ● | y2 | フィンの家 | 必ず通る場面 |  |  |
| `pupilA` | リヴ |  | w4b | 学院の中庭 | 話す |  |  |
| `pupilC` | シグネ |  | w4b | 学院の中庭 | 話す |  |  |
| `hegel` | ヘーゲル |  | w4b | 大図書館 | 話す |  |  |
| `mogo` | モグ翁 |  | w4b | 大温室 | 話す |  |  |
| `hidekids` | かくれんぼ組 |  | m1 | 学院の中庭 | 寄り道「かくれんぼの七人目」 |  |  |
| `brun` | ブリュン |  | m2／brun2 | 学院の中庭 | 勝つ | フィンの つぎの一手が、声を つかわない。 | w_brun1／w_brun2 |
| `libra` | リブラ |  | m1 | 大図書館 | 寄り道「見習い司書の冬」 | 相手みんなの ねらいが、一巡 それる（大技には きかない）。 | q_libra2 |
| `hanne` | ハンネ |  | m1 | ソルベリの町 | 話す | 三人の HPが 18 もどる。 | help_hanne |
| `uncle` | バルドル |  | m1 | ソルベリの町 | 話す |  |  |
| `borg` | ボルグ |  | m1 | ソルベリの町 | 話す | つぎの 全体攻撃が 半分に なる。 | back_lostglove |
| `lamper` | オーレ |  | m1 | ソルベリの町 | 話す |  |  |
| `inga` | インガ |  | m1 | 風車の丘 | 話す |  |  |
| `petter` | ペッテル |  | m1 | 風車の丘 | 話す |  |  |
| `petterbro` | トマス |  | m1 | 風車の丘 | 寄り道「とどかない糸まき」 |  |  |
| `mike` | ミケ |  | m1 | ソルベリの町 | 寄り道「ミケの三匹」 | 相手 一体が、猫を 見てしまう。ねらいが ミケへ。 | q_kittens2 |
| `kitten1` | コケ |  | m1 | ソルベリの町 | 寄り道「ミケの三匹」 |  |  |
| `kitten2` | コイシ |  | m1 | ソルベリの町 | 寄り道「ミケの三匹」 |  |  |
| `kitten3` | コショウ |  | m1 | ソルベリの町 | 寄り道「ミケの三匹」 |  |  |

名前だけの札：`room` お客の間、`town` ソルベリの町、`village` ミルデ村、`court` 中庭、`library` 大図書館、`hill` 風車の丘、`forest` シダルの森。名札をもらえない相手：石の獅子、kage。

<a id="fights"></a>
## 戦い

相手の数字は `data/beasts.js`、組は `data/fights.js`。`art` は A-2 の絵の ID。

| 組 |  | 所 | 相手（art・HP・攻） | ほかの終わりかた |
|---|---|---|---|---|
| `snowball` | 必須 | 学院の中庭 | アクセル（`yukiaxel`・`axel`・80・12）、リヴ（`yukipupilA`・`pupilA`・52・9）、シグネ（`yukipupilC`・`pupilC`・52・9） | 「とくだいの 雪玉」の番は、息をついて 身がまえる。／「とくだいの 雪玉」の番は、息をついて 身がまえる。／「とくだいの 雪玉」の番は、息をついて 身がまえる。 |
| `katappo` | 必須 | 一層　なくしたもの | かたっぽ×2（`katappo`・`katappo`・92・18） | 大技の番が、二つ いっしょに 来る。 |
| `mogomogo` | 必須 | 二層　言いそびれた言葉 | もごもご×3（`mogomogo`・`mogomogo`・58・13） | 予告の とちゅうまでの 言葉から、だれに 言いたいのかを 考えよう。 |
| `brun1` | 必須 | 学院の中庭 | ブリュン先生（`brun1`・`brun`・220・25） | 大ぶりの 前に、名札の人を 呼ぼう。 |
| `tsurara` | 必須 | 三層　歌われなくなった歌 | つららコウモリ×4（`tsurara`・`tsurara`・50・16） | 四ひきとも、水の字を もっている。まとめて えらべば、一度に とどく。 |
| `karasu` | 必須 | 四層　消えた村 | わすれガラス×2（`karasu`・`karasu`・130・21） | 取られた言葉は、二巡で もどる。 |
| `yubikiri` | 必須 | 五層　わすれられた約束 | ゆびきりの 右手（`yubikiriR`・`yubikiri`・205・18）、ゆびきりの 左手（`yubikiriL`・`yubikiri`・205・19） | 「はりせんぼん」は、三人 みんなに 来る。／「げんまん」は、一人へ 重く 来る。 |
| `kagami` | 必須 | 七層　灯りの窓 | 大鏡（`kagami`・`kagami`・560・40） | 「うつす」番に 唱えた言葉が、つぎの番に 返ってくる。 |
| `usagi3` | 任意 | シダルの森 | 冬毛のツノウサギ×3（`snowUsagi`・`snowUsagi`・20・5） | 秋と、おなじ くせ。……こちらは、強くなった。 |
| `korobi` | 任意 | 風車の丘 | ころび雪だるま（`korobi`・`korobi`・210・22） | ころぶたびに 大きくなる。小さくするか、とかすか。 |
| `axel2` | 任意 | 学院の中庭 | アクセル（`axel2`・`axel`・240・40） | こちらが 息をつくと、つぎに 大技を ためてくる。 |
| `brun2` | 任意 | 学院の中庭 | ブリュン先生（`brun2`・`brun`・520・42） | 五つの型は、いつも おなじ順。五の型のあとは、すきが できる。 |
| `nushi` | 任意 | みずうみ | 湖の主（`nushi`・`nushi`・780・49） | もぐった次は、氷の下から 大技が くる。 |
| `fubuki` | 任意 | 風車の丘 | はぐれ吹雪（`fubuki`・`fubuki`・740・54） | 「まっしろ」の番に、灯りが あれば 風は よわまる。 |
| `three` | 任意 | 影の踊り場 | 鏡のフィン（`mirrorFin`・`mirrorFin`・230・24）、鏡のロッタ（`mirrorLotta`・`mirrorLotta`・250・21）、鏡のニルス（`mirrorNils`・`mirrorNils`・210・16） | あなたが 最近 となえた、ちがう文を つかってくる。／四回目に、かついだら 大技。／かくれたら、つぎは 大技。『ノン・ニル』で 見つけられる。 |

<a id="sides"></a>
## 寄り道

| ID | 題 | たのむ人・所 | はじまる条件 | めあて | 経験 |
|---|---|---|---|---|---|
| `kittens` | ミケの三匹 | ボルグ・ソルベリの町 | step>=m1 | いなくなった 子ネコ三匹を、名前で 呼んで さがす。（道具屋の ボルグ） | 15 |
| `reel` | とどかない糸まき | ペッテル・風車の丘 | step>=m1&took | 遠い港の 兄に、凧の糸まきを とどける。（ペッテル） | 15 |
| `crown` | 七本の髪かざり | オーディル・大広間 | step>=m1&back_lostcrown | 校長先生の おじいさんの 声を さがす。（オーディル校長） | 15 |
| `libra` | 見習い司書の冬 | リブラ・大図書館 | knows:mira | うすれた字を、おなじ字のある ものから 写す。三か所。（見習い司書 リブラ） | 15 |
| `hide` | かくれんぼの七人目 | かくれんぼ組・学院の中庭 | step>=m1 | 一年生の かくれんぼの、おにに なる。（かくれんぼ組） | 15 |
| `memo` | アクセルの覚え書き | memo・学院の中庭 | step>=m1 | 学院じゅうに 落ちている、アクセルの字の 紙きれを 集める。 | 15 |
| `korobi` | だれの雪だるま | インガ・風車の丘 | step>=m1 | ころがりつづける 雪だるまを、作った人に 会わせる。（粉ひきの インガ） | 15 |
| `snow` | 雪像くらべ | オーレ・ソルベリの町 | step>=j3b | 広場の雪に 三つまで 言葉を かけて、作品に する。何度でも。（点灯夫の オーレ） | 15 |

<a id="lost"></a>
## 落としもの・小びん・うつりもの

| ID | 名 | 持ち主・相手 | お礼・はたらき |
|---|---|---|---|
| `lostsock` | 片方のくつ下 | オーケ | 会話 |
| `lostglove` | 片方の手袋 | ボルグ | @charm futatsu |
| `lostcrown` | 塔の髪かざり | オーディル | 会話 |
| `lostflute` | 木の笛 | モルテン | @item cookie |
| `lostlens` | 片眼鏡 | ヘーゲル | @item cookie |
| `losthammer` | 金づち | バルドル | @set freeforge |
| `lostreel` | 凧の糸まき | トマス | 会話 |
| `lostspoon` | 花のスプーン |  | 会話 |
| `vialbread` | 粉のついた 小びん | モルテン | `v_bread` |
| `vialseven` | 古い 小びん | オーディル | `v_seven` |
| `vialsea` | 潮のしみた 小びん | フィン | `v_sea` |
| `vialhush` | 札のない 小びん | （あて先のない びん） | `v_hush` |
| `m_star` | うつりもの |  | @item hoshi 1 |
| `m_cock` | うつりもの |  | @item hoshi 1 |
| `m_bread` | うつりもの |  | @item toji 5 |
| `m_book` | うつりもの |  | @read winterbook |
| `iceboat` | うつりもの |  |  |

<a id="growth"></a>
## 成長・装備・道具・まじない

| Lv | いる経験 | HP | 声 | しおり |
|---|---|---|---|---|
| 10 |  | 80 | 37 | 1 |
| 11 | 1330 | 86 | 39 | 2 |
| 12 | 1600 | 92 | 41 | 2 |
| 13 | 1900 | 98 | 43 | 3 |
| 14 | 2230 | 104 | 45 | 3 |
| 15 | 2600 | 110 | 47 | 3 |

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
| `cookie` | しょうがクッキー | 使った 名札の返事を、もう一度 |  |
| `fluff` | 冬毛の ふわふわ | HPを 8 回復。ふかふか。 |  |
| `hoshi` | 星鉄 | 空から 落ちてきた 鉄。バルドルが、杖を 鍛えなおして くれる。 |  |

| まじない | 名 | 文 | はたらき |
|---|---|---|---|
| `itaino` | いたいの とんでいけ | サナ ヴェル | 傷が なおり、なおった分の いたみが 相手へ 飛ぶ。 |
| `nenneko` | ねんねこ ほい | ソム アミ | 眠りが 一巡 長くなる。目をさました あとも、しばらく ぼんやり。 |
| `moiikai` | もういいかい | ニル nil- | かくれて、出てくる。つぎの一手が 二倍。 |
| `futatsu` | ふたつで ひとつ | アミ ミラ | しばらくの あいだ、片方を なおすと、もう片方も なおる。 |

<a id="records"></a>
## じっけん記録

| ID | 名 | しるべ |
|---|---|---|
| `c_fire` | 写しの火 | 燃えないものにも、火を 持たせられる。もとの 火は、へらない。 |
| `c_ice` | 写しの氷 | 氷の つめたさは、だれかに 分けられる。 |
| `c_light` | 写しの光 | 灯りは、いくつにでも なる。 |
| `c_sleep` | 写しの眠り | 先に 眠った だれかの、眠けを 借りる。 |
| `c_heavy` | 写しの重さ | 重いものの となりに、軽いものが いたら。 |
| `c_stone` | 写しの石 | まだ 言えない字の 力も、ものから 借りられる。 |
| `c_copy` | 写しの写し | 写した字を、もう一度 写すと？ |
| `fade` | 字のうすれ | 写した字は、しばらくすると……。 |
| `real` | うつっているのに ない | 鏡や 氷を、よく 見てみよう。 |
| `futatsu` | ふたつで ひとつ | 「なかま」を、「うつす」。 |
| `itaino` | いたいの とんでいけ | なおした いたみは、どこへ 行くのだろう。 |
| `nenneko` | ねんねこ ほい | 眠らせて、手を にぎる。 |
| `moiikai` | もういいかい | かくれて、出てくる。 |
| `noname` | 返事のない名前 | 名前の 書いていない 場所を、呼んでみたら。 |
| `faint` | とおい返事 | ここに いない人の 名札で 呼ぶと。 |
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

<a id="cues"></a>
## 演出（`@cue`）

中身は Phase 5.3-B で決める。絵の対応は A-2 の [照合表](../../visual-phase5-3-a2/INTEGRATION.md)。

| 名 | 場面 | すぐ後の文 |
|---|---|---|
| `white` | w1 はじめ | lotta:laugh／ニルーーース！！ ゆきーーー！！ |
| `winterdorm` | w1 はじめ | nils:sleepy／……おはよう、ロッタ。 |
| `boxes` | w3 おわり | がたごと、がたごと。五つの箱が、いっせいに さわいだ。 |
| `johanna_yawn` | w3 おわり | まん中の箱だけが、ふわぁ、と 大きな あくびをした。 |
| `oke_found` | w4 おわり | 洗濯かごの山が もぞっと うごいて、オーケが、寝たまま 出てきた。 |
| `sunset` | w5b おわり | 中庭へ 出ると、雪が 青くなっていた。冬の日は、すぐに 落ちる。 |
| `door_night` | o1 はじめ | 七つ目の塔。扉には 取っ手が ない。かわりに、耳のような まるい もようが 一つ。 |
| `shelf_color` | o2 おわり | 棚いっぱいに、色が もどった。くつ下。笛。スプーン。……だれかの、なくしたもの。 |
| `basket` | o2c おわり | 八つの 落としものは、三人の かごに おさまった。 |
| `thanks26` | o3b はじめ | axel:shy:小びんの声／ハンカチ……ありがとう。 |
| `towermap` | o4 はじめ | 外から見えた 窓を たよりに、フィンは 塔の形を 地図のすみに 書いた。一つ、二つ、三つ……。 |
| `mapwindow` | m1b おわり | 地図の上で、返した人の 窓に、ぽつんと 灯りが ついた。 |
| `bells4` | q1 おわり | ロッタが 段を のぼると、一段に ひとつ、鐘が 鳴った。四つの音が、はじめて ならんだ。 |
| `lotta_fifth` | q1 おわり | まだ 鳴っていない 五つ目の音を、ロッタが 先に 歌った。 |
| `village_lit` | q2d おわり | @set village_lit |
| `staff_real` | q4 おわり | ことん。鏡の前に、杖が 一本 立っていた。 |
| `field_gold` | q4 おわり | 日が のぼった。見わたすかぎりの 雪。その まん中に、金色のままの 麦畑。 |
| `halfpaper` | j1 おわり | 「わすれても、お客の間だけは、あけておくこと」……その先は、やぶれて ない。 |
| `blizzard` | j2 はじめ | 窓の外は、まっしろだった。いつのまにか、吹雪に なっている。 |
| `town_lights` | j2 おわり | ぽつん。 |
| `market` | j3 はじめ | 冬至の市。一年で いちばん、人の多い夜。どの屋台からも、湯気が のぼっている。 |
| `maren_run` | j3 はじめ | 何十人もの 人の なかを、まよわず、まっすぐに。……ニルスの まえで、止まった。 |
| `door_welcome` | j5 はじめ | towerdoor:happy:塔の扉／「ニルス。おはいり」 |
| `room6` | j5 おわり | 床が、壁が、暖炉が、呼ばれた順に あらわれた。 |
| `nils_tag` | j5b おわり | うつむいた ニルスの、胸の札。「ニル」の字の 下に、もう一つ、にじんだ 字が あった。 |
| `tower7` | j6 はじめ | 窓に、灯りが 一つ。その前に、影だけの 女の人が 立っていた。 |
| `mirror3` | j6b おわり | 銀の髪の 男の子が、鏡の中に 立っていた。 |
| `mirror_song` | j6b おわり | 鏡が、しゃりん、と わらった。どこからか、かすかに 曲が ながれる。 |
| `shadow_face` | j6b おわり | 鏡の光が、窓べを てらした。影の人の 顔が、ひと呼吸だけ 見えた。 |
| `mirage` | j7b おわり | @set dawn |
| `compass_off` | y1 おわり | 羅針盤は くるくる まわって、東のはしへ 引っこした。その下に、湖が あった。 |
| `slide` | y1b おわり | つーーーーーっ。みんな すべって、みんな ころんだ。……ロッタだけ、一度も ころばない。 |
| `home_night` | y2c おわり | tilda:angry／……おにいちゃんが いないとき、わたしが ぜんぶ おぼえてるんだよ。なべも、まども、じいちゃんの 薬の時間も。ぜんぶ！ |
| `tag_white` | x2 おわり | 名札の字が、フィンの手の中で うすくなって……白く なった。 |
| `curtain` | x2 おわり | （場面の おわり） |
| `reel_fly` | sides.js |  |

<a id="flags"></a>
## 保存の印

`S.f` に立てる印。`q_寄り道`・`q_寄り道2`（ひきうけた・はたした）、`in_進行`・`ok_進行`、`tower_場所`、`w_戦い`・`c_戦い`・`f_戦い`（倒した・しずめた・終わった）、`back_落としもの`・`own_落としもの`・`clue_落としもの`、`far_場所`、`charm_まじない`、`read_読みもの`、`n_…`（回数）は名前の決まりで作る。それ以外を下に。

| 印 | 立てる所 | 見る所 |
|---|---|---|
| `asked_j4` | 進行側 | act5 |
| `asked_name` | act5 |  |
| `asked_w5` | 進行側 | act1 |
| `axel_back` | fights |  |
| `call1` | 進行側 | connect |
| `call2` | 進行側 | act7 |
| `ch1` | 進行側 | ch2 sides carry |
| `dawn` | act5 | ch2 places |
| `day` | 進行側 | sides |
| `door_fin` | act2 | act2 |
| `door_lotta` | act2 | act2 |
| `door_nils` | act2 | act2 |
| `duel2_open` | sides | fights |
| `dug1` | 進行側 | places |
| `dug2` | 進行側 | places |
| `dug3` | 進行側 | places |
| `dug4` | 進行側 | places |
| `dug5` | 進行側 | places |
| `freeforge` | sides |  |
| `go3` | act7 |  |
| `help_axel` | act2 | tags |
| `help_hanne` | growth | tags |
| `help_maren` | act5 | tags |
| `help_oke` | act3 | tags |
| `hide6` | sides | sides |
| `ingagift` | talks carry |  |
| `inkMira` | act2 |  |
| `kage_friend` | sides |  |
| `kit1` | sides | sides |
| `kit2` | sides | sides |
| `kit3` | sides | sides |
| `kit_ask` | sides | sides |
| `kit_right` | sides | sides |
| `korobi_home` | sides |  |
| `lake` | sides | act6 places |
| `liongift` | talks carry |  |
| `m_boat` | sides | places fights |
| `m_book` | 進行側 | places |
| `m_bread` | 進行側 | places |
| `m_cock` | 進行側 | places |
| `m_seven` | sides |  |
| `m_star` | 進行側 | places |
| `memo1` | 進行側 | places |
| `memo2` | 進行側 | places |
| `memo3` | 進行側 | places |
| `memo4` | 進行側 | places |
| `memo5` | 進行側 | places |
| `mirror3` | 進行側 | act5 |
| `openedbook` | 進行側 | act7 |
| `out_oke` | act1 |  |
| `pale1` | 進行側 | sides places |
| `pale2` | 進行側 | sides places |
| `pale3` | 進行側 | sides places |
| `refused_` | connect |  |
| `seen_frost` | act1 |  |
| `seen_ice` | act1 |  |
| `skill_nanori` | act5 |  |
| `skill_nobashi` | act4 |  |
| `slept` | act7 | act7 |
| `snowbest` | 進行側 | sides |
| `snowout` | act1 | places |
| `spoon_kept` | act6 | connect |
| `tagbook` | act1 |  |
| `tk_maren` | act5 | act5 |
| `tk_yorn` | act5 | act5 |
| `took` | act2 | ch2 sides connect places |
| `towermap` | act2 |  |
| `v_bread` | sides | places |
| `v_hush` | sides |  |
| `v_sea` | sides | places act6 |
| `v_seven` | sides | sides places |
| `vialfall` | act2 | places |
| `village_lit` | act4 | places |
| `vitaOpen` | act4 carry |  |
| `white_pupilB` | act7 |  |
