# 作画比較と採用記録　Phase 5.13-E

[制作室](../README.md) ・ [ショート台帳](SHORTS.md) ・ [旧版の全評価](REVIEW_513C.md) ・ [QA整理の申し送り](QA_HANDOFF.md)

v0.8.11 で043は[舞台上の受け渡し](../shorts.html?id=2-o4-hammer)に変更した。以下の043の手元原画は旧版の制作記録。現行の金枠の原画は061・063・067・087・090で確認できる。

[冬至の3作品](WINTER_513F3.md)は v0.8.5 で本編に採用済み。採用前の三列比較は Git の `4e46ebd` で再現できる。

改稿中の作品で三列を使う場合は `first` と `improved` を同じ登録に置き、`triple: true` を指定する。表示名は `previous` と `current` で変更できる。ショートは `compare=3` をURLに付けると三列で開く。見本の切替時刻を `steps` に秒で2つ指定すると、縦3段（幅対高さ2対3）の画像を選んだ時に中央で段が自動的に切り替わる。

## 比べる

1. [ギャラリー](https://shioa2006-game.github.io/FINN_THE_WORD_MAGE/lab/cinematics/)で作品を選び「個別試写・作画比較」を押す。[長編](https://shioa2006-game.github.io/FINN_THE_WORD_MAGE/lab/cinematics/?movie=departure)では上部の演目、[ショート](https://shioa2006-game.github.io/FINN_THE_WORD_MAGE/lab/cinematics/shorts.html)では作品一覧からも選べる。鑑賞モードからは Esc で戻る。
2. 時刻バー横の「作画比較」を押す。案があれば「改善版と比較」か「3列で比較」と表示される。左が現行版、右が比較対象。幅650px以下では上下に並ぶ。結末を含む作品もある。
3. 「改善版」「初稿」は同じ再生時計を使う。既存の再生・一時停止、速度、時刻バー、コンマ・ピリオドによるコマ送りが両方に効く。通常は1/30秒、ショートは1/60秒単位。通常のコマ送りボタンは重ねた紙の設定内にある。
4. 案のない作品は右に現在のコマを固定する。別の時刻で「このコマを固定」を押せば差し替えられる。**右の時刻が動かないのは静止画を選んだ場合**。最新の採用作もこの状態で始まる。
5. 「参考画像を選ぶ」で手元のPNG・JPEG・WebPを1枚開く。2:1の原画を縦に2段または3段並べた見本は、右の選択欄で全体と各段を切り替えられる。「画像を外す」で解除する。画像は送信も永続保存もしない。作品を変えると参考画像と固定コマが外れる。
6. 絵の比較はショートの「挿絵単独」を使う。「本編相当」では左で台詞や操作欄との重なりを確認する。右は舞台の画布だけを映し、HTMLの会話欄は重ねない。既存のPNG出力・時刻URLは現行版のための機能で、右の案や私物の画像は含まない。

## 修正中の案を登録する

作業ブランチの [studio/drafts.js](../studio/drafts.js) に必要な作品だけ登録する。キーは通常の `Film.catalog` またはショートの `Shorts.list` の **id**。管理番号とは異なる。ページを時刻付きURLで再読み込みする。次は書式例。描画関数はその作業ブランチで用意する。

```js
Studio.drafts['対象のid'] = {
  improved(g, state) {
    drawRevision(g, state.time, state.options);
  },
  first(g, state) {
    drawFirstPass(g, state.time, state.options);
  }
};
```

- `first` は任意。原画が大きい場合は制作室内に試作ファイルを作り、該当ページでだけ登録する。本編の読込順や共有描画を試作のために変更しない。
- [studio/compare.js](../studio/compare.js) が現行の画布を右の1600×900に収め、続いて登録関数を呼ぶ。部分修正ならその上に描く。全面を差し替える場合は `g.clearRect(0,0,state.width,state.height)` の後に描く。描画状態はコマごとに保存・復元する。
- `state` は `id`、秒の `time` と `duration`、`frame`、`fps`、`width`、`height`、`mode`（film / art / play）、`options`。時刻から姿勢を決める。独自のタイマー、音、進行操作、保存処理は作らない。戻し・停止中にも同一時刻を描けるようにする。
- 本編に入れるのは制作責任者が確認して採用した案だけ。採用後は原画を一本にして試作の登録・読込・不要なファイルを外す。過去版はGitに残す。新しい実装、目印、台詞との対応を台帳と検査に反映する。

## Phase 5.13-D から引き継いだ判断

[本編への接続と実測](../../../docs/phase5-13-d/README.md) ・ [比較当時の作画記録](https://github.com/shioa2006-game/FINN_THE_WORD_MAGE/blob/4193043/lab/cinematics/docs/HAND_STUDY.md)

制作責任者が3作品を採用。v0.8.3 で [study/](../study/) の原画を本編と共用した。旧試作の比較ページ・連番再生・専用の右画面は引き継がない。次の時刻は旧試作の見本対応位置。台詞の待ちを含む試写と本編の作画時間は異なる。

| 作品 | 見本と比べるコマ（60fps） | 採用時の確認点 |
|---|---|---|
| [043](https://shioa2006-game.github.io/FINN_THE_WORD_MAGE/lab/cinematics/shorts.html?id=2-o4-hammer&t=0.817) | 6・49・122 | 鏡像グリップへ見本を変更。左の掌をこちらに向け続ける。両者で支えてから小指側から離す。66・74・82・90・98で指の干渉を見る。 |
| [087](https://shioa2006-game.github.io/FINN_THE_WORD_MAGE/lab/cinematics/shorts.html?id=2-x1b-write&t=3.033) | 11・65・182 | ペン先と筆跡の終点を共有。ペンを上げて静止し、左上に札を出さない。試作の182〜276は全95時点で同じ画素。 |
| [090](https://shioa2006-game.github.io/FINN_THE_WORD_MAGE/lab/cinematics/shorts.html?id=2-x2-white&t=1.900) | 25・114 | 白紙を軽く支えたまま。握り込み、しわ、上下動は入れない。試作の104〜252は全149時点で114と同じ画素。 |

静止確認は1024×512。旧試作の `timing.json` での原画単体の中央値／95パーセンタイル／最大は、043が3.3／7.0／13.0ms、087が2.3／2.7／3.3ms、090が0.6／2.8／3.2ms。Edge 159、1536×768、8回の準備後に中央1画素を同期読取。各145・277・253点、静止再利用を含む。今回の比較画面の速度を示す値ではない。

## 検証手順

Python・Playwright・Edge・Node.js を使う。リポジトリ直下から実行する。ブラウザは専用環境。各検証で出力先を分ける。

```powershell
$dir = New-Item -ItemType Directory -Path ("tmp/phase5-13-e/studio-" + (Get-Date -Format yyyyMMddHHmmss))
$env:TEMP = $env:TMP = $env:TMPDIR = $dir.FullName
node lab/cinematics/tools/shorts_audit.cjs
python -B lab/cinematics/tools/shorts.py --windows 5
python -B lab/cinematics/tools/check.py
python -B lab/cinematics/tools/shorts_screen.py
python -B lab/cinematics/tools/compare_check.py
python -B tools/studio513.py --full
node tools/storage51.cjs
python -B tools/release54.py
```

- `shorts.py` は全件の1コマ刻みの試写と巻き戻し。`studio513.py` は一覧と再生ボタンの検査。既定の代表10本の代わりに全ボタンから再生するには `--all` を付ける。通常の全尺は `--full`。採用6件だけの再試写は `shorts.py 2-o4-hammer 2-j2-cheek 2-j3-share 2-j4-name 2-x1b-write 2-x2-white`。
- 公開確認は `compare_check.py`、`studio513.py`、`release54.py` にそれぞれ `--url https://shioa2006-game.github.io/FINN_THE_WORD_MAGE/` を渡す。比較検査は未登録の状態から始め、テスト中のページだけに色の異なる印を登録し、描画と時刻を照合する。制作中の案が実際にある場合はその案も個別に見る。

### 5.13-E のローカル検証結果

Windows・Edge 159 専用環境。通常2作品を43秒・48秒とも終端まで確認。ショートは18＋92件、目印313件、全110件の再生と再シークに問題なし。台帳・評価の番号順、作品名、IDが一致し、一覧画像110枚を読込。画面からの代表10本に採用3本を含む。ショートの既存操作42項目と通常の表示幅6条件を通過した。

同期比較は通常とショートで0.5倍再生、停止、前後1コマ、0.5秒への移動、初稿、固定コマ、参考画像の読込・段選択・解除、作品切替を確認。1440×900と390×844はブラウザでの模擬。制作室で保存内容の変化なし。保存の単体検査と本編の配信内容150件、第一章開始・再読込・再開を確認。実機や全章の通しプレイは対象外。
