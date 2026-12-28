# 3.3 の舞台・選択・詠唱

[操作方法](README.md) ／ [魔法文と法則](GRAMMAR.md) ／ [描画コード](stage.js)

## 3案でそろえた条件

教室と大図書館はそれぞれ人物4人、道具7点。人物はフィン・ロッタ・ニルスと、教室のモルテン先生または図書館のヘーゲル司書。人物100%ではフィンの基準高が舞台上183、145%では265.35。実表示は各画面の切り取りと縮尺で変わる。教室の実験机と図書館の書見台は物を載せるための固定家具。黒板の二つの式は背景の手掛かりにして、選べる物には加えなかった。

| 所有者 | 責務 |
| --- | --- |
| [3.2.1 Rooms](../background-interaction-phase3-2-1/rooms.js) | 静止三層の生成と保持。教室と大図書館で最大2室・64 MiB、幅変更時に解放。 |
| [3.3 Company](stage.js) | 支点・寸法、接地影、人物と物の奥行き、変化の補間、杖先、着弾、しるし。 |
| [3.0-D](../object-art-phase3-0-d/art/bank.js) と [3.0-E](../object-art-phase3-0-e/art/link.js) | 種別ごとの状態選択と画像保持。素材の担当した旗を除いた `rest` を共通演出に渡す。 |
| [3.2 IndoorProps](../background-interior-phase3-2/props.js) | 固定家具、カエルの瓶、眠る禁書。後二者は暫定素材。 |
| [2.10 Motion](../character-motion-phase2-10/motion.js) と [2.11 Troupe](../character-motion-phase2-11/register.js) | 待機、発射、浮遊、表情や反応。腕や杖の姿勢を決め、変形後の支点を返す。 |
| [3.3 Grimoire](magic.js) | 対象の実体、語の効果、発生した出来事。描画から法則や世界を書き換えない。 |
| [3.3 操作部](gallery.js) | 画角、UI、画面座標から舞台への変換、詠唱時計、結果と編集。 |

### 描画と判定

`Company.layout(room,size)` で得た各物の足元・倍率込みの寸法を初期配置とヴェルの着地点計算に渡す。現在座標は `game.ents` から読む。幅と高さは大きさの増減一段につき1.46倍。移動に0.46秒、拡縮に0.36秒、浮き沈みに0.52秒を使い、途中の像にも同じ選択判定を付ける。ヴェルの行き先を青緑、選択中を金の矢印と足元の輪、未選択を「しるし」の小さな紺の星で描き分ける。

- `Rooms.prepare(s, width)` から `Company.prepare` を呼んで机・初期素材・重なる小物の輪郭を用意する。`Rooms.paint(c, s)` は人物と物を描いて `targets`、`models`、`tip`、詠唱中の `charge` を返す。最新の選択候補は `Company.targets()`。原点は左上、基準1600×900。
- `Company.pick(x,y,scale,touch)` は舞台座標とCSS表示倍率で一件を、`Company.candidates` は長押しの候補を返す。[3.2.1 の判定](../background-interaction-phase3-2-1/picking.js) により、手前の葉の空白を通して奥を選べる。硝子の内側も選べる。直撃は手前から、近接補助は距離順。タッチ14、マウス6 CSS px相当、舞台56を上限とする。頭上の星もそれ自体を押せる。隠れた物には対象選択欄または空白長押しを使う。ニルの後は地面の影だけを描き、名前も「影」とする。
- 形状が変わる人物や飛び出す標本は押された時に49×49の小窓へ再描画。静止物のマスクは3 MiB上限。`Company.stats()` はマスク・固定家具・物の画像・作業面の概算バイト数。静止三層は `Rooms.prepare` の `retained` を別に見る。GPUの実占有量やブラウザー全体の値ではない。

### 一語が届くまで

- 詠唱直後、ボタンからの光は0.50秒時点の杖先へ集める。0.60秒で動作素材の発射姿勢に合わせ、対象ごとに0.38秒の弧を描く。ノンを付けると紋章の回転と色が変わる。以降0.60秒ごとに次の命令が届く。発射位置はその瞬間の姿勢から一度だけ求め、フィンが杖を下ろした後も光が引き戻されないようにした。
- `cast` に `at, ids, tokens, hits` を渡す。各 `hit` は着弾時刻 `at`、各実体の変化直前の `before`（id、位置、size、sのコピー）、法則の `results` を持つ。対象の確定・状態反映は操作側から一度だけ実行し、描画はこの記録を読む。最後の命令の0.58秒後に再操作できる。再詠唱時には直前の残光を打ち切る。
- 濡れ、加熱、蒸発、亀裂、冷却、凍結、解氷は [3.2.1 Impact](../background-interaction-phase3-2-1/impact.js) の着弾絵を使う。そのほかは [本編の印と効果](../../js/magic.js) を使う。特に亀裂にはモルテン先生の感心、蒸発にはニルスの思案、凍結にはロッタの驚きなど、一人が少し遅れて反応する。直接の被弾、眠り、石化などはそちらの演技を優先する。
- 物に残る凍結表現は素材が対応すれば素材を優先し、現行の石は3.2.1の霜で補う。瓶や禁書など暫定素材の材質表現と、全員を大きくして運んだ時の混雑は本編統合前の確認点。ヴェルの後も接地点に合わせた家具・床の制約や遮蔽を厳密に解く段階ではない。

