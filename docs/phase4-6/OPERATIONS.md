# 検証出力の管理手順

[共通開発ガイド](../../AGENTS.md) ・ [Claude 向け案内](../../CLAUDE.md) ・ [除外設定](../../.gitignore)

## 検証を始める

1. ルートで `git status --short --branch`、`git diff --stat`、`git diff --cached --stat`、`git worktree list` を確認する。担当、対象コミット、検証目的を記録する。
2. 実行ごとに `tmp/<工程>/<担当>-<実行ID>/` を作る。複数人、再試行、並行するテストには別のIDを使う。画像、動画、ログ、計測の中間出力もここに分ける。ブラウザは検証専用の新規コンテキストを使う。
3. 一時領域を読むツールの起動前に、同じプロセス内で環境変数を設定する。通しプレイの途中記録を使う一連の検査は同じ領域で順番に実行する。

以下はリポジトリ直下の PowerShell で、標準ルートと自由探索を実行してから画面を撮る例。Python、Playwright、Edge を使う。担当名と工程名は実行ごとに合わせる。

```powershell
$runId = [guid]::NewGuid().ToString('N').Substring(0, 12)
$run = (New-Item -ItemType Directory -Path "tmp/phase4-6/astra-$runId" -ErrorAction Stop).FullName
$oldTemp, $oldTmp, $oldTmpDir = $env:TEMP, $env:TMP, $env:TMPDIR
try {
    $env:TEMP = $env:TMP = $env:TMPDIR = $run
    python -B -c "import pathlib,sys,tempfile; sys.exit(not pathlib.Path(tempfile.gettempdir()).samefile(sys.argv[1]))" $run
    if ($LASTEXITCODE) { throw '一時領域を分離できません' }
    python -B tools/play.py main
    if ($LASTEXITCODE) { throw '標準ルートの実行に失敗' }
    python -B tools/free.py
    if ($LASTEXITCODE) { throw '自由探索の実行に失敗' }
    python -B tools/viewport.py (Join-Path $run 'screens')
    if ($LASTEXITCODE) { throw '画面検証の実行に失敗' }
} finally {
    $env:TEMP, $env:TMP, $env:TMPDIR = $oldTemp, $oldTmp, $oldTmpDir
    Write-Output $run
}
```

[play.py](../../tools/play.py) は `beyond9_ck` に途中記録と `main_end.json` を作り、[free.py](../../tools/free.py) はそこから再開して `main_free.json` を作る。[viewport.py](../../tools/viewport.py) は両方の結果を使う。終了コードに加え、標準の最終ステップ、自由探索の集計、例外や失敗表示も確認する。

**固定出力先に注意。** [ui_check.py](../../tools/ui_check.py) の `--shots` は `tmp/ui4/`、[route4.py](../../tools/route4.py) は環境変数も含めて `tmp/route4/` を使う。引数で出力先を選べない検査は競合のない専用作業ツリーで実行するか、所有者と使用状況を確認して直列に実行する。新しいツールには出力先の引数を用意し、資料の更新は明示操作に分ける。

## 撮影後に選別する

撮影枚数・解像度・検証条件は制限しない。検証後に用途ごとに選ぶ。

| 用途 | 残し方 |
|---|---|
| 完成画面・不具合・採否の根拠 | 同条件の前後、端末差が分かる例、動作の要所を選ぶ。動きでしか判別できない場合は必要区間の動画も残す。閲覧用の図版は文字と細部を確認して WebP 化や縮小を検討する。 |
| 原画・将来素材・画素比較の基準・実行用素材 | 元の形式、解像度、パスを維持する。同じ内容に見える場合も利用先を確認する。 |
| 測定・再現に必要な記録 | 担当の `docs/` または研究室の既存構成に従い、集計、条件、元コミット、手順、判断に必要な生データ、未確認点を残す。機密・個人情報・セーブを公開しない。 |
| 連写の残り・試行途中の画像・ログ・再生成可能な作業コピー | 代表例を確保し、再現に不要と確認できた自分の出力だけを整理対象にする。 |

## 終了時の確認

