"""第一章のテスト記録（play.py main → free.py）を使い、舞台の名前札を検査する。
python -B tools/nameplates.py [--saves .../beyond9_ck] [--images 出力先]
"""
from argparse import ArgumentParser
from io import BytesIO
from pathlib import Path
import subprocess
from zipfile import ZipFile

from PIL import Image
from playwright.sync_api import sync_playwright
import capture

SIZES = [(1920, 1080), (1920, 940), (1920, 900), (1366, 768), (1363, 936),
         (1280, 720), (1024, 768), (1180, 820), (844, 390), (390, 844)]
# 実際の描画呼び出しから角丸矩形を取得。名前の長さや置き方を検査側で再計算しない。
PROBE = """()=>{
 const G=HV.stage,W=HV.world,U=HV.ui,P=HV.pen,rr=P.rr,cv=document.querySelector('#view');
 const rect=d=>{
   const a=d.getBoundingClientRect();
   return G.view.port?[a.top,innerWidth-a.right,a.bottom,innerWidth-a.left]:[a.left,a.top,a.right,a.bottom];
 };
 let box;
 P.rr=function(c,x,y,w,h,r,bg,...args){
   if(c.canvas===cv && bg==='rgba(40,28,62,.82)'){
     const m=c.getTransform(), sx=G.view.w/cv.width,sy=G.view.h/cv.height;
     box=[(m.a*x+m.e)*sx,(m.d*y+m.f)*sy,(m.a*(x+w)+m.e)*sx,(m.d*(y+h)+m.f)*sy];
   }
   return rr(c,x,y,w,h,r,bg,...args);
 };
 window.tags=(only,marks=false)=>{
   G.stop=true;G.resize();G.hot=null;U.marks=marks;G.draw(0);
   const {w,h,port}=G.view,deck=rect(document.querySelector('#panel'))[1];
   const controls=[...document.querySelectorAll('#hud:not(.away) #where,#hud:not(.away) #tools,#card:not([hidden])')]
       .map(rect).filter(([l,t,r,b])=>r>l && b>t);
   const outside=([l,t,r,b])=>l<-.6||r>w+.6||t<-.6||b>deck+.6||
     controls.some(([x,y,u,v])=>l<u&&r>x&&t<v&&b>y);
   function inspect(e){
     const b=G.box(e),f=e.s.hid?HV.objects.pos(e):b;
     const foot=G.screen(f.x,f.y);
     let pt,alternative;
     // 胴だけでなく、透過部分や重なりを避けて複数箇所を調べる。
     for(const dy of e.s.hid?[0,.05,-.05]:[.48,.25,.7,.1,.88,.02,.98]){
       for(const dx of [0,-.22,.22,-.39,.39,-.48,.48]){
         const x=f.x+b.w*dx,y=f.y-b.h*dy,s=G.screen(x,y);
         if(outside([s.x-1,s.y-1,s.x+1,s.y+1]))continue;
         const q=G.pt({offsetX:s.x,offsetY:s.y});
         if(Math.hypot(q.x-x,q.y-y)>.01)throw Error('投影 '+e.id);
         const list=G.hitList(q.x,q.y,0);
         if(list[0]===e){pt=port?[innerWidth-s.y,s.x]:[s.x,s.y];break;}
         if(list.includes(e))alternative='重なり';
       }
       if(pt)break;
     }
     G.hot=e;box=null;G.draw(0);
     const result={id:e.id,box,deck,foot,pt,hit:pt?'直選択':alternative||'再調査',bad:!box||outside(box)};
     if(W.fighting&&box)for(const o of W.ents){
       if(!o.max||o.gone)continue;
       const a=HV.fight.labelBox(o);if(!a)throw Error('HP・予告の位置なし '+o.id);
       const l=G.screen(a.x-a.half,a.top),r=G.screen(a.x+a.half,a.y);
       if(l.x<-.6||l.y<-.6||r.x>w+.6||r.y>deck+.6)throw Error('HP・予告が範囲外 '+o.id);
       if(box[0]<r.x&&box[1]<r.y&&box[2]>l.x&&box[3]>l.y)result.bad=true;
     }
     return result;
   }
   const out=U.pool().filter(e=>!only||only===e.id).map(inspect);
   G.hot=null;G.draw(0);return out;
 };
 window.hovered=()=>{box=null;G.draw(0);return [G.hot?.id,box]};
}"""


