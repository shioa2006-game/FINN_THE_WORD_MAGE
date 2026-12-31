# 任意戦の保存と全体魔法の描画検証

[総合記録](VERIFICATION.md) の C04・D02 の補足。比較元は v0.5.0 の `4ab5fdf`。本編をローカル配信し、Playwright と Windows のヘッドレス Edge 159.0.4402.78 で確認した。新しいブラウザコンテキストと検査用の記録を使い、プレイヤーのセーブに触れていない。

## C04　任意戦で使ったパンの数

戦い中は手番待ちで操作ロックが外れる。ここで画面が隠れると、戦闘そのものは再開できないのに道具の消費が先に書き込まれていた。[`js/ch2-battle.js`](../../js/ch2-battle.js) で既存の `must` から任意戦かどうかを戦闘オプションに渡し、[`js/main.js`](../../js/main.js) では、この間だけ非表示による自動保存を保留する。手元の道具と決着時の処理、再表示時の競合確認、第一章と必須戦の扱い、保存形式はそのまま。

第二章クリア後の丘で「焼きたてパン」を3個持つ検査データを使用。画面非表示は `document.hidden` と `visibilitychange` で模擬し、タブ自体を閉じて同じブラウザ内で開き直し、「つづきから」で再開。戦闘開始時の対象を内部 ID で指定し、戦闘選択、道具、逃走、敗北後の引き返しは本編ボタンを操作した。戦闘中の待ち時間を短縮し、敗北確認ではフィンの体力を1に調整。勝利には既存の [戦闘操作](../../tools/auto53battle.js) を使った。

| 確認箇所 | 実測 |
|---|---|
| ころび雪だるまにパンを1回使用し、次のフィンの手番で中断 | 修正前は保存面に2個、再開後も2個。修正後は手元が2個、保存面が3個。中断前後の保存文字列も一致 |
| 再開して同じ相手に1個使用、逃走 | 手元3個、保存面3個、再読込後3個 |
| はぐれ吹雪に1個使用、敗北して引き返す | 手元3個、保存面3個、再読込後3個。敗北記録あり |
| ころび雪だるまに1個使用、勝利 | 手元2個、保存面2個、再読込後2個。決着記録あり |

修正前の再現は1366×768。修正後の全経路を1366×768のマウス、1024×768・820×1180のタッチ入力で確認。再開後、次の戦闘で開いた道具欄の先頭が2個から3個になる。実機の iPadOS による強制終了・復帰は未確認。すでに旧版で失われた個数は判定できない。

| 修正前 | 修正後 |
|---|---|
| ![パン2個](images/perf-save-before.jpg) | ![パン3個](images/perf-save-after.jpg) |

## D02　大広間での複合魔法

全員へ「テラ・トール・ノン・イグ」を適用。[`art/skin.js`](../../lab/magic-polish-phase4-3/art/skin.js) と [配布版](../../lab/magic-polish-phase4-3/kit/magic.js) の体表合成を改善した。体を切り抜く `destination-in` と縁を着色する `source-in` は、従来は作業用画布の760×760画素全体に作用し得た。色と縁の2枚に、実際に貼り戻す整数画素の矩形をクリップとして設定し、対象ごとに解除する。体の解像度、重ね順、石のひび、氷の縁、稲妻、粒の数、発射時刻の規則は変えず、作業用画布も3枚のまま。

同じ本編タブで `MagicArt.skin` だけを修正前→後→後→前と交替した。状態の適用には第一章は本編の法則、第二章は `Ch2.cast` を使用。各回とも時刻をそろえ5コマ準備後、`requestAnimationFrame` ごとに1/60秒ずつゲームを進めた。下表は各版2回分の経過時間から計算した平均。単位はミリ秒/コマ。GPU無効は `--disable-gpu` を指定して1回12コマ、既定は同指定なしで1回30コマと120コマ。既定でのハードウェア使用有無は未確認。

