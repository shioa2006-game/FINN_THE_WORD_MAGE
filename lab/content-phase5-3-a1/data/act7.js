/* 名の塔　場面をつなぐ判定 */
(function (root) {
  'use strict';
  const C = root.Ch2 || require('./ch2.js');
  // 判断を待つ場面。対象・会話・確定条件を一緒に定義し、星は仕上げた瞬間の姿を写し取る。
  C.decisions = {
    w3c:{people:['morten'], speaker:'morten', mood:'happy', flag:'lessonDone', ready:w=>w.F('sorted'),
      ask:'同じ印の 三つが そろったね。もう少し、配ってみるかい？',
      stay:'もう少し試す', label:'授業を終える'},
    o1c:{objects:['towerdoor'], flag:'doorOpen', label:'三人で名のる'},
    o2c:{objects:['lostsock'], flag:'packed', label:'かごに入れる'},
    m1:{objects:C.stars, flag:'stars', ready:w=>w.F('starLit')&&!C.pale(w),
      value:w=>C.stars.map(id=>({light:+!!w.s(id).light,fly:+!!w.s(id).up})), label:'三つの星を仕上げる'},
    j3b:{people:['lotta','nils'], chat:true, flag:'depart', ask:'二人とも、もう 塔へ 行けそう？',
      stay:'もう少し支度をする', label:'三人で塔へ'},
    j5b:{objects:['guestbook'], flag:'signed', label:'三人で署名する'},
    y2:{people:['einar','greta','yorn','tilda'], chat:true, flag:'leaveHome', ask:'そろそろ 学院へ 戻ろうかな。',
      stay:'もう少し家族と話す', label:'学院へ戻る'},
    x1:{objects:['fireplace'], flag:'lastDay', ask:'暖炉の前で 過ごせるのも あと少し。最後の点呼の 前の晩まで 進める？',
      stay:'自由時間を続ける', label:'春休み前の最後の登校日へ', accept:'進む'},
    x1b:{people:['pupilB'], chat:true, speaker:'pupilB', flag:'wroteArm', value:w=>w.F('day')||1, ask:'……なあ、フィン。ペン、ここに あるぞ。',
      stay:'もう少し話す', label:'ペンを 受け取る'}
  };
  C.decision = (w,id) => {
    const d=C.decisions[w.step];
    if(d && (d.people||d.objects).includes(id) && !w.F(d.flag) && (!d.ready||d.ready(w)))return d;
  };
  // 詠唱の順番ではなく、窓から見える最後の状態で答えを決める。
  C.lanternLit = e => !!(e && !e.gone && C.lit(e.s));
  const lantern = w => w.g(w.step==='j7'?'towerLamp':'marketLamp');
  C.lanternAnswer = w => {
    const e=lantern(w);
    return C.lanternLit(e) && !!e.s.up===(w.step!=='w5c');
  };
  C.lanternHint = w => {
    const e=lantern(w),s=e?.s||{}, down=w.step==='w5c', tower=w.step==='j7';
    const first=tower?'オーケが 見ているのは、こっちの窓だ。':down?'塔の灯りは、まだ 上のほうに いるよ。':
      w.step==='w5d'?'偶然かな？　さっきと 同じことを もう一度。':'遠くからも 見えるようにするには？';
    if(s.hid)return [first,'窓辺には 影だけが 残っている。','影に ノン・ニルを かけて、ランタンを もどそう。'];
    if(!C.lanternLit(e)){
      const how=s.ice?'イグで とかし、かわかしてから 火を つけよう。':s.wet?'イグで かわかして、もう一度 イグ。':'ランタンに イグを かけよう。';
      return [first,s.up?'浮かんでいても、暗いと 見えないよ。':'窓辺の 小さなランタンに 灯りが いるね。',how+(w.knows?.('lumi')?'　ルミの光でも いいよ。':'')];
    }
    if(down)return [first,'こちらが 下りたら、向こうは どうするかな？','灯りは そのままで、ランタンに ノン・ルフ。'];
    return [first,tower?'道の灯りは そのまま。そばに 小さなランタンが あるよ。':'灯りが 動いたら 気づいてくれるかも。',s.heavy?'重さを 取るのに ルフ。もう一度 ルフで 浮かべよう。':'ランタンに ルフを かけて、窓の外を 見よう。'];
  };
  // 西口の道しるべ。町に近い順。どう光らせたかは問わず、四つとも見えているかだけを数える。
  C.ARROWS = ['arrow1','arrow2','arrow3','arrow4'];
  C.arrowLit = (w,id) => {
    const arrow=w.g(id);
    return !!(arrow && !arrow.s.hid && arrow.s.ice && (arrow.s.light ||
      w.ents.some(e=>e.s.stand===id&&!e.gone&&C.lit(e.s))));
  };
  C.arrowsLit = w => C.ARROWS.filter(id=>C.arrowLit(w,id)).length;
  // 上映する演目。まだ無い・読み込めないときは stage の合図を舞台で流す。set は到着後の印。
  C.films = {road:{stage:['cart','sleigh'],set:['passed1','passed2']},founders:{stage:[],set:[]}};
  Object.assign(C.EV,{
    deliver:{t:'{n}が、ぴったり 持ち主のところへ！'},
    returned:{t:'「それ、ぼくのじゃないよ！」　{n}が 飛んで戻った。'},
    guideLight:{t:'道の灯りは 揺るがない。帰ってくる人を 待っている。'},
    scorched:{t:'{n}の端が ちりっと 焦げた。火は 熱すぎるみたい。'},
    spare:{t:'氷の矢印が なくなった！　オーレが 予備を取りつけた。'},
    mounted:{t:'{n}は、台に しっかり はまっている。'}
  });
  const standard=C.special;
  C.special=(e,t,ctx)=>{
    const s=e.s, id=e.id, k=(t.neg?'-':'')+t.w, z=ctx.to;
    // 高い窓の灯台は旅人のための常灯。手元で動かすランタンとは別のもの。
    if(id==='lampwindow')return k==='lumi'?'shine':'guideLight';
    if(e.d.owner&&k==='vel'&&ctx.dest){
      if(ctx.dest===e.d.owner){
        [e.x,e.y]=e.d.dest;
        s.up=0;s.returned=1;
        return 'deliver';
      }
      if(C.owners.includes(ctx.dest))return 'returned';
    }
    if(e.kind==='starPaper'&&k==='ig'&&!s.wet){s.burnt=1;return 'scorched';}
    if(e.d.iceArrow&&k==='ig')return 'spare';
    if(e.d.iceArrow&&k==='vel')return 'mounted';
    if(ctx.place==='west'&&k==='vel'&&z?.d.iceArrow&&!e.d.fixed&&!e.d.person){
      e.x=z.x-86;e.y=z.y+8;e.s.stand=z.id;
      return 'drawn';
    }
    return standard(e,t,ctx);
  };
})(typeof window !== 'undefined' ? window : globalThis);
