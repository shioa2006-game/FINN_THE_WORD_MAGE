# 牛、木人くん、ホコリンの動作設計

[動物のリグ](cow.js) ｜ [木人と綿毛のリグ](creatures.js) ｜ [元の図鑑](../creature-art-phase2-8/README.md) ｜ [展示](index.html)

第一章での出番を [台本](../../js/story.js)、[寄り道](../../js/sides.js)、[魔法への反応](../../js/react.js)、[敵の行動](../../js/bestiary.js) から拾った。[図鑑の動作案](../creature-art-phase2-8/ANIMATION_PLAN.md) に、台詞や戦闘に必要な表情と切り替えを追加した。3種計25動作と、個体ごとの通常を含めた表情18種。まばたき、揺れ、装備の切り替えは数に含めない。

## ミルデ村の牛

[動物原画](../creature-art-phase2-8/animals.js) の白い胴と茶斑を保ち、耳、角、前髪、頬、鼻、舌を首の座標から描く。「もぉ〜〜？」の口を広げたところで脚が順に空をかき、床に戻っても鈴だけもう一往復する。なでたときは目を細めて、舌を二度伸ばす。

- 9動作　`idle` 呼吸と耳・尾、`chew` 反芻、`look` 首振り、`moo` 鳴く、`walk` ゆっくり踏み出して戻る、`float` 浮上と降下、`land` 着地、`pal` なめる、`hit` 急な刺激への反応。
- 7表情　normal、calm、happy、wow、worry、sleepy、pain。まぶた、眉、口、耳や首で表現。sleep は張りを緩めて鼻を下げる。
- 蹄は近前、近後、遠前、遠後の順に `hoof0`〜`hoof3`。図鑑の遠近に沿い、指定高354のとき近い側は床上、遠い側はそこから20だけ画面上方が接地線。胸郭から四肢を伸ばし、前脚の手根は前、後脚の飛節は後ろにたたむ。支持期には位置を固定し、遊脚期だけ次の位置へ運ぶ。`gait` の踏み替え順、地面、歩幅、周期は他の四足動物にも応用できる。
- 首輪の `collar` に鈴の `bellRoot` を留め、鈴の中心 `bell` と鳴り子を同じ軸で振る。gear が偽なら赤い首輪と鈴を一緒に外す。舌の先は `tongue`。相手の手の逆算は呼び出し側の課題。
- 通常の浮遊は6秒中の5.34秒、空中から始まる着地は2.76秒で接地。台本から `float` の量を渡すときは上下動の終了位置と着地の踏み込みを合わせる。必要なら着地の局所時刻の比率を `touch` で指定する。

## 中庭の木人くん

[工芸品の原画](../creature-art-phase2-8/relics.js) の年輪をそのまま的にした。二体のうち礼を返す側は目を閉じて腕を下ろし、突く側は胸の的に光を集めて反対へ体を引く。振り切ったあとは新芽が遅れて揺れる。

- 8動作　`idle` 待機、`bow` 二段の礼、`windup` 攻撃予告、`thrust` 引きから突き、`hit` 被弾、`sway` ばねの振れ、`stop` 停止と復帰、`finish` 腕を広げて終了礼。
- 5表情　normal、brave、wow、happy、sleepy。木の顔の形は固定し、目の光、眉と口の彫りを変える。火を受けると胴の縁に一時的な焦げを表示する。
- 台座の `base` は動かさず、三つの環を持つばねの `spring` から上だけを回す。胸の `target`、肩軸と左右の拳を同じ座標から導く。水平に突いた瞬間に肩と拳の中心が同じ高さになるよう、支柱の傾きを肩の回転で差し引いている。
- 標準の左向きでは1.8秒に引き、3.3秒で `tip` が足元から左へ身長の0.635倍、上へ0.479倍の位置。戦闘の数値処理は持たず、相手の位置や当たり時刻は実演側で決める。

## 大図書館のホコリン

[綿毛の原画](../creature-art-phase2-8/guardians.js) の輪郭に沿って、毛先ほど大きく遅れる曲線を引く。芯の広がり、手を縮める量、飛び上がる高さは別々に制御する。縮めるだけでは床に残り、風に乗ったときに目を細めて浮く。

