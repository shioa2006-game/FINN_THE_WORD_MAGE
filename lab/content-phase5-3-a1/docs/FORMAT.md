# データの書式

> Phase 5.3-A-1 当時の制作資料。進行の選択肢は Phase 5.12-A-1 の本編に合わせて更新した。v0.6.2 の実行手順は[制作室の説明](../README.md)を参照。同名の `walk_test.cjs`、`gate_test.cjs`、`sides_test.cjs` は刷新後の本編に合わせて書き直した。

[制作室の説明](../README.md) ・ [統合実装ガイド](INTEGRATION.md) ・ [素材・データ一覧](CATALOG.md) ・ [検証記録](VERIFICATION.md)

`data/` の二十本は、描画にも本編にも依存しない。ブラウザーでは `window.Ch2`、Node では `require('./tools/load.cjs').C` で同じものになる。以下 `C` と書く。

読む順　`ch2 → things → places → tags → puzzles → act1〜act7 → talks → reacts → sides → growth → beasts → fights → carry → connect`

| 直したいもの | ファイル |
|---|---|
| 必須23場面の台本、めあて、ヒント、お手本、成立の判定 | `act1.js`〜`act6.js` |
| 舞台で選ぶ本筋の操作、問い、確定条件 | `act7.js` の `C.decisions` |
| 謎の判定の説明と、通ることを確かめた解きかた | `puzzles.js` |
| 任意の会話、読みもの | `talks.js` |
| 名札の内容、本人の返事、人物の頁 | `tags.js` |
| 魔法への反応文 | `reacts.js`（結果の文 `C.EV` は `things.js`） |
| 寄り道、落としもの、小びん、うつりもの、遠よび、まじない、じっけん記録、隠しもの | `sides.js` |
| レベル、字の濃さ、装備、道具、鍛えなおし、戦いの足し分 | `growth.js` |
| 敵／戦いの組と台詞 | `beasts.js`／`fights.js` |
| ものの性質と説明／場所と配置 | `things.js`／`places.js` |
| 第一章からの引きつぎ | `carry.js` |
| 本編へのつなぎ口 | `connect.js` |

## 窓口 `w`

条件も判定も、保存や舞台を直接は見ない。いつも `w` を通す。実物は [tools/walk.cjs](../tools/walk.cjs) の `make()`。

| 名 | 返すもの |
|---|---|
| `w.F(印)` | 保存の印 `S.f[印]` |
| `w.has(名札)` ・ `w.knows(語)` | 持っている名札、覚えた語 |
| `w.ph` ・ `w.step` ・ `w.place` | 段階、進行 ID、場所 |
| `w.ents` ・ `w.g(id)` ・ `w.s(id)` | その場のもの全部、一つ（消えたら `undefined`）、その状態（なければ `{}`） |
| `w.n(名)` | 回数 `S.f['n_'+名]`。使うのは `t_人物ID`（話した回数） |
| `w.now` | 舞台の時計（秒）。写しの残り時間に使う |
| `w.later(印)` | 印が立ったのが、前の日より前か。日は段階が変わる時と、一晩明けた時に進む |

## 条件

`C.when(w, 条件)`。台本の `@if`、物の `if`、場所の `open`、会話の組で共通。関数も書ける。

`a&b` どちらも ／ `a|b` どちらか（`&` が先） ／ `!a` でない ／ `step=o2` `step>=o2` `step>o2` 進行 ／ `phase:eve` 段階 ／ `free` 自由に歩ける段階 ／ `night` 夜の区間（`C.night`。外の時刻・背景・置く物・行ける所を、これ一つで決める） ／ `later:印` その印がついた日の、次の日から ／ `shown:もの` いま見えている ／ `stands:相手` 舞台に立っている（力で止めただけなら、次の日また立つ） ／ `has:名札` ／ `knows:語` ／ `at:場所` ／ `left:影の忘れもの` 第一章であらわさなかった ／ `bag:落としもの` まだ返していない ／ `ch1:leftshade|duel|kagecalm|kagewon|kagemet|kindw|lion|windmill` 前の章の事実 ／ それ以外は `w.F`。

`ch1:` の一つずつは `&`・`|` で組める。知らない進行や条件は、その場で例外になる。

## 場面

`C.scene({ id, ph, at, title, cap, parts })`。`cap` は必ず通る行の上限。`parts` は操作の一区切りで、進行 ID は `q2`、`q2b`、`q2c` …になる。

