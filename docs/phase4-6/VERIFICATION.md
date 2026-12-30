# Phase 4.6　検証記録

[容量調査](README.md) ・ [検査の実行環境](OPERATIONS.md)

基準は `476978c` の Windows 作業場所。検証専用の一時領域に `TEMP`・`TMP`・`TMPDIR` を設定した。通し・自由探索・寸法検査の間だけ同じテスト記録を使用し、デモ検査と画素検査は別領域。プレイヤーのプロファイル、既存のセーブ、並行作業者の記録は使っていない。

## 本編と回帰検査

| 検査 | 結果 |
|---|---|
| `python -B tools/play.py main` | 新規開始から標準ルートで第一章終了。既定の40倍速、終端 zz、誤り0。 |
| `python -B tools/free.py` | 終了記録から再開。15語、白12、影6、依頼9件完了、図鑑14種を確認。森の戦闘で自動操作の「該当なし」が一度出たが、戦闘・その後の進行と保存まで完了。 |
| `python -B tools/viewport.py <専用出力先> --only 844x390 1280x720` | 844×390 タッチ、1280×720 マウスの両方で合格。教室の人物・魔法、中庭の噴水とポップアップ、森の戦闘を撮影画像で確認。 |
| `node tools/rules_test.cjs` | 404,409件成功、失敗0 |
| `node tools/script_check.cjs` | 497行、表情19・命令30・曲17を照合 |
| `node tools/battle_test.cjs` ・ `node tools/attack_test.cjs` | 25件・2,029件成功、失敗0 |
| `node tools/story/test.cjs` ・ `node tools/story/ch01.cjs` ・ `node tools/story.cjs --check` | 台本、分岐、第一章の整合、35進行ID・2,407レコードの資料一致 |

ゲームのソース・読み込む画像・保存処理・戦闘値・比較室に差分なし。現行の自動セーブからの再開を確認した。旧版の全セーブや全別解の総当たり、実機での確認は対象外。

## 本編・デモと参照

- [起動検査](../../tools/pages_check.py) を `python -B tools/pages_check.py` で実行。Windows Edge 159.0.4402.78、1366×768。配信のパスを Pages とそろえ、入口応答、タイトル、Canvas の色分布、比較用 iframe、通信失敗、HTTP エラー、ページ例外、コンソールエラーを確認した。
- 初回は同時アクセスでローカル検査サーバーが一部接続を拒否し5入口で失敗。テスト側の待ち行列を128にして HTTP/1.1 の接続を再利用した。再検査は本編と20研究室すべて合格。1,569応答、404・通信失敗・JS例外・コンソールエラー0。本編・研究室への修正なし。
- [静的参照検査](../../tools/links46.py) は `python -B -X utf8 tools/links46.py --unlinked`。インデックスのパスと実ファイルを照合するため新規資料をステージ後に実施。HTML、Markdown の相対参照と資料内 ID、CSS、JS、Python の参照、動的な人物 ID、描画用 manifest の原本16件と画像100件を検査。任意の実行式、外部サイトの全リンク、すべての操作状態は網羅しない。
- 静的検査は要確認0件。初回の資料確定時に Markdown 7,292件、資料内 ID・行範囲3,914件、HTML 1,459件などを照合。除外先への参照4件は対象外。
- 画像・動画971点のうち946点に個別の直接参照。残る25点も [魔法の比較図](../../lab/magic-polish-phase4-3/tools/sheet.py) 5点、[物の比較 G](../../lab/object-art-phase3-0-g/tools/capture.py) 5点、[同 H](../../lab/object-art-phase3-0-h/tools/capture.py) 11点、[描画方式比較](../../lab/object-render-bench/tools/capture.py) 4点の生成元を確認。全点維持した。
- 並行作業中の戦闘調整室は検査からも除外。公開後は `python -B tools/pages_check.py --public` と、対象コミットの Pages 成功・新設資料の取得で確認する。検査対象一覧は `--list`。

## 公開版での追加確認

最初の整理コミット `edd2cc5` の [Pages #47](https://github.com/shioa2006-game/FINN_THE_WORD_MAGE/actions/runs/52665911834) は成功。本編 HTML、舞台描画 JS、容量ツール、概要と検証記録の5件が配信元の Git と一致。追跡ファイルは1,913件 330,476,283 B（+103,353 B）、Pages の圧縮アーティファクトは311,726,618 B（+17,788 B）。運用資料とツールの追加による増分を含み、ローカル整理による公開ファイル削除は0件。

本編と20研究室が描画された一方、公開時のみコンソールに404が1件出た。Edge のネットワーク記録でホスト直下の `/favicon.ico` が発生元と確認。通常のページ応答だけを数えると見落とす。アイコン指定がない Phase 4.2 と魔法研究室の入口に、他の研究室と同じ既存の `../character-art/crest.svg` を設定した。検査側もコンソールエラーに発生 URL を添える。ルートの別サイト、公開設定、ゲームやデモの描画コード、比較用データには変更なし。

修正後に本編と該当2研究室をローカルで再確認。403件の応答で404・エラー0件。静的検査は HTML 1,461件を含めて要確認0件。

## 既存の描画検査の差

`lab/object-render-bench/` で `python -B tools/check.py image` を実行。**8/9 合格、原本の指紋照合のみ不一致**。WebP 100枚の有無・容量、必要な193点、寸法・原点、画素（平均差の最大0.0401）、解像度、背景18枚（平均差の最大0.0448）、画面エラーはすべて合格。

[manifest](../../lab/object-render-bench/image/manifest.js) と同じ方法で `git show` の内容を改行正規化し SHA-1 の先頭12桁を比較。移植時 `bbfdce4` では16件一致、整理開始時 `476978c` と整理後はいずれも同じ4件が以下の差。履歴上のコード変更に対して研究室の登録値が古い。今回の容量整理では原本・基準・画像とも維持した。

| ファイル | 登録値 | 整理前・整理後 |
|---|---|---|
| js/pen.js | 40d20664f9d1 | 88aad7a2c62b |
| js/props.js | 56124213a252 | 9c8603a215ec |
| js/things.js | 8d87cc394a50 | ad37b2c8af51 |
| js/scenes/outdoor.js | 770e68c05b0d | 3b64408c7f14 |

## 再計測

[容量調査ツール](../../tools/storage.py) は削除や書き込みをしない。Git の親作業場所を集計する。ファイルの合計はハードリンクの実ブロック共有などを補正しない。リンク先やジャンクションには入らない。計測中に移動・消滅したファイル等は「未集計」を確認する。

```powershell
python -B -X utf8 tools/storage.py
python -B -X utf8 tools/storage.py --duplicates --json
git count-objects -v
git worktree list
```

`--duplicates` は同容量の画像・動画・主要コードを対象にする。成果物の判断には依存先、作成者、再現手順、保管先の確認が別途必要。詳細出力はローカルパスを含むためそのまま公開しない。
