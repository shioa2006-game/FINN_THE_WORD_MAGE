# 統合手順（Astra 向け）

**本編に統合済みです。** 現在はこの研究室のフォルダーで `python -B tools/rehearse.py` を実行すると、原本と本編の絵を照合できます。以下は制作時点の記録です。旧手順の `--patch` や差分の再適用は不要です。

統合時は研究室で旧画を表示できる分岐を残し、`js/plates.js` で谷の静止背景を橋の状態にかかわらず共用しました。刷新済みの絵地図では地図専用の風車を使います。[実際の接続と検証記録](../../docs/phase4-1/VERIFICATION.md#phase-42-の本編統合)

## 制作時の引き継ぎ

本編 v0.2.1 に、Phase 4.2 の絵を入れるための手順です。本編のファイルは、この研究室では一切変えていません。
**6ファイル・8か所の置き換え**で、11種の素材・川と橋・人物の氷塊・変わる瞬間・地図の小図がすべて切り替わります。

この手順は、最新の本編（`96c3434`）の写しに実際に当てて確かめました。通しプレイ、実マウスとタッチ入力での標準経路、`objects41.py` が最後まで通っています（[VERIFICATION.md](VERIFICATION.md)）。

## 1. 自分で試す

本編に手を入れる前に、写しの中で動かせます。

```powershell
git worktree add --detach ..\finn-try HEAD
```

```powershell
python -B lab/visual-polish-phase4-2/tools/rehearse.py --patch ..\finn-try
```

写しに下の8か所を書きこみます。本編そのものを渡すと止まります。引数なしで動かすと、本編を通信の途中でだけ置き換えて開き、研究室の「制作版」と同じ絵になるかを調べます。
本編が変わって「もとの文」が見つからなければ、何か所目かを示して止まります。

## 2. 置き換える8か所

**1. `index.html`**　素材を読み込む。3.0-H の一式のすぐ後

```diff
-<script defer src="lab/object-art-phase3-0-h/kit/objects.js?v=3.0-H"></script>
+<script defer src="lab/object-art-phase3-0-h/kit/objects.js?v=3.0-H"></script>
+<script defer src="lab/visual-polish-phase4-2/kit/vivid.js?v=4.2"></script>
```

**2. `js/objects.js`**　変わる瞬間をつなぐ。11種だけ

```diff
-function draw(c,e,t,{k,seed,o}=info(e)){
+function draw(c,e,t,view=info(e)){
+    const {k,seed,o}=view;
+    if(A.vivid.kinds.includes(k)){A.vivid.shift(c,e,view,t);return;}
```

**3. `js/magic.js`**　人物・生き物の氷塊。川と橋は、素材の側が凍った姿を描く

```diff
-    if(s.ice && obj.kind !== 'river' && obj.kind !== 'bridge') {
-      const x=w*.62, y=h+10;
-      const pts=[[-x,4],[-x*.9,-y*.68],[-x*.54,-y],[x*.5,-y*.96],[x,-y*.64],[x*.94,4]];
-      P.poly(c,pts,lg(c,0,-y,0,5,'#e4ffff9c','#9ddef226','#63a6e78f'),'#eaffff',3);
-      for(const d of [-1,1]) at(c,0,0,[d*x/100,y/100],0,()=>{
-        p(c,'M98 0L84-64L53-96L75-43L58-10L0 2Z','#d8ffff66');
-        p(c,'M89-55L74-25M82-59L72-40M-6 0L54-9L72-21','#ffffff40','#f7ffffd8',2);
-      });
-      star(c,x*.71,-y*.76,9+sin(t*3)*3,'white');
+    if(s.ice) {
+      if(obj.kind !== 'river' && obj.kind !== 'bridge') window.ObjectArt.vivid.block4(c,obj,w,h,t);
```

**4. `js/stage.js`**　川と橋に、共通の炎と花を重ねない（湯気と、橋の上の花で見せる）

```diff
-const s = view?view.r.rest:e.s, b = G.dim(e)
+const s = view?view.r.rest:e.kind==='river'||e.kind==='bridge'?{...e.s,flower:0,fire:0}:e.s, b = G.dim(e)
```

**5. `js/scenes/lands.js`**　橋頭を背景に焼かない。乱数だけ進めるので、ほかの草花の位置は変わらない

```diff
-if(!HV.world?.get('bridge')?.s.hid)for(const [x,dir] of heads)bridge(x,dir);
+// 橋は素材の側が毎コマ描く。ここでは空の画布に描き、あとの草花に使う乱数だけを進める
+        const real=c;c=P.canvas(1,1).getContext('2d');for(const [x,dir] of heads)bridge(x,dir);c=real;
```

**6. `js/scenes/lands.js`**　川と橋を描く

```diff
-const r=field?null:HV.world?.get('river'),b=field?null:HV.world?.get('bridge');
+const r=field?null:HV.world?.get('river'),b=field?null:HV.world?.get('bridge');
+    if(b){c.restore();window.ObjectArt.vivid.gorge.live(c,{river:r,bridge:b,slab:HV.world.get('slab')},t,{calm:!!stillLife});return;}
```

**7. `js/scenes/lands.js`**　川と橋のふれる所を、絵と同じ形にする

```diff
-const b=HV.world.get('bridge');
-    if(b&&!b.s.hid){
+const b=HV.world.get('bridge');
+    if(b)return window.ObjectArt.vivid.gorge.target(x,y,{bridge:b,river:HV.world.get('river')});
+    if(b&&!b.s.hid){
```

**8. `js/props.js`**　地図の小さな風車

```diff
-A.windmill = (c, e) => { 
+A.windmill = (c, e) => { if (window.ObjectArt?.vivid) return ObjectArt.vivid.icon(c, 'windmill', e); 
```

`js/` を変えたファイルは、`index.html` の `?v=` も更新してください。5番と6番、7番は組です。どれか1つだけでは谷が正しく描けません。

## 3. 読み込み

- 原本は `art/` の16ファイル、本編が読むのは、それをつないだ [kit/vivid.js](kit/vivid.js) だけです（約248KB、圧縮なし）
- 順番は `js/core.js` → … → `lab/object-art-phase3-0-h/kit/objects.js`（`window.ObjectArt`）→ **`kit/vivid.js`** → `js/objects.js`。すぐ後に置けば、ほかの条件はありません
- 読み込むと `ObjectArt.vivid` ができ、11種が `A.SCALE`・`A.TAKES`・`A.reach.HIT` に登録されます。`js/objects.js` の `owns` がこれを見て、描画・選択・着弾・光源を素材側へ切り替えます。**種類ごとの登録は要りません**
- 3.0-H の `kit/objects.js` は変えていません。画像・通信・保存は使いません

## 4. 呼び出し

| 呼ぶもの | いつ | 渡すもの |
|---|---|---|
| `ObjectArt.vivid.shift(c, e, view, t)` | 11種の1コマ。足もとが 0,0 | `view` は `HV.objects.info(e)`。静止画の保存、動く部分、変わる瞬間のつなぎをまとめて行う |
| `ObjectArt.vivid.gorge.live(c, {river, bridge, slab}, t, {calm})` | 谷の1コマ。舞台の座標 | 物そのもの（`HV.world.get`）。橋が影のときは影だけを描く |
| `ObjectArt.vivid.gorge.target(x, y, {bridge, river})` | 谷の選択 | `'bridge'`・`'river'`・`null` を返す |
| `ObjectArt.vivid.block4(c, obj, w, h, t)` | 人物・生き物が凍ったとき。足もとが 0,0 | `HV.magic.surface` と同じもの |
| `ObjectArt.vivid.icon(c, 'windmill', {t, s})` | 地図の小図 | もとの `HV.propArt.windmill` と同じもの |

- 論理座標は 1600×900、倍率・線の太さ・接地点は、いまの登録寸法と `HV.objects` の仕組みのままです。**一律の拡大はしていません**。`slab` は1段で1.46倍になります
- 光は左上から。接地影は素材が描くので、共通の影は重ねません（`js/stage.js` の `shadow` が `owns` を見て外します）
- `ID・法則・台本・進行・戦闘判定・セーブ` に関わる変更はありません

## 5. 背景で置き換える部分

- 谷の背景に焼き込んでいる**橋頭だけ**を外し（5番）、素材が毎コマ置きます。5番は空の画布に描いて乱数を進めるので、草花の位置は今と同じです。橋が影になっても背景が動きません
- 左岸の `grock`・`gpillar`、滝、岸、木、手前の草花は今のままです
- `js/plates.js` の `hidden` は、橋頭が背景から消えるので要らなくなります。残しても害はありません（背景をもう1枚持つだけ）
- `js/scenes/lands.js` の `bridge()` は、乱数を進めるために残してください。`live` の中の川と橋の描画は、戦闘の谷（橋がない）でまだ使います

## 6. 外す重ね描き

| いま重なるもの | 統合後 |
|---|---|
| 半透明の多角形の氷（`js/magic.js`） | 人物・生き物は `block4`。11種と 3.0-H の58種は素材自身が凍った姿を描くので、`rest.ice` が渡らず、二重になりません |
| 川の上の共通の炎・花 | 4番で外す。湯は湯気と泡、花は水草と橋の上の花で見せる |
| 凍った橋にも出ていた水滴 | 3番で `ice` を先に見るので出ない |
| ぬれた物の大きな水滴、うかぶ物の輪、冷えた物の青い色かぶせ | そのまま共通の合図として残す |

## 7. キャッシュ

- 11種の静止画は、これまでと同じ `A.bank`（種類・個体・状態・解像度が鍵）に入ります。更新の条件を足す必要はありません
- 谷は `gorge.js` が別に持ちます。川の姿・橋頭の左右・渡した橋ごとの絵で、上限は520万画素（約20MB）。古い物から捨てます。`gorge.clear()` で空にできます
- 氷塊と風車の羽根も、大きさと状態ごとに小さく持ちます（羽根は6枚まで）
- 変わる瞬間の記憶は、物が作り直されるか、0.6秒以上描かれないと自動で消えます。場面の移動や「ひとつ前にもどす」で呼ぶものはありません

## 8. 本編の検査で直す所

`tools/objects41.py` は「この11種はまだ古い描き方」と数えているので、統合すると必ず止まります。次の3か所を直すと、マウス・タッチとも最後まで通りました。

| いま | 統合後 |
|---|---|
| `A.LEDGER.map(q=>q.id)` | `A.LEDGER.map(q=>q.id).concat(A.vivid.kinds)` |
| 登録・小図の数 `58` | `69` |
| 配置の数 `55` | `66` |

そのほかの本編の検査（`play.py`・`free.py`・`lose.py`・`route4.py`・`ui_check.py`・`lands4.py`）は、直さずに通りました。`route4.py` はボス戦でまれに止まりますが、統合前の本編でも同じ所で止まります（[VERIFICATION.md](VERIFICATION.md) の2節）。

## 9. 元に戻す

8か所を戻せば、もとの絵に戻ります。`kit/vivid.js` の読み込みだけを外すと、`js/objects.js` などが `ObjectArt.vivid` を見つけられずに止まるので、必ず8か所を一緒に戻してください。セーブには何も書かないので、記録への影響はありません。