## 単体検証と改善

専用 Edge 159.0.4402.78、1366×768の一時コンテキスト、人物145%、独立した1600×900の描画面。以下は制作側の自動検査。実機のタッチ評価とは別に扱う。

| 検査 | 結果 |
| --- | --- |
| 2室 × 14命令 × 肯定・否定 | 全56詠唱、毎回11対象へ同時適用。準備、飛行、着弾後4時刻で描画例外なし。着弾後の判定座標・寸法は有限。 |
| 2室 × 7状態 × しるし有無 × 6点 × 4倍率 × 2種の近接半径 | 1,344件すべて期待した対象を返した。 |
| 最大に育った鉢の浮遊1周期、120時刻 × 茶わん・瓶の5点 × 2種の半径 | 1,200件すべて期待した対象を返した。 |
| ボタンからの光の到着予定点と0.50秒時点の実際の杖先 | 石にイグ・アクを構えた時の単体検査で誤差0.001舞台座標未満。 |

**制作側の目視と修正**　グラン2回後にルフを使うと、葉先が浮遊周期の一部でカエルの上を通る。最初の座標検査では教室の672件中16件でこの葉を選んだ。見えた葉をすり抜ける特殊判定を避け、鉢が育つにつれて一段目の浮上量を82から70へ調整した。長押しの重なりは浮遊後の舞台座標 (1034,420) 付近で確認できる。また縮小表示で紺の星同士の差が弱かったため、選択時には金の地に濃色の星を置いた。

### 再検査

普段の操作確認は [tools/check.py](tools/check.py) を使う。舞台の数値検査を再現するには、独立したテスト環境で3.3を開き、詠唱していない時に下の関数を Playwright の `page.evaluate` で実行する。これは魔法の成立を判定するテストとは別の、同時に多数へ適用した時の描画検査と輪郭の座標検査。場面を切り替えるため試行中の状態は破棄される。

```js
async () => {
  await lab.ready;
  const ctx=HV.pen.canvas(1600,900).getContext('2d');
  const stats={casts:0,probes:0,floating:0};
  for (const room of ['class','library']) {
    await lab.apply({room});
    lab.freeze();
    const lesson=room==='class', id=lesson?'pot':'bowl';
    const s={room,size:145,mode:'D',objects:true,people:true,ui:true};
    const draw=t=>{s.t=t;return Rooms.paint(ctx,s)};
    function play(words,all=false) {
      const g=s.game=Grimoire.create(room,'all',Company.layout(room));
      g.ids=s.selected=all?g.ents.map(e=>e.id):[id];
      s.cast=null;
      if (!words) return;
      g.fx=words.split(' ');
      if (all) g.to=lesson?'cstone':'bowl';
      const p=g.preview();
      if (!g.begin()) throw Error(p.error);
      const a=s.cast={at:0,ids:p.ids,tokens:p.tokens,hits:[]};
      if (all) {draw(.5);draw(.81)}
      while (g.hitsLeft) {
        const before=g.ents.map(e=>({...e,s:{...e.s}}));
        a.hits.push({at:.98+.6*a.hits.length,before,results:g.hit()});
      }
    }
    function check(points,k,pass) {
      for (const [expected,x,y] of points) for (const touch of [false,true]) {
        const got=Company.pick(x,y,k,touch);
        if (got!==expected) throw Error([x,y,expected,got].join('/'));
        stats[pass]++;
      }
    }
    for (const w of HV.WORD_ORDER.filter(w=>w!=='non')) for (const fx of [w,'non '+w]) {
      play(fx,true);
      for (const t of [.99,1.24,1.58,2.88]) for (const q of draw(t).targets)
        if (![q.x,q.y,q.w,q.h].every(Number.isFinite)) throw Error(q.id);
      stats.casts++;
    }
    const back=lesson?[['teacup',1001,414],['jarfrog',1111,409],['teacup',978,429],
      ['jarfrog',1126,386],['teacup',996,429]]:
      [['chainbook',1165,536],['chainbook',1134,499],['chainbook',1197,540]];
    for (const fx of ['', 'gran','gran gran','ruf','gran gran ruf','non gran',
                      'gran gran ruf non ruf non gran non gran']) {
      play(fx);
      for (const mark of [false,true]) {
        s.target=mark;
        const {x,y,w,h}=draw(8).targets.find(q=>q.id===id);
        const front=lesson?[[id,x,y-h*.21]]:
          [[id,x,y-h*.52],[id,x-w*.3,y-h*.6],[id,x+w*.25,y-h*.75]];
        for (const k of [.49,.64,.8525,1.2]) check([...back,...front],k,'probes');
      }
    }
    if (lesson) {
      s.target=false;
      play('gran gran ruf');
      for (let i=0;i<120;i++) {
        draw(3+Math.PI*i/120);
        check(back,.49,'floating');
      }
    }
  }
  lab.paint();
  lab.resume();
  return stats;
}
```

本編の比較画像はリポジトリ直下で `python -B lab/exploration-ui-phase3-3/tools/legacy.py` を実行し `tmp/exploration33/main.png` に再生成できる。専用 Edge で本編の起動スクリプトを読み飛ばし、授業の配置に全15語を与えた比較専用状態を使う。石を選択しイグ・アクを置いた詠唱前、1366×768、舞台時刻1秒。
