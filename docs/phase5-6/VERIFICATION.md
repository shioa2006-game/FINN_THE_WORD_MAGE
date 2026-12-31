# 第二章 v0.6.0 の検証　2026-12-31

[制作記録](README.md) ・ [場面表](../../story/chapters/ch02/SCENES.md) ・ [絵・性能](ART.md) ・ [戦闘](BATTLE.md) ・ [依頼・成長](SIDE.md)

Windows の専用 Edge 159.0.4402.78、Playwright、Node v24.13.1、Python 3.12。以下はローカル本編の自動検査と実画面の目視。ブラウザは毎回新しいコンテキスト。実際のプレイヤーの記録を使っていない。

## 再現

PowerShell でリポジトリのルートから実行する。別の検証を始めるときは毎回別の出力先にする。同じ経路の通し試験にだけ第一章の出力を渡す。

```powershell
function Set-FinnCheckDirectory($name) {
    $id = [guid]::NewGuid().ToString('N')
    $dir = (New-Item -ItemType Directory -Path "tmp/phase5-6/$name-$id").FullName
    $env:TEMP=$dir
    $env:TMP=$dir
    $env:TMPDIR=$dir
    $env:PYTHONIOENCODING='utf-8'
}
Set-FinnCheckDirectory short
python -B tools/play.py short
$short = "$env:TEMP/beyond9_ck/short_end.json"
Set-FinnCheckDirectory ten
python -B tools/winter56.py --save $short --shots
Set-FinnCheckDirectory autumn
python -B tools/play.py main
python -B tools/free.py
$full = "$env:TEMP/beyond9_ck/main_free.json"
Set-FinnCheckDirectory full
python -B tools/winter56.py --full --size 1024x768 --save $full --shots
$run = $env:TEMP
Set-FinnCheckDirectory paths
python -B tools/paths56.py $run
Set-FinnCheckDirectory saves
python -B tools/ch53save.py
Set-FinnCheckDirectory release
python -B tools/release54.py
```

`winter56.py` はローカル HTTP 配信を起動。タイトルで再開し、秋のしるべからふりかえりを開いて冬へ移る。地図と名札帳を開き、通常の詠唱ボタン・進行ボタンで進む。会話は高速自動送り。対象IDと呪文の一部は入力欄に直接指定し、戦いは自動方策を使う。出力した記録と同じフォルダで `--from-step j6` 等を指定すれば中断点からやり直せる。時間は人間の所要時間に換算しない。

## 第一章から章末の午後まで

| 経路 | 第一章の実走結果 | 本編で試したこと | 冬の終わり |
|---|---|---|---|
| 1366×768・十語 | short で Lv7、経験515。任意の修理を前提にしない | 名札から先に呼ぶ、くつ下を送る、光を借りる、鐘の水位を変える、一軒点灯で再読込、条件でまとめて写す、荷車を先に通して離脱・再開、そりのために矢印を上げる。アミ・ニルで選ぶ | xx、経験1534、11語、名札6枚、月の印 |
| 1024×768・十五語・タッチ | main から free へ。Lv9、経験939、白12、影6、依頼9、生き物14 | 毛布をめくる、くつ下を持ち帰る、星と模型に直接ルミ、鐘の位置を変える、先に雪を除きそりを通して再開。足跡を直接選ぶ。祖父にスプーンを見せる | xx、経験1962、16語、名札6枚、丸と月の印 |

最終の再試験は十語1366×768、十五語1180×820タッチでも同じ第一章の記録から開始し、上表と同じ結果を確認した。

両経路とも霜・噴水を自分で調べず三つの発見を記録。本筋の七戦、五層への先回りと引き返し、三人の署名、大鏡、余分な星の消灯、帰省後の返事、名前を書く操作、一度の呼びかけを通過。途中の保存IDを照合。午後に再読込し、白い札と作品、オーケのそばに座る操作、塔のいす、既訪階、魔法書の各頁、ひかえファイルの再検査を確認。途中に戻って別の選択をする試験は専用記録を使った。

## 分岐と画面

- `paths56.py` で実走の記録を分岐。1024×768の画面で授業の持ち物から別の子の名札へ誤配し、戻ることを確認。火に対する消火、別の子の三品の返却先、先に毛布をルフで動かす経路も通過。二層は戦闘直後に相当する状態を作り、小びん三本と三人の宛先の九組を確認。
- 星へ光を写し、相手を下ろしても借りた高さを保つ。模型で火と光の違いを確認。通常の写しと八軒の金具を比較し、一軒ごとに探索時計を80秒進めた。条件選択の画面で九軒すべてを含むことを照合。読み取るランプ、星、ろうそく、大鏡は描画範囲の画面座標をタップした。
- 西口では濡れた芯、乾燥・点火、火の写し、矢印への直接の火、水を打ち消す操作、別の明るい物を台に移す方法も確認。地図の西口、家、村、羅針盤、塔の各階と五層の案内を目視。冬至の町が昼から夜市になっていた箇所を直した。
- 三人全員にアミがあり、アミ・ニルで隠れたニルスに一致する。姿が戻っても札にはニルが残る。名札帳からニルスを選び、写す字「名前」、鏡、詠唱の順にタップして進めた。
- 寮の七通りの印をそれぞれ保存して読み、塔では七通り×無点灯を含む八状態で判定を比較。余分な一灯を消して進行。帰省後は各印で入室処理を通し保存・読込を照合。七周の通し試験とは区別する。自動移動で入室処理が抜けていた不具合を直し、両経路で終幕まで再検査した。