def load(page, baseline=False):
    if baseline:
        raw = subprocess.check_output(['git', 'archive', '--format=zip', '3a79398',
                                       'index.html', 'js', 'css'], cwd=capture.ROOT)
        prefix = capture.ROOT.as_uri() + '/'
        with ZipFile(BytesIO(raw)) as z:
            def old(route):
                name = route.request.url.removeprefix(prefix).split('?')[0]
                if name in z.namelist():
                    mime = {'.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css'}
                    route.fulfill(body=z.read(name), content_type=mime[Path(name).suffix])
                else:
                    route.continue_()
            page.route(prefix + '**', old)
            capture.load(page, capture.ROOT, 'free', 'court')
            page.unroute(prefix + '**', old)
    else:
        capture.load(page, capture.ROOT, 'free', 'court')
    page.evaluate(PROBE)
    assert page.evaluate('HV.stage.tower7===1 && HV.S.words.length===15')


def go(page, place):
    page.evaluate("""async dest=>{
       HV.stage.stop=false;HV.stage.hot=null;HV.ui.marks=false;
       HV.speed=40;HV.auto=1;await BOT.go(dest);HV.auto=0;HV.speed=1;
    }""", place)
    page.wait_for_function('p=>HV.world.place===p&&!HV.busy()', arg=place)
    page.wait_for_timeout(180)


def resize(page, size):
    page.set_viewport_size(dict(zip(('width','height'), size)))
    page.evaluate('()=>new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(()=>resolve())))')


def hover(page, row):
    assert row['pt'], row
    page.mouse.move(0, 0)
    page.wait_for_timeout(65)
    page.mouse.move(*row['pt'])
    name, box = page.evaluate('hovered()')
    assert name == row['id'] and box, (row, name, box)
    return list(map(round, box))


def pictures(page, path, old):
    load(page, old)
    for place, target, size, name in [
            ('court','lion',(1920,940),'court'),
            ('court','lion',(844,390),'phone'),
            ('town','tcat',(844,390),'edge')]:
        if place != 'court':
            go(page, place)
        resize(page, size)
        page.evaluate('()=>{HV.stage.t=4; HV.stage.draw(0)}')
        row, = page.evaluate('id=>tags(id)', target)
        box = hover(page, row)
        print(name, '旧' if old else '新', box, row['deck'])
        if not old:
            assert not row['bad'], row
        image = Image.open(BytesIO(page.screenshot(scale='css')))
        image.save(path/(name+('-before' if old else '-after')+'.webp'), quality=88, method=5)


def check(page):
    load(page)
    errors, covered, overlap = [], [], []
    n = 0
    for place in page.evaluate('Object.keys(HV.places)'):
        go(page, place)
        count = 0
        for size in SIZES:
            resize(page, size)
            rows = page.evaluate('()=>tags()')
            assert rows
            for row in rows:
                count += 1
                if row['bad']:
                    errors.append((place, size, row))
                if not row['pt']:
                    (overlap if row['hit']=='重なり' else covered).append((place, size, row['id']))
                if place=='court' and row['id'] in ('axel','lion'):
                    hover(page, row)
            if place=='court':
                print(size, '下端', round(rows[0]['deck'],1), '足元余白',
                      round(min(x['deck']-x['foot']['y'] for x in rows),1))
        print(place, count, flush=True)
        n += count
    print('全体',n,'札の要確認',len(errors),errors[:3],'重なり',len(overlap),overlap[:4],
          '判定再調査',len(covered),covered[:12])
    assert not errors and not covered


