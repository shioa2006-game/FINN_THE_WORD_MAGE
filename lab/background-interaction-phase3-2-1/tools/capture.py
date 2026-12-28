"""ブラウザーの原寸 Canvas を同時刻で比較。完成した図版だけを docs に置く。"""
from common import *
from PIL import ImageDraw, ImageFont
import os

OUT=ROOT/'docs'
OUT.mkdir(exist_ok=True)
font=ImageFont.truetype(os.environ.get('FINN_FONT','C:/Windows/Fonts/meiryob.ttc'),19)

def sheet(key,cols,w,tiles):
    gap=6
    h=round(tiles[0][1].height*w/tiles[0][1].width)
    rows=len(tiles)//cols
    board=Image.new('RGB',((w+gap)*cols-gap,(h+gap+40)*rows-gap),'#122538')
    for n,(label,im) in enumerate(tiles):
        x,y=n%cols*(w+gap),n//cols*(h+gap+40)
        ImageDraw.Draw(board).text((x+13,y+5),label,font=font,fill='#ffe7b5')
        board.paste(im.resize((w,h),Image.Resampling.LANCZOS),(x,y+40))
    board.save(OUT/(key+'.webp'),quality=89,method=5)
    preview(board,key,1260)

def pick_detail(p,room,spell,obj):
    im=snap(p,room,'G',6,spell,obj)
    rear='teacup' if obj=='pot' else 'chainbook'
    x,y,name=p.evaluate("""id=>{
        const a=lab.paint().targets,q=a.find(q=>q.id===id),y=q.y-q.h/2;
        const hit=Company.pick(q.x,y,.6);
        return [q.x,y,a.find(q=>q.id===hit).name]
    }""",rear)
    d=ImageDraw.Draw(im)
    for r,col in ((11,'#222232'),(9,'#ffffff')):
        d.ellipse((x-r,y-r,x+r,y+r),outline=col,width=2)
    return name,im.crop((730,290,1270,668))

with serve() as home,sync_playwright() as pw,launch(pw) as b:
    a,ea=open_room(b,home,True)
    p,ep=open_room(b,home)
    pair=[('3.2',a),('3.2.1',p)]
    tiles=[]
    for room,obj,label in [('class','pot','茶わん'),('library','bowl','禁書')]:
        for version,page in pair:
            name,im=pick_detail(page,room,'gran gran',obj)
            tiles.append((f'{version}　{label}中央を押す → {name}',im))
    sheet('selection',2,540,tiles)
    sheet('library',2,612,[(v+'　'+name,snap(page,'library',mode,t).crop(box))
        for name,mode,t,box in [('階段の先','A',0,(116,28,728,528)),('紙魚たちの登場　12.5 秒','I',12.5,(770,4,1382,504))]
        for v,page in pair])
    sheet('steam',2,510,[(v+'　アク → イグ　5.72 秒',
        snap(page,'class','G',5.72,'ak ig','cstone',ui=False).crop((565,276,1075,663))) for v,page in pair])
    order=[('イグ　熱くなる',2.45,'ig'),('アク　割れる',5.27,'ig ak'),('残る亀裂',7.3,'ig ak'),
           ('アク　濡れる',2.36,'ak'),('イグ　蒸発する',5.72,'ak ig'),('乾いた石',7.3,'ak ig'),
           ('アク　濡れる',3,'ak'),('ノン・イグ　凍る',5.53,'ak cold'),('イグ　解ける',8.46,'ak cold ig')]
    sheet('order',3,368,[(label,snap(p,'class','G',t,spells,'cstone',ui=False).crop((633,340,1001,665)))
                         for label,t,spells in order])
    c,ec=open_lab(b,urljoin(home,'../background-courtyard-phase3-1/?mode=F&t=5&play=0&width=1600'))
    view=snap(p,'court','F',5)
    sheet('window',2,740,[('3.1　ロッタの声　5 秒',art(c)),('3.2.1　ロッタの声　5 秒',view)])
    sheet('academy',1,960,[('中庭　ロッタが見つけた窓',view),('ウル語教室　黒板の下で試す',snap(p,'class','G',5.72,'ak ig','cstone',spell='ig')),
                           ('大図書館　書架から聞こえる羽音',snap(p,'library','I',13.3))])
    for w,h in [(1366,768),(844,390),(390,844)]:
        p.set_viewport_size(dict(width=w,height=h))
        p.wait_for_timeout(300)
        p.evaluate("()=>lab.apply({room:'class',mode:'D',target:true,play:false})")
        p.screenshot(path=TMP/f'layout{w}.jpg',quality=95)
    assert not ea+ep+ec,ea+ep+ec
