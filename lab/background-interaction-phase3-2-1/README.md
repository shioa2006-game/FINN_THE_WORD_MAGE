# 学院の魔法実験室　Phase 3.2.1

[教室で試す](https://shioa2006-game.github.io/FINN_THE_WORD_MAGE/lab/background-interaction-phase3-2-1/)　｜　[図書館へ](https://shioa2006-game.github.io/FINN_THE_WORD_MAGE/lab/background-interaction-phase3-2-1/?room=library&mode=D)　｜　[中庭の会話](https://shioa2006-game.github.io/FINN_THE_WORD_MAGE/lab/background-interaction-phase3-2-1/?room=court&mode=F&play=1)

黒板の絵を上の行から試そう。次は石を元に戻し、下の行の順で唱えてみよう。煙が晴れたら、石の表面を見比べてほしい。

![黒板の前でイグとアクの順序を入れ替え、最後に水から熱を引いた比較](docs/order.webp)

## 絵の上で遊ぶ

1. **D 探索** で人物か物を直接押す。画面右上の「しるしを見る」で小物の位置を探せる。手前の葉と奥の茶わんのどちらを押したかは、足元の輪と「どれを」の表示で分かる。
2. 画面下で言葉を決め、「となえる」を押す。**G 魔法** に移っても結果が残る。次の相手はいつでも選べる。次の詠唱は前の開始から2.6秒後。小画面は横向きの「全画面」も試せる。
3. 重なったらその場所を約0.5秒長押しして離す。完全に隠れた物は「どれを ▾」から選べる。空白を短く押すと選択を解除。右の研究用パネルを隠しても使える。
4. 「一手戻す」で直前の詠唱を取り消す。「初期化」は探索の開始時に戻る。魔法を使わずに配置だけを戻す操作と「ノン・ルフ」で落とす実験は別。落下で物が傷むこともある。

## 直接開ける見どころ

|課題|表示する瞬間|続けて試すこと|
|---|---|---|
|P32-001|[グラン2回後](https://shioa2006-game.github.io/FINN_THE_WORD_MAGE/lab/background-interaction-phase3-2-1/?room=class&demo=pot)・[さらにルフ](https://shioa2006-game.github.io/FINN_THE_WORD_MAGE/lab/background-interaction-phase3-2-1/?room=class&demo=sky)|葉の間、茶わん、受け皿、びんを押す|
|P32-002|[大きな水鉢](https://shioa2006-game.github.io/FINN_THE_WORD_MAGE/lab/background-interaction-phase3-2-1/?room=library&demo=bowl)・[さらにルフ](https://shioa2006-game.github.io/FINN_THE_WORD_MAGE/lab/background-interaction-phase3-2-1/?room=library&demo=air)|水鉢の中、鎖の掛かった本の左上と中央を押す|
|P32-003|[上階の入口](https://shioa2006-game.github.io/FINN_THE_WORD_MAGE/lab/background-interaction-phase3-2-1/?room=library&demo=stairs)|ドラッグで反対側も確かめる|
|P32-004|[登場直前から再生](https://shioa2006-game.github.io/FINN_THE_WORD_MAGE/lab/background-interaction-phase3-2-1/?room=library&mode=I&t=11&play=1)・[12.5秒](https://shioa2006-game.github.io/FINN_THE_WORD_MAGE/lab/background-interaction-phase3-2-1/?room=library&demo=fish)|紙魚の尾と二体の綿毛を追う|
|P32-005|[イグ → アク](https://shioa2006-game.github.io/FINN_THE_WORD_MAGE/lab/background-interaction-phase3-2-1/?demo=crack)・[アク → イグ](https://shioa2006-game.github.io/FINN_THE_WORD_MAGE/lab/background-interaction-phase3-2-1/?demo=steam)・[霜](https://shioa2006-game.github.io/FINN_THE_WORD_MAGE/lab/background-interaction-phase3-2-1/?demo=ice)・[解氷](https://shioa2006-game.github.io/FINN_THE_WORD_MAGE/lab/background-interaction-phase3-2-1/?demo=melt)|UIを消し、発射から結果までを低速で見る|
|会話|[本の窓](https://shioa2006-game.github.io/FINN_THE_WORD_MAGE/lab/background-interaction-phase3-2-1/?room=court&demo=window)・[黒板](https://shioa2006-game.github.io/FINN_THE_WORD_MAGE/lab/background-interaction-phase3-2-1/?mode=E&t=14&play=0)・[最後の一枚](https://shioa2006-game.github.io/FINN_THE_WORD_MAGE/lab/background-interaction-phase3-2-1/?room=library&demo=page)|「注目範囲」で話題の場所を確認|

教室と図書館は A 背景、B 教材・蔵書、C 三人、D 探索、E 会話、F 登場人物、G 魔法、H 新旧比較、I 物語の9展示。中庭は A 背景、F 会話、H 新旧比較に絞った。通常探索145%、室内の集合 F は130%。会話は専用画角。

- 「同じ瞬間を旧版で開く」で [3.2](../background-interior-phase3-2/) または [3.1](../background-courtyard-phase3-1/) に移る。旧版にない言葉や装備の表示差は残る。H の左側は本編 v0.1.0 の背景。境目はドラッグできる。
- 空白キーで再生・停止、左右キーで1/60秒、ホイールかスライダーで1〜4倍、拡大中はドラッグ。H キーで操作欄を隠し、Esc で戻る。「URLをコピー」は停止位置・カメラ・魔法の履歴を保持。「PNG保存」は舞台のみ。
- リポジトリ直下で `python -m http.server 8000 --bind 127.0.0.1` を実行し、[ローカル版](http://127.0.0.1:8000/lab/background-interaction-phase3-2-1/) でも確認できる。本編の進行と保存を起動しない。画像ファイルは比較資料専用。

[比較図版](VISUAL_COMPARISON.md) ｜ [背景制作ガイド](BACKGROUND_GUIDE.md) ｜ [選択と演出の設計](TECHNICAL_DESIGN.md) ｜ [自動検証](VERIFICATION.md) ｜ [処理負荷](PERFORMANCE.md) ｜ [統合とオブジェクト担当への引き継ぎ](INTEGRATION_GUIDE.md)
