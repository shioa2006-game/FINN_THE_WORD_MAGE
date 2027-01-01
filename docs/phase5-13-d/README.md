# v0.8.3　第二章の手元の挿絵

[本編](https://shioa2006-game.github.io/FINN_THE_WORD_MAGE/) ・ [ショート110作品の台帳](../../lab/cinematics/docs/SHORTS.md)

第二章の終盤を含む制作記録。制作責任者が採用した3作品の原画と本編への接続を v0.8.2 に反映した。通常の制作室でも本編と同じコードを読み込む。比較用の画面、提供見本、録画、検証画像は公開に含めない。ほかのショートの作画、進行やセーブの仕様は対象外。

| 制作室 | 本編での動作 | 通常 / 短縮 |
|---|---|---|
| [043 ハンマーの受け渡し](https://shioa2006-game.github.io/FINN_THE_WORD_MAGE/lab/cinematics/shorts.html?id=2-o4-hammer) | ニルスの「……はい。」から開始。左の掌の向きを維持し、手渡しの途中で次へ送っても「ほらな。」まで動きを続ける。 | 2.40 / 1.08 秒 |
| [087 腕への代筆](https://shioa2006-game.github.io/FINN_THE_WORD_MAGE/lab/cinematics/shorts.html?id=2-x1b-write) | フィンはオーケの隣に移動。ペンを上げた姿勢を二人の台詞の間も保ち、名札を再表示しない。 | 3.05 / 1.37 秒 |
| [090 白くなる名札](https://shioa2006-game.github.io/FINN_THE_WORD_MAGE/lab/cinematics/shorts.html?id=2-x2-white) | 白紙になったところで両手を静止。地の文を「じっと 見つめた」に合わせ、校長の台詞で閉じる。 | 2.00 / 0.90 秒 |

表は会話待ちを除いた本編の設定時間。制作室での全長は2.4、4.6、4.2秒。1024×512の原画を専用画布に描き、金枠の内側を2対1にした。画面の高さに余裕がないときは談話室の左上、教室の人物の顔より下に置く。

## 検証記録　2027-01-02

- 採用時に専用 Edge で本編3場面を個別に試写。通常は1600×900、短縮と演出軽減は844×390のタッチ模擬。会話送り、名札の選択、名札帳からの詠唱、前後の挿絵と人物配置を確認。第一章の樽の挿絵も検査した。実機スマートフォンと両章の全経路の再走は今回の検証に含まない。
- 公開候補のローカル配信で Edge 159.0.4402.78、1366×768。150ファイルの実体、タイトル、第二章23場面・46段と3作品の描画登録、第一章の新規開始・再読み込み・再開を確認。
- 通常2作品の開始とスキップ、ショート110件の画像読み込み、採用3作品を含む10作品の終端、制作室でセーブが変わらないことを確認。対象3作品はコマ送りとシーク後の中間・終端の差分も0。台帳の目印313件、両章の台本、素材目録、魔法法則404,409件の検査に合格。

## 再現手順

検証ごとに一時出力先を分け、リポジトリ直下から実行する。配信後は最後の2本に `--url https://shioa2006-game.github.io/FINN_THE_WORD_MAGE/` を加える。

```powershell
node tools/rules_test.cjs
node tools/script_check.cjs
node tools/story.cjs --check
node lab/content-phase5-3-a1/tools/story.cjs --check
python -B lab/content-phase5-3-a1/tools/catalog.py --check
python -B tools/stage511.py --only o4,x1b,x2
python -B tools/art58.py --only white-normal,white-fast,white-calm,white-ff,rope-normal
node lab/cinematics/tools/shorts_audit.cjs
python -B lab/cinematics/tools/shorts.py --windows 1 2-o4-hammer 2-x1b-write 2-x2-white
python -B tools/release54.py
python -B tools/studio513.py
```
