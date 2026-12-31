# Phase 5.4-E　『名の塔』修正統合と安定版 v0.5.1

2026-12-31　再設計前の比較・復元用。以下は両章の攻略と結末を含む。

[本編](https://shioa2006-game.github.io/FINN_THE_WORD_MAGE/) ・ [固定した版](https://github.com/shioa2006-game/FINN_THE_WORD_MAGE/tree/v0.5.1) ・ [D-1 進行と戦い](../phase5-4-d1/VERIFICATION.md) ・ [D-2 表示と保存、比較画像](../phase5-4-d2/VERIFICATION.md)

## 復元地点と統合内容

**復元には注釈付きタグ `v0.5.1` を使う。** `git show --no-patch v0.5.1` で公開確認の結果と対象コミットを確認できる。`git rev-parse 'v0.5.1^{commit}'` はタグが指すコミットを返す。比較用の作業ツリーを別途作る場合は、未使用の場所へ `git worktree add --detach tmp/compare-v051 v0.5.1` を実行する。タグが固定するのはプログラムと資料で、ブラウザ内のプレイヤーの記録は含まない。

|対象|履歴と照合結果|
|---|---|
|修正前|`4ab5fdf`、本編 v0.5.0 と独立レビュー|
|D-1|`530b66e`。依頼、日付、夜、戦いの語順、反応、回帰検査。35ファイル|
|D-2|`8652097`（実装 `5c87f88`）。画面、演出、任意戦の保存、合成と背景の負荷、回帰検査。61ファイル|
|統合|`8d2d31b`。両親が上記二つ。共通2ファイルを除く92ファイルは該当する親の内容とバイト単位で一致。共通箇所は両方の追加行を照合した|
|安定版|統合中に `main` に追加された `78f073e` の [プレイ評価](../phase5-4-a/PLAYER_FEEDBACK.md) を履歴ごと維持。タイトル、HTMLの版、配信URLの版指定と案内資料を更新。公開先の照合検査を追加|

- `js/ch2-battle.js` は D-1 の開始・決着日の保持、鎮静の知らせと同じ字の写し直しの反応、D-2 の `A.setup` の `optional: !f.must` を併存させた。`js/main.js` の非表示時の保存保留も確認した。第一章への戦闘規則の持ち込み、報酬や難易度の調整はない。
- `story/chapters/ch01/generated/REVIEW.md` は両親の照合値を含む。両章で `--diff`、`--write`、`--check` を実行。第一章2,426件、第二章3,128件（本筋794・任意945・反応1,389）。再生成結果はマージした資料と一致し、追加の原文変更なし。第二章の目録とも一致。
- `index.html` で本編のスクリプトとスタイルの版指定を照合。選択肢に使う `css/academy.css` と魔法の配布版 `lab/magic-polish-phase4-3/kit/magic.js` は以前の版番号が別だったため、この二つも `?v=0.5.1` に更新した。中庭の三枚は D-2 の `?roof=2` を維持。
- 統合に伴う新しいルール、コンテンツ、ムービー、セーブ形式の変更はない。D-1 と D-2 の修正点を比較基準とし、既存の未解決点は末尾に残した。

## 技術検査

Windows、Node.js 24、Python、Playwright、ヘッドレス Edge 159.0.4402.78。専用の一時フォルダと新規ブラウザコンテキスト、固定資料・検査用の記録を使用。実プレイヤーのブラウザやセーブは使用していない。画面寸法とタッチを模擬した結果であり、実機の iPadOS・Safari や人間による初見プレイの評価は含まない。

### 進行・魔法・戦い

|検査|結果|
|---|---|
|第一章|新規開始から `zz` へ到達、エラー0。レベル7・経験515・11語。続く自由探索で依頼9件、15語、レベル9、図鑑14種|
|第一章の法則・戦闘|法則404,409件、戦闘25件、攻撃2,029件、比較340戦2,105巡、予告と実際の21撃で差異なし。台本・報酬・保存単体検査も合格|
|第二章のデータ|26場面・49段階、必須10語＋ミラと必須名札で7経路、任意語の別解4経路。謎解き、8件の寄り道、戦闘の接続を確認。写し5,759、重なり24,792、後続の語55,048、戦闘内の写し232通りを検査|
|第二章の戦闘と探索|必須8・任意7の全15戦で勝利（はぐれ吹雪は手助け使用）。店、鍛冶、杖の描画を確認。依頼8、名札31、落としもの7、小びん4、うつりもの5を確認|
|D-1 の B01〜B04、C01〜C03、D04|規則131件と実画面13件で失敗0。かくれんぼの順序と旧記録、翌日のお礼・雪玉、冬至の夜市・塔・外出範囲、じいちゃんの返事、糸まきの案内、雪だるまの後日解決と報酬の一回性を含む|
|D-1 の語順と D-2 の確認画面|ルフ・ミラ、ミラ・ルフ、アク・ミラ、イグ・ヴェル＋名札の実際の結果を確認。別途、戦闘入力を設定し、3寸法×4文で訳と全文の一致、2枚の札と行き先、確認欄を閉じたあとの入力保持を照合|

第一章の本編と自由探索は連続実行。第二章の通しは経路ごとに第一章クリアの固定資料を取り込み、「しるべ」から冬へ進む。進行の自動送り、検査用の詠唱入力と自動戦闘を使い、画面での詠唱・移動、四層の再読込、章末での再開、塔への再訪・自由実験、談話室への帰還と魔法書の6頁を確認した。

|画面・経路|開始時の語数|章末|
|---|---|---|
|1366×768 マウス|10語|`xx`、11語|
|1024×768 タッチ|15語|`xx`、16語|
|820×1180 タッチ、町の灯り・断面・羅針盤の別解|15語|`xx`、16語|

3経路とも最終状態で `in_` 49件・`ok_` 48件と `cleared`・`in_xx` を確認。通し検査でページ例外と HTTP 400 以上の応答はなかった。

### D-2 の再検査

|対象|統合版での確認|
|---|---|
|FINN54-01・04・09・11|両章の選択肢、移動後の地名と残すべき通知、遠よび37訳、ミラの行き先、11語の全文から復帰。町のイグは街灯に火をともす訳で、実際に `j2` → `j3`。夜市は `j5` でも夜のまま|
|FINN54-02・08|先生・リヴ・かくれんぼ組、六人を表示した後のリヴ、終幕の毛布とニルスを別々に選択。毛布の中央から就寝操作を開いた。雪だるまと氷の星にも選択点あり|
|FINN54-03・06・07・10|大鏡の二人から三人への変化と朝の鏡、対向する手袋の親指、古い鏡の手前に立つ杖と台詞、五つの鐘の水量と変更後を確認|
|FINN54-05|冬の中庭の表紙・昼夜・会話・雪合戦を比較。中央塔左右の境界の色差は昼の WebP で16.446／16.342から0.512／0.113へ。秋の原画は RGBA 一致|
|操作と表示|PC（1363×936 または 1366×768）とタッチ2寸法。第一章15枚・第二章16枚を操作。名札帳、地図、名ざし、写しと解除、遠よびも確認。各画面23地点26状態で名前札314件と会話22件。画面外、顔や操作欄との干渉、直接選択点のない対象は各0件|

配布用の魔法描画コードは原本と一致。状態・判定の不変性10通り、早送り・反転・拡縮など15通り、解除と場面変更141通り、発動・中断13通り、着弾123種を組み合わせた1,503通りに合格。

画像を使う比較は [前後の一覧](../phase5-4-d2/VERIFICATION.md) と [夜の修正](../phase5-4-d1/VERIFICATION.md) を参照。個別検査は対象の場面や所持品・進行印を設定し、一部は詠唱入力も直接設定して、本編での描画・ボタン・判定を追った。縦では本編の回転表示を使った。

### 保存・章の往復

- C04 は3画面で合格。パン3個から1個使った手番待ちで、非表示イベントを模擬。所持数2、保存面3、保存文字列は中断前と同じ。検査用タブを閉じ、別タブから再開して3個。逃走・敗北して戻った後は3個、勝利後は2個で、それぞれ再読込後も維持。
- 旧3版（v0.1.0、v0.2.0、v0.2.1）の固定記録で再保存・再開。章間移行14項目、過去章からの復帰、報酬を一度だけ受け取る処理、バックアップの復元、破損・容量不足・書込失敗・競合・将来版の保護を確認。章の移行と再開は 1366×768、1024×768、768×1024、844×390 でも検査した。
- 追加で v0.5.0 のテスト版（`4733e76`）で第二の夜に町にいる `q2c` のひかえを作り、別の新規コンテキストの v0.5.1 へ復元。現在・秋の記録とコレクションが一致した。町から塔の四層へ移動し、再開時に進行、パン3個、ミラ、名札と秋の記録を維持した。旧版で既に失われた道具数は推定・補填しない。

## 描画と読み込み

D01 は3寸法×5地点で、要求ごとに一度だけ準備し、1〜2フレーム前の絵を保ち、準備が済んでから切り替えた。背景関数の同期処理の最大値は各条件0.1〜0.8 ms。遅着・取消・再要求にも合格。実際の `j4` → `j5` は夜のままなので、町の差分の負荷検査だけは朝を設定した。読み込みや復号を含む総時間とは異なる。

GPU を無効にしたローカル配信での計測。各入室の900 ms後に40フレーム分の間隔を測った。初回は HTML と資源133件、展開後計4,227,011バイト。冬背景のキャッシュは最大3面（RGBA 換算17,280,000バイト）。

|画面|初回 loadEventEnd|冬の中庭 fps|四層|町|七層|湖|
|---|---:|---:|---:|---:|---:|---:|
|1366×768|446 ms|23.5|47.1|25.8|48.0|35.8|
|1024×768|416 ms|24.0|60.0|35.8|55.8|27.9|
|820×1180|547 ms|25.3|60.0|32.0|49.0|41.4|

D02 は第二章・1366×768 の大広間で全員に複合魔法をかけ、体表合成だけを旧・新・新・旧の順に入れ替えた。GPU 無効では456.6 → 285.0 ms／コマ、次のルミの飛翔は9,548 → 4,379 ms。Edge 既定の120コマ試行では26.3 → 21.5 ms／コマ（37.95 → 46.54 fps）、飛翔780 → 550 ms。上記はプレイ検査との並列実行を含むため、他の検査終了後、Edge 既定で同じ120コマ試行を単独で再実行した。17.1 → 16.5 ms／コマ（58.59 → 60.50 fps）、飛翔511 → 485 ms。いずれも同一PCでの標本であり、実機での速度や改善幅は保証しない。GPU 無効で多数の対象に状態を重ねた際の遅延は依然大きい。

## 再現手順

リポジトリ直下から実行。Node.js と `tools/story` の依存、Python・Playwright・Edge が必要。テストは新規コンテキストに限定し、既存のプロファイルは指定しない。連続する `play.py` と `free.py` 以外は、ブラウザ検査ごとに出力先を新しくする。専用の出力先を内部で作る検査もある。

```powershell
function New-FinnVerificationArea {
  $run = (New-Item -ItemType Directory -Path ("tmp/phase5-4-e/verify-" + [guid]::NewGuid())).FullName
  $env:TEMP = $env:TMP = $env:TMPDIR = $run
  $env:PYTHONIOENCODING = 'utf-8'
}
New-FinnVerificationArea
node tools/story.cjs --check
node tools/story/test.cjs
node tools/story/ch01.cjs
node lab/content-phase5-3-a1/tools/story.cjs --check
python -B lab/content-phase5-3-a1/tools/catalog.py --check
foreach ($name in 'rules_test','script_check','battle_test','attack_test','check53battle','rewards51','storage51','check54logic') {
  node "tools/$name.cjs"
}
node lab/battle-balance-phase4-5/tools/parity.cjs 20 main
foreach ($name in 'check','build_test','gate_test','copy_test','sides_test','walk_test','battle') {
  node "lab/content-phase5-3-a1/tools/$name.cjs"
}
New-FinnVerificationArea
python -B tools/play.py main
python -B tools/free.py
New-FinnVerificationArea
python -B tools/winter53.py
New-FinnVerificationArea
python -B tools/winter53.py --size 1024x768 --full
New-FinnVerificationArea
python -B tools/winter53.py --size 820x1180 --full --alt
foreach ($name in 'forecast','logic54','play53battle','side53','save51','backup51','recovery51','saves41','ch53save','chapters51','ui54d2','visual54d2') {
  New-FinnVerificationArea
  python -B "tools/$name.py"
}
New-FinnVerificationArea
python -B tools/visual54d2.py --bench
python -B tools/court54d2.py --baseline 4ab5fdf
foreach ($mode in '--events','--names') {
  New-FinnVerificationArea
  python -B tools/check53magic.py $mode --size 1366x768,1024x768,820x1180 --out "$env:TMPDIR/frames"
}
foreach ($size in '1366x768','1024x768','820x1180') {
  New-FinnVerificationArea
  python -B tools/save54d2.py --size $size
  New-FinnVerificationArea
  python -B tools/bench53.py --size $size
}
New-FinnVerificationArea
python -B tools/perf54d2.py --fly
New-FinnVerificationArea
python -B tools/perf54d2.py --gpu --frames 120 --fly
python -B lab/magic-polish-phase4-3/tools/bundle.py --check
foreach ($mode in 'pure','modes','clear','spell','ev') {
  New-FinnVerificationArea
  python -B lab/magic-polish-phase4-3/tools/check.py $mode kit
}
```

## 公開版の確認

公開先は [GitHub Pages の本編](https://shioa2006-game.github.io/FINN_THE_WORD_MAGE/)。[配信照合](../../tools/release54.py) はメタデータと表紙の版、HTML・スクリプト・スタイル・中庭の3枚、第一章の新規開始と再開を検査する。ローカルでは137ファイルが一致し、例外・コンソールエラー・通信失敗は0。公開版には同じ検査を通常のURLで行う。公開後の結果と対象コミットは `git show --no-patch v0.5.1` で参照できる。以後の公開版は変更され得るので、当時の版を確認する場合はタグの作業ツリーを使う。

```powershell
New-FinnVerificationArea
python -B tools/release54.py
$site = 'https://shioa2006-game.github.io/FINN_THE_WORD_MAGE/'
New-FinnVerificationArea
python -B tools/release54.py --url $site
New-FinnVerificationArea
python -B tools/logic54.py --url $site
New-FinnVerificationArea
python -B tools/winter53.py --url $site --size 1024x768 --full --alt
```

## 次工程への申し送り

この版では再設計に着手していない。以下は統合前からの課題または人間・実機での確認事項。

- 戦闘で鎮静の知らせが結果より一語早く見える場合がある。同じ文で先に付ける予定の字は「写す字」の候補にまだ並ばない。詠唱前の訳は命令を読み上げるため、たとえば「ろうそくのイグを、ぬらして」では対象と文字が紛らわしい。火が消えて写せなかったことは詠唱後の反応で伝える。
- 冬至の夕方（`j1`・`j1b`）に塔から外へ出た時の絵は昼のまま。夜の範囲変更は開放場所にも関わる。D-1 の既定を維持した。
- かくれんぼの子を全員表示すると、周囲の物と一部が重なる。位置データの再設計時は、描画側の元座標に限った補正と二重に動かさないこと。
- 目盛りの読み取りやすさ、鏡の三人目の視認性、「全文」に気づけるか、実機 Safari での多対象魔法・端末回転・ファイル復元・OS による中断は人の確認が必要。GPU 無効での遅延と、背景画像の取得失敗時に原画を描く負荷も残る。
