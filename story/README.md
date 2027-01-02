# 『言葉の魔法使いフィン』ストーリー制作資料

**第二章の入口**　[24場面と進行条件](chapters/ch02/SCENES.md) ・ [制作責任者の決定6件](07_DECISIONS.md#winter56) ・ [章末の情報差](chapters/ch02/END_STATE.md) ・ [初版の検証](../docs/phase5-6/VERIFICATION.md) ・ [体験の改善 Phase 5.11-B](../docs/phase5-11-b/README.md) ・ [序盤の改善 Phase 5.12-A-2](../docs/phase5-12-a2/README.md) ・ [窓辺のランタン Phase 5.12-A-3](../docs/phase5-12-a3/README.md) ・ [v0.6.2 の改善と再検証](../docs/phase5-8/README.md)。以下、旧工程の記録と区別して使う。

> **制作担当向け。各章の結末・攻略・未公開の原案を扱う。** ゲームの入口や一般向け README には転載しない。リポジトリと同じ公開範囲なので、外部に出せない情報は置かない。

実装された出来事を調べる入口は [第1章](chapters/ch01/README.md)。台詞を探すときは [本筋](chapters/ch01/SCRIPT.md)・[寄り道](chapters/ch01/OPTIONAL.md)・[反応](chapters/ch01/REACTIONS.md) を使う。続きを構想する前には [章末の情報差](chapters/ch01/END_STATE.md) と [照合記録](reviews/CH01.md) を先に読む。

[Phase 5.0-A-2 の修正・確認結果](chapters/ch01/VERIFICATION.md#a2)を反映。Phase 5.0-A 初版の基準は [4850ce5](https://github.com/shioa2006-game/FINN_THE_WORD_MAGE/commit/4850ce5240d1cd0dcafe0eb8284958621f1d5362)（v0.3.1、Phase 4.5-B 反映後）。[検証範囲と数え方](chapters/ch01/VERIFICATION.md) も参照。第1章の手書き部分は実装を読んだ AI の整理。長編設定の正式決定には根拠が必要。

## 資料の使い分け

| 参照先 | 管理する内容 | 参照単位 |
|---|---|---|
| [01 全体構想](01_MASTER_PLAN.md) | 主題、各章の役割、結末の候補と採否 | PLAN |
| [02 世界](02_WORLD.md) | 歴史・地理・学院・制度、作中での呼び方 | WORLD |
| [03 魔法](03_MAGIC.md) | ウル語、法則、限界、実装と設定の差 | MAGIC |
| [04 年表](04_TIMELINE.md) | 発生、人物が知る時点、プレイヤーに見せる時点 | TIME |
| [05 伏線](05_FORESHADOWING.md) | 提示と回収、必須情報と任意情報、保留中の謎 | THREAD |
| [06 執筆指針](06_WRITING_GUIDE.md) | 口調、地の文、演出、表記、既存の声との照合 | STYLE |
| [07 決定記録](07_DECISIONS.md) | 誰が何を採用・変更・廃止したか、理由と影響 | DEC |
| [08 地図](08_MAP_DESIGN.md) | 世界地図・地域地図・探索場所・季節の景観、地図の伏線と制作規模 | MAP |
| [09 章のつながり](09_CHAPTER_FLOW.md) | 章末から次の章へ、セーブ、全章で共有する図鑑、季節のつなぎ、実装の注意と検証項目 | FLOW |
| [人物索引](characters/README.md) ・ [設定ひな形](characters/TEMPLATE.md) | 話者・対象ID、見た目、呼称、性格、関係、秘密、章別の知識 | 人物ID |
| [第1章の資料](chapters/ch01/README.md) | 進行、原文、条件分岐、章末の状態 | 章ID＋進行ID、レコードID |
| [第2章の設計と原文](chapters/ch02/README.md) | 進行、場所、魔法、戦闘、寄り道、素材、引きつぎ、完成した台本（v0.5.0 で統合） | 進行ID、レコードID |
| [原案の見直し](reviews/PLAN.md) | 長編原案と第1章の食い違い、直しかたの提案 | PLAN-R番号 |
| [レビューの手順](reviews/README.md) | 根拠の差、矛盾、謎や伏線の保留、対応候補 | CH01-R番号 |

## 何を根拠にするか

- 現在の体験は本編ソースとその実行結果を優先する。[ゲーム設計](../GAME_DESIGN.md)・[攻略と核心](../NETABARE.md) と異なるときは双方の版と条件を記録する。[FUTURE_PLAN.md](../FUTURE_PLAN.md) は原作者の長編原案として維持する。
- 各記述には **実装済み／正式決定／原案／提案／未設定／廃止** のいずれかと、根拠・時点を付ける。意味と変更方法は [07](07_DECISIONS.md)。根拠をまだ調べられていない場合は調査欄を「未確認」とする。
- 作者が知る真相、人物が知り得た内容、プレイヤーに開示した内容、AI の解釈を別欄にする。人物の発言はその人物の証言として記録し、伝聞・嘘・推測の可能性を残す。内心がプレイヤーに見えても、そばにいた全員が聞いたことにはしない。任意会話を読まずに進んだ場合も確認する。
- 引用は章・シーン・資料名・レコードIDと条件を組にする。例は [第1章 v1 のフィン](chapters/ch01/SCRIPT.md#ch01-00013)。ID のリンクからソース行へ戻れる。判断を残す場合は基準コミットも併記し、過去の内容は Git でたどる。

## 執筆から更新まで

1. **新章の前**　直前の章末、未回収の伏線、人物別の知識と口調、レビュー未解決分、正式決定を確認。長編原案と照らし、必須の事実、特定経路だけの事実、作者だけが持つ答えを分ける。
2. **設計・執筆**　着手の決まった章の `chapters/chNN/` に索引と SCENES、END_STATE を作る。時刻・人物・発生条件・目的・操作・結果・入手・次の場面を進行ID別に記す。未実装の草稿は別ファイルに置き、区分を明記。人物資料には代表的な原文へのリンクと相手別の呼称を残す。
   - **演出方法の判断**　ストーリーラインの確定後、場面を設計するときに[演出とムービーの使用原則](../GAME_DESIGN.md#staging)を読み、場面ごとに演出方法と必要性を決める。専用の演出を使う場面は SCENES に方法・目的・採用理由を書く。実装からムービーの採用までの順は[章の制作工程](../GAME_DESIGN.md#production-flow)に従う。
3. **実装後**　下記の手順で差分を読み、再抽出。条件式だけの変更、登場場所、話者・表情、取得品、読解・任意依頼・戦闘の順序も点検する。手書きの章別資料、人物、時系列、魔法・世界設定、伏線に変更を反映し、各資料の基準版を記す。
4. **章間照合**　前章末の各人物の所在・関係・知識・習得語・任意所持品と、新章最初にそれを使う場面を突き合わせる。最短、別解、任意を経た場合を分ける。知らないはずの固有名、時間の逆転、回収前の断定、以前に解決できた手段の見落としを点検する。
5. **設定変更**　相違はレビューに根拠と影響、修正候補を置く。採用者と理由が確認できたら DEC を起こし、廃止前の項目から後継へリンクする。担当者の案、テスターの観察、人間の採用判断を分ける。旧版の本文や未回収の問いを黙って消さない。

## 検索・再生成

Node.js 22 以降を想定。検証環境は Node.js 24。リポジトリ直下で実行する。[開発ツール](../tools/story.cjs) の依存は開発用ディレクトリ内だけに入り、本編の読み込みには関係しない。

```sh
npm ci --prefix tools/story --ignore-scripts --no-audit --no-fund
node tools/story.cjs --find ニルス
node tools/story.cjs --find ch01-00013
node tools/story.cjs --chapter ch01 --diff
node tools/story.cjs --write
node tools/story.cjs --check
node tools/story/test.cjs
node tools/story/ch01.cjs
node tools/script_check.cjs
git diff -- story
```

- `--find` は現在のソースから、発話・話者名・ID・表情・条件・ファイル等を部分一致で探す。未生成の追加分の番号は保存まで仮。依存導入前でも `git grep -n -F "モルテン" -- story/chapters/ch01` で保存版を探せる。
- `--check`（既定）と `--diff` は読み取り専用。差分ありなら終了値1。後者は追加・変更前後・削除と順序変更、行移動の件数を出す。失敗時は解析エラーも確認する。差分が点検表だけなら抽出外の制御・数値・コメント変更もあり得るので元の diff を確認する。
- `--write` は SCRIPT、OPTIONAL、REACTIONS の `story:auto:start` から `story:auto:end` までと、[台帳](chapters/ch01/generated/lines.jsonl)・[点検表](chapters/ch01/generated/REVIEW.md) を再生成する。マーカーを残し、注記は境界外か別の手動資料へ。欠損・重複した境界では停止する。台帳冒頭は章IDと次の番号、以降は1行1レコード。台帳を消しての採番や番号の再利用を避ける。
- [ID の照合](../tools/story/catalog.cjs) は出典行を除く一致を優先し、次に場面・役割・話者・本文・条件などで一意に対応するものを探す。対応不明は追加・削除として残る。同文反復の順序や同一場面で削除と追加を同時に行う場合は機械判定を確認し、変更された引用先も検索して更新する。手書きの引用の意味までは機械で検査できない。
- [構文解析](../tools/story/source.cjs) → [第1章の分類](../tools/story/extract.cjs) → 台帳照合 → [表示](../tools/story/render.cjs) を分離。章を増やすときは対象ファイル、対象ステップと共通辞書の収録範囲、外部関数の呼び出し位置を明記した章別の抽出処理を CLI の chapters に登録し、3資料に生成境界を一組ずつ置く。共通ソースへ追加した章が旧章にも混ざらないよう、双方の対象 ID をテストする。新しく台詞を持つファイルや呼び出し方法は検出範囲にも加える。
- 更新後は [検証手順](chapters/ch01/VERIFICATION.md) で代表的な原文と分岐を確認し、手動資料と生成差分を一緒にレビューする。並行編集があるときは先にソースの基準をそろえ、同じ旧台帳から再生成する。

## いまの状況と、第2章への引き継ぎ

Phase 5.0-B（2026-12-30）で 01〜07 と人物の資料、5.0-B-2 で [08 地図](08_MAP_DESIGN.md)、5.0-C で [第2章の詳細設計](chapters/ch02/README.md) を書き、5.0-C-2 で不整合を直して、設計の十一件を正式決定にした。5.0-C-3 で、全七章に共通の [09 章のつながりとセーブ](09_CHAPTER_FLOW.md)を足し、5.0-C-4 で残る四件も決まった。**第2章の実装の前の設計は、ここでひと区切り。**Phase 5.3-A-1（2026-12-31）で、[台本・データ・環境オブジェクト](../lab/content-phase5-3-a1/README.md)がそろった。[Phase 5.3-B](../docs/phase5-3-b/README.md) で本編に統合した。 第三章より後は、[決まったこと](07_DECISIONS.md#adopted)を除いて原案か提案。

1. はじめて読む人は、[全体構想](01_MASTER_PLAN.md) → [決まったこと](07_DECISIONS.md#adopted) → [第2章の入口](chapters/ch02/README.md) の順に読む。
2. 第2章は[改訂の決定](07_DECISIONS.md#winter56)を優先する。統合の前に判断を待つものは、いまはない。直すときは制作室の `data/` を直し、`node lab/content-phase5-3-a1/tools/story.cjs --write` で原文を作りなおす。新しく決まったことは 07 に決定者と日付を書き、関係する資料の【提】を【決】へ変える。
3. 台本は、[場面](chapters/ch02/SCENES.md)の目的と判定を確認し、[執筆ガイド](06_WRITING_GUIDE.md)と、登場する人物の[個別資料](characters/README.md)を読んで書く。第2章の原文は [SCRIPT](chapters/ch02/SCRIPT.md)・[OPTIONAL](chapters/ch02/OPTIONAL.md)・[REACTIONS](chapters/ch02/REACTIONS.md)。
4. [第二章の本編接続](../docs/phase5-6/README.md)、[保存を含む検証](../docs/phase5-6/VERIFICATION.md)を参照。制作室の原文を直したら本編でも通して確かめる。
5. 第1章の小さな点（R15〜R19）と、未修正の不具合（R21・R22）は、[照合記録](reviews/CH01.md)で追う。
