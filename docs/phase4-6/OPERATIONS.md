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
3. 本編、デモ、資料、検証スクリプト、マニフェストの参照を確認する。動的に組み立てるパスと次工程の入力も調べる。保管する図版と再現手順を確認してから、削除候補を一覧にして絶対パスを照合し、自分の実行先の中にある確認済みファイルだけを個別に削除する。`tmp/` 全体、登録済み作業ツリー、`.git/` は一括整理しない。
4. 容量を再計測し、必要な起動・リンク・再現検査を行う。整理前後の件数、容量、保留理由を検証記録に残す。作業開始時と差分を比較し、担当のパスだけを指定してステージする。新しい生成物は既定で一時領域へ出し、選別後の資料をコミットする。
