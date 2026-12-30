"""専用の Edge で全原画の描画と画室のマウス・タッチ操作を試す。"""
import argparse
import json
from room import session, watch, ROOM

parser = argparse.ArgumentParser()
parser.add_argument('--url', help='公開した画室の URL')
parser.add_argument('--catalog', action='store_true', help='手元の素材一覧を更新する')
args = parser.parse_args()
sizes = [(1366, 768, False), (1024, 768, True), (820, 1180, True)]


def store(path, data):
    path.write_text(json.dumps(data, ensure_ascii=False, indent=1), encoding='utf-8')


# 描画ごとに透明へ戻す。額縁を含む地図・背景は画布全体に描くため外周検査から外す。
catalog = """async () => {
  const kits={grounds:WinterGrounds,people:WinterPeople,creatures:WinterCreatures,
      maps:WinterMaps,icons:WinterIcons};
  const report={},errors=[];
  let frames=0;
  for(const [name,kit] of Object.entries(kits)){
    const ids=new Set();
    const cvs=HV.pen.canvas(1,1),c=cvs.getContext('2d',{willReadFrequently:true});
    for(const a of kit.list){
      if(ids.has(a.id)||!a.name||!a.note||!a.w||!a.h)errors.push([name,a.id,'entry']);
      ids.add(a.id);
      const f=a.frame;
      for(const state of a.actions){
        if(!a.labels[state])errors.push([name,a.id,state,'label']);
        const margin=f?24:0, w=f?f.w+2*margin:a.w,h=f?f.h+f.bottom+2*margin:a.h;
        if(cvs.width!==w||cvs.height!==h){cvs.width=w;cvs.height=h;}
        if(kit===WinterGrounds)await kit.prepare(a.id,state);
        for(const t of f?[0,.92,1.7,2.72,4.21]:[1.215]){
          c.clearRect(0,0,w,h);c.save();c.lineJoin=c.lineCap='round';
          if(f){c.translate(w/2,margin+f.h);if(t===1.7)c.scale(-1,1);}
          kit.draw(c,a.id,t,state);
          c.restore();
          const data=c.getImageData(0,0,w,h).data;
          let count=0,edge=0;
          for(let i=3;i<data.length;i+=4){
            if(data[i]<12)continue;
            count++;
            if(f){
              const x=(i>>2)%w, y=Math.floor((i>>2)/w);
              if(x<margin-1||y<margin-1||x>=w-margin+1||y>=h-margin+1)edge++;
            }
          }
          if(!count||edge)errors.push([a.id,state,t,count,edge]);
          frames++;
        }
      }
    }
    cvs.width=cvs.height=1;
    report[name]=kit.list.map(a=>[a.id,a.name,a.w,a.h,a.actions.map(k=>[k,a.labels[k]])]);
  }
  return {report,errors,frames,plates:WinterGrounds.size(),maps:WinterMaps.bytes()};
}"""

check_plates = """async () => {
  const values=[];
  for(const [id,k] of WinterGrounds.plates){
    const raw=WinterGrounds.bake(id,k),img=await WinterGrounds.prepare(id,k);
    const before=raw.getContext('2d').getImageData(0,0,1600,900).data;
    const after=img.getContext('2d').getImageData(0,0,1600,900).data;
    let diff=0;
    for(let i=0;i<before.length;i+=4)for(let j=0;j<3;j++)diff+=Math.abs(before[i+j]-after[i+j]);
    values.push([id,k,+((diff/4320000).toFixed(2))]);
    raw.width=1;
  }
  return values;
}"""

