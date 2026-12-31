# Phase 5.7-D　秋の事件解決と冬の再訪　v0.6.1

2026-12-31　対象は本編 v0.6.0（`fcd10f3`）。以下に第二章の寄り道・章末の情報を含む。

**冬の世界では、秋に名前を盗まれた物はすべて元通りになる。** 図鑑の「白いもの」に載るのは、自分で字を返した物だけ。たとえば必須の2件で冬に進んでも大辞典には文字がある。秋に戻ればまだ白く、自分で直すと3件目が記録される。冬を最初からやり直す必要はない。

## 同じ記録からの比較

Edge 159.0.4402.78、1366×768。秋12件の記録を持つ v0.6.0 の冬クリア後。地図で各地へ移動し、カメラと描画時刻（5.2秒）をそろえて撮影した。下の写真は本編の画面。動き・性質は別途、状態と魔法の結果で照合した。

| 場所と対象 | v0.6.0 | v0.6.1 | 見た目と性質 |
|---|---|---|---|
| 大図書館の大辞典 | [前](before-library.jpg) | [後](after-library.jpg) | 見開きに文字。ノンを再度返す反応は起きない。リブラを右上へ移し、紙面が見えるようにした。 |
| 大温室の大カブさま | [前](before-greenhouse.jpg) | [後](after-greenhouse.jpg) | 色と葉が戻り、基準1に対して大きさ2。秋にグランを返したときと同じ1.46倍の倍率で、さらに育てたり縮めたりできる。 |
| 風車の丘の風車・かかし | [前](before-hill.jpg) | [後](after-hill.jpg) | 色のある羽根が回り、かかしは命を持つ。吹雪の魔物と羽根の重なりを解消。地図の羽根も冬の通常色にした。 |
| 石橋の谷の石の柱 | [前](before-card-gpillar.jpg) | [後](after-card-gpillar.jpg) | テラを持つ固い石。刻銘が削られている説明は秋に直した後の原文を維持。 |
| しずかな書庫の古いランプ | [前](before-card-oldlamp.jpg) | [後](after-card-oldlamp.jpg) | ルミで点灯。周囲に光が広がり、札も「光ってる」となる。 |

## 変更した範囲

- [配置](../../lab/content-phase5-3-a1/data/places.js)と[生成](../../lab/content-phase5-3-a1/data/connect.js)を調査。冬の `keep` が、第一章開始時の定義から `lost` と白い時の説明まで受け取っていた。`C.kept` が冬専用の定義を作り、秋の実績数を問わず解決時の性質を使う。成長した物だけ [生成時の基準寸法](../../js/laws.js)を別に指定する。第一章の定義や原本を書き換えない。
- 既存保存は配置の初期値との差分を持つ。通常の読み込みで新しい配置に冬の差分を重ねる。修復イベントや報酬を発生させず、保存形式・鍵・設定・引き継ぎ元・依頼の達成判定は変えていない。冬に自分で止めた風車を、読み込みのたびに回す処理は入れていない。
- [調べる札](../../js/ch2-play.js)は秋から残った物の字を打ち消した後、発見場所の一覧からその字を再表示しない。複数へのヴェルでは実際に飛んだ物だけを移動させる。風車とオルゴールは回転してもその場に残る。
- 12か所の再利用指定48件に加え、冬に再配置した人物・魔物、第一章の依頼と冬の会話を照合。見習い司書リブラは友好的な状態、会話する石の獅子は起きた状態にした。フクロウは冬のソムの手がかりと秋の依頼に合わせて眠り、根元のヒカリダケ2本は消灯。校長と踊り場・かくれんぼのカゲヒョウの説明から秋限定の状況を外した。アクセルの[手紙](../../lab/content-phase5-3-a1/data/sides.js)で10回以上の記録が9本に丸められる箇所も直した。これらに伴う依頼の自動達成はない。
- 冬の丘ではインガの会話どおり、風見どりは池に映っても屋根にいない。冬専用の描画指定を追加。秋の風車は従来どおり。名札の白化、映り物、塔の仕掛け、戦闘・報酬・物語の分岐は維持した。
- 制作室と台本検査でも同じ配置を使う。制作室で一層の隠れた物を描く際に座標取得がなく例外になる件は、v0.6.0 でも再現。制作室に座標の参照を補い、本編の保存処理とは分離した。
- Opus 5.6 と Dots の独立検証とは別の修正。並行して公開された Phase 5.7-B のレビュー（`0d8dceb`）はそのまま取り込んだ。独立検証用の作業ツリー、資料、プレイヤーのブラウザプロファイルには書き込んでいない。

## 検証結果

