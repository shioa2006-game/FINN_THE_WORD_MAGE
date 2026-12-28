# 中庭の会話　フィンとニルスの間に本の窓を見せる

[会話の描画](court.js) ｜ [新版の5秒](https://shioa2006-game.github.io/FINN_THE_WORD_MAGE/lab/background-interaction-phase3-2-1/?room=court&mode=F&t=5&play=0) ｜ [旧版の5秒](https://shioa2006-game.github.io/FINN_THE_WORD_MAGE/lab/background-courtyard-phase3-1/?mode=F&t=5&play=0) ｜ [中庭の建築原画](../background-courtyard-phase3-1/academy.js)

## 画角と演技

[3.1の研究室用会話](../background-courtyard-phase3-1/actors.js) の4行、発話の順、12秒の尺と人物3人の指定高を引き継いだ。本編の台本には変更を加えていない。ロッタが窓の形を話す3〜6秒だけでなく、ニルスが文字を探す6〜9秒も、開いた本と金の縁を二人の間に残す。

|対象|旧版の中心X|今回の中心X|両版の指定高|
|---|---:|---:|---:|
|ロッタ|288|241|1057|
|フィン|796|670|1121|
|ニルス|1312|1343|1130|

- 1600×900の会話専用配置。探索の人物倍率とは独立。話題の窓は同じ原画の `medallion` で、製図上の位置 (836,360) と半径42を1600/1672倍したもの。
- 背景と物の画角を2.45〜3.94秒で1.32倍から1.70倍へ。8.18〜9.82秒で戻す。窓の中心を (994,307) から (1006,232) へ移し、5秒の直径は約137。旧版の直径は約80。Zoomやドラッグはこの上から画面全体に掛ける。
- フィンはロッタの言葉を聞いてから3.32〜3.88秒に視線を右へ移す。反転した顔であるため視線の符号も反転。周辺を少し落として窓の原色を残し、真鍮の右上に短い反射をひとつ置いた。
- `Court321.camera(c,s)` は遠景と中景に適用し、前景の周辺光と字幕は固定する。`draw(c,s)` は独立物と会話者を描いて話者IDと台詞を返す。`focus(s)` の矩形はカメラ変換済みで、金縁の外側に製図上の7単位を追加した確認用。選択判定には使わない。

## 素材の接続

[3.0-Eの推奨倍率](../object-art-phase3-0-e/SCALE_AND_POINTS.md) を石畳の奥行きの基準に合わせた。基準高は探索145%のフィン265.35。花壇は足元 (676,548) に1.131倍で水を含む状態、ロッタのトランクは (834,596) に1.16倍で置き、素材が描く影だけを使う。いずれも背景と同じ変換で描画し、話者の手前には出さない。会話は配置比較専用で、トランクの浮遊や花壇への詠唱は行わない。

初稿ではトランクがニルスの袖と交差し、左端に石の獅子の尾だけが見えていた。トランクを左へ20、花壇を左へ14移し、今回の会話の画角に入らない植え込みや獅子と、縁だけになる木は外した。背景原画と旧研究室の配置はそのまま。

## 確認したこと

旧版の問題は依頼に記されたDotsの観察。以下は2026年12月29日の制作側検査。Windows の専用 Edge 159.0.4402.78、ローカル配信。旧3.1と、新配置を3.2の描画環境に足した会話単体で調べた後、3.2.1の中庭Fでも同じ検査結果を確認した。

|1600×900の原寸|旧版|修正後|
|---|---:|---:|
|5秒の円窓内で人物等の不透明部分が占める割合|99.69%|0%|
|全12秒で少しでも窓内が隠れる標本|181 / 181|0 / 181|
|ロッタ・ニルスの台詞中に隠れる標本|90 / 90|0 / 90|

透明画布に人物だけを描き、修正後は独立物も描く。窓内の画素中心でアルファが64/255を超えた部分を数えた。背景の色味、反射、字幕は集計外。上の結果は初期画角で、手動で大きく拡大し窓を画外に出したときの保証はない。

1、3.75、5、8、11秒で制作側が見た印象では、手前の顔を保ったまま書物の形とフィンの襟の印を見比べられる。縮小時に本を一見して読み取れるかは、人間・Dotsでの再評価と実機確認が必要。

### 再現

専用のブラウザーで一時停止し、新旧各ページの中庭会話を開いて実行する。試験中だけ人物の描画先を差し替える。時間は0〜12秒を毎秒15点、末尾も含める。

```js
(modern=>{
  const c=HV.pen.canvas(1600,900).getContext('2d',{willReadFrequently:true});
  const dst=HV.pen.canvas(1,1).getContext('2d');
  const draw=Motion.draw;
  let blocked=0,lines=0,pct=0;
  try{
    Motion.draw=(_, ...args)=>draw(c,...args);
    for(let i=0;i<=180;i++){
      const t=i/15, s={room:'court',mode:'F',t,size:145,people:true,objects:false,count:3,selected:[]};
      c.clearRect(0,0,1600,900);
      if(modern){
        Court321.draw(dst,s);
        Court321.draw(c,{...s,objects:true,people:false});
      }else Crew.draw(dst,s);
      const f=modern?Court321.focus(s):null;
      const x=f?f.x+f.w/2:800, y=f?f.y+f.h/2:360*1600/1672;
      const r=42*(f?f.w/98:1600/1672), u=Math.floor(x-r), v=Math.floor(y-r);
      const k=2*Math.ceil(r)+1, a=c.getImageData(u,v,k,k).data;
      let n=0,total=0;
      for(let j=0;j<k*k;j++){
        if((j%k+.5+u-x)**2+(Math.floor(j/k)+.5+v-y)**2>r*r)continue;
        total++;
        if(a[j*4+3]>64)n++;
      }
      if(n>0){blocked++;if(t>=3&&t<9)lines++;}
      if(t===5)pct=100*n/total;
    }
  }finally{Motion.draw=draw;}
  return {blocked,lines,pct};
})(!!window.Court321)
```
