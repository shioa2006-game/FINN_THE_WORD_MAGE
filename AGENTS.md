# 『言葉の魔法使いフィン』開発ガイド

ONE PROMPT WORLDS Beyond9。Claude Opus 5.6 が制作した `game62` を原作に、長編の魔法言語アドベンチャーRPGを育てる。独立時の本編は **v0.1.0 第一章「塔は六つ、影は七つ」**。やりとりは日本語で行い、資料、コメント、コミットメッセージも原則日本語で書く。

## 作業を始めるとき

1. [README](README.md) で現在地を、[研究室の一覧](lab/README.md) で対象の研究室を確認する。[移行記録](MIGRATION_REPORT.md) は独立時点の記録。旧 `ONE_PROMPT_WORLDS` の原作、`beyond9`、ギャラリー、公開設定には手を加えない。
2. `git status --short --branch` と `git log -3 --oneline` で差分と直近の変更を確認する。依頼の範囲・停止点と担当ファイルを共有し、他の人やAIの作業を上書きしたり、まとめて戻したりしない。
3. 主な分担は GPT-6.3 Astra が人物・背景・本編統合、Claude Opus 5.6 が原作・物語・環境オブジェクト。ChatGPT の提案、Dots のテストや観察、人間の採用判断を区別して記録する。共通の描画関数、座標、ID、読み込み順を変える前に、参照元と並行作業への影響を確認する。

## 物語・設定を扱うとき