専用データと使い捨ての Edge で検査した。画面操作と内部検査を区別する。全編の通し試験では本編の進行条件を使用した。下表の引き継ぎ別検査は「しるべ」から冬への移行後、全対象を巡れる `q1` に進行を設定して比較した。

| 開始条件 | 冬に再発した件数 | 記録と再開 |
|---|---:|---|
| 秋の自由探索で全12件、十五語 | 0 | 12件のまま。秋にさらに成長させた大カブさまも冬は通常の成長済みの姿 |
| 必須の池・かじ場、十語 | 0 | 2件を保持。冬から秋へ戻って大辞典を直した場合、秋と合本だけに追加。冬の保存原文は不変 |
| 必須の2件と噴水・大辞典・風車 | 0 | 5件のまま。自分で直した大辞典・風車と残り4件とも正常 |
| 未修復0件 | 0 | 通常進行では池・かじ場が必須。十語のクリア記録の `white` と `ents` を空にした境界試験。0件のまま |
| 旧冬の途中 `q1` とクリア後 `xx` | 0 | v0.6.0 で秋2件の途中、秋12件のクリア後から再開。旧冬で風車・かかしだけを再修復した別記録も正常 |

[world57.py](../../tools/world57.py) で9か所14対象を巡回し、保存・再読込・再訪。6件は秋の法則で実際に字を返した個体と、性質・大きさ・倍率・調べた説明を比較した。対象指定、写せる字、打ち消した後の札、回転と飛行が混在する魔法は本編の関数で検査した。風車を止めて再開すると停止を維持し、場所のリセットで回転が戻った。旧冬で暖炉を消した記録も保持した。秋の保存原文・引き継いだ記録・白いもの・依頼の収集・経験値・所持金・装備品の一覧・名札と冬の主要フラグを前後で照合した。

| 検査 | 結果 |
|---|---|
| 第一章の `play.py main`、`free.py`、`play.py short` | 両経路で `zz`。自由探索で白12、影6、依頼9、魔物14、十五語を確認 |
| `winter56.py` | 十語 1366×768、十五語 1024×768 タッチ模擬。各クリア記録から本編七戦、章末、自由探索、再開、手帳とひかえの検査を通過 |
| `side56.py`、`paths56.py`、`play53battle.py` | 依頼10件と収集、持ち物の名ざし、複数の解・誤配・消火、灯りの7通りと再開、塔で7通り×8状態、必須7戦と任意7戦の個別検査を通過 |
| `visual56.py`、`world57.py --shots` | 1024×768 の丘・図書館（依頼時とクリア後）・温室・谷・書庫の選択漏れ0。PCでのクリック、タッチ模擬での札の開閉と実画面も確認 |
| 保存関連 | `storage51.cjs`、`save51.py`、`backup51.py`、`recovery51.py`、`saves41.py`、`ch53save.py` 通過。旧3版の固定資料、両面、復旧・再開、ファイル往復と秋冬の切り替えを含む |
| 台本・法則・戦闘 | 両章の台帳一致（2,426件と2,882件）。法則404,409件、攻撃2,029件、戦闘25件、戦闘比較340戦差異0。冬の46段階、24か所、開放時の延べ5,482配置を検査し、秋から残った物の白化0 |
| 共通描画と制作室 | `studio_check.py` 22背景184組、`catalog.py --check`、作画室の `kit calm pick`、冬の画室の `verify.py` 1,555描画と1366×768・1024×768・820×1180の操作を通過 |
| ローカル配信 | `release54.py` 版数、HTML・スクリプト・スタイル・中庭3枚の計139件一致、第一章開始と再読込を確認 |

再検査の経緯も残す。最初の検査で暖炉が消えていたのは、冬に一斉消火した保存差分だった。検査の期待値を記録に合わせ、強制点火を避けた。十五語の再試験で一度、塔から西口のボタンを待つ間に時間切れとなった。同一条件で初めからやり直し、西口以降と章末まで完走した。原因は特定できていない。画室の検査は一度、ローカル通信の `ERR_NO_BUFFER_SPACE` を記録した。単独の再検査は三画面ともエラー0。

## 公開確認