cost = """async () => {
  const cv=HV.pen.canvas(1600,900),c=cv.getContext('2d'),out={};
  await WinterGrounds.prepare('court','lit');
  function bench(key,draw){
    const samples=[];
    for(let i=0;i<64;i++){
      const start=performance.now();
      c.clearRect(0,0,1600,900);draw(i/30);
      if(i>=4)samples.push(performance.now()-start);
    }
    samples.sort((a,b)=>a-b);
    out[key]=[samples[29],samples[56]].map(v=>+v.toFixed(2));
  }
  bench('party',t=>{
    WinterGrounds.draw(c,'court',t,'lit');
    for(const [id,x,y] of [['lotta',302,542],['fin',430,580],['nils',180,592]]){
      c.save();c.translate(x,y);WinterPeople.draw(c,id,t,'idle');c.restore();
    }
  });
  bench('mirror',t=>{
    c.save();c.translate(800,620);WinterCreatures.draw(c,'kagami',t,'copy');c.restore();
  });
  bench('town',t=>WinterMaps.draw(c,'region',t,'town'));
  return out;
}"""


def inventory(report):
    sections = dict(grounds='背景', people='人物', creatures='魔物・動物', maps='絵地図', icons='アイコン')
    lines = ['# 冬の画室　原画と動作の一覧', '',
             '制作資料。名前は公開画室へのリンク。寸法は論理座標の幅と高さ。動作の余白や原点は[接続ガイド](INTEGRATION.md)を参照。',
             '各描画ファイルの `list` から `tools/verify.py --catalog` で更新する。', '']
    base = 'https://shioa2006-game.github.io/FINN_THE_WORD_MAGE/lab/visual-phase5-3-a2/#'
    for kind, title in sections.items():
        lines.extend(['## '+title, '', '| 原画 | ID | 寸法 | 動作・差分 |',
                      '|---|---|---|---|'])
        for key, name, w, h, modes in report[kind]:
            link = f'[{name}]({base}{kind}/{key})'
            states = '、'.join(f'{label} `{code}`' for code, label in modes)
            lines.append(f'| {link} | `{key}` | {w}×{h} | {states} |')
        lines.append('')
    (ROOM/'CATALOG.md').write_text('\n'.join(lines), encoding='utf-8', newline='\n')


def inspect(browser, url, dest, local):
    page = browser.new_page()
    errors = watch(page)
    page.goto(url+'?art', wait_until='load', timeout=120000)
    assert not errors, errors[:8]
    result = page.evaluate(catalog)
    summary = {k: [len(v), sum(len(q[-1]) for q in v)] for k, v in result['report'].items()}
    print(summary, result['frames'], result['errors'][:5], errors[:4], flush=True)
    result['timing'] = page.evaluate(cost)
    if local:
        result['difference'] = page.evaluate(check_plates)
        print('WebP', result['difference'], flush=True)
        assert all(d[2] < 8 for d in result['difference'])
    print('ms p50 p95', result['timing'], flush=True)
    store(dest/'assets.json', result)
    page.close()
    assert not errors, errors[:4]
    assert not result['errors'], result['errors'][:6]
    assert result['plates'] <= 3 and result['maps'] <= 16640000
    if args.catalog and local:
        inventory(result['report'])
    return summary