| 項目 | 意味 |
|---|---|
| `goal` ・ `hints` | めあて。三段のヒント（向き → 使うもの → そのまま）。どちらも関数でもよい |
| `intro` ・ `outro` | 台本。はじめに一度、できたら一度 |
| `test(w, c)` | できたか。**どの呪文かではなく、世界がどうなったか**を見る |
| `near(w, c)` | まだの時の、そばの人の一言 `[話者, 表情, 文]`。なければ `null` |
| `coach` | `{ title, demo, lines }`。しるべの「お手本を見る」を押した時だけ使う。自分からは出さない |
| `fight` | `intro` のあとに始まる戦いの組。終わったら `f_組` を立てて `test` を見る |
| `talks` | その部分だけの、人物の会話 `{ 人物: { txt, set } }` |
| `any` | はじめの会話は `at` で。そのあとは、どこにいても判定する |
| `skip(w)` | 始まる前に一度だけ見る。真なら、`intro` も `outro` も流さずに次へ。**終わりに印を立てる部分には付けない** |
| `goto` | 真なら、この部分が始まるときに `at` へ自動で移る。前の `outro` が移動を描いたときに付ける。途中で離れたあとは `go` の案内で地図から戻る |
| `hush` | 雑談を待たせる。`true`、`'all'`（戦果と成長の知らせも待たせる）、関数 `w => …`。場面に書けば全部の部分に効き、部分に書けばそちらが優先。[使いどころ](../../../GAME_DESIGN.md#雑談と場面転換の原則全章共通) |
| `reset` ・ `stay` ・ `go` | はじめに置きなおす物 ／ 終わっても自動で移らない ／ しるべの行き先 |

### できごと `c`

`test` と寄り道の `when`・`done` に渡す。`kind` は `enter`（着いた）、`talk`（通常の会話。`who`）、`choice`（進行の選択を確定）、`seen`（調べた。`who`）、`show`（かごの物 `bag` を `who` に見せた）、`cast`、`fight`（`id`）、`learn`（よみといた。`letter`）。どれも `R` と `words` は空でも配列にする。

`cast` は `C.cast()` が返す形で、`who`（`{id}`・`{sel}`・`{name}`・`{place}`・`{map}`・`{bag}`）、`to`、`letter`（写した字）、`words`、`R`＝`[{ e, ev, tok, to }]`、遠よびの `far`・`ok` を持つ。`ok` は、文のどれか一語が届けば立つ。写した時に別の反応も起きたら、`R` の `by` にその名が入る。

寄り道の `on` に `early: 1` を付けると、たのまれる前でも起きる。`now(w)` は、進みぐあいで変わる手がかりの配列（なければ `hints` のまま）。読む側は `C.hintsOf(w, id)` を使う。

`near(w, c)` は、`cast`・`seen`・`show` で、まだできていない時に呼ばれる。ほかのできごとでは `null` を返すように書く。

`test` には、できれば `c` か物の状態を使う。保存の印で見る時は、**その印がこの場面より前に立たないこと**を `tools/gate_test.cjs` で確かめる。

### お手本 `demo`

`{ who, words, to, letter, ev }` は一回分の操作、`{ battle, call }` は戦いの中で名札を呼ぶ操作。配列の順に見せて、終わったら世界を元にもどす。

## 台本

一行に一つ。`話者ID:表情:表示名|本文`、地の文は `-|本文`。表情と表示名は省ける。`|` も `@` もない行は、前の行の続き（改行）になる。

表情　`normal smile happy laugh wow sad worry angry mad pout smug sleepy shy think pain brave cry calm blank`

| 命令 | はたらき |
|---|---|
| `@se` `@shake` `@wait` `@look x y 倍率` `@time` `@set 印` | 第一章の台本と同じ |
| `@give 装備` ・ `@item 道具 数` ・ `@coin 数` ・ `@exp 数` | わたす。受けとった表示は進行側 |
| `@tag 名札 [lend\|return]` | 名札を受けとる ／ 借りる ／ 返す |
| `@bookmark [-]名札` | しおりをはさむ ／ はずす |
| `@open tagbook` ・ `@map` | 名札帳 ／ 地図をひらく |
| `@charm まじない` ・ `@read 読みもの` | 覚える ／ `C.readOf(w, id)` を見せる |
| `@heal` | 三人を満タンに |
| `@cue 名` | [舞台の演出](CATALOG.md#cues)。章の冒頭の `white` は長編④と白地の章題を含み、上映不能でも章題へつなぐ |
| `@movie 演目 行数` | 続く指定行数の台詞を一行一字幕で上映。完走・スキップ後は原文を会話ログに残す。上映できなければ `C.films` の舞台の合図に続いて未読の行を会話で読む。⑤は `road 1`、⑥は `founders 5` |
| `@if 条件` ・ `@else` ・ `@end` | 分かれ道。入れ子にできる |

`C.flow(台本, w)` が、分かれ道をほどいて今流れる行だけを返す。`C.parse(行)` が一行を `{ who, mood, name, text }` か `{ cmd, a }` にする。

## 進行の選択肢

[制作室の一覧](../index.html#book/decisions)と各場面の台本は、`act7.js` の `C.decisions[進行ID]` を読む。対象の人物・物は、その場所にいる時の ID で指定する。

| 項目 | 意味 |
| --- | --- |
| `people` または `objects` | 話しかける人物、または札を開く物の ID 配列。どちらか一方を書く。 |
| `ready(w)` | 追加条件。省略時は対象がそろえば選べる。 |
| `label` | 物の札に並ぶ操作名。確認がある場合は確定時の答えにも使う。 |
| `ask`・`speaker`・`mood` | 確認の問い、話者、表情。問いは文字列か関数。話者と表情の既定はフィンと通常の表情。 |
| `stay`・`accept` | 問いへの答えを、続ける側、確定する側の順で表示する。`accept` を省くと `label` を使う。 |
| `chat` | 確定を見送った時に、同じ人物との通常の会話や依頼へ進む。 |
| `flag`・`value(w)` | 確定時に立てる印と値。値の既定は 1。紙の星の配置は確定した時の状態を記録する。 |

`C.decision(w, 対象ID)` は進行 ID と対象、追加条件、未確定であることを確かめる。名札を頼む時の `C.tags[人物].ask` と寄り道を頼まれる時の `C.sides[依頼].ask` は、それぞれの会話の台本を持つ。

## 場所と、もの

`places.js` の置き物は `[種類, id, x, y, 追加]`。舞台は 1600×900、足もと中央。

| 追加 | 意味 |
|---|---|
| `if` | 置く条件 |
| `then` | 解いたあとのすがた `[[条件, 足す項目], …]`。入りなおした時に、解く前へもどさない |
| `z` | 重なり順。足もとの y のかわり |
| `st` | はじめの状態。`then` の `st` とは足しあわせる |
| `mira` ・ `mirage` | うつっているだけのもの。`mirage: 0` は本物になったあと |
| `look` | 絵の姿（毛布の山、屋根の雪、しるしのないいす、など） |
| `name` `t` `mood` `read` `tags` `size` | その場だけの、名・説明・表情・読みもの・性質 |

場所の側には `party`（フィンの立ち位置）、`points`（絵の上の接地点と大きさ `[x, y, 大きさ]`）、`keep`（第一章の置き物で残すもの）、`tower`（層）、`door`（地図では戸口の場所と同じ）、`ice`（すべる床）がある。置く物は必ず `C.entsOf(w, 場所)` で得る。

`things.js` の `add(種類, 名, 性質, 大きさ, 幅, 高さ, 説明, 追加)` は第一章の `js/things.js` と同じ形。

## 反応文を引く順

1. ものの結果　`C.itOf(種類, できごと)` → `C.EV[できごと].t` → 第一章の `EV`
2. 写した字　`C.react.copyOf[字]`（`{a}` もと、`{n}` 写した先）
3. かけられた本人　名ざしなら `C.tags[名].say[語]` → `C.reply`、それ以外は `C.react.self`
4. そばの人　`C.react.see` の `[だれ, もの, できごと, せりふ]`。第一章の表に足す
5. 遠よび　`C.react.far`　　戦い　`C.react.battle`

`{n}` は相手の名。文は一画面に収まる長さで、結果より先に答えを言わない。

## 会話

`C.talk[人物] = [[条件, [会話, …]], …]`。上から見てはじめに合った組を使い、話すたびに次へ、最後まで行ったら先頭へもどる。話しかけた時に何が起きるかは `C.talkPlan(w, 人物)` が一つに決める（場面 → 返す → 寄り道の途中 → 名札 → たのみ → いつもの会話）。

## 直したあと（Phase 5.3-A-1 当時）

```powershell
node tools/check.cjs
node tools/walk_test.cjs
node tools/story.cjs --write
python -B tools/catalog.py
```

`art/` を直したら `python -B tools/bundle.py`。[原文資料](../../../story/chapters/ch02/SCRIPT.md)と[一覧](CATALOG.md)は生成物なので、手で直さない。
