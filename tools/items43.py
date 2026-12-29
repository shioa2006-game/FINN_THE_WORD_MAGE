"""Phase 4.3-C。専用 Edge で 4d85232 と現行の持ち物、装備、保存を比較。
python -B tools/items43.py
図版は tmp/items43/ に生成。旧版の取得には当該コミットを含む Git 履歴が必要。
"""
from base64 import b64decode, b64encode
from io import BytesIO
from re import findall
from subprocess import check_output
from urllib.parse import urlsplit
from zipfile import ZipFile

from playwright.sync_api import sync_playwright

from objects41 import ROOT, ROOMS, FIXTURE

BASE = '4d85232'
OUT = ROOT / 'tmp' / 'items43'


def old_game(page):
    # 読み取り専用。ルートの HTML と、そこで指定した CSS、JS だけをメモリに用意。
    html = check_output(['git', 'show', BASE+':index.html'], cwd=ROOT).decode()
    files = findall(r'(?:href|src)="((?:lab|css|js)/[^"?]+\.(?:js|css))', html)
    archive = check_output(['git', 'archive', '--format=zip', BASE, '--', 'index.html', *files], cwd=ROOT)
    bundle = ZipFile(BytesIO(archive))

    def serve(route):
        name = urlsplit(route.request.url).path[1:]
        types = {'html':'text/html', 'js':'text/javascript', 'css':'text/css'}
        route.fulfill(content_type=types[name.split('.')[-1]]+'; charset=UTF-8', body=bundle.read(name))
    page.route('**/*', serve)
    page.goto('http://127.0.0.1/index.html')


# どちらも本編で作ったカードと、同一動作・同一時刻の舞台原画を使う。
SHOOT = r"""({scene,H,W,G,get,frame})=>{
  scene('court','zz');
  const s=H.S, E=H.gear.EQ;
  s.bag=Object.keys(E).filter(k=>k!=='none');
  H.book.open('gear');
  const cards=[...document.querySelectorAll('.it .goods')];
  const capture=cards.map(icon=>{
    const k=icon.parentElement.dataset.e||icon.parentElement.dataset.stock;
    const def=E[k]||H.gear.ITEMS[k];
    return {k,name:def.name,slot:def.slot||'item',icon:icon.toDataURL()};
  });
  const sheet=document.querySelector('#over .bd');
  // カードの生成と画素化。カードの外のUI更新・ブラウザ合成は含めない。
  const cv=H.pen.canvas(544,34),ctx=cv.getContext('2d',{willReadFrequently:true});
  function measure(reopen){
    const ms=[];
    let box=sheet.cloneNode(true);
    for(let n=0;n<40;n++){
      if(reopen)box=sheet.cloneNode(true);
      box.querySelectorAll('canvas').forEach(x=>x.remove());
      const start=performance.now();
      H.paintItems(box);
      box.querySelectorAll('canvas').forEach((q,i)=>ctx.drawImage(q,i*32,0,32,32));
      ctx.getImageData(0,0,544,34);
      if(n>=5)ms.push(performance.now()-start);
    }
    ms.sort((a,b)=>a-b);
    return [ms[17],ms[33]];
  }
  const fresh=measure(true),repeat=measure(false);
  document.querySelector('#over').close();
  for(const item of capture){
    const wand=item.slot==='staff';
    if(!wand&&item.slot!=='robe')continue;
    scene('court','zz');
    const f=get('fin');
    f.staff=wand?E[item.k].look:'plain';f.robe=wand?'cape':E[item.k].look;
    // 服は頭から裾、杖は発射点から手首までを切り出す。
    frame(8);if(wand){f.cast=1;frame(16)}
    const image=H.pen.canvas(440,440),c=image.getContext('2d');
    c.fillStyle=H.pen.lg(c,30,0,80,440,'#e8f3f9','#e9dcba');c.fillRect(0,0,440,440);
    if(wand){
      c.translate(340,155);c.scale(6,6);c.translate(-f._tip.x,-f._tip.y);
    }else{
      c.translate(219,442);c.scale(1.58,1.58);
    }
    H.castArt.draw(c,f,G.t);
    item.stage=image.toDataURL();
  }
  return {capture,fresh,repeat};
}"""

