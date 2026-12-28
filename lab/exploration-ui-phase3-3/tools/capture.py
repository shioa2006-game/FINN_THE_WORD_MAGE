"""Edgeで比較用の同時刻静止画を作る。先に legacy.py で現行本編を撮影。"""
from io import BytesIO
from PIL import Image, ImageDraw, ImageFont
from common import ROOT, TMP, launch, serve, open_lab, sync_playwright
from check import AT

OUT=ROOT/'docs'
FONT=ImageFont.truetype('C:/Windows/Fonts/meiryob.ttc',18)
LABELS=['A　常時展開','B　魔法書','C　常設ミニ']


def save(im,key):
    im.save(OUT/(key+'.webp'),quality=89,method=5)


def sheet(key,cols,tiles,w):
    h=round(w*tiles[0][1].height/tiles[0][1].width)
    img=Image.new('RGB',((w+6)*cols+6,(h+42)*((len(tiles)+cols-1)//cols)+6),'#101c33')
    pen=ImageDraw.Draw(img)
    for i,(label,im) in enumerate(tiles):
        x=6+i%cols*(w+6)
        y=6+i//cols*(h+42)
        pen.text((x+9,y+3),label,font=FONT,fill='#ffe29c')
        img.paste(im.resize((w,h),Image.Resampling.LANCZOS),(x,y+35))
    save(img,key)


def screen(p):
    p.wait_for_timeout(285)
    return Image.open(BytesIO(p.screenshot())).convert('RGB')


def shot(p,ui,ids='',fx='',room='class',level='all',opened=True,marks=False,elapsed=0):
    p.evaluate("""async ([opts,ids,fx,t])=>{
        lab.freeze(25);
        await lab.apply(opts);
        lab.freeze(1);
        ids.forEach(lab.choose);
        fx.forEach(lab.add);
        if(t){lab.cast();lab.freeze(1+t);}
        lab.paint();
    }""",[dict(reset=True,panel=False,ui=ui,room=room,level=level,open=opened,
              target=marks,multi=' ' in ids),ids.split(),fx.split(),elapsed])
    if elapsed:
        p.wait_for_timeout(420)
    return screen(p)


def size(p,w,h):
    p.set_viewport_size(dict(width=w,height=h))
    p.wait_for_timeout(450)


def capture(b,home):
    p,errors=open_lab(b,home+'?panel=0',wh=(1366,768))
    rows=[]
    for label,ids,fx,op,t in [
        ('探索','','',False,0),('相手を選ぶ','cstone','',True,0),
        ('最初の一語','cstone','ig',True,0),('詠唱直前','cstone','ig ak',True,0),
        ('亀裂','cstone','ig ak',True,2.02),('蒸発','cstone','ak ig',True,2.02)
    ]:
        row=[(LABELS[i]+'　'+label,shot(p,u,ids,fx,opened=op,elapsed=t)) for i,u in enumerate('ABC')]
        rows+=row
    for i,key in enumerate(['explore','compose','outcome']):
        sheet(key,3,rows[i*6:i*6+6],688)
    sheet('progress',3,[(LABELS[i]+'　序盤',shot(p,u,'cstone','ig ak',level='early')) for i,u in enumerate('ABC')]+rows[9:12],656)
    sheet('original',1,[('本編 v0.1.0　全語を与えた比較状態',Image.open(TMP/'main.png').convert('RGB')),rows[9]],1120)
    # 領域を切り出して原寸を維持する
    sheet('craft',1,[(label,im.crop((0,504,1366,768))) for label,im in rows[9:12]],1366)
    multi=shot(p,'C','teacup jarfrog','ruf',marks=True,opened=False)
    shot(p,'C','pot','gran gran ruf',opened=False,elapsed=3.9)
    xy=p.evaluate(AT,['pot',[1034,420]])
    p.mouse.move(*xy)
    p.mouse.down()
    p.wait_for_timeout(490)
    p.mouse.up()
    assert p.locator('#popover [data-pick]').count()>=2
    sheet('targets',1,[('しるし・複数選択　茶わんと瓶',multi),('鉢植えを拡大・浮遊した後の長押し',screen(p))],1088)
    size(p,1920,1080)
    for u in 'ABC':
        save(shot(p,u,'cstone','ig ak',opened=u!='C'),'class-'+u)
    size(p,1180,820)
    tablet=[]
    for label,op,fx,t in [('探索',False,'',0),('凍結の詠唱前',True,'non ig',0),('凍結',True,'non ig',1.97)]:
        for i,u in enumerate('ABC'):
            im=shot(p,u,'bowl' if fx else '',fx,'library',opened=op,elapsed=t)
            tablet.append((LABELS[i]+'　'+label,im))
            if t==0 and fx and u=='B':
                save(im,'library-B')
    sheet('library',3,tablet,660)
    assert not errors,errors
    p.close()
    print('比較画像',len(list(OUT.glob('*.webp'))))


if __name__=='__main__':
    with serve() as home,sync_playwright() as pw,launch(pw) as browser:
        capture(browser,home)
