# 第一章の魔法演出と総合検証　Phase 4.4

**v0.3.0**　[本編を開く](https://shioa2006-game.github.io/FINN_THE_WORD_MAGE/) ・ [統合前後を動かして比べる](https://shioa2006-game.github.io/FINN_THE_WORD_MAGE/lab/magic-polish-phase4-3/)

杖で書いた字がどこへ飛び、相手がどう受け止め、そのあと何が変わったのか。ひと続きの動きとして追えるように、Claude Opus 5.6 の状態変化と発動・飛翔・着弾を、Phase 4.3-A の身振り、4.3-C の装備と合わせて本編に組み込んだ。比較画像と検査には第一章終盤の内容を含む。

[![同じ中庭と教室で飛翔の軌道、決闘で濡れた顔の輪郭を比較](images/story-fixes.webp)](NORMAL.md)

| 知りたいこと | 資料 |
|---|---|
| 杖、仲間、魔物、複合魔法、全体魔法、効かなかった場合の違い | [同じ時刻で比べる10枚・67組](VISUAL_COMPARISON.md) |
| 実際の進行中にどう見えるか | [保存記録から等速で再開した16場面](NORMAL.md) |
| 戦闘不能、顔の保護、全装備の発動位置、重ねがけ、画面寸法 | [組み合わせ検査と修正前後](COMBINATIONS.md) |
| 配布版の作り方と旧描画への切り替え | [本編への接続と変更点](INTEGRATION.md) |
| 通しプレイ、保存、回帰試験、未確認の範囲 | [検証記録](VERIFICATION.md) |
| 実時間のフレーム間隔、描画・メモリと負荷対策 | [性能測定](PERFORMANCE.md) |
| 第一章の判断と次の工程 | [残課題と優先順位](REMAINING_ISSUES.md) |

## 元の制作記録

- [Phase 4.2 後に残っていた作画と動作](../phase4-1/REMAINING_ART.md)
- [4.3-A・C　人物と生き物44対象、装備と持ち物17点](../phase4-3/astra/README.md)
- [4.3-B・D　魔法の研究室](../../lab/magic-polish-phase4-3/README.md) ・ [状態ごとの方針](../../lab/magic-polish-phase4-3/STATES.md) ・ [着弾123種の内訳](../../lab/magic-polish-phase4-3/IMPACTS.md)

実装と画面確認は開発時の自動操作・AIによる観察。実機での遊びやすさや楽しさ、人間の通し評価、Dots の最終調査は別に扱う。
