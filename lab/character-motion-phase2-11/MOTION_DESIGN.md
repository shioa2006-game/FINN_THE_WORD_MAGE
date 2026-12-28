# 演技の設計　名前を忘れた祖父から、風に乗る綿毛まで

[劇場](README.md) ｜ [図版](VISUAL_COMPARISON.md) ｜ [台本と表情・動作の対応](MAPPING.md)

## 視線を先に、返事を少しあとに

村の最初の動きは空の凧。ヨルンが空を見て、手を出し、名前を言えない。そのとき、顔も手も同時に元の姿に戻ってしまうと、何が起きたのか読み取れない。指を下ろす前に、目が凧から外れ、声が切れ、反対の手がひげに寄る。直後のフィンの短い返事が届くまで、その間を残した。対照的にティルダは声が先に飛び出す。喜ぶときは一跳びでは止まれない。

学院では教師三人が注目を集める方法を変えた。モルテンはかじることも説明することも片手で済ませる。ブリュンは剣の切っ先までが指示の一部。オーディルは顔が静かなまま、広い袖から出る指だけで講堂の全員を待たせる。アクセルは指が離れてからが見どころ。前髪が戻っても、顔はまだ得意げなままにする。モグ翁の爪は土に触れるときと小さな芽を守るときで内側の空間を変えた。

## 個別再生で止めたい一瞬

|対象|動作|表情|6秒の中の見せ場|個別に見る|
|---|---:|---:|---|---|
|ヨルン|10|8|指先から目が離れる|[lost 3.35秒](https://shioa2006-game.github.io/FINN_THE_WORD_MAGE/lab/character-motion-phase2-11/?mode=solo&id=yorn&action=lost&play=0&t=3.35)|
|ティルダ|10|7|二段跳びの最初の頂点|[jump 2.6秒](https://shioa2006-game.github.io/FINN_THE_WORD_MAGE/lab/character-motion-phase2-11/?mode=solo&id=tilda&action=jump&play=0&t=2.6)|
|モルテン|14|16|口とパンの縁が接する|[eat 1.7秒](https://shioa2006-game.github.io/FINN_THE_WORD_MAGE/lab/character-motion-phase2-11/?mode=solo&id=morten&action=eat&play=0&t=1.7)|
|ブリュン|12|16|振り抜く剣と前腕|[strike 3.36秒](https://shioa2006-game.github.io/FINN_THE_WORD_MAGE/lab/character-motion-phase2-11/?mode=solo&id=brun&action=strike&play=0&t=3.36)|
|オーディル|13|8|反対の手で六つ目を数える|[count 3.35秒](https://shioa2006-game.github.io/FINN_THE_WORD_MAGE/lab/character-motion-phase2-11/?mode=solo&id=odile&action=count&play=0&t=3.35)|
|アクセル|15|18|髪と中指が離れる直前|[comb 2.62秒](https://shioa2006-game.github.io/FINN_THE_WORD_MAGE/lab/character-motion-phase2-11/?mode=solo&id=axel&action=comb&play=0&t=2.62)|
|モグ翁|12|12|両爪で芽を囲む|[guard 3.1秒](https://shioa2006-game.github.io/FINN_THE_WORD_MAGE/lab/character-motion-phase2-11/?mode=solo&id=mogo&action=guard&play=0&t=3.1)|
|牛|9|7|重さを失った脚と鈴|[float 3.5秒](https://shioa2006-game.github.io/FINN_THE_WORD_MAGE/lab/character-motion-phase2-11/?mode=solo&id=cow&action=float&play=0&t=3.5)|
|木人くん|8|5|拳が届いても台座は動かない|[thrust 3.3秒](https://shioa2006-game.github.io/FINN_THE_WORD_MAGE/lab/character-motion-phase2-11/?mode=solo&id=mokujin&action=thrust&play=0&t=3.3)|
|ホコリン|8|6|綿毛が風を切り、目を開く|[ram 3.3秒](https://shioa2006-game.github.io/FINN_THE_WORD_MAGE/lab/character-motion-phase2-11/?mode=solo&id=hokori&action=ram&play=0&t=3.3)|
|計|111|103|自動表情・装備差分は除く|表情名は全体で19種類|

役ごとの全動作、形の作り方、支点の値は[村の家族・校長・モグ翁](FAMILY.md)、[教師二人と同級生](ACADEMY.md)、[牛・木人くん・ホコリン](CREATURES.md)に記載した。

## 場面をつなぐ

- A は村の冒頭を圧縮した。先に樽、次に牛が上がる。モルテンは15.25秒から画面の上を通って逆さに登場。地面へ戻る時刻を牛の蹄とティルダの足で別々に調整した。
- B は塔を数える指、ろうそく、帽子の順に視線を移す。火は演技と別に切り替え、発射から0.465秒後に火や水の状態を変える。
- C は講師を黒板の右、三人を左に寄せる。前列のフィンが手を伸ばし、0.85秒の間を置いて二語目。石には教室研究室の状態変化が残る。
- D は次の手を頭上に表示。左の木人は攻撃、右は礼。引いている相手に近づく時間と、突きが届く一瞬を分ける。倍率を変えてもフィンと拳の距離が同じ比率になるようにした。
- E は書架の奥の静けさから、司書の声で空気が変わるまでを短く再生。紙魚の両側でホコリンの目や綿毛の周期をずらし、一方はニルスへ突進、もう一方は風を受けて後方へ流れる。

実演の台詞、位置、魔法を使う順序は [plays.js](plays.js) で管理。戦闘中の技の選択や勝敗を決める機能は持たない。