COMPOSE = r"""async ([before,after,view])=>{
  const out=HV.pen.canvas(...(view==='icons'?[1552,752]:[1472,1034]));
  const c=out.getContext('2d'),ink='#20314a',green='#185f58',cream='#fbf6e9';
  const word=(s,x,y,z,color=ink)=>{
    c.font='bold '+z+'px "BIZ UDPGothic","Yu Gothic UI",sans-serif';
    c.fillStyle=color;c.textAlign='center';c.fillText(s,x,y);
  };
  const box=(x,y,w,h,r=0)=>HV.pen.rr(c,x,y,w,h,r,'#fffdf8','#decead',1);
  const draw=async(src,x,y,w)=>{
    const a=new Image();a.src=src;await a.decode();c.drawImage(a,x,y,w,w);
  };
  c.fillStyle=cream;c.fillRect(0,0,out.width,out.height);
  c.fillStyle=ink;c.fillRect(0,0,out.width,54);
  c.imageSmoothingQuality='high';
  if(view==='icons'){
    word('第一章　もちもの 17 点　　各枠の左が変更前、右が変更後　　小図は 35 px 表示',776,35,22,cream);
    for(const [i,a] of after.entries()){
      const x=12+(i%6)*256+(i>=12?128:0),y=64+226*Math.floor(i/6);
      box(x,y,248,218,10);word(a.name,x+124,y+29,16);
      await draw(before[i].icon,x+6,y+44,112);await draw(a.icon,x+130,y+44,112);
      for(const [j,img] of [before[i],a].entries()){
        await draw(img.icon,x+21+j*122,y+166,35);
        word(j?'変更後':'変更前',x+88+j*122,y+189,14,j?green:ink);
      }
    }
  }else{
    word('第一章　杖と外套　　左から挿絵、変更前の舞台、変更後の舞台',736,35,22,cream);
    for(const [i,a] of after.slice(0,10).entries()){
      const x=16+i%2*724,y=64+Math.floor(i/2)*193;
      box(x,y,714,185,10);
      word(a.name,x+107,y+32,19,green);
      await draw(a.icon,x+43,y+43,128);
      for(const [j,img] of [before[i],a].entries()){
        const z=x+238+241*j,t=y+6;
        c.save();c.beginPath();c.rect(z,t,208,173);c.clip();
        await draw(img.stage,z,t-(a.slot==='robe'?1:6),208);
        c.restore();
      }
    }
  }
  return out.toDataURL('image/webp',.94).split(',')[1];
}"""

# 本編と同じ骨格で、手首と魔法の始点に差が出ていないことを照合。
PINS = r"""()=>{
  const u=Uniform.gear,result=[],ctx=HV.pen.canvas(330,330).getContext('2d');
  const keys=slot=>Object.keys(HV.gear.EQ).filter(k=>HV.gear.EQ[k].slot===slot);
  try {
    for(const staff of keys('staff'))for(const robe of keys('robe')){
      Uniform.gear={...u,staff,robe};
      for(const face of [0,1])for(const action of ['idle','walk','ready','cast','float','fail']){
        for(const t of [.1,1.5,2.85,3.31,4.4,6]){
          const {pts}=Motion.draw(ctx,'fin',164,292,250,{action,t,face,lod:1,raw:true});
          const {tip,grip,wrist}=pts;
          result.push([tip.x,tip.y,grip.x,grip.y,wrist.x,wrist.y]);
        }
      }
    }
  }finally{Uniform.gear=u}
  return result;
}"""

# 立位から膝をつくまで。制服を基準に、長い裾が床の下へ抜けていないか確認。
FALL = r"""()=>{
  const out=HV.pen.canvas(1040,830),a=out.getContext('2d');
  const c=HV.pen.canvas(420,360).getContext('2d',{willReadFrequently:true});
  const orig=Uniform.gear,keys=slot=>Object.keys(HV.gear.EQ).filter(k=>HV.gear.EQ[k].slot===slot);
  const robes=keys('robe'),staves=keys('staff'),base={};
  a.fillStyle='#f8efd9';a.fillRect(0,0,out.width,out.height);
  a.fillStyle='#21364d';a.fillRect(0,0,out.width,45);
  a.fillStyle='#fff5da';a.textAlign='center';a.font='bold 18px "Yu Gothic UI"';
  let n=0,minGap=Infinity;
  try{
    for(const [i,robe] of robes.entries()){
      Uniform.gear={...orig,staff:'kage',robe};
      const x=130+i*260;
      a.fillText(HV.gear.EQ[robe].name,x,30);
      for(const [j,fall] of [0,.72,1].entries()){
        const y=342+223*j;
        a.fillStyle='#b47951';a.fillRect(x-108,y,216,1);a.fillStyle='#fff5da';
        Motion.draw(a,'fin',x,y,266,{action:'idle',fall,face:j===1?1:0,t:2,raw:true});
      }
      for(const staff of staves)for(const fall of [.5,.7,.78,.84,.9,.96,1])for(const t of [0,1,2]){
        Uniform.gear={...orig,staff,robe};
        c.clearRect(0,0,420,360);
        const {pts}=Motion.draw(c,'fin',210,300,266,{action:'idle',fall,t,raw:true,shadow:false});
        minGap=Math.min(minGap,300-pts.tip.y);
        const pixels=c.getImageData(0,300,420,45).data;
        let low=0;
        for(let j=3;j<pixels.length;j+=4)if(pixels[j]>=100)low=Math.floor(j/1680)+1;
        const key=[staff,fall,t].join('/');
        if(robe==='seifuku')base[key]=low;
        if(low>base[key])throw Error(robe+' '+key+' '+low+' > '+base[key]);
        n++;
      }
    }
  }finally{Uniform.gear=orig}
  return [n,minGap,out.toDataURL('image/webp',.93).split(',')[1]];
}"""


