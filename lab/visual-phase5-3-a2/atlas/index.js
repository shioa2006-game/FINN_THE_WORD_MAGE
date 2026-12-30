/* 画室への公開口。静止画は第一章と同じ 2 倍を上限に、最近使った二面だけ保持。 */
((A,H)=>{
  'use strict';
  const plates=new Map();
  A.cache=(c,k,paint)=>{
    const z=c.getTransform(),s=Math.hypot(z.a,z.b)>1.05?2:1;
    const key=k+s;
    let plate=plates.get(key);
    if(!plate){
      while(plates.size>=2){
        const [id,discard]=plates.entries().next().value;
        discard.width=discard.height=1; plates.delete(id);
      }
      plate=H.pen.canvas(1000*s,520*s);
      const b=plate.getContext('2d');
      b.scale(s,s);
      b.lineJoin=b.lineCap='round';
      paint(b);
    }
    plates.delete(key);plates.set(key,plate);
    c.drawImage(plate,0,0,1000,520);
  };
  const item=(id,name,labels,note)=>({id,name,w:1000,h:520,actions:Object.keys(labels),labels,note});
  const list=[
    item('region','ハルヴェルン地方・冬',A.regionLabels,'屋根の雪、川の東の麦畑、返事をする絵と、家に帰る灯り。'),
    item('tower','名の塔・断面',A.towerLabels,'歩いた層の窓がともる。五層と六層の間で断面の間隔を比較。'),
    item('seventh','第一章・クリア後',{idle:'七本目',before:'比較・六本の頃'},'DEC-126。第一章の地形に重ねる一本。ほかのふしぎはそのまま。')
  ];
  window.WinterMaps={
    list,places:A.places,rooms:A.rooms,landing:A.landing,windows:A.returns,seventh:A.seventh,
    clear(){for(const k of plates.values())k.width=k.height=1;plates.clear();},
    bytes(){return [...plates.values()].reduce((n,k)=>n+k.width*k.height*4,0);},
    draw(c,id,t=0,key='idle',options={}){
      c.save();
      try{
        c.lineJoin=c.lineCap='round';
        c.beginPath();c.rect(0,0,1000,520);c.clip();
        if(id==='tower')A.tower(c,t,key,options);
        else if(id==='region'||id==='seventh')A.region(c,t,key,options,id==='seventh');
      }finally{c.restore();}
    }
  };
})(window.WinterMapArt,window.HV);
