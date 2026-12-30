# 本編への接続案

[旅立ちの接続位置と復帰手順](DEPARTURE.md#phase-48-c) ・ [夜の絵コンテ](ART.md) ・ [再生部](../kit/player.js) ・ [本編の該当箇所](../../../js/story.js#L754-L781)

Phase 4.8-A / B は独立した試写まで。本編 v0.3.2 からの呼び出し、保存形式の変更、進行フラグの追加は行っていない。以下は「言葉が帰る夜」の設計案。2作品を呼び分けるときは登録順に依存せず、`departure` と `home` をIDで指定する。

## 接続位置

1. `b2.outro` では `kindw` に応じた反応とリブラの返事を保つ。直前の会話中に必要なファイルの読み込みを始める。演目の取得に失敗しても物語を止めない。
2. `U.talkClose()` 以降の BGM、regain、フラッシュ、`X.add('home', …)` 168個、既存の待ちとカメラ復帰までを残す。`G.look(); L.act = 0;` の直後で本編入力を止め、室内の光を窓の光に引き渡す。本編の残った粒と新しい原画を同時に前面で描かない。
3. [原文769〜772](../../../story/chapters/ch01/SCRIPT.md#ch01-00769)をこの一本で置き換える。会話ログには4行を元の話者・表情・改行で一度ずつ渡す。字幕6区間を重複記録しない。読み込み不能・描画失敗時は従来の会話を利用する。故意のスキップは完了扱い。
4. 復帰先は773のフィンの沈黙「…………。」。774のリブラの台詞へ続け、経験値と `libraDone` は元の末尾だけで処理する。動画内の秒数でフラグを立てない。途中の再開は現行の進行単位に合わせる。

## 読み込みと寿命

- [本編の読み込み順](../../../index.html)で `HV.pen`、`HV.WORDS`、`Uniform` のロッタとニルスが揃った後に、制作室の `kit/film.js`、`kit/render.js`、`kit/player.js`、`kit/sound.js`、`chapters/catalog.js` を一度だけ読む。遅延読込でもこの順を保つ。制作室のHTML・CSS・操作部・WebPは不要。
- [一覧](../chapters/catalog.js)が描画元の二重読み込みを避ける。制作室だけで使う `kit/brush.js` は算術の補助。ファイルの解決基準は `kit/film.js` のURLで、Pagesのサブディレクトリに対応する。未選択の原画を生成しない。
- [軽量化後の計測](PERFORMANCE.md)を参照。鑑賞URLでの再生開始時は一覧画像を要求しない。統合時には制作室の `desk.js` や `images/` を本編からも読み込まないようにする。
- HTTP(S)の通常速度で人物描画が重い場合のみ [人物の先読み](../kit/portrait-worker.js) が動く。Worker 内は独立した環境なので本編側にある絵筆や人物も同じファイルから再評価する。配信パスとキャッシュ更新用の版をそろえ、CSPで使えない環境や直接ファイルを開いた場合の同期描画も確認する。
- 停止中でも再開用に当該カットの面は残る。終了時は `destroy()` に加え、使い終えた本編の専用Canvasを呼び出し側で外す。`onFinish` に渡るのは終了理由。最終フレームが必要なときは、Canvasを外す前にその表示を使う。
- 専用Canvasを16対9で中央に置く。論理サイズは再生部が設定する。上下または左右の余白は暗色で埋める。舞台のCanvasを使い回すとサイズとコンテキスト設定を変えてしまうので避ける。プレイヤーへの引き渡し部分の例を示す。

```js
async function showFilm(canvas, skipButton, auto) {
  const film = await Film.load(Film.catalog.find(x => x.id === 'home'));
  let finish;
  const done = new Promise(resolve => { finish = resolve; });
  const player = new Film.Player(canvas, film, {
    auto, calm: !!HV.opts.calm, onFinish: finish
  });
  const next = () => player.advance();
  const skip = () => player.skip();
  try {
    canvas.addEventListener('click', next);
    skipButton.addEventListener('click', skip);
    player.seek(0);
    player.play();
    return await done;
  } finally {
    canvas.removeEventListener('click', next);
    skipButton.removeEventListener('click', skip);
    player.destroy();
  }
}
```

この例は通常終了とスキップの最小経路。正式な接続時は次を加える。

- 開く前のフォーカス・入力状態・音量を覚える。本編側で背景を操作不可にし、スキップと字幕送りのみ前面で受ける。開いた入力を次の送りや復帰直後の台詞に流さない。タブ非表示で一時停止するため、復帰時の再開手段も置く。
- `end` と `skip` の出口は一つ。途中離脱時も待ちを解決して破棄する。例外・読込タイムアウト・非同期描画エラーを本編側へ返す経路を加える。finally でCanvas、イベント、音量、カメラ、入力を戻す。舞台の停止分を一度に進めない。
- 環境音を採用するなら、開始前のユーザー操作で音を有効化する。本編の `HV.opts.se` とバスを共有し、feast と音量を試聴して調整する。現状の独立音源は音量設定を読まない。しずかな演出、早送り、会話ログは明示的に受け渡す。
- 保存キーへアクセスするのは本編のみ。三つの解決方法、無音、通常、スキップ、リロード、通信失敗で、重複台詞・二重報酬・復帰不能がないか確認する。制服と本は現時点の固定演出。装備差分を反映するか採用時に判断する。
- 長編化時は描画元のバージョンと依存を明示し、部分読込にも対応する。現状は本編の初期化順が前提。読んだスクリプトと登録済み関数はページに残るため、複数章をまたぐ試験で増加を追う。
