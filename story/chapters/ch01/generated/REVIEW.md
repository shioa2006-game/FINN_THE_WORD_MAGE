# 抽出点検表（自動生成）

[章の索引](../README.md) ・ [手作業の検証](../VERIFICATION.md) ・ [更新方法](../../../README.md)

## 収録件数

進行 ID 35 件。各レコードを一度ずつ集計。同一文の別発生箇所、分岐候補、演出や名称も個別。

| 資料 | 件数 | 内訳 |
|---|---:|---|
| [SCRIPT](../SCRIPT.md) | 952 | 操作 145、地の文 84、演出 186、幕間 4、台詞 416、指示 52、助言 38、開戦 5、読解 2、選択肢 3、誤答 2、敗北 2、吹き出し 2、案内 1、手紙 7、終幕 3 |
| [REACTIONS](../REACTIONS.md) | 815 | 案内 4、演出 2、吹き出し 375、通知 19、名称 14、戦闘 198、説明 14、助言 62、行動 10、魔法結果 117 |
| [OPTIONAL](../OPTIONAL.md) | 659 | 台詞 135、地の文 19、吹き出し 18、案内 13、名称 188、説明 190、指示 7、選択肢 2、演出 1、開戦 1、敗北 2、贈り物 5、白抜け 12、語彙 30、店頭 1、調査 18、読解 17 |

## 動的な差し込み・要確認

条件式、表示名、数値、読解結果などは実行時に決まる。置換前の原文・式に戻る。固定の改行や強調は台本で確認する。

