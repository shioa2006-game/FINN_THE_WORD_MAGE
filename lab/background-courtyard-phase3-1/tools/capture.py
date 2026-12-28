"""ブラウザー上の共通描画を指定時刻で撮影。PNGはメモリ内だけで圧縮・見開きにする。"""
import argparse
from base64 import b64decode
from io import BytesIO
from PIL import Image
from playwright.sync_api import sync_playwright
from bench import serve, ROOT, launch

def sheet(pics, cols, w):
    h = round(w*9/16)
    out = Image.new('RGB', (w*cols, h*((len(pics)+cols-1)//cols)), '#212a37')
    for n, pic in enumerate(pics):
        out.paste(pic.resize((w,h), Image.Resampling.LANCZOS), (n%cols*w, n//cols*h))
    return out

def main():
    args = argparse.ArgumentParser()
    args.add_argument('--preview',action='store_true')
    quick = args.parse_args().preview
    out = ROOT.parents[1]/'tmp'/'court' if quick else ROOT/'docs'
    (out/'spoilers').mkdir(parents=True,exist_ok=True)
    with serve() as home, sync_playwright() as pw:
        browser = launch(pw)
        page = browser.new_page(viewport={'width':1440,'height':900})
        errors = []
        page.on('pageerror', lambda e: errors.append(str(e)))
        page.on('response',lambda r: errors.append(r.url) if r.status>=400 else None)
        page.goto(home+'?mode=D&play=0&width=1600')
        page.evaluate('lab.ready')
        if quick:
            page.screenshot(path=out/'desk.png',full_page=True)
        def shot(mode, t=.4, **kw):
            cfg=dict(mode=mode, people=mode in 'DEFGH', objects=mode in 'CDEFGH', ui=mode in 'EFGH',
                     size=145, count=3, action='idle', layout='garden', selected=['stone'], fx={'history':[]},
                     t=t, play=False, compare='none', story='shadows', dusk=mode=='I', zoom=1, dx=0, dy=0)
            cfg.update(kw)
            data=page.evaluate("""async s=>{await lab.apply(s,{width:1600});return lab.canvas.toDataURL()}""",cfg)
            return Image.open(BytesIO(b64decode(data.split(',')[1]))).convert('RGB')
        def save(name, pic):
            path=out/(name+'.webp')
            pic.save(path,quality=89 if name in ('background','trio') else 83,method=4)
            print(name,path.stat().st_size,flush=True)

        background = shot('B')
        save('background',background)
        save('reference',sheet([shot('A'),background],2,960))
        save('before',sheet([shot('B',compare='old',split=100),background],2,960))
        save('objects',shot('C'))
        save('trio',shot('D'))
        save('explore',shot('E'))
        save('dialogue',shot('F',5.12))
        save('sizes',sheet([shot('D',size=n) for n in (100,115,130,145)],2,880))
        save('dusk',shot('D',dusk=True))
        save('crowd',sheet([shot('D',count=n) for n in (6,9)],2,920))
        save('luggage',sheet([shot('G',t) for t in (3.48,7.94,13.48,20.75)],2,928))
        ids=['lotta','nils','stone']
        fx={'history':[dict(at=0,ids=ids,spell='ruf')]}
        save('magic',sheet([shot('H',t,fx=fx,selected=ids) for t in (1.98,3.14)],2,960))
        save('spoilers/story',sheet([shot('I',t,story=k) for k,t in [('shadows',1),('rise',4.1),('rise',6.4),('lit',1)]],2,960))
        if quick:
            save('load',shot('E',layout='load',count=9))
            save('hybrid',shot('B',way='C'))
            for w,h in [(1280,720),(844,390),(390,844),(1024,768)]:
                page.set_viewport_size(dict(width=w,height=h))
                page.evaluate("lab.apply({mode:'H',people:true,objects:true,ui:true})")
                page.screenshot(path=out/('desk'+str(w)+'.jpg'),full_page=True)
        assert not errors,errors
        browser.close()

if __name__=='__main__':
    main()