1. `python -B tools/storage.py` で容量を確認する。実行中のプロセスを確認し、自分の検証が終わるまでその出力を保持する。
2. `git worktree list` と `git ls-files` を照合し、保存対象、他者の作業、追跡ファイル、未追跡の原本、セーブ、個人設定、リンクやジャンクションを除く。Git の除外設定だけで削除可否を決めない。判断できないものは理由を添えて保留する。
3. 本編、デモ、資料、検証スクリプト、マニフェストの参照を確認する。動的に組み立てるパスと次工程の入力も調べる。保管する図版と再現手順を確認してから、削除候補を一覧にして絶対パスを照合し、自分の実行先の中にある確認済みファイルだけを個別に削除する。`tmp/` 全体や `.git/` は一括整理しない。登録済みの作業ツリーは、下の[後片づけの手順](#cleanup)で1つずつ解除する。
4. 容量を再計測し、必要な起動・リンク・再現検査を行う。整理前後の件数、容量、保留理由を検証記録に残す。作業開始時と差分を比較し、担当のパスだけを指定してステージする。新しい生成物は既定で一時領域へ出し、選別後の資料をコミットする。

<a id="cleanup"></a>
## 保管場所と後片づけ（Opus・Astra を含むすべての制作AI共通）

作業ツリーは1つで本編と資料の複製を約370 MB 持つ。工程ごとに残すと、すぐに数 GB になる。作った担当が、次の時点で片づける。

### 保管場所

| 場所 | 置くもの |
|---|---|
| `lab/` | 再利用する制作環境 |
| `docs/` | 正式な設計資料・検証報告 |
| `story/` | ストーリー・設定・決定事項 |
| `tmp/` | 作業ツリー・一時ファイル・検証出力 |
| `FINN_THE_WORD_MAGE_QA` | 全編プレイ動画など大型検証資料の一時保管。リポジトリの隣にあり Git 管理外。役目を終えたら消す |

### 各工程の作業完了時

1. 不要な検証出力と一時ファイルを消す。正式な報告が `docs/` にあり、再生成できる画面撮影・動画・ログ・ブラウザの一時データは残さない。
2. 本人確認や後工程に必要な資料は、確認が終わるまで残す。何を待っているかを完了報告に書く。
3. 継続して使う検証入力や原本は `tmp/` に放置しない。共有するものは `lab/` か `docs/` へ、大型のものや Git に入れない報告の原文は `FINN_THE_WORD_MAGE_QA` へ移す。

### main への正式統合・公開後

**次の5つまでを、正式統合・公開の工程の完了条件とする。** 対象は自分が担当した工程のものだけ。

1. GitHub への反映と、未統合の変更がないことを確認する。`git status` には除外ファイルが出ないので、作業ツリーの中の `tmp/` も見て、残す資料を先に移す。

   ```powershell
   git fetch origin
   git -C tmp/<工程>/<作業ツリー> status --short
   git log --oneline origin/main..<ブランチ>
   git ls-files --others --ignored --exclude-standard --directory
   ```

   2行目と3行目の出力が空なら、未コミット・未統合の変更はない。4行目は作業ツリーの中で実行する。
2. 完了した作業ツリーを `git worktree remove tmp/<工程>/<作業ツリー>` で解除する。エクスプローラーや `Remove-Item` で消さない（Git に登録が残る）。断られたら `--force` を付けず、理由を調べる。
3. 統合済みのブランチを整理する。ローカルは `git branch -d <ブランチ>`（`-D` は使わない）、リモートは `git push origin --delete <ブランチ>`。main と、他の担当が使っているブランチは消さない。
4. その工程の一時ファイルを消す。フォルダを丸ごと消す前に、ほかの担当の出力や使用中のサーバー・ブラウザがないか確かめる。
5. `git worktree list` と `python -B tools/storage.py` で、残る作業ツリーと容量を確認し、完了報告に書く。

並行作業中の他のAIの作業環境には触れない。終わったように見えても、担当か制作責任者に確かめる。判断できないものは消さず、理由を添えて残課題にする。

### `tmp/` に例外として残しているもの

パスが研究室のツールに書かれている入力。消すと比較図や検査を同じ形で作れない。ツールの入力先を直すときに `lab/` などへ移す。

| 対象 | 使う処理 |
|---|---|
| `tmp/magic-lab/reach.json` | 組み合わせ検査の入力。`lab/magic-polish-phase4-3/tools/reach.mjs` で作り直せる |
| `tmp/phase211-academy/`・`phase211-animals/`・`phase211-family/` | 作画途中の見本。`lab/character-motion-phase2-11/tools/capture.py --drafts` が読む |
| `tmp/ur_class_first.png`・`tmp/inside/library0.png` | 改善前の背景。`lab/background-interior-phase3-2/tools/capture.py` が読む |

`tools/bubblesBattle58.py --before` は `tmp/phase5-8-b/main-baseline/v062/` に v0.6.2（`ecfeb1fa`）の展開が要る。使うときに `git archive` で作り、終えたら消す。
