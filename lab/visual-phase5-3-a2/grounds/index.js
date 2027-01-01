/* 静止画は一枚の座標系に集約し、雪だけを動かす。図版一覧は縮小後に原寸を保持しない。 */
window.WinterGrounds = ((N,P) => {
  'use strict';
  const root=new URL('plates/',document.currentScript.src),list=[],byId=new Map();
  function add(id,name,labels,note,paint,outside=false){
    const actions=Object.keys(labels);
    const entry={id,name,labels,note,actions,w:1600,h:900,outside};
    list.push(entry);byId.set(id,{entry,paint});
  }
  const winter=(id,name,states,note)=>add(id,name,{...states,original:'第一章'},note,N.winter,true);
  winter('court','学院の中庭',{lit:'夜・点灯',day:'昼',night:'夜・消灯'},'六つの屋根には白い雪。中央の塔だけは、瓦の青が残ります。');
  winter('town','ソルベリの町',{festival:'冬至の市',day:'市の前',after:'市のあと'},'建物のあいだに星飾り。明けた朝は広場の両端に雪が寄ります。');
  winter('village','ミルデ村',{day:'冬の朝'},'家々の軒に細いつらら。玄関の灯りと時計塔を残します。');
  winter('hill','風車の丘',{day:'冬の道'},'朝の光に浮かぶ轍と、雪をかぶった遠くの針葉樹。');
  winter('forest','シダルの森',{day:'冬の森'},'青い木陰に小さな足跡。奥の木立の間だけが明るく開きます。');
  winter('gorge','石橋の谷',{day:'冬の谷'},'絶壁にせり出した雪庇と、滝の凍った流れ。');
  add('lake','みずうみ',{morning:'朝',reflection:'逆さの塔'},'湖岸の奥に白い山。氷の下にだけ映る一本の尖塔の差分があります。',N.north,true);
  add('home','フィンの家',{evening:'夕暮れ',morning:'朝'},'夕日の差しこむ木の壁と朝の窓。炉や食卓のために床を広く取ります。',N.north);
  for(const [id,name] of [['class','ウル語教室'],['hall','大広間'],['library','大図書館'],['greenhouse','大温室'],['lounge','談話室']])
    add(id,name,{day:'冬の窓',original:'第一章'},'室内は第一章のまま。ガラスの外の景色と霜を見比べられます。',N.winter);
  add('dorm','寮の窓',{autumn:'秋',bare:'葉の落ちた枝',first:'初雪'},'同じ窓の三つの季節。枠と枝の位置は固定です。',N.north);
  const tower=(id,name,states,note)=>add(id,name,states,note,N.tower);
  tower('tw1','一層　なくしたもの',{idle:'らせんの棚'},'原画 A ｜ 二段の棚板へ、左上から光を落とします。');
  tower('tw2','二層　言いそびれた言葉',{idle:'小びんの棚'},'原画 A ｜ 光の向きと小びんを置く棚の高さが変わります。');
  tower('tw3','三層　歌われなくなった歌',{idle:'鐘の階段'},'原画 B ｜ 青い高窓を背に、階段の裏から朝が差します。');
  tower('tw4','四層　消えた村',{dark:'灯りの前',lit:'灯りのあと'},'原画 C ｜ 村の模型を置く床と、光を受ける山並み。');
  tower('landing','影の踊り場',{idle:'踊り場',dawn:'朝の麦畑'},'原画 B ｜ 階段の上半分を拡大。窓の外の麦の穂と、四層の床の畝の寄木を見比べられます。');
  tower('tw5','五層　わすれられた約束',{idle:'冷たい部屋',storm:'吹雪',road:'街灯の道'},'原画 D ｜ 窓の外に雪が舞い、二つの灯りが道を探します。');
  tower('tw6','六層　だれも来ない部屋',{idle:'暖かな部屋'},'原画 D ｜ 五層と同じ柱・窓・床。部屋を琥珀色に染めます。');
  tower('tw7','七層　灯りの窓',{night:'夜',mirror:'鏡',dawn:'夜明けの海',morning:'朝'},'原画 E ｜ 高窓の向こうで、雪原が一度だけ海に変わります。');
  const key=(id,a)=>id+'-'+a;
  const plates=list.filter(e=>byId.get(e.id).paint===N.winter).flatMap(e=>e.actions.filter(a=>a!=='original').map(a=>[e.id,a]));
  const files=new Set(plates.map(args=>key(...args))),cache=new Map(),pending=new Map();
  function canvas(){
    const tile=P.canvas(1600,900),c=tile.getContext('2d');
    c.lineJoin=c.lineCap='round';
    return c;
  }
  function bake(id,action){
    const c=canvas(),{entry,paint}=byId.get(id);
    paint(c,id,action||entry.actions[0]);
    return c.canvas;
  }
  function keep(k,tile){
    cache.delete(k);cache.set(k,tile);
    if(cache.size>3)cache.delete(cache.keys().next().value);
    return tile;
  }
  function take(id,action){
    const k=key(id,action);
    return keep(k,cache.get(k)||bake(id,action));
  }
  async function prepare(id,action=byId.get(id).entry.actions[0]){
    const k=key(id,action);
    if(cache.has(k))return take(id,action);
    if(!files.has(k))return take(id,action);
    if(!pending.has(k)){
      const img=new Image();img.src=new URL(k+'.webp'+(id==='court'?'?roof=2':id==='hall'?'?snow=1':''),root);
      pending.set(k,img.decode().then(()=>{
        const c=canvas();c.drawImage(img,0,0,1600,900);
        return keep(k,c.canvas);
      }).catch(()=>take(id,action)).finally(()=>pending.delete(k)));
    }
    return pending.get(k);
  }
  function draw(c,id,t=0,action=byId.get(id).entry.actions[0],options={}){
    c.drawImage(options.plate || take(id,action),0,0);
    if(id==='tw5'&&action==='storm'){
      for(let j=0;j<2;j++){
        const theta=2*Math.PI*t/6+1.63*j;
        const x=800+52*Math.cos(theta),y=268+26*Math.sin(theta);
        P.glow(c,x,y,43,'#ff7920',.93);P.e(c,x,y,5,7,'#ffffbc');
      }
    }
    if(action!=='original'&&byId.get(id).entry.outside&&options.snow!==false)
      N.flakes(c,t,['lit','night','festival'].includes(action));
  }
  // A-1 places.js の配置案のうち、作画と干渉する主な位置だけを試写する。
  const party={
    court:[430,580],hall:[430,580],class:[400,585],library:[400,590],lounge:[560,590],
    greenhouse:[380,590],hill:[350,590],town:[451,603],village:[400,580],forest:[350,590],gorge:[350,590],
    tw1:[400,610],tw2:[400,610],tw3:[300,620],tw4:[280,640],tw5:[330,640],tw6:[360,640],
    tw7:[330,640],landing:[360,640],home:[360,640],lake:[330,640]
  };
  const marks={
    tw1:[[470,470],[600,478],[730,470],[850,474],[970,468],[1090,474],[1210,470],[1330,474],
      [330,236],[500,232],[680,236],[880,232],[1080,234],[1270,236]],
    tw2:[520,640,800,900,1120,1330].map(x=>[x,474]),
    tw3:[[520,500],[700,440],[880,380],[1060,320],[1250,262]],
    tw4:[[420,470],[600,456],[780,470],[960,456],[1140,470],[470,600],[660,612],[960,612],[1150,600],[805,548],[1330,610]],
    tw5:[[800,590],[600,520],[690,478],[800,462],[910,478],[1000,520],[990,640],[610,640],[800,548]],
    tw6:[[1240,470],[800,590],[800,556],[1040,610]],tw7:[[800,560],[1190,470],[1080,560],[1360,540]],
    landing:[[980,540],[720,600]],home:[[1120,480],[1120,452],[930,590],[1040,610],[300,500],[640,330]],
    lake:[[1240,600],[1330,560],[760,610],[560,640],[980,560],[520,560],[700,640]],
    court:[[800,500],[762,420],[620,640]],town:[[300,640],[1040,640],[900,630],[720,600],[1105,344]],
    hill:[[640,600],[470,640]],forest:[[760,560],[900,520],[860,620]],gorge:[[1180,540]],
    class:[620,740,860,980,1100].map(x=>[x,610])
  };
  return {list,party,marks,plates,bake,draw,prepare,clear:()=>cache.clear(),size:()=>cache.size};
})(NorthPaint,HV.pen);
