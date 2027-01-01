# v0.8.4　雑談と場面転換の正式統合（Phase 5.12-B-2）

2027-01-02。制作・検証用。**両章の攻略と結末を含む。** 基点は v0.8.3（`e1567a0`）。

[本編](https://shioa2006-game.github.io/FINN_THE_WORD_MAGE/) ・ [雑談と場面転換の原則](../../GAME_DESIGN.md#chat-flow) ・ [変更の中身と調査 Phase 5.12-B-1](../phase5-12-b1/README.md) ・ [v0.8.3 の挿絵](../phase5-13-d/README.md)

## 取り込んだもの

| 取り込み元 | 内容 | 統合時の扱い |
|---|---|---|
| `phase5-12-b1/talk-flow`（`d018941`） | 雑談の共通の入口 `H.play.chat`、段ごとの `hush`、未再生の印 `S.f.chats`、五層から西口への自動の移動 | 競合は `VERIFICATION.md` の索引だけ。両方の行を残した。`act6.js` は v0.8.3 の台詞と `hush` が両方入った |
| `phase5-5-a/redesign`（`4a4ba2f`） | [再設計案「落としものを、返す冬」](../phase5-5-a/PROPOSAL.md) | 原文のまま保管。履歴ごと統合したので、元のコミットもたどれる |
| `phase5-5-b/redesign`（`6066c7d`） | [再設計案「灯り番の休み時間」](../phase5-5-b/PROPOSAL.md) | 同上 |

- 第二章の `act1.js`〜`act6.js` は、`hush` と `goto` を除くと v0.8.3 と一字も違わない。043・087・090 を描く `ch2-art.js`・`ch2-acting.js`・`ch2-stage.js`・`illustrations.js` と `lab/cinematics/` は変更していない。
- 二つの再設計案は当時の原案。採用された内容は [統合稿 v0.3](../phase5-6/FINN_Phase5.5-E_Chapter2_Storyline_v0.3.md) と[決定記録](../../story/07_DECISIONS.md#winter56)を優先する。
- 物語資料の検査は明示したアンカーだけを認めるため、原則の見出しに `chat-flow` を付けた。統合前のブランチでは、この検査（`tools/story/test.cjs`）が DEC-173 のリンクで止まっていた。
- 制作室の識別子（`lab/cinematics/` の `?v=0.8.3`）は、中身が変わらず、並行する Phase 5.13-E の担当範囲なので据え置いた。

## 検証

Windows 11、Edge 159.0.4402.78、専用の一時領域。画面寸法とタッチは模擬。プレイヤーの記録は使っていない。

### 雑談と場面転換

| 確かめかた | 結果 |
|---|---|
| v0.8.3 で同じ記録から進める | 五層に残ったまま（進行 j2、場所 tw5）雑談が始まる。直す前の現象を再現 |
| `chat512.py` の8項目 | `reach`・`short`・`resume`・`quick`・`cut`・`pair`・`asleep`・`old` すべて合格。`old` は、上の v0.8.3 の記録を開くと西口へ移る |
| 等速・手動送りで、五層の決着から市の雑談まで進め、台詞ごとに撮影（1366×768、844×390 のタッチ） | 「走った」→ 暗転して西口 → 救出と再会 → 市で家族の会話 → 雑談、の順。どちらの寸法でも途中の割りこみ、地図を開く手間、顔や文字の欠けはなく、雑談は一度だけ |

知らせは順番に出るので、西口ですぐに救出を終えると、レベルの知らせは市に移ってから出る。経験と能力はその場で反映済み。

### 回帰

| 対象 | 結果 |
|---|---|
| 第一章 `play.py main` → `free.py` | 章末（Lv7、経験515、詠唱46回、誤り0）と自由探索（Lv9、15語、依頼9）まで完走。v0.8.2 の記録と同じ |
| 第二章の通し `winter56.py --recheck` | 1366×768・10語開始（11語、経験1542）と 1024×768・左手配置・15語開始（16語、経験1959）。段ごとに再開しながら章末まで完走。名札6枚、灯りの応答9回 |
| 第二章の分岐と再開 | `paths56`、`signals58`（西口・塔・点呼）、`side58`（自由探索・星）、`bubbles58` に合格 |
| 保存 | `storage51`・`save51`・`backup51`・`recovery51`・`save59`・`saves41`・`ch53save` に合格。章別の記録、書き出しと復元、破損と書き込み失敗、旧3版と v0.6.3 の取込を含む |
| 章の切替 `chapters51` | 合格 |
| 規則・台本・資料 | `rules_test`・`battle_test`・`attack_test`・`script_check`・`check53battle`・`story.cjs --check`・`story/test`・`story/ch01`、第二章の `check`・`build_test`・`walk_test`・`gate_test`・`copy_test`・`sides_test`・`story --check`・`catalog --check` に合格 |
| v0.8.3 の挿絵 | `stage511.py --only o4,x1b,x2` と `art58.py`（通常・短縮・演出軽減・早送り）に合格。本編の画面と制作室で3作品を見て、絵と台詞が v0.8.3 のままであることを確認 |
| ムービー制作室 | `shorts_audit`（110作品）と `studio513.py` に合格 |
| 配信 `release54.py` | 版表示 0.8.4、150ファイルの実体、第一章の開始・再読込・再開に合格 |

## 再現

`TEMP`・`TMP`・`TMPDIR` を組ごとに分ける。`$ten`・`$full` は `winter56.py` の出力先。互いに独立した組は並行して走らせてよい。

```powershell
python -B tools/winter56.py --size 1366x768 --recheck --shots                        # $ten
python -B tools/winter56.py --size 1024x768 --full --hands left --recheck --shots    # $full
python -B tools/chat512.py $full $ten --case reach short resume quick cut pair asleep
python -B tools/paths56.py $ten
python -B tools/signals58.py $ten --size 1024x768 --only tower west
python -B tools/signals58.py $ten --only roll
python -B tools/side58.py $ten --only free stars
python -B tools/bubbles58.py $ten
python -B tools/release54.py
python -B tools/studio513.py
```

`chat512.py` の `old` は、v0.8.3 を展開したフォルダにこの道具を写し、`--before` で一度走らせてから行う。公開後は最後の2本に `--url https://shioa2006-game.github.io/FINN_THE_WORD_MAGE/` を付ける。

## 残ること

- 実機のスマートフォンとタブレット、Edge 以外のブラウザでは確かめていない。
- 章をまたぐと、まだ流れていない雑談は持ちこさない。第三章の実装時に決める。
- v0.8.3 までに流れずに失われた雑談は、記録から見分けられないので補わない。
