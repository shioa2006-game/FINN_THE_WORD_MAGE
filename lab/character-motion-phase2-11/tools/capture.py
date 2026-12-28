"""ギャラリー用のコードで図版を再描画。Pillow は図版の並置、縮小、保存に使用。"""
from io import BytesIO
from base64 import b64decode
from argparse import ArgumentParser
from PIL import Image
from common import ROOT,TMP,sync_playwright,serve,launch,open_lab

TIMES={
    'yorn':[0,.95,1.6,2.45,3.35,5.22],
    'tilda':[0,1.74,2.6,3.41,4.22,5.3],
    'morten':[0,.99,1.7,2.26,3.1,5.3],
    'brun':[0,1.5,2.78,3.36,3.8,5.32],
    'odile':[0,1.2,2.02,2.96,3.35,5.47],
    'axel':[0,1.37,1.9,2.62,3.18,4.3],
    'mogo':[0,1.17,1.9,3.1,4.2,5.4],
    'cow':[0,1.1,2.15,3.5,4.9,5.42],
    'mokujin':[0,1,1.8,3.3,3.85,5.4],
    'hokori':[0,1.8,2.95,3.3,3.8,5.32],
}
SHOT="""async patch=>{
    await lab.show(patch);
    const canvas=HV.pen.canvas(1600,900);
    Stage.render(canvas.getContext('2d'),lab.s);
    return canvas.toDataURL();
}"""
STRIP="""([id,times])=>{
    const w=352,h=478,a=Troupe.signature(id);
    const sheet=HV.pen.canvas(w*times.length,h),c=sheet.getContext('2d');
    c.lineJoin=c.lineCap='round';
    const H=({cow:190,mokujin:225,hokori:132,brun:247,mogo:310,tilda:287,odile:324})[id]||350;
    for(const [j,t] of times.entries()){
        c.save();c.translate(j*w,0);c.beginPath();c.rect(0,0,w,h);c.clip();
        c.fillStyle=HV.pen.lg(c,0,0,0,h,'#fff8e8','#fffdf5','#e5cfb6');c.fillRect(0,0,w,h);
        const x=w/2+(({brun:-28,mokujin:24,hokori:30})[id]||0);
        const y=({cow:340,mokujin:356,hokori:321})[id]||401;
        Motion.draw(c,id,x,y,H,{action:a,t});
        c.fillStyle='#1b3049';c.fillRect(0,h-52,w,52);
        Plays.type(c,t.toFixed(2)+' s',w/2,h-26,26,'#ffe6b4','center');
        c.restore();
    }
    return sheet.toDataURL();
}"""

def stack(images):
    result=Image.new('RGB',(max(i.width for i in images),sum(i.height for i in images)))
    top=0
    for image in images:
        result.paste(image,(0,top))
        top+=image.height
    return result


def main():
    parser=ArgumentParser()
    parser.add_argument('--drafts',action='store_true',help='制作時の比較用初稿が残っている場合のみ')
    args=parser.parse_args()
    out=ROOT/'docs'
    out.mkdir(exist_ok=True)
    def save(key,img,width=1600,q=86):
        if img.width>width:img=img.resize((width,round(img.height*width/img.width)),Image.Resampling.LANCZOS)
        img.save(out/(key+'.webp'),quality=q,method=4)
    with serve() as home,sync_playwright() as pw,launch(pw) as b:
        p,errors=open_lab(b,home+'?play=0')
        def paint(code,data):
            url=p.evaluate(code,data)
            return Image.open(BytesIO(b64decode(url.split(',')[1]))).convert('RGB')
        def frame(mode,t,**kw):
            return paint(SHOT,dict(mode=mode,t=t,**kw))
        assert list(TIMES)==p.evaluate('Troupe.ids')
        for k,t in [('A',17.8),('B',11.92),('C',7.48),('D',6.913),('E',5.92)]:
            save('scene-'+k,frame(k,t))
        save('timing',stack([frame(k,t) for k,t in [('A',3.34),('D',5.8),('E',10.0)]]),1000)
        save('ten',frame('all',3.3,action='special'))
        save('nine',frame('prior',3.3,action='special'),1280)
        for who,times in TIMES.items():
            save('motion-'+who,paint(STRIP,[who,times]),1800,89)
            save('faces-'+who,frame('faces',2.31,id=who,action='idle'),1280)
        save('magic',stack([frame('magic',2.68,id=who,state=effect) for who,effect in
                        [('yorn','flower'),('brun','wet'),('axel','float'),('mokujin','fire')]]),1000)
        assert not errors,errors
    if args.drafts:
        def clip(folder,file,box=None):
            im=Image.open(TMP.parent/('phase211-'+folder)/(file+'.png')).convert('RGB')
            return im.crop(box) if box else im
        save('revision-grip',stack([clip('academy',name+'-brun-hand') for name in ('v1','v2')]))
        save('revision-elbow',stack([clip('academy',name+'-fold') for name in ('draft','v2')]))
        tiles=Image.new('RGB',(1400,1080),'#fff8ed')
        for j,n in enumerate([0,2]):
            tiles.paste(clip('family','f'+str(n),(267,540,534,1080)),(0,540*j))
            tiles.paste(clip('family','o'+str(n),(1280,0,1600,540)),(267,540*j))
            tiles.paste(clip('family','m'+str(j*5),(400,540,800,1080)),(587,540*j))
            tiles.paste(clip('animals','hokori-'+('first','second')[j],(834,327,1247,654)),(987,540*j+106))
        save('revision',tiles)
    print(len(list(out.glob('*.webp'))),'WebP')

if __name__=='__main__':
    main()
