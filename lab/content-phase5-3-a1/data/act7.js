/* 名の塔　場面をつなぐ判定 */
(function (root) {
  'use strict';
  const C = root.Ch2 || require('./ch2.js');
  // 本筋でプレイヤーの判断を待つところ。札を閉じても同じボタンから続きを選べる。
  C.prompt = w => {
    switch(w.step){
      case 'w3c':return w.F('sorted')&&['授業を終える','lessonDone'];
      case 'w5d':return C.lights(w)&&['この印に決める ・ '+C.shape(C.lights(w)),'signal',C.lights(w)];
      case 'o1c':return ['三人で名のる','doorOpen'];
      case 'o2c':return ['かごに入れる','packed'];
      case 'm1':return w.F('starLit')&&['三つの星を仕上げる','stars',C.stars.map(id=>({light:+!!w.s(id).light,fly:+!!w.s(id).up}))];
      case 'j3b':return ['三人で塔へ','depart'];
      case 'j5b':return ['三人で署名する','signed'];
      case 'y2':return ['学院へ戻る','leaveHome'];
      case 'x1':return ['春休み前の最後の登校日へ','lastDay'];
      case 'x1b':return ['腕に名前を書く','wroteArm'];
    }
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
    wickWet:{t:'ぬれた芯から 湯気が出た。まだ 火はつかない。'},
    spare:{t:'氷の矢印が なくなった！　オーレが 予備を取りつけた。'}
  });
  const standard=C.special;
  C.special=(e,t,ctx)=>{
    const s=e.s, id=e.id, k=(t.neg?'-':'')+t.w, z=ctx.to;
    if(C.lamps.includes(id)){
      if(k==='ruf'||k==='lumi'||k==='ig'&&ctx.place==='lounge'){
        s.light=1;s.fire=+(k==='ig');
        return 'shine';
      }
      if(['-ruf','-ig','-lumi','ak'].includes(k)){
        s.light=s.fire=0;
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
    if((id==='arrowNear'||id==='arrowFar')&&k==='ig'){s.ice=s.wet=1;s.light=s.up=0;return 'spare';}
    if(id==='westPole'&&s.wet&&k==='ig')return 'wickWet';
    if(ctx.place==='west'&&k==='vel'&&z&&['arrowNear','arrowFar'].includes(z.id)&&e.id!==z.id&&!e.d.fixed&&!e.d.person){
      e.x=z.x-86;e.y=z.y+8;e.s.stand=z.id;
      return 'drawn';
    }
    return standard(e,t,ctx);
  };
})(typeof window !== 'undefined' ? window : globalThis);
