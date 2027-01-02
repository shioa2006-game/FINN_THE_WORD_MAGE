# 冬至の三作品　手の再改善と比較試写（Phase 5.13-F-2）

> 以下は試写時点の記録。3作品は [v0.8.5で採用済み](WINTER_513F3.md)。公開リンクは採用版を開く。三列比較と当時の検査は Git の `4e46ebd` で再現する。

[067 自分で書く名前](https://shioa2006-game.github.io/FINN_THE_WORD_MAGE/lab/cinematics/shorts.html?id=2-j4-name&compare=3&t=1.333&play=0) ・ [063 パンの半分こ](https://shioa2006-game.github.io/FINN_THE_WORD_MAGE/lab/cinematics/shorts.html?id=2-j3-share&compare=3&t=0.617&play=0) ・ [061 頬の雪をぬぐう母の手](https://shioa2006-game.github.io/FINN_THE_WORD_MAGE/lab/cinematics/shorts.html?id=2-j2-cheek&compare=3&t=0.783&play=0)

左から **本編現行版 → 5.13-F 自己修正版 → 再改善版**。幅780px以下では上から同じ順。リンクは停止状態で開く。Home で先頭から再生し、0.5倍速、前後1コマ、設定の2倍拡大を併用すると指と対象の接触を追える。採用は未決定。本編 v0.8.4、台詞、各作品の尺、保存処理に変更なし。

## 見本を中央に置く

061・063では「参考画像を選ぶ」から、各作品の手元の見本（1024×1536、横長の3段）を選ぶ。「見本と比較（自動）」になり、中央だけが見本に替わる。061は0.39秒と1.03秒、063は0.37秒と0.84秒で段が進む。再生、停止、時刻移動に連動する。「3列で比較」で前案に戻し、「画像を外す」で解除する。参考画像は送信・同梱せず、作画は全て Canvas 2D。初稿を含む比較は [前工程の記録](WINTER_513F.md) と Git の `6feed26` に残した。

## 場面別の観察

| 作品と時刻（通常） | 変更点 | 見本との差・確認してほしい点 |
|---|---|---|
| [061](https://github.com/shioa2006-game/FINN_THE_WORD_MAGE/blob/4e46ebd/lab/cinematics/studio/winter/snow.js)　3秒。0.03 / 0.70 / 1.40秒 | 先に曲げた四指、次にフィン、最後に頬の雪・親指と手首を描く。手首から指の股までの輪郭、母指のふくらみ、爪と落ち影を調整。左右の動きに0.085秒差をつけ、両目を閉じてから雪が外へ散り、笑顔に戻る。 | 本編の髪・瞳・そばかす・制服を維持。頬と耳の位置に合わせたため、親指は見本より中央に届き、耳の下に指が見える。雪は粒ごとに飛ぶ。 |
| [063](https://github.com/shioa2006-game/FINN_THE_WORD_MAGE/blob/4e46ebd/lab/cinematics/studio/winter/share.js)　2.4秒。0.12 / 0.62 / 1.32秒 | 左右で同寸の少年の手を使い、前に親指、奥に四指。右だけ底から二本の指先が見える。親指を押し込み、上の皮、柔らかな断面、底の皮の順に裂く。途中の直線的な断面を修正し、裂け目に沿って気泡と陰影を描く。 | 見本より細かい焼き肌・気泡と多めのパンくず。左右の袖留めは金と青。左右の手の高さと割れ目は非対称。 |
| [067](https://github.com/shioa2006-game/FINN_THE_WORD_MAGE/blob/4e46ebd/lab/cinematics/studio/winter/sign.js)　3秒。0.36 / 1.28 / 2.32秒 | 左手を外した。金ペンの先を原点とし、「ニルス」の筆跡と同じ曲線を追う。離筆時に紙から浮かせ、書き終わってから札を収める。 | 見本は本編採用済みの[087](../study/writing.js)。紙面に合わせ位置、縮尺、傾き、筆圧の時刻を変更。右手とペンの輪郭・彩色・重ね順は同じ。 |

## 再検証

リポジトリ直下で実行する。制作室が本編からも参照される原画を変更せずに済むよう、087の非公開関数とペン先基準の描画部分だけを[制作室用ファイル](https://github.com/shioa2006-game/FINN_THE_WORD_MAGE/blob/4e46ebd/lab/cinematics/studio/winter/grip087.js)に抜き出した。原画の変更時は差を確認し、必要なら `python -B lab/cinematics/tools/grip087.py --write` で再生成する。

```powershell
python -B lab/cinematics/tools/grip087.py
node lab/cinematics/tools/shorts_audit.cjs
python -B lab/cinematics/tools/winter_check.py
python -B lab/cinematics/tools/compare_check.py
python -B lab/cinematics/tools/shorts.py --windows 2 2-j4-name 2-j3-share 2-j2-cheek 2-x1b-write
python -B lab/cinematics/tools/shorts_screen.py
python -B tools/release54.py
```

- 専用 Edge 159、1600×900と390×844の模擬。3作品の等速・0.5倍の終端、時刻同期、前後1コマ、2倍拡大、2列への切替、縦配置、テスト保存の不変を確認。公開先は `winter_check.py` と `release54.py` に `--url https://shioa2006-game.github.io/FINN_THE_WORD_MAGE/` を渡す。
- 作画確認では添付2枚の各段を横に並べ、手首の外側の線、親指の太さ、目を閉じる長さ、断面の凹凸と色を調整。各作品で動作途中を含む9時点も比較。見本の自動3段切替と解除を確認した。
- 一時検査では上表の各3時点を60分の1秒に丸め、前回コミット `6feed26` の右列と現在の中央を同じ舞台に描画。1600×900でRGB絶対差の和が24を超えた画素は全9面で0。067では接筆区間の89コマについて、描画変換後の最後の線分の終点とペンの原点の距離が最大0.00005px未満。これは座標上の差であり、ペン先の太さや影による見え方は目視で確認した。
- 全110作品の台帳照合、対象3作品と087の既存上映、通常とショートの共通比較操作、本編配信150件、第一章の開始・再読込・再開を確認した。スマートフォン実機、全章の通しプレイ、採用後の本編会話窓との調整は対象外。
