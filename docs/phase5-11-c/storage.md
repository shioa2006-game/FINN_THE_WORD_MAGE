# Phase 5.11-C　章別セーブと第一章の回帰確認

2027-01-01、統合用作業ツリーでタイトルと HTML が v0.8.0 に切り替わった後に検査した。[Phase 5.9 の保存仕様](../phase5-9/README.md)と [5.11-B の申し送り](../phase5-11-b/README.md)を参照した。

## 章別セーブ

| 検査 | 結果 |
| --- | --- |
| `storage51.cjs` | 旧鍵の原文保持、二面の移行、最後に開いた章、控え、競合、書込み失敗時の復帰、登録外の印の整理、不正なファイルの拒否を確認。 |
| `save51.py` | 読み取り5種、確認中の別画面からの更新、書込み失敗と再開、読取拒否中の開始を確認。 |
| `backup51.py` | 1366×768、1024×768、844×390 で書き出しと読込みを往復。取消、不正ファイル、書込み失敗で記録を保ち、破損時は控えから復旧。プレイ中と容量不足を模擬した時の書き出しを確認。 |
| `recovery51.py` | 読める側だけの移行、両面の選択と競合、破損時の復旧、旧名を含む記録の再出力、東京とロサンゼルスの年越しを確認。 |
| `save59.py` | v0.6.3 の固定資料からの移行、秋と冬の往復、冬を最初から始めたときの秋の最新状態の継承、全消去、ファイル復元、書込み失敗時の保護を5項目で確認。 |
| `ch53save.py` | 初回に見つけた下記の問題を修正した後、全項目が合格。第一章の分岐、旧冬6組の扱い、書込み失敗5か所、控えの検証、読み直し、章の往復を確認。往復・再開は 1366×768、1024×768、768×1024、844×390 の4寸法。 |
| `saves41.py` | 固定の3件（v0.1.0 村、v0.2.0 遺跡、v0.2.1 自由探索）を再保存・再開。旧鍵の原文と設定を保ち、自由探索の6か所・15個体も確認。 |

初回の `ch53save.py` では `ch2-art.js` の読込みを意図的に止めると、寄り絵の登録時に例外が2件発生した。この時も保存データの不変を確認した。統合版では絵の登録先がないときに処理を止め、`ch2-acting.js` の準備も起動条件に加えた。新たにこのファイルの切断も試し、最後に遊んだ章が秋の場合と冬の場合をそれぞれ再検査した。

## 第一章と戦闘表示

- `play.py main` は中庭の `zz` に到達。Lv7、経験515、11語。画面例外0件。
- 同じ一時領域で直後に `free.py` を実行。Lv9、経験939、15語、依頼9件、白ぬけ12件、影6件、図鑑14件。カゲヒョウの場面で対象が残っていないときの再詠唱は「該当なし」と表示され、次の行動に進めた。[従来の確認記録](../../VERIFICATION.md)と同じ挙動。
- `play.py short` は検査の待ち時間を延ばした補足試験で中庭の `zz` に到達。Lv7、経験515、10語、画面例外0件。標準の検査を2回行い、いずれも録画を含む並行作業中に村から中庭へ進む場面で `tools/bot.js` の9秒の待ち時間を超えた。2回目の中断時にはすでに会話が終わっていた。補足試験でこの区間の検査ログの時刻差は10.4秒だった。検査ツールは中断時も終了値0になるため、最終段階とログで確認した。補足試験では検査用の待ち時間だけを10倍にした。ゲームの演出速度と入力手順は標準の検査と同じ。録画終了後に検査の原本を標準の待ち時間で再実行し、村から中庭までのログ差は4.1秒、44.9秒で `zz` に到達。10語・経験515・誤り0件を再確認した。
- `forecast.py` は 6場面21撃（相手の状態が変わった19撃を含む）で、防御などを加味した計算と実際の痛みの相違0件。
- `bubblesBattle58.py` は 1363×936、1366×768、1024×768、820×1180 で両章の戦闘を通常速度で実行。吹き出しが二つ・三つの計16場面で、吹き出し同士、予告、HP との重なりは0件。連続して観測したフレームでも衝突0件。

## 条件と再現

Windows、Edge 159.0.4402.78、Node.js 24.13.1、Python 3.12.1。Playwright の専用環境で[旧版の固定資料](../../tools/fixtures/saves/README.md)と自動プレイの記録を使った。個人の保存データは使っていない。端末寸法、タッチ、書込み失敗、容量不足は模擬。実機や実際にディスクが満杯の環境では未確認。

次の手順ではリポジトリのルートから、検査ごとに出力先を分ける。第一章の本編と、その直後の自由探索だけは同じ記録を使う。

```powershell
function Set-FinnIntegrationStorageTestArea([string]$name) {
    $env:TEMP = $env:TMP = $env:TMPDIR = (New-Item -ItemType Directory -Path "tmp/phase5-11-c/storage/$name-$([guid]::NewGuid())").FullName
}
Set-FinnIntegrationStorageTestArea storage51
node tools/storage51.cjs
foreach ($test in 'save51','backup51','recovery51','save59','ch53save','saves41') {
    Set-FinnIntegrationStorageTestArea $test
    python -B "tools/$test.py"
}
Set-FinnIntegrationStorageTestArea autumn
python -B tools/play.py main
python -B tools/free.py
Set-FinnIntegrationStorageTestArea short
python -B tools/play.py short
Set-FinnIntegrationStorageTestArea forecast
python -B tools/forecast.py
Set-FinnIntegrationStorageTestArea bubbles
python -B tools/bubblesBattle58.py
```

`short` の補足試験は、同じルートから次のとおり検査用ファイルを一時領域へ複製する。コピー先からも本編の同じ `index.html` を開くようにし、検査の待ち上限（待機・戦闘開始・戦闘終了）だけを延ばす。

```powershell
Set-FinnIntegrationStorageTestArea short-extended
$t = $env:TEMP
$play = (Get-Content tools/play.py -Raw -Encoding UTF8).Replace("os.path.join(H,'..','index.html')","os.path.abspath('index.html')")
$bot = (Get-Content tools/bot.js -Raw -Encoding UTF8).Replace('ms || 9000','ms || 90000').Replace('t0 < 3000','t0 < 30000').Replace('t0 > 20000','t0 > 200000')
Set-Content -LiteralPath (Join-Path $t 'play.py') -Value $play -NoNewline -Encoding UTF8
Set-Content -LiteralPath (Join-Path $t 'bot.js') -Value $bot -NoNewline -Encoding UTF8
python -B "$t/play.py" short
```
