# ヨルン、ティルダ、オーディル、モグ翁の演技

[家族の動作](family.js) ｜ [校長とモグ翁の動作](elders.js) ｜ [原画の図録](../character-art-phase2-7/README.md) ｜ [動作ギャラリー](index.html)

[第一章の台本](../../js/story.js) と [魔法への反応](../../js/react.js) を基に、4人に45動作と延べ35表情を割り当てた。表情には各人の通常顔、動作には待機を含む。自然なまばたきと呼吸、会話の口の開閉、装備や魔法の差分は個数に加えていない。1動作は6秒。以下の時刻は標準の動作量で自動表情のとき。

## ヨルンじいちゃん

凧を見つけたときは先に目が上がり、人差し指が続く。名前を言いかける `lost` では1.6秒で指と視線がそろう。言いよどんで一度まばたきをし、3.35秒では口が止まって目が指先から離れる。もう一方の手をひげの下へ寄せ、手を下ろすまで少し間を置く。体重移動は小さく、ひげや襟元に呼吸の遅れをつけた。

- 10動作　idle 待機、talk 会話、nod うなずき、sky 空を見る、point 凧を指す、lost 言葉を探す、think 考える、wow 驚く、smile 微笑む、farewell 孫を見送る。
- 8表情　normal、smile、happy、wow、brave、worry、sad、think。

## ティルダ

`call` では両手で声を集め、`point` は腕の先に目線を向ける。背伸びは靴先を床に残したまま踵を持ち上げる。喜んだときは大きい跳躍と、その勢いで続く小さい跳躍を一組にした。1.94〜3.26秒と3.69〜4.76秒が空中で、最初の頂点は2.60秒。二度の着地で膝をたたみ、髪と裾が遅れて戻る。独立の `land` は空中から始まり、2.76秒で床に戻る。

- 10動作　idle 待機、talk 会話、call 兄を呼ぶ、sky 見上げる、point 牛を指す、tiptoe 背伸び、wow 驚く、laugh 笑う、jump 跳びはねる、land 着地。
- 7表情　normal、smile、happy、laugh、wow、worry、sad。

## オーディル校長

`count` は0.92秒から0.445秒間隔で一本ずつ指を折る。片手で五つを数えたところから、反対の手に注目を移す。3.35秒で六つまで数えた姿になる。`recount` は2.52〜2.83秒で折った指をひらき直し、3.05秒から数え直す。演説で腕を開くと長い袖は下へ垂れる。頭と冠を一体にして、炎は演技の選択と別に切り替えられる。

- 13動作　idle 待機、talk 会話、speech 演説、survey 見渡す、spread 両手を広げる、count 数える、recount 数え直す、tilt 首をかしげる、wow 驚く、worry 困惑、smile 微笑む、farewell 送り出す、flame 帽子を気にする。
- 8表情　normal、calm、smile、sad、worry、think、wow、brave。

## モグ翁

低い姿勢のまま鼻で土の様子を探る。顔を下げると眼鏡と口ひげも下がり、前掛けの裾は足の位置に残る。`guard` の3.1秒では、前足の爪を葉の左右に置き、葉をはさまないように包む。`soil` では左右で角度の異なる手を土塊に触れさせる。眼鏡の濃いレンズを保ち、眉、鼻と口元に表情を出した。泣き顔では涙を眼鏡の手前に描く。

- 12動作　idle 待機、talk 会話、tilt 首をかしげる、bend かがむ、gaze 芽を見る、guard 芽を守る、soil 土を調べる、worry 心配、wow 驚く、joy 喜ぶ、relief 安堵、hit 被弾。
- 12表情　normal、angry、cry、happy、laugh、pain、sad、smile、think、wow、worry、relief。

## 接続と制約

- 本ページだけで Phase 2.10 の `Motion.rigs` に登録する。原画の座標で肩、肘、手首、指を組み直し、左右の `palm`、`palm2` を `grip`、`hand` としても返す。左右反転後の座標を使う。目、口、頭は `eyes`、`mouth`、`head`。足の接地は `foot` と `foot2` の `planted` を参照。
- 目の開き、眉の高さと傾き、口角、口幅、口の開きは個別に補間する。指定の表情と発話の振幅を別々に渡せる。ヨルンの沈黙には外から発話を上書きしない。睡眠時は発話を止める。
- 校長の炎は `flame` の真偽で保持し、帽子を気にする演技や `gear` は独立に切り替える。消灯時にも `hat` と `flame` の支点を返す。火の魔法は一時的にも点火できる。
- モグ翁の小さな芽と土は手の位置を検証するための仮小物。`gear` で一緒に外れる。統合時は芽の `sprout` と前足の爪の支点を実際の対象に合わせ、育成状態や魔法の結果は本編側で決める。前足を遠方まで伸ばす自動調整はしない。

## 制作側の目視と調整

Windows の専用 Edge で原画と複数時刻の絵を並べて確認した。ヨルンは重要な沈黙に閉じ目が重なったので、視線をそらす前に瞬きを入れた。ティルダは兄を呼ぶ1.8秒で手が低かったため、両手を顎の横まで上げた。校長が腕を広げる3.35秒で長袖の輪郭が交差していた箇所は、袖の縁をたどる順を修正。モグ翁が土を調べる3.1秒では、爪先と土の隙間を詰め、前掛けの裾で足が隠れすぎないようにした。動きの自然さは制作側の目視判断で、人間と Dots の評価は未実施。iPad 実機も未確認。

## 自動検査

標準の動作量で身長を一律320に指定し、左右それぞれ1/15秒刻みで0〜6秒を描いた。8,190標本で全支点が有限。接地中の足先16,072点で床との縦ずれは0、手首から掌までの距離の変動は0.000006未満。ティルダの跳躍は床から最大約41.6。空中から始まる `land` を除き、開始と終了の同名支点の差は最大約0.384。これはモグ翁の `talk` で、Phase 2.10 の例文が先頭ですでに発音を始めており鼻がわずかに動くため。待機へ厳密につなぐときは台詞の前後で発話量を0にする。数値はキャンバス上の座標単位で、端末の実ピクセル数とは異なる。

ギャラリーの開発者ツールで再計測できる。

```js
(()=>{
  const cv=HV.pen.canvas(480,420),c=cv.getContext('2d');
  const gap=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
  let frames=0, feet=0, drift=0, end=0, hands=0, peak=0;
  for(const id of ['yorn','tilda','odile','mogo'])for(const face of [0,1]){
    for(const action of Motion.actions[id]){
      let first;
      for(let i=0;i<=90;i++){
        c.clearRect(0,0,480,420);
        const p=Motion.draw(c,id,240,375,320,{face,action,t:i/15,level:2}).pts;
        if(!i)first=p;
        for(const [key,v] of Object.entries(p)){
          if(!Number.isFinite(v.x+v.y))throw Error([id,action,i,key]);
          if(i===90&&action!=='land'&&first[key])end=Math.max(end,gap(v,first[key]));
        }
        for(const s of ['','2']){
          const f=p['foot'+s];
          if(f.planted){feet++;drift=Math.max(drift,Math.abs(f.y-375));}
          if(action==='jump')peak=Math.max(peak,375-f.y);
          const arm=r=>gap(r['wrist'+s],r['palm'+s]);
          hands=Math.max(hands,Math.abs(arm(p)-arm(first)));
        }
        frames++;
      }
    }
  }
  return {frames,feet,drift,end,hands,peak};
})()
```
