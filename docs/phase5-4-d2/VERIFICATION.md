# Phase 5.4-D-2　画面・演出・中断時の保存

v0.5.0 の Dots 報告11件（うち提案2件）と [独立レビュー](../phase5-4-b/CODE_REVIEW.md) の C04・D01・D02 を対象にした。基点は `4ab5fdf`。比較に使った `4733e76` との差は独立レビューの文書のみ。Dots の `FINN_Phase5.4-C_v0.5.0_QA.zip` 内の `ISSUES.md` と添付画面を照合し、以下の比較画像は検証用ブラウザで撮り直した。テスト用に作った記録だけを使った。

**検査環境**　Windows、Playwright、ヘッドレス Edge 159.0.4402.78。PC 1363×936 または 1366×768 はマウス、1024×768 と 820×1180 はタッチを有効にした。縦は本編の回転表示。実機の iPad や Safari の測定ではない。各表の画像はリンク先で原寸を確認できる。

## 指摘と結果

|番号|変更と確認した挙動|修正前|修正後|
|---|---|---|---|
|01|両章の会話で選択肢に文字色を指定。地の文の後に続く三択も読める。Tab の位置も縁取りで示す。|[夜市](images/ui-01-before.jpg)|[夜市](images/ui-01-after.jpg)|
|02|青髪のリヴと、紫髪に黄色い襟の一年生を別の位置に表示。ブリュン先生を含む3人を中央で選択できた。|[中庭](images/stage-court-before.jpg)|[中庭](images/stage-court-after.jpg)|
|03|鏡戦の後に二人を映し、名前を写すと銀髪のニルスが加わる。次の台詞を待っても消えない。|[反射なし](images/stage-three-before.jpg)|[三人](images/stage-three-after.jpg)|
|04|町へのイグは「ソルベリの街灯に、火をともす」。単独の遠よびは到達先に合わせ、未対応の語や複合文では結果を断定しない。|[町](images/ui-04-before.jpg)|[街灯](images/ui-04-after.jpg)|
|05|中央の塔を囲む矩形を解消。六基の尖塔、軒、窓の雪を原画に合わせ、夜に星が屋根を透けないようにした。|[空と屋根](images/court-day-before.jpg)|[空と屋根](images/court-day-after.jpg)|
|06|「かたっぽ」の2体目に原画の左手指定を渡す。両手の親指が向かい合う。個体番号・行動・予告は維持。|[同じ向き](images/stage-gloves-before.jpg)|[左右](images/stage-gloves-after.jpg)|
|07|鏡から出た杖を手前の床に立てる。地の文からロッタの台詞、受領後の猫の場面まで表示し、朝の場面で消す。|[空の鏡](images/stage-staff-before.jpg)|[独立した杖](images/stage-staff-after.jpg)|
|08|終幕の毛布をニルスの左に離した。中央の選択先がニルスから毛布に変わり、就寝の操作を開けた。ニルスも別に選べる。|[談話室](images/stage-bed-before.jpg)|[談話室](images/stage-bed-after.jpg)|
|09|移動時に前の地名だけを消す。丘・町・森への連続移動で確認。経験などの通知は残る。|[二つの地名](images/ui-09-before.jpg)|[一つの地名](images/ui-09-after.jpg)|
|10 提案|三層の課題中だけ各鐘の下に水滴と3目盛り。現在の水量だけを示し、正解の高さや順番は表示しない。|[一の鐘を空に](images/stage-water-before.jpg)|[同じ操作後](images/stage-water-after.jpg)|
|11 提案|訳の欄に「全文」の目印を付け、詠唱前に札の順序・条件・写す字・行き先と訳をまとめて確認。11語を入力して戻っても手番と入力が保たれる。|[従来](images/ui-11-open-before.jpg)|[確認欄](images/ui-11-open-after.jpg)|
|C04|任意戦の手番中、非表示で消費だけを保存しない。パン3個から1個使い、中断・逃走・敗北後は3個、勝利後は2個。|[再開後2個](images/perf-save-before.jpg)|[再開後3個](images/perf-save-after.jpg)|
|D01|準備が終わるまで直前の絵を維持。差し替え後は同じ場面になる。時間と遅着検査は下表。|[点灯後](images/stage-lit-before.jpg)|[点灯後](images/stage-lit-after.jpg)|
|D02|石化・凍結・しびれ等の合成範囲を実際に戻す矩形に限定。効果の種類・解像度・重ね順は維持。|[大広間](images/perf-magic-before.jpg)|[大広間](images/perf-magic-after.jpg)|

[UIの操作・翻訳37例の検査](UI.md) ／ [中庭の昼夜・秋の原画照合](COURT.md) ／ [道具の保存・合成性能の計測](SAVEPERF.md)

## 舞台と台詞