| 参照 | 分類 | 対象・冒頭 |
|---|---|---|
| [ch01-00212](../SCRIPT.md#ch01-00212) | k2 / 操作 | goal　（あと ${n}） |
| [ch01-00224](../SCRIPT.md#ch01-00224) | k2 / 助言 | near　まだ ${n}つ 燃えている。「燃えているもの すべて」に 話しかけたら、どうだろう。 |
| [ch01-00322](../SCRIPT.md#ch01-00322) | t2 / 操作 | hints　いま いちばん 近いのは「${HV.S.sight\[q\].map(k =&gt; (HV.things\[k\]  |
| [ch01-00327](../SCRIPT.md#ch01-00327) | t2 / 台詞 | outro　『${HV.WORDS\[w\].kana}』……。読めた！ |
| [ch01-00386](../SCRIPT.md#ch01-00386) | g1 / 操作 | goal　かわいた草木だけに 水をやる（${W.place === 'greenhouse' ? wetp() : |
| [ch01-00403](../SCRIPT.md#ch01-00403) | g1 / 助言 | near　ええぞ、あと ${3 - wetp()}本じゃ。 |
| [ch01-00582](../SCRIPT.md#ch01-00582) | r2 / 助言 | near　……うかんでるのは ${n}人。三人とも なら、渡れるかも。 |
| [ch01-00635](../SCRIPT.md#ch01-00635) | i1 / 操作 | goal　あたりを 明るくする（灯り ${Math.min(2, W.place === 'ruin1' ? li |
| [ch01-00724](../SCRIPT.md#ch01-00724) | b1 / 台詞 | libra / onTurn　${all.slice(0, -2).map(w =&gt; HV.WORDS\[w\].kana + '！'). |
| [ch01-00725](../SCRIPT.md#ch01-00725) | b1 / 台詞 | libra / onTurn　${all.slice(-2).map(w =&gt; HV.WORDS\[w\].kana + '！').joi |
| [ch01-00830](../SCRIPT.md#ch01-00830) | s1 / 操作 | goal　かすれた字を よみとく（${Math.min(3, (HV.S.sight.nil &#124;&#124; \[\]).len |
| [ch01-00890](../SCRIPT.md#ch01-00890) | s2 / 終幕 | credits　おぼえた言葉　${S.words.length}　　となえた回数　${S.casts}<br>じっけん記録　$ |
| [ch01-00899](../REACTIONS.md#ch01-00899) | guide / 案内 | C / item　&lt;b&gt;${HV.gear.ITEMS\[a\[0\]\].name}&lt;/b&gt; ×${+a\[1\] &#124;&#124; 1} を  |
| [ch01-00900](../REACTIONS.md#ch01-00900) | guide / 案内 | ST.goal　地図から「${HV.scenes\[st.at\].name.split('・').pop()}」へ |
| [ch01-00975](../OPTIONAL.md#ch01-00975) | talk / 吹き出し | ST.talk　……すう……すう…… |
| [ch01-00976](../OPTIONAL.md#ch01-00976) | talk / 吹き出し | ST.talk　…………（石なので、しゃべれない） |
| [ch01-00977](../OPTIONAL.md#ch01-00977) | talk / 吹き出し | ST.talk　…………（かちこちだ） |
| [ch01-00979](../OPTIONAL.md#ch01-00979) | side / 案内 | start　たのまれごと&lt;br&gt;&lt;b&gt;${Q\[k\].name}&lt;/b&gt; |
| [ch01-00980](../OPTIONAL.md#ch01-00980) | side / 案内 | finish　&lt;b&gt;「${Q\[k\].name}」&lt;/b&gt; をはたした！ |
| [ch01-00981](../OPTIONAL.md#ch01-00981) | side / 案内 | coin　${n}コイン もらった |
| [ch01-01072](../OPTIONAL.md#ch01-01072) | side / 案内 | q.endRun　&lt;b&gt;「${q.name}」&lt;/b&gt; をはたした！ |
| [ch01-01088](../OPTIONAL.md#ch01-01088) | restore / 案内 | SD.after　街灯は、あと ${n}本。 |
| [ch01-01091](../OPTIONAL.md#ch01-01091) | restore / 地の文 | SD.after　影の上に、ものが そっと 色をとりもどす。――${r.e.name}。 |
| [ch01-01092](../OPTIONAL.md#ch01-01092) | restore / 地の文 | SD.after　${r.e.d.t} |
| [ch01-01130](../OPTIONAL.md#ch01-01130) | side / 案内 | SD.freeGoal　すきなところへ（白いもの あと${Math.max(0, w)}・影だけの忘れもの あと${s}） |
| [ch01-01442](../REACTIONS.md#ch01-01442) | explore / 吹き出し | Y.preview　あ、わたしも 入ってる！ |
| [ch01-01463](../OPTIONAL.md#ch01-01463) | inspect / 調査 | Y.info　まっしろだ。${e.d.lostText &#124;&#124; ''} |
| [ch01-01494](../OPTIONAL.md#ch01-01494) | inspect / 調査 | Y.read　&lt;h2&gt;字を よみとく&lt;small&gt;三つに 共通する性質は？&lt;/small&gt;&lt;/h2&gt;&lt;div clas |
| [ch01-01495](../OPTIONAL.md#ch01-01495) | inspect / 調査 | Y.read　……ちがう。「${defOf(x\[0\]).name}」には 当てはまらない。${miss &gt; 1 ? ' |
| [ch01-01496](../OPTIONAL.md#ch01-01496) | inspect / 調査 | Y.learn　&lt;div class="learn" style="--h:${o.hue}"&gt;&lt;p&gt;${self ?  |
| [ch01-01500](../REACTIONS.md#ch01-01500) | explore / 通知 | Y.record　じっけん記録 ${n}&lt;br&gt;&lt;b&gt;「${c\[1\]}」&lt;/b&gt; |
| [ch01-01502](../REACTIONS.md#ch01-01502) | explore / 通知 | Y.cast　${kan(h.map(e =&gt; e.name))}も 入っている。それでも よければ、もう一度 「とな |
| [ch01-01503](../REACTIONS.md#ch01-01503) | explore / 吹き出し | Y.cast　HV.lang.kana(sp.fx) + '！' |
| [ch01-01504](../REACTIONS.md#ch01-01504) | explore / 通知 | Y.cast　${r.e.name}は 白いままだ。……ぬけているのは、別の言葉らしい。 |
| [ch01-01507](../REACTIONS.md#ch01-01507) | explore / 通知 | Y.cast　それを見て、${kan(\[...new Set(r.map(e =&gt; e.name))\])}も 帰ってい |
| [ch01-01508](../REACTIONS.md#ch01-01508) | explore / 通知 | Y.cast　${left\[0\].name}が、こちらに 気づいた！ |
| [ch01-01509](../REACTIONS.md#ch01-01509) | explore / 通知 | Y.calm　{n}は おとなしくなった。 |
| [ch01-01510](../REACTIONS.md#ch01-01510) | explore / 通知 | Y.regain　&lt;b&gt;${U.esc(e.name)}&lt;/b&gt;に「${WD\[w\].kana}」が もどった&lt;br&gt;もどし |
| [ch01-01512](../REACTIONS.md#ch01-01512) | explore / 通知 | Y.hist　&lt;h2&gt;まえの呪文&lt;small&gt;えらぶと、そのまま 使える&lt;/small&gt;&lt;/h2&gt;&lt;div class |
| [ch01-01514](../REACTIONS.md#ch01-01514) | explore / 通知 | HV.gain　経験 +${n} |
| [ch01-01515](../REACTIONS.md#ch01-01515) | explore / 通知 | Y.showLv　&lt;b&gt;レベル ${b} に あがった！&lt;/b&gt;&lt;br&gt;HP ${p.hp}→${q.hp}　声 ${p. |
| [ch01-01874](../REACTIONS.md#ch01-01874) | beasts / 戦闘 | mokujin.plan.note　{n}は かくかくと 礼をした。 |
| [ch01-01875](../REACTIONS.md#ch01-01875) | beasts / 戦闘 | mokujin.koText　{n}は、かたんと 音をたてて 止まった。 |
| [ch01-01880](../REACTIONS.md#ch01-01880) | beasts / 戦闘 | hokori.plan.note　{n}は ころころ ころがっている。 |
| [ch01-01881](../REACTIONS.md#ch01-01881) | beasts / 戦闘 | hokori.calmText　{n}は 風にのって、うれしそうに 窓から とんでいった。 |
| [ch01-01886](../REACTIONS.md#ch01-01886) | beasts / 戦闘 | shimi.calmText　{n}は「けぷっ」と いって、まんぷくで 帰っていった。 |
| [ch01-01891](../REACTIONS.md#ch01-01891) | beasts / 戦闘 | usagi.plan.note　{n}は 後ろ足で 地面を けっている……！ |
| [ch01-01892](../REACTIONS.md#ch01-01892) | beasts / 戦闘 | usagi.calmText　{n}は 大きくなった自分の影を見て、ふんっと胸をはった。もう なにも こわくないらしい。堂々と 帰って |
| [ch01-01897](../REACTIONS.md#ch01-01897) | beasts / 戦闘 | kaeru.plan.note　{n}は「けふっ」と かわいた せきをした。 |
| [ch01-01898](../REACTIONS.md#ch01-01898) | beasts / 戦闘 | kaeru.calmText　「けろ……けろろ〜ん」{n}の ひびわれた肌に 水がしみこんだ。うっとりした顔で、もう おこっていない。 |
| [ch01-01903](../REACTIONS.md#ch01-01903) | beasts / 戦闘 | kabu.plan.note　{n}は 根っこで 足ぶみしている。 |
| [ch01-01904](../REACTIONS.md#ch01-01904) | beasts / 戦闘 | kabu.calmText　{n}は ずぼっと 土にうまって、きもちよさそうに 目をとじた。 |
| [ch01-01909](../REACTIONS.md#ch01-01909) | beasts / 戦闘 | dake.calmText　{n}は まぶしくなくなった。「……ふわあ」やっと 眠れる、という顔で まるくなった。 |
| [ch01-01914](../REACTIONS.md#ch01-01914) | beasts / 戦闘 | hino.plan.note　{n}の のどが、赤く ふくらんだ……！ |
| [ch01-01915](../REACTIONS.md#ch01-01915) | beasts / 戦闘 | hino.calmText　{n}の炎が、ぼうっと大きくなった。「くるる……」あったかくて、すっかり ごきげんだ。 |
| [ch01-01920](../REACTIONS.md#ch01-01920) | beasts / 戦闘 | mogu.plan.note　{n}は 土にもぐった。地面が もりあがってくる……！ |
| [ch01-01921](../REACTIONS.md#ch01-01921) | beasts / 戦闘 | mogu.calmText　{n}の 岩の よろいが、羽根のように 軽くなった。「おお……肩が らくじゃ……」と いいたげだ。 |
| [ch01-01926](../REACTIONS.md#ch01-01926) | beasts / 戦闘 | shika.plan.note　{n}の角に、雷が あつまっていく……！ |
| [ch01-01927](../REACTIONS.md#ch01-01927) | beasts / 戦闘 | shika.resistText　ばちっ！ {n}の雷が、言葉を はじきとばした。……先に、雷を なんとかしないと とどかない。 |
| [ch01-01928](../REACTIONS.md#ch01-01928) | beasts / 戦闘 | shika.act　{n}は 角をふった。……雷が、たまっていない！ |
| [ch01-01929](../REACTIONS.md#ch01-01929) | beasts / 戦闘 | shika.calmText　{n}の足の傷が ふさがった。あらい息が、しずかになっていく。……大きな目が、フィンを見ている。 |
| [ch01-01934](../REACTIONS.md#ch01-01934) | beasts / 戦闘 | yoroi.plan.note　{n}は 剣を 高く ふりあげた……！ |
| [ch01-01935](../REACTIONS.md#ch01-01935) | beasts / 戦闘 | yoroi.calmText　がしゃん……。{n}は 三百年ぶりに 剣をおろし、しずかに 休んだ。 |
| [ch01-01941](../REACTIONS.md#ch01-01941) | beasts / 戦闘 | axel.koText　{n}は、ぺたんと しりもちを ついた。 |
| [ch01-01946](../REACTIONS.md#ch01-01946) | beasts / 戦闘 | libra.resistText　{n}は 頭をふった。……まだ、眠るわけには いかない、というように。 |
| [ch01-01947](../REACTIONS.md#ch01-01947) | beasts / 戦闘 | libra.starve　{n}の おなかが、ずっと 鳴っている。……もう これ以上ないほど、あばれている！ |
| [ch01-01948](../REACTIONS.md#ch01-01948) | beasts / 戦闘 | libra.starve　{n}の おなかが、また 鳴った。……もっと あばれだした！（痛みが さらに つよくなる） |
| [ch01-01949](../REACTIONS.md#ch01-01949) | beasts / 戦闘 | libra.starve　{n}の おなかが、ぐうう と 鳴った。……はらぺこで、あばれだした！（痛みが つよくなる） |
| [ch01-01950](../REACTIONS.md#ch01-01950) | beasts / 戦闘 | libra.act　{n}は 口をあけた。……食べる言葉が、見つからない。 |
| [ch01-01951](../REACTIONS.md#ch01-01951) | beasts / 戦闘 | libra.act　{n}は「 |
| [ch01-01953](../REACTIONS.md#ch01-01953) | beasts / 戦闘 | libra.act　{n}の おなかが、すこし ふくれた。……あばれかたが おさまった。（痛みが もとに もどる） |
| [ch01-01954](../REACTIONS.md#ch01-01954) | beasts / 戦闘 | libra.act　{n}は「 |
| [ch01-01956](../REACTIONS.md#ch01-01956) | beasts / 戦闘 | libra.act　{n}は、声の「アミ」を そっと のみこんだ。　……長いしっぽが、ぴたりと 止まった。 |
| [ch01-01957](../REACTIONS.md#ch01-01957) | beasts / 戦闘 | libra.act　{n}は「アミ」の字を 食べた。　……かみくだくのを やめて、首を かしげている。 |
| [ch01-01958](../REACTIONS.md#ch01-01958) | beasts / 戦闘 | libra.onPal　{n}の目が、いっしゅん やわらいだ。……口が、その言葉を ほしがるように 動いた。 |
| [ch01-02035](../REACTIONS.md#ch01-02035) | fight / 戦闘 | round　${names.join('と ')}が あらわれた！ |
| [ch01-02038](../REACTIONS.md#ch01-02038) | fight / 助言 | chat　……${b.told\['h' + k\] ? '' : 'あのこには、'}『${HV.lang.kana( |
| [ch01-02041](../REACTIONS.md#ch01-02041) | fight / 戦闘 | F.cast / breath　ひと息で 唱えられるのは ${HV.bt.breath}語まで。 |
| [ch01-02045](../REACTIONS.md#ch01-02045) | fight / 戦闘 | items　&lt;h2&gt;どうぐ&lt;small&gt;つかうと、フィンの番が おわる&lt;/small&gt;&lt;/h2&gt;&lt;div class |
| [ch01-02046](../REACTIONS.md#ch01-02046) | fight / 戦闘 | party　&lt;h2&gt;作戦&lt;small&gt;ロッタとニルスへ&lt;/small&gt;&lt;/h2&gt;&lt;div class="list"&gt; |
| [ch01-02051](../REACTIONS.md#ch01-02051) | fight / 戦闘 | play　${n}は、${why &#124;&#124; '目をまわして'} 逃げていった。 |
| [ch01-02053](../REACTIONS.md#ch01-02053) | fight / 戦闘 | play　声 +${q.n} |
| [ch01-02057](../REACTIONS.md#ch01-02057) | fight / 吹き出し | play　HV.lang.kana((act.sp.who.sel &#124;&#124; \[\]).concat(act.sp.fx |
| [ch01-02061](../REACTIONS.md#ch01-02061) | fight / 戦闘 | play　「${WD\[w\].kana}」の字が もどってきた。 |
| [ch01-02063](../REACTIONS.md#ch01-02063) | fight / 戦闘 | item　声 +${n} |
| [ch01-02067](../REACTIONS.md#ch01-02067) | fight / 戦闘 | hit　${e.name}は、もう 立てない……！ |
| [ch01-02079](../REACTIONS.md#ch01-02079) | fight / 行動 | LN / bump　{n}の たいあたり！ |
| [ch01-02080](../REACTIONS.md#ch01-02080) | fight / 戦闘 | showAct　声 +${st.voice} |
| [ch01-02081](../REACTIONS.md#ch01-02081) | fight / 戦闘 | showAct　「……これ、落ちてた」ニルスが ${c}コイン ひろってきた。 |
| [ch01-02082](../REACTIONS.md#ch01-02082) | fight / 戦闘 | showFoe　${u.name}が 炎を 吹いた！ |
| [ch01-02083](../REACTIONS.md#ch01-02083) | fight / 戦闘 | showFoe　${u.name}の 落雷！ |
| [ch01-02084](../REACTIONS.md#ch01-02084) | fight / 戦闘 | showFoe　${u.name}が 無数の紙を 吹きつけた！ |
| [ch01-02085](../REACTIONS.md#ch01-02085) | fight / 吹き出し | showFoe　……ふわあ |
| [ch01-02086](../REACTIONS.md#ch01-02086) | fight / 戦闘 | reward　&lt;b&gt;${calm === (F.last &#124;&#124; \[\]).length ? 'だれも きずつけずに おさ |
| [ch01-02088](../REACTIONS.md#ch01-02088) | fight / 戦闘 | lost　&lt;h2&gt;……まけてしまった。&lt;/h2&gt;<br>        &lt;p&gt;フィンは ひざをついた。まだ、できることは |
| [ch01-02102](../REACTIONS.md#ch01-02102) | fight / 戦闘 | INT / hit　${it.big ? '強い ' : ''}こうげき ${n} → ${g ? g.name : ''} |
| [ch01-02103](../REACTIONS.md#ch01-02103) | fight / 戦闘 | INT / breath　ぜんいんに ${n} |
| [ch01-02114](../REACTIONS.md#ch01-02114) | battle / 戦闘 | hitOne　{n}は、言葉を ふりはらった！ |
| [ch01-02115](../REACTIONS.md#ch01-02115) | battle / 戦闘 | hitOne　{n}は、ぱっちり 目がさめている。……まだ、眠れそうにない。 |
| [ch01-02116](../REACTIONS.md#ch01-02116) | battle / 戦闘 | hitOne　{n}は うとうと している。もう ひとこえで 眠りそうだ。 |
| [ch01-02117](../REACTIONS.md#ch01-02117) | battle / 戦闘 | hitOne　{n}は、たたかうのを やめた。……なかまに なってくれた！ |
| [ch01-02118](../REACTIONS.md#ch01-02118) | battle / 戦闘 | hitOne　{n}は ちいさな声で「きゅう」と鳴いて、一目散に にげていった。 |
| [ch01-02119](../REACTIONS.md#ch01-02119) | battle / 戦闘 | hitOne　{n}が 光りだした。まわりが よく見える。 |
| [ch01-02120](../REACTIONS.md#ch01-02120) | battle / 戦闘 | hitOne　ばきん！ {n}の かたい よろいが くだけた！ |
| [ch01-02121](../REACTIONS.md#ch01-02121) | battle / 戦闘 | hitOne　{n}の体を、石の よろいが つつんだ！ |
| [ch01-02122](../REACTIONS.md#ch01-02122) | battle / 戦闘 | hitOne　{n}の かたい よろいが、おもちのように やわらかくなった！ |
| [ch01-02123](../REACTIONS.md#ch01-02123) | battle / 戦闘 | hitOne　{n}は、もとの しずかな ものに もどった。 |
| [ch01-02124](../REACTIONS.md#ch01-02124) | battle / 戦闘 | hitOne　{n}の胸のあたりが、ぽっと あたたかくなった。力が わいてくる！ |
| [ch01-02125](../REACTIONS.md#ch01-02125) | battle / 戦闘 | hitOne　ばりばりばりっ！ ぬれた体に、自分の雷が まわってしまった！ {n}の角から 雷が 消えた！ |
| [ch01-02126](../REACTIONS.md#ch01-02126) | battle / 戦闘 | envEffect　どかーん！！ 焼けた{n}が はじけて、かけらが 飛びちった！ |
| [ch01-02127](../REACTIONS.md#ch01-02127) | battle / 戦闘 | envEffect　{n}が いっきに 燃えあがった！ 熱い風が 相手を つつむ！ |
| [ch01-02128](../REACTIONS.md#ch01-02128) | battle / 戦闘 | envEffect　{n}が 目もくらむ光を はなった！ 相手は なにも見えない！ |
| [ch01-02130](../REACTIONS.md#ch01-02130) | battle / 戦闘 | envEffect　{n}に、目がひらいた！ いっしょに たたかってくれる！ |
| [ch01-02131](../REACTIONS.md#ch01-02131) | battle / 戦闘 | envEffect　ばきっ！ {n}が こわれた。 |
| [ch01-02132](../REACTIONS.md#ch01-02132) | battle / 戦闘 | envEffect　{n}から のびた つるが、 |
| [ch01-02134](../REACTIONS.md#ch01-02134) | battle / 戦闘 | envEffect　{n}が 凍って、地面が つるつるに！ 相手は 足を すべらせている！ |
| [ch01-02135](../REACTIONS.md#ch01-02135) | battle / 戦闘 | fling　ざっぱーん！！ {n}が 大波になって おしよせた！ |
| [ch01-02139](../REACTIONS.md#ch01-02139) | battle / 戦闘 | fling　{n}が  |
| [ch01-02141](../REACTIONS.md#ch01-02141) | battle / 戦闘 | B.friendAct　{n}は 凍りついて うごけない！ |
| [ch01-02142](../REACTIONS.md#ch01-02142) | battle / 戦闘 | B.friendAct　{n}は ぐうぐう 眠っている… |
| [ch01-02143](../REACTIONS.md#ch01-02143) | battle / 戦闘 | B.friendAct　がきん！ {n}の よろいに ひびが入って、くだけた！ |
| [ch01-02144](../REACTIONS.md#ch01-02144) | battle / 戦闘 | BLOCK / sleep　{n}は すやすや 眠っている。 |
| [ch01-02145](../REACTIONS.md#ch01-02145) | battle / 戦闘 | BLOCK / ice　{n}は 凍っていて うごけない！ |
| [ch01-02146](../REACTIONS.md#ch01-02146) | battle / 戦闘 | BLOCK / stun　{n}は くらくらして うごけない！ |
| [ch01-02147](../REACTIONS.md#ch01-02147) | battle / 戦闘 | BLOCK / bind　{n}は 身うごきが とれない！ |
| [ch01-02148](../REACTIONS.md#ch01-02148) | battle / 戦闘 | BLOCK / air　{n}は 空中で 手足を ばたばたさせている。 |
| [ch01-02149](../REACTIONS.md#ch01-02149) | battle / 戦闘 | BLOCK / fizzle　「ぷすん」……{n}の のどから、しめった けむりが 出た。 |
| [ch01-02150](../REACTIONS.md#ch01-02150) | battle / 戦闘 | BLOCK / high　{n}は とびあがったが、とどかない！ |
| [ch01-02151](../REACTIONS.md#ch01-02151) | battle / 戦闘 | BLOCK / lostsight　{n}は 相手を 見うしなって、きょろきょろしている。 |
| [ch01-02152](../REACTIONS.md#ch01-02152) | battle / 戦闘 | BLOCK / blind　{n}は 目がくらんで、なにもない ところを おそった！ |
| [ch01-02153](../REACTIONS.md#ch01-02153) | battle / 戦闘 | BREAK / ice　{n}は 体の 氷を ばりんと くだいた！ |
| [ch01-02154](../REACTIONS.md#ch01-02154) | battle / 戦闘 | BREAK / stun　{n}は 頭をふって、しびれを ふりはらった！ |
| [ch01-02155](../REACTIONS.md#ch01-02155) | battle / 戦闘 | BREAK / bind　{n}は 力まかせに ふりほどいた！ |
| [ch01-02156](../REACTIONS.md#ch01-02156) | battle / 戦闘 | BREAK / air　{n}は 空中で 体を ひねって、むかってきた！ |
| [ch01-02157](../REACTIONS.md#ch01-02157) | battle / 戦闘 | BREAK / high　{n}は 力いっぱい 地面を けって、とびあがった！ |
| [ch01-02158](../REACTIONS.md#ch01-02158) | battle / 戦闘 | BREAK / lostsight　{n}は けはいを たどって、さがしあてた！ |
| [ch01-02159](../REACTIONS.md#ch01-02159) | battle / 戦闘 | BREAK / blind　{n}は 目をとじたまま、音を たよりに むかってきた！ |
| [ch01-02160](../REACTIONS.md#ch01-02160) | battle / 戦闘 | B.FIRM / used　{n}は、その手に もう なれている。……すぐに 動きだしそうだ。ちがう手なら、どうだろう？ |
| [ch01-02161](../REACTIONS.md#ch01-02161) | battle / 戦闘 | B.FIRM / firm　{n}は、ぐっと こらえている。……いまは、どんな手でも 止まりそうにない！ |
| [ch01-02162](../REACTIONS.md#ch01-02162) | battle / 戦闘 | B.enemyAct　{n}は 様子を うかがっている。 |
| [ch01-02164](../REACTIONS.md#ch01-02164) | battle / 戦闘 | B.enemyAct　{n}は 力を ためている……！ |
| [ch01-02165](../REACTIONS.md#ch01-02165) | battle / 戦闘 | B.enemyAct　ぱくっ！ {n}が「 |
| [ch01-02167](../REACTIONS.md#ch01-02167) | battle / 戦闘 | B.enemyAct　{n}が 眠りの 胞子を ふりまいた！ |
| [ch01-02168](../REACTIONS.md#ch01-02168) | battle / 戦闘 | B.enemyAct　{n}は 様子を うかがっている。 |
| [ch01-02169](../REACTIONS.md#ch01-02169) | laws / 魔法結果 | EV / burn.t　{n}に火がついた。 |
| [ch01-02170](../REACTIONS.md#ch01-02170) | laws / 魔法結果 | EV / blaze.t　{n}は よく燃える！ 炎がひろがった。 |
| [ch01-02171](../REACTIONS.md#ch01-02171) | laws / 魔法結果 | EV / scorch.t　{n}は「あちちち！」と とびはねた。 |
| [ch01-02172](../REACTIONS.md#ch01-02172) | laws / 魔法結果 | EV / bigfire.t　{n}の炎が、もっと大きくなった！ |
| [ch01-02173](../REACTIONS.md#ch01-02173) | laws / 魔法結果 | EV / hotstone.t　{n}は真っ赤に焼けた。石は燃えないが、熱をためる。 |
| [ch01-02174](../REACTIONS.md#ch01-02174) | laws / 魔法結果 | EV / boil.t　{n}から湯気。いい湯かげんだ。 |
| [ch01-02175](../REACTIONS.md#ch01-02175) | laws / 魔法結果 | EV / melt.t　{n}の氷がとけて、水になった。 |
| [ch01-02176](../REACTIONS.md#ch01-02176) | laws / 魔法結果 | EV / steam.t　しゅうっ！ {n}の水が、いっきに湯気になった。 |
| [ch01-02177](../REACTIONS.md#ch01-02177) | laws / 魔法結果 | EV / skyfire.t　{n}は、ういたまま燃えている。空とぶ ちょうちんだ。 |
| [ch01-02178](../REACTIONS.md#ch01-02178) | laws / 魔法結果 | EV / balloon.t　{n}の中の空気があたたまって、ふんわり もちあがった。 |
| [ch01-02179](../REACTIONS.md#ch01-02179) | laws / 魔法結果 | EV / douse.t　{n}の火が消えた。 |
| [ch01-02180](../REACTIONS.md#ch01-02180) | laws / 魔法結果 | EV / freeze.t　{n}の水が、かちんと凍った！ 氷とは、熱をうばわれた水のこと。 |
| [ch01-02181](../REACTIONS.md#ch01-02181) | laws / 魔法結果 | EV / chill.t　{n}は ひんやり冷えた。…かわいているから、凍らない。 |
| [ch01-02182](../REACTIONS.md#ch01-02182) | laws / 魔法結果 | EV / icy.t　{n}は、もう これ以上なく冷えている。 |
| [ch01-02183](../REACTIONS.md#ch01-02183) | laws / 魔法結果 | EV / wet.t　{n}は びしょぬれになった。 |
| [ch01-02184](../REACTIONS.md#ch01-02184) | laws / 魔法結果 | EV / sizzle.t　じゅうっ！ 水が {n}の火を消した。 |
| [ch01-02185](../REACTIONS.md#ch01-02185) | laws / 魔法結果 | EV / crack.t　びしっ！ 焼けた{n}に水がかかって、大きく ひびが入った！ |
| [ch01-02186](../REACTIONS.md#ch01-02186) | laws / 魔法結果 | EV / sprout.t　{n}は水をすって、ぐんと のびた！ |
| [ch01-02187](../REACTIONS.md#ch01-02187) | laws / 魔法結果 | EV / drink.t　{n}は水をすって、つやつやになった。 |
| [ch01-02188](../REACTIONS.md#ch01-02188) | laws / 魔法結果 | EV / splash.t　{n}は もう びしょびしょ。しずくが はねただけだった。 |
| [ch01-02189](../REACTIONS.md#ch01-02189) | laws / 魔法結果 | EV / slick.t　{n}の氷が、もっと ぶあつくなった。 |
| [ch01-02190](../REACTIONS.md#ch01-02190) | laws / 魔法結果 | EV / rainbow.t　{n}の光と水がまざって、小さな虹がかかった！ |
| [ch01-02191](../REACTIONS.md#ch01-02191) | laws / 魔法結果 | EV / soggy.t　{n}は水をすって、しょんぼり重たくなった。 |
| [ch01-02192](../REACTIONS.md#ch01-02192) | laws / 魔法結果 | EV / wetwake.t　「つめたっ！」{n}は とびおきた。 |
| [ch01-02193](../REACTIONS.md#ch01-02193) | laws / 魔法結果 | EV / dry.t　{n}は からりと かわいた。 |
| [ch01-02194](../REACTIONS.md#ch01-02194) | laws / 魔法結果 | EV / icedry.t　{n}の氷が、しゅわっと消えた。氷も、水だから。 |
| [ch01-02195](../REACTIONS.md#ch01-02195) | laws / 魔法結果 | EV / wilt.t　{n}は水をなくして、しおれた。 |
| [ch01-02196](../REACTIONS.md#ch01-02196) | laws / 魔法結果 | EV / drain.t　{n}の水が、すっかり なくなった。 |
| [ch01-02197](../REACTIONS.md#ch01-02197) | laws / 魔法結果 | EV / already.t　{n}には、もう効き目がなかった。 |
| [ch01-02198](../REACTIONS.md#ch01-02198) | laws / 魔法結果 | EV / drynow.t　{n}は、はじめから かわいている。 |
| [ch01-02199](../REACTIONS.md#ch01-02199) | laws / 魔法結果 | EV / float.t　{n}が ふわりと うかんだ。 |
| [ch01-02200](../REACTIONS.md#ch01-02200) | laws / 魔法結果 | EV / higher.t　{n}は もっと高く うかんだ。 |
| [ch01-02201](../REACTIONS.md#ch01-02201) | laws / 魔法結果 | EV / dreamfloat.t　{n}は 眠ったまま うかんだ。空をとぶ夢を 見ているらしい。 |
| [ch01-02202](../REACTIONS.md#ch01-02202) | laws / 魔法結果 | EV / rattle.t　{n}は がたがた ゆれた。…でも、うかばない。（大きすぎるか、しっかり とめてある） |
| [ch01-02203](../REACTIONS.md#ch01-02203) | laws / 魔法結果 | EV / unheavy.t　{n}は、もとの重さに もどった。 |
| [ch01-02204](../REACTIONS.md#ch01-02204) | laws / 魔法結果 | EV / bigballoon.t　大きな{n}が、ゆらりと うかんだ。まるで、空の小島だ。 |
| [ch01-02205](../REACTIONS.md#ch01-02205) | laws / 魔法結果 | EV / land.t　{n}は、とすんと おりた。 |
| [ch01-02206](../REACTIONS.md#ch01-02206) | laws / 魔法結果 | EV / slam.t　ずしん！！ {n}が 地面に たたきつけられた！ |
| [ch01-02207](../REACTIONS.md#ch01-02207) | laws / 魔法結果 | EV / bounce.t　ぼよーん！ やわらかい{n}は、地面で はずんだ！ |
| [ch01-02208](../REACTIONS.md#ch01-02208) | laws / 魔法結果 | EV / heavy.t　{n}は ずっしり重くなって、足もとが しずんだ。 |
| [ch01-02209](../REACTIONS.md#ch01-02209) | laws / 魔法結果 | EV / grounded.t　{n}は 羽ばたいても、とべなくなった。 |
| [ch01-02210](../REACTIONS.md#ch01-02210) | laws / 魔法結果 | EV / sunk.t　{n}は これ以上、重くならない。 |
| [ch01-02211](../REACTIONS.md#ch01-02211) | laws / 魔法結果 | EV / grow.t　{n}が ぐんと大きくなった！ |
| [ch01-02212](../REACTIONS.md#ch01-02212) | laws / 魔法結果 | EV / shrink.t　{n}が きゅっと小さくなった。 |
| [ch01-02213](../REACTIONS.md#ch01-02213) | laws / 魔法結果 | EV / capbig.t　{n}は これ以上、大きくならない。 |
| [ch01-02214](../REACTIONS.md#ch01-02214) | laws / 魔法結果 | EV / capsmall.t　{n}は これ以上、小さくならない。 |
| [ch01-02215](../REACTIONS.md#ch01-02215) | laws / 魔法結果 | EV / burstice.t　{n}が大きくなって、氷が ぱりんと はじけた！ |
| [ch01-02216](../REACTIONS.md#ch01-02216) | laws / 魔法結果 | EV / sleep.t　{n}は すうすうと 眠りはじめた。 |
| [ch01-02217](../REACTIONS.md#ch01-02217) | laws / 魔法結果 | EV / silent.t　{n}は、生まれてから ずっと 眠っているようなものだ。 |
| [ch01-02218](../REACTIONS.md#ch01-02218) | laws / 魔法結果 | EV / deeper.t　{n}は もっと深く眠った。寝言が聞こえる。 |
| [ch01-02219](../REACTIONS.md#ch01-02219) | laws / 魔法結果 | EV / toohot.t　{n}は 熱くて、とても 眠れない！ |
| [ch01-02220](../REACTIONS.md#ch01-02220) | laws / 魔法結果 | EV / tooshock.t　{n}は びりびりして、眠るどころではない。 |
| [ch01-02221](../REACTIONS.md#ch01-02221) | laws / 魔法結果 | EV / wake.t　{n}が 目をさました。 |
| [ch01-02222](../REACTIONS.md#ch01-02222) | laws / 魔法結果 | EV / awake.t　{n}の目が、らんらんと かがやいた。もう起きている。 |
| [ch01-02223](../REACTIONS.md#ch01-02223) | laws / 魔法結果 | EV / shine.t　{n}が 光りだした。 |
| [ch01-02224](../REACTIONS.md#ch01-02224) | laws / 魔法結果 | EV / dazzle.t　{n}が 目もくらむほど かがやいた！ |
| [ch01-02225](../REACTIONS.md#ch01-02225) | laws / 魔法結果 | EV / jewel.t　{n}の中に光がともった。宝石みたいだ。 |
| [ch01-02226](../REACTIONS.md#ch01-02226) | laws / 魔法結果 | EV / icelight.t　{n}の氷が 光をちらして、あたり一面が きらきらした！ |
| [ch01-02227](../REACTIONS.md#ch01-02227) | laws / 魔法結果 | EV / dim.t　{n}の光が消えた。 |
| [ch01-02228](../REACTIONS.md#ch01-02228) | laws / 魔法結果 | EV / shade.t　{n}は 夕方みたいに暗くなった。 |
| [ch01-02229](../REACTIONS.md#ch01-02229) | laws / 魔法結果 | EV / mend.t　{n}が、すっかり もとどおりに なおった！ |
| [ch01-02230](../REACTIONS.md#ch01-02230) | laws / 魔法結果 | EV / heal.t　{n}の傷が、すうっと ふさがった。 |
| [ch01-02231](../REACTIONS.md#ch01-02231) | laws / 魔法結果 | EV / refresh.t　{n}は、すみずみまで つやつやになった。 |
| [ch01-02232](../REACTIONS.md#ch01-02232) | laws / 魔法結果 | EV / regrow.t　焼けた{n}から、新しい芽が ふきだした！ |
| [ch01-02233](../REACTIONS.md#ch01-02233) | laws / 魔法結果 | EV / brk.t　ばきっ！ {n}が こわれた。 |
| [ch01-02234](../REACTIONS.md#ch01-02234) | laws / 魔法結果 | EV / shatter.t　がしゃーん！ 凍った{n}が、氷ごと くだけちった！ |
| [ch01-02235](../REACTIONS.md#ch01-02235) | laws / 魔法結果 | EV / tough.t　{n}は、びくともしない。 |
| [ch01-02236](../REACTIONS.md#ch01-02236) | laws / 魔法結果 | EV / ouch.t　{n}は いたそうに 顔をしかめた。 |
| [ch01-02238](../REACTIONS.md#ch01-02238) | laws / 魔法結果 | EV / petrify.t　{n}は かちこちの石になった！ |
| [ch01-02239](../REACTIONS.md#ch01-02239) | laws / 魔法結果 | EV / stonefall.t　石になった{n}は、ういていられず 落ちた！ |
| [ch01-02240](../REACTIONS.md#ch01-02240) | laws / 魔法結果 | EV / harden.t　{n}は 石のように かたくなった。 |
| [ch01-02241](../REACTIONS.md#ch01-02241) | laws / 魔法結果 | EV / unstone.t　{n}が、石から もとの姿に もどった！ |
| [ch01-02242](../REACTIONS.md#ch01-02242) | laws / 魔法結果 | EV / soften.t　{n}は、おもちみたいに やわらかくなった。 |
| [ch01-02243](../REACTIONS.md#ch01-02243) | laws / 魔法結果 | EV / floppy.t　{n}は ふにゃふにゃになった。 |
| [ch01-02244](../REACTIONS.md#ch01-02244) | laws / 魔法結果 | EV / petal.t　{n}は 石の花になった。 |
| [ch01-02245](../REACTIONS.md#ch01-02245) | laws / 魔法結果 | EV / vines.t　{n}に、するすると つるが からまった。 |
| [ch01-02246](../REACTIONS.md#ch01-02246) | laws / 魔法結果 | EV / bloom.t　{n}に、つぎつぎと 花がさいた！ |
| [ch01-02247](../REACTIONS.md#ch01-02247) | laws / 魔法結果 | EV / leafshade.t　しげった葉が {n}を すっぽり おおって、光が かくれた。 |
| [ch01-02248](../REACTIONS.md#ch01-02248) | laws / 魔法結果 | EV / flowerhead.t　{n}の頭に、ぽんっと 花がさいた。 |
| [ch01-02249](../REACTIONS.md#ch01-02249) | laws / 魔法結果 | EV / moss.t　ぬれた{n}に、みるみる 苔がひろがった。 |
| [ch01-02250](../REACTIONS.md#ch01-02250) | laws / 魔法結果 | EV / ashes.t　はえた草は、{n}の熱で すぐ燃えてしまった。 |
| [ch01-02251](../REACTIONS.md#ch01-02251) | laws / 魔法結果 | EV / coldseed.t　{n}は凍っていて、草の芽が出てこない。 |
| [ch01-02252](../REACTIONS.md#ch01-02252) | laws / 魔法結果 | EV / wither.t　{n}は かさかさに枯れた。 |
| [ch01-02253](../REACTIONS.md#ch01-02253) | laws / 魔法結果 | EV / unvine.t　{n}の つるが、ぽろぽろと 落ちた。 |
| [ch01-02254](../REACTIONS.md#ch01-02254) | laws / 魔法結果 | EV / noplant.t　{n}には、枯れるところがない。 |
| [ch01-02255](../REACTIONS.md#ch01-02255) | laws / 魔法結果 | EV / fly.t　{n}が びゅんっと 飛んでいった！ |
| [ch01-02256](../REACTIONS.md#ch01-02256) | laws / 魔法結果 | EV / crash.t　{n}が びゅんっと飛んで、ぶつかった！ |
| [ch01-02257](../REACTIONS.md#ch01-02257) | laws / 魔法結果 | EV / stuck.t　{n}は 根が生えたように 動かない。…重すぎるみたいだ。 |
| [ch01-02258](../REACTIONS.md#ch01-02258) | laws / 魔法結果 | EV / spin.t　{n}が、ごうごうと 動きだした！ |
| [ch01-02259](../REACTIONS.md#ch01-02259) | laws / 魔法結果 | EV / stop.t　{n}が、ぴたりと 止まった。 |
| [ch01-02260](../REACTIONS.md#ch01-02260) | laws / 魔法結果 | EV / still.t　{n}は、はじめから じっとしている。 |
| [ch01-02261](../REACTIONS.md#ch01-02261) | laws / 魔法結果 | EV / pin.t　{n}は、その場で ぴたっと かたまった。 |
| [ch01-02262](../REACTIONS.md#ch01-02262) | laws / 魔法結果 | EV / nowhere.t　行き先のない言葉が、{n}のまわりを くるくる回った。 |
| [ch01-02263](../REACTIONS.md#ch01-02263) | laws / 魔法結果 | EV / born.t　{n}に、目がひらいた。……生きている！ |
| [ch01-02264](../REACTIONS.md#ch01-02264) | laws / 魔法結果 | EV / lively.t　{n}は 元気いっぱいになった。 |
| [ch01-02265](../REACTIONS.md#ch01-02265) | laws / 魔法結果 | EV / quiet.t　{n}は、もとの しずかな ものに もどった。 |
| [ch01-02267](../REACTIONS.md#ch01-02267) | laws / 魔法結果 | EV / lifeless.t　{n}には、はじめから いのちがない。 |
| [ch01-02268](../REACTIONS.md#ch01-02268) | laws / 魔法結果 | EV / zap.t　ばりばりっ！ {n}の毛が さかだった！ |
| [ch01-02270](../REACTIONS.md#ch01-02270) | laws / 魔法結果 | EV / spark.t　{n}に、ぱちぱちと 雷がやどった。 |
| [ch01-02271](../REACTIONS.md#ch01-02271) | laws / 魔法結果 | EV / ground.t　雷は、{n}に あたると すっと消えた。石は、雷を とおさない。 |
| [ch01-02272](../REACTIONS.md#ch01-02272) | laws / 魔法結果 | EV / thunderlamp.t　ういている{n}が、雷雲みたいに ごろごろ鳴った！ |
| [ch01-02273](../REACTIONS.md#ch01-02273) | laws / 魔法結果 | EV / calmdown.t　{n}から 雷が ぬけていった。 |
| [ch01-02274](../REACTIONS.md#ch01-02274) | laws / 魔法結果 | EV / nozap.t　{n}は 雷を おびていない。 |
| [ch01-02275](../REACTIONS.md#ch01-02275) | laws / 魔法結果 | EV / pal.t　{n}は、うれしそうに こちらを むいた。もう、なかまだ！ |
| [ch01-02276](../REACTIONS.md#ch01-02276) | laws / 魔法結果 | EV / warm.t　{n}の胸のあたりが、ぽっと あたたかくなった。 |
| [ch01-02277](../REACTIONS.md#ch01-02277) | laws / 魔法結果 | EV / notyet.t　{n}は、ちらりと こちらを見た。……心は、まだ ひらかない。 |
| [ch01-02278](../REACTIONS.md#ch01-02278) | laws / 魔法結果 | EV / unpal.t　{n}は、ぷいっと そっぽを向いた。 |
| [ch01-02279](../REACTIONS.md#ch01-02279) | laws / 魔法結果 | EV / stranger.t　{n}とは、まだ なかまでは ない。 |
| [ch01-02280](../REACTIONS.md#ch01-02280) | laws / 魔法結果 | EV / vanish.t　{n}が 消えた！ ……影だけが、のこっている。 |
| [ch01-02281](../REACTIONS.md#ch01-02281) | laws / 魔法結果 | EV / reveal.t　影の上に、{n}が すがたを あらわした！ |
| [ch01-02282](../REACTIONS.md#ch01-02282) | laws / 魔法結果 | EV / plain.t　{n}は、はじめから ちゃんと 見えている。 |
| [ch01-02283](../REACTIONS.md#ch01-02283) | laws / 魔法結果 | EV / hidden.t　{n}は、もう かくれている。 |
| [ch01-02284](../REACTIONS.md#ch01-02284) | laws / 魔法結果 | EV / regain.t　{n}に、「{w}」の字が もどった！ 色が あふれだす—— |

## 分類外・収録対象外の候補

値の全文は出典を参照。語形・UI だけの追加と、物語上の新規文章を区別して点検する。

| 出典 | 理由・場所 | 冒頭 |
|---|---|---|
| [story 36](../../../../js/story.js#L36) | 内部エラー / D | 台本： |
| [sides 135](../../../../js/sides.js#L135) | 表示部品 / SD.acts / n | 買いもの |
| [sides 135](../../../../js/sides.js#L135) | 表示部品 / SD.acts / n | 話す |
| [sides 135](../../../../js/sides.js#L135) | 表示部品 / SD.acts / n | あける |
| [sides 135](../../../../js/sides.js#L135) | 表示部品 / SD.acts / n | なでる |
| [sides 143](../../../../js/sides.js#L143) | 表示部品 / SD.badge | 白 |
| [sides 143](../../../../js/sides.js#L143) | 表示部品 / SD.badge | 白いもの |
| [sides 143](../../../../js/sides.js#L143) | 表示部品 / SD.badge | 影 |
| [sides 143](../../../../js/sides.js#L143) | 表示部品 / SD.badge | 影だけの忘れもの |
| [sides 144](../../../../js/sides.js#L144) | 表示部品 / SD.badge | 頼 |
| [sides 144](../../../../js/sides.js#L144) | 表示部品 / SD.badge | たのまれごと |
| [sides 146](../../../../js/sides.js#L146) | 表示部品 / SD.badge | &lt;span class="${cls}" title="${name} あと${n}"&gt;&lt;i&gt;${mark}&lt;/i&gt;${n}&lt;/s |
| [lexicon 12](../../../../js/lexicon.js#L12) | 語形・翻訳 / W / ruf.noun | うかぶ |
| [lexicon 12](../../../../js/lexicon.js#L12) | 語形・翻訳 / W / ruf.adj | ういている |
| [lexicon 12](../../../../js/lexicon.js#L12) | 語形・翻訳 / W / ruf.te | ういていて |
| [lexicon 12](../../../../js/lexicon.js#L12) | 語形・翻訳 / W / ruf.nadj | ういていない |
| [lexicon 12](../../../../js/lexicon.js#L12) | 語形・翻訳 / W / ruf.nte | ういていなくて |
| [lexicon 12](../../../../js/lexicon.js#L12) | 語形・翻訳 / W / ruf.doTe | うかべて |
| [lexicon 12](../../../../js/lexicon.js#L12) | 語形・翻訳 / W / ruf.do | うかべる |
| [lexicon 12](../../../../js/lexicon.js#L12) | 語形・翻訳 / W / ruf.ndoTe | 重くして |
| [lexicon 12](../../../../js/lexicon.js#L12) | 語形・翻訳 / W / ruf.ndo | 重くする |
| [lexicon 13](../../../../js/lexicon.js#L13) | 語形・翻訳 / W / ruf.as | 浮いてる |
| [lexicon 13](../../../../js/lexicon.js#L13) | 語形・翻訳 / W / ruf.cmd | うかべ |
| [lexicon 13](../../../../js/lexicon.js#L13) | 語形・翻訳 / W / ruf.nas | 浮いてない |
| [lexicon 13](../../../../js/lexicon.js#L13) | 語形・翻訳 / W / ruf.ncmd | 重くなれ |
| [lexicon 15](../../../../js/lexicon.js#L15) | 語形・翻訳 / W / ig.noun | 火・熱 |
| [lexicon 15](../../../../js/lexicon.js#L15) | 語形・翻訳 / W / ig.adj | 燃えている |
| [lexicon 15](../../../../js/lexicon.js#L15) | 語形・翻訳 / W / ig.te | 燃えていて |
| [lexicon 15](../../../../js/lexicon.js#L15) | 語形・翻訳 / W / ig.nadj | 燃えていない |
| [lexicon 15](../../../../js/lexicon.js#L15) | 語形・翻訳 / W / ig.nte | 燃えていなくて |
| [lexicon 15](../../../../js/lexicon.js#L15) | 語形・翻訳 / W / ig.doTe | 燃やして |
| [lexicon 15](../../../../js/lexicon.js#L15) | 語形・翻訳 / W / ig.do | 燃やす |
| [lexicon 15](../../../../js/lexicon.js#L15) | 語形・翻訳 / W / ig.ndoTe | 熱をうばって |
| [lexicon 15](../../../../js/lexicon.js#L15) | 語形・翻訳 / W / ig.ndo | 熱をうばう |
| [lexicon 16](../../../../js/lexicon.js#L16) | 語形・翻訳 / W / ig.as | 燃えてる |
| [lexicon 16](../../../../js/lexicon.js#L16) | 語形・翻訳 / W / ig.cmd | 燃えろ |
| [lexicon 16](../../../../js/lexicon.js#L16) | 語形・翻訳 / W / ig.nas | 燃えてない |
| [lexicon 16](../../../../js/lexicon.js#L16) | 語形・翻訳 / W / ig.ncmd | 冷えろ |
| [lexicon 18](../../../../js/lexicon.js#L18) | 語形・翻訳 / W / ak.noun | 水 |
| [lexicon 18](../../../../js/lexicon.js#L18) | 語形・翻訳 / W / ak.adj | ぬれている |
| [lexicon 18](../../../../js/lexicon.js#L18) | 語形・翻訳 / W / ak.te | ぬれていて |
| [lexicon 18](../../../../js/lexicon.js#L18) | 語形・翻訳 / W / ak.nadj | かわいている |
| [lexicon 18](../../../../js/lexicon.js#L18) | 語形・翻訳 / W / ak.nte | かわいていて |
| [lexicon 18](../../../../js/lexicon.js#L18) | 語形・翻訳 / W / ak.doTe | ぬらして |
| [lexicon 18](../../../../js/lexicon.js#L18) | 語形・翻訳 / W / ak.do | ぬらす |
| [lexicon 18](../../../../js/lexicon.js#L18) | 語形・翻訳 / W / ak.ndoTe | かわかして |
| [lexicon 18](../../../../js/lexicon.js#L18) | 語形・翻訳 / W / ak.ndo | かわかす |
| [lexicon 19](../../../../js/lexicon.js#L19) | 語形・翻訳 / W / ak.as | ぬれてる |
| [lexicon 19](../../../../js/lexicon.js#L19) | 語形・翻訳 / W / ak.cmd | ぬれろ |
| [lexicon 19](../../../../js/lexicon.js#L19) | 語形・翻訳 / W / ak.nas | かわいてる |
| [lexicon 19](../../../../js/lexicon.js#L19) | 語形・翻訳 / W / ak.ncmd | かわけ |
| [lexicon 21](../../../../js/lexicon.js#L21) | 語形・翻訳 / W / non.noun | 〜でない |
| [lexicon 21](../../../../js/lexicon.js#L21) | 語形・翻訳 / W / non.as | 〜でない |
| [lexicon 21](../../../../js/lexicon.js#L21) | 語形・翻訳 / W / non.cmd | 逆にする |
| [lexicon 23](../../../../js/lexicon.js#L23) | 語形・翻訳 / W / gran.noun | 大きい |
| [lexicon 23](../../../../js/lexicon.js#L23) | 語形・翻訳 / W / gran.adj | 大きい |
| [lexicon 23](../../../../js/lexicon.js#L23) | 語形・翻訳 / W / gran.te | 大きくて |
| [lexicon 23](../../../../js/lexicon.js#L23) | 語形・翻訳 / W / gran.nadj | 大きくない |
| [lexicon 23](../../../../js/lexicon.js#L23) | 語形・翻訳 / W / gran.nte | 大きくなくて |
| [lexicon 23](../../../../js/lexicon.js#L23) | 語形・翻訳 / W / gran.doTe | 大きくして |
| [lexicon 23](../../../../js/lexicon.js#L23) | 語形・翻訳 / W / gran.do | 大きくする |
| [lexicon 23](../../../../js/lexicon.js#L23) | 語形・翻訳 / W / gran.ndoTe | 小さくして |
| [lexicon 23](../../../../js/lexicon.js#L23) | 語形・翻訳 / W / gran.ndo | 小さくする |
| [lexicon 24](../../../../js/lexicon.js#L24) | 語形・翻訳 / W / gran.as | 大きい |
| [lexicon 24](../../../../js/lexicon.js#L24) | 語形・翻訳 / W / gran.cmd | 大きくなれ |
| [lexicon 24](../../../../js/lexicon.js#L24) | 語形・翻訳 / W / gran.nas | 大きくない |
| [lexicon 24](../../../../js/lexicon.js#L24) | 語形・翻訳 / W / gran.ncmd | 小さくなれ |
| [lexicon 26](../../../../js/lexicon.js#L26) | 語形・翻訳 / W / som.noun | ねむる |
| [lexicon 26](../../../../js/lexicon.js#L26) | 語形・翻訳 / W / som.adj | 眠っている |
| [lexicon 26](../../../../js/lexicon.js#L26) | 語形・翻訳 / W / som.te | 眠っていて |
| [lexicon 26](../../../../js/lexicon.js#L26) | 語形・翻訳 / W / som.nadj | 眠っていない |
| [lexicon 26](../../../../js/lexicon.js#L26) | 語形・翻訳 / W / som.nte | 眠っていなくて |
| [lexicon 26](../../../../js/lexicon.js#L26) | 語形・翻訳 / W / som.doTe | 眠らせて |
| [lexicon 26](../../../../js/lexicon.js#L26) | 語形・翻訳 / W / som.do | 眠らせる |
| [lexicon 26](../../../../js/lexicon.js#L26) | 語形・翻訳 / W / som.ndoTe | 起こして |
| [lexicon 26](../../../../js/lexicon.js#L26) | 語形・翻訳 / W / som.ndo | 起こす |
| [lexicon 27](../../../../js/lexicon.js#L27) | 語形・翻訳 / W / som.as | 眠ってる |
| [lexicon 27](../../../../js/lexicon.js#L27) | 語形・翻訳 / W / som.cmd | 眠れ |
| [lexicon 27](../../../../js/lexicon.js#L27) | 語形・翻訳 / W / som.nas | 眠ってない |
| [lexicon 27](../../../../js/lexicon.js#L27) | 語形・翻訳 / W / som.ncmd | 起きろ |
| [lexicon 29](../../../../js/lexicon.js#L29) | 語形・翻訳 / W / sil.noun | 草木 |
| [lexicon 29](../../../../js/lexicon.js#L29) | 語形・翻訳 / W / sil.adj | 草木の |
| [lexicon 29](../../../../js/lexicon.js#L29) | 語形・翻訳 / W / sil.te | 草木で、 |
| [lexicon 29](../../../../js/lexicon.js#L29) | 語形・翻訳 / W / sil.nadj | 草木でない |
| [lexicon 29](../../../../js/lexicon.js#L29) | 語形・翻訳 / W / sil.nte | 草木でなくて |
| [lexicon 29](../../../../js/lexicon.js#L29) | 語形・翻訳 / W / sil.doTe | 草木をはやして |
| [lexicon 29](../../../../js/lexicon.js#L29) | 語形・翻訳 / W / sil.do | 草木をはやす |
| [lexicon 29](../../../../js/lexicon.js#L29) | 語形・翻訳 / W / sil.ndoTe | 枯らして |
| [lexicon 29](../../../../js/lexicon.js#L29) | 語形・翻訳 / W / sil.ndo | 枯らす |
| [lexicon 30](../../../../js/lexicon.js#L30) | 語形・翻訳 / W / sil.as | 草木の |
| [lexicon 30](../../../../js/lexicon.js#L30) | 語形・翻訳 / W / sil.cmd | 草よはえろ |
| [lexicon 30](../../../../js/lexicon.js#L30) | 語形・翻訳 / W / sil.nas | 草木でない |
| [lexicon 30](../../../../js/lexicon.js#L30) | 語形・翻訳 / W / sil.ncmd | 枯れろ |
| [lexicon 32](../../../../js/lexicon.js#L32) | 語形・翻訳 / W / tera.noun | 石 |
| [lexicon 32](../../../../js/lexicon.js#L32) | 語形・翻訳 / W / tera.adj | 石の |
| [lexicon 32](../../../../js/lexicon.js#L32) | 語形・翻訳 / W / tera.te | 石で、 |
| [lexicon 32](../../../../js/lexicon.js#L32) | 語形・翻訳 / W / tera.nadj | 石でない |
| [lexicon 32](../../../../js/lexicon.js#L32) | 語形・翻訳 / W / tera.nte | 石でなくて |
| [lexicon 32](../../../../js/lexicon.js#L32) | 語形・翻訳 / W / tera.doTe | 石にして |
| [lexicon 32](../../../../js/lexicon.js#L32) | 語形・翻訳 / W / tera.do | 石にする |
| [lexicon 32](../../../../js/lexicon.js#L32) | 語形・翻訳 / W / tera.ndoTe | やわらかくして |
| [lexicon 32](../../../../js/lexicon.js#L32) | 語形・翻訳 / W / tera.ndo | やわらかくする |
| [lexicon 33](../../../../js/lexicon.js#L33) | 語形・翻訳 / W / tera.as | 石の |
| [lexicon 33](../../../../js/lexicon.js#L33) | 語形・翻訳 / W / tera.cmd | 石になれ |
| [lexicon 33](../../../../js/lexicon.js#L33) | 語形・翻訳 / W / tera.nas | 石でない |
| [lexicon 33](../../../../js/lexicon.js#L33) | 語形・翻訳 / W / tera.ncmd | やわらかく |
| [lexicon 35](../../../../js/lexicon.js#L35) | 語形・翻訳 / W / lumi.noun | 光 |
| [lexicon 35](../../../../js/lexicon.js#L35) | 語形・翻訳 / W / lumi.adj | 光っている |
| [lexicon 35](../../../../js/lexicon.js#L35) | 語形・翻訳 / W / lumi.te | 光っていて |
| [lexicon 35](../../../../js/lexicon.js#L35) | 語形・翻訳 / W / lumi.nadj | 光っていない |
| [lexicon 35](../../../../js/lexicon.js#L35) | 語形・翻訳 / W / lumi.nte | 光っていなくて |
| [lexicon 35](../../../../js/lexicon.js#L35) | 語形・翻訳 / W / lumi.doTe | 光らせて |
| [lexicon 35](../../../../js/lexicon.js#L35) | 語形・翻訳 / W / lumi.do | 光らせる |
| [lexicon 35](../../../../js/lexicon.js#L35) | 語形・翻訳 / W / lumi.ndoTe | 暗くして |
| [lexicon 35](../../../../js/lexicon.js#L35) | 語形・翻訳 / W / lumi.ndo | 暗くする |
| [lexicon 36](../../../../js/lexicon.js#L36) | 語形・翻訳 / W / lumi.as | 光ってる |
| [lexicon 36](../../../../js/lexicon.js#L36) | 語形・翻訳 / W / lumi.cmd | 光れ |
| [lexicon 36](../../../../js/lexicon.js#L36) | 語形・翻訳 / W / lumi.nas | 光ってない |
| [lexicon 36](../../../../js/lexicon.js#L36) | 語形・翻訳 / W / lumi.ncmd | 暗くなれ |
| [lexicon 38](../../../../js/lexicon.js#L38) | 語形・翻訳 / W / sana.noun | なおる |
| [lexicon 38](../../../../js/lexicon.js#L38) | 語形・翻訳 / W / sana.adj | 元気な |
| [lexicon 38](../../../../js/lexicon.js#L38) | 語形・翻訳 / W / sana.te | 元気で、 |
| [lexicon 38](../../../../js/lexicon.js#L38) | 語形・翻訳 / W / sana.nadj | 傷ついた |
| [lexicon 38](../../../../js/lexicon.js#L38) | 語形・翻訳 / W / sana.nte | 傷ついていて |
| [lexicon 38](../../../../js/lexicon.js#L38) | 語形・翻訳 / W / sana.doTe | なおして |
| [lexicon 38](../../../../js/lexicon.js#L38) | 語形・翻訳 / W / sana.do | なおす |
| [lexicon 38](../../../../js/lexicon.js#L38) | 語形・翻訳 / W / sana.ndoTe | こわして |
| [lexicon 38](../../../../js/lexicon.js#L38) | 語形・翻訳 / W / sana.ndo | こわす |
| [lexicon 39](../../../../js/lexicon.js#L39) | 語形・翻訳 / W / sana.as | 元気な |
| [lexicon 39](../../../../js/lexicon.js#L39) | 語形・翻訳 / W / sana.cmd | なおれ |
| [lexicon 39](../../../../js/lexicon.js#L39) | 語形・翻訳 / W / sana.nas | 傷ついた |
| [lexicon 39](../../../../js/lexicon.js#L39) | 語形・翻訳 / W / sana.ncmd | こわれろ |
| [lexicon 41](../../../../js/lexicon.js#L41) | 語形・翻訳 / W / vel.noun | うごく |
| [lexicon 41](../../../../js/lexicon.js#L41) | 語形・翻訳 / W / vel.adj | 動いている |
| [lexicon 41](../../../../js/lexicon.js#L41) | 語形・翻訳 / W / vel.te | 動いていて |
| [lexicon 41](../../../../js/lexicon.js#L41) | 語形・翻訳 / W / vel.nadj | 止まっている |
| [lexicon 41](../../../../js/lexicon.js#L41) | 語形・翻訳 / W / vel.nte | 止まっていて |
| [lexicon 41](../../../../js/lexicon.js#L41) | 語形・翻訳 / W / vel.doTe | 飛ばして |
| [lexicon 41](../../../../js/lexicon.js#L41) | 語形・翻訳 / W / vel.do | 飛ばす |
| [lexicon 41](../../../../js/lexicon.js#L41) | 語形・翻訳 / W / vel.ndoTe | 止めて |
| [lexicon 41](../../../../js/lexicon.js#L41) | 語形・翻訳 / W / vel.ndo | 止める |
| [lexicon 42](../../../../js/lexicon.js#L42) | 語形・翻訳 / W / vel.as | 動いてる |
| [lexicon 42](../../../../js/lexicon.js#L42) | 語形・翻訳 / W / vel.cmd | 飛んでゆけ |
| [lexicon 42](../../../../js/lexicon.js#L42) | 語形・翻訳 / W / vel.nas | 止まってる |
| [lexicon 42](../../../../js/lexicon.js#L42) | 語形・翻訳 / W / vel.ncmd | 止まれ |
| [lexicon 44](../../../../js/lexicon.js#L44) | 語形・翻訳 / W / ami.noun | なかま |
| [lexicon 44](../../../../js/lexicon.js#L44) | 語形・翻訳 / W / ami.adj | なかまの |
| [lexicon 44](../../../../js/lexicon.js#L44) | 語形・翻訳 / W / ami.te | なかまで、 |
| [lexicon 44](../../../../js/lexicon.js#L44) | 語形・翻訳 / W / ami.nadj | なかまでない |
| [lexicon 44](../../../../js/lexicon.js#L44) | 語形・翻訳 / W / ami.nte | なかまでなくて |
| [lexicon 44](../../../../js/lexicon.js#L44) | 語形・翻訳 / W / ami.doTe | なかまにして |
| [lexicon 44](../../../../js/lexicon.js#L44) | 語形・翻訳 / W / ami.do | なかまにする |
| [lexicon 44](../../../../js/lexicon.js#L44) | 語形・翻訳 / W / ami.ndoTe | なかまから外して |
| [lexicon 44](../../../../js/lexicon.js#L44) | 語形・翻訳 / W / ami.ndo | なかまから外す |
| [lexicon 45](../../../../js/lexicon.js#L45) | 語形・翻訳 / W / ami.as | なかまの |
| [lexicon 45](../../../../js/lexicon.js#L45) | 語形・翻訳 / W / ami.cmd | なかまになれ |
| [lexicon 45](../../../../js/lexicon.js#L45) | 語形・翻訳 / W / ami.nas | 仲間でない |
| [lexicon 45](../../../../js/lexicon.js#L45) | 語形・翻訳 / W / ami.ncmd | 仲間でなくなれ |
| [lexicon 47](../../../../js/lexicon.js#L47) | 語形・翻訳 / W / tor.noun | かみなり |
| [lexicon 47](../../../../js/lexicon.js#L47) | 語形・翻訳 / W / tor.adj | 雷をおびた |
| [lexicon 47](../../../../js/lexicon.js#L47) | 語形・翻訳 / W / tor.te | 雷をおびていて |
| [lexicon 47](../../../../js/lexicon.js#L47) | 語形・翻訳 / W / tor.nadj | 雷をおびていない |
| [lexicon 47](../../../../js/lexicon.js#L47) | 語形・翻訳 / W / tor.nte | 雷をおびていなくて |
| [lexicon 47](../../../../js/lexicon.js#L47) | 語形・翻訳 / W / tor.doTe | 雷を落として |
| [lexicon 47](../../../../js/lexicon.js#L47) | 語形・翻訳 / W / tor.do | 雷を落とす |
| [lexicon 47](../../../../js/lexicon.js#L47) | 語形・翻訳 / W / tor.ndoTe | 雷をぬいて |
| [lexicon 47](../../../../js/lexicon.js#L47) | 語形・翻訳 / W / tor.ndo | 雷をぬく |
| [lexicon 48](../../../../js/lexicon.js#L48) | 語形・翻訳 / W / tor.as | しびれてる |
| [lexicon 48](../../../../js/lexicon.js#L48) | 語形・翻訳 / W / tor.cmd | 雷よ落ちろ |
| [lexicon 48](../../../../js/lexicon.js#L48) | 語形・翻訳 / W / tor.nas | しびれてない |
| [lexicon 48](../../../../js/lexicon.js#L48) | 語形・翻訳 / W / tor.ncmd | 雷よぬけろ |
| [lexicon 50](../../../../js/lexicon.js#L50) | 語形・翻訳 / W / vita.noun | いのち |
| [lexicon 50](../../../../js/lexicon.js#L50) | 語形・翻訳 / W / vita.adj | 生きている |
| [lexicon 50](../../../../js/lexicon.js#L50) | 語形・翻訳 / W / vita.te | 生きていて |
| [lexicon 50](../../../../js/lexicon.js#L50) | 語形・翻訳 / W / vita.nadj | 生きていない |
| [lexicon 50](../../../../js/lexicon.js#L50) | 語形・翻訳 / W / vita.nte | 生きていなくて |
| [lexicon 50](../../../../js/lexicon.js#L50) | 語形・翻訳 / W / vita.doTe | いのちを吹きこんで |
| [lexicon 50](../../../../js/lexicon.js#L50) | 語形・翻訳 / W / vita.do | いのちを吹きこむ |
| [lexicon 50](../../../../js/lexicon.js#L50) | 語形・翻訳 / W / vita.ndoTe | いのちをしずめて |
| [lexicon 50](../../../../js/lexicon.js#L50) | 語形・翻訳 / W / vita.ndo | いのちをしずめる |
| [lexicon 51](../../../../js/lexicon.js#L51) | 語形・翻訳 / W / vita.as | 生きてる |
| [lexicon 51](../../../../js/lexicon.js#L51) | 語形・翻訳 / W / vita.cmd | 生きろ |
| [lexicon 51](../../../../js/lexicon.js#L51) | 語形・翻訳 / W / vita.nas | 生きてない |
| [lexicon 51](../../../../js/lexicon.js#L51) | 語形・翻訳 / W / vita.ncmd | しずまれ |
| [lexicon 53](../../../../js/lexicon.js#L53) | 語形・翻訳 / W / nil.noun | かくれる |
| [lexicon 53](../../../../js/lexicon.js#L53) | 語形・翻訳 / W / nil.adj | かくれている |
| [lexicon 53](../../../../js/lexicon.js#L53) | 語形・翻訳 / W / nil.te | かくれていて |
| [lexicon 53](../../../../js/lexicon.js#L53) | 語形・翻訳 / W / nil.nadj | かくれていない |
| [lexicon 53](../../../../js/lexicon.js#L53) | 語形・翻訳 / W / nil.nte | かくれていなくて |
| [lexicon 53](../../../../js/lexicon.js#L53) | 語形・翻訳 / W / nil.doTe | かくして |
| [lexicon 53](../../../../js/lexicon.js#L53) | 語形・翻訳 / W / nil.do | かくす |
| [lexicon 53](../../../../js/lexicon.js#L53) | 語形・翻訳 / W / nil.ndoTe | あらわして |
| [lexicon 53](../../../../js/lexicon.js#L53) | 語形・翻訳 / W / nil.ndo | あらわす |
| [lexicon 54](../../../../js/lexicon.js#L54) | 語形・翻訳 / W / nil.as | かくれてる |
| [lexicon 54](../../../../js/lexicon.js#L54) | 語形・翻訳 / W / nil.cmd | かくれろ |
| [lexicon 54](../../../../js/lexicon.js#L54) | 語形・翻訳 / W / nil.nas | 見えてる |
| [lexicon 54](../../../../js/lexicon.js#L54) | 語形・翻訳 / W / nil.ncmd | あらわれろ |
| [lexicon 74](../../../../js/lexicon.js#L74) | 語形・翻訳 / phrase | 〜でないもの |
| [lexicon 74](../../../../js/lexicon.js#L74) | 語形・翻訳 / phrase | なにもかも |
| [lexicon 76](../../../../js/lexicon.js#L76) | 語形・翻訳 / phrase / ami | なかま |
| [lexicon 76](../../../../js/lexicon.js#L76) | 語形・翻訳 / phrase / vita | いきもの |
| [lexicon 76](../../../../js/lexicon.js#L76) | 語形・翻訳 / phrase / sil | 草木 |
| [lexicon 76](../../../../js/lexicon.js#L76) | 語形・翻訳 / phrase / tera | 石 |
| [lexicon 78](../../../../js/lexicon.js#L78) | 語形・翻訳 / phrase | もの |
| [lexicon 83](../../../../js/lexicon.js#L83) | 語形・翻訳 / phrase | すべて |
| [lexicon 83](../../../../js/lexicon.js#L83) | 語形・翻訳 / phrase | （〜でない…） |
| [lexicon 87](../../../../js/lexicon.js#L87) | 語形・翻訳 / velAction / do | 回す |
| [lexicon 87](../../../../js/lexicon.js#L87) | 語形・翻訳 / velAction / doTe | 回して |
| [lexicon 87](../../../../js/lexicon.js#L87) | 語形・翻訳 / velAction / do | 動かす |
| [lexicon 87](../../../../js/lexicon.js#L87) | 語形・翻訳 / velAction / doTe | 動かして |
| [lexicon 88](../../../../js/lexicon.js#L88) | 語形・翻訳 / velAction | どこか |
| [lexicon 88](../../../../js/lexicon.js#L88) | 語形・翻訳 / velAction | へ |
| [lexicon 90](../../../../js/lexicon.js#L90) | 語形・翻訳 / velAction | 回したり、 |
| [lexicon 90](../../../../js/lexicon.js#L90) | 語形・翻訳 / velAction | 飛ばしたり |
| [lexicon 91](../../../../js/lexicon.js#L91) | 語形・翻訳 / velAction / do | する |
| [lexicon 91](../../../../js/lexicon.js#L91) | 語形・翻訳 / velAction / doTe | して |
| [lexicon 96](../../../../js/lexicon.js#L96) | 語形・翻訳 / deed | 〜の逆にする |
| [lexicon 101](../../../../js/lexicon.js#L101) | 語形・翻訳 / deed | もっと |
| [lexicon 104](../../../../js/lexicon.js#L104) | 語形・翻訳 / deed | … |
| [book 9](../../../../js/book.js#L9) | 魔法書・画面操作 / K.map | 行きたい場所を えらぶ |
| [book 10](../../../../js/book.js#L10) | 魔法書・画面操作 / K.map | &lt;h2&gt;地図&lt;small&gt;${title}&lt;/small&gt;&lt;/h2&gt;&lt;div class="mapw"&gt;&lt;/div&gt; |
| [book 17](../../../../js/book.js#L17) | 魔法書・画面操作 / K.map | ハルヴェルン魔法学院・ |
| [book 17](../../../../js/book.js#L17) | 魔法書・画面操作 / K.map | ミルデ村・市の広場 |
| [book 17](../../../../js/book.js#L17) | 魔法書・画面操作 / K.map | ミルデ村 |
| [book 21](../../../../js/book.js#L21) | 魔法書・画面操作 / K.map | &lt;small&gt;いま ここ&lt;/small&gt; |
| [book 27](../../../../js/book.js#L27) | 魔法書・画面操作 / K.map | いま ここ、 |
| [book 27](../../../../js/book.js#L27) | 魔法書・画面操作 / K.map | 次の目的地、 |
| [book 54](../../../../js/book.js#L54) | 魔法書・画面操作 / K.guide | &lt;h2&gt;しるべ&lt;small&gt;見ても、なにも 減らない&lt;/small&gt;&lt;/h2&gt;&lt;p style="font-weight:800; |
| [book 55](../../../../js/book.js#L55) | 魔法書・画面操作 / K.resetPlace | ものは みな、もとの場所に もどった。 |
| [book 57](../../../../js/book.js#L57) | 魔法書・画面操作 / TB / word | ことば |
| [book 57](../../../../js/book.js#L57) | 魔法書・画面操作 / TB / rec | じっけん |
| [book 57](../../../../js/book.js#L57) | 魔法書・画面操作 / TB / mono | しらべもの |
| [book 57](../../../../js/book.js#L57) | 魔法書・画面操作 / TB / beast | いきもの |
| [book 57](../../../../js/book.js#L57) | 魔法書・画面操作 / TB / gear | もちもの |
| [book 57](../../../../js/book.js#L57) | 魔法書・画面操作 / TB / log | 会話ログ |
| [book 63](../../../../js/book.js#L63) | 魔法書・画面操作 / PG / word | &lt;h2&gt;ことばの手帳&lt;/h2&gt;&lt;p&gt;まだ、まっしろだ。人やものを さわって、ふしぎな字を さがしてみよう。&lt;/p&gt; |
| [book 64](../../../../js/book.js#L64) | 魔法書・画面操作 / PG / word | &lt;p&gt;ひとつの言葉に、ふたつの顔。&lt;b&gt;「どれを」&lt;/b&gt;に置けば その性質をもつもの、&lt;b&gt;「どうする」&lt;/b&gt;に置けば そうな |
| [book 65](../../../../js/book.js#L65) | 魔法書・画面操作 / PG / rec | &lt;h2&gt;じっけん記録&lt;small&gt;${n} / ${R.length}&lt;/small&gt;&lt;/h2&gt;&lt;p&gt;おもしろいことが 起きると、 |
| [book 66](../../../../js/book.js#L66) | 魔法書・画面操作 / PG / mono | &lt;h2&gt;白ぬけ&lt;small&gt;もどした言葉 ${wn}&lt;/small&gt;&lt;/h2&gt;&lt;p&gt;言葉が ひとつ ぬけて、まっしろになったもの。 |
| [book 67](../../../../js/book.js#L67) | 魔法書・画面操作 / PG / beast | &lt;h2&gt;いきもの図鑑&lt;small&gt;${Object.keys(S.beasts).length} / ${A.length}&lt;/s |
| [book 68](../../../../js/book.js#L68) | 魔法書・画面操作 / PG / gear.staff | 杖 |
| [book 68](../../../../js/book.js#L68) | 魔法書・画面操作 / PG / gear.robe | ローブ |
| [book 68](../../../../js/book.js#L68) | 魔法書・画面操作 / PG / gear.charm | おまもり |
| [book 68](../../../../js/book.js#L68) | 魔法書・画面操作 / PG / gear | &lt;h2&gt;もちもの&lt;small&gt;Lv${h.lv}　HP ${h.hp}　声 ${h.voice}　息 ${h.breath}語　魔 |
| [book 71](../../../../js/book.js#L71) | 魔法書・画面操作 / K.gearModal | &lt;div class="bd"&gt;&lt;/div&gt;&lt;div class="opts"&gt;&lt;button type="button" cla |
| [book 78](../../../../js/book.js#L78) | 魔法書・画面操作 / HV.give | &lt;b&gt;${e.name}&lt;/b&gt;を 手に入れた！&lt;br&gt;${e.t} |
| [book 78](../../../../js/book.js#L78) | 魔法書・画面操作 / HV.give | さっそく 身につけた。（かえるときは 魔法書の「もちもの」） |
| [book 83](../../../../js/book.js#L83) | 魔法書・画面操作 / K.opt | &lt;h2&gt;設定&lt;/h2&gt;&lt;div class="row"&gt;&lt;label for="musicVol"&gt;音楽&lt;/label&gt;&lt;inpu |
| [book 90](../../../../js/book.js#L90) | 魔法書・画面操作 / K.opt | &lt;h2&gt;記録&lt;/h2&gt;&lt;p&gt;記録できていない分が きえます。タイトルに もどりますか？&lt;/p&gt;&lt;div class="opts"&gt; |

## 入力の照合

改行を LF に揃えた UTF-8 の SHA-256。抽出に現れない分岐・呼び出しの変更も検査対象。

- [story.js](../../../../js/story.js)　36f848746ff2fc8bd40a2035ce25f277df9b592916587e0c28996b933fd8584a
- [sides.js](../../../../js/sides.js)　da73d44ef903c08850e6263f25f0389a61e3291bd662c85770285b2f337d4006
- [things.js](../../../../js/things.js)　5724fa86ba23bf70ba1b07efa40693c6819dfe13959e74cc15a45b68ffd9b299
- [places.js](../../../../js/places.js)　9b51bfa03bea187afae7a17d678630f8dc4c9bc3da56f9f34a3667fd1270d904
- [gear.js](../../../../js/gear.js)　43da7d6372677707c1d27d2eb2db6d2ea9afe635824930d833c6577cbc88660f
- [lexicon.js](../../../../js/lexicon.js)　31ed5348691a5d9628efdef55a316cf046ab341b9ae9528ea60eedde037d5536
- [book.js](../../../../js/book.js)　7228ce8d13480aea5a9d78d5495a2b6164587d001210c3461247c89706dd6ca9
- [play.js](../../../../js/play.js)　4225aeac94e9b7147c948e29bc40896ec1e9c72e6389cbf1a8cff449d8f245e4
- [react.js](../../../../js/react.js)　6f443e384ee657eac3068848fba689afa4a1af10fdce6fb0a267709592a53200
- [bestiary.js](../../../../js/bestiary.js)　28ae358948e0095078b0b17c1f1bdf88cd8ebffb31f5f99189b59662f80e9973
- [fight.js](../../../../js/fight.js)　4e6afafbec6b1153ecb550a2beaaa6fc60a3434ecc6003b58b77e999b405e979
- [battle.js](../../../../js/battle.js)　0a3cabc5b9445332c6b7e5122be0a6d6d6ebe1d5fa0e688eb0711bbbb628472a
- [laws.js](../../../../js/laws.js)　13a41c6e2508b31637405b66f0baed385ed173e59db0c813721a05a9869d96ad
- [scenes/indoor.js](../../../../js/scenes/indoor.js)　6b238bcb1e4a82ae6198216d2692fcdded1e9714d7644cbe7f1dc76513574913
- [scenes/outdoor.js](../../../../js/scenes/outdoor.js)　f11a39ef879a607f0843aa2633ecc31872a6e051fe16b7b8bc7c464f5aae8e74