2026-12-31 19時42分（日本時間）、[本編 v0.6.1](https://shioa2006-game.github.io/FINN_THE_WORD_MAGE/) を確認。対象は[実装コミット e9c7d61](https://github.com/shioa2006-game/FINN_THE_WORD_MAGE/commit/e9c7d61e1b5af60275132dce640bf004667be224)。[GitHub Pages の公開処理](https://github.com/shioa2006-game/FINN_THE_WORD_MAGE/actions/runs/52949772960)が成功した後、専用の Edge で次の2件を実施した。

- 1366×768 でタイトルとメタ情報の版数、ローカルと配信内容の139件の一致を確認。第一章を新しく開始し、再読込後に村から再開できた。
- 1024×768 のタッチ模擬で v0.6.0 の冬クリア後（秋12件、旧冬で6件の白化を再現した記録）を読み込んだ。9か所を回り、保存・再読込・再訪で再発0件。実績・報酬・秋の原本に差分なし。風車と大辞典の札を公開画面でも目視した。両方の検査で例外・コンソールエラー・通信失敗は0件。

## 判断を保留した箇所・未確認範囲

石橋の谷は秋に川を凍らせて渡る別解がある。冬に橋を常に架けておくか、書庫の扉や禁書を目覚めたままにするかは、一時的な魔法と恒久的な変化の区別に設定判断が要る。これらの初期状態は変更していない。冬の橋に改めて魔法をかけた時の背景と選択範囲の追従、任意の魔法を複合した全セーブの組み合わせ、実機の iPad・Safari は未検証。タッチ操作は Windows 上の Edge による模擬。

## 再現手順

ルートで Python・Playwright・Edge と Node.js を使用する。テストごとに `tmp/phase5-7-d/<担当>-<実行ID>/` を新設し、`TEMP`・`TMP`・`TMPDIR` をその絶対パスにそろえる。下の例は直列実行。検査が書き出した専用データだけを使う。

```powershell
function Set-FinnTestArea([string]$Run) {
  $env:TEMP = (New-Item -ItemType Directory -Path "tmp/phase5-7-d/$Run").FullName
  $env:TMP = $env:TEMP
  $env:TMPDIR = $env:TEMP
  $env:PYTHONIOENCODING = 'utf-8'
}
Set-FinnTestArea 'replay-full01'
python -B tools/play.py main
python -B tools/free.py
$full = "$env:TEMP/beyond9_ck/main_free.json"
python -B tools/winter56.py --save $full --full --size 1024x768
Set-FinnTestArea 'replay-short01'
python -B tools/play.py short
$short = "$env:TEMP/beyond9_ck/short_end.json"
python -B tools/winter56.py --save $short
$ten = $env:TEMP
Set-FinnTestArea 'replay-matrix01'
python -B tools/world57.py --full $full --short $short --shots
python -B tools/paths56.py $ten
python -B tools/side56.py
python -B tools/play53battle.py
python -B tools/visual56.py --size 1024x768 --steps xx.hill,m1.library:q_libra,xx.library,xx.greenhouse,xx.ruin1,xx.gorge
```

比較用の旧冬は v0.6.0 の実走で得た `xx.json` を使用した。作り直す場合は、別の端末でルートから `python -m http.server 8000 --bind 127.0.0.1` を起動し、次を実行する。本編の作業ツリーは切り替えない。`--before` は再発した6件の集合が一致しなければ失敗する。旧冬の途中も、同じ方法で作った十語の `q1.json` を `--resume` に渡せる。

```powershell
Set-FinnTestArea 'replay-old01'
$paths = @('index.html') + ([regex]::Matches((git show fcd10f3:index.html | Out-String), '(?:src|href)="([^"?]+\.(js|css))') | ForEach-Object { $_.Groups[1].Value }) + @('lab/visual-phase5-3-a2/grounds/plates')
git archive -o "$env:TEMP/before.zip" fcd10f3 -- @paths
Expand-Archive -LiteralPath "$env:TEMP/before.zip" -DestinationPath "$env:TEMP/v060"
$base = 'http://127.0.0.1:8000/tmp/phase5-7-d/replay-old01/v060/'
python -B tools/winter56.py --url $base --save $full --full
$old = $env:TEMP
Set-FinnTestArea 'replay-before01'
python -B tools/world57.py --url $base --resume "$old/xx.json" --before --shots
$previous = $env:TEMP
Set-FinnTestArea 'replay-after01'
python -B tools/world57.py --resume "$previous/untouched.json" --shots
Set-FinnTestArea 'replay-mixed01'
python -B tools/world57.py --resume "$previous/mixed.json" --size 1024x768
```

公開反映時は [本編](https://shioa2006-game.github.io/FINN_THE_WORD_MAGE/) に対しても、同じ旧冬の記録で再訪を検査する。

```powershell
Set-FinnTestArea 'replay-public01'
$live = 'https://shioa2006-game.github.io/FINN_THE_WORD_MAGE/'
python -B tools/release54.py --url $live
python -B tools/world57.py --url $live --resume "$previous/untouched.json" --size 1024x768 --shots
```
