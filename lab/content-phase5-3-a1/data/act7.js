/* 名の塔　場面をつなぐ判定 */
(function (root) {
  'use strict';
  const C = root.Ch2 || require('./ch2.js');
  // 判断を待つ場面。対象・会話・確定条件を一緒に定義し、印や星は決めた瞬間に写し取る。
  C.decisions = {
    w3c:{people:['morten'], speaker:'morten', mood:'happy', flag:'lessonDone', ready:w=>w.F('sorted'),
      ask:'同じ印の 三つが そろったね。もう少し、配ってみるかい？',
      stay:'もう少し試す', label:'授業を終える'},
    w5d:{people:['lotta','nils'], chat:true, flag:'signal', ready:C.lights, value:C.lights,
      ask:w=>'いま 光っているのは、'+C.shape(C.lights(w))+'。この形を 四人の印に しようか？',
      stay:'灯りを変えてみる', label:'この印に決める'},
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
  C.arrive = (w,n) => {
    const id=n===1?'arrowNear':'arrowFar', arrow=w.g(id);
    if(!arrow||arrow.s.hid||!arrow.s.ice)return '';
    const marker=w.ents.some(e=>e.id!==id&&!e.s.hid&&!e.gone&&(e.s.light||e.s.fire)&&e.s.stand===id);
    if(!arrow.s.light&&!marker)return '';
    if(n===2&&!arrow.s.up&&!w.F('snowclear'))return 'blocked';
    return 'pass';
  };
  Object.assign(C.EV,{
    deliver:{t:'{n}が、ぴったり 持ち主のところへ！'},
    returned:{t:'「それ、ぼくのじゃないよ！」　{n}が 飛んで戻った。'},
    shutter:{t:'{n}の 小戸を閉めた。'},
    scorched:{t:'{n}の端が ちりっと 焦げた。火は 熱すぎるみたい。'},
    spare:{t:'氷の矢印が なくなった！　オーレが 予備を取りつけた。'}
  });
  const standard=C.special;
  C.special=(e,t,ctx)=>{
    const s=e.s, id=e.id, k=(t.neg?'-':'')+t.w, z=ctx.to;
    if(C.lamps.includes(id)){
      if(k==='ruf'||k==='lumi'||k==='ig'){
        s.light=1;s.fire=+(k==='ig');s.borrowed=0;
        return 'shine';
      }
      if(['-ruf','-ig','-lumi','ak'].includes(k)){
        s.light=s.fire=s.borrowed=0;
        return 'shutter';
      }
    }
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
    if(ctx.place==='west'&&k==='vel'&&z&&['arrowNear','arrowFar'].includes(z.id)&&e.id!==z.id&&!e.d.fixed&&!e.d.person){
      e.x=z.x-86;e.y=z.y+8;e.s.stand=z.id;
      return 'drawn';
    }
    return standard(e,t,ctx);
  };
})(typeof window !== 'undefined' ? window : globalThis);