## 保存・回帰

| 手順 | 確認結果 |
|---|---|
| `node tools/storage51.cjs`、`python -B tools/save51.py`、`backup51.py`、`recovery51.py`、`saves41.py`（いずれも tools 配下） | 読み書き拒否、容量不足、別画面の更新、手動復元・前の冒険、日付と旧三版の固定記録を通過 |
| `python -B tools/ch53save.py` | 秋の途中とクリア、新旧の冬、旧冬の途中・終了×秋の原本・控え・どちらもなしの六組。繰り返しと別面・設定・取込鍵の保持。新しい冬のファイル往復、秋と冬の行き来、通信切断、書込失敗四箇所、不正な控え。1366×768・1024×768・768×1024・844×390で章の選択と復帰 |
| `node tools/rules_test.cjs`、`script_check.cjs`、`battle_test.cjs`、`attack_test.cjs` | 法則404,409件、台本参照、戦闘25件、攻撃2,029件が通過 |
| `python -B tools/forecast.py`、`node lab/battle-balance-phase4-5/tools/parity.cjs 20 main` | 第一章の予告21撃、340戦2,105巡の照合で差異ゼロ |
| `node tools/check53battle.cjs`、`python -B tools/play53battle.py` | 七戦と既存の任意七戦。敗北で進む雪合戦、配達の有無、飛行と着地、左右の手と同時決着、鎮静、反射の詳細は [戦闘記録](BATTLE.md) |
| `python -B tools/side56.py`、`--ui` | 条件を用意した自由探索で10依頼、31札、返却、作品、店と装備を検査。[操作と試験条件](SIDE.md) |
| `node tools/story.cjs --diff` → `--write` → `--check`、`node tools/story/test.cjs`、`node tools/story/ch01.cjs` | 共有の戦闘コードから冬だけの枝が混入したため抽出条件を修正。第一章の2,426レコードで行番号を除く原文・ID・条件を基準版と照合 |
| `lab/content-phase5-3-a1/tools/` の `check.cjs`、`build_test.cjs`、`copy_test.cjs`、`story.cjs --write` と `--check`、`python -B lab/content-phase5-3-a1/tools/catalog.py --check` | 台本とID、接続、写し5,707通りと重ね掛け、生成資料を照合。台本はデータから抽出できた行を数える。工程の検査と表示については [制作室](../../lab/content-phase5-3-a1/README.md) を参照 |

## 配信の照合

ローカルの HTTP 配信で `python -B tools/release54.py` を実行。扉とメタ情報が v0.6.0、HTML・JS・CSS・中庭三枚の計139件が作業ファイルと一致。第一章の開始、再読込、再開で例外、エラー、通信失敗なし。二度目にキャッシュの再検証を行うと HTTP 304 が返る場合がある。検査は同じURLの本体を取得済みのときだけ304を許すようにした。

公開後の照合は同じ手順に `--url https://shioa2006-game.github.io/FINN_THE_WORD_MAGE/` を付ける。初回の公開版（fcd9514）で139件の一致と十語からの章末到達を確認した。

### 章題直後の操作復帰

初回公開時に章末の画像を見直し、進行と保存が済んでも再読込するまで教室が暗いことを発見。章題の前後で同じ部屋にいるため移動時の暗転解除が働かなかった。午後に切り替わる際に明転させ、通し試験にも操作復帰時の暗転チェックを追加した。

通し試験で出力した `x2.json` を別の検証フォルダに複製し、そこに一時フォルダを切り替えて `python -B tools/winter56.py --from-step x2 --shots` を実行。十語からの1366×768と、十五語からの `--size 1024x768` のタッチ模擬で、再読込前の教室を撮影し、地図の開閉と隣に座る操作、再読込後の自由探索を再確認した。

## 残る確認

Edgeのタッチ・寸法模擬には、実機の指の太さ、Safariの描画や音声、長時間のメモリ圧迫、スリープからの復帰は含まれない。人の初見での理解、章の長さ、ヒントを求める時点、最後の一声の受け止め方は未評価。特に授業の「本人・持ち物・送り先」、そりからの見通し、交代とオーケの異変を因果と受け取るかを原稿第4節の順で確認したい。全組み合わせの呪文や、全操作の途中での強制終了までは網羅していない。
