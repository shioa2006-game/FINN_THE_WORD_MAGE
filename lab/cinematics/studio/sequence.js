/* 本編の進行と、個別試写の登録順を分ける。追加方法は docs/SEQUENCE.md。 */
(() => {
  'use strict';
  // 一覧では原画と演目を読み込まない。長編の題名・章は既存の Film.catalog を参照。
  const features={
    words:{legacy:'①',cut:4,dur:22.4,scene:'ミルデ村の魔法、粉ひきとパン屋と鍛冶屋。少年フィンの物語が始まる。'},
    departure:{legacy:'②',cut:3,dur:43,after:'1-v2-land',scene:'祖父に見送られ、村からハルヴェルン魔法学院へ。'},
    home:{legacy:'③',cut:3,dur:48,after:'1-b2-words',scene:'リブラが返した言葉が夜空を渡り、三人が見上げる。'},
    autumn:{legacy:'④',cut:2,dur:23.2,scene:'寮の窓に映る季節と、毎朝ニルスを呼ぶロッタの声。'},
    road:{legacy:'⑤',cut:5,dur:40.8,after:'2-j2-arrow',scene:'西口の四つの矢印。吹雪の中をトナカイと二台のそりが駆ける。'},
    founders:{legacy:'⑥',cut:1,dur:41,after:'2-j7-wait',scene:'名の塔の主が語る学院創立の冬。帰り道を照らす窓辺のランプ。'}
  };
  const branches=new Set(['1-r3-kneel','1-r3-heal','1-r3-bow','2-w2-morten','2-j2-arrow','2-j6-crack']);
  const alternatives=new Set(['2-j2-cart','2-j2-sleigh']);
  const labels=e=>{
    if(alternatives.has(e.id))return ['代替'];
    if(branches.has(e.id))return ['分岐'];
    if(e.side||e.id==='2-xx-beside')return ['任意'];
    return [];
  };
  const chapters=new Map();
  function section(n){
    if(!chapters.has(n))chapters.set(n,{name:'第'+n+'章',items:[]});
    return chapters.get(n);
  }
  for(const e of Shorts.list){
    const {id,name,kind,scene,dur,number}=e;
    section(e.chapter).items.push({id,name,kind,scene,dur,legacy:number,tags:labels(e),
      image:'images/shorts/'+id+'.webp?v='+Shorts.thumbs});
  }

  // 旧台帳で章末にまとまっていた寄り道と、操作より先に見せる名札を移す。
  function before(chapter,target,match){
    const group=section(chapter), moved=group.items.filter(e=>match(e.id));
    if(!moved.length)return;
    const rest=group.items.filter(e=>!match(e.id));
    const i=rest.findIndex(e=>e.id===target);
    if(i<0)throw Error('ギャラリーの挿入先がありません　'+target);
    rest.splice(i,0,...moved);
    group.items=rest;
  }
  before(1,'1-n1-papers',id=>id==='1-s-cat');
  before(2,'2-w4-found',id=>id==='2-w4-first-tag');
  const errands=new Set(Shorts.list.filter(e=>e.chapter===2&&e.step==='e1'&&e.side).map(e=>e.id));
  before(2,'2-e1b-letters',id=>errands.has(id));
  before(2,'2-q1-bells',id=>id==='2-s-board');
  before(2,'2-x1b-write',id=>id==='2-j7b-sea');

  for(const e of Film.catalog){
    const group=section(Number(e.chapter.slice(2))), meta=features[e.id];
    if(!meta)throw Error('長編の掲載位置を指定してください　'+e.id);
    const {after,cut,dur,scene,legacy=''}=meta;
    group.name=e.chapterName;
    const at=after?group.items.findIndex(item=>item.id===after)+1:0;
    if(after&&!at)throw Error('ギャラリーの挿入元がありません　'+after);
    group.items.splice(at,0,{id:e.id,name:e.name,kind:'film',dur,scene,legacy,tags:[],
      image:'images/'+e.id+'-'+String(cut).padStart(2,'0')+'.webp?v='+(e.thumbVersion||'1')});
  }
  // 絞り込みを行う前に一度だけ採番。個別試写のID・旧番号・並び順は変更しない。
  window.GalleryEntries=[...chapters.keys()].sort((a,b)=>a-b).flatMap(chapter=>{
    const {name:chapterName,items}=chapters.get(chapter);
    return items.map((e,i)=>({...e,chapter,chapterName,number:String(i+1).padStart(2,'0')}));
  });
})();