def conditions(browser, page):
    # ブラウザのズーム操作と区別し、CSSの寸法とDPRを組み合わせて試す。
    for scale in (1.25, 1.5):
        size = (round(1920 / scale), round(940 / scale))
        with browser.new_page(viewport=dict(zip(('width', 'height'), size)),
                              device_scale_factor=scale) as zoom:
            load(zoom)
            rows = zoom.evaluate('()=>tags()')
            assert all(r['pt'] and not r['bad'] for r in rows), rows
            hover(zoom, next(r for r in rows if r['id']=='lion'))
            print('倍率相当',scale,size,len(rows))

    # 呪文の入力は本編経由。しるしとカメラ移動は検証用に切り替える。
    load(page)
    go(page, 'class')
    for key,spell,expected in [('pot','gran gran',[2,0]),('pot','ruf',[2,1]),
                               ('pot','non ruf',[2,0]),('pot','non gran non gran',[0,0]),
                               ('broom','non gran',[-1,0]),('broom','gran',[0,0])]:
        page.evaluate("""async ([key,words])=>{
           HV.stage.stop=false;HV.stage.hot=null;HV.ui.marks=false;HV.auto=1;HV.speed=15;
           await BOT.cast(key,words);await BOT.idle();HV.speed=1;HV.auto=0;
        }""",[key,spell.split()])
        page.wait_for_timeout(530)
        state=page.evaluate("id=>{const e=HV.world.get(id);return [e.size-e.size0,e.s.up||0]}",key)
        print(key,spell,state)
        assert state==expected,(key,spell,state)
        for size in [(1920,940),(844,390),(390,844)]:
            resize(page,size)
            for target in (key,'jarfrog','teacup'):
                for marks in (True,False):
                    row, = page.evaluate('a=>tags(...a)',[target,marks])
                    assert not row['bad'] and row['pt'], (size,spell,row)
                hover(page,row)
    page.evaluate('()=>{HV.stage.look(1050,0,1.28);HV.stage.snap()}')
    row, = page.evaluate("()=>tags('pot')")
    assert not row['bad']
    hover(page,row)

    # 森は本編の段階データから。ボスと決闘の配置検査は表示のため直接開始。
    for place, key in [('forest','d1'),('gorge','shika'),('ruin2','libra'),('court','axel')]:
        capture.load(page,capture.ROOT,'f1' if key=='d1' else 'free',place)
        page.evaluate(PROBE)
        page.evaluate("""key=>{
           HV.speed=30;HV.auto=1;
           if(key==='d1')BOT.enc('d1');
           else HV.hold(()=>HV.fight.start({foes:[key],solo:key==='axel',noReward:1}));
        }""",key)
        page.wait_for_function('HV.world.fighting&&!HV.busy()',timeout=12000)
        page.evaluate('()=>{HV.speed=1;HV.auto=0}')
        page.wait_for_timeout(400)
        count=0
        for size in SIZES:
            resize(page,size)
            rows=page.evaluate('()=>tags()')
            assert rows and not [r for r in rows if r['bad']],(key,size,rows)
            count+=len(rows)
        print(key,'戦闘の札・HP・予告',count)


if __name__ == '__main__':
    parser = ArgumentParser(description=__doc__)
    parser.add_argument('--saves', type=Path, default=capture.CK)
    parser.add_argument('--images', type=Path)
    parser.add_argument('--conditions', action='store_true', help='倍率相当・魔法・戦闘を追加検査')
    args = parser.parse_args()
    capture.CK = args.saves
    with sync_playwright() as pw, pw.chromium.launch(channel='msedge', args=capture.ARGS) as browser:
        print('Edge', browser.version)
        errors = []
        page = browser.new_page()
        page.on('pageerror', lambda e: errors.append(str(e)))
        page.on('console', lambda m: errors.append(m.text) if m.type == 'error' else None)
        if args.images:
            args.images.mkdir(exist_ok=True, parents=True)
            for old in (True, False):
                pictures(page, args.images, old)
        elif args.conditions:
            conditions(browser, page)
        else:
            check(page)
        assert not errors, errors[:5]
