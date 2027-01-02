# v0.8.5　冬至の挿絵3作品の本編採用

[067 自分で書く名前](https://shioa2006-game.github.io/FINN_THE_WORD_MAGE/lab/cinematics/shorts.html?id=2-j4-name&play=1) ・ [063 パンの半分こ](https://shioa2006-game.github.io/FINN_THE_WORD_MAGE/lab/cinematics/shorts.html?id=2-j3-share&play=1) ・ [061 頬の雪をぬぐう母の手](https://shioa2006-game.github.io/FINN_THE_WORD_MAGE/lab/cinematics/shorts.html?id=2-j2-cheek&play=1)

制作責任者が[5.13-F-2の再改善版](WINTER_513F2.md)を3作品とも採用。旧比較画面は Git の `4e46ebd` に残した。制作室と本編は同じ [study/](../study/) の原画を使う。試作用の重複コードを外し、一覧の3枚を更新した。台詞、進行条件、報酬、セーブ仕様は変更していない。

> 以下は v0.8.5 時点の記録。v0.8.6 で各場面の個別配置を廃止し、[共通の金枠と中央表示](GUIDE.md#制作の原則)に統一した。

## 台詞と動き

| 作品 | 本編での表示 | 画面に合わせた変更 |
|---|---|---|
| [061](../study/snow.js) | 西口の再会を描く地の文で開始。目を閉じ、母の親指が雪を払ったあとに笑う。3秒で終端を保つ。 | 横長画面では荷車の手前に置き、中央の親子と左の仲間を見せる。 |
| [063](../study/share.js) | ニルスの「半分こ」の台詞で開始。上から裂け、最後に底の皮が離れる。2.4秒で終端を保つ。 | 通常は左上。横長画面では右の足元に移動し、人物の顔を避ける。 |
| [067](../study/sign.js) | ペンを借りた直後の合図で開始。従来の2.11秒の動作から続く地の文に時計を引き継ぎ、2.20秒で書き終え、札を収める。2.58〜2.91秒に中庭へ戻る。試写は3秒。 | 上中央で仲間を避ける。演出軽減では書き終えた札を表示。087と右手・袖・ペンの関数を[共用](../study/writing.js)。 |

いずれも既存の会話送りを妨げない。早く次の台詞に進めば挿絵も閉じる。短縮は本編の待機と同じく通常の45%の時間で進む。

## 検証

- Windows・専用Edge 159で本編の該当場面をテスト状態から呼び出した。1600×900の通常、844×390の短縮と演出軽減で、実際の台詞、動作中と終端の構図、次の行に絵を残さないことを確認。位置調整前にあった顔の重なりを解消した。小画面はブラウザによる模擬。実機と章全体の通しプレイは対象外。
- 採用前の右列と共有原画を1536×768で照合。枠と角を除く絵の領域で、RGB絶対差合計24超は061の6時点で各0〜2画素、063の6時点と067の7時点で0画素。087は旧版と全領域7時点で0画素。舞台への合成と金枠はゲーム画面で別途確認した。
- 台帳110作品、目印316件。採用6作の実際の呼び出し、1コマずつの再生と再シーク、比較操作、通常2作品の開始とスキップ、一覧画像110件と代表13作品の終端を確認。両章の台本、素材目録、魔法法則404,409件、本編配信対象154件、第一章の開始・再読込・再開の検査を通過した。

### 再現

リポジトリ直下で検証ごとに一時領域を分け、TEMP・TMP・TMPDIR をそろえる。次のうち `stage511.py`、`release54.py`、`studio513.py` は公開時に `--url https://shioa2006-game.github.io/FINN_THE_WORD_MAGE/` を付けられる。

```powershell
python -B tools/stage511.py --only winter
python -B tools/stage511.py --only winter --size 844x390 --fast
python -B tools/stage511.py --only winter --size 844x390 --calm
node lab/cinematics/tools/shorts_audit.cjs
python -B lab/cinematics/tools/compare_check.py
python -B lab/cinematics/tools/shorts.py --windows 3 2-o4-hammer 2-j2-cheek 2-j3-share 2-j4-name 2-x1b-write 2-x2-white
python -B tools/release54.py
python -B tools/studio513.py
```

一覧画像のみ再生成する場合は `python -B lab/cinematics/tools/shorts.py --images 2-j2-cheek 2-j3-share 2-j4-name`。行番号の更新は `node lab/cinematics/tools/shorts_audit.cjs --write`。
