"""冬の中庭。旧版の原画と背景3枚だけを差し替え、同じ本編で前後を撮る。"""
import argparse
import base64
import json
import os
from pathlib import Path
import subprocess
import sys
import uuid
from urllib.parse import urljoin, urlsplit
from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parents[1]
LAB = ROOT / 'lab/visual-phase5-3-a2'
sys.path.insert(0, str(LAB / 'tools'))
import room

args = argparse.ArgumentParser()
args.add_argument('--baseline', help='比較するコミット（4ab5fdf）')
args.add_argument('--size', default='1363x936,1024x768,820x1180')
args.add_argument('--bake', action='store_true', help='中庭3枚だけを再出力してから検査')
opt = args.parse_args()
tmp = ROOT/'tmp/phase5-4-d2'
out = Path(os.getenv('TMPDIR', '.')).resolve()
if out.parent != tmp or not out.name.startswith('court-'):
    out = tmp/('court-'+uuid.uuid4().hex[:10])
out.mkdir(exist_ok=True,parents=True)
os.environ.update(TEMP=str(out),TMP=str(out),TMPDIR=str(out))
fixture = json.loads((ROOT/'tools/fixtures/saves/v021/main_free.json').read_text(encoding='utf-8'))
states = ['day', 'night', 'lit']

# 画素差の左右の参照点は旧版の矩形の境界をまたぐ1列ずつ。雲のない空を測る。
SCAN = """async k=>{
  const a=WinterGrounds.bake('court',k),b=await WinterGrounds.prepare('court',k);
  const pixels=g=>g.getContext('2d').getImageData(0,0,1600,900).data;
  const a1=pixels(a),b1=pixels(b);
  const edges=d=>[750,851].map(x=>{
      const delta=[0,0,0];
      for(let y=0;y<80;y++)for(let ch=0;ch<3;ch++){
        const i=4*(x+y*1600)+ch;
        delta[ch]+=d[i]-d[i-4];
      }
      return +(delta.reduce((sum,v)=>sum+Math.abs(v),0)/240).toFixed(3);
  });
  let diff=0;
  for(let i=0;i<a1.length;i++)diff+=Math.abs(a1[i]-b1[i]);
  return [edges(a1),edges(b1),+(diff/(1600*900*3)).toFixed(3)];
}"""


def check(browser, url, size, before):
    w,h = map(int,size.split('x'))
    key = 'before' if before else 'after'
    page = browser.new_page(viewport={'width':w,'height':h},has_touch=w<=1180)
    errors=[]
    page.on('pageerror',lambda e:errors.append(e.message))
    page.on('console',lambda msg:errors.append(msg.text) if msg.type=='error' else None)
    page.on('requestfailed',lambda r:errors.append((r.url,r.failure)))
    page.on('response',lambda r:errors.append(r.url) if r.status>=400 else None)
    if before:
        def prior(route):
            rel = urlsplit(route.request.url).path[1:]
            data = subprocess.check_output(['git','show',opt.baseline+':'+rel],cwd=ROOT)
            mime = 'text/javascript; charset=utf-8' if rel.endswith('.js') else 'image/webp'
            route.fulfill(body=data,content_type=mime)
        page.route('**/grounds/season.js*',prior)
        page.route('**/grounds/plates/court-*.webp*',prior)
    page.goto(urljoin(url,'../../'))
    page.evaluate("""async s=>{
      const H=HV;
      H.speed=60;H.auto=true;H.noSave=true;
      Object.assign(s,{ch:1,autumnChoice:1,place:'court'});
      const winter=Ch2.carry(s);
      Object.assign(winter,{phase:'snow',step:'w3',place:'court'});
      Object.assign(winter.f,{in_w2:1,f_snowball:1,sel:1});
      const pre='opw.beyond9.finn.';
      localStorage[pre+'set']='a';
      localStorage[pre+'a.ch1']=JSON.stringify(s);
      localStorage[pre+'a.now']=JSON.stringify(winter);
      await H.begin(s);
      await document.fonts.ready;
    }""",fixture)
    def shot(kind):
        page.wait_for_timeout(250)
        page.evaluate('HV.stage.stop=true;HV.stage.t=4;HV.stage.draw(0)')
        page.screenshot(path=out/f'court-{kind}-{size}-{key}.jpg',quality=92,animations='disabled')
        if size=='1363x936' and kind in ('day','night','title','battle'):
            page.screenshot(path=out/f'court-{kind}-{key}.jpg',
                            clip={'x':0,'y':0,'width':w,'height':354},quality=89)
        page.evaluate('HV.stage.stop=false')
    shot('autumn')
    page.evaluate('HV.title()')
    page.wait_for_selector('[data-g=past]')
    page.evaluate("WinterGrounds.prepare('court','day').then(()=>true)")
    shot('title')
    cont=page.locator('[data-g=cont]')
    if w<=1180:cont.tap()
    else:cont.click()
    page.wait_for_function("HV.S.ch===2 && HV.world.place==='court' && !HV.busy()")
    shot('day')
    page.evaluate("""async ()=>{
      const H=HV;
      H.S.step='o1'; H.S.phase='night1';
      await H.play.enter('court',{noStory:true,noTitle:true,quick:true});
    }""")
    shot('night')
    page.evaluate("""()=>{
      const H=HV;
      H.S.step='w2';H.S.phase='snow';delete H.S.f.f_snowball;
      H.auto=false;delete H.S.f.in_w2;
      H.play.enter('court',{noTitle:true,quick:true});
    }""")
    talk=page.locator('#talk p')
    for text in ['六つの塔','七つ目の塔']:
        page.wait_for_function("""s=>document.querySelector('#talk p')?.textContent.includes(s)
                                && document.querySelector('#talk .nx')?.style.opacity==='1'""",arg=text)
        if text=='七つ目の塔':
            shot('talk')
            page.evaluate("HV.auto=true")
        if w<=1180:talk.tap()
        else:talk.click()
    page.wait_for_function("HV.world.fighting && HV.bt && !HV.busy()")
    shot('battle')
    autumn=None
    if size==opt.size.split(',')[0]:
        autumn=page.evaluate("""async ()=>{
          const tile=WinterGrounds.bake('court','original');
          const rgba=tile.getContext('2d').getImageData(0,0,1600,900).data;
          return Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',rgba)));
        }""")
        print(key,'秋の背景',bytes(autumn).hex())
        for state in states:
            data=page.evaluate(SCAN,state)
            print(key,state,data,flush=True)
            if not before:
                assert max(data[0]) < 1 and max(data[1]) < 2 and 0<data[2]<5,data
    assert not errors,errors
    print(size,key,'秋・冬表紙・探索昼夜・雪の会話・雪合戦 OK',flush=True)
    page.context.close()
    return autumn


with room.local() as url,sync_playwright() as pw:
    browser=pw.chromium.launch(channel='msedge',args=['--disable-gpu'])
    print(out,browser.version,flush=True)
    if opt.bake:
        pg=browser.new_page()
        pg.goto(url+'?art')
        for k in states:
            data=pg.evaluate("k=>WinterGrounds.bake('court',k).toDataURL('image/webp',.94)",k)
            assert data.startswith('data:image/webp;base64,')
            body=base64.b64decode(data.split(',')[1])
            (LAB/'grounds/plates'/f'court-{k}.webp').write_bytes(body)
            print(k,len(body),flush=True)
        pg.context.close()
    for size in opt.size.split(','):
        original=check(browser,url,size,True) if opt.baseline else None
        current=check(browser,url,size,False)
        if original is not None:
            assert current==original,'秋の原画に差分あり'
    browser.close()
