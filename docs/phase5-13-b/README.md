# Phase 5.13-B　冬の窓辺とムービー制作室の正式統合（v0.8.2）

両章の結末と攻略を含む。2027-01-01、Windows の専用プロファイルで Playwright と Edge 159.0.4402.78 を使用した。画面寸法とタッチはブラウザーでの模擬。実際のプレイヤーの記録は使用していない。

[公開ゲーム](https://shioa2006-game.github.io/FINN_THE_WORD_MAGE/) ・ [通常ムービー](https://shioa2006-game.github.io/FINN_THE_WORD_MAGE/lab/cinematics/) ・ [ショート](https://shioa2006-game.github.io/FINN_THE_WORD_MAGE/lab/cinematics/shorts.html) ・ [ショート全作品の台帳](../../lab/cinematics/docs/SHORTS.md#作品一覧)

## 取り込んだ変更

v0.8.1 の main（`8527c78`）を基点とし、3工程を履歴ごと統合した。

| 工程 | 取り込み元 | 統合時の扱い |
|---|---|---|
| [5.12-A-2](../phase5-12-a2/README.md) | `d2023cf` | W1〜W4。霜の窓から始まり、アクセルの投球、モルテン先生、名ざしの授業、本人に頼む名札集めへ進む。オーケの名札表記も維持。 |
| [5.12-A-3](../phase5-12-a3/README.md) | `ec47bf0` | 名札がそろうと日暮れへ。W5の談話室から塔へ呼びかけ、J7では塔から寮に返す。帰還時の灯りまで本編と台本をそろえた。 |
| [5.13-A](../../lab/cinematics/README.md) | `62fddc9` | 制作室を通常とショートに分ける。統合後の本編から試写するよう記録・動作・一覧画像を更新した。 |

- 競合のうち手書き4件は、`places.js` に霜の窓を一つ、`SCENES.md` にS04とS05、`walk_test.cjs` と `winter56.py` に名札とランタン双方の検査を残した。残る5件は統合済みの定義から目録と台本3冊、行単位の記録を再生成した。しるべの分岐は実際の表示関数から採り、段数の取り違えも直した。
- 窓の基点は (300,330)、市のランタンは (392,540)。朝の寄りだけ噴水が抜けていたため、中庭と噴水の描画を共有した。切り出しは (566,70) から1000×413。解氷後・隠したとき・再凍結・夜の窓を調べたときの説明を状態に合わせた。1366×768 と 844×390 で朝と夜の寄り、窓桟と塔・噴水の位置、通常画面から開く説明を照合した。
- 進行専用ボタンは復活させていない。旧10場面のうち「印を決める」は魔法の結果で進むようになり、ほかの9場面は会話・調査で進む。旧三灯具や印を選ぶ台詞・操作・試写を外した。以前の記録を読むための判定を残し、市の紙の星や帰り道の常灯は独立して扱う。
- 本編は `ch2-art.js` の直後に `ch2-lantern.js` を読む。制作室も本編の読込順を使う。名札を選んだ時点や、魔法の直後の点火・浮遊を試写用の記録に反映し、手振りは場所別に登録した。本編・制作室・試写の舞台・一覧画像の識別子を更新した。

## 検証結果

| 対象 | 条件と結果 |
|---|---|
| 第一章 | 1280×720で本編を終端まで実走。Lv7、経験515、詠唱46回、誤り0。続く自由探索はLv9、15語、白12、影6、依頼9。 |
| 第二章 | 1366×768・10語開始は11語、経験1542。1024×768・左手配置・15語開始は16語、経験1959。両方とも名札6枚で章末に到達。通しは会話と移動を短縮し、一部は検査用の内部操作を併用した。朝の描画と窓の説明を調整した後は該当区間を再検査した。 |
| 進行・戦闘 | 9場面の選択・保留・再開、名札の順序、灯りの応答9回の順序と回数、非攻撃と反射の決着、依頼・再訪、昼夜の往復、任意戦の報酬を確認。両経路46段の台本検査は戦闘結果を指定し、実走と別に実施。 |
| 魔法 | 第一章の法則404,409件、戦闘25件、攻撃2,029件、第二章の戦闘と転写、先に浮かせる・複合・ぬれ・重さ・空中での再点火・解除・常灯の保護に合格。 |
| 記録 | 章別保存、再プレイ、他章の維持、設定、書き出しと復元、破損・書き込み失敗、旧3版とv0.6.3の取込を確認。旧雪の戸・先生・名札に加え、v0.8.1のW5〜W5d、O1c、J7、X1、X1b、章末の9記録で移行と再開を確認。旧合図の途中はW5の呼びかけに戻し、日・名札・経験は保持。 |
| 画面・速度 | 序盤7組を1366×768と844×390で検査。窓と雪玉は通常・短縮・演出軽減・短縮と軽減の併用。ランタンは通常1280×720、短縮844×390、軽減896×414、移行1024×768。通常速度でW5を82.23秒、J7を127.49秒収録。遠景の応答、手前の灯りと常灯の区別、逆向きの構図を時刻記録と映像で確認。 |
| 通常2作品 | 第一章「ハルヴェルン魔法学院への旅立ち」43秒と「言葉が帰る夜」48秒。制作室と本編で終端まで再生し、本編の復帰を確認。各4カット×字幕あり・なし、計16枚の原寸比較で各色の最大差0。 |
| ショート110作品 | 既存95作品から旧演出3作品を外し、序盤6作品、灯り12作品を追加。第一章18作品、第二章92作品。全件を1/60秒刻みで個別再生し、巻き戻し・終端・再描画を検査。読込失敗・暗転・例外なし。 |
| 本編との照合 | 見どころで全110件の話者・本文・会話窓と画布の位置と寸法が一致。検査側の話者取得先と台詞送りの時刻を直し、連続台詞9件を再検査。絵の差の中央値0.685%。4%以上の5件は文字の乱数、浮遊、カメラ、吹雪などによる差を見比べた。[測定法と内訳](../../lab/cinematics/docs/SHORTS.md#phase-513-b-の統合と検証v082) |
| 制作室の操作 | 画面検査42項目に合格。縦390×844、横844×390、820×1180、PCを含む。通常2作品、一覧画像110枚と代表ショート7作品を実際の操作ボタンから検査し、試写前後の記録が不変。 |
| 配信検査 | ローカル配信でバージョン、第二章23場面・46段、HTML・スクリプト・スタイル・主要背景など145ファイルの実体、第一章の新規開始・再読込・再開を照合。公開後も同じ検査を使う。 |

## 再現

リポジトリ直下で、検査ごとに `tmp/phase5-13-b/` 以下の専用フォルダを作り、TEMP・TMP・TMPDIR を同一の絶対パスにする。通しから記録を渡すときだけ同じ出力先を参照する。生成資料の照合は [物語資料の手順](../../story/README.md) に従う。

```powershell
node tools/rules_test.cjs
node tools/script_check.cjs
node tools/battle_test.cjs
node tools/attack_test.cjs
node tools/check53battle.cjs
node tools/storage51.cjs
foreach ($test in 'save51','backup51','recovery51','save59','ch53save','saves41') { python -B "tools/$test.py" }
python -B tools/play.py main
python -B tools/free.py
python -B tools/cinema_test.py --mode full
# 別端末で python -m http.server 8000 --bind 127.0.0.1 を実行しておく
python -B tools/cinema_test.py --compare --url http://127.0.0.1:8000/
foreach ($test in 'check','build_test','walk_test','gate_test','copy_test','sides_test') { node "lab/content-phase5-3-a1/tools/$test.cjs" }
python -B tools/opening512.py --size 1366x768
python -B tools/opening512.py --size 844x390
python -B tools/winter56.py --size 1366x768 --recheck --shots
python -B tools/paths56.py "$env:TEMP"
python -B tools/signals58.py "$env:TEMP" --size 1024x768 --only tower
python -B tools/side58.py "$env:TEMP" --only free --shots
# 15語は出力先を切り替えてから走らせる
python -B tools/winter56.py --size 1024x768 --full --hands left --recheck --shots
node lab/cinematics/tools/shorts_audit.cjs
python -B lab/cinematics/tools/shorts.py --report "$env:TEMP/all-shorts.json"
python -B lab/cinematics/tools/shorts_compare.py --all-posters --out "$env:TEMP/compare"
python -B lab/cinematics/tools/shorts_screen.py --shots "$env:TEMP"
python -B tools/release54.py
python -B tools/studio513.py --full
```

灯りの各設定・旧記録は [5.12-A-3 の手順](../phase5-12-a3/README.md) に従い、v0.8.1 の通しで作った検査記録を `tools/lantern512.py` に渡す。配信確認では末尾2本に `--url https://shioa2006-game.github.io/FINN_THE_WORD_MAGE/` を加える。公開後の応答と実行結果はローカルの `FINN_THE_WORD_MAGE_QA/v0.8.2/` に保存する。配信用の一覧画像を除き、撮影した比較資料や動画はGitに含めない。

## 残る確認点

- 844×390 のW2通常画面では、しるべが窓の上端に少しかかる。窓の選択・詳細・朝夜の寄りに支障はなかった。物理端末と他ブラウザーでの表示は未確認。
- ショートは各作品の見どころを比較した。実時間で進む雪や動作には時刻による差がある。全コマの画素一致は保証しない。ショートの本格的な作画改善は次工程。