| 条件 | 修正前 | 修正後 | 毎秒コマ数の変化 |
|---|---:|---:|---:|
| GPU無効・第二章 1366×768 | 436.4 | 249.8 | 2.29 → 4.00 |
| GPU無効・第一章 1366×768 | 497.9 | 336.2 | 2.01 → 2.97 |
| GPU無効・第二章 1024×768 | 323.6 | 144.4 | 3.09 → 6.93 |
| GPU無効・第二章 820×1180 | 301.2 | 139.5 | 3.32 → 7.17 |
| 既定・第二章 1366×768、30コマ | 17.9 | 19.2 | 55.88 → 52.07 |
| 既定・第二章 1366×768、120コマ | 16.6 | 16.5 | 60.27 → 60.52 |

第二章のPC寸法・GPU無効では1コマ約43%短縮。同じ状態で次の「ルミ」が全員に飛ぶ時間は6,312→4,054ミリ秒（`H.play.fly` のみを等速で各1回）。対象10体のうち8体、第一章は11体のうち9体で体表合成を実行。下の比較は同時刻の大広間。第二章1366×768のGPU無効で、Canvasの全RGBA成分のうち差が出たのは10成分、最大差は0〜255の範囲で5。既定では30コマの試行で521成分、最大差15。目視で氷、稲妻、石、顔と衣服の線を確認した。

既定では短い試行で1.3ミリ秒伸びたため、120コマに延ばして再測定。前後とも毎秒約60コマで、「ルミ」は557→492ミリ秒だった。別の検査も並行していたため絶対値は負荷に依存する。同じPC寸法の予備計測でも267.1→140.2ミリ秒/コマと幅があった。GPU無効時には改善後も大きな遅れが残る。iPad実機のSafariで、全体への複合魔法と次の一語の応答を確認したい。

| 修正前 | 修正後 |
|---|---|
| ![大広間の全体魔法・修正前](images/perf-magic-before.jpg) | ![同じ時刻・修正後](images/perf-magic-after.jpg) |

## 再現手順

リポジトリ直下から実行する。実行ごとに出力先を分ける。画面寸法が同じ場合は画像名も同じなので、GPU無効の比較画像は既定の試行に入る前に別名で控える。`--before` は保存に関係する2ファイル、描画の比較は `art/skin.js` だけを `git show` で旧版から読み込む。作業ファイルの巻き戻しは不要。

```powershell
$dir = (New-Item -ItemType Directory -Path "tmp/phase5-4-d2/saveperf-$(Get-Date -Format yyyyMMdd-HHmmss)").FullName
$env:TMPDIR = $env:TEMP = $env:TMP = $dir
python -B tools/save54d2.py --before
Copy-Item -LiteralPath "$dir/save-1366x768-resume.jpg" -Destination "$dir/save-before.jpg"
python -B tools/save54d2.py
python -B tools/save54d2.py --size 1024x768
python -B tools/save54d2.py --size 820x1180
python -B tools/perf54d2.py --fly
python -B tools/perf54d2.py --chapter 1
python -B tools/perf54d2.py --size 1024x768
python -B tools/perf54d2.py --size 820x1180
python -B tools/perf54d2.py --gpu --frames 30
python -B tools/perf54d2.py --gpu --frames 120 --fly
```

保存の回帰検査は以下がすべて終了コード0。旧3版の固定記録、書き込み失敗、バックアップ・復旧、章の往復も含む。

```powershell
node tools/storage51.cjs
python -B tools/save51.py
python -B tools/backup51.py
python -B tools/recovery51.py
python -B tools/saves41.py
python -B tools/ch53save.py
```

魔法の配布版と原本は一致。状態・選択・法則の不変性10通り、早送り・反転・拡縮など15通り、状態解除と場面変更後の復帰141通り、発動時間と途中切替13通りもすべて合格。

```powershell
python -B lab/magic-polish-phase4-3/tools/bundle.py --check
python -B lab/magic-polish-phase4-3/tools/check.py pure kit
python -B lab/magic-polish-phase4-3/tools/check.py modes kit
python -B lab/magic-polish-phase4-3/tools/check.py clear kit
python -B lab/magic-polish-phase4-3/tools/check.py spell kit
```