[ストーリー資料の入口](story/README.md) を読み、前章の進行・終了時点・任意情報と人物ごとの知識を照合する。原案、正式決定、実装、解釈を区別し、採否は決定記録へ、矛盾の候補はレビューへ残す。台詞や条件を変えたら `node tools/story.cjs --diff` で確認し、手順に従って再生成・手書き資料の更新・照合を行う。結末や攻略は専用資料内に留める。場面を足すときは、ひとりでに始まる雑談を待たせるか、描写に合わせて自動で移すかを[雑談と場面転換の原則](GAME_DESIGN.md#雑談と場面転換の原則全章共通)で決める。

**新しい章のストーリーラインが確定し、場面設計や実装に着手するときは、[演出とムービーの使用原則](GAME_DESIGN.md#staging)と[章の制作工程](GAME_DESIGN.md#production-flow)を必ず読む。** 演出方法の判断は章の `SCENES.md` に残す。既存の章に演出やムービーを足すときも同じ原則に従う。

## 本編と研究室

- 本編はルートの `index.html`、`css/`、`js/` から動く静的ゲーム。サイト内の参照は大文字・小文字をそろえた相対パスにする。公開先は `/FINN_THE_WORD_MAGE/` 配下。
- [ゲーム設計](GAME_DESIGN.md) を基準に、見比べて字の意味を推理し、同じ言葉を対象の条件にも命令にも使える遊びを守る。探索と戦闘に共通の法則を使い、関門では魔法をかけた結果の世界の状態を見る。
- `lab/` は本編とは別に起動する比較・試作の場。研究室から本編や他の研究室のコードを参照する。対象の `index.html` と README を読み、共通部分を変更したら利用側も試す。デモから本編の進行や保存を操作しない。
- [第二章以降の構想](FUTURE_PLAN.md)、研究室の新規人物案や[動作の接続案](lab/character-motion-phase2-10/INTEGRATION_GUIDE.md) は検討用。量産・本編統合や本編バージョンの変更は、依頼された範囲で行う。

## 作画と描画方式

絵の原本は Canvas 2D の描画コード。画像生成や提供原画を使う場合は、比率・配色・質感の検討と比較に使う。人物の輪郭や陰影、関節や持ち物をコードで組み立て、原画の切り抜きや自動変換に頼らずに動かせるようにする。

| 対象 | 基準と確認箇所 |
|---|---|
| [現行本編](ART_DIRECTION.md) | 1600×900 の論理座標、生徒は髪込みで約2頭身。背景の明暗と輪郭を調整し、選べる物、文字、人物の目が小画面でも読めるかを見る。 |
| [制服の三人](lab/character-art-phase2/CHARACTER_ART_GUIDE.md)・[人物図録](lab/character-art-phase2-7/CHARACTER_ART_GUIDE.md) | 刷新案の生徒は帽子と跳ね毛を除いて約4.5頭身が目安。制服、足裏、目線を基準に並べ、年齢や体格の違い、手と道具の接触を探索と会話の両方で確認する。 |
| [生き物](lab/creature-art-phase2-8/CREATURE_ART_GUIDE.md)・[動作](lab/character-motion-phase2-10/CHARACTER_MOTION_GUIDE.md) | 種類ごとの骨格、接地、装備の支点を照合し、動作の前後や左右反転でも確かめる。 |
| [環境オブジェクト](lab/object-art/OBJECT_ART_GUIDE.md) | [配置倍率の決定（第11節）](lab/object-art/INTEGRATION_GUIDE.md) では街灯・井戸・道しるべ・荷車の配置倍率を現行の1.34倍、小物は等倍とした。独立時の本編には未反映。 |

**第一章の量産で採用する描画方式** は [Phase 3.0-C の手引き第1節](lab/object-render-bench/PRODUCTION_GUIDE.md) に従う。場面に必要な絵を実行時に少しずつ作り、場面単位でキャッシュする（B′）。静止背景は3層にまとめる。生成が重い層だけ事前に画像化し、読み込み時に表示寸法に縮める（C′）。個々の層への割り振り、画質、選択判定の変更は検討中。

## 保存と動作確認

[章ごとのセーブの仕様](docs/phase5-9/README.md)に従い、記録は `opw.beyond9.finn.ch1`〜`ch7`・各 `.bak`・`col`・`last` に置き、[js/storage.js](js/storage.js) だけが読み書きする。`HV.SAVE_KEY` の `opw.beyond9.finn.v1` と、v0.6.3 までの `set`・`a.*`・`b.*` は取込専用で、書き換えも削除もしない。既存の `v: 1` の記録と設定 `opw.beyond9.finn.opt` を読めるように保つ。保存に触れる時は `node tools/storage51.cjs`、`python -B tools/save51.py`、`python -B tools/backup51.py`、`python -B tools/recovery51.py`、`python -B tools/save59.py`、`python -B tools/ch53save.py` と旧3版の固定資料を使う `python -B tools/saves41.py` も実行する。新旧の Pages は同一オリジンで、同じブラウザプロファイルの localStorage を共有し得る。テストには専用のブラウザ環境とテストデータを使い、プレイヤーの記録には触れない。

変更に応じて次から選ぶ。コマンドは特記がなければリポジトリのルートで実行する。

| 目的 | 手順 |
|---|---|
| ローカル配信 | `python -m http.server 8000 --bind 127.0.0.1` で配信し、[本編](http://127.0.0.1:8000/) や `lab/<研究室名>/` を開く。コンソールと通信失敗も確認する。 |
| 法則・台本 | `node tools/rules_test.cjs` と `node tools/script_check.cjs` |
| 戦闘の規則 | `node tools/battle_test.cjs` と `node tools/attack_test.cjs`（敵の攻撃力の補正は1回だけ）。予告の表示に触れたら `python -B tools/forecast.py`。数字を変えたら `node lab/battle-balance-phase4-5/tools/parity.cjs 20 main` |
| 第一章・クリア後 | Python、Playwright、Edge で `python -B tools/play.py main`、続いて `python -B tools/free.py`。一時フォルダの `beyond9_ck` を共有するので、並行実行時は一時フォルダを分ける。保存に触れたら、途中・クリア後の再開と設定の復元も試す。 |
| 絵・動作 | 変更前後を同じ時刻・画角・画面寸法で比較する。研究室別の手順は各 README を参照。描画方式の比較室では `lab/object-render-bench/` に移り `python -B tools/check.py image` で原本と WebP の対応を調べる（Playwright、Edge、Pillow 使用）。 |

[本編の検証記録](VERIFICATION.md) や各研究室の検証記録には条件、手順、結果、未確認点を残す。実機と画面サイズの模擬、実測と推定を分け、過去の検証条件を残す。攻略や結末は専用資料に置き、トップページ、README、更新履歴に転載しない。

## 一時出力と容量管理

- [検証出力の管理手順](docs/phase4-6/OPERATIONS.md) に従い、`tmp/<工程>/<担当>-<実行ID>/` を新設する。検証プロセスの `TEMP`・`TMP`・`TMPDIR` をその絶対パスにそろえ、`beyond9_ck` は同じ検証の連続工程だけで共有する。固定出力先のツールは並行作業と分離する。
- 撮影枚数や検証条件は制限しない。終了時に代表例・判断根拠・計測結果を再生成手順とともに残し、自分の再生成可能な中間出力だけを整理する。原画、基準画像、セーブ、設定、使用中・未統合の worktree、他者のファイル、用途不明のものは保護する。容量は `python -B tools/storage.py` で確認する。

### 保管場所と後片づけ（すべての制作AI共通）

| 場所 | 置くもの |
|---|---|
| `lab/` | 再利用する制作環境 |
| `docs/` | 正式な設計資料・検証報告 |
| `story/` | ストーリー・設定・決定事項 |
| `tmp/` | 作業ツリー・一時ファイル・検証出力。用が済んだら消す前提の場所 |
| `FINN_THE_WORD_MAGE_QA`（リポジトリの隣、Git 管理外） | 全編プレイ動画など大型検証資料の一時保管 |

- **各工程の作業完了時**　不要な検証出力と一時ファイルを消す。本人確認や後工程に要る資料は、確認が済むまで残す。継続して使う検証入力や原本を `tmp/` に置いたままにしない。
- **main への正式統合・公開後**　GitHub への反映と未統合の変更がないことを確かめ、完了した作業ツリー、統合済みのローカル・リモートブランチ、その工程の一時ファイルを片づけ、残りの容量を確認する。**ここまで終えて正式統合・公開の工程を完了とする。**
- 並行作業中の他のAIの作業ツリー、ブランチ、一時ファイルには触れない。判断できないものは消さず、理由を添えて報告する。

手順は[後片づけの手順](docs/phase4-6/OPERATIONS.md#cleanup)にある。

## 変更を渡すとき

- 設計書・比較資料・実行用素材を区別する。大量の一時画像は手元に置き、残す図版を選ぶ。再生成できる資料には再現手順を添える。既存資料の削除や Pages の公開範囲変更は独断で進めない。
- 担当ファイルを指定してステージし、`git diff --cached --stat` と差分を確認する。秘密情報、依存パッケージ、キャッシュ、他の担当の作業を含めず、目的別にコミットする。
- 案内の置き場所を分け、README を膨らませない。
  - [README](README.md) は総合案内として保つ。更新するのは主に最新版、公開状況、主要リンク。版ごとの紹介文は足さない。
  - 詳細な更新履歴は [CHANGELOG](CHANGELOG.md)、個別 Phase の制作・検証記録は `docs/` や各研究室、技術検証デモの追加は [lab/README.md](lab/README.md) に書く。
- Push や GitHub の設定変更はユーザーの依頼時のみ。`git remote -v` で対象が [shioa2006-game/FINN_THE_WORD_MAGE](https://github.com/shioa2006-game/FINN_THE_WORD_MAGE) であることと対象ブランチを確認する。競合時に強制 Push で履歴を上書きしない。
