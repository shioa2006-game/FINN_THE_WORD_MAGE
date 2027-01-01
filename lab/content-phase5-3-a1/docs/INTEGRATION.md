# 6.3 Astra への統合実装ガイド

> Phase 5.3-A-1 当時の記録。進行の選択肢は Phase 5.12-A-1 の本編に合わせて更新した。末尾の検査手順も当時のもの。v0.6.2 は[制作室の説明](../README.md)と[戦闘・進行検査](../../../docs/phase5-8/BATTLE-TESTS.md)を参照。

[制作室の説明](../README.md) ・ [データの書式](FORMAT.md) ・ [素材・データ一覧](CATALOG.md) ・ [検証記録](VERIFICATION.md) ・ [A-2 の受け渡し](../../visual-phase5-3-a2/INTEGRATION.md)

Phase 5.3-B で本編につなぐ時の手引き。**第二章の結末をふくむ制作資料。** 本編のコードと A-2 の成果物には手を入れていない。つなぎ口は Node だけで最後まで動くので、[tools/walk.cjs](../tools/walk.cjs)（探索）と [tools/battle.cjs](../tools/battle.cjs)（戦い）を、動く見本として読める。

## 全体の形

```text
data/（文と数と判定） ─ C.build(HV, port) ─→ HV.chapters の八つの表
art/（作画） ─ kit/ch2-objects.js ─→ ObjectArt.kinds に 56種を足す
A-2 ─→ 背景・人物・魔物・地図・アイコン
port（5.3-B が書く） … 窓口 w、台本の実行、質問、お手本、寄り道、読める条件
```

## 1　読みこみ

第一章の依存のあとに、この順で読む。`index.html` の並びが、実際に動く見本。

1. `kit/ch2-objects.js`　第一章の `kit/objects.js` と `kit/vivid.js` のあと。`art/` を連結した生成物で、本編へ入れるのはこの一つ
2. `data/` の二十本　順は [FORMAT](FORMAT.md)
3. 登録用の一本（5.3-B が書く）

`HV.chapters.load(2, files)` は、読んだ各ファイルが同期的に一度だけ `provide` を呼ぶことを求める。`data/` は呼ばないので、**先に普通のスクリプトとして読み、`load` には登録用の一本だけを渡す**。一つに束ねるなら、同じ順につないで末尾に登録を置く。

```js
// 辞書と、ものと、敵。章を開く前に一度だけ（C3）
HV.WORDS.mira = { id: 'mira', kana: 'ミラ', hue: '#4378bd', adj: '写っている', do: '写す', nadj: '写っていない' };
HV.WORD_ORDER.push('mira'); HV.laws.TAG.mira = 'mira';
Object.keys(Ch2.things).forEach(k => { HV.things[k] = Object.assign({ kind: k }, Ch2.things[k]); });
Object.assign(HV.beasts, Ch2.beasts(HV));
Object.assign(HV.gear.EQ, Ch2.gear); Object.assign(HV.gear.ITEMS, Ch2.items);

HV.chapters.provide(2, Ch2.build(HV, port));
```