- 物語上の座標を保存する処理には手を加えず、絵、札、照準、当たり判定が使う接地点を一緒に補正。元の座標から移動した物や戦闘には適用しない。リヴ `pupilA` は先生と同席時 (684,562)、かくれんぼ開始後は (735,637)。`hidekids` は (1158,645)。最初の案では奥の雪だるま `sm2` を選べる箇所が見つからず、右手前に移した。六人のうち青髪の二人には手袋と同じ色のリボンを左右別に結んだ。[六人の表示確認](images/stage-found-after.jpg) は隠れた六人を検査用に全員表示し、リヴの中央と氷の星の選択点も確認した。
- 毛布 `bed` は (300,600) → (148,618)。3画面とも修正前は中央が `nils`。修正後は両者を別々にクリックまたはタップし、毛布の操作欄を確認した。
- [二人の大鏡](images/stage-two-after.jpg) は `f_kagami` の後、三人目は `mirror3` で追加。既存の反転原画を硝子の形で切り抜き、人数が変わる時だけ一面を合成。暗い鏡や[夜明けの海](images/stage-dawn-after.jpg)には重ねない。朝の絵の確認には夜明けの状態を直接設定した。
- [踊り場の詠唱前](images/stage-old-after.jpg) → ノン・ミラ → [杖を見て話す場面](images/stage-staff2-after.jpg)。`staff_real` で装備の原画を手前へ出し、次の `field_gold` で片付ける。台詞を読む速さや描画時計から独立して終点を保つ。受領は既存の `@give` のまま。
- [詠唱前の五つの鐘](images/stage-bells-after.jpg) の目盛りは左から 1・0・3・2・0。鐘を一つずつ選び、一の鐘をノン・アクで空にした台詞で 0・0・3・2・0 を確認。凍結時には滴を氷の印に替える。目盛りに新しい操作や正解判定は加えていない。

## 描画性能

### D01　同じ場所の絵替わり

以前は WebP の準備を開始したフレームでキャッシュを参照し、復号前に原画を一から描いていた。今は前の絵とその明暗を維持し、準備した一枚を渡す。移動・取消・再要求が入ったら古い要求を捨てる。コード描画の塔・湖・家は同室で使う次の差分を入室時の暗転中に用意する。キャッシュ上限は従来の三面。作画時間の一部は入室時に移る。WebP 取得失敗時は従来の原画への代替処理があり、その場合の停止は残り得る。

下表は GPU 無効で、各条件でキャッシュを空にして入室後、状態を一度変えたときの `HV.winter.background` の最長同期処理時間（ミリ秒、修正前 → 修正後）。同一端末で前後を順に実行し、切り替えを含む8フレーム以上を観測。通信、画像の復号待ち、入室処理、GPU の描画完了までは含まない。短い時間は計測の分解能に近い。実際にプレイヤーが見る待ち時間とは異なる。

|場所・変化|1363×936|1024×768|820×1180|
|---|---:|---:|---:|
|町　市→市のあと|364.5 → 0.2|331.4 → 0.2|360.5 → 0.3|
|中庭　昼→夜|569.4 → 0.3|541.5 → 0.2|561.8 → 0.1|
|湖　朝→塔の反射|105.6 → 0.2|102.8 → 0.3|99.9 → 0.1|
|家　夕方→朝|62.4 → 0.2|63.6 → 0.1|65.6 → 0.2|
|四層　消灯→点灯|38.3 → 0.2|39.5 → 0.1|39.4 → 0.1|

修正後15条件とも準備要求は切り替えごとに1回。旧画面を1〜2フレーム維持し、準備完了後に新画面になった。中庭で夜景を遅らせ、昼に戻してから復号完了を通知し、もう一度夜にする検査でも、3画面とも古い要求による上書きはなかった。ここでは絵替わりを起こすため進行状態を検査側で設定している。夜間の判定そのものは D-1 の範囲。

### D02　多数対象の状態の重ね描き

第二章の大広間で全員にテラ・トール・ノン・イグをかけ、同じゲーム画面で旧版と新版の合成だけを入れ替えた。GPU 無効の1366×768で 436.4 → 249.8 ミリ秒／コマ。約43%短縮したが、依然として約4 fps。Edge 既定設定の30コマ試行では 17.9 → 19.2 ミリ秒／コマで、120コマの追試では 16.6 → 16.5 ミリ秒／コマ。既定設定での有意な高速化までは確認していない。画素差と他の寸法、次の一語の所要時間は [詳細](SAVEPERF.md) に記載した。

## 再現方法と回帰検査

リポジトリ直下から実行。`$prior` は `4733e76` または `4ab5fdf` の未変更の作業ツリーのパスにする。`visual54d2.py` はシーンを設定し、詠唱ボタンを押して本編の台詞が出るのを待つ。撮影時刻を揃えた比較に使った。本文の通し検査とは別の手順。掲載した `stage-*` は1024×768。

```powershell
$run = (New-Item -ItemType Directory -Path ("tmp/phase5-4-d2/astra-" + [guid]::NewGuid())).FullName
$env:TEMP = $env:TMP = $env:TMPDIR = $run
$env:PYTHONIOENCODING = "utf-8"
python -B tools/visual54d2.py --before --root $prior
python -B tools/visual54d2.py
python -B tools/visual54d2.py --bench --before --root $prior
python -B tools/visual54d2.py --bench
python -B tools/ui54d2.py --before $prior
python -B tools/ui54d2.py
python -B tools/court54d2.py --baseline 4ab5fdf
```