def open_game(browser, errors, w=1600, h=900, old=False, touch=False):
    p = browser.new_page(viewport={'width':w, 'height':h}, has_touch=touch)
    p.set_default_timeout(12000)
    p.on('pageerror', lambda e: errors.append(str(e)))
    p.on('requestfailed', lambda r: errors.append((r.url,r.failure)))
    if old:
        old_game(p)
    else:
        p.goto((ROOT/'index.html').as_uri())
    p.wait_for_selector('[data-g=new]')
    return p, p.evaluate_handle(FIXTURE, ROOMS)


def compare(browser, errors):
    a, old = open_game(browser, errors, old=True)
    u = old.evaluate(SHOOT)
    pins = a.evaluate(PINS)
    assert len(pins) == 6*4*2*6*6
    # 旧版の装備画面から保存。このテストのブラウザだけで使う。
    save = old.evaluate("""({scene,H})=>{
      scene('court','zz');
      H.noSave=0;H.S.coin=500;H.S.bag=Object.keys(H.gear.EQ).filter(k=>k!=='none');
      H.book.open('gear');
      for(const k of ['kazakiri','koke','ring'])document.querySelector('[data-e='+k+']').click();
      return localStorage.getItem(H.SAVE_KEY);
    }""")
    a.context.close()
    b, now = open_game(browser, errors)
    v = now.evaluate(SHOOT)
    assert pins == b.evaluate(PINS), '杖先・握り・手首の座標が変化'
    assert len(u['capture']) == len(v['capture']) == 17
    for data in (u, v):
        assert len(set(item['icon'] for item in data['capture'])) == 17
        print('札17点・生成と縮小の中央値 / 95百分位　初回、連続', *[[round(t,2) for t in data[k]] for k in ('fresh','repeat')], 'ms')
    for left,right in zip(u['capture'],v['capture']):
        assert left['k']==right['k'] and left['name']==right['name'] and left['icon']!=right['icon']
    for key, mode in [('items','icons'), ('items-stage','gear')]:
        data = b.evaluate(COMPOSE,[u['capture'],v['capture'],mode])
        (OUT/f'{key}.webp').write_bytes(b64decode(data))
    print('挿絵17点、杖・外套10点、杖先・握り・手首', len(pins), '姿勢')
    n,gap,image=b.evaluate(FALL)
    assert n==504 and gap>0
    (OUT/'items-fall.webp').write_bytes(b64decode(image))
    print('裾の接地',n,'姿勢、杖先の床からの最短距離',round(gap,2))
    b.evaluate('s=>localStorage.setItem(HV.SAVE_KEY,s)',save)
    resume(b,'kazakiri','koke','ring')
    b.context.close()


def resume(p,staff,robe,charm):
    p.reload()
    p.wait_for_selector('[data-g=cont]')
    p.evaluate('HV.speed=20')
    p.locator('[data-g=cont]').click()
    p.wait_for_function("()=>HV.world.place==='court'&&!!HV.world.get('fin')&&!HV.busy()")
    assert p.evaluate('HV.S.eq')==dict(staff=staff,robe=robe,charm=charm)
    assert p.evaluate("""()=>{
      const f=HV.world.get('fin'),s=HV.S.eq,E=HV.gear.EQ;
      return f.staff===E[s.staff].look&&f.robe===E[s.robe].look&&HV.S.v===1;
    }""")