- `WORD_ORDER` に足すと第一章の札の並びにも関わる。覚えていない語を出さないこと、秋では字も見えないことを確かめる（[C4](../../../story/chapters/ch02/CHECKS.md#review-51)）。
- `things`・敵・道具・できごとに、第一章と重なる鍵はない（`Ch2.EV` は第一章の `EV` に足す）。装備の `kage` だけは、第一章の表に用意されていた影ぼうしの杖そのもの（`same: 1`、値も同じ）。
- `Ch2.build` は、`ObjectArt.tower` があれば絵の番号（いすの向き、雪だるまの顔）も `seed` に入れる。作画を先に読む。

## 2　`port` に用意するもの

| 名 | 役目 |
|---|---|
| `world()` | 窓口 `w` を返す（[一覧](FORMAT.md#窓口-w)） |
| `run(行の配列)` | 台本を流す。第一章の `ST.play` に [追加の命令](FORMAT.md#台本)を足したもの。分かれ道はもうほどけている |
| `coach(お手本)` | しるべの「お手本を見る」。**自分から開かない** |
| `sides` | `acts act after marks dress talk list badge keep nameOf nextFor`。中身は 4 と 5 |
| `access` | `readable select group pals palKnown showPal`（`js/places.js` の `HV.access` と同じ） |
| `palTalk` | 仲間同士の会話。省ける。三人の会話は `C.talk`、二人の会話は `C.duo` にある |

`build` が返す `steps` には、`goal hints intro test near outro skip fight at` のほか、第一章にない `coach`（関数）、`stay`、`reset`、`go`、`title`、`scene` がある。`test(R, sp, c)` は三つ目の `c` だけを見る。

一つの操作のあとの順は第一章と同じ。`skip → 場所 → intro（一度） → test → near → outro → 次へ`。同じ `c` で二つの部分を続けて終わらせない（終わったら `c = { kind: 'enter' }`）。**`skip` を見るのは、その部分がまだ始まっていない時（`in_進行ID` が立つ前）だけ。** いつも見ると、できた瞬間に飛ばされて、終わりの台詞と印が抜ける。

## 3　場所

| 欄 | 統合側ですること |
|---|---|
| `points` | そのまま効く。`js/objects.js` の `place(e)` が、第一章以外では `H.places[場所].points` を読む |
| `then` | `C.entsOf` が反映ずみ。第一章の保存は「作りなおした物との差」だけを残し、`level`・`real`・`signed`・`dawn` は `laws.ZERO` にないので残らない。解いたあとの姿は `then` が作る |
| `z` | **`js/stage.js` の `low(e)` を、`e.d.z` があればそれを使うように直す。** 食卓の上の茶わん、炉のなべ、氷の中の小舟に要る |
| `tower` ・ `door` | 塔は地図では一か所で、層は断面図の窓で選ぶ（A-2 の `WinterMaps`）。`landing` は 4.5。家は村の戸口から入る |
| `ice` | 物へのヴェルが `glide`（すべる）になる |
| `C.view(w, 場所)` | A-2 の `WinterGrounds.prepare / draw` に渡す姿の名。例外：`ruin1`・`ruin2` には冬の絵がなく、第一章の背景のまま |
| `C.only` | 段階ごとに行ける所。`open()` に入っている |

- 残す物（`keep`）は、第一章の `ents()` をそのまま呼んで拾う。**第一章の `ents()` は `HV.ph`・`HV.F` を見る**ので、二章の状態で例外が出ないこと、秋だけの物が混ざらないことを場所ごとに確かめる。`build_test.cjs` では二十三か所すべてで通っている。
- A-2 の `WinterGrounds.party` と `marks` は、並行して作っていた時の写し。**立ち位置は `places.js` が新しい。** 重なりの指摘（冬至の町、湖、四層）は反映ずみで、`tools/crowd.cjs` が 172 通りの並びで確かめる。
- 夜の場所は、A-2 の背景に夜の色が塗りこまれている。本編の `lightmap` を同じ強さで重ねると背景だけが二度暗くなる。制作室は、物の層だけを `rgba(38,42,104,.2〜.44)` で寄せ、`ObjectArt.glow` を上から足している（`gallery/stage.js` の `draw`）。

## 4　言葉を唱える

`C.cast(HV, w, { who, fx, to, letter })` が、名ざし・遠よび・ミラ・持ち主へのヴェルをふくむ一文を実行して `c` を返す。続けて `C.marks(w, c)` が、立てる印と台詞 `[{ set, txt }]` を返す。ものごとの特別な決まりは `C.special`、写しは `C.copyTo` にあり、残りは第一章の `laws.apply` をそのまま使う。

| 決まり | 中身 |
|---|---|
| 「どれを」に並ぶ名 | `C.callable(w)`。持っている名札、子ネコの仮の名、その場面だけの名（お客の間） |
| 「どれを」に並ぶかごの中 | `C.bagged(w)` |
| 名札で呼んだ相手 | `C.callee`。そばにいれば本人、かくれていればその場所のもの、いなければ「とおい返事」 |
| 写せる字 | `C.letters(HV, e, named)`。名札で呼んだ時だけ `name` が加わり、鏡にだけ届く |
| 写しの残る時間 | `C.LASTS` 45秒、濃い字は 75秒（`C.cast` に `lasts` で渡す）。[写しの始末](#copies)を参照 |
| 声の数 | `C.rules.cost`。濃い字、水かがみの杖で一つずつ減る |

UI が持つべき決まり：どれを／どうする／どこへ のほかに「写す字」の欄が要るのは、ミラの時だけ。`5.2-B` の入力部品と同じ考えかたで足りる。

<a id="copies"></a>
### 写しの始末

写した字は `e.copies[字]` に、**書いた所と、もとの値だけ**を覚える。残っている間は `e.s.mira` も立つので、「どれを」のミラで写しのあるものを選べる。消す時は、写した値がそのまま残っている所だけをもどす。もとからの性質と、あとからかけた言葉は残る。

| 統合側がすること | 呼ぶもの |
|---|---|
| 時計を進める | `w.now` に舞台の秒を返す。詠唱中・紙を開いている間・画面が隠れている間は止める（5.2-B と同じ） |
| 時間切れ | 時計が進むたびに `C.fade(HV, w)`。消えた字が `[{ e, ev: 'fade', letters }]` で返る |
| 場所の物を保存する | 第一章の `W.stow` を `C.withoutCopies(HV, W.ents, stow)` で包む。**包まないと、写した字や大きさが本物として保存される** |
| ひとつ戻す | `W.snap`・`W.back` に `e.copies` を足す（値の写しを取る）。手本は 5.2-B の `grammar.js` |
| `C.cast` を通さずに `e.s`・`e.size` を変えた | 直後に `C.syncCopies(HV, e)` |

- 消すのは `C.uncopy` 一つ。**`e.s[…] = 0` と直接書いて消さない。** 大きさがもどらず、もとの性質まで消える。
- 決まりは 5.2-B と同じ。足したのは四つ：氷から写した「アク」は氷ごと消える／大きさはふえた分だけもどる／写した字と同じ言葉をあとからかければ、その字は本物になる／解いたあとの姿（`then`）になった所は消えない（四層の九つの家）。
- 写す先と先に反応した時（火の上に水など）は第一章の法則の結果になり、`ev` はそのできごとの名。字が残れば `ev` は `copy` で、起きた反応は `R` の `by` に入る。

### 判定で気をつけること

- **冬至の夜（j2）は、その夜の一文だけで決まる**（`C.townLit(c)`）。町の絵にイグ・ルミ（じかに、または写して）、またはオーレの名札に、灯りの言葉（イグ・ルミ）か目のさめる言葉（トール、ノン・ソム）。`far_town` は「町を呼んだことがある」という印で、判定には使わない。文のどこかにニルがあれば、ニルスがとめる。
- 名ざしの授業の最後（`w3c`）では、別の一人ぶんを選り分けた時に `sorted` を立てて先生がたずねる。続ける場合は、あとから「！」のモルテン先生に話しかけて授業を終えられる。
- 地図の羅針盤が動くのは y1 から（`C.mapHit`）。x2 で数えるのは、その場面でオーケを呼んだ回数だけで、`C.marks` が `call1`・`call2` と返事の文を返す。統合側で回数を数えなくてよい。

### 進行側が立てる印

| いつ | 印 |
|---|---|
| 場所へ入った | `tower_場所`。`C.autoSides(w)` を見て、たのまれない寄り道をはじめる |
| 紙きれ・うすれた本を調べた | `memo1`〜`memo5`、`read_読みもの` |
| かごの物を調べた | `clue_落としもの` |
| 名札帳を開いた | `openedbook` |
| 雪像の点が出た | `snowbest`（よかった審査員の数） |
| 話しかけた | `n_t_人物` |
| 戦いが終わった | `w_組`（倒した）・`c_組`（しずめた）・`l_組`（負けた）と `f_組` |
| 進行を確定した | `C.decisions[進行ID].flag`。授業は `lessonDone`、星の仕上げは `stars` など。ランタンは状態を判定し、返事の後に自動で次へ進む |

鐘の `ring`、大鏡の `ripple`・`dim`、灯りの `weak`、扉の `life`（耳をすます）、小びんの列の `down`、洗濯かごの `still`、荷車の `snowy`、灰色の字の `awake` は、演出の時だけ `e.s` に立てる。扉・箱・小びんは `e.open`。

## 5　話しかける

本筋の[進行の選択肢](FORMAT.md#進行の選択肢)は [`js/ch2-play.js`](../../../js/ch2-play.js) から呼ぶ。場面の場所と、いま舞台にいる本人や物であることを確かめ、`C.decision(w, 対象ID)` を引く。人物は話しかけた時、物はその札の操作を選んだ時に受け付ける。

確認を見送った場合、`chat` があれば通常の会話や依頼に戻る。点呼の前夜は、ペンを受け取り、名札帳でオーケの札を選んで初めて確定する。閉じた時、別の札を選んだ時は再度話しかけられる。

確定前に対象と条件をもう一度確かめ、印を立てて `choice` を進行側へ渡す。授業の達成と同時に終える場合だけは、その詠唱に続けて判定する。

`C.talkPlan(w, 人物)` が、起こることを一つに決めて `{ kind, txt, set, tag, side, lost, exp }` を返す。順に、台本を流し、`tag` があれば名札を渡し、`set` を立て、`exp` を足す。話しかけなくても終わる寄り道は、唱えたあとに `done(w, c)` を見る。**お礼と受けとり印は、同じ一回の保存に入れる。**

名札帳の「どこにいる」は `C.where(w, 名札)`、六つの語以外の返事は `C.reply`、名札をもらえない相手は `C.noTag`。

## 6　戦い

`C.fights` は第一章の `ST.fightCfg` と同じ形に、次を足した。

| 欄 | 中身 |
|---|---|
| `soft` ・ `anyEnd` ・ `noItem` | 負けても減らない ／ 勝っても負けても進む ／ 道具なし |
| `guest` ・ `helper` | 雪合戦の途中で授業を知らせに来るモルテン先生（`say` は登場の台詞、`hit.flag` は当てた記録） ／ 二層で並んで戦うアクセル |
| `look` ・ `command` | 作戦から選ぶ一手。`look` は読むだけで決着せず、仲間と相手の番へ続き、済むと `command` が並ぶ（ゆびきりの紙を読む、部屋の名を告げる）。`hurt` は先に傷つけていた時の台詞 |
| `notice` | 巡のはじめに、仲間が気づいたことを一度だけ言う（大鏡の曇り） |
| `faces` ・ `onHalf` | 大鏡の後半。`C.rules.turn` が巡のはじめに、見せる台詞の鍵を返す |
| `opt` | 相手の作りかた（声の三つ、まえの呪文十四） |
| `prize` ・ `after1` ・ `loseTip` ・ `coach` | お礼の台本 ／ 一度目のあと ／ 負けた時のひとこと ／ お手本 |

- 文を唱える入口は `C.rules.run(HV, b, spell)` 一つ。本編の `B.castG` が、並べた順に一語ずつ働かせる。ミラと、名札へ向けたヴェルだけは、`word` で渡した二章の処理が受けもつ。順番は探索の `C.cast` と同じで、声と使った回数は一文に一度だけ。
- 戦いの写しは二巡（濃い字は三巡）でうすれる。巡のはじめの `C.rules.turn` が消し、消えた字は `b.faded` に入る。ノン・ミラは `C.rules.run` が写しだけを消し、消すものがなければ `already` を返す。本編の `B.cast` をじかに呼ぶ所があれば、続けて `C.rules.after` を呼ぶ。
- 名札の返事は `C.rules.tag`、断る理由は `C.rules.canTag`。ロッタの歌とニルスの名のりは `sing`・`nanori`、まじないは `charm`。
- 実際の強さは `C.hero`（第一章の `G.hero` に、鍛えた回数と字の濃さを足したもの）。
- 予告には、第一章の `k` のほかに `sign`（頭の上の文。あれば優先）がある。絵の動作は敵の `pose`、絵の ID は `art`（どちらも A-2 の ID）。ゆびきりは敵 ID が `yubikiriR`・`yubikiriL`、絵は `yubikiri` 一つ。
- 任意の戦いのはじめかたは `C.starts`。
- 数は試算の値。バランスの最終調整はしていない。

## 7　保存と、章のはじまり

`C.carry(第一章の保存)` が、二章のはじめの保存を新しく作る。もとの保存は書きかえない。書く順番、控え、読みなおしは [09 の手順](../../../story/09_CHAPTER_FLOW.md#copy)に従う。二章で増える保存の項目は `tags`（名札）`slots`（しおり）`mods`（鍛えた回数）`charms` `tagLines` `ink`。控えの許可項目に加える（[C2](../../../story/chapters/ch02/CHECKS.md#review-51)）。前の章の事実は `f.ch1` にだけある。

## 8　作画

`ObjectArt` の使いかたは第一章と同じ。`js/objects.js` は種類を `A.SCALE` で見分けるので、読みこむだけで描ける。

- 姿は `A.resolve` が `e.s` と `e.open` から決める。姿の名と寸法は [一覧](CATALOG.md#objects)。`basin` の `alone` だけは、演出で直接名を渡す。
- 影だけの物は、第一章の `s.hid` の描きかたのまま。大鏡は `hid` でも消えない。
- 動きをおさえる設定（`prefers-reduced-motion`）では止まる。
- `WinterGrounds` を焼いた背景には建物が入っている。同じ場所の第一章の建物を重ねない。

## 9　守ること

- **文字に出さない**：影の人の名、国の名、灯りの字の意味、ニルスの出自。データの名も `kagebito`・`lampwindow` のまま使う。「灯りの字が同じ」はフィンの心の声だけで、しるべ・記録・図鑑に書かない。
- フィンの家族は「おかえり」を言わない。選択肢・めあて・記録・データの名にも使わない。
- 任意の五語、レベル、コイン、寄り道を、進む条件にしない。
- 文を直したら、`node tools/story.cjs --write` で[原文資料](../../../story/chapters/ch02/SCRIPT.md)を作りなおす。本編へ移したあとは、出どころの道筋（`tools/story.cjs` の読みこみ先）を本編側へ切りかえる。

## 10　すすめる順

1. 塔の四層だけを、保存なしで開く（`tw4`・`q2`）。ミラの欄、写し、灯りの重ねをここで決める
2. `port.world`・`run` と舞台の `C.decision` をつなぎ、w1〜o4 を通す
3. 戦いの入口。`mogomogo` と `yubikiri` で、名札へのヴェルと `command` を確かめる
4. 自由な時間（`errand`）と `talkPlan`、名札帳
5. 残りの場面、地図の二つの宛先（遠よび、羅針盤）、寄り道
6. 章のつなぎと保存。[点検表](../../../story/chapters/ch02/CHECKS.md#save)の十四通り

各段で `tools/walk_test.cjs`・`sides_test.cjs`・`gate_test.cjs`・`copy_test.cjs` を回し、本編の動きが見本とちがったら、どちらが正しいかを決めてから直す。
