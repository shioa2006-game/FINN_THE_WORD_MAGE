"""第一章の環境物を調べ、統合前の資料と同じ画角で tmp/visual-inventory42 に出力する。"""
from base64 import b64decode

from playwright.sync_api import sync_playwright

from objects41 import FIXTURE, ROOMS, ROOT

OUT = ROOT / 'tmp' / 'visual-inventory42'

# 登録名と一致する個別の絵を数える。鉤の内部部品 peg や空の描画 none は含めない。
TRACE = r"""({H,scene},rooms)=>{
  const A=H.propArt, saved={}, used=new Set(), places={};
  let count=0;
  try{
    for(const k of Object.keys(H.things)){
      if(typeof A[k]!=='function')continue;
      saved[k]=A[k];
      A[k]=(...args)=>{used.add(k);return saved[k](...args)};
    }
    for(const [room,key] of Object.entries(rooms)){
      const extra=room==='court'?['p1','s1']:room==='hall'?['e2']:[];
      used.clear();
      for(const step of [key,'zz',...extra]){scene(room,step);count++;}
      if(used.size)places[room]=[...used].sort();
    }
  }finally{Object.assign(A,saved)}
  return {count,places};
}"""

# 図の一枠ごとに舞台を初期化する。座標は本編の論理座標、幅は撮影する範囲。
SHEET = r"""({H,W,G,get,scene,apply,frame},second)=>{
  const source=document.querySelector('#view'), scale=source.width/innerWidth;
  const n=second?3:4, w=second?408:303, h=second?195:187, gap=12, margin=24;
  const row=h+62, top=88, out=document.createElement('canvas');
  out.width=2*margin+n*w+(n-1)*gap;
  out.height=top+(second?5:3)*row+margin-gap;
  const c=out.getContext('2d');
  c.imageSmoothingQuality='high';
  function rect(x,y,b,a,col){c.fillStyle=col;c.fillRect(x,y,b,a)}
  function label(x,y,str,size,col='#172d45',align='left',weight=700){
    c.font=weight+' '+size+'px "Yu Gothic UI",Meiryo,sans-serif';
    c.textAlign=align;c.fillStyle=col;c.fillText(str,x,y);
  }
  rect(0,0,out.width,out.height,'#f6f1e6');rect(0,0,out.width,67,'#182f48');
  rect(0,66,out.width,3,'#d7ae66');
  label(margin,43,second?'凍結と石橋の谷　統合後の姿':'第一章の環境物 11 種と噴水の凍結',27,'#fff6de');
  label(out.width-margin,41,'言葉の魔法使いフィン　｜　第一章　v0.2.1　　'+(second?'2 / 2':'1 / 2'),17,'#f9d798','right');
  let i=0;
  function tile(room,id,name,what,cx,cy,b,words='',clear=[]){
    scene(room);
    // 重なる人物・生き物だけを撮影用の場面から外す。
    for(const key of clear) W.drop(key);
    if(words)apply(id,words);
    // 各枠は独立した状態の完成図。切り替え中の前の姿は残さない。
    ObjectArt.vivid.shift.reset();
    G.t=1.85;frame(8);
    const e=get(id),pt=G.screen(cx,cy),v=b*h/w;
    if(words.endsWith('-ig')&&!e.s.ice)throw Error(id+' 未凍結');
    const x=margin+i%n*(w+gap),y=top+Math.floor(i/n)*row;
    rect(x,y,w,h+50,'#fffdf7');
    c.drawImage(source,(pt.x-b/2)*scale,(pt.y-v/2)*scale,b*scale,v*scale,x,y,w,h);
    const extra=!second&&i===11;
    label(x+10,y+h+32,extra?'＋':String(i+1).padStart(2,'0'),16,extra?'#24708a':'#99632a');
    label(x+39,y+h+32,name,19);
    label(x+w-10,y+h+31,what,15,'#52677b','right',600);
    i++;
  }
  const hill=['k1','k2','k3','hu1','hu2'],gorge=['gh1','gh2','gm1'];
  if(!second){
    tile('court','fountain','噴水','中庭',797,440,330);
    tile('court','cpd','水たまり','中庭',1125,611,206);
    tile('gorge','slab','橋のかけら','石橋の谷',905,538,205);
    tile('hill','pond','池','風車の丘',640,579,442,'ak',hill);
    tile('hill','windmill','風車','風車の丘',1230,337,602,'vel',[...hill,'scarecrow']);
    tile('town','forge','鍛冶の炉','ソルベリの町',146,388,292,'ig',['nils']);
    tile('lounge','fireplace','暖炉','談話室',800,367,330);
    tile('hall','hooks','壁の鉤','大広間',800,231,209);
    tile('village','fluff','わたげ','ミルデ村',535,360,146);
    tile('village','bubble','シャボン玉','ミルデ村',250,399,146);
    tile('ruin2','nest','紙の巣','名のない間',1289,554,258,'',['libra']);
    tile('court','fountain','噴水','凍結',797,434,362,'-ig');
  }else{
    tile('court','cpd','水たまり','凍結',1125,604,266,'-ig');
    tile('hill','pond','池','凍結',640,573,488,'ak -ig',hill);
    tile('gorge','slab','橋のかけら','凍結',905,536,282,'ak -ig');
    tile('court','fin','人物','共通の氷',430,449,750,'ak -ig');
    tile('court','lion','石の獅子','共通の氷',1270,463,470,'ak -ig');
    tile('court','cst','石','新素材の霜',850,595,214,'ak -ig');
    for(const [id,words,name,what] of [
      ['river','','通常','両岸の破断面と川の中のかけら'],
      ['river','-ig','谷川の凍結','反射とひび'],
      ['bridge','ak -ig','石橋の凍結','両端の氷とつらら'],
      ['river','-vel','流れの停止','飛び石'],
      ['river','-ak','干上がり','河床・浅い水たまり・魚'],
      ['river','tera','石化','波のかたち'],
      ['bridge','gran','石橋の延長','石床と継ぎ目'],
      ['bridge','sil','つるの橋','葉・床・手すり'],
      ['bridge','nil','影になった石橋','岸と影の境界']
    ])tile('gorge',id,name,what,907,504,711,words,gorge);
  }
  return out.toDataURL('image/webp',.92).split(',')[1];
}"""


def main():
    OUT.mkdir(parents=True, exist_ok=True)
    errors = []
    with sync_playwright() as pw, pw.chromium.launch(channel='msedge') as browser:
        page = browser.new_page(viewport=dict(width=1600, height=900), device_scale_factor=1.6)
        page.on('pageerror', lambda e: errors.append(str(e)))
        page.on('requestfailed', lambda r: errors.append(r.url))
        page.goto((ROOT / 'index.html').as_uri())
        page.wait_for_selector('[data-g=new]')
        fixture = page.evaluate_handle(FIXTURE, ROOMS)
        trace = fixture.evaluate(TRACE, ROOMS)
        places = trace['places']
        kinds = {k for row in places.values() for k in row}
        print(f"{len(ROOMS)}か所・{trace['count']}通りで確認。旧描画は{len(places)}か所・{len(kinds)}種", places)
        assert not kinds, places
        for i, name in enumerate(['objects', 'states']):
            data = fixture.evaluate(SHEET, bool(i))
            (OUT / f'{name}.webp').write_bytes(b64decode(data))
        assert page.evaluate('localStorage.getItem(HV.SAVE_KEY)===null')
        assert not errors, errors


if __name__ == '__main__':
    main()