def ui(browser, errors, w, h, touch):
    p,q=open_game(browser,errors,w,h,touch=touch)
    def use(selector):
        button=p.locator(selector)
        button.evaluate("el=>el.scrollIntoView({block:'center'})")
        if touch:
            button.tap()
        else:
            button.click()
    q.evaluate("""({scene,H})=>{
      scene('court','zz');H.S.coin=500;H.noSave=0;H.book.shop();
    }""")
    assert p.locator('.goods').count()==7
    if w==844:
        shop=p.screenshot(animations='disabled')
    use('.it[data-i=kona]')
    use('.it[data-e=kashi]')
    assert p.evaluate('[HV.S.coin,HV.S.items.kona,HV.S.eq.staff]')==[443,1,'kashi']
    p.evaluate("""()=>{
      HV.S.bag=Object.keys(HV.gear.EQ).filter(k=>k!=='none');
      HV.book.open('gear');
    }""")
    if w==844:
        book=p.screenshot(animations='disabled')
        data=p.evaluate("""async shots=>{
          const out=HV.pen.canvas(844,784),ctx=out.getContext('2d');
          for(const [i,src] of shots.entries()){
            const a=new Image();a.src='data:image/png;base64,'+src;await a.decode();
            ctx.drawImage(a,0,i*394);
          }
          return out.toDataURL('image/webp',.94).split(',')[1];
        }""",[b64encode(s).decode() for s in [shop,book]])
        (OUT/'items-ui.webp').write_bytes(b64decode(data))
    n=p.locator('.goods').count()
    assert n==17 and p.locator('.it[data-e=none] canvas').count()==0
    wh=p.evaluate("""()=>{
      const sheet=document.querySelector('#over .sheet');
      const ok=[...sheet.querySelectorAll('.goods')].every(x=>{
        const r=x.getBoundingClientRect(),a=x.parentElement.getBoundingClientRect();
        return x.width===128&&x.height===128&&r.width>26&&r.left>=a.left&&r.right<=a.right&&r.top>=a.top&&r.bottom<=a.bottom;
      });
      return [ok&&sheet.scrollWidth<=sheet.clientWidth+1,sheet.querySelector('.goods').getBoundingClientRect().width];
    }""")
    assert wh[0],wh
    canvases=p.evaluate_handle("()=>[...document.querySelectorAll('.goods')]")
    for key in ['mebae','hiuchi','kazakiri','inazuma','kage','seifuku','tabi','koke','seven','tategami','muffler','ame','none','ring']:
        use('.it[data-e='+key+']')
        assert p.locator('.it.eqd[data-e='+key+']').count()==1
        assert p.locator('.goods').count()==17
        assert canvases.evaluate("list=>list.every(x=>x.isConnected)")
        assert p.evaluate("""k=>{
          const E=HV.gear.EQ,slot=E[k].slot;
          return HV.S.eq[slot]===k&&HV.load().eq[slot]===k&&(slot==='charm'||HV.world.get('fin')[slot]===E[k].look);
        }""",key), key
    use('#over .x')
    assert canvases.evaluate("list=>list.every(x=>!x.isConnected)")
    canvases.dispose()
    resume(p,'kage','seven','ring')
    assert p.evaluate('HV.S.items.kona')==1
    p.context.close()
    print(w,h,'タッチ' if touch else 'マウス',round(wh[1],2),'px　店・装備変更・再開 OK')


def village(browser, errors):
    p,q=open_game(browser,errors)
    assert q.evaluate("""({scene,H,W,get,frame})=>{
      scene('village','v1');
      const snapshot=()=>[get('fin').staff,get('fin').robe];
      const first=snapshot();
      scene('court','zz');H.S.eq.staff='kazakiri';H.S.eq.robe='koke';
      W.build('village');frame();
      return [first,snapshot()];
    }""")==[['none','none'],['wind','moss']]
    p.context.close()
    print('村の私服・再訪 OK')


def labs(browser,errors):
    paths=[f for f in (ROOT/'lab').glob('*/index.html')
           if f.parent.name!='magic-polish-phase4-3' and 'arms.js' in f.read_text('utf-8')]
    for f in paths:
        p=browser.new_page(viewport={'width':1366,'height':768})
        p.on('pageerror',lambda e:errors.append([f.parent.name,str(e)]))
        p.on('requestfailed',lambda r:errors.append([f.parent.name,r.url]))
        p.goto(f.as_uri())
        p.wait_for_function("window.Uniform?.staffIcon && !!Uniform?.robes")
        p.evaluate("""()=>{
          const c=HV.pen.canvas(128,128).getContext('2d');
          c.translate(64,64);
          for(const k of ['mebae','kashi','hiuchi','kazakiri','inazuma','kage'])Uniform.staffIcon(c,k);
          for(const k in Uniform.robes)Uniform.clasp(c,2,k);
        }""")
        if f.parent.name=='character-art-phase2':
            for staff,robe in [('kazakiri','tabi'),('hiuchi','koke'),('inazuma','seifuku')]:
                p.evaluate("([staff,robe])=>lab.render({mode:'trio',gear:{staff,robe}})",[staff,robe])
        p.context.close()
    print('共通の腕の原画を読み込む研究室',len(paths),'件')


if __name__=='__main__':
    OUT.mkdir(exist_ok=True, parents=True)
    with sync_playwright() as pw, pw.chromium.launch(channel='msedge') as browser:
        errors=[]
        print('Edge',browser.version)
        compare(browser,errors)
        for w,h,touch in [(1366,768,False),(1024,768,True),(844,390,True)]:
            ui(browser,errors,w,h,touch)
        village(browser,errors)
        labs(browser,errors)
        assert not errors,errors
        print('全件 OK')
