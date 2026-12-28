"""ギャラリーと同じ画布を撮影。資料の見開きと縮小のみ Pillow を使用。"""
import argparse
from io import BytesIO
from base64 import b64decode
from PIL import Image
from playwright.sync_api import sync_playwright
from bench import launch,serve,ROOT

def sheet(images,cols=2,w=920):
    h=round(w*9/16)
    pic=Image.new('RGB',(w*cols,h*((len(images)+cols-1)//cols)))
    for i,img in enumerate(images):
        pic.paste(img.resize((w,h),Image.Resampling.LANCZOS),(w*(i%cols),h*(i//cols)))
    return pic

def main():
    args=argparse.ArgumentParser()
    args.add_argument('--preview',action='store_true')
    args.add_argument('--drafts',action='store_true',help='保存済みの初稿がある場合のみ改善図も出力')
    opt=args.parse_args()
    tmp=ROOT.parents[1]/'tmp'/'inside'
    out=tmp if opt.preview else ROOT/'docs'
    out.mkdir(exist_ok=True,parents=True)
    with serve() as home,sync_playwright() as pw:
        b=launch(pw)
        page=b.new_page(viewport=dict(width=1440,height=900))
        errors=[]
        page.on('pageerror',lambda error:errors.append(str(error)))
        page.on('response',lambda r:errors.append(r.url) if r.status>=400 else None)
        page.goto(home+'?play=0&width=1600')
        page.evaluate('lab.ready')
        def save(name,img,quality=84):
            path=out/(name+'.webp')
            img.save(path,quality=quality,method=4)
            print(name,path.stat().st_size,flush=True)
        def shot(room,mode,t=.4,**extra):
            options=dict(room=room,mode=mode,t=t,play=False,**extra)
            data=page.evaluate("""async opt=>{
                await lab.apply(opt,{width:opt.zoom>1?2560:1600});
                return lab.canvas.toDataURL()
            }""",options)
            return Image.open(BytesIO(b64decode(data.split(',')[1]))).convert('RGB')
        def detail(room,z,x,y):
            return shot(room,'A',zoom=z,dx=(800-x)*z,dy=(450-y)*z)
        new={}
        for room in ['library','class']:
            school=room=='class'
            def record(label,img,q=84):
                save(room+'-'+label,img,q)
            bg=new[room]=shot(room,'A')
            record('background',bg,90)
            for mode,label,t in [('D','explore',.4),('E','dialogue',17.5 if school else 14.6),
                                 ('I','story',10.9 if school else 14.73)]:
                record(label,shot(room,mode,t))
            record('magic',sheet([shot(room,'G',v) for v in [1.99,3.35]]))
            if not opt.preview:
                old=shot(room,'H',split=100)
                record('old',old,79)
                record('comparison',sheet([old,bg]))
                record('objects',shot(room,'B'))
                record('trio',shot(room,'C'))
                record('detail',sheet([detail(room,2.25,800,205),detail(room,2.6,309,183)],2,940),90)
            if opt.preview:
                record('crowd',shot(room,'F'))
                shot(room,'D')
                page.screenshot(path=out/(room+'-wide.jpg'),full_page=True,quality=90)
        if opt.preview:
            for w,h in [(1024,768),(844,390),(390,844)]:
                page.set_viewport_size(dict(width=w,height=h))
                shot('library','D')
                page.screenshot(path=out/('phone'+str(w)+'.jpg'),full_page=True,quality=90)
        else:
            save('academy',sheet([shot('court','A'),new['class'],new['library']],1,1120),88)
            if opt.drafts:
                save('improvements',sheet([Image.open(tmp.parent/'ur_class_first.png'),new['class'],
                                      Image.open(tmp/'library0.png'),new['library']],2,820),83)
        assert not errors,errors
        b.close()

if __name__=='__main__':
    main()