def check(browser, base, dest, width, height, touch):
    page = browser.new_page(viewport={'width': width, 'height': height},
                            device_scale_factor=2 if touch else 1, has_touch=touch)
    page.set_default_timeout(18000)
    errors = watch(page)
    page.goto(base, wait_until='load', timeout=120000)
    prefix = str(width)+'-'
    dims = {}

    def hit(selector):
        target = page.locator(selector)
        if touch:
            target.tap()
        else:
            target.click()

    def shown(value, shot=''):
        page.wait_for_function('path=>document.querySelector("#art").dataset.shown===path', arg=value)
        box = page.evaluate("""()=>{
            const art=document.getElementById('art').getBoundingClientRect();
            return [document.documentElement.scrollWidth,art.width,art.height,art.top+scrollY,art.left,
              ...Array.from(document.querySelectorAll('#actions button,#switches button')).map(
                b=>b.getBoundingClientRect().height)];
        }""")
        dims[value] = [round(n,1) for n in box[:5]]
        assert box[0] <= width and box[4] >= 0 and box[4]+box[1] <= width+.1, (value,box)
        assert box[2]+box[3] <= height and abs(box[1]-box[2]*16/9)<1, (value,box)
        if touch:
            assert min(box[5:]) >= 44, (value,box)
        if shot:
            page.wait_for_timeout(180)
            page.screenshot(path=dest/(prefix+shot+'.jpg'), quality=90, scale='css')

    def tab(kind):
        hit('nav [data-group='+kind+']')

    def pick(item):
        hit('#rail [data-id='+item+']')

    def variant(key):
        hit('#actions [data-action='+key+']')

    def option(key):
        hit('#switches [data-option='+key+']')

    assert not errors, errors[:6]
    page.wait_for_timeout(1050)
    shown('grounds/court/lit','court')
    assert page.evaluate('''Array.from(document.querySelectorAll('#rail button')).every(b=>{
      const rect=b.getBoundingClientRect(),tile=b.firstChild.getBoundingClientRect();
      return tile.bottom<=rect.bottom+.1 && tile.top>=rect.top-.1;
    })''')
    hits = page.evaluate("""async ()=>{
      let count=0;
      const original=WinterPeople.draw, start=performance.now();
      WinterPeople.draw=function(...args){
        if(args[0].canvas.id==='art'&&args[1]==='fin')count++;
        return original(...args);
      };
      await new Promise(resolve=>setTimeout(resolve,1500));
      WinterPeople.draw=original;
      return +(count*1000/(performance.now()-start)).toFixed(1);
    }""")
    hit('#play')
    frozen=page.locator('#time').input_value()
    page.wait_for_timeout(170)
    assert page.locator('#time').input_value()==frozen
    hit('#time')
    option('snow')
    option('party')
    variant('day')
    shown('grounds/court/day')
    option('party')
    option('guides')
    pick('tw4')
    variant('lit')
    shown('grounds/tw4/lit','guide')
    option('guides')
    pick('tw7')
    variant('dawn')
    shown('grounds/tw7/dawn','dawn')
    hit('#zoom')
    shown('grounds/tw7/dawn')
    hit('#zoom')
    hit('#all')
    page.wait_for_selector('body.grid')
    pick('home')
    shown('grounds/home/evening')
    tab('people')
    pick('nils')
    variant('name')
    option('flip')
    option('close')
    shown('people/nils/name','nils')
    option('uniform')
    option('close')
    option('flip')
    pick('pupilB')
    variant('wake')
    shown('people/pupilB/wake')
    hit('#next')
    shown('people/odile/idle')
    hit('#prev')
    shown('people/pupilB/idle')
    hit('#play')
    tab('creatures')
    pick('kagami')
    variant('copy')
    shown('creatures/kagami/copy','mirror')
    pick('fubuki')
    variant('gust')
    shown('creatures/fubuki/gust')
    tab('maps')
    variant('lake')
    shown('maps/region/lake','region')
    pick('tower')
    variant('tw5')
    shown('maps/tower/tw5','tower')
    pick('seventh')
    variant('before')
    shown('maps/seventh/before')
    tab('icons')
    pick('mizukagami')
    variant('forge2')
    option('frame')
    shown('icons/mizukagami/forge2','icon')
    tab('grounds')
    shown('grounds/home/evening')
    assert not errors, errors[:6]
    print(width,height,'fps',hits, 'stage',dims['grounds/court/lit'],'errors',errors,flush=True)
    page.close()
    return {'fps': hits, 'dims':dims}


with session() as (browser, url, dest):
    base=(args.url or url).rstrip('/')+'/'
    print(browser.version, base, flush=True)
    stats={'edge': browser.version, 'url':base}
    stats['catalog']=inspect(browser,base,dest,not args.url)
    for size in sizes:
        stats[size[0]]=check(browser,base,dest,*size)
        store(dest/'result.json',stats)