- 8動作　`idle` 小さな浮遊、`look` きょろきょろ、`shrink` すくむ、`roll` 左へ転がって戻る、`ram` 体当たり、`hit` 被弾、`drift` 風に乗る、`calm` 鎮まって遠ざかる。
- 6表情　normal、wow、worry、happy、pain、sleepy。体当たりの直前は頬に手を寄せ、3.3秒の攻撃では瞬きの周期が重なっても目を開く。
- `body` は移動する芯。`tip` は輪郭の二次曲線を回転後の水平方向に射影し、端点と極値から求めた先端。自前の影は横移動に追従し、浮いても `shade` は床上。図書館の奥で飛んでいる二体は影を外す。退場は最後に姿も影も消える片道の演出。

## 制作側の確認と修正

Windows 上の専用 Edge で、原画との並列比較、連続時刻、各表情を確認した。浮遊中の牛の腰の二重線を直し、前後の脚と独立した鈴の接続を確認した。木人の傾きが最大のときに支柱が環からはみ出す問題は、軸受けまでの長さに直した。ホコリンは1.8秒の身構えで両手が目にかかった。頬の下へ寄せ、3.3秒の攻撃で瞳が閉じる問題と、影が出発点に残る問題も直した。

全25動作を左右2方向、標準の動作量で0秒から6秒まで1/30秒ずつ描いた。9,050標本の全支点が有限。接地と判定された10,618個の蹄で、接地線との縦ずれ、同じ蹄の連続支持中のずれはともに0。首輪と鈴の根の位置ずれ、台座のずれ、綿毛の影の高さのずれも0。肩から拳・先端まで、鈴の根から中心までの長さの誤差は最大6×10⁻¹⁴未満。空中から始まる `land` と退場する `calm` を除く23動作では開始と終了の同名支点の距離が最大7×10⁻¹⁴未満。図鑑の各原寸で比較した値。実際に人が自然な動きに感じるかは、別途観察が必要。

再現はギャラリーのブラウザー開発者ツールで次を実行する。

```js
(()=>{
 const cv=HV.pen.canvas(480,350),c=cv.getContext('2d'),max=Math.max,abs=Math.abs;
 let count=0, foot=0, links=0, distance=0, height=0, pinError=0,ground=0, snap=0, endpoints=0;
 const gap=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
 for(const id of ['cow','mokujin','hokori'])for(const face of [0,1]){
   const h=Atlas.data[id].height;
   for(const action of Motion.actions[id]){
     let first,prev;
     for(let i=0;i<=180;i++){
       c.clearRect(0,0,480,350);
       const pts=Motion.draw(c,id,200,300,h,{face,action,t:i/30}).pts;
       for(const [key,p] of Object.entries(pts)){
         if(!Number.isFinite(p.x+p.y))throw Error([id,action,key,i]);
         if(id==='cow'&&/^hoof\d$/.test(key)&&p.planted){
           const y=+key[4]<2?300:280;
           ground=max(ground,abs(p.y-y));
           const last=prev?.[key];
           if(last?.planted)foot=max(foot,gap(last,p));
           links++;
         }
         if(id==='mokujin'&&key==='base')snap=max(snap,gap(p,{x:200,y:300}));
         if(i===180&&action!=='land'&&action!=='calm'&&first[key])endpoints=max(endpoints,gap(first[key],p));
       }
       if(id==='cow'){
         pinError=max(pinError,gap(pts.collar,pts.bellRoot));
         distance=max(distance,abs(gap(pts.collar,pts.bell)-25));
       }
       if(id==='mokujin')distance=max(distance,abs(gap(pts.shoulder,pts.tip)-136),abs(gap(pts.shoulderR,pts.fistR)-110));
       if(id==='hokori')height=max(height,abs(pts.shade.y-300));
       if(!i)first=pts;
       prev=pts;count++;
     }
   }
 }
 return {count,links,foot,ground,pinError,distance,snap,height,endpoints};
})()
```