- [保存と魔法の検査コマンド](SAVEPERF.md) を参照。保存6本と任意戦の中断検査、魔法の配布版の一致と状態・演出の回帰検査を実施。非表示イベントは模擬し、専用タブを閉じて開き直した。
- `python -B tools/play.py main` → `python -B tools/free.py` を同一の専用一時領域で完走。第一章は `zz`、自由探索は15語・依頼9件。地名を直接消す初案は画面を持たない報酬検査で停止したため、UI 側の通知整理に移し、`rewards51.cjs` を再実行して合格した。
- `python -B tools/winter53.py --shots` は必須10語からミラを加えて `xx` まで完走。終幕での毛布、鏡二場面、稽古、鐘を含む。最終調整後に `python -B tools/winter53.py --alt` で断面地図と羅針盤に別解を使い、再度 `xx` まで完走した。通し検査は既存の自動進行・戦闘補助を使う。
- `python -B tools/check53magic.py --names --size 1366x768,1024x768,820x1180` は各画面23地点26状態、名前札314件と会話22件。配置再調整後は画面外、顔・HUDとの重なり、直接選択点なしのいずれも0件。並列実行時の初回にブラウザで `ERR_NO_BUFFER_SPACE` が一度出たため、負荷を減らして3画面を再実行した。
- `python -B tools/check53magic.py --events --size 1366x768,1024x768,820x1180` は3画面で合格。第一章15枚・第二章16枚の札を操作。1024×768 の第二章は2段、ほかは1段。名札帳・地図・名ざし・写しも確認した。
- Node.js で `tools/` 以下の `rules_test.cjs`、`script_check.cjs`、`battle_test.cjs`、`attack_test.cjs`、`check53battle.cjs`、`rewards51.cjs`、`storage51.cjs`、および `lab/content-phase5-3-a1/tools/` 以下の `check.cjs`、`build_test.cjs`、`gate_test.cjs`、`copy_test.cjs`、`sides_test.cjs`、`walk_test.cjs` は合格。
- `node tools/story.cjs --diff` の後に `--write` と `--check`、`node tools/story/test.cjs`、`node lab/content-phase5-3-a1/tools/story.cjs --check` を実行。第一章2,426件・第二章3,110件で台帳差分なし。生成資料は `play.js` の照合値だけを更新した。

## 変更ファイル

|担当箇所|ファイル|
|---|---|
|選択肢・詠唱・移動通知|`css/academy.css`、`js/ui.js`、`js/ch2-magic.js`、`js/play.js`|
|舞台・人物・対象|`js/ch2-stage.js`、`js/objects.js`、`lab/visual-phase5-3-a2/people/index.js`|
|背景|`lab/visual-phase5-3-a2/grounds/` の `index.js`、`season.js`、`plates/court-day.webp`、`plates/court-lit.webp`、`plates/court-night.webp`（3枚合計で7,916バイト減）|
|任意戦の自動保存|`js/main.js`、`js/ch2-battle.js` の `A.setup`|
|全体魔法の描画|`lab/magic-polish-phase4-3/art/skin.js` と生成先 `kit/magic.js`|
|検査|`tools/` の `visual54d2.py`、`ui54d2.py`、`court54d2.py`、`save54d2.py`、`perf54d2.py`|
|記録|`story/chapters/ch01/generated/REVIEW.md`、本書、`UI.md`、`COURT.md`、`SAVEPERF.md`、`images/` の比較用 JPEG 35枚（7,632,279バイト。本編からは読み込まない）|

## D-1 との統合時の申し送り・未確認点

- 並行作業から作業ツリーを分離。D-1 の未確定変更はこの検査に含めていない。`js/ch2-battle.js` は双方が触れる。D-2 は戦闘開始時の `optional: !f.must` だけ。決着・反応など D-1 側の処理を保持し、統合後に `save54d2.py` で逃走・敗北・勝利・再開を再確認する。
- `lab/content-phase5-3-a1/`、`js/ch2.js`、`js/ch2-play.js` は変更していない。座標補正は `places.js` の現在値に限定。将来データに反映する場合は補正の重複を避け、六人が出る時と出ない時の両方でリヴ、先生、氷の星、雪だるまの選択を確認する。全員表示時に他の一年生と周囲の物が一部重なる箇所は残る。
- B03 で町の夜が続く場合、`j4` → `j5` で昼へ変わらないのが正しい。絵の種類は `Ch2.view` に従う。D01 の負荷試験ではその場合だけ朝の状態を追加で模擬する。B04 は D-1 の到達・反応判定を優先し、`Ch2.farHit` と訳の対応、複合文、ミラの行き先を統合後にも照合する。
- 人の評価が必要なのは、水滴と目盛りの意味、銀髪の三人目の見つけやすさ、「全文」の気づきやすさ。実機 Safari の多数対象への魔法、端末による強制終了、既に旧版で失われた道具数の復元は未確認または対象外。
- バージョン、`index.html`、共通 README、難易度、物語、セーブ形式に変更なし。D03 とムービー制作は行っていない。
